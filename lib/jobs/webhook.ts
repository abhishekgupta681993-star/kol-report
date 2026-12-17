// The Apify webhook's two checks (docs/SPEC-DATA-JOBS.md 5.1 and 5.2.1): the call carries CRON_SECRET, and names a
// run. Kept apart from the route so the tests can run them.
import { timingSafeEqual } from "node:crypto";

/** True only when the Authorization header is "Bearer <CRON_SECRET>"; compared in constant time. */
export function secretMatches(header: string | null, secret: string | undefined): boolean {
  const s = (secret ?? "").trim();
  if (!s || !header) return false;
  const a = Buffer.from(header.trim());
  const b = Buffer.from(`Bearer ${s}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The run id in Apify's default webhook payload (eventData.actorRunId, or the run as resource.id). */
export function runIdOf(body: unknown): string | null {
  const b = body as { eventData?: { actorRunId?: unknown }; resource?: { id?: unknown } } | null;
  const id = b?.eventData?.actorRunId ?? b?.resource?.id;
  return typeof id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
}
