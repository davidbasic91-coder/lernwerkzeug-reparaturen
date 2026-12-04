// mac-beleg-timer: Kopie von vergleich/timer/rundlauf.js für den Mac (lib.js aus mac-beleg, Datei aus TITEL_DATEI, Downloads unter TITEL_TMP). Aufruf: lauf.sh rundlauf.js timer
// Aufruf: node rundlauf.js timer | tooltip-titel | tooltip-status
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');const {execFileSync}=require('child_process');
const D=__dirname;const mode=process.argv[2]||'timer';
const kurz=mode==='timer'?'modell-folien':'lernbegleiter-ls107';
const FILE=process.env.TITEL_DATEI;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ERG=path.join(D,'erg',mode);fs.rmSync(ERG,{recursive:true,force:true});fs.mkdirSync(ERG,{recursive:true});
const out={mode,datei:FILE,shaKopie:sha(FILE),start:new Date().toISOString(),schritte:[]};
const step=(s,x)=>{out.schritte.push(Object.assign({s},x||{}));console.log(mode,s,JSON.stringify(x||{}).slice(0,400));};
(async()=>{
 const W=await setup(FILE,'p-'+mode);
 try{
  const R=await W.rf();
  const quelleVor=await W.evalJs('LW.hoOriginal.quelle()');
  const t0=await W.toasts();
  let ziel;
  if(mode==='timer'){
    // zur Folie «Tandemarbeit» blättern: Klick auf die rechte Seite der Bühne (kein Text)
    await W.fev(`postMessage({type:'go',idx:10},'*')`);await W.sleep(1500);   // Folie «Tandemarbeit» (Aufbau, kein Gestentest)
    step('folie',{label:await W.fev(`document.querySelector('#stage .slide.on').getAttribute('aria-label')`)});
    await W.sleep(1200);
    ziel=await W.fev(`(()=>{const e=document.querySelector('#stage .slide.on [data-timer]');const b=e.getBoundingClientRect();return {text:e.textContent,x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height}})()`);
  } else {
    // Punkt im Ring: erster mit passendem Status
    const st=mode==='tooltip-status'?'Offen':'Offen';
    ziel=await W.fev(`(()=>{const ts=[...document.querySelectorAll('svg a[href^="#aufgabe-"] title')].filter(t=>/: ${st}$/.test(t.textContent));const t=ts[0];const a=t.closest('a');const c=a.querySelector('circle.punkt')||a.querySelector('circle');const b=c.getBoundingClientRect();return {text:t.textContent,x:b.x+b.width/2,y:b.y+b.height/2,anz:ts.length,alle:document.querySelectorAll('svg a[href^="#aufgabe-"] title').length}})()`);
  }
  step('ziel',ziel);
  await W.shot(mode+'-1-vorher');
  const R2=await W.rf();
  if(mode==='timer'){
    await W.mouse(R2.x+ziel.x,R2.y+ziel.y,2);   // echter Doppelklick
  } else {
    // Rechtsklick
    await W.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:R2.x+ziel.x,y:R2.y+ziel.y});
    await W.send('Input.dispatchMouseEvent',{type:'mousePressed',x:R2.x+ziel.x,y:R2.y+ziel.y,button:'right',clickCount:1});
    await W.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:R2.x+ziel.x,y:R2.y+ziel.y,button:'right',clickCount:1});
    await W.sleep(1500);
    const items=await W.evalJs(`[...document.querySelectorAll('[role=menuitem],.lw-menue button,.lw-menu button')].filter(x=>x.getClientRects().length).map(x=>x.textContent.trim())`);
    step('menue',{items});
    await W.shot(mode+'-2-menue');
    const p=await W.mitte(`[...document.querySelectorAll('[role=menuitem],.lw-menue button,.lw-menu button')].find(x=>x.getClientRects().length&&/Tooltip bearbeiten/.test(x.textContent))`);
    if(!p){out.ergebnis={fehler:'kein Menüeintrag «Tooltip bearbeiten»'};throw new Error('kein Menüeintrag');}
    await W.mouse(p.x,p.y);
  }
  await W.sleep(1500);
  const dlg=await W.evalJs(`(()=>{const i=[...document.querySelectorAll('input.lw-eingabe')].filter(x=>x.getClientRects().length&&x.closest('label.lw-feld')).pop();if(!i)return null;const l=i.closest('label');return {wert:i.value,label:l&&l.textContent.slice(0,260),titel:(document.querySelector('.lw-dialog h2,.lw-dialog-titel,dialog h2')||{}).textContent}})()`);
  step('dialog',{dlg,toasts:(await W.toasts()).filter(x=>!t0.includes(x))});
  await W.shot(mode+'-3-dialog');
  if(!dlg){out.ergebnis={fehler:'kein Dialog'};throw new Error('kein Dialog');}
  if(mode==='timer'){ await W.cmdKey('a'); await W.tippe('15:00'); }
  else if(mode==='tooltip-titel'){ await W.key('Home'); const pos=dlg.wert.indexOf(', ')+2; for(let i=0;i<pos;i++)await W.key('ArrowRight'); await W.tippe('ZQb '); }
  else { await W.key('End'); for(let i=0;i<5;i++)await W.key('Backspace'); await W.tippe('Frei'); }
  await W.sleep(400);
  const eingabe=await W.evalJs(`[...document.querySelectorAll('input.lw-eingabe')].filter(x=>x.getClientRects().length&&x.closest('label.lw-feld')).pop().value`);step('eingegeben',{eingabe});
  await W.key('Enter');
  const ges=new Set();for(let i=0;i<40;i++){await W.sleep(250);(await W.toasts()).forEach(x=>ges.add(x));}
  step('nach-enter',{toasts:[...ges].filter(x=>!t0.includes(x))});
  await W.shot(mode+'-4-geaendert');
  const DL=path.join(process.env.TITEL_TMP,'dl-'+mode);fs.mkdirSync(DL+'/1',{recursive:true});fs.mkdirSync(DL+'/2',{recursive:true});
  const lade=async(dir)=>{await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let i=0;i<60;i++){await W.sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload'));if(l.length)return path.join(dir,l[0]);}throw new Error('kein Download');};
  await W.knopf('Speichern');await W.sleep(2500);
  const d1=await lade(DL+'/1');await W.sleep(500);
  const bv=execFileSync('/usr/bin/python3',['-I',path.join(D,'bytevergleich.py'),FILE,d1]).toString();
  step('download1',{bytes:fs.statSync(d1).size,sha:sha(d1),vergleich:bv});
  // Download neu öffnen
  let neu=null;
  try{
    const t=await W.send('Target.createTarget',{url:'file://'+d1+(mode==='timer'?'#11':'')});const at=await W.send('Target.attachToTarget',{targetId:t.targetId,flatten:true});const sid=at.sessionId;await W.sleep(4000);
    const expr=mode==='timer'
      ? `(()=>{const e=[...document.querySelectorAll('#stage .slide.on [data-timer], #stage .slide.on [data-tmini]')].map(x=>x.textContent);return {folie:document.querySelector('#stage .slide.on').getAttribute('aria-label'),uhren:e,hash:location.hash}})()`
      : `(()=>{const ts=[...document.querySelectorAll('svg a[href^="#aufgabe-"] title')].map(t=>t.textContent);const j=JSON.parse(document.getElementById('daten').textContent);return {zq:ts.filter(x=>/ZQb|Frei/.test(x)),anz:ts.length,titelImDom:[...document.querySelectorAll('[title]')].filter(x=>/ZQb/.test(x.getAttribute('title'))).length,jsonTitel:j.uebungen.filter(u=>/ZQb/.test(u.titel)).map(u=>u.titel),kopfH:[...document.querySelectorAll('h2,h3,.aufg-kopf,.aufg-titel')].filter(x=>/ZQb/.test(x.textContent)).length,statusSitzt:[...document.querySelectorAll('[data-s]')].map(x=>x.dataset.s+':'+(x.title||x.textContent).slice(-8)).filter(x=>/Frei/.test(x)).length}})()`;
    const r=await W.send('Runtime.evaluate',{expression:expr,returnByValue:true},sid);neu=r.result.value;
    const sc=await W.send('Page.captureScreenshot',{format:'png'},sid);fs.writeFileSync(D+'/bilder/'+mode+'-5-neu-geoeffnet.png',Buffer.from(sc.data,'base64'));
    await W.send('Target.closeTarget',{targetId:t.targetId});
  }catch(e){neu={fehler:e.message};}
  step('neu-geoeffnet',neu);
  // Rückgängig
  const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);await W.sleep(4000);
  const gleich=(await W.evalJs('LW.hoOriginal.quelle()'))===quelleVor;step('rueckgaengig',{quelleGleichOriginal:gleich});
  await W.knopf('Speichern');await W.sleep(2500);
  const d2=await lade(DL+'/2');await W.sleep(500);
  out.ergebnis={sha1:sha(d1),sha2:sha(d2),sha2GleichKopie:sha(d2)===out.shaKopie,neu};
  step('download2',{sha:sha(d2),gleichKopie:sha(d2)===out.shaKopie});
 }catch(e){out.fehler=e.message;console.log('FEHLER',e.message);}
 out.ende=new Date().toISOString();fs.writeFileSync(path.join(ERG,'ergebnis.json'),JSON.stringify(out,null,1));
 try{await W.stop();}catch(x){}
})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
