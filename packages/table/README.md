# @learn-kit/table

A table of cells to learn by heart, shared by Lampas and Kestrel: rows of cells under columns, each cell a form and the needs it waits on
(the ids of the app's nodes, as in `learn-kit/graph`). From the level of each need and how much of the table is shown, each cell stands
open, not yet, outside or locked; the Drill asks the cells shown, one at a time; Fill the table lays their forms as shuffled tiles to place;
and the layout says how many columns fit a width. Pure functions over values the app keeps: no store, no screen, no React, no Dexie, no
subject. It imports only the `Level` type of `learn-kit/graph`, and a test holds that.

## Install

From GitHub, by pinned commit (there is no registry; `prepare` builds the libraries on install). The repo's
[README](../../README.md#install) has the details.

```bash
npm install github:Jonathan-A-White/learn-kit#<full commit SHA>
```

```ts
import { standingOf } from 'learn-kit/table';
```

## Use

The examples below are run by `tests/readme.test.ts`.

### a table: `Table`, `Cell`, `cellName`, `cellsOf`

```ts
import { cellName, type Table } from 'learn-kit/table';

// a cell may carry more than form, needs and absent: every function that hands a cell back hands back the app's own type
const twos: Table<{ form: string; needs: string[]; a: number }> = {
  id: 'x2',
  name: 'The 2 times table',
  columns: [{ label: '' }],
  rows: [1, 2, 3].map((a) => ({ label: `${a} × 2`, cells: [{ form: String(a * 2), needs: ['x2'], a }] })),
};
cellName(twos, twos.rows[2], 0); // '3 × 2': the row's group and label, the column's group and label, the empty ones left out
```

A cell with `absent: true` (and `form` '') is a gap: it is never shown, asked, filled or counted.

### where a cell stands: `standingOf`, `Extent`, `Levels`

```ts
import { shownCells, standingOf } from 'learn-kit/table';

const levels = new Map([['x2', 'frontier']]); // each need's Level from learn-kit/graph; a need with none is not yet
const cell = twos.rows[0].cells[0];
standingOf(cell, levels, 'any'); // 'open': within the extent, and his (every need solid or at the frontier)
standingOf(cell, levels, 'solid'); // 'outside': his, but Solid only hides it
standingOf(cell, new Map(), 'any'); // 'notYet': shown under Any, but not his
standingOf(cell, new Map(), 'solid+frontier'); // 'locked'
shownCells(twos, levels, 'solid+frontier'); // [{ place: '1 × 2', cell, standing: 'open' }, ...]: the open and not-yet cells, in order
```

The extents are `EXTENTS`, `['any', 'solid+frontier', 'solid']`, the default `DEFAULT_EXTENT` ('solid+frontier'). `withinExtent(level,
extent)` is the one rule; `isAvailable`, `missingNeeds` and `availableCount` read it.

### the Drill: `startRun`, `revealCell`, `gradeCell`, `scoreOf`, `drillMissed`

```ts
import { drillMissed, gradeCell, revealCell, scoreOf, startRun } from 'learn-kit/table';

let drill = startRun(shownCells(twos, levels, 'solid+frontier').map((c) => c.place));
drill = revealCell(drill, '1 × 2'); // the open cell
drill = gradeCell(drill, '1 × 2', true); // Had it
drill = gradeCell(revealCell(drill, '2 × 2'), '2 × 2', false); // Missed
drill = gradeCell(revealCell(drill, '3 × 2'), '3 × 2', true);
scoreOf(drill); // { had: 2, of: 3, missed: ['2 × 2'], done: true }
drill = drillMissed(drill); // asks '2 × 2' again; '1 × 2' and '3 × 2' are kept shown
```

A drill is a value: each function gives the next, and the app keeps it (per table, while the page lives). `markMissWritten` notes that
the run's first miss was told to the app's schedule.

### Fill the table: `startFill`, `placeTile`, `showTheRest`

```ts
import { fillScore, placeTile, showTheRest, startFill } from 'learn-kit/table';

let fill = startFill(shownCells(twos, levels, 'any').map(({ place, cell }) => ({ place, form: cell.form })), Math.random);
const four = fill.tiles.find((t) => t.form === '4');
fill = placeTile(fill, four.id, '1 × 2').fill; // wrong: the tile stays on the tray, a slip
fill = placeTile(fill, four.id, '2 × 2').fill; // right: it stays in the cell
fill = showTheRest(fill); // the rest filled for him, a slip
fillScore(fill); // { placed: 1, shown: 2, of: 3, slips: 2, done: true }
```

The tray never comes out in the table's order. `tileFits`, `fillOf` and `slipWritten` are there too.

### the columns that fit: `columnsThatFit`, `blocksOf`

```ts
import { blocksOf, columnsThatFit } from 'learn-kit/table';

const perBlock = columnsThatFit(table, boxWidthPx / rootFontPx); // the width in rem; at least one, at most all
blocksOf(table.columns, perBlock); // [[0, 1, 2], [3, 4, 5]]: a column group kept whole where it fits, else split
```

How wide a form is drawn is the app's: pass a `Sizing` (`{ labelRem, formRem(cell, table) }`) as the last argument of `columnsThatFit` and
`columnNeedRem`. `DEFAULT_SIZING` gives a 5.5rem label column and a form as wide as its letters at `formSizeOf(table)` (1.5rem for one or two
columns, else 1.25rem).
