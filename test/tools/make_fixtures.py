"""Builds test/fixtures/ and test/KNOWN-TOTALS.md for KOL Reporting (step 1e-2).

Run from the repository root:  python3 test/tools/make_fixtures.py
Everything here is invented (Demo data): the client, brand, creators, codes, links and figures.
The reference model at the bottom follows docs/SPEC-DATA-JOBS.md version 0.9. A build matches the known totals;
a figure that does not match is never fixed by changing this file without the build manager.
"""
import json, os, copy
from datetime import date, datetime, timedelta, timezone

import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIX = os.path.join(ROOT, "test", "fixtures")
TEMPLATE = os.path.join(ROOT, "context", "workbook-template",
                        "Template - Social system campaign workbook - v0.7 - blank.xlsx")
TEMPLATE_08 = os.path.join(ROOT, "context", "workbook-template",
                           "Template - Social system campaign workbook - v0.8 - blank.xlsx")
WIB = timezone(timedelta(hours=7))


def serial(d):
    return (d - date(1899, 12, 30)).days


def d(day):  # a day in January 2027
    return date(2027, 1, day)


def wib(day, hh, mm=0, month=1):
    return datetime(2027, month, day, hh, mm, tzinfo=WIB)


def iso(dt):
    return dt.isoformat()


def utc_z(dt):
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def col_index(letters):
    n = 0
    for ch in letters:
        n = n * 26 + (ord(ch) - 64)
    return n - 1


def write(path, obj):
    full = os.path.join(FIX, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w") as f:
        json.dump(obj, f, indent=1, ensure_ascii=False)
        f.write("\n")


# ---------------------------------------------------------------------------------------------------------------
# 1. The template's labels (check S2 and S3)
# ---------------------------------------------------------------------------------------------------------------
def row_values(ws, row, first, last):
    return [ws.cell(row=row, column=c).value if ws.cell(row=row, column=c).value is not None else ""
            for c in range(col_index(first) + 1, col_index(last) + 2)]


def letters_of(i):
    n, out = i + 1, ""
    while n:
        n, r = divmod(n - 1, 26)
        out = chr(65 + r) + out
    return out


def read_template(path, social_last):
    """The labels of one blank template (checks S2 and S3)."""
    wb_ = openpyxl.load_workbook(path)
    t = dict(
        campaign_col_a=[wb_["Campaign"].cell(row=r, column=1).value or "" for r in range(1, 81)],
        linktrace_col_a=[wb_["LinkTrace"].cell(row=r, column=1).value or "" for r in range(1, 11)],
        linktrace_row_13=row_values(wb_["LinkTrace"], 13, "A", "M"),
        social_hdr=row_values(wb_["Social plan"], 23, "A", social_last),
        grid_hdr=row_values(wb_["KOL grid"], 22, "A", "BW"),
        pieces_hdr=row_values(wb_["Pieces"], 4, "A", "AQ"),
        flow_a1=wb_["Flow"]["A1"].value,
    )
    t["headers"] = {
        "source": os.path.basename(path),
        "required_tabs": ["Flow", "Campaign", "Social plan", "Discovery", "KOL grid", "Pieces", "Quality check",
                          "Digital ops", "Report", "Brands", "Lists"],
        "allowed_extra_tabs": ["LinkTrace", "Buzzers"],
        "campaign_column_a": {f"A{r}": t["campaign_col_a"][r - 1] for r in (6, 14, 22, 23, 24, 25, 40, 42, 48, 54)},
        "social_plan_row_23": {letters_of(i): v for i, v in enumerate(t["social_hdr"]) if v},
        "kol_grid_row_22": {letters_of(i): v for i, v in enumerate(t["grid_hdr"]) if v},
        "pieces_row_4": {letters_of(i): v for i, v in enumerate(t["pieces_hdr"]) if v},
    }
    return t


T07 = read_template(TEMPLATE, "X")
T08 = read_template(TEMPLATE_08, "AB")
campaign_col_a, linktrace_col_a = T07["campaign_col_a"], T07["linktrace_col_a"]
social_hdr, grid_hdr, pieces_hdr, flow_a1 = T07["social_hdr"], T07["grid_hdr"], T07["pieces_hdr"], T07["flow_a1"]
headers = T07["headers"]
headers_08 = dict(T08["headers"])
headers_08["linktrace_row_13"] = {letters_of(i): v for i, v in enumerate(T08["linktrace_row_13"]) if v}
write("template-headers.json", headers)
write("template-headers-v0.8.json", headers_08)

# ---------------------------------------------------------------------------------------------------------------
# 2. The invented campaign
# ---------------------------------------------------------------------------------------------------------------
MP, KC, DP, ST = "MP-2701-901", "KC-2701-902", "DP-2701-903", "ST-2701-900"
SHEET_A, SHEET_C = "FIXTURE-SHEET-A", "FIXTURE-SHEET-C"
MORNINGS = {1: d(13), 2: d(14), 3: d(15)}          # the morning's Jakarta date; readings count for the day before
START, END = d(5), d(18)

creators = [  # row, handle, platform, followers, tier, P, Q, V, BS, Y, AN
    (23, "tt_alpha", "TikTok", 1200000, "Mega", 900000, 45000, 30000000, 30000000, "Approved", "Mega"),
    (24, "tt_bravo", "TikTok", 80000, "Micro", 300000, 18000, 9000000, 9000000, "Approved", "Micro"),
    (25, "ig_charlie", "Instagram", 400000, "Macro", 500000, 25000, 15000000, 15000000, "Approved", "Macro"),
    (26, "ig_delta", "Instagram", 20000, "Nano", 100000, 6000, 3000000, 3000000, "Approved", "Nano"),
    (27, "tt_echo", "TikTok", 50000, "Micro", 150000, 9000, 4000000, 4000000, "Waiting client", "Micro"),
]
CR = {c[1]: c for c in creators}


def key(handle):
    return f"{handle} | {CR[handle][2]}"


def tt_link(handle, n):
    return f"https://www.tiktok.com/@{handle}/video/74500000000000000{n:02d}"


def ig_link(n, tail="xyz"):
    return f"https://www.instagram.com/reel/DmoC{n:03d}{tail}"


def code(n):
    return f"{KC}-C{n:03d}"


SHARED = ig_link(13, "dup")
P = []  # one dict per Pieces row


def piece(row, n, handle, fmt="Video", G=30, H=2, I=None, X=None, Y="", lt_link=None, in_lt=True, lt_creator=None,
          AB="", AC="", AD="", AF=None, AG=None, AJ=0, AK=None, AP="", E=None, empty_on=(), I_m3=None, AJ_m3=None):
    P.append(dict(row=row, n=n, handle=handle, fmt=fmt, G=G, H=H, I=I, X=X, Y=Y, lt_link=lt_link, in_lt=in_lt,
                  lt_creator=lt_creator, AB=AB, AC=AC, AD=AD, AF=AF, AG=AG, AJ=AJ, AK=AK or {}, AP=AP,
                  E=E if E else code(n), empty_on=set(empty_on), I_m3=I_m3, AJ_m3=AJ_m3))


piece(5, 1, "tt_alpha", G=30, H=2, I=300000, X=d(8), Y=tt_link("tt_alpha", 1), lt_link=tt_link("tt_alpha", 1),
      AB="Yes", AC="BC-0001", AD=f"{DP}-S01", AJ=8000000)
piece(6, 2, "tt_alpha", G=30, H=3, I=300000, X=d(9), Y=tt_link("tt_alpha", 2), lt_link=tt_link("tt_alpha", 2),
      AJ=8000000)
piece(7, 3, "tt_bravo", G=20, H=2, I=100000, X=d(10), Y=tt_link("tt_bravo", 3) + "/?is_from_webapp=1", lt_link=None,
      AJ=3000000)
piece(8, 4, "tt_bravo", G=20, H=2, I=100000, X=d(10), Y=tt_link("tt_bravo", 99), lt_link=tt_link("tt_bravo", 4),
      AJ=3000000)
piece(9, 5, "ig_charlie", G=30, H=1, I=250000, X=d(8), Y=ig_link(5) + "/", lt_link=ig_link(5),
      AB="Yes", AC="BC-0005", AD=f"{DP}-S02", AJ=5000000)
piece(10, 6, "ig_charlie", G=15, H=1, I=250000, X=d(9), Y=ig_link(6) + "/", lt_link=ig_link(6), AJ=5000000)
piece(11, 7, "ig_delta", G=15, H=2, I=100000, X=d(11), Y=ig_link(7) + "/", lt_link=ig_link(7),
      AB="Yes", AC="BC-0007", AD=f"{DP}-S02", AJ=1500000)
piece(12, 8, "ig_delta", fmt="Story", G="", H="", I="", X=d(12), Y="", lt_link=None,
      AP="https://example.com/proof/c008", AJ=1500000)
piece(13, 9, "tt_alpha", G=30, H=2, I=300000, X=d(12), Y="", lt_link=None, AJ=8000000)
piece(14, 10, "tt_bravo", G=20, H=2, I=100000, X=d(9), Y=tt_link("tt_bravo", 10), lt_link=tt_link("tt_bravo", 10),
      AJ=3000000, AK={3: "Yes"}, I_m3="", AJ_m3=0)
piece(15, 11, "tt_echo", G=15, H=2, I=150000, X=None, Y="", lt_link=None, AJ=4000000)
piece(16, 12, "ig_charlie", G=30, H=2, I=250000, X=d(11), Y=tt_link("ig_charlie", 12), lt_link=tt_link("ig_charlie", 12),
      AJ=2000000)
piece(17, 13, "ig_delta", G=15, H=2, I=50000, X=d(12), Y=SHARED, lt_link=SHARED, AJ=1000000)
piece(18, 14, "ig_delta", G=15, H=2, I=50000, X=d(12), Y=SHARED, lt_link=SHARED, AJ=1000000)
piece(19, 15, "tt_alpha", G=30, H=2, I=300000, X=None, Y="", lt_link=None, AB="Yes", AD=f"{DP}-S09", AJ=6000000)
piece(20, 16, "tt_bravo", G=20, H=2, I=100000, X=d(11), Y=tt_link("tt_bravo", 16), lt_link=tt_link("tt_bravo", 16),
      lt_creator="tt_echo | tiktok", AJ=3000000)
piece(21, 17, "tt_alpha", G=30, H=2, I=300000, X=d(11), Y=tt_link("tt_alpha", 17), in_lt=False, AJ=4000000)
piece(22, 18, "tt_alpha", G=30, H=2, I=300000, X=None, Y="", in_lt=False, AJ=0, E=code(17))  # wrong code: R1
piece(23, 19, "ig_charlie", G=30, H=2, I=250000, X=d(10), Y=ig_link(19) + "/", lt_link=ig_link(19), AJ=3000000,
      empty_on=(3,))
piece(24, 20, "tt_bravo", G=20, H=2, I=100000, X=d(10), Y=tt_link("tt_bravo", 20), lt_link=tt_link("tt_bravo", 20),
      AJ=3000000)
piece(25, 21, "ig_charlie", G=30, H=2, I=250000, X=d(6), Y="", lt_link=None, AF=33000, AG=1500, AJ=3000000)
PBYN = {p["n"]: p for p in P}

S01_NAME = f"[01/27] {DP}-S01_ID_DemoBisc_CrunchWeek_TT_CPV"
S02_NAME = f"[01/27] {DP}-S02_ID_DemoBisc_CrunchWeek_IG_CPM"
paid_lines = [  # row, C, E, F, G, J, K, L, M, N, O, V, W, X
    (32, "TikTok", "Views", d(8), d(18), 1600000, 0.25, 400000, 20000000, 50, f"{DP}-S01", "CPV", S01_NAME,
     f"{DP}-S01_F18-34|Snacks|Java|Feed"),
    (33, "Instagram", "Views", d(8), d(18), 1000000, "", "", 20000000, 20, f"{DP}-S02", "CPM", S02_NAME,
     f"{DP}-S02_F18-34|Snacks|Java|Reels"),
    (34, "TikTok", "Views", d(10), d(18), 200000, 0.25, 50000, 2500000, 50, f"{DP}-S07", "CPV",
     f"[01/27] {DP}-S07_ID_DemoBisc_CrunchWeek_TT_CPV", f"{DP}-S07_F18-34|Snacks|Java|Feed"),   # wrong code: R11
    (35, "Instagram", "Reach and frequency", d(12), d(18), 300000, "", "", 3000000, 10, f"{DP}-S04", "RF",
     f"[01/27] {DP}-S04_ID_DemoBisc_CrunchWeek_IG_RF", f"{DP}-S04_F18-34|Snacks|Java|Reels"),  # not in LinkTrace
]


# Workbook v0.8 (spec 0.9, step 1e-8): the same campaign as morning 1, with Social plan O as the line number, the
# set-up codes on the LinkTrace tab, and Instagram paid planned per ThruPlay (I12 0.25). Line 33 becomes Instagram
# Views on CPV at Rp 80 per ThruPlay (J stays 1,000,000: 20,000,000 / 80 / 0.25); row 34 keeps a wrong O ("Line 07").
LINE_08 = {32: "Line 01", 33: "Line 02", 34: "Line 07", 35: "Line 04"}
SETUP_08 = [  # code, Social plan row, This upload, Recorded in LinkTrace
    (f"{DP}-S01", 32, "Unchanged", "Done"),
    (f"{DP}-S02", 33, "Unchanged", "Done"),
    (f"{DP}-S04", 35, "New", "Not done"),   # not in kolinks_codes: setup_not_in_linktrace, as in v0.7
]
PL_08 = {
    32: {"AB": "OK"},
    33: {"N": 80, "V": "CPV", "Z": 0.25, "AA": 250000, "AB": "OK"},
    34: {"AB": "OK"},
    35: {"Z": 0.25, "AA": 75000, "AB": "OK"},
}
SOCIAL_08 = {"I12": 0.25, "N12": 400000, "S12": 80, "AA62": 325000}
PL_BY_ROW = {pl[0]: pl for pl in paid_lines}
AD_08 = {f"{DP}-S01": "Line 01", f"{DP}-S02": "Line 02", f"{DP}-S09": "Line 09"}
LT_ROWS_08 = (
    [["Plan code", c, "Campaign", str(r), "", "", "", "", "Unchanged", "Done", "4 January 2027"]
     for c, r in ((MP, 22), (KC, 23), (DP, 24), (ST, 25))]
    + [["Set-up code", c, "Social plan", str(r), PL_BY_ROW[r][12].replace("_IG_CPM", "_IG_CPV"), PL_BY_ROW[r][13],
        "", "", up, done,
        "4 January 2027" if done == "Done" else ""]
       for (c, r, up, done) in SETUP_08]   # line 33 is bought on CPV in v0.8, so LinkTrace names its campaign _IG_CPV
)


# ---------------------------------------------------------------------------------------------------------------
# 3. The sheets, as spreadsheets.values.batchGet returns them (UNFORMATTED_VALUE, SERIAL_NUMBER)
# ---------------------------------------------------------------------------------------------------------------
def trim(rows):
    out = []
    for r in rows:
        r = list(r)
        while r and (r[-1] == "" or r[-1] is None):
            r.pop()
        out.append(r)
    while out and not out[-1]:
        out.pop()
    return out


def grid(nrows, ncols):
    return [["" for _ in range(ncols)] for _ in range(nrows)]


def setc(g, top_row, cell_col, cell_row, value):
    g[cell_row - top_row][col_index(cell_col)] = value


def build_sheet(morning, version_text=None, mp=MP, kc=KC, dp=DP, v08=False):
    tpl = T08 if v08 else T07
    camp = grid(80, 2)
    for r in range(1, 81):
        camp[r - 1][0] = tpl["campaign_col_a"][r - 1]
    vals = {6: "Demo Biscuit", 7: "Demo Client", 14: "Crunch Week", 15: serial(d(5)), 22: mp, 23: kc, 24: dp, 25: ST,
            37: "TikTok, Instagram", 40: serial(START), 41: 2, 42: serial(END), 43: 60000000, 44: 40000000,
            45: 0.05, 48: "Live", 54: serial(d(3))}
    for r, v in vals.items():
        camp[r - 1][1] = v

    social = grid(62, 28 if v08 else 24)
    for i, v in enumerate(tpl["social_hdr"]):
        setc(social, 1, letters_of(i), 23, v)
    for r, v in {5: 0.6, 6: 4, 7: 8, 8: 0.25, 9: 0.2, 10: 0.1}.items():
        setc(social, 1, "I", r, v)
    for r, v in {5: 5000000, 6: 4, 7: 500000, 8: 2000000, 9: 400000, 10: 1600000, 11: 400000}.items():
        setc(social, 1, "N", r, v)
    for i, pl in enumerate(paid_lines):
        row, C, E, F, G, J, K, L, M, N, O, V, W, X = pl
        setc(social, 1, "A", row, i + 1)
        if v08:   # v0.8: O the line number, W the count of set-up codes on the LinkTrace tab, X the ad group parts
            O, W, X = LINE_08[row], sum(1 for c in SETUP_08 if c[1] == row and c[3] == "Done"), X.split("_", 1)[1]
            N, V = PL_08[row].get("N", N), PL_08[row].get("V", V)
        for col, v in zip(["C", "E", "F", "G", "J", "K", "L", "M", "N", "O", "V", "W", "X"],
                          [C, E, serial(F), serial(G), J, K, L, M, N, O, V, W, X]):
            setc(social, 1, col, row, v)
        if v08:
            for col in ("Y", "Z", "AA", "AB"):
                setc(social, 1, col, row, PL_08[row].get(col, ""))
    if v08:
        for cell, v in SOCIAL_08.items():
            setc(social, 1, "".join(ch for ch in cell if ch.isalpha()), int("".join(ch for ch in cell if ch.isdigit())), v)

    kgrid = grid(201, col_index("BW") + 1)
    for i, v in enumerate(tpl["grid_hdr"]):
        kgrid[0][i] = v
    for (row, h, plat, fol, tier, Pv, Qv, Vv, BS, Y, AN) in creators:
        for col, v in zip(["B", "C", "D", "E", "H", "I", "P", "Q", "U", "V", "Y", "Z", "AN", "BS"],
                          [f"{h} | {plat}", "(name not read)", h, plat, fol, tier, Pv, Qv, "(rate not read)", Vv, Y,
                           "Pass", AN, BS]):
            setc(kgrid, 22, col, row, v)

    pcs = grid(401, col_index("AQ") + 1)
    for i, v in enumerate(tpl["pieces_hdr"]):
        pcs[0][i] = v
    for p in P:
        if morning in p["empty_on"]:
            continue
        I = p["I_m3"] if (morning == 3 and p["I_m3"] is not None) else p["I"]
        AJ = p["AJ_m3"] if (morning == 3 and p["AJ_m3"] is not None) else p["AJ"]
        n_for_name = int(p["E"][-3:])
        creative = f"KOL_{p['E']}_{p['G']}s_Brand@{p['H']}s" if p["fmt"] != "Story" else ""
        cells = {"B": key(p["handle"]), "C": "(name not read)", "D": p["n"] if p["row"] != 22 else 1, "E": p["E"],
                 "F": p["fmt"], "G": p["G"], "H": p["H"], "I": I, "W": serial(p["X"]) if p["X"] else "",
                 "X": serial(p["X"]) if p["X"] else "", "Y": p["Y"], "AB": p["AB"], "AC": p["AC"], "AD": AD_08.get(p["AD"], p["AD"]) if v08 else p["AD"],
                 "AE": creative, "AF": p["AF"] if p["AF"] is not None else "",
                 "AG": p["AG"] if p["AG"] is not None else "", "AJ": AJ, "AK": p["AK"].get(morning, ""),
                 "AP": p["AP"]}
        for col, v in cells.items():
            setc(pcs, 4, col, p["row"], v)

    lt = grid(13 + len(LT_ROWS_08), 13) if v08 else grid(10, 2)
    for r in range(1, 11):
        lt[r - 1][0] = tpl["linktrace_col_a"][r - 1]
    for r, v in {3: "Crunch Week", 4: "version 0.8" if v08 else "version 0.7", 5: "4 January 2027, 10:05 WIB",
                 6: "planning lead (demo)", 7: "Google Sheets link", 8: "8 January 2027", 9: "KOL Planner (demo)"}.items():
        lt[r - 1][1] = v
    if v08:   # the code rows LinkTrace writes from row 14 (column map v0.8 section 10)
        for i, v in enumerate(tpl["linktrace_row_13"]):
            lt[12][i] = v
        for k, r in enumerate(LT_ROWS_08):
            for i, v in enumerate(r):
                lt[13 + k][i] = v

    base = tpl["flow_a1"]
    a1 = base if version_text is None else base.replace("version 0.8" if v08 else "version 0.7", version_text)
    tabs = headers["required_tabs"] + ["LinkTrace", "Buzzers"]
    return {
        "spreadsheets.get": {"sheets": [{"properties": {"title": t}} for t in tabs]},
        "values.batchGet": {"valueRanges": [
            {"range": "Flow!A1", "majorDimension": "ROWS", "values": [[a1]]},
            {"range": "Campaign!A1:B80", "majorDimension": "ROWS", "values": trim(camp)},
            {"range": "'Social plan'!A1:AB62" if v08 else "'Social plan'!A1:X62", "majorDimension": "ROWS",
             "values": trim(social)},
            {"range": "'KOL grid'!A22:BW222", "majorDimension": "ROWS", "values": trim(kgrid)},
            {"range": "Pieces!A4:AQ404", "majorDimension": "ROWS", "values": trim(pcs)},
            {"range": "LinkTrace!A1:M1000" if v08 else "LinkTrace!A1:B10", "majorDimension": "ROWS",
             "values": trim(lt)},
        ]},
    }


for m in (1, 2, 3):
    s = build_sheet(m)
    s["spreadsheetId"] = SHEET_A
    s["read_on"] = MORNINGS[m].isoformat()
    write(f"sheets/{SHEET_A}-morning-{m}.json", s)
s8 = build_sheet(1, v08=True)
s8["spreadsheetId"] = SHEET_A
s8["read_on"] = MORNINGS[1].isoformat()
s8["about"] = ("Morning 1 of sheet A in workbook version 0.8 (spec 0.9, step 1e-8): the same campaign, figures and "
               "pieces; Social plan O holds the line number, the set-up codes are on the LinkTrace tab (rows 14 on), "
               "Instagram paid is planned per ThruPlay. Expected rows: test/KNOWN-TOTALS.md section 8.")
write(f"sheets/{SHEET_A}-morning-1-v0.8.json", s8)
sc = build_sheet(1, version_text="version 0.5", mp="MP-2701-921", kc="KC-2701-922", dp="DP-2701-923")
sc["spreadsheetId"] = SHEET_C
write(f"sheets/{SHEET_C}.json", sc)

sheet_cases = {
    "about": "Each case changes morning 1 of sheet A as shown; the sheet must not be read, with the reason given. "
             "Yesterday's plan stays.",
    "base": f"sheets/{SHEET_A}-morning-1.json",
    "cases": [
        {"check": "S1", "change": {"Flow!A1": "version text replaced by 'version 0.5'"},
         "reason": "not read: workbook version ... is not 0.6, 0.7, 0.8 or 0.9"},
        {"check": "S2", "change": {"tabs": "remove the tab 'Digital ops'"}, "reason": "not read: tab Digital ops is missing"},
        {"check": "S3", "change": {"Pieces!E4": "Content code"},
         "reason": "not read: Pieces E4 says Content code, expected " + headers["pieces_row_4"]["E"]},
        {"check": "S4", "change": {"Campaign!B22": "MP-2701-999"},
         "reason": f"not read: B22 is MP-2701-999, LinkTrace links this sheet to {MP}"},
        {"check": "S5", "change": {"Campaign!B23": "KC-2701-912"},
         "reason": f"not read: B23 KC-2701-912 does not sit under {MP}"},
        {"check": "S6", "change": {"Campaign!B42": serial(d(1))},
         "reason": "not read: the campaign dates are missing or reversed"},
        {"check": "Google 403", "change": {"api": "spreadsheets.get answers 403"},
         "reason": "not read: the sheet is not shared with the service account, or was moved"},
    ],
}
write("sheet-cases.json", sheet_cases)

# ---------------------------------------------------------------------------------------------------------------
# 4. LinkTrace's view (stand-in for kolinks_codes), the same on all three mornings
# ---------------------------------------------------------------------------------------------------------------
lt_rows = []


def ltrow(code_, kind, parent, state="live", **kw):
    r = {"code": code_, "kind": kind, "parent_code": parent, "client": "Demo Client", "brand": "Demo Biscuit",
         "brand_short": "DemoBisc", "title": "Crunch Week", "state": state, "creator_key": None, "piece_no": None,
         "post_link": None, "google_sheet_url": None, "start_date": None, "end_date": None,
         "campaign_name": None, "ad_group_name": None, "creative_name": None}
    r.update(kw)
    lt_rows.append(r)


ltrow(ST, "ST", None)
ltrow(MP, "MP", ST, google_sheet_url=f"https://docs.google.com/spreadsheets/d/{SHEET_A}/edit",
      start_date="2027-01-05", end_date="2027-01-18")
ltrow(KC, "KC", MP)
ltrow(DP, "DP", MP)
for pl in paid_lines:
    if pl[10] in (f"{DP}-S01", f"{DP}-S02"):
        ltrow(pl[10], "SETUP", DP, campaign_name=pl[12], ad_group_name=pl[13])
for p in P:
    if p["in_lt"]:
        ck = p["lt_creator"] or key(p["handle"]).lower()
        ltrow(p["E"], "CONTENT", KC, creator_key=ck, piece_no=p["n"], post_link=p["lt_link"],
              creative_name=f"KOL_{p['E']}_{p['G']}s_Brand@{p['H']}s" if p["fmt"] != "Story" else None)
# Campaign B: in use, no sheet linked.  Campaign C: sheet of version 0.5.  A TV plan with no KC: ignored.
ltrow("MP-2701-911", "MP", None, title="No Sheet Yet")
ltrow("KC-2701-912", "KC", "MP-2701-911", title="No Sheet Yet")
ltrow("MP-2701-921", "MP", None, title="Old Template", google_sheet_url=f"https://docs.google.com/spreadsheets/d/{SHEET_C}/edit")
ltrow("KC-2701-922", "KC", "MP-2701-921", title="Old Template")
ltrow("MP-2701-931", "MP", None, title="TV Only Plan")
write("linktrace-codes.json", {"about": "Rows of the stand-in for LinkTrace's view kolinks_codes (only the columns "
                                         "the jobs read). The same on all three mornings.", "rows": lt_rows})

# ---------------------------------------------------------------------------------------------------------------
# 5. Apify: what comes back each morning
# ---------------------------------------------------------------------------------------------------------------
TT = {  # n: {reading date day: (views, likes, comments, shares, saves) or "error"}
    1: {12: (410000, 20000, 1000, 600, 500), 13: (452000, 22500, 1100, 700, 550), 14: (480000, 24000, 1200, 800, 600)},
    2: {12: (150000, 7000, 350, 200, 200), 13: "error", 14: (190000, 9000, 450, 300, 250)},
    3: {12: (60000, 3600, 200, 100, 80), 13: (75000, 4300, 250, 120, 100), 14: (88000, 5000, 300, 150, 120)},
    4: {12: "no item", 13: (64000, 3200, 180, 90, 80), 14: (70000, 3500, 200, 100, 90)},
    10: {12: (40000, 2000, 100, 50, 40), 13: (46000, 2300, 110, 60, 45)},
    20: {12: "error", 13: "error", 14: "error"},
}
IG = {  # n: {rd: (views, likes, comments)}
    5: {12: (300000, 12000, 500), 13: (420000, 14500, 650), 14: (445000, 15000, 700)},
    6: {12: (120000, -1, 700), 13: (135000, -1, 800), 14: (150000, -1, 900)},
    7: {12: (40000, 1600, 100), 13: (52000, 2100, 130), 14: (60000, 2400, 150)},
    19: {12: (70000, 3000, 120), 13: (80000, 3300, 130)},
}


def norm(link):
    link = link.split("?")[0].rstrip("/")
    return link


def tt_item(n, rd, morning):
    p = PBYN[n]
    link = norm(p["lt_link"] or p["Y"])
    v = TT[n][rd]
    if v == "error":
        return {"submittedVideoUrl": link, "errorCode": "POST_NOT_FOUND_OR_PRIVATE",
                "error": "Post not found or private"}
    handle = "tt_bravo_official" if n == 3 else p["handle"]
    posted = wib(11, 1, 0) if n == 4 else datetime.combine(p["X"], datetime.min.time(), WIB) + timedelta(hours=12)
    sent = link + ("?is_from_webapp=1" if (n == 1 and morning == 1) else "")
    return {"id": link.rsplit("/", 1)[1], "submittedVideoUrl": sent, "webVideoUrl": link, "playCount": v[0],
            "diggCount": v[1], "commentCount": v[2], "shareCount": v[3], "collectCount": v[4], "repostCount": 12,
            "authorMeta": {"name": handle, "fans": CR[p["handle"]][3] + (rd - 12) * 1000},
            "createTimeISO": utc_z(posted)}


def ig_item(n, rd):
    p = PBYN[n]
    link = norm(p["lt_link"])
    v = IG[n][rd]
    short = link.rsplit("/", 1)[1]
    if n == 19 and rd == 13:
        short = "DmoC019zzz"
    posted = datetime.combine(p["X"], datetime.min.time(), WIB) + timedelta(hours=19)
    return {"inputUrl": link, "shortCode": short, "type": "Video", "videoPlayCount": v[0],
            "igPlayCount": round(v[0] * 1.03), "likesCount": v[1], "commentsCount": v[2],
            "ownerUsername": p["handle"], "timestamp": utc_z(posted)}


def kept(it):
    """What the site stores of an answer (lib/jobs/reading-fields.ts, step T-19): the seed's raw."""
    gone = ("webVideoUrl", "type") + (("error",) if "submittedVideoUrl" in it else ())
    return {k: v for k, v in it.items() if k not in gone}


runs = []
for m in (1, 2, 3):
    rd = MORNINGS[m].day - 1
    tt_items = [tt_item(n, rd, m) for n in sorted(TT) if rd in TT[n] and TT[n][rd] != "no item"]
    if m == 1:
        tt_items.append({"id": "7450000000000009999", "submittedVideoUrl": tt_link("someone_else", 99),
                         "playCount": 1, "diggCount": 0, "commentCount": 0, "shareCount": 0, "collectCount": 0,
                         "repostCount": 0, "authorMeta": {"name": "someone_else", "fans": 10},
                         "createTimeISO": "2027-01-01T00:00:00.000Z"})
    ig_items = [ig_item(n, rd) for n in sorted(IG) if rd in IG[n]]
    write(f"apify/morning-{m}-tiktok.json", tt_items)
    runs.append({"morning": m, "platform": "tiktok", "attempt": 1, "runId": f"run-tt-{m}", "datasetId": f"ds-tt-{m}",
                 "status_at_30_minutes": "SUCCEEDED", "status": "SUCCEEDED",
                 "usageTotalUsd": round(0.001 + 0.003 * len(tt_items), 4), "items": f"apify/morning-{m}-tiktok.json"})
    if m == 2:
        runs.append({"morning": m, "platform": "instagram", "attempt": 1, "runId": "run-ig-2a", "datasetId": "ds-ig-2a",
                     "status_at_30_minutes": "RUNNING", "status": "ABORTED", "usageTotalUsd": 0.002, "items": None})
        write(f"apify/morning-{m}-instagram.json", ig_items)
        runs.append({"morning": m, "platform": "instagram", "attempt": 2, "runId": "run-ig-2b", "datasetId": "ds-ig-2b",
                     "status_at_30_minutes": "SUCCEEDED", "status": "SUCCEEDED",
                     "usageTotalUsd": round(0.001 + 0.0023 * len(ig_items), 4),
                     "items": f"apify/morning-{m}-instagram.json"})
    else:
        write(f"apify/morning-{m}-instagram.json", ig_items)
        runs.append({"morning": m, "platform": "instagram", "attempt": 1, "runId": f"run-ig-{m}",
                     "datasetId": f"ds-ig-{m}", "status_at_30_minutes": "SUCCEEDED", "status": "SUCCEEDED",
                     "usageTotalUsd": round(0.001 + 0.0023 * len(ig_items), 4),
                     "items": f"apify/morning-{m}-instagram.json"})
write("apify/runs.json", {"about": "Each run the fetcher starts, in order. status_at_30_minutes is what Apify answers "
                                   "at the 30-minute check; a RUNNING run is aborted and started once more.",
                          "runs": runs})

# ---------------------------------------------------------------------------------------------------------------
# 6. The paid view (stand-in for v_paid_source, with Ian's future columns) and the load log
# ---------------------------------------------------------------------------------------------------------------
paid = []


def prow(day, platform, account, ad_id, ad_name, campaign, spend, impressions, clicks, views_1s=None, f6=None,
         thru=None, v100=None, likes=None, comments=None, shares=None, saves=None, placement=None, loaded=None):
    if platform == "TikTok":
        saves = None  # TikTok's report API has no saves metric (Ian, 1b-1 follow-up, 17 December 2026)
    paid.append({"date": d(day).isoformat(), "platform": platform, "account_id": account,
                 "account_name": "Demo TikTok account" if platform == "TikTok" else "Demo Meta account",
                 "campaign_name": campaign, "ad_id": ad_id, "ad_name": ad_name, "spend": spend,
                 "impressions": impressions, "clicks": clicks, "focused_6s": f6, "thruplays": thru,
                 "video_100": v100, "ad_type": "Video", "loaded_at": iso(loaded or wib(day + 1, 8, 0)),
                 "views_1s": views_1s, "likes": likes, "comments": comments, "shares": shares, "saves": saves,
                 "placement": placement, "ad_group_name": None, "campaign_id": None})


T1 = {8: (1500000, 60000, 600, 30000, 7500, 300, 15, 10, 8), 9: (2000000, 80000, 800, 40000, 10000, 400, 20, 12, 10),
      10: (2000000, 80000, 800, 40000, 10000, 400, 20, 12, 10), 11: (2500000, 100000, 1000, 50000, 12500, 500, 25, 15, 12),
      12: (2500000, 100000, 1000, 50000, 12500, 500, 25, 15, 12), 13: (2000000, 80000, 800, 40000, 10000, 400, 20, 12, 10),
      14: (1000000, 40000, 400, 20000, 5000, 200, 10, 6, 5)}
LOADS = {12: wib(13, 8, 10), 13: wib(14, 7, 40), 14: wib(15, 11, 50)}
for day, v in T1.items():
    name = "C001 draft boost" if day <= 9 else f"KOL_{code(1)}_30s_Brand@2s"
    prow(day, "TikTok", "acct-tt-01", "tt-ad-1001", name, S01_NAME, *v[:3], views_1s=v[3], f6=v[4], likes=v[5],
         comments=v[6], shares=v[7], saves=v[8], loaded=LOADS.get(day))
    if day == 10:  # the same key loaded twice; the later one wins
        paid[-1]["loaded_at"] = iso(wib(11, 8, 0))
        prow(10, "TikTok", "acct-tt-01", "tt-ad-1001", name, S01_NAME, 2100000, 80000, 800, views_1s=42000, f6=10500,
             likes=400, comments=20, shares=12, saves=10, loaded=wib(12, 8, 5))
for day in (11, 12, 13, 14):
    prow(day, "TikTok", "acct-tt-01", "tt-ad-1002", "KOL_KC-2701-902-C099_15s_Brand@2s", S01_NAME, 300000, 12000, 120,
         views_1s=6000, f6=1500, likes=60, comments=3, shares=2, saves=1, loaded=LOADS.get(day))
for day in (12, 13, 14):
    prow(day, "TikTok", "acct-tt-01", "tt-ad-1003", "Crunch boost test", S01_NAME, 200000, 8000, 80, views_1s=4000,
         f6=1000, likes=40, comments=2, shares=1, saves=1, loaded=LOADS.get(day))
    prow(day, "TikTok", "acct-tt-01", "tt-ad-1004", f"KOL_{code(2)}_30s_Brand@3s", "[01/27] Crunch extra_ID_DemoBisc_TT_CPV",
         500000, 20000, 200, views_1s=10000, f6=2500, likes=100, comments=5, shares=3, saves=2, loaded=LOADS.get(day))
for day in range(8, 14):
    prow(day, "Meta", "acct-meta-01", "meta-ad-2001", f"KOL_{code(5)}_30s_Brand@1s", S02_NAME, 1600000, 120000, 500,
         views_1s=62000, thru=9000, v100=4000, likes=700, comments=30, shares=20, saves=15, placement="instagram",
         loaded=LOADS.get(day))
    prow(day, "Meta", "acct-meta-01", "meta-ad-2001", f"KOL_{code(5)}_30s_Brand@1s", S02_NAME, 400000, 30000, 100,
         views_1s=8000, thru=2000, v100=900, likes=50, comments=2, shares=1, saves=1, placement="facebook",
         loaded=LOADS.get(day))
prow(12, "TikTok", "acct-tt-77", "tt-ad-7001", "KOL_KC-2612-556-C001_15s_Brand@2s",
     "[12/26] DP-2612-555-S01_ID_OtherBrand_Promo_TT_CPV", 999000, 40000, 400, views_1s=20000, f6=5000,
     loaded=LOADS.get(12))
write("paid-source.json", {"about": "Rows of the stand-in for v_paid_source as they stand after the third morning, "
                                    "with Ian's future columns. On each morning the copier sees only the rows whose "
                                    "loaded_at is not after the newest successful load.", "rows": paid})
today_cols = ["date", "platform", "account_id", "account_name", "campaign_name", "ad_id", "ad_name", "spend",
              "impressions", "clicks", "focused_6s", "thruplays", "video_100", "ad_type", "loaded_at"]
write("paid-source-today.json", {"about": "The same rows with only today's columns (db/setup.sql), to test the "
                                          "copier before Ian's fields exist.",
                                 "rows": [{k: r[k] for k in today_cols} for r in paid]})
load_log = [
    {"run_id": "load-20270112", "source": "creative_daily", "started_at": iso(wib(12, 7, 50)),
     "finished_at": iso(wib(12, 8, 30)), "ok": True, "rows": 1180},
    {"run_id": "load-20270113", "source": "creative_daily", "started_at": iso(wib(13, 7, 30)),
     "finished_at": iso(LOADS[12]), "ok": True, "rows": 1200},
    {"run_id": "load-20270114a", "source": "creative_daily", "started_at": iso(wib(14, 6, 0)),
     "finished_at": iso(wib(14, 6, 50)), "ok": False, "rows": 0},
    {"run_id": "load-20270114b", "source": "creative_daily", "started_at": iso(wib(14, 7, 5)),
     "finished_at": iso(LOADS[13]), "ok": True, "rows": 1210},
    {"run_id": "load-20270115", "source": "creative_daily", "started_at": iso(wib(15, 11, 10)),
     "finished_at": iso(LOADS[14]), "ok": True, "rows": 640},
]
write("paid-load-log.json", {"about": "Rows of the stand-in for v_load_log.", "rows": load_log})
write("settings.json", {"split_on": True, "read_photo_posts": False, "instagram_views_field": "videoPlayCount",
                        "paid_lag_days": 1, "paid_restate_days": 14, "transparent_clients": []})

# ---------------------------------------------------------------------------------------------------------------
# 7. The reference model (spec 0.2, part 7) for the state after the third morning
# ---------------------------------------------------------------------------------------------------------------
LAST_RD = d(14)
COMPLETE_TO = {"tiktok": d(14), "instagram": d(13)}  # TikTok and Meta (P6)
MATCHED = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 20, 21]  # matched and stored after morning 3
DROPPED_ON = {10: d(14)}
PLATFORM = {n: CR[PBYN[n]["handle"]][2].lower() for n in PBYN}

# readings with figures, by piece and reading date (flagged 'other post' ones left out: C019 on 13 Jan)
readings = {}
for n, byd in TT.items():
    for rd, v in byd.items():
        if isinstance(v, tuple):
            readings.setdefault(n, {})[d(rd)] = dict(views=v[0], eng=v[1] + v[2] + v[3] + v[4], hidden=False)
for n, byd in IG.items():
    for rd, v in byd.items():
        if n == 19 and rd == 13:
            continue
        readings.setdefault(n, {})[d(rd)] = dict(views=v[0], eng=(None if v[1] == -1 else v[1] + v[2]),
                                                  hidden=(v[1] == -1))


def latest_paid_rows():
    """Copier result: one row per key (latest loaded_at), matched ads only, content code from the latest name."""
    import re
    rows = {}
    for r in paid:
        k = (r["date"], r["platform"], r["account_id"], r["ad_id"], r["placement"] or "")
        if k not in rows or r["loaded_at"] > rows[k]["loaded_at"]:
            rows[k] = r
    latest_name = {}
    for r in sorted(rows.values(), key=lambda r: (r["date"], r["loaded_at"])):
        latest_name[(r["platform"], r["account_id"], r["ad_id"])] = r["ad_name"]
    out = []
    for r in rows.values():
        m = re.search(r"KC-\d{4}-\d{3}-C\d{3}", latest_name[(r["platform"], r["account_id"], r["ad_id"])], re.I)
        cc = m.group(0).upper() if m else None
        if cc and cc.startswith(KC) and int(cc[-3:]) in PBYN and r["placement"] != "facebook":
            out.append(dict(r, content_code=cc))
    return out


PAID = latest_paid_rows()


def paid_to(n, day):
    rows = [r for r in PAID if r["content_code"] == code(n) and r["date"] <= day.isoformat()]
    if not rows:
        return None
    s = lambda k: sum((r[k] or 0) for r in rows)
    plat = PLATFORM[n]
    eng = s("likes") + s("comments") + (s("shares") if plat == "tiktok" else 0)  # spec 0.3, M5
    return dict(views=s("views_1s"), eng=eng, spend=s("spend"), f6=s("focused_6s"), thru=s("thruplays"),
                impr=s("impressions"), tt_spend=sum(r["spend"] for r in rows if r["platform"] == "TikTok"),
                meta_spend=sum(r["spend"] for r in rows if r["platform"] == "Meta"))


def has_ad(n):
    return any(r["content_code"] == code(n) for r in PAID)


def piece_rows():
    out = {}
    for n in MATCHED:
        p = PBYN[n]
        if not p["X"]:
            continue
        last = LAST_RD
        if n in DROPPED_ON:
            last = min(last, DROPPED_ON[n] - timedelta(days=1))
        day = p["X"]
        while day <= last:
            r = dict(n=n, day=day)
            rs = {k: v for k, v in readings.get(n, {}).items() if k <= day}
            if p["fmt"] == "Story":
                r.update(views=None, src="Not yet in", eng=None, hidden=False)
            elif rs:
                lr = rs[max(rs)]
                r.update(views=lr["views"], src="Fetched", eng=lr["eng"], hidden=lr["hidden"])
            elif p["AF"] is not None and day >= p["X"] + timedelta(days=7):
                r.update(views=p["AF"], src="Creator screenshot", eng=p["AG"], hidden=False)
            else:
                r.update(views=None, src="Not yet in", eng=None, hidden=False)
            boosted = p["AB"] == "Yes" or has_ad(n)
            pt = paid_to(n, day)
            covered = day <= COMPLETE_TO[PLATFORM[n]]
            if not boosted:
                r.update(state="not boosted", vpaid=0, vorg=r["views"], epaid=0, eorg=r["eng"])
            elif not covered:
                r.update(state="paid not yet in", vpaid=None, vorg=None, epaid=None, eorg=None)
            elif pt is None and not has_ad(n):
                r.update(state="boosted with no ad", vpaid=None, vorg=None, epaid=None, eorg=None)
            else:
                # Spec M4 (0.7, step 1e-5): a matched ad counts from the first covered day, its paid sums 0 before
                # its first row; `check` needs a total views figure below the paid views.
                pv = pt or dict(views=0, eng=0)
                if r["views"] is not None and r["views"] - pv["views"] < 0:
                    r.update(state="check", vpaid=None, vorg=None, epaid=None, eorg=None)
                else:
                    vo = None if r["views"] is None else r["views"] - pv["views"]
                    eo = None if r["eng"] is None else r["eng"] - pv["eng"]
                    r.update(state="paid in", vpaid=pv["views"], vorg=vo, epaid=pv["eng"],
                             eorg=eo if (eo is None or eo >= 0) else None)
            if r["views"] is None:  # no total: neither part is known (spec M4)
                r.update(vpaid=None, vorg=None, epaid=None, eorg=None)
            if r["hidden"]:
                r.update(eng=None, epaid=None, eorg=None)
            r["spend"] = pt["spend"] if pt else (0 if not boosted else 0)
            r["f6"] = pt["f6"] if pt else 0
            r["thru"] = pt["thru"] if pt else 0
            r["impr"] = pt["impr"] if pt else 0
            r["tt_spend"] = pt["tt_spend"] if pt else 0
            r["meta_spend"] = pt["meta_spend"] if pt else 0
            # Spec M6 (0.6, Abhishek 17 December 2026, K37 reading B): the fee is spread evenly over the days from
            # the posting day to the campaign's last day; the running total on a day is the fee times the share of
            # those days elapsed, rounded to the rupiah cent. A piece posted after the last day carries its whole fee.
            fee = p["AJ_m3"] if p["AJ_m3"] is not None else p["AJ"]
            span = max(1, (END - p["X"]).days + 1)
            r["cost"] = None if fee is None else round(fee * min(span, (day - p["X"]).days + 1) / span, 2)
            out[(n, day)] = r
            day += timedelta(days=1)
    return out


PR = piece_rows()


def ssum(vals):
    vals = [v for v in vals if v is not None]
    return sum(vals) if vals else None


def campaign_row(day, split_on=True):
    rows = [r for (n, dd), r in PR.items() if dd == day]
    if not split_on:
        rows = [dict(r, state="paid not yet in", vpaid=None, vorg=None, epaid=None, eorg=None)
                if (PBYN[r["n"]]["AB"] == "Yes" or has_ad(r["n"])) else r for r in rows]
    known = [r for r in rows if r["state"] in ("not boosted", "paid in")]
    imp = ssum(r["views"] for r in rows)
    vorg = ssum(r["vorg"] for r in known)
    vpaid = ssum(r["vpaid"] for r in known)
    eorg = ssum(r["eorg"] for r in known)
    epaid = ssum(r["epaid"] for r in known)
    counted = [r for r in known if not r["hidden"] and r["eng"] is not None and r["vorg"] is not None]
    er_o_num, er_o_den = ssum(r["eorg"] for r in counted), ssum(r["vorg"] for r in counted)
    paidin = [r for r in counted if r["state"] == "paid in"]
    er_p_num, er_p_den = ssum(r["epaid"] for r in paidin), ssum(r["vpaid"] for r in paidin)
    div = lambda a, b: (a / b) if (a is not None and b) else None
    creator = ssum(r["cost"] for r in rows)
    pspend = ssum(r["spend"] for r in rows)
    org_cost = ssum(r["cost"] for r in known if r["vorg"] is not None)
    paidin_spend = ssum(r["spend"] for r in rows if r["state"] == "paid in" and r["vpaid"] is not None)
    vpaid_in = ssum(r["vpaid"] for r in rows if r["state"] == "paid in" and r["vpaid"] is not None)
    tt_spend = ssum(r["tt_spend"] for r in rows)
    meta_spend = ssum(r["meta_spend"] for r in rows)
    f6 = ssum(r["f6"] for r in rows)
    thru = ssum(r["thru"] for r in rows)
    te = min(1, ((day - START).days + 1) / ((END - START).days + 1))
    ge = div(imp, 2000000)
    pace = div(ge, te)
    status = None if pace is None else ("on pace" if abs(pace - 1) <= 0.1 else ("ahead" if pace > 1 else "behind"))
    boosted_plats = {PLATFORM[r["n"]] for r in rows if PBYN[r["n"]]["AB"] == "Yes" or has_ad(r["n"])}
    planned = sum(1 for n in MATCHED if not (n in DROPPED_ON and day >= DROPPED_ON[n]))
    return dict(day=day, planned=planned, posted=len(rows), imp=imp, vorg=vorg, vpaid=vpaid,
                not_split=None if imp is None else imp - (vorg or 0) - (vpaid or 0),
                f6=f6, thru=thru, ad_impr=ssum(r["impr"] for r in rows),
                eorg=eorg, epaid=epaid, eblend=None if eorg is None and epaid is None else (eorg or 0) + (epaid or 0),
                er_o=div(er_o_num, er_o_den), er_p=div(er_p_num, er_p_den),
                er_b=div((er_o_num or 0) + (er_p_num or 0), (er_o_den or 0) + (er_p_den or 0)),
                creator=creator, pspend=pspend,
                cpv_o=div(org_cost, vorg), cpv_p=div(paidin_spend, vpaid_in),
                cpv_b=div((creator or 0) + (pspend or 0), imp), c6=div(tt_spend, f6), cthru=div(meta_spend, thru),
                org_share=div(vorg, (vorg or 0) + (vpaid or 0)) if vorg is not None else None,
                te=te, ge=ge, pace=pace, status=status,
                paid_complete=all(day <= COMPLETE_TO[p] for p in boosted_plats))


# ---------------------------------------------------------------------------------------------------------------
# 7b. The nightly accuracy checks C1 to C7 (spec 0.5, part 14.2) on the reference model (step 1e-4)
# ---------------------------------------------------------------------------------------------------------------
import copy as _copy


def n_from(cc):
    return int(cc[-3:])


def longd(day):
    return f"{day.day} {day.strftime('%B')} {day.year}"


def nightly_checks(S):
    """The checks as one function over the stored rows, so a test can run them on altered rows.
    Returns one dict per failing check: subject, detail, urgent (spec 0.5, part 14.2)."""
    out = []
    # C1: the parts add up, on every campaign day with impressions
    for c in S["campaign_days"]:
        if c["impressions"] is None:
            continue
        parts = (c["views_organic"] or 0) + (c["views_paid"] or 0) + (c["views_not_split"] or 0)
        if parts != c["impressions"]:
            out.append(dict(check="C1", subject=f"C1 {longd(c['date'])}", urgent=False,
                            detail=f"impressions {c['impressions']:,}; organic + paid + not split {parts:,}"))
    # C2: counts never go backwards; each fetched reading with figures against the piece's previous one
    byp = {}
    for r in S["readings"]:
        if r["views"] is None or r["flag"] == "other post":
            continue
        byp.setdefault(r["code"], []).append(r)
    for cc in sorted(byp):
        rs = sorted(byp[cc], key=lambda r: r["date"])
        worst = None
        for a, b in zip(rs, rs[1:]):
            if b["views"] < a["views"] * 0.95:
                worst = (a, b)
        if worst:
            a, b = worst
            fall = (a["views"] - b["views"]) / a["views"]
            out.append(dict(check="C2", subject=f"C2 {cc}", urgent=False,
                            detail=f"{longd(b['date'])}: {b['views']:,} views, {fall:.1%} below {a['views']:,} on "
                                   f"{longd(a['date'])}"))
    # C3: readings came in, on the newest reading date only
    rd = max(S["sent"])
    due = S["sent"][rd]
    got = sum(1 for r in S["readings"] if r["date"] == rd and r["views"] is not None and r["flag"] != "other post")
    share = got / due if due else 1
    if share < 0.9:
        out.append(dict(check="C3", subject="C3", urgent=share < 0.7,
                        detail=f"{longd(rd)}: {got} of {due} readings, {share:.1%}"))
    # C4: the paid copy is whole, per platform, spend up to complete_to, one row per key on both sides
    for plat in ("TikTok", "Meta"):
        ct = S["complete_to"][plat]
        ours = {(r["platform"], r["account_id"], r["ad_id"]) for r in S["paid_copy"]}
        a = sum(r["spend"] for r in S["paid_copy"] if r["platform"] == plat and r["date"] <= ct)
        b = sum(r["spend"] for r in S["paid_source"] if r["platform"] == plat and r["date"] <= ct
                and (r["platform"], r["account_id"], r["ad_id"]) in ours)
        if a != b:
            out.append(dict(check="C4", subject=f"C4 {plat}", urgent=False,
                            detail=f"spend to {longd(ct)}: paid_ad_daily Rp {a:,}, v_paid_source Rp {b:,}, "
                                   f"Rp {abs(b - a):,} apart"))
    # C5: the paid figures are fresh while the campaign has a boosted piece and is live
    for plat in ("TikTok", "Meta"):
        if not S["boosted_live"].get(plat):
            continue
        ct = S["complete_to"][plat]
        late = (S["today"] - ct).days
        if late > 2:
            out.append(dict(check="C5", subject=f"C5 {plat}", urgent=False,
                            detail=f"complete_to {longd(ct)}, {late} days before {longd(S['today'])}"))
    # C6: paid figures are possible, per piece, over its matched rows (Facebook placement rows left out)
    pp = {}
    for r in S["paid_copy"]:
        if r["match_state"] != "matched":
            continue
        t = pp.setdefault(r["code"], dict(plays=0, impr=0, f6=0))
        t["plays"] += r["views_1s"] or 0
        t["impr"] += r["impressions"] or 0
        t["f6"] += r["views_6s"] or 0
    for cc in sorted(pp):
        t = pp[cc]
        if t["plays"] > t["impr"]:
            out.append(dict(check="C6", subject=f"C6 {cc}", urgent=False,
                            detail=f"paid plays started {t['plays']:,} exceed ad impressions {t['impr']:,}"))
        elif t["f6"] > t["plays"]:
            out.append(dict(check="C6", subject=f"C6 {cc}", urgent=False,
                            detail=f"paid 6-second focused views {t['f6']:,} exceed paid plays started "
                                   f"{t['plays']:,}"))
    # C7: screenshot against fetched on the same day (information only); difference relative to the fetched figure
    for cc in sorted(S["screenshots"]):
        for day, views, label in S["screenshots"][cc]:
            fr = [r for r in S["readings"] if r["code"] == cc and r["date"] == day and r["views"] is not None
                  and r["flag"] != "other post"]
            if not fr or views is None:
                continue
            fv = fr[0]["views"]
            diff = abs(views - fv) / fv
            if diff > 0.2:
                out.append(dict(check="C7", subject=f"C7 {cc}", urgent=False,
                                detail=f"{longd(day)} ({label}): screenshot {views:,}, fetched {fv:,}, "
                                       f"{diff:.1%} apart"))
    return out


def _copied_rows():
    """paid_ad_daily as the copier leaves it: one row per key (latest load), our ads only (not tt-ad-7001)."""
    rows = {}
    for r in paid:
        if r["ad_id"] == "tt-ad-7001":
            continue
        k = (r["date"], r["platform"], r["account_id"], r["ad_id"], r["placement"] or "")
        if k not in rows or r["loaded_at"] > rows[k]["loaded_at"]:
            rows[k] = r
    matched = {(r["date"], r["platform"], r["account_id"], r["ad_id"], r["placement"] or ""): r["content_code"]
               for r in PAID}
    out = []
    for k, r in rows.items():
        cc = matched.get(k)
        out.append(dict(date=d(int(r["date"][-2:])), platform=r["platform"], account_id=r["account_id"],
                        ad_id=r["ad_id"], spend=r["spend"], impressions=r["impressions"], views_1s=r["views_1s"],
                        views_6s=r["focused_6s"], code=cc, match_state="matched" if cc else "other"))
    return out


def base_check_state():
    rdg = []
    for n, byd in TT.items():
        for rd, v in byd.items():
            if v == "no item":
                continue
            rdg.append(dict(code=code(n), date=d(rd), views=v[0] if isinstance(v, tuple) else None, flag=None))
    for n, byd in IG.items():
        for rd, v in byd.items():
            rdg.append(dict(code=code(n), date=d(rd), views=v[0],
                            flag="other post" if (n == 19 and rd == 13) else None))
    sent = {}
    for src in (TT, IG):
        for n, byd in src.items():
            for rd in byd:
                sent[d(rd)] = sent.get(d(rd), 0) + 1
    copied = _copied_rows()
    days = []
    day = START
    while day <= LAST_RD:
        c = campaign_row(day)
        days.append(dict(date=day, impressions=c["imp"], views_organic=c["vorg"], views_paid=c["vpaid"],
                         views_not_split=c["not_split"]))
        day += timedelta(days=1)
    shots = {code(p["n"]): [(p["X"] + timedelta(days=7), p["AF"], "day 7")] for p in P if p["AF"] is not None}
    boosted = {"TikTok": any(PLATFORM[n] == "tiktok" and (PBYN[n]["AB"] == "Yes" or has_ad(n)) for n in MATCHED),
               "Meta": any(PLATFORM[n] == "instagram" and (PBYN[n]["AB"] == "Yes" or has_ad(n)) for n in MATCHED)}
    return dict(today=d(15), campaign_days=days, readings=rdg, sent=sent, paid_copy=copied,
                paid_source=_copy.deepcopy(copied),
                complete_to={"TikTok": COMPLETE_TO["tiktok"], "Meta": COMPLETE_TO["instagram"]},
                screenshots=shots, boosted_live=boosted)


CHECK_STATE = base_check_state()
CHECKS_BASE = nightly_checks(CHECK_STATE)

# The three mornings, for the two checks that depend on the night: C3 (that night's readings) and C5 (today and
# complete_to after that morning's paid copy: TikTok and Meta to 12, 13, then TikTok 14 and Meta still 13)
MORNING_CT = {1: (d(12), d(12)), 2: (d(13), d(13)), 3: (d(14), d(13))}
CHECKS_BY_MORNING = []
for m in (1, 2, 3):
    rd = MORNINGS[m] - timedelta(days=1)
    S = _copy.deepcopy(CHECK_STATE)
    S["readings"] = [r for r in S["readings"] if r["date"] <= rd]
    S["sent"] = {k: v for k, v in S["sent"].items() if k <= rd}
    S["today"] = MORNINGS[m]
    S["complete_to"] = {"TikTok": MORNING_CT[m][0], "Meta": MORNING_CT[m][1]}
    S["campaign_days"] = []
    S["paid_copy"] = S["paid_source"] = []
    S["screenshots"] = {}
    CHECKS_BY_MORNING.append((m, rd, nightly_checks(S)))


def _case(cid, check, words, where, change, mutate):
    S = _copy.deepcopy(CHECK_STATE)
    mutate(S)
    res = nightly_checks(S)
    return dict(id=cid, check=check, what_changes=words, where=where, change=change,
                now=S["today"].isoformat(),
                expected_data_check_failed=[dict(subject=r["subject"], detail=r["detail"], urgent=r["urgent"])
                                            for r in res])


def _set(rows, match, **kw):
    hit = [r for r in rows if all(r[k] == v for k, v in match.items())]
    assert len(hit) == 1, (match, len(hit))
    hit[0].update(kw)


CHECK_CASES = [
    _case("check-C1", "C1", "The stored campaign_daily row of 14 January 2027 says views_paid 312,000 instead of "
          "302,000 (a merge fault), read by the checks after the rebuild.", "table",
          {"table": "campaign_daily", "where": {"mp_code": MP, "date": "2027-01-14"}, "set": {"views_paid": 312000},
           "when": "after the merge rebuilds the campaign, before the checks run"},
          lambda S: _set(S["campaign_days"], {"date": d(14)}, views_paid=312000)),
    _case("check-C2", "C2", "The third morning's TikTok answer gives " + code(3) + " playCount 70,000 instead of "
          "88,000 (75,000 the day before).", "fixture",
          {"file": "apify/morning-3-tiktok.json", "where": {"webVideoUrl": norm(PBYN[3]["Y"])},
           "set": {"playCount": 70000}, "when": "before the jobs run"},
          lambda S: _set(S["readings"], {"code": code(3), "date": d(14)}, views=70000)),
    _case("check-C3", "C3", "The third morning's Instagram run succeeds but returns no items (3 links sent).",
          "fixture", {"file": "apify/morning-3-instagram.json", "replace_with": [], "when": "before the jobs run",
                      "note": "the fetcher also raises read_failed for the three Instagram pieces by its own rules; "
                              "this case asserts only data_check_failed"},
          lambda S: S.update(readings=[r for r in S["readings"]
                                       if not (r["date"] == d(14) and PLATFORM[n_from(r["code"])] == "instagram")])),
    _case("check-C4", "C4", "The paid_ad_daily row of tt-ad-1001 for 12 January 2027 is deleted after the paid "
          "copy (a copy that lost a row).", "table",
          {"table": "paid_ad_daily", "delete": {"ad_id": "tt-ad-1001", "date": "2027-01-12"},
           "when": "after the paid copier, before the merge"},
          lambda S: S.update(paid_copy=[r for r in S["paid_copy"]
                                        if not (r["ad_id"] == "tt-ad-1001" and r["date"] == d(12))])),
    _case("check-C5", "C5", "The checks run on 17 January 2027 with nothing newer loaded (Ian's load stopped).",
          "now", {"now": "2027-01-17T00:45:00+07:00", "when": "the merge after the fetcher on that night"},
          lambda S: S.update(today=d(17))),
    _case("check-C6", "C6", "The paid source gives tt-ad-1001 on 14 January 2027 focused_6s 300,000 instead of "
          "5,000.", "fixture",
          {"file": "paid-source.json", "where": {"ad_id": "tt-ad-1001", "date": "2027-01-14"},
           "set": {"focused_6s": 300000}, "when": "before the jobs run"},
          lambda S: [_set(rows, {"ad_id": "tt-ad-1001", "date": d(14)}, views_6s=300000)
                     for rows in (S["paid_copy"], S["paid_source"])]),
    _case("check-C7", "C7", "A fetched reading of " + code(21) + " for 13 January 2027 (its day 7) is added with "
          "25,000 views; the creator's day 7 screenshot says 33,000.", "table",
          {"table": "post_readings", "insert": {"content_code": code(21), "reading_date": "2027-01-13",
                                                "source": "apify", "views": 25000,
                                                "apify_run_id": "case-C7", "raw": {}},
           "when": "after the fetcher, before the merge"},
          lambda S: S["readings"].append(dict(code=code(21), date=d(13), views=25000, flag=None))),
]


# ---------------------------------------------------------------------------------------------------------------
# 8. KNOWN-TOTALS.md
# ---------------------------------------------------------------------------------------------------------------
def f(v, dp=0):
    if v is None:
        return "empty"
    if isinstance(v, bool):
        return "yes" if v else "no"
    if isinstance(v, float) and dp:
        return f"{v:,.{dp}f}"
    if isinstance(v, float):
        return f"{v:,.0f}" if v.is_integer() else (f"{v:,.2f}" if abs(v) >= 1000 else f"{v:,.4f}")  # rupiah: 2 decimals
    return f"{v:,}" if isinstance(v, int) else str(v)


L = []
w = L.append
w("# KOL Reporting: known totals of the invented test campaign")
w("")
w("Step 1e-2, 17 December 2026, written by Abhishek's Claude (build manager) with `test/tools/make_fixtures.py`, "
  "which also wrote `test/fixtures/`. Every name, code, link and figure is invented (Demo data). Specification: "
  "`docs/SPEC-DATA-JOBS.md` version 0.9 (the nightly checks of section 6 from 0.5; creator fees spread in sections "
  "2, 3 and 7 from 0.6; paid states and the run times checked in step 1e-5, 0.7; workbook version 0.8 in section 8 "
  "from 0.9).")
w("")
w("Every build of the jobs runs the three mornings below on the fixtures and must give exactly these figures. A "
  "figure that does not match is a fault in the build, or a question for the build manager; it is never fixed by "
  "editing this file or the fixtures (guide G5).")
w("")
w("## How to run the three mornings")
w("")
w("Settings: `test/fixtures/settings.json` (split on). LinkTrace: `linktrace-codes.json`. \"Now\" is set by the test, "
  "in Jakarta time.")
w("")
w("| Morning | Sheet reader | Fetcher (reading date) | Paid copier | Then |")
w("|---|---|---|---|---|")
w(f"| 1 | 13 January 2027 00:05: `sheets/{SHEET_A}-morning-1.json`, `sheets/{SHEET_C}.json` | 00:15 (12 January): "
  "`apify/morning-1-*.json` | 08:30, after `load-20270113` (rows with loaded_at up to 13 January 08:10) | fetcher after the sheet reader, merge after the fetcher and the paid copier (spec G17) |")
w(f"| 2 | 14 January 2027 00:05: `sheets/{SHEET_A}-morning-2.json`, sheet C again | 00:15 (13 January); Instagram "
  "run 1 still RUNNING at 00:45, aborted, run 2 answers | 08:00, after `load-20270114b` (`load-20270114a` failed, "
  "ignored) | fetcher after the sheet reader, merge after the fetcher and the paid copier (spec G17) |")
w(f"| 3 | 15 January 2027 00:05: `sheets/{SHEET_A}-morning-3.json` (C010 dropped, row 23 emptied), sheet C again | "
  "00:15 (14 January) | 12:00, after `load-20270115` (TikTok rows only) | fetcher after the sheet reader, merge after the fetcher and the paid copier (spec G17) |")
w("")
w("The sheet cases in `sheet-cases.json` are run separately, each on its own copy of morning 1.")
w("")
w("## 1. Tables after the third morning")
w("")
w("| Table | Rows | Detail |")
w("|---|---|---|")
w(f"| campaigns | 1 | {MP}: state live, workbook 0.7, impressions target 2,000,000, organic share min 0.20, pace band "
  "0.10, live on 8 January 2027, last read ok. MP-2701-911 and MP-2701-921 have no row (never read) |")
w("| creators | 4 | tt_alpha, tt_bravo, ig_charlie, ig_delta (tt_echo is Waiting client: not stored) |")
w(f"| paid_lines | 3 | {DP}-S01 and -S02 in LinkTrace; {DP}-S04 with in_linktrace no. Social plan row 34 refused |")
w("| pieces | 20 | Pieces rows 5 to 25 less row 22 (refused) |")
pieces_tbl = [
    (1, "matched", "ok", "linktrace", "no", ""), (2, "matched", "ok", "linktrace", "no", ""),
    (3, "matched", "ok", "sheet", "no", ""), (4, "matched", "ok", "linktrace", "no", ""),
    (5, "matched", "ok", "linktrace", "no", ""), (6, "matched", "ok", "linktrace", "no", ""),
    (7, "matched", "ok", "linktrace", "no", ""), (8, "matched", "no link", "", "no", "a story: proof link only; not flagged as posted with no link"),
    (9, "matched", "no link", "", "no", ""), (10, "matched", "ok", "linktrace", "yes", "dropped_on 14 January 2027"),
    (11, "creator not approved", "no link", "", "no", "not posted"), (12, "matched", "wrong platform", "linktrace", "no", ""),
    (13, "matched", "used twice", "linktrace", "no", ""), (14, "matched", "used twice", "linktrace", "no", ""),
    (15, "matched", "no link", "", "no", "not posted"), (16, "creator differs", "ok", "linktrace", "no", ""),
    (17, "not in linktrace", "ok", "sheet", "no", ""), (19, "missing from sheet", "ok", "linktrace", "no", "kept: has readings"),
    (20, "matched", "ok", "linktrace", "no", ""), (21, "matched", "no link", "", "no", "screenshot views from 13 January"),
]
w("")
w("Pieces after the third morning:")
w("")
w("| Content code | match_state | link_state | link_source | dropped | Note |")
w("|---|---|---|---|---|---|")
for n, ms, ls, src, dr, note in pieces_tbl:
    w(f"| {code(n)} | {ms} | {ls} | {src or 'empty'} | {dr} | {note} |")
w("")

# post_readings
pr_rows, with_fig, err_rows = 0, 0, 0
for m in (1, 2, 3):
    rd = MORNINGS[m].day - 1
    for n, byd in TT.items():
        if rd in byd and byd[rd] != "no item":
            pr_rows += 1
            if byd[rd] == "error":
                err_rows += 1
            else:
                with_fig += 1
    for n, byd in IG.items():
        if rd in byd:
            pr_rows += 1
            with_fig += 1
cost = sum(r["usageTotalUsd"] for r in runs)
w("| Table | Rows | Detail |")
w("|---|---|---|")
w(f"| post_readings | {pr_rows} | {with_fig} with figures, {err_rows} errors only (C020 on all three days, C002 on 13 "
  "January). Flags: C003 handle differs (3 rows); C004 posting day differs (2 rows); C019 on 13 January other post "
  "(1 row). C006: likes empty and likes_hidden yes (3 rows). C004 has no row for 12 January (no item came back) |")
w(f"| fetch_runs | {len(runs)} | links_sent, answered (an item came back), failed (no figures): morning 1 TikTok "
  "6, 5, 2 (C004 no item, C020 error), unmatched_items 1; Instagram 4, 4, 0. Morning 2 TikTok 6, 6, 2 (C002, C020 "
  "errors); Instagram attempt 1 aborted at the 30-minute check (4 sent, none read), attempt 2 4, 4, 0. Morning 3 "
  "TikTok 5, 5, 1 (C020); Instagram 3, 3, 0. "
  f"Total cost_usd {cost:.4f} |")

ours = {}
for r in paid:
    k = (r["date"], r["platform"], r["account_id"], r["ad_id"], r["placement"] or "")
    if r["ad_id"] == "tt-ad-7001":
        continue
    ours.setdefault(k, []).append(r)
states = {}
for k, rs in ours.items():
    ad = k[3]
    st = {"tt-ad-1001": "matched", "tt-ad-1004": "matched", "tt-ad-1002": "code unknown", "tt-ad-1003": "unmatched",
          "meta-ad-2001": "facebook placement" if k[4] == "facebook" else "matched"}[ad]
    states[st] = states.get(st, 0) + 1
w(f"| paid_ad_daily | {len(ours)} | " + ", ".join(f"{v} {k}" for k, v in sorted(states.items())) +
  ". tt-ad-1001: 7 days, content code C001 on all of them (named with the code from 10 January); its 10 January key "
  "kept once with duplicate_rows 2 and spend Rp 2,100,000. tt-ad-7001 (another brand) is not copied |")
w("| unmatched_ads | 3 | tt-ad-1002 code unknown (spend to date Rp 1,200,000); tt-ad-1003 no content code "
  "(Rp 600,000); tt-ad-1004 no set-up code (Rp 1,500,000; still counted for C002) |")
w("| paid_loads | 2 | TikTok complete_to 14 January 2027, has_views_1s yes; Meta complete_to 13 January 2027, "
  "has_views_1s yes, has_placement yes; last load load-20270115 |")
w(f"| sheet_reads | 6 | {MP}: 3 ok. MP-2701-921: 3 not read, reason S1 (version 0.5) |")
w("")
w("Open issues after the third morning (kind: subject):")
w("")
issues = [
    ("no_sheet_linked", "MP-2701-911"), ("sheet_not_read", "MP-2701-921 (S1)"),
    ("code_does_not_match_row", "Pieces row 22"), ("code_does_not_match_row", "Social plan row 34"),
    ("not_in_linktrace", code(17)), ("setup_not_in_linktrace", f"{DP}-S04"), ("creator_differs", code(16)),
    ("creator_not_approved", code(11)), ("missing_from_sheet", code(19)), ("dropped", code(10)),
    ("link_only_in_sheet", code(3)), ("link_differs", code(4)), ("bad_link", code(12) + " (wrong platform)"),
    ("bad_link", code(13) + " (used twice)"), ("bad_link", code(14) + " (used twice)"),
    ("posted_no_link", code(9)), ("posted_no_link", code(21)), ("boost_paid_line_unknown", code(15)),
    ("read_failed", code(20) + " (urgent: three days)"), ("handle_differs", code(3)),
    ("posting_day_differs", code(4)), ("boost_mismatch", code(2) + " (ad tt-ad-1004, piece not marked Boosted)"),
    ("duplicate_paid_rows", "tt-ad-1001, 10 January 2027"), ("boosted_no_ad", code(7)),
    ("organic_below_zero", code(5) + " (12 January 2027)"),
]
issues += [("data_check_failed", f"{r['subject']} ({r['detail']})") for r in CHECKS_BASE]  # spec 0.5, M14
w("| # | Kind | Subject |")
w("|---|---|---|")
for i, (k, s) in enumerate(issues, 1):
    w(f"| {i} | {k} | {s} |")
w("")
w("Closed by the third morning: read_failed C004 (morning 1, read on morning 2), read_failed C002 (morning 2, read "
  "on morning 3), link_points_elsewhere C019 (morning 2; not fetched on morning 3). data_check_failed C3 was raised "
  "on morning 1 and is still open (section 6). Not raised by these fixtures: "
  "sheet_not_read for S2 to S6 and Google 403 (the sheet cases), paid_copy_failed and merge_failed (only when a "
  "fault is injected).")
w("")
w("## 2. piece_daily on 14 January 2027")
w("")
w("| Piece | views_total | source | paid_state | views_paid | views_organic | eng_total | eng_paid | eng_organic | "
  "paid_spend_rp | creator_cost_rp |")
w("|---|---|---|---|---|---|---|---|---|---|---|")
for n in MATCHED:
    r = PR.get((n, d(14)))
    if not r:
        continue
    w(f"| {code(n)} | {f(r['views'])} | {r['src']} | {r['state']} | {f(r['vpaid'])} | {f(r['vorg'])} | "
      f"{f(r['eng'])} | {f(r['epaid'])} | {f(r['eorg'])} | {f(r['spend'])} | {f(r['cost'])} |")
w("")
w("Not on 14 January: C010 (dropped; its rows run 9 to 13 January), C015 (not posted). Other days that test a "
  "rule:")
w("")
w("| Piece and day | What it shows |")
w("|---|---|")
for n, dd, note in [(5, 12, "paid views to date exceed the total: check"), (5, 13, "paid in"),
                    (7, 12, "Meta covers the day and no ad: boosted with no ad"),
                    (2, 13, "the 13 January read failed: the 12 January reading carries"),
                    (21, 12, "screenshot not yet due (day 7 is 13 January)"), (21, 13, "screenshot views"),
                    (10, 13, "last day of the dropped piece")]:
    r = PR[(n, d(dd))]
    w(f"| {code(n)}, {dd} January | views {f(r['views'])} ({r['src']}), {r['state']}, organic {f(r['vorg'])}: {note} |")
w("")
w("## 3. campaign_daily for " + MP)
w("")
w("5 to 11 January: no reading yet, so impressions, every view and engagement figure, the engagement rates, "
  "cpv_organic, cpv_paid, cpv_blended, organic_share, goal_elapsed, pace and status are empty (spec M8, M9). "
  "pieces_planned, time_elapsed and paid_complete are filled every day; pieces_posted, creator_spend_rp, "
  "paid_spend_rp, views_paid_6s, thruplays, ad_impressions, cost_per_6s and cost_per_thruplay count from each piece's posting day (spec M4, M6; creator fees spread from the posting day to "
  "18 January); on 11 January they are " + f"{campaign_row(d(11))['posted']} pieces, creator spend Rp "
  + f(campaign_row(d(11))["creator"]) + ", paid spend Rp " + f(campaign_row(d(11))["pspend"]) + " and "
  + f(campaign_row(d(11))["f6"]) + " 6-second views. Every day is in `test/seed/test-campaign.json`. "
  "From 12 January:")
w("")
cols = [("pieces_planned", "planned"), ("pieces_posted", "posted"), ("impressions", "imp"), ("views_organic", "vorg"),
        ("views_paid", "vpaid"), ("views_not_split", "not_split"), ("views_paid_6s", "f6"), ("thruplays", "thru"),
        ("ad_impressions", "ad_impr"), ("eng_organic", "eorg"), ("eng_paid", "epaid"), ("eng_blended", "eblend"),
        ("er_organic", "er_o"), ("er_paid", "er_p"), ("er_blended", "er_b"), ("creator_spend_rp", "creator"),
        ("paid_spend_rp", "pspend"), ("cpv_organic", "cpv_o"), ("cpv_paid", "cpv_p"), ("cpv_blended", "cpv_b"),
        ("cost_per_6s", "c6"), ("cost_per_thruplay", "cthru"), ("organic_share", "org_share"), ("time_elapsed", "te"), ("goal_elapsed", "ge"),
        ("pace", "pace"), ("status", "status"), ("paid_complete", "paid_complete")]
rows = [campaign_row(d(x)) for x in (12, 13, 14)]
w("| Column | 12 January | 13 January | 14 January |")
w("|---|---|---|---|")
for label, k in cols:
    vals = []
    for r in rows:
        v = r[k]
        if isinstance(v, float) and k in ("er_o", "er_p", "er_b", "te", "ge", "pace", "org_share"):
            vals.append(f"{v:.4f}")
        elif isinstance(v, float):
            vals.append(f"{v:,.2f}")
        else:
            vals.append(f(v))
    w(f"| {label} | " + " | ".join(vals) + " |")
w("")
w("Rates and costs are shown to 4 and 2 decimals; a build compares them to at least that many.")
w("")
w("## 4. The same campaign with the split off (split_on false)")
w("")
w("Every piece that is boosted or has a matched ad is `paid not yet in`, so `boosted_no_ad` (" + code(7) + ") and "
  "`organic_below_zero` (" + code(5) + ") are not raised. The figures below change; impressions, spend, 6-second "
  "views, ThruPlays, ad impressions, the blended cost per view, cost per 6-second view, cost per ThruPlay, pace and "
  "paid_complete are as in section 3.")
w("")
w("| Column | 12 January | 13 January | 14 January |")
w("|---|---|---|---|")
rows_off = [campaign_row(d(x), split_on=False) for x in (12, 13, 14)]
for label, k in [("views_organic", "vorg"), ("views_paid", "vpaid"), ("views_not_split", "not_split"),
                 ("eng_organic", "eorg"), ("eng_paid", "epaid"), ("eng_blended", "eblend"), ("er_organic", "er_o"),
                 ("er_paid", "er_p"), ("er_blended", "er_b"), ("cpv_organic", "cpv_o"), ("cpv_paid", "cpv_p"),
                 ("organic_share", "org_share")]:
    vals = []
    for r in rows_off:
        v = r[k]
        vals.append(f"{v:.4f}" if isinstance(v, float) and k in ("er_o", "er_p", "er_b", "org_share") else (f"{v:,.2f}" if isinstance(v, float) else f(v)))
    w(f"| {label} | " + " | ".join(vals) + " |")
w("")
w("## 5. Run twice")
w("")
w("Running any job a second time straight after the first, with the same inputs and the same \"now\", changes no "
  "row of any table except `job_runs` and `sheet_reads`, which gain one row per run (spec G10; ruling R2, step 1e-7, "
  "18 December 2026).")
w("")
w("## 6. The nightly accuracy checks (spec part 14.2)")
w("")
w("The merge runs checks C1 to C7 after rebuilding the campaign (spec M14). On the invented campaign, after the "
  "third morning (today 15 January 2027):")
w("")
def c6_text():
    parts = []
    for cc in sorted({r["code"] for r in CHECK_STATE["paid_copy"] if r["code"]}):
        rs = [x for x in CHECK_STATE["paid_copy"] if x["code"] == cc]
        pl, im, f6 = (sum((x[k] or 0) for x in rs) for k in ("views_1s", "impressions", "views_6s"))
        six = f"6-second {f6:,}" if rs[0]["platform"] == "TikTok" else "no 6-second figure (Meta)"
        parts.append(f"{cc[-4:]}: paid plays {pl:,} of {im:,} ad impressions, {six}")
    return "; ".join(parts)


fired = {r["check"]: r for r in CHECKS_BASE}
why = {
    "C1": "impressions equal organic + paid + not split on every day from 12 January (5 to 11 January have no "
          "impressions and are skipped)",
    "C2": "no fetched reading falls more than 5% from the piece's previous one (" + code(2) + " is compared with "
          "12 January across its failed 13 January read; " + code(19) + "'s other post reading is left out)",
    "C3": "",
    "C4": "paid_ad_daily and v_paid_source agree: TikTok Rp " + f"{sum(r['spend'] for r in CHECK_STATE['paid_copy'] if r['platform'] == 'TikTok'):,}"
          + " to 14 January, Meta Rp " + f"{sum(r['spend'] for r in CHECK_STATE['paid_copy'] if r['platform'] == 'Meta'):,}"
          + " to 13 January (one row per key: tt-ad-1001's duplicated 10 January key counts once, Rp 2,100,000)",
    "C5": "TikTok complete_to is 1 day old and Meta's 2 days old; a check fires only above 2",
    "C6": c6_text(),
    "C7": code(21) + " has a day 7 screenshot (13 January) but no link, so no fetched reading to compare; no "
          "other piece has a screenshot",
}
w("| Check | Fires? | Subject | Detail or why not |")
w("|---|---|---|---|")
for c in ("C1", "C2", "C3", "C4", "C5", "C6", "C7"):
    if c in fired:
        r = fired[c]
        w(f"| {c} | yes{' (urgent)' if r['urgent'] else ''} | {r['subject']} | {r['detail']} |")
    else:
        w(f"| {c} | no | | {why[c]} |")
w("")
w("By morning, for the two checks that depend on the night (C1, C2, C4, C6 and C7 fire on no morning):")
w("")
w("| Morning | Reading date | C3 | C5 |")
w("|---|---|---|---|")
for m, rd, res in CHECKS_BY_MORNING:
    c3 = next((r for r in res if r["check"] == "C3"), None)
    c5 = [r for r in res if r["check"] == "C5"]
    state = ("raised" if m == 1 else "kept open, detail updated") if c3 else "closed"
    c3t = f"fires, {state}: {c3['detail']}" + (" (urgent)" if c3["urgent"] else "") if c3 else "passes"
    w(f"| {m} ({longd(MORNINGS[m])}) | {longd(rd)} | {c3t} | {'; '.join(r['detail'] for r in c5) or 'passes'} |")
w("")
w("C3 counts the links sent that night (`fetch_runs.links_sent`, last attempt per platform) against that reading "
  "date's `post_readings` with views and no `other post` flag. On 13 January " + code(19) + "'s reading is an other "
  "post, so 7 of 10 (70.0%, not urgent: urgent is below 70%). The open issue is number "
  f"{len(issues)} in section 1.")
w("")
w("One case per check, each a change to the inputs or to a stored table with the issues it must raise, is in "
  "`test/fixtures/check-cases.json`:")
w("")
w("| Case | Change | data_check_failed raised |")
w("|---|---|---|")
for cs in CHECK_CASES:
    own = [e for e in cs["expected_data_check_failed"] if e["subject"].startswith(cs["check"])]
    w(f"| {cs['id']} | {cs['what_changes']} | " + "; ".join(
        f"{e['subject']}: {e['detail']}" + (" (urgent)" if e["urgent"] else "") for e in own) +
      (" (plus C3 as above)" if cs["check"] != "C3" else "") + " |")

# 7. Every figure over a date range (step 2j-5, docs/METRICS.md part 2.6, rules R1 to R6), worked out here from the
# reference model's piece days, apart from the database function that the screens use.
def range_totals(d_from, d_to, platform=None):
    e = min(d_to, LAST_RD)
    t = dict(planned=0, posted_in=0, views=None, org=None, paid=None, ns=None, eo=None, eo_v=None, ep=None, ep_v=None,
             creator=None, spend=None, cost_org=None, missing=[])
    def add(k, v):
        if v is not None:
            t[k] = (t[k] or 0) + v
    for n in MATCHED:
        if n in DROPPED_ON or (platform and PLATFORM[n] != platform):
            continue
        t["planned"] += 1
        p = PBYN[n]
        if not p["X"] or p["X"] > e or e < d_from:
            continue
        end = PR[(n, e)]
        zero = p["X"] >= d_from
        base = None if zero else PR.get((n, d_from - timedelta(days=1)))
        if not zero and (base is None or base["views"] is None):
            if end["views"] is not None:
                t["missing"].append(n)
            base = None
        b = base or dict(views=0, vorg=0, vpaid=0, eorg=0, epaid=0, spend=0)
        def diff(k):
            if end[k] is None or b[k] is None:
                return None
            return end[k] - b[k]
        dv, do, dp = diff("views"), diff("vorg"), diff("vpaid")
        deo, dep = diff("eorg"), diff("epaid")
        add("views", dv)
        add("org", do)
        add("paid", dp)
        if dv is not None and do is None:
            add("ns", dv)
        if do is not None and deo is not None:
            add("eo", deo); add("eo_v", do)
        if end["state"] == "paid in" and dp is not None and dep is not None:
            add("ep", dep); add("ep_v", dp)
        if zero:
            t["posted_in"] += 1
            dc = end["cost"]
        else:  # the fee's share of the days in the range (M6): running total at the end less the day before
            raw = PR.get((n, d_from - timedelta(days=1)))
            dc = None if end["cost"] is None else round(end["cost"] - ((raw or {}).get("cost") or 0), 2)
        add("creator", dc)
        if do is not None:
            add("cost_org", dc)
        add("spend", end["spend"] - (b["spend"] or 0))
    return t


RANGE = (d(13), d(14))
RT = range_totals(*RANGE)
RT_TT = range_totals(*RANGE, platform="tiktok")
RT_IG = range_totals(*RANGE, platform="instagram")
w("")
w("## 7. A date range: 13 to 14 January 2027 (step 2j-5)")
w("")
w("Each piece's figures in the range are its running totals on 14 January less those on 12 January; a piece posted "
  "in the range starts from 0; organic, paid and engagements count only when known on both days; creator spend "
  "is the fees' share of the range's days, each fee spread from its posting day to 18 January (docs/METRICS.md part 2.6, R1 to R6, M6). With no range the figures are "
  "section 3's for 14 January.")
w("")
w("| Figure | Campaign | TikTok | Instagram |")
w("|---|---|---|---|")
for lab, k in [("Pieces in the sums", "planned"), ("Posted in the range", "posted_in"), ("Views", "views"),
               ("Organic", "org"), ("Paid", "paid"), ("Not split", "ns"), ("Organic engagements", "eo"),
               ("Organic views behind the engagement rate", "eo_v"), ("Paid engagements", "ep"),
               ("Creator spend (Rp)", "creator"), ("Creator spend behind organic cost per view (Rp)", "cost_org"),
               ("Paid spend (Rp)", "spend")]:
    w(f"| {lab} | {f(RT[k])} | {f(RT_TT[k])} | {f(RT_IG[k])} |")
w("")
w("Counted from 0 because the piece has no reading on 12 January (rule R3): " +
  ", ".join(code(n) for n in sorted(RT["missing"])) + ".")
w("")
w("## 8. Workbook version 0.8: morning 1 read from a v0.8 copy (step 1e-8)")
w("")
w(f"The sheet reader on `sheets/{SHEET_A}-morning-1-v0.8.json` (13 January 2027 00:05; spec 0.9, rules S1, S3, R11, "
  "R12 and 3.3a) gives the same rows as on the v0.7 copy of morning 1 (sheet reader only, before the fetcher), "
  "except for what this section lists. Labels: `test/fixtures/template-headers-v0.8.json`.")
w("")
w("| Table | What differs from the v0.7 copy |")
w("|---|---|")
w(f"| campaigns | workbook_version 0.8; thruplay_rate 0.25 (I12); paid_thruplay_target 400,000 (N12); thruplay_plan "
  "325,000 (AA62); planned_cost_per_thruplay_rp 80 (S12). Every other column the same |")
w("| paid_lines | The three rows below. Social plan row 34 is refused as before: O says `Line 07`, expected `Line 03` "
  "(issue code_does_not_match_row, Social plan row 34) |")
w("| paid_line_codes | Two rows, from the LinkTrace tab (source `linktrace tab`): " + f"{DP}-S01 on line 1 (tab row 18) "
  f"and {DP}-S02 on line 2 (tab row 19), both in_linktrace yes, with the tab's campaign and ad group names. "
  f"{DP}-S04 (tab row 20) is `Not done`: not a code yet, not stored |")
w("| pieces | Same 19 rows and states; paid_line holds the typed `Line 01`, `Line 02`, `Line 09`; paid_line_no 1 for "
  f"{code(1)}, 2 for {code(5)} and {code(7)}, empty for {code(15)} (issue boost_paid_line_unknown, as before) |")
w(f"| issues | setup_not_in_linktrace for {DP}-S04 is not raised; no_setup_code `Line 04` is raised instead (Digital "
  "ops: line 4 has a budget, the campaign is live, and the LinkTrace tab has no recorded code for it). Every other "
  "issue the same |")
w("| sheet_reads | workbook_version 0.8 |")
w("")
w("| Line | Row | Platform | Buying | setup_code | Cost per view (Rp) | Cost per ThruPlay (Rp) | 1-second views planned "
  "| 6-second views planned | ThruPlay rate | ThruPlays planned | Buying exception | Campaign and ad group name | "
  "in_linktrace | line_check |")
w("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
w(f"| 1 | 32 | tiktok | CPV | {DP}-S01 | 50 | | 1,600,000 | 400,000 | | | | empty | yes | OK |")
w(f"| 2 | 33 | instagram | CPV | {DP}-S02 | | 80 | 1,000,000 | | 0.25 | 250,000 | | empty | yes | OK |")
w("| 4 | 35 | instagram | RF | empty | 10 | | 300,000 | | 0.25 | 75,000 | | empty | no | OK |")
w("")
w("Line 2 is Instagram Views bought on CPV: N is the cost per ThruPlay, so planned_cost_per_view_rp is empty and J "
  "(20,000,000 / 80 / 0.25 = 1,000,000) is unchanged, which keeps every planned view figure of sections 1 to 7. "
  "AA62 = 250,000 + 75,000; S12 = 20,000,000 / 250,000.")
w("")
w("Variations, each on its own copy of this file:")
w("")
w("| Change | Expected |")
w("|---|---|")
w(f"| LinkTrace tab row 20 ({DP}-S04) J `Done` | {DP}-S04 stored on line 4 with in_linktrace no (it is not in "
  f"`linktrace-codes.json`); paid line 4 setup_code {DP}-S04, in_linktrace no; issue setup_not_in_linktrace "
  f"{DP}-S04; no no_setup_code |")
w(f"| A second tab row for line 1: `Set-up code`, {DP}-S03, `Social plan`, `32`, J `Done` (and {DP}-S03 added to "
  "LinkTrace as SETUP under the DP code) | Line 1 has two codes in paid_line_codes; paid_lines.setup_code stays "
  f"{DP}-S01 (the first on the tab) |")
w("| Campaign B48 `Planning` | No no_setup_code (raised only for a live campaign) |")
w("| Flow A1 says `version 1.0` | Not read: `not read: workbook version ... is not 0.6, 0.7, 0.8 or 0.9` (0.9 is read from step 4h-9) |")
w("| Social plan O23 says `Set-up code (made here)` (a v0.7 label in a v0.8 file) | Not read: `not read: Social plan "
  "O23 says Set-up code (made here), expected Paid line (number)` |")
w("")
w("### The ThruPlay plan on the screens (step 2j-7, K39)")
w("")
_te = lambda day: min(1, ((day - START).days + 1) / ((END - START).days + 1))
_aa = SOCIAL_08["AA62"]
_lines_thru = sum(v.get("AA", 0) for v in PL_08.values())
_t14, _t12 = campaign_row(d(14))["thru"], campaign_row(d(12))["thru"]
_p14, _pr = _aa * _te(d(14)), _aa * (_te(d(14)) - _te(d(12)))
w("The test campaign (a v0.7 workbook) given its v0.8 copy's plan: campaigns.thruplay_plan " + f"{_aa:,}" + " and paid "
  "lines 2 and 4 planned ThruPlays 250,000 and 75,000 (sum " + f"{_lines_thru:,}" + "). The plan to date, or in the "
  "range, is the plan times the share of the campaign's days (as the 6-second plan, K38). ThruPlays are Meta's, so the "
  "Instagram platform shows the campaign's figures and TikTok shows no ThruPlay plan.")
w("")
w("| Selection | ThruPlays | Plan | Plan to date or in the range | Share of that plan |")
w("|---|---|---|---|---|")
w(f"| No plan (the v0.7 test campaign as loaded) | {_t14:,} | none | none | none: 'no ThruPlay plan in this workbook (added in version 0.8)' |")
w(f"| Campaign, to 14 January | {_t14:,} | {_aa:,} | {round(_p14):,} | {_t14 / _p14 * 100:.1f}% |")
w(f"| Campaign, 13 to 14 January | {_t14 - _t12:,} | {_aa:,} | {round(_pr):,} | {(_t14 - _t12) / _pr * 100:.1f}% |")
w(f"| Instagram, to 14 January | {_t14:,} | {_lines_thru:,} | {round(_lines_thru * _te(d(14))):,} | {_t14 / (_lines_thru * _te(d(14))) * 100:.1f}% |")
w("| TikTok, to 14 January | 0 | none | none | none |")
w("")
write("check-cases.json", {
    "about": ("Demo data. One case per nightly accuracy check (spec part 14.2), each applied on its own to the "
              "fixtures of the three mornings. 'where' says whether the change goes into an input file before the jobs "
              "run, into a stored table between two jobs, or into the time the checks run. "
              "'expected_data_check_failed' is every open data_check_failed issue the case must leave for " + MP +
              " (other issue kinds are as test/KNOWN-TOTALS.md section 1, except where 'note' says)."),
    "spec_version": "0.7",
    "base_expected_data_check_failed": [dict(subject=r["subject"], detail=r["detail"], urgent=r["urgent"])
                                        for r in CHECKS_BASE],
    "cases": CHECK_CASES})
with open(os.path.join(ROOT, "test", "KNOWN-TOTALS.md"), "w") as fh:
    fh.write("\n".join(L) + "\n")


# ---------------------------------------------------------------------------------------------------------------
# 9. The test campaign seed (spec 0.3, part 13): the end state after the third morning, table by table
# ---------------------------------------------------------------------------------------------------------------
import re as _re

SEED_LOADED = wib(15, 12, 0)   # the state as it stands after the third morning's paid copy and merge


def n_of(cc):
    return int(cc[-3:])


def link_of(p):
    if p["lt_link"]:
        return norm(p["lt_link"])
    return norm(p["Y"]) if p["Y"] else None


tbl = {n: (ms, ls, src, dr) for n, ms, ls, src, dr, _ in pieces_tbl}
post_ids = {}
for n, byd in TT.items():
    for rd in sorted(byd):
        if isinstance(byd[rd], tuple) and n not in post_ids:
            post_ids[n] = link_of(PBYN[n]).rsplit("/", 1)[1]
for n, byd in IG.items():
    post_ids.setdefault(n, link_of(PBYN[n]).rsplit("/", 1)[1])

seed = {
    "about": ("Demo data. The invented test campaign " + MP + " as the four jobs leave it after the third morning of "
              "test/KNOWN-TOTALS.md, written by test/tools/make_fixtures.py from the same reference model. Loaded only "
              "into the test copy by `npm run load-test-campaign` (spec part 13). Not included: paid_loads, fetch_runs, "
              "sheet_reads and job_runs, which belong to the whole copy, and the two other fixture campaigns. Every "
              "issue's first_seen and last_seen is the third morning (15 January 2027): the seed does not replay when "
              "each issue was first raised."),
    "spec_version": "0.9",
    "campaign": MP,
    "tables": {},
}
T = seed["tables"]

T["campaigns"] = [dict(
    mp_code=MP, kc_code=KC, dp_code=DP, st_code=ST, client="Demo Client", brand="Demo Biscuit", brand_short="DemoBisc",
    title="Crunch Week", start_date=START.isoformat(), end_date=END.isoformat(), state="live",
    live_on=d(8).isoformat(), impressions_target=2000000, organic_views_target=400000, paid_views_target=1600000,
    paid_6s_target=400000, organic_share_min=0.2, pace_band=0.1, creator_budget_rp=60000000, paid_budget_rp=40000000,
    organic_er_target=0.05, sheet_file_id=SHEET_A, workbook_version="0.7", visible_to_brand=False,
    thruplay_rate=None, paid_thruplay_target=None, thruplay_plan=None, planned_cost_per_thruplay_rp=None,
    last_read_at=iso(wib(15, 0, 6)), last_read_result="ok", first_seen_at=iso(wib(13, 0, 6)), is_test_data=True)]

T["creators"] = [dict(mp_code=MP, creator_key=f"{h} | {plat.lower()}", handle=h, platform=plat.lower(), followers=fol,
                      tier=tier, size_group=AN, planned_views=Pv, planned_engagements=Qv, client_cost_rp=BS,
                      sheet_row=row)
                 for (row, h, plat, fol, tier, Pv, Qv, Vv, BS, Y, AN) in creators if Y == "Approved"]

T["paid_lines"] = [dict(mp_code=MP, line_no=row - 31, setup_code=O, platform=C.lower(), objective=E,
                        start_date=F.isoformat(), end_date=G.isoformat(), budget_rp=M, planned_cost_per_view_rp=N,
                        planned_views_1s=J, planned_views_6s=(L if L != "" else None), buying=V, campaign_name=W,
                        ad_group_name=X, in_linktrace=O in (f"{DP}-S01", f"{DP}-S02"), buying_exception=None,
                        thruplay_rate=None, planned_thruplays=None, planned_cost_per_thruplay_rp=None, line_check=None,
                        sheet_row=row)
                   for (row, C, E, F, G, J, K, L, M, N, O, V, W, X) in paid_lines if row != 34]
# A v0.6 or v0.7 sheet has one set-up code per line, in Social plan O (spec 3.3a)
T["paid_line_codes"] = [dict(setup_code=l["setup_code"], mp_code=MP, line_no=l["line_no"], in_linktrace=l["in_linktrace"],
                             campaign_name=l["campaign_name"], ad_group_name=l["ad_group_name"], source="social plan",
                             sheet_row=l["sheet_row"]) for l in T["paid_lines"]]
LINE_OF_CODE = {l["setup_code"]: l["line_no"] for l in T["paid_lines"]}

PL_END = {pl[10]: pl[4] for pl in paid_lines}
pieces_seed = []
for p in P:
    n = p["n"]
    if p["row"] == 22:
        continue
    ms, ls, src, dr = tbl[n]
    X = p["X"]
    stop = None
    if X:
        cands = [END + timedelta(days=1), X + timedelta(days=15)]
        if p["AB"] == "Yes" and p["AD"] in PL_END:
            cands.append(PL_END[p["AD"]])
        stop = max(cands).isoformat()
    last_I = p["I_m3"] if p["I_m3"] is not None else p["I"]
    last_AJ = p["AJ_m3"] if p["AJ_m3"] is not None else p["AJ"]
    pieces_seed.append(dict(
        content_code=code(n), mp_code=MP, creator_key=key(p["handle"]).lower(), piece_no=n, platform=PLATFORM[n],
        format=p["fmt"], duration_s=p["G"] if p["G"] != "" else None, brand_at_s=p["H"] if p["H"] != "" else None,
        planned_views=last_I if last_I != "" else None, posting_due=X.isoformat() if X else None,
        date_posted=X.isoformat() if X else None,
        post_link=link_of(p) if ls != "no link" else None, link_source=src or None, link_state=ls,
        lt_state="live" if p["in_lt"] else "not in linktrace", match_state=ms, boosted=p["AB"] == "Yes",
        boost_code=p["AC"] or None, paid_line=p["AD"] or None, paid_line_no=LINE_OF_CODE.get(p["AD"]),
        creative_name=f"KOL_{p['E']}_{p['G']}s_Brand@{p['H']}s" if p["fmt"] != "Story" else None,
        day7_views=p["AF"], day7_eng=p["AG"], day14_views=None, day14_eng=None, client_cost_rp=last_AJ,
        dropped=dr == "yes", dropped_on=DROPPED_ON[n].isoformat() if n in DROPPED_ON else None,
        proof_link=p["AP"] or None, platform_post_id=post_ids.get(n), stop_date=stop, sheet_row=p["row"],
        set_up_on=None, set_up_tracked=False))  # step 4h-10: the test LinkTrace rows carry no set-up mark
T["pieces"] = pieces_seed

readings_seed = []
RUN = {(1, "tiktok"): "run-tt-1", (2, "tiktok"): "run-tt-2", (3, "tiktok"): "run-tt-3",
       (1, "instagram"): "run-ig-1", (2, "instagram"): "run-ig-2b", (3, "instagram"): "run-ig-3"}
for m in (1, 2, 3):
    rd = MORNINGS[m].day - 1
    fetched = iso(wib(MORNINGS[m].day, 0, 27))   # fetcher 00:15 (spec D10)
    fetched_ig = iso(wib(MORNINGS[m].day, 1, 16)) if m == 2 else fetched   # retry after the 00:45 check
    for n in sorted(TT):
        if rd not in TT[n] or TT[n][rd] == "no item":
            continue
        it = tt_item(n, rd, m)
        err = it.get("errorCode")
        flag = None if err else ("handle differs" if n == 3 else ("posting day differs" if n == 4 else None))
        readings_seed.append(dict(
            content_code=code(n), reading_date=d(rd).isoformat(), source="apify", fetched_at=fetched,
            views=None if err else it["playCount"], likes=None if err else it["diggCount"],
            comments=None if err else it["commentCount"], shares=None if err else it["shareCount"],
            saves=None if err else it["collectCount"], reposts=None if err else it["repostCount"], likes_hidden=False,
            followers=None if err else it["authorMeta"]["fans"],
            author_handle=None if err else it["authorMeta"]["name"],
            posted_at=None if err else it["createTimeISO"], platform_post_id=None if err else it["id"], flag=flag,
            error_code=err, apify_run_id=RUN[(m, "tiktok")], raw=kept(it)))
    for n in sorted(IG):
        if rd not in IG[n]:
            continue
        it = ig_item(n, rd)
        hidden = it["likesCount"] == -1
        readings_seed.append(dict(
            content_code=code(n), reading_date=d(rd).isoformat(), source="apify", fetched_at=fetched_ig,
            views=it["videoPlayCount"], likes=None if hidden else it["likesCount"], comments=it["commentsCount"],
            shares=None, saves=None, reposts=None, likes_hidden=hidden, followers=None,
            author_handle=it["ownerUsername"], posted_at=it["timestamp"], platform_post_id=it["shortCode"],
            flag="other post" if (n == 19 and rd == 13) else None, error_code=None,
            apify_run_id=RUN[(m, "instagram")], raw=kept(it)))
T["post_readings"] = readings_seed

latest = {}
for r in paid:
    if r["ad_id"] == "tt-ad-7001":
        continue
    k = (r["date"], r["platform"], r["account_id"], r["ad_id"], r["placement"] or "")
    latest.setdefault(k, []).append(r)
lname = {}
for rs in latest.values():
    for r in rs:
        a = (r["platform"], r["account_id"], r["ad_id"])
        if a not in lname or (r["date"], r["loaded_at"]) > lname[a][0]:
            lname[a] = ((r["date"], r["loaded_at"]), r["ad_name"])
pad = []
for k, rs in sorted(latest.items()):
    r = max(rs, key=lambda x: x["loaded_at"])
    name = lname[(r["platform"], r["account_id"], r["ad_id"])][1]
    mc = _re.search(r"KC-\d{4}-\d{3}-C\d{3}", name, _re.I)
    ms_ = _re.search(r"DP-\d{4}-\d{3}-S\d{2}", r["campaign_name"], _re.I)
    cc = mc.group(0).upper() if mc else None
    if r["placement"] == "facebook":
        st = "facebook placement"
    elif cc is None:
        st = "unmatched"
    elif cc.startswith(KC) and n_of(cc) in PBYN:
        st = "matched"
    else:
        st = "code unknown"
    pad.append(dict(
        date=r["date"], platform=r["platform"], account_id=r["account_id"], ad_id=r["ad_id"], placement=k[4],
        ad_name=name, campaign_name=r["campaign_name"], content_code=cc, setup_code=ms_.group(0).upper() if ms_ else None,
        spend_rp=r["spend"], impressions=r["impressions"], clicks=r["clicks"], views_1s=r["views_1s"],
        views_6s=r["focused_6s"], thruplays=r["thruplays"], video_100=r["video_100"], likes=r["likes"],
        comments=r["comments"], shares=r["shares"], saves=r["saves"], match_state=st, duplicate_rows=len(rs),
        loaded_at=r["loaded_at"], copied_at=iso(SEED_LOADED)))
T["paid_ad_daily"] = pad

ua = {}
for r in pad:
    a = (r["platform"], r["account_id"], r["ad_id"])
    reason = None
    if r["match_state"] == "unmatched":
        reason = "no content code"
    elif r["match_state"] == "code unknown":
        reason = "code unknown"
    elif r["match_state"] == "matched" and r["setup_code"] is None:
        reason = "no set-up code"
    if not reason:
        continue
    u = ua.setdefault(a, dict(platform=a[0], account_id=a[1], ad_id=a[2], ad_name=r["ad_name"],
                              campaign_name=r["campaign_name"], setup_code=r["setup_code"], reason=reason,
                              first_seen=r["date"], last_seen=r["date"], spend_rp=0, resolved_at=None,
                              is_test_data=True))
    u["first_seen"], u["last_seen"] = min(u["first_seen"], r["date"]), max(u["last_seen"], r["date"])
    u["spend_rp"] += r["spend_rp"]
T["unmatched_ads"] = sorted(ua.values(), key=lambda u: -u["spend_rp"])

pdaily = []
for (n, day), r in sorted(PR.items(), key=lambda kv: (kv[0][0], kv[0][1])):
    plat = PLATFORM[n]
    if r["hidden"]:
        note = "likes hidden"
    elif r["src"] == "Creator screenshot":
        note = "Creator screenshot"
    elif plat == "instagram" and r["eng"] is not None:
        note = "likes and comments only"
    else:
        note = None
    pdaily.append(dict(
        content_code=code(n), date=day.isoformat(), mp_code=MP, views_total=r["views"], views_source=r["src"],
        views_paid=r["vpaid"], views_organic=r["vorg"], paid_state=r["state"], eng_total=r["eng"],
        eng_paid=r["epaid"], eng_organic=r["eorg"], eng_note=note, views_paid_6s=r["f6"], thruplays=r["thru"],
        ad_impressions=r["impr"], paid_spend_rp=r["spend"], creator_cost_rp=r["cost"], checked=False))
T["piece_daily"] = pdaily

cdaily = []
day = START
while day <= LAST_RD:
    c = campaign_row(day)
    cdaily.append(dict(
        mp_code=MP, date=day.isoformat(), pieces_planned=c["planned"], pieces_posted=c["posted"],
        impressions=c["imp"], views_organic=c["vorg"], views_paid=c["vpaid"], views_not_split=c["not_split"],
        views_paid_6s=c["f6"], thruplays=c["thru"], ad_impressions=c["ad_impr"], eng_organic=c["eorg"],
        eng_paid=c["epaid"], eng_blended=c["eblend"], er_organic=c["er_o"], er_paid=c["er_p"], er_blended=c["er_b"],
        creator_spend_rp=c["creator"], paid_spend_rp=c["pspend"], cpv_organic=c["cpv_o"], cpv_paid=c["cpv_p"],
        cpv_blended=c["cpv_b"], cost_per_6s=c["c6"], cost_per_thruplay=c["cthru"], organic_share=c["org_share"], time_elapsed=c["te"],
        goal_elapsed=c["ge"], pace=c["pace"], status=c["status"] if day >= START else "not started",
        paid_complete=c["paid_complete"]))
    day += timedelta(days=1)
T["campaign_daily"] = cdaily

RAISED = {"code_does_not_match_row": "sheet_reader", "not_in_linktrace": "sheet_reader",
          "setup_not_in_linktrace": "sheet_reader", "creator_differs": "sheet_reader",
          "creator_not_approved": "sheet_reader", "missing_from_sheet": "sheet_reader", "dropped": "sheet_reader",
          "link_only_in_sheet": "sheet_reader", "link_differs": "sheet_reader", "bad_link": "sheet_reader",
          "posted_no_link": "sheet_reader", "boost_paid_line_unknown": "sheet_reader", "read_failed": "fetcher",
          "handle_differs": "fetcher", "posting_day_differs": "fetcher", "boost_mismatch": "paid_copier",
          "duplicate_paid_rows": "paid_copier", "boosted_no_ad": "merge", "organic_below_zero": "merge",
          "data_check_failed": "merge"}
iss = []
for kind, subj in issues:
    if subj.startswith("MP-2701-9") and not subj.startswith(MP):
        continue
    m_ = _re.match(r"^(.*?)(?: \((.*)\))?$", subj)
    iss.append(dict(kind=kind, mp_code=MP, subject=m_.group(1), detail=m_.group(2), raised_by=RAISED[kind],
                    first_seen=d(15).isoformat(), last_seen=d(15).isoformat(), urgent=(kind == "read_failed") or (kind == "data_check_failed" and any(
                        r["urgent"] for r in CHECKS_BASE if r["subject"] == m_.group(1))),
                    resolved_at=None, is_test_data=True))
T["issues"] = iss

seed["row_counts"] = {k: len(v) for k, v in T.items()}
os.makedirs(os.path.join(ROOT, "test", "seed"), exist_ok=True)
with open(os.path.join(ROOT, "test", "seed", "test-campaign.json"), "w") as fh:
    json.dump(seed, fh, indent=1, ensure_ascii=False)
    fh.write("\n")
print("fixtures, known totals and test campaign seed written:", seed["row_counts"])
