// The fixture version of the paid copier's source (spec part 9.2): the stand-ins for v_paid_source and v_load_log
// from test/fixtures (step 1e-2), as they stand at a given moment. Invented data only (Demo data). Used by
// test/unit/paid-copier.test.ts and test/db/paid-copier.ts; never by the site.
import { CONTENT_CODE, DP_CODE, SETUP_CODE, codeIn, type LoadRun, type PaidSource, type SourceRow } from "../../lib/jobs/paid-copier";
import { fixtureJson } from "./fixture-sources";

export type LoadLogRow = { run_id: string; source: string; started_at: string; finished_at: string; ok: boolean; rows: number };

/** test/fixtures/paid-source.json (with Ian's columns) or paid-source-today.json (today's 15 columns only). */
export const paidRows = (file = "paid-source.json"): SourceRow[] => fixtureJson<{ rows: SourceRow[] }>(file).rows;
export const loadLog = (): LoadLogRow[] => fixtureJson<{ rows: LoadLogRow[] }>("paid-load-log.json").rows;

/**
 * What the two views hold at `now`: "on each morning the copier sees only the rows whose loaded_at is not after the
 * newest successful load" (paid-source.json), and a load is in the log once it has ended (spec O6).
 */
export function paidAt(now: Date, rows: SourceRow[] = paidRows(), loads: LoadLogRow[] = loadLog()) {
  const t = now.getTime();
  return {
    rows: rows.filter((r) => Date.parse(String(r.loaded_at)) <= t).map((r) => structuredClone(r)),
    loads: loads.filter((l) => Date.parse(l.finished_at) <= t),
  };
}

const adKey = (r: SourceRow) => `${r.platform}|${r.account_id}|${r.ad_id}`;

/** The paid source over the fixture rows, with the same first sieve as dbPaidSource. */
export function fixturePaid(now: Date, rows?: SourceRow[], loads?: LoadLogRow[]): PaidSource {
  const v = paidAt(now, rows, loads);
  return {
    async newestLoad(): Promise<LoadRun | null> {
      const ok = v.loads.filter((l) => l.ok).sort((a, b) => Date.parse(b.finished_at) - Date.parse(a.finished_at));
      return ok[0] ? { run_id: ok[0].run_id, finished_at: ok[0].finished_at } : null;
    },
    async adRows(c) {
      const hit = (r: SourceRow) => c.content.includes(codeIn(r.ad_name, CONTENT_CODE) ?? "")
        || c.setup.includes(codeIn(r.campaign_name, SETUP_CODE) ?? "") || c.dp.includes(codeIn(r.campaign_name, DP_CODE) ?? "");
      const ads = new Set(v.rows.filter(hit).map(adKey));
      return v.rows.filter((r) => ads.has(adKey(r)));
    },
    async accountDays(platform, accounts) {
      const out = new Map<string, string>();
      for (const r of v.rows) {
        if (r.platform !== platform || !accounts.includes(r.account_id)) continue;
        if (!out.has(r.account_id) || r.date > out.get(r.account_id)!) out.set(r.account_id, r.date);
      }
      return out;
    },
    async carries(platform, field) {
      return v.rows.some((r) => r.platform === platform && (field === "placement" ? !!r.placement?.trim() : (r.views_1s ?? null) !== null));
    },
  };
}
