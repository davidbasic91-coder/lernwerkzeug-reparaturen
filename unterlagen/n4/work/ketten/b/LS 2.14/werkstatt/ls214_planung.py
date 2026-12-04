# -*- coding: utf-8 -*-
"""LS 2.14 Planungsset: Kachelkarte, Tabellen, Lektionen, Weichen, Verbindungen,
Widersprueche, Luecken, K-Stufen, Umstellungen, offene Fragen."""
import re
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 11
pages = []

Page.BAND = ("<b>Rahmen um alles: Das Wohl der betreuten Personen.</b> "
             "Alle Fachpersonen arbeiten auf ein übergeordnetes gemeinsames Ziel hin: das Wohl "
             "beziehungsweise die Lebensqualität der betreuten Personen.")
Page.FOOT_L = "LS 2.14 · Mit Fachpersonen interprofessionell zusammenarbeiten · HK d2 · Lernzielnummern wie in der LS-Notiz"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:6.8pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel .kh { font-size:10.2pt; font-weight:700; line-height:1.14; color:var(--dk); }
.kachel .kt { font-size:8.8pt; line-height:1.22; }
.rowlab { font-size:8.4pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.6mm 2.2mm;
        font-size:9pt; line-height:1.27; }
.wbar b { font-size:9.8pt; }
.tbl { font-size:9.4pt; }
.tbl th { padding:1.5mm 1.9mm; font-size:9pt; }
.tbl td { padding:1.7mm 1.9mm; line-height:1.26; }
.tbl td.c { text-align:center; font-weight:700; font-size:9.6pt; }
.tbl .q { color:#444; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.4mm 2.8mm; font-size:10pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:10.8pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.lst { font-size:11pt; line-height:1.28; }
.lst p { margin:0 0 2.4mm 0; }
.lst b.n { color:var(--dk); }
.mk { font-weight:700; color:#8A5312; }
.tbl.v { font-size:10.6pt; }
.tbl.v th { font-size:10pt; }
"""

ICO = {1: "sprechen", 2: "personen", 3: "lupe", 4: "herz", 5: "schichten"}


def N(p, x, y, w, h, head, body, key="grau"):
    p.el("note", x, y, w, h, f'<div class="nh">{head}</div>{body}', key)


def kachel(p, x, y, w, h, nr, lz, head, txt, lekt, key, icon, label="SCHRITT"):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.4, ln, 1.9)
    nrt = f"{label} {nr}" if nr else label
    inner = (f'<div class="kk"><span>{nrt}</span><span>{lz}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 0 1.6mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div class="kh">{head}</div>'
             f'<div class="kt" style="padding:.5mm 0 0 0;">{txt}</div>'
             f'<div class="kt" style="padding:.8mm 0 0 0;color:{dk};font-weight:700;">{lekt}</div>'
             f'</div></div>')
    p.el("kachel", x, y, w, h, inner, key)


# ---------------------------------------------------------------- Blatt 1: Karte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.14 · fünf Schritte, zwei Weichen, Abzweig und Klammer · "
         "eine Kette für Kind und MmB", 1, T, band=False)
p.el("rowlab", 9, 15, 279, 5,
     "Kette in fünf Schritten · LZ Kind/MmB · K-Stufe · Lektion nach Vorschlag der Planungsübersicht, nicht verbindlich")
KW, KG = 51, 6
X = [9 + i * (KW + KG) for i in range(5)]
K1 = [(1, "LZ 1/1 · K2", "Begriffe unterscheiden",
       "Disziplin gegen Profession, interdisziplinär gegen interprofessionell", "Lektion 1", "a"),
      (2, "LZ 4/4 · K2", "Beispiele aufzählen",
       "Stern mit sechs Berufsgruppen, drei Praxisfälle, Beispiellisten", "Lektion 2", "b"),
      (3, "LZ 2/2 · keine K", "Übersicht im Betrieb",
       "Eigenleistung der Lernenden, Betriebsauftrag", "zwischen Lektion 2 und 3", "b"),
      (4, "LZ 3/3 · K2", "Bedeutung und Ziele",
       "Sinn und Zweck, drei Fragen, Berufskodex, Partizipation", "Lektion 3", "c"),
      (5, "LZ 3/3 · K2", "Anforderungen",
       "Tabelle 3 mit drei Ebenen, Fazit, Rückbezug auf die Fälle", "Lektion 4", "d")]
for x, (nr, lz, h, t, lk, k) in zip(X, K1):
    kachel(p, x, 21, KW, 29, nr, lz, h, t, lk, k, ICO[nr])
for i in (0, 1, 3):
    p.line([(X[i] + KW + 0.4, 35.5), (X[i] + KW + KG - 0.4, 35.5)])

p.el("wbar", 9, 58, 136.5, 19,
     "<b>Weiche 1 · nach Schritt 1 · Lektion 1</b><br>Geht es um Fachwissenschaften oder um Berufe? "
     "Berufe: weiter mit Schritt 2. Beleg Careum HKB D, S. 28. Vorbehalt: Kinderpflege und HEP "
     "ordnen die Wörter anders zu.")
p.el("wbar", 151.5, 58, 136.5, 19,
     "<b>Weiche 2 · nach Schritt 4 · Lektion 3</b><br>Reicht Ihr eigenes Fachwissen für diese "
     "Situation? Beleg nur für die beiden Nein-Ausgänge (Careum S. 29); der Ja-Ausgang ist "
     "<span class='mk'>Vermutung</span>.")

p.el("rowlab", 9, 88, 279, 5, "Abzweig, Klammer und was keine Station ist")
kachel(p, 9, 94, KW, 27, "", "kein LZ", "Wenn es nicht gelingt",
       "Konflikte vorprogrammiert, Teilratschläge (HEP)", "ab Lektion 3", "e", "warnung", label="ABZWEIG")
kachel(p, 9 + KW + KG, 94, KW, 27, "", "gehört zu LZ 3", "Was ist jetzt anders?",
       "Leitfrage zweimal beantworten, Vergleich", "Lektion 1 und 4", "f", "frage", label="KLAMMER")

N(p, 123, 94, 165, 27, "Formentscheid zur Sichtung",
  "Kette; die Fächer-Lesart (vier Themen um das Wohl der betreuten Personen) ist nicht "
  "ausgeschlossen. Zur Wahl steht auch Schritt 3 als begleitender Betriebsauftrag neben der Kette "
  "(vier Stationen 1, 2, 4, 5). Grundfassung: Schritt 3 in der Reihe, ohne Kettenpfeil nach "
  "Schritt 4. Entscheid: David.", "grau")

N(p, 9, 132, 136.5, 50, "So lesen Sie die Kennzeichnung",
  "<b>Beleg:</b> Quelle und Seite so, wie sie die Fachliche Zusammenfassung nennt.<br>"
  "<b>Vermutung:</b> Verbindung, die im Material nicht ausdrücklich steht.<br>"
  "<b>ergänzen:</b> Grundlage fehlt, nichts aus Modellwissen gefüllt.<br>"
  "<b>deutsch:</b> Stelle oder Regelung aus einem deutschen Lehrmittel, kein Schweizer Stand.<br>"
  "<b>K2 (abgeleitet):</b> Die «Ich kann …»-Ziele tragen keine gedruckte K-Stufe. Gedruckt ist nur "
  "K2 beim BFS-Leistungsziel d2.1.1 (SLP Kind S. 68, MmB S. 70). Lernziel 2 hat keine K-Stufe. "
  "K6 wird nie als Ziel gesetzt.", "grau")

N(p, 151.5, 132, 136.5, 50, "Betriebsziel, Lektionen, Stand",
  "<b>Betriebsziel d2.1 (K3):</b> «… führt den Austausch mit anderen Fachpersonen gezielt und "
  "nach Bedarf aus.» Keine Station der Kette; Zuordnung von d2.1.1 zu d2.1 ist "
  "<span class='mk'>Vermutung</span> (LS-Notiz: nicht geprüft).<br>"
  "<b>Lektionen:</b> Kind 4, MmB 4 (LS-Notiz). Vorschlag der Planungsübersicht: eine Lektion je "
  "Abschnitt, Recherche im eigenen Betrieb zwischen der zweiten und dritten Lektion.<br>"
  "<b>Stand:</b> Planungsübersicht 19.10.2026, LS-Notiz 14.11.2026. Kinderpflege- und "
  "HEP-Seiten wurden für den Plan nicht geöffnet; ihre Seitenangaben stammen aus der "
  "Zusammenfassung.", "grau")
pages.append(p)

# ------------------------------------------------------- Tabelle je Schritt
LZ = {
    1: ("<b>1</b> … in Zusammenarbeit mit anderen Lernenden die Begriffe Interdisziplinarität / "
        "Interprofessionalität schriftlich und mündlich erläutern.",
        "<b>1</b> … die Begriffe Interdisziplinarität / Interprofessionalität erläutern."),
    2: ("<b>2</b> … durch selbstständige Recherche eine Übersicht mit typischen Fachstellen für eine "
        "mögliche Kooperation in meinem beruflichen Umfeld erstellen.",
        "<b>2</b> … durch selbstständige Recherche eine detaillierte Übersicht mit typischen "
        "Fachstellen für eine mögliche Kooperation in meinem beruflichen Umfeld erstellen."),
    3: ("<b>3</b> … Bedeutungen, Ziele und Anforderungen der interprofessionellen Zusammenarbeit "
        "erläutern.", "<b>3</b> wortgleich"),
    4: ("<b>4</b> … Beispiele für mögliche Fachstellen/Zusammenarbeitspartner aus meinem "
        "Berufsalltag aufzählen.",
        "<b>4</b> wortgleich bis auf den Schlusspunkt (MmB ohne Punkt)"),
}

ROWS = [
    ("1", "a", LZ[1][0], LZ[1][1], "K2 (abgeleitet)",
     "Disziplin setzt auf Wahrheit und Richtigkeit (Wissenschaft), Profession setzt auf "
     "Wirksamkeit. Interdisziplinär: Zusammenwirken von Fachwissenschaften. Interprofessionell: "
     "partnerschaftliche, rollenspezifische Zusammenarbeit von Berufen mit Austausch von Wissen "
     "und Erfahrungen. <b>Kind:</b> Kooperation, multiprofessionelle Teams. <b>MmB:</b> Abstimmen "
     "unter gemeinsamer Zielperspektive; Transdisziplinarität wird genannt, steht nicht im Lernziel.",
     "Careum HKB D, S. 27, 28; Kind: Kinderpflege, S. 52; MmB: HEP Band 1, S. 651, 655",
     "Sie haben ein Wort für das, was rund um eine betreute Person geschieht, und wissen, worauf "
     "es schaut: interprofessionell auf Berufe und ihre Wirksamkeit, interdisziplinär auf "
     "Fachwissenschaften. Schreiben Sie eine Fassung auf, nennen Sie das Buch dazu."),
    ("W1", "a", "aus Schritt 1", "aus Schritt 1", "keine",
     "Entscheidung über den Begriff, der weiter gilt. Fachwissenschaften: untergeordnete Rolle im "
     "Berufsalltag, nicht weiterverfolgt. Berufe: Normalfall, weiter mit Schritt 2.",
     "Careum HKB D, S. 28 («im Folgenden nur noch» interprofessionell). Vorbehalt: Kinderpflege "
     "S. 52 und HEP S. 651 brauchen die Wörter anders (Widersprüche 1 und 2).",
     "Für Ihren Berufsalltag gilt der Beruf als Ausgangspunkt; das Wort «interprofessionell» "
     "begleitet Sie durch die weiteren Schritte."),
    ("2", "b", LZ[4][0], LZ[4][1], "K2 (abgeleitet)",
     "Stern: betreute Person in der Mitte, sechs Berufsgruppen ringsum, Pfeile in beide Richtungen; "
     "drei Praxisfälle. <b>Kind:</b> Netz um die Kindertageseinrichtung, Tabelle nach Angebotsformen "
     "(<b>deutsch</b>). <b>MmB:</b> Spannweite vom Mediziner bis zum Sozialpädagogen, auch Verwaltung, "
     "Freiwillige; offene Liste.",
     "Careum HKB D, S. 27, 28 (Abb. 1), 30; Kind: Kinderpflege, S. 26, 52 (Abb. 3.7), 267; MmB: HEP "
     "Band 1, S. 652, 653 (Abb. [1])",
     "Sie haben eine Liste der Berufsgruppen und Stellen, die rund um eine betreute Person "
     "vorkommen können, und wissen: Alle tauschen sich mit allen aus, nicht nur mit der betreuten "
     "Person. Welche davon zu Ihrem Betrieb gehören, ist der Auftrag von Schritt 3."),
    ("3", "b", LZ[2][0], LZ[2][1], "keine K-Stufe",
     "Eigene Übersicht, eine Zeile je Stelle oder Funktion: wie sie heisst und woher Sie sie "
     "kennen. <b>Kind:</b> Hort, Kita. <b>MmB:</b> Wohngruppe, Werkstatt, Tagesstruktur; Wortlaut "
     "«detaillierte Übersicht». Keine Namen von Personen. <span class='mk'>ergänzen:</span> Inhalt "
     "liefern die Lernenden.",
     "Zusammenfassung, Abschnitt 2 («Rohmaterial», Eigenleistung); Planungsübersicht: Recherche im "
     "eigenen Betrieb zwischen Lektion 2 und 3 (Betriebsauftrag); keine Fachbuchquelle. Übergang "
     "auf Schritt 4: Reihenfolge, keine Kette; Abhängigkeit <span class='mk'>Vermutung</span> "
     "(Schritt 4 setzt die Übersicht inhaltlich nicht voraus).",
     "Sie haben die erste Zeile Ihrer eigenen Übersicht mit Stelle oder Funktion und Quelle. Die "
     "Übersicht bleibt offen, Sie ergänzen sie später."),
    ("4", "c", LZ[3][0], LZ[3][1], "K2 (abgeleitet), Teil Bedeutung und Ziele",
     "Sinn und Zweck; drei Fragen des Lehrmittels (interessant, spannungsreich, sinnvoll); "
     "Berufskodex Soziale Arbeit (AvenirSocial, 2010) in den zwei Aussagen, die der Fachtext "
     "wiedergibt; Partizipation. <b>Kind:</b> Vernetzung im Sozialraum mit drei Vorteilen; inklusive "
     "Kita (Finanzierung <b>deutsch</b>). <b>MmB:</b> Spannungsfeld Spezialistentum und "
     "Ganzheitlichkeit, Reichweite vom einmaligen Austausch bis zum dauerhaften Team.",
     "Careum HKB D, S. 28, 29, 30; Kind: Kinderpflege, S. 53, 267, 268; MmB: HEP Band 1, S. 652, "
     "653, 655. Anschluss an Schritt 3: nur Reihenfolge (Wer vor Wozu, Leitfrage der Lernsituation "
     "und Zusammenfassung «Ablauf und Reihenfolge»), keine Kette; Abhängigkeit "
     "<span class='mk'>Vermutung</span>. Inhaltlich stützt sich Schritt 4 auf Schritt 2.",
     "Sie können in eigenen Worten sagen, wozu Fachleute zusammenarbeiten (ein gemeinsames Ziel, "
     "Wohl der betreuten Personen) und wo es spannungsreich wird. Zusammenarbeit heisst nicht, dass "
     "alle gleicher Meinung sind, und die betreute Person bringt ihre Anliegen ein."),
    ("W2", "c", "aus Schritt 4", "aus Schritt 4", "keine",
     "Wann ist Zusammenarbeit sinnvoll? Nein, wenn die Situation komplex ist und eine einzelne "
     "Profession sie nicht zielführend bewältigt; nein, wenn eine Abklärung nicht zu Ihren "
     "Kompetenzen gehört. Ja-Ausgang: <span class='mk'>Vermutung</span> (Quelle schweigt).",
     "Careum HKB D, S. 29 («unabdingbar», «allein nicht leisten kann»); Ja-Ausgang: Vermutung",
     "Sie entscheiden, wann Sie andere Fachpersonen beiziehen: bei komplexen Situationen und bei "
     "Abklärungen ausserhalb Ihrer Kompetenzen."),
    ("5", "d", LZ[3][0], LZ[3][1], "K2 (abgeleitet), Teil Anforderungen",
     "Tabelle 3 «Bedingungen erfolgreicher Zusammenarbeit» mit drei Ebenen (strukturell-"
     "organisatorisch, individuell, interpersonell), nicht abschliessend; Fazit: eigene "
     "Kompetenzen kennen, die anderer achten, Handeln transparent machen. <b>Kind:</b> hohe "
     "Kommunikationsbereitschaft und Respekt (S. 52). <b>MmB:</b> vier Anforderungen an die "
     "Fachperson, Haltung (Kooperation stärker als Abgrenzung), zwei Hindernisse (HEP). "
     "<span class='mk'>ergänzen:</span> Teamgespräch, Westermann S. 393 bis 396 liegt nicht vor.",
     "Careum HKB D, S. 30, 31, Aufgabe D2-7 auf S. 32; Kind: Kinderpflege, S. 52; MmB: HEP Band 1, "
     "S. 652, 655",
     "Sie haben eine Auslegeordnung für eine Situation: welche Bedingungen auf den drei Ebenen "
     "schon gegeben sind, welche fehlen und welche Sie selbst ergänzen würden. Die Tabelle ist "
     "nicht abschliessend."),
    ("K", "f", "gehört zu Lernziel 3, kein eigenes Lernziel", "gehört zu Lernziel 3, kein eigenes "
     "Lernziel", "kein eigenes Ziel",
     "Leitfrage der Lernsituation zweimal beantworten: zuerst spontan ohne Fachbegriffe, am Schluss "
     "mit Fachbegriffen; Vergleich, was neu und was geblieben ist. Kein K4, kein Beurteilungsziel.",
     "Zusammenfassung, Abschnitt 4, «Auswerten» (Kind und MmB); Planungsübersicht, Leitfrage",
     "Sie haben zwei Fassungen Ihrer Antwort auf dieselbe Leitfrage und zwei Sätze dazu, was sich "
     "verändert hat. Das zeigt Ihnen, was Sie jetzt benennen können."),
]

HEAD = ('<tr><th style="width:12mm;">Schritt</th>'
        '<th style="width:38mm;">Lernziel Kind (Nr., Wortlaut)</th>'
        '<th style="width:36mm;">Lernziel MmB (Nr., Wortlaut, wo verschieden)</th>'
        '<th style="width:17mm;">K-Stufe</th>'
        '<th style="width:62mm;">Modell, Konzept</th>'
        '<th style="width:46mm;">Beleg (Quelle, Seite)</th>'
        '<th>Übergabe an den nächsten Schritt</th></tr>')


def tabelle(rows):
    out = ['<table class="tbl">', HEAD]
    for nr, key, kind, mmb, k, modell, beleg, ueb in rows:
        ln = PAL[key][0]
        if nr.isdigit():
            icn = I.ico(ICO[int(nr)], 4.0, ln, 1.9)
        elif nr == "K":
            icn = I.ico("frage", 4.0, ln, 1.9)
        else:
            icn = I.ico("weiche", 4.0, "#1c1c1c", 1.9)
        out.append(
            f'<tr><td class="c" style="color:{ln};">{icn}<br>{nr}</td>'
            f'<td>{kind}</td><td>{mmb}</td><td><b>{k}</b></td><td>{modell}</td>'
            f'<td class="q">{beleg}</td><td>{ueb}</td></tr>')
    out.append("</table>")
    return "".join(out)


TAB_H = [0, 0, 0]  # Platzhalter, Hoehen unten gesetzt


def tab_page(nr, title, sub, rows, h):
    q = Page("grau", title, sub, nr, T, band=False)
    q.raw(9, 17, 279, h, tabelle(rows))
    pages.append(q)


tab_page(2, "Schritt für Schritt, Teil 1",
         "Planungsübersicht · Schritte 1 und 2 mit Weiche 1 · Lernziele Kind und MmB mit Wortlaut",
         ROWS[0:3], 143.5)
tab_page(3, "Schritt für Schritt, Teil 2",
         "Planungsübersicht · Schritte 3 und 4 · Übergang 3 auf 4 ist Reihenfolge, keine Kette",
         ROWS[3:5], 123.5)
tab_page(4, "Schritt für Schritt, Teil 3",
         "Planungsübersicht · Weiche 2, Schritt 5 und Klammer", ROWS[5:8], 127)

# ------------------------------------------------- Lektionen, Weichen, Leitfragen
p = Page("grau", "Lektionen, Weichen und Leitfragen",
         "Planungsübersicht · Kind 4 und MmB 4 Lektionen, Vorschlag nicht verbindlich", 5, T, band=False)
p.raw(9, 17, 150, 98, """
<table class="tbl v"><tr><th style="width:16mm;">Lektion</th><th style="width:44mm;">Abschnitt (Planungsübersicht)</th>
<th style="width:30mm;">Schritt</th><th>Kind und MmB</th></tr>
<tr><td class="c">1</td><td>1 Begriffsdefinition</td><td>Schritt 1, Weiche 1</td><td>Einstieg mit der Leitfrage der Lernsituation, spontane erste Fassung (Klammer).</td></tr>
<tr><td class="c">2</td><td>2 Beispiele möglicher Zusammenarbeitspartner</td><td>Schritt 2</td><td>Stern, drei Praxisfälle, Beispiellisten. <b>Kind:</b> Kinderpflege. <b>MmB:</b> HEP Band 1.</td></tr>
<tr><td class="c">zwischen 2 und 3</td><td>Recherche im eigenen Betrieb</td><td>Schritt 3</td><td>Betriebsauftrag, Eigenleistung (<span class='mk'>ergänzen</span> durch die Lernenden).</td></tr>
<tr><td class="c">3</td><td>3 Bedeutung und Ziele</td><td>Schritt 4, Weiche 2</td><td>Sinn und Zweck, drei Fragen, Kodex, Partizipation; Abzweig «Wenn es nicht gelingt» beginnt.</td></tr>
<tr><td class="c">4</td><td>4 Anforderungen</td><td>Schritt 5, Abzweig, Klammer</td><td>Tabelle 3, Fazit; Leitfrage nochmals beantworten (Auswerten).</td></tr>
</table>""")

p.raw(167, 17, 121, 98, """
<table class="tbl v"><tr><th style="width:12mm;">Weiche</th><th>Frage, Ausgänge und Konsequenz</th></tr>
<tr><td class="c">W1</td><td><b>Geht es um Fachwissenschaften oder um Berufe?</b> Fachwissenschaften
(interdisziplinär): untergeordnete Rolle im Berufsalltag (Careum S. 28), wird nicht weiterverfolgt.
Berufe (interprofessionell): Normalfall, weiter mit Schritt 2. Vorbehalt: Kinderpflege und HEP
ordnen die Wörter anders zu, die Weiche gilt für den Careum-Wortgebrauch (Widersprüche 1 und 2).</td></tr>
<tr><td class="c">W2</td><td><b>Reicht Ihr eigenes Fachwissen für diese Situation?</b> Nein, komplexe
Situation, die eine einzelne Profession nicht zielführend bewältigt: Zusammenarbeit, weiter zu
Schritt 5. Nein, Abklärung ausserhalb Ihrer Kompetenzen: andere Fachperson beiziehen (Careum S. 29).
Ja: Quelle schweigt, <span class='mk'>Vermutung</span>: Sie handeln innerhalb Ihrer Kompetenzen.</td></tr>
</table>
<div style="font-size:8pt;line-height:1.25;margin-top:2mm;color:#444;">Weitere Weichen-Kandidaten geprüft
und verworfen: Wahl zwischen Kind- und MmB-Quelle (Quellenfrage, steht als «Kind:»/«MmB:» im Kasten);
ob die betreute Person bei einer Sitzung selbst am Tisch sitzt (kein Material entscheidet, offener
Punkt, siehe Widerspruch 8).</div>""")

N(p, 9, 122, 136.5, 31.5, "Leitfrage Kind (Planungsübersicht)",
  "Bei einer Standortsitzung im Schulhort besprechen zwei externe Fachpersonen, ein Lernender, die "
  "Mutter des Kindes und die Berufsbildnerin die Entwicklung des Kindes im letzten halben Jahr, und "
  "aufgrund der Berichte wird das weitere Vorgehen beschlossen.", "grau")
N(p, 151.5, 122, 136.5, 31.5, "Leitfrage MmB (Planungsübersicht)",
  "Ein Mann möchte an einem Computerkurs teilnehmen und den Weg dorthin ohne Begleitung "
  "bewältigen. Sein Bezugsfachmann Betreuung organisiert eine Sitzung mit der Beiständin, der "
  "behandelnden Neurologin, dem Werkatelierleiter und der Gruppenleiterin, damit gemeinsam eine "
  "für alle stimmige Lösung gefunden wird.", "grau")
N(p, 9, 155.5, 279.5, 22, "Beide Fachrichtungen dann (Planungsübersicht)",
  "«Wer gehört hier zur Zusammenarbeit, wozu tun die Beteiligten das gemeinsam, und was muss "
  "gegeben sein, damit sie gelingt?»<br>Auf den Lernendenblättern stehen beide Fälle, kein "
  "Personenname aus dem Lehrmittel (Careum nennt für die Fälle Namen).", "grau")
pages.append(p)


# ------------------------------------------------------------ Verbindungen
VER = [
    ("Schritt 1 (LZ 1) → W1", "Weiche",
     "Careum HKB D, S. 28: «im Folgenden nur noch der Begriff interprofessionelle Zusammenarbeit», "
     "weil sie im Berufsalltag den Normalfall bildet. Vorbehalt: Kinderpflege S. 52 und HEP S. 651 "
     "brauchen die Wörter anders (Widersprüche 1 und 2).",
     "Für Ihren Berufsalltag gilt der Beruf als Ausgangspunkt, das Wort «interprofessionell» begleitet "
     "Sie weiter."),
    ("W1 → Schritt 2 (LZ 4)", "Kette",
     "Careum HKB D, S. 27 (der Begriff nennt schon Berufe als Beispiele); Zusammenfassung «Ablauf und "
     "Reihenfolge»: Schritt 1 gibt die Wörter, Schritt 2 füllt sie mit Berufsgruppen. Ob die "
     "Kette-Prüffrage streng bestanden wird (Schritt 2 liesse sich auch ohne die Wörter bearbeiten), "
     "ist nicht abschliessend geprüft: <span class='mk'>ungeprüft</span>.",
     "Mit dem Wort im Kopf zählen Sie jetzt auf, wer konkret dazugehören kann."),
    ("Schritt 2 (LZ 4) → Schritt 3 (LZ 2)", "Kette",
     "Zusammenfassung, Abschnitt 2: «liefern diese Listen das Rohmaterial» für die Übersicht; "
     "Planungsübersicht: Recherche im eigenen Betrieb zwischen der zweiten und der dritten Lektion.",
     "Aus den Beispiellisten wählen Sie aus, was in Ihrem Betrieb vorkommt, und halten es in Ihrer "
     "Übersicht fest."),
    ("Schritt 3 (LZ 2) → Schritt 4 (LZ 3, Teil 1)", "Reihenfolge, keine Kette",
     "Belegt ist nur die Reihenfolge Wer vor Wozu (Leitfrage der Lernsituation; Zusammenfassung "
     "«Ablauf und Reihenfolge»). Die Kette-Prüffrage ist mit Nein zu beantworten: Schritt 4 ist ohne "
     "die eigene Betriebsübersicht bearbeitbar, die Abhängigkeit ist <span class='mk'>Vermutung</span>. "
     "Darum kein Kettenpfeil. Alternative: Schritt 3 als begleitender Betriebsauftrag neben der Kette.",
     "Sie wissen jetzt, wer rund um eine betreute Person dazugehören kann, und fragen, wozu diese "
     "Menschen zusammenarbeiten. (Gestützt auf Schritt 2, nicht auf die eigene Übersicht aus Schritt 3.)"),
    ("Schritt 4 → W2", "Weiche",
     "Careum HKB D, S. 29: «unabdingbar», wenn eine einzelne Profession komplexe Situationen nicht "
     "zielführend bewältigen kann; Abklärungen, die die Fachperson Betreuung allein nicht leisten "
     "kann. Ja-Ausgang: <span class='mk'>Vermutung</span> (Quelle schweigt); belegt sind nur die "
     "beiden Nein-Ausgänge.",
     "Sie entscheiden, wann Sie andere Fachpersonen beiziehen."),
    ("W2 → Schritt 5 (LZ 3, Teil 2)", "Kette",
     "Careum HKB D, S. 30: «Wie bereits oben beschrieben, steht das Wohl der betreuten Personen im "
     "Fokus»; «Wie kann nun eine Zusammenarbeit … gelingen?»",
     "Wenn Zusammenarbeit nötig ist, fragen Sie, was dafür gegeben sein muss."),
    ("Schritt 5 → Schritt 2", "Rückbezug",
     "Careum HKB D, S. 31, Auftrag D2-20: Die Bedingungen der Tabelle werden am Fall von S. 30 "
     "geprüft. Beleg am Volltext (Textebene), nicht in der Zusammenfassung ausgewertet.",
     "Die Fälle aus Schritt 2 sind jetzt Ihr Prüfstein: Sie legen die drei Ebenen an eine Sitzung an, "
     "die Sie schon kennen."),
    ("Schritt 4 → Schritt 1", "Rückbezug, <span class='mk'>Vermutung</span>",
     "«ergänzen sich und stehen nicht nur additiv nebeneinander» (Careum S. 27) und «gegenseitige "
     "Ergänzung rund um eine betreute Person» (Careum S. 29). MmB: Spezialistentum gegen "
     "Ganzheitlichkeit (HEP S. 652 bis 653) als Gegenstück.",
     "Was Sie in Schritt 1 als Ergänzung der Berufe kennengelernt haben, bekommt jetzt einen Zweck."),
    ("Schritt 5 → Schritt 4", "Rückbezug, <span class='mk'>Vermutung</span>",
     "Die Gründe für Konflikte (Erwartungen und Hintergründe nicht transparent, Sichtweisen nicht "
     "angehört, Macht ausgespielt; Careum S. 29) treffen auf die Bedingungen der interpersonellen "
     "Ebene und das Fazit mit Transparenz (Careum S. 31). Gemeinsam belegt ist nur das Wort "
     "«transparent».",
     "Die Bedingungen der Tabelle sind die Gegenseite der Spannungen aus Schritt 4."),
    ("Schritt 4 und 5 → «Wenn es nicht gelingt»", "Abzweig",
     "Careum HKB D, S. 29: «Konflikte sind vorprogrammiert». MmB: HEP Band 1, S. 653, Mutter erhält "
     "unterschiedliche, einander widersprechende Ratschläge. Kein eigenes Lernziel. Randverweis auf "
     "HK A5 (Position am Seitenbild nicht geprüft).",
     "Wenn Bedingungen fehlen, entstehen Konflikte oder die betreute Person bleibt mit Teilratschlägen "
     "allein. Sie erkennen das früh."),
    ("Schritte 1 bis 5 → Klammer (Leitfrage)", "Klammer",
     "Zusammenfassung, Abschnitt 4, «Auswerten»: dieselbe Leitfrage am Anfang und im Abschnitt 4 "
     "nochmals; Planungsübersicht, Leitfrage der ganzen Lernsituation.",
     "Sie vergleichen Ihre erste und Ihre zweite Antwort und halten fest, was neu ist."),
    ("Schritt 5 und Schritt 1 → Betriebsziel d2.1 (K3)", "keine Station",
     "<span class='mk'>Vermutung</span>: BFS-Ziel d2.1.1 (K2) liegt unter dem Betriebsziel d2.1 (K3); "
     "die LS-Notiz nennt die Zuordnung «nicht geprüft».",
     "nicht auf den Blättern; nur im Planungsset als Randnotiz"),
]


def ver_tab(rows):
    out = ['<table class="tbl v"><tr><th style="width:42mm;">Ziel A → Ziel B</th>'
           '<th style="width:30mm;">Typ</th><th>Beleg (Quelle, Seite) oder Vermutung</th>'
           '<th style="width:74mm;">Übergabesatz</th></tr>']
    for a, t, b, u in rows:
        out.append(f'<tr><td><b>{a}</b></td><td>{t}</td><td class="q">{b}</td><td>{u}</td></tr>')
    out.append("</table>")
    return "".join(out)


p = Page("grau", "Verbindungen, Teil 1",
         "Planungsübersicht · Typ jeder Verbindung mit Beleg oder Vermutung", 6, T, band=False)
p.raw(9, 17, 279, 134.5, ver_tab(VER[0:6]))
pages.append(p)
p = Page("grau", "Verbindungen, Teil 2",
         "Planungsübersicht · Rückbezüge, Abzweig, Klammer und Betriebsziel", 7, T, band=False)
p.raw(9, 17, 279, 111, ver_tab(VER[6:12]))
pages.append(p)

# ------------------------------------------------------------ Widersprueche
WID = [
    "<b class='n'>1 · Heilpädagoge: interprofessionell oder interdisziplinär?</b> Careum HKB D, S. 27 "
    "nennt Psychologin und Heilpädagoge als Beispiele für interprofessionelle Zusammenarbeit; "
    "Kinderpflege, S. 52 nennt Heilpädagogen und Logopäden als verwandte Berufsgruppen (Disziplinen) "
    "und spricht von interdisziplinärem Arbeiten oder multiprofessionellen Teams. Zwischen Careum und "
    "Kinderpflege (Kind). Umgang: beide Fassungen nebeneinander mit Buchangabe, nicht entschieden.",
    "<b class='n'>2 · Interdisziplinär nach Careum und nach HEP.</b> Careum S. 27: Zusammenwirken "
    "unterschiedlicher Fachwissenschaften; HEP Band 1, S. 651: das eigene Arbeitsverhalten mit dem "
    "Vorgehen anderer Berufsgruppen unter einer gemeinsamen Zielperspektive abstimmen, laut Fachtext "
    "«enger». Zwischen Careum und HEP (MmB). Umgang: beide Fassungen mit Buchangabe.",
    "<b class='n'>3 · Ein Begriff oder zwei.</b> Das Lernziel nennt beide Begriffe, Careum S. 28 "
    "verwendet ab dort «nur noch» interprofessionell; Kinderpflege und HEP gebrauchen weiter "
    "«interdisziplinär» und «multiprofessionell». Umgang: W1 bleibt, die Unterscheidung wird in "
    "Schritt 1 geübt und kommt in der Klammer wieder.",
    "<b class='n'>4 · Transdisziplinarität.</b> HEP Band 1, S. 655 nennt den Begriff als teilweise "
    "vorgezogen; das MmB-Lernziel nennt ihn nicht, und der Fachtext sagt nicht, von wem. Umgang: im "
    "Kasten von Schritt 1 als «wird genannt, nicht im Lernziel», nicht erläutert.",
    "<b class='n'>5 · Hauptunterschied mit Vorbehalt.</b> Careum S. 27 schreibt «liegt wohl in der "
    "unterschiedlichen Betrachtungsweise» (am Seitenbild gesehen); die Fachliche Zusammenfassung gibt "
    "den Satz ohne «wohl» wieder. Umgang: auf dem Blatt «liegt wohl»; Hinweis an die "
    "Zusammenfassung zur Prüfung, nichts geändert.",
    "<b class='n'>6 · Spezialistentum und Ganzheitlichkeit.</b> HEP S. 652 bis 653 stellt die Gefahr "
    "des «Fachidiotentums» der Gefahr eines nur vorgeblich ganzheitlichen Anspruchs gegenüber, ohne "
    "sich zu entscheiden. Innerhalb von HEP (MmB). Umgang: als Spannung stehen lassen, keine Mitte "
    "behaupten.",
    "<b class='n'>7 · Kooperation und Eigenständigkeit.</b> HEP S. 655: Die Bereitschaft zur "
    "Kooperation muss stärker sein als das Bedürfnis nach Abgrenzung; ebenfalls S. 655: Beiträge der "
    "Berufe dürfen ihre eigenständige Bedeutung nicht verlieren. Innerhalb von HEP (MmB); die "
    "Zusammenfassung nennt es «scheinen sich zu widersprechen». Umgang: beide Sätze nebeneinander in "
    "Schritt 5.",
    "<b class='n'>8 · Wer sitzt am Tisch?</b> Beim Computerkurs nennt Careum S. 28 vier Personen und "
    "sagt nicht, ob der Mann selbst dabei ist; beim Zeltfall (S. 30) ist die betreute Frau "
    "ausdrücklich Teil des Gesprächs; Partizipation (S. 30) verlangt, die betreute Person "
    "einzubeziehen, ohne zu sagen, ob dafür ein Platz am Tisch nötig ist. Innerhalb von Careum. "
    "Umgang: offen lassen, als Frage im Alltag.",
    "<b class='n'>9 · Zählung der wortgleichen Ziele in der LS-Notiz.</b> Die LS-Notiz schreibt "
    "«wortgleich 2»; nach Wortlaut ist Ziel 3 wortgleich und Ziel 4 bis auf den Schlusspunkt gleich, "
    "die Zusammenfassung nennt Unterschiede nur bei Ziel 1 und 2. Zwischen LS-Notiz und "
    "Zusammenfassung, nicht entschieden. Umgang: Die Tabelle folgt dem Wortlaut.",
    "<b class='n'>10 · Interner Querverweis im Careum-Band.</b> Aufgabe D2-7 (S. 32) verweist auf die "
    "Tabelle mit «vgl. Kap. 1.1»; die Tabelle steht in Kap. 2.4 (S. 30 bis 31). Beleg am Volltext "
    "(Textebene), nicht am Seitenbild geprüft. Umgang: kein Kapitelverweis auf den Blättern, nur "
    "Seiten.",
]


def lst(items):
    return '<div class="lst">' + "".join(f"<p>{t}</p>" for t in items) + "</div>"


p = Page("grau", "Widersprüche im Material",
         "Planungsübersicht · zehn Widersprüche mit Umgang, keiner geglättet", 8, T, band=False)
p.raw(9, 17, 136.5, 122.5, lst(WID[0:5]))
p.raw(151.5, 17, 136.5, 122.5, lst(WID[5:10]))
pages.append(p)

# ------------------------------------------------------------ Luecken
LUE = [
    "<b class='n'>1 · Westermann S. 393 bis 396 (MmB) fehlt.</b> «Gespräche mit dem pädagogischen "
    "Team», im SLP als Literatur vorgesehen, Buch liegt nicht vor, kein Ersatz im Ordner. Gehört zu "
    "Schritt 5. <span class='mk'>ergänzen</span> (Zeile bei Schritt 5, Lernendenblatt 5 mit Vermerk).",
    "<b class='n'>2 · Fachstellen-Übersicht ist Leistung der Lernenden.</b> Steht in keiner Quelle "
    "und kann dort nicht stehen. Lernendenblatt 3: leere Tabelle «Stelle oder Funktion · woher ich "
    "sie kenne». <span class='mk'>ergänzen</span> (durch die Lernenden).",
    "<b class='n'>3 · Deutsche Stellen ohne Schweizer Entsprechung.</b> Jugendamt, Gesundheitsamt, "
    "Sozialamt, Frühförderstelle, schulvorbereitende Einrichtung, mobiler sonderpädagogischer Dienst "
    "(Kinderpflege S. 52); Berufsbezeichnungen der Tabelle 1.6 (Kinderpfleger, "
    "Heilerziehungspfleger, Sozialassistent, Altenpfleger); Finanzierung nach «Gesetzen der "
    "Bundesländer» (S. 267); MDK und WfbM (HEP S. 652 bis 653, Langformen stehen dort nicht); "
    "Early-Excellence-Konzept (HEP S. 654). Alles <b>deutsch</b>. <span class='mk'>ergänzen</span>. "
    "Blatt 3: Vermerk «deutsch» und der Satz, die Schweizer Entsprechung gehöre in die Recherche; die Berufe der Tabelle 1.6 stehen ebenfalls mit «deutsch» und «ergänzen».",
    "<b class='n'>4 · Berufskodex Soziale Arbeit: Wortlaut nicht in den Quellen.</b> Der Fachtext "
    "gibt nur zwei Aussagen wieder (Careum S. 30). Blatt 4 zeigt nur diese. "
    "<span class='mk'>ergänzen</span>: Wortlaut des Kodex.",
    "<b class='n'>5 · Fussnoten und Literaturverzeichnis des Careum-Bandes fehlen</b> (zum Beispiel "
    "«Wider» auf S. 30). <span class='mk'>ergänzen</span>; auf dem Blatt keine Nennung des Namens "
    "als Beleg.",
    "<b class='n'>6 · Offen im Material, nicht beantwortet.</b> Wer sorgt für die Bedingungen der "
    "ersten Ebene? Was umfasst Konfliktfähigkeit? Wer entscheidet bei verschiedenen Vorschlägen (HEP "
    "S. 655 stellt die Frage, beantwortet sie nicht)? Wo endet Einbringen, wo beginnt "
    "Machtausspielen? Blatt 6 (Kasten «Noch offen im Lehrmittel»): als offene Fragen, ohne Antwort, aufgenommen sind Konfliktfähigkeit (S. 31) und die Bedingungen der ersten Ebene (S. 30); Blatt 5 und 6: Wer bestimmt, Einbringen gegen Macht, am Tisch.",
    "<b class='n'>7 · Keine eigene K-Stufe bei den «Ich kann …»-Zielen.</b> Gedruckt ist nur K2 beim "
    "Leistungsziel d2.1.1 (SLP Kind S. 68, MmB S. 70). Lernziel 2 steht unter d2.1.1, bekommt in der "
    "Zusammenfassung aber keine Stufe. Lernendenblätter: ohne K-Angabe, bis David entscheidet "
    "(Entscheid vom 24.10.2026: Lernende erfahren den Zielwortlaut mit K-Stufe).",
    "<b class='n'>8 · Careum S. 26 liegt im Volltext, ist aber nicht ausgewertet.</b> Auftrag D2-15 "
    "und Anfang des Standortsitzungs-Falls mit sensiblen Hintergrundangaben; ausserhalb der "
    "SLP-Spanne 27 bis 31. <span class='mk'>Auswertung offen</span>; Blatt: Fall ohne diese "
    "Hintergründe.",
    "<b class='n'>9 · Buchabbildungen nicht nachgezeichnet</b> (Careum Abb. 1, Kinderpflege Abb. 3.7 "
    "und Netzgrafik S. 267, HEP S. 652 und Abb. [1] S. 653). Blatt 3 trägt eine eigene "
    "schematische Darstellung nach der Textbeschreibung und verweist auf Careum S. 28; Freigabe "
    "dieser Zeichnung steht bei David aus.",
    "<b class='n'>10 · Kinderpflege S. 27 (Tab. 1.7)</b> trägt kein Unterrichtsthema, "
    "<b class='n'>Kinderpflege S. 26:</b> Tab. 1.6 verwendet; der Absatz zum "
    "Rechtsanspruch auf einen Betreuungsplatz (deutsches Recht) nicht verwendet.",
    "<b class='n'>11 · Careum-Deckblatt der Sammel-PDF:</b> falsche LS-Nummer («LS 2.13») und "
    "falscher Verlag («Cornelsen»); gedruckte Seiten tragen «Careum Verlag». Auf den Blättern gilt "
    "Careum Verlag.",
]
p = Page("grau", "Lücken: was als «ergänzen» steht",
         "Planungsübersicht · elf Lücken, nichts aus Modellwissen gefüllt", 9, T, band=False)
p.raw(9, 17, 136.5, 140, lst(LUE[0:5]))
p.raw(151.5, 17, 136.5, 140, lst(LUE[5:11]))
pages.append(p)

SRC = [
    "<b class='n'>Careum HKB D (2021)</b>, Handlungskompetenz D2, Kapitel 2.2 bis 2.4, gedruckte Seiten "
    "27 bis 32 (S. 31 zusätzlich als Nachschnitt). Hauptquelle für beide Fachrichtungen, Schweizer "
    "Lehrmittel, Bildscan ohne Textebene (Tresor: Volltext HKB D S. 27 bis 32, belegt 26 bis 33).",
    "<b class='n'>Kinderpflege (2015), Berufsfeld Sozialpädagogik</b> (Fachrichtung Kind, deutsch): "
    "S. 26 (Tab. 1.6 benutzt, S. 27 nicht), S. 52 (Abb. 3.7), S. 53, S. 267 bis 268.",
    "<b class='n'>HEP Band 1 (2022)</b> (Fachrichtung MmB, deutsch): S. 651, S. 652 bis 655.",
    "<b class='n'>Westermann (2021)</b>, Pädagogik/Psychologie für die sozialpädagogische "
    "Erstausbildung, S. 393 bis 396 (MmB): Buch liegt nicht vor, <span class='mk'>ergänzen</span>.",
    "<b class='n'>Schullehrplan BKU1 vG</b> Berufsfachschule Basel: Kind S. 68, MmB S. 70.",
    "<b class='n'>Fachliche Zusammenfassung LS 2.14</b> und <b class='n'>Planungsübersicht</b> "
    "(Stand 19.10.2026), LS-Notiz «LS 2.14» (Stand 14.11.2026), Abfolgeplan vom 15.11.2026.",
]

# ------------------------------------------------------------ K-Stufen, Umstellungen
KST = [
    "<b class='n'>Abfolge.</b> Schritt 1 K2 (abgeleitet), Schritt 2 K2 (abgeleitet), Schritt 3 ohne "
    "K, Schritt 4 K2 (abgeleitet), Schritt 5 K2 (abgeleitet), Klammer ohne eigenes Ziel. Kein K1, "
    "K3, K4, K5 oder K6 gedruckt; höchste Stufe K2. Das Raster der Skill greift nur teilweise; die "
    "Staffelung beruht auf Handlungslogik und Leitfrage.",
    "<b class='n'>1 · Kein K4 in der Mitte, keine K4-Klammer.</b> Die Klammer ist die "
    "Leitfrage-Rückschau zu LZ 3 (K2). Kein K4 erfunden.",
    "<b class='n'>2 · LZ 4 («aufzählen») nach LZ 1.</b> Der Operator steht in den Operatoren des "
    "Tresors nicht; die Nähe zu «Nennen» ist Vermutung. Ausgewiesen als «K2 (abgeleitet aus "
    "d2.1.1)»; Beispiele nach Begriffen ist fachlich zwingend.",
    "<b class='n'>3 · LZ 2 («erstellen») ohne K-Stufe, mitten in der Reihe.</b> Der Verbtyp deutet "
    "auf Produzieren (Vermutung für K3), gedruckt ist nichts. Weder K2 noch K3 behauptet; Anspruch "
    "laut Zusammenfassung höchstens eine erste Zeile (formativ, ohne Note).",
    "<b class='n'>4 · K3 ohne K2-Grundlage, K1 nach K3:</b> nicht vorhanden.",
    "<b class='n'>5 · Betriebsziel d2.1 (K3)</b> liegt über dem BFS-Ziel (K2): Anschluss in den "
    "Betrieb, keine Station; Verbindung ist Vermutung. Nur im Planungsset.",
    "<b class='n'>6 · K-Stufe auf den Lernendenblättern.</b> Die Skill verbietet sie, Davids "
    "Entscheid vom 24.10.2026 lässt die Lernenden den Zielwortlaut mit K-Stufe erfahren. Gedruckt ist "
    "d2.1.1 mit K2. Optionen: (a) d2.1.1 mit K2 zeigen, (b) Lernziele mit «K2 (abgeleitet)», (c) "
    "keine Angabe. <b>Dieses Set baut (c)</b>; Entscheid bei David.",
]
UMS = [
    "<b class='n'>1 · LZ 4 von Position 4 auf Position 2.</b> Das Ausbildungsprogramm BFS und die "
    "Abschnitte der Zusammenfassung führen Begriffsdefinition, Beispiele, Bedeutung und Ziele, "
    "Anforderungen; die Leitfrage fragt Wer, Wozu, Was muss gegeben sein. Das Ausbildungsprogramm "
    "trägt in der LS-Notiz den Vermerk «Zuordnung zur LS nicht geprüft»; die Reihenfolge stützt sich "
    "auf die Zusammenfassung.",
    "<b class='n'>2 · LZ 2 von Position 2 auf Position 3, hinter LZ 4.</b> Die Beispiellisten sind das "
    "Rohmaterial für die eigene Übersicht; die Planungsübersicht legt die Recherche zwischen die "
    "zweite und dritte Lektion.",
    "<b class='n'>3 · LZ 3 auf zwei Schritte verteilt (4 und 5).</b> Das Lernziel trägt zwei "
    "Unterrichtsthemen und zwei Lektionen. Keine Streichung: Der Wortlaut bleibt ungeteilt, beide "
    "Schritte tragen Nummer 3.",
    "<b class='n'>4 · Careum-Fälle vorgezogen.</b> Im Lehrmittel hängt der Computerkurs an «Sinn und "
    "Zweck» (S. 28) und der Zeltfall an den Bedingungen (S. 30); hier dienen die Fälle als Material "
    "für Schritt 2 und kommen in Schritt 5 als Rückbezug zurück.",
    "<b class='n'>5 · Berufskodex und Partizipation in Schritt 4.</b> Careum führt sie im Kapitel 2.4 "
    "(S. 30) zusammen mit Tabelle 3; die Zusammenfassung ordnet sie Abschnitt 3 zu. Der Plan folgt der "
    "Zusammenfassung.",
]
p = Page("grau", "K-Stufen und Umstellungen",
         "Planungsübersicht · Warnsignale der K-Stufen-Prüfung, Umstellungen gegenüber der Ausgangsreihenfolge",
         10, T, band=False)
p.el("rowlab", 9, 15, 136.5, 5, "K-Stufen-Prüfung")
p.raw(9, 21, 136.5, 113, lst(KST))
p.el("rowlab", 151.5, 15, 136.5, 5, "Umstellungen (Ausgangsreihenfolge LZ 1, 2, 3, 4)")
p.raw(151.5, 21, 136.5, 113, lst(UMS))
p.el("rowlab", 9, 137, 279, 5, "Quellen der Lernsituation")
p.raw(9, 142, 279, 51, lst(SRC))
pages.append(p)

# ------------------------------------------------------------ Offene Fragen
OFF = [
    "<b class='n'>1 · Formentscheid Kette oder Fächer,</b> dazu: Schritt 3 als Schritt in der Reihe "
    "ohne Kettenpfeil nach Schritt 4 (Grundfassung, so gebaut) oder als begleitender Betriebsauftrag "
    "neben der Kette.",
    "<b class='n'>2 · K-Stufe auf den Lernendenblättern:</b> Skill-Regel und Davids Entscheid vom "
    "24.10.2026 widersprechen sich. Optionen (a) d2.1.1 mit gedrucktem K2, (b) Lernziele mit «K2 "
    "(abgeleitet)», (c) keine Angabe. Gebaut ist (c).",
    "<b class='n'>3 · Eigene Darstellung des Careum-Sterns (Abb. 1) auf Blatt 3:</b> als "
    "schematische Zeichnung nach der Beschreibung, mit dem Vermerk «eigene Darstellung», oder nur als "
    "Verweis auf S. 28? Gebaut ist die Zeichnung.",
    "<b class='n'>4 · Schweizer Entsprechungen der deutschen Stellen</b> (Lücke 3): nur David kann "
    "sie liefern oder festlegen, dass die Lernenden sie recherchieren (so steht es auf Blatt 3).",
    "<b class='n'>5 · Westermann S. 393 bis 396 (MmB):</b> beschaffen oder als Lücke stehen lassen? "
    "Auf Blatt 5 steht sie sichtbar als «ergänzen» (der Plan wollte für das Lernendenblatt keine "
    "Zeile; sichtbar gemacht, weil Lücken auf dem Blatt gekennzeichnet werden sollen).",
    "<b class='n'>6 · Careum S. 26 (Aufträge D2-15 bis D2-17) und S. 32 (Aufgaben D2-5 bis D2-8)</b> "
    "ausserhalb der SLP-Spanne: für Schritt 3 und 5 auswerten oder weglassen? Verwendet ist nur "
    "Auftrag D2-20 (S. 31) und Aufgabe D2-7 (S. 32, nicht abschliessende Tabelle).",
    "<b class='n'>7 · LS-Notiz «wortgleich 2»</b> gegen den Wortlaut (Widerspruch 9): im Tresor "
    "korrigieren oder so lassen?",
]
UNG = [
    "Kinderpflege- und HEP-Seiten und -Inhalte: nicht geöffnet, Belege stehen so, wie die "
    "Zusammenfassung sie nennt.",
    "K-Stufen: nicht gedruckt, «K2 (abgeleitet)» aus der Zusammenfassung übernommen; Lernziel 2 "
    "ohne Stufe.",
    "Careum-Randverweise auf HK A1, A3, A4, A5, C1: aus der Textebene, Position am Seitenbild nicht "
    "geprüft (Blatt 6).",
    "Careum S. 26 und S. 32: nur am Volltext gelesen. Rückbezug Schritt 5 auf Schritt 2 (Auftrag "
    "D2-20, S. 31) ebenfalls nur am Volltext.",
    "Vermutungen: Ja-Ausgang von W2, Rückbezüge 4 auf 1 und 5 auf 4, Übergabe Schritt 3 auf 4 "
    "(Reihenfolge belegt, Inhalt Vermutung), Verbindung zum Betriebsziel d2.1 (K3); ob W1 zu "
    "Schritt 2 die Kette-Prüffrage streng besteht, ist nicht abschliessend geprüft.",
    "Fachliche Zusammenfassung und Planungsübersicht sind Textfassungen; das Seitenbild der "
    "Literaturdateien ist nur für Careum S. 27 und S. 28 gesehen.",
]
p = Page("grau", "Offene Fragen und was ungeprüft ist",
         "Planungsübersicht · sieben Fragen an David, ungeprüfte Stellen", 11, T, band=False)
p.el("rowlab", 9, 15, 136.5, 5, "Offene Fragen an David")
p.raw(9, 21, 136.5, 112.5, lst(OFF))
p.el("rowlab", 151.5, 15, 136.5, 5, "Ungeprüft")
p.raw(151.5, 21, 136.5, 80.5, '<div class="lst">' + "".join(f"<p>· {t}</p>" for t in UNG) + "</div>")
N(p, 151.5, 107, 136.5, 50, "Entscheide im Set, die bei David liegen",
  "<b>Schritt 3 in der Reihe</b> (gebaut) statt als Betriebsauftrag neben der Kette.<br>"
  "<b>Lernendenblätter ohne K-Angabe</b> (gebaut, Option c).<br>"
  "<b>Kette</b> statt Fächer (gebaut, Fächer-Lesart nicht ausgeschlossen).<br>"
  "<b>Eigene Sternzeichnung</b> auf Blatt 3 mit Vermerk «eigene Darstellung».<br>"
  "<b>Westermann</b> sichtbar als «ergänzen» auf Blatt 5.<br>"
  "<b>Sprungmarken</b> (Randverweise) auf Blatt 6, Position am Seitenbild ungeprüft.<br>"
  "Keine Daten von Lernenden, keine Personennamen aus dem Lehrmittel auf den Lernendenblättern.",
  "grau")
N(p, 9, 140, 136.5, 22.5, "Hinweis zu Namen und Daten",
  "Auf den Lernendenblättern stehen keine Personennamen aus dem Lehrmittel (Careum nennt für die "
  "drei Praxisfälle Namen) und keine Daten von Lernenden.", "grau")
pages.append(p)

if __name__ == "__main__":
    html = re.sub(r"\bS\. (\d)", "S.&nbsp;\\1", document(pages, CSS_X))
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_planung.html", html)
    print("Blätter:", len(pages))
