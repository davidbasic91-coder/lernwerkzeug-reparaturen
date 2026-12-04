"""Build the Modelllektion planning document as A4 HTML in the Lernpfad design (LS 1.05).

Text comes 1:1 from blocks.json (parsed from the Word draft by zerlegen.py).
Only form changes: bands, colours, lists, number circles, table styling.
Pagination runs in the browser (seite.js) so page numbers and TOC are exact.
"""
import html, json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))  # nötig, weil bau.sh mit python3.11 -I läuft
import lw_gebaut  # Kennzeichen «aus Python gebaut»; bearbeitete Zieldatei wird vor dem Überschreiben gesichert
B = json.loads((HERE / "blocks.json").read_text())

# chapter colour roles from the Lernpfad colour concept (Regeln.md)
ROLE = {1: "einstieg", 2: "wissen", 3: "wissen", 4: "wissen", 5: "auftrag",
        6: "auftrag", 7: "auftrag", 8: "auftrag", 9: "sicherung", 10: "sicherung"}
QUER = {5}  # chapter 5 is landscape in the Word draft


def esc(s):
    return html.escape(s, quote=False)


def runs_html(runs, strip_prefix=None):
    out = []
    first = True
    for t, b, i in runs:
        if first and strip_prefix:
            t = t[len(strip_prefix):]
        first = False
        t = esc(t).replace("\n", "<br>")
        if b:
            t = f"<b>{t}</b>"
        if i:
            t = f"<i>{t}</i>"
        out.append(t)
    return "".join(out)


def text(p):
    return "".join(r[0] for r in p["runs"])


def cell_html(c, ti, ri, ci):
    parts = []
    for p in c["blocks"]:
        t = text(p)
        if not t.strip():
            continue
        h = runs_html(p["runs"])
        # K-level label in the learning-goal table gets the K chip of LS 1.05
        m = re.match(r"^(K\d) (\w+)$", t)
        if ti == 5 and m:
            h = f'<span class="kchip">{m.group(1)}</span> <span class="kname">{esc(m.group(2))}</span>'
        parts.append(f"<p>{h}</p>")
    return "".join(parts)


def table_html(t, ti):
    cls = f"tab t{ti}"
    rows = []
    for ri, r in enumerate(t["rows"]):
        tag = "th" if ri == 0 else "td"
        cells = "".join(f"<{tag}>{cell_html(c, ti, ri, ci)}</{tag}>" for ci, c in enumerate(r))
        rows.append(f"<tr>{cells}</tr>")
    head, body = rows[0], rows[1:]
    return f'<table class="{cls}"><thead>{head}</thead><tbody>{"".join(body)}</tbody></table>'


# ---------- walk blocks ----------
title_block = []   # paragraphs before "Inhalt"
toc_titles = []
chapters = []      # [{num, title, items:[html]}]
cur = None
ti = 0
mode = "title"
in_auftrag = False
in_fertig = False

for b in B:
    if b["t"] == "tbl":
        ti += 1
        cur["items"].append(("table", table_html(b, ti)))
        continue
    t = text(b)
    st = b.get("style", "")
    if mode == "title":
        if t.strip() == "Inhalt":
            mode = "toc"
        elif t.strip():
            title_block.append(t)
        continue
    if mode == "toc" and st != "berschrift1":
        if t.strip():
            toc_titles.append(t)
        continue
    if st == "berschrift1":
        mode = "body"
        num = int(t.split()[0])
        cur = {"num": num, "title": t[len(str(num)) + 1:], "items": []}
        chapters.append(cur)
        in_auftrag = False
        continue
    if not t.strip():
        continue  # empty spacer paragraphs / section breaks: layout only
    items = cur["items"]
    if st == "berschrift2":
        if t.startswith("Arbeitsauftrag:"):
            in_auftrag = True
            items.append(("keep", f'<div class="aa-band"><span class="aa-icon"></span><span class="aa-title">{runs_html(b["runs"])}</span></div>'))
        else:
            items.append(("keep", f'<h2>{runs_html(b["runs"])}</h2>'))
        continue
    if re.match(r"^Tabelle \d+:", t):
        items.append(("keep", f'<p class="cap">{runs_html(b["runs"])}</p>'))
        continue
    allbold = all(r[1] for r in b["runs"] if r[0].strip())
    if in_auftrag and allbold and re.match(r"^\d\. ", t):
        n, rest = t.split(" ", 1)
        items.append(("keep", f'<h3 class="aa-h"><span class="nr">{n[:-1]}</span>{esc(rest)}</h3>'))
        continue
    if allbold and len(t) < 80 and not st:
        items.append(("keep", f'<h3>{runs_html(b["runs"])}</h3>'))
        continue
    if st == "Aufzhlungszeichen":
        cls = "li fertig" if t.startswith("FERTIG ") else "li"
        items.append(("p", f'<div class="{cls}"><span class="dot"></span><div>{runs_html(b["runs"])}</div></div>'))
        continue
    m = re.match(r"^(\d+)\. ", t)
    if m:
        n = m.group(1)
        body = runs_html(b["runs"], strip_prefix=m.group(0)) if b["runs"][0][0].startswith(m.group(0)) else esc(t[len(m.group(0)):])
        if in_auftrag:
            # step: bold the operator (first word), split the dash sub-list into list items
            parts = re.split(r"\s*\n– ", t[len(m.group(0)):])
            head = parts[0]
            w0, rest = head.split(" ", 1)
            body = f"<b>{esc(w0)}</b> {esc(rest)}"
            if len(parts) > 1:
                body += '<ul class="sub">' + "".join(f"<li>{esc(x)}</li>" for x in parts[1:]) + "</ul>"
            items.append(("p", f'<div class="step"><span class="nr">{n}</span><div>{body}</div></div>'))
        else:
            items.append(("p", f'<div class="num"><span class="nr">{n}</span><div>{body}</div></div>'))
        continue
    if t.startswith("«") and t.endswith("»") and len(t) > 120:
        items.append(("p", f'<blockquote>{runs_html(b["runs"])}</blockquote>'))
        continue
    cls = ' class="aa-p"' if in_auftrag else ""
    items.append(("p", f"<p{cls}>{runs_html(b['runs'])}</p>"))

assert [c["num"] for c in chapters] == list(range(1, 11)), [c["num"] for c in chapters]
assert len(toc_titles) == 10

# ---------- emit ----------
def chapter_src(c):
    out = [f'<section class="kap" data-num="{c["num"]}" data-role="{ROLE[c["num"]]}" '
           f'data-quer="{1 if c["num"] in QUER else 0}" data-title="{esc(c["title"])}">']
    for kind, h in c["items"]:
        out.append(f'<div class="blk {kind}">{h}</div>')
    out.append("</section>")
    return "\n".join(out)

t0, t1, t2, t3, t4 = title_block
toc = "\n".join(
    f'<a class="toc-row r-{ROLE[i+1]}" href="#kap-{i+1}"><span class="toc-chip">Kapitel {i+1}</span>'
    f'<span class="toc-t">{esc(tt.split(" ",1)[1])}</span><span class="toc-dots"></span>'
    f'<span class="toc-p" data-kap="{i+1}"></span></a>' for i, tt in enumerate(toc_titles))

css = (HERE / "modell.css").read_text()
js = (HERE / "seite.js").read_text()
doc = f"""<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8">
<title>{esc(t0)}</title>
<style>{css}</style></head>
<body>
<div id="out">
<div class="page cover">
  <div class="cover-art"><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
    <div class="cover-nine">9</div></div>
  <div class="cover-card">
    <div class="cover-kicker">{esc(t1)}</div>
    <h1>{esc(t0)}</h1>
    <p class="cover-sub">{esc(t2)}</p>
    <div class="cover-meta"><span>{esc(t3)}</span><span>{esc(t4)}</span></div>
  </div>
</div>
<div class="page toc-page" data-kapnum="0">
  <div class="band r-nachschlagen"><span class="band-chip">Start</span><span class="band-t">Inhalt</span></div>
  <div class="body"><div class="toc">{toc}</div></div>
</div>
</div>
<div id="src" hidden>
{"".join(chapter_src(c) for c in chapters)}
</div>
<script>{js}</script>
</body></html>"""
lw_gebaut.schreibe(str(HERE.parent / "Modelllektion_Merkmal9_Planung.html"), doc, "modelllektion-bauen")
print("ok", len(chapters), "chapters", ti, "tables")
