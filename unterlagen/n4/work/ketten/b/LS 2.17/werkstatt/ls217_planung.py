# -*- coding: utf-8 -*-
"""LS 2.17 Schweizer Sozialsystem verstehen: Planungsset (Lehrperson), eine Kette fuer Kind und MmB."""
from kette_layout import Page, document, PAL
import kette_grafik as I
import ls217_grafik as G

T = 11
pages = []

Page.BAND = ("<b>Rahmen um alles: Zuhören, einordnen, auf die zuständige Stelle hinweisen.</b> "
             "Das ist Ihre Rolle. Alle Beträge auf diesen Blättern sind Beispielzahlen, Stand 1.1.2023: "
             "Lernen Sie das Prinzip, nicht den Betrag.")
Page.FOOT_L = "LS 2.17 · Schweizer Sozialsystem verstehen · HK a1"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:6.9pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.rowlab { font-size:8.4pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.tbl { font-size:9pt; line-height:1.25; table-layout:fixed; }
.tbl th { padding:1.4mm 1.7mm; font-size:8.8pt; }
.tbl td { padding:1.5mm 1.7mm; line-height:1.25; }
.tbl td.c { text-align:center; font-weight:700; font-size:9.4pt; }
.tbl td.s { font-weight:700; font-size:9.8pt; text-align:center; }
.tbl .q { color:#444; }
.tbl.g { font-size:10pt; }
.tbl.g th { font-size:9.6pt; }
.tbl.g td.s { font-size:10.4pt; }
.erg { font-weight:700; color:#A8402F; }
.vm { font-weight:700; color:#6B4E9E; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:9.8pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:11pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.note p { margin:0 0 1.4mm 0; }
.note ul { margin:0 0 1.4mm 0; padding-left:4mm; }
.note li { margin-bottom:.6mm; }
"""

ERG = "<span class='erg'>ergänzen</span>"
VM = "<span class='vm'>Vermutung</span>"


def raw(p, x, y, w, h, html, key="grau", cls="raw"):
    p.el(cls, x, y, w, h, html, key)


def note(p, x, y, w, h, html, key="grau"):
    p.el("raw note", x, y, w, h, html, key)


# ============================ P1 · KACHELKARTE ================================
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.17 · acht Schritte, zwei Weichen, ein Abzweig, eine Klammer · eine Kette für Kind und MmB",
         1, T)
ICO = {"1": "waage", "2": "ursachen", "3": "schichten", "W1": "weiche", "4": "saeulen", "5": "schild",
       "W2": "weiche", "6": "auffang", "7": "haus", "8": "herz", "EL": "franken", "K": "frage"}


def kachel(x, y, w, h, nr, kopf_r, head, txt, key, dash=False, schwarz=False):
    ln, bg, dk = PAL[key]
    if schwarz:
        ln, bg, dk = "#1c1c1c", "#fff", "#1c1c1c"
    ic = I.ico(ICO[nr], 4.4, ln, 1.9)
    kl = f"SCHRITT {nr}" if nr[0].isdigit() else ("WEICHE " + nr[1] if nr[0] == "W" else
                                                  ("ABZWEIG" if nr == "EL" else "KLAMMER"))
    st = "dashed" if dash else "solid"
    bgc = bg if dash else "#fff"
    border = "0.9mm solid #1c1c1c" if schwarz else f"0.45mm {st} {ln}"
    inner = (f'<div class="kk" style="background:{ln};"><span>{kl}</span><span>{kopf_r}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 0 1.6mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div style="font-size:8.6pt;font-weight:700;line-height:1.14;color:{dk};">{head}</div>'
             f'<div style="font-size:7.3pt;line-height:1.22;padding-top:.6mm;">{txt}</div></div></div>')
    p.el("kachel", x, y, w, h, inner, key, f"border:{border};border-radius:1.8mm;overflow:hidden;background:{bgc};")


TW, GAP = 41, 6.6
X6 = [9 + i * (TW + GAP) for i in range(6)]
p.el("rowlab", 9, 26, 279, 5, "Von den Grundwerten zu den Versicherungen · Lernziele: Kind und MmB tragen dieselben Nummern")
R1 = [("1", "Blatt 2", "Worauf berufen?", "LZ Kind 3 · MmB 3 · K2*<br>Art. 12 Anspruch, Art. 41 Auftrag", "a", False),
      ("2", "Blatt 2", "Wie wird daraus Politik?", "LZ Kind 3 · MmB 3 · K2*<br>zwei Ziele, zwei Massnahmen", "a", False),
      ("3", "Blatt 3", "Teile des Netzes", "LZ Kind 1 · MmB 1 · K2*<br>Versicherungen, Säulen, Sozialhilfe", "b", False),
      ("W1", "Blatt 3", "Greift schon etwas?", "aus Schritt 3<br>Versicherung, Angehörige, Sozialhilfe", "b", True),
      ("4", "Blatt 4", "Altersvorsorge", "LZ Kind 1 (dazu 4) · MmB 1 (dazu 4) · K2*<br>drei Säulen, Umlage, Kapital", "b", False),
      ("5", "Blatt 5 und 6", "Wer bekommt welche Leistung?", "LZ Kind 2 (dazu 1) · MmB 2 (dazu 1) · K2*<br>5a AHV, 5b IV, 5c ALV, 5d Finanzierung", "c", False)]
for x, (nr, kr, h, t, k, sw) in zip(X6, R1):
    kachel(x, 31, TW, 31, nr, kr, h, t, k, schwarz=sw)
for x in X6[:-1]:
    p.line([(x + TW + 0.4, 46), (x + TW + 6.2, 46)])

p.el("rowlab", 9, 66, 279, 5, "Hat die Eingliederung gewirkt? · wenn nichts greift, vor Ort, Warum · zwei Hinweise")
R2 = [("W2", "Blatt 5", "Eingliederung gewirkt?", "aus Schritt 5 (IV)<br>Eingliederung vor Rente", "c", False, True),
      ("6", "Blatt 7", "Wenn keine Versicherung greift", "LZ Kind 1 und 2 · MmB 1 und 2 · K2*<br>Sozialhilfe", "d", False, False),
      ("7", "Blatt 7 und 8", "Angebote vor Ort", "LZ Kind 2 (dazu 3) · MmB 2 (dazu 3) · K2*<br>Subvention, Versorgungsauftrag", "d", False, False),
      ("8", "Blatt 9", "Warum für andere zahlen?", "LZ Kind 4 · MmB 4 · K2*<br>Solidarität in der Altersvorsorge", "f", False, False),
      ("EL", "Blatt 4", "Ergänzungsleistungen", "kein eigenes Lernziel<br>Anschluss an 4, 5, 8", "grau", True, False),
      ("K", "Blatt 9", "Eingangsfrage", "kein Lernziel<br>didaktischer Vorschlag", "grau", True, False)]
for x, (nr, kr, h, t, k, dsh, sw) in zip(X6, R2):
    kachel(x, 71, TW, 31, nr, kr, h, t, k, dash=(dsh and not sw), schwarz=sw)
for x in X6[1:3]:
    p.line([(x + TW + 0.4, 86), (x + TW + 6.2, 86)])
p.line([(X6[0] + TW + 0.4, 86), (X6[0] + TW + 6.2, 86)])

NOTE1 = ("<div class='nh'>Form, Weichen, Verbindungen</div>"
         "<p><b>Kette</b> mit kleinem Fächeranteil. Beleg der Kette: Das Lehrmittel führt von den Grundwerten "
         "der Bundesverfassung zur Sozialpolitik (HKB A S. 20); der Schullehrplan-Text beschreibt denselben Weg "
         "(SLP Kind S. 71, MmB S. 73). Der Entscheid ist knapp: Schritte 4 bis 7 stehen teilweise nebeneinander, "
         "ein Fächer um den Bezugspunkt «Sozialsystem» wäre denkbar.</p>"
         "<ul><li><b>Weiche 1</b> nach Schritt 3: Versicherung, Angehörige, Sozialhilfe (belegt, die Abfolge "
         "Versicherung vor Angehörigen ist Formulierung der Zusammenfassung).</li>"
         "<li><b>Weiche 2</b> nach Schritt 5 (IV): Eingliederung vor Rente (belegt).</li>"
         "<li><b>Rückbezüge:</b> 7 zu 2 (belegt), 4 zu 8 (belegt), 7 zu 1 (schwach, " + VM + ").</li>"
         "<li><b>Abzweig:</b> Ergänzungsleistungen, Anschluss an 4, 5, 8 (belegt; die Typenwahl ist Einschätzung).</li>"
         "<li><b>Klammer:</b> Eingangsfrage über allen Schritten, kein Lernziel.</li></ul>")
NOTE2 = ("<div class='nh'>Lernziele und K-Stufe</div>"
         "<p>Die vier Lernziele sind in Kind und MmB wortgleich, auch die Nummern (SLP-Reihenfolge). "
         "<b>K2*</b>: Der SLP weist den «Ich kann»-Zielen keine eigene Stufe zu; die Stufe ist die des "
         "Leistungsziels a1.8.3 (K2) und damit <b>abgeleitet</b>. K6 kommt nicht vor.</p>"
         "<p><b>Ein Schritt ist ein Abschnitt der Zusammenfassung</b> (Nr. 1 bis 8, gleiche Nummern wie in Zusammenfassung "
         "und Planungsübersicht), nicht ein Lernziel: Die LS hat nur vier Lernziele, vier Kästen würden die "
         "Verschränkung nicht zeigen.</p>"
         "<p><b>Lernendenset:</b> 9 statt 8 Blätter; Blatt 7 geteilt (Schritt 7 nach Fachrichtung auf Blatt 8).</p>"
         "<p>Gesamtfolge: Sachlogik, Handlungslogik nur als Weiche 1 und «Und im Alltag?» (Entscheid bei David).</p>")
note(p, 9, 108, 138, 68, NOTE1, "grau")
note(p, 151, 108, 137, 68, NOTE2, "grau")
pages.append(p)

# ============================ TABELLE SCHRITTE ================================
LZ = {
 "1": "Ich kann … das Schweizer Sozialsystem anhand der drei Grundpfeiler (3 Säulen, Sozialhilfe, "
      "Sozialversicherung) erklären sowie deren Sinn und Zweck erläutern.",
 "2": "Ich kann … Sozialleistungen (AHV, IV, ALV, Sozialhilfe, Subventionen) erklären und die entsprechenden "
      "Anspruchsgruppen nennen.",
 "3": "Ich kann … die Verankerung der Grundwerte für eine menschenwürdige Existenz anhand der beiden Artikel "
      "12 &amp; 41 in der Bundesverfassung beschreiben und sie mit meiner beruflichen Tätigkeit in Verbindung bringen.",
 "4": "Ich kann … am Beispiel der Altersvorsorge das Solidaritätsprinzip mit eigenen Worten erklären.",
}


def lzk(nr, dazu=None, und=None):
    t = f"<b>{nr}</b> · {LZ[nr]}"
    if und:
        t = f"<b>{nr} und {und}</b> · Wortlaut siehe Zeile Schritt {und} bzw. Schritt 3: " if False else t
    return t


# (Schritt, LZ Kind, LZ MmB, K, Modell, Beleg, Uebergabe, Farbe)
ROWS = [
 ("1", f"<b>3</b> · {LZ['3']}", "<b>3</b> · wortgleich", "K2*",
  "Stufen des Rechtssystems (Bundesverfassung oben, Gesetze darunter); Präambel; Art. 12 als Grundrecht, "
  "Art. 41 als Sozialziele.",
  "Kind: Careum HKB A S. 18, 19. MmB: BFS-Skript Band L S. 1, 2 (Skriptseiten, nicht Bandseiten). "
  "Fürsorge, Solidarität, Selbstverantwortung nur genannt, nicht erklärt (HKB A S. 19).",
  "<b>→ 2 (Kette, belegt):</b> Aus den Grundwerten wird Politik: Wer weiss, was Art. 12 und 41 festhalten, "
  "sieht in Schritt 2, wie daraus Massnahmen werden.", "a"),
 ("2", f"<b>3</b> · {LZ['3']}", "<b>3</b> · wortgleich", "K2*",
  "Sozialpolitik: zwei Ziele (soziale Sicherheit, allgemeiner Wohlstand), zwei Massnahmen (Sozialleistungen an "
  "die Person; Angebote vor Ort durch Kantone und Gemeinden).",
  "Kind: HKB A S. 20, 22. MmB: Skript S. 3.",
  "<b>→ 3 (Kette, belegt):</b> Die erste Massnahme ist das Erbringen von Leistungen. In Schritt 3 sehen Sie, "
  "aus welchen Teilen dieses Netz besteht.", "a"),
 ("3", f"<b>1</b> · {LZ['1']}", "<b>1</b> · wortgleich", "K2*",
  "Sozialversicherungen als engmaschiges Netz; das 3-Säulensystem als der Teil davon für Alter, Hinterlassene "
  "und Invalidität; Sozialhilfe als letztes Auffangnetz; fünf Grundbereiche des Sozialversicherungssystems.",
  "BSV SS S. 17. Kind: HKB A S. 22. MmB: Skript S. 5.",
  "<b>→ W1 (Weiche, belegt):</b> Sie haben das Netz gesehen und entscheiden jetzt, wo eine Situation "
  "hingehört.", "b"),
 ("W1", "aus Schritt 3 (kein eigenes Ziel)", "wie Kind", "K2*",
  "Reihenfolge: Sozialversicherung, dann Unterstützung durch Angehörige, dann Sozialhilfe.",
  "Kind: HKB A S. 22. MmB: Skript S. 5. Die Abfolge Versicherung vor Angehörigen ist Formulierung der "
  "Zusammenfassung (Abschnitt 3); HKB A S. 22 nennt beide gemeinsam vor der Sozialhilfe, ohne Abfolge.",
  "<b>→ 4 und 5 (Versicherung greift, belegt):</b> Es gibt eine Versicherung: Sie schauen, welche und für wen. "
  "<b>→ 6 (nichts greift, belegt):</b> Hier steht die Sozialhilfe.", "b"),
 ("4", f"<b>1</b> (dazu 4) · {LZ['1']}", "<b>1</b> (dazu 4) · wortgleich", "K2*",
  "Drei Säulen im Vergleich (Aufgabe, für wen, Verfahren, geregelt durch, empfindlich gegenüber); "
  "Umlageverfahren gegen Kapitaldeckungsverfahren; «Warum drei Säulen?»; Ergänzungsleistungen als Ergänzung.",
  "BSV Altersvorsorge S. 9 bis 15; BSV SS S. 17 (gleiche Quelle für Kind und MmB). Zahl 22&nbsp;050 Franken: "
  "Beispielzahl, Stand 2023.",
  "<b>→ 5 (Kette):</b> Die erste Säule besteht aus AHV und IV. Schritt 5 zeigt sie im Einzelnen, dazu die ALV, "
  "die nicht zu den Säulen gehört. Inhalt belegt (BSV SS S. 17); Reihenfolge 4 vor 5 ist " + VM + " "
  "(Abschnittsfolge der Zusammenfassung).", "b"),
 ("5", f"<b>2</b> (dazu 1) · {LZ['2']}", "<b>2</b> (dazu 1) · wortgleich", "K2*",
  "AHV, IV (mit «Eingliederung vor Rente»), ALV, je mit Anspruchsgruppe; Tabelle zur Finanzierung der "
  "Sozialversicherungen. Auf den Lernendenblättern geteilt in 5a AHV, 5b IV, 5c ALV, 5d «Wer bezahlt?».",
  "Kind: HKB A S. 20, 21 (Tab. 1). MmB: Skript S. 3, 4. BSV SS S. 18, 20 bis 22 (Zahlen S. 21 bis 22), "
  "29 bis 35, 72 bis 74. Zahlen: Beispielzahlen, Stand 2023.",
  "<b>→ W2 (Weiche, IV, belegt)</b> und <b>→ 6 (Kette, belegt):</b> Sie kennen, was die Versicherungen leisten. "
  "Schritt 6 zeigt, was gilt, wenn sie nicht reichen.", "c"),
 ("W2", "aus Schritt 5, IV-Teil (kein eigenes Ziel)", "wie Kind", "K2*",
  "«Eingliederung vor Rente»: Eingliederungsmassnahmen an erster Stelle, Invalidenrente nur wenn sie nicht oder "
  "nicht im erwünschten Ausmass erfolgreich waren.",
  "Kind: HKB A S. 21. MmB: Skript S. 4. BSV SS S. 30.",
  "<b>Weiche, belegt:</b> Erst Eingliederung, dann (wenn nötig) Rente.", "c"),
 ("6", f"<b>1 und 2</b> · {LZ['1']} Dazu: {LZ['2']}", "<b>1 und 2</b> · wortgleich", "K2*",
  "Sozialhilfe als letztes Auffangnetz; Ziel Existenzminimum; persönliche und wirtschaftliche Hilfe; "
  "kantonale Sozialhilfegesetze.",
  "Kind: HKB A S. 22. MmB: Skript S. 5. Die BSV-Broschüren behandeln die Sozialhilfe nicht (dünnste "
  "Quellenlage).",
  "<b>→ 7 (Kette, " + "</b>" + VM + "<b>):</b> Im Lehrmittel folgen Subventionen und Versorgungsauftrag auf die "
  "Sozialhilfe, eine Abhängigkeit steht nicht da. Bisher ging es um Leistungen an die Person, jetzt um "
  "Angebote vor Ort.", "d"),
 ("7", f"<b>2</b> (dazu 3) · {LZ['2']}", "<b>2</b> (dazu 3) · wortgleich", "K2*",
  "Subvention; Versorgungsauftrag der Kantone und Gemeinden. <b>Kind:</b> Bundesgesetz über Finanzhilfen für "
  "familienergänzende Kinderbetreuung, Beispiel Kita-Tagessatz. <b>MmB:</b> IFEG, Beispiel Gesetz des "
  "Kantons Zürich (IEG).",
  "HKB A S. 22. Kind: Skript S. 5, 6 (Gesetz nur dort; Stand 1.7.2018). MmB: Skript S. 5, 7 (IFEG Stand "
  "1.1.2017). Der SLP MmB verlangt Band L S. 3 bis 5 und 6 bis 12; im Material nur Skriptseiten 1 bis 7.",
  "<b>→ 8 (Kette, </b>" + VM + "<b>):</b> Abschnittsfolge der Zusammenfassung; Schritt 8 braucht fachlich nur "
  "Schritt 4. <b>Rückbezug → 2 (belegt):</b> Die zweite Massnahme hat jetzt Inhalt. "
  "<b>Rückbezug → 1 (schwach, </b>" + VM + "<b>)</b> über den Bezug zur beruflichen Tätigkeit.", "d"),
 ("8", f"<b>4</b> · {LZ['4']}", "<b>4</b> · wortgleich", "K2*",
  "Formen der Solidarität in der Altersvorsorge (zwischen den Generationen, Reich und Arm, über Steuern, mit "
  "Betreuenden und Pflegenden, in der beruflichen Vorsorge, über die Lebenserwartung); obligatorisch oder "
  "freiwillig, Beiträge oder Steuern.",
  "BSV Altersvorsorge S. 6 bis 9; BSV SS S. 22 (gleiche Quelle für Kind und MmB). Zahlen 87&nbsp;000 und 29&nbsp;400 "
  "Franken: Beispielzahlen, Stand 2023.",
  "<b>→ Klammer (didaktischer Vorschlag):</b> Sie beantworten dieselbe Frage wie am Anfang noch einmal und "
  "halten fest, was neu ist und was geblieben ist. <b>Rückbezug → 4 (belegt):</b> Was dort Säule und Verfahren "
  "war, ist hier Solidarität.", "f"),
 ("EL", "kein eigenes Lernziel", "wie Kind", "kein Ziel",
  "Ergänzungsleistungen: gleichen den Fehlbetrag zwischen Einkommen und Existenzbedarf aus; hängen von "
  "Einkommen und Vermögen ab; ausschliesslich über Steuern finanziert. Auf den Blättern ein Hinweiskasten, "
  "kein eigener Schritt.",
  "BSV AV S. 15 (Schritt 4); HKB A S. 20 (AHV), S. 21 (IV); BSV AV S. 7, 9 (Schritt 8). Typ «Abzweig» nach "
  "der Prüffrage, Einschätzung dieser Stufe. Details: " + ERG + " (Broschüre «Die Ergänzungsleistungen» fehlt).",
  "<b>Abzweig, belegt:</b> Reicht die Rente nicht, ist das kein Endpunkt: Ergänzungsleistungen gleichen den "
  "Fehlbetrag aus. Ob jemand sie erhält, hängt von Einkommen und Vermögen ab.", "grau"),
 ("K", "kein Lernziel", "wie Kind", "kein Ziel",
  "Eingangsfrage über allen Schritten. <b>Kind:</b> «Welche Hilfen gibt es für eine solche Familie, und "
  "warum gibt es sie?» (Kind in der Kita, Vater hat die Stelle verloren, Mutter arbeitet Teilzeit.) "
  "<b>MmB:</b> «Welche Hilfen gibt es für einen Bewohner in dieser Lage, und warum gibt es sie?» (Schwester "
  "fragt beim Abholen, wer für all das aufkommt.)",
  "Planungsübersicht, Abschnitt 8, Spalte «Auswerten». Die Zusammenfassung hält fest, dieser Abschnitt habe "
  "kein eigenes Lernziel: didaktischer Vorschlag, kein SLP-Inhalt.",
  "<b>Klammer um 1 bis 8:</b> Sie beantworten dieselbe Frage wie am Anfang noch einmal und halten fest, was "
  "neu ist und was geblieben ist.", "grau"),
]

COLW = [11, 60, 22, 10, 50, 62, 64]
HEAD = ("<tr><th>Schritt</th><th>Lernziel Kind (Nr., Wortlaut)</th><th>Lernziel MmB (Nr.)</th><th>K</th>"
        "<th>Modell, Konzept</th><th>Beleg (Quelle, Seite)</th><th>Übergabe</th></tr>")
COLG = "<colgroup>" + "".join(f"<col style='width:{w}mm;'>" for w in COLW) + "</colgroup>"


def tabelle(rows):
    out = ['<table class="tbl">', COLG, HEAD]
    for nr, lzk_, lzm, k, modell, beleg, ueb, key in rows:
        ln = PAL[key][0] if key != "grau" else "#4A4A4A"
        out.append(f'<tr><td class="s" style="color:{ln};">{nr}</td><td>{lzk_}</td><td>{lzm}</td>'
                   f'<td class="c">{k}</td><td>{modell}</td><td class="q">{beleg}</td><td>{ueb}</td></tr>')
    out.append("</table>")
    return "".join(out)


SPLIT = [(0, 4), (4, 8), (8, 12)]
HT = {0: 121, 1: 145, 2: 157}
titel = ["Schritt für Schritt, Teil 1", "Schritt für Schritt, Teil 2", "Schritt für Schritt, Teil 3"]
sub = ["Planungsübersicht · Schritte 1 bis 3 und Weiche 1", "Planungsübersicht · Schritte 4 und 5, Weiche 2, Schritt 6",
       "Planungsübersicht · Schritte 7 und 8, Abzweig und Klammer"]
for n, (a, b) in enumerate(SPLIT):
    p = Page("grau", titel[n], sub[n] + " · Lernziele Kind und MmB, K2* = abgeleitet vom Leistungsziel a1.8.3",
             2 + n, T)
    raw(p, 9, 26, 279, HT[n], tabelle(ROWS[a:b]))
    pages.append(p)

# ============================ LEKTIONEN, WEICHEN ==============================
p = Page("grau", "Lektionen und Weichen",
         "Planungsübersicht · Vorschlag der Lehrpersonen-Ebene, nicht verbindlich · Weichen W1 und W2", 5, T)
LEK = ("<table class='tbl g'><colgroup><col style='width:22mm;'><col style='width:110mm;'><col style='width:7mm;'>"
       "<col style='width:100mm;'></colgroup>"
       "<tr><th>Fachrichtung</th><th>Verteilung der Schritte auf die Lektionen</th><th></th><th>Hinweis</th></tr>"
       "<tr><td class='s'>Kind (8)</td><td>1 Lektion: Schritt 1 und 2 · 2 Lektionen: Schritt 3 und 4 · "
       "2 Lektionen: Schritt 5 · 2 Lektionen: Schritt 6 und 7 · 1 Lektion: Schritt 8</td><td></td>"
       "<td>Das ergibt 1 + 2 + 2 + 2 + 1 = 8 Lektionen. Literatur: Careum HKB A (2021), S. 17 bis 22.</td></tr>"
       "<tr><td class='s'>MmB (4)</td><td>je 1 Lektion: Schritt 1 und 2 · Schritt 3 und 4 · Schritt 5 und 6 · "
       "Schritt 7 und 8</td><td></td>"
       "<td>Das ergibt 4 Lektionen für acht Schritte. Literatur: BFS-Skript zu Careum Band L (2019), "
       "Skriptseiten 1 bis 7.</td></tr></table>")
raw(p, 9, 30, 279, 32, LEK)
WEI = ("<table class='tbl g'><colgroup><col style='width:12mm;'><col style='width:20mm;'><col style='width:60mm;'>"
       "<col style='width:122mm;'><col style='width:65mm;'></colgroup>"
       "<tr><th>Nr</th><th>nach Schritt</th><th>Frage</th><th>Ausgänge und Konsequenz</th><th>Beleg</th></tr>"
       "<tr><td class='s'>W1</td><td>3</td><td><b>Greift schon etwas, bevor die Sozialhilfe gebraucht wird?</b></td>"
       "<td>(a) Eine Sozialversicherung deckt den Fall: weiter mit Schritt 4 und 5. (b) Keine Versicherung, aber "
       "Unterstützung durch Angehörige: im Material genannt, nicht ausgeführt; Hinweis auf dem Blatt «Angehörige "
       "kommen vor der Sozialhilfe», Umfang " + ERG + ". (c) Beides greift nicht: Sozialhilfe, Schritt 6.</td>"
       "<td class='q'>Kind: HKB A S. 22. MmB: Skript S. 5. Abfolge Versicherung vor Angehörigen: Zusammenfassung "
       "Abschnitt 3 (Formulierung dort; HKB A S. 22 hat keine Abfolge untereinander).</td></tr>"
       "<tr><td class='s'>W2</td><td>5 (IV-Teil)</td><td><b>Hat die Eingliederung gewirkt?</b></td>"
       "<td>(a) Eingliederungsmassnahmen erreichen ihr Ziel: sie stehen an erster Stelle, eine Rente ist nicht der "
       "nächste Schritt. (b) Sie wirken nicht oder nicht im erwünschten Ausmass: Invalidenrente.</td>"
       "<td class='q'>Kind: HKB A S. 21. MmB: Skript S. 4. BSV SS S. 30.</td></tr></table>"
       "<p style='font-size:9.6pt;margin:1.6mm 0 0 0;'>Dass es mehr Weichen gäbe, ist nach dem Material nicht "
       "belegt: Der Fachtext entscheidet nirgends sonst über einen Weg. Es gibt keinen Eskalationsverlauf und "
       "keine Prüfung von Anspruchsvoraussetzungen im Einzelfall.</p>")
raw(p, 9, 68, 279, 59, WEI)
NOTE = ("<div class='nh'>Zeitbudget</div>"
        "<p>Der SLP MmB hält fest, FaBe vG habe kein ABU und das 3-Säulensystem werde darum «umfassend behandelt» "
        "(SLP MmB S. 73). Der Hinweis steht nur bei MmB, gilt nach seinem Wortlaut aber für FaBe vG insgesamt, "
        "also auch für Kind. Zugleich hat MmB nur 4 Lektionen für 8 Schritte, Kind 8. Der Wunsch «umfassend» und "
        "das Zeitbudget stehen gegeneinander; auf den Blättern ändert das nichts, es betrifft die Lektionsplanung. "
        "Mögliche Entlastung für MmB: Schritt 8 neben Schritt 4 ziehen (Vermutung, nicht belegt).</p>")
note(p, 9, 133, 279, 28, NOTE)
pages.append(p)

# ============================ VERBINDUNGEN ====================================
VB = [
 ("1 → 2", "Kette", "<b>Belegt:</b> «Die in der Bundesverfassung verankerten Grundwerte finden ihre Umsetzung in der "
  "schweizerischen Sozialpolitik.» HKB A S. 20; Grundlage Bundesverfassung, Umsetzung Sozialpolitik: HKB A S. 17."),
 ("2 → 3", "Kette", "<b>Belegt:</b> Weg «von oben nach unten» von den Grundwerten über die Sozialpolitik zu den einzelnen "
  "Sozialleistungen (Zusammenfassung «Worum es geht»; SLP Kind S. 71, MmB S. 73); Massnahme 1 sind die "
  "Sozialleistungen an die Person (HKB A S. 20)."),
 ("3 → W1", "Weiche", "<b>Belegt:</b> Sozialhilfe kommt nur zum Einsatz, wenn die übrigen Massnahmen (Versicherungsleistungen, "
  "Unterstützung durch Angehörige) nicht greifen (HKB A S. 22; Skript S. 5). Die Formulierung als Reihenfolge "
  "ist die der Zusammenfassung; im Seitenbild S. 22 stehen Versicherung und Angehörige gemeinsam vor der "
  "Sozialhilfe, ohne Abfolge untereinander."),
 ("W1 → 4 und 5", "Weiche, Ausgang 1", "<b>Belegt:</b> HKB A S. 22; BSV SS S. 17."),
 ("W1 → 6", "Weiche, Ausgang 3", "<b>Belegt:</b> HKB A S. 22; Skript S. 5."),
 ("3 → 4", "Kette", "<b>Belegt:</b> Das 3-Säulensystem ist der Teil des Versicherungsnetzes für Alters-, Hinterlassenen- "
  "und Invalidenvorsorge (BSV SS S. 17; BSV AV S. 10)."),
 ("4 → 5", "Kette", "<b>Inhalt belegt:</b> 1. Säule = AHV/IV (BSV SS S. 17, am PDF bestätigt; BSV AV S. 11 bis 14). "
  "<span class='vm'>Reihenfolge 4 vor 5: Vermutung</span> (Abschnittsfolge der Zusammenfassung)."),
 ("5 (IV) → W2", "Weiche", "<b>Belegt:</b> «Eingliederung vor Rente»; Invalidenrenten nur, wenn Eingliederungsmassnahmen nicht oder "
  "nicht im erwünschten Ausmass erfolgreich waren (HKB A S. 21; BSV SS S. 30)."),
 ("5 → 6", "Kette", "<b>Belegt:</b> Sozialhilfe greift, wenn Versicherungsleistungen nicht greifen (HKB A S. 22)."),
 ("6 → 7", "Kette", "<span class='vm'>Vermutung:</span> Im Lehrmittel folgen Subventionen und Versorgungsauftrag auf die "
  "Sozialhilfe (HKB A S. 22); eine ausgesprochene Abhängigkeit steht nicht da. Schritt 7 lässt sich auch ohne "
  "Schritt 6 bearbeiten."),
 ("7 → 2", "Rückbezug", "<b>Belegt:</b> Der Versorgungsauftrag ist die zweite sozialpolitische Massnahme, in Schritt 2 genannt "
  "(HKB A S. 20, 22; Skript S. 6)."),
 ("7 → 1", "Rückbezug", "<span class='vm'>Vermutung:</span> Die Lernzieltabelle ordnet Lernziel 3 auch Abschnitt 7 zu; der Text "
  "von Abschnitt 7 enthält Art. 12 und 41 aber nicht. Verbindung nur über den «Bezug zur beruflichen Tätigkeit»."),
 ("4 → 8", "Rückbezug", "<b>Belegt:</b> Lernzieltabelle «8 (dazu 4)»; Solidarität in der Altersvorsorge, BSV AV S. 6 bis 9."),
 ("7 → 8", "Kette", "<span class='vm'>Vermutung:</span> Abschnittsfolge der Zusammenfassung und Planungsübersicht; Schritt 8 "
  "braucht fachlich nur Schritt 4. Die Planungsübersicht nimmt die Eingangsfrage in Abschnitt 8 wieder auf."),
 ("4, 5, 8 → EL", "Abzweig", "<b>Belegt:</b> BSV AV S. 15 (Schritt 4); HKB A S. 20 (AHV) und S. 21 (IV) (Schritt 5); "
  "ausschliesslich über Steuern finanziert, BSV AV S. 7, 9 (Schritt 8). Typ nach der Prüffrage, nicht nach dem "
  "Wortlaut «Nichthandeln»: Einschätzung dieser Stufe."),
 ("1 bis 8 → Eingangsfrage", "Klammer", "<b>Belegt als didaktischer Vorschlag:</b> Planungsübersicht, Abschnitt 8, Spalte «Auswerten»; "
  "kein Lernziel."),
]
p = Page("grau", "Verbindungen und ihre Belege",
         "Planungsübersicht · Typ der Verbindung · belegt oder Vermutung · Teil 1", 6, T)


def vtab(rows):
    o = ["<table class='tbl g'><colgroup><col style='width:34mm;'><col style='width:30mm;'><col style='width:215mm;'></colgroup>",
         "<tr><th>Ziel A → Ziel B</th><th>Typ</th><th>Beleg oder Vermutung</th></tr>"]
    for a, t, b in rows:
        o.append(f"<tr><td class='s' style='text-align:left;'>{a}</td><td>{t}</td><td>{b}</td></tr>")
    o.append("</table>")
    return "".join(o)


raw(p, 9, 26, 279, 105, vtab(VB[:8]))
pages.append(p)
p = Page("grau", "Verbindungen und ihre Belege",
         "Planungsübersicht · Typ der Verbindung · belegt oder Vermutung · Teil 2", 7, T)
raw(p, 9, 26, 279, 92, vtab(VB[8:]))
pages.append(p)

# ============================ WIDERSPRUECHE ===================================
WD = [
 ("Drei Grundpfeiler gegen Fachtext",
  "Der SLP-Wortlaut (Lernziel 1) und die Unterrichtsthemen nennen «3 Säulen, Sozialhilfe, Sozialversicherung» wie drei "
  "gleichwertige Dinge nebeneinander. Der Fachtext der BSV-Broschüre beschreibt das 3-Säulensystem als Teil des "
  "Netzes der Sozialversicherungen (BSV SS S. 17). Careum HKB A S. 20 nennt die Sozialversicherungen mit den drei "
  "Säulen als «Basis».",
  "Blatt 3 zeichnet das Netz als Ebenenstapel (Sozialversicherungen enthalten die Säulen, darunter Sozialhilfe), im "
  "Text steht der SLP-Wortlaut «drei Grundpfeiler» mit dem Hinweis, dass sie nicht gleichartig sind; Wortlaut "
  "«Teil des Netzes» mit Quelle (BSV SS S. 17)."),
 ("Name der dritten Säule",
  "BSV AV S. 10: «staatliche, berufliche und private Vorsorge»; BSV SS S. 17: «individuelle Vorsorge»; BSV AV S. 9: "
  "«gebundene Selbstvorsorge (Säule 3a)». Dazu «Dreisäulensystem», «3-Säulensystem», «Drei-Säulen-Prinzip».",
  "Blatt 4 nennt beide Namen mit Quelle; nicht auf einen Begriff geglättet."),
 ("Lernzieltabelle gegen Text",
  "Die Lernzieltabelle der Zusammenfassung ordnet Lernziel 3 (Art. 12 und 41) auch den Abschnitten 2 und 7 zu; in "
  "deren Text kommen Art. 12 und 41 nicht vor.",
  "Nur Schritt 1 trägt die Artikel; Schritt 2 und 7 tragen den «Bezug zur beruflichen Tätigkeit»."),
 ("Kind-Quelle gegen MmB-Quelle",
  "Kind arbeitet mit Careum HKB A (2021, S. 17 bis 22), MmB mit dem BFS-Skript aus Band L (2019, Skriptseiten 1 bis 7; "
  "Gesetzesstand 2017 bzw. 2018). Das Kind-Gesetz in Schritt 7 (Finanzhilfen für familienergänzende Kinderbetreuung) "
  "steht nur im BFS-Skript Band L S. 6; HKB A S. 22 hat nur das Kita-Beispiel und den Versorgungsauftrag.",
  "Blatt 7 und 8 tragen den Vermerk zur Herkunft des Gesetzesauszugs; Kind-Lernende haben die Seite nur, wenn das "
  "Skriptblatt mitgegeben wird. Ob das gewollt ist, entscheidet David."),
 ("Hinweis nur im MmB-SLP",
  "«FaBe vG hat kein ABU, das 3-Säulensystem wird umfassend behandelt» (SLP MmB S. 73) gilt nach Wortlaut für FaBe vG "
  "insgesamt; MmB hat nur 4 Lektionen für 8 Schritte, Kind 8.",
  "Betrifft die Lektionsplanung, nicht die Blätter."),
 ("Begriffe in den Quellen",
  "«invalid», «Invalidität», «Behinderung», «Beeinträchtigung» und «die Schwachen» (Präambel) stehen nebeneinander "
  "(HKB A S. 18, 21; Skript S. 1, 7).",
  "Quellenbegriffe dort, wo sie Fachbegriff sind («Invalidenversicherung»), sonst «betreute Personen» und «Menschen mit "
  "Beeinträchtigung»."),
 ("Zahlen gegengerechnet",
  "Beitrag je 4,35 % ergibt 8,7 %, bei einer Million Einkommen 87&nbsp;000 Franken; maximale Monatsrente 2&nbsp;450 Franken mal "
  "12 ergibt 29&nbsp;400 Franken; 150 % von 2&nbsp;450 sind 3&nbsp;675 (BSV AV S. 6 und 7; BSV SS S. 21, 22). Alles Stand 2023.",
  "Kein Widerspruch. Auf den Blättern als Beispielzahl gekennzeichnet."),
]
p = Page("grau", "Widersprüche im Material", "Planungsübersicht · was die Quellen unterschiedlich sagen und wie die Blätter damit umgehen", 8, T)


def wtab(rows):
    o = ["<table class='tbl g'><colgroup><col style='width:40mm;'><col style='width:150mm;'><col style='width:89mm;'></colgroup>",
         "<tr><th>Thema</th><th>Befund</th><th>Umgang auf den Blättern</th></tr>"]
    for a, b, c in rows:
        o.append(f"<tr><td class='s' style='text-align:left;'>{a}</td><td>{b}</td><td>{c}</td></tr>")
    o.append("</table>")
    return "".join(o)


raw(p, 9, 26, 279, 128, wtab(WD))
pages.append(p)

# ============================ LUECKEN =========================================
LK = [
 ("Stand 2023, ohne AHV 21 (bekannt)", "Beide BSV-Broschüren haben den Stand 1.1.2023 und bilden die Reform AHV 21 nicht ab. Rentenalter, "
  "Rentenhöhen, Beitragssätze und Grenzbeträge können heute anders lauten.",
  "Band über allen Blättern; jede Zahl trägt «Beispielzahl». " + ERG + ": aktuelle BSV-Ausgabe, falls David Zahlen auf den Blättern will."),
 ("Broschüre «Die Ergänzungsleistungen» fehlt (bekannt)", "BSV AV S. 15 verweist für Details darauf; sie liegt nicht im Ordner.",
  "Hinweiskasten auf Blatt 4 bleibt auf die belegten Aussagen beschränkt, Vermerk «Details ergänzen». " + ERG + ": Broschüre beschaffen."),
 ("Gesetzesstand im BFS-Skript", "Stand 1.7.2018 (Finanzhilfen Kinderbetreuung) und 1.1.2017 (IFEG); ob die Fassungen gelten, ist nicht belegt.",
  "Blatt 8: Stand beim Gesetzesnamen, «aktuellen Stand prüfen» " + ERG + "."),
 ("Verweise ohne Text im HKB A", "Links und Dokumente zu Säulen, AHV- und IV-Leistungen, Sozialhilfegesetzen, Angeboten sind nicht digital vorhanden.",
  "Keine Anzeige für Lernende; die BSV-Broschüren schliessen die Lücke, das Verlinkte selbst ist nicht belegt."),
 ("Anspruchsgruppen der Subventionen", "Keine systematische Liste, nur zwei Beispiele (Kita-Tagessatz, Unterstützung zu Hause). Betrifft Lernziel 2 («Anspruchsgruppen nennen»).",
  "Blatt 7: Lückenkasten " + ERG + "."),
 ("Band L: nur Skriptseiten 1 bis 7", "Der SLP verlangt für MmB Band L S. 3 bis 5 und 6 bis 12; S. 8 bis 12 fehlen. Ob die Skriptseiten der Seitenzählung des Bandes entsprechen, ist ungeprüft.",
  "Kein Vermerk für Lernende; in dieser Tabelle: «Skriptseiten, nicht Bandseiten»."),
 ("Angehörige in Weiche 1", "«Unterstützung durch Angehörige» ist nur genannt (HKB A S. 22), nirgends erklärt, auch nicht, in welchem Umfang Angehörige zahlen müssen.",
  "Blatt 3, Weiche 1: Vermerk " + ERG + ". Das Risiko «die Familie muss zahlen» steht in der Planungsübersicht (MmB, Abschnitt 3)."),
 ("Sozialhilfe: dünnste Quellenlage", "Nur HKB A S. 22 und Skript S. 5; die BSV-Broschüren behandeln sie nicht. Es fehlen Voraussetzungen, Berechtigte, kantonale Beispiele. Betrifft «Anspruchsgruppen nennen» für die Sozialhilfe.",
  "Blatt 7, Schritt 6 bleibt kurz; Vermerk " + ERG + "."),
 ("Berufskodex", "Kommt im Fachtext nicht vor.", "Nicht auf den Blättern, nur hier."),
 ("Fürsorge, Solidarität, Selbstverantwortung", "Als Grundwerte im Lehrmittel genannt, nicht erklärt (HKB A S. 19).", "Blatt 2, Schritt 1: Nennung mit Vermerk " + ERG + "."),
 ("Präambel", "Nur im Auszug; rechtliche Wirkung nicht beschrieben; was «in Not gerät» und «menschenwürdiges Dasein» im Einzelfall heissen, nicht beschrieben.",
  "Blatt 2, Schritt 1: nur Wortlaut, keine Deutung, Vermerk " + ERG + "."),
 ("Schritt 7 zu Lernziel 3", "Der «Bezug zur beruflichen Tätigkeit» hat im Text keine Grundlage.",
  "Nicht als Fachinhalt; nur als Alltagsfrage auf Blatt 7 und in der Kurzfassung."),
 ("Seiten HKB A S. 17 bis 21", "Nur Scan, nicht digitalisiert; S. 20 und S. 22 wurden am Seitenbild geprüft.", "Kein Vermerk für Lernende."),
]
p = Page("grau", "Lücken", "Planungsübersicht · was im Material nicht belegt ist und wie es auf den Blättern erscheint (nichts aus Modellwissen gefüllt) · Teil 1", 9, T)


def ltab(rows):
    o = ["<table class='tbl g'><colgroup><col style='width:52mm;'><col style='width:120mm;'><col style='width:107mm;'></colgroup>",
         "<tr><th>Lücke</th><th>Befund</th><th>Wie sie erscheint, was zu ergänzen ist</th></tr>"]
    for a, b, c in rows:
        o.append(f"<tr><td class='s' style='text-align:left;'>{a}</td><td>{b}</td><td>{c}</td></tr>")
    o.append("</table>")
    return "".join(o)


raw(p, 9, 26, 279, 102, ltab(LK[:7]))
pages.append(p)
p = Page("grau", "Lücken", "Planungsübersicht · Teil 2", 10, T)
raw(p, 9, 26, 279, 77, ltab(LK[7:]))
pages.append(p)

# ============================ UMSTELLUNGEN, K-STUFEN, OFFENES =================
p = Page("grau", "Umstellungen, K-Stufen, offene Fragen",
         "Planungsübersicht · Entscheide dieser Stufe und was bei David liegt", 11, T)
UM = ("<div class='nh'>Umstellungen gegenüber der Ausgangsreihenfolge</div>"
      "<p>Ausgangsreihenfolge ist die der Lernziele im SLP (1 Grundpfeiler, 2 Sozialleistungen, 3 Grundwerte, 4 Solidarität).</p>"
      "<ul><li><b>Lernziel 3 von Position 3 auf Position 1</b> (Schritte 1 und 2): Das Lehrmittel geht von der Bundesverfassung zur "
      "Sozialpolitik (HKB A S. 17, 20); im SLP steht das Ziel nur zufällig an dritter Stelle.</li>"
      "<li><b>Lernziel 1 und 2 verschränkt</b>, nicht nacheinander: Sozialhilfe und Versicherungen gehören zu beiden.</li>"
      "<li><b>Ein Schritt ist ein Abschnitt der Zusammenfassung</b>, nicht ein Lernziel.</li>"
      "<li><b>Schritt 5 in vier Kästen 5a bis 5d</b> (AHV, IV, ALV, «Wer bezahlt?»), weil Lernziel 2 die Versicherungen einzeln nennt.</li>"
      "<li><b>Geprüft und nicht umgestellt:</b> Schritt 8 bleibt am Ende (ein Vorziehen neben Schritt 4 wäre möglich); "
      "Schritt 4 vor 5 folgt der Abschnittsfolge, nicht einer belegten Abhängigkeit.</li>"
      "<li><b>Sachlogik gegen Handlungslogik:</b> Beibehalten wird «von oben nach unten» (alle Ziele K2; Weg im SLP-Text; Grundwerte tragen den "
      "Bezug zur Berufsrolle). Die Handlungslogik (Fall einordnen, Weiche 1 zuerst) erscheint als Weiche 1 und in «Und im Alltag?». "
      "Will David sie vorziehen, ändert sich die Reihenfolge der Blätter 2 und 3, nicht der Inhalt.</li></ul>")
KS = ("<div class='nh'>K-Stufen-Prüfung</div>"
      "<p>Alle vier Lernziele stehen auf K2 und sind abgeleitet (K2*). Die K-Stufe gibt hier keine Reihenfolge vor.</p>"
      "<ul><li><b>K4 in der Mitte, K1 nach K3:</b> Befund: nicht vorhanden.</li>"
      "<li><b>K3 ohne K2-Grundlage:</b> Kein K3-Ziel. Ob im Teil «mit meiner beruflichen Tätigkeit in Verbindung bringen» ein K3-Anteil steckt, ist " + VM + "; "
      "die gedruckte Stufe K2 gilt. Auf den Blättern als Frage nach dem Alltag.</li>"
      "<li><b>Betriebsziel a1.8:</b> trägt K3 (LS-Notiz, Zuordnung zur LS nicht geprüft), kein BFS-Ziel, nicht Teil der Kette.</li>"
      "<li>K6 kommt nicht vor.</li></ul>")
OF = ("<div class='nh'>Offene Fragen an David</div>"
      "<ul><li><b>Zahlen:</b> Beispielzahlen mit Vermerk (vorläufig). Für aktuelle Zahlen: neue BSV-Ausgabe (nach AHV 21) und Broschüre «Die Ergänzungsleistungen» " + ERG + ".</li>"
      "<li><b>MmB:</b> Band L S. 8 bis 12 fehlen. Reicht das Skript mit S. 1 bis 7?</li>"
      "<li><b>Lernzielnummern:</b> Die Blätter nutzen die SLP-Nummern 1 bis 4. Gilt das auch im Arbeitsdossier?</li>"
      "<li><b>Schritt 7 Kind:</b> Skriptblatt Band L S. 6 auch an Kind-Lernende, oder genügt das Kita-Beispiel aus HKB A S. 22?</li>"
      "<li><b>Gesamtfolge:</b> Sachlogik beibehalten oder Handlungslogik vorziehen?</li>"
      "<li><b>Formentscheid:</b> Kette mit Fächeranteil; bei einem Fächer um «Sozialsystem» ändert sich Blatt 1, nicht der Inhalt der Schritte.</li>"
      "<li><b>Blattzahl:</b> 9 Blätter im Lernendenset statt 8 (Blatt 7 geteilt).</li></ul>")
note(p, 9, 26, 279, 55, UM)
note(p, 9, 87, 136, 68, KS)
note(p, 151, 87, 137, 68, OF)
pages.append(p)

assert len(pages) == T, len(pages)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls217_planung.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
