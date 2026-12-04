# -*- coding: utf-8 -*-
"""Planungsset LS 2.12 (Kind und MmB). Tabellen werden aus dem Abfolgeplan gelesen."""
import re, html, pathlib
from kette_layout import Page, document, PAL
import kette_grafik as I

PLAN = pathlib.Path("..") / "LS 2.12 Abfolgeplan.md"
TXT = PLAN.read_text(encoding="utf-8")

Page.BAND = ("<b>Rahmen um alles: Die richtigen Personen erfahren das Richtige, sachlich und "
             "nachvollziehbar.</b> In der Sitzung werden Informationen ausgetauscht und "
             "Entscheidungen getroffen, im Protokoll und im Bericht wird beschrieben statt "
             "gewertet, und in der E-Mail gehört nichts Vertrauliches.")
Page.FOOT_L = ("LS 2.12 · Sich an Sitzungsvorbereitungen, -durchführung und Auswertung "
               "beteiligen, Dokumente verfassen · HK d5 (Kind und MmB)")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:7.2pt; padding:.9mm 1.8mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:9pt; line-height:1.28; }
.wbar b { font-size:9.6pt; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:8.6pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:9.8pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.tbl { table-layout:fixed; font-size:9pt; line-height:1.24; }
.tbl th { padding:1.3mm 1.8mm; font-size:8.6pt; }
.tbl td { padding:1.4mm 1.8mm; vertical-align:top; }
.tbl td.c { text-align:center; font-weight:700; }
.tbl td.nr { font-weight:700; font-size:9pt; }
.tbl .wl { color:#333; }
.erg { font-weight:700; color:#A8402F; }
.kf { font-size:9.2pt; line-height:1.3; }
.kf p { margin:0 0 1.5mm 0; }
.kf .it { padding:1.2mm 0; border-bottom:0.25mm solid #d5d5d5; }
"""


# ----------------------------------------------------------------- Plan lesen
def sect(name):
    m = re.search(r"^## " + re.escape(name) + r"[^\n]*\n(.*?)(?=^## |\Z)", TXT, re.S | re.M)
    return m.group(1)


def md(s):
    s = s.replace("–", "-").replace("—", "-")
    s = html.escape(s.strip(), quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\bergänzen\b", "<span class='erg'>ergänzen</span>", s)
    s = re.sub(r"S\. (?=\d)", "S.&#160;", s)
    return s


def table(text):
    rows = []
    for ln in text.splitlines():
        if ln.startswith("|"):
            cells = [c.strip() for c in ln.strip().strip("|").split("|")]
            if set("".join(cells)) <= set("-: "):
                continue
            rows.append(cells)
    return rows[1:]


def items(text, marker):
    out, cur = [], None
    for ln in text.splitlines():
        if re.match(marker, ln):
            cur = re.sub(marker, "", ln, count=1)
            out.append(cur)
        elif cur is not None and ln.strip() and not ln.startswith("#"):
            out[-1] += " " + ln.strip()
    return out


LZ = {r[0]: r for r in table(sect("Lernziele Kind und MmB")) if r[0].isdigit()}
KETTE = table(sect("Die Kette"))
VERB = table(sect("Verbindungen"))
WEICH = table(sect("Weichen"))
KPRF = table(sect("K-Stufen-Prüfung"))
LUECKEN = items(sect("Lücken"), r"^\d+\. ")
WIDER = items(sect("Widersprüche im Material"), r"^- ")
WIDER = [t.replace("die Tabelle oben folgt ihr", "die Schrittetabelle (Blätter 2 bis 4) folgt ihr")
         .replace("Ich gebe daraus keinen Rechtsstand weiter", "Daraus wird kein Rechtsstand weitergegeben")
         for t in WIDER]
UMST = items(sect("Umstellungen gegenüber der Ausgangsreihenfolge"), r"^\d+\. ")
RUECK = items(sect("Rückbezüge, Abzweige, Klammer"), r"^- ")
STEP_LZ = {1: "1", 2: "4", 3: "2", 4: "3", 5: "5", 6: "6", 7: "7", 8: "7"}
pages = []
T = 11


def tabellenkopf(cols):
    cg = "".join(f'<col style="width:{w}mm">' for _, w in cols)
    th = "".join(f"<th>{n}</th>" for n, _ in cols)
    return f"<table class='tbl'><colgroup>{cg}</colgroup><tr>{th}</tr>"


# --------------------------------------------------------------- Blatt 1: Karte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.12 · acht Schritte, drei Weichen, Kind und MmB", 1, T)
TIT = {1: ("personen", "Welche Sitzung ist das?", "Gefässe nach Tab. 23, drei Phasen", "a", "Careum S. 96-97"),
       2: ("mediation", "Wer leitet, wer schreibt?", "Leitung, Protokollführung, Beitrag aller", "a", "Careum S. 96, 98, 103-104"),
       3: ("kalender", "Ist alles bereit?", "vier Fragen, Einladung, Traktandenliste", "a", "Careum S. 97-100"),
       4: ("sprechen", "Sitzung führen", "einsteigen, arbeiten, aussteigen", "c", "Careum S. 101-103"),
       5: ("lupe", "Sitzung auswerten", "fünf Reflexionsbereiche, Rückpfeil", "c", "Careum S. 106"),
       6: ("dokument", "Protokoll", "Regeln, vier Formen", "b", "Careum S. 103-106"),
       7: ("dokument", "Bericht", "sammeln, analysieren, verfassen", "b", "Careum S. 79-86"),
       8: ("brief", "Brief oder E-Mail", "Aufbau, Stil, Vertrauliches", "b", "Careum S. 87-96")}


def kachel(x, y, w, h, nr):
    icon, t, sub, key, beleg = TIT[nr]
    ln, bg, dk = PAL[key]
    lz = STEP_LZ[nr]
    ks = [r for r in KETTE if r[0] == str(nr)][0][1].split("·")[1].strip()
    inner = (f'<div class="kk"><span>SCHRITT {nr}</span><span>LZ {lz}/{lz} · {ks}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{I.ico(icon, 5.0, ln, 1.9)}<div><div style="font-size:10pt;font-weight:700;'
             f'line-height:1.12;color:{dk};">{t}</div>'
             f'<div style="font-size:8.2pt;line-height:1.2;margin-top:.7mm;">{sub}</div>'
             f'<div style="font-size:8pt;line-height:1.2;margin-top:.9mm;color:#555;">{beleg}</div>'
             f'</div></div>')
    p.el("kachel", x, y, w, h, inner, key)


p.el("rowlab", 9, 26, 279, 5, "Teil 1 und 2 · Sitzung vorbereiten, durchführen, auswerten")
X1 = [9 + 56 * i for i in range(5)]
for x, nr in zip(X1, range(1, 6)):
    kachel(x, 31, 46, 28, nr)
for x in X1[:-1]:
    p.line([(x + 46.4, 45), (x + 55.6, 45)])
p.line([(X1[4] + 23, 59.4), (X1[4] + 23, 64.5), (X1[2] + 23, 64.5), (X1[2] + 23, 59.8)],
       dashed=True, grey=True)
p.el("alab", X1[2] + 26, 65.2, 130, 4,
     "<span style='font-weight:400;font-size:8.4pt;color:#555;'>Rückpfeil: Auswertung und Pendenzen "
     "führen in die nächste Vorbereitung (Careum S.&#160;99, 106).</span>")
p.el("wbar", 9, 72, 270, 14,
     "<b>Weiche 1 · nach Schritt 4</b> &nbsp; Ist das Thema abschliessend behandelt? "
     "<b>Ja:</b> Beschluss. <b>Nein:</b> Pendenz mit verantwortlicher Person, zurück zu Schritt 3. "
     "Hinweis: «Verschiedenes», nie ein schwerwiegender Entscheid (S.&#160;98).")
p.el("rowlab", 9, 90, 279, 5, "Teil 3 · Dokumente verfassen")
X2 = [9, 65, 121]
for x, nr in zip(X2, (6, 7, 8)):
    kachel(x, 95, 46, 28, nr)
for x in X2[:-1]:
    p.line([(x + 46.4, 109), (x + 55.6, 109)])
p.el("wbar", 9, 128, 79, 22,
     "<b>Weiche 2 · nach Schritt 6</b><br>Wozu dient das Protokoll? Beschlussprotokoll, "
     "zusammenfassendes Protokoll, Wortprotokoll oder Aktennotiz (S.&#160;103-106).")
p.el("wbar", 92, 128, 79, 22,
     "<b>Weiche 3 · nach Schritt 8</b><br>Enthält die Nachricht Vertrauliches? Ja: nicht per "
     "E-Mail (S.&#160;95-96). Was stattdessen gilt: <span class='erg'>ergänzen</span>.")
p.el("note", 177, 90, 102, 36,
     '<div class="nh">Formentscheid: Kette</div>'
     "Kette mit einem Rückpfeil von der Auswertung zur nächsten Vorbereitung. Gegen einen Kreis: "
     "Nur die Schritte 3 bis 5 kehren wieder. Gegen einen Fächer: Die Schritte 2 bis 5 bauen "
     "aufeinander auf. Der Entscheid ist knapp: Die Schritte 6 bis 8 stehen im Material "
     "nebeneinander und sind nur teilweise verkettet. Ob der hintere Teil als Fächer "
     "«Dokumente» gezeichnet werden soll, entscheidet David.", "grau")
p.el("note", 9, 155, 160, 20,
     '<div class="nh">Lektionen</div>'
     "<b>Kind 8, MmB 8.</b> Vorschlag der Planungsübersicht, nicht verbindlich (gleich für Kind und "
     "MmB): Block 1 Abschnitte 1 bis 4 in drei Lektionen, Block 2 Protokoll in zwei, Block 3 "
     "Bericht und Korrespondenz in drei.", "grau")
p.el("note", 177, 129, 102, 54,
     '<div class="nh">K-Stufe mit Stern (*)</div>'
     "Zugeordnet, nicht gedruckt. Der Lehrplan druckt K nur bei drei Leistungszielen "
     "(LS-Notiz, Zeilen 54 bis 56):<br>"
     "<b>d5.1.1 K3</b> «… erstellt Berichte und Korrespondenz anhand von Beispielen.»<br>"
     "<b>d5.5.1 K3</b> «… verfasst Beispielprotokolle.»<br>"
     "<b>d5.5.2 K2</b> «… erklärt die Grundprinzipien der Vorbereitung, Durchführung und "
     "Auswertung einer Sitzung.»<br>"
     "Die Zuordnung der sieben Lernziele zu diesen Leistungszielen ist nur "
     "interpretiert: <span class='erg'>ergänzen</span> (Bestätigung durch David).", "grau")
pages.append(p)

# --------------------------------------------------- Tabelle der Schritte
COLS = [("Schritt", 11), ("Lernziel Kind", 50), ("Lernziel MmB", 36), ("K", 9),
        ("Modell, Konzept", 60), ("Beleg (Quelle, Seite)", 43), ("Übergabe", 70)]


def schritt_zeile(r):
    nr = r[0]
    lz = LZ[STEP_LZ[int(nr)]]
    key = {1: "a", 2: "a", 3: "a", 4: "c", 5: "c", 6: "b", 7: "b", 8: "b"}[int(nr)]
    ln = PAL[key][0]
    mm = lz[4]
    WL = lz[1]
    mm = "wortgleich" if mm.startswith("wortgleich") else mm.replace(" (inhaltsgleich, andere Wortstellung)", "")
    return (f'<tr><td class="nr" style="color:{ln};">{nr}</td>'
            f'<td><b>LZ {lz[0]}</b> · {md(WL)}</td>'
            f'<td><b>LZ {lz[3]}</b> · {md(mm)}</td>'
            f'<td class="c">{md(r[1].split("·")[1])}</td>'
            f'<td>{md(r[3])}</td><td>{md(r[4])}</td><td>{md(r[5])}</td></tr>')


STEPS = [r for r in KETTE]
GROUPS = [(1, 3), (4, 5), (6, 8)]       # Schritte je Blatt, nach Messung angepasst
H = {}                                   # Höhen je Blatt, nach Messung gesetzt
H.update({2: 128, 3: 90, 4: 116})
Ns = 2
for g, (a, b) in enumerate(GROUPS):
    p = Page("grau", f"Schritt für Schritt, Teil {g+1}",
             f"Planungsübersicht · Schritte {a} bis {b} · Lernziel Kind und MmB, Modell, Beleg, Übergabe",
             Ns, T, band=False)
    rows = "".join(schritt_zeile(r) for r in STEPS[a - 1:b])
    p.raw(9, 16, 279, H[Ns], tabellenkopf(COLS) + rows + "</table>")
    if g == len(GROUPS) - 1:
        p.el("note", 9, 16 + H[Ns] + 4, 279, 20,
             '<div class="nh">Lesehilfe</div>'
             "K mit Stern: zugeordnet, nicht gedruckt. «deutsch» im Modell: deutsche Quelle, nicht "
             "Schweizer Stand. LZ-Nummern sind in beiden Fachrichtungen gleich; verschieden im "
             "Wortlaut sind 3, 4 und 7. Careum = Careum HKB D (2021), Schweizer Lehrmittel.", "grau")
    pages.append(p)
    Ns += 1

# --------------------------------------------------- Weichen und Rückbezüge
p = Page("grau", "Weichen, Rückbezüge, Abzweige, Klammer",
         "Planungsübersicht · drei Weichen mit Ausgängen, Rückbezüge, keine Abzweige, keine Klammer", Ns, T, band=False)
WC = [("Nr", 9), ("nach Schritt", 18), ("Frage", 50), ("Ausgänge und Konsequenz", 202)]
rows = "".join(f'<tr><td class="nr">{md(r[0])}</td><td class="c">{md(r[1])}</td>'
               f'<td><b>{md(r[2])}</b></td><td>{md(r[3])}</td></tr>' for r in WEICH)
H[Ns] = 45
p.raw(9, 16, 279, H[Ns], tabellenkopf(WC) + rows + "</table>")
ritems = "".join(f'<div class="it">{md(t)}</div>' for t in RUECK)
HR = 74
p.el("note", 9, 16 + H[Ns] + 4, 279, HR,
     '<div class="nh">Rückbezüge, Abzweige, Klammer</div><div class="kf">' + ritems + "</div>", "grau")
pages.append(p)
Ns += 1

# --------------------------------------------------- Verbindungen
VC = [("Ziel A → Ziel B", 40), ("Typ", 34), ("Beleg (Quelle + Seite) oder Vermutung", 131), ("Übergabesatz", 74)]
VG = [(0, 6), (6, 12), (12, len(VERB))]
H.update({Ns: 113, Ns + 1: 98, Ns + 2: 92.5})
for g, (a, b) in enumerate(VG):
    p = Page("grau", f"Verbindungen, Teil {g+1}",
             f"Planungsübersicht · Verbindungen {a+1} bis {min(b, len(VERB))} von {len(VERB)} · Typ nach den fünf Beziehungstypen, «Vermutung» heisst nicht belegt",
             Ns, T, band=False)
    rows = "".join(f'<tr><td><b>{md(r[0])}</b></td><td>{md(r[1])}</td><td>{md(r[2])}</td>'
                   f'<td>{md(r[3])}</td></tr>' for r in VERB[a:b])
    p.raw(9, 16, 279, H[Ns], tabellenkopf(VC) + rows + "</table>")
    pages.append(p)
    Ns += 1

# --------------------------------------------------- Umstellungen, K-Prüfung
p = Page("grau", "Umstellungen und K-Stufen-Prüfung",
         "Planungsübersicht · Reihenfolge 1, 4, 2, 3, 5, 6, 7a, 7b · K2 vorne, erste Produktion in Schritt 6", Ns, T, band=False)
H[Ns] = 73
KC = [("Warnsignal", 50), ("Befund", 110), ("Umgang", 119)]
rows = "".join(f'<tr><td><b>{md(r[0])}</b></td><td>{md(r[1])}</td><td>{md(r[2])}</td></tr>' for r in KPRF)
p.raw(9, 16, 279, H[Ns], tabellenkopf(KC) + rows + "</table>")
uit = "".join(f'<div class="it">{md(t)}</div>' for t in UMST)
p.el("note", 9, 16 + H[Ns] + 4, 279, 82,
     '<div class="nh">Umstellungen gegenüber der Ausgangsreihenfolge (1, 2, 3, 4, 5, 6, 7)</div><div class="kf">'
     + uit + "</div>", "grau")
pages.append(p)
Ns += 1

# --------------------------------------------------- Widersprüche, Lücken
p = Page("grau", "Widersprüche im Material",
         "Planungsübersicht · benannt, nicht geglättet · auf den Lernendenblättern als kurzer Hinweis im Kasten", Ns, T, band=False)
wit = "".join(f'<div class="it">{md(t)}</div>' for t in WIDER)
p.el("note", 9, 16, 279, 178, '<div class="kf">' + wit + "</div>", "grau")
pages.append(p)
Ns += 1

p = Page("grau", "Lücken, die auf den Blättern «ergänzen» heissen",
         "Planungsübersicht · nichts davon aus Modellwissen gefüllt", Ns, T, band=False)
lit = "".join(f'<div class="it"><b>{i+1}.</b> {md(t)}</div>' for i, t in enumerate(LUECKEN))
p.el("note", 9, 16, 279, 178, '<div class="kf">' + lit + "</div>", "grau")
pages.append(p)
Ns += 1


def keep_ranges(h):
    """Seitenspannen und Heftnummern (z. B. 103-104, 4-2020) nicht am Bindestrich umbrechen."""
    import re as _re
    parts = _re.split(r"(<style.*?</style>|<svg.*?</svg>|<[^>]*>)", h, flags=_re.S)
    for i in range(0, len(parts), 2):
        parts[i] = _re.sub(r"(?<![\w-])(\d+-\d+)(?![\w-])",
                           r"<span style='white-space:nowrap'>\1</span>", parts[i])
    return "".join(parts)

if __name__ == "__main__":
    import sys
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls212_planung.html", keep_ranges(document(pages, CSS_X)))
    print("Blätter:", len(pages), "erwartet", T)
