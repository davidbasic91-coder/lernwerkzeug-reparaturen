// mac-beleg-timer (Kopie aus mac-titel): Tooltip-Titel (SVG <title> der 42 Punkte im Ring) im lernbegleiter-ls107 über «Tooltip bearbeiten» ändern.
// Aufruf: node titel-lauf.js zaehlen            -> alle 42: Dialog, «ZQ<i> » vor den Titel, Enter, Quelle prüfen (nur uebungen[i].titel anders), Rückgängig, Quelle = Original
//         node titel-lauf.js voll 0 16 41 ...   -> Regel 5 je Titel: ändern, Speichern, «HTML herunterladen» (sha), Download neu öffnen (neuer Titel steht da), Rückgängig, Download (sha = Original)
// Umgebung: TITEL_TMP (Profil, Downloads), TITEL_PORT (Chrome), TITEL_WEB (Server für neu/), TITEL_DATEI (Kopie der Testdatei)
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');const {execFileSync}=require('child_process');
const D=__dirname, T=process.env.TITEL_TMP, FILE=process.env.TITEL_DATEI;const mode=process.argv[2]||'zaehlen';const nummern=process.argv.slice(3).map(Number);
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ERG=path.join(D,'erg',mode+(nummern.length?'-'+nummern.join('-'):''));fs.mkdirSync(ERG,{recursive:true});
const SRC=fs.readFileSync(FILE,'utf8');const datenAus=s=>JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(s)[1]);
const J0=datenAus(SRC), UE=J0.uebungen;
const out={mode,datei:FILE,shaKopie:sha(FILE),start:new Date().toISOString(),titel:[]};
const log=(...x)=>console.log(mode,...x.map(y=>typeof y==='string'?y:JSON.stringify(y).slice(0,300)));
(async()=>{
 const W=await setup(FILE,'p-'+mode);
 try{
  const quelleVor=await W.evalJs('LW.hoOriginal.quelle()');
  out.quelleVorGleichKopie=quelleVor===SRC;
  const alle=await W.fev(`[...document.querySelectorAll('svg a[href^="#aufgabe-"] title')].map(t=>({href:t.closest('a').getAttribute('href'),text:t.textContent}))`);
  out.imRing=alle.length;log('Punkte im Ring',alle.length);
  await W.shot('ring-vorher');
  const liste=mode==='zaehlen'?UE.map((u,i)=>i):nummern;
  for(const i of liste){
   const u=UE[i], ti=u.titel.replace(/<[^>]+>/g,''), marke='ZQ'+i+' ', r={i,id:u.id,titelVorher:ti};out.titel.push(r);
   try{
    const t0=await W.toasts();
    await W.fev(`(()=>{const a=document.querySelector('svg a[href="#aufgabe-${u.id}"]');if(a)a.closest('svg').scrollIntoView({block:'center'});})()`);await W.sleep(800);
    const ziel=await W.fev(`(()=>{const a=document.querySelector('svg a[href="#aufgabe-${u.id}"]');if(!a)return null;const t=a.querySelector('title');const c=a.querySelector('circle.punkt');const b=c.getBoundingClientRect();return {text:t.textContent,x:b.x+b.width/2,y:b.y+b.height/2,ih:innerHeight}})()`);
    r.tooltipVorher=ziel&&ziel.text;
    if(!ziel){r.fehler='Punkt fehlt';continue;}
    const R=await W.rf();
    let p=null;r.rechtsklicks=0;
    for(let v=0;v<3&&!p;v++){   // nach Download und zweitem Tab öffnete der erste Rechtsklick im Lauf vom 04.12. kein Menü (gemessen): bis 3 Versuche, Anzahl wird notiert
     if(v){await W.key('Escape');await W.sleep(800);}
     r.rechtsklicks++;
     await W.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:R.x+ziel.x,y:R.y+ziel.y});
     await W.send('Input.dispatchMouseEvent',{type:'mousePressed',x:R.x+ziel.x,y:R.y+ziel.y,button:'right',clickCount:1});
     await W.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:R.x+ziel.x,y:R.y+ziel.y,button:'right',clickCount:1});
     await W.sleep(1200);
     p=await W.mitte(`[...document.querySelectorAll('[role=menuitem],.lw-menue button,.lw-menu button')].find(x=>x.getClientRects().length&&/Tooltip bearbeiten/.test(x.textContent))`);
    }
    if(!p){r.fehler='kein Menüeintrag «Tooltip bearbeiten»';r.menue=await W.evalJs(`[...document.querySelectorAll('[role=menuitem],.lw-menue button,.lw-menu button')].filter(x=>x.getClientRects().length).map(x=>x.textContent.trim())`);r.ziel=ziel;r.rahmen=R;r.amPunkt=await W.fev(`(()=>{const e=document.elementFromPoint(${ziel.x},${ziel.y});return e?e.tagName+'.'+(e.getAttribute('class')||'')+' '+(e.closest('a')?e.closest('a').getAttribute('href'):''):null})()`);await W.shot('titel-'+i+'-ohne-menue');await W.key('Escape');continue;}
    await W.mouse(p.x,p.y);await W.sleep(1200);
    const dlg=await W.evalJs(`(()=>{const i=[...document.querySelectorAll('input.lw-eingabe')].filter(x=>x.getClientRects().length&&x.closest('label.lw-feld')).pop();return i?{wert:i.value}:null})()`);
    r.dialogWert=dlg&&dlg.wert;
    if(!dlg){r.fehler='kein Dialog';continue;}
    await W.key('Home');const pos=dlg.wert.indexOf(', ')+2;for(let k=0;k<pos;k++)await W.key('ArrowRight');await W.tippe(marke);
    r.eingabe=await W.evalJs(`[...document.querySelectorAll('input.lw-eingabe')].filter(x=>x.getClientRects().length&&x.closest('label.lw-feld')).pop().value`);
    await W.key('Enter');
    const ges=new Set();for(let k=0;k<12;k++){await W.sleep(250);(await W.toasts()).forEach(x=>ges.add(x));}
    r.toasts=[...ges].filter(x=>!t0.includes(x));
    const q1=await W.evalJs('LW.hoOriginal.quelle()');
    let J1=null;try{J1=datenAus(q1);}catch(e){}
    const soll=JSON.parse(JSON.stringify(J0));soll.uebungen[i].titel=marke+u.titel;
    r.quelleNurDieserTitel=!!J1&&JSON.stringify(J1)===JSON.stringify(soll)&&q1.replace('"titel": "'+marke,'"titel": "')===SRC;
    r.tooltipNachher=await W.fev(`(()=>{const a=document.querySelector('svg a[href="#aufgabe-${u.id}"]');return a?a.querySelector('title').textContent:null})()`);
    r.pfadImHinweis=(r.toasts.join(' ').match(/uebungen\[\d+\]\.titel/)||[null])[0];
    if(mode==='voll'){
     await W.shot('titel-'+i+'-geaendert');
     const DL=path.join(T,'dl-'+i);fs.rmSync(DL,{recursive:true,force:true});fs.mkdirSync(DL+'/1',{recursive:true});fs.mkdirSync(DL+'/2',{recursive:true});
     const lade=async(dir)=>{await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let k=0;k<60;k++){await W.sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload'));if(l.length)return path.join(dir,l[0]);}throw new Error('kein Download');};
     await W.knopf('Speichern');await W.sleep(2500);
     const d1=await lade(DL+'/1');await W.sleep(500);
     r.download1={datei:d1,bytes:fs.statSync(d1).size,sha:sha(d1),vergleich:execFileSync('/usr/bin/python3',['-I',path.join(D,'bytevergleich.py'),FILE,d1,'"titel": "'+u.titel+'"','"titel": "'+marke+u.titel+'"']).toString()};
     try{
      const t=await W.send('Target.createTarget',{url:'file://'+d1});const at=await W.send('Target.attachToTarget',{targetId:t.targetId,flatten:true});const sid=at.sessionId;await W.sleep(4000);
      const ex=`(()=>{const a=document.querySelector('svg a[href="#aufgabe-${u.id}"]');const ts=[...document.querySelectorAll('svg a[href^="#aufgabe-"] title')].map(t=>t.textContent);return {tooltip:a?a.querySelector('title').textContent:null,anz:ts.length,mitMarke:ts.filter(x=>x.indexOf(${JSON.stringify(marke.trim())})>=0).length,kopf:[...document.querySelectorAll('#aufgabe-${u.id} *')].some(x=>x.children.length===0&&x.textContent.indexOf(${JSON.stringify(marke+ti)})>=0)}})()`;
      const rr=await W.send('Runtime.evaluate',{expression:ex,returnByValue:true},sid);r.neuGeoeffnet=rr.result.value;
      const sc=await W.send('Page.captureScreenshot',{format:'png'},sid);fs.writeFileSync(D+'/bilder/titel-'+i+'-neu-geoeffnet.png',Buffer.from(sc.data,'base64'));
      await W.send('Target.closeTarget',{targetId:t.targetId});await W.send('Page.bringToFront');await W.sleep(800);
     }catch(e){r.neuGeoeffnet={fehler:e.message};}
    }
    const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);await W.sleep(5000);
    r.rueckgaengigQuelleGleich=(await W.evalJs('LW.hoOriginal.quelle()'))===quelleVor;
    r.tooltipNachRueck=await W.fev(`(()=>{const a=document.querySelector('svg a[href="#aufgabe-${u.id}"]');return a?a.querySelector('title').textContent:null})()`);
    if(mode==='voll'){
     const DL=path.join(T,'dl-'+i);
     const lade=async(dir)=>{await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let k=0;k<60;k++){await W.sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload'));if(l.length)return path.join(dir,l[0]);}throw new Error('kein Download');};
     await W.knopf('Speichern');await W.sleep(2500);
     const d2=await lade(DL+'/2');await W.sleep(500);
     r.download2={datei:d2,sha:sha(d2),gleichKopie:sha(d2)===out.shaKopie};
    }
    r.bestanden=r.quelleNurDieserTitel&&r.pfadImHinweis==='uebungen['+i+'].titel'&&r.tooltipNachher===('Lernziel '+String(u.lz).replace(/^L/,'')+', '+marke+ti+': Offen')&&r.rueckgaengigQuelleGleich&&(mode!=='voll'||(r.neuGeoeffnet&&r.neuGeoeffnet.tooltip===r.tooltipNachher&&r.download2.gleichKopie));
   }catch(e){r.fehler=e.message;}
   log(i,{bestanden:r.bestanden,pfad:r.pfadImHinweis,fehler:r.fehler,neu:r.neuGeoeffnet,dl2:r.download2&&r.download2.gleichKopie});
  }
  out.bestanden=out.titel.filter(r=>r.bestanden).length;out.von=out.titel.length;
 }catch(e){out.fehler=e.message;console.log('FEHLER',e.message);}
 out.ende=new Date().toISOString();fs.writeFileSync(path.join(ERG,'ergebnis.json'),JSON.stringify(out,null,1));
 log('ERGEBNIS',out.bestanden,'von',out.von);
 try{await W.stop();}catch(x){}
 setTimeout(()=>process.exit(0),3000);
})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
