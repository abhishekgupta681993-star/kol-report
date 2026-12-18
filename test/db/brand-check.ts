// Part of npm run test:db (step 4c-2): brand sign-in and the brand wall on the loaded test campaign (Demo data).
// Prints one "name|value" line per check; run.sh compares them. Everything it writes is removed again at the end.
import { db } from "../../lib/db";
import { loadDashboard, readSelection } from "../../lib/dashboard";
import { costsLeft } from "../../lib/brand-wall";
import {
  brandScope, requestBrandCode, saveBrandUser, setCampaignVisible, setClientTransparent, switchBrandUser, verifyBrandCode,
} from "../../lib/brand";
import { hashCode } from "../../lib/auth/brand-code";

const sql = db();
const BUYER = "buyer@brand-demo.test", ADMIN = "admin.one@demo-company.test";
const out = (k: string, v: unknown) => console.log(`${k}|${v}`);

async function main() {
  // Listing
  out("company address refused", await saveBrandUser(ADMIN, "someone@demo-company.test", ["Demo Biscuit"]).then(() => "no", (e) => /company address/.test(e.message) ? "yes" : e.message));
  out("unknown brand refused", await saveBrandUser(ADMIN, BUYER, ["No Such Brand"]).then(() => "no", (e) => /Tick at least one/.test(e.message) ? "yes" : e.message));
  await saveBrandUser(ADMIN, BUYER, ["Demo Biscuit"]);
  out("listed", (await brandScope(BUYER))?.brands.join(","));

  // Codes: an unlisted address gets nothing; a listed one gets a code; the 4th within 15 minutes is refused
  out("unlisted address", await requestBrandCode("stranger@brand-demo.test"));
  out("listed address", await requestBrandCode(BUYER));
  const [{ n: stored }] = await sql`select count(*)::int as n from sign_in_codes where email = ${BUYER}`;
  out("codes stored, hash only", `${stored}:${(await sql`select count(*)::int as n from sign_in_codes where code_hash !~ '^[0-9a-f]{64}$'`)[0].n}`);
  // Put a known code in place of the mailed one, so the check can type it
  await sql`update sign_in_codes set code_hash = ${hashCode(process.env.AUTH_SECRET ?? "", BUYER, "042917")}
            where email = ${BUYER} and used_at is null`;
  const tries: string[] = [];
  for (let i = 0; i < 2; i++) tries.push(await verifyBrandCode(BUYER, "111111"));
  tries.push(await verifyBrandCode(BUYER, "042917"));
  tries.push(await verifyBrandCode(BUYER, "042917"));
  out("wrong, wrong, right, used", tries.join(","));
  await requestBrandCode(BUYER);
  await sql`update sign_in_codes set code_hash = ${hashCode(process.env.AUTH_SECRET ?? "", BUYER, "042917")} where email = ${BUYER} and used_at is null`;
  const five: string[] = [];
  for (let i = 0; i < 5; i++) five.push(await verifyBrandCode(BUYER, "222222"));
  five.push(await verifyBrandCode(BUYER, "042917"));
  out("five wrong tries lock the code", five.at(-1));
  out("third code in 15 minutes", await requestBrandCode(BUYER));
  out("fourth code in 15 minutes", await requestBrandCode(BUYER));

  // The wall: nothing until the campaign is visible
  const sel = readSelection({ status: "all" });
  const view = async () => { const s = await brandScope(BUYER); return loadDashboard(sel, sql, { brands: s!.brands, transparentClients: s!.transparentClients }); };
  out("campaigns before visible", (await view()).campaigns.length);
  await setCampaignVisible(ADMIN, "MP-2701-901", true);
  let d = await view();
  out("campaigns once visible", d.campaigns.length);
  out("no work lists, run strip or trace", `${d.attention.length},${d.strip.length},${d.trace === null}`);
  out("costs hidden, none left in the data", `${d.costs},${costsLeft(JSON.parse(JSON.stringify(d))).length}`);
  out("views still shown", d.fig?.views);
  const deep = await loadDashboard(readSelection({ status: "all", mp: "MP-2701-901", platform: "tiktok", creator: "tt_alpha | tiktok", piece: "KC-2701-902-C001" }), sql,
    { brands: ["Demo Biscuit"], transparentClients: [] });
  out("content level: no trace, costs gone", `${deep.trace === null},${deep.shots.length},${costsLeft(JSON.parse(JSON.stringify(deep))).length}`);
  out("another brand sees nothing", (await loadDashboard(sel, sql, { brands: ["Demo Wafer"], transparentClients: ["Demo Client"] })).campaigns.length);
  await setClientTransparent(ADMIN, "Demo Client", true);
  d = await view();
  out("transparent client: costs shown", `${d.costs},${d.fig?.rates.cpvB !== null}`);
  // Switched off: no scope, no code
  await switchBrandUser(ADMIN, BUYER, false);
  out("switched off", `${(await brandScope(BUYER)) === null},${await verifyBrandCode(BUYER, "042917")}`);
  out("admin changes logged", (await sql`select count(*)::int as n from audit_log where email = ${ADMIN} and action in ('brand access', 'visible to brand', 'transparent client')`)[0].n);
}

main()
  .catch((e) => { console.log(`error|${e instanceof Error ? e.message : e}`); })
  .finally(async () => {
    await sql`delete from sign_in_codes where email like '%@brand-demo.test'`;
    await sql`delete from brand_access where email like '%@brand-demo.test'`;
    await sql`delete from users where email like '%@brand-demo.test'`;
    await sql`delete from audit_log where email like '%@brand-demo.test' or email = ${ADMIN}`;
    await sql`update campaigns set visible_to_brand = false where mp_code = 'MP-2701-901'`;
    await sql`update settings set value = '[]'::jsonb, changed_by = null, changed_at = null where key = 'transparent_clients'`;
    await sql.end();
  });
