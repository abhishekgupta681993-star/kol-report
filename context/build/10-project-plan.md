# KoLINKS build: project plan to release 1 (Friday 18 December 2026)

Version 1.0, 11 December 2026 (work session). Owner: the build manager (work Atlas), on the admin's instruction of 11 December 2026: "I'll rely on you for overall project management ... Working backward from the target date of 18 December, we should have everything up and running by then."

**Status of the dates.** The dates below are TARGETS set backward from the admin's deadline. They are not the builders' estimates: the builders' days are still owed on card 7 ("O One set of days per module"). When the builders give days, this plan is checked against them; where they do not fit, the cut order in section 5 applies. The weekend of 12 and 13 December is not counted.

## 1. What release 1 is (one sentence)

On 18 December the team can upload the first live campaign's workbook, record each post and boost as it happens, and from then on the system reads every post daily, pulls the paid figures, keeps one campaign table and shows it on a live dashboard that the team, and the brand team if its sign-in passes by Wednesday, can open and download.

## 2. The parts of the system (for anyone who joins one part)

| Part | What it is, in plain words | Technology (proposed by the builders; rulings open where marked) | Cards (board number) | Specification |
|---|---|---|---|---|
| Hosting and environments | Two addresses: a test address where every test runs, and the live address the team uses | Website on a rented server (VPS); database on Supabase; region and test set-up open (cards 13, 18) | 33; decisions 13, 18, 127 | Part 3 s.9 |
| Database | Where everything is stored: campaigns, pieces, creators, posts, daily readings, paid figures, the stored campaign table, the upload log | Supabase (PostgreSQL), roles enforced by row-level security | 35, 93, 118; tables from the v0.4 change note s.5 | Part 3 s.4; change note v0.4 s.5 |
| Sign-in and access | Staff sign in with company Google accounts; the brand team signs in by email; each person sees only what their role allows | Supabase sign-in (Google for staff; emailed code for the brand team, method open on card 22) | 34, 35, 93, 36, 115 | Part 3 s.3; change note v0.4 s.6 |
| Website: upload | The team uploads the campaign workbook; the system checks it and refuses a wrong file, naming the cell | Web screens in the Netlink house look | 128, 107, 37 | Change note s.4; column map v0.5 |
| Website: entry screen | Where the team types the date posted, the post link, a boost and the day 7 and day 14 screenshot figures | Web screens | 108, 109 | Change note s.4.4 |
| Integration: code site | The four plan codes (strategy, media plan, KOL campaign, digital plan) come from the code site; the upload checks them | Read from the code site's register (one database or two: card 127) | 38, 118 | Part 3 s.6; ruling 30 |
| Integration: Apify | Reads every live post every morning, TikTok and Instagram, until its stop date | Apify actors tested on card 10; a daily scheduled job | 110 | Change note s.5; Q13 |
| Integration: paid data | The paid figures per ad per day, from the paid data store; later straight from the TikTok and Meta ad accounts | BigQuery first (access owed: card 125); ad account pulls in release 2 (card 119) | 111, 125 | Change note s.5, ruling 20 |
| Stored campaign table | One table per campaign, refreshed when new data lands: organic = total less paid, by piece and day | Database job | 112 | Change note s.5, ruling 21 |
| Dashboard and download | The live report on the impressions basis, with pace; unchecked figures carry a mark; a download in the Report tab's layout | Web screens | 113, 114 | Change note s.6; Report tab rows 16 to 57 |
| Brand team view | The brand team sees its own brands only, with costs (the client is transparent) | Sign-in plus the brand wall | 115, 36, 22 | Change note s.6 |

## 3. Technical schedule (targets)

Two tracks run side by side so that each builder can test the other's cards the same day (part 8: nobody tests their own work). Track A is data and integrations; track B is the website. The builders choose who takes which track.

| Day | Track A: data and integrations | Track B: website and sign-in | Checkpoint (end of day) |
|---|---|---|---|
| **Fri 11 Dec** (today) | Days for release 1 on card 7; data model (card 6) brought to the v0.4 tables; schema export (126) | Same | Admin rules cards 13, 18, 22, 127 and the test database question. Paid data access (125) requested |
| **Mon 14 Dec** | Test and live addresses up (33); v0.4 tables created on the test address; roles and row-level security (35, 93); test register with the four codes (118) | Staff Google sign-in (34); clean handles and tiers (37); upload screen started (128) | Both addresses written on card 33; days on card 7 checked against this plan |
| **Tue 15 Dec** | Plan codes read from the code site (38); paid data store connected, first rows in the paid table (111) | Workbook upload with its checks (128); re-upload keeps entries (107); entry screen part 1 (108) | R24, R25, R26, R27, R28 run by the other builder |
| **Wed 16 Dec** | Apify link table and daily job (110), first run on test posts; paid table refreshed daily (111) | Entry screen part 2: boost, paid line, names (109); brand team sign-in and brand wall (115, 36) | R29, R30, R31 pass. **Go or no-go on the brand team sign-in (R36)**: if it fails, it moves to release 2 and the team sends the download |
| **Thu 17 Dec** | Stored campaign table refreshed on arrival (112) | Dashboard on the impressions basis with pace and the unchecked mark (113); download (114) | R33, R34, R35 pass; **full release run on the test address with the worked example**, every release 1 test |
| **Fri 18 Dec** | Fixes from Thursday's run (morning); copy to the live address | Brand team accounts listed; first campaign's workbook uploaded live | **Admin's go-live decision, 15:00 Jakarta time** |

## 4. Plain schedule: what you will be able to see each day

| Day | What is finished by the end of the day |
|---|---|
| **Today, Friday 11** | You rule where the system is hosted and how the brand team signs in. The builders say how many days each release 1 card takes. The data team is asked for access to the paid figures |
| **Monday 14** | The system has a test address and a live address. Staff can sign in with their company Google accounts. The database has every table release 1 needs |
| **Tuesday 15** | The team can upload the campaign workbook; a wrong file is refused with the reason. The first paid figures are in the system |
| **Wednesday 16** | The team can record a post link, a boost and the screenshot figures. Every live post is read automatically each morning. We decide whether the brand team's sign-in is ready |
| **Thursday 17** | The dashboard shows the campaign against its impressions target, with pace, and the report can be downloaded. The whole release is tested end to end on the test address |
| **Friday 18** | Fixes in the morning. At 15:00 you decide go-live; the first campaign is uploaded on the live address and, if ready, the brand team gets its sign-in |

## 5. Risks and the cut order

| Risk | Effect | What we do |
|---|---|---|
| Hosting rulings not given today | Monday's set-up slips, and every card after it | Questions a to e in today's chat reply; nothing is paid for before the yes |
| Paid data access (125) late | No paid figures, so no organic = total less paid | Release 1 can go live with the entry screen's typed paid figures as the fallback (card 88) |
| Builders' days do not fit 4.5 working days | Release 1 incomplete | Cut, last first: (1) brand team sign-in to release 2, the team sends the download; (2) ad account pulls are already in release 2; (3) nothing else can be cut: without upload, entry screen, Apify, the stored table and the dashboard there is no live report |
| One builder on the critical path tests the other's work late | Cards wait in Ready for Review | Each builder tests before claiming a new card (part 8 rule) |
| Apify returns rounded or missing counts | Gaps in organic views | The day 7 and day 14 screenshot figures win where typed (R39) |

## 6. After release 1

| Release | Target | Cards |
|---|---|---|
| Release 2 | Monday 21 December 2026 to the first posts' day 3 | 116 Day 3 boost candidates; 117 Unmatched ads list; 119 Paid pulls from the ad accounts; 120 Client view polish; 115 if cut |
| January 2027 | Before the next campaign | 121 Creator database summary; 122 Write-back into the shared sheet; 123 Home; 124 Look-up tables; then campaign management, then content management |

Holidays in late December are not counted: the builders say which days they work.

## 7. How the build manager runs the board

Set out in `11-pm-playbook.md`. In short: the board is read on working days; a card moved to Done this week or Completed is checked for its deliverable and its done-tests (ticked, each with a pass comment by the builder who did not build it); a card that fails the check goes back to Ready for Review with a comment saying what is missing; This sprint is kept in the order of section 3 and refilled from the Backlog in the order of section 6; anything that needs the admin goes to him in one short message.
