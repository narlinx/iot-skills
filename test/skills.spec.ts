import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const skillsDir = join(root, 'plugins', 'narlinx', 'skills');
const pluginsDir = join(root, 'plugins');

// The banned word of the root AGENTS.md (Wording) and its forms.
const stem = 'cr' + 'eat';
const banned = new RegExp(`\\b${stem}(?:e|es|ed|ing|ion|ions|or|ors)\\b`, 'i');
const binaryExtensions = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico']);

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

const skillNames = existsSync(skillsDir)
  ? readdirSync(skillsDir).filter((name) => statSync(join(skillsDir, name)).isDirectory())
  : [];

type Skill = { frontmatter: Record<string, string>; body: string };

// Frontmatter is plain YAML with top-level keys; the value of a key runs to the next top-level key.
function parseSkill(text: string): Skill {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) throw new Error('SKILL.md has no frontmatter');
  const frontmatter: Record<string, string> = {};
  let key: string | null = null;
  for (const line of match[1].split(/\r?\n/)) {
    const top = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (top) {
      key = top[1];
      frontmatter[key] = top[2];
    } else if (key) {
      frontmatter[key] += ` ${line.trim()}`;
    }
  }
  for (const k of Object.keys(frontmatter)) {
    frontmatter[k] = frontmatter[k]
      .trim()
      .replace(/^[>|][+-]?\s*/, '')
      .replace(/^(['"])([\s\S]*)\1$/, '$2')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return { frontmatter, body: match[2] };
}

describe('skills', () => {
  it('lists the skill folders (none yet is fine)', () => {
    expect(Array.isArray(skillNames)).toBe(true);
  });

  describe.each(skillNames)('%s', (name) => {
    const dir = join(skillsDir, name);
    const skillFile = join(dir, 'SKILL.md');

    it('has a SKILL.md', () => {
      expect(existsSync(skillFile)).toBe(true);
    });

    it('name matches the folder and ^[a-z0-9]+(-[a-z0-9]+)*$, at most 64 characters', () => {
      const { frontmatter } = parseSkill(readFileSync(skillFile, 'utf8'));
      expect(frontmatter.name).toBe(name);
      expect(name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(name.length).toBeLessThanOrEqual(64);
    });

    it('description has 1..1024 characters', () => {
      const { frontmatter } = parseSkill(readFileSync(skillFile, 'utf8'));
      expect(frontmatter.description?.length).toBeGreaterThanOrEqual(1);
      expect(frontmatter.description.length).toBeLessThanOrEqual(1024);
    });

    it('has no allowed-tools and no other frontmatter than name, description, license, metadata', () => {
      const { frontmatter } = parseSkill(readFileSync(skillFile, 'utf8'));
      const allowed = new Set(['name', 'description', 'license', 'metadata']);
      expect(Object.keys(frontmatter).filter((key) => !allowed.has(key))).toEqual([]);
      expect(frontmatter).not.toHaveProperty('allowed-tools');
    });

    it('the body is at most 500 lines', () => {
      const { body } = parseSkill(readFileSync(skillFile, 'utf8'));
      expect(body.split(/\r?\n/).length).toBeLessThanOrEqual(500);
    });

    it('holds only .md files', () => {
      const others = listFiles(dir).filter((file) => !file.endsWith('.md'));
      expect(others.map((file) => relative(dir, file))).toEqual([]);
    });

    it('every relative link resolves to a file in the skill', () => {
      const broken: string[] = [];
      for (const file of listFiles(dir).filter((f) => f.endsWith('.md'))) {
        const text = readFileSync(file, 'utf8');
        for (const link of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
          const target = link[1];
          if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) continue;
          const path = resolve(dirname(file), decodeURIComponent(target.split('#')[0]));
          const inside = path === dir || path.startsWith(dir + sep);
          if (!inside || !existsSync(path) || !statSync(path).isFile()) {
            broken.push(`${relative(dir, file)} -> ${target}`);
          }
        }
      }
      expect(broken).toEqual([]);
    });
  });

  it('every task skill teaches list_projects and the project argument', () => {
    const taught: string[] = [];
    const missing: string[] = [];
    for (const name of skillNames) {
      const { body } = parseSkill(readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8'));
      const section = /^## Working with the Narlinx server\n([\s\S]*?)(?=^## )/m.exec(body)?.[1];
      if (section === undefined) continue;
      taught.push(name);
      if (!section.includes('`list_projects`') || !section.includes('`project`')) missing.push(name);
    }
    expect(taught).toHaveLength(10);
    expect(missing).toEqual([]);
  });

  // The in-app assistant reads the know-how skills too, and its tools have other names.
  it('no know-how skill names a tool of the server', () => {
    const words = (text: string) => text.match(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g) ?? [];
    const texts = skillNames.map((name) => {
      const files = listFiles(join(skillsDir, name)).filter((file) => file.endsWith('.md'));
      const text = files.map((file) => readFileSync(file, 'utf8')).join('\n');
      return { name, text, isTask: /^## Working with the Narlinx server$/m.test(text) };
    });
    // The snake_case words of the task skills are the server's tools.
    const tools = new Set(texts.filter((skill) => skill.isTask).flatMap(({ text }) => words(text)));
    expect(tools).toContain('find_operations');
    const named = texts
      .filter((skill) => !skill.isTask)
      .flatMap(({ name, text }) =>
        [...new Set(words(text))].filter((word) => tools.has(word)).map((word) => `${name}: ${word}`),
      );
    expect(named).toEqual([]);
  });

  it('every task skill keeps the shared project bullets and the Read-first change', () => {
    const required: Array<[string, (text: string, section: string) => boolean]> = [
      ['PROJECT_NOT_FOUND bullet', (_t, s) => s.includes('`PROJECT_NOT_FOUND`')],
      ['search id form', (_t, s) => s.includes('`<kind>:<projectId>:<uuid>`')],
      ['?project= links', (_t, s) => s.includes('`?project=`')],
      ['projectId on find_entities', (_t, s) => s.includes('carry `projectId`')],
      ['organization tools take no project', (_t, s) => /Organization tools take no `project`/.test(s)],
      ['no move between projects', (_t, s) => s.includes('Records never move between projects')],
      ['Read first names list_projects', (t) => /`list_projects`, then `org_overview` with the `project`/.test(t)],
    ];
    const missing: string[] = [];
    for (const name of skillNames) {
      const text = readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8');
      const section = /^## Working with the Narlinx server\n([\s\S]*?)(?=^## )/m.exec(text)?.[1];
      if (section === undefined) continue;
      for (const [label, check] of required) if (!check(text, section)) missing.push(`${name}: ${label}`);
    }
    expect(missing).toEqual([]);
  });

  it('users-and-access has its Projects section and the README names the project flow', () => {
    const users = readFileSync(join(skillsDir, 'narlinx-users-and-access', 'SKILL.md'), 'utf8');
    expect(users).toMatch(/^## Projects\n[\s\S]*`project:read-all`[\s\S]*?^## /m);
    expect(users).toMatch(/organization operations take no `project`/);
    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    expect(readme).toContain('Every task skill starts with `list_projects` and names the `project` on each tool call');
  });

  it('the dashboard skills name project, never organization, as the shared dashboard scope', () => {
    for (const name of ['narlinx-dashboard-design', 'narlinx-org-setup']) {
      const text = readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8');
      expect(text, name).toMatch(/scope:? `project`/);
      expect(text, name).not.toMatch(/`organization` when|organization dashboards?\b/i);
    }
  });

  it('uses no word from the banned list of the root AGENTS.md', () => {
    const hits: string[] = [];
    for (const file of [...listFiles(pluginsDir), join(root, 'README.md')]) {
      if (binaryExtensions.has(file.slice(file.lastIndexOf('.')).toLowerCase())) continue;
      readFileSync(file, 'utf8')
        .split(/\r?\n/)
        .forEach((line, index) => {
          if (banned.test(line)) hits.push(`${relative(root, file)}:${index + 1}`);
        });
    }
    expect(hits).toEqual([]);
  });
});
