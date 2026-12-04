# -*- coding: utf-8 -*-
"""LS 2.08 · Planungsset (Kind und MmB in einem Set). Tabellen werden vermessen und auf Blaetter verteilt."""
from kette_layout import Page, document, PAL, CSS as BASE_CSS
import kette_grafik as I
from playwright.sync_api import sync_playwright

BAND = ("<b>Rahmen um alles: Entscheidungen begründen, nicht allein tragen.</b> "
        "Ethische Prinzipien helfen, fachliche Entscheidungen zu begründen. "
        "Komplexe ethische Probleme lösen Sie nie allein.")
Page.BAND = BAND
Page.FOOT_L = "LS 2.08 · Sich an ethischen Prinzipien orientieren · HK a1 (Kind und MmB gleich)"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

_cap0 = Page._cap
def _cap_mmb(kicker, head, icon):
    return _cap0(kicker.replace("MmB", '<span style="text-transform:none">MmB</span>'), head, icon)
Page._cap = staticmethod(_cap_mmb)

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.2pt; line-height:1.26; }
.wbar b { font-size:9.2pt; }
.lue { background:#fff; border:0.35mm dashed var(--ln); border-radius:1.2mm; padding:1.2mm 1.8mm; }
.mk { display:inline-block; font-size:7.6pt; font-weight:700; color:#fff; background:#767676;
      border-radius:1mm; padding:0 1.2mm; margin-right:1mm; letter-spacing:.2pt; }
.pt { width:100%; border-collapse:collapse; table-layout:fixed; font-size:8.2pt; line-height:1.24; }
.pt th { background:var(--ln); color:#fff; text-align:left; padding:1.1mm 1.5mm; font-size:8pt; font-weight:700; }
.pt td { border-bottom:0.25mm solid #cfcfcf; padding:1.1mm 1.5mm; vertical-align:top; background:#fff; }
.pt tr:nth-child(even) td { background:#f7f7f7; }
.pt td.n { font-weight:700; font-size:9.2pt; }
.pt i { color:#444; }
.kk { display:flex; justify-content:space-between; }
.cardl { column-count:2; column-gap:4mm; font-size:8.2pt; line-height:1.26; }
.cardl div { break-inside:avoid; margin-bottom:.5mm; }
"""

REG = {}
Page.REG = {
 "Lektionen Kind": ("kalender", None), "Lektionen MmB": ("kalender", None),
 "Weichen": ("weiche", None), "Klammer und Ablaufschritte": ("schichten", None),
 "Rückbezüge und Abzweig": ("kreis", None), "Umstellungen gegenüber dem SLP": ("treppe", None),
 "Zur Lesart der K-Stufen": ("lupe", None), "Warnsignale und Umgang": ("warnung", None),
 "Offene Fragen an David": ("frage", None), "Abweichungen des Lernendensets vom Plan": ("lupe", None),
 "Was ungeprüft ist": ("warnung", None),
}


# ----------------------------------------------------------- Tabellenhelfer
def tabelle_html(cols, rows, key="grau", first_bold=True):
    """cols = [(Kopf, Breite mm)], rows = Liste von Zellen-Listen (HTML)."""
    ln = PAL[key][0]
    out = [f'<table class="pt" style="--ln:{ln};"><colgroup>'
           + "".join(f'<col style="width:{w}mm">' for _, w in cols) + "</colgroup><tr>"
           + "".join(f"<th>{h}</th>" for h, _ in cols) + "</tr>"]
    for r in rows:
        out.append("<tr>" + "".join(
            f'<td class="n" style="color:{ln}">{c}</td>' if (i == 0 and first_bold) else f"<td>{c}</td>"
            for i, c in enumerate(r)) + "</tr>")
    out.append("</table>")
    return "".join(out)


def messen_zeilen(cols, rows, key="grau"):
    """Hoehe (mm) von Kopf und jeder Zeile, am echten Rendering gemessen."""
    html = ("<!doctype html><html><head><meta charset='utf-8'><style>" + BASE_CSS + CSS_X +
            "body{margin:0}</style></head><body><div style='width:%dmm'>" % sum(w for _, w in cols)
            + tabelle_html(cols, rows, key) + "</div></body></html>")
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = pw.chromium.launch  # placeholder to keep linters quiet
        page = b.new_page(viewport={"width": 1200, "height": 800})
        page.set_content(html)
        page.wait_for_timeout(200)
        hs = page.evaluate("() => [...document.querySelectorAll('.pt tr')].map(r => r.getBoundingClientRect().height)")
        b.close()
    k = 25.4 / 96
    return [h * k for h in hs]


def verteilen(cols, rows, key="grau", cap=167.0):
    hs = messen_zeilen(cols, rows, key)
    kopf, zh = hs[0], hs[1:]
    gruppen, cur, used = [], [], kopf
    for r, h in zip(rows, zh):
        if cur and used + h > cap:
            gruppen.append((cur, used)); cur, used = [], kopf
        cur.append(r); used += h
    if cur:
        gruppen.append((cur, used))
    return gruppen


# ----------------------------------------------------------------- Inhalte
LZ = {
 "1K": "<b>LZ 1.</b> «… die eigenen Werte und Normen als FaBe erläutern, nach ethischen Prinzipien hin eruieren und in meiner Berufsrolle begründen.»",
 "1M": "<b>LZ 1.</b> «… die eigenen Werte und Normen als Berufsfrau/Berufsmann erläutern, nach ethischen Prinzipien hin eruieren und in meiner Berufsrolle begründen.»",
 "3K": "<b>LZ 3.</b> «… ethische Prinzipien mithilfe von Praxisbeispielen selbständig erkennen und beschreiben.»",
 "2M": "<b>LZ 2.</b> wortgleich",
 "2K": "<b>LZ 2.</b> «… die Begriffe Menschenwürde und Integrität mithilfe der Fachliteratur erklären.»",
 "3M": "<b>LZ 3.</b> wortgleich",
 "4": "<b>LZ 4.</b> «… die Problematik von ethischen Dilemmata in typischen beruflichen Handlungssituationen beschreiben»",
 "4M": "<b>LZ 4.</b> wortgleich",
 "5K": "<b>LZ 5.</b> «… im Betreuungsalltag mithilfe eines strukturierten Ablaufs nach 6-Schritten eine ethische Dilemma-Situation analysieren, einen Entscheid für das Problem/Dilemma finden und das Ergebnis auswerten.»",
 "5M": "<b>LZ 5.</b> wortgleich",
}
KS = "keine gedruckt"

SCHRITTE = [
 ("1", LZ["1K"], LZ["1M"], KS,
  "<b>Was ist Ihnen wichtig, und was folgt daraus für Ihr Handeln?</b> Ethik als Nachdenken über Moral; Wert (was wertvoll ist) und Norm (was getan werden soll, um den Wert umzusetzen); Kollision von Werten, zum Beispiel Selbstbestimmung gegen Fürsorge.",
  "Careum HKB A S. 30 (Ethik, Berufsethik, Werte und Normen gegeneinander abwägen); HEP Band 1 S. 86 bis 87 (Ethik, Moral), S. 88 (Norm, Wert), S. 89 bis 90 (Kollision); Kind zusätzlich Kinderpflege S. 219 bis 221. <i>Beleg.</i> Aufteilung von LZ 1 auf Schritt 1, 2 und 6: <i>Vermutung.</i>",
  "Eigene Liste mit zwei oder drei Werten und der Regel, die daraus folgt; die Einsicht, dass zwei Werte gegeneinanderstehen können. Sortiert wird sie in Schritt 2."),
 ("2", LZ["3K"], LZ["2M"], KS,
  "<b>Woran können Sie sich halten, wenn Werte gegeneinanderstehen?</b> Vier Prinzipien: Autonomie (drei Kriterien, Tab. 4), Nicht-schaden, Fürsorge, Gerechtigkeit (Verteilungs- und Tauschgerechtigkeit).",
  "Careum HKB A S. 31 bis 36 (Autonomie S. 31 bis 33, Nicht-schaden S. 34, Fürsorge S. 34 bis 35, Gerechtigkeit S. 35 bis 36); MmB zusätzlich HEP Band 1 S. 101 (Wortpaare). <i>Beleg.</i>",
  "Prüfliste mit vier Fragen (Wer bestimmt? Wer wird geschützt? Was tut gut? Wer bekommt wie viel?) und die Antwort, welche zwei Prinzipien im Fall gegeneinander ziehen."),
 ("W1", "nach Schritt 2", "nach Schritt 2", "keine gedruckt",
  "<b>Kann die betreute Person selbst zustimmen?</b> Ja: selbstbestimmte Einwilligung. Nein, zum Beispiel bei Demenz: mutmassliche Zustimmung, mutmasslicher Wille.",
  "Careum HKB A S. 34; S. 32 bis 33 (Mimik und Gestik). <i>Beleg.</i> Lücke L7: wie der mutmassliche Wille ausfindig gemacht wird.",
  "Die Entscheidung, ob die Person selbst zustimmt oder ob der mutmassliche Wille gesucht werden muss."),
 ("3", LZ["2K"], LZ["3M"], KS,
  "<b>Was steht jedem Menschen zu, unabhängig davon, was er kann oder leistet?</b> Menschenwürde: zwei unbestrittene Bedeutungsinhalte (nicht missbrauchen oder opfern; Gleichwertigkeit); inhärente und kontingente Würde.",
  "Careum HKB A S. 36 (am Volltext gegengelesen). Anbindung an Schritt 2 über S. 35 («Sie schützen die Würde»): <i>Beleg</i> für den Rückbezug, nicht für einen Kettenpfeil.",
  "Prüfstein: Wird die Person als gleichwertig behandelt, oder wird sie für andere Ziele gebraucht? Und der Auftrag, die innewohnende Würde zu achten."),
 ("4", LZ["2K"], LZ["3M"], KS,
  "<b>Was muss bei der betreuten Person unversehrt bleiben, und wann wird es verletzt?</b> Integrität in zwei Bedeutungen (Unversehrtheit; «integer sein» mit drei Merkmalen); Integritätsverletzungen.",
  "Careum HKB A S. 39 bis 41 (Zusammenfassung: Begriff S. 39, Merkmale S. 39 bis 40, Verletzungen S. 40 bis 41; am Volltext stehen die Verletzungen auf S. 41). S. 34: Nicht-schaden verwirklicht sich durch Unversehrtheit. <i>Beleg.</i>",
  "Frage für jede Situation: Ist die körperliche oder seelische Unversehrtheit in Gefahr, und durch wen? Dazu die Verletzungsarten. Und: Sie müssen selbst integer sein."),
 ("5", LZ["4"], LZ["4M"], KS,
  "<b>Wann stecken Sie in einer Zwickmühle, und wer muss mitentscheiden?</b> Ethisches Dilemma; komplexe Probleme nie allein; vier Gruppen, die je nach Situation einzubeziehen sind (Liste, kein Auswahlkriterium, L8). MmB zusätzlich: drei Arten der Kollision, Fallbesprechung im Team.",
  "Careum HKB A S. 37; Beispiele S. 31 (Sicherheit gegen Autonomie) und S. 35 (Auftrag A1-10); MmB zusätzlich HEP Band 1 S. 89 bis 90. <i>Beleg.</i> Fallbesprechung: Ablauf nicht beschrieben (L9).",
  "Die Entscheidung, ob der Fall eine Zwickmühle ist (mehr als eine Möglichkeit, zwei Prinzipien ziehen verschieden), und die Liste der Personen, die dazugeholt werden."),
 ("6", LZ["5K"], LZ["5M"], KS + " (Klammer)",
  "<b>Wie kommen Sie zu einem Entscheid, den Sie begründen können?</b> Ablauf in sechs Schritten (Ablaufschritt 1 bis 6): Problem wahrnehmen, Situation analysieren, moralisches Problem beschreiben, Verhaltensmöglichkeiten betrachten (Skala 1 bis 5), kollektive Entscheidungsfindung, Evaluation.",
  "Careum HKB A S. 37 bis 38; Übungsfälle im Buch S. 38-39 (Auftrag A1-11 auf S. 38, nur Ablaufschritt 1 bis 4, L10). <i>Beleg.</i> Zuordnung der Schritte 1, 3, 4 zu den Ablaufschritten: <i>Vermutung.</i>",
  "Ein begründeter Entscheid für den Fall, in sechs Schritten aufgeschrieben, und die Fragen, mit denen er nach der Umsetzung überprüft wird."),
]
SCOLS = [("Schritt", 11), ("Lernziel Kind (Nr., Wortlaut)", 46), ("Lernziel MmB (Nr., wo verschieden)", 30),
         ("K-Stufe", 14), ("Modell, Leitfrage", 56), ("Beleg (Quelle, Seite)", 59), ("Übergabe «Sie nehmen mit»", 54)]

VERB = [
 ("Schritt 1 → 2", "Kette", "Careum S. 30: Der ethische Aspekt einer Entscheidung besteht darin, Werte, Normen und Prinzipien zu berücksichtigen und gegeneinander abzuwägen; im Folgenden werden die Prinzipien betrachtet. Zusammenfassung (Lehrpersonen-Ebene): «Selbstbestimmung gegen Fürsorge» (HEP S. 89 bis 90) nennt zwei der vier Prinzipien (Careum S. 31, S. 34 bis 35).", "Ihre Werte stehen jetzt neben vier Prinzipien, an denen Sie sie messen können."),
 ("Schritt 2 → 1", "Rückbezug", "LZ-1-Wortlaut «nach ethischen Prinzipien hin eruieren»; Zusammenfassung ordnet LZ 1 den Abschnitten 1 und 2 zu. Lesart «Schritt 2 sortiert die Liste aus Schritt 1»: Vermutung.", "Sortieren Sie Ihre Liste: Welches Prinzip steckt hinter jedem Wert?"),
 ("Schritt 2 → W1", "Weiche", "Careum S. 34.", "Ob die Person selbst zustimmen kann, bestimmt, wie Sie vorgehen."),
 ("Schritt 3 → 2", "Rückbezug", "Careum S. 35, S. 36; Zusammenfassung «3 und 4 klären zwei Begriffe, die in 2 schon vorkommen».", "Jetzt wissen Sie, was hinter «Würde» in der Fürsorge steht."),
 ("Schritt 3 und 4 (Paar)", "Fächer-Mitte, kein Kettenpfeil", "Vermutung. Beide klären je einen Begriff aus Schritt 2 (Zusammenfassung; Careum S. 34, S. 35, S. 36). Dass einer das Ergebnis des anderen braucht, steht nirgends; Würde vor Integrität ist nur Reihenfolge von Buch, Zusammenfassung und Lektionsvorschlag.", "Zwei Begriffe, ein Blick auf dieselbe Person: Was ihr zusteht (Würde) und was bei ihr unversehrt bleiben muss (Integrität)."),
 ("Schritt 4 → 2", "Rückbezug", "Careum S. 34: Das Nicht-schaden-Prinzip verwirklicht sich durch das Recht auf körperliche und seelische Unversehrtheit (Integrität, vgl. Kap. 1.5.2); Zusammenfassung MmB «2 und 4 hängen zusammen».", "Jetzt wissen Sie, was beim Nicht-schaden-Prinzip «Unversehrtheit» heisst."),
 ("Schritt 4 → 1", "Rückbezug", "Textstellen belegt: Careum S. 39 bis 40 (integer ist, wer sich selbst und seinen Prinzipien treu ist), S. 41 (Fachperson muss selbst integer sein), S. 40 (Sozialisation). Verbindung zu LZ 1: Vermutung.", "Auch Ihre eigene Treue zu Ihren Werten gehört zur Integrität."),
 ("Schritt 2 → 5", "Kette (Hauptkette)", "Careum S. 31 («wenn Sie sich … für eines von zwei oder mehreren ethischen Prinzipien entscheiden müssen», vgl. F); S. 37 («Die Prinzipien … haben wir oben behandelt»); S. 34 (Prinzipien gelten nicht absolut); Zusammenfassung «5 steht am Ende, weil sich Prinzipien im Berufsalltag nicht immer widerspruchsfrei anwenden lassen».", "Wenn zwei Prinzipien in verschiedene Richtungen ziehen, brauchen Sie ein Verfahren."),
 ("Schritt 5 → 6", "Kette", "Careum S. 37: Nach der Dilemma-Definition und der Regel «nie allein» folgt «Der Lösungsweg führt über sechs Schritte».", "Sie wissen, wer mitentscheidet, erkennen die Zwickmühle (Ablaufschritt 1) und gehen den Weg in sechs Schritten."),
 ("Schritt 1 bis 5 → 6", "Klammer", "Teilweise belegt: Careum S. 38 (Auftrag A1-11: «auf Grundlage der ethischen Prinzipien und der … Schritte 1-4»). Zuordnung der Schritte 1, 3, 4 zu den Ablaufschritten: Vermutung.", "Alles, was Sie bisher gesammelt haben, brauchen Sie jetzt gleichzeitig."),
 ("Schritt 3 und 4 → 6", "Klammer (Vermutung)", "Vermutung. Über Ablaufschritt 3 («Welche Rechte haben die Betroffenen?», Careum S. 37); dass Würde und Integrität diese Rechte füllen, ist nicht belegt (L13).", "Würde und Integrität sind die Güter, die im Ablauf auf dem Spiel stehen."),
 ("Schritt 6 → 1", "Rückbezug", "Textstellen belegt: Careum S. 30 (Prinzipien helfen, fachlich zu begründen), S. 37 (Ablaufschritt 5: «gute Gründe»). Verbindung zu «in meiner Berufsrolle begründen»: Vermutung.", "Jetzt begründen Sie Ihren Entscheid mit Ihren Werten und den Prinzipien."),
 ("Vertiefung MmB 6 → Schritt 2", "Rückbezug (Kann-Teil, kein LZ)", "Zusammenfassung (Lehrpersonen-Ebene MmB): Fürsorge prüfen in Abschnitt 6 (HEP S. 93 bis 94); HEP S. 101 Wortpaare; Careum S. 31 bis 36.", "Sie ordnen die vier Prinzipien in grössere Theorien ein."),
 ("Vertiefung MmB 6 → Schritt 3", "Rückbezug (Kann-Teil, kein LZ)", "HEP S. 91 bis 92 (Kant: Mensch nie bloss als Mittel). Inhalt belegt, Zuordnung zu Schritt 3: Vermutung.", "Sie sehen, wie Würde in der Theorie begründet wird (deutsches Grundgesetz, nicht Schweizer Recht)."),
 ("Vertiefung MmB 7 → Schritt 3", "Rückbezug (Kann-Teil, kein LZ)", "HEP S. 102 bis 104 (Menschenbild, Abgrenzung von Singer). Zuordnung zu Schritt 3: Vermutung.", "Sie sehen, welches Menschenbild Würde im Berufsalltag trägt (deutsches Berufsbild)."),
 ("Vertiefung Kind 8 → Schritt 1", "Rückbezug (Kann-Teil, kein LZ)", "Zusammenfassung Abschnitt 8: Kinderpflege S. 219 bis 221, S. 221 (Werteart-Tabelle). Zuordnung zu Schritt 1 nach dem Inhalt.", "Sie sehen, wie Werte und Normen in der Erziehung wirken und sich wandeln (deutsches Lehrmittel)."),
]
VCOLS = [("Ziel A → Ziel B", 36), ("Typ", 28), ("Beleg (Careum = HKB A)", 130), ("Übergabesatz", 76)]

WIDER = [
 ("Wi1", "Zahl der Prinzipien", "Schullehrplan: vier (Fürsorge, Autonomie, Gerechtigkeit, Nichtschaden). Careum: fünf Abschnitte A bis E, E ist «Prinzip Menschenwürde» (S. 36). HEP S. 101: vier, ohne Würde. SLP Kind zusätzlich: Loyalitätsprinzip (VPA, SavoirSocial), in keiner Quelle beschrieben.", "Blatt 3 zeigt die vier Prinzipien; Blatt 4 trägt den Vermerk zu Prinzip E; Kind: Zeile «Loyalitätsprinzip: ergänzen» (Blatt 3)."),
 ("Wi2", "Vorrang unter den Prinzipien", "Careum S. 34: Autonomie steht über den Forderungen der Fürsorge, zugleich gelten Autonomie, Nicht-schaden und Fürsorge nicht absolut. S. 35: Nicht-schaden hat Vorrang. S. 31: Beispiel, Sicherheit höher gewichtet als Autonomie. HEP S. 101 (nur MmB-Literatur): keines ist übergeordnet.", "Blatt 3, Kasten «Wer geht vor?»: Careum-Sätze genannt, HEP-Aussage mit Marke «MmB»; keine Rangfolge als Regel. Kind-Lernende sehen die HEP-Aussage nicht: auszuweisen."),
 ("Wi3", "Fürsorge", "Careum S. 34 bis 35: Fürsorge umfasst Schutz vor Schäden und Gutes tun. HEP S. 101 trennt Benefizienz und Non-Malefizienz. Die Zusammenfassung setzt Fürsorgeprinzip = Benefizienz gleich, das ist unscharf. HEP S. 93 bis 94: deutsches Wort mit negativem Beiklang.", "Blatt 3 (MmB-Zeile): Wortpaare «dem Sinn nach, nicht deckungsgleich»; Blatt 8: Beiklang und Careum positiv."),
 ("Wi4", "Gerechtigkeit", "Careum S. 35 bis 36: Verteilungs- und Tauschgerechtigkeit. HEP S. 101: «Gleiches gleich und Ungleiches ungleich». HEP S. 95 bis 97: Rawls, Nussbaum. Verschiedene Modelle, kein Widerspruch im Inhalt, aber ein Stolperstein.", "Blatt 3 nur Careum-Formeln; Blatt 9 mit Vermerk «anderes Modell»."),
 ("Wi5", "Wert und Prinzip", "Kinderpflege S. 221: Gerechtigkeit als moralischer, Freiheit als politisch-sozialer Wert. Careum: Gerechtigkeit und Autonomie als Prinzipien.", "Blatt 7 (Kind-Vertiefung) trägt den Vermerk."),
 ("Wi6", "Quellenzuordnung Kind", "Zusammenfassung Abschnitt 1 stützt Ethik, Moral, Norm, Wert und Kollision auf HEP S. 86 bis 90, das nicht zur Kind-Literatur gehört. Careum S. 30 deckt Ethik und Berufsethik, Kinderpflege S. 219 bis 221 Norm und Wert; Ethik gegen Moral nur HEP S. 87.", "Blatt 2: Marke «Kind», Hinweis «Quelle: HEP»."),
 ("Wi7", "Betriebsziel a1.6 bei Kind", "Die Zusammenfassung schreibt, a1.6 sei nur für MmB dokumentiert. Die LS-Notiz führt es in beiden Fachrichtungen. Am SLP geprüft (15.11.2026, pdftotext S. 62): SLP vG Kind führt a1.6 (K3) ebenfalls. Angabe der Zusammenfassung überholt, Tresor nicht geändert.", "Blatt 4, Kasten «Im Betrieb» für beide Fachrichtungen."),
 ("Wi8", "Gruppen der Integritätsverletzungen", "Zusammenfassung und Planungsübersicht: vier Gruppen. Careum-Volltext S. 41: fünf Aufzählungspunkte; der zweite («jemanden daran hindern, so zu leben, wie es die gesellschaftlichen Normen und Gesetze vorgeben») fehlt in der Zusammenfassung. Am Volltext (Textebene) festgestellt, nicht am Seitenbild.", "Blatt 4 zeigt die fünf Punkte nach Careum."),
 ("Wi9", "Seitenspanne Integrität", "SLP: Kap. 1.5.2 «S. 39 bis 40». Volltext: Integritätsverletzungen und der Satz «ein Leben ganz ohne Integritätsverletzungen ist nicht möglich» stehen auf S. 41. Zusammenfassung zitiert «S. 40 bis 41».", "Beleg «S. 39 bis 41» in diesem Set; Blatt 4 zitiert S. 39 bis 40 und S. 41 getrennt."),
 ("Wi10", "Deutsches Material", "HEP Band 1 stützt Würde und Autonomie auf das deutsche Grundgesetz (Art. 1 und 2) und beschreibt ein deutsches Berufsbild (Singer 1989, Talkshow 2007, «Krüppelbewegung»); Kinderpflege ist ein deutsches Lehrmittel (Allensbach 2014, Bayerischer Bildungs- und Erziehungsplan). Keine Schweizer Entsprechung in den Quellen.", "Marke «deutsch» auf Blatt 7, 8 und 10 (Schweizer Entsprechung: ergänzen, L3)."),
 ("Wi11", "Deckblätter der Careum-PDF", "Laut Zusammenfassung nennt das Deckblatt von «...S.30-41.pdf» fälschlich «LS 2.11», das von «...S.36 und 39-44.pdf» fälschlich «LS 3.02». Nicht am PDF geprüft; kein Einfluss auf die Kette.", "Nur Vermerk hier."),
]
WCOLS = [("Nr", 11), ("Thema", 33), ("Befund im Material", 138), ("Umgang auf den Lernendenblättern", 88)]

LUECKEN = [
 ("L1", "Loyalitätsprinzip (nur SLP Kind): in keiner Quelle beschrieben.", "SLP vG Kind S. 62; Zusammenfassung «Was nicht belegt ist»", "Blatt 3, Kind-Zeile: «Loyalitätsprinzip: ergänzen»"),
 ("L2", "Nussbaum-Tabelle: nur fünf von zehn Zeilen in der Zusammenfassung (Abschnitt 6, Tab. 1); vollständig in HEP Band 1 S. 97, nicht gerendert, nicht geprüft.", "Zusammenfassung «Was nicht belegt ist»", "Blatt 9: «Auszug, 5 von 10 Zeilen: ergänzen»"),
 ("L3", "Keine Schweizer Rechtsentsprechung zu den deutschen Rechtsstellen (Grundgesetz Art. 1 und 2, SGB V); auch Ablaufschritt 3 «rechtliche Seite» nennt keine Gesetze.", "Zusammenfassung «Was nicht belegt ist» und Lehrpersonen-Ebene", "Blatt 6, Ablaufschritt 3: «Gesetze: ergänzen»; Blatt 8: «Schweizer Entsprechung: ergänzen»; Marke «deutsch»"),
 ("L4", "Berufskodex (Careum Kap. 1.5.3, S. 42 bis 44) gehört laut SLP nicht zu LS 2.08, liegt nur als Scan vor.", "Zusammenfassung; LS-Notiz «Careum-Volltexte»", "nicht auf den Blättern"),
 ("L5", "Verfahren, wie man die eigenen Werte eruiert: Careum S. 30 verweist auf Kap. 2.3.1 und Kap. 2.2 (nicht im Material); HEP S. 86 nennt Introspektionsvermögen ohne Verfahren.", "Careum-Volltext S. 30; Zusammenfassung Abschnitt 1", "Blatt 2: «Eigene Werte eruieren: Verfahren ergänzen»"),
 ("L6", "Careum nennt für die Autonomie bei Kindern keine Grenze; Mimik und Gestik als Erkennungsweg steht, die Schutzgrenze nicht.", "Zusammenfassung Lehrpersonen-Ebene Abschnitt 2", "Blatt 3, Kind-Zeile: «im Fall abwägen»"),
 ("L7", "Wie der mutmassliche Wille ausfindig gemacht wird (W1, Ausgang «Nein»).", "Careum S. 34; Zusammenfassung Lehrpersonen-Ebene", "Blatt 3, Weiche 1: «Verfahren ergänzen»"),
 ("L8", "Kriterium für «komplexes ethisches Problem» und für die Auswahl der Beteiligten; wer bei Uneinigkeit das letzte Wort hat; wie ein dreijähriges Kind einbezogen wird.", "Careum S. 37; Zusammenfassung Lehrpersonen-Ebene Abschnitt 5", "Blatt 5, Kasten «Wen holen Sie dazu?»: «Auswahlkriterium ergänzen»"),
 ("L9", "Ablauf der ethischen Fallbesprechung im Team (HEP S. 89 bis 90 nennt sie, S. 101 das Nimwegener Modell nur als Name).", "Zusammenfassung Lehrpersonen-Ebene Abschnitt 1 und 5", "Blatt 5 (MmB): «Ablauf ergänzen»"),
 ("L10", "Übungsfall und Aufgabe für Ablaufschritt 5 und 6: Careum S. 38 (Auftrag A1-11) übt nur Ablaufschritt 1 bis 4. Keine Rechenregel für die Skala 1 bis 5.", "Careum S. 37 bis 38; Zusammenfassung Abschnitt 5", "Blatt 6: «Übungsfall für Ablaufschritt 5 und 6 ergänzen»"),
 ("L11", "Keine gedruckte K-Stufe für die fünf «Ich kann»-Ziele (a1.6.3 trägt K4).", "SLP S. 62 und S. 64", "Kastenkopf trägt «Lernziel N» ohne K; K4 nur beim Leistungsziel a1.6.3 auf Blatt 1"),
 ("L12", "Würde und Integrität: Careum nennt keine Rechtsgrundlage der Menschenwürde, sagt nicht, welches «geltende Recht» die Integrität meint, nennt keine Grenze zwischen «gehört dazu» und Handlungsbedarf, beschreibt nicht, wie seelische Verletzung bei Kindern oder kaum sprechenden Personen erkannt wird; dass die innewohnende Würde nie verloren geht, steht nicht ausdrücklich da.", "Careum S. 36, S. 39 bis 41; Zusammenfassung Abschnitt 3 und 4", "Blatt 4: Zeilen «Ergänzen»; kein Satz «geht nie verloren»"),
 ("L13", "Verbindung von Würde und Integrität zum Ablauf (Rechte der Betroffenen in Ablaufschritt 3) nicht belegt; keine Abhängigkeit zwischen Schritt 3 und 4 oder zu Schritt 5 belegt; was in LS 2.05, 2.04 und 1.01 zu denselben Begriffen schon gelernt wurde.", "eigene Prüfung; Tresor Teil 3 der Verbindungen", "Als «Vermutung» gekennzeichnet (Blatt 1, Blatt 6)"),
 ("L14", "Kind-Quelle für Ethik und Moral (nur HEP); Betriebsziel a1.6 Kind in der Zusammenfassung überholt (am SLP geklärt, Wi7).", "Wi6, Wi7", "Blatt 2, Marke «Kind»"),
]
LCOLS = [("Nr", 11), ("Lücke (nicht aus Modellwissen gefüllt)", 132), ("Quelle des Befunds", 56), ("Auf dem Blatt (Lernendenset)", 71)]

KSTUFEN = [
 ("Schritt 1, LZ 1", "erläutern, eruieren, begründen", "Verständnis bis Anwendung"),
 ("Schritt 2, LZ 3 Kind / LZ 2 MmB", "erkennen, beschreiben", "Wissen, Praxisbezug"),
 ("Schritt 3 und 4, LZ 2 Kind / LZ 3 MmB", "erklären", "Verständnis"),
 ("Schritt 5, LZ 4", "beschreiben", "Wissen"),
 ("Schritt 6, LZ 5", "analysieren, Entscheid finden, auswerten", "Analyse"),
]
KCOLS = [("Reihenfolge", 52), ("Verben im Wortlaut", 52), ("Lesart (Vermutung)", 34)]


# ------------------------------------------------------------ Seitenaufbau
specs = []   # (key, title, subtitle, fn(p))


def kach(p, x, y, w, h, kopf, rechts, titel, lzline, sub, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.4, ln, 1.9)
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{kopf}</span><span>{rechts}</span></div>'
             f'<div style="padding:1.4mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.6pt;font-weight:700;line-height:1.12;color:{dk};">{titel}</div>'
             f'<div style="font-size:7.6pt;line-height:1.2;margin-top:.7mm;color:#222;"><b>{lzline}</b></div>'
             f'<div style="font-size:7.2pt;line-height:1.2;margin-top:.5mm;color:#444;">{sub}</div></div></div>')
    p.el("", x, y, w, h, inner, key, f"border:0.45mm solid {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


def seite_karte(p):
    p.el("rowlab", 9, 26, 279, 5, "Die Form: Kette 1 → 2 → 5 → 6, das Paar 3 und 4 ohne Kettenpfeil, Schritt 6 als Klammer")
    SX = [9, 65.5, 122, 178.5, 235]
    H = 33
    kach(p, SX[0], 31, 44, H, "SCHRITT 1", "Blatt 2", "Eigene Werte und Normen", "LZ Kind 1 / MmB 1 · K keine",
         "Ethik, Wert, Norm, Kollision. Careum S. 30, HEP S. 86 bis 90", "a", "herz")
    kach(p, SX[1], 31, 44, H, "SCHRITT 2", "Blatt 3", "Vier Prinzipien", "LZ Kind 3 / MmB 2 · K keine",
         "Autonomie, Nicht-schaden, Fürsorge, Gerechtigkeit. Careum S. 31 bis 36", "b", "waage")
    p.el("wbar", SX[2], 31, 44, H,
         "<b>Weiche 1 · nach Schritt 2</b><br>Kann die Person selbst zustimmen? Careum S. 34. Ja: Einwilligung. Nein: mutmasslicher Wille.")
    kach(p, SX[3], 31, 44, H, "SCHRITT 5", "Blatt 5", "Dilemma, wer entscheidet mit", "LZ Kind 4 / MmB 4 · K keine",
         "Zwickmühle, nie allein. Careum S. 37", "d", "mediation")
    kach(p, SX[4], 31, 44, H, "SCHRITT 6 · KLAMMER", "Blatt 6", "Ablauf in sechs Schritten", "LZ Kind 5 / MmB 5 · K keine",
         "Careum S. 37 bis 38. Leistungsziel a1.6.3: K4", "f", "vierschritt")
    for x in SX[:-1]:
        p.line([(x + 44.4, 47.5), (x + 56.0, 47.5)])
    p.el("rowlab", 9, 72, 50, 10, "Das Paar: gleichrangig, ohne Pfeil")
    p.el("tag", 9, 84, 48, 17, "Beleg nur für den Rückbezug auf Schritt 2 und den Eingang in die Klammer (Vermutung).")
    kach(p, SX[1], 76, 44, H - 3, "SCHRITT 3", "Blatt 4", "Menschenwürde", "LZ Kind 2 / MmB 3 · K keine",
         "Careum S. 36", "c", "schild")
    kach(p, SX[2], 76, 44, H - 3, "SCHRITT 4", "Blatt 4", "Integrität", "LZ Kind 2 / MmB 3 · K keine",
         "Careum S. 39 bis 41", "c", "personen")
    p.line([(61, 72), (170, 72), (170, 109), (61, 109), (61, 72)], grey=True, dashed=True, end_arrow=False)
    p.line([(87.5, 72), (87.5, 64.6)], dashed=True, grey=True)
    p.line([(170, 92), (257, 92), (257, 64.6)], "Eingang in die Klammer (Vermutung)", 176, 85, 76, dashed=True, grey=True)
    p.el("rowlab", 9, 113, 140, 5, "Vertiefungen · ohne eigenes Lernziel")
    kach(p, 9, 119, 60, 28, "VERTIEFUNG KIND", "Blatt 7", "Werte und Erziehung", "kein LZ · Abschnitt 8",
         "Kinderpflege S. 217 bis 229, deutsch", "grau", "treppe")
    kach(p, 73, 119, 60, 28, "VERTIEFUNG MmB", "Blatt 8 bis 10", "Theorien, Heilerziehungspflege", "kein LZ · Abschnitt 6 und 7",
         "HEP Band 1 S. 86 bis 104, deutsch", "grau", "lupe")
    p.raw(138, 113, 141, 34, """<div style="border:0.4mm solid #999;border-radius:2mm;padding:1.6mm 2.2mm;height:100%;background:#fff;
font-size:8.6pt;line-height:1.28;"><b>Lesehilfe.</b> «Beleg»: Quelle und Seite stehen im Material. «Vermutung»: aus der
Handlungslogik, nicht belegt. «ergänzen»: Grundlage fehlt, nicht aus Modellwissen gefüllt. «K keine»: im SLP keine
K-Stufe gedruckt. Gedruckt ist nur das Leistungsziel a1.6.3 (K4).<br><b>Formentscheid.</b> Kette mit dem Paar 3/4 als
Fächer-Mitte, ohne Kettenpfeil gezeichnet. Der Entscheid ist knapp (Offene Frage 3, Blatt 9).</div>""")
    li = "".join(f"<div><b>{n}</b> {t}</div>" for n, t in [
        ("L1", "Loyalitätsprinzip (Kind)"), ("L2", "Nussbaum-Tabelle, 5 von 10 Zeilen"),
        ("L3", "Schweizer Recht zu deutschen Stellen"), ("L4", "Berufskodex, nur Scan"),
        ("L5", "Verfahren, Werte zu eruieren"), ("L6", "Grenze der Autonomie bei Kindern"),
        ("L7", "mutmasslicher Wille"), ("L8", "Auswahl der Beteiligten"),
        ("L9", "Ablauf der Fallbesprechung"), ("L10", "Übungsfall Ablaufschritt 5 und 6"),
        ("L11", "keine gedruckte K-Stufe"), ("L12", "Würde und Integrität: Rechtsgrund, Grenzen"),
        ("L13", "Würde, Integrität und Ablauf: Verbindung"), ("L14", "Kind-Quelle Ethik und Moral")])
    p.raw(9, 152, 133, 44, f"""<div style="border:0.45mm solid #A8402F;border-radius:1.8mm;padding:1.4mm 2.2mm;height:100%;background:#fff;">
<div style="font-size:9.4pt;font-weight:700;color:#78281B;margin-bottom:.8mm;">14 Lücken, «ergänzen» (L1 bis L14)</div><div class="cardl">{li}</div></div>""")
    wi = "".join(f"<div><b>{n}</b> {t}</div>" for n, t in [
        ("Wi1", "Zahl der Prinzipien"), ("Wi2", "Vorrang unter den Prinzipien"),
        ("Wi3", "Fürsorge"), ("Wi4", "Gerechtigkeit"), ("Wi5", "Wert und Prinzip"),
        ("Wi6", "Quellenzuordnung Kind"), ("Wi7", "Betriebsziel a1.6 bei Kind"),
        ("Wi8", "Gruppen der Integritätsverletzungen"), ("Wi9", "Seitenspanne Integrität"),
        ("Wi10", "Deutsches Material"), ("Wi11", "Deckblätter der Careum-PDF")])
    p.raw(146, 152, 133, 44, f"""<div style="border:0.45mm solid #C0761E;border-radius:1.8mm;padding:1.4mm 2.2mm;height:100%;background:#fff;">
<div style="font-size:9.4pt;font-weight:700;color:#8A5312;margin-bottom:.8mm;">11 Widersprüche im Material (Wi1 bis Wi11)</div><div class="cardl">{wi}</div></div>""")


specs.append(("grau", "Die Kette auf einen Blick", "Planungsset · LS 2.08 · sechs Schritte, eine Weiche, eine Klammer · Kind und MmB in einer Kette", seite_karte))


def tabellen_seiten(cols, rows, key, titel, sub, kopfteil):
    for i, (grp, used) in enumerate(verteilen(cols, rows, key)):
        def fn(p, grp=grp, used=used):
            p.raw(9, 26, 270, used + 1.5, tabelle_html(cols, grp, key))
        specs.append((key, f"{titel}, Teil {i+1}" if len(verteilen.__defaults__) else titel, sub, fn))


def tabellen_gruppen(cols, rows, key, titel, sub, cap=167.0):
    gr = verteilen(cols, rows, key, cap)
    n = len(gr)
    for i, (grp, used) in enumerate(gr):
        def fn(p, grp=grp, used=used):
            p.raw(9, 26, 270, used + 1.5, tabelle_html(cols, grp, key))
        specs.append((key, titel + (f" ({i+1} von {n})" if n > 1 else ""), sub, fn))


tabellen_gruppen(SCOLS, SCHRITTE, "grau", "Schritt für Schritt",
                 "Planungsset · Schritte 1 bis 6 und Weiche 1 · Lernziele Kind und MmB, Modell, Beleg, Übergabe", cap=110)


# ---- Lektionen und Weichen
def seite_lektionen(p):
    p.box(9, Y_L, 134, H_L1, "Lektionen · Vorschlag, nicht verbindlich", "Lektionen Kind",
          "<p><b>4 Lektionen</b> (LS-Notiz, SLP S. 62, Zusammenfassung Titelblock). Verteilung nur als Vorschlag der Planungsübersicht:</p>"
          "<ul><li>Lektion 1: Abschnitt 1 und 2 (Schritt 1, 2, Weiche 1)</li>"
          "<li>Lektion 2: Abschnitt 3 und 4 (Schritt 3, 4)</li>"
          "<li>Lektion 3 und 4: Abschnitt 5 (Schritt 5, 6); Lektion 4 schliesst mit der Leitfrage</li></ul>"
          "<p>Kann-Teil: Abschnitt 8 (Vertiefung Kind).</p>"
          "<p><span class='lbl'>Leitfall Kind:</span> Im Flur der Kita will ein Mädchen die Schuhe selber binden; die Gruppe wartet, die Mutter drängt, eine Kollegin findet, Kinder müssten es lernen.</p>", key="a")
    p.box(149, Y_L, 130, H_L1, "Lektionen · Vorschlag, nicht verbindlich", "Lektionen MmB",
          "<p><b>4 Lektionen</b> (LS-Notiz, SLP S. 64, Zusammenfassung Titelblock). Verteilung nur als Vorschlag der Planungsübersicht:</p>"
          "<ul><li>Lektion 1: Abschnitt 1 und 2</li><li>Lektion 2: Abschnitt 3 und 4</li>"
          "<li>Lektion 3: der Ablauf in Abschnitt 5</li>"
          "<li>Lektion 4: der Ablauf an einem Fall aus dem Betreuungsalltag und die Leitfrage</li></ul>"
          "<p>Kann-Teil: Abschnitt 6 und 7 (Vertiefung MmB).</p>"
          "<p><span class='lbl'>Leitfall MmB:</span> Ein Bewohner will am Abend allein zum Kiosk; es ist glatt, die Kollegin hält es für zu gefährlich, ein Angehöriger sagt, man solle ihm wieder etwas zutrauen.</p>", key="a")
    p.box(9, Y_L + H_L1 + 5, 270, H_L2, "Weiche · Prüffrage erfüllt", "Weichen",
          "<p><b>Eine Weiche: W1</b> (nach Schritt 2): Kann die betreute Person selbst zustimmen? <b>Ja:</b> Fürsorgemassnahmen brauchen ihre selbstbestimmte Einwilligung; sie wird informiert, entscheidet oder wird beteiligt. <b>Nein, zum Beispiel bei Demenz:</b> Das Autonomieprinzip gilt weiter als mutmassliche Zustimmung; der mutmassliche Wille muss ausfindig gemacht und berücksichtigt werden. Zusatz bei fehlender Sprache: genaue Beobachtung von Mimik und Gestik. Beleg: Careum HKB A S. 34, S. 33. Lücke L7.</p>"
          "<p><b>W2 («Wer sitzt mit am Tisch?») ist aufgelöst.</b> Careum S. 37 nennt vier Gruppen mit «Je nach Situation müssen folgende Personen und Instanzen einbezogen werden» und «usw.»: eine Liste, keine Alternativen; ein Kriterium fehlt (L8). Die Beteiligtenliste ist Teil von Schritt 5 (Blatt 5). Erhalten: MmB zusätzlich ethische Fallbesprechung im Team (HEP S. 89 bis 90; Ablauf nicht beschrieben, L9).</p>"
          "<p><b>Geprüft und verworfen:</b> «Welches Prinzip geht vor?» Careum nennt Vorrangsätze (S. 34, S. 35), HEP S. 101 sagt, keines sei übergeordnet; eine einheitliche Ausgangslogik gibt es nicht (Wi2).</p>", key="grau")
    p.box(9, Y_L + H_L1 + 5 + H_L2 + 5, 270, H_L3, "Planung gegen Lektionenzahl", "Offene Fragen an David",
          "<p>Sechs Schritte und eine Weiche in vier Lektionen; die Planungsübersicht räumt selbst ein, nicht alles passe. Welche Schritte nur gestreift werden, ist Davids Entscheid (nicht Teil dieses Plans).</p>", key="praev")


H_L1, H_L2, H_L3 = 67, 59, 28
Y_L = 29
specs.append(("grau", "Lektionen und Weichen", "Planungsset · Verteilung Kind und MmB, die Weiche W1, die aufgelöste W2", seite_lektionen))


# ---- Verbindungen
tabellen_gruppen(VCOLS, VERB, "grau", "Die Verbindungen",
                 "Planungsset · Ziel A → Ziel B mit Typ, Beleg und Übergabesatz · Careum = HKB A", cap=100)


# ---- Klammer, Rückbezüge, Umstellungen
def seite_klammer(p):
    p.box(9, Y_K, 133, H_K1, "Klammer · Schritt 6", "Klammer und Ablaufschritte",
          "<p>Schritt 6 (LZ 5) benutzt die Schritte 1 bis 5 und steht am Schluss als eigener Kasten in Violett. Block c (Schritt 3 und 4) geht nur über die Klammer in den Ablauf ein (Ablaufschritt 3, Vermutung).</p>"
          "<p>Zuordnung zu den Ablaufschritten (Vermutung, ausser wo Beleg genannt):</p>"
          "<ul><li>Ablaufschritt 1 (Problem wahrnehmen) von Schritt 5: <b>Beleg</b>, Careum S. 37</li>"
          "<li>Ablaufschritt 3 (Beteiligte, Interessen, Rechte, Pflichten) von Schritt 3 und 4: Vermutung</li>"
          "<li>Ablaufschritt 4 (Güterabwägung) von Schritt 2: <b>Beleg</b>, Aufgabe Careum S. 38; von Schritt 1: Vermutung</li>"
          "<li>Ablaufschritt 5 (gute Gründe) von Schritt 1: Vermutung</li></ul>"
          "<p>Der Leitfall wird in Schritt 6 zum zweiten Mal beantwortet, diesmal mit Fachbegriffen (Planungsübersicht «Auswerten»).</p>", key="f")
    p.box(148, Y_K, 131, H_K1, "Rückbezüge · kein Kettenpfeil", "Rückbezüge und Abzweig",
          "<p><b>R1</b> Schritt 2 sortiert die Werte aus Schritt 1 (LZ 1, «nach ethischen Prinzipien hin eruieren»). Lesart: Vermutung.</p>"
          "<p><b>R2</b> Schritt 3 ordnet die Würde, Schritt 4 die Unversehrtheit, die in Schritt 2 nur genannt wurden (Careum S. 34, S. 35, S. 36). Einzige belegte Anbindung von Block c.</p>"
          "<p><b>R3</b> Schritt 4 zurück zu Schritt 1 (Treue zu eigenen Prinzipien): Textstellen belegt, Verbindung Vermutung.</p>"
          "<p><b>R4</b> Schritt 6 zurück zu Schritt 1 («in meiner Berufsrolle begründen»): Textstellen belegt (S. 30, S. 37), Verbindung Vermutung.</p>"
          "<p><b>Abzweig: keiner.</b> Kein Lernziel beschreibt, was geschieht, wenn nicht gehandelt wird. «Vernachlässigung» (Careum S. 41) ist eine Verletzungsart, kein Folgenzweig.</p>", key="grau")
    p.box(9, Y_K + H_K1 + 5, 270, H_K2, "Umstellungen · Unterrichtsreihenfolge bleibt 1 bis 6", "Umstellungen gegenüber dem SLP",
          "<p><b>1.</b> Kind: LZ 2 (Würde, Integrität) von Position 2 auf Position 3, hinter LZ 3 (Prinzipien); MmB: keine Umstellung. Eine Kette für beide Fachrichtungen, Nummern vertauscht. Careum S. 34 und S. 35 nennen Integrität und Würde innerhalb der Prinzipien. "
          "<b>2.</b> LZ 1 wird geteilt (Schritt 1, Rückbezug in 2, Rückbezug in 6): Lesart, Vermutung. "
          "<b>3.</b> Integrität steht im Buch (S. 39 bis 41) hinter dem Dilemma (S. 37 bis 38), im Plan davor, wie SLP und Zusammenfassung. "
          "<b>4.</b> LZ 2 Kind / LZ 3 MmB in zwei Schritte geteilt (zwei Abschnitte, zwei Fundstellen, zwei Diagramme). "
          "<b>5.</b> LZ 5 bleibt an letzter Stelle, wird als Klammer gezeichnet. "
          "<b>6.</b> Die Kann-Teile sind keine Schritte («kein eigenes Lernziel» in der Planungsübersicht); graue Vertiefungsblätter am Ende. "
          "<b>7.</b> Kettenpfeile nur dort, wo Abhängigkeit belegt ist: 1 → 2 → 5 → 6. Schritt 3 und 4 als Paar daneben. Die Kette-Prüffrage «Kann B ohne das Ergebnis von A bearbeitet werden?» lautet für 2 → 3, 3 → 4 und 4 → 5 nach dem Material: ja.</p>", key="grau")


H_K1, H_K2 = 82, 47
Y_K = 28
specs.append(("grau", "Klammer, Rückbezüge, Umstellungen", "Planungsset · was die Kette zusammenhält und was gegenüber dem SLP umgestellt ist", seite_klammer))


# ---- K-Stufen
def seite_kstufen(p):
    p.box(9, Y_S, 134, H_S1, "K-Stufen-Prüfung", "Zur Lesart der K-Stufen",
          "<p>Gedruckt ist nur das Leistungsziel <b>a1.6.3 (K4)</b>, beide Fachrichtungen (SLP vG Kind S. 62, SLP vG MmB S. 64). Die fünf «Ich kann»-Ziele tragen keine K-Stufe; die Zusammenfassung schreibt «(a1.6.3 / K4)», eine Ableitung. Betriebsziel a1.6 (K3) ist kein BFS-Ziel. Die gedruckte Stufe gilt, nicht die geschätzte; darum wird keine K-Stufe je Lernziel behauptet.</p>"
          "<p>Die Standardprüfung (K4 in der Mitte, K1 nach K3, K3 ohne K2) lässt sich nicht an gedruckten Stufen fahren. Als Hilfe dient eine Lesart nach den Verben des Wortlauts (Rahmenvorgabe «Operatoren und Punkte BK-Prüfung»; eine Zuordnung zu K-Stufen macht diese Quelle ausdrücklich nicht):</p>"
          + tabelle_html(KCOLS, KSTUFEN, "grau", first_bold=False), key="grau")
    p.box(149, Y_S, 130, H_S1B, "K-Stufen-Prüfung", "Warnsignale und Umgang",
          "<p><b>1. K4 in der Mitte.</b> Formal gilt K4 für alle fünf Ziele; das ist ein Artefakt der Ableitung, kein Befund. Die Reihenfolge stützt sich auf Careum S. 30, S. 31, S. 37 und die Handlungslogik.</p>"
          "<p><b>2. Anspruchsvolles Verb vorn (LZ 1).</b> LZ 1 bleibt vorn (SLP, Einstieg über die eigenen Werte); sein volles Verlangen wird in Schritt 2 und 6 geschlossen. Auf Blatt 2 steht nur «erläutern». Rückmeldung laut Zusammenfassung formativ, ohne Note.</p>"
          "<p><b>3. Wissensverb nach Verständnisverb (LZ 4 nach LZ 2/3).</b> LZ 4 eröffnet ein neues Thema und baut auf Schritt 2 auf (Careum S. 31, S. 37). Keine Umstellung.</p>"
          "<p><b>4. Mehrere hohe Stufen ohne Grundlage.</b> Nicht gegeben: Schritt 2 liefert die belegte Grundlage für 5 und 6; Schritt 3 und 4 gehen über die Klammer ein (Vermutung).</p>", key="grau")


H_S1 = 100
Y_S = 28
H_S1B = 70
specs.append(("grau", "K-Stufen-Prüfung", "Planungsset · was die Reihenfolge stützt, wo die Standardprüfung nicht greift", seite_kstufen))


def seite_offen(p):
    p.box(9, Y_O, 270, H_S2, "Lernendenset", "Abweichungen des Lernendensets vom Plan",
          "<ul><li><b>Blattzahl.</b> Das Set hat zehn Blätter in einer Datei: Blatt 1 bis 6 für alle, Blatt 7 Vertiefung Kind, Blatt 8 bis 10 Vertiefung MmB (der Plan nannte «7 und 8» für MmB; Abschnitt 6 ist auf zwei Blätter geteilt, damit kein Kasten verengt wird). Kind druckt 1 bis 7, MmB 1 bis 6 und 8 bis 10.</li>"
          "<li><b>K-Stufe.</b> Der Kastenkopf trägt «Lernziel N» ohne K; a1.6.3 (K4) steht auf Blatt 1 (Vorschlag aus Offener Frage 1; Davids Entscheid steht aus).</li>"
          "<li><b>Ablauf auf Blatt 6.</b> Die sechs Ablaufschritte stehen als nummerierte Absätze statt als Diagramm (der Wortlaut der Fragen ist der Inhalt); das Diagramm ist die Skala 1 bis 5.</li>"
          "<li><b>Weiche W1 auf Blatt 1.</b> Als Balkenkachel in der Kettenzeile zwischen Schritt 2 und 5 gezeichnet.</li>"
          "<li><b>Wi2.</b> Die HEP-Aussage «keines ist übergeordnet» trägt auf Blatt 3 die Marke «MmB»; Kind-Lernende lesen sie nicht.</li></ul>", key="praev")
    p.box(9, Y_O + H_S2 + 5, 270, H_S3, "Offene Fragen", "Offene Fragen an David",
          "<ol><li><b>K-Stufe auf den Lernendenblättern.</b> Gedruckt ist nur a1.6.3 mit K4. Dein Entscheid vom 24.10.2026 verlangt, dass die Lernenden den Zielwortlaut mit seiner K-Stufe erfahren. Vorschlag: «Lernziel N» ohne K, K4 beim Leistungsziel a1.6.3 auf Blatt 1. Alternative: bei jedem Lernziel «(a1.6.3 / K4)».</li>"
          "<li><b>Vertiefungsblätter.</b> Als graue Blätter 7 bis 10 im Lernendenset (so gebaut) oder nur im Planungsset führen.</li>"
          "<li><b>Formentscheid.</b> Kette 1 → 2 → 5 → 6 mit Paar 3/4 ohne Pfeil (so gebaut), oder reine Fächer-Lesart, oder durchgezogene Pfeilfolge 1 bis 6 (dann drei Pfeile ohne Beleg).</li>"
          "<li><b>Planung gegen Lektionenzahl.</b> Welche Schritte nur gestreift werden.</li></ol>", key="praev")


H_S2, H_S3 = 50, 52
Y_O = 28
specs.append(("grau", "Abweichungen und offene Fragen", "Planungsset · was vom Plan abweicht, was David entscheidet", seite_offen))

# ---- Widersprueche, Luecken
tabellen_gruppen(WCOLS, WIDER, "e", "Widersprüche im Material",
                 "Planungsset · benannt, nicht geglättet · Wi1 bis Wi11")
tabellen_gruppen(LCOLS, LUECKEN, "e", "Lücken, «ergänzen»",
                 "Planungsset · alle bekannten und selbst gefundenen Lücken, keine aus Modellwissen gefüllt · L1 bis L14")


# ------------------------------------------------------------------ bauen
T = len(specs)
pages = []
for i, (key, title, sub, fn) in enumerate(specs, 1):
    p = Page(key, title, sub, i, T)
    fn(p)
    pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls208_planung.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
