// The weekly check stays off the screens until its button exists (lib/weekly-check.ts; step T-19).
import { test } from "node:test";
import assert from "node:assert/strict";
import { WEEKLY_CHECK_ON, weeklyCheckJob } from "../../lib/weekly-check";

test("the weekly check is hidden, and How it works does not name the Monday job", () => {
  assert.equal(WEEKLY_CHECK_ON, false);
  assert.deepEqual(weeklyCheckJob(), []);
});
test("with the switch on, the Monday job is back", () => {
  assert.deepEqual(weeklyCheckJob(true), [["KOL operations", "This site", "Marks each week as checked on Monday"]]);
});
