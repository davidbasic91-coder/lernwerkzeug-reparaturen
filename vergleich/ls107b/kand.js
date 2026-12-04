const fs=require('fs'),vm=require('vm'),path=require('path');
const P=path.resolve(__dirname,'..','..');
const ctx={console,TextEncoder,Date,Math,JSON,WeakMap,WeakSet};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P+'/lib-neu/parse5.js','utf8'),ctx);ctx.LW={};
['35b-ho-quelle','35c-ho-bruecke','35q-ho-erzeugt','35o-ho-band'].forEach(f=>vm.runInContext(fs.readFileSync(P+'/src/js/'+f+'.js','utf8'),ctx,{filename:f}));
const LW=ctx.LW;const src=fs.readFileSync('/tmp/claude-0/s/114070685768/scratchpad/testdateien/lernbegleiter-ls107.html','utf8');
const a=LW.hoQuelle.analysiere(src);const E=LW.hoErzeugt;const ls=E.literale(a);
for(const T of process.argv.slice(2)){console.log('== '+T);ls.forEach(l=>{if(l.wert.indexOf(T)>=0){const line=src.slice(0,l.s).split('\n').length;console.log(' lit',l.i,'zeile',line,l.json?'JSON':'',l.teil?'teil':'',JSON.stringify(l.wert.slice(0,70)));}});}
if(process.env.T){const T=process.env.T;const L=require('/tmp/claude-0/s/114070685768/scratchpad/ls107-mess/out3/lernbegleiter-ls107.json').schritte.skriptText.liste;const i=L.findIndex(x=>x.info.text===T);const um=L.slice(Math.max(0,i-12),i+13).filter((_,k)=>k!==Math.min(i,12)).map(y=>y.info.text.replace(/\s+/g,' ').trim().slice(0,160)).filter(t=>t.length>=3);console.log(JSON.stringify(E.klassifiziere(a,[T],{umfeld:um})[0]).slice(0,900));console.log(JSON.stringify(E.klassifiziere(a,[T],{})[0]).slice(0,900));}
if(process.env.D){const T=process.env.D;ls.filter(l=>l.i===3334||l.i===3336).forEach(l=>console.log(l.i,JSON.stringify(l.wert),T.indexOf(l.wert)));console.log(JSON.stringify(T));}
if(process.env.D){const T=process.env.D;const g={};ls.forEach(l=>{if(!l.json&&l.wert.trim().length>=4&&T.split(l.wert).length-1===1)(g[l.wert]=g[l.wert]||[]).push(l.i)});console.log(JSON.stringify(g));}
