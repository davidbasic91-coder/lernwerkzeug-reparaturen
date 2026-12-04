# -*- coding: utf-8 -*-
"""LS 2.13 · Planungsset. Hoehen aus hoehen_planung.json (messen_neu.py)."""
import json, os
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 13
pages = []
HJ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hoehen_planung.json")
HH = json.load(open(HJ)) if os.path.exists(HJ) else {}


def hh(k, default=None):
    return HH.get(k, default)


Page.BAND = ("<b>Rahmen um alles: Die betreute Person bleibt im Mittelpunkt.</b> "
             "Sie schützen ihre Privatsphäre bei jeder Weitergabe von Informationen und beziehen "
             "sie so weit wie möglich ein.")
Page.FOOT_L = ("LS 2.13 · Mit Angehörigen und weiteren Bezugspersonen zusammenarbeiten · HK d3 "
               "· Kind und MmB · Planungsset")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:6.8pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel .kh { font-size:8.6pt; font-weight:700; line-height:1.14; color:var(--dk); }
.kachel .kt { font-size:7.2pt; line-height:1.22; }
.rowlab { font-size:8.4pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.6mm 2.2mm;
        font-size:7.8pt; line-height:1.25; }
.wbar b { font-size:8.8pt; }
.tbl { font-size:8.8pt; table-layout:fixed; }
.tbl th { padding:1.4mm 1.6mm; font-size:8.8pt; }
.tbl td { padding:1.3mm 1.6mm; line-height:1.26; }
.tbl td.c { text-align:center; font-weight:700; font-size:9pt; }
.tbl .q { color:#444; }
.v { font-weight:700; color:#C0761E; }
.b { font-weight:700; color:#2F5B26; }
.erg { font-weight:700; color:#A8402F; }
.de { font-weight:700; color:#6B4E9E; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:8.2pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:9.6pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.al { font-size:6.6pt; font-weight:700; text-align:center; line-height:1.1; }
"""

ERG = "<span class='erg'>ergänzen</span>"
V = "<span class='v'>Vermutung</span>"
B = "<span class='b'>belegt</span>"
DE = "<span class='de'>deutsch</span>"


def tab(heads, widths, rows, key="grau"):
    ln = PAL[key][0]
    out = ['<table class="tbl"><colgroup>' + "".join(f'<col style="width:{w}mm">' for w in widths)
           + "</colgroup><tr>" + "".join(f"<th>{h}</th>" for h in heads) + "</tr>"]
    for r in rows:
        out.append("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>")
    out.append("</table>")
    return "".join(out)


def seite(title, sub, n, band=False):
    return Page("grau", title, sub, n, T, band=band)


def tabelle(p, y, html, k, key="grau", extra_h=0):
    p.el("meas", 9, y, 279, hh(k), html, key, k=k)


# ============================ BLATT 1 · KACHELKARTE ============================
p = seite("Die Kette auf einen Blick",
          "Planungsübersicht · LS 2.13 · sieben Schritte, zwei Weichen, eine Klammer · Kette für Kind und MmB",
          1, band=True)


def kachel(x, y, w, h, nr, lz, kst, head, txt, key, icon, erg=None):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.4, ln, 1.9)
    flag = f'<div class="kt" style="margin-top:.8mm;"><span class="erg">ergänzen:</span> {erg}</div>' if erg else ""
    kopf = f"SCHRITT {nr}" if nr else "KLAMMER"
    inner = (f'<div class="kk"><span>{kopf}</span><span>{lz} · {kst}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 0 1.6mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div class="kh">{head}</div>'
             f'<div class="kt" style="padding:.5mm 0 0 0;">{txt}</div>{flag}</div></div>')
    p.el("kachel", x, y, w, h, inner, key)


p.el("rowlab", 9, 26, 279, 5,
     "Sieben Schritte · LZ gilt für Kind und MmB gleich · «zugeordnet» heisst: K2 nur über das Leistungsziel, nicht im SLP gedruckt")
X = [9, 49, 89, 129, 169, 209, 249]
K1 = [
    (1, "LZ 1", "K2 zugeordnet", "Gesprächsart", "Tab. 6, zwei Gegensatzpaare; Kind fünf, MmB sieben Formen (deutsche Lehrmittel)", "a", "sprechen", None),
    (2, "LZ 2", "ohne K", "Begründung", "Blickwinkel, vier Grundsätze. MmB mit «Bedeutung und». Name: vier Namen, siehe Widersprüche", "b", "herz", None),
    (3, "LZ 3", "ohne K", "Ziele", "zehn Ziele (Careum); Praxisbeispiele A bis C", "b", "ziel", "Praxissituationen in der Zusammenfassung nachführen"),
    (4, "LZ 4", "ohne K", "Formen", "Tab. 7, 13 Formen; Rückbezug auf Schritt 1", "b", "raster", None),
    (5, "LZ 7", "K2 zugeordnet", "Zuständigkeit", "Tab. 4; Kindes- und Erwachsenenschutz (ZGB); Fälle Odermatt, Kälin, Mirsad", "d", "schild", "Fachtext «ChatGPT» zu den Zuständigkeitsbereichen"),
    (6, "LZ 6", "ohne K", "Bedingungen", "Sprache, kulturelle Identitäten, Erfahrungen; Kind und MmB je eigene Lehrmittel (deutsch)", "c", "globus", None),
    (7, "LZ 5", "ohne K", "Gespräch führen", "Haltung, Regeln, drei Schritte, Rollenspiel", "c", "mediation", "Westermann S. 393 bis 395; Rollenspielvorlage"),
]
for x, (nr, lz, ks, h, t, k, ic, erg) in zip(X, K1):
    kachel(x, 31, 39, 42, nr, lz, ks, h, t, k, ic, erg)
for x in X[:-1]:
    p.line([(x + 39.4, 52), (x + 40.6, 52)])
# Pfeilstatus unter den Kacheln
ST = [("1 → 2", "V"), ("2 → 3", "V"), ("3 → 4", "B"), ("4 → 5", "V"), ("5 → W1 → 6", "BV"), ("6 → 7", "B")]
for x, (t, s) in zip(X[:-1], ST):
    lab = {"V": "Vermutung", "B": "belegt", "BV": "5 → W1 belegt, W1 → 6 Vermutung"}[s]
    col = {"V": "#C0761E", "B": "#2F5B26", "BV": "#8A5312"}[s]
    p.el("al", x + 20, 74, 40, 9, f'<span style="color:{col}">{t}<br>{lab}</span>')

p.el("wbar", 9, 88, 137, 28,
     "<b>Weiche 2 · an Schritt 1 (Blatt 2)</b><br>Reicht die Tür, oder braucht es einen Termin? "
     "A Tür genügt, B Termin (Vorverweis Blatt 8 und Blatt 5, beide Vermutung), C Schwierigkeiten: "
     "Wo das Gespräch stattdessen stattfindet, sagt das Lehrmittel nicht; Termin ist Vermutung. "
     "Seitenweiche: Der Hauptstrang läuft 1 → 2 weiter.")
p.el("wbar", 151, 88, 137, 28,
     "<b>Weiche 1 · nach Schritt 5 (Blatt 5)</b><br>Mit wem dürfen Sie das Anliegen klären? Sechs Ausgänge: "
     "A Eltern, B Kindesschutzmassnahme (Beispiel Mirsad, Antwort auf D3-26: <span class='erg'>ergänzen</span>), "
     "C volljährig mit Beistand, D Stelle mit Auftrag, E Bezugsperson, "
     "F Angehörige ohne Vertretungsauftrag: <span class='erg'>ergänzen</span>.")

p.el("rowlab", 9, 121, 279, 5, "Klammer, Rückbezüge, Formentscheid")
kachel(9, 127, 39, 42, 0, "kein LZ", "Leitfrage", "Die Klammer",
       "dieselbe Frage am Anfang und am Schluss; Blatt 9", "f", "frage")
p.el("note", 52, 127, 236, 42,
     '<div class="nh">Rückbezüge (je belegt) und Formentscheid</div>'
     "<b>Vier Rückbezüge:</b> 4 → 1 (Blatt 2), 5 → 2 (Blatt 3), 6 → 2 (Blatt 3), 7 → 1 (Blatt 2). "
     "<b>Formentscheid Kette:</b> Von sieben Übergängen im Hauptstrang sind nur drei belegt "
     "(3 → 4, 5 → W1, 6 → 7), vier sind Vermutung (1 → 2, 2 → 3, 4 → 5, W1 → 6). Die Reihenfolge stützt "
     "sich auf SLP und Leitfrage (Abfolge, keine belegte Abhängigkeit). Alternative zur Sichtung: "
     "Fächer mit der Nabe «Zusammenarbeit mit Angehörigen» und den Speichen Gespräch, Begründung, "
     "Zuständigkeit, Gelingen; die Blattaufteilung bliebe gleich, geändert würde nur das Diagramm auf "
     "Blatt 1. Kein Abzweig (kein Lernziel zu den Folgen des Nichthandelns).<br>"
     "<b>Zeichen:</b> <span class='b'>belegt</span> = Verbindung im Material hergestellt; "
     "<span class='v'>Vermutung</span> = nach Handlungslogik plausibel, nicht belegt; "
     "<span class='erg'>ergänzen</span> = Grundlage fehlt, nichts aus Modellwissen gefüllt; "
     "<span class='de'>deutsch</span> = deutsches Lehrmittel oder Recht, nicht Schweizer Stand.", "grau")
p.el("note", 9, 174, 279, 22,
     '<div class="nh">Rahmen und Anschlüsse nach aussen</div>'
     "Rahmenband über allen Blättern: Careum HKB D, S. 34, 37, 48. Rechtliche Grundlage der "
     "Schweigepflicht und Berufskodex: nicht im Fachtext (<span class='erg'>ergänzen</span>). "
     "Anschlüsse LS 2.05 (Kindes- und Erwachsenenschutzrecht) und LS 1.06 (Gesprächsführung): "
     "<span class='v'>Vermutung</span>, in der Verbindungsübersicht genannt, am Original nicht geprüft.",
     "grau")
pages.append(p)

# ============================ BLÄTTER 2 BIS 4 · TABELLE SCHRITTE ============================
HEAD = ["Schritt", "Lernziel Kind (Nr., Wortlaut)", "Lernziel MmB (Nr., Wortlaut, wo verschieden)",
        "K-Stufe", "Modell, Konzept", "Beleg (Quelle, Seite)", "Übergabe"]
WID = [14, 50, 33, 20, 56, 58, 48]

R = {}
R["1"] = ["1", "<b>LZ 1:</b> … formelle von informellen Gesprächen unterscheiden und kenne dazu "
          "unterschiedliche Gestaltungsmöglichkeiten für Kooperation mit Angehörigen.",
          "LZ 1: wortgleich",
          "K2 zugeordnet (d3.1.1)",
          "Tab. 6 «Formelle versus informelle Gespräche» mit zwei Gegensatzpaaren (geplant und spontan; "
          "verbindlich und protokolliert gegen unverbindlich und undokumentiert). Typisch formell: "
          "Entwicklungs- oder Standortgespräch, typisch informell: Tür- und Angel-Gespräch. "
          "Gestaltungsmöglichkeiten: Kind fünf (Hilfeplangespräch ist " + DE + "), MmB sieben Formen.",
          "Careum HKB D, S. 43 (Tab. 6), S. 45 bis 46, S. 48 bis 49. Kind: Kinderpflege, S. 52; EuE Band 1, "
          "S. 592, S. 594 (" + DE + "e Lehrmittel). MmB: HT HEP Band 2, S. 436 (" + DE + "es Lehrmittel).",
          "Einordnung des Gesprächs an zwei Gegensatzpaaren; Entscheid, ob das Thema an der Tür bleibt oder "
          "einen Termin braucht (W2). Hauptstrang weiter mit Schritt 2 (Pfeil " + V + ")."]
R["W2"] = ["W2 an 1", "Weiche, kein Lernziel", "entfällt", "kein LZ",
           "Seitenweiche mit drei Ausgängen: A Tür genügt, B Termin, C Schwierigkeiten (nicht vor betreuten "
           "Personen, nicht zwischen Tür und Angel). B ist ein Vorverweis auf Blatt 8 (Gespräch nach drei "
           "Schritten) und Blatt 5 (vorher W1), beide " + V + ". Der MmB-Fall der Klammer (Konto, Fernseher) "
           "gehört auf diesen Weg: Anwendung des Plans, nicht belegt.",
           "Careum HKB D, S. 48 (Tür- und Angel-Gespräch als alltäglicher Austausch), S. 49 (Termin, "
           "Persönlichkeitsschutz).",
           "Kurz klären oder Termin vorschlagen; bei einem Termin vorher klären, mit wem Sie sprechen."]
R["2"] = ["2", "<b>LZ 2:</b> … Grundlagen von gelingenden Bildungs- und Betreuungs&shy;partnerschaften benennen.",
          "<b>LZ 2:</b> … <b>Bedeutung und</b> Grundlagen von gelingenden Bildungs- und "
          "Betreuungs&shy;partnerschaften benennen.",
          "ohne K (Vermutung K1 bis K2)",
          "Begriffswandel von Eltern- oder Angehörigenarbeit zur Erziehungs- und Betreuungspartnerschaft "
          "(auf Augenhöhe); drei Blickwinkel (Tab. 5); vier Grundsätze. Kind: Bildungs- und "
          "Erziehungspartnerschaft. MmB: Angehörigenarbeit, Öffentlichkeitsarbeit, Konfliktpotenziale.",
          "Careum HKB D, S. 37 (Begründung; Studie nur über Fussnote 5, Autor und Jahr nicht belegt), S. 40 "
          "(Begriffswandel, Tab. 5), S. 43 (Definition), S. 44 bis 45 (Grundsätze). Kind: Kinderpflege, "
          "S. 392 bis 393. MmB: HEP Band 1, S. 700; HT HEP Band 2, S. 434, 436, 437 (alle " + DE + "e Lehrmittel).",
          "Eigene Begründung in drei Blickwinkeln und vier Grundsätze, an denen jede Form geprüft wird."]
R["3"] = ["3", "<b>LZ 3:</b> … die Ziele einer gelingenden Zusammenarbeit benennen und diese anhand von "
          "Praxisbeispielen erarbeiten.", "LZ 3: wortgleich", "ohne K (Vermutung K2 bis K3)",
          "Zehn Ziele der Zusammenarbeit (Careum). Praxisbeispiele A bis C. Kind: sieben Ziele und vier "
          "Anlässe der Vernetzung. MmB: fünf Ziele der Angehörigenarbeit.",
          "Careum HKB D, S. 44 (Ziele), S. 35 bis 36 (Praxissituationen A bis C; Inhalt am Volltext, in der "
          "Zusammenfassung nur genannt: " + ERG + "). Kind: Kinderpflege, S. 396, 402 bis 403. MmB: HT HEP "
          "Band 2, S. 434, 435 bis 437 (" + DE + "e Lehrmittel).",
          "Für einen Fall das passende Ziel: Wofür das Gespräch, was soll danach anders sein?"]
R["4"] = ["4", "<b>LZ 4:</b> … Formen der Zusammenarbeit nennen und beschreiben", "LZ 4: wortgleich",
          "ohne K (Vermutung K1 bis K2)",
          "Tab. 7 in zwei Gruppen: Information und Austausch (sechs Formen), Begegnung und Mitwirkung "
          "(sieben Formen); vier Formen genauer. Kind: Kinderpflege Tab. 2.10, fünf Bereiche. MmB: sieben "
          "Formen des HT HEP. Rückbezug auf Schritt 1.",
          "Careum HKB D, S. 45 (Tab. 7, Auftrag D3-31), S. 45 bis 49. Kind: Kinderpflege, S. 52, 406; "
          "EuE Band 1, S. 592 bis 598. MmB: HT HEP Band 2, S. 436 bis 437 (alle " + DE + "e Lehrmittel).",
          "Eine Form, die zu Ziel und Angehörigen passt, mit Angabe, ob eher formell oder informell."]
R["5"] = ["5", "<b>LZ 7:</b> … die Zuständigkeitsbereiche der gesetzlichen Vertreter (Betreuungsplanung, "
          "Finanzen, Gesundheitszustand) erklären.", "LZ 7: wortgleich", "K2 zugeordnet (d3.4.1)",
          "Tab. 4 «Aussenstehende Personen im Betreuungsprozess»; Schweizer Recht: Kindesschutz (ZGB, KESB), "
          "Erwachsenenschutz mit drei Bereichen (Personensorge, Vermögenssorge, Rechtsverkehr), vier "
          "Grundtypen der Beistandschaft (Treppe nach dem Text, S. 69 zeigt keine Abbildung); Fälle "
          "Odermatt, Kälin, Mirsad. MmB: deutsches Recht nur zur Abgrenzung. Fachtext zu den "
          "Zuständigkeitsbereichen (SLP): " + ERG + ".",
          "Careum HKB D, S. 37, 38 bis 39 (Tab. 4), 35 bis 36 (Fall Kälin), 39 (Mirsad, am Volltext). "
          "Careum HKB A, S. 63, 67, 67 bis 68, 68 bis 69, 70 (Odermatt). MmB " + DE + ": HT HEP Band 2, "
          "S. 436 (BGB § 1901), S. 438 (HeimG § 10).",
          "Klärung für den Fall: gesetzliche Vertretung, Bezugsperson, Auftrag; in welchem der drei Bereiche "
          "Hilfe von aussen entscheidet. Weiter mit W1."]
R["W1"] = ["W1 nach 5", "Weiche, kein Lernziel", "entfällt", "kein LZ",
           "Sechs Ausgänge: A Eltern (Normalfall), B Kindesschutzmassnahme (Mirsad: Antwort auf D3-26 steht "
           "nicht im Text, " + ERG + "), C volljährig mit Beistand, D Stelle mit Auftrag, E Bezugsperson, "
           "F Angehörige ohne Vertretungsauftrag (" + ERG + ").",
           "Careum HKB D, S. 38 bis 39 (Tab. 4), S. 39 (Mirsad, Volltext), S. 40 (D3-26); Careum HKB A, "
           "S. 63 (Kindesschutzmassnahmen), S. 69.",
           "Mit wem das Anliegen geklärt wird und wie weit Auskunft gegeben wird."]
R["6"] = ["6", "<b>LZ 6:</b> … Bedingungen für gelingende Zusammenarbeit zwischen Betrieb und "
          "Angehörigen/gesetzlichen Vertretern (Sprache, interkulturelle Kompetenzen, adressatengerechte "
          "Kommunikation) anhand von Beispielen erklären.", "LZ 6: wortgleich", "ohne K (Vermutung K2)",
          "Zweiter Grundsatz «adressatengerecht» mit drei Bedingungen: Sprachkompetenz, kulturelle "
          "Identitäten, Erfahrungen. Kind: interkulturelle Kompetenz, Hürden, Erstkontakt, vier Aspekte der "
          "Haltung. MmB: kultursensible Arbeit, Ethnozentrismus, kultursensible Beratung.",
          "Careum HKB D, S. 44. Kind: Kinderpflege, S. 395 bis 396, 407 bis 408. MmB: HT HEP Band 2, S. 303, "
          "304, 304 bis 305 (alle " + DE + "e Lehrmittel).",
          "Liste der Bedingungen für die Angehörigen; was am Gespräch angepasst wird."]
R["7"] = ["7", "<b>LZ 5:</b> … grundlegende Regeln der Gesprächsführung im Kontakt mit Angehörigen und "
          "weiteren Bezugspersonen nennen und diese in Rollenspielen anwenden.", "LZ 5: wortgleich",
          "ohne K (Vermutung K3)",
          "Personenzentrierte Grundhaltung (Empathie, Akzeptanz, Kongruenz); vier Ansätze (Careum); sechs "
          "Regeln für Elterngespräche; formelles Gespräch in drei Schritten; Rollenspiel (Vorlage: " + ERG
          + "). Aktives Zuhören und GFK: Verweis auf HK A4 und A5, nicht im Ordner (" + ERG + ").",
          "Careum HKB D, S. 41, S. 41 bis 42 (Aufträge D3-27 bis D3-30), S. 46 bis 47. Pädagogik und "
          "Psychologie, S. 369 bis 370 (" + DE + "es Lehrmittel). Westermann S. 393 bis 395: " + ERG
          + " (Scan zeigt S. 369 bis 370).",
          "Drei im Rollenspiel erprobte Regeln und ein nach drei Schritten vorbereitetes Gespräch."]
R["K"] = ["Klammer", "Leitfrage Kind: Mutter holt ihren vierjährigen Sohn in der Kita ab, Frage in der "
          "Garderobe (Wortlaut Planungsübersicht).", "Leitfrage MmB: Mutter eines Bewohners fragt im Gang "
          "der Wohngruppe nach dem Fernseher vom Konto.", "kein Lernziel",
          "Dieselbe Leitfrage am Anfang spontan und am Ende mit Fachbegriffen beantworten, beide Antworten "
          "nebeneinander. Prüft nur erkennen, einordnen, beschreiben.",
          "Planungsübersicht, Leitfrage Kind und MmB; Zusammenfassung, Lehrpersonen-Ebene, Abschnitt 4 "
          "«Auswerten» (didaktischer Vorschlag).",
          "Zweite Antwort neben der ersten: Was ist neu, was ist geblieben?"]

GRP = [("Schritt für Schritt, Teil 1", "Schritte 1 und 2 mit Weiche 2", ["1", "W2", "2"], "a"),
       ("Schritt für Schritt, Teil 2", "Schritte 3, 4 und 5", ["3", "4", "5"], "b"),
       ("Schritt für Schritt, Teil 3", "Weiche 1, Schritte 6 und 7, Klammer", ["W1", "6", "7", "K"], "c")]
n = 2
for title, sub, ks, key in GRP:
    p = seite(title, "Planungsübersicht · " + sub, n)
    p.el("meas", 9, 16, 279, hh(f"t{n}"), tab(HEAD, WID, [R[k] for k in ks], key), key, k=f"t{n}")
    pages.append(p)
    n += 1

# ============================ BLÄTTER 5 UND 6 · VERBINDUNGEN ============================
VH = ["Ziel A → Ziel B", "Typ", "Status", "Beleg (Quelle, Seite) oder Vermutung", "Übergabesatz"]
VW = [42, 30, 20, 112, 75]
VR = [
    ["Leitfrage → Schritt 1", "Klammer (Anfang)", B, "Planungsübersicht, Leitfrage; Zusammenfassung, Lehrpersonen-Ebene, «Vorwissen aktivieren»", "Ihre erste, spontane Antwort ohne Fachbegriffe."],
    ["Schritt 1 → W2", "Weiche", B, "Careum HKB D, S. 49 (Themen, die Ruhe und Vorbereitung brauchen; fehlende Zeit; Termin vereinbaren)", "Sie wissen, ob das Anliegen an der Tür bleibt oder einen Termin bekommt."],
    ["Schritt 1 → Schritt 2", "Kette (Hauptstrang)", V, "Zusammengehörigkeit der Abschnitte 1 und 2 belegt (Zusammenfassung, Lehrpersonen-Ebene, Textfassung Z. 71, Z. 141; Careum HKB D, S. 45); Reihenfolge laut SLP Kind S. 67, MmB S. 69. Dass Schritt 1 das Material für Schritt 2 liefert, ist Vermutung.", "Sie wissen, welche Gespräche es gibt; jetzt fragen Sie, warum Sie sie führen."],
    ["W2, Ausgang B → W1 (Blatt 5)", "Weiche, Vorverweis", V, "Careum HKB D, S. 37 und S. 38; Careum HKB A, S. 69 (Zweifel an der Urteilsfähigkeit: Beistandschaft abklären). Die Verbindung selbst ist Vermutung (Handlungslogik).", "Vor dem Termin klären Sie, mit wem Sie sprechen dürfen."],
    ["W2, Ausgang B → Schritt 7 (Blatt 8)", "Weiche, Vorverweis", V, "Careum HKB D, S. 49 (Termin), S. 46 bis 47 (Vorbereitung); die Verbindung selbst ist Vermutung (Handlungslogik).", "Ein Termin heisst: vorbereiten, führen, nachbereiten."],
    ["Schritt 2 → Schritt 3", "Kette", V, "nur Buchreihenfolge: Definition Kap. 3.3, S. 43, danach Kap. 3.3.1 Ziele, S. 44, kein verknüpfender Satz (am Volltext HKB D geprüft)", "Aus der Begründung wird ein Ziel für Ihren Fall."],
    ["Schritt 3 → Schritt 4", "Kette", B, "Careum HKB D, S. 45 («Je nach Ziel und Inhalt des Kontakts bieten sich unterschiedliche Formen an»)", "Das Ziel bestimmt die Form."],
    ["Schritt 4 → Schritt 1", "Rückbezug, Blatt 2", B, "Careum HKB D, S. 43 (je nach Form eher formelle oder informelle Gespräche); S. 45 (Tab. 7 führt Tür- und Angel- und Entwicklungs- oder Standortgespräch wieder auf; Auftrag D3-31)", "Sie ordnen jede Form dem formellen oder informellen Gespräch zu."],
    ["Schritt 4 → Schritt 5", "Kette", V, "Handlungslogik: erst die Formen, dann wer als Gegenüber was entscheiden darf", "Sie haben eine Form gewählt; jetzt klären Sie, wer das Gegenüber ist."],
]
VR2 = [
    ["Schritt 5 → Schritt 2", "Rückbezug, Blatt 3", B, "Careum HKB D, S. 40 (Angehörige wollen bei wichtigen Fragen mitentscheiden) und S. 37 (wer bei welchen Themen Entscheidungsbefugnis hat)", "Der Wunsch mitzuentscheiden trifft auf die Frage, wer rechtlich entscheiden darf."],
    ["Schritt 5 → W1", "Weiche", B, "Careum HKB D, S. 38, S. 38 bis 39 (Tab. 4), S. 39 (Mirsad, Auftrag D3-26 auf S. 40); Careum HKB A, S. 63 (Art. 307 ff. ZGB), S. 69", "Sie wissen, mit wem Sie das Anliegen klären."],
    ["W1 → Schritt 6", "Kette", V, "Handlungslogik: erst das Gegenüber, dann die Bedingungen des Gesprächs mit ihm", "Sie wissen, mit wem Sie sprechen; jetzt fragen Sie, was dieses Gegenüber braucht."],
    ["Schritt 6 → Schritt 2", "Rückbezug, Blatt 3", B, "Careum HKB D, S. 44 (Grundsatz «adressatengerecht» nennt die drei Bedingungen)", "Aus dem Grundsatz wird eine Liste von Bedingungen für Ihre Angehörigen."],
    ["Schritt 6 → Schritt 7", "Kette", B, "Careum HKB D, S. 41 (Regeln «je nach Situation, Gesprächsanlass und beteiligten Personen passend anwenden»); Zusammenfassung, Lehrpersonen-Ebene Kind, Abschnitt 4 (Textfassung Z. 961, Z. 969)", "Die Bedingungen bestimmen, wie Sie die Regeln im Rollenspiel anwenden."],
    ["Schritt 7 → Schritt 1", "Rückbezug, Blatt 2", B, "Careum HKB D, S. 43, S. 45 bis 46, S. 46, S. 46 bis 47 (drei Schritte)", "Das formelle Gespräch aus Schritt 1 führen Sie in drei Schritten."],
    ["Schritt 7 → Leitfrage", "Klammer (Schluss)", B, "Planungsübersicht (Leitfrage erneut in Abschnitt 4); Zusammenfassung, Lehrpersonen-Ebene, «Auswerten»", "Ihre zweite Antwort, mit Fachbegriffen, neben der ersten."],
    ["Rahmen → alle Schritte", "Rahmenband", B, "Careum HKB D, S. 34, S. 37, S. 48", "Die betreute Person bleibt im Mittelpunkt, in jedem Schritt."],
]
for i, (rows, sub) in enumerate(((VR, "Teil 1 · Leitfrage bis Schritt 5"), (VR2, "Teil 2 · Schritt 5 bis Rahmen"))):
    p = seite("Verbindungen" + (" (Teil 1)" if i == 0 else " (Teil 2)"),
              "Planungsübersicht · " + sub + " · belegt oder Vermutung", n)
    p.el("meas", 9, 16, 279, hh(f"t{n}"), tab(VH, VW, rows, "grau"), "grau", k=f"t{n}")
    if i == 1:
        p.el("note", 9, 16 + (hh(f"t{n}") or 120) + 5, 279, hh("n-v"),
             '<div class="nh">Hauptstrang in Zahlen</div>Von sieben Übergängen im Hauptstrang sind drei belegt '
             "(3 → 4, 5 → W1, 6 → 7) und vier Vermutung (1 → 2, 2 → 3, 4 → 5, W1 → 6). Dazu vier "
             "belegte Rückbezüge und zwei Weichen. Quellenangaben wie «Z. 71» verweisen auf die Textfassung "
             "der Zusammenfassung.", "grau", k="n-v")
    pages.append(p)
    n += 1

# ============================ BLATT 7 · WEICHEN ============================
WH = ["Weiche", "Ausgang", "Bedingung und Konsequenz", "Beleg"]
WW = [14, 40, 140, 85]
WR = [
    ["W2", "<b>A</b> Tür genügt", "Alltäglicher Austausch, kurze Information: Sie klären das Anliegen jetzt kurz (je nach Thema und Situation, etwa Zeit, andere anwesende Eltern, Zahl der Betreuungspersonen). Der Hauptstrang läuft unabhängig davon als Kettenpfeil 1 → 2 weiter.", "Careum HKB D, S. 48"],
    ["W2", "<b>B</b> Termin", "Thema braucht Ruhe und Vorbereitung, besonders instabile Situation oder fehlende Zeit: Termin vereinbaren; Gespräch nach drei Schritten (Blatt 8). Hinweis: vorher mit W1 klären, mit wem Sie sprechen (Blatt 5). Beide Vorverweise sind " + V + " (Handlungslogik).", "Careum HKB D, S. 49 (Termin); S. 46 bis 47"],
    ["W2", "<b>C</b> Schwierigkeiten", "Uneinigkeiten zwischen Fachperson und Angehörigen «sollten nicht vor den betreuten Personen besprochen werden», Schwierigkeiten mit betreuten Personen «gehören nicht zwischen Tür und Angel» (Persönlichkeitsschutz). Wo das Gespräch stattdessen stattfindet, sagt S. 49 nicht; «Termin» ist " + V + ". Grenze zu S. 48 (kurz berichten) nicht festgelegt.", "Careum HKB D, S. 48 bis 49"],
    ["W1", "<b>A</b> Minderjähriges Kind, Normalfall", "Die Eltern sind die gesetzliche Vertretung; das Anliegen klären Sie mit ihnen.", "Careum HKB D, S. 38 (Zusammenfassung Z. 623)"],
    ["W1", "<b>B</b> Minderjähriges Kind mit Kindesschutzmassnahme", "Erziehungsbeistandschaft (bestimmte Aufgaben, zum Beispiel Besuchsrecht), Beistandschaft (teilweise elterliche Sorge, zum Beispiel Vermögen oder Aufenthaltsort), Vormundschaft (ganzes Sorgerecht): Anliegen im betroffenen Bereich mit Beistand, Beiständin oder Vormund klären (ein ausdrücklicher Satz «klären Sie mit dem Beistand» fehlt im Fachtext). Beispiel Mirsad: Kesb hat eine Beistandschaft eingerichtet, die Mutter will das fünfjährige Kind mitnehmen; Antwort auf D3-26 steht nicht im Text: " + ERG + ".", "Careum HKB D, S. 38 bis 39 (Tab. 4), S. 39 (Volltext), S. 40; Careum HKB A, S. 63"],
    ["W1", "<b>C</b> Volljährig, nicht voll handlungs- und urteilsfähig", "Beistand oder Beiständin übernimmt die gesetzliche Vertretung ganz oder teilweise (je nach Grundtyp); bei Zweifeln an der Urteilsfähigkeit abklären, ob eine Beistandschaft besteht, und die Einwilligung des Beistands einholen.", "Careum HKB D, S. 38; Careum HKB A, S. 69"],
    ["W1", "<b>D</b> Stelle oder Fachperson mit Auftrag", "Zum Beispiel Logopädin, Lehrperson, Therapeutin: nur Informationen und Mitsprache zum Auftragsthema.", "Careum HKB D, S. 38 bis 39 (Tab. 4), S. 39"],
    ["W1", "<b>E</b> Bezugsperson ohne Auftrag", "Bezugsperson im sozialen Umfeld: kein Informations- und kein Entscheidungsrecht.", "Careum HKB D, S. 38"],
    ["W1", "<b>F</b> Angehörige ohne Vertretungsauftrag", "Zum Beispiel Eltern eines erwachsenen Menschen mit Beistand: Was sie erfahren dürfen, nennt der Fachtext nicht: " + ERG + ". Fall Kälin: Eltern bleiben Angehörige, sind im vermögensrechtlichen Bereich nicht mehr rechtlich zuständig.", "Lehrpersonen-Ebene Kind und MmB, Abschnitt 3; Careum HKB D, S. 35 bis 36"],
]
p = seite("Die Weichen", "Planungsübersicht · Weiche 2 (an Schritt 1) und Weiche 1 (nach Schritt 5) mit allen Ausgängen", n)
p.el("meas", 9, 16, 279, hh(f"t{n}"), tab(WH, WW, WR, "grau"), "grau", k=f"t{n}")
pages.append(p)
n += 1

# ============================ BLATT 8 · LEKTIONEN, LEISTUNGSZIELE ============================
p = seite("Lektionen, Leistungsziele, Rückbezüge",
          "Planungsübersicht · Kind 8 und MmB 8 Lektionen · Zuordnung Abschnitt, Schritt, Lektionen", n)
LH = ["Abschnitt der Zusammenfassung", "Plan-Schritte", "Lektionen Kind", "Lektionen MmB"]
LW = [96, 60, 60, 63]
LR = [["1 Formelle und informelle Gespräche", "Schritt 1 (mit W2)", "2", "2"],
      ["2 Warum Angehörige einbezogen werden: Grundlagen, Ziele, Formen", "Schritte 2, 3, 4", "2", "2"],
      ["3 Zuständigkeiten von Angehörigen, gesetzlichen Vertretungen und weiteren Bezugspersonen", "Schritt 5 (mit W1)", "2", "2"],
      ["4 Bedingungen für gelingende Zusammenarbeit", "Schritte 6, 7 (Rollenspiel), Klammer", "2", "2"],
      ["Summe", "", "8", "8"]]
p.el("meas", 9, 16, 279, hh("l1"), tab(LH, LW, LR, "grau"), "grau", k="l1")
y2 = 16 + (hh("l1") or 50) + 4
p.el("note", 9, y2, 137, hh("l2"),
     '<div class="nh">Lektionen, nur ein Vorschlag</div>Der Vorschlag der Zusammenfassung (je zwei Lektionen pro '
     "Abschnitt) ist nicht verbindlich. Abschnitt 2 trägt drei Lernziele in zwei Lektionen, Abschnitt 4 trägt "
     "das Rollenspiel; braucht es mehr Zeit, wird Abschnitt 1 um eine Lektion verkürzt (Planungsübersicht). "
     "Auf den Lernendenblättern steht keine Zeitangabe. Das Zeitraster liegt am Stundenplan der Klasse, nicht "
     "im Plan.", "grau", k="l2")
p.el("note", 151, y2, 137, hh("l2"),
     '<div class="nh">Leistungsziele BFS (Kind und MmB gleich)</div>'
     "<b>d3.1.1</b> K2 «… erklärt den Unterschied zwischen informellen und formellen Gesprächen.» "
     "<b>d3.4.1</b> K2 «… erläutert die Zuständigkeiten von Angehörigen, gesetzlichen Vertretungen und weiteren "
     "Bezugspersonen anhand von Beispielen.» Betriebsziele (nicht BFS, nur zur Kenntnis): d3.1 K3 und d3.4 K3. "
     "Im SLP stehen alle sieben Lernziele in einer Zeile unter beiden Leistungszielen; K2 ist nur zugeordnet.",
     "grau", k="l3")
y3 = y2 + (max(hh("l2") or 0, hh("l3") or 0) or 44) + 4
p.el("note", 9, y3, 279, hh("l4"),
     '<div class="nh">Rückbezüge, Abzweige, Klammer</div>'
     "<b>Rückbezug 1:</b> Schritt 4 sortiert das Material von Schritt 1 (Careum HKB D, S. 43, 45); Blatt 4 zeigt «Zurück zu Schritt 1 auf Blatt 2». "
     "<b>Rückbezug 2:</b> Schritt 5 antwortet auf den Wunsch mitzuentscheiden aus Schritt 2 (S. 40, 37); Blatt 5, «Zurück zu Schritt 2 auf Blatt 3». "
     "<b>Rückbezug 3:</b> Schritt 6 macht aus dem zweiten Grundsatz eine Liste von Bedingungen (S. 44); Blatt 7, «Zurück zu Schritt 2 auf Blatt 3». "
     "<b>Rückbezug 4:</b> Schritt 7 führt das formelle Gespräch aus Schritt 1 nach drei Schritten (S. 43, 45 bis 47); Blatt 8, «Zurück zu Schritt 1 auf Blatt 2». "
     "<b>Abzweig:</b> keiner; kein Lernziel beschreibt, was geschieht, wenn nicht gehandelt wird. Die Folge schlechter Zusammenarbeit (Abbruch der Betreuung "
     "wird wahrscheinlich, S. 37, Studie nur über Fussnote 5 nachgewiesen) steht als Begründung in Schritt 2. Verhalten bei Verdacht auf Kindeswohlgefährdung: nicht im Fachtext (" + ERG + "). "
     "<b>Klammer:</b> die Leitfrage, kein Lernziel und kein K4; Rahmenkasten am Schluss auf Blatt 9. "
     "<b>Anschlüsse nach aussen:</b> LS 2.05 und LS 1.06, " + V + ".", "grau", k="l4")
pages.append(p)
n += 1

# ============================ BLATT 9 · UMSTELLUNGEN, K-STUFEN ============================
p = seite("Umstellungen und K-Stufen-Prüfung",
          "Planungsübersicht · Ausgangsreihenfolge SLP, Lernziele 1 bis 7 · keine K-Stufe erfunden, K6 nie", n)
p.el("note", 9, 16, 279, hh("u1"),
     '<div class="nh">Drei Umstellungen gegenüber der Ausgangsreihenfolge</div>'
     "<b>1. Lernziel 7 (Zuständigkeitsbereiche) von Position 7 auf Position 5.</b> Das Ausbildungsprogramm BFS und die Zusammenfassung "
     "nennen die Zuständigkeitsbereiche als dritten Abschnitt; die Leitfrage fragt «wer ist gesetzlich zuständig» vor «was braucht es, damit es gelingt»; "
     "die Fachperson muss zuerst erkennen, wer welche Informationen bekommen darf (Careum HKB D, S. 37, 38), bevor sie das Gespräch führt.<br>"
     "<b>2. Lernziel 6 (Bedingungen) vor Lernziel 5 (Regeln anwenden im Rollenspiel).</b> Careum HKB D, S. 41 verlangt, die Regeln «je nach Situation, Gesprächsanlass "
     "und beteiligten Personen passend» anzuwenden; die Lehrpersonen-Ebene Abschnitt 4 (Kind) geht ebenso vor. Das einzige Ziel mit «anwenden» (Vermutung K3) gehört ans Ende.<br>"
     "<b>3. Reihenfolge des Lehrmittels (Careum HKB D) verlassen.</b> Das Lehrmittel führt Zuständigkeiten (S. 37 bis 39), Kooperation (S. 40), Gesprächsführung (S. 41 bis 42), "
     "Gesprächsarten (S. 43), dann Grundlagen, Ziele, Grundsätze, Formen (S. 43 bis 49). Der Plan beginnt mit der Gesprächsart, weil die Einstiegsszene ein Gespräch ist und Schritt 4 darauf "
     "zurückgreift (Handlungslogik gegen Sachlogik des Buchs). Die Grundsätze (Schritt 2) stehen vor den Zielen (Schritt 3), weil Schritt 6 an einem Grundsatz anknüpft; "
     "das Lehrmittel nennt dafür keinen Grund, der Grund ist " + V + ".<br>"
     "Nicht umgestellt: Lernziele 1, 2, 3, 4.", "grau", k="u1")
KH = ["Schritt", "Operator-Lesart (Vermutung)", "K-Stufe", "Befund"]
KW = [34, 62, 40, 143]
KR = [["1 (LZ 1)", "unterscheiden, kennen", "K2 zugeordnet", "K1 und K2 vorne: in Ordnung."],
      ["2 (LZ 2)", "benennen", "ohne; Vermutung K1 bis K2", "in Ordnung."],
      ["3 (LZ 3)", "benennen, erarbeiten", "ohne; Vermutung K2 bis K3", "K3 auf K2-Grundlage (Schritte 1 und 2): kein Warnsignal."],
      ["4 (LZ 4)", "nennen, beschreiben", "ohne; Vermutung K1 bis K2", "<b>Warnsignal: K1 nach K3</b>, nur unter der Vermutung, dass «erarbeiten» K3 meint. Nicht umgestellt: Careum HKB D, S. 45 stellt das Ziel vor die Form; Schritt 4 trägt den Rückbezug auf Schritt 1 (K2) und wirkt als Ordnen."],
      ["5 (LZ 7)", "erklären", "K2 zugeordnet", "K2 in der Mitte: kein Warnsignal (nur K4 in der Mitte wäre eines)."],
      ["6 (LZ 6)", "erklären", "ohne; Vermutung K2", "in Ordnung."],
      ["7 (LZ 5)", "nennen, anwenden im Rollenspiel", "ohne; Vermutung K3", "K3 ganz hinten mit K2-Grundlagen davor: in Ordnung. <b>Auffälligkeit:</b> Die Planungsübersicht nennt als höchste K-Stufe K2, d3.1.1 und d3.4.1 sind K2, das Betriebsziel d3.1 ist K3. Das Rollenspiel ist Übung; die Auswerten-Aufgabe verlangt nur erkennen, einordnen, beschreiben. Auf dem Lernendenblatt keine K-Angabe."],
      ["Klammer", "entfällt", "kein Lernziel", "am Schluss, nicht in der Reihe: in Ordnung. Es gibt kein K4-Ziel."]]
p.el("meas", 9, 16 + (hh("u1") or 80) + 4, 279, hh(f"t{n}"), tab(KH, KW, KR, "grau"), "grau", k=f"t{n}")
pages.append(p)
n += 1

# ============================ BLÄTTER 10 UND 11 · WIDERSPRÜCHE ============================
XH = ["Thema", "Befund (Quelle, Seite)", "Umgang auf dem Blatt"]
XW = [38, 164, 77]
XR = [
    ["Vier Namen für dieselbe Sache?", "Lernziel: «Bildungs- und Betreuungspartnerschaften»; Careum HKB D, S. 40 und S. 43: «Erziehungs- und Betreuungspartnerschaft»; Kinderpflege, S. 392 bis 393 (" + DE + "): «Bildungs- und Erziehungspartnerschaft»; MmB: «Angehörigenarbeit» (HT HEP Band 2, S. 434, " + DE + "). <b>Kind:</b> dieselbe Sache (Zusammenfassung Z. 451, Z. 535); der Lernzielname ist ein dritter Name. <b>MmB:</b> offen (Z. 601). Careum S. 40: «Eltern- oder Angehörigenarbeit» gilt als früherer, einseitiger Begriff (selbst gefunden).", "Blatt 3 nennt Careum als Leitbegriff; Kind zeigt den Namen der Kinderpflege als «auch genannt»; MmB: «ob dasselbe gemeint ist, sagt der Fachtext nicht», keine Gleichsetzung."],
    ["Zählungen", "Ziele: Careum zehn (S. 44), Kinderpflege sieben (S. 396), HT HEP fünf (S. 434). Haltung: Careum drei Aspekte (S. 41), Kinderpflege vier (S. 395). Gesprächsanlässe: EuE sieben (S. 592), Kinderpflege fünf (S. 52), HT HEP sieben Formen (S. 436), Careum Tab. 7 dreizehn Formen (S. 45). Zweimal «sieben» mit verschiedenem Inhalt. Kinderpflege, EuE Band 1, HT HEP sind " + DE + "e Lehrmittel; ob die Zählungen für Schweizer Betriebe gelten, sagt der Fachtext nicht (Z. 269, Z. 973).", "Immer «nach Careum» oder «nach Kinderpflege (deutsches Lehrmittel)» setzen, keine Zahl ohne Quelle."],
    ["Regeln der Gesprächsführung, zwei Listen", "Careum HKB D, S. 41: vier Ansätze (Ich-Botschaften, aktives Zuhören, W-Fragen, GFK). Pädagogik und Psychologie, S. 369 bis 370 (" + DE + "): sechs Regeln; zwei (Ich-Botschaften, W-Fragen) überschneiden sich. Welche Liste «die grundlegenden Regeln» meint, sagt das Material nicht.", "Beide zeigen, Überschneidung markieren (Blatt 8)."],
    ["Grosseltern", "Careum HKB D, S. 38 zählt Grosseltern zu den Angehörigen, Tab. 4 (S. 38 bis 39) führt sie unter weiteren Bezugspersonen. Wann was gilt, steht nicht da. Für Kind relevant.", "Als Frage an die Lernenden stehen lassen (Blatt 5)."],
    ["Tür- und Angel-Gespräch", "Careum HKB D, S. 48: meist der wichtigste kontinuierliche Austausch. EuE Band 1, S. 594 (" + DE + "): Nachteile (Missverständnisse, untergehende Informationen). Beides gilt nebeneinander.", "Beide zeigen, W2 vermittelt."],
    ["Careum S. 48 gegen S. 49", "S. 48 rät, im Tür- und Angel-Gespräch auch kurz über Streit mit anderen betreuten Personen oder kleine Unfälle zu berichten; S. 49: Schwierigkeiten mit betreuten Personen gehören nicht zwischen Tür und Angel. Die Grenze ist nicht gezogen (selbst gefunden, am Volltext).", "W2, Ausgang C, mit Hinweis «Grenze nicht festgelegt»."],
]
XR2 = [
    ["Kind und MmB: Recht", "Kind steht im Kinderbereich (Eltern, Tab. 4), MmB im Erwachsenenbereich (Beistandschaft). HT HEP Band 2 bildet für MmB aber deutsches Recht ab (BGB § 1901 Betreuung, HeimG § 10 Heimbeirat), nicht die Schweizer Beistandschaft nach ZGB.", "Beides auf dem Blatt als «deutsch» kennzeichnen, die Schweizer Regelung steht oben (Blatt 6)."],
    ["Lernziel gegen Quelle", "Der Dreiertitel «Betreuungsplanung, Finanzen, Gesundheitszustand» steht in keiner Quelle; belegt sind Personensorge, Vermögenssorge, Rechtsverkehr (Careum HKB A, S. 67) und der Fall Odermatt («rechtlichen, finanziellen und gesundheitlichen Angelegenheiten», S. 70). «Betreuungsplanung» kommt nur im deutschen Recht vor (BGB § 1901 Abs. 4, HT HEP Band 2, S. 436).", "Schritt 5 nennt die Schweizer Bereiche und weist den Dreiertitel als SLP-Wortlaut aus; die Zuordnung Finanzen zu Vermögenssorge und Gesundheitszustand zu Personensorge ist " + V + "."],
    ["Kind und MmB, Wortlaut", "Lernziel 2: MmB nennt zusätzlich «Bedeutung und». Alle anderen Lernziele wortgleich, Nummern gleich.", "Blatt 3: «(MmB: Bedeutung und)» im Lernzielfeld."],
    ["Planung gegen Lernziel", "Die Planungsübersicht nennt als höchste K-Stufe K2; Lernziel 5 verlangt «anwenden … in Rollenspielen», Lernziel 3 «erarbeiten».", "siehe K-Stufen-Prüfung; auf den Blättern keine K-Angabe."],
    ["Abbildung «vier Grundtypen»", "Die Zusammenfassung nennt eine Abbildung auf Careum HKB A, S. 69. Am Seitenbild steht nur Text (Begleit-, Vertretungs-, umfassende und Mitwirkungsbeistandschaft; Kombination Art. 397). Die Stellung der Mitwirkungsbeistandschaft in der Treppe ist nicht belegt (Text: «altrechtliche Beiratschaft»).", "Blatt 6: «nach dem Text von S. 69, die Seite zeigt keine Abbildung»; Mitwirkung daneben, Stellung als nicht belegt ausgewiesen."],
    ["Falsche LS-Nummer", "Das BFS-Deckblatt von Careum HKB D, S. 34 bis 49 nennt «LS 2.12»; Inhalt und Dateiname gehören zu LS 2.13.", "Kein Einfluss auf die Blätter."],
]
for i, rows in enumerate((XR, XR2)):
    p = seite("Widersprüche im Material" + (" (Teil 1)" if i == 0 else " (Teil 2)"),
              "Planungsübersicht · benannt, nicht geglättet · Umgang auf den Lernendenblättern", n)
    p.el("meas", 9, 16, 279, hh(f"t{n}"), tab(XH, XW, rows, "grau"), "grau", k=f"t{n}")
    pages.append(p)
    n += 1

# ============================ BLATT 12 · LÜCKEN ============================
GH = ["Nr", "Lücke", "Umgang (Lernendenset, Planungsset)"]
GW = [9, 183, 87]
GR = [
    ["1", "<b>Westermann S. 393 bis 395 fehlt.</b> Der Scan zeigt S. 369 bis 370 (Pädagogik und Psychologie, Kap. 16.7.3, " + DE + "es Lehrmittel; laut Zusammenfassung Z. 973 gilt das auch für Kinderpflege); Verlag und Jahr nicht belegt.", "Blatt 8 nennt «Pädagogik und Psychologie, S. 369 bis 370». Planungsset: «Westermann S. 393 bis 395: " + ERG + "»."],
    ["2", "<b>«ChatGPT-Fachtext» zu den Zuständigkeitsbereichen fehlt.</b> Nicht durch einen KI-Text ersetzt; das Thema ist mit Careum HKB A belegt.", "Blatt 5 und 6 nennen nur Careum-Quellen. Planungsset: «Fachtext Zuständigkeitsbereiche (SLP): " + ERG + "»."],
    ["3", "<b>Rollenspielvorlage fehlt.</b> Vorhanden: Regeln, Dialogbeispiel mit Auftrag D3-29 (Careum HKB D, S. 42), Du- und Ich-Botschaft (Pädagogik und Psychologie, S. 369 bis 370).", "Blatt 8: Kasten «Ihr Rollenspiel» mit «Vorlage für Ihr Rollenspiel: " + ERG + "»."],
    ["4", "<b>Deutsches Recht ohne Schweizer Pendant im Ordner:</b> SGB VIII § 22a, § 9, § 22 Abs. 3 Satz 2 (Kinderpflege, S. 393 bis 394); § 36 KJHG Hilfeplangespräch (EuE Band 1, S. 595; Kinderpflege, S. 52); BGB § 1901 und HeimG § 10 (HT HEP Band 2, S. 436, 438); Rechtsanspruch auf einen Betreuungsplatz seit 1.8.2013 (Kinderpflege, S. 26 bis 27). Auch Regeln, Zählungen und Haltungsaspekte dieser Lehrmittel haben kein Schweizer Gegenstück. Schweizer Grundlage nur Careum HKB A (Beistandschaft), nicht Betreuung nach BGB, Heimbeirat, Hilfeplangespräch.", "Jede Stelle trägt die Marke «deutsch» und erscheint nie als Schweizer Stand; Schweizer Pendant: " + ERG + "."],
    ["5", "<b>Kinderpflege S. 26 bis 27</b> ist im SLP genannt, deckt aber keines der vier Themen (Angebotsformen, Einrichtungstypen).", "Nicht verwendet; im Planungsset «ohne Deckung»."],
    ["6", "<b>K-Stufen:</b> fünf von sieben Lernzielen ohne gedruckte K-Stufe; K2 bei LZ 1 und 7 nur zugeordnet.", "Planungsset: «zugeordnet» oder «ohne»; Lernendenset ohne K-Angabe."],
    ["7", "<b>Praxissituationen A bis C</b> (Careum HKB D, S. 35 bis 36) und Beispiel Mirsad (S. 39, D3-26) stehen in der Zusammenfassung nicht, nur am Volltext.", "Nutzbar für Schritte 1, 3, 5; Zusammenfassung nachführen: " + ERG + "."],
    ["8", "<b>Aktives Zuhören und GFK:</b> Careum HKB D, S. 41 nennt sie nur und verweist auf HK A4 und A5; diese liegen nicht im Ordner dieser LS.", "Blatt 8: «Ihre Unterlagen zu HK A4 und A5»; Planungsset: " + ERG + "."],
    ["9", "<b>Schweigepflicht, Datenschutz, Berufskodex:</b> Careum HKB D, S. 49 verweist auf HK A1; der Berufskodex steht im Fachtext nicht. Das Rahmenband nennt die Privatsphäre (S. 34) ohne rechtliche Grundlage.", "Planungsset: " + ERG + "."],
    ["10", "<b>Studie hinter der Begründung</b> (Careum HKB D, S. 37): nur über Fussnote 5, Autor und Jahr nicht belegt.", "Blatt 3: «laut Lehrmittel», ohne Autor."],
    ["11", "<b>«soweit möglich» im Fall Odermatt</b> (Careum HKB A, S. 70): Wer entscheidet, was möglich ist, steht nicht im Fachtext.", "Hinweis im Kasten auf Blatt 6."],
]
GR2 = [
    ["12", "<b>Was Angehörige ohne Vertretungsauftrag erfahren dürfen</b> (W1, Ausgang F): steht nicht im Fachtext.", "Blatt 5: «" + ERG + "»."],
    ["13", "<b>Verhalten bei Verdacht auf Gefährdung</b> steht nicht im Fachtext. Careum HKB A, S. 69 und S. 70 tragen Tab. 13 und 14 (Art. 443, 448, 453 ZGB: Melderechte und -pflichten, Mitwirkung, Zusammenarbeit); die Zusammenfassung wertet sie nicht aus, der Volltext ist LS 2.05 zugeordnet.", "Offen, ob es zu LS 2.13 gehört (Frage 6)."],
    ["14", "<b>Abbildung «vier Grundtypen»</b> auf S. 69 am Seitenbild nicht vorhanden (siehe Widersprüche).", "Blatt 6: «nach dem Text»."],
    ["15", "<b>Lektionenverteilung</b> ist nur ein Vorschlag; Abschnitt 2 trägt drei Lernziele, Abschnitt 4 das Rollenspiel.", "Keine Zeitangabe auf den Blättern."],
    ["16", "<b>Antwort auf Auftrag D3-26</b> (Careum HKB D, S. 40; Beispiel Mirsad, S. 39) steht nicht im Text; auch nicht, welche Aufgaben die Beistandschaft im Fall hat.", "Nicht gefüllt; W1, Ausgang B zeigt den Fall als offene Frage: " + ERG + "."],
]
OF = ("<b>1. Form:</b> Kette (gewählt) oder Fächer? <b>2. Westermann S. 393 bis 395:</b> nachliefern, oder gilt der Scan S. 369 bis 370 als Quelle? "
      "<b>3. Rollenspielvorlage:</b> erstellen, oder später aus Careum HKB D, S. 42 (D3-29) und Pädagogik und Psychologie, S. 369 bis 370 ableiten? "
      "<b>4. «ChatGPT-Fachtext»:</b> bleibt er weg (Careum HKB A trägt Schritt 5), oder liefern Sie ihn? "
      "<b>5. Deutsches Recht und deutsche Lehrmittel:</b> als «deutsch» gekennzeichnet stehen lassen oder streichen? "
      "<b>6. Meldepflichten (Art. 443, 448, 453 ZGB):</b> in LS 2.13 oder nur in LS 2.05? "
      "<b>7. Lektionenverteilung:</b> bleibt «je zwei pro Abschnitt»?")
for i, rows in enumerate((GR, GR2)):
    p = seite("Lücken, ergänzen" + (" (Teil 1)" if i == 0 else " (Teil 2)"),
              "Planungsübersicht · nichts aus Modellwissen gefüllt · die Spalte rechts sagt, was auf den Blättern steht", n)
    p.el("meas", 9, 16, 279, hh(f"t{n}"), tab(GH, GW, rows, "grau"), "grau", k=f"t{n}")
    if i == 1:
        p.el("note", 9, 16 + (hh(f"t{n}") or 60) + 5, 279, hh("n-of"),
             '<div class="nh">Offene Fragen an David</div>' + OF, "grau", k="n-of")
    pages.append(p)
    n += 1

assert len(pages) == T, (len(pages), T)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_planung.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
