// The shape of a table: rows of cells under columns; a cell is one form and names the needs (ids of the app's nodes) a learner must have before the
// form is his to learn. Pure data: no store and no screen. An app's cell may carry more (a script, the numbers of a fact): every function that hands a
// cell back hands back the app's own type.

export interface Cell {
  /** The text shown. */
  form: string;
  /** Ids of the nodes the form needs; the form is his once every one is within the extent (standing.ts). */
  needs: readonly string[];
  /** The table has no form for this cell: `form` is then '', and the cell is never shown, asked or counted. */
  absent?: true;
}

export interface Column {
  label: string;
  /** What the heading says where the full label does not fit the phone ('Masc.'); the screen reader gets the label. */
  short?: string;
  /** A heading above several columns: 'Singular'. */
  group?: string;
}

export interface Row<C extends Cell = Cell> {
  label: string;
  /** A heading above several rows: 'Present'. */
  group?: string;
  /** One cell for each column, in order. */
  cells: C[];
}

export interface Table<C extends Cell = Cell> {
  /** The table's key (in an address, say); once shipped, not renamed. */
  id: string;
  name: string;
  columns: Column[];
  rows: Row<C>[];
}

/** Every cell of the table, row by row. */
export const cellsOf = <C extends Cell>(table: Table<C>): C[] => table.rows.flatMap((row) => row.cells);

/** The cell's place in plain words, for the screen reader and as the cell's key in a drill or a fill: 'Genitive Singular Masculine', '7 × 4'. */
export function cellName<C extends Cell>(table: Table<C>, row: Row<C>, column: number): string {
  const col = table.columns[column];
  return [row.group, row.label, col.group, col.label].filter(Boolean).join(' ');
}
