// The run strip, Needs attention and How it works (step 2j-3; spec part 8 and 3.12; Abhishek's review of
// 17 December 2026). The run strip is for everyone: which data is in and which is not. Needs attention is for whoever
// runs the site: each open issue with who acts and what to do. How it works is a live view, mainly for the admin:
// a check mark on each source that loaded and a callout on each that did not.
import { LINKTRACE_REFRESH, READ_STRIP } from "@/lib/screen-words";
import type postgres from "postgres";
import { cleanLine } from "@/lib/clean-line";
import { db } from "@/lib/db";
import { addDays, dayShort, platformName, whenWib } from "@/lib/format";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/** Plain words for each kind of issue (spec part 8): the title and what to do. */
export const ISSUE_TEXT: Record<string, { title: string; todo: string }> = {
  no_sheet_linked: { title: "No sheet linked in LinkTrace", todo: "Link the Google Sheet in LinkTrace" },
  sheet_not_read: { title: "Sheet not read today", todo: "Fix what the reason names" },
  code_does_not_match_row: { title: "Code does not match its row", todo: "Restore the row; never insert or sort rows" },
  not_in_linktrace: { title: "Content code not in LinkTrace", todo: `${LINKTRACE_REFRESH} in LinkTrace` },
  setup_not_in_linktrace: { title: "Set-up code not in LinkTrace", todo: `${LINKTRACE_REFRESH} in LinkTrace` },
  creator_differs: { title: "Creator differs from LinkTrace", todo: "Put the piece back on its own row" },
  missing_from_sheet: { title: "Piece missing from the sheet", todo: "Put the piece back on its own row" },
  creator_not_approved: { title: "Creator not approved", todo: "Check the creator's status (KOL grid Y)" },
  dropped: { title: "Piece dropped", todo: "Nothing to do; for information" },
  unreadable_cell: { title: "Cell the reader cannot read", todo: "Type the date as 15 December 2026, or a value from the template's list" },
  link_only_in_sheet: { title: "Link only in the sheet", todo: `${LINKTRACE_REFRESH} in LinkTrace` },
  link_differs: { title: "Link differs from LinkTrace", todo: "Update from the sheet in LinkTrace" },
  bad_link: { title: "Post link refused", todo: "Correct the link in Pieces Y" },
  posted_no_link: { title: "Posted with no link", todo: "Add the link in Pieces Y" },
  boost_paid_line_unknown: { title: "Boost's paid line unknown", todo: "Correct Pieces AD" },
  read_failed: { title: "Read failed", todo: "Open the link; check it is public" },
  link_points_elsewhere: { title: "Link points to another post", todo: "Check the link and the date posted" },
  handle_differs: { title: "Post's handle differs from the creator", todo: "Check the link and the date posted" },
  posting_day_differs: { title: "Posting day differs from the post", todo: "Check the link and the date posted" },
  fetch_not_started: { title: "Apify run could not start", todo: "Read the job log; the links go again the next morning" },
  unmatched_ad: { title: "Unmatched ad", todo: "Rename the ad with its creative name" },
  boost_tab_behind: { title: "LinkTrace tab behind", todo: "Press \"Write the LinkTrace tab now\" in LinkTrace" },
  boost_mismatch: { title: "Ad found, piece not marked Boosted", todo: "Decide the boost in LinkTrace" },
  duplicate_paid_rows: { title: "Duplicate paid rows", todo: "Check the load" },
  paid_copy_failed: { title: "Paid copy failed", todo: "Check the load" },
  boosted_no_ad: { title: "Boosted, no ad found", todo: "Find or rename the ad" },
  organic_below_zero: { title: "Organic views below zero", todo: "Check the ad is matched to the right piece" },
  merge_failed: { title: "Merge failed", todo: "Read the job log" },
  data_check_failed: { title: "Data check failed", todo: "Find the cause; a rule fault goes to the build manager" },
};

/** boost_mismatch has two causes (spec P7); an ad under another paid line says "... is not a code of paid line ...". */
const WRONG_PAID_LINE = { title: "Ad under another paid line", todo: "Check the ad's set-up code against the paid line" };

export type AttentionItem = {
  id: string; title: string; sub: string; who: string; todo: string; urgent: boolean; know: boolean;
  href: string | null; mp: string | null;
};

/** Issues whose detail is the text of a failure: masked before it is shown (T-16). Every other detail, a post link
 * included, is shown as it is, because someone has to correct it. */
const FAILURES = ["sheet_not_read", "paid_copy_failed", "merge_failed", "fetch_not_started"];

export function issueItem(r: Row, href: string | null, label: string | null): AttentionItem {
  const kind = s(r.kind);
  const detail = s(r.detail);
  const t = kind === "boost_mismatch" && detail.includes("is not a code of paid line") ? WRONG_PAID_LINE
    : ISSUE_TEXT[kind] ?? { title: kind.replace(/_/g, " "), todo: "Read the job log" };
  const since = r.first_seen && r.last_seen && s(r.first_seen) !== s(r.last_seen) ? `since ${dayShort(s(r.first_seen))}` : r.last_seen ? dayShort(s(r.last_seen)) : "";
  return {
    id: s(r.id), title: t.title, todo: t.todo, who: s(r.who), urgent: r.urgent === true, know: s(r.kind_group) === "know",
    sub: [label ?? s(r.subject), FAILURES.includes(kind) ? cleanLine(detail) : detail, since].filter(Boolean).join(" · "), href, mp: s(r.mp_code) || null,
  };
}

/**
 * The open issues of campaigns the report has not stored yet (T-16): never read, so on no screen of their own. Shown at
 * all clients, by code and with no link, as the report does not know their client or name. The campaigns with no sheet
 * linked share one line; a sheet not read keeps its own, as each has its own reason.
 */
export function unstoredItems(rows: Row[], stored: Set<string>): AttentionItem[] {
  const mine = rows.filter((r) => r.mp_code && !stored.has(s(r.mp_code))).sort((a, b) => s(a.mp_code).localeCompare(s(b.mp_code)));
  const noSheet = mine.filter((r) => s(r.kind) === "no_sheet_linked");
  const items = mine.filter((r) => noSheet.length < 2 || !noSheet.includes(r)).map((r) => issueItem(r, null, null));
  if (noSheet.length > 1)
    items.push({
      ...issueItem(noSheet[0], null, null), id: "unstored:no_sheet_linked", mp: null,
      title: `${ISSUE_TEXT.no_sheet_linked.title}: ${noSheet.length} campaigns`, sub: noSheet.map((r) => s(r.mp_code)).join(", "),
    });
  return items;
}

export type StripItem = { name: string; when: string; text: string; ok: boolean; tip: string };

/** The latest run of each job, Apify run of each platform, sheet read of each campaign, and paid load; and every
 * campaign's latest read with the campaigns that have no sheet linked, for the strip's count (T-16). */
export async function loadRuns(mps: string[], sqlIn?: postgres.Sql) {
  const sql = sqlIn ?? db();
  const [jobs, fetches, allReads, loads, noSheet] = (await Promise.all([
    sql`select * from v_job_latest`,
    sql`select * from v_fetch_latest order by platform`,
    sql`select * from v_sheet_read_latest`,
    sql`select * from v_paid_loads order by platform`,
    sql`select mp_code, last_seen from v_needs_attention where kind = 'no_sheet_linked' and not is_test_data`,
  ])) as unknown as Row[][];
  return { jobs: new Map(jobs.map((j) => [s(j.job), j])), fetches, reads: allReads.filter((r) => mps.includes(s(r.mp_code))), allReads, noSheet, loads };
}
export type Runs = Awaited<ReturnType<typeof loadRuns>>;

/** Today in Jakarta as YYYY-MM-DD. */
export function todayWib(now = new Date()): string {
  return new Date(now.getTime() + 7 * 3600e3).toISOString().slice(0, 10);
}
const dayOf = (t: unknown) => (t ? todayWib(new Date(t as string)) : "");
/** The latest of several timestamps, compared as times: the database returns Date objects, whose text sorts by weekday. */
export const latestTime = (vals: unknown[]): string | undefined =>
  vals.filter(Boolean).map((v) => new Date(v as string)).filter((d) => !Number.isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime()).at(-1)?.toISOString();
const timeOf = (t: unknown) => (t ? new Date(new Date(t as string).getTime() + 7 * 3600e3).toISOString().slice(11, 16) : "");

/**
 * Sheets read today of LinkTrace's live campaigns (T-16). The sheet reader leaves a mark for each of them on every run:
 * a sheet_reads row, read or not, or the issue "no sheet linked" seen that day. A campaign it skips on purpose
 * (completed, or test data) leaves none and is not counted.
 */
export function liveSheets(runs: Pick<Runs, "allReads" | "noSheet">, now = new Date()): { read: number; total: number } {
  const today = todayWib(now);
  const reads = runs.allReads.filter((r) => dayOf(r.started_at) === today);
  const all = new Set([...reads, ...runs.noSheet.filter((r) => s(r.last_seen) === today)].map((r) => s(r.mp_code)));
  return { read: reads.filter((r) => s(r.result) === "ok").length, total: all.size };
}

/** The run strip: one stop per morning step, green when it ran today, a callout when it did not.
 * liveMps: the live campaigns of the selection, or null at all clients, where every live campaign of LinkTrace counts. */
export function runStrip(runs: Runs, liveMps: string[] | null, asOf: string | null, paidTo: string | null, now = new Date()): StripItem[] {
  const today = todayWib(now);
  const job = (k: string) => runs.jobs.get(k);
  const ranToday = (j: Row | undefined) => !!j && dayOf(j.finished_at ?? j.started_at) === today;
  const out: StripItem[] = [];

  const sr = job("sheet_reader");
  const sheets = liveMps
    ? { read: runs.reads.filter((r) => s(r.result) === "ok" && dayOf(r.started_at) === today).length, total: liveMps.length }
    : liveSheets(runs, now);
  const counted = !liveMps && !sheets.total ? "no sheet read" : `${sheets.read} of ${sheets.total} sheets read`;
  out.push({
    name: "Sheet reader", when: ranToday(sr) ? timeOf(sr!.finished_at ?? sr!.started_at) : "",
    ok: ranToday(sr) && s(sr!.result) === "ok" && sheets.read >= sheets.total,
    text: !sr ? "no run recorded yet" : !ranToday(sr) ? `last ran ${dayShort(dayOf(sr.started_at))}` : `${counted}${s(sr.result) !== "ok" ? `; job ${s(sr.result)}` : ""}`,
    tip: "00:05 WIB: reads the workbook of each live campaign in LinkTrace and checks every code against LinkTrace",
  });

  const fj = job("fetcher");
  const sent = runs.fetches.reduce((a, f) => a + Number(f.links_sent ?? 0), 0);
  const answered = runs.fetches.reduce((a, f) => a + Number(f.answered ?? 0), 0);
  const fToday = runs.fetches.some((f) => dayOf(f.finished_at ?? f.started_at) === today);
  out.push({
    name: "Apify", when: fToday ? timeOf(latestTime(runs.fetches.map((f) => f.finished_at))) : "",
    ok: fToday && ranToday(fj) && answered === sent && sent > 0,
    text: !runs.fetches.length ? "no read recorded yet" : !fToday ? `last read ${dayShort(dayOf(runs.fetches[0].started_at))}` : `${answered} of ${sent} links answered${fj && ranToday(fj) && s(fj.result) !== "ok" ? `; job ${s(fj.result)}` : ""}`,
    tip: READ_STRIP,
  });

  out.push({
    name: "Views ready", when: "", ok: !!asOf && asOf >= addDays(today, -1),
    text: asOf ? `to ${dayShort(asOf)}` : "no figures yet",
    tip: "Total views (organic and paid together) are ready once Apify has answered",
  });

  const lastLoad = latestTime(runs.loads.map((l) => l.last_load_finished_at));
  out.push({
    name: "Ian's ad load", when: lastLoad && dayOf(lastLoad) === today ? timeOf(lastLoad) : "",
    ok: !!lastLoad && dayOf(lastLoad) === today,
    text: !runs.loads.length ? "no load recorded yet" : runs.loads.map((l) => platformName(s(l.platform).toLowerCase()) || s(l.platform)).join(" and "),
    tip: "Ian's loader copies each ad's daily figures from the ad accounts into Supabase",
  });

  const pc = job("paid_copier");
  out.push({
    name: "Paid copier", when: ranToday(pc) ? timeOf(pc!.finished_at ?? pc!.started_at) : "",
    ok: ranToday(pc) && s(pc!.result) === "ok" && !!paidTo && !!asOf && paidTo >= asOf,
    text: paidTo ? `complete to ${dayShort(paidTo)}` : !pc ? "no run recorded yet" : "paid figures not in yet",
    tip: "Keeps our ads, matched by the content code in the ad name; paid figures are complete to the day shown",
  });

  out.push({
    name: "Organic split ready", when: "", ok: !!paidTo && !!asOf && paidTo >= asOf,
    text: paidTo ? `to ${dayShort(paidTo)}` : "not yet",
    tip: "Organic = total views less paid views (plays started), shown only for days the paid figures cover",
  });
  return out;
}

export type SourceRow = { name: string; part: string; ok: boolean; status: string; detail: string };

/** How it works, live: each source with a check mark when loaded and a callout when not. */
export function sourceStatus(
  runs: Runs, campaigns: Row[], attention: Row[], asOf: string | null, paidTo: string | null, now = new Date(),
): SourceRow[] {
  const today = todayWib(now);
  const out: SourceRow[] = [];
  const live = campaigns.filter((c) => s(c.state) === "live");
  // The workbook issues of every campaign but the completed ones, stored or not (T-16; findings 12 and 17)
  const done = new Set(campaigns.filter((c) => s(c.state) === "completed").map((c) => s(c.mp_code)));
  const open = (kind: string) => attention.filter((a) => s(a.kind) === kind && !done.has(s(a.mp_code))).sort((a, b) => s(a.mp_code).localeCompare(s(b.mp_code)));
  for (const c of live) {
    const r = runs.reads.find((x) => s(x.mp_code) === s(c.mp_code));
    const ok = !!r && s(r.result) === "ok" && dayOf(r.started_at) === today;
    out.push({
      name: `Workbook: ${s(c.title) || s(c.mp_code)}`, part: "Plan and links", ok,
      status: !r ? "never read" : s(r.result) !== "ok" ? `not read: ${cleanLine(s(r.reason).replace(/^not read: /, "")) || "reason not given"}` : dayOf(r.started_at) !== today ? `last read ${dayShort(dayOf(r.started_at))}` : `read ${whenWib(s(r.finished_at ?? r.started_at))}`,
      detail: r ? `workbook ${s(r.workbook_version) || "version not read"}; rows added ${s(r.rows_added) || 0}, changed ${s(r.rows_changed) || 0}, refused ${s(r.rows_refused) || 0}` : "The sheet reader has not opened this workbook yet",
    });
  }
  for (const a of open("sheet_not_read").filter((x) => !live.some((c) => s(c.mp_code) === s(x.mp_code)))) {
    out.push({
      name: `Workbook: ${s(a.mp_code)}`, part: "Plan and links", ok: false,
      status: `not read${a.first_seen ? ` since ${dayShort(s(a.first_seen))}` : ""}`,
      detail: cleanLine(s(a.detail).replace(/^not read: /, "")) || "reason not given",
    });
  }
  const noSheet = open("no_sheet_linked");
  out.push({
    name: "Sheets linked in LinkTrace", part: "Plan and links", ok: noSheet.length === 0,
    status: noSheet.length ? `${noSheet.length} campaign${noSheet.length === 1 ? "" : "s"} with no sheet linked` : "no campaign without a sheet",
    detail: noSheet.length ? `${noSheet.map((a) => s(a.mp_code)).join(", ")}. The workbook owner links the Google Sheet in LinkTrace` : "Each live campaign in LinkTrace needs its Google Sheet linked there",
  });
  const ltKinds = ["not_in_linktrace", "setup_not_in_linktrace", "link_only_in_sheet", "link_differs"];
  const lt = attention.filter((a) => ltKinds.includes(s(a.kind))).length;
  out.push({
    name: "LinkTrace codes and links", part: "Plan and links", ok: lt === 0,
    status: lt === 0 ? "every code and link recorded" : `${lt} code${lt === 1 ? "" : "s"} or link${lt === 1 ? "" : "s"} not recorded`,
    detail: "A piece enters reporting once its content code is recorded in LinkTrace; the workbook owner clicks " + LINKTRACE_REFRESH,
  });
  for (const p of ["tiktok", "instagram"]) {
    const f = runs.fetches.find((x) => s(x.platform) === p);
    const ok = !!f && s(f.status) === "succeeded" && dayOf(f.finished_at ?? f.started_at) === today && Number(f.failed ?? 0) === 0;
    out.push({
      name: `Apify: ${platformName(p)}`, part: "Post figures", ok,
      status: !f ? "never read" : `${s(f.status)}, ${s(f.answered) || 0} of ${s(f.links_sent) || 0} answered${Number(f.failed ?? 0) ? `, ${s(f.failed)} failed` : ""}`,
      detail: f ? `reading for ${dayShort(s(f.reading_date))}, started ${whenWib(s(f.started_at))}, attempt ${s(f.attempt) || 1}` : "No Apify run recorded for this platform",
    });
  }
  for (const p of ["TikTok", "Meta"]) {
    const l = runs.loads.find((x) => s(x.platform).toLowerCase() === p.toLowerCase());
    const missing = l ? [!l.has_views_1s && "paid views (plays started)", p === "Meta" && !l.has_placement && "placement"].filter(Boolean) : [];
    const fresh = !!l && dayOf(l.last_load_finished_at) === today;
    out.push({
      name: `Ian's ad load: ${p}`, part: "Paid figures", ok: !!l && fresh && missing.length === 0,
      status: !l ? "never loaded" : `complete to ${l.complete_to ? dayShort(s(l.complete_to)) : "no day yet"}${fresh ? "" : ", not loaded today"}`,
      detail: !l ? "No load from Ian's loader recorded" : missing.length ? `The load does not yet carry: ${missing.join(", ")}` : `last load ${whenWib(s(l.last_load_finished_at))}`,
    });
  }
  const unmatched = attention.filter((a) => s(a.kind) === "unmatched_ad").length;
  out.push({
    name: "Ad names", part: "Paid figures", ok: unmatched === 0,
    status: unmatched === 0 ? "no unmatched ad listed" : `${unmatched} ad${unmatched === 1 ? "" : "s"} not matched`,
    detail: "An ad counts once its name carries the content code; Digital ops renames unmatched ads. An ad with none of our codes in its names does not appear here",
  });
  const checks = attention.filter((a) => s(a.kind) === "data_check_failed").length;
  const mj = runs.jobs.get("merge");
  out.push({
    name: "Merge and nightly checks", part: "Worked out", ok: !!mj && s(mj.result) === "ok" && checks === 0,
    status: !mj ? "no run recorded yet" : `${s(mj.result)}${checks ? `, ${checks} check${checks === 1 ? "" : "s"} failed` : ""}`,
    detail: mj ? `last run ${whenWib(s(mj.finished_at ?? mj.started_at))}` : "The merge works out every figure after each job",
  });
  out.push({
    name: "This dashboard", part: "Seen by", ok: !!asOf,
    status: asOf ? `views to ${dayShort(asOf)}${paidTo ? `, paid to ${dayShort(paidTo)}` : ""}` : "no figures yet",
    detail: "Six levels, the same view at each",
  });
  return out;
}
