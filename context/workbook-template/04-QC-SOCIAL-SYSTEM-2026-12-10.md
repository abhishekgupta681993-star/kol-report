# QC of the social system, 10 December 2026: what does not add up yet

Workshop, 10 December 2026, at the operator's request before he takes the prompts to the company account: "QC the entire social system we've built, from the whiteboard to the workbook, the KOL reporting system we're building, the code site. See what isn't adding up and where the gaps are in terms of our logic, our flow, what doesn't yet make sense or work."

**How it was checked.** Three independent reviewers, each given the files and none of the Workshop's conclusions: (1) the whiteboard (Section 8) against the workbook v0.4, the guide and the column map, with both workbooks recalculated; (2) the KoLINKS reporting design: the v0.4 change note against the four v0.3 specifications, the Supabase schema note, the report view and the workbook; (3) the code site: the code itself (repository at commit f5f1b23, 8 December 2026) against note 05. The Workshop also walked one campaign through the whole flow and checked the most serious findings itself (the reach arithmetic, the formula values, the set-up code numbering). Platform behaviour (what TikTok, Meta and Apify actually report) is marked **to verify**: nobody here has tested it on a live account.

**The short answer.** The design holds together as a picture: one workbook per campaign, codes from the code site, figures merged in Supabase, the dashboard as the report. But it rests on three things that are not yet true or not yet decided: that the files carry their calculated values, that "organic = total minus paid" and "6-second views" can be measured as planned, and that the systems exist in time for the pilot. **Recommendation: do not paste the two prompts yet.** Take the eight rulings in section 6, let the Workshop make the fixes in section 5 (workbook v0.5 and corrected notes), then paste.

---

## 1. Things that stop it working (fix before any build or the pilot)

| # | What | Evidence | What to do |
|---|---|---|---|
| 1 | **The workbook files hold formulas but no calculated values.** The Workshop builds them with a Python library (openpyxl) that writes formulas and leaves their results empty until Excel opens the file. Read by a program, every grey cell is empty: content codes (Pieces E), set-up codes (Social plan O), creator keys (KOL grid B). A team's own file, opened and saved in Excel, is fine; the templates and the worked example as delivered to both builds are not | Both reviewers found all 11,457 formula cells empty; the code site reads only stored values (`lib/upload/xlsx-read.ts` lines 46 to 51) | The Workshop delivers recalculated copies. And both systems work out each code and key themselves (content code = KC + "-C" + row less 4; key = handle in lower case, "\|", platform) and refuse the file when a cell disagrees: safer, because the workbook is not locked |
| 2 | **No system is live for the pilot.** The Waffelo campaign runs on the new templates in about a week. The code site has no live address and no accounts (each waits for the operator's yes); the KoLINKS reporting build has not started (the data team still holds the 0.2 package); the planning plugin's skill for this workbook is not built | Code site spine, status rows 5 and 6; KoLINKS note, opening; backlog | A stopgap for the pilot (ruling 5): codes from a register kept by hand, figures read by the data team, a weekly checked report made by hand from the workbook's Report tab |
| 3 | **The media plan upload still issues content codes**, not only writes them. Note 05 says only "stop writing KOL E177:E376". If the media plan upload keeps issuing C001 onwards under the same KOL plan code, the sheet's own C001 collides with it | `lib/upload/index.ts` lines 439 to 455 issue, 472 to 479 write | Note 05, S6: the media plan upload stops issuing content codes altogether; a sheet code that already exists from another source is refused, never "matched" |
| 4 | **Set-up codes renumber themselves.** The Social plan numbers paid lines by counting filled lines above, so clearing one line's platform renumbers every line below it; the boosted pieces (Pieces AD, typed text) keep pointing at the old numbers, now other lines | Social plan O32: `COUNTIF($C$32:C32,"?*")`; the AD drop-down does not refuse other values | Workbook: the S number comes from the row (S01 is row 32), as content codes do. Upload: refuse when a recorded set-up code has gone from the file |
| 5 | **"Organic = total minus paid" may be wrong on Instagram, and subtracts the wrong unit.** It holds only if the ad's plays add to the post's public count. TikTok Spark Ads: probably yes (to verify). Instagram partnership ads: unknown (to verify); an ad built as a new creative never touches the post's count. And the column map takes paid 1-second views as impressions, while the post's counter counts plays: subtracting impressions from plays can make organic too low, even negative | Column map, Report D27; KoLINKS note, section 5 | Verify on the pilot's first boosted piece on each platform. Subtract the ad's video plays, not impressions; show impressions apart. A rule per platform |
| 6 | **6-second views, the unit the whole plan is bought in, may be largely unmeasurable.** Paid on Instagram: Meta reports 3-second plays and ThruPlays, not 6-second views (to verify). Organic: only on creators' screenshots, and whether TikTok's and Instagram's creator analytics show a 6-second figure is itself to verify. And a day 14 screenshot of a boosted TikTok piece would include the paid views, so the organic 6-second figure is double counted | Guide, Pieces AF to AI; KoLINKS note Q10 | Verify both before the pilot. Then rule what Instagram paid is bought and reported on, and what stands in for organic 6-second views. Until measured, the dashboard shows "incomplete", never a number |
| 7 | **What the client sees contradicts the specification.** KoLINKS v0.3 rules that the client sees only checked reports and never the client cost "by any route". The v0.4 rulings and Mayora's asks give the brand team a live dashboard with budget consumed, each creator's "rate" and the creator database. "Rate" could show what Netlink pays the creator (KOL grid U), and so the margin | Reporting spec v0.3, section 9 and line 172; foundations F14; whiteboard p29 | Ruling 2 |

## 2. Logic to decide

| # | What does not add up | Evidence | Proposed |
|---|---|---|---|
| 8 | **The plan never reaches Mayora's impressions target, and no check says so.** Reach × frequency gives impressions; 25% of them must be 6-second views; 20% of those organic. But organic is then sized at 65% (organic 1-second to 6-second), not 25%, so planned impressions are always about 88% of target (Collagena: 25.5 million planned against 28.8 million). The reach check only tests the 60% rule itself, so it cannot fail; the Report has no reach or frequency line | Social plan N8 against J62; check F65 | Ruling 1: which target governs. If impressions: size paid to fill the gap (more paid). If 6-second views: say so and drop the impressions line from the checks. Either way, a reach and frequency row on the Report from the ad accounts |
| 9 | **Three cost-per-view yardsticks for one thing.** Mayora's target by size (Rp 40, 50, 70, 60) in Step 4; the client's benchmark (Rp 27, 35, 50, 60 in the example) for planned cost and the price score; the classification bands (A to F) for the rating. The blacklist rule ("three campaigns below the cost-per-view expectation") names none. Step 4's budget at the target (Rp 103.7 million) is far above the creator budget (Rp 60 million) and nothing checks it | Lists W and R; KOL grid AH; Social plan E19 against Campaign B43 | Ruling 4: one yardstick for each use, named |
| 10 | **Two classifications of one creator.** The Report's running one (views to date) and the KOL grid's final one (day 14 screenshots) can differ, and the rating fires as soon as one of a creator's pieces has its day 14 figure | Report J60 "C" against KOL grid AH23 "B" | Rate only when every posted piece has its day 14 figure; label the Report column "running" |
| 11 | **"Day" is not defined.** Specification 4.1 counts the posting day as day 1 (so day 3 is two days later); the v0.4 note and the guide say "three days after posting". No time zone anywhere: Apify reads at 06:00 Jakarta, the ad accounts report in their own zone, Supabase stores UTC | Spec 4.1; note section 6; guide step 16 | Each reading belongs to the previous Jakarta day; paid subtracted to the same cut-off; one definition of day N |
| 12 | **Day 3 boost candidates cannot be computed as written.** "Better than planned to date" needs a planned curve; a piece has only a 14-day total. Small pieces read as rounded counts cannot be compared | KoLINKS Q6; Pieces I | Compare day 3 views with planned × 3/14 (or a stated curve); add Pieces K to the database |
| 13 | **The engagement split may go negative.** Meta's "post engagement" likely counts plays and clicks (to verify), so "post engagements less paid" can fall below zero; Apify cannot read Instagram shares and saves (to verify) | Ruling 14 | Paid engagements = likes, comments, shares and saves from named ad fields only; mark Instagram organic rates incomplete |
| 14 | **The media plan and the social workbook overlap.** A brand on TV with a creator campaign has a media plan (v5.13, with KOL and Digital tabs) and a social workbook. Nothing says which plans the creator and paid social budgets, or which owns the KOL plan code | Guide; design note; note 05 Q1 covers only the DP | Ruling 3 |
| 15 | **The names' parts come from different places in the site and the sheet.** Month: the paid line's start date (site) or the campaign month B15 (sheet); title: the register's title or B14; brand short form: the site's list or the workbook's Brands tab; Instagram: IG or META (both in the site's list) | Code site `for-code.ts` 76 and 79, `records.ts` 53 | Decided with ruling 6 |

## 3. Flow gaps

| # | What | Proposed |
|---|---|---|
| 16 | **The posting window needs near-daily uploads, each through two systems.** Apify reads a post only after its link reaches Supabase, and a day 3 boost needs the code site's names: both travel only in the workbook, through the code site and then KoLINKS. Collagena posts on about 13 different dates. "Upload only on change" becomes daily for three weeks | Ruling 7: a small "record posted" and "boost" entry in KoLINKS (written back to the workbook), or accept daily uploads in the posting window |
| 17 | **Late posts cannot be boosted or closed on time.** Pieces posted 26 and 27 November are boosted on a line that ends 30 November; their day 14 screenshots fall after the campaign ends | A check "last boostable posting date"; the campaign closes at the last post plus 14 days |
| 18 | **The write-back loop leaves the rating stale.** The KOL grid's rating works itself out only after Excel recalculates the written-back day 14 figures and the file is uploaded again; the final upload, which feeds the creator database, can carry old ratings | KoLINKS works out classification and rating itself with the same rules; the Excel export is built from the database |
| 19 | **"Ten checks green before the client sees it" is impossible.** Before approval every creator is "Waiting client", and the views check counts Approved only; the codes check stays red until after approval | Run the plan checks on Approved plus Waiting client; hold the codes check until after approval |
| 20 | **Steps with no owner, or out of order.** The client's benchmark list must be filled before pricing; no step or owner does it. Contact and the creator's final rate come after client approval, but the client cost is committed before | Add the step and owner; confirm availability and rate before the plan goes to the client |
| 21 | **Unparsed ad names, ad account access, the fetch.** An ad named wrongly by digital operations silently loses its paid figures, and nobody owns the list of unmatched ads. Access to the TikTok and Meta APIs and to Mayora's ad accounts is not mentioned; the Apify actor, the daily freshness time and the re-pull window are not named | KoLINKS: an "unmatched ads" list owned by digital operations; the access steps and fetch settings named; for the pilot, Ads Manager exports uploaded by hand |
| 22 | **The upload carries more than the database will hold.** Many Pieces and KOL grid columns (format, durations, revision rounds, dates, boost code, vetting, scores) have no column yet; handles carry "@" where `social_account` stores none; the four size groups do not match the foundations' tiers; the creator key changes if a handle is corrected | The build manager writes a cell-to-column table before any card |
| 23 | **The code site's register cannot record codes it did not issue without database work**: allowed sources, per-parent counters (a later batch would collide), columns for the creator key, post link and budget, the "social system" mark. The moved-code check misses swaps between two pieces of one creator, a code that disappears, a dropped piece brought back, a changed KOL plan code. Ad group picks on the Names screen are not stored. The file writer cannot clear a cell. Any signed-in user can upload; a macro-enabled file renamed .xlsx passes; the 10 MB limit is probably above the host's request limit (about 4.5 MB) | Note 05 corrected (section 5 here) |
| 24 | **Who writes the report's reading** (Report B263 to B265 (corrected 14 December 2026; the heading is in A262)): the column map says KoLINKS, the guide says the Planner in the workbook, specification 8 says the Planner in KoLINKS | Ruling within KoLINKS Q9 |

## 4. Contradictions in our own documents (the Workshop tidies these)

- Whiteboard p29 says nothing flows back into the workbook; KoLINKS now writes the day 7 and 14 figures and the Report back.
- Whiteboard p28 and the design note say the code site issues the piece and paid-line codes; the sheet makes them.
- Whiteboard p31 has 24 steps in six phases; the guide has 19 steps, says "five phases", and calls p31 a drawing of its table. Vetting sits in phase D in one place and before pricing in another; p31 step 14 sends the first upload to KoLINKS only.
- The design note v0.1 still calls itself the one source and judges the boost on views and engagement, with day 1 for events; the approved flow decides on day 3 and has no event flag.
- Workbook: the Report's blended 6-second plan uses the target (7.2 million), not the plan (7.29 million); the Social plan's total adds creator posts to boosted pieces; "brand in the first 10 seconds" is typed apart from "brand shows at, seconds" instead of worked out from it; the Pieces creator list accepts creators who are not Approved; Instagram photos, carousels, stories and lives carry planned views but have no readable view count; dropping a piece re-spreads its creator's cost over the other pieces, so budget already consumed changes backwards; no sheet is locked; Netlink's average views for nano (29,022) are above micro (28,099), worth checking at the source.
- The worked example mixes moments (state Completed, a week 3 report, posts after the report date): already said in the column map; a cleaner example would help the builders.

## 5. Fixes the Workshop can make without a ruling (proposed, not done)

1. **Workbook v0.5:** set-up codes numbered by row; plan checks before approval; "brand in the first 10 seconds" worked out; a warning for creators not Approved; the Report's blended plan and the Social plan total corrected; a "last boostable posting date" check; a dropped piece's cost frozen once posted; sheets locked with white cells open; files delivered recalculated; a cleaner worked example (one moment in time, with a dropped piece).
2. **Note 05 (code site):** S6 stops issuing, not only writing; the database work for recorded codes listed; S4's extra cases; ad group picks stored; a clear-cell write; upload rights, macro files, size limit; the four reviewer questions added.
3. **KoLINKS note:** the day and time-zone rule; subtract plays, not impressions; the cell-to-column table as the build manager's first task; the unmatched-ads list; API access and fetch settings; the client-access question; the smallest pilot version (below).
4. **Whiteboard and guide:** p28, p29 and p31 aligned with the approved flow; the guide's phases and steps matched to p31; the design note marked superseded.

**The smallest version for the pilot** (the KoLINKS reviewer's proposal, which the Workshop supports): read the codes, creators and pieces from the workbook; Apify daily into the existing performance table; Ads Manager exports uploaded by digital operations instead of API pulls; one database view; an internal dashboard with pace; a checked weekly PDF to Mayora; the client's live sign-in by 1 January. Deferred past the pilot: the write-back, the two-system upload, API pulls, the 6-second cost bases until verified, live client access, the creator database.

## 6. Rulings needed from the operator

1. **Which target governs the plan:** impressions from reach × frequency (then paid grows to fill the gap), or 6-second views (then the impressions line leaves the checks)?
2. **What the client sees:** a live dashboard with unchecked figures, or checked reports only (as specification v0.3)? And never Netlink's creator cost, only the client cost?
3. **The media plan and the social workbook:** for a campaign with both, which plans the creator and paid social budgets, and which owns the KOL plan code?
4. **One cost-per-view yardstick for each use:** planning (Step 4), pricing (the client's benchmark), rating and blacklist (the classification bands)?
5. **The Waffelo pilot:** run on the stopgap (codes by hand, figures read by the data team, a weekly report made by hand), with the systems built after?
6. **Who makes the names:** the code site's reviewer recommends flow B (the sheet makes every code and name below the plan codes; the site issues plan codes, records and checks), which needs workbook v0.5 with short-form lists and four ad group cells per paid line.
7. **Post links and boosts in the posting window:** a small entry in KoLINKS, or daily uploads?
8. **Instagram and 6-second views:** after verification on a live account, what Instagram paid is bought and reported on, and what stands in for organic 6-second views.

---

## 7. The operator's rulings, 11 December 2026, and what they settled

| # | Ruling (his words, shortened) | Settles | Built in |
|---|---|---|---|
| 1 | Impressions guide the plan: an impression is a 1-second view; reach x frequency gives the impressions, of which 20% organic. TikTok paid is bought per 6-second view at a 25% view-through rate; Instagram has no 6-second view, so it is read on 1-second views | Finding 8 (the 88% shortfall: gone, the plan is sized on impressions), 6 (6-second views needed only for TikTok paid), and his ruling 8 (Instagram) | Workbook v0.5 Social plan Steps 2, 3, 5 and the checks; Report; whiteboard p27 |
| 2 | Two client types; Mayora works on transparency with no margin; other advertisers with a margin later | Finding 7 (what the client sees): for Mayora, costs may be shown | KoLINKS note ruling 29 |
| 3 | The media plan is not in use yet; only the social workbook. How they link is decided when the media plan goes live | Finding 14 (overlap): no overlap today | Code site note ruling 2 |
| 4 | The cost-per-view benchmark is per 1-second view | Finding 9 (yardsticks): one basis for all | Workbook costs, Report rows, KOL grid |
| 5 | (He asked what the "pilot stopgap" meant) | The kickoff answers it: the builders committed to reporting live by 18 December for Waffelo | KoLINKS note rulings 19 to 26 |
| 6 | Flow B: the four plan codes from the website; every other code made in the workbook; all codes recorded in a table on upload; every change uploaded to both systems | Findings 1, 4, 15, 23 in part; the code site writes nothing into the file | Workbook (set-up codes by row, names on paid lines and pieces, Digital ops worked out); code site note S1 to S9 |
| 7 | An entry screen in KoLINKS for post links and boosts | Finding 16 (daily uploads in the posting weeks) | Pieces X, Y, AB to AD light blue; KoLINKS note ruling 31 |
| 8 | (Covered by 1) | | |

He also shared the discovery tool's creator export (11 December): the team builds the KOL grid from it and uploads it to KoLINKS's campaign management. Built: a Discovery tab with its 24 columns, from which the KOL grid takes the name, followers, median views and interaction rate.

And he asked for the guidance inside the workbook (11 December): a first tab "Flow" with the roles, the hand-overs and the order of work; a note on every column header and label, written for the team's first one or two months.

## 8. The kickoff with the builders (10 December 2026) against what we built

Read in full: Wispr Flow, "Kolinks reporting kickoff", with Kristian Arianto, Asfa Lazuardi Wicaksono and Ferdiansyah. Where what he told the team differed from the build, and what was done:

| What he said in the room | What we had | Done |
|---|---|---|
| Reporting live by Friday 18 December, for the Waffelo campaign about two weeks out; fresh data only | 1 January 2027, a pilot "in about a week" | KoLINKS note, ruling 19; whiteboard p29 |
| The workbook is a shared Google Sheet per campaign, in one Drive folder per campaign | An Excel template, uploaded from Excel | Guide and Flow tab: made as a Google Sheet, downloaded as .xlsx to upload; the formulas are Sheets-safe (one array formula replaced). To test by opening the blank in Google Sheets |
| Writing KoLINKS data back into the workbook is complex; a "download report" button for now | Write-back as a ruling | KoLINKS note ruling 24 and Q5: download first, write-back later |
| A re-upload overwrites; no history | "A re-upload changes what changed" | Ruling 23; the code site's register still keeps every code |
| The master (merged) table is updated when data arrives; the dashboard only reads | "A database view, not a stored table" | Ruling 21; whiteboard p28 and p29 |
| Organic readings stored by day, not overwritten | Said, not as a rule | Ruling 22 |
| Paid data already in Wahyu Dwi's BigQuery, merged by 14 December | Ads Manager only | Ruling 20; whiteboard p28, p29 and p31 |
| A link table for Apify: content code, link, end date | "Apify reads every live post" | Ruling 25; proposed stop date (Q13) |
| Ease of working: a 1 to 5 rating typed by the KOL Planner | Only a worked-out rating | KOL grid AO, typed; feeds the creator database |
| View targets allow a 10% margin | Checks failed below 100% | Checks within the band (Social plan I10) |
| Only client-approved creators flow into Pieces | The Pieces list offered every creator | The Pieces list now offers only Approved creators; others show red |
| Codes are made only once the client approves the plan; a plan without codes is sent back | The codes check was red before approval | The check reads "Not yet" until the approval date; digital operations may refuse a set-up (ruling 26) |
| The digital planner sets reach first; KOL plans to the views target; digital set-up after the content | The same | Flow tab, steps 2, 3, 7, 18 |
| Codes form one tree: content belongs to a set-up line, which belongs to the KOL plan, the digital plan, the media plan, the strategy | Two branches: content under the KOL plan; set-up lines under the paid plan; a piece joins a set-up line only when boosted | **Kept as built**, and to say so to the team: an organic piece has no set-up line; the join is the boost (Pieces AD). Not a defect, but the room heard a single chain |
| P2 back-ups, about half the number of P1 (a request from KOL operations) | Back-ups possible, no count | Not built: a rule to confirm with the KOL Operations Lead |

## 9. Still open after v0.5

1. The write-back: until KoLINKS writes back, the light blue Pieces columns stay empty in the shared sheet, so the Digital ops tab, the pieces boosted per paid line and the result score do not fill. Digital operations takes the names from the KoLINKS entry screen meanwhile (KoLINKS note, section 4).
2. ~~Instagram's short form and the buying labels.~~ Settled by the operator, 11 December 2026: IG; CPV, CPM, RF are correct.
3. ~~Organic = total less paid on Instagram.~~ Settled by the operator, 11 December 2026: it holds on Instagram too.
4. Sheet locking; a dropped piece re-spreads its creator's cost; late posts and the boost window; Instagram formats other than video.
5. The P2 count rule.
6. The workbook v0.5 opened in Google Sheets and in Excel by a person (not yet done). Checked by program: every function it uses exists in Google Sheets; no array formulas; no locked sheets; drop-downs, colour rules and notes carry over.

**Approved.** The operator, 11 December 2026: "The rest of the workbook is good" (the Flow tab rebuilt as a swimlane chart in cells, which moves to Google Sheets intact), "everything else is good to go".
