**Retired 17 December 2026 (Abhishek's ruling): the only live checklist is the Claude Sheet
https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f, master of the checklist and the guide. The scripts and the v0.4 workbook below are kept
as the record and refuse to run without --force. The Google Sheets v0.1 to v0.4 are in the task folder's Archive and are not maintained.
Tasks change through the close-step skill in kol-report (`.claude/skills/close-step/`) and the sheet's Change log tab.**

# Reporting build: checklist source

- `build_checklist.py`: the single source of the build checklist. It writes `docs/CHECKLIST.md` in
  `Netlink-IT-Team/kol-report` and `checklist.csv` here. Edit the rows there, never the outputs.
- The guidebook (`docs/GUIDE.md`), the README and the session rules (`CLAUDE.md`, draft 0.1) live in kol-report,
  because the builders have no access to this repository.
- `build_xlsx.py`: builds the formatted workbook from the same rows and `docs/GUIDE.md`; the .xlsx here is its output.
- Review copy: Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (private).
- Final copy: Google Sheet "KOL Reporting build checklist v0.4 - 2026-12-17" in the operator's task folder,
  https://docs.google.com/spreadsheets/d/1Qt4ZNt9Ytwgg23uf6WuzoSS1QCi_qBXqdGS6YquTgx0/edit (not shared). v0.1 to v0.3 are in that folder's Archive.
- Once people work in the Google Sheet, their Status and Proof cells are the record: a new version is built as a new file, never over theirs.
- `sync_to_kol_report.sh`: copies the KOL build pack into kol-report `context/` (with `CONTEXT-README.md` as its README) and the
  whiteboard as text into `docs/design/`. Run it after every change to a file it copies, then commit kol-report.
