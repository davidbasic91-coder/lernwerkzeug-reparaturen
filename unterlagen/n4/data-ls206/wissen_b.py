# Wissen W4 bis W6, Nachschlagen, Glossar, Literatur (LS 2.06). Fachtext: Fachliche Zusammenfassung LS 2.06; Glossar und Literatur: Arbeitsdossier 1.5 und 1.6.
ICONS.update({
 'sprout': '<path d="M12 21v-9M12 12c0-4 2.5-6.5 7-6.5 0 4-2.5 6.5-7 6.5zM12 14.5c0-3-2-5-5.5-5 0 3 2 5 5.5 5z"/>',
 'heartpair': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 'layers': '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
 'hourglass': '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
})

def _wb_tl(items, cur=None):
    """Zeitleiste: Liste (Alter, Phase, Krise)."""
    return '<div class="wb-tl">' + ''.join(
        f'<div class="p{i}"><span>{a}</span><b>{p}</b><i>{k}</i></div>' for i, (a, p, k) in enumerate(items, 1)) + '</div>'

# ------------------------------------------------------------------ W4
_WB_PH = [
 ('vor der Geburt', '', ''),
 ('1. Lebensjahr', 'orale Phase', 'Urvertrauen versus Urmisstrauen'),
 ('2. Lebensjahr', 'anale Phase', 'Autonomie versus Scham und Zweifel'),
 ('3. bis 5. Lebensjahr', 'phallische Phase', 'Initiative versus Schuldgefühle'),
 ('6. bis 12. Lebensjahr', 'Latenzphase', 'Werksinn versus Minderwertigkeitsgefühl'),
 ('Jugendalter', 'genitale Phase', 'Identität versus Identitätsdiffusion'),
]
page('w4', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W4', 'Psychosexuelle Entwicklung nach Freud', f'→ A2 · S. {c.p("t2a2")}')}{lz(1)}
{kq('Welche Phasen unterscheidet Freud, und was geschieht in jeder Phase?')}
<p class="wb-lead">Die Entwicklung der sexuellen Identität und Orientierung verläuft nach Sigmund Freud in Phasen. Careum verbindet sie mit der psychosozialen Entwicklung nach Erik Erikson. Die Spalte «Bezugspersonen» nennt, was Erwachsene in dieser Phase prägen oder verhindern können.</p>
<div class="wb-tl">
<div class="p1"><span>1. Lebensjahr</span><b>Orale Phase</b><i>Urvertrauen versus Urmisstrauen</i></div>
<div class="p2"><span>2. Lebensjahr</span><b>Anale Phase</b><i>Autonomie versus Scham und Zweifel</i></div>
<div class="p3"><span>3. bis 5. Lebensjahr</span><b>Phallische Phase</b><i>Initiative versus Schuldgefühle</i></div>
<div class="p4"><span>6. bis 12. Lebensjahr</span><b>Latenzphase</b><i>Werksinn versus Minderwertigkeitsgefühl</i></div>
<div class="p5"><span>Jugendalter</span><b>Genitale Phase</b><i>Identität versus Identitätsdiffusion</i></div></div>
{table(['Alter und Phase', 'Was in dieser Phase geschieht', 'Bezugspersonen'], [
 ('<b>Vor der Geburt</b>', 'Bis zur zwölften Schwangerschaftswoche ist der Embryo biologisch zweigeschlechtlich. Erst nach dem dritten Schwangerschaftsmonat bildet sich eine biologische Geschlechtskategorie.', 'Hautkontakt, Schmusen und Küssen sind die ersten Beziehungserfahrungen. Sie stillen die Bedürfnisse nach Sicherheit, Geborgenheit, Liebe und Zärtlichkeit und prägen die Bindungsfähigkeit.'),
 ('<b>1. Lebensjahr</b><br>orale Phase', 'Der Mund ist das wichtigste Lustorgan des Säuglings. Saugen beruhigt und schafft intensiven Körperkontakt. Der Säugling steckt alles in den Mund.', 'Wickeln, Baden und Schmusen vermitteln Nähe und Liebe, aus denen Urvertrauen entsteht. Wie Bezugspersonen auf das Nacktsein reagieren und wie sie berühren, prägt die körperliche Selbstwahrnehmung.'),
], 'wbt')}
{thsrc('Careum HKB C, S. 143 bis 149, Tab. 35')}
{weiter(c, 'Seite 2 von Wissen W4', 'w4b')}""", toc=('Wissen W4: Psychosexuelle Entwicklung nach Freud', 2))
INSERT_AFTER.append(('w4', 'w4b'))

page('w4b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W4', 'Psychosexuelle Entwicklung nach Freud', 'Fortsetzung')}
<h3 style="margin-top:2mm">2. bis 12. Lebensjahr</h3>
{table(['Alter und Phase', 'Was in dieser Phase geschieht', 'Bezugspersonen'], [
 ('<b>2. Lebensjahr</b><br>anale Phase', 'Der Analbereich löst den Mund als Lustquelle ab. Das Kind interessiert sich für Geschlechtsorgane und Ausscheidungen und fragt nach Gründen. Es kontrolliert den Zeitpunkt des Toilettengangs und spielt mit Zurückhalten und Loslassen. Das bedeutet einen Anstieg von Autonomie und Selbstbestimmung über den eigenen Körper.', 'Eine streng vorgegebene Sauberkeitserziehung kann diesen Prozess stören: Machtspiele und Reaktionen der Eltern lösen Scham und Unsicherheit aus und prägen Selbstwahrnehmung und Geschlechtsidentität.'),
 ('<b>3. bis 5. Lebensjahr</b><br>phallische Phase («kleine Pubertät»)', 'Das Kind nimmt bewusst wahr, einem Geschlecht anzugehören. Berührungen am eigenen Geschlecht sind lustvoll und werden bewusst eingesetzt. Es setzt sich mit Geschlechterrollen auseinander und probiert in Rollenspielen Varianten aus. Typische Spiele: Vater-Mutter-Kind, Doktorspiele, Spiele mit dem eigenen Körper. Die Aufmerksamkeit richtet sich auf die Bezugsperson des anderen Geschlechts.', 'Die Reaktionen der Eltern prägen die Körperwahrnehmung. Eine Erklärung wie «das ist normal, das wächst noch» stärkt Geschlechterrolle und Selbstwertgefühl. Erwachsene Rollenvorbilder prägen die soziale Geschlechtsidentität.'),
 ('<b>6. bis 12. Lebensjahr</b><br>Latenzphase', 'Soziale Lernprozesse (Schule) stehen im Vordergrund. Die Kinder sind aber nicht geschlechtslos, ihre Sexualität ist nur weniger einsehbar. Sie erkunden ihre Geschlechterrolle unter Gleichaltrigen. Sich-Verlieben wird zum wichtigsten Thema (Liebesbriefe, intime Freundschaften, erste Küsse). Selbstbefriedigung dient als Lustquelle, Trost und Einschlafhilfe.', 'Bezugspersonen dürfen Selbstbefriedigung nicht als abnormal oder schlecht darstellen, sonst entstehen massive Schuldgefühle.'),
], 'wbt')}
{thsrc('Careum HKB C, S. 143 bis 149, Tab. 35')}
{weiter(c, 'Seite 3 von Wissen W4', 'w4c')}""")
INSERT_AFTER.append(('w4b', 'w4c'))

page('w4c', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W4', 'Psychosexuelle Entwicklung nach Freud', 'Fortsetzung')}
<h3 style="margin-top:2mm">Jugend- und Erwachsenenalter</h3>
{table(['Alter und Phase', 'Was in dieser Phase geschieht', 'Bezugspersonen'], [
 ('<b>Jugendalter</b><br>genitale Phase', 'Die Pubertät beginnt zu unterschiedlichen Zeitpunkten. Körperliche Veränderungen machen die Geschlechtszugehörigkeit spürbar und sichtbar. Mit Beginn der Pubertät beginnen erste sexuelle Erfahrungen mit anderen. Die Annäherung an den ersten Geschlechtsverkehr geschieht schrittweise (Petting).', 'Nicht heterosexuelle Orientierungen sind eher tabuisiert. Jugendliche mit nicht heterosexueller Orientierung sind in ihrer sexuellen Identität oft sehr verunsichert. Das Informationsbedürfnis ist hoch.'),
 ('<b>Erwachsenenalter</b>', 'Freuds Modell endet mit der Pubertät, das ist ein Kritikpunkt. Sexuelle Entwicklung geschieht ein Leben lang. Themen sind veränderte Lebensbedingungen (Familiengründung) und körperliche Veränderungen (Wechseljahre, Alterungsprozesse).', 'Alterungsprozesse widersprechen dem Bild des lebenslang jungen Menschen. Menschen empfinden sich als unattraktiv und ignorieren ihre Bedürfnisse.'),
], 'wbt')}
{thsrc('Careum HKB C, S. 143 bis 149, Tab. 35')}
{weiter(c, 'Seite 4 von Wissen W4', 'w4d')}""")
INSERT_AFTER.append(('w4c', 'w4d'))

page('w4d', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W4', 'Kindliche Sexualität vom 1. bis 6. Lebensjahr', 'Fortsetzung')}
<p class="wb-lead">Die Übersicht unterscheidet für jedes Lebensjahr drei Bereiche: Erfahrungen mit dem eigenen Körper, Erfahrungen mit anderen samt persönlichen Grenzen sowie die Entwicklung der Geschlechtsidentität und des Sexualwissens.</p>
{table(['Lebensjahr', 'Mit dem eigenen Körper', 'Mit anderen und Grenzen', 'Geschlechtsidentität und Sexualwissen'], [
 ('<b>1.</b>', 'Saugen an Brust oder Flasche, Nuckeln. Ausgeprägte Empfindsamkeit der Haut. Erste lustvolle Erlebnisse durch Berühren der Haut oder der Geschlechtsorgane.', 'Sinnliche Körpererfahrungen bei der Säuglingspflege. Wohlgefühl, Nähe, Vertrauen, vor allem beim Nacktsein.', 'Das Kind erlebt sich als eigene Person, kennt aber noch keine Personenkategorien.'),
 ('<b>2.</b>', 'Erforscht seine Genitalien, wenn die Eltern es zulassen. Die Afterzone wird als Lustquelle entdeckt.', 'Interesse an den Genitalien anderer, vor allem von Eltern und Geschwistern.', 'Die Kategorie männlich/weiblich wird erlernt. Erste Fragen zu Geschlechtsunterschieden, erste Begriffe für Geschlechtsorgane.'),
 ('<b>3.</b>', 'Selbstbefriedigung wird «bewusster» und oft zur Beruhigung eingesetzt. Die sexuelle Neugier wächst.', 'Zeit der Schau- und Zeigelust. Neugier, Ausprobieren und Vergleichen mit Geschwistern und Gleichaltrigen. Einige Kinder reagieren schon schamhaft.', 'Im Spiel werden Unterschiede deutlicher, die eigene Geschlechtsidentität wird erkannt. Erste Vater-Mutter-Kind-Spiele.'),
], 'wbt wbt4')}
{thsrc('Kinderpflege, S. 182 bis 183, Tab. 4.75')}
{weiter(c, 'Seite 5 von Wissen W4', 'w4e')}""")
INSERT_AFTER.append(('w4d', 'w4e'))

page('w4e', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W4', 'Kindliche Sexualität vom 1. bis 6. Lebensjahr', 'Fortsetzung')}
{table(['Lebensjahr', 'Mit dem eigenen Körper', 'Mit anderen und Grenzen', 'Geschlechtsidentität und Sexualwissen'], [
 ('<b>4.</b>', 'Die sexuelle Neugier erstreckt sich auf Forschen und Ausprobieren.', 'Manche Kinder wollen Vater oder Mutter heiraten. Gemeinsames Entdecken unter Gleichaltrigen (Doktorspiele). Nachahmen.', '«Magische» Zeiten mit Fantasie- und Rollenspielen. Erste Fragen zu Schwangerschaft und Geburt.'),
 ('<b>5.</b>', 'Die meisten Kinder spielen bis sechs Jahre an ihren Genitalien herum.', 'Innige Freundschaften mit Liebesgefühlen, Zärtlichkeiten und dem Bedürfnis nach Wärme und Geborgenheit.', 'Die eigene Identität wird stärker, das Kind probiert Rollen aus (Verkleiden).'),
 ('<b>6.</b>', 'Kindliche Selbstbefriedigung ist weitverbreitet.', 'Lust an der Provokation, besonders durch sexualisierte Sprache. Die Kinder verfügen grösstenteils über Körperscham und ziehen Grenzen.', 'Die Geschlechtsidentität verfestigt sich. Freundschaften werden zunehmend im eigenen Geschlecht gelebt.'),
], 'wbt wbt4')}
<p class="wb-gap">In den ersten Lebensjahren sind Beziehung und intime körperliche Nähe auf die engen Bezugspersonen beschränkt. Im Kindergartenalter kommen Beziehungen zu gleichaltrigen Freundinnen und Freunden dazu. Kuscheln und Zärtlichkeiten erfüllen das Bedürfnis nach Anerkennung, Zuneigung und Körperkontakt. Sexuelle Aktivitäten richten sich zunächst auf den eigenen Körper, ab dem dritten Lebensalter auch auf den Körper anderer.</p>
<div class="keyline">{ico('sprout')} Sexuelle Entwicklung beginnt früh und geschieht ein Leben lang.</div>
{thsrc('Kinderpflege, S. 182 bis 183, Tab. 4.75; Careum HKB C, S. 150')}
{weiter(c, 'Wissen W5', 'w5')}""")

# ------------------------------------------------------------------ W5
def _wb_puberty_svg():
    # Zeitachse 8 bis 18 Jahre; Mädchen ca. 10 bis 14,5; Jungen ca. 11,5 bis 16
    x0, w = 120, 540
    def X(a): return x0 + (a - 8) * w / 10
    ticks = ''.join(f'<line x1="{X(a):.0f}" y1="34" x2="{X(a):.0f}" y2="150" stroke="#d8dccb" stroke-width="1"/><text x="{X(a):.0f}" y="26" text-anchor="middle" font-size="15" fill="#3d4a2c">{a}</text>' for a in range(8, 19, 2))
    return f'''<svg class="wb-svg" viewBox="0 0 700 182" role="img" aria-label="Zeitachse der Pubertät: Bei Mädchen beginnt die Reifezeit mit etwa 10 Jahren und ist mit etwa 14 und einem halben Jahr abgeschlossen. Bei Jungen beginnt sie mit etwa 11 und einem halben Jahr und ist nach viereinhalb Jahren weitgehend abgeschlossen." xmlns="http://www.w3.org/2000/svg" font-family="Century Gothic, Questrial, sans-serif">
<text x="10" y="172" font-size="15" fill="#3d4a2c">Alter in Jahren</text>{ticks}
<text x="10" y="80" font-size="16" font-weight="700" fill="#7d4b33">Mädchen</text>
<rect x="{X(10):.0f}" y="58" width="{X(14.5)-X(10):.0f}" height="34" rx="7" fill="#a87754"/>
<text x="{X(10)+8:.0f}" y="80" font-size="15" fill="#fff">ca. 10 bis 14½</text>
<text x="10" y="130" font-size="16" font-weight="700" fill="#4a5a2c">Jungen</text>
<rect x="{X(11.5):.0f}" y="108" width="{X(16)-X(11.5):.0f}" height="34" rx="7" fill="#6f8040"/>
<text x="{X(11.5)+8:.0f}" y="130" font-size="15" fill="#fff">ca. 11½ bis 16</text>
</svg>'''

page('w5', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W5', 'Pubertät: Was sich am Körper verändert', f'→ A2 · S. {c.p("t2a2")}')}{lz(1)}
{kq('Was verändert sich in der Pubertät am Körper, und wie unterscheiden sich die Verläufe?')}
<p class="wb-lead">Mit Beginn des Jugendalters treten starke körperliche Veränderungen auf. Neben einem verstärkten Grössen- und Breitenwachstum und der Veränderung der Gesichtszüge setzt die Geschlechtsreifung ein, ausgelöst durch starke Hormonausschüttungen. Diese Zeit heisst «Reifezeit» oder Pubertät. Die Geschlechtsorgane werden funktionsfähig: beim Mädchen zeigt sich das mit der ersten Regelblutung, beim Jungen mit dem ersten Samenerguss.</p>
<div class="wb-two">
<div><b>{ico('layers')} Primäre Geschlechtsmerkmale</b>Alle inneren und äusseren Organe, die direkt der Fortpflanzung dienen. Beim Mädchen: Gebärmutter, Eierstöcke, Scheide und Klitoris. Beim Jungen: Penis, Hoden und Hodensack.</div>
<div><b>{ico('layers')} Sekundäre Geschlechtsmerkmale</b>Sie hängen nicht direkt mit der Fortpflanzung zusammen, doch unterscheiden sich Frau und Mann dadurch äusserlich. Beim Mädchen etwa breites Becken und Busen, beim Jungen breitere Schultern, Stimmbruch und tiefere Stimme.</div></div>
{_wb_puberty_svg()}
<p>Bei Mädchen beginnt die Reifezeit etwa im Alter von zehn Jahren mit der Entwicklung der Brüste und einem Wachstumsschub. Die erste Menstruation tritt bei den meisten Mädchen mit knapp 13 Jahren auf. Bei Jungen setzt die Pubertät über ein Jahr später ein, mit etwa 11½ Jahren. Erstes Anzeichen ist die Vergrösserung der Hoden, kurz darauf des Penis. Nach viereinhalb Jahren ist die Pubertät auch bei den Jungen weitgehend abgeschlossen. Alle Altersangaben sind Durchschnittswerte, die individuellen Unterschiede können sehr gross sein.</p>
{thsrc('Pädagogik/Psychologie, S. 249 bis 250')}
{weiter(c, 'Seite 2 von Wissen W5', 'w5b')}""", toc=('Wissen W5: Pubertät, genitale Phase', 2))
INSERT_AFTER.append(('w5', 'w5b'))

page('w5b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W5', 'Pubertät: Gefühle, Beziehungen und erste Erfahrungen', 'Fortsetzung')}
<div class="wb-two">
<div><b>{ico('eye')} Körperbild</b>Jugendliche beobachten die körperlichen Veränderungen interessiert und kritisch. Die Unzufriedenheit mit dem eigenen Aussehen wird durch Medien, Werbung und vor allem Social Media verstärkt. Je besser Jugendliche informiert sind und je sensibler die Familie reagiert, desto positiver fällt die Reaktion aus.</div>
<div><b>{ico('chat')} Stimmung und Ablösung</b>Hormone allein erklären die Stimmungsschwankungen nicht. Gute und schlechte Laune hängen eng mit den Situationen zusammen. Die Beziehung zu den Eltern verändert sich, was oft zu Spannungen führt. Die psychologische Distanzierung gilt als wichtige Entwicklungsaufgabe.</div></div>
<h3>Erste sexuelle Erfahrungen</h3>
<div class="wb-steps">
<div><span>1</span><b>Eigener Körper</b>Mit den hormonellen Veränderungen steigt das Interesse an Sexualität. Erste Erfahrungen machen Jugendliche meist mit dem eigenen Körper.</div>
<div><span>2</span><b>Gleichgeschlechtliche Aktivitäten</b>Sie sind zu Beginn der Pubertät durchaus üblich. Damit ist noch keine sexuelle Orientierung verbunden.</div>
<div><span>3</span><b>Schrittweise Kontakte</b>Vom ersten Kuss über Petting bis zum Geschlechtsverkehr. Wichtig ist für die meisten, dass beide Seiten die Kontakte wollen.</div>
<div><span>4</span><b>Beständigere Beziehungen</b>Im Alter von 16 Jahren werden die Beziehungen meist beständiger. Jungen wie Mädchen nennen Partnerschaft, Zuneigung und sozialen Rückhalt als Voraussetzung.</div></div>
<p class="wb-gap">Frühe sexuelle Kontakte sind eher von kurzer Dauer. Für Jungen steht das körperliche Erlebnis im Vordergrund, für Mädchen die Vertiefung der Beziehung. Die wichtigsten Beweggründe für den ersten Sex sind Gefühle der Liebe und Anziehung. Basis sind Vertrauen und Sicherheit: Man muss der Partnerin oder dem Partner zutrauen, Stopp-Signale zu erkennen und ernst zu nehmen.</p>
{thsrc('Pädagogik/Psychologie, S. 250 bis 252; Careum HKB C, S. 151')}
{weiter(c, 'Seite 3 von Wissen W5', 'w5c')}""")
INSERT_AFTER.append(('w5b', 'w5c'))

_WB_ERST = [('14 Jahre', 6, 3), ('15 Jahre', 22, 18), ('16 Jahre', 45, 35), ('17 Jahre', 65, 58), ('18 Jahre', 82, 69)]
def _wb_bars():
    x0, w = 90, 520
    out = ['<svg class="wb-svg" viewBox="0 0 700 250" role="img" aria-label="Anteil der Jugendlichen mit Geschlechtsverkehr nach Alter. Mädchen: 14 Jahre 6 Prozent, 15 Jahre 22, 16 Jahre 45, 17 Jahre 65, 18 Jahre 82. Jungen: 14 Jahre 3 Prozent, 15 Jahre 18, 16 Jahre 35, 17 Jahre 58, 18 Jahre 69." xmlns="http://www.w3.org/2000/svg" font-family="Century Gothic, Questrial, sans-serif">']
    y = 10
    for a, m, j in _WB_ERST:
        out.append(f'<text x="8" y="{y+22}" font-size="15" font-weight="700" fill="#3d4a2c">{a}</text>')
        out.append(f'<rect x="{x0}" y="{y}" width="{m*w/100:.0f}" height="18" rx="4" fill="#a87754"/><text x="{x0+m*w/100+6:.0f}" y="{y+14}" font-size="14" fill="#3d4a2c">{m} %</text>')
        out.append(f'<rect x="{x0}" y="{y+21}" width="{j*w/100:.0f}" height="18" rx="4" fill="#6f8040"/><text x="{x0+j*w/100+6:.0f}" y="{y+35}" font-size="14" fill="#3d4a2c">{j} %</text>')
        y += 47
    out.append('</svg>')
    return ''.join(out)

page('w5c', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W5', 'Alter beim ersten Geschlechtsverkehr und Reifezeit', 'Fortsetzung')}
<h3 style="margin-top:2mm">Anteil der Jugendlichen mit Geschlechtsverkehr, nach Alter</h3>
<div class="wb-leg"><span style="--c:#a87754">Mädchen</span><span style="--c:#6f8040">Jungen</span></div>
{_wb_bars()}
<p class="wb-cap">Ergebnisse einer Befragung sexuell erfahrener Jugendlicher aus dem Jahr 2015.</p>
<div class="wb-two">
<div><b>{ico('globe')} Kultur</b>Sexuelles Verhalten und Erleben ist kulturell bedingt. In einer liberalen Gesellschaft sind Jugendliche früher und entspannter sexuell aktiv als in einem konservativen Umfeld. Erfreulich ist die steigende Bereitschaft von Teenagern zu verhüten.</div>
<div><b>{ico('hourglass')} Früh oder spät entwickelt</b>Wer früh entwickelt ist, wird als älter wahrgenommen und bekommt mehr Freiheiten. Spätentwickler werden eher wie Kinder behandelt und haben häufiger ein geringeres Selbstwertgefühl. Werden Jugendliche von der ersten Regelblutung oder dem ersten Samenerguss unaufgeklärt überrascht, können Ängste entstehen.</div></div>
{thsrc('Pädagogik/Psychologie, S. 252 bis 253')}
{weiter(c, 'Wissen W6', 'w6')}""")

# ------------------------------------------------------------------ W6
page('w6', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W6', 'Die Rolle der Sexualität in der Beziehungsgestaltung', f'→ A2 · S. {c.p("t2a2")}')}{lz(1)}
{kq('Welche Rolle spielt Sexualität in Beziehungen, und wie prägen Beziehungen die Sexualentwicklung?')}
<div class="wb-two2">
<div class="g1"><b>{ico('heartpair')} Nähe und Macht</b>Sexualität vertieft Intimität und Nähe in Beziehungen und wirkt beziehungsfördernd. Ungewollte sexuelle Kontaktformen verstärken dagegen das Machtgefälle in einer Beziehung.</div>
<div class="g2"><b>{ico('sprout')} Beziehung prägt Entwicklung</b>Die Beziehungserfahrungen eines Kindes prägen seine Sexualentwicklung und seine Beziehungsfähigkeit. Das beginnt beim Hautkontakt mit den ersten Bezugspersonen und reicht bis zu den Freundschaften im Kindergartenalter.</div></div>
<h3>Drei Lebensabschnitte</h3>
<div class="wb-tl wb-tl3">
<div class="p1"><span>Jugend</span><b>Lern- und Erfahrungsfeld</b><i>Sexualität ist vor allem in Liebesbeziehungen wichtig. Sie sind ein Lern- und Erfahrungsfeld für Beziehungskompetenzen und für sexuelle Erfahrungen. </i></div>
<div class="p3"><span>Partnerschaft</span><b>Soziale Fähigkeiten</b><i>Damit beide Sexualität als befriedigend erleben, braucht es Einfühlungsvermögen, Rücksichtnahme, Respekt vor den Bedürfnissen des anderen und Beziehungsfähigkeit.</i></div>
<div class="p5"><span>Alter</span><b>Nähe und Zärtlichkeit</b><i>Die Beziehungsbiografie prägt das Bedürfnis nach Nähe und Zärtlichkeit. Berührungen sind ein Zeichen der Zuneigung und Liebe. Fehlen sie, fühlt man sich nicht mehr liebenswert.</i></div></div>
<p>Lustvolle Beziehungen setzen voraus, dass jemand den eigenen Körper ohne Schuldgefühle erfahren hat. Biografische Erfahrungen beeinflussen das Selbstbild, die Entwicklung der sexuellen Identität und die Fähigkeit, Bedürfnisse auszuleben. Sexualität wird heute als natürlicher Bestandteil des Lebens gesehen, aber im Zusammenhang mit Verantwortung für den Partner.</p>
<div class="keyline">{ico('heartpair')} Beziehung und Sexualität prägen sich gegenseitig, ein Leben lang.</div>
{thsrc('Careum HKB C, S. 140, 144, 148, 150, 151 und 157; Pädagogik/Psychologie, S. 253 bis 254')}
{weiter(c, 'Auftrag A2', 't2a2')}""", toc=('Wissen W6: Rolle der Sexualität in der Beziehungsgestaltung', 2))

# ------------------------------------------------------------------ Nachschlagen
page('nach', 'Nachschlagen', lambda c: f"""{KOPF}<div class="nachhead"><div class="over">{ico('book')} NACHSCHLAGEN</div><h1>Zum Nachlesen und <b>Nachschlagen</b></h1>
<p>Hier finden Sie das Glossar und alle Quellen.</p></div>
<div class="nachgrid">
<a href="#glossar" class="alt"><b>{ico('doc')}</b>Glossar<span>S. {c.raw('glossar')}</span></a><a href="#lit" class="alt"><b>{ico('book')}</b>Literatur und Quellen<span>S. {c.raw('lit')}</span></a></div>""",
     toc=('Nachschlagen: Glossar, Quellen', 1))

# ------------------------------------------------------------------ Glossar (18 Begriffe, Arbeitsdossier 1.6)
GLOSSAR = [
 ('Psychosexuelle Entwicklung', 'Die Entwicklung der Sexualität in Phasen nach Sigmund Freud. In jeder Phase steht etwas anderes im Mittelpunkt, zuerst der Mund.'),
 ('Orale Phase', '1. Lebensjahr. Der Mund ist die wichtigste Quelle von Lust, Saugen beruhigt.'),
 ('Anale Phase', '2. Lebensjahr. Das Kind lernt, Ausscheidungen zu kontrollieren, und interessiert sich für seinen Körper. Im HEP: zwei bis drei Jahre.'),
 ('Phallische Phase', '3. bis 5. Lebensjahr, auch «kleine Pubertät». Das Kind merkt bewusst, welchem Geschlecht es angehört.'),
 ('Latenzphase', '6. bis 12. Lebensjahr. Sexualität ist weniger sichtbar, Schule und Freundschaften stehen im Vordergrund, Sich-Verlieben wird wichtig.'),
 ('Genitale Phase', 'Jugendalter mit der Pubertät. Die Geschlechtszugehörigkeit wird spürbar und sichtbar, erste sexuelle Erfahrungen mit anderen beginnen.'),
 ('Doktorspiele', 'Rollenspiele unter Kindern, in denen sie den eigenen und fremden Körper neugierig erkunden.'),
 ('Sexuelle Identität', 'Wie sich ein Mensch als sexuelles Wesen wahrnimmt und von anderen gesehen werden möchte.'),
 ('Biologisches Geschlecht (Sex)', 'Das Geschlecht nach Körpermerkmalen und Chromosomen.'),
 ('Psychisches Geschlecht', 'Das Geschlecht, als das sich ein Mensch fühlt: weiblich, männlich oder beides zugleich.'),
 ('Soziales Geschlecht (Gender)', 'Was die Gesellschaft als typisch männlich oder typisch weiblich erwartet.'),
 ('Sexuelle Orientierung', 'Zu welchem Geschlecht sich ein Mensch sexuell und in der Liebe hingezogen fühlt.'),
 ('Heterosexualität', 'Die sexuelle Orientierung richtet sich auf das andere Geschlecht.'),
 ('Homosexualität', 'Die sexuelle Orientierung richtet sich auf das gleiche Geschlecht.'),
 ('Bisexualität', 'Ein Mensch fühlt sich zu Männern und zu Frauen hingezogen.'),
 ('Pansexualität', 'Das Begehren richtet sich auf Menschen aller Geschlechtsidentitäten.'),
 ('Transgender', 'Das psychische Geschlecht weicht vom biologischen Geschlecht ab.'),
 ('Drei-Kreis-Modell', 'Modell der Sexualität nach P. Sporken mit innerem, mittlerem und äusserem Bereich. Im Careum-Band heissen sie Kernbereich, mittlerer Bereich und umfassende Ebene.'),
]
GLOSSAR.sort(key=lambda t: t[0].lower().replace('ä', 'a').replace('ö', 'o').replace('ü', 'u'))
WB_GLN = [18]
def _wbgl_slices():
    out, i = [], 0
    for n in WB_GLN:
        out.append(GLOSSAR[i:i + n]); i += n
    return [s for s in out if s]
for _i, _s in enumerate(_wbgl_slices()):
    _pid = 'glossar' if _i == 0 else f'glossar{_i + 1}'
    page(_pid, 'Glossar' if _i == 0 else 'Glossar (Fortsetzung)',
         (lambda s, i: lambda c: f"""{band('wi', 'NACHSCHLAGEN', 'Glossar', '' if i == 0 else 'Fortsetzung')}{table(['Fachbegriff', 'Definition'], s, 'gl')}""")(_s, _i),
         toc=('Glossar', 2) if _i == 0 else None)
    if _i > 0: INSERT_AFTER.append(('glossar' if _i == 1 else f'glossar{_i}', _pid))

# ------------------------------------------------------------------ Literatur (Arbeitsdossier 1.5)
def _wbl(titel, zeilen):
    li = ''.join(f'<li>{z}</li>' for z in zeilen)
    return f'<div class="wb-lit-sec"><div class="tit">{titel}</div><ul>{li}</ul></div>'
LITERATUR = f'''<div class="wb-lit">
{_wbl('Kinderpflege (2015)', ['Psychosexuelle Entwicklung (S. 180 bis 185)'])}
{_wbl('HEP, Band 1 (2022)', ['Psychosexuelle Entwicklung (S. 163 bis 164)'])}
{_wbl('HEP, Band 2 (2022)', ['Pubertät (S. 41 bis 44)', 'Partnerschaft &amp; Sexualität (S. 54 bis 56)', 'Sexualität und Schwangerschaft (S. 78 ff)'])}
{_wbl('Pädagogik/Psychologie für die sozialpädagogische Erstausbildung (2021), Westermann Verlag', ['Entwicklung der Sexualität (S. 248 bis 255)'])}
{_wbl('Careum Verlag, Band HKB C (2021): Ermöglichen von Autonomie', ['Sexualität und Partnerschaften (S. 139 bis 159)'])}
</div>'''
page('lit', 'Literatur und Quellen', lambda c: f"""{band('wi', 'NACHSCHLAGEN', 'Literatur und Quellen')}{LITERATUR}""", toc=('Literatur und Quellen', 2))
