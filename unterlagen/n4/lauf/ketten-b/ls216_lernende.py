# -*- coding: utf-8 -*-
"""LS 2.16 · Lernendenset (6 Blaetter). Eine Kette fuer Kind und MmB."""
from kette_layout import Page, document, PAL
import kette_grafik as I
import ls216_grafik as G

T = 6
pages = []

Page.BAND = ("<b>Rahmen um alles: Klarheit über Ziel und Aufgaben.</b> Viele Menschen arbeiten auf ein Ziel "
             "hin. Es muss klar sein, was das Ziel ist und wer welche Aufgaben hat; die vier Instrumente "
             "dieser Lernsituation machen das lesbar.")
Page.FOOT_L = "LS 2.16 · Aufbau und Konzepte einer Organisation verstehen · HK d4"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:9.6pt; line-height:1.28; }
.wbar b { font-size:10.2pt; }
.fn { font-size:8.2pt; line-height:1.25; color:#444; }
.gap { font-weight:700; color:#8A5312; }
"""

# Hoehen (mm), aus messen.py
LEG_H, AL_H = 38, 25
H = dict(s1=158, s2=158, s3=127, rb=68, mmb=40, w1=70, bsp=40, s4=129, s5=134, z=134, k=130)

# ---------------------------------------------------------- Icons und Diagramme
Page.REG = {
 "Warum gibt es Ihren Betrieb überhaupt, und wer hat ihm seine Aufgabe übertragen?":
     ("frage", lambda w, c, d: G.dia_zeilen(w, c, [
         ("Umwelt", "steht im Austausch mit der Organisation"),
         ("Existenzgrund", "die Umwelt bietet einen Grund, zu existieren"),
         ("Primary Task", "die Aufgabe, die die Umwelt an die Organisation delegiert"),
         ("Identität", "entsteht, wenn Existenzgrund und Primary Task erkannt sind"),
         ("Aufgabenverständnis", "wie die Organisation ihre Aufgabe auslegt")],
         subx=39, foot="Darstellung nach dem Text, Careum HKB D, S. 55")),
 "Wofür steht Ihr Betrieb, und wo ist das festgehalten?":
     ("kompass", lambda w, c, d: G.dia_leitbild(w, c)),
 "Wie will Ihr Betrieb das erreichen?":
     ("schichten", lambda w, c, d: G.dia_themen(w, c, d)),
 "Hat Ihr Betrieb ein Organigramm?": ("weiche", None),
 "Wer ist in Ihrem Betrieb wem unterstellt, und von wem kommt ein Auftrag bei Ihnen an?":
     ("organigramm", lambda w, c, d: G.dia_org(w, c)),
 "Was gehört zu Ihrer Stelle, und wozu steht das schriftlich da?":
     ("hand", lambda w, c, d: G.dia_zeilen(w, c, [
         ("Bündeln", "alles zur Stelle in einem Dokument statt verstreut"),
         ("Gliedern", "gleicher Aufbau in der ganzen Organisation, darum vergleichbar"),
         ("Lückenlos erfassen", "jede Funktion im Unternehmen wird erfasst"),
         ("Verbindlich machen", "jede Person erhält sie spätestens bei der Vertragsunterzeichnung")],
         subx=33, foot="Vier Zwecke nach Careum HKB D, S. 60")),
 "Wo findet die neue Mitarbeiterin Antworten auf ihre vier Fragen?":
     ("kreis", lambda w, c, d: G.dia_klammer(w, c, d)),
 "Leitbild oder Betriebskonzept?": ("kompass", None),
}

# ======================= BLATT 1 · UEBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.16 · fünf Schritte, eine Weiche, ein Zusatz, eine Klammer · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, kopf, titel, sub, blatt, key, icon, dashed=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 5.4, ln, 1.9)
    st = "dashed" if dashed else "solid"
    inner = (f'<div style="background:{ln};color:#fff;font-size:7.6pt;font-weight:700;'
             f'padding:.9mm 1.8mm;display:flex;justify-content:space-between;">'
             f'<span>{kopf}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:2mm 2mm;display:flex;gap:1.8mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:10pt;font-weight:700;line-height:1.12;color:{dk};">'
             f'{titel}</div>'
             f'<div style="font-size:8.2pt;line-height:1.22;margin-top:.8mm;color:#444;">{sub}</div>'
             f'</div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm {st} {ln};border-radius:1.8mm;overflow:hidden;background:{bg if dashed else '#fff'};")


TH = 31
p.el("rowlab", 9, 26, 270, 5, "Wofür und wie · hier beschreiben Sie, wofür der Betrieb steht und wie er es erreichen will")
X = [9, 53, 97]
R1 = [("SCHRITT 1", "Wofür gibt es uns?", "Existenzgrund, Primary Task, vier Instrumente", 2, "a", "frage"),
      ("SCHRITT 2", "Wofür stehen wir?", "Leitbild, fünf Punkte", 2, "a", "kompass"),
      ("SCHRITT 3", "Wie wollen wir das erreichen?", "Betriebskonzept, dreizehn Themen", 3, "b", "schichten")]
for x, (k, t, s_, bl, ky, ic) in zip(X, R1):
    kach(x, 31, 38, TH, k, t, s_, bl, ky, ic)
for x in X[:-1]:
    p.line([(x + 38.4, 31 + TH / 2), (x + 43.6, 31 + TH / 2)])
p.line([(135.4, 31 + TH / 2), (141.6, 31 + TH / 2)])
p.el("wbar", 143, 31, 136, TH,
     "<b>Weiche 1 · Blatt 4</b> &nbsp; Hat Ihr Betrieb ein Organigramm?<br><b>Ja:</b> Sie bringen es mit und "
     "arbeiten damit.<br><b>Nein:</b> Sie zeichnen es selbst auf.<br><b>MmB:</b> Finden Sie in der Institution "
     "keines, arbeiten Sie mit dem Organigramm im HEP-Buch (deutsches Lehrmittel).")

p.el("rowlab", 9, 68.5, 270, 5, "Wer und was · dann Ihre Stelle, der Zusatz und die Klammer")
kach(9, 73.5, 38, TH, "SCHRITT 4", "Wer ist wem unterstellt?", "Organigramm, Linienorganisation", 4, "c", "organigramm")
kach(53, 73.5, 38, TH, "SCHRITT 5", "Was gehört zu meiner Stelle?", "Stellenbeschrieb, vier Zwecke", 5, "c", "hand")
kach(97, 73.5, 38, TH, "ZUSATZ", "Aufbau oder Ablauf?", "kein Lernziel, zum Einordnen", 5, "grau", "kalender", dashed=True)
kach(153, 73.5, 38, TH, "KLAMMER", "Alles zusammen", "vier Fragen, vier Instrumente", 6, "f", "kreis")
p.line([(47.4, 73.5 + TH / 2), (51.6, 73.5 + TH / 2)])
p.line([(91.4, 73.5 + TH / 2), (95.6, 73.5 + TH / 2)])
p.el("tag", 199, 73.5, 80, TH,
     "<b>Zurück zu früheren Schritten:</b> Organigramm und Stellenbeschrieb sind Zeilen der Themenliste "
     "von Schritt 3 (Blatt 3). Der Zusatz ordnet beide der Aufbauseite zu.", extra="font-size:10pt;")

p.raw(9, 112, 270, LEG_H, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.8mm;height:100%;background:#fff;">
  <div style="font-size:10.4pt;font-weight:700;margin-bottom:1mm;">So lesen Sie diese Blätter</div>
  <div style="font-size:9pt;line-height:1.3;">
  Aneinandergelegt ergeben die Blätter 2 bis 6 eine durchgehende Kette. Farbige Kästen sind
  Schritte, der schwarz umrandete Kasten ist eine <b>Weiche</b>: Dort entscheiden Sie, wie es weitergeht.
  Der gestrichelte Kasten ist ein Zusatz ohne Lernziel, der violette Kasten am Schluss ist die
  <b>Klammer</b>. Über allen Blättern läuft das sandfarbene Band.
  <b>Die Farben:</b> blau «Wofür», petrol «Wie», grün «Wer und was», grau Zusatz, violett Klammer.<br>
  <b>Lernziele und Stufen:</b> Die Lernziele sind für Kind und MmB gleich, verschieden ist nur die Literatur.
  Zeilen mit «Kind:» oder «MmB:» gelten nur für Ihre Fachrichtung. «K2 (abgeleitet)» heisst: Die Stufe ist
  im Lehrplan beim Leistungsziel d4.2.1 gedruckt und wird auf das Lernziel übertragen. Bei Lernziel 4 ist
  keine Stufe gedruckt.<br>
  <b>Zeichen:</b> «ergänzen» heisst, hier fehlt noch ein Beispiel. «deutsch» heisst, das HEP-Lehrmittel stammt aus
  Deutschland und gilt nicht als Schweizer Regel.</div>
</div>""")

VIER = [("Wofür steht mein Betrieb?", "Und wo ist das festgehalten? Leitbild."),
        ("Wie will er das erreichen?", "Und wo steht, wie hier gearbeitet wird? Betriebskonzept."),
        ("Wer ist wem unterstellt?", "Und von wem kommt dieser Auftrag? Organigramm."),
        ("Was gehört zu meiner Stelle?", "Und liegt mein Stellenbeschrieb vor? Stellenbeschrieb.")]
cards = ""
for n, (t, s_) in enumerate(VIER, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.8mm 2.2mm;">'
              f'<div style="font-size:10pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:8.6pt;line-height:1.24;margin-top:.8mm;">{s_}</div></div>')
p.raw(9, 112 + LEG_H + 5, 270, AL_H, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 44mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.8mm 2.2mm;">
    <div style="font-size:10.4pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:8.6pt;line-height:1.24;margin-top:.8mm;">Die Kette ist Ihr Lerngerüst.
    Im Betrieb bleiben Ihnen diese vier Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 · Wofuer ==============================
p = Page("a", "Wofür gibt es uns, wofür stehen wir?",
         "Block A · Schritte 1 und 2 · der Betrieb und sein Auftrag", 2, T)
p.strips(prev="&#8592; von LS 2.15 · Qualität (Vermutung)", prev_key="grau",
         nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.box(17, 32, 127, H["s1"], "Schritt 1 · Lernziel 1 · K2 (abgeleitet)",
      "Warum gibt es Ihren Betrieb überhaupt, und wer hat ihm seine Aufgabe übertragen?",
      "<p><span class='lbl'>Ihr Ziel.</span> <i>Ich kann das Funktionieren sozialer Organisationen anhand der "
      "Grundbegriffe der Organisationslehre (Betriebskonzept, Leitbild, Organigramm und Stellenbeschrieb) erklären.</i></p>"
      "<p><span class='lbl'>Leistungserbringer.</span> Eine <b>soziale Organisation</b> ist ein Leistungserbringer: Kantone "
      "bzw. Gemeinden haben den Auftrag, bedürfnisgerechte Angebote bereitzustellen, und dafür braucht es sie "
      "(Careum HKB D, S. 54). <b>Kind:</b> z. B. eine Kita. <b>MmB:</b> z. B. eine Wohngruppe oder Institution.</p>"
      "<p><span class='lbl'>Aufgabe und Identität.</span> Die Umwelt gibt der Organisation einen <b>Existenzgrund</b> und "
      "delegiert ihr eine Aufgabe, die <b>Primary Task</b>. Erkennt die Organisation beides, erhält sie ihre "
      "<b>Identität</b> (S. 55).</p>"
      "<p><span class='lbl'>Struktur.</span> Jede Organisation braucht Strukturen. Ihre Instrumente sind "
      "<b>Leitbild, Betriebskonzept, Organigramm und Stellenbeschrieb</b> (S. 55).</p>"
      "<p><span class='lbl'>MmB:</span> HEP Band 1 (deutsches Lehrmittel) fragt, warum Arbeit strukturiert werden muss: "
      "Wer Mitverantwortung für das Leben eines anderen Menschen trägt, meist für eine Gruppe, braucht ein hohes "
      "Mass an Organisation und Struktur (S. 658-659).</p>",
      "Ihre eigene Antwort in einem Satz auf «Wofür gibt es meinen Betrieb?» und die vier Instrumente, in denen "
      "ein Betrieb festhält, wie er seine Aufgabe versteht und erfüllt.")

p.box(153, 32, 127, H["s2"], "Schritt 2 · Lernziel 2 · K2 (abgeleitet)",
      "Wofür steht Ihr Betrieb, und wo ist das festgehalten?",
      "<p><span class='lbl'>Ihr Ziel.</span> <i>Ich kann wesentliche Inhalte beschreiben, die im Betriebskonzept und "
      "Leitbild einer sozialen Organisation festgehalten sind.</i></p>"
      "<p>Das <b>Leitbild</b> hält schriftlich fest, nach welchen Zielen und Idealen sich der Betrieb richten will und "
      "welchen Sinn und Zweck er hat. Es ist der geschriebene Ausdruck der Primary Task aus Schritt 1 "
      "(Careum HKB D, S. 55). Aufgabe und Zweck müssen dem Stiftungs- oder Vereinszweck bzw. dem Registereintrag "
      "entsprechen. Beschreiben Sie an Ihrem eigenen Leitbild, welche der fünf Punkte Sie wiederfinden.</p>"
      "<p><span class='lbl'>Entstehung.</span> Idealerweise mit den Mitarbeitenden entwickelt, etwa alle fünf Jahre "
      "überprüft, von Stiftungsrat oder Vorstand genehmigt und in die tägliche Arbeit einbezogen (S. 55).</p>"
      "<p><span class='lbl'>Beispiel.</span> Das Lehrmittel druckt das Leitbild der Stiftung GFZ (Kinderbereich) mit "
      "sechs Leitsätzen «Wir sind …» (S. 56, Tab. 8). <b>MmB:</b> Das Beispiel ist aus dem Kinderbereich, "
      "Beispiel MmB: <span class='gap'>ergänzen</span>.</p>",
      "Ihre Antwort auf «Wofür steht mein Betrieb?», belegt mit den Punkten, die Sie in Ihrem eigenen Leitbild "
      "wiederfinden, und die offene Frage, wie der Betrieb das erreichen will.")
p.line([(144, 111), (151, 111)])
pages.append(p)

# ============================ BLATT 3 · Wie =================================
p = Page("b", "Wie wollen wir das erreichen?",
         "Block B · Schritt 3 · das Betriebskonzept und seine Themenliste", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="c")

p.box(17, 47.5, 168, H["s3"], "Schritt 3 · Lernziel 2 · K2 (abgeleitet)",
      "Wie will Ihr Betrieb das erreichen?",
      "<p><span class='lbl'>Ihr Ziel.</span> <i>Ich kann wesentliche Inhalte beschreiben, die im Betriebskonzept und "
      "Leitbild einer sozialen Organisation festgehalten sind.</i></p>"
      "<p>Das <b>Betriebskonzept</b> orientiert sich am Leitbild und beschreibt die <b>Strukturen und Prozesse</b>, mit "
      "denen die Ziele und Vorgaben erreicht werden sollen. Es sollte regelmässig auf seine Aktualität überprüft "
      "und angepasst werden (Careum HKB D, S. 56, S. 58).</p>"
      "<p>Die Themenliste führt dreizehn Themen auf, die in einem Betriebskonzept stehen können, ausdrücklich keine "
      "vollständige Liste. Beschreiben Sie, welche Themen Sie im Betriebskonzept Ihres Betriebs wiederfinden "
      "(S. 57).</p>",
      "eine Liste der Themen, die Sie im Betriebskonzept Ihres Betriebs wiederfinden, mit den zwei Stellen, an denen "
      "Aufbau und Stellen geregelt sind, und die Einsicht: Das Leitbild sagt, wohin, das Betriebskonzept sagt, "
      "womit und wie.")

def _hf(w, c):
    return G.dia_haelften(w, c, ("Leitbild", ["sagt, wohin", "Ziele, Ideale,", "Sinn und Zweck"]),
                          ("Betriebskonzept", ["sagt, womit und wie", "Strukturen und", "Prozesse"]),
                          h=22, foot="Reihenfolge: zuerst das Leitbild, dann das Betriebskonzept")


p.stop(193, 47.5, 87, H["rb"], "Leitbild oder Betriebskonzept?",
       "<p style='margin:0 0 1.6mm 0'><b>Zurück zu Schritt 2 auf Blatt 2.</b> Beide stehen in Lernziel 2. "
       "Das Betriebskonzept ist der Rahmen, in dem Organigramm und Stellenbeschrieb ihren Platz haben.</p>"
       f"<div style='margin:0 0 1.8mm 0'>{_hf(81.4, PAL['a'][0])}</div>"
       "<p style='margin:0'><b>Prüfen Sie an Ihrem Betrieb:</b> Wo wird sichtbar, dass sich das "
       "Betriebskonzept am Leitbild orientiert? (Auftrag D4-38, Careum HKB D, S. 58)</p>", key="a")
p.stop(193, 47.5 + H["rb"] + 5, 87, H["mmb"], "MmB: Wo stehen die Regeln?",
       "<p style='margin:0'>HEP Band 1 (deutsches Lehrmittel) hält fest, dass alle arbeitsorganisatorischen "
       "Regelungen im betriebsspezifischen Qualitätshandbuch verankert sein sollten (S. 658). Careum nennt das "
       "Betriebskonzept (S. 56). Wie sich beide Dokumente zueinander verhalten, sagt keine Quelle.</p>", key="b")
p.line([(185, 81.5), (191, 81.5)], grey=True)
pages.append(p)

# ============================ BLATT 4 · Wer =================================
p = Page("c", "Wer ist wem unterstellt?",
         "Block C · Weiche 1 und Schritt 4 · das Organigramm Ihres Betriebs", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="c")

p.gate(17, 43.5, 80, H["w1"], "Weiche 1 · nach Schritt 3",
       "Hat Ihr Betrieb ein Organigramm?",
       "<p><b>Ja.</b> Sie bringen es mit und arbeiten damit (Auftrag D4-39, Careum HKB D, S. 59).</p>"
       "<p><b>Nein, es ist nicht aufgezeichnet.</b> Sie versuchen, Ihr Organigramm selbst aufzuzeichnen (ebenda).</p>"
       "<p><b>MmB, wenn Sie in der Institution keines finden:</b> Sie arbeiten mit dem Organigramm in HEP Band 1, "
       "S. 717. Das ist ein deutsches Lehrmittel, kein Schweizer Beispiel.</p>")
p.line([(97, 78.5), (103, 78.5)])
p.stop(17, 43.5 + H["w1"] + 5, 80, H["bsp"], "Beispiele im Lehrmittel",
       "<p style='margin:0 0 1.4mm 0'>Das abgedruckte Organigramm (Abb. 2, S. 59) gehört einem Alterszentrum.</p>"
       "<p style='margin:0 0 1.4mm 0'><b>Kind:</b> Beispiel Kita: <span class='gap'>ergänzen</span>.</p>"
       "<p style='margin:0'><b>MmB:</b> Zusätzlich zeigt HEP Band 1 (S. 717, deutsch) ein Organigramm einer "
       "Einrichtung für Menschen mit Behinderung.</p>", key="c")
p.jump(17, 43.5 + H["w1"] + 5 + H["bsp"] + 5, 80,
       "<b>Zurück zu Schritt 3 auf Blatt 3.</b> «Organisationsstruktur» ist eine Zeile der Themenliste des "
       "Betriebskonzepts (Tab. 9, S. 57).", key="b")

p.box(105, 43.5, 175, H["s4"], "Schritt 4 · Lernziel 4 · keine Stufe gedruckt",
      "Wer ist in Ihrem Betrieb wem unterstellt, und von wem kommt ein Auftrag bei Ihnen an?",
      "<p><span class='lbl'>Ihr Ziel.</span> <i>Ich kann mithilfe des Organigramms den Aufbau der eigenen "
      "Betriebsorganisation erläutern.</i></p>"
      "<p>Ein <b>Organigramm</b> zeigt den Aufbau der Organisation, ähnlich wie ein Stammbaum die Verwandtschaftslinien. "
      "Es zeigt von der Spitze über mehrere Zwischenstufen zur Basis, wer wem unterstellt oder vorgesetzt ist, wer "
      "gleichgestellt ist, wer welche Aufgaben hat und wie die Dienst- und Informationswege verlaufen. Das heisst "
      "<b>Linienorganisation</b>: Linieninstanzen erhalten Aufträge und Vorgaben von oben und geben sie an die "
      "ihnen unterstellten Mitarbeitenden weiter (Careum HKB D, S. 58).</p>"
      "<p><span class='lbl'>Grenze.</span> Man könnte Namen, Stellvertretung und Pensen eintragen. Zu viele Details "
      "nehmen aber Übersicht und Klarheit (S. 59).</p>"
      "<p><span class='lbl'>MmB:</span> Das HEP-Buch zeigt Träger, Einrichtungsleitung, Teamleitungen und Gruppen; "
      "flache Hierarchie heisst wenige, steile viele Ebenen (S. 717, deutsch). Es gibt auch Teams ohne Leitung "
      "(S. 661, deutsch).</p>",
      "das Organigramm Ihres Betriebs (gefunden oder selbst gezeichnet) und Ihre Antwort, wer Ihnen Aufträge gibt "
      "und woher dessen Auftrag kommt. Ihre Stelle ist darin ein Kästchen.")
pages.append(p)

# ============================ BLATT 5 · Stelle ==============================
p = Page("c", "Was gehört zu meiner Stelle?",
         "Block C · Schritt 5 und Zusatz · der Stellenbeschrieb und der Blick auf den Ablauf", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="c", nxt="weiter auf Blatt 6 &#8594;", nxt_key="f")

p.box(17, 35.5, 127, H["s5"], "Schritt 5 · Lernziel 3 · K2 (abgeleitet)",
      "Was gehört zu Ihrer Stelle, und wozu steht das schriftlich da?",
      "<p><span class='lbl'>Ihr Ziel.</span> <i>Ich kann den Sinn und Zweck von Stellenbeschreibungen erklären.</i></p>"
      "<p>Der <b>Stellenbeschrieb</b> bündelt Ziele, Aufgaben, Kompetenzen und Verantwortung der Mitarbeitenden sowie "
      "die Anforderungen an die Stelle in einem Dokument (Careum HKB D, S. 60). Auch gesagt: Stellenbeschreibung; "
      "Organisationen, die die Abläufe gewichten, sagen Funktionsbeschreibung. Gemeint ist dasselbe Dokument.</p>"
      "<p><span class='lbl'>Muster:</span> <span class='gap'>ergänzen</span>. Das Lehrmittel verweist auf ein Beispiel, "
      "das hier fehlt. Bringen Sie Ihren eigenen Stellenbeschrieb mit.</p>"
      "<p><span class='lbl'>MmB, HEP ergänzt (deutsches Lehrmittel, S. 661):</span> Bezeichnung, wem Sie "
      "weisungsgebunden und weisungsbefugt sind, wer Sie vertritt und mit wem Sie zusammenarbeiten. Ohne "
      "schriftliche Stellenbeschreibung richtet man sich nach mündlichen Vorgaben: Aufgaben sind nicht umfassend "
      "geklärt, Zuständigkeiten nicht klar abgegrenzt.</p>",
      "Ihre Antwort auf «Wozu hat jede Person einen Stellenbeschrieb?» (Klarheit über Aufgaben und Zuständigkeit) "
      "und die Frage an Ihren Betrieb, ob Ihr eigener Stellenbeschrieb vorliegt.")
p.jump(17, 171.5, 127,
       "<b>Zurück zu Schritt 3 auf Blatt 3.</b> «Funktionen und Stellenbeschreibungen» steht in der Themenliste des "
       "Betriebskonzepts unter «Mitarbeitende» (Tab. 9, S. 57).", key="b")

def _ab(w, c):
    return G.dia_haelften(w, c, ("Aufbau: wer steht wo", ["Organigramm,", "Stellenbeschreibung,", "Funktionendiagramm"]),
                          ("Ablauf: wie wird gearbeitet", ["Ablaufdiagramm,", "Personal und Sachmittel", "in Raum und Zeit"]),
                          h=22, foot="nach Careum Web-PDF Funktionendiagramm, S. 4")


p.stop(153, 35.5, 127, H["z"], "Wer macht was, und in welcher Reihenfolge läuft es ab?",
       "<div style='font-size:8.4pt;text-transform:uppercase;letter-spacing:.3pt;margin:-0.4mm 0 1.2mm 0'>"
       "Zusatz · kein Lernziel</div>"
       "<p style='margin:0 0 1.5mm 0'>Das Lehrmittel trennt zwei Sichtweisen (Careum Web-PDF Funktionendiagramm, S. 4). "
       "Die <b>Aufbauorganisation</b> stellt Stellen und ihre Aufgaben ins Zentrum, die <b>Ablauforganisation</b> "
       "ordnet Reihenfolge und Koordination der Arbeitsschritte.</p>"
       f"<div style='margin:0 0 1.8mm 0'>{_ab(121.4, PAL['grau'][0])}</div>"
       "<p style='margin:0 0 1.5mm 0'><b>Funktionendiagramm:</b> eine Matrix, die Aufgaben und beteiligte Stellen "
       "verbindet. Sie zeigt, wer in einer Aufgabe was darf: Initiative, Vorbereitung und Planung, Entscheid, Anordnung, "
       "Ausführung, Kontrolle, Mitsprache (S. 1). <b>Vorsicht bei den Kürzeln:</b> V heisst im Beispiel der Stiftung "
       "Vorbereitung, im Beispiel der Wohngruppe verantwortlich; M heisst einmal Mitsprache, einmal Mithilfe bei "
       "der Ausführung (S. 2 und S. 3). Lesen Sie immer die Legende.</p>"
       "<p style='margin:0 0 1.5mm 0'><b>Kernprozess:</b> ein Prozess, der ständig wiederkehrt und für das ganze "
       "Unternehmen zentral ist (S. 4).</p>"
       "<p style='margin:0 0 1.5mm 0'><b>MmB, zusätzlich als Zusatz (HEP Band 1, S. 659-663, deutsches "
       "Lehrmittel):</b> Gruppen mit und ohne Leitung, Arbeitsteilung, Gremium, Arbeitsgruppe, Projektgruppe, "
       "Intranet.</p>"
       "<div class='take' style='margin:0'><b>Sie nehmen mit:</b> Aufbau sagt, wer wo steht, Ablauf sagt, wie "
       "gearbeitet wird. Die vier Instrumente gehören zur Aufbauseite (Organigramm und Stellenbeschrieb: Blatt 4 "
       "und 5).</div>"
       "<p style='margin:1.5mm 0 0 0'><b>Zurück zu Schritt 4 und 5 auf Blatt 4 und 5.</b> Organigramm und "
       "Stellenbeschrieb gehören zur Aufbauorganisation (S. 4).</p>", key="grau")
p.line([(144, 101), (151, 101)])
pages.append(p)

# ============================ BLATT 6 · Klammer =============================
p = Page("f", "Alles zusammen", "Klammer · die Leitfrage ein zweites Mal beantworten", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="c")

p.box(17, 46, 263, H["k"], "Klammer · Lernziel 1 · K2 (abgeleitet) · zweite Runde",
      "Wo findet die neue Mitarbeiterin Antworten auf ihre vier Fragen?",
      "<p><span class='lbl'>Ihr Ziel.</span> <i>Ich kann das Funktionieren sozialer Organisationen anhand der "
      "Grundbegriffe der Organisationslehre (Betriebskonzept, Leitbild, Organigramm und Stellenbeschrieb) erklären.</i></p>"
      "<p><span class='lbl'>Der Fall.</span> Am ersten Tag fragt eine neue Mitarbeiterin: Wofür steht diese Kita "
      "(MmB: diese Institution)? Wie will sie das erreichen? Wer ist hier wem unterstellt? Was gehört zu meiner "
      "Stelle? Die Kollegin antwortet nur: «Das findest du alles irgendwo.»</p>"
      "<p><span class='lbl'>Ihre Aufgabe.</span> Beschreiben Sie, wo die Neue auf jede der vier Fragen eine Antwort "
      "findet, was dort jeweils steht und wie die Instrumente zusammenhängen. Am Anfang haben Sie in eigenen "
      "Worten geantwortet. Jetzt antworten Sie mit Fachbegriffen und legen beide Antworten nebeneinander.</p>",
      "zwei Antworten auf dieselbe Frage (am Anfang in eigenen Worten, am Schluss mit Fachbegriffen) und den "
      "Vergleich, was neu ist und was geblieben ist.")
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls216_lernende.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))
