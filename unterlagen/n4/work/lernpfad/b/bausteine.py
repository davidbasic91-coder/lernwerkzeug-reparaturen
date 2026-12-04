# Shared building blocks for all dossiers: task page, entry page, wrap-up page, check lists, questions.

SPLIT = set()  # page ids whose fields move to a follow-up page; filled by the dossier

def nt(h, label):
    return f'<div class="notes nt" style="--nh:{h}mm"><span>{label}</span>{tf(label=label.capitalize())}</div>'

# K level per task (may differ from the level of the learning goal); filled by the dossier
KA = {}

def aintro(einstieg, ziel, k=''):
    """Only what the source has: an empty text leaves its line out, both empty leave the box out."""
    p = (f'<p><b>Worum es geht:</b> {einstieg}</p>' if einstieg else '') + (f'<p><b>Ziel:</b> {ziel}</p>' if ziel else '')
    return f'<div class="aintro">{p}</div>' if p else ''

def _zeit(n, k, zeit):
    return zeit or f'{TEILE[n]["a"][k - 1][3]} Min.'

def auftrag(n, k, lzs, einstieg, ziel, schritte, felder, fertig, zusatz, hilfe, material, zeit=None, folge=None, lsg_ok=True, split=False, folge2=None):
    """Auftragsseite t<n>a<k>. felder: lambda c: HTML. folge, folge2: lambda c: HTML für Folgeseiten (b, c).
    split=True: die Felder kommen auf die erste Folgeseite. «Fertig, wenn» und Lösungsverweis stehen auf der letzten Seite."""
    T = TEILE[n]['a'][k - 1]
    pid = f't{n}a{k}'
    split = split or pid in SPLIT
    rest = None
    if isinstance(felder, tuple): felder, rest = felder  # (Seite 1, Folgeseite): Trennung an einer sinnvollen Stelle
    conts = ([felder] if split else []) + ([rest] if rest else []) + [f for f in (folge, folge2) if f]
    ids = [pid] + [pid + 'bcd'[i] for i in range(len(conts))]
    def tail(c):
        return end(fertig, zusatz(c) if callable(zusatz) else zusatz, hilfe)  # Lösungen: eigenes Dokument, kein Verweis
    def nxt(c, i):
        return goto(f'<span>→ Weiter auf der nächsten Seite (Seite {c.p(ids[i + 1])})</span>')
    def body(c):
        h = (band('a', f'AUFTRAG A{k}', T[1]) + ''.join(lz(z) for z in lzs) + aintro(einstieg, ziel, KA.get(pid, ''))
             + meta(_zeit(n, k, zeit), T[2], material(c) if callable(material) else material)
             + '<h3>Schritte</h3>' + steps(schritte(c) if callable(schritte) else schritte) + ('' if split else felder(c)))
        return h + (nxt(c, 0) if conts else tail(c))
    page(pid, 'Auftrag', body, toc=(f'{k}. Arbeitsauftrag: {T[1]}', 2))
    for i, f in enumerate(conts, 1):
        INSERT_AFTER.append((ids[i - 1], ids[i]))
        last = i == len(conts)
        page(ids[i], 'Auftrag', (lambda f, i, last: lambda c: band('a', f'AUFTRAG A{k}', T[1], 'Fortsetzung') + f(c) + (tail(c) if last else nxt(c, i)))(f, i, last))

def einstieg_seite(n, lzs, material, schritte, felder, fertig, zusatz, hilfe, sozial, split=False, intro=''):
    """intro: the source's own introduction to the entry task, word for word (empty: none)."""
    T = TEILE[n]
    pid = f't{n}e'
    split = split or pid in SPLIT
    erst, rest = felder if isinstance(felder, tuple) else ((lambda c: '') if split else felder, felder if split else None)
    def body(c):
        h = (band('a', 'EINSTIEG', T['einstieg']) + ''.join(lz(z) for z in lzs)
             + (f'<div class="aintro"><p>{intro}</p></div>' if intro else '')
             + meta(f'{T["e_min"]} Min.', sozial, material) + '<h3>Schritte</h3>' + steps(schritte(c) if callable(schritte) else schritte))
        if rest:
            return h + erst(c) + goto(f'<span>→ Weiter auf der nächsten Seite (Seite {c.p(pid + "b")})</span>')
        return h + erst(c) + end(fertig, zusatz, hilfe)
    page(pid, 'Einstieg', body, toc=(f'Einstieg: {T["einstieg"]}', 2))
    if rest:
        INSERT_AFTER.append((pid, pid + 'b'))
        page(pid + 'b', 'Einstieg', lambda c: band('a', 'EINSTIEG', T['einstieg'], 'Fortsetzung') + rest(c) + end(fertig, zusatz, hilfe))

def sicherung(n, lzs, fall, schritte, felder, fertig, zusatz, hilfe, nachher='', folge=None, split=False, sozial='Einzel, Tandem', zeit='10 Min.', titel='Kurzcheck an einem neuen Fall', material='Ihre Unterlagen aus diesem Teil'):
    """Ergebnissicherung. fall: text of a new case (empty: no case box). material, titel: from the source.
    Lösung: l<n>k. split=True: Fragen auf die Folgeseite."""
    split = split or f't{n}s' in SPLIT
    rest = None
    if isinstance(felder, tuple): felder, rest = felder  # (Seite 1, Folgeseite)
    conts = ([felder] if split else []) + ([rest] if rest else []) + ([folge] if folge else [])
    ids = [f't{n}s'] + [f't{n}s' + 'bc'[i] for i in range(len(conts))]
    def tail(c):
        return end(fertig, zusatz(c) if callable(zusatz) else zusatz, hilfe) + nachher
    def nxt(c, i):
        return goto(f'<span>→ Weiter auf der nächsten Seite (Seite {c.p(ids[i + 1])})</span>')
    fallbox = f'<div class="fall"><b>{ico("doc")} Der neue Fall</b><p>{fall}</p></div>' if fall else ''
    def body(c):
        h = (band('a', 'ERGEBNISSICHERUNG', titel) + ''.join(lz(z) for z in lzs)
             + meta(zeit, sozial, material)
             + fallbox + '<h3>Schritte</h3>' + steps(schritte) + ('' if split else felder(c)))
        return h + (nxt(c, 0) if conts else tail(c))
    page(ids[0], 'Ergebnissicherung', body, toc=(f'Ergebnissicherung: {titel}', 2))
    for i, f in enumerate(conts, 1):
        INSERT_AFTER.append((ids[i - 1], ids[i]))
        last = i == len(conts)
        page(ids[i], 'Ergebnissicherung', (lambda f, i, last: lambda c: band('a', 'ERGEBNISSICHERUNG', titel, 'Fortsetzung')
             + (fallbox if f is felder else '') + f(c) + (tail(c) if last else nxt(c, i)))(f, i, last))

def pruefliste(titel, items, label):
    """Ankreuzliste (Prüfliste, Aussagenkarte): je Punkt ein Kästchen."""
    li = ''.join(f'<label class="cbl"><input type="checkbox" class="cb" aria-label="{label}: {_plain(x)[:70]}"><span>{x}</span></label>' for x in items)
    return f'<div class="pruef"><b>{titel}</b>{li}</div>'

def frage(nr, text, h, label):
    return f'<div class="kfrage"><b><span>{nr}</span>{text}</b>{tf(label=label)}</div>'.replace('class="tf"', f'class="tf" style="height:{h}mm"')

# Knowledge and extension pages. _WCREF: page id -> task page named in the head band; filled by the dossier
_WCREF = {}
def wcw(pid, tag, title, body, toc=None, ref=''):
    page(pid, 'Wissen', lambda c: f"{band('wi', tag, title, (ref + ' · S. ' + c.p(_WCREF[pid])) if ref else '')}{body(c) if callable(body) else body}", toc=toc)

# One source in the reference list
def _wclit(kz, titel, bk, zeilen):
    li = ''.join(f'<li>{z}</li>' for z in zeilen)
    return f'<div class="wc-lit-sec"><div class="tit"><span class="kz">{kz}</span>{titel}</div><div class="bk">{bk}</div><ul>{li}</ul></div>'

def praxis(pid, titel, bloecke, fragen_h, fragen, hinweis='', toc=None, felder=True):
    """Practice situation page, only if the source has one. bloecke: [(image or None, alt, html paragraphs)],
    fragen: [(question, field label)]; felder=False: questions without writing fields. pid: t<part>p after the opener, or t<part>p2 … before the last task."""
    def body(c):
        st = ''.join(f'<div class="story{" rev" if i % 2 else ""}"><img src="{b64(b)}" alt="{a}"><div>{t}</div></div>' if b
                     else f'<div class="story nur-text"><div>{t}</div></div>' for i, (b, a, t) in enumerate(bloecke))
        field = (lambda i, lab: f'<textarea class="tf" aria-label="Frage {i}, {lab}"></textarea>') if felder else (lambda i, lab: '')
        qa = ''.join(f'<div><span>{i}</span>{q}{field(i, lab)}</div>' for i, (q, lab) in enumerate(fragen, 1))
        return f'''{KOPF}<div class="story-h">{sym("praxis", "sm w")}PRAXISSITUATION: {titel.upper()}</div>{st}
<h3>{fragen_h}</h3>{f'<p class="small">{hinweis(c) if callable(hinweis) else hinweis}</p>' if hinweis else ''}<div class="qa{'' if felder else ' nur-fragen'}">{qa}</div>'''
    page(pid, 'Praxissituation', body, toc=toc or (f'Praxissituation: {titel}', 2))
