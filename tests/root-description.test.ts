import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The root package.json description lists every library; a package added without a word there fails here (mw-g2cslw4.10).
const ROOT = fileURLToPath(new URL('../', import.meta.url));

describe('the root package.json description', () => {
  const description = (JSON.parse(readFileSync(`${ROOT}package.json`, 'utf8')) as { description: string }).description;
  const packages = readdirSync(`${ROOT}packages`, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  it('finds the packages', () => {
    expect(packages.length).toBeGreaterThan(0);
  });

  it.each(packages)('names @learn-kit/%s', (name) => {
    expect(description).toContain(`@learn-kit/${name}`);
  });
});
