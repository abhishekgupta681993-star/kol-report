// The nightly checks C1 to C7 without a database (lib/jobs/checks.ts nightlyChecks, spec part 14.2, step 4b-5): the
// state the checks read, built from the seed after the third morning (today 15 January 2027), must give
// test/KNOWN-TOTALS.md section 6 (C3 only), and each case of test/fixtures/check-cases.json, applied to that state,
// exactly its expected data_check_failed issues. test/db/paid-copier.ts runs the same cases through the jobs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nightlyChecks, type CheckState } from "../../lib/jobs/checks";
import { readSeed } from "../../lib/test-campaign";
import { fixtureJson } from "../tools/fixture-sources";

const T = readSeed().tables;
type Expect = { subject: string; detail: string; urgent: boolean };
const CASES = fixtureJson<{ base_expected_data_check_failed: Expect[]; cases: { id: string; expected_data_check_failed: Expect[] }[] }>("check-cases.json");

function base(): CheckState {
  const matched = T.paid_ad_daily.filter((r) => r.match_state === "matched");
  const spendTo = (platform: string, ct: string) => T.paid_ad_daily.filter((r) => r.platform === platform && String(r.date) <= ct).reduce((t, r) => t + Number(r.spend_rp), 0);
  const codes = [...new Set(matched.map((r) => String(r.content_code)))];
  return {
    today: "2027-01-15",
    campaignDays: T.campaign_daily as unknown as CheckState["campaignDays"],
    readings: T.post_readings as unknown as CheckState["readings"],
    night: { readingDate: "2027-01-14", due: 8 },
    paidCopy: [
      { platform: "TikTok", complete_to: "2027-01-14", copied: spendTo("TikTok", "2027-01-14"), source: spendTo("TikTok", "2027-01-14") },
      { platform: "Meta", complete_to: "2027-01-13", copied: spendTo("Meta", "2027-01-13"), source: spendTo("Meta", "2027-01-13") },
    ],
    fresh: [{ platform: "TikTok", complete_to: "2027-01-14" }, { platform: "Meta", complete_to: "2027-01-13" }],
    piecePaid: codes.map((c) => {
      const rs = matched.filter((r) => r.content_code === c);
      const s = (k: string) => rs.reduce((t, r) => t + Number(r[k] ?? 0), 0);
      return { content_code: c, plays: s("views_1s"), impressions: s("impressions"), views_6s: s("views_6s") };
    }),
    screenshots: [{ content_code: "KC-2701-902-C021", day: "2027-01-13", label: "day 7", views: 33000 }],
  };
}
const got = (s: CheckState) => nightlyChecks(s).map((r) => ({ subject: r.subject, detail: r.detail, urgent: !!r.urgent }))
  .sort((a, b) => a.subject.localeCompare(b.subject));
const want = (id?: string) => [...(id ? CASES.cases.find((c) => c.id === id)!.expected_data_check_failed : CASES.base_expected_data_check_failed)]
  .sort((a, b) => a.subject.localeCompare(b.subject));

test("KNOWN-TOTALS section 6: after the third morning only C3 fires (14 January 2027: 7 of 8 readings, 87.5%)", () => {
  assert.deepEqual(got(base()), want());
  const s = base();
  assert.deepEqual(s.paidCopy!.map((p) => `${p.platform} ${p.copied}`), ["TikTok 16900000", "Meta 12000000"]); // C4's sums
});

test("C3 by morning (section 6): 80.0% on 12 January, 70.0% on 13 January (not urgent), 87.5% on 14 January", () => {
  const night = (rd: string, due: number) => ({ ...base(), readings: base().readings.filter((r) => r.reading_date <= rd), night: { readingDate: rd, due } });
  const c3 = (s: CheckState) => nightlyChecks(s).filter((r) => r.check === "C3").map((r) => `${r.detail}${r.urgent ? " urgent" : ""}`);
  assert.deepEqual(c3(night("2027-01-12", 10)), ["12 January 2027: 8 of 10 readings, 80.0%"]);
  assert.deepEqual(c3(night("2027-01-13", 10)), ["13 January 2027: 7 of 10 readings, 70.0%"]);
  assert.deepEqual(c3(night("2027-01-14", 8)), ["14 January 2027: 7 of 8 readings, 87.5%"]);
});

test("check-C1: the stored row of 14 January says views_paid 312,000", () => {
  const s = base();
  s.campaignDays = s.campaignDays.map((d) => (d.date === "2027-01-14" ? { ...d, views_paid: 312000 } : d));
  assert.deepEqual(got(s), want("check-C1"));
});

test("check-C2: C003 reads 70,000 on 14 January (75,000 the day before)", () => {
  const s = base();
  s.readings = s.readings.map((r) => (r.content_code === "KC-2701-902-C003" && r.reading_date === "2027-01-14" ? { ...r, views: 70000 } : r));
  assert.deepEqual(got(s), want("check-C2"));
});

test("check-C3: the third morning's Instagram run returns nothing (4 of 8, urgent)", () => {
  const ig = new Set(T.pieces.filter((p) => p.platform === "instagram").map((p) => p.content_code));
  const s = base();
  s.readings = s.readings.filter((r) => !(ig.has(r.content_code) && r.reading_date === "2027-01-14"));
  assert.deepEqual(got(s), want("check-C3"));
});

test("check-C4: the copy lost tt-ad-1001's 12 January row (Rp 2,500,000)", () => {
  const s = base();
  s.paidCopy = s.paidCopy!.map((p) => (p.platform === "TikTok" ? { ...p, copied: p.copied - 2500000 } : p));
  assert.deepEqual(got(s), want("check-C4"));
});

test("check-C5: the checks run on 17 January with nothing newer loaded", () => {
  assert.deepEqual(got({ ...base(), today: "2027-01-17" }), want("check-C5"));
});

test("check-C6: tt-ad-1001's 6-second views on 14 January are 300,000 instead of 5,000", () => {
  const s = base();
  s.piecePaid = s.piecePaid.map((p) => (p.content_code === "KC-2701-902-C001" ? { ...p, views_6s: p.views_6s - 5000 + 300000 } : p));
  assert.deepEqual(got(s), want("check-C6"));
});

test("check-C7: a fetched reading of C021 on its day 7 says 25,000; the screenshot 33,000", () => {
  const s = base();
  s.readings = [...s.readings, { content_code: "KC-2701-902-C021", reading_date: "2027-01-13", views: 25000, flag: null }];
  assert.deepEqual(got(s), want("check-C7"));
});

test("C6 checks plays against impressions first; C4 and C5 not worked out leave nothing (assumptions C-Q2, C-Q3)", () => {
  const s = base();
  s.piecePaid = [{ content_code: "KC-2701-902-C001", plays: 600000, impressions: 540000, views_6s: 700000 }];
  assert.deepEqual(nightlyChecks(s).filter((r) => r.check === "C6").map((r) => r.detail), ["paid plays started 600,000 exceed ad impressions 540,000"]);
  assert.deepEqual(nightlyChecks({ ...base(), paidCopy: null, fresh: [{ platform: "TikTok", complete_to: null }], today: "2027-02-01" })
    .map((r) => r.check), ["C3"]);
});
