// Raising the issues of docs/SPEC-DATA-JOBS.md part 8: one open row per kind, campaign and subject; raising it again
// updates last_seen (and the detail). Rows marked is_test_data are never touched by a job (G15).
import type postgres from "postgres";

export type Issue = { kind: string; subject: string; detail: string | null; mp?: string; urgent?: boolean };

/** Raises each issue once (the first of a kind and subject wins); returns the "kind|subject" keys raised. */
export async function raiseIssues(tx: postgres.TransactionSql, mp: string | null, raisedBy: string, issues: Issue[], day: string) {
  const seen = new Set<string>();
  for (const i of issues) {
    const m = i.mp ?? mp;
    const k = `${m}|${i.kind}|${i.subject}`;
    if (seen.has(k)) continue;
    seen.add(k);
    await tx`
      insert into issues (kind, mp_code, subject, detail, raised_by, first_seen, last_seen, urgent)
      values (${i.kind}, ${m}, ${i.subject}, ${i.detail}, ${raisedBy}, ${day}, ${day}, ${i.urgent ?? false})
      on conflict (kind, coalesce(mp_code, ''), subject) where resolved_at is null
      do update set last_seen = excluded.last_seen, detail = excluded.detail, urgent = issues.urgent or excluded.urgent,
        updated_at = now()
      where not issues.is_test_data
        and (issues.last_seen, issues.detail, issues.urgent) is distinct from
            (excluded.last_seen, excluded.detail, issues.urgent or excluded.urgent)`;
  }
  return [...seen].map((k) => k.slice(k.indexOf("|") + 1));
}
