# KOL Reporting build guide: where it lives

The guide is the **Guide** tab of the live checklist, the Claude Sheet "KOL Reporting build checklist":
https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (slug `1f40f01a-bbfe-4356-9ce7-421284a4696e`), master since
17 December 2026. Each row is one guide step (A1 to O4): its part, title, steps, what "done" looks like, and the
checklist tasks that use it.

## How to use it (for Claude)

When someone asks "give me the steps for step <n>":
1. Read the Checklist tab row of step <n>: its task, What to do, Who, Starts after and Guide columns.
2. Read the Guide tab rows named in its Guide column (a range such as "G1 to G4" means every step in it).
3. Answer with: what the task is for, what must be Done first (Starts after, with each one's status), the steps
   in order, filled in for this task, and what proof to give when it is done (the guide's "Done when").
4. Never ask for, repeat or store a password, key or token; values go straight into the settings file on the VPS.
5. If the guide step and the task disagree, or a step no longer fits, say so: when the task is closed, the
   close-step skill fixes or proposes the change.

The text version that used to be here was version 0.4 of 17 December 2026; it is kept in this file's git history.
