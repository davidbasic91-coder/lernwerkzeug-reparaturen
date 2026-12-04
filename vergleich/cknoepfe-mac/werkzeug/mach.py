import json,sys
M='/private/tmp/claude-501/s/383309756187/scratchpad/mac/'
T=M+'b-ckbeleg-tmp/'
URL={'cloud':'http://127.0.0.1:9901/b-ckbeleg/neu/index.html','mac':'http://127.0.0.1:9901/b-cknoepfe/neu/index.html'}
DATEI={'ls105':'ls105.html','ls208':'ls208.html','wissen-ls206':'wissen-ls206.html','ls107':'lernbegleiter-ls107.html'}
WORT={'ls105':'ermöglichen','ls208':'Definition','wissen-ls206':'Definition','ls107':'Verstehen'}
FETT={'ls105':'Abgrenzen','ls208':'Denkleistung'}
HL="(()=>{const h=CSS.highlights;const g=n=>h.get(n)?h.get(n).size:0;return {alle:g('lw-suche-ho'),aktiv:g('lw-suche-aktiv-ho'),namen:[...h.keys()]}})()"
SUCH='section[aria-label=\"Suchen und ersetzen\"]'
def plan(v,f):
    s=[];B=T+'bilder/%s-%s-'%(v,f)
    def kap(n): s.append({'art':'eval','js':json.dumps('=== '+n)})
    def rd(n): s.extend([{'art':'download','name':n+'-nach'}]); 
    def rueck(n): s.extend([{'art':'escape'},{'art':'rueck','max':20},{'art':'download','name':n+'-rueck'}])
    w=WORT[f]
    if f!='ls107':
        kap('1 Bilder')
        s+= [{'art':'reiter','name':'Start'},{'art':'wort','wort':w},{'art':'reiter','name':'Einfügen'},{'art':'klick','befehl':'einfuegen.panel','name':'Bilder','gruppe':'illustrationen','proben':[300,1500]},
             {'art':'bild','pfad':B+'1-bild-dialog.png'},
             {'art':'datei','pfad':T+'material/probe-rot.png'},
             {'art':'setzeDatei','sel':'.lw-dialog input[data-ho=bild-datei]','pfad':T+'material/probe-rot.png'},
             {'art':'knopfText','text':'Bild einfügen','in':'.lw-dialog'},{'art':'bild','pfad':B+'1-bild-fertig.png'},
             {'art':'download','name':'bild-nach'},
             {'art':'oeffneTab','url':'@dl','js':"({img:[...document.querySelectorAll('img')].filter(i=>i.src.startsWith('data:image/png')&&i.naturalWidth===60&&i.naturalHeight===40).map(i=>({alt:i.alt,w:i.naturalWidth,h:i.naturalHeight}))})"}]
        rueck('bild')
        kap('2 Vergleichen')
        s+= [{'art':'reiter','name':'Überprüfen'},{'art':'klick','befehl':'W14','proben':[300,1500]},{'art':'bild','pfad':B+'2-vergleich-dialog.png'},
             {'art':'datei','pfad':T+'material/%s-geaendert.html'%f,'proben':[1500,5000]},
             {'art':'setzeDatei','sel':'.lw-dialog input[data-ho=vergleich-datei]','pfad':T+'material/%s-geaendert.html'%f,'proben':[1500,5000]},
             {'art':'bild','pfad':B+'2-vergleich-liste.png'},{'art':'escape'},{'art':'escape'}]
        kap('3 Suchen')
        s+= [{'art':'reiter','name':'Start'},{'art':'klick','befehl':'W11','proben':[300,1500]},
             {'art':'feld','sel':SUCH+' input[type=search]','text':'Beispiel'},{'art':'knopfText','text':'Suchen','in':SUCH,'proben':[300,1500,3000]},
             {'art':'fev','js':HL},{'art':'bild','pfad':B+'3-suche-treffer.png'},
             {'art':'feld','sel':SUCH+' input[type=text]','text':'Exempel'},{'art':'knopfText','text':'Alle ersetzen','in':SUCH,'proben':[300,1500,4000]},
             {'art':'fev','js':HL},
             {'art':'download','name':'such-nach'},
             {'art':'oeffneTab','url':'@dl','js':"({exempel:(document.body.innerText.match(/Exempel/g)||[]).length,beispiel:(document.body.innerText.match(/Beispiel/g)||[]).length})"}]
        rueck('such')
        s+= [{'art':'knopfText','text':'Schliessen','in':SUCH}]
        kap('4 Einpassen')
        s+= [{'art':'reiter','name':'Ansicht'},{'art':'klick','befehl':'zoom.100','proben':[300,1500]},{'art':'klick','befehl':'zoom.einpassen','proben':[300,1500]},
             {'art':'eval','js':"(()=>{const h=LW.hoOriginal.huelle(),b=h.querySelector('.lw-ho-buehne'),f=h.querySelector('.lw-ho-buehne iframe');return {buehneBreite:b.clientWidth,iframeZoom:f.style.zoom,iframeBreite:f.offsetWidth,contentDocument:f.contentDocument===null?'null':'da'}})()"},
             {'art':'fev','js':"(()=>{const p=document.querySelector('section.page,div.page');return {seiteBreite:p?p.offsetWidth:null,bodyBreite:document.body.offsetWidth}})()"},
             {'art':'bild','pfad':B+'4-einpassen.png'},{'art':'klick','befehl':'zoom.100','proben':[300]}]
    if f in FETT:
        kap('5 Formatierung löschen auf fettem Wort')
        fw=FETT[f]
        s+= [{'art':'reiter','name':'Start'},{'art':'wort','wort':fw},{'art':'eval','js':"JSON.stringify(LW.hoOriginal.wahl()).slice(0,200)"},{'art':'klick','befehl':'text.format-weg'},
             {'art':'download','name':'fett-nach'},
             {'art':'oeffneTab','url':'@dl','js':"({fettMitWort:[...document.querySelectorAll('b,strong')].filter(e=>e.textContent.trim()===%s).length,wortDa:document.body.innerText.indexOf(%s)>=0})"%(json.dumps(fw),json.dumps(fw))}]
        rueck('fett')
    kap('6 Aufzählung')
    s+= [{'art':'reiter','name':'Start'},{'art':'wort','wort':w},{'art':'klick','befehl':'liste.punkt','proben':[300,1500,4000]},{'art':'download','name':'punkt-nach'}]
    rueck('punkt')
    if f=='ls107':
        for b,r in [('liste.nummer','Start'),('absatz.abschnitt','Layout'),('absatz.zusammenhalten','Layout')]:
            kap('6b-'+b.split('.')[1]+' '+b)
            s+= [{'art':'reiter','name':r},{'art':'wort','wort':w},{'art':'reiter','name':r},{'art':'klick','befehl':b,'proben':[300,1500,4000]},{'art':'download','name':b+'-nach'}]
            rueck(b)
    if f in ('ls105','ls208'):
        kap('7 Stilsuche')
        s+= [{'art':'reiter','name':'Start'},{'art':'wort','wort':w},{'art':'reiter','name':'Überprüfen'},{'art':'klick','befehl':'stilsuche.zeigen','proben':[300,1500,4000,10000,20000]},{'art':'bild','pfad':B+'7-stilsuche.png'},{'art':'escape'}]
    return {'datei':M+'testdateien/'+DATEI[f],'url':URL[v],'chromePort':9900,'dl':T+'dl/%s-%s'%(v,f),'profil':T+'profil/%s-%s'%(v,f),'dlBasis':M,'dlBasisUrl':'http://127.0.0.1:9901/','schritte':s}
import os
for v in URL:
    for f in DATEI:
        P=plan(v,f); gr=[]; 
        for x in P['schritte']:
            if x['art']=='eval' and x['js'].startswith('"==='): gr.append([x])
            else: gr[-1].append(x)
        for g in gr:
            nr=json.loads(g[0]['js'])[4:].split(' ')[0]
            Q=dict(P); Q['schritte']=g; Q['dl']=P['dl']+'-g'+nr; Q['profil']=P['profil']+'-g'+nr
            json.dump(Q,open(T+'plaene/g/%s-%s-g%s.json'%(v,f,nr),'w'),ensure_ascii=False,indent=1)
print('ok')
