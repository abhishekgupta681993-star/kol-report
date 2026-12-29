// The two outside sources of the sheet reader (docs/SPEC-DATA-JOBS.md part 9.2): each campaign's Google Sheet and
// LinkTrace's view kolinks_codes. The jobs reach them only through these interfaces; the tests pass fixture versions
// (test/fixtures), the VPS the real ones below. No key, token or address is ever logged or stored (G8).
import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Sql } from "../db";

/**
 * The ranges of spec 4.2, in the order they are asked for and answered. The same for every workbook version (spec
 * 0.9): a v0.6 or v0.7 sheet's Social plan Y to AB and LinkTrace rows 11 on are read but not used.
 */
export const SHEET_RANGES = [
  "Flow!A1",
  "Campaign!A1:B80",
  "'Social plan'!A1:AB62",
  "'KOL grid'!A22:BW222",
  "Pieces!A4:AQ404",
  "LinkTrace!A1:R3000", // N and rows past 1000: the released v0.8 (step 4h-8); O to R: v0.9 (step 4h-9)
] as const;

export function tabOfRange(range: string): string {
  const name = range.slice(0, range.lastIndexOf("!"));
  return name.startsWith("'") ? name.slice(1, -1).replace(/''/g, "'") : name;
}

export type Cell = string | number | boolean | null;
/** One sheet as the Sheets API returns it: the tab titles (spreadsheets.get) and the six ranges (values.batchGet). */
export type SheetData = { tabs: string[]; ranges: Cell[][][] };

/** A sheet that cannot be read for a reason a person must fix (403, 404, or Google failing twice). */
export class SheetUnreadable extends Error {}

export interface SheetSource {
  read(fileId: string): Promise<SheetData>;
}

/** One row of LinkTrace's view kolinks_codes: only the columns the sheet reader reads. */
export type LtRow = {
  code: string;
  kind: string;
  parent_code: string | null;
  client: string | null;
  brand: string | null;
  brand_short: string | null;
  title: string | null;
  state: string | null;
  creator_key: string | null;
  piece_no: number | null;
  post_link: string | null;
  google_sheet_url: string | null;
  /**
   * Step 4h-10: the Jakarta day digital operations first marked an ad of the piece "Yes, set up" (the view's
   * boost_set_up_at). Not present at all while LinkTrace's view has no such column.
   */
  boost_set_up_on?: string | null;
  /**
   * Step T-15: the boost decided in LinkTrace (true, false, or null while nobody has decided) and the creator's boost
   * code. Not present at all while LinkTrace's view has no such column.
   */
  boosted?: boolean | null;
  boost_code?: string | null;
};

/** One placement's ad preview in LinkTrace's view kolinks_placements (step 4h-11). */
export type LtPreview = { content_code: string; setup_code: string; ad_group_name: string | null; preview_link: string | null; set_up_on: string | null };

/**
 * One placement of a piece in an ad group (step T-15). paid_line_code: the paid line (campaign code) the ad group is
 * for, null when LinkTrace knows none. outside: the answer when that is not the piece's planned line.
 */
export type LtPlacement = {
  content_code: string; setup_code: string; paid_line_code: string | null; planned: boolean | null;
  outside: string | null; placed_at: string | null;
};

export interface LinkTraceSource {
  rows(): Promise<LtRow[]>;
  /** Every placement LinkTrace holds; null when they cannot be read (no such view or column, or no access). */
  placements?(): Promise<LtPlacement[] | null>;
  /** The ad previews LinkTrace holds; null when they cannot be read (no such view or column, or no access). */
  previews?(): Promise<LtPreview[] | null>;
}

const LT_COLUMNS = [
  "code", "kind", "parent_code", "client", "brand", "brand_short", "title", "state", "creator_key", "piece_no",
  "post_link", "google_sheet_url",
] as const;

/** LinkTrace's view, read from the schema LINKTRACE_SCHEMA names (spec G1, W5): never written in code. */
export function linkTraceSchema(): string {
  const s = (process.env.LINKTRACE_SCHEMA ?? "").trim();
  if (!s) throw new Error("LINKTRACE_SCHEMA is not set (code_site live, code_site_test test).");
  if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error("LINKTRACE_SCHEMA must be a plain schema name.");
  return s;
}

export function dbLinkTrace(sql: Sql, schema = linkTraceSchema()): LinkTraceSource {
  // Read on its own savepoint's handle, so a view LinkTrace does not have yet, or one this login may not read,
  // leaves the job's transaction usable (as lib/jobs/paid-copier.ts does for the paid view).
  const orNull = async <T>(read: (h: Sql) => Promise<unknown>): Promise<T | null> => {
    try {
      const tx = sql as unknown as { savepoint?: <R>(fn: (h: Sql) => Promise<R>) => Promise<R> };
      return (tx.savepoint ? await tx.savepoint((h) => read(h)) : await read(sql)) as T;
    } catch {
      return null;
    }
  };
  return {
    async rows() {
      // The boost columns are read through the row as JSON, so a view without them (LinkTrace before its set-up flow
      // build) still answers; has_... says whether the column is there.
      const rows = await sql`select ${sql([...LT_COLUMNS])},
          jsonb_exists(to_jsonb(k), 'boost_set_up_at') as has_set_up,
          jsonb_exists(to_jsonb(k), 'boosted') as has_boosted, (to_jsonb(k) ->> 'boosted')::boolean as lt_boosted,
          jsonb_exists(to_jsonb(k), 'boost_code') as has_code, nullif(btrim(to_jsonb(k) ->> 'boost_code'), '') as lt_code,
          (((to_jsonb(k) ->> 'boost_set_up_at')::timestamptz) at time zone 'Asia/Jakarta')::date::text as set_up_on
        from ${sql(schema)}.kolinks_codes k`;
      return rows.map(({ has_set_up, set_up_on, has_boosted, lt_boosted, has_code, lt_code, ...r }) => ({
        ...r, piece_no: r.piece_no == null ? null : Number(r.piece_no),
        ...(has_set_up ? { boost_set_up_on: (set_up_on as string | null) ?? null } : {}),
        ...(has_boosted ? { boosted: (lt_boosted as boolean | null) ?? null } : {}),
        ...(has_code ? { boost_code: (lt_code as string | null) ?? null } : {}),
      }) as LtRow);
    },
    previews: () => orNull<LtPreview[]>((h) => h`select content_code, setup_code, ad_group_name, preview_link,
          ((set_up_at at time zone 'Asia/Jakarta')::date)::text as set_up_on
        from ${h(schema)}.kolinks_placements where preview_link is not null`),
    placements: () => orNull<LtPlacement[]>((h) => h`select content_code, setup_code, paid_line_code, planned, outside,
          to_char(placed_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US') as placed_at
        from ${h(schema)}.kolinks_placements`),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The real Google Sheets source: the service account key file named by GOOGLE_SERVICE_ACCOUNT_FILE (step 2e-1),
// read only, no extra package. On 429 or 5xx it waits 60 seconds and tries once more; 403 and 404 are not retried
// (spec 4.2.3).
// ---------------------------------------------------------------------------------------------------------------
type ServiceAccount = { client_email: string; private_key: string; token_uri?: string };
const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
export const NOT_SHARED = "the sheet is not shared with the service account, or was moved";

function b64url(s: string | Buffer): string {
  return Buffer.from(s).toString("base64url");
}

export function googleSheets(
  keyFile = process.env.GOOGLE_SERVICE_ACCOUNT_FILE,
  wait = (ms: number) => new Promise((r) => setTimeout(r, ms)),
): SheetSource {
  if (!keyFile || !keyFile.trim()) throw new Error("GOOGLE_SERVICE_ACCOUNT_FILE is not set (the path of the service account key).");
  let token: { value: string; until: number } | null = null;

  async function accessToken(): Promise<string> {
    if (token && token.until > Date.now() + 60_000) return token.value;
    let acct: ServiceAccount;
    try {
      acct = JSON.parse(readFileSync(keyFile!.trim(), "utf8")) as ServiceAccount;
    } catch {
      throw new Error("The service account key file cannot be read (GOOGLE_SERVICE_ACCOUNT_FILE).");
    }
    const tokenUri = acct.token_uri || "https://oauth2.googleapis.com/token";
    const now = Math.floor(Date.now() / 1000);
    const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claim = b64url(JSON.stringify({ iss: acct.client_email, scope: SCOPE, aud: tokenUri, iat: now, exp: now + 3600 }));
    const signer = createSign("RSA-SHA256");
    signer.update(`${head}.${claim}`);
    const jwt = `${head}.${claim}.${b64url(signer.sign(acct.private_key))}`;
    const res = await fetch(tokenUri, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
    });
    if (!res.ok) throw new Error(`Google refused the service account sign-in (${res.status}).`);
    const body = (await res.json()) as { access_token: string; expires_in: number };
    token = { value: body.access_token, until: Date.now() + body.expires_in * 1000 };
    return token.value;
  }

  async function get(url: string): Promise<unknown> {
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(url, { headers: { authorization: `Bearer ${await accessToken()}` } });
      if (res.ok) return res.json();
      if (res.status === 403 || res.status === 404) throw new SheetUnreadable(NOT_SHARED);
      if ((res.status === 429 || res.status >= 500) && attempt === 1) {
        await wait(60_000);
        continue;
      }
      throw new SheetUnreadable(`Google answered ${res.status}${attempt > 1 ? " twice" : ""}`);
    }
  }

  return {
    async read(fileId) {
      const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(fileId)}`;
      const meta = (await get(`${base}?fields=sheets.properties.title`)) as { sheets?: { properties: { title: string } }[] };
      const tabs = (meta.sheets ?? []).map((s) => s.properties.title);
      // Google refuses the whole batch if one range names a missing tab (the LinkTrace tab before the first upload),
      // so only ranges on tabs that exist are asked for; a missing required tab is then refused by check S2.
      const asked = SHEET_RANGES.filter((r) => tabs.includes(tabOfRange(r)));
      const q = new URLSearchParams({ valueRenderOption: "UNFORMATTED_VALUE", dateTimeRenderOption: "SERIAL_NUMBER" });
      for (const r of asked) q.append("ranges", r);
      const vals = asked.length
        ? ((await get(`${base}/values:batchGet?${q}`)) as { valueRanges?: { values?: Cell[][] }[] })
        : {};
      return {
        tabs,
        ranges: SHEET_RANGES.map((r) => {
          const i = asked.indexOf(r);
          return i < 0 ? [] : (vals.valueRanges?.[i]?.values ?? []);
        }),
      };
    },
  };
}
