// Ported from Lampas tests/unit/paradigm-extent.test.ts: the one rule 'is this need's level within the extent', what each extent makes of a table's
// cells (standingOf, isAvailable, availableCount), and the cell's name and its missing needs, on the fixture article.
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EXTENT,
  EXTENTS,
  availableCount,
  cellName,
  cellsOf,
  isAvailable,
  isExtent,
  missingNeeds,
  standingOf,
  withinExtent,
  type Cell,
  type Extent,
  type Levels,
} from '../src/index.js';
import { ARTICLE, FOUR_TIMES, GAPPY, levels } from './fixtures.js';

/** The reader: the nominative solid, the genitive at the frontier, the dative not yet (and the accusative with no level at all). Every other need of the article is solid. */
const READER: Levels = levels({
  article: 'solid',
  'number-singular': 'solid',
  'number-plural': 'solid',
  'gender-masculine': 'solid',
  'gender-feminine': 'solid',
  'gender-neuter': 'solid',
  'case-nominative': 'solid',
  'case-genitive': 'frontier',
  'case-dative': 'notYet',
});
const cellNamed = (name: string): Cell => {
  for (const row of ARTICLE.rows) for (const [c, cell] of row.cells.entries()) if (cellName(ARTICLE, row, c) === name) return cell;
  throw new Error(`no cell ${name}`);
};
const NOMINATIVE = cellNamed('Nominative Singular Masculine');
const GENITIVE = cellNamed('Genitive Singular Masculine');
const DATIVE = cellNamed('Dative Singular Masculine');
const ACCUSATIVE = cellNamed('Accusative Singular Masculine');

describe('the extents', () => {
  it("are three, most to least, Solid and frontier the default (today's rule)", () => {
    expect(EXTENTS).toEqual(['any', 'solid+frontier', 'solid']);
    expect(DEFAULT_EXTENT).toBe('solid+frontier');
    expect(EXTENTS.every(isExtent)).toBe(true);
    expect(isExtent('all')).toBe(false);
    expect(isExtent(undefined)).toBe(false);
  });

  it('withinExtent: Any takes every level, Solid and frontier takes solid and frontier, Solid only takes solid; no level is not yet', () => {
    for (const l of ['solid', 'frontier', 'notYet', undefined] as const) expect(withinExtent(l, 'any'), String(l)).toBe(true);
    expect(withinExtent('solid', 'solid+frontier')).toBe(true);
    expect(withinExtent('frontier', 'solid+frontier')).toBe(true);
    expect(withinExtent('notYet', 'solid+frontier')).toBe(false);
    expect(withinExtent(undefined, 'solid+frontier')).toBe(false);
    expect(withinExtent('solid', 'solid')).toBe(true);
    expect(withinExtent('frontier', 'solid')).toBe(false);
    expect(withinExtent('notYet', 'solid')).toBe(false);
    expect(withinExtent(undefined, 'solid')).toBe(false);
  });
});

describe('what each extent makes of a table (one need solid, one frontier, one not yet)', () => {
  it('isAvailable with no extent given: his to learn when every need is solid or frontier', () => {
    expect(isAvailable(NOMINATIVE, READER)).toBe(true);
    expect(isAvailable(GENITIVE, READER)).toBe(true);
    expect(isAvailable(DATIVE, READER)).toBe(false);
    expect(isAvailable(ACCUSATIVE, READER)).toBe(false);
    expect(isAvailable(GENITIVE, READER, DEFAULT_EXTENT)).toBe(true);
  });

  it('takes the extent: Any shows every cell, Solid only drops the frontier ones', () => {
    for (const cell of cellsOf(ARTICLE)) expect(isAvailable(cell, READER, 'any')).toBe(true);
    expect(isAvailable(NOMINATIVE, READER, 'solid')).toBe(true);
    expect(isAvailable(GENITIVE, READER, 'solid')).toBe(false);
    expect(isAvailable(DATIVE, READER, 'solid')).toBe(false);
  });

  it('standingOf gives each cell its standing: open, notYet (shown under Any though not his), outside (his, hidden by Solid only) or locked', () => {
    const standings = (extent: Extent) => [NOMINATIVE, GENITIVE, DATIVE, ACCUSATIVE].map((cell) => standingOf(cell, READER, extent));
    expect(standings('any')).toEqual(['open', 'open', 'notYet', 'notYet']);
    expect(standings('solid+frontier')).toEqual(['open', 'open', 'locked', 'locked']);
    expect(standings('solid')).toEqual(['open', 'outside', 'locked', 'locked']);
  });

  it('a cell that needs nothing is open under every extent', () => {
    for (const extent of EXTENTS) expect(standingOf({ form: 'x', needs: [] }, new Map(), extent)).toBe('open');
  });

  it('counts the cells that are shown and his under each extent', () => {
    expect(availableCount(ARTICLE, READER)).toEqual({ available: 12, total: 24 });
    expect(availableCount(ARTICLE, READER, 'any')).toEqual({ available: 12, total: 24 });
    expect(availableCount(ARTICLE, READER, 'solid+frontier')).toEqual({ available: 12, total: 24 });
    expect(availableCount(ARTICLE, READER, 'solid')).toEqual({ available: 6, total: 24 });
  });

  it('does not count a cell with no form', () => {
    expect(availableCount(GAPPY, levels({ n: 'solid' }))).toEqual({ available: 3, total: 3 });
  });

  it('gives every row of a one-need table the same standing (a times table: solid, frontier or locked as a whole)', () => {
    const standings = (l: Levels, extent: Extent) => new Set(cellsOf(FOUR_TIMES).map((cell) => standingOf(cell, l, extent)));
    expect(standings(levels({ x4: 'solid' }), 'solid')).toEqual(new Set(['open']));
    expect(standings(levels({ x4: 'frontier' }), 'solid')).toEqual(new Set(['outside']));
    expect(standings(new Map(), 'solid+frontier')).toEqual(new Set(['locked']));
    expect(standings(new Map(), 'any')).toEqual(new Set(['notYet']));
  });
});

describe('cellName and missingNeeds', () => {
  it("names a cell by its row's and column's groups and labels, the empty ones left out", () => {
    expect(cellName(ARTICLE, ARTICLE.rows[1], 4)).toBe('Genitive Plural Feminine');
    expect(cellName(FOUR_TIMES, FOUR_TIMES.rows[7], 0)).toBe('7 × 4');
    expect(cellName({ ...ARTICLE, rows: [{ ...ARTICLE.rows[0], group: 'Present' }] }, { ...ARTICLE.rows[0], group: 'Present' }, 0)).toBe(
      'Present Nominative Singular Masculine',
    );
  });

  it('lists the needs of a cell not yet at the frontier, in the order the cell names them', () => {
    expect(missingNeeds(NOMINATIVE, READER)).toEqual([]);
    expect(missingNeeds(GENITIVE, READER)).toEqual([]);
    expect(missingNeeds(DATIVE, READER)).toEqual(['case-dative']);
    expect(missingNeeds(ACCUSATIVE, new Map())).toEqual(['article', 'case-accusative', 'gender-masculine', 'number-singular']);
  });

  it('cellsOf lists every cell, row by row', () => {
    expect(cellsOf(ARTICLE)).toHaveLength(24);
    expect(cellsOf(ARTICLE)[6].form).toBe('τοῦ');
    expect(cellsOf(FOUR_TIMES).map((cell) => cell.a)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});
