"""Writes a readable Markdown copy of the reporting whiteboard (v0.3) from elements/*.json.
Run: python3 export_md.py <output path>. Reading order: each section box (container) in turn, left column then right,
and inside it every text, box and table from top to bottom; arrows listed as 'from -> to'."""
import json, glob, os, sys
H = os.path.dirname(os.path.abspath(__file__))
E = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(os.path.join(H, "elements", "*.json"))}
out = sys.argv[1]
def inside(e, c):
    return c["x"] <= e.get("x", -1e9) <= c["x"] + c["w"] and c["y"] <= e.get("y", -1e9) <= c["y"] + c["h"]
conts = sorted([(k, e) for k, e in E.items() if e["type"] == "container"], key=lambda ke: (ke[1]["x"] > 3000, ke[1]["y"]))
def label(k):
    if not isinstance(k, str): return "a point"
    e = E.get(k, {}); return (e.get("text") or k).split("\n")[0][:70]
def render(e):
    t = e["type"]
    if t == "text":
        return ("## " if e.get("size") == "title" else "") + e["text"]
    if t == "shape":
        return f"- [{e.get('color','')}] {e.get('text','')}"
    if t == "table":
        cols = sorted(e["cols"], key=lambda c: e["cols"][c]["at"])
        rows = sorted(e["rows"].values(), key=lambda r: r["at"])
        cell = lambda r, c: str(r.get(c, "")).replace("|", "/").replace("\n", " ")
        lines = ["| " + " | ".join(cell(rows[0], c) for c in cols) + " |", "|" + "---|" * len(cols)]
        lines += ["| " + " | ".join(cell(r, c) for c in cols) + " |" for r in rows[1:]]
        return "\n".join(lines)
    return None
used = set()
md = ["# KOL reporting system: data flow and design (whiteboard v0.3)", "",
      "A readable copy of the whiteboard approved on 17 December 2026, made from its elements by",
      "`context/build/whiteboard-reporting/export_md.py`. The board itself is a Claude artifact; this copy lets any",
      "Claude session read the design. Box colours: blue LinkTrace, green the reporting system (new), orange bought or",
      "outside tools, purple data in Supabase owned by others, gray people and the workbook.", ""]
top = sorted([(k, e) for k, e in E.items() if e["type"] in ("text", "shape", "table") and not any(inside(e, c) for _, c in conts)], key=lambda ke: (ke[1]["y"], ke[1]["x"]))
for k, e in top:
    r = render(e)
    if r: md += [r, ""]; used.add(k)
for ck, c in conts:
    md += [f"## {c['text']}", ""]
    items = sorted([(k, e) for k, e in E.items() if k not in used and e["type"] in ("text", "shape", "table") and inside(e, c)], key=lambda ke: (ke[1]["y"], ke[1]["x"]))
    for k, e in items:
        r = render(e)
        if r: md += [r, ""]; used.add(k)
    arrows = [e for e in E.values() if e["type"] == "arrow" and (isinstance(e["from"], str) and E.get(e["from"], {}).get("x") is not None and inside(E[e["from"]], c))]
    if arrows:
        md += ["Arrows:", ""] + [f"- {label(a['from'])} -> {label(a['to'])}" + (f" ({a['text']})" if a.get("text") else "") for a in arrows] + [""]
rest = sorted([(k, e) for k, e in E.items() if k not in used and e["type"] in ("text", "shape", "table")], key=lambda ke: (ke[1]["y"], ke[1]["x"]))
if rest:
    md += ["## Notes placed between sections", ""]
    for k, e in rest:
        r = render(e)
        if r: md += [r, ""]; used.add(k)
open(out, "w").write("\n".join(md) + "\n")
print("wrote", out, len(used), "of", sum(1 for e in E.values() if e["type"] in ("text", "shape", "table")), "elements")
