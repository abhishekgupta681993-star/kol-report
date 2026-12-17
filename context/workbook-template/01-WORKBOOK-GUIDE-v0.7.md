# How to use the social system campaign workbook (version 0.7): the training guide

Version 0.7, approved by the operator on 16 December 2026 (version 0.6.1 on 15 December 2026, version 0.6 on 14 December 2026). Written for the operator first, then for training the team. It teaches the workbook `Template - Social system campaign workbook - v0.7`; every number used as an example comes from its worked example (the Collagena "Glow month" campaign: the client and brand are real, Mayora and Collagena, and every creator, handle, figure, link, code, PO number and name is invented; it is for teaching only, not test data for a build), so the trainer can open that file and follow along. The worked example is one moment in time: a week 3 report with figures as of 20 November 2026, the campaign Live, one piece dropped. The roles in section 2 are proposed; the meeting of 10 December settled the order of work between them, and the rest is still to be confirmed with the KOL Operations Lead.

**The team's starting point is the workbook itself, not this guide.** Its first tab, **Flow**, holds the roles, the 24-step order of work with the cells each step fills and to whom it passes, the tabs and the rules; and every column header and label in the other tabs carries a cell note (a comment that shows when you point at the cell) saying what goes there, who fills it, when, and what to watch for. For the first one or two months the team fills the blank from the Flow tab and the notes; this guide is for the trainer and for anyone who wants the reasoning behind a rule. The notes' text is kept in `templates/social_workbook_help.json` (513 notes, one per header or label), so a change to a note is made there and the workbook rebuilt.

The code site is now named **LinkTrace (the code site)** (the operator, 14 December 2026); this guide calls it LinkTrace from here on.

### What changed in v0.7 (16 December 2026)

**No cell either system reads moved.** Everything new sits in new rows, in new columns after the last one, or on one new tab, so LinkTrace and KoLINKS read every cell where it was. (On the Flow tab the rules and the help line moved down a row or two; neither system reads the Flow tab beyond A1.) An independent review on 16 December 2026 found 15 points; all were settled before release (`06-INDEPENDENT-REVIEW-v0.7-2026-12-16.md`). The operator's rulings of 14 and 16 December 2026 and the KOL operations team's written answers of 15 and 16 December 2026 (`working/2026-12-15-event-and-package-flow-proposal.md`, sections 5 to 8).

1. **Event campaigns.** Campaign section 8 (rows 68 to 77): the campaign type (Standard or Event), the event's name, date, city and venue, and the attendance target and count. An event campaign follows the same rules as any other: reach 60%, organic at least 20%, and a paid line (section 5.1).
2. **Visits are non-working media** (the operator's method, 16 December 2026). For a creator whose fee covers a visit, the workbook splits the cost: working media is the planned views x the tier's benchmark cost per view, or the fee less the visit amount when the creator quotes it; the rest is non-working. Shown per creator, at the foot of the KOL grid, by size group and platform, and on the Report (section 5.4).
3. **Who and where.** Per creator: account type (Creator or Media page), the city they are based in, who chose them (Netlink or the client) and whether they are free on the visit date. A client-chosen creator is entered as Approved and is still vetted.
4. **Pieces agreed, as numbers.** Videos, photos or carousels, stories and lives are typed per creator account. The plan shows the number of contents from them before any piece row exists, and the workbook checks the Pieces tab against them.
5. **Combined deals.** One creator on TikTok and Instagram at one price: the price is typed once and the workbook splits it between the creator's two rows by planned views at the benchmark.
6. **Bundles.** A long-term bundle is planned on the discovery tool's branded median views. A bundle that runs across several campaigns carries its whole price and size, and the workbook takes this campaign's share.
7. **The client cost in the plan (KOL grid BS).** Every total, check and cost per view now reads column BS: the client cost typed in V, or the split of a combined deal, or a bundle's share. For an ordinary creator BS equals V.
8. **Stories.** A story has no views target: it carries no planned views, is proved by a screenshot link, and does not hold up the creator's rating.
9. **Phases and waves.** Each piece can carry a phase (Before the event, On the day, After the event) or a weekly wave (Week 1 to Week 5), a visit date and a place. The Report counts pieces and views by phase.
10. **A thirteenth tab, Buzzers.** Buzzers are bought through a vendor as a package, up to 3,000 in one campaign, so they are a package line and a plain list, not creator rows (section 5.11). A package's guaranteed views count as organic views; a posting-only package is paid for and counted in posts, outside cost per view.
11. **Sixteen checks.** Six new ones on the Social plan (F75 to F80): paid support, the event, visits, client-chosen creators with deals and bundles, pieces agreed against entered, and buzzer packages.
12. **The price score** reads the working cost, and is left out for a visit creator whose visit is only estimated; the rating is then the average of the other two scores.
13. **The views correction** (Lists AA26), 100% for now: ready for when the check on what the discovery tool's views measure is done. It only scales the planning guide.
14. **Clients other than Mayora.** A creator with no benchmark is handled ("No benchmark"), and the client cost may be above the creator's rate. A new client's brands are added only once LinkTrace carries the client: an upload is refused for a brand it does not know.
15. **Flow.** A1 says "version 0.7", so LinkTrace's version setting moves to "version 0.7"; campaigns already running on v0.6.1 finish on it, which LinkTrace is to allow for a while (section 3). Steps 1, 4, 6, 8, 12, 15 and 23 name the new cells; the tabs list adds Buzzers; a new rule covers events, visits, deals and buzzers.

**Not shown in the worked example.** The Collagena example stays a standard campaign: it shows the pieces agreed, what the fee covers and one small posting-only buzzer package (invented). Visits, combined deals, bundles, an event and stories are covered by the scenario tests in the audit script, not by a filled example.

### What changed in v0.6.1 (15 December 2026)

No cell LinkTrace reads moved. The operator's rulings of 15 December 2026, and the note to LinkTrace of that day (`11-code-site/from-the-workshop/00-NOTE-FROM-THE-TEMPLATE-OWNER-v0.6.1-2026-12-15.md`).

1. **YouTube leaves the workbook.** YouTube is planned in Mayora's TV system, not here. Paid lines offer TikTok and Instagram only (Social plan C32 to C61, from Lists AC4 to AC5); the YouTube rows on the Lists tab are gone. LinkTrace keeps YouTube for the media plan.
2. **A twelfth tab, LinkTrace.** Empty in the template. LinkTrace writes it at each upload: every code and post link of the campaign, what the upload did with it, and whether LinkTrace has recorded it (Done or Not done). Nobody types in it (section 5.10).
3. **Campaign section 7, the LinkTrace check** (rows 58 to 66), read from the LinkTrace tab: plan codes, set-up codes, content codes and post links recorded, lines refused, the date the campaign was marked live on LinkTrace, and one check that must read OK after every upload. D21, beside "3. The codes", shows the same verdict at the top of the tab (section 5.1).
4. **Codes only after the client approves**, so only the approved plan is ever uploaded (the operator, 15 December 2026). Unchanged from v0.6; the earlier idea of codes before approval is dropped.
5. **Mark as live.** The KOL Planner presses Mark as live on LinkTrace when the first piece or paid line runs; section 7 shows the date (Flow step 15).
6. **Prices are before tax**: every rupiah figure typed in the workbook (budgets, prices, rates, client costs, paid budgets).
7. **The returned copy.** After each upload LinkTrace gives the workbook back with its LinkTrace tab and nothing else changed; the team keeps that copy as its file (Flow step 14). Next, LinkTrace is to write the tab straight into the team's Google Sheet from a pasted link, so no copy is needed (section 3).
8. **Flow.** A1 says "version 0.6.1" (LinkTrace set to "version 0.6" still takes it); steps 14 and 15 and the upload rule name the LinkTrace tab and Mark as live; the tabs list adds LinkTrace; the colour key reads "Blue: entered in KoLINKS, or written by KoLINKS or LinkTrace".

### What changed in v0.6 (14 December 2026)

No cell moved between v0.5 and v0.6: only labels, colours, notes, lists and one formula cell (Campaign D14) changed.

1. **LinkTrace.** The code site is named LinkTrace everywhere in the workbook and its notes.
2. **Two Campaign labels.** A15 reads "Month the campaign starts (any date in it)"; A55 reads "Last uploaded (LinkTrace and KoLINKS) on".
3. **The title rule.** Campaign B14 takes only letters, digits, spaces and hyphens, at most 40 characters. D14 is worked out and warns "Check the title: ..." when the rule is broken, because LinkTrace refuses such a title (section 5.1).
4. **The plan codes.** The KOL plan code (B23) and the paid plan code (B24) are social system codes, issued for this workbook and never shared with a media plan's lines. The strategy code (B25), like the other three, is issued by LinkTrace only after the client approves.
5. **Size groups** are spelled Mega+, Mega++, Mega+++ (no space).
6. **Date posted and post link are typed in the sheet.** Pieces X and Y are now white: the KOL Executive types them on posting, before the upload that carries them (the operator, 14 December 2026). LinkTrace records each post link against its content code, and a recorded link cannot be changed by a later upload (section 5.5).
7. **Day 7 and day 14 engagements.** Pieces AG and AI now hold engagements (likes, comments, shares, saves) instead of 6-second views: TikTok's screenshot shows no 6-second figure, so none is kept.
8. **What a paid 1-second view is.** The ad's video views on TikTok and its video plays on Instagram. Report A28 says so.
9. **The upload rules.** Both systems compare each upload with the last one and refuse a moved code; KoLINKS keeps an upload log (section 3).
10. **The dashboard.** Every figure is live, with an "unchecked" mark until a checked weekly report covers it (section 5.8).
11. **YouTube for paid lines.** A paid line could be on YouTube (YT). Withdrawn in v0.6.1: YouTube is planned in the TV system.
12. **LinkTrace's tab.** LinkTrace may hand back the uploaded file with one added tab named "LinkTrace" (section 3). From v0.6.1 the template carries the tab, in a fixed layout.
13. **Brands categories.** "Biscuits" and "Chocolate and wafer", matching LinkTrace's list of 15.
14. **The worked example** says its client and brand are real and everything else is invented.
15. **Flow.** Step 15 now includes typing and checking the date posted and the post link before the upload; Flow A1 says "version 0.6", which the admin must set on LinkTrace's Settings screen.

**What v0.5 changed (kept for the record).** Version 0.5 (11 December 2026), after the operator's rulings of 11 December 2026 and his kickoff meeting with the builders on 10 December: **impressions govern the plan** (an impression is a 1-second view; impressions are people reached x frequency; organic at least 20% of them, paid the rest); TikTok paid is bought per 6-second view and Instagram paid per 1-second view; cost per view is measured per 1-second view everywhere, with TikTok's cost per 6-second view kept as its own line; the ten checks pass within a 10% band and work before the client answers; LinkTrace issues only the four plan codes and the workbook makes every other code and name (set-up codes by row, campaign and ad group names on each paid line, the creative name of every piece), so the Digital ops tab is now worked out in the sheet; post links and boosts are entered in KoLINKS, like the day 7 and day 14 figures; a new Discovery tab takes the KOL discovery tool's export, so the planner types only the handle and platform on the KOL grid; the KOL grid gains ease of working, an "in the plan" flag and an approved-only list for the Pieces tab; "brand in the first 10 seconds" is worked out; the creator rating waits for the day 14 figure of every piece that is not dropped; the Report is rebuilt around impressions; the first tab, Flow, replaces Read me; every header carries a note; the workbook lives as a shared Google Sheet.

---

## 1. The workbook in one page

**One workbook is one social campaign on TikTok and Instagram.** It holds the plan (targets, creators, paid lines) and the operations (pieces, posting, boosting, quality checks) together. It holds no daily figures: those live on the KoLINKS dashboard.

**Where it lives.** The workbook is kept as a shared Google Sheet made from this template (the operator told the builders so on 10 December 2026), in the campaign's one Google Drive folder, which also holds the strategy deck, the TV plan, the reports, the storyline and the video links. To upload it, download it as an .xlsx file (the Excel format): File, Download, Microsoft Excel. The delivered template files carry their calculated values, so a program that reads them (LinkTrace, KoLINKS) sees every worked-out figure.

**The four colours.** Train this first; everything else follows from it.

| Colour | Means | Who touches it |
|---|---|---|
| White | You type it (or paste it, on the Discovery tab) | The team member who owns that column (section 2) |
| Grey, blue text | Worked out by a formula | Nobody. Never type over a grey cell |
| Yellow | Mayora's standard (the rules, the benchmarks, the brand list, the name parts) | Changed only when the standard changes, by the Planning Lead |
| Light blue | Entered in KoLINKS and written back into the workbook by it, or written by LinkTrace (the LinkTrace tab) | Nobody types here. The figures are entered on KoLINKS's screens (section 5.5) |

**The thirteen tabs** (the twelfth, LinkTrace, new in v0.6.1; the thirteenth, Buzzers, new in v0.7).

| Tab | In one line |
|---|---|
| Flow | Start here: the roles, the order of work in 24 steps with the cells and hand-overs, the tabs, the rules |
| Campaign | The brand, the campaign, the codes, the audience, the dates, the budgets, the people. Filled first |
| Social plan | The plan for the two platforms: Mayora's rules turned into the impressions target, the creator mix guide, one row per activation with its set-up code and ad account names, sixteen checks, the buzzer packages |
| Discovery | The KOL discovery tool's creator export, pasted unchanged; creators the tool lacks added by hand at the bottom |
| KOL grid | The creator plan: summary by size group and platform, then one row per creator (up to 200) |
| Pieces | One row per agreed piece of content (up to 400): its content code and creative name, its production, its posting, its boost |
| Quality check | One row each time a piece is checked (up to 600) |
| Digital ops | Worked out: one row for each boosted piece, with everything digital operations needs to set up the ad |
| Report | The report template, read as pace against the plan; KoLINKS fills its blue columns from the dashboard |
| Brands | Mayora's 48 brands with their audience, team, media mix and short form in names |
| Lists | The drop-down lists, the size bands, the creator mix guide, the client's benchmark, the rating rules and the parts of the ad account names |
| LinkTrace | Written by LinkTrace at each upload: every code and post link, and whether LinkTrace has recorded it. Nobody types here |
| Buzzers | Buzzer packages bought through a vendor: one row per package, then one row per buzzer post, up to 3,000. Neither system reads it yet |

---

## 2. Who fills what (proposed)

The same eight roles as section 1 of the Flow tab.

| Role | Fills | When | Passes to |
|---|---|---|---|
| **KOL Planner** (owns the workbook) | Makes the workbook from the template. Campaign tab: brand, title, idea, dates, budgets, people, the four codes, the approval date (B54), the state. Pastes the Discovery export. KOL grid: the shortlist (D to G, M), planned views and engagements (P, Q), priority (X), the estimated price and client cost (T, V), client status (Y) from the client's answer, ease of working (AO) at the end. The uploads. The report's reading, in KoLINKS | From the brief to the close | Digital Planner (audience and reach); KOL Executive (vetting); the client (the plan); LinkTrace and KoLINKS (each upload) |
| **Digital Planner** | Campaign B31 to B33 (the target audience and its size from TikTok's and Meta's planning tools) and B35 (TV this campaign), which set reach and frequency, and so the views target. The paid lines on the Social plan (rows 32 to 61, C to U, including the ad group parts). In KoLINKS on day 3: which pieces are boosted and on which paid line | First, before any creator is chosen; again at Step 5; then from day 3 | KOL Planner (the views target, N9); Digital Operations (the paid lines and their names) |
| **KOL Executive** (KOL operations) | KOL grid vetting (Z), pass or fail, before any price; date contacted and replied (AA, AB); the creator's final rate (U), with the KOL Planner. Pieces: one row per agreed piece; storyline, draft, final; revision rounds; posting due; on posting, the date posted (X) and the post link (Y), typed and checked before the upload that carries them. The Quality check tab (the seven-point content check). In KoLINKS: the creator's boost code, the day 7 and day 14 screenshots | From the shortlist to day 14 after the last post | KOL Planner (vetting, rates); the client (content to approve); LinkTrace and KoLINKS (the upload: links); KoLINKS (figures) |
| **The client** (Mayora's brand team) | Approves or rejects each creator (P1 and back-up P2) and each piece of content. The answers are typed by the KOL Planner (KOL grid Y) and the KOL Executive (Pieces O, R, U) | When the plan is sent; at each content stage | KOL Planner, KOL Executive |
| **Planning Lead** | The yellow standards on the Lists and Brands tabs: benchmarks, the mix guide, the rating rules, the name parts copied from LinkTrace's lists, the brands' short forms. Changed only when Mayora or Netlink agrees a new standard. May swap a failed P1 creator for its P2 | When a standard changes | Every planner |
| **LinkTrace** (system) | Issues the four plan codes, strategy (ST), media plan (MP), KOL plan (KC) and paid social plan (DP), only after the client approves. On each upload it records every code, name and post link the workbook made in its own table and checks them; it refuses a moved code or a changed post link. It writes only its own tab, in the copy it hands back (section 3) | After approval; every upload | KOL Planner (the codes); Digital Operations (names it has checked) |
| **KoLINKS** (system) | Reads each upload into Supabase (the database behind the dashboard); each upload replaces the plan held there, and KoLINKS keeps an upload log. Refuses a moved code. Takes the Discovery export into its campaign management. Holds the entry screen for boosts and the screenshots, and shows the post links from the upload. Reads Apify daily and the paid figures. Shows the live dashboard. Fills the light blue cells of the workbook once the write-back is built; until then it offers a download of the report (section 5.5) | Every upload; daily | The team and the client (dashboard and reports) |
| **Digital Operations** | Nothing in the workbook. Sets up each boosted piece's ad from the Digital ops tab, with the campaign, ad group and creative names made there. May refuse a set-up when the process was not followed (the operator's authority, given in the meeting of 10 December 2026) | From day 3 after a post | KoLINKS (the paid figures come back by the content code in the creative name) |

**Approving creators.** When the client answers, a P1 (first choice) who fails is set to Rejected and its P2 (back-up) to Approved. The client, the KOL Planner or the Planning Lead may make that change (the meeting, 10 December 2026).

---

## 3. The order of work

This is the Flow tab's section 2, step for step: the same 24 numbers, in six phases. The meeting of 10 December 2026 fixed the order: reach and frequency first, vetting before prices, the client's approval before codes, the first upload after codes, digital set-up after the content is ready. "The workbook" in the Who column means nobody types: the sheet works it out.

| Phase | Step | Who | Where (tab and cells) | What they do | Then passes to |
|---|---|---|---|---|---|
| **A. Brief and targets** | 1 | KOL Planner | Campaign B6, B14 to B17, B26, B37, B40, B41, B43 to B45, B49 to B53 | Choose the brand; title, idea, objective, platforms, dates, budgets, people | Digital Planner |
| | 2 | Digital Planner | Campaign B31 to B33, B35 | Target audience and its size in TikTok's and Meta's planning tools; brand on TV this campaign | The workbook |
| | 3 | The workbook | Social plan Steps 1 to 4 | Impressions = people reached x frequency; organic at least 20% (N9), paid the rest (N10); the creator mix guide | KOL Planner: N9 is the creators' views target |
| **B. The plan** | 4 | KOL Planner | Discovery from A5; KOL grid D, E, F, G, M, P, Q, X | Paste the discovery export; shortlist each creator by handle and platform (the facts fill in from Discovery); deliverables, planned views and engagements, P1 or P2 | KOL Executive |
| | 5 | KOL Executive | KOL grid Z | Vetting, Pass or Fail, before any price | KOL Planner |
| | 6 | KOL Planner | KOL grid T, U, V | Price, rate and client cost for the creators who passed (the final rate U with the KOL Executive) | The workbook |
| | 7 | Digital Planner | Social plan rows 32 to 61, C to U | Paid lines: platform, objective, dates, budget, planned cost per view (TikTok per 6-second view, Instagram per 1-second view), ad group parts | The workbook |
| | 8 | The workbook | Social plan Steps 5 and 6; checks F65 to F80 | Creator rows from the grid; the checks must read OK (within 10%) before the plan goes to the client; the codes check reads "Not yet" | KOL Planner sends the plan to the client |
| **C. Approval and codes** | 9 | KOL Planner | KOL grid Y; Campaign B54 | The client's answer on each creator; a failed P1 to Rejected and its P2 to Approved; the approval date | LinkTrace |
| | 10 | LinkTrace | | Issues the strategy, media plan, KOL plan and paid plan codes (after approval only) | KOL Planner |
| | 11 | KOL Planner | Campaign B22 to B25 | Paste the four codes | The workbook |
| | 12 | KOL Executive | Pieces B, F, G, H, J, W | One row per agreed piece, for approved creators only | The workbook |
| | 13 | The workbook | Pieces E, AE; Social plan O, W, X; Digital ops | Makes the content and set-up codes and every name | KOL Planner |
| | 14 | KOL Planner | Download as .xlsx; Campaign B55; LinkTrace tab; Campaign section 7 | First upload, to LinkTrace and to KoLINKS; type the date. LinkTrace writes its LinkTrace tab: keep that copy as the team's file and check that section 7 reads OK | LinkTrace (records codes, names and post links); KoLINKS (the plan) |
| **D. Production and posting** | 15 | KOL Executive | KOL grid AA, AB; Pieces M to Y; Quality check | Contact and reply dates; storyline, draft, final and rounds; the seven-point content check; on posting, the date posted (X) and the post link (Y), typed and checked before the upload that carries them. When the first piece or paid line runs, the KOL Planner presses Mark as live on LinkTrace | LinkTrace and KoLINKS (the upload) |
| | 16 | KoLINKS | | Apify reads each post link daily, from the date posted, choosing the posts from LinkTrace's table of post links; the paid figures come from BigQuery (Google's data warehouse) and the ad accounts; the dashboard updates | The team and the client |
| **E. Day 3: the boost** | 17 | KoLINKS | Dashboard | Boost candidates: the brand in the first 10 seconds and doing better than planned (some run at four to five times plan; those come first) | Digital Planner |
| | 18 | Digital Planner; KOL Executive | KoLINKS entry screen | Boosted, and its paid line (Digital Planner, with the KOL Planner); the creator's boost code (KOL Executive) | Digital Operations |
| | 19 | The workbook; LinkTrace | Digital ops tab | Lists each boosted piece with its names; LinkTrace checked every name at the last upload | Digital Operations |
| | 20 | Digital Operations | Digital ops tab | Sets up each ad with the names on its row, once the content is ready; may refuse when the process was not followed | KoLINKS |
| **F. Close** | 21 | KOL Executive | KoLINKS | The day 7 and day 14 screenshots, with their figures | The workbook (written back) |
| | 22 | The workbook | KOL grid AF to AL | Each creator's rating, once every piece of the creator that is not dropped has its day 14 figure | KOL Planner |
| | 23 | KOL Planner | KOL grid AO; Campaign B48; KoLINKS | Ease of working, 1 to 5; state Completed; final upload; the report's reading | KoLINKS |
| | 24 | KoLINKS | Report; creator database | The report (filled here, or downloaded); each creator's summary worked out again | The client |

**Mapping from the version 0.4 order.** The old 19 steps are all here; three things moved. Contact and reply dates and the final rate are no longer a step of their own (they sit in steps 6 and 15). The boost decision is split into what KoLINKS shows (17), what the team enters (18), what the sheet makes (19) and what digital operations does (20). The close adds the rating (22) and ease of working (23) as named steps.

**Upload after every change** that matters: a creator added or approved, a price, a piece, a paid line, a posting date, a post link, a boost. Never upload daily for its own sake: the daily figures come to the reporting system from Apify, Skoop and TikTok One (Apify, a web-scraping service, is the route built first), not from the workbook.

**The upload rules** (v0.6.1, the Flow tab's rules):
- Codes come only after the client approves, so only the approved plan is ever uploaded (the operator, 15 December 2026).
- Every upload goes to both LinkTrace and KoLINKS, and a re-upload replaces the plan held there. KoLINKS keeps an upload log: who uploaded, when, and the rows added, changed and dropped.
- Both systems compare each upload with the last one and refuse a moved code: a code that now has another creator key, or whose row is now empty. The refusal names both rows. This is why rows on the Pieces tab and among the paid lines are never sorted, deleted or inserted.
- A row that has a post link or figures cannot vanish from an upload.
- LinkTrace records a changed piece number rather than refusing it.
- Creator keys are compared without regard to capital letters: the KOL grid's key (B) keeps the platform as typed (`sample_mega_01 | TikTok`), while the Discovery key (Y) lower-cases it (`sample_mega_01 | tiktok`); both are the same creator.
- A post link, once recorded by LinkTrace, cannot be changed by a later upload (LinkTrace refuses it). Check each link before the first upload that carries it.
- LinkTrace's upload checks the template first: the version text in Flow A1 must contain the version set on LinkTrace's Settings screen, always the version the team must use now. From the release of v0.7 it is set to "version 0.7". Campaigns already running on v0.6.1 finish on it (the operator, 16 December 2026): LinkTrace is to accept "version 0.6" as well, as an also-accepted text the operator clears when the last such campaign has closed; new campaigns start on v0.7. Until LinkTrace has built that, its setting stays at "version 0.6" and a v0.7 file waits for its first upload. The thirteenth tab, Buzzers, is extra: LinkTrace does not read it and does not refuse it. The other cells LinkTrace checks are unchanged: Campaign A6, A14, A22 to A25, A40, A42, A54 and the ten header cells. The eleven named tabs must be present; the twelfth, LinkTrace, is allowed and its contents ignored on upload.

**The LinkTrace tab and the returned copy** (the operator, 15 December 2026). At each upload LinkTrace's preview shows which codes it already holds and which are new; on submit it records the new ones and writes the LinkTrace tab: every code and post link, what this upload did with it (New, Unchanged, Changed, Dropped, Refused) and whether LinkTrace has recorded it (Done or Not done). It gives the workbook back in the same template with nothing else changed: it writes only that tab, never the team's own cells. The team keeps that copy as its file and reads Campaign section 7, which must say OK. Next step, once LinkTrace has its own Google account: the team pastes the Google Sheet's link into LinkTrace instead of uploading, and LinkTrace writes the tab straight into that file, so there is no copy and no duplicate file (the sheet must then be a native Google Sheet: File, Save as Google Sheets). Both LinkTrace and KoLINKS ignore the tab when they read an upload.

**One folder per campaign.** One Google Drive folder per campaign holds the strategy deck, the workbook (the shared Google Sheet), the TV plan, the reports, the storyline and the video links (the meeting, 10 December 2026).

The whiteboard page "Section 8: 5 Who enters what, in what order" draws this order as a picture, for explaining it to the team.

---

## 4. How the tabs are connected

Read the arrows as "feeds".

| From | To | What flows |
|---|---|---|
| Brands | Campaign | Choosing the brand fills client, division, category, team, media mix, audience, cluster and "on TV from the media mix" |
| Brands | Social plan | The brand's short form in names (Collagena) for every campaign name |
| Campaign | Social plan | Brand, title, audience, TV, weeks, codes, the two audience sizes, the two budgets, dates of the creator rows; the approval date (B54) for the codes check |
| Campaign | Pieces | The KOL plan code (B23): every content code and creative name is made from it |
| Campaign | Social plan, Step 5 | The paid plan code (B24): every set-up code is made from it; the title (B14) goes into every campaign name |
| Discovery | KOL grid | By handle and platform: name, followers, median views, interaction rate, branded median views, branded content share, product fit, guidelines not met |
| Lists | Everywhere | Drop-downs; on the KOL grid the tier (from followers), the client's benchmark cost per view and the rating rules; on the Social plan the creator mix guide, the platform short forms, the buying label and the ad group parts |
| KOL grid | Social plan | Step 4 "On the grid" columns and Step 5 creator rows: creators, posts, planned views and client cost of the rows Approved or Waiting client, by platform and size group |
| KOL grid | Pieces | The list of approved creators to pick from; the creator's name; the planned views and the client cost, split evenly over the creator's pieces |
| Pieces | KOL grid | Pieces and posts per creator; posts on time; average revision rounds; day 14 views. These drive the SLA and result scores |
| Social plan | Pieces | The set-up codes are the paid lines a boosted piece can run on (AD) |
| Pieces | Social plan | How many pieces each paid line boosts (column I); whether any boosted piece lacks the brand in the first 10 seconds (check 8) |
| Pieces, Social plan, KOL grid | Digital ops | Row by row: each boosted piece that is not dropped, with its paid line's campaign and ad group names |
| Pieces | Quality check | The content code drop-down and the creator's name |
| Campaign, Social plan, KOL grid, Pieces | Report | Every "Plan" figure. The "Achieved" figures come from KoLINKS |
| KoLINKS | Pieces, Report | The blue columns: boost, day 7 and day 14 figures; the achieved figures (the date posted and post link are typed in the sheet from v0.6) |

There is no circle: the KOL grid gives the Pieces tab the plan, and the Pieces tab gives the KOL grid what actually happened. They use different columns.

### The chain of targets (Social plan, Step 3)

This is the heart of the plan. One number typed on the Campaign tab, the audience size, becomes every target. Impressions govern (the operator, 11 December 2026): an impression is a 1-second view. Collagena, brand on TV:

| Step | Rule | Formula | Collagena |
|---|---|---|---|
| Audience | The larger of the two platforms | MAX(TikTok size, Instagram size) | 4,700,000 (TikTok; Instagram 3,500,000) |
| People reached | 60% of the audience | Audience x 60% | 2,820,000 |
| Frequency | 4 if the brand is on TV, 8 if not (or the planner's own, only higher) | | 4 |
| **Impressions (1-second views)** | The governing target | People reached x frequency | **11,280,000** |
| Organic 1-second views (creators) | At least 20% of impressions | Impressions x 20% | 2,256,000 |
| Paid 1-second views | The rest | Impressions less organic | 9,024,000 |
| Paid 6-second views, if bought on TikTok | 25% of TikTok impressions last 6 seconds (the view-through rate) | Paid 1-second views x 25% | 2,256,000 |

So the creators must bring about 2.3 million 1-second views, and the paid lines about 9.0 million. How the paid share splits between TikTok and Instagram is the Digital Planner's choice on the paid lines; the last row only says what the whole paid share would be in 6-second views if all of it were bought on TikTok.

**Two kinds of view, and how each platform is bought.**
- A **1-second view** is what the platforms count as a view; it is an impression. Every target, every plan figure and every cost per view is in 1-second views.
- A **6-second view** is what TikTok paid is bought on. A quarter of TikTok's impressions become 6-second views (the view-through rate, the share of people who watch on to 6 seconds), so a TikTok paid line's 1-second views are its 6-second views divided by 25%.
- Instagram gives no 6-second figure, so Instagram paid is planned and bought per 1-second view.
- A **paid 1-second view** is the ad's video views on TikTok and its video plays on Instagram: the figure subtracted from a post's total to give the organic views. The ad's impressions as the platform counts them are shown apart and never added.

---

## 5. Tab by tab

### 5.1 Campaign

**Purpose.** The identity card of the campaign. Every other tab reads from it.

| Row | Field | Type or automatic | Who | Keep in mind |
|---|---|---|---|---|
| B6 | Brand | Choose from the list | KOL Planner | Fills rows 7 to 11, 29, 30 and 34. If a brand is missing, the Planning Lead adds it on the Brands tab |
| B7 to B11 | Client, division, category, team, media mix | Automatic | | Media mix is TV-led, Light TV or Digital only |
| B14 | Campaign title (short) | Type | KOL Planner | Only letters, digits, spaces and hyphens, at most 40 characters: it is joined into names and file names. Do not change it after the first upload. In campaign names it is written without spaces, each word capitalised ("Glow month" becomes GlowMonth) |
| D14 | Title check | Automatic (worked out, in grey text) | | Reads "Joined into names; the title is fine" when B14 keeps the rule, and warns "Check the title: letters, digits, spaces and hyphens only, at most 40 characters; LinkTrace refuses others" when it does not. LinkTrace refuses such a title, and the titles of the KC and DP codes on LinkTrace must equal B14 |
| B15 | Month the campaign starts (any date in it) | Type any date in the month | KOL Planner | Only the month and year are used, in the readable name. LinkTrace calls this field "Month the campaign starts" |
| B16 | Big idea | Type | KOL Planner | Mayora's rule: no big idea, no social campaign |
| B17 | Objective | Type | KOL Planner | One or two lines |
| B18, B19 | Readable name, file name | Automatic | | Name the Google Sheet as in B19 |
| B22 | Media plan code (MP-YYMM-NNN) | Paste from LinkTrace | KOL Planner | After the client approves the plan. The cell refuses a code of the wrong shape. Never invent a code |
| B23 | KOL plan code (KC-YYMM-NNN) | Paste | KOL Planner | A social system code, issued by LinkTrace for this workbook after the client approves, and never shared with a media plan's lines. Every content code and creative name is made from it. Until it is pasted, the Pieces tab shows "Needs the KOL plan code" |
| B24 | Paid social plan code (DP-YYMM-NNN) | Paste | KOL Planner | A social system code, issued by LinkTrace for this workbook after the client approves, and never shared with a media plan's lines. Every set-up code, and so every campaign and ad group name, is made from it |
| B25 | Strategy code (ST-YYMM-NNN) | Paste, or leave empty | KOL Planner | Issued by LinkTrace, like the other three, only after the client approves. Empty when there is no strategy deck |
| B26 | PO numbers | Type | KOL Planner | Comma between. Record each PO on LinkTrace too, against the campaign's codes (the operator, 15 December 2026); the LinkTrace tab (B10) shows the POs LinkTrace holds |
| B29, B30 | Audience, cluster | Automatic | | Mayora's standard sub-segment for 2027; empty where Mayora has not set one |
| B31 | Target audience as set in the platforms | Type | Digital Planner | Age, gender, place, interests. Never narrow it only to make 60% easier |
| B32, B33 | Audience size, TikTok and Instagram | Type | Digital Planner | From TikTok's and Meta's planning tools. Typed first: these set every target. Leave Instagram empty if the campaign is TikTok only (see section 7) |
| B34 | On TV, from the media mix | Automatic | | |
| B35 | On TV during this campaign | Type only to change B34 | Digital Planner | For a TV-led brand that is off air this month, type No |
| B36 | On TV, used for the plan | Automatic | | Sets the frequency: 4 with TV, 8 without |
| B37 | Platforms | Choose | KOL Planner | For information only at present |
| B40, B41, B42 | Start, weeks, end | Type start and weeks; end is automatic | KOL Planner | Four weeks is the standard; the cell allows at most six |
| B43 | Budget for creators, Rp | Type | KOL Planner | The client cost, not what the creators are paid. Before tax, like every rupiah figure in the workbook |
| B44 | Budget for paid social, Rp | Type | KOL Planner, with the Digital Planner | The Digital Planner spends it on the paid lines. Before tax |
| B45 | Engagement rate target | Type | KOL Planner | Set before the year starts (Mayora, 9 December 2026). Used as the plan figure on the Report |
| B48 to B53 | State, client contact, brief date, people | Type | KOL Planner | Change the state (Planning, Live, Completed) as the campaign moves. LinkTrace keeps its own record: press Mark as live there when the first piece or paid line runs (B65 shows the date) |
| B54 | Plan approved by the client on | Type | KOL Planner | Until it is filled, the codes check reads "Not yet: codes come after the client approves" |
| B55 | Last uploaded (LinkTrace and KoLINKS) on | Type | KOL Planner | Type the date after each upload (to LinkTrace and KoLINKS) |
| B56 | Notes | Type | KOL Planner | |
| D21 | The LinkTrace verdict | Automatic | | Beside "3. The codes": "not yet uploaded", "every code recorded" or "upload again", from B66 |
| B59 | Last processed by LinkTrace on | Automatic, from the LinkTrace tab | | "Not yet" until the first upload. If codes, pieces or post links changed after this date, upload again |
| B60 to B63 | Plan codes, set-up codes, content codes, post links recorded in LinkTrace | Automatic | | Each reads how many the LinkTrace tab lists as Done; column D says how many the workbook holds. A post link counts only if LinkTrace holds the same link |
| B64 | Lines LinkTrace refused or has not recorded | Automatic | | The reason is in the LinkTrace tab, column M: put it right and upload again |
| B65 | Campaign marked live on LinkTrace on | Automatic | | From Mark as live on LinkTrace; not typed here |
| B66 | The LinkTrace check | Automatic | | Must read "OK: every code and post link is recorded in LinkTrace" after every upload; otherwise it says how many are missing |

**Section 8, the campaign type and the event (rows 68 to 77, new in v0.7).**

| Cell | Field | Type or automatic | Who | Keep in mind |
|---|---|---|---|---|
| B69 | Campaign type | Choose | KOL Planner | Standard or Event. Empty counts as Standard |
| B70 to B73 | Event name, date, city, venue | Type | KOL Planner | Only for an event. The client sets the date. The city must be on LinkTrace's geography list for the paid lines to target it |
| B74 | Attendance target (people) | Type | KOL Planner | Agreed with the client; empty if none was agreed |
| B75 | Attendance achieved (people) | Type | KOL Planner | The client's count, after the event. Empty until known |
| B76 | Attendance against the target | Automatic | | |
| B77 | The event check | Automatic | | "Not an event campaign", or asks for the name, date and city, then OK. An event date outside the campaign dates still reads OK, with a note: posts often run weeks ahead of an event |

An event campaign is planned like any other: the 60% reach rule, the organic share and a paid line all apply (the operator, 16 December 2026). The team's answer on how events run: a visit, an edit the same day, the post one or two days later, sometimes a post before the event inviting the audience; the client judges the event on attendance and on the posts' results.

Collagena: brand on TV, TikTok audience 4.7 million, Instagram 3.5 million, 3 to 30 November (four weeks), Rp 60 million for creators and Rp 115 million for paid social, engagement rate target 4.0%, approved 22 October, state Live, last uploaded 20 November. Section 7 reads 4 of 4 plan codes, 2 of 2 set-up codes, 46 of 46 content codes and 37 of 37 post links recorded, marked live on 3 November, and OK. Section 8 reads Standard.

### 5.2 Social plan

**Purpose.** The digital plan for TikTok and Instagram, laid out like the digital plan template. Mostly worked out; the only typing is the paid lines and, rarely, the planner's own frequency.

**Step 1 (rows 5 to 11)** repeats the campaign from the Campaign tab.

**Step 2, the rules (rows 5 to 11, yellow).** Mayora's rules of 9 December 2026, as ruled again by the operator on 11 December:

| Cell | Rule | Value |
|---|---|---|
| I5 | Reach, share of the audience (at least) | 60% |
| I6, I7 | Frequency with TV, without TV (at least) | 4, 8 |
| I8 | Paid 6-second view rate, TikTok (view-through) | 25% |
| I9 | Organic share of impressions (at least) | 20% |
| I10 | On-target band, plus or minus | 10% (the operator: "the room is 10%") |
| I11 | Your own frequency (white) | Only raises the frequency, never lowers it below the rule |

The old rules "organic share of 6-second views" and "organic 6-second share of 1-second views, 65%" are gone.

**Step 3, the targets (N5 to N11).** The chain in section 4: N5 audience, N6 frequency used, N7 people reached, N8 impressions, N9 organic 1-second views, N10 paid 1-second views, N11 paid 6-second views if bought on TikTok.

**The Budget block (P5 to S11).** Each budget against what is planned on it, what is left, and the paid views:

| Cell | Field | Collagena |
|---|---|---|
| S5, S6 | Budget for creators; planned on creators and buzzer packages | Rp 60,000,000; Rp 59,700,000 (creators Rp 58,700,000, one buzzer package Rp 1,000,000) |
| S7, S8 | Budget for paid social; planned on paid lines | Rp 115,000,000; Rp 110,350,000 |
| S9 | Left to plan | Rp 4,950,000 |
| S10 | Paid 1-second views to plan | 9,024,000 |
| S11 | Paid 1-second views planned | 9,025,000 |

**Step 4, the creator mix guide (rows 14 to 19).** All automatic. It splits the organic 1-second views by size group at the view shares set for the campaign in the Ways of Working (mega 50%, macro 40%, micro 8%, nano 2%), and prices each group at Mayora's target cost per view (Rp 40, 50, 70, 60). The same table in the Ways of Working shows the budget shares that follow from it (43%, 43%, 12%, 3%, at a blended Rp 47 per view): the workbook gives the same figures (Collagena: Rp 46.8), as the budget column shows.

Columns F, G and H turn those views into a rough team of creators:
- **F, average views per post:** what one post by a creator of that size gets, on Netlink's 2026 campaigns (mega 1,669,554; macro 317,665; micro 28,099; nano 29,022).
- **G, posts needed, about:** the group's organic views divided by F, rounded, at least 1. It answers "how many posts of this size would deliver these views?"
- **H, creators, about:** G as a range of people, assuming each creator does one or two posts: from half of G up to G.

Collagena, mega: 2,256,000 x 50% = 1,128,000 views; x Rp 40 = Rp 45.1 million the mega group can take; 1,128,000 / 1,669,554 = 0.7, so about 1 post and "1" creator. Macro: 902,400 / 317,665 = 2.8, so about 3 posts, which is 2 creators doing 1 or 2 posts each up to 3 doing one: "2 to 3". Micro: about 6 posts, "3 to 6"; nano: about 2, "1 to 2".

The right-hand columns (I to L) show what the KOL grid plans and whether each group's client cost is within the guide's budget. Teach it as a starting range, not a rule: Collagena plans 23 nano creators against a guide of "1 to 2", and is still "Within", because the guide checks money, not head count (Rp 2.3 million against Rp 2.7 million).

**Step 5, the activations (rows 23 to 62).** One row per activation, organic and paid in one table, planned on 1-second views and cost per view.

*Rows 24 to 31, the creator rows: nothing to type.* One row for each platform and size group (TikTok mega, macro, micro, nano, then the same for Instagram). Each counts the KOL grid rows that are Approved or Waiting client: creators, posts, planned 1-second views, the client cost and the cost per 1-second view. A row with no creators shows blank. Creator rows carry no 6-second figure. Collagena: TikTok mega 2 creators, 4 posts, 1,300,000 views, Rp 30 million, Rp 23.1 per view; TikTok macro 4, 8, 720,000, Rp 20.8 million; TikTok micro 8, 8, 144,000; TikTok nano 23, 23, 69,000 (24 were approved; the one whose piece was dropped is now Rejected); Instagram micro 2, 2, 24,000.

*Rows 32 to 61, the paid lines: typed by the Digital Planner.*

| Column | Field | Type or automatic | Keep in mind |
|---|---|---|---|
| A, B | No, "Paid" | Automatic | Appear when the platform is chosen |
| C | Platform | Choose | TikTok or Instagram, from Lists AC4 to AC5. YouTube is planned in Mayora's TV system, not here (v0.6.1) |
| E | Objective | Choose | Views, or Reach and frequency |
| F, G | Start, end | Type | The start date's month goes into the campaign name: W stays empty until F is typed |
| I | Pieces it boosts | Automatic | Counts the pieces on the Pieces tab that name this line. Empty at the plan stage: pieces are chosen on day 3 |
| J | Planned 1-second views (impressions) | Automatic | TikTok: budget / cost per 6-second view / 25%. Instagram: budget / cost per view |
| K | 6-second view rate | Automatic | 25% on a TikTok line; empty on an Instagram line |
| L | Planned 6-second views | Automatic | TikTok only: budget / cost per 6-second view |
| M | Budget, Rp | Type | |
| N | Planned cost per view, Rp | Type | TikTok: per 6-second view. Instagram: per 1-second view. From the platform's planning tool or recent campaigns |
| O | Set-up code | Automatic | DP code + S and the row: row 32 is S01, row 33 is S02, and so on. Clearing a line never renumbers the others. Never clear a line once its code is used: set its budget to 0 and say "stopped" in the note |
| P | Note | Type | |
| Q, R, S, T | Ad group: demography, interest, geography, placement | Choose | From the lists on the Lists tab (AH to AK), copied from LinkTrace's lists. The ad group name stays empty until all four are chosen. In the blank template these lists are empty until the Planning Lead fills them |
| U | Ad group: note | Type, optional | Added to the end of the ad group name |
| V | Buying | Automatic | From the objective and platform, on the Lists tab: Views on TikTok is CPV (cost per view), Views on Instagram is CPM (cost per thousand impressions), Reach and frequency is RF on both (Lists AE4 to AG7, matched on the keys in AL4 to AL7). Labels still to confirm (section 7) |
| W | Campaign name | Automatic | [month/year of the start] set-up code_ID_brand short form_title_platform short form (TT or IG, from Lists AC4 to AD5)_buying. Digital operations names the ad account campaign with it |
| X | Ad group name | Automatic | Set-up code_demography\|interest\|geography\|placement, then _note if U is filled |

Collagena:
- **S01, TikTok:** Rp 96 million at Rp 48 per 6-second view = 2,000,000 6-second views = 8,000,000 1-second views. Boosts 13 pieces. Campaign name `[11/26] DP-2611-007-S01_ID_Collagena_GlowMonth_TT_CPV`; ad group name `DP-2611-007-S01_F25-44|BeautyHealth|JavaSumatra|Feed`.
- **S02, Instagram:** Rp 14,350,000 at Rp 14 per 1-second view = 1,025,000 1-second views. Boosts 2 pieces. Campaign name `[11/26] DP-2611-007-S02_ID_Collagena_GlowMonth_IG_CPM`; ad group name `DP-2611-007-S02_F25-44|BeautyHealth|JavaSumatra|Reels`.

Together 9,025,000 paid 1-second views against 9,024,000 to plan: 100%.

**When is Step 5 filled?** The creator rows fill themselves as the KOL grid is built, so they are final once the grid is. The paid lines do not wait for the grid: they need only the paid 1-second views to plan (S10) and the paid budget, so the Digital Planner can type them as soon as Step 3 shows the targets. The checks then judge both together.

**The total row (62).** Creators 39; 1-second views 11,282,000 (organic 2,257,000 plus paid 9,025,000) against the impressions target of 11,280,000; 6-second views 2,000,000 (TikTok paid only); budget Rp 170,050,000 (with the buzzer package of Rp 1,000,000).

**The sixteen checks (rows 65 to 80; checks 11 to 16 are new in v0.7).** Green says OK; red says what is wrong. Three checks read a share against its target and pass within the 10% band (I10): from 90% to 110%. Below the band they read "Short of the target", above it "Above the target", both red. The checks count creators who are Approved or Waiting client, so the plan can be checked before the client answers. The plan does not go to the client with a red check.

| Check | Turns red when | Collagena |
|---|---|---|
| Impressions planned against the target | All planned 1-second views (row 62) are outside the band around the impressions target | OK: 100% |
| Frequency | The Campaign tab does not say whether the brand is on TV | OK |
| Organic share of planned impressions | The creators' 1-second views are below 20% of all planned 1-second views | OK: 20% |
| Organic 1-second views planned on the grid | The grid's planned views are outside the band around the organic target | OK: 100% |
| Paid 1-second views planned | The paid lines' 1-second views are outside the band around the paid target | OK: 100% |
| Budget | Creators and paid lines together cost more than the two budgets | OK |
| Campaign length | More than six weeks | OK |
| Boosted pieces without the brand in the first 10 seconds | Any piece marked boosted whose brand shows after 10 seconds | OK |
| Codes | After the approval date (Campaign B54) is filled, the media plan, KOL plan or paid plan code is missing | OK |
| Creator mix against the guide | A size group's client cost is above the guide's budget | OK |
| Paid support | Creators or buzzer packages are planned and no paid line is typed | OK |
| Event | An event campaign lacks its name, date or city, or a piece's phase or dates do not fit the event | OK: not an event campaign |
| Visits | A visit creator's availability is not answered, still waiting or No; no visit date; no way to split the cost; a visit amount above the cost; a piece posted more than two days after its visit | OK |
| Client-chosen creators, combined deals and bundles | A client-chosen creator is not vetted or still Waiting client; a combined deal is wired wrongly or has a row outside the plan; a bundle has no pieces agreed, or more than it holds | OK |
| Pieces entered against pieces agreed; a story's proof | An approved creator's piece rows differ from the pieces agreed; a posted story has no proof link | OK |
| Buzzer packages | A package is short after its end date, or lacks its buzzers bought, price or end date; list rows name no package | OK |

Checks 11 to 16 stay empty until a brand is chosen on the Campaign tab, and only count creators who are in the plan: a Rejected or Backup row never keeps a check red. Checks 3 and 4 now add any views a buzzer vendor guarantees to the creators' views.

**Step 6, the buzzer packages (rows 82 to 86, new in v0.7).** Worked out from the Buzzers tab: for packages with guaranteed views and for posting-only packages, the number of packages, buzzers bought, posts bought, guaranteed views, views delivered and cost. The cost counts against the creators' budget (S6) and in the total of row 62; guaranteed views are added to the plan's organic views; a posting-only package has no views and no cost per view. Collagena: one posting-only package, 10 buzzers, 10 posts, Rp 1,000,000 (invented).

Before the client approves, the codes check reads "Not yet: codes come after the client approves", in no colour. That is expected at the planning stage; it is not a fault.

### 5.3 Discovery

**Purpose.** The pool of creators the KOL Planner chooses from, exactly as the KOL discovery tool exports it. The KOL grid reads each creator's facts from here, so nobody retypes followers or views.

**How to fill it.** Paste the tool's creator export unchanged, from A5: its header row matches row 4. Do not reorder, rename or delete columns. A creator the tool does not have is added by hand at the bottom, in the same columns (at least the name, username, platform, followers, median views and interaction rate). The tab takes up to 500 creators. The same export is the file the team uploads to KoLINKS's campaign management.

**The 24 columns (A to X)**, as the tool names them: Name, Username, Platform, Email, Phone Number, Followers, Interaction Rate, Brand Fit, Product Fit, Median Views, Median Likes, Median Comments, Branded Median Views, Branded Median Likes, Branded Median Comments, Branded Interaction Rate, Organic Median Views, Organic Median Likes, Organic Median Comments, Organic Interaction Rate, Branded Content %, Branded to Organic Ratio, Guidelines Met, Guidelines Not Met.

**Column Y, the key (worked out).** The username without the @, a bar, and the platform, all in small letters (`sample_mega_01 | tiktok`). The KOL grid finds its creator by this key, so small and capital letters and the @ do not matter. The KOL grid's own key (B) keeps the platform as typed (`sample_mega_01 | TikTok`); LinkTrace and KoLINKS compare creator keys without regard to capital letters, so the two are the same creator.

Collagena: 42 creators (the 40 the client approved, of whom one later withdrew, and the 2 back-ups). Sample Nano 03 carries a guideline not met, "Audience under 60% Indonesia", which the KOL Planner sees on the grid (AV) before choosing.

### 5.4 KOL grid

**Purpose.** The creator plan. The top two blocks are worked out; the grid below is typed, one row per creator account.

**The plan by size group (rows 5 to 10) and by platform (rows 13 to 16).** All automatic, counting the rows whose client status is Approved or Waiting client (column AP says Yes), so the plan reads correctly before the client answers. For each group: creators, posts, planned 1-second views, share of views against the guide's share, client cost, cost per view against the target, planned engagements and the engagement rate. "Above" turns red. Collagena total: 39 creators, 45 posts, 2,257,000 planned views, Rp 58.7 million, Rp 26.0 per view (Sample Nano 02, whose only piece was dropped, is Rejected and so out of every total); mega takes 58% of the views against the guide's 50%, still "Within" on cost (Rp 23.1 per view against Rp 40).

**The grid (rows 23 to 222).** Freeze panes (the columns that stay in view while scrolling) keep the number, key and name in view while scrolling right. Fill it in this order: the handle and platform (KOL Planner), then Vetting (KOL Executive), and only for a creator who passes, the plan and the price.

| Col | Field | Type or automatic | Who | Keep in mind |
|---|---|---|---|---|
| A | No | Automatic | | |
| B | Creator key | Automatic | | Handle without the @, and platform as typed (the Discovery key lower-cases it; uploads compare keys without regard to capital letters). The Pieces tab picks creators by this key. A duplicate turns red: one account, one row |
| C | Name | Automatic, from Discovery | | "Add to the Discovery tab", in red, means the handle and platform are not on the Discovery tab: check the spelling, or add the creator there |
| D | Handle | Type | KOL Planner | With or without the @; it must match the username on the Discovery tab |
| E | Platform | Choose | KOL Planner | A creator on both platforms takes two rows |
| F | Category | Choose | KOL Planner | Mom, Beauty, Foodie and so on |
| G | Role (persona) | Type | KOL Planner | The role the creator plays in the idea |
| H | Followers | Automatic, from Discovery | | Sets the tier |
| I | Tier | Automatic | | From followers: Nano from 1,000, Micro from 10,000, Macro from 100,000, Mega from 1 million (Mega+, Mega++, Mega+++ from 5, 10 and 20 million) |
| J | Median views | Automatic, from Discovery | | The basis for planned views. The median is the middle figure of the creator's recent posts, so one viral post does not lift it |
| K | Interaction rate | Automatic, from Discovery | | |
| L | Source of the figures | Choose | KOL Planner | Skoop, TikTok One, the creator's analytics, counted by hand (see section 7) |
| M | Deliverables | Type | KOL Planner | As agreed, e.g. "2 TikTok videos; boost code (30 days)" |
| N, O | Pieces, posts | Automatic | | N: all the creator's pieces on the Pieces tab. O, the posts planned: the pieces agreed (BH) until a piece row names the creator, then the pieces not dropped (v0.7) |
| P | Planned 1-second views | Type | KOL Planner | Usually median views x posts, rounded. Collagena Mega One: 340,000 x 2, planned 700,000 |
| Q | Planned engagements | Type | KOL Planner | |
| R | Client's benchmark cost per view | Automatic | | From Lists, by tier and platform. "No benchmark" means the Lists tab is empty for that tier |
| S | Planned cost | Automatic | | Benchmark x planned views: what the views would cost at the client's benchmark |
| T | Estimated price | Type | KOL Planner | Before negotiation, and only after the creator passes vetting |
| U | Creator's final rate | Type | KOL Executive, with the KOL Planner | What the creator is paid, all pieces |
| V | Client cost | Type | KOL Planner | What the client is charged. Every cost in the workbook is the client cost |
| W | Cost per view, planned | Automatic | | Client cost / planned views |
| X | Priority | Choose | KOL Planner | P1 first choice, P2 back-up |
| Y | Client status | Choose | KOL Planner, the client or the Planning Lead | Waiting client, Approved, Rejected, Backup. Approved and Waiting client count in the plan; only Approved can be picked on the Pieces tab. A failed P1 becomes Rejected and its P2 Approved |
| Z | Vetting | Choose | KOL Executive | Pass, Fail, Not checked. Done before any price |
| AA, AB | Date contacted, date replied | Type | KOL Executive | |
| AC | Days to reply | Automatic | | |
| AD | Posts on time | Automatic | | Share of posted pieces on time |
| AE | Revision rounds, average | Automatic | | From the Pieces tab |
| AF | 1-second views on the day 14 screenshots | Automatic | | Sum of the creator's day 14 1-second views, shown only once every piece of the creator that is not dropped, posted or not, has its day 14 figure; empty until then, so a creator with a piece still to post is not judged on half the views. Stories are not waited for (v0.7) |
| AG | Cost per view on the screenshots | Automatic | | Client cost / day 14 views |
| AH | Classification | Automatic | | The team's rule: A (Rp 1 to 15), B (16 to 25), C (26 to 40), D (41 to 50), E (51 to 100), F (above 100). This is the final classification; the Report shows a running one |
| AI, AJ, AK | SLA, price and result scores | Automatic | | See below. From v0.7 the price score reads working media (BT) and is left out for a visit only estimated |
| AL | Rating, 1 to 5 | Automatic | | Empty until the result score (AK) exists. 4 or 5 green, 1 or 2 red |
| AM | Notes | Type | Anyone | |
| AN | Size group | Automatic | | Mega, Macro, Micro or Nano (every Mega tier is Mega; below Nano counts as Nano) |
| AO | Ease of working, 1 to 5 | Type | KOL Planner | The team's own view of how easy the creator was to work with: 5 easiest, 1 hardest. Subjective by design; it feeds the creator database in KoLINKS. Typed at the end (step 23). Collagena fills it for the mega, macro, micro and Instagram creators, for instance 4 for Sample Mega One |
| AP | In the plan | Automatic | | Yes when the client status is Approved or Waiting client |
| AQ | Approved key | Automatic | | The key, only when Approved. This column is the Pieces tab's list of creators |
| AR | Row in the Discovery tab | Automatic | | "Not found" when the handle and platform are not there |
| AS | Branded median views | Automatic, from Discovery | | Median views of the creator's branded posts: compare with J |
| AT | Branded content, % | Automatic, from Discovery | | How much of the creator's feed is paid content |
| AU | Product fit | Automatic, from Discovery | | The discovery tool's own score |
| AV | Guidelines not met | Automatic, from Discovery | | Read it before the shortlist goes to vetting. Collagena: Sample Nano 03, "Audience under 60% Indonesia" |

**How the rating works.** It is never typed. Three scores of 1 to 5, averaged and rounded:

- **SLA score** (service level agreement: how well the creator kept to the working terms): start at 5; take one off for each late post (at most two); one off if the average revision rounds are above 1; one off if the creator took more than 2 days to reply.
- **Price score:** client cost divided by the planned cost at the client's benchmark. At most 80%: 5; at most 95%: 4; at most 105%: 3; at most 120%: 2; above: 1.
- **Result score:** the classification. A 5, B 4, C 3, D 2, E and F 1. It appears only once every piece of the creator that is not dropped has its day 14 figure (AF).

The rating (AL) waits for the result score: until AK has a value, AL stays empty, even when the SLA and price scores are already showing.

Collagena, Sample Micro 1 (rated): replied in 2 days (the rule allows 2), posted on time, no revision round: SLA 5. Client cost Rp 600,000 against Rp 900,000 at the benchmark (67%): price 5. 21,731 views on the day 14 screenshot, Rp 27.6 per view, class C: result 3. Rating 4. Three creators are rated as of 20 November: Sample Micro 1, Sample Micro 5 and Sample Instagram 2.

Sample Mega One (not yet rated): replied after 5 days: SLA 4. Client cost Rp 16 million against Rp 18.9 million at the benchmark (85%): price 4. Its second piece posted on 19 November and has no day 14 figure yet, so AF, the classification, the result score and the rating are all empty. Sample Macro 2 is empty for the same reason: its second piece has not posted.

The thresholds sit on the Lists tab (Z4 to AA17), so the team can tune them without touching a formula.

**New in v0.7: columns AW to BW.** They follow the last v0.6.1 column (AV). White columns are typed; the grey ones are worked out.

| Col | Field | Type or automatic | Who | Keep in mind |
|---|---|---|---|---|
| AW | Account type | Choose | KOL Planner | Creator, or Media page (a local information account run as a page; the team's "homeless media"). Priced and judged like a creator. Buzzers go on the Buzzers tab |
| AX | Based in (city) | Type | KOL Planner | For an event or local campaign; found by hand |
| AY | Chosen by | Choose | KOL Planner | Netlink or Client. A client-chosen creator is entered as Approved (Y) and still vetted (Z) |
| AZ | Available on the visit date | Choose | KOL Executive | Yes, No, Waiting; for every creator whose fee covers a visit |
| BA | What the fee covers | Choose | KOL Planner | Content; Content and visit; Content and boost code; Content, visit and boost code; Other (see notes). Empty counts as Content |
| BB, BC | Of which the visit; of which the boost code, Rp | Type | KOL Planner | Only when the creator quotes it as its own amount. BB replaces the estimate; BC is for information |
| BD to BG | Videos, photos or carousels, stories, lives agreed | Type | KOL Planner | The numbers agreed with this account. A Reel is a video on the Instagram row |
| BH | Pieces agreed | Automatic | | The four added up; the posts planned (O) until piece rows exist |
| BI | Pieces entered against agreed | Automatic | | Waiting until approval; then OK, or Check with both counts by format. Empty for a creator not in the plan |
| BJ | Combined deal with | Choose | KOL Planner | On each of the creator's other rows, the creator key of their first row. Empty on the first row |
| BK | Deal key | Automatic | | Ties the rows of one deal |
| BL | Bundle: pieces in the whole bundle | Type | KOL Planner | A number here marks a bundle; the planning guide then uses branded median views |
| BM | Bundle: price for all its pieces, Rp | Type | KOL Planner | Only for a bundle across several campaigns; this campaign's share is then worked out and V is ignored |
| BN | Posts that carry a views target | Automatic | | Posts not dropped, less the stories |
| BO, BP | Guide: views per post; planned views | Automatic | | Median views (branded median for a bundle) x the views correction (Lists AA26) x the posts that carry views. P stays typed |
| BQ | Price before any split, Rp | Automatic | | V, or a bundle's share by the pieces agreed here |
| BR | Deal weight | Automatic | | The planned cost at the benchmark (S), or planned views (P) when a row of the deal has no benchmark |
| BS | **Client cost in the plan, Rp** | Automatic | | V for an ordinary creator; a combined deal's split; a bundle's share. Every total reads this column |
| BT | Working media, Rp | Automatic | | See below |
| BU | Non-working media (the visit), Rp | Automatic | | BS less BT |
| BV | Cost per view on working media, planned, Rp | Automatic | | BT / planned views |
| BW | Row check | Automatic | | For a creator in the plan: OK, or Check with what to look at, in red. Not in the plan for a Rejected or Backup creator |

**Working and non-working media (the operator's method, 16 December 2026).** A visit does not turn into views, so its cost is kept apart from the cost that does. Only a creator whose fee covers a visit (BA) is split:
- when the creator quotes the visit as its own amount (BB), working media is the cost less that amount;
- otherwise working media is the planned views x the tier's benchmark cost per view (column S), never more than the cost, and the visit is the rest;
- with no benchmark and no amount, the whole cost stays working and the row check asks for the visit amount.

Illustration with invented figures: a creator charged Rp 30,000,000 for two videos and a visit, 700,000 planned views, benchmark Rp 27 per view. Working media Rp 18,900,000; non-working media Rp 11,100,000. The totals are at the foot of the grid (row 224, with shares in row 225), by size group and platform at the top (columns M to O), and on the Report (section 7). Teach one caution: where the visit is estimated this way, the planned cost per view on working media equals the benchmark by construction, so it proves nothing at planning; the non-working share is the planning figure, and the achieved cost per view is the one that means something.

**The price score and visits.** The price score (AJ) reads working media against the benchmark cost. For a visit creator with no quoted visit amount it is left empty, and the rating (AL) is the average of the SLA and result scores. The classification (AH) still reads the whole client cost against the day 14 views.

**A combined deal.** One creator, a TikTok account and an Instagram account, one price: for example two TikTok videos, one Instagram Reel and one Instagram story. The creator keeps two rows (one account, one row). Type the numbers agreed on each row (BD to BG), type the one price in V on the first row, leave V empty on the second, and on the second row pick the first row's key in BJ (a third account does the same: every other row names the first). The workbook splits the price between the rows by planned views at the benchmark, so each platform carries its share. Three things to teach: every row of the deal must be in the plan, or part of the price falls outside the totals (the row check says so); a visit is chosen on every row of the deal or on none; and a quoted visit amount is typed per row. Illustration with invented figures: Rp 1,000,000 for a TikTok row planned at 18,000 views and an Instagram row planned at 12,000, both at Rp 50 per view: Rp 600,000 and Rp 400,000.

**A bundle.** One creator contracted for many posts over months. It is planned on the discovery tool's branded median views over the past 30 days (median views when the tool has no branded figure), because every post in a bundle is branded, and it is judged on the total of its pieces, as every creator is. When the bundle sits in one campaign, type its pieces and its price as for any creator and put the number of pieces in BL. When it runs across several campaigns, also type the whole bundle's price in BM: this campaign's share is BM x the pieces agreed here (BD to BG) / BL, so type the pieces agreed. The team's answer: a bundle usually costs 10 to 20% less per piece.

**Piece rows are still entered by hand.** The workbook counts the contents from the numbers agreed, but it does not create the rows on the Pieces tab: a content code belongs to its row, and LinkTrace refuses a code that moves. BI says when the rows entered match the numbers agreed.

Collagena: every creator is a Creator chosen by Netlink, the fee covers content and a boost code, and the pieces agreed match the pieces entered. Cost in the plan Rp 58,700,000, all of it working media; no visit.

### 5.5 Pieces

**Purpose.** One row per agreed piece of content: the code, the production, the posting, the boost. The busiest tab, filled almost entirely by the KOL Executive: the date posted and the post link are typed here, the boost and the day 7 and day 14 figures are entered through KoLINKS.

**The one rule to teach before anything else.** The content code is made from the row's position: row 5 is C001, row 6 is C002, and so on. So:
- never delete a row, never sort the tab, never insert a row in the middle;
- a piece that is cancelled is marked Dropped = Yes (it turns grey with a line through it and keeps its code);
- a new piece always goes in the next empty row at the bottom.

Filtering to look at rows is safe. Sorting is not.

| Col | Field | Type or automatic | Who | Keep in mind |
|---|---|---|---|---|
| A | No | Automatic | | |
| B | Creator key | Choose from the KOL grid | KOL Executive | The list holds only creators the client approved |
| C | Name | Automatic | | Red when the piece is not dropped and its creator is not (or no longer) Approved on the KOL grid. A dropped piece of a rejected creator stays plain. "Not in the KOL grid" means the key is wrong |
| D | Piece number | Automatic | | 1, 2, 3 for each creator |
| E | Content code | Automatic | | KC code + C001 and onwards. "Needs the KOL plan code" until Campaign B23 is pasted |
| F | Format | Choose | KOL Executive | Video, Photo, Carousel, Story, Live |
| G | Duration, seconds | Type | KOL Executive | Needed for the creative name |
| H | Brand shows at, seconds | Type | KOL Executive | Needed for the creative name, and decides K |
| I | Planned 1-second views | Automatic | | The creator's planned views split evenly over their pieces that are not dropped and not stories; empty for a story (v0.7) |
| J | Client review needed | Choose | KOL Executive | Yes or No |
| K | Brand in the first 10 seconds | Automatic | | Yes when H is 10 or less. Decides whether the piece can be boosted |
| L | Can be boosted | Automatic | | Yes, or "Organic only" |
| M to V | Storyline, draft, final | Type and choose | KOL Executive | For each stage: due date, link, the client's word (Waiting client, Revise, Approved, Not needed); then the revision rounds used |
| W | Posting due | Type | KOL Executive | |
| X | Date posted | Type (white) | KOL Executive | Typed on posting, before the upload that carries it (the operator, 14 December 2026). It drives posted on time, the stage, creator spend and the day 3, 7 and 14 dates; KoLINKS starts reading the post from this date |
| Y | Post link | Type (white) | KOL Executive | Typed on posting, before the upload that carries it (the operator, 14 December 2026). LinkTrace records the link against the content code; Apify (for KoLINKS) uses that table to decide which posts to fetch. Check the link before the first upload that carries it: once recorded, a later upload cannot change it (LinkTrace refuses it). It also goes to digital operations for the boost |
| Z | Posted on time | Automatic | | "Late by n days" turns red and lowers the SLA score |
| AA | Stage | Automatic | | Not started, Storyline: sent, Draft: Revise, Approved: ask to post, Posted, Dropped |
| AB | Boosted | Blue (KoLINKS) | Digital Planner with the KOL Planner, in KoLINKS | Decided on day 3 after the piece posts, from the dashboard's boost candidates. Yes shades the row green. Red if the brand is not in the first 10 seconds |
| AC | Boost code | Blue (KoLINKS) | KOL Executive, in KoLINKS | From the creator (TikTok's authorisation code; Instagram's partnership permission) |
| AD | Paid line | Blue (KoLINKS) | Digital Planner, in KoLINKS | One of the set-up codes from the Social plan: which paid line, and so which ad account campaign, the boosted piece runs in. See below |
| AE | Creative name | Automatic | | Made here: KOL_<content code>_<duration>s_Brand@<seconds>s, e.g. KOL_KC-2611-001-C001_15s_Brand@2s. Empty until E, G and H are filled. Also on the Digital ops tab |
| AF, AH | Day 7 and day 14: 1-second views | Blue (KoLINKS) | KOL Executive, in KoLINKS | **Typed in KoLINKS, not here** (the operator, 10 December 2026). The KOL Executive uploads the creator's screenshot of their own analytics on the piece's results screen in KoLINKS and types the figures there; the screenshot is kept as proof. TikTok's screenshot rounds views to the thousand: 61.7K is typed as 61,700. Instagram's screenshot includes views from ads. Empty until the screenshot is in: never 0. The rating on the KOL grid reads the day 14 views from here |
| AG, AI | Day 7 / Day 14: engagements: likes, comments, shares, saves (KoLINKS) | Blue (KoLINKS) | KOL Executive, in KoLINKS | From the same screenshot: likes, comments, shares and saves added together, typed in KoLINKS and written back by it. Until v0.5 these columns held 6-second views; TikTok's screenshot shows no 6-second figure, so no organic 6-second figure is kept. Never 0 for unknown |
| AJ | Client cost of this piece | Automatic | | The creator's client cost in the plan (KOL grid BS, v0.7) split over their pieces that are not dropped. Counts as spent when the piece posts |
| AK | Dropped | Choose | KOL Executive | Yes keeps the code and removes the piece from every total |
| AL | Notes | Type | Anyone | |

**The blue columns and KoLINKS: be honest with the team.** The operator ruled that the boost (yes or no, the paid line, the boost code) and the day 7 and day 14 figures are entered in KoLINKS, on its entry screens, and that KoLINKS writes them back into these blue columns. Since v0.6 the date posted and the post link are not among them: they are typed in the sheet (X, Y), and the sheet is the master of post links; KoLINKS's entry screen shows them and keeps the boosts and the screenshots. That write-back is not built yet. Until it is, the meeting's fallback is a "download report" button in KoLINKS: the report comes from KoLINKS, and the blue columns in the shared sheet stay empty. While they are empty, the Digital ops tab has no rows, the paid lines show no pieces boosted, and the creator rating stays empty. How digital operations receives the boost rows meanwhile is open (section 7). The worked example shows the columns filled, as they will look once the write-back works.

**Why the paid line (AD) matters.** A campaign can have more than one paid line: TikTok and Instagram, or two TikTok lines with different budgets or audiences. Each paid line is one campaign in the ad account, named with its set-up code. When a piece is boosted on day 3, AD says which of those campaigns its ad goes into. Three things follow from it:
- digital operations knows where to set the ad up (the Digital ops row carries the line's campaign and ad group names);
- the Social plan counts the pieces each line boosts (Step 5, column I), so the planner sees how the paid budget is spread (Collagena: 13 pieces on S01, 2 on S02);
- when the paid figures come back from Ads Manager, the set-up code in the campaign name ties the spend to the paid line, and the content code in the ad name ties the views to the piece. Supabase joins both to the plan with no one matching by hand.

**How a creative name is matched to its post.** Each row of the Digital ops tab holds the content code, the boost code and the creative name side by side. The boost code opens that one post in the ad account, so digital operations sets up the ad from the boost code and names it with the creative name on the same row. Nobody needs to watch the video to know which piece it is. The paid figures then find the piece by the content code inside the ad's name.

Collagena, as of 20 November: 46 pieces, C001 to C046. C024 (Sample Nano 02) is dropped: the creator withdrew before filming, on 18 November; she is set to Rejected on the KOL grid and her fee is not charged. C014 and C033 show the brand at 12 seconds, so they are "Organic only" and not boosted. 15 pieces are boosted; pieces posted in the last three days have no boost decision yet. The two Instagram Reels carry 1-second views and engagements like the TikTok pieces: C022 has its day 7 and day 14 figures, C021 (posted 7 November) its day 7 only.

**New in v0.7: columns AM to AQ.**

| Col | Field | Type or automatic | Who | Keep in mind |
|---|---|---|---|---|
| AM | Phase or wave | Choose | KOL Executive | Before the event, On the day, After the event; or Week 1 to Week 5 for a campaign run in weekly waves. One campaign holds all its waves: never split a campaign by week |
| AN | Visit date | Type | KOL Executive | The post is expected within two days of the visit |
| AO | Place of the visit or event | Type | KOL Executive | |
| AP | Proof link | Type | KOL Executive | For a story: the link to the screenshot of its views, kept in the campaign folder. The story's own link dies after 24 hours |
| AQ | Piece check | Automatic | | OK, or Check: before the event but due or posted on or after it; on the day or after the event but due or posted before it; posted more than two days after the visit; a visit date that is not a date; a posted story with no proof; an event piece with no phase |

**Stories.** A story is entered like any piece, with format Story. It takes no planned views (column I is empty, and the creator's planned views are split over their other pieces), it does not hold up the creator's rating, and its proof is the screenshot link in AP. It still takes its share of the creator's cost.

### 5.6 Quality check

**Purpose.** A record of every check of every piece, at each stage and round: the seven-point content check. One row per check, never overwritten: a second round is a new row.

| Col | Field | Type or automatic | Keep in mind |
|---|---|---|---|
| A | No | Automatic | |
| B | Content code | Choose from Pieces | |
| C | Creator | Automatic | |
| D | Stage | Choose | Storyline, Draft, Final |
| E | Round | Type | 1, 2, 3 |
| F to L | Seven lines: brief match, disclosure, claims, no competitors, music licensed, no sensitive content, technical | Choose each | Pass, Revise, Not applicable |
| M | Result | Automatic | In progress until all seven are filled; Pass only when none is Revise |
| N, O | Checked by, date | Type | |
| P | Comment | Type | What must change, when the result is Revise |

Filled by the KOL Executive.

### 5.7 Digital ops

**Purpose.** The one sheet digital operations works from. Since version 0.5 it is worked out in the workbook (flow B, the operator, 11 December 2026): nobody types here and LinkTrace writes nothing into it. Row n of this tab mirrors row n of the Pieces tab, and shows a row only for a piece that is boosted and not dropped; the rows between stay empty. Use the filter on column A to see only the boosted pieces.

Digital operations sets up each ad from its row, after the content is ready. They may refuse a set-up when the process was not followed (for example, no boost code, a brand shown after 10 seconds, a name missing); the team fixes what was skipped and uploads again.

| Col | Field | Example (Collagena, row 5) |
|---|---|---|
| A | No (the piece's number) | 1 |
| B | Paid line (set-up code) | DP-2611-007-S01 |
| C | Platform | TikTok ("Paid line not found" if the set-up code matches no line) |
| D | Campaign name | [11/26] DP-2611-007-S01_ID_Collagena_GlowMonth_TT_CPV |
| E | Ad group name | DP-2611-007-S01_F25-44\|BeautyHealth\|JavaSumatra\|Feed |
| F | Content code | KC-2611-001-C001 |
| G, H | Creator, handle | Sample Mega One, @sample_mega_01 |
| I | Post link | the creator's post |
| J | Boost code | from the creator |
| K | Creative name | KOL_KC-2611-001-C001_15s_Brand@2s |

Collagena: 15 rows, 13 on the TikTok line S01 and 2 (the Instagram Reels) on S02.

**What LinkTrace does with it.** On each upload LinkTrace records every code and name the workbook made (content codes, set-up codes, campaign, ad group and creative names) and every post link in its own table and checks them. It issues only the four plan codes, and writes only its own tab, in the copy it hands back (section 3).

### 5.8 Report

**Purpose.** The report template, read as **pace against the plan**. The grey plan columns fill from the workbook as you plan; the blue "Achieved" columns are filled by KoLINKS from the live dashboard, and KoLINKS exports the report as PowerPoint, PDF or Excel, named with the media plan code, the report type and the date. Until KoLINKS writes into the workbook, the report comes from its "download report" button instead (section 5.5). The same tab serves the weekly report and the end-of-campaign report: at the end, the time elapsed is 100% and every pace reads as the final result against the plan.

**The dashboard and the Report** (v0.6). The dashboard copies the Report row by row: row 26 against the target in Social plan N8, rows 27 to 30 against the planned lines. Every figure on it is live; a figure not yet covered by a checked weekly report carries an "unchecked" mark. It shows TikTok and Instagram only, with X and Threads later. Instagram's daily engagements read "likes and comments only" until the screenshot is in, because Apify gives no shares or saves for Instagram.

**The header.** Codes, period, report type, "Figures as of" (B11), prepared and checked by, file name. Collagena: "Weekly (week 3)", figures as of 20 November 2026.

**Section 1, Pace: how much of the campaign has passed.**

| Row | Field | Kind | How it works |
|---|---|---|---|
| 17, 18 | Start date, End date | Automatic | From the Campaign tab |
| 19 | Live days | Automatic | End less start, plus one (both days counted). Collagena: 3 to 30 November, 28 days |
| 20 | Days elapsed | Automatic | Up to the "Figures as of" date in B11, or today's date while B11 is empty; never below 0 or above the live days. Collagena, as of 20 November: 18 |
| 21 | **Time elapsed** | Automatic | Days elapsed / live days. Collagena: 64%. Everything below is read against this one figure |
| 22 | On-pace band | Type (Planning Lead) | 10%, set by the operator (10 December 2026): a measure is "on pace" when its pace is between 90% and 110%. Change it only when it is agreed |

**Section 2, Against the plan.** One row per measure, eight columns:

| Column | What it shows | How it is worked out |
|---|---|---|
| B, Plan | The whole campaign's plan | From the Social plan and the KOL grid |
| C, Expected by now | Where the measure should be today if it moves evenly | Plan x time elapsed |
| D, Achieved to date | The dashboard's figure | Blue, written by KoLINKS; impressions, the blended views and engagements, the three engagement rates and the three costs per 1-second view are worked out from the rows above |
| E, **Goal elapsed** | How much of the plan is done | Achieved / plan |
| F, **Pace** | Whether that is ahead of or behind the clock | Goal elapsed / time elapsed. 100% means exactly on time |
| G, Status | The reading in a word, green or red | By the rule for that kind of measure, below |
| H, How it is read | The rule, in words | |

The measures, in order (rows 26 to 43):

| Row | Measure | Plan comes from | Collagena week 3: plan, achieved, goal elapsed, pace, status |
|---|---|---|---|
| 26 | **Impressions against the target** (governing) | The impressions target (Social plan N8) | 11,280,000; 7,438,449; 66%; 103%; On pace |
| 27 | Organic 1-second views | The creator rows of Step 5 | 2,257,000; 1,818,449; 81%; 125%; Ahead |
| 28 | Paid 1-second views (the ad's video views on TikTok, video plays on Instagram) | The paid lines of Step 5 | 9,025,000; 5,620,000; 62%; 97%; On pace |
| 29 | 1-second views, blended | Both | 11,282,000; 7,438,449; 66%; 103%; On pace |
| 30 | Paid 6-second views (TikTok) | The TikTok paid lines | 2,000,000; 1,240,000; 62%; 96%; On pace |
| 31 | Engagements, organic | KOL grid K10 | 90,280; 75,763; 84%; 131%; Ahead |
| 32, 33 | Engagements, paid and blended | Not planned | 21,400 and 97,163; Achieved only |
| 34 | Engagement rate, organic | Campaign B45 | 4.0%; 4.2%; At or above plan |
| 35, 36 | Engagement rate, paid and blended | Not planned | 0.4% and 1.3%; Achieved only |
| 37 | Pieces posted | The pieces not dropped | 45; 37; 82%; 128%; Ahead |
| 38 | Creator spend (client cost consumed) | Social plan S6 | Rp 58.7 million; Rp 54.4 million; 93%; Within budget |
| 39 | Paid spend | Social plan S8 | Rp 110.35 million; Rp 69 million; 63%; 97%; On pace |
| 40 | Cost per view, organic (per 1-second view) | Creator spend / organic views | Rp 26.0; Rp 29.9; Above plan |
| 41 | Cost per view, paid (per 1-second view) | Paid spend / paid views | Rp 12.2; Rp 12.3; Slightly above plan |
| 42 | Cost per view, blended (per 1-second view) | Both spends / all views | Rp 15.0; Rp 16.6; Above plan |
| 43 | Cost per 6-second view, TikTok paid | TikTok paid budget / TikTok 6-second views | Rp 48; Rp 48.4 (written by KoLINKS); Slightly above plan |

Impressions achieved are the blended 1-second views: organic plus paid. Its plan is the target itself, so row 26 answers "are we delivering the impressions the rules require?", and row 29 answers "are we delivering what we planned?". In Collagena the two plans differ by 2,000 views. A paid 1-second view is the ad's video views on TikTok and its video plays on Instagram, the figure subtracted from a post's total to give organic; the ad's impressions as the platform counts them are shown apart and never added.

The rules, by kind of measure:

| Kind | Measures | Rule |
|---|---|---|
| Volumes | Impressions, organic 1-second views, paid 1-second views, blended 1-second views, paid 6-second views (TikTok), organic engagements, pieces posted | Should track the time elapsed. "Ahead" above the band, "On pace" within it, "Behind" below it |
| Paid spend | Paid spend | Should track the time elapsed. "On pace" within the band; "Under-spending" or "Over-spending" outside it, both flagged red |
| Creator spend | Client cost consumed | May run ahead of time, because a creator's fee counts on the day the piece posts and most pieces post early. The pace is shown but not judged; it is flagged only when "Over budget" (above 100% of plan) |
| Rates | Organic engagement rate | Not paced. Compared with the plan: "At or above plan", "Slightly below plan" (within the band), "Below plan" |
| Not planned | Paid engagements, blended engagements, paid and blended engagement rates | Shown as achieved only ("Achieved only"): nothing is planned for them. The plan holds organic engagements only |
| Costs | Cost per view organic, paid and blended (each per 1-second view); cost per 6-second view, TikTok paid | Not paced. Compared with the plan, lower is better: "At or below plan", "Slightly above plan" (within the band), "Above plan" |

**Cost per view is per 1-second view** everywhere (the operator, 11 December 2026): creators, paid and blended. TikTok's buying cost per 6-second view is kept as its own line (row 43), because that is the price the TikTok line is bought at.

**Engagements and the engagement rate, three ways** (the operator, 10 December 2026), as for views and costs: organic (engagements on the post less the paid ones, / organic 1-second views), paid (paid engagements from the ad account, / paid 1-second views) and blended (all engagements / all 1-second views). Collagena week 3: 4.2%, 0.4% and 1.3%. The organic rate is the one compared with the plan; a boost adds many views and few engagements, which is why the paid and blended rates are lower and are never read as the content's quality.

**How to read the Collagena week 3 report** (as of 20 November, 64% of the time elapsed): impressions are at 66% of the target, a pace of 103%, "On pace": the governing measure is where it should be. Organic 1-second views are at 81% of plan, a pace of 125%, "Ahead"; paid 1-second views at 62%, a pace of 97%, "On pace"; paid spend at 63%, a pace of 97%, "On pace"; creator spend at 93% of plan with 64% of the time gone, "Within budget", as expected, because 37 of the 45 pieces have posted. The organic cost per view reads "Above plan" (Rp 29.9 against Rp 26.0), and the blended one with it (Rp 16.6 against Rp 15.0): the fees are counted while the views are still building. That is a timing effect, and the reading says so; judge it at the end.

**Two things to keep in mind.** Organic views build in the days after each post, so in the first week organic measures can read "Behind" even when every piece posted on time. And the boost starts on day 3 or 4 after a post, so in week 1 the paid measures can read slightly behind too. Read the status with the posting schedule in mind, not on its own.

**Sections 3 and 4, by size group and by platform.** Creators, pieces posted, planned 1-second views, organic and paid 1-second views achieved, client cost, organic cost per view, organic engagement rate, then the goal elapsed on organic 1-second views (J) and its pace (K), red when behind the band. Paid is shown in 1-second views here. Collagena, mega: 1,136,423 organic views of 1,300,000 planned (87%, pace 136%) and 3,462,558 paid 1-second views.

**Section 5, by creator.** Every Approved creator, in the grid's order: planned, organic and paid 1-second views, engagement rate, client cost, organic cost per view, the **running** classification (on the views to date, written by KoLINKS), the rating from the KOL grid and the creator's goal elapsed (L). There is no pace per creator: creators post on different days, so their clock is their own posting date, not the campaign's. Teach the difference between the two classifications: the Report's is running and moves every week; the KOL grid's (AH) is the final one, on the day 14 screenshots. Collagena: Sample Micro 3 posted on 17 November, three days before the report, and reads "E (CPV 51-100)" running; that says nothing yet about the creator. The rating column is empty for every creator except the three already rated on the KOL grid (Sample Micro 1, Sample Micro 5, Sample Instagram 2).

**Section 6, the reading.** What worked, what to change, decisions taken. Written by the KOL Planner in KoLINKS, which writes it back here (Flow, step 23); that is why the cells are blue.

**Section 7, new in v0.7 (rows 267 to 289), worked out from this workbook.** It sits below the reading so that no row above it moves. Rows 26 to 43 above stay creators only, as in v0.6.1, because KoLINKS does not read buzzers; buzzer packages appear only here. Rows 269 to 278: the creator cost in the plan, working media, non-working media and its share; the organic cost per view on the whole creator cost and on working media, plan and achieved (the achieved figure on working media is an estimate: creator spend to date x the plan's working share); the event's attendance, target and count; the buzzer packages' posts bought and delivered, cost, and guaranteed views against the vendor's recap. Rows 280 to 289: pieces, planned views and day 14 views by phase or wave, then the pieces with no phase. Collagena: Rp 58,700,000, all working media; 10 buzzer posts of 10; every piece under "No phase".

### 5.9 Brands and Lists

**Brands.** 48 Mayora brands, from the media plan's audiences and Netlink's brand dataset. Yellow: changed by the Planning Lead when Mayora changes a brand's audience, team or media mix. 19 brands have no Mayora audience yet. Twenty empty rows at the bottom take new brands. New in version 0.5: column J, the brand's short form in names (the brand without spaces, hyphens or apostrophes, as on LinkTrace), used in every campaign name. The categories (column D) match LinkTrace's list of 15; v0.6 spells two of them "Biscuits" and "Chocolate and wafer" (the old spellings Biscuit and Wafer & chocolate are gone).

**Lists.** Yellow standards, changed only when agreed:
- the drop-down lists (D to O);
- the follower bands for tiers (A to B), with the size groups spelled Mega+, Mega++, Mega+++ (no space);
- the client's benchmark cost per view by tier and platform (Q to S). **This is empty in the blank and must be filled for each client** before the KOL grid can price;
- the creator mix guide (U to X): shares, target cost per view, Netlink's 2026 views per post;
- the rating rules and the classification scores (Z to AA);
- new in v0.7, the views correction (AA26, 100%): the share of the discovery tool's views counted as 1-second views. It only scales the planning guide on the KOL grid (BO), and stays at 100% until the check on what the tool's views measure is done;
- new in v0.7, the lists for the campaign type, account type, who chose the creator, availability, what the fee covers and the phase or wave (AN to AS). Keep the word "visit" in any fee choice that includes a visit: the split looks for it;
- new, the parts of the ad account names (AC to AL): the platform short forms (AC4 to AD5: TikTok TT, Instagram IG; the paid lines choose their platform from AC4 to AC5), the buying label for each objective and platform (AE4 to AG7, with their keys in AL4 to AL7: CPV, CPM, RF), and the four ad group part lists, demography, interest, geography and placement (AH to AK). **The four part lists are empty in the blank**: the Planning Lead copies the values from LinkTrace's lists and checks them with digital operations. Collagena's example values (F25-44, BeautyHealth, JavaSumatra, Feed, Reels and so on) are invented.


### 5.10 LinkTrace (new in v0.6.1)

**Purpose.** What LinkTrace has recorded for this campaign, in the workbook itself, so anyone holding the file can see it without opening LinkTrace. **Written by LinkTrace at each upload; nobody types here.** Empty in the blank. Light blue throughout, values only.

| Cells | Holds |
|---|---|
| A1 | "LinkTrace: what LinkTrace has recorded for this campaign. Written by LinkTrace; do not type in this tab." |
| B3 to B10 | Campaign title; workbook version read (Flow A1); last processed on (date and time, WIB); processed by; how it came (Upload, or Google Sheets link later); campaign live on; marked live by; PO numbers recorded |
| Row 13 | Headers: Kind, Code, Tab, Row, Campaign name, Ad group name, Creative name, Post link, This upload, Recorded in LinkTrace, First recorded on, Last changed on, Note |
| Row 14 on | One row per code: the plan codes, then the set-up codes in Social plan order, then the content codes in Pieces order. "This upload" is New, Unchanged, Changed, Dropped or Refused; "Recorded in LinkTrace" is Done or Not done |

The layout is fixed in the note to LinkTrace of 15 December 2026, Part B: Campaign section 7 counts these exact words, so neither side changes them alone. Collagena: written after the 20 November upload, 52 rows (4 plan codes, 2 set-up codes, 46 content codes), all Done; the dropped piece C024 reads Dropped, "Cancelled in LinkTrace".

### 5.11 Buzzers (new in v0.7)

**Purpose.** A buzzer is a small paid account, usually nano, bought in bulk through a vendor. The team's answers of 16 December 2026: the largest buy so far was 3,000 buzzers for one brand's campaign; the vendor gives the full list before they post; the list is taken as it is, and an unsuitable buzzer can be changed through the vendor; the usual buy is posting only, with no views target, and a vendor who guarantees views charges 10 to 20% more. So buzzers are not creator rows: they are a package and a plain list.

**The packages (rows 6 to 25), one row per package.**

| Col | Field | Type or automatic | Keep in mind |
|---|---|---|---|
| B | Package code | Automatic | The KOL plan code plus B and the row, for example KC-2611-001-B001. One code per package. **LinkTrace does not read this tab, so the code is not recorded there yet**: use it inside the team only |
| C, D | Vendor; platform | Type; choose | Typing the vendor switches the row on. A package on both platforms takes two rows |
| E, F, G | Buzzers bought; posts each; posts bought | Type; type; automatic | Posts each empty counts as one |
| H, I, J | Price per buzzer; package price; package cost, Rp | Type; type; automatic | Before tax. Type one of the two; when both are typed, the package price is used |
| K, L | Guaranteed 1-second views; kind | Type; automatic | Only when the contract guarantees views: never an estimate. Empty makes the package Posting only |
| M, N | Start; end | Type | After the end date, a package with posts missing reads Short |
| O, P, Q | Rows listed; posts delivered; delivered against bought | Automatic | A row with a post link is a post delivered. Q asks for the buzzers bought, the price or the end date while one is missing; Q26 counts list rows that name no package |
| R, S | Cost per guaranteed view; views delivered | Automatic; type | S is the vendor's recap, typed at the close |
| T | Notes | Type | |

**The buzzers (rows 30 to 3029), one row per post.** Paste the vendor's list before the buzzers post: pick the package's number (B, the number in column A of its row), paste the handle (C). The list is tied to the package by its number, so it can be pasted before the KOL plan code exists. After posting, paste the post link (E) and the date (F). A buzzer changed through the vendor is marked Replaced = Yes (G) and stops counting; the replacement is a new row at the bottom. A buzzer who makes two posts takes two rows.

**How a package counts.** Its cost is inside the creators' budget and in the plan's total. A package with guaranteed views adds them to the plan's organic views and has a cost per guaranteed view. A posting-only package has no views and stays outside cost per view and the 20% organic share: it is measured on posts delivered against posts bought (Social plan Step 6 and check 16; Report section 7).

**What is not built yet.** LinkTrace does not record the package code or the buzzers' post links, and KoLINKS does not read the posts daily: reading up to 3,000 posts a day is a cost decision for later (the operator, 16 December 2026).

Collagena: one invented posting-only package, 10 buzzers at Rp 100,000, all 10 posts delivered between 10 and 18 November.

---

## 6. The rules to train the team on

1. **Never type over grey or blue.** If a grey cell looks wrong, the fault is in a white cell it reads. Blue figures are entered in KoLINKS. The date posted and the post link (Pieces X, Y) are white since v0.6: typed by the KOL Executive and checked before the upload.
2. **Never delete, sort or insert rows on the Pieces tab or among the paid lines.** Content codes and set-up codes come from row positions, and LinkTrace and KoLINKS refuse an upload where a code has moved. Drop, do not delete; add at the bottom; stop a paid line with budget 0, never by clearing it.
3. **Empty means unknown.** Never type 0 for a figure you do not have.
4. **Four codes are pasted; everything else is made by the sheet.** LinkTrace issues the strategy, media plan, KOL plan and paid plan codes. Content codes, set-up codes, campaign names, ad group names and creative names are made in the workbook. Nobody types a code or a name by hand.
5. **Approved and Waiting client count in the plan; only Approved goes on the Pieces tab.** A rejected creator or a back-up is in the grid but in no total.
6. **Every rupiah figure is before tax. Every cost is the client cost**, except the creator's final rate (column U), which is what we pay. **Every cost per view is per 1-second view**, except TikTok's buying cost per 6-second view.
7. **Upload after each change that matters, to both LinkTrace and KoLINKS**, and type the date in Campaign B55. Each upload replaces the plan held there; KoLINKS keeps an upload log. Check every post link before the first upload that carries it: once recorded, it cannot be changed. LinkTrace gives the workbook back with its LinkTrace tab: keep that copy, and read Campaign section 7, which must say OK.
8. **One workbook per KOL plan code**, kept as a shared Google Sheet made from the template, in the campaign's Google Drive folder, named as in Campaign B19.
9. **When in doubt, read the note.** Every header and label carries a note saying what goes there, who fills it and when; the Flow tab gives the order. Point at the cell (or open its note) before typing into a column for the first time.
10. **An event or a visit changes nothing in the rules.** Reach 60%, organic at least 20% and a paid line still apply. A visit is non-working media, worked out by the sheet for a creator whose fee covers a visit.
11. **One creator, one row per account; one price, typed once.** A combined deal's price goes on the first row; the second row names the first. Type the numbers of pieces agreed, and enter piece rows until the check reads OK.
12. **Buzzers go on the Buzzers tab, never on the KOL grid.** A posting-only package has no views; never type an estimate as a guaranteed figure.
13. **One campaign, all its waves.** A campaign run week by week stays one workbook; each piece carries its week.

### Common situations

| Situation | What to do |
|---|---|
| A creator the discovery tool does not have | Add them at the bottom of the Discovery tab by hand (name, username, platform, followers, median views, interaction rate at least), then type the handle and platform on the grid |
| The grid shows "Add to the Discovery tab" | The handle or platform does not match the Discovery tab. Check the spelling of the handle, or add the creator there |
| A P1 fails vetting or is turned down | Set the P1 to Rejected and its P2 to Approved (the client, the KOL Planner or the Planning Lead); price the P2 if not yet priced; check the Social plan's checks again |
| The client rejects a creator | Client status Rejected. The creator leaves every total, so look at the checks again: the organic views may fall short of the band |
| A creator drops out after approval | Set their client status to Rejected and say why in Notes; mark their pieces Dropped; set the back-up to Approved; add the back-up's pieces at the bottom of the Pieces tab; upload |
| A piece needs a third revision round | Type 3 in the revision rounds; add a Quality check row for round 3. The SLA score will show it |
| A piece is cancelled | Dropped = Yes. Never delete the row. If it was the creator's only piece, set the creator to Rejected with a note, so the fee leaves the plan. Collagena: C024, Sample Nano 02, withdrew before filming on 18 November; she is Rejected and her fee is not charged |
| Day 3 after a piece posts | Look at the dashboard's boost candidates. For each piece chosen, in KoLINKS: Boosted Yes, the paid line, the boost code; upload; its Digital ops row appears; digital operations sets up the ad |
| Digital operations refuses a set-up | Find the step that was skipped (a missing boost code, the brand after 10 seconds, a name not made because an ad group part is missing), fix it, upload again |
| The paid budget changes | Change the budget on the paid line; the checks show whether the paid 1-second views are still within the band |
| The brand goes on or off TV for the month | Campaign B35. The frequency and every target change at once |
| A paid line is stopped | Budget 0, note "stopped". Never clear or delete the row |

---

## 7. Points for the next version

These came up while teaching the file to myself, and from the QC of 10 December 2026. None stops the walkthrough. Settled points are kept, struck through, so the history is visible.

**Done in version 0.5**

1. ~~Set-up codes depended on the order lines were typed.~~ Done: set-up codes come from the row (S01 is row 32), so clearing a line never renumbers the others.
2. ~~The checks could only pass after approval, and on exact figures.~~ Done: the checks count creators who are Approved or Waiting client, read the views within a 10% band, and the codes check reads "Not yet" until the approval date is typed.
3. ~~"Brand in the first 10 seconds" was typed apart from "brand shows at".~~ Done: Pieces K is worked out from H (10 seconds or less).
4. ~~The Pieces creator list showed every creator.~~ Done: the list holds only creators the client approved, and a piece that is not dropped shows its creator's name in red when the creator is not Approved.
5. ~~The rating could be read before the results were in.~~ Done: AF waits until every piece of the creator that is not dropped, posted or not, has its day 14 figure, and the rating stays empty until the result score exists. A creator with a piece still to post is no longer classified on half the views against the whole fee.
6. ~~The ad group name needed parts the workbook did not hold.~~ Done: four typed parts and an optional note on each paid line (Social plan Q to U), from lists on the Lists tab.
7. ~~Two stops for an upload, LinkTrace first.~~ Settled in the meeting of 10 December 2026: every upload goes to both LinkTrace and KoLINKS, and each replaces the plan held there. LinkTrace writes nothing into the team's own cells; it may add a separate "LinkTrace" tab to a copy it hands back (item 27, 14 December 2026).
8. ~~A paid line bought on cost per view had no cell for its cost per view.~~ Done in version 0.4. ~~The day 7 and day 14 figures would be typed twice.~~ Settled 10 December 2026: typed once, in KoLINKS.
9. ~~The team needs the guide open to fill the blank.~~ Done: the Flow tab and a note on every header and label.
10. ~~The Report's reading (section 6) is blue, as if KoLINKS wrote it.~~ Explained by the Flow tab (step 23): the KOL Planner writes the reading in KoLINKS, which writes it back, so blue is right. To confirm when the write-back is specified.

**Done in version 0.7**

26. ~~Instagram stories had planned views but no readable count.~~ Done for stories: no views target, a proof link, left out of the planned views and of the rating's wait (the team's answer, 16 December 2026). Photos, carousels and lives are still planned on views (point 14 stays open for them).

**Open after version 0.7**

27. **The classification still reads the whole client cost for a visit creator.** The price score reads working media (the operator, 16 December 2026); whether the result score should too is his to decide.
28. **What the discovery tool's views measure.** A KOL-side team member said in the demo of 15 December 2026 that they may be instant views, about 40% of which are real views (unchecked). The views correction (Lists AA26) is ready at 100%; to settle it, compare one post's public count with the creator's own analytics and, for a boosted post, the ad account's video views.
29. **LinkTrace and KoLINKS do not read the Buzzers tab.** The package code is not recorded in LinkTrace and buzzer posts are not read daily. For the operator's decision when buzzer reporting is wanted.
30. **KoLINKS still reads the client cost from KOL grid V.** For a combined deal or a bundle across campaigns the cost in the plan is in BS; KoLINKS should read BS (note to KoLINKS, 16 December 2026).
31. **No worked example of an event campaign.** The Collagena example stays standard; an invented event example would help training.
32. **A client-chosen creator's status is still typed.** The row check reminds the planner to set it to Approved; the sheet cannot set a typed cell.
33. **A story still takes an even share of its creator's cost.** A reel and a story in one deal cost the same per piece in the Pieces tab; the creator's total is right.

34. **Numbers and dates are now checked on entry** in the new typed cells and in the client cost (KOL grid V): a cell refuses text. A value pasted over the cell still gets through; the formulas then ignore it instead of showing an error.

**Still open**

11. **The workbook is not locked.** Grey and blue cells can be typed over. The media plan is locked on every tab; I propose the same lock, with only white cells open, once the workbook is approved (in the Google Sheet, protected ranges).
12. **A dropped piece re-spreads its creator's cost.** When one of a creator's several pieces is dropped, the creator's client cost and planned views are split over the remaining pieces, so spend already counted on a posted piece changes backwards. (A creator whose only piece is dropped is now handled by setting the creator to Rejected, as Collagena does for Sample Nano 02.) I propose freezing a piece's cost once it posts, and asking the planner to set the creator's client cost to what is still owed.
13. **Late posts and the boost window.** A piece posted in the last days of the campaign cannot be boosted on day 3 within a paid line that ends with the campaign, and its day 14 screenshot falls after the end. I propose a "last boostable posting date" check (the paid line's end less 3 days) and closing the campaign at the last post plus 14 days.
14. **Instagram formats other than video.** Photos, carousels, stories and lives carry planned views but have no readable view count, and the creative name needs a duration and a brand time a photo does not have. To decide: how these formats are planned, named and counted.
15. **The KoLINKS write-back is not built.** Until it is, the blue columns stay empty in the shared sheet, so the Digital ops tab, the pieces boosted per paid line and the rating cannot fill. (The date posted and the post link no longer wait for it: from v0.6 they are typed in the sheet.) To decide with the builders: how digital operations receives the boost rows in the meantime (a Digital ops view in KoLINKS, or the download).
16. **The Instagram short form, "IG" or "META".** The workbook uses IG; LinkTrace's list holds both. To confirm with digital operations which one their campaign names use.
17. **The buying labels CPV, CPM and RF.** The workbook labels a Views line on Instagram "CPM", though it is planned per 1-second view (Rp 14 per view is Rp 14,000 per thousand); TikTok Views is "CPV", reach and frequency "RF". To confirm with digital operations.
18. **"Dropped out" is missing from the client status list.** Today a creator who drops out after approval has to be marked Rejected. I propose adding "Dropped out".
19. **The Platforms field does not drive anything.** For a TikTok-only campaign, an Instagram audience size typed by mistake still counts as "the larger platform". I propose the audience line read only the chosen platforms.
20. **The day 3 boost candidate rule** (brand in the first 10 seconds; doing better than planned) is applied on the dashboard, not in the workbook. The threshold for "better than planned" at day 3 is to be set: my reading of the operator's note is any piece above its planned views, with those at four to five times plan first.
21. **Paid pace uses the campaign's dates.** The boost starts on day 3 or 4, so paid measures read slightly behind in week 1. A later version could pace paid spend on the paid lines' own start and end dates (Social plan F and G). For the operator's decision.
22. **"Source of the figures" (KOL grid L) is still typed**, though the figures now come from the Discovery tab. I propose it default to "Discovery tool" and be typed only for a creator added by hand.
23. **The organic share check has no band.** It passes at 20% (Collagena: 20.0%) and fails at 19.9%, while the other view checks allow 10%. This follows the rule "at least 20%"; worth confirming that is meant.
24. ~~A sorted Pieces tab moves content codes to other pieces.~~ Done in v0.6 (14 December 2026): LinkTrace and KoLINKS compare each upload with the last one and refuse a moved code, naming both rows (section 3).
25. ~~One word in the Flow tab.~~ Done, 11 December 2026: step 22 now says the rating comes once every piece of the creator (dropped ones aside) has its day 14 figure, as the formula does.
