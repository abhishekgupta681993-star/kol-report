// The weekly check on the screens (step T-19, audit finding A-07; Abhishek, 29 December 2026): no button marks a week
// as checked yet, so every figure would stay "Unchecked" for good. Until the button exists, the screens say nothing
// about it, for staff and the brand team. The weekly_checks table, the merge's `checked` (M11) and the view's
// as_of_checked stay as they are.
//
// To bring it back once the button exists: set WEEKLY_CHECK_ON to true. That one word returns the Unchecked mark
// beside the figures and in Readings by day, the line in Needs attention, the words in the trace and the Monday job in
// How it works.
export const WEEKLY_CHECK_ON: boolean = false;

/** The Monday job in the How it works table "Who does what" (who, where, what). */
export const weeklyCheckJob = (on = WEEKLY_CHECK_ON): [string, string, string][] =>
  on ? [["KOL operations", "This site", "Marks each week as checked on Monday"]] : [];
