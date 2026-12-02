// How many columns of a table fit a width, and which columns go together. Pure arithmetic on the table's own forms and headings, in rem, so it
// follows the text size: a table that does not fit in one block is drawn as several, each holding the columns that fit, one under the other, with
// the row labels repeated. Nothing is made smaller and nothing scrolls sideways. The app measures the box and passes its width; how wide a form is
// drawn is the app's (its script and its font), passed as a Sizing; the default counts the form's letters.
import type { Cell, Column, Table } from './shape.js';

/** What a cell adds around its text: the padding and the border, in rem. */
const CELL_EXTRA_REM = 0.75;
/** The headings' width, as a share of their size per letter (a sans semibold). */
const HEADING_EM_PER_LETTER = 0.62;
/** The size of a column heading and of a column group heading, in rem. */
const HEADING_REM = 0.75;
const GROUP_REM = 0.875;
/** The least a column is given, so a cell stays a target for a thumb. */
const LEAST_REM = 2.75;
/** A form's width, as a share of its size per letter, for the default sizing. */
const FORM_EM_PER_LETTER = 0.62;

export interface Sizing {
  /** The row-label column, in rem. */
  labelRem: number;
  /** How wide the cell's form is drawn, in rem, without what the cell adds around it. */
  formRem: (cell: Cell, table: Table<Cell>) => number;
}

/** The size of a table's forms in rem: the larger where one or two columns share the width. */
export const formSizeOf = (table: Table<Cell>): number => (table.columns.length <= 2 ? 1.5 : 1.25);

/** The default: a 5.5rem label column, and a form as wide as its letters at the table's form size. */
export const DEFAULT_SIZING: Sizing = Object.freeze({
  labelRem: 5.5,
  formRem: (cell: Cell, table: Table<Cell>): number => [...cell.form].length * FORM_EM_PER_LETTER * formSizeOf(table),
});

const longestWord = (text: string): number => text.split(/\s+/).reduce((most, word) => (word.length > most ? word.length : most), 0);

/** The width of column `c` in rem: its widest form, or its heading, or its share (of `span` columns) of its group heading, if wider; never under a thumb's width. */
export function columnNeedRem<C extends Cell>(table: Table<C>, c: number, span = 1, sizing: Sizing = DEFAULT_SIZING): number {
  const forms = table.rows.reduce((most, row) => {
    const cell = row.cells[c];
    const rem = cell ? sizing.formRem(cell, table) : 0;
    return rem > most ? rem : most;
  }, 0);
  const column = table.columns[c];
  const heading = longestWord(column.short ?? column.label) * HEADING_EM_PER_LETTER * HEADING_REM;
  const group = (longestWord(column.group ?? '') * HEADING_EM_PER_LETTER * GROUP_REM) / span;
  return Math.max(LEAST_REM, forms + CELL_EXTRA_REM, heading + CELL_EXTRA_REM, group + CELL_EXTRA_REM);
}

/** The columns of one heading, as runs: [[0, 1, 2], [3, 4, 5]] for Singular and Plural; every column in one run when none has a group. */
function runsOf(columns: readonly Column[]): number[][] {
  const runs: number[][] = [];
  columns.forEach((column, i) => {
    const last = runs[runs.length - 1];
    if (last && columns[last[0]].group === column.group) last.push(i);
    else runs.push([i]);
  });
  return runs;
}

/** How many columns fit a box `widthRem` wide (at least one, at most all). */
export function columnsThatFit<C extends Cell>(table: Table<C>, widthRem: number, sizing: Sizing = DEFAULT_SIZING): number {
  const runs = runsOf(table.columns);
  const need = table.columns.reduce((most, _, c) => {
    const rem = columnNeedRem(table, c, runs.find((run) => run.includes(c))?.length ?? 1, sizing);
    return rem > most ? rem : most;
  }, 0);
  const fit = Math.floor((widthRem - sizing.labelRem) / need);
  if (fit < 1) return 1;
  return fit > table.columns.length ? table.columns.length : fit;
}

/** The column indexes of each block when `perBlock` columns fit: whole headings kept together (Singular, Plural) where they fit, else split. */
export function blocksOf(columns: readonly Column[], perBlock: number): number[][] {
  const blocks: number[][] = [];
  let open: number[] = [];
  const flush = () => {
    if (open.length > 0) blocks.push(open);
    open = [];
  };
  for (const run of runsOf(columns)) {
    if (open.length + run.length > perBlock) flush();
    for (let i = 0; i < run.length; i += perBlock) {
      const piece = run.slice(i, i + perBlock);
      if (open.length + piece.length > perBlock) flush();
      open.push(...piece);
    }
  }
  flush();
  return blocks;
}
