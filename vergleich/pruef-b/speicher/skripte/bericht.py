import json,glob,os,sys
SP='/tmp/claude-0/s/038072112491/scratchpad/sp'
def lade(d):
    return [json.load(open(f)) for f in sorted(glob.glob(d+'/ergebnis-teil-*.json'))]
def idbsum(m):
    e=z=0
    for d in m['idb']:
        if d['name']=='lw1-ablage' and d.get('stores'):
            k=d['stores'].get('kv',{});e+=k.get('eintraege',0);z+=k.get('zeichen',0)
    return e,z
def zeile(r):
    s=r['schritte'];n=r.get('nachher') or {};b=r['gespeichertBeleg'] if 'gespeichertBeleg' in r else {}
    e,z=idbsum(n) if n else (0,0)
    ort=[]
    if b.get('markerInLs'):ort.append('localStorage')
    if any(x for d in b.get('markerInIdb',[]) for v in (d['stores'] or {}).values() for x in v):ort.append('IndexedDB')
    sp=n.get('spion') or {}
    return dict(nr=r['nr'],datei=r['datei'],bytes=r['bytes'],oeffnen=r.get('abbruch') is None,importMs=s.get('importMs'),bereitMs=s.get('bereitMs'),
        aenderung=s.get('aenderung'),stand=s.get('standNachSpeichern'),toasts=s.get('toastsSpeichern'),speichernMs=s.get('speichernMs'),
        markerOrt='+'.join(ort) or 'nirgends',konsolenFehler=len(r.get('konsolenFehler',[])),lsFehler=len(sp.get('lsFehler',[])),idbFehler=len(sp.get('idbFehler',[])),
        usage=n.get('usage'),quota=n.get('quota'),lsSumme=n['ls']['summe'] if n else None,lsEintraege=n['ls']['eintraege'] if n else None,idbEintraege=e,idbZeichen=z,
        opfs=n.get('opfsBytes'),abbruch=r.get('abbruch'),gespeichertJa=bool(b.get('standGespeichert') and b.get('toastGespeichert') and ort))
def md(titel,rs):
    z=[zeile(r) for r in rs]
    t='### '+titel+'\n\n| Nr | Datei | Bytes | Öffnen (Import/bereit ms) | Änderung | Stand | Toast | gespeichert (Beleg: Marker in Ablage) | Konsolenfehler | LS-Fehler/IDB-Fehler (Beobachter) | usage (estimate) | localStorage Zeichen (Schl.+Werte) | IDB lw1-ablage Einträge / Zeichen |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n'
    for x in z:
        t+=f"| {x['nr']} | {x['datei']} | {x['bytes']} | {'ja' if x['oeffnen'] else 'NEIN: '+str(x['abbruch'])} ({x['importMs']}/{x['bereitMs']}) | {(x['aenderung'] or '')[:60]} | {x['stand']} | {'; '.join(x['toasts'] or [])} | {'ja' if x['gespeichertJa'] else 'NEIN'} ({x['markerOrt']}) | {x['konsolenFehler']} | {x['lsFehler']}/{x['idbFehler']} | {x['usage']} | {x['lsSumme']} | {x['idbEintraege']} / {x['idbZeichen']} |\n"
    return t,z
if __name__=='__main__':
    a=lade(SP);f=lade(SP+'/fsa')
    t1,z1=md('Hauptlauf (Profil sp/profil, Dateiwahl über input[type=file], showOpenFilePicker abgeschaltet)',a)
    t2,z2=md('Zusatzlauf (Profil sp/profil-fsa, showOpenFilePicker durch OPFS-Handle ersetzt = Weg «Datei am Ort»)',f) if f else ('',[])
    json.dump({'haupt':z1,'zusatz':z2},open(SP+'/zeilen.json','w'),indent=1,ensure_ascii=False)
    open(SP+'/tabellen.md','w').write(t1+'\n'+t2)
    print(t1);print(t2)
