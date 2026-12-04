# Teil 2 · Sexualität und Sexualentwicklung (LZ1, LZ2). Auftakt, Einstieg, A1, A2, Ergebnissicherung, Lösungen l21, l22.
auftakt(2,
 heute=('Sie lernen, wie sich Sexualität entwickelt und was zur sexuellen Identität gehört.',
        [('Entwicklung', 'Phasen nach Freud'),
         ('Arten', 'Aussagen prüfen'),
         ('Leitfragen', 'Zwei Fragen beantworten')]),
 rueckblick=('Teil 1 hat gezeigt, auf welchen Ebenen Sexualität vorkommt.', []))

# ---------------------------------------------------------------- Einstieg
_T2_BEGRIFFE = ['sexuelle Identität', 'biologisches Geschlecht', 'psychisches Geschlecht', 'soziales Geschlecht', 'sexuelle Orientierung']
page('t2e', 'Einstieg', lambda c: f'''{band('a', 'EINSTIEG', TEILE[2]['einstieg'])}{lz(2)}
{meta('15 Min.', 'Einzel/Plenum', f'Moderationskarten, Wissen W2 ({c.wr("w2")})')}<h3>Schritte</h3>
{steps(['<b>Notieren</b> Sie auf je einer Moderationskarte, was Ihnen zu diesen Begriffen als Erstes einfällt: sexuelle Identität, biologisches Geschlecht, psychisches Geschlecht, soziales Geschlecht und sexuelle Orientierung.',
 '<b>Lesen</b> Sie Ihre Gedanken im Plenum vor und hängen Sie die Karten dabei an der Wandtafel auf.',
 '<b>Besprechen</b> Sie im Plenum, wo die Gedanken auf der Wandtafel übereinstimmen und wo sie auseinandergehen.'])}
{end(['Zu jedem der fünf Begriffe steht ein erster Gedanke auf einer Karte.', 'Ihre Karten hängen an der Wandtafel.'],
 '<strong>Notieren</strong> Sie zu einem der fünf Begriffe ein Beispiel aus Ihrem Betreuungsalltag, ohne Namen.',
 'Beginnen Sie mit dem Begriff, der Ihnen am vertrautesten ist. Welches Wort oder welches Bild fällt Ihnen dazu ein?')}
''', toc=(f'Einstieg: {TEILE[2]["einstieg"]}', 2))

# ---------------------------------------------------------------- A1
page('t2a1', 'Auftrag', lambda c: f'''{band('a', 'AUFTRAG A1', TEILE[2]['a'][0][1])}{lz(2)}
{meta('15 Min.', 'Einzel/Plenum', f'Ampelkarten, Wissen W3 ({c.wr("w3")})')}<h3>Schritte</h3>
{steps(['<b>Hören</b> Sie zu, wenn einzelne Aussagen über Formen und Arten der Sexualität vorgelesen werden.',
 '<b>Zeigen</b> Sie mit den Ampelkarten, ob Sie eine Aussage für richtig (Grün), für falsch (Rot) oder für unsicher (Gelb) halten.',
 '<b>Vergleichen</b> Sie Ihre Annahmen mit den Aussagen, die Ihnen gezeigt werden.'])}
{end(['Sie haben zu jeder Aussage eine Ampelkarte gezeigt.', 'Sie haben Ihre Annahmen mit den Aussagen verglichen.'],
 '<strong>Notieren</strong> Sie eine Aussage über Sexualität, die Sie im Alltag gehört haben und bei der Sie unsicher waren, ohne Namen.',
 'Überlegen Sie, ob Sie einen Fall aus dem Betreuungsalltag kennen, der zur Aussage passt. Sind Sie unsicher, zeigen Sie Gelb.')}
{goto(f'✓ Lösung zum Überprüfen: Anhang, Seite {c.p("l21")}', 1)}''',
 toc=(f'1. Arbeitsauftrag: {TEILE[2]["a"][0][1]}', 2))

_T2_PH = ['Orale', 'Anale', 'Phallische', 'Latenz', 'Genitale']
page('t2a2', 'Auftrag', lambda c: f'''{band('a', 'AUFTRAG A2', TEILE[2]['a'][1][1])}{lz(1)}
{meta('45 Min.', 'Gruppe', f'Expert:innenkarten, Wissen W4 ({c.wr("w4")}), W5 ({c.wr("w5")}), W6 ({c.wr("w6")}), Erklärvideos')}<h3>Schritte</h3>
{steps(['<b>Bilden</b> Sie Expert:innengruppen zu fünft: Jede Gruppe übernimmt eine der fünf Phasen nach Freud und füllt die Zeile dieser Phase in der Tabelle aus.',
 '<b>Wechseln</b> Sie in eine Stammgruppe, in der jede der fünf Phasen vertreten ist.',
 '<b>Erklären</b> Sie einander Ihre Phasen, bis alle die ganze Tabelle ausgefüllt haben.',
 '<b>Erstellen</b> Sie danach gemeinsam ein Lernplakat, auf dem Sie erläutern, wie Sie konkret im Praxisalltag vorgehen würden zur Förderung der psychosexuellen Entwicklung.',
 'Danach findet ein Museumsgang mit den Lernplakaten statt. Jede Gruppe <b>stellt</b> ihr Plakat den anderen Lernenden <b>vor</b>.'])}
{goto(f'<span>→ Weiter auf der nächsten Seite: Tabelle (Seite ' + c.p('t2a2b') + ')</span>')}''',
 toc=(f'2. Arbeitsauftrag: {TEILE[2]["a"][1][1]}', 2))
INSERT_AFTER.append(('t2a2', 't2a2b'))
page('t2a2b', 'Auftrag', lambda c: f'''{band('a', 'AUFTRAG A2', TEILE[2]['a'][1][1], 'Fortsetzung')}
<h3>Entwicklungstabelle</h3>
<table class="fill t2p"><tr><th>Phase</th><th>Alter</th><th>Was passiert?</th><th>Persönlichkeitsinstanz</th><th>Praxisbezug</th></tr>
{''.join(f'<tr><td>{p}</td><td></td><td></td><td></td><td></td></tr>' for p in _T2_PH)}</table>
{end(['Alle fünf Zeilen der Tabelle sind ausgefüllt.', 'Sie haben Ihre Phase in der Expert:innengruppe erklärt.', 'Ihre Gruppe hat ihr Lernplakat vorgestellt.'],
 '<strong>Ordnen</strong> Sie ein Verhalten eines Kindes aus Ihrem Betrieb einer Phase zu, ohne Namen.',
 'Beginnen Sie mit dem Alter Ihrer Phase. Was steht in dieser Zeit für das Kind im Mittelpunkt?')}
{goto(f'→ Für Schritt 1: Wissen W4 auf Seite {c.p("w4")} &nbsp;·&nbsp; ✓ Lösung zum Überprüfen: Anhang, Seite {c.p("l22")}', 1)}''')

# ---------------------------------------------------------------- Ergebnissicherung
page('t2s', 'Ergebnissicherung', lambda c: f'''{band('a', 'ERGEBNISSICHERUNG', 'Die zwei Leitfragen')}{lz(1)}{lz(2)}
{meta('20 Min.', 'Einzel/Plenum', 'Tabelle aus Auftrag 2, Notizen aus Einstieg und Auftrag 1')}<h3>Schritte</h3>
{steps(['<b>Beschreiben</b> Sie zur Frage «Wie entwickelt sich die Sexualität eines Menschen von der Geburt bis zum Jugendalter?» fünf Phasen.',
 '<b>Erläutern</b> Sie zur Frage «Welche Arten der Sexualität gibt es, und was gehört zur sexuellen Identität?»',
 '<b>Lesen</b> Sie im Plenum eine Ihrer zwei Antworten vor. Sie entscheiden selbst, was Sie teilen.'])}
<h3>Wie entwickelt sich die Sexualität eines Menschen von der Geburt bis zum Jugendalter?</h3>{notes(32, 'MEINE ANTWORT ZUR ENTWICKLUNG')}
<h3>Welche Arten der Sexualität gibt es, und was gehört zur sexuellen Identität?</h3>{notes(32, 'MEINE ANTWORT ZU ARTEN UND IDENTITÄT')}
{goto(f'<span>→ Weiter auf der nächsten Seite: Fertig, wenn … (Seite ' + c.p('t2sb') + ')</span>')}''',
 toc=('Ergebnissicherung', 2))
INSERT_AFTER.append(('t2s', 't2sb'))
page('t2sb', 'Ergebnissicherung', lambda c: f'''{band('a', 'ERGEBNISSICHERUNG', 'Die zwei Leitfragen', 'Fortsetzung')}
{end(['Fünf Phasen stehen in der richtigen Reihenfolge, mit Alter.', 'Sie haben die Arten der Sexualität und die Dimensionen der sexuellen Identität erläutert.', 'Sie haben eine Ihrer Antworten im Plenum vorgelesen.'],
 '<strong>Beschreiben</strong> Sie, wie Sie auf eine Frage zur Sexualität eines Kindes oder einer betreuten Person reagieren.',
 'Gehen Sie Ihre Tabellen und Notizen der Reihe nach durch. Welche Stelle beantwortet welche Frage?')}''')

# ---------------------------------------------------------------- Lösungen
def _t2ev(rows):
    cls = {'richtig': 'yes', 'falsch': 'no'}
    return '<div class="ev t2m">' + ''.join(f'<div><p>{a}</p><small>{b}</small><span class="{cls[v]}">{v}</span></div>' for a, b, v in rows) + '</div>'
lsg('l21', 'Mythos oder Fakt?', 't2a1', _t2ev([
 ('Eine enge Beziehung zur Mutter macht ein Kind homosexuell.', 'Kindheitserfahrungen haben keinen wesentlichen Einfluss auf die sexuelle Orientierung.', 'falsch'),
 ('Homosexuell können nur Männer sein.', 'Frauen wie Männer können homosexuell sein.', 'falsch'),
 ('Bisexuelle Menschen fühlen sich zu Männern und zu Frauen hingezogen.', 'So lautet die Definition.', 'richtig'),
 ('Pansexuelle Menschen begehren Menschen aller Geschlechtsidentitäten.', 'So lautet die Definition.', 'richtig'),
 ('Biologisches, psychisches und soziales Geschlecht stimmen bei jedem Menschen überein.', 'Die Dimensionen müssen nicht übereinstimmen.', 'falsch'),
 ('Homosexuelle Erfahrungen zu Beginn der Pubertät zeigen, dass jemand homosexuell ist.', 'Sie sind üblich und bedeuten noch keine sexuelle Orientierung.', 'falsch'),
 ('Die sexuelle Orientierung zeigt sich meist schon im Kindesalter.', 'Sie ergibt sich aus dem psychischen Geschlechtsempfinden und zeigt sich meist schon im Kindesalter.', 'richtig'),
 ('Wie sexuelle Orientierungen entstehen, ist heute vollständig geklärt.', 'Es ist weitgehend unklar.', 'falsch')]),
 'Kindheitserfahrungen bestimmen die Orientierung nicht. Wie Orientierungen entstehen, ist weitgehend unklar.',
 'Careum HKB C, S. 141 bis 143; Päd./Psych., S. 251', back=('Wissen W3', 'w3'), solo=True)

lsg('l22', 'Entwicklungstabelle nach Freud', 't2a2', '''<table class="tw t2l" style="width:100%;table-layout:fixed"><colgroup><col style="width:22mm"><col style="width:23mm"><col style="width:50mm"><col style="width:30mm"><col></colgroup><tr><th>Phase</th><th>Alter</th><th>Was passiert?</th><th>Persönlichkeitsinstanz</th><th>Praxisbezug</th></tr>
<tr><td>Orale Phase</td><td>1. Lebensjahr</td><td>Saugen beruhigt. Das Kind steckt alles in den Mund. Aus Nähe entsteht Urvertrauen.</td><td>Es (Lustprinzip)</td><td>Wickeln, Baden und Schmusen vermitteln Nähe und Liebe. Wie Bezugspersonen auf das Nacktsein reagieren und wie sie berühren, prägt die körperliche Selbstwahrnehmung.</td></tr>
<tr><td>Anale Phase</td><td>2. Lebensjahr</td><td>Das Kind kontrolliert den Toilettengang, spielt mit Zurückhalten und Loslassen und wird selbstständiger.</td><td>Ich (Realitätsprinzip)</td><td>Eine streng vorgegebene Sauberkeitserziehung kann stören: Machtspiele lösen Scham und Unsicherheit aus.</td></tr>
<tr><td>Phallische Phase</td><td>3. bis 5. Lebensjahr</td><td>Das Kind merkt bewusst, welchem Geschlecht es angehört. Rollenspiele und Doktorspiele.</td><td>Über-Ich (Moralitätsprinzip)</td><td>Eine Erklärung wie «das ist normal, das wächst noch» stärkt Geschlechterrolle und Selbstwertgefühl.</td></tr>
<tr><td>Latenzphase</td><td>6. bis 12. Lebensjahr</td><td>Schule und Freundschaften stehen im Vordergrund. Sich-Verlieben wird wichtig. Sexualität ist weniger sichtbar, aber nicht weg.</td><td>keine Angabe</td><td>Selbstbefriedigung nicht als abnormal oder schlecht darstellen, sonst entstehen massive Schuldgefühle.</td></tr>
<tr><td>Genitale Phase</td><td>Jugendalter</td><td>Pubertät: Das Geschlecht wird spürbar und sichtbar. Erste sexuelle Erfahrungen mit anderen.</td><td>keine Angabe</td><td>Das Informationsbedürfnis ist hoch. Antworten holen sich Jugendliche bei Gleichaltrigen und vor allem bei der Mutter.</td></tr></table>''',
 'Jede Phase hat ihren Mittelpunkt, zuerst den Mund. Sexualität entwickelt sich und ist vielfältig.', 'Careum HKB C, S. 144 bis 148', back=('Wissen W4', 'w4'), solo=True)
