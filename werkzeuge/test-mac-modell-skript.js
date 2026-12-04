// test-mac-modell-skript.js – Test und Browserbeleg für den Doppelklick auf Text vom Skript, wenn noch eine alte Auswahl steht (35c wortAmPunkt).
// Aufruf: node werkzeuge/test-mac-modell-skript.js <gebautes-repo> <ausgabe> <testdatei.html> <chromePort> <serverPort>
//   Braucht lib.js der Endmessung (Pfad EM_LIB, Vorgabe unten) und Chrome (EM_CHROME). Schreibt nie in die Testdatei (Kopie in OPFS).
// Ablauf (echte Eingaben über CDP):
//   T1 Seitenleiste der Inhaltsseite: Doppelklick «Kap. 1», Esc, Doppelklick «Kap. 2» -> bearbeitbar, und zwar «Kap. 2» (vorher: alte Auswahl, Meldung «kommt vom Skript»)
//   T2 Fusszeile: Doppelklick «Inhalt» in <b>Start</b><span>Inhalt</span> -> bearbeitet wird «Inhalt», nicht «Start»
//   B  Beleg: «Kap. 2» -> «Abschn. 2» tippen, Esc, Speichern, Download A (sha ≠ Original, Unterschied nur in der Zeichenkette),
//      Rückgängig (Knopf), Speichern, Download B (sha = Original); Wiederholen (Knopf), Speichern, Download C (= A);
//      Seite neu laden, Dokument in der Bibliothek neu öffnen -> «Abschn. 2» sichtbar (Rückgängig-Verlauf gilt nach dem Neuöffnen nicht mehr, gemessen)
const EM=process.env.EM_LIB||'/private/tmp/claude-501/s/383309756187/scratchpad/mac/em/werkzeuge/endmessung';
const setup=require(EM+'/lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');const {spawn}=require('child_process');
const [REPO,OUT,FILE,CPs,SPs]=process.argv.slice(2);const CP=+CPs,SP=+SPs;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
fs.mkdirSync(OUT,{recursive:true});
const ORIG=fs.readFileSync(FILE),S0=sha(ORIG);
const erg={datei:FILE,shaOriginal:S0,start:new Date().toISOString(),tests:{},beleg:{}};
const save=()=>fs.writeFileSync(OUT+'/ergebnis.json',JSON.stringify(erg,null,1));
let fehler=0;const pruefe=(name,ok,info)=>{erg.tests[name]={ok:!!ok,info};if(!ok)fehler++;console.log((ok?'OK   ':'FEHLT')+' '+name+' '+JSON.stringify(info).slice(0,300));};
(async()=>{
 const lg=fs.openSync(OUT+'/server.log','a');
 const PY=process.env.EM_PY||'/private/tmp/claude-501/s/383309756187/scratchpad/mac/venv/bin/python';
 const srv=spawn(PY,['-I','-m','http.server',String(SP),'--bind','127.0.0.1'],{cwd:REPO,stdio:['ignore',lg,lg]});await sleep(1500);
 const DL=OUT+'/dl';fs.rmSync(DL,{recursive:true,force:true});
 const W=await setup({datei:FILE,profil:OUT+'/profil',dl:DL+'/x',chromePort:CP,url:`http://127.0.0.1:${SP}/neu/index.html`});
 try{
  if(W.setupFehler)throw new Error(W.setupFehler);
  await W.evalJs(`(()=>{window.__tl=[];const t0=LW.ui.toast;LW.ui.toast=function(t){window.__tl.push({z:Date.now(),t:String(t)});return t0.apply(this,arguments)};return true})()`);
  const quelle=()=>W.evalJs('LW.hoOriginal.quelle()');const q0=await quelle();
  const fr=await W.rf();
  // Lage eines Textknotens: Selektor des Elternelements + genauer Text; Treffer im n-ten Vorkommen
  const POS=(sel,text,n)=>`(()=>{const l=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(e=>[...e.childNodes].some(k=>k.nodeType===3&&k.data===${JSON.stringify(text)}));const e=l[${n||0}];if(!e)return null;
    e.scrollIntoView({block:'center'});const t=[...e.childNodes].find(k=>k.nodeType===3&&k.data===${JSON.stringify(text)});const m=/\\p{L}{2,}/u.exec(t.data);const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const b=r.getBoundingClientRect();
    const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===e||e.contains(el))}})()`;
  const doppel=async(sel,text,n)=>{let p=await W.fev(POS(sel,text,n));if(!p)return {ok:false,grund:'fehlt'};await sleep(400);p=await W.fev(POS(sel,text,n));if(!p.trifft)return {ok:false,grund:'verdeckt'};
    const k=fr.w/p.innerW;const top=await W.evalJs(`(()=>{const el=document.elementFromPoint(${fr.x+p.x*k},${fr.y+p.y*k});return el?el.localName:null})()`);
    if(top!=='iframe')return {ok:false,grund:'im Werkzeug verdeckt von '+top};
    const z=Date.now();await W.mouse(fr.x+p.x*k,fr.y+p.y*k,2);await sleep(1000);
    const ce=await W.fev(`(()=>{const e=document.querySelector('[contenteditable]:not([contenteditable=false])');return e?e.textContent:null})()`);
    const t=await W.evalJs(`window.__tl.filter(x=>x.z>=${z}).map(x=>x.t)`);return {ok:true,ce,toasts:t};};
  const esc=async()=>{await W.key('Escape');await sleep(600);};
  const toastsWeg=()=>W.evalJs(`[...document.querySelectorAll('.lw-toast')].forEach(t=>t.lwWeg?t.lwWeg(true):t.remove()),true`);
  // ---- T1 ----
  let r1=await doppel('#inhalt nav.rail a span','Kap. 1');await esc();await toastsWeg();
  pruefe('T1a Seitenleiste: «Kap. 1» bearbeitbar (setzt die Auswahl für T1b)',r1.ok&&r1.ce==='Kap. 1',r1);
  let r2=await doppel('#inhalt nav.rail a span','Kap. 2');
  pruefe('T1b Seitenleiste: danach ist «Kap. 2» bearbeitbar (nicht die alte Auswahl)',r2.ok&&r2.ce==='Kap. 2',r2);
  await esc();await toastsWeg();
  // ---- T2 ----
  let r3=await doppel('#inhalt .foot .f-kap span','Inhalt');
  pruefe('T2 Fusszeile: «Inhalt» wird bearbeitet, nicht «Start»',r3.ok&&r3.ce==='Inhalt',r3);
  await esc();await toastsWeg();
  pruefe('T1/T2 ohne Änderung der Quelle',(await quelle())===q0,{});
  save();
  // ---- Beleg ----
  const B=erg.beleg;
  const speichern=async()=>{await W.knopf('Speichern');for(let i=0;i<48;i++){await sleep(250);const p=await W.mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Ersetzen')`);if(p){await W.mouse(p.x,p.y);break;}}await sleep(2500);};
  const lade=async(sub)=>{const dir=DL+'/'+sub;fs.mkdirSync(dir,{recursive:true});await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');
    const ls=()=>fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload')&&!x.startsWith('.'));for(let i=0;i<120;i++){await sleep(500);const l=ls();if(l.length===1){await sleep(1000);return path.join(dir,l[0]);}}throw new Error('kein Download '+sub);};
  let rb=await doppel('#kap-1 nav.rail a span','Kap. 2');B.doppelklick=rb;
  if(!rb.ok||rb.ce!=='Kap. 2')throw new Error('Beleg: «Kap. 2» nicht bearbeitbar '+JSON.stringify(rb));
  B.markiert=await W.fev('String(getSelection())');
  await W.tippe('Abschn');await sleep(400);const zE=Date.now();await esc();await sleep(3500);
  B.toastsNachEsc=await W.evalJs(`window.__tl.filter(x=>x.z>=${zE}).map(x=>x.t)`);
  const q1=await quelle();B.quelleGeaendert=q1!==q0;
  B.rail=(q1.match(/const RAIL = \[[^\]]*\]/)||[''])[0];
  await speichern();const fA=await lade('A-geaendert');const bA=fs.readFileSync(fA);B.downloadA={datei:fA,sha:sha(bA),ungleichOriginal:sha(bA)!==S0};
  {let p=0;while(p<bA.length&&p<ORIG.length&&bA[p]===ORIG[p])p++;let s=0;while(s<bA.length-p&&s<ORIG.length-p&&bA[bA.length-1-s]===ORIG[ORIG.length-1-s])s++;
   B.downloadA.unterschied={ab:p,alt:ORIG.subarray(p,ORIG.length-s).toString('utf8'),neu:bA.subarray(p,bA.length-s).toString('utf8'),umfeld:bA.subarray(Math.max(0,p-40),p+40).toString('utf8')};}
  pruefe('B1 Download A: sha ≠ Original, nur «Kap» -> «Abschn» in der Zeichenkette',B.downloadA.ungleichOriginal&&B.downloadA.unterschied.alt==='Kap'&&B.downloadA.unterschied.neu==='Abschn'&&/'Abschn\. 2'/.test(B.rail),B.downloadA.unterschied);
  save();
  // Rückgängig (Knopf) bis zum Anfang, Speichern, Download B
  const knopfKlick=async(ho,ziel,max)=>{let k=0,gesperrt=false;for(let i=0;i<max;i++){if((await quelle())===ziel)break;const dis=await W.evalJs(`(()=>{const b=document.querySelector('[data-ho=${ho}]');return !b||b.disabled||b.getAttribute('aria-disabled')==='true'})()`);if(dis){gesperrt=true;break;}
    const rk=await W.mitte(`document.querySelector('[data-ho=${ho}]')`);await W.mouse(rk.x,rk.y);k++;await sleep(2000);}return {klicks:k,knopfGesperrt:gesperrt,quelleGleichZiel:(await quelle())===ziel};};
  B.rueckgaengig=await knopfKlick('zurueck',q0,20);
  await speichern();const fB=await lade('B-rueckgaengig');const bB=fs.readFileSync(fB);B.downloadB={datei:fB,sha:sha(bB),gleichOriginal:sha(bB)===S0};
  pruefe('B2 Rückgängig (Knopf): Download B sha = Original',B.rueckgaengig.klicks>0&&B.downloadB.gleichOriginal,{rueckgaengig:B.rueckgaengig,sha:B.downloadB.sha});
  // Wiederholen (Knopf), Speichern, Download C = A
  B.wiederholen=await knopfKlick('vor',q1,5);
  await speichern();const fC=await lade('C-wiederholt');const bC=fs.readFileSync(fC);B.downloadC={datei:fC,sha:sha(bC),gleichA:sha(bC)===B.downloadA.sha};
  pruefe('B3 Wiederholen (Knopf): Download C sha = Download A',B.downloadC.gleichA,{wiederholen:B.wiederholen,sha:B.downloadC.sha});
  save();
  // neu laden, in der Bibliothek öffnen
  await W.ladeSeite();
  const titel=await W.evalJs(`(async()=>{if(LW.ablage.bereit)await LW.ablage.bereit;const l=await LW.ablage.liste();return l.map(x=>x.titel)})()`);B.bibliothek=titel;
  const p=await W.mitte(`[...document.querySelectorAll('button.lw-karte-offen')].find(x=>x.offsetParent&&x.querySelector('.lw-karte-titel')&&x.querySelector('.lw-karte-titel').textContent.trim()===${JSON.stringify(titel[0]||'')})`);
  if(!p)throw new Error('Karte in der Bibliothek fehlt');
  await W.mouse(p.x,p.y);
  const hoOffen=()=>W.evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='HTML herunterladen')`);
  for(let i=0;i<100;i++){await sleep(200);if(await hoOffen())break;if(i===15){const ob=await W.mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`);if(ob)await W.mouse(ob.x,ob.y);}}
  await sleep(3000);
  B.wiederGeoeffnet=await hoOffen();
  B.sichtbar=await W.fev(`(()=>{const l=[...document.querySelectorAll('nav.rail a span')];const a=l.filter(e=>e.textContent==='Abschn. 2'&&e.getClientRects().length);return {abschn2:a.length,kap2:l.filter(e=>e.textContent==='Kap. 2').length,seitenleisten:document.querySelectorAll('nav.rail').length}})()`);
  B.quelleNachOeffnenGleichA=Buffer.from(await quelle(),'utf8').equals(bA);
  pruefe('B4 neu geöffnet: «Abschn. 2» in jeder Seitenleiste sichtbar, Quelle = Download A',B.wiederGeoeffnet&&B.sichtbar.abschn2>0&&B.sichtbar.abschn2===B.sichtbar.seitenleisten&&B.sichtbar.kap2===0&&B.quelleNachOeffnenGleichA,B.sichtbar);
 }catch(x){erg.fehler=x.message.slice(0,500);fehler++;console.error('FEHLER',x.message);}
 finally{erg.ende=new Date().toISOString();erg.konsolenFehler=W.fehler().length;erg.fehlerZahl=fehler;save();try{await W.stop();}catch(e){}srv.kill();process.exit(fehler?1:0);}
})();
