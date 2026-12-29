// Job 2, the Apify fetcher (docs/SPEC-DATA-JOBS.md part 5). Three entry points, each called inside the fetcher's
// lock (G9) by scripts/run-job.ts or the webhook route:
//   startFetch      when the sheet reader ends, 00:30 or 01:00 at the latest (G17): one run per platform with every
//                   piece due a reading for yesterday (5.1)
//   runEnded        the Apify webhook: reads the answers of a run that has ended (5.2)
//   fetchCheck      every 15 minutes from 00:30 to 02:30: the 30-minute check (5.2)
// Each answer is checked (5.3) and stored in post_readings, of the answer itself only the fields the report uses (3.5,
// lib/jobs/reading-fields.ts); fetch_runs (3.6) logs each run. Once no run of the
// reading date is still going, the fetcher's issues that did not come up again are closed and the merge starts.
// Test campaigns are never sent (G15). Times from Apify are UTC and are turned into Jakarta time before a date is
// taken (G3).
import type postgres from "postgres";
import { actorInput, apifyHttp, linksOfInput, type ApifyClient, type ApifyRun, type Platform, type Webhook } from "./apify";
import { raiseIssues, type Issue } from "./issues";
import { keptAnswer } from "./reading-fields";
import { addDays, jakartaDate, normaliseLink } from "./sheet-plan";
import type { JobOutcome, Trigger } from "./index";

type Tx = postgres.TransactionSql;
type Item = Record<string, unknown>;
const RAISED_BY = "fetcher";
const PLATFORMS: Platform[] = ["tiktok", "instagram"];
const MAX_LINKS = 1000;

export type FetcherOptions = {
  trigger: Trigger;
  now?: Date;
  apify?: ApifyClient;
  webhook?: Webhook;
};

type Ctx = { now: Date; apify: ApifyClient; webhook: () => Webhook };

function ctxOf(o: FetcherOptions): Ctx {
  return {
    now: o.now ?? new Date(),
    apify: o.apify ?? apifyHttp(),
    webhook: () => {
      if (o.webhook) return o.webhook;
      const base = (process.env.AUTH_URL ?? "").trim().replace(/\/+$/, "");
      const secret = (process.env.CRON_SECRET ?? "").trim();
      if (!base || !secret) throw new Error("AUTH_URL and CRON_SECRET must be set for the Apify webhook.");
      return { url: `${base}/api/jobs/apify-webhook`, secret };
    },
  };
}

/** The reading date: yesterday's Jakarta date (G4). */
export const readingDate = (now: Date) => addDays(jakartaDate(now), -1);

/** Apify's run states in the words of fetch_runs.status (3.6). */
export function ourStatus(apifyStatus: string): string {
  switch (apifyStatus.toUpperCase()) {
    case "SUCCEEDED": return "succeeded";
    case "FAILED": return "failed";
    case "TIMED-OUT": case "TIMED_OUT": return "timed out";
    case "ABORTED": return "aborted";
    default: return "running"; // READY, RUNNING, TIMING-OUT, ABORTING
  }
}

/**
 * When a post was published, as an exact moment (ISO, UTC), or null when it is not known for certain: TikTok
 * createTimeISO, else createTime (Unix seconds); Instagram timestamp. A time without a zone mark is not guessed (G3).
 */
export function postedAt(platform: Platform, item: Item): string | null {
  const iso = platform === "tiktok" ? item.createTimeISO : item.timestamp;
  if (typeof iso === "string" && /(Z|[+-]\d{2}:?\d{2})$/i.test(iso.trim()) && !Number.isNaN(Date.parse(iso))) {
    return new Date(iso).toISOString();
  }
  if (platform === "tiktok" && typeof item.createTime === "number" && item.createTime > 0) {
    return new Date(item.createTime * 1000).toISOString();
  }
  return null;
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);
const str = (v: unknown): string | null => (v === null || v === undefined || v === "" ? null : String(v));

async function settings(tx: Tx) {
  const rows = await tx`select key, value from settings where key in ('read_photo_posts', 'instagram_views_field')`;
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  return {
    readPhotos: get("read_photo_posts") === true,
    instagramViews: typeof get("instagram_views_field") === "string" ? (get("instagram_views_field") as string) : "videoPlayCount",
  };
}

type DuePiece = { content_code: string; mp_code: string; post_link: string };

/** 5.1: the pieces of one platform due a reading for a reading date, by link. */
async function duePieces(tx: Tx, platform: Platform, rd: string, readPhotos: boolean): Promise<DuePiece[]> {
  const formats = readPhotos ? ["video", "photo", "carousel"] : ["video"];
  return (await tx`
    select p.content_code, p.mp_code, p.post_link
    from pieces p join campaigns c on c.mp_code = p.mp_code
    where not c.is_test_data and c.state is distinct from 'completed'
      and p.platform = ${platform} and p.match_state = 'matched' and p.link_state = 'ok' and p.post_link is not null
      and p.date_posted is not null and p.date_posted <= ${rd}
      and (not p.dropped or ${rd} < coalesce(p.dropped_on, '-infinity'::date))
      and p.stop_date is not null and ${rd} <= p.stop_date
      and lower(p.format) = any(${formats})
      and not exists (select 1 from post_readings r
                      where r.content_code = p.content_code and r.reading_date = ${rd} and r.error_code is null)
    order by p.post_link, p.content_code`) as unknown as DuePiece[];
}

async function startRun(tx: Tx, c: Ctx, platform: Platform, rd: string, attempt: number, links: string[]) {
  const run = await c.apify.start(platform, actorInput(platform, links), c.webhook());
  await tx`insert into fetch_runs (apify_run_id, platform, reading_date, attempt, started_at, status, links_sent, dataset_id)
           values (${run.id}, ${platform}, ${rd}, ${attempt}, ${run.startedAt ? new Date(run.startedAt) : c.now}, 'running',
                   ${links.length}, ${run.datasetId})`;
  return run;
}

/**
 * Ruling R7 (spec 5.1, part 8): an Apify run that cannot be started raises one urgent issue for the Build team, its
 * subject the platform and reading date ("TikTok 2027-01-14"); its links are sent again the next morning.
 */
function notStartedIssue(platform: Platform, rd: string, links: number, why: string): Issue {
  const name = platform === "tiktok" ? "TikTok" : "Instagram";
  return { kind: "fetch_not_started", subject: `${name} ${rd}`, detail: `${links} links not sent: ${why}`, urgent: true };
}

/** When the sheet reader ends (or at 00:30 and 01:00 at the latest, G17): one run per platform (in runs of at most
 * 1,000 links) with every piece due a reading (5.1). */
export async function startFetch(tx: Tx, o: FetcherOptions): Promise<JobOutcome> {
  const c = ctxOf(o);
  const rd = readingDate(c.now);
  // G17 point 2: the fetcher's own timer (00:30, 01:00) is only the latest start: it starts nothing once a run of the
  // reading date has started, or while the sheet reader is still running (its lock, taken and released at once).
  if (o.trigger === "timer") {
    const [{ started }] = await tx`select exists (select 1 from fetch_runs where reading_date = ${rd} and attempt = 1) as started`;
    if (started) return { result: "skipped", detail: "skipped: started after the sheet reader", then: false };
    const [{ free }] = await tx`select pg_try_advisory_lock(hashtext(${"sheet_reader:"} || current_schema())) as free`;
    if (!free) return { result: "skipped", detail: "skipped: waiting for the sheet reader", then: false };
    await tx`select pg_advisory_unlock(hashtext(${"sheet_reader:"} || current_schema()))`;
  }
  const { readPhotos } = await settings(tx);
  const parts: string[] = [];
  const notStarted: Issue[] = [];
  let failed = 0;
  for (const platform of PLATFORMS) {
    // Nothing is retried that day beyond the 30-minute check (5.2): a second start the same morning sends nothing.
    const [{ n }] = await tx`select count(*)::int as n from fetch_runs where reading_date = ${rd} and platform = ${platform}`;
    if (n) { parts.push(`${platform} already started`); continue; }
    const links = [...new Set((await duePieces(tx, platform, rd, readPhotos)).map((p) => p.post_link))];
    if (!links.length) { parts.push(`${platform} 0 links`); continue; }
    for (let i = 0; i < links.length; i += MAX_LINKS) {
      const chunk = links.slice(i, i + MAX_LINKS);
      try {
        // G11: a run that cannot start is recorded, and the other platform goes on.
        await tx.savepoint((sp) => startRun(sp, c, platform, rd, 1, chunk));
        parts.push(`${platform} ${chunk.length} links`);
      } catch (e) {
        failed++;
        const why = (e instanceof Error ? e.message : String(e)).slice(0, 120);
        parts.push(`${platform} ${chunk.length} links not started (${why})`);
        notStarted.push(notStartedIssue(platform, rd, chunk.length, why));
      }
    }
  }
  await raiseIssues(tx, null, RAISED_BY, notStarted, addDays(rd, 1));
  const after = await afterMorning(tx, rd, c.now);
  return {
    result: failed ? "partial" : "ok",
    detail: `reading date ${rd}: ${parts.join(", ")}`,
    then: after,
  };
}

type RunRow = { apify_run_id: string; platform: Platform; reading_date: string; attempt: number; status: string };

/**
 * 5.2 and 5.3 for one run that has ended: read its answers, store one reading per matched link, count, and raise
 * the issues. mode "retry": aborted by the 30-minute check to be started again, so no read_failed yet; "timeout":
 * a second attempt aborted at its check, stored as timed out.
 */
async function finishRun(tx: Tx, c: Ctx, row: RunRow, run: ApifyRun, mode: "normal" | "retry" | "timeout") {
  const platform = row.platform;
  const rd = row.reading_date;
  const day = addDays(rd, 1);
  const { instagramViews } = await settings(tx);
  const sent = [...new Set(linksOfInput(platform, await c.apify.input(row.apify_run_id)).map((l) => normaliseLink(l)!).filter(Boolean))];
  const pieces = await tx`
    select content_code, mp_code, post_link, creator_key, date_posted, platform_post_id from pieces
    where platform = ${platform} and post_link = any(${sent}) order by content_code`;
  const byLink = new Map<string, (typeof pieces)[number]>();
  for (const p of pieces) if (!byLink.has(p.post_link)) byLink.set(p.post_link, p);

  const items = run.datasetId ? await c.apify.items(run.datasetId) : [];
  const answer = new Map<string, Item>();
  let unmatched = 0;
  const errorOf = (it: Item) => str(platform === "tiktok" ? it.errorCode : it.error);
  for (const it of items) {
    const echo = normaliseLink(str(platform === "tiktok" ? it.submittedVideoUrl : it.inputUrl));
    if (!echo || !sent.includes(echo)) { unmatched++; continue; }
    const had = answer.get(echo);
    // One reading per link: the first answer, or the first with figures when an earlier one was an error.
    if (!had || (errorOf(had) && !errorOf(it))) answer.set(echo, it);
  }

  const issues: Issue[] = [];
  let answered = 0;
  let failed = 0;
  for (const link of sent) {
    const p = byLink.get(link);
    const it = answer.get(link);
    if (it) answered++;
    const err = it ? errorOf(it) : null;
    if (!it || err) failed++;
    if (!p) continue;
    const code = p.content_code as string;
    const mp = p.mp_code as string;
    if (!it) {
      if (mode !== "retry") issues.push({ mp, kind: "read_failed", subject: code, detail: `no answer for ${rd}${mode === "timeout" ? " (run timed out)" : ""}` });
      continue;
    }
    const base = { content_code: code, reading_date: rd, source: "apify", fetched_at: c.now, apify_run_id: row.apify_run_id, raw: tx.json(keptAnswer(platform, it) as postgres.JSONValue) };
    if (err) {
      // A1: a row with the error and no figures
      await storeReading(tx, { ...base, error_code: err });
      if (mode !== "retry") issues.push({ mp, kind: "read_failed", subject: code, detail: `${err} for ${rd}` });
      continue;
    }
    const tt = platform === "tiktok";
    const author = tt ? (it.authorMeta as Item | undefined) : undefined;
    const postId = str(tt ? it.id : it.shortCode);
    const handle = str(tt ? author?.name : it.ownerUsername);
    const posted = postedAt(platform, it);
    const likesRaw = num(tt ? it.diggCount : it.likesCount);
    const hidden = !tt && likesRaw === -1; // A5
    let flag: string | null = null;
    // A2: the post id; the first good answer sets it
    if (p.platform_post_id && postId && postId !== p.platform_post_id) {
      flag = "other post";
      issues.push({ mp, kind: "link_points_elsewhere", subject: code, detail: `${rd}: the answer is post ${postId}, not ${p.platform_post_id}` });
    } else {
      // A3: the author's handle
      const want = String(p.creator_key).split(" | ")[0];
      if (handle && handle.toLowerCase() !== want) {
        flag = "handle differs";
        issues.push({ mp, kind: "handle_differs", subject: code, detail: `${rd}: the post's author is ${handle}, the creator key ${want}` });
      }
      // A4: the posting day, in Jakarta time
      const day4 = posted ? jakartaDate(new Date(posted)) : null;
      if (day4 && p.date_posted && day4 !== p.date_posted) {
        flag = flag ?? "posting day differs";
        issues.push({ mp, kind: "posting_day_differs", subject: code, detail: `posted on ${day4} (Jakarta time); the sheet says ${p.date_posted}` });
      }
      if (!p.platform_post_id && postId) {
        await tx`update pieces set platform_post_id = ${postId}, updated_at = now() where content_code = ${code} and platform_post_id is null`;
        p.platform_post_id = postId;
      }
    }
    await storeReading(tx, {
      ...base, error_code: null, flag,
      views: num(tt ? it.playCount : it[instagramViews]),
      likes: hidden ? null : likesRaw,
      likes_hidden: hidden,
      comments: num(tt ? it.commentCount : it.commentsCount),
      shares: tt ? num(it.shareCount) : null,
      saves: tt ? num(it.collectCount) : null,
      reposts: tt ? num(it.repostCount) : null,
      followers: tt ? num(author?.fans) : null,
      author_handle: handle,
      posted_at: posted ? new Date(posted) : null,
      platform_post_id: postId,
    });
  }

  const status = mode === "retry" ? "aborted" : mode === "timeout" ? "timed out" : ourStatus(run.status);
  await tx`update fetch_runs set status = ${status}, finished_at = ${run.finishedAt ? new Date(run.finishedAt) : c.now},
             answered = ${answered}, failed = ${failed}, unmatched_items = ${unmatched}, cost_usd = ${run.usageTotalUsd},
             dataset_id = coalesce(${run.datasetId}, dataset_id), updated_at = now()
           where apify_run_id = ${row.apify_run_id}`;
  await raiseIssues(tx, null, RAISED_BY, issues, day);
  // A1: three reading days in a row with no figures: the read_failed issue stays open from one morning to the next
  // only while the piece has no figures, so it is urgent once it has been seen on three mornings in a row.
  await tx`update issues set urgent = (last_seen - first_seen >= 2), updated_at = now()
           where raised_by = ${RAISED_BY} and kind = 'read_failed' and resolved_at is null and not is_test_data
             and urgent is distinct from (last_seen - first_seen >= 2)`;
  return { sent: sent.length, answered, failed, unmatched, status };
}

const READING_COLS = [
  "content_code", "reading_date", "source", "fetched_at", "views", "likes", "comments", "shares", "saves", "reposts",
  "likes_hidden", "followers", "author_handle", "posted_at", "platform_post_id", "flag", "error_code", "apify_run_id", "raw",
];

/** 3.5: a row with figures is never changed; a row holding only an error may be replaced by figures the same day. */
async function storeReading(tx: Tx, r: Record<string, unknown>) {
  const row = Object.fromEntries(READING_COLS.map((k) => [k, r[k] ?? (k === "likes_hidden" ? false : null)]));
  const set = READING_COLS.slice(3).map((k) => `"${k}" = excluded."${k}"`).join(", ");
  await tx`insert into post_readings ${tx(row, READING_COLS)}
           on conflict (content_code, reading_date, source) do update set ${tx.unsafe(set)}
           where post_readings.error_code is not null and excluded.error_code is null`;
}

/**
 * When no run of the reading date is still going: close the fetcher's issues that did not come up again that morning
 * (part 8), and say that the merge may start (part 5: "once both platforms' runs have ended").
 */
async function afterMorning(tx: Tx, rd: string, now: Date): Promise<boolean> {
  const [{ n }] = await tx`select count(*)::int as n from fetch_runs where reading_date = ${rd} and status = 'running'`;
  if (n) return false;
  await tx`update issues set resolved_at = ${now}, updated_at = now()
           where raised_by = ${RAISED_BY} and resolved_at is null and not is_test_data and last_seen < ${addDays(rd, 1)}`;
  return true;
}

/** The webhook: a run has ended (5.2.1). A run that is not ours, or already handled, changes nothing. */
export async function runEnded(tx: Tx, runId: string, o: FetcherOptions): Promise<JobOutcome> {
  const c = ctxOf(o);
  const [row] = (await tx`select apify_run_id, platform, reading_date, attempt, status from fetch_runs where apify_run_id = ${runId}`) as unknown as RunRow[];
  if (!row) return { result: "skipped", detail: `run ${runId} is not one of ours`, then: false };
  if (row.status !== "running") return { result: "skipped", detail: `run ${runId} already handled (${row.status})`, then: false };
  const run = await c.apify.run(runId);
  if (ourStatus(run.status) === "running") return { result: "skipped", detail: `run ${runId} has not ended (${run.status})`, then: false };
  const r = await finishRun(tx, c, row, run, "normal");
  const after = await afterMorning(tx, row.reading_date, c.now);
  return { result: "ok", detail: `${row.platform} run ${runId} (attempt ${row.attempt}) ${r.status}: ${r.sent} sent, ${r.answered} answered, ${r.failed} failed, ${r.unmatched} unmatched`, then: after };
}

/**
 * The 30-minute check (5.2, spec 0.8), every 15 minutes from 00:30 to 02:30: a run that has ended but was not handled
 * (a lost webhook) is handled now; a run still going is left until it is 30 minutes old; then a first attempt is
 * aborted and started once more with the links that have no reading, and a second attempt is aborted, marked timed
 * out, and its links raised as read_failed.
 */
export async function fetchCheck(tx: Tx, o: FetcherOptions): Promise<JobOutcome> {
  const c = ctxOf(o);
  const rd = readingDate(c.now);
  const rows = (await tx`select apify_run_id, platform, reading_date, attempt, status, started_at from fetch_runs
                         where reading_date = ${rd} and status = 'running' order by started_at, apify_run_id`) as unknown as (RunRow & { started_at: Date })[];
  const parts: string[] = [];
  const notStarted: Issue[] = [];
  let acted = 0;
  for (const row of rows) {
    const run = await c.apify.run(row.apify_run_id);
    // Spec 5.2 (0.8): a run that has ended (a lost webhook) is handled at once; a run still going is acted on only
    // once it was started 30 minutes ago or more.
    const minutes = (c.now.getTime() - new Date(row.started_at).getTime()) / 60_000;
    if (ourStatus(run.status) !== "running") {
      acted++;
      const r = await finishRun(tx, c, row, run, "normal");
      parts.push(`${row.platform} run ${row.apify_run_id} ${r.status} (webhook not received)`);
    } else if (minutes < 30) {
      parts.push(`${row.platform} run ${row.apify_run_id} still going, started ${Math.floor(minutes)} minutes ago`);
    } else if (row.attempt === 1) {
      acted++;
      const aborted = await c.apify.abort(row.apify_run_id);
      await finishRun(tx, c, row, aborted, "retry");
      const sent = linksOfInput(row.platform, await c.apify.input(row.apify_run_id)).map((l) => normaliseLink(l)!);
      const still = (await tx`
        select distinct p.post_link from pieces p
        where p.platform = ${row.platform} and p.post_link = any(${sent})
          and not exists (select 1 from post_readings r
                          where r.content_code = p.content_code and r.reading_date = ${rd} and r.error_code is null)
        order by p.post_link`).map((r) => r.post_link as string);
      if (still.length) {
        try {
          const again = await tx.savepoint((sp) => startRun(sp, c, row.platform, rd, 2, still));
          parts.push(`${row.platform} run ${row.apify_run_id} aborted; started again as ${again.id} with ${still.length} links`);
        } catch (e) {
          const why = (e instanceof Error ? e.message : String(e)).slice(0, 120);
          parts.push(`${row.platform} run ${row.apify_run_id} aborted; attempt 2 not started (${why})`);
          notStarted.push(notStartedIssue(row.platform, rd, still.length, why));
        }
      } else parts.push(`${row.platform} run ${row.apify_run_id} aborted; every link already read`);
    } else {
      acted++;
      const aborted = await c.apify.abort(row.apify_run_id);
      const r = await finishRun(tx, c, row, aborted, "timeout");
      parts.push(`${row.platform} run ${row.apify_run_id} timed out: ${r.failed} links raised as read_failed`);
    }
  }
  await raiseIssues(tx, null, RAISED_BY, notStarted, addDays(rd, 1));
  const after = acted ? await afterMorning(tx, rd, c.now) : false;
  return { result: "ok", detail: `reading date ${rd}: ${parts.length ? parts.join("; ") : "no run still going"}`, then: after };
}
