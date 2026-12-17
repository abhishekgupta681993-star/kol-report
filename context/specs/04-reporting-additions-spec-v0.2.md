# KOL operations system: reporting, what the other modules need from it, specification v0.2

For the data team. Supplied by the admin, 6 December 2026. Reporting is the build you already have. This file does not redesign it: it lists what campaign management, content management and the admin's rulings of 6 December need it to hold and show, so that the three modules work together end to end. It replaces section 4 of `CHANGES-FOR-V0.2.md` and the lines of its later sections that concern post figures. It uses `01-foundations-spec-v0.2.md`.

## 1. What this adds
One reading per post per date, each figure marked with where it came from; a weekly fetch; figures typed by hand where no service can supply them; a "Boosted" mark on every post; a flag on a creator whose posts stop performing; due dates for insights and for the report; and the client's own fields.

## 2. Against what is already built
| # | Today, from your answers | Needed |
|---|---|---|
| 1 | One row of figures per creator in a campaign | One row per post per reading date, linked to the content piece (section 3). Your planned per-post table is the place |
| 2 | Source and checking marked once per row | Marked per figure (section 3) |
| 3 | Total views empty on every imported row; no post links in the imported package | Post links come from content management's "Record posted"; figures from the fetch or typed |
| 4 | Measures worked out in screen code | From the database's formulas (foundations, section 7) |
| 5 | No stored reports | A report is kept as it stood on the day it was checked (section 8) |

## 3. The readings
| Table | One row is | Columns |
|---|---|---|
| `post_readings` (keep) | The figures of one posted piece on one date | piece, date and time read, result of the fetch (section 4), views, likes, comments, shares, saves, 6-second views, organic views, paid views, and for each of those figures: how it came (`fetched`, `typed`, `rounded`), typed by, typed at, proof file link |
| `post_marks` | What people record about a posted piece | piece, boosted (yes or no), date boosted, marked by, date marked, note |

- An untyped, unfetched figure stays empty. Where one part of a sum is missing, engagements and the rates built on them are shown as "incomplete", never as a smaller total.
- The newest reading is what screens show. Earlier readings are kept, so that growth over the weeks can be seen.
- Readings are never changed. A correction is a new reading, typed, with its proof.

## 4. The weekly fetch
- Every Monday at 06:00 Jakarta time, for every Posted piece whose campaign is active or was completed in the last 60 days. Sized for 1,600 posts a month.
- A member of the campaign can ask for a fresh reading of one campaign between runs.
- Each attempt ends in one of five results: `success`; `unavailable` (the post is confirmed removed); `restricted` (private or closed); `fetch_failed` (the service or the network failed; tried again); `unknown`. A failed fetch never marks a post as removed. The last good reading stays on screen with its date.
- A post that reads `unavailable` or `restricted` twice in a row is listed for the campaign's members as "Post not reachable", with a button to raise an issue (campaign management, section 14).
- **The service is not yet chosen or approved.** Send the comparison (price model, cost a month at this volume, platforms, exact figures on the 20 test posts). Nothing is bought before the admin's yes.

## 5. Figures typed by hand, and exact figures
- Typed by a KOL operations member of the campaign on the piece's results screen, each with a proof (the creator's insight screenshot, or an export from the platform): Instagram shares and saves; 6-second views; organic and paid views apart; any figure the fetch could not get.
- **Exact figures.** Where the service returns a rounded count (large TikTok counts), the figure is stored as `rounded` and shown with a mark. It is replaced, by a typed reading, with the exact figure from TikTok's own creator marketplace where the creator is on it, or from the creator's screenshot where not. A report shows how many of its figures are still rounded.
- Each posted piece has an insights due date (content management, section 9). A piece whose typed figures are not in by that date is listed as "Insights late" for the campaign's members and on the team summary.

## 6. The boosted mark and the performance flag
- **Boosted.** A KOL operations member marks a posted piece "Boosted", with the date. The mark is shown as a badge wherever the piece or its figures appear: the content board, the piece page, the results screens, the report and the export. Paid views are typed for a boosted piece (section 5). Totals on every results screen are shown three ways: all views, organic, paid.
- **The performance flag.** When the set number of a creator's posts in a row, inside one campaign, each have views below the set share of that creator's estimated views, read at the set number of days after posting (starting values: 2 posts, 50%, 14 days), the creator's activation is flagged "Under-performing". Organic views are used where they are known, all views where not. The flag is shown to the KOL Planner and to KOL operations and is decided by the KOL Operations Lead (campaign management, section 10). The three numbers are settings and can differ by client.
- **Not built yet: a recommendation of which posts to boost.** The rule is to be settled with the client after 9 December. Build nothing for it; the figures above are what it will read.

## 7. The client's own fields
On every results screen and in the export, where the campaign's client has them: the media plan number; each creator's community; the client's own size band beside the tier; target views beside actual views; the client's benchmark price beside the cost per view. Bands and prices come from the settings screen (foundations, section 5), never from code.

## 8. The report
- A campaign's report opens with both costs per view under their own names, and cost per engagement. Forecast accuracy (actual ÷ estimated views) is shown for every creator.
- The figures come from the readings. The written reading of them is a text box filled by the KOL Planner.
- The report is due the set number of working days after the last post's insights due date. The date is shown on the campaign and on the team summary.
- When the report is marked checked by a named person, its figures are kept as they stood that day, with the date, so that a later reading does not change a report already sent.

## 9. Who can do what
| Role | Sees | Can do |
|---|---|---|
| KOL operations members of the campaign; `kol_lead`; `admin` | Results of their campaigns (lead and admin: all) | Type figures, mark boosted, ask for a fresh reading, mark the report checked |
| `kol_planner` | All | Write the reading of the report |
| `strategy_lead`, `planning_lead`, `client_lead`, `kol_admin`, `finance_admin` | As in module 1 | View only |
| `client` | Nothing in reporting, in version one | Nothing |

## 10. Done-tests
Use the test campaign after content management test C24, with its posted pieces.

| # | Test | Passes when |
|---|---|---|
| R1 | Run the fetch on the test campaign twice, a week apart on the test clock | Each posted piece has two readings with their dates; the screen shows the newer; the older is still kept |
| R2 | Make the service fail for one post, then succeed | The first attempt reads `fetch_failed`, the last good reading stays on screen with its date, and nothing marks the post removed |
| R3 | Point one piece at a post that no longer exists; run the fetch twice | `unavailable` both times; the piece is listed as "Post not reachable" |
| R4 | On an Instagram piece with likes and comments fetched and no shares or saves, open the results | Engagements and the content engagement rate read "incomplete", not a number |
| R5 | Type shares and saves with a screenshot; try again with no proof | Saved with the user, the time and the proof, each figure marked `typed`; refused without the proof; engagements now show a number |
| R6 | Store a view count the service marked as rounded; then type the exact figure with a proof | The first shows the rounded mark and the report counts one rounded figure; after typing, the exact figure shows and the count is zero |
| R7 | Mark a posted piece "Boosted" and type its organic and paid views | The badge shows on the board, the piece page, the results, the report and the export; totals show all, organic and paid |
| R8 | For a creator with estimated views of 100,000, give two posts in a row 40,000 and 45,000 organic views at 14 days. For another, 40,000 then 60,000 | The first creator is flagged "Under-performing" for the Planner and for KOL operations, and the Lead can record a decision with a reason; the second is not flagged |
| R9 | Set the performance flag's share to 30% for one client only | The first creator of R8, in that client's campaign, is no longer flagged; elsewhere the rule is unchanged |
| R10 | Post the last piece of a campaign on a known date | Its insights due date is 14 calendar days later; the campaign's report due date is 5 working days after that, leaving out weekends and holidays |
| R11 | Mark the report checked; then add a newer reading | The report still shows the figures of the day it was checked, with that date; the results screen shows the newer reading |
| R12 | Open the report | It opens with cost per organic view, cost per view on all views and cost per engagement, each under its own name; forecast accuracy is shown for every creator; the Planner's text is there |
| R13 | As `client`, try any reporting address | Refused |
| R14 | Search the screen code for any formula of section 7 of the foundations | None is found; changing the "saves counted" setting changes the figures with no change to the code |

## 11. Open points (the admin rules)
- S1: the service that fetches post figures, and its monthly cost.
- S2: which cost per view a report leads with (foundations, open point O3).
- S3: whether a client sees results in the system in a later version, and which. Version one: none.
