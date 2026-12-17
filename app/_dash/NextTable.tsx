"use client";
// The next level down, as demo dashboard v0.1: one row per child with impressions and a bar, pace (or organic views
// against planned at creator and content level), organic share, organic engagement rate against the target, cost per
// view and pieces posted (or the piece's status). Sortable by any column; a click on a row opens that level.
import Link from "next/link";
import { useState } from "react";

export type NextRow = {
  key: string; href: string; name: string; sub: string; flag: boolean;
  views: number | null; pace: number | null; status: "on pace" | "ahead" | "behind" | null;
  share: number | null; shareMin: number | null; er: number | null; erRef: number | null; cpv: number | null;
  posted: string; postedN: number; chip?: { tone: string; text: string };
};

const fmt = (n: number | null) => (n === null ? "–" : Math.round(n).toLocaleString("en-US"));
const pct = (n: number | null, d = 1) => (n === null ? "–" : (n * 100).toFixed(d) + "%");
const rpu = (n: number | null) => (n === null ? "–" : "Rp " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

type Key = "name" | "views" | "pace" | "share" | "er" | "cpv" | "posted";

export default function NextTable({ rows, title, pieceMode, isPieces }: { rows: NextRow[]; title: string; pieceMode: boolean; isPieces: boolean }) {
  const [sortKey, setSortKey] = useState<Key>("views");
  const [dir, setDir] = useState(-1);
  const val = (r: NextRow, k: Key): string | number | null =>
    k === "name" ? r.name : k === "views" ? r.views : k === "pace" ? r.pace : k === "share" ? r.share : k === "er" ? r.er : k === "cpv" ? r.cpv : r.postedN;
  const sorted = [...rows].sort((a, b) => {
    const x = val(a, sortKey), y = val(b, sortKey);
    if (x === null && y === null) return a.name.localeCompare(b.name);
    if (x === null) return 1;
    if (y === null) return -1;
    return (x > y ? 1 : x < y ? -1 : 0) * dir;
  });
  const vmax = Math.max(1, ...rows.map((r) => r.views ?? 0));
  const one = title.endsWith("ies") ? title.slice(0, -3) + "y" : title.slice(0, -1);
  const cols: { k: Key; t: string; n: boolean }[] = [
    { k: "name", t: one, n: false },
    { k: "views", t: pieceMode ? "Total views" : "Impressions", n: true },
    { k: "pace", t: pieceMode ? "Organic vs planned" : "Pace", n: false },
    { k: "share", t: "Organic share", n: true },
    { k: "er", t: "Organic eng. rate", n: true },
    { k: "cpv", t: "Cost per view", n: true },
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
      <div className="phone-sort">
        <label htmlFor="m-sort">Sort by</label>
        <select id="m-sort" value={sortKey} onChange={(e) => { const k = e.target.value as Key; setSortKey(k); setDir(k === "name" ? 1 : -1); }}>
          {cols.filter((c) => !(isPieces && c.k === "posted")).map((c) => <option key={c.k} value={c.k}>{c.t}</option>)}
        </select>
      </div>
      <table className="data">
        <caption className="sr">{title} with impressions, pace, organic share, engagement rate, cost per view and pieces; open a row to go to that level</caption>
        <thead>
          <tr>
            {cols.map((c) => (isPieces && c.k === "posted") ? <th key={c.k} scope="col">{c.t}</th> : (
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
              <td className="n" data-l={pieceMode ? "Total views" : "Impressions"}>
                <span className="cellbar"><span className="v">{fmt(r.views)}</span><span className="track" aria-hidden="true"><span style={{ width: `${((r.views ?? 0) / vmax) * 100}%` }} /></span></span>
              </td>
              <td data-l={pieceMode ? "Organic vs planned" : "Pace"}>{paceChip(r)}</td>
              <td className="n" data-l="Organic share">{r.share === null ? "–" : <span className={`heat ${r.shareMin !== null && r.share < r.shareMin ? "lo" : ""}`}>{pct(r.share)}</span>}</td>
              <td className="n" data-l="Organic eng. rate">{heat(r.er, r.erRef)}</td>
              <td className="n" data-l="Cost per view">{rpu(r.cpv)}</td>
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
