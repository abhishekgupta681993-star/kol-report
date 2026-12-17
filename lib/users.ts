// The users table (spec 3.12): who has signed in, their role and whether they are switched on.
import { db, inTransaction, type Sql } from "./db";
import type { Role } from "./auth/decision";

export type UserRow = { email: string; name: string | null; role: Role; active: boolean; last_sign_in_at: Date | null };

export async function findUser(email: string, sql: Sql = db()): Promise<UserRow | null> {
  const rows = await sql`select email, name, role, active, last_sign_in_at from users where email = ${email.trim().toLowerCase()}`;
  return (rows[0] as UserRow | undefined) ?? null;
}

export async function recordSignIn(email: string, name: string | null, role: Role, sql: Sql = db()): Promise<void> {
  await sql`insert into users (email, name, role, active, last_sign_in_at)
            values (${email}, ${name}, ${role}, true, now())
            on conflict (email) do update set last_sign_in_at = now(), updated_at = now(),
              name = coalesce(users.name, excluded.name), role = excluded.role`;
  await sql`insert into audit_log (email, action, detail) values (${email}, 'sign in', ${role})`;
}

export async function listStaff(sql: Sql = db()): Promise<UserRow[]> {
  return (await sql`select email, name, role, active, last_sign_in_at from users where role in ('admin', 'staff')
                    order by active desc, role, email`) as unknown as UserRow[];
}

/** An admin switches a staff member on or off, or makes them admin or staff. Every change goes in audit_log. */
export async function changeStaff(by: string, email: string, change: { active?: boolean; role?: "admin" | "staff" }, sql: Sql = db()): Promise<void> {
  const e = email.trim().toLowerCase();
  if (e === by) throw new Error("You cannot change your own access.");
  await inTransaction(sql, async (tx) => {
    const rows = await tx`update users set
        active = coalesce(${change.active ?? null}::boolean, active),
        role = coalesce(${change.role ?? null}::text, role),
        updated_at = now()
      where email = ${e} and role in ('admin', 'staff') returning email`;
    if (!rows.length) throw new Error("No such staff member.");
    const what = change.active === undefined ? `role ${change.role}` : change.active ? "switched on" : "switched off";
    await tx`insert into audit_log (email, action, detail) values (${by}, 'staff change', ${`${e}: ${what}`})`;
  });
}
