// Part of npm run test:db (step T-19): what the screens' loader says about the weekly check on the loaded test
// campaign (Demo data), for staff and the brand team, as the site runs it and with the switch of lib/weekly-check.ts
// on. It shows the campaign to the brand for the check and hides it again. Prints one "name|value" line per check; run.sh compares.
// Each value: header mark, days marked in Readings by day, lines in Needs attention, trace step "This screen".
import { db } from "../../lib/db";
import { loadDashboard, readSelection } from "../../lib/dashboard";

const sql = db();
const PIECE = { client: "Demo Client", brand: "Demo Biscuit", mp: "MP-2701-901", platform: "tiktok", creator: "tt_alpha | tiktok", piece: "KC-2701-902-C001" };
const BRAND = { brands: ["Demo Biscuit"], transparentClients: [] };

async function seen(sp: Record<string, string>, brand?: typeof BRAND, on?: boolean) {
  const d = await loadDashboard(readSelection({ status: "all", ...sp }), sql, brand, on);
  const step = d.trace?.find((t) => t.title === "This screen");
  const marked = d.readings.filter((r) => r.unchecked).length;
  return [d.unchecked, `${marked === d.readings.length && marked ? "all" : marked} days`, `${d.attention.filter((a) => a.id.startsWith("week:")).length} lines`,
    step ? `${step.state}${/Unchecked/.test(step.text) ? " says Unchecked" : ""}` : "no trace"].join(", ");
}

/** Whether any text the page is given mentions the weekly check. */
async function words(sp: Record<string, string>, brand?: typeof BRAND, on?: boolean) {
  const d = await loadDashboard(readSelection({ status: "all", ...sp }), sql, brand, on);
  return /Unchecked|not checked|checked on Monday/.test(JSON.stringify([d.trace, d.attention, d.strip]));
}

async function main() {
  const out = (k: string, v: unknown) => console.log(`${k}|${v}`);
  await sql`update campaigns set visible_to_brand = true where mp_code = 'MP-2701-901'`;
  try {
    for (const [name, on] of [["as the site runs", undefined], ["switch on", true]] as const) {
      out(`${name}: staff, all campaigns`, await seen({}, undefined, on));
      out(`${name}: staff, one piece`, await seen(PIECE, undefined, on));
      out(`${name}: brand, all campaigns`, await seen({}, BRAND, on));
      out(`${name}: brand, one piece`, await seen(PIECE, BRAND, on));
      out(`${name}: words`, `${await words({}, undefined, on)},${await words(PIECE, undefined, on)},${await words({}, BRAND, on)},${await words(PIECE, BRAND, on)}`);
    }
  } finally {
    await sql`update campaigns set visible_to_brand = false where mp_code = 'MP-2701-901'`;
  }
}

main()
  .catch((e) => { console.log(`error|${e instanceof Error ? e.message : e}`); })
  .finally(() => sql.end());
