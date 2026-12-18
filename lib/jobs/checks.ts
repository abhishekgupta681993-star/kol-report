// The nightly accuracy checks C1 to C7 (docs/SPEC-DATA-JOBS.md part 14.2, rule M14, guide H5, step 4b-5). At the end
// of the merge, for each campaign rebuilt, they test the stored rows against themselves and against Ian's paid view,
// and raise or close `data_check_failed` (one open issue per check and subject, part 8). Only C3 can be urgent.
//
// The checks are one pure function, nightlyChecks, over a CheckState read from the stored rows, so a test can run them
// on altered rows (spec 14.2, guide H5). The points where 14.2 is silent are written in docs/SPEC-QUESTIONS.md (step
// 4b-5, C-Q1 to C-Q7) as assumptions; each is marked where it is built.
import type postgres from "postgres";
import { dayLong } from "../format";
import { raiseIssues, type Issue } from "./issues";
import { placementOf } from "./paid-copier";
import { codeKey, jakartaDate } from "./sheet-plan";

type Tx = postgres.TransactionSql;
type Num = number | string | null | undefined;
const KIND = "data_check_failed";
const RAISED_BY = "merge";

// ---------------------------------------------------------------------------------------------------------------
// The state the checks read
// ---------------------------------------------------------------------------------------------------------------
export type CheckState = {
  /** The Jakarta date of the run (C5). */
  today: string;
  /** campaign_daily as stored after the rebuild (C1). */
  campaignDays: { date: string; impressions: Num; views_organic: Num; views_paid: Num; views_not_split: Num }[];
  /** The campaign's post_readings (C2, C3, C7). */
  readings: { content_code: string; reading_date: string; views: Num; flag: string | null }[];
  /** C3: the newest reading date and how many of the campaign's links were due that night (assumption C-Q1). */
  night: { readingDate: string; due: number } | null;
  /** C4: per platform, complete_to and the two spend sums up to it, or null when the view could not be read (C-Q2). */
  paidCopy: { platform: string; complete_to: string; copied: number; source: number }[] | null;
  /** C5: per platform, complete_to (null before the first copy) where the campaign is live with a boosted piece. */
  fresh: { platform: string; complete_to: string | null }[];
  /** C6: per piece, the sums of its matched paid_ad_daily rows (Facebook placement left out). */
  piecePaid: { content_code: string; plays: number; impressions: number; views_6s: number }[];
  /** C7: per piece, its day 7 and day 14 screenshot views. */
  screenshots: { content_code: string; day: string; label: "day 7" | "day 14"; views: number }[];
};

const n = (v: Num): number | null => (v === null || v === undefined || v === "" ? null : Number(v));
const int = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 2 });
const pct = (x: number) => `${(Math.round(x * 1000) / 10).toFixed(1)}%`;
const cents = (x: number) => Math.round(x * 100) / 100;

export type CheckResult = Issue & { check: string };

/** C1 to C7 over the stored rows: one result per failing check and subject (spec 14.2, the second table). */
export function nightlyChecks(s: CheckState): CheckResult[] {
  const out: CheckResult[] = [];
  const add = (check: string, subject: string, detail: string, urgent = false) => out.push({ check, kind: KIND, subject, detail, urgent });

  // C1: every campaign day with impressions; empty parts count as 0
  for (const d of [...s.campaignDays].sort((a, b) => a.date.localeCompare(b.date))) {
    const imp = n(d.impressions);
    if (imp === null) continue;
    const parts = (n(d.views_organic) ?? 0) + (n(d.views_paid) ?? 0) + (n(d.views_not_split) ?? 0);
    if (parts !== imp) add("C1", `C1 ${dayLong(d.date)}`, `impressions ${int(imp)}; organic + paid + not split ${int(parts)}`);
  }

  // C2: each fetched reading with views (other post left out) against the piece's previous one; the newest fall
  const good = s.readings.filter((r) => n(r.views) !== null && r.flag !== "other post");
  for (const code of [...new Set(good.map((r) => r.content_code))].sort()) {
    const rs = good.filter((r) => r.content_code === code).sort((a, b) => a.reading_date.localeCompare(b.reading_date));
    let worst: [typeof rs[0], typeof rs[0]] | null = null;
    for (let i = 1; i < rs.length; i++) if (n(rs[i].views)! < n(rs[i - 1].views)! * 0.95) worst = [rs[i - 1], rs[i]];
    if (worst) {
      const [a, b] = worst;
      const fall = (n(a.views)! - n(b.views)!) / n(a.views)!;
      add("C2", `C2 ${code}`, `${dayLong(b.reading_date)}: ${int(n(b.views)!)} views, ${pct(fall)} below ${int(n(a.views)!)} on ${dayLong(a.reading_date)}`);
    }
  }

  // C3: the newest reading date only; below 90% fires, below 70% is urgent (70% itself is not)
  if (s.night && s.night.due > 0) {
    const got = good.filter((r) => r.reading_date === s.night!.readingDate).length;
    const share = got / s.night.due;
    if (share < 0.9) add("C3", "C3", `${dayLong(s.night.readingDate)}: ${got} of ${s.night.due} readings, ${pct(share)}`, share < 0.7);
  }

  // C4: per platform, our ads' spend up to complete_to, copied against the view (one row per key on both sides)
  for (const p of s.paidCopy ?? []) {
    if (cents(p.copied) !== cents(p.source)) {
      add("C4", `C4 ${p.platform}`, `spend to ${dayLong(p.complete_to)}: paid_ad_daily Rp ${int(p.copied)}, v_paid_source Rp ${int(p.source)}, Rp ${int(Math.abs(cents(p.source - p.copied)))} apart`);
    }
  }

  // C5: complete_to more than 2 days before today, where the campaign is live with a boosted piece on the platform
  for (const f of s.fresh) {
    if (!f.complete_to) continue; // assumption C-Q3: before the first copy there is no complete_to to be late
    const late = Math.round((Date.parse(`${s.today}T00:00:00Z`) - Date.parse(`${f.complete_to}T00:00:00Z`)) / 86_400_000);
    if (late > 2) add("C5", `C5 ${f.platform}`, `complete_to ${dayLong(f.complete_to)}, ${late} days before ${dayLong(s.today)}`);
  }

  // C6: plays against impressions first, then 6-second focused views against plays
  for (const p of [...s.piecePaid].sort((a, b) => a.content_code.localeCompare(b.content_code))) {
    if (p.plays > p.impressions) add("C6", `C6 ${p.content_code}`, `paid plays started ${int(p.plays)} exceed ad impressions ${int(p.impressions)}`);
    else if (p.views_6s > p.plays) add("C6", `C6 ${p.content_code}`, `paid 6-second focused views ${int(p.views_6s)} exceed paid plays started ${int(p.plays)}`);
  }

  // C7: a screenshot and a fetched reading for the same day; the gap relative to the fetched figure (information)
  for (const sh of [...s.screenshots].sort((a, b) => (a.content_code + a.day).localeCompare(b.content_code + b.day))) {
    const fr = good.find((r) => r.content_code === sh.content_code && r.reading_date === sh.day);
    if (!fr) continue;
    const fv = n(fr.views)!;
    const gap = fv === 0 ? (sh.views === 0 ? 0 : Infinity) : Math.abs(sh.views - fv) / fv;
    if (gap > 0.2) add("C7", `C7 ${sh.content_code}`, `${dayLong(sh.day)} (${sh.label}): screenshot ${int(sh.views)}, fetched ${int(fv)}, ${Number.isFinite(gap) ? pct(gap) : "100%+"} apart`);
  }
  // One issue per check and subject (C2 and C7 per piece; assumption C-Q6: C7 keeps its day 7 difference)
  const seen = new Set<string>();
  return out.filter((r) => (seen.has(r.subject) ? false : (seen.add(r.subject), true)));
}

// ---------------------------------------------------------------------------------------------------------------
// Reading the state from the stored rows, and raising or closing the issues
// ---------------------------------------------------------------------------------------------------------------
export type CheckCampaign = { mp_code: string; state: string | null; dp_code?: string | null };
const addDays = (day: string, k: number) => new Date(Date.parse(`${day}T00:00:00Z`) + k * 86_400_000).toISOString().slice(0, 10);

export async function checkState(tx: Tx, c: CheckCampaign, now: Date): Promise<CheckState> {
  const pieces = await tx`select content_code, platform, format, boosted, match_state, link_state, post_link, date_posted,
                                 dropped, dropped_on, stop_date, day7_views, day14_views
                          from pieces where mp_code = ${c.mp_code}`;
  const codes = pieces.map((p) => p.content_code as string);
  const campaignDays = await tx`select date, impressions, views_organic, views_paid, views_not_split from campaign_daily where mp_code = ${c.mp_code}`;
  const readings = await tx`select content_code, reading_date, views, flag from post_readings where content_code = any(${codes}::text[])`;

  // C3: the newest reading date the fetcher ran for; the campaign's links due that night by the fetcher's own rule
  // (spec 5.1), as fetch_runs is shared by every campaign (assumption C-Q1)
  const [{ rd }] = await tx`select max(reading_date) as rd from fetch_runs`;
  const [ph] = await tx`select value from settings where key = 'read_photo_posts'`;
  const formats = ph?.value === true ? ["video", "photo", "carousel"] : ["video"];
  const night = rd ? {
    readingDate: String(rd),
    due: pieces.filter((p) => p.match_state === "matched" && p.link_state === "ok" && p.post_link && p.date_posted && p.date_posted <= rd
      && (!p.dropped || !p.dropped_on || rd < p.dropped_on) && p.stop_date && rd <= p.stop_date
      && formats.includes(String(p.format ?? "").toLowerCase())).length,
  } : null;

  // The campaign's ads in paid_ad_daily: by a piece's content code, one of its set-up codes or its DP code (P2;
  // assumption C-Q5: every placement and match state, so C4's Meta sum includes the Facebook rows)
  const setup = (await tx`select setup_code from paid_line_codes where mp_code = ${c.mp_code}`).map((r) => codeKey(r.setup_code));
  const ads = await tx`select date, platform, account_id, ad_id, placement, content_code, setup_code, campaign_name, spend_rp,
                              impressions, views_1s, views_6s, match_state
                       from paid_ad_daily
                       where content_code = any(${codes}::text[]) or setup_code = any(${setup}::text[])
                          or (${c.dp_code ?? null}::text is not null and upper(campaign_name) like '%' || upper(${c.dp_code ?? ""}) || '%')`;
  const loads = new Map((await tx`select platform, complete_to from paid_loads`).map((r) => [String(r.platform), r.complete_to ? String(r.complete_to) : null]));

  // C4: both sides one row per key, up to each platform's complete_to; the view read on its own savepoint's handle
  let paidCopy: CheckState["paidCopy"] = [];
  const keys = [...new Set(ads.map((a) => `${a.platform}|${a.account_id}|${a.ad_id}`))];
  try {
    const src = keys.length ? await tx.savepoint(async (sp) => await sp`
      select distinct on (date, platform, account_id, ad_id, lower(coalesce(placement, '')))
             date, platform, account_id, ad_id, spend
      from v_paid_source where platform || '|' || account_id || '|' || ad_id = any(${keys}::text[])
      order by date, platform, account_id, ad_id, lower(coalesce(placement, '')), loaded_at desc`) : [];
    for (const [platform, ct] of loads) {
      if (!ct) continue;
      const copied = ads.filter((a) => a.platform === platform && String(a.date) <= ct).reduce((t, a) => t + (n(a.spend_rp) ?? 0), 0);
      const source = src.filter((a) => a.platform === platform && String(a.date) <= ct).reduce((t, a) => t + (n(a.spend) ?? 0), 0);
      paidCopy.push({ platform, complete_to: ct, copied, source });
    }
  } catch {
    paidCopy = null; // assumption C-Q2: the view cannot be read: C4 is not worked out that night (the copier raises paid_copy_failed)
  }

  // C5: live, with a boosted piece on the platform (boosted, or a matched ad on its own platform: M-Q5)
  const plat = (p: Record<string, unknown>) => (String(p.platform ?? "").toLowerCase() === "instagram" ? "Meta" : "TikTok");
  const matched = ads.filter((a) => a.match_state === "matched" && placementOf(a.placement) !== "facebook");
  const fresh: CheckState["fresh"] = [];
  if (c.state === "live") {
    for (const platform of ["TikTok", "Meta"]) {
      const boosted = pieces.some((p) => p.match_state === "matched" && plat(p) === platform
        && (p.boosted || matched.some((a) => a.content_code === p.content_code && a.platform === platform)));
      if (boosted) fresh.push({ platform, complete_to: loads.get(platform) ?? null });
    }
  }

  // C6: per piece, its matched rows (Facebook placement rows are never 'matched'); an empty field adds 0 (C-Q7)
  const piecePaid = codes.filter((code) => matched.some((a) => a.content_code === code)).map((code) => {
    const rs = matched.filter((a) => a.content_code === code);
    const s = (k: string) => rs.reduce((t, a) => t + (n(a[k]) ?? 0), 0);
    return { content_code: code, plays: s("views_1s"), impressions: s("impressions"), views_6s: s("views_6s") };
  });

  // C7: the day 7 (posting day + 7) and day 14 (+ 14) screenshots
  const screenshots: CheckState["screenshots"] = [];
  for (const p of pieces) {
    if (!p.date_posted) continue;
    if (n(p.day7_views) !== null) screenshots.push({ content_code: p.content_code, day: addDays(String(p.date_posted), 7), label: "day 7", views: n(p.day7_views)! });
    if (n(p.day14_views) !== null) screenshots.push({ content_code: p.content_code, day: addDays(String(p.date_posted), 14), label: "day 14", views: n(p.day14_views)! });
  }

  return {
    today: jakartaDate(now),
    campaignDays: campaignDays as unknown as CheckState["campaignDays"],
    readings: readings as unknown as CheckState["readings"],
    night, paidCopy, fresh, piecePaid, screenshots,
  };
}

/**
 * M14: the checks for one campaign after its rebuild: raise each failure, keep C3's urgency to the newest night
 * (assumption C-Q4), and close the campaign's data_check_failed issues that passed (part 8). A check that could not be
 * worked out (C4 with no view) leaves its issues as they were.
 */
export async function runChecks(tx: Tx, c: CheckCampaign, now: Date): Promise<CheckResult[]> {
  const state = await checkState(tx, c, now);
  const results = nightlyChecks(state);
  const today = jakartaDate(now);
  await raiseIssues(tx, c.mp_code, RAISED_BY, results, today);
  const c3 = results.find((r) => r.check === "C3");
  if (c3) {
    await tx`update issues set urgent = ${!!c3.urgent}, updated_at = now()
             where kind = ${KIND} and mp_code = ${c.mp_code} and subject = 'C3' and resolved_at is null and not is_test_data
               and urgent is distinct from ${!!c3.urgent}`;
  }
  const keep = results.map((r) => r.subject);
  await tx`update issues set resolved_at = ${now}, updated_at = now()
           where kind = ${KIND} and mp_code = ${c.mp_code} and resolved_at is null and not is_test_data
             and not (subject = any(${keep}::text[]))
             and (${state.paidCopy !== null} or subject not like 'C4 %')`;
  return results;
}
