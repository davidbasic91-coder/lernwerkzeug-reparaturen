# Briefing für die schreibenden Agenten · Lernpfad-Dossier 2.08

Ordner: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/LS 2.08/` (im Folgenden «der Ordner»)

Das Dossier ist eine HTML-Datei mit A4-Seiten, nur digital, für erwachsene Lernende FaBe (Klasse vG Kind 3B, verkürzte Grundbildung). Massstab ist LS 1.05. Das Gerüst steht und läuft. Sie schreiben **nur in Ihre eigene(n) Datei(en)**. Andere Dateien lesen Sie höchstens. Mit David sprechen Sie nicht: Was unklar ist, melden Sie im Bericht, statt zu raten.

## Halt-Regel
**Sie entscheiden nichts davon selbst. Was zutrifft, melden Sie dem Leiter unter «Halt» und schreiben den Teil nicht.**

Melden ersetzt nicht Fragen. Halten Sie den betroffenen Teil an, wenn eines zutrifft:
1. Eine Zeile der Tabelle «Voraussetzungen» trifft zu.
2. Sie würden ändern, was Lernende tun, wie lange sie Zeit haben, woran sie fertig sind,
   welchen Wortlaut sie lesen oder aus welcher Quelle er stammt (auch zusammenlegen,
   umstellen, ergänzen oder eine Ersatzquelle nehmen).
3. Sie würden von Hand eine Schriftgrösse, Feldhöhe, einen Abstand bei mehr als 3 px Überlauf
   oder eine vorgegebene Seitenzahl ändern.

Angehalten heisst: Diesen Teil nicht liefern, bis der Leiter Ja gesagt hat. Teil ist mindestens der ganze Auftrag oder die ganze Seite. Besteht Ihre Datei nur daraus, legen Sie sie nicht an. Nie eine Fassung mit Lücken liefern. Fragen Sie alle offenen Punkte gesammelt. Unabhängiges sind andere Aufträge und Seiten; die bauen Sie weiter.
Eile ändert nichts. Den Buchstaben dieser Regel brechen heisst ihren Sinn brechen.

### Voraussetzungen
| Wenn | Dann |
|---|---|
| kein Arbeitsdossier und keine Verlaufspläne | keine Aufträge; Halt, Verweis auf `unterricht-konzipieren` |
| keine Fachliche Zusammenfassung | keine Wissensseiten und keine Lösungen daraus; Halt |
| `HIER/_vorlage/geruest-v2` fehlt | nicht bauen; Halt |

## Das tun Sie selbst und nennen es im Bericht
Ohne Rückfrage erlaubt, jeweils in der Abweichungsliste oder im Bericht genannt:
1. **Form nach E3:** Sozialform-Wörter («Einzelarbeit» → «Einzel», «Kleingruppe» → «Gruppe»), den vorhandenen Operator fett setzen, Kasten, Lerncheck und Schreibfelder im Aussehen von LS 1.05. Wortstellung, Zeit und Zahl der Haken oder Schritte gehören **nicht** dazu. Steht der Operator nicht am Satzanfang («Sie ergänzen»), ist das eine eigene offene Frage.
2. **Was die Werkzeuge selbst tun:** `fuellen.py` vergrössert Schreibfelder und Abstände, `gestaltung.py` vereinheitlicht Farben und Schriftgrössen, Seitenzahlen entstehen beim Bau.
3. **Überlauf von 1 bis 3 px:** kleinere Abstände.
4. **Grösserer Überlauf ohne vorgegebene Seitenzahl:** Folgeseite, mit Seitenangabe im Bericht.

| Ausrede | Wirklichkeit |
|---|---|
| «Er hat freie Hand gegeben.» | Das deckt die Ausführung, keine fehlende Quelle. |
| «Er ist nicht erreichbar und es eilt.» | Dann Halt. Die Frist ändert nicht, wer entscheidet. |
| «Das Glossar ist auch eine Quelle.» | Eine Ersatzquelle ist ein Ersatz. Fragen. |
| «Aus dem Glossar, damit nichts erfunden ist.» | Auch richtig Zusammengesetztes ersetzt die fehlende Quelle. |
| «Zusammengefasst statt gestrichen.» | Zusammenlegen, Umstellen und Ergänzen ändert Davids Text. |
| «Ich melde es ja offen.» | Melden danach ist keine Zustimmung vorher. |
| «Nur das Schreibfeld, kein Text.» | Feldhöhe von Hand ist Bedingung 3. |
| «Gespeichert, aber noch nicht baufertig.» | Eine Fassung mit Lücken geht in den Bau. Nicht anlegen. |

Warnzeichen, bei denen Sie anhalten: «nicht erreichbar», «es eilt», «freie Hand»,
«zusammengefasst statt gestrichen», «damit nichts erfunden ist», «ich melde es nachher».

**Im Bericht, zusätzlich:** «Halt»: je Teil, den Sie nicht geschrieben haben, eine Zeile. Ist nichts offen: «kein Halt».

## 1 · Wer schreibt was

| Agent (= TAG) | Schreibt nur diese Dateien | Eigene CSS-Datei | Seiten-IDs | Quellenstellen |
|---|---|---|---|---|
| `t` | `teil1.py` (Auftakt, Praxissituation, Einstieg, A1 bis A3, Ergebnissicherung, Lösungen l11, l12, l13, l1k) | `bau/dossier-t.css` | t1o, t1p, t1e, t1a1, t1a2, t1a3, t1s, l11, l12, l13, l1k | Arbeitsdossier; Praxissituation aus alter Fassung; Zusammenfassung Abschnitte 1 bis 5; Folien 16 bis 20 und 35 |
| `w` | `wissen_a.py` (w1 bis w5) | `bau/dossier-w.css` | w1, w2, w3, w4, w5 (mit Folgeseiten) | Zusammenfassung Abschnitte 1 bis 5 |
| `x` | `wissen_b.py` (v1, glossar, lit) | `bau/dossier-x.css` | v1, glossar, lit (mit Folgeseiten) | Zusammenfassung Abschnitt 8; Arbeitsdossier Glossar und 1.5 Literatur |

Die Titelseite «Nachschlagen» (`nach`) baut das Gerüst selbst.

## 2 · Quellen (nur diese lesen)

- **Eingang A: Arbeitsdossier:** `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.08/LS 2.08 Arbeitsdossier.docx`; als Text: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/LS 2.08/quelltext/arbeitsdossier.txt`
- **Nur die Praxissituation** aus der alten Fassung: `quelltext/arbeitsdossier-alt-nur-praxissituation.txt` (Abschnitt «PRAXISSITUATION», Text samt «Alois fragt sich» und den 3 Fragen). Sonst nichts aus dieser Datei.
- Fachtext und Grundlage der Lösungen: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.08/LS 2.08 — Fachliche Zusammenfassung.html`
- Lösungsfolien: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.08/LS 2.08 - Präsentation.pptx`, Folien 16 bis 19 (Fallstellen), 20 und 35 (Lösungen)
- Regeln zu den Quellen und bekannte Lücken: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.08/QUELLEN.md`
- Gestaltungs- und Inhaltsregeln: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/_vorlage/texte-v2/Regeln.md`
- Formatbeispiele (nur lesen, nicht abschreiben): `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/_test/skill/ls105-dossier/teil1.py`, `wissen_a.py` (LS 1.05)
- Nichts sonst. Keine Fachbücher, keine Ordner durchsuchen. Keine HTML-Datei von mehreren MB ganz lesen.

Word und PowerPoint ohne Zusatzpakete lesen (`python-docx` fehlt):

```
python3 -c "import zipfile,re,sys; x=zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode(); print(re.sub(r'<[^>]+>','',re.sub(r'</w:p>','\n',x)))" "<datei.docx>"
python3 -c "import zipfile,re,sys; z=zipfile.ZipFile(sys.argv[1]); print(re.sub(r'<[^>]+>',' ',z.read('ppt/slides/slide%s.xml'%sys.argv[2]).decode()))" "<datei.pptx>" <Foliennummer>
```

## 3 · Was schon da ist (nicht ändern)

- `build_lernpfad.py` (Gerüst) und `bausteine.py` (gemeinsame Bausteine). Das Gerüst lädt `daten.py`, `start.py`, `bausteine.py`, dann alle `teil*.py` in Zahlenfolge und alle `wissen_*.py`.
- `daten.py`: Lernziele `LZ` mit K-Stufe `LZK`, die Teile `TEILE[n]` (Titel, Lernziele, Bild, Einstieg mit `e_min`, Aufträge je als Kurzname, Titel, Sozialform, Minuten), die Seitenfolge `ORDER_TEILE`, `ORDER_MEHR`, `ORDER_NACH` und die Lösungs-IDs `LSG_IDS`. Fehlt Ihnen dort etwas, melden Sie es; Sie ändern `daten.py` nicht.
- Automatisch erzeugt (nicht selbst schreiben): Titelseite, Landkarte, Inhaltsverzeichnis, Kapitel 1 (aus `start.py`), alle Wegweiser `t<n>w1` bis `t<n>w<Aufträge+1>`, alle Lerncheck-Seiten `t<n>l`, Titelseite «Nachschlagen», Fussleiste, Register und die Lösungsseiten aus Ihren `lsg(...)`-Aufrufen.
- CSS: `bau/*.css`. Verwendbare Klassen, unter anderem: `stair`, `axis`, `six2`, `flowh`, `flow3`, `flow4`, `grid3c`, `grid4`, `minis`, `chips`, `ps`, `ba`, `cmp2`, `bv2`, `qq`, `check2`, `laws`, `tl`, `ampelrow`, `ringrow`, `keyline`, `merken`, `ladder`, `bs`, `ev`, `begr`, `take`, `cards`, `qa`, `fill`, `tick`. Eigene Regeln **nur** in Ihrer Datei `bau/dossier-<Kürzel>.css` (wird automatisch geladen; Kürzel alphabetisch vor «zz»). Nie in fremde CSS-Dateien schreiben.
- Neue Icons: oben in Ihrer Datei `ICONS.update({'name': '<svg-pfade>'})` (24×24, stroke).
- Bilder: `b64('datei.jpg')` aus `bau/img/`. Weitere Bilder nur bei Bedarf aus `/Users/davidbasic/Desktop/BFS/lernende-app/inhalte/bilder/` (Alternativtexte in `bilder.json`) oder `.../inhalte/grafiken/`, nach `bau/img/` **kopieren**, nie verschieben. Jedes `<img>` hat einen `alt`-Text.

## 4 · Bausteine

- `page(pid, label, lambda c: f'''…''', toc=('Text', 2))` registriert eine Seite. `label`: 'Einstieg', 'Auftrag', 'Wissen', 'Ergebnissicherung', 'Praxissituation'. Folgeseiten bekommen kein `toc`.
- Seitenzahlen nie von Hand und nie als fester Text: `c.p('t1a1')`, `c.wr('w1')` («Seite 12» bzw. «Seiten 12–14» mit Folgeseiten), `c.pp(a, b)`, `c.raw(pid)`.
- Folgeseiten: ID = Mutter + Buchstabe (`w1b`, `w1c`, `t1a2b`). In **Kette** einreihen: `INSERT_AFTER.append(('w1', 'w1b'))`, dann `INSERT_AFTER.append(('w1b', 'w1c'))`.
- `auftakt(n, heute=(satz, [(stichwort, text)…]), rueckblick=(satz, [...]) oder None)` erzeugt die Auftaktseite `t<n>o`.
- `einstieg_seite(n, lzs, material, schritte, felder, fertig, zusatz, hilfe, sozial, split=False, intro='')`. `intro`: die Einleitung der Quelle zum Einstieg, wörtlich.
- `auftrag(n, k, lzs, einstieg, ziel, schritte, felder, fertig, zusatz, hilfe, material, zeit=None, folge=None, split=False, folge2=None)`. Titel, Sozialform und Minuten kommen aus `TEILE[n]['a']`. `felder`: `lambda c: HTML` oder ein Paar (Seite 1, Folgeseite). `einstieg` («Worum es geht») und `ziel`: Was die Quelle nicht hat, bleibt leer (`''`) und erscheint nicht. K-Stufe je Auftrag: oben in Ihrer Datei `KA.update({'t1a1': 'K2'})`.
- `sicherung(n, lzs, fall, schritte, felder, fertig, zusatz, hilfe, nachher='', folge=None, split=False, sozial=…, zeit=…, titel=…, material=…)`. Jeder Teil bekommt eine eigene Form (`titel`). `fall=''`: kein Kasten «Der neue Fall». `titel` und `material` kommen aus der Quelle. Dazu `pruefliste(titel, punkte, label)`, `frage(nr, text, höhe_mm, label)`.
- Weitere: `lz(n)`, `band(kind, tag, titel, ref)`, `meta(zeit, sozial, material)`, `steps([...])`, `end(fertig, schneller, hilfe)`, `nt(höhe_mm, 'BESCHRIFTUNG')`, `notes(...)`, `tf(cls, label)`, `table(head, rows, cls)` (Klasse `fill` mit leeren `<td></td>` wird zu beschrifteten Feldern), `ticktable(head, rows, cls, grp, kind='radio')`, `kq(kernfrage)`, `thsrc('<Buch>, S. …')`, `weiter(c, 'Auftrag A1', 't1a1')`, `goto(text)`, `merken(t)`, `ico(name)`, `sym(name)`.
- `praxis(pid, titel, [(bild oder None, alt, '<p>…</p>')…], 'Frage-Überschrift', [(frage, feldbeschriftung)…], hinweis=…, felder=True)`. Ohne Bild in der Quelle `None`; ohne Schreibfelder in der Quelle `felder=False`. Nur wenn Abschnitt 6 eine Praxissituation nennt.
- `wcw(pid, tag, titel, html, toc=None, ref='')` für Vertiefungsseiten, `_wclit(kürzel, titel, buch, [zeilen])` für Literatur. Glossar: Muster in `ls105-dossier/wissen_c.py`, Abschnitt «Glossar».
- `lsg(pid, title, ref_pid, inner_html, key, srcs, back=('Wissen W1', 'w1'))`: Lösung zu einem Auftrag (`l<Teil><Auftrag>`, `l<Teil>k` für die Ergebnissicherung). Lösungen stehen nur im eigenen Lösungsdokument. Der Schritt «Gleichen Sie mit der Lösung ab» bleibt im Auftrag.

## 5 · Harte Regeln für den Text (das Dossier geht an Lernende)

1. **Nichts von Ihnen im Dossier:** keine Hinweise, Kommentare, auch keine HTML-Kommentare, kein «ergänzen», «ungeprüft», «nicht belegt», «laut Lehrmittel», «Platzhalter», «Offen für David», keine Notizen an die Lehrperson. Keine Erwähnung von «Kind», «MmB», «Fachrichtung» als Kategorie.
2. **Nichts erfinden.** Fachtext nur aus der Fachlichen Zusammenfassung; Buch und Seite aus dem Absatz in `thsrc(...)`. Aufträge, Einstiege, Ergebnissicherungen und Lerncheck nur aus Eingang A oder B. Keine Fakten aus dem Gedächtnis.
3. **Eingang A: Wortlaut zeichengleich aus dem Arbeitsdossier.** Die **Form** kommt aus LS 1.05 (Entscheid E3): «**Wortlaut** aus dem Arbeitsdossier, **Form** aus LS 1.05 (Kasten, Sozialform-Wörter, Lerncheck, Schreibfelder in LS-1.05-Art). Alles, wofür Text geändert werden müsste, wird dir einzeln vorgelegt.» «Dir» heisst hier David; Sie melden solche Stellen dem Leiter.
4. **Eingang B:** Titel, Sozialform, Minuten, K-Stufe und Kern je Auftrag aus dem Verlaufsplan. Schritte, «Fertig, wenn», «Schneller fertig?» und Hilfe formulieren Sie nach `ad-inhalt` («Grenzen je Auftrag»: höchstens 4 Schritte, jeder Schritt beginnt mit genau einem Operator, höchstens 20 Wörter je Satz) und `aufgabentypen`. Es gilt: «Höchstens 2 Haken (LS 1.05). Schritte- und Wortgrenze aus `ad-inhalt`; Überschreitungen werden dir gemeldet» (E9). David sieht den vollen Wortlaut vor dem Bau.
5. **Lernziele** nur im Wortlaut der Fachrichtung der Klasse (E4: «Es steht nur der Wortlaut der Fachrichtung der Klasse im Dossier.»).
6. **Praxissituation** (E2): «Sie kommt genau dann ins Dossier, wenn die massgebende Quelle sie hat, wörtlich.» Hier: «Die Kette im Schaufenster», Wortlaut der alten Fassung (Davids Entscheid). Der Text mit «Rubbellos» und «Haus am See» in der neuen Fassung kommt nicht vor.
7. **Haken** (E7): «Der Lösungsabgleich zählt nicht und darf als dritter Haken stehen.» Sonst höchstens 2 Haken in «Fertig, wenn».
8. **Hilfe** (E8): «Teil 1 und 2 zwei Stufen, ab Teil 3 eine», nach Teilnummer. «Hat deine Quelle bei Eingang A eigene Hilfen, gelten diese.» Nie die Lösung verraten, keine Seitenzahl.
9. Sprache: Sie-Form, kein «du» (ausser in wörtlicher Rede in «…»), «ss», Anführungszeichen «», keine Gedankenstriche, keine Mittelpunkte. Einfache, klare Sätze für erwachsene Lernende. David nie als «die Lehrperson».
10. **Jeder Schritt hat einen fett gesetzten Operator** (`<b>`), ebenso Figurennamen. Zeiten in 5-Minuten-Schritten, nur Gesamtzeit. Sozialformen nur Einzel, Tandem, Gruppe, Plenum.
11. Schrift nach dem Gerüst, nichts unter 9 pt, keine eigenen kleineren Inline-Grössen.
12. Jedes Feld hat eine Beschriftung (`aria-label`; `table` mit `fill` und `ticktable` machen das selbst). Optionsfelder (radio) überall, wo nur eine Antwort gilt. Wissensverweis mit Seitenzahlen nur einmal pro Auftrag, beim Material.
13. **Lücken** (die Quelle gibt etwas nicht her, Sie formulieren über die Quelle hinaus, Quellen widersprechen sich) kommen nicht ins Dossier, sondern in Ihren Bericht unter «Offen für David». **Lösungen sind Entwürfe**; jede Lösung, die über Folien und Zusammenfassung hinausgeht, steht dort.

## 6 · Teile (freigegeben am 01.12.2026)

| Kürzel | Baustein | Sozialform, Min. | K | Form |
|---|---|---|---|---|
| T1-O | Auftakt: heute = Satz und Text aus «AUSBLICK» wörtlich, ohne Rückblick | | | `auftakt` |
| T1-P | Praxissituation, alte Fassung | | | `praxis(..., felder=False)`, kein Hinweistext |
| T1-E | Einstieg | Einzel, Tandem, Plenum, 15 | | Notizfeld; Einleitung der Quelle als `intro` |
| T1-A1 | Welches Prinzip ist betroffen? | Gruppe, Plenum, 20 | K2, LZ 2 | Notizfeld |
| T1-A2 | Das Dilemma in sechs Schritten | Gruppe, Plenum, 30 | K4, LZ 4 und 5 | Tabelle (6 Beteiligte, Spalten wie Quelle) und Notizfelder |
| T1-A3 | Alois Fragen, Ergebnissicherung | Einzel, Tandem, Plenum, 20 | K4, LZ 3, 1, 2 (diese Reihenfolge) | Notizfelder |
| T1-S | Ergebnissicherung, `titel='Die drei Fragen von Alois'`, `fall=''` | `sozial='Einzel'`, `zeit='20 Min.'`, LZ 5 | | `material` wie Quelle, Notizfelder |

Einstieg ohne Lernzielbox (`lzs=[]`). `einstieg` («Worum es geht») ist bei A1 und A2 die Einleitung der Quelle, bei A3 leer; `ziel` immer leer. Lerncheck, Wegweiser, Kapitel 1 baut das Gerüst selbst.

**Freigegebene Punkte:**
- D1: Alle Haken der Quelle bleiben, auch drei (A1, A2, A3, Sicherung). Diese Befunde von `regeln.py` sind erwartet.
- D3: In A3 Schritt 1 heisst es statt «(Arbeitsdossier S. 9)» «(Arbeitsdossier S. n)» mit n = `c.raw('t1e')` oder passend `c.p('t1e')`; `schritte` dann als `lambda c: [...]`.
- D4: Auf die Praxisseite gehören die zwei Bilder `praxis-spardose.jpg` und `praxis-emma.jpg` (in `bau/img/`). Den Praxistext dafür in zwei Absätze teilen: Block 1 bis «Ja, klar», sagt Alois. mit dem Spardosenbild, Block 2 ab «Am nächsten Morgen» mit dem Emma-Bild. Wortlaut unverändert; Figurennamen fett. Alternativtexte beschreiben nur, was im Bild zu sehen ist.
- D5: Für L11 gilt Folie 20: Stelle 1 Autonomie, 2 Nicht schaden, 3 Fürsorge, 4 Gerechtigkeit. Die Fallstellen stehen auf den Folien 16 bis 19. Die Notizen dieser Folien zählen nicht.
- D6: Alle Zeiten bleiben.
- Form E3: «Einzelarbeit» wird «Einzel», «Einzel/Tandem/Plenum» wird «Einzel, Tandem, Plenum». Kein zusätzlicher Lösungsschritt. Die Befunde der Aufgabenkette bleiben unverändert (nichts umstellen, nichts umformulieren).
- Die Fragen von Alois stehen in Einstieg, Praxissituation und Sicherung jeweils so, wie die jeweilige Quelle sie schreibt, auch wenn sie sich unterscheiden.
- Die Hilfen und «Schneller fertig?» der Quelle gelten wörtlich.

Lernziele und K-Stufen stehen in `daten.py`.

TOC-Einträge setzen die Bausteine selbst.

## 7 · Wissenseinheiten (IDs fest)

| ID | Thema | Zusammenfassung Abschnitt | gehört zu | gerechnet |
|---|---|---|---|---|
| `w1` | Die vier ethischen Prinzipien | 2 | T1-A1 | 2 Seiten |
| `w2` | Ethische Dilemmata: der Sechs-Schritte-Ablauf | 5 | T1-A2 | 1 Seite |
| `w3` | Prinzip Menschenwürde | 3 | T1-A3 | 1 Seite |
| `w4` | Integrität | 4 | T1-A3 | 1 Seite |
| `w5` | Ethik, Werte und Normen | 1 | T1-A3 | 2 Seiten |
| `v1` | Werte und Erziehungsziele im Wandel (`wcw`, ohne `lz`; im Titel kein «Kind») | 8 | Schluss | 2 Seiten |
| `glossar` | alle 15 Begriffe wörtlich aus dem Arbeitsdossier, je 14 höchstens pro Seite | | Nachschlagen | 2 Seiten |
| `lit` | Literatur wörtlich aus dem Arbeitsdossier 1.5, mit HEP | | Nachschlagen | 1 Seite |

Abschnitte 6 und 7 der Zusammenfassung werden nicht verwendet. Der Fachtext eines Abschnitts kommt vollständig auf die Seiten (nichts still weglassen); Zeilen, die nur Hinweise zur Fachrichtung oder zur Quellenlage sind, lassen Sie weg und nennen sie im Bericht.

Wissensseite: `band('wi', 'WISSEN W1', titel, f'→ A1 · S. {c.p("t1a1")}')` · `lz(k)` · `kq(...)` · Inhalt mit Grafik · `thsrc(...)` · `weiter(c, ...)` zur nächsten Seite oder zum Auftrag. Vertiefungsseiten ohne `lz`. **Jede Wissenseinheit hat mindestens eine Grafik** (Ablauf, Stufen, Gegenüberstellung, Kacheln, Ampel, Ringe usw.). Jedes Dossier hat Nachschlagen, Glossar, Literatur und das eigene Lösungsdokument.

## 8 · Selbst prüfen, bevor Sie berichten

Im Ordner, mit Ihrem Kürzel als TAG:

1. `TAG=<Kürzel> python3 check.py` baut mit eigenem Namen. Seiten anderer Agenten erscheinen als «FEHLT», das ist normal. Für **Ihre** Seiten muss die Liste «übervoll» leer sein.
2. `python3 regeln.py <AUSGABE><Kürzel>.html` und `python3 pruefen.py <AUSGABE><Kürzel>.html` (Exit 0 = keine Befunde). Befunde auf Seiten anderer Agenten ignorieren Sie. Auf Ihren Seiten ist jeder Befund behoben oder steht im Bericht mit Grund.
3. `TAG=<Kürzel> python3 check.py png <Ihre IDs>` und **jede Ihrer Seiten als Bild ansehen** (`_png<Kürzel>/`): nichts abgeschnitten, nichts überlappt, nichts ragt seitlich aus einem Kasten (das misst kein Skript), Grafik lesbar, keine halb leeren Seiten, wo es sich vermeiden lässt.
4. Kleine Überläufe von 1 bis 3 px beheben Sie mit kleineren Abständen. `fuellen.py` führt nur der Leiter aus.

## 9 · Bericht (höchstens 150 Wörter)

1. Seiten-IDs mit Folgeseiten, Zahl der Seiten.
2. Die Prüfbefehle aus Abschnitt 8 mit den Zeilen «… Seiten, übervoll: …», «… Befunde» und Exit-Code.
3. Seiten, die Sie nicht als Bild angesehen haben: «ungeprüft, braucht Sichtkontrolle».
4. «Offen für David»: je eine Zeile mit Seiten-ID, Problem, Fundstelle. Ist nichts offen: «nichts».
