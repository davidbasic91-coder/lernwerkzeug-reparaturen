#!/usr/bin/env python3
"""Source vs dossier: every line of the work dossier (and the practice situation of the old version) must appear in the HTML.
Prints each missing line. Differences approved by David are listed as expected."""
import html, pathlib, re, sys
H = pathlib.Path(__file__).resolve().parent
def norm(s):
    s = html.unescape(re.sub(r'<(style|script)\b.*?</\1>', ' ', s, flags=re.S))
    s = re.sub(r'</?(b|i|em|strong|span|a)\b[^>]*>', '', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'[\s­]+', '', s)
def lines(path):
    for l in path.read_text().split('\n'):
        t = l.strip()
        if not t or t.startswith('<') or t.startswith('[Verzeichnis') or t.startswith('[Inhalts'): continue
        t = re.sub(r'\[(BILD|SYM)[^\]]*\]', '', t)
        t = re.sub(r'^(\[[^\]]+\]\s*)?(•\s*)?(☐\s*)?', '', t.strip()).strip()
        if len(re.sub(r'\W', '', t)) >= 4: yield t
dossier = norm((H / 'lernpfad-ls208-dossier.html').read_text())
neu = list(lines(H / 'quelltext' / 'arbeitsdossier.txt'))
# the new practice situation is replaced by the old one (David, decision A)
a = next(i for i, t in enumerate(neu) if t.startswith('PRAXISSITUATION'))
b = next(i for i, t in enumerate(neu) if i > a and t.startswith('Alois fragt sich'))
neu = neu[:a] + neu[b + 4:]
alt = list(lines(H / 'quelltext' / 'arbeitsdossier-alt-nur-praxissituation.txt'))
a = next(i for i, t in enumerate(alt) if t.startswith('PRAXISSITUATION'))
b = next(i for i, t in enumerate(alt) if i > a and t.startswith('Alois fragt sich'))
old_praxis = alt[a + 1:b + 4]
def parts(t):
    """A line counts as present if each of its sentences is present."""
    return [p for p in re.split(r'(?<=[.?!»:])\s+|\s{2,}', t) if len(re.sub(r'\W', '', p)) >= 4]
total = missing = 0
for group, src in (('Arbeitsdossier', neu), ('Praxissituation alt', old_praxis)):
    for t in src:
        total += 1
        miss = [p for p in parts(t) if norm(p) not in dossier]
        if miss:
            missing += 1
            print(f'{group}: fehlt «{" | ".join(miss)}»')
print(f'{total} Quellzeilen geprüft, {missing} nicht wörtlich gefunden')
sys.exit(1 if missing else 0)
