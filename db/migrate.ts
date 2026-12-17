// Runs the SQL files in db/migrations in name order, each once, inside one transaction each.
// The bookkeeping table schema_migrations gets row level security like every other table (spec G2).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type postgres from "postgres";

export async function migrate(sql: postgres.Sql, dir = join(process.cwd(), "db", "migrations")): Promise<string[]> {
  await sql.begin(async (tx) => {
    await tx`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
    await tx`alter table schema_migrations enable row level security`;
    const [{ n }] = await tx`select count(*)::int as n from pg_policies where schemaname = current_schema() and tablename = 'schema_migrations'`;
    if (n === 0) await tx.unsafe("create policy site_can_use on schema_migrations for all to current_user using (true) with check (true)");
  });
  const done = new Set((await sql`select name from schema_migrations`).map((r) => r.name as string));
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const applied: string[] = [];
  for (const f of files) {
    if (done.has(f)) continue;
    const text = readFileSync(join(dir, f), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(text);
      await tx`insert into schema_migrations (name) values (${f})`;
    });
    applied.push(f);
  }
  return applied;
}
