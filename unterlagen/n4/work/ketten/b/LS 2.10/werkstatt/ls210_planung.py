# -*- coding: utf-8 -*-
"""Planungsset LS 2.10: liest den Abfolgeplan, setzt ihn blattweise (gemessene Hoehen)."""
import html, re, sys, pathlib, asyncio
from kette_layout import Page, document, PAL, CSS
import kette_grafik as I
import ls210_grafik as G
from playwright.sync_api import sync_playwright

PLAN = pathlib.Path("/Users/davidbasic/Desktop/BFS/B Unterricht SJ 2026-27/Lernzielketten/LS 2.10/LS 2.10 Abfolgeplan.md")
KSTR = ("keine gedruckte K-Stufe; Zeile c3.2.1 K2 / c3.2.2 K4 (LS-Notiz); Zusammenfassung leitet K2 ab")

Page.BAND = ""
Page.FOOT_L = ("LS 2.10 · Chancen und Risiken sozialer Medien im Betreuungsalltag kennen und danach "
               "handeln · HK c3 (Kind und MmB) · Planungsset")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:6.9pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel .kh { font-size:9pt; font-weight:700; line-height:1.14; color:var(--dk); }
.kachel .kt { font-size:7.8pt; line-height:1.22; }
.rowlab { font-size:8.4pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.6mm 2.2mm;
        font-size:8.6pt; line-height:1.25; }
.wbar b { font-size:9pt; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:8.6pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:9.6pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.tbl { font-size:8pt; table-layout:fixed; width:279mm; }
.tbl th { font-size:8pt; padding:1.2mm 1.6mm; }
.tbl td { padding:1.2mm 1.6mm; line-height:1.25; overflow-wrap:anywhere; }
.tbl td.nr { font-weight:700; text-align:center; }
.pp { font-size:9.4pt; line-height:1.3; }
.tbl.lst td { font-size:9pt; }
.pp.hh { font-size:10.4pt; font-weight:700; color:#333; }
.blk { padding-bottom:2mm; }
"""


# ------------------------------------------------------------ Plan lesen
def inl(t):
    t = html.escape(t.replace("–", "-").replace("—", "-"), quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"`(.+?)`", r"<i>\1</i>", t)
    return t


def sections():
    txt = PLAN.read_text(encoding="utf-8")
    out, name, buf = {}, None, []
    for line in txt.split("\n"):
        if line.startswith("## "):
            if name:
                out[name] = buf
            name, buf = line[3:].strip(), []
        elif name:
            buf.append(line)
    out[name] = buf
    return out


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def tables(lines):
    """Gibt (Tabellen, Restzeilen). Tabelle = (Kopf, Zeilen)."""
    tabs, rest, i = [], [], 0
    while i < len(lines):
        if lines[i].startswith("|"):
            blk = []
            while i < len(lines) and lines[i].startswith("|"):
                blk.append(lines[i]); i += 1
            rows = [cells(l) for l in blk if not re.match(r"^\|\s*-+", l)]
            tabs.append((rows[0], rows[1:]))
        else:
            rest.append(lines[i]); i += 1
    return tabs, rest


S = sections()
TK, _ = tables(S["Die Kette"])
KETTE = TK[0][1]
TL, _ = tables(S["Lernziele Kind und MmB"])
LZ = TL[0][1]
LZW = {r[0]: r[1] for r in LZ[:3]}       # "LZ 1" -> Wortlaut Kind


# ------------------------------------------------------------ Blockmodell
def table_block(tid, head, widths, rows, cls=None):
    """Liste von Bloecken: ('head', tid, html), ('row', tid, html)."""
    cg = "<colgroup>" + "".join(f'<col style="width:{w}mm">' for w in widths) + "</colgroup>"
    hh = "<tr>" + "".join(f"<th>{inl(h)}</th>" for h in head) + "</tr>"
    out = [("tab", tid, cg, hh)]
    for r in rows:
        out.append(("row", tid, "<tr>" + "".join(
            (f'<td class="nr">{c[1:]}</td>' if c.startswith("\0") else f"<td>{c}</td>") for c in r) + "</tr>"))
    return out


def list_blocks(tid, lines):
    """Absaetze und Listen eines Abschnitts als Bloecke."""
    out, items = [], []
    for ln in lines:
        s = ln.rstrip()
        if not s.strip():
            continue
        m = re.match(r"^(\d+)\.\s+(.*)$", s)
        b = re.match(r"^- (.*)$", s)
        if s.startswith("### "):
            out.append(("para", f'<div class="pp hh">{inl(s[4:])}</div>'))
        elif m:
            items.append((m.group(1) + ".", inl(m.group(2))))
        elif b:
            items.append(("•", inl(b.group(1))))
        else:
            if items:
                out += _items(tid, items); items = []
            out.append(("para", f'<div class="pp">{inl(s)}</div>'))
    if items:
        out += _items(tid, items)
    return out


_cnt = [0]


def _items(tid, items):
    _cnt[0] += 1
    t = f"{tid}{_cnt[0]}"
    cg = '<colgroup><col style="width:9mm"><col style="width:270mm"></colgroup>'
    out = [("tab", t, cg, "")]
    for n, tx in items:
        out.append(("row", t, f'<tr><td class="nr">{n}</td><td>{tx}</td></tr>'))
    return out


def para(txt, head=False):
    return ("para", f'<div class="pp{" hh" if head else ""}">{inl(txt)}</div>')


# ------------------------------------------------------------ Gruppen
GROUPS = []   # (Titel, Untertitel, Schluessel, Bloecke)

# 2 Formentscheid und Rahmen
fo = [l for l in S["Formentscheid"] if l.strip()]
b = [para("Formentscheid", True)] + [("para", f'<div class="pp">{inl(l)}</div>') for l in fo]
b += [para("Rahmen", True)] + list_blocks("r", S["Rahmen"])
szene = [l for l in S["Die Kette"] if l.startswith("Szene der Leitfrage")]
b += [para("Szene der Leitfrage", True)] + [("para", f'<div class="pp">{inl(l)}</div>') for l in szene]
GROUPS.append(("Formentscheid und Rahmen", "Form der Kette, Rahmen über allen Blättern, Szene", "grau", b))

# 3 Grundlage
GROUPS.append(("Grundlage und fehlende Grundlagen",
               "Lernziele, Fachtexte, was am Original nachgesehen wurde, was fehlt (ergänzen)", "grau",
               list_blocks("g", S["Grundlage"])))

# 4 Lernziele
rows = []
for r in LZ:
    rows.append([inl(r[0]), inl(r[1]), inl(r[2]), inl(r[3]), inl(r[4]), inl(r[5])])
b = table_block("lz", ["Nr. Kind", "Wortlaut Kind", "K-Stufe", "Nr. MmB", "Wortlaut MmB", "K-Stufe"],
                [16, 112, 55, 16, 24, 56], rows)
rest = [l for l in S["Lernziele Kind und MmB"] if l.strip() and not l.startswith("|")]
b += [("para", f'<div class="pp">{inl(l)}</div>') for l in rest if not l.startswith("Die drei")]
GROUPS.append(("Lernziele Kind und MmB",
               "Wortlaut laut Lernsituations-Notiz im Tresor; Lektionen; K-Stufe nur, wo gedruckt", "grau", b))

# 5 Schritt fuer Schritt
KMAP = {"1": KSTR, "2": KSTR, "3": KSTR, "4": KSTR, "5": KSTR, "6": KSTR}
rows = []
for r in KETTE:
    nr, lzk, frage, modell, beleg, mit = r
    if nr.isdigit():
        n = lzk.split("/")[0].replace("LZ", "").strip()
        lzcell = f"<b>LZ {n}.</b> " + inl(LZW[f"LZ {n}"])
        mm = f"LZ {n}, wortgleich"
        ks = inl(KSTR)
        if nr == "5":
            ks += " (Beispiel im Wortlaut)"
        if nr == "6":
            ks += " (Zuordnung Erschliessung)"
        sch = f"<b>Schritt {nr}</b><br>{inl(frage)}"
    elif nr == "W1":
        lzcell, mm, ks = "aus Schritt 2 (kein eigenes Lernziel)", "-", "-"
        sch = f"<b>Weiche W1</b><br>{inl(frage)}"
    else:
        lzcell = ("<b>c3.2.1</b> (Teil 1) und <b>c3.2.2</b> (Teil 2); Wortlaut siehe Tabelle Lernziele. "
                  "Kein eigener «Ich kann»-Satz.")
        mm = "wortgleich"
        ks = "Teil 1: K2 gedruckt. Teil 2: K4 gedruckt; Platz im Plan: Vermutung."
        sch = f"<b>Klammer K</b><br>{inl(frage)}"
    rows.append([sch, lzcell, mm, ks, inl(modell), inl(beleg), inl(mit)])
b = table_block("kt", ["Schritt", "Lernziel Kind (Nr., Wortlaut)", "Lernziel MmB", "K-Stufe", "Modell, Konzept",
                       "Beleg (Quelle, Seite)", "Übergabe: Sie nehmen mit"],
                [28, 38, 19, 26, 60, 56, 52], rows)
GROUPS.append(("Schritt für Schritt", "Schritte, Weiche W1 und Klammer K mit Lernziel, K-Stufe, Modell, Beleg und Übergabe",
               "grau", b))

# 6 Verbindungen
TV, _ = tables(S["Verbindungen"])
rows = [[f"<b>{inl(r[0])}</b>", inl(r[1]), inl(r[2]), inl(r[3])] for r in TV[0][1]]
b = table_block("vb", ["Ziel A → Ziel B", "Typ", "Beleg", "Übergabesatz"], [46, 31, 106, 96], rows)
GROUPS.append(("Verbindungen", "Typ, Beleg und Übergabesatz je Verbindung", "grau", b))

# 7 Weichen, Rueckbezuege
TW, wrest = tables(S["Weichen"])
rows = [[f"<b>{inl(r[0])}</b>", inl(r[1]), inl(r[2]), inl(r[3])] for r in TW[0][1]]
b = table_block("wc", ["Nr", "nach Schritt", "Frage", "Ausgänge und Konsequenz"], [10, 16, 40, 213], rows)
b += [("para", f'<div class="pp">{inl(l)}</div>') for l in wrest if l.strip()]
b += [para("Rückbezüge, Abzweige, Klammer", True)] + list_blocks("rb", S["Rückbezüge, Abzweige, Klammer"])
GROUPS.append(("Weichen, Rückbezüge, Abzweige, Klammer", "eine Weiche, ein Abzweig, zwei Rückbezüge, Klammer K in zwei Teilen",
               "grau", b))

# 8 Umstellungen
GROUPS.append(("Umstellungen gegenüber der Ausgangsreihenfolge", "Ausgangsreihenfolge ist die Reihenfolge der drei Lernziele im Lehrplan",
               "grau", list_blocks("um", S["Umstellungen gegenüber der Ausgangsreihenfolge"])))

# 9 K-Stufen-Pruefung
TKP, krest = tables(S["K-Stufen-Prüfung"])
b = [("para", f'<div class="pp">{inl(l)}</div>') for l in krest if l.strip()]
rows = [[f"<b>{inl(r[0])}</b>", inl(r[1]), inl(r[2])] for r in TKP[0][1]]
b += table_block("kp", ["Warnsignal", "Befund", "Umgang"], [36, 118, 125], rows)
GROUPS.append(("K-Stufen-Prüfung", "Reihenfolge der Schritte gegen die gedruckten K-Stufen", "grau", b))

# 10 Widersprueche
GROUPS.append(("Widersprüche im Material", "nicht geglättet: beide Seiten stehen mit Quelle und Land",
               "e", list_blocks("wi", S["Widersprüche im Material"])))
# 11 Luecken
GROUPS.append(("Lücken (ergänzen)", "keine Lücke wird aus dem Modellwissen gefüllt", "e",
               list_blocks("lk", S["Lücken"])))
# 12 Offene Fragen
b = [para("Kurzfassung «Und im Alltag?» (Blatt 1 der Lernenden)", True)] + list_blocks("ka", S["Kurzfassung für den Alltag"])
b += [para("Offene Fragen an David", True)] + list_blocks("of", S["Offene Fragen an David"])
GROUPS.append(("Offene Fragen und Kurzfassung", "Entscheide, die nicht ich treffe", "grau", b))


# ------------------------------------------------------------ Messen und Packen
H_AVAIL = 177.0
GAP = 2.0


def tc(tid):
    return 'tbl lst' if tid[-1].isdigit() else 'tbl'


def mm_(px):
    return px * 25.4 / 96


def measure(groups):
    """Haengt an jeden Block die Hoehe in mm."""
    parts, idx = [], []
    for gi, (_, _, _, bl) in enumerate(groups):
        for bi, blk in enumerate(bl):
            k = blk[0]
            if k == "para":
                parts.append(f'<div class="m" style="width:279mm"><div class="blk">{blk[1]}</div></div>')
            elif k == "tab":
                parts.append(f'<div class="m" style="width:279mm"><table class="{tc(blk[1])}">{blk[2]}{blk[3]}</table></div>')
            else:
                tid = blk[1]
                cg = next(x[2] for x in bl if x[0] == "tab" and x[1] == tid)
                parts.append(f'<div class="m" style="width:279mm"><table class="{tc(tid)}">{cg}{blk[2]}</table></div>')
            idx.append((gi, bi))
    doc = (f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS}{CSS_X}"
           f".m{{position:absolute;left:0;top:0;}}</style></head><body>{''.join(parts)}</body></html>")
    # jeder .m an gleicher Stelle; per JS einzeln messen
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1123, "height": 794})
        pg.set_content(doc)
        pg.wait_for_timeout(300)
        hs = pg.evaluate("() => [...document.querySelectorAll('.m')].map(e => e.getBoundingClientRect().height)")
        b.close()
    res = [[None] * len(bl) for (_, _, _, bl) in groups]
    for (gi, bi), h in zip(idx, hs):
        res[gi][bi] = mm_(h)
    return res


def pack(groups):
    hs = measure(groups)
    sheets = []   # (gruppe, [html], hoehe)
    for gi, (title, sub, key, bl) in enumerate(groups):
        cur, curh, open_tab = [], 0.0, None
        tabs = {x[1]: (x, hs[gi][i]) for i, x in enumerate(bl) if x[0] == "tab"}
        pieces = []   # (kind, html, h, tid)
        for i, x in enumerate(bl):
            pieces.append((x, hs[gi][i]))
        sh = []
        for x, h in pieces:
            if x[0] == "tab":
                continue
            need = h
            if x[0] == "row":
                tab, th = tabs[x[1]]
                if open_tab != x[1]:
                    need += th + GAP
            if cur and curh + need > H_AVAIL:
                sh.append((cur, curh)); cur, curh, open_tab = [], 0.0, None
                need = h + (tabs[x[1]][1] + GAP if x[0] == "row" else 0)
            if x[0] == "row":
                if open_tab != x[1]:
                    cur.append(("tabopen", x[1]))
                    curh += tabs[x[1]][1] + GAP
                    open_tab = x[1]
                cur.append(("row", x[2]))
                curh += h
            else:
                open_tab = None
                cur.append(("para", x[1]))
                curh += h
        if cur:
            sh.append((cur, curh))
        n = len(sh)
        for k, (items, h) in enumerate(sh):
            # HTML bauen
            out, intab, curtid = [], False, None
            for kind, v in items:
                if kind == "tabopen":
                    if intab:
                        out.append("</table></div>")
                    cg = next(z[2] for z in bl if z[0] == "tab" and z[1] == v)
                    hh = next(z[3] for z in bl if z[0] == "tab" and z[1] == v)
                    out.append(f'<div class="blk"><table class="{tc(v)}">{cg}{hh}')
                    intab = True
                elif kind == "row":
                    out.append(v)
                else:
                    if intab:
                        out.append("</table></div>"); intab = False
                    out.append(f'<div class="blk">{v}</div>')
            if intab:
                out.append("</table></div>")
            t2 = title + (f" (Teil {k+1} von {n})" if n > 1 else "")
            sheets.append((t2, sub, key, "".join(out), h + 2.5))
    return sheets


SHEETS = pack(GROUPS)
LUECKEN_NR = 2 + [x[0] for x in SHEETS].index('Lücken (ergänzen)')
T = 1 + len(SHEETS)
pages = []

# ---------------------------------------------------------------- Blatt 1: Karte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.10 · sechs Schritte, eine Weiche, ein Abzweig, eine Klammer in zwei Teilen",
         1, T, band=False)


def kachel(x, y, w, h, kopf, rechts, head, txt, key, icon, dashed=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.4, ln if not dashed else dk, 1.9)
    inner = (f'<div class="kk"><span>{kopf}</span><span>{rechts}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 0 1.6mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div class="kh">{head}</div>'
             f'<div class="kt" style="padding-top:.6mm;">{txt}</div></div></div>')
    p.el("kachel", x, y, w, h, inner, key, f"border-style:{'dashed' if dashed else 'solid'};")


p.el("rowlab", 9, 15, 279, 5, "Schritte 1 bis 6 mit der Weiche W1 · Lernziel Kind / MmB · K-Stufe")
X = [9 + 40.5 * i for i in range(7)]
KS = "keine gedr. K-Stufe"
ROW1 = [
    ("SCHRITT 1", "LZ 1 / 1", "Medienart bestimmen", "vier Medienarten<br>Kinderpflege S. 538-539 (DE)<br>" + KS, "a", "handy"),
    ("SCHRITT 2", "LZ 2 / 2", "Nutzer und Zwecke", "Aufgaben, vier Nutzergruppen<br>Kinderpflege S. 540 (DE), Careum S. 125<br>" + KS, "a", "personen"),
    ("WEICHE W1", "aus Schritt 2", "Altersstufe oder Zugang", "Kind: Altersstufe, Careum S. 127-128<br>MmB: Zugang, Careum S. 125, 130<br>Ausgang bestimmt Fortsetzung: Vermutung", "grau", "weiche"),
    ("SCHRITT 3", "LZ 2 / 2", "Was die Person sucht", "Selbstdarstellung, Sozialisation<br>Careum S. 126-128, 130; HEP Band 2 S. 50-51, 361 (DE)<br>" + KS, "b", "herz"),
    ("SCHRITT 4", "LZ 3 / 3", "Chance und Risiko", "Gegensatzpaar<br>Kinderpflege S. 543-545 (DE), Careum S. 128, 130<br>" + KS, "b", "waage"),
    ("SCHRITT 5", "LZ 3 / 3", "Cybermobbing", "Mobbing und Cybermobbing<br>Jugend und Medien S. 30-31 (CH)<br>" + KS, "e", "warnung"),
    ("SCHRITT 6", "LZ 3 / 3", "Schutzfaktoren", "vier Faktoren, drei Bereiche<br>Careum S. 129 (CH)<br>" + KS, "c", "schild"),
]
for x, (k, r, h, t, ky, ic) in zip(X, ROW1):
    kachel(x, 21, 36, 44, k, r, h, t, ky, ic)
for x in X[:-1]:
    p.line([(x + 36.3, 43), (x + 40.2, 43)])

p.el("rowlab", 9, 70, 279, 5, "Abzweig, Klammer, Rückbezug und Ausblick")
ROW2 = [
    ("ABZWEIG A1", "von Schritt 5", "Ernstfall und Folgen", "Folgen, Schweizer Recht, Vorgehen<br>Jugend und Medien S. 30-32 (CH)<br>weitere Anschlussstellen Schritt 3, 4: Vermutung", "d", "sprechen", False),
    ("KLAMMER K · TEIL 1", "c3.2.1 · K2 gedruckt", "Was ist neu, was geblieben?", "dieselbe Leitfrage, zweite Antwort<br>didaktischer Vorschlag, kein Fachbeleg", "f", "lupe", False),
    ("KLAMMER K · TEIL 2", "c3.2.2 · K4 gedruckt", "Aufgabe oder private Nutzung?", "Platz im Plan: Vermutung<br>ergänzen: Berufskodex, Abgrenzung", "f", "waage", False),
    ("RÜCKBEZUG", "LS 2.09 (c3.2.2)", "Eigene Nutzung", "führt in Klammer Teil 2<br>Platz Vermutung (Widerspruch 12)", "grau", "kalender", True),
    ("AUSBLICK", "Betrieb c3.2 · K3", "Begleiten", "Leistungsziel Betrieb, kein BFS-Ziel<br>Zuordnung nicht geprüft", "grau", "hand", True),
]
for x, (k, r, h, t, ky, ic, ds) in zip(X, ROW2):
    kachel(x, 76, 36, 41, k, r, h, t, ky, ic, ds)
p.el("kachel", X[5], 76, 36 + 40.5 - 0, 41,
     '<div class="kk"><span>LEGENDE</span><span></span></div><div style="padding:1.4mm 1.8mm;font-size:7.8pt;line-height:1.25;">'
     "<b>Lernziel Kind / MmB:</b> gleiche Nummer in beiden Fachrichtungen, Wortlaut gleich.<br>"
     "<b>CH:</b> Schweizer Quelle. <b>DE:</b> deutsches Lehrmittel, kein Schweizer Stand.<br>"
     "<b>Vermutung:</b> nicht am Material belegt. <b>ergänzen:</b> Grundlage fehlt.</div>", "grau")

p.el("wbar", 9, 122, 279, 15,
     "<b>Weiche W1 (nach Schritt 2)</b> Kind: Altersstufe (Careum S. 127-128; Lücke 6 bis 10 Jahre: ergänzen). "
     "MmB: Zugang offen oder erschwert, Digital Outsider ja oder nein (Careum S. 125, 130; S. 131 nur Volltext). "
     "Schwach belegt: dass die Einschätzung aus Schritt 2 die Fortsetzung steuert. "
     "Die Trennung nach Fachrichtung ist eine Markierung, keine Weiche.")
p.el("note", 9, 142, 279, 36.5,
     '<div class="nh">K-Stufe der drei «Ich kann»-Lernziele</div>'
     f"<b>{KSTR}.</b> Die LS-Notiz stellt LZ 1 bis 3 unter «Zu c3.2.1 und c3.2.2 (gemeinsame Zeile im SLP)». "
     "Die Zeile trägt c3.2.1 K2 und c3.2.2 K4. Die Zusammenfassung ordnet die drei Lernziele nur c3.2.1 zu "
     "und leitet K2 ab; die Planungsübersicht nennt «höchste K-Stufe K4». Operatoren: «beschreiben» (LZ 1), "
     "«erläutern» (LZ 2, 3); die Operatorenliste macht keine K-Zuordnung. <b>Offene Frage Nr. 1 an David:</b> "
     "Zeigen die Lernendenblätter keine K-Stufe der «Ich kann»-Lernziele oder die der Leistungsziele?<br><br>"
     "<b>Form: Kette</b> (knapper Entscheid, Fächer als Alternative geprüft, siehe Blatt 2). Sechs Schritte, "
     "eine Weiche, ein Abzweig, Klammer in zwei Teilen. <b>Lektionen:</b> Kind 6, MmB 6; Zuordnung zu den "
     "Schritten ist Vermutung (Blatt 4). <b>Offene Punkte:</b> Careum ab S. 131, MmB-Risiken, Kennzahlen "
     "nur deutsch und alt: alle als «ergänzen» (Lücken, Blatt " + str(LUECKEN_NR) + ").", "grau")
pages.append(p)

# ---------------------------------------------------------------- Folgeblaetter
for n, (title, sub, key, body, h) in enumerate(SHEETS, 2):
    p = Page("grau", title, "Planungsübersicht · " + sub, n, T, band=False)
    p.raw(9, 17, 279, round(h, 1), body)
    pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_planung.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
    for i, s in enumerate(SHEETS, 2):
        print(i, s[0], round(s[4], 1))
