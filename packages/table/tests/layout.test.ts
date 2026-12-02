// Ported from Lampas tests/unit/paradigms-layout.test.ts: how many columns of a table fit a width (in rem), and which columns go together in a
// block. Lampas sized its forms by their script; here the app passes how wide a form is drawn, and the default counts its letters.
import { describe, expect, it } from 'vitest';
import { DEFAULT_SIZING, blocksOf, columnNeedRem, columnsThatFit, type Sizing, type Table } from '../src/index.js';
import { ARTICLE, FOUR_TIMES, GAPPY } from './fixtures.js';

const PHONE_REM = 358 / 16;

describe('table layout', () => {
  it('keeps whole headings together: Singular and Plural of a six-column table are two blocks of three', () => {
    expect(blocksOf(ARTICLE.columns, 3)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ]);
    expect(blocksOf(ARTICLE.columns, 4)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ]);
    expect(blocksOf(ARTICLE.columns, 6)).toEqual([[0, 1, 2, 3, 4, 5]]);
  });

  it('splits a heading that does not fit, and keeps every column once', () => {
    expect(blocksOf(ARTICLE.columns, 2)).toEqual([[0, 1], [2], [3, 4], [5]]);
    for (const t of [ARTICLE, FOUR_TIMES, GAPPY] as Table[]) {
      for (let per = 1; per <= t.columns.length; per++) {
        const blocks = blocksOf(t.columns, per);
        expect(blocks.flat(), `${t.id} ${per}`).toEqual(t.columns.map((_, i) => i));
        for (const block of blocks) expect(block.length).toBeLessThanOrEqual(per);
      }
    }
  });

  it('gives a six-column table fewer columns per block than it has, at the phone size, and fewer still at Largest', () => {
    expect(columnsThatFit(ARTICLE, PHONE_REM)).toBeLessThan(6);
    expect(columnsThatFit(ARTICLE, 358 / 25.6)).toBeLessThanOrEqual(columnsThatFit(ARTICLE, PHONE_REM));
    expect(columnsThatFit(ARTICLE, 1)).toBe(1);
    expect(columnsThatFit(ARTICLE, 1000)).toBe(6);
  });

  it('keeps a one-column table whole', () => {
    expect(columnsThatFit(FOUR_TIMES, PHONE_REM)).toBe(1);
    expect(blocksOf(FOUR_TIMES.columns, 1)).toEqual([[0]]);
  });

  it("sizes a column by its widest form, its heading or its group's share, and never under a thumb's width", () => {
    // the article's widest form has four letters: 4 x 0.62 x 1.25rem (six columns share the width) and 0.75rem around it
    expect(columnNeedRem(ARTICLE, 3, 3)).toBeCloseTo(4 * 0.62 * 1.25 + 0.75);
    // alone under its heading, the column takes all of 'Plural': 6 x 0.62 x 0.875rem and 0.75rem around it
    expect(columnNeedRem(ARTICLE, 3)).toBeCloseTo(6 * 0.62 * 0.875 + 0.75);
    const tiny: Table = { id: 't', name: 't', columns: [{ label: 'x' }], rows: [{ label: 'r', cells: [{ form: 'a', needs: [] }] }] };
    expect(columnNeedRem(tiny, 0)).toBe(2.75);
    const wide: Table = { ...tiny, columns: [{ label: 'Extraordinarily' }] };
    expect(columnNeedRem(wide, 0)).toBeCloseTo(15 * 0.62 * 0.75 + 0.75);
    expect(columnNeedRem({ ...tiny, columns: [{ label: 'Extraordinarily', short: 'Ext.' }] }, 0)).toBe(2.75);
  });

  it('takes the sizing the app passes: its own form width and label column', () => {
    const roomy: Sizing = { labelRem: 2, formRem: () => 10 };
    expect(columnNeedRem(ARTICLE, 0, 1, roomy)).toBeCloseTo(10.75);
    expect(columnsThatFit(ARTICLE, 2 + 10.75 * 2, roomy)).toBe(2);
    expect(columnsThatFit(ARTICLE, PHONE_REM, { ...DEFAULT_SIZING, formRem: () => 0 })).toBeGreaterThanOrEqual(columnsThatFit(ARTICLE, PHONE_REM));
    expect(DEFAULT_SIZING.labelRem).toBe(5.5);
  });
});
