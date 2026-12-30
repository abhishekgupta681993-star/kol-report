// How it works (step 2j-3, Abhishek's review of 17 December 2026): a live view, mainly for the admin. Each source the
// morning run depends on, with a check mark when it loaded and a callout when it did not; this morning's jobs; how each
// number is worked out; who does what. Staff see the status and each job's one-line detail (T-16), with any
// address, login or key masked; the admin also sees the detail of each source that loaded.
import Link from "next/link";
import { requireStaff } from "@/lib/auth/current";
import { loadRuns, sourceStatus, todayWib, type SourceRow } from "@/lib/attention";
import { cleanLine } from "@/lib/clean-line";
import { db } from "@/lib/db";
import { dayLong, whenWib } from "@/lib/format";
import { LINKTRACE_REFRESH } from "@/lib/screen-words";
import { weeklyCheckJob } from "@/lib/weekly-check";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const JOB_NAME: Record<string, string> = {
  sheet_reader: "Sheet reader", fetcher: "Apify fetcher", paid_copier: "Paid copier", merge: "Merge", load_test_campaign: "Test campaign load",
};

export default async function How() {
  const me = await requireStaff();
  const admin = me.role === "admin";
  let data: { sources: SourceRow[]; jobs: Row[]; asOf: string | null } | null = null;
  try {
    const sql = db();
    const all = (await sql`select * from v_campaign_now order by mp_code`) as unknown as Row[];
    const camps = all.filter((c) => s(c.state) === "live");
    const runs = await loadRuns(camps.map((c) => s(c.mp_code)), sql);
    const att = (await sql`select kind, mp_code, detail, first_seen from v_needs_attention`) as unknown as Row[];
    const asOf = camps.map((c) => s(c.as_of)).filter(Boolean).sort().at(-1) ?? null;
    const paidTo = camps.map((c) => s(c.paid_complete_to)).filter(Boolean).sort()[0] ?? null;
    data = { sources: sourceStatus(runs, all, att, asOf, paidTo), jobs: [...runs.jobs.values()], asOf };
  } catch (e) {
    console.error("how:", e instanceof Error ? e.message : e);
  }
  const parts = data ? [...new Set(data.sources.map((x) => x.part))] : [];
  const missing = data ? data.sources.filter((x) => !x.ok).length : 0;

  return (
    <div className="wrap">
      <header className="top">
        <span className="brandmark"><i aria-hidden="true" />KOL Reporting</span>
        <span className="spacer" />
        <span className="me"><Link className="btn sm" href="/">Back to the dashboard</Link>{me.email}</span>
      </header>
      <main>
        <div className="subbar">
          <h1>How it works</h1>
          <span className="period">{dayLong(todayWib())}, WIB</span>
        </div>
        <p className="muted" style={{ fontSize: 13, margin: "-8px 0 16px", maxWidth: 820 }}>
          The team types in two places only: the campaign workbook and LinkTrace. Each morning the site reads both, asks Apify for every posted piece&apos;s figures, takes the paid figures from Ian&apos;s ad load, works out the numbers and shows them here.
        </p>
        {!data ? (
          <section className="card"><div className="state on"><b>The database does not answer</b>The status cannot be read just now. Check the settings file (guide F2), then reload.<Link className="btn" href="/how">Reload</Link></div></section>
        ) : (
          <div className="hw">
            <section className="grid row">
              <article className="card" aria-labelledby="t-src">
                <div className="card-h"><h2 id="t-src">What is in today</h2><span className="base">{missing ? `${missing} of ${data.sources.length} not in yet` : "everything in"}</span></div>
                {parts.map((p) => (
                  <div key={p}>
                    <h3 className="parth">{p}</h3>
                    <ul className="src">
                      {data!.sources.filter((x) => x.part === p).map((x) => (
                        <li key={x.name}>
                          <span className={`mk ${x.ok ? "ok" : "no"}`} aria-hidden="true">{x.ok ? "✓" : "!"}</span>
                          <span>
                            <b>{x.name}<span className="sr">{x.ok ? ": in" : ": not in yet"}</span></b>
                            {x.ok ? (admin ? <small>{x.detail}</small> : null) : <span className="call">{x.detail}</span>}
                          </span>
                          <span className="st">{x.status}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </article>
              <article className="card" aria-labelledby="t-jobs">
                <div className="card-h"><h2 id="t-jobs">The morning&apos;s jobs</h2><span className="base">latest run of each</span></div>
                {data.jobs.length ? (
                  <div style={{ overflowX: "auto" }} tabIndex={0} role="region" aria-label="The morning's jobs">
                    <table className="plain">
                      <thead><tr><th scope="col">Job</th><th scope="col">Finished</th><th scope="col">Result</th></tr></thead>
                      <tbody>
                        {data.jobs.map((j) => (
                          <tr key={s(j.job)}>
                            <td>{JOB_NAME[s(j.job)] ?? s(j.job)}{j.detail ? <small className="muted" style={{ display: "block", fontSize: 12 }}>{cleanLine(s(j.detail))}</small> : null}</td>
                            <td>{j.finished_at ? whenWib(s(j.finished_at)) : j.started_at ? `started ${whenWib(s(j.started_at))}` : "–"}</td>
                            <td><span className={`chip ${s(j.result) === "ok" ? "up" : s(j.result) === "failed" ? "down" : "warn"}`}>{s(j.result) || "running"}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="note"><b>No job has run yet</b>The sheet reader starts at 00:05 WIB and the Apify fetcher when it ends, then the merge; after Ian&apos;s load, the paid copier, then the merge again.</div>
                )}
              </article>
            </section>
            <section className="grid row halves">
              <article className="card" aria-labelledby="t-sums">
                <div className="card-h"><h2 id="t-sums">How each number is worked out</h2><span className="base">docs/METRICS.md</span></div>
                <table className="plain">
                  <thead><tr><th scope="col">Number</th><th scope="col">How</th></tr></thead>
                  <tbody>
                    {SUMS.map(([n, h]) => <tr key={n}><td>{n}</td><td>{h}</td></tr>)}
                  </tbody>
                </table>
              </article>
              <article className="card" aria-labelledby="t-who">
                <div className="card-h"><h2 id="t-who">Who does what</h2><span className="base">the team types nothing new</span></div>
                <table className="plain">
                  <thead><tr><th scope="col">Who</th><th scope="col">Where</th><th scope="col">What</th></tr></thead>
                  <tbody>
                    {WHO.map(([w, p, t]) => <tr key={w}><td>{w}</td><td>{p}</td><td>{t}</td></tr>)}
                  </tbody>
                </table>
              </article>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

const SUMS: [string, string][] = [
  ["Views", "Every piece's total views as Apify reads them: organic and paid together. A view is a play started: TikTok counts any play, Instagram any play of 1 millisecond or more. TikTok has no 1-second figure, so the screens say views; the workbook's 1-second plan is compared with them. Shown from the first post"],
  ["Organic views", "Total views less the paid views (plays started) of the ads that carry the piece's code, once the paid figures cover that day"],
  ["Paid views", "Paid views (plays started) over the ads whose name carries a content code"],
  ["Not split", "Views of boosted pieces whose paid figures are not in yet, or with no ad found"],
  ["Organic share", "Organic views divided by organic plus paid views; minimum from the Social plan"],
  ["Engagement rate", "Engagements divided by views of the same kind: organic, paid or blended"],
  ["Cost per view", "Creator spend by organic views; paid spend by paid views; both by all views (blended). Each creator fee is spread evenly from its posting day to the campaign\u2019s last day. Lower is better"],
  ["Pace", "Views against the target, divided by the share of the campaign's days gone; on pace within 10%"],
  ["TikTok 6-second views, ThruPlays", "Bought measures, shown apart and never added to views; the 6-second plan from the Social plan"],
  ["A date range", "Each piece's running totals on the last day less those on the day before the range"],
  ["A figure not yet known", "Left empty or \"Not yet in\", never 0"],
];
const WHO: [string, string, string][] = [
  ["KOL Planner", "Workbook, LinkTrace", "Fills the plan; marks the campaign live; sets Completed at the end"],
  ["KOL Executive", "Workbook, this site", "Types date posted and post link, and the day 7 and day 14 figures; clears Needs attention each morning"],
  ["Digital Planner", "Workbook", "Chooses the paid line of each piece to boost"],
  ["Digital ops", "Ad accounts, LinkTrace, this site", "Names each ad with the creative name; fixes unmatched ads"],
  ["Workbook owner", "LinkTrace", `Clicks ${LINKTRACE_REFRESH} so codes and links are recorded`],
  ["KOL operations", "LinkTrace", "Decides each boost in LinkTrace"],
  ...weeklyCheckJob(),
  ["Ian", "Supabase", "Runs the daily ad load"],
];
