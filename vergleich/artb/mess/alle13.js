// nacht-artb: ALLE Art-b-Stellen einer Datei im echten Werkzeug abklopfen.
// Aufruf: node alle13.js <kurzname>
// Eine Sitzung: Import, «Original bearbeiten», Bestand (LW.hoOriginal.artbInventar), dann je Stelle (ohne Leerraum):
//   Knoten per Nummer suchen, geschlossene details öffnen (echter Klick auf summary), rollen, echter Doppelklick auf das erste Wort,
//   festhalten: Bearbeitungsfeld ja/nein, Meldung; Escape; Quelle unverändert?
// Am Ende: Speichern, «HTML herunterladen», sha gegen die Kopie (nichts verändert).
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');
const D=__dirname, M1B=process.env.ARTB_DATEIEN||path.join(__dirname,'..','dateien');
const kurz=process.argv[2];const FILE=path.join(M1B,kurz+'.html');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ERG=path.join(D,'erg',kurz);fs.mkdirSync(ERG,{recursive:true});
(async()=>{
 const out={kurz,shaKopie:sha(FILE),start:new Date().toISOString(),stellen:[]};
 let W;
 try{W=await setup(FILE,'p-alle-'+kurz);}catch(e){out.fehler='Aufbau: '+e.message;fs.writeFileSync(path.join(ERG,'alle.json'),JSON.stringify(out,null,1));console.log(JSON.stringify(out));process.exit(0);}
 const inv=await W.evalJs('LW.hoOriginal.artbInventar()');
 if(!inv){out.fehler='kein Bestand';out.toasts=await W.toasts();fs.writeFileSync(path.join(ERG,'alle.json'),JSON.stringify(out,null,1));console.log(JSON.stringify(out));await W.stop();return;}
 fs.writeFileSync(path.join(ERG,'inventar-alle.json'),JSON.stringify(inv,null,1));
 let alle=[...inv.waisen.map(x=>Object.assign({typ:'S1'},x)),...inv.erz.filter(x=>x.art!=='w').map(x=>Object.assign({typ:x.art==='x'?'x-'+x.grund:x.art},x))].sort((a,b)=>a.nr-b.nr);
 const quelle0=await W.evalJs('LW.hoOriginal.quelle()');
 const R=await W.rf();
 const gesehen=new Set();const BLAETTERN=process.argv.includes('--blaettern');
 async function klopf(alle){
 for(const z of alle){
  const S={nr:z.nr,typ:z.typ,wert:z.wert.slice(0,80),woerter:z.woerter,sichtbarImBestand:z.sichtbar,erwartet:z.typ==='S1'?!!z.host:(z.typ==='k'||z.typ==='l')&&!!z.gestempelt};out.stellen.push(S);
  try{
  const FIND=`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);
    const x=l[${z.nr}];if(!x)return null;const m=/[A-Za-zÄÖÜäöüß0-9]{2,}/u.exec(x.data)||/\\S+/.exec(x.data);if(!m)return {leer:true};const r=document.createRange();r.setStart(x,m.index);r.setEnd(x,m.index+m[0].length);const b=r.getBoundingClientRect();
    const det=[];for(let p=x.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)det.push(p);const d=det[det.length-1];const sm=d?d.querySelector(':scope>summary').getBoundingClientRect():null;
    return {wert:x.data.slice(0,80),wort:m[0],rect:{x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height},innerH:innerHeight,innerW:innerWidth,zu:!!d,summary:sm&&{x:sm.x+20,y:sm.y+sm.height/2,h:sm.height},vis:x.parentElement.checkVisibility?x.parentElement.checkVisibility({visibilityProperty:true}):null};})()`;
  let f=await W.fev(FIND);
  if(!f){S.ergebnis='knoten fehlt';continue;}
  if(f.wert.slice(0,40)!==z.wert.slice(0,40)){S.ergebnis='nummer verschoben';S.gefunden=f.wert;continue;}
  let n=0;
  const rollen=async()=>{for(let i=0;i<60;i++){f=await W.fev(FIND);const y=f.zu?f.summary.y:f.rect.y;if((f.zu?f.summary.h>0:f.rect.w>0)&&y>60&&y<f.innerH-150)return true;if(!(f.zu?f.summary.h>0:f.rect.w>0))return false;await W.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:R.x+R.w/2,y:R.y+R.h/2,deltaX:0,deltaY:Math.max(-700,Math.min(700,y-f.innerH/2))});await W.sleep(250);}return false;};
  let ok=await rollen();
  for(let i=0;i<4&&ok&&f.zu;i++){await W.mouse(R.x+f.summary.x,R.y+f.summary.y);await W.sleep(700);ok=await rollen();}
  if(ok&&!f.zu&&(f.rect.x<2||f.rect.x>f.innerW-2)){S.ergebnis='ausserhalb der Ansicht';continue;}
  if(!ok||f.zu||!(f.rect.w>0)){S.ergebnis='nicht anklickbar';S.lage={w:f.rect.w,zu:f.zu,vis:f.vis};continue;}
  await W.sleep(250);f=await W.fev(FIND);
  const t0=await W.toasts();
  await W.mouse(R.x+f.rect.x,R.y+f.rect.y,2);await W.sleep(1100);
  const nach=await W.fev(`(()=>{const ce=document.querySelector('[contenteditable]');return ce?{tag:ce.tagName.toLowerCase(),text:ce.textContent.replace(/\\s+/g,' ').slice(0,80)}:null})()`);
  const t1=(await W.toasts()).filter(x=>!t0.includes(x));
  S.wort=f.wort;S.feld=nach;S.meldung=t1;S.ergebnis=nach?'bearbeitbar':'abgelehnt';
  if(nach){await W.key('Escape');await W.sleep(500);}
  if(++n%1===0){const q=await W.evalJs('LW.hoOriginal.quelle()');S.quelleGleich=q===quelle0;if(!S.quelleGleich){console.log('QUELLE GEÄNDERT nach',z.nr);}}
  }catch(e){S.ergebnis='fehler';S.fehler=e.message.slice(0,200);}
  console.log(kurz,S.nr,S.typ,JSON.stringify(S.wert.slice(0,40)),S.ergebnis,S.meldung?JSON.stringify(S.meldung).slice(0,90):'');
 }
 }
 const wertKey=z=>z.typ+'|'+z.wert;
 if(BLAETTERN)alle=alle.filter(z=>z.sichtbar);
 alle.forEach(z=>gesehen.add(wertKey(z)));
 if(BLAETTERN){await W.mouse(R.x+R.w-6,R.y+R.h-6);await W.sleep(300);await W.tippe('n');await W.sleep(800);}
 await klopf(alle);
 if(BLAETTERN){
  const NMAX=+(process.argv.find(x=>x.startsWith('--n='))||'--n=40').slice(4);
  for(let s=1;s<NMAX;s++){
   await W.mouse(R.x+R.w-6,R.y+R.h-6);await W.sleep(300);
   await W.key('ArrowRight');await W.sleep(900);
   const i2=await W.evalJs('LW.hoOriginal.artbInventar()');if(!i2)break;
   console.log('ZUSTAND',s,await W.fev('JSON.stringify({on:[...document.querySelectorAll(".slide")].findIndex(x=>x.classList.contains("on")),n:document.getElementById("notes").className})'),'erz',i2.erz.length,'sichtbar',i2.erz.filter(x=>x.sichtbar).length);
   const neu=[...i2.waisen.map(x=>Object.assign({typ:'S1'},x)),...i2.erz.filter(x=>x.art!=='w').map(x=>Object.assign({typ:x.art==='x'?'x-'+x.grund:x.art},x))].filter(z=>z.sichtbar&&!gesehen.has(wertKey(z))).sort((a,b)=>a.nr-b.nr);
   console.log('FOLIE',s,'neue sichtbare Stellen',neu.length);
   if(!neu.length&&s>3){const nochmal=await W.evalJs('location.hash');}
   neu.forEach(z=>gesehen.add(wertKey(z)));
   await klopf(neu);
  }
 }
 await W.shot('alle-'+kurz+'-ende');
 // Abschluss: Speichern, Download, sha
 const DL=path.join(ERG,'dl-alle');fs.rmSync(DL,{recursive:true,force:true});fs.mkdirSync(DL,{recursive:true});
 try{await W.knopf('Speichern');await W.sleep(2500);await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:DL});await W.knopf('HTML herunterladen');
  let d=null;for(let i=0;i<60&&!d;i++){await W.sleep(500);const l=fs.readdirSync(DL).filter(x=>!x.endsWith('.crdownload'));if(l.length)d=path.join(DL,l[0]);}
  out.download={sha:d&&sha(d),gleichKopie:!!d&&sha(d)===out.shaKopie};}catch(e){out.download={fehler:e.message};}
 const zs={};out.stellen.forEach(s=>{const k=s.typ+' / '+s.ergebnis+(s.ergebnis==='bearbeitbar'||s.ergebnis==='abgelehnt'?'':'');zs[k]=zs[k]||{stellen:0,woerter:0};zs[k].stellen++;zs[k].woerter+=s.woerter;});
 out.zusammen=zs;out.abweichungen=out.stellen.filter(s=>(s.ergebnis==='bearbeitbar')!==s.erwartet&&(s.ergebnis==='bearbeitbar'||s.ergebnis==='abgelehnt')).map(s=>({nr:s.nr,typ:s.typ,wert:s.wert,ergebnis:s.ergebnis,meldung:s.meldung}));
 out.quelleImmerGleich=out.stellen.every(s=>s.quelleGleich!==false);
 out.ende=new Date().toISOString();
 fs.writeFileSync(path.join(ERG,'alle.json'),JSON.stringify(out,null,1));
 console.log('ZUSAMMEN',kurz,JSON.stringify(zs),'download',JSON.stringify(out.download),'abweichungen',out.abweichungen.length);
 await W.stop();
})().catch(e=>{console.error('FEHLER',e.stack);process.exit(1)});
