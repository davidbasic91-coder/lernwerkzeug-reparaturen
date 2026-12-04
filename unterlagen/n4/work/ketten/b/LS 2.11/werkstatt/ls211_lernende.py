# -*- coding: utf-8 -*-
"""LS 2.11 Lernendenset: sieben Blaetter, eine Kette fuer Kind und MmB."""
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 7
pages = []

Page.BAND = ("<b>Rahmen um alles: Ein Team verantwortet seine Dienstleistung gemeinsam, jede Person "
             "bleibt für ihre Aufgaben selbst verantwortlich.</b> Auch Lernende gehören zum Team. "
             "[Careum S. 11 bis 14]")
Page.FOOT_L = ("LS 2.11 · Zusammenarbeit im Team und aktive Beteiligung am Austausch · "
               "HK d1 (Kind und MmB)")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:9pt; line-height:1.28; }
.wbar b { font-size:9.6pt; }
.klam { border:0.7mm solid #767676; border-radius:1.8mm; background:#F0F0F0; padding:1.8mm 2.4mm;
        font-size:9pt; line-height:1.28; color:#2a2a2a; }
.klam b { font-size:9.6pt; }
.aft { font-size:10pt; line-height:1.33; margin-top:2mm; }
.aft p { margin:0 0 1.6mm 0; }
.aft p:last-child { margin-bottom:0; }
.aft .lbl { font-weight:700; color:var(--dk); }
.erg { font-weight:700; color:#A8402F; border:0.3mm dashed #A8402F; border-radius:1mm;
       padding:0 1.2mm; white-space:nowrap; }
.box > .bd:empty { display:none; }
.nach { background:#fff; border:0.35mm dashed var(--ln); border-radius:1.2mm; padding:1.4mm 1.8mm; }
"""

ERG = "<span class='erg'>ergänzen</span>"

# ----------------------------------------------------------------- Titel (Leitfragen)
Q1 = "Ist das bei Ihnen ein Team oder erst eine Gruppe?"
Q2 = "Woran liegt es, dass die Zusammenarbeit im Team gelingt?"
Q3 = "Wer bringt im Team welchen Beitrag, und welche Rolle fehlt?"
Q4 = "Was heisst das für Sie als Teammitglied?"
Q5A = "Welche zwei Aufgaben hat eine Leitung?"
Q5B = "Wie führt eine Leitung, und was löst das im Team aus?"
Q5C = "Wo wirken in einem Team Macht und Hierarchie?"
Q5D = "Wie wird Macht ausgeübt?"
Q5E = "Wie arbeiten Sie mit der Leitung zusammen?"
Q6 = "Wer begleitet wen, und mit welchem Ziel?"
QW = "Wo würden Sie in Ihrem Betrieb welche Form der Begleitung nutzen?"
QM = "Wie sieht Ihr Mindmap aus?"
Q7A = "Wie bringen Sie einen eigenen Fall in eine Intervision ein?"
Q7B = "Wie läuft die Runde ab, und was steht in Ihrer Fallbeschreibung?"
Q7C = "Zurück zur Leitfrage"

Page.REG = {
    Q1: ("auge", None), Q2: ("personen", None), Q3: ("schichten", None), Q4: ("waage", None),
    Q5A: ("hand", None), Q5B: ("hand", None), Q5C: ("hand", None), Q5D: ("hand", None),
    Q5E: ("hand", None), Q6: ("sprechen", None), QW: ("weiche", None), QM: ("sprechen", None),
    Q7A: ("mediation", None), Q7B: ("mediation", None), Q7C: ("frage", None),
}


def dw(w):
    """Breite eines Diagramms in einem Kasten der Breite w."""
    return w - 5.6


def aft(html):
    return f'<div class="aft">{html}</div>'


# ================================ BLATT 1 · UEBERSICHT ======================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.11 · sieben Schritte, eine Weiche für die Praxis · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, nr, titel, sub, blatt, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.8, ln, 1.9)
    inner = (f'<div style="background:{ln};color:#fff;font-size:7pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>SCHRITT {nr}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.8pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:7.6pt;line-height:1.2;margin-top:.7mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


p.el("rowlab", 9, 26, 270, 5,
     "Der Weg in sieben Schritten · von links nach rechts, Blatt für Blatt")
PITCH, TW = 39.4, 33.5
X = [9 + i * PITCH for i in range(7)]
R1 = [(1, "Team oder Gruppe?", "Gruppenstruktur, gemeinsames Ziel, Wir-Gefühl", "2", "a", "auge"),
      (2, "Was trägt die Zusammenarbeit?", "acht Faktoren, Beispiele", "2", "a", "personen"),
      (3, "Wer bringt welchen Beitrag?", "neun Teamrollen nach Belbin", "3", "b", "schichten"),
      (4, "Was heisst das für Sie?", "Platz, Rolle, Beitrag", "3", "b", "waage"),
      (5, "Führung und Macht", "Kind: Führungstypen. MmB: Macht und Hierarchie", "4 oder 5", "f", "hand"),
      (6, "Wer begleitet wen?", "Supervision, Intervision, Coaching", "6", "d", "sprechen"),
      (7, "Intervision durchführen", "eigener Fall, feste Rollen", "7", "d", "mediation")]
for x, (nr, t, s, bl, k, ic) in zip(X, R1):
    kach(x, 31, TW, 31.5, nr, t, s, bl, k, ic)
for x in X[:-1]:
    p.line([(x + TW + 0.3, 47), (x + PITCH - 0.4, 47)])

# Weiche W1: Seitenarm von Schritt 6, Linie nur zu Kachel 6
p.el("wbar", 126, 69, 153, 22.5,
     "<b>Weiche W1 · Blatt 6 · Einordnung für die Praxis, nach Schritt 6</b><br>Welche Form der "
     "Begleitung passt in Ihrem Betrieb zu welcher Frage? Der Weg zu Schritt 7 läuft für alle "
     "unverändert weiter.")
p.line([(X[5] + TW / 2, 62.9), (X[5] + TW / 2, 68.6)])
p.el("klam", 9, 69, 113, 22.5,
     "<b>Klammer · Der Fall</b><br>Ein erfundener Fall begleitet Sie durch alle Schritte (Kind: Kita, "
     "MmB: Wohngruppe). Am Anfang beantworten Sie die Leitfrage spontan, am Schluss nochmals mit "
     "Fachbegriffen (Blatt 7).")

p.raw(9, 97, 270, 43, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.8mm;height:100%;background:#fff;">
  <div style="font-size:10.4pt;font-weight:700;margin-bottom:1.2mm;">So lesen Sie diese sieben Blätter</div>
  <div style="font-size:9.4pt;line-height:1.32;">
  Aneinandergelegt ergeben die Blätter 2 bis 7 einen durchgehenden Weg. Farbige Kästen sind
  Schritte. Der schwarz umrandete Kasten ist eine <b>Weiche</b>: Dort ordnen Sie für die Praxis
  ein, der Weg läuft für alle weiter. Gestrichelte Kästen sind Hinweise oder Rückbezüge, ein
  grauer gestrichelter Pfeil zeigt einen Rückbezug und keinen Ablauf. Über allen Blättern läuft
  das sandfarbene Band mit dem Rahmen.<br>
  <b>Die Farben:</b> blau Team erkennen, petrol Rollen einordnen, violett Führung und Macht,
  orange Begleitung, grau Übersicht und Fall.<br>
  <b>Kind und MmB:</b> Schritt 5 gibt es in zwei Fassungen. Kind liest Blatt 4 und überspringt
  Blatt 5, MmB liest Blatt 5 und überspringt Blatt 4. Was nur für eine Fachrichtung gilt, steht
  mit «Kind:» oder «MmB:».<br>
  <b>«ergänzen»</b> heisst: Dazu sagt das Lehrmittel nichts. Das bleibt offen und wird ergänzt,
  nicht erfunden.</div>
</div>""")

ALLTAG = [("Ist das ein Team oder erst eine Gruppe?", "Gemeinsames Ziel, einzelne Aufgaben, Wir-Gefühl."),
          ("Wer bringt hier welchen Beitrag, und welche Rolle fehlt?", "Position, Rolle, Teamrolle."),
          ("Wer führt hier, und wo wirkt Macht?",
           "Kind: Führungstyp und Reaktion des Teams. MmB: Form der Macht und Herrschaftstyp."),
          ("Wer begleitet wen?",
           "Supervision (von aussen), Intervision (unter Kolleginnen), Coaching (Hilfe zur Selbsthilfe)."),
          ("Was ist mein nächster Schritt als Teammitglied?", "Ein Satz aus Schritt 4.")]
cards = ""
for n, (t, s) in enumerate(ALLTAG, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.8mm 2.2mm;">'
              f'<div style="font-size:10.2pt;font-weight:700;line-height:1.12;">{n}. {t}</div>'
              f'<div style="font-size:9.4pt;line-height:1.26;margin-top:.9mm;">{s}</div></div>')
p.raw(9, 150, 270, 36, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 40mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.8mm 2.2mm;">
    <div style="font-size:10.4pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:8.6pt;line-height:1.24;margin-top:.9mm;">Die Kette ist Ihr Lerngerüst.
    Im Betrieb bleiben Ihnen diese fünf Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ================================ BLATT 2 · TEAM ERKENNEN ===================
p = Page("a", "Team erkennen",
         "Block A · Schritte 1 und 2 · Ist das ein Team, und woran liegt es, dass die Zusammenarbeit gelingt?",
         2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")
cA = PAL["a"][0]
W1_, W2_ = 118, 133
p.box(17, 29, W1_, 165.5, "Schritt 1 · Lernziel 1 · K2", Q1,
      "<p>Ein Team ist ein soziales Gebilde, das über längere Zeit besteht. Die Mitglieder stehen in "
      "einem mehr oder weniger intensiven Austausch, und daraus entsteht eine <b>Struktur</b>. "
      "Ein Team ist <b>mehr als eine Gruppe</b>:</p>",
      "Ihre Einschätzung «Team oder Gruppe» für einen Betrieb, begründet mit gemeinsamem Ziel, "
      "einzelnen Aufgaben und Wir-Gefühl. Und drei Wörter, die Sie jetzt auseinanderhalten: "
      "<b>Position</b> (der Platz), <b>Rolle</b> (die Erwartung an diesen Platz), "
      "<b>Status</b> (die Wertschätzung).",
      dia=I.dia_gruppe_team(dw(W1_), cA) + aft(
          "<p><span class='lbl'>Position.</span> Wie eine Position zustande kommt oder sich ändert, "
          f"steht nicht im Lehrmittel: {ERG}</p>"
          "<p><span class='lbl'>MmB:</span> Das Lehrmittel Heilerziehungspflege nennt als Kennzeichen "
          "von Teamwork unter anderem das gemeinsame Ziel, klare Regeln, Klarheit bei "
          "Führungsstrukturen und Mitverantwortung, den Wechsel von Moderationsaufgaben und offene "
          "Kommunikation (HEP 1 S. 625). Geteilt wird die Verantwortung für die Zielerreichung "
          "(HT 2 S. 384); das eigene Handeln am Menschen lässt sich nicht teilen (HEP 1 S. 625).</p>"))

p.box(147, 29, W2_, 165.5, "Schritt 2 · Lernziel 2 · K2", Q2,
      "<p>Teamarbeit ist die kooperative, zielorientierte Arbeit von Fachleuten, die gemeinsam an "
      "einer definierten, komplexen Aufgabe arbeiten, unterschiedliches Fachwissen einbringen und "
      "sich an gemeinsam festgelegte Regeln halten (Gellert und Nowak 2010).</p>"
      "<p>Gelingt die Aufgabenverteilung, lassen sich komplexe Aufgaben besser lösen, es entsteht "
      "mehr kreatives Denken, gemeinsame Entscheidungen werden eher akzeptiert, und die Mitglieder "
      "nutzen die Ressourcen der anderen. Acht Faktoren machen das aus:</p>",
      "Drei Faktoren mit je einem Beispiel aus einer Kita oder Wohngruppe (auch erfunden, ohne "
      "Namen), an denen Sie erkennen, ob die Zusammenarbeit trägt. Und die offene Frage: Wer bringt "
      "in diesem Team welchen Beitrag ein?",
      dia=I.dia_zeilen(dw(W2_), cA, [
          ("Gemeinsames Ziel", "Je klarer Aufgaben und Ziele, desto besser erreichbar.", None),
          ("Klare, offene Kommunikation", "Informationen und Erfahrungen werden weitergegeben.", None),
          ("Feedback, Konfliktlösung", "Rückmeldung geben; welche Strategien gemeint sind, steht nicht im Text:", "ergänzen"),
          ("Konstruktive Regeln", "Alle halten sie ein und reflektieren sie immer wieder.", None),
          ("Teamfähigkeit", "Alle tauschen sich konstruktiv aus und unterstützen einander.", None),
          ("Passende Aufgabenverteilung", "Jedes Mitglied bringt seine Kompetenzen ein.", None),
          ("Sach- und Beziehungsebene", "Die Trennung erleichtert Auseinandersetzungen; wie, erklärt der Text nicht:", "ergänzen"),
          ("Teamfördernde Betriebskultur", "Gestaltungsspielraum und Rahmenbedingungen für selbstgesteuertes Kooperieren.", None),
      ], cols=2, fs=2.65, stack=True) + aft(
          "<p><span class='lbl'>Beschreibung, keine Messlatte.</span> Das Lehrmittel nennt kein "
          "Verfahren, ein Team an diesen Faktoren zu messen.</p>"
          "<p><span class='lbl'>MmB:</span> Das Gruppenklima muss dem Bedürfnis nach Sicherheit, "
          "Schutz und Geborgenheit Rechnung tragen; emotionaler Rückhalt und Solidarität stützen "
          "Arbeitsmotivation und Gesundheit (HEP 1 S. 625). Kommunikationsregeln unter anderem: "
          "Ich-Botschaften senden, Respekt zeigen, zuhören, aussprechen lassen, auf «Killerphrasen» "
          "verzichten, die Sachebene betonen (HT 2 S. 385).</p>"))
p.line([(135, 100), (145, 100)])
pages.append(p)

# ================================ BLATT 3 · ROLLEN EINORDNEN ================
p = Page("b", "Rollen einordnen",
         "Block B · Schritte 3 und 4 · Wer bringt welchen Beitrag, und was heisst das für Sie?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a",
         nxt="weiter: Kind auf Blatt 4, MmB auf Blatt 5 &#8594;", nxt_key="f")
cB = PAL["b"][0]
W3, W4 = 170, 81
p.box(17, 29, W3, 119, "Schritt 3 · Lernziel 3 · K2", Q3,
      "<p>Der Psychologe Meredith Belbin untersuchte in den 1970er-Jahren, wie sich die "
      "Zusammensetzung eines Teams aus unterschiedlichen Persönlichkeitstypen auf dessen "
      "Effektivität auswirkt, und fand <b>neun Teamrollen</b>. Sie verteilen sich auf drei "
      "Kategorien:</p>",
      "Drei Teamrollen, je in einem Satz mit ihrem Beitrag (MmB: mit der Kategorie), und die "
      "Fähigkeit, in einer Szene zu sagen, welche Rolle besetzt ist. Beim Sechs-Rollen-Modell auch: "
      "woran man eine fehlende Rolle erkennt.",
      dia=I.dia_belbin(dw(W3), cB) + aft(
          "<p>Das Wissen um die eigenen und die Rollen anderer ermöglicht eine realistische "
          "Erwartung an Stärken und erlaubte Schwächen und kann Konflikten vorbeugen "
          "(EuE S. 764 bis 766). <span class='lbl'>Was Sie tun, wenn eine Rolle fehlt:</span> "
          f"das Modell sagt dazu nichts, {ERG}</p>"))

p.stop(17, 153.5, W3, 41.5, "Zusatz, nur im Careum-Band und nicht im Lernziel: sechs Rollen nach Gellert und Nowak",
       "<table style='width:100%;border-collapse:collapse;font-size:8.6pt;line-height:1.2;margin-top:.6mm;'>"
       "<tr><td style='padding:.35mm 1.4mm .35mm 0;width:44mm;'><b>Rolle</b></td>"
       "<td style='padding:.35mm 0;'><b>Signal bei Fehlen der Rolle</b></td></tr>"
       "<tr><td><b>Leiter/Moderatorin</b></td><td>Orientierungslosigkeit, offene oder heimliche Machtkämpfe</td></tr>"
       "<tr><td><b>Umsetzer/Koordinatorin</b></td><td>viele nicht zu Ende geführte Wege, kein klarer Aktionsplan</td></tr>"
       "<tr><td><b>Kreativer Ideengeber</b></td><td>fehlende innovative Kraft, Denkblockaden</td></tr>"
       "<tr><td><b>Vernetzerin</b></td><td>keine Impulse von aussen, das Team «verkauft» sich schlecht</td></tr>"
       "<tr><td><b>Teamarbeiter</b></td><td>emotionale Kälte, mangelhaftes Wir-Gefühl, Fluktuation</td></tr>"
       "<tr><td><b>Detailarbeiter/Vollenderin</b></td><td>viele halbfertige Entwürfe, Flüchtigkeitsfehler</td></tr>"
       "</table>", key="b")

p.box(199, 29, W4, 99, "Schritt 4 · Lernziel 4 · K2", Q4,
      "<p>Position und Rolle aus Schritt 1 gehören mit den Teamrollen aus Schritt 3 zusammen: Sie "
      "zeigen, wo Ihr Platz ist, was man dort von Ihnen erwartet und was Sie beitragen können.</p>"
      "<p><span class='lbl'>Dreimal Rolle, nicht verwechseln:</span> Rolle (Erwartung, Blatt 2), "
      "Teamrolle (Belbin, Blatt 3), Rolle in der Runde (Intervision, Blatt 7).</p>"
      "<p><span class='lbl'>Grenze des Modells:</span> Die eigene Rolle offenzulegen setzt "
      "Selbstreflexion und Vertrauen voraus (EuE S. 766).</p>",
      "Ein eigener Satz: Was Sie als Teammitglied künftig tun oder lassen, weil Sie Ihre Position, "
      "die Erwartungen an Ihre Rolle und Ihren möglichen Beitrag nach Belbin auseinanderhalten.")
p.el("jump", 199, 174, 81, 20.5,
     "<b>Zurück zu Schritt 1 auf Blatt 2</b>Die Wörter Position und Rolle aus Schritt 1 gehen mit "
     "hinein. Sie zeigen, wo Ihr Platz ist und was man dort von Ihnen erwartet.", "b")
p.line([(187, 70), (197, 70)])
p.line([(239.5, 128.4), (239.5, 173.4)], dashed=True, grey=True)
pages.append(p)

# ================================ BLATT 4 · FUEHRUNG (KIND) =================
p = Page("f", "Führung, Fassung Kind",
         "Block C · Schritt 5 · Wie führt eine Leitung, und was löst das im Team aus?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b",
         nxt="Kind: weiter auf Blatt 6, Blatt 5 überspringen &#8594;", nxt_key="d")
cF = PAL["f"][0]
WA, WB = 118, 133
p.box(17, 46, WA, 99, "Schritt 5 · kein eigenes Lernziel · Kind", Q5A,
      "<p>Leitung umfasst planen, entscheiden, organisieren und führen. Die Führung stellt hohe "
      "Anforderungen an die soziale Kompetenz: Eine Leitung muss leistungs- und sozialbezogene "
      "Aspekte ihrer Rolle berücksichtigen. Man spricht von zwei Funktionen:</p>",
      None,
      dia=I.dia_kohaesion(dw(WA), cF) + aft(
          "<p><span class='lbl'>Heimliche Leitung.</span> Die Rolle als Leitung ist nicht zwingend "
          "deckungsgleich mit der formalen Funktion. Auch Mitarbeitende ohne Führungsauftrag können "
          "bewusst oder unbewusst eine Führungsrolle übernehmen (EuE S. 711).</p>"
          "<p><span class='lbl'>Drei Führungsstile</span> nach Kurt Lewin: autoritär, demokratisch "
          "(kooperativ) und Laissez-faire. Anne-Marie und Reinhard Tausch ordneten ihnen die "
          "emotionale Zuwendung und die Lenkung zu (EuE S. 712).</p>"))

p.box(147, 46, WB, 130, "Schritt 5 · kein eigenes Lernziel · Kind", Q5B,
      "<p>Das Modell nach Stewart et al. (1999) setzt das Engagement (aktiv oder passiv) in "
      "Beziehung zur Partizipation (autokratisch oder demokratisch). Es beschreibt vier "
      "Führungstypen mit je typischer Reaktion des Teams:</p>",
      "Die Zuordnung einer Leitung zu einem der vier Führungstypen, mit der Reaktion des Teams, die "
      "das Modell dazu beschreibt. Und die Frage «Wer entscheidet hier, und wer nicht?»",
      dia=I.dia_quadrant(dw(WB), cF) + aft(
          "<p>Grundsätzlich gilt der demokratische Stil als am wirksamsten. Das hängt aber auch von "
          "der Teamphase, der Rollenverteilung und der aktuellen Arbeitssituation ab (EuE S. 713).</p>"))
p.el("jump", 17, 151.5, 118, 24.5,
     "<b>Zurück zu Schritt 1 und 3</b>Das Wir-Gefühl und das gemeinsame Ziel aus Schritt 1 kommen "
     "hier als Aufgaben der Leitung zurück. Orientierungslosigkeit und Machtkämpfe kennen Sie von "
     "der fehlenden Leitungsrolle in Schritt 3. Diese Verbindung stammt von der Lehrperson, nicht "
     "aus dem Lehrmittel.", "f")
p.line([(76, 145.4), (76, 150.9)], dashed=True, grey=True)
p.line([(135, 90), (145, 90)])
pages.append(p)

# ================================ BLATT 5 · MACHT (MMB) =====================
p = Page("f", "Macht und Hierarchie, Fassung MmB",
         "Block C · Schritt 5 · Wo wirken in einem Team Macht und Hierarchie?", 5, T)
p.strips(prev="&#8592; MmB: von Blatt 3, Blatt 4 überspringen", prev_key="b",
         nxt="weiter auf Blatt 6 &#8594;", nxt_key="d")
V1, V2, V3 = 66, 108, 77
p.box(17, 44, V1, 134.5, "Schritt 5 · kein eigenes Lernziel · MmB", Q5C,
      "<p><b>Macht</b> ist die Fähigkeit von Einzelnen und Gruppen, auf das Verhalten und Denken "
      "anderer einzuwirken. Jeder Arbeitszusammenhang ist in ein solches Machtgefüge eingebettet: "
      "Die Arbeit richtet sich nach Vorgaben von Vorgesetzten oder übergeordneten Instanzen.</p>"
      "<p><b>Hierarchie</b> heisst Rangordnung: Die Elemente eines Systems sind einander über- oder "
      "untergeordnet.</p>"
      "<p>Max Weber unterscheidet drei Typen legitimer Herrschaft (HEP 1 S. 646):</p>",
      None,
      dia=I.dia_zeilen(dw(V1), cF, [
          ("Legal", "beruht auf Satzungen und Regelungen bürokratischer Organisationen", None),
          ("Traditionell", "stützt sich auf Glaube und Tradition, etwa ein Familienoberhaupt", None),
          ("Charismatisch", "beruht auf der Ausstrahlung einer Führungsperson", None)],
          fs=2.7, stack=True))

p.box(89, 44, V2, 134.5, "Schritt 5 · kein eigenes Lernziel · MmB", Q5D,
      "<p>Sechs Formen der Machtausübung (HEP 1 S. 647 bis 649):</p>",
      "Die Benennung, wo in einer Szene Macht wirkt, mit Form der Machtausübung und Herrschaftstyp "
      "nach Weber. Und die Frage «Wer entscheidet hier, und wer nicht?»",
      dia=I.dia_zeilen(dw(V2), cF, [
          ("Belohnung", "Anerkennung gewähren, materiell (Lohn) oder immateriell (Lob)", None),
          ("Bestrafung", "negative Sanktionen wie Abmahnung, Versetzung, Lohnabzug; schon die Androhung zählt", None),
          ("Nähe und Distanz", "Zuneigung, Respekt und Anerkennung dosiert gewähren oder entziehen", None),
          ("Informationskontrolle", "Informationen transparent weitergeben oder dosieren, zurückhalten", None),
          ("Wissen", "ein Wissensvorsprung erhöht die Chance, den eigenen Willen durchzusetzen", None),
          ("Legitimation", "Position, Qualifikation oder Charisma verschaffen Befugnis", None)],
          fs=2.7, stack=True) + aft(
          "<p><span class='lbl'>Missbrauch.</span> Macht kann missbraucht werden, wenn die Position "
          "nicht legitimiert ist oder Ziele verfolgt werden, die sich jeder Kritik entziehen. Im "
          "Machtgefälle zwischen Fachpersonen und betreuten Personen reicht das von Bevormundung bis "
          "zu offener Gewaltanwendung (HEP 1 S. 649). Zum Gruppenzwang siehe den nächsten Kasten.</p>"))

p.box(203, 44, V3, 134.5, "Schritt 5 · kein eigenes Lernziel · MmB", Q5E,
      "<p><span class='lbl'>Aufgaben einer Teamleitung</span> (zum Beispiel der Leitung einer "
      "Wohngruppe): Ziele und Abläufe koordinieren, moderieren, in Fach- und Methodenfragen "
      "beraten, über Aufgaben, Zeit, Geld und Ressourcen verhandeln, Rollenkonflikte erkennen und "
      "klären (HT 2 S. 391).</p>"
      "<p><span class='lbl'>Anpassung an Gruppennormen.</span> Gruppenzwänge verändern Verhalten "
      "oder Einstellung. Je geringer das Selbstwertgefühl, desto eher passt sich jemand den Normen "
      "der Gruppe an, auch gegen die eigene Überzeugung. <b>Normativer Einfluss:</b> Anpassung, um "
      "positiv beurteilt zu werden. <b>Informativer Einfluss:</b> in eigener Unsicherheit der "
      "Mehrheit folgen. Im Experiment von Asch schlossen sich Versuchspersonen in rund einem "
      "Drittel der Fälle einer offensichtlich falschen Mehrheit an (HEP 1 S. 649 bis 650).</p>"
      f"<p><span class='lbl'>Gruppenzwang in einer Sitzung erkennen:</span> {ERG}</p>"
      f"<p><span class='lbl'>Rechtliche Grenzen von Vorgaben:</span> {ERG}</p>")
p.line([(83.4, 89), (87.6, 89)])
p.line([(197.4, 89), (201.6, 89)])
pages.append(p)

# ================================ BLATT 6 · BEGLEITUNG ======================
p = Page("d", "Fachliche Begleitung",
         "Block D · Schritt 6 und Weiche W1 · Wer begleitet wen, und mit welchem Ziel?", 6, T)
p.strips(prev="&#8592; von Blatt 4 (Kind) oder Blatt 5 (MmB)", prev_key="f",
         nxt="weiter auf Blatt 7 &#8594;", nxt_key="d")
cD = PAL["d"][0]
WS = 251
p.box(17, 29, WS, 95.5, "Schritt 6 · Lernziel 5 · K2", Q6,
      "<p>Im beruflichen Alltag bleibt oft wenig Zeit, das eigene Handeln kritisch zu überdenken. "
      "Drei Formen der fachlichen Begleitung schaffen dafür bewusst Raum. "
      "<b>Kind:</b> Sie beschreiben die wesentlichen Merkmale. <b>MmB:</b> Sie stellen sie als "
      "Mindmap dar (Muster unten rechts).</p>",
      "Ein Raster mit Leitung, Beteiligten und Ziel (Kind: beschrieben, MmB: als Mindmap), mit dem "
      "Sie entscheiden, ob eine Besprechung Supervision, Intervision oder Coaching ist.",
      dia=I.dia_vergleich(dw(WS), cD) + aft(
          "<p><span class='lbl'>Gut zu wissen.</span> Praxisberatung, Fachberatung oder "
          "Fallsupervision wird heute oft als Synonym für Supervision gebraucht. Besuchen sich "
          "Kolleginnen und Kollegen gegenseitig in der Praxis und tauschen Beobachtungen aus, heisst "
          "das kollegiale Hospitation. Ein Coach liefert keine direkten Lösungsvorschläge. Coaching "
          "ist «eine lösungsorientierte, zeitlich begrenzte Form der Reflexion und Unterstützung» "
          "(Züger 2013, Careum S. 21). Quelle der Tabelle: Careum S. 19 bis 21.</p>"))
p.line([(268.4, 45), (283.6, 45)])

p.gate(17, 131, 112, 62.5, "Weiche W1 · nach Schritt 6 · Einordnung für die Praxis", QW,
       "<p><b>Supervision:</b> wenn eine Situation von aussen angeschaut werden soll.<br>"
       "<b>Intervision:</b> wenn Kolleginnen und Kollegen unter sich eine Situation besprechen, "
       "dieselbe Form wie in Schritt 7.<br>"
       "<b>Coaching:</b> wenn jemand bei einer eigenen Frage begleitet werden will.</p>"
       "<p style='font-size:8.8pt;line-height:1.25;'>Jeder Ausgang heisst «diese Form im Betrieb "
       "nutzen». Die Zuordnung ist eine Einordnungshilfe der Lehrperson, nicht Wortlaut des "
       "Lehrmittels.</p>")
p.line([(73, 124.9), (73, 130.6)])

import re as _re
_K = 0.95
MM = I.dia_mindmap((dw(143) - 3) / _K, cD)
MM = _re.sub(r"height:([\d.]+)mm", lambda m: "height:%.2fmm" % (float(m.group(1)) * _K), MM, count=1)
p.box(137, 131, 143, 62.5, "Schritt 6 · Lernziel 5 · nur MmB", QM,
      "",
      None, dia="<div style='padding:3mm 3mm 0 0;'>" + MM + "</div>")
pages.append(p)

# ================================ BLATT 7 · INTERVISION =====================
p = Page("d", "Intervision durchführen",
         "Block D und die Klammer · Schritt 7 · Ihr eigener Fall in der Runde", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="d")
U1, U2, U3 = 78, 84, 91
p.box(17, 48, U1, 120, "Schritt 7 · Lernziel 6 · K2", Q7A,
      "<p><b>Für alle,</b> Kind und MmB: Sie erstellen anhand einer konkreten Praxissituation eine "
      "eigene Fallbeschreibung und führen damit in Kleingruppen eine Intervision durch.</p>"
      "<p>Rahmen laut Lehrmittel: Freiwilligkeit und Verbindlichkeit der Teilnahme über einen "
      "bestimmten Zeitraum, hierarchisch gleichgestellte Fachpersonen derselben Berufsgruppe, Leitung "
      "kollektiv oder abwechselnd (Careum S. 20). Die Intervision heisst auch kollegiale Beratung. "
      "Feste Rollen, zum Beispiel:</p>",
      None,
      dia=I.dia_zeilen(dw(U1), cD, [("Fallgeberin", "", None), ("Moderatorin", "", None),
                                     ("Beratende", "", None), ("Prozessbeobachterin", "", None)],
                       stack=True, fs=2.8) + aft(
          f"<p>Was jede Rolle tut, steht nicht im Lehrmittel: {ERG}</p>"))

p.box(105, 48, U2, 120, "Schritt 7 · Lernziel 6 · K2", Q7B,
      "<p><span class='lbl'>Ablauf.</span> Legen Sie ihn vor dem Start gemeinsam schriftlich fest. "
      "Das Lehrmittel schreibt einen fixen Ablauf vor (Careum S. 20), nennt aber keine Schritte.</p>"
      f"<p><span class='lbl'>Aufbau der Fallbeschreibung:</span> {ERG}</p>"
      f"<p><span class='lbl'>Umgang mit Namen und vertraulichen Angaben:</span> {ERG}</p>"
      "<p>Bis dahin gilt: eine erfundene oder anonymisierte Situation, ohne Namen und Ort. Niemand "
      "muss von sich erzählen.</p>"
      "<p><span class='lbl'>Dritte Bedeutung von Rolle:</span> eine Aufgabe in der Runde. "
      "Halten Sie sie von der Rolle (Erwartung, Blatt 2) und der Teamrolle (Belbin, Blatt 3) "
      "auseinander.</p>",
      "Ihre eigene Fallbeschreibung (erfundene oder anonymisierte Situation) und die Auswertung, "
      "welche Rolle Sie in der Intervision übernommen und was Sie in dieser Rolle getan haben.")

p.box(197, 48, U3, 120, "Klammer · Der Fall", Q7C,
      "<p>Am Anfang haben Sie den Fall spontan beantwortet. Beantworten Sie jetzt dieselbe Frage "
      "nochmals, diesmal mit Fachbegriffen. Der Fall ist erfunden.</p>"
      "<p><b>Kind:</b> In einer Kita arbeiten fünf Personen in einer Gruppe, die Leiterin entscheidet "
      "fast alles allein, eine Kollegin sagt in Sitzungen nie etwas, und einmal im Monat besprechen "
      "die vier Kolleginnen ohne Leitung reihum eine Situation aus dem Gruppenalltag.</p>"
      "<p><b>MmB:</b> In einer Wohngruppe arbeiten fünf Fachpersonen, die Teamleitung legt "
      "Tagesabläufe und Dienstplan fest, eine Mitarbeiterin sagt in Sitzungen nie etwas, und einmal "
      "im Monat besprechen die vier Mitarbeitenden ohne Leitung reihum eine Situation aus dem "
      "Gruppenalltag.</p>"
      "<ul><li>Team oder blosse Gruppe? Blatt 2 (Schritte 1 und 2)</li>"
      "<li>Welche Rollen sind besetzt, welche fehlen? Blatt 3</li>"
      "<li>Kind: Wie führt die Leiterin? Blatt 4. MmB: Wo wirken Macht und Hierarchie? Blatt 5</li>"
      "<li>Wie nennen Sie das monatliche Gespräch ohne Leitung? Blatt 6</li></ul>"
      "<p>Halten Sie fest, was neu ist und was geblieben ist.</p>", key="grau")
p.line([(95.4, 80), (103.6, 80)])
p.line([(189.4, 80), (195.6, 80)])
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls211_lernende.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))
