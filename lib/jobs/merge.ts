// Job 4, the merge (docs/SPEC-DATA-JOBS.md part 7, guide H4, step 4b-2). After the fetcher, the paid copier and a
// Refresh (G17), it rebuilds piece_daily (3.10) and campaign_daily (3.11) for each of our campaigns, one transaction
// per campaign (delete its rows, insert the new), and raises boosted_no_ad, organic_below_zero and merge_failed
// (part 8). Then, M14, the nightly checks C1 to C7 of part 14.2 (lib/jobs/checks.ts, step 4b-5) run on the rows just
// stored, inside the same transaction, and raise or close data_check_failed.
//
// The arithmetic is one pure function, buildCampaign, so the tests can run it on the seed's inputs without a
// database. The points where part 7 is silent are written in docs/SPEC-QUESTIONS.md (step 4b-2, M-Q1 to M-Q7) as
// assumptions; each is marked where it is built.
import type postgres from "postgres";
import { dayLong } from "../format";
import { runChecks } from "./checks";
import { raiseIssues, type Issue } from "./issues";
import { addDays, jakartaDate } from "./sheet-plan";
import type { JobOutcome, Trigger } from "./index";

type Tx = postgres.TransactionSql;
const RAISED_BY = "merge";
/** The kinds this job raises and closes; data_check_failed (also the merge's) is left to the checks of 4b-5. */
const OWN_KINDS = ["boosted_no_ad", "organic_below_zero", "merge_failed"];

// ---------------------------------------------------------------------------------------------------------------
// Inputs and outputs
// ---------------------------------------------------------------------------------------------------------------
type Num = number | string | null | undefined;
export type CampaignIn = {
  mp_code: string; start_date: string | null; end_date: string | null; state: string | null;
  impressions_target: Num; pace_band: Num; dp_code?: string | null;
};
export type PieceIn = {
  content_code: string; mp_code: string; platform: string | null; format: string | null; date_posted: string | null;
  stop_date: string | null; boosted: boolean; client_cost_rp: Num; day7_views: Num; day7_eng: Num; day14_views: Num;
  day14_eng: Num; dropped: boolean; dropped_on: string | null; match_state: string | null;
  /** Step 4h-10 (M4): the day marked "Yes, set up" in LinkTrace; set_up_tracked false keeps the earlier rule. */
  set_up_on?: string | null; set_up_tracked?: boolean;
};
export type ReadingIn = {
  content_code: string; reading_date: string; views: Num; likes: Num; comments: Num; shares: Num; saves: Num;
  likes_hidden: boolean; flag: string | null; error_code: string | null;
};
/** A paid_ad_daily row of a matched ad (match_state 'matched'). */
export type AdRowIn = {
  content_code: string; date: string; platform: string; placement: string; spend_rp: Num; impressions: Num;
  views_1s: Num; views_6s: Num; thruplays: Num; likes: Num; comments: Num; shares: Num;
};
/** paid_loads, by platform as loaded (TikTok, Meta). */
export type LoadsIn = Record<string, { complete_to: string | null; has_placement: boolean } | undefined>;
export type MergeIn = {
  campaign: CampaignIn; pieces: PieceIn[]; readings: ReadingIn[]; ads: AdRowIn[]; loads: LoadsIn; splitOn: boolean;
  /** Mondays (week_start) of the campaign's weekly_checks rows (M11). */
  checkedWeeks: Set<string>;
};

export type PaidState = "not boosted" | "paid in" | "paid not yet in" | "boosted with no ad" | "check";
export type PieceDay = {
  content_code: string; date: string; mp_code: string; views_total: number | null; views_source: string;
  views_paid: number | null; views_organic: number | null; paid_state: PaidState; eng_total: number | null;
  eng_paid: number | null; eng_organic: number | null; eng_note: string | null; views_paid_6s: number;
  thruplays: number; ad_impressions: number; paid_spend_rp: number; creator_cost_rp: number | null; checked: boolean;
};
export type CampaignDay = {
  mp_code: string; date: string; pieces_planned: number; pieces_posted: number; impressions: number | null;
  views_organic: number | null; views_paid: number | null; views_not_split: number | null; views_paid_6s: number | null;
  thruplays: number | null; ad_impressions: number | null; eng_organic: number | null; eng_paid: number | null;
  eng_blended: number | null; er_organic: number | null; er_paid: number | null; er_blended: number | null;
  creator_spend_rp: number | null; paid_spend_rp: number | null; cpv_organic: number | null; cpv_paid: number | null;
  cpv_blended: number | null; cost_per_6s: number | null; cost_per_thruplay: number | null;
  organic_share: number | null; time_elapsed: number | null; goal_elapsed: number | null; pace: number | null;
  status: string | null; paid_complete: boolean;
};

// ---------------------------------------------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------------------------------------------
const num = (v: Num): number | null => (v === null || v === undefined || v === "" ? null : Number(v));
/** M10: a sum over no known value is empty, not 0 (the SQL way). */
export function ssum(vals: Iterable<number | null>): number | null {
  let s: number | null = null;
  for (const v of vals) if (v !== null) s = (s ?? 0) + v;
  return s;
}
/** Empty when the denominator is 0 or empty (M7, M8, M9). */
const div = (a: number | null, b: number | null) => (a === null || b === null || b === 0 ? null : a / b);
const days = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
const cents = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
/** The Monday of a day's week (M11: weeks run Monday to Sunday). */
export function weekStart(day: string): string {
  const dow = new Date(`${day}T00:00:00Z`).getUTCDay(); // 0 Sunday
  return addDays(day, -((dow + 6) % 7));
}
/** The paid platform a piece's ads run on (M4). */
const adPlatform = (piecePlatform: string | null) => ((piecePlatform ?? "").toLowerCase() === "instagram" ? "Meta" : "TikTok");

/** M6: the fee spread evenly from the posting day X to the campaign's last day, both counted. */
export function creatorCost(fee: number | null, posted: string, end: string | null, day: string): number | null {
  if (fee === null) return null;
  if (day < posted) return 0;
  if (!end || posted > end || day >= end) return fee;
  const span = days(posted, end) + 1;
  return Math.min(fee, cents((fee * (days(posted, day) + 1)) / span));
}

/** M5: a reading's engagements (TikTok likes, comments, shares, saves; Instagram likes, comments). */
function readingEng(r: ReadingIn, instagram: boolean): number | null {
  const parts = instagram ? [r.likes, r.comments] : [r.likes, r.comments, r.shares, r.saves];
  return ssum(parts.map(num)); // assumption M-Q3: a part the reading lacks counts as nothing; all lacking: empty
}

// ---------------------------------------------------------------------------------------------------------------
// The rebuild of one campaign (M1 to M13): pure
// ---------------------------------------------------------------------------------------------------------------
export function buildCampaign(m: MergeIn): { pieceDays: PieceDay[]; campaignDays: CampaignDay[]; issues: Issue[] } {
  const c = m.campaign;
  const mine = new Set(m.pieces.map((p) => p.content_code));
  const readings = m.readings.filter((r) => mine.has(r.content_code));
  // M1: the latest reading date with any reading for the campaign; before the first reading nothing is built.
  const lastRd = readings.reduce<string | null>((a, r) => (a === null || r.reading_date > a ? r.reading_date : a), null);
  if (!lastRd || !c.start_date) return { pieceDays: [], campaignDays: [], issues: [] };
  const completed = c.state === "completed";
  const lastDay = completed && c.end_date ? c.end_date : lastRd; // M2: to end_date once completed
  const issues: Issue[] = [];
  const firstCheck = new Map<string, string>();

  // 3.10: the pieces in the sums are the matched ones.
  const inSums = m.pieces.filter((p) => p.match_state === "matched");
  const byPiece = new Map<string, PieceDay[]>();
  const boostedPiece = new Map<string, boolean>(); // M4's "boosted or with a matched ad", also for M10's paid_complete
  for (const p of inSums) {
    if (!p.date_posted) continue;
    const instagram = (p.platform ?? "").toLowerCase() === "instagram";
    const plat = adPlatform(p.platform);
    const load = m.loads[plat];
    const fee = num(p.client_cost_rp);
    // M3: readings with figures and no other post flag, oldest first
    const good = readings.filter((r) => r.content_code === p.content_code && num(r.views) !== null && r.error_code === null && r.flag !== "other post")
      .sort((a, b) => a.reading_date.localeCompare(b.reading_date));
    // M4: the piece's matched ads on its own platform; on Meta the Instagram placement only
    // (assumption M-Q5: only ads on the piece's own platform make it "with a matched ad")
    const ads = m.ads.filter((a) => a.content_code === p.content_code && a.platform === plat && (plat !== "Meta" || a.placement === "instagram"));
    const hasAd = ads.length > 0;
    const boosted = p.boosted || hasAd;
    // M4 (spec 0.13): a boost is decided in LinkTrace before the ad exists. Where LinkTrace tracks the set-up mark, a
    // boosted piece with no matched ad is a planned boost until the day it is marked as set up: organic only.
    const plannedUntil = p.boosted && !hasAd && p.set_up_tracked ? (p.set_up_on ?? "9999-12-31") : null;
    boostedPiece.set(p.content_code, boosted && plannedUntil !== "9999-12-31");
    // M2: from the posting day to the earlier of the last reading date and the stop date; a dropped piece stops the
    // day before dropped_on.
    let end = lastDay;
    if (p.stop_date && p.stop_date < end) end = p.stop_date;
    if (p.dropped && p.dropped_on && addDays(p.dropped_on, -1) < end) end = addDays(p.dropped_on, -1);
    const rows: PieceDay[] = [];
    for (let day = p.date_posted; day <= end; day = addDays(day, 1)) {
      // M3: total views and, M5, total engagements from the same source
      let views: number | null = null, eng: number | null = null, source = "Not yet in", note: string | null = null, hidden = false;
      const latest = [...good].reverse().find((r) => r.reading_date <= day);
      if ((p.format ?? "").toLowerCase() === "story") {
        // a story has no views: always empty
      } else if (latest) {
        views = num(latest.views); source = "Fetched"; hidden = latest.likes_hidden;
        eng = hidden ? null : readingEng(latest, instagram);
      } else if (num(p.day14_views) !== null && day >= addDays(p.date_posted, 14)) {
        views = num(p.day14_views); eng = num(p.day14_eng); source = "Creator screenshot";
      } else if (num(p.day7_views) !== null && day >= addDays(p.date_posted, 7)) {
        views = num(p.day7_views); eng = num(p.day7_eng); source = "Creator screenshot";
      }
      if (hidden) note = "likes hidden";
      else if (source === "Creator screenshot") note = "Creator screenshot";
      else if (instagram && eng !== null) note = "likes and comments only";

      const toDate = ads.filter((a) => a.date <= day);
      const s = (k: keyof AdRowIn) => toDate.reduce((t, a) => t + (num(a[k]) ?? 0), 0); // assumption M-Q4: a field an ad row lacks adds 0
      const paidViews = s("views_1s");
      const paidEng = s("likes") + s("comments") + (instagram ? 0 : s("shares"));
      const covered = !!load?.complete_to && day <= load.complete_to && (plat !== "Meta" || load.has_placement);

      let state: PaidState, vPaid: number | null, vOrg: number | null, ePaid: number | null, eOrg: number | null;
      if (!boosted || (plannedUntil !== null && day < plannedUntil)) {
        state = "not boosted"; vPaid = 0; vOrg = views; ePaid = 0; eOrg = eng;
      } else if (!m.splitOn || !covered) {
        state = "paid not yet in"; vPaid = vOrg = ePaid = eOrg = null;
      } else if (!hasAd) {
        state = "boosted with no ad"; vPaid = vOrg = ePaid = eOrg = null;
        issues.push({ kind: "boosted_no_ad", subject: p.content_code, detail: null });
      } else if (views !== null && views - paidViews < 0) {
        state = "check"; vPaid = vOrg = ePaid = eOrg = null;
        if (!firstCheck.has(p.content_code)) firstCheck.set(p.content_code, day); // assumption M-Q2: the first such day
      } else {
        state = "paid in"; vPaid = paidViews; vOrg = views === null ? null : views - paidViews;
        ePaid = paidEng; eOrg = eng === null ? null : eng - paidEng;
        if (eOrg !== null && eOrg < 0) eOrg = null; // M5: below 0 is left empty
      }
      if (views === null) vPaid = vOrg = ePaid = eOrg = null; // M4: no total, neither part is known
      if (hidden) eng = ePaid = eOrg = null; // M5: likes hidden, out of every engagement figure

      rows.push({
        content_code: p.content_code, date: day, mp_code: c.mp_code, views_total: views, views_source: source,
        views_paid: vPaid, views_organic: vOrg, paid_state: state, eng_total: eng, eng_paid: ePaid, eng_organic: eOrg,
        eng_note: note, views_paid_6s: s("views_6s"), thruplays: s("thruplays"), ad_impressions: s("impressions"),
        paid_spend_rp: cents(s("spend_rp")), creator_cost_rp: creatorCost(fee, p.date_posted, c.end_date, day),
        checked: m.checkedWeeks.has(weekStart(day)),
      });
    }
    byPiece.set(p.content_code, rows);
  }
  for (const [code, day] of firstCheck) issues.push({ kind: "organic_below_zero", subject: code, detail: dayLong(day) });
  const pieceDays = [...byPiece.values()].flat();

  // M7 to M10, M13: the campaign's sums, from the start date to the last day
  const target = num(c.impressions_target);
  const band = num(c.pace_band) ?? 0.1;
  const platformOf = new Map(inSums.map((p) => [p.content_code, adPlatform(p.platform)]));
  const campaignDays: CampaignDay[] = [];
  for (let day = c.start_date; day <= lastDay; day = addDays(day, 1)) {
    const rows = pieceDays.filter((r) => r.date === day);
    const known = rows.filter((r) => r.paid_state === "not boosted" || r.paid_state === "paid in");
    const imp = ssum(rows.map((r) => r.views_total));
    const vorg = ssum(known.map((r) => r.views_organic));
    const vpaid = ssum(known.map((r) => r.views_paid));
    const eorg = ssum(known.map((r) => r.eng_organic));
    const epaid = ssum(known.map((r) => r.eng_paid));
    // M7: pieces whose engagements are counted (not likes hidden) and whose split is known
    const counted = known.filter((r) => r.eng_note !== "likes hidden" && r.eng_total !== null && r.views_organic !== null);
    const erON = ssum(counted.map((r) => r.eng_organic)), erOD = ssum(counted.map((r) => r.views_organic));
    const paidIn = counted.filter((r) => r.paid_state === "paid in");
    const erPN = ssum(paidIn.map((r) => r.eng_paid)), erPD = ssum(paidIn.map((r) => r.views_paid));
    const creator = ssum(rows.map((r) => r.creator_cost_rp));
    const pspend = ssum(rows.map((r) => r.paid_spend_rp));
    const orgCost = ssum(known.filter((r) => r.views_organic !== null).map((r) => r.creator_cost_rp));
    const pin = rows.filter((r) => r.paid_state === "paid in" && r.views_paid !== null);
    const spendOn = (plat: string) => ssum(rows.filter((r) => platformOf.get(r.content_code) === plat).map((r) => r.paid_spend_rp));
    const f6 = ssum(rows.map((r) => r.views_paid_6s));
    const thru = ssum(rows.map((r) => r.thruplays));
    const te = c.end_date ? Math.min(1, (days(c.start_date, day) + 1) / (days(c.start_date, c.end_date) + 1)) : null;
    const ge = div(imp, target);
    const pace = div(ge, te);
    const status = day < c.start_date ? "not started" : pace === null ? null : Math.abs(pace - 1) <= band + 1e-9 ? "on pace" : pace > 1 ? "ahead" : "behind";
    const boostedPlats = new Set(rows.filter((r) => boostedPiece.get(r.content_code)).map((r) => platformOf.get(r.content_code)!));
    campaignDays.push({
      mp_code: c.mp_code, date: day,
      pieces_planned: inSums.filter((p) => !(p.dropped && p.dropped_on && day >= p.dropped_on)).length,
      pieces_posted: rows.length, impressions: imp, views_organic: vorg, views_paid: vpaid,
      views_not_split: imp === null ? null : imp - (vorg ?? 0) - (vpaid ?? 0),
      views_paid_6s: f6, thruplays: thru, ad_impressions: ssum(rows.map((r) => r.ad_impressions)),
      eng_organic: eorg, eng_paid: epaid, eng_blended: eorg === null && epaid === null ? null : (eorg ?? 0) + (epaid ?? 0),
      er_organic: div(erON, erOD), er_paid: div(erPN, erPD), er_blended: div((erON ?? 0) + (erPN ?? 0), (erOD ?? 0) + (erPD ?? 0)),
      creator_spend_rp: creator === null ? null : cents(creator), paid_spend_rp: pspend === null ? null : cents(pspend),
      cpv_organic: div(orgCost, vorg), cpv_paid: div(ssum(pin.map((r) => r.paid_spend_rp)), ssum(pin.map((r) => r.views_paid))),
      cpv_blended: div((creator ?? 0) + (pspend ?? 0), imp),
      cost_per_6s: div(spendOn("TikTok"), f6), cost_per_thruplay: div(spendOn("Meta"), thru),
      organic_share: vorg === null ? null : div(vorg, vorg + (vpaid ?? 0)),
      time_elapsed: te, goal_elapsed: ge, pace, status,
      paid_complete: [...boostedPlats].every((plat) => !!m.loads[plat]?.complete_to && day <= m.loads[plat]!.complete_to!),
    });
  }
  return { pieceDays, campaignDays, issues };
}

// ---------------------------------------------------------------------------------------------------------------
// The job
// ---------------------------------------------------------------------------------------------------------------
export type MergeOptions = { trigger: Trigger; now?: Date };

const PIECE_COLS = ["content_code", "date", "mp_code", "views_total", "views_source", "views_paid", "views_organic",
  "paid_state", "eng_total", "eng_paid", "eng_organic", "eng_note", "views_paid_6s", "thruplays", "ad_impressions",
  "paid_spend_rp", "creator_cost_rp", "checked"];
const CAMPAIGN_COLS = ["mp_code", "date", "pieces_planned", "pieces_posted", "impressions", "views_organic", "views_paid",
  "views_not_split", "views_paid_6s", "thruplays", "ad_impressions", "eng_organic", "eng_paid", "eng_blended",
  "er_organic", "er_paid", "er_blended", "creator_spend_rp", "paid_spend_rp", "cpv_organic", "cpv_paid", "cpv_blended",
  "cost_per_6s", "cost_per_thruplay", "organic_share", "time_elapsed", "goal_elapsed", "pace", "status", "paid_complete"];

/** One line, no address or secret (G8). */
const why = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/postgres(ql)?:\/\/\S+/gi, "<address>").slice(0, 200);

async function inputsFor(tx: Tx, c: CampaignIn, splitOn: boolean, loads: LoadsIn): Promise<MergeIn> {
  const pieces = (await tx`select content_code, mp_code, platform, format, date_posted, stop_date, boosted, client_cost_rp, set_up_on::text as set_up_on, set_up_tracked,
                                  day7_views, day7_eng, day14_views, day14_eng, dropped, dropped_on, match_state
                           from pieces where mp_code = ${c.mp_code}`) as unknown as PieceIn[];
  const codes = pieces.map((p) => p.content_code);
  const readings = (await tx`select content_code, reading_date, views, likes, comments, shares, saves, likes_hidden, flag, error_code
                             from post_readings where content_code = any(${codes}::text[])`) as unknown as ReadingIn[];
  const ads = (await tx`select content_code, date, platform, placement, spend_rp, impressions, views_1s, views_6s, thruplays,
                               likes, comments, shares
                        from paid_ad_daily where match_state = 'matched' and content_code = any(${codes}::text[])`) as unknown as AdRowIn[];
  const weeks = await tx`select week_start from weekly_checks where mp_code = ${c.mp_code}`;
  return { campaign: c, pieces, readings, ads, loads, splitOn, checkedWeeks: new Set(weeks.map((w) => String(w.week_start))) };
}

export async function runMerge(tx: Tx, o: MergeOptions): Promise<JobOutcome> {
  const now = o.now ?? new Date();
  const today = jakartaDate(now);
  const sets = await tx`select key, value from settings where key in ('split_on', 'paid_restate_days')`;
  const splitOn = sets.find((r) => r.key === "split_on")?.value === true;
  const restate = Number(sets.find((r) => r.key === "paid_restate_days")?.value ?? 14);
  const loads: LoadsIn = Object.fromEntries((await tx`select platform, complete_to, has_placement from paid_loads`)
    .map((r) => [r.platform as string, { complete_to: r.complete_to as string | null, has_placement: !!r.has_placement }]));
  // Every campaign not completed, plus a completed one while its paid figures can still be restated (assumption
  // M-Q1, the paid copier's window); never a test campaign (G15).
  const camps = (await tx`select mp_code, dp_code, start_date, end_date, state, impressions_target, pace_band from campaigns
                          where not is_test_data
                            and (state is distinct from 'completed' or end_date >= ${addDays(today, -(Number.isFinite(restate) ? restate : 14))})
                          order by mp_code`) as unknown as CampaignIn[];

  const done: string[] = [];
  const failed: string[] = [];
  for (const c of camps) {
    try {
      const raised = await tx.savepoint(async (sp) => {
        const built = buildCampaign(await inputsFor(sp, c, splitOn, loads));
        await sp`delete from piece_daily where mp_code = ${c.mp_code}`;
        await sp`delete from campaign_daily where mp_code = ${c.mp_code}`;
        for (let i = 0; i < built.pieceDays.length; i += 500) await sp`insert into piece_daily ${sp(built.pieceDays.slice(i, i + 500), PIECE_COLS)}`;
        for (let i = 0; i < built.campaignDays.length; i += 500) await sp`insert into campaign_daily ${sp(built.campaignDays.slice(i, i + 500), CAMPAIGN_COLS)}`;
        const keys = await raiseIssues(sp, c.mp_code, RAISED_BY, built.issues, today);
        // Part 8: the merge closes its own issues of this campaign that did not come up again (assumption M-Q7: only
        // the kinds it raises here; data_check_failed waits for the checks of 4b-5).
        await sp`update issues set resolved_at = ${now}, updated_at = now()
                 where raised_by = ${RAISED_BY} and mp_code = ${c.mp_code} and resolved_at is null and not is_test_data
                   and kind = any(${OWN_KINDS}::text[]) and not (kind || '|' || subject = any(${keys}::text[]))`;
        // M14: the nightly checks on the rows just stored (step 4b-5)
        const checks = await runChecks(sp, c, now);
        return { ...built, checks };
      });
      done.push(`${c.mp_code} ${raised.campaignDays.length} days, ${raised.pieceDays.length} piece days, ` +
        (raised.checks.length ? `checks failed: ${raised.checks.map((r) => r.subject).join(", ")}` : "checks passed"));
    } catch (e) {
      // M12: the campaign's last good rows stay; issue merge_failed with its time.
      failed.push(c.mp_code);
      // Assumption M-Q6: the subject is the campaign's MP code; the detail its day, time and the error.
      await raiseIssues(tx, c.mp_code, RAISED_BY, [{ kind: "merge_failed", subject: c.mp_code,
        detail: `${dayLong(today)} ${now.toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" })} WIB: ${why(e)}` }], today);
    }
  }
  const detail = `${camps.length} campaigns rebuilt` + (done.length ? `: ${done.join("; ")}` : "") +
    (splitOn ? "" : "; split off") + (failed.length ? `; failed: ${failed.join(", ")}` : "");
  return { result: failed.length ? (done.length ? "partial" : "failed") : "ok", detail };
}
