# -*- coding: utf-8 -*-
"""LS 2.14 Lernendenset: Kette in fuenf Schritten, zwei Weichen, Abzweig, Klammer. 6 Blaetter."""
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 6
pages = []

Page.BAND = ("<b>Rahmen um alles: Das Wohl der betreuten Personen.</b> "
             "Alle Fachpersonen arbeiten auf ein übergeordnetes gemeinsames Ziel hin: das Wohl "
             "beziehungsweise die Lebensqualität der betreuten Personen.")
Page.FOOT_L = "LS 2.14 · Mit Fachpersonen interprofessionell zusammenarbeiten · HK d2 · Lernzielnummern wie in der LS-Notiz"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
.leer { width:100%; border-collapse:collapse; font-size:8.6pt; }
.leer th { background:var(--bg); color:var(--dk); text-align:left; padding:1.1mm 1.6mm;
           border:0.3mm solid var(--ln); }
.leer td { border:0.3mm solid var(--ln); height:6.4mm; }
.zu { font-size:8.8pt; line-height:1.28; color:#444; }
"""

Page.REG = {
    "Worüber sprechen wir, wenn wir von Zusammenarbeit sprechen?":
        ("sprechen", None),
    "Geht es um Fachwissenschaften oder um Berufe?": ("weiche", None),
    "Wer gehört alles dazu?": ("personen", lambda w, c, d: I.dia_stern(w, c)),
    "Wer gehört in Ihrem Betrieb dazu?": ("lupe", None),
    "Wozu tun die Beteiligten das gemeinsam?": ("herz", None),
    "Reicht Ihr eigenes Fachwissen für diese Situation?": ("weiche", None),
    "Was muss gegeben sein, damit sie gelingt?": ("schichten", None),
    "Wenn es nicht gelingt": ("warnung", None),
    "Was ist jetzt anders als am Anfang?": ("frage", lambda w, c, d: I.dia_fassungen(w, c)),
}


def DIA(fn, boxw, key):
    """Diagramm mitten im Kastentext einbetten (Breite = Kasten minus Rand und Innenabstand)."""
    return f'<div style="margin:0 0 2.2mm 0;">{fn(boxw - 6.6, PAL[key][0])}</div>'


def J(p, x, y, w, h, text, key=None):
    p.el("jump", x, y, w, h, text, key)


def TG(p, x, y, w, h, text):
    p.el("tag", x, y, w, h, text)


# ======================= BLATT 1 · ÜBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.14 · fünf Schritte, zwei Weichen · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, nr, titel, sub, blatt, key, icon, label="SCHRITT"):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    nrtxt = f"{label} {nr}" if nr else label
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{nrtxt}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.6pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:7.4pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


p.el("rowlab", 9, 27, 270, 5, "Die Kette · hier klären Sie, wer, wozu und was")
KW, KG = 49.2, 6.0
X = [9 + i * (KW + KG) for i in range(5)]
R1 = [(1, "Worüber sprechen wir?", "interdisziplinär oder interprofessionell, Disziplin und Profession", 2, "a", "sprechen"),
      (2, "Wer gehört alles dazu?", "Berufsgruppen und Stellen rund um eine betreute Person", 3, "b", "personen"),
      (3, "Wer gehört in Ihrem Betrieb dazu?", "Ihre eigene Übersicht, Zeile für Zeile", 3, "b", "lupe"),
      (4, "Wozu tun wir das gemeinsam?", "Sinn und Zweck, Spannungen, das Wohl der betreuten Personen", 4, "c", "herz"),
      (5, "Was muss gegeben sein?", "Bedingungen auf drei Ebenen, damit es gelingt", 5, "d", "schichten")]
for x, (nr, t, s, bl, k, ic) in zip(X, R1):
    kach(x, 33, KW, 26, nr, t, s, bl, k, ic)
# Kettenpfeile: 1 nach 2 (ueber Weiche 1), 2 nach 3, 4 nach 5 (ueber Weiche 2).
# Zwischen 3 und 4 steht bewusst kein Pfeil: Reihenfolge, keine Kette.
for i in (0, 1, 3):
    p.line([(X[i] + KW + 0.4, 46), (X[i] + KW + KG - 0.4, 46)])

p.el("wbar", 9, 66, 133, 16,
     "<b>Weiche 1 · Blatt 2</b> &nbsp; Geht es um Fachwissenschaften oder um Berufe? Berufe "
     "(interprofessionell) sind in Ihrem Berufsalltag der Normalfall: Der Weg geht mit Schritt 2 weiter.")
p.el("wbar", 146, 66, 133, 16,
     "<b>Weiche 2 · Blatt 4</b> &nbsp; Reicht Ihr eigenes Fachwissen für diese Situation? Nein: "
     "Sie ziehen andere Fachpersonen bei. Der Weg geht mit Schritt 5 weiter.")

p.el("rowlab", 9, 91, 270, 5, "Wenn es nicht gelingt, und zum Schluss")
kach(9, 97, KW, 26, "", "Wenn es nicht gelingt", "Konflikte vorprogrammiert, Teilratschläge", 5, "e", "warnung",
     label="ABZWEIG")
kach(9 + KW + KG, 97, KW, 26, "", "Was ist jetzt anders?", "die Leitfrage nochmals beantworten", 6, "f",
     "frage", label="KLAMMER")

p.raw(9, 129, 104.4, 26, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1.2mm;">Eine Frage begleitet Sie durch alle Blätter</div>
  <div style="font-size:8.2pt;line-height:1.32;">
  <i>Wer gehört hier zur Zusammenarbeit, wozu tun die Beteiligten das gemeinsam, und was muss
  gegeben sein, damit sie gelingt?</i> Sie beantworten sie am Anfang spontan und auf Blatt 6 mit
  Fachbegriffen nochmals.</div>
</div>""")

p.raw(119, 91, 160, 46, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1.2mm;">So lesen Sie diese sechs Blätter</div>
  <div style="font-size:8.2pt;line-height:1.32;">
  Aneinandergelegt ergeben die Blätter 2 bis 5 eine durchgehende Kette, Blatt 6 schliesst sie ab.
  Farbige Kästen sind Schritte, schwarz umrandete Kästen sind <b>Weichen</b>: Dort entscheiden
  Sie, wie es weitergeht. Gestrichelte Kästen sind Hinweise oder Abzweige. Zwischen Schritt 3 und
  Schritt 4 steht kein Pfeil: Es ist eine Reihenfolge, keine Kette. Über allen Blättern läuft das
  sandfarbene Band mit dem Rahmen.<br>
  <b>Die Farben:</b> blau Wörter klären, petrol wer gehört dazu, grün wozu, orange was muss gegeben
  sein, rot wenn es nicht gelingt, violett die Frage nochmals beantworten.<br>
  <b>Kind:</b> und <b>MmB:</b> kennzeichnen, was nur für Ihre Fachrichtung gilt. Wo
  <b>ergänzen</b> steht, nennt Ihr Lehrmittel nichts: Das ergänzen Sie selbst. Wo
  <b>deutsch</b> steht, stammt die Stelle oder Regelung aus Deutschland, nicht aus der Schweiz.</div>
</div>""")

ALT = [("Wer sitzt am Tisch?", "Welche Berufsgruppen, Stellen und Angehörigen gehören zu dieser betreuten Person?"),
       ("Wozu tun wir das gemeinsam?", "Das Ziel ist das Wohl und die Lebensqualität der betreuten Person."),
       ("Versteht die andere Seite, was ich tue?", "Mein Handeln für andere Berufsgruppen gut nachvollziehbar machen."),
       ("Was fehlt, damit es klappt?", "Zeit, Rollen, gemeinsame Ziele, Respekt, Wertschätzung, Vertrauen: gegeben oder fehlend?"),
       ("Ist die betreute Person einbezogen?", "Kann sie ihre Anliegen und Bedürfnisse einbringen?")]
cards = ""
for n, (t, s) in enumerate(ALT, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.6mm 2mm;">'
              f'<div style="font-size:8.6pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:7.4pt;line-height:1.22;margin-top:.7mm;">{s}</div></div>')
p.raw(9, 168, 270, 24, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 38mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.6mm 2mm;">
    <div style="font-size:9pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:7.4pt;line-height:1.22;margin-top:.7mm;">Die Kette ist Ihr Lerngerüst.
    Im Betrieb bleiben Ihnen diese fünf Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 ==============================
p = Page("a", "Wörter klären",
         "Schritt 1 und Weiche 1 · Worüber sprechen wir, wenn wir von Zusammenarbeit sprechen?", 2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.box(17, 33, 152, 157, "Schritt 1 · Lernziel 1",
      "Worüber sprechen wir, wenn wir von Zusammenarbeit sprechen?",
      "<p>Die beiden Wörter <b>interdisziplinär</b> und <b>interprofessionell</b> werden oft "
      "gleichbedeutend gebraucht. Unterscheiden lassen sie sich dennoch: Der Hauptunterschied "
      "liegt wohl in der <b>Betrachtungsweise</b> (Careum HKB D, S. 27).</p>"
      + DIA(I.dia_disz_prof, 152, "a") +
      "<p><span class='lbl'>Was sich ergänzt.</span> Das berufsspezifische Fachwissen und die "
      "Fertigkeiten ergänzen sich und stehen nicht nur additiv nebeneinander. Im Fokus stehen "
      "immer die betreuten Personen (S. 27).</p>"
      "<p><span class='lbl'>Kind:</span> Ihr Lernziel verlangt, die Begriffe zusammen mit anderen "
      "Lernenden schriftlich und mündlich zu erläutern. Kinderpflege (S. 52) nähert sich über das "
      "Stichwort <b>Kooperation</b>: Ein Team kann aus verwandten Berufsgruppen (Disziplinen) "
      "bestehen, etwa Heilpädagogen und Logopäden; das Buch nennt es interdisziplinäres Arbeiten "
      "oder multiprofessionelle Teams. Careum nennt den Heilpädagogen bei der interprofessionellen "
      "Zusammenarbeit (S. 27). Beide Fassungen gelten, mit Buchangabe.</p>"
      "<p><span class='lbl'>MmB:</span> HEP Band 1 (S. 651) definiert interdisziplinär enger: das "
      "eigene Arbeitsverhalten mit dem Vorgehen anderer Berufsgruppen unter einer gemeinsamen "
      "Zielperspektive abstimmen. Das Buch nennt auch «Transdisziplinarität» (S. 655); sie steht "
      "nicht in Ihrem Lernziel.</p>",
      "ein Wort für das, was rund um eine betreute Person geschieht, und die Unterscheidung: "
      "interprofessionell schaut auf Berufe und ihre Wirksamkeit, interdisziplinär auf "
      "Fachwissenschaften. Schreiben Sie eine Fassung auf und nennen Sie das Buch dazu.")

p.gate(180, 65, 100, 46, "Weiche 1 · nach Schritt 1",
       "Geht es um Fachwissenschaften oder um Berufe?",
       "<p>Das Lehrmittel gebraucht ab hier nur noch den Begriff <b>interprofessionelle "
       "Zusammenarbeit</b>, weil Sie als Fachperson Betreuung es meist mit ihr zu tun haben "
       "(Careum HKB D, S. 28).</p>")

p.stop(180, 119, 48, 40, "Fachwissenschaften (interdisziplinär)",
       "Spielt in Ihrem Berufsalltag eine untergeordnete Rolle (Careum HKB D, S. 28). Hier geht "
       "der Weg nicht weiter.")
J(p, 232, 119, 48, 40,
  "<b>Berufe (interprofessionell): weiter mit Schritt 2</b>Für Ihren Berufsalltag gilt der "
  "Beruf als Ausgangspunkt. Das Wort «interprofessionell» begleitet Sie weiter, auf Blatt 3.", "b")
p.line([(169, 88), (178, 88)])
p.line([(204, 111), (204, 117)])
p.line([(256, 111), (256, 117)])
pages.append(p)

# ============================ BLATT 3 ==============================
p = Page("b", "Wer gehört dazu",
         "Schritt 2 und Schritt 3 · Wer gehört alles dazu, und wer gehört in Ihrem Betrieb dazu?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="c")

p.box(17, 32, 130, 110, "Schritt 2 · Lernziel 4",
      "Wer gehört alles dazu?",
      "<p>Das Lehrmittel zeigt die Zusammenarbeit als Stern: Die betreute Person steht in der "
      "Mitte, ringsum stehen sechs Berufsgruppen. Die Pfeile laufen in beide Richtungen "
      "(Careum HKB D, S. 28, Abb. 1).</p>",
      "eine Liste der Berufsgruppen und Stellen, die rund um eine betreute Person vorkommen "
      "können. Alle tauschen sich mit allen aus, nicht nur mit der betreuten Person. Welche davon "
      "zu Ihrem Betrieb gehören, klären Sie in Schritt 3.")

p.box(156, 32, 124, 82, "Schritt 3 · Lernziel 2",
      "Wer gehört in Ihrem Betrieb dazu?",
      "<p>Hier steht kein Fachtext, denn die Übersicht für Ihren Betrieb gibt es in keinem Buch. "
      "Sie recherchieren sie selbst: eine Zeile je Stelle oder Funktion, dazu, woher Sie sie "
      "kennen. Keine Namen von Personen.</p>",
      "die erste Zeile Ihrer Übersicht mit Stelle oder Funktion und Quelle. Die Übersicht bleibt "
      "offen, Sie ergänzen sie später.",
      dia='<table class="leer"><tr><th style="width:52%;">Stelle oder Funktion</th>'
          '<th>woher ich sie kenne</th></tr>'
          + '<tr><td></td><td></td></tr>' * 4 + '</table>')

J(p, 156, 120, 124, 22,
  "<b>Weiter auf Blatt 4: Reihenfolge, keine Kette</b>Sie wissen jetzt, wer rund um eine "
  "betreute Person dazugehören kann, und fragen, wozu diese Menschen zusammenarbeiten. "
  "Gestützt ist das auf die Beispiele aus Schritt 2, nicht auf Ihre eigene Übersicht.", "c")
p.line([(147, 62), (154, 62)])
p.box(17, 145, 263, 51, "Zu Schritt 2 · Fälle und Fachrichtung",
      "Beispiele aus Ihren Lehrmitteln",
      "<div style='column-count:3;column-gap:5mm;font-size:8.6pt;line-height:1.28;'>"
      "<p><span class='lbl'>Drei Praxisfälle (Careum HKB D).</span> Standortsitzung im Schulhort: "
      "zwei externe Fachpersonen, ein Lernender, die Mutter des Kindes, die Berufsbildnerin "
      "(S. 27). Computerkurs: Der Bezugsfachmann Betreuung organisiert eine Sitzung mit Beiständin, "
      "Neurologin, Werkatelierleiter und Gruppenleiterin (S. 28). Zeltfall: Gespräch mit der "
      "betreuten Frau, ihren Eltern, dem Arzt und der Gruppenleiterin (S. 30).</p>"
      "<p><span class='lbl'>Kind (Kinderpflege, S. 52, Abb. 3.7).</span> Netz um die "
      "Kindertageseinrichtung, zum Beispiel Erziehungsberatungsstelle, Logopäden, Ergotherapeuten, "
      "Kinderärzte, Selbsthilfegruppen. Jugendamt, Gesundheitsamt, Sozialamt, Frühförderstelle, "
      "schulvorbereitende Einrichtung und mobiler sonderpädagogischer Dienst sind "
      "<b>deutsch</b>. Die Schweizer Entsprechung nennt das Lehrmittel nicht, sie gehört in Ihre "
      "Recherche: <b>ergänzen</b>. Kinderpflege S. 26 (Tab. 1.6) ordnet Berufe nach Angebotsformen. Kinderpfleger, Heilerziehungspfleger, Sozialassistent und Altenpfleger sind deutsche Berufe (<b>deutsch</b>): <b>ergänzen</b>.</p>"
      "<p><span class='lbl'>MmB (HEP Band 1, S. 652 bis 653).</span> Die Spannweite reicht vom "
      "Mediziner bis zum Sozialpädagogen, dazu kommen Verwaltungsfachkräfte, Freiwillige und "
      "ehrenamtlich Tätige. Die Liste im Buch ist offen. MDK und WfbM stammen aus dem deutschen "
      "System (<b>deutsch</b>); die Langformen nennt das Buch nicht und eine Schweizer "
      "Entsprechung auch nicht: <b>ergänzen</b>.</p></div>", key="b")
pages.append(p)

# ============================ BLATT 4 ==============================
p = Page("c", "Wozu und wann",
         "Schritt 4 und Weiche 2 · Wozu tun die Beteiligten das gemeinsam, und reicht Ihr Fachwissen?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="d")

p.box(17, 30, 124, 165, "Schritt 4 · Lernziel 3 (erster Teil)",
      "Wozu tun die Beteiligten das gemeinsam?",
      "<p><span class='lbl'>Sinn und Zweck.</span> Ansätze, Denkweisen und Methoden verschiedener "
      "Wissenschaften und Berufe für gemeinsame Aufgaben nutzen. Die Aktivitäten werden so koordiniert, dass ein "
      "übergeordnetes gemeinsames Ziel verfolgt wird und neue Ideen entstehen können (Careum "
      "HKB D, S. 28). Institutionell betreuen ist ohne Zusammenarbeit nicht verantwortbar. Das "
      "Lehrmittel stellt dazu drei Fragen (S. 29):</p>"
      + DIA(I.dia_dreifragen, 124, "c") +
      "<p><span class='lbl'>Wichtig.</span> Zusammenarbeit heisst nicht, dass alle gleicher "
      "Meinung sind: Gerade im offenen und ehrlichen Dialog entstehen neue Sichtweisen (S. 28).</p>"
      "<p><span class='lbl'>Berufskodex Soziale Arbeit</span> (AvenirSocial, 2010), wie ihn Ihr "
      "Lehrmittel wiedergibt: Fachpersonen müssen bei komplexen Problemen interprofessionell "
      "arbeiten und ihr Fachwissen transparent und gewinnbringend einbringen (S. 30). Der "
      "Wortlaut des Kodex steht nicht im Lehrmittel: <b>ergänzen</b>.</p>"
      "<p><span class='lbl'>Partizipation.</span> Die betreuten Personen bringen ihre Anliegen und "
      "Bedürfnisse ein und werden in Entscheidungen einbezogen (S. 30).</p>"
      "<p style='background:#fff;border:0.35mm dashed #1F7A70;border-radius:1.2mm;padding:1.4mm 1.8mm;'>"
      "<span class='lbl'>Zurück zu Schritt 1 auf Blatt 2:</span> Dort stand die Ergänzung "
      "des Fachwissens (S. 27). Hier ergänzen sich die Berufe rund um eine betreute Person (S. 29).</p>",
      "Sie können in eigenen Worten sagen, wozu Fachleute zusammenarbeiten (ein gemeinsames "
      "Ziel, das Wohl der betreuten Personen) und wo es spannungsreich wird. Zusammenarbeit heisst "
      "nicht, dass alle gleicher Meinung sind, und die betreute Person bringt ihre Anliegen ein.")

p.gate(150, 30, 130, 50, "Weiche 2 · nach Schritt 4",
       "Reicht Ihr eigenes Fachwissen für diese Situation?",
       "<p><b>Nein, die Situation ist komplex.</b> Eine einzelne Profession bewältigt sie nicht "
       "zielführend: Zusammenarbeit ist unabdingbar. <b>Nein, es ist eine Abklärung,</b> die Sie "
       "allein nicht leisten können oder die nicht zu Ihren Kompetenzen gehört: andere "
       "Fachpersonen beiziehen (Careum HKB D, S. 29). <b>Ja:</b> Dazu sagt das Lehrmittel nichts, "
       "die Quelle schweigt.</p>")

p.box(150, 120, 130, 67, "Fachrichtung · zu Schritt 4",
      "Kind und MmB: was Ihr Lehrmittel dazu sagt",
      "<p><span class='lbl'>Kind:</span> Kitas kooperieren, Schulen arbeiten mit Kitas, Kitas mit "
      "Vereinen zusammen. Gute Vernetzung im Sozialraum erleichtert den Austausch von "
      "Informationen, senkt den Koordinationsaufwand und verbessert die Zusammenarbeit "
      "(Kinderpflege, S. 53). Die Finanzierung zusätzlicher Fachkräfte beschreibt das Buch für "
      "Deutschland (<b>deutsch</b>, S. 267); die Schweizer Regelung nennt es nicht: "
      "<b>ergänzen</b>.</p>"
      "<p><span class='lbl'>MmB:</span> HEP Band 1 stellt Spezialistentum und Ganzheitlichkeit "
      "gegenüber. Beides birgt Gefahren, das Buch entscheidet nicht (S. 652 bis 653). Beispiel: "
      "Eine Mutter erhält von vielen Fachleuten einander widersprechende Ratschläge und fühlt "
      "sich allein gelassen (S. 653). Die Zusammenarbeit reicht vom einmaligen Austausch bis zum "
      "dauerhaften Team (S. 653).</p>")
J(p, 150, 90, 130, 22,
  "<b>Weiter mit Schritt 5 auf Blatt 5</b>Wenn Zusammenarbeit nötig ist, fragen Sie, was dafür "
  "gegeben sein muss. Sie entscheiden, wann Sie andere Fachpersonen beiziehen: bei komplexen "
  "Situationen und bei Abklärungen ausserhalb Ihrer Kompetenzen.", "d")
p.line([(141, 55), (148, 55)])
p.line([(215, 80), (215, 88)], "nein", 217, 80, 14)
pages.append(p)

# ============================ BLATT 5 ==============================
p = Page("d", "Was muss gegeben sein",
         "Schritt 5 und Abzweig · Was muss gegeben sein, damit die Zusammenarbeit gelingt?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="c", nxt="weiter auf Blatt 6 &#8594;", nxt_key="f")

p.box(17, 33, 124, 154, "Schritt 5 · Lernziel 3 (zweiter Teil)",
      "Was muss gegeben sein, damit sie gelingt?",
      "<p>Alle Beteiligten brauchen fachliches Wissen, das sie gekonnt einbringen. Dazu kommen "
      "Bedingungen auf drei Ebenen (Careum HKB D, S. 30 bis 31, Tab. 3):</p>"
      + DIA(I.dia_ebenen3, 124, "d") +
      "<p><span class='lbl'>Fazit des Lehrmittels (S. 31).</span> Sie kennen Ihre beruflichen "
      "Kompetenzen und die Erwartungen an Ihre Rolle, achten die Kompetenzen anderer "
      "Berufsgruppen und machen Ihr Handeln <b>transparent</b>, also für andere gut verständlich "
      "und nachvollziehbar.</p>"
      "<p style='background:#fff;border:0.35mm dashed #C0761E;border-radius:1.2mm;padding:1.4mm 1.8mm;'>"
      "<span class='lbl'>Zurück zu Schritt 2 auf Blatt 3:</span> Legen Sie die drei Ebenen an eine "
      "Sitzung an, die Sie schon kennen, etwa an den Zeltfall des Lehrmittels (Auftrag D2-20, S. 31).</p>",
      "eine Auslegeordnung für eine Situation: welche Bedingungen auf den drei Ebenen schon "
      "gegeben sind, welche fehlen und welche Sie selbst ergänzen würden. Die Tabelle ist nicht "
      "abschliessend.")

p.box(150, 33, 130, 68, "Fachrichtung · zu Schritt 5",
      "Kind und MmB: was Ihr Lehrmittel dazu sagt",
      "<p><span class='lbl'>Kind:</span> Ein multiprofessionelles Team verlangt von allen "
      "Beteiligten eine hohe Kommunikationsbereitschaft und Respekt vor anderen Fachdisziplinen "
      "(Kinderpflege, S. 52).</p>"
      "<p><span class='lbl'>MmB:</span> Vier Anforderungen an die Fachperson: "
      "Kommunikationskompetenzen und Verhandlungsgeschick, Teamfähigkeit, Empathie und Kenntnis "
      "der Perspektiven anderer Berufe (HEP Band 1, S. 652). Die Bereitschaft zur Kooperation "
      "muss stärker sein als das Bedürfnis nach Abgrenzung; zugleich dürfen die Beiträge der "
      "Berufe ihre eigenständige Bedeutung nicht verlieren (S. 655). Wer die Ziele und Methoden "
      "des gemeinsamen Handelns bestimmt, lässt das Buch offen. Teamgespräch: Westermann "
      "S. 393 bis 396 liegt nicht vor, <b>ergänzen</b>.</p>")

p.box(150, 111, 130, 54, "Abzweig · zu Schritt 4 und 5",
      "Wenn es nicht gelingt",
      "<p>Konflikte sind vorprogrammiert, wenn Fachpersonen ihre Erwartungen und fachlichen "
      "Hintergründe nicht transparent darlegen, die Sichtweisen der anderen nicht anhören oder "
      "ihre Macht ausspielen (Careum HKB D, S. 29).</p>"
      "<p><span class='lbl'>MmB:</span> Eine Mutter erhält unterschiedliche, einander "
      "widersprechende Ratschläge und fühlt sich allein gelassen (HEP Band 1, S. 653).</p>"
      "<p>Wenn Bedingungen fehlen, entstehen Konflikte, oder die betreute Person bleibt mit "
      "Teilratschlägen allein. Sie erkennen das früh.</p>", key="e")
p.line([(141, 138), (148, 138)], dashed=True, grey=True)
pages.append(p)

# ============================ BLATT 6 ==============================
p = Page("f", "Zurück zur Frage",
         "Klammer · Was ist jetzt anders als am Anfang? Dazu die Randverweise des Lehrmittels", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="d")

p.box(17, 39, 150, 144, "Klammer über Schritt 1 bis 5",
      "Was ist jetzt anders als am Anfang?",
      "<p>Sie haben am Anfang eine Frage spontan und ohne Fachbegriffe beantwortet. Beantworten "
      "Sie sie jetzt nochmals mit Fachbegriffen und vergleichen Sie.</p>"
      "<p><span class='lbl'>Kind:</span> Bei einer Standortsitzung im Schulhort besprechen zwei "
      "externe Fachpersonen, ein Lernender, die Mutter des Kindes und die Berufsbildnerin die "
      "Entwicklung des Kindes im letzten halben Jahr, und aufgrund der Berichte wird das weitere "
      "Vorgehen beschlossen (Careum HKB D, S. 27).</p>"
      "<p><span class='lbl'>MmB:</span> Ein Mann möchte an einem Computerkurs teilnehmen und den "
      "Weg dorthin ohne Begleitung bewältigen. Sein Bezugsfachmann Betreuung organisiert eine "
      "Sitzung mit der Beiständin, der behandelnden Neurologin, dem Werkatelierleiter und der "
      "Gruppenleiterin, damit gemeinsam eine für alle stimmige Lösung gefunden wird (Careum HKB D, "
      "S. 28).</p>"
      "<p><span class='lbl'>Beide:</span> Wer gehört hier zur Zusammenarbeit, wozu tun die "
      "Beteiligten das gemeinsam, und was muss gegeben sein, damit sie gelingt?</p>",
      "zwei Fassungen Ihrer Antwort auf dieselbe Frage und zwei Sätze dazu, was sich verändert "
      "hat. Das zeigt Ihnen, was Sie jetzt benennen können.")

p.box(177, 63, 111, 66, "Sprungmarken · Randverweise des Lehrmittels",
      "Hier geht es in anderen Handlungskompetenzen weiter",
      "<p>Das Lehrmittel verweist am Rand von Seite 29 bis 31 auf:</p>"
      "<ul>"
      "<li><b>HK A5</b> «An der Bewältigung von Konflikten mitarbeiten», bei den Konflikten</li>"
      "<li><b>HK A1</b> «Berufskodex» und <b>HK C1</b> «Partizipation», bei Kodex und Partizipation</li>"
      "<li><b>HK A3</b> «Professionelle Beziehungen gestalten», <b>HK A4</b> «Situations- und "
      "adressatengerecht kommunizieren» und <b>HK A5</b>, bei den Bedingungen</li>"
      "<li><b>HK A1</b> «Die Rolle der Fachperson Betreuung», beim Fazit</li>"
      "</ul>", key="grau", icon="weiche")

J(p, 177, 137, 111, 30,
  "<b>Noch offen im Lehrmittel</b>Was Konfliktfähigkeit umfasst, nennt das Lehrmittel nur als Stichwort (Careum S. 31). Wer für die Bedingungen der ersten Ebene sorgt, sagt es nicht (S. 30). Wo das Einbringen der eigenen Sicht endet und das "
  "Ausspielen von Macht beginnt, beantwortet das Lehrmittel nicht. Ob die betreute Person "
  "selbst am Tisch sitzt, auch nicht: Fragen Sie im Alltag danach.", "grau")
pages.append(p)

if __name__ == "__main__":
    import re
    html = re.sub(r"\bS\. (\d)", "S.&nbsp;\\1", document(pages, CSS_X))
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_lernende.html", html)
    print("Blätter:", len(pages))
