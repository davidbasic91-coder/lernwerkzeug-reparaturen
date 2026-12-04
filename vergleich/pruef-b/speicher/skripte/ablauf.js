// node ablauf.js <nr-von> <nr-bis>  (Positionen in REIHE, 1-basiert) – schreibt sp/ergebnis-teil-<nr>.json
const verbinde=require('./lib.js');const fs=require('fs');
const SP='/tmp/claude-0/s/038072112491/scratchpad/sp';
const REIHE=['lernbegleiter-ls107','lzk210-lernende','lzk210-planung','lzk216-lernende','lzk216-planung','modell-folien','modell-original','modell','wissen-ls206','zf-ls105','zf-ls204-lp','ls208-loesungen','ls208','ls105'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const von=+process.argv[2]||1,bis=+process.argv[3]||von;
const URL_='http://127.0.0.1:8962/neu/index.html';
(async()=>{
 const W=await verbinde(9602,SP+(process.env.FSA==='1'?'/fsa/dl':'/dl'),URL_,process.env.OHNEFSA==='1');const {send,evalJs,fev,mouse,key,tippe,knopf,mitte,rf,ev}=W;
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 for(let nr=von;nr<=bis;nr++){
  const dn=REIHE[nr-1],datei=SP+'/dateien/'+dn+'.html',bytes=fs.statSync(datei).size,marker='ZQ'+String(nr).padStart(2,'0')+'x';
  const R={nr,datei:dn,bytes,marker,start:new Date().toISOString(),schritte:{}};const t00=Date.now();
  const log=(s,x)=>console.log(nr,dn,s,JSON.stringify(x).slice(0,400));
  try{
   await W.ladeSeite();const ab=Date.now();
   if(process.env.FSA==='1'){const b64=fs.readFileSync(datei).toString('base64');await evalJs(`(()=>{const b=Uint8Array.from(atob(${JSON.stringify(b64)}),c=>c.charCodeAt(0));window.showOpenFilePicker=async()=>{const root=await navigator.storage.getDirectory();const d=await root.getDirectoryHandle('testdateien',{create:true});const fh=await d.getFileHandle(${JSON.stringify(dn+'.html')},{create:true});const w=await fh.createWritable();await w.write(b);await w.close();return [fh]};return true})()`);}
   R.vorher=await W.messe(marker);log('vorher',{usage:R.vorher.usage,ls:R.vorher.ls.summe,idb:R.vorher.idb});
   // Import
   await evalJs(`window.__bereit=[];LW.an('ho-bereit',function(){window.__bereit.push(Date.now())});true`);
   await mouse(5,5);
   const pk=await mitte(`[...document.querySelectorAll('button')].find(b=>/Befehle suchen/.test(b.textContent))`);if(!pk)throw new Error('Befehlssuche fehlt');await mouse(pk.x,pk.y);await sleep(800);
   await tippe('HTML-Dossier übernehmen');await sleep(800);await key('Enter');
   let fc=null;if(process.env.FSA!=='1'){for(let i=0;i<40&&!fc;i++){await sleep(250);fc=ev.find(e=>e.method==='Page.fileChooserOpened'&&e.t>=ab);}
   if(!fc)throw new Error('kein Dateidialog');}
   const t=Date.now();if(process.env.FSA!=='1'){const ro=await send('Runtime.evaluate',{expression:'window.__fi'});R.fileInputObj=ro.result.description;await send('DOM.setFileInputFiles',{files:[datei],objectId:ro.result.objectId});}
   let ok=false;for(let i=0;i<3000&&!ok;i++){await sleep(100);ok=await evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`);}
   R.schritte.importMs=Date.now()-t;
   R.schritte.toastsNachImport=await evalJs('window.__spion.toasts.slice()');
   if(!ok)throw new Error('Dialog «Original bearbeiten» erscheint nicht');
   const t1=Date.now();await knopf('Original bearbeiten');
   let bereit=null;for(let i=0;i<3000;i++){await sleep(100);const b=await evalJs(`window.__bereit.length?window.__bereit[0]:0`);if(b){bereit=b-t1;break;}}
   R.schritte.bereitMs=bereit;if(bereit===null)throw new Error('Ansicht nicht bereit');
   await sleep(2000);
   R.schritte.standNachOeffnen=await evalJs(`(document.querySelector('.lw-ho-stand')||{}).textContent`);
   if(process.env.STOP){console.log('STOP: offen');W.close();process.exit(0);}
   // Wort suchen, Doppelklick, tippen, Enter
   const fr=await rf();
   const FIND=`(()=>{const R=[];const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while((t=tw.nextNode())&&R.length<400){if(t.parentElement.closest('script,style,template,[hidden],summary'))continue;const m=/(^|[^\\p{L}\\p{N}])(\\p{L}{5,12})(?![\\p{L}\\p{N}])/u.exec(t.data);if(!m)continue;const w=m[2];if((t.data.match(new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+w+'(?![\\\\p{L}\\\\p{N}])','gu'))||[]).length!==1)continue;if(!t.parentElement.getClientRects().length)continue;if(getComputedStyle(t.parentElement).visibility==='hidden')continue;R.push(w)}return R})()`;
   const POSW=(w)=>`(()=>{const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+${JSON.stringify(w)}+'(?![\\\\p{L}\\\\p{N}])','u');const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t,m;while((t=tw.nextNode())){if(t.parentElement.closest('script,style,template'))continue;m=re.exec(t.data);if(m)break}if(!t)return null;t.parentElement.scrollIntoView({block:'center'});const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+${JSON.stringify(w)}.length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===t.parentElement||t.parentElement.contains(el)||el.contains(t.parentElement))}})()`;
   const kand=await fev(FIND);R.schritte.kandidaten=kand.length;
   let gew=null;const versuche=[];
   for(const w of kand){
     const p=await fev(POSW(w));if(!p||p.y<5||p.y>p.innerH-5||!p.trifft){versuche.push({w,grund:'nicht klickbar'});continue;}
     await sleep(300);const p2=await fev(POSW(w));const k=fr.w/p2.innerW;await mouse(fr.x+p2.x*k,fr.y+p2.y*k,2);await sleep(900);
     const ce=await fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`);
     versuche.push({w,ok:ce});if(ce){gew=w;break;}await key('Escape');await sleep(300);if(versuche.filter(v=>"ok" in v).length>=25)break;}
   R.schritte.versuche=versuche;
   if(gew){R.schritte.aenderung='Doppelklick auf Wort «'+gew+'», Marker getippt, Enter';R.schritte.wort=gew;await tippe(marker);await sleep(300);await key('Enter');await sleep(1500);}
   else{ // Ersatz: Text der Datei kommt vom Skript (nicht bearbeitbar): Klick auf den Rand der Folie wählt div#stage, Marker als Klasse im Feld «Klassen»
     R.schritte.aenderung='Ersatz (kein Text bearbeitbar): Klick auf Rand, Element div#stage gewählt, Marker im Feld «Klassen» getippt, Enter';
     await key('Escape');await sleep(300);await mouse(fr.x+40,fr.y+300,1);await sleep(1000);
     const kp=await mitte(`(()=>{const l=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Klassen');return l&&l.parentElement.querySelector('input')})()`);
     if(!kp)throw new Error('kein bearbeitbares Wort und Feld «Klassen» nicht gefunden');
     await mouse(kp.x,kp.y,1);await sleep(300);await tippe(marker);await sleep(300);await key('Enter');await sleep(1500);
     R.schritte.klassenFeldWert=await evalJs(`(()=>{const l=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Klassen');return l&&l.parentElement.querySelector('input').value})()`);
     R.schritte.quelleEnthaeltMarker=await evalJs(`LW.hoOriginal.quelle().indexOf(${JSON.stringify(marker)})>=0`);
   }
   R.schritte.standVorSpeichern=await evalJs(`(document.querySelector('.lw-ho-stand')||{}).textContent`);
   // Speichern
   await evalJs('window.__spion.toasts.length=0;true');
   const ts=Date.now();await knopf('Speichern');
   let stand='';for(let i=0;i<1800;i++){await sleep(100);stand=await evalJs(`(document.querySelector('.lw-ho-stand')||{}).textContent`);if(process.env.FSA==='1'){const pe=await mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Ersetzen')`);if(pe){R.schritte.frageErsetzen=true;await mouse(pe.x,pe.y);await sleep(500);}}
    const tt=await evalJs('window.__spion.toasts.slice()');if(/^Gespeichert/.test(stand)||tt.length)break;}
   R.schritte.speichernMs=Date.now()-ts;await sleep(2500);
   R.schritte.standNachSpeichern=await evalJs(`(document.querySelector('.lw-ho-stand')||{}).textContent`);
   R.schritte.toastsSpeichern=await evalJs('window.__spion.toasts.slice()');
   R.schritte.stat=await evalJs('JSON.stringify(LW.ablage.stat)');R.schritte.ablageArt=await evalJs('LW.ablage.art');
   R.nachher=await W.messe(marker);
   R.konsolenFehler=W.fehler(ab);R.warnungen=W.warnungen(ab).slice(0,10);
   R.gespeichertBeleg={standGespeichert:/^Gespeichert/.test(R.schritte.standNachSpeichern),toastGespeichert:R.schritte.toastsSpeichern.some(x=>/^Gespeichert/.test(x)),markerInLs:R.nachher.markerLs,markerInIdb:R.nachher.idb.map(d=>({db:d.name,stores:d.stores&&Object.fromEntries(Object.entries(d.stores).map(([k,v])=>[k,v.markerTreffer]))}))};
   log('nachher',{stand:R.schritte.standNachSpeichern,toasts:R.schritte.toastsSpeichern,usage:R.nachher.usage,ls:R.nachher.ls.summe,beleg:R.gespeichertBeleg,fehler:R.konsolenFehler.length});
  }catch(e){R.abbruch=e.message;try{const sc=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(SP+'/abbruch-'+nr+'.png',Buffer.from(sc.data,'base64'))}catch(x){}try{R.toastsAbbruch=await evalJs('window.__spion.toasts.slice()');R.nachher=await W.messe(marker);R.konsolenFehler=W.fehler(0);}catch(x){}log('ABBRUCH',e.message);}
  R.dauerMs=Date.now()-t00;fs.writeFileSync(SP+(process.env.FSA==='1'?'/fsa/':'/')+'ergebnis-teil-'+String(nr).padStart(2,'0')+'.json',JSON.stringify(R,null,1));
 }
 W.close();process.exit(0);
})().catch(e=>{console.error('FATAL',e);process.exit(1)});
