// Changing one of the six settings of docs/SPEC-DATA-JOBS.md part 2 from the VPS (step 4b-4, Abhishek's option 1 with
// A1 to A5, Change log rows 132 and 134; guide F7). Spec part 2 says an admin changes them on the site, every change in
// audit_log; there is no settings screen, so this command does it, with the same audit line. It accepts only the six
// keys, only values of their kind, and refuses anything else. The points where the spec is silent are in
// docs/SPEC-QUESTIONS.md (step 4b-4, S-Q1 to S-Q5).
import { userInfo } from "node:os";
import type postgres from "postgres";

type Json = boolean | number | string | string[];
/** The six settings of spec part 2, each with the values it accepts (assumptions S-Q1 to S-Q3). */
const RULES: Record<string, { says: string; parse: (raw: string) => Json | undefined }> = {
  split_on: { says: "true or false", parse: (v) => bool(v) },
  read_photo_posts: { says: "true or false", parse: (v) => bool(v) },
  instagram_views_field: {
    says: "videoPlayCount or igPlayCount",
    parse: (v) => ["videoPlayCount", "igPlayCount"].find((f) => f.toLowerCase() === v.trim().toLowerCase()),
  },
  paid_lag_days: { says: "a whole number of days from 0 to 14", parse: (v) => days(v, 14) },
  paid_restate_days: { says: "a whole number of days from 0 to 90", parse: (v) => days(v, 90) },
  transparent_clients: {
    says: 'a list of client names, for example ["Demo Client"]; [] for none',
    parse: (v) => {
      try {
        const x = JSON.parse(v);
        return Array.isArray(x) && x.every((c) => typeof c === "string" && c.trim()) ? [...new Set(x.map((c: string) => c.trim()))].sort() : undefined;
      } catch {
        return undefined;
      }
    },
  },
};
export const SETTING_KEYS = Object.keys(RULES);

function bool(v: string): boolean | undefined {
  const t = v.trim().toLowerCase();
  return t === "true" ? true : t === "false" ? false : undefined;
}
function days(v: string, max: number): number | undefined {
  const t = v.trim();
  return /^\d+$/.test(t) && Number(t) <= max ? Number(t) : undefined;
}

/** The value a key would be set to, or a refusal in plain words. */
export function parseSetting(key: string, raw: string | undefined): { ok: true; value: Json } | { ok: false; why: string } {
  const rule = RULES[key];
  if (!rule) return { ok: false, why: `Refused: "${key}" is not a setting. The settings are ${SETTING_KEYS.join(", ")}. Nothing was changed.` };
  const value = raw === undefined ? undefined : rule.parse(raw);
  if (value === undefined) return { ok: false, why: `Refused: ${key} takes ${rule.says}, not "${raw ?? ""}". Nothing was changed.` };
  return { ok: true, value };
}

/** A1: who ran it, as the audit line shows it. Under sudo the person is SUDO_USER, not the site's own user. */
export function whoRan(env: Record<string, string | undefined> = process.env): string {
  const u = (env.SUDO_USER || env.USER || env.LOGNAME || userInfo().username || "unknown").trim();
  return `vps: ${u}`;
}

const show = (v: unknown) => (v === null || v === undefined ? "not set" : JSON.stringify(v));

/**
 * Sets one setting and writes one audit_log line (email 'vps: <user>', action 'setting <key>', detail old and new
 * value), in one transaction. The same value again changes nothing and writes no line (assumption S-Q4).
 */
export async function setSetting(sql: postgres.Sql, key: string, raw: string | undefined, who: string) {
  const p = parseSetting(key, raw);
  if (!p.ok) throw new Error(p.why);
  return sql.begin(async (tx) => {
    const [row] = await tx`select value from settings where key = ${key} for update`;
    const old = row?.value ?? null;
    if (key === "transparent_clients") {
      // S-Q3: only clients that have a campaign, as the Brand team page allows
      const known = (await tx`select distinct client from campaigns where client is not null`).map((r) => String(r.client));
      const unknown = (p.value as string[]).filter((c) => !known.includes(c));
      if (unknown.length) throw new Error(`Refused: no campaign has the client ${unknown.map((c) => `"${c}"`).join(", ")}. Nothing was changed.`);
    }
    if (JSON.stringify(old) === JSON.stringify(p.value)) return { changed: false, old, value: p.value };
    await tx`insert into settings (key, value, changed_by, changed_at) values (${key}, ${tx.json(p.value)}, ${who}, now())
             on conflict (key) do update set value = excluded.value, changed_by = excluded.changed_by, changed_at = now(), updated_at = now()`;
    await tx`insert into audit_log (email, action, detail) values (${who}, ${`setting ${key}`}, ${`${show(old)} to ${show(p.value)}`})`;
    return { changed: true, old, value: p.value };
  });
}

export function describe(key: string, r: { changed: boolean; old: unknown; value: unknown }, schema: string) {
  return r.changed
    ? `${key}: ${show(r.old)} to ${show(r.value)} (schema ${schema}); one audit_log line written.`
    : `${key}: already ${show(r.value)} (schema ${schema}); nothing changed, no audit_log line.`;
}
