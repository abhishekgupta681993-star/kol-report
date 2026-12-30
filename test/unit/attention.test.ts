// The run strip and How it works (step 2j-3): a step is green only when it ran today (WIB) and its figures are in;
// otherwise it carries a callout. Invented rows only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanLine } from "../../lib/clean-line";
import { issueItem, latestTime, liveSheets, runStrip, sourceStatus, todayWib, unstoredItems, type Runs } from "../../lib/attention";

const now = new Date("2027-01-15T00:30:00Z"); // 07:30 WIB on 15 January 2027
const empty: Runs = { jobs: new Map(), fetches: [], reads: [], allReads: [], noSheet: [], loads: [] };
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
  allReads: [
    { mp_code: "MP-2701-901", result: "ok", started_at: "2027-01-14T17:05:00Z" },
    { mp_code: "MP-2701-921", result: "not read", started_at: "2027-01-14T17:05:30Z" },
    { mp_code: "MP-2701-941", result: "ok", started_at: "2027-01-13T17:05:00Z" }, // yesterday: no longer live
  ],
  noSheet: [{ mp_code: "MP-2701-911", last_seen: "2027-01-15" }, { mp_code: "MP-2701-951", last_seen: "2027-01-12" }],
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
  assert.equal(Object.fromEntries(sourceStatus(full, camps, [], "2027-01-14", "2027-01-13", now).map((x) => [x.name, x]))["Ad names"].status, "no unmatched ad listed");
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

test("T-16: at all clients the strip counts every live campaign of LinkTrace, below that the selection's own", () => {
  assert.deepEqual(liveSheets(full, now), { read: 1, total: 3 });
  const all = runStrip(full, null, "2027-01-14", "2027-01-13", now)[0];
  assert.equal(all.text, "1 of 3 sheets read");
  assert.equal(all.ok, false);
  assert.equal(runStrip(full, ["MP-2701-901"], "2027-01-14", "2027-01-13", now)[0].text, "1 of 1 sheets read");
  // a run that left no mark (it failed before the first campaign) never reads "0 of 0" or shows green
  const failed = { ...full, allReads: [], noSheet: [], jobs: new Map([["sheet_reader", { ...full.jobs.get("sheet_reader")!, result: "failed" }]]) };
  const f = runStrip(failed, null, null, null, now)[0];
  assert.equal(f.text, "no sheet read; job failed");
  assert.equal(f.ok, false);
});

const unread = [
  { id: "issue:1", kind: "no_sheet_linked", mp_code: "MP-2701-931", subject: "MP-2701-931", first_seen: "2027-01-13", last_seen: "2027-01-15", who: "Workbook owner", kind_group: "fix" },
  { id: "issue:2", kind: "no_sheet_linked", mp_code: "MP-2701-911", subject: "MP-2701-911", first_seen: "2027-01-13", last_seen: "2027-01-15", who: "Workbook owner", kind_group: "fix" },
  { id: "issue:3", kind: "sheet_not_read", mp_code: "MP-2701-921", subject: "MP-2701-921", detail: "not read: workbook version 0.5 is not 0.6, 0.7, 0.8 or 0.9", first_seen: "2027-01-13", last_seen: "2027-01-15", who: "Workbook owner", kind_group: "fix" },
  { id: "issue:4", kind: "bad_link", mp_code: "MP-2701-901", subject: "KC-2701-902-C012", who: "KOL Executive", kind_group: "fix" },
];

test("T-16: campaigns never stored: no sheet linked shares one line, a sheet not read keeps its own", () => {
  const it = unstoredItems(unread, new Set(["MP-2701-901"]));
  assert.deepEqual(it.map((x) => [x.title, x.sub, x.who, x.href]), [
    ["Sheet not read today", "MP-2701-921 · not read: workbook version 0.5 is not 0.6, 0.7, 0.8 or 0.9 · since 13 Jan", "Workbook owner", null],
    ["No sheet linked in LinkTrace: 2 campaigns", "MP-2701-911, MP-2701-931", "Workbook owner", null],
  ]);
  assert.equal(unstoredItems(unread.slice(1), new Set(["MP-2701-901"]))[0].title, "No sheet linked in LinkTrace");
});

test("T-16: How it works names the sheets not read with the reason, and counts no sheet linked apart (findings 12, 17)", () => {
  const camps = [{ mp_code: "MP-2701-901", title: "Crunch Week", state: "live" }, { mp_code: "MP-2701-961", state: "completed" }];
  const src = sourceStatus({ ...full, reads: [{ ...full.reads[0], result: "not read", reason: "not read: tab Pieces is missing" }] }, camps,
    [...unread, { kind: "sheet_not_read", mp_code: "MP-2701-961" }], "2027-01-14", "2027-01-13", now);
  const by = Object.fromEntries(src.map((x) => [x.name, x]));
  assert.equal(by["Workbook: Crunch Week"].status, "not read: tab Pieces is missing"); // once, not "not read: not read:"
  assert.equal(by["Workbook: MP-2701-921"].detail, "workbook version 0.5 is not 0.6, 0.7, 0.8 or 0.9");
  assert.equal(by["Workbook: MP-2701-921"].status, "not read since 13 Jan");
  assert.equal(by["Workbook: MP-2701-961"], undefined); // completed: not read on purpose
  assert.equal(by["Sheets linked in LinkTrace"].status, "2 campaigns with no sheet linked");
  assert.match(by["Sheets linked in LinkTrace"].detail, /MP-2701-911, MP-2701-931/);
  assert.equal(by["LinkTrace codes and links"].ok, true); // no campaign counted as a code
});

test("T-16: no address, login, key or path in a detail line; codes, counts and versions stay", () => {
  const cases: [string, string][] = [
    ["failed: getaddrinfo ENOTFOUND db.demo-host.test", "failed: getaddrinfo ENOTFOUND <address>"],
    ["failed: connect ECONNREFUSED 10.1.2.3:5432", "failed: connect ECONNREFUSED <address>"],
    ["failed: connect to 10.1.2.3:5432 timed out", "failed: connect to <address> timed out"],
    ["failed: connect ECONNREFUSED ::1:5432", "failed: connect ECONNREFUSED <address>"],
    ['failed: password authentication failed for user "demo_app"', "failed: password authentication failed for user <login>"],
    ["failed: postgres://demo:made-up@db.demo-host.test:5432/x", "failed: <address>"],
    ["failed: write CONNECT_TIMEOUT db.demo-host.test:6543", "failed: write CONNECT_TIMEOUT <address>"],
    ["refused for reader@demo-host.test", "refused for <email>"],
    ["token=made-up-value was refused", "token=<key> was refused"],
    ["Bearer made.up.value refused", "<key> refused"],
    ["ENOENT: no such file, open '/etc/demo/key.json'", "ENOENT: no such file, open '<path>'"],
  ];
  for (const [a, b] of cases) assert.equal(cleanLine(a), b);
  for (const same of [
    "17 campaigns: 1 read, 3 not read, 13 no sheet linked",
    "2 campaigns: 1 read, 0 not read, 1 no sheet linked, LinkTrace's ad placements could not be read, so planned paid lines come from the workbook",
    "reading date 2027-01-14: tiktok 7 links, instagram 7 links", "MP-2701-901 7 days, 4 piece days, checks passed",
    "load 0b9f7c1e-7a44-4d0e-9f0e-0d6a3b1c2d3e: 3 ads, 12 rows (9 matched); complete to TikTok 13 January 2027; 1 unmatched ads",
    "not read: Social plan O23 says Set-up code (made here), expected Paid line (number)", "Apify answered 401 for /v2/acts/demo~scraper/runs",
    "failed: APIFY_TOKEN is not set (the company Apify key, in the settings file).", "14 January 2027 00:15 WIB: relation \"v_x\" does not exist",
  ]) assert.equal(cleanLine(same), same);
  const link = issueItem({ kind: "bad_link", subject: "KC-2701-902-C012", detail: "https://vt.tiktok.com/abc", who: "KOL Executive" }, null, null);
  assert.match(link.sub, /vt\.tiktok\.com/); // someone has to correct the link, so it stays
});
