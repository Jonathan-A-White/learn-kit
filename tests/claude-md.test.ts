import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// CLAUDE.md's smoke bullet names every entry point the smoke imports; a package added without a word there fails here (mw-g2cslw4.11).
const ROOT = fileURLToPath(new URL('../', import.meta.url));

describe("CLAUDE.md's smoke bullet", () => {
  const lines = readFileSync(`${ROOT}CLAUDE.md`, 'utf8').split('\n');
  const start = lines.findIndex((line) => line.startsWith('- smoke:'));
  const bullet: string[] = [];
  for (let i = start; i >= 0 && i < lines.length; i++) {
    if (i > start && !lines[i]!.startsWith('  ')) break;
    bullet.push(lines[i]!);
  }
  const text = bullet.join(' ');
  const packages = readdirSync(`${ROOT}packages`, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  it('finds the smoke bullet and the packages', () => {
    expect(start).toBeGreaterThanOrEqual(0);
    expect(packages.length).toBeGreaterThan(0);
  });

  it.each(packages)('names learn-kit/%s', (name) => {
    expect(text).toContain(`learn-kit/${name}`);
  });
});
