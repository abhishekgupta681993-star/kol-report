// The load command of spec part 13: puts the invented test campaign (test/seed/test-campaign.json) into the test
// copy only. Steps L1 to L6 of part 13.2. Running it twice leaves the same rows (G10).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type postgres from "postgres";
import { tryJobLock } from "./db";

type Row = Record<string, unknown>;
export type Seed = { campaign: string; tables: Record<string, Row[]>; row_counts: Record<string, number> };

/** The order of spec 13.1, which is also the insert order (L4). */
export const SEED_TABLES = [
  "campaigns", "creators", "paid_lines", "paid_line_codes", "pieces", "post_readings", "paid_ad_daily", "unmatched_ads",
  "piece_daily", "campaign_daily", "issues",
] as const;

const JSON_COLUMNS: Record<string, string[]> = { post_readings: ["raw"] };
const TEST_MARK = ["campaigns", "issues", "unmatched_ads"];

export function readSeed(path = join(process.cwd(), "test", "seed", "test-campaign.json")): Seed {
  return JSON.parse(readFileSync(path, "utf8")) as Seed;
}

export type LoadResult = { counts: Record<string, number> };

/** L1 to L6 inside one transaction; throws (and rolls back) on any refusal or count that differs. */
export async function loadTestCampaign(sql: postgres.Sql, seed: Seed, appEnv: string): Promise<LoadResult> {
  // L1
  if (appEnv !== "test") throw new Error(`Refused: APP_ENV is "${appEnv || "not set"}"; the test campaign loads only where APP_ENV is test.`);
  const mp = seed.campaign;
  const started = new Date();
  return sql.begin(async (tx) => {
    const real = await tx`select 1 from campaigns where mp_code = ${mp} and is_test_data = false`;
    if (real.length) throw new Error(`Refused: a real campaign ${mp} exists here (is_test_data false). Nothing was changed.`);
    // L2
    if (!(await tryJobLock(tx, "load_test_campaign"))) throw new Error("Refused: another load is running.");
    // L3: delete the earlier load
    const T = seed.tables;
    const codes = T.pieces.map((p) => p.content_code as string);
    const ads = [...T.paid_ad_daily, ...T.unmatched_ads].map((r) => `${r.platform}|${r.account_id}|${r.ad_id}`);
    for (const t of ["campaigns", "creators", "paid_lines", "paid_line_codes", "pieces", "piece_daily", "campaign_daily", "issues"]) {
      await tx`delete from ${tx(t)} where mp_code = ${mp}`;
    }
    await tx`delete from post_readings where content_code = any(${codes})`;
    for (const t of ["paid_ad_daily", "unmatched_ads"]) {
      await tx`delete from ${tx(t)} where platform || '|' || account_id || '|' || ad_id = any(${ads})`;
    }
    // L4: insert table by table
    for (const t of SEED_TABLES) {
      const rows = T[t].map((r) => {
        const out: Row = { ...r };
        for (const c of JSON_COLUMNS[t] ?? []) out[c] = tx.json(r[c] as postgres.JSONValue);
        if (TEST_MARK.includes(t)) out.is_test_data = true;
        return out;
      });
      if (rows.length) await tx`insert into ${tx(t)} ${tx(rows as Row[])}`;
    }
    // L5: count and compare
    const counts: Record<string, number> = {};
    for (const t of SEED_TABLES) {
      const [{ n }] =
        t === "post_readings"
          ? await tx`select count(*)::int as n from post_readings where content_code = any(${codes})`
          : t === "paid_ad_daily" || t === "unmatched_ads"
            ? await tx`select count(*)::int as n from ${tx(t)} where platform || '|' || account_id || '|' || ad_id = any(${ads})`
            : await tx`select count(*)::int as n from ${tx(t)} where mp_code = ${mp}`;
      counts[t] = n as number;
    }
    const wrong = SEED_TABLES.filter((t) => counts[t] !== seed.row_counts[t]);
    if (wrong.length) {
      throw new Error(`Rolled back: counts differ from the seed for ${wrong.map((t) => `${t} ${counts[t]} (seed ${seed.row_counts[t]})`).join(", ")}.`);
    }
    // L6
    const detail = SEED_TABLES.map((t) => `${t} ${counts[t]}`).join(", ");
    await tx`insert into job_runs (job, trigger, started_at, finished_at, result, detail)
             values ('load_test_campaign', 'refresh', ${started}, now(), 'ok', ${`${mp}: ${detail}`})`;
    return { counts };
  });
}
