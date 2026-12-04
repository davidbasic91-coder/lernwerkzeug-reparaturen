# Wissen W1 bis W3 (Teil 1 und Teil 2). Fachtext: Fachliche Zusammenfassung LS 2.06, Abschnitte 4 bis 4D, 2 und 2A, 3.
ICONS.update({
 'rings': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
 'child': '<circle cx="12" cy="6" r="3"/><path d="M8 21v-6a4 4 0 0 1 8 0v6M9 11l-3 3M15 11l3 3"/>',
 'elder': '<circle cx="11" cy="5.5" r="2.8"/><path d="M11 9v6M11 15l-2 6M11 15l3 6M7 21l1-8M11 11h4l1 10"/>',
 'layers': '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
 'sparkle': '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z"/>',
})

# ------------------------------------------------------------------ W1
WA_SVG_KREISE = '''<svg viewBox="0 0 270 270" role="img" aria-label="Drei ineinanderliegende Kreise: aussen die umfassende Ebene, in der Mitte der mittlere Bereich, innen der Kernbereich der Sexualität">
<circle cx="135" cy="135" r="130" fill="#e8d6c3" stroke="#a87754" stroke-width="2"/>
<circle cx="135" cy="168" r="92" fill="#c9a07a" stroke="#7d4b33" stroke-width="2"/>
<circle cx="135" cy="196" r="56" fill="#4a2c1e" stroke="#2e1a10" stroke-width="2"/>
<text x="135" y="62" text-anchor="middle" font-size="17" font-weight="700" fill="#4a2c1e">Äusserer Bereich</text>
<text x="135" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#2e1a10">Mittlerer Bereich</text>
<text x="135" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">Kernbereich</text>
</svg>'''

page('w1', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Das Drei-Kreis-Modell der Sexualität nach Sporken', f'→ A1 · S. {c.p("t1a1")}')}{lz(3)}
{kq('Auf welchen drei Ebenen kommt Sexualität vor, und wie begleiten Sie eine betreute Person dabei?')}
<p class="wa-lead">Der Begriff Sexualität bezieht sich grundsätzlich auf Fortpflanzung und Arterhaltung. Das Bedürfnis nach geschlechtlicher Vereinigung ist hormonell gesteuert. Menschliche Sexualität umfasst jedoch mehr. Sporken (1974) unterscheidet drei Ebenen der Sexualität. Sie liegen wie drei Kreise ineinander.</p>
<div class="wa-model">{WA_SVG_KREISE}<ul><li><i style="background:#e8d6c3"></i><b>Äusserer Bereich</b>Umfassende Ebene: die Geschlechtlichkeit im Alltag</li><li><i style="background:#c9a07a"></i><b>Mittlerer Bereich</b>Beziehungen emotional gestalten: Nähe, Zärtlichkeit, Lust</li><li><i style="background:#4a2c1e"></i><b>Kernbereich</b>Innerer Bereich: Intimität, genitale Lust, Geschlechtsakt</li></ul></div>
{table(['Bereich im Schullehrplan', 'Bezeichnung im Careum-Band', 'Inhalt'], [
 ['<b>Innerer Bereich</b>', 'Kernbereich der Sexualität', 'Zwischenmenschliche Intimität, genitale Lust, Geschlechtsakt.'],
 ['<b>Mittlerer Bereich</b>', 'Mittlerer Bereich der Sexualität', 'Die Fähigkeit, zwischenmenschliche Beziehungen emotional auszugestalten. Alle Formen zwischenmenschlicher Nähe, Zärtlichkeiten, die Fähigkeit, körperliche Lust zu erleben.'],
 ['<b>Äusserer Bereich</b>', 'Umfassende Ebene', 'Die allgemeine Tatsache der Geschlechtlichkeit: sich als Mann oder Frau fühlen und geschlechtsbezogenes Alltagsverhalten.']], 'wa-tab')}
{thsrc('Careum HKB C, S. 140, Abb. 12')}
{weiter(c, 'Seite 2 von Wissen W1', 'w1b')}""", toc=('Wissen W1: Das Drei-Kreis-Modell der Sexualität nach Sporken', 2))
INSERT_AFTER.append(('w1', 'w1b'))
INSERT_AFTER.append(('w1b', 'w1c'))
INSERT_AFTER.append(('w1c', 'w1d'))
INSERT_AFTER.append(('w1d', 'w1e'))

_wa_H = ['Thema', 'Mögliche Ziele', 'Handlungsmöglichkeiten (Beispiele)']
_wa_KJ = [
 ['<b>Vielfalt</b>', 'Vielfalt anhand der Unterschiede in der Gruppe aufzeigen; Austausch über Formen des Zusammenlebens; Bilder von Liebesbeziehungen diskutieren.', 'Zwei Gruppen bilden und mindestens fünf Merkmale finden, die anders sind; ein Wohnhaus mit unterschiedlichen Bewohnenden (WG, schwules Paar, Familie) besprechen.'],
 ['<b>Sexuelle Identitäten, sexuelle Lust</b>', 'Vielfalt der Identitätskategorien erkennen und hinterfragen; Auseinandersetzung mit Vorurteilen; Barrieren im Ausleben, Sexualität und Behinderung.', 'Bilder verschiedener Menschen und Paare beschreiben lassen und nachfragen: «Ist es sinnvoll, eine Einteilung nach männlich/weiblich zu machen?»'],
 ['<b>Körperlichkeit</b>', 'Sexuelle Aufklärung; Wissen über Körper, Sexualentwicklung und Veränderungen in der Pubertät, Worte dafür finden; geniessen und entspannen; respektvoller Umgang; Sinne bewusst wahrnehmen.', 'Altersgerechte Aufklärungsbücher; Körperumrisse auf Plakate zeichnen und über Veränderungen in der Pubertät sprechen; Materialien auf der Haut spüren (Federn, Schwamm, Igelbälle); Sinneserfahrungen mit Tönen und Düften.'],
 ['<b>Beziehungen</b>', 'Gemeinsame Sprache für Sexualität; was in einer Beziehung wichtig ist; Wege im Umgang mit Trauer und Trennungsschmerz; eigene Bedürfnisse ernst nehmen.', 'Bezeichnungen für Geschlechtsmerkmale sammeln und einordnen (positiv, abwertend, neutral); Austausch über Verliebtsein und Vorstellungen von Beziehungen.'],
 ['<b>Prävention</b>', 'Vor- und Nachteile von Verhütungsmitteln vergleichen; Wissen über sexuell übertragbare Krankheiten und die Ansteckungsmöglichkeiten von HIV.', 'Gespräch mit Jugendlichen, persönliche Erfahrungen (ab ca. 14 Jahren); Informationsmaterial über Geschlechtskrankheiten und AIDS (ab ca. 14 Jahren).'],
]
_wa_MB = [
 ['<b>Sexualaufklärung</b>', 'Fragen zu körperlichen Veränderungen und Sexualität beantworten (Menstruation, Erektion).', 'Einzelgespräche; Filmabend; Informationsmaterialien in gut verständlicher Sprache.'],
 ['<b>Beziehung und Partnerschaft</b>', 'Unterstützung beim Aufbau und bei der Pflege von Beziehungen; Raum, Beziehungen nach eigenen Vorstellungen zu gestalten.', 'Kontaktmöglichkeiten organisieren (Tanzveranstaltungen, Treffs); Kontaktbörsen für Menschen mit Beeinträchtigung unterstützen; eigene Vorstellungen von Beziehung reflektieren.'],
 ['<b>Kinderwunsch, Elternschaft</b>', 'Den Kinderwunsch offen thematisieren; spürbar machen, was Elternschaft bedeutet; Überforderung vorbeugen.', 'Simulation des Eltern-Seins mit dem «RealCare Baby»; Informationsbroschüren; zu autonomer Lebensführung befähigen.'],
 ['<b>Verhütung</b>', 'Verständliches Grundlagenwissen; Absprache der Möglichkeiten mit der betreuten Person; Selbstbestimmung; Schulung in sicherer Nutzung.', 'Informationsmaterial «Liebe, Sex und Verhütung» in Leichter Sprache.'],
 ['<b>Sexualisierte Gewalt</b>', 'Breite sexuelle Aufklärung; Enttabuisierung von Grenzüberschreitungen; lernen, Grenzüberschreitungen zu erkennen, sich zu wehren und Hilfe zu holen.', '«Charta zur Prävention von sexueller Ausbeutung, Missbrauch und anderen Grenzverletzungen».'],
 ['<b>Sexualassistenz</b>', 'Unterstützung bei der Erfüllung sexueller Bedürfnisse durch ausgebildete Fachpersonen; passive und aktive Sexualassistenz.', 'Passiv: Räume und Rückzugsmöglichkeiten bieten, Hilfsmittel zur Verfügung stellen. Aktiv nur durch professionelle Sexualassistentinnen und -assistenten.'],
]

page('w1b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Grundhaltung und Begleitung von Kindern und Jugendlichen', 'Fortsetzung')}
<h3 style="margin-top:2.5mm">Grundhaltung der Fachperson Betreuung</h3>
<div class="minis c2">
<div>{ico('user')}<b>Individuell</b>Sexualität ist unabhängig von Alter und Beeinträchtigungsgrad sehr individuell. Es gibt nicht «den» Menschen im Alter und nicht «die» Sexualität.</div>
<div>{ico('shield')}<b>Intimsphäre wahren</b>Die betreute Person lebt ihre Sexualität aus, die Intimsphäre aller betreuten Personen bleibt gewahrt.</div>
<div>{ico('hand')}<b>Selbstbestimmung</b>Die Unterstützung führt zu grösstmöglicher Selbstbestimmung und zur Verantwortung für sich und andere. Sexualität gilt als lustvolle Lebensenergie, nicht als bedrohlich oder schamvoll.</div>
<div>{ico('thought')}<b>Haltung reflektieren</b>Die Fachperson überprüft ihre eigene Haltung zu «Sexualität» kritisch. Sexualerziehung ist immer auch Sozialerziehung und mehr als Aufklärung.</div></div>
<h3>Kinder und Jugendliche begleiten</h3>
<p class="wa-lead">Kinder werden in ihrer unbeschwerten Neugier auf den eigenen Körper begleitet. Körpererfahrungen wirken auf das Selbstbild und das spätere Sexualleben. Bei Jugendlichen kommen Themen der Erwachsenenwelt dazu: sexuelle Beziehungen, Verhütung, Schutz vor sexuell übertragbaren Krankheiten.</p>
{table(_wa_H, _wa_KJ[:2], 'wa-tab')}
{thsrc('Careum HKB C, S. 150 bis 153, Tab. 36')}
{weiter(c, 'Seite 3 von Wissen W1', 'w1c')}""")

page('w1c', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Kinder und Jugendliche, Menschen mit Beeinträchtigung', 'Fortsetzung')}
{table(_wa_H, _wa_KJ[2:], 'wa-tab')}
<h3>Menschen mit Beeinträchtigung begleiten</h3>
<div class="minis c2">
<div>{ico('alert')}<b>Oft abgelehnt</b>Ihre Sexualität wird als «unvollkommen» oder unästhetisch gewertet. Menschen mit kognitiver Beeinträchtigung werden häufig lebenslang als Kinder behandelt. Das wirkt auf das Selbstbild.</div>
<div>{ico('heart')}<b>Eigene Bedürfnisse</b>Sie verschaffen sich Lustgefühle, begehren, möchten berühren und berührt werden, sehnen sich nach Intimität und wünschen sich eigene Kinder.</div></div>
<p class="wa-lead" style="margin-top:2.5mm">Sexualität ist mehr als Fortpflanzung und Lustgewinn: Sie ist Kommunikation, Beziehungsgestaltung und Identitätsentwicklung. Jede Eingrenzung dieser Möglichkeiten ist diskriminierend. Die Fachperson steht im Spannungsfeld zwischen den sexuellen Wünschen der betreuten Person und ihrer Verantwortung für deren Wohl und das Wohl der anderen. Sie entscheidet situationsspezifisch, ob sie Raum gibt oder Grenzen setzt.</p>
{thsrc('Careum HKB C, S. 152 bis 154, Tab. 36')}
{weiter(c, 'Seite 4 von Wissen W1', 'w1d')}""")

page('w1d', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Menschen mit Beeinträchtigung begleiten', 'Fortsetzung')}
{table(_wa_H, _wa_MB[:5], 'wa-tab')}
{thsrc('Careum HKB C, S. 155 bis 156, Tab. 37')}
{weiter(c, 'Seite 5 von Wissen W1', 'w1e')}""")

page('w1e', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W1', 'Sexualassistenz und Menschen im Alter', 'Fortsetzung')}
{table(_wa_H, _wa_MB[5:], 'wa-tab')}
{merken('Die Fachpersonen Betreuung dürfen keine aktive Rolle bei der Sexualassistenz übernehmen. Besteht dieses Bedürfnis bei der betreuten Person, wird eine entsprechende Fachstelle einbezogen.')}
{thsrc('Careum HKB C, S. 156, Tab. 37')}
<h3>Menschen im Alter begleiten</h3>
<p class="wa-lead">Die Fachperson Betreuung wertschätzt und respektiert, wie die betreute Person im Alter ihre Sexualität ausleben möchte, und gibt ihr den nötigen Freiraum. Sie gibt ihr auch Raum, über sexualitätsbezogene Lebenserfahrungen zu sprechen. Manche Menschen erinnern sich erst im Alter an belastende Erfahrungen wie Missbrauch in der Kindheit.</p>
<div class="grid3c">
<div>{ico('elder')}<b>Grundbedürfnisse</b>Intimität, körperliche Nähe und Zärtlichkeit bis zum Wunsch nach sexueller Lust durch Selbstbefriedigung oder Sex mit anderen. Mit zunehmender Pflegebedürftigkeit nimmt die sexuelle Aktivität ab.</div>
<div>{ico('eye')}<b>Oft abgesprochen</b>Je hilfsbedürftiger Menschen im Alter werden, umso mehr wird ihnen Sexualität abgesprochen. Das Umfeld reagiert irritiert, wenn sie ihre Sexualität aktiv ausleben.</div>
<div>{ico('alert')}<b>Intimität in der Pflege</b>Sie wird oft ausgeblendet und kann beide Seiten überfordern, etwa bei einer Erektion während der Pflege: peinlich für die betreute Person, Scham, Ekel oder Ablehnung bei der Fachperson.</div></div>
<div class="keyline">{ico('thought')} Ihre Haltung bestimmt, wie Menschen im Alter ihre Sexualität ausleben können und dürfen.</div>
{thsrc('Careum HKB C, S. 157 bis 158')}
{weiter(c, 'Auftrag A1', 't1a1')}""")

# ------------------------------------------------------------------ W2
page('w2', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W2', 'Sexuelle Identität: vier Dimensionen', f'→ Einstieg · S. {c.p("t2e")}')}{lz(2)}
{kq('Aus welchen vier Bausteinen setzt sich die sexuelle Identität zusammen?')}
<div class="merken"><b>Definition</b><div>Die sexuelle Identität beschreibt, wie sich eine Person als sexuelles Wesen wahrnimmt und wie sie von anderen gesehen werden möchte.</div></div>
<div class="grid4">
<div>{ico('user')}<b>Biologisches Geschlecht (englisch: Sex)</b>Die männlichen oder weiblichen Körpermerkmale. Sie sind durch die Geschlechtschromosomen vorgegeben (XY männlich, XX weiblich).</div>
<div>{ico('heart')}<b>Psychisches Geschlecht</b>Wie man sich fühlt: weiblich, männlich oder beides zugleich.</div>
<div>{ico('people')}<b>Soziales Geschlecht (englisch: Gender)</b>Die gesellschaftlichen Erwartungen und Normen, die als typisch männlich oder typisch weiblich angesehen werden.</div>
<div>{ico('compass')}<b>Sexuelle Orientierung</b>Das sexuelle Begehren beziehungsweise die sexuelle Ausrichtung: auf wen sich das Begehren richtet.</div></div>
{thsrc('Careum HKB C, S. 141 bis 142')}
{weiter(c, 'Seite 2 von Wissen W2', 'w2b')}""", toc=('Wissen W2: Sexuelle Identität: vier Dimensionen', 2))
INSERT_AFTER.append(('w2', 'w2b'))

page('w2b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W2', 'Bausteine, Entwicklung und Orientierung', 'Fortsetzung')}
<h3 style="margin-top:3mm">Die Bausteine müssen nicht übereinstimmen</h3>
<div class="minis c3">
<div>{ico('rings')}<b>Intersexualität</b>Menschen haben männliche und weibliche Geschlechtsmerkmale und lassen sich nicht eindeutig einem biologischen Geschlecht zuordnen oder fühlen sich keinem zugehörig.</div>
<div>{ico('cycle')}<b>Transgender</b>Die psychische Geschlechtsidentität unterscheidet sich vom biologischen Geschlecht. Manche möchten ihr biologisches Geschlecht durch eine geschlechtsangleichende Operation ändern.</div>
<div>{ico('sparkle')}<b>Queer, Agender</b>Menschen entscheiden sich bewusst dagegen, nur einer der zwei Geschlechtskategorien zu entsprechen. Sie wechseln zwischen den Geschlechtern und Geschlechterrollen.</div></div>

<h3>Wie sich die Identität und die Orientierung entwickeln</h3>
<div class="minis c2">
<div>{ico('bulb')}<b>Ursachen weitgehend unklar</b>Frühere Erklärungen haben sich als falsch erwiesen. Kindheitserfahrungen und die Eltern-Kind-Beziehung haben keinen wesentlichen Einfluss auf die sexuelle Orientierung.</div>
<div>{ico('steps')}<b>Phasenweise Entwicklung</b>Wichtig sind die «kleine Pubertät» (3. bis 5. Lebensjahr: Zugehörigkeit zu einem Geschlecht) und die Latenzphase (Anziehung zum anderen oder gleichen Geschlecht spüren).</div></div>
<div class="merken"><b>Grundsatz</b><div>Ob hetero-, homo-, bi- oder polysexuell: Jeder Mensch hat das Recht, seine Sexualität frei auszuleben, sofern er keine geltenden rechtlichen Bestimmungen verletzt.</div></div>
{thsrc('Careum HKB C, S. 141 bis 143 und S. 146 bis 148')}
{weiter(c, 'Wissen W3', 'w3')}""")

# ------------------------------------------------------------------ W3
page('w3', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W3', 'Arten von Sexualität', f'→ A1 · S. {c.p("t2a1")}')}{lz(2)}
{kq('Welche Formen sexueller Orientierung gibt es, und was kennzeichnet sie?')}
<p class="wa-lead">Die Einteilung des biologischen Geschlechts in nur zwei Kategorien wird heute kritisch thematisiert. Regeln wie «eine Frau ist biologisch weiblich» oder «eine Frau begehrt einen Mann» lösen sich auf. Beziehungs-, Wohn- und Lebensformen wandeln sich im Lauf des Lebens, ebenso das Begehren. Neben heterosexuellen Beziehungsformen werden vermehrt andere sexuelle Lebensformen offen gelebt.</p>
{table(['Form', 'Beschreibung'], [
 ['<b>Heterosexualität</b>', 'Die am anderen (biologischen) Geschlecht ausgerichtete sexuelle Orientierung. Sie gilt gesellschaftlich als normal und natürlich, weil die Fortpflanzung nur zwischen Mann und Frau möglich ist. Beim Ausleben des sozialen Geschlechts (Gender) gibt es heute mehr Freiräume: «typisch weiblich» oder «typisch männlich» ist bei Kleidungsstil und Verhalten nicht mehr eindeutig.'],
 ['<b>Homosexualität</b>', 'Liebe und sexuelle Orientierung richten sich auf eine Person desselben Geschlechts. Frauen wie Männer können homosexuell sein.'],
 ['<b>Bisexualität</b>', 'Bisexuelle Menschen fühlen sich zu Männern und zu Frauen hingezogen. Die gesellschaftliche Akzeptanz ist grösser als bei Homosexualität, weil auch die heterosexuelle Orientierung enthalten ist.'],
 ['<b>Poly- und Multisexualität</b>', 'Die eigene Geschlechtskategorie und die des Gegenübers sind nicht bedeutsam. Das Begehren richtet sich unabhängig vom biologischen und psychischen Geschlecht aus. Polysexuelle fühlen sich aber nicht zu allen Geschlechtsidentitäten hingezogen.'],
 ['<b>Pansexualität</b>', 'Das Begehren richtet sich auf Menschen aller Geschlechtsidentitäten.']], 'wa-tab')}
{thsrc('Careum HKB C, S. 142 bis 143, Tab. 34')}
{weiter(c, 'Seite 2 von Wissen W3', 'w3b')}""", toc=('Wissen W3: Arten von Sexualität', 2))
INSERT_AFTER.append(('w3', 'w3b'))

page('w3b', 'Wissen', lambda c: f"""{band('wi', 'WISSEN W3', 'Vielfalt in der Begleitung', 'Fortsetzung')}
<div style="height:3mm"></div><div class="cmp2">
<div><b>{ico('eye')}Im Blick der Gesellschaft</b><p>Meist stehen die drei Formen Hetero-, Homo- und Bisexualität im Vordergrund. Grundlage der Einteilung bleibt das biologische Geschlecht, andere Formen wie Transgender werden ausgeklammert.</p></div>
<div><b>{ico('globe')}Vielfalt zeigt Grenzen auf</b><p>Poly-, Multi- und Pansexualität zeigen, dass diese Einteilung zu kurz greift. Frage: Ist ein biologischer Mann mit weiblicher psychischer Identität, der sich von einem Mann angezogen fühlt, homosexuell?</p></div></div>
<div class="merken" style="margin-top:3mm"><b>Merken</b><div>Homosexuelle Aktivitäten zu Beginn der Pubertät sind durchaus üblich und bedeuten noch keine sexuelle Orientierung.</div></div>
<h3>Was das für die Begleitung heisst</h3>
<div class="minis c2">
<div>{ico('globe')}<b>Vielfalt akzeptieren</b>Sexuelle Orientierungen und Identitäten werden als divers und vielfältig akzeptiert, nicht verglichen und nicht (ab)gewertet.</div>
<div>{ico('people')}<b>Diversity-Verständnis</b>Die Vielfalt zeigt sich auch bei Religion, Herkunft, Alter und Beeinträchtigungsformen.</div>
<div>{ico('door')}<b>Raum geben</b>Die betreute Person hat Raum, die Vielseitigkeit ihrer eigenen Identität zu entdecken, mit ihr umzugehen und sie zu leben.</div>
<div>{ico('thought')}<b>Eigene Schubladen erkennen</b>Die Fachperson Betreuung erkennt und hinterfragt ihre eigenen Denkkategorien.</div></div>
<h3>Beispiele für Schubladen, die Sie hinterfragen</h3>
<div class="chips"><span>«Ein Junge spielt nicht mit Puppen.»</span><span>«Betreute Personen im Alter, die sexuell auf Pflegeleistungen reagieren, sind pervers.»</span><span>«Menschen mit Beeinträchtigung, die vor anderen masturbieren, sind zu triebgesteuert.»</span></div>
<div class="keyline">{ico('heart')} Nur so hat die betreute Person den Raum, ihre Identität zu leben.</div>
{thsrc('Careum HKB C, S. 142 und S. 150; Pädagogik/Psychologie, S. 251')}
{weiter(c, 'Auftrag A1', 't2a1')}""")
