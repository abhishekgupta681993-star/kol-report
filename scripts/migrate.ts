// npm run db:migrate: apply the SQL migrations. Run by the deploy script before every build (step 1f-2).
// APP_ENV says which copy this is:
// - "production" sets up the live schema only (DATABASE_SCHEMA must not end in "_test");
// - "test" sets up a test schema only (DATABASE_SCHEMA must end in "_test"), so a test copy never touches live data.
// It uses MIGRATION_DATABASE_URL when set (Supabase's session pooler), else DATABASE_URL, and first checks that the
// connection lands in DATABASE_SCHEMA, so the tables can never be made in another schema.
import { assertSchema, connect, schemaSetting } from "../lib/db";
import { migrate } from "../db/migrate";

async function main() {
  const appEnv = (process.env.APP_ENV ?? "").trim();
  const schema = schemaSetting();
  if (appEnv === "production" && schema.endsWith("_test")) {
    throw new Error(`The live site may not use the test schema "${schema}". Nothing was changed.`);
  }
  if (appEnv === "test" && !schema.endsWith("_test")) {
    throw new Error(`A test copy may set up only a schema ending in "_test", not "${schema}". Nothing was changed.`);
  }
  const url = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first.");
  const sql = connect(url, { max: 1, prepare: false });
  try {
    await assertSchema(sql);
    const applied = await migrate(sql);
    console.log(applied.length ? `Applied: ${applied.join(", ")}` : "Nothing to apply; the database is up to date.");
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
