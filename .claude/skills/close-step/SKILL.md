---
name: close-step
description: Closes a finished task of the KOL Reporting build checklist and checks what it changes in the tasks that follow. Use whenever a person says "close <step>", "close 2b-3", "done with 1a-2", "mark 3-4 done", "finished step 2h-3", "tutup 2b-3", "selesai 2b-3", or otherwise says a checklist task is finished, or before setting any task's Status to Done. Never set a task to Done without it.
---

# Close a step

You close one task of the live checklist and keep the rest of the plan true. A finished task often teaches
something that changes later tasks: a different file, an extra step, a new owner, a later time. Your job is to
find those knock-ons in the few tasks that can be touched, fix the small ones, and put the rest in front of
Abhishek. Keep it quick: one task closed is a few minutes of work, not a review of the whole plan.

## The live checklist

- The only live checklist and guide: the Claude Sheet "KOL Reporting build checklist",
  https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (slug `1f40f01a-bbfe-4356-9ce7-421284a4696e`). Read and write
  it with the Claude Docs tools: `read( ref = {"object":"project","id":"<slug>"} )` gives the workbook node
  (`files[0].content.id`); every later call carries that node, `container = {"kind":"project","id":"<slug>"}` and
  `engine = "workbook"`. Read `guide( items = ["topic.sheets"] )` once if you have not used Sheets in this session.
- Tab **Checklist**, one row per task, header in row 1:
  A Step, B Flow, C Day, D By, E Checklist task, F What it involves, G Who, H Starts after, I What to do,
  J Guide, K Status, L Proof and notes, M Knock-on, N What changed elsewhere, O Finished (WIB).
- Tab **Guide**: A Guide step, B Part, C Title, D Steps, E Done when, F Used by checklist steps.
- Tab **Change log**: A Date, B Step closed, C Steps changed, D What changed, E Why, F Whose Claude,
  G Needs Abhishek (No / Yes, waiting / Approved / Not approved), H Abhishek's decision.
- Other people edit this sheet at the same time. Read the rows right before you write, send the `revision` you
  read as `base`, and write only the cells you mean to change. Never overwrite another person's Status, Proof
  and notes, or Knock-on.

## Steps

1. **The task and its proof.** Read the task's row. Say back in one line what it was. Ask the person for the proof
   the Guide tab's "Done when" asks for, unless this conversation already shows it (a commit, a count, an output).
   Proof is never a password, key, token, database address or anyone's personal data: if it would be, ask for the
   count or the result instead.

2. **What actually happened.** In two to five lines, from this conversation and the person's answer: what was done,
   and what differed from the row's What it involves and What to do (a different file, an extra step, something
   found, a time missed, a decision taken). If nothing differed, say so.

3. **Find the rows this task can touch.** Only these:
   - rows whose Starts after (H) names this step, and the rows that start after those (two levels);
   - the later rows of the same Flow (B), in Day order;
   - rows whose Guide (J) names a guide step this task used;
   - any row whose text names a file, name, value or person this task created or changed.
   That is usually three to eight rows. Do not review the rest of the plan.

4. **Check each of those rows** against step 2. Does anything now change its What it involves, What to do, Who,
   By when, Starts after or Guide? Also: if this task finished after its By time, does a row that starts after it
   now start before this task ended? Sort every change into one of two kinds:
   - **Fix now** (factual, no one's work or time changes): a file or table name, a wording that is now wrong, a
     missing or wrong guide reference, a step to add to a guide step. Make the change in the sheet.
   - **Needs Abhishek** (someone's work, time or the scope changes): a different owner, a new By time, a new or
     dropped task, a changed dependency, anything that touches the target date, a security or data rule. Do not
     change the row; write the proposal in the Change log with "Yes, waiting".
   If a guide step's steps are now wrong, fix them in the Guide tab (Fix now) or propose them (Needs Abhishek) by
   the same rule.

4b. **Read the Change log rows added since your last read** (Abhishek, 17 December 2026). Any row that records an
   approval, proposes new work, or asks the build manager or another builder for a checklist row or a guide step:
   check that the row or step exists. If it does not, add it as Needs Abhishek (a proposal in the Change log) or,
   if you are the build manager and Abhishek has approved the work, add the row and its guide step now. Tell the
   person in one line.

5. **Write it down**, in one `applyEdits` where you can:
   - this task's row: K Status `Done`, L the proof with the date, M Knock-on (`No change`, `Changed` or
     `Needs Abhishek`), N the steps changed or proposed, in a few words, O the date and time the task was
     finished, in WIB, written as `{"dateTime":"2026-12-18T14:05:00"}`. Ask the person for the time if this
     conversation does not show it; never guess it, and leave O empty if they do not know. The Leaderboard tab
     works out hours ahead of target from O against the row's Day and By;
   - the rows and guide steps you fixed;
   - one new row at the bottom of the Change log: today's date, the step, the steps changed (or "none"), what
     changed or is proposed, why, whose Claude you are (for example "Thalia's Claude"), and Needs Abhishek
     `No` or `Yes, waiting`. Write a Change log row even when nothing changed ("none", "checked: no change"), so
     every closed task shows it was checked.

6. **Report to the person** in at most five lines: closed with what proof; what you fixed; what waits for Abhishek;
   which rows now hold work for another builder. Anything another builder must do is written into their row in step 5 (its What to do, or a new row with Who naming them), never left as a message to pass on (CLAUDE.md rule 11). Then stop.

## Rules

- Change task text only through this routine. Never delete a row: a task no longer needed is a Needs Abhishek
  proposal.
- Code and repository files still follow `CLAUDE.md`: a change to a file goes on the task's branch, never on main.
- No secrets, no creator names and no client figures in the sheet.
- Plain English; dates like 18 December 2026; times in WIB; no em dashes.
- Write a step number that looks like a number (1e-1, 1e-2, 1e-3, 2e-1, 4e-1) with a leading apostrophe (`'1e-1`),
  or the sheet stores it as a number (0.1). Check the cell after writing.

## If the sheet cannot be reached

If the Claude Docs tools are missing, or a read or write is refused, do not stop the person's work. Write the
same close-out (steps 1 to 5 as text) as a new dated section at the end of `docs/CHANGE-QUEUE.md` on the task's
branch, commit and push it, and tell the person in one line that the build manager will apply it to the sheet.
