// The ad preview links of boosted pieces (spec 0.14, step 4h-11): what LinkTrace holds per placement, made safe to
// show. Pure functions; the sheet reader writes the rows (lib/jobs/sheet-reader.ts).
import type { LtPreview } from "./sheet-sources";

/** A link the screens may show: https only, no spaces or markup characters, at most 500 characters. */
export function safePreviewLink(v: string | null | undefined): string | null {
  const s = (v ?? "").trim();
  return s.length <= 500 && /^https:\/\/[^\s<>"'`\\]+$/i.test(s) ? s : null;
}

export type PreviewRow = { content_code: string; setup_code: string; ad_group_name: string | null; preview_link: string; set_up_on: string | null };

/** One row per piece and ad group, for the pieces we hold; an unsafe link or an unknown piece is left out. */
export function previewRows(previews: LtPreview[], pieceCodes: Iterable<string>): PreviewRow[] {
  const ours = new Map([...pieceCodes].map((c) => [c.trim().toUpperCase(), c]));
  const out = new Map<string, PreviewRow>();
  for (const p of previews) {
    const code = ours.get((p.content_code ?? "").trim().toUpperCase());
    const link = safePreviewLink(p.preview_link);
    const setup = (p.setup_code ?? "").trim().toUpperCase();
    if (!code || !link || !setup) continue;
    const key = `${code}|${setup}`;
    if (!out.has(key)) out.set(key, { content_code: code, setup_code: setup, ad_group_name: p.ad_group_name?.trim() || null, preview_link: link, set_up_on: p.set_up_on ?? null });
  }
  return [...out.values()].sort((a, b) => a.content_code.localeCompare(b.content_code) || a.setup_code.localeCompare(b.setup_code));
}
