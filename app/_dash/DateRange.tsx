"use client";
// The date range (step 2j-5, Abhishek's review of 17 December 2026): one pill showing the active range; its menu holds
// presets counted back from the latest day with figures, and "Custom range" swaps the menu for a one-month calendar,
// Monday first, six fixed rows, click the first day then the last, Apply. The range goes into the address (?from=&to=)
// and every other choice (level path, Live or All campaigns, lens) stays as it is. Design kit: components.md,
// "Date range picker"; never a native date input.
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { rangeLabel } from "@/lib/format";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = MONTHS.map((m) => m.slice(0, 3));
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parts = (s: string) => [+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)] as const;
const add = (s: string, n: number) => {
  const [y, m, d] = parts(s);
  const t = new Date(Date.UTC(y, m, d + n));
  return iso(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
};
const days = (a: string, b: string) => {
  const u = (s: string) => { const [y, m, d] = parts(s); return Date.UTC(y, m, d) / 864e5; };
  return u(b) - u(a) + 1;
};
const label = (s: string, year = true) => { const [y, m, d] = parts(s); return `${d} ${SHORT[m]}${year ? ` ${y}` : ""}`; };

type Preset = { id: string; name: string; from: string; to: string };

function presets(latest: string): Preset[][] {
  const [y, m] = parts(latest);
  const first = iso(y, m, 1);
  const lastMonthEnd = add(first, -1);
  const [ly, lm] = parts(lastMonthEnd);
  const threeBack = (() => { const t = new Date(Date.UTC(y, m - 2, 1)); return iso(t.getUTCFullYear(), t.getUTCMonth(), 1); })();
  return [
    [{ id: "all", name: "Whole campaign", from: "", to: "" }],
    [
      { id: "1", name: "Latest day", from: latest, to: latest },
      { id: "7", name: "Last 7 days", from: add(latest, -6), to: latest },
      { id: "30", name: "Last 30 days", from: add(latest, -29), to: latest },
    ],
    [
      { id: "tm", name: "This month", from: first, to: latest },
      { id: "lm", name: "Last month", from: iso(ly, lm, 1), to: lastMonthEnd },
      { id: "3m", name: "Last 3 months", from: threeBack, to: latest },
    ],
  ];
}

export default function DateRange({ from, to, latest }: { from: string; to: string; latest: string | null }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [cal, setCal] = useState(false);
  const [a, setA] = useState(from);
  const [b, setB] = useState(to);
  const [hover, setHover] = useState("");
  const end = latest ?? new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // today in Jakarta (WIB)
  const [view, setView] = useState(() => { const [y, m] = parts(to || from || end); return { y, m }; });
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const groups = presets(end);
  const active = groups.flat().find((p) => p.from === from && p.to === to);
  const text = active ? active.name : from || to ? rangeLabel(from || to, to || end) : "Whole campaign";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); trigger.current?.focus(); } };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  function close() { setOpen(false); setCal(false); setHover(""); }
  function go(f: string, t: string) {
    const q = new URLSearchParams(sp.toString());
    if (f) q.set("from", f); else q.delete("from");
    if (t) q.set("to", t); else q.delete("to");
    const s = q.toString();
    close();
    router.push(s ? `/?${s}` : "/");
  }
  function openCal() {
    setA(from); setB(to);
    const [y, m] = parts(to || from || end);
    setView({ y, m });
    setCal(true);
  }
  function pick(d: string) {
    if (!a || b) { setA(d); setB(""); return; }
    if (d < a) { setA(d); return; }
    setB(d);
  }

  // six fixed rows, Monday first
  const firstDay = new Date(Date.UTC(view.y, view.m, 1)).getUTCDay();
  const lead = (firstDay + 6) % 7;
  const start = add(iso(view.y, view.m, 1), -lead);
  const cells = Array.from({ length: 42 }, (_, i) => add(start, i));
  const lo = a, hi = b || (a && hover && hover > a ? hover : "");
  const step = (n: number) => setView(({ y, m }) => { const t = new Date(Date.UTC(y, m + n, 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() }; });

  return (
    <div className="range" ref={box}>
      <button ref={trigger} type="button" className="pill range-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" stroke="currentColor" strokeWidth="1.4" /></svg>
        <span><span className="sr">Date range: </span>{text}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </button>
      {open ? (
        <div className="range-pop" role="dialog" aria-label={cal ? "Choose a custom range" : "Choose a date range"}>
          {!cal ? (
            <>
              <div className="range-h">Figures to {label(end)}</div>
              {groups.map((g, i) => (
                <ul key={i} className="range-menu">
                  {g.map((p) => (
                    <li key={p.id}>
                      <button type="button" aria-current={active?.id === p.id} onClick={() => go(p.from, p.to)}>
                        <span>{p.name}</span>
                        {p.from ? <small>{rangeLabel(p.from, p.to)}</small> : null}
                        {active?.id === p.id ? <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.5l2.5 2.5L11 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
              <ul className="range-menu">
                <li><button type="button" aria-current={!active && !!(from || to)} onClick={openCal}><span>Custom range…</span>{!active && (from || to) ? <small>{text}</small> : null}</button></li>
              </ul>
            </>
          ) : (
            <div className="cal">
              <div className="cal-top">
                <button type="button" className="linkbtn" onClick={() => setCal(false)}>‹ Ranges</button>
                <span className="cal-nav">
                  <button type="button" className="iconbtn" aria-label="Previous month" onClick={() => step(-1)}>‹</button>
                  <b aria-live="polite">{MONTHS[view.m]} {view.y}</b>
                  <button type="button" className="iconbtn" aria-label="Next month" disabled={iso(view.y, view.m, 1) >= end.slice(0, 8) + "01"} onClick={() => step(1)}>›</button>
                </span>
              </div>
              <div className="cal-grid" role="grid" aria-label={`${MONTHS[view.m]} ${view.y}`} onMouseLeave={() => setHover("")}>
                {["M", "T", "W", "T", "F", "S", "S"].map((w, i) => <span key={i} className="wd" aria-hidden="true">{w}</span>)}
                {cells.map((d) => {
                  const out = +d.slice(5, 7) - 1 !== view.m;
                  const off = d > end;
                  const isA = d === lo, isB = d === hi;
                  const inBand = lo && hi && d > lo && d < hi;
                  const cls = ["day", out ? "out" : "", isA || isB ? "end" : "", inBand ? "band" : "", isA && hi ? "a" : "", isB ? "b" : "", d === end ? "today" : ""].filter(Boolean).join(" ");
                  return (
                    <button key={d} type="button" className={cls} disabled={off} aria-pressed={isA || isB}
                      aria-label={`${label(d)}${d === end ? ", latest day with figures" : ""}`}
                      onMouseEnter={() => setHover(d)} onClick={() => pick(d)}>
                      {+d.slice(8, 10)}
                    </button>
                  );
                })}
              </div>
              <div className="cal-foot">
                <span>{a ? `${rangeLabel(a, b || a)}${b ? ` · ${days(a, b)} days` : " · choose the last day"}` : "Choose the first day"}</span>
                <button type="button" className="btn accent sm" disabled={!a || !b} onClick={() => go(a, b)}>Apply</button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
