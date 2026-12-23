#!/usr/bin/env node
// Runs a repo's checks at the same time and skips them when this exact code already passed.
//
//   node scripts/repo-check.mjs typecheck lint test     each name is an npm script
//   node scripts/repo-check.mjs --force typecheck       runs even if this code already passed
//   node scripts/repo-check.mjs --pre-push typecheck    a push that only deletes refs checks nothing
//   node scripts/repo-check.mjs --first=prepare test    runs `prepare` alone, before the rest
//   node scripts/repo-check.mjs --reads=../x/src test   the tests also read that path beside the repo
//
// `npm run check` and the pre-push hook run the same list, so a push right after a green
// `npm run check` runs nothing twice. The pass is remembered for one exact state: every file git
// would commit (tracked or not), the `--reads` paths, the installed node_modules with the files of
// the @narlinx packages (a local build may be copied there), `.env`, the Node version, the time zone
// and the list of checks. Any change to one of them runs the checks again, and so does the next
// day: a test may depend on the date.
//
// The one copy to edit is scripts/repo-check.mjs in narlinx/iot; scripts/sync-repo-check.sh
// copies it into the other repos.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith("--")));
const checks = args.filter((arg) => !arg.startsWith("--"));
const first = [...flags]
  .filter((flag) => flag.startsWith("--first="))
  .map((flag) => flag.slice("--first=".length));
const reads = [...flags]
  .filter((flag) => flag.startsWith("--reads="))
  .map((flag) => flag.slice("--reads=".length));
const unknown = [...flags].filter(
  (flag) => !/^--(force|pre-push|(first|reads)=.+)$/.test(flag),
);
if (checks.length === 0 || unknown.length > 0) {
  console.error(
    "Usage: node scripts/repo-check.mjs [--force] [--pre-push] [--first=<npm script>] [--reads=<path>] <npm script>...",
  );
  process.exit(2);
}

// Git runs hooks with GIT_DIR and friends set; the checks (and this script) must not inherit them.
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
);
const git = (gitArgs, extra = {}) =>
  execFileSync("git", gitArgs, {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    env: { ...env, ...extra },
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

const root = git(["rev-parse", "--show-toplevel"]);
process.chdir(root);

if (flags.has("--pre-push") && !process.stdin.isTTY) {
  // One line per ref: <local ref> <local sha> <remote ref> <remote sha>; a deletion has no local sha.
  const refs = readFileSync(0, "utf8").split("\n").filter(Boolean);
  if (
    refs.length > 0 &&
    refs.every((ref) => /^0+$/.test(ref.split(" ")[1] ?? ""))
  )
    process.exit(0);
}

/** Name and content hash of every file git would commit under `path`, which may be in another repo. */
function filesUnder(path) {
  if (!existsSync(path)) return "missing";
  const real = realpathSync(path);
  const at = statSync(real).isDirectory() ? real : dirname(real);
  const dir = mkdtempSync(join(tmpdir(), "repo-check-"));
  try {
    // A throwaway index: `add -A` there hashes the working tree without touching the real index.
    const index = join(dir, "index");
    const own = git([
      "-C",
      at,
      "rev-parse",
      "--path-format=absolute",
      "--git-path",
      "index",
    ]);
    if (existsSync(own)) {
      copyFileSync(own, index);
      // Git reads a file changed in the second its index was written again, unless the index is newer.
      const { atime, mtime } = statSync(own);
      utimesSync(index, atime, mtime);
    }
    git(["-C", at, "add", "-A", "--", real], { GIT_INDEX_FILE: index });
    return git(["-C", at, "ls-files", "--stage", "--", real], {
      GIT_INDEX_FILE: index,
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** The files of the installed @narlinx packages; `npm link` makes one a link to its repo. */
function* ownPackageFiles() {
  const scope = join("node_modules", "@narlinx");
  if (!existsSync(scope)) return;
  const pending = readdirSync(scope).map((name) =>
    realpathSync(join(scope, name)),
  );
  while (pending.length > 0) {
    const dir = pending.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      if (entry.isDirectory()) pending.push(join(dir, entry.name));
      else if (entry.isFile()) yield join(dir, entry.name);
    }
  }
}

/** A hash of everything the checks read, or null when it cannot be told. */
function fingerprint() {
  // Some tests read the repo such a variable names in place of the one beside this repo.
  if (
    Object.keys(env).some((key) => /^(NARLINX_.+_DIR|DIALOGS_DIR)$/.test(key))
  )
    return null;
  try {
    const hash = createHash("sha256");
    for (const path of [".", ...reads])
      hash.update(`\0${path}\0${filesUnder(path)}`);
    const installed = [
      "node_modules/.package-lock.json",
      ".env",
      ...[...ownPackageFiles()].sort(),
    ];
    for (const file of installed) {
      hash.update(`\0${file}\0`);
      if (existsSync(file)) hash.update(readFileSync(file));
    }
    hash.update(
      `\0${process.version}\0${env.TZ ?? ""}\0${[...first, ...checks].sort().join(" ")}`,
    );
    return hash.digest("hex");
  } catch {
    return null;
  }
}

const stamp = join("node_modules", ".cache", "repo-check.json");
const GOOD_FOR_MS = 24 * 60 * 60 * 1000;
/** The states that passed in the last day, the newest first. */
function passes() {
  try {
    return JSON.parse(readFileSync(stamp, "utf8")).filter(
      ({ at }) => Date.now() - Date.parse(at) < GOOD_FOR_MS,
    );
  } catch {
    return [];
  }
}
function rememberPass(state) {
  mkdirSync(join("node_modules", ".cache"), { recursive: true });
  const others = passes().filter((pass) => pass.state !== state);
  // A few states, so going back and forth between two branches stays quick.
  writeFileSync(
    stamp,
    JSON.stringify(
      [{ state, at: new Date().toISOString() }, ...others].slice(0, 20),
    ),
  );
}

const before = fingerprint();
if (
  before &&
  !flags.has("--force") &&
  passes().some(({ state }) => state === before)
) {
  console.log(
    `checks: this exact code already passed (${checks.join(", ")}); --force runs them again`,
  );
  process.exit(0);
}

const started = performance.now();
const seconds = (from) => `${((performance.now() - from) / 1000).toFixed(1)}s`;
const running = new Set();
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    for (const child of running) child.kill(signal);
    process.exit(130);
  });
}

function run(check) {
  return new Promise((resolve) => {
    const from = performance.now();
    const output = [];
    const child = spawn("npm", ["run", "--silent", check], {
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    running.add(child);
    child.stdout.on("data", (chunk) => output.push(chunk));
    child.stderr.on("data", (chunk) => output.push(chunk));
    child.on("error", (error) => output.push(Buffer.from(String(error))));
    child.on("close", (code) => {
      running.delete(child);
      const passed = code === 0;
      console.log(`${passed ? "✓" : "✗"} ${check} ${seconds(from)}`);
      resolve({
        check,
        passed,
        output: Buffer.concat(output).toString("utf8"),
      });
    });
  });
}

// What the other checks read, such as Nuxt's generated types, is written before any of them starts.
const results = [];
for (const check of first) results.push(await run(check));
if (results.every((result) => result.passed))
  results.push(...(await Promise.all(checks.map(run))));
const failed = results.filter((result) => !result.passed);
for (const { check, output } of failed)
  console.log(`\n──── ${check} ────\n${output.trimEnd()}`);
if (failed.length > 0) {
  console.log(
    `\nchecks failed: ${failed.map((result) => result.check).join(", ")} (${seconds(started)})`,
  );
  process.exit(1);
}
// Files edited while the checks ran were not what they checked.
if (before && before === fingerprint()) rememberPass(before);
console.log(`checks passed in ${seconds(started)}`);
