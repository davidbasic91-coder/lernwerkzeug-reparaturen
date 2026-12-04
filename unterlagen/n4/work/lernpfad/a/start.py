# Cover, map intro, chapter 1 and curriculum picture of LS 2.08. Text word for word from the work dossier.
COVER = dict(bild='wippe.jpg', alt='Drei Personen an einem Balken mit zwei Steinen, der wie eine Wippe auf einer Spitze liegt.',
             titel='Ethische Prinzipien', untertitel='Sich an ethischen Prinzipien orientieren')
KARTE_EINLEITUNG = 'Diese Lernsituation gibt Ihnen Begriffe und einen Ablauf, mit denen Sie Ihr Handeln begründen.'
K1 = lambda c: f"""{KOPF}<h1><b>1</b> Kernthema und Relevanz</h1>
<h2>1.1 Was ist das Thema?</h2>
<div class="intro"><p class="lead">Was tun Sie, wenn zwei wichtige Dinge sich widersprechen?</p><p>Solche Entscheide begegnen Ihnen im Betreuungsalltag. Diese Lernsituation gibt Ihnen Begriffe und einen Ablauf, mit denen Sie Ihr Handeln begründen.</p></div>
<ul><li>Zuerst klären Sie Menschenwürde, Integrität und die vier ethischen Prinzipien.</li><li>Danach prüfen Sie Ihre eigenen Werte und Normen und erkennen, wann ein Dilemma vorliegt.</li><li>Zum Schluss wenden Sie den Sechs-Schritte-Ablauf an einem Fall an.</li></ul>
<h2>1.2 Warum ist das Thema wichtig für Sie?</h2>
<p>Als Fachperson Betreuung treffen Sie täglich Entscheide, die das Leben betreuter Menschen betreffen. Konkret heisst das:</p>
<ul><li>Sie erkennen, welche ethischen Prinzipien in einer Situation wirken.</li><li>Sie begründen Ihr Handeln mit Prinzipien und eigenen Werten, auch vor dem Team.</li><li>Sie gehen ein Dilemma mit einem festen Ablauf an und entscheiden nicht allein.</li></ul>"""
SLP = [dict(bild='slp1.png', alt='Schullehrplan FaBe, Lernsituation 2.08: Sich an ethischen Prinzipien orientieren.')]
VORWISSEN = dict(text='Aktivieren Sie Ihr Vorwissen anhand der folgenden Fragen.', fragen=[
    'Welche Werte sind Ihnen im Umgang mit anderen Menschen wichtig? <b>Notieren</b> Sie zwei.',
    'Wann mussten Sie sich zwischen zwei Dingen entscheiden, die beide wichtig waren? <b>Notieren</b> Sie ein Stichwort. Sie entscheiden selbst, was Sie teilen.',
    'Was bedeutet für Sie «Würde»? <b>Beschreiben</b> Sie es in einem Satz.'])
# The work dossier's own lerncheck (approved by David, D2)
LERNCHECK = dict(punkte=['<b>Füllen</b> Sie den Lerncheck ohne Unterlagen aus.',
                         'Er wird nicht benotet. Er zeigt Ihnen, wo Sie nach diesem Teil stehen und was Sie vertiefen können.'],
                 anweisung='<b>Kreuzen</b> Sie pro Ziel eine Stufe an.',
                 felder=['Wichtigste Erkenntnisse', 'Das möchte ich vertiefen', 'Offene Fragen'])
# The work dossier's lesson plan has no row for the assessment
LERNKONTROLLE = False
