// The fixture tables the ported tests run on. ARTICLE is Lampas's article (src/data/paradigms/article.ts): four rows, six columns under two
// headings, 24 cells, each needing four ideas, with the same form in more than one cell. FOUR_TIMES is a one-column table of thirteen rows, the
// shape a times table takes. GAPPY has a cell with no form (absent). A seeded random (mulberry32) stands in for Math.random.
import type { Level } from 'learn-kit/graph';
import type { Cell, Levels, Table } from '../src/index.js';

const CASES = [
  ['Nominative', 'case-nominative'],
  ['Genitive', 'case-genitive'],
  ['Dative', 'case-dative'],
  ['Accusative', 'case-accusative'],
] as const;

const COLUMNS = [
  ['Singular', 'number-singular', 'Masculine', 'gender-masculine'],
  ['Singular', 'number-singular', 'Feminine', 'gender-feminine'],
  ['Singular', 'number-singular', 'Neuter', 'gender-neuter'],
  ['Plural', 'number-plural', 'Masculine', 'gender-masculine'],
  ['Plural', 'number-plural', 'Feminine', 'gender-feminine'],
  ['Plural', 'number-plural', 'Neuter', 'gender-neuter'],
] as const;

const SHORT: Record<string, string> = { Masculine: 'Masc.', Feminine: 'Fem.', Neuter: 'Neut.' };

const FORMS: string[][] = [
  ['ὁ', 'ἡ', 'τό', 'οἱ', 'αἱ', 'τά'],
  ['τοῦ', 'τῆς', 'τοῦ', 'τῶν', 'τῶν', 'τῶν'],
  ['τῷ', 'τῇ', 'τῷ', 'τοῖς', 'ταῖς', 'τοῖς'],
  ['τόν', 'τήν', 'τό', 'τούς', 'τάς', 'τά'],
];

export const ARTICLE: Table = {
  id: 'article',
  name: 'The article',
  columns: COLUMNS.map(([group, , label]) => ({ group, label, short: SHORT[label] })),
  rows: CASES.map(([label, caseNeed], r) => ({
    label,
    cells: COLUMNS.map(([, numberNeed, , genderNeed], c): Cell => ({ form: FORMS[r][c], needs: ['article', caseNeed, genderNeed, numberNeed] })),
  })),
};

/** A table whose cells carry more than Cell: the generic functions hand the app's own cell type back. */
export interface FactCell extends Cell {
  a: number;
  b: number;
}

export const FOUR_TIMES: Table<FactCell> = {
  id: 'x4',
  name: 'The 4 times table',
  columns: [{ label: '' }],
  rows: Array.from({ length: 13 }, (_, a) => ({ label: `${a} × 4`, cells: [{ form: String(a * 4), needs: ['x4'], a, b: 4 }] })),
};

export const GAPPY: Table = {
  id: 'gappy',
  name: 'A table with a gap',
  columns: [{ label: 'Left' }, { label: 'Right' }],
  rows: [
    { label: 'Top', cells: [{ form: 'a', needs: ['n'] }, { form: '', needs: ['n'], absent: true }] },
    { label: 'Bottom', cells: [{ form: 'b', needs: ['n'] }, { form: 'c', needs: ['n'] }] },
  ],
};

export const levels = (entries: Record<string, Level>): Levels => new Map(Object.entries(entries));

/** The cell of ARTICLE at row `r`, column `c`. */
export const articleCell = (r: number, c: number): Cell => ARTICLE.rows[r].cells[c];

/** A small seeded generator (mulberry32), as Lampas's tests use. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
