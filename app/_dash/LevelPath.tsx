"use client";
// The six-step level path: one select per level, each option already carrying its address (worked out on the
// server), so choosing a level is a plain page change that can be linked, refreshed and gone back from.
import { useRouter } from "next/navigation";

export type PathStep = {
  key: string; n: number; name: string; value: string; on: boolean; cur: boolean;
  options: { value: string; label: string; href: string }[];
};

export default function LevelPath({ steps }: { steps: PathStep[] }) {
  const router = useRouter();
  return (
    <nav className="path" aria-label="Level">
      {steps.map((s) => (
        <div key={s.key} className={`step${s.on ? " on" : ""}${s.cur ? " cur" : ""}`}>
          <label className="lv" htmlFor={`lv-${s.key}`}><b>{s.n}</b>{s.name}</label>
          <select
            id={`lv-${s.key}`}
            value={s.value}
            onChange={(e) => {
              const o = s.options.find((x) => x.value === e.target.value);
              if (o) router.push(o.href);
            }}
          >
            {s.options.map((o) => <option key={o.value || "all"} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      ))}
    </nav>
  );
}
