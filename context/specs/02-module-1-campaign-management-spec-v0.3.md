# KOL operations system: module 1, campaign management, specification v0.3

For the data team. Supplied by the admin, version 0.3, 8 December 2026. It replaces v0.2. It uses the tables, roles and settings of `01-foundations-spec-v0.3.md`. Drawings: blueprint pages "Home", "Campaign management" and "KOL database screens"; where a drawing and this specification differ, the specification stands. Lines marked **v0.3** differ from v0.2; the marks **New** and **Changed** are kept from v0.2 and say how a line differed from v0.1.

## 1. What this module does
A campaign is opened on the day the brief arrives. The KOL Planner builds the grid; KOL operations checks prices and vets it; the client lead, the planning lead and then the client approve it. After that the team sees, for every creator, which of ten fixed steps is done, what is late and what to do next. It sends nothing by itself: buttons open the conversation in the normal app and the user confirms what was sent.

## 2. Against what is already built
Your answers describe a campaign set-up with its code, a grid upload and a creator pipeline. This specification is to be read against those screens. For each section, report one of: already there; there but different (say how); not there. The largest additions over what you have described: the approvals of the grid and the brief (section 6), the vetting lines and the rate check (section 8), ways out and back-up names (section 9), working-day flags (section 10) and the timeline (section 11).

## 3. Screens
| # | Screen | Purpose |
|---|---|---|
| 1.0 | Campaign list | Find a campaign; start a new one |
| 1.1 | Create or edit campaign | The set-up fields and the brief intake checklist |
| 1.2 | Grid and briefs | Uploads, the price check, and the approvals |
| 1.3 | Campaign | The pipeline: one row per creator |
| 1.4 | Creator panel | One creator in the campaign: steps, rates, vetting, deliverables, log |
| 1.5 | Direct activation | Hand entry for creators handled directly (Mega+ and above) |
| 1.6 | Team summary (new) | For the KOL Operations Lead: what is at risk across campaigns |
| Home | "Needs you today" | What waits for the user across campaigns |

## 4. Screen 1.0: campaign list
- Columns: KOL plan code (**v0.3**), media plan number, campaign name, start and end dates, where the grid stands in its approvals, number of creators, number posted, number Late or At risk, the campaign's own flag (section 11), owner, status.
- A `kol_executive` or `senior_kol_executive` sees campaigns where they are a member. A `planning_lead` and a `client_lead` see campaigns of their brands. `kol_lead`, `kol_admin`, `kol_planner`, `strategy_lead`, `finance_admin` and `admin` see all. A `client` sees none.
- Filters: client, brand, month, status, "mine". Default: active, newest first.
- "Create new campaign": `kol_planner`, KOL operations, `admin`.

## 5. Screen 1.1: create or edit campaign
| Field | Rule |
|---|---|
| Industry, client, brand | Required. Chosen from the look-up lists. Brand list is limited to the chosen client |
| Campaign title | Required. Up to 60 characters. No "\|" character |
| Platforms | Required. One or several |
| Month | Required. Month and year |
| **Date the brief reached the team** | Required. Starts the overall clock (section 11) |
| **Planned live date** | Required |
| Start date, end date | Required. End date not before start date. Both stay editable |
| Budget (IDR) | Required. Whole number above zero |
| Objective | Required. List: Awareness, Consideration, Conversion, Other |
| KPI | Required. List: Views, Engagement, Reach, Clicks, Sales, Other |
| Target | Required. A number, in the unit of the KPI |
| **Creators needed, for each tier** | Optional. Nano, Micro, Macro, Mega. Used by the back-up names rule (6.2) |
| **v0.3.** KOL plan code | Entered from the code site. Optional while the campaign is a draft. Checked for its form (`KC-YYMM-NNN`) and unique (foundations, section 6) |
| **v0.3.** Media plan code | Entered from the code site (`MP-YYMM-NNN`). Optional while the campaign is a draft |
| Media plan number | The client's own number. Optional while the campaign is a draft |
| PO numbers | Optional. None, one or several. No PO is needed at any step |
| Contract due date | Optional |
| Campaign name | Made by the system (foundations, section 6). Shown, never typed. **v0.3:** the system makes no code |

- **Changed.** Saving creates the campaign as a `draft`. It becomes `active` when its first grid upload is confirmed.
- The user who creates the campaign becomes its owner and a member. The owner, a `kol_lead` or an `admin` can add and remove members.
- If the start date is later changed to a later date than the one first saved, the header shows "Start moved from <first date> to <new date>".
- **New. Large budgets.** A budget at or above the set amount adds the KOL Operations Lead as a member and marks the campaign "Large budget".
- **New. Two warnings, never blocks:** the planned live date is closer than the set number of working days; a member already has the set number of campaigns in execution.

### 5.1 Brief intake checklist (new)
Eleven items, each with a tick and a note or a file. While a required item is unticked the campaign shows "Brief incomplete" and lists what is missing. It is a warning, not a block.

| Item | What the brief states | Required |
|---|---|---|
| Objective | Business and communication objective in one line | Yes |
| KPI and target | The measure and the number | Yes |
| Budget | Total; whether it includes creator fees, agency fee, tax, paid boosting | Yes |
| Dates | Live date and campaign end date | Yes |
| Platforms and formats | Platforms; posts per creator | Yes |
| Mandatories | Key messages, product shots, hashtags, links, call to action | Yes |
| Dos and don'ts | Claims to avoid, competitor rules, sensitive topics | Yes |
| Usage rights, exclusivity | Paid usage, duration, category exclusivity | Yes |
| Client approvers | Names for the grid, the drafts and the report | Yes |
| Target audience | Age, gender, city | No |
| Creator preferences | Creators the client wants or rules out | No |

## 6. Screen 1.2: grid and briefs
### 6.1 The grid
- Uploaded by a `kol_planner`, KOL operations or an `admin`. Accepts `.xlsx` (first sheet) and `.csv`. The file is saved to the shared drive and its link stored.
- **Changed.** The format follows the discovery tool's export; a conversion step from that export is acceptable. No export from the discovery tool is on file yet, so the headings below stand until one is. Headings in any order, matched without regard to letter case:

| Column | Required | Rule |
|---|---|---|
| Handle | yes | "@" removed, stored lower case |
| Platform | yes | Must be on the platforms list |
| Creator name | yes | |
| Followers | yes | Whole number. Dots, commas and spaces as thousands separators are accepted |
| Category | yes | If not on the list, the row is read with "Other: <text>" (foundations, 4.7) |
| Role (persona) | yes | The same rule |
| Audience fit | yes | Text or a percentage |
| Average views, Estimated views | yes | Numbers, read the same way as followers |
| Planned views | yes | **v0.3.** Typed by the KOL Planner, with the help of the planning tool: the views planned for the creator's posts in this campaign. A number. Kept on the activation; changed only by people, never by a reading |
| Planned engagements | yes | **v0.3.** Typed by the KOL Planner: the engagements planned for the creator's posts in this campaign. A number. The same rule |
| Client cost (IDR) | no | **v0.3.** The final price charged to the client for the creator, set by KOL operations after negotiating with the creator. Empty on the first upload. Read only from an upload made by KOL operations, the `kol_lead` or the `admin`; in an upload by a `kol_planner` it is not read |
| Deliverables | yes | Read as "quantity format" items separated by ";" (example: "1 Reel; 2 Story"). First word decides the format: Reel, Story, Feed, TikTok, YouTube, Short, X, Threads; anything else is "Other" |
| Priority | no | P1 or P2. Empty is read as P1 |
| Source of estimate | no | Where the estimated views come from |
| Community | no | The same rule as category |
| Date the figures were pulled | no | |
| WhatsApp, Email | no | Saved to the creator's contacts. A number starting with 0 is stored starting with 62 |
| Notes | no | Saved to the activation's notes |

- Before saving anything the screen shows a preview: rows that will be added, rows skipped as duplicates (same handle and platform as an earlier row or as a creator already in this campaign), rows rejected with the reason, and creators new to the KOL database. The user confirms or cancels. If a required heading is missing, nothing can be confirmed and the screen names it.
- On confirm: each new creator gets a row in the KOL database with source "grid upload"; each existing account's followers and date read are updated; each accepted row becomes an activation with followers and tier set from the grid figure.
- A creator whose tier is Mega+ or above is added with "handled directly" set to yes.
- A second upload adds only creators not already in the campaign. It never removes an activation, and changes an existing one only in three columns (**v0.3**): planned views and planned engagements, from the KOL Planner, and the client cost, from KOL operations. The preview lists each such change, and every change is kept with its date and who made it. This is how KOL operations uploads the final cost to the grid after negotiating with the creators.
- **v0.3.** The planned cost is not typed: it is worked out as the client's benchmark CPV for the creator's tier (or the client's own band) and platform times the planned views (foundations, section 7). The house figure is used where the client has none; with neither, the planned cost reads "No benchmark".
- **v0.3.** As a check against the KOL database, the grid view shows beside each creator's planned views the estimated views from the creator's last-posts block, and beside the planned engagements the average engagements of that block.
- A `kol_planner` and KOL operations can also add one creator by hand ("+ Add creator") and remove one (section 9).

### 6.2 Price check and back-up names (new)
- The grid view shows, for every creator: **v0.3:** planned views, planned engagements, planned cost (worked out), client cost and the difference between them; and the final rate (filled by step 5, section 8.1). At the top: planned total, client cost total, final total (the creators' final rates), budget, and the mark "Over budget" when the final total of P1 creators is above the budget. **v0.3:** the budget is checked against the creators' fees, as in v0.2, not against the client cost, which is worked out in the media plan (ruled by the admin, 8 December 2026).
- A P1 creator with no final rate when the days for the price check have run out is marked "Price pending". The grid can go forward with such rows.
- Counters and totals count P1 creators. P2 creators are listed below them as approved back-ups.
- Where "creators needed" is filled for a tier, the screen warns, and never blocks, when the names in the grid for that tier (P1 and P2 together) are below the "names proposed" share, and when the names approved by the client are below the "names approved" share. Each is rounded up: 5 needed means 7 proposed and 6 approved. Mega+ and above are left out.
- "Export": the grid with final rates, as an Excel file.

### 6.3 Approvals of the grid (changed)
Five steps, in this order. Each is a row in `campaign_approvals` with the user and the date.

| # | Step | Who gives it | Can be given when |
|---|---|---|---|
| 1 | Vetted by KOL operations | The `kol_lead`, or a `senior_kol_executive` on the admin's list of stand-ins who has neither uploaded nor edited this grid | The grid has at least one P1 creator. The screen shows four summaries to vet against: pricing (final total against budget; rows "Price pending"), matching (vetting lines failed or not checked), quantity (names against the two shares), content filters (the brand safety and competitor conflict lines) |
| 2 | Approved by the client lead | A `client_lead` listed for the brand | Step 1 is given |
| 3 | Approved by the planning lead | A `planning_lead` listed for the brand | Step 2 is given |
| 4 | Client: approved names only | Recorded by a `kol_planner`, a `kol_lead` or an `admin`, with the date | Step 3 is given |
| 5 | Client: approved final | Recorded by the same seats, with the date and a proof file (for example the client's email) | Step 3 is given |

- The client does not approve the grid in the system; the client's login reaches content review and (**v0.3**) the checked reports of its brands, nothing in this module.
- An approval can be withdrawn by the person who gave it, or by an `admin`, with a reason. Withdrawing one withdraws the later ones. It does not untick any step already ticked on a creator.
- If a P1 creator is added or removed, or a final rate changes, after step 1, the screen shows "Changed since vetting: N rows". The approvals stay; the KOL Operations Lead decides whether to ask again.
- **The gate:** before step 5, creators can be taken as far as step 5 of the pipeline. Step 6 (contract) cannot be ticked for any creator.

### 6.4 The briefs and their approval (changed)
- A campaign has one brief in two versions, each a file: the **short** version (deliverables, platforms, timeline, usage rights, exclusivity, dos and don'ts), shared before the creator quotes; and the **full** version, shared after the rate is agreed. Uploaded by a `kol_planner`.
- A separate pair can be added for one tier, only where that tier has different deliverables or the client's brief asks for it. A creator gets their tier's pair when one exists, otherwise the campaign's. Creators handled directly use none.
- Each pair is approved in this order: the client lead, the planning lead, then the client (recorded by a `kol_planner`, a `kol_lead` or an `admin`, with the date and a proof file). Until all three are given, "Share brief" is locked for the creators who would get that pair, with the line "Locked until the brief is approved".
- Replacing a file of a pair withdraws that pair's approvals and records it in the campaign's log.

## 7. Screen 1.3: campaign (the pipeline)
- Header: campaign name, code, media plan number, where the grid stands in its approvals, the campaign's flag and buffer (section 11), "Brief incomplete" and "Start moved" lines if any, buttons "Edit set-up", "Grid and briefs", "+ Add creator", "Raise an issue", "Export".
- Counters (P1 only): creators without a way out, rates in (step 3), contracted (step 6), posted (step 10), Late or At risk.
- One row per activation that is not handled directly: handle, tier (and the client's band where the client has bands), platform, priority, ten step dots, the name of the highest ticked step (for steps 8 and 9 with the count), the flag, working days since the last log event, contact buttons, a remove button.
- A middle block of grid columns (followers, average views, estimated views, view rate, planned cost, final rate) can be folded; folded by default.
- Filters: tier, priority, highest step, flag, assigned user, "mine". Default order: Late, At risk, Follow up due, On track, Done, Out.
- Rows with a way out are greyed and stay in the list.
- A separate block, "Handled directly (Mega+ and above)", lists those creators with no dots and no flag, each with "Log results" (screen 1.5).
- "Export": an Excel file of the rows as filtered.

### 7.1 Contact buttons
| Button | Opens | Enabled when |
|---|---|---|
| WhatsApp | The conversation with the creator's number, with the introduction message filled | A WhatsApp number is saved |
| Email | A new email to the saved address with subject "Collaboration: <brand> x Netlink" and the introduction message as the body | An email is saved |
| Instagram | The direct message to the handle; the introduction message is copied so the user can paste it | The platform is Instagram |
| TikTok, X, Threads | The creator's profile; message copied | The platform matches |

- **Changed. One company WhatsApp number.** Version one runs creator chats from one company WhatsApp Business number used by several people, through WhatsApp's official business interface and a shared inbox product. The WhatsApp button opens the creator's conversation in that inbox. **The product is not yet chosen: price two, with the monthly cost for the team's size, for the admin's yes.** Until it is live the button opens `https://wa.me/<number>?text=<message>`. No unofficial connection is used, now or later.
- The introduction message is the user's own, from their profile, in their message language, with three placeholders filled: `{creator}`, `{user}`, `{brand}`. If the user has saved none, a default in their message language is used. English: "Hi {creator}, I am {user} from Netlink. We are working on a campaign for {brand} and would like to collaborate with you. May I share the details?" The Bahasa Indonesia default is to be supplied by the KOL Operations Lead.
- After a button is pressed the screen asks "Did you send the message?" Yes with step 1 not ticked: step 1 is ticked and the channel logged. Yes with step 1 ticked and step 2 not: logged as a follow-up. Yes otherwise: logged as a contact. No: nothing is recorded.

## 8. Screen 1.4: creator panel
Shows the creator's handle, tier, platform and priority, the contact buttons, and five blocks.

### 8.1 Steps
| # | Step | Can be ticked when | How it is ticked |
|---|---|---|---|
| 1 | Contact initiated | Always | By the contact button's "Yes", or by hand |
| 2 | Reply received | Step 1 is ticked | By hand |
| 3 | Rates received | Step 2 is ticked | By saving a quoted rate (this also ticks step 2 if it is not ticked) |
| 4 | Brief shared | Step 2 is ticked, and the creator's brief pair is approved (6.4) | By "Share brief": it copies the short version's link and a short message, the user sends it and confirms |
| 5 | Final rates logged | Steps 3 and 4 are ticked; final rate above zero; a proof file attached; at least one deliverable entered; no vetting line is Fail or Not checked, unless overridden (8.3); a reason is given where the rate check asks for one (8.2) | By "Log final rate" |
| 6 | Contract signed | Step 5 is ticked; the grid is "Approved final" (6.3); "Full brief shared" is ticked; a contract file is attached | By hand |
| 7 | Content under production | Step 6 is ticked | By the system, at once. It creates one piece for each unit of each deliverable (2 Stories make 2 pieces), each due on the posting due date |
| 8 | Sent to client | Step 7 is ticked | By the system when every piece that needs client review has been sent. Shown before that as a count |
| 9 | Client approved | Step 7 is ticked | By the system when every such piece is approved by the client. Shown before that as a count |
| 10 | Content posted | Step 7 is ticked | By the system when every piece has a posted link and date |

- Steps 3 and 4 may be ticked in either order.
- **New. "Full brief shared"** is a tick between steps 5 and 6, not an eleventh step: offered once step 5 is ticked, it copies the full version's link and a message; the user sends it and confirms.
- A step that cannot yet be ticked is greyed and says why in a few words.
- **Changed.** Unticking: any KOL operations member of the campaign, with a reason, and only if no later step that depends on it is ticked. Steps 7 to 10 are never unticked by hand; they follow the pieces.
- Every tick, untick, follow-up, rate change, way out and note is written to `step_log` with the user and the time.

### 8.2 Rates, the rate check and deliverables
- Fields: quoted rate (IDR), final rate (IDR), deliverables (rows of format and quantity), proof of agreed rate (a file), posting due date (default: the campaign's end date; editable).
- A rate agreed by phone still needs a written proof attached.
- Shown, not typed: "Last paid by Netlink" and the creator's earlier client costs, from the KOL database; **v0.3:** the client's benchmark CPV for the creator's tier or band and platform (the house figure where the client has none); the planned cost; and the client cost, once KOL operations has entered it on the grid.
- **New. The rate check.** **v0.3:** When the client cost is entered, the system marks it: "inside" when it is within the set band either side of the planned cost; "above" or "below" when outside; "no benchmark" when the planned cost is empty. "Above" and "below" need a written reason before step 5 can be ticked. The mark never blocks by itself. (v0.2 compared the creator's final rate per estimated view with the benchmark.)
- **v0.3.** Every cost shown for the creator in this module and in reporting is a client cost: the planned cost before negotiation, the client cost after it; never the final rate (foundations, section 7). Until the client cost is entered, the achieved costs are empty.
- Deliverables can be changed until step 6 is ticked. After that only a `kol_lead` or an `admin` can change them, and the pieces are adjusted to match (a piece already sent to the client is never removed).

### 8.3 Vetting (new)
Nine lines under seven headings, held in the `vetting_lines` list. Each line has a value, evidence (text or a file) and who checked.

| # | Heading | Line | Who ticks | Values |
|---|---|---|---|---|
| 1 | Brand safety | Brand safe over the last 12 months | KOL operations | Pass, Fail, Not checked |
| 2 | Competitor conflict | No conflict on the creator's page, checked at shortlist | KOL Planner | Pass, Fail, Not checked |
| 3 | Competitor conflict | No conflict in current or unposted work, checked when speaking to the creator | KOL operations | Pass, Fail, Not checked |
| 4 | Audience fit | At least 60% of the audience in Indonesia | KOL Planner | Pass, Fail, Not checked |
| 5 | Authenticity | Over 3 months, the posts that went viral were not paid posts | KOL Planner | Pass, Fail, Not checked |
| 6 | Performance | Engagement rate within the tier's range | KOL Planner | Pass, Fail, Not checked |
| 7 | Performance | Average views at or above the tier's lowest expected views | KOL Planner | Pass, Fail, Not checked |
| 8 | Rate | The rate is not up by the set share or more against the creator's last rate on record | KOL operations | Pass, Fail, Not checked, No record |
| 9 | Reliability | Never posted late for Netlink | KOL operations | Pass, Fail, Not checked, No record |

- For lines 6 and 7 the screen shows the benchmark range and figure beside the creator's own. For lines 8 and 9 the system proposes a value from the creator's history (historic records included): "No record" when there is none. A KOL operations user confirms or changes it.
- "No record" counts as a pass.
- While any line is Fail or Not checked, "Log final rate" is locked. The `kol_lead` can override with a written reason, which is logged.

### 8.4 Content
A link to the creator's pieces in content management. Until that module is live: a list of the pieces, each with three boxes (sent to client, client approved, posted with a link and date), as in v0.1.

### 8.5 Log and notes
- The activation's `step_log`, newest first, and a box to add a note with an optional file.
- "Log follow-up" (visible when step 1 is ticked and step 2 is not): records a follow-up with its channel.

## 9. Ways out (changed)
| Way out | Allowed when | Who | Needs |
|---|---|---|---|
| No reply | Step 1 is ticked and step 2 is not | KOL operations member of the campaign | Nothing more |
| Declined | Any time before step 6 | KOL operations member of the campaign | A reason |
| Dropped, before step 6 | Any time before step 6 | A `kol_planner`, or a KOL operations member of the campaign | A reason |
| Dropped, after step 6 | Step 6 is ticked | Asked by a `kol_executive` or `senior_kol_executive`; takes effect when the `kol_lead` confirms | A reason from each |
| Replaced | The activation already has one of the ways out above | KOL operations member of the campaign | A replacement creator |

- **Replacing.** The screen offers the campaign's P2 creators first. Choosing one makes it P1; no new approval is needed, and the KOL Planner sees the replacement in "Needs you today" as a note to read. Choosing a creator who is not an approved P2 adds the activation as "Awaiting approval": step 5 stays locked until a `kol_planner` approves the name and then records the client's approval with a proof file.
- The new activation records which one it replaces; the old one's way out becomes "Replaced" with the original reason kept in the log.
- An activation with a way out keeps all its data, shows the flag "Out", and is left out of the counters.
- Reopening (removing the way out): a `kol_lead` or an `admin`, with a reason.

## 10. Flags
Worked out each time a screen is opened, in this order; the first that applies is shown.

| Flag | Applies when |
|---|---|
| Out | The activation has a way out |
| Done | Step 10 is ticked |
| Late | (a) Step 1 ticked, step 2 not, two follow-ups logged, and the set number of working days since the last of them; or (b) the contract due date has passed and step 6 is not ticked; or (c) the posting due date has passed and step 10 is not ticked |
| At risk | The contract due date or the posting due date is today or within the "At risk" window, and its step (6 or 10) is not ticked |
| Follow up due | Step 1 ticked, step 2 not, fewer than two follow-ups logged, and the set number of working days since the later of step 1 and the last follow-up |
| On track | None of the above |

- **Changed.** Every count is in working days: Monday to Friday, leaving out the dates in `holidays`. A message sent on a Friday is flagged on the Tuesday.
- When (a) applies the panel shows: "No reply after two follow-ups. Consider replacing with an approved back-up."
- Creators handled directly have no flag.
- **New. The performance flag** is separate from these and is set by reporting (reporting specification, section 6). It shows on the creator's row and panel as "Under-performing", to the KOL Planner and to KOL operations. The `kol_lead` records one of three decisions, with a written reason: continue; change the brief; replace from the back-up names.

## 11. The campaign timeline and the team summary (new)
- Two clocks. **The overall clock** starts on the date the brief reached the team. **The campaign-management clock** starts when the first grid upload is confirmed.
- Each step of a clock has a planned date (counted from the clock's start in the step's days), an actual date (taken from what happens in the system) and a flag.

| Clock | Steps and starting days (all are settings; working days unless said) |
|---|---|
| Overall, as shown to the client | Plan, brief and grid: 10. Price check: 5. Outreach and contracts: 5. Content, with about two revisions: 14 calendar days. **v0.3:** Creator readings: day 7 and day 14 of each post, the posting day being day 1, so the last is 13 calendar days after posting. Report: 5 after the last post's day 14 |
| Campaign management | Grid vetted: 1. Client approval of the grid: 2. Contracts and briefs: 3. Drafts: 3. Draft review: 2. Client approval of drafts: 2. Posting: 1. Report sign-off: 1. Client approval of the report: 2. Close-out to finance: 5 |

- The campaign has one flag: On track; At risk (the next step is due within the "At risk" window); Late; Live date slips (delays have used up the buffer). Buffer = working days between the planned live date and the date the steps still to come would reach it.
- "Client delay days" is a number typed by a member of the campaign, because client approvals arrive outside the system. It moves every later planned date.
- **Screen 1.6, team summary,** for the `kol_lead` and the `admin`: campaigns At risk, Late or slipping, each with its next step and its owner; client approvals due in the next 5 working days; creators flagged "Under-performing"; drops waiting for confirmation; open issues.

## 12. Screen 1.5: direct activation
- Reached from the "Handled directly" block, and from Home, "Log a direct activation" (which asks for the campaign and the creator; a creator below Mega+ is refused with "Use the pipeline for this creator").
- Fields: deliverables, final rate (IDR), contract file, posted link and date for each piece, handled by (a user), notes.
- Saving creates the pieces and marks them posted; when every piece has a link, step 10 is ticked by the system. Steps 1 to 9 stay empty. Can be saved in part and completed later.

## 13. Home: "Needs you today"
- For KOL operations: one line for each of the user's activations flagged Late, At risk or Follow up due (for a `kol_lead`: all campaigns). Late first.
- **New.** For a `client_lead` and a `planning_lead`: grids and briefs of their brands that wait for their approval. For a `kol_planner`: client approvals to record, replacements to read or approve, creators flagged "Under-performing". For a `kol_lead`: grids to vet and drops to confirm.

## 14. Issue log (new)
"Raise an issue" on a campaign or a creator: what happened, impact, options, recommendation, a rating (Low or High), and the time of each step (raised, reported to the client, the client's decision, closed). The log shows whether the issue was reported within the set time and, where the client decided on a takedown, whether it was done within the set time. The system records; it cannot pause or remove a creator's post.

## 15. Who can do what
| Role | Sees | Can do |
|---|---|---|
| `kol_executive`, `senior_kol_executive` | Campaigns where a member | Everything in sections 5 to 9 and 12 not marked for another seat, including **(v0.3)** entering the client cost on the grid. A listed `senior_kol_executive` can also vet a grid (6.3) |
| `kol_lead`, `admin` | All | Everything |
| `kol_admin` | All | View only, until finance and billing is built |
| `kol_planner` | All | Create a campaign; upload and edit the grid, **(v0.3)** including planned views and planned engagements, also after the client has approved the grid; upload briefs; tick vetting lines 2 and 4 to 7; drop a creator before step 6; record the client's approvals; approve a replacement from outside the back-up names. Not the client cost |
| `planning_lead`, `client_lead` | Campaigns of their brands | Their own approvals of grids and briefs |
| `strategy_lead`, `finance_admin` | All | View only |
| `digital_ops` | **v0.3.** Nothing in this module | Nothing |
| `client` | Nothing in this module | Nothing |

## 16. What this module does not do
No message is sent or read by the system. No rate is detected from a chat. No contract is generated. No payment is tracked. A client does not sign in to this module.

## 17. Done-tests
Use a test campaign and `test-data/sample-grid-v0.3.csv` (**v0.3:** the v0.2 grid without the planned cost column and with three columns added: planned views, planned engagements, client cost). **v0.3:** before the tests, save Mayora's benchmark CPV on the settings screen: Instagram, Mega IDR 120, Macro IDR 110, Micro IDR 100; TikTok, Macro IDR 100, Micro IDR 90, Nano IDR 150. Run each as the role named. "Executive" means a `kol_executive` who is a member of the campaign; "Lead" a `kol_lead`; "Planner" a `kol_planner`. Tests marked "as v0.1" are unchanged apart from names.

| # | Test | Passes when |
|---|---|---|
| M1 | Changed. Planner creates a campaign: FMCG, Mayora, Kopiko, Instagram and TikTok, January 2027, title "January push", all required fields, no media plan number | Saved as a draft showing "No KOL plan code" (**v0.3**); name reads `FMCG \| Mayora \| Kopiko \| IG+TT \| Jan 2027 \| January push`; the grid and briefs screen opens |
| M2 | Try to save with the end date before the start date, with budget 0, and with the title empty | Each is refused with a line naming the field |
| M3 | Changed. Upload the sample grid | The preview shows 9 rows to add (8 P1 and 1 P2), 1 duplicate skipped, 2 rejected (no handle; platform not on the list), and names the creators new to the database. Nothing is saved until confirmed |
| M4 | Changed. Confirm the upload | The campaign is active. 7 P1 creators in the pipeline with tiers Mega, Macro, Macro, Micro, Micro, Nano and "Below Nano"; `@sample_creator_11` listed as a P2 back-up; `@sample_creator_30` in the "Handled directly" block; the handle given without "@" is stored and shown as `@sample_creator_03`; the row with the category "Street food" shows "Other: Street food" |
| M5 | Upload the same file again and confirm | No creator is added, none is changed |
| M6 | Upload a file with the Role heading removed | Nothing can be confirmed; the screen names the missing heading |
| M7 | Changed. Upload a short and a full brief for the campaign, and a separate pair for Nano. Open `@sample_creator_09` (Nano) and `@sample_creator_02` (Macro) | Nano is offered the Nano pair, Macro the campaign's pair; "Share brief" is locked on both with "Locked until the brief is approved" |
| M8 | Press WhatsApp for `@sample_creator_02`, answer Yes | The conversation opens to 620000000002 with the introduction message filled with the creator's name, the user's name and "Kopiko", in the user's message language; step 1 is ticked; the log shows the channel, the user and the time |
| M9 | Look at the contact buttons for `@sample_creator_05` | WhatsApp is disabled (no number); Email is enabled; TikTok is enabled |
| M10 | Press Instagram, TikTok, X and Threads for creators on those platforms, on a laptop and on a phone | Each opens the right creator; the introduction message is on the clipboard |
| M11 | For a creator with only step 1 ticked, try to tick step 3, 4, 5 and 6 by any route | All refused; each greyed step says why |
| M12 | Changed. With the brief pair approved, tick step 2, then press "Share brief" and confirm, then save a quoted rate | Steps 4 and 3 are ticked in that order; the dots show 1 to 4 filled |
| M13 | For another creator at step 1, save a quoted rate | Steps 2 and 3 are both ticked |
| M14 | Changed. Press "Log final rate" with the proof missing; with no deliverable; with rate 0; with vetting line 3 "Not checked" | Each is refused with a line naming what is missing |
| M15 | Changed. With all nine lines Pass or No record, enter final rate, "1 Reel, 2 Stories" and a proof file; log the final rate | Step 5 is ticked while the grid has no client approval; the grid view shows the final rate beside the planned cost |
| M16 | Changed. Try to tick step 6 before the client's final approval; then after it but without "Full brief shared" | Refused both times, each with its lock line |
| M17 | Changed. Approvals of the grid. As Planner, try to record the client's final approval at once. As a listed Senior who uploaded this grid, try to vet it. As Lead, vet it. As the planning lead, try to approve before the client lead. Then client lead, planning lead, then Planner records "Approved final" without a proof file, then with one | The first, second and fourth are refused; the Lead's tick, the two leads' ticks in order and the Planner's record with a proof succeed; each is in `campaign_approvals` with user and date |
| M18 | Changed. As Executive, press "Full brief shared" and confirm, attach a contract file and tick step 6 | Step 6 and step 7 are ticked; three pieces exist (Reel 1 of 1, Story 1 of 2, Story 2 of 2), each due on the posting due date |
| M19 | Mark the Reel as sent to the client | The row reads "Sent to client 1 of 3"; step 8 is not yet a full dot |
| M20 | Mark all three sent, then approved, then posted with three different links | Steps 8, 9 and 10 become ticked in turn; the flag reads Done; the creator counts in "posted" |
| M21 | Try to mark a piece posted with no link, with a link already used on another piece, and with a link to a different platform | Each is refused |
| M22 | Changed. For a creator with step 1 ticked on a Friday and no reply (set the date in test data), look on the Monday and on the Tuesday | Monday: On track. Tuesday: "Follow up due", and the creator is in the Executive's "Needs you today" |
| M23 | Changed. Log a follow-up; move the clock 2 working days; log a second; move 2 more working days | Flags read in turn: On track, Follow up due, On track, Late with the "consider replacing" line |
| M24 | Set a posting due date 2 working days ahead, across a weekend and a holiday, for a creator at step 7; then a date in the past | "At risk", then "Late" |
| M25 | Set "No reply" on a creator at step 1; try "No reply" on a creator at step 2 | First succeeds; second is not offered |
| M26 | Changed. Replace the "No reply" creator: first with the P2 `@sample_creator_11`, then (on another dropped creator) with a creator who is not in the grid | The P2 becomes P1 at once and the Planner sees a note; the outside creator is "Awaiting approval" and cannot reach step 5 until the Planner approves and records the client's approval with a proof |
| M27 | Changed. As Executive, drop a creator at step 6 with a reason. As Lead, confirm | The creator stays in until the Lead confirms, and is listed for the Lead as a drop to confirm; then shows "Out"; nothing is deleted. As Planner, the same drop is not offered |
| M28 | Changed. As Planner, try to untick step 2. As Executive, untick step 5 with a reason when step 6 is not ticked; then try to untick step 3 when step 5 is ticked | Planner cannot; the first untick succeeds and is logged; the second is refused |
| M29 | Changed. As `client`, try the campaign list and a campaign's address. As a `client_lead` of another brand, try the test campaign's address | All refused |
| M30 | As an Executive who is not a member of the campaign | The campaign is not in their list and cannot be opened by its address |
| M31 | From Home, "Log a direct activation" for `@sample_creator_30`: 1 Reel, a final rate, a contract file, a posted link | Saved; the creator shows as complete in the "Handled directly" block; "times worked" for that creator rises by one |
| M32 | From Home, "Log a direct activation" for `@sample_creator_02` | Refused with "Use the pipeline for this creator" |
| M33 | Change the campaign's start date to a week later | The header shows "Start moved from" with both dates; the KOL plan code is unchanged |
| M34 | Load a campaign of 200 creators (copy the sample rows with new handles) | The pipeline opens in under 3 seconds and filters respond in under 1 second on the hosted version |
| M35 | Read `step_log` for the creator used in M8 to M20 | Every tick, the rate change, each contact and each piece change is there with user and time, in order |
| M36 | **v0.3.** For `@sample_creator_02` (Macro, Instagram, planned views 160,000, so a planned cost of IDR 17,600,000), as Executive enter a client cost of IDR 24,640,000 (40% above), then log the final rate with no reason; then with one. Delete Mayora's Micro TikTok benchmark and enter a client cost for `@sample_creator_05` | The first is refused at step 5 asking for a reason; with a reason it is marked "above"; `@sample_creator_05` shows a planned cost of "No benchmark", is marked "no benchmark" and is not held up |
| M37 | New. Set "creators needed" to 2 for Micro and 2 for Macro, then look at the grid view | Micro, with 3 names: no warning. Macro, with 2: "Macro: 2 names proposed, 3 wanted". Nothing is blocked |
| M38 | New. Leave three P1 creators without a final rate; set the test clock past the days for the price check | The three are marked "Price pending"; the Lead can still vet the grid |
| M39 | New. Replace the short brief file after it was approved | The three approvals of that pair are withdrawn and logged; "Share brief" is locked again for creators not yet at step 4 |
| M40 | New. For a creator with no earlier activation, open the vetting block. For one whose last rate on record was IDR 10,000,000, enter a quoted rate of IDR 14,000,000 | The first shows "No record" on lines 8 and 9; the second proposes Fail on line 8 |
| M41 | New. As Lead, override a Fail on line 1 with a written reason | "Log final rate" unlocks; the override, the reason, the user and the time are in the log |
| M42 | New. Set the brief date three weeks back and leave the grid unvetted. Type 2 client delay days | The campaign's flag reads Late on the overall clock; it is on the team summary; after the delay days every later planned date is 2 working days later |
| M43 | New. Create a campaign with a budget at the large-budget amount | The KOL Operations Lead is a member and the campaign is marked "Large budget" |
| M44 | New. Leave "Client approvers" unticked in the brief intake checklist | The campaign shows "Brief incomplete: client approvers"; nothing is blocked |
| M45 | New. Raise an issue rated High, record it reported to the client 90 minutes later | The log shows the four fields, the rating and "Reported after the set time" |
| M46 | New. Add a P1 creator after the grid was vetted | The grid shows "Changed since vetting: 1 row"; the approvals stay |
| M47 | New. With the client's bands typed for Mayora, open the pipeline | Each creator shows the client's band beside the tier |
| M48 | **v0.3.** Upload the sample grid and open `@sample_creator_01` (Mega, Instagram) and `@sample_creator_30` (Mega+). As Planner try to type a client cost for `@sample_creator_01`; as Executive type IDR 66,000,000. Then, after the client's approval of the grid, as Planner change its planned views to 550,000. Then upload, as Executive, a grid with a client cost for `@sample_creator_02` | `@sample_creator_01` shows planned views 500,000, planned engagements 20,000, estimated views 520,000 beside them, a planned cost of IDR 60,000,000, a planned CPV of IDR 120 and a planned cost per engagement of IDR 3,000. The Planner is refused; the client cost is saved and marked "inside". After the change the planned cost reads IDR 66,000,000 and the planned cost per engagement IDR 3,300, and the earlier figures are kept with their date and who changed them. `@sample_creator_30` shows "No benchmark". The upload's preview lists one change, the client cost of `@sample_creator_02`, and adds no creator. No cost anywhere is worked out on a final rate |

## 18. Assumptions to confirm
| # | Assumption | Who confirms |
|---|---|---|
| B1 | The client lead approves before the planning lead, for the grid and for the brief; one cannot go first | Admin |
| B2 | A grid can be vetted while some vetting lines are still unchecked; the lock on the final rate, creator by creator, is what enforces the lines | KOL Operations Lead |
| B3 | One approval covers both versions of a brief pair | Strategy lead |
| B4 | The client's approval of the grid and of the brief is recorded by the KOL Planner with proof, not given by the client in the system | Admin |
| B5 | The Bahasa Indonesia default introduction message and the starting day counts of section 11 | KOL Operations Lead |
| B6 | The Instagram, TikTok, X and Threads buttons open the right place on both laptop and phone; if a link does not, the button opens the profile and test M10 is re-run | Data team |

## 19. Open points (the admin rules)
- P1: the shared WhatsApp inbox product and its monthly cost.
- P2: the grid's column headings, once an export from the discovery tool is on file, and (**v0.3**) once the KOL sheet of the combined integrated media plan is ready.
- P3: the house benchmark figures per tier and platform; until they are typed in, the rate check reads "no benchmark" and vetting lines 6 and 7 are ticked without a figure beside them.
- P4: **v0.3, answered 8 December 2026.** Planned views and planned engagements are typed by the KOL Planner in the grid, with the planning tool's help, checked against the KOL database, and can be changed after the client approves the grid, since they follow the cost agreed with the creator.
- P5: **v0.3, answered 8 December 2026.** The planned cost is worked out from the client's benchmark CPV and the planned views; the client cost is the final price, set by KOL operations after negotiation and entered on the grid; the rate check compares the two.
- P6: **v0.3, answered 8 December 2026.** "Over budget" compares the creators' final rates with the budget, not the client cost, since the client cost is worked out in the media plan. The house benchmark stands in for the planned cost where the client has none.
