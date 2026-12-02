// @learn-kit/table: a table of cells to learn by heart. Rows of cells under columns, each cell a form and the needs it waits on; where each cell stands
// for a learner (open, not yet, outside or locked) from the levels of its needs and how much of the table is shown; the Drill that asks its cells; Fill
// the table from shuffled tiles; and the columns that fit a width. Pure functions over values the app keeps. No React, no Dexie, no subject.

/** The package's own name. */
export const TABLE_PACKAGE = '@learn-kit/table';

export { cellName, cellsOf, type Cell, type Column, type Row, type Table } from './shape.js';
export {
  DEFAULT_EXTENT,
  EXTENTS,
  availableCount,
  isAvailable,
  isExtent,
  missingNeeds,
  standingOf,
  withinExtent,
  type Extent,
  type Levels,
  type Standing,
} from './standing.js';
export { drillMissed, gradeCell, markMissWritten, revealCell, scoreOf, startRun, type Drill, type Score } from './drill.js';
export { fillOf, fillScore, placeTile, showTheRest, shownCells, slipWritten, startFill, tileFits, type Fill, type FillScore, type Tile } from './fill.js';
export { DEFAULT_SIZING, blocksOf, columnNeedRem, columnsThatFit, formSizeOf, type Sizing } from './layout.js';
