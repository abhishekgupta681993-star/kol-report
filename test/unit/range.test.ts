// The date range and the lens (step 2j-5): reading them from the address, keeping them when a level changes, and the
// share of a campaign's days that falls inside a range (docs/METRICS.md part 2.6, R1). The invented campaign runs
// 5 to 18 January 2027 with figures to 14 January (test/KNOWN-TOTALS.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { hrefFor, readSelection, timeShare } from "../../lib/dashboard";
import { rangeLabel } from "../../lib/format";

const camp = { start_date: "2027-01-05", end_date: "2027-01-18", as_of: "2027-01-14" };
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-12, `${a} is not ${b}`);

test("the range and the lens are read from the address, and a bad value is dropped", () => {
  const s = readSelection({ from: "2027-01-13", to: "2027-01-14", lens: "paid", mp: "MP-TEST-01" });
  assert.equal(s.from, "2027-01-13");
  assert.equal(s.to, "2027-01-14");
  assert.equal(s.lens, "paid");
  const bad = readSelection({ from: "13/01/2027", lens: "impressions" });
  assert.equal(bad.from, "");
  assert.equal(bad.lens, "overall");
  const swapped = readSelection({ from: "2027-01-14", to: "2027-01-10" });
  assert.deepEqual([swapped.from, swapped.to], ["2027-01-10", "2027-01-14"]);
});

test("changing a level keeps the range, the lens and Live or All", () => {
  const s = readSelection({ client: "Demo Client", brand: "Demo Brand", status: "all", from: "2027-01-13", to: "2027-01-14", lens: "organic" });
  const h = hrefFor(s, { brand: "Other Brand" });
  const q = new URLSearchParams(h.slice(2));
  assert.equal(q.get("from"), "2027-01-13");
  assert.equal(q.get("to"), "2027-01-14");
  assert.equal(q.get("lens"), "organic");
  assert.equal(q.get("status"), "all");
  assert.equal(q.get("client"), "Demo Client");
  // Overall is the default and is left out of the address
  assert.equal(new URLSearchParams(hrefFor(s, { lens: "overall" }).slice(2)).get("lens"), null);
});

test("R1: the share of the campaign's days inside a range stops at the latest day", () => {
  near(timeShare(camp, "", ""), 10 / 14);
  near(timeShare(camp, "2027-01-13", "2027-01-14"), 2 / 14);
  near(timeShare(camp, "2027-01-13", "2027-01-31"), 2 / 14); // ends on 14 January, the latest day
  near(timeShare(camp, "2026-12-01", "2026-12-31"), 0); // before the campaign
});

test("range labels read as dates in full words", () => {
  assert.equal(rangeLabel("2027-01-13", "2027-01-14"), "13 Jan to 14 Jan 2027");
  assert.equal(rangeLabel("2026-12-30", "2027-01-02"), "30 Dec 2026 to 2 Jan 2027");
  assert.equal(rangeLabel("2027-01-14", "2027-01-14"), "14 Jan 2027");
});

test("a date that is not a real calendar day is ignored, not sent to the database (step 2j-4 review)", () => {
  assert.equal(readSelection({ from: "2026-02-30", to: "2026-13-01" }).from, "");
  assert.equal(readSelection({ from: "2026-02-30", to: "2026-13-01" }).to, "");
  assert.equal(readSelection({ from: "2027-01-13" }).from, "2027-01-13");
});
