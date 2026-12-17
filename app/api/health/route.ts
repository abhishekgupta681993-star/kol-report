// A health check for the deploy script and the server's monitoring: says whether the database answers and how
// many migrations are applied. No secret, address or row is ever returned.
import { NextResponse } from "next/server";
import { assertSchema, db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = db();
    await assertSchema(sql);
    const [{ n }] = await sql`select count(*)::int as n from schema_migrations`;
    return NextResponse.json({ ok: true, env: process.env.APP_ENV ?? null, migrations: n });
  } catch {
    return NextResponse.json({ ok: false, env: process.env.APP_ENV ?? null }, { status: 503 });
  }
}
