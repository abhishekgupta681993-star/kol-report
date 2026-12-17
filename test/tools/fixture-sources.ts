// Fixture versions of the sheet reader's two sources (spec part 9.2), from test/fixtures. Invented data only (Demo
// data). Used by test/unit/sheet-reader.test.ts and test/db/sheet-reader.ts; never by the site.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NOT_SHARED, SheetUnreadable, type Cell, type LinkTraceSource, type LtRow, type SheetData, type SheetSource } from "../../lib/jobs/sheet-sources";

const FIX = join(__dirname, "..", "fixtures");

export function fixtureJson<T = unknown>(path: string): T {
  return JSON.parse(readFileSync(join(FIX, path), "utf8")) as T;
}

type RawSheet = {
  "spreadsheets.get": { sheets: { properties: { title: string } }[] };
  "values.batchGet": { valueRanges: { values?: Cell[][] }[] };
};

export function fixtureSheet(path: string): SheetData {
  const raw = fixtureJson<RawSheet>(path);
  return {
    tabs: raw["spreadsheets.get"].sheets.map((s) => s.properties.title),
    ranges: raw["values.batchGet"].valueRanges.map((v) => v.values ?? []),
  };
}

export const ltRows = (): LtRow[] => fixtureJson<{ rows: LtRow[] }>("linktrace-codes.json").rows;

export const fixtureLinkTrace = (): LinkTraceSource => ({ rows: async () => ltRows() });

/** The sheet source: file id to fixture file. A file id mapped to "403" answers as Google does when not shared. */
export function fixtureSheets(files: Record<string, string | SheetData>): SheetSource {
  return {
    async read(fileId) {
      const f = files[fileId];
      if (f === undefined) throw new Error(`no fixture for ${fileId}`);
      if (f === "403") throw new SheetUnreadable(NOT_SHARED);
      return typeof f === "string" ? fixtureSheet(f) : structuredClone(f);
    },
  };
}

function setCell(g: Cell[][], top: number, col: number, row: number, v: Cell) {
  while (g.length <= row - top) g.push([]);
  const r = g[row - top];
  while (r.length <= col) r.push("");
  r[col] = v;
}

/** Morning 1 of sheet A with the change of one case of test/fixtures/sheet-cases.json (S1 to S6). */
export function sheetCase(check: string): SheetData | "403" {
  const s = fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json");
  const cases = fixtureJson<{ cases: { check: string; change: Record<string, Cell> }[] }>("sheet-cases.json").cases;
  const c = cases.find((x) => x.check === check)!;
  switch (check) {
    case "S1": s.ranges[0][0][0] = String(s.ranges[0][0][0]).replace("version 0.7", "version 0.5"); break;
    case "S2": s.tabs = s.tabs.filter((t) => t !== "Digital ops"); break;
    case "S3": setCell(s.ranges[4], 4, 4, 4, c.change["Pieces!E4"]); break;
    case "S4": setCell(s.ranges[1], 1, 1, 22, c.change["Campaign!B22"]); break;
    case "S5": setCell(s.ranges[1], 1, 1, 23, c.change["Campaign!B23"]); break;
    case "S6": setCell(s.ranges[1], 1, 1, 42, c.change["Campaign!B42"]); break;
    case "Google 403": return "403";
    default: throw new Error(`unknown case ${check}`);
  }
  return s;
}
