// The run strip and How it works (step 2j-3): a step is green only when it ran today (WIB) and its figures are in;
// otherwise it carries a callout. Invented rows only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { issueItem, latestTime, runStrip, sourceStatus, todayWib, type Runs } from "../../lib/attention";

const now = new Date("2027-01-15T00:30:00Z"); // 07:30 WIB on 15 January 2027
const empty: Runs = { jobs: new Map(), fetches: [], reads: [], loads: [] };
const full: Runs = {
  jobs: new Map([
    ["sheet_reader", { job: "sheet_reader", started_at: "2027-01-14T17:05:00Z", finished_at: "2027-01-14T17:06:00Z", result: "ok" }],
    ["fetcher", { job: "fetcher", started_at: "2027-01-14T17:15:00Z", finished_at: "2027-01-14T17:19:00Z", result: "ok" }],
    ["paid_copier", { job: "paid_copier", started_at: "2027-01-15T00:12:00Z", finished_at: "2027-01-15T00:15:00Z", result: "ok" }],
    ["merge", { job: "merge", started_at: "2027-01-15T00:16:00Z", finished_at: "2027-01-15T00:16:30Z", result: "ok" }],
  ]),
  fetches: [
    { platform: "tiktok", reading_date: "2027-01-14", status: "succeeded", links_sent: 7, answered: 7, failed: 0, started_at: "2027-01-14T17:15:00Z", finished_at: "2027-01-14T17:18:00Z" },
    { platform: "instagram", reading_date: "2027-01-14", status: "succeeded", links_sent: 7, answered: 6, failed: 1, started_at: "2027-01-14T17:15:00Z", finished_at: "2027-01-14T17:19:00Z" },
  ],
  reads: [{ mp_code: "MP-2701-901", result: "ok", started_at: "2027-01-14T17:05:00Z", finished_at: "2027-01-14T17:06:00Z" }],
  loads: [
    { platform: "TikTok", complete_to: "2027-01-14", last_load_finished_at: "2027-01-15T00:10:00Z", has_views_1s: true, has_placement: false },
    { platform: "Meta", complete_to: "2027-01-13", last_load_finished_at: "2027-01-15T00:11:00Z", has_views_1s: true, has_placement: false },
  ],
};

test("today is counted in Jakarta time", () => {
  assert.equal(todayWib(new Date("2027-01-14T17:05:00Z")), "2027-01-15"); // 00:05 WIB
  assert.equal(todayWib(new Date("2027-01-14T16:59:00Z")), "2027-01-14");
});

test("with no run recorded, every step carries a callout", () => {
  const st = runStrip(empty, ["MP-2701-901"], null, null, now);
  assert.equal(st.length, 6);
  assert.ok(st.every((x) => !x.ok));
  assert.equal(st[0].text, "no run recorded yet");
});

test("a morning run: green where in, a callout where not", () => {
  const st = runStrip(full, ["MP-2701-901"], "2027-01-14", "2027-01-13", now);
  const by = Object.fromEntries(st.map((x) => [x.name, x]));
  assert.equal(by["Sheet reader"].ok, true);
  assert.equal(by["Sheet reader"].when, "00:06");
  assert.equal(by["Sheet reader"].text, "1 of 1 sheets read");
  assert.equal(by["Apify"].ok, false); // one Instagram link did not answer
  assert.equal(by["Apify"].text, "13 of 14 links answered");
  assert.equal(by["Views ready"].ok, true);
  assert.equal(by["Paid copier"].ok, false); // paid complete to 13 January, views to 14
  assert.equal(by["Organic split ready"].text, "to 13 Jan");
});

test("How it works: a check mark when loaded, a callout when not", () => {
  const camps = [{ mp_code: "MP-2701-901", title: "Crunch Week", state: "live" }];
  const att = [{ kind: "unmatched_ad" }, { kind: "not_in_linktrace" }];
  const src = sourceStatus(full, camps, att, "2027-01-14", "2027-01-13", now);
  const by = Object.fromEntries(src.map((x) => [x.name, x]));
  assert.equal(by["Workbook: Crunch Week"].ok, true);
  assert.equal(by["LinkTrace codes and links"].ok, false);
  assert.equal(by["Apify: TikTok"].ok, true);
  assert.equal(by["Apify: Instagram"].ok, false);
  assert.equal(by["Ian's ad load: Meta"].ok, false); // no placement yet
  assert.match(by["Ian's ad load: Meta"].detail, /placement/);
  assert.equal(by["Ian's ad load: TikTok"].ok, true);
  assert.equal(by["Ad names"].status, "1 ad not matched");
});

test("an issue reads in plain words with who acts and what to do", () => {
  const it = issueItem({ id: "issue:1", kind: "read_failed", subject: "KC-2701-902-C020", detail: "urgent: three days", first_seen: "2027-01-12", last_seen: "2027-01-14", urgent: true, who: "KOL Executive", kind_group: "fix" }, "/?piece=x", "tt_bravo · TikTok video · C020");
  assert.equal(it.title, "Read failed");
  assert.equal(it.todo, "Open the link; check it is public");
  assert.equal(it.sub, "tt_bravo · TikTok video · C020 · urgent: three days · since 12 Jan");
  assert.equal(it.urgent, true);
});

test("step T-15: a boost mismatch reads by its cause, and a tab behind says what to press", () => {
  const read = (kind: string, detail: string) => { const it = issueItem({ id: "issue:1", kind, subject: "KC-2701-902-C002", detail }, null, null); return [it.title, it.todo]; };
  assert.deepEqual(read("boost_mismatch", "ad tt-ad-1004, piece not marked Boosted"), ["Ad found, piece not marked Boosted", "Decide the boost in LinkTrace"]);
  for (const n of ["1", "1 or 2"])
    assert.deepEqual(read("boost_mismatch", `ad tt-ad-1001, set-up code DP-2701-903-S04 is not a code of paid line ${n}`), ["Ad under another paid line", "Check the ad's set-up code against the paid line"]);
  assert.deepEqual(read("boost_tab_behind", "LinkTrace says Yes, Pieces AB says No"), ["LinkTrace tab behind", 'Press "Write the LinkTrace tab now" in LinkTrace']);
});

test("the latest run is found by time, also from Date objects (step 2j-4 review)", () => {
  // Thursday 17 December 2026 is later than Wednesday 16 December, though "Wed" sorts after "Thu" as text
  const thu = new Date("2026-12-17T09:00:00Z"), wed = new Date("2026-12-16T09:00:00Z");
  assert.equal(latestTime([thu, wed, null]), thu.toISOString());
  assert.equal(latestTime([]), undefined);
});
