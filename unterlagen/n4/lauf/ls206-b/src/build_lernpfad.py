# Baut ein Lernpfad-Dossier als eine HTML-Datei (A4-Seiten). Gerüst für beliebige Dossiers mit 1 bis 9 Teilen.
# Nichts in dieser Datei gehört zu einem bestimmten Dossier. Alles Dossier-Eigene steht daneben:
#   daten.py          Eckdaten: LS_NR, Lernziele, TEILE (die Anzahl Teile ergibt sich daraus), Seitenfolge, Lösungs-IDs
#   start.py          Texte der Startseiten: Titelseite, Landkarte, Kapitel 1, Schullehrplan-Bilder
#   teil*.py          Seiten der Teile (teil1.py, teil2.py, …)
#   wissen_*.py       Wissensseiten (wissen_a.py, …)
#   bau/dossier-*.css eigene CSS-Regeln des Dossiers (werden zuletzt geladen)
# Aufruf: python3 build_lernpfad.py <bau-Ordner> <ziel.html>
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

# Aus TEILE abgeleitet: Anzahl Teile, Zonen nach den Teilen (Mehr Wissen, Nachschlagen, Lösungen), Titel, Speicherpräfix
N_TEILE = len(TEILE)
MAX_TEILE, MAX_AUFTRAEGE = 9, 5   # Teile: einstellige Seiten-IDs t<n>…, l<n><k>. Aufträge: bis 5 pro Teil gemessen ohne Überlauf der Wegweiser (6 läuft über)
def _abbruch(msg): sys.exit('FEHLER in daten.py: ' + msg)
if sorted(TEILE) != list(range(1, N_TEILE + 1)): _abbruch('TEILE braucht die Schlüssel 1 bis n ohne Lücke.')
if not 1 <= N_TEILE <= MAX_TEILE: _abbruch(f'Es sind {N_TEILE} Teile, erlaubt sind 1 bis {MAX_TEILE}.')
for _n, _T in TEILE.items():
    if not 1 <= len(_T['a']) <= MAX_AUFTRAEGE: _abbruch(f'Teil {_n} hat {len(_T["a"])} Aufträge, erlaubt sind 1 bis {MAX_AUFTRAEGE}.')
Z_MEHR, Z_NACH, Z_LSG = N_TEILE + 1, N_TEILE + 2, N_TEILE + 3
def is_teil(t): return 1 <= t <= N_TEILE

def lzbar(k, t, cls=''):
    n = next((i for i, v in LZ.items() if v == t), '')
    return f'<div class="lzbar {cls}"><span class="lzn">{ico("target")}<b>LZ {n}</b></span><span class="k">{k}</span><span class="lzt">{t}</span></div>'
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
_SOZ = [('einzel', ('einzel',)), ('tandem', ('tandem', 'partner')), ('gruppe', ('gruppe', 'trio')), ('plenum', ('plenum',))]
def _sozial_syms(t):
    """Alle Symbole der Sozialform, in der Reihenfolge, in der sie im Text stehen (ohne Doppelte)."""
    t = t.lower()
    found = []
    for name, keys in _SOZ:
        pos = [t.find(k) for k in keys if k in t]
        if pos: found.append((min(pos), name))
    return [n for _, n in sorted(found)] or ['einzel']

def _plain(t): return _re.sub(r'&shy;|<[^>]+>', '', t)
def _pg(pid): return next((q for q in pages if q['id'] == pid), None)

# ------------------------------------------------------------------ Bausteine
def band(kind, tag, title, ref=''):
    icn = {'wi': 'book', 'a': 'pencil', 'lo': 'check'}[kind]
    if tag.startswith('LERNCHECK'): icn = 'flag'
    ref = _re.sub(r'^für Auftrag (A\d), S\. ', r'→ Auftrag \1 · S. ', ref)
    ref = _re.sub(r'^zu (.*), S\. ', r'→ \1 · S. ', ref)
    return f'<div class="band {kind}"><span class="bico">{ico(icn)}</span><span class="tag">{tag}</span><span class="ti">{title}</span>{f"<span class=ref>{ref}</span>" if ref else ""}</div>'

def meta(zeit, sozial, material):
    return (f'<div class="meta"><div>{sym("zeit")}<span><small>Zeit</small>{zeit}</span></div>'
            f'<div><span class="syms{" m" if len(_sozial_syms(sozial)) > 1 else ""}">{"".join(sym(x) for x in _sozial_syms(sozial))}</span><span><small>Sozialform</small>{sozial}</span></div>'
            f'<div>{sym("hilfsmittel")}<span><small>Material</small>{material}</span></div></div>')

def steps(items):
    return '<ol class="steps">' + ''.join(f'<li><span>{x}</span></li>' for x in items) + '</ol>'

def end(fertig, schneller, hilfe):
    fw = ''.join(f'<label class="cbl"><input type="checkbox" class="cb" aria-label="Fertig, wenn: {_plain(x)}"><span>{x}</span></label>' for x in fertig)
    return f'''<div class="end"><div class="fw"><b>{sym("fertig", "sm")}Fertig, wenn</b>{fw}</div>
<div class="sf"><b>{sym("schneller", "sm")}Schneller fertig?</b>{schneller}<div class="help"><b style="display:inline">{sym("hilfe", "sm")}Hilfe:</b> {hilfe}</div></div></div>'''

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
    def box(kopf, inhalt):
        satz, punkte = inhalt
        mini = ''.join(f'<li><b>{a}:</b> {b}</li>' for a, b in punkte)
        return f'<div><b>{kopf}</b>{satz}<ul class="mini">{mini}</ul></div>'
    rb = (box('↶ RÜCKBLICK', rueckblick) if rueckblick else '') + box(f'→ HEUTE IN TEIL {n}', heute)
    def body(c):
        return f'''{KOPF}<div class="opener"><img src="{b64(T['img'])}" alt="{T['img_alt']}">
<div class="op-txt"><div class="over">TEIL {n} · {T['datum'].upper()}</div><h1>{T['titel']}</h1></div></div>
<h3>Heutige Lernziele: Ich kann …</h3>{''.join(lz(k) for k in T['lz'])}
<div class="rb{'' if rueckblick else ' solo'}" style="margin-top:4mm">{rb}</div>'''
    page(f't{n}o', f'Teil {n} · Auftakt', body, toc=(f'Teil {n} | {_plain(T["titel"])}', 1))

def praxis(pid, titel, bloecke, fragen_h, fragen, hinweis='', toc=None):
    """Praxisseite. bloecke: [(bild, alt, html_absätze)], fragen: [(Frage, Feldbeschriftung)]."""
    def body(c):
        st = ''.join(f'<div class="story{" rev" if i % 2 else ""}"><img src="{b64(b)}" alt="{a}"><div>{t}</div></div>' for i, (b, a, t) in enumerate(bloecke))
        qa = ''.join(f'<div><span>{i}</span>{q}<textarea class="tf" aria-label="Frage {i}, {lab}"></textarea></div>' for i, (q, lab) in enumerate(fragen, 1))
        return f'''{KOPF}<div class="story-h">{sym("praxis", "sm w")}PRAXISSITUATION: {titel.upper()}</div>{st}
<h3>{fragen_h}</h3>{f'<p class="small">{hinweis(c) if callable(hinweis) else hinweis}</p>' if hinweis else ''}<div class="qa">{qa}</div>'''
    page(pid, 'Praxissituation', body, toc=toc or (f'Praxissituation: {titel}', 2))

def lerncheck(lzs, grp):
    stufen = ['sicher', 'meistens', 'unsicher', 'noch nicht']
    rows = ''
    for n, t in enumerate(lzs, 1):
        cells = ''.join(f'<td class="cbc"><input type="radio" name="{grp}-{n}" class="cb" aria-label="Lernziel {n}: {h}"></td>' for h in stufen)
        rows += f'<tr><td>{t}</td>{cells}</tr>'
    return f'''<p class="small">• Füllen Sie den Lerncheck ohne Unterlagen aus.<br>• Er wird nicht benotet. Er zeigt Ihnen, wo Sie nach diesem Teil stehen und was Sie vertiefen können.</p>
<div class="scale"><div><b>SICHER</b>Ich kann das ohne Hilfsmittel und mit einem eigenen Beispiel.</div><div><b>MEISTENS</b>Ich kann das mit kurzem Nachschauen.</div><div><b>UNSICHER</b>Ich weiss ungefähr, worum es geht, komme aber ins Stocken.</div><div><b>NOCH NICHT</b>Das muss ich weiter üben.</div></div>
<p class="small"><b>Kreuzen Sie pro Ziel eine Stufe an.</b></p>
<table class="tick lc"><tr><th>Ich kann …</th><th>sicher</th><th>meistens</th><th>unsicher</th><th>noch nicht</th></tr>{rows}</table>
<div class="refl"><div>Wichtigste Erkenntnisse<textarea class="tf" aria-label="Wichtigste Erkenntnisse"></textarea></div><div>Das möchte ich vertiefen<textarea class="tf" aria-label="Das möchte ich vertiefen"></textarea></div><div>Offene Fragen<textarea class="tf" aria-label="Offene Fragen"></textarea></div></div>'''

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
    reflab = f'Teil {n} · Auftrag A{k}'
    bd = band('lo', f'LÖSUNG {n}.{k}', L['title'], f'zu {reflab}, S. {c.p(L["ref"])}')
    if sub: bd = bd.replace('class="band lo"', 'class="band lo sub"')
    inner = L['inner'](c) if callable(L['inner']) else L['inner']
    back = f' · Theorie dazu: {L["back"][0]}, {c.wr(L["back"][1])}' if L['back'] else ''
    h = f'''{bd}
<p>Vergleichen Sie Ihre Ergebnisse mit der Lösung. Korrigieren Sie in einer anderen Farbe.</p>{inner}
<div class="key">{L['key']}{f'<div class=ks>({L["srcs"]})</div>' if L['srcs'] else ''}</div>
<div class="back">↩ Zurück zu {reflab}, Seite {c.p(L['ref'])}{back}</div>'''
    return f'<div id="{pid}" class="lsgsub">{h}</div>' if sub else h

# ------------------------------------------------------------------ Fussleiste, Register
THUMBS = ['Start'] + [f'Teil {n}' for n in TEILE] + ['Mehr Wissen', 'Nachschlagen', 'Lösungen']
def thumb_cls(k):
    """Farbklasse des Reiters: Teile k1..k6 im Wechsel (ab Teil 7 wieder von vorn), die drei Zonen immer k7, k8, k9."""
    if k == 0: return 'k0'
    return f'k{(k - 1) % 6 + 1}' if k <= N_TEILE else f'k{6 + k - N_TEILE}'
ZONE_FIRST = {}

def stations(n):
    T = TEILE[n]
    return [('Einstieg', f't{n}e')] + [(a[0], f't{n}a{i}') for i, a in enumerate(T['a'], 1)] + [('Ergebnis&shy;sicherung', f't{n}s'), ('Lerncheck', f't{n}l')]

def faden_html(f, ctx, nr):
    f = f or {}
    t, i = f.get('t', 0), f.get('i', -1)
    where, nxt = f.get('where', ''), f.get('next')
    nxt_txt, nxt_ref = (nxt if isinstance(nxt, tuple) else (nxt, None)) if nxt else (None, None)
    if is_teil(t):
        T = TEILE[t]
        tabs = f'<div class="tab on"><b>Teil {t} von {N_TEILE}</b><small>{T["kurz"]}</small></div>'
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
            items.append(f'<div class="sn {c}"><span class="d">{d}</span><span class="nm">{nm}</span><span class="pg">{lab or "S. " + str(ctx.p(ref))}</span></div>')
        track = f'<div class="track2">{"".join(items)}</div>'
    else:
        tabs = f'<div class="tab on z"><b>LS {LS_NR}</b><small>{N_TEILE} {"Teil" if N_TEILE == 1 else "Teile"}</small></div>'
        zone = {0: ('Start', 'map', 'Orientierung und Grundlagen'), Z_MEHR: ('Mehr Wissen', 'star', 'Zum Vertiefen'),
                Z_NACH: ('Nachschlagen', 'book', 'Glossar und Quellen'), Z_LSG: ('Anhang · Lösungen', 'check', 'Zum Überprüfen und Nacharbeiten')}[t]
        track = f'<div class="track2 zone">{ico(zone[1])}<b>{zone[0]}</b><span>{zone[2]}</span></div>'
    nx = ''
    if nxt_txt:
        nx = f'<span class="nx">als Nächstes: <b>{nxt_txt}</b>' + (f' · S. {ctx.p(nxt_ref)}' if nxt_ref else '') + ' →</span>'
    cap = f'<div class="cap2"><span class="hr">{("Sie sind hier: <b>" + where + "</b>") if where else ""}</span>{nx}</div>'
    return f'<div class="faden2"><div class="row"><div class="tabs">{tabs}</div>{track}<div class="pnr2">{nr}</div></div>{cap}</div>'

def _shy(w):
    """Lange Wörter ohne Trennstelle bekommen eine weiche Trennung (Seitenleiste ist schmal)."""
    def one(m):
        x = m.group(0)
        if ':' in x[3:-3]: k = x.index(':', 3) + 1; return x[:k] + '<wbr>' + x[k:]  # break after the colon without an extra hyphen
        if len(x) < 10: return x
        for pre in ('zusammen', 'unter', 'über', 'ent', 'ver', 'vor', 'aus', 'auf', 'ein', 'be'):
            if x.lower().startswith(pre) and len(x) >= len(pre) + 5: return x[:len(pre)] + '&shy;' + x[len(pre):]
        V = 'aeiouyäöüAEIOUÄÖÜ'
        cand = [k for k in range(4, len(x) - 3) if x[k] not in V and x[k - 1] in V or (x[k] not in V and x[k - 1] not in V)]
        if not cand: return x
        k = min(cand, key=lambda q: (abs(q - len(x) / 2), q))
        return x[:k] + '&shy;' + x[k:]
    return _re.sub(r'[^\s&;\-]+', lambda m: one(m), w)  # Stücke zwischen Leerzeichen, Bindestrichen und vorhandenen &shy;

def _sublines(nm, maxc=10):
    """Fixed line breaks for the vertical sidebar sub-entries (no browser-dependent wrapping)."""
    t = _shy(nm).replace('<wbr>', '\x01')
    segs = _re.split(r'(\s+|-|&shy;|\x01)', t)
    pieces = [(segs[k], segs[k + 1] if k + 1 < len(segs) else '') for k in range(0, len(segs), 2)]
    def vis(x): return len(_re.sub(r'&[a-z]+;', 'x', x))
    lines, cur = [], ''
    for k, (txt, sep) in enumerate(pieces):
        cur += txt
        if k + 1 == len(pieces): break
        nxt = pieces[k + 1][0]
        tail = '-' if sep in ('-', '&shy;') else ''
        keep = ' ' if sep.strip() == '' and sep else ('-' if sep == '-' else '')
        if vis(cur + keep + nxt) > maxc:
            lines.append(cur + tail); cur = ''
        else:
            cur += keep
    lines.append(cur)
    return '<br>'.join(x for x in lines if x)

def thumb_html(f):
    f = f or {}
    t, cur = f.get('t', 0), f.get('i', -1)
    out = []
    for k, n in enumerate(THUMBS):
        if not ZONE_FIRST.get(k): continue
        out.append(f'<a href="#{ZONE_FIRST[k]}" class="{"on" if k == t else ""} {thumb_cls(k)}">{n}</a>')
        if is_teil(k):  # every page carries all stations (Studio import needs identical tabs); only the current part's are shown (CSS .subs.auf)
            subs = ''.join(f'<a href="#{ref}" class="sub{" cur" if k == t and j == cur else ""}">{_sublines(nm, 13)}</a>' for j, (nm, ref) in enumerate(stations(k)))
            out.append(f'<div class="subs {thumb_cls(k)}{" auf" if k == t else ""}">{subs}</div>')
    return '<div class="thumbs">' + ''.join(out) + '</div>'

# ------------------------------------------------------------------ Wegweiser (automatisch)
def wegweiser_page(n, k):
    """Wegweiser k (1 bis Anzahl Aufträge + 1) von Teil n. Die Chips sind die Seiten bis zum nächsten Wegweiser."""
    T = TEILE[n]
    A = T['a']
    M = len(A)
    AG = [('Einstieg', T['einstieg'])] + [(A[i][1], f'{i + 1}. Auftrag' + (', Ergebnissicherung, Lerncheck' if i == M - 1 else '')) for i in range(M)]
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
                inner = '<div class="inpart">' + ''.join(f'<i class="{"on" if m == 0 else ""}"><span>{cc} · S.&nbsp;</span>{ctx.p(r)}</i>' for m, (cc, r) in enumerate(chips(ctx))) + '</div>'
            ags.append(f'<div class="ag {st}"><div class="num">{j}</div><div class="txt"><b>{t}</b><span>{s}</span>{inner}</div><div class="state">{lab}</div></div>')
        return f"""{KOPF}<div class="ww-top"><div><div class="over">{ico('compass')} WEGWEISER · TEIL {n}</div><h1>{T['titel']}</h1></div><div class="date">{T['datum']}</div></div>
<div class="agenda">{''.join(ags)}</div>
<div class="wwimg{' small' if k > 1 else ''}">{bgimg(T['img'])}</div>"""
    page(f't{n}w{k}', 'Wegweiser', body)

for _n in TEILE:
    for _k in range(1, len(TEILE[_n]['a']) + 2): wegweiser_page(_n, _k)
    page(f't{_n}l', 'Lerncheck', (lambda n: lambda c: f'''{band('lo', f'LERNCHECK TEIL {n}', 'Wo stehen Sie?')}{lerncheck([LZ[k] for k in TEILE[n]['lz']], f'lc{n}')}''')(_n),
         toc=(f'Lerncheck Teil {_n}', 2))

# ================================================================== START
def _datespills():
    return ''.join(f'<span class="{"t2" if n % 2 == 0 else ""}">Teil {n} · {TEILE[n]["kurz"]}</span>' for n in TEILE)

page('cover', 'Titelseite', lambda c: f'''<img src="{b64(COVER['bild'])}" alt="{COVER['alt']}">
<div class="box"><div class="over">Lernpfad-Dossier · Lernsituation {LS_NR}</div>
<h1>{COVER['titel']}</h1>
<div class="sub">{COVER['untertitel']}</div>
<div class="dates six">{_datespills()}</div></div>''', cls='cover')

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
    return f'''<div class="part{" t2" if n % 2 == 0 else ""}"><div class="part-head"><h3>Teil {n} | {_plain(T['titel'])}</h3><span class="date">{T['kurz']}</span></div>
{lzs}<div class="stations">{sts}</div></div>'''

# Landkarte: Teile werden der Reihe nach auf Seiten gepackt. Gezählt werden Zeilen (Aufträge + 4 für Kopf, Lernziel, Einstieg, Ergebnissicherung und Lerncheck).
# Erste Seite 14 Zeilen (Einleitung und Legende nehmen Platz), jede weitere 21. Ziel und «Mehr Wissen» kommen auf die letzte Seite,
# wenn dort 2 Zeilen frei bleiben, sonst auf eine eigene Seite.
_KARTE_CAP = globals().get('KARTE_CAP', (14, 21))  # start.py may set KARTE_CAP = (first page, later pages) when long titles overflow the map
def _rows(n): return len(TEILE[n]['a']) + 4
KARTE_CHUNKS, _cur, _used = [], [], 0
for _n in TEILE:
    _cap = _KARTE_CAP[0] if not KARTE_CHUNKS else _KARTE_CAP[1]
    if _cur and _used + _rows(_n) > _cap: KARTE_CHUNKS.append(_cur); _cur, _used = [], 0
    _cur.append(_n); _used += _rows(_n)
KARTE_CHUNKS.append(_cur)
_cap_last = _KARTE_CAP[0] if len(KARTE_CHUNKS) == 1 else _KARTE_CAP[1]
if _used > _cap_last - 2 and (KARTE_ZIEL or (KARTE_MEHR and ORDER_MEHR)): KARTE_CHUNKS.append([])
KARTE_IDS = ['karte'] + [f'karte{i}' for i in range(2, len(KARTE_CHUNKS) + 1)]

def _karte_schluss(c):
    mehr = f'''
<div class="more"><b>Mehr Wissen (S. {c.p(ORDER_MEHR[0])}):</b> {KARTE_MEHR}</div>''' if (KARTE_MEHR and ORDER_MEHR) else ''
    ziel = f'''
<div class="goal"><span>{KARTE_ZIEL}</span></div>''' if KARTE_ZIEL else ''
    return ziel, mehr

def landkarte(j):
    def body(c):
        parts = ''.join(lk_part(c, n) for n in KARTE_CHUNKS[j])
        ziel, mehr = _karte_schluss(c) if j == len(KARTE_CHUNKS) - 1 else ('', '')
        if j == 0:
            kopf = f'''{KOPF}<h1>Ihr Weg durch die <b>Lernsituation</b></h1>
<p style="margin-top:3mm">{KARTE_EINLEITUNG}</p>
<h3>So ist dieses Dossier aufgebaut</h3>
<div class="legend">
<div class="w"><b><span class="ico w">{ico("compass")}</span>Wegweiser</b>Vor jedem Abschnitt: Wo stehen Sie, was kommt als Nächstes?</div>
<div class="wi"><b><span class="ico wi">{ico("book")}</span>Wissen</b>Die Theorie, die Sie für den nächsten Auftrag brauchen.</div>
<div class="a"><b><span class="ico a">{ico("pencil")}</span>Auftrag</b>Schritte, Zeit, Sozialform und Platz für Ihre Notizen.</div>
<div class="lo"><b><span class="ico lo">{ico("check")}</span>Lösung</b>Im Anhang. Zum Überprüfen und Nacharbeiten.</div></div>'''
        else:
            kopf = f'''{KOPF}<h2 style="margin-top:0">Ihr Weg durch die Lernsituation (Fortsetzung)</h2>'''
        sep = '\n' if ziel else ''
        return f'''{kopf}
<div class="map">{parts}{sep}{ziel.lstrip(chr(10))}</div>{mehr}'''
    return body

for _j, _kid in enumerate(KARTE_IDS): page(_kid, 'Landkarte', landkarte(_j))
page('toc', 'Inhaltsverzeichnis', None)

# Vorwissen (optional): start.py may set VORWISSEN = dict(text='...', fragen=['...']) and VORWISSEN_AUF = 'k1' (default) or 'k1b'.
# With VORWISSEN the sections after it move up by one number (1.3 Vorwissen, 1.4 Lernziele, ...).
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
        rows += f'<tr><td class="tn">{n}</td><td><b>{_plain(T["titel"])}</b><br><span class="small">{T["datum"]}</span></td><td>{lzs}</td><td>{c.p(f"t{n}o")}</td></tr>'
    return rows

page('k1b', 'Kapitel 1', lambda c: f"""{KOPF}{_vorwissen(True) if _VW_AUF == 'k1b' else ''}<h2{'' if _VW and _VW_AUF == 'k1b' else ' style="margin-top:0"'}>1.{_KN} Lernziele: Ich kann …</h2>
<div class="lzlist">{''.join(lz(k) for k in LZ)}</div>""")
page('k1c', 'Kapitel 1', lambda c: f"""{KOPF}<h2 style="margin-top:0">1.{_KN + 1} Unterrichtsplanung</h2>
<table class="up"><tr><th>Teil</th><th>Unterrichtsthemen</th><th>Lernziele: Ich kann …</th><th>Seite</th></tr>{_up_rows(c)}</table>""")

# Schullehrplan (1.5): eine Seite pro Bild aus SLP (leere Liste: keine Seite). «{weiter}» im Text wird zur Seitenzahl der nächsten Seite.
SLP_IDS = [f'k1{"defghijkl"[i]}' for i in range(len(SLP))]
def _slp_page(i):
    def body(c):
        d = SLP[i]
        txt = d['text'].replace('{weiter}', str(c.p(SLP_IDS[i + 1])) if i + 1 < len(SLP) else '')
        h = f'<h2 style="margin-top:0">1.{_KN + 2} Schullehrplan</h2>' if i == 0 else f'<h2 style="margin-top:0">1.{_KN + 2} Schullehrplan (Fortsetzung)</h2>'
        return f'''{KOPF}{h}
<p class="small">{txt}</p>
<img class="slp" src="{b64(d['bild'])}" alt="{d['alt']}">'''
    return body
for _i, _sid in enumerate(SLP_IDS):
    page(_sid, 'Kapitel 1', _slp_page(_i), toc=None)  # Zeile 1.6 im Inhaltsverzeichnis kommt aus _k1_subs

# ================================================================== INHALTE
INSERT_AFTER = []
def _natkey(f): return [int(x) if x.isdigit() else x for x in _re.split(r'(\d+)', f)]
CONTENT_FILES = [f for pat in ('teil*.py', 'wissen_*.py') for f in sorted((os.path.basename(x) for x in glob.glob(os.path.join(HERE, pat))), key=_natkey)]
for _f in CONTENT_FILES: load(_f)

# Lösungsseiten: zwei pro Seite, ausser solo
# daten.LSG_ZUSAMMEN: Lösungen, die sich eine Seite teilen dürfen (gemessen). Alle anderen stehen allein.
LSG_SOLO_FEST = set(LSG_IDS) - set(LSG_ZUSAMMEN)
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
ALIAS = {}
for parts in LSG_PAGES:
    for q in parts[1:]: ALIAS[q] = parts[0]
    page(parts[0], 'Lösung', (lambda parts: lambda c: ''.join(lsg_html(c, q, m > 0) for m, q in enumerate(parts)))(parts),
         toc=('Anhang: Lösungen', 1) if parts is LSG_PAGES[0] else None)

# ------------------------------------------------------------------ Reihenfolge
ORDER = ['cover'] + KARTE_IDS + ['toc', 'k1', 'k1b', 'k1c'] + SLP_IDS
for n in TEILE: ORDER += ORDER_TEILE[n]
ORDER += ORDER_MEHR + ORDER_NACH + [parts[0] for parts in LSG_PAGES]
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
for q in LSG_IDS:
    if q not in LSG and q not in byid:
        page(q, 'Fehlt', lambda c, q=q: f'<div class="fehlt">Lösung «{q}» fehlt noch.</div>')
        byid[q] = pages[-1]; ORDER.append(q)
extra = [p['id'] for p in pages if p['id'] not in ORDER and p['id'] not in ALIAS]
assert not extra, f'Seiten ohne Platz in ORDER/INSERT_AFTER: {extra}'
pages = [byid[i] for i in ORDER]

# Inhaltsverzeichnis: so viele Seiten wie nötig (TOC_CAP Zeilen pro Seite)
TOC_CAP = 36
_tocrows = [p for p in pages if p['toc']]
class _Dummy:
    def __getattr__(s, k): return lambda *a, **kw: '0'
def _k1_subs(c):
    """Unterkapitel 1.n aus den erzeugten Kapitel-1-Seiten: [(pid, anchor, 'n.m Titel')]."""
    seen, out = set(), []
    for p in pages:
        if not _re.fullmatch(r'k1[a-z]?', p['id']): continue
        for m in _re.finditer(r'<h2[^>]*>\s*(1\.(\d+))\s+(.*?)</h2>', p['body'](c), _re.S):
            if m.group(2) in seen: continue
            seen.add(m.group(2)); out.append((p['id'], f'k1-{m.group(2)}', f'{m.group(1)} {_plain(m.group(3)).strip()}'))
    return out
_ntoc = max(1, -(-(len(_tocrows) + len(_k1_subs(_Dummy()))) // TOC_CAP))
_ti = ORDER.index('toc')
for _j in range(1, _ntoc):
    _id = 'toc' + 'bcdefg'[_j - 1]
    page(_id, 'Inhaltsverzeichnis', None)
    ORDER.insert(_ti + _j, _id); byid[_id] = pages[-1]
pages = [byid[i] for i in ORDER]

# ------------------------------------------------------------------ Fussleiste automatisch
def _zone(pid):
    m = _re.match(r't(\d+)([opweasl])', pid)
    if m: return int(m.group(1))
    if pid in ORDER_NACH or pid.startswith('glossar') or pid.startswith('lit') or pid.startswith('nach'): return Z_NACH
    if _re.match(r'l\d\d', pid): return Z_LSG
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
    if _re.match(r't\d[esp]\d?[b-z]$', p['id']): lab += ' (Fortsetzung)'
    return lab

zone_of = {p['id']: _zone(p['id']) for p in pages}
for k, p in enumerate(pages):
    pid, t = p['id'], zone_of[p['id']]
    if p['faden'] is None: p['faden'] = {}
    f = p['faden']
    f.setdefault('t', t)
    if is_teil(t):
        sts = [r for _, r in stations(t)]
        base = _re.sub(r'[b-z]$', '', pid) if _re.fullmatch(r't\d[aes]\d?[b-z]', pid) else pid
        if base in sts: i = sts.index(base)
        elif pid in (f't{t}o', f't{t}p'): i = -1
        else:  # Wegweiser, Wissen, Praxis vor einem Auftrag: Station, zu der sie führen
            i = next((sts.index(q['id']) for q in pages[k + 1:] if q['id'] in sts), len(sts) - 1)
        f.setdefault('i', i)
        f.setdefault('where', f'Teil {t} · {_where_label(p)}')
    else:
        zn = {0: 'Start', Z_MEHR: 'Mehr Wissen', Z_NACH: 'Nachschlagen', Z_LSG: 'Anhang · Lösungen'}[t]
        f.setdefault('where', zn if p['label'] in ('Lösung',) else f'{zn} · {_where_label(p)}')
    if 'next' not in f and k + 1 < len(pages) and pid != 'cover':
        nx = pages[k + 1]
        nl = _where_label(nx)
        if zone_of[nx['id']] != t and is_teil(zone_of[nx['id']]): nl = f'Teil {zone_of[nx["id"]]}'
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
                rows.append(f'<a class="tr l{lvl}" href="#{p["id"]}"><span>{t}</span><i></i><b>{c.raw(p["id"])}</b></a>')
                if p['id'] == 'k1':
                    for sp, anc, st in _k1_subs(c):
                        rows.append(f'<a class="tr l3" href="#{anc}"><span>{st}</span><i></i><b>{c.raw(sp)}</b></a>')
        part = rows[j * TOC_CAP:(j + 1) * TOC_CAP]
        head = f'<h1>Inhalts<b>verzeichnis</b></h1>' if j == 0 else '<h2 style="margin-top:0">Inhaltsverzeichnis (Fortsetzung)</h2>'
        return f'{KOPF}{head}<div class="toc">{"".join(part)}</div>'
    return body
for p in pages:
    if p['id'] == 'toc': p['body'] = toc_body(0)
    elif _re.fullmatch(r'toc[b-g]', p['id']): p['body'] = toc_body('bcdefg'.index(p['id'][3]) + 1)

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
    if is_teil(t) and 'Teil' not in pre: pre = f'Teil {t}, {pre}'
    return _re.sub(r'(<(?:textarea|input)\b[^>]*?aria-label=")([^"]*)(")', lambda mm: mm.group(1) + pre + ', ' + mm.group(2) + mm.group(3), body)

# ------------------------------------------------------------------ Angaben für InDesign und das PDF (Werkzeug «HTML zu InDesign»)
def _lz_attr(p):
    """Lesezeichen der Seite: «Ebene|Titel», mehrere mit || getrennt. Das Werkzeug macht daraus die Lesezeichen im PDF."""
    e = []
    if p['id'] == 'cover': e.append((1, 'Titelseite'))
    elif p['id'] == KARTE_IDS[0]: e.append((1, 'Ihr Weg durch die Lernsituation'))
    elif p['id'] == 'toc': e.append((1, 'Inhaltsverzeichnis'))
    if p['toc'] and p['toc'][1] <= 2: e.append((p['toc'][1], _plain(p['toc'][0])))
    for parts in LSG_PAGES:
        if parts[0] == p['id']:
            for q in parts: e.append((2, f'Lösung {q[1]}.{q[2]}: {_plain(LSG[q]["title"])}'))
    return '||'.join(f'{l}|{t}' for l, t in e).replace('"', '&quot;')
def name_fields(body, p):
    """Jedes Eingabefeld bekommt einen festen Namen (Seite und Laufnummer), der im PDF-Formular gleich bleibt."""
    n = [0]
    def one(m): n[0] += 1; return f'{m.group(0)} data-feld="{p["id"]}-f{n[0]:02d}"'
    return _re.sub(r'<(?:textarea|input)\b', one, body)

CSS_FILES = ['base.css', 'extra.css', 'v2.css', 'v3.css', 'v4.css', 'v5-nav.css', 'v5-theorie.css', 'v6-dossier.css']
CSS_FILES += sorted(os.path.basename(x) for x in glob.glob(os.path.join(SP, 'dossier-*.css')))
css = ''.join(open(os.path.join(SP, n), encoding='utf-8').read() for n in CSS_FILES if os.path.exists(os.path.join(SP, n)))
out = []
for p in pages:
    nr = nums[p['id']]
    body = p['body'](ctx)
    body = label_tables(body)
    if _re.fullmatch(r'k1[a-z]?', p['id']):
        body = _re.sub(r'<h2([^>]*)>(\s*1\.(\d+)\s)', lambda m: f'<h2{m.group(1)} id="k1-{m.group(3)}">{m.group(2)}', body)
    body = prefix_labels(body, p)
    body = name_fields(body, p)
    foot = '' if p['id'] == 'cover' else faden_html(p['faden'], ctx, nr)
    th = '' if p['id'] == 'cover' else thumb_html(p['faden'])
    _lz = _lz_attr(p)
    _lz = f' data-lz="{_lz}"' if _lz else ''
    out.append(f'<section class="page {p["cls"]}" id="{p["id"]}" data-baustein="{p["label"]}"{_lz}>{th}{body}{foot}</section>')
bgcss = ''.join(f'.{k}{{background-image:url({b64(n)})}}' for n, k in _BG.items())

html = f'''<!DOCTYPE html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITEL_HTML}</title>
<style>{css}{bgcss}</style></head><body>
{''.join(out)}
<script>
// Textfelder: Schrift verkleinert sich bei langen Eingaben (nicht unter 9 pt), Eingaben werden im Browser gespeichert
(function(){{
  var store=null; try{{store=window.localStorage; store.setItem('_t','1'); store.removeItem('_t');}}catch(e){{store=null;}}
  var PFX='{STORAGE_PREFIX}';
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
lw_gebaut.schreibe(OUT, html, 'lernpfad-bauen')
print('Seiten:', len(pages), '· Teile:', N_TEILE, '· Inhaltsdateien:', ' '.join(CONTENT_FILES) or 'keine')
if FEHLT: print('FEHLT:', ' '.join(FEHLT))
