# KOL operations system (KoLINKS): changes in version 0.4, the build order and the social system

**Third issue, 11 December 2026, by the Workshop.** The 10 December issue was written on workbook v0.4. On 11 December the operator took eight rulings after a QC of the whole system, and asked that what he told the KoLINKS builders at their kickoff ("Kolinks reporting kickoff", 10 December 2026, with Kristian Arianto, Asfa Lazuardi Wicaksono and Ferdiansyah) be folded in. This issue is written on workbook **v0.5**, approved by the operator on 11 December 2026. Where the kickoff and the earlier notes differed, the kickoff and the 11 December rulings win; section 15 lists what changed.

Internal record. Successor to `CHANGES-FOR-V0.3.md`. **The specifications themselves are not rewritten here.** This note says what the admin ruled, describes the system reporting must serve, and lists what the Workshop believes it changes. The build manager reviews it against the v0.3 specifications, the board and the drawing, says where it is wrong, and proposes changes before anything is done (section 13). The operator's instruction for both builds: the Workshop writes the notes; Claude reviews them; then the changes are made.

## 1. Where the change came from

- The Mayora workshop of 9 December 2026. Mayora is consolidating its creator work from about twenty agencies to Netlink alone in 2027 (creator budget from about Rp 23 billion to Rp 120 billion); its digital head called a live reporting view a must-have within a week.
- The admin's direction of 9 and 10 December 2026: "For KoLINKS, modules 1 and 2 are not dropped; only the build sequence changes ... First, we will fully build the organic reporting system, which includes both paid and organic reporting ... We will use an upload system to submit our campaign workbook ... The system will read the workbook, build the reporting system, and pull data from Supabase."
- **The kickoff with the builders, 10 December 2026** (Wispr Flow, "Kolinks reporting kickoff", in the operator's Netlink folder). Its decisions are rulings 19 to 26 below.
- The design: whiteboard "Mayora Workshop - Dec'26", Section 8, five pages; pictures in `from-the-workshop-2026-12-10/whiteboard-section-8/` (the whiteboard is the master). The workbook: `from-the-workshop-2026-12-10/Template - Social system campaign workbook - v0.5 - blank.xlsx` and its worked example. Its cell map: `03-COLUMN-MAP-v0.5.md`. How it is used: `01-WORKBOOK-GUIDE-v0.5.md`. The client report: `02-DASHBOARD-REPORT-VIEW-v0.1.md`. The QC that led to v0.5: `04-QC-SOCIAL-SYSTEM-2026-12-10.md`. All in the same folder.

## 2. What is ruled

| # | Ruling | What it means for KoLINKS |
|---|---|---|
| 1 | **Nothing is dropped.** Foundations, campaign management (module 1), content management (module 2), reporting and finance stay in scope, with every done-test | The README, the builders' guide and the board say so |
| 2 | **The order changes:** reporting first, fully, paid and organic; then campaign management; then content management | Foundations only as far as reporting needs |
| 3 | **An upload feeds the reporting.** One workbook per campaign (plan and operations); KoLINKS reads it and writes the plan into Supabase | Until modules 1 and 2 exist, the campaign, creators, pieces and paid lines come from the upload |
| 4 | **The workbook holds no daily figures.** It is uploaded when the client approves the plan, then on every change | Daily figures live only in Supabase |
| 5 | **Paid and organic meet only in Supabase** | Section 5 |
| 6 | **Organic: Apify, daily,** from each post's link. Later: Skoop and TikTok One | The creator's screenshot is the exact figure at days 7 and 14 |
| 7 | **Paid: TikTok Ads Manager and Meta Ads Manager**, joined by the content code in the creative name | Typing by digital operations stays as the fallback |
| 8 | **TikTok and Instagram.** On Meta, Instagram only | |
| 9 | **The live dashboard is the report**, for Netlink's team and the client's brand team | The workbook's Report tab holds the same numbers |
| 10 | **One creator database** in the tables already built, with a summary view per creator; nobody types it | Section 7 |
| 11 | **The data team runs the fetches** | Kristian Arianto (paid) and Asfa Lazuardi Wicaksono (tables, Apify, front end): kickoff |
| 12 | **The day 7 and day 14 figures are typed in KoLINKS** with the creator's screenshot (specification v0.3, section 5) | Written back into the workbook when the write-back is built (ruling 24) |
| 13 | **The report reads pace:** time elapsed, expected by now, goal elapsed (achieved / plan), pace (goal elapsed / time elapsed), status; on pace within 10% | The dashboard and the workbook use the same rules (guide 5.7) |
| 14 | **Views, engagements, engagement rate and cost per view are shown organic, paid and blended** | Section 6 |
| 15 | **The client report view:** the team's interim report, rebuilt on the dashboard, is the view to build; its details are the Workshop's proposal v0.1 | Q7, Q11, Q12 |
| 16 | **The boost is decided on day 3** after a piece posts, from the dashboard's candidates: brand in the first 10 seconds, and doing better than planned | Section 6; Q6 |
| 17 | **The KOL campaign workbook v2.2 is retired.** Content codes are made only in the social workbook | KoLINKS makes no code or name |
| 18 | **One database or two** (KoLINKS and the code site): decided at build start from the schema. The kickoff described the code site writing into a coding table in the same Supabase | The Workshop recommends one database |
| 19 | **Live by Friday 18 December 2026**, for the Waffelo campaign, which goes live about two weeks after 10 December. Fresh data only: no past campaigns | Kickoff. Replaces "1 January 2027" in the earlier issue |
| 20 | **Paid data already exists in BigQuery** (Wahyu Dwi's); it is merged into Supabase by Monday 14 December 2026, then fed daily | Kickoff. Kristian Arianto owns it |
| 21 | **The merged campaign table is stored, not worked out on request.** It is updated when paid or organic data arrives; the dashboard only reads it | Kickoff decision. Replaces "a database view" in the earlier issue and on whiteboard page 3 |
| 22 | **Organic readings are stored by day**, never overwritten, at least for the campaign's length | Kickoff |
| 23 | **A re-upload replaces the plan; no history of plan versions** | Kickoff decision |
| 24 | **Writing figures back into the workbook may wait:** if it is too much for now, a "download report" button | Kickoff. The first version offers the download; the write-back comes later |
| 25 | **A link table for Apify:** content code, post link, and the date to stop reading | Kickoff. Section 5 |
| 26 | **Digital operations may refuse an ad set-up** when the process was not followed, even if the launch slips | Kickoff |
| 27 | **Impressions govern the plan.** Impressions = people reached x frequency; an impression is a 1-second view; at least 20% organic; the rest paid. TikTok paid is bought per 6-second view, and 25% of TikTok impressions become 6-second views. Instagram gives no 6-second figure: it is planned and read on 1-second views | The operator, 11 December 2026. Q10 of the earlier issue is answered |
| 28 | **Cost per view is per 1-second view** (organic, paid, blended); TikTok's cost per 6-second view is shown as its buying measure | The operator, 11 December 2026 |
| 29 | **Mayora works on transparency, with no margin:** the client cost is the creator's rate, so the client may see costs. Other advertisers with a margin come later, as a client setting | The operator, 11 December 2026. The v0.3 rule "the client never sees the client cost" applies only to clients with a margin |
| 30 | **The workbook makes every code and name below the four plan codes** (ST, MP, KC, DP from the code site); the code site records them all on upload. Every change is uploaded to both the code site and KoLINKS | The operator, 11 December 2026 (flow B) |
| 31 | **An entry screen in KoLINKS for post links and boosts** (date posted, post link; boosted, paid line, boost code), so the posting weeks need no daily uploads | The operator, 11 December 2026 |
| 32 | **The KOL discovery tool's creator export** is what the team uses to build the KOL grid, and what it uploads to KoLINKS's campaign management | The operator, 11 December 2026. The workbook has a Discovery tab with the same 24 columns. Q4 of the earlier issue is answered |
| 33 | **The workbook is a shared Google Sheet** per campaign, made from the template, uploaded as .xlsx; one Google Drive folder per campaign | Kickoff |

## 3. The workbook (v0.5), in KoLINKS terms

Eleven tabs. The cell map is `03-COLUMN-MAP-v0.5.md`; in short:

| Tab | What | Becomes |
|---|---|---|
| Campaign | Brand and client; title, idea, objective; codes MP B22, KC B23, DP B24, ST B25; audience B31 to B33; brand on TV B36; dates B40 to B42; budgets B43, B44; engagement rate target B45; state B48; people; approval date B54 | `campaign` and its new columns |
| Social plan | Targets N5 to N11 (N8 impressions governs), budget S5 to S11; creator rows 24 to 31; paid lines 32 to 61 with set-up code O and names W, X | Campaign targets (new); paid lines (new) |
| Discovery | The discovery tool's export, unchanged (A to X), key Y | The creator database's "size today"; the campaign management upload |
| KOL grid | One row per creator account: key B (handle without "@" \| platform), facts from Discovery, plan P and Q, rate U, client cost V, status Y, vetting Z, contact dates AA, AB, rating AL, **ease of working AO (typed, 1 to 5)** | `activation`, matched to `social_account` and `kol_profile` |
| Pieces | One row per piece: content code E, format, durations, planned views I, posting due W, creative name AE, client cost AJ, dropped AK. **Entered in KoLINKS:** X, Y, AB to AD, AF to AI | `content_piece` with the content code |
| Quality check | One row per check | Module 2 later |
| Digital ops | Worked out in the sheet: one row per boosted piece with every name | Read only |
| Report | The report's numbers | KoLINKS fills the blue cells (or offers a download, ruling 24) |

## 4. The upload, the entry screen and what KoLINKS writes back

1. **Reads** the cells in the column map after its checks (section 7 there). Works out each code and key itself and refuses a file where a cell disagrees (the workbook is not locked).
2. **Writes the plan into Supabase**, replacing the last upload (ruling 23). The fields entered in KoLINKS (post link, date posted, boost, day 7 and day 14 figures) are never overwritten by an empty cell in an upload: KoLINKS is their master.
3. **Checks each creator against the creator database** by handle (without "@") and platform; flags a blacklisted creator; adds a new one.
4. **The entry screen** (ruling 31): per piece, the date posted and the post link (which start the Apify read), and on day 3 or later the boost: yes or no, the paid line (one of the uploaded set-up codes), the creator's boost code. It shows digital operations the names to use (the paid line's campaign and ad group names and the piece's creative name, all from the upload). It refuses a boost where the brand shows after 10 seconds (Pieces K).
5. **Writes back** (when built): Pieces X, Y, AB to AD, AF to AI and the Report's light blue cells; returns the workbook. **Until then**, a "download report" button (ruling 24).
6. Never writes any other cell. The code site writes nothing into the file.

## 5. Supabase

Read with `received/2026-12-10-supabase-public-schema-README.md` (a summary; ask for the current export) and whiteboard page 3.

| Data | Exists | Added |
|---|---|---|
| Plan | `campaign` (campaign_code KC-, media_plan_number), `activation`, `content_piece`, `commercial_line` | On `campaign`: paid social plan code, strategy code, the social targets (Social plan N5 to N11, S5 to S11). On `activation`: client cost, planned engagements, ease of working. On `content_piece`: the content code, creative name, posting due, dropped; post link, date posted and the boost from the entry screen. A small table for the paid lines (set-up code, platform, objective, dates, budget, planned cost per view and its basis, campaign and ad group names) |
| Link table for Apify | Not there | Content code, post link, platform, the date to start and the date to stop. Proposed stop: the later of the campaign's end date and the posting date plus 14 days, so the day 14 reading is always taken |
| Organic | `deliverable_performance_snapshot` | One row per piece per day per source, never overwritten (ruling 22): views (1-second), likes, comments, shares, saves, rounded or exact, the source label (specification v0.3), unless `performance_figure_source` already holds it |
| Paid | Not there; Wahyu Dwi's BigQuery data (ruling 20) | **One new table: paid figures per ad per day**: date, platform, account, campaign, ad group and ad (ids and names), impressions (= paid 1-second views), 6-second views (TikTok), likes, comments, shares, saves, spend; the set-up code read from the campaign name and the content code from the creative name. Unique: platform, ad id, date |
| Campaign table (merged) | Not there | **A stored table, updated when paid or organic data arrives** (ruling 21): one row per piece per day. Which piece; money (the piece's share of client cost, budget consumed, paid spend); plan (planned views and engagements); performance to date (total views, paid views, organic = total less paid, engagements organic and paid, 6-second views on TikTok paid, each figure marked rounded or exact). Summaries by paid line, KOL plan and paid plan read from it |
| Creator database | kol_profile, social_account, creator_contact, account_metric_snapshot, activation and its results | A summary view per creator; a standing rate card; a standing (classification, campaigns below expectation, blacklist); median views |

**Rules of arithmetic, to settle before the first build** (from the QC):
- **A day** is a Jakarta calendar day. A reading taken at 06:00 belongs to the previous day. Paid figures are cut at the same time.
- **Organic = total less paid** holds on both TikTok and Instagram (the operator, 11 December 2026). Subtract the ad's video plays, not its impressions, and show impressions apart.
- **Engagements, paid** = likes, comments, shares and saves from named ad fields only (not Meta's "post engagement", which also counts clicks and plays).
- **Budget consumed**: a piece's share of its creator's client cost counts on the day it posts; paid spend as the ad account reports it.

## 6. The dashboard and the client report

**Mayora's asks (9 December 2026):** one dashboard per campaign (a brand view as an option); the creator database beside it; budget consumed and views against the plan, day by day; by size (mega, macro, micro, nano); each creator with its details, filterable; daily views per piece as running totals, paid and organic together; the team and the brand team sign in. Live by 18 December for the Waffelo campaign (ruling 19).

**On the impressions basis** (ruling 27): impressions against the target (reach x frequency) lead; organic, paid and blended 1-second views; TikTok paid 6-second views; engagements and engagement rates organic, paid, blended (organic = organic engagements / organic 1-second views, compared with the plan); costs per 1-second view organic, paid, blended; TikTok's cost per 6-second view.

**The client view** (`02-DASHBOARD-REPORT-VIEW-v0.1.md`): cover; overview tiles; pace; plan against actual with the daily curve; top and weakest content, ranked on organic views against plan; the creator table with source labels; platform summary; what is working, not working, learnings and challenges (the challenges listed first from the operations record); recommendation. For Mayora the client may see costs (ruling 29).

**The weekly report** of specification v0.3, section 8, stays (kept as it stood on the Monday, checked by a named person, the Planner's reading).

**Day 3 boost candidates:** for each piece three days after posting, a flag where the brand shows in the first 10 seconds and the piece is doing better than planned (proposed: views at day 3 above planned x 3/14); the strongest first.

## 7. The creator database (whiteboard page 4)

One row per creator, summing up every campaign with us: who; size today (from the Discovery export: followers, median views, interaction rate, date and source); performance for our brands (average organic views per post, engagement rate, cost per 1-second view, results against plan); cost (rate card, average client cost per post, last rate); ease of working (the team's rating 1 to 5 from KOL grid AO; revision rounds; posts on time; drop-outs); response time (days from contact to reply, KOL grid AA and AB); standing (classification; campaigns in a row below expectation; blacklisted at three in a row: Mayora, 9 December 2026). Worked out again when a campaign is marked Completed (Campaign B48). About 90% automatic; the rest typed (kickoff).

## 8. What reporting v0.3 needs that modules 1 and 2 were to give

| Needs | Was to come from | Now comes from |
|---|---|---|
| `campaign` | Module 1 | The upload: Campaign |
| `activation` | Module 1, the grid | The upload: KOL grid (built from the Discovery export) |
| `content_piece` | Module 2 | The upload: Pieces; the post link and date from the entry screen |
| Post marks (boosted, boost code, paid line, boost end) | Module 2, digital operations | The entry screen; the paid table confirms; the boost end from the ad account |
| Readings | Apify and typing | The organic readings (Apify daily; screenshots typed in KoLINKS at days 7 and 14) and the paid table |
| Sign-in, roles, settings | Foundations | Foundations, as reporting needs |

## 9. Lines in other files made untrue (for the build manager to confirm)

| File | Line | Now true |
|---|---|---|
| `README.md`, decided item 10 | Campaign management, content management and reporting in December 2026 | Reporting first, live 18 December 2026; then the others (the README's banner already says the order changes) |
| `build/06-card-flow.md` section 4 | Six stages, reporting last | Reporting third, after the test address and sign-in |
| `04-reporting-additions-spec-v0.3.md` section 4 | Apify on the read days | Apify daily on every live post until its stop date |
| Same, section 5 | Digital operations types the paid figures | Pulled (BigQuery, then Ads Manager); typing the fallback |
| Same, section 6 | The boost set-up list; "not built yet: reading paid figures automatically"; "build nothing" for the boost recommendation | The workbook's Digital ops tab and the entry screen; paid figures pulled; day 3 candidates built |
| Same, section 8 | The report's contents | Pace (ruling 13), the impressions basis (27, 28), three-way engagement rates (14), the client view (15) |
| Same, section 9 and line 172 | The client never sees a results screen or the client cost | For Mayora, a transparent client, the brand team sees the live dashboard with costs (ruling 29); the rule stays for clients with a margin |
| Same, section 12 | Costs in three versions on paid and blended views | Per 1-second view, organic, paid, blended; TikTok cost per 6-second view apart |
| Same, the tables | `post_readings`, `post_marks` | Mapped onto `deliverable_performance_snapshot`, `performance_figure_source` and the entry screen's fields |
| Same, tests R7, R16, R17, R21 | Old cost bases; typed paid figures | Rewritten on the new bases |
| `01-foundations-spec-v0.3.md`, hosting | Supabase for testing | Supabase holds the plan, paid, organic and merged data |
| `build/02-architecture.html` and the shared drawing | Box 13 fed by module 2; box 32 typed | Section 10 |

## 10. The architecture drawing

`build/02-architecture.html` (and the shared copy https://claude.ai/artifact/KzA8MDBNZSHRrVEDziVgQT, which the Workshop cannot open) needs: the workbook upload; the entry screen; the link table and Apify daily; BigQuery and the ad accounts into the paid table; the stored campaign table; the dashboard with the client view and the brand team's sign-in; the creator database; the "download report" button; boxes 10 and 11 kept, marked "built after reporting".

## 11. Done-tests proposed

None removed. At least: (a) the v0.5 worked example (blue cells cleared) uploads and creates the campaign, 42 creator accounts (39 Approved, 1 Rejected, 2 Backup), 46 pieces (one dropped) and 2 paid lines, with the targets N8 11,280,000, N9 2,256,000 and N10 9,024,000; (b) a file without the codes, or with an MP not live, or with a content code that differs from the one worked out, is refused with the reason; (c) a re-upload replaces the plan, and keeps every post link, boost and screenshot figure entered in KoLINKS; (d) a post link entered on the entry screen is in the Apify link table the next morning, with its stop date; (e) a boost entered for a piece whose brand shows after 10 seconds is refused; (f) a daily Apify run writes one organic row per live piece, and the previous day's row is still there; (g) a BigQuery or Ads Manager pull writes paid rows and finds the content code in the creative name; an ad whose name does not parse goes to an "unmatched ads" list owned by digital operations; (h) the campaign table is updated within the hour after new data arrives, and organic = total less paid for every piece and day; (i) the dashboard's pace figures equal the workbook Report's for the same "figures as of" date; (j) "download report" gives the report's numbers in the Report tab's layout; (k) the brand team sees only its own brand.

The example's codes (MP-2611-005, KC-2611-001, DP-2611-007, ST-2610-003) are invented: seed a test register with all four.

## 12. Superseded

`from-the-workshop-2026-12-10/superseded/` holds the v0.1 design and template, and the v0.4 workbook, map and guide. History only.

## 13. For the build manager: review before you change anything

1. Read this note, the column map, the guide, the report view, the QC and the whiteboard pictures; then the v0.3 specifications, `build/06-card-flow.md`, `build/03-task-list.md`, `build/04-sprints.md`, the drawing and the schema note.
2. Decide what has to change. Where this note is wrong, incomplete or harder than it looks, say so plainly.
3. **Plan for 18 December** (ruling 19): propose the smallest version that is live by then (the upload, the entry screen, the link table and Apify daily, BigQuery paid, the stored campaign table, the dashboard on the impressions basis, "download report"), and what follows it.
4. Write the proposal as `build/08-card-changes-v0.4.md`, log it in `build/07-change-log.md`, and wait for the admin's yes before changing the board, the drawing or any code.
5. List the specification lines that must change; do not rewrite parts 1 to 4. The Workshop writes version 0.4 of the specifications after your review.

## 14. Questions for the admin

- **Q5.** The write-back: build it after 18 December, with "download report" until then (proposed)?
- **Q6.** Day 3 boost candidates: views at day 3 above planned x 3/14, the strongest first (proposed)?
- **Q7.** In the client view, "Boost views" shown as paid 1-second views, so they add up with organic (proposed)?
- **Q9.** The report's reading (Report B263 to B265): written in KoLINKS by the KOL Planner (proposed)?
- **Q11.** Does Mayora's brand team see the weakest content and the challenges, or only the internal version?
- **Q12.** Four more columns on the Report's creator block (followers, post link, the engagement split) to match the client view?
- **Q13.** The Apify stop date: the later of the campaign's end and the posting date plus 14 days (proposed)?

Settled since the 10 December issue: Q14 (organic = total less paid holds on both platforms: the operator, 11 December 2026), Q4 (the Discovery export is the grid upload: ruling 32), Q8 (every change to both systems: ruling 30), Q10 (Instagram on 1-second views: ruling 27).

## 15. What changed from the 10 December issue

The workbook v0.5 (impressions govern; per 1-second view costs; the sheet makes every name; a Discovery tab; ease of working; the entry fields; checks within 10% and before approval; files carry their values); the deadline (18 December, not 1 January); BigQuery paid data; the stored campaign table; organic stored by day; re-uploads replace the plan; the download fallback; the Apify link table; transparency for Mayora; the entry screen. The prompt beside this note is updated to match.
