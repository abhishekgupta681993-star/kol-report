// Job 3, the paid copier (docs/SPEC-DATA-JOBS.md part 6, guide H3, step 4b-1). After Ian's staging load (seen in
// v_load_log) it copies the paid rows of our ads, per ad per day per placement, from the read-only view v_paid_source
// into paid_ad_daily (3.7); it keeps paid_loads (3.8) and unmatched_ads (3.9), raises boost_mismatch,
// duplicate_paid_rows and paid_copy_failed (part 8), and then starts the merge (G17 point 4).
//
// Rules P1 to P8 of part 6. Our set-up codes come from paid_line_codes, whatever the workbook version, and an ad's
// set-up code is checked against every code of its piece's paid line (spec 0.9, P2 and P7). Test campaigns are never
// counted among ours (G15). The points where part 6 is silent are written in docs/SPEC-QUESTIONS.md (step 4b-1,
// P-Q1 to P-Q9, and note P-N1) as assumptions; each is marked where it is built.
//
// The job reads the outside through one small interface (spec 9.2), the paid source: dbPaidSource reads the two views
// in the site's own schema; the tests use test/tools/fixture-paid.ts.
import type postgres from "postgres";
import { dayLong } from "../format";
import { raiseIssues, type Issue } from "./issues";
import { addDays, codeKey, jakartaDate } from "./sheet-plan";
import type { JobOutcome, Trigger } from "./index";

type Tx = postgres.TransactionSql;
const RAISED_BY = "paid_copier";
/** P2: the two code patterns, first match, case-insensitive; the DP code is the set-up code without its -Snn. */
export const CONTENT_CODE = /KC-\d{4}-\d{3}-C\d{3}/i;
/** S: a paid line's own code. A: a code digital operations made in LinkTrace (released v0.8, step 4h-8). */
export const SETUP_CODE = /DP-\d{4}-\d{3}-[SA]\d{2}/i;
export const DP_CODE = /DP-\d{4}-\d{3}/i;
/** The platforms of v_paid_source, as loaded (3.8 keys paid_loads by them). */
export const PLATFORMS = ["TikTok", "Meta"] as const;

// ---------------------------------------------------------------------------------------------------------------
// The paid source (spec 9.2)
// ---------------------------------------------------------------------------------------------------------------
type When = Date | string;
/** One row of v_paid_source. The 8 fields of step 2d-3 may be missing (the view of db/setup.sql has 15 columns). */
export type SourceRow = {
  date: string; platform: string; account_id: string; account_name?: string | null; campaign_name: string | null;
  ad_id: string; ad_name: string | null; spend: number | string | null; impressions: number | string | null;
  clicks: number | string | null; focused_6s: number | string | null; thruplays: number | string | null;
  video_100: number | string | null; ad_type?: string | null; loaded_at: When | null;
  views_1s?: number | string | null; likes?: number | string | null; comments?: number | string | null;
  shares?: number | string | null; saves?: number | string | null; placement?: string | null;
  ad_group_name?: string | null; campaign_id?: string | null;
};
/** The two fields whose presence in the load paid_loads marks (3.8: has_views_1s, has_placement). */
export type LoadField = "views_1s" | "placement";
export type LoadRun = { run_id: string; finished_at: When };
/** The codes that make an ad ours (P2), upper case. */
export type CodeLists = { content: string[]; setup: string[]; dp: string[] };

export interface PaidSource {
  /** P1: the newest run of v_load_log with ok = true, any source (O6), or null when there is none. */
  newestLoad(): Promise<LoadRun | null>;
  /** Every row of every ad that has a row whose ad name or campaign name carries one of these codes (P2, P3). */
  adRows(codes: CodeLists): Promise<SourceRow[]>;
  /** P6: the newest date that has rows, for each of these accounts of one platform (all of the account's rows). */
  accountDays(platform: string, accounts: string[]): Promise<Map<string, string>>;
  /** P6, 3.8: whether any row of the platform, of any account and any day, has this field filled (step T-18). */
  carries(platform: string, field: LoadField): Promise<boolean>;
}

/**
 * The read-only views v_paid_source and v_load_log, in the schema the connection lands in (G1). Each read runs on its
 * own savepoint's handle: in the postgres library a failed query on the outer handle fails the whole transaction even
 * inside a savepoint, so P8's "nothing is changed" and the issue for Ian need the read to fail on its own.
 */
export function dbPaidSource(tx: Tx): PaidSource {
  return {
    newestLoad: () => tx.savepoint(async (sp) => {
      const [r] = await sp`select run_id, finished_at from v_load_log
                           where ok and finished_at is not null order by finished_at desc limit 1`;
      return r ? { run_id: String(r.run_id), finished_at: r.finished_at as Date } : null;
    }),
    // The filter is a first sieve in the database (the view holds every Mayora ad); ownership is decided on each ad's
    // latest row in ownership() below. Codes are compared in upper case (G13).
    adRows: (c) => tx.savepoint(async (sp) => (await sp`
        with cand as (
          select distinct platform, account_id, ad_id from v_paid_source
          where upper((regexp_match(ad_name, ${CONTENT_CODE.source}, 'i'))[1]) = any(${c.content}::text[])
             or upper((regexp_match(campaign_name, ${SETUP_CODE.source}, 'i'))[1]) = any(${c.setup}::text[])
             or upper((regexp_match(campaign_name, ${DP_CODE.source}, 'i'))[1]) = any(${c.dp}::text[]))
        select s.* from v_paid_source s join cand using (platform, account_id, ad_id)
        order by s.platform, s.account_id, s.ad_id, s.date, s.loaded_at`) as unknown as SourceRow[]),
    accountDays: (platform, accounts) => tx.savepoint(async (sp) => {
      const rows = await sp`select account_id, max(date) as day from v_paid_source
                            where platform = ${platform} and account_id = any(${accounts}::text[]) group by account_id`;
      return new Map(rows.map((r) => [String(r.account_id), String(r.day)]));
    }),
    // Stops at the first row found. The view of db/setup.sql, before step 2d-3, has neither column: that is a "no",
    // not a failed read. An empty placement is nothing (3.7); a 0 in views_1s is a filled field.
    carries: (platform, field) => tx.savepoint(async (sp) => {
      const [col] = await sp`select 1 from pg_attribute where attrelid = to_regclass('v_paid_source')
                             and attname = ${field} and attnum > 0 and not attisdropped`;
      if (!col) return false;
      const [r] = field === "views_1s"
        ? await sp`select exists (select 1 from v_paid_source where platform = ${platform} and views_1s is not null) as yes`
        : await sp`select exists (select 1 from v_paid_source where platform = ${platform} and btrim(placement) <> '') as yes`;
      return !!r.yes;
    }),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// What is ours (P2) and the plan for each ad (P3 to P5, P7): pure, so the unit tests can run it on the fixtures
// ---------------------------------------------------------------------------------------------------------------
export type PieceInfo = {
  mp_code: string; boosted: boolean; paid_line_no: number | null;
  /** Step T-15: the paid lines of its placements in LinkTrace (none: paid_line_no), and one the workbook lacks. */
  placed_line_nos?: number[]; placed_elsewhere?: boolean;
};
export type Ours = {
  /** Our campaigns' pieces, by content code. */
  pieces: Map<string, PieceInfo>;
  /** Our campaigns' set-up codes (paid_line_codes), by code. */
  setupCodes: Map<string, { mp_code: string; line_no: number }>;
  /** Our campaigns' DP codes, by code. */
  dpCodes: Map<string, string>;
};

export function codeLists(o: Ours): CodeLists {
  return { content: [...o.pieces.keys()], setup: [...o.setupCodes.keys()], dp: [...o.dpCodes.keys()] };
}

/** The first match of a pattern in a name, upper case (P2). */
export function codeIn(name: string | null | undefined, re: RegExp): string | null {
  const m = (name ?? "").match(re);
  return m ? m[0].toUpperCase() : null;
}

/** 3.7: placement is '' whenever the source gives null or nothing; Meta's values are compared in lower case. */
export const placementOf = (v: string | null | undefined) => (v ?? "").trim().toLowerCase();

const ms = (v: When | null): number => (v === null ? -Infinity : v instanceof Date ? v.getTime() : Date.parse(v));
const n = (v: unknown): number | null => (v === null || v === undefined || v === "" ? null : Number(v));

export type MatchState = "matched" | "unmatched" | "code unknown" | "facebook placement";
export type PaidRow = {
  date: string; platform: string; account_id: string; ad_id: string; placement: string; ad_name: string | null;
  campaign_name: string | null; content_code: string | null; setup_code: string | null; spend_rp: number | null;
  impressions: number | null; clicks: number | null; views_1s: number | null; views_6s: number | null;
  thruplays: number | null; video_100: number | null; likes: number | null; comments: number | null;
  shares: number | null; saves: number | null; match_state: MatchState; duplicate_rows: number; loaded_at: When | null;
};
export type Unmatched = {
  platform: string; account_id: string; ad_id: string; ad_name: string | null; campaign_name: string | null;
  setup_code: string | null; reason: "no content code" | "code unknown" | "no set-up code"; first_seen: string;
  last_seen: string; spend_rp: number;
};
export type AdPlan = {
  platform: string; account_id: string; ad_id: string;
  /** The ad's campaign: its piece's, else its set-up code's, else its DP code's (for the issues' mp_code). */
  mp_code: string | null;
  rows: PaidRow[];
  /** Its row for unmatched_ads, or null when it needs no name fixed. */
  unmatched: Unmatched | null;
  issues: Issue[];
};

/**
 * P2 and P3 for one ad: its latest row (latest date, then latest loaded_at) decides its content code, and whether it
 * is ours (assumption P-Q1: the latest campaign name decides too).
 */
function ownership(rows: SourceRow[], ours: Ours) {
  const latest = rows.reduce((a, b) => (b.date > a.date || (b.date === a.date && ms(b.loaded_at) >= ms(a.loaded_at)) ? b : a));
  const content = codeIn(latest.ad_name, CONTENT_CODE);
  const setup = codeIn(latest.campaign_name, SETUP_CODE);
  const dp = codeIn(latest.campaign_name, DP_CODE);
  const piece = content ? ours.pieces.get(content) ?? null : null;
  const isOurs = !!piece || (!!setup && ours.setupCodes.has(setup)) || (!!dp && ours.dpCodes.has(dp));
  const mp = piece?.mp_code ?? (setup ? ours.setupCodes.get(setup)?.mp_code : undefined) ?? (dp ? ours.dpCodes.get(dp) : undefined) ?? null;
  return { latest, content, setup, piece, isOurs, mp };
}

/** The ads of these rows that are ours, each with the rows to write, its unmatched_ads row and its issues. */
export function planAds(source: SourceRow[], ours: Ours): AdPlan[] {
  const byAd = new Map<string, SourceRow[]>();
  for (const r of source) {
    const k = `${r.platform}|${r.account_id}|${r.ad_id}`;
    (byAd.get(k) ?? byAd.set(k, []).get(k)!).push(r);
  }
  const plans: AdPlan[] = [];
  for (const rows of byAd.values()) {
    const o = ownership(rows, ours);
    if (!o.isOurs) continue; // P2; assumption P-Q2: an ad that is not ours is left as it is
    const { platform, account_id, ad_id } = o.latest;
    const issues: Issue[] = [];

    // P5: one row per key; a key that appears more than once keeps the latest loaded_at, counted in duplicate_rows.
    const byKey = new Map<string, { row: SourceRow; count: number }>();
    for (const r of rows) {
      const k = `${r.date}|${placementOf(r.placement)}`;
      const had = byKey.get(k);
      if (!had) byKey.set(k, { row: r, count: 1 });
      else byKey.set(k, { row: ms(r.loaded_at) >= ms(had.row.loaded_at) ? r : had.row, count: had.count + 1 });
    }
    const out: PaidRow[] = [];
    for (const { row: r, count } of [...byKey.values()].sort((a, b) => (a.row.date + placementOf(a.row.placement)).localeCompare(b.row.date + placementOf(b.row.placement)))) {
      const placement = placementOf(r.placement);
      // P4: a Meta row placed on Facebook is kept and shown apart; otherwise the ad's content code decides.
      const state: MatchState = r.platform.toLowerCase() === "meta" && placement === "facebook" ? "facebook placement"
        : !o.content ? "unmatched" : o.piece ? "matched" : "code unknown";
      out.push({
        date: r.date, platform, account_id: String(account_id), ad_id: String(ad_id), placement,
        ad_name: r.ad_name, campaign_name: r.campaign_name, // 3.7: as loaded (note P-N1: the seed holds the latest name)
        content_code: o.content, // P3: from the ad's latest name, on all of its days
        setup_code: codeIn(r.campaign_name, SETUP_CODE), // 3.7: read out of the row's campaign name
        spend_rp: n(r.spend), impressions: n(r.impressions), clicks: n(r.clicks), views_1s: n(r.views_1s),
        views_6s: n(r.focused_6s), thruplays: n(r.thruplays), video_100: n(r.video_100), likes: n(r.likes),
        comments: n(r.comments), shares: n(r.shares), saves: n(r.saves), match_state: state, duplicate_rows: count,
        loaded_at: r.loaded_at,
      });
      if (count > 1) {
        issues.push({ kind: "duplicate_paid_rows", subject: `${ad_id}, ${dayLong(r.date)}`, mp: o.mp ?? undefined,
          detail: `${count} rows with one key in the paid view${placement ? ` (placement ${placement})` : ""}; the one loaded last is kept` });
      }
    }

    // P4: an unmatched or code unknown ad, and a matched ad whose campaign name has no set-up code, go to
    // unmatched_ads; an ad with Facebook rows only needs no name fixed (assumption P-Q9).
    const counted = out.filter((r) => r.match_state !== "facebook placement");
    const reason = !counted.length ? null : !o.content ? "no content code" : !o.piece ? "code unknown" : !o.setup ? "no set-up code" : null;
    const dates = out.map((r) => r.date).sort();
    const unmatched: Unmatched | null = reason ? {
      platform, account_id: String(account_id), ad_id: String(ad_id), ad_name: o.latest.ad_name,
      campaign_name: o.latest.campaign_name, setup_code: o.setup, reason, first_seen: dates[0],
      last_seen: dates[dates.length - 1], spend_rp: Math.round(out.reduce((s, r) => s + (r.spend_rp ?? 0), 0) * 100) / 100,
    } : null;

    // P7: a matched ad on a piece not marked Boosted, or whose set-up code is not a code of the piece's paid line.
    if (o.piece && counted.some((r) => r.match_state === "matched")) {
      const p = o.piece;
      if (!p.boosted) {
        issues.push({ kind: "boost_mismatch", subject: o.content!, mp: p.mp_code, detail: `ad ${ad_id}, piece not marked Boosted` });
      } else if (o.setup && !p.placed_elsewhere) {
        // Assumption P-Q5: no set-up code, or no paid line on the piece, raises nothing here (unmatched_ads and the
        // sheet reader's boost_paid_line_unknown already name them).
        // Step T-15: any paid line LinkTrace places the piece on is right; one placed on a line the workbook does not
        // hold cannot be checked.
        const lines = p.placed_line_nos?.length ? p.placed_line_nos : p.paid_line_no !== null ? [p.paid_line_no] : [];
        const line = ours.setupCodes.get(o.setup);
        if (lines.length && (!line || line.mp_code !== p.mp_code || !lines.includes(line.line_no))) {
          issues.push({ kind: "boost_mismatch", subject: o.content!, mp: p.mp_code,
            detail: `ad ${ad_id}, set-up code ${o.setup} is not a code of paid line ${lines.join(" or ")}` });
        }
      }
    }
    plans.push({ platform, account_id: String(account_id), ad_id: String(ad_id), mp_code: o.mp, rows: out, unmatched, issues });
  }
  return plans.sort((a, b) => `${a.platform}|${a.account_id}|${a.ad_id}`.localeCompare(`${b.platform}|${b.account_id}|${b.ad_id}`));
}

/**
 * P6: the Jakarta date of the newest load's finished_at less paid_lag_days, never later than the newest day of any
 * account that carries one of our ads (assumption P-Q4: with no such account, the load's day less the lag).
 */
export function completeTo(loadFinished: When, lagDays: number, accountDays: Iterable<string>): string {
  let day = addDays(jakartaDate(new Date(ms(loadFinished))), -lagDays);
  for (const d of accountDays) if (d < day) day = d;
  return day;
}

// ---------------------------------------------------------------------------------------------------------------
// The job
// ---------------------------------------------------------------------------------------------------------------
export type PaidCopierOptions = { trigger: Trigger; now?: Date; source?: PaidSource };

const COLS = [
  "date", "platform", "account_id", "ad_id", "placement", "ad_name", "campaign_name", "content_code", "setup_code",
  "spend_rp", "impressions", "clicks", "views_1s", "views_6s", "thruplays", "video_100", "likes", "comments", "shares",
  "saves", "match_state", "duplicate_rows", "loaded_at", "copied_at",
] as const;

/** One line, no address or secret (G8). */
const why = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/postgres(ql)?:\/\/\S+/gi, "<address>").slice(0, 200);

async function settings(tx: Tx) {
  const rows = await tx`select key, value from settings where key in ('paid_lag_days', 'paid_restate_days')`;
  const get = (k: string, d: number) => {
    const v = Number(rows.find((r) => r.key === k)?.value);
    return Number.isFinite(v) && v >= 0 ? Math.floor(v) : d;
  };
  return { lag: get("paid_lag_days", 1), restate: get("paid_restate_days", 14) };
}

/**
 * P2: our campaigns are every campaign not completed, plus those completed in the last paid_restate_days days
 * (assumption P-Q3: read from the campaign's end date); never a test campaign (G15).
 */
async function oursFrom(tx: Tx, today: string, restate: number): Promise<{ ours: Ours; mps: string[] }> {
  const camps = await tx`select mp_code, dp_code from campaigns
                         where not is_test_data and (state is distinct from 'completed' or end_date >= ${addDays(today, -restate)})`;
  const mps = camps.map((c) => c.mp_code as string);
  const pieces = await tx`select content_code, mp_code, boosted, paid_line_no, placed_line_nos, placed_elsewhere from pieces where mp_code = any(${mps}::text[])`;
  const codes = await tx`select setup_code, mp_code, line_no from paid_line_codes where mp_code = any(${mps}::text[])`;
  return {
    mps,
    ours: {
      pieces: new Map(pieces.map((p) => [codeKey(p.content_code), { mp_code: p.mp_code, boosted: !!p.boosted, paid_line_no: p.paid_line_no ?? null, placed_line_nos: p.placed_line_nos ?? [], placed_elsewhere: !!p.placed_elsewhere }])),
      setupCodes: new Map(codes.map((c) => [codeKey(c.setup_code), { mp_code: c.mp_code, line_no: c.line_no }])),
      dpCodes: new Map(camps.filter((c) => c.dp_code).map((c) => [codeKey(c.dp_code), c.mp_code as string])),
    },
  };
}

export async function runPaidCopier(tx: Tx, o: PaidCopierOptions): Promise<JobOutcome> {
  const now = o.now ?? new Date();
  const today = jakartaDate(now);
  const src = o.source ?? dbPaidSource(tx);
  const set = await settings(tx);
  const failedSource = async (e: unknown): Promise<JobOutcome> => {
    // P8: nothing changed; the issue for Ian (assumption P-Q8 for its subjects, here and below).
    await raiseIssues(tx, null, RAISED_BY, [{ kind: "paid_copy_failed", subject: "paid views", detail: `the paid views could not be read: ${why(e)}` }], today);
    return { result: "failed", detail: `failed: the paid views could not be read: ${why(e)}` };
  };

  // P1: copy when there is a successful load newer than the last one copied, and once a day in any case (assumption
  // P-Q6: "the first check of the day" is the first run of a Jakarta day that finds nothing copied yet that day).
  let load: LoadRun | null;
  try {
    load = await src.newestLoad();
  } catch (e) {
    return failedSource(e);
  }
  // Assumption P-Q7: with no successful load at all there is nothing to date complete_to from.
  if (!load) return { result: "skipped", detail: "skipped: no successful load in the load log yet", then: false };
  const [last] = await tx`select max(last_load_finished_at) as f, max(last_copied_at) as c from paid_loads`;
  const newLoad = !last.f || ms(load.finished_at) > ms(last.f);
  const copiedToday = !!last.c && jakartaDate(last.c) === today;
  if (!newLoad && copiedToday) return { result: "skipped", detail: "skipped: no new load", then: false };

  const { ours, mps } = await oursFrom(tx, today, set.restate);
  let plans: AdPlan[];
  try {
    plans = planAds(await src.adRows(codeLists(ours)), ours);
  } catch (e) {
    return failedSource(e);
  }

  // P5: every day of every one of our ads again, one transaction per ad (a savepoint inside the job's transaction),
  // so a failure leaves that ad as it was (P8, G11).
  const issues: Issue[] = [];
  const failedAds: string[] = [];
  const failedPlatforms: string[] = [];
  for (const ad of plans) {
    try {
      await tx.savepoint(async (sp) => {
        await sp`delete from paid_ad_daily where platform = ${ad.platform} and account_id = ${ad.account_id} and ad_id = ${ad.ad_id}`;
        if (ad.rows.length) await sp`insert into paid_ad_daily ${sp(ad.rows.map((r) => ({ ...r, copied_at: now })), ...COLS)}`;
        const u = ad.unmatched;
        if (u) {
          await sp`
            insert into unmatched_ads ${sp(u)}
            on conflict (platform, account_id, ad_id) do update set ad_name = excluded.ad_name,
              campaign_name = excluded.campaign_name, setup_code = excluded.setup_code, reason = excluded.reason,
              first_seen = excluded.first_seen, last_seen = excluded.last_seen, spend_rp = excluded.spend_rp,
              resolved_at = null, updated_at = now()
            where not unmatched_ads.is_test_data
              and (unmatched_ads.ad_name, unmatched_ads.campaign_name, unmatched_ads.setup_code, unmatched_ads.reason,
                   unmatched_ads.first_seen, unmatched_ads.last_seen, unmatched_ads.spend_rp, unmatched_ads.resolved_at)
                  is distinct from (excluded.ad_name, excluded.campaign_name, excluded.setup_code, excluded.reason,
                   excluded.first_seen, excluded.last_seen, excluded.spend_rp, null::timestamptz)`;
        } else {
          // 3.9: resolved when a later copy finds it matched.
          await sp`update unmatched_ads set resolved_at = ${now}, updated_at = now()
                   where platform = ${ad.platform} and account_id = ${ad.account_id} and ad_id = ${ad.ad_id}
                     and resolved_at is null and not is_test_data`;
        }
      });
      issues.push(...ad.issues);
    } catch (e) {
      failedAds.push(ad.ad_id);
      issues.push({ kind: "paid_copy_failed", subject: ad.ad_id, mp: ad.mp_code ?? undefined, detail: `${ad.platform} ad not copied: ${why(e)}` });
    }
  }

  // P6: complete_to, has_views_1s and has_placement, per platform.
  // The two marks say what the load carries, so they are asked of all the platform's rows, not of our ads only: with no
  // Meta ad of ours, a boosted Instagram piece would stay "paid not yet in" with no alert (M4, step T-18, audit
  // joins-2). Once true a mark stays true (3.8), so it is not asked again. Only Meta's rows have a placement.
  const marks = new Map((await tx`select platform, has_views_1s, has_placement from paid_loads`).map((r) => [String(r.platform), r]));
  const completed: string[] = [];
  for (const platform of PLATFORMS) {
    const mine = plans.filter((a) => a.platform === platform && !failedAds.includes(a.ad_id));
    try {
      const days = await src.accountDays(platform, [...new Set(mine.map((a) => a.account_id))]);
      const ct = completeTo(load.finished_at, set.lag, days.values());
      const known = marks.get(platform);
      const hasV1 = !!known?.has_views_1s || await src.carries(platform, "views_1s");
      const hasPl = !!known?.has_placement || (platform === "Meta" && await src.carries(platform, "placement"));
      await tx`
        insert into paid_loads (platform, complete_to, last_load_run_id, last_load_finished_at, last_copied_at, has_views_1s, has_placement)
        values (${platform}, ${ct}, ${load.run_id}, ${new Date(ms(load.finished_at))}, ${now}, ${hasV1}, ${hasPl})
        on conflict (platform) do update set complete_to = excluded.complete_to, last_load_run_id = excluded.last_load_run_id,
          last_load_finished_at = excluded.last_load_finished_at, last_copied_at = excluded.last_copied_at,
          has_views_1s = paid_loads.has_views_1s or excluded.has_views_1s,
          has_placement = paid_loads.has_placement or excluded.has_placement, updated_at = now()`;
      completed.push(`${platform} ${dayLong(ct)}`);
    } catch (e) {
      failedPlatforms.push(platform);
      issues.push({ kind: "paid_copy_failed", subject: platform, detail: `complete_to not worked out: ${why(e)}` });
    }
  }

  // Part 8: raise this copy's issues; close the copier's own issues of our campaigns that did not come up again
  // (none is closed after a failure, so a failed ad's issues stay as they were).
  const raised = await raiseIssues(tx, null, RAISED_BY, issues, today);
  const failed = [...failedAds, ...failedPlatforms];
  if (!failed.length) {
    const keep = issues.map((i) => `${i.mp ?? ""}|${i.kind}|${i.subject}`);
    await tx`update issues set resolved_at = ${now}, updated_at = now()
             where raised_by = ${RAISED_BY} and resolved_at is null and not is_test_data
               and (mp_code is null or mp_code = any(${mps}::text[]))
               and not (coalesce(mp_code, '') || '|' || kind || '|' || subject = any(${keep}::text[]))`;
  }

  const rows = plans.flatMap((a) => (failedAds.includes(a.ad_id) ? [] : a.rows));
  const count = (s: MatchState) => rows.filter((r) => r.match_state === s).length;
  const nUnmatched = plans.filter((a) => a.unmatched && !failedAds.includes(a.ad_id)).length;
  const detail = `load ${load.run_id}${newLoad ? "" : " (copied again: first copy of the day)"}: ` +
    `${plans.length - failedAds.length} ads, ${rows.length} rows ` +
    `(${count("matched")} matched, ${count("code unknown")} code unknown, ${count("unmatched")} unmatched, ` +
    `${count("facebook placement")} facebook placement); complete to ${completed.join(", ") || "not set"}; ` +
    `${nUnmatched} unmatched ads; ${raised.length} issues` + (failed.length ? `; not copied: ${failed.join(", ")}` : "");
  return { result: failed.length ? "partial" : "ok", detail };
}
