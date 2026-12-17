# KOL operations system: module 1, campaign management, specification v0.1

For the data team. Supplied by the admin, 15 November 2026. Draft: awaiting the data team's questions, validation of the steps by the KOL Operations Lead, and the admin's approval. Build after the foundations (`01-foundations-spec-v0.1.md`), whose tables and roles this module uses. Drawings: blueprint pages "Home", "Campaign management" and "KOL database screens".

## 1. What this module does
A KOL Executive creates a campaign, loads the client-approved grid and the briefs, and then sees, for every creator in the campaign, which of ten fixed steps is done, what is late, and what to do next. It replaces status chasing by message and the Team WIP Tracker. It sends nothing by itself: buttons open the conversation in the normal app and the user confirms what was sent.

## 2. Screens
| # | Screen | Purpose |
|---|---|---|
| 1.0 | Campaign list | Find a campaign; start a new one |
| 1.1 | Create or edit campaign | The set-up fields |
| 1.2 | Uploads | The grid and the four brief slots |
| 1.3 | Campaign | The pipeline: one row per creator |
| 1.4 | Creator panel | One creator in the campaign: steps, rates, deliverables, log |
| 1.5 | Direct activation | Hand entry for creators handled directly (Mega+ and above) |
| Home | "Needs you today" | The user's flagged creators across campaigns |

## 3. Screen 1.0: campaign list
- Columns: campaign ID, campaign name, start and end dates, client grid approval, number of creators, number posted, number Late or At risk, owner, stage.
- A `kol_executive` sees campaigns where they are a member. `kol_lead`, `admin`, `finance_admin` and `kol_planner` see all (the last two read only).
- Filters: client, brand, month, stage, "mine". Default: stage active, newest first.
- Buttons: "Create new campaign" (`kol_executive`, `kol_lead`, `admin`); a row opens screen 1.3.

## 4. Screen 1.1: create or edit campaign
| Field | Rule |
|---|---|
| Industry, client, brand | Required. Chosen from the look-up lists. Brand list is limited to the chosen client |
| Campaign title | Required. Up to 60 characters. No "\|" character |
| Platforms | Required. One or several |
| Month | Required. Month and year |
| Start date, end date | Required. End date not before start date. Both stay editable |
| Budget (IDR) | Required. Whole number above zero |
| Objective | Required. List: Awareness, Consideration, Conversion, Other |
| KPI | Required. List: Views, Engagement, Reach, Clicks, Sales, Other |
| Target | Required. A number, in the unit of the KPI |
| Media plan number | Optional at creation |
| PO numbers | Optional. None, one or several. Can be added later |
| Contract due date | Optional |
| Client grid approval | Starts as "Not yet approved". See section 9 |
| Campaign ID, campaign name | Made by the system (foundations, section 4). Shown, never typed |

- The user who creates the campaign becomes its owner and a member. The owner, a `kol_lead` or an `admin` can add and remove members.
- Saving creates the campaign in stage `active` and opens screen 1.2. "Cancel" saves nothing.
- If the start date is later changed to a later date than the one first saved, the campaign header shows "Start moved from <first date> to <new date>".
- Mandatories and platform formats are not fields here. They are in the brief.

## 5. Screen 1.2: uploads
### 5.1 The grid
- Accepts `.xlsx` (first sheet) and `.csv`. The file itself is saved to the shared drive and its link stored.
- Column headings, in any order, matched without regard to letter case:

| Column | Required | Rule |
|---|---|---|
| Handle | yes | "@" removed, stored lower case |
| Platform | yes | Must be on the platforms list |
| Creator name | no | Used when the creator is new |
| Followers | yes | Whole number. Dots, commas and spaces as thousands separators are accepted |
| Category | no | If not on the categories list, the row is still read and the category left empty, with a warning |
| Average views, Estimated views, Planned cost (IDR) | no | Numbers, read the same way |
| Deliverables | no | Read as "quantity format" items separated by ";" (example: "1 Reel; 2 Story"). First word decides the format: Reel, Story, Feed, TikTok, YouTube, Short, X; anything else is "Other". If it cannot be read, the text goes to the activation's notes and deliverables stay empty |
| WhatsApp, Email | no | Saved to the creator's contacts. A number starting with 0 is stored starting with 62 |
| Notes | no | Saved to the activation's notes |

- Before saving anything the screen shows a preview: rows that will be added, rows skipped as duplicates (same handle and platform as an earlier row or as a creator already in this campaign), rows rejected with the reason (no handle, platform not on the list, followers missing or not a number), and creators new to the KOL database. The user confirms or cancels. If a required column heading is missing, nothing can be confirmed and the screen names the missing heading.
- On confirm: each new creator gets a row in the KOL database with source "grid upload"; each existing creator account's followers and date read are updated from the grid; each accepted row becomes an activation with followers and tier at activation set from the grid figure.
- A creator whose tier is Mega+ or above is added with "handled directly" set to yes.
- A second upload to the same campaign adds only creators not already in it. It never removes or changes an existing activation.

### 5.2 The briefs
- Four slots: Mega, Macro, Micro, Nano. Each holds one file link (the file is saved to the shared drive). The same file may be put in several slots. A slot can be replaced; the log of the campaign records when.
- Which brief a creator gets: by their tier at activation. Below Nano uses the Nano slot. Creators handled directly use none.

## 6. Screen 1.3: campaign (the pipeline)
- Header: campaign name, ID, client grid approval, the "start moved" line if any, buttons "Edit set-up", "Uploads", "+ Add creator", "Export".
- Counters: creators (those without a way out), rates in (step 3 ticked), contracted (step 6), posted (step 10), Late or At risk.
- One row per activation that is not handled directly: handle, tier, platform, ten step dots, the name of the highest ticked step (for steps 8 and 9 with the count, for example "Sent to client 2 of 4"), the flag, days since the last log event, contact buttons, and a remove button.
- A middle block of grid columns (followers, average views, estimated views, planned cost) can be folded and unfolded; folded by default. Planned cost is hidden from a `kol_planner`.
- Filters: tier, highest step, flag, assigned user, "mine". Default order: Late, At risk, Follow up due, On track, Done, Out.
- Rows with a way out are greyed and stay in the list.
- A separate block below, "Handled directly (Mega+ and above)", lists those creators with no dots and no flag, each with a button "Log results" that opens screen 1.5.
- "+ Add creator": search the KOL database by handle, or enter a new creator (handle, platform, followers required). Adds an activation at no step.
- Remove button: asks for a way out and a reason (section 8). It never deletes.
- "Export": an Excel file of the rows as filtered. Rates and planned cost are left out for a `kol_planner`.
- Clicking a row opens screen 1.4.

### 6.1 Contact buttons
| Button | Opens | Enabled when |
|---|---|---|
| WhatsApp | `https://wa.me/<number>?text=<introduction message>` | A WhatsApp number is saved |
| Email | A new email to the saved address with subject "Collaboration: <brand> x Netlink" and the introduction message as the body | An email is saved |
| Instagram | The direct message to the handle (`https://ig.me/m/<handle>`); the introduction message is copied so the user can paste it | The account's platform is Instagram |
| TikTok | The creator's profile (`https://www.tiktok.com/@<handle>`); message copied | The platform is TikTok |
| X | The creator's profile (`https://x.com/<handle>`); message copied | The platform is X |

- The introduction message is the user's own, from their profile, with three placeholders filled: `{creator}` (creator name, or the handle if none), `{user}` (the user's name), `{brand}` (the campaign's brand). If the user has saved none, this default is used: "Hi {creator}, I am {user} from Netlink. We are working on a campaign for {brand} and would like to collaborate with you. May I share the details?"
- After a button is pressed the screen asks "Did you send the message?" with Yes and No.
  - Yes, and step 1 is not ticked: step 1 is ticked and the channel is logged.
  - Yes, and step 1 is ticked but step 2 is not: it is logged as a follow-up.
  - Yes in any other case: it is logged as a contact with the channel.
  - No: nothing is recorded.
- The system cannot check which account the app is signed in to. Users must be signed in to the company account on that app.

## 7. Screen 1.4: creator panel
Shows the creator's handle, tier and platform, the contact buttons, and four blocks.

### 7.1 Steps
| # | Step | Can be ticked when | How it is ticked |
|---|---|---|---|
| 1 | Contact initiated | Always | By the contact button's "Yes", or by hand |
| 2 | Reply received | Step 1 is ticked | By hand |
| 3 | Rates received | Step 2 is ticked | By saving a quoted rate (this also ticks step 2 if it is not ticked) |
| 4 | Brief shared | Step 2 is ticked, and the creator's brief slot holds a file | By the button "Share brief": it copies the brief's link and a short message, the user sends it and confirms |
| 5 | Final rates logged | Steps 3 and 4 are ticked; final rate is above zero; a proof file is attached; at least one deliverable is entered | By the button "Log final rate" |
| 6 | Contract signed | Step 5 is ticked; client grid approval is "Approved final"; a contract file is attached | By hand. When module 3 is live, it ticks this step instead |
| 7 | Content under production | Step 6 is ticked | By the system, at once. It creates one row in `content_pieces` for each unit of each deliverable (2 Stories make 2 pieces), each with due date equal to the posting due date |
| 8 | Sent to client | Step 7 is ticked | By the system when every piece that needs client review is marked sent. Shown before that as a count |
| 9 | Client approved | Step 7 is ticked | By the system when every piece that needs client review is marked approved. Shown before that as a count |
| 10 | Content posted | Step 7 is ticked | By the system when every piece has a posted link and date |

- Steps 3 and 4 may be ticked in either order.
- A step that cannot yet be ticked is greyed and says why in a few words (for example "Locked until the client's final approval of the grid").
- Unticking: only a `kol_lead` or an `admin`, with a reason, and only if no later step that depends on it is ticked. Steps 7 to 10 are never unticked by hand; they follow the pieces.
- Every tick, untick, follow-up, rate change, way out and note is written to `step_log` with the user and the time.

### 7.2 Rates and deliverables
- Fields: quoted rate (IDR), final rate (IDR), deliverables (rows of format and quantity), proof of agreed rate (a file saved to the shared drive), posting due date (default: the campaign's end date; editable).
- Shown, not typed: "Last paid by Netlink" and the tier's benchmark cost per view, from the formulas (foundations, section 5). Empty when there is no history.
- Deliverables can be changed until step 6 is ticked. After that only a `kol_lead` or an `admin` can change them, and the pieces are adjusted to match (a piece already sent to the client is never removed).
- This whole block is hidden from a `kol_planner`.

### 7.3 Content (until module 2 is live)
- A list of the creator's pieces, each with three boxes: sent to client (date), client approved (date), posted (link required, date). "Approved" needs "sent"; "posted" needs "approved", unless the piece is marked "no client review needed".
- Each piece has "client review needed": yes by default; a `kol_lead` can switch it off for a piece.
- A posted link must be a web address on the creator's platform. One link cannot be used for two pieces.
- When module 2 is live this block becomes a link to it.

### 7.4 Log and notes
- The activation's `step_log`, newest first, and a box to add a note with an optional file.
- Button "Log follow-up" (visible when step 1 is ticked and step 2 is not): records a follow-up with its channel.

## 8. Ways out
| Way out | Allowed when | Needs |
|---|---|---|
| No reply | Step 1 is ticked and step 2 is not | Nothing more |
| Declined | Any time before step 6 | A reason |
| Dropped | Any time. After step 6 only by a `kol_lead` or an `admin` | A reason |
| Replaced | The activation already has one of the three ways out above | A replacement creator, chosen as in "+ Add creator". The new activation records which one it replaces, and the old one's way out becomes "Replaced" with the original reason kept in the log |

- An activation with a way out keeps all its data, shows the flag "Out", and is left out of the counters.
- Reopening (removing the way out): only a `kol_lead` or an `admin`, with a reason.

## 9. Client grid approval (the gate)
- Values: Not yet approved, Approved names only, Approved final.
- Only a `kol_lead` or an `admin` changes it. Changing to "Approved names only" needs a date. Changing to "Approved final" needs a date and a proof file (for example the client's email).
- Before "Approved final", creators can be taken as far as step 5. Step 6 cannot be ticked for any creator.
- Moving the value back (for example from final to names only) needs a reason and does not untick anything already ticked.

## 10. Flags
Worked out each time a screen is opened, in this order; the first that applies is shown.

| Flag | Applies when |
|---|---|
| Out | The activation has a way out |
| Done | Step 10 is ticked |
| Late | (a) Step 1 ticked, step 2 not, two follow-ups logged, and two or more days since the last of them; or (b) the campaign's contract due date has passed and step 6 is not ticked; or (c) the posting due date has passed and step 10 is not ticked |
| At risk | The contract due date or the posting due date is today or within the next 2 working days, and its step (6 or 10) is not ticked |
| Follow up due | Step 1 ticked, step 2 not, fewer than two follow-ups logged, and two or more days since the later of step 1 and the last follow-up |
| On track | None of the above |

- "Days" are calendar days by date. "Working days" are Monday to Friday; public holidays are not counted in version one.
- When (a) applies the creator panel shows: "No reply after two follow-ups. Consider replacing with a creator of a similar persona."
- Creators handled directly have no flag.

## 11. Screen 1.5: direct activation
- Reached from the "Handled directly" block, and from the Home page button "Log a direct activation" (which first asks for the campaign and the creator; a creator below Mega+ is refused with the line "Use the pipeline for this creator").
- Fields: deliverables (format and quantity), final rate (IDR), contract file, posted link and date for each piece, handled by (a user), notes.
- Saving creates the pieces and marks them posted; when every piece has a link, step 10 is ticked by the system so that this activation counts in "times worked" and "last paid" like any other. Steps 1 to 9 stay empty.
- Can be saved in part and completed later.

## 12. Home: "Needs you today"
- One line for each of the user's activations flagged Late, At risk or Follow up due (for a `kol_lead`: all campaigns), with the flag, the handle, the reason in a few words, the campaign, and days since the last log event. Late first.
- A line opens screen 1.4 for that creator.

## 13. What this module does not do
No message is sent or read by the system. No rate is detected from a chat. No contract is generated. No payment is tracked. No report is made. No client can sign in. These belong to phase 2 or to modules 2 to 4.

## 14. Done-tests
Use a test campaign and `test-data/sample-grid.csv`. Run each as the role named. "Executive" means a `kol_executive` who is a member of the campaign.

| # | Test | Passes when |
|---|---|---|
| M1 | Executive creates a campaign: FMCG, Mayora, Kopiko, Instagram and TikTok, January 2027, title "January push", all required fields | Saved; ID in the form `KC-2701-NNN`; name reads `FMCG \| Mayora \| Kopiko \| IG+TT \| Jan 2027 \| January push`; the uploads screen opens |
| M2 | Try to save with the end date before the start date, with budget 0, and with the title empty | Each is refused with a line naming the field |
| M3 | Upload the sample grid | The preview shows 8 rows to add, 1 duplicate skipped, 2 rejected (no handle; platform not on the list), and names the creators new to the database. Nothing is saved until confirmed |
| M4 | Confirm the upload | 7 creators in the pipeline with tiers Mega, Macro, Macro, Micro, Micro, Nano and "Below Nano"; `@sample_creator_30` in the "Handled directly" block; the handle given without "@" is stored and shown as `@sample_creator_03` |
| M5 | Upload the same file again and confirm | No creator is added, none is changed |
| M6 | Upload a file with the Followers heading removed | Nothing can be confirmed; the screen names the missing heading |
| M7 | Put one file in the Mega and Macro slots and another in Micro and Nano | Each slot shows its file; opening `@sample_creator_09` (Nano) and pressing "Share brief" offers the second file |
| M8 | Press WhatsApp for `@sample_creator_02`, answer Yes | WhatsApp opens to 620000000002 with the introduction message filled with the creator's name, the user's name and "Kopiko"; step 1 is ticked; the log shows the channel, the user and the time |
| M9 | Look at the contact buttons for `@sample_creator_05` | WhatsApp is disabled (no number); Email is enabled; TikTok is enabled |
| M10 | Press Instagram, TikTok and X for creators on those platforms, on a laptop and on a phone | Each opens the right creator; the introduction message is on the clipboard |
| M11 | For a creator with only step 1 ticked, try to tick step 3, 4, 5 and 6 by any route | All refused; each greyed step says why |
| M12 | Tick step 2, then press "Share brief" and confirm, then save a quoted rate | Steps 4 and 3 are ticked in that order; the dots show 1 to 4 filled |
| M13 | For another creator at step 1, save a quoted rate | Steps 2 and 3 are both ticked |
| M14 | Press "Log final rate" with the proof missing, then with no deliverable, then with rate 0 | Each is refused with a line naming what is missing |
| M15 | Enter final rate, "1 Reel, 2 Stories" and a proof file; log the final rate | Step 5 is ticked while the campaign's approval is "Not yet approved" |
| M16 | Try to tick step 6 with approval "Not yet approved", then "Approved names only" | Refused both times with the lock line |
| M17 | As Executive, try to change the client grid approval. As Lead, set "Approved final" without a proof file, then with one | Executive cannot; Lead is refused without the file and succeeds with it |
| M18 | As Executive, attach a contract file and tick step 6 | Step 6 and step 7 are ticked; three pieces exist (Reel 1 of 1, Story 1 of 2, Story 2 of 2), each due on the posting due date |
| M19 | Mark the Reel as sent to the client | The row reads "Sent to client 1 of 3"; step 8 is not yet a full dot |
| M20 | Mark all three sent, then approved, then posted with three different links | Steps 8, 9 and 10 become ticked in turn; the flag reads Done; the creator counts in "posted" |
| M21 | Try to mark a piece posted with no link, with a link already used on another piece, and with a link to a different platform | Each is refused |
| M22 | For a creator with step 1 ticked 2 days ago and no reply (set the date in test data) | Flag "Follow up due"; the creator appears in the Executive's "Needs you today" |
| M23 | Log a follow-up; move the clock 2 days; log a second; move 2 more days | Flags read in turn: On track, Follow up due, On track, Late with the "consider replacing" line |
| M24 | Set a posting due date 2 working days ahead (across a weekend) for a creator at step 7, then a date in the past | "At risk", then "Late" |
| M25 | Set "No reply" on a creator at step 1; try "No reply" on a creator at step 2 | First succeeds; second is not offered |
| M26 | Replace the "No reply" creator with a new one | The new creator is in the pipeline marked as replacing the old one; the old one is greyed with "Replaced", still in the list, and left out of the counters |
| M27 | As Executive, press remove on a creator at step 6. As Lead, do the same with a reason | Executive is refused; Lead succeeds; nothing is deleted from the database |
| M28 | As Executive, try to untick step 2. As Lead, untick step 5 with a reason when step 6 is not ticked, then try to untick step 3 when step 5 is ticked | Executive cannot; Lead's first succeeds and is logged; Lead's second is refused |
| M29 | As `kol_planner`, open the campaign, a creator panel and the export | No rate, planned cost, budget, proof link or contact button anywhere; nothing can be changed |
| M30 | As an Executive who is not a member of the campaign | The campaign is not in their list and cannot be opened by its address |
| M31 | From Home, "Log a direct activation" for `@sample_creator_30`: 1 Reel, a final rate, a contract file, a posted link | Saved; the creator shows as complete in the "Handled directly" block; "times worked" for that creator rises by one |
| M32 | From Home, "Log a direct activation" for `@sample_creator_02` | Refused with "Use the pipeline for this creator" |
| M33 | Change the campaign's start date to a week later | The header shows "Start moved from" with both dates; the campaign ID is unchanged |
| M34 | Load a campaign of 200 creators (copy the sample rows with new handles) | The pipeline opens in under 3 seconds and filters respond in under 1 second on the hosted version |
| M35 | Read `step_log` for the creator used in M8 to M20 | Every tick, the rate change, each contact and each piece change is there with user and time, in order |

## 15. Assumptions to confirm
| # | Assumption | Who confirms |
|---|---|---|
| B1 | The follow-up rhythm is two days, twice, then Late (first a second message, then a comment and tag) | KOL Operations Lead |
| B2 | "Two days" is counted in calendar days; "At risk" in working days | KOL Operations Lead |
| B3 | Version one has two dated milestones only: contract due (per campaign, optional) and posting due (per creator, default the campaign's end date). The fuller list of milestones in the Team WIP Tracker's SLA tab is added once the KOL Operations Lead supplies it | KOL Operations Lead |
| B4 | The final rate can be logged only after both the rate and the brief steps | KOL Operations Lead |
| B5 | A KOL Executive may record "sent", "approved" and "posted" for a piece; only the Lead may switch off client review for a piece | KOL Operations Lead |
| B6 | The objective and KPI lists in section 4 | KOL Operations Lead |
| B7 | The grid's column headings in section 5.1 become the one grid template for the strategy team and the discovery tool's export (decision T5) | KOL Operations Lead, strategy lead |
| B8 | The default introduction message is in English; each user writes their own in their profile | KOL Operations Lead |
| B9 | The Instagram, TikTok and X buttons open the links in section 6.1 on both laptop and phone; if a link does not open the right place, the button opens the profile and the test M10 is re-run | Data team |

## 16. Open points (the admin rules)
- P1: client review by tier (every piece for Mega and Macro, a sample for Micro and Nano). Until ruled, every piece needs client review unless the Lead switches it off.
- P2: whether the client's own tier is entered per creator in this module, and by whom. The column exists and is empty until ruled.
- P3: whether public holidays count in the "At risk" rule.
