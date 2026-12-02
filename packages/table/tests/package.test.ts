// The package's rules: the exports map resolves './table', no React (nor react-dom), no Dexie, no subject, no import but its own files and the
// graph's Level type, and no module-level state.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TABLE_PACKAGE } from '../src/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(root, '..', '..');
const srcDir = join(root, 'src');
/** Every file under src, however deep. */
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const all = walk(srcDir);
const files = all.filter((f) => /\.ts$/.test(f));
const read = (f: string): string => readFileSync(f, 'utf-8');
const name = (f: string): string => relative(srcDir, f);
const specifiersOf = (text: string): string[] =>
  [...text.matchAll(/^(?:import|export)\b[^;]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]|\brequire\s*\(\s*['"]([^'"]+)['"]/gm)].map(
    (m) => m[1] ?? m[2] ?? m[3],
  );

describe('@learn-kit/table', () => {
  it('exports its own name', () => {
    expect(TABLE_PACKAGE).toBe('@learn-kit/table');
  });

  it("is mapped as './table' in the root exports, onto its dist, and built, typechecked and aliased", () => {
    const pkg = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf-8')) as { exports: Record<string, unknown>; scripts: Record<string, string> };
    expect(pkg.exports['./table']).toEqual({ types: './packages/table/dist/index.d.ts', default: './packages/table/dist/index.js' });
    expect(pkg.scripts.build).toContain('packages/table/tsconfig.build.json');
    expect(readFileSync(join(repo, 'tsconfig.json'), 'utf-8')).toContain('"learn-kit/table": ["packages/table/src/index.ts"]');
    expect(readFileSync(join(repo, 'vitest.config.ts'), 'utf-8')).toContain("'learn-kit/table'");
    expect(readFileSync(join(repo, 'scripts', 'consumer-smoke.sh'), 'utf-8')).toContain("from 'learn-kit/table'");
  });

  it('has source to check', () => {
    expect(all.map(name)).toEqual(expect.arrayContaining(['index.ts', 'standing.ts', 'drill.ts', 'fill.ts', 'layout.ts']));
  });

  it('imports no React and no react-dom in any file under src', () => {
    const found = all.flatMap((f) => specifiersOf(read(f)).filter((s) => /^react(-dom)?(\/|$)/.test(s)).map((s) => `${name(f)}: ${s}`));
    expect(found).toEqual([]);
    // the test sees an import of React when there is one
    expect(specifiersOf("import { useState } from 'react';\nimport 'react-dom/client';").filter((s) => /^react(-dom)?(\/|$)/.test(s))).toEqual(['react', 'react-dom/client']);
  });

  it("imports nothing but its own files and the graph's types", () => {
    const outside = files.flatMap((f) => specifiersOf(read(f)).filter((s) => !s.startsWith('./')).map((s) => `${name(f)}: ${s}`));
    expect(outside.filter((s) => !s.endsWith(': learn-kit/graph'))).toEqual([]);
    const graphImports = files.flatMap((f) => read(f).split('\n').filter((line) => line.includes("'learn-kit/graph'")));
    for (const line of graphImports) expect(line).toMatch(/^import type \{/);
  });

  it('holds nothing about a subject or an app', () => {
    const named = files.flatMap((f) => [...read(f).matchAll(/\b(greek|spanish|hebrew|maths|spelling|grammar|paradigms?|ladder|lampas|kestrel)\b/gi)].map((m) => `${name(f)}: ${m[0]}`));
    expect(named).toEqual([]);
  });

  it('has no dependency of any kind in its package.json', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8')) as Record<string, Record<string, unknown> | undefined>;
    const kinds = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];
    expect(kinds.flatMap((k) => Object.keys(pkg[k] ?? {}))).toEqual([]);
  });

  it('declares no top-level let or var, and no top-level Map, Set or array it could fill', () => {
    const found = files.flatMap((f) =>
      read(f)
        .split('\n')
        .filter((line) => /^(export\s+)?(let|var)\s/.test(line) || /^(export\s+)?const\s+\w+(\s*:[^=]+)?=\s*(new\s+(Map|Set|WeakMap|Array)\b|\[)/.test(line))
        .map((line) => `${name(f)}: ${line}`),
    );
    expect(found).toEqual([]);
  });

  it('does nothing at import: no call at the top level of a source file', () => {
    const calls = files.flatMap((f) =>
      read(f)
        .split('\n')
        .filter((line) => /^[A-Za-z_$][\w$.]*\(/.test(line) || /^(await|void)\b/.test(line))
        .map((line) => `${name(f)}: ${line}`),
    );
    expect(calls).toEqual([]);
  });
});
