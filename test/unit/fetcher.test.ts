// The Apify fetcher's parts that need no database (lib/jobs/fetcher.ts, apify.ts, webhook.ts): times turned into
// Jakarta days (G3, G4), the exact input of spec 5.1, Apify's run states and the webhook's checks. Invented values.
import { test } from "node:test";
import assert from "node:assert/strict";
import { actorInput, adHocWebhooks, linksOfInput } from "../../lib/jobs/apify";
import { ourStatus, postedAt, readingDate } from "../../lib/jobs/fetcher";
import { jakartaDate } from "../../lib/jobs/sheet-plan";
import { runIdOf, secretMatches } from "../../lib/jobs/webhook";

test("the reading date is yesterday in Jakarta, even though 00:15 WIB is still the day before in UTC (G4)", () => {
  assert.equal(readingDate(new Date("2027-01-13T00:15:00+07:00")), "2027-01-12");
  assert.equal(readingDate(new Date("2027-01-12T17:15:00Z")), "2027-01-12"); // the same moment, written in UTC
  assert.equal(readingDate(new Date("2027-01-13T01:15:00+07:00")), "2027-01-12"); // the second 30-minute check
});

test("a post's time from Apify (UTC) gives its Jakarta day, including posts between 00:00 and 06:59 WIB (G3, A4)", () => {
  const day = (iso: string | null) => (iso ? jakartaDate(new Date(iso)) : null);
  // 9 January 00:30 WIB and 06:59 WIB are still 8 January in UTC
  assert.equal(day(postedAt("tiktok", { createTimeISO: "2027-01-08T17:30:00.000Z" })), "2027-01-09");
  assert.equal(day(postedAt("instagram", { timestamp: "2027-01-08T23:59:00.000Z" })), "2027-01-09");
  assert.equal(day(postedAt("instagram", { timestamp: "2027-01-09T00:00:00.000Z" })), "2027-01-09"); // 07:00 WIB
  assert.equal(day(postedAt("tiktok", { createTimeISO: "2027-01-08T16:59:59.000Z" })), "2027-01-08"); // 23:59 WIB
  // The fixture's C004: posted 11 January 01:00 WIB, the sheet says 10 January: posting day differs
  assert.equal(day(postedAt("tiktok", { createTimeISO: "2027-01-10T18:00:00.000Z" })), "2027-01-11");
  // TikTok createTime is in seconds, used only when createTimeISO is missing
  assert.equal(postedAt("tiktok", { createTime: 1799431800 }), new Date(1799431800 * 1000).toISOString());
  assert.equal(postedAt("tiktok", { createTimeISO: "2027-01-08T17:30:00.000Z", createTime: 1 }), "2027-01-08T17:30:00.000Z");
  // A time with an offset is read with it; a time without a zone mark is not guessed
  assert.equal(postedAt("instagram", { timestamp: "2027-01-09T00:30:00+07:00" }), "2027-01-08T17:30:00.000Z");
  assert.equal(postedAt("instagram", { timestamp: "2027-01-09T00:30:00" }), null);
  assert.equal(postedAt("instagram", {}), null);
  assert.equal(postedAt("instagram", { createTime: 1799431800 }), null); // createTime is TikTok's only
});

test("the input is exactly spec 5.1's, nothing else", () => {
  const links = ["https://www.tiktok.com/@a/video/1"];
  assert.deepEqual(actorInput("tiktok", links), {
    postURLs: links, scrapeRelatedVideos: false, shouldDownloadVideos: false, shouldDownloadCovers: false,
    shouldDownloadSlideshowImages: false, shouldDownloadAvatars: false, shouldDownloadMusicCovers: false,
    downloadSubtitlesOptions: "NEVER_DOWNLOAD_SUBTITLES", commentsPerPost: 0,
  });
  assert.deepEqual(actorInput("instagram", ["https://www.instagram.com/reel/x"]), {
    username: ["https://www.instagram.com/reel/x"], includeSharesCount: false, includeTranscript: false, includeDownloadedVideo: false,
  });
  assert.deepEqual(linksOfInput("tiktok", actorInput("tiktok", links)), links);
  const [hook] = adHocWebhooks({ url: "https://example.test/api/jobs/apify-webhook", secret: "s" });
  assert.deepEqual(hook.eventTypes, ["ACTOR.RUN.SUCCEEDED", "ACTOR.RUN.FAILED", "ACTOR.RUN.TIMED_OUT", "ACTOR.RUN.ABORTED"]);
  assert.deepEqual(JSON.parse(hook.headersTemplate), { Authorization: "Bearer s" });
});

test("Apify's run states in fetch_runs' words", () => {
  const got = ["READY", "RUNNING", "TIMING-OUT", "ABORTING", "SUCCEEDED", "FAILED", "TIMED-OUT", "ABORTED"].map(ourStatus);
  assert.deepEqual(got, ["running", "running", "running", "running", "succeeded", "failed", "timed out", "aborted"]);
});

test("the webhook: refused without the exact secret; the run id read safely (5.2.1)", () => {
  assert.equal(secretMatches("Bearer abc123", "abc123"), true);
  for (const h of [null, "", "abc123", "Bearer abc12", "Bearer abc1234", "bearer abc123"]) assert.equal(secretMatches(h, "abc123"), false, String(h));
  assert.equal(secretMatches("Bearer ", ""), false); // no secret set: always refused
  assert.equal(runIdOf({ eventData: { actorRunId: "HG7ML7M8z78YcAPEB" } }), "HG7ML7M8z78YcAPEB");
  assert.equal(runIdOf({ resource: { id: "run-tt-1" } }), "run-tt-1");
  for (const b of [null, {}, { eventData: { actorRunId: "../x" } }, { eventData: { actorRunId: 5 } }]) assert.equal(runIdOf(b), null);
});
