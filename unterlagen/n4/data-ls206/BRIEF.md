# Briefing für die schreibenden Agenten · Lernpfad-Dossier LS 2.06


Ordner: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/LS 2.06/` (im Folgenden «der Ordner»)

Das Dossier ist eine HTML-Datei mit A4-Seiten, nur digital, für erwachsene Lernende FaBe (Klasse vG Kind 3B, verkürzte Grundbildung). Das Gerüst steht und läuft. Sie schreiben **nur in Ihre eigene(n) Datei(en)**. Andere Dateien lesen Sie höchstens. Mit David sprechen Sie nicht: Was unklar ist, melden Sie im Bericht, statt zu raten.

## 1 · Wer schreibt was

| Agent (= TAG) | Schreibt nur diese Dateien | Eigene CSS-Datei | Seiten-IDs | Quellenstellen |
|---|---|---|---|---|
| `t1` | `teil1.py` (Teil 1 und Lösungen l11, l12) | `bau/dossier-t1.css` | `t1o` (über `auftakt`), `t1e`, `t1a1`, `t1a2`, `t1s`, `l11`, `l12` | Arbeitsdossier «Teil 1 | Ebenen der Sexualität»; Zusammenfassung 4, 4A bis 4D; Folien Teil 1: 11 und 18 |
| `t2` | `teil2.py` (Teil 2 und Lösungen l21, l22) | `bau/dossier-t2.css` | `t2o` (über `auftakt`), `t2e`, `t2a1`, `t2a2`, `t2s`, `l21`, `l22` | Arbeitsdossier «Teil 2 | Sexualität und Sexualentwicklung»; Zusammenfassung 1C bis 1F, 2, 3; Folien Teil 2: 11, 12, 17, 18, 21 |
| `wa` | `wissen_a.py` | `bau/dossier-wa.css` | `w1`, `w2`, `w3` | Zusammenfassung 4 und 4A bis 4D; 2 und 2A; 3 |
| `wb` | `wissen_b.py` (dazu `nach`, `glossar`, `lit`) | `bau/dossier-wb.css` | `w4`, `w5`, `w6`, `nach`, `glossar`, `lit` | Zusammenfassung 1C bis 1F, 5; Arbeitsdossier 1.5 (Literatur) und 1.6 (Glossar) |

## 2 · Quellen (nur diese lesen)

- Massgebend für Aufträge, Einstiege, Ergebnissicherungen, Lerncheck, Glossar: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.06/LS 2.06 Arbeitsdossier.docx`
- Fachtext und Grundlage der Lösungen: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.06/LS 2.06 — Fachliche Zusammenfassung.html` (97 KB, darf ganz gelesen werden, am besten ohne Tags)
- Lösungsfolien: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.06/LS 2.06 Teil 1.pptx` (Folien 11, 18), `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.06/LS 2.06 Teil 2.pptx` (Folien 11, 12, 17, 18, 21)
- Regeln zu den Quellen und bekannte Lücken: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/quellen/LS 2.06/QUELLEN.md`
- Formatbeispiele (nur lesen, nicht abschreiben): `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/vorlage-quelle/LS 1.05/teil1.py`, `wissen_a.py`; Stil und CSS-Komponenten: `/Users/davidbasic/Desktop/BFS/C Material nach LS/Lernpfad Dossier/vorlage-quelle/LS 1.05/_vorlage/build_lernpfad_205.py`, `theorie_205.py`
- Nichts sonst. Keine Fachbücher, keine Ordner durchsuchen, nichts aus `QUELLEN.md` «Ausdrücklich nicht verwenden». Keine HTML-Datei von mehreren MB ganz lesen.

Word und PowerPoint ohne Zusatzpakete lesen (`python-docx` fehlt):

```
python3 -c "import zipfile,re,sys; x=zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode(); print(re.sub(r'<[^>]+>','',re.sub(r'</w:p>','\n',x)))" "<datei.docx>"
python3 -c "import zipfile,re,sys; z=zipfile.ZipFile(sys.argv[1]); print(re.sub(r'<[^>]+>',' ',z.read('ppt/slides/slide%s.xml'%sys.argv[2]).decode()))" "<datei.pptx>" <Foliennummer>
```

## 3 · Was schon da ist (nicht ändern)

- `build_lernpfad.py`: Gerüst mit allen Bausteinen. Es lädt `daten.py`, `start.py`, dann alle `teil*.py` und `wissen_*.py` (per Dateimuster, in Zahlenfolge).
- `daten.py`: Lernziele `LZ` mit K-Stufe `LZK`, die Teile `TEILE[n]` (Datum, Titel, Lernziele, Bild, Einstieg, Aufträge je als Kurzname, Titel, Sozialform, Minuten), die Seitenfolge `ORDER_TEILE`, `ORDER_MEHR`, `ORDER_NACH` und die Lösungs-IDs `LSG_IDS`. Fehlt Ihnen dort etwas, melden Sie es; Sie ändern `daten.py` nicht.
- Automatisch erzeugt (nicht selbst schreiben): Titelseite, Landkarten, Inhaltsverzeichnis, Kapitel 1, Auftaktseite (aus Ihrem `auftakt(...)`-Aufruf), alle Wegweiser `t<n>w1` bis `t<n>w<Aufträge+1>`, alle Lerncheck-Seiten `t<n>l`, Fussleiste, Register und die Lösungsseiten aus Ihren `lsg(...)`-Aufrufen.
- CSS: `bau/*.css`. Verwendbare Klassen, unter anderem: `stair`, `axis`, `six2`, `flowh`, `flow3`, `flow4`, `grid3c`, `grid4`, `minis`, `chips`, `ps`, `ba`, `cmp2`, `bv2`, `qq`, `check2`, `laws`, `tl`, `ampelrow`, `ringrow`, `keyline`, `merken`, `ladder`, `bs`, `ev`, `begr`, `take`, `cards`, `qa`, `fill`, `tick`. Neue Regeln nur in **Ihrer** Datei `bau/dossier-<Kürzel>.css` (wird automatisch geladen). Nie in fremde CSS-Dateien schreiben.
- Neue Icons: oben in Ihrer Datei `ICONS.update({'name': '<svg-pfade>'})` (24×24, stroke).
- Bilder: `b64('datei.jpg')` aus `bau/img/` (`ls bau/img`). Weitere Bilder nur bei Bedarf aus `/Users/davidbasic/Desktop/BFS/lernende-app/inhalte/bilder/` (Alternativtexte in `bilder.json`) und `/Users/davidbasic/Desktop/BFS/lernende-app/inhalte/grafiken/`, nach `bau/img/` **kopieren**, nie verschieben. Jedes `<img>` hat einen `alt`-Text.

## 4 · Bausteine (alle in build_lernpfad.py)

- `page(pid, label, lambda c: f'''…''', toc=('Text', 2))` registriert eine Seite. `label`: 'Einstieg', 'Auftrag', 'Wissen', 'Ergebnissicherung', 'Praxissituation'. Folgeseiten bekommen kein `toc`.
- Seitenzahlen nie von Hand: `c.p('t1a1')` (eine Seite), `c.wr('w1')` («Seite 12» bzw. «Seiten 12–14» mit Folgeseiten), `c.pp(a, b)`, `c.raw(pid)` (nur Zahl).
- Folgeseiten: Was nicht auf eine Seite passt, kommt auf eine Folgeseite. ID = Mutter + Buchstabe (`w1b`, `w1c`, `t1a2b`). In **Kette** einreihen: `INSERT_AFTER.append(('w1', 'w1b'))`, dann `INSERT_AFTER.append(('w1b', 'w1c'))`.
- `lz(n)` Lernzielbalken. `band(kind, tag, title, ref='')` Kopfband (`'a'` Auftrag, Einstieg, Ergebnissicherung; `'wi'` Wissen). `meta(zeit, sozialform, material)`. `steps([...])`. `end([fertig-kästchen], schneller, hilfe)`. `notes(höhe_mm, 'BESCHRIFTUNG')`. `tf(cls, label)`. `table(head, rows, cls)`; Tabelle `class="fill"` mit leeren `<td></td>` wird automatisch zu beschrifteten Feldern. `ticktable(head, rows, cls, grp, kind='radio')`: eine Antwort pro Zeile, `grp` eindeutig (z. B. `'t1a2-'`). `goto(text, 1)`. `merken(t)`. `kq(kernfrage)`. `src(t)`. `thsrc('<Buch>, S. 56 bis 57')`. `weiter(c, 'Auftrag A1', 't1a1')` (Pille unten auf Wissensseiten). `ico(name)`, `sym(name)`.
- `auftakt(n, heute=(satz, [(stichwort, text)…]), rueckblick=(satz, [...]) oder None)` erzeugt die Auftaktseite `t<n>o`.
- `praxis(pid, titel, [(bild, alt, '<p>…</p>')…], 'Frage-Überschrift:', [(frage, feldbeschriftung)…], hinweis=…)` erzeugt eine Praxisseite. Nur wenn Abschnitt 6 eine Praxissituation nennt.
- `lsg(pid, title, ref_pid, inner_html, key, srcs, back=('Wissen W1', 'w1'))`: Lösung zu einem Auftrag. `pid` = `l<Teil><Auftrag>` (z. B. `l12`), `ref_pid` = Auftragsseite (`'t1a2'`). Komponenten wie `ev`, `ladder`, `take`, `begr`, `flow4`. Jede Lösung steht vorerst auf einer eigenen Seite (das Argument `solo` wirkt nicht). Passen zwei Lösungen zusammen auf eine Seite, melden Sie das Paar im Bericht; der Leiter trägt es in `daten.LSG_ZUSAMMEN` ein.

## 5 · Harte Regeln für den Text (das Dossier geht an Lernende)

1. **Nichts von Ihnen im Dossier:** keine Hinweise, Kommentare, Vermerke, kein «ergänzen», «ungeprüft», «nicht belegt», «laut Lehrmittel», «Platzhalter», «Offen für David», keine Notizen an die Lehrperson, keine Hinweise darauf, dass Quellen sich unterscheiden. Keine Erwähnung von «Kind», «MmB», «Fachrichtung» als Kategorie. Es gibt nur den fertigen Lerntext. `pruefen.py` meldet solche Wörter.
2. **Nichts erfinden.** Fachtext nur aus der Fachlichen Zusammenfassung; Buch und Seite übernehmen Sie aus dem Absatz in `thsrc(...)`. Aufträge, Einstiege, Ergebnissicherungen und Lerncheck nur aus dem Arbeitsdossier. Keine Fakten aus dem Gedächtnis. Absätze der Zusammenfassung, die als «MmB-Quelle» gekennzeichnet sind, verwenden Sie nicht.
3. **Lücken** (die Quelle gibt etwas nicht her, Sie formulieren über die Quelle hinaus, Quellen widersprechen sich) kommen nicht ins Dossier, sondern in Ihren Bericht unter «Offen für David», je eine Zeile mit Seiten-ID und Fundstelle.
4. **Lösungen sind Entwürfe.** Sie stützen sich auf Lösungsfolien und Zusammenfassung; jede Lösung, die über diese hinausgeht, steht in «Offen für David».
5. **Praxissituation** nur, wenn sie in der massgebenden Quelle steht, dann wörtlich. Keine Figuren erfinden. Dieses Dossier hat keine Praxissituation: keine Fälle, keine Figuren, keine Seite `t<n>p`.
6. Sprache: Sie-Form, Schweizer Rechtschreibung («ss», nie «ß»), Anführungszeichen «». **Keine Gedankenstriche und Geviertstriche** (– —) im Text; Bis-Striche in Seitenangaben macht das Gerüst. Einfache, klare Sätze für erwachsene Lernende.
7. In Auftrags- und Fragetexten sind **Operatoren** (z. B. **Beschreiben** Sie) und **Figurennamen** fett (`<b>`).
8. Schrift: Inhalt mindestens 11 pt, Labels und Quellen mindestens 9 pt, keine kleineren Inline-Grössen. Nicht kürzen: Was nicht passt, kommt auf eine Folgeseite. 1 bis 3 px Überlauf lassen sich meist mit kleineren Abständen retten.
9. Jedes Feld hat eine Beschriftung (`aria-label`; `table` mit `fill` und `ticktable` machen das selbst). Optionsfelder (radio) überall, wo nur eine Antwort gilt.

## 6 · Teile (freigegeben am 19.11.2026)

Seitenform eines Auftrags: `band('a', 'AUFTRAG A1', TEILE[n]['a'][0][1])` · `lz(k)` · `meta('<Min.> Min.', '<Sozialform>', f'Wissen W1 ({c.wr("w1")})')` · `<h3>Schritte</h3>` · `steps([...])` · Eingabefeld(er) · `end([...], schneller, hilfe)` · `goto(f'✓ Lösung zum Überprüfen: Anhang, Seite {c.p("l11")}', 1)`. Titel, Sozialform und Minuten müssen mit `TEILE[n]['a']` übereinstimmen.
Einstieg `t<n>e`: `band('a', 'EINSTIEG', TEILE[n]['einstieg'])`, Minuten wie unten, ohne Lösung. Ergebnissicherung `t<n>s`: `band('a', 'ERGEBNISSICHERUNG', '<Titel wie unten>')`, 20 Min., ohne Lösung. Danach folgt automatisch der Lerncheck. Zeitrahmen: die Minuten unten, wörtlich aus dem Arbeitsdossier.
TOC-Einträge: Einstieg `('Einstieg: <titel>', 2)`, Aufträge `('<k>. Arbeitsauftrag: <titel>', 2)`, Ergebnissicherung `('Ergebnissicherung', 2)`, Wissen `('Wissen W<k>: <titel>', 2)`.

Lernziele (Wortlaut in `daten.py`, alle K2): LZ1 Entwicklungstabelle nach Freud und Rolle der Sexualität in der Beziehungsgestaltung · LZ2 Formen und Arten der Sexualität · LZ3 Drei-Kreis-Modell nach Sporken und Begleitung.

Alle Texte der folgenden Bausteine (Schritte, Listen, Tabellen, «Fertig, wenn», «Schneller fertig?», «Hilfe») stehen im Arbeitsdossier und werden von dort übernommen, nichts dazu, nichts weg.

**Teil 1 · Ebenen der Sexualität (LZ3).** Auftakt: «Heute» aus dem Einleitungstext von Teil 1 im Arbeitsdossier, kein Rückblick.
- `t1e` Einstieg «Was verbinden Sie mit Sexualität?» · Einzel/Plenum · 10 Min.
- `t1a1` Auftrag 1 «Das Drei-Kreis-Modell der Sexualität nach Sporken» · Tandem · 15 Min. · Wissen W1 · Lösung `l11` (Folien Teil 1, Folie 11)
- `t1a2` Auftrag 2 «Unterstützungsmöglichkeiten der sexuellen Bildung und Entwicklung» · Einzel, Gruppe, Plenum · 15 Min. · Wissen W1 · Lösung `l12` (Folien Teil 1, Folie 18; Zusammenfassung 4A bis 4D)
- `t1s` Ergebnissicherung «Zurück zum Einstieg» · Einzel/Plenum · 20 Min.

**Teil 2 · Sexualität und Sexualentwicklung (LZ1, LZ2).** Auftakt: «Heute» aus dem Einleitungstext von Teil 2, «Rückblick» auf Teil 1 nur mit dem, was dieser Einleitungstext über Teil 1 sagt.
- `t2e` Einstieg «Vier Dimensionen der sexuellen Identität» · Einzel/Plenum · 15 Min. · Wissen W2
- `t2a1` Auftrag 1 «Sexualitätsmythen» · Einzel/Plenum · 15 Min. · Wissen W3 · Lösung `l21` (Folien Teil 2, Folien 11 und 12 «Mythos oder Fakt?»). Die Aussagen stehen nicht im Arbeitsdossier und erscheinen deshalb nur in der Lösung, nicht auf der Auftragsseite.
- `t2a2` Auftrag 2 «Expert:innenpuzzle psychosexuelle Entwicklung nach Freud» · Gruppe · 45 Min. · Wissen W4, W5, W6 · Lösung `l22` (Folien Teil 2, Folien 17 und 18; Zusammenfassung 1C bis 1F). Die Spalte «Persönlichkeitsinstanz» (Es, Ich, Über-Ich) stützt sich nur auf Folie 17: unter «Offen für David» melden.
- `t2s` Ergebnissicherung «Die zwei Leitfragen» · Einzel/Plenum · 20 Min.

Keine Lösungen zu Einstieg und Ergebnissicherung. Seitenfolge (fest, in `daten.py`): t1o t1w1 t1e t1w2 w1 t1a1 t1w3 t1a2 t1s t1l · t2o t2w1 t2e t2w2 w2 w3 t2a1 t2w3 w4 w5 w6 t2a2 t2s t2l · nach glossar lit · l11 l12 l21 l22.

## 7 · Wissenseinheiten (IDs fest)

- W1 `w1` Drei-Kreis-Modell nach Sporken (Zusammenfassung 4 und 4A bis 4D), gehört zu T1-A1 und T1-A2, rund 2 Seiten. `weiter` zu Auftrag A1 (`t1a1`). Agent wa.
- W2 `w2` Sexuelle Identität: vier Dimensionen (Zusammenfassung 2 und 2A), gehört zum Einstieg von Teil 2, rund 1 Seite. `weiter` zu `w3`. Agent wa.
- W3 `w3` Arten von Sexualität (Zusammenfassung 3), gehört zu T2-A1, rund 1 Seite. `weiter` zu Auftrag A1 (`t2a1`). Agent wa.
- W4 `w4` Psychosexuelle Entwicklung nach Freud (Zusammenfassung 1C und 1D), gehört zu T2-A2, rund 2 Seiten. `weiter` zu `w5`. Agent wb.
- W5 `w5` Pubertät, genitale Phase (Zusammenfassung 1E und 1F), gehört zu T2-A2, rund 2 Seiten. `weiter` zu `w6`. Agent wb.
- W6 `w6` Rolle der Sexualität in der Beziehungsgestaltung (Zusammenfassung 5), gehört zu T2-A2, rund 1 Seite. `weiter` zu Auftrag A2 (`t2a2`). Agent wb.
- Agent wb zusätzlich: Titelseite «Nachschlagen» (`nach`), Glossar (`glossar`, Folgeseiten `glossar2` …) mit genau den 18 Begriffen und Erklärungen aus Arbeitsdossier 1.6, Literatur (`lit`) wörtlich aus Arbeitsdossier 1.5. Muster: `vorlage-quelle/LS 1.05/wissen_c.py` ab Zeile 300.
- Es gibt keinen Teil «Mehr Wissen». Bekannte Lücken stehen in `QUELLEN.md` (Recht aus deutschem Lehrmittel, Zahlen von 2015, abweichende Altersangaben zur Pubertät): im Text ohne Vermerk bleiben, im Bericht unter «Offen für David» melden.

Wissensseite: `band('wi', 'WISSEN W1', titel, f'→ A1 · S. {c.p("t1a1")}')` · `lz(k)` · `kq(...)` · Inhalt mit Grafik (Komponenten aus Abschnitt 3 oder eigenes SVG) · `thsrc(...)` · `weiter(c, ...)` zur nächsten Seite oder zum Auftrag. Mehr-Wissen-Seiten ohne `lz`. Jede Wissenseinheit hat mindestens eine Grafik (Ablauf, Stufen, Gegenüberstellung, Kacheln, Ampel, Ringe usw.).

## 8 · Selbst prüfen, bevor Sie berichten

Im Ordner, mit Ihrem Kürzel als TAG:

1. `TAG=<Kürzel> python3 check.py` baut `lernpfad-ls206-dossier<Kürzel>.html`. Seiten anderer Agenten erscheinen als «FEHLT», das ist normal. Für **Ihre** Seiten muss die Liste «übervoll» leer sein.
2. `python3 pruefen.py lernpfad-ls206-dossier<Kürzel>.html` (Exit 0 = keine Befunde, 1 = Befunde). Befunde auf Seiten anderer Agenten und auf Gerüstseiten ignorieren Sie. Auf Ihren Seiten muss jeder Befund behoben sein oder im Bericht mit Grund stehen.
3. `TAG=<Kürzel> python3 check.py png <Ihre IDs>` und **jede Ihrer Seiten als Bild ansehen** (`_png<Kürzel>/`): nichts abgeschnitten, nichts überlappt, Grafik lesbar, keine halb leeren Seiten, wo es sich vermeiden lässt.

## 9 · Bericht (höchstens 150 Wörter)

1. Seiten-IDs mit Folgeseiten, Zahl der Seiten.
2. Die zwei Prüfbefehle aus Abschnitt 8 mit der Zeile «… Seiten, übervoll: …» und «Ergebnis: … Befunde» samt Exit-Code.
3. Seiten, die Sie nicht als Bild angesehen haben: «ungeprüft, braucht Sichtkontrolle».
4. Lösungspaare, die auf eine Seite passen (für `LSG_ZUSAMMEN`).
5. «Offen für David»: je eine Zeile mit Seiten-ID, Problem, Fundstelle. Ist nichts offen: «nichts».
