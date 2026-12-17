#!/usr/bin/env python3
"""Stand-alone check for any PDF that will be handed to someone other than the admin.

It reads the text of each PDF and reports every place where the reader is pointed
at something they have not been given, or meets a name that only means something
inside the project folder. A PDF is not shared until this reports CLEAN.

Use:  python3 check_shared_pdf.py [--allow-file NAME]... [--max-part N]
                                  [--max-question N] FILE.pdf [FILE.pdf ...]
  --allow-file    a file name the reader really receives beside the PDF
  --max-part      highest part number that exists in the package
  --max-question  highest question number that exists in the package
Needs the pdftotext program.
"""
import re, subprocess, sys

RULES = [
    ("file name the reader does not have", r"[\w./-]*\w\.(?:md|html?|docx|pptx|json|py|pdf)\b"),
    ("data file the reader does not have", r"[\w./-]*\w\.(?:csv|xlsx)\b"),
    ("folder path", r"(?:\.\./|\b(?:working|system|digests|research|shared|raw|deck|test-data|parts)/)[\w./-]*"),
    ("points at the project folder", r"\b(?:this folder|beside this file|in the repository of this project|04-kol-team)\b"),
    ("internal name", r"\b(?:Workshop|Atlas|Alfred|Carson|Personal-OS|Prompt Architect|operator|operator's|spine|handoff|verdict)\b"),
    ("internal label", r"\b(?:Build \d+|[Pp]roject 0\d|design note|fit check|overlap register|gap ledger|blueprint)\b"),
    ("points at a document not included", r"\b(?:the other sheet|the other document|see the digest|the digest)\b"),
    ("person's name where a seat is used", r"\b(?:Citra|Sisy|Gala|Asfa|Ian|Ivan|Abhishek|Apink|Irsan|Partha)\b"),
    ("em dash", "—"),
]

def text_of(pdf):
    out = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True, check=True).stdout
    pages = out.split("\f")
    return [re.sub(r"\s+", " ", re.sub(r"-\n\s*", "-", p)) for p in pages]

def main(argv):
    allow, max_part, max_q, files = set(), None, None, []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--allow-file": allow.add(argv[i + 1]); i += 2
        elif a == "--max-part": max_part = int(argv[i + 1]); i += 2
        elif a == "--max-question": max_q = int(argv[i + 1]); i += 2
        else: files.append(a); i += 1
    if not files:
        print(__doc__); return 2
    total = 0
    for pdf in files:
        hits = []
        for n, page in enumerate(text_of(pdf), 1):
            for label, pat in RULES:
                for m in re.finditer(pat, page):
                    word = m.group(0)
                    if word in allow or word.strip("./") in allow: continue
                    hits.append((n, label, word, page[max(0, m.start() - 45):m.end() + 45]))
            if max_part is not None:
                for m in re.finditer(r"\b[Pp]arts? (\d+)(?: (?:to|and) (\d+))?", page):
                    for g in m.groups():
                        if g and int(g) > max_part:
                            hits.append((n, "part number that does not exist", m.group(0), page[max(0, m.start() - 45):m.end() + 45]))
            if max_q is not None:
                for m in re.finditer(r"\b[Qq]uestions? (\d+)(?: (?:to|and) (\d+))?", page):
                    for g in m.groups():
                        if g and int(g) > max_q:
                            hits.append((n, "question number that does not exist", m.group(0), page[max(0, m.start() - 45):m.end() + 45]))
        name = pdf.split("/")[-1]
        if hits:
            print("FAIL  %s: %d point(s)" % (name, len(hits)))
            for n, label, word, ctx in hits:
                print("   page %d | %s | %s | ...%s..." % (n, label, word, ctx.strip()))
        else:
            print("CLEAN %s" % name)
        total += len(hits)
    return 1 if total else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
