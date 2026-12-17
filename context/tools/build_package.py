#!/usr/bin/env python3
"""Builds the package for the data team as one PDF, nine parts and a zip, then runs
the stand-alone check on every part. Nothing is called finished unless the check
reports CLEAN for every part.

Run from anywhere:  python3 build_package.py 2026-11-24
The date names the package folder (system/package-for-data-team-<date>/), which must
already hold 00-start-here.md and 09-background-facts.md.

The specifications in system/ name each other by file name, which is right inside the
project folder and wrong in a PDF. This script makes a package copy of each one in
which every such reference is replaced by the part number, so the reader never meets
a file name they were not given.
Needs: Google Chrome, pdfunite, pdftotext, zip.
"""
import os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
SYSTEM = os.path.dirname(HERE); KOL = os.path.dirname(SYSTEM)
sys.path.insert(0, HERE)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DRAWINGS = os.path.join(KOL, "working", "2026-11-15-kol-operations-system-blueprint-v0.1.html")
SHEET = os.path.join(KOL, "working", "2026-11-16-discussion-sheet-asfa-and-ian.md")

# (find, replace) applied in order to the package copies of the builders' guide,
# the three specifications and the change list.
TO_PACKAGE = [
    ("`00-FILE-INDEX.md` lists every file of this build and what is in it.\n\n", ""),
    ("1. `../working/2026-11-15-kol-operations-system-blueprint-v0.1.html`: the drawings. Open in a browser. The screens there", "1. Part 3, the drawings. The screens there"),
    ("2. `01-foundations-spec-v0.1.md`:", "2. Part 5, the foundations specification:"),
    ("3. `02-module-1-campaign-management-spec-v0.1.md`:", "3. Part 6, the campaign management specification:"),
    ("4. `03-module-2-content-management-spec-v0.1.md`:", "4. Part 7, the content management specification:"),
    ("5. `CHANGES-FOR-V0.2.md`:", "5. Part 8, changes for version 0.2:"),
    ("6. `test-data/sample-grid.csv`:", "6. The file `sample-grid.csv`, sent with this PDF:"),
    ("# KOL operations system: build files", "# KOL operations system: builders' guide"),
    ("Read `README.md` in this folder first.", "Read part 4, the builders' guide, first."),
    ("(`01-foundations-spec-v0.1.md`)", "(part 5)"),
    ("(`02-module-1-campaign-management-spec-v0.1.md`)", "(part 6)"),
    ("(`03-module-2-content-management-spec-v0.1.md`)", "(part 7)"),
    ("`01-foundations-spec-v0.1.md`", "part 5, the foundations specification"),
    ("`02-module-1-campaign-management-spec-v0.1.md`", "part 6, the campaign management specification"),
    ("`03-module-2-content-management-spec-v0.1.md`", "part 7, the content management specification"),
    ("`CHANGES-FOR-V0.2.md`", "part 8, changes for version 0.2"),
    ("`test-data/sample-grid.csv`", "the file `sample-grid.csv`, sent with this PDF"),
    (" (`../working/digests/2026-11-23-discussion-sheet-answers.md`)", ""),
    (" (`../working/2026-11-16-playbook-fit-check.md`, changes E1 to E17)", " (its additions are labelled E1 to E17 below)"),
    (" (`../working/digests/2026-11-24-data-team-discussion-answers.md`)", ""),
    ("Where this file and a v0.1 specification differ, this file stands.", "Where this part and parts 5 to 7 differ, this part stands."),
    ("to read beside the three v0.1 specifications", "to read beside the three v0.1 specifications (parts 5 to 7)"),
    ("Drawings: blueprint pages", "Drawings: part 3, pages"),
    ("Drawings: blueprint page", "Drawings: part 3, page"),
    ("the blueprint page", "the drawings (part 3), page"),
    ("| File | Version | Status |", "| Part | Version | Status |"),
    ("| Foundations specification | v0.1 |", "| Part 5, foundations specification | v0.1 |"),
    ("| Module 1 specification | v0.1 |", "| Part 6, campaign management specification | v0.1 |"),
    ("| Module 2 specification | v0.1 |", "| Part 7, content management specification | v0.1 |"),
]

PRINT_CSS = '''<style>
@page{size:A4 landscape;margin:10mm 10mm 14mm;@bottom-left{content:"FOOT";font:8pt -apple-system,Helvetica,Arial,sans-serif;color:#667}@bottom-right{content:"Part 3, page " counter(page);font:8pt -apple-system,Helvetica,Arial,sans-serif;color:#667}}
@media print{
 body{background:#fff;zoom:.7}
 main{padding:0}
 section{max-width:none}
 section:last-of-type{page-break-after:auto}
 .wf,.card,.note,.stage,.ent,.tile,.step,.kpi,tr,svg,.wfrow,.pic,.er{break-inside:avoid}
 h2{margin-top:14px}
 h2+p,.legend{break-after:avoid}
 .lanes{gap:3px 6px}
 h1,h2,h3{break-after:avoid}
 .lanes .lh{position:static}
 .wf{box-shadow:none}
 #decide{display:none!important}
 #plan{page-break-after:auto}
 .cover{display:block!important;page-break-after:always;padding:40px 10px}
}
.cover{display:none}
.cover .part{background:#1d3557;color:#fff;padding:14px 20px;border-radius:8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;display:inline-block}
.cover .part b{font-size:20px;letter-spacing:0;text-transform:none;display:block;margin-top:4px}
</style></head>'''
COVER = '''<main><div class="cover"><div class="part">Part 3<b>The drawings (version 0.1, 15 November 2026)</b></div>
<p style="font-size:17px;max-width:900px;margin-top:22px">Every screen of the system, the flow, the data, the rules and the plan, as drawn on 15 November 2026. The drawings are the target for the screens. Several rules have changed since: <b>where a drawing differs from part 8 (Changes for version 0.2), part 8 stands.</b> The main differences are listed below.</p>
<ul style="font-size:15px;max-width:900px;line-height:1.6">
<li>Rates are now visible to everyone with a login. The page "Who sees what" is out of date on rates and on what KOL Planners can do.</li>
<li>Day counts are working days. The client reviews content at storyline, draft and final, not only at the end.</li>
<li>Client review: every Mega, Macro and Micro piece; a 10% sample for Nano.</li>
<li>The build plan page shows the sequence proposed on 15 November. Its dates are not agreed; your days per step will set them.</li>
<li>The last page of the original, "Decisions needed", is left out: it is a list for the admin and the founders, and several of its points have since been settled.</li>
<li>All names, handles, rates and results on the screens are invented sample data.</li>
</ul></div>'''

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
    foot = "KOL operations system: package for the data team, %d %s" % (d.day, d.strftime("%B %Y"))
    name = "KOL operations system - package for the data team - %s" % date
    spec = [  # number, title, source, orientation, answer-column width, package copy?
        ("1", "Start here", os.path.join(pkg, "00-start-here.md"), "portrait", "20%", False),
        ("2", "Questions for the data team", SHEET, "landscape", "30%", False),
        ("4", "Builders' guide", os.path.join(SYSTEM, "README.md"), "portrait", "20%", True),
        ("5", "Foundations specification, v0.1", os.path.join(SYSTEM, "01-foundations-spec-v0.1.md"), "portrait", "20%", True),
        ("6", "Campaign management specification, v0.1", os.path.join(SYSTEM, "02-module-1-campaign-management-spec-v0.1.md"), "portrait", "20%", True),
        ("7", "Content management specification, v0.1", os.path.join(SYSTEM, "03-module-2-content-management-spec-v0.1.md"), "portrait", "20%", True),
        ("8", "Changes for version 0.2", os.path.join(SYSTEM, "CHANGES-FOR-V0.2.md"), "landscape", "20%", True),
        ("9", "Background facts", os.path.join(pkg, "09-background-facts.md"), "portrait", "20%", False),
    ]
    out = {}
    for n, title, src, orient, answ, copy in spec:
        text = open(src).read()
        if copy:
            for a, b in TO_PACKAGE: text = text.replace(a, b)
        md = os.path.join(tmp, n + ".md"); open(md, "w").write(text)
        h = os.path.join(tmp, n + ".html")
        subprocess.run([sys.executable, os.path.join(HERE, "md2html.py"), md, h, n, title, orient, answ, foot], check=True)
        fname = "%s %s.pdf" % (n, title.replace("'", "").replace(",", ""))
        out[n] = os.path.join(parts, fname); to_pdf(h, out[n])
    # part 3: the drawings, as a print copy
    s = open(DRAWINGS).read()
    s, k = re.subn(r"@media\(max-width:900px\)\{(?:[^{}]|\{[^{}]*\})*\}\n?", "", s)
    assert k == 1 and s.count("</head>") == 1 and s.count("<main>") == 1, "drawings file changed shape"
    s = s.replace("</head>", PRINT_CSS.replace("FOOT", foot)).replace("<main>", COVER)
    h = os.path.join(tmp, "3.html"); open(h, "w").write(s)
    out["3"] = os.path.join(parts, "3 The drawings.pdf"); to_pdf(h, out["3"], wait=True)
    # one PDF, the sample grid, the zip
    ordered = [out[str(i)] for i in range(1, 10)]
    whole = os.path.join(pkg, name + ".pdf")
    subprocess.run(["pdfunite"] + ordered + [whole], check=True)
    shutil.copy(os.path.join(SYSTEM, "test-data", "sample-grid.csv"), os.path.join(pkg, "sample-grid.csv"))
    z = os.path.join(pkg, name + ".zip")
    if os.path.exists(z): os.remove(z)
    subprocess.run(["zip", "-q", "-r", name + ".zip", name + ".pdf", "sample-grid.csv", "parts", "-x", "*.DS_Store"], cwd=pkg, check=True)
    shutil.rmtree(tmp)
    print("Built: %s" % whole)
    # File names that are sample content drawn on a screen in part 3 (an uploaded brief, an uploaded grid),
    # not references the reader is asked to open.
    on_screen = ["brief-mega.pdf", "brief-macro.pdf", "brief-micro-nano.pdf", "grid-kopiko-jan.xlsx"]
    allow = []
    for f in ["sample-grid.csv"] + on_screen: allow += ["--allow-file", f]
    return subprocess.run([sys.executable, os.path.join(HERE, "check_shared_pdf.py")] + allow +
                          ["--max-part", "9", "--max-question", "43"] + ordered + [whole]).returncode

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "2026-11-24"))
