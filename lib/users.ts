// Who may sign in. Skeleton rule until steps 2j-1 and 4c-2 add the user screens: an address in ADMIN_EMAILS signs
// in as an admin (and is recorded), any other address only when an active row in `users` holds it.
import { db, type Sql } from "./db";

export type Role = "admin" | "staff" | "brand";

export function parseList(v: string | undefined): string[] {
  return (v ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export async function decideSignIn(email: string | null, sql: Sql = db()): Promise<{ allow: boolean; role?: Role }> {
  if (!email) return { allow: false };
  const e = email.trim().toLowerCase();
  if (parseList(process.env.ADMIN_EMAILS).includes(e)) return { allow: true, role: "admin" };
  const rows = await sql`select role from users where email = ${e} and active`;
  return rows.length ? { allow: true, role: rows[0].role as Role } : { allow: false };
}

export async function recordSignIn(email: string, name: string | null, role: Role, sql: Sql = db()): Promise<void> {
  const e = email.trim().toLowerCase();
  await sql`insert into users (email, name, role, active, last_sign_in_at)
            values (${e}, ${name}, ${role}, true, now())
            on conflict (email) do update set last_sign_in_at = now(), updated_at = now(),
              name = coalesce(users.name, excluded.name),
              role = case when ${role} = 'admin' then 'admin' else users.role end`;
  await sql`insert into audit_log (email, action, detail) values (${e}, 'sign in', ${role})`;
}
