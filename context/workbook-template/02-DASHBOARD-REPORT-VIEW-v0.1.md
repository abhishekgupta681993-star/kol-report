# The client report view on the dashboard (version 0.1, proposed; amended 14 December 2026)

**Amended 14 December 2026 (Atlas, the operator's rulings of 11 and 14 December 2026, with workbook v0.6), and 15 December 2026 (YouTube out of the workbook, v0.6.1).** Definitions h to k below are settled and govern where the screens say otherwise: every figure is live with an "unchecked" mark; TikTok and Instagram only; a paid 1-second view is the ad's video views or video plays; Instagram's daily engagements are "likes and comments only" until the screenshot. The code site is now named LinkTrace.

Workshop, 10 December 2026. The operator shared the interim report the team sends a client today (a PowerPoint, seen as a 12-page PDF: "6402 APETITO INTERIM REPORT", kept on his computer, not copied here), and said: "this is the view we want to build. Excel can handle the numbers, but it can't provide this full view; the reporting dashboard should display it."

**What this file is.** The specification of that view, screen by screen: what each part shows, how each figure is worked out, where it comes from, and what is automatic or typed. It is an input to the KoLINKS notes (`CHANGES-FOR-V0.4`), reissued on 10 December 2026 after the operator approved the workbook and the whiteboard; the view itself is still a proposal in its details (section 5). The KoLINKS notes that carry it are written; the operator passes them to the build (status, 14 December 2026).

**What it builds on.** The KoLINKS reporting specification v0.3 (`Netlink-Transformation/04-kol-team/system/04-reporting-additions-spec-v0.3.md`), section 8 "The report" and section 12 "Worked-out figures": the three costs per view, planned beside achieved, the weekly report kept as it stood on the Monday, the check by a named person, the source labels. This file adds the look and order of the client report, and the pace reading the operator asked for on the workbook's Report tab the same day. It replaces nothing in v0.3.

---

## 1. Excel and the dashboard: who does what

| | The workbook's Report tab | The dashboard's report view |
|---|---|---|
| What it is | The numbers: plan, achieved, goal elapsed, pace, by size group, platform and creator | The client report: the same numbers, laid out as the slides below, with pictures, charts and the written reading |
| Who fills it | Plan from the workbook; achieved figures written by KoLINKS on upload | KoLINKS, from the readings in the database; the KOL Planner writes the text |
| What only the dashboard can do | | The post thumbnails; the charts; the daily curve against the plan; ranking the top and bottom content; a first draft of the summary text; the challenges listed from the operations record; the export to PowerPoint and PDF |
| Export | Excel | PowerPoint, PDF, Excel (the Excel export is the Report tab's numbers) |

---

## 2. The view, screen by screen

The order follows the team's sample, with one screen added (2b, Pace) and the changes marked **New** or **Changed**.

### Screen 1. Cover
| Shows | Source | Automatic or typed |
|---|---|---|
| "Interim report" or "End of campaign report", and the brand | The report type; the campaign | Automatic |
| **Changed.** The media plan code and KOL plan code (the sample shows an old-style number, brand, "KOL", month) | Campaign tab | Automatic |
| The period (start to end), and "Figures as of" | Campaign tab; the report date | Automatic |
| The pack shot | An image uploaded once for each brand | Typed once (the KOL Planner) |

### Screen 2. Campaign overview: five tiles
| Tile | How it is worked out | Source |
|---|---|---|
| Creators, split by size group (e.g. "14: 12 Mega, 2 Macro") | Approved creators | Workbook, KOL grid |
| Followers | Sum of the approved creators' followers | Workbook, KOL grid H |
| Total views | Organic plus paid 1-second views, newest reading of each post | Readings |
| Posts | Pieces posted | Readings, Pieces tab |
| Engagements | Likes, comments, shares and saves, organic plus paid | Readings |
| **New.** A sixth tile, budget used | Creator spend and paid spend against the plan | Workbook and the ad account |

### Screen 2b. **New.** Pace
The operator's request on the Report tab, shown as a picture.
- The **time elapsed** bar: days elapsed of the live days (start to the "Figures as of" date).
- One row per volume measure (organic 1-second views, paid 6-second views, paid 1-second views, engagements, pieces posted): plan, expected by now, achieved, **goal elapsed**, **pace**, status in green or red.
- Creator spend and paid spend against the time elapsed, with their own rules (creator spend may run ahead and is flagged only over budget; paid spend is flagged outside the band either way).
- The band is 10% (the operator, 10 December 2026).
- The rules are the Report tab's (guide section 5.8), so Excel and the dashboard never disagree.

### Screen 3. Plan against actual
| Shows | How it is worked out |
|---|---|
| Plan views | Organic 1-second views planned (the Social plan's creator rows) |
| Total views | Organic plus paid 1-second views |
| Boost views | Paid 1-second views, from the ad account |
| Organic views | Total views on the post less its paid views (ruling of 8 December 2026) |
| Achievement | Organic views / plan views. The sample works it out the same way (79.87% there). Kept |
| First post and last post dates | From the posting dates |
| The bar chart: plan beside organic | As in the sample |
| **New.** Paid 6-second views, plan beside achieved | The Social plan's paid lines; the ad account |
| **New.** The daily curve | Organic views by day, added up, against a straight plan line from start to end. Only the dashboard can draw it: it needs the daily readings |

### Screen 4. Top performing content
| Shows | How |
|---|---|
| The three best pieces, each with its thumbnail, total views, organic views, total engagements and aging (days since posting) | Thumbnail and figures from the fetch; aging from the posting date |
| **Changed.** Ranked by organic views against the piece's plan, not by total views | In the sample the first piece has 20M total views but 5.7M organic: the boost decides the order. Ranking on organic against plan shows which content earned its views. The boosted mark is shown on each card |
| **New.** The three weakest pieces, on the same screen or the next | Same rule, from the bottom |

### Screen 5. Winning content formula
Three short headings with a line each. **Typed** by the KOL Planner. The dashboard offers the top three pieces' formats, durations and "brand shows at" seconds (from the Pieces tab) as prompts.

### Screen 6. Creator breakdown (the table)
The sample's columns, kept: number, handle, size group, post link, followers, total views, paid views, organic views, achievement (organic / plan), likes, comments, shares, saves, total engagements, and a total row.

**New columns:** planned views; boosted (yes or no); cost per view, organic; classification (A to F); and **where the figure came from**, in the labels of the specification v0.3: "Rounded", "Fetched", "Creator screenshot", "TikTok One export", "Ad account".

**Changed.** A figure not yet in is shown as "Not yet in" with its reason (for example "Insights late: day 7"), never as a blank or a blacked-out cell. In the sample one paid-views cell is blacked out.

### Screen 7. Summary of campaign performance
| Shows | How |
|---|---|
| One row per platform (TikTok, Instagram): views, engagements, insight | Readings, by platform |
| The insight line: engagement rate and cost per view | Worked out; see 3b and 3d below for which definitions |
| The summary text: total views, organic views, achievement, the engagement split | **New.** A first draft written by the system from the figures, edited by the KOL Planner |
| Top performers and underperforming accounts | **New.** Listed by the system: the three highest and three lowest achievements, with views and achievement. The Planner adds the reasons |

### Screens 8 to 10. What's working, what's not working, key learnings and challenges
**Typed** by the KOL Planner, as in the sample.

**New.** The challenges are listed first by the system from the operations record, for the Planner to keep, edit or drop. The sample's three challenges are exactly what the workbook already records:

| The sample's challenge | Where the system finds it |
|---|---|
| Approval process: several feedback rounds | Pieces tab, revision rounds used (V), and the average rounds on the KOL grid |
| Timeline delay | Pieces tab, posted on time (Z), and days late |
| Creator unresponsive | KOL grid, date contacted (AA) and date replied (AB) |

### Screen 11. Recommendation
**Typed** by the KOL Planner.

### Screen 12. Close
Fixed.

---

## 3. Definitions the sample raises (to settle before the KoLINKS notes)

a. **Achievement** is organic views / planned views in the sample, which is our rule. Keep.

b. **Engagement rate: settled by the operator, 10 December 2026.** Shown three ways, as views and costs are: organic (organic engagements / organic 1-second views, the one compared with the plan), paid (paid engagements / paid 1-second views) and blended (all engagements / all 1-second views). The sample's single rate (about 1.23%) is the blended one. Engagements are split the same way. Screen 2's tile, screen 6's table and screen 7's insight line show all three, organic first.

c. **Boost views.** The sample shows one figure. We plan paid lines on 6-second views and also have paid 1-second views. Proposal: show paid 1-second views as "Boost views" in the table, so they add up with organic to the total; show paid 6-second views against their plan on screens 2b and 3.

d. **Cost per view** in the sample's insight line is the creator fee / organic views (Rp 34 there), our "cost per view, organic". Proposal: show it under that name, with the paid and blended ones beside it (specification v0.3, section 12).

e. **Top content order:** by organic against plan, not total views (screen 4).

f. **A missing figure** is labelled, never hidden (screen 6).

h. **Live, with an "unchecked" mark: settled by the operator, 11 December 2026** ("publishing can't stop because it's live, so the dashboard will contain all the data. Perhaps the metric could use a symbol to distinguish unchecked from checked numbers"). Every figure is shown as it arrives, to the team and the brand team. A figure not yet covered by a checked weekly report carries an "unchecked" mark, with a legend on every screen. The checked weekly report stays the record.

i. **Platforms: settled, 11 December 2026.** TikTok and Instagram only; X and Threads later. YouTube is not in the social workbook from v0.6.1 (the operator, 15 December 2026: it is planned in Mayora's TV system), so the dashboard has no YouTube lines to allow for.

j. **Paid 1-second view: settled, 11 December 2026.** The ad's video views on TikTok and its video plays on Instagram: the figure subtracted from a post's total to give organic, so organic + paid = total. The ad's impressions as the platform counts them are shown apart, under their own name, and never added. This settles c: "Boost views" in the table are these paid 1-second views.

k. **Instagram's daily engagements: settled, 14 December 2026.** Apify gives likes and comments but no shares or saves, so between screenshots Instagram's daily engagements are labelled "likes and comments only"; on day 7 and day 14 the screenshot's full figure (likes, comments, shares, saves) replaces them for that day, with its label. TikTok's screenshot shows no 6-second figure and rounds views to the thousand: no organic 6-second figure is shown.

g. **Interim and end of campaign** are the same view. Interim reports carry the pace screen as the main reading; at the end the time elapsed is 100% and the pace reads as the final result.

---

## 4. What the workbook would need (proposed, not yet done)

The Report tab's section 5 (by creator) lacks four of the sample's columns: followers, post link, and the engagement split (likes, comments, shares, saves). Followers and links are in the workbook already (KOL grid H, Pieces Y); the engagement split would be written by KoLINKS. Adding them would make the Excel export match screen 6. For the operator's word.

---

## 5. Open points

1. Definition d in section 3 (b, c, h, i, j and k settled).
2. Whether the client sees the weakest content (screen 4) and the challenges (screens 8 to 10), or whether those stay in the internal version. The weekly report of specification v0.3 is internal until checked; this view is what goes to the client once checked.
3. The four columns in section 4.
4. ~~The day 7 and day 14 figures.~~ Settled, 10 December 2026: typed once in KoLINKS with the screenshot as proof, and written back by KoLINKS into the workbook's Pieces tab (AF to AI) on each upload. From workbook v0.6 (14 December 2026) AG and AI hold the day 7 and day 14 engagements, not 6-second views.
5. A clickable mock-up of this view, filled with the Collagena worked example (client and brand real; every creator, figure, link and code invented), before the KoLINKS notes are reissued. Proposed, not built.
