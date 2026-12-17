// The figures maths of the screens against test/KNOWN-TOTALS.md section 3 (14 January 2027, creator fees spread, spec 0.6), from the parts that
// v_campaign_sums gives on the invented campaign (checked in test:db section 4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { addParts, paceStatus, partsOf, rates, timeElapsed, topAndWeakest } from "../../lib/figures";
import { compact, dayLong, mondayOf, pct, rp, rpUnit, whenWib } from "../../lib/format";

const jan14 = partsOf({
  pieces_planned: "15", pieces_posted: "14", planned_views: "2700000", views: "1516000", org: "709000", paid: "302000",
  not_split: "505000", eo: "44319", eo_v: "559000", ep: "3241", ep_v: "302000", creator_rp: "29828221.79",
  spend_rp: "24700000.00", cost_org_rp: "18301165.51", cost_paid_rp: "15100000.00", v6s: "75500",
  v6s_spend_rp: "15100000.00", thru: "54000", thru_spend_rp: "9600000.00", ad_impressions: "1320000",
});

test("rates of 14 January match the known totals", () => {
  const r = rates(jan14);
  assert.equal(r.share!.toFixed(4), "0.7013");
  assert.equal(r.erO!.toFixed(4), "0.0793");
  assert.equal(r.erP!.toFixed(4), "0.0107");
  assert.equal(r.erB!.toFixed(4), "0.0552");
  assert.equal(r.engB, 47560);
  assert.equal(r.cpvO!.toFixed(2), "25.81");
  assert.equal(r.cpvP!.toFixed(2), "50.00");
  assert.equal(r.cpvB!.toFixed(2), "35.97");
  assert.equal(r.cost6s!.toFixed(2), "200.00");
  assert.equal(r.costThru!.toFixed(2), "177.78");
});

test("adding groups gives the same rates as the whole", () => {
  const tiktok = partsOf({ pieces_planned: 7, pieces_posted: 6, views: 828000, org: 526000, paid: 302000, not_split: null, eo: 42819, eo_v: 526000, ep: 3241, ep_v: 302000, creator_rp: 18319480.53, spend_rp: 15100000, cost_org_rp: 13224242.43, cost_paid_rp: 15100000, v6s: 75500, v6s_spend_rp: 15100000 });
  const instagram = partsOf({ pieces_planned: 8, pieces_posted: 8, views: 688000, org: 183000, paid: 0, not_split: 505000, eo: 1500, eo_v: 33000, ep: null, ep_v: null, creator_rp: 11508741.26, spend_rp: 9600000, cost_org_rp: 5076923.08, cost_paid_rp: null, thru: 54000, thru_spend_rp: 9600000 });
  const all = addParts([tiktok, instagram]);
  assert.equal(all.views, 1516000);
  assert.equal(all.not_split, 505000);
  assert.equal(all.pieces_planned, 15);
  assert.equal(rates(all).share!.toFixed(4), "0.7013");
});

test("an empty denominator gives an empty rate, never 0", () => {
  const none = partsOf({ pieces_planned: 1, pieces_posted: 0 });
  const r = rates(none);
  assert.equal(r.share, null);
  assert.equal(r.erO, null);
  assert.equal(r.cpvB, null);
});

test("time elapsed and pace (K27, K29)", () => {
  assert.equal(timeElapsed("2027-01-14", "2027-01-05", "2027-01-18").toFixed(4), "0.7143");
  assert.equal(timeElapsed("2027-01-01", "2027-01-05", "2027-01-18"), 0);
  assert.equal(timeElapsed("2027-02-01", "2027-01-05", "2027-01-18"), 1);
  assert.equal(paceStatus(1.0612), "on pace");
  assert.equal(paceStatus(1.1099), "ahead");
  assert.equal(paceStatus(0.89), "behind");
  assert.equal(paceStatus(0.9), "on pace");
  assert.equal(paceStatus(null), null);
});

test("top and weakest three (K33)", () => {
  const ps = [
    { content_code: "C1", views_organic: 208000, planned_views: 300000 },
    { content_code: "C2", views_organic: 160000, planned_views: 300000 },
    { content_code: "C3", views_organic: 88000, planned_views: 100000 },
    { content_code: "C4", views_organic: 70000, planned_views: 100000 },
    { content_code: "C6", views_organic: 150000, planned_views: 250000 },
    { content_code: "C8", views_organic: null, planned_views: 250000 },
    { content_code: "C9", views_organic: 5000, planned_views: null },
  ];
  const { top, weakest } = topAndWeakest(ps);
  assert.deepEqual(top.map((p) => p.content_code), ["C3", "C4", "C1"]);
  assert.deepEqual(weakest.map((p) => p.content_code), ["C2", "C6"]);
  assert.deepEqual(topAndWeakest(ps.slice(0, 3)).weakest, []);
});

test("house formats", () => {
  assert.equal(compact(1516000), "1.5M");
  assert.equal(compact(709000), "709K");
  assert.equal(rp(53000000, true), "Rp 53 million");
  assert.equal(rp(24700000, true), "Rp 24.7 million");
  assert.equal(rp(11585889.13, true), "Rp 11.6 million"); // rounded, not cut off (step 2j-6)
  assert.equal(rp(17185889.13, true), "Rp 17.2 million");
  assert.equal(rpUnit(51.25), "Rp 51.25");
  assert.equal(pct(0.701286), "70.1%");
  assert.equal(pct(null), "–");
  assert.equal(dayLong("2027-01-14"), "14 January 2027");
  assert.equal(mondayOf("2027-01-14"), "2027-01-11");
  assert.equal(mondayOf("2027-01-11"), "2027-01-11");
  assert.equal(whenWib("2027-01-14T22:31:00Z"), "15 January 2027, 05:31 WIB");
});
