# Knowledge pages W1 to W5. Subject text: Fachliche Zusammenfassung LS 2.08, sections 1 to 5.

def _ww_ref(c, nr, pid):
    return f'→ {nr} · S. {c.p(pid)}'

def _ww_tiles(items, cls='ww-tiles'):
    return f'<div class="{cls}">' + ''.join(f'<div><span>{k}</span><b>{t}</b>{x}</div>' for k, t, x in items) + '</div>'

# ------------------------------------------------------------------ W1: four principles (section 2)
page('w1', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Die vier ethischen Prinzipien', _ww_ref(c, 'A1', 't1a1'))}{lz(2)}
{kq('Welche vier Prinzipien leiten Ihr berufliches Handeln?')}
<p class="ww-p">Ethische Prinzipien sind das Fundament, auf dem die moralische Urteilsbildung und das Handeln von Fachpersonen Betreuung aufbauen. Careum HKB A beschreibt sie unter den Buchstaben A bis E: Autonomieprinzip, Nicht-schaden-Prinzip, Fürsorgeprinzip, Gerechtigkeitsprinzip und, als eigener Abschnitt, das Prinzip der Menschenwürde (Wissen W3, Seite {c.p('w3')}).</p>
{_ww_tiles([('A', 'Autonomieprinzip', 'Selbstbestimmung'), ('B', 'Nicht-schaden-Prinzip', 'Nicht schaden'), ('C', 'Fürsorgeprinzip', 'Gutes tun'), ('D', 'Gerechtigkeitsprinzip', 'Gerechtigkeit')])}
<h3>A: Selbstbestimmung (Autonomieprinzip)</h3>
<p class="ww-p">Das Autonomieprinzip ist ein allgemeines ethisches Prinzip, das alle Lebensbereiche betrifft. Der Begriff «Autonomie» setzt sich aus den griechischen Wörtern «autós» (selbst) und «nómos» (Gesetz) zusammen und bedeutet «sich selbst Gesetze geben»: das Recht, ein selbstbestimmtes Leben zu führen und eigene, unabhängige Entscheidungen zu treffen. Mit dem Autonomieprinzip sind zwei Rechte verbunden: selbst zu bestimmen, wie man sein Leben gestalten will, und frei in der Wahl der Handlungen zu sein, die einen selbst betreffen. Die eigene Freiheit endet aber dort, wo die Freiheit anderer beginnt.</p>
{table(['Kriterium', 'Was es bedeutet'], [
 ['<b>Denkleistung</b> (kognitive Komponente)', 'Situation und Folgen der Entscheidung werden verstanden; die Handlung wird rational bestimmt und begründet, indem Bedürfnisse und Wünsche abgewogen werden.'],
 ['<b>Willentlicher Anteil</b> (volitive Komponente)', 'Die Entscheidung oder Handlung ist gewollt und entspricht einem Wunsch oder einem Bedürfnis.'],
 ['<b>Gefühlsbetonter Anteil</b> (affektive Komponente)', 'Die Entscheidung oder Handlung wird als positiv, richtig oder angenehm empfunden.']], 'tw ww-t')}
<p class="ww-cap">Tab. 4: Kriterien einer autonomen Handlung.</p>
{thsrc('Careum HKB A, S. 31')}
{weiter(c, 'Seite 2 von Wissen W1', 'w1b')}""", toc=('Wissen W1: Die vier ethischen Prinzipien', 2))
INSERT_AFTER.append(('w1', 'w1b'))

page('w1b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Die vier ethischen Prinzipien', 'Fortsetzung')}
<h3 style="margin-top:3mm">Zwei Seiten der Freiheit</h3>
<p class="ww-p">Der Freiheitsbegriff gliedert sich in zwei Teile (zitiert nach Tratter 2013, S. 106):</p>
<div class="ww-cmp"><div><b>Willensfreiheit</b>«die Fähigkeit, eigene Ziele zu wollen, die erreicht werden sollen»</div>
<div><b>Handlungsfreiheit</b>«die Fähigkeit, eigene gewollte Ziele zu verwirklichen»</div></div>
<div class="ww-box"><b>{ico('bulb')} Aus der Praxis</b><p>Betreute Menschen, die viel Fremdbestimmung erlebt haben, sind oft nicht mehr in der Lage, eigene Wünsche wahrzunehmen und müssen dazu erst wieder befähigt werden. Fragen stellen oder eine Auswahl von Vorschlägen darlegen kann schon genügen, damit eine betreute Person ihre Wahlmöglichkeiten erkennt. Bei eingeschränkter verbaler Ausdrucksfähigkeit, etwa bei körperlichen oder kognitiven Beeinträchtigungen oder bei kleinen Kindern, kann die Fachperson Betreuung den Willensentscheid auch durch genaue Beobachtung von Mimik und Gestik erkennen.</p></div>
<h3>B: Nicht-schaden-Prinzip</h3>
<p class="ww-p">Das Nicht-schaden-Prinzip schützt vor Eingriffen anderer Menschen, auch vor Eingriffen einer Fachperson Betreuung, die mit dem Wohl der betreuten Person begründet werden. Fürsorgemassnahmen haben zwar grundsätzlich die Absicht, das langfristige Wohl der betreuten Person zu fördern, doch braucht es dafür deren selbstbestimmte Einwilligung: Sie müssen informiert werden, entscheiden können oder an Entscheidungen beteiligt sein. Kann eine betreute Person keine Zustimmung geben, etwa bei einer Demenzerkrankung, gilt weiterhin das Autonomieprinzip in Form der <b>mutmasslichen Zustimmung</b>: Der mutmassliche Wille muss ausfindig gemacht und berücksichtigt werden. Das Recht auf Autonomie steht damit über den Forderungen des Fürsorgeprinzips: Ein Mensch hat die Freiheit, Hilfsangebote abzulehnen.</p>
<p class="ww-p">Das Nicht-schaden-Prinzip verwirklicht sich durch das Recht des Kindes, des Jugendlichen oder des Erwachsenen auf eine sichere Umgebung, auf körperliche und seelische Unversehrtheit (Integrität, vgl. Wissen W4, Seite {c.p('w4')}) und auf Schutz gegen Gefahren.</p>
{thsrc('Careum HKB A, S. 32–34')}
{weiter(c, 'Seite 3 von Wissen W1', 'w1c')}""")
INSERT_AFTER.append(('w1b', 'w1c'))

page('w1c', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Die vier ethischen Prinzipien', 'Fortsetzung')}
<h3 style="margin-top:3mm">C: Gutes tun (Fürsorgeprinzip)</h3>
<p class="ww-p">Das Fürsorgeprinzip ist eng mit dem Nicht-schaden-Prinzip verbunden: Fürsorge bedeutet, Menschen vor Schäden oder Gefahren zu schützen (Nicht-schaden-Prinzip) und ihnen Gutes zu tun, ihre Lebensqualität zu wahren und wenn möglich zu fördern (Fürsorgeprinzip). Das Nicht-schaden-Prinzip hat dabei Vorrang, sowohl in Fürsorge- wie auch in anderen Beziehungen. Als Fachperson Betreuung tragen Sie aufgrund Ihrer speziellen Rolle eine besondere moralische Verantwortung gegenüber den Ihnen anvertrauten Menschen: Sie schützen deren Würde, geben Anerkennung und Zuwendung, bieten angemessene Hilfe an und schaffen Gelegenheiten zur Entwicklung, Bildung und Selbstverwirklichung.</p>
<h3>D: Gerechtigkeitsprinzip</h3>
<p class="ww-p">Gerechtigkeit bedeutet im allgemeinen Sinn «Rechtmässigkeit»; im speziellen Sinn geht es darum, ob ein Tausch oder eine Verteilung gerecht ist.</p>
<div class="ww-cmp"><div><b>Verteilungsgerechtigkeit</b><em>Formel: «Jedem das Gleiche»</em>Alle Personen erhalten dieselben Güter oder Ressourcen.</div>
<div><b>Tauschgerechtigkeit (ausgleichende Gerechtigkeit)</b><em>Formel: «Jedem das Seine»</em>Jede Person erhält, was sie braucht, sodass unterschiedliche Bedürfnisse berücksichtigt werden.</div></div>
<p class="ww-p">In der Arbeit als Fachperson Betreuung erfordert das Gerechtigkeitsprinzip die gerechte Verteilung knapper Ressourcen wie Zeit und emotionaler Zuwendung. Verteilungsgerechtigkeit bedeutet dabei, dass jede betreute Person grundsätzlich Anspruch auf die gleiche Leistung hat, während Tauschgerechtigkeit bedeutet, dass jede Person die Hilfestellung erhält, die sie tatsächlich benötigt.</p>
{thsrc('Careum HKB A, S. 34–36')}
{weiter(c, 'Auftrag A1', 't1a1')}""")

# ------------------------------------------------------------------ W2: dilemmas, six steps (section 5)
_WW_STEPS = [
 'Ein ethisches Problem wahrnehmen.',
 'Die Situation analysieren, die Fakten feststellen. Was weiss ich, was wissen wir über die Situation? Welche Informationen bräuchten wir noch zusätzlich?',
 'Das moralische Problem beschreiben. Wer ist beteiligt oder betroffen? Welche Interessen und Rechte haben die Betroffenen? Wie sieht die Situation rechtlich aus? Welche Pflichten haben die Betroffenen? Welchen Rahmen gibt das Leitbild der Institution vor?',
 'Die Verhaltensmöglichkeiten betrachten. Dazu wird eine Güterabwägung vorgenommen: Wie grundlegend sind die Interessen, wie gewichtig die Rechte, wie vorrangig die Pflichten? Es kann mit einer Skala von 1 (unwichtig) bis 5 (sehr wichtig) gearbeitet werden. Dieser Schritt ist der anspruchsvollste, weil hier oft unterschiedliche Meinungen bestehen.',
 'Kollektive Entscheidungsfindung. Welche Handlungsmöglichkeit wird unter Berücksichtigung der Gewichtung gewählt? Lassen sich gute Gründe dafür angeben?',
 'Evaluation (Überprüfung) des Ergebnisses. Liess sich die Entscheidung ohne Schwierigkeiten umsetzen? Stimmt das Ergebnis mit den Erwartungen überein? Hat das Ergebnis neue moralische Probleme nach sich gezogen? Kann die Entscheidung auch für die künftige Praxis massgebend sein?',
]

page('w2', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W2', 'Ethische Dilemmata: der Sechs-Schritte-Ablauf', _ww_ref(c, 'A2', 't1a2'))}{lz(4)}{lz(5)}
{kq('Wie kommen Sie in einer Zwickmühle zu einem begründeten Entscheid?')}
<p class="ww-p">Von einem <b>Dilemma</b> spricht man, wenn in einer ethischen Entscheidungssituation mehrere Handlungsmöglichkeiten gegeben sind, zwischen denen entschieden werden muss (umgangssprachlich eine «Zwickmühle»). In einer solchen Situation braucht es ethische Urteilsbildung. Komplexe ethische Probleme dürfen und müssen dabei nie von einer Fachperson Betreuung allein gelöst werden: Je nach Situation müssen die betroffene betreute Person selbst, Vorgesetzte und Teammitglieder, Angehörige und gesetzliche Vertretungen sowie Ärztinnen, Therapeuten oder externe Fachstellen einbezogen werden.</p>
<h3>Sechs-Schritte-Ablauf zur Lösung eines ethischen Dilemmas</h3>
<div class="flow4 ww-six">{''.join(f'<div><span>{i}</span><p>{x}</p></div>' for i, x in enumerate(_WW_STEPS, 1))}</div>
{thsrc('Careum HKB A, S. 37–38')}
{weiter(c, 'Auftrag A2', 't1a2')}""", toc=('Wissen W2: Der Sechs-Schritte-Ablauf', 2))

# ------------------------------------------------------------------ W3: human dignity (section 3)
page('w3', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W3', 'Prinzip Menschenwürde', _ww_ref(c, 'A3', 't1a3'))}{lz(1)}
{kq('Was heisst es, die Würde eines Menschen zu achten?')}
<p class="ww-p">Die Achtung vor der Menschenwürde ist nicht nur ein moralisches Gebot, sondern auch eine rechtliche Forderung. Eine eindeutige, allgemein gültige Definition der Menschenwürde gibt es nicht, doch gelten zwei Bedeutungsinhalte als unbestritten:</p>
<h3>Zwei unbestrittene Bedeutungsinhalte</h3>
<div class="ww-two"><div>{ico('shield')}<p>Ein Mensch darf nicht für die Ziele anderer missbraucht oder geopfert werden.</p></div>
<div>{ico('scale')}<p>Alle Menschen sind gleichwertig, unabhängig von ihren Fähigkeiten, Eigenschaften und Verdiensten.</p></div></div>
<h3>Zwei Arten von Würde</h3>
<div class="ww-cmp"><div><b>Inhärente Würde</b>Die wesensmässige, innewohnende Würde, die nicht errungen werden muss, sondern jedem Menschen von sich aus zukommt.</div>
<div><b>Kontingente Würde</b>Die abhängige Würde, die erworben werden muss und von bestimmten Merkmalen abhängt: von der Stellung eines Menschen in der Gesellschaft, seinem Prestige und Ansehen. Sie kann verloren gehen, etwa mit dem Arbeitsplatz.</div></div>
<div class="keyline ww-key">{ico('heart')}<span>Fachpersonen Betreuung sind gefordert, die inhärente Würde der Menschen zu achten und zu wahren, damit dem Würde- und Autonomieanspruch jedes Menschen Rechnung getragen werden kann.</span></div>
{thsrc('Careum HKB A, S. 36')}
{weiter(c, 'Wissen W4', 'w4')}""", toc=('Wissen W3: Prinzip Menschenwürde', 2))

# ------------------------------------------------------------------ W4: integrity (section 4)
page('w4', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W4', 'Integrität', _ww_ref(c, 'A3', 't1a3'))}{lz(1)}
{kq('Wann ist die Integrität eines Menschen geschützt?')}
<p class="ww-p">Betreute Personen haben das Recht auf <b>Integrität</b> (von lateinisch «ganz sein»; Unverletzlichkeit), also auf eine physische (körperliche) und psychische (seelische) Unversehrtheit. Die Persönlichkeit eines Menschen, seine Ganzheit und Unversehrtheit, ist ein zerbrechliches Gut und muss gegen Angriffe von aussen geschützt werden; sie hängt vom respektvollen Verhalten der Mitmenschen und von den gesellschaftlichen Lebensbedingungen ab. Daneben bezeichnet Integrität auch, dass eine Person «integer» ist, das heisst für sich selbst verantwortlich.</p>
<h3>Eine Person gilt als integer, wenn sie …</h3>
{_ww_tiles([('1', '… sich selbst und ihren ethischen Prinzipien treu ist', 'Sie weiss, was sie im Leben will, und steht zu ihrer Meinung, auch bei negativen Konsequenzen.'),
 ('2', '… geltendes Recht und die Normen der Gesellschaft einhält', 'Sie ist rechtschaffen, hat «keine schmutzigen Hände» und geniesst einen guten Ruf.'),
 ('3', '… ein ganzheitliches Bild von sich selbst und ihrem Leben hat', 'Sie steht zu ihren Grenzen und Fehlern, statt sie zu verdrängen oder zu verbergen.')], 'ww-tiles c3')}
<h3>Integritätsverletzung</h3>
<p class="ww-p">Integritätsverletzungen reichen von …</p>
<div class="ww-viol"><div><b>Nötigung, Erpressung oder Zwang</b>jemanden gegen seine Selbsttreue zu etwas bringen</div>
<div><b>Rufmord</b>den guten Ruf ungerechtfertigt beschmutzen, etwa durch Verleumdung oder falsche Verdächtigung</div>
<div><b>Täuschung oder Indoktrination</b>jemandem die Wahrheit über sich und seine Lebenssituation vorenthalten</div>
<div><b>Verletzung der körperlichen, geistigen und seelischen Ganzheit</b>durch Körperverletzung, Vernachlässigung, Missbrauch oder Vergewaltigung</div></div>
<p class="ww-p">Sexueller Missbrauch verletzt sowohl die körperliche wie die seelische Unversehrtheit. Menschen, die in Institutionen betreut werden, sind stark von anderen abhängig und dadurch besonders gefährdet, in ihrer Integrität verletzt zu werden. Ein Leben ganz ohne Integritätsverletzungen ist allerdings nicht möglich.</p>
{thsrc('Careum HKB A, S. 39–41')}
{weiter(c, 'Wissen W5', 'w5')}""", toc=('Wissen W4: Integrität', 2))

# ------------------------------------------------------------------ W5: ethics, values, norms (section 1)
page('w5', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W5', 'Ethik, Werte und Normen', _ww_ref(c, 'A3', 't1a3'))}{lz(3)}
{kq('Woran messen Sie, ob ein Handeln richtig ist?')}
<h3>Was Ethik ist</h3>
<p class="ww-p">Ethik ist ein Teilgebiet der Philosophie. Das Wort stammt vom altgriechischen «ethos» und bedeutet Sitte oder Gewohnheit. Ethik bezieht sich auf die in einer Gesellschaft oder Kultur geltenden Umgangsformen und sucht nach Kriterien, mit denen gutes oder schlechtes Handeln beurteilt werden kann. Ethik ist also das kritische Nachdenken über Moral. Die grundlegenden ethischen Fragen lauten «Was soll ich tun?» oder «Wie verhalte ich mich richtig?».</p>
<p class="ww-p">Berufsethik ist angewandte Ethik und bezieht sich auf die Reflexion der mit einem Beruf verbundenen Wertvorstellungen und moralischen Verbindlichkeiten. Ethisches Handeln im beruflichen Kontext einer Fachperson Betreuung orientiert sich an übergeordneten Massstäben und Kriterien, um in einer Situation «richtig» zu entscheiden und zu handeln. Ethische Prinzipien helfen dabei, Entscheidungen zu fällen und sie vor den betreuten Personen, vor Angehörigen oder vor dem Team fachlich zu begründen.</p>
<h3>Ethik und Moral</h3>
<div class="ww-cmp"><div><b>Ethik</b>Wissenschaft, die sich mit der Moral und ihrer theoretischen Herleitung und Begründung befasst: die abstrakte, übergeordnete Ebene.</div>
<div><b>Moral</b>Die in einer Gemeinschaft geteilte Vorstellung von Handlungen, die für ein gutes Leben geboten oder verboten sind: die konkrete Ebene.</div></div>
<p class="ww-p">Gegenüberstellung nach HEP Band 1: «Moral ist hierbei die in einer Gemeinschaft geteilte Vorstellung von Handlungen, die für ein gutes Leben als geboten oder verboten angesehen werden.»</p>
<h3>Ethische Kompetenz</h3>
<p class="ww-p">Ethische Kompetenz setzt sich aus drei Aspekten zusammen:</p>
{_ww_tiles([('1', 'Theoretisches Wissen', 'um ethische Grundbegriffe und Theorien'),
 ('2', 'Analysekompetenz', 'mit der eine Situation auf ihren ethisch-moralischen Gehalt hin entschlüsselt werden kann'),
 ('3', 'Introspektionsvermögen', 'die Fähigkeit, das eigene Denken, Fühlen und Handeln zu beobachten, zu analysieren und zu reflektieren')], 'ww-tiles c3')}
{thsrc('Careum HKB A, S. 30; HEP Band 1, S. 86–87')}
{weiter(c, 'Seite 2 von Wissen W5', 'w5b')}""", toc=('Wissen W5: Ethik, Werte und Normen', 2))
INSERT_AFTER.append(('w5', 'w5b'))

page('w5b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W5', 'Ethik, Werte und Normen', 'Fortsetzung')}
<h3 style="margin-top:3mm">Normen und Werte</h3>
<div class="ww-cmp"><div><b>Normen</b>Normen bezeichnen, was getan werden soll, um den Respekt vor Werten umzusetzen; als ethische Normen beziehen sie sich auf grundsätzliche, moralische Qualitäten des Handelns.</div>
<div><b>Werte</b>Werte bezeichnen, was als wertvoll angesehen wird und damit sowohl Ziel des Handelns als auch des Schutzes ist, zum Beispiel Freiheit.</div></div>
<div class="ww-box"><b>{ico('scale')} Normen im Alltag</b><p>Normen sind als moralisch geboten oder verboten mit einer Wertung belegt; ihr Übertreten wird bestraft, zum Beispiel mit Missbilligung. Sind moralische Normen zusätzlich gesetzlich verankert, wie das Tötungsverbot, werden sie auch strafrechtlich verfolgt. Ethik und Rechtswissenschaft gelten deshalb beide als normative Wissenschaften: Beide befassen sich mit gesetzten Regeln, nicht mit der Natur wie die Naturwissenschaften.</p></div>
<h3>Wenn Werte und Normen kollidieren</h3>
<p class="ww-p">Verschiedene Werte können miteinander in Konkurrenz treten und müssen gegeneinander abgewogen werden. Eine solche Kollision von Werten und Normen kann sich an drei Stellen abspielen:</p>
{_ww_tiles([('1', 'Innerhalb desselben Wertesystems', 'zum Beispiel Selbstbestimmung gegen Fürsorge'),
 ('2', 'Zwischen verschiedenen Moralsystemen', ''),
 ('3', 'Zwischen Moral und Auslegung', 'zwischen einer allgemein anerkannten Moral und einer individuellen Auslegung derselben Moral')], 'ww-tiles c3')}
<p class="ww-p">Moralische Konflikte werden oft stark emotional ausgetragen, weil die eigenen Grundüberzeugungen betroffen sind. Für schwer wiegende oder weit reichende Konflikte kann eine ethische Fallbesprechung im Team helfen, den Konflikt gemeinsam zu analysieren.</p>
{thsrc('HEP Band 1, S. 88–90')}
{weiter(c, 'Auftrag A3', 't1a3')}""")
