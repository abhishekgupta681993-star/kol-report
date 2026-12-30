// Words that more than one screen shows, kept in one place so that the screens cannot disagree (step T-21).

/** When the night's reading is taken: the sheet reader starts at 00:05 WIB and the fetcher when it ends (spec G17). No
 * clock time, because the start depends on the sheet reader and a retry can come later in the day. */
export const READ_WHEN = "just after midnight WIB";
/** Content page, Latest reading (staff and brand team). True for a retry later in the day too (spec G4). */
export const READ_TIP = `Each night, ${READ_WHEN}, the piece's link goes to Apify. A reading counts for the day before it was taken.`;
export const READ_BY = "Fetched by Apify after the day ended";
/** The trace of a piece (staff). */
export const READ_TRACE = `Apify, ${READ_WHEN}`;
/** The run strip (staff). */
export const READ_STRIP = `${READ_WHEN[0].toUpperCase()}${READ_WHEN.slice(1)}, when the sheet reader ends: every posted piece's link goes to Apify; the reading counts for the day before`;

/** The Meta ThruPlay card (staff and brand team). One line for every case with no plan; the tip gives the reasons. */
export const NO_THRUPLAY_PLAN = "no ThruPlay plan to compare with";
export const THRUPLAY_TIP = "ThruPlays from the Meta ad account. Plan: the campaign's planned ThruPlays (Social plan AA62), or at platform level its paid lines' planned ThruPlays, spread over the campaign's days. There is no plan for a single creator or piece, for a campaign with no planned Instagram ThruPlays, or in a workbook of version 0.6 or 0.7.";

/** The button in LinkTrace that reads the campaign's Google Sheet again (staff). */
export const LINKTRACE_REFRESH = "Refresh from the sheet";
