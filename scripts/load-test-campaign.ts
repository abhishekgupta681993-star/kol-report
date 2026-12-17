// npm run load-test-campaign: loads the invented test campaign into the test copy (spec part 13). Refuses unless
// APP_ENV is test. Started on the VPS by scripts/vps/load-test-campaign.sh (step 1f-2, guide F6).
import { assertSchema, connect } from "../lib/db";
import { loadTestCampaign, readSeed, SEED_TABLES } from "../lib/test-campaign";

async function main() {
  const appEnv = (process.env.APP_ENV ?? "").trim();
  if (appEnv !== "test") throw new Error(`Refused: APP_ENV is "${appEnv || "not set"}"; the test campaign loads only where APP_ENV is test. Nothing was changed.`);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first.");
  const sql = connect(url, { max: 1, prepare: false });
  try {
    await assertSchema(sql);
    const seed = readSeed();
    const { counts } = await loadTestCampaign(sql, seed, appEnv);
    console.log(`Test campaign ${seed.campaign} loaded (Demo data). Rows:`);
    for (const t of SEED_TABLES) console.log(`  ${t.padEnd(15)} ${String(counts[t]).padStart(4)}  (seed ${seed.row_counts[t]})`);
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
