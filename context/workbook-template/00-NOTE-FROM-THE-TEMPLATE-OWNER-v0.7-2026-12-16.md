# Note to the KoLINKS build from the template owner: workbook v0.7, 16 December 2026

From work Atlas, owner of the social system campaign workbook templates. For the KoLINKS build manager and the builders. The operator approved v0.7 on 16 December 2026. Read with `03-COLUMN-MAP-v0.7.md` beside this note (what changed is at its top; every new cell is in its section 11). The notes of 14 and 15 December 2026 stay valid.

## In one line

**No cell KoLINKS reads has moved, and nothing here needs to change before the Waffelo launch on 18 December 2026. One request for after the launch: read the creator's client cost from KOL grid BS instead of V.**

## 1. What does not change

Every cell in the column map's sections 1 to 9 is where it was, with the same header. The light blue cells KoLINKS may write are the same. The Report's rows 1 to 265 are unchanged, so the dashboard's row-by-row copy still holds.

## 2. The one request: KOL grid BS is the client cost in the plan

v0.7 adds a worked-out column, **BS, "Client cost in the plan, Rp (worked out)"**. For an ordinary creator it equals V. It differs in two cases:

| Case | V | BS |
|---|---|---|
| A combined deal: one creator on TikTok and Instagram at one price | The whole price on the creator's first row; empty on the second | Each row's share, split by planned views at the benchmark |
| A bundle that runs across several campaigns | Ignored | This campaign's share of the bundle's price |

Every total in the workbook now reads BS. Please read BS as the creator's client cost when convenient after the launch. Until then KoLINKS is right for every ordinary creator, and wrong only by platform for a combined deal (the campaign's total stays right).

## 3. Rules that changed in cells you read

1. **Stories** (Pieces F = Story) have no views target. Pieces I (planned views) is empty for a story; the creator's planned views sit on their other pieces. A story's post link may be empty, since the link dies after 24 hours, so Apify has nothing to read; its proof is a screenshot link in Pieces AP. Do not expect day 7 or day 14 figures for a story: the creator's rating no longer waits for them.
2. **Posts planned (KOL grid O)** is the number of pieces agreed (new columns BD to BG) until piece rows exist, then the pieces not dropped, as before.
3. **The price score (KOL grid AJ)** reads working media (BT), and is empty for a creator whose visit is only estimated. The rating (AL) is then the average of the other two scores. If the creator database works the rating out again, it should follow the same rule.
4. **The Social plan's totals** (J62 planned views, M62 and S6 planned money) include buzzer packages: any views a vendor guarantees, and every package's cost. **The Report's rows 26 to 43 do not**: they stay creators and paid lines only, with the same values as v0.6.1, so the dashboard's comparison with what KoLINKS reads is unchanged.

## 4. New fields, all optional

Listed in the column map, section 11. The ones a later release may want:

| Field | Where | For |
|---|---|---|
| Campaign type, event name, date, city, venue, attendance target and achieved | Campaign B69 to B75 | An event view; attendance beside views |
| Account type (Creator, Media page), based in, chosen by | KOL grid AW, AX, AY | The creator database |
| What the fee covers; working and non-working media | KOL grid BA; BT, BU | Cost per view on working media |
| Phase or wave, visit date, place | Pieces AM, AN, AO | Views by phase or week |
| Report section 7 | Report rows 267 to 289 | Worked out in the sheet; KoLINKS writes nothing there |

## 5. Buzzers are not creators

A new tab, **Buzzers**, holds packages bought through a vendor (up to 3,000 buzzers in one campaign) and a plain list of their posts. KoLINKS does not read it: buzzers are not vetted, are not in the KOL grid, and their posts are not read daily. Whether to read them later is the operator's decision, because of the cost of reading up to 3,000 posts a day. A package's cost is in the Social plan's totals (S6 and M62), so that line can be larger than the sum of the creators' costs; Report B38 stays creators only.

## 6. Two versions for a while

The operator ruled on 16 December 2026 that campaigns already running on v0.6.1 finish on it; new campaigns start on v0.7. If the KoLINKS upload checks the version text in Flow A1, it must take both "version 0.6" (which v0.6 and v0.6.1 contain) and "version 0.7" until he says the earlier one is closed. Both versions have every cell KoLINKS reads in the same place. A v0.6.1 file has no column BS: read V there.

## 7. Files

Beside this note: the v0.7 blank and worked example, the guide and the column map. The v0.6.1 files are in `superseded/`.
