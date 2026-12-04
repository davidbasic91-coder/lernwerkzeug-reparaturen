# -*- coding: utf-8 -*-
"""LS 2.08 · Lernendenset (Kind und MmB in einem Set), 10 Blaetter."""
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 10
pages = []

Page.BAND = ("<b>Rahmen um alles: Entscheidungen begründen, nicht allein tragen.</b> "
             "Ethische Prinzipien helfen, fachliche Entscheidungen zu begründen. "
             "Komplexe ethische Probleme lösen Sie nie allein.")
Page.FOOT_L = "LS 2.08 · Sich an ethischen Prinzipien orientieren · HK a1"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

_cap0 = Page._cap
def _cap_mmb(kicker, head, icon):
    return _cap0(kicker.replace("MmB", '<span style="text-transform:none">MmB</span>'), head, icon)
Page._cap = staticmethod(_cap_mmb)

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.2pt; line-height:1.26; }
.wbar b { font-size:9.2pt; }
.lue { background:#fff; border:0.35mm dashed var(--ln); border-radius:1.2mm; padding:1.2mm 1.8mm; }
.mk { display:inline-block; font-size:7.6pt; font-weight:700; color:#fff; background:#767676;
      border-radius:1mm; padding:0 1.2mm; margin-right:1mm; letter-spacing:.2pt; }
.tbl2 { width:100%; border-collapse:collapse; font-size:9pt; line-height:1.25; }
.tbl2 th { background:var(--ln); color:#fff; text-align:left; padding:.8mm 1.6mm; font-size:8.6pt; }
.tbl2 td { border-bottom:0.25mm solid #d5d5d5; padding:.8mm 1.6mm; vertical-align:top; }
"""

# ---------------------------------------------------------- Icons und Diagramme
Page.REG = {
 "Ihr Leitfall": ("frage", None),
 "Was ist Ihnen wichtig, und was folgt daraus für Ihr Handeln?": ("herz", lambda w, c, d: I.dia_zwei(
     w, c, "Ethik: abstrakt", ["Wissenschaft von der Moral,", "ihrer Herleitung und Begründung", "(HEP S. 87)"],
     "Moral: konkret", ["in einer Gemeinschaft geteilte", "Vorstellung von Handlungen,", "die geboten oder verboten sind", "(HEP S. 87)"], h=24)),
 "Wert und Norm im Alltag": ("waage", lambda w, c, d: I.dia_zwei(
     w, c, "Wert: was wertvoll ist", ["Ziel des Handelns und des Schutzes", "zum Beispiel Freiheit (HEP S. 88)"],
     "Norm: was getan werden soll", ["setzt den Wert um, zum Beispiel", "«Du sollst nicht stehlen» für Ehrlichkeit", "(Kinderpflege S. 219 bis 221)"], h=24)),
 "Woran können Sie sich halten, wenn Werte gegeneinanderstehen?": ("waage", lambda w, c, d: I.dia_stapel(w, c, [
     ("Autonomie", ["selbst bestimmen, wie man leben will (Careum S. 31 bis 33)",
                    "drei Kriterien: verstehen, wollen, als richtig empfinden"]),
     ("Nicht schaden", ["schützt vor Eingriffen, auch gut gemeinten (S. 34)",
                        "Recht auf sichere Umgebung und Unversehrtheit"]),
     ("Fürsorge", ["vor Schäden schützen und Gutes tun (S. 34 bis 35)",
                   "Sie tragen eine besondere moralische Verantwortung"]),
     ("Gerechtigkeit", ["Verteilung: «Jedem das Gleiche» (S. 35 bis 36)",
                        "Tausch: «Jedem das Seine»"]),
 ])),
 "Kann die betreute Person selbst zustimmen?": ("weiche", None),
 "Was steht jedem Menschen zu, unabhängig davon, was er kann oder leistet?": ("schild", lambda w, c, d: I.dia_zwei(
     w, c, "inhärente Würde", ["wesensmässig, innewohnend", "muss nicht errungen werden", "kommt jedem Menschen zu"],
     "kontingente Würde", ["abhängig, wird erworben", "Stellung, Prestige, Ansehen", "kann verloren gehen, etwa mit der Stelle"], h=22)),
 "Was muss bei der betreuten Person unversehrt bleiben, und wann wird es verletzt?": ("personen", lambda w, c, d: I.dia_zwei(
     w, c, "Unversehrtheit der betreuten Person", ["körperlich (physisch)", "seelisch (psychisch)", "hängt vom Verhalten der Mitmenschen ab"],
     "integer sein, auch Sie selbst", ["sich und den eigenen Prinzipien treu", "Recht und Normen einhalten", "ein ganzheitliches Bild von sich haben"], h=22)),
 "Wann stecken Sie in einer Zwickmühle, und wer muss mitentscheiden?": ("mediation", lambda w, c, d: I.dia_gegenzug(
     w, c, "Prinzip A", "Prinzip B", "ziehen verschieden", "Beispiel im Buch: Sicherheit gegen Autonomie (Careum S. 31)")),
 "Wen holen Sie dazu?": ("personen", None),
 "Kollision von Werten, Fallbesprechung": ("waage", None),
 "Wie kommen Sie zu einem Entscheid, den Sie begründen können?": ("vierschritt", lambda w, c, d: I.dia_skala(
     w, c, "1 unwichtig", "5 sehr wichtig", "Interessen, Rechte und Pflichten lassen sich so gewichten.")),
 "Das benutzen Sie aus den Schritten 1 bis 5": ("schichten", None),
 "Ihr Leitfall zum zweiten Mal": ("frage", lambda w, c, d: I.dia_zwei(
     w, c, "Blatt 2: Anfang", ["in eigenen Worten,", "ohne Fachbegriffe"],
     "Blatt 6: Schluss", ["mit Prinzipien, Würde,", "Integrität und Ablauf"], h=19)),
 "Normen und Werte in der Erziehung": ("herz", lambda w, c, d: I.dia_stapel(w, c, [
     ("moralische", ["Treue, Zuverlässigkeit, Gerechtigkeit,", "Rücksicht, Ehrlichkeit"]),
     ("politisch-soziale", ["Menschenrechte, Toleranz, Gleichheit,", "Freiheit, Solidarität, Leistung"]),
     ("religiöse", ["Gottesfurcht, Nächstenliebe"]),
     ("materielle", ["Wohlstand, Besitz"]),
 ], 0.34)),
 "Wie sich Erziehungsziele wandeln": ("treppe", lambda w, c, d: I.dia_treppe_auf(w, c, [
     ("Antike", "Gehorsam"), ("Mittelalter", "Frömmigkeit"),
     ("ab 18. Jh.", "Eigenwert der Kindheit"), ("Mitte 20. Jh.", "Persönlichkeit"),
 ], 6.0)),
 "Drei Voraussetzungen für den Kompetenzerwerb": ("schichten", None),
 "Handeln, Würde und Autonomie": ("herz", None),
 "Fürsorge und Verantwortung": ("hand", lambda w, c, d: I.dia_zwei(
     w, c, "einspringende Fürsorge", ["nimmt dem anderen die Sorge ab", "führt zu Abhängigkeit"],
     "vorspringende Fürsorge", ["hilft dem anderen,", "für die eigene Sorge frei zu werden"], h=20)),
 "Gerechtigkeit nach Rawls und Nussbaum": ("waage", None),
 "Pflichtenethik und Utilitarismus": ("lupe", lambda w, c, d: I.dia_zwei(
     w, c, "Pflichtenethik", ["Regeln für gutes Handeln,", "unabhängig vom Ergebnis"],
     "Utilitarismus", ["bewertet nach den Folgen:", "grösstes Glück für die meisten"], h=19)),
 "Zwei Wortlisten, ein Inhalt": ("kreis", None),
 "Das Menschenbild der Heilerziehungspflege": ("personen", lambda w, c, d: I.dia_zwei(
     w, c, "Menschenbild der Heilerziehungspflege", ["menschliches Leben ist in jeder Phase wertvoll", "Schutzwürdigkeit: Zugehörigkeit zur Spezies Mensch", "nur ein gradueller Unterschied, alle sind verletzlich"],
     "Thesen von Peter Singer", ["Lebensrecht hängt an eigenen Interessen", "und am Bewusstsein von sich selbst", "in Deutschland starker Protest (1989)"], h=22, c2="#A8402F")),
 "Wenn Verträge nicht reichen": ("ohr", lambda w, c, d: I.dia_zwei(
     w, c, "Vertragsethik", ["unter autonomen Subjekten,", "reicht bei eingeschränkter", "Autonomie nicht aus"],
     "Levinas", ["Antlitz des anderen fordert", "den Menschen heraus, ohne", "allgemeine Prinzipien"], h=22)),
}


def kach(x, y, w, h, kopf, rechts, titel, sub, key, icon, dashed=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{kopf}</span><span>{rechts}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.6pt;font-weight:700;line-height:1.12;color:{dk};">{titel}</div>'
             f'<div style="font-size:7.2pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div></div></div>')
    st = "dashed" if dashed else "solid"
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm {st} {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


# ======================= BLATT 1 · UEBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.08 · sechs Schritte, eine Weiche, eine Klammer · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")

p.el("rowlab", 9, 26, 279, 5, "Die Hauptkette · hier baut ein Schritt auf dem anderen auf")
SX = [9, 65.5, 122, 178.5, 235]
KH = 27
kach(SX[0], 31, 44, KH, "SCHRITT 1", "Blatt 2", "Was ist Ihnen wichtig?",
     "eigene Werte und Normen · Lernziel 1", "a", "herz")
kach(SX[1], 31, 44, KH, "SCHRITT 2", "Blatt 3", "Woran halten Sie sich?",
     "vier Prinzipien · Lernziel 3 Kind / 2 MmB", "b", "waage")
p.el("wbar", SX[2], 31, 44, KH,
     "<b>Weiche 1 · Blatt 3</b><br>Kann die betreute Person selbst zustimmen? Ja oder nein: "
     "Es entscheidet, wie Sie vorgehen.")
kach(SX[3], 31, 44, KH, "SCHRITT 5", "Blatt 5", "Wann ist es eine Zwickmühle?",
     "Dilemma, wen Sie dazuholen · Lernziel 4", "d", "mediation")
kach(SX[4], 31, 44, KH, "SCHRITT 6 · KLAMMER", "Blatt 6", "Wie kommen Sie zum Entscheid?",
     "Ablauf in sechs Schritten · Lernziel 5", "f", "vierschritt")
for x in SX[:-1]:
    p.line([(x + 44.4, 44.5), (x + 56.0, 44.5)])

p.el("rowlab", 9, 70, 50, 10, "Daneben: das Paar, ohne Pfeil dazwischen")
p.el("tag", 9, 82, 48, 17,
     "Würde und Integrität klären je einen Begriff aus Schritt 2. Keines baut auf dem anderen auf.")
kach(SX[1], 75, 44, 25, "SCHRITT 3", "Blatt 4", "Was steht jedem zu?",
     "Menschenwürde · Lernziel 2 Kind / 3 MmB", "c", "schild")
kach(SX[2], 75, 44, 25, "SCHRITT 4", "Blatt 4", "Was bleibt unversehrt?",
     "Integrität · Lernziel 2 Kind / 3 MmB", "c", "personen")
p.line([(61, 71), (170, 71), (170, 104), (61, 104), (61, 71)], grey=True, dashed=True, end_arrow=False)
p.line([(87.5, 71), (87.5, 58.6)], "zurück auf Schritt 2", 89.5, 61, 34, dashed=True, grey=True)
p.line([(170, 88), (257, 88), (257, 58.6)], "geht in die Klammer ein (Vermutung)", 176, 81, 76,
       dashed=True, grey=True)
p.el("tag", 175, 92, 104, 12,
     "Im Unterricht gehen Sie die Blätter der Reihe nach durch. Die schwarzen Pfeile zeigen nur, "
     "was fachlich aufeinander aufbaut.")

p.el("rowlab", 9, 110, 125, 5, "Zum Vertiefen · ohne eigenes Lernziel")
kach(9, 116, 60, 27, "VERTIEFUNG KIND", "Blatt 7", "Werte und Erziehung im Wandel",
     "nur Kind · deutsches Lehrmittel", "grau", "treppe")
kach(73, 116, 60, 27, "VERTIEFUNG MmB", "Blatt 8 bis 10", "Theorien und Heilerziehungspflege",
     "nur MmB · deutsches Berufsbild", "grau", "lupe")

p.raw(138, 110, 141, 36, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:1.8mm 2.4mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:.8mm;">So lesen Sie diese Blätter</div>
  <div style="font-size:8.2pt;line-height:1.3;">
  Kind: Blätter 1 bis 7. MmB: Blätter 1 bis 6 und 8 bis 10. Farbige Kästen sind Schritte,
  schwarz umrandete Kästen sind <b>Weichen</b>: Dort entscheiden Sie, wie es weitergeht.
  Gestrichelte graue Pfeile zeigen einen Rückbezug, keinen Ablauf.
  «<b>ergänzen</b>» heisst: Dazu fehlt im Material eine Grundlage. «<b>Vermutung</b>»: plausibel,
  aber im Buch nicht belegt. Farben: blau erkennen, petrol einordnen, grün selbst achten und
  schützen, orange Hilfe von aussen, violett entscheiden.
  Das Leistungsziel a1.6.3 (K4) umfasst alle fünf Lernziele: Sie erläutern die für den Beruf
  grundlegenden ethischen Prinzipien und analysieren mögliche ethische Dilemmata.</div>
</div>""")

FR = [("Was ist hier im Spiel?", "Selbstbestimmung, Schutz vor Schaden, Gutes tun oder eine gerechte Verteilung?"),
      ("Kann die Person zustimmen?", "Und wenn nicht: Was würde sie vermutlich wollen?"),
      ("Gleichwertig und unversehrt?", "Wird sie als gleichwertig behandelt, und bleibt sie körperlich und seelisch unversehrt?"),
      ("Zwickmühle?", "Gibt es mehr als eine Möglichkeit, und wen holen Sie dazu?"),
      ("Begründen und prüfen", "Wie begründen Sie Ihren Entscheid, und wie überprüfen Sie ihn danach?")]
cards = ""
for n, (t, s_) in enumerate(FR, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.8mm 2.2mm;"><div style="font-size:9.2pt;font-weight:700;line-height:1.12;">{n}. {t}</div>'
              f'<div style="font-size:8.2pt;line-height:1.25;margin-top:.8mm;">{s_}</div></div>')
p.raw(9, 164, 270, 30, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 40mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.8mm 2.2mm;">
    <div style="font-size:10pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:8.2pt;line-height:1.25;margin-top:.8mm;">Die lange Kette ist Ihr
    Lerngerüst. Im Betrieb bleiben Ihnen diese fünf Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 ==============================
p = Page("a", "Erkennen, was Sie leitet",
         "Block a · Schritt 1 · Eigene Werte und Normen, Ethik und Moral", 2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.box(17, 36, 58, 106, "Rahmen · durch alle Blätter", "Ihr Leitfall",
      "<p><span class='lbl'>Kind:</span> Im Flur der Kita will ein Mädchen die Schuhe selber "
      "binden. Die Gruppe wartet, die Mutter drängt, eine Kollegin findet, Kinder müssten das "
      "lernen.</p>"
      "<p><span class='lbl'>MmB:</span> Ein Bewohner will am Abend allein zum Kiosk. Es ist glatt, "
      "die Kollegin hält es für zu gefährlich, ein Angehöriger sagt, man solle ihm wieder etwas "
      "zutrauen.</p>"
      "<p><span class='lbl'>Die Frage:</span> Wer ist beteiligt oder betroffen, was will jede "
      "Person, was spricht für und gegen jede Möglichkeit?</p>"
      "<p>Beantworten Sie sie jetzt in eigenen Worten. Auf Blatt 6 beantworten Sie dieselbe Frage "
      "ein zweites Mal.</p>", key="praev")

p.box(81, 36, 96, 148, "Schritt 1 · Lernziel 1",
      "Was ist Ihnen wichtig, und was folgt daraus für Ihr Handeln?",
      "<p><span class='lbl'>Ethik</span> ist das kritische Nachdenken über Moral. Sie fragt: «Was "
      "soll ich tun?» oder «Wie verhalte ich mich richtig?» (Careum, S. 30).</p>"
      "<p><span class='lbl'>Berufsethik</span> ist angewandte Ethik. Sie prüft die Wertvorstellungen "
      "und Verbindlichkeiten, die zu einem Beruf gehören (Careum, S. 30).</p>"
      "<p><span class='lbl'>Der ethische Aspekt einer Entscheidung</span> besteht darin, Werte, "
      "Normen und Prinzipien zu berücksichtigen und gegeneinander abzuwägen (Careum, S. 30). Dazu "
      "kommen jetzt die Werte und Normen, auf Blatt 3 die Prinzipien.</p>"
      "<p>Ethische Kompetenz hat drei Teile: theoretisches Wissen, Analysekompetenz und "
      "<b>Introspektionsvermögen</b>, also die Fähigkeit, das eigene Denken, Fühlen und Handeln zu "
      "beobachten und zu reflektieren (HEP, S. 86).</p>"
      "<p class='lue'><span class='mk'>Kind</span>Die Gegenüberstellung von Ethik und Moral steht "
      "nur in HEP Band 1, S. 87, nicht in der Kind-Literatur. Quelle: HEP.</p>"
      "<p class='lue'><span class='lbl'>Eigene Werte eruieren: Verfahren ergänzen.</span> Careum "
      "verweist dafür auf Kapitel, die im Material fehlen.</p>")

p.box(183, 36, 97, 148, "Schritt 1 · Lernziel 1", "Wert und Norm im Alltag",
      "<p><span class='lbl'>Kollision.</span> Werte können in Konkurrenz treten und müssen "
      "gegeneinander abgewogen werden, zum Beispiel <b>Selbstbestimmung gegen Fürsorge</b> "
      "(HEP, S. 89 bis 90). Moralische Konflikte gehen oft nah, weil Ihre eigenen "
      "Grundüberzeugungen betroffen sind.</p>"
      "<p><span class='mk'>Kind</span>Norm: kulturell überlieferte Verhaltensregel, bei Verstoss "
      "folgen Sanktionen. Wert: gemeinsame Vorstellung, die Orientierung gibt (Kinderpflege, "
      "S. 219 bis 221, deutsches Lehrmittel).</p>"
      "<p><span class='mk'>MmB</span>Normen sind als geboten oder verboten gewertet, ihr "
      "Übertreten wird bestraft. Ethik und Rechtswissenschaft befassen sich beide mit gesetzten "
      "Regeln (HEP, S. 88).</p>",
      "Ihre eigene Liste mit zwei oder drei Werten, die Ihr Handeln im Beruf leiten, und der Regel, "
      "die jeweils daraus folgt. Und die Einsicht, dass zwei Werte gegeneinanderstehen können. "
      "Diese Liste sortieren Sie in Schritt 2 nach Prinzipien.")
p.line([(75.4, 110), (79.6, 110)])
pages.append(p)

# ============================ BLATT 3 ==============================
p = Page("b", "Einordnen, woran Sie sich halten",
         "Block b · Schritt 2 und Weiche 1 · Vier Prinzipien, und ob die Person selbst zustimmen kann", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="c")

Y3, H3 = 29, 164
p.box(17, Y3, 124, H3, "Schritt 2 · Lernziel 3 Kind / 2 MmB",
      "Woran können Sie sich halten, wenn Werte gegeneinanderstehen?",
      "<p>Vier <b>Prinzipien</b> helfen Ihnen, Entscheidungen fachlich zu begründen. Sie gelten "
      "nicht absolut: Autonomie, Nicht-schaden und Fürsorge werden abgewogen (Careum, S. 34). Die "
      "eigene Freiheit endet dort, wo die Freiheit anderer beginnt (S. 31).</p>"
      "<p><span class='mk'>Kind</span>Beispiele aus Kita und Hort stehen bei Careum, S. 31 und "
      "S. 34. Wie weit die Autonomie bei einem Kind reicht, nennt Careum nicht: im Fall abwägen. "
      "<span class='lbl'>Loyalitätsprinzip: ergänzen</span> (Hinweis im Schullehrplan Kind, keine "
      "Quelle im Material).</p>"
      "<p><span class='mk'>MmB</span>Beispiele bei Careum, S. 34 und S. 35. Dazu HEP, S. 101: "
      "Benefizienz, Non-Malefizienz, Respekt vor der Autonomie, Gerechtigkeit, dem Sinn nach, "
      "nicht deckungsgleich.</p>"
      "<p class='lue'><b>Zurück zu Schritt 1 auf Blatt 2:</b> Sortieren Sie Ihre Liste. Welches "
      "Prinzip steckt hinter jedem Wert?</p>",
      "Eine Prüfliste mit vier Fragen für jede Situation: Wer bestimmt? Wer wird vor Eingriffen und "
      "Gefahren geschützt? Was tut der Person gut? Wer bekommt wie viel? Und die Antwort, welche "
      "zwei Prinzipien in Ihrem Fall gegeneinander ziehen.")

p.gate(147, Y3, 64, H3, "Weiche 1 · nach Schritt 2", "Kann die betreute Person selbst zustimmen?",
       "<p><b>Ja.</b> Fürsorgemassnahmen brauchen ihre selbstbestimmte Einwilligung: Sie wird "
       "informiert, entscheidet oder wird an der Entscheidung beteiligt (Careum, S. 34).</p>"
       "<p><b>Nein, zum Beispiel bei Demenz.</b> Das Autonomieprinzip gilt weiter, als "
       "mutmassliche Zustimmung: Der mutmassliche Wille muss ausfindig gemacht und "
       "berücksichtigt werden (Careum, S. 34).</p>"
       "<p>Bei fehlender Sprache: genaue Beobachtung von Mimik und Gestik (S. 32 bis 33).</p>"
       "<p class='lue'><span class='lbl'>Wie der mutmassliche Wille ausfindig gemacht wird: "
       "Verfahren ergänzen.</span></p>"
       "<div class='take' style='margin:2mm 0 0 0;'><b>Sie nehmen mit:</b> die Entscheidung, ob "
       "die Person selbst zustimmt oder ob Sie ihren mutmasslichen Willen suchen müssen.</div>")
p.stop(217, Y3, 63, 58, "Wer geht vor?",
       "Careum nennt Vorrangsätze: Das Recht auf Autonomie steht über den Forderungen der "
       "Fürsorge (S. 34). Das Nicht-schaden-Prinzip hat Vorrang (S. 35). Ein Beispiel im Buch "
       "gewichtet Sicherheit höher als den Wunsch nach Autonomie (S. 31). Eine vollständige "
       "Rangfolge nennt Careum nicht.<br><span class='mk'>MmB</span>HEP sagt, keines der vier "
       "Prinzipien sei den anderen übergeordnet (S. 101).<br>Abgewogen wird im Fall, auf "
       "Blatt 5 und 6.")
p.el("jump", 217, 93, 63, 22,
     "<b>Hier geht die Hauptkette weiter</b>Von der Weiche zu Schritt 5 auf Blatt 5. Im "
     "Unterricht kommen zuerst Würde und Integrität auf Blatt 4.", "b")
p.line([(141.4, 70), (145.6, 70)])
pages.append(p)

# ============================ BLATT 4 ==============================
p = Page("c", "Selbst achten und schützen",
         "Block c · Schritte 3 und 4 · Würde und Integrität, zwei Begriffe auf gleicher Stufe, ohne Pfeil dazwischen", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="d")

Y4, H4 = 27, 132
p.box(17, Y4, 122, H4, "Schritt 3 · Lernziel 2 Kind / 3 MmB",
      "Was steht jedem Menschen zu, unabhängig davon, was er kann oder leistet?",
      "<p>Die Achtung der <b>Menschenwürde</b> (der <b>inhärenten</b>, innewohnenden Würde) ist ein moralisches Gebot und eine rechtliche "
      "Forderung. Eine allgemein gültige Definition gibt es nicht, aber zwei Inhalte gelten als "
      "unbestritten (Careum, S. 36): Ein Mensch darf nicht für die Ziele anderer <b>missbraucht "
      "oder geopfert</b> werden. Und alle Menschen sind <b>gleichwertig</b>, unabhängig von "
      "Fähigkeiten, Eigenschaften und Verdiensten.</p>"
      "<p class='lue'><b>Zurück zu Schritt 2 auf Blatt 3.</b> Beim Fürsorgeprinzip heisst es, Sie "
      "schützen die Würde (Careum, S. 35). Hier steht, was das heisst. Careum führt die "
      "Menschenwürde als Prinzip E (S. 36), der Schullehrplan nennt vier Prinzipien.</p>"
      "<p class='lue'><span class='lbl'>Ergänzen:</span> welches Recht die Menschenwürde trägt. "
      "Careum nennt sie «rechtliche Forderung», aber kein Recht.</p>",
      "Ein Prüfstein für Ihre Entscheidung: Wird die Person als gleichwertig behandelt, oder wird "
      "sie für andere Ziele gebraucht? Und der Auftrag, ihre innewohnende Würde zu achten und zu "
      "wahren, unabhängig von dem, was sie kann oder leistet.")

p.box(145, Y4, 135, H4, "Schritt 4 · Lernziel 2 Kind / 3 MmB",
      "Was muss bei der betreuten Person unversehrt bleiben, und wann wird es verletzt?",
      "<p><b>Integritätsverletzungen</b> nach Careum (S. 41):</p>"
      "<ol style='margin:0 0 1.6mm 0;padding-left:4.6mm;'>"
      "<li>jemanden zu etwas bringen, was seiner Selbsttreue zuwiderläuft: Bestechung, Nötigung, Erpressung, Zwang</li>"
      "<li>jemanden daran hindern, so zu leben, wie es Normen und Gesetze vorgeben</li>"
      "<li>Rufmord: den guten Ruf ungerechtfertigt beschmutzen</li>"
      "<li>die Wahrheit vorenthalten (Täuschung, Lüge, Indoktrination) und nicht darin unterstützen, sich als Ganzes zu erleben</li>"
      "<li>die körperliche, geistige und seelische Ganzheit verletzen: Körperverletzung, Vernachlässigung, Missbrauch, Vergewaltigung, Folter</li>"
      "</ol>"
      "<p>Betreute in Institutionen sind stark abhängig und besonders gefährdet. Ein Leben ganz "
      "ohne Integritätsverletzungen ist nicht möglich. Und Sie müssen selbst integer sein "
      "(Careum, S. 41).</p>",
      "Eine Frage für jede Situation: Ist die körperliche oder seelische Unversehrtheit der Person "
      "in Gefahr, und durch wen? Dazu die Verletzungsarten, an denen Sie das erkennen. Und der "
      "Satz, dass Sie als Fachperson selbst integer sein müssen.")

p.stop(17, Y4 + H4 + 3, 170, 33, "Wo die Unversehrtheit schon vorkam",
       "<b>Zurück zu Schritt 2 auf Blatt 3:</b> Das Nicht-schaden-Prinzip verwirklicht sich durch "
       "das Recht auf körperliche und seelische Unversehrtheit (Careum, S. 34). "
       "<b>Zurück zu Schritt 1 auf Blatt 2:</b> Wer integer ist, steht zu den eigenen Prinzipien "
       "(S. 39 bis 40). Dass das Ihre Liste aus Schritt 1 meint, ist eine Vermutung.<br>"
       "<b>Ergänzen:</b> ab wann Handlungsbedarf besteht; wie Sie seelische Verletzungen bei "
       "Kindern oder kaum sprechenden Personen erkennen.", key="grau")
p.stop(193, Y4 + H4 + 3, 87, 33, "Im Betrieb · Leistungsziel a1.6",
       "Sie schützen die eigene physische und psychische Integrität und die Würde sowie die der "
       "betreuten Personen. Dieses Ziel gehört zum Lernort Betrieb.", key="praev")
pages.append(p)

# ============================ BLATT 5 ==============================
p = Page("d", "Hilfe von aussen holen",
         "Block d · Schritt 5 · Wann stecken Sie in einer Zwickmühle, und wer muss mitentscheiden?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="c", nxt="weiter auf Blatt 6 &#8594;", nxt_key="f")

p.box(17, 30, 98, 100, "Schritt 5 · Lernziel 4",
      "Wann stecken Sie in einer Zwickmühle, und wer muss mitentscheiden?",
      "<p>Von einem <b>Dilemma</b> spricht man, wenn in einer ethischen Entscheidungssituation "
      "mehrere Handlungsmöglichkeiten gegeben sind, zwischen denen man sich entscheiden muss "
      "(Careum, S. 37). Umgangssprachlich heisst das «Zwickmühle».</p>"
      "<p>Dann braucht es <b>ethische Urteilsbildung</b>. Müssen Sie sich für eines von zwei oder "
      "mehreren Prinzipien entscheiden, sind Sie in einem Dilemma (Careum, S. 31).</p>",
      "Die Entscheidung, ob Ihr Fall eine Zwickmühle ist (mehr als eine Möglichkeit, und zwei "
      "Prinzipien ziehen verschieden), und die Liste der Personen, die Sie dazuholen.")

p.box(121, 30, 78, 100, "Schritt 5 · Lernziel 4", "Wen holen Sie dazu?",
      "<p><b>Komplexe ethische Probleme müssen und dürfen nie von einer Fachperson Betreuung allein "
      "gelöst werden</b> (Careum, S. 37). Je nach Situation beziehen Sie ein:</p>"
      "<ul><li>die betroffene betreute Person selbst</li>"
      "<li>Vorgesetzte, Teammitglieder</li>"
      "<li>Angehörige und gesetzliche Vertretungen</li>"
      "<li>Ärztinnen, Therapeuten, externe Fachstellen</li><li>usw.</li></ul>"
      "<p>Die Gruppen gelten nebeneinander: Je nach Fall kommen mehrere zusammen.</p>"
      "<p class='lue'><span class='lbl'>Auswahlkriterium ergänzen.</span> Ebenso fehlt im Buch: "
      "wann ein Problem «komplex» ist, wer bei Uneinigkeit das letzte Wort hat und wie ein "
      "dreijähriges Kind einbezogen wird.</p>")

p.box(205, 30, 75, 100, "nur MmB · zu Schritt 5", "Kollision von Werten, Fallbesprechung",
      "<p>Eine <b>Kollision von Werten</b> gibt es in drei Arten (HEP, S. 89 bis 90): innerhalb "
      "desselben Wertesystems (zum Beispiel Selbstbestimmung gegen Fürsorge), zwischen "
      "verschiedenen Moralsystemen, und zwischen einer anerkannten Moral und einer "
      "individuellen Auslegung derselben.</p>"
      "<p>Bei schwer wiegenden oder weit reichenden Konflikten kann eine <b>ethische "
      "Fallbesprechung im Team</b> helfen.</p>"
      "<p class='lue'><span class='lbl'>Ablauf der Fallbesprechung ergänzen.</span> Das Material "
      "beschreibt ihn nicht.</p>", key="grau")
p.el("jump", 17, 136, 263, 16,
     "<b>Hier hängt die Hauptkette</b>Sie kommt von Schritt 2 (Weiche 1 auf Blatt 3). Nach der "
     "Zwickmühle heisst es bei Careum: «Der Lösungsweg führt über sechs Schritte» (S. 37). Das "
     "ist Schritt 6 auf Blatt 6.", "d")
pages.append(p)

# ============================ BLATT 6 ==============================
p = Page("f", "Entscheiden und begründen",
         "Klammer · Schritt 6 · Der Ablauf in sechs Schritten benutzt alles von den Blättern 2 bis 5", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="d",
         nxt="Vertiefung: Kind Blatt 7 · MmB Blatt 8 bis 10 &#8594;", nxt_key="grau")

p.box(17, 28, 142, 150, "Schritt 6 · Lernziel 5 · Klammer",
      "Wie kommen Sie zu einem Entscheid, den Sie begründen können?",
      "<p>Ein <b>Ablauf in sechs Schritten</b> hilft Ihnen, im Betreuungsalltag ein Dilemma zu "
      "analysieren, einen Entscheid zu finden und das Ergebnis auszuwerten (Careum, S. 37 bis 38). "
      "Die Teile heissen hier Ablaufschritt 1 bis 6.</p>"
      "<p><b>1 Problem wahrnehmen.</b> Ein ethisches Problem wahrnehmen.</p>"
      "<p><b>2 Situation analysieren.</b> Was wissen wir? Welche Informationen fehlen noch?</p>"
      "<p><b>3 Moralisches Problem beschreiben.</b> Wer ist beteiligt oder betroffen? Welche "
      "Interessen, Rechte und Pflichten haben die Betroffenen? Wie sieht es rechtlich aus "
      "(Gesetze: ergänzen, Quelle fehlt)? Welchen Rahmen gibt das Leitbild?</p>"
      "<p><b>4 Verhaltensmöglichkeiten betrachten.</b> Güterabwägung: Wie grundlegend sind die "
      "Interessen, wie gewichtig die Rechte, wie vorrangig die Pflichten? Der anspruchsvollste "
      "Schritt, weil oft verschiedene Meinungen bestehen.</p>"
      "<p><b>5 Kollektive Entscheidungsfindung.</b> Welche Möglichkeit wählen wir, mit welcher "
      "Gewichtung? Können wir gute Gründe angeben?</p>"
      "<p><b>6 Evaluation.</b> Liess sich der Entscheid umsetzen? Stimmt das Ergebnis mit den "
      "Erwartungen überein? Neue moralische Probleme? Gilt er auch künftig?</p>"
      "<p class='lue'><span class='lbl'>Übungsfall für Ablaufschritt 5 und 6 ergänzen.</span> Das "
      "Buch übt nur die Ablaufschritte 1 bis 4 (S. 38).</p>",
      "Ein begründeter Entscheid für Ihren Fall, aufgeschrieben in sechs Schritten, und die Fragen, "
      "mit denen Sie ihn nach der Umsetzung überprüfen.")

p.box(165, 28, 115, 66, "Klammer · Schritte 1 bis 5", "Das benutzen Sie aus den Schritten 1 bis 5",
      "<p><b>Ablaufschritt 1</b> kommt aus Schritt 5: Sie erkennen die Zwickmühle (Careum, S. 37).</p>"
      "<p><b>Ablaufschritt 4</b> nutzt die Prinzipien aus Schritt 2 (Careum, S. 38: Fälle auf "
      "Grundlage der Prinzipien bearbeiten).</p>"
      "<p><b>Ablaufschritt 3</b> nutzt Würde und Integrität aus Schritt 3 und 4 als Rechte der "
      "Betroffenen. <i>Vermutung, im Buch nicht belegt.</i></p>"
      "<p><b>Ablaufschritt 4 und 5</b> nutzen Ihre Werte aus Schritt 1 als Güter und als Gründe. "
      "<i>Vermutung, im Buch nicht belegt.</i></p>", key="f")

p.box(165, 100, 115, 78, "Rahmen · zum zweiten Mal", "Ihr Leitfall zum zweiten Mal",
      "<p>Wer ist beteiligt oder betroffen, was will jede Person, was spricht für und gegen jede "
      "Möglichkeit?</p>"
      "<p><span class='lbl'>Kind:</span> Schuhe selber binden im Flur der Kita. "
      "<span class='lbl'>MmB:</span> allein zum Kiosk bei Glätte.</p>"
      "<p>Beantworten Sie die Frage jetzt mit den Fachbegriffen von Blatt 2 bis 6 und vergleichen "
      "Sie mit Ihrer ersten Antwort.</p>", key="praev")
pages.append(p)

# ============================ BLATT 7 · Kind ==========================
p = Page("grau", "Vertiefung Kind: Werte und Erziehung",
         "Nur Kind · kein eigenes Lernziel · Normen, Werte und Erziehungsziele nach Kinderpflege (deutsches Lehrmittel)", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="f")

p.box(17, 30, 88, 125, "Vertiefung Kind · zu Schritt 1", "Normen und Werte in der Erziehung",
      "<p><b>Normen</b> beschreiben Verhaltensregeln, die kulturell geprägt und über Generationen "
      "überliefert sind. Ein Verstoss zieht Sanktionen nach sich. <b>Werte</b> sind gemeinsame "
      "Vorstellungen, die als wünschenswert gelten und Orientierung geben. Aus Werten werden "
      "Normen (Kinderpflege, S. 219 bis 221).</p>"
      "<p>Primäre Werte sind grundlegend: Sicherheit, Liebe, Geborgenheit, Wertschätzung.</p>"
      "<p class='lue'><span class='mk'>Vermerk</span>Gerechtigkeit steht hier bei den moralischen "
      "Werten, Freiheit bei den politisch-sozialen. Auf Blatt 3 ist Gerechtigkeit ein Prinzip. "
      "Dasselbe Wort steht in zwei Kategorien.</p>")
p.box(111, 30, 82, 125, "Vertiefung Kind · zu Schritt 1", "Wie sich Erziehungsziele wandeln",
      "<p>Werte und Erziehungsziele ändern sich im Lauf der Geschichte (Kinderpflege, S. 221 bis "
      "222). Erst Mitte des 20. Jahrhunderts entwickelte sich das Ziel, Kinder zu individuellen "
      "Persönlichkeiten zu erziehen, mit partnerschaftlicher Eltern-Kind-Beziehung statt "
      "disziplinarischer Massnahmen.</p>"
      "<p class='lue'><span class='mk'>deutsch</span>Die Erhebung zu den fünf wichtigsten "
      "Erziehungszielen (Allensbach 2014) und die Basiskompetenzen (Bayern) bilden deutsche "
      "Verhältnisse ab. Eine Schweizer Entsprechung nennt die Quelle nicht (S. 222, 226).</p>")
p.box(199, 30, 89, 125, "Vertiefung Kind · zu Schritt 1", "Drei Voraussetzungen für den Kompetenzerwerb",
      "<p>Fachkräfte unterstützen Kinder in Erziehungspartnerschaft mit den Eltern beim Erwerb von "
      "Sach-, Selbst-, Sozial- und Lernkompetenz. Drei Voraussetzungen tragen das "
      "(Kinderpflege, S. 223 bis 225):</p>"
      "<p><span class='lbl'>Enkulturation:</span> das Hineinwachsen in eine Kultur: Sprache, "
      "Gefühlsausdruck, Regeln des Miteinanders.</p>"
      "<p><span class='lbl'>Sozialisation:</span> das Verinnerlichen von Normen und Werten, ein "
      "lebenslanger Prozess.</p>"
      "<p><span class='lbl'>Personalisation:</span> das Ausbilden einer eigenen, unverwechselbaren "
      "Persönlichkeit mit freiem Handeln, Reflexionsfähigkeit und Verantwortungsbereitschaft.</p>"
      "<p>Erziehungsziele, die Sie selbst nicht teilen, verurteilen Sie nicht, sondern setzen sich "
      "mit der anderen Kultur auseinander (S. 227 bis 229).</p>")
pages.append(p)

# ============================ BLATT 8 · MmB I =========================
p = Page("grau", "Vertiefung MmB I: Handeln, Würde, Fürsorge",
         "Nur MmB · kein eigenes Lernziel · nach HEP Band 1, deutsches Berufsbild", 8, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="f", nxt="weiter auf Blatt 9 &#8594;", nxt_key="grau")

p.box(17, 30, 126, 94, "Vertiefung MmB · zu Schritt 3", "Handeln, Würde und Autonomie",
      "<p><span class='lbl'>Handeln.</span> Nach Aristoteles unterscheidet man technisch-praktisches "
      "Handeln (Herstellen) und sittlich-praktisches Handeln. Nur Letzteres, Handeln mit und an "
      "anderen Menschen, entspricht dem Handeln unter moralischen Aspekten (HEP, S. 91).</p>"
      "<p><span class='lbl'>Kant.</span> Leben Sie so, dass Sie den anderen Menschen zugleich als "
      "Zweck aus sich selbst und nie bloss als Mittel brauchen. Jeder Mensch bleibt auch "
      "Subjekt. Autonomie ist bei Kant von Willkür unterschieden, weil sie die Verantwortung für "
      "das eigene Handeln einschliesst (HEP, S. 91 bis 92).</p>"
      "<p class='lue'><span class='mk'>deutsch</span>HEP stützt die Würde auf Artikel 1 und die "
      "Autonomie auf Artikel 2 des deutschen Grundgesetzes. Das ist nicht Schweizer Recht. "
      "Schweizer Entsprechung: ergänzen (Quelle fehlt).</p>"
      "<p><span class='lbl'>Gegenposition.</span> Ansätze, die Würde nur an Vernunftfähigkeit oder "
      "eigene Interessen knüpfen, etwa bei Peter Singer, würden Menschen im Koma, Demenzkranken "
      "oder Neugeborenen keine Würde zusprechen (HEP, S. 92).</p>")
p.box(149, 30, 131, 94, "Vertiefung MmB · zu Schritt 2", "Fürsorge und Verantwortung",
      "<p>Das deutsche Wort Fürsorge hat oft einen negativen Beiklang von Fremdbestimmung und "
      "Abhängigkeit. In der Ethik kommt der Begriff eher aus dem amerikanischen Raum («Care»). "
      "Heidegger unterscheidet zwei Varianten (HEP, S. 93 bis 94). Careum fasst Fürsorge "
      "positiv (S. 34 bis 35).</p>"
      "<p><span class='lbl'>Verantwortung</span> bei Hans Jonas gilt nicht nur im Nahbereich, "
      "sondern auch gegenüber Gesellschaft und Natur und in die Zukunft gerichtet (HEP, S. 94). "
      "In der Heilerziehungspflege besteht wegen des Machtgefälles eine besondere "
      "Verantwortung, es nicht auszunutzen. Conradi plädiert für eine «Ethik der Achtsamkeit» "
      "(S. 100).</p>"
      "<p class='lue'><b>Zurück zu Schritt 2 auf Blatt 3:</b> Prüfen Sie, ob Ihre Fürsorge "
      "einspringt oder vorspringt.</p>")
pages.append(p)

# ============================ BLATT 9 · MmB II ========================
p = Page("grau", "Vertiefung MmB II: Gerechtigkeit und Theorien",
         "Nur MmB · kein eigenes Lernziel · nach HEP Band 1, S. 95 bis 101", 9, T)
p.strips(prev="&#8592; von Blatt 8", prev_key="grau", nxt="weiter auf Blatt 10 &#8594;", nxt_key="grau")

NUSS = ("<table class='tbl2'><tr><th>Grunderfahrung</th><th>Grundfähigkeit (Auszug)</th></tr>"
        "<tr><td>Sterblichkeit</td><td>Leben: ein menschliches Leben normaler Dauer leben</td></tr>"
        "<tr><td>Körperlichkeit</td><td>Körperliche Integrität: sich frei bewegen, sicher vor Übergriffen</td></tr>"
        "<tr><td>Frühkindliche Entwicklung</td><td>Gefühle: Bindungen aufbauen</td></tr>"
        "<tr><td>Verbundenheit mit anderen Menschen</td><td>Zugehörigkeit: an sozialer Interaktion teilhaben</td></tr>"
        "<tr><td>Humor und Spiel</td><td>Spiel: lachen, spielen, Erholung geniessen</td></tr></table>")
p.box(17, 30, 150, 94, "Vertiefung MmB · zu Schritt 2", "Gerechtigkeit nach Rawls und Nussbaum",
      "<p><b>Rawls</b> versteht Gerechtigkeit als Fairness: Unter einem «Schleier des Nichtwissens» "
      "gelten gleiche Grundfreiheiten für alle, und Ungleichheiten sind nur zulässig, wenn "
      "Chancengleichheit besteht und sie den am wenigsten Begünstigten nützen (HEP, S. 95 bis 97). "
      "<b>Nussbaum</b> kritisiert, dass Minderheiten bei Rawls zu wenig vorkommen, und nennt "
      "zehn Grunderfahrungen mit Grundfähigkeiten (S. 97):</p>" + NUSS +
      "<p class='lue' style='margin-top:1.4mm;'><span class='lbl'>Auszug, 5 von 10 Zeilen: "
      "ergänzen</span> (vollständig in HEP, S. 97). <span class='mk'>anderes Modell</span>Careum "
      "nennt Verteilungs- und Tauschgerechtigkeit.</p>")
p.box(173, 30, 107, 94, "Vertiefung MmB · zu Schritt 2", "Pflichtenethik und Utilitarismus",
      "<p>Als Hauptströmungen gelten die <b>Pflichtenethik</b> (Kant, in Deutschland stark "
      "verankert) und der <b>Utilitarismus</b> (Bentham, Mill, in angelsächsischen Ländern "
      "stärker). Die <b>Care-Ethik</b> ergänzt beide: Sie geht von asymmetrischen Beziehungen aus "
      "(Gilligan, Tronto; HEP, S. 98 bis 100).</p>"
      "<p>Man unterscheidet Handlungsutilitarismus (jede einzelne Handlung wird bewertet) und "
      "Regelutilitarismus (Regeln werden bewertet; S. 99). Tronto nennt vier Elemente guter Sorge: "
      "Achtsamkeit, Verantwortung, Kompetenz und die Fähigkeit, umsichtig und einfühlsam zu "
      "reagieren (S. 99 bis 100).</p>")
p.box(17, 130, 263, 33, "Vertiefung MmB · zu Schritt 2", "Zwei Wortlisten, ein Inhalt",
      "<p>Weil sich Theorien schwer auf die Praxis übertragen lassen, formulierten Beauchamp und "
      "Childress vier Prinzipien mittlerer Reichweite. Keines ist den anderen übergeordnet; sie "
      "werden nebeneinander angewendet, ohne dass eine eindeutige Lösung folgt (HEP, S. 101). "
      "Dem Sinn nach, nicht deckungsgleich: <b>Careum</b> Fürsorge = <b>HEP</b> Benefizienz · "
      "Nicht-schaden = Non-Malefizienz · Autonomie = Respekt vor der Autonomie · Gerechtigkeit = "
      "Gerechtigkeit.</p>")
pages.append(p)

# ============================ BLATT 10 · MmB III ======================
p = Page("grau", "Vertiefung MmB III: Heilerziehungspflege",
         "Nur MmB · kein eigenes Lernziel · nach HEP Band 1, S. 102 bis 104, deutsche Fachgeschichte", 10, T)
p.strips(prev="&#8592; von Blatt 9", prev_key="grau")

p.box(17, 30, 132, 82, "Vertiefung MmB · zu Schritt 3", "Das Menschenbild der Heilerziehungspflege",
      "<p>Die Heilerziehungspflege beansprucht ein Menschenbild, das sich von der Menschenverachtung "
      "im nationalsozialistischen Deutschland absetzt (HEP, S. 102). Die UN-Behindertenrechts"
      "konvention verlangt, die Achtung der Rechte und der Würde zu fördern (S. 103 bis 104).</p>"
      "<p class='lue'><span class='mk'>deutsch</span>Die Auseinandersetzung mit Singer 1989, die "
      "«Krüppelbewegung» und eine Talkshow 2007 gehören zur deutschen Fachgeschichte. Eine "
      "Schweizer Entsprechung nennt die Quelle nicht.</p>")
p.box(155, 30, 133, 68, "Vertiefung MmB · zu Schritt 3", "Wenn Verträge nicht reichen",
      "<p>Weil Behinderung häufig mit eingeschränkter Autonomie einhergeht, reicht eine "
      "<b>Vertragsethik</b> unter autonomen Subjekten für die Heilerziehungspflege nicht aus.</p>"
      "<p><b>Levinas</b> bietet einen anderen Ansatz: Im Antlitz des anderen, das für Wesen, Kern "
      "und Verletzlichkeit steht, wird der Mensch zum moralischen Subjekt herausgefordert, ohne "
      "dass allgemeine Prinzipien nötig wären (HEP, S. 103 bis 104).</p>")
p.stop(17, 118, 271, 22, "Heikle Stellen",
       "Dieses Blatt enthält heikle Stellen: Menschenverachtung und massenhafte Ermordung von "
       "Menschen mit Behinderung im «Dritten Reich» (HEP, S. 102) und die Thesen von Peter Singer. "
       "Ob Sie das Blatt lesen, entscheiden Sie selbst, und niemand muss sich dazu äussern.", key="grau")
pages.append(p)


if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls208_lernende.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
