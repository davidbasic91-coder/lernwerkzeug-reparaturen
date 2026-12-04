# Prüfhilfe: baut die HTML, meldet übervolle Seiten, rendert optional PNGs.
# Aufruf: python3 check.py                 -> bauen + Überlauf melden
#         python3 check.py png 5 7-9       -> zusätzlich PNGs dieser Seitennummern nach _png<TAG>/
#         python3 check.py png t3a1 w6     -> PNGs dieser Seiten-IDs (mit Folgeseiten: w6 -> w6, w6b …)
#         TAG=A python3 check.py ...       -> eigene Ausgabedatei und eigener PNG-Ordner (für parallele Arbeit)
# Every successful build also writes the Studio variant <name>-studio.html (see studio_fassung.py).
import os, re, runpy, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
sys.path.insert(0, H)
from studio_fassung import write_variant
import lw_gebaut  # Sicherung bearbeiteter Fassungen (Lernwerkzeug) vor dem Überschreiben
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TAG = os.environ.get('TAG', '')
AUSGABE = runpy.run_path(os.path.join(H, 'daten.py'))['AUSGABE']
OUT = os.path.join(H, f'{AUSGABE}{TAG}.html')
STUDIO = OUT[:-5] + '-studio.html'
lw_gebaut.sichere_alle([OUT, STUDIO, OUT[:-5] + "-loesungen.html"])  # bearbeitete Fassung (Lernwerkzeug) vor dem Bau als *.lernwerkzeug-<zeit>.html sichern
lw_gebaut.entfernen(STUDIO)  # never leave a variant of an older build behind (bearbeitete: erst gesichert)
r = subprocess.run([sys.executable, os.path.join(H, 'build_lernpfad.py'), os.path.join(H, 'bau'), OUT], capture_output=True, text=True)
print(r.stdout.strip(), r.stderr.strip()[-3000:])
if r.returncode: sys.exit(1)
try:
    write_variant(OUT, STUDIO)
except Exception as e:
    print(f'FEHLER: Studio-Fassung nicht erzeugt: {type(e).__name__}: {e}')
    sys.exit(1)
print('Studio-Fassung:', os.path.basename(STUDIO))
dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--window-size=1400,2000', '--virtual-time-budget=10000', '--dump-dom', 'file://' + OUT], capture_output=True, text=True).stdout
secs = re.findall(r'<section class="page[^"]*" id="([^"]+)"([^>]*)>', dom)
bad = [(i + 1, pid, re.search(r'data-overflow="([^"]+)"', a).group(1)) for i, (pid, a) in enumerate(secs) if 'data-overflow' in a]
print(f'{len(secs)} Seiten, übervoll: {len(bad)}')
for b in bad: print('  S.%d %s  ragt %s px in den Fuss' % b)
if len(sys.argv) > 1 and sys.argv[1] == 'png':
    ids = [pid for pid, _ in secs]
    want = set()
    for a in sys.argv[2:]:
        if re.fullmatch(r'\d+-\d+', a): x, y = map(int, a.split('-')); want |= set(range(x, y + 1))
        elif a.isdigit(): want.add(int(a))
        else: want |= {i + 1 for i, p in enumerate(ids) if p == a or re.fullmatch(re.escape(a) + r'[b-z]', p)}
    pdf = os.path.join(tempfile.mkdtemp(), 'v.pdf')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=10000', '--no-pdf-header-footer', '--print-to-pdf=' + pdf, 'file://' + OUT], capture_output=True)
    od = os.path.join(H, '_png' + TAG); os.makedirs(od, exist_ok=True)
    for n in sorted(want or range(1, len(ids) + 1)):
        pid = ids[n - 1] if n <= len(ids) else 'x'
        subprocess.run(['pdftoppm', '-f', str(n), '-l', str(n), '-r', '80', '-png', '-singlefile', pdf, os.path.join(od, f'p{n:03d}-{pid}')])
    print('PNGs in', od)
