import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const skillsDir = join(root, 'plugins', 'narlinx', 'skills');

describe('package', () => {
  it('the packed package holds every skill under plugins/narlinx/skills/<name>/SKILL.md and nothing outside plugins/narlinx/skills, package.json, LICENSE, NOTICE and README.md', () => {
    const out = execFileSync(
      'npm',
      ['pack', '--dry-run', '--json', '--ignore-scripts'],
      {
        cwd: root,
        encoding: 'utf8',
      },
    );
    const packed: string[] = JSON.parse(out)[0].files.map(
      (f: { path: string }) => f.path,
    );

    const outside = packed.filter(
      (path) =>
        !path.startsWith('plugins/narlinx/skills/') &&
        !['package.json', 'LICENSE', 'NOTICE', 'README.md'].includes(path),
    );
    expect(outside).toEqual([]);

    const names = existsSync(skillsDir)
      ? readdirSync(skillsDir).filter((n) =>
          statSync(join(skillsDir, n)).isDirectory(),
        )
      : [];
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(packed).toContain(`plugins/narlinx/skills/${name}/SKILL.md`);
    }
    for (const required of ['package.json', 'LICENSE', 'NOTICE', 'README.md']) {
      expect(packed).toContain(required);
    }
  });

  it('leaves package.json resolvable, as the agent finds the skills through require.resolve(@narlinx/skills/package.json)', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.exports).toSatisfy(
      (exp: unknown) =>
        exp === undefined || Object.hasOwn(exp as object, './package.json'),
    );
  });
});
