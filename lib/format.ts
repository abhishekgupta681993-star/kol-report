// How figures are written on the screens (Netlink house rules): Rupiah with the unit written, dates in full,
// Jakarta time, a dash for a figure that is empty (never 0).
const MS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ML = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const DASH = "–";

const num = (n: unknown): number | null => (n === null || n === undefined || n === "" || Number.isNaN(Number(n)) ? null : Number(n));

/** 1,516,000 */
export function fmt(n: unknown): string {
  const v = num(n);
  return v === null ? DASH : Math.round(v).toLocaleString("en-US");
}

/** 1.5M, 709K, 33K: rounded down to one decimal, so a compact figure never overstates. */
export function compact(n: unknown): string {
  const v = num(n);
  if (v === null) return DASH;
  const t = (x: number, u: string) => (Math.floor(x * 10) / 10).toFixed(1).replace(/\.0$/, "") + u;
  const a = Math.abs(v);
  if (a >= 1e9) return t(v / 1e9, "B");
  if (a >= 1e6) return t(v / 1e6, "M");
  if (a >= 1e3) return t(v / 1e3, "K");
  return String(Math.round(v));
}

/** Rp 53,000,000, or with words: Rp 53 million, Rp 1.2 billion. */
export function rp(n: unknown, words = false): string {
  const v = num(n);
  if (v === null) return DASH;
  if (!words) return "Rp " + fmt(v);
  if (v >= 1e9) return "Rp " + (Math.round(v / 1e8) / 10).toFixed(1).replace(/\.0$/, "") + " billion";
  if (v >= 1e6) return "Rp " + (Math.round(v / 1e5) / 10).toFixed(1).replace(/\.0$/, "") + " million";
  return "Rp " + fmt(v);
}

/** Cost per view: Rp 51.25 to two decimals, as the known totals give it. */
export function rpUnit(n: unknown): string {
  const v = num(n);
  return v === null ? DASH : "Rp " + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 70.1% (share 0.701286, one decimal by default). */
export function pct(n: unknown, d = 1): string {
  const v = num(n);
  if (v === null) return DASH;
  if (v > 0 && v < 0.001) return "<0.1%";
  return (v * 100).toFixed(d) + "%";
}

function parts(day: string): [number, number, number] {
  const [y, m, d] = day.slice(0, 10).split("-").map(Number);
  return [y, m, d];
}

/** 14 January 2027 */
export function dayLong(day: string | null | undefined): string {
  if (!day) return DASH;
  const [y, m, d] = parts(day);
  return `${d} ${ML[m - 1]} ${y}`;
}

/** 14 Jan (axes and tight cells only) */
export function dayShort(day: string | null | undefined): string {
  if (!day) return DASH;
  const [, m, d] = parts(day);
  return `${d} ${MS[m - 1]}`;
}

/** Days between two 'YYYY-MM-DD' days (b - a). */
export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = parts(a);
  const [y2, m2, d2] = parts(b);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
}

/** 'YYYY-MM-DD' plus n days. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = parts(day);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** The Monday of a day's week, 'YYYY-MM-DD'. */
export function mondayOf(day: string): string {
  const [y, m, d] = parts(day);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 Sunday
  return addDays(day, -((wd + 6) % 7));
}

/** 15 January 2027, 05:31 WIB */
export function whenWib(t: Date | string | null | undefined): string {
  if (!t) return DASH;
  const date = typeof t === "string" ? new Date(t) : t;
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(date);
  const g = (k: string) => f.find((p) => p.type === k)?.value ?? "";
  return `${g("day")} ${g("month")} ${g("year")}, ${g("hour")}:${g("minute")} WIB`;
}

export const PLATFORM_NAME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram" };
export const platformName = (p: string | null | undefined) => (p ? PLATFORM_NAME[p] ?? p : DASH);

const SHORT_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDay = (s: string, year = true) => `${+s.slice(8, 10)} ${SHORT_MONTH[+s.slice(5, 7) - 1]}${year ? ` ${s.slice(0, 4)}` : ""}`;
/** A date range as words: "13 Jan to 14 Jan 2027", one day as "14 Jan 2027" (step 2j-5). */
export function rangeLabel(from: string, to: string): string {
  return from === to ? shortDay(from) : `${shortDay(from, from.slice(0, 4) !== to.slice(0, 4))} to ${shortDay(to)}`;
}
