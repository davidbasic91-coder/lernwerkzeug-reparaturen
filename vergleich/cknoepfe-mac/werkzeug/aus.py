import json,sys
r=json.load(open(sys.argv[1]))
print('shaOriginal',r['shaOriginal'][:12])
for s in r['schritte']:
    a=s.get('schritt')
    if a=='eval' and isinstance(s.get('wert'),str) and s['wert'].startswith('==='): print('\n'+s['wert']); continue
    if a in ('reiter',): continue
    if a=='klick' or a=='knopfText':
        p=s.get('proben') or []
        last=p[-1] if p else {}
        ov=sorted({o[:150] for x in p for o in x.get('overlays',[])})
        print(' %s %s%s: toasts=%s ov=%s quelleGeändert=%s gleichOrig=%s dateiwahl=%s konsole=%s zoom=%s such=%s %s'%(a,s.get('befehl') or s.get('text'),' FEHLER '+s['fehler'] if s.get('fehler') else '',last.get('toasts'),ov,s.get('quelleGeaendert'),s.get('quelleGleichOriginal'),len(s.get('dateiwahl') or []) if 'dateiwahl' in s else '-',[str(k)[:150] for k in s.get('neueKonsolenFehler',[])],(last.get('zustand') or {}).get('zoomStil'),(last.get('zustand') or {}).get('suchspalte','')[:90] if (last.get('zustand') or {}).get('suchspalte') else None,('info='+json.dumps(s.get('info'),ensure_ascii=False)[:100]) if a=='klick' else ''))
    elif a in ('datei','setzeDatei'):
        p=s.get('proben') or []
        print(' %s%s: ov=%s toasts=%s quelleGeändert=%s'%(a,' FEHLER '+s['fehler'] if s.get('fehler') else '',[o[:300] for o in (p[-1]['overlays'] if p else [])],p[-1]['toasts'] if p else None,s.get('quelleGeaendert')))
    elif a=='download': print(' download %s sha=%s gleichOrig=%s bytes=%s %s'%(s['name'],s.get('sha','')[:12],s.get('gleichOriginal'),s.get('bytes'),s.get('fehler','')))
    elif a=='rueck': print(' rück klicks=%s gleichOrig=%s'%(s['klicks'],s['quelleGleichOriginal']))
    elif a=='oeffneTab': print(' oeffneTab wert=%s %s'%(json.dumps(s.get('wert'),ensure_ascii=False)[:200],s.get('ausnahme') or ''))
    elif a in ('fev','eval'): print(' %s %s'%(a,json.dumps(s.get('wert'),ensure_ascii=False)[:250]))
    elif a=='wort': print(' wort %s auswahl=%r r1=%s'%(s['wort'],s.get('auswahl'),s.get('r1',{}).get('ok')))
    elif a=='feld': print(' feld %s wert=%r fokus=%s %s'%(s['sel'][-20:],s.get('wert'),s.get('fokus'),s.get('fehler','')))
    elif a=='bild': pass
    else: print(' ',json.dumps(s,ensure_ascii=False)[:300])
print('\nKonsolenfehler gesamt:',len(r.get('konsolenFehler') or []),[str(k)[:200] for k in (r.get('konsolenFehler') or [])][:5])
