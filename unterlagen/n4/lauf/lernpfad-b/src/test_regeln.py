from regeln import check, check_zusatz

def page(b): return f'<section class="page " id="x">{b}</section>'
good = page('<div class="mtz"><img><span>15 Min.</span></div><div class="mts"><span class="syms"><img></span><span>Einzel, Tandem</span></div><ol class="steps"><li><span><b>Notieren</b> Sie.</span></li></ol><div class="fw"><label class="cbl"></label><div class="offen">')
assert check(good) == [], check(good)
bad = page('<p>a · b, die Lehrperson, Fuß</p><div class="mtz"><img><span>12 Min.</span></div><div class="mts"><span class="syms"><img></span><span>Einzelarbeit</span></div><ol class="steps"><li><span>Notieren Sie.</span></li></ol><div class="fw">' + '<label class="cbl"></label>'*3 + '<div class="offen">')
assert len(check(bad)) == 7, check(bad)

# du form and HTML comments (Vorplanung 3.6)
assert check_zusatz('<p>Lesen Sie. Er ruft: «Und du wickelst auch?» Sie sagt „Komm zu mir, du“.</p><style>/* du */</style>') == []
assert check_zusatz('<p>Die Du-Botschaft. Sie und ihr Team.</p>') == []
r = check_zusatz('<!-- Hinweis für die Lehrperson: x --><p>Lies deinen Text. Vergleicht eure Antworten.</p>')
assert len(r) == 3, r
assert check_zusatz('<p>Mensch du hast Rechte. Du gehst.</p>', erlaubt=['Mensch du hast Rechte']) != []
assert check_zusatz('<p>Mensch du hast Rechte.</p>', erlaubt=['Mensch du hast Rechte']) == []

# both are part of check(): per page, and comments also outside the pages
r = check('<!-- Notiz -->' + page('<p>Schreib dir das auf.</p>'))
assert [p for p, _ in r] == ['x', 'Dokument'], r
assert len(check(page('<!-- innen --><p>Sie lesen.</p>'))) == 1, check(page('<!-- innen --><p>Sie lesen.</p>'))
assert check(page('<p>Mensch du hast Rechte.</p>'), erlaubt=['Mensch du hast Rechte']) == []
# E7 (David, 01.12.2026): the comparison with the solution may be a third box
def box(*labels): return page('<div class="fw">' + ''.join(f'<label class="cbl"><input type="checkbox"><span>{x}</span></label>' for x in labels) + '<div class="offen">')
SOL = 'Sie haben mit der Lösung abgeglichen und Fehlendes ergänzt.'
assert check(box('Eins.', 'Zwei.', SOL)) == [], check(box('Eins.', 'Zwei.', SOL))
assert len(check(box('Eins.', 'Zwei.', 'Drei.'))) == 1
assert len(check(box('Eins.', 'Zwei.', 'Drei.', SOL))) == 1          # three real boxes plus the comparison
assert len(check(box('Eins.', 'Zwei.', SOL, SOL))) == 1              # only one comparison is free
assert check(box(SOL)) == []
assert len(check(box())) == 1                                        # no box at all stays a finding
print('OK')
