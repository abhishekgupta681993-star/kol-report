#!/usr/bin/env python3
"""Builds the version 0.2 package for the data team as one PDF, seven parts and a zip,
then runs the stand-alone check on every part. Nothing is called finished unless the
check reports CLEAN for every part.

Run from anywhere:  python3 build_package_v02.py 2026-12-06
The date names the package folder (system/package-for-data-team-<date>/), which must
already hold 00-start-here.md.

The specifications in system/ name each other by file name, which is right inside the
project folder and wrong in a PDF. This script makes a package copy of each one in
which every such reference is replaced by the part number, so the reader never meets
a file name they were not given. Every (find, replace) pair must match at least once:
if a source file has changed so that a pair no longer matches, the build stops.
Needs: Google Chrome, pdfunite, pdftotext, zip.
"""
import os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
SYSTEM = os.path.dirname(HERE); KOL = os.path.dirname(SYSTEM)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DRAWINGS = os.path.join(KOL, "working", "2026-11-15-kol-operations-system-blueprint-v0.1.html")
GRID = "sample-grid-v0.2.csv"
LAST_PART = 7

# (find, replace) applied in order to the package copies of the builders' guide and
# the four specifications. Longer, more specific pairs come first.
TO_PACKAGE = [
    # builders' guide
    ("# KOL operations system: build files", "# KOL operations system: builders' guide"),
    ("`00-FILE-INDEX.md` lists every file of this build and what is in it.\n\n", ""),
    ("1. `01-foundations-spec-v0.2.md`:", "1. Part 3, the foundations specification:"),
    ("2. `02-module-1-campaign-management-spec-v0.2.md`:", "2. Part 4, the campaign management specification:"),
    ("3. `03-module-2-content-management-spec-v0.2.md`:", "3. Part 5, the content management specification:"),
    ("4. `04-reporting-additions-spec-v0.2.md`:", "4. Part 6, the reporting additions specification:"),
    ("5. `test-data/sample-grid-v0.2.csv`:", "5. The file `sample-grid-v0.2.csv`, sent with this PDF:"),
    ("6. `../working/2026-11-15-kol-operations-system-blueprint-v0.1.html`: the drawings, made for v0.1. They show",
     "6. Part 7, the drawings, made for v0.1. Four pages are included: Home, Campaign management, Content management and KOL database screens. They show"),
    ("Version 0.1 of the three specifications and `CHANGES-FOR-V0.2.md` are kept as history. Version 0.2 replaces them.",
     "Version 0.1 of the three specifications and the change list, both of which you received on 24 November, are history. Version 0.2 replaces them."),
    ("| File | Version | Status |", "| Part | Version | Status |"),
    ("| Foundations specification | v0.2 |", "| Part 3, foundations specification | v0.2 |"),
    ("| Campaign management specification | v0.2 |", "| Part 4, campaign management specification | v0.2 |"),
    ("| Content management specification | v0.2 |", "| Part 5, content management specification | v0.2 |"),
    ("| Reporting additions specification | v0.2 |", "| Part 6, reporting additions specification | v0.2 |"),
    # opening lines of the specifications
    ("It replaces v0.1 and every line of `CHANGES-FOR-V0.2.md` that concerns",
     "It replaces v0.1 and every line of the change list of 24 November that concerns"),
    ("Read `README.md` in this folder first.", "Read part 2, the builders' guide, first."),
    ("It uses the tables, roles and settings of `01-foundations-spec-v0.2.md`.",
     "It uses the tables, roles and settings of part 3, the foundations specification."),
    ("It uses `01-foundations-spec-v0.2.md` and follows `02-module-1-campaign-management-spec-v0.2.md`.",
     "It uses part 3, the foundations specification, and follows part 4, the campaign management specification."),
    ("It replaces section 4 of `CHANGES-FOR-V0.2.md` and the lines of its later sections that concern post figures. It uses `01-foundations-spec-v0.2.md`.",
     "It replaces what the change list of 24 November said about post figures. It uses part 3, the foundations specification."),
    ("This file does not redesign it", "This part does not redesign it"),
    ("Drawings: blueprint pages", "Drawings: part 7, pages"),
    ("Drawings: blueprint page", "Drawings: part 7, page"),
    ("`test-data/sample-grid-v0.2.csv`", "the file `sample-grid-v0.2.csv`, sent with this PDF,"),
]

PRINT_CSS = '''<style>
@page{size:A4 landscape;margin:10mm 10mm 14mm;@bottom-left{content:"FOOT";font:8pt -apple-system,Helvetica,Arial,sans-serif;color:#667}@bottom-right{content:"Part 7, page " counter(page);font:8pt -apple-system,Helvetica,Arial,sans-serif;color:#667}}
@media print{
 body{background:#fff;zoom:.7}
 main{padding:0}
 section{max-width:none}
 .wf,.card,.note,.stage,.ent,.tile,.step,.kpi,tr,svg,.wfrow,.pic,.er{break-inside:avoid}
 h2{margin-top:14px}
 h2+p,.legend{break-after:avoid}
 .lanes{gap:3px 6px}
 h1,h2,h3{break-after:avoid}
 .lanes .lh{position:static}
 .wf{box-shadow:none}
 #overview,#flow,#m3,#m4,#data,#status,#roles,#links,#plan,#decide{display:none!important}
 #dbscreen{page-break-after:auto!important}
 .cover{display:block!important;page-break-after:always;padding:40px 10px}
}
.cover{display:none}
.cover .part{background:#1d3557;color:#fff;padding:14px 20px;border-radius:8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;display:inline-block}
.cover .part b{font-size:20px;letter-spacing:0;text-transform:none;display:block;margin-top:4px}
</style></head>'''
COVER = '''<main><div class="cover"><div class="part">Part 7<b>The drawings (made for version 0.1, 15 November 2026)</b></div>
<p style="font-size:17px;max-width:900px;margin-top:22px">Four pages of screens: Home, Campaign management (screens 1.1 to 1.4), Content management (screens 2.1 and 2.2) and the KOL database screens (8.1 and 8.2). They show the look and the flow of the screens. They were drawn before version 0.2: <b>where a drawing and a specification differ, the specification stands.</b></p>
<p style="font-size:15px;max-width:900px">What the drawings do not show, or show differently:</p>
<ul style="font-size:15px;max-width:900px;line-height:1.6">
<li>The approvals of the grid and of the brief (part 4, sections 6.3 and 6.4).</li>
<li>The client's review screen and the compliance checklist (part 5, sections 7.4 and 4).</li>
<li>The settings screen, the twelve roles and the switch between English and Bahasa Indonesia (part 3, sections 5, 3 and 10).</li>
<li>Rates: every staff role now sees them. A client never does.</li>
<li>Day counts are working days and are settings. The client reviews content at storyline, draft and final, and each of those stages has four states (part 5, section 6.1).</li>
<li>The other pages of the original drawings (the idea, the journey, finance, reporting, the data, the rules, who sees what, the plan) are left out: parts 3 to 6 replace them.</li>
<li>All names, handles, rates and results on the screens are invented sample data.</li>
</ul></div>'''

DRAWING_NOTES = [
    ("It controls how far creators can move (see Statuses and rules).",
     "It controls how far creators can move. Now replaced by the approvals in part 4, section 6.3."),
    ("Rates are visible to KOL operations and finance only (see Who sees what).",
     "Rates are visible to KOL operations and finance only. Changed: every staff role now sees rates, and a client never does (part 4, section 15)."),
]

def to_pdf(html_path, pdf_path, wait=False):
    cmd = [CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer"]
    if wait: cmd.append("--virtual-time-budget=4000")
    cmd += ["--print-to-pdf=" + pdf_path, "file://" + html_path]
    subprocess.run(cmd, check=True, capture_output=True)

def main(date):
    pkg = os.path.join(SYSTEM, "package-for-data-team-" + date)
    parts = os.path.join(pkg, "parts"); os.makedirs(parts, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="kolpkg")
    d = __import__("datetime").date.fromisoformat(date)
    foot = "KOL operations system: version 0.2, package for the data team, %d %s" % (d.day, d.strftime("%B %Y"))
    name = "KOL operations system - version 0.2 - package for the data team - %s" % date
    spec = [  # number, title, source, package copy?
        ("1", "Start here", os.path.join(pkg, "00-start-here.md"), False),
        ("2", "Builders' guide", os.path.join(SYSTEM, "README.md"), True),
        ("3", "Foundations specification, v0.2", os.path.join(SYSTEM, "01-foundations-spec-v0.2.md"), True),
        ("4", "Campaign management specification, v0.2", os.path.join(SYSTEM, "02-module-1-campaign-management-spec-v0.2.md"), True),
        ("5", "Content management specification, v0.2", os.path.join(SYSTEM, "03-module-2-content-management-spec-v0.2.md"), True),
        ("6", "Reporting additions specification, v0.2", os.path.join(SYSTEM, "04-reporting-additions-spec-v0.2.md"), True),
    ]
    used = [0] * len(TO_PACKAGE)
    out = {}
    for n, title, src, copy in spec:
        text = open(src).read()
        if copy:
            for k, (a, b) in enumerate(TO_PACKAGE):
                used[k] += text.count(a); text = text.replace(a, b)
        md = os.path.join(tmp, n + ".md"); open(md, "w").write(text)
        h = os.path.join(tmp, n + ".html")
        subprocess.run([sys.executable, os.path.join(HERE, "md2html.py"), md, h, n, title, "portrait", "20%", foot], check=True)
        fname = "%s %s.pdf" % (n, title.replace("'", "").replace(",", ""))
        out[n] = os.path.join(parts, fname); to_pdf(h, out[n])
    unused = [TO_PACKAGE[k][0] for k, c in enumerate(used) if c == 0]
    assert not unused, "these references were not found in the source files, so the sources have changed: %r" % unused
    # part 7: four pages of the drawings, as a print copy
    s = open(DRAWINGS).read()
    s, k = re.subn(r"@media\(max-width:900px\)\{(?:[^{}]|\{[^{}]*\})*\}\n?", "", s)
    assert k == 1 and s.count("</head>") == 1 and s.count("<main>") == 1, "drawings file changed shape"
    s = s.replace("</head>", PRINT_CSS.replace("FOOT", foot)).replace("<main>", COVER)
    # notes on the kept pages that point at a page left out of the package
    for a, b in DRAWING_NOTES:
        assert s.count(a) == 1, "drawings note not found once: %r" % a
        s = s.replace(a, b)
    h = os.path.join(tmp, "7.html"); open(h, "w").write(s)
    out["7"] = os.path.join(parts, "7 The drawings.pdf"); to_pdf(h, out["7"], wait=True)
    # one PDF, the sample grid, the zip
    ordered = [out[str(i)] for i in range(1, LAST_PART + 1)]
    whole = os.path.join(pkg, name + ".pdf")
    subprocess.run(["pdfunite"] + ordered + [whole], check=True)
    shutil.copy(os.path.join(SYSTEM, "test-data", GRID), os.path.join(pkg, GRID))
    z = os.path.join(pkg, name + ".zip")
    if os.path.exists(z): os.remove(z)
    subprocess.run(["zip", "-q", "-r", name + ".zip", name + ".pdf", GRID, "parts", "-x", "*.DS_Store"], cwd=pkg, check=True)
    shutil.rmtree(tmp)
    print("Built: %s" % whole)
    # File names that are sample content drawn on a screen in part 7 (an uploaded brief, an uploaded grid),
    # not references the reader is asked to open.
    on_screen = ["brief-mega.pdf", "brief-macro.pdf", "brief-micro-nano.pdf", "grid-kopiko-jan.xlsx"]
    allow = []
    for f in [GRID] + on_screen: allow += ["--allow-file", f]
    return subprocess.run([sys.executable, os.path.join(HERE, "check_shared_pdf.py")] + allow +
                          ["--max-part", str(LAST_PART)] + ordered + [whole]).returncode

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "2026-12-06"))
