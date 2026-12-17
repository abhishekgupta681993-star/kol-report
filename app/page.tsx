// The dashboard (step 2j-2), as demo dashboard v0.1: the six-step level path, five tiles at every level, the main
// chart, the organic, paid and blended card, the next-level table, top and weakest pieces, and at content level the
// trace and the readings by day. Every figure comes from the views (db/migrations/002_views.sql); a test campaign
// carries the "Demo data" mark (spec 13.3) and figures of a week not yet checked carry the Unchecked mark (K32).
// Needs attention, the run strip and How it works come in step 2j-3.
import Link from "next/link";
import { signOut } from "@/auth";
import { requireStaff } from "@/lib/auth/current";
import { ALL_NAME, CHAIN, LEVEL_NAME, hrefFor, loadDashboard, readSelection, type Dashboard, type Figures } from "@/lib/dashboard";
import { compact, dayLong, dayShort, fmt, pct, rp, rpUnit, whenWib } from "@/lib/format";
import LevelPath, { type PathStep } from "./_dash/LevelPath";
import MainChart from "./_dash/MainChart";
import NextTable, { type NextRow } from "./_dash/NextTable";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Home({ searchParams }: { searchParams: SP }) {
  const me = await requireStaff();
  const sp = await searchParams;
  const sel = readSelection(sp);
  let d: Dashboard | null = null;
  try {
    d = await loadDashboard(sel);
  } catch (e) {
    console.error("dashboard:", e instanceof Error ? e.message : e);
  }

  return (
    <div className="wrap">
      <header className="top">
        <span className="brandmark"><i aria-hidden="true" />KOL Reporting</span>
        {d?.demo ? <span className="chip warn" title="This campaign is invented test data">Demo data</span> : null}
        <span className="spacer" />
        {d?.updatedAt ? <span className="pill"><span className="dot" aria-hidden="true" />Sheet read {whenWib(d.updatedAt)}</span> : null}
        <span className="me">
          {me.email}
          {me.role === "admin" ? <Link className="btn sm" href="/admin/users">Staff access</Link> : null}
          <form action={async () => { "use server"; await signOut({ redirectTo: "/sign-in" }); }}>
            <button className="btn sm" type="submit">Sign out</button>
          </form>
        </span>
      </header>
      {sp.error === "admins_only" ? <p className="err" role="alert">That page is for admins.</p> : null}
      <main>
        {d === null ? <ErrorCard /> : <Screen d={d} />}
      </main>
    </div>
  );
}

function ErrorCard() {
  return (
    <section className="card err-card">
      <div className="state on">
        <b>The database does not answer</b>
        The figures cannot be read just now. Check the settings file (guide F2), then reload.
        <Link className="btn" href="/">Reload</Link>
      </div>
    </section>
  );
}

function Screen({ d }: { d: Dashboard }) {
  const { sel, level, fig } = d;
  const steps: PathStep[] = CHAIN.map((k, i) => ({
    key: k, n: i + 1, name: LEVEL_NAME[k], value: sel[k], on: !!sel[k], cur: k === level || (!level && i === 0),
    options: [{ value: "", label: ALL_NAME[k], href: hrefFor(sel, { [k]: "" }) },
      ...d.options[k].map((o) => ({ ...o, href: hrefFor(sel, { [k]: o.value }) })),
      ...(sel[k] && !d.options[k].some((o) => o.value === sel[k]) ? [{ value: sel[k], label: sel[k], href: hrefFor(sel, {}) }] : [])],
  }));
  const upKey = level ? CHAIN[CHAIN.indexOf(level)] : null;
  const asOfLabel = d.asOf ? dayShort(d.asOf) : null;
  const mark = d.unchecked ? <span className="mark" tabIndex={0} title="Figures from a week KOL operations has not checked yet carry this mark until the Monday check">Unchecked</span> : null;
  const pieceMode = fig?.mode === "creator" || fig?.mode === "piece";

  return (
    <section aria-labelledby="title">
      <LevelPath steps={steps} />
      <div className="subbar">
        <h1 id="title">{d.title}</h1>
        {sel.mp && d.campaigns[0]?.is_test_data ? <span className="chip warn">Demo data</span> : null}
        <span className="period">{d.period}</span>
        <div className="seg" role="group" aria-label="Which campaigns">
          <Link href={hrefFor(sel, { status: "live" })} aria-current={sel.status === "live"}>Live campaigns</Link>
          <Link href={hrefFor(sel, { status: "all" })} aria-current={sel.status === "all"}>All campaigns</Link>
        </div>
        {upKey ? <Link className="btn sm" href={hrefFor(sel, { [upKey]: "" })}>Up one level</Link> : null}
        <span className="asof">
          {d.asOf ? <>Figures to {dayLong(d.asOf)}</> : null}
          {d.paidTo ? <> · paid figures complete to {dayLong(d.paidTo)}</> : null}
          {mark}
        </span>
      </div>

      {!fig || d.campaigns.length === 0 ? (
        <section className="card">
          <div className="state on">
            <b>{sel.status === "live" ? "No live campaign in this selection" : "No campaign in this selection"}</b>
            A campaign appears the morning after its workbook is first read.
            {sel.status === "live" ? <Link className="btn" href={hrefFor(sel, { status: "all" })}>Show all campaigns</Link> : <Link className="btn" href="/">Back to all clients</Link>}
          </div>
        </section>
      ) : (
        <>
          <h2 className="sr">Key figures</h2>
          <section className="grid kpis" aria-label="Key figures">
            <Tiles d={d} fig={fig} mark={mark} asOfLabel={asOfLabel} />
          </section>

          <section className="grid row">
            <article className="card" aria-labelledby="t-main">
              <div className="card-h">
                <h2 id="t-main">{d.curve?.label ?? "Impressions against plan"}</h2>
                <span className="base">{pieceMode ? "organic and paid, against planned views" : fig.mode === "platform" ? "cumulative, this platform's share of the plan" : `cumulative, plan to ${dayShort(String(d.campaigns.map((c) => c.end_date).sort().at(-1)))}`}</span>
              </div>
              {d.curve ? <MainChart curve={d.curve} /> : null}
            </article>
            <article className="card" aria-labelledby="t-split">
              <div className="card-h"><h2 id="t-split">Organic, paid and blended</h2><span className="base">{asOfLabel ? `to ${asOfLabel}` : ""}</span></div>
              <Split fig={fig} asOfLabel={asOfLabel} />
            </article>
          </section>

          {d.next ? (
            <section className="card" aria-labelledby="t-next" style={{ marginBottom: 16 }}>
              <div className="card-h">
                <h2 id="t-next">{d.next.title}</h2>
                <span className="base">
                  {d.next.rows.length} · open a row to go down a level
                  <span className="key" aria-hidden="true"> · vs reference <i className="heat lo" />below <i className="heat hi1" /><i className="heat hi2" />above</span>
                </span>
              </div>
              {d.next.rows.length ? (
                <div className="tablewrap" tabIndex={0} role="region" aria-label={`${d.next.title}, scrolls sideways`}>
                  <NextTable
                    title={d.next.title} pieceMode={d.next.key === "creator" || d.next.key === "piece"} isPieces={d.next.key === "piece"}
                    rows={d.next.rows.map((r): NextRow => ({
                      key: r.key, href: r.href, name: r.name, sub: r.sub, flag: r.flag,
                      views: r.fig.parts.views, pace: r.fig.pace, status: r.fig.status, share: r.fig.rates.share, shareMin: r.fig.shareMin,
                      er: r.fig.rates.erO, erRef: r.fig.erTarget, cpv: r.fig.rates.cpvB, posted: r.posted, postedN: r.fig.parts.pieces_posted, chip: r.statusChip,
                    }))}
                  />
                </div>
              ) : (
                <div className="state on"><b>Nothing in this selection</b><Link className="btn" href="/">Back to all clients</Link></div>
              )}
            </section>
          ) : null}

          {d.piece ? <ContentRow d={d} /> : null}

          {d.top ? (
            <section className="grid row thirds">
              <article className="card" aria-labelledby="t-top">
                <div className="card-h"><h2 id="t-top">Top and weakest pieces</h2><span className="base">organic views vs planned</span></div>
                {d.top.top.length ? (
                  <>
                    <div className="rank-h">Top</div>
                    <ol className="rank">{d.top.top.map((o) => <RankLi key={o.code} o={o} />)}</ol>
                    {d.top.weakest.length ? (
                      <>
                        <div className="rank-h">Weakest</div>
                        <ol className="rank">{d.top.weakest.map((o) => <RankLi key={o.code} o={o} />)}</ol>
                      </>
                    ) : null}
                  </>
                ) : (
                  <div className="note"><b>No pieces with organic figures</b>They appear once a piece has a reading and its paid figures are in.</div>
                )}
              </article>
            </section>
          ) : null}
        </>
      )}
    </section>
  );
}

function Info({ t }: { t: string }) {
  return <button type="button" className="info" title={t} aria-label={`How this is worked out: ${t}`}>i</button>;
}

function Tiles({ d, fig, mark, asOfLabel }: { d: Dashboard; fig: Figures; mark: React.ReactNode; asOfLabel: string | null }) {
  const p = fig.parts, r = fig.rates;
  const to = asOfLabel ? ` · to ${asOfLabel}` : "";
  const tiles: React.ReactNode[] = [];
  const behind = fig.status === "behind", ahead = fig.status === "ahead";
  if (fig.mode === "creator" || fig.mode === "piece") {
    const done = fig.target && p.org !== null ? p.org / fig.target : null;
    tiles.push(
      <>
        <div className="card-h"><h2>Organic views</h2><Info t="Total views from Apify less the paid 1-second views of the ads that carry the piece's content code. Planned views: Pieces I (pieces) or the KOL grid (creators)." /><span className="base">{mark ?? "vs planned"}</span></div>
        <div className="big"><b>{compact(p.org)}</b><span className="of">of {compact(fig.target)} planned</span>{behind ? <span className="chip warn">Under plan</span> : null}</div>
        <div className={`tbar${behind ? " behind" : ""}`} role="img" aria-label={`${pct(done)} of planned views`}><span style={{ width: `${Math.min(100, (done ?? 0) * 100)}%` }} /></div>
        <div className="ctx"><span>total {compact(p.views)}{to}</span><b>{pct(done)}</b></div>
      </>,
    );
  } else {
    const done = fig.target && p.views !== null ? p.views / fig.target : null;
    const at = fig.target && fig.plan !== null ? fig.plan / fig.target : null;
    tiles.push(
      <>
        <div className="card-h"><h2>Impressions</h2><Info t={`The posts' total views as Apify reads them (TikTok playCount, Instagram videoPlayCount). Target: Social plan N8${fig.mode === "platform" ? ", shared out to this platform by its planned views (its pieces' planned views plus its paid lines' planned views)" : ""}. The tick marks where the plan should be on the latest day.`} /><span className="base">{mark ?? "Target"}</span></div>
        <div className="big"><b>{compact(p.views)}</b><span className="of">of {compact(fig.target)}</span>
          {fig.status ? <span className={`chip ${behind ? "warn" : ahead ? "up" : "flat"}`}>{behind ? "Behind plan" : ahead ? "Ahead" : "On pace"}</span> : null}</div>
        <div className={`tbar${behind ? " behind" : ""}`} role="img" aria-label={`${pct(done)} of target; plan to date ${pct(at)}`}>
          <span style={{ width: `${Math.min(100, (done ?? 0) * 100)}%` }} />{at !== null ? <i style={{ left: `${Math.min(100, at * 100)}%` }} /> : null}
        </div>
        <div className="ctx"><span>plan to date {compact(fig.plan === null ? null : Math.round(fig.plan))} · pace {pct(fig.pace)}</span><b>{pct(done)}</b></div>
      </>,
    );
  }
  const low = r.share !== null && fig.shareMin !== null && r.share < fig.shareMin;
  tiles.push(
    <>
      <div className="card-h"><h2>Organic share</h2><Info t="Organic views divided by organic plus paid views, over pieces whose split is known (not split views are left out of both sides). Minimum: Social plan I9." /><span className="base">Minimum</span></div>
      <div className="big"><b>{pct(r.share)}</b><span className="of">min {pct(fig.shareMin, 0)}</span>{low ? <span className="chip warn">Under {pct(fig.shareMin, 0)}</span> : null}</div>
      <div className="meter" role="img" aria-label={`Organic ${pct(r.share)}`}>
        <span style={{ width: `${(r.share ?? 0) * 100}%`, background: "var(--s1)" }} /><span style={{ flex: 1, background: "var(--soft)" }} />
        {fig.shareMin !== null ? <i style={{ left: `${fig.shareMin * 100}%` }} /> : null}
      </div>
      <div className="ctx"><span>{compact(p.org)} organic · {compact(p.paid)} paid</span>{p.not_split ? <b>{compact(p.not_split)} not split</b> : null}</div>
    </>,
  );
  const erLow = r.erO !== null && fig.erTarget !== null && r.erO < fig.erTarget;
  tiles.push(
    <>
      <div className="card-h"><h2>Engagement rate</h2><Info t="Organic engagements divided by organic views, over pieces whose engagements count and whose split is known. TikTok counts likes, comments, shares and saves; Instagram likes and comments. Target: Campaign B45." /><span className="base">Organic</span></div>
      <div className="big"><b>{pct(r.erO, 2)}</b><span className="of">target {pct(fig.erTarget, 1)}</span>{erLow ? <span className="chip warn">Below target</span> : null}</div>
      <div className="ctx"><span>{compact(r.engO)} organic engagements</span><span>blended {pct(r.erB, 2)}</span></div>
    </>,
  );
  const dv = r.cpvB !== null && fig.planCpv ? (r.cpvB - fig.planCpv) / fig.planCpv : null;
  tiles.push(
    <>
      <div className="card-h"><h2>Cost per view</h2><Info t="Creator spend (client cost, counted from the day each piece posts) plus paid spend, divided by all views. Plan: creator budget plus paid budget, divided by the impressions target. Lower is better." /><span className="base">Lower is better</span></div>
      <div className="big"><b>{rpUnit(r.cpvB)}</b>{fig.planCpv ? <span className="of">plan {rpUnit(fig.planCpv)}</span> : <span className="of">blended</span>}
        {dv !== null && dv > 0.1 ? <span className="chip warn">Above plan</span> : null}</div>
      <div className="ctx"><span>{rp(r.spend, true)} spent</span>{dv === null ? null : <span className={`chip ${dv > 0.02 ? "down" : dv < -0.02 ? "up" : "flat"}`}>{dv >= 0 ? "▲" : "▼"} {Math.abs(dv * 100).toFixed(1)}% vs plan</span>}</div>
    </>,
  );
  if (fig.mode === "piece" && d.piece) {
    const pc = d.piece;
    const last = pc.last_reading_date ? String(pc.last_reading_date) : null;
    tiles.push(
      <>
        <div className="card-h"><h2>Latest reading</h2><Info t="Each morning at 06:00 WIB the piece's link goes to Apify. A reading taken at 06:00 counts for the day before." /><span className="base">Source</span></div>
        <div className="big"><b>{last ? dayShort(last) : "–"}</b></div>
        <div className="ctx"><span>{last ? pc.views_source === "Fetched" ? "Fetched by Apify the next morning, 06:00 WIB" : String(pc.views_source ?? "") : pc.format === "Story" ? "Stories are never read" : pc.date_posted ? "No reading yet" : `Due ${dayShort(String(pc.posting_due))}`}</span></div>
      </>,
    );
  } else {
    const share = p.pieces_planned ? p.pieces_posted / p.pieces_planned : null;
    tiles.push(
      <>
        <div className="card-h"><h2>Pieces posted</h2><Info t="Pieces with a date posted (Pieces X) on or before the latest day, of all agreed pieces that are matched and not dropped. Stories count as posted but are never read." /><span className="base">Planned</span></div>
        <div className="big"><b>{p.pieces_posted}</b><span className="of">of {p.pieces_planned}</span></div>
        <div className="tbar" role="img" aria-label={`${p.pieces_posted} of ${p.pieces_planned} posted`}><span style={{ width: `${(share ?? 0) * 100}%` }} /></div>
        <div className="ctx"><span>{p.pieces_planned - p.pieces_posted} scheduled</span><b>{pct(share, 0)}</b></div>
      </>,
    );
  }
  return <>{tiles.map((t, i) => <article className="card" key={i}>{t}</article>)}</>;
}

function Split({ fig, asOfLabel }: { fig: Figures; asOfLabel: string | null }) {
  const p = fig.parts, r = fig.rates, T = p.views ?? 0;
  const so = T && p.org !== null ? p.org / T : 0, sp = T && p.paid !== null ? p.paid / T : 0, sn = T && p.not_split ? p.not_split / T : 0;
  if (!T) return <div className="note"><b>No figures yet</b>The split appears once a piece has a reading.</div>;
  return (
    <>
      <div className="big"><b>{compact(T)}</b><span className="of">views{asOfLabel ? ` to ${asOfLabel}` : ""}</span></div>
      <div className="meter" role="img" aria-label={`Organic ${pct(so)}, paid ${pct(sp)}${sn ? `, not split ${pct(sn)}` : ""}`}>
        {so ? <span style={{ width: `${so * 100}%`, background: "var(--s1)" }} /> : null}
        {sp ? <span style={{ width: `${sp * 100}%`, background: "var(--s2)" }} /> : null}
        {sn ? <span style={{ width: `${sn * 100}%`, background: "var(--context)" }} /> : null}
      </div>
      <ul className="legend">
        <li><i style={{ background: "var(--s1)" }} />Organic {pct(so)}</li>
        <li><i style={{ background: "var(--s2)" }} />Paid {pct(sp)}</li>
        {sn ? <li><i style={{ background: "var(--context)" }} />Not split {pct(sn)} <Info t="Boosted pieces whose paid figures are not in yet, or with no ad found. Their views count in the total, but organic and paid cannot be told apart yet." /></li> : null}
      </ul>
      <div style={{ overflowX: "auto" }} tabIndex={0} role="region" aria-label="Organic, paid and blended figures">
        <table className="split">
          <thead><tr><th scope="col"><span className="sr">Measure</span></th><th scope="col">Organic</th><th scope="col">Paid</th><th scope="col">Blended</th></tr></thead>
          <tbody>
            <tr><td>Views</td><td>{fmt(p.org)}</td><td>{fmt(p.paid)}</td><td>{fmt(p.views)}</td></tr>
            <tr><td>Engagements</td><td>{fmt(r.engO)}</td><td>{fmt(r.engP)}</td><td>{fmt(r.engB)}</td></tr>
            <tr><td>Engagement rate</td><td>{pct(r.erO, 2)}</td><td>{pct(r.erP, 2)}</td><td>{pct(r.erB, 2)}</td></tr>
            <tr><td>Spend</td><td>{rp(p.creator_rp, true)}</td><td>{rp(p.spend_rp, true)}</td><td>{rp(r.spend, true)}</td></tr>
            <tr><td>Cost per view</td><td>{rpUnit(r.cpvO)}</td><td>{rpUnit(r.cpvP)}</td><td>{rpUnit(r.cpvB)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="buying">
        <div>TikTok 6-second views<b>{p.v6s ? fmt(p.v6s) : "–"}</b>{r.cost6s !== null ? `${rpUnit(r.cost6s)} each` : ""}</div>
        <div>Meta ThruPlays<b>{p.thru ? fmt(p.thru) : "–"}</b>{r.costThru !== null ? `${rpUnit(r.costThru)} each` : ""}</div>
      </div>
    </>
  );
}

function RankLi({ o }: { o: NonNullable<Dashboard["top"]>["top"][number] }) {
  return (
    <li>
      <span className="nm">{o.handle}<small>{o.sub}</small></span>
      <span className="v">{fmt(o.org)}</span>
      <span className="p" style={{ color: o.ratio < 0.85 ? "var(--warn)" : "var(--muted)" }}>{pct(o.ratio, 0)}</span>
      <span className={`bar${o.ratio < 0.85 ? " lo" : ""}`} style={{ width: `${Math.min(100, o.ratio * 70)}%` }} />
      <Link href={o.href} aria-label={`Open ${o.code}, ${o.handle}`} />
    </li>
  );
}

function ContentRow({ d }: { d: Dashboard }) {
  const p = d.piece!;
  const vmax = Math.max(1, ...d.readings.map((r) => r.views ?? 0));
  return (
    <section className="grid row rev">
      <article className="card" aria-labelledby="t-trace">
        <div className="card-h"><h2 id="t-trace">Trace of this piece</h2><span className="base">workbook to screen</span></div>
        <ol className="trace">
          {d.trace!.map((t) => (
            <li key={t.title}><i className={t.state} aria-hidden="true" /><div className="t">{t.title}<span className="sr"> ({t.state === "ok" ? "fine" : t.state === "w" ? "needs a look" : "not applicable"})</span></div><div className="d">{t.text}</div></li>
          ))}
        </ol>
        {d.shots.map((s) => (
          <div className="shot" key={s.label}>
            <span>{s.label}, {dayShort(s.date)}</span>
            <span>screenshot {fmt(s.typed)} · fetched {fmt(s.fetched)}</span>
            <b style={{ color: s.typed === null ? "var(--warn)" : undefined }}>{s.typed === null ? "to type" : s.fetched === null ? "no reading" : Math.abs(s.typed - s.fetched) / s.typed <= 0.05 ? "matches" : `${pct(Math.abs(s.typed - s.fetched) / s.typed)} apart`}</b>
          </div>
        ))}
      </article>
      <article className="card" aria-labelledby="t-days">
        <div className="card-h"><h2 id="t-days">Readings by day</h2><span className="base">{d.readings.length ? `${d.readings.length} days` : ""}</span></div>
        {d.readings.length && p.format !== "Story" ? (
          <div className="tablewrap" tabIndex={0} role="region" aria-label="Readings by day, scrolls sideways">
            <table className="data">
              <caption className="sr">Readings of the piece by day</caption>
              <thead><tr><th scope="col">Day</th><th scope="col" className="n">Total views</th><th scope="col" className="n">Paid 1-second</th><th scope="col" className="n">Organic</th><th scope="col" className="n">Engagements</th><th scope="col">Source</th></tr></thead>
              <tbody>
                {d.readings.map((r) => (
                  <tr key={r.date} className={r.views === null ? "flag" : ""}>
                    <td className="who">{dayShort(r.date)}{r.unchecked ? <> <span className="mark">Unchecked</span></> : null}
                      <span className="sub">{r.fetchedAt ? `read ${whenWib(r.fetchedAt)}` : r.source === "Creator screenshot" ? "from the creator's screenshot" : r.error ? `read failed: ${r.error}` : "no reading"}</span></td>
                    <td className="n" data-l="Total views"><span className="cellbar"><span className="v">{fmt(r.views)}</span><span className="track" aria-hidden="true"><span style={{ width: `${((r.views ?? 0) / vmax) * 100}%` }} /></span></span></td>
                    <td className="n" data-l="Paid 1-second">{!r.boosted && (r.paid === null || r.paid === 0) ? <span className="muted">not boosted</span> : r.paid === null ? <span className="muted">{r.paidState === "boosted with no ad" ? "no ad found" : "not yet in"}</span> : fmt(r.paid)}</td>
                    <td className="n" data-l="Organic">{fmt(r.org)}</td>
                    <td className="n" data-l="Engagements">{fmt(r.eng)}</td>
                    <td data-l="Source">{r.views === null ? <span className="chip warn">{r.source || "Not yet in"}</span> : <span className="chip info">{r.source}</span>}{r.paidState === "paid in" ? <> <span className="chip flat">Ad account</span></> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="note"><b>{p.format === "Story" ? "Stories are not read" : "No readings yet"}</b>
            {p.format === "Story" ? "The story counts as posted. Its proof is the screenshot linked in the workbook." : p.date_posted ? "Reads start the morning after the post link is typed." : `The piece is due ${dayLong(String(p.posting_due))}.`}</div>
        )}
      </article>
    </section>
  );
}

