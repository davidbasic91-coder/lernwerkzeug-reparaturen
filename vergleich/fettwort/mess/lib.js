// endmessung: Aufbau im echten Werkzeug (nach nacht/m1b/mess/lib.js). Import über die Befehlssuche «HTML-Dossier übernehmen»,
// Dateidialog per DOM.setFileInputFiles, Klick «Original bearbeiten». Ports und Ordner als Parameter.
const {start}=require('./cdp.js');const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports=async function setup(o){ // o: {datei, profil, dl, chromePort, url, desktop?, nurLaden?}
 const T={};fs.rmSync(o.profil,{recursive:true,force:true});fs.mkdirSync(o.dl,{recursive:true});
 const c=await start(o.profil,o.chromePort,o.dl,o.desktop?{onEvent:o.desktop.onEvent}:{});const {send,evalJs,ev}=c;
 if(o.desktop)await o.desktop.einrichten(send);
 await send('Emulation.setDeviceMetricsOverride',{width:1900,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:true,flatten:true});
 const mouse=async(x,y,n=1,mods=0)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i,modifiers:mods});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i,modifiers:mods});}};
 const KEYS={Enter:{code:'Enter',vk:13,text:'\r'},Escape:{code:'Escape',vk:27},Backspace:{code:'Backspace',vk:8}};
 const key=async(k,mods=0)=>{const d=KEYS[k];await send('Input.dispatchKeyEvent',{type:d.text&&!mods?'keyDown':'rawKeyDown',key:k,code:d.code,windowsVirtualKeyCode:d.vk,text:mods?undefined:d.text,modifiers:mods});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:d.code,windowsVirtualKeyCode:d.vk,modifiers:mods});};
 const tippe=async(s)=>{for(const ch of s){await send('Input.dispatchKeyEvent',{type:'keyDown',key:ch,text:ch,unmodifiedText:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});await sleep(15);}};
 const mitte=async(js)=>evalJs(`(()=>{const b=(${js});if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 const knopf=async(text)=>{const p=await mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(text)})`);if(!p)throw new Error('Knopf fehlt: '+text);await mouse(p.x,p.y);return p;};
 const toasts=()=>evalJs(`[...document.querySelectorAll('.lw-toast-text')].map(t=>t.textContent.trim())`);
 const fsid=()=>{const live=new Map();ev.forEach(e=>{if(e.method==='Target.attachedToTarget'&&e.params.targetInfo.type==='iframe')live.set(e.params.sessionId,1);else if(e.method==='Target.detachedFromTarget')live.delete(e.params.sessionId);});const l=[...live.keys()];return l.length?l[l.length-1]:null;};
 const fev=async(expr)=>{const s=fsid();if(!s)throw new Error('kein Frame');const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},s);if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result.value;};
 const rf=()=>evalJs(`(()=>{const e=document.querySelector('.lw-ho-rahmen'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
 // Konsolenfehler: Ausnahmen, console.error, Log-Einträge der Stufe error (alle Sitzungen, auch Rahmen)
 const fehler=()=>ev.filter(e=>e.method==='Runtime.exceptionThrown'||(e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')||(e.method==='Log.entryAdded'&&e.params.entry.level==='error')).map(e=>(e.method+' '+JSON.stringify(e.params)).slice(0,400));
 const ladeSeite=async()=>{await send('Page.navigate',{url:o.url});
  for(let i=0;i<360;i++){await sleep(500);try{if(await evalJs('typeof LW!=="undefined"&&!!LW.hoOriginal&&!!LW.ablage'))break;}catch(e){}}
  await sleep(3000);};
 const OPFS_SHA=(nm)=>`(async()=>{const r=await navigator.storage.getDirectory();const f=await (await r.getFileHandle(${JSON.stringify(nm)})).getFile();const h=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')})()`;
 const opfsSha=()=>evalJs(OPFS_SHA(W.opfsName));
 const W={opfsSha,c,send,evalJs,fev,fsid,mouse,key,tippe,knopf,mitte,rf,sleep,toasts,ev,T,fehler,ladeSeite,stop:c.stop};
 try{
  await ladeSeite();
  if(o.nurLaden)return W;
  // Cloud: Kopie in OPFS legen, showOpenFilePicker liefert deren echtes FileSystemFileHandle (Erlaubnis «granted»).
  const nm=require('path').basename(o.datei);W.opfsName=nm;
  const bytes=fs.readFileSync(o.datei);
  await evalJs(`(async()=>{const r=await navigator.storage.getDirectory();const h=await r.getFileHandle(${JSON.stringify(nm)},{create:true});const w=await h.createWritable();await w.close();window.__opfsChunks=[];return true})()`);
  const CH=1<<20;let wr=0;
  for(let i=0;i<bytes.length;i+=CH){const b64=bytes.subarray(i,i+CH).toString('base64');
   await evalJs(`(async()=>{const r=await navigator.storage.getDirectory();const h=await r.getFileHandle(${JSON.stringify(nm)});const w=await h.createWritable({keepExistingData:true});await w.seek(${i});const s=atob(${JSON.stringify(b64)});const u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);await w.write(u);await w.close();return true})()`);wr+=1;}
  const kopieSha=await evalJs(OPFS_SHA(nm));
  if(kopieSha!==require('crypto').createHash('sha256').update(bytes).digest('hex'))throw new Error('OPFS-Kopie weicht von der Testdatei ab');
  const PICK=`window.showOpenFilePicker=async function(){window.__pickerAufrufe=(window.__pickerAufrufe||0)+1;const r=await navigator.storage.getDirectory();return [await r.getFileHandle(${JSON.stringify(nm)})]};`;
  await send('Page.addScriptToEvaluateOnNewDocument',{source:PICK});await evalJs(PICK+'true');
  await evalJs(`window.__bereit=[];LW.an('ho-bereit',function(){window.__bereit.push(Date.now())});true`);
  await mouse(5,5);
  const pk=await mitte(`[...document.querySelectorAll('button')].find(b=>/Befehle suchen/.test(b.textContent))`);if(!pk)throw new Error('Befehlssuche fehlt');await mouse(pk.x,pk.y);await sleep(800);
  await tippe('HTML-Dossier übernehmen');await sleep(800);
  await key('Enter');
  let t=Date.now();
  let ok=false;for(let i=0;i<1800&&!ok;i++){await sleep(100);ok=await evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`);
   if(!ok&&i%10===9){const ts=await toasts();if(ts.some(x=>/nicht gelesen|voll|zu gross|Fehler/i.test(x))){T.importToasts=ts;break;}}}
  T.importMs=Date.now()-t;T.pickerAufrufe=await evalJs('window.__pickerAufrufe||0');
  if(!ok)throw new Error('Dialog «Original bearbeiten» erscheint nicht; Toasts: '+JSON.stringify(await toasts()));
  await evalJs(`window.__bereit.length=0`);
  const t1=Date.now();await knopf('Original bearbeiten');
  let bereit=null;
  for(let i=0;i<3000;i++){await sleep(100);const b=await evalJs(`window.__bereit.length?window.__bereit[0]:0`);if(b){bereit=b-t1;break;}}
  T.bereitMs=bereit;
  if(bereit===null)throw new Error('Ansicht nicht bereit; Toasts: '+JSON.stringify(await toasts()));
  await sleep(2000);
 }catch(e){W.setupFehler=e.message;try{W.setupToasts=await toasts();}catch(x){}}
 return W;
};
