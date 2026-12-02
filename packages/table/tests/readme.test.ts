// The README's examples, run: what it says it gives is what it gives.
import type { Level } from 'learn-kit/graph';
import { expect, it } from 'vitest';
import {
  DEFAULT_EXTENT,
  EXTENTS,
  blocksOf,
  cellName,
  columnsThatFit,
  drillMissed,
  fillScore,
  formSizeOf,
  DEFAULT_SIZING,
  gradeCell,
  placeTile,
  revealCell,
  scoreOf,
  showTheRest,
  shownCells,
  standingOf,
  startFill,
  startRun,
  type Table,
} from '../src/index.js';
import { ARTICLE, mulberry32 } from './fixtures.js';

const twos: Table<{ form: string; needs: string[]; a: number }> = {
  id: 'x2',
  name: 'The 2 times table',
  columns: [{ label: '' }],
  rows: [1, 2, 3].map((a) => ({ label: `${a} × 2`, cells: [{ form: String(a * 2), needs: ['x2'], a }] })),
};
const levels = new Map<string, Level>([['x2', 'frontier']]);

it('runs the table example', () => {
  expect(cellName(twos, twos.rows[2], 0)).toBe('3 × 2');
});

it('runs the standing example', () => {
  const cell = twos.rows[0].cells[0];
  expect(standingOf(cell, levels, 'any')).toBe('open');
  expect(standingOf(cell, levels, 'solid')).toBe('outside');
  expect(standingOf(cell, new Map(), 'any')).toBe('notYet');
  expect(standingOf(cell, new Map(), 'solid+frontier')).toBe('locked');
  expect(shownCells(twos, levels, 'solid+frontier')[0]).toEqual({ place: '1 × 2', cell, standing: 'open' });
  expect(EXTENTS).toEqual(['any', 'solid+frontier', 'solid']);
  expect(DEFAULT_EXTENT).toBe('solid+frontier');
});

it('runs the drill example', () => {
  let drill = startRun(shownCells(twos, levels, 'solid+frontier').map((c) => c.place));
  drill = revealCell(drill, '1 × 2');
  expect(drill.open).toBe('1 × 2');
  drill = gradeCell(drill, '1 × 2', true);
  drill = gradeCell(revealCell(drill, '2 × 2'), '2 × 2', false);
  drill = gradeCell(revealCell(drill, '3 × 2'), '3 × 2', true);
  expect(scoreOf(drill)).toEqual({ had: 2, of: 3, missed: ['2 × 2'], done: true });
  drill = drillMissed(drill);
  expect(drill.asking).toEqual(['2 × 2']);
  expect([...drill.kept]).toEqual(['1 × 2', '3 × 2']);
});

it('runs the fill example', () => {
  for (const random of [Math.random, mulberry32(1), mulberry32(2)]) {
    let fill = startFill(
      shownCells(twos, levels, 'any').map(({ place, cell }) => ({ place, form: cell.form })),
      random,
    );
    const four = fill.tiles.find((t) => t.form === '4')!;
    fill = placeTile(fill, four.id, '1 × 2').fill;
    fill = placeTile(fill, four.id, '2 × 2').fill;
    fill = showTheRest(fill);
    expect(fillScore(fill)).toEqual({ placed: 1, shown: 2, of: 3, slips: 2, done: true });
  }
});

it('runs the layout example, and says the default sizing as it is', () => {
  const perBlock = columnsThatFit(ARTICLE, 358 / 16);
  expect(perBlock).toBeLessThan(6);
  expect(blocksOf(ARTICLE.columns, 3)).toEqual([
    [0, 1, 2],
    [3, 4, 5],
  ]);
  expect(DEFAULT_SIZING.labelRem).toBe(5.5);
  expect(formSizeOf(twos)).toBe(1.5);
  expect(formSizeOf(ARTICLE)).toBe(1.25);
});
