# -*- coding: utf-8 -*-
from kette_layout import Page, document, PAL
import kette_grafik as I
import ls210_grafik as G

T = 6
pages = []

Page.BAND = ("<b>Rahmen um alles: Was macht das Medium mit der Beziehung?</b> Beziehungen werden "
             "zunehmend über digitale Medien gepflegt und auch aufgebaut (Careum, S. 126). Jede der "
             "sechs Fragen auf diesen Blättern wird an dieselbe Szene gestellt.")
Page.FOOT_L = ("LS 2.10 · Chancen und Risiken sozialer Medien im Betreuungsalltag kennen und danach "
               "handeln · HK c3 (Kind und MmB)")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.gate > .bd p { margin:0 0 1.6mm 0; }
.gate > .bd p:last-child { margin-bottom:0; }
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
.q { font-size:8pt; line-height:1.25; color:#444; }
.q b { color:#222; }
.rueck { background:#fff; border:0.35mm dashed var(--ln); border-radius:1.2mm; padding:1.4mm 1.8mm; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:9.4pt; line-height:1.3; }
.note b { color:var(--dk); }
.cols { display:flex; gap:3mm; }
.cols > .l { flex:1; }
"""

Page.REG = {}


def dw(w):
    return w - 5.6


# ======================= BLATT 1 · ÜBERSICHT ========================
p = Page("grau", "Die ganze Kette auf einen Blick",
         "LS 2.10 · sechs Schritte, eine Weiche, ein Abzweig, eine Klammer · dieses Blatt sagt Ihnen, wo Sie gerade sind",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")


def kach(x, y, w, h, kopf, titel, sub, blatt, key, icon, dashed=False):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.6, ln, 1.9)
    bd = "dashed" if dashed else "solid"
    kopfstil = (f"background:{ln};color:#fff;" if not dashed else f"background:{bg};color:{dk};")
    inner = (f'<div style="{kopfstil}font-size:6.9pt;font-weight:700;padding:.8mm 1.6mm;'
             f'display:flex;justify-content:space-between;"><span>{kopf}</span><span>Blatt {blatt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div style="font-size:8.6pt;font-weight:700;line-height:1.12;color:{dk};">{titel}</div>'
             f'<div style="font-size:7.2pt;line-height:1.2;margin-top:.6mm;color:#444;">{sub}</div></div></div>')
    p.el("", x, y, w, h, inner, key,
         f"border:0.45mm {bd} {ln};border-radius:1.8mm;overflow:hidden;background:#fff;")


p.el("rowlab", 9, 26, 270, 5, "Medien erkennen, einordnen und schützen · hier beschreiben Sie, was ist")
X = [9 + 46 * i for i in range(6)]
R1 = [("SCHRITT 1", "Welche Medienart?", "vier Arten mit Beispielen", 2, "a", "handy"),
      ("SCHRITT 2", "Wer nutzt, wozu?", "Aufgaben und vier Nutzergruppen", 2, "a", "personen"),
      ("SCHRITT 3", "Was sucht die Person?", "Selbstdarstellung, Anschluss", 3, "b", "herz"),
      ("SCHRITT 4", "Chance und Risiko", "beides an einer Szene", 4, "b", "waage"),
      ("SCHRITT 5", "Wo beginnt Cybermobbing?", "und was ist anders als bei Mobbing", 4, "e", "warnung"),
      ("SCHRITT 6", "Was schützt?", "Schutzfaktoren, Unterstützung", 5, "c", "schild")]
for x, (k, t, s, bl, ky, ic) in zip(X, R1):
    kach(x, 31, 40, 32, k, t, s, bl, ky, ic)
for x in X[:-1]:
    p.line([(x + 40.4, 47), (x + 45.6, 47)])

# Weiche W1 haengt zwischen Schritt 2 und 3
p.line([(98, 47), (98, 66)])
p.el("wbar", 9, 67, 270, 15,
     "<b>Weiche 1 · Blatt 3 · zwischen Schritt 2 und 3</b> &nbsp; Worauf achten Sie bei dieser Person "
     "zuerst? <b>Kind:</b> auf die Altersstufe. <b>MmB:</b> auf den Zugang, offen oder erschwert. "
     "Ihre Fachrichtung sagt Ihnen, welchen Ausgang Sie lesen.")

p.el("rowlab", 9, 86, 270, 5, "Wenn es passiert, und zum Schluss")
kach(9, 91, 40, 32, "ABZWEIG A1", "Ernstfall und Folgen", "geht von Schritt 5 ab", 5, "d", "sprechen")
kach(55, 91, 40, 32, "KLAMMER · TEIL 1", "Was ist neu, was geblieben?", "die Leitfrage noch einmal", 6, "f", "lupe")
kach(101, 91, 40, 32, "KLAMMER · TEIL 2", "Aufgabe oder privat?", "Berufsperson, private Nutzung", 6, "f", "waage")
kach(147, 91, 40, 32, "RÜCKBEZUG", "Zurück zu LS 2.09", "Ihre eigene Nutzung", 6, "grau", "kalender", True)
kach(193, 91, 40, 32, "AUSBLICK", "Weiter im Betrieb", "begleiten", 6, "grau", "hand", True)
p.el("tag", 239, 91, 40, 32,
     "<b>CH</b> = Schweizer Quelle<br><b>DE</b> = deutsches Lehrmittel: deutsche Angaben sind nicht "
     "der Schweizer Stand.<br><b>ergänzen</b> = im Material nicht belegt.")

p.raw(9, 128, 270, 36, """
<div style="border:0.4mm solid #999;border-radius:2mm;padding:2.2mm 2.6mm;height:100%;background:#fff;">
  <div style="font-size:9.6pt;font-weight:700;margin-bottom:1.2mm;">So lesen Sie diese Blätter</div>
  <div style="font-size:9.4pt;line-height:1.32;">
  Aneinandergelegt ergeben die Blätter 2 bis 6 eine durchgehende Kette. Farbige Kästen sind Schritte,
  der schwarz umrandete Kasten ist die <b>Weiche</b>: Dort entscheiden Sie, wie es weitergeht.
  Gestrichelte Kästen sind Hinweise, Anschlüsse oder Stellen, an denen noch etwas <b>ergänzt</b> werden
  muss. Über allen Blättern läuft das sandfarbene Band mit dem Rahmen.<br>
  <b>Die Farben:</b> blau wahrnehmen, petrol einordnen, rot Risiken, grün selbst handeln, orange
  Ernstfall, violett Auswertung.<br>
  <b>Eine Szene begleitet Sie durch alle Blätter.</b> <b>Kind:</b> Im Hort zeigt ein Kind einem anderen
  auf dem Handy seiner grossen Schwester ein selbst gedrehtes Video, ein drittes will es weiterschicken.
  <b>MmB:</b> Ein Bewohner zeigt auf dem Smartphone Nachrichten einer Frau, die er nur aus einem Chat
  kennt, und freut sich darüber. Erfunden, ohne Namen: Niemand muss von sich erzählen.</div>
</div>""")

Q = [("Welche Art?", "Welche Art von Medium ist das, und wozu nutzt die betreute Person es?"),
     ("Was sucht sie?", "Dazugehören, gesehen werden, sich ausdrücken?"),
     ("Chance, Risiko?", "Wo liegt hier die Chance, wo das Risiko für die Beziehung?"),
     ("Bedrängt?", "Fühlt sich jemand bedrängt, belästigt oder beleidigt?"),
     ("Was vereinbaren?", "Was kann ich vereinbaren oder einrichten, und was lasse ich der Person?")]
cards = ""
for n, (t, s) in enumerate(Q, 1):
    cards += (f'<div style="flex:1;background:#fff;border:0.45mm solid #1c1c1c;border-radius:1.8mm;'
              f'padding:1.4mm 1.8mm;">'
              f'<div style="font-size:9pt;font-weight:700;line-height:1.1;">{n}. {t}</div>'
              f'<div style="font-size:8pt;line-height:1.2;margin-top:.6mm;">{s}</div></div>')
p.raw(9, 168, 270, 28, f"""
<div style="display:flex;height:100%;gap:2mm;">
  <div style="flex:0 0 40mm;background:#1c1c1c;color:#fff;border-radius:1.8mm;padding:1.6mm 2mm;">
    <div style="font-size:9pt;font-weight:700;line-height:1.1;">Und im Alltag?</div>
    <div style="font-size:7.2pt;line-height:1.2;margin-top:.7mm;">Die Kette ist Ihr Lerngerüst. Im
    Betrieb bleiben Ihnen diese fünf Fragen.</div>
  </div>{cards}
</div>""")
pages.append(p)

def D(svg):
    return f'<div style="margin:0 0 1.8mm 0;">{svg}</div>'


# ============================ BLATT 2 ==============================
p = Page("a", "Medien erkennen",
         "Schritte 1 und 2 · Welche Medienart ist das, und wer nutzt sie wozu?", 2, T)
p.strips(nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

W1_, W2_ = 124, 128
p.box(17, 30, W1_, 132, "Schritt 1 · Lernziel 1",
      "Zu welcher Medienart gehört das Gerät oder Angebot, das die betreuten Personen nutzen?",
      "<p><span class='lbl'>Medium.</span> Über Medien werden Informationen per Ton und Bild von einem "
      "Sender an einen oder mehrere Empfänger übertragen. Jedes Medium ist ein Kommunikationsmittel.</p>"
      "<p><span class='lbl'>Vier Medienarten.</span> Ordnen Sie jedes Gerät oder Angebot einer Art zu:</p>"
      + D(G.dia_medienarten(dw(W1_) - 5.6, "#2E6F9E")) +
      "<p><span class='lbl'>Neue Medien</span> meint seit Mitte der 1990er Jahre alle interaktiven und "
      "digitalen Medien. Jugendliche nutzen heute überwiegend audiovisuelle und interaktive Medien; ein "
      "wesentlicher Bestandteil der interaktiven Medien sind soziale Netzwerke und Nachrichtendienste.</p>"
      "<p class='q'>Quelle: Kinderpflege (2015), S. 538-539, Abb. 7.1 (DE). <b>Kind:</b> Literatur laut "
      "Lehrplan. <b>MmB:</b> Die Literatur laut Lehrplan enthält keine eigene Einteilung, sie gilt hier "
      "auch für MmB. <b>ergänzen:</b> Quelle der Fachrichtung MmB zu den Medienarten.</p>",
      "eine Liste der Medien Ihrer Gruppe, jedes Medium einer der vier Medienarten zugeordnet.",
      icon="handy")

p.box(151, 30, W2_, 132, "Schritt 2 · Lernziel 2",
      "Wer nutzt welche Medien, und wozu?",
      "<p><span class='lbl'>Wozu.</span> Medien informieren, tragen zur Meinungsbildung bei, üben "
      "Kritik und Kontrolle, dienen der Wissensaneignung und der Unterhaltung "
      "(Kinderpflege S. 540, DE).</p>"
      "<p><span class='lbl'>Wer.</span> Careum unterscheidet vier Nutzergruppen (S. 125, CH):</p>"
      + D(G.dia_nutzer(dw(W2_) - 0, "#2E6F9E")) +
      "<p><span class='lbl'>Kind.</span> Neue Medien bedeuten unter anderem Vernetzung, "
      "Stimmungsregulation vor allem durch Musik sowie Nähe und Distanz in Familie und Beziehungen "
      "(Kinderpflege S. 541, DE; die Zusammenfassung nennt S. 542-545).</p>"
      "<p><span class='lbl'>MmB.</span> Moderne Medien wie Computer, Tablet oder Smartphone stehen "
      "Menschen mit Beeinträchtigung bisher nur selten zur Verfügung. Viele Angebote sind für kognitive "
      "Beeinträchtigung zu kompliziert (HEP Band 2, S. 360, DE).</p>",
      "für jede betreute Person Ihrer Gruppe eine Einschätzung: zu welcher Nutzergruppe sie gehört und "
      "wozu sie ihre Medien braucht. Careum S. 125 stellt genau diese Zuordnungsfrage als Auftrag.",
      icon="personen")
p.line([(141, 96), (149, 96)])
p.el("note", 17, 170, 262, 20.5,
     "<b>Eine Szene für alle Blätter.</b> <b>Kind:</b> Im Hort zeigt ein Kind einem anderen auf dem Handy "
     "seiner grossen Schwester ein selbst gedrehtes Video, ein drittes will es weiterschicken. "
     "<b>MmB:</b> Ein Bewohner zeigt auf dem Smartphone Nachrichten einer Frau, die er nur aus einem Chat "
     "kennt, und freut sich darüber. Erfunden, ohne Namen. Halten Sie fest, was Ihnen spontan einfällt, "
     "noch ohne Fachbegriffe; am Schluss (Blatt 6) beantworten Sie dieselbe Frage noch einmal.", "grau")
pages.append(p)

# ============================ BLATT 3 ==============================
p = Page("b", "Bedeutung: für wen und warum",
         "Weiche 1 und Schritt 3 · Worauf achten Sie zuerst, und was sucht die Person mit dem Medium?", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a", nxt="weiter auf Blatt 4 &#8594;", nxt_key="b")

p.gate(17, 30, 66, 104.6, "Weiche 1 · nach Schritt 2",
       "Worauf achten Sie bei dieser Person zuerst?",
       "<p>Welchen Ausgang Sie lesen, sagt Ihre Fachrichtung. Was Sie dort für diese Person festhalten, "
       "zeigt Ihre Einschätzung aus Schritt 2.</p>"
       "<p><b>Kind: Altersstufe.</b> In welcher Altersstufe steht das Kind? (Careum S. 127-128)</p>"
       "<p><b>MmB: Zugang.</b> Ist der Zugang offen oder erschwert, ist die Person Digital Outsider? "
       "(Careum S. 125 und 130)</p>"
       "<p class='q'>Hinweis: Dass Ihre Einschätzung die Fortsetzung steuert, ist im Material nicht belegt.</p>"
       "<div class='take' style='--bg:#EFEFEF;--ln:#1c1c1c;--dk:#1c1c1c;margin:1.5mm 0 0 0;'><b>Sie nehmen mit:</b> Ihr Ausgang für diese Person: bei Kind die Altersstufe, bei MmB, ob der Zugang offen oder erschwert ist, und damit das, worauf Sie zuerst achten.</div>")

p.stop(17, 137.5, 66, 55.5, "Zwei Aussagen zu MmB",
       "<span style='font-size:8.8pt;'>HEP Band 2 S. 360 (DE): Moderne Medien wie Computer, Tablet oder Smartphone stehen Menschen mit "
       "Beeinträchtigung bisher nur selten zur Verfügung. Careum S. 131 (CH, nur im Volltext): Menschen "
       "mit körperlicher Beeinträchtigung nutzen digitale Medien sehr aktiv; nur bei kognitiver "
       "Beeinträchtigung zählt die überwiegende Anzahl zu den digitalen Aussenseitern. Beide Aussagen "
       "gelten, mit Gruppe und Land genannt.</span>",
       key="grau")

KW = 188
dkind = G.dia_altersstufen(78, "#1F7A70")
p.box(92, 30, KW, 72, "Schritt 3 · Lernziel 2 · Kind",
      "Was suchen die betreuten Personen mit dem Medium, und was macht es mit der Beziehung?",
      "<div class='cols'><div class='l'>"
      "<p><span class='lbl'>Kind.</span> Ältere Kinder und Jugendliche zeigen mit digitalen Medien auch "
      "eigene Beiträge; wichtig sind die Reaktionen anderer (Careum S. 126). Beziehungen lassen sich "
      "über soziale Medien oft einfacher pflegen, sie sind dafür eher oberflächlich und wenig verbindlich "
      "(Careum S. 127). Mit zunehmendem Alter lösen Beziehungen in digitalen Netzwerken und zu Gleichaltrigen die Familie zunehmend als Sozialisationsinstanz ab (Careum S. 127).</p>"
      "</div><div style='width:78mm;'>" + dkind + "</div></div>",
      "Kind: Zu einer Szene aus Ihrer Gruppe halten Sie fest, was das Kind sucht: gut dastehen, "
      "akzeptiert und wertgeschätzt werden, dazugehören, Orientierung (Careum S. 126-127).",
      icon="herz")

dmm = D(G.dia_anschluss(78, "#1F7A70")) + D(G.dia_medienkompetenz(78, "#1F7A70"))
p.box(92, 104.5, KW, 89, "Schritt 3 · Lernziel 2 · MmB",
      "Was suchen die betreuten Personen mit dem Medium, und was macht es mit der Beziehung?",
      "<div class='cols'><div class='l'>"
      "<p><span class='lbl'>MmB.</span> Medien sind eine Sozialisationsinstanz: Sie ergänzen "
      "(Kritiker sagen: ersetzen) reale Begegnungen. Beim Chatten geben Nutzende das Recht auf "
      "informelle Selbstbestimmung oft leichtfertig auf (HEP Band 2 S. 50, DE). Die Medienwelt ist eine "
      "Chance, an der Jugendkultur teilzuhaben (S. 51, DE). Medien gestalten kann ein Ausdrucksmittel "
      "sein (S. 361, DE).</p>"
      "<p class='q'><b>ergänzen:</b> Careum ab S. 132 liegt nicht vor. S. 131 nur im Volltext: zu lange "
      "und unverständliche Texte, Passwort und Captcha erschweren den Zugang.</p>"
      "</div><div style='width:78mm;'>" + dmm + "</div></div>",
      "MmB: Zu einer Szene halten Sie fest, was die Person sucht (sozialen Anschluss, mehr "
      "Unabhängigkeit; Careum S. 130) und ob sie dabei Selbstbestimmung preisgibt (HEP Band 2 S. 50).",
      icon="herz")
p.line([(83, 52), (90, 52)], "Kind", 82, 44, 8)
p.line([(83, 120), (90, 120)], "MmB", 82, 112, 8)
pages.append(p)

# ============================ BLATT 4 ==============================
p = Page("b", "Chancen und Risiken",
         "Schritte 4 und 5 · Welche Chance und welches Risiko stecken in der Szene, und wo beginnt Cybermobbing?", 4, T)
p.strips(prev="&#8592; von Blatt 3", prev_key="b", nxt="weiter auf Blatt 5 &#8594;", nxt_key="c")

p.box(17, 40, 130, 146, "Schritt 4 · Lernziel 3",
      "Welche Chance und welches Risiko stecken in dieser Szene für die Beziehung?",
      "<p>Die Nutzung sozialer Medien bietet Chancen, birgt aber auch Risiken (Careum S. 126). "
      "Hier stehen beide nebeneinander:</p>" + D(G.dia_chance_risiko(124.4, "#1F7A70")) +
      "<p><span class='lbl'>Kind.</span> Chancen: Fenster zur Welt, vom Zuschauer zum Handelnden, das "
      "Handy gibt Sicherheit und Zugehörigkeit (Kinderpflege S. 543-545, DE). Grösste Risiken: "
      "Cybermobbing, Verletzung der Privatsphäre, nicht altersgerechte Inhalte, sexuelle Übergriffe, "
      "Folgekosten (Careum S. 128).</p>"
      "<p><span class='lbl'>MmB.</span> Chance: Unabhängigkeit und Selbstbestimmung (Careum S. 130). "
      "Risiko: erschwerter Zugang (Careum S. 130), leichtfertig aufgegebene Selbstbestimmung "
      "(HEP Band 2 S. 50, DE), Mobbing (HEP Band 1 S. 632, DE).</p>"
      "<p class='q'><b>MmB, ergänzen:</b> weitere Risiken für erwachsene Menschen mit Beeinträchtigung. "
      "Ein MmB-Fachtext, der digitale Risiken speziell für erwachsene Menschen mit Beeinträchtigung "
      "behandelt, liegt nicht vor. <b>ergänzen:</b> Careum ab S. 132 liegt nicht vor; S. 131 steht nur im "
      "Volltext, nicht in der Zusammenfassung.</p>"
      "<p class='rueck'><span class='lbl'>Zurück zu Schritt 1 bis 3 auf Blatt 2 und 3:</span> "
      "Sortieren Sie die Szenen, die Sie dort gesammelt haben, jetzt nach Chance und Risiko.</p>",
      "eine Szene aus Ihrer Gruppe mit einer benannten Chance und einem benannten Risiko. Was auf beide "
      "gehört, legen Sie dazwischen und sagen, woran die Beziehung dabei hängt.",
      icon="waage")

p.box(157, 40, 123, 146, "Schritt 5 · Lernziel 3",
      "Wo beginnt Cybermobbing, und was ist anders als bei Mobbing?",
      "<p><span class='lbl'>Cybermobbing</span> liegt vor, wenn mit elektronischen Kommunikationsmitteln "
      "absichtlich und über längere Zeit beleidigende Texte, Bilder oder Filme verbreitet werden, um "
      "jemanden zu verleumden, blosszustellen oder zu belästigen (Jugend und Medien S. 30-31, CH).</p>"
      + D(G.dia_mobbing(117.4, "#A8402F")) +
      "<p><span class='lbl'>Kind.</span> Dazu gehören Happy-Slapping (ein selbst gedrehtes Video einer "
      "Körperverletzung wird weiterverbreitet) und Sexting (Nacktfotos werden verschickt) "
      "(Kinderpflege S. 547, DE).</p>"
      "<p><span class='lbl'>MmB.</span> Mobbing kann zwischen Mitarbeitenden im Team oder zwischen "
      "Betreuenden und Klientel auftreten. Cyber-Mobbing gewinnt im Rahmen sozialer Netzwerke "
      "zunehmend an Bedeutung (HEP Band 1 S. 632, DE). <b>ergänzen:</b> Regeln für Chats im Team.</p>",
      "ein Erkennungssatz für den Alltag: Es beginnt dort, wo sich eine Person bedrängt, belästigt oder "
      "beleidigt fühlt. Die Grenze zu «Spass» ist fliessend.",
      key="e", icon="warnung")
p.line([(147, 110), (155, 110)])
pages.append(p)

# ============================ BLATT 5 ==============================
p = Page("c", "Wenn es passiert, und was schützt",
         "Abzweig A1 und Schritt 6 · Was folgt, was tun Sie im Ernstfall, und was schützt?", 5, T)
p.strips(prev="&#8592; von Blatt 4", prev_key="b", nxt="weiter auf Blatt 6 &#8594;", nxt_key="f")

p.box(17, 37, 130, 136, "Abzweig A1 · geht von Schritt 5 ab",
      "Was folgt, wenn nichts geschieht, und was tun Sie im Ernstfall?",
      D(G.dia_abzweig(124.4, "#C0761E")) +
      "<p><span class='lbl'>Folgen.</span> Verlust von Selbstvertrauen, Angstzustände, Depressionen; für "
      "die mobbende Person strafrechtliche Konsequenzen (Jugend und Medien S. 30-31, CH).</p>"
      "<p><span class='lbl'>Schweizer Recht.</span> Es gibt keinen eigenen Straftatbestand für "
      "Cybermobbing. Je nach Situation kommen in Frage: Art. 180 Drohung, Art. 156 Erpressung, "
      "Art. 181 Nötigung, Art. 174 Verleumdung, Art. 173 Üble Nachrede StGB; Hass: Art. 261bis StGB "
      "(S. 32, CH).</p>" + D(G.dia_ernstfall(124.4, "#C0761E")) +
      "<p class='q'><b>Kind:</b> Die Hinweise der Broschüre richten sich an Kinder, Jugendliche und Eltern. "
      "<b>MmB:</b> <b>ergänzen:</b> Vorgehen im Ernstfall bei erwachsenen Betreuten.</p>",
      "Sie wissen, was folgt, wenn nichts geschieht, und was im Ernstfall zuerst zu tun ist. Wenn in "
      "Schritt 3 oder 4 jemand blossgestellt wird, gilt dieser Abzweig auch.",
      key="d", icon="sprechen")

p.box(157, 37, 123, 136, "Schritt 6 · Lernziel 3",
      "Was schützt, und wo brauchen die betreuten Personen Unterstützung?",
      "<p>Careum nennt vier Schutzfaktoren gegen die Gefahren und drei Bereiche besonderer "
      "Unterstützung (S. 129, CH):</p>" + D(G.dia_schutz(117.4, "#4C8B3F")) +
      "<p class='q'><b>Hinweis:</b> Careum nennt diese Faktoren für Kinder und Jugendliche («Bereitschaft "
      "der Eltern»). Die Zusammenfassung überträgt sie auf beide Fachrichtungen und auf Erwachsene.</p>"
      "<p><span class='lbl'>MmB.</span> Absprachen zu Mediennutzungszeiten; gemeinsam Hilfsfunktionen wie "
      "Lupe oder Maussteuerung einrichten (HEP Band 2 S. 361, DE).</p>"
      "<p class='q'>Handeln im Betrieb: Leistungsziel c3.2.</p>",
      "eine Massnahme für Ihre Gruppe (eine Absprache, eine Einstellung oder ein Gespräch) und ein Satz "
      "dazu, was sie der betreuten Person lässt und was sie begrenzt.",
      key="c", icon="schild")
p.line([(147, 105), (155, 105)])
pages.append(p)

# ============================ BLATT 6 ==============================
p = Page("f", "Auswertung und Anschluss",
         "Klammer in zwei Teilen · Was ist neu, was geblieben, und was ist Ihre Aufgabe als Berufsperson?", 6, T)
p.strips(prev="&#8592; von Blatt 5", prev_key="c")

chips = [("1", "Medienart", "a"), ("2", "Nutzer, Zweck", "a"), ("W1", "Weiche", "grau"),
         ("3", "was sie sucht", "b"), ("4", "Chance, Risiko", "b"), ("5", "Cybermobbing", "e"),
         ("6", "Schutz", "c")]
ch = ""
for n, t, k in chips:
    ln, bg, dk = PAL[k]
    ch += (f'<div style="flex:1;background:{bg};border:0.4mm solid {ln};border-radius:1.4mm;padding:.8mm 1.6mm;'
           f'font-size:8pt;line-height:1.15;color:{dk};"><b>{n}</b> {t}</div>')
p.raw(17, 40, 271, 11,
      '<div style="display:flex;gap:1.6mm;align-items:center;height:100%;">'
      '<div style="flex:0 0 52mm;font-size:8.6pt;font-weight:700;color:#48336C;line-height:1.15;">'
      'Die Klammer benutzt die Schritte 1 bis 6:</div>' + ch + '</div>', "f",
      "border:0.45mm solid #6B4E9E;border-radius:1.8mm;padding:1.2mm 2mm;background:#EDE7F7;")

p.box(17, 57, 131, 90, "Klammer · Teil 1 · alle Schritte",
      "Was ist neu, was ist geblieben?",
      "<p>Beantworten Sie dieselbe Frage wie am Anfang noch einmal, diesmal mit den Begriffen aus allen "
      "sechs Schritten. <b>Kind:</b> der Hort mit dem Video. <b>MmB:</b> der Bewohner mit dem Chat.</p>"
      "<p><span class='lbl'>Die Frage.</span> Beschreiben Sie an der Szene eine Chance und ein Risiko, "
      "die Sie für die Beziehung sehen. Legen Sie Ihre erste und Ihre zweite Antwort nebeneinander.</p>"
      "<p><span class='lbl'>Kind:</span> Selbstdarstellung (Careum S. 126), Privatsphäre (S. 129), Medienart "
      "(Kinderpflege S. 539, DE).<br><span class='lbl'>MmB:</span> sozialer Anschluss (Careum S. 130), "
      "Privatsphäre (S. 129), informelle Selbstbestimmung (HEP Band 2 S. 50, DE).</p>",
      "Ihre zweite Antwort auf die Leitfrage, neben der ersten: eine Chance und ein Risiko, mit "
      "Fachbegriffen benannt.", key="f", icon="lupe")

p.box(157, 57, 131, 90, "Klammer · Teil 2 · Leistungsziel c3.2.2",
      "Was davon ist meine Aufgabe als Berufsperson, was meine private Nutzung?",
      D(G.dia_zweispalten(125.4, "#6B4E9E")) +
      "<p class='q'>Von Ihrem eigenen Handy erzählen müssen Sie dafür nichts. <b>Platz offen:</b> Ob "
      "dieser Teil in LS 2.10 oder in LS 2.09 bearbeitet wird, entscheidet Ihre Lehrperson.</p>",
      "eine Aufteilung in zwei Spalten: links, was an dieser Szene zu Ihrer Aufgabe als Berufsperson "
      "gehört, rechts, was Ihre private Nutzung ist.", key="f", icon="waage")

p.stop(17, 153, 131, 26, "Zurück zu LS 2.09",
       "Was Sie in LS 2.09 über Ihre eigene Nutzung festgehalten haben, ist Ihre Grundlage für die "
       "zweite Spalte. Erzählen müssen Sie davon nichts. <b>ergänzen:</b> Berufskodex als Massstab.",
       key="grau")
p.stop(157, 153, 131, 26, "Weiter im Betrieb: Begleiten",
       "Ihre Massnahme aus Schritt 6 ist der Anfang des Begleitens im Betrieb (Leistungsziel Betrieb "
       "c3.2: begleitet die betreuten Personen in der Nutzung sozialer Medien). Das ist kein Lernziel "
       "der Schule, sondern ein Leistungsziel des Betriebs.", key="grau")
pages.append(p)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_lernende.html", document(pages, CSS_X))
    print("Blätter:", len(pages))
