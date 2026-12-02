# Changelog: @learn-kit/table

Newest first. Breaking changes come first in a release, each with its migration in one sentence.

## 0.1.0 (2026-12-02)

- New: the table library, carved from Lampas's paradigm core (mw-g2cslw4.1), pure and with no React, no Dexie and no subject; it imports only
  the `Level` type of `learn-kit/graph`.
- New: the shape: `Table`, `Row`, `Column` and `Cell` (a form, the needs it waits on, `absent` for a gap), generic over the app's own cell;
  `cellName` and `cellsOf`.
- New: the standing: `Extent` (`EXTENTS`, `DEFAULT_EXTENT`, `isExtent`), `withinExtent`, `isAvailable`, `standingOf` (open, notYet, outside,
  locked from `Levels`, a map of need to `Level`), `missingNeeds` and `availableCount`.
- New: the Drill as a value the app keeps: `startRun`, `revealCell`, `gradeCell`, `markMissWritten`, `scoreOf` and `drillMissed`.
- New: Fill the table: `shownCells`, `startFill` (shuffled by an injected random, never in the table's order), `tileFits`, `fillOf`,
  `placeTile`, `slipWritten`, `showTheRest` and `fillScore`.
- New: the layout, the width passed in: `columnsThatFit`, `columnNeedRem` and `blocksOf`, with a `Sizing` the app passes for its forms'
  width (`DEFAULT_SIZING`, `formSizeOf`).
