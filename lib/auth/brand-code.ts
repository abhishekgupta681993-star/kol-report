// Brand sign-in codes (step 4c-2, guide I4): pure functions, so the rules are tested without a database or mail.
// A brand team member types their email, gets a 6-digit code by email and types it. Only a keyed hash of the code
// is stored. A code works once, for CODE_MINUTES, with at most MAX_TRIES wrong tries; at most MAX_SENDS codes go to
// one address in SEND_WINDOW_MINUTES.
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const CODE_MINUTES = 10;
export const MAX_TRIES = 5;
export const MAX_SENDS = 3;
export const SEND_WINDOW_MINUTES = 15;

/** One address, lower case, with no spaces or line breaks; anything else is not an address we send to. */
export function cleanEmail(v: unknown): string | null {
  const e = String(v ?? "").trim().toLowerCase();
  return e.length <= 254 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e) ? e : null;
}

/** Six digits, leading zeros kept (randomInt is cryptographically strong). */
export function newCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function cleanCode(v: unknown): string | null {
  const c = String(v ?? "").replace(/\s+/g, "");
  return /^\d{6}$/.test(c) ? c : null;
}

export function hashCode(secret: string, email: string, code: string): string {
  if (!secret) throw new Error("AUTH_SECRET is not set: brand codes cannot be made or checked.");
  return createHmac("sha256", secret).update(`${email}|${code}`).digest("hex");
}

export type CodeRow = { code_hash: string; expires_at: Date; attempts: number; used_at: Date | null };
export type CodeCheck = "ok" | "none" | "used" | "expired" | "too_many" | "wrong";

/** The latest code sent to the address against what was typed. */
export function checkCode(row: CodeRow | null, typedHash: string, now: Date): CodeCheck {
  if (!row) return "none";
  if (row.used_at) return "used";
  if (row.expires_at.getTime() <= now.getTime()) return "expired";
  if (row.attempts >= MAX_TRIES) return "too_many";
  const a = Buffer.from(row.code_hash, "hex"), b = Buffer.from(typedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b) ? "ok" : "wrong";
}

export function maySend(sentInWindow: number): boolean {
  return sentInWindow < MAX_SENDS;
}

/** The mail, plain text only: no link to click, so a forwarded or phished code page has nothing to copy. */
export function codeMail(code: string): { subject: string; text: string } {
  return {
    subject: "Your KOL Reporting sign-in code",
    text: [
      `Your sign-in code for KOL Reporting is ${code}.`,
      "",
      `It works once, for ${CODE_MINUTES} minutes. Type it on the page where you asked for it.`,
      "If you did not ask for a code, ignore this email: nobody can sign in without it.",
      "",
      "Netlink KOL Reporting",
    ].join("\r\n"),
  };
}
