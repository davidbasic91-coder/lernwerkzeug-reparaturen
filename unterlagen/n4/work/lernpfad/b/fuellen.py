"""Verteilt leeren Platz auf Auftrags-, Einstiegs-, Sicherungs- und Lerncheckseiten auf die Schreibfelder (David, 23.11.2026).
Ablauf: python3 fuellen.py  (baut ohne Füllregeln, misst im Browser, schreibt bau/dossier-zz9-fuellen.css, baut neu)."""
import os, re, json, runpy, subprocess, html as H
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lw_gebaut  # Sicherung bearbeiteter Fassungen (Lernwerkzeug)
D = os.path.dirname(os.path.abspath(__file__))
AUSGABE = runpy.run_path(os.path.join(D, 'daten.py'))['AUSGABE']
CSS = os.path.join(D, 'bau', 'dossier-zz9-fuellen.css')
OUT = os.path.join(D, AUSGABE + '.html')
lw_gebaut.sichere_alle([OUT, OUT[:-5] + "-studio.html", OUT[:-5] + "-loesungen.html"])  # Sicherung bearbeiteter Fassungen sichtbar machen (check.py läuft mit capture_output)
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
RAND = 26      # px Luft über der Fussleiste
CAP = 520      # px höchstens pro Reihe dazu
open(CSS, 'w').write('')
subprocess.run(['python3', 'check.py'], cwd=D, capture_output=True)
js = r"""<script>window.addEventListener('load',()=>{setTimeout(()=>{const R={};
document.querySelectorAll('.page').forEach(p=>{
const f=p.querySelector('.faden2');if(!f)return;const fb=f.getBoundingClientRect().top;let max=0;
p.querySelectorAll(':scope > *:not(.faden2):not(.thumbs):not(img)').forEach(e=>{max=Math.max(max,e.getBoundingClientRect().bottom)});
const ta=[...p.querySelectorAll('textarea[data-k]')].map(t=>{const own=t.parentElement.classList.contains('kfrage');const r=(own?t:t.parentElement).getBoundingClientRect();return [t.dataset.k,Math.round(r.top),Math.round(r.height),own?1:0]});
const hs=[...p.querySelectorAll(':scope > h3, :scope > .thfoot')].map(e=>[e.classList.contains('thfoot')?'thfoot':'h3',Math.round(parseFloat(getComputedStyle(e).marginTop))]);
const ww=p.querySelector('.wwimg');R[p.id]={free:Math.round(fb-max),ta:ta,hs:hs,ww:ww?Math.round(ww.getBoundingClientRect().height):0};});
document.body.setAttribute('data-m',JSON.stringify(R));},400)});</script></body>"""
h = open(OUT, encoding='utf-8').read().replace('</body>', js, 1)
tmp = OUT[:-5] + '-mess.html'
open(tmp, 'w', encoding='utf-8').write(h)
dom = subprocess.run([CH, '--headless=new', '--disable-gpu', '--window-size=1400,2000', '--virtual-time-budget=15000', '--dump-dom', 'file://' + tmp], capture_output=True, text=True).stdout
os.remove(tmp)
R = json.loads(H.unescape(re.search(r'data-m="([^"]*)"', dom).group(1)))
rules = []
for pid, v in R.items():
    free = v['free'] - RAND
    if free < 20: continue
    if re.fullmatch(r't\dw\d', pid) and v['ww']:  # Wegweiser: Bild füllt den Rest
        rules.append(f'#{pid} .wwimg{{height:{v["ww"] + min(free, 260)}px!important}}'); print(f'{pid}: Bild +{min(free, 260)}px'); continue
    if re.fullmatch(r'(w\d+|k1)[b-z]?', pid) and v['hs']:  # Wissen: Abstände zwischen Abschnitten verteilen
        hs = v['hs']; ex = min(45, free // (len(hs) + 1))
        h3m = [m for t, m in hs if t == 'h3']
        if h3m: rules.append(f'#{pid} > h3{{margin-top:{max(h3m) + ex}px!important}}')
        if any(t == 'thfoot' for t, _ in hs): rules.append(f'#{pid} > .thfoot{{margin-top:{[m for t, m in hs if t == "thfoot"][0] + ex}px!important}}')
        print(f'{pid}: Abschnitte +{ex}px x {len(hs)}'); continue
    if not re.fullmatch(r't\d[aesl]\d?[b-z]?', pid): continue
    if free < 20 or not v['ta']: continue
    rows = sorted({t for _, t, _, _ in v['ta']})
    # Reihen zusammenfassen, die nahe beieinander beginnen (Zellen derselben Tabellenzeile)
    grp, last = [], None
    for t in rows:
        if last is None or t - last > 6: grp.append([t])
        else: grp[-1].append(t)
        last = t
    extra = min(CAP, free // len(grp))
    if extra < 8: continue
    for k, t, hgt, own in v['ta']:
        sel = f'#{pid} textarea[data-k="{k}"]' if own else f'#{pid} :has(> textarea[data-k="{k}"])'
        rules.append(f'{sel}{{height:{hgt + extra}px!important}}')
    print(f'{pid}: +{extra}px x {len(grp)} Reihen (frei {v["free"]})')
open(CSS, 'w').write('/* automatisch von fuellen.py */\n' + '\n'.join(rules) + '\n')
r = subprocess.run(['python3', 'check.py'], cwd=D, capture_output=True, text=True)
if r.returncode:  # e.g. the Studio variant failed: show why and pass the exit code on
    print((r.stdout + r.stderr).strip()[-3000:]); raise SystemExit(r.returncode)
print(r.stdout.strip().splitlines()[-1])
