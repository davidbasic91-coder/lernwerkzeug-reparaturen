import json,sys
for k in sys.argv[1:]:
  d=json.load(open('erg/%s/ergebnis.json'%k))
  b=d.get('bestand',{})
  print(k,'stellen',b.get('stellen'),'woerter',b.get('woerter'),'bearb',b.get('bearbStellen'),'sichtbar',b.get('sichtbarStellen'),'sichtbarBearb',b.get('sichtbarBearbStellen'),json.dumps(b.get('je')), d.get('fehler',''))
  for L in d['laeufe']:
    z=L['ziel'];e=L.get('ergebnis',{})
    print('  ',z['nr'],z['typ'],z.get('art'),repr(z['wert'][:40]),'erw',z['erwartetBearbeitbar'],'->',e.get('bearbeitbar'),e.get('ort'),'sha2ok',e.get('sha2GleichKopie'),(e.get('sha2') or '')[:12],e.get('grund',''),L.get('fehler',''))
