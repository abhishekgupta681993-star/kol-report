# Social system campaign workbook v0.8: the column map for the two uploads

Version 0.8, approved by the operator on 17 December 2026 (v0.7: 16 December 2026; v0.6.1: 15 December 2026; v0.6: 14 December 2026). For LinkTrace (the code site, project 11) and KoLINKS (project 04). Replaces `03-COLUMN-MAP-v0.7.md` (in this folder as `Archive-03-COLUMN-MAP-v0.7.md`). The workbook is `Template - Social system campaign workbook - v0.8 - blank.xlsx`. It says which cells each upload reads, and the only cells a system may write. Read with the guide `01-WORKBOOK-GUIDE-v0.8.md`. The code site is named LinkTrace from 14 December 2026 (the operator).

### What changed in v0.8 (17 December 2026)

The change notes of 17 December 2026, part B (`04-kol-team/system/build/working/2026-12-17-change-notes-templates-and-linktrace.md`), with the operator's answers of that day: set-up codes come from LinkTrace (Q2, for the workbook), Instagram is bought per ThruPlay with CPM as an exception (Q5), ad preview screenshots are kept in LinkTrace with the set-up code (Q4). **Three cells LinkTrace checks change on purpose** (Social plan O23, W23, X23) and so does what Social plan O, W and X hold, so **LinkTrace must change before it takes a v0.8 file** (the note of 17 December 2026). No other cell either upload reads moved. Every new cell is listed in section 12.

1. **Flow A1 says "version 0.8".** LinkTrace's version setting stays "version 0.7" until its reader takes v0.8; campaigns on v0.7 finish on it.
2. **Set-up codes leave the workbook (B2).** Digital operations make them in LinkTrace, one per ad group, as many per paid line as needed (B4), again whenever a campaign or ad group is created or changed, also after go-live. LinkTrace makes the campaign and ad group names with them. In the workbook:
   - **Social plan O** holds the paid line's number, `Line 01` (row 32) to `Line 30` (row 61); header O23 "Paid line (number)". It is not a code.
   - **Social plan W** counts the set-up codes LinkTrace has recorded for the line, from the LinkTrace tab (rows with A `Set-up code`, a code in B, C `Social plan`, D = the line's row, I not `Dropped`, J `Done`); header W23 "Set-up codes made in LinkTrace (count)". LinkTrace writes the row in D as text; the count compares it as text.
   - **Social plan X** holds the plan's ad group parts, `<Q>|<R>|<S>|<T>` and `_<U>` when given, without a code; header X23 "Ad group parts (LinkTrace puts the set-up code in front)".
   - **Pieces AD** (KoLINKS, light blue) holds the paid line's number (`Line 01`), chosen from Social plan O; header AD4 "Paid line (KoLINKS)".
   - **Digital ops** B is the paid line, D the count of set-up codes (from W), E the ad group parts (from X). No campaign or ad group name is made in the workbook.
   - **Campaign B61** counts paid lines with at least one set-up code Done, against the paid lines (D61; a stopped line, budget 0, is not counted). Before the campaign is marked live, B66 reads "Not yet: ... paid line(s) wait for set-up codes", in no colour; after, a line with none is named in red.
3. **The ThruPlay plan (B1).** Social plan I12 (yellow, the Instagram paid ThruPlay rate, from digital operations, **empty in the template**: no figure is on file; it takes a share between 0 and 1); N12 paid ThruPlays if bought on Instagram (N10 x I12); S12 planned cost per ThruPlay; on each paid line Y (CPM exception), Z (ThruPlay rate), AA (planned ThruPlays), AB (the line's check); AA62 the total; Report row 44, paid ThruPlays (Instagram), with D44 light blue for KoLINKS.
4. **Instagram Views is bought per ThruPlay (CPV) by default** (Lists AG5 now `CPV`); `CPM` only when the planner types it in Social plan Y. On a CPV line N is the cost per ThruPlay and J = M / N / Z; on CPM or reach and frequency N stays per 1-second view and J = M / N. LinkTrace's buying map already takes CPV or CPM for Instagram Views.
5. **Dates (B3).** Campaign D40 checks the start date against the start month (B15) and the media plan code's month (B22, MP-YYMM); D42 notes a campaign that runs into the next month (the rule is open, Q9); each paid line's dates must sit inside Campaign B40 to B42 (Social plan AB). Check 17 in Social plan F81.
6. **Formulas changed in cells that did not move:** Social plan J32:J61 (Instagram per ThruPlay), V32:V61 (the exception), O, W, X as above; Campaign B61, D61, B66, D21; Digital ops D and E. The Report's rows 26 to 43 give the same plan values as v0.7.

### What changed in v0.7 (16 December 2026)

**No cell either upload reads moved.** New rows, new columns after the last one, one new tab. The operator's yes of 16 December 2026 to the list in `working/2026-12-15-event-and-package-flow-proposal.md`, section 8. Every new cell is listed in section 11.

1. **Flow A1 says "version 0.7".** LinkTrace's version setting moves to "version 0.7". Campaigns already running on v0.6.1 finish on it (the operator, 16 December 2026): each upload takes "version 0.7", and also "version 0.6" until he closes it. A v0.6.1 file has none of the cells in section 11.
2. **A thirteenth tab, Buzzers**, after LinkTrace. Neither upload reads it. LinkTrace's upload checks only that its eleven tabs are present (read in its code on main, commit 91760f9), so an extra tab is not refused.
3. **KOL grid AW to BW** (27 columns after AV) and **Pieces AM to AQ** (5 columns after AL). Optional for both uploads.
4. **The client cost in the plan is KOL grid BS**, worked out: V for an ordinary creator, the split of a combined deal, or a bundle's share. Every formula that read V now reads BS. **KoLINKS should read BS in place of V** as the creator's client cost; for a creator with one row and no bundle the two are equal. V stays typed where it was.
5. **Formulas changed in cells that did not move** (values unchanged for an ordinary campaign): KOL grid G6:G9, G14:G15, O, W, AF, AG, AJ; Pieces I, AJ; Social plan M24:M31, J62, M62, S6, F67, F68 (label P6 now reads "Planned on creators and buzzer packages, Rp"); Report B38 (creator spend in the plan: S6 less the buzzer packages, so creators only, as before) and H61:H260. Report rows 26 to 43 give the same values as v0.6.1 in every campaign.
6. **Campaign section 8, rows 68 to 77; Social plan checks 11 to 16 in F75:F80 and Step 6 in rows 82 to 86; Report section 7 in rows 267 to 289; Lists Z26:AA26 and AN:AS.** Neither upload reads them yet.

### What changed in v0.6.1 (15 December 2026)

**No cell either upload reads moved.** The operator's rulings of 15 December 2026; the note to LinkTrace of that day (`11-code-site/from-the-workshop/00-NOTE-FROM-THE-TEMPLATE-OWNER-v0.6.1-2026-12-15.md`) has the detail.

1. **YouTube out.** Social plan C32:C61 offers TikTok and Instagram only (Lists AC4:AC5). Lists AC6:AD6 and AE8:AG9 (and AL8:AL9) are empty. The V and W formulas are unchanged (they still read AG4:AG9, AL4:AL9 and AC4:AD6, now partly empty). LinkTrace needs no YouTube buying rule; it keeps YouTube for the media plan.
2. **A twelfth tab, LinkTrace** (section 10), empty in the template, written by LinkTrace at each upload in a fixed layout. LinkTrace's upload allows it and ignores its contents; KoLINKS ignores it.
3. **Campaign section 7, rows 58 to 66, and D21**: worked out from the LinkTrace tab. Neither upload reads them.
4. **Flow A1 says "version 0.6.1"**, which a "version 0.6" setting on LinkTrace still takes. Flow steps 14 and 15, the tabs list and the upload rule changed (the tabs list gains a LinkTrace line, so the rules below it move down one row; neither upload reads the Flow tab beyond A1).
5. **Prices are before tax** (notes only).
6. The colour key on every tab reads "Blue: entered in KoLINKS, or written by KoLINKS or LinkTrace".

### What changed in v0.6 (14 December 2026)

**No cell moved** between v0.5 and v0.6: only labels, colours, notes, lists and one formula cell (Campaign D14) changed. A reader of v0.5 needs only these changes:

1. The code site is named LinkTrace everywhere.
2. Campaign A15 reads "Month the campaign starts (any date in it)"; A55 reads "Last uploaded (LinkTrace and KoLINKS) on".
3. Campaign B14, the title: only letters, digits, spaces and hyphens, at most 40 characters. D14 is worked out and warns "Check the title: ..." when the rule is broken. LinkTrace refuses such a title; the titles of the KC and DP codes on LinkTrace must equal B14.
4. KC (B23) and DP (B24) are social system codes, issued for this workbook, never shared with a media plan's lines. The strategy code (B25), like the other three, is issued by LinkTrace only after the client approves.
5. Size groups are spelled Mega+, Mega++, Mega+++ (no space).
6. Pieces X (date posted) and Y (post link) are white typed cells, typed by the KOL Executive on posting, before the upload that carries them (the operator, 14 December 2026). The sheet is the master of post links.
7. Pieces AG and AI hold day 7 and day 14 engagements (likes, comments, shares, saves), light blue, written back by KoLINKS. No organic 6-second figure is kept.
8. A paid 1-second view is the ad's video views on TikTok and its video plays on Instagram. Report A28 says so.
9. The upload rules: moved codes refused by both systems, an upload log in KoLINKS, case-blind creator keys (section 0, rule 5, and section 7).
10. The dashboard: every figure live, an "unchecked" mark until a checked weekly report covers it (section 9).
11. YouTube (YT) for paid lines: Lists AC4:AD6, AE4:AG9 and AL4:AL9; Social plan C32:C61, V and W (section 2). Withdrawn in v0.6.1.
12. LinkTrace may hand back the uploaded file with one added tab named "LinkTrace" (rule 6). From v0.6.1 the template carries the tab.
13. Brands categories "Biscuits" and "Chocolate and wafer", matching LinkTrace's list of 15.
14. The worked example says its client and brand are real (Mayora, Collagena) and everything else is invented.
15. Flow A1 says "version 0.6"; step 15 types and checks X and Y before the upload. The admin must set the version text on LinkTrace's Settings screen (version cell Flow A1, contains "version 0.6"). The cells LinkTrace checks are otherwise unchanged: Campaign A6, A14, A22 to A25, A40, A42, A54 and the ten header cells.

**The worked example** (`... - worked example (Collagena).xlsx`): the client and brand are real (Mayora, Collagena); every creator, handle, figure, link, code, PO number and name is invented. It is for teaching only, **not test data for a build**. Its figures are unchanged from v0.5 except Pieces AG and AI, which now hold engagements. It is **one moment**: a week 3 report as of 20 November 2026, campaign Live, last upload 20 November. It has one dropped piece, whose creator is set to Rejected. Its light blue cells are filled as KoLINKS would fill them. Both delivered files **carry their calculated values** (recalculated in LibreOffice after building).

## 0. Rules for both uploads

1. **Colours.** White is typed by a person. Grey is worked out by formulas. Yellow is a standard (Mayora's or Netlink's). Light blue (`DDEBF7`) is entered in KoLINKS or written by it, or written by LinkTrace (the LinkTrace tab only). KoLINKS writes **only light blue cells**, and only those this file gives it. LinkTrace writes none of the team's cells (rule 6). Pieces X and Y are white from v0.6: typed by the team.
2. **The file.** The team keeps each campaign's workbook as a shared **Google Sheet** made from this template (the operator, kickoff of 10 December 2026) and uploads it as .xlsx (File, Download, Microsoft Excel). A file from Google Sheets or Excel carries its calculated values.
3. **Check the template.** Flow A1 contains the version set on the Settings screen, always the version the team must use now ("version 0.8" once LinkTrace reads v0.8; until then "version 0.7"; earlier text kept for the record: "version 0.6", which v0.6 and v0.6.1 both pass; "version 0.7" when v0.7 is released); the eleven named tabs are present (Flow, Campaign, Social plan, Discovery, KOL grid, Pieces, Quality check, Digital ops, Report, Brands, Lists), and a twelfth tab named exactly "LinkTrace" (carried by the template from v0.6.1) is allowed (rule 6) and ignored; the header rows hold the labels of this file (Social plan row 23, Discovery row 4, KOL grid row 22, Pieces row 4, Quality check row 4, Digital ops row 4, Report row 25; Campaign by its labels in column A). Refuse a file that does not match. The cells LinkTrace checks are unchanged in v0.6 and v0.6.1: Campaign A6, A14, A22 to A25, A40, A42, A54 and the ten header cells (no cell moved; only the labels of A15 and A55 changed, and LinkTrace does not check them).
4. **Read values, and work out the codes yourself.** Read calculated values. The workbook is not locked, so each system also works out every code and key from its parts (section 6) and refuses the file, naming the cells, where a cell disagrees.
5. **Every change goes to both systems, and replaces the plan.** Each upload goes to LinkTrace and to KoLINKS (the operator, 11 December 2026), and a re-upload replaces the plan held there. KoLINKS keeps an upload log: who, when, rows added, changed and dropped. Both systems compare the upload with the last one and refuse a moved code (a code that now has another creator key, or whose row is empty), naming both rows. A row that has a post link or figures cannot vanish. LinkTrace records a changed piece number rather than refusing it. Creator keys are compared without regard to capital letters (KOL grid B keeps the platform as typed; Discovery Y lower-cases it).
6. **Written back.** LinkTrace writes **only the LinkTrace tab** (section 10), never the team's own cells (the operator, 14 and 15 December 2026). At each upload its preview shows which codes it already holds and which are new; on submit it records the new ones, writes the tab (every code and post link, This upload, Done or Not done) and gives the workbook back in the same template with nothing else changed, using its XML-level writer (`lib/upload/xlsx-write.ts`). The team keeps that copy. A v0.6 file has no LinkTrace tab: LinkTrace adds it. Next: the team pastes the Google Sheet's link and LinkTrace writes the tab straight into that file. Both systems ignore the tab when they read an upload. KoLINKS writes its light blue cells back into the workbook when that is built; until then it offers a download of the report (the kickoff's fallback).

## 1. Campaign tab (values in column B)

| Cell | Field | Kind | Read by |
|---|---|---|---|
| B6 | Brand (from the Brands list) | Typed | Both |
| B7 to B11 | Client, division, category (from Brands D: LinkTrace's list of 15, including "Biscuits" and "Chocolate and wafer"), Netlink planning team, media mix 2027 | Worked out | KoLINKS |
| B14 | Campaign title (short): only letters, digits, spaces and hyphens, at most 40 characters | Typed | Both (the title in names). LinkTrace refuses a title that breaks the rule; the KC and DP titles on LinkTrace must equal B14 |
| D14 | Title check: "Check the title: ..." when B14 breaks the rule | Worked out | |
| B15 | Month the campaign starts (any date in it) | Typed | KoLINKS |
| B16, B17 | Big idea, objective | Typed | KoLINKS |
| B18, B19 | Readable name, file name | Worked out | Both |
| **B22** | **Media plan code** MP-YYMM-NNN | Pasted from LinkTrace | Both: in the register and live |
| **B23** | **KOL plan code** KC-YYMM-NNN: a social system code, issued for this workbook, never shared with a media plan's lines | Pasted | Both: under B22 |
| **B24** | **Paid social plan code** DP-YYMM-NNN: a social system code, issued for this workbook, never shared with a media plan's lines | Pasted | Both: under B22 |
| **B25** | **Strategy code** ST-YYMM-NNN: issued by LinkTrace, like the other three, only after the client approves | Pasted; may be empty (a plan with no deck) | Both |
| B26 | PO numbers | Typed | KoLINKS |
| B29, B30 | Audience (Mayora's standard), main cluster | Worked out | KoLINKS |
| B31 | Target audience as set in the platforms' tools | Typed (Digital Planner) | KoLINKS |
| B32, B33 | Audience size, TikTok and Instagram (people) | Typed (Digital Planner) | KoLINKS |
| B34, B35, B36 | Brand on TV: from the media mix; this campaign (overrides); used | Worked out, typed, worked out | KoLINKS |
| B37 | Platforms | Typed | Both |
| B40, B41, B42 | Start date, weeks, end date | Typed, typed, worked out | Both (KoLINKS: the fetch stops after the end, section 8) |
| B43, B44 | Budget for creators, budget for paid social (Rp) | Typed | KoLINKS |
| B45 | Engagement rate target (organic) | Typed | KoLINKS |
| B48 | Campaign state: Planning, Live, Completed | Typed | KoLINKS (Completed: the creator database is worked out again) |
| B49 to B53 | Client contact, brief date, KOL Planner, KOL Executive, Digital Planner | Typed | KoLINKS |
| B54 | Plan approved by the client on | Typed | Both: no codes before it, and LinkTrace refuses an upload without it (only the approved plan is uploaded) |
| B55, B56 | Last uploaded (LinkTrace and KoLINKS) on; notes | Typed | KoLINKS (B56) |
| D21, B59 to B66 | Section 7, the LinkTrace check (and its verdict in D21) | Worked out from the LinkTrace tab | Neither |

## 2. Social plan tab

**Rules (yellow), I5 to I12:** I5 reach share of the audience (60%); I6, I7 frequency with and without TV (4, 8); I8 TikTok paid 6-second view rate (25% of impressions); I9 organic share of impressions (at least 20%); I10 on-target band (plus or minus 10%); I11 own frequency (typed, optional); **I12 Instagram paid ThruPlay rate** (v0.8; empty until the admin or digital operations give it; the worked example types an invented 20%).

**Targets (worked out), N5 to N11:** N5 audience (the larger platform); N6 frequency used; N7 people reached; **N8 impressions** (= 1-second views; the governing target, the operator, 11 December 2026); N9 organic 1-second views (creators) = N8 x I9; N10 paid 1-second views = N8 less N9; N11 paid 6-second views if bought on TikTok = N10 x I8; **N12 paid ThruPlays if bought on Instagram = N10 x I12** (v0.8; empty while I12 is empty).

**Budget (worked out), S5 to S11:** S5 creators budget; S6 planned on creators; S7 paid budget; S8 planned on paid lines; S9 left to plan; S10 paid 1-second views to plan; S11 paid 1-second views planned; **S12 planned cost per ThruPlay**, Instagram lines bought on CPV: their M / their AA (v0.8).

**Step 5 (header row 23).**

| Rows | What | Columns |
|---|---|---|
| 24 to 31 | Creator rows, one per platform and size group, worked out from the KOL grid (creators Approved or Waiting client) | C platform, D size group, F start, G end, H creators, I posts, J planned 1-second views, M budget (client cost), N cost per 1-second view |
| 32 to 61 | **Paid lines**, one per ad account campaign | A No; **C platform** (typed: TikTok or Instagram, chosen from Lists AC4:AC5); E objective (typed: Views, Reach and frequency); F start, G end (typed); I pieces boosted (worked out); J planned 1-second views (worked out: TikTok = M / N / K; Instagram on CPV = M / N / Z; Instagram on CPM or reach and frequency = M / N); K 6-second view rate (TikTok only); L planned 6-second views (TikTok only: M / N); **M budget** (typed); **N planned cost per view** (typed: TikTok per 6-second view; Instagram per ThruPlay on CPV, per 1-second view on CPM or reach and frequency); **O paid line number** (worked out, `Line 01` to `Line 30`; v0.8, no longer a set-up code); P note; **Q demography, R interest, S geography, T placement** (typed, from the Lists); U ad group note (optional); V buying (worked out from Lists AG4:AG9 matched on the keys in AL4:AL9: TikTok and Views = CPV; Instagram and Views = CPV (per ThruPlay), or CPM when Y says CPM; Reach and frequency = RF on both); **W set-up codes recorded in LinkTrace for the line** (worked out from the LinkTrace tab; v0.8); **X ad group parts** (worked out, without a code; v0.8); Y CPM exception (typed, Instagram Views only); Z ThruPlay rate (Instagram only, from I12); AA planned ThruPlays (Instagram only: M / N on CPV, J x Z otherwise); AB the paid line's check |
| 62 | Totals | H, J, L, M, AA (planned ThruPlays, v0.8) |
| 65 to 74 | The ten checks (column F): "OK" within the 10% band, or what is wrong; "Not yet" for the codes until B54 | Read by KoLINKS to show the plan's state |
| 75 to 81 | Checks 11 to 16 (v0.7) and **check 17** in F81 (v0.8: dates against the start month, the media plan code and the campaign; the ThruPlay rate) | Optional for KoLINKS |

**YouTube** (v0.6.1): not in the social workbook. YouTube is planned in Mayora's TV system; LinkTrace keeps it for the media plan and needs no YouTube buying rule for this workbook. A v0.6 file carrying a YouTube paid line: LinkTrace refuses the line ("YouTube is planned in the media plan, not in the social workbook").

**Read by LinkTrace:** rows 32 to 61, columns C, E, F, G, M, N, O, Q to X (from v0.8 O is the line number, W a count and X the parts; LinkTrace reads Y to AB only if it wants the ThruPlay plan). **Read by KoLINKS:** rows 5 to 12 and 24 to 62, all columns.

## 3. Discovery tab (rows 5 to 504, header row 4)

The KOL discovery tool's creator export, pasted unchanged into A to X (Name, Username, Platform, Email, Phone Number, Followers, Interaction Rate, Brand Fit, Product Fit, Median Views, Median Likes, Median Comments, Branded Median Views, Branded Median Likes, Branded Median Comments, Branded Interaction Rate, Organic Median Views, Organic Median Likes, Organic Median Comments, Organic Interaction Rate, Branded Content %, Branded to Organic Ratio, Guidelines Met, Guidelines Not Met); creators the tool lacks are added by hand at the bottom. Y is the key, worked out: username without "@", lower case, " | ", platform lower case. **Read by KoLINKS** (for the creator database's "size today" and the campaign management upload, which takes the same export; the operator, 11 December 2026). Not read by LinkTrace. It holds contact details: the sheet is shared only with the campaign's team.

## 4. KOL grid tab (one row per creator account, rows 23 to 222, header row 22)

| Col | Field | Kind | Read by |
|---|---|---|---|
| B | **Creator key**: handle without "@", lower case, " \| ", platform as typed (e.g. `sample_mega_01 \| TikTok`). Discovery Y lower-cases the platform, so both systems compare creator keys without regard to capital letters | Worked out from D and E | Both |
| C | Name (from Discovery; "Add to the Discovery tab" if not found) | Worked out | Both |
| D, E | Handle, platform | Typed | Both |
| F, G | Category, role (persona) | Typed | KoLINKS |
| H | Followers (Discovery) | Worked out | KoLINKS |
| I | Tier (from followers: Below Nano, Nano, Micro, Macro, Mega, Mega+, Mega++, Mega+++) | Worked out | KoLINKS |
| J, K | Median views, interaction rate (Discovery) | Worked out | KoLINKS |
| L | Source of the figures | Typed | KoLINKS |
| M | Deliverables as agreed | Typed | KoLINKS |
| N, O | Pieces, posts (from Pieces) | Worked out | KoLINKS |
| P, Q | Planned 1-second views, planned engagements | Typed | KoLINKS |
| R, S | Client's benchmark cost per 1-second view; planned cost | Worked out | KoLINKS |
| T, U | Estimated price; creator's final rate | Typed | KoLINKS |
| V | **Client cost** (Mayora: equal to the rate, no margin). From v0.7 the cost to read is **BS** (section 11): equal to V for an ordinary creator; V is empty on the second row of a combined deal and ignored for a bundle across campaigns | Typed | KoLINKS |
| W | Planned cost per 1-second view | Worked out | KoLINKS |
| X | Priority (P1, P2) | Typed | KoLINKS |
| Y | **Client status**: Waiting client, Approved, Rejected, Backup | Typed | Both |
| Z | Vetting: Pass, Fail, Not checked (KOL operations, before any price) | Typed | KoLINKS |
| AA, AB, AC | Date contacted, date replied, days to reply | Typed, typed, worked out | KoLINKS |
| AD, AE | Posts on time, average revision rounds | Worked out | KoLINKS |
| AF, AG | 1-second views on the day 14 screenshots; cost per view on them (only once every posted piece has its day 14 figure) | Worked out | KoLINKS |
| AH | Classification (A to F on the cost per 1-second view) | Worked out | KoLINKS |
| AI to AL | SLA, price and result scores; rating 1 to 5 | Worked out | KoLINKS |
| AM | Notes | Typed | KoLINKS |
| AN | Size group (Mega, Macro, Micro, Nano; every Mega tier, Mega+ to Mega+++, counts as Mega) | Worked out | Both |
| **AO** | **Ease of working, 1 to 5** (the team's view; 5 easiest) | Typed (KOL Planner) | KoLINKS (creator database) |
| AP | In the plan (Approved or Waiting client) | Worked out | KoLINKS |
| AQ | Approved key (the Pieces creator list) | Worked out | |
| AR to AV | Row in Discovery; branded median views; branded content %; product fit; guidelines not met | Worked out | KoLINKS |

## 5. Pieces tab (one row per piece, rows 5 to 404, header row 4)

| Col | Field | Kind | Read by |
|---|---|---|---|
| B | Creator key (only creators the client approved) | Typed (drop-down) | Both |
| C, D | Name; piece number | Worked out | Both |
| **E** | **Content code** `<KC>-CNNN` (section 6) | Worked out | Both |
| F, G, H | Format; duration, seconds; brand shows at, seconds | Typed | Both |
| I | Planned 1-second views | Worked out | KoLINKS |
| J | Client review needed | Typed | KoLINKS |
| K, L | Brand in the first 10 seconds (H at 10 or less); can be boosted | Worked out | KoLINKS (boost candidates) |
| M to V | Storyline, draft, final: dates, links, client's answers; revision rounds | Typed | KoLINKS |
| W | Posting due | Typed | Both |
| **X** | **Date posted**: typed on posting, before the upload that carries it (the operator, 14 December 2026) | Typed (team) | KoLINKS (it starts reading the post from this date) |
| **Y** | **Post link**: typed on posting, before the upload that carries it. LinkTrace records it against the content code; Apify (for KoLINKS) uses that table to decide which posts to fetch. Once recorded, a later upload cannot change it (LinkTrace refuses it): check it before the first upload that carries it | Typed (team) | Both |
| Z, AA | Posted on time; stage | Worked out | KoLINKS |
| **AB, AC, AD** | **Boosted; boost code; paid line** (from v0.8 the line's number, `Line 01`, chosen from Social plan O; not a set-up code) | **Light blue: entered in KoLINKS** | KoLINKS holds them |
| AE | **Creative name** `KOL_<E>_<G>s_Brand@<H>s` | Worked out | Both |
| AF, AH | Day 7 and day 14: 1-second views (TikTok's screenshot rounds to the thousand: 61.7K is typed as 61,700; Instagram's includes views from ads) | Light blue: typed in KoLINKS with the screenshot | KoLINKS holds them |
| AG, AI | Day 7 / Day 14: engagements: likes, comments, shares, saves (KoLINKS). TikTok's screenshot shows no 6-second figure, so no organic 6-second figure is kept | Light blue: typed in KoLINKS with the screenshot, written back by KoLINKS | KoLINKS holds them |
| AJ | Client cost of this piece | Worked out | KoLINKS |
| **AK** | **Dropped** (Yes) | Typed | Both |
| AL | Notes | Typed | KoLINKS |

For the light blue columns KoLINKS is the master: an upload never overwrites a value KoLINKS holds with an empty cell. For post links the sheet is the master (Y): the KoLINKS entry screen shows them and keeps the boosts and screenshots.

## 6. The codes and names made in the sheet (flow B, the operator, 11 December 2026; set-up codes and campaign and ad group names moved to LinkTrace on 17 December 2026)

| What | Where | Made as | Example |
|---|---|---|---|
| Content code | Pieces E | `<KC>-C` and the row less 4, three digits | KC-2611-001-C007 is row 11 |
| Paid line number | Social plan O | `Line ` and the row less 31, two digits (v0.8; not a code) | `Line 02` is row 33 |
| Set-up code | **LinkTrace**, made by digital operations (v0.8) | Under the DP code, one per ad group, as LinkTrace's restored set-up flow makes it (change note A3); recorded on the LinkTrace tab with D = the line's row | `DP-2611-007-S03` (invented, a second ad group on line 1) |
| Campaign name | **LinkTrace** (v0.8; until v0.7 Social plan W) | As before, made by LinkTrace with the set-up code: `[` start date as mm/yy `] <set-up code>_ID_<brand short form, Brands J>_<title, each word capitalised, spaces removed>_<platform short form, Lists AD4:AD5: TT or IG>_<buying, V>` | `[11/26] DP-2611-007-S01_ID_Collagena_GlowMonth_TT_CPV` |
| Ad group name | **LinkTrace** (v0.8; Social plan X now holds the parts only) | `<set-up code>_` and the parts in Social plan X: `<Q>\|<R>\|<S>\|<T>` and `_<U>` when a note is given | `DP-2611-007-S01_F25-44\|BeautyHealth\|JavaSumatra\|Feed` |
| Creative name | Pieces AE | `KOL_<content code>_<G>s_Brand@<H>s` | `KOL_KC-2611-001-C001_60s_Brand@2s` |

Rules: never delete, sort or insert rows on Pieces or in the paid lines; drop a piece with AK = Yes; leave an unused paid line with a note. The four plan codes (ST, MP, KC, DP) and, from v0.8, the set-up codes are never made in the sheet. The name parts (short forms, buying, the four ad group lists) must match LinkTrace's lists: copy them into Lists AC to AK (platforms and short forms AC4:AD5; buying AE4:AG7 with keys AL4:AL9), and the site's check refuses a name that does not parse.

## 7. Checks an upload makes

1. The template (rule 3: the version set on LinkTrace, the eleven named tabs present, the twelfth, "LinkTrace", allowed and ignored); B22 in the register and live; B23 and B24 under it; B25, if given, the strategy code of B22.
2. Every Pieces row with a creator key has a content code equal to the one worked out; unique in the file; the creator key exists on the KOL grid.
3. Both systems compare the upload with the last one: a code recorded before still points to the same creator key (compared without regard to capital letters) and its row is not empty; otherwise it is a moved code and the upload is refused, naming both rows. A row that has a post link or figures cannot vanish. LinkTrace: a dropped code does not come back; B23 has not changed; a set-up code recorded before has the same platform; a changed piece number is recorded, not refused; a post link recorded before is unchanged (a later upload cannot change it). KoLINKS logs the upload (who, when, rows added, changed, dropped).
4. LinkTrace: B14 keeps the title rule (letters, digits, spaces and hyphens, at most 40 characters) and equals the titles of the KC and DP codes on LinkTrace. Every name it reads from the sheet (AE; until v0.7 also W and X) parses by the site's patterns and its parts are in the site's lists; refuse a name that does not, naming the row.
5. KoLINKS: a boosted piece (entered in KoLINKS) has K = Yes and a paid line that exists in Social plan O (from v0.8 a line number such as `Line 01`).
7. From v0.8, LinkTrace: a paid line's dates sit inside the campaign's (Campaign B40 to B42), and the campaign starts in the media plan code's month; the workbook shows the same on Campaign D40 and Social plan AB. The rule for a campaign that crosses a month is open (Q9).
6. KoLINKS: each creator on the KOL grid is found in the creator database by handle (without "@") and platform; a blacklisted creator is flagged, not refused.

## 8. The two systems, side by side

| | LinkTrace | KoLINKS |
|---|---|---|
| When | Every upload | Every upload, and the entry screen in between |
| Reads | Campaign B6, B14, B19, B22 to B25, B37, B40, B42, B54; Social plan paid lines; KOL grid B to E, Y; Pieces B to H, W, Y, AE, AK | Every tab except Step 4, Brands and Lists |
| Records | All codes and names in its table (the plan codes it issued; the sheet's content codes; from v0.8 the set-up codes digital operations make there, with the campaign and ad group names and the ad preview screenshot; the creative names), with the creator key, piece number and post link (a changed piece number is recorded, not refused) | The plan in Supabase (campaign, targets, creators, pieces, paid lines), replacing the last upload, and the upload log (who, when, rows added, changed, dropped) |
| Entered there | From v0.8: set-up codes, by digital operations, with the ad preview screenshot | Boost (yes, paid line, boost code), day 7 and day 14 figures with the screenshot. The entry screen shows the post links from the upload |
| Writes into the file | Nothing in the team's cells; only the LinkTrace tab (section 10), in the copy it hands back, and later straight into the Google Sheet (rule 6) | When built: Pieces AB to AD, AF to AI and the Report's light blue cells. Until then: a download of the report |
| The fetch | Its table of post links tells Apify which posts to fetch | Apify reads each post link from its posting date (Pieces X) until the later of the campaign end (B42) and the posting date plus 14 days |

## 9. Report (KoLINKS's light blue cells)

| Cells | What |
|---|---|
| B10 to B14 | Report type, figures as of, prepared by, checked by, file name |
| D27 | Organic 1-second views to date |
| D28 | Paid 1-second views to date (A28: "Paid 1-second views (the ad's video views on TikTok, video plays on Instagram)"). This is the figure subtracted from a post's total to give organic; the ad's impressions as the platform counts them are shown apart on the dashboard and never added |
| D30 | Paid 6-second views to date (TikTok) |
| **D44** | **Paid ThruPlays to date (Instagram)** (v0.8; row 44 was empty; section 3 still starts at row 45) |
| D31, D32 | Engagements to date, organic and paid (likes, comments, shares, saves only) |
| D37 | Pieces posted |
| D38 | Creator spend: client cost consumed (a piece's share on the day it posts) |
| D39 | Paid spend to date |
| D43 | Cost per 6-second view, TikTok paid, to date |
| C, E, F, I of rows 47 to 51 | By size group (Mega, Macro, Micro, Nano, Total): pieces posted, organic 1-second views, paid 1-second views, organic engagement rate |
| C, E, F, I of rows 55 to 57 | By platform (TikTok, Instagram, Total): the same |
| E, F, G, J of rows 61 to 260 | By creator: **row 61 + n is KOL grid row 23 + n**, fixed (a creator not Approved leaves its row blank): organic and paid 1-second views and organic engagement rate to date; J the running classification on the organic cost per 1-second view to date |
| B263 to B265 | The reading (what worked, what to change, decisions): written in KoLINKS by the KOL Planner |

Everything else (D26 impressions against the target, the blended rows, the three engagement rates, the three costs per 1-second view, time elapsed, goal elapsed, pace, status) is worked out by the workbook, with the rules the dashboard also uses: time elapsed = days elapsed to the "figures as of" date / live days; goal elapsed = achieved / plan; pace = goal elapsed / time elapsed; on pace within 10%.

**The dashboard** (v0.6). The dashboard copies the Report row by row: row 26 against the target in Social plan N8, rows 27 to 30 against the planned lines. Every figure is live; a figure not yet covered by a checked weekly report carries an "unchecked" mark. TikTok and Instagram only; X and Threads later. Instagram's daily engagements read "likes and comments only" until the screenshot is in (Apify gives no shares or saves).

## 10. LinkTrace tab (written by LinkTrace; new in v0.6.1)

Values only, never formulas; light blue throughout; empty in the template. Layout fixed in the note to LinkTrace of 15 December 2026, Part B. Campaign section 7 counts the exact words in columns I and J, so neither side changes them alone.

| Cells | Holds |
|---|---|
| A1 | `LinkTrace: what LinkTrace has recorded for this campaign. Written by LinkTrace; do not type in this tab.` |
| A3:A10 / B3:B10 | Campaign title; Workbook version read; Last processed on (`15 December 2026, 14:05 WIB`); Processed by; How it came (`Upload` or `Google Sheets link`); Campaign live on; Marked live by; PO numbers recorded (B3:E3 to B10:E10 merged) |
| Row 13 | Kind, Code, Tab, Row, Campaign name, Ad group name, Creative name, Post link, This upload, Recorded in LinkTrace, First recorded on, Last changed on, Note |
| Rows 14 to 1000 | One row per code, cleared before each write: plan codes, then set-up codes by paid line (from v0.8 made in LinkTrace: C `Social plan`, **D the paid line's row**, so a line with several ad groups has several rows with the same D; the Social plan's W counts them), then content codes in Pieces order. A: `Plan code`, `Set-up code`, `Content code`. I: `New`, `Unchanged`, `Changed`, `Dropped`, `Refused`. J: `Done`, `Not done`. K, L: dates as text (`15 December 2026`). A dropped code: Dropped, Done, note `Cancelled in LinkTrace`. A refused line: Refused, Not done, the reason. Styled to row 450 in the template |

What Campaign section 7 works out from it: B60 plan codes in B22:B25 listed Done; B61 (v0.8) paid lines (Social plan C32:C61 filled) with at least one set-up code Done (Social plan W above 0); B62 content codes (Pieces E5:E404, starting KC-) listed Done; B63 post links (Pieces Y) listed Done with the same link in H; B64 rows Not done; B65 = B8; B66 OK when all four match the workbook's counts and B64 is 0; otherwise it says what is missing: upload again, or paid lines with no set-up code yet (digital operations make them in LinkTrace). From v0.8, **LinkTrace should write the tab again when digital operations make or change a set-up code** (straight into the linked Google Sheet), not only at an upload. SUMPRODUCT with COUNTIFS, no array formula.

## 11. The v0.7 cells (16 December 2026): optional for both uploads

Neither upload has to read any of these for an ordinary campaign. **BS is needed as soon as a campaign has a combined deal or a bundle across campaigns**: KoLINKS is asked to read it in place of V (item 4 above). The rest matter once KoLINKS reports events, phases, account types or working and non-working media.

### Campaign, section 8 (values in column B)

| Cell | Field | Typed or worked out | Values |
|---|---|---|---|
| B69 | Campaign type | Typed | Standard, Event; empty counts as Standard |
| B70, B71, B72, B73 | Event name, date, city, venue | Typed | B71 is a date |
| B74, B75 | Attendance target, attendance achieved (people) | Typed | Numbers; empty when unknown |
| B76 | Attendance against the target | Worked out | A share |
| B77 | The event check | Worked out | Text |

### KOL grid, rows 23 to 222 (header row 22)

| Col | Header | Typed or worked out | Values and rule |
|---|---|---|---|
| AW | Account type | Typed | Creator, Media page; empty counts as Creator |
| AX | Based in (city) | Typed | Text |
| AY | Chosen by | Typed | Netlink, Client |
| AZ | Available on the visit date | Typed | Yes, No, Waiting |
| BA | What the fee covers | Typed | Content; Content and visit; Content and boost code; Content, visit and boost code; Other (see notes). A value containing "visit" marks a visit creator |
| BB | Of which the visit, Rp (only if quoted separately) | Typed | Rupiah before tax |
| BC | Of which the boost code, Rp (only if quoted separately) | Typed | Rupiah before tax; information only |
| BD, BE, BF, BG | Videos, photos or carousels, stories, lives agreed | Typed | Whole numbers |
| BH | Pieces agreed (worked out) | Worked out | BD + BE + BF + BG; empty when none is typed |
| BI | Pieces entered against agreed (worked out) | Worked out | Text starting OK, Waiting or Check; empty for a creator not in the plan |
| BJ | Combined deal with (the first row's creator key) | Typed | A creator key from column B; empty on the deal's first row |
| BK | Deal key (worked out) | Worked out | BJ, or the row's own key |
| BL | Bundle: pieces in the whole bundle | Typed | Whole number; a number marks a bundle |
| BM | Bundle: price for all its pieces, Rp | Typed | Rupiah before tax; only for a bundle across campaigns |
| BN | Posts that carry a views target (worked out) | Worked out | Posts not dropped, less stories |
| BO | Guide: views per post | Worked out | Discovery median views (branded median for a bundle) x Lists AA26 |
| BP | Guide: planned 1-second views | Worked out | BO x BN |
| BQ | Price before any split, Rp (worked out) | Worked out | BM x the pieces agreed here (BH, or O when BH is empty) / BL for a bundle across campaigns, else V |
| BR | Deal weight (worked out) | Worked out | S when every row of the deal has a benchmark, else P |
| BS | **Client cost in the plan, Rp (worked out)** | Worked out | One row in the deal: BQ. Several: the deal's BQ total x this row's BR / the deal's BR total |
| BT | Working media, Rp | Worked out | Not a visit creator: BS. Visit creator: BS - BB when BB is typed, else the smaller of BS and S; BS when there is no benchmark |
| BU | Non-working media (the visit), Rp | Worked out | BS - BT |
| BV | Cost per view on working media, planned, Rp | Worked out | BT / P |
| BW | Row check | Worked out | OK, "Not in the plan", or text starting "Check:" |

Rows 224 and 225, columns BS to BV: the totals for creators in the plan (Approved or Waiting client) and their shares. Rows 5 to 10 and 13 to 16, columns M, N, O: working media, non-working media and the cost per view on working media by size group and by platform.

**Rules changed in existing columns.** O (posts): the pieces agreed (BH) until a piece row names the creator, then the pieces not dropped. AF (day 14 views): no longer waits for stories. AJ (price score): BT / S, empty for a visit creator with no BB; AL then averages the other two scores. W and AG: BS / P and BS / AF.

### Pieces, rows 5 to 404 (header row 4)

| Col | Header | Typed or worked out | Values and rule |
|---|---|---|---|
| AM | Phase or wave | Typed | Before the event, On the day, After the event, Week 1 to Week 5 |
| AN | Visit date | Typed | A date |
| AO | Place of the visit or event | Typed | Text |
| AP | Proof link (a story's screenshot) | Typed | A link |
| AQ | Piece check (worked out) | Worked out | OK, or text starting "Check:" |

**Rules changed in existing columns.** I (planned views): empty for a story; the creator's planned views are split over the pieces that are not dropped and not stories. AJ (client cost of the piece): KOL grid BS split over the pieces not dropped. A story (F = Story) has no views target; its post link (Y) may stay empty and its proof is AP.

### Buzzers (new tab; read by neither upload)

Packages in rows 6 to 25 (header row 5): A number, B package code (the KOL plan code & "-B" & the row number in three digits, row 6 = B001; made here and **not recorded in LinkTrace**), C vendor, D platform, E buzzers bought, F posts each, G posts bought, H price per buzzer, I package price, J package cost, K guaranteed 1-second views, L kind (With guaranteed views, Posting only), M start, N end, O rows listed, P posts delivered, Q delivered against bought, R cost per guaranteed view, S views delivered (the vendor's recap), T notes. Row 26: totals. Q26: a count of list rows that name no package. The list in rows 30 to 3029 (header row 29): A number, B the package's number (column A of rows 6 to 25), C handle, D platform, E post link, F date posted, G replaced (Yes or No), H note.

If LinkTrace is later asked to record buzzer packages, the code pattern is already the content code's shape (two letters, four digits, three or more digits, a letter and three or more digits).

### Social plan

Checks 11 to 16: labels in A75:A80, results in F75:F80 (text starting OK when passed; empty until a brand is chosen). Step 6, rows 84 to 86 (header row 83): C packages, D buzzers bought, E posts bought, F guaranteed 1-second views, G views delivered, H cost, I cost per guaranteed view; row 84 with guaranteed views, row 85 posting only, row 86 total. J62 and M62 now include F84 and H86; S6 includes H86.

### Report, section 7 (rows 267 to 289)

Rows 281 to 288 read their phase names from Lists AS4:AS11. Rows 269 to 278, plan in B and achieved in C: creator cost in the plan; working media; non-working media; non-working share; cost per view on the whole creator cost; cost per view on working media; attendance; buzzer posts; buzzer cost; buzzer guaranteed views. Rows 281 to 289: phase or wave in A, pieces in B, planned 1-second views in C, day 14 views in D; row 289 is "No phase". All worked out; KoLINKS writes nothing here.

### Lists

AA26: the views correction (a share, 100%). AN4:AN5 campaign types; AO4:AO5 account types; AP4:AP5 chosen by; AQ4:AQ6 availability; AR4:AR8 what the fee covers; AS4:AS11 phases and waves.


## 12. The v0.8 cells (17 December 2026)

### Social plan

| Cells | What | Kind |
|---|---|---|
| F12, I12 | Paid ThruPlay rate, Instagram (from digital operations): the share of Instagram paid 1-second views that become ThruPlays | Yellow standard, **empty** until the admin or digital operations give it; a share between 0 and 1 |
| K12, N12 | Paid ThruPlays, if bought on Instagram: N10 x I12 | Worked out |
| P12, S12 | Planned cost per ThruPlay, Instagram paid, Rp: SUMIFS of M over SUMIFS of AA, Instagram lines bought on CPV | Worked out |
| O23, O32:O61 | Paid line (number): `Line 01` to `Line 30` | Worked out; header changed |
| W23, W32:W61 | Set-up codes made in LinkTrace (count): a count from the LinkTrace tab | Worked out; header changed |
| X23, X32:X61 | Ad group parts (LinkTrace puts the set-up code in front) | Worked out; header changed |
| Y23, Y32:Y61 | Buying exception (Instagram Views: CPM): empty, or `CPM` | Typed (drop-down) |
| Z23, Z32:Z61 | ThruPlay rate (Instagram paid): I12 on Instagram lines | Worked out |
| AA23, AA32:AA62 | Planned ThruPlays (Instagram paid); total in AA62 | Worked out |
| AB23, AB32:AB61 | Paid line check: `OK`, or no objective, no start date, a date that is not a date, dates outside the campaign, the end before the start, the CPM exception on a line that is not Instagram Views, a ThruPlay rate that is not a share, no ThruPlay rate yet for a CPV Instagram line | Worked out |
| A81, F81 | Check 17: the start date typed and in the right month (D40), each paid line's check (AB), and every boosted piece naming a paid line on the Social plan (Pieces AD); `OK` or what to check | Worked out |

### Campaign

| Cells | What |
|---|---|
| D40 | `Type the start date`; `Check the dates: ...` when B15 and B40 fall in different months, or B40 is outside the month of the media plan code (B22 characters 4 to 7, YYMM); otherwise `The dates agree ...` |
| D42 | `Made by the sheet`, with a note when the campaign runs into the next month (the rule is open) |
| A61, B61, D61, B66, D21 | Paid lines with a set-up code in LinkTrace (stopped lines left out); B66 and D21 as in section 10, with "Not yet" before go-live |

### Report

| Cells | What |
|---|---|
| A44 to H44 | Paid ThruPlays (Instagram): B plan (Social plan AA62), C expected by now, **D achieved to date (light blue, KoLINKS)**, E goal elapsed, F pace, G status (Ahead, On pace, Behind), H how it is read |

### Lists

AG5: `CPV` for Views on Instagram (was `CPM`). AC2: the names are made by LinkTrace.

### For the KOL Reporting build (dashboard K39)

The plan the ThruPlay card reads is **Social plan N12** (the campaign's ThruPlay target if the paid views were all bought on Instagram, like N11 for TikTok's 6-second views) and **Social plan AA62** (the ThruPlays the Instagram paid lines plan to buy; per line AA32:AA61). The achieved figure is **Report D44**, written by KoLINKS from the ad account. The planned cost per ThruPlay is **Social plan S12**. N12, AA and S12 are empty while I12 is empty.
