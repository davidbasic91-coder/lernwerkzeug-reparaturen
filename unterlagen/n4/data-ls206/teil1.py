# Teil 1 · Ebenen der Sexualität (LZ3). Auftakt, Einstieg, A1, A2, Ergebnissicherung, Lösungen l11 und l12.
auftakt(1,
 heute=('In diesem Teil lernen Sie das Drei-Kreis-Modell der Sexualität kennen. Es zeigt, auf welcher Ebene Sexualität im Betreuungsalltag vorkommt: im inneren, mittleren oder äusseren Bereich.',
        [('Zuordnen', 'Sie ordnen Begriffe und Beispiele den Ebenen zu'),
         ('Begleiten', 'Sie überlegen, wie Sie eine betreute Person in jedem Bereich begleiten und dabei ihre Intimsphäre und Selbstbestimmung wahren'),
         ('Zurück zum Einstieg', 'Zum Schluss kommen Sie auf Ihre Begriffe aus dem Einstieg zurück')]),
 rueckblick=None)

# ---------------------------------------------------------------- Einstieg
page('t1e', 'Einstieg', lambda c: f'''{band('a', 'EINSTIEG', TEILE[1]['einstieg'])}{lz(3)}
{meta('10 Min.', 'Einzel/Plenum', 'Moderationskarten, Arbeitsdossier')}<h3>Schritte</h3>
{steps(['<b>Diskutieren</b> Sie im Tandem, was Menschen benötigen, um eine sexuelle Beziehung einzugehen und was Ihnen zu Sexualität im Betreuungsalltag einfällt.',
 '<b>Notieren</b> Sie drei Erkenntnisse aus dieser Diskussion sowie drei Begriffe rund um Sexualität auf Moderationskarten.',
 'Lesen Sie Ihre drei Erkenntnisse und Begriffe in der Klasse vor und hängen Sie die Moderationskarten an der Wandtafel auf.'])}
<div class="wichtig"><b>WICHTIG:</b> Sie entscheiden selbst, was Sie teilen.</div>
{end(['Sie haben drei Wörter notiert.', 'Sie haben ein Wort vorgelesen.'],
 'Notieren Sie eine Situation aus Ihrem Betrieb, in der Sexualität ein Thema war, ohne Namen.',
 'Denken Sie an Pflege, an Fragen von Kindern oder an Nähe und Zärtlichkeit.')}''',
 toc=(f'Einstieg: {TEILE[1]["einstieg"]}', 2))

# ---------------------------------------------------------------- A1
_T1_LISTE = ['Umarmen', 'Orgasmus', 'Liebe', 'Zwei Bewohner:innen halten Händchen', 'Ein Kind sagt: «Ich bin ein Mädchen»', 'Paar hat Geschlechtsverkehr',
             'Zärtlichkeit', 'Partner:innenschaft', 'Selbstbefriedigung', 'Ein Bewohner rasiert sich jeden Morgen den Bart',
             'Männer sind in der Kita-Betreuung in der Minderheit', 'Zwei Kinder spielen «Doktorspiele»']
page('t1a1', 'Auftrag', lambda c: f'''{band('a', 'AUFTRAG A1', TEILE[1]['a'][0][1])}{lz(3)}
{meta('15 Min.', 'Tandem', f'Erklärvideo, Wissen W1 ({c.wr("w1")}), Arbeitsdossier')}<h3>Schritte</h3>
{steps(['Schauen Sie das Erklärvideo zum Drei-Kreis-Modell der Sexualität nach Sporken.',
 '<b>Ordnen</b> Sie die Einträge aus der Liste sowie Ihre Begriffe aus dem Einstieg den drei Bereichen in der Tabelle zu.',
 '<b>Vergleichen</b> Sie Ihre Zuordnung im Plenum.'])}
<h3>Begriffe und Beispiele zum Einordnen</h3>
<div class="ent">{''.join(f'<span>{x}</span>' for x in _T1_LISTE)}</div>
<p class="entplus"><b>Dazu:</b> Ihre drei Begriffe aus dem Einstieg</p>
{goto(f'<span>→ Weiter auf der nächsten Seite: Tabelle und Fertig, wenn … (Seite ' + c.p('t1a1b') + ')</span>')}''',
 toc=(f'1. Arbeitsauftrag: {TEILE[1]["a"][0][1]}', 2))
INSERT_AFTER.append(('t1a1', 't1a1b'))
page('t1a1b', 'Auftrag', lambda c: f'''{band('a', 'AUFTRAG A1', TEILE[1]['a'][0][1], 'Fortsetzung')}
<p class="entplus">Zu ordnen: die zwölf Einträge der Liste auf Seite {c.p('t1a1')} und Ihre drei Begriffe aus dem Einstieg.</p>
<table class="fill t1z"><tr><th>Bereich nach Sporken</th><th>Zugeordnete Einträge</th></tr>
<tr><td>Innerer Bereich (Kernbereich)</td><td></td></tr><tr><td>Mittlerer Bereich</td><td></td></tr><tr><td>Äusserer Bereich (umfassende Ebene)</td><td></td></tr></table>
{end(['Alle Einträge der Liste stehen in einem der drei Bereiche.', 'Ihre eigenen Begriffe aus dem Einstieg stehen ebenfalls in einem Bereich.', 'Sie haben Ihre Zuordnung mit einer anderen Gruppe verglichen.'],
 '<strong>Erläutern</strong> Sie, warum sich ein Eintrag aus der Liste auch einem zweiten Bereich zuordnen lässt.',
 'Nehmen Sie einen Eintrag aus der Liste. Welcher der drei Bereiche aus dem Video steht ihm am nächsten?')}
{goto(f'✓ Lösung zum Überprüfen: Anhang, Seite {c.p("l11")}', 1)}''')

def _l11_bereich(cls, kopf, sub, text, eintraege):
    return (f'<div class="{cls}"><b>{kopf}</b><i>{sub}</i><p>{text}</p><ul>' + ''.join(f'<li>{e}</li>' for e in eintraege) + '</ul></div>')
lsg('l11', 'Die Einträge in den drei Bereichen', 't1a1', ('<div class="sp3">'
 + _l11_bereich('in', 'Innerer Bereich', 'Kernbereich', 'Zwischenmenschliche Intimität, genitale Lust, Geschlechtsakt.',
                ['Selbstbefriedigung', 'Orgasmus', 'Paar hat Geschlechtsverkehr'])
 + _l11_bereich('mi', 'Mittlerer Bereich', '', 'Die Fähigkeit, zwischenmenschliche Beziehungen emotional auszugestalten: alle Formen zwischenmenschlicher Nähe, Zärtlichkeiten, die Fähigkeit, körperliche Lust zu erleben.',
                ['Umarmen', 'Zärtlichkeit', 'Zwei Bewohner:innen halten Händchen', 'Zwei Kinder spielen «Doktorspiele»', 'Partner:innenschaft'])
 + _l11_bereich('au', 'Äusserer Bereich', 'umfassende Ebene', 'Die allgemeine Tatsache der Geschlechtlichkeit: sich als Mann oder Frau fühlen und geschlechtsbezogenes Alltagsverhalten.',
                ['Ein Kind sagt: «Ich bin ein Mädchen»', 'Liebe', 'Ein Bewohner rasiert sich jeden Morgen den Bart', 'Männer sind in der Kita-Betreuung in der Minderheit'])
 + '</div><p class="zwei">Manche Begriffe passen in zwei Ebenen: Begründen Sie Ihre Wahl.</p>'),
 'Sexualität ist mehr als Geschlechtsverkehr.', 'Careum HKB C, S. 140', back=('Wissen W1', 'w1'))

# ---------------------------------------------------------------- A2
def _pm(label, n):
    return f'<div><span>{label}</span><textarea class="tf" aria-label="{label}"></textarea></div>'
page('t1a2', 'Auftrag', lambda c: f'''{band('a', 'AUFTRAG A2', TEILE[1]['a'][1][1])}{lz(3)}
{meta('15 Min.', 'Einzel, Gruppe, Plenum', f'Placemat, Wissen W1 ({c.wr("w1")})')}<h3>Schritte</h3>
{steps(['<b>Beschreiben</b> Sie einzeln auf Ihrem Feld des Placemats in je einem Satz, wie Sie eine betreute Person im inneren, mittleren und äusseren Bereich begleiten können (erfundene Beispiele sind erlaubt).',
 '<b>Vergleichen</b> Sie reihum Ihre Sätze mit den Feldern der anderen Gruppenmitglieder.',
 'Einigen Sie sich auf drei Unterstützungsmassnahmen für betreute Personen und tragen Sie diese ins mittlere Feld des Placemats ein.',
 'Stellen Sie Ihre drei Unterstützungsmassnahmen im Plenum vor.'])}
{end(['Auf Ihrem Feld steht für jeden der drei Bereiche ein Satz.', 'Im mittleren Feld stehen drei gemeinsame Unterstützungsmassnahmen.'],
 '<strong>Beschreiben</strong> Sie, worin sich Ihre Begleitung im inneren und im äusseren Bereich unterscheidet.',
 'Wählen Sie einen Begriff aus Ihrer Zuordnung in Auftrag 1. Wie könnten Sie eine betreute Person unterstützen, wenn dieses Thema im Alltag vorkommt?')}
{goto(f'✓ Lösung zum Überprüfen: Anhang, Seite {c.p("l12")}', 1)}''',
 toc=(f'2. Arbeitsauftrag: {TEILE[1]["a"][1][1]}', 2))

lsg('l12', 'Begleiten in den drei Bereichen', 't1a2', '''<p>Mögliche Lösung. Ihre Sätze und Beispiele dürfen anders lauten.</p>
<div class="sp3 tri"><div class="in"><b>Drei Ebenen</b><ul><li>Innen</li><li>Mitte</li><li>Aussen</li></ul></div>
<div class="mi"><b>Ihre Aufgabe</b><ul><li>Ermöglichen</li><li>Wahren</li><li>Fördern</li></ul></div>
<div class="au"><b>Betreute begleiten</b><ul><li>Wahrnehmen</li><li>Da sein</li><li>Benennen</li><li>Achten</li></ul></div></div>
<table class="tw ls t1u"><tr><th>Thema</th><th>Mögliche Unterstützung</th></tr>
<tr><td>Ihre Haltung</td><td>Sexualität ist etwas sehr Individuelles. Sie ermöglichen der betreuten Person, ihre Sexualität auszuleben, wahren die Intimsphäre aller und fördern die Selbstbestimmung. Dafür hinterfragen Sie Ihre eigene Haltung.</td></tr>
<tr><td>Kinder und Jugendliche</td><td>Neugier und Erkundungsverhalten wahrnehmen. Eine verlässliche Gesprächspartnerin oder ein verlässlicher Gesprächspartner sein. Eine angemessene Sprache verwenden, zum Beispiel für die Geschlechtsteile. Grenzen und Schamgefühl achten. Bei Jugendlichen kommen Beziehungen, Verhütung und Schutz vor sexuell übertragbaren Krankheiten dazu.</td></tr></table>''',
 'Begleiten heisst: Intimsphäre wahren und Selbstbestimmung fördern.', 'Careum HKB C, S. 150 bis 159; Kinderpflege, S. 184 bis 185', back=('Wissen W1', 'w1'))

# ---------------------------------------------------------------- Ergebnissicherung
page('t1s', 'Ergebnissicherung', lambda c: f'''{band('a', 'ERGEBNISSICHERUNG', 'Zurück zum Einstieg')}{lz(3)}
{meta('20 Min.', 'Einzel/Plenum', 'Notizen aus Einstieg, Auftrag 1 und 2')}<h3>Schritte</h3>
{steps(['Nehmen Sie Ihre drei Begriffe aus dem Einstieg und Ihre Zuordnungen aus Auftrag 1.',
 '<b>Beschreiben</b> Sie zu einem Ihrer Begriffe in zwei Sätzen, wie Sie eine betreute Person dabei begleiten können.',
 '<b>Ergänzen</b> Sie eine weitere Massnahme, die die Intimsphäre und Selbstbestimmung Ihrer Klient:innen wahrt.',
 'Lesen Sie im Plenum Ihre Antwort vor. Sie entscheiden selbst, was Sie teilen.'])}
{notes(34, 'MEINE DREI BEGRIFFE AUS DEM EINSTIEG')}
{notes(34, 'MEIN GEWÄHLTER BEGRIFF UND SEIN BEREICH NACH AUFTRAG 1')}
{goto(f'<span>→ Weiter auf der nächsten Seite: zwei Felder und Fertig, wenn … (Seite ' + c.p('t1sb') + ')</span>')}''',
 toc=('Ergebnissicherung', 2))
INSERT_AFTER.append(('t1s', 't1sb'))
page('t1sb', 'Ergebnissicherung', lambda c: f'''{band('a', 'ERGEBNISSICHERUNG', 'Zurück zum Einstieg', 'Fortsetzung')}
{notes(55, 'SO BEGLEITE ICH EINE BETREUTE PERSON (ZWEI SÄTZE)')}
{notes(45, 'EINE WEITERE MASSNAHME, DIE INTIMSPHÄRE UND SELBSTBESTIMMUNG WAHRT')}
{end(['Zu einem Begriff stehen zwei Sätze zur Begleitung.', 'Eine weitere Massnahme ist ergänzt.', 'Die Massnahme wahrt Intimsphäre und Selbstbestimmung.'],
 '<strong>Beschreiben</strong> Sie, wie Sie auf eine Frage zur Sexualität eines Kindes oder einer betreuten Person reagieren.',
 'Schauen Sie, in welchem Bereich Ihr Begriff in Auftrag 1 steht. Welche Massnahme aus Ihrem Placemat gibt es dort schon, welche fehlt?')}''')
