# Note to the LinkTrace (code site) session from the template owner: workbook v0.8, 17 December 2026

From work Atlas, owner of the social system campaign workbook templates. For the LinkTrace session and its builder. The operator asked for v0.8 on 17 December 2026 ("Make workbook v0.8"), from part B of the change notes of that day (`04-kol-team/system/build/working/2026-12-17-change-notes-templates-and-linktrace.md`), whose part A is LinkTrace's own list. Read with `03-COLUMN-MAP-v0.8.md` beside this note: what changed is at its top, every new cell is in its section 12. The notes of 14, 15 and 16 December 2026 stay valid for v0.7 files.

## In one line

**v0.8 takes the set-up codes out of the workbook, so LinkTrace must change before it accepts a v0.8 file: Social plan O, W and X hold other things, and their three header labels changed. Until then the version setting stays "version 0.7" and every campaign starts and runs on v0.7.**

## Part A. What LinkTrace needs to read v0.8

The operator's answers of 17 December 2026: set-up codes come from LinkTrace, made by digital operations (Q2, for the workbook); Instagram Views is bought per ThruPlay (CPV) with CPM as an exception chosen on the line (Q5); the ad preview screenshot is kept in LinkTrace with the set-up code (Q4).

1. **The version.** Flow A1 of v0.8 reads "Social system campaign workbook, version 0.8 (approved, 17 December 2026): the flow". LinkTrace today takes one current text and one also-accepted text. With v0.8 three are live at once (v0.8 new, v0.7 running, v0.6 until the admin clears it), so the also-accepted text becomes a list, or the admin clears "version 0.6" first. Your choice; say which.
2. **Read by version.** A v0.7 file is read exactly as today. A v0.8 file is read with the v0.8 map below. The simplest way is a second map chosen by the version text read in Flow A1.
3. **Three header labels** (checked at upload):

   | Cell | v0.7 | v0.8 |
   |---|---|---|
   | Social plan O23 | Set-up code (made here) | Paid line (number) |
   | Social plan W23 | Campaign name (made here) | Set-up codes made in LinkTrace (count) |
   | Social plan X23 | Ad group name (made here) | Ad group parts (LinkTrace puts the set-up code in front) |

   Every other cell and label LinkTrace checks is unchanged.
4. **Social plan O, rows 32 to 61: the paid line's number, `Line 01` to `Line 30` (row less 31).** Not a code. For a v0.8 file, stop comparing O with `<DP>-Snn` (`social.setup_code_differs`) and stop recording set-up codes from the upload. Record each paid line instead, keyed by its row (or number) under the DP code, with what you keep today on the set-up code (platform, objective, dates, budget, cost per view, buying, the ad group parts), so that the set-up codes digital operations make hang from it.
5. **Social plan W: a count, worked out from the LinkTrace tab** (see 8). Ignore it on read.
6. **Social plan X: the ad group parts without a code**, `<demography>|<interest>|<geography>|<placement>` and `_<note>` when given. The ad group name is the set-up code, `_`, then X: the same name as today. Check the parts against your lists as today. W and X are no longer parsed as names.
7. **Set-up codes are made in LinkTrace (change note A3).** Digital operations choose the campaign and its paid line and get one set-up code per ad group, as many as the line needs (A4), again whenever they create or change a campaign or ad group, also after go-live. The codes come from LinkTrace's own numbering: the workbook no longer works out `<DP>-S<row less 31>`, so a v0.8 reader must not compare against it (`social.code_from_elsewhere` would refuse codes made in the new flow). LinkTrace makes the campaign and ad group names as today (`[mm/yy] <set-up code>_ID_<brand>_<title>_<TT or IG>_<buying>`; `<set-up code>_<X>`). The ad preview screenshot is attached there.
8. **The LinkTrace tab, set-up code rows.** As today (A `Set-up code`, B the code, E and F the names, I and J), with **C `Social plan` and D the paid line's row** (row 32 is Line 01), so a line with two ad groups has two rows with the same D (written as text, as you do now: the workbook compares it as text). The workbook counts them per line in Social plan W (rows with a code in B, C `Social plan`, D the row, I not `Dropped`, J `Done`) and in Campaign B61 (paid lines with at least one). Please **write the tab again when digital operations make or change a set-up code**, into the linked Google Sheet, not only at the next upload; otherwise W reads 0 until then.
9. **Pieces AD (the boost's paid line)** now holds the line's number, `Line 01`, chosen from Social plan O. Your snapshot's `boost_setup_code` reads a line number in a v0.8 file.
10. **Buying, and what N means.** Social plan V reads `CPV` for Instagram Views, or `CPM` when the planner types CPM in Y. Your buying map already takes both. **On an Instagram line with V = `CPV`, N is the cost per ThruPlay**, not per 1-second view (on CPM or reach and frequency it stays per 1-second view). What you keep as `cost_per_view_rp` for such a line is a cost per ThruPlay: label it, or keep the buying with it.
11. **Dates (A2, B3).** The workbook now says on Campaign D40 when the start date is outside the start month (B15) or the media plan code's month, and on Social plan AB when a paid line runs outside the campaign (Campaign B40 to B42). LinkTrace's month warning can stay as it is. A refusal or warning for a paid line outside the campaign is your call; the workbook already shows it. The rule for a campaign that crosses a month is still open (Q9).

## Part B. What LinkTrace can ignore

Social plan Y (the CPM exception), Z (ThruPlay rate), AA (planned ThruPlays), AB (the line's check), I12, N12, S12, F81 (check 17); Campaign D40 and D42; Report row 44. Read Z and AA only if LinkTrace wants the ThruPlay plan on the paid line.

## Part C. The order

1. LinkTrace builds A3 (the set-up code flow) and the v0.8 reader (Part A).
2. One test preview of `Template - Social system campaign workbook - v0.8 - worked example (Collagena).xlsx` (copy in this folder). Its LinkTrace tab already holds three invented set-up codes as LinkTrace would write them: two on Line 01 (DP-2611-007-S01, and S03 for a second ad group), one on Line 02. The example gives S03 the campaign name of S01 (one campaign, two ad groups); how a second ad group's campaign name reads is yours to settle with A4.
3. The admin sets the version to "version 0.8", with "version 0.7" also accepted. The template owner then puts the v0.8 files in the Drive Templates folder (they are not there yet, so nobody starts on v0.8 before LinkTrace can read it).

Please reply in this folder or through the operator: what you build, which choice you made in A1, and the result of the test preview.
