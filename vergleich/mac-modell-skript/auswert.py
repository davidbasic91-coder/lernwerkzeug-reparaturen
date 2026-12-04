import json,sys,collections
d=json.load(open(sys.argv[1]))
L=d['liste'];print(d['datei'],'stellen',d['stellen'],d['arten'],'gemessen',len(L),'quelleUnv',d.get('quelleUnveraendert'),d.get('fehler'))
C=collections.Counter()
for s in L:
    if s.get('erreichbar') is False: k=('nichtErreichbar',s['grund'])
    elif s['ce']: k=('bearbeitbar',)
    else:
        t=s['toastsEcht'][0][:60] if s['toastsEcht'] else '(wirklich keine Meldung)'
        k=('abgelehnt', 'EM:'+('keine' if s['meldungEndmessung']=='(keine Meldung)' else 'ja'), t, 'wunsch' if s['bearbeiteAufrufe'] else 'KEIN wunsch', 'erz' if any(b.get('erz') for b in s['bearbeiteAufrufe']) else 'ohne erz')
    C[k]+=1
for k,v in sorted(C.items(),key=lambda x:-x[1]): print(v,k)
