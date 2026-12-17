# KOL reporting dashboard mockup v0.1: plan (17 December 2026)

Step 5 of the reporting build. Built with the netlink-ui-design skill from its dashboard starter, on the design of whiteboard v0.3 (approved by the operator on 17 December 2026: "everything in the whiteboard is aligned with me").

## The five lists

1. **The question.** Are our KOL campaigns delivering the planned impressions on pace, with enough organic reach, at the planned cost, and what needs fixing this morning? The same question at six levels: client, brand, campaign, platform, creator, content (one piece).
2. **The numbers** (same five tiles at every level):
   - Impressions (the posts' total views) against the target, with pace (goal elapsed / time elapsed). At creator and content level: organic views against planned views (Pieces I), as the whiteboard's piece view does.
   - Organic share (organic / total views) against the 20% minimum.
   - Organic engagement rate against the campaign target (Campaign B45).
   - Cost per view, blended (creator spend + paid spend / all views), lower is better, against plan (budgets / target).
   - Pieces posted of planned (at content level: the latest reading).
3. **Problem rules.** Pace more than 10% behind; organic share under 20%; cost per view above plan; a read that failed; a piece posted with no link; a link only in the sheet; an unmatched ad; a boosted piece with no ad; day 7 figures not typed; a week not checked; paid figures not yet in for the latest day.
4. **Actions.** Each problem in Needs attention carries its action and opens the place to act: check the link, add the link in the sheet, Update from the sheet in LinkTrace, rename the ad, type the day 7 figures, mark the week as checked, open the campaign, see the load log.
5. **Known totals.** Seeded so that every rule fires once; written below after the build, from the page's own model.

## Layout chosen

"Drill-down monitor": header with the level path (six steps), a strip of the morning's run, five tiles, the plan-against-achieved chart (organic, paid and not split stacked) beside the organic, paid and blended card, the next level down as a table, then Needs attention, top and weakest pieces and the weekly check. At content level the table becomes the trace of the piece and its day-by-day readings. A second tab, "How it works", shows the flow from the workbook to the screens, the morning's timeline, how each number is worked out and who does what, with a step-by-step walk-through for showing others.

## Assumptions (to confirm with the operator)

- Demo clients, brands, creators, codes and figures are invented (Demo data).
- The organic and paid split is shown as it will look once Ian's extra paid fields arrive (whiteboard section 11, item 1).
- Platform level uses as its target the planned views of that platform's pieces plus its paid lines' planned views (Social plan J), both from the workbook.
- A brand team member sees no work lists; cost, spend and cost per view are hidden for a client not set as transparent (whiteboard section 10).

## Known totals (from the page's own model, 17 December 2026; Demo data)

Latest reading R = 19 January 2027; paid complete to P = 18 January 2027. Paid-related figures run to P, impressions and pace to R. Cost per view is blended, against the plan to date at P.

| Campaign | Impressions | Target | Pace | Organic share | Organic ER | CPV blended / plan to date | Posted |
|---|---|---|---|---|---|---|---|
| MP-2701-021 Senja pagi launch | 3,067,141 | 5,270,000 | 0.97 | 66.9% | 5.21% | Rp 143.1 / Rp 142.0 | 14 of 16 |
| MP-2612-008 Year-end treat (completed) | 3,937,594 | 3,680,000 | 1.07 | 88.9% | | Rp 80.7 / Rp 89.7 | 12 of 12 |
| MP-2701-034 Back to school | 1,108,520 | 3,210,000 | 0.74 | 57.8% | | Rp 196.3 / Rp 160.7 | 8 of 10 |
| MP-2701-040 Daya tahan | 3,383,923 | 4,190,000 | 1.06 | 15.3% | 6.55% against 7.0% | Rp 81.0 / Rp 74.7 | 8 of 9 |
| All live campaigns | 7,559,584 | 12,670,000 | 0.96 | 42.9% | | Rp 123.8 / Rp 118.2 | 30 of 35 |

Senja pagi split to P: organic 2,007,605, paid 994,676. Back to school: 260,139 views not split (a boosted piece whose ad is unmatched). Needs attention holds 13 items, each problem rule firing at least once. Checked: the page shows the same figures (script `totals.js` against the page).

## Result

Built as `kol-reporting-dashboard-v0.1.html`; private artifact https://claude.ai/artifact/Y8Nv7gLH2dz7CsBx8KjUtL (17 December 2026). check.mjs at 1440, 768 and 390 pixels: 0 accessibility issues, 0 console errors, no horizontal scroll. All 47 pieces open without errors; loading, stale, error and empty states and the brand view checked.
