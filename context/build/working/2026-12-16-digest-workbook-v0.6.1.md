# Digest: social system campaign workbook v0.6.1, for the reporting build (KoLINKS)

16 December 2026, by a reading sub-agent; nothing else was changed. Read: column map and guide v0.6.1, report view v0.1 (amended 14 and 15 December), the template owner's notes, `CHANGES-FOR-V0.4.md`, `build/05-change-list.md` rows 40 to 44 ("row"), `build/08-card-changes-v0.4.md` ("08"), the strategy-system spine, handoff and working papers. **Both v0.6.1 workbooks were read cell by cell**; cells, rows, colours and formulas below are as in the files, which win over the papers (section H).

## A. The twelve tabs, in order

| Tab | For | Filled by |
|---|---|---|
| 1 Flow | Roles, 24 steps, rules; A1 holds the version text | Nobody |
| 2 Campaign | Brand, title, plan codes, audience, dates, budgets, state | KOL Planner; Digital Planner (B31 to B33, B35) |
| 3 Social plan | Rules, targets, creator rows, paid lines, ten checks | Formulas; Digital Planner (paid lines) |
| 4 Discovery | The discovery tool's creator export, pasted unchanged | KOL Planner |
| 5 KOL grid | One row per creator account | KOL Planner, KOL Executive |
| 6 Pieces | One row per agreed piece | KOL Executive; KoLINKS (light blue) |
| 7 Quality check | One row per content check | KOL Executive |
| 8 Digital ops | One row per boosted piece, with every name | Formulas |
| 9 Report | Plan against achieved, as pace | Formulas; KoLINKS (light blue) |
| 10 Brands, 11 Lists | Mayora's 48 brands; drop-downs, benchmarks, name parts | Planning Lead |
| 12 LinkTrace | Every code and post link LinkTrace recorded | LinkTrace; KoLINKS ignores it |

White = typed, grey = formula, yellow = standard, light blue (`DDEBF7`) = entered in KoLINKS and written back by it, or written by LinkTrace. KoLINKS writes only light blue cells. The Google Sheet is uploaded as .xlsx to both systems after each change; each upload replaces the plan.

## B. What the reporting system reads

KoLINKS reads everything below unless marked "not read". (T) team types; (F) formula; (LT) issued by LinkTrace, pasted; (K) entered in KoLINKS.

**Campaign** (labels in A, values in B)

| Cell | Field |
|---|---|
| B6 (T); B7 to B11 (F) | Brand; client, division, category, planning team, media mix |
| B14, B15 (T) | Campaign title (letters, digits, spaces, hyphens; 40 characters at most; fixed after the first upload); month the campaign starts |
| B16, B17 (T); B18, B19 (F) | Big idea, objective; readable name, file name |
| B22, B23, B24, B25 (LT) | Media plan code MP-YYMM-NNN (the parent); KOL plan code KC-YYMM-NNN; paid social plan code DP-YYMM-NNN; strategy code ST-YYMM-NNN (may be empty) |
| B26 (T); B29, B30 (F); B31 to B33 (T) | PO numbers; audience, cluster; target audience, audience size TikTok, Instagram |
| B34 to B36; B37 (T) | Brand on TV (B36 is the one used); platforms |
| B40, B41 (T); B42 (F) | Start date; weeks (6 at most); end date = start + weeks x 7 less 1 |
| B43, B44, B45 (T) | Budget for creators; budget for paid social (Rp, before tax); organic engagement rate target |
| B48 (T) | State: Planning, Live, Completed |
| B49 to B56 (T) | Client contact, brief date, three people; **B54 plan approved by the client on**; B55 last uploaded on; B56 notes |
| D21, B59 to B66 (F) | "Section 7", the LinkTrace checklist: B59 last processed; B60 to B63 plan codes, set-up codes, content codes, post links recorded; B64 lines refused; B65 marked live on; B66 verdict. **Not read** |

**Social plan** (header row 23)

| Cell | Field |
|---|---|
| I5 to I11 (yellow) | Rules: reach 60%; frequency 4 with TV, 8 without; TikTok paid 6-second rate 25%; organic share at least 20%; band 10%; own frequency |
| N5 to N11 (F) | Audience (larger platform); frequency; people reached; **N8 impressions**; N9 organic 1-second views; N10 paid 1-second views; N11 paid 6-second views if on TikTok |
| S5 to S11 (F) | Budgets: creators, planned on creators, paid, planned on paid lines, left; paid views to plan, planned |
| Rows 24 to 31 (F) | Creator rows by platform and size group: H creators, I posts, J planned 1-second views, M client cost, N cost per view |
| **Rows 32 to 61** (T) | **Paid lines, one per ad account campaign.** C platform (TikTok, Instagram); E objective (Views; Reach and frequency); F start; G end; M budget; N planned cost per view (TikTok per 6-second view, Instagram per 1-second view); P note; Q, R, S, T, U ad group demography, interest, geography, placement, note |
| Rows 32 to 61 (F) | I pieces boosted; J planned 1-second views (TikTok M / N / K; Instagram M / N); K 6-second rate; L planned 6-second views (TikTok, M / N); **O set-up code**; V buying (CPV, CPM, RF); **W campaign name**; **X ad group name** |
| Row 62; F65 to F74 (F) | Totals; the ten checks ("OK", the fault, or "Not yet") |

**KOL grid** (header row 22; data rows 23 to 222; summaries in rows 6 to 10 and 14 to 16)

| Col | Field |
|---|---|
| B (F); D, E (T) | **Creator key**; handle; platform |
| C, H, I, AN (F) | Name; followers; tier (Below Nano, Nano, Micro, Macro, Mega, Mega+, Mega++, Mega+++); size group (Mega, Macro, Micro, Nano) |
| J, K (F); F, G, L, M (T) | Median views, interaction rate; category, role, source of figures, deliverables |
| N, O (F); P, Q (T) | Pieces, posts; planned 1-second views, planned engagements |
| T, U, **V** (T); R, S, W (F) | Estimated price; creator's final rate (what Netlink pays); **client cost**. Benchmark cost per view; planned cost at the benchmark; planned cost per view = V / P |
| X, **Y**, Z, AA, AB (T) | Priority; **client status** (Waiting client, Approved, Rejected, Backup); vetting; date contacted; date replied |
| AC to AL (F) | Days to reply; posts on time; revision rounds; day 14 views and cost per view; final classification A to F; scores; rating 1 to 5 |
| AO (T); AP to AV (F) | Ease of working 1 to 5. In the plan; approved key; four more Discovery facts |

**Pieces** (header row 4; data rows 5 to 404; rows never sorted, inserted or deleted)

| Col | Field |
|---|---|
| B (T); C, D (F) | Creator key (approved creators only); name; piece number |
| **E** (F) | **Content code** |
| F, G, H (T) | Format (Video, Photo, Carousel, Story, Live); duration, seconds; brand shows at, seconds |
| I (F); J (T); K, L (F) | Planned 1-second views (the creator's P over live pieces); client review needed; brand in the first 10 seconds; can be boosted |
| M to V (T); W (T) | Storyline, draft, final, revision rounds; posting due (the planned posting date) |
| **X, Y** (T) | **Date posted; post link.** White since v0.6; the sheet is the master |
| Z, AA (F) | Posted on time; stage |
| AB, AC, AD (K) | Boosted (Yes, No, or empty = no decision yet); boost code; paid line (a set-up code from Social plan O32:O61) |
| **AE** (F) | **Creative name** |
| AF, AH; AG, AI (K) | Day 7, day 14 1-second views from the creator's screenshot (TikTok rounded to the thousand; Instagram's includes ad views); day 7, day 14 engagements |
| AJ (F); AK, AL (T) | Client cost of the piece (the creator's V over live pieces; spent on the day it posts); dropped (Yes); notes |

Cost columns are only KOL grid T, U, V and Pieces AJ. Paid spend is not in the workbook.

**Other tabs**

| Tab | Layout | KoLINKS |
|---|---|---|
| Discovery | Header row 4; rows 5 to 504; A to X the tool's 24 columns (B Username, C Platform, F Followers, G Interaction Rate, J Median Views, M Branded Median Views; D, E email and phone); Y key | Reads it: "size today" |
| Quality check | Header row 4; rows 5 to 604 | Later |
| Digital ops | Header row 4; rows 5 to 404; row n mirrors Pieces row n when boosted: B set-up code, C platform, D campaign name, E ad group name, F content code, G creator, H handle, I post link, J boost code, K creative name | Read only |
| Brands, Lists | Brands rows 5 to 72 (J = short form in names). Lists from row 4: tier bands A:B, benchmarks Q:S, name parts AC:AL | Not read |
| LinkTrace | B3:B10 summary (B8 campaign live on). Header row 13, rows 14 to 1000, one row per code: B code, H post link, I this upload, J recorded (Done, Not done) | Ignore; accept twelve tabs |

## C. Keys and matching

| Key | Cell | Built as | Example |
|---|---|---|---|
| Plan codes | Campaign B22 to B25 | Issued by LinkTrace after the client approves; never made in the sheet; KC and DP sit under MP | MP-2611-005 (invented) |
| Creator key | KOL grid B | Handle trimmed, lower case, no "@", ` \| `, platform as typed. Discovery Y lower-cases the platform: compare without regard to capitals | `sample_mega_01 \| TikTok` |
| Content code | Pieces E | KC code + `-C` + (row less 4), three digits | KC-2611-001-C007 = row 11 |
| Set-up code | Social plan O | DP code + `-S` + (row less 31), two digits | DP-2611-007-S02 = row 33 |
| Campaign name | Social plan W | `[mm/yy of F] <set-up code>_ID_<brand short form>_<title, words capitalised, no spaces>_<TT or IG>_<buying>` | `[11/26] DP-2611-007-S01_ID_Collagena_GlowMonth_TT_CPV` |
| Ad group name | Social plan X | `<set-up code>_<Q>\|<R>\|<S>\|<T>`, then `_<U>` if typed | `DP-2611-007-S01_F25-44\|BeautyHealth\|JavaSumatra\|Feed` |
| Creative name | Pieces AE | `KOL_<content code>_<G>s_Brand@<H>s` | `KOL_KC-2611-001-C001_15s_Brand@2s` |

| Join | Key |
|---|---|
| (i) Workbook and LinkTrace | The plan codes, then each content code and set-up code. Each system works the codes out again and refuses a file where one disagrees or has moved to another creator key |
| (ii) Piece and post link | The **content code** (Pieces E and Y on one row). LinkTrace refuses a later change of a recorded link. The Apify link table: content code, post link, platform, start (X), stop date |
| (iii) Piece and paid ad | The **content code inside the ad's name**, which must be the creative name. The **set-up code inside the campaign name** ties spend to the paid line. An ad that does not parse goes to an "unmatched ads" list (digital operations) |

## D. Definitions the dashboard must follow

"Ruling" = `CHANGES-FOR-V0.4.md` section 2.

| Point | Rule | Source |
|---|---|---|
| Impressions | People reached x frequency = N8, the governing target; an impression is a 1-second view | Ruling 27 |
| Reach | 60% of the audience of the larger platform; frequency 4 with TV, 8 without | Guide section 4 |
| Paid 1-second view | The ad's video views (TikTok), video plays (Instagram); the ad's impressions shown apart, never added | Row 40; report view j |
| Organic | Post total less paid, on both platforms. Organic share: at least 20% of impressions, no band | `CHANGES-FOR-V0.4` section 5; ruling 27 |
| Cost per view | Per 1-second view: organic = creator spend / organic views; paid = paid spend / paid views; blended = both / all | Ruling 28 |
| TikTok 6-second | Bought per 6-second view; planned at 25% of its 1-second views; its cost is a separate line; no organic 6-second figure | Rulings 27, 28; note v0.6 |
| Meta ThruPlay | Not in the workbook. The paid table holds ThruPlays (15-second complete views), cost per ThruPlay shown apart; the workbook basis is open (it would use Social plan row 12 and Report row 44) | Row 40; 08 line 276; note v0.6 section 4 |
| Engagements | Likes, comments, shares, saves; paid from named ad fields only; organic, paid, blended. Instagram daily reads "likes and comments only" until the screenshot | Ruling 14; report view k |
| Pace | Time elapsed = days elapsed / live days; goal elapsed = achieved / plan; pace = goal elapsed / time elapsed; on pace within 10% | Ruling 13 |
| Day 3 boost candidates | Posted, not dropped, not boosted, Pieces K and L = Yes; ranked by day 3 views / planned views; flagged above a setting starting at 3/14 | Ruling 16; 08 section 2.4; row 44 |
| Stop date | Daily from Pieces X to the later of the morning after the campaign end and after day 14, extended to a boost's end; ends at Completed | Ruling 25; 08 section 2.3; row 44 |
| A day; spend | A Jakarta calendar day (a 06:00 reading belongs to the day before); a piece's cost counts on the day it posts | `CHANGES-FOR-V0.4` section 5 |
| "Unchecked" mark | Every figure live; marked until a checked weekly report covers it. Unknown is empty or "Not yet in", never 0 | Row 42; report view h |
| Transparent client | A client setting, on for Mayora: its own brands live, client cost, spend, every cost per view, top and weakest content, challenges as the Planner writes them; never contacts, vetting, notes or other clients. Money before tax | Ruling 29; 08 section 2.5; row 44 |
| Storage | Readings stored by day; merged campaign table stored; an upload never blanks a value KoLINKS holds | Rulings 21 to 23 |

## E. The Report tab, and the dashboard view

| Rows | Block | Light blue (KoLINKS fills) |
|---|---|---|
| 5 to 14 | Header | B10 report type, B11 figures as of, B12 prepared by, B13 checked by, B14 file name |
| 17 to 22 | 1. Pace: live days, days elapsed, time elapsed, band B22 | None |
| 25 | Columns: A measure, B plan, C expected by now, D achieved, E goal elapsed, F pace, G status | |
| 26, 29 | Impressions against N8; blended 1-second views (D27 + D28) | None |
| 27, 28, 30 | Organic 1-second views; paid 1-second views; paid 6-second views (TikTok) | D27, D28, D30 |
| 31 to 36 | Engagements organic, paid, blended; the three engagement rates | D31, D32 |
| 37, 38, 39 | Pieces posted; creator spend; paid spend | D37, D38, D39 |
| 40 to 43 | Cost per 1-second view organic, paid, blended; cost per 6-second view, TikTok | D43 |
| 46 to 51; 54 to 57 | 3. By size group; 4. By platform | C pieces posted, E organic views, F paid views, I organic engagement rate |
| 60 to 260 | 5. By creator: **row 61 + n is KOL grid row 23 + n** | E organic views, F paid views, G engagement rate, J running classification |
| 262 to 265 | 6. The reading | B263, B264, B265 |

Report view v0.1 screens: cover; tiles; pace; plan against actual with the daily curve; top and weakest three pieces on organic views against plan; creator table with a source label per figure ("Rounded", "Fetched", "Creator screenshot", "TikTok One export", "Ad account"); platform summary; learnings and challenges; recommendation. The dashboard copies the Report row by row.

## F. v0.5 to v0.6.1: what changes the build

| Change | Consequence |
|---|---|
| No cell KoLINKS reads moved | No re-mapping |
| The sheet masters date posted and post link (Pieces X, Y white) | They arrive by upload; the entry screen shows them and keeps boosts and screenshots |
| Pieces AG, AI hold engagements | No organic 6-second field |
| Each upload compared with the last; a moved code refused; keys case-blind | An upload log: who, when, rows added, changed, dropped |
| LinkTrace tab, Campaign section 7, Flow A1 "version 0.6.1" | Ignore; accept twelve tabs; "version 0.6" still matches |
| YouTube out; prices before tax; Mark as live on LinkTrace | TikTok and Instagram only; label money before tax; live date not yet used |

## G. v0.7: PROPOSED, NOT YET BUILT (R1 to R5 agreed 16 December 2026)

No cell read today is to move; new fields go in empty rows or after the last column; Flow A1 will read "version 0.7".

| Proposed | Allow for |
|---|---|
| Campaign type (Standard, Event), event date, city, phases, attendance; per piece a phase and visit date; per creator account type, city, what the fee covers, package | Views by phase; optional columns after Pieces AL and KOL grid AV |
| Non-working media = client cost less planned views x tier benchmark, for creators with a visit (R1, R2); price score on working cost (R5) | Cost per view two ways: total, working only |
| Events keep the 60% rule and a paid line (R3); bundles on branded median views (R4); buzzer packages, one row per buzzer | More than 200 creators or 400 pieces: not stated |
| Combined deal: one creator, two platforms, one price | A cost split over two creator keys |
| Recommended, not ruled: boost fields AB to AD typed in the sheet; a views-correction factor. Open: Instagram stories (link dies in 24 hours); non-Mayora clients with a margin (R6) | The entry screen may only show the boost; a client setting |

## H. Open questions and contradictions

Files. In `04-kol-team/strategy-system/social-system/`: map = `03-COLUMN-MAP-v0.6.1.md`; guide = `01-WORKBOOK-GUIDE-v0.6.1.md`; view = `02-DASHBOARD-REPORT-VIEW-v0.1.md`; demo = `working/2026-12-15-demo-inputs-for-the-workbook.md`; flow = `working/2026-12-14-change-list-from-flow-alignment.md`. In `04-kol-team/system/`: CH = `CHANGES-FOR-V0.4.md`; 08 = `build/08-card-changes-v0.4.md`.

| # | Finding | File and line |
|---|---|---|
| 1 | Creative name example ends `_60s_Brand@2s`; the file and guide read `_15s_Brand@2s` | Map line 170; guide line 456 |
| 2 | Instagram Views is labelled CPM in the file; the operator said on 15 December that Instagram is bought at CPV or ThruPlay, CPM "is not allowed". The label is in every campaign name. IG or META also open | Map line 90; guide lines 676, 677; demo line 23 |
| 3 | Two bases for organic cost per view on the Report: row 40 uses spend consumed (Rp 29.9 in the example); sections 3 to 5 use the full client cost (Rp 32.3) | Report D40, H47 to H57, I61; guide lines 561, 587 |
| 4 | Paid "impressions (= paid 1-second views)" against "never added" | CH lines 85, 91 |
| 5 | Post link "entered in KoLINKS": replaced 14 December; test (d) and R28 need rewording | CH lines 48, 70 to 73, 145; 08 line 219 |
| 6 | Stop date in the map omits the boost extension and the Completed stop | Map line 192; 08 line 93 |
| 7 | Day 3 rule: 3/14 of plan (approved), above plan (guide), top 20 by organic views (meeting) | 08 line 96; guide line 680; flow line 18 |
| 8 | Pace screen omits impressions, the governing row | View line 49; map line 214 |
| 9 | Write-back not built (January); until then the sheet's blue cells, Digital ops tab and ratings stay empty | View line 148; guide lines 463, 675; 08 line 90 |
| 10 | Followers, post link and engagement split missing from the Report's creator block (Q12 unanswered) | View lines 139, 147; 08 line 282 |
| 11 | Report I54 and G60 say "Engagement rate" without "organic"; the map says KoLINKS reads "every tab except Step 4" (not a tab) | Map lines 188, 207 to 209 |
| 12 | Non-video Instagram formats have no view count or duration; a dropped piece re-spreads cost backwards | Guide lines 674, 672 |
| 13 | The example is "not test data", yet test (a) loads it (42 accounts, 46 pieces, 2 paid lines: the file matches) | Map line 36; CH line 145 |
| 14 | Reach: the workbook uses the larger platform only; the team was told "60% per platform" | Social plan N5; demo lines 57, 58 |
| 15 | Are "views" on the grid and screenshots instant views or 1-second views? Unchecked | `shared/08-LOOSE-ENDS.md` line 706 |
| 16 | Not stated: which "ten header cells" LinkTrace checks; how KoLINKS is to use the Mark as live date | Map line 42; note v0.6.1, row 6 |
