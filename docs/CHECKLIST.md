# KOL Reporting build checklist: where it lives

The live checklist is the Claude Sheet **"KOL Reporting build checklist"**:
https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (Abhishek's ruling, 17 December 2026: it is the only live
checklist). Every builder can edit it.

- Your Claude reads and writes it with the Claude Docs tools (slug `1f40f01a-bbfe-4356-9ce7-421284a4696e`).
- Tab **Checklist**: every task, who, by when, what it involves, what to do, what it starts after, its guide steps,
  status, proof, and the knock-on check.
- Tab **Guide**: the steps behind each task. Ask your Claude: "give me the steps for step 2b-3".
- Tab **Change log**: every change to the plan, and what waits for Abhishek.
- When you finish a task, tell your Claude "close <step>": the close-step skill in `.claude/skills/close-step/`
  sets it Done, checks the tasks that follow and logs any change.

The text version of the checklist that used to be here was version 0.4 of 17 December 2026; it is kept in this
file's git history and in `context/build/reporting-build/checklist.csv`, as a record only.
