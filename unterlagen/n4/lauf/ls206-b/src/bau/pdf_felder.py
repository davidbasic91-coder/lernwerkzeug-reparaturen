# Macht aus der HTML-Datei das PDF mit ausfüllbaren Feldern.
# Aufruf: python3 bau/pdf_felder.py <dossier.html> <ziel.pdf>
# 1. Chrome liest die Lage aller Textfelder und Kästchen aus der HTML-Datei.
# 2. Chrome druckt die HTML-Datei als PDF (A4, ohne Kopf- und Fusszeile).
# 3. PyMuPDF setzt an die gleichen Stellen echte PDF-Formularfelder.
#    Textfelder: mehrzeilig, Schriftgrösse «automatisch» (verkleinert sich bei langem Text).
import os, re, subprocess, sys, tempfile
import fitz

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
html_in, pdf_out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
tmp = tempfile.mkdtemp()

# 1. Lage der Felder auslesen (in CSS-Pixeln relativ zur jeweiligen A4-Seite)
probe = '''<script>window.addEventListener('load',()=>{setTimeout(()=>{const out=[];
document.querySelectorAll('.page').forEach((p,n)=>{const r0=p.getBoundingClientRect();
p.querySelectorAll('textarea.tf,input.cb').forEach(e=>{const r=e.getBoundingClientRect();
out.push([n,e.tagName=='TEXTAREA'?'t':(e.type=='radio'?'r':'c'),r.left-r0.left,r.top-r0.top,r.width,r.height].map(v=>typeof v=='number'?v.toFixed(1):v).concat([e.name||'',(e.getAttribute('aria-label')||'').replace(/[;|]/g,' ')]).join('|'))})});
const pre=document.createElement('pre');pre.id='POS';pre.textContent=out.join(';');document.body.appendChild(pre);},500)});</script></body>'''
probe_html = os.path.join(os.path.dirname(html_in), '_lage_temp.html')
open(probe_html, 'w').write(open(html_in).read().replace('</body>', probe))
try:
    dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--window-size=1400,2000', '--virtual-time-budget=10000',
                          '--dump-dom', 'file://' + probe_html], capture_output=True, text=True).stdout
finally:
    os.remove(probe_html)
rows = re.search(r'<pre id="POS">(.*?)</pre>', dom, re.S).group(1).split(';')

# 2. PDF drucken
raw_pdf = os.path.join(tmp, 'druck.pdf')
subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=10000', '--no-pdf-header-footer',
                '--print-to-pdf=' + raw_pdf, 'file://' + html_in], capture_output=True)

# 3. Formularfelder einsetzen (1 CSS-Pixel = 0,75 pt)
d = fitz.open(raw_pdf)
for k, row in enumerate(rows, 1):
    n, typ, x, y, w, h, grp, lab = row.split('|'); n = int(float(n))
    x, y, w, h = [float(v) * 0.75 for v in (x, y, w, h)]
    wd = fitz.Widget()
    if typ == 't':
        wd.field_type = fitz.PDF_WIDGET_TYPE_TEXT
        wd.field_name = f'feld_{n + 1}_{k}'
        wd.field_flags = fitz.PDF_TX_FIELD_IS_MULTILINE
        wd.text_font, wd.text_fontsize, wd.text_color = 'Helv', 0, (0.18, 0.14, 0.12)
        wd.rect = fitz.Rect(x + 3, y + 2, x + w - 3, y + h - 2)
    elif typ == 'r':
        wd.field_type = fitz.PDF_WIDGET_TYPE_RADIOBUTTON
        wd.field_name = 'wahl_' + grp
        wd.rect = fitz.Rect(x, y, x + w, y + h)
        wd.field_value, wd.text_color = False, (0.64, 0.31, 0.17)
    else:
        wd.field_type = fitz.PDF_WIDGET_TYPE_CHECKBOX
        wd.field_name = f'kreuz_{n + 1}_{k}'
        wd.rect = fitz.Rect(x, y, x + w, y + h)
        wd.field_value, wd.text_color = False, (0.64, 0.31, 0.17)
    if lab: wd.field_label = lab
    wd.border_width, wd.fill_color, wd.border_color = 0, None, None
    d[n].add_widget(wd)

# 4. Optionsfelder gleichen Namens zu echten Gruppen zusammenfassen (nur eine Antwort waehlbar)
import collections
groups = collections.OrderedDict()
for p in d:
    for w in p.widgets():
        if w.field_type == fitz.PDF_WIDGET_TYPE_RADIOBUTTON:
            groups.setdefault(w.field_name, []).append(w.xref)
cat = d.pdf_catalog()
fields = d.xref_get_key(cat, 'AcroForm/Fields')[1]
for name, kids in groups.items():
    par = d.get_new_xref()
    d.update_object(par, '<< /FT /Btn /Ff 49152 /T (%s) /V /Off /Kids [ %s ] >>' % (name, ' '.join(f'{k} 0 R' for k in kids)))
    for i, k in enumerate(kids, 1):
        for key in ('T', 'FT', 'Ff', 'V'):
            d.xref_set_key(k, key, 'null')
        d.xref_set_key(k, 'Parent', f'{par} 0 R')
        for ap in ('N', 'D'):
            on, off = d.xref_get_key(k, f'AP/{ap}/Yes'), d.xref_get_key(k, f'AP/{ap}/Off')
            if on[0] == 'xref':
                d.xref_set_key(k, f'AP/{ap}', '<< /Off %s /W%d %s >>' % (off[1], i, on[1]) if off[0] == 'xref' else '<< /W%d %s >>' % (i, on[1]))
        d.xref_set_key(k, 'AS', '/Off')
        fields = fields.replace(f' {k} 0 R', '').replace(f'[{k} 0 R', '[')
    fields = fields.rstrip(']').rstrip() + f' {par} 0 R ]'
d.xref_set_key(cat, 'AcroForm/Fields', fields)
d.save(pdf_out, garbage=3, deflate=True)
d2 = fitz.open(pdf_out)
print(f'{len(d2)} Seiten, {sum(len(list(p.widgets())) for p in d2)} Formularfelder, {sum(len(p.get_links()) for p in d2)} Links')
