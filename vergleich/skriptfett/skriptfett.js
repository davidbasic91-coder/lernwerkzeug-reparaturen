// nacht-skriptfett: Fett/Kursiv/Unterstrichen auf Skript-Text, Rundlauf nach Regel 5 im echten Werkzeug.
// Aufruf: node skriptfett.js <kurz> <modus: wort|ganz> <befehl: fett|kursiv|unterstrichen> "<Text im Knoten>" [wort]
//  wort : im Textknoten wird <wort> (sonst das erste Wort mit 3+ Buchstaben) mit der Maus aufgezogen markiert, dann Band «Fett» (echter Klick)
//  ganz : Dreifachklick auf den Text (markiert den ganzen Text des Elements), dann Band-Befehl
// Danach: Speichern, «HTML herunterladen» (sha), Download neu öffnen (Wirkung gemessen), Rückgängig, Speichern, Download (sha = Original).
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');const {execFileSync}=require('child_process');
const D=__dirname,A=path.join(D,'../dateien');
const [kurz,modus,befehl,suche,wortArg]=process.argv.slice(2);const FILE=path.join(A,kurz+'.html');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tag=(process.env.TAG||'')+kurz+'-'+modus+'-'+befehl+'-'+suche.replace(/[^A-Za-z0-9]+/g,'_').slice(0,24);
const ERG=path.join(D,'erg',tag);fs.rmSync(ERG,{recursive:true,force:true});fs.mkdirSync(ERG,{recursive:true});
const CSS={fett:['fontWeight',w=>parseInt(w,10)>=600],kursiv:['fontStyle',s=>s==='italic'],unterstrichen:['textDecorationLine',s=>/underline/.test(s)]};
const log=[];const step=(s,x)=>{log.push(Object.assign({s},x||{}));console.log(tag,s,JSON.stringify(x||{}).slice(0,420));};
// misst im Dokument: Text-Knoten mit Suchtext (nicht in script/style), berechneter Stil des Elternelements je Wort
const MESS=(suche,wort,css)=>`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);
 const out=[];const S=${JSON.stringify(suche)},Wt=${JSON.stringify(wort)};
 // Element, dessen gesamter Text den Suchtext enthält und das den kleinsten Text hat
 const kand=[...document.querySelectorAll('body *')].filter(e=>!e.closest('script,style,template')&&e.textContent.includes(S));kand.sort((a,b)=>a.textContent.length-b.textContent.length);const el=kand[0];
 if(!el)return {gefunden:false};
 const wt=[];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){const cs=getComputedStyle(x.parentElement);wt.push({text:x.data.slice(0,60),eltern:x.parentElement.tagName.toLowerCase(),${css}:cs.${'${CSSPROP}'}});}
 return {gefunden:true,el:el.tagName.toLowerCase()+'.'+el.className,html:el.innerHTML.slice(0,300),knoten:wt.slice(0,12)};})()`.replace('${CSSPROP}',css);
(async()=>{
 const W=await setup(FILE,'p-sf-'+tag+'-'+Date.now());
 const quelle0=await W.evalJs('LW.hoOriginal.quelle()');const shaKopie=sha(FILE);
 const [cssProp,istAn]=CSS[befehl];
 const FIND=`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);
  const x=l.find(n=>n.data.includes(${JSON.stringify(suche)})&&n.parentElement.getClientRects().length);if(!x)return null;const wa=${JSON.stringify(wortArg||'')};const m=wa?{index:x.data.indexOf(wa),0:wa}:(/[A-Za-zÄÖÜäöüß]{3,}/.exec(x.data)||/\\S+/.exec(x.data));
  const r=document.createRange();r.setStart(x,m.index);r.setEnd(x,m.index+m[0].length);const b=r.getBoundingClientRect();const pb=x.parentElement.getBoundingClientRect();
  const det=[];for(let p=x.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)det.push(p);const d=det[det.length-1];const sm=d?d.querySelector(':scope>summary').getBoundingClientRect():null;
  return {wert:x.data.slice(0,100),wort:m[0],rect:{x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height,x0:b.x,x1:b.x+b.width},eltern:{x:pb.x+Math.min(pb.width/2,200),y:pb.y+pb.height/2},innerH:innerHeight,innerW:innerWidth,zu:!!d,summary:sm&&{x:sm.x+20,y:sm.y+sm.height/2},el:x.parentElement.tagName+'.'+x.parentElement.className};})()`;
 let f=await W.fev(FIND);step('ziel',f);if(!f)throw new Error('Text nicht sichtbar gefunden');
 const R=await W.rf();
 const rollen=async()=>{for(let i=0;i<80;i++){f=await W.fev(FIND);const y=f.zu?f.summary.y:f.rect.y;if(y>60&&y<f.innerH-150&&(f.zu||f.rect.w>0))return;await W.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:R.x+R.w/2,y:R.y+R.h/2,deltaX:0,deltaY:Math.max(-600,Math.min(600,y-f.innerH/2))});await W.sleep(350);}throw new Error('nicht in den Sichtbereich zu rollen');};
 await rollen();for(let i=0;i<3&&f.zu;i++){await W.mouse(R.x+f.summary.x,R.y+f.summary.y);await W.sleep(900);await rollen();}
 await W.sleep(500);f=await W.fev(FIND);
 const vorher=await W.fev(MESS(suche,f.wort,cssProp));step('vorher (Rahmen)',vorher);
 await W.shot('sf-'+tag+'-1-vorher');
 const t0=await W.toasts();
 if(modus==='wort'){ // Aufziehen mit der Maus von links nach rechts über das Wort
  const y=R.y+f.rect.y,x0=R.x+f.rect.x0+1,x1=R.x+f.rect.x1-1;
  await W.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:x0,y});await W.send('Input.dispatchMouseEvent',{type:'mousePressed',x:x0,y,button:'left',clickCount:1});
  for(let k=1;k<=6;k++)await W.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:x0+(x1-x0)*k/6,y,buttons:1});
  await W.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:x1,y,button:'left',clickCount:1});
 } else { await W.mouse(R.x+f.eltern.x,R.y+f.rect.y,3); }
 await W.sleep(1200);
 const sel=await W.fev(`(()=>{const s=getSelection();return {text:String(s),n:s.rangeCount}})()`);step('markiert',sel);
 const am=await W.evalJs(`LW.hoOriginal.holeAuswahl().then(m=>JSON.stringify(m&&{q:m.q,grund:m.grund,texte:m.texte,o0:m.o0,o1:m.o1,stelle:m.stelle,ganz:m.ganz,erz:m.erz&&m.erz.map(e=>({wert:e.wert.slice(0,40),html:e.html,svg:e.svg}))}))`);step('holeAuswahl',{am});
 const kp=await W.mitte(`document.querySelector('[data-befehl="text.${befehl}"]')`);if(!kp)throw new Error('Band-Knopf text.'+befehl+' fehlt');
 await W.mouse(kp.x,kp.y);const ges=new Set();for(let i=0;i<24;i++){await W.sleep(250);(await W.toasts()).forEach(x=>ges.add(x));}
 const tn=[...ges].filter(x=>!t0.includes(x));step('toasts nach Band',{tn});
 const quelle1=await W.evalJs('LW.hoOriginal.quelle()');step('quelle',{geaendert:quelle1!==quelle0,laenge0:quelle0.length,laenge1:quelle1.length});
 const nachher=await W.fev(MESS(suche,f.wort,cssProp));step('nachher (Rahmen)',nachher);
 await W.shot('sf-'+tag+'-2-nachher');
 if(quelle1===quelle0){fs.writeFileSync(path.join(ERG,'ergebnis.json'),JSON.stringify({tag,wirkt:false,log},null,1));await W.stop();return;}
 const DL=path.join(ERG,'dl');fs.mkdirSync(DL+'/1',{recursive:true});fs.mkdirSync(DL+'/2',{recursive:true});
 const lade=async(dir)=>{await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let i=0;i<60;i++){await W.sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload'));if(l.length)return path.join(dir,l[0]);}throw new Error('kein Download');};
 await W.knopf('Speichern');await W.sleep(2500);
 const d1=await lade(DL+'/1');await W.sleep(500);
 const bv=execFileSync('/usr/bin/python3',['-I',path.join(D,'bytevergleich.py'),FILE,d1]).toString();
 step('download1',{bytes:fs.statSync(d1).size,sha:sha(d1),gleichKopie:sha(d1)===shaKopie,vergleich:bv.slice(0,300)});
 // Download neu öffnen (eigener Tab, Skript läuft): Wirkung gemessen
 let neu=null;try{const t=await W.send('Target.createTarget',{url:'file://'+d1});const at=await W.send('Target.attachToTarget',{targetId:t.targetId,flatten:true});const sid=at.sessionId;await W.sleep(3500);
  const r=await W.send('Runtime.evaluate',{expression:MESS(suche,f.wort,cssProp),returnByValue:true},sid);neu=r.result.value;
  const sc=await W.send('Page.captureScreenshot',{format:'png'},sid);fs.writeFileSync(D+'/bilder/sf-'+tag+'-4-neu-geoeffnet.png',Buffer.from(sc.data,'base64'));
  await W.send('Target.closeTarget',{targetId:t.targetId});}catch(e){neu={fehler:e.message};}
 step('neu geöffnet (Download)',neu);
 const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);await W.sleep(4000);
 const q2=await W.evalJs('LW.hoOriginal.quelle()');step('rückgängig',{quelleGleichOriginal:q2===quelle0});
 await W.knopf('Speichern');await W.sleep(2500);
 const d2=await lade(DL+'/2');await W.sleep(500);
 step('download2',{sha:sha(d2),gleichKopie:sha(d2)===shaKopie,shaKopie});
 fs.writeFileSync(path.join(ERG,'ergebnis.json'),JSON.stringify({tag,wirkt:true,sha1:sha(d1),sha2:sha(d2),shaKopie,sha2GleichKopie:sha(d2)===shaKopie,log},null,1));
 await W.stop();
})().catch(e=>{console.error('FEHLER',tag,e.stack);fs.writeFileSync(path.join(ERG,'ergebnis.json'),JSON.stringify({tag,fehler:e.message,log},null,1));process.exit(1)});
