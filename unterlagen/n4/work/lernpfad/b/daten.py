# Key data of one dossier (TEMPLATE). New dossier: copy the scaffold folder, fill in this file and start.py,
# then write teil1.py … teil<n>.py and wissen_*.py. Loaded by build_lernpfad.py; must also run on its own.
# 1 to 9 parts (keys 1 to n of TEILE), 1 to 6 tasks per part.
import re

LS_NR = '2.08'
SLUG = 'ls' + re.sub(r'\D', '', LS_NR)
AUSGABE = f'lernpfad-{SLUG}-dossier'
LS_TITEL = 'Sich an ethischen Prinzipien orientieren'
KOPF = (f'<div class="kopf"><b>BKU1 | LS {LS_NR}:</b> {LS_TITEL}'
        '<br><b>HK a1:</b> Der eigenen Berufsrolle entsprechend handeln</div>')
KENNZEICHEN = True      # data-lz, data-feld, data-baustein for InDesign and the interactive PDF

# Learning goals: wording of the class's specialisation only, operator bold; plus K level
LZ = {
 1: '… die Begriffe Menschenwürde und Integrität mithilfe der Fachliteratur <b>erklären.</b>',
 2: '… ethische Prinzipien mithilfe von Praxisbeispielen selbständig <b>erkennen</b> und <b>beschreiben.</b>',
 3: '… die eigenen Werte und Normen als Fachperson Betreuung <b>erläutern,</b> nach ethischen Prinzipien hin <b>eruieren</b> und in meiner Berufsrolle <b>begründen.</b>',
 4: '… die Problematik von ethischen Dilemmata in typischen beruflichen Handlungssituationen <b>beschreiben</b>',
 5: '… im Betreuungsalltag mithilfe eines strukturierten Ablaufs nach 6-Schritten eine ethische Dilemma-Situation <b>analysieren,</b> einen Entscheid für das Problem/Dilemma <b>finden</b> und das Ergebnis <b>auswerten.</b>',
}
LZK = {1: 'K2', 2: 'K2', 3: 'K4', 4: 'K2', 5: 'K4'}

# Parts: title (HTML), learning goals (keys of LZ), image (opener and signposts), entry question and its minutes,
# tasks (short name for the footer, title, social form, minutes). Images live in bau/img/.
TEILE = {
 1: dict(titel='Ethische Prinzipien und <b>Dilemmata</b>', lz=[1, 2, 3, 4, 5],
         img='wippe.jpg', img_alt='Drei Personen an einem Balken mit zwei Steinen, der wie eine Wippe auf einer Spitze liegt.',
         einstieg='Alois Fragen, erste Runde', e_min=15,
         a=[('A1 Prinzipien', 'Welches Prinzip ist betroffen?', 'Gruppe, Plenum', 20),
            ('A2 Sechs Schritte', 'Das Dilemma in sechs Schritten', 'Gruppe, Plenum', 30),
            ('A3 Alois Fragen', 'Alois Fragen, Ergebnissicherung', 'Einzel, Tandem, Plenum', 20)]),
}

# Page order. Follow-up pages register themselves: INSERT_AFTER.append(('w1', 'w1b')) (name = parent plus letter).
def _teil(n, *wissen, praxis=(), praxis_auftakt=True):
    """Seitenfolge eines Teils. wissen[i] = IDs der Wissensseiten vor Auftrag i+1; praxis = Praxisseiten vor dem letzten Auftrag.
    praxis_auftakt=False: Teil ohne Praxissituation nach dem Auftakt (Seite t<n>p entfällt). Nur mit Praxissituation, wenn sie in der Quelle steht.
    Die Anzahl Aufträge kommt aus TEILE[n]['a']; die Wegweiser t<n>w1 … t<n>w<Aufträge+1> ergeben sich daraus."""
    m = len(TEILE[n]['a'])
    wissen = list(wissen) + [()] * (m - len(wissen))
    ids = [f't{n}o', *([f't{n}p'] if praxis_auftakt else []), f't{n}w1', f't{n}e']
    for i in range(1, m + 1):
        ids += [f't{n}w{i + 1}', *wissen[i - 1], *(praxis if i == m else ()), f't{n}a{i}']
    return ids + [f't{n}s', f't{n}l']

# Per part: _teil(n, [knowledge pages before task 1], [before task 2], …, praxis=[practice pages before the last task])
# A practice situation only if the source has one; without it: praxis_auftakt=False.
ORDER_TEILE = {
 1: _teil(1, ['w1'], ['w2'], ['w3', 'w4', 'w5']),
}
ORDER_MEHR = ['v1']   # extension pages for fast learners (empty list: no section)
ORDER_NACH = ['nach', 'glossar', 'lit']

# Solutions: one per task (l<part><task>) and one per wrap-up (l<part>k); they go into the separate solutions file.
LSG_IDS = [q for n in TEILE for q in [f'l{n}{k}' for k in range(1, len(TEILE[n]['a']) + 1)] + [f'l{n}k']]
