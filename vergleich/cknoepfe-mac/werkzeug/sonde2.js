// sonde2.js (mac-beleg-cknoepfe, Erweiterung von sonde.js: setzeDatei, knopfText, feld, oeffneTab @dl): einzelne Bandknöpfe im Modus «Original bearbeiten» drücken und alles protokollieren,
// was danach geschieht: jede Meldung (Toast) mit Zeit, offene Dialoge/Menüs, Dateiauswahl des Browsers (Page.fileChooserOpened),
// Suchspalte, Zoom, Quelle geändert. Aufbau und Wortwahl wie werkzeuge/endmessung (lib.js, POSW/doppelW).
// Aufruf: node sonde.js <plan.json> <ausgabe.json>
// plan: {datei, url, chromePort, dl, profil, schritte:[...]}
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const P=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const OUTF=process.argv[3];
 const out={plan:P,start:new Date().toISOString(),schritte:[]};const save=()=>fs.writeFileSync(OUTF,JSON.stringify(out,null,1));
 const ORIG=fs.readFileSync(P.datei);out.shaOriginal=sha(ORIG);
 fs.mkdirSync(P.dl,{recursive:true});
 const W=await setup({datei:P.datei,profil:P.profil,dl:P.dl+'/x',chromePort:P.chromePort,url:P.url});
 const log=(x)=>{out.schritte.push(x);console.log(JSON.stringify(x).slice(0,600));save();};
 try{
 if(W.setupFehler){log({fehler:'setup',text:W.setupFehler,toasts:W.setupToasts});return;}
 log({schritt:'import',T:W.T,konsolenFehler:W.fehler().length});
 // Toast-Protokoll im Hauptdokument: jede neue .lw-toast-text mit Zeit (unabhängig davon, ob gleicher Text schon steht)
 await W.evalJs(`(()=>{window.__toastLog=[];const l=document.getElementById('lw-toasts')||document.body;new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;const t=n.querySelector&&n.querySelector('.lw-toast-text');if(t)window.__toastLog.push({t:Date.now(),text:t.textContent.trim(),klasse:n.className})}))}).observe(l,{childList:true,subtree:true});return true})()`);
 // Dateiauswahl abfangen (Beleg, dass der Browser den Dateidialog öffnet)
 const chooser=[];await W.send('Page.setInterceptFileChooserDialog',{enabled:true});
 const evStart=()=>W.ev.length;
 const choosersSeit=(i)=>W.ev.slice(i).filter(e=>e.method==='Page.fileChooserOpened').map(e=>e.params);
 const fr=await W.rf();
 const POSW=(w)=>`(()=>{const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+${JSON.stringify(w)}+'(?![\\\\p{L}\\\\p{N}])','u');const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t,m;while((t=tw.nextNode())){if(t.parentElement.closest('script,style,template'))continue;m=re.exec(t.data);if(m)break}if(!t)return null;t.parentElement.scrollIntoView({block:'center'});const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+${JSON.stringify(w)}.length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===t.parentElement||t.parentElement.contains(el)||el.contains(t.parentElement)),eltern:t.parentElement.outerHTML.slice(0,200)}})()`;
 const klickPos=async(js,n)=>{const p=await W.fev(js);if(!p||p.y<5||p.y>p.innerH-5||!p.trifft)return {ok:false,grund:p?(!p.trifft?'verdeckt':'ausserhalb'):'fehlt'};await sleep(300);const p2=await W.fev(js);const k=(await W.rf()).w/p2.innerW;const f2=await W.rf();await W.mouse(f2.x+p2.x*k,f2.y+p2.y*k,n);return {ok:true,eltern:p2.eltern};};
 const OVER=`[...document.querySelectorAll('.lw-menu,.lw-katalog-galerie,.lw-bo-gruppe-pop,.lw-mat-schwebe,.lw-dialog,[role=dialog]')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed'&&e.getClientRects().length).map(e=>e.className.split(' ')[0]+': '+e.innerText.replace(/\\s+/g,' ').slice(0,160))`;
 const ZUSTAND=`(()=>{const h=LW.hoOriginal.huelle();const f=h&&h.querySelector('.lw-ho-buehne iframe');const sp=h&&h.querySelector('.lw-ho-spalte input[type=search]');
   return {zoomStil:f?f.style.zoom:null,bZoom:LW.hoBand.zoom,suchfeld:!!(sp&&sp.offsetParent),suchfeldFokus:!!sp&&document.activeElement===sp,suchspalte:sp?sp.closest('.lw-ho-spalte').innerText.replace(/\\s+/g,' ').slice(0,200):null,
   verlauf:LW.hoOriginal.verlaufStand?LW.hoOriginal.verlaufStand():null}})()`;
 const quelle=()=>W.evalJs('LW.hoOriginal.quelle()');const q0=await quelle();
 const KNOPF=(s)=>`(()=>{const sel=${JSON.stringify(s.befehl)};let w=[...document.querySelectorAll('[data-befehl],[data-funktion]')].filter(b=>b.offsetParent&&(b.dataset.befehl===sel||b.dataset.funktion===sel));
   ${s.name?`w=w.filter(b=>(b.getAttribute('aria-label')||b.textContent.trim()).indexOf(${JSON.stringify(s.name)})===0);`:''}return w[0]||null})()`;
 for(const s of P.schritte){
  if(s.art==='wort'){await W.key('Escape');await sleep(300);const r1=await klickPos(POSW(s.wort),1);await sleep(600);const r2=await klickPos(POSW(s.wort),2);await sleep(900);
   const sel=await W.fev('String(getSelection())');log({schritt:'wort',wort:s.wort,r1,r2,auswahl:sel,ce:await W.fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`)});continue;}
  if(s.art==='reiter'){const tabs=await W.evalJs(`[...document.querySelectorAll('.lw-bo-tab')].filter(b=>b.offsetParent).map(b=>({id:b.dataset.reiter,name:b.textContent.trim()}))`);const t=tabs.find(x=>x.name===s.name||x.id===s.name);
   const tp=await W.mitte(`document.querySelector('.lw-bo-tab[data-reiter="${t.id}"]')`);await W.mouse(tp.x,tp.y);await sleep(700);log({schritt:'reiter',name:s.name,id:t.id});continue;}
  if(s.art==='klick'){
   // Gruppe als Menü zusammengeklappt? dann öffnen
   let da=await W.evalJs(`!!${KNOPF(s)}`);
   if(!da&&s.gruppe){const g=`[...document.querySelectorAll('.lw-bo-gruppe')].filter(g=>g.offsetParent).find(x=>x.dataset.gruppe===${JSON.stringify(s.gruppe)})`;const op=await W.mitte(`(${g}).querySelector('button')`);if(op){await W.mouse(op.x,op.y);await sleep(600);}da=await W.evalJs(`!!${KNOPF(s)}`);}
   const info=await W.evalJs(`(()=>{const b=${KNOPF(s)};return b?{label:b.getAttribute('aria-label')||b.textContent.trim(),disabled:b.getAttribute('aria-disabled'),titel:b.title||b.getAttribute('data-tipp')}:null})()`);
   const t0=await W.evalJs('Date.now()');const e0=evStart();const qv=await quelle();const kf0=W.fehler().length;
   const kp=await W.mitte(KNOPF(s));if(!kp){log({schritt:'klick',befehl:s.befehl,fehler:'Knopf nicht gefunden'});continue;}
   await W.mouse(kp.x,kp.y);
   const proben=[];for(const ms of (s.proben||[300,1500,4000])){await sleep(ms-(proben.length?proben[proben.length-1].ms:0));proben.push({ms,overlays:await W.evalJs(OVER),zustand:await W.evalJs(ZUSTAND),toasts:await W.evalJs(`window.__toastLog.filter(x=>x.t>=${t0}).map(x=>Math.round((x.t-${t0}))+'ms '+x.text)`),dateiwahl:choosersSeit(e0).length});}
   const qn=await quelle();
   log({schritt:'klick',befehl:s.befehl,name:s.name,info,proben,dateiwahl:choosersSeit(e0),quelleGeaendert:qn!==qv,quelleGleichOriginal:qn===q0,neueKonsolenFehler:W.fehler().slice(kf0)});
   continue;}
  if(s.art==='datei'){ // offene Dateiauswahl mit Datei beantworten
   const c=W.ev.filter(e=>e.method==='Page.fileChooserOpened').map(e=>e.params).slice(-1)[0];
   if(!c){log({schritt:'datei',fehler:'keine Dateiauswahl offen'});continue;}
   const t0=await W.evalJs('Date.now()');const qv=await quelle();
   await W.send('DOM.enable');await W.send('DOM.setFileInputFiles',{files:[s.pfad],backendNodeId:c.backendNodeId});
   const proben=[];for(const ms of (s.proben||[1500,4000])){await sleep(ms-(proben.length?proben[proben.length-1].ms:0));proben.push({ms,overlays:await W.evalJs(OVER),toasts:await W.evalJs(`window.__toastLog.filter(x=>x.t>=${t0}).map(x=>Math.round((x.t-${t0}))+'ms '+x.text)`)});}
   const qn=await quelle();log({schritt:'datei',pfad:s.pfad,chooser:c,proben,quelleGeaendert:qn!==qv,diffLaenge:qn.length-qv.length});continue;}

  if(s.art==='setzeDatei'){ // sichtbares <input type=file> (z. B. im Dialog) mit einer Datei füllen
   const t0=await W.evalJs('Date.now()');const qv=await quelle();
   const r=await W.send('Runtime.evaluate',{expression:`document.querySelector(${JSON.stringify(s.sel)})`});
   if(!r.result||!r.result.objectId){log({schritt:'setzeDatei',sel:s.sel,fehler:'Feld fehlt',overlays:await W.evalJs(OVER)});continue;}
   await W.send('DOM.enable');await W.send('DOM.setFileInputFiles',{files:[s.pfad],objectId:r.result.objectId});
   const proben=[];for(const ms of (s.proben||[1500,4000])){await sleep(ms-(proben.length?proben[proben.length-1].ms:0));proben.push({ms,overlays:await W.evalJs(OVER),toasts:await W.evalJs(`window.__toastLog.filter(x=>x.t>=${t0}).map(x=>Math.round((x.t-${t0}))+'ms '+x.text)`)});}
   const qn=await quelle();log({schritt:'setzeDatei',sel:s.sel,pfad:s.pfad,proben,quelleGeaendert:qn!==qv});continue;}
  if(s.art==='knopfText'){ // Knopf nach sichtbarem Text klicken (in: CSS-Bereich), mit echtem Mausklick
   const sel=`(()=>{const l=[...document.querySelectorAll(${JSON.stringify((s.in||'')+' button')})].filter(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(s.text)});return l[l.length-1]||null})()`;
   const t0=await W.evalJs('Date.now()');const qv=await quelle();const kf0=W.fehler().length;
   const kp=await W.mitte(sel);if(!kp){log({schritt:'knopfText',text:s.text,in:s.in,fehler:'Knopf nicht gefunden',overlays:await W.evalJs(OVER)});continue;}
   await W.mouse(kp.x,kp.y);
   const proben=[];for(const ms of (s.proben||[300,1500,4000])){await sleep(ms-(proben.length?proben[proben.length-1].ms:0));proben.push({ms,overlays:await W.evalJs(OVER),zustand:await W.evalJs(ZUSTAND),toasts:await W.evalJs(`window.__toastLog.filter(x=>x.t>=${t0}).map(x=>Math.round((x.t-${t0}))+'ms '+x.text)`)});}
   const qn=await quelle();log({schritt:'knopfText',text:s.text,in:s.in,proben,quelleGeaendert:qn!==qv,quelleGleichOriginal:qn===q0,neueKonsolenFehler:W.fehler().slice(kf0)});continue;}
  if(s.art==='feld'){ // Feld anklicken (Fokus), Inhalt leeren, Text echt tippen
   const kp=await W.mitte(`document.querySelector(${JSON.stringify(s.sel)})`);if(!kp){log({schritt:'feld',sel:s.sel,fehler:'Feld fehlt'});continue;}
   await W.mouse(kp.x,kp.y);await sleep(300);await W.evalJs(`(()=>{const e=document.querySelector(${JSON.stringify(s.sel)});e.select&&e.select();return true})()`);await W.tippe(s.text);await sleep(300);
   log({schritt:'feld',sel:s.sel,text:s.text,wert:await W.evalJs(`document.querySelector(${JSON.stringify(s.sel)}).value`),fokus:await W.evalJs(`document.activeElement===document.querySelector(${JSON.stringify(s.sel)})`)});continue;}
  if(s.art==='quelle'){const q=await quelle();fs.writeFileSync(s.pfad,q);log({schritt:'quelle',pfad:s.pfad,sha:sha(Buffer.from(q,'utf8')),laenge:q.length,gleichOriginal:q===q0});continue;}
  if(s.art==='klickJs'){ // Element über JS-Ausdruck finden, in die Mitte scrollen, echt klicken, wie knopfText protokollieren
   const t0=await W.evalJs('Date.now()');const qv=await quelle();const kf0=W.fehler().length;
   const info=await W.evalJs(`(()=>{const b=(${s.js});if(!b)return null;b.scrollIntoView({block:'center'});return {text:b.textContent.trim().slice(0,80),ho:b.getAttribute('data-ho')}})()`);await sleep(400);
   const kp=await W.mitte(s.js);if(!info||!kp){log({schritt:'klickJs',js:s.js.slice(0,200),fehler:'Element nicht gefunden',overlays:await W.evalJs(OVER)});continue;}
   await W.mouse(kp.x,kp.y);
   const proben=[];for(const ms of (s.proben||[300,1500,4000])){await sleep(ms-(proben.length?proben[proben.length-1].ms:0));proben.push({ms,overlays:await W.evalJs(OVER),toasts:await W.evalJs(`window.__toastLog.filter(x=>x.t>=${t0}).map(x=>Math.round((x.t-${t0}))+'ms '+x.text)`)});}
   const qn=await quelle();log({schritt:'klickJs',name:s.name,info,proben,quelleGeaendert:qn!==qv,quelleGleichOriginal:qn===q0,neueKonsolenFehler:W.fehler().slice(kf0)});continue;}
  if(s.art==='eval'){const v=await W.evalJs(s.js);log({schritt:'eval',js:s.js.slice(0,200),wert:v});continue;}
  if(s.art==='fev'){const v=await W.fev(s.js);log({schritt:'fev',js:s.js.slice(0,200),wert:v});continue;}
  if(s.art==='escape'){await W.key('Escape');await sleep(400);continue;}
  if(s.art==='warte'){await sleep(s.ms);continue;}
  if(s.art==='bild'){const r=await W.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(s.pfad,Buffer.from(r.data,'base64'));log({schritt:'bild',pfad:s.pfad});continue;}
  if(s.art==='download'){const dir=P.dl+'/'+s.name;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');
   let f=null;for(let i=0;i<240&&!f;i++){await sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload')&&!x.startsWith('.'));if(l.length===1){await sleep(800);f=dir+'/'+l[0];}}
   if(!f){log({schritt:'download',name:s.name,fehler:'kein Download'});continue;}
   out.letzterDl=f;const b=fs.readFileSync(f);log({schritt:'download',name:s.name,datei:f,sha:sha(b),gleichOriginal:sha(b)===out.shaOriginal,bytes:b.length,quelleGleichDownload:Buffer.from(await quelle(),'utf8').equals(b)});continue;}
  if(s.art==='rueck'){let k=0;for(let i=0;i<(s.max||20);i++){if((await quelle())===q0)break;const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);if(!rk)break;await W.mouse(rk.x,rk.y);k++;await sleep(1500);}log({schritt:'rueck',klicks:k,quelleGleichOriginal:(await quelle())===q0});continue;}
  if(s.art==='oeffneTab'){ // heruntergeladene Datei in neuem Tab öffnen und prüfen (neu öffnen, Wirkung sichtbar)
   const url=s.url==='@dl'?P.dlBasisUrl+path.relative(P.dlBasis,out.letzterDl).split(path.sep).map(encodeURIComponent).join('/'):s.url;const t=await W.send('Target.createTarget',{url});const at=await W.send('Target.attachToTarget',{targetId:t.targetId,flatten:true});const sid=at.sessionId;await sleep(s.warte||4000);
   const r=await W.send('Runtime.evaluate',{expression:s.js,returnByValue:true,awaitPromise:true},sid);
   let bildPfad=null;if(s.bild){const scr=await W.send('Page.captureScreenshot',{format:'png'},sid);fs.writeFileSync(s.bild,Buffer.from(scr.data,'base64'));bildPfad=s.bild;}
   await W.send('Target.closeTarget',{targetId:t.targetId});log({schritt:'oeffneTab',url,wert:r.result&&r.result.value,ausnahme:r.exceptionDetails?JSON.stringify(r.exceptionDetails).slice(0,300):null,bild:bildPfad});continue;}
 }
 }catch(e){log({fehler:String(e&&e.stack||e).slice(0,800)});}
 finally{out.ende=new Date().toISOString();out.konsolenFehler=W.fehler();save();await W.stop();}
})();
