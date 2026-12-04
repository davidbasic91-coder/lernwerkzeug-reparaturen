# -*- coding: utf-8 -*-
"""LS 2.13 · Lernendenset (neun Blaetter). Hoehen kommen aus hoehen_lernende.json (messen_neu.py)."""
import json, os
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 9
pages = []
HJ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hoehen_lernende.json")
HH = json.load(open(HJ)) if os.path.exists(HJ) else {}


def hh(*ks, default=None):
    v = max([HH.get(k, 0) for k in ks] + [0])
    return v or default


def C(key):
    return PAL[key][0]


def DW(w):
    return round(w - 5.6, 1)


Page.BAND = ("<b>Rahmen um alles: Die betreute Person bleibt im Mittelpunkt.</b> "
             "Sie schützen ihre Privatsphäre bei jeder Weitergabe von Informationen und beziehen "
             "sie so weit wie möglich ein.")
Page.FOOT_L = ("LS 2.13 · Mit Angehörigen und weiteren Bezugspersonen zusammenarbeiten · HK d3 "
               "· Kind und MmB")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
.lz { font-size:8.6pt; line-height:1.25; color:var(--dk); background:var(--bg);
      border-radius:1mm; padding:1mm 1.6mm; }
.src { font-size:7.6pt; line-height:1.2; color:#666; }
.erg { font-weight:700; color:#A8402F; }
"""

Page.REG = {}


def lz(nr, text):
    return f"<p class='lz'><b>Lernziel {nr}.</b> {text}</p>"


def src(t):
    return f"<p class='src'>Quelle: {t}</p>"


ERG = "<span class='erg'>ergänzen</span>"


# ======================= BLATT 1 · ÜBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.13 · sieben Schritte, zwei Weichen · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, nr, titel, sub, blatt, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    kopf = f"SCHRITT {nr}" if nr else "KLAMMER"
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{kopf}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.4pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:7pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


p.el("rowlab", 9, 26, 279, 5,
     "Sieben Schritte · vom Gespräch bis zum Rollenspiel")
X = [9, 48, 87, 126, 165, 204, 243]
R1 = [(1, "Was für ein Gespräch?", "formell oder informell, Tür oder Termin", 2, "a", "sprechen"),
      (2, "Warum Angehörige?", "drei Blickwinkel, vier Grundsätze", 3, "b", "herz"),
      (3, "Was soll es erreichen?", "zehn Ziele, Praxisbeispiele", 3, "b", "ziel"),
      (4, "Welche Form passt?", "Information und Austausch, Begegnung", 4, "b", "raster"),
      (5, "Wer ist zuständig?", "gesetzliche Vertretung, Auftrag, Bezugsperson", "5 und 6", "d", "schild"),
      (6, "Was braucht es?", "Sprache, Kultur, Erfahrungen", 7, "c", "globus"),
      (7, "Das Gespräch führen", "Regeln, drei Schritte, Rollenspiel", 8, "c", "mediation")]
for x, (nr, t, s, bl, k, ic) in zip(X, R1):
    kach(x, 31, 35.5, 30, nr, t, s, bl, k, ic)
for x in X[:-1]:
    p.line([(x + 35.9, 46), (x + 37.6, 46)])

p.el("wbar", 9, 66, 133, 22,
     "<b>Weiche 2 · Blatt 2 · an Schritt 1</b><br>Reicht die Tür, oder braucht es einen Termin? "
     "Tür: Sie klären das Anliegen kurz. Termin: Gespräch nach drei Schritten (Blatt 8), vorher "
     "mit Weiche 1 klären, mit wem Sie sprechen (Blatt 5).")
p.el("wbar", 146, 66, 133, 22,
     "<b>Weiche 1 · Blatt 5 · nach Schritt 5</b><br>Mit wem dürfen Sie das Anliegen klären? "
     "Eltern, Beistand, Beiständin oder Vormund, eine Stelle mit Auftrag oder eine Bezugsperson "
     "ohne Informations- und Entscheidungsrecht.")

p.el("rowlab", 9, 93, 279, 5, "Die Klammer um alles · zu Beginn und am Schluss dieselbe Frage")
kach(9, 98, 35.5, 30, 0, "Die Leitfrage", "am Anfang spontan, am Schluss mit Fachbegriffen", 9, "f", "frage")

p.raw(50, 98, 229, 70, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1.2mm;">So lesen Sie diese neun Blätter</div>
  <div style="font-size:9.6pt;line-height:1.36;">
  Blatt 1 ist die Karte, die Blätter 2 bis 9 sind der Weg. Farbige Kästen sind Schritte, schwarz
  umrandete Kästen sind <b>Weichen</b>: Dort entscheiden Sie, wie es weitergeht. Gestrichelte
  Kästen sind Hinweise und Verweise auf ein anderes Blatt, ein grauer gestrichelter Pfeil
  führt zu einem früheren Schritt zurück. Über allen Blättern läuft das sandfarbene Band: Die
  betreute Person bleibt im Mittelpunkt.<br>
  <b>Die Farben:</b> blau Gespräch erkennen, petrol begründen und gestalten, orange Zuständigkeit
  von aussen, grün selbst handeln, violett die Leitfrage zum Schluss.<br>
  <b>Zusammenarbeiten heisst:</b> die eigene Arbeit an gemeinsamen Zielen orientieren und mit
  allen Beteiligten in einem kontinuierlichen und definierten Austausch bleiben. Alle müssen dazu
  nicht gleicher Meinung sein.<br>
  <b>Bevor Sie anfangen:</b> Schreiben Sie auf, wie Sie die Leitfrage von Blatt 9 jetzt spontan
  beantworten würden, ohne Fachbegriffe. Am Schluss beantworten Sie sie noch einmal und legen
  beide Antworten nebeneinander.<br>
  <b>Kind und MmB:</b> Die Schritte sind für beide Fachrichtungen gleich. Wo sich etwas
  unterscheidet, steht «Kind:» oder «MmB:». Lehrmittel aus Deutschland sind als «deutsch»
  gekennzeichnet; sie gelten nicht ohne Weiteres für die Schweiz.</div>
</div>""", extra="", key="grau")

VIER = [("Was für ein Gespräch ist das?", "Geplant oder spontan, verbindlich und protokolliert oder unverbindlich?"),
        ("Reicht die Tür?", "Oder braucht das Thema Ruhe, Vorbereitung und einen Termin?"),
        ("Wer ist zuständig?", "Gesetzliche Vertretung (bei Kindern im Normalfall die Eltern, sonst Beistand oder Vormund), Stelle mit Auftrag oder nur Bezugsperson?"),
        ("Wie sagen Sie es?", "Mit Beobachtung, Ich-Botschaft und Nachfragen, passend zu Sprache und Hintergrund der Angehörigen?")]
cards = ""
for n, (t, s) in enumerate(VIER, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.6mm 2mm;">'
              f'<div style="font-size:8.6pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:7.2pt;line-height:1.22;margin-top:.7mm;">{s}</div></div>')
p.raw(9, 177, 270, 19, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 40mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.6mm 2mm;">
    <div style="font-size:9pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:7.2pt;line-height:1.22;margin-top:.7mm;">Im Betrieb bleiben Ihnen
    diese vier Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 ==============================
p = Page("a", "Das Gespräch erkennen",
         "Schritt 1 und Weiche 2 · Was für ein Gespräch ist das, und reicht die Tür?", 2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

w1 = 134
p.box(17, 30, w1, hh("2-s1"), "Schritt 1 · Lernziel 1",
      "Was für ein Gespräch ist das?",
      lz(1, "… formelle von informellen Gesprächen unterscheiden und kenne dazu unterschiedliche "
            "Gestaltungsmöglichkeiten für Kooperation mit Angehörigen.")
      + "<p>Manchmal sind Gespräche mit Angehörigen <b>geplant</b>, manchmal entstehen sie "
        "<b>spontan</b>. Je nach Form der Zusammenarbeit führen Sie eher formelle oder eher "
        "informelle Gespräche.</p>"
      + "<p><span class='lbl'>Typisch formell:</span> das <b>Entwicklungs- oder Standortgespräch</b> "
        "in einem bestimmten Rhythmus, mit Vorbereitung und Protokoll, etwa 1 bis 1,5 Stunden. "
        "<span class='lbl'>Typisch informell:</span> das <b>Tür- und Angel-Gespräch</b> beim "
        "Bringen und Holen oder bei Besuchen; laut Careum meist der wichtigste laufende Austausch. "
        "Das deutsche Lehrmittel EuE Band 1, S. 594 nennt auch Nachteile: Missverständnisse und "
        "untergehende Informationen (deutsch).</p>"
      + "<p><b>Kind:</b> Kinderpflege nennt fünf Gestaltungsmöglichkeiten: Aufnahme-, Informations-, "
        "Entwicklungs-, Hilfeplan- und Beratungsgespräch (deutsches Lehrmittel; das Hilfeplangespräch "
        "ist deutsch). <b>MmB:</b> HT HEP Band 2 nennt sieben Formen, darunter Entwicklungsgespräche, "
        "regelmässige Besuche, Beratungsangebote und Einzelgespräche (deutsches Lehrmittel).</p>"
      + src("Careum HKB D, S. 43, 45 bis 46, 48 bis 49; EuE Band 1, S. 594 (deutsch); "
            "Kind: Kinderpflege, S. 52; MmB: HT HEP Band 2, S. 436"),
      "eine Einordnung Ihres Gesprächs an zwei Gegensatzpaaren und damit die Entscheidung, ob das "
      "Thema an der Tür bleiben darf oder einen Termin braucht.",
      icon="sprechen",
      dia=I.dia_gegensatz(DW(w1), C("a"), "formell", "informell",
                          [("geplant und zielgerichtet, mit Vorbereitung und Auswertung",
                            "spontan entstanden, Themen ungeplant"),
                           ("verbindlich und protokolliert",
                            "unverbindlich und undokumentiert")],
                          fuss="Tab. 6, Careum HKB D, S. 43: Ordnen Sie jedes Gespräch an diesen zwei Paaren ein."),
      k="2-s1")

xg, wg = 163, 117
p.gate(xg, 30, wg, hh("2-w2"), "Weiche 2 · Seitenweiche an Schritt 1",
       "Reicht die Tür, oder braucht es einen Termin?",
       "<p><b>A. Die Tür genügt.</b> Alltäglicher Austausch, kurze Information. Sie klären das "
       "Anliegen jetzt kurz. Das hängt ab von Thema und Situation, etwa von der Zeit, von anderen "
       "anwesenden Eltern und von der Zahl der Betreuungspersonen.</p>"
       "<p><b>B. Es braucht einen Termin.</b> Das Thema braucht Ruhe und Vorbereitung, die "
       "Situation ist besonders instabil oder die nötige Zeit fehlt.</p>"
       "<p><b>C. Schwierigkeiten.</b> Uneinigkeiten mit Angehörigen sollen nicht vor den betreuten "
       "Personen besprochen werden, Schwierigkeiten mit betreuten Personen gehören nicht zwischen "
       "Tür und Angel (Persönlichkeitsschutz). Wo das Gespräch stattdessen stattfindet, sagt das "
       "Lehrmittel hier nicht. Wo kurzes Berichten endet und eine Schwierigkeit beginnt, ist nicht "
       "festgelegt.</p>" + src("Careum HKB D, S. 48 bis 49"),
       k="2-w2")
yj = 30 + (hh("2-w2") or 100) + 5
p.el("jump", xg, yj, wg, hh("2-j1"),
     "<b>Ausgang B: Termin vereinbaren</b>Das Gespräch führen Sie nach drei Schritten: "
     "vorbereiten, durchführen, nachbereiten. Weiter auf Blatt 8, Kasten «Das Gespräch führen».",
     "a", k="2-j1")
yj2 = yj + (hh("2-j1") or 20) + 4
p.el("jump", xg, yj2, wg, hh("2-j2"),
     "<b>Vorher mit Weiche 1 klären</b>Mit wem dürfen Sie das Anliegen besprechen? Weiter auf "
     "Blatt 5, Weiche 1.", "d", k="2-j2")
yh = 30 + (hh("2-s1") or 139) + 5
p.el("jump", 17, yh, w1, hh("2-j3"),
     "<b>Hauptstrang: weiter mit Schritt 2 auf Blatt 3</b>Sie wissen, welche Gespräche es gibt; "
     "jetzt fragen Sie, warum Sie sie mit Angehörigen führen.", "b", k="2-j3")
p.line([(151, 62), (161, 62)], dashed=True)
p.line([(151, yh + 7), (282, yh + 7)])
pages.append(p)

# ============================ BLATT 3 ==============================
p = Page("b", "Warum Angehörige einbezogen werden",
         "Schritte 2 und 3 · Warum beziehen wir Angehörige ein, woran prüfen wir, und was soll die "
         "Zusammenarbeit erreichen?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="b")
wb = 83
xs = [17, 107, 197]
hb = hh("3-a", "3-c")

p.box(xs[0], 30, wb, hb, "Schritt 2 · Lernziel 2",
      "Warum beziehen wir Angehörige überhaupt ein?",
      lz(2, "… <b>(MmB: Bedeutung und)</b> Grundlagen von gelingenden Bildungs- und "
            "Betreuungspartnerschaften benennen.")
      + "<p>Betreuung ist ohne Zusammenarbeit nicht möglich und nicht sinnvoll. Laut Lehrmittel "
        "ist gute Zusammenarbeit eines der wichtigsten Merkmale für den Erfolg der Unterstützung; "
        "ist sie schlecht, wird die Betreuung wahrscheinlich abgebrochen (Studie, Autor und Jahr "
        "nicht belegt).</p>"
      + "<p><b>Früher:</b> Eltern- oder Angehörigenarbeit, einseitig von den Betreuenden aus. "
        "<b>Heute:</b> Erziehungs- und Betreuungspartnerschaft auf Augenhöhe. Das Lehrmittel "
        "begründet sie aus drei Blickwinkeln:</p>"
      + src("Careum HKB D, S. 37, 40, 43"),
      "Ihre eigene Begründung in drei Blickwinkeln und vier Grundsätze, an denen Sie jede Form "
      "der Zusammenarbeit prüfen.",
      icon="herz",
      dia=I.dia_stapel(DW(wb), C("b"),
                       [("Betreute Person", "will sich nicht zwischen Betreuenden und Angehörigen entscheiden müssen; Angehörige sind ihr Bezugssystem"),
                        ("Angehörige", "wollen wissen, dass die Person gut aufgehoben ist, informiert sein und mitentscheiden"),
                        ("Sie selbst", "sind auf das Wissen der Angehörigen angewiesen, um Vertrauen aufzubauen")],
                       kopfanteil=0.27),
      k="3-a")

p.box(xs[1], 30, wb, hh("3-b"), "Schritt 2 · Lernziel 2 · Fortsetzung",
      "Woran prüfen Sie jede Form der Zusammenarbeit?",
      "<p>Damit eine Erziehungs- und Betreuungspartnerschaft gelingt, müssen vier Grundsätze "
      "eingehalten werden:</p>" + src("Careum HKB D, S. 44 bis 45"),
      "vier Grundsätze. Der zweite führt auf Blatt 7 zu den Bedingungen für Ihre Angehörigen.",
      icon="vierschritt",
      dia=I.dia_zeilen(DW(wb), C("b"),
                       [("Auf Augenhöhe begegnen", "Angehörige in ihrer Rolle ernst nehmen, auch wenn Ihnen ein Verhalten nicht gefällt."),
                        ("Adressatengerecht gestalten", "Sprache, kulturelle Identität und Erfahrungen berücksichtigen; verschiedene Formen anbieten."),
                        ("Privatsphäre der Angehörigen achten", "Sie sind nicht Klienten und nicht Mitarbeitende; sie dürfen einfach zu Besuch kommen."),
                        ("Kontinuierlich und gemeinsam gestalten", "Keine «Eintagsfliegen»: Teamaufgabe und Teil des Konzepts der Institution.")]),
      k="3-b")

ZIELE = I.dia_zeilen(DW(wb), C("b"),
                     ["Vertrauensvolle Beziehung aufbauen", "Gemeinsamer Informationsstand",
                      "Erfahrungen über den Entwicklungsstand austauschen",
                      "Betreute Personen besser verstehen",
                      "Gemeinsame Entwicklungs- und Betreuungsziele",
                      "Arbeit der Institution transparent machen",
                      "Mehr Mitbestimmung für Angehörige", "Konflikte vermeiden oder lösen",
                      "Austausch der Angehörigen untereinander", "Feedback für die Fachperson"],
                     fs=2.5)
p.box(xs[2], 30, wb, hb, "Schritt 3 · Lernziel 3",
      "Was soll die Zusammenarbeit hier erreichen?",
      lz(3, "… die Ziele einer gelingenden Zusammenarbeit benennen und diese anhand von "
            "Praxisbeispielen erarbeiten.")
      + "<p>Careum nennt zehn Ziele:</p>"
      + f'<div style="margin:0 0 2mm 0;">{ZIELE}</div>'
      + "<p><span class='lbl'>Praxisbeispiele</span> zum Bestimmen des Ziels: A Eltern äussern bei "
        "der Übergabe in der Kita Vorwürfe. B Sandro Kälin und die Vertretungsbeistandschaft. "
        "C Frau Schwarz, geplantes Gespräch beim Eintritt ins Alterszentrum.</p>"
      + src("Careum HKB D, S. 44, 35 bis 36"),
      "für einen Fall das passende Ziel: Wofür führen Sie dieses Gespräch, was soll danach anders sein?",
      icon="ziel", k="3-c")
p.el("stop", xs[1], 30 + (hh("3-b") or 110) + 6, wb, hh("3-n"),
     "<b>Kind und MmB: ein Begriff, mehrere Namen</b>"
     "Kind: Kinderpflege nennt dieselbe Sache «Bildungs- und Erziehungspartnerschaft» (S. 392 bis 393). "
     "MmB: HT HEP Band 2 spricht von «Angehörigenarbeit» (S. 434); ob dasselbe gemeint ist, sagt der "
     "Fachtext nicht. Zählungen: Kinderpflege nennt sieben Ziele (S. 396), HT HEP fünf (S. 434). "
     "Beide sind deutsche Lehrmittel.", "grau", k="3-n")
# Bodytext nach dem Diagramm: Praxisbeispiele und Zaehlungen stehen im take-freien Anhang
p.line([(100, 80), (105, 80)])
p.line([(190, 80), (195, 80)])
pages.append(p)

# ============================ BLATT 4 ==============================
p = Page("b", "Welche Form passt?",
         "Schritt 4 · Welche Form der Zusammenarbeit passt zu diesem Ziel?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="d")
w1 = 152
p.box(17, 30, w1, hh("4-a"), "Schritt 4 · Lernziel 4",
      "Welche Form der Zusammenarbeit passt zu diesem Ziel?",
      lz(4, "… Formen der Zusammenarbeit nennen und beschreiben")
      + "<p>Je nach Ziel und Inhalt des Kontakts bieten sich unterschiedliche Formen an. Ausführliche "
        "Gespräche gehören nicht zwischen Tür und Angel, dafür braucht es ein eigenes Setting. Nur "
        "zu informieren genügt aber auch nicht. Wählen Sie so, dass möglichst alle Angehörigen "
        "erreicht werden; jede noch so kleine Form der Beteiligung ist wertvoll.</p>"
      + "<p><span class='lbl'>Vier Formen genauer.</span> Das <b>Entwicklungs- oder "
        "Standortgespräch</b> und das <b>Tür- und Angel-Gespräch</b> kennen Sie von Blatt 2. "
        "<b>Besondere Anlässe</b> wie Feste, Ausflüge und Spielnachmittage fördern das "
        "Zusammengehörigkeitsgefühl in ungezwungener Atmosphäre. <b>Eltern- oder "
        "Angehörigenkreise</b> machen die Institution zum Ort der Begegnung und des Austauschs über "
        "wichtige Themen; sie sind ein Angebot und nicht obligatorisch.</p>"
      + src("Careum HKB D, S. 45 bis 49 (Tab. 7)"),
      "eine Form, die zum Ziel und zu den Angehörigen passt, mit der Angabe, ob dort eher formell "
      "oder eher informell gesprochen wird.",
      icon="raster",
      dia=I.dia_zwei_listen(DW(w1), C("b"), "Information und Austausch",
                            ["Aufnahmegespräche", "Gespräche bei Erziehungsfragen oder Betreuungsschwierigkeiten",
                             "Tür- und Angelgespräche", "Infobriefe, Informationsheft, E-Mail",
                             "Entwicklungs- oder Standortgespräche", "Eltern-/Angehörigeninformationsabend"],
                            "Begegnung und Mitwirkung",
                            ["Feste", "Basare", "Ausflüge", "Spielnachmittage",
                             "Angehörigenforum in der Institutionszeitschrift",
                             "Angehörigenrat/-kreise", "Raum-/Aussenraumgestaltung"],
                            fuss="Tab. 7 «Formen der Zusammenarbeit»: nicht abschliessend, die Liste lässt sich ergänzen."),
      k="4-a")

xr, wr = 181, 99
p.box(xr, 30, wr, hh("4-b"), "Schritt 4 · Kind und MmB",
      "Welche Formen nennen die Lehrmittel Ihrer Fachrichtung?",
      "<p><b>Kind:</b> Kinderpflege ordnet die Formen in fünf Bereiche: vor der Aufnahme, "
      "Einzelkontakte, zwischen Elternschaft und Fachkräften, zwischen Familien und Fachkräften, "
      "Bildungs- und Unterstützungsangebote (Tab. 2.10, deutsches Lehrmittel). Die Zählung gilt "
      "nicht ohne Weiteres für Schweizer Betriebe.</p>"
      "<p><b>MmB:</b> HT HEP Band 2 (deutsches Lehrmittel) nennt sieben Formen der gemeinsamen "
      "Arbeit, etwa Entwicklungsgespräche, Besuche, Beratungsangebote, Elterngesprächsgruppen und "
      "Einzelgespräche. Sie dienen der Kontaktpflege, dem Informationsaustausch, der wechselseitigen "
      "Unterstützung, der Mitwirkung und der Beratung.</p>"
      + src("Kind: Kinderpflege, S. 52, 406; MmB: HT HEP Band 2, S. 436 bis 437"),
      key="b", icon="schichten", k="4-b")
yj = 30 + (hh("4-b") or 90) + 6
p.el("jump", xr, yj, wr, hh("4-j"),
     "<b>Zurück zu Schritt 1 auf Blatt 2</b>Ordnen Sie jede Form dem formellen oder dem informellen "
     "Gespräch zu. Tür- und Angel-Gespräch und Entwicklungs- oder Standortgespräch stehen auch in "
     "dieser Liste.", "a", k="4-j")
p.line([(168, 120), (179, 120)], dashed=True, grey=True)
pages.append(p)

# ============================ BLATT 5 ==============================
p = Page("d", "Wer ist wer?",
         "Schritt 5 und Weiche 1 · Wer ist zuständig, wer darf was erfahren oder entscheiden, mit wem klären Sie?",
         5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="b", nxt="weiter auf Blatt 6 &#8594;", nxt_key="d")
wl = 118
p.box(17, 30, wl, hh("5-a"), "Schritt 5 · Lernziel 7",
      "Wer ist hier zuständig, und wer darf was erfahren oder entscheiden?",
      lz(7, "… die Zuständigkeitsbereiche der gesetzlichen Vertreter (Betreuungsplanung, Finanzen, "
            "Gesundheitszustand) erklären.")
      + "<p>Ihre Aufgabe ist zu erkennen, wem welche Aufgabe im Betreuungsprozess zufällt, wer "
        "welche Informationen bekommen darf oder muss und wer bei welchen Themen entscheiden darf. "
        "<b>Angehörige</b> sind die engeren Familienmitglieder und weitere Verwandte. Eine "
        "<b>Bezugsperson</b> ist ein Mensch, zu dem die betreute Person ein Vertrauensverhältnis "
        "hat.</p>"
      + "<p><b>Kind:</b> Das Lehrmittel zählt Grosseltern zu den Angehörigen, Tab. 4 führt sie unter "
        "den weiteren Bezugspersonen. Wann gilt was? Das steht nicht da; klären Sie es mit Ihrer "
        "Gruppe.</p>" + src("Careum HKB D, S. 37 bis 39 (Tab. 4)"),
      "eine Klärung für Ihren Fall: wer gesetzliche Vertretung ist, wer nur Bezugsperson ist und wer "
      "einen Auftrag zu einem Thema hat. Weiter mit Weiche 1.",
      icon="schild",
      dia=I.dia_stapel(DW(wl), C("d"),
                       [("Kinderbereich", "gesetzliche Vertretung: Eltern; bei einer Massnahme Erziehungsbeistandschaft, Beistandschaft oder Vormundschaft"),
                        ("Erwachsenenbereich", "gesetzliche Vertretung: Beistandschaft, in verschiedenen Formen"),
                        ("Stellen mit Auftrag", "Therapeutinnen, Ärzte, Schulen, Polizei, Justiz: nur im Bereich ihres Auftrags"),
                        ("Bezugspersonen", "Nachbarn, Freunde, Sporttrainer: kein Informations- oder Entscheidungsrecht")],
                       kopfanteil=0.27),
      k="5-a")
p.el("jump", 17, 30 + (hh("5-a") or 130) + 5, wl, hh("5-j1"),
     "<b>Zurück zu Schritt 2 auf Blatt 3</b>Angehörige wollen bei wichtigen Fragen mitentscheiden. "
     "Hier klären Sie, wer rechtlich entscheiden darf.", "b", k="5-j1")

xg, wg = 147, 133
p.gate(xg, 30, wg, hh("5-w1"), "Weiche 1 · nach Schritt 5",
       "Mit wem dürfen Sie dieses Anliegen klären, und in welchem Umfang?",
       "<p><b>A. Minderjähriges Kind, Normalfall.</b> Die Eltern sind die gesetzliche Vertretung. "
       "Sie klären das Anliegen mit ihnen.</p>"
       "<p><b>B. Minderjähriges Kind mit Kindesschutzmassnahme.</b> Erziehungsbeistandschaft (bestimmte "
       "Aufgaben, zum Beispiel das Besuchsrecht überwachen), Beistandschaft (übernimmt teilweise die "
       "elterliche Sorge, zum Beispiel Vermögen oder Aufenthaltsort) oder Vormundschaft (ganzes "
       "Sorgerecht). Sie klären das Anliegen im betroffenen Bereich mit Beistand, Beiständin oder "
       "Vormund. Beispiel Mirsad auf Blatt 6: Die Antwort auf die Aufgabe steht nicht im Text, "
       + ERG + ".</p>"
       "<p><b>C. Volljährige Person, nicht voll handlungs- und urteilsfähig.</b> Ein Beistand oder "
       "eine Beiständin übernimmt die gesetzliche Vertretung ganz oder teilweise. Bei Zweifeln an der "
       "Urteilsfähigkeit klären Sie ab, ob eine Beistandschaft besteht, und holen gegebenenfalls die "
       "Einwilligung des Beistands ein.</p>"
       "<p><b>D. Stelle oder Fachperson mit Auftrag</b> (zum Beispiel Logopädin, Lehrperson, "
       "Therapeutin). Nur Informationen und Mitsprache zum Auftragsthema.</p>"
       "<p><b>E. Bezugsperson im sozialen Umfeld ohne Auftrag.</b> Kein Informations- und kein "
       "Entscheidungsrecht.</p>"
       "<p><b>F. Angehörige ohne Vertretungsauftrag</b> (zum Beispiel Eltern eines erwachsenen "
       "Menschen mit Beistand). Was sie erfahren dürfen, nennt der Fachtext nicht: " + ERG + ".</p>"
       + src("Careum HKB D, S. 38 bis 39, 40; Careum HKB A, S. 63, 69"),
       k="5-w1")
p.el("jump", xg, 30 + (hh("5-w1") or 140) + 5, wg, hh("5-j2"),
     "<b>Hierher führt auch Weiche 2 auf Blatt 2 (Ausgang B: Termin)</b>Vor dem Termin klären Sie, "
     "mit wem Sie sprechen dürfen.", "a", k="5-j2")
p.line([(135, 62), (145, 62)])
pages.append(p)

# ============================ BLATT 6 ==============================
p = Page("d", "Die Schweizer Rechtsgrundlage",
         "Schritt 5, zweiter Teil · Kindesschutz, Erwachsenenschutz und drei Fälle", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="d", nxt="weiter auf Blatt 7 &#8594;", nxt_key="c")
wk = [90, 84, 75]
xk = [17, 114, 205]
hb = hh("6-a", "6-b", "6-c")
p.box(xk[0], 30, wk[0], hb, "Schritt 5 · Lernziel 7 · Rechtsgrundlage",
      "Wie schützt das Schweizer Recht?",
      "<p><span class='lbl'>Kindesschutz.</span> Eltern haben die Sorge- und Unterhaltspflicht für "
      "ihre minderjährigen Kinder (Art. 296 ff., 276 ff. ZGB) und sind deshalb zu den nötigen "
      "Entscheidungen befugt. Nehmen sie die Pflicht nicht wahr, ordnet der Staat "
      "Kindesschutzmassnahmen an (Art. 307 ff. ZGB), zum Wohl des Kindes und nicht zur Strafe der "
      "Eltern. Die Behörde ist die KESB.</p>"
      "<p><span class='lbl'>Erwachsenenschutz</span> seit dem 1. Januar 2013. Voraussetzung einer "
      "Beistandschaft ist eine Beeinträchtigung oder ein ähnlicher Schwächezustand. Jede "
      "Beistandschaft soll so schwach wie möglich und so stark wie nötig sein. Es gibt vier "
      "Grundtypen:</p>" + src("Careum HKB A, S. 63, 67 bis 69; Treppe nach dem Text von S. 69, "
                              "die Seite zeigt keine Abbildung"),
      icon="schichten",
      dia=I.dia_treppe_spalten(DW(wk[0]), C("d"),
                               [("Begleit-", "Art. 393: nur unterstützend, Zustimmung nötig"),
                                ("Vertretungs-", "Art. 394: vertritt dort, wo die Handlungsfähigkeit eingeschränkt ist"),
                                ("Umfassende", "Art. 398: vertritt in allen Angelegenheiten")],
                               fuss="Der Eingriff nimmt nach rechts zu. Daneben die Mitwirkungsbeistandschaft "
                                    "(Art. 396, altrechtlich Beiratschaft); ihre Stellung in der Treppe ist nicht belegt."),
      k="6-a")
p.box(xk[1], 30, wk[1], hb, "Schritt 5 · Lernziel 7 · Bereiche",
      "In welchen Bereichen entscheidet Hilfe von aussen?",
      "<p>Im Erwachsenenschutz bezieht sich die Hilfe von aussen auf drei Bereiche. Genau diese "
      "stehen hinter dem Unterrichtsthema «Betreuungsplanung, Finanzen, Gesundheitszustand»; diesen "
      "Dreiertitel nennt keine Quelle.</p>"
      "<p>Welcher Titel zu welchem Bereich gehört (Finanzen zu Vermögenssorge, Gesundheitszustand "
      "zu Personensorge), ist nicht belegt. «Betreuungsplanung» kommt nur im deutschen Recht vor "
      "(BGB § 1901).</p>" + src("Careum HKB A, S. 67; HT HEP Band 2, S. 436 (deutsch)"),
      "für Ihren Fall: in welchen der drei Bereiche Hilfe von aussen entscheidet.",
      icon="waage",
      dia=I.dia_zeilen(DW(wk[1]), C("d"),
                       [("Personensorge", "ärztliche Behandlung, Heimeintritt, Wohnen"),
                        ("Vermögenssorge", "Grundstücke, Wertpapiere, Lohn, Renten, Vermögenserträge, Pensionskasse"),
                        ("Rechtsverkehr", "Steuererklärung, Rentenanmeldung, Ergänzungsleistungen, Versicherungsansprüche")]),
      k="6-b")
p.box(xk[2], 30, wk[2], hb, "Schritt 5 · Lernziel 7 · Fälle",
      "Was zeigen die Fälle?",
      "<p><span class='lbl'>Odermatt.</span> Herr Odermatt, 87, an Demenz erkrankt. Die KESB errichtet "
      "eine Vertretungsbeistandschaft; die Beiständin vertritt ihn in rechtlichen, finanziellen und "
      "gesundheitlichen Angelegenheiten, «soweit möglich» in Absprache mit ihm. Wer entscheidet, was "
      "möglich ist, steht nicht im Fachtext.</p>"
      "<p><span class='lbl'>Kälin.</span> Sandro Kälin, 32, Wohngruppe. Vertretungsbeistandschaft für "
      "den vermögensrechtlichen Bereich, heute durch eine Fachperson der KESB. Die Eltern bleiben "
      "Angehörige, sind dort aber nicht mehr rechtlich zuständig.</p>"
      "<p><span class='lbl'>Mirsad.</span> Fünfjähriges Kind im Kinderheim, die KESB hat eine "
      "Beistandschaft eingerichtet, die Mutter will es mitnehmen. Darf sie das, und wer ist "
      "gesetzlicher Vertreter? Die Antwort steht nicht im Text: " + ERG + ".</p>"
      + src("Careum HKB A, S. 70; Careum HKB D, S. 35 bis 36, 39 bis 40"),
      icon="lupe", k="6-c")
hs = hh("6-s")
p.el("stop", 17, 30 + (hb or 130) + 5, 263, hs,
     "<b>Achtung, deutsches Recht</b>Kind: Kinderpflege begründet die Partnerschaft mit dem deutschen "
     "SGB VIII (§ 22a, § 9); die Schweizer Entsprechung ist die elterliche Sorge nach ZGB (links). "
     "MmB: HT HEP Band 2 bildet die gesetzliche Betreuung nach deutschem Recht ab (BGB § 1901, "
     "Heimbeirat nach HeimG § 10). Das ist nicht die Schweizer Beistandschaft nach ZGB. Das Schweizer "
     "Pendant zu Betreuungsplan und Heimbeirat: " + ERG + ".", "grau", k="6-s")
p.line([(107, 80), (112, 80)])
p.line([(198, 80), (203, 80)])
pages.append(p)

# ============================ BLATT 7 ==============================
p = Page("c", "Was braucht es, damit es gelingt?",
         "Schritt 6 · Sprache, Kultur und Erfahrungen der Angehörigen", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="d", nxt="weiter auf Blatt 8 &#8594;", nxt_key="c")
wk = [102, 75, 72]
xk = [17, 129, 208]
hb = hh("7-a", "7-b", "7-c")
p.box(xk[0], 30, wk[0], hb, "Schritt 6 · Lernziel 6",
      "Was braucht es, damit die Zusammenarbeit mit diesen Angehörigen gelingt?",
      lz(6, "… Bedingungen für gelingende Zusammenarbeit zwischen Betrieb und "
            "Angehörigen/gesetzlichen Vertretern (Sprache, interkulturelle Kompetenzen, "
            "adressatengerechte Kommunikation) anhand von Beispielen erklären.")
      + "<p><b>Kind:</b> Eine Mutter spricht nur wenig Deutsch. <b>MmB:</b> Die Mutter eines "
        "Bewohners spricht nur wenig Deutsch.</p>"
      + "<p>Der zweite Grundsatz von Blatt 3, «Zusammenarbeit adressatengerecht gestalten», wird "
        "hier zur Liste. Weil nicht alle Formen alle Angehörigen ansprechen, braucht es "
        "verschiedene Formen, damit möglichst alle mitarbeiten wollen. Die Formen sollen "
        "niemandem das Gefühl geben, etwas tun zu müssen, was er oder sie nicht kann.</p>"
      + src("Careum HKB D, S. 44"),
      "eine Liste der Bedingungen für Ihre Angehörigen und die Entscheidung, was Sie am Gespräch "
      "anpassen.",
      icon="globus",
      dia=I.dia_stapel(DW(wk[0]), C("c"),
                       [("Sprachkompetenz", "Wie gut versteht und spricht die Person die Sprache des Betriebs?"),
                        ("Kulturelle Identitäten", "Welche kulturelle Prägung bringt sie mit?"),
                        ("Erfahrungen", "Welche Erfahrungen mit Institutionen und Betreuung hat sie?")],
                       kopfanteil=0.32),
      k="7-a")
p.el("jump", xk[0], 30 + (hb or 130) + 5, wk[0], hh("7-j"),
     "<b>Zurück zu Schritt 2 auf Blatt 3</b>Aus dem Grundsatz wird hier eine Liste von "
     "Bedingungen für Ihre Angehörigen.", "b", k="7-j")
p.box(xk[1], 30, wk[1], hh("7-b"), "Schritt 6 · Kind",
      "Kind: Wie gehen Sie mit anderen Kulturen um?",
      "<p><span class='lbl'>Interkulturelle Kompetenz</span> heisst sensibler und gleichberechtigter "
      "Umgang mit Menschen anderer Kulturen: Wissen über die eigene Prägung und Bereitschaft zum "
      "Dialog.</p>"
      "<p><span class='lbl'>Hürden</span> entstehen durch unterschiedliche Normen und Werte, "
      "pädagogische Ansichten und Verständigungsprobleme. Hilfreich ist ein bewusst gestalteter "
      "Erstkontakt.</p>"
      "<p><span class='lbl'>Vier Aspekte der Haltung:</span> respektvoll auf Augenhöhe, "
      "vorurteilsfrei, ressourcenorientiert, Kommunikation bewusst gestalten.</p>"
      + src("Kinderpflege, S. 395 bis 396, 407 bis 408 (deutsches Lehrmittel)"),
      key="c", icon="personen", k="7-b")
p.box(xk[2], 30, wk[2], hh("7-c"), "Schritt 6 · MmB",
      "MmB: Was heisst kultursensible Arbeit?",
      "<p>Wichtigstes Ziel interkultureller Kompetenz ist, in interkulturellen Situationen "
      "angemessen zu handeln. Dazu gehört die Reflexion der eigenen Haltung.</p>"
      "<p><span class='lbl'>Ethnozentrismus</span> heisst, die Normen der eigenen Kultur als "
      "Massstab für alle zu nehmen. Nicht jeder Unterschied und nicht jeder Konflikt hat einen "
      "kulturellen Hintergrund.</p>"
      "<p><span class='lbl'>Kultursensible Beratung</span> berücksichtigt Migrationsgeschichte, "
      "Aufenthaltsstatus, Lebensform, Religion und Sprachkenntnisse.</p>"
      + src("HT HEP Band 2, S. 303 bis 305 (deutsches Lehrmittel)"),
      key="c", icon="personen", k="7-c")
p.line([(119, 80), (127, 80)])
pages.append(p)

# ============================ BLATT 8 ==============================
p = Page("c", "Das Gespräch führen",
         "Schritt 7 · Wie führen Sie das Gespräch so, dass beide Seiten weiterkommen?", 8, T)
p.strips(prev="&#8592; von Blatt 7", prev_key="c", nxt="weiter auf Blatt 9 &#8594;", nxt_key="f")
wk = [104, 94, 52]
xk = [17, 129, 228]
hb = hh("8-a", "8-b", "8-c")
p.box(xk[0], 30, wk[0], hb, "Schritt 7 · Lernziel 5",
      "Wie führen Sie das Gespräch so, dass beide Seiten weiterkommen?",
      lz(5, "… grundlegende Regeln der Gesprächsführung im Kontakt mit Angehörigen und weiteren "
            "Bezugspersonen nennen und diese in Rollenspielen anwenden.")
      + "<p><span class='lbl'>Grundhaltung.</span> Personenzentriert: <b>Empathie</b> (einfühlendes "
        "Verstehen), <b>Akzeptanz</b> (Wertschätzung), <b>Kongruenz</b> (Echtheit). Careum nennt "
        "vier Ansätze: Ich-Botschaften, aktives Zuhören, offene W-Fragen, Gewaltfreie "
        "Kommunikation. Sie stehen in Ihren Unterlagen zu HK A4 und A5.</p>"
      + "<p><span class='lbl'>Sechs Regeln</span> für Elterngespräche, zum Üben im Rollenspiel:</p>"
      + src("Careum HKB D, S. 41; Pädagogik und Psychologie, S. 369 bis 370 (deutsches Lehrmittel)"),
      "drei Regeln, die Sie im Rollenspiel selbst erprobt haben, und ein nach drei Schritten "
      "vorbereitetes Gespräch.",
      icon="mediation",
      dia=I.dia_zeilen(DW(wk[0]), C("c"),
                       ["Wertschätzung und Respekt ausstrahlen",
                        "Den Eltern ein positives Gefühl vermitteln",
                        ("Ich-Botschaften benutzen", "kommt auch bei Careum vor"),
                        "Bei Problemen klare Worte wählen",
                        ("Wer fragt, hat die Gesprächsführung in der Hand", "W-Fragen auch bei Careum"),
                        "Praktikable Lösungen entwickeln"]),
      k="8-a")
p.box(xk[1], 30, wk[1], hh("8-b"), "Schritt 7 · Lernziel 5 · drei Schritte",
      "Wie bereiten Sie ein formelles Gespräch vor, führen und werten es aus?",
      "<p>Die Vorbereitung gibt Sicherheit und ermöglicht ein klares, gut strukturiertes Gespräch. "
      "Das Lehrmittel nennt drei Schritte mit Leitfragen:</p>" + src("Careum HKB D, S. 46 bis 47"),
      icon="treppe",
      dia=I.dia_treppe_spalten(DW(wk[1]), C("c"),
                               [("Vorbereiten", "Betreute Person: Wer ist sie? Was soll besprochen werden? Angehörige: Wer sind sie? Was wissen sie schon? Wie könnten sie reagieren? Ziele: Welches sind die Ziele, welches meine Bedürfnisse? Organisation: Kontakt, Ort, Teilnehmende, Dauer, Leitung, Einstieg."),
                                ("Durchführen", "Angenehme Atmosphäre schaffen, Inhalte und Ziele bekannt geben. Beide Perspektiven schildern, dann vergleichen: Was ist gleich, wo gibt es Unterschiede? Künftige Begleitung gemeinsam abstimmen. Zum Schluss Punkte zusammenfassen und Vereinbarungen schriftlich festhalten."),
                                ("Nachbereiten", "Habe ich die Ziele erreicht? Wie habe ich das Gespräch geführt? Worauf achte ich beim nächsten Mal? Welche Folgen hat es für die betreute Person, die Angehörigen, die Institution und für mich?")],
                               fs=3.1),
      k="8-b")
p.box(xk[2], 30, wk[2], hh("8-c"), "Schritt 7 · Anwenden",
      "Ihr Rollenspiel",
      "<p>Sie erproben drei Regeln in einem Gespräch mit Angehörigen.</p>"
      "<p>Vorhanden sind: ein Dialogbeispiel mit Rollenspielauftrag (Mutter und Fachfrau, "
      "zerrissene Strumpfhose, Aufgabe D3-29, Careum HKB D, S. 42) und die Du- und die "
      "Ich-Botschaft aus Pädagogik und Psychologie, S. 369 bis 370.</p>"
      "<p class='erg'>Vorlage für Ihr Rollenspiel: ergänzen.</p>",
      key="c", icon="hand", k="8-c")
yj = 30 + (hb or 130) + 5
yj2 = 30 + (hh("8-b") or 130) + 5
p.el("jump", 17, yj, 104, hh("8-j1"),
     "<b>Zurück zu Schritt 1 auf Blatt 2</b>Das formelle Gespräch von Blatt 2 führen Sie jetzt in "
     "drei Schritten.", "a", k="8-j1")
p.el("jump", 129, yj2, 94, hh("8-j2"),
     "<b>Hierher führt auch Weiche 2 auf Blatt 2 (Ausgang B)</b>Ein Termin heisst: Das Gespräch "
     "wird vorbereitet, geführt und nachbereitet.", "a", k="8-j2")
p.line([(121, 80), (127, 80)])
p.line([(223, 80), (228, 80)])
pages.append(p)

# ============================ BLATT 9 ==============================
p = Page("f", "Zurück zur Leitfrage",
         "Die Klammer um alles · Dieselbe Frage wie am Anfang, jetzt mit Fachbegriffen", 9, T)
p.strips(prev="&#8592; von Blatt 8", prev_key="c")
wk1 = 150
p.box(17, 30, wk1, hh("9-a"), "Klammer · Leitfrage der Lernsituation",
      "Was für ein Gespräch war das, warum ist die Zusammenarbeit wichtig, wer ist zuständig, und "
      "was braucht es, damit sie gelingt?",
      "<p>Sie haben diese Frage am Anfang spontan beantwortet, ohne Fachbegriffe. Beantworten Sie "
      "sie jetzt noch einmal, mit Fachbegriffen, und legen Sie beide Antworten nebeneinander.</p>"
      "<p>Gefragt ist nur, dass Sie erkennen, einordnen und beschreiben. Wie Sie reagieren würden, "
      "fragt die Aufgabe nicht.</p>"
      "<p>Die vier Teile der Frage führen zu den Schritten zurück:</p>",
      "Ihre zweite Antwort auf die Leitfrage vom Anfang, mit Fachbegriffen, neben der ersten: Was ist "
      "neu, was ist geblieben?",
      icon="frage",
      dia=I.dia_stapel(DW(wk1), C("f"),
                       [("Was für ein Gespräch?", "Blatt 2: geplant oder spontan, verbindlich oder unverbindlich; Tür oder Termin"),
                        ("Warum wichtig?", "Blatt 3 und 4: drei Blickwinkel, Ziele, vier Grundsätze, Formen"),
                        ("Wer ist zuständig?", "Blatt 5 und 6: gesetzliche Vertretung, Stelle mit Auftrag, Bezugsperson"),
                        ("Was braucht es?", "Blatt 7 und 8: Sprache, Kultur, Erfahrungen, Regeln, drei Schritte")],
                       kopfanteil=0.27),
      k="9-a")
xr, wr = 175, 113
p.box(xr, 30, wr, hh("9-b"), "Fall · Fachrichtung Kind",
      "Kind: Die Mutter in der Garderobe",
      "<p>Eine Mutter holt ihren vierjährigen Sohn in der Kita ab, und in der Garderobe fragt sie Sie "
      "leise, warum er zu Hause sage, niemand wolle mit ihm spielen; zwei andere Eltern stehen "
      "daneben.</p>"
      "<p><span class='lbl'>Die Frage:</span> Was für ein Gespräch ist das, warum ist die "
      "Zusammenarbeit mit der Mutter für den Jungen wichtig, wer ist für ihn gesetzlich zuständig, "
      "und was braucht es, damit die Zusammenarbeit zwischen Kita und Mutter gelingt?</p>",
      key="f", icon="personen", k="9-b")
p.box(xr, 30 + (hh("9-b") or 70) + 6, wr, hh("9-c"), "Fall · Fachrichtung MmB",
      "MmB: Die Mutter im Gang der Wohngruppe",
      "<p>Am Sonntagnachmittag fragt Sie im Gang der Wohngruppe die Mutter eines erwachsenen "
      "Bewohners, ob sie ihm von seinem Konto einen neuen Fernseher kaufen kann; der Bewohner "
      "steht daneben und schaut weg.</p>"
      "<p><span class='lbl'>Die Frage:</span> Was für ein Gespräch ist das, warum gehört die "
      "Zusammenarbeit mit der Mutter zur Betreuung des Bewohners, wer ist bei seinem Geld zuständig "
      "und woran erkennen Sie das, und was braucht es, damit die Zusammenarbeit mit der Mutter "
      "gelingt?</p>",
      key="f", icon="personen", k="9-c")
pages.append(p)

assert len(pages) == T, len(pages)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_lernende.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
