// nacht-artb: Bestand Art b je Datei und Rundlauf im echten Werkzeug.
// Aufruf: node artb13.js <kurzname> [auswahl...]
//   kurzname: Datei m1b/dateien/<kurzname>.html (Kopie, nur gelesen)
//   auswahl: Liste von «art:text:wort» oder «nr:<n>» (Knoten-Nummer aus dem Bestand); ohne Auswahl: der erste sichtbare bearbeitbare Knoten je Gruppe.
//   Je Auswahl eine frische Sitzung: Import, «Original bearbeiten», Bestand, echter Doppelklick, «ZQb» tippen, Enter, Speichern, «HTML herunterladen»,
//   Rückgängig, Speichern, «HTML herunterladen» (sha gegen Kopie).
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');const {execFileSync}=require('child_process');
const D=__dirname, M1B=process.env.ARTB_DATEIEN||path.join(__dirname,'..','dateien');
const [kurz,...auswahlArg]=process.argv.slice(2);
const FILE=path.join(M1B,kurz+'.html');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ERG=path.join(D,'erg',kurz);fs.mkdirSync(ERG,{recursive:true});
const NEU='ZQb';
async function sitzung(tag){return setup(FILE,'p-'+kurz+'-'+tag);}
function bearbeitbar(x,typ){ if(typ==='waise'||typ==='quelle')return x.host; return x.gestempelt&&(x.art==='k'||x.art==='l'); }
async function inventar(W){return W.evalJs('LW.hoOriginal.artbInventar()');}
function zusammenfassen(inv){
  const z={stellen:0,woerter:0,sichtbarStellen:0,sichtbarWoerter:0,bearbStellen:0,bearbWoerter:0,sichtbarBearbStellen:0,sichtbarBearbWoerter:0,je:{},gruende:{},quelleKnoten:inv.quelle};
  const add=(x,typ)=>{if(x.art==='w')return;const b=bearbeitbar(x,typ);const k=typ==='waise'?'S1-waise':(x.art==='x'?'x-'+x.grund:x.art);
    z.stellen++;z.woerter+=x.woerter;if(x.sichtbar){z.sichtbarStellen++;z.sichtbarWoerter+=x.woerter;}
    if(b){z.bearbStellen++;z.bearbWoerter+=x.woerter;if(x.sichtbar){z.sichtbarBearbStellen++;z.sichtbarBearbWoerter+=x.woerter;}}
    const j=z.je[k]=z.je[k]||{stellen:0,woerter:0,bearb:0};j.stellen++;j.woerter+=x.woerter;if(b)j.bearb++;};
  inv.waisen.forEach(x=>add(x,'waise'));inv.erz.forEach(x=>add(x,'erz'));
  return z;
}
(async()=>{
 const out={kurz,datei:FILE,shaKopie:sha(FILE),start:new Date().toISOString(),laeufe:[]};
 // 1. Bestand
 let W=await sitzung('inv');
 const inv=await inventar(W);
 if(!inv){out.fehler='kein Bestand (Ansicht nicht bereit?)';out.toasts=await W.toasts();fs.writeFileSync(path.join(ERG,'ergebnis.json'),JSON.stringify(out,null,1));await W.stop();console.log(JSON.stringify(out));return;}
 fs.writeFileSync(path.join(ERG,'inventar.json'),JSON.stringify(inv,null,1));
 out.bestand=zusammenfassen(inv);
 console.log('BESTAND',kurz,JSON.stringify(out.bestand));
 await W.stop();
 // 2. Auswahl
 let ziele=[];
 const alle=[...inv.waisen.map(x=>Object.assign({typ:'waise'},x)),...inv.erz.map(x=>Object.assign({typ:'erz'},x))].filter(x=>x.art!=='w');
 const mitWort=x=>/[A-Za-zÄÖÜäöüß]{3,}/.test(x.wert);
 if(auswahlArg.some(a=>a.startsWith('q|'))){W=await sitzung('qsuche');await inventar(W);for(const a of auswahlArg.filter(a=>a.startsWith('q|'))){const t=a.slice(2);
   const nr=await W.fev(`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);return l.findIndex(x=>x.data.includes(${JSON.stringify(t)}))})()`);
   if(nr>=0)alle.push({typ:'quelle',art:'q',nr,wert:t,sichtbar:true,woerter:0,host:true});}await W.stop();}
 if(auswahlArg.length){ziele=auswahlArg.map(a=>{if(a.startsWith('q|'))return alle.find(x=>x.typ==='quelle'&&x.wert===a.slice(2));if(a.startsWith('nr:'))return alle.find(x=>x.nr===+a.slice(3));const [art,text]=a.split('|');return alle.find(x=>(x.typ==='waise'?'S1':x.art)===art&&x.wert.includes(text)&&x.sichtbar);}).filter(Boolean);}
 else{const gr={};alle.filter(x=>x.sichtbar&&bearbeitbar(x,x.typ)&&mitWort(x)).forEach(x=>{const k=x.typ==='waise'?'S1':x.art;if(!gr[k])gr[k]=x;});ziele=Object.values(gr);
   if(!ziele.length){const nb=alle.find(x=>x.sichtbar&&mitWort(x));if(nb)ziele=[Object.assign({gegenprobe:true},nb)];}}
 // 3. Rundlauf je Ziel
 for(const z of ziele){
  const tag=(z.typ==='waise'?'S1':z.art)+'-'+z.nr;const L={ziel:{typ:z.typ,art:z.art,grund:z.grund,nr:z.nr,wert:z.wert.slice(0,120),sichtbar:z.sichtbar,erwartetBearbeitbar:bearbeitbar(z,z.typ)},schritte:[]};out.laeufe.push(L);
  const step=(s,x)=>{L.schritte.push(Object.assign({s},x||{}));console.log(kurz,tag,s,JSON.stringify(x||{}).slice(0,260));};
  try{
  W=await sitzung(tag);
  const inv2=await inventar(W);   // dieselben Nummern (gleiche Datei, gleicher Ablauf)
  const z2=[...inv2.waisen,...inv2.erz].find(x=>x.nr===z.nr);step('nummer',{gleich:!!z2&&z2.wert===z.wert});
  const FIND=`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);
    const x=l[${z.nr}];if(!x)return null;const m=/[A-Za-zÄÖÜäöüß0-9]{3,}/u.exec(x.data)||/\\S+/.exec(x.data);const r=document.createRange();r.setStart(x,m.index);r.setEnd(x,m.index+m[0].length);const b=r.getBoundingClientRect();
    const det=[];for(let p=x.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)det.push(p);const d=det[det.length-1];const sm=d?d.querySelector(':scope>summary').getBoundingClientRect():null;
    window.__artbZiel={x,wort:m[0]};return {wert:x.data.slice(0,120),wort:m[0],rect:{x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height},innerH:innerHeight,innerW:innerWidth,zu:!!d,summary:sm&&{x:sm.x+20,y:sm.y+sm.height/2},el:x.parentElement.tagName+'.'+x.parentElement.className};})()`;
  let f=await W.fev(FIND);step('ziel',f);if(!f)throw new Error('Knoten fehlt');
  const R=await W.rf();
  if(f.rect.x>f.innerW-2){await W.mouse(R.x+R.w-6,R.y+R.h-6);await W.sleep(300);await W.tippe('n');await W.sleep(900);f=await W.fev(FIND);step('notizen geöffnet',{x:f.rect.x});}
  const rollen=async()=>{for(let i=0;i<80;i++){f=await W.fev(FIND);const y=f.zu?f.summary.y:f.rect.y;if(y>60&&y<f.innerH-150&&(f.zu||f.rect.w>0))return;await W.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:R.x+R.w/2,y:R.y+R.h/2,deltaX:0,deltaY:Math.max(-600,Math.min(600,y-f.innerH/2))});await W.sleep(350);}throw new Error('Rollen ging nicht');};
  await rollen();
  for(let i=0;i<3&&f.zu;i++){await W.mouse(R.x+f.summary.x,R.y+f.summary.y);await W.sleep(900);await rollen();}
  await W.sleep(600);f=await W.fev(FIND);
  await W.shot('artb-'+kurz+'-'+tag+'-1-vorher');
  const quelleVor=await W.evalJs('LW.hoOriginal.quelle()');
  const t0=await W.toasts();
  await W.mouse(R.x+f.rect.x,R.y+f.rect.y,2);await W.sleep(1500);
  const nach=await W.fev(`(()=>{const ce=document.querySelector('[contenteditable]');const s=getSelection();return {ce:ce?{tag:ce.tagName.toLowerCase(),cls:ce.className,text:ce.textContent.replace(/\\s+/g,' ').slice(0,160)}:null,auswahl:s.toString()}})()`);
  const t1=await W.toasts();step('doppelklick',{nach,toasts:t1.filter(x=>!t0.includes(x))});
  await W.shot('artb-'+kurz+'-'+tag+'-2-doppelklick');
  if(!nach.ce){L.ergebnis={bearbeitbar:false,meldung:t1.filter(x=>!t0.includes(x))};await W.stop();continue;}
  await W.tippe(NEU);await W.sleep(300);
  await W.key('Enter');const ges=new Set();for(let i=0;i<50;i++){await W.sleep(200);(await W.toasts()).forEach(x=>ges.add(x));}
  step('nach-enter',{toasts:[...ges].filter(x=>!t1.includes(x))});
  const imRahmen=await W.fev(`(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let x,l=[];while((x=w.nextNode())){if(x.data.includes(${JSON.stringify(NEU)})&&!x.parentElement.closest('script,style'))l.push(x.parentElement.tagName+'.'+x.parentElement.className+': '+x.data.slice(0,100));}return l.slice(0,8)})()`);
  step('ansicht-nach-enter',{treffer:imRahmen});
  await W.shot('artb-'+kurz+'-'+tag+'-3-geaendert');
  const DL=path.join(ERG,'dl-'+tag);fs.rmSync(DL,{recursive:true,force:true});fs.mkdirSync(DL+'/1',{recursive:true});fs.mkdirSync(DL+'/2',{recursive:true});
  const lade=async(dir)=>{await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let i=0;i<60;i++){await W.sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload'));if(l.length)return path.join(dir,l[0]);}throw new Error('kein Download');};
  await W.knopf('Speichern');await W.sleep(2500);
  const d1=await lade(DL+'/1');await W.sleep(500);
  const bv=execFileSync('/usr/bin/python3',['-I',path.join(D,'bytevergleich.py'),FILE,d1]).toString();
  step('download1',{bytes:fs.statSync(d1).size,sha:sha(d1),vergleich:bv});
  // Regel 6: Download neu öffnen (eigener Tab, Skript läuft), Wirkung sichtbar?
  let neuOffen=null;try{const t=await W.send('Target.createTarget',{url:'file://'+d1});const at=await W.send('Target.attachToTarget',{targetId:t.targetId,flatten:true});const sid=at.sessionId;await W.sleep(2500);
    const r=await W.send('Runtime.evaluate',{expression:`(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let x,l=[];while((x=w.nextNode())){if(x.data.includes(${JSON.stringify(NEU)})&&!x.parentElement.closest('script,style'))l.push(x.parentElement.tagName+'.'+x.parentElement.className+': '+x.data.slice(0,80));}return {treffer:l.slice(0,6),sichtbar:document.body.innerText.includes(${JSON.stringify(NEU)})}})()`,returnByValue:true},sid);
    neuOffen=r.result.value;const sc=await W.send('Page.captureScreenshot',{format:'png'},sid);fs.writeFileSync(D+'/bilder/artb-'+kurz+'-'+tag+'-4-neu-geoeffnet.png',Buffer.from(sc.data,'base64'));
    await W.send('Target.closeTarget',{targetId:t.targetId});}catch(e){neuOffen={fehler:e.message};}
  step('neu-geoeffnet',neuOffen);
  // Ort der Änderung: in <script> oder im Körper/Attribut?
  const a=fs.readFileSync(FILE,'latin1');const pm=/erste Abweichung Byte (\d+)/.exec(bv);let ort=null;
  if(pm){const p=+pm[1];const so=a.lastIndexOf('<script',p),sc=a.lastIndexOf('</script',p);ort=so>sc?'skript':'koerper';const lt=a.lastIndexOf('<',p),gt=a.lastIndexOf('>',p);if(ort==='koerper'&&lt>gt)ort='attribut';}
  const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);await W.sleep(4000);
  const gleich=(await W.evalJs('LW.hoOriginal.quelle()'))===quelleVor;step('rueckgaengig',{quelleGleichOriginal:gleich});
  await W.knopf('Speichern');await W.sleep(2500);
  const d2=await lade(DL+'/2');await W.sleep(500);
  L.ergebnis={bearbeitbar:true,neuOffen,ort,sha1:sha(d1),sha2:sha(d2),sha2GleichKopie:sha(d2)===out.shaKopie,neuInAnsicht:imRahmen.length,vergleich:bv,toastsNachEnter:[...ges].filter(x=>!t1.includes(x))};
  step('download2',{sha:sha(d2),gleichKopie:sha(d2)===out.shaKopie});
  await W.stop();
  }catch(e){L.fehler=e.message;console.log(kurz,tag,'FEHLER',e.message);try{await W.stop();}catch(x){}}
 }
 out.ende=new Date().toISOString();
 fs.writeFileSync(path.join(ERG,auswahlArg.length?'ergebnis-auswahl-'+Date.now()+'.json':'ergebnis.json'),JSON.stringify(out,null,1));
})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
