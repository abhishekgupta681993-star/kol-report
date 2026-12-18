// Step 4a-2: the weekend run-log reader flags a missing run and a failed run, and nothing on a normal morning.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { parse, report } = require("../tools/read-run-log.js");

test("read-run-log: invented weekend sample", () => {
  const runs = parse(readFileSync(new URL("../fixtures/run-log-sample.txt", import.meta.url), "utf8"));
  assert.equal(runs.length, 2 * (2 + 9 + 35) + 1);
  const rows = report(runs.concat(parse("2026-12-21T07:00:03+0700 vps run-job.sh[1]: paid copier: skipped, not built yet (step 4b-1)")));
  const at = (day: string, job: string) => rows.find((r: { day: string; job: string }) => r.day === day && r.job === job).check;
  assert.equal(at("2026-12-19", "sheet_reader"), "as expected");
  assert.equal(at("2026-12-19", "paid_copier"), "as expected");
  assert.equal(at("2026-12-20", "sheet_reader"), "expected 1 run");
  assert.equal(at("2026-12-20", "paid_copier"), "1 failed");
  assert.equal(at("2026-12-21", "paid_copier"), "part day");
});
