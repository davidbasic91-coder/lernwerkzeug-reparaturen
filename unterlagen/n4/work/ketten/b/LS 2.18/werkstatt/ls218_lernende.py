# -*- coding: utf-8 -*-
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 6
pages = []

# Rahmen und Fusszeile (HK c3 in beiden Fachrichtungen, Titel in beiden gleich)
Page.BAND = ("<b>Rahmen um alles: Trauer ist eine natürliche, gesunde Fähigkeit.</b> "
             "Sie zeigt sich laut oder leise, und Trauernde brauchen Nähe, nicht besonders starke Fachpersonen.")
Page.FOOT_L = "LS 2.18 · Trennung und Verlust begleiten · HK c3"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.6pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
.lz { font-size:8.6pt; line-height:1.28; color:var(--dk); font-style:italic; }
.q { font-size:8.2pt; line-height:1.25; color:#555; }
.gap { font-weight:700; color:#8A5312; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:9.8pt; line-height:1.34; }
.note b { color:var(--dk); }
"""

Page.REG = {
 "Welches besondere Ereignis hat die betreute Person erlebt?":
     ("frage", lambda w, c, d: I.dia_uebergang(w, c)),
 "Was verändert das Ereignis für die Person?":
     ("auge", lambda w, c, d: I.dia_ebenen(w, c, [
         ("Gefühle", "Kind: Misstrauen, Schuld, Verletzung, Eifersucht, Entwurzelung"),
         ("Verhalten", "lustig und ausgelassen oder zurückgezogen, auch verändertes Verhalten"),
         ("Umfeld und Rolle", "Familienrollen verändern sich, soziale Kontakte sollen bleiben")],
         kopf="Drei Stellen, an denen Sie hinsehen (Ordnungshilfe dieser Blätter)")),
 "Was geschieht, wenn Trauer nicht beachtet wird?": ("warnung", None),
 "Was versteht die Person vom Tod?":
     ("treppe", None),
 "Welche Stufe passt am ehesten zu dieser Person?": ("weiche", None),
 "Was ist Trauer?":
     ("herz", None),
 "Und wenn jemand nicht traurig wirkt?": ("schichten", lambda w, c, d: I.dia_eisberg_trauer(w, c)),
 "Zu welcher Phase passt dieses Verhalten?": ("kreis", lambda w, c, d: I.dia_kast(w, c)),
 "Kind: Was sehen Sie bei Kai jetzt, was Sie am Anfang nicht gesehen haben?":
     ("lupe", lambda w, c, d: I.dia_ebenen(w, c, [
         ("1 Ereignis", "Was ist passiert, und was geht zu Ende?"),
         ("2 Veränderung", "Was sehen Sie bei Kai, noch ohne Deutung?"),
         ("3 Todesvorstellung", "Was kann ein Kind in seinem Alter verstehen?"),
         ("4 Trauer", "Welche der drei Merkmale erkennen Sie?"),
         ("5 Phase", "Was passt zu einer Phase, was passt nicht?")],
         kopf="Eine Frage an den Fall je Schritt", tw=0.31)),
 "MmB: Was sehen Sie bei Herrmann Lau jetzt, was Sie am Anfang nicht gesehen haben?":
     ("lupe", lambda w, c, d: I.dia_ebenen(w, c, [
         ("1 Ereignis", "Was ist passiert, und was geht zu Ende?"),
         ("2 Veränderung", "Woran erkennen Sie, dass es ihn trifft?"),
         ("3 Todesvorstellung", "gehört nicht zur Leitfrage von MmB"),
         ("4 Trauer", "Was davon ist Trauer, nach welchem Merkmal?"),
         ("5 Phase", "Was passt zu einer Phase, was passt nicht?")],
         kopf="Eine Frage an den Fall je Schritt", dim=(2,), tw=0.31)),
}

# ======================= BLATT 1 · ÜBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.18 · fünf Schritte, eine Weiche, ein Abzweig, ein Fall · dieses Blatt zeigt Ihnen den Weg",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, nr, titel, sub, blatt, key, icon, label=None):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.8, ln, 1.9)
    lab = label or f"SCHRITT {nr}"
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{lab}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.8mm 2mm;display:flex;gap:1.8mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:9pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:7.6pt;line-height:1.2;margin-top:.8mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


p.el("rowlab", 9, 26, 270, 5,
     "Fünf Schritte vom Ereignis bis zu den Trauerphasen · Sie beschreiben und ordnen ein, Sie beurteilen nicht")
X = [9 + i * 55.6 for i in range(5)]
R1 = [(1, "Welches Ereignis?", "Verlust, Trennung, schwere Krankheit", 2, "a", "frage"),
      (2, "Was verändert sich?", "Gefühle, Verhalten, Umfeld und Rolle", 2, "a", "auge"),
      (3, "Was versteht die Person vom Tod?", "nach Alter oder Beeinträchtigungsgrad", 3, "b", "treppe"),
      (4, "Was ist Trauer?", "drei Merkmale", 4, "c", "herz"),
      (5, "Zu welcher Phase passt das?", "vier Phasen nach Kast", 5, "c", "kreis")]
for x, (nr, t, s, bl, k, ic) in zip(X, R1):
    kach(x, 31, 47.6, 30, nr, t, s, bl, k, ic)
for x in X[:-1]:
    p.line([(x + 48.0, 46), (x + 55.2, 46)])

p.el("wbar", 9, 66, 270, 17,
     "<b>Weiche 1 · Blatt 3, nach Schritt 3</b> &nbsp; Welche Stufe passt am ehesten zu dieser Person? "
     "Sie wählen die Zeile der Tabelle, von der Sie ausgehen: Kind nach Alter, MmB nach "
     "Beeinträchtigungsgrad. Das ist eine Frage, keine Diagnose.")

p.el("rowlab", 9, 88, 270, 5, "Darüber hinaus")
kach(9, 93, 47.6, 30, "", "Wenn Trauer nicht beachtet wird", "zeigt sich im Verhalten", 2, "e",
     "warnung", label="ABZWEIG")
kach(64.6, 93, 47.6, 30, 6, "Der Fall", "dieselbe Frage am Anfang und am Ende", 6, "f", "lupe",
     label="FALL")
p.el("note", 9, 128, 103, 31,
     '<b>Zurück zu früheren Schritten.</b> Einige Kästen verweisen zurück: Schritt 3 auf Schritt 2, '
     'Schritt 4 auf Schritt 1, Schritt 5 auf Schritt 2. Dort steht ein gestrichelter Kasten '
     '«Zurück zu Schritt …» mit Blattnummer. Das ist kein Pfeil, weil die Schritte auf '
     'verschiedenen Blättern liegen.', "grau")

p.raw(120, 88, 159, 71, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1.2mm;">So lesen Sie diese Blätter</div>
  <div style="font-size:9.8pt;line-height:1.34;">
  Die Blätter 2 bis 6 folgen dem Weg von links nach rechts. Farbige Kästen sind Schritte, der
  schwarz umrandete Kasten ist eine <b>Weiche</b>: Dort entscheiden Sie, wie Sie weiterarbeiten.
  Gestrichelte Kästen sind Hinweise oder Verweise zurück, ein grauer gestrichelter Pfeil zeigt
  einen Abzweig. Über allen Blättern läuft das sandfarbene Band mit dem Rahmen.<br>
  <b>Die Farben:</b> blau hinschauen, petrol einordnen, grün benennen, rot Abzweig, violett der Fall.<br>
  <b>Kind und MmB:</b> Die Lernziel-Nummern sind für beide gleich. Was nur für eine Fachrichtung
  gilt, steht mit «Kind:» oder «MmB:» davor.<br>
  <b>Zur Reihenfolge:</b> Sie folgt der Seite im Lehrmittel. Zwischen den Schritten 2, 3 und 4 ist
  keine feste Abhängigkeit belegt.<br>
  <b>Quellen:</b> Careum ist schweizerisch. Kinderpflege, Erzieherinnen und Erzieher (EuE) Band 2
  und HEP Band 2 sind deutsche Lehrmittel; die Fälle Kai und Herrmann Lau stammen aus ihnen.
  Zahlen zu Tod und Hospiz sowie deutsches Recht zeigen diese Blätter nicht
  (Schweizer Stand: <span class="gap">ergänzen</span>).</div>
</div>""")

FRAGEN = ["Was ist passiert, und was geht für die Person zu Ende?",
          "Was sehe ich bei ihr, bevor ich es deute?",
          "Was versteht sie wahrscheinlich vom Tod, bei diesem Alter oder Beeinträchtigungsgrad?",
          "Zeigt sie Trauer, auch wenn sie nicht traurig wirkt?",
          "Zu welcher Phase passt, was ich sehe, und was passt nicht?"]
cards = ""
for n, t in enumerate(FRAGEN, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:2mm 2.4mm;font-size:9.6pt;line-height:1.25;"><b>{n}.</b> {t}</div>')
p.raw(9, 165, 270, 31, f"""
<div style="display:flex;height:100%;gap:2mm;">
  <div style="flex:0 0 36mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:2mm 2.4mm;">
    <div style="font-size:11pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:8.6pt;line-height:1.2;margin-top:1mm;">Im Betrieb bleiben Ihnen diese fünf Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 · HINSCHAUEN ==============================
p = Page("a", "Hinschauen",
         "Block A · Schritte 1 und 2 und der Abzweig · Was ist passiert, und was verändert sich?", 2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.box(17, 25.5, 138, 122.4, "Schritt 1 · Lernziel 1 · K2",
      "Welches besondere Ereignis hat die betreute Person erlebt?",
      "<p class='lz'>Ich kann besondere Ereignisse in einem Lebenslauf wie Verlust, Trennung und schwere "
      "Krankheit beispielhaft beschreiben.</p>"
      "<p><span class='lbl'>Übergangssituation.</span> Eine Beziehung geht zu Ende, und etwas Neues beginnt "
      "(Careum ABK H, S. H89). <b>Verlust</b> ist weit gefasst, auch ein verlorenes Lieblingsspielzeug "
      "gehört dazu.</p>"
      "<p><span class='lbl'>Kind:</span> Viele Kinder leben in schwierigen Situationen, etwa nach einer "
      "Trennung oder dem Tod eines Elternteils (Kinderpflege, S. 439, deutsches Lehrmittel). <span class='gap'>ergänzen:</span> Westermann S. 98 bis 101 ist nicht ausgewertet.</p>"
      "<p><span class='lbl'>MmB:</span> Abschiede ziehen sich durch den ganzen Lebenslauf, vom Kindergarten "
      "bis zum Ruhestand (HEP Band 2, S. 110 bis 111, deutsches Lehrmittel).</p>",
      "Sie haben das Ereignis benannt (Verlust, Trennung oder schwere Krankheit) und wissen, was für die "
      "Person dabei zu Ende geht und was neu beginnt. Mit diesem Fall arbeiten Sie weiter.")

p.box(163, 25.5, 117, 122.4, "Schritt 2 · Lernziel 2 · K2",
      "Was verändert das Ereignis für die Person?",
      "<p class='lz'>Kind: Ich kann die Auswirkungen … für die betreuten Personen beschreiben.<br>"
      "MmB: Ich kann die Auswirkungen … für die Klientinnen beschreiben oder erkennen.</p>"
      "<p><span class='lbl'>Kind:</span> Trennung ist für ein Kind eine Krise: Es lebt in «zwei Welten» "
      "(Careum ABK H, S. H92). Kinder trauern spontan, manche lustig und ausgelassen, andere "
      "zurückgezogen (S. H92 bis H93).</p>"
      "<p><span class='lbl'>MmB:</span> <b>Lebenstrauer</b> wirkt auf das ganze Leben. Unbeachtete Trauer "
      "zeigt sich oft im Verhalten (HEP Band 2, S. 117 und 118). Zur Unterstützung ordnet Careum ABK H sechs "
      "Elemente den vier Traueraufgaben nach Worden zu (S. H95 bis H97).</p>"
      "<p><span class='lbl'>Beide:</span> Bei chronischer Krankheit verändern sich die Rollen in der "
      "Familie (Careum HKB C, S. 102 bis 103).</p>",
      "eine Liste: Was hat sich bei der Person verändert? Noch ohne Deutung. Die Liste brauchen Sie in "
      "Schritt 3 und 5 wieder.")

p.line([(155.4, 86), (161.6, 86)])

p.box(17, 154, 263, 44.2, "Abzweig · von Schritt 2 und Schritt 4",
      "Was geschieht, wenn Trauer nicht beachtet wird?",
      "<div style='display:flex;gap:5mm;'>"
      "<div style='flex:1'><span class='lbl'>Kind:</span> Schweigen ist keine Lösung: Kinder merken, dass "
      "jemand fehlt, und haben Fragen, die nicht gestellt werden dürfen. Ein Tier oder Kuscheltier "
      "schnell zu ersetzen, hilft nicht (EuE Band 2, S. 518 bis 519).</div>"
      "<div style='flex:1'><span class='lbl'>MmB:</span> Wer aus Scham oder Angst nicht zur Trauerfeier "
      "mitgenommen wird, zeigt die Trauer oft durch verändertes Verhalten oder Verhaltensauffälligkeiten "
      "(HEP Band 2, S. 118).</div></div>",
      "Wenn niemand hinsieht, wird die Trauer nicht kleiner, sie zeigt sich anders. Das gilt in Schritt 2 "
      "und in Schritt 4.", key="e")
p.line([(221.5, 148.3), (221.5, 153.7)], "Abzweig", 224, 149.0, 18, dashed=True, grey=True)
pages.append(p)

# ============================ BLATT 3 · EINORDNEN ==============================
p = Page("b", "Einordnen",
         "Block B · Schritt 3 und Weiche 1 · Was versteht die Person vom Tod?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="c")

SMALL = "font-size:9.4pt;line-height:1.3;"
DIA3 = I.dia_stufen(166.4, PAL["b"][0], [
    ("Kind, nach Alter", "Kinderpflege, S. 441 (deutsches Lehrmittel)",
     [("bis 3 Jahre", "noch keine Vorstellung von Trennung", "und Tod"),
      ("ab 3 Jahren", "Tod als vorübergehend, Verlustängste,", "Verhaltensauffälligkeiten"),
      ("ab etwa 6 Jahren", "trauern bereits ähnlich wie", "Erwachsene")]),
    ("MmB, nach Beeinträchtigungsgrad", "Careum ABK H, S. H95",
     [("schwerste", "Todesbewusstsein nicht vorhanden,", "mehr Zeit, den Verlust zu erfassen"),
      ("mittelgradige", "eingeschränkt, kein Glaube an die", "Unumkehrbarkeit des Todes"),
      ("leichte", "objektives Todesbewusstsein, Trauer", "im Allgemeinen der «Norm»")])],
    nummer=False)
DIA3 += (f'<div style="{SMALL}margin-top:2.2mm;">'
         "<p style='margin:0 0 1.6mm 0;'><span class='lbl'>Achtung, die Quellen teilen die Alter nicht gleich ein.</span> "
         "Kinderpflege: bis 3, ab 3, ab etwa 6 Jahren (S. 441). Erzieherinnen und Erzieher Band 2: zwischen 3 und 5 "
         "sowie zwischen 6 und 9 Jahren (S. 519, Tab. 9.16). Careum HKB C: nach Entwicklungsalter 0 bis 3, 3 bis 5,5, "
         "5,5 bis 8 und 8 bis 12 Jahre, verbunden mit dem Beeinträchtigungsgrad (Tab. 27, S. 105 bis 106, nach Bosch "
         "2012). Mischen Sie die Tabellen nicht, nennen Sie immer die Quelle.</p>"
         "<p style='margin:0 0 1.6mm 0;'><span class='lbl'>Nicht gleichsetzen.</span> Ein erwachsener Mensch mit "
         "kognitiver Beeinträchtigung trauert nicht zwingend wie ein Kind auf demselben Entwicklungsstand: "
         "Lebenserfahrung und das unterstützende Netz zählen mit. Für die Verarbeitung ist die emotionale Kompetenz "
         "wichtiger als der Entwicklungsstand (Careum HKB C, S. 106 bis 107).</p>"
         "<p style='margin:0;'><span class='gap'>ergänzen:</span> Tab. 27 stammt von Bosch (2012) und wird nur nach "
         "Careum zitiert. Wie «mittelgradig» (ABK H) zu den Zeilen der Tab. 27 passt, ist nicht belegt. "
         "Kind: Zum Beeinträchtigungsgrad nennt das Material nur Tab. 27.</p></div>")

p.box(17, 38, 172, 143, "Schritt 3 · Lernziel 3 · K2",
      "Was versteht die Person vom Tod?",
      "<p class='lz'>Ich kann das Verständnis von Tod je nach Alter bzw. Beeinträchtigungsgrad unterscheiden.</p>"
      "<p>Wie jemand trauert, hängt unter anderem vom Alter und Entwicklungsstand ab. Das Verständnis "
      "von Tod ist altersabhängig oder vom kognitiven Entwicklungsstand abhängig; daran kann sich die "
      "Fachperson in der Begleitung ausrichten (Careum HKB C, S. 104).</p>",
      "eine begründete Annahme, was die Person vom Tod verstehen kann, als Frage und nicht als Urteil: "
      "Die Tabellen zeigen, wie es sein kann, nicht wie es bei dieser Person ist.", dia=DIA3)

p.gate(197, 38, 83, 98, "Weiche 1 · nach Schritt 3",
       "Welche Stufe passt am ehesten zu dieser Person?",
       "<p><b>Kind:</b> bis 3 Jahre, ab 3 Jahren, ab etwa 6 Jahren (Kinderpflege), oder die Einteilung "
       "zwischen 3 und 5 und zwischen 6 und 9 Jahren (EuE).</p>"
       "<p><b>MmB:</b> schwerste, mittelgradige oder leichte kognitive Beeinträchtigung.</p>"
       "<p><b>Beide:</b> Tab. 27 verbindet Entwicklungsalter und Beeinträchtigungsgrad.</p>"
       "<p>Die Stufe ist der Ausgangspunkt für Erklärung und Begleitung. Was Sie nicht wissen, lassen Sie "
       "offen. <b>Frage, keine Diagnose.</b> <span class='gap'>ergänzen:</span> Wie man die Stufe bei einer "
       "einzelnen Person feststellt, führt das Material nicht aus.</p>")
p.line([(189.3, 87), (195.6, 87)])

p.stop(197, 142, 83, 39, "Zurück zu Schritt 2 auf Blatt 2",
       "Die Stufe sagt nicht alles. Wie jemand mit Trauer umgeht, hängt auch von Erfahrung und Umfeld ab, "
       "das haben Sie in Schritt 2 gesehen (Careum HKB C, S. 106 bis 107). MmB: Emotionale Kompetenz ist "
       "nicht an Sprache gebunden (HEP Band 2, S. 119 bis 120).")
pages.append(p)

# ============================ BLATT 4 · TRAUER BENENNEN ==============================
p = Page("c", "Trauer benennen",
         "Block C · Schritt 4 · Was ist Trauer, und woran machen Sie es fest?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="c")

DIA4 = I.dia_stufen(144.4, PAL["c"][0], [
    ("Careum, für Kind und MmB", "Careum ABK H, S. H89",
     [("Erfahrung", "tiefgreifend und", "unausweichlich"),
      ("persönliches Gefühl", "erfasst den ganzen", "Menschen"),
      ("Fähigkeit", "natürlich und gesund, nötig zum", "Verarbeiten von Verlusten")]),
    ("HEP, für MmB (Kind freiwillig)", "HEP Band 2, S. 110 bis 112, deutsch",
     [("nicht nur das Sterben", "jeder Abschied ist mit", "Trauer verbunden"),
      ("ermöglicht Reife", "mit jeder Trauer wächst ein", "innerer Reifeprozess"),
      ("etwas Fliessendes", "Tränen, Lieder, Bilder, Worte", "und Wut helfen beim Annehmen")])],
    indent=0)
DIA4 += (f'<div style="{SMALL}margin-top:2.2mm;"><span class="lbl">Achtung.</span> Das Lernziel sagt «drei '
         "Merkmale», ohne zu sagen, welche. Nennen Sie immer die Quelle der Dreiergruppe, die Sie verwenden.</div>")

p.box(17, 36, 150, 114, "Schritt 4 · Lernziel 4 · K2",
      "Was ist Trauer?",
      "<p class='lz'>Ich kann anhand von drei Merkmalen den Begriff der Trauer erklären.</p>"
      "<p><span class='lbl'>Definition.</span> Trauer ist eine tiefgreifende und unausweichliche Erfahrung, in "
      "erster Linie ein sehr persönliches Gefühl. Sie drückt sich von Mensch zu Mensch unterschiedlich aus und "
      "ist eine natürliche, gesunde Fähigkeit. Trauern ist ein Verarbeitungsprozess: Er beginnt mit der "
      "Erkenntnis der Realität des Verlusts und endet mit der Aufnahme neuer Beziehungen "
      "(Careum ABK H, S. H89).</p>",
      "Sie können Trauer in drei Merkmalen erklären und wissen, dass sie auch da ist, wenn jemand nicht "
      "traurig wirkt.", dia=DIA4)

p.box(175, 36, 105, 114, "Schritt 4 · zu Lernziel 4",
      "Und wenn jemand nicht traurig wirkt?",
      "<p>Menschen können Trauer unterdrücken und aus ihrem Bewusstsein verdrängen, und trotzdem ist sie da "
      "(Careum ABK H, S. H89). Kinder trauern spontan: manche lustig und ausgelassen (S. H92 bis H93). "
      "Wer keine aktive Sprache hat, kann Trauer nur eingeschränkt zeigen (HEP Band 2, S. 118).</p>"
      "<p><span class='lbl'>Achtung.</span> Daraus folgt nicht, dass ein Kind, das lacht, verdrängt. "
      "<span class='gap'>ergänzen:</span> Woran man Trauer bei einer einzelnen Person erkennt, führt das "
      "Material nicht aus.</p>",
      "Sie beschreiben, was Sie sehen. Ein Merkmal ist kein Erkennungszeichen für eine einzelne Person.")

p.stop(17, 156, 263, 22, "Zurück zu Schritt 1 auf Blatt 2",
       "Die Ereignisse aus Schritt 1 sind Anlässe für Trauer, auch ein verlorenes Lieblingsspielzeug oder "
       "der Wegzug der besten Freundin (Careum ABK H, S. H89). MmB: Jeder Abschied ist mit Trauer "
       "verbunden (HEP Band 2, S. 110 bis 112).")
pages.append(p)

# ============================ BLATT 5 · PHASEN ZUORDNEN ==============================
p = Page("c", "Phasen zuordnen",
         "Block C · Schritt 5 · Zu welcher Phase passt dieses Verhalten?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="c", nxt="weiter auf Blatt 6 &#8594;", nxt_key="f")

p.box(17, 36, 172, 109, "Schritt 5 · Lernziel 5 · K2",
      "Zu welcher Phase passt dieses Verhalten?",
      "<p class='lz'>Kind: Ich kann das Verhalten von betroffenen Personen im Trauerprozess den Trauerphasen "
      "(n. V. Kast) zuordnen.<br>MmB: Ich kann das Verhalten von betroffenen Personen in herausfordernden "
      "Situationen den Trauerphasen nach Verena Kast zuordnen.</p>"
      "<p>Verena Kast, Zürcher Psychotherapeutin und Professorin, hat durch die Beobachtung von Trauernden ein "
      "Modell mit vier Phasen entwickelt (Careum ABK H, S. H90). Die Phasen werden meistens nicht in einem Zug "
      "durchschritten: Trauernde fallen auch in frühere Phasen zurück (S. H90 bis H91). HEP Band 2 (S. 113, "
      "deutsches Lehrmittel) hält fest, dass das Modell grundsätzlich auch für Menschen mit geistiger "
      "Behinderung gilt, die Abläufe aber nicht linear sind.</p>",
      "Sie ordnen ein beobachtetes Verhalten einer Phase zu und schreiben auf, was nicht passt. Eine Phase "
      "beschreibt das Verhalten, sie ist kein Urteil über die Person.")
p.box(197, 36, 83, 67.5, "Nicht verwechseln",
      "Kast oder Worden?",
      "<p><span class='lbl'>Kast:</span> vier Phasen. Nach ihnen ordnen Sie hier zu.</p>"
      "<p><span class='lbl'>Worden:</span> vier Traueraufgaben (Realität anerkennen, Abschiedsschmerz "
      "durchleben, Verinnerlichung dessen, was war, neue Identität entwickeln). Ein zweites, verwandtes "
      "Modell (Careum ABK H, S. H91 und S. H95 bis H97; EuE Band 2, S. 521). Es dient als Raster für die "
      "Unterstützung in Schritt 2 (MmB, Blatt 2).</p>"
      "<p>Auf diesen Blättern heissen die Abschnitte nach Kast «Phasen», die Altersangaben zum Tod «Stufen».</p>",
      key="c")
p.stop(197, 109, 83, 36, "Zurück zu Schritt 2 auf Blatt 2",
       "Nehmen Sie die Liste aus Schritt 2 wieder zur Hand: Welche Beobachtung passt zu welcher Phase, und "
       "welche passt nirgends? Trauernde können lachen und dann weinen (Careum ABK H, S. H90 bis H91); "
       "Kinder zeigen sich lustig oder zurückgezogen (S. H92 bis H93).")
pages.append(p)

# ============================ BLATT 6 · DER FALL ==============================
p = Page("f", "Der Fall",
         "Klammer · Dieselbe Frage am Anfang und am Ende der Lernsituation", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="c")

p.box(17, 35, 131, 152, "Klammer · Fall Kind",
      "Kind: Was sehen Sie bei Kai jetzt, was Sie am Anfang nicht gesehen haben?",
      "<p><span class='lbl'>Fall.</span> Kai (4;9) hat vor sieben Wochen seine Mutter durch eine plötzliche "
      "Lungenembolie verloren. Für ihn ist die Endgültigkeit des Todes nur schwer zu begreifen: Er erzählt "
      "immer wieder, seine Mutter liege in der Erde und sei über einen Weg in den Himmel gelangt, wo sie "
      "wieder wach geworden sei. Die Kinderpflegerin hört aufmerksam zu, nickt und fragt nach, wie sie sich "
      "diesen Weg und den Ort vorstellt (Kinderpflege, S. 440, aus einem deutschen Lehrmittel).</p>"
      "<p><span class='lbl'>Leitfrage.</span> «Welches besondere Ereignis hat Kai erlebt, was löst es bei "
      "ihm aus, wie stellt sich ein Kind in seinem Alter den Tod vor, und was an seinem Verhalten ist "
      "Trauer?»</p>"
      "<p><span class='lbl'>Aufgabe.</span> Am Anfang schreiben Sie spontan einige Sätze. Am Ende "
      "beantworten Sie dieselbe Frage mit Fachbegriffen und schreiben auf, was neu ist und was geblieben "
      "ist. Sie beschreiben und ordnen ein, Sie beurteilen nicht.</p>",
      "Sie haben dieselbe Frage am Anfang und am Ende beantwortet und festgehalten, was neu ist und was "
      "geblieben ist.")
p.box(157, 35, 131, 152, "Klammer · Fall MmB",
      "MmB: Was sehen Sie bei Herrmann Lau jetzt, was Sie am Anfang nicht gesehen haben?",
      "<p><span class='lbl'>Fall.</span> Herrmann Lau teilt sich nur über Gesten mit. Er erfährt vom Tod "
      "seiner Mutter über Gebärdensprache, ein schwarzumrandetes Foto und gemeinsames Beten. Nach der "
      "Urnenbeisetzung weint er still statt wie sonst laut, will seine schwarze Kleidung nicht mehr "
      "ausziehen und lässt später zerrissene Kleidungsstücke in seinem Schrank finden "
      "(HEP Band 2, S. 118 bis 119, aus einem deutschen Lehrmittel).</p>"
      "<p><span class='lbl'>Leitfrage.</span> «Welches besondere Ereignis hat Herrmann Lau erlebt, woran "
      "erkennen Sie, dass es ihn trifft, und was davon ist Trauer?» Die Todesvorstellung (Schritt 3) gehört "
      "hier nicht zur Leitfrage.</p>"
      "<p><span class='lbl'>Aufgabe.</span> Am Anfang schreiben Sie spontan einige Sätze. Am Ende "
      "beantworten Sie dieselbe Frage mit Fachbegriffen und schreiben auf, was neu ist und was geblieben "
      "ist. Sie beschreiben und erkennen, Sie beurteilen nicht.</p>",
      "Sie haben dieselbe Frage am Anfang und am Ende beantwortet und festgehalten, was neu ist und was "
      "geblieben ist.")
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_lernende.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))
