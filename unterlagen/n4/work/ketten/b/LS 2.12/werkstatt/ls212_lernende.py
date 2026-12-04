# -*- coding: utf-8 -*-
"""Lernendenset LS 2.12 (Kind und MmB), 5 Blätter. Quelle: LS 2.12 Abfolgeplan.md"""
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 5
pages = []

Page.BAND = ("<b>Rahmen um alles: Die richtigen Personen erfahren das Richtige, sachlich und "
             "nachvollziehbar.</b> In der Sitzung werden Informationen ausgetauscht und "
             "Entscheidungen getroffen, im Protokoll und im Bericht wird beschrieben statt "
             "gewertet, und in der E-Mail gehört nichts Vertrauliches.")
Page.FOOT_L = ("LS 2.12 · Sich an Sitzungsvorbereitungen, -durchführung und Auswertung "
               "beteiligen, Dokumente verfassen · HK d5")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:9.2pt; line-height:1.28; }
.wbar b { font-size:10pt; }
.hint { background:#fff; border:0.35mm dashed var(--ln); border-radius:1.2mm;
        padding:1.3mm 1.8mm; }
.erg { font-weight:700; color:#A8402F; }
"""

NZ = "K2 (zugeordnet)"
NZ3 = "K3 (zugeordnet)"
ERG = "<span class='erg'>ergänzen</span>"


# ------------------------------------------------------------ eigene Diagramme
F1, F2, LH = 3.1, 3.0, 3.9     # Schrift Beschriftung, Text, Zeilenabstand (viewBox-Einheiten = mm)


def dia_zeilen(w, c, rows, labw=0.34, nummer=False, cap=None, rh_min=6.4):
    """rows: (label_lines, text_lines). Nummerierte oder beschriftete Zeilen."""
    b, y = "", 0.0
    for i, (lab, txt) in enumerate(rows):
        lab = [lab] if isinstance(lab, str) else lab
        txt = [txt] if isinstance(txt, str) else txt
        n = max(len(lab), len(txt))
        rh = max(rh_min, n * LH + 2.4)
        mid = y + (rh - 0.8) / 2
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.8}" rx="1.1" fill="{c}" '
              f'fill-opacity="{0.08+0.035*i:.3f}"/>')
        x0 = 2.2
        if nummer:
            b += (f'<circle cx="4" cy="{mid}" r="2.7" fill="{c}"/>'
                  f'<text x="4" y="{mid+1.05}" font-size="{F1}" font-weight="700" '
                  f'text-anchor="middle" fill="#fff">{i+1}</text>')
            x0 = 8.4
        for k, l in enumerate(lab):
            ty = mid - (len(lab) - 1) * LH / 2 + k * LH + 1.05
            b += f'<text x="{x0}" y="{ty}" font-size="{F1}" font-weight="700" fill="#222">{l}</text>'
        for k, l in enumerate(txt):
            ty = mid - (len(txt) - 1) * LH / 2 + k * LH + 1.0
            b += f'<text x="{w*labw}" y="{ty}" font-size="{F2}" fill="#333">{l}</text>'
        y += rh
    h = y
    if cap:
        b += f'<text x="0" y="{h+2.5}" font-size="2.7" fill="#555">{cap}</text>'
        h += 3.8
    return I._svg(w, h, b)


def dia_treppe(w, c, rows, cap=None):
    """Aufsteigende Treppe. rows: (kopf, [zeilen]). Unterste Stufe = erste Zeile."""
    n = len(rows)
    rh = max(len(t) for _, t in rows) * LH + 7.6
    ind = min(9.0, (w * 0.30) / max(1, n - 1))
    h = n * rh + 0.6
    b = ""
    for i, (kopf, txt) in enumerate(rows):
        x = i * ind
        y = (n - 1 - i) * rh
        b += (f'<rect x="{x}" y="{y}" width="{w-x}" height="{rh-1.0}" rx="0.9" fill="{c}" '
              f'fill-opacity="{0.08+i*0.055:.3f}" stroke="{c}" stroke-width="0.3"/>'
              f'<circle cx="{x+3.6}" cy="{y+3.8}" r="2.5" fill="{c}"/>'
              f'<text x="{x+3.6}" y="{y+4.85}" font-size="{F1}" font-weight="700" '
              f'text-anchor="middle" fill="#fff">{i+1}</text>'
              f'<text x="{x+7.6}" y="{y+4.9}" font-size="{F1+0.1}" font-weight="700" fill="{c}">{kopf}</text>')
        for k, l in enumerate(txt):
            b += f'<text x="{x+7.6}" y="{y+9.1+k*LH}" font-size="{F2}" fill="#333">{l}</text>'
    if cap:
        b += f'<text x="0" y="{h+2.5}" font-size="2.7" fill="#555">{cap}</text>'
        h += 3.8
    return I._svg(w, h, b)


def dia_halbe(w, c, links, rechts, unten=None):
    """Zwei Hälften: (kopf, [zeilen]) je Seite, darunter ein Balken."""
    hw = (w - 3) / 2
    n = max(len(links[1]), len(rechts[1]))
    h = 8.2 + n * LH + 1.6
    b = ""
    for k, (x, (kopf, zl)) in enumerate(((0, links), (hw + 3, rechts))):
        col = c if k == 0 else "#555"
        b += (f'<rect x="{x}" y="0" width="{hw}" height="{h}" rx="1.5" fill="{col}" '
              f'fill-opacity="{0.12 if k == 0 else 0.08}"/>'
              f'<text x="{x+hw/2}" y="5.2" font-size="{F1+0.2}" font-weight="700" text-anchor="middle" '
              f'fill="{col}">{kopf}</text>')
        for j, l in enumerate(zl):
            b += f'<text x="{x+2}" y="{11.2+j*LH}" font-size="{F2}" fill="#333">{l}</text>'
    if unten:
        b += (f'<rect x="0" y="{h+1.6}" width="{w}" height="7" rx="1.2" fill="{c}" '
              f'fill-opacity="0.16"/>'
              f'<text x="{w/2}" y="{h+6.2}" font-size="{F1}" font-weight="700" text-anchor="middle" '
              f'fill="{c}">{unten}</text>')
        h += 9.0
    return I._svg(w, h, b)


# ---------------------------------------------------------- Icons und Diagramme
Page.REG = {
 "Welche Art von Sitzung ist das?": ("personen", lambda w, c, d: dia_zeilen(
     w, c, [(["Teamsitzung"], ["Information, Absprache,", "Aufgabenzuteilung, Planung"]),
            (["Personal-,", "Mitarbeiter-,", "Gesamtheimsitzung"],
             ["Orientierung, Information,", "Meinungsbildung"]),
            (["Ausbildungssitzung"], ["Fachgespräch, Ziele prüfen", "und setzen, Feedback"]),
            (["Angehörigen-,", "Elterngespräch"], ["gegenseitige Absprache,", "gemeinsame Ziele prüfen"]),
            (["Fachberatung"], ["Reflexion, fachlicher Diskurs"]),
            (["Dienstantritts-", "gespräch"], ["Information, Absprache,", "Arbeitsabläufe koordinieren"]),
            (["Standortgespräch"], ["Zweck: <tspan fill=\"#A8402F\" font-weight=\"700\">ergänzen</tspan>"])],
     labw=0.42, cap="Zweck nach Tab. 23, S. 97 (Auswahl)")),
 "Wer leitet, wer schreibt, und was tragen alle anderen bei?": ("mediation", lambda w, c, d: dia_halbe(
     w, c, ("Sitzungsleitung", ["Gesprächsablauf, Zeit", "Kommunikationsregeln", "Thema im Blick",
                                "Beschlüsse ins Protokoll", "kann rotieren (Team)"]),
     ("Protokollführung", ["wenn möglich im Voraus", "festgelegt", "nicht die Leitung", "unterschreibt das",
                           "Protokoll"]),
     unten="Alle: eigenen Beitrag leisten (S. 96)")),
 "Was muss geklärt und bereit sein, bevor es losgeht?": ("kalender", lambda w, c, d: dia_zeilen(
     w, c, [("Warum", "Anlass, Sinn und Nutzen"), ("Wann", "Zeitpunkt und geplante Dauer"),
            ("Wo", "Ort und Anfahrtsweg"), ("Was", "Traktandenliste, Ziele, Aufträge"),
            ("Wer", "Teilnehmende, Leitung, Protokoll")],
     labw=0.29, nummer=True, cap="Die Einladung (S. 100)")),
 "Wie führen Sie durch die Sitzung, vom Beginn bis zum Schluss?": ("sprechen", lambda w, c, d: dia_treppe(
     w, c, [("Einsteigen", ["Begrüssung, Vorstellungsrunde,", "Dank, Mitarbeit aller (S. 101)"]),
            ("Arbeiten", ["führen nach Zielen, Zeit, Regeln;", "alle zu Wort, kurz bündeln (S. 102)"]),
            ("Aussteigen", ["zusammenfassen, Pendenz mit Person,", "Aufgaben verteilen, Termin (S. 102-103)"])])),
 "Ist das Thema abschliessend behandelt?": ("weiche", None),
 "Was ist aus der Sitzung geworden, und was machen Sie nächstes Mal anders?": ("lupe", lambda w, c, d: dia_zeilen(
     w, c, [("Vorbereitung", "War ich gut vorbereitet?"),
            ("Durchführung", "Gab es Probleme? Zeitpunkt günstig?"),
            ("Ziele", "Was erreicht, was nicht, warum?"),
            ("Teilnehmende", "Motivation, Vorbereitung, Stimmung?"),
            ("Erkenntnisse", "Was mache ich nächstes Mal anders?")],
     labw=0.29, cap="Fünf Bereiche der Reflexionsfragen (S. 106)")),
 "Wie halten Sie fest, was beschlossen wurde, damit es auch andere verstehen?": ("dokument", lambda w, c, d: dia_zeilen(
     w, c, [("Präsens", "im Präsens schreiben, Einleitungsprozedere weglassen"),
            ("Namen", "vollständige Namen, oder Abkürzungen hinter der Liste"),
            ("Verben", "Verben statt Substantive: zeigt, fragt, bittet, orientiert"),
            ("Objektiv", "keine Wertungen einbauen"),
            ("Übersicht", "Zwischentitel und fettgedruckte Passagen")],
     labw=0.20, rh_min=9.0, nummer=True, cap="Sprachregeln für das Protokoll (S. 103-106)")),
 "Wozu dient das Protokoll?": ("weiche", lambda w, c, d: dia_zeilen(
     w, c, [(["Beschluss-", "protokoll"], ["knapp: Beschlüsse, Massnahmen, Pendenzen;", "einfach und schnell, zeigt aber nicht,", "wie entschieden wurde"]),
            (["Zusammenfassendes", "Protokoll", "(Verlaufsprotokoll)"], ["dazu die wichtigsten Argumente: der", "Entscheidungsprozess wird nachvollziehbar;", "anspruchsvoller für die Protokollführung"]),
            (["Wortprotokoll"], ["wörtlich transkribiert; im Betreuungsbereich", "nicht üblich, nur bei sehr wichtigen", "Verhandlungen"]),
            (["Aktennotiz"], ["Hinweise zu einem Sachverhalt, z. B. Konflikt", "unter betreuten Personen; fürs Team oder", "fürs Dossier"])],
     labw=0.30, rh_min=14.0, cap="vom knappen zum wörtlichen Protokoll, daneben die Aktennotiz (S. 103-106)")),
 "Wie schreiben Sie über eine betreute Person, so dass es stimmt und ihr nicht schadet?": ("dokument", lambda w, c, d: dia_treppe(
     w, c, [("Situationsanalyse", ["Ist-Zustand beschreiben, erklären"]),
            ("Ziel, Planung, Durchführung", ["Ziele und Methoden festhalten"]),
            ("Ergebnis und Evaluation", ["Ergebnis festhalten, Bericht erstellen"])],
     cap="Entwicklungsbericht in drei Phasen (S. 84, 86)")),
 "Wie schreiben Sie einen Brief oder eine E-Mail, die ankommt?": ("brief", lambda w, c, d: dia_zeilen(
     w, c, [("Betrieb", ["Wie soll der Betrieb", "dargestellt sein?"]),
            ("Rolle", ["Welche Rolle nehme ich", "als Autorin ein?"]),
            ("Erwartung", ["Was erwartet die", "empfangende Person?"]),
            ("Ziel", ["Was will ich mit dem", "Brief erreichen?"])],
     labw=0.34, nummer=True, cap="Vier Fragen vor dem Schreiben (S. 88)")),
 "Enthält die Nachricht Vertrauliches?": ("weiche", None),
}


# ======================= BLATT 1 · ÜBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.12 · acht Schritte, drei Weichen · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, nr, titel, sub, blatt, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 5.0, ln, 1.9)
    inner = (f'<div style="background:{ln};color:#fff;font-size:7pt;font-weight:700;'
             f'padding:.8mm 1.8mm;display:flex;justify-content:space-between;">'
             f'<span>SCHRITT {nr}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.8mm 2mm;display:flex;gap:1.8mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:10pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:8.4pt;line-height:1.2;margin-top:.7mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


p.el("rowlab", 9, 26, 279, 5, "Teil 1 und 2 · eine Sitzung vorbereiten, durchführen und auswerten")
X1 = [9 + 56 * i for i in range(5)]
R1 = [(1, "Welche Sitzung ist das?", "Gefässe und drei Phasen", 2, "a", "personen"),
      (2, "Wer leitet, wer schreibt?", "Rollen in der Sitzung", 2, "a", "mediation"),
      (3, "Ist alles bereit?", "Einladung, Traktandenliste, Raum", 2, "a", "kalender"),
      (4, "Sitzung führen", "einsteigen, arbeiten, aussteigen", 3, "c", "sprechen"),
      (5, "Sitzung auswerten", "Reflexion, Feedback", 3, "c", "lupe")]
for x, (nr, t, s, bl, k, ic) in zip(X1, R1):
    kach(x, 31, 46, 26, nr, t, s, bl, k, ic)
for x in X1[:-1]:
    p.line([(x + 46.4, 44), (x + 55.6, 44)])
# Rückpfeil von Schritt 5 zu Schritt 3
p.line([(X1[4] + 23, 57.4), (X1[4] + 23, 63), (X1[2] + 23, 63), (X1[2] + 23, 57.8)],
       dashed=True, grey=True)
p.el("alab", X1[2] + 26, 63.8, 110, 4,
     "<span style='font-weight:400;font-size:8.6pt;color:#555;'>Rückweg: Was Sie lernen, fliesst in die nächste "
     "Vorbereitung (Schritt 3).</span>")
p.el("wbar", 9, 72, 270, 14,
     "<b>Weiche 1 · nach Schritt 4 · Blatt 3</b> &nbsp; Ist das Thema abschliessend behandelt? "
     "<b>Ja:</b> Beschluss, kommt ins Protokoll. <b>Nein:</b> Pendenz mit verantwortlicher Person, "
     "kommt auf die nächste Sitzung.")

p.el("rowlab", 9, 92, 279, 5, "Teil 3 · Dokumente verfassen · hier geht es weiter mit Schritt 6")
X2 = [9, 65, 121]
R2 = [(6, "Protokoll", "Regeln, vier Formen", 4, "b", "dokument"),
      (7, "Bericht", "beschreiben statt werten", 5, "b", "dokument"),
      (8, "Brief oder E-Mail", "Aufbau, Stil, Vertrauliches", 5, "b", "brief")]
for x, (nr, t, s, bl, k, ic) in zip(X2, R2):
    kach(x, 97, 46, 26, nr, t, s, bl, k, ic)
for x in X2[:-1]:
    p.line([(x + 46.4, 110), (x + 55.6, 110)])
p.el("wbar", 9, 129, 79, 25,
     "<b>Weiche 2 · nach Schritt 6 · Blatt 4</b><br>Wozu dient das Protokoll? Sie wählen die "
     "Form, die zum Zweck passt: Beschluss, Verlauf, Wort oder Aktennotiz.")
p.el("wbar", 92, 129, 79, 25,
     "<b>Weiche 3 · nach Schritt 8 · Blatt 5</b><br>Enthält die Nachricht Vertrauliches? Dann nicht "
     "per E-Mail. Sonst Brief oder E-Mail.")

p.raw(177, 92, 102, 62, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1mm;">So lesen Sie diese Blätter</div>
  <div style="font-size:8.4pt;line-height:1.28;">
  Die Blätter 2 bis 5 führen von der Sitzung bis zur Nachricht. Farbige Kästen sind Schritte,
  schwarz umrandete sind <b>Weichen</b>: Dort entscheiden Sie. Gestrichelt ist ein Hinweis oder
  ein Rückweg. <b>Farben:</b> blau vorbereiten, grün durchführen und auswerten, petrol Dokumente.
  <b>Kind:</b> und <b>MmB:</b> zeigen, was nur für eine Fachrichtung gilt. Die Nummern der
  Lernziele sind in beiden gleich. <b>deutsch</b> heisst: Quelle aus Deutschland, nicht Schweizer
  Stand. Wo <span class="erg">ergänzen</span> steht, fehlt eine Grundlage. K2 und K3
  nennen den Anspruch; der Lehrplan druckt sie nur bei den Leistungszielen, hier sind sie
  zugeordnet.</div>
</div>""")

VIER = [("Welche Sitzung, wer leitet, wer schreibt?", "Gefäss nach Zweck. Leitung und Protokollführung stehen vorher fest."),
        ("Ist alles bereit?", "Einladung mit Traktandenliste, Raum, Pausen."),
        ("Was wurde beschlossen?", "Wer macht bis wann was? Sonst Pendenz auf die nächste Sitzung."),
        ("Beschreiben Sie oder werten Sie?", "Im Protokoll und im Bericht: Beobachtetes und Vermutetes trennen."),
        ("Wer darf das lesen?", "Vertraulich: nicht per E-Mail. Sonst Brief oder E-Mail.")]
cards = ""
for n, (t, s) in enumerate(VIER, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.8mm 2.2mm;">'
              f'<div style="font-size:10pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:8.8pt;line-height:1.24;margin-top:.8mm;">{s}</div></div>')
p.raw(9, 160, 270, 34, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 40mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.8mm 2.2mm;">
    <div style="font-size:10.5pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:8.8pt;line-height:1.24;margin-top:.8mm;">Die lange Kette ist Ihr
    Lerngerüst. Im Betrieb bleiben Ihnen diese fünf Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 ==============================
p = Page("a", "Sitzung kennen und vorbereiten",
         "Teil 1 · Schritte 1 bis 3 · Welche Sitzung ist es, wer leitet, was muss bereit sein?", 2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="c")
Y2, H2 = 36.5, 151

p.box(17, Y2, 81.7, H2, f"Schritt 1 · Lernziel 1 · {NZ}", "Welche Art von Sitzung ist das?",
      "<p>In der <b>Teamsitzung</b> tauschen Sie Informationen aus, treffen Entscheidungen und "
      "koordinieren Arbeitsabläufe (S. 96). Daneben gibt es weitere <b>Sitzungsgefässe</b> mit "
      "eigenem Zweck:</p>"
      "<p><b>Die drei Phasen sind die Schritte 3 bis 5</b> (S. 97).</p>"
      "<p><b>Kind:</b> Teamsitzung, Elterngespräch. <b>MmB:</b> Teamsitzung, Angehörigengespräch (Tab. 23, S. 97).</p>",
      "Sie entscheiden, welches Gefäss zu einem Anliegen passt (Zweck nach Tab. 23, S. 97), und "
      "wissen: Jede Sitzung hat drei Phasen, vorbereiten, durchführen, nachbereiten (S. 97).")

p.box(107.7, Y2, 81.7, H2, f"Schritt 2 · Lernziel 4 · {NZ}",
      "Wer leitet, wer schreibt, und was tragen alle anderen bei?",
      "<p>Beides steht vor der Sitzung fest: Wer leitet, gehört zu den vier Fragen der "
      "Vorbereitung (S. 97-98), und die Einladung nennt Leitung und Protokollführung (S. 100).</p>"
      "<p><b>Kind</b> (KiTa BW, deutsch, S. 104): «Jobs» im Team vergeben, z. B. Moderation, "
      "Protokollführung, Zeitwächter. <b>MmB</b> (HEP 1, deutsch, S. 634-636): Die Rolle der "
      "Protokollführung wechselt von Besprechung zu Besprechung.</p>"
      "<p>Wie weit Lernende im Team mitreden: " + ERG + ".</p>",
      "Sie wissen, wer leitet und wer das Protokoll führt, und dass beides vorher feststeht und "
      "in die Einladung gehört (S. 98, 100, 103-104).")

p.box(198.3, Y2, 81.7, H2, f"Schritt 3 · Lernziel 2 · {NZ}",
      "Was muss geklärt und bereit sein, bevor es losgeht?",
      "<p><b>Inhaltlich</b> klären Sie vier Fragen: Thema und Ziele, Teilnehmerkreis, "
      "Sitzungsleitung, Traktandenliste (S. 97-98).</p>"
      "<p><b>Organisatorisch:</b> Raum und Hilfsmittel, Sitzordnung, Pausen (bei langen Sitzungen "
      "alle 60 bis 90 Minuten 10 bis 15 Minuten), Einladung (S. 100).</p>"
      "<p>Die <b>Traktandenliste</b> hat einen Zeitplan. Nicht Fertiges wird zur <b>Pendenz</b>, "
      "unter «Verschiedenes» nie ein schwerer Entscheid (S. 98).</p>"
      "<p><b>Kind</b> (deutsch): Themenwünsche auf Flipchart (KiTa BW, S. 104), Checkliste "
      "(Kinderpflege, S. 204). <b>MmB</b> (HEP 1, deutsch, S. 634-636): 5 bis 9 Personen, ovale "
      "Sitzordnung, Pause nach rund 60 Minuten.</p>",
      "Sie können entscheiden, ob eine Sitzung bereit ist: vier Fragen beantwortet, Einladung mit "
      "Warum, Wann, Wo, Was, Wer, Traktandenliste mit Zeitplan (S. 97-100).")
p.line([(98.9, Y2 + H2 / 2), (107.5, Y2 + H2 / 2)])
p.line([(189.6, Y2 + H2 / 2), (198.1, Y2 + H2 / 2)])
pages.append(p)

# ============================ BLATT 3 ==============================
p = Page("c", "Durchführen und auswerten",
         "Teil 2 · Schritte 4 und 5 mit Weiche 1 · Wie führen Sie, und was lernen Sie daraus?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="b")
Y2, H2 = 33, 161

p.box(17, Y2, 96, H2, f"Schritt 4 · Lernziel 3 · {NZ}",
      "Wie führen Sie durch die Sitzung, vom Beginn bis zum Schluss?",
      "<p>Der Moderationsprozess hat drei Phasen. Ihn zu lenken ist die Hauptaufgabe der "
      "Sitzungsleitung, die Protokollführung gehört zur Durchführung (S. 101).</p>"
      "<p><b>Kind</b> (KiTa BW, deutsch, S. 104-106): Kreisübung zum Einstieg, Kartenabfrage, "
      "ABC-Methode, Abstimmen mit Handzeichen oder Karten. <b>MmB</b> (HEP 1, deutsch, S. 637-638): "
      "Problemlösungsweg in fünf Stufen, Gesprächsregeln, Störungen haben Vorrang.</p>"
      "<p>Careum nennt keine einzelnen Methoden: Schweizer Quelle " + ERG + ".</p>"
      "<p class='hint'><span class='lbl'>Zurück zu Schritt 2 auf Blatt 2:</span> Jetzt leben Sie "
      "die Rollen: Die Leitung lenkt, die Protokollführung schreibt mit.</p>",
      "Am Sitzungsende ist für jedes Thema festgelegt: beschlossen, oder als Pendenz mit "
      "verantwortlicher Person auf die nächste Sitzung verschoben.")

p.gate(121, Y2 + (H2 - 103) / 2, 58, 103, "Weiche 1 · nach Schritt 4", "Ist das Thema abschliessend behandelt?",
       "<p><b>Ja.</b> Es ist beschlossen. Der Beschluss kommt ins Protokoll (S. 98).</p>"
       "<p><b>Nein.</b> Es wird zur Pendenz mit verantwortlicher Person und steht auf der nächsten "
       "Traktandenliste: zurück zu Schritt 3 auf Blatt 2 (S. 98, 99, 102-103).</p>"
       "<p class='hint' style='--ln:#1c1c1c;'><b>Hinweis.</b> Kurze Mitteilungen gehören unter "
       "«Verschiedenes», aber nie ein schwerwiegender Entscheid (S. 98).</p>")

p.box(187, Y2, 93, H2, f"Schritt 5 · Lernziel 5 · {NZ}",
      "Was ist aus der Sitzung geworden, und was machen Sie nächstes Mal anders?",
      "<p>Nachbereiten heisst: reflektieren, Konsequenzen für die nächste Sitzung festlegen, die "
      "Umsetzung der Beschlüsse kontrollieren, das Protokoll zeitnah an alle senden (S. 106).</p>"
      "<p><b>Kind</b> (Kinderpflege, deutsch, S. 204): Feedback beschreibt Verhalten statt es zu "
      "bewerten, ist konkret und zeitnah, formuliert Wünsche statt Forderungen. Welche Regel im "
      "Zweifel zuerst gilt: " + ERG + ". <b>MmB</b> (HEP 1, deutsch, S. 639-640): Sandwichtechnik, "
      "Kritik als Hilfe annehmen, kollegiale Beratung (steht nicht im Lernziel).</p>"
      "<p class='hint'><span class='lbl'>Zurück zu Schritt 3 auf Blatt 2:</span> Was Sie lernen, "
      "fliesst in die nächste Einladung.</p>",
      "Sie haben ein Urteil über die Sitzung (Ziele erreicht, was nächstes Mal anders) und wissen, "
      "ob die Beschlüsse umgesetzt sind. Beides geht in die Vorbereitung der nächsten Sitzung.")
p.line([(113.2, Y2 + H2 / 2), (120.8, Y2 + H2 / 2)])
p.line([(179.2, Y2 + H2 / 2), (186.8, Y2 + H2 / 2)])
pages.append(p)

# ============================ BLATT 4 ==============================
p = Page("b", "Protokoll", "Teil 3 · Schritt 6 mit Weiche 2 · Wie halten Sie fest, was beschlossen wurde?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="c", nxt="weiter auf Blatt 5 &#8594;", nxt_key="b")
Y2, H2 = 44.5, 138

p.box(17, Y2, 130, H2, f"Schritt 6 · Lernziel 6 · {NZ3}",
      "Wie halten Sie fest, was beschlossen wurde, damit es auch andere verstehen?",
      "<p>Ein Protokoll ist Arbeitsmittel für die nächste Sitzung, Information für Abwesende, "
      "Beweismittel und Dokumentation der Geschichte einer Organisation (S. 103-104). Die "
      "protokollführende Person unterschreibt es. Als Urkunde im engeren Sinn: welches Recht "
      "gilt, ist nicht belegt, " + ERG + ".</p>"
      "<p><b>Kind</b> (deutsch): Checkliste und Protokollvorlage für die Dienstbesprechung "
      "(KiTa BW, S. 105); verteilte Aufgaben im Protokoll festhalten (Kinderpflege, S. 204).</p>"
      "<p class='hint'><span class='lbl'>Zurück zu Schritt 2 und 4:</span> Die Protokollführung "
      "aus Schritt 2 schreibt jetzt die Beschlüsse und Pendenzen aus Schritt 4 auf.</p>",
      "Sie haben ein Beispielprotokoll in der Form, die zum Zweck passt: im Präsens, ohne Wertung, "
      "mit Beschlüssen und verteilten Aufgaben.")

p.gate(157, Y2 + (H2 - 99) / 2, 123, 99, "Weiche 2 · nach Schritt 6", "Wozu dient das Protokoll?",
       "<p>Sie wählen die Form nach der Funktion (S. 103).</p>")
p.line([(147.2, Y2 + H2 / 2), (156.8, Y2 + H2 / 2)])
pages.append(p)

# ============================ BLATT 5 ==============================
p = Page("b", "Bericht und Korrespondenz",
         "Teil 3 · Schritte 7 und 8 mit Weiche 3 · Wie schreiben Sie, und wer darf es lesen?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="b")
Y2, H2 = 32.5, 157

p.box(17, Y2, 100, H2, f"Schritt 7 · Lernziel 7 · {NZ3}",
      "Wie schreiben Sie über eine betreute Person, so dass es stimmt und ihr nicht schadet?",
      "<p><b>Berichtswesen:</b> Mittel, mit denen Betreuungsleistungen und Entwicklungen schriftlich "
      "festgehalten werden (S. 79). Drei Schritte führen zum Bericht: <b>sammeln</b>, "
      "<b>analysieren</b>, <b>verfassen</b> (S. 82-84).</p>"
      "<p><b>Kind:</b> Entwicklungsbericht zu einem Kind. <b>MmB:</b> Entwicklungsbericht zu einer "
      "betreuten Person. Die drei Phasen unten sind nicht dasselbe wie die drei Schritte.</p>"
      "<p>Mustergliederung: Personalien, Ausgangslage, Entwicklungsschritte, Gesundheitszustand, "
      "Ausblick (S. 86).</p>"
      "<p class='hint'><span class='lbl'>Zurück zu Schritt 6:</span> Dieselbe Regel, beschreiben "
      "statt werten. Interpretationen kenntlich machen; wertende, nicht zutreffende "
      "Beschreibungen können zur Verantwortung führen (S. 80-81). Welches Recht gilt, "
      "Betriebsvorgaben, Beispielbericht: " + ERG + ".</p>",
      "Sie haben einen Kurzbericht nach der Mustergliederung mit Namen und Datum, in dem "
      "Beobachtetes und Vermutetes getrennt sind.")

p.box(125, Y2, 90, H2, f"Schritt 8 · Lernziel 7 · {NZ3}",
      "Wie schreiben Sie einen Brief oder eine <span style='white-space:nowrap'>E-Mail</span>, die ankommt?",
      "<p><b>Briefaufbau:</b> Absender, Adresse, Ort und Datum, Betreff, Anrede, Text mit "
      "Anknüpfung, Kernbotschaft und Schluss, Grussformel, Unterschrift, Beilagen (S. 89-92).</p>"
      "<p><b>Stil:</b> Verben statt Substantive, Sie direkt ansprechen, kein Konjunktiv, kein «es» "
      "und «man», keine Floskeln (S. 93-95).</p>"
      "<p><b>E-Mail:</b> dieselben Regeln, nichts Vertrauliches, knapp und höflich, Anhang nicht "
      "über 5 MB. Faustregel WAM («wait a minute»): vor dem Absenden warten. Ohne Sorgfalt geht "
      "die gewonnene Zeit durch Missverständnisse verloren (S. 95-96).</p>"
      "<p>Beispielbriefe: " + ERG + ". Vorgabe des Betriebs: " + ERG + ".</p>",
      "Sie haben eine Nachricht an Angehörige oder Eltern, bei der Sie Betrieb, Rolle, Erwartung "
      "und Ziel vorher geklärt haben, und Sie haben entschieden: Brief oder E-Mail.")

p.gate(223, Y2 + (H2 - 98) / 2, 65, 98, "Weiche 3 · nach Schritt 8", "Enthält die Nachricht Vertrauliches?",
       "<p><b>Ja.</b> Nicht per E-Mail (S. 95-96). Was stattdessen gilt, sagt das Lehrmittel nicht: "
       + ERG + ".</p>"
       "<p><b>Nein.</b> Brief oder E-Mail, die E-Mail mit denselben Stilregeln wie der "
       "Geschäftsbrief (S. 95-96). Was vertraulich ist, sagt der Fachtext nicht: " + ERG + ".</p>"
       "<p class='hint' style='--ln:#1c1c1c;'><span class='lbl'>Zurück zu Schritt 1 (Vermutung):</span> "
       "Auch Angehörige und Eltern erfahren Ergebnisse schriftlich, nicht nur im Gespräch.</p>")
p.line([(117.2, Y2 + H2 / 2), (124.8, Y2 + H2 / 2)])
p.line([(215.2, Y2 + H2 / 2), (222.8, Y2 + H2 / 2)])
pages.append(p)


def keep_ranges(h):
    """Seitenspannen und Heftnummern (z. B. 103-104, 4-2020) nicht am Bindestrich umbrechen."""
    import re as _re
    parts = _re.split(r"(<style.*?</style>|<svg.*?</svg>|<[^>]*>)", h, flags=_re.S)
    for i in range(0, len(parts), 2):
        parts[i] = _re.sub(r"(?<![\w-])(\d+-\d+)(?![\w-])",
                           r"<span style='white-space:nowrap'>\1</span>", parts[i])
    return "".join(parts)

if __name__ == "__main__":
    import re
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls212_lernende.html", keep_ranges(re.sub(r"S\. (?=\d)", "S.&#160;", document(pages, CSS_X))))
    print("Blätter:", len(pages))
