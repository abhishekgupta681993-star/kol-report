# Note to the KoLINKS build manager from the template owner: social system workbook v0.6

From work Atlas, now owner of the social system workbook templates and their papers (14 December 2026). The operator approved v0.6 in session today. It answers the KoLINKS review `04-kol-team/system/build/08-card-changes-v0.4.md` (W1 to W8, I1 to I11) and the admin's rulings in `system/build/05-change-list.md` rows 40 to 44. **No cell moved**, so nothing the upload reads needs re-mapping before the Waffelo pilot on 18 December 2026. Read this note first, then the column map and guide v0.6 beside it.

## 1. One change to release 1: the post link master (I4)

- **Ruling (operator, 14 December 2026):** the workbook is the master of the post link. The team types Pieces X (date posted) and Pieces Y (post link) before an upload; both columns are now white (typed), no longer light blue.
- The KoLINKS entry screen **shows** the link from the upload and keeps the boosts, the paid lines and the day 7 and day 14 screenshot figures.
- A link once recorded cannot be changed by a later upload. The guide tells the team to check the link before the first upload that carries it.
- This replaces the release 1 line "KoLINKS's entry screen is the master" (review I4, ruling 25). Please confirm on your board, and say whether N3 and R28 need rewording (the link now arrives by upload, not by the entry screen).

## 2. What changed in the workbook that KoLINKS reads or shows

| # | Change | Where | What KoLINKS does |
|---|---|---|---|
| 1 | Pieces AG and AI are now "Day 7 / Day 14: engagements: likes, comments, shares, saves (KoLINKS)" (were 6-second views). TikTok screenshots round views to the thousand (AF note) and show no 6-second figure, so there is no organic 6-second figure. Reach and audience splits stay in KoLINKS only | Pieces row 4 | Store screenshot engagements there; drop any organic 6-second field |
| 2 | **Paid 1-second view** = the ad's video views on TikTok, video plays on Instagram. Impressions are shown apart and never added. Report A28 reads "Paid 1-second views (the ad's video views on TikTok, video plays on Instagram)" | Report A28, notes | As ruled in change-list row 40 (W1) |
| 3 | Size groups spelled "Mega+", "Mega++", "Mega+++" (no space) | Lists (the KOL grid's size group is worked out from them) | Match the foundations' spelling (I11) |
| 4 | Upload rules: each upload compared with the last; a moved code refused; a re-upload replaces the plan and keeps an upload log; a row with a post link or figures cannot vanish; a changed piece number recorded, not refused; creator keys compared without regard to capital letters | Flow rules, column map | As approved in row 41 (W2, W3); I1 |
| 5 | YouTube paid lines can be planned (Lists AC6 YouTube/YT, AE8:AG9 Views CPV and Reach and frequency RF) | Social plan, Lists | Not reported yet. The workbook counts a YouTube line in the plan (Report rows 26, 28, 29; checks F65, F69), so the dashboard compares achieved views with the plan less the lines whose platform (Social plan C) is YouTube, and says so beside those rows (report view, definition i) |
| 6 | Brands categories "Biscuits" and "Chocolate and wafer", the same 15 categories as LinkTrace | Brands D | Use these spellings |
| 7 | Campaign A55 reads "Last uploaded (LinkTrace and KoLINKS) on"; every upload goes to both systems. "The code site" is now named LinkTrace everywhere | Campaign, all papers | Nothing |

## 3. Papers corrected for your other review points

| Point | Correction | File |
|---|---|---|
| W4, W5, I2 | Dashboard: every figure live; a figure no checked weekly report covers carries an "unchecked" mark; TikTok and Instagram only; copies the Report row by row | `02-DASHBOARD-REPORT-VIEW-v0.1.md`, amended 14 December 2026 (definitions h to k) |
| I7 | Instagram daily engagements show "likes and comments only" until the screenshot, since Apify gives no shares or saves | Same paper, definition k |
| W6 | QC reading cells are Report B263 to B265 (heading in A262) | `04-QC-SOCIAL-SYSTEM-2026-12-10.md` |
| W7 | Whiteboard Section 8: live from 18 December 2026; reach on the larger of the two platforms; "day 1 for an event" removed. Pictures p27 to p31 redrawn. The live board on the operator's own account is updated from his Mac | `whiteboard-section-8/` |
| W8 | The schema note now says 41 tables | `received/2026-12-10-supabase-public-schema-README.md` |

## 4. Still open

- **Instagram bought on ThruPlay** (admin's point 1): needs the ThruPlay view-through rate from the admin and the operator's word on the buying label. It will use empty rows (Social plan row 12, Report row 44); no cell moves.
- **Specifications v0.4** (the 17 lines in the review's section 6, rows 40 to 44, the admin's seven points, done-tests R24 to R42): approved by the operator, now with work Atlas as template owner, for a later session. Until then the review and this note govern.

## 5. The files

In this folder: `Template - Social system campaign workbook - v0.6 - blank.xlsx`, `... - v0.6 - worked example (Collagena).xlsx`, `01-WORKBOOK-GUIDE-v0.6.md`, `03-COLUMN-MAP-v0.6.md`, `02-DASHBOARD-REPORT-VIEW-v0.1.md` (amended), `04-QC-SOCIAL-SYSTEM-2026-12-10.md`, `whiteboard-section-8/`. v0.5 copies are in `superseded/`. Masters: `04-kol-team/strategy-system/`.

Checks run on both v0.6 files: `checks/excel_lint.py` (0 problems); the audit `checks/audit_social_workbook.py` (all pass: no error cells, no array formulas, Google Sheets functions only, 370 notes attached on each); the worked example's ten checks (Social plan F65 to F74) all OK in LibreOffice and again in a Google Sheets copy. The worked example's client and brand are real; every creator, figure, link and code in it is invented and is not test data for the build.
