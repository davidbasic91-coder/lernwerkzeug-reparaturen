# Builds a learning-path dossier as one HTML file (A4 pages) plus a separate solutions file.
# Scaffold: this file and bausteine.py. Per dossier: daten.py, start.py, teil<n>.py, wissen_*.py.
# Usage: python3 build_lernpfad.py <bau folder> <target.html>
import base64, sys, os, re as _re, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lw_gebaut  # Kennzeichen «aus Python gebaut»; bearbeitete Zieldatei wird vor dem Überschreiben gesichert

SP = sys.argv[1]
OUT = sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))

def load(name):
    exec(compile(open(os.path.join(HERE, name), encoding='utf-8').read(), name, 'exec'), globals())

_IMGCACHE = {}
def b64(name):
    if name not in _IMGCACHE:
        ext = name.rsplit('.', 1)[-1].lower()
        mime = {'png': 'image/png', 'svg': 'image/svg+xml', 'webp': 'image/webp'}.get(ext, 'image/jpeg')
        _IMGCACHE[name] = f'data:{mime};base64,' + base64.b64encode(open(os.path.join(SP, 'img', name), 'rb').read()).decode()
    return _IMGCACHE[name]

# Bilder, die mehrfach vorkommen (Wegweiser), stehen nur einmal im CSS
_BG = {}
def bgimg(name, alt='', cls=''):
    key = 'bg' + str(len(_BG)) if name not in _BG else _BG[name]
    _BG[name] = key
    role = f' role="img" aria-label="{alt}"' if alt else ' aria-hidden="true"'
    return f'<div class="bimg {key} {cls}"{role}></div>'

load('daten.py')
load('start.py')

def lzbar(k, t, cls=''):
    # K-Stufe allein, mittig am linken Rand (Davids Vorgabe 23.11.2026: keine Ringe, keine LZ-Nummer)
    return f'<div class="lzbar {cls}"><span class="k">{k}</span><span class="lzt">{t}</span></div>'
def lz(n, cls=''):
    """Lernzielbalken mit Wortlaut und K-Stufe, z. B. lz(4)."""
    return lzbar(LZK[n], LZ[n], cls)

# ------------------------------------------------------------------ Seitenregister
pages = []
def page(pid, label, body, faden=None, cls='', toc=None):
    """pid: Seiten-ID aus daten.ORDER_*; label: Seitenart (Auftrag, Wissen, Einstieg …);
    body: lambda c: '<html>'; toc: (Text, Ebene) für das Inhaltsverzeichnis, Ebene 2 für Unterpunkte."""
    pages.append(dict(id=pid, label=label, body=body, faden=faden, cls=cls, toc=toc))

class Ctx:
    def __init__(s, nums): s.n = nums
    def p(s, pid): return f'<a class="pl" href="#{pid}">{s.n[pid]}</a>'
    def raw(s, pid): return s.n[pid]
    def pp(s, a, b):
        x, y = s.n[a], s.n[b]
        return f'Seite {s.p(a)}' if x == y else f'Seiten <a class="pl" href="#{a}">{x}–{y}</a>'
    def last(s, pid):
        """Letzte Folgeseite einer Seite (w1 → w1c), sonst die Seite selbst."""
        fam = [q for q in s.n if q == pid or _re.fullmatch(_re.escape(pid) + r'[b-z]', q)]
        return max(fam, key=lambda q: s.n[q])
    def wr(s, pid):
        """Seitenangabe für eine Seite mit allen Folgeseiten: «Seite 12» oder «Seiten 12–14»."""
        return s.pp(pid, s.last(pid))

ICONS = {
 'compass': '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
 'book': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 'pencil': '<path d="M4 20l4.5-1 10.5-10.5-3.5-3.5L5 15.5z"/><path d="M13.5 6.5l3.5 3.5"/>',
 'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'flag': '<path d="M5 21V4h12l-2.5 4 2.5 4H5"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
 'people': '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-5.5 6-5.5s6 1.9 6 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.6c3 .1 5 1.8 5 4.9"/>',
 'doc': '<path d="M7 3h7l4.5 4.5V21H7z"/><path d="M14 3v4.5h4.5"/><path d="M9.5 12h6M9.5 15.5h6"/>',
 'map': '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
 'bridge': '<path d="M3 17h18M5 17v-4M19 17v-4M3 11c3 0 6-3 9-3s6 3 9 3"/>',
 'target': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
 'eye': '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'ear': '<path d="M6 9a6 6 0 0 1 12 0c0 3.5-3 4.5-3 7.5a3 3 0 0 1-6 0"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3"/>',
 'thought': '<path d="M7 15a4 4 0 0 1-.6-7.95A5 5 0 0 1 16 6a4 4 0 0 1 1 7.9H7z"/><circle cx="7" cy="19" r="1.3"/><circle cx="4" cy="21.5" r=".8"/>',
 'scale': '<path d="M12 3v18M7 21h10M4 7h16"/><path d="M4 7l-2.5 6a3 3 0 0 0 5 0z"/><path d="M20 7l-2.5 6a3 3 0 0 0 5 0z"/>',
 'steps': '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
 'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 'home': '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 'alert': '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
 'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
 'heart': '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
 'coin': '<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2 0 0 0-5 0c0 2.5 5 1.5 5 4a2.5 2 0 0 1-5 0M12 6v2M12 16v2"/>',
 'gavel': '<path d="M14 4l6 6M11 7l6 6M12.5 5.5l-4 4 6 6 4-4M9.5 12.5L3 19l2 2 6.5-6.5"/>',
 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
 'phone': '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
 'clipboard': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
 'stop': '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
 'hand': '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7S5 18.5 4 15l-1-3a1.5 1.5 0 0 1 2.7-1.3L8 13"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
 'school': '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
 'star': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 'signpost': '<path d="M12 3v18M8 21h8"/><path d="M5 6h11l3 2.5-3 2.5H5z"/><path d="M19 13H8l-3 2.5L8 18h11z"/>',
 'flipchart': '<rect x="4" y="3" width="16" height="12" rx="1"/><path d="M12 15v6M8 21l4-6 4 6"/><circle cx="9" cy="8" r="1.2"/><circle cx="14" cy="10" r="1.2"/>',
 'stone': '<path d="M4 15c0-4 3.5-7 8.5-7S20 11 20 14.5 16.5 19 12 19s-8-1-8-4z"/>',
 'cards': '<rect x="3" y="6" width="11" height="14" rx="1.5"/><path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h9A1.5 1.5 0 0 1 20 4.5v11a1.5 1.5 0 0 1-1.5 1.5H14"/>',
 'vote': '<path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10M12 9.5v-2a1.5 1.5 0 0 1 3 0V11M15 10a1.5 1.5 0 0 1 3 0v4c0 4-2.5 7-6 7s-5-2-6-5l-1.5-3a1.5 1.5 0 0 1 2.6-1.4L9 13"/>',
 'puzzle': '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4v-4a2 2 0 1 0 0-4z"/>',
 'cycle': '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
 'door': '<path d="M5 21V3h11v18M3 21h18"/><circle cx="13" cy="12" r=".9"/>',
 'bulb': '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
}
def ico(name, cls=''):
    return f'<svg class="ic {cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>'

# Symbole aus der Werkstatt (bau/img/*.svg), eingebettet
def sym(name, cls=''):
    return f'<img class="sym {cls}" src="{b64(name + ".svg")}" alt="">'
def _sozial_syms(t):
    """Alle Sozialformen, die im Text vorkommen, in Textreihenfolge: je ein Icon."""
    t = t.lower()
    keys = {'einzel': 'einzel', 'allein': 'einzel', 'tandem': 'tandem', 'zu zweit': 'tandem', 'partner': 'tandem',
            'gruppe': 'gruppe', 'gruppenpuzzle': 'gruppe', 'kreise': 'gruppe', 'plenum': 'plenum'}
    hits = sorted((t.find(k), v) for k, v in keys.items() if k in t)
    out = []
    for _, v in hits:
        if v not in out: out.append(v)
    return out or ['einzel']

def _plain(t): return _re.sub(r'&shy;|<[^>]+>', '', t)
def _pg(pid): return next((q for q in pages if q['id'] == pid), None)

# ------------------------------------------------------------------ Bausteine
def band(kind, tag, title, ref=''):
    icn = {'wi': 'book', 'a': 'pencil', 'lo': 'check'}[kind]
    if tag.startswith('LERNCHECK'): icn = 'flag'
    ref = _re.sub(r'^für Auftrag (A\d), S\. ', r'→ Auftrag \1 · S. ', ref)
    ref = _re.sub(r'^zu (.*), S\. ', r'→ \1 · S. ', ref)
    if tag.startswith('LERNCHECK'): kind += ' lc'
    elif tag.startswith('EINSTIEG'): kind += ' ei'
    elif tag.startswith('ERGEBNISSICHERUNG'): kind += ' es'
    elif tag.startswith('NACHSCHLAGEN'): kind += ' na'
    return f'<div class="band {kind}"><span class="bico">{ico(icn)}</span><span class="tag">{tag}</span><span class="ti">{title}</span>{f"<span class=ref>{ref}</span>" if ref else ""}</div>'

def meta(zeit, sozial, material):
    so = ''.join(sym(s) for s in _sozial_syms(sozial))
    return (f'<div class="meta m1"><div class="mtz">{sym("zeit")}<span>{zeit}</span></div>'
            f'<div class="mts"><span class="syms">{so}</span><span>{sozial}</span></div>'
            f'<div class="mtm">{sym("hilfsmittel")}<span>{material}</span></div></div>')

def steps(items):
    return '<ol class="steps">' + ''.join(f'<li><span>{x}</span></li>' for x in items) + '</ol>'

def end(fertig, schneller, hilfe):
    """Box unten (David, 23.11.2026): links Fertig, wenn (Haken + Feld «Noch offen»), rechts Schneller fertig? (mit Schreibfeld),
    unten über die ganze Breite die Hilfe. hilfe: Text oder Tupel (Stufe 1, Stufe 2)."""
    fw = ''.join(f'<label class="cbl"><input type="checkbox" class="cb" aria-label="Fertig, wenn: {_plain(x)}"><span>{x}</span></label>' for x in fertig)
    hs = hilfe if isinstance(hilfe, (tuple, list)) else (hilfe,)
    hh = ''.join(f'<span class="hs">{f"<i>{i}</i>" if len(hs) > 1 else ""}{h}</span>' for i, h in enumerate(hs, 1))
    return f'''<div class="end"><div class="fw"><b>{sym("fertig", "sm")}Fertig, wenn</b>{fw}<div class="offen"><span>Noch offen</span><textarea class="tf" aria-label="Noch offen"></textarea></div></div>
<div class="sf"><b>{sym("schneller", "sm")}Schneller fertig?</b><p class="sft">{schneller}</p><textarea class="tf" aria-label="Schneller fertig"></textarea></div>
<div class="help"><b>{sym("hilfe", "sm")}Hilfe</b>{hh}</div></div>'''

def tf(cls='', label='Notizen'):
    return f'<textarea class="tf {cls}" aria-label="{label}"></textarea>'
def notes(h=30, label='NOTIZEN'):
    return f'<div class="notes" style="height:{h}mm"><span>{label}</span>{tf(label=label.capitalize())}</div>'

def merken(t): return f'<div class="merken"><b>Merken</b><div>{t}</div></div>'
def src(t): return f'<div class="src">({t})</div>'
def goto(t, c=''):
    # Text immer in einem span: sonst trennt Flex Text und Seitenzahl («S. 25 »)
    if not t.lstrip().startswith('<span'): t = f'<span>{t}</span>'
    return f'<div class="goto"{" style=color:var(--m)" if c else ""}>{t}</div>'

def table(head, rows, cls='tw'):
    th = ''.join(f'<th>{x}</th>' for x in head)
    tr = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="{cls}"><tr>{th}</tr>{tr}</table>'

def ticktable(head, rows, cls, grp, kind='radio'):
    """Ankreuztabelle: pro Zeile eine Antwort (Optionsfelder, kind='radio') oder Mehrfachwahl (kind='checkbox').
    grp muss seitenweit eindeutig sein, z. B. 't3a2-'."""
    th = ''.join(f'<th>{x}</th>' for x in head)
    tr = ''
    for n, (txt, *_) in enumerate(rows, 1):
        cells = ''.join(f'<td class="cbc"><input type="{kind}" name="{grp}{n}" class="cb" aria-label="{_plain(txt)[:70]}: {_plain(h)}"></td>' for h in head[1:])
        tr += f'<tr><td>{txt}</td>{cells}</tr>'
    return f'<table class="{cls}"><tr>{th}</tr>{tr}</table>'

def kq(t):
    return f'<div class="kq"><span class="kq-l">{ico("chat")} Kernfrage</span><b>{t}</b></div>'
def thsrc(t): return f'<div class="thsrc">Quellen: {t}</div>'
def weiter(c, txt, pid, back=False):
    """Pille unten auf Wissensseiten: «→ Weiter mit Auftrag A1, S. 14»."""
    arrow = '↩ Zurück zu' if back else '→ Weiter mit'
    return f'<div class="thfoot"><span></span><a class="next-a" href="#{pid}">{arrow} {txt}, S. {c.raw(pid)}</a></div>'

# ------------------------------------------------------------------ Seitentypen mit festem Aufbau
def auftakt(n, heute, rueckblick=None):
    """Auftaktseite eines Teils. heute/rueckblick: (Einleitungssatz, [(Stichwort, Text), …])."""
    T = TEILE[n]
    def box(kopf, inhalt, cls):
        satz, punkte = inhalt
        mini = ''.join(f'<li><b>{a}:</b> {b}</li>' for a, b in punkte)
        return f'<div class="{cls}"><b class="rbh">{kopf}</b>{satz}<ul class="mini">{mini}</ul></div>'
    rb = (box('↶ RÜCKBLICK', rueckblick, 'rbk') if rueckblick else '') + box(f'→ HEUTE IN TEIL {n}', heute, 'hte')
    def body(c):
        return f'''{KOPF}<div class="opener"><img src="{b64(T['img'])}" alt="{T['img_alt']}">
<div class="op-txt"><div class="over">TEIL {n}</div><h1>{T['titel']}</h1></div></div>
<h3>Heutige Lernziele: Ich kann …</h3>{''.join(lz(k) for k in T['lz'])}
<div class="rb{'' if rueckblick else ' solo'}" style="margin-top:4mm">{rb}</div>'''
    page(f't{n}o', f'Teil {n} · Auftakt', body, toc=(f'Teil {n} | {_plain(T["titel"])}', 1))

def lerncheck(lzs, grp, schluss=False):
    """Lerncheck ohne Minuten (David, 23.11.2026): einschätzen, mit der Ergebnissicherung prüfen, Beleg und nächster Schritt."""
    stufen = ['sicher', 'meistens', 'unsicher', 'noch nicht']
    rows = ''
    for n, t in enumerate(lzs, 1):
        cells = ''.join(f'<td class="cbc"><input type="radio" name="{grp}-{n}" class="cb" aria-label="Lernziel {n}: {h}"></td>' for h in stufen)
        rows += f'<tr><td>{t}</td>{cells}</tr>'
    naechst = 'Das übe ich bis zur Lernkontrolle' if schluss else 'Mein nächster Schritt'
    eigen = globals().get('LERNCHECK')  # a source used word for word brings its own text and fields
    if eigen:
        kopf = '<ul class="lcs">' + ''.join(f'<li>{x}</li>' for x in eigen['punkte']) + '</ul>'
        zeile = f'<p>{eigen["anweisung"]}</p>\n'
        felder = [(x, x) for x in eigen['felder']]
    else:
        kopf = '''<p class="small">• Der Lerncheck wird nicht benotet. Er zeigt Ihnen, wo Sie stehen und was Sie noch üben.</p>
<ol class="lcs"><li><b>Kreuzen</b> Sie ohne Unterlagen pro Lernziel eine Stufe an.</li><li><b>Prüfen</b> Sie Ihre Einschätzung an Ihrer Ergebnissicherung. Korrigieren Sie, wenn nötig.</li><li><b>Notieren</b> Sie Ihren Beleg und Ihren nächsten Schritt.</li></ol>'''
        zeile = ''
        felder = [('Mein Beleg: Daran sehe ich in meiner Arbeit, dass ich es kann', 'Mein Beleg'), (naechst, naechst), ('Offene Fragen', 'Offene Fragen')]
    refl = ''.join(f'<div>{t}<textarea class="tf" aria-label="{a}"></textarea></div>' for t, a in felder)
    return f'''{kopf}
<div class="scale"><div><b>SICHER</b>Ich kann das ohne Hilfsmittel und mit einem eigenen Beispiel.</div><div><b>MEISTENS</b>Ich kann das mit kurzem Nachschauen.</div><div><b>UNSICHER</b>Ich weiss ungefähr, worum es geht, komme aber ins Stocken.</div><div><b>NOCH NICHT</b>Das muss ich weiter üben.</div></div>
{zeile}<table class="tick lc"><tr><th>Ich kann …</th><th>sicher</th><th>meistens</th><th>unsicher</th><th>noch nicht</th></tr>{rows}</table>
<div class="refl">{refl}</div>'''

# ------------------------------------------------------------------ Lösungen
LSG = {}
def lsg(pid, title, ref_pid, inner, key, srcs='', back=None, solo=False):
    """Lösung zu einem Auftrag. pid: l<Teil><Auftrag>, z. B. 'l31'. ref_pid: Seite des Auftrags ('t3a1').
    inner: HTML (oder lambda c: HTML). key: Merksatz. back: ('Wissen W6', 'w6') für den Theorieverweis.
    solo=True: Lösung bekommt eine eigene Seite (sonst zwei pro Seite)."""
    LSG[pid] = dict(title=title, ref=ref_pid, inner=inner, key=key, srcs=srcs, back=back, solo=solo)

def lsg_html(c, pid, sub=False):
    L = LSG[pid]
    n, k = pid[1], pid[2]
    reflab = f'Teil {n} · Ergebnissicherung' if k == 'k' else f'Teil {n} · Auftrag A{k}'
    bd = band('lo', f'LÖSUNG {n}.K' if k == 'k' else f'LÖSUNG {n}.{k}', L['title'], f'zu {reflab}, S. {c.p(L["ref"])}')
    if sub: bd = bd.replace('class="band lo"', 'class="band lo sub"')
    inner = L['inner'](c) if callable(L['inner']) else L['inner']
    back = f' · Theorie dazu: {L["back"][0]}, {c.wr(L["back"][1])}' if L['back'] else ''
    h = f'''{bd}
<p>Vergleichen Sie Ihre Ergebnisse mit der Lösung. Korrigieren Sie in einer anderen Farbe.</p>{inner}
<div class="key">{L['key']}{f'<div class=ks>({L["srcs"]})</div>' if L['srcs'] else ''}</div>
<div class="back">Im Arbeitsdossier: {reflab}, Seite {c.p(L['ref'])}{back}</div>'''
    return f'<div id="{pid}" class="lsgsub">{h}</div>' if sub else h

# ------------------------------------------------------------------ Fussleiste, Register
THUMBS = ['Start'] + [f'Teil {n}' for n in TEILE] + (['Vertiefung'] if ORDER_MEHR else []) + ['Nachschlagen']  # Lösungen: eigenes Dokument
Z_MEHR = THUMBS.index('Vertiefung') if ORDER_MEHR else -1
Z_NACH, Z_LSG = THUMBS.index('Nachschlagen'), -2
NT = len(TEILE)
ZONE_FIRST = {}

def stations(n):
    T = TEILE[n]
    return [('Einstieg', f't{n}e')] + [(a[0], f't{n}a{i}') for i, a in enumerate(T['a'], 1)] + [('Ergebnis&shy;sicherung', f't{n}s'), ('Lerncheck', f't{n}l')]

def faden_html(f, ctx, nr):
    f = f or {}
    t, i = f.get('t', 0), f.get('i', -1)
    where, nxt = f.get('where', ''), f.get('next')
    nxt_txt, nxt_ref = (nxt if isinstance(nxt, tuple) else (nxt, None)) if nxt else (None, None)
    if 1 <= t <= NT:
        T = TEILE[t]
        tabs = f'<div class="tab on"><b>Teil {t} von {NT}</b></div>'
        sts = stations(t)
        nowlab = 'Wissen dazu' if 'Wissen' in where else ('Überblick' if 'Wegweiser' in where else 'Sie sind hier')
        nxt_i = -9
        npg = _pg(nxt_ref) if nxt_ref else None
        if npg and npg.get('faden') and npg['faden'].get('t') == t:
            ni = npg['faden'].get('i', -9)
            if ni != i and 0 <= ni < len(sts): nxt_i = ni
        items = []
        for j, (nm, ref) in enumerate(sts):
            if j < i: c, lab, d = 'done', '', '✓'
            elif j == i: c, lab, d = 'now', nowlab, ''
            elif j == nxt_i: c, lab, d = 'next', 'als Nächstes', ''
            else: c, lab, d = '', '', ''
            items.append(f'<a class="sn {c}" href="#{ref}"><span class="d">{d}</span><span class="nm">{nm}</span><span class="pg">{lab or "S. <b>" + str(ctx.raw(ref)) + "</b>"}</span></a>')
        track = f'<div class="track2">{"".join(items)}</div>'
    else:
        TEILWORT = 'Teil' if NT == 1 else 'Teile'
        tabs = f'<div class="tab on z"><b>LS {LS_NR}</b><small>{NT} {TEILWORT}</small></div>'
        zone = {0: ('Start', 'map', 'Orientierung und Grundlagen'), Z_MEHR: ('Vertiefung', 'star', 'Für Schnellere'),
                Z_NACH: ('Nachschlagen', 'book', 'Glossar und Quellen'), Z_LSG: ('Anhang · Lösungen', 'check', 'Zum Überprüfen und Nacharbeiten')}[t]
        track = f'<div class="track2 zone">{ico(zone[1])}<b>{zone[0]}</b><span>{zone[2]}</span></div>'
    nx = ''
    if nxt_txt:
        nx = f'<span class="nx">als Nächstes: <b>{nxt_txt}</b>' + (f' · S. {ctx.p(nxt_ref)}' if nxt_ref else '') + ' →</span>'
    cap = f'<div class="cap2"><span class="hr">{("Sie sind hier: <b>" + where + "</b>") if where else ""}</span>{nx}</div>'
    return f'<div class="faden2 slim"><div class="row"><div class="tabs">{tabs}</div>{track}<div class="pnr2">{nr}</div></div></div>'

def page_kind(pid):
    """Kürzel und Art einer Seite für Inhaltsverzeichnis und Unterreiter (David, 23.11.2026)."""
    m = _re.fullmatch(r't\d([esl])', pid)
    if m: return {'e': ('E', 'ke'), 's': ('ES', 'ks'), 'l': ('LC', 'kl')}[m.group(1)]
    m = _re.fullmatch(r't\da(\d)', pid)
    if m: return (f'AA{m.group(1)}', 'ka')
    m = _re.fullmatch(r'w(\d+)', pid)
    if m: return (f'W{m.group(1)}', 'kw')
    m = _re.fullmatch(r'v(\d+)', pid)
    if m: return (f'V{m.group(1)}', 'kw')
    return None

TEIL_SUBS = {}
def thumb_html(p):
    f = p['faden'] or {}
    t = f.get('t', 0)
    base = _re.sub(r'[b-z]$', '', p['id'])
    out = []
    for k, n in enumerate(THUMBS):
        kind = 'zv' if k == Z_MEHR else 'zn' if k == Z_NACH else ('zt' if k % 2 else 'zt ze') if 1 <= k <= NT else 'zs'
        out.append(f'<a href="#{ZONE_FIRST.get(k, "")}" class="{"on" if k == t else ""} k{k} {kind}">{n}</a>')
        if False and k == t and TEIL_SUBS.get(k):  # Unterreiter verworfen (David, 23.11.2026): Fussleiste ist verlinkt
            out.append('<div class="subs">' + ''.join(
                f'<a href="#{pid}" class="{cls}{" here" if pid == base else ""}">{code}</a>' for code, pid, cls in TEIL_SUBS[k]) + '</div>')
    return '<div class="thumbs">' + ''.join(out) + '</div>'

# ------------------------------------------------------------------ Wegweiser (automatisch)
def wegweiser_page(n, k):
    """Wegweiser k (1 bis Anzahl Aufträge + 1) von Teil n. Die Chips sind die Seiten bis zum nächsten Wegweiser."""
    T = TEILE[n]
    A = T['a']
    AG = [('Einstieg', T['einstieg'])] + [(a[1], f'{i}. Auftrag') for i, a in enumerate(A, 1)]
    AG[-1] = (AG[-1][0], AG[-1][1] + ', Ergebnissicherung, Lerncheck')
    def chips(ctx):
        ids = [p['id'] for p in pages]
        i0 = ids.index(f't{n}w{k}') + 1
        out = []
        for p in pages[i0:]:
            if _re.fullmatch(rf't{n}w\d', p['id']) or (p['faden'] or {}).get('t') != n: break
            if p['toc']: out.append((_re.sub(r'^\d\. Arbeitsauftrag: ', '', p['toc'][0]), p['id']))
        return out
    def body(ctx):
        ags = []
        for j, (t, s) in enumerate(AG, 1):
            st = 'done' if j < k else ('now' if j == k else ('next' if j == k + 1 else ''))
            lab = {'done': '✓ erledigt', 'now': 'Jetzt', 'next': 'als Nächstes'}.get(st, '')
            inner = ''
            if j == k:
                # Seiten bis zum nächsten Wegweiser; ein Chip, der nur den Titel wiederholt, entfällt
                cs = [(cc, r) for cc, r in chips(ctx) if _plain(t) not in _plain(cc)]
                if cs:
                    inner = '<div class="inpart">' + ''.join(f'<i><span>{cc} · S.&nbsp;</span>{ctx.p(r)}</i>' for cc, r in cs) + '</div>'
            ags.append(f'<div class="ag {st}"><div class="num">{j}</div><div class="txt"><b>{t}</b><span>{s}</span>{inner}</div><div class="state">{lab}</div></div>')
        imgs = T.get('ww_img') or []
        img, alt = imgs[k - 1] if k <= len(imgs) else (T['img'], T['img_alt'])
        return f"""{KOPF}<div class="ww-top"><div><div class="over">{ico('compass')} WEGWEISER · TEIL {n}</div><h1>{T['titel']}</h1></div></div>
<div class="agenda big{' dicht' if len(ags) == 5 else ' sehr-dicht' if len(ags) > 5 else ''}">{''.join(ags)}</div>
<div class="wwimg solo">{bgimg(img, alt)}</div>"""
    page(f't{n}w{k}', 'Wegweiser', body)

for _n in TEILE:
    for _k in range(1, len(TEILE[_n]['a']) + 2): wegweiser_page(_n, _k)
    page(f't{_n}l', 'Lerncheck', (lambda n: lambda c: (f'''{band('lo', f'LERNCHECK TEIL {n}', f'Alle Lernziele der LS {LS_NR}')}{lerncheck([LZ[k] for k in LZ], f'lc{n}', schluss=True)}''' if n == max(TEILE) and not globals().get('LERNCHECK')
         else f'''{band('lo', f'LERNCHECK TEIL {n}', 'Wo stehen Sie?')}{lerncheck([LZ[k] for k in TEILE[n]['lz']], f'lc{n}')}'''))(_n),
         toc=(f'Lerncheck Teil {_n}', 2))

# ================================================================== START
def _datespills():
    return ''.join(f'<span class="{"t2" if n % 2 == 0 else ""}">TEIL {n}</span>' for n in TEILE)

page('cover', 'Titelseite', lambda c: f'''<img src="{b64(COVER['bild'])}" alt="{COVER['alt']}">
<div class="box"><div class="over">Arbeitsdossier · Lernsituation {LS_NR}</div>
<h1>{COVER['titel']}</h1>
<div class="sub">{COVER['untertitel']}</div>
<div class="dates">{_datespills()}</div></div>''', cls='cover')

def lk_st(c):
    def st(cls, n, tt, mm, ref): return f'<div class="st {cls}"><div class="n">{n}</div><div class="tt">{tt}</div><div class="mm">{mm}</div><div class="pg">S. {c.p(ref)}</div></div>'
    return st

def lk_part(c, n):
    T = TEILE[n]; st = lk_st(c)
    lzs = ''.join(f'<div class="lz"><span class="k">{LZK[k]}</span><span>{LZ[k]}</span></div>' for k in T['lz'])
    sts = st('', 'E', 'Einstieg', T['einstieg'], f't{n}e')
    for i, (kurz, titel, soz, mn) in enumerate(T['a'], 1):
        sts += st('a', f'A{i}', titel, f'{soz} · {mn} Min.', f't{n}a{i}')
    sts += st('', 'S', 'Ergebnis&shy;sicherung', 'Was nehmen wir mit?', f't{n}s') + st('s', '✓', 'Lerncheck', 'Wo stehen Sie?', f't{n}l')
    return f'''<div class="part{" t2" if n % 2 == 0 else ""}"><div class="part-head"><h3>Teil {n} | {_plain(T['titel'])}</h3><span class="date">TEIL {n}</span></div>
{lzs}<div class="stations{" zweireihig" if len(T["a"]) >= 5 else ""}">{sts}</div></div>'''

def landkarte(c):
    return f'''{KOPF}<h1>Ihr Weg durch die <b>Lernsituation</b></h1>
<p style="margin-top:3mm">{KARTE_EINLEITUNG}</p>
<h3>So ist dieses Dossier aufgebaut</h3>
<div class="legend">
<div class="w"><b><span class="ico w">{ico("compass")}</span>Wegweiser</b>Vor jedem Abschnitt: Wo stehen Sie, was kommt als Nächstes?</div>
<div class="wi"><b><span class="ico wi">{ico("book")}</span>Wissen</b>Die Theorie, die Sie für den nächsten Auftrag brauchen.</div>
<div class="a"><b><span class="ico a">{ico("pencil")}</span>Auftrag</b>Schritte, Zeit, Sozialform und Platz für Ihre Notizen.</div></div>
<div class="map">{''.join(lk_part(c, n) for n in KARTE_SEITEN[0])}</div>'''

_NRS = list(TEILE)
KARTE_SEITEN = [_NRS[:2]] + [_NRS[i:i + 3] for i in range(2, len(_NRS), 3)]   # two parts on the first map page, then three
KARTE_IDS = ['karte' + (str(i + 1) if i else '') for i in range(len(KARTE_SEITEN))]

def landkarte_folge(nrs):
    return lambda c: f'''{KOPF}<h2 style="margin-top:0">Ihr Weg durch die Lernsituation (Fortsetzung)</h2>
<div class="map">{''.join(lk_part(c, n) for n in nrs)}</div>'''

page('karte', 'Landkarte', landkarte)
for _id, _nrs in zip(KARTE_IDS[1:], KARTE_SEITEN[1:]):
    page(_id, 'Landkarte', landkarte_folge(_nrs))
page('toc', 'Inhaltsverzeichnis', None)

# Prior knowledge (optional): start.py may set VORWISSEN = dict(text='…', fragen=[…]) and VORWISSEN_AUF = 'k1' (default) or 'k1b'.
# With it, the following sections move up by one number.
_VW = globals().get('VORWISSEN') or None
_VW_AUF = globals().get('VORWISSEN_AUF', 'k1')
if _VW_AUF not in ('k1', 'k1b'): sys.exit("FEHLER in start.py: VORWISSEN_AUF muss 'k1' oder 'k1b' sein.")
_KN = 4 if _VW else 3   # number of the section «Lernziele»
def _vorwissen(first=False):
    if not _VW: return ''
    st = ' style="margin-top:0"' if first else ''
    return f'<h2{st}>1.3 Vorwissen</h2>\n<p>{_VW["text"]}</p>\n{steps(_VW["fragen"])}\n'
page('k1', 'Kapitel 1', (lambda c: K1(c) + '\n' + _vorwissen()) if _VW and _VW_AUF == 'k1' else K1, toc=('1 Kernthema und Relevanz', 1))

def _up_rows(c):
    rows = ''
    for n, T in TEILE.items():
        lzs = '<br>'.join(f'▪ {LZ[k]} ({LZK[k]})' for k in T['lz'])
        rows += f'<tr><td class="tn">{n}</td><td><b>{_plain(T["titel"])}</b></td><td>{lzs}</td><td>{c.p(f"t{n}o")}</td></tr>'
    if globals().get('LERNKONTROLLE', True):  # False: the source's plan has no such row
        rows += '<tr class="lk"><td class="tn">LK</td><td><b>Lernkontrolle</b></td><td></td><td></td></tr>'
    return rows

page('k1b', 'Kapitel 1', lambda c: f"""{KOPF}{_vorwissen(True) if _VW_AUF == 'k1b' else ''}<h2{'' if _VW and _VW_AUF == 'k1b' else ' style="margin-top:0"'}>1.{_KN} Lernziele: Ich kann …</h2>
<div class="lzlist">{''.join(lz(k) for k in LZ)}</div>""")
page('k1c', 'Kapitel 1', lambda c: f"""{KOPF}<h2 style="margin-top:0">1.{_KN + 1} Unterrichtsplanung</h2>
<table class="up"><tr><th>Teil</th><th>Unterrichtsthemen</th><th>Lernziele: Ich kann …</th><th>Seite</th></tr>{_up_rows(c)}</table>""")

# Curriculum: one page per picture in SLP (empty list: no page). dict(bild=…, alt=…, text=optional sentence above)
SLP_IDS = ['k1d' + (str(i + 1) if i else '') for i in range(len(SLP))]
def _slp_page(i):
    def body(c):
        d = SLP[i]
        h = f'1.{_KN + 2} Schullehrplan' + (' (Fortsetzung)' if i else '')
        txt = f'<p class="small">{d["text"]}</p>\n' if d.get('text') else ''
        return f'''{KOPF}<h2 style="margin-top:0">{h}</h2>
{txt}<img class="slp" src="{b64(d['bild'])}" alt="{d['alt']}">'''
    return body
for _i, _sid in enumerate(SLP_IDS):
    page(_sid, 'Kapitel 1', _slp_page(_i), toc=(f'1.{_KN + 2} Schullehrplan', 2) if _i == 0 else None)

# ================================================================== INHALTE
INSERT_AFTER = []
load('bausteine.py')
def _num(p): return int(_re.sub(r'\D', '', os.path.basename(p)) or 0)
for _f in sorted(glob.glob(os.path.join(HERE, 'teil*.py')), key=_num) + sorted(glob.glob(os.path.join(HERE, 'wissen_*.py'))):
    load(os.path.basename(_f))

# Title page of the reference section (same in every dossier)
if not any(q['id'] == 'nach' for q in pages):
    page('nach', 'Nachschlagen', lambda c: f"""{KOPF}<div class="nachhead"><div class="over">{ico('book')} NACHSCHLAGEN</div><h1>Zum Nachlesen und <b>Nachschlagen</b></h1>
<p>Hier finden Sie das Glossar und alle Quellen.</p></div>
<div class="nachgrid">
<a href="#glossar" class="alt"><b>{ico('doc')}</b>Glossar<span>S. {c.raw('glossar')}</span></a><a href="#lit" class="alt"><b>{ico('book')}</b>Literatur und Quellen<span>S. {c.raw('lit')}</span></a></div>""",
         toc=('Nachschlagen: Glossar, Quellen', 1))

# Lösungsseiten: zwei pro Seite, ausser solo
# Lösungen, die allein eine Seite brauchen (nach dem Bau gemessen).
LSG_SOLO_FEST = set(LSG_IDS)
# Lösungsseiten: zwei pro Seite. LSG_SOLO legt fest, welche Lösung allein steht (gemessen, nicht geschätzt).
LSG_SOLO = set(filter(None, os.environ.get('LSG_SOLO', ','.join(sorted(globals().get('LSG_SOLO_FEST', set())))).split(',')))
for _q, _L in LSG.items(): _L['solo'] = _q in LSG_SOLO
_ls = [q for q in LSG_IDS if q in LSG] + sorted(q for q in LSG if q not in LSG_IDS)
LSG_PAGES, _buf = [], []
for q in _ls:
    if LSG[q]['solo']:
        if _buf: LSG_PAGES.append(_buf); _buf = []
        LSG_PAGES.append([q])
    else:
        _buf.append(q)
        if len(_buf) == 2: LSG_PAGES.append(_buf); _buf = []
if _buf: LSG_PAGES.append(_buf)
ALIAS = {}  # Lösungen stehen seit 23.11.2026 in einem eigenen Dokument (siehe Ende der Datei)

# ------------------------------------------------------------------ Reihenfolge
ORDER = ['cover', *KARTE_IDS, 'toc', 'k1', 'k1b', 'k1c'] + SLP_IDS
for n in TEILE: ORDER += ORDER_TEILE[n]
ORDER += ORDER_MEHR + ORDER_NACH
for a, nn in INSERT_AFTER:
    ORDER.insert(ORDER.index(a) + 1, nn)
    # mehrere Folgeseiten derselben Mutter in Aufrufreihenfolge
byid = {p['id']: p for p in pages}

# Fehlende Seiten: Platzhalter, damit Teilbauten laufen; check.py meldet sie
FEHLT = [i for i in ORDER if i not in byid] + [q for q in LSG_IDS if q not in LSG]
for i in ORDER:
    if i not in byid:
        page(i, 'Fehlt', lambda c, i=i: f'<div class="fehlt">Seite «{i}» fehlt noch.</div>')
        byid[i] = pages[-1]
extra = [p['id'] for p in pages if p['id'] not in ORDER and p['id'] not in ALIAS]
assert not extra, f'Seiten ohne Platz in ORDER/INSERT_AFTER: {extra}'
pages = [byid[i] for i in ORDER]

# Inhaltsverzeichnis: so viele Seiten wie nötig (TOC_CAP Zeilen pro Seite)
TOC_CAP = 28
_tocrows = [p for p in pages if p['toc']]
_ntoc = max(1, -(-len(_tocrows) // TOC_CAP))
_ti = ORDER.index('toc')
for _j in range(1, _ntoc):
    _id = 'toc' + 'bcdefg'[_j - 1]
    page(_id, 'Inhaltsverzeichnis', None)
    ORDER.insert(_ti + _j, _id); byid[_id] = pages[-1]
pages = [byid[i] for i in ORDER]

# ------------------------------------------------------------------ Fussleiste automatisch
def _zone(pid):
    m = _re.match(r't(\d)', pid)
    if m and pid[2:3] in ('o', 'p', 'w', 'e', 'a', 's', 'l'): return int(m.group(1))
    if pid in ORDER_NACH or pid.startswith('glossar') or pid.startswith('lit') or pid.startswith('nach'): return Z_NACH
    if _re.match(r'l\d[\dk]', pid): return Z_LSG
    if _re.match(r'v\d', pid): return Z_MEHR
    m = _re.match(r'w(\d+)', pid)
    if m:
        wn = int(m.group(1)); base = 'w' + m.group(1)
        if base in ORDER_MEHR: return Z_MEHR
        for n, ids in ORDER_TEILE.items():
            if base in ids: return n
    return 0

def _where_label(p):
    lab = p['label']
    m = _re.match(r'w(\d+)([b-z]?)$', p['id'])
    if m: lab = f'Wissen W{m.group(1)}' + (' (Fortsetzung)' if m.group(2) else '')
    m = _re.match(r't\d([aw])(\d)([b-z]?)$', p['id'])
    if m and m.group(1) == 'a': lab = f'Auftrag A{m.group(2)}' + (' (Fortsetzung)' if m.group(3) else '')
    if _re.match(r't\d[es]\d?[b-z]$', p['id']): lab += ' (Fortsetzung)'
    return lab

zone_of = {p['id']: _zone(p['id']) for p in pages}
for k, p in enumerate(pages):
    pid, t = p['id'], zone_of[p['id']]
    if p['faden'] is None: p['faden'] = {}
    f = p['faden']
    f.setdefault('t', t)
    if 1 <= t <= NT:
        sts = [r for _, r in stations(t)]
        base = _re.sub(r'[b-z]$', '', pid) if _re.fullmatch(r't\d[aes]\d?[b-z]', pid) else pid
        if base in sts: i = sts.index(base)
        elif pid == f't{t}o': i = -1
        else:  # Wegweiser, Wissen, Praxis vor einem Auftrag: Station, zu der sie führen
            i = next((sts.index(q['id']) for q in pages[k + 1:] if q['id'] in sts), len(sts) - 1)
        f.setdefault('i', i)
        f.setdefault('where', f'Teil {t} · {_where_label(p)}')
    else:
        zn = {0: 'Start', Z_MEHR: 'Vertiefung', Z_NACH: 'Nachschlagen', Z_LSG: 'Anhang · Lösungen'}[t]
        f.setdefault('where', zn if p['label'] in ('Lösung',) else f'{zn} · {_where_label(p)}')
    if 'next' not in f and k + 1 < len(pages) and pid != 'cover':
        nx = pages[k + 1]
        nl = _where_label(nx)
        if zone_of[nx['id']] != t and 1 <= zone_of[nx['id']] <= NT: nl = f'Teil {zone_of[nx["id"]]}'
        f['next'] = (nl, nx['id'])
    if t not in ZONE_FIRST and pid != 'cover': ZONE_FIRST[t] = pid
ZONE_FIRST[0] = 'karte'

# ------------------------------------------------------------------ Nummern + Inhaltsverzeichnis
nums = {p['id']: i + 1 for i, p in enumerate(pages)}
for _a, _t in ALIAS.items(): nums[_a] = nums[_t]
ctx = Ctx(nums)
def toc_body(j):
    def body(c):
        rows = []
        for p in pages[:]:
            if p['toc']:
                t, lvl = p['toc']
                kd = page_kind(p['id']) if lvl == 2 else None
                kc, pill = (f' {kd[1]}', f'<em class="kp">{kd[0]}</em>') if kd else ('', '')
                rows.append(f'<a class="tr l{lvl}{kc}" href="#{p["id"]}">{pill}<span>{t}</span><i></i><b>{c.raw(p["id"])}</b></a>')
        part = rows[j * TOC_CAP:(j + 1) * TOC_CAP]
        leg = '<div class="tocleg"><span class="ke"><em class="kp">E</em>Einstieg</span><span class="kw"><em class="kp">W</em>Wissen</span><span class="ka"><em class="kp">AA</em>Arbeitsauftrag</span><span class="ks"><em class="kp">ES</em>Ergebnissicherung</span><span class="kl"><em class="kp">LC</em>Lerncheck</span></div>'
        head = f'<h1>Inhalts<b>verzeichnis</b></h1>{leg}' if j == 0 else '<h2 style="margin-top:0">Inhaltsverzeichnis (Fortsetzung)</h2>'
        return f'{KOPF}{head}<div class="toc">{"".join(part)}</div>'
    return body
for p in pages:
    if p['id'] == 'toc': p['body'] = toc_body(0)
    elif _re.fullmatch(r'toc[b-g]', p['id']): p['body'] = toc_body('bcdefg'.index(p['id'][3]) + 1)

def no_dots(body):
    """Keine Mittelpunkte «·» im Dossier (David, 23.11.2026): in Grossbuchstaben-Zeilen ein breiter Abstand, sonst ein Komma."""
    body = _re.sub(r'(<div class="over">)(.*?)(</div>)', lambda m: m.group(1) + m.group(2).replace(' · ', '&emsp;') + m.group(3), body)
    body = _re.sub(r'(<b>(?:ZUERST|DANACH)) · ', r'\1: ', body)
    return body.replace(' · ', ', ').replace('·', '')

def label_tables(body):
    """Leere Tabellenzellen werden zu Textfeldern; Beschriftung aus Spaltenkopf und Zeilenbeschriftung."""
    def one_table(m):
        t = m.group(0)
        if '<td></td>' not in t: return t
        rows = _re.findall(r'<tr>.*?</tr>', t, _re.S)
        head = [_plain(x) for x in _re.findall(r'<th[^>]*>(.*?)</th>', rows[0], _re.S)]
        for row in rows[1:]:
            cells = _re.findall(r'<td[^>]*>.*?</td>', row, _re.S)
            if not cells: continue
            first = _plain(_re.sub(r'<small>.*?</small>', '', cells[0]).replace('<br>', ' ')).strip()
            rl = (f'{head[0]} {first}' if first.isdigit() else first) if first else (head[0] if head else 'Zeile')
            new, k = [], 0
            for cc in cells:
                if cc == '<td></td>':
                    hd = head[k] if k < len(head) else f'Spalte {k + 1}'
                    cc = f'<td class="tfc"><textarea class="tf" aria-label="{rl}, {hd}"></textarea></td>'
                new.append(cc); k += 1
            t = t.replace(row, row.replace(''.join(cells), ''.join(new), 1), 1)
        return t
    return _re.sub(r'<table\b.*?</table>', one_table, body, flags=_re.S)

def prefix_labels(body, p):
    m = _re.search(r'<span class="tag">(.*?)</span>', body)
    t = (p['faden'] or {}).get('t', 0)
    pre = _plain(m.group(1)).title() if m else p['label']
    if 1 <= t <= NT and 'Teil' not in pre: pre = f'Teil {t}, {pre}'
    return _re.sub(r'(<(?:textarea|input)\b[^>]*?aria-label=")([^"]*)(")', lambda mm: mm.group(1) + pre + ', ' + mm.group(2) + mm.group(3), body)

# ------------------------------------------------------------------ marks for InDesign and the interactive PDF (daten.KENNZEICHEN)
KENN = globals().get('KENNZEICHEN', False)
def _lz_attr(p):
    """Bookmarks of a page: «level|title», several joined with ||. The InDesign tool turns them into PDF bookmarks."""
    e = []
    if p['id'] == 'cover': e.append((1, 'Titelseite'))
    elif p['id'] == KARTE_IDS[0]: e.append((1, 'Ihr Weg durch die Lernsituation'))
    elif p['id'] == 'toc': e.append((1, 'Inhaltsverzeichnis'))
    if p['toc'] and p['toc'][1] <= 2: e.append((p['toc'][1], _plain(p['toc'][0])))
    return '||'.join(f'{l}|{t}' for l, t in e).replace('"', '&quot;')
def name_fields(body, p):
    """Every input gets a fixed name (page and running number) that stays the same in the PDF form."""
    n = [0]
    def one(m): n[0] += 1; return f'{m.group(0)} data-feld="{p["id"]}-f{n[0]:02d}"'
    return _re.sub(r'<(?:textarea|input)\b', one, body)

CSS_FILES = ['base.css', 'extra.css', 'v2.css', 'v3.css', 'v4.css', 'v5-nav.css', 'v5-theorie.css', 'v6-dossier.css']
for _pat in ('gestaltung-*.css', 'dossier-*.css'):  # shared design first, then the files of this dossier
    CSS_FILES += sorted(os.path.basename(x) for x in glob.glob(os.path.join(SP, _pat)))
css = ''.join(open(os.path.join(SP, n), encoding='utf-8').read() for n in CSS_FILES if os.path.exists(os.path.join(SP, n)))
for _n in TEILE:
    TEIL_SUBS[_n] = [(kd[0], q['id'], kd[1]) for q in pages if zone_of[q['id']] == _n and (kd := page_kind(q['id']))]
PROG = {}
for _n in TEILE:
    _zp = [q['id'] for q in pages if zone_of[q['id']] == _n]
    for _i, _q in enumerate(_zp): PROG[_q] = (_i + 1) / len(_zp)
out = []
for p in pages:
    nr = nums[p['id']]
    body = p['body'](ctx)
    body = no_dots(body)
    body = label_tables(body)
    body = prefix_labels(body, p)
    if KENN: body = name_fields(body, p)
    _k = iter(range(10000))
    body = _re.sub(r'<textarea\b', lambda m: f'<textarea data-k="{next(_k)}"', body)
    foot = '' if p['id'] == 'cover' else faden_html(p['faden'], ctx, nr)
    th = '' if p['id'] == 'cover' else thumb_html(p)
    sty = f' style="--prog:{PROG[p["id"]] * 100:.1f}%"' if p['id'] in PROG else ''
    mark = ''
    if KENN:
        mark = f' data-baustein="{p["label"]}"'
        _bm = _lz_attr(p)
        if _bm: mark += f' data-lz="{_bm}"'
    out.append(f'<section class="page {p["cls"]}" id="{p["id"]}"{mark}{sty}>{th}{body}{foot}</section>')
bgcss = ''.join(f'.{k}{{background-image:url({b64(n)})}}' for n, k in _BG.items())

html = f'''<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LS {LS_NR} Arbeitsdossier</title>
<style>{css}{bgcss}</style></head><body>
{''.join(out)}
<script>
// Textfelder: Schrift verkleinert sich bei langen Eingaben (nicht unter 9 pt), Eingaben werden im Browser gespeichert
(function(){{
  var store=null; try{{store=window.localStorage; store.setItem('_t','1'); store.removeItem('_t');}}catch(e){{store=null;}}
  var PFX='{SLUG}:';
  function fit(t){{
    var base=parseFloat(t.dataset.base); var s=base; t.style.fontSize=s+'pt';
    while(t.scrollHeight>t.clientHeight+1 && s>9){{ s-=0.5; t.style.fontSize=s+'pt'; }}
    t.classList.toggle('shrunk', s<base);
  }}
  document.querySelectorAll('.page').forEach(function(p){{
    p.querySelectorAll('textarea.tf').forEach(function(t,i){{
      var k=PFX+p.id+':'+i; t.dataset.base=parseFloat(getComputedStyle(t).fontSize)*0.75;
      if(store){{ var v=store.getItem(k); if(v) t.value=v; }}
      fit(t);
      t.addEventListener('input',function(){{ fit(t); if(store) store.setItem(k,t.value); }});
    }});
    var boxes=p.querySelectorAll('input.cb');
    boxes.forEach(function(b,i){{
      var k=PFX+p.id+':cb'+i; if(store && store.getItem(k)==='1') b.checked=true;
      b.addEventListener('change',function(){{
        if(!store) return;
        if(b.type==='radio'){{ boxes.forEach(function(o,j){{ if(o.type==='radio' && o.name===b.name) store.setItem(PFX+p.id+':cb'+j, o.checked?'1':'0'); }}); }}
        else store.setItem(k,b.checked?'1':'0');
      }});
    }});
  }});
  window.addEventListener('resize',function(){{document.querySelectorAll('textarea.tf').forEach(fit);}});
}})();
// Prüfhilfe: markiert Seiten, deren Inhalt in den Seitenfuss ragt
window.addEventListener('load',()=>{{document.querySelectorAll('.page').forEach(p=>{{const f=p.querySelector('.faden2');if(!f)return;const fb=f.getBoundingClientRect().top;let max=0;p.querySelectorAll(':scope > *:not(.faden2):not(.thumbs):not(img)').forEach(e=>{{max=Math.max(max,e.getBoundingClientRect().bottom)}});let top=1e9;p.querySelectorAll(':scope > *:not(.faden2):not(.thumbs):not(img)').forEach(e=>{{top=Math.min(top,e.getBoundingClientRect().top)}});p.setAttribute('data-fill',Math.round(max-top)+'/'+Math.round(fb-top));if(max>fb-4||p.offsetHeight>1126)p.setAttribute('data-overflow',Math.round(max-fb)+'/'+p.offsetHeight);}});document.body.setAttribute('data-checked','1');}});
</script></body></html>'''
from gestaltung import gestalte
lw_gebaut.schreibe(OUT, gestalte(html), 'lernpfad-bauen')
print('Seiten:', len(pages))

# ------------------------------------------------------------------ Lösungen: eigenes Dokument
class CtxText(Ctx):
    """Seitenangaben ins Arbeitsdossier als Text (Links gehen zwischen zwei Dateien nicht)."""
    def p(s, pid): return str(s.n[pid])
    def pp(s, a, b):
        x, y = s.n[a], s.n[b]
        return f'Seite {x}' if x == y else f'Seiten {x}–{y}'
ctx_l = CtxText(nums)
LOUT = OUT[:-5] + '-loesungen.html'
lout = []
for i, parts in enumerate(LSG_PAGES, 1):
    head = (f'{KOPF}<h1 class="lsgh">Lösungen zum <b>Arbeitsdossier</b></h1>' if i == 1 else '')
    body = head + ''.join(lsg_html(ctx_l, q, m > 0) for m, q in enumerate(parts))
    body = no_dots(body)
    lout.append(f'<section class="page lsgdoc" id="{parts[0]}">{body}<div class="lsgfoot"><span>LS {LS_NR} · Lösungen zum Arbeitsdossier</span><b>{i}</b></div></section>'.replace(' · Lösungen zum', '&emsp;Lösungen zum'))
lcss = css + '.lsgfoot{position:absolute;left:12mm;right:12mm;bottom:9mm;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #ead9c9;padding-top:2mm;font-family:"Century Gothic",Questrial,sans-serif;font-size:9pt;color:var(--m)}.lsgfoot b{font-size:12pt;color:var(--d)}.lsgdoc .lsgh{margin:2mm 0 6mm}.lsgdoc .lsgh+.band{margin-top:0}'
lw_gebaut.schreibe(LOUT, gestalte(f'''<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LS {LS_NR} Lösungen zum Arbeitsdossier</title><style>{lcss}</style></head><body>{''.join(lout)}</body></html>'''), 'lernpfad-bauen-loesungen')
print('Lösungsseiten:', len(lout))
if FEHLT: print('FEHLT:', ' '.join(FEHLT))
