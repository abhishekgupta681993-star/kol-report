// One shared PostgreSQL client for the server (the `postgres` library), the same pattern as LinkTrace.
// The schema is never written in code (spec G1): every connection sets search_path from DATABASE_SCHEMA
// (kol_report live, kol_report_test test). Every function takes an optional `sql` so tests can pass their own.
import postgres from "postgres";

export type Sql = postgres.Sql | postgres.TransactionSql;

let shared: postgres.Sql | null = null;

export function schemaSetting(): string {
  const s = (process.env.DATABASE_SCHEMA ?? "").trim();
  if (!s) throw new Error("DATABASE_SCHEMA is not set (kol_report live, kol_report_test test).");
  if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error("DATABASE_SCHEMA must be a plain schema name.");
  return s;
}

export function connect(url: string, options: { max?: number; prepare?: boolean } = {}): postgres.Sql {
  return postgres(url, {
    max: options.max ?? Number(process.env.DATABASE_POOL_MAX || 10),
    // Supabase's transaction pooler does not support prepared statements: set DATABASE_PREPARE=false there.
    prepare: options.prepare ?? process.env.DATABASE_PREPARE !== "false",
    connection: { search_path: schemaSetting(), TimeZone: "Asia/Jakarta" },
    onnotice: () => {},
    types: {
      // Dates stay plain 'YYYY-MM-DD' text, so no time zone can shift a Jakarta day (spec G3).
      date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x },
    },
  });
}

export function db(): postgres.Sql {
  if (!shared) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    shared = connect(url);
  }
  return shared;
}

export async function closeDb(): Promise<void> {
  if (shared) {
    const s = shared;
    shared = null;
    await s.end({ timeout: 5 });
  }
}

/** Stops unless the connection lands in the schema DATABASE_SCHEMA names, so nothing is ever written elsewhere. */
export async function assertSchema(sql: Sql): Promise<string> {
  const want = schemaSetting();
  const [{ schema }] = await sql`select current_schema() as schema`;
  if (schema !== want) {
    throw new Error(
      `The connection lands in schema "${schema ?? "none"}", not "${want}". Check that the login is the site's own ` +
        `role and that the schema exists (db/setup.sql or db/setup-test.sql). Nothing was changed.`,
    );
  }
  return want;
}

/** Run fn in a transaction, or inside the caller's transaction when one is passed in. */
export async function inTransaction<T>(sql: Sql | undefined, fn: (tx: postgres.TransactionSql) => Promise<T>): Promise<T> {
  const s = sql ?? db();
  if ("savepoint" in s) return fn(s as postgres.TransactionSql);
  return (s as postgres.Sql).begin(fn) as Promise<T>;
}

/** Each job takes an advisory lock named for the job and the schema (spec G9). False when another run holds it. */
export async function tryJobLock(sql: Sql, job: string): Promise<boolean> {
  const [{ ok }] = await sql`select pg_try_advisory_xact_lock(hashtext(${job + ":"} || current_schema())) as ok`;
  return ok as boolean;
}
