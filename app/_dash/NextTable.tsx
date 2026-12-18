"use client";
// The next level down: one row per child with its views and a bar, pace (or organic views against planned at creator
// and content level), engagement rate against the target, cost per view and pieces posted (or the piece's status).
// The lens (step 2j-5) sets the columns: Overall shows total views and the organic and paid split as a bar; Organic,
// Paid and Blended show that lens's views and the organic share. Seven columns at most. Sortable by any column; a
// click on a row opens that level. Also used for the Top creators card.
import Link from "next/link";
import { useState } from "react";

export type Lens = "overall" | "organic" | "paid" | "blended";
export type NextRow = {
  key: string; href: string; name: string; sub: string; flag: boolean;
  views: number | null; org: number | null; paid: number | null; ns: number | null; pace: number | null; status: "on pace" | "ahead" | "behind" | null;
  share: number | null; shareMin: number | null; er: number | null; erRef: number | null; cpv: number | null;
  posted: string; postedN: number; chip?: { tone: string; text: string };
};

const fmt = (n: number | null) => (n === null ? "–" : Math.round(n).toLocaleString("en-US"));
const pct = (n: number | null, d = 1) => (n === null ? "–" : (n * 100).toFixed(d) + "%");
const rpu = (n: number | null) => (n === null ? "–" : "Rp " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

type Key = "name" | "views" | "split" | "pace" | "share" | "er" | "cpv" | "posted";
const VIEWS: Record<Lens, string> = { overall: "Total views", organic: "Organic views", paid: "Paid views", blended: "Views" };
const ER: Record<Lens, string> = { overall: "Organic eng. rate", organic: "Organic eng. rate", paid: "Paid eng. rate", blended: "Blended eng. rate" };
const CPV: Record<Lens, string> = { overall: "Cost per view", organic: "Organic cost per view", paid: "Paid cost per view", blended: "Cost per view" };

export default function NextTable({ rows, title, pieceMode, isPieces, lens = "overall", one: oneName, noSort = false, costs = true }: {
  rows: NextRow[]; title: string; pieceMode: boolean; isPieces: boolean; lens?: Lens; one?: string; noSort?: boolean;
  costs?: boolean; // false on a brand member's screen for a client not set as transparent (step 4c-2)
}) {
  const [sortKey, setSortKey] = useState<Key>("views");
  const [dir, setDir] = useState(-1);
  const val = (r: NextRow, k: Key): string | number | null =>
    k === "name" ? r.name : k === "views" ? r.views : k === "split" ? (r.views ? (r.org ?? 0) / r.views : null) : k === "pace" ? r.pace : k === "share" ? r.share : k === "er" ? r.er : k === "cpv" ? r.cpv : r.postedN;
  const sorted = [...rows].sort((a, b) => {
    const x = val(a, sortKey), y = val(b, sortKey);
    if (x === null && y === null) return a.name.localeCompare(b.name);
    if (x === null) return 1;
    if (y === null) return -1;
    return (x > y ? 1 : x < y ? -1 : 0) * dir;
  });
  const vmax = Math.max(1, ...rows.map((r) => r.views ?? 0));
  const one = oneName ?? (title.endsWith("ies") ? title.slice(0, -3) + "y" : title.slice(0, -1));
  const paceName = pieceMode ? "Organic vs planned" : "Pace";
  const cols: { k: Key; t: string; n: boolean }[] = [
    { k: "name", t: one, n: false },
    { k: "views", t: VIEWS[lens], n: true },
    lens === "overall" ? { k: "split", t: "Organic and paid", n: false } : { k: "share", t: "Organic share", n: true },
    { k: "pace", t: paceName, n: false },
    { k: "er", t: ER[lens], n: true },
    ...(costs ? [{ k: "cpv" as Key, t: CPV[lens], n: true }] : []),
    { k: "posted", t: isPieces ? "Status" : "Pieces posted", n: !isPieces },
  ];
  const setSort = (k: Key) => {
    setDir(sortKey === k ? -dir : k === "name" ? 1 : -1);
    setSortKey(k);
  };
  const paceChip = (r: NextRow) => {
    if (r.pace === null) return <span className="muted">–</span>;
    const cls = r.status === "behind" ? "warn" : r.status === "ahead" ? "up" : "flat";
    if (pieceMode) return <span className={`chip ${cls}`}>{pct(r.pace, 0)} of planned</span>;
    return <span className={`chip ${cls}`}>{r.status === "behind" ? "Behind" : r.status === "ahead" ? "Ahead" : "On pace"} {pct(r.pace, 0)}</span>;
  };
  const heat = (v: number | null, ref: number | null) => {
    if (v === null) return "–";
    if (!ref) return pct(v, 2);
    const x = v / ref, cls = x >= 1.15 ? "hi2" : x >= 1 ? "hi1" : x < 0.85 ? "lo" : "";
    return <span className={`heat ${cls}`}>{pct(v, 2)}</span>;
  };
  return (
    <>
      {noSort ? null : <div className="phone-sort">
        <label htmlFor={`m-sort-${title}`}>Sort by</label>
        <select id={`m-sort-${title}`} value={sortKey} onChange={(e) => { const k = e.target.value as Key; setSortKey(k); setDir(k === "name" ? 1 : -1); }}>
          {cols.filter((c) => !(isPieces && c.k === "posted")).map((c) => <option key={c.k} value={c.k}>{c.t}</option>)}
        </select>
      </div>}
      <table className="data">
        <caption className="sr">{title} with {VIEWS[lens].toLowerCase()}, {lens === "overall" ? "the organic and paid split" : "organic share"}, pace, engagement rate, {costs ? "cost per view " : ""}and pieces; open a row to go to that level</caption>
        <thead>
          <tr>
            {cols.map((c) => (noSort || (isPieces && c.k === "posted")) ? <th key={c.k} scope="col" className={c.n ? "n" : ""}>{c.t}</th> : (
              <th key={c.k} scope="col" className={c.n ? "n" : ""} aria-sort={sortKey === c.k ? (dir > 0 ? "ascending" : "descending") : "none"}>
                <button type="button" className="linkbtn" style={{ color: "inherit", fontWeight: 500 }} onClick={() => setSort(c.k)}>
                  {c.t}{sortKey === c.k ? (dir > 0 ? " ↑" : " ↓") : ""}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.key} className={`click${r.flag ? " flag" : ""}`}>
              <td className="who"><Link className="rowlink" href={r.href}>{r.name}</Link><span className="sub">{r.sub}</span></td>
              <td className="n" data-l={VIEWS[lens]}>
                <span className="cellbar"><span className="v">{fmt(r.views)}</span><span className="track" aria-hidden="true"><span style={{ width: `${((r.views ?? 0) / vmax) * 100}%` }} /></span></span>
              </td>
              {lens === "overall" ? <td data-l="Organic and paid"><Split r={r} /></td>
                : <td className="n" data-l="Organic share">{r.share === null ? "–" : <span className={`heat ${r.shareMin !== null && r.share < r.shareMin ? "lo" : ""}`}>{pct(r.share)}</span>}</td>}
              <td data-l={paceName}>{paceChip(r)}</td>
              <td className="n" data-l={ER[lens]}>{heat(r.er, r.erRef)}</td>
              {costs ? <td className="n" data-l={CPV[lens]}>{rpu(r.cpv)}</td> : null}
              {isPieces
                ? <td data-l="Status">{r.chip ? <span className={`chip ${r.chip.tone}`}>{r.chip.text}</span> : "–"}</td>
                : <td className="n" data-l="Pieces posted">{r.posted}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Organic, paid and not split as one 80 px bar with the figures beside it (Overall lens). */
function Split({ r }: { r: NextRow }) {
  const T = r.views ?? 0;
  if (!T) return <span className="muted">–</span>;
  const w = (v: number | null) => `${((v ?? 0) / T) * 100}%`;
  const said = `organic ${fmt(r.org)}, paid ${fmt(r.paid)}${r.ns ? `, not split ${fmt(r.ns)}` : ""}`;
  return (
    <span className="splitbar">
      <span className="trk" role="img" aria-label={said}>
        <span style={{ width: w(r.org), background: "var(--s1)" }} />
        <span style={{ width: w(r.paid), background: "var(--s2)" }} />
        {r.ns ? <span style={{ width: w(r.ns), background: "var(--context)" }} /> : null}
      </span>
      <small aria-hidden="true">{r.org === null && r.paid === null ? `${compact(r.ns)} not split` : `${compact(r.org)} · ${compact(r.paid)}${r.ns ? ` · ${compact(r.ns)} n/s` : ""}`}</small>
    </span>
  );
}
const compact = (n: number | null) => {
  if (n === null) return "–";
  const a = Math.abs(n);
  return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "M" : a >= 1e3 ? Math.round(n / 1e3) + "K" : String(Math.round(n));
};
