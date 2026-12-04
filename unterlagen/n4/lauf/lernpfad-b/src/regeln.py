"""David's task-page rules, checked on the built HTML (no browser needed).
Usage: python3 regeln.py <dossier.html>   exit 0 = no findings, 1 = findings.
Approved text passages that may use «du»: list ERLAUBT in daten.py next to the HTML file (only after David's decision)."""
import html, os, re, runpy, sys

SOZIAL = {'Einzel', 'Tandem', 'Gruppe', 'Plenum'}
# E7: one box for comparing with the solution does not count and may be a third one
SOLUTION = 'mit der Lösung abgeglichen'

# «du» and «euch/euer»; «ihr» is left out because it also means «her/their». «Du-Botschaft» is a technical term.
DU = re.compile(r'\b(du|dich|dir|dein(e|em|en|er|es)?|euch|euer|eure(m|n|r|s)?)\b(?!-)', re.I)
QUOTES = r'«[^«»]*»|‹[^‹›]*›|„[^„“"]*[“"]|“[^“”]*”|"[^"]*"'

def text(s):
    s = re.sub(r'<(style|script|svg)\b.*?</\1>', ' ', s, flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def pages(doc):
    return re.findall(r'<section class="page[^"]*" id="([^"]+)"[^>]*>(.*?)</section>', doc, re.S)

def lernendentext(s):
    s = re.sub(r'<!--.*?-->|<(style|script|svg)\b.*?</\1>', ' ', s, flags=re.S)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    return re.sub(r'\s+', ' ', re.sub(QUOTES, ' ', s))      # quoted speech in cases may use «du»

def check_zusatz(doc, erlaubt=()):
    """du form and HTML comments. erlaubt: exact text passages David has approved for this dossier."""
    txt = lernendentext(doc)
    for e in erlaubt: txt = txt.replace(e, ' ')
    out = [f'du-Form: «…{txt[max(0, m.start() - 20):m.end() + 20].strip()}…»' for m in DU.finditer(txt)]
    code = re.sub(r'<(style|script)\b.*?</\1>', ' ', doc, flags=re.S)
    out += ['HTML-Kommentar in der Dossierdatei: ' + ' '.join(c.split())[:60] for c in re.findall(r'<!--(.*?)-->', code, re.S)]
    return out

def check(doc, erlaubt=()):
    out = []
    for pid, body in pages(doc):
        t = text(body)
        if '·' in t: out.append((pid, 'Mittelpunkt'))
        if 'ß' in t: out.append((pid, 'Zeichen ß'))
        if re.search(r'\b[Dd]ie Lehrperson\b', t): out.append((pid, 'David in dritter Person'))
        for m in re.findall(r'<div class="mtz">.*?<span>(.*?)</span>', body, re.S):
            z = re.fullmatch(r'(\d+) Min\.', text(m))
            if not z or int(z.group(1)) % 5: out.append((pid, f'Zeit «{text(m)}»'))
        for m in re.findall(r'<div class="mts">.*?</span><span>(.*?)</span></div>', body, re.S):
            bad = [w for w in text(m).split(', ') if w not in SOZIAL]
            if bad: out.append((pid, f'Sozialform «{text(m)}»'))
        for ol in re.findall(r'<ol class="steps">(.*?)</ol>', body, re.S):
            for i, li in enumerate(re.findall(r'<li>(.*?)</li>', ol, re.S), 1):
                if '<b>' not in li: out.append((pid, f'Schritt {i} ohne fetten Operator'))
        for fw in re.findall(r'<div class="fw">(.*?)<div class="offen">', body, re.S):
            n = fw.count('class="cbl"')
            free = 1 if any(SOLUTION in text(x) for x in re.findall(r'<label class="cbl">(.*?)</label>', fw, re.S)) else 0
            if n < 1 or n - free > 2: out.append((pid, f'«Fertig, wenn» hat {n} Haken'))
        out += [(pid, msg) for msg in check_zusatz(body, erlaubt)]
    # comments outside the pages
    rest = re.sub(r'<section class="page[^"]*" id="[^"]+"[^>]*>.*?</section>', ' ', doc, flags=re.S)
    rest = re.sub(r'<(style|script)\b.*?</\1>', ' ', rest, flags=re.S)
    out += [('Dokument', 'HTML-Kommentar in der Dossierdatei: ' + ' '.join(c.split())[:60]) for c in re.findall(r'<!--(.*?)-->', rest, re.S)]
    return out

if __name__ == '__main__':
    path = os.path.abspath(sys.argv[1])
    daten = os.path.join(os.path.dirname(path), 'daten.py')
    erlaubt = runpy.run_path(daten).get('ERLAUBT', ()) if os.path.exists(daten) else ()
    doc = open(path, encoding='utf-8').read()
    found = check(doc, erlaubt)
    for pid, msg in found: print(f'{pid}: {msg}')
    print(f'{len(pages(doc))} Seiten, {len(found)} Befunde')
    sys.exit(1 if found else 0)
