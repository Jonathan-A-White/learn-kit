// Ported from Lampas tests/unit/paradigm-drill-state.test.ts: a run asks the blank cells; a tap opens one; Had it or Missed grades it; the score is had
// of asked; Drill the missed again asks the missed ones and keeps the rest shown. Lampas kept the drill per table in a map; here it is a value the app
// keeps, so every function takes the drill and gives the next.
import { describe, expect, it } from 'vitest';
import { drillMissed, gradeCell, markMissWritten, revealCell, scoreOf, startRun, type Drill } from '../src/index.js';

const FOUR = ['Nominative Singular Masculine', 'Nominative Singular Feminine', 'Genitive Singular Masculine', 'Genitive Singular Feminine'];

describe('a drill run', () => {
  it('a start asks the cells given, none graded, none open, no miss written', () => {
    const run = startRun(FOUR);
    expect(run).toEqual({ asking: FOUR, graded: new Map(), open: null, kept: new Set(), missWritten: false });
    expect(scoreOf(run)).toEqual({ had: 0, of: 4, missed: [], done: false });
  });

  it('copies what it is given: a change to the caller\'s list or set later changes nothing', () => {
    const asking = [...FOUR];
    const kept = new Set(['x']);
    const run = startRun(asking, kept);
    asking.pop();
    kept.add('y');
    expect(run.asking).toEqual(FOUR);
    expect([...run.kept]).toEqual(['x']);
  });

  it('opens one cell at a time: a tap on a second blank closes the first, ungraded', () => {
    const run = startRun(FOUR);
    const first = revealCell(run, FOUR[0]);
    expect(first.open).toBe(FOUR[0]);
    const second = revealCell(first, FOUR[1]);
    expect(second.open).toBe(FOUR[1]);
    expect(second.graded.size).toBe(0);
    expect(run.open).toBeNull();
  });

  it('ignores a reveal of a cell the run does not ask, or one graded already', () => {
    let run = startRun(FOUR.slice(0, 2));
    expect(revealCell(run, FOUR[3])).toBe(run);
    run = gradeCell(revealCell(run, FOUR[0]), FOUR[0], true);
    expect(revealCell(run, FOUR[0]).open).toBeNull();
  });

  it('grades the open cell and closes it; the score is the had of the asked, done after the last', () => {
    let run: Drill = gradeCell(revealCell(startRun(FOUR), FOUR[0]), FOUR[0], true);
    expect(run.open).toBeNull();
    expect(scoreOf(run)).toEqual({ had: 1, of: 4, missed: [], done: false });
    for (const [i, place] of FOUR.slice(1).entries()) run = gradeCell(revealCell(run, place), place, i !== 1);
    expect(scoreOf(run)).toEqual({ had: 3, of: 4, missed: [FOUR[2]], done: true });
  });

  it('grading a cell that is not the open one leaves the open one open', () => {
    const run = gradeCell(revealCell(startRun(FOUR), FOUR[1]), FOUR[0], false);
    expect(run.open).toBe(FOUR[1]);
    expect(run.graded.get(FOUR[0])).toBe(false);
  });

  it('Drill the missed again asks the missed cells only and keeps the had ones shown; its score is of the missed', () => {
    let run = startRun(FOUR);
    for (const [i, place] of FOUR.entries()) run = gradeCell(revealCell(run, place), place, i % 2 === 0);
    const again = drillMissed(run);
    expect(again.asking).toEqual([FOUR[1], FOUR[3]]);
    expect([...again.kept]).toEqual([FOUR[0], FOUR[2]]);
    expect(again.graded.size).toBe(0);
    expect(again.missWritten).toBe(false);
    run = gradeCell(revealCell(again, FOUR[1]), FOUR[1], true);
    run = gradeCell(revealCell(run, FOUR[3]), FOUR[3], true);
    expect(scoreOf(run)).toEqual({ had: 2, of: 2, missed: [], done: true });
    // a third run keeps what the first two had (a set: the screen asks it only whether a cell is kept)
    const third = drillMissed(run);
    expect(third.asking).toEqual([]);
    expect([...third.kept].sort()).toEqual([...FOUR].sort());
  });

  it("remembers that the run's first miss was written, and a new run starts over", () => {
    const run = startRun(FOUR);
    expect(markMissWritten(run).missWritten).toBe(true);
    expect(run.missWritten).toBe(false);
    expect(startRun(FOUR).missWritten).toBe(false);
  });

  it('a run with nothing to ask is never done', () => {
    expect(scoreOf(startRun([]))).toEqual({ had: 0, of: 0, missed: [], done: false });
  });
});
