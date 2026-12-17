"use client";
// The main chart, as demo dashboard v0.1: organic, paid and not split views stacked as bands, the total as a line
// (solid to the day the paid figures are complete, dashed after), the plan as a dashed grey line, a marker on the
// latest day, labels at the right end, and values on hover or with the arrow keys. Drawn to the card's width.
// The lens (step 2j-5): Organic or Paid draws that band alone with its own line; Overall and Blended draw all bands.
import { useEffect, useRef, useState } from "react";
import type { Curve } from "@/lib/dashboard";

const MS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ML = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dl = (d: string) => `${+d.slice(8, 10)} ${MS[+d.slice(5, 7) - 1]}`;
const dfull = (d: string) => `${+d.slice(8, 10)} ${ML[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const fmt = (n: number | null) => (n === null ? "–" : Math.round(n).toLocaleString("en-US"));
function compact(n: number) {
  const t = (x: number, u: string) => (Math.floor(x * 10) / 10).toFixed(1).replace(/\.0$/, "") + u;
  if (n >= 1e9) return t(n / 1e9, "B");
  if (n >= 1e6) return t(n / 1e6, "M");
  if (n >= 1e3) return t(n / 1e3, "K");
  return String(Math.round(n));
}
function niceStep(max: number, n: number) {
  const raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

export default function MainChart({ curve }: { curve: Curve }) {
  const host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [idx, setIdx] = useState<number | null>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { dates, plan, org, paid, ns, solidTo, asOf, lens } = curve;
  const total = lens === "organic" ? curve.total.map((v, i) => (v === null ? null : org[i])) : lens === "paid" ? curve.total.map((v, i) => (v === null ? null : paid[i])) : curve.total;
  const lineName = lens === "organic" ? "Organic views" : lens === "paid" ? "Paid views" : "Total views";
  const has = total.some((v) => v !== null && v > 0);
  const W = size.w, H = size.h, phone = W < 520;
  const pieceMode = curve.mode === "creator" || curve.mode === "piece";

  let body: React.ReactNode = null;
  if (!has) {
    body = <div className="note"><b>No views to show</b>Nothing in this selection has been read yet.</div>;
  } else if (W >= 120 && H >= 80) {
    const m = { l: 52, r: phone ? 12 : 110, t: phone ? 26 : 12, b: 24 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const top = Math.max(1, ...plan, ...(total.filter((v) => v !== null) as number[]));
    const stp = niceStep(top, phone ? 3 : 4), nt = Math.ceil(top / stp), max = stp * nt;
    const n = dates.length;
    const x = (i: number) => m.l + (n > 1 ? (i / (n - 1)) * iw : iw / 2);
    const y = (v: number) => m.t + ih - (v / max) * ih;
    const read = dates.map((_, i) => i).filter((i) => total[i] !== null);
    const band = (lo: (i: number) => number, hi: (i: number) => number) =>
      "M" + read.map((i) => `${x(i)},${y(hi(i))}`).join("L") + "L" + [...read].reverse().map((i) => `${x(i)},${y(lo(i))}`).join("L") + "Z";
    const o = (i: number) => org[i] ?? 0, op = (i: number) => o(i) + (paid[i] ?? 0), on = (i: number) => op(i) + (ns[i] ?? 0);
    const solid = read.filter((i) => !solidTo || dates[i] <= solidTo);
    const dashed = read.filter((i) => solidTo && dates[i] >= solidTo);
    const line = (ix: number[]) => "M" + ix.map((i) => `${x(i)},${y(total[i]!)}`).join("L");
    const step = Math.max(1, Math.ceil(n / (phone ? 4 : 8)));
    const lastT = read.at(-1);
    const lastPlan = plan[n - 1];
    const yPlanLbl = y(lastPlan) + 4;
    const yTotLbl = lastT !== undefined ? (Math.abs(y(total[lastT]!) - yPlanLbl) < 34 ? yPlanLbl + 34 : y(total[lastT]!) + 4) : 0;
    const iAsOf = asOf ? dates.indexOf(asOf) : -1;
    const cur = idx ?? (iAsOf >= 0 ? iAsOf : n - 1);
    const pick = (clientX: number, rect: DOMRect) => {
      const px = ((clientX - rect.left) * W) / rect.width;
      setIdx(Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / iw) * (n - 1)))));
    };
    const tipRows: [string, string, string][] = idx === null ? [] : [
      ["var(--context)", pieceMode ? "Planned" : "Plan", fmt(plan[idx])],
      ...(curve.total[idx] === null ? [] : lens === "organic" ? [["var(--s1)", "Organic", fmt(org[idx])] as [string, string, string]]
        : lens === "paid" ? [["var(--s2)", "Paid", fmt(paid[idx])] as [string, string, string]] : [
        ["var(--s1)", "Total views", fmt(curve.total[idx])] as [string, string, string],
        ["var(--s1)", "Organic", fmt(org[idx])] as [string, string, string],
        ["var(--s2)", "Paid", fmt(paid[idx])] as [string, string, string],
        ...(ns[idx] ? [["var(--context)", "Not split", fmt(ns[idx])] as [string, string, string]] : []),
      ]),
    ];
    body = (
      <>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${curve.label}: line and bands by day`}>
          {Array.from({ length: nt + 1 }, (_, i) => (
            <g key={i}>
              <line x1={m.l} x2={m.l + iw} y1={y(stp * i)} y2={y(stp * i)} className="grid-l" />
              <text x={m.l - 8} y={y(stp * i) + 4} textAnchor="end" className="axis">{compact(stp * i)}</text>
            </g>
          ))}
          {dates.map((d, i) => {
            const last = i === n - 1;
            if (!((i % step === 0 && x(n - 1) - x(i) >= 56) || last)) return null;
            return <text key={d} x={x(i)} y={H - 4} textAnchor={i === 0 ? "start" : last ? "end" : "middle"} className="axis">{dl(d)}</text>;
          })}
          {read.length > 0 && lens === "organic" && <path d={band(() => 0, o)} style={{ fill: "var(--s1)", fillOpacity: 0.28 }} />}
          {read.length > 0 && lens === "paid" && <path d={band(() => 0, (i) => paid[i] ?? 0)} style={{ fill: "var(--s2)", fillOpacity: 0.32 }} />}
          {read.length > 0 && lens !== "organic" && lens !== "paid" && (
            <>
              <path d={band(() => 0, o)} style={{ fill: "var(--s1)", fillOpacity: 0.28 }} />
              <path d={band(o, op)} style={{ fill: "var(--s2)", fillOpacity: 0.32 }} />
              {ns.some((v) => v) && <path d={band(op, on)} style={{ fill: "var(--context)", fillOpacity: 0.35 }} />}
            </>
          )}
          {solid.length > 0 && <path d={line(solid)} fill="none" style={{ stroke: lens === "paid" ? "var(--s2)" : "var(--s1)" }} strokeWidth={2} strokeLinejoin="round" />}
          {dashed.length > 1 && <path d={line(dashed)} fill="none" style={{ stroke: lens === "paid" ? "var(--s2)" : "var(--s1)" }} strokeWidth={2} strokeDasharray="4 4" />}
          <path d={"M" + dates.map((_, i) => `${x(i)},${y(plan[i])}`).join("L")} fill="none" style={{ stroke: "var(--context)" }} strokeWidth={2} strokeDasharray="6 5" />
          {iAsOf >= 0 && <line x1={x(iAsOf)} x2={x(iAsOf)} y1={m.t} y2={m.t + ih} style={{ stroke: "var(--line-strong)" }} strokeWidth={1} />}
          {!phone && (
            <>
              <text x={m.l + iw + 8} y={Math.min(yPlanLbl, lastT !== undefined ? y(total[lastT]!) - 30 : yPlanLbl)} className="lbl" style={{ fill: "var(--muted)" }}>{pieceMode ? "Planned" : "Plan"}</text>
              <text x={m.l + iw + 8} y={Math.min(yPlanLbl, lastT !== undefined ? y(total[lastT]!) - 30 : yPlanLbl) + 14} className="axis">{compact(lastPlan)}</text>
              {lastT !== undefined && (
                <>
                  <text x={m.l + iw + 8} y={Math.min(yTotLbl, m.t + ih - 10)} className="lbl" style={{ fill: lens === "paid" ? "var(--s2)" : "var(--s1)" }}>{lineName}</text>
                  <text x={m.l + iw + 8} y={Math.min(yTotLbl, m.t + ih - 10) + 14} className="axis">{compact(total[lastT]!)}</text>
                </>
              )}
            </>
          )}
          {phone && (
            <g>
              {[...(lens !== "paid" ? [["Organic", "var(--s1)"]] : []), ...(lens !== "organic" ? [["Paid", "var(--s2)"]] : []), [pieceMode ? "Planned" : "Plan", "var(--context)"]].reduce<{ x: number; els: React.ReactNode[] }>((acc, [t, c]) => {
                acc.els.push(<rect key={`r${t}`} x={acc.x} y={2} width={10} height={10} rx={3} style={{ fill: c }} />, <text key={`t${t}`} x={acc.x + 14} y={11} className="axis">{t}</text>);
                acc.x += 14 + t.length * 6.5 + 14;
                return acc;
              }, { x: m.l, els: [] }).els}
            </g>
          )}
          {idx !== null && <line x1={x(cur)} x2={x(cur)} y1={m.t} y2={m.t + ih} style={{ stroke: "var(--muted)" }} strokeWidth={1} opacity={0.5} />}
          <rect
            x={m.l} y={m.t} width={iw} height={ih} fill="transparent" tabIndex={0} role="group"
            aria-label={`${curve.label}. Use the arrow keys to read the values by day.`}
            onMouseMove={(e) => pick(e.clientX, (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect())}
            onMouseLeave={() => setIdx(null)}
            onBlur={() => setIdx(null)}
            onFocus={() => setIdx(cur)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") { setIdx(Math.max(0, cur - 1)); e.preventDefault(); }
              if (e.key === "ArrowRight") { setIdx(Math.min(n - 1, cur + 1)); e.preventDefault(); }
            }}
          />
        </svg>
        {idx !== null && (
          <div className="tip on" style={{ left: Math.min(Math.max(0, x(cur) + 12), Math.max(0, W - 220)), top: m.t + 8 }} role="status">
            <div className="h">{dfull(dates[idx])}</div>
            {tipRows.map(([c, t, v]) => (
              <div className="r" key={t}><i style={{ background: c }} />{t}<b>{v}</b></div>
            ))}
            {total[idx] === null && dates[idx] <= (asOf ?? "") && <div className="h" style={{ marginTop: 4 }}>No reading this day</div>}
          </div>
        )}
      </>
    );
  }
  return <div className="chart" ref={host}>{body}</div>;
}
