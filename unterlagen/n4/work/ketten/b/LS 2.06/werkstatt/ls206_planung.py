# -*- coding: utf-8 -*-
"""LS 2.06 Planungsset. Tabellen werden aus dem Abfolgeplan gelesen (nur lesen), nicht abgeschrieben."""
import html, json, os, re
from kette_layout import Page, document, PAL
import kette_grafik as I

PLAN = ("/Users/davidbasic/Desktop/BFS/B Unterricht SJ 2026-27/Lernzielketten/LS 2.06/"
        "LS 2.06 Abfolgeplan.md")
LINES = open(PLAN, encoding="utf-8").read().split("\n")

Page.FOOT_L = ("LS 2.06 · Bedeutung der Sexualentwicklung und sexuellen Identität in der "
               "Beziehungsgestaltung erkennen und verstehen · HK c3 · Planungsübersicht")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

HT = json.load(open("hoehen.json")) if os.path.exists("hoehen.json") else {}


def hh(name, default=150):
    return round(HT[name] + 2, 1) if name in HT else default


KORR = [("Rückgriffe laut Planungsübersicht, siehe unten", "Rückgriffe laut Planungsübersicht, siehe Blatt 2"),
        ("Blatt 6, Weiche 2: «ergänzen: Schweizer", "Blatt 6, Kasten Recht und Berufsrolle (unter Weiche 2): «ergänzen: Schweizer"),
        ("Blatt 3, falls die Tabelle gezeigt wird: «deutsch, 2015»", "Blatt 3, Schritt 3, Kasten Quellen weichen ab: «ergänzen: Schweizer Zahlen … die Tabelle im Buch ist deutsch»"),
        ("Die Aufteilung ist mein Entscheid", "Die Aufteilung ist Entscheid der Planung")]


def md(s):
    for a, b in KORR:
        s = s.replace(a, b)
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\bVermutung\b", "<span class='vm'>Vermutung</span>", s)
    s = re.sub(r"\bergänzen\b", "<span class='erg'>ergänzen</span>", s)
    return s


def section(head):
    i = next(n for n, l in enumerate(LINES) if l.strip() == head)
    j = next((n for n in range(i + 1, len(LINES)) if LINES[n].startswith("## ")), len(LINES))
    return LINES[i + 1:j]


def table_of(head, nth=0):
    rows, cur, k = [], [], -1
    for l in section(head):
        if l.startswith("|"):
            cur.append([c.strip() for c in l.strip().strip("|").split("|")])
        else:
            if cur:
                k += 1
                if k == nth:
                    return [r for r in cur if not set("".join(r)) <= set("-: ")]
                cur = []
    if cur and k + 1 == nth:
        return [r for r in cur if not set("".join(r)) <= set("-: ")]
    raise KeyError(head)


T = 11
CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel.w { border:0.8mm solid #1c1c1c; }
.kachel.z { border-style:dashed; }
.kachel .kk { background:var(--ln); color:#fff; font-size:6.8pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel.w .kk { background:#1c1c1c; }
.kachel .kh { font-size:8.6pt; font-weight:700; line-height:1.14; color:var(--dk); }
.kachel .kt { font-size:7.2pt; line-height:1.22; }
.rowlab { font-size:8.4pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.tbl { font-size:8.4pt; }
.tbl th { padding:1.4mm 1.8mm; font-size:8.2pt; }
.tbl td { padding:1.5mm 1.8mm; line-height:1.24; }
.tbl td.c { text-align:center; font-weight:700; font-size:9pt; }
.tbl td.q { color:#444; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:8.4pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:9.6pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.erg { background:#FFF1B8; border-bottom:0.3mm dashed #A07800; padding:0 .5mm; font-weight:700; }
.vm { background:#E9E2F5; border-bottom:0.3mm dashed #6B4E9E; padding:0 .5mm; font-weight:700; }
.rowlab2 { font-size:8.4pt; color:#555; }
"""

pages = []
ICO = {"1": "frage", "2": "treppe", "3": "kreis", "4": "schichten", "5": "herz",
       "6": "kreise3", "7": "hand", "8": "sprechen", "Z": "personen", "W1": "weiche",
       "W2": "weiche", "A": "warnung"}


def wrap(name, inner):
    return f'<div data-n="{name}">{inner}</div>'


def raw(p, name, x, y, w, inner, key=None):
    p.raw(x, y, w, hh(name), wrap(name, inner), key)


# ============================ BLATT 1 · KARTE ============================
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.06 · acht Schritte, zwei Weichen, eine Auswahl, ein Abzweig · Kind und MmB",
         1, T, band=False)


def kachel(x, y, w, h, nr, lz, head, txt, key, weiche=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(ICO[nr], 4.4, "#1c1c1c" if weiche else ln, 1.9)
    lab = f"SCHRITT {nr}" if nr.isdigit() else {"W1": "WEICHE 1", "W2": "WEICHE 2", "Z": "AUSWAHL Z", "A": "ABZWEIG"}[nr]
    cls = "kachel w" if weiche else ("kachel z" if nr == "Z" else "kachel")
    inner = (f'<div class="kk"><span>{lab}</span><span>{lz}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 0 1.6mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div class="kh">{head}</div>'
             f'<div class="kt" style="padding-top:.5mm;">{txt}</div></div></div>')
    p.el(cls, x, y, w, h, inner, key)


p.el("rowlab", 9, 15, 279, 5, "Block A und B · erkennen und einordnen · LZ = Lernziel Kind/MmB, K = Stufe")
X = [9, 49, 89, 129, 169, 209, 249]
R1 = [("1", "LZ 1/1 (Teil) · K2", "Sexualität: weiter Begriff", "fünf Merkmale, Merksatz kindliche Sexualität", "a", False),
      ("2", "LZ 1/1 · K2", "Entwicklungstabelle", "Freud mit Erikson, Spalte Bezugspersonen", "a", False),
      ("3", "LZ 1/1 · K2", "Pubertät und danach", "Pubertätsalter: Quellen weichen ab", "a", False),
      ("W1", "aus 2 und 3", "Entwicklungsstand oder Alter?", "MmB zusätzlich: äussere Einschränkungen", "a", True),
      ("4", "LZ 2/2 (Teil) · K2", "Vier Bausteine", "sexuelle Identität, Zuordnung der Zusammenfassung", "b", False),
      ("5", "LZ 2/2 · K2", "Formen der Orientierung", "Hetero- bis Pansexualität, Tab. 34", "b", False),
      ("6", "LZ 3/3 · K2", "Drei-Kreis-Modell", "Sporken 1974, Careum Abb. 12", "c", False)]
for x, (nr, lz, h, t, k, w) in zip(X, R1):
    kachel(x, 21, 38, 30, nr, lz, h, t, k, w)
for x in X[:-1]:
    p.line([(x + 38.4, 36), (x + 39.7, 36)])

p.el("rowlab", 9, 55, 279, 5, "Block C und D · begleiten · Auswahl nach Zielgruppe, Weiche vor dem Ende, Klammer, Abzweig")
R2 = [("Z", "von Schritt 6", "Wen begleiten Sie?", "Tab. 36 bis 38 nach Zielgruppe, Auswahl", "c", False),
      ("7", "LZ 3/3 · K2", "Begleiten und Rolle", "Ziele und Handlungsmöglichkeiten je Zielgruppe", "c", False),
      ("W2", "aus 7 · früher W3", "Raum, Grenze, weitergeben", "auf K2: beschreiben, nicht entscheiden", "d", True),
      ("8", "LZ 1/1 (Teil) · K2", "Klammer: Rolle in der Beziehung", "Rückgriffe je Fachrichtung", "f", False),
      ("A", "kein Lernziel", "Wenn geschwiegen wird", "geht ab von 2, 3, 4 und 7: Folgen des Wegschauens", "e", False)]
for x, (nr, lz, h, t, k, w) in zip(X, R2):
    kachel(x, 61, 38, 30, nr, lz, h, t, k, w)
for x in X[:3]:
    p.line([(x + 38.4, 76), (x + 39.7, 76)])
p.line([(x + 38.4 + 40 * 2 + 0, 76), (x + 39.7 + 40 * 2, 76)]) if False else None
p.line([(X[2] + 38.4, 76), (X[2] + 39.7, 76)])

raw(p, "formentscheid", 9, 98, 137,
    '<div class="note"><div class="nh">Formentscheid: Kette</div>'
    "Zwei von drei Nahtstellen stehen im Lehrmittel: die Entwicklung der sexuellen Identität "
    "«läuft phasenweise ab» (Careum HKB C, S. 146 bis 148), die sexuelle Orientierung ist der "
    "vierte Baustein (S. 141). Das Drei-Kreis-Modell hängt in keiner Quelle fest an den früheren "
    "Schritten. Die Reihung der Schritte 5 und 6 ist darum nur Handlungslogik und "
    "Lernziel-Reihenfolge im Schullehrplan: <span class='vm'>Vermutung</span>. Ein Fächer wäre "
    "vertretbar (Nabe «Sexualität in der Beziehungsgestaltung»); Schritte, Weichen und Übergabesätze "
    "blieben gleich, nur die Anordnung ändert sich. Entscheid offen, siehe Blatt 11.</div>", "grau")
raw(p, "legende", 151, 98, 137,
    '<div class="note"><div class="nh">Lesehilfe</div>'
    "<b>Farben:</b> blau Block A, petrol Block B, grün Block C, orange Hilfe von aussen "
    "(Fachstelle in Weiche 2), violett Klammer, rot Abzweig. Schwarzer Rand: Weiche. "
    "Gestrichelt umrandet: Auswahl, keine Weiche (Z). Z folgt auf Schritt 6 nur in der Reihenfolge der Seite, "
    "ohne Beleg: darum steht der Vermerk «von Schritt 6» an Z, kein Pfeil. Der Abzweig (A) geht von den Schritten 2, 3, 4 und 7 ab. <span class='vm'>Vermutung</span> heisst: nicht am Original belegt. "
    "<span class='erg'>ergänzen</span> heisst: Grundlage fehlt, nicht aus Modellwissen gefüllt. "
    "Lernziele Kind und MmB tragen dieselben Nummern 1 bis 3. Alle Schritte stehen auf K2.</div>", "grau")
raw(p, "bloecke", 9, 140, 279,
    '<div class="note"><div class="nh">Zuordnung der Lernziele zu den Schritten</div>'
    "<b>Lernziel 1:</b> Schritte 1, 2, 3 und 8 (Klammer). <b>Lernziel 2:</b> Schritte 4 und 5. "
    "<b>Lernziel 3:</b> Schritte 6 und 7. Die Aufteilung der drei Lernziele in acht Schritte folgt den "
    "Abschnitten der Zusammenfassung (Entscheid der Planung). Dass Schritt 4 (sexuelle Identität) zu "
    "Lernziel 2 gehört, ist eine Zuordnung der Zusammenfassung: Lernziel 2 nennt im Wortlaut nur "
    "Formen oder Arten der Sexualität. Die Zuordnung der Leistungsziele (c3.3.3 zu Lernziel 1 und 3, "
    "c3.3.4 zu Lernziel 2) ist ebenfalls eine Zuordnung der Zusammenfassung; der Schullehrplan führt "
    "alle drei Lernziele in einer gemeinsamen Zeile.</div>", "grau")
pages.append(p)

# ============================ BLATT 2 · LERNZIELE ========================
p = Page("grau", "Lernziele, Lektionen, Leistungsziele",
         "Planungsübersicht · Wortlaut Kind und MmB aus der LS-Notiz «LS 2.06» (Schullehrplan Kind S. 60, MmB S. 62)",
         2, T, band=False)
lz = table_of("## Lernziele Kind und MmB")
head = ('<tr><th style="width:12mm;">Nr. Kind</th><th style="width:100mm;">Lernziel Kind (Wortlaut)</th>'
        '<th style="width:10mm;">K</th><th style="width:12mm;">Nr. MmB</th>'
        '<th>Lernziel MmB (Wortlaut, wo verschieden)</th><th style="width:10mm;">K</th></tr>')
out = ['<table class="tbl">', head]
for r in lz[1:]:
    out.append(f'<tr><td class="c">{md(r[0])}</td><td>{md(r[1])}</td><td class="c">{md(r[2])}</td>'
               f'<td class="c">{md(r[3])}</td><td>{md(r[4])}</td><td class="c">{md(r[5])}</td></tr>')
out.append("</table>")
raw(p, "lernziele", 9, 16, 279, "".join(out))
raw(p, "lektionen", 9, 78, 137,
    '<div class="note"><div class="nh">Lektionen: Kind 8, MmB 8</div>'
    "Verteilungsvorschlag der Lehrpersonen-Ebene (Planungsübersicht, nicht verbindlich): "
    "<b>3 Lektionen</b> für Abschnitt 1 (Schritte 1 bis 3, Weiche 1), <b>2</b> für die Abschnitte 2 und 3 "
    "(Schritte 4 und 5), <b>2</b> für Abschnitt 4 (Schritte 6 und 7, Auswahl Z, Weiche 2), "
    "<b>1</b> für Abschnitt 5 mit der Auswertung der Leitfrage (Schritt 8). "
    "Zusammen 3 + 2 + 2 + 1 = 8 Lektionen, für beide Fachrichtungen gleich.</div>", "grau")
raw(p, "leistungsziele", 151, 78, 137,
    '<div class="note"><div class="nh">Leistungsziele (BFS) und K-Stufe</div>'
    "<b>c3.3.3 · K2</b> «… beschreibt Merkmale der Sexualentwicklung und der Rolle von Sexualität in der "
    "Beziehungsgestaltung.» <b>c3.3.4 · K2</b> «… umschreibt die sexuelle Identität sowie unterschiedliche "
    "Arten von Sexualität.» Die Lernziele tragen im Schullehrplan keine eigene K-Stufe. "
    "Hinweis (nicht auf den Lernendenblättern): Das Betriebsziel c3.3 trägt K4 und liegt ausserhalb der "
    "BFS-Ziele; dass «Und im Alltag?» diese Brücke schlägt, ist <span class='vm'>Vermutung</span>.</div>", "grau")
raw(p, "leitfall", 9, 114, 279,
    '<div class="note"><div class="nh">Leitfall je Fachrichtung (Planungsübersicht, wortgetreu)</div>'
    "<b>Kind:</b> Zwei vierjährige Kinder spielen in der Kita Doktor. In welcher Phase der Entwicklung sind die "
    "Kinder, was steckt hinter ihrem Spiel, und welche Rolle spielt Sexualität dabei für ihre Beziehung "
    "zueinander? <b>MmB:</b> Eine Bewohnerin der Wohngruppe möchte ihren Freund einladen. Ihre Mutter ist "
    "dagegen, weil sie Angst vor einer Schwangerschaft hat, und ein Zimmer für die beiden allein gibt es im "
    "Haus nicht. Welche Bedürfnisse zeigt die Bewohnerin, was schränkt sie ein, und welche Rolle spielt "
    "Sexualität für ihre Beziehung zum Freund?<br><b>Rückgriffe von Schritt 8:</b> Kind: Schritt 1 (Merksatz), "
    "Schritt 2 (Entwicklungstabelle) und der Inhalt von Schritt 8 selbst. MmB: der Inhalt von Schritt 8 und die "
    "äusseren Rahmenbedingungen aus Weiche 1 (im Leitfall die Mutter und das fehlende Zimmer). Ob weitere "
    "Schritte eingehen, sagt die Planungsübersicht nicht.</div>", "grau")
pages.append(p)

# ===================== BLÄTTER 3 bis 6 · SCHRITTTABELLEN =====================
steps = table_of("## Die Kette")[1:]
HEADS = ('<tr><th style="width:36mm;">Schritt · Leitfrage</th><th style="width:15mm;">LZ Kind</th>'
         '<th style="width:15mm;">LZ MmB</th><th style="width:9mm;">K</th>'
         '<th style="width:50mm;">Modell, Konzept</th><th style="width:60mm;">Beleg</th>'
         '<th>Übergabe, «Sie nehmen mit»</th></tr>')


def keyof(nr):
    return {"1": "a", "2": "a", "3": "a", "W1": "a", "4": "b", "5": "b", "6": "c", "Z": "c",
            "7": "c", "W2 (früher W3)": "d", "8 (Klammer)": "f"}[nr]


def lzcells(cell):
    """'1/1 (Teil) · K2' -> Kind, MmB, K. Ohne Schraegstrich: Text in beide Spalten."""
    lzp, _, k = cell.partition(" · ")
    k = k or "ohne"
    m = re.match(r"(\d)/(\d)(.*)", lzp)
    if m:
        return m.group(1) + m.group(3), m.group(2) + m.group(3), k
    return lzp, lzp, k


def steptable(rows):
    out = ['<table class="tbl">', HEADS]
    for r in rows:
        nr, lzc, frage, modell, beleg, ueb = r
        kind, mmb, k = lzcells(lzc)
        ln = PAL[keyof(nr)][0]
        icn = I.ico(ICO[re.match(r"(W\d|Z|\d)", nr).group(1)], 4.2,
                    "#1c1c1c" if nr.startswith("W") else ln, 1.9)
        out.append(f'<tr><td><div style="display:flex;gap:1.4mm;">{icn}<div><b style="color:{ln};">'
                   f'{md(nr)}</b> · <b>{md(frage)}</b></div></div></td>'
                   f'<td class="c">{md(kind)}</td><td class="c">{md(mmb)}</td><td class="c">{md(k)}</td>'
                   f'<td>{md(modell)}</td><td class="q">{md(beleg)}</td><td>{md(ueb)}</td></tr>')
    out.append("</table>")
    return "".join(out)


order = {r[0]: r for r in steps}
groups = [("Schritte 1 bis 3 und Weiche 1", ["1", "2", "3", "W1"], "Block A · Entwicklung"),
          ("Schritte 4 bis 6 und Auswahl Z", ["4", "5", "6", "Z"], "Block B und C · Identität, Vielfalt, Modell"),
          ("Schritt 7, Weiche 2, Schritt 8", ["7", "W2 (früher W3)", "8 (Klammer)"], "Block C bis Klammer")]
for n, (t, keys, sub) in enumerate(groups):
    p = Page("grau", f"Schritt für Schritt, Teil {n + 1}", f"Planungsübersicht · {t} · {sub}",
             3 + n, T, band=False)
    raw(p, f"steps{n}", 9, 16, 279, steptable([order[k] for k in keys]))
    if n == 2:
        raw(p, "knote", 9, 100, 279,
            '<div class="note"><div class="nh">Lesehilfe zur Tabelle</div>'
            "LZ Kind und LZ MmB tragen dieselben Nummern; steht eine Spalte als «aus 2 und 3» oder «aus 7», "
            "ist es eine Weiche, die aus Schritten abgeleitet ist. K «ohne»: Weiche oder Auswahl ohne "
            "eigene Stufe im Plan; Weiche 2 wird auf K2 gelesen. Wortlaut der Lernziele: Blatt 2. "
            "MmB-Wortlaut weicht ab bei Lernziel 2 («Arten» statt «Formen») und in der Klammerstellung "
            "von Lernziel 1. Unterschiede zwischen Kind und MmB stehen in den Spalten mit «Kind:» "
            "und «MmB:».</div>", "grau")
    pages.append(p)

# ============================ BLATT 7 · WEICHEN ===========================
p = Page("grau", "Weichen und Auswahl nach Zielgruppe",
         "Planungsübersicht · Weiche 1, Weiche 2 (früher W3), Auswahl Z", 6, T, band=False)
wt = table_of("## Weichen")
out = ['<table class="tbl"><tr><th style="width:20mm;">Weiche</th><th style="width:16mm;">nach Schritt</th>'
       '<th style="width:60mm;">Frage</th><th>Ausgänge und Konsequenz</th></tr>']
for r in wt[1:]:
    out.append(f'<tr><td class="c">{md(r[0])}</td><td class="c">{md(r[1])}</td><td><b>{md(r[2])}</b></td>'
               f'<td>{md(r[3])}</td></tr>')
out.append("</table>")
raw(p, "weichen", 9, 16, 279, "".join(out))
zt = [l for l in section("## Weichen") if l.startswith("**Keine Weiche")][0]
raw(p, "zauswahl", 9, 84, 279,
    '<div class="note"><div class="nh">Auswahl nach Zielgruppe, keine Weiche</div>' + md(zt) + "</div>", "c")
pages.append(p)

# ============================ BLÄTTER 8, 9 · VERBINDUNGEN =================
vt = table_of("## Verbindungen")[1:]
HV = ('<tr><th style="width:44mm;">Ziel A zu Ziel B</th><th style="width:26mm;">Typ</th>'
      '<th style="width:140mm;">Beleg</th><th>Übergabesatz</th></tr>')


def vtable(rows):
    out = ['<table class="tbl">', HV]
    for r in rows:
        out.append(f'<tr><td><b>{md(r[0])}</b></td><td>{md(r[1])}</td><td class="q">{md(r[2])}</td>'
                   f'<td>{md(r[3])}</td></tr>')
    out.append("</table>")
    return "".join(out)


nv = len(vt)
cut = next(i for i, r in enumerate(vt) if r[0].startswith("Z → Schritt 7"))
p = Page("grau", "Verbindungen, Teil 1", "Planungsübersicht · Typ, Beleg und Übergabesatz je Verbindung; Vermutungen sind markiert", 7, T, band=False)
raw(p, "verb1", 9, 16, 279, vtable(vt[:cut]))
pages.append(p)
p = Page("grau", "Verbindungen, Teil 2", "Planungsübersicht · Rückbezüge, Klammer und Abzweig", 8, T, band=False)
raw(p, "verb2", 9, 16, 279, vtable(vt[cut:]))
pages.append(p)

# ============================ BLATT 10 · WIDERSPRÜCHE =====================
p = Page("grau", "Widersprüche im Material",
         "Planungsübersicht · benannt, nicht geglättet · auf den Lernendenblättern als «Quellen weichen ab»", 9, T, band=False)
items = [l[2:] for l in section("## Widersprüche im Material") if l.startswith("- ")]
out = ['<table class="tbl"><tr><th style="width:44mm;">Thema</th><th>Befund mit Quelle und Seite</th></tr>']
for it in items:
    m = re.match(r"\*\*(.+?)\.\*\*\s*(.*)", it)
    out.append(f'<tr><td><b>{md(m.group(1))}</b></td><td>{md(m.group(2))}</td></tr>')
out.append("</table>")
raw(p, "wid", 9, 16, 279, "".join(out))
pages.append(p)

# ============================ BLATT 11 · LÜCKEN ===========================
p = Page("grau", "Lücken", "Planungsübersicht · alle als «ergänzen» ausgewiesen, nicht aus Modellwissen gefüllt", 10, T, band=False)
lt = table_of("## Lücken")
out = ['<table class="tbl"><tr><th style="width:150mm;">Lücke</th><th>Wo sie auf den Blättern erscheint</th></tr>']
for r in lt[1:]:
    out.append(f'<tr><td>{md(r[0])}</td><td class="q">{md(r[1])}</td></tr>')
out.append("</table>")
raw(p, "luecken", 9, 16, 279, "".join(out))
pages.append(p)

# ============================ BLATT 12 · OFFENE FRAGEN ====================
p = Page("grau", "Offene Fragen, Umstellungen, K-Stufen",
         "Planungsübersicht · Entscheide der Lehrperson, Abweichungen von der Ausgangsreihenfolge, Prüfung der Reihenfolge", 11, T, band=False)
of = [l for l in section("## Offene Fragen an David") if re.match(r"\d\.", l)]
raw(p, "offen", 9, 16, 279,
    '<div class="note"><div class="nh">Offene Fragen an die Lehrperson</div>'
    + "<br>".join(md(l) for l in of) + "</div>", "grau")
um = [l for l in section("## Umstellungen gegenüber der Ausgangsreihenfolge") if re.match(r"\d\.", l)]
raw(p, "umst", 9, 144, 279,
    '<div class="note"><div class="nh">Umstellungen gegenüber der Ausgangsreihenfolge</div>'
    + "<br>".join(md(l) for l in um) + "</div>", "grau")
kt = table_of("## K-Stufen-Prüfung")
out = ['<table class="tbl"><tr><th style="width:44mm;">Warnsignal</th><th style="width:100mm;">Befund</th><th>Umgang</th></tr>']
for r in kt[1:]:
    out.append(f'<tr><td><b>{md(r[0])}</b></td><td>{md(r[1])}</td><td>{md(r[2])}</td></tr>')
out.append("</table>")
raw(p, "kst", 9, 59, 279, "".join(out))
pages.append(p)

assert len(pages) == T, len(pages)
if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls206_planung.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
