// Part of npm run test:db (step 2j-7, K39): the Meta ThruPlay plan against achieved on the loaded test campaign
// (Demo data). The test campaign is a v0.7 workbook, so it has no plan; for the check it is given the plan of its
// v0.8 copy (test/KNOWN-TOTALS.md section 8: AA62 325,000; paid lines 2 and 4 planned 250,000 and 75,000), the
// screens' figures are read, and every value is put back. Prints one "name|value" line per check; run.sh compares.
import { db } from "../../lib/db";
import { loadDashboard, readSelection } from "../../lib/dashboard";

const sql = db();
const out = (k: string, v: unknown) => console.log(`${k}|${v}`);
const C = { client: "Demo Client", brand: "Demo Biscuit", mp: "MP-2701-901" };
const card = async (sp: Record<string, string>) => {
  const d = await loadDashboard(readSelection({ status: "all", ...sp }), sql);
  const f = d.fig!;
  const thru = f.parts.thru;
  return [thru ?? "-", f.targetThru ?? "-", f.planThru === null ? "-" : Math.round(f.planThru),
    f.planThru && thru !== null ? (thru / f.planThru * 100).toFixed(1) : "-"].join(",");
};

async function main() {
  out("no plan on the v0.7 test campaign", await card(C));
  try {
    await sql`update campaigns set thruplay_plan = 325000 where mp_code = 'MP-2701-901'`;
    await sql`update paid_lines set planned_thruplays = case line_no when 2 then 250000 when 4 then 75000 end
              where mp_code = 'MP-2701-901' and line_no in (2, 4)`;
    out("campaign, to 14 January", await card(C));
    out("campaign, 13 to 14 January", await card({ ...C, from: "2027-01-13", to: "2027-01-14" }));
    out("Instagram, to 14 January", await card({ ...C, platform: "instagram" }));
    out("TikTok, to 14 January", await card({ ...C, platform: "tiktok" }));
    out("creator level", await card({ ...C, platform: "instagram", creator: "ig_charlie | instagram" }));
  } finally {
    await sql`update campaigns set thruplay_plan = null where mp_code = 'MP-2701-901'`;
    await sql`update paid_lines set planned_thruplays = null where mp_code = 'MP-2701-901'`;
  }
  out("put back", (await sql`select count(*)::int as n from campaigns where thruplay_plan is not null`)[0].n
    + (await sql`select count(*)::int as n from paid_lines where planned_thruplays is not null`)[0].n);
  await sql.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
