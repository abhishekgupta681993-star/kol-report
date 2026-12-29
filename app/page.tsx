// The dashboard (steps 2j-2 and 2j-5): the six-step level path, Live or All campaigns, a date range and a lens
// (Overall, Organic, Paid, Blended), five tiles at every level, the main chart (views against plan), the organic, paid
// and blended card with the TikTok 6-second and Meta ThruPlay plans, the next-level table, top creators (brand level
// and above), top and weakest pieces, and at content level the trace and the readings by day. Every figure comes from
// f_piece_range and the views (db/migrations/002_views.sql, 003_range.sql); a test campaign carries the "Demo data"
// mark (spec 13.3) and figures of a week not yet checked carry the Unchecked mark (K32). There are no impressions on
// this screen: every figure is views (Abhishek's review, 17 December 2026). Needs attention, the run strip and How it
// works (its own page, /how) come from step 2j-3.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/auth";
import { requireViewer } from "@/lib/auth/current";
import { brandScope } from "@/lib/brand";
import { ALL_NAME, CHAIN, LENSES, LENS_NAME, LEVEL_NAME, hrefFor, loadDashboard, readSelection, type Dashboard, type Figures, type TableRow } from "@/lib/dashboard";
import { compact, dayLong, dayShort, fmt, pct, rangeLabel, rp, rpUnit, whenWib } from "@/lib/format";
import DateRange from "./_dash/DateRange";
import LevelPath, { type PathStep } from "./_dash/LevelPath";
import MainChart from "./_dash/MainChart";
import NextTable, { type NextRow } from "./_dash/NextTable";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Home({ searchParams }: { searchParams: SP }) {
  const me = await requireViewer();
  const sp = await searchParams;
  const sel = readSelection(sp);
  const staff = me.role !== "brand";
  // A brand team member's screens hold only their brands' visible campaigns (the brand wall, guide I5)
  const bs = staff ? null : await brandScope(me.email);
  if (!staff && !bs) redirect("/sign-in?error=switched_off");
  let d: Dashboard | null = null;
  try {
    d = await loadDashboard(sel, undefined, bs ? { brands: bs.brands, transparentClients: bs.transparentClients } : undefined);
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
          {staff ? <Link className="btn sm" href="/how">How it works</Link> : null}
          {me.email}
          {me.role === "admin" ? <><Link className="btn sm" href="/admin/users">Staff access</Link><Link className="btn sm" href="/admin/brands">Brand team</Link></> : null}
          <form action={async () => { "use server"; await signOut({ redirectTo: "/sign-in" }); }}>
            <button className="btn sm" type="submit">Sign out</button>
          </form>
        </span>
      </header>
      {sp.error === "admins_only" ? <p className="err" role="alert">That page is for admins.</p> : null}
      <main>
        {d === null ? <ErrorCard /> : <Screen d={d} staff={staff} />}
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

function Screen({ d, staff }: { d: Dashboard; staff: boolean }) {
  const { sel, level, fig } = d;
  const steps: PathStep[] = CHAIN.map((k, i) => ({
    key: k, n: i + 1, name: LEVEL_NAME[k], value: sel[k], on: !!sel[k], cur: k === level || (!level && i === 0),
    options: [{ value: "", label: ALL_NAME[k], href: hrefFor(sel, { [k]: "" }) },
      ...d.options[k].map((o) => ({ ...o, href: hrefFor(sel, { [k]: o.value }) })),
      ...(sel[k] && !d.options[k].some((o) => o.value === sel[k]) ? [{ value: sel[k], label: sel[k], href: hrefFor(sel, {}) }] : [])],
  }));
  const upKey = level ? CHAIN[CHAIN.indexOf(level)] : null;
  const mark = d.unchecked ? <span className="mark" tabIndex={0} title="Figures from a week KOL operations has not checked yet carry this mark until the Monday check">Unchecked</span> : null;
  const pieceMode = fig?.mode === "creator" || fig?.mode === "piece";
  const ranged = !!(sel.from || sel.to);
  const toLabel = d.rangeEnd ? (ranged ? rangeLabel(sel.from || d.rangeEnd, d.rangeEnd) : `to ${dayShort(d.rangeEnd)}`) : null;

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
      {staff ? <RunStrip d={d} /> : null}
      <div className="lensbar">
        <Suspense fallback={<span className="pill">Whole campaign</span>}>
          <DateRange from={sel.from} to={sel.to} latest={d.asOf} />
        </Suspense>
        {ranged && d.rangeEnd ? (
          <span className="rangenote">
            Figures from {dayLong(sel.from || String(d.campaigns.map((c) => c.start_date).sort()[0]))} to {dayLong(d.rangeEnd)}
            {sel.to && d.asOf && sel.to > d.asOf ? <span className="chip flat" title="The range ends on the latest day with figures">ends {dayShort(d.asOf)}</span> : null}
            {fig && fig.baseMissing.length ? <span className="chip warn" tabIndex={0} title={`No reading on the day before the range for ${fig.baseMissing.join(", ")}: their figures are counted from posting, so they include days before the range.`}>{fig.baseMissing.length} counted from posting</span> : null}
          </span>
        ) : null}
        <span className="grow" />
        <div className="seg" role="group" aria-label="Which views">
          {LENSES.map((l) => <Link key={l} href={hrefFor(sel, { lens: l })} aria-current={sel.lens === l}>{LENS_NAME[l]}</Link>)}
        </div>
      </div>

      {!fig || d.campaigns.length === 0 ? (
        <>
        <section className="card">
          <div className="state on">
            <b>{sel.status === "live" ? "No live campaign in this selection" : "No campaign in this selection"}</b>
            {staff ? "A campaign appears the morning after its workbook is first read." : "Your Netlink contact shares each campaign here once its reporting starts."}
            {sel.status === "live" ? <Link className="btn" href={hrefFor(sel, { status: "all" })}>Show all campaigns</Link> : <Link className="btn" href="/">Back to all clients</Link>}
          </div>
        </section>
        {staff && d.attention.length ? <section style={{ marginTop: 16 }}><Attention d={d} /></section> : null}
        </>
      ) : (
        <>
          <h2 className="sr">Key figures</h2>
          <section className={`grid kpis${d.costs ? "" : " four"}`} aria-label="Key figures">
            <Tiles d={d} fig={fig} mark={mark} toLabel={toLabel} />
          </section>

          <section className="grid row">
            <article className="card" aria-labelledby="t-main">
              <div className="card-h">
                <h2 id="t-main">{d.curve?.label ?? "Views against plan"}</h2>
                <span className="base">{ranged ? `cumulative from ${dayShort(sel.from || d.curve?.dates[0])}` : pieceMode ? "against planned views" : fig.mode === "platform" ? "cumulative, this platform's share of the plan" : `cumulative, plan to ${dayShort(String(d.campaigns.map((c) => c.end_date).sort().at(-1)))}`}</span>
              </div>
              {d.curve ? <MainChart curve={d.curve} /> : null}
            </article>
            <article className="card" aria-labelledby="t-split">
              <div className="card-h"><h2 id="t-split">Organic, paid and blended</h2><span className="base">{toLabel ?? ""}</span></div>
              <Split fig={fig} toLabel={toLabel} costs={d.costs} />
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
                    title={d.next.title} pieceMode={d.next.key === "creator" || d.next.key === "piece"} isPieces={d.next.key === "piece"} lens={sel.lens} costs={d.costs}
                    rows={d.next.rows.map(toRow)}
                  />
                </div>
              ) : (
                <div className="state on"><b>Nothing in this selection</b><Link className="btn" href="/">Back to all clients</Link></div>
              )}
            </section>
          ) : null}

          {d.piece ? <ContentRow d={d} staff={staff} /> : null}

          {d.topCreators ? (
            <section className="card" aria-labelledby="t-creators" style={{ marginBottom: 16 }}>
              <div className="card-h">
                <h2 id="t-creators">Top creators</h2>
                <span className="base">{d.topCreators.length ? `top ${d.topCreators.length} by ${sel.lens === "organic" ? "organic views" : sel.lens === "paid" ? "paid views" : "views"}${ranged && toLabel ? `, ${toLabel}` : ", whole campaign"}` : ""}</span>
              </div>
              {d.topCreators.length ? (
                <div className="tablewrap" tabIndex={0} role="region" aria-label="Top creators, scrolls sideways">
                  <NextTable title="Top creators" one="Creator" pieceMode isPieces={false} lens={sel.lens} costs={d.costs} rows={d.topCreators.map(toRow)} />
                </div>
              ) : (
                <div className="state on"><b>No creator has views in this range</b>Choose a longer range or Whole campaign.</div>
              )}
            </section>
          ) : null}

          {d.top || (staff && d.attention.length) ? (
            <section className="grid row">
              {staff ? <Attention d={d} /> : <span />}
              {d.top ? (
                <article className="card" aria-labelledby="t-top">
                  <div className="card-h"><h2 id="t-top">Top and weakest pieces</h2><span className="base">{ranged ? "organic in range vs planned" : "organic views vs planned"}</span></div>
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
              ) : null}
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

function toRow(r: TableRow): NextRow {
  return {
    key: r.key, href: r.href, name: r.name, sub: r.sub, flag: r.flag,
    views: r.fig.views, org: r.fig.parts.org, paid: r.fig.parts.paid, ns: r.fig.parts.not_split,
    pace: r.fig.pace, status: r.fig.status, share: r.fig.rates.share, shareMin: r.fig.shareMin,
    er: r.fig.er, erRef: r.fig.erTarget, cpv: r.fig.cpv, posted: r.posted, postedN: r.fig.parts.pieces_posted, chip: r.statusChip,
  };
}

const VIEWS_NAME = { overall: "Views", organic: "Organic views", paid: "Paid views", blended: "Views, blended" } as const;
const TARGET_SRC = { overall: "Social plan N8 (views target)", blended: "Social plan N8 (views target)", organic: "the organic views target", paid: "the paid views target" } as const;

function Tiles({ d, fig, mark, toLabel }: { d: Dashboard; fig: Figures; mark: React.ReactNode; toLabel: string | null }) {
  const p = fig.parts, r = fig.rates, lens = fig.lens;
  const ranged = !!(d.sel.from || d.sel.to);
  const to = toLabel ? ` · ${toLabel}` : "";
  const tiles: React.ReactNode[] = [];
  const behind = fig.status === "behind", ahead = fig.status === "ahead";
  if (fig.mode === "creator" || fig.mode === "piece") {
    const done = fig.target && fig.pace !== null ? fig.pace : null;
    const main = lens === "paid" ? p.paid : p.org;
    tiles.push(
      <>
        <div className="card-h"><h2>{lens === "paid" ? "Paid views" : "Organic views"}</h2><Info t={`${lens === "paid" ? "Paid views (plays started) of the ads that carry the piece's content code. Creators and pieces have no paid target." : "Total views from Apify less the paid views (plays started) of the ads that carry the piece's content code. Planned views: Pieces I (pieces) or the KOL grid (creators)."}${ranged ? " In a date range, only pieces posted inside the range are paced against their planned views (rule R7)." : ""}`} /><span className="base">{mark ?? (lens === "paid" ? "No target" : "vs planned")}</span></div>
        <div className="big"><b>{compact(main)}</b>{lens !== "paid" ? <span className="of">{fig.target ? `of ${compact(fig.target)} planned` : ranged ? "nothing posted in range" : "no plan"}</span> : null}{behind ? <span className="chip warn">Under plan</span> : null}</div>
        {lens !== "paid" ? <div className={`tbar${behind ? " behind" : ""}`} role="img" aria-label={`${pct(done)} of planned views`}><span style={{ width: `${Math.min(100, (done ?? 0) * 100)}%` }} /></div> : null}
        <div className="ctx"><span>total {compact(p.views)}{to}</span>{lens !== "paid" ? <b>{pct(done)}</b> : null}</div>
      </>,
    );
  } else {
    const done = fig.target && fig.views !== null ? fig.views / fig.target : null;
    const at = fig.target && fig.plan !== null ? fig.plan / fig.target : null;
    const planWord = ranged ? "range plan" : "plan to date";
    tiles.push(
      <>
        <div className="card-h"><h2>{VIEWS_NAME[lens]}</h2><Info t={`${lens === "organic" ? "Organic views: total views less the paid views (plays started), over pieces whose split is known." : lens === "paid" ? "Paid views (plays started) from the ad accounts, over ads that carry a content code." : "The posts' total views as Apify reads them (TikTok playCount, Instagram videoPlayCount): organic and paid together, each a play started (TikTok counts any play, Instagram any play of 1 millisecond or more)."} Target: ${TARGET_SRC[lens]}${fig.mode === "platform" ? ", shared out to this platform by its planned views (K35)" : ""}. ${ranged ? "In a date range the plan is the target times the share of the campaign's days inside the range, and the bar shows the range's views against the whole target." : "The tick marks where the plan should be on the latest day."}`} /><span className="base">{mark ?? "Target"}</span></div>
        <div className="big"><b>{compact(fig.views)}</b><span className="of">{fig.target ? `of ${compact(fig.target)}` : "no target"}</span>
          {fig.status ? <span className={`chip ${behind ? "warn" : ahead ? "up" : "flat"}`}>{behind ? "Behind plan" : ahead ? "Ahead" : "On pace"}</span> : null}</div>
        <div className={`tbar${behind ? " behind" : ""}`} role="img" aria-label={`${pct(done)} of target; ${planWord} ${pct(at)}`}>
          <span style={{ width: `${Math.min(100, (done ?? 0) * 100)}%` }} />{at !== null && !ranged ? <i style={{ left: `${Math.min(100, at * 100)}%` }} /> : null}
        </div>
        <div className="ctx"><span>{planWord} {compact(fig.plan === null ? null : Math.round(fig.plan))} · pace {pct(fig.pace)}</span>{ranged ? null : <b>{pct(done)}</b>}</div>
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
  const erName = lens === "paid" ? "Paid" : lens === "blended" ? "Blended" : "Organic";
  const erLow = fig.er !== null && fig.erTarget !== null && fig.er < fig.erTarget;
  tiles.push(
    <>
      <div className="card-h"><h2>Engagement rate</h2><Info t={`${lens === "paid" ? "Paid engagements divided by paid views (plays started), over pieces whose paid figures are in." : lens === "blended" ? "Organic plus paid engagements divided by organic plus paid views." : "Organic engagements divided by organic views, over pieces whose engagements count and whose split is known."} TikTok counts likes, comments, shares and saves; Instagram likes and comments.${fig.erTarget !== null ? " Target: Campaign B45 (organic)." : ""}`} /><span className="base">{erName}</span></div>
      <div className="big"><b>{pct(fig.er, 2)}</b>{fig.erTarget !== null ? <span className="of">target {pct(fig.erTarget, 1)}</span> : <span className="of">no target</span>}{erLow ? <span className="chip warn">Below target</span> : null}</div>
      <div className="ctx">{lens === "overall"
        ? <><span>paid {pct(r.erP, 2)}</span><span>blended {pct(r.erB, 2)}</span></>
        : <span>{compact(lens === "paid" ? r.engP : lens === "blended" ? r.engB : r.engO)} {erName.toLowerCase()} engagements</span>}</div>
    </>,
  );
  const dv = fig.cpv !== null && fig.planCpv ? (fig.cpv - fig.planCpv) / fig.planCpv : null;
  if (d.costs) tiles.push(
    <>
      <div className="card-h"><h2>Cost per view</h2><Info t={`${lens === "organic" ? "Creator spend divided by organic views." : lens === "paid" ? "Paid spend divided by paid views (plays started)." : "Creator spend plus paid spend, divided by all views. Each creator fee is spread evenly from the day the piece posts to the campaign's last day."}${fig.planCpv ? " Plan: creator budget plus paid budget, divided by the views target (K36)." : ""}${ranged ? " In a date range each fee counts for its days inside the range; there is no plan to compare with." : ""} Lower is better.`} /><span className="base">Lower is better</span></div>
      <div className="big"><b>{rpUnit(fig.cpv)}</b>{fig.planCpv ? <span className="of">plan {rpUnit(fig.planCpv)}</span> : <span className="of">{lens === "overall" ? "blended" : lens}</span>}
        {dv !== null && dv > 0.1 ? <span className="chip warn">Above plan</span> : null}</div>
      <div className="ctx">{lens === "overall"
        ? <><span>organic {rpUnit(r.cpvO)} · paid {rpUnit(r.cpvP)}</span>{dv === null ? null : <span className={`chip ${dv > 0.02 ? "down" : dv < -0.02 ? "up" : "flat"}`}>{dv >= 0 ? "▲" : "▼"} {Math.abs(dv * 100).toFixed(1)}%</span>}</>
        : <><span>{rp(lens === "organic" ? p.creator_rp : lens === "paid" ? p.spend_rp : r.spend, true)} spent</span>{dv === null ? null : <span className={`chip ${dv > 0.02 ? "down" : dv < -0.02 ? "up" : "flat"}`}>{dv >= 0 ? "▲" : "▼"} {Math.abs(dv * 100).toFixed(1)}% vs plan</span>}</>}</div>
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
        <div className="card-h"><h2>Pieces posted</h2><Info t={`Pieces with a date posted (Pieces X) on or before the ${ranged ? "range's last day" : "latest day"}, of all agreed pieces that are matched and not dropped. Stories count as posted but are never read.`} /><span className="base">Planned</span></div>
        <div className="big"><b>{ranged ? fig.postedInRange : p.pieces_posted}</b><span className="of">{ranged ? "posted in range" : `of ${p.pieces_planned}`}</span></div>
        <div className="tbar" role="img" aria-label={`${p.pieces_posted} of ${p.pieces_planned} posted`}><span style={{ width: `${(share ?? 0) * 100}%` }} /></div>
        <div className="ctx"><span>{ranged ? `${p.pieces_posted} of ${p.pieces_planned} posted by ${d.rangeEnd ? dayShort(d.rangeEnd) : "the end"}` : `${p.pieces_planned - p.pieces_posted} scheduled`}</span><b>{pct(share, 0)}</b></div>
      </>,
    );
  }
  return <>{tiles.map((t, i) => <article className="card" key={i}>{t}</article>)}</>;
}

function Split({ fig, toLabel, costs }: { fig: Figures; toLabel: string | null; costs: boolean }) {
  const p = fig.parts, r = fig.rates, T = p.views ?? 0;
  const so = T && p.org !== null ? p.org / T : null, sp = T && p.paid !== null ? p.paid / T : null, sn = T && p.not_split ? p.not_split / T : 0;
  if (!T) return <div className="note"><b>No figures yet</b>The split appears once a piece has a reading{toLabel ? " in this range" : ""}.</div>;
  const showTiktok = fig.mode !== "piece" || p.v6s !== null || fig.plan6s !== null;
  const d6 = fig.plan6s && p.v6s !== null ? p.v6s / fig.plan6s : null;
  const dThru = fig.planThru && p.thru !== null ? p.thru / fig.planThru : null;
  return (
    <>
      <div className="big"><b>{compact(T)}</b><span className="of">views{toLabel ? ` ${toLabel}` : ""}</span></div>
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
            {costs ? <tr><td>Spend</td><td>{rp(p.creator_rp, true)}</td><td>{rp(p.spend_rp, true)}</td><td>{rp(r.spend, true)}</td></tr> : null}
            {costs ? <tr><td>Cost per view</td><td>{rpUnit(r.cpvO)}</td><td>{rpUnit(r.cpvP)}</td><td>{rpUnit(r.cpvB)}</td></tr> : null}
          </tbody>
        </table>
      </div>
      <div className="buying">
        {showTiktok ? (
          <div>
            TikTok 6-second views <Info t="Paid 6-second focused views from the TikTok ad account. Plan: the campaign's TikTok 6-second target (Social plan N11), or at platform level its paid lines' planned 6-second views, spread over the campaign's days." />
            <b>{p.v6s ? fmt(p.v6s) : "–"}{fig.target6s ? <span className="of"> of {compact(fig.target6s)}</span> : null}</b>
            {fig.plan6s ? <span className={`tbar${d6 !== null && d6 < 0.9 ? " behind" : ""}`} role="img" aria-label={`${pct(d6, 0)} of the 6-second plan ${toLabel ?? ""}`}><span style={{ width: `${Math.min(100, (d6 ?? 0) * 100)}%` }} /></span> : null}
            <span className="plan">{fig.plan6s ? `${!toLabel || toLabel.startsWith("to ") ? "plan to date" : "range plan"} ${compact(Math.round(fig.plan6s))} · ${pct(d6, 0)} of plan` : "no 6-second plan in the workbook"}</span>
            {r.cost6s !== null ? <span className="plan">{rpUnit(r.cost6s)} each</span> : null}
          </div>
        ) : null}
        <div>
          Meta ThruPlays <Info t="ThruPlays from the Meta ad account. Plan: the campaign's planned ThruPlays (Social plan AA62, workbook version 0.8), or at platform level its paid lines' planned ThruPlays, spread over the campaign's days. A workbook of version 0.6 or 0.7 has no ThruPlay plan." />
          <b>{p.thru ? fmt(p.thru) : "–"}{fig.targetThru ? <span className="of"> of {compact(fig.targetThru)}</span> : null}</b>
          {fig.planThru ? <span className={`tbar${dThru !== null && dThru < 0.9 ? " behind" : ""}`} role="img" aria-label={`${pct(dThru, 0)} of the ThruPlay plan ${toLabel ?? ""}`}><span style={{ width: `${Math.min(100, (dThru ?? 0) * 100)}%` }} /></span> : null}
          <span className="plan">{fig.planThru ? `${!toLabel || toLabel.startsWith("to ") ? "plan to date" : "range plan"} ${compact(Math.round(fig.planThru))} · ${pct(dThru, 0)} of plan` : "no ThruPlay plan in this workbook (added in version 0.8)"}</span>
          {r.costThru !== null ? <span className="plan">{rpUnit(r.costThru)} each</span> : null}
        </div>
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

function ContentRow({ d, staff }: { d: Dashboard; staff: boolean }) {
  const p = d.piece!;
  const vmax = Math.max(1, ...d.readings.map((r) => r.views ?? 0));
  return (
    <section className={staff ? "grid row rev" : "grid"}>
      {staff ? <article className="card" aria-labelledby="t-trace">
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
      </article> : null}
      <article className="card" aria-labelledby="t-days">
        <div className="card-h"><h2 id="t-days">Readings by day</h2><span className="base">{d.readings.length ? `${d.readings.length} days` : ""}</span></div>
        {d.previews.map((v, i) => (
          <div className="shot preview" key={`${v.link}|${i}`}>
            <span>Ad preview</span>
            <span>{v.adGroup ?? "Ad group not named"}{v.setUpOn ? ` · set up ${dayShort(v.setUpOn)}` : ""}</span>
            <b><a href={v.link} target="_blank" rel="noopener noreferrer">Open the ad preview<span className="sr"> (opens in a new tab)</span></a></b>
          </div>
        ))}
        {d.readings.length && p.format !== "Story" ? (
          <div className="tablewrap" tabIndex={0} role="region" aria-label="Readings by day, scrolls sideways">
            <table className="data">
              <caption className="sr">Readings of the piece by day</caption>
              <thead><tr><th scope="col">Day</th><th scope="col" className="n">Total views</th><th scope="col" className="n">Paid views</th><th scope="col" className="n">Organic</th><th scope="col" className="n">Engagements</th><th scope="col">Source</th></tr></thead>
              <tbody>
                {d.readings.map((r) => (
                  <tr key={r.date} className={r.views === null ? "flag" : ""}>
                    <td className="who">{dayShort(r.date)}{r.unchecked ? <> <span className="mark">Unchecked</span></> : null}
                      <span className="sub">{r.fetchedAt ? `read ${whenWib(r.fetchedAt)}` : r.source === "Creator screenshot" ? "from the creator's screenshot" : r.error ? `read failed: ${r.error}` : "no reading"}</span></td>
                    <td className="n" data-l="Total views"><span className="cellbar"><span className="v">{fmt(r.views)}</span><span className="track" aria-hidden="true"><span style={{ width: `${((r.views ?? 0) / vmax) * 100}%` }} /></span></span></td>
                    <td className="n" data-l="Paid views">{!r.boosted && (r.paid === null || r.paid === 0) ? <span className="muted">not boosted</span> : r.paid === null ? <span className="muted">{r.paidState === "boosted with no ad" ? "no ad found" : "not yet in"}</span> : fmt(r.paid)}</td>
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


function RunStrip({ d }: { d: Dashboard }) {
  const bad = d.strip.filter((x) => !x.ok).length;
  return (
    <nav className="run" aria-label={`This morning's run: ${bad ? `${bad} of ${d.strip.length} steps not in yet` : "every step in"}`}>
      {d.strip.map((x) => (
        <div className="r" key={x.name} title={x.tip}>
          <i className={x.ok ? "" : "w"} aria-hidden="true" />
          <b>{x.name}</b>{x.when ? <span>{x.when}</span> : null}<small>{x.text}</small>
          <span className="sr">{x.ok ? " (in)" : " (not in yet)"}</span>
        </div>
      ))}
      <div className="r go"><Link className="linkbtn" href="/how">How it works</Link></div>
    </nav>
  );
}

function Attention({ d }: { d: Dashboard }) {
  const fix = d.attention.filter((a) => !a.know).length, know = d.attention.length - fix;
  return (
    <article className="card" aria-labelledby="t-attn">
      <div className="card-h"><h2 id="t-attn">Needs attention</h2><span className="base">{d.attention.length ? `${fix} to fix · ${know} to know` : ""}</span></div>
      {d.attention.length ? (
        <div className="scrolly" tabIndex={0} role="region" aria-label="Needs attention, scrolls">
          <ul className="attn">
            {d.attention.map((a) => (
              <li key={a.id} className={a.urgent ? "urgent" : ""}>
                <i className={a.know ? "inf" : a.urgent ? "urg" : ""} aria-hidden="true" />
                <span>{a.urgent ? <b className="chip warn">Urgent</b> : null} {a.title}<small>{a.sub} · <em>{a.who}</em>: {a.todo}</small></span>
                {a.href ? <Link className="btn sm" href={a.href}>{a.href === "/how" ? "Load log" : "Open"}</Link> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="note"><b>Nothing needs attention</b>Every code, link, reading and ad in this selection is in order.</div>
      )}
    </article>
  );
}
