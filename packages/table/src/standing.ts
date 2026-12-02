// Where a cell stands for a learner: from the level of each need (learn-kit/graph's Level) and how much of the table is shown (the extent): Any
// (every cell, whatever its needs' levels), Solid and frontier (the cells he has or is learning: the default) or Solid only. The ONE rule 'is this
// level within the extent' lives here. Pure: the levels come in as a lookup.
import type { Level } from 'learn-kit/graph';
import { cellsOf, type Cell, type Table } from './shape.js';

export type Extent = 'any' | 'solid+frontier' | 'solid';

/**
 * Where a cell stands under an extent: `open` (within the extent and his: shown, asked), `notYet` (within Any but not his: shown, marked not yet
 * with what it needs), `outside` (his, but Solid only hides it: an empty cell), `locked` (not his and not within: a lock).
 */
export type Standing = 'open' | 'notYet' | 'outside' | 'locked';

/** Where each need stands: a lookup by id; a need it does not know is not yet. */
export type Levels = ReadonlyMap<string, Level>;

/** The three extents, the most to the least. */
export const EXTENTS: readonly Extent[] = Object.freeze(['any', 'solid+frontier', 'solid'] as const);

/** The default: a form is his once every need is solid or at the frontier. */
export const DEFAULT_EXTENT: Extent = 'solid+frontier';

export const isExtent = (value: unknown): value is Extent => EXTENTS.includes(value as Extent);

/** Whether a need at `level` (undefined: it has no level, so it is not yet) is within `extent`. */
export function withinExtent(level: Level | undefined, extent: Extent): boolean {
  if (extent === 'any') return true;
  return level === 'solid' || (extent === 'solid+frontier' && level === 'frontier');
}

/** A form is his to learn once every need is at the frontier or solid (the default extent); with `extent` given, whether every need is within it. */
export function isAvailable(cell: Cell, levels: Levels, extent: Extent = DEFAULT_EXTENT): boolean {
  return cell.needs.every((id) => withinExtent(levels.get(id), extent));
}

export function standingOf(cell: Cell, levels: Levels, extent: Extent): Standing {
  const his = isAvailable(cell, levels);
  const within = isAvailable(cell, levels, extent);
  if (within) return his ? 'open' : 'notYet';
  return his ? 'outside' : 'locked';
}

/** The needs of a cell that are not yet at the frontier, in the order the cell names them: what a locked or not-yet cell waits on. */
export const missingNeeds = (cell: Cell, levels: Levels): string[] => cell.needs.filter((id) => !withinExtent(levels.get(id), DEFAULT_EXTENT));

/** How many cells the table shows as his under `extent` (standing `open`), of all its cells with a form. */
export function availableCount<C extends Cell>(table: Table<C>, levels: Levels, extent: Extent = DEFAULT_EXTENT): { available: number; total: number } {
  const cells = cellsOf(table).filter((cell) => !cell.absent);
  return { available: cells.filter((cell) => standingOf(cell, levels, extent) === 'open').length, total: cells.length };
}
