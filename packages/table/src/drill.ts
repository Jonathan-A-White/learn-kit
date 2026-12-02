// The Drill of a table: a run asks some of its cells (the app says which, from the learner's levels and the extent: shownCells); a tap opens one cell at
// a time; Had it or Missed grades it; after the last, the score is the had of the asked; Drill the missed again asks the missed ones and keeps the rest
// shown. A drill is a value: every function takes one and gives the next, and the app keeps it (per table, while the page lives, say). Pure.

export interface Drill {
  /** the cells this run asks (their names, cellName), in the table's order */
  asking: readonly string[];
  /** what he said of each cell asked so far: true for Had it, false for Missed */
  graded: ReadonlyMap<string, boolean>;
  /** the cell he has tapped and not yet graded */
  open: string | null;
  /** cells shown and not asked: the ones he had in an earlier run of this drill */
  kept: ReadonlySet<string>;
  /** whether this run's first miss has been written to the app's schedule (one write a run) */
  missWritten: boolean;
}

export interface Score {
  had: number;
  /** how many the run asks */
  of: number;
  /** the cells he missed, in the table's order */
  missed: string[];
  /** every cell asked has been graded (and there was one to ask) */
  done: boolean;
}

/** Starts a run that asks `asking`, nothing graded; `kept` are the cells shown but not asked. */
export function startRun(asking: readonly string[], kept: ReadonlySet<string> = new Set()): Drill {
  return { asking: [...asking], graded: new Map(), open: null, kept: new Set(kept), missWritten: false };
}

/** A tap on a blank cell of the run: it is the open one (a cell open before goes back to blank, ungraded). A cell not asked, or graded already, changes nothing. */
export function revealCell(drill: Drill, place: string): Drill {
  if (!drill.asking.includes(place) || drill.graded.has(place)) return drill;
  return { ...drill, open: place };
}

/** Had it (`right`) or Missed on the open cell: graded, and no cell is open. */
export function gradeCell(drill: Drill, place: string, right: boolean): Drill {
  const graded = new Map(drill.graded);
  graded.set(place, right);
  return { ...drill, graded, open: drill.open === place ? null : drill.open };
}

/** The run's first miss has been written. */
export const markMissWritten = (drill: Drill): Drill => ({ ...drill, missWritten: true });

export function scoreOf(drill: Drill): Score {
  const missed = drill.asking.filter((place) => drill.graded.get(place) === false);
  const had = drill.asking.filter((place) => drill.graded.get(place) === true).length;
  return { had, of: drill.asking.length, missed, done: drill.asking.length > 0 && drill.graded.size >= drill.asking.length };
}

/** Drill the missed again: a run of the missed cells; the had ones (this run's and earlier runs') stay shown. */
export function drillMissed(drill: Drill): Drill {
  const { missed } = scoreOf(drill);
  const kept = new Set([...drill.kept, ...drill.asking.filter((place) => !missed.includes(place))]);
  return startRun(missed, kept);
}
