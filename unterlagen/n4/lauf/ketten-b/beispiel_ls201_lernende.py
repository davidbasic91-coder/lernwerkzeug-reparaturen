# -*- coding: utf-8 -*-
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 9
pages = []

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
"""


# ---------------------------------------------------------- Icons und Diagramme
Page.REG = {
 "Ist das überhaupt ein Konflikt?": ("frage", lambda w, c, d: I.dia_schwelle(w, c)),
 "Woran merken Sie es?": ("auge", lambda w, c, d: I.dia_eisberg(w, c)),
 "Wo spielt der Konflikt?": ("personen", lambda w, c, d: I.dia_intrainter(w, c, "#6B4E9E")),
 "Der Konflikt in Ihnen selbst": ("kreis", None),
 "Worum geht es im Kern?": ("schichten", lambda w, c, d: I.dia_tiefe(w, c)),
 "Wie ist das Klima zwischen den Parteien?": ("thermo", lambda w, c, d: I.dia_heisskalt(w, c)),
 "Wie ist es dazu gekommen?": ("ursachen", None),
 "Wie weit ist es schon gelaufen?": ("treppe", lambda w, c, d: I.dia_glasl_v(w, c)),
 "Wer kann hier noch etwas ausrichten?": ("weiche", None),
 "Sind Sie selbst Konfliktpartei?": ("weiche", None),
 "Sie handeln selbst": ("hand", None),
 "Wie gehen Sie selbst in Konflikte?": ("waage", lambda w, c, d: I.dia_haltung(w, c)),
 "Wie wird gesprochen?": ("sprechen", lambda w, c, d: I.dia_wolfgiraffe(w, c)),
 "Warum wirkt das so?": ("herz", lambda w, c, d: I.dia_spirale(w, c)),
 "Wie sagen Sie es?": ("vierschritt", lambda w, c, d: I.dia_gfk(w, c)),
 "Wie verhalten Sie sich im Gespräch?": ("ohr", lambda w, c, d: I.dia_ichbotschaft(w, c)),
 "Wie kommen Sie zu einer Vereinbarung?": ("hand", lambda w, c, d: I.dia_sechsschritte(w, c)),
 "Hat das Gespräch getragen?": ("weiche", None),
 "Lösung erproben": ("kalender", None),
 "Wer hilft von aussen, und wie läuft das?": ("mediation", lambda w, c, d: I.dia_mediation(w, c)),
 "Was passiert, wenn der Konflikt liegen bleibt?": ("warnung", lambda w, c, d: I.dia_folgen(w, c)),
 "Was ist hier eigentlich los? Die Analyse": ("lupe", lambda w, c, d: I.dia_analyse(w, c)),
}



# ======================= BLATT 1 · ÜBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.01 · sechzehn Schritte, drei Weichen · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")

def kach(x, y, w, h, nr, titel, sub, blatt, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>SCHRITT {nr}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.4pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:7pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")

p.el("rowlab", 9, 26, 279, 5,
     "Zuerst erkennen und einordnen · hier beschreiben Sie, was ist")
X = [9, 48, 87, 126, 165, 204, 243]
R1 = [(1, "Konflikt oder nicht?", "die Schwelle: fühlt sich jemand eingeschränkt?", 2, "a", "frage"),
      (2, "Anzeichen sehen", "offen und verdeckt, der Eisberg", 2, "a", "auge"),
      (3, "In mir oder zwischen uns?", "die grosse Verzweigung", 3, "b", "personen"),
      (4, "Worum geht es?", "sechs Konfliktarten, Tiefe", 3, "b", "schichten"),
      (5, "Heiss oder kalt?", "das Klima zwischen den Parteien", 4, "b", "thermo"),
      (6, "Wie kam es dazu?", "acht Ursachen nach Mullins", 4, "b", "ursachen"),
      (7, "Wie weit ist es?", "neun Stufen nach Glasl", 4, "b", "treppe")]
for x, (nr, t, s, bl, k, ic) in zip(X, R1):
    kach(x, 31, 35.5, 30, nr, t, s, bl, k, ic)
for x in X[:-1]:
    p.line([(x + 35.9, 46), (x + 37.6, 46)])

p.el("wbar", 9, 66, 133, 18,
     "<b>Weiche 1 · Blatt 5</b> &nbsp; Wer kann hier noch etwas ausrichten? Stufe 1 bis 3: Sie "
     "selbst. Stufe 4 bis 7: eine Person von aussen. Ab Stufe 7: nur noch eine Machtinstanz.")
p.el("wbar", 146, 66, 133, 18,
     "<b>Weiche 2 · Blatt 5</b> &nbsp; Sind Sie selbst Partei? Dann holen Sie eine neutrale "
     "Person dazu. Geht es um die betreuten Personen, begleiten Sie, statt den Konflikt abzunehmen.")

p.el("rowlab", 9, 88, 279, 5,
     "Dann handeln · hier entscheiden Sie und tun etwas")
R2 = [(8, "Meine Haltung", "scheu, fähig oder streitlustig?", 6, "c", "waage"),
      (9, "Wolf oder Giraffe?", "die zwei Sprachmuster erkennen", 6, "c", "sprechen"),
      (10, "Warum das wirkt", "Auslöser statt Ursache", 7, "c", "herz"),
      (11, "Botschaft formulieren", "die vier Schritte der GfK", 7, "c", "vierschritt"),
      (12, "Verhalten im Gespräch", "zuhören, Ich-Botschaft", 7, "c", "ohr"),
      (13, "Das Gespräch führen", "sechs Schritte zur Vereinbarung", 8, "c", "hand"),
      (14, "Mediation", "wenn es allein nicht geht", 8, "d", "mediation")]
for x, (nr, t, s, bl, k, ic) in zip(X, R2):
    kach(x, 93, 35.5, 30, nr, t, s, bl, k, ic)
for x in X[:-1]:
    p.line([(x + 35.9, 108), (x + 37.6, 108)])
p.el("tag", 9, 127, 270, 9,
     "<b>Weiche 3 · Blatt 8</b> &nbsp; Hat das Gespräch getragen? Ja: Lösung erproben, Termin "
     "abmachen und zurück an den Anfang. Nein: Es braucht eine Mediation.")

p.el("rowlab", 9, 140, 279, 5, "Und darüber hinaus")
kach(9, 145, 35.5, 30, 15, "Wenn nichts geschieht", "Mobbing, Burnout", 9, "e", "warnung")
kach(48, 145, 35.5, 30, 16, "Analysieren", "Person, Gruppe, Haltung", 9, "f", "lupe")

p.raw(90, 140, 191, 35, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1.2mm;">So lesen Sie diese neun Blätter</div>
  <div style="font-size:8.2pt;line-height:1.32;">
  Aneinandergelegt ergeben die Blätter 2 bis 9 eine durchgehende Kette. Farbige Kästen sind
  Schritte, schwarz umrandete Kästen sind <b>Weichen</b>: Dort entscheiden Sie, wie es weitergeht.
  Gestrichelte Kästen sind Endpunkte oder Hinweise, ein grauer Pfeil zeigt eine Wirkung, keinen
  Ablauf. Über allen Blättern läuft das sandfarbene Band der <b>Prävention</b>.<br>
  <b>Die Farben:</b> blau wahrnehmen, petrol einordnen, grün selbst handeln, orange Hilfe von
  aussen, rot Folgen, violett analysieren.</div>
</div>""")

VIER = [("Merke ich etwas?", "Anzeichen, offen oder verdeckt. Konflikt oder Meinungsverschiedenheit?"),
        ("Bin ich beteiligt?", "Partei, Moderation, oder Begleitung unter betreuten Personen?"),
        ("Wie weit ist es?", "Stufe 1 bis 3 selbst, 4 bis 7 externe Hilfe, ab 7 Machtinstanz."),
        ("Was ist jetzt dran?", "Ich-Botschaft, Sechs-Schritte-Gespräch, oder weitermelden.")]
cards = ""
for n, (t, s) in enumerate(VIER, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.6mm 2mm;">'
              f'<div style="font-size:8.6pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:7.2pt;line-height:1.22;margin-top:.7mm;">{s}</div></div>')
p.raw(9, 179, 270, 17, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 44mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.6mm 2mm;">
    <div style="font-size:9pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:7.2pt;line-height:1.22;margin-top:.7mm;">Die lange Kette ist Ihr
    Lerngerüst. Im Betrieb bleiben Ihnen diese vier Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 ==============================
p = Page("a", "Wahrnehmen", "Block A · Schritte 1 und 2 · Ist da ein Konflikt, und woran sehe ich das?", 2, T)
p.strips(nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.oval(9, 80, 44, 28, "Ihnen fällt<br>etwas auf")

p.box(60, 32, 104, 125, "Schritt 1 · Lernziel 1 · K2",
      "Ist das überhaupt ein Konflikt?",
      "<p><span class='lbl'>Wortherkunft.</span> Konflikt kommt vom lateinischen "
      "<i>conflictus</i>, dem Zusammenstoss.</p>"
      "<p><span class='lbl'>Definition nach Glasl.</span> Ein sozialer Konflikt liegt vor, wenn "
      "zwischen Personen, Gruppen oder Organisationen eine Unvereinbarkeit im Wahrnehmen, "
      "Denken, Fühlen und Wollen so erlebt wird, dass mindestens eine Seite beim Verwirklichen "
      "ihrer Gedanken, Gefühle oder ihres Willens <b>beeinträchtigt</b> wird.</p>"
      "<p><span class='lbl'>Der Prüfstein</span> ist das Wort beeinträchtigt. Fragen Sie: "
      "Fühlt sich mindestens eine Seite im eigenen Handeln eingeschränkt?</p>"
      "<p><span class='lbl'>Beispiel.</span> Äpfel oder Birnen zur Zwischenverpflegung: "
      "Meinungsverschiedenheit. Schokolade gegen gar keine Süssigkeiten: Konflikt.</p>",
      "die Schwelle. Unterschiedlicher Meinung sein und sich behindert fühlen sind zwei "
      "verschiedene Dinge.")

p.box(176, 32, 105, 125, "Schritt 2 · Lernziel 4 · K1",
      "Woran merken Sie es?",
      "<p><span class='lbl'>Offene Anzeichen.</span> Schreien, Schlagen, lautes Streiten.</p>"
      "<p><span class='lbl'>Verdeckte Anzeichen.</span> Ungeduld, Nichtzuhören, das Angreifen "
      "von Ideen, Parteinahme, persönliche Angriffe auf subtile Weise, abfälliges Reden über "
      "die Gruppe, verhüllte Angriffe auf die Leitung, Missverständnisse, Ironie und Sarkasmus.</p>"
      "<p><span class='lbl'>Wichtig.</span> Symptome zeigen, <i>dass</i> etwas ist, nicht "
      "<i>was</i> es ist. Zeigen sich Anzeichen, ist besonnenes Vorgehen nötig, nicht sofortiges "
      "Eingreifen.</p>",
      "eine Liste von Beobachtungen, noch ungeordnet. Sortiert wird sie auf Blatt 4, "
      "wenn Sie heisse von kalten Konflikten unterscheiden.")

p.stop(60, 165, 104, 21, "Meinungsverschiedenheit, kein Konflikt",
       "Sie sind verschiedener Meinung, aber niemand wird im Handeln eingeschränkt. "
       "Die Kette endet hier.")

p.line([(53, 94), (58, 94)])
p.line([(164, 94), (174, 94)], "ja", 165, 87, 12)
p.line([(112, 157), (112, 163)], "nein", 114, 157, 14)


pages.append(p)


# ============================ BLATT 3 ==============================
p = Page("b", "Einordnen I", "Block B · Schritte 3 und 4 · Wo spielt der Konflikt, und worum geht es?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="b")

p.box(17, 33, 98, 91, "Schritt 3 · Lernziel 2 · K2",
      "Wo spielt der Konflikt?",
      "<p><span class='lbl'>Interpersonell:</span> zwischen Personen oder Gruppen.</p>"
      "<p><span class='lbl'>Intrapersonell:</span> in einer Person selbst, auch "
      "innerpsychischer Konflikt genannt.</p>"
      "<p><span class='lbl'>Dazu:</span> Bricht der Konflikt innerhalb einer Gruppe aus, ist es "
      "ein Intra-Gruppenkonflikt, zwischen Gruppen ein Inter-Gruppenkonflikt.</p>"
      "<p>Das ist die grosse Verzweigung dieser Lernsituation. Klären Sie sie zuerst.</p>")

p.box(17, 136, 98, 53, "Nebenzweig · zu Lernziel 2",
      "Der Konflikt in Ihnen selbst",
      "<p>Starker innerer Druck, hohe Verunsicherung, Anspannung. Ohne Handlungsalternativen "
      "reagieren Sie ärgerlich, niedergeschlagen oder ängstlich.</p>"
      "<p><span class='lbl'>Achtung:</span> Dieser Zweig läuft nicht durch die Eskalationsstufen. "
      "Es gibt hier kein Heiss und Kalt und keine Mediation.</p>"
      "<p><span class='lbl'>Ihr Weg:</span> Handlungsalternativen suchen, mit der Berufsbildnerin "
      "besprechen. Bleibt der Konflikt, führt er auf Blatt 9 zu Burnout.</p>", key="f")

p.box(141, 42, 140, 138, "Schritt 4 · Lernziel 3 · K2",
      "Worum geht es im Kern?",
      "<p><span class='lbl'>Verteilungskonflikt.</span> Zwei wollen dieselbe Sache, oder "
      "niemand will sie: dasselbe Auto, das Protokoll, der Spätdienst.</p>"
      "<p><span class='lbl'>Zielkonflikt.</span> Unterschiedliche Ziele: den betreuten Personen "
      "möglichst viel Zeit geben gegen den Dienst pünktlich beenden.</p>"
      "<p><span class='lbl'>Rollenkonflikt</span> in vier Varianten: Die Rolle wird nicht "
      "anerkannt, sie wird zu wenig oder zu stark wahrgenommen, jemand findet sich in ihr nicht "
      "zurecht, oder mehrere beanspruchen dieselbe Rolle.</p>"
      "<p><span class='lbl'>Wahrnehmungskonflikt.</span> Dieselbe Lage wird verschieden gesehen: "
      "Wanduhr gegen Gespräch.</p>"
      "<p><span class='lbl'>Wertekonflikt.</span> Unterschiedliche Überzeugungen darüber, was "
      "richtig ist: früh selbstständig werden gegen stärker schützen.</p>"
      "<p><span class='lbl'>Beziehungskonflikt.</span> Die Chemie stimmt nicht.</p>"
      "<p><span class='lbl'>Nach Tiefe geordnet:</span> Verteilung, Ziel, Beziehung, Identität. "
      "Je tiefer, desto aufwendiger die Lösung.</p>",
      "Rechnen Sie damit, dass eine Situation mehrere Arten zugleich enthält. "
      "Begründen Sie Ihre Zuordnung, statt die eine richtige Antwort zu suchen.")

p.line([(115, 70), (139, 70)], "zwischen<br>Personen", 116, 57, 23)
p.line([(66, 124), (66, 134)], "in einer<br>Person", 68, 124, 22)
p.line([(115, 165), (139, 165)], dashed=True, grey=True)
p.tag(116, 140, 23, "Wer innerlich zerrissen ist, gerät leichter in Konflikte mit anderen.")
pages.append(p)


# ============================ BLATT 4 ==============================
p = Page("b", "Einordnen II", "Block B · Schritte 5 bis 7 · Wie ist das Klima, woher kommt es, wie weit ist es?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="c")

p.box(17, 33, 82, 156, "Schritt 5 · Lernziel 5 · K2",
      "Wie ist das Klima zwischen den Parteien?",
      "<p><span class='lbl'>Heisser Konflikt.</span> Überaktivität, Überempfindlichkeit, "
      "explosive Taktiken, sichtbarer Angriff und sichtbare Verteidigung. Man sucht offen "
      "Verbündete.</p>"
      "<p><span class='lbl'>Kalter Konflikt.</span> Lähmung, hinuntergeschluckte Frustration "
      "und Hassgefühle, indirekte Auseinandersetzung. Nach aussen wirkt alles ruhig.</p>"
      "<p><span class='lbl'>Heiss und kalt</span> beschreiben nicht einzelne Personen, sondern "
      "das Klima zwischen ihnen. Die Organisation wird angesteckt.</p>"
      "<p style='background:#fff;border:0.35mm dashed #1F7A70;border-radius:1.2mm;padding:1.4mm 1.8mm;'>"
      "<span class='lbl'>Zurück zu Schritt 2 auf Blatt 2:</span> Laute Symptome deuten auf einen "
      "heissen Konflikt, leise wie Ironie und Überhören auf einen kalten. Jetzt können Sie Ihre "
      "Liste sortieren.</p>",
      "die erste Handlungskonsequenz. Bei heiss können Sie sofort an Wahrnehmung und Verhalten "
      "arbeiten. Bei kalt müssen Sie die Beteiligten zuerst stärken, damit sie überhaupt "
      "miteinander sprechen.")

p.box(108, 33, 82, 156, "Schritt 6 · Lernziel 6 · K2",
      "Wie ist es dazu gekommen?",
      "<p>Acht Ursachen in Gruppen nach Mullins:</p>"
      "<ul>"
      "<li><b>Veränderungsprozesse</b>, etwa die Umstellung auf offene Arbeit</li>"
      "<li><b>Widersprüchliche Anforderungen</b>, etwa lückenlos dokumentieren und gleichzeitig "
      "präsent sein</li>"
      "<li><b>Begrenzte Ressourcen</b>, ein Bewegungsraum, zwei Gruppen, dieselbe Stunde</li>"
      "<li><b>Unfaire Behandlung</b> wegen Geschlecht, Sprache, Aussehen, Alter, Gesundheit, "
      "Religion oder Herkunft</li>"
      "<li><b>Verletzung des Territoriums</b>, jemand kommt körperlich oder seelisch zu nahe</li>"
      "<li><b>Unklare Rollen und Funktionen</b>, nicht ausdiskutierte Regeln und Abmachungen</li>"
      "<li><b>Mängel in der Organisation</b>, Führungs- und Planungsfehler</li>"
      "<li><b>Menschliche Faktoren</b>, Neid und Eifersucht, Macht und Machtmissbrauch</li>"
      "</ul>",
      "Konflikte in Gruppen haben selten nur eine Ursache. Und: Wer nur nach Ursachen sucht, "
      "findet Schuldige statt Lösungen. Fragen Sie deshalb immer auch nach der Konfliktart.")

p.box(199, 33, 82, 156, "Schritt 7 · Lernziel 8 · K2",
      "Wie weit ist es schon gelaufen?",
      "<p>Glasl beschreibt Eskalation als Abwärtsbewegung mit Sogwirkung.</p>"
      "<p><span class='lbl'>1. Hauptphase, win-win.</span> Streitgegenstand ist die Sache, "
      "Kooperation ist noch möglich.</p>"
      "<p><span class='lbl'>2. Hauptphase, win-lose.</span> Streitgegenstand ist die Beziehung. "
      "Gerüchte, öffentliche Angriffe, Verbündete, Drohungen.</p>"
      "<p><span class='lbl'>3. Hauptphase, lose-lose.</span> Ziel ist nur noch die gegenseitige "
      "Zerstörung, eigener Schaden wird in Kauf genommen.</p>"
      
      "Sagen Sie <b>Phase</b> für eine der drei Ebenen und <b>Stufe</b> für eine der neun. Die Stufen sind nicht trennscharf, sie gehen ineinander über. Je tiefer, desto weniger können Sie selbst steuern. Dieser Schritt ist das Scharnier: "
      "Bis hierher haben Sie beschrieben, ab jetzt entscheiden Sie.")

p.line([(99, 100), (106, 100)])
p.line([(190, 100), (197, 100)])
pages.append(p)


# ============================ BLATT 5 ==============================
p = Page("c", "Entscheiden", "Zwei Weichen · Wer kann hier noch etwas ausrichten, und in welcher Rolle sind Sie?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="b", nxt="weiter auf Blatt 6 &#8594;", nxt_key="c")

p.gate(17, 69, 76, 82, "Weiche 1 · nach Schritt 7",
       "Wer kann hier noch etwas ausrichten?",
       "<p>Ordnen Sie die Situation einer Stufe zu und lesen Sie rechts, was daraus folgt.</p>"
       "<p><b>Stufe 1 bis 3</b><br>Selbsthilfe ist möglich, allenfalls mit geringer "
       "Unterstützung.</p>"
       "<p><b>Stufe 4 bis 7</b><br>Es braucht eine externe Instanz.</p>"
       "<p><b>Stufe 7 bis 9</b><br>Nur noch ein Machteingriff von oben.</p>")

p.box(112, 49, 68, 26, "Ausgang 1", "Sie handeln selbst",
      "<p>Stufe 1 bis 3. Alles, was auf den Blättern 6 bis 8 folgt, ist jetzt Ihr Werkzeug.</p>")
p.jump(112, 89, 68,
       "<b>Ausgang 2: externe Instanz</b>Stufe 4 bis 7. Sie erkennen den Bedarf und melden ihn "
       "weiter. Weiter auf Blatt 8, Kasten Mediation.", key="d")
p.stop(112, 133, 68, 39, "Ausgang 3: Machteingriff von oben",
       "Stufe 7 bis 9. Hier hilft nur noch eine Machtinstanz wie Gericht oder Polizei. "
       "Konfliktgespräch und Gewaltfreie Kommunikation greifen auf dieser Stufe nicht mehr. "
       "Genau deshalb lohnt sich frühes Handeln.", key="e")

p.gate(188, 74, 93, 74, "Weiche 2 · aus Lernziel 12",
       "Sind Sie selbst Konfliktpartei?",
       "<p><b>Ja.</b> Dann nehmen Sie die Lage verzerrt wahr und werden vom Gegenüber immer als "
       "Partei gesehen. Holen Sie eine neutrale dritte Person dazu, auf der ersten Ebene genügt "
       "eine unbeteiligte Kollegin.</p>"
       "<p><b>Nein.</b> Dann können Sie moderieren.</p>"
       "<p><b>Der Konflikt läuft unter den betreuten Personen.</b> Dann nehmen Sie ihn nicht ab. "
       "Sie begleiten, unterstützen, moderieren. Greifen Sie zu früh ein, verhindern Sie den "
       "Lernprozess.</p>")


p.el("jump", 188, 158, 93, 34,
     "<b>Warum zwei Weichen?</b>Die erste sagt Ihnen, <i>ob</i> Sie überhaupt noch etwas tun "
     "können. Die zweite sagt Ihnen, <i>in welcher Rolle</i> Sie es tun. Wer diese beiden Fragen "
     "überspringt, führt Gespräche, die nichts bringen, oder mischt sich dort ein, wo eine andere "
     "Person zuständig wäre.", "c")
p.line([(93, 90), (110, 62)])
p.line([(93, 110), (110, 104)])
p.line([(93, 130), (110, 152)])
p.line([(180, 62), (186, 84)])

pages.append(p)


# ============================ BLATT 6 ==============================
p = Page("c", "Ihre Haltung und die Sprache", "Block C · Schritte 8 und 9 · Wie Sie in Konflikte gehen, und woran Sie die zwei Sprachmuster erkennen", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="c", nxt="weiter auf Blatt 7 &#8594;", nxt_key="c")


p.box(17, 40, 130, 112, "Schritt 8 · Lernziel 7 · K2",
      "Wie gehen Sie selbst in Konflikte?",
      "<p><b>Konfliktscheu.</b> Befürchtet zu verletzen oder verletzt zu werden, unterdrückt "
      "Gefühle, zieht sich zurück.</p>"
      "<p><b>Konfliktfähig.</b> Nimmt Konflikte früh wahr, kann Anliegen ausdrücken, ohne zu "
      "verschlimmern, kennt Klärungswege und die eigenen Grenzen. Das ist das Ziel, es liegt "
      "in der Mitte.</p>"
      "<p><b>Streitlustig.</b> Befürchtet, für feige gehalten zu werden, handelt offensiv, "
      "nimmt Verletzungen in Kauf.</p>",
      "Ihre Haltung ist nicht in Stein gemeisselt und kann im Betrieb anders sein als zu Hause. "
      "Wer scheu ist, verschleppt das Gespräch. Wer streitlustig ist, eskaliert es.")


p.box(155, 40, 126, 112, "Schritt 9 · Lernziel 9 · K1",
      "Wie wird gesprochen?",
      "<p>Rosenberg nimmt zwei Tiere als Bild für zwei Muster.</p>"
      "<p><span class='lbl'>Wolf.</span> Bewertet und interpretiert, ist bereit anzugreifen oder "
      "sich zu verteidigen, fordert, nimmt Kritik persönlich. Wölfisch ist der misslungene "
      "Versuch, ein unbewusstes Bedürfnis auszudrücken.</p>"
      "<p><span class='lbl'>Giraffe.</span> Trennt Beobachtung und Bewertung, nimmt Gefühle und "
      "Bedürfnisse wahr, wünscht und bittet, hört einfühlsam heraus.</p>"
      "<p><span class='lbl'>Woran Sie es erkennen.</span> Wölfisch: Bewertung, Interpretation, "
      "Vorwurf, rhetorische Frage, Verallgemeinerung, Forderung. Giraffisch: Beobachtung ohne "
      "Bewertung, benanntes Gefühl, benanntes Bedürfnis, Bitte.</p>")

p.line([(147, 96), (153, 96)])
p.el("tag", 17, 158, 264, 12,
     "<b>Warum die Haltung vor der Sprache steht:</b> Wer konfliktscheu ist, verschleppt das "
     "Gespräch, und wer streitlustig ist, eskaliert es. Erst wenn Sie wissen, wie Sie selbst in "
     "Konflikte gehen, nützen Ihnen die Werkzeuge auf den nächsten Blättern etwas.")
pages.append(p)

# ============================ BLATT 7 ==============================
p = Page("c", "Die Sprache anwenden", "Block C · Schritte 10 bis 12 · Warum die Giraffensprache wirkt, wie Sie sie formulieren und wie Sie sich im Gespräch verhalten", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="c", nxt="weiter auf Blatt 8 &#8594;", nxt_key="c")

p.box(17, 32, 84, 132, "Schritt 10 · Lernziel 10 · K2",
      "Warum wirkt das so?",
      "<p><span class='lbl'>Der Kern.</span> Was Ihr Gegenüber sagt, ist der <b>Auslöser</b> "
      "Ihrer Gefühle, nicht die <b>Ursache</b>. Die Ursache liegt in Ihnen. Das zu erkennen, "
      "nimmt dem Konflikt den Zündstoff.</p>"
      "<p><span class='lbl'>Beim Gegenüber.</span> Es muss sich nicht verteidigen, sondern kann "
      "erklären, was es braucht.</p>"
      "<p>Das Gespräch kommt von der emotionalen auf die Sachebene, die Spirale von Vorwurf und "
      "Gegenvorwurf wird unterbrochen.</p>"
      "<p><span class='lbl'>Wichtig.</span> Jemanden verstehen zu können heisst nicht, ihm Recht "
      "zu geben. Giraffensprache ist kein Nachgeben.</p>")

p.box(107, 32, 84, 132, "Schritt 11 · Lernziel 11 · K3",
      "Wie sagen Sie es?",
      "<p>Die vier Schritte mit ihren Leitfragen:</p>"
      "<p><b>1. Beobachtung.</b> Was habe ich beobachtet? Beschreiben ohne bewerten.</p>"
      "<p><b>2. Gefühl.</b> Welche Gefühle löst das bei mir aus?</p>"
      "<p><b>3. Bedürfnis.</b> Welches ist mein Bedürfnis?</p>"
      "<p><b>4. Bitte.</b> Welche Bitte habe ich an dich?</p>"
      "<p><span class='lbl'>Drei Regeln.</span> Die Beobachtung kommt ohne Bewertung aus. Beim "
      "Gefühl muss ein echtes Gefühl stehen, «ich fühle mich nicht ernst genommen» ist eine "
      "Interpretation. Die Bitte ist konkret, erfüllbar und keine Forderung.</p>"
      "<p><span class='lbl'>Schlussprüfung.</span> Kommt die Botschaft ohne Vorwurf aus? Weiss "
      "das Gegenüber, was es tun soll? Darf es Nein sagen?</p>")

p.box(197, 32, 84, 132, "Schritt 12 · Lernziel 12 · K2",
      "Wie verhalten Sie sich im Gespräch?",
      "<p><span class='lbl'>Zwei Werkzeuge.</span> Aktives Zuhören und Ich-Botschaften.</p>"
      "<p><span class='lbl'>Der Aufbau einer Ich-Botschaft.</span> Konkretes Verhalten "
      "beschreiben statt die Person, die Folgen schildern, die eigenen Gefühle benennen, die "
      "Erwartung nennen.</p>"
      "<p><span class='lbl'>Hilfreich.</span> Klar sprechen, ruhig bleiben, keine Warum-Fragen "
      "stellen, Konflikte nicht verschleppen.</p>",
      "Schritte 9 bis 11 sind die Sprache im Gespräch, Schritt 12 ist das Verhalten drumherum. "
      "Beides zusammen ergibt erst ein Gespräch, das trägt.")

p.line([(101, 96), (106, 96)])
p.line([(191, 96), (196, 96)])
p.el("tag", 17, 170, 264, 12,
     "<b>Reihenfolge im Kopf behalten:</b> zuerst erkennen, wie gesprochen wird (Blatt 6), dann "
     "verstehen, warum es wirkt, dann selbst formulieren. Ohne den mittleren Schritt bleibt die "
     "Gewaltfreie Kommunikation eine Formel, die man auswendig lernt.")
pages.append(p)

# ============================ BLATT 8 ==============================
p = Page("c", "Zur Vereinbarung kommen", "Schritt 13, Weiche 3 und Schritt 14 · Das Gespräch führen, und was gilt, wenn es nicht trägt", 8, T)
p.strips(prev="&#8592; von Blatt 7", prev_key="c", nxt="weiter auf Blatt 9 &#8594;", nxt_key="e")

p.box(17, 35, 112, 152, "Schritt 13 · Lernziel 14 · K2",
      "Wie kommen Sie zu einer Vereinbarung?",
      "<p><span class='lbl'>Voraussetzung.</span> Alle Beteiligten müssen ein Interesse daran "
      "haben, den Konflikt beizulegen.</p>"
      "<p><b>1. Das Problem benennen.</b> Um welchen Konflikt geht es? Alle schildern, was sie "
      "stört.</p>"
      "<p><b>2. Standpunkte klären.</b> Welche Bedürfnisse stehen zur Debatte? Jede Seite legt "
      "Sicht, Interessen und Bedürfnisse offen.</p>"
      "<p><b>3. Gemeinsame Ziele bestimmen.</b> Welche Ziele sollen erreicht werden?</p>"
      "<p><b>4. Wünsche formulieren.</b> Konkret, bedürfnisorientiert und in der Ich-Form. Die "
      "anderen nehmen Stellung.</p>"
      "<p><b>5. Lösungsvorschläge sammeln.</b> Alle machen mit, auch die Zurückhaltenden. Noch "
      "nicht bewerten.</p>"
      "<p><b>6. Verhandeln und entscheiden.</b> Worauf können sich alle einigen?</p>"
      "<p><span class='lbl'>Zwei Schritte ergänzen,</span> sonst verpufft die Vereinbarung: "
      "Wer macht was bis wann, und wann überprüfen wir das Ergebnis?</p>"
      "<p><span class='lbl'>Ihre Rolle als Gesprächsleitung.</span> Möglichst neutral bleiben, "
      "alle einbeziehen, die Gruppe in ihren Ideen begleiten. Es soll keine Sieger und "
      "Besiegten geben.</p>")

p.gate(137, 40, 48, 44, "Weiche 3 · nach Schritt 13",
       "Hat das Gespräch getragen?",
       "<p>Prüfen Sie das nicht im Gefühl, sondern am vereinbarten Termin.</p>")

p.box(137, 96, 48, 45, "ja", "Lösung erproben",
      "<p>Die Lösung wird eine festgelegte Zeit erprobt und danach überprüft: Was bewährt sich, "
      "was nicht, muss der Weg geändert werden?</p>")

p.jump(137, 153, 48,
       "<b>Und dann zurück an den Anfang</b>Zurück in den Rahmen Prävention auf Blatt 2. Ein "
       "gelöster Konflikt klärt eine Frage, die im Betrieb offen war.", key="praev")

p.box(199, 31, 82, 160, "Schritt 14 · Lernziel 13 · K2",
      "Wer hilft von aussen, und wie läuft das?",
      "<p><span class='lbl'>Was Mediation ist.</span> Eine aussöhnende Vermittlung durch eine "
      "aussenstehende, neutrale Person. Sie entscheidet nicht, sondern wacht über das Verfahren "
      "und die Regeln und sorgt dafür, dass alle zu Wort kommen.</p>"
      "<p><span class='lbl'>Wann sie nötig ist.</span> Wenn die Beteiligten den Konflikt lösen "
      "wollen, es allein aber nicht mehr schaffen, oder wenn das Konfliktgespräch gescheitert ist "
      "und weiterhin Interesse an einer Lösung besteht. Auf den Stufen 5 bis 7 ist sie die "
      "angezeigte Form.</p>"
      "<p><span class='lbl'>Die sechs Schritte.</span> Erkennen und benennen, definieren, "
      "Lösungsvorschläge sammeln, entscheiden, Beiträge festlegen mit wer macht was bis wann, "
      "Lösung zu einem Termin bewerten.</p>"
      "<p style='background:#fff;border:0.35mm dashed #C0761E;border-radius:1.2mm;padding:1.4mm 1.8mm;'>"
      "<span class='lbl'>Hierher führt auch</span> der zweite Ausgang von Weiche 1 auf Blatt 5, "
      "Stufe 4 bis 7.</p>",
      "Sie führen als Fachperson Betreuung selbst keine Mediation durch. Sie erkennen, wann eine "
      "nötig wird, und melden das weiter.", key="d")

p.line([(129, 60), (135, 60)])
p.line([(161, 84), (161, 94)], "ja", 163, 85, 12)
p.line([(185, 60), (197, 60)], "nein", 185, 52, 12)
p.line([(161, 141), (161, 151)])
pages.append(p)


# ============================ BLATT 9 ==============================
p = Page("e", "Wenn nichts geschieht, und die Analyse", "Block E und die Klammer · Schritte 15 und 16 · Folgen des Nichthandelns und das Analyseraster", 9, T)
p.strips(prev="&#8592; von Blatt 8", prev_key="e")

p.box(17, 37, 96, 110, "Schritt 15 · Lernziel 15 · K2",
      "Was passiert, wenn der Konflikt liegen bleibt?",
      "<p><span class='lbl'>Zuerst schleichend.</span> Verwirrung, geringere Leistungsfähigkeit, "
      "vergeudete Ressourcen, Stagnation und Resignation, Stress, Rückzug.</p>"
      "<p><span class='lbl'>Mobbing.</span> Feindselige Handlungen, die systematisch erfolgen, "
      "sich wiederholen, länger andauern und auf eine unterlegene Person zielen. In der Gruppe "
      "zeigt es sich als Eliminierung: Diffamierung, Intrige, Spott, Schweigen, Ignoranz, "
      "Gewalt.</p>"
      "<p><span class='lbl'>Burnout.</span> Keine Krankheit, sondern ein Berufsphänomen. "
      "Erschöpfung, Distanz oder Zynismus gegenüber der Arbeit, das Gefühl, beruflich nichts "
      "mehr zu bewirken.</p>"
      "<p><span class='lbl'>Wohin Sie sich wenden.</span> Berufsbildnerin, Institutionsleitung "
      "oder die Beratungsstelle Ihrer Schule.</p>")

p.el("jump", 17, 159, 96, 26,
     "<b>Dieser Abzweig geht überall ab</b>Nicht erst am Schluss: An jedem Punkt der Kette, an "
     "dem nicht gehandelt wird, führt der Weg hierher. Burnout hängt am Nebenzweig von Blatt 3, "
     "Mobbing an der Eliminierung rechts.", "e")

p.box(125, 53, 156, 116, "Schritt 16 · Lernziel 16 · K4",
      "Was ist hier eigentlich los? Die Analyse",
      "<p>Analysieren heisst zerlegen, verknüpfen und begründen, nicht zuordnen. Dieser Schritt "
      "steht nicht neben der Kette, er benutzt sie als Werkzeugkasten.</p>"
      "<p><span class='lbl'>Ebene 1, die Person.</span> Wo liegt die Differenz im Wahrnehmen, "
      "Denken, Fühlen oder Wollen? Welches Verhalten folgt daraus? Was kommt beim Gegenüber an? "
      "Dazu brauchen Sie die Schritte 1 bis 5.</p>"
      "<p><span class='lbl'>Ebene 2, die Gruppe.</span> Welche der sieben Verhaltensweisen zeigt "
      "sie? <b>Vermeidung</b> hält alles an der Oberfläche. <b>Eliminierung</b> schliesst aus. "
      "<b>Unterdrückung</b> setzt die Mehrheit durch, gegen das Empfinden der anderen. "
      "<b>Zustimmung</b> sieht gleich aus, aber die anderen sind einverstanden. <b>Allianz</b> "
      "ist ein Zweckbündnis, der Konflikt ist nur zurückgestellt. <b>Kompromiss</b> heisst "
      "gegenseitige Zugeständnisse. <b>Integration</b> spricht offen an, alle erarbeiten die "
      "Lösung, sie wird selten praktiziert.</p>"
      "<p><span class='lbl'>Ebene 3, die Haltung.</span> Konfliktscheu, konfliktfähig oder "
      "streitlustig? Dazu brauchen Sie Schritt 8.</p>"
      "<p><span class='lbl'>Zwei feine Unterschiede</span> entscheiden über die Qualität Ihrer "
      "Analyse: Zustimmung und Unterdrückung sehen gleich aus und unterscheiden sich im Erleben "
      "der Beteiligten. Dasselbe gilt für Kompromiss und faulen Kompromiss.</p>", key="f")

pages.append(p)


# Nur beim direkten Aufruf schreiben. Ohne diese Klammer legt schon ein blosser
# Import die HTML im gerade aktuellen Ordner ab – auch dort, wo sie nichts zu
# suchen hat.
if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_lernende.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
