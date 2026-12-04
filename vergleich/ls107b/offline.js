// Offline-Zuordnung der 77 Stellen von ls107 (Näherung: ohne Nachbarn/Umfeld der Brücke)
const fs=require('fs'),vm=require('vm'),path=require('path');
const P=path.resolve(__dirname,'..','..');
const ctx={console,TextEncoder,Date,Math,JSON,WeakMap,WeakSet};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P+'/lib-neu/parse5.js','utf8'),ctx);ctx.LW={};
['35b-ho-quelle','35c-ho-bruecke','35q-ho-erzeugt','35o-ho-band'].forEach(f=>vm.runInContext(fs.readFileSync(P+'/src/js/'+f+'.js','utf8'),ctx,{filename:f}));
const LW=ctx.LW;
const src=fs.readFileSync(process.argv[2]||'/tmp/claude-0/s/114070685768/scratchpad/testdateien/lernbegleiter-ls107.html','utf8');
const a=LW.hoQuelle.analysiere(src);
const j=require(process.argv[3]||'/tmp/claude-0/s/114070685768/scratchpad/ls107-mess/out3/lernbegleiter-ls107.json');
const L=j.schritte.skriptText.liste;
const E=LW.hoErzeugt;
L.forEach((x,i)=>{const T=x.info.text;const nb={vor:i>0?L[i-1].info.text:null,nach:i+1<L.length?L[i+1].info.text:null};
 const c=E.klassifiziere(a,[T],{eltern:{tag:x.info.tag,cls:x.info.cls},nachbarn:[nb],umfeld:L.slice(Math.max(0,i-12),i+13).filter((_,k)=>k!==Math.min(i,12)).map(y=>y.info.text.replace(/\s+/g,' ').trim().slice(0,160)).filter(t=>t.length>=3)})[0];
 console.log(i,x.ergebnis.slice(0,4),(x.meldung||'').slice(0,20).padEnd(20),c.art,c.grund||'',c.anzahl||'',JSON.stringify(T.trim().slice(0,40)));});
