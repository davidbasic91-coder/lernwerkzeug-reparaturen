# Part 1: ethical principles and dilemmas. Wording: Arbeitsdossier; practice situation: earlier version of it.

KA.update({'t1a1': 'K2', 't1a2': 'K4', 't1a3': 'K4'})

# ================================================================ Opener
auftakt(1, heute=('In diesem Teil klären Sie Menschenwürde, Integrität und die vier ethischen Prinzipien. Dann prüfen Sie eigene Werte und lernen Dilemmata kennen. Zum Schluss wenden Sie den Sechs-Schritte-Ablauf an und beantworten Alois drei Fragen.', []))

# ================================================================ Practice situation
praxis('t1p', 'Die Kette im Schaufenster',
 [('praxis-spardose.jpg', 'Zwei Männer sitzen an einem Tisch im Wohnzimmer. Der eine schüttet Münzen und Geldscheine aus einem Sparschwein, der andere schaut lächelnd zu.',
   '<p><b>Pierre Sutter</b> (39) ist seit dem Herbst in <b>Nadia</b> verliebt, die mit ihm in der Gärtnerei arbeitet. Im Januar leert er vor <b>Alois</b> seine Spardose: 380 Franken, gespart vom Taschengeld, über das er selbst entscheidet. Sein Berufsbeistand ist <b>Beat Wyss</b>. Die Behörde (KESB) hat ihn eingesetzt. Er verwaltet nur das Einkommen. Am Telefon sagt er Alois: «Es ist sein Geld.» Pierre will Nadia zum Geburtstag die Kette aus dem Schaufenster am Marktplatz kaufen. «Im Bus hält sie meine Hand.» Am Samstag soll Alois mitkommen. «Ja, klar», sagt Alois.</p>'),
  ('praxis-emma.jpg', 'In einem Gang spricht eine Frau mit roten Locken hinter vorgehaltener Hand zu einem jungen Mann, der besorgt schaut. Hinten sind eine Frau mit Tasche und ein Mann mit Schürze.',
   '<p>Am nächsten Morgen nimmt <b>Emma Ricci</b>, Fachperson in Alois Wohngruppe, ihn zur Seite. Nadias Bezugsperson hat ihr erzählt: Nadia mag Pierre, «aber nur als Kollegen». Sie hält im Bus seine Hand nur, weil er ihr beim Einsteigen hilft. «Gibt sie die Kette zurück, bricht für Pierre eine Welt zusammen. Das müssen wir ihm vorher sagen.» Alois zögert. Darf er Pierre weitererzählen, was Nadia einer anderen Fachperson anvertraut hat? Und stimmt es überhaupt? Am Samstag sind Alois und Emma allein für die Wohngruppe da. Begleitet Alois Pierre in die Stadt, fällt der Ausflug der anderen in die Eishalle aus. Laut Hausregel bewilligt die Teamleitung solche Begleitungen. Teamleiterin <b>Claudia Mori</b> setzt «Pierre, Kette» auf die Teamsitzung, ohne Pierre. «Kannst du das vorbereiten, Alois?» Im Gang pfeift Pierre. Alois weiss nicht: Sitzt er in der Sitzung als der, der Pierre Ja gesagt hat? Oder als Fachperson?</p>')],
 'Alois fragt sich:',
 [('Was will Pierre, was befürchtet Emma, und was wiegt für mich schwerer?', 'was will Pierre'),
  ('Darf das Team über Pierres Kette und über das, was Nadia erzählt hat, reden, ohne dass Pierre dabei ist?', 'darf das Team reden'),
  ('Als wer gehe ich in diese Sitzung?', 'als wer')],
 felder=False)

# ================================================================ Entry
einstieg_seite(1, [], 'Arbeitsdossier',
 ['<b>Beantworten</b> Sie die drei Fragen von Alois aus der Praxissituation:'
  '<span class="tq">• Was will <b>Pierre</b>, was befürchtet <b>Emma</b>, und was wiegt für mich schwerer?</span>'
  '<span class="tq">• Darf das Team über <b>Pierres</b> Kette und über das, was <b>Nadia</b> erzählt hat, reden, ohne dass <b>Pierre</b> dabei ist?</span>'
  '<span class="tq">• Als wer gehe ich in diese Sitzung?</span>',
  '<b>Beschreiben</b> Sie im Tandem, wo Sie die Situation gleich und wo verschieden sehen.',
  '<b>Stellen</b> Sie eine Antwort im Plenum vor.'],
 lambda c: nt(66, 'NOTIZEN'),
 ['Zu jeder der drei Fragen steht mindestens ein ganzer Satz in eigenen Worten.',
  'Sie nennen aus dem Tandem einen Punkt, an dem Sie die Situation verschieden sehen.'],
 'Pierre fragt Alois vor der Teamsitzung: «Darf ich die Kette am Samstag kaufen?» <b>Beschreiben</b> Sie, warum Alois jetzt nicht einfach Ja oder Nein sagen kann.',
 'Lesen Sie die Stelle, an der Alois «Ja, klar» sagt: Wem hat er damit etwas versprochen, und wer im Team sieht es anders?',
 'Einzel, Tandem, Plenum',
 intro='<b>Alois</b> hat <b>Pierre</b> schon «Ja, klar» gesagt, und jetzt soll er die Teamsitzung vorbereiten. Sie beantworten seine drei Fragen zuerst ohne Fachwörter.')

# ================================================================ A1
auftrag(1, 1, [2],
 'In den vier Ecken des Raums hängen die vier ethischen Prinzipien. Ich lese Ihnen nacheinander vier Stellen aus der Praxissituation vor. Gehen Sie bei jeder Stelle so vor:', '',
 ['<b>Stellen</b> Sie sich in die Ecke des Prinzips, das bei dieser Stelle am stärksten betroffen ist.',
  '<b>Beschreiben</b> Sie mit Ihrer Gruppe in der Ecke, wessen Anspruch betroffen ist.',
  '<b>Erläutern</b> Sie Ihre Wahl im Plenum mit dem Satz aus dem Glossar, der das Prinzip beschreibt.'],
 lambda c: nt(76, 'NOTIZEN'),
 ['Sie haben bei jeder Stelle eine Ecke gewählt.',
  'Sie haben in der Ecke genannt, wessen Anspruch betroffen ist.',
  'Ihre Erläuterung nennt den Satz aus dem Glossar zum Prinzip.'],
 '<b>Stellen</b> Sie einer anderen Gruppe die Frage, ob das Gerechtigkeitsprinzip im Fall eine Stelle hat.',
 'Fragen Sie bei jeder Stelle zuerst: Wer will hier etwas, und was genau? Beim Satz «Es ist sein Geld.» ist das Pierre.',
 'Eckplakate, Arbeitsdossier')

# ================================================================ A2
_WER = ['Pierre', 'Nadia', 'Alois', 'Emma', 'andere Bewohnende', 'Team']
auftrag(1, 2, [4, 5],
 'Ihre Gruppe geht <b>Alois</b> Situation mit dem Sechs-Schritte-Ablauf durch. Am Ende steht der Vorschlag, den Alois in der Teamsitzung macht.', '',
 ['<b>Beschreiben</b> Sie, was in <b>Alois</b> Situation ethisch heikel ist (ein ethisches Problem wahrnehmen).',
  '<b>Nennen</b> Sie, was Sie über die Situation wissen und welche Informationen noch fehlen (die Situation analysieren).',
  '<b>Analysieren</b> Sie, wer beteiligt ist und welche Interessen, Rechte und Pflichten diese Personen haben (das moralische Problem beschreiben).',
  '<b>Begründen</b> Sie für jede beteiligte Person, wie gewichtig ihr Interesse, Recht oder ihre Pflicht ist, von 1 (unwichtig) bis 5 (sehr wichtig) (die Verhaltensmöglichkeiten betrachten, Güterabwägung).',
  '<b>Formulieren</b> Sie als Gruppe <b>Alois</b> Vorschlag für die Teamsitzung mit guten Gründen (die Entscheidung gemeinsam treffen).',
  '<b>Analysieren</b> Sie: Lässt sich der Entscheid umsetzen? Kann er neue moralische Probleme auslösen (das Ergebnis überprüfen)?'],
 (lambda c: nt(22, 'NOTIZEN ZU SCHRITT 1') + nt(30, 'NOTIZEN ZU SCHRITT 2'),
  lambda c: '<table class="fill g3 t-gut" style="--rh:12mm"><tr><th>Beteiligte Person</th><th>Gewicht von 1 bis 5</th><th>Gut (Interesse, Recht oder Pflicht) und Grund</th></tr>'
            + ''.join(f'<tr><td>{w}</td><td></td><td></td></tr>' for w in _WER) + '</table>'
            + nt(18, 'NOTIZEN ZU SCHRITT 5') + nt(18, 'NOTIZEN ZU SCHRITT 6')),
 ['In Schritt 3 und 4 hat jede der sechs Beteiligten ein Interesse, Recht oder eine Pflicht und ein Gewicht, auch Nadia und die anderen Bewohnenden.',
  'Der Vorschlag stützt sich auf die Gewichtung aus Schritt 4 und auf ein ethisches Prinzip, nicht nur auf das, was Emma gehört hat.',
  'Schritt 6 nennt, ob sich der Entscheid umsetzen lässt, und ein mögliches neues moralisches Problem.'],
 '<b>Stellen</b> Sie einer anderen Gruppe die Frage, was ihren Vorschlag umkehren würde.',
 'Fragen Sie zuerst: Wer ausser Pierre und Emma ist von Alois Entscheid betroffen, und was verliert diese Person?',
 'Arbeitsdossier')

# ================================================================ A3
auftrag(1, 3, [3, 1, 2], '', '',
 lambda c: [f'<b>Vergleichen</b> Sie Ihre Antwort auf Frage 1 vom Einstieg (Arbeitsdossier S. {c.p("t1e")}) mit Ihrer Gewichtung aus dem 2. Arbeitsauftrag: Was hat sich geändert und warum?',
  '<b>Erklären</b> Sie mit der Menschenwürde, warum das Team mit <b>Pierre</b> reden soll und nicht über ihn.',
  '<b>Erläutern</b> Sie mit zwei eigenen Werten und dem Begriff integer sein, als wer Sie als FaBe in die Sitzung gehen.',
  '<b>Besprechen</b> Sie im Tandem Ihre Antworten: Was ist für Sie neu?',
  '<b>Stellen</b> Sie eine Erkenntnis im Plenum vor.'],
 (lambda c: ''.join(nt(60, f'NOTIZEN ZU SCHRITT {i}') for i in (1, 2)), lambda c: nt(70, 'NOTIZEN ZU SCHRITT 3')),
 ['Schritt 1 nennt, was sich seit dem Einstieg geändert hat, und einen Grund dafür.',
  'Schritt 2 erklärt mit der Menschenwürde, warum das Team mit Pierre reden soll, nicht nur mit einer Meinung.',
  'Schritt 3 nennt zwei eigene Werte und verbindet sie mit integer sein, nicht nur mit einer Rolle.'],
 '<b>Formulieren</b> Sie den ersten Satz, mit dem Alois das Thema in der Teamsitzung eröffnet, mit einer Begründung aus einem ethischen Prinzip.',
 'Mir sind … und … wichtig. Integer sein heisst für mich hier … Darum gehe ich als … in die Sitzung.',
 'Arbeitsdossier')

# ================================================================ Wrap-up
sicherung(1, [5], '',
 ['<b>Analysieren</b> Sie Ihre Antwort auf <b>Alois</b> erste Frage. Was will <b>Pierre</b>, was befürchtet <b>Emma</b>, und was wiegt für mich schwerer?',
  '<b>Begründen</b> Sie Ihre Antwort auf <b>Alois</b> zweite Frage. Darf das Team über <b>Pierres</b> Kette reden, ohne dass <b>Pierre</b> dabei ist?',
  '<b>Begründen</b> Sie Ihre Antwort auf <b>Alois</b> dritte Frage. Als wer gehe ich in diese Sitzung?',
  '<b>Vergleichen</b> Sie Ihren Vorschlag aus Auftrag 2 mit Ihrer ersten Vermutung aus dem Einstieg.'],
 (lambda c: ''.join(nt(68, f'NOTIZEN ZU SCHRITT {i}') for i in (1, 2)), lambda c: ''.join(nt(40, f'NOTIZEN ZU SCHRITT {i}') for i in (3, 4))),
 ['Antwort 1 nennt, was Pierre will, was Emma befürchtet und was für Sie schwerer wiegt.',
  'Antwort 2 begründet mit Menschenwürde, Integrität oder Autonomie, ob das Team ohne Pierre reden darf.',
  'Antwort 3 nennt die Rolle, in der Sie in die Sitzung gehen, und den Wert oder das Prinzip dafür. Ihr Vergleich nennt, was sich gegenüber Ihrer ersten Vermutung geändert hat.'],
 '<b>Beschreiben</b> Sie, wie Sie vorgehen, wenn Ihr Team im Betrieb über eine betreute Person ohne sie spricht. Sie entscheiden selbst, was Sie teilen.',
 'Welche Stelle im Fall gehört zu welcher Frage, und welche Zeile Ihrer Tabellen passt dazu?',
 titel='Die drei Fragen von Alois', sozial='Einzel', zeit='20 Min.',
 material='Tabellen aus Auftrag 1 und 2, Vermutungen')

# ================================================================ Solutions
lsg('l11', 'Welches Prinzip ist betroffen?', 't1a1', '''<table class="tw ls"><tr><th>Stelle</th><th>Prinzip und Anspruch</th><th>Satz aus dem Glossar</th></tr>
<tr><td>1: Pierre will Nadia die Kette kaufen. «Es ist sein Geld.»</td><td><b>Autonomie.</b> Betroffen ist Pierres Anspruch: Er entscheidet selbst über sein Taschengeld.</td><td>Das Recht auf ein selbstbestimmtes Leben und auf eigene Entscheidungen.</td></tr>
<tr><td>2: Nadia hat anvertraut, dass sie Pierre «nur als Kollegen» mag.</td><td><b>Nicht schaden.</b> Betroffen sind die Ansprüche von Pierre und Nadia: Das Weitersagen schadet beiden.</td><td>Es schützt vor Eingriffen anderer Menschen.</td></tr>
<tr><td>3: «Pierre soll mit seinen Gefühlen nicht allein bleiben.»</td><td><b>Fürsorge.</b> Betroffen ist Pierres Anspruch: Emma will ihm Gutes tun und für ihn da sein.</td><td>Menschen Gutes tun, ihre Lebensqualität wahren und wenn möglich fördern.</td></tr>
<tr><td>4: Begleitet Alois Pierre in die Stadt, fällt die Eishalle aus.</td><td><b>Gerechtigkeit.</b> Betroffen ist der Anspruch der anderen in der Wohngruppe: Sie verlieren ihren Ausflug in die Eishalle.</td><td>Es geht um gerechtes Verteilen.</td></tr></table>''',
 'Im Fall lassen sich nicht alle Ansprüche zugleich erfüllen.', 'Careum HKB A, S. 31 bis 36', back=('Wissen W1', 'w1'))

lsg('l12', 'Das Dilemma in sechs Schritten', 't1a2', '''<p>Gewichte, Gründe und Vorschlag sind ein Beispiel. Andere Lösungen sind richtig, wenn sie gut begründet sind.</p>
<div class="lv t-eng"><div><b>1 Ethisches Problem</b>Pierre entscheidet selbst über sein Taschengeld. Emma will ihn vor einer Enttäuschung schützen. Was Nadia anvertraut hat, ist auf dem Weg über zwei Personen zu Alois gelangt. Es gibt mehrere Handlungsmöglichkeiten, und nicht alle Ansprüche lassen sich zugleich erfüllen.</div>
<div><b>2 Fakten und fehlende Informationen</b>Bekannt: 380 Franken vom Taschengeld; der Berufsbeistand verwaltet nur das Einkommen; Alois hat «Ja, klar» gesagt; am Samstag sind Alois und Emma allein da; die Teamleitung bewilligt solche Begleitungen. Es fehlt zum Beispiel: Stimmt, was Emma gehört hat? Darf es weitergesagt werden? Was weiss und was will Pierre? Gibt es eine andere Begleitung oder einen anderen Termin?</div></div>
<table class="tw ls t-eng"><tr><th>3 und 4: Wer</th><th>Gut (Interesse, Recht oder Pflicht) und Grund</th><th>Gewicht</th></tr>
<tr><td>Pierre</td><td>Recht, selbst über sein Taschengeld zu entscheiden (Autonomie).</td><td>5</td></tr>
<tr><td>Nadia</td><td>Recht auf seelische Unversehrtheit: Was sie anvertraut hat, betrifft sie persönlich.</td><td>5</td></tr>
<tr><td>Alois</td><td>Interesse, sich treu zu bleiben: Er hat Ja gesagt. Pflicht, ein Dilemma nicht allein zu lösen.</td><td>4</td></tr>
<tr><td>Emma</td><td>Interesse, Pierre vor Schaden zu schützen und für ihn da zu sein (Fürsorge). Sein Recht auf Autonomie steht darüber.</td><td>3</td></tr>
<tr><td>andere Bewohnende</td><td>Interesse am Ausflug in die Eishalle und an einer gerechten Verteilung der Zeit (Gerechtigkeit).</td><td>3</td></tr>
<tr><td>Team</td><td>Pflicht, gemeinsam zu entscheiden. Laut Hausregel bewilligt die Teamleitung die Begleitung.</td><td>4</td></tr></table>
<div class="lv t-eng"><div><b>5 Entscheid, zum Beispiel</b>Pierre wird einbezogen. Er entscheidet selbst, ob er die Kette kauft. Alois gibt Nadias Worte nicht weiter, solange offen ist, ob sie stimmen und ob er sie weitergeben darf. Das Team klärt mit der Teamleitung die Begleitung und sucht eine Lösung für den Ausflug der anderen. Gründe: Autonomie, Nichtschaden und Gerechtigkeit.</div>
<div><b>6 Überprüfen</b>Umsetzbar ist der Entscheid nur, wenn die Teamleitung die Begleitung bewilligt und die Zeit geregelt ist. Ein mögliches neues Problem: Nadia gibt die Kette zurück, und Pierre fragt, warum ihn niemand gewarnt hat. Oder der Ausflug der anderen fällt trotzdem aus.</div></div>''',
 'Komplexe ethische Probleme löst eine Fachperson Betreuung nie allein.', 'Careum HKB A, S. 34 bis 38', back=('Wissen W2', 'w2'))

lsg('l13', 'Alois Fragen, Ergebnissicherung', 't1a3', '''<div class="lv">
<div><b>1 Vergleich mit dem Einstieg</b>Ihre Antwort ist eigen. Prüfen Sie: Sie nennt, was sich geändert hat, und einen Grund. Beispiel: «Zuerst wog für mich Emmas Sorge schwerer. Jetzt wiegt Pierres Recht, selbst zu entscheiden, schwerer, weil das Recht auf Autonomie über den Forderungen der Fürsorge steht.»</div>
<div><b>2 Menschenwürde</b>Die inhärente Würde kommt jedem Menschen von sich aus zu. Er muss sie nicht erwerben. Alle Menschen sind gleichwertig, unabhängig von ihren Fähigkeiten. Wer diese Würde achtet, nimmt auch Pierres Anspruch auf Autonomie ernst. Die Sitzung betrifft sein Geld und seine Gefühle. Darum redet das Team mit ihm und entscheidet nicht über ihn.</div>
<div><b>3 Integer sein, Beispiel</b>«Mir sind Ehrlichkeit und Selbstbestimmung wichtig. Integer sein heisst für mich hier: Ich bleibe mir und meinen Prinzipien treu, halte geltendes Recht und die Normen ein und stehe zu meinen Grenzen und Fehlern. Ich sage offen, dass ich vorschnell Ja gesagt habe. Darum gehe ich als Fachperson Betreuung in die Sitzung.» Ihre Werte sind eigen.</div></div>''',
 'Integer ist, wer sich und seinen Prinzipien treu ist, rechtschaffen handelt und zu den eigenen Grenzen und Fehlern steht.', 'Careum HKB A, S. 34, 36 und 39 bis 40', back=('Wissen W3', 'w3'))

lsg('l1k', 'Ergebnissicherung Teil 1', 't1s', '''<p>Ihre Antworten dürfen anders ausfallen, wenn Sie sie begründen.</p><div class="lv">
<div><b>1 Wille, Befürchtung, Gewicht</b>Pierre will Nadia die Kette zum Geburtstag kaufen, und Alois soll mitkommen. Emma befürchtet: Gibt Nadia die Kette zurück, bricht für Pierre eine Welt zusammen. Beispiel: «Für mich wiegt Pierres Wille schwerer. Er entscheidet selbst über sein Taschengeld. Emmas Sorge nehme ich ernst: Wir sind für ihn da.»</div>
<div><b>2 Reden ohne Pierre</b>Beispiel: «Das Team darf die Sitzung nicht nutzen, um ohne Pierre über seine Kette zu entscheiden. Er entscheidet selbst über sein Taschengeld (Autonomie). Seine Würde verlangt, ihn ernst zu nehmen. Bei einem Dilemma wird die betroffene Person je nach Situation einbezogen. Hier braucht es Pierre.» Auch ein Austausch im Team zur Vorbereitung lässt sich begründen, wenn der Entscheid nicht ohne Pierre fällt.</div>
<div><b>3 Rolle</b>Beispiel: «Ich gehe als Fachperson Betreuung in die Sitzung. Ich begründe mit der Autonomie und sage offen, dass ich Pierre schon Ja gesagt habe. So bleibe ich integer.»</div>
<div><b>4 Vergleich</b>Ihre Antwort ist eigen. Prüfen Sie: Sie nennt, was sich gegenüber Ihrer ersten Vermutung geändert hat, zum Beispiel ein neuer Beteiligter, ein Prinzip als Grund oder eine fehlende Information.</div></div>''',
 'Ein Entscheid im Dilemma braucht gute Gründe und wird nach der Umsetzung überprüft.', 'Careum HKB A, S. 31 bis 40', back=('Wissen W2', 'w2'))
