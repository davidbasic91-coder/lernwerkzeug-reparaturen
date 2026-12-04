# Zählt Seiten und Formularfelder eines PDF (pypdf). Aufruf: python3 -I pdfzaehl.py <datei.pdf>  -> JSON
# Nach Vorbild nacht/t4/mess/pdfzaehl.py. -I schaltet den Benutzer-Ordner ab; pypdf liegt dort, darum wird er hier ausdrücklich angehängt.
import sys, json, site, collections
sys.path.append(site.getusersitepackages())
from pypdf import PdfReader
f = sys.argv[1]
r = PdfReader(f); root = r.trailer['/Root']
af = root.get('/AcroForm'); fl = af.get_object().get('/Fields', []) if af else []
w = collections.Counter(); namen = []
for p in r.pages:
    for a in p.get('/Annots', []) or []:
        a = a.get_object()
        if a.get('/Subtype') == '/Widget':
            ft = a.get('/FT') or (a.get('/Parent').get_object().get('/FT') if a.get('/Parent') else None)
            w[str(ft)] += 1; namen.append(str(a.get('/T') or (a.get('/Parent').get_object().get('/T') if a.get('/Parent') else '')))
print(json.dumps({'seiten': len(r.pages), 'acroform': bool(af), 'felderAcroForm': len(fl), 'widgets': sum(w.values()), 'widgetArten': dict(w), 'namenEindeutig': len(set(namen))}))
