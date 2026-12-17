# KOL operations system: module 2, content management, specification v0.3

For the data team. Supplied by the admin, version 0.3, 8 December 2026. It replaces v0.2. It uses `01-foundations-spec-v0.3.md` and follows `02-module-1-campaign-management-spec-v0.3.md`. Drawings: blueprint page "Content management"; where the drawing and this specification differ, the specification stands. Lines marked **v0.3** differ from v0.2; the marks **New** and **Changed** are kept from v0.2 and say how a line differed from v0.1.

## 1. What this module does
It follows every piece of content a creator owes, from storyline to posted link: each version the creator sends, the team's check of it against seven compliance lines, a Senior KOL Executive's check before anything goes to the client, the client's approval or revision at each of three stages, and the link once the post is live. **New: the client can sign in and review content here.** Like module 1 it sends nothing by itself: it prepares the message or the email, the user sends it from the normal app and confirms.

## 2. Against what is already built
Your answers describe content stages up to "posted" with the link and date. Read this specification against those screens and report, section by section: already there; there but different; not there. The largest additions: the compliance checklist (section 4), three client review points instead of one (section 6), the Senior's check before the client (section 8), and the client review screen with its own sign-in (section 7.4).

## 3. Screens
| # | Screen | Purpose |
|---|---|---|
| 2.0 | Content queue | Every piece that waits for the user, across their campaigns |
| 2.1 | Content board | All pieces of one campaign |
| 2.2 | Piece page | One piece: versions, checks, revisions, client, posting |
| 2.3 | Client review (new) | The content screen a `client` sees: pieces of their brands that wait for them (**v0.3:** a client also sees the checked reports of its brands, reporting specification, section 9) |

## 4. The compliance checklist (new)
Seven lines, held in the `compliance_lines` list, ticked by the team each time a version is reviewed, at storyline, draft and final. Each line is Pass, Fail or Not applicable, with a note.

| # | Line | Pass rule | Needs the client too when it fails (starting setting) |
|---|---|---|---|
| 1 | Brief match | Key message, product visibility, call to action, hashtags and link as in the KOL brief | No |
| 2 | Disclosure | Paid partnership label or #ad in place, where required | Yes |
| 3 | Claims | Only claims the client approved in writing; regulated categories use the approved claims list only | Yes |
| 4 | Competitors | No competitor product, logo or mention in frame or caption | No |
| 5 | Music | Commercially licensed audio for branded posts | No |
| 6 | Sensitive content | No SARA (ethnicity, religion, race and inter-group matters), alcohol or tobacco, unsafe acts, or minors without a guardian's consent | Yes |
| 7 | Technical | Right aspect ratio and length, readable captions, no other platform's watermark | No |

- A version can be approved only when every line is Pass or Not applicable.
- With a failed line, two actions are offered: "Ask for revision", or "Approve with a failed line". The second needs the written approval of the `kol_lead`; for a line marked "Yes" above it also needs the client's approval, recorded with a proof (a screenshot of the chat is accepted).

## 5. Tables
| Table | One row is | Columns |
|---|---|---|
| `content_pieces` (keep) | One piece of content a creator owes | key, activation, format, number within format (for "Story 1 of 2"), stage, state, round, client review needed (yes or no) and the proof when it is "no", due date, date the final was first sent to the client, date approved, approved by (`client` or `lead`), date the creator was asked to post, posted link, posted date, **content code (v0.3)**: issued by the company's code site (`KC-YYMM-NNN-Cnnn`), one for each piece when it is agreed with the creator, and entered by KOL operations, one by one or by pasting the list the code site gives against the pieces in board order; checked for its form, unique, and its first part must be the campaign's KOL plan code, **the dates of the four read days (v0.3, in place of the insights due date)**, extra cost of a third round (IDR) and the proof of the brand's approval of it |
| `content_versions` (keep) | One version the creator sent | piece, stage, round, file link, date received, added by, note |
| `revisions` (keep) | One request for changes, one approval, one check or one skip | piece, stage, round, from (`team`, `client`, `lead`), kind (`revision`, `approval`, `checked`, `skipped`), comment, topic (optional), given in the system by the client (yes or no), client user or contact name, proof file link (optional), date, recorded by |
| `compliance_checks` (new) | One line of one review | piece, stage, round, line, value, note, checked by, date; and for a failed line that was approved: the lead's reason, the proof of the client's approval |
| `spot_checks` (new) | One piece picked for the monthly check | month, piece, checked by, date, note |

## 6. The life of a piece (changed)
A piece is one unit of a deliverable. Pieces are created by module 1 when the contract step is ticked.

### 6.1 Three content stages, each with four states
Storyline (the creator's written idea), Draft (the first cut) and Final (the finished content). In each stage a piece passes through:

| State | It means | Who acts |
|---|---|---|
| Waiting for creator | Nothing has been sent for this round | The creator |
| In review | A version is in; the team checks it against the seven lines | A KOL Executive or Senior KOL Executive |
| Ready for client | The team has approved; it waits for the Senior's check and then to be sent | A Senior KOL Executive, then whoever sends |
| With client | Sent; the client's reply time is running | The client |

- A new piece starts at Storyline, waiting for creator, round 1. The round rises by one each time a revision is asked for in that stage.
- When the client approves at Storyline, the piece moves to Draft, waiting for creator; at Draft, to Final; at Final, to "Approved: tell creator".
- Storyline and Draft can be skipped with a reason. Final cannot.

### 6.2 After the final is approved
| Stage | It means | Who acts |
|---|---|---|
| Approved: tell creator | The creator has not yet been told to post | The team |
| Asked to post | The creator has been told to post and to send the link | The creator |
| Posted | The post is live and its link is saved | Nobody. Reporting takes over |

### 6.3 Pieces that need no client review
- **Changed.** "Client review needed" starts by tier: yes for Mega, Macro and Micro; no for Nano.
- For Nano, KOL operations picks a sample of each campaign's Nano pieces to go to the client: the set share, rounded up, at least one. The board shows "Nano sample: N chosen of M wanted".
- A `kol_executive` or `senior_kol_executive` can set "no client review" on any other piece only by attaching a screenshot of the client saying so. The `kol_lead` has a list of every such piece, for a sample check.
- For a piece with no client review, the states "Ready for client" and "With client" are skipped at Storyline and Draft. At Final the piece reads "Ready for Lead approval", and only a `kol_lead` or an `admin` can approve it.

## 7. Screens in detail
### 7.1 Screen 2.0: content queue
- One line per piece that waits for the team, in campaigns where the user is a member (`kol_lead` and `admin`: all campaigns):
  - a version is in review;
  - Ready for client: shown to a `senior_kol_executive` as "Check before client", and after the check to every member as "Send to client";
  - a client revision to pass on to the creator;
  - Ready for Lead approval (`kol_lead` and `admin` only);
  - Approved: tell creator;
  - any piece flagged Late or At risk; **v0.3:** a creator reading due on day 7 or day 14 (section 9).
- Columns: flag, creator, piece, campaign, what is needed in a few words ("Review draft, round 2"), working days waiting. Longest waiting first, Late above all.
- For the `kol_lead`: this month's spot-check list (section 11).

### 7.2 Screen 2.1: content board
- One row per piece, grouped by creator: handle, tier, piece, content code (**v0.3**), stage and state, round (a third round is marked), client review (yes or no), due date, flag, "Boosted" where the post is marked so (reporting specification), "Open".
- Filters: creator, stage, waiting on (team, creator, client), flag, "waiting for me".
- Counters: pieces in total, with creator, with team, with client, approved, posted.
- Tick boxes allow one action on several pieces at once: "Send selected to client" (only pieces that are Ready for client and checked; one email listing all of them).
- Pieces of a creator with a way out are greyed and carry no flag. Pieces of creators handled directly appear already Posted.
- "Export": an Excel file of the rows as filtered. **v0.3:** besides the board's columns it carries, for each piece, the links KOL operations needs to download (ruled by the admin, 8 December 2026): the creative link (the newest version's file or link), the posted link (the video link), the content code and, for a piece marked "Boosted", the boost code (reporting specification, section 6).

### 7.3 Screen 2.2: piece page
- Header: creator handle, piece, stage and state, round, due date, flag, the contact buttons of module 1.
- Left: the newest version, opened from its link, and a list of all versions by stage and round.
- Middle: the compliance checklist for the version in review, and the results of earlier reviews.
- Right: the history (every version, check, revision, approval and stage change, newest first), a box for an internal comment, and the action buttons that apply (section 8). Buttons that do not apply are not shown.
- Below: "client review needed"; the posted link and date once posted; **v0.3:** the four read days, each marked done or due; the extra cost of a third round, where there is one.
- Internal comments, compliance notes and anything about rates are kept apart from what the client is shown (7.4).

### 7.4 Screen 2.3: client review (new)
The content screen a `client` reaches after signing in (**v0.3:** besides the checked reports of its brands, reporting specification, section 9).
- A list of the pieces of the client's brands that are With client: brand, campaign title, creator handle, platform, piece, stage, the date sent, the date a reply is due. Below it, pieces the client has already answered, for reference.
- Opening a piece shows: the version sent, and the piece's client history: every version that was sent to the client, and every revision and approval the client gave, with dates.
- Two actions: "Approve", and "Ask for revision" with a comment (required).
- **Never shown to a client:** any rate, cost or budget; any contact detail; internal comments and compliance notes; revisions the team asked for before the client saw the piece; vetting; other creators' data beyond handle and platform; any other client's brands; any other screen.
- The client must be able to open the version without access to the company shared drive, and without reaching any other file in it. Propose how.
- The system sends the client nothing by itself. "Send to client" (section 8) prepares the email, which carries the address of this screen.

## 8. Actions
| Action | Offered when | What the user does | What the system records |
|---|---|---|---|
| Add version | Waiting for creator | Uploads the file the creator sent, or pastes a link to it | A version for this stage and round; state "In review" |
| Approve | In review, every compliance line Pass or Not applicable | Presses "Approve storyline", "Approve draft" or "Approve final" | An approval from the team. Where client review is needed: "Ready for client". Where it is not: the next stage, or at Final "Ready for Lead approval" |
| Approve with a failed line | In review, one or more lines Fail | The `kol_lead` writes the reason; for a line that needs the client, a proof of the client's approval is attached | As "Approve", with the reason and the proof kept |
| Ask for revision | In review | Writes a comment (required) and may pick a topic. The system shows the comment as a message ready to copy, in the user's message language, with the contact buttons; the user sends it and answers "Did you send the message?" | On Yes: a revision from the team; round up by one; "Waiting for creator". On No: nothing changes |
| Skip this stage | Storyline or Draft, waiting for creator | Gives a reason | A "skipped" row; the next stage, waiting for creator |
| **Check before client** (new) | Ready for client, not yet checked | A `senior_kol_executive` who is a member of the campaign, a `kol_lead` or an `admin` presses "Checked". A Senior may check a piece of a creator they handle themselves. When the person who approved the version is a Senior, the check is recorded with the approval | A "checked" row. "Send to client" is not offered before it |
| Send to client | Ready for client and checked | Presses the button. The system prepares an email to the brand's client contacts: subject "<Brand>, <campaign title>: content for approval", body listing the creator, the piece, the stage and the address of the client review screen. The user sends it and confirms | On Yes: "With client"; the date sent; for a Final, the date first sent is saved if empty |
| Client approves, in the system (new) | With client | The `client` presses "Approve" on screen 2.3 | An approval from the client, given in the system. Storyline moves to Draft, Draft to Final (waiting for creator, round 1), Final to "Approved: tell creator" |
| Client asks for revision, in the system (new) | With client | The `client` writes a comment and presses "Ask for revision" | A revision from the client. The piece reads "Client revision to pass on" and enters the team's queue |
| Record the client's reply | With client | A member of the campaign enters an approval or a revision the client gave outside the system, with the date, the contact's name and a proof | The same rows, marked as recorded for the client |
| Pass the client's revision on | Client revision to pass on | The user chooses the stage the piece returns to (storyline, draft or final). The system shows the client's comment as a message ready to copy; the user sends it and confirms | The chosen stage, waiting for creator, round up by one |
| Approve without client | Final, Ready for Lead approval; `kol_lead` or `admin` only | Presses the button | An approval from the lead; "Approved: tell creator" |
| Tell creator to post | Approved: tell creator | The system shows a message ready to copy: approved, please post and send the link. The user sends it and confirms | On Yes: "Asked to post"; the date |
| Record posted | Asked to post | Pastes the link and the posted date | "Posted". The link must be a web address on the creator's platform, not used on any other piece. **v0.3:** The four read days are set from the posted date (section 9) |
| Correct the posted link | Posted; `kol_lead` or `admin` only | Enters the right link and a reason | The new link, with the old one kept in the history |

- A KOL operations member of the campaign can do every action not marked for another seat.
- If the brand has no client contact saved, "Send to client" is refused with "No client contact is saved for <brand>. Ask the Admin."
- **New.** A third round in a stage is marked "Third round" on the board and the page. No internal approval is needed. If it costs more, the amount and a proof of the brand's approval are recorded on the piece.
- The uploaded file is saved to the campaign's folder on the shared drive and its link stored. Where a file is too large to upload, the user pastes a link.
- Every action is also written to the activation's `step_log`.

## 9. Dates and flags
- Each piece has a due date: the date it should be posted. It starts as the creator's posting due date and can be changed per piece by a member of the campaign.
- Flags, first that applies: Out (the creator has a way out); Done (Posted); Late (the due date has passed); At risk (the due date is today or within the "At risk" window); On track.
- The board and the page also show how many working days the piece has been waiting and on whom (creator, team or client).
- **Changed. Client reply time.** The setting "client reply time" applies to each send, per client (starting value 2 working days). For each working day a piece stays With client beyond it, the piece's due date moves one working day later and the piece shows "Due date moved N days: client reply".
- **v0.3. The four read days** (in place of the insights due date of v0.2). When a piece is Posted, four dates are set from its posted date, the posting day being day 1: a fetch on day 3 and day 10, and the creator's readings due on day 7 and day 14 (13 calendar days after posting). The day numbers are settings. Reporting runs the fetches and holds the readings (reporting specification, sections 4 and 5). The campaign's report due date is the set number of working days after the latest day 14 of its pieces. Both are shown on the board; a piece whose creator reading is due within the "At risk" window and not yet in appears in the queue. A piece on a platform that reporting does not read (YouTube) gets no read days.
- The module 1 flag of a creator follows the creator's pieces: Late if any piece is Late, At risk if any is At risk.

## 10. How module 1 reads this module
| Module 1 step | Ticked when |
|---|---|
| 8 Sent to client | Every piece that needs client review has had its final sent to the client. Before that, the count |
| 9 Client approved | Every such piece has its final approved by the client. Before that, the count |
| 10 Content posted | Every piece is Posted |

A client revision does not lower the "sent" count.

## 11. The monthly spot-check (new)
On the first day of each month the system picks, at random across all campaigns, the set share (rounded up) of the pieces that were sent to a client or posted in the month before. The list is shown to the `kol_lead`, who marks each "Checked" with a note. The list, the marks and the date are kept.

## 12. Corrections
A `kol_lead` or an `admin` can set a piece to any stage and state by hand, with a reason, for mistakes and for pieces that were in progress when this module went live. The change is written to the history.

## 13. Who can do what
| Role | Sees | Can do |
|---|---|---|
| `kol_executive` | Campaigns where a member | All actions except those marked for a Senior, the lead or the client |
| `senior_kol_executive` | Campaigns where a member | The same, and "Check before client" |
| `kol_lead`, `admin` | All | All, except the client's own two actions |
| `kol_admin`, `kol_planner`, `strategy_lead`, `planning_lead`, `client_lead` | As in module 1 | View only |
| `finance_admin`, `digital_ops` (**v0.3**) | Nothing in this module | Nothing |
| `client` | Screen 2.3 only, for their brands | Approve; ask for revision |

## 14. What this module does not do
It sends no message and no email by itself. It does not check the content against the brief by itself: people tick the lines. It does not fetch results from the posted link (that is reporting).

## 15. Done-tests
Use the test campaign of module 1 after test M18: `@sample_creator_02` (Macro) has three pieces (Reel 1 of 1, Story 1 of 2, Story 2 of 2), and `@sample_creator_09` (Nano) is taken to the contract step so that it has one piece. "Executive" is a `kol_executive` member of the campaign; "Senior" a `senior_kol_executive` member; "Client" a `client` listed for the brand.

| # | Test | Passes when |
|---|---|---|
| C1 | Open the board of the test campaign | The three Macro pieces read "Storyline, waiting for creator", round 1, client review yes; the Nano piece reads client review no; all are due on the posting due date |
| C2 | On the Reel, "Add version" and paste a link | A storyline version, round 1, is listed; the piece reads "Storyline, in review"; it is in the Executive's queue as "Review storyline, round 1" |
| C3 | Try to approve Story 1, which has no version | The button is not offered |
| C4 | On the Reel, "Ask for revision" with an empty comment; then with a comment, answering No; then answering Yes | Empty is refused; No changes nothing; Yes records a revision from the team, round 2, "Waiting for creator"; the comment was on the clipboard |
| C5 | Changed. Add a second storyline version. With line 3 (claims) left unticked, try "Approve storyline". Then tick all seven Pass and approve, as Executive | Refused while a line is unticked; then the piece reads "Storyline, ready for client" and is in the Senior's queue as "Check before client". "Send to client" is not offered |
| C6 | Changed. As Executive, look for "Checked". As Senior, press it | Not offered to the Executive; after the Senior, "Send to client" is offered and the history shows who checked and when |
| C7 | On Story 1, "Skip this stage" with no reason, then with a reason. Try to skip Final on any piece | Refused without a reason; with one, the piece reads "Draft, waiting for creator"; skipping Final is not offered |
| C8 | Remove the client contact for the brand (as Admin), then press "Send to client" on the Reel | Refused with the line naming the brand |
| C9 | Changed. Restore the contact; "Send to client", answer Yes | An email opens addressed to the contact, naming the creator, the piece, the stage and the address of the client review screen; the piece reads "Storyline, with client" |
| C10 | New. Sign in as Client | Only the client review screen opens. The Reel is listed with its date sent and reply due date. Opening it shows the version and no rate, contact, internal comment, compliance note or team revision. The version opens without access to the shared drive |
| C11 | New. As Client, "Ask for revision" with no comment, then with one | Refused without; with one the piece reads "Client revision to pass on" and is in the Executive's queue |
| C12 | New. As Executive, "Pass the client's revision on", choosing Storyline, answer Yes | The piece reads "Storyline, waiting for creator", round 3; the client's comment was on the clipboard |
| C13 | New. Add a version, approve, check, send; as Client, "Approve" | The piece reads "Draft, waiting for creator", round 1; the history shows an approval from the client given in the system |
| C14 | Changed. Take the Reel through Draft and Final, the client approving each in the system | After the Final the piece reads "Approved: tell creator", approved by client; module 1 shows "Sent to client 1 of 3" from the moment the Final was sent, and not before |
| C15 | Changed. On Story 1 at Final, with the client: as Executive, "Record the client's reply" as a revision with no proof, then with one, returning the piece to Draft | Refused without the proof; with it the piece reads "Draft, waiting for creator" and the revision is marked as recorded for the client |
| C16 | New. On Story 2, mark line 2 (disclosure) Fail. As Executive try to approve. As Lead, "Approve with a failed line" with a reason only; then with a proof of the client's approval | Executive cannot; the Lead is refused without the proof and succeeds with it; reason and proof are in the history |
| C17 | New. On Story 2, mark line 7 (technical) Fail; as Lead approve with a reason only | Succeeds: this line does not need the client |
| C18 | **v0.3.** Press "Tell creator to post" on the Reel, answer Yes; then "Record posted" with no link; a link on another platform; the link of another piece; a valid link | "Asked to post" with today's date; the first three are refused; the fourth sets the piece to Posted with its four read days: fetches on day 3 and day 10, creator readings due on day 7 and day 14 (13 calendar days after the posted date) |
| C19 | Changed. Take the Nano piece to an approved Final | Storyline and Draft went to the next stage without a client step; at Final it reads "Ready for Lead approval"; it is in the Lead's queue and not in the Executive's |
| C20 | As Executive, try "Approve without client". As Lead, press it | Executive is not offered it; after the Lead the piece reads "Approved: tell creator", approved by lead |
| C21 | New. As Executive, set "no client review" on Story 2 with no screenshot, then with one | Refused without; with it the piece shows client review "no" and appears in the Lead's list of such pieces |
| C22 | New. In a campaign with 12 Nano pieces, look at the board before any is chosen; then choose two | "Nano sample: 0 chosen of 2 wanted"; after choosing, the two read client review yes |
| C23 | Bring two checked pieces to Ready for client; tick both on the board; "Send selected to client" | One email lists both; both read "With client" |
| C24 | Post every Macro piece of `@sample_creator_02` | Module 1 shows steps 8, 9 and 10 ticked and the flag Done. Steps 8 and 9 counted only pieces that needed client review |
| C25 | Set a piece's due date to yesterday; to the next working day; to ten working days ahead | Late; At risk; On track. The creator's flag in module 1 follows |
| C26 | Changed. Put a piece With client and move the clock forward 5 working days. Then set the client's reply time to 4 and repeat on another piece | The first piece's due date is 3 working days later and the page says so; the second moves 1 |
| C27 | New. Ask for a revision twice in one stage | From the third round the piece is marked "Third round"; an extra cost and a proof can be saved on it |
| C28 | As Lead, correct the posted link of the Reel with a reason; as Executive, try the same | Lead succeeds and the old link is in the history; Executive is not offered it |
| C29 | As Lead, set a piece from Draft to "With client" by hand with a reason | The stage changes and the history records who, when and why |
| C30 | As `kol_planner`, open the board and a piece page. As `finance_admin`, try the board's address | Planner sees everything and can change nothing; finance is refused |
| C31 | Give `@sample_creator_09` the way out "Dropped" | Its pieces are greyed, carry no flag and leave the queue |
| C32 | New. With 30 pieces sent to clients in November, open the Lead's queue on 1 December | A spot-check list of 3 pieces; marking one "Checked" with a note keeps the user and the date |
| C33 | New. As Client of one brand, try the address of a piece of another client's brand, and the address of the content board | Both refused |
| C34 | Read the activation's `step_log` in the module 1 creator panel for `@sample_creator_02` | Every action on this creator's pieces is there with user and time, the client's included |
| C35 | Open the board of a campaign with 200 creators and 400 pieces | It opens in under 3 seconds on the hosted version |
| C36 | **v0.3.** For a campaign with KOL plan code `KC-2701-014`, paste the list `KC-2701-014-C001` to `KC-2701-014-C003` against its first three pieces; then type `KC-2701-099-C004` on the fourth, and `KC-2701-014-C001` on the fifth. Record the first as posted with a valid link, mark it "Boosted" with a boost code (reporting), and export the board | The three codes land on the three pieces in board order; the fourth is refused (another KOL plan code) and the fifth (already used); the export carries, for the first piece, its content code, the creative link, the posted link and the boost code, and for an unboosted piece the same without a boost code |

## 16. Assumptions to confirm
| # | Assumption | Who confirms |
|---|---|---|
| D1 | Where client review is needed, the client is asked at all three stages; a stage skipped by the team is skipped for the client too | KOL Operations Lead |
| D2 | The three lines that also need the client when they fail: disclosure, claims, sensitive content | Admin |
| D3 | The client sees the creator's handle and platform on the review screen | Admin |
| D4 | Files are saved under the brand's folder on the shared drive, one folder per campaign and creator | Admin |
| D5 | The wording of the three prepared messages (revision, client revision, please post), in Bahasa Indonesia and in English, comes from the KOL Operations Lead; until then a plain default is used | KOL Operations Lead |
| D6 | **v0.3.** "Campaign links", which the admin asked KOL operations to be able to download, are the posted links of the campaign's pieces | Admin |

## 17. Open points (the admin rules)
- Q1: how a client reviewer signs in, and how they open a version without access to the shared drive (the data team proposes both).
- Q2: who adds and removes client reviewers, and which brands each one covers. Until ruled: the admin.
