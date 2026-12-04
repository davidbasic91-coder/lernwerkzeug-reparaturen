#!/usr/bin/env python3
"""pruefen.py - checks a finished Lernpfad dossier (HTML with <section class="page" id="...">).

Usage:
  python3 pruefen.py <dossier.html> [--png <outdir>]
  python3 pruefen.py zeit <messung.md> <Lauf> <Abschnitt a-f> beginn|ende
  python3 pruefen.py felder <dossier.html> <Arbeitsdossier.docx>   (text fields per block vs. empty cells of the source)
  python3 pruefen.py slp <Arbeitsdossier.docx> <Zielordner>        (copies the Schullehrplan picture)

It does not build anything. It copies the file to a temp folder, injects a measuring
script, lets headless Chrome run it (--dump-dom) and reads the result back.
Exit code: 0 no findings, 1 findings, 2 technical error.
"""
import datetime
import html as htmllib
import json
import os
import re
import subprocess
import sys
import tempfile

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TOL_MM = 0.5        # tolerance for sub-pixel noise when measuring overflow
MIN_PT = 9.0        # minimum font size
FULLEST = 5         # number of "fullest" pages named for visual inspection

# ---------------------------------------------------------------------------
# Measuring script, injected into a temporary copy of the dossier (runs in Chrome).
# Result is written as JSON into <pre id="__pruefen">.
# ---------------------------------------------------------------------------
MEASURE_JS = r"""
<script>
window.addEventListener('load', function () { setTimeout(function () {
  var PX = 25.4 / 96, TOL = @TOL@, MINPT = @MINPT@;
  var res = {pages: [], over: [], hidden: [], text: [], font: [], fields: [], links: []};
  var SKIP_CLS = ['faden2', 'faden', 'thumbs', 'page-label'];
  function ctx(s, i, n) { var a = Math.max(0, i - 20), b = Math.min(s.length, i + n + 20);
    return s.slice(a, b).replace(/\s+/g, ' '); }
  function cname(e) { return e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : ''); }
  function visible(el) { return !!(el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden'; }
  var allIds = {};
  document.querySelectorAll('[id]').forEach(function (e) { allIds[e.id] = 1; });
  document.querySelectorAll('a[name]').forEach(function (e) { allIds[e.getAttribute('name')] = 1; });
  function scanText(n, id, s, kind, blockText) {
    var m, re;
    function add(rule, i, len) { res.text.push({n: n, id: id, rule: rule, kind: kind, ctx: ctx(s, i, len)}); }
    if ((m = /ß/.exec(s))) add('Zeichen ß', m.index, 1);
    re = /ungepr(ü|ue)ft|nicht belegt|nicht gepr(ü|ue)ft|\bTODO\b|\bTBD\b|\bFIXME\b|\bXXX\b|\?\?\?|Platzhalter|fehlt noch\.|lorem ipsum|Hinweis (für|an) die Lehrperson|Offen für David/gi;
    while ((m = re.exec(s))) add('Markierwort «' + m[0] + '»', m.index, m[0].length);
    re = /[\[\(<«]\s*(ergänzen|zu ergänzen|ergänzt werden)\b/gi;   // bracketed marker
    while ((m = re.exec(s))) add('«ergänzen» als Markierung', m.index, m[0].length);
    // bare marker: the whole block consists only of the word (not «<b>Ergänzen</b> Sie ...»)
    if (blockText !== undefined && /^\s*(ergänzen|zu ergänzen)\s*[.:!]*\s*$/i.test(blockText)) add('«ergänzen» als Markierung', 0, s.length);
    re = /\s[–—]\s/g;
    while ((m = re.exec(s))) {
      var pre = s.slice(0, m.index), post = s.slice(m.index + 3);
      if (/[0-9]$/.test(pre) && /^[0-9]/.test(post)) continue;      // number or time range: 9 – 12
      add('Gedankenstrich im Text', m.index, 3);
    }
    re = /["„“”]/g;
    while ((m = re.exec(s))) add('Anführungszeichen ' + m[0] + ' statt «»', m.index, 1);
  }
  document.querySelectorAll('section.page').forEach(function (p, idx) {
    var n = idx + 1, id = p.id, pr = p.getBoundingClientRect();
    var f = p.querySelector('.faden2'), ft = f ? f.getBoundingClientRect().top : pr.bottom;
    // --- 1. overflow: lowest bottom edge of any content element (images included) ---
    var mx = -1e9, who = '';
    p.querySelectorAll('*').forEach(function (e) {
      if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return;
      for (var c = e; c && c !== p; c = c.parentElement) {
        if (SKIP_CLS.some(function (k) { return c.classList.contains(k); })) return;
      }
      if (getComputedStyle(e).display === 'none') return;
      var r = e.getBoundingClientRect();
      if (!r.width && !r.height) return;
      if (r.bottom > mx) { mx = r.bottom; who = cname(e); }
    });
    var overFoot = (mx - ft) * PX, overBox = (mx - pr.bottom) * PX;
    res.pages.push({n: n, id: id, slack: -overFoot, hasFooter: !!f});
    if (overFoot > TOL) res.over.push({n: n, id: id, foot: +overFoot.toFixed(1), box: +overBox.toFixed(1), who: who});
    // --- 1b. hidden overflow inside clipping containers (not text fields) ---
    p.querySelectorAll('*').forEach(function (e) {
      var tn = e.tagName.toLowerCase();
      if (tn === 'textarea' || tn === 'input' || e.closest('svg')) return;
      var cs = getComputedStyle(e);
      if (cs.display === 'none') return;
      if ((cs.overflowY === 'hidden' || cs.overflowY === 'clip') && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0)
        res.hidden.push({n: n, id: id, mm: +((e.scrollHeight - e.clientHeight) * PX).toFixed(1), who: cname(e)});
    });
    // --- 2. text rules + 3. font size (visible text nodes only) ---
    var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), t, seenFont = {};
    while ((t = w.nextNode())) {
      var par = t.parentElement; if (!par) continue;
      var ptn = par.tagName.toLowerCase();
      if (ptn === 'script' || ptn === 'style' || ptn === 'noscript' || ptn === 'title') continue;
      var s = t.nodeValue; if (!s.trim()) continue;
      if (!visible(par)) continue;
      scanText(n, id, s, 'text', (par.closest('p,li,td,th,div,h1,h2,h3,h4,span') || par).textContent);
      var pt = parseFloat(getComputedStyle(par).fontSize) * 0.75;
      // built this way by David in the reference dossier: footer navigation and the short codes in the table of contents
      if (pt < MINPT - 0.01 && !par.closest('.faden2') && !(par.matches('em.kp') && par.closest('.toc, .tocleg'))) {
        var key = cname(par) + '|' + pt.toFixed(1);
        if (seenFont[key]) { seenFont[key].count++; continue; }
        seenFont[key] = {n: n, id: id, pt: +pt.toFixed(1), who: cname(par), sample: s.trim().slice(0, 40), count: 1};
        res.font.push(seenFont[key]);
      }
    }
    p.querySelectorAll('[alt],[aria-label]').forEach(function (e) {
      ['alt', 'aria-label'].forEach(function (a) { var v = e.getAttribute(a); if (v) scanText(n, id, v, a); });
    });
    // --- 4. form fields without a label ---
    p.querySelectorAll('textarea,input,select').forEach(function (e) {
      var ty = (e.getAttribute('type') || '').toLowerCase();
      if (['hidden', 'submit', 'button', 'reset', 'image'].indexOf(ty) >= 0) return;
      var ok = (e.getAttribute('aria-label') || '').trim() !== '';
      var lb = e.getAttribute('aria-labelledby');
      if (!ok && lb) ok = lb.split(/\s+/).some(function (i) { var x = document.getElementById(i); return x && x.textContent.trim(); });
      if (!ok && e.id) ok = Array.prototype.some.call(document.querySelectorAll('label[for]'), function (l) { return l.getAttribute('for') === e.id && l.textContent.trim(); });
      if (!ok) { var l = e.closest('label'); ok = !!(l && l.textContent.trim()); }
      if (!ok) res.fields.push({n: n, id: id, tag: e.tagName.toLowerCase() + (ty ? '[' + ty + ']' : ''), cls: String(e.className || ''), fid: e.id || ''});
    });
    // --- 5. internal links ---
    p.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var h = a.getAttribute('href').slice(1); if (!h) return;
      var d = h; try { d = decodeURIComponent(h); } catch (x) {}
      if (!allIds[h] && !allIds[d]) res.links.push({n: n, id: id, href: '#' + h, text: a.textContent.trim().slice(0, 30)});
    });
  });
  var out = document.createElement('pre'); out.id = '__pruefen';
  out.textContent = JSON.stringify(res); document.body.appendChild(out);
}, 600); });
</script>
""".replace('@TOL@', repr(TOL_MM)).replace('@MINPT@', repr(MIN_PT))


def fail(msg):
    print('FEHLER (technisch): ' + msg)
    sys.exit(2)


def run_chrome(args, timeout=180):
    try:
        return subprocess.run([CHROME, '--headless=new', '--disable-gpu'] + args,
                              capture_output=True, text=True, timeout=timeout)
    except Exception as e:
        fail('Chrome liess sich nicht ausführen: %s' % e)


def measure(path):
    try:
        src = open(path, encoding='utf-8').read()
    except Exception as e:
        fail('Datei nicht lesbar: %s' % e)
    # temp copy lives elsewhere, so relative resources are resolved through <base>
    base = '<base href="file://%s/">' % os.path.dirname(os.path.abspath(path)).replace('"', '%22')
    if re.search(r'<head[^>]*>', src, re.I) and not re.search(r'<base\s', src, re.I):
        src = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + base, src, count=1, flags=re.I)
    i = src.lower().rfind('</body>')
    src = src[:i] + MEASURE_JS + src[i:] if i >= 0 else src + MEASURE_JS
    tmp = tempfile.mkdtemp(prefix='pruefen-')
    tf = os.path.join(tmp, 'm.html')
    open(tf, 'w', encoding='utf-8').write(src)
    r = run_chrome(['--window-size=1400,2000', '--virtual-time-budget=10000', '--dump-dom', 'file://' + tf])
    if r.returncode != 0:
        fail('Chrome endete mit Code %d: %s' % (r.returncode, r.stderr[-300:]))
    m = re.search(r'<pre id="__pruefen">(.*?)</pre>', r.stdout, re.S)
    if not m:
        fail('Messergebnis fehlt in der Chrome-Ausgabe (Seite nicht geladen oder Skriptfehler).')
    try:
        res = json.loads(htmllib.unescape(m.group(1)))
    except Exception as e:
        fail('Messergebnis nicht lesbar: %s' % e)
    if not res['pages']:
        fail('Keine <section class="page"> gefunden: ist das ein Lernpfad-Dossier?')
    return res


def zeit(argv):
    if len(argv) != 4 or argv[2] not in list('abcdef') or argv[3] not in ('beginn', 'ende'):
        print('Aufruf: python3 pruefen.py zeit <messung.md> <Lauf> <Abschnitt a-f> beginn|ende')
        sys.exit(2)
    md, lauf, abschnitt, art = argv
    ts = datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    try:
        new = not os.path.exists(md)
        with open(md, 'a', encoding='utf-8') as f:
            if new:
                f.write('# Zeitmessung\n\n')
            f.write('- %s | Lauf %s | Abschnitt %s | %s\n' % (ts, lauf, abschnitt, art))
    except Exception as e:
        fail('Zeitdatei nicht beschreibbar: %s' % e)
    print('Eingetragen: %s | Lauf %s | Abschnitt %s | %s' % (ts, lauf, abschnitt, art))
    sys.exit(0)


def render_png(path, wanted, outdir, npages):
    tmp = tempfile.mkdtemp(prefix='pruefen-pdf-')
    pdf = os.path.join(tmp, 'v.pdf')
    r = run_chrome(['--virtual-time-budget=10000', '--no-pdf-header-footer', '--print-to-pdf=' + pdf,
                    'file://' + os.path.abspath(path)], timeout=300)
    if not os.path.exists(pdf):
        print('PNG nicht erreicht: Chrome erzeugte kein PDF (%s)' % r.stderr[-200:])
        return
    info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    m = re.search(r'Pages:\s+(\d+)', info)
    if not m or int(m.group(1)) != npages:
        print('PNG nicht erreicht: PDF hat %s Seiten, das Dossier %d Abschnitte (Zuordnung unsicher).'
              % (m.group(1) if m else '?', npages))
        return
    os.makedirs(outdir, exist_ok=True)
    for n, pid in wanted:
        subprocess.run(['pdftoppm', '-f', str(n), '-l', str(n), '-r', '80', '-png', '-singlefile', pdf,
                        os.path.join(outdir, 'p%03d-%s' % (n, pid))], capture_output=True)
    print('PNG in %s: %d Seiten' % (outdir, len(wanted)))

# ---------------------------------------------------------------------------
# Source checks against the Word Arbeitsdossier (no Chrome needed).
# ---------------------------------------------------------------------------
_HEADS = [(r'^Teil\s+(\d+)\s*\|', 'teil'), (r'^Teil\s+(\d+):\s*Lerncheck', 'l'), (r'^Einstieg\b', 'e'),
          (r'^(\d+)\.\s*Arbeitsauftrag', 'a'), (r'^Ergebnissicherung\b', 's')]


def _docx_xml(path):
    import zipfile
    try:
        z = zipfile.ZipFile(path)
    except Exception as e:
        fail('Word-Datei nicht lesbar: %s' % e)
    if 'word/document.xml' not in z.namelist():
        fail('Keine Word-Datei (.docx): %s' % path)
    return z


def docx_felder(path):
    """Empty table cells of the Arbeitsdossier per building block, e.g. {'t1a1': 3, 't1s': 4}."""
    x = _docx_xml(path).read('word/document.xml').decode('utf-8')
    events = []
    for m in re.finditer(r'(?s)<w:p[ >].*?</w:p>', x):
        if 'PAGEREF' in m.group(0) or 'w:fldChar' in m.group(0):
            continue                                    # table of contents
        tx = htmllib.unescape(re.sub(r'<[^>]+>', '', m.group(0))).strip()
        for rx, kind in _HEADS:
            h = re.match(rx, tx)
            if h:
                events.append((m.start(), kind, int(h.group(1)) if h.groups() else 0))
                break
    for m in re.finditer(r'(?s)<w:tc>(?:(?!<w:tc>).)*?</w:tc>', x):   # innermost cells
        c = m.group(0)
        if not re.sub(r'<[^>]+>', '', c).strip() and '<w:drawing' not in c and '<w:pict' not in c:
            events.append((m.start(), 'zelle', 0))
    out, teil, key = {}, 0, 'sonst'
    for _, kind, n in sorted(events):
        if kind == 'teil':
            teil, key = n, 'sonst'
        elif kind == 'l':
            teil, key = n, 't%dl' % n
        elif kind in ('e', 's'):
            key = 't%d%s' % (teil, kind) if teil else 'sonst'
        elif kind == 'a':
            key = 't%da%d' % (teil, n) if teil else 'sonst'
        else:
            out[key] = out.get(key, 0) + 1
    return out


def html_felder(path):
    """Text fields (textarea) of the dossier per building block; follow-up pages count to their parent."""
    t = open(path, encoding='utf-8').read()
    out = {}
    for sec in re.split(r'(?=<section class="page)', t)[1:]:
        m = re.search(r'id="([^"]+)"', sec)
        n = len(re.findall(r'<textarea\b', sec))
        if not m or not n:
            continue
        k = re.match(r'^(t\d+(?:e|s|l|a\d+))[b-z]?$', m.group(1))
        key = k.group(1) if k else 'sonst (%s)' % m.group(1)
        out[key] = out.get(key, 0) + n
    return out


def felder(argv):
    if len(argv) != 2 or not all(os.path.isfile(a) for a in argv):
        print('Aufruf: python3 pruefen.py felder <dossier.html> <Arbeitsdossier.docx>')
        sys.exit(2)
    h, d = html_felder(argv[0]), docx_felder(argv[1])
    dsonst = d.pop('sonst', 0)
    hsonst = sum(v for k, v in h.items() if k.startswith('sonst'))
    print('Textfelder je Baustein: Dossier / Arbeitsdossier (leere Tabellenzellen)')
    bad = 0
    for k in sorted(set(h) | set(d)):
        if k.startswith('sonst'):
            continue
        a, b = h.get(k, 0), d.get(k, 0)
        if a != b:
            bad += 1
        print('  %-8s %3d / %3d  %s' % (k, a, b, '' if a == b else 'ABWEICHUNG'))
    for k in sorted(k for k in h if k.startswith('sonst')):
        print('  %-14s %3d  (Seite ausserhalb von Einstieg, Auftrag, Ergebnissicherung, Lerncheck)' % (k, h[k]))
    if hsonst != dsonst:
        bad += 1
        print('  sonst    %3d / %3d  ABWEICHUNG' % (hsonst, dsonst))
    print('Ergebnis: %d Abweichungen' % bad)
    sys.exit(1 if bad else 0)


def slp(argv):
    """Copy the picture(s) under the heading «Schullehrplan» out of the Arbeitsdossier."""
    if len(argv) != 2 or not os.path.isfile(argv[0]) or not os.path.isdir(argv[1]):
        print('Aufruf: python3 pruefen.py slp <Arbeitsdossier.docx> <Zielordner>')
        sys.exit(2)
    z = _docx_xml(argv[0])
    x = z.read('word/document.xml').decode('utf-8')
    rels = z.read('word/_rels/document.xml.rels').decode('utf-8')
    on, ids = False, []
    for m in re.finditer(r'(?s)<w:p[ >].*?</w:p>', x):
        p = m.group(0)
        if 'PAGEREF' in p or 'w:fldChar' in p:
            continue
        tx = htmllib.unescape(re.sub(r'<[^>]+>', '', p)).strip()
        if not on:
            on = tx == 'Schullehrplan'
            continue
        if tx:
            break                                       # next text ends the section
        ids += re.findall(r'r:embed="([^"]+)"', p)
    if not ids:
        print('Kein Bild unter der Überschrift «Schullehrplan» gefunden.')
        sys.exit(1)
    for i, rid in enumerate(ids, 1):
        t = re.search(r'<Relationship\b[^>]*\bId="%s"[^>]*>' % re.escape(rid), rels)
        target = re.search(r'Target="([^"]+)"', t.group(0)).group(1) if t else None
        if not target:
            fail('Bildverweis %s nicht gefunden' % rid)
        name = 'slp%d%s' % (i, os.path.splitext(target)[1].lower())
        with open(os.path.join(argv[1], name), 'wb') as f:
            f.write(z.read('word/' + target.lstrip('/')))
        print('Kopiert: %s -> %s' % (target, os.path.join(argv[1], name)))
    sys.exit(0)


def main():
    argv = sys.argv[1:]
    if argv and argv[0] == 'zeit':
        zeit(argv[1:])
    if argv and argv[0] == 'felder':
        felder(argv[1:])
    if argv and argv[0] == 'slp':
        slp(argv[1:])
    png = None
    if '--png' in argv:
        i = argv.index('--png')
        if i + 1 >= len(argv):
            fail('--png braucht einen Ordner')
        png = argv[i + 1]
        del argv[i:i + 2]
    if len(argv) != 1 or not os.path.isfile(argv[0]):
        print('Aufruf: python3 pruefen.py <dossier.html> [--png <ordner>]')
        print('        python3 pruefen.py zeit <messung.md> <Lauf> <Abschnitt a-f> beginn|ende')
        sys.exit(2)
    if not os.path.exists(CHROME):
        fail('Chrome nicht gefunden: ' + CHROME)
    path = argv[0]
    res = measure(path)
    pages = res['pages']
    N = len(pages)
    findings = 0
    flagged = {}

    print('Geprüft: %s (%d Seiten)' % (path, N))

    def block(title, items, fmt, key=None):
        nonlocal findings
        print('\n' + title)
        for it in items:
            print('  ' + fmt(it))
            flagged[it['n']] = it['id']
        print('  Befunde: %d' % len(items))
        findings += len(items)

    block('1. Überlauf (Inhalt unterhalb der Fusszeile; «Seitenrand» = über den A4-Rand hinaus, dort abgeschnitten)',
          res['over'], lambda o: 'S. %d (%s): %.1f mm über der Fusszeile, %.1f mm über dem Seitenrand; unterstes Element: %s'
          % (o['n'], o['id'], o['foot'], o['box'], o['who']))
    block('1b. Abgeschnittener Inhalt in Containern mit overflow:hidden', res['hidden'],
          lambda h: 'S. %d (%s): %.1f mm abgeschnitten in %s' % (h['n'], h['id'], h['mm'], h['who']))
    block('2. Verbotene Markierungen und Zeichen im sichtbaren Text', res['text'],
          lambda t: 'S. %d (%s): %s [%s]: …%s…' % (t['n'], t['id'], t['rule'], t['kind'], t['ctx']))
    block('3. Schrift unter %g pt' % MIN_PT, res['font'],
          lambda f: 'S. %d (%s): %.1f pt in %s (%d Textstellen), z. B. «%s»' % (f['n'], f['id'], f['pt'], f['who'], f['count'], f['sample']))
    block('4. Formularfelder ohne Beschriftung', res['fields'],
          lambda f: 'S. %d (%s): %s class="%s" id="%s" ohne aria-label/label' % (f['n'], f['id'], f['tag'], f['cls'], f['fid']))
    block('5. Interne Links ohne Ziel', res['links'],
          lambda l: 'S. %d (%s): %s existiert nicht (Linktext «%s»)' % (l['n'], l['id'], l['href'], l['text']))

    fullest = sorted([p for p in pages if p['hasFooter']], key=lambda p: p['slack'])[:FULLEST]
    print('\n6. Zur Sichtkontrolle')
    wanted = dict(flagged)
    for p in fullest:
        wanted.setdefault(p['n'], p['id'])
    print('  Seiten mit Befund: ' + (', '.join('S. %d (%s)' % (n, flagged[n]) for n in sorted(flagged)) or 'keine'))
    print('  Volleste Seiten (Abstand Inhalt-Fusszeile): ' + ', '.join('S. %d (%s, %.1f mm)' % (p['n'], p['id'], p['slack']) for p in fullest))
    if png:
        render_png(path, sorted(wanted.items()), png, N)

    print('\nErgebnis: %d Befunde' % findings)
    sys.exit(1 if findings else 0)


if __name__ == '__main__':
    main()
