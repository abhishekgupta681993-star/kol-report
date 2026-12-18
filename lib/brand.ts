// The brand team (step 4c-2, guide I4 and I5; whiteboard v0.3 section 10): who is listed, which brands each may see,
// the email codes they sign in with, which campaigns an admin has made visible to the brand, and which clients are
// transparent (their costs may be shown). Every admin change goes in audit_log.
import { db, inTransaction, type Sql } from "./db";
import {
  CODE_MINUTES, SEND_WINDOW_MINUTES, checkCode, cleanCode, cleanEmail, codeMail, hashCode, maySend, newCode,
  type CodeCheck, type CodeRow,
} from "./auth/brand-code";
import { parseList } from "./auth/decision";
import { sendMail } from "./mail";

const secret = () => process.env.AUTH_SECRET ?? "";

export type BrandUser = { email: string; active: boolean; last_sign_in_at: Date | null; brands: string[] };

/** A listed, switched-on brand team member with at least one brand, or null. */
export async function findBrandUser(emailIn: string, sql: Sql = db()): Promise<BrandUser | null> {
  const email = cleanEmail(emailIn);
  if (!email) return null;
  const rows = await sql`select u.email, u.active, u.last_sign_in_at,
      coalesce(array_agg(b.brand order by b.brand) filter (where b.brand is not null), '{}') as brands
    from users u left join brand_access b on b.email = u.email
    where u.email = ${email} and u.role = 'brand' group by u.email, u.active, u.last_sign_in_at`;
  const u = rows[0] as BrandUser | undefined;
  return u && u.active && u.brands.length ? u : null;
}

export type SendResult = "sent" | "not_sent" | "too_many" | "mail_failed";

/**
 * Sends a code to a listed brand member. The page shows the same words whether or not the address is listed
 * ("sent" and "not_sent" read alike), so the form cannot be used to find out who is listed.
 */
export async function requestBrandCode(emailIn: string, sql: Sql = db()): Promise<SendResult> {
  const email = cleanEmail(emailIn);
  if (!email || !(await findBrandUser(email, sql))) return "not_sent";
  const [{ n }] = await sql`select count(*)::int as n from sign_in_codes
                            where email = ${email} and created_at > now() - make_interval(mins => ${SEND_WINDOW_MINUTES})`;
  if (!maySend(n as number)) return "too_many";
  const code = newCode();
  await inTransaction(sql, async (tx) => {
    // A new code replaces any earlier one still open
    await tx`update sign_in_codes set used_at = now(), updated_at = now() where email = ${email} and used_at is null`;
    await tx`insert into sign_in_codes (email, code_hash, expires_at)
             values (${email}, ${hashCode(secret(), email, code)}, now() + make_interval(mins => ${CODE_MINUTES}))`;
    await tx`insert into audit_log (email, action, detail) values (${email}, 'brand code sent', null)`;
  });
  const m = codeMail(code);
  try {
    await sendMail(email, m.subject, m.text);
  } catch (e) {
    console.error("brand code mail:", e instanceof Error ? e.message : e);
    await sql`update sign_in_codes set used_at = now(), updated_at = now() where email = ${email} and used_at is null`;
    return "mail_failed";
  }
  return "sent";
}

/** Checks a typed code against the latest one sent to the address; a right code is used up. */
export async function verifyBrandCode(emailIn: string, codeIn: string, sql: Sql = db()): Promise<CodeCheck> {
  const email = cleanEmail(emailIn), code = cleanCode(codeIn);
  if (!email || !code) return "wrong";
  return inTransaction(sql, async (tx) => {
    if (!(await findBrandUser(email, tx as unknown as Sql))) return "none";
    const rows = await tx`select id, code_hash, expires_at, attempts, used_at from sign_in_codes
                          where email = ${email} order by created_at desc, id desc limit 1 for update`;
    const row = (rows[0] as (CodeRow & { id: number }) | undefined) ?? null;
    const r = checkCode(row, hashCode(secret(), email, code), new Date());
    if (r === "ok") {
      await tx`update sign_in_codes set used_at = now(), updated_at = now() where id = ${row!.id}`;
    } else if (r === "wrong") {
      await tx`update sign_in_codes set attempts = attempts + 1, updated_at = now() where id = ${row!.id}`;
      await tx`insert into audit_log (email, action, detail) values (${email}, 'brand code wrong', ${`try ${row!.attempts + 1}`})`;
    }
    return r;
  });
}

// ---- What a brand member sees ------------------------------------------------------------------------------

export type BrandScope = { email: string; brands: string[]; transparentClients: string[] };

export async function transparentClients(sql: Sql = db()): Promise<string[]> {
  const rows = await sql`select value from settings where key = 'transparent_clients'`;
  const v = rows[0]?.value;
  return Array.isArray(v) ? v.map((x) => String(x)) : [];
}

export async function brandScope(email: string, sql: Sql = db()): Promise<BrandScope | null> {
  const u = await findBrandUser(email, sql);
  return u ? { email: u.email, brands: u.brands, transparentClients: await transparentClients(sql) } : null;
}

// ---- The admin's screen ------------------------------------------------------------------------------------

export async function listBrandUsers(sql: Sql = db()): Promise<BrandUser[]> {
  return (await sql`select u.email, u.active, u.last_sign_in_at,
      coalesce(array_agg(b.brand order by b.brand) filter (where b.brand is not null), '{}') as brands
    from users u left join brand_access b on b.email = u.email
    where u.role = 'brand' group by u.email, u.active, u.last_sign_in_at
    order by u.active desc, u.email`) as unknown as BrandUser[];
}

export type CampaignVis = { mp_code: string; title: string | null; client: string | null; brand: string | null; state: string | null; visible_to_brand: boolean; is_test_data: boolean };

export async function listCampaignsForAdmin(sql: Sql = db()): Promise<CampaignVis[]> {
  return (await sql`select mp_code, title, client, brand, state, visible_to_brand, is_test_data from campaigns
                    order by client, brand, start_date desc nulls last, mp_code`) as unknown as CampaignVis[];
}

export async function knownBrands(sql: Sql = db()): Promise<string[]> {
  return (await sql`select distinct brand from campaigns where brand is not null order by brand`).map((r) => String(r.brand));
}

export async function knownClients(sql: Sql = db()): Promise<string[]> {
  return (await sql`select distinct client from campaigns where client is not null order by client`).map((r) => String(r.client));
}

/** Adds a brand member or changes their brands. Company addresses sign in with Google and cannot be listed. */
export async function saveBrandUser(by: string, emailIn: string, brandsIn: string[], sql: Sql = db()): Promise<void> {
  const email = cleanEmail(emailIn);
  if (!email) throw new Error("That is not an email address.");
  const domain = email.split("@")[1];
  if (parseList(process.env.ALLOWED_DOMAINS).includes(domain)) throw new Error("A company address signs in with Google as staff; it cannot be a brand team member.");
  const known = new Set(await knownBrands(sql));
  const brands = [...new Set(brandsIn.map((b) => b.trim()).filter((b) => known.has(b)))];
  if (!brands.length) throw new Error("Tick at least one brand.");
  await inTransaction(sql, async (tx) => {
    const ex = await tx`select role from users where email = ${email}`;
    if (ex.length && ex[0].role !== "brand") throw new Error("That address is staff; staff see every campaign already.");
    await tx`insert into users (email, role, active) values (${email}, 'brand', true) on conflict (email) do nothing`;
    await tx`delete from brand_access where email = ${email} and not (brand = any(${brands}))`;
    for (const b of brands) await tx`insert into brand_access (email, brand) values (${email}, ${b}) on conflict do nothing`;
    await tx`insert into audit_log (email, action, detail) values (${by}, 'brand access', ${`${email}: ${brands.join(", ")}`})`;
  });
}

export async function switchBrandUser(by: string, emailIn: string, active: boolean, sql: Sql = db()): Promise<void> {
  const email = cleanEmail(emailIn);
  if (!email) throw new Error("That is not an email address.");
  await inTransaction(sql, async (tx) => {
    const r = await tx`update users set active = ${active}, updated_at = now() where email = ${email} and role = 'brand' returning email`;
    if (!r.length) throw new Error("No such brand team member.");
    if (!active) await tx`update sign_in_codes set used_at = now(), updated_at = now() where email = ${email} and used_at is null`;
    await tx`insert into audit_log (email, action, detail) values (${by}, 'brand access', ${`${email}: ${active ? "switched on" : "switched off"}`})`;
  });
}

export async function setCampaignVisible(by: string, mp: string, visible: boolean, sql: Sql = db()): Promise<void> {
  await inTransaction(sql, async (tx) => {
    const r = await tx`update campaigns set visible_to_brand = ${visible}, updated_at = now() where mp_code = ${mp} returning mp_code`;
    if (!r.length) throw new Error("No such campaign.");
    await tx`insert into audit_log (email, action, detail) values (${by}, 'visible to brand', ${`${mp}: ${visible ? "on" : "off"}`})`;
  });
}

export async function setClientTransparent(by: string, client: string, on: boolean, sql: Sql = db()): Promise<void> {
  if (!(await knownClients(sql)).includes(client)) throw new Error("No such client.");
  const now = await transparentClients(sql);
  const next = on ? [...new Set([...now, client])].sort() : now.filter((c) => c !== client);
  await inTransaction(sql, async (tx) => {
    await tx`insert into settings (key, value, changed_by, changed_at) values ('transparent_clients', ${tx.json(next)}, ${by}, now())
             on conflict (key) do update set value = excluded.value, changed_by = excluded.changed_by, changed_at = now(), updated_at = now()`;
    await tx`insert into audit_log (email, action, detail) values (${by}, 'transparent client', ${`${client}: ${on ? "costs shown to the brand" : "costs hidden from the brand"}`})`;
  });
}
