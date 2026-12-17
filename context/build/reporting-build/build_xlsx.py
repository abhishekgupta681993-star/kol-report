"""Builds the formatted KOL Reporting build checklist workbook (.xlsx) from build_checklist.ROWS and GUIDE.md.

The same file is imported into the Claude Sheet (review copy) and converted into the Google Sheet (final copy).
Run: python3 build_xlsx.py [path to kol-report]
"""
import sys as _sys
if "--force" not in _sys.argv:  # RETIRED 17 December 2026: the Claude Sheet is the master of the checklist and guide
    _sys.exit("Retired: the live checklist is the Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f. "
              "This file is the record of v0.4; running it would overwrite docs/CHECKLIST.md. Use --force only to rebuild the record.")
_sys.argv = [a for a in _sys.argv if a != "--force"]

import os, re, sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_checklist as bc  # writes CHECKLIST.md and the CSV too

KOL = sys.argv[1] if len(sys.argv) > 1 else "/home/user/kol-report"
VERSION = "0.4"
OUT = os.path.join(HERE, f"KOL Reporting build checklist v{VERSION} - 2026-12-17.xlsx")

WAITING = {"1d-2": "Campaign and its people to be decided", "1d-3": "Folder to be decided",
           "1g-1": "Username coming from Abhishek", "1g-6": "Needs the campaign folder (1d-3)",
           "2e-2": "Needs the campaign folder (1d-3)", "4c-1": "Client lead to be named",
           "4d-2": "First campaign to be decided"}
STATUSES = [("Not started", "EEF0F3", "4A5568"), ("In progress", "DCE9FB", "1E4E8C"), ("Done", "D9F2E3", "1E6B3A"),
            ("Waiting", "FCEFD2", "8A5A00"), ("Blocked", "F9DADA", "9B1C1C")]
DAY_FILL = {"Thu": "FFFFFF", "Fri": "F7F9FC", "Mon": "FFFFFF", "Tue": "F7F9FC"}
FLOW_FILL = {"Set-up": "EEF0F3", "Database": "E3EEFD", "Server, domain and deploys": "E6F4EA", "Google set-up": "FDF3E1",
             "Paid data": "F3E8FB", "Data jobs": "E0F5F3", "Dashboard": "FCE8EF", "Real-post test": "FFF6D6",
             "Thalia's access": "EDEBFB", "Campaign and LinkTrace": "F1F5E1", "JOIN: test copy": "D5DAE3",
             "JOIN: live and go-live": "C9D1DE"}
STAGE_DAY = {"0": "Thu", "1": "Thu", "2": "Fri", "3": "Fri", "4": "Mon", "5": "Mon", "6": "Tue", "7": "Tue"}
DAYS = [("Thu", "Thursday 17 Dec"), ("Fri", "Friday 18 Dec"), ("Mon", "Monday 21 Dec"), ("Tue", "Tuesday 22 Dec")]
# Checklist columns (letters used by the formulas on Start here)
C_STEP, C_WHO, C_STATUS = "A", "G", "K"


def due_day(row):
    d = split_when(row[5])[0][:3]
    return d if d in dict(DAYS) else STAGE_DAY[row[0][0]]


def compress(steps):
    out, i = [], 0
    while i < len(steps):
        pkg = steps[i].rsplit("-", 1)[0]; j = i
        while j + 1 < len(steps) and steps[j + 1].rsplit("-", 1)[0] == pkg:
            j += 1
        out.append(steps[i] if i == j else f"{steps[i]} to {steps[j]}"); i = j + 1
    return "\n".join(out)

INK = "1B2333"; HEAD = "23314D"; MUTED = "5B6577"; LINE = "D5DAE3"
thin = Side(style="thin", color=LINE)
B_ALL = Border(left=thin, right=thin, top=thin, bottom=thin)
F_HEAD = Font(name="Arial", bold=True, color="FFFFFF", size=10)
F_BODY = Font(name="Arial", color=INK, size=10)
F_BOLD = Font(name="Arial", color=INK, size=10, bold=True)
F_MUTED = Font(name="Arial", color=MUTED, size=9)
F_TITLE = Font(name="Arial", color=INK, size=16, bold=True)
F_SUB = Font(name="Arial", color=INK, size=12, bold=True)
WRAP = Alignment(wrap_text=True, vertical="top")
TOP = Alignment(vertical="top")
fill = lambda h: PatternFill("solid", start_color=h, end_color=h)


def split_when(s):
    s = s.replace(" (done)", "")
    m = re.match(r"^(\w{3} \d+ Dec), (.+)$", s)
    return (m.group(1), m.group(2)) if m else (s, "")


def header(ws, row, cols):
    for i, (name, width) in enumerate(cols, 1):
        c = ws.cell(row=row, column=i, value=name)
        c.font, c.fill, c.alignment, c.border = F_HEAD, fill(HEAD), Alignment(wrap_text=True, vertical="center"), B_ALL
        ws.column_dimensions[c.column_letter].width = width
    ws.row_dimensions[row].height = 30


def status_rules(ws, rng, col):
    for label, bg, fg in STATUSES:
        ws.conditional_formatting.add(rng, FormulaRule(formula=[f'${col}{rng.split(":")[0][1:]}="{label}"'],
                                      fill=fill(bg), font=Font(name="Arial", bold=True, color=fg)))


# ------------------------------------------------------------------ guide steps
guide = open(os.path.join(KOL, "docs", "GUIDE.md")).read()
parts = {}
steps = []
cur_part = None
for block in re.split(r"\n(?=## Part |\*\*[A-N]\d+\.)", guide):
    m = re.match(r"## Part ([A-N])\. (.+)", block)
    if m:
        cur_part = m.group(1); parts[cur_part] = m.group(2).strip(); continue
    m = re.match(r"\*\*([A-N]\d+)\.\s*([^*]*?)\*\*\s*(.*)", block, re.S)
    if not m:
        continue
    code, title, body = m.group(1), m.group(2).strip().rstrip("."), m.group(3)
    body = body.split("\n---")[0].split("\n## ")[0]
    # tables to lines
    lines = []
    for ln in body.strip().split("\n"):
        if re.match(r"^\|[-| ]+\|$", ln.strip()):
            continue
        if ln.strip().startswith("|"):
            cells = [c.strip() for c in ln.strip().strip("|").split("|")]
            lines.append(" | ".join(cells)); continue
        lines.append(ln)
    text = "\n".join(lines)
    text = re.sub(r"(?<!\n)\n(?!\d+\. |- |\n|\w+ \| )", " ", text)  # join wrapped lines
    text = text.replace("**", "").replace("`", "")
    text = re.sub(r" {2,}", " ", text).strip()
    done = ""
    dm = re.search(r"(Done when .*?)$", text, re.S)
    if dm:
        done = dm.group(1).strip(); text = text[:dm.start()].strip()
    if not title:
        first = re.split(r"[.:;(]", text)[0]
        title = " ".join(first.split()[:7])
    steps.append((code, parts.get(code[0], ""), title, text, done))
codes = [s[0] for s in steps]

# which checklist steps use each guide step
used = {c: [] for c in codes}
for r in bc.ROWS:
    g = r[7]
    refs = set()
    for a, x, y in re.findall(r"([A-N])(\d+)\s+to\s+[A-N](\d+)", g):
        refs |= {f"{a}{i}" for i in range(int(x), int(y) + 1)}
    refs |= set(re.findall(r"\b([A-N]\d+)\b", g))
    for c in refs:
        used.setdefault(c, []).append(r[0])

# ------------------------------------------------------------------ workbook
wb = Workbook()

# ---- Start here
ws = wb.active; ws.title = "Start here"
ws.sheet_view.showGridLines = False
ws.column_dimensions["A"].width = 3
for col, w in zip("BCDEFGH", (26, 24, 20, 20, 20, 20, 16)):
    ws.column_dimensions[col].width = w
ws["B2"] = "KOL Reporting build checklist"; ws["B2"].font = F_TITLE
ws["B3"] = f"Version {VERSION}, 17 December 2026. Target: live on Tuesday 22 December 2026. Every time is a target until its owner confirms it."
ws["B3"].font = F_MUTED
r = 5
ws.cell(row=r, column=2, value="Progress").font = F_SUB; r += 1
for i, (label, bg, fg) in enumerate(STATUSES):
    c = ws.cell(row=r, column=2 + i, value=label); c.font = Font(name="Arial", bold=True, color=fg, size=10); c.fill = fill(bg); c.alignment = Alignment(horizontal="center"); c.border = B_ALL
    v = ws.cell(row=r + 1, column=2 + i, value=f'=COUNTIF(Checklist!${C_STATUS}:${C_STATUS},"{label}")'); v.font = Font(name="Arial", bold=True, size=18, color=fg); v.alignment = Alignment(horizontal="center"); v.border = B_ALL
ws.cell(row=r, column=7, value="Thalia's access (steps 1g)").font = F_BOLD
ws.cell(row=r + 1, column=7, value=f'=COUNTIFS(Checklist!${C_STEP}:${C_STEP},"1g-*",Checklist!${C_STATUS}:${C_STATUS},"Done")&" of "&COUNTIF(Checklist!${C_STEP}:${C_STEP},"1g-*")&" done"').font = Font(name="Arial", bold=True, size=14, color=INK)
ws.row_dimensions[r + 1].height = 30
r += 3
ws.cell(row=r, column=2, value="How to use it").font = F_SUB; r += 1
howto = [
    "1. Checklist tab: one row per task. Filter the Who column for your own tasks, the Flow column for one line of work, or the Day column for today.",
    "2. Before a task, check its Starts after column: those steps must be Done first.",
    "3. For the steps of a task, open a Claude session on the repository Netlink-IT-Team/kol-report and ask: \"Give me the steps for step 2b-3\". Or read the Guide tab under the letters in the Guide column.",
    "4. When a task is finished, set Status to Done and put the proof the guide asks for in Proof and notes (never a password, key or address with a password).",
    "5. Waiting means the task needs a decision or a name first; Blocked means something went wrong: say what in Proof and notes.",
    "6. Who names the person and whose Claude does the task (four builders, four Claudes). In What to do, Claude means that Claude.",
]
for h in howto:
    c = ws.cell(row=r, column=2, value=h); c.font = F_BODY; c.alignment = WRAP
    ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=8); ws.row_dimensions[r].height = 30; r += 1
r += 1
ws.cell(row=r, column=2, value="The flows, side by side").font = F_SUB; r += 1
c = ws.cell(row=r, column=2, value="Read the step number as day, then package, then order: 2b-3 is Friday (stage 2), package b, task 3. "
            "Packages run in parallel, so each day holds several flows at once; a flow keeps its name across days even when its letter changes. "
            "Each row below is one flow; each cell holds its steps due that day. The flows join in the grey rows: the test copy, then the live copy.")
c.font = F_BODY; c.alignment = WRAP
ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=8); ws.row_dimensions[r].height = 44; r += 1
for i, h in enumerate(["Flow", "Owner"] + [d[1] for d in DAYS] + ["Tasks"]):
    c = ws.cell(row=r, column=2 + i, value=h); c.font = F_HEAD; c.fill = fill(HEAD); c.border = B_ALL; c.alignment = Alignment(wrap_text=True, vertical="center")
ws.row_dimensions[r].height = 22; r += 1
for name, owner, _ in bc.FLOWS:
    rows_f = [x for x in bc.ROWS if bc.FLOW[x[0]] == name]
    cells = [name, owner] + [compress([x[0] for x in rows_f if due_day(x) == d]) for d, _ in DAYS] + [len(rows_f)]
    for i, v in enumerate(cells):
        c = ws.cell(row=r, column=2 + i, value=v if v != "" else None)
        c.font = F_BOLD if i == 0 or name.startswith("JOIN") else F_BODY
        c.alignment = WRAP; c.border = B_ALL
        if i == 0 or (2 <= i <= 5 and v) or name.startswith("JOIN"):
            c.fill = fill(FLOW_FILL[name])
    ws.row_dimensions[r].height = max(30, 14 * max(str(v).count("\n") + 1 for v in cells) + 8)
    r += 1
r += 1
ws.cell(row=r, column=2, value="The team").font = F_SUB; r += 1
team_hdr = r
for i, h in enumerate(["Who", "Field", "", "", "", "Tasks owned", "With their Claude"]):
    if h:
        c = ws.cell(row=r, column=2 + i, value=h); c.font = F_HEAD; c.fill = fill(HEAD); c.border = B_ALL
ws.merge_cells(start_row=r, start_column=3, end_row=r, end_column=6)
r += 1
team = [("Abhishek", "Approvals and every merge into main; Google Workspace admin; access for Thalia; the dashboard screens, with Abhishek's Claude. Abhishek's Claude is also the build manager: specifications, database scripts, checks and known totals", "Abhishek"),
        ("Thalia", "The data jobs, with Thalia's Claude (sheet reader, Apify fetcher, paid copier, merge); the figure check against the sheet", "Thalia"),
        ("Asfa", "Supabase and the settings files; Asfa's Claude can give the steps of any task", "Asfa"),
        ("Ian", "The VPS, DNS, Nginx, timers and deploys; the paid-data loader; Ian's Claude reads the logs and checks", "Ian"),
        ("Kristian", "Digital ops lead: ad names in the ad accounts", "Kristian")]
for who, field, key in team:
    ws.cell(row=r, column=2, value=who).font = F_BOLD
    c = ws.cell(row=r, column=3, value=field); c.font = F_BODY; c.alignment = WRAP
    ws.merge_cells(start_row=r, start_column=3, end_row=r, end_column=6)
    own = f'=COUNTIF(Checklist!${C_WHO}:${C_WHO},"*{key}*")' + (f'-COUNTIF(Checklist!${C_WHO}:${C_WHO},"*Kristian*")' if key == "Ian" else "")
    n = ws.cell(row=r, column=7, value=own); n.font = F_BOLD
    m = ws.cell(row=r, column=8, value=f'=COUNTIF(Checklist!${C_WHO}:${C_WHO},"*{key}\'s Claude*")' if key != "Kristian" else "-"); m.font = F_BOLD
    for col in range(2, 9):
        ws.cell(row=r, column=col).border = B_ALL
        ws.cell(row=r, column=col).alignment = WRAP if col == 3 else TOP
    ws.row_dimensions[r].height = 44 if len(field) > 110 else 30; r += 1
r += 1
ws.cell(row=r, column=2, value="Decisions still open").font = F_SUB; r += 1
for d in ["The first campaign, its client lead, KOL Executive and planning lead, and its folder: needed by Monday 21 December 2026 (steps 1d-2, 1d-3). Without them, Tuesday opens on the test campaign only.",
          "Thalia's GitHub username (step 1g-1).",
          "The hour of the morning read, once Ian answers which time zone cuts an ad account's day (step 1b-2, decision D10)."]:
    c = ws.cell(row=r, column=2, value="- " + d); c.font = F_BODY; c.alignment = WRAP
    ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=8); ws.row_dimensions[r].height = 30; r += 1
r += 1
ws.cell(row=r, column=2, value="If time runs short, go-live (step 7-1) opens the site without, in this order: the download in the Report tab's layout (a plain table goes first), the weekly check, brand sign-in (decision D8).").font = F_MUTED
ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=8); ws.cell(row=r, column=2).alignment = WRAP; ws.row_dimensions[r].height = 30

# ---- Checklist
ck = wb.create_sheet("Checklist")
cols = [("Step", 8), ("Flow", 17), ("Day", 11), ("By", 9), ("Checklist task", 34), ("What it involves", 46), ("Who", 24),
        ("Starts after", 14), ("What to do", 40), ("Guide", 11), ("Status", 13), ("Proof and notes", 36)]
header(ck, 1, cols)
for i, row in enumerate(bc.ROWS, 2):
    step, task, involves, todo, who, when, after, gref = row
    day, time = split_when(when)
    if "(done)" in when:
        status = "Done"
    elif step in WAITING:
        status = "Waiting"
    else:
        status = "Not started"
    note = WAITING.get(step, "")
    flow = bc.FLOW[step]
    vals = [step, flow, day, time, task, involves, who, after, todo, gref, status, note]
    band = fill(DAY_FILL.get(day[:3], "FFFFFF"))
    for j, v in enumerate(vals, 1):
        c = ck.cell(row=i, column=j, value=v)
        c.font = F_BOLD if j in (1, 4) else F_BODY
        c.alignment = WRAP
        c.border = B_ALL
        c.fill = fill(FLOW_FILL[flow]) if j == 2 else band
    lines = max(len(involves) // 52 + 1, len(todo) // 45 + 1, len(task) // 38 + 1, len(who) // 24 + 1)
    ck.row_dimensions[i].height = max(30, 14 * lines + 6)
last = len(bc.ROWS) + 1
dv = DataValidation(type="list", formula1='"' + ",".join(s[0] for s in STATUSES) + '"', allow_blank=False)
dv.error = "Choose a status from the list"; dv.errorTitle = "Status"
ck.add_data_validation(dv); dv.add(f"{C_STATUS}2:{C_STATUS}{last + 50}")
status_rules(ck, f"{C_STATUS}2:{C_STATUS}{last + 50}", C_STATUS)
ck.freeze_panes = "F2"
ck.auto_filter.ref = f"A1:L{last}"

# ---- Guide
gd = wb.create_sheet("Guide")
gcols = [("Guide step", 9), ("Part", 30), ("Title", 26), ("Steps", 80), ("Done when", 36), ("Used by checklist steps", 18)]
header(gd, 1, gcols)
for i, (code, part, title, text, done) in enumerate(steps, 2):
    vals = [code, f"{code[0]}. {part}", title, text, done, ", ".join(used.get(code, []))]
    for j, v in enumerate(vals, 1):
        c = gd.cell(row=i, column=j, value=v)
        c.font = F_BOLD if j in (1, 3) else F_BODY
        c.alignment = WRAP; c.border = B_ALL
        c.fill = fill("FFFFFF" if ord(code[0]) % 2 else "F7F9FC")
    gd.row_dimensions[i].height = max(30, 14 * (len(text) // 90 + 1 + text.count("\n")) + 6)
gd.freeze_panes = "D2"
gd.auto_filter.ref = f"A1:F{len(steps) + 1}"

# ---- About
ab = wb.create_sheet("About")
ab.column_dimensions["A"].width = 3; ab.column_dimensions["B"].width = 110; ab.sheet_view.showGridLines = False
about = [("About this workbook", F_SUB),
         ("Source: the build manager's file build_checklist.py, and docs/GUIDE.md in Netlink-IT-Team/kol-report. Changes to tasks go through the build manager; owners only change Status and Proof and notes.", F_BODY),
         ("Design behind it: the approved whiteboard \"KOL reporting system: data flow and design v0.3\" and the demo dashboard v0.1 (both approved 17 December 2026).", F_BODY),
         ("Rules: no password, key, token or database address with a password in this workbook, on the board or in chat. No client, brand or creator figures. Times are WIB.", F_BODY),
         ("Saturday 19 and Sunday 20 December are kept free as a buffer (assumption: the team does not work at weekends); the test copy runs on its own those mornings.", F_BODY)]
for k, (t, f) in enumerate(about, 2):
    c = ab.cell(row=k, column=2, value=t); c.font = f; c.alignment = WRAP
    ab.row_dimensions[k].height = 30

for w in wb.worksheets:
    w.sheet_properties.tabColor = {"Start here": "23314D", "Checklist": "2F6FDB", "Guide": "1E8A5A", "About": "9AA3B2"}[w.title]
wb.save(OUT)
print("saved", OUT, "|", len(bc.ROWS), "tasks |", len(steps), "guide steps | waiting", len(WAITING))
missing = [c for c, u in used.items() if c not in codes]
print("guide refs missing:", missing)
