// test-mac-klassen.js – Beleg nach Regel 5 für eine Klasse von Text vom Skript (mac-modell-skript, Runde 2: D, C, F, E, stumme Leiste).
// Aufruf: FALL='<json>' node werkzeuge/test-mac-klassen.js <gebautes-repo> <ausgabe> <testdatei.html> <chromePort> <serverPort>
//   FALL: { name, sel, text, n, tippe, alt, neu, umfeld (Regex, muss um die geänderte Stelle stehen), danach: {sel, text} (nach dem Neuöffnen sichtbar),
//           bleibt: {sel, text} (darf sich nicht ändern, z. B. die Seitenleiste bei D) }
// Ablauf: Doppelklick (echte Maus über CDP), tippen (ersetzt das markierte Wort), Esc; warten, bis das Werkzeug die Orte geprüft hat;
//   Speichern, Download A (sha ≠ Original, Unterschied genau alt -> neu an der erwarteten Stelle); Rückgängig (Knopf), Download B (sha = Original);
//   Wiederholen (Knopf), Download C (= A); Seite neu laden, Dokument neu öffnen -> neuer Text sichtbar, Quelle = A.
//   Rückgängig nach dem Neuöffnen: nicht geprüft (Entscheid A: kein Rückgängig über Schliessen/Öffnen hinweg).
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
  await W.evalJs(`(()=>{window.__tl=[];const t0=LW.ui.toast;LW.ui.toast=function(t){window.__tl.push({z:Date.now(),t:String(t)});return t0.apply(this,arguments)};URL.revokeObjectURL=function(){};return true})()`);
  await W.evalJs(`(()=>{window.__bl=[];const O=LW.hoOriginal,b0=O.bearbeite;O.bearbeite=function(q,gs,erz,ek){window.__bl.push({z:Date.now(),q:q,erz:erz,ek:ek});return b0.apply(this,arguments)};return true})()`);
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
  // ---- Beleg ----
  const B=erg.beleg;
  const speichern=async()=>{await W.knopf('Speichern');for(let i=0;i<48;i++){await sleep(250);const p=await W.mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Ersetzen')`);if(p){await W.mouse(p.x,p.y);break;}}await sleep(2500);};
  // Download: Chrome 158.0.8127.108 (headless) brach «allow»-Downloads aus dem Werkzeug nach allen Bytes ab (canceled, gemessen 04.12.2026);
  // «allowAndName» legt die Datei unter ihrer GUID ab, gewartet wird auf das Ereignis «completed» genau dieses Downloads.
  const lade=async(sub)=>{const dir=DL+'/'+sub;fs.mkdirSync(dir,{recursive:true});await W.send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:dir,eventsEnabled:true});const n0=W.ev.length;await W.knopf('HTML herunterladen');
    let guid=null,name=null;for(let i=0;i<240;i++){await sleep(500);const l=W.ev.slice(n0);const b=l.find(e=>e.method==='Browser.downloadWillBegin');if(b){guid=b.params.guid;name=b.params.suggestedFilename;}
      if(guid){const z=l.filter(e=>e.method==='Browser.downloadProgress'&&e.params.guid===guid).pop();if(z&&z.params.state==='completed'){await sleep(500);const f=path.join(dir,guid);const ziel=path.join(dir,name||'download.html');fs.renameSync(f,ziel);(erg.downloadWeg=erg.downloadWeg||{})[sub]='Chrome-Download';return ziel;}if(z&&z.params.state==='canceled')break;}}
    // Chrome hat den Download abgebrochen: die Bytes, die das Werkzeug dem Browser zum Herunterladen gab (LW.letzterDownload, 00-kern.js herunterladenImBrowser)
    const b64=await W.evalJs(`(async()=>{const d=LW.letzterDownload;if(!d)return null;const u=new Uint8Array(await d.blob.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return {name:d.name,b64:btoa(s)}})()`);
    if(!b64)throw new Error('kein Download '+sub);
    const ziel=path.join(dir,b64.name);fs.writeFileSync(ziel,Buffer.from(b64.b64,'base64'));(erg.downloadWeg=erg.downloadWeg||{})[sub]='LW.letzterDownload (Chrome-Download abgebrochen)';return ziel;};
  const FALL=JSON.parse(process.env.FALL);erg.fall=FALL;
  const vorher=FALL.bleibt?await W.fev(`[...document.querySelectorAll(${JSON.stringify(FALL.bleibt.sel)})].filter(e=>e.textContent===${JSON.stringify(FALL.bleibt.text)}).length`):null;
  let rb=await doppel(FALL.sel,FALL.text,FALL.n||0);B.doppelklick=rb;
  if(!rb.ok||rb.ce==null){try{B.diag=await W.fev(`(()=>{const l=[...document.querySelectorAll(${JSON.stringify(FALL.sel)})].filter(e=>[...e.childNodes].some(k=>k.nodeType===3&&k.data===${JSON.stringify(FALL.text)}));const e=l[${FALL.n||0}];if(!e)return null;const st=[];for(let x=e;x&&x.nodeType===1;x=x.parentElement){const a=[...x.attributes].filter(a=>/^data-lw-q/.test(a.name)).map(a=>a.name+'='+a.value);if(a.length)st.push(x.localName+' '+a.join(' '));}return {anzahl:l.length,stempel:st,auswahl:String(getSelection()),scrollY:scrollY}})()`);B.bl=await W.evalJs('JSON.stringify(window.__bl||null)');B.tl=await W.evalJs('JSON.stringify(window.__tl||null)');}catch(x){B.diagFehler=String(x)}
    throw new Error('Beleg: nicht bearbeitbar '+JSON.stringify(rb));}
  B.markiert=await W.fev('String(getSelection())');
  await W.tippe(FALL.tippe);await sleep(400);const zE=Date.now();await esc();await sleep(1500);
  for(let i=0;i<120;i++){await sleep(500);if(!(await W.evalJs('!!(LW.hoOriginal&&LW.hoOriginal.probiert&&LW.hoOriginal.probiert())')))break;}
  await sleep(2500);
  B.toastsNachEsc=await W.evalJs(`window.__tl.filter(x=>x.z>=${zE}).map(x=>x.t)`);
  const q1=await quelle();B.quelleGeaendert=q1!==q0;
  B.ansichtNachEsc=await W.fev(`[...document.querySelectorAll(${JSON.stringify(FALL.sel)})].map(e=>e.textContent).slice(0,40)`);
  if(FALL.bleibt)B.bleibtNachEsc={vorher,nachher:await W.fev(`[...document.querySelectorAll(${JSON.stringify(FALL.bleibt.sel)})].filter(e=>e.textContent===${JSON.stringify(FALL.bleibt.text)}).length`)};
  await speichern();const fA=await lade('A-geaendert');const bA=fs.readFileSync(fA);B.downloadA={datei:fA,sha:sha(bA),ungleichOriginal:sha(bA)!==S0};
  {let p=0;while(p<bA.length&&p<ORIG.length&&bA[p]===ORIG[p])p++;let s=0;while(s<bA.length-p&&s<ORIG.length-p&&bA[bA.length-1-s]===ORIG[ORIG.length-1-s])s++;
   B.downloadA.unterschied={ab:p,alt:ORIG.subarray(p,ORIG.length-s).toString('utf8'),neu:bA.subarray(p,bA.length-s).toString('utf8'),umfeld:bA.subarray(Math.max(0,p-40),p+40).toString('utf8')};}
  {const ab=B.downloadA.unterschied.ab,zeile=ORIG.subarray(0,ab).toString('utf8').split('\n').length,zt=ORIG.toString('utf8').split('\n')[zeile-1];B.downloadA.zeile=zeile;B.downloadA.zeileText=zt.slice(0,300);
   pruefe('B1 Download A: sha ≠ Original, Unterschied genau «'+FALL.alt+'» -> «'+FALL.neu+'» an der erwarteten Stelle',B.downloadA.ungleichOriginal&&B.downloadA.unterschied.alt===FALL.alt&&B.downloadA.unterschied.neu===FALL.neu&&new RegExp(FALL.umfeld).test(zt),{u:B.downloadA.unterschied,zeile,zt:zt.slice(0,200)});}
  if(FALL.bleibt)pruefe('B1b nichts anderes geändert: '+FALL.bleibt.sel+' «'+FALL.bleibt.text+'» bleibt',B.bleibtNachEsc.vorher===B.bleibtNachEsc.nachher,B.bleibtNachEsc);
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
  B.sichtbar=await W.fev(`[...document.querySelectorAll(${JSON.stringify(FALL.danach.sel)})].filter(e=>e.textContent===${JSON.stringify(FALL.danach.text)}&&e.getClientRects().length).length`);
  B.quelleNachOeffnenGleichA=Buffer.from(await quelle(),'utf8').equals(bA);
  pruefe('B4 neu geöffnet: «'+FALL.danach.text+'» sichtbar, Quelle = Download A',B.wiederGeoeffnet&&B.sichtbar>0&&B.quelleNachOeffnenGleichA,{sichtbar:B.sichtbar});
 }catch(x){erg.fehler=x.message.slice(0,500);fehler++;console.error('FEHLER',x.message);}
 finally{erg.ende=new Date().toISOString();try{erg.downloadEreignisse=W.ev.filter(e=>/^Browser.download/.test(e.method||'')).map(e=>[e.method,e.params.suggestedFilename,e.params.state,e.params.url&&e.params.url.slice(0,120),e.params.receivedBytes]).slice(-60);}catch(e){}erg.konsolenFehler=W.fehler().length;erg.konsolenFehlerText=W.fehler().slice(0,10);erg.fehlerZahl=fehler;save();try{await W.stop();}catch(e){}srv.kill();process.exit(fehler?1:0);}
})();
