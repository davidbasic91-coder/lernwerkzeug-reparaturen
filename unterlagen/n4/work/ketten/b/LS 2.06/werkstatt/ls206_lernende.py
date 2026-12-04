# -*- coding: utf-8 -*-
"""LS 2.06 Lernendenset (7 Blaetter). Kette mit zwei Weichen, Auswahl Z, Abzweig, Klammer."""
from kette_layout import Page, document, PAL
import kette_grafik as I
import ls206_grafik as G

T = 7
pages = []

Page.BAND = ("<b>Rahmen um alles: Grundhaltung der Fachperson.</b> Sie ermöglichen der betreuten Person, "
             "ihre individuelle Sexualität auszuleben, und wahren die Intimsphäre aller. "
             "Prüfen Sie dazu Ihre eigene Haltung.")
Page.FOOT_L = ("LS 2.06 · Bedeutung der Sexualentwicklung und sexuellen Identität in der "
               "Beziehungsgestaltung erkennen und verstehen · HK c3")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
.zbar { border:0.45mm dashed var(--ln); border-radius:1.8mm; background:var(--bg); padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; color:#222; }
.zbar b { font-size:9.4pt; color:var(--dk); }
.src { font-size:8pt !important; line-height:1.25 !important; color:#666; }
.rb { background:#fff; border:0.35mm dashed var(--ln); border-radius:1.2mm; padding:1.3mm 1.8mm; }
.ab { background:#fff; border:0.35mm dashed #A8402F; border-radius:1.2mm; padding:1.3mm 1.8mm; }
.erg { background:#FFF1B8; border-bottom:0.3mm dashed #A07800; padding:0 .6mm; font-weight:700; }
.abw { color:#A8402F; font-weight:700; }
.kk { background:var(--bg); border-radius:1.2mm; padding:1.2mm 1.8mm; }
"""

ERG = lambda s: f"<span class='erg'>ergänzen:</span> {s}"

Page.REG = {
 "Was gehört alles zu Sexualität, und was ist bei Kindern anders als bei Erwachsenen?":
     ("frage", lambda w, c, d: G.dia_kind_erw(w, c)),
 "In welcher Phase ist die Person, und was geschieht dort?":
     ("treppe", lambda w, c, d: G.dia_phasen(w, c)),
 "Was verändert sich in der Pubertät und danach?":
     ("kreis", lambda w, c, d: G.dia_pubertaet(w, c)),
 "Passt der Entwicklungsstand zum Alter?": ("weiche", None),
 "Woraus besteht die sexuelle Identität eines Menschen?":
     ("schichten", lambda w, c, d: G.dia_bausteine(w, c)),
 "Auf wen richtet sich das Begehren, und welche Formen gibt es?":
     ("herz", lambda w, c, d: G.dia_formen(w, c)),
 "Welche Bereiche der Sexualität berührt die Situation?":
     ("kreise3", lambda w, c, d: G.dia_kreise(w, c)),
 "Wen begleiten Sie?": ("personen", None),
 "Wie begleiten Sie, und was gehört zu Ihrer Rolle?":
     ("hand", lambda w, c, d: G.dia_zielgruppen(w, c)),
 "Was nennt der Fachtext in welcher Lage: Raum geben, Grenze setzen oder weitergeben?":
     ("weiche", None),
 "Welche Rolle spielt Sexualität in der Beziehung?":
     ("sprechen", lambda w, c, d: G.dia_antworten(w, c)),
 "Wenn über Sexualität geschwiegen oder sie verwehrt wird": ("warnung", None),
}

# ====================== BLATT 1 · UEBERSICHT =========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.06 · acht Schritte, zwei Weichen, eine Auswahl · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, nr, titel, sub, blatt, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    lab = ('SCHRITT ' + str(nr)) if str(nr).isdigit() else str(nr).upper()
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{lab}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.4pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:7pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


KH = 28
p.el("rowlab", 9, 26, 270, 5, "Entwicklung wahrnehmen · hier beschreiben Sie, was ist")
kach(9, 31, 35.5, KH, 1, "Was ist Sexualität?", "weiter Begriff, bei Kindern anders", 2, "a", "frage")
kach(48, 31, 35.5, KH, 2, "In welcher Phase?", "Entwicklungstabelle nach Freud", 2, "a", "treppe")
kach(87, 31, 35.5, KH, 3, "Pubertät und danach", "was sich verändert", 3, "a", "kreis")
p.line([(44.9, 45), (46.6, 45)])
p.line([(83.9, 45), (85.6, 45)])
p.line([(122.9, 45), (127.4, 45)])
p.el("wbar", 129, 31, 150, KH,
     "<b>Weiche 1 · Blatt 3</b> &nbsp; Passt der Entwicklungsstand zum Alter?"
     "<div style='margin-top:.9mm;'><b style='font-size:8.4pt;'>Ja:</b> Sie lesen die Tabelle nach dem Alter.</div>"
     "<div style='margin-top:.5mm;'><b style='font-size:8.4pt;'>Nein:</b> Sie lesen sie nach dem Entwicklungsstand der Person.</div>"
     "<div style='margin-top:.5mm;'><b style='font-size:8.4pt;'>MmB zusätzlich:</b> Was schränkt die Person von aussen ein?</div>")

p.el("rowlab", 9, 63, 270, 5, "Identität und Vielfalt einordnen · was gehört zur sexuellen Identität")
kach(9, 68, 35.5, KH, 4, "Woraus besteht sie?", "vier Bausteine der sexuellen Identität", 4, "b", "schichten")
kach(48, 68, 35.5, KH, 5, "Auf wen richtet sich das Begehren?", "Formen sexueller Orientierung", 4, "b", "herz")
p.line([(44.9, 82), (46.6, 82)])

p.raw(91, 68, 188, KH, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:1.8mm 2.4mm;height:100%;background:#fff;">
  <div style="font-size:9.4pt;font-weight:700;margin-bottom:.8mm;">So lesen Sie diese Blätter</div>
  <div style="font-size:7.8pt;line-height:1.28;">
  Aneinandergelegt ergeben die Blätter 2 bis 7 einen durchgehenden Weg. Farbige Kästen sind
  Schritte, schwarz umrandete Kästen sind <b>Weichen</b>: Dort entscheiden Sie, wie Sie weiterlesen.
  Gestrichelte Kästen sind Hinweise oder Rückgriffe auf frühere Blätter. <b>Kind:</b> und
  <b>MmB:</b> markieren, was nur für Ihre Fachrichtung gilt.
  <span class='erg'>ergänzen</span> heisst: Hier fehlt im Fachtext die Grundlage, Sie oder Ihre
  Lehrperson füllen sie. <b>Quellen weichen ab</b> heisst: Zwei Lehrmittel nennen verschiedene
  Angaben.<br>
  <b>Die Farben:</b> blau wahrnehmen, petrol einordnen, grün selbst begleiten, orange Hilfe von
  aussen, rot Folgen, violett zusammenführen. Über allen Blättern läuft das sandfarbene Band der
  Grundhaltung.</div>
</div>""")

p.el("rowlab", 9, 100, 270, 5, "Selbst begleiten · hier beschreiben Sie, was Sie tun können")
kach(9, 105, 35.5, KH, 6, "Welche Bereiche?", "Drei-Kreis-Modell nach Sporken", 5, "c", "kreise3")
p.el("zbar", 50, 105, 78, KH,
     "<b>Auswahl Z · Blatt 5</b> &nbsp; Wen begleiten Sie? Kinder und Jugendliche, Menschen mit "
     "Beeinträchtigung oder Menschen im Alter: Sie lesen die Tabelle Ihrer Zielgruppe. Das ist "
     "keine Weiche.", "c")
kach(133, 105, 35.5, KH, 7, "Wie begleiten Sie?", "Ziele und Handlungsmöglichkeiten", 6, "c", "hand")
p.line([(44.9, 119), (48.6, 119)])
p.line([(128.9, 119), (131.4, 119)])
p.line([(168.9, 119), (172.4, 119)])
p.el("wbar", 174, 105, 105, KH,
     "<b>Weiche 2 · Blatt 6</b> &nbsp; Was nennt der Fachtext in welcher Lage?"
     "<div style='margin-top:.9mm;'><b style='font-size:8.4pt;'>Raum geben:</b> Voraussetzungen schaffen.</div>"
     "<div style='margin-top:.5mm;'><b style='font-size:8.4pt;'>Grenze setzen:</b> bei verletzter Privatsphäre.</div>"
     "<div style='margin-top:.5mm;'><b style='font-size:8.4pt;color:#8A5312;'>Weitergeben:</b> bei aktiver Sexualassistenz an <span style='color:#8A5312;font-weight:700;'>eine Fachstelle</span>.</div>")

p.el("rowlab", 9, 137, 270, 5, "Zusammenführen und Folgen · hier antworten Sie auf die Frage vom Anfang")
kach(9, 142, 35.5, KH, 8, "Rolle in der Beziehung", "Ihre Antwort, jetzt mit Fachbegriffen", 7, "f", "sprechen")
kach(48, 142, 35.5, KH, "Abzweig", "Wenn geschwiegen wird", "Folgen von Wegschauen und Verbieten", 7, "e", "warnung")
p.raw(91, 142, 188, KH, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:1.8mm 2.4mm;height:100%;background:#fff;">
  <div style="font-size:9.4pt;font-weight:700;margin-bottom:.8mm;">Ihr Leitfall, die Frage vom Anfang</div>
  <div style="font-size:7.8pt;line-height:1.28;">
  <b>Kind:</b> Zwei vierjährige Kinder spielen in der Kita Doktor. In welcher Phase der Entwicklung
  sind die Kinder, was steckt hinter ihrem Spiel, und welche Rolle spielt Sexualität dabei für ihre
  Beziehung zueinander?<br>
  <b>MmB:</b> Eine Bewohnerin der Wohngruppe möchte ihren Freund einladen. Ihre Mutter ist dagegen,
  weil sie Angst vor einer Schwangerschaft hat, und ein Zimmer für die beiden allein gibt es im
  Haus nicht. Welche Bedürfnisse zeigt die Bewohnerin, was schränkt sie ein, und welche Rolle spielt
  Sexualität für ihre Beziehung zum Freund?</div>
</div>""")

VIER = [("In welcher Phase?", "Passt die Phase zum Alter? Alter und Entwicklungsstand können auseinanderliegen."),
        ("Schublade?", "Neugier ist keine Erwachsenensexualität, Verhalten ist noch keine Orientierung, Vielfalt wird nicht gewertet."),
        ("Welcher Bereich?", "Intimität, Nähe und Zärtlichkeit oder die Geschlechtlichkeit im Alltag."),
        ("Raum, Grenze, weitergeben?", "Und: Wahre ich die Intimsphäre aller?")]
cards = ""
for n, (t, s) in enumerate(VIER, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.4mm 2mm;">'
              f'<div style="font-size:8.4pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:7pt;line-height:1.2;margin-top:.5mm;">{s}</div></div>')
p.raw(9, 174, 270, 22, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 40mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.6mm 2mm;">
    <div style="font-size:9pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:7.2pt;line-height:1.22;margin-top:.7mm;">Diese vier Fragen bleiben Ihnen im
    Betrieb, wenn die Kette vergessen ist.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 ==============================
p = Page("a", "Wahrnehmen I", "Block A · Schritte 1 und 2 · Was gehört zu Sexualität, und in welcher Phase ist die Person?", 2, T)
p.strips(prev="&#8592; von Blatt 1", prev_key="grau", nxt="weiter auf Blatt 3 &#8594;", nxt_key="a")
H2 = 166
p.box(17, 30, 126, H2, "Schritt 1 · Lernziel 1 (Teil) · K2",
      "Was gehört alles zu Sexualität, und was ist bei Kindern anders als bei Erwachsenen?",
      "<p><span class='lbl'>Der weite Begriff.</span> Mehr als Geschlechtsorgane, Geschlechtsverkehr "
      "und Lust: Im erweiterten Sinn gehören fünf Dinge dazu: "
      "<b>Lebensenergie</b> und Lust, <b>Körperlichkeit</b>, <b>Quellen des Begehrens</b>, "
      "<b>Ausdrucksformen</b> (Geborgenheit, Erotik, Zärtlichkeit) und die <b>individuelle "
      "Bedeutung</b> für jeden Menschen. Dazu mehrere <b>Funktionen</b>: Fortpflanzung, "
      "Lebensenergie und Lust, Nähe in Beziehungen, sexuelle Identität.</p>"
      "<p><span class='lbl'>Merksatz.</span> Kindliche Sexualität ist nicht ziel- und "
      "beziehungsorientiert. Handlungsleitend sind Neugier und das Sich-Wohlfühlen.</p>"
      "<p><b>Kind:</b> Hinter den «Doktorspielen» steckt der Wunsch, den eigenen und fremde Körper "
      "kennenzulernen. Alle Beteiligten müssen sich wohlfühlen.</p>"
      "<p><b>MmB:</b> Das HEP-Buch beruft sich auf die WHO: Gelebte Sexualität ist ein Grundrecht und "
      "Teil der seelischen und körperlichen Gesundheit. Es geht wesentlich um "
      "Nähe, Körperkontakt und Wohlfühlen.</p>"
      "<p class='rb'><b>Spannung, Kind.</b> Doktorspiele gelten als typisch. Careum verbindet "
      "fremdbezogene Erfahrungen vor dem 12. Lebensjahr «meistens» mit Missbrauch. Wie beides "
      "zusammenpasst, sagt kein Fachtext. "
      + ERG("Kriterien fehlen im Fachtext.") + "</p>"
      "<p class='src'>Careum HKB C, S. 139 bis 140, 150 bis 151. Kind: Kinderpflege, S. 180 bis 181 "
      "(deutsch). MmB: HEP 2, S. 78 bis 79; HEP 1, S. 164 (deutsch).</p>",
      "Kinder zeigen Neugier und die Suche nach Wohlgefühl. Mit dem weiten Begriff lesen Sie die "
      "Entwicklungstabelle.")

p.box(151, 30, 129, H2, "Schritt 2 · Lernziel 1 · K2",
      "In welcher Phase ist die Person, und was geschieht dort?",
      "<p>Careum verbindet die Phasen nach <b>Freud</b> mit den Krisen nach <b>Erikson</b> in einer "
      "Tabelle (Tab. 35). Die Spalte «Bezugspersonen» nennt, was Erwachsene prägen oder "
      "verhindern können, zum Beispiel: Strenge Sauberkeitserziehung löst Scham und Unsicherheit "
      "aus, Selbstbefriedigung als abnormal darzustellen löst massive Schuldgefühle aus.</p>"
      "<p><b>Kind:</b> Kinderpflege zeigt eine Tabelle je Lebensjahr (Tab. 4.75, deutsch). "
      "<b>MmB:</b> Das HEP-Buch fasst die Phasen kürzer zusammen.</p>"
      "<p class='rb'><b>Quellen weichen ab, Kind.</b> Pädagogik/Psychologie: Die Beziehung spielt im "
      "Kindesalter noch keine Rolle. Kinderpflege: Im 5. Lebensjahr gibt es innige Freundschaften "
      "mit Liebesgefühlen.</p>"
      "<p class='ab'><b>Abzweig, Blatt 7:</b> Wenn geschwiegen oder verwehrt wird, entstehen Scham "
      "und Schuldgefühle.</p>"
      "<p class='src'>Careum HKB C, S. 143 bis 149, Tab. 35. Kind: Kinderpflege, S. 182 bis 183 "
      "(deutsch); Pädagogik/Psychologie, S. 249 (deutsch). MmB: HEP 1, S. 163 (deutsch).</p>",
      "eine Beobachtung aus Ihrem Alltag, die Sie einer Phase zuordnen (Alter, Phase, Krise), und "
      "die Frage, was Bezugspersonen in dieser Phase prägen oder verhindern können.")
p.line([(143, 100), (149, 100)])
pages.append(p)

# ============================ BLATT 3 ==============================
p = Page("a", "Wahrnehmen II", "Block A · Schritt 3 und Weiche 1 · Was verändert sich in der Pubertät, und passt der Entwicklungsstand?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="b")
H3 = 165
p.box(17, 30, 148, H3, "Schritt 3 · Lernziel 1 · K2",
      "Was verändert sich in der Pubertät und danach?",
      "<p><span class='lbl'>Der Körper.</span> Hormone lösen die Geschlechtsreifung aus. "
      "<b>Primäre</b> Geschlechtsmerkmale dienen direkt der Fortpflanzung, <b>sekundäre</b> "
      "unterscheiden Frau und Mann äusserlich. Die Reife zeigt sich beim Mädchen mit der ersten "
      "Regelblutung, beim Jungen mit dem ersten Samenerguss.</p>"
      "<p><span class='lbl'>Erste Erfahrungen.</span> Zuerst meist am eigenen Körper. "
      "Gleichgeschlechtliche Aktivitäten zu Beginn der Pubertät sind üblich und noch keine "
      "sexuelle Orientierung. Kontakte wachsen schrittweise: Kuss, Petting, Geschlechtsverkehr.</p>"
      "<p><span class='lbl'>Danach.</span> Sexuelle Entwicklung geschieht ein Leben lang. Es gibt "
      "aktive Sexualität im Alter. Wer ein Leben lang sexuell aktiv war und ein offenes Verhältnis "
      "zur eigenen Sexualität pflegte, für den bleibt sie auch im Alter bedeutsam.</p>"
      "<p class='rb'><b>Quellen weichen ab.</b> Hormone und Laune: HEP 2 sagt, der Körper werde von "
      "Hormonen «überschwemmt». Pädagogik/Psychologie nennt Hormone als alleinige Ursache nicht "
      "vertretbar. "
      + ERG("Schweizer Zahlen zum Sexualverhalten Jugendlicher fehlen, die Tabelle im Buch ist deutsch.") + "</p>"
      "<p class='src'>Pädagogik/Psychologie, S. 249 bis 253 (deutsch); HEP 2, S. 41 bis 44 (deutsch); "
      "Careum HKB C, S. 143 bis 149, Tab. 35; S. 151, 157.</p>",
      "eine Einordnung, was bei Jugendlichen körperlich und im Erleben im Gang ist, mit dem "
      "Vorbehalt, dass Altersangaben Durchschnittswerte sind und die Quellen voneinander abweichen. "
      "Dazu der Satz für Schritt 5: Gleichgeschlechtliche Aktivitäten zu Beginn der Pubertät sind "
      "noch keine Orientierung.")

p.gate(171, 30, 109, 100, "Weiche 1 · nach Schritt 3",
       "Passt der Entwicklungsstand zum Alter?",
       "<p><b>Ja.</b> Sie lesen die Tabelle nach dem Alter.</p>"
       "<p><b>Nein.</b> Bei einer kognitiven Beeinträchtigung kann der biologisch-sexuelle Stand "
       "vom kognitiven abweichen: Die Entwicklung der sexuellen Identität ist verlangsamt oder "
       "bleibt stehen. Sie lesen die Tabelle nach dem Entwicklungsstand der Person (Folgerung) und "
       "klären sorgfältig auf. Sonst kann die Person nicht einordnen, was im Körper geschieht, und "
       "weiss nicht, wie man sich gegen Übergriffe wehrt.</p>"
       "<p><b>Kind:</b> Die Quelle nennt die Weiche nur für Menschen mit Beeinträchtigung. "
       + ERG("Gilt sie auch für Kinder in der Kita?") + "</p>"
       "<p class='src'>Careum HKB C, S. 149; HEP 2, S. 43, 84 (deutsch).</p>",
       take="Sie wissen, nach welchem Massstab Sie die Tabelle lesen: nach dem Alter oder nach dem "
            "Entwicklungsstand der Person.")

p.el("kk", 171, 133, 109, 24,
     "<b>MmB, zusätzlich zu beiden Ausgängen:</b> Auch äussere Rahmenbedingungen schränken ein. "
     "Halten Sie fest: fehlender Rückzugsort, fehlende Privatsphäre, Angehörige, die aus Angst vor "
     "einer Schwangerschaft Liebe und Freundschaft einschränken. Sie brauchen die Liste in "
     "Schritt 8 wieder.", "a", "font-size:9.2pt;line-height:1.3;border-left:1mm solid var(--ln);")
p.el("ab", 171, 160, 109, 15,
     "<b>Abzweig, Blatt 7:</b> Fehlt die Aufklärung oder wird Körperlichkeit abgelehnt, wirkt das "
     "auf das Selbstbild.", "e", "font-size:9.2pt;line-height:1.28;")
p.line([(165, 70), (169, 70)])
pages.append(p)

# ============================ BLATT 4 ==============================
p = Page("b", "Einordnen", "Block B · Schritte 4 und 5 · Woraus besteht die sexuelle Identität, und welche Formen der Orientierung gibt es?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="a", nxt="weiter auf Blatt 5 &#8594;", nxt_key="c")
H4 = 163
p.box(17, 30, 126, H4, "Schritt 4 · Lernziel 2 (Teil) · K2",
      "Woraus besteht die sexuelle Identität eines Menschen?",
      "<p><span class='lbl'>Definition.</span> Die sexuelle Identität beschreibt, wie sich eine "
      "Person als sexuelles Wesen wahrnimmt und wie sie von anderen gesehen werden möchte.</p>"
      "<p>Sie setzt sich aus vier Bausteinen zusammen. Passen sie nicht zusammen, gibt es "
      "Begriffe dafür: <b>Intersexualität</b>, <b>Transgender</b>, <b>queer</b> oder "
      "<b>Agender</b>.</p>"
      "<p class='rb'><b>Zurück zu Schritt 2 auf Blatt 2:</b> Die Entwicklung der sexuellen Identität "
      "läuft in Phasen ab. Wichtig sind die «kleine Pubertät» (Kind nimmt wahr, einem Geschlecht "
      "anzugehören) und die Latenzphase (psychisches Geschlechtsempfinden). Lesen Sie die Tabelle "
      "jetzt ein zweites Mal, auf die Geschlechtsidentität hin.</p>"
      "<p><b>MmB:</b> Das HEP-Buch betont die Auseinandersetzung mit der Geschlechterrolle. Der "
      "Umgang der Gesellschaft mit körperlichen Beeinträchtigungen (Mitleid, Angst, Ausgrenzung) "
      "wird nicht selten als die eigentliche und grössere Behinderung erlebt.</p>"
      "<p class='ab'><b>Abzweig, Blatt 7:</b> Nicht heterosexuelle Orientierungen sind eher "
      "tabuisiert. Manche Jugendliche verleugnen ihr Empfinden und sind sehr verunsichert.</p>"
      "<p class='src'>Careum HKB C, S. 141 bis 143, 146 bis 148. MmB: HEP 2, S. 82 (deutsch).</p>",
      "eine Beschreibung einer Person in vier Sätzen, einen je Baustein, und das Wissen, dass die "
      "Bausteine nicht in jeder Person zusammenpassen. Den vierten Baustein, die Orientierung, "
      "nehmen Sie in Schritt 5 weiter.")

p.box(151, 30, 129, H4, "Schritt 5 · Lernziel 2 · K2",
      "Auf wen richtet sich das Begehren, und welche Formen gibt es?",
      "<p>Die Gesellschaft thematisiert vor allem Hetero-, Homo- und Bisexualität. Careum fragt: "
      "Ist ein biologischer Mann mit weiblicher psychischer Identität, der sich von einem Mann "
      "angezogen fühlt, homosexuell? Die weiteren Formen zeigen, dass die Einteilung zu kurz "
      "greift.</p>"
      "<p class='rb'><b>Zurück zu Schritt 3 auf Blatt 3:</b> Gleichgeschlechtliche Aktivitäten zu "
      "Beginn der Pubertät sind noch keine Orientierung. Ordnen Sie Verhalten nicht vorschnell "
      "einer Form zu.</p>"
      "<p><span class='lbl'>Haltung.</span> Orientierungen und Identitäten werden als vielfältig "
      "akzeptiert, nicht verglichen, nicht abgewertet. Erkennen Sie Ihre eigenen Schubladen, "
      "etwa «ein Junge spielt nicht mit Puppen». Das ist die Voraussetzung für Schritt 7 auf "
      "Blatt 6.</p>"
      "<p><b>MmB:</b> Das HEP-Buch nennt als Wünsche erwachsener Menschen mit Behinderung alle "
      "Formen aktiver, gleichberechtigter Sexualität. Sie gelingen nicht immer ohne Unterstützung.</p>"
      "<p class='src'>Careum HKB C, S. 142 bis 143, Tab. 34, S. 150; Pädagogik/Psychologie, S. 251 "
      "(deutsch). MmB: HEP 2, S. 55 (deutsch).</p>",
      "die Formen, ohne dass Sie Menschen einsortieren. Und eine Haltung: Vielfalt wird nicht "
      "verglichen und nicht abgewertet, und Sie erkennen Ihre eigenen Schubladen. Diese Haltung "
      "brauchen Sie in Schritt 7.")
p.line([(143, 100), (149, 100)])
pages.append(p)

# ============================ BLATT 5 ==============================
p = Page("c", "Begleiten I", "Block C · Schritt 6 und Auswahl Z · Welche Bereiche der Sexualität berührt die Situation, und wen begleiten Sie?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="b", nxt="weiter auf Blatt 6 &#8594;", nxt_key="c")
H5 = 131
p.box(17, 45, 150, H5, "Schritt 6 · Lernziel 3 · K2",
      "Welche Bereiche der Sexualität berührt die Situation?",
      "<p>Sporken (1974) unterscheidet drei Ebenen der Sexualität. Careum bildet sie als drei "
      "ineinanderliegende Bereiche ab. Der Lehrplan nennt sie <b>inneren, mittleren und äusseren "
      "Bereich</b>, Careum <b>Kernbereich, mittleren Bereich und umfassende Ebene</b>. Beide "
      "Bezeichnungen meinen dieselben drei Bereiche.</p>"
      "<p class='rb'><b>Ihre Aufgabe.</b> Ordnen Sie eine Situation aus Ihrem Alltag einem der drei "
      "Bereiche zu. Keine Quelle nimmt diese Zuordnung vor, auch nicht für Massnahmen. "
      + ERG("Ihre Zuordnung, keine Quellenaussage.") + "</p>"
      "<p class='src'>Careum HKB C, S. 140, Abb. 12. Modell über Careum, das Original von Sporken "
      "ist nicht gelesen.</p>",
      "eine Situation, die Sie einem der drei Bereiche zuordnen. Diese Zuordnung ist Ihre eigene; "
      "keine Quelle nimmt sie vor.")

p.box(176, 45, 104, 80, "Auswahl nach Zielgruppe · keine Weiche",
      "Wen begleiten Sie?",
      "<p>Welche Tabelle gilt, folgt aus Ihrer Zielgruppe, nicht aus Schritt 6.</p>"
      "<p><b>Kinder und Jugendliche:</b> Tab. 36, Careum S. 151 bis 153. Kind: dazu die Grundsätze "
      "für die Kita, Kinderpflege S. 184 bis 185 (deutsch).</p>"
      "<p><b>Menschen mit Beeinträchtigung:</b> Tab. 37, Careum S. 154 bis 156; HEP 2, S. 56, 81, "
      "85 bis 88 (deutsch).</p>"
      "<p><b>Menschen im Alter:</b> Tab. 38, Careum S. 157 bis 159.</p>"
      "<p>" + ERG("Welche Tabellen Ihre Fachrichtung liest, klärt Ihre Lehrperson.") + "</p>",
      "Sie wissen, welche Tabelle zu Ihrer betreuten Person gehört.")
p.line([(167, 85), (174, 85)])
pages.append(p)

# ============================ BLATT 6 ==============================
p = Page("c", "Begleiten II", "Block C · Schritt 7 und Weiche 2 · Wie begleiten Sie, und was nennt der Fachtext in welcher Lage?", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="c", nxt="weiter auf Blatt 7 &#8594;", nxt_key="f")
H6 = 165
p.box(17, 29, 126, H6, "Schritt 7 · Lernziel 3 · K2",
      "Wie begleiten Sie, und was gehört zu Ihrer Rolle?",
      "<p><span class='lbl'>Ihre Rolle.</span> Sie ermöglichen der betreuten Person, ihre "
      "individuelle Sexualität auszuleben, und wahren die Intimsphäre aller. Sexualerziehung ist "
      "immer auch Sozialerziehung und mehr als Aufklärung.</p>"
      "<p class='rb'><b>Zurück zu Schritt 5 auf Blatt 4:</b> Sie bringen die Haltung mit: Vielfalt "
      "nicht werten, eigene Schubladen erkennen.</p>"
      "<p class='rb'><b>Zurück zu Schritt 6 auf Blatt 5:</b> Ordnen Sie Ihre Massnahmen den "
      "Bereichen zu. Diese Zuordnung ist Ihre. "
      + ERG("Ihre Zuordnung, keine Quellenaussage.") + "</p>"
      "<p><b>Kind:</b> Vier Grundsätze für den Kita-Alltag: Neugier wahrnehmen und nicht falsch "
      "deuten, verlässliche Bindungsperson sein, eine angemessene Sprache verwenden, Grenzen und "
      "Schamgefühl der Kinder akzeptieren.</p>"
      "<p class='ab'><b>Abzweig, Blatt 7:</b> Ablehnende Reaktionen wirken auf das Selbstbild. "
      "Jede Eingrenzung der Sexualität eines Menschen mit Beeinträchtigung ist diskriminierend.</p>"
      "<p>" + ERG("Berufskodex, er ist nicht Teil des Fachtexts.") + "</p>"
      "<p class='src'>Careum HKB C, S. 150 bis 159, Tab. 36 bis 38. Kind: Kinderpflege, S. 184 bis "
      "185 (deutsch); Pädagogik/Psychologie, S. 253 bis 254 (deutsch). MmB: HEP 2, S. 56, 81, 85 "
      "bis 88 (deutsch).</p>",
      "zwei bis drei Handlungsmöglichkeiten für Ihre betreute Person, und die Frage, an welcher "
      "Stelle Ihre Rolle endet.")

p.gate(151, 29, 129, 119, "Weiche 2 · nach Schritt 7",
       "Was nennt der Fachtext in welcher Lage: Raum geben, Grenze setzen oder weitergeben?",
       "<p>Sie beschreiben, was der Fachtext in welcher Lage nennt. Der Einzelfall bleibt Sache "
       "der Fachperson im Betrieb.</p>"
       "<p><b>Raum geben.</b> Die Fachperson ermöglicht und schafft Voraussetzungen.</p>"
       "<p><b>Grenze setzen.</b> Wo die Privatsphäre der Person selbst oder anderer verletzt wird, "
       "etwa beim Masturbieren im Wohnzimmer der Wohngruppe.</p>"
       "<p><span style='color:#8A5312;font-weight:700;'>Weitergeben.</span> Beim Bedürfnis nach aktiver Sexualassistenz übernimmt die "
       "Fachperson keine aktive Rolle. Eine <span style='color:#8A5312;font-weight:700;'>Fachstelle</span> wird einbezogen.</p>"
       "<p><b>Kind:</b> Grenzen der Kinder und Schamgefühl akzeptieren. "
       + ERG("Die Struktur Raum, Grenze, Fachstelle für die Kita ist nicht belegt.") + "</p>"
       "<p class='src'>Careum HKB C, S. 150, 154, 155 bis 156; HEP 2, S. 56 (deutsch). Kind: "
       "Kinderpflege, S. 184 bis 185 (deutsch).</p>",
       take="Sie beschreiben, welche der drei Möglichkeiten der Fachtext für welche Lage nennt: "
            "<b>Grenze</b> bei verletzter Privatsphäre (Careum HKB C, S. 154), <span style='color:#8A5312;font-weight:700;'>Fachstelle</span> bei "
            "aktiver Sexualassistenz (S. 156), <b>Raum geben</b> (S. 150, 155 bis 156).")

p.stop(151, 151, 129, 30, "Recht und Berufsrolle",
       "<span class='erg'>ergänzen:</span> Schweizer Recht. Die Rechtsangaben im HEP-Buch sind "
       "deutsch (deutsches Strafgesetzbuch, deutsches Grundgesetz), ebenso der Vergleich mit "
       "Dänemark. HEP 2 nennt passive Sexualassistenz ein «Muss», Careum lässt Fachpersonen "
       "Betreuung keine aktive Rolle: unterschiedliche Berufsrolle und Rechtsrahmen "
       "(HEP 2, S. 81, 85 bis 88).", key="grau")
p.line([(143, 70), (149, 70)])
pages.append(p)

# ============================ BLATT 7 ==============================
p = Page("f", "Zusammenführen", "Schritt 8 und Abzweig · Welche Rolle spielt Sexualität in der Beziehung, und was geschieht, wenn geschwiegen wird?", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="c")
H7 = 155
p.box(17, 33, 148, H7, "Schritt 8 · Lernziel 1 (Teil) · K2",
      "Welche Rolle spielt Sexualität in der Beziehung?",
      "<p>Fassen Sie zusammen, was auf den früheren Blättern verstreut steht.</p>"
      "<p><span class='lbl'>Nähe.</span> Sexualität vertieft Intimität und Nähe und wirkt "
      "beziehungsfördernd. Ungewollte sexuelle Kontakte verstärken dagegen das Machtgefälle.</p>"
      "<p><span class='lbl'>Prägung.</span> Beziehungserfahrungen prägen die Entwicklung: vom "
      "Hautkontakt mit den ersten Bezugspersonen, der die Bindungsfähigkeit prägt, bis zu den "
      "Freundschaften im Kindergartenalter.</p>"
      "<p><span class='lbl'>Lernfeld.</span> Liebesbeziehungen sind für Jugendliche ein Lern- und "
      "Erfahrungsfeld. Lustvolle Beziehungen setzen voraus, dass jemand den eigenen Körper ohne "
      "Schuldgefühle erfahren hat.</p>"
      "<p class='rb'><b>Zurück, Kind:</b> Phase aus Schritt 2 (Blatt 2) und Merksatz aus Schritt 1 "
      "(Blatt 2). Dazu: " + ERG("Kriterien für Doktorspiel gegen Grenzverletzung fehlen im Fachtext.") + "</p>"
      "<p class='rb'><b>Zurück, MmB:</b> Die Liste der äusseren Einschränkungen aus Weiche 1 "
      "(Blatt 3): Rückzugsort, Privatsphäre, Angehörige mit Angst vor einer Schwangerschaft.</p>"
      "<p><b>MmB:</b> Eine feste Partnerschaft ist ein grosser Wunsch der Mehrzahl erwachsener "
      "Menschen, auch mit Behinderung: Zugehörigkeit, Geborgenheit, Vertrautheit.</p>"
      "<p class='src'>Careum HKB C, S. 140, 144, 148, 150 bis 151, 157; Pädagogik/Psychologie, "
      "S. 253 bis 254 (deutsch). MmB: HEP 2, S. 54 bis 56 (deutsch).</p>",
      "Ihre Antwort auf die Frage vom Anfang, jetzt mit Fachbegriffen, und der Vergleich mit "
      "Ihrer ersten Antwort: Was ist neu, was ist geblieben?")

p.box(175, 33, 113, 119, "Abzweig · kein Lernziel",
      "Wenn über Sexualität geschwiegen oder sie verwehrt wird",
      "<p>Dieser Abzweig geht an vier Stellen der Kette ab. Die Folgen stehen einzeln im "
      "Material, die Zusammenstellung ist eine Ordnung dieser Kette.</p>"
      "<p><b>Schritt 2, Blatt 2.</b> Strenge Sauberkeitserziehung löst Scham und Unsicherheit aus. "
      "Selbstbefriedigung als abnormal darzustellen führt zu massiven Schuldgefühlen. "
      "(Careum, Tab. 35)</p>"
      "<p><b>Schritt 3 mit Weiche 1, Blatt 3.</b> Ohne Aufklärung können Jugendliche mit "
      "kognitiver Beeinträchtigung nicht einordnen, was im Körper geschieht. Abgelehnte "
      "Körperlichkeit wirkt auf das Selbstbild. (HEP 2, S. 43, 84; Careum, S. 149)</p>"
      "<p><b>Schritt 4, Blatt 4.</b> Nicht heterosexuelle Orientierungen sind eher tabuisiert, "
      "Jugendliche sind sehr verunsichert. (Careum, S. 146 bis 148)</p>"
      "<p><b>Schritt 7, Blatt 6.</b> Ablehnende Reaktionen wirken auf das Selbstbild. "
      "(Careum, S. 154)</p>"
      "<p><b>Kind:</b> Was in Ihrer Institution gilt, wenn eine Szene Sorgen macht, sagt der "
      "Fachtext nicht. " + ERG("Regeln Ihres Betriebs.") + "</p>",
      "Sie sehen, welche Folgen Wegschauen, Verbieten und Tabuisieren haben können.", key="e")
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls206_lernende.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
