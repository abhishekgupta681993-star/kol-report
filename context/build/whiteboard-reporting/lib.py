"""Small layout helpers for the KOL reporting whiteboard (Claude whiteboard artifact).
Each element becomes one JSON file in elements/; board/meta lists them back to front."""
import json, math, os, hashlib

class Board:
    def __init__(self):
        self.els = []          # (id, dict)
        self.n = 0
        self.ox = 0            # offset added to every x (used for the right-hand column)
        self.oy = 0
        self.keys = {}         # element id -> content key of a table
        mf = os.path.join(os.path.dirname(os.path.abspath(__file__)), "measured.json")
        self.measured = json.load(open(mf)) if os.path.exists(mf) else {}
    def _add(self, d):
        if "x" in d: d["x"] += self.ox; d["y"] += self.oy
        if d.get("type") == "arrow" and isinstance(d.get("to"), list): d["to"] = [d["to"][0] + self.ox, d["to"][1] + self.oy]
        self.n += 1
        i = f"e{self.n}"
        self.els.append((i, d))
        return i
    # ---- estimates -------------------------------------------------
    @staticmethod
    def px(size):
        return {"small": 14, "body": 16, "large": 28, "title": 48, "huge": 96}[size]
    def lines(self, text, width, size="body"):
        cw = self.px(size) * 0.53
        per = max(4, int(width / cw))
        total = 0
        for para in text.split("\n"):
            plain = para.replace("**", "")
            total += max(1, math.ceil(len(plain) / per))
        return total
    def text_h(self, text, wrap, size="body"):
        return int(self.lines(text, wrap, size) * self.px(size) * 1.35) + 4
    # ---- elements --------------------------------------------------
    def text(self, x, y, text, size="body", wrap=None, color=None, groups=None, placeholder=None):
        d = {"type": "text", "x": x, "y": y, "text": text, "size": size}
        if wrap: d["wrap"] = wrap
        if color: d["color"] = color
        if groups: d["groups"] = groups
        if placeholder is not None: d["placeholder"] = placeholder
        return self._add(d)
    def shape(self, x, y, w, h, text, color="gray", kind="rounded", size="body", align=None, hollow=False, stroke=None):
        d = {"type": "shape", "kind": kind, "x": x, "y": y, "w": w, "h": h, "color": color, "size": size, "text": text}
        if align: d["textAlign"] = align
        if hollow: d["hollow"] = True
        if stroke: d["stroke"] = stroke
        return self._add(d)
    def container(self, x, y, w, h, title, color=None):
        d = {"type": "container", "x": x, "y": y, "w": w, "h": h, "text": title}
        if color: d["color"] = color
        return self._add(d)
    def arrow(self, a, b, fs=None, ts=None, label=None, dash=False, head=None, bends=None, color=None):
        d = {"type": "arrow", "from": a, "to": b}
        if bends: d["bends"] = bends
        else:
            if fs: d["fromSide"] = fs
            if ts: d["toSide"] = ts
        if label: d["label"] = label
        if dash: d["dash"] = True
        if head: d["head"] = head
        if color: d["color"] = color
        return self._add(d)
    def table(self, x, y, cols, rows, size="small", fills=None):
        """cols: list of (header, width); rows: list of lists. Returns (id, estimated height, width)."""
        cd = {f"c{i+1}": {"at": i + 1, "w": w} for i, (_, w) in enumerate(cols)}
        rd = {"r1": dict({"at": 1}, **{f"c{i+1}": h for i, (h, _) in enumerate(cols)})}
        for r, row in enumerate(rows):
            rd[f"r{r+2}"] = dict({"at": r + 2}, **{f"c{i+1}": str(v) for i, v in enumerate(row)})
        d = {"type": "table", "x": x, "y": y, "cols": cd, "rows": rd, "size": size}
        if fills: d["fills"] = fills
        i = self._add(d)
        self.keys[i] = self.tkey(cols, rows, size)
        return i, self.table_h(cols, rows, size), sum(w for _, w in cols)
    @staticmethod
    def tkey(cols, rows, size):
        return hashlib.sha1(json.dumps([cols, [[str(c) for c in r] for r in rows], size], ensure_ascii=False).encode()).hexdigest()[:16]
    def table_h(self, cols, rows, size="small"):
        k = self.tkey(cols, rows, size)
        if k in self.measured: return self.measured[k] + 6      # the height the page really drew
        px = self.px(size)
        h = 0
        for row in [[c for c, _ in cols]] + rows:
            ln = 1
            for (hdr, w), cell in zip(cols, row):
                ln = max(ln, self.lines(str(cell), w - 26, size))
            h += int(ln * px * 1.4) + 18
        return int(h * 0.95) + 16
    # ---- output ----------------------------------------------------
    def dump(self, outdir, title):
        os.makedirs(os.path.join(outdir, "elements"), exist_ok=True)
        for f in os.listdir(os.path.join(outdir, "elements")):
            os.remove(os.path.join(outdir, "elements", f))
        for i, d in self.els:
            json.dump(d, open(os.path.join(outdir, "elements", f"{i}.json"), "w"), ensure_ascii=False)
        # back to front: containers, then everything else in creation order, arrows last
        order = [i for i, d in self.els if d["type"] == "container"] \
              + [i for i, d in self.els if d["type"] not in ("container", "arrow")] \
              + [i for i, d in self.els if d["type"] == "arrow"]
        json.dump({"v": 1, "title": title, "order": order}, open(os.path.join(outdir, "meta.json"), "w"), ensure_ascii=False)
        json.dump(self.keys, open(os.path.join(outdir, "table_keys.json"), "w"))
        return order
