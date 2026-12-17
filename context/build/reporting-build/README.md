# Reporting build: checklist source

- `build_checklist.py`: the single source of the build checklist. It writes `docs/CHECKLIST.md` in
  `Netlink-IT-Team/kol-report` and `checklist.csv` here. Edit the rows there, never the outputs.
- The guidebook (`docs/GUIDE.md`), the README and the session rules (`CLAUDE.md`, draft 0.1) live in kol-report,
  because the builders have no access to this repository.
- `build_xlsx.py`: builds the formatted workbook from the same rows and `docs/GUIDE.md`; the .xlsx here is its output.
- Review copy: Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (private).
- Final copy: Google Sheet "KOL Reporting build checklist v0.3 - 2026-12-17" in the operator's task folder,
  https://docs.google.com/spreadsheets/d/15zL0rBmKBcauXSFuiYoXP5cIvxIpwkDNfIpmNUIkVJE/edit (not shared). v0.1 and v0.2 are in that folder's Archive.
- Once people work in the Google Sheet, their Status and Proof cells are the record: a new version is built as a new file, never over theirs.
