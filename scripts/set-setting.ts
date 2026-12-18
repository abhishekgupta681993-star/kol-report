// npm run setting -- <key> <value>: changes one setting of spec part 2 in the schema DATABASE_SCHEMA names, with one
// audit_log line (step 4b-4, guide F7). On the VPS it is started by scripts/vps/set-setting.sh, which picks the copy's
// settings file; never point it at a database from a build session (CLAUDE.md rule 6).
import { assertSchema, connect } from "../lib/db";
import { describe, setSetting, SETTING_KEYS, whoRan } from "../lib/settings-command";

async function main() {
  const [key, value] = process.argv.slice(2);
  if (!key) throw new Error(`Say which setting and its value, for example: split_on true. The settings are ${SETTING_KEYS.join(", ")}.`);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first.");
  const sql = connect(url, { max: 1, prepare: false });
  try {
    const schema = await assertSchema(sql);
    console.log(describe(key, await setSetting(sql, key, value, whoRan()), schema));
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error((e instanceof Error ? e.message : String(e)).replace(/postgres(ql)?:\/\/\S+/gi, "<address>"));
  process.exit(1);
});
