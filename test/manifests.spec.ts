import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const files = {
  marketplace: '.claude-plugin/marketplace.json',
  claude: 'plugins/narlinx/.claude-plugin/plugin.json',
  codex: 'plugins/narlinx/.codex-plugin/plugin.json',
  mcp: 'plugins/narlinx/.mcp.json',
};

function load(path: string): any {
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

describe('manifests', () => {
  it('marketplace, both plugin manifests and .mcp.json parse', () => {
    for (const path of Object.values(files)) {
      expect(() => load(path), path).not.toThrow();
    }
  });

  it('both plugin manifests carry the package.json version', () => {
    const { version } = load('package.json');
    expect(load(files.claude).version).toBe(version);
    expect(load(files.codex).version).toBe(version);
  });

  it('.mcp.json points narlinx at https://iot.narlinx.com/mcp over http', () => {
    expect(load(files.mcp).mcpServers.narlinx).toEqual({
      type: 'http',
      url: 'https://iot.narlinx.com/mcp',
    });
  });

  it('the Codex manifest holds the required fields and limits', () => {
    const codex = load(files.codex);
    const dir = join(root, 'plugins', 'narlinx');
    expect(codex.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(codex.name.length).toBeLessThanOrEqual(64);
    expect(codex.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(codex.description.length).toBeGreaterThan(0);
    expect(codex.description.length).toBeLessThanOrEqual(4000);
    expect(codex.author.name).toBeTruthy();
    expect(codex.skills).toBe('./skills/');
    expect(codex.mcpServers).toBe('./.mcp.json');
    expect(existsSync(join(dir, codex.mcpServers))).toBe(true);

    const ui = codex.interface;
    expect(ui.displayName.length).toBeLessThanOrEqual(30);
    expect(ui.shortDescription.length).toBeGreaterThan(0);
    expect(ui.shortDescription.length).toBeLessThanOrEqual(30);
    expect(ui.longDescription.length).toBeGreaterThan(0);
    expect(ui.longDescription.length).toBeLessThanOrEqual(4000);
    expect(ui.developerName.length).toBeGreaterThan(0);
    expect(ui.developerName.length).toBeLessThanOrEqual(80);
    expect(ui.category).toBeTruthy();
    expect(Array.isArray(ui.capabilities)).toBe(true);
    expect(ui.capabilities.length).toBeLessThanOrEqual(20);
    for (const item of ui.capabilities) {
      expect(typeof item).toBe('string');
      expect(item.length).toBeLessThanOrEqual(120);
    }
    for (const icon of [ui.composerIcon, ui.logo]) {
      expect(icon).toMatch(/^\.\/assets\//);
      expect(existsSync(join(dir, icon))).toBe(true);
    }
  });
});
