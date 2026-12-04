# -*- coding: utf-8 -*-
"""LS 2.17 Schweizer Sozialsystem verstehen: Lernendenset, 8 Blaetter, eine Kette fuer Kind und MmB."""
from kette_layout import Page, document, PAL
import kette_grafik as I
import ls217_grafik as G

T = 9
pages = []

Page.BAND = ("<b>Rahmen um alles: Zuhören, einordnen, auf die zuständige Stelle hinweisen.</b> "
             "Das ist Ihre Rolle. Alle Beträge auf diesen Blättern sind Beispielzahlen, Stand 1.1.2023: "
             "Lernen Sie das Prinzip, nicht den Betrag.")
Page.FOOT_L = "LS 2.17 · Schweizer Sozialsystem verstehen · HK a1"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:9.2pt; line-height:1.28; }
.wbar b { font-size:10pt; }
.qu { font-size:7.6pt !important; color:#666; line-height:1.25; margin-top:1.4mm !important; }
.erg { font-weight:700; color:#A8402F; }
.nb { border:0.35mm dashed var(--ln); border-radius:1.2mm; padding:1.2mm 1.8mm; font-size:9pt;
      line-height:1.28; color:var(--dk); background:#fff; margin:0 0 1.6mm 0; }
.tb2 { width:100%; border-collapse:collapse; font-size:8.6pt; line-height:1.24; }
.tb2 th { background:var(--ln); color:#fff; text-align:left; padding:1mm 1.6mm; font-weight:700; }
.tb2 td { border-bottom:0.25mm solid #d5d5d5; padding:1mm 1.6mm; vertical-align:top; }
.tb2 td.k { font-weight:700; color:var(--dk); background:var(--bg); }
.tb2 td.c { text-align:center; font-size:10pt; }
.cols { display:flex; gap:3mm; }
.cols > div { flex:1; }
"""

Page.REG = {
 "Worauf können sich betreute Personen und ihre Angehörigen berufen?": ("waage", lambda w, c, d: G.dia_stufen_artikel(w, c)),
 "Wie setzt die Politik diese Grundwerte um?": ("ursachen", lambda w, c, d: G.dia_massnahmen(w, c)),
 "Aus welchen drei Teilen besteht das Netz, das betreute Personen auffängt?": ("schichten", lambda w, c, d: G.dia_netzstapel(w, c)),
 "Greift schon etwas, bevor die Sozialhilfe gebraucht wird?": ("weiche", lambda w, c, d: G.dia_treppe_ab(w, c)),
 "Wie ist die Altersvorsorge aufgebaut?": ("saeulen", None),
 "Abzweig: Ergänzungsleistungen": ("franken", None),
 "Die AHV: Wer bekommt was im Alter und bei Tod?": ("personen", None),
 "Die IV: Was gilt, wenn jemand nicht voll erwerbsfähig ist?": ("treppe", lambda w, c, d: G.dia_treppe_auf(w, c)),
 "Hat die Eingliederung gewirkt?": ("weiche", None),
 "Die ALV: Was gilt, wenn die Stelle verloren geht?": ("kalender", None),
 "Wer bezahlt die Sozialversicherungen?": ("netz", None),
 "Was gilt, wenn keine Versicherung greift?": ("auffang", lambda w, c, d: G.dia_auffang(w, c)),
 "Wer sorgt vor Ort für Angebote, und wer finanziert sie?": ("haus", lambda w, c, d: G.dia_skala(w, c)),
 "Warum zahlen manche für andere mit?": ("herz", None),
 "Und was haben beide Fachrichtungen gemeinsam?": ("haus", None),
 "Kind: Wer zahlt den Tagessatz einer Kita?": ("personen", None),
 "MmB: Wer gewährleistet den Platz in einer Wohngruppe?": ("haus", None),
 "Welche Hilfen gibt es, und warum gibt es sie?": ("frage", None),
}


def Q(txt):
    return f"<p class='qu'>Quelle: {txt}</p>"


def ERG(txt):
    return f"<span class='erg'>ergänzen:</span> {txt}"


# ============================ BLATT 1 · ÜBERSICHT ============================
p = Page("grau", "Das Schweizer Sozialsystem auf einen Blick",
         "LS 2.17 · acht Schritte, zwei Weichen · dieses Blatt sagt Ihnen, wo Sie gerade sind", 1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, kopf_l, kopf_r, titel, sub, key, icon, dash=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    inner = (f'<div style="background:{ln};color:#fff;font-size:6.9pt;font-weight:700;'
             f'padding:.8mm 1.6mm;display:flex;justify-content:space-between;">'
             f'<span>{kopf_l}</span><span>{kopf_r}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.6pt;font-weight:700;line-height:1.12;color:{dk};">{titel}</div>'
             f'<div style="font-size:7.2pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div>'
             f'</div></div>')
    st = "dashed" if dash else "solid"
    bgc = bg if dash else "#fff"
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm {st} {ln};border-radius:1.8mm;overflow:hidden;background:{bgc};")


TW, GAP = 48.4, 7
X5 = [9 + i * (TW + GAP) for i in range(5)]

p.el("rowlab", 9, 26, 270, 5, "Von der Verfassung zu den Versicherungen · hier ordnen Sie ein, was es gibt")
R1 = [("SCHRITT 1", "Blatt 2 · LZ 3", "Was gibt die Verfassung?", "Art. 12 Anspruch, Art. 41 Auftrag", "a", "waage"),
      ("SCHRITT 2", "Blatt 2 · LZ 3", "Wie wird daraus Politik?", "zwei Ziele, zwei Massnahmen", "a", "ursachen"),
      ("SCHRITT 3", "Blatt 3 · LZ 1", "Aus welchen Teilen besteht das Netz?", "Versicherungen, Säulen, Sozialhilfe", "b", "schichten"),
      ("SCHRITT 4", "Blatt 4 · LZ 1", "Wie ist die Altersvorsorge aufgebaut?", "drei Säulen, Umlage, Kapital", "b", "saeulen"),
      ("SCHRITT 5", "Blatt 5 und 6 · LZ 2", "Wer bekommt welche Versicherungs&shy;leistung?", "AHV, IV, ALV, wer bezahlt", "c", "schild")]
for x, (kl, kr, t, s, k, ic) in zip(X5, R1):
    kach(x, 31, TW, 26, kl, kr, t, s, k, ic)
for x in X5[:-1]:
    p.line([(x + TW + 0.4, 44), (x + TW + 6.6, 44)])

p.el("wbar", 9, 61, 133, 19,
     "<b>Weiche 1 · Blatt 3</b> &nbsp; Greift schon etwas, bevor die Sozialhilfe gebraucht wird? "
     "Eine Versicherung: weiter mit Schritt 4 und 5. Angehörige: im Material nur genannt. "
     "Nichts greift: Sozialhilfe, Schritt 6.")
p.el("wbar", 146, 61, 133, 19,
     "<b>Weiche 2 · Blatt 5</b> &nbsp; Hat die Eingliederung gewirkt? Ja: Eingliederung steht an "
     "erster Stelle, keine Rente. Nein oder nicht genug: Invalidenrente.")

p.el("rowlab", 9, 83, 270, 5, "Wenn nichts greift, vor Ort und warum · Schritt 6 bis 8, dazu zwei Hinweise")
R2 = [("SCHRITT 6", "Blatt 7 · LZ 1 und 2", "Was gilt, wenn keine Versicherung greift?", "Sozialhilfe, letztes Auffangnetz", "d", "auffang", False),
      ("SCHRITT 7", "Blatt 7 und 8 · LZ 2", "Wer sorgt vor Ort für Angebote?", "Subvention, Versorgungsauftrag", "d", "haus", False),
      ("SCHRITT 8", "Blatt 9 · LZ 4", "Warum zahlen manche für andere mit?", "Solidarität in der Altersvorsorge", "f", "herz", False),
      ("HINWEIS", "Blatt 4", "Ergänzungsleistungen", "wenn die Rente nicht reicht", "grau", "franken", True),
      ("KLAMMER", "Blatt 9", "Die Frage vom Anfang", "Welche Hilfen gibt es, und warum?", "grau", "frage", True)]
for x, (kl, kr, t, s, k, ic, dsh) in zip(X5, R2):
    kach(x, 88, TW, 26, kl, kr, t, s, k, ic, dsh)
for x in X5[:2]:
    p.line([(x + TW + 0.4, 101), (x + TW + 6.6, 101)])

p.raw(9, 118, 135, 54, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1mm;">So lesen Sie diese neun Blätter</div>
  <div style="font-size:8.8pt;line-height:1.28;">
  Aneinandergelegt ergeben die Blätter 2 bis 9 einen Weg von oben nach unten: Grundwerte, Politik,
  Netz, Versicherungen, Sozialhilfe, Angebote vor Ort, Solidarität. Farbige Kästen sind
  <b>Schritte</b>, schwarz umrandete Kästen sind <b>Weichen</b>: Dort entscheiden Sie, wie es
  weitergeht. Gestrichelte Kästen sind Hinweise oder die Klammer. Wo etwas «ergänzen» heisst,
  fehlt im Material die Grundlage. Über allen Blättern läuft das sandfarbene Band mit Ihrer Rolle.<br>
  <b>Die Farben:</b> blau Grundwerte und Politik, petrol das Netz und die Säulen, grün die
  Versicherungen, orange wenn nichts greift und vor Ort, violett Warum und Rückblick.<br>
  <b>Beträge</b> tragen den Stand 1.1.2023 und heissen Beispielzahl.</div>
</div>""")

p.raw(148, 118, 131, 54, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1mm;">Die vier Lernziele: Ich kann …</div>
  <div style="font-size:8.8pt;line-height:1.28;">
  <b>1.</b> … das Schweizer Sozialsystem anhand der drei Grundpfeiler (3 Säulen, Sozialhilfe,
  Sozialversicherung) erklären sowie deren Sinn und Zweck erläutern (K2).<br>
  <b>2.</b> … Sozialleistungen (AHV, IV, ALV, Sozialhilfe, Subventionen) erklären und die
  entsprechenden Anspruchsgruppen nennen (K2).<br>
  <b>3.</b> … die Verankerung der Grundwerte für eine menschenwürdige Existenz anhand der beiden
  Artikel 12 &amp; 41 in der Bundesverfassung beschreiben und sie mit meiner beruflichen Tätigkeit
  in Verbindung bringen (K2).<br>
  <b>4.</b> … am Beispiel der Altersvorsorge das Solidaritätsprinzip mit eigenen Worten erklären (K2).</div>
</div>""")

VIER = [("Anspruch oder Ziel?", "Art. 12 sichert Hilfe und Betreuung zu, Art. 41 ist ein Auftrag an Bund und Kantone."),
        ("Welche Versicherung?", "Alter und Hinterlassene (AHV), Gesundheit und Erwerb (IV), Stelle verloren (ALV)."),
        ("Greift schon etwas?", "Zuerst die Versicherung, dann die Angehörigen, erst dann die Sozialhilfe."),
        ("Wer regelt das vor Ort?", "«Das kommt auf den Kanton an», dazu die zuständige Stelle nennen.")]
cards = ""
for n, (t, s) in enumerate(VIER, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.4mm 2mm;">'
              f'<div style="font-size:8.6pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:7.4pt;line-height:1.2;margin-top:.6mm;">{s}</div></div>')
p.raw(9, 176, 270, 20, f"""
<div style="display:flex;height:100%;gap:2.2mm;">
  <div style="flex:0 0 44mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.6mm 2mm;">
    <div style="font-size:9pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:7.4pt;line-height:1.2;margin-top:.7mm;">Die acht Schritte sind Ihr Lerngerüst.
    Im Betrieb bleiben Ihnen diese vier Fragen. Sie hören zu, ordnen ein und weisen hin.</div>
  </div>{cards}
</div>""")
pages.append(p)

# ============================ BLATT 2 · BLAU =================================
p = Page("a", "Von der Verfassung zur Politik",
         "Block A · Schritte 1 und 2 · Worauf können sich betreute Personen berufen, und wie wird daraus Politik?", 2, T)
p.strips(nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.box(17, 34, 142, 154, "Schritt 1 · Lernziel 3 · K2",
      "Worauf können sich betreute Personen und ihre Angehörigen berufen?",
      "<p><span class='lbl'>Oben steht die Bundesverfassung.</span> Gesetze auf Bundes-, Kantons- und "
      "Gemeindeebene sind ihr untergeordnet und dürfen ihr nicht widersprechen.</p>"
      "<p><span class='lbl'>Das Vorwort (Präambel)</span> hält fest, die Stärke des Volkes messe sich "
      "«am Wohl der Schwachen». Das Lehrmittel nennt drei Gedanken, die für Ihren Beruf entscheidend "
      "sind: die Verantwortung gegenüber der Schöpfung, die gegenseitige Rücksichtnahme und Achtung, "
      "das Wohl der Schwachen. " + ERG("Wie die Präambel rechtlich wirkt, steht im Lehrmittel nicht.") + "</p>"
      "<p><span class='lbl'>Art. 12 (Grundrecht):</span> «Wer in Not gerät und nicht in der Lage ist, "
      "für sich zu sorgen, hat Anspruch auf Hilfe und Betreuung und auf die Mittel, die für ein "
      "menschenwürdiges Dasein unerlässlich sind.»</p>"
      "<p><span class='lbl'>Art. 41 (Sozialziele):</span> Bund und Kantone setzen sich dafür ein, dass "
      "unter anderem jede Person an der sozialen Sicherheit teilhat und gegen die wirtschaftlichen "
      "Folgen von Alter, Invalidität, Krankheit, Unfall, Arbeitslosigkeit, Mutterschaft, Verwaisung und "
      "Verwitwung gesichert ist.</p>"
      "<p>Das Lehrmittel nennt dazu die Grundwerte Fürsorge, Solidarität und Selbstverantwortung und "
      "stellt sie zur Diskussion. " + ERG("Was sie meinen, wird nicht erklärt.") + "</p>"
      + Q("Careum HKB A, S. 18 bis 19 (Kind) · BFS-Skript Careum Band L, S. 1 bis 2 (MmB)"),
      "Sie können sagen, was Art. 12 einer Person zusichert (Anspruch auf Hilfe und Betreuung) und "
      "was Art. 41 nur als Auftrag an Bund und Kantone festhält. Damit wissen Sie, ob Sie von einem "
      "Anspruch oder von einem Ziel sprechen.")

p.box(165, 34, 115, 154, "Schritt 2 · Lernziel 3 · K2",
      "Wie setzt die Politik diese Grundwerte um?",
      "<p>Die in der Bundesverfassung verankerten Grundwerte finden ihre Umsetzung in der "
      "schweizerischen <b>Sozialpolitik</b>. Das sind Massnahmen zur Verbesserung der wirtschaftlichen "
      "und der sozialen Situation insbesondere benachteiligter gesellschaftlicher Gruppen. Sie haben "
      "zwei Ziele: <b>soziale Sicherheit</b> gewähren, das heisst den Menschen in jeder "
      "Lebenssituation (besonders bei Unfall, Krankheit, Invalidität, Arbeitslosigkeit) einen "
      "bestimmten Lebensstandard garantieren, und den <b>allgemeinen Wohlstand</b> heben.</p>"
      "<p>Die von Ihnen betreuten Personen und/oder ihre Angehörigen sind <b>vermutlich</b> in "
      "irgendeiner Form anspruchsberechtigt. «Vermutlich» ist wörtlich zu nehmen: Es ist keine "
      "Aussage über eine bestimmte Person.</p>"
      + Q("Careum HKB A, S. 20 und S. 22 (Kind) · BFS-Skript Careum Band L, S. 3 (MmB)"),
      "Sie unterscheiden zwei Wege der Umsetzung: Leistungen an die einzelne Person (Schritte 3 bis 6) "
      "und Angebote vor Ort, für die Kantone und Gemeinden zuständig sind (Schritt 7).")
p.line([(159.3, 111), (164.7, 111)])
pages.append(p)

# ============================ BLATT 3 · PETROL ===============================
p = Page("b", "Das Netz",
         "Block B · Schritt 3 und Weiche 1 · Aus welchen Teilen besteht das Netz, und was greift zuerst?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="b")

p.box(17, 39, 138, 149, "Schritt 3 · Lernziel 1 · K2",
      "Aus welchen drei Teilen besteht das Netz, das betreute Personen auffängt?",
      "<p>Der Lehrplan nennt drei Grundpfeiler: das <b>3-Säulensystem</b>, die "
      "<b>Sozialversicherungen</b> und die <b>Sozialhilfe</b>. Sie liegen nicht als gleichartige Dinge "
      "nebeneinander.</p>"
      "<p><span class='lbl'>Sozialversicherungen:</span> ein engmaschiges Netz, das den hier lebenden "
      "und arbeitenden Menschen und ihren Familienangehörigen weit reichenden Schutz vor Risiken "
      "bietet, deren finanzielle Folgen sie nicht allein bewältigen können.</p>"
      "<p><span class='lbl'>3-Säulensystem:</span> der Teil dieses Netzes, der die Alters-, "
      "Hinterlassenen- und Invalidenvorsorge trägt.</p>"
      "<p><span class='lbl'>Sozialhilfe:</span> kommt erst zum Einsatz, wenn die übrigen Massnahmen "
      "der sozialen Sicherheit nicht greifen. Sie bildet das letzte Auffangnetz.</p>"
      + Q("BSV Soziale Sicherheit 2023, S. 17 · Careum HKB A, S. 22 (Kind) · BFS-Skript Careum Band L, S. 5 (MmB)"),
      "Sie haben die Landkarte: Das 3-Säulensystem ist ein Teil des Versicherungsnetzes. Und Sie "
      "kennen die Reihenfolge, in der das System greift (Weiche 1).")
p.line([(155.3, 113.5), (160.7, 113.5)])

p.gate(161, 39, 119, 149, "Weiche 1 · nach Schritt 3",
       "Greift schon etwas, bevor die Sozialhilfe gebraucht wird?",
       "<p><b>(a) Eine Sozialversicherung deckt den Fall:</b> weiter mit Schritt 4 und 5 "
       "(Blatt 4 bis 6).</p>"
       "<p><b>(b) Keine Versicherung, aber Unterstützung durch Angehörige:</b> Das Lehrmittel nennt sie, "
       "führt sie aber nicht aus. Angehörige kommen vor der Sozialhilfe. "
       + ERG("In welchem Umfang Angehörige zahlen müssen, ist im Material nicht erklärt.") + "</p>"
       "<p><b>(c) Beides greift nicht:</b> Sozialhilfe, Schritt 6 (Blatt 7).</p>"
       "<div class='nb' style='--ln:#1c1c1c;--dk:#1c1c1c;'><b>Zur Reihenfolge:</b> Dass die Versicherung "
       "vor den Angehörigen kommt, ist die Formulierung der fachlichen Zusammenfassung (Abschnitt 3). "
       "Im Lehrmittel stehen beide gemeinsam vor der Sozialhilfe, ohne Abfolge untereinander.</div>"
       + Q("Careum HKB A, S. 22 (Kind) · BFS-Skript Careum Band L, S. 5 (MmB) · BSV Soziale Sicherheit 2023, S. 17"))
pages.append(p)

# ============================ BLATT 4 · PETROL ===============================
p = Page("b", "Die drei Säulen",
         "Block B · Schritt 4 · Wie ist die Altersvorsorge aufgebaut?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="c")

TAB4 = (
 "<table class='tb2'><tr><th style='width:26mm;'></th><th>1. Säule: staatliche Vorsorge (AHV/IV)</th>"
 "<th>2. Säule: berufliche Vorsorge</th><th>3. Säule: individuelle oder private Vorsorge</th></tr>"
 "<tr><td class='k'>Aufgabe</td><td>allgemeine Volksversicherung, sichert den Grundbedarf der ganzen "
 "Bevölkerung (Existenzsicherung)</td><td>zusammen mit der 1. Säule die gewohnte Lebenshaltung in "
 "angemessener Weise weiterführen</td><td>deckt zusätzliche individuelle Bedürfnisse</td></tr>"
 "<tr><td class='k'>Für wen</td><td>obligatorisch für alle</td><td>obligatorisch für Arbeitnehmende, "
 "die der AHV angeschlossen sind und über 22&nbsp;050 Franken im Jahr verdienen "
 "(Beispielzahl, Stand 2023)</td><td>freiwillig, individueller Entscheid</td></tr>"
 "<tr><td class='k'>Verfahren</td><td>Umlageverfahren</td><td>Kapitaldeckungsverfahren, kollektiv "
 "organisiert</td><td>Prinzip einer Sparkasse, rein individuell</td></tr>"
 "<tr><td class='k'>Geregelt durch</td><td>das Gesetz: Beitragshöhe, Leistungen, Berechnung</td>"
 "<td>die Sozialpartner bestimmen Leistungen und Finanzierung; das Gesetz setzt Mindestanforderungen</td>"
 "<td>Einzahlung auf ein Bankkonto oder in eine Lebensversicherungspolice</td></tr>"
 "<tr><td class='k'>Empfindlich gegenüber</td><td>dem Verhältnis Rentenbeziehende zu Beitragszahlenden "
 "und dem Gang der Wirtschaft</td><td>steigender Lebenserwartung, Teuerung, tiefen Zinsen, "
 "Erwerbsunterbrüchen</td><td>Teuerung und tiefen Zinsen</td></tr></table>")

DIA4 = (TAB4 + "<div style='height:2.4mm;'></div><div style='display:flex;gap:3mm;align-items:flex-start;'>"
        "<div style='flex:0 0 150mm;'>" + G.dia_umlage(150, PAL["b"][0]) + "</div>"
        "<div style='flex:1;font-size:9pt;line-height:1.27;'>"
        "<p style='margin:0 0 1.4mm 0;'><span class='lbl'>Warum drei Säulen?</span> Die unterschiedlichen "
        "Finanzierungssysteme verteilen die Finanzierungsrisiken. Das Dreisäulenprinzip ist robuster als "
        "ein System, das nur auf einer Säule steht. Auch hier können Säulen aus dem Gleichgewicht geraten.</p>"
        "<p style='margin:0;'><span class='lbl'>Zwei Namen für die 3. Säule:</span> «individuelle "
        "Vorsorge» (BSV Soziale Sicherheit, S. 17) und «private Vorsorge» (BSV Altersvorsorge, S. 10). "
        "Die gebundene Selbstvorsorge heisst Säule 3a.</p>"
        + Q("BSV Soziale Sicherheit 2023, S. 17 · BSV Altersvorsorge 2023, S. 9 bis 15 (Kind und MmB)") + "</div></div>")
p.box(17, 27, 263, 132.5, "Schritt 4 · Lernziel 1 (dazu Lernziel 4) · K2",
      "Wie ist die Altersvorsorge aufgebaut?",
      "<p>Die schweizerische Altersvorsorge basiert auf drei Säulen. Sie haben unterschiedliche "
      "Aufgaben und sind unterschiedlich geregelt.</p>",
      "Sie können je Säule sagen, für wen sie gilt, wofür sie da ist und wie das Geld fliesst (in der "
      "AHV direkt zu den Pensionierten, in der Pensionskasse als Sparen für die eigenen Leistungen). "
      "In Schritt 8 zeigen Sie daran Solidarität.",
      dia=DIA4)

p.line([(148, 159.8), (148, 163.7)], dashed=True, grey=True)
p.stop(17, 164, 263, 32, "Abzweig: Ergänzungsleistungen (EL)",
       "<div style='font-size:9.4pt;line-height:1.3;'>"
       "<b>Reicht die Rente nicht, ist das kein Endpunkt.</b> Reichen die Leistungen der Altersvorsorge "
       "nicht für den Lebensunterhalt (typisch bei wenig oder keiner Erwerbstätigkeit oder bei Heimkosten), "
       "besteht ein Anspruch auf Ergänzungsleistungen: Sie gleichen die Differenz zwischen den Ausgaben "
       "und den ungenügenden Einnahmen aus (BSV Altersvorsorge 2023, S. 15). Ob jemand sie erhält, hängt "
       "vom individuellen Einkommen und Vermögen ab (Careum HKB A, S. 20 und S. 21). Sie werden "
       "ausschliesslich über Steuern finanziert (BSV Altersvorsorge 2023, S. 9). "
       "<span class='erg'>Details ergänzen:</span> Die Broschüre «Die Ergänzungsleistungen» liegt nicht vor.<br>Das gilt an mehreren Stellen: bei der Altersvorsorge (hier), bei AHV- und IV-Renten (Blatt 5) und bei der Finanzierung über Steuern (Blatt 9).</div>")
pages.append(p)

# ============================ BLATT 5 · GRÜN =================================
p = Page("c", "Die Versicherungen I",
         "Block C · Schritt 5a bis 5b · Wer bekommt welche Versicherungsleistung? AHV und IV", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="b", nxt="weiter auf Blatt 6 &#8594;", nxt_key="c")

ZAHL = G.zeilen([
    ("Wer", "alle Personen, die in der Schweiz wohnen oder erwerbstätig sind; obligatorisch"),
    ("Leistungen", "Altersrente, Hinterlassenenrente, dazu Ergänzungsleistungen, Hilflosenentschädigung, "
                   "Beiträge an Hilfsmittel und an Spitex und gemeinnützige Institutionen"),
    ("Beispielzahlen 2023", "Rentenalter Frauen 64, Männer 65 · volle Altersrente 1&nbsp;225 bis 2&nbsp;450 Franken "
                            "im Monat · Ehepaare höchstens 150 %, also 3&nbsp;675 Franken · Beitrag je 4,35 % "
                            "von Arbeitnehmenden und Arbeitgebenden"),
], PAL["c"][0], PAL["c"][1], PAL["c"][2], "9pt", 25)

p.box(17, 34, 120, 154, "Schritt 5a · Lernziel 2 (dazu Lernziel 1) · K2",
      "Die AHV: Wer bekommt was im Alter und bei Tod?",
      "<p>Die <b>AHV</b> ersetzt zumindest teilweise den Arbeitsverdienst, der durch Alter oder Tod "
      "wegfällt oder sinkt. Altersrenten erlauben den Rückzug aus dem Berufsleben, Hinterlassenenrenten "
      "verhindern, dass der Tod eines Elternteils oder des Ehegatten oder der Ehegattin in eine "
      "finanzielle Notlage führt. Die Ausgleichskassen ziehen die Beiträge ein und zahlen die Leistungen "
      "aus.</p>"
      "<p>Die Leistungen der AHV sind (ausser den Hinterlassenenrenten) an das Rentenalter gekoppelt. "
      "Auf dem Individuellen Konto (IK) werden Erwerbseinkommen, Beitragszeiten sowie Betreuungs- und "
      "Erziehungsgutschriften aufgezeichnet. Es ist die Grundlage der Rente, der Auszug ist kostenlos.</p>"
      "<p>Ob jemand Ergänzungsleistungen erhält, hängt vom individuellen Einkommen und Vermögen ab "
      "(Hinweis auf Blatt 4).</p>"
      + Q("Careum HKB A, S. 20, Tab. 1 (Kind) · BFS-Skript Careum Band L, S. 3 (MmB) · "
          "BSV Soziale Sicherheit 2023, S. 20 bis 22"),
      "Sie ordnen eine Situation einer Versicherung zu und nennen die Anspruchsgruppe: bei der AHV "
      "alle, die in der Schweiz wohnen oder arbeiten. Und Sie erkennen, wer bezahlt (Blatt 6).",
      dia=ZAHL)
p.line([(137.3, 111), (142.7, 111)])

p.box(143, 34, 137, 103, "Schritt 5b · Lernziel 2 (dazu Lernziel 1) · K2",
      "Die IV: Was gilt, wenn jemand nicht voll erwerbsfähig ist?",
      "<p>Die <b>IV</b> sichert mit Eingliederungsmassnahmen oder Geldleistungen die Existenzgrundlage, "
      "wenn jemand «invalid» wird: Wegen gesundheitlicher (körperlicher, psychischer oder geistiger) "
      "Beeinträchtigung ist die Person erwerbsunfähig oder kann sich im bisherigen Aufgabenbereich nicht "
      "betätigen. Das muss bleibend sein oder mindestens ein Jahr dauern. Der Leitsatz heisst "
      "<b>«Eingliederung vor Rente»</b>.</p>"
      "<p>Weitere Leistungen: Taggelder (nur für Wiedereingliederungsmassnahmen), Hilflosen&shy;"
      "entschädigung, Assistenzbeitrag, Hilfsmittel, Ergänzungsleistungen. Beitrag je 0,7 % "
      "(Beispielzahl, Stand 2023).</p>"
      + Q("Careum HKB A, S. 21 (Kind) · BFS-Skript Careum Band L, S. 4 (MmB) · "
          "BSV Soziale Sicherheit 2023, S. 30 bis 31"))
p.line([(211.5, 137.3), (211.5, 143.7)])

p.gate(143, 144, 137, 44, "Weiche 2 · aus Schritt 5b",
       "Hat die Eingliederung gewirkt?",
       "<p><b>(a) Ja:</b> Eingliederungsmassnahmen stehen an erster Stelle, eine Rente ist nicht der "
       "nächste Schritt.</p>"
       "<p><b>(b) Nicht oder nicht im erwünschten Ausmass:</b> Invalidenrente.</p>")
pages.append(p)

# ============================ BLATT 6 · GRÜN =================================
p = Page("c", "Die Versicherungen II",
         "Block C · Schritt 5c bis 5d · Wer bekommt welche Versicherungsleistung? ALV, und wer bezahlt?", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="c", nxt="weiter auf Blatt 7 &#8594;", nxt_key="d")

p.box(17, 35.5, 90, 151, "Schritt 5c · Lernziel 2 (dazu Lernziel 1) · K2",
      "Die ALV: Was gilt, wenn die Stelle verloren geht?",
      "<p>Die <b>ALV</b> zahlt bei Arbeitslosigkeit, wetterbedingtem Arbeitsausfall, Kurzarbeit und "
      "Zahlungsunfähigkeit des Arbeitgebers. Sie bezahlt auch Wiedereingliederungsmassnahmen.</p>"
      "<p><span class='lbl'>Wer ist versichert?</span> Alle Arbeitnehmenden, Selbständigerwerbende "
      "nicht.</p>"
      "<p><span class='lbl'>Was gibt es?</span> Den vorübergehenden Erwerbsausfall bei Verlust der "
      "Stelle in Taggeldern, zu 70 % des versicherten Verdiensts. 80 % erhalten Personen mit "
      "Unterhaltspflicht gegenüber unter 25-jährigen Kindern, Personen mit tiefem Taggeld und "
      "Personen mit IV-Rente von mindestens 40 % (Beispielzahlen, Stand 2023).</p>"
      "<p><span class='lbl'>Bedingungen:</span> in den zwei Jahren vor der Anmeldung mindestens 12 Monate "
      "beitragspflichtig gearbeitet, anrechenbarer Arbeitsausfall, vermittlungsfähig, Kontrollvorschriften "
      "erfüllt.</p>"
      "<p><span class='lbl'>Auskunft:</span> Arbeitslosenkassen, kantonale Amtsstellen, regionale "
      "Arbeitsvermittlungszentren (RAV).</p>"
      + Q("Careum HKB A, S. 21 (Kind) · BFS-Skript Careum Band L, S. 4 (MmB) · "
          "BSV Soziale Sicherheit 2023, S. 72 bis 74"),
      "Sie ordnen «Stelle verloren» der ALV zu und nennen die Anspruchsgruppe: Arbeitnehmende, "
      "nicht Selbständigerwerbende.")
p.line([(107.3, 111), (112.7, 111)])

TAB5 = (
 "<table class='tb2'><tr><th style='width:44mm;'>Zweig</th><th>Beiträge Arbeitgebende und Arbeitnehmende</th>"
 "<th>Beiträge Selbständig&shy;erwerbende</th><th>Beiträge Nicht&shy;erwerbstätige</th>"
 "<th>Kopf&shy;prämien</th><th>Beiträge öffentliche Hand</th></tr>"
 + "".join(
   f"<tr><td class='k'>{z}</td>" + "".join(f"<td class='c'>{v}</td>" for v in vs) + "</tr>"
   for z, vs in [
     ("Alters- und Hinterlassenenversicherung", ["●", "●", "●", "", "●"]),
     ("Invalidenversicherung", ["●", "●", "●", "", "●"]),
     ("Berufliche Vorsorge", ["●", "●**", "", "", ""]),
     ("Krankenversicherung", ["", "", "", "●", "●"]),
     ("Unfallversicherung", ["●", "●**", "", "●", ""]),
     ("Arbeitslosenversicherung", ["●", "", "", "", ""]),
     ("Familienzulagen", ["●*", "●", "●***", "", "●"])])
 + "</table>"
 "<p style='font-size:7.6pt;line-height:1.25;margin:1.4mm 0 0 0;color:#444;'>● diese Finanzierungsart trägt zu diesem "
 "Zweig bei. * Nur die Arbeitgeber zahlen Beiträge (ausser im Wallis). ** Selbständigerwerbende können sich "
 "freiwillig versichern. *** Gemäss der geltenden kantonalen Gesetzgebung.</p>")

p.box(113, 35.5, 167, 151, "Schritt 5d · Lernziel 2 (dazu Lernziel 1) · K2",
      "Wer bezahlt die Sozialversicherungen?",
      "<p>Die Leistungen der Zweige werden vorab durch die paritätischen, also je zur Hälfte getragenen "
      "Beiträge der Arbeitnehmenden und Arbeitgebenden finanziert, dazu durch Beiträge von "
      "Selbständigerwerbenden und Nichterwerbstätigen. In der Krankenversicherung zahlt jede versicherte "
      "Person eine Kopfprämie. Die öffentliche Hand beteiligt sich in unterschiedlichem Umfang, finanziert "
      "einzelne Leistungen ganz (Ergänzungsleistungen) oder hilft bei der Prämienzahlung "
      "(Prämienverbilligung).</p>"
      "<p><span class='lbl'>Lesen Sie die Tabelle zeilenweise.</span> Zwei Ausreisser: Die "
      "Arbeitslosenversicherung wird ausschliesslich über Beiträge von Arbeitgebenden und Arbeitnehmenden "
      "bezahlt. Die Krankenversicherung ist der einzige Zweig ohne Lohnbeiträge.</p>"
      + Q("BSV Soziale Sicherheit 2023, S. 18 (Kind und MmB)"),
      "Sie erkennen, wer bezahlt: meist Beiträge von Arbeitnehmenden und Arbeitgebenden, bei der "
      "Krankenversicherung Kopfprämien, dazu die öffentliche Hand in unterschiedlichem Umfang.",
      dia=TAB5)
pages.append(p)

# ============================ BLATT 7 · ORANGE ===============================
p = Page("d", "Wenn nichts greift, und vor Ort",
         "Block D · Schritt 6 und 7 · Was gilt, wenn keine Versicherung greift, und wer sorgt vor Ort für Angebote?", 7, T)
p.strips(prev="&#8592; von Blatt 6", prev_key="c", nxt="weiter auf Blatt 8 &#8594;", nxt_key="d")

p.box(17, 43.5, 100, 135, "Schritt 6 · Lernziel 1 und 2 · K2",
      "Was gilt, wenn keine Versicherung greift?",
      "<p><b>Sozialhilfe</b> kommt nur zum Einsatz, wenn die übrigen Massnahmen der sozialen Sicherheit "
      "(Sozialversicherungsleistungen, Unterstützung durch Angehörige) nicht greifen. Sie bildet das "
      "letzte Auffangnetz.</p>"
      "<p>Ihr Ziel ist die Gewährleistung des Existenzminimums. Die Leistungen richten sich nach der "
      "individuellen Situation der hilfsbedürftigen Person.</p>"
      "<p>Geregelt wird sie in den <b>kantonalen Sozialhilfegesetzen</b>, die sich in der Ausgestaltung und "
      "in der Aufgabenteilung zwischen Kanton und Gemeinden stark unterscheiden.</p>"
      "<p>" + ERG("Voraussetzungen, wer Anspruch hat, und kantonale Beispiele: dazu steht im Material nichts.") + "</p>"
      + Q("Careum HKB A, S. 22 (Kind) · BFS-Skript Careum Band L, S. 5 (MmB)"),
      "Sie wissen, wo die Sozialhilfe im System steht (nach den Versicherungsleistungen und der "
      "Unterstützung durch Angehörige), was sie sichert und dass sie kantonal geregelt ist.")
p.line([(117.3, 111), (122.7, 111)])

KIND = ("<p><span class='lbl'>Beispiel Kita.</span> Grundsätzlich zahlen die Eltern die Kosten ihres "
        "Kindes in der Kita. Ist ihre finanzielle Lage angespannt, können sie mit einem "
        "Unterstützungsgesuch an die Fürsorgeinstanz ihrer Gemeinde gelangen. Diese prüft, in welcher "
        "Form ein Zusatzbeitrag geleistet werden kann. Der Tagessatz der Kita wird durch einen Anteil "
        "der Wohngemeinde <b>subventioniert</b>, sodass die Eltern nicht den vollen Betrag bezahlen "
        "müssen.</p>"
        "<p><span class='lbl'>Das Bundesgesetz</span> über Finanzhilfen für familienergänzende "
        "Kinderbetreuung vom 4. Oktober 2002 (Stand 1. Juli 2018) will Familie und Erwerbstätigkeit oder "
        "Ausbildung besser vereinbar machen (Art. 1). Der Bund gewährt im Rahmen bewilligter Kredite "
        "Finanzhilfen für neue Betreuungsplätze, für höhere kantonale und kommunale Subventionen (wenn "
        "dadurch die Drittbetreuungskosten der Eltern sinken) und für Projekte zur besseren Abstimmung "
        "des Angebots auf die Bedürfnisse der Eltern. " + ERG("Aktuellen Stand des Gesetzes prüfen (Stand im Skript: 2018).") + "</p>"
        "<p><span class='lbl'>Für Ihre Praxis:</span> Der Bund gewährt unter bestimmten Bedingungen "
        "Finanzhilfen. Die Kinderbetreuung selbst ist nicht national geregelt. Darum bestehen zwischen den "
        "Kantonen Unterschiede im Angebot und in der Regulierung.</p>"
        "<p class='nb' style='--ln:#C0761E;--dk:#8A5312;'><b>Herkunft des Gesetzesauszugs:</b> BFS-Skript "
        "Careum Band L, S. 6, nicht das Lehrmittel HKB A (dort stehen nur das Kita-Beispiel und der "
        "Versorgungsauftrag). Sie haben die Seite, wenn Ihnen die Lehrperson das Skriptblatt mitgibt.</p>"
        + Q("Careum HKB A, S. 22 · BFS-Skript Careum Band L, S. 5 und 6 (Gesetzesstand 2018)"))
MMB = ("<p><span class='lbl'>Beispiel Unterstützung zu Hause.</span> Ist eine Person krank oder braucht sie im Alltag "
       "Unterstützung oder Überwachung, soll sie unabhängig von ihrer wirtschaftlichen und sozialen Lage "
       "so lange wie möglich im gewohnten Umfeld leben können. Können sie oder ihre Angehörigen nicht alle "
       "notwendigen Leistungen selbst bezahlen, werden diese unter Umständen vom Staat (teil)finanziert. "
       "Die konkrete Unterstützung ist kantonal geregelt.</p>"
       "<p><span class='lbl'>Das Bundesgesetz IFEG</span> (Institutionen zur Förderung der Eingliederung "
       "von invaliden Personen) vom 6. Oktober 2006 (Stand 1. Januar 2017) will invaliden Personen den "
       "Zugang zu einer Institution gewährleisten (Art. 1). Art. 2 gibt den Kantonen den Auftrag: Jeder "
       "Kanton gewährleistet, dass invaliden Personen mit Wohnsitz in seinem Gebiet ein Angebot an "
       "Institutionen zur Verfügung steht, das ihren Bedürfnissen in angemessener Weise entspricht.</p>"
       "<p><span class='lbl'>Beispiel Kanton Zürich:</span> Das Gesetz über Invalideneinrichtungen für "
       "Erwachsene (IEG) vom 1. Oktober 2007 setzt diesen Versorgungsauftrag um. Es gewährleistet ein "
       "bedarfsgerechtes Angebot an Einrichtungen mit Wohn- und Arbeitsplätzen (§ 1) auf der Grundlage "
       "einer Bedarfsplanung. " + ERG("Aktuellen Stand der Gesetze prüfen (Stand im Skript: 2017).") + "</p>"
       + Q("BFS-Skript Careum Band L, S. 5 und 7 · Careum HKB A, S. 22"))

p.box(123, 43.5, 157, 91, "Schritt 7 · Lernziel 2 (dazu Lernziel 3) · K2",
      "Wer sorgt vor Ort für Angebote, und wer finanziert sie?",
      "<p><b>Subventionen</b> sind Begünstigungen in Form von Geldleistungen, die der Staat einer "
      "bestimmten Gruppe von Empfängern zukommen lässt. Können betreute Personen eine Dienstleistung nicht "
      "selbst bezahlen, wird sie unter Umständen vom Staat teilfinanziert oder ganz übernommen.</p>"
      "<p>Dazu kommt der <b>Versorgungsauftrag</b>: der Auftrag an Kantone und Gemeinden, "
      "bedürfnisgerechte Angebote bereitzustellen. Er ist in der Kinderbetreuung, bei Angeboten für "
      "Menschen mit Beeinträchtigung und bei Angeboten für Menschen im Alter unterschiedlich geregelt.</p>"
      "<p>Ab hier trennen sich die Fachrichtungen: Der Gedanke ist derselbe, das Gesetz dahinter ein "
      "anderes (Kind und MmB auf Blatt 8).</p>"
      + Q("Careum HKB A, S. 22 (Kind) · BFS-Skript Careum Band L, S. 5 bis 7 (MmB)"))
p.stop(123, 139.5, 157, 20, "Lücke: Anspruchsgruppen der Subventionen",
       "<span class='erg'>ergänzen:</span> Wer Anspruch auf eine Subvention hat, ist kantonal geregelt und in "
       "keiner Quelle als Liste aufgeführt, nur zwei Beispiele (Kita-Tagessatz, Unterstützung zu Hause).")
p.el("jump", 123, 164.5, 157, 14,
     "<b style='display:inline;'>Zurück zu Schritt 2 auf Blatt 2:</b> Die zweite Massnahme, die dort nur "
     "genannt war, hat jetzt Inhalt. <b style='display:inline;'>Und im Alltag?</b> Wo sind Sie in Ihrer "
     "Arbeit auf solche Angebote gestossen?")
pages.append(p)

# ============================ BLATT 8 · ORANGE ===============================
p = Page("d", "Wenn nichts greift, und vor Ort (Fortsetzung)",
         "Block D · Schritt 7 nach Fachrichtung · Wer zahlt den Tagessatz einer Kita? Wer gewährleistet den Platz in einer Wohngruppe?", 8, T)
p.strips(prev="&#8592; von Blatt 7", prev_key="d", nxt="weiter auf Blatt 9 &#8594;", nxt_key="f")
p.box(17, 27, 129, 118.5, "Schritt 7 · Lernziel 2 (dazu Lernziel 3) · K2 · nur Kind",
      "Kind: Wer zahlt den Tagessatz einer Kita?", KIND, key="d")
p.box(151, 27, 129, 118.5, "Schritt 7 · Lernziel 2 (dazu Lernziel 3) · K2 · nur MmB",
      "MmB: Wer gewährleistet den Platz in einer Wohngruppe?", MMB, key="d")
p.box(17, 146.5, 263, 49, "Schritt 7 · Lernziel 2 (dazu Lernziel 3) · K2 · Kind und MmB",
      "Und was haben beide Fachrichtungen gemeinsam?",
      "<p>Beide Fachrichtungen enden beim selben Befund: Der Bund gibt einen Rahmen und Geld, geregelt "
      "wird vor Ort, im Kanton und in der Gemeinde. Wenn Sie Angehörigen Auskunft geben, ist «das kommt "
      "auf den Kanton an» oft die fachlich richtige Antwort, verbunden mit dem Hinweis auf die zuständige "
      "Stelle.</p>"
      + Q("BFS-Skript Careum Band L, S. 5 bis 7 · Careum HKB A, S. 22"),
      "Sie können sagen, was eine Subvention ist, und wissen: Der Bund gibt einen Rahmen und Geld, "
      "geregelt wird vor Ort. Bei Fragen von Angehörigen weisen Sie auf die zuständige Stelle hin.")
pages.append(p)

# ============================ BLATT 8 · VIOLETT ==============================
p = Page("f", "Warum: Solidarität, und zurück zur Frage",
         "Block E · Schritt 8 · Warum zahlen manche für andere mit?", 9, T)
p.strips(prev="&#8592; von Blatt 8", prev_key="d")

ROWS8 = G.zeilen([
    ("Zwischen den Generationen (AHV)", "Wer im Erwerbsalter ist, zahlt die laufenden Renten der Pensionierten. "
                                          "Die Jungen profitieren später selbst davon."),
    ("Zwischen Reich und Arm (AHV)", "Wer viel verdient, zahlt mehr ein, als er später erhält. "
                                      "Beispielzahl 2023: Bei einer Million Einkommen 87&nbsp;000 Franken Beiträge, "
                                      "aber höchstens 29&nbsp;400 Franken Rente im Jahr."),
    ("Über die Steuern", "Der Bund übernimmt mehr als einen Fünftel der AHV-Ausgaben, hauptsächlich aus "
                          "Steuern. Ergänzungsleistungen werden ausschliesslich über Steuern bezahlt."),
    ("Mit Betreuenden und Pflegenden", "Für Betreuung von Kindern oder Pflege von Angehörigen gibt es "
                                        "Gutschriften auf dem Individuellen Konto, sie fliessen in die "
                                        "Rente ein. Für Ihren Beruf die wichtigste Zeile."),
    ("In der beruflichen Vorsorge", "Keine Umverteilung zwischen Generationen oder zwischen Reich und Arm, "
                                     "aber kollektiv: Ein Betrieb spart gemeinsam bei der Pensionskasse, die "
                                     "Anlagerisiken werden solidarisch getragen."),
    ("Über die Lebenserwartung", "Wer weniger lange lebt, bezieht weniger Renten. Das Geld kommt jenen "
                                  "zugute, die länger leben."),
], PAL["f"][0], PAL["f"][1], PAL["f"][2], "9.2pt", 44)

p.box(17, 38, 188, 133, "Schritt 8 · Lernziel 4 · K2",
      "Warum zahlen manche für andere mit?",
      "<p>Nicht alle Menschen können für ihre Bedürfnisse im Alter selbst vorsorgen. Dazu ist es "
      "effizienter, wenn sich nicht alle allein um ihre Vorsorge kümmern. Darum ist die Altersvorsorge "
      "kollektiv organisiert und durch <b>Solidarität</b> geprägt. Es gibt sechs Formen.</p>",
      "Sie können an einer Form in eigenen Worten erklären, wie Solidarität in der Altersvorsorge "
      "wirkt. Und Sie beantworten die Frage rechts noch einmal mit Fachbegriffen.",
      dia=ROWS8 + "<p style='font-size:9.2pt;line-height:1.28;margin:2mm 0 0 0;'><span class='lbl'>Obligatorisch "
      "oder freiwillig, Beiträge oder Steuern:</span> Die AHV gilt für alle, die berufliche Vorsorge für "
      "einen Teil der Arbeitnehmenden, die 3. Säule ist freiwillig. Die AHV wird durch Beiträge und Steuern "
      "finanziert, die berufliche Vorsorge und die 3. Säule vor allem durch Beiträge.</p>"
      "<p class='qu'>Quelle: BSV Altersvorsorge 2023, S. 6 bis 9 · BSV Soziale Sicherheit 2023, S. 22 "
      "(Kind und MmB)</p>")
p.el("jump", 17, 176, 188, 7,
     "<b style='display:inline;'>Zurück zu Schritt 4 auf Blatt 4:</b> Was dort Säule und Verfahren war, "
     "ist hier Solidarität.")

p.box(211, 38, 77, 133, "Klammer um alle Schritte",
      "Welche Hilfen gibt es, und warum gibt es sie?",
      "<p>Diese Frage haben Sie am Anfang beantwortet. Beantworten Sie sie jetzt noch einmal, mit "
      "Fachbegriffen.</p>"
      "<p><span class='lbl'>Kind:</span> Eine Familie bringt ihr Kind jeden Morgen in die Kita. Der "
      "Vater hat seine Stelle verloren, die Mutter arbeitet Teilzeit, am Monatsende wird es knapp.</p>"
      "<p><span class='lbl'>MmB:</span> Ein Bewohner lebt in der Wohngruppe, und seine Schwester fragt "
      "beim Abholen, wer eigentlich für all das aufkommt.</p>"
      "<p><span class='lbl'>Wo Sie Antworten finden:</span> Grundwerte Blatt 2 · Netz Blatt 3 · "
      "Säulen Blatt 4 · Versicherungen Blatt 5 und 6 · Sozialhilfe und Angebote vor Ort Blatt 7 und 8 · "
      "Warum Blatt 9.</p>"
      "<p>Halten Sie fest: Was ist neu, was ist geblieben?</p>"
      "<div style='border:0.35mm dashed #767676;border-radius:1.2mm;height:15mm;padding:1mm 1.6mm;"
      "font-size:8pt;color:#767676;margin-bottom:1.6mm;'>Neu</div>"
      "<div style='border:0.35mm dashed #767676;border-radius:1.2mm;height:15mm;padding:1mm 1.6mm;"
      "font-size:8pt;color:#767676;'>Geblieben</div>",
      key="grau")
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls217_lernende.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
