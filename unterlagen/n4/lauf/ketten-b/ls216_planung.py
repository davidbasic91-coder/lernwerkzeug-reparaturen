# -*- coding: utf-8 -*-
"""LS 2.16 · Planungsset (Lehrperson). Eine Kette fuer Kind und MmB."""
from kette_layout import Page, document, PAL
import kette_grafik as I
import ls216_grafik as G   # registriert die Zusatzicons

T = 10
TH1, TH2, TH3, VH, W_N1, KH, WH1, WH2, LHH, U_H, O_H = 151.5, 166.5, 98, 147, 55, 87.5, 130, 91.5, 146, 119, 108
LK = 57.5
NH1, NH2 = 74, 74
pages = []

Page.BAND = ("<b>Rahmen um alles: Klarheit über Ziel und Aufgaben.</b> Viele Menschen arbeiten auf ein Ziel "
             "hin. Es muss klar sein, was das Ziel ist und wer welche Aufgaben hat; die vier Instrumente "
             "dieser Lernsituation machen das lesbar.")
Page.FOOT_L = "LS 2.16 · Aufbau und Konzepte einer Organisation verstehen · HK d4 (Kind und MmB gleich)"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:7.4pt; padding:.9mm 1.8mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:10.4pt; line-height:1.28; }
.wbar b { font-size:9.8pt; }
.tbl { font-size:8.6pt; table-layout:fixed; }
.tbl th { padding:1.3mm 1.6mm; font-size:inherit; }
.tbl td { padding:1.5mm 1.6mm; line-height:1.26; }
.tbl td.c { text-align:center; font-weight:700; font-size:10pt; }
.tbl .q { color:#444; }
.tbl i { color:#333; }
.u { font-weight:700; color:#8A5312; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:9.6pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:10.8pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.note p { margin:0 0 1.3mm 0; }
"""

LZ = {1: "Ich kann das Funktionieren sozialer Organisationen anhand der Grundbegriffe der Organisationslehre "
         "(Betriebskonzept, Leitbild, Organigramm und Stellenbeschrieb) erklären.",
      2: "Ich kann wesentliche Inhalte beschreiben, die im Betriebskonzept und Leitbild einer sozialen "
         "Organisation festgehalten sind.",
      3: "Ich kann den Sinn und Zweck von Stellenbeschreibungen erklären.",
      4: "Ich kann mithilfe des Organigramms den Aufbau der eigenen Betriebsorganisation erläutern."}
ABG = "K2 (abgeleitet)"

ICO = {"1": "frage", "2": "kompass", "3": "schichten", "W1": "weiche", "4": "organigramm", "5": "hand",
       "Z": "kalender", "K": "kreis"}

# ============================================================ Blatt 1: Karte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · fünf Schritte, eine Weiche, ein Zusatz, eine Klammer · Lernziele Kind und MmB", 1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kachel(x, y, w, h, nr, rechts, head, txt, key, dashed=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(ICO[nr], 5.0, ln, 1.9)
    st = "dashed" if dashed else "solid"
    lab = {"Z": "ZUSATZ", "K": "KLAMMER"}.get(nr, f"SCHRITT {nr}")
    inner = (f'<div class="kk"><span>{lab}</span><span>{rechts}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div style="font-size:9.6pt;font-weight:700;line-height:1.12;color:{dk};">{head}</div>'
             f'<div style="font-size:8.2pt;line-height:1.22;margin-top:.7mm;">{txt}</div></div></div>')
    p.el("kachel", x, y, w, h, inner, key,
         f"border-style:{st};" + (f"background:{bg};" if dashed else ""))


TH = 32
p.el("rowlab", 9, 26, 270, 5, "Block A und B · Wofür und wie · LZ Kind/MmB und Stufe")
X = [9, 53, 97]
kachel(9, 31, 38, TH, "1", "LZ 1/1 · K2", "Warum gibt es den Betrieb?", "Existenzgrund, Primary Task, Struktur; MmB zusätzlich HEP S. 658-659", "a")
kachel(53, 31, 38, TH, "2", "LZ 2/2 · K2", "Leitbild", "fünf Punkte, nach aussen und innen; Beispiel GFZ (Lücke MmB)", "a")
kachel(97, 31, 38, TH, "3", "LZ 2/2 · K2", "Betriebskonzept", "orientiert sich am Leitbild; dreizehn Themen (Tab. 9)", "b")
for x in (9, 53):
    p.line([(x + 38.4, 31 + TH / 2), (x + 43.6, 31 + TH / 2)])
p.line([(135.4, 31 + TH / 2), (141.6, 31 + TH / 2)])
p.el("wbar", 143, 31, 137, TH,
     "<b style='font-size:10.8pt'>Weiche 1 · nach Schritt 3, vor Schritt 4</b><br>Hat der Betrieb ein Organigramm? Ja: mitbringen. "
     "Nein: selbst aufzeichnen. MmB ohne Fund: HEP-Organigramm S. 717 (deutsch). Kind: Kita-Organigramm "
     "liegt nicht vor (<span class='u'>ergänzen</span>).")

p.el("rowlab", 9, 69, 270, 5, "Block C · Wer und was · Zusatz und Klammer")
kachel(9, 74, 38, TH, "4", "LZ 4/4 · keine K", "Organigramm", "Linienorganisation; Spitze, Zwischenstufe, Basis; MmB HEP S. 717 (deutsch)", "c")
kachel(53, 74, 38, TH, "5", "LZ 3/3 · K2", "Stellenbeschrieb", "vier Zwecke; Muster fehlt (<span class='u'>ergänzen</span>); MmB HEP S. 661", "c")
kachel(97, 74, 38, TH, "Z", "kein Lernziel", "Aufbau und Ablauf", "Funktionendiagramm, Ablaufdiagramm; MmB HEP S. 659-663", "grau", dashed=True)
kachel(153, 74, 38, TH, "K", "LZ 1/1 · K2", "Alles zusammen", "zweite Runde der Leitfrage; vier Fragen, vier Instrumente", "f")
p.line([(47.4, 74 + TH / 2), (51.6, 74 + TH / 2)])
p.line([(91.4, 74 + TH / 2), (95.6, 74 + TH / 2)])
p.el("tag", 199, 74, 80, TH,
     "<b>Rückbezüge:</b> Schritt 4 und 5 → Schritt 3 (Tab. 9, Careum HKB D, S. 57). Z → Schritt 4 und 5 "
     "(Aufbauorganisation, Web-PDF Funktionendiagramm, S. 4). K benutzt 2 bis 5. Farben: blau Wofür, "
     "petrol Wie, grün Wer und was, grau Zusatz, violett Klammer.", extra="font-size:9pt;")

p.el("note", 9, 111, 134, NH1,
     '<div class="nh">Form und Umstellungen</div>'
     "<p><b>Form: Kette</b> mit einer Klammer, einer Weiche und einem Zusatz ohne Lernziel. Belegt ist nur "
     "die Abhängigkeit Leitbild → Betriebskonzept (Careum HKB D, S. 56; Auftrag D4-38, S. 58). "
     "<b>Zur Sichtung, knapp:</b> Zwischen Organigramm und Stellenbeschrieb belegt das Material keine "
     "Abhängigkeit. Pfeil 3 → 4 nur teilbelegt (Tab. 9, S. 57), Pfeil 4 → 5 Vermutung. Alternative: "
     "Fächer mit der Nabe «Struktur einer Organisation» (S. 55). Entscheid bei David.</p>"
     "<p><b>1.</b> Lernziel 4 (Organigramm) vor Lernziel 3 (Stellenbeschrieb): Lehrmittel S. 58-59 vor S. 60, "
     "Tab. 9 Struktur vor Mitarbeitende.<br><b>2.</b> Lernziel 2 in zwei Schritte geteilt (Leitbild, "
     "Betriebskonzept), damit der belegte Pfeil sichtbar wird.<br><b>3.</b> Lernziel 1 zweimal: Schritt 1 und "
     "Klammer K.<br><b>4.</b> Abschnitt 6 als Zusatz Z zwischen Schritt 5 und K.</p>", "grau", extra="font-size:10.6pt;")
p.el("note", 149, 111, 130, NH2,
     '<div class="nh">Blattaufteilung der Lernendenblätter (6 Blätter)</div>'
     "<p>Der Plan sah 5 Blätter vor. Weiche, Schritt 4 und Schritt 5 auf einem Blatt hätten nur mit engen "
     "Kästen Platz gehabt (nicht ausprobiert); nach der Regel «mehr Blätter statt engere Kästen» jetzt 6 "
     "Blätter: Blatt 4 Weiche und Schritt 4, Blatt 5 Schritt 5 und Zusatz, Blatt 6 die Klammer allein.</p>"
     "<p><b>Lektionen:</b> Kind 8, MmB 8 (LS-Notiz; Planungsübersicht: zwei Blöcke zu vier Lektionen, "
     "Vorschlag, nicht verbindlich). Block 1: Schritte 1 bis 3. Block 2: Schritte 4 und 5. Schluss: Zusatz Z "
     "und zweite Runde (K).</p>"
     "<p><b>K-Stufen:</b> gedruckt ist bei den vier Zielen keine; K2 nur abgeleitet über das BFS-Leistungsziel "
     "d4.2.1. Lernziel 4 ohne Stufe. K6 nirgends.</p>"
     "<p><b>Leistungsziele:</b> BFS d4.2.1 (K2). Betrieblich (nicht BFS) d4.2 (K3), im Material keinem Ziel "
     "belegt zugeordnet (Vermutung, nicht belegt).</p>", "grau", extra="font-size:11.2pt;")
pages.append(p)

# ============================================================ Tabellen
TCOL = [("Schritt", 25), ("Lernziel Kind (Nr., Wortlaut)", 41), ("Lernziel MmB", 18), ("K-Stufe", 19),
        ("Modell, Konzept", 59), ("Beleg (Quelle, Seite)", 48), ("Übergabe", 53)]


def tabelle(rows):
    out = ['<table class="tbl"><tr>' + "".join(f'<th style="width:{w}mm;">{t}</th>' for t, w in TCOL) + "</tr>"]
    for nr, kurz, key, kind, mmb, ks, modell, beleg, ueb in rows:
        ln = PAL[key][0]
        icn = I.ico(ICO[nr], 4.4, ln if key != "grau" else "#555", 1.9)
        out.append(
            f'<tr><td>{icn}<div class="c" style="text-align:left;color:{ln};padding-top:.6mm;">{nr}</div>'
            f'<div style="font-weight:700;">{kurz}</div></td>'
            f'<td>{kind}</td><td>{mmb}</td><td class="c" style="font-size:8.6pt;">{ks}</td>'
            f'<td>{modell}</td><td class="q">{beleg}</td><td>{ueb}</td></tr>')
    out.append("</table>")
    return "".join(out)


def lz(n):
    return f"<b>{n}</b> · {LZ[n]}"


ROWS = {
 "1": ("1", "Wofür gibt es uns?", "a", lz(1), "<b>1</b>, wortgleich", ABG,
       "<i>Leitfrage: Warum gibt es Ihren Betrieb überhaupt, und wer hat ihm seine Aufgabe übertragen?</i> "
       "Soziale Organisation als Leistungserbringer; Umwelt, Existenzgrund, Primary Task, Identität, "
       "Aufgabenverständnis; jede Organisation braucht Strukturen, deren Instrumente sind Leitbild, "
       "Betriebskonzept, Organigramm, Stellenbeschrieb. <b>MmB zusätzlich:</b> warum Arbeit strukturiert werden "
       "muss (Mitverantwortung für andere, meist für eine Gruppe).",
       "Careum HKB D, S. 54, S. 55 (Auftrag D4-36); Careum Web-PDF Betreuungsangebote, S. 4. MmB: HEP Band 1, "
       "S. 658-659 (<span class='u'>ungeprüft</span>, Scan, nicht am Seitenbild). Pfeil zu Schritt 2: Kette, "
       "belegt (S. 55: Leitbild als geschriebener Ausdruck der Primary Task).",
       "<b>Sie nehmen mit:</b> die eigene Antwort in einem Satz auf «Wofür gibt es meinen Betrieb?» und die "
       "vier Instrumente. <b>Weiter:</b> Aus «Wofür gibt es meinen Betrieb?» wird «Wofür steht mein Betrieb?», "
       "schriftlich im Leitbild."),
 "2": ("2", "Wofür stehen wir? (Leitbild)", "a", lz(2), "<b>2</b>, wortgleich", ABG,
       "<i>Leitfrage: Wofür steht Ihr Betrieb, und wo ist das festgehalten?</i> Leitbild: schriftlich "
       "festgehaltene Ziele, Ideale, Sinn und Zweck; fünf Punkte (Auftrag/Primary Task, Ziele, gewünschte "
       "Wahrnehmung, Verhältnis zu Angestellten, Kunden, Lieferanten, Partnern, Werte); Wirkung nach aussen "
       "und nach innen; Kompass. Kind: Beispiel Stiftung GFZ (Kinderbereich). <b>MmB:</b> dasselbe Beispiel, "
       "Beispiel MmB <span class='u'>ergänzen</span> (Lücke 3). Die Zuordnung der GFZ-Leitsätze zu den fünf "
       "Punkten steht so nicht im Lehrmittel.",
       "Careum HKB D, S. 55 (fünf Punkte), S. 56 (Tab. 8, Beispiel GFZ; Auftrag D4-37). Pfeil zu Schritt 3: "
       "Kette, belegt (S. 56 «orientiert sich am Leitbild»; Auftrag D4-38, S. 58).",
       "<b>Sie nehmen mit:</b> die Antwort auf «Wofür steht mein Betrieb?», belegt mit den Punkten im eigenen "
       "Leitbild, und die offene Frage, wie der Betrieb das erreichen will. <b>Weiter:</b> Das Leitbild sagt, "
       "wohin; das Betriebskonzept sagt, womit und wie."),
 "3": ("3", "Wie wollen wir das erreichen? (Betriebskonzept)", "b", lz(2), "<b>2</b>, wortgleich", ABG,
       "<i>Leitfrage: Wie will Ihr Betrieb das erreichen?</i> Betriebskonzept: orientiert sich am Leitbild, "
       "beschreibt Strukturen und Prozesse; Themenliste mit dreizehn Themen (Tab. 9), ausdrücklich nicht "
       "vollständig; regelmässig überprüfen. Zwei Zeilen führen weiter: «Organisationsstruktur» und «Funktionen "
       "und Stellenbeschreibungen». <b>MmB zusätzlich:</b> arbeitsorganisatorische Regelungen gehören ins "
       "betriebsspezifische Qualitätshandbuch (Widerspruch 4).",
       "Careum HKB D, S. 56 (Definition), S. 57 (Tab. 9, dort nach Curaviva 2012; Original nicht im Ordner), "
       "S. 58 (Auftrag D4-38). MmB: HEP Band 1, S. 658 (<span class='u'>ungeprüft</span>). Pfeil zu Schritt 4: "
       "Kette, <b>Vermutung</b>; belegt ist nur die Zugehörigkeit (Tab. 9, S. 57). Dass «Organisationsstruktur» "
       "das Organigramm meint, ist Deutung der Zusammenfassung.",
       "<b>Sie nehmen mit:</b> die Liste der Themen aus dem eigenen Betriebskonzept, die zwei Stellen für "
       "Aufbau und Stellen, und: Das Leitbild sagt, wohin, das Betriebskonzept, womit und wie. <b>Weiter:</b> "
       "Im Betriebskonzept steht, dass es eine Struktur gibt; das Organigramm zeigt sie."),
 "W1": ("W1", "Hat Ihr Betrieb ein Organigramm?", "grau", "aus Schritt 3, vor Schritt 4", "", "keine",
        "Weiche: Organigramm vorhanden oder selbst aufzeichnen. <b>Ja:</b> mitbringen. <b>Nein, nicht "
        "aufgezeichnet:</b> «Ihr Organigramm» selbst aufzeichnen. <b>MmB ohne Fund:</b> mit dem HEP-Organigramm "
        "arbeiten (deutsch, kein Schweizer Beispiel). <b>Kind:</b> kein Kita-Organigramm, das Lehrmittel zeigt "
        "ein Alterszentrum (Lücke 2).",
        "Careum HKB D, S. 59 (Auftrag D4-39, am Seitenbild gesehen). MmB-Zweig: Zusammenfassung, "
        "Lehrpersonen-Ebene; HEP Band 1, S. 717 (<span class='u'>ungeprüft</span>).",
        "<b>Sie nehmen mit:</b> Sie wissen, mit welchem Organigramm Sie arbeiten, dem Ihres Betriebs oder "
        "einem selbst gezeichneten."),
 "4": ("4", "Wer ist wem unterstellt? (Organigramm)", "c", lz(4), "<b>4</b>, wortgleich",
       "keine K-Stufe gedruckt, keine erfunden",
       "<i>Leitfrage: Wer ist in Ihrem Betrieb wem unterstellt, und von wem kommt ein Auftrag bei Ihnen an?</i> "
       "Organigramm: zeigt den Aufbau (wer wem unterstellt, wer gleichgestellt, welche Aufgaben, Dienst- und "
       "Informationswege); Linienorganisation; Spitze, Zwischenstufe, Basis (Schema nach der Beschreibung, kein "
       "Betriebsplan); Grenze: zu viele Details. <b>MmB zusätzlich:</b> Träger, Einrichtungsleitung, "
       "Teamleitungen, Gruppen; flache und steile Hierarchie (HEP, deutsch). Teams ohne Leitung: Blatt nennt nur "
       "«Es gibt auch Teams ohne Leitung (HEP, deutsch)» (Widerspruch 3).",
       "Careum HKB D, S. 58, S. 59 (Abb. 2, Auftrag D4-39; am Seitenbild gesehen). MmB: HEP Band 1, S. 717 "
       "(<span class='u'>ungeprüft</span>); S. 661 für Teams ohne Leitung. Pfeil zu Schritt 5: Kette, "
       "<b>Vermutung</b>; belegt nur die Reihenfolge im Lehrmittel (S. 58 vor S. 60) und in Tab. 9.",
       "<b>Sie nehmen mit:</b> das Organigramm Ihres Betriebs (gefunden oder gezeichnet) und die Antwort, wer "
       "Aufträge gibt und woher deren Auftrag kommt; die eigene Stelle ist darin ein Kästchen. <b>Weiter:</b> "
       "Sie haben Ihre Stelle im Gefüge gefunden; jetzt lesen Sie, was zu ihr gehört."),
 "5": ("5", "Was gehört zu meiner Stelle? (Stellenbeschrieb)", "c", lz(3), "<b>3</b>, wortgleich", ABG,
       "<i>Leitfrage: Was gehört zu Ihrer Stelle, und wozu steht das schriftlich da?</i> Stellenbeschreibung "
       "(Stellenbeschrieb, Funktionsbeschreibung): Ziele, Aufgaben, Kompetenzen, Verantwortung, Anforderungen "
       "in einem Dokument; vier Zwecke: bündeln, gliedern, lückenlos erfassen, verbindlich machen; jede Person "
       "erhält sie spätestens bei der Vertragsunterzeichnung. <b>MmB zusätzlich (HEP ergänzt):</b> Weisungsverhältnis, "
       "Vertretung, Zusammenarbeit; Negativbeispiel Gruppenleitung ohne schriftliche Stellenbeschreibung (kann zu "
       "einem Urteil über die eigene Leitung werden). Muster fehlt: <span class='u'>ergänzen</span> (Lücke 1).",
       "Careum HKB D, S. 60, S. 57. MmB: HEP Band 1, S. 661 (<span class='u'>ungeprüft</span>, deutsch). "
       "Rückbezug auf Schritt 3: Tab. 9, S. 57. Pfeil zu Z: Kette, belegt (Web-PDF Funktionendiagramm, S. 1: "
       "Ergänzung zur Stellenbeschreibung).",
       "<b>Sie nehmen mit:</b> die Antwort auf «Wozu hat jede Person einen Stellenbeschrieb?» (Klarheit über "
       "Aufgaben und Zuständigkeit) und die Frage, ob der eigene vorliegt. <b>Weiter:</b> Was einer Stelle "
       "gehört, wird in der Zusammenarbeit zur Matrix und zum Ablauf."),
 "Z": ("Z", "Wer macht was, und in welcher Reihenfolge? (Zusatz)", "grau", "kein Lernziel (Zusatz)",
       "kein Lernziel (Zusatz); HEP-Bausteine siehe Widerspruch 11", "kein Ziel",
       "<i>Leitfrage: Wer macht was, und in welcher Reihenfolge läuft es ab?</i> Aufbauorganisation "
       "(Organigramm, Stellenbeschreibung, Funktionendiagramm: Stellen und Aufgaben) gegenüber Ablauforganisation "
       "(Ablaufdiagramm: Personal und Sachmittel in Raum und Zeit); Funktionendiagramm als Matrix; Kernprozess. "
       "<b>MmB zusätzlich:</b> Gruppen mit und ohne Leitung, Arbeitsteilung, Gremium, Arbeitsgruppe, "
       "Projektgruppe, Intranet.",
       "Careum Web-PDF Funktionendiagramm, S. 1-7 (Unterscheidung S. 4; Kürzel S. 2, S. 3). MmB: HEP Band 1, "
       "S. 659-663 (<span class='u'>ungeprüft</span>, deutsch; laut Lernziel-Tabelle der Zusammenfassung zu "
       "Lernziel 1 MmB gerechnet, Widerspruch 11). Rückbezug auf 4 und 5: S. 4.",
       "<b>Sie nehmen mit:</b> Aufbau sagt, wer wo steht, Ablauf sagt, wie gearbeitet wird; die vier "
       "Instrumente gehören der Aufbauseite. <b>Weiter:</b> Die zwei Instrumente von vorhin gehören zur "
       "Aufbauseite; der Ablauf ist die andere Seite."),
 "K": ("K", "Alles zusammen (Klammer)", "f", lz(1) + " <i>Zweite Runde.</i>", "<b>1</b>, wortgleich", ABG + ", keine höhere Stufe",
       "<i>Leitfrage: Wo findet die neue Mitarbeiterin Antworten auf ihre vier Fragen?</i> Vier Fragen und "
       "vier Instrumente: Leitbild, Betriebskonzept, Organigramm, Stellenbeschrieb; das Betriebskonzept richtet "
       "sich am Leitbild aus; Organigramm und Stellenbeschrieb haben darin ihren Platz. Zwei Antwortrunden, am "
       "Anfang in eigenen Worten, am Schluss mit Fachbegriffen; Vergleich neu gegen geblieben.",
       "Instrumente und ihre Aufgaben: Careum HKB D, S. 55, S. 56, S. 57. Fall der neuen Mitarbeiterin und "
       "die zwei Runden: Planungsübersicht (<b>Vorschlag</b>, kein Lehrmittelbeleg). Zuordnung Frage zu "
       "Instrument: Zusammenfassung S. 55 und Planungsübersicht.",
       "<b>Sie nehmen mit:</b> zwei Antworten auf dieselbe Frage und den Vergleich, was neu ist und was "
       "geblieben ist. <b>Weiter:</b> Die vier Fragen haben vier Antworten, und die Instrumente hängen "
       "zusammen."),
}

def vtab(rows, cols, fs=9.6):
    out = [f'<table class="tbl" style="font-size:{fs}pt;"><tr>' + "".join(f'<th style="width:{w}mm;">{t}</th>' for t, w in cols) + "</tr>"]
    for r in rows:
        out.append("<tr>" + "".join(f"<td>{('<b>'+c+'</b>') if i == 0 else c}</td>" for i, c in enumerate(r)) + "</tr>")
    out.append("</table>")
    return "".join(out)



# Tabellenblaetter
def tabellenblatt(num, title, sub, keys, prev, nxt, nxt_key, prev_key="grau", h=None, extra_note=None):
    pg = Page("grau", title, sub, num, T)
    pg.strips(prev=f"&#8592; von Blatt {prev}", prev_key=prev_key, nxt=nxt, nxt_key=nxt_key)
    return pg


p = tabellenblatt(2, "Schritt für Schritt, Teil 1", "Planungsübersicht · Schritte 1 bis 3 · Wofür und wie",
                  ["1", "2", "3"], 1, "weiter auf Blatt 3 &#8594;", "c", prev_key="grau")
p.raw(17, 28, 263, TH1, tabelle([ROWS[k] for k in ("1", "2", "3")]))
pages.append(p)

p = tabellenblatt(3, "Schritt für Schritt, Teil 2", "Planungsübersicht · Weiche 1, Schritte 4 und 5 · Wer und was",
                  ["W1", "4", "5"], 2, "weiter auf Blatt 4 &#8594;", "grau")
p.raw(17, 28, 263, TH2, tabelle([ROWS[k] for k in ("W1", "4", "5")]))
pages.append(p)

p = tabellenblatt(4, "Schritt für Schritt, Teil 3", "Planungsübersicht · Zusatz und Klammer",
                  ["Z", "K"], 3, "weiter auf Blatt 5 &#8594;", "grau")
p.raw(17, 28, 263, TH3, tabelle([ROWS[k] for k in ("Z", "K")]))
LROWS = [
 ("Block 1 · 4 Lektionen", "Schritte 1 bis 3 (Abschnitte 1 bis 3)",
  "Abschnitt 1: Verarbeitung mit Kartenreihenfolge zu zweit. Die Gesetze in der Tabelle der Zusammenfassung sind Schweizer Recht (Stand 2017/2018, Web-PDF 2021). Abschnitt 2: Die Zuordnung der rechten Spalte zu den fünf Punkten steht so nicht im Lehrmittel.",
  "Abschnitt 1: Verarbeitung mit Strukturlegetechnik. Den Absatz zur Arbeitsorganisation als Begründung von HEP Band 1 wiedergeben, nicht als Schweizer Regel."),
 ("Block 2 · 4 Lektionen", "Schritte 4 und 5 (Abschnitte 4 und 5)",
  "Abschnitt 4: Schema am Boden. Die Grafik Spitze, Zwischenstufe, Basis bildet die Beschreibung des Lehrmittels ab, nicht eine bestimmte Organisation.",
  "Abschnitt 4: Tafelabfolge; HEP Band 1 ist ein deutsches Lehrmittel, die bundeslandspezifischen Vorgaben sind deutsches Recht. Abschnitt 5: Das Negativbeispiel kann zu einem Urteil über die eigene Leitung werden."),
 ("Schluss", "Zusatz Z und Klammer K (Abschnitt 6, zweite Runde der Leitfrage)",
  "Kein eigenes Lernziel für Abschnitt 6. Die Kürzel V und M verwirren leicht (Beispiel Stiftung gegen Beispiel Wohngruppe).",
  "Kein eigenes Lernziel für Abschnitt 6. Die Stelle zu Betriebsrat, Personalrat und Mitarbeitervertretung bildet deutsches Recht ab; sie steht nicht auf den Blättern."),
]
LKCOL = [("Lektionen Kind 8 · MmB 8", 40), ("Schritte", 42), ("Kind", 92), ("MmB", 89)]
p.raw(17, 28 + TH3 + 3, 263, LK, vtab(LROWS, LKCOL, 8.3))
p.el("tag", 17, 28 + TH3 + 3 + LK + 1.5, 263, 6.5,
     "Aufteilung und Hinweise sind Vorschläge der Planungsübersicht (Stand 19.10.2026), nicht verbindlich, kein Lehrmittelbeleg.")
pages.append(p)

# ============================================================ Blatt 5: Verbindungen
VCOL = [("Von → nach", 44), ("Typ", 20), ("Beleg und Status", 130), ("Übergabesatz", 69)]
VERB = [
 ("Schritt 1 → Schritt 2", "Kette", "Careum HKB D, S. 55: Das Leitbild ist der geschriebene Ausdruck dessen, wie eine Organisation ihre Primary Task versteht; die Primary Task ist der erste der fünf Punkte. <b>Belegt.</b>",
  "Aus «Wofür gibt es meinen Betrieb?» wird «Wofür steht mein Betrieb?», schriftlich im Leitbild."),
 ("Schritt 2 → Schritt 3", "Kette", "Careum HKB D, S. 56 («orientiert sich am Leitbild»); S. 58, Auftrag D4-38. <b>Belegt.</b>",
  "Das Leitbild sagt, wohin; das Betriebskonzept sagt, womit und wie."),
 ("Schritt 3 → Schritt 4", "Kette", "Careum HKB D, S. 57, Tab. 9, Zeile «betriebliche Strukturen: Organisationsstruktur». Dass das Organigramm gemeint ist, ist Deutung der Zusammenfassung. Abhängigkeit: <b>Vermutung</b>; belegt ist nur die Zugehörigkeit.",
  "Im Betriebskonzept steht, dass es eine Struktur gibt; das Organigramm zeigt sie."),
 ("Schritt 4 → Schritt 5", "Kette", "<b>Vermutung.</b> Belegt ist nur die Reihenfolge im Lehrmittel (S. 58 vor S. 60) und in Tab. 9 (S. 57). Handlungslogik: erst das Gefüge, dann die Stelle. MmB: HEP Band 1, S. 661 nennt im Stellenbeschrieb auch das Weisungsverhältnis; dass das eine aus dem anderen folgt, steht nicht da.",
  "Sie haben Ihre Stelle im Gefüge gefunden; jetzt lesen Sie, was zu ihr gehört."),
 ("Schritt 4 → Schritt 3", "Rückbezug", "Careum HKB D, S. 57, Tab. 9: «Organisationsstruktur» steht in der Themenliste (Deutung der Zusammenfassung).",
  "Das Organigramm ist eine Zeile der Themenliste aus Schritt 3."),
 ("Schritt 5 → Schritt 3", "Rückbezug", "Careum HKB D, S. 57, Tab. 9: «Mitarbeitende: Funktionen und Stellenbeschreibungen»; «Organisation: lückenlose und überschneidungsfreie Aufgabenteilung».",
  "Auch Stellenbeschriebe sind Teil dessen, was das Betriebskonzept regelt."),
 ("W1 (vor Schritt 4)", "Weiche", "Careum HKB D, S. 59, Auftrag D4-39. MmB-Zweig: Zusammenfassung, Lehrpersonen-Ebene, HEP Band 1, S. 717 (<span class='u'>ungeprüft</span>).",
  "Sie arbeiten mit dem Organigramm Ihres Betriebs oder mit Ihrem eigenen Entwurf."),
 ("Schritt 5 → Z", "Kette", "Careum Web-PDF Funktionendiagramm, S. 1: Das Funktionendiagramm ist eine Ergänzung zur Stellenbeschreibung. <b>Belegt.</b>",
  "Was einer Stelle gehört, wird in der Zusammenarbeit zur Matrix und zum Ablauf."),
 ("Z → Schritt 4 und 5", "Rückbezug", "Careum Web-PDF Funktionendiagramm, S. 4: Organigramm, Stellenbeschreibung und Funktionendiagramm gehören zur Aufbauorganisation.",
  "Die zwei Instrumente von vorhin gehören zur Aufbauseite; der Ablauf ist die andere Seite."),
 ("Schritte 2 bis 5 → K", "Klammer", "Careum HKB D, S. 55 (Struktur zeigt, mit welchen Instrumenten eine Organisation ihre Ziele erreichen will). Zuordnung Frage zu Instrument: Zusammenfassung S. 55 und Planungsübersicht (Vorschlag).",
  "Die vier Fragen der neuen Mitarbeiterin haben vier Antworten, und die Instrumente hängen zusammen."),
]


p = Page("grau", "Verbindungen", "Planungsübersicht · Pfeile, Rückbezüge, Klammer · mit Beleg und Status", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="grau", nxt="weiter auf Blatt 6 &#8594;", nxt_key="grau")
p.raw(17, 28, 263, VH, vtab(VERB, VCOL))
pages.append(p)

# ============================================================ Blatt 6: Weichen, Abzweige, K-Stufen
p = Page("grau", "Weichen, Abzweige, K-Stufen-Prüfung",
         "Planungsübersicht · eine Weiche · keine Abzweige · eine Klammer", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="grau", nxt="weiter auf Blatt 7 &#8594;", nxt_key="grau")
p.el("note", 17, 28, 263, W_N1,
     '<div class="nh">Weichen, Rückbezüge, Abzweige, Klammer</div>'
     "<p><b>W1 nach Schritt 3, vor Schritt 4: Hat Ihr Betrieb ein Organigramm?</b> Ja: mitbringen und damit "
     "arbeiten (Careum HKB D, S. 59, Auftrag D4-39). Nein, nicht aufgezeichnet: «Ihr Organigramm» selbst "
     "aufzeichnen. MmB ohne Fund: HEP-Organigramm S. 717, ein deutsches Lehrmittel (<span class='u'>ungeprüft</span>). "
     "Kind: Kita-Organigramm liegt nicht vor (Lücke 2). Das Schema Spitze, Zwischenstufe, Basis ist eine Darstellung der "
     "Beschreibung des Lehrmittels, nicht der Plan eines Betriebs. <b>Eine zweite Weiche</b> in Schritt 5 «Liegt Ihr "
     "Stellenbeschrieb vor?» wurde geprüft und verworfen: Das Lehrmittel sagt nur, dass ihn jede Person spätestens bei "
     "der Vertragsunterzeichnung erhält (S. 60); ein Ausgang «nein» mit eigener Konsequenz ist ausser dem "
     "HEP-Negativbeispiel (S. 661) nicht belegt.</p>"
     "<p><b>Rückbezüge:</b> Schritt 4 und 5 ordnen sich in die Themenliste von Schritt 3 ein (Tab. 9, S. 57); Z ordnet 4 "
     "und 5 der Aufbauorganisation zu (Web-PDF, S. 4). Auf den Blättern als Klartextverweis. <b>Abzweige: keine.</b> "
     "Das Material beschreibt kein Nichthandeln, das an mehreren Stellen eintreten kann; das HEP-Negativbeispiel "
     "(S. 661) bleibt Beleg in Schritt 5. <b>Klammer:</b> K benutzt Schritt 2 bis 5, trägt K2 wie die Schritte, keine "
     "höhere Stufe. Das «Betriebskonzept als Klammer» der Zusammenfassung (S. 57) ist ein inhaltliches Bild; auf den "
     "Blättern heisst es «Rahmen von Organigramm und Stellenbeschrieb».</p>", "grau")

KCOL = [("Warnsignal", 50), ("Befund", 108), ("Umgang", 105)]
KROWS = [
 ("K4 in der Mitte", "Kein K4 im Material. Nicht anwendbar.", "keiner"),
 ("K1 nach K3", "Weder K1 noch K3 vorhanden. Nicht anwendbar.", "keiner"),
 ("K3 ohne K2-Grundlage", "Lernziel 4 (Schritt 4) trägt keine Stufe; es verlangt, das Organigramm des eigenen Betriebs zu erläutern, und kann mehr verlangen als Erklären. Es steht nach den K2-Schritten 1 bis 3. K3 wird nicht angenommen, weil keine gedruckt ist.", "Schritt 4 bleibt nach 1 bis 3. Lernendenblatt: «keine Stufe gedruckt». Planungsset: ohne K-Stufe, Anwendung am eigenen Betrieb, Stufe nicht festgelegt. Rückfrage an David."),
 ("Alle gleiche Stufe, kein K1-Einstieg", "Schritt 1 beginnt mit mehreren neuen Fachbegriffen (Existenzgrund, Primary Task, Identität, Aufgabenverständnis) bei K2 ohne beschreibendes K1-Ziel davor.", "Der Einstieg der Planungsübersicht ist ohne Fachbegriffe (Fall der neuen Mitarbeiterin). Auf Blatt 2 stehen die Begriffe als nummerierte Zeilen mit je einem Satz."),
 ("Klammer ohne höhere Stufe", "Klammer K trägt K2 wie die Schritte; die Reihenfolge steigert die Anforderung nicht.", "K als Verbindung der Instrumente dargestellt, nicht als höhere Stufe. Keine K3 oder K4 zugeschrieben."),
 ("Ziel ohne Stufe zwischen K2-Zielen", "Schritt 4 ohne Stufe zwischen Schritt 3 (K2) und Schritt 5 (K2).", "Reihenfolge durch Handlungslogik und Lehrmittel begründet, nicht durch die Stufe; kein Umstellungsbedarf."),
]
p.raw(17, 28 + (W_N1) + 4, 263, KH,
      '<div style="font-size:10pt;font-weight:700;margin-bottom:1mm;">K-Stufen-Prüfung (Reihenfolge: 1 K2 · 2 K2 · 3 K2 · 4 ohne · 5 K2 · Z kein Ziel · K K2; abgeleitet aus d4.2.1, K6 nirgends)</div>'
      + vtab(KROWS, KCOL, 9.4))
pages.append(p)

# ============================================================ Blatt 7: Widersprueche
WCOL = [("Nr", 8), ("Widerspruch, was das Material sagt", 168), ("Umgang auf den Blättern", 87)]
WID = [
 ("1", "<b>Stellenbeschrieb, Stellenbeschreibung, Funktionsbeschreibung.</b> Schullehrplan: Stellenbeschrieb; Lehrmittel: beides; «Funktionsbeschreibung» sagen Organisationen, die die Abläufe gewichten (Careum HKB D, S. 60). Gemeint ist dasselbe Dokument.", "Leitbegriff «Stellenbeschrieb» wie im Schullehrplan, Blatt 5 mit «Auch gesagt: Stellenbeschreibung»."),
 ("2", "<b>Definition der Stellenbeschreibung, Careum gegen HEP.</b> Careum S. 60: Ziele, Aufgaben, Kompetenzen, Verantwortung, Anforderungen. HEP Band 1, S. 661: vom mittleren oder oberen Management erstellt; Bezeichnung, Ziele, Anforderungen, Aufgaben, Weisungsverhältnis, Vertretung, Zusammenarbeit. Die Zusammenfassung nennt die HEP-Definition «enger» und zählt zugleich zusätzliche Punkte auf; ohne Seitenbild nicht aufzulösen (HEP S. 661 nicht geprüft).", "Careum-Definition als Basis; MmB-Zeile «HEP ergänzt (deutsches Lehrmittel)»."),
 ("3", "<b>Linienorganisation gegen Selbstverwaltung (nur MmB).</b> Careum S. 58: Linieninstanzen erhalten Aufträge von oben und geben sie weiter. HEP S. 661: Ein Team kann alle Entscheidungen selbst treffen, ohne leitende Person, jede Stimme zählt gleich. Beide einzeln belegt; ob die Lehrmittel das als Gegensatz meinen, sagen sie nicht (Vermutung). Wie ein Organigramm ein Team ohne leitende Person darstellt, steht nirgends.", "Blatt 4 MmB nur: «Es gibt auch Teams ohne Leitung (HEP, deutsch)». Kind: nicht erwähnt."),
 ("4", "<b>Betriebskonzept gegen Qualitätshandbuch.</b> Careum S. 56: Strukturen und Prozesse stehen im Betriebskonzept. HEP S. 658: arbeitsorganisatorische Regelungen sollen im betriebsspezifischen Qualitätshandbuch verankert sein. Keine Quelle klärt das Verhältnis.", "Blatt 3, MmB-Kasten mit beiden Seitenzahlen, keine Gleichsetzung."),
 ("5", "<b>Organigramm-Beispiele passen nicht zur Fachrichtung.</b> Kind: nur ein Alterszentrum (Careum S. 59). MmB: Careum S. 59 und HEP S. 717 (Einrichtung für Menschen mit Behinderung, deutsch).", "Auf Blatt 4 benannt (Kasten «Beispiele im Lehrmittel»), siehe Lücke 2."),
 ("6", "<b>Reihenfolge Qualität und Struktur.</b> Careum Kap. 4.3 (Struktur, S. 55-60) steht vor Kap. 4.4 (Qualität, S. 60); die Zusammenfassung sagt, wer im Qualitätsmanagement mitarbeiten wolle, müsse zuerst den Aufbau seines Betriebs kennen (S. 60). Die Tresor-Übersicht Verbindungen führt LS 2.15 als «setzt sinnvollerweise voraus» («Qualität vor Organisationsaufbau, beide HK d4»), ausdrücklich als ungeprüfte Deutung, «Mein Urteil, kein Beleg». Die SLP-Wochenübersicht legt für Kind LS 2.15 zeitlich vor LS 2.16 (SLP vG Kind S. 53, 4. Semester); für MmB stehen LS 2.15, 2.16 und 2.17 in einem gemeinsamen Block (S. 54), die Reihenfolge darin ist offen. Geprüft an der Textebene, nicht am Seitenbild.", "Anschlusszunge Blatt 2 «von LS 2.15 · Qualität (Vermutung)». Kind: zeitliche Abfolge im SLP belegt, inhaltliche Abhängigkeit Vermutung. MmB: Vermutung."),
 ("7", "<b>Gesetzesstände (Schweizer Recht).</b> Zusammenfassung: Bundesgesetz Finanzhilfen Kinderbetreuung Stand 1. Juli 2018, IFEG Stand 1. Januar 2017, KVG Stand 1. Januar 2018, Web-PDF aus dem Jahr 2021 (Betreuungsangebote, S. 1-3). Die Materialakte (material/akte.md) nennt in ihrer Wiedergabe der Planungsübersicht «IFEG-Stand 2018»; die Planungsübersicht selbst nennt nur den Stand 1. Juli 2018 des Bundesgesetzes über Finanzhilfen für familienergänzende Kinderbetreuung. Die Zusammenfassung gilt.", "Kein Gesetzesstand auf den Blättern. Falls die Tabelle später aufgenommen wird: «Stand 2017/2018, geltende Fassung prüfen»."),
 ("8", "<b>Kürzel im Funktionendiagramm.</b> V heisst im Beispiel der Stiftung Vorbereitung (Web-PDF S. 2), im Beispiel der Wohngruppe verantwortlich (S. 3); M heisst einmal Mitsprache/Mitwirkung, einmal Mithilfe bei der Ausführung.", "Blatt 5, Zusatz: Warnhinweis «Vorsicht bei den Kürzeln», keine Vereinheitlichung."),
 ("9", "<b>Fehler im Lehrmittel und Deckblatt.</b> Das BFS-Deckblatt der Careum-Datei nennt «LS 2.15» und «Kapitel 4.3»; die Datei enthält Kap. 4.2 (S. 54) bis zum Beginn von 4.4 (S. 60) und gehört zu LS 2.16. S. 55 druckt «Handlungsregistereintrag»; gemeint ist offensichtlich der Handelsregistereintrag, belegbar ist das aus dem Ordner nicht.", "Auf den Blättern neutral «Registereintrag»."),
 ("10", "<b>Zählung der Themen im Betriebskonzept.</b> Die Themenliste (Tab. 9) hat dreizehn Zeilen und stützt sich auf Curaviva 2012, S. 3 ff.; das Original liegt nicht im Ordner (Titel, Herausgeber nicht belegbar).", "Blatt 3: «Tab. 9, Careum HKB D, S. 57, dort nach Curaviva 2012 (Original nicht im Ordner)»."),
 ("11", "<b>Zuordnung der HEP-Seiten S. 659-663 (nur MmB).</b> Abschnitt 6 der Zusammenfassung behandelt sie als Zusatzmaterial ohne Lernziel (Z. 1018, 1053-1065; Planungsübersicht: «kein eigenes Lernziel»). Die Lernziel-Tabelle derselben Zusammenfassung (Z. 1243) rechnet für Lernziel 1 MmB die ganze Spanne S. 658-663 und 717 (Abschnitte 1 bis 5, ohne 6). Welche Zuordnung gilt, sagt sie nicht.", "Z bleibt Zusatz ohne Lernziel; Vermerk «laut Lernziel-Tabelle der Zusammenfassung zu Lernziel 1 MmB gerechnet» nur im Planungsset; keine Zuordnung zu einem Schritt."),
]
p = Page("grau", "Widersprüche im Material, Teil 1", "Planungsübersicht · Nr. 1 bis 6 · benannt, nicht geglättet", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="grau", nxt="weiter auf Blatt 8 &#8594;", nxt_key="grau")
p.raw(17, 28, 263, WH1, vtab(WID[:6], WCOL))
pages.append(p)
p = Page("grau", "Widersprüche im Material, Teil 2", "Planungsübersicht · Nr. 7 bis 11 · Umgang auf den Blättern", 8, T)
p.strips(prev="&#8592; von Blatt 7", prev_key="grau", nxt="weiter auf Blatt 9 &#8594;", nxt_key="grau")
p.raw(17, 28, 263, WH2, vtab(WID[6:], WCOL))
pages.append(p)

# ============================================================ Blatt 8: Luecken
LCOL = [("Nr", 8), ("Lücke", 168), ("Erscheint auf den Blättern als", 87)]
LUE = [
 ("1", "<b>Muster eines Stellenbeschriebs fehlt.</b> Careum HKB D, S. 60 verweist auf eine Datei, die nicht im Ordner liegt.", "Blatt 5, Schritt 5: «Muster: ergänzen», «Bringen Sie Ihren eigenen Stellenbeschrieb mit». Kein erfundenes Muster."),
 ("2", "<b>Kein Organigramm einer Kita (Kind).</b> Für MmB nur das deutsche HEP-Organigramm und das Alterszentrum.", "Blatt 4: Schema nur als «Schema nach der Beschreibung», Vermerk «Beispiel Kita: ergänzen»; MmB «HEP, deutsch»."),
 ("3", "<b>Kein Leitbild aus dem Bereich Menschen mit Beeinträchtigung (MmB).</b> Das Beispiel GFZ (Careum S. 56) ist aus dem Kinderbereich.", "Blatt 2, Schritt 2: «Beispiel MmB: ergänzen»."),
 ("4", "<b>Antwort auf «Was tut eine Fachperson, wenn Leitbild und Alltag auseinandergehen?»</b> Der Fachtext sagt es nicht, den Berufskodex gibt er nicht wieder (Zusammenfassung, Lehrpersonen-Ebene).", "Keine Aussage auf den Blättern. Planungsset: offen, nicht aus anderen Quellen gefüllt."),
 ("5", "<b>Careum HKB D, Kap. 4.4 (Qualität)</b> liegt nur angeschnitten vor (S. 60). Verwendbar ist nur der Verweis auf die Arbeitsabläufe (vgl. Kap. 4.3.2).", "Anschlusszunge «von LS 2.15 · Qualität (Vermutung)». Kein Inhalt aus Kap. 4.4."),
 ("6", "<b>Curaviva 2012</b> (Quelle von Tab. 9) und das Literaturverzeichnis des Careum-Bandes fehlen im Ordner.", "Blatt 3: «dort nach Curaviva 2012 (Original nicht im Ordner)»."),
 ("7", "<b>Keine Schweizer Entsprechung</b> zu den deutschen Rechtsstellen in HEP Band 1 (Betriebsverfassungsgesetz, Mitarbeitervertretungsgesetze, bundeslandspezifische Vorgaben, WfbM; S. 659, 663, 717).", "Nicht auf den Blättern; wo HEP erscheint, Vermerk «deutsches Lehrmittel» bzw. «deutsch»."),
 ("8", "<b>Keine gedruckte K-Stufe</b> bei den vier Zielen; K2 nur abgeleitet über d4.2.1; Lernziel 4 ohne Stufe.", "Lernendenblätter: «K2 (abgeleitet)» und «keine Stufe gedruckt». Planungsset: «K2 (abgeleitet)»."),
 ("9", "<b>Betriebliches Leistungsziel d4.2</b> (K3, Rückmeldungen betreuter Personen aufnehmen und gemäss den betrieblichen Prozessen weitergeben) ist im Material keinem der vier Ziele und keinem Schritt belegt zugeordnet. Mögliche Nähe zur Ablauforganisation (Zusatz Z) ist Vermutung.", "Nur im Planungsset als Randnotiz «Vermutung, nicht belegt»."),
 ("10", "<b>HEP Band 1 ist Scan.</b> Zahlen, Namen und Wortlaut der HEP-Stellen (S. 658-663, S. 717) wurden nicht am Seitenbild geprüft.", "Planungsset: «ungeprüft, an der Zusammenfassung orientiert»."),
 ("11", "<b>Funktionendiagramm-Material und HEP-Bausteine</b> (Gruppen, Arbeitsteilung, Gremien, Intranet; S. 659-663) haben kein eigenes Lernziel, obwohl die MmB-Literatur laut Schullehrplan S. 658-663 umfasst. Die Lernziel-Tabelle der Zusammenfassung rechnet die ganze Spanne dennoch zu Lernziel 1 MmB (Z. 1243); siehe Widerspruch 11.", "Zusatz Z, MmB-Zeile, als Zusatz markiert."),
]
p = Page("grau", "Lücken", "Planungsübersicht · «ergänzen» heisst: Grundlage fehlt, nicht aus Modellwissen gefüllt", 9, T)
p.strips(prev="&#8592; von Blatt 8", prev_key="grau", nxt="weiter auf Blatt 10 &#8594;", nxt_key="grau")
p.raw(17, 28, 263, LHH, vtab(LUE, LCOL))
pages.append(p)

# ============================================================ Blatt 9: Ungeprueft, offene Fragen
p = Page("grau", "Ungeprüft und offene Fragen", "Planungsübersicht · was nicht am Original gesehen wurde · was bei David liegt", 10, T)
p.strips(prev="&#8592; von Blatt 9", prev_key="grau")
p.el("note", 17, 28, 128, U_H, 
     '<div class="nh">Was ungeprüft ist</div>'
     "<p><b>Am Seitenbild gesehen</b> (Careum HKB D): S. 55 (Existenzgrund, Leitbild, Auftrag D4-36), S. 56 "
     "(Tab. 8, Auftrag D4-37), S. 57 (Tab. 9), S. 58 (Auftrag D4-38, Organigramm), S. 59 (Abb. 2, Auftrag D4-39).</p>"
     "<p><b>Ungeprüft:</b> alle HEP-Stellen (Scans; S. 658-663 und S. 717), sie stehen so, wie die "
     "Zusammenfassung sie belegt. Careum-Seitenbilder ausser S. 55 nicht neu angesehen. Web-PDF "
     "Funktionendiagramm und Betreuungsangebote nicht am Original geöffnet. SLP-Wochenübersicht nur an der "
     "Textebene.</p>"
     "<p><b>Ungeprüft und Deutung:</b> «Organisationsstruktur» meint das Organigramm (Deutung der "
     "Zusammenfassung); Fall der neuen Mitarbeiterin, zwei Antwortrunden und Zuordnung der Fragen zu den "
     "Instrumenten sind Vorschläge der Planungsübersicht, kein Lehrmittelbeleg.</p>"
     "<p><b>Schweizer Stand:</b> Alle Gesetzesangaben (Bund und Kanton Zürich) stammen aus dem Careum-Web-PDF mit "
     "dem dort gedruckten Stand 2017/2018, nicht aus eigenem Wissen. HEP-Angaben sind <b>deutsch</b> und "
     "kein Schweizer Stand.</p>"
     "<p><b>Anschluss LS 2.15</b> (gleiche HK d4, «Qualität»): im Lehrmittel gebunden über S. 55 (interne "
     "Qualitätskriterien, Kap. 4.4) und S. 60 (Kap. 4.4, Verweis auf Kap. 4.3.2); als Zunge auf Blatt 2 eine "
     "<b>Vermutung</b>.</p>", "grau", extra="font-size:11.4pt;")
p.el("note", 152, 28, 128, O_H,
     '<div class="nh">Offene Fragen an David</div>'
     "<p><b>1. Form.</b> Kette wie gebaut oder Fächer um die Nabe «Struktur einer Organisation». Dritte "
     "Möglichkeit: Kette 1, 2, 3, ab 3 Fächer zu 4 und 5 (Zusammenfassung: «4 und 5 haben ihren Platz im "
     "Betriebskonzept»). Bei Fächer entfallen nur die Pfeile zwischen 3, 4 und 5.</p>"
     "<p><b>2. Beispiele für die drei Lücken</b> (Muster Stellenbeschrieb, Kita-Organigramm, MmB-Leitbild): "
     "eigene, anonymisierte Beispiele, oder Beispiele im Setting Sonnenblick bauen lassen? Bis dahin steht "
     "«ergänzen» auf den Blättern (keine Daten von Lernenden, keine erfundenen Muster).</p>"
     "<p><b>3. Lernziel 4 ohne Stufe.</b> Entscheid vom 24.10.2026: Lernende erfahren den Zielwortlaut mit "
     "K-Stufe. Hier ist keine gedruckt. Auf den Blättern steht «keine Stufe gedruckt» und bei den K2-Zielen "
     "«K2 (abgeleitet)». Oder die abgeleitete Stufe ohne den Zusatz?</p>"
     "<p><b>4. Reihenfolge LS 2.15 und LS 2.16 im Stundenplan.</b> Kind: im SLP zeitlich 2.15 vor 2.16. MmB: "
     "gemeinsamer Block, Reihenfolge offen. Der Stundenplan liegt ausserhalb des Tresors; die Zunge bleibt "
     "Vermutung.</p>"
     "<p><b>5. Sechs statt fünf Lernendenblätter.</b> Ist die Aufteilung (Blatt 4 Weiche und Schritt 4, Blatt 5 "
     "Schritt 5 und Zusatz, Blatt 6 Klammer) so recht?</p>", "grau", extra="font-size:11.4pt;")
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls216_planung.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))
