// endmessung: Aufbau im echten Werkzeug (nach nacht/m1b/mess/lib.js). Import über die Befehlssuche «HTML-Dossier übernehmen»,
// Dateidialog per DOM.setFileInputFiles, Klick «Original bearbeiten». Ports und Ordner als Parameter.
const {start}=require('./basis/cdp.js');const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports=async function setup(o){ // o: {datei, profil, dl, chromePort, url, desktop?, nurLaden?}
 const T={};for(let i=0;i<8;i++){try{fs.rmSync(o.profil,{recursive:true,force:true});break}catch(e){require('child_process').spawnSync('sleep',['1'])}};fs.mkdirSync(o.dl,{recursive:true});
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
  for(let i=0;i<120;i++){await sleep(500);try{if(await evalJs('typeof LW!=="undefined"&&!!LW.hoOriginal&&!!LW.ablage'))break;}catch(e){}}
  await sleep(3000);};
 // Datei in den (abgetrennten) <input type=file> setzen: neuere Chrome-Versionen liefern kein backendNodeId, daher click() abfangen
 const hakeDatei=()=>evalJs(`(()=>{if(window.__fiHook)return true;window.__fiHook=1;try{delete window.showOpenFilePicker;window.showOpenFilePicker=undefined}catch(e){}const o=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file')window.__fi=this;return o.apply(this,arguments)};return true})()`);
 const waehleDatei=async(pfad,fc)=>{if(fc&&fc.params&&fc.params.backendNodeId){await send('DOM.setFileInputFiles',{files:[pfad],backendNodeId:fc.params.backendNodeId});return;}
  const r=await send('Runtime.evaluate',{expression:'window.__fi'});if(!r.result||!r.result.objectId)throw new Error('kein Datei-Eingabefeld gemerkt');
  await send('DOM.setFileInputFiles',{files:[pfad],objectId:r.result.objectId});};
 const W={hakeDatei,waehleDatei,c,send,evalJs,fev,fsid,mouse,key,tippe,knopf,mitte,rf,sleep,toasts,ev,T,fehler,ladeSeite,stop:c.stop};
 try{
  await ladeSeite();
  if(o.nurLaden)return W;
  await send('Page.setInterceptFileChooserDialog',{enabled:true});
  await hakeDatei();
  await evalJs(`window.__bereit=[];LW.an('ho-bereit',function(){window.__bereit.push(Date.now())});true`);
  await mouse(5,5);
  const pk=await mitte(`[...document.querySelectorAll('button')].find(b=>/Befehle suchen/.test(b.textContent))`);if(!pk)throw new Error('Befehlssuche fehlt');await mouse(pk.x,pk.y);await sleep(800);
  await tippe('HTML-Dossier übernehmen');await sleep(800);
  await key('Enter');
  let fc=null;for(let i=0;i<40&&!fc;i++){await sleep(250);fc=ev.find(e=>e.method==='Page.fileChooserOpened');}
  if(!fc)throw new Error('kein Dateidialog');
  await send('DOM.enable');
  let t=Date.now();
  await waehleDatei(o.datei,fc);
  let ok=false;for(let i=0;i<1800&&!ok;i++){await sleep(100);ok=await evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`);
   if(!ok&&i%10===9){const ts=await toasts();if(ts.some(x=>/nicht gelesen|voll|zu gross|Fehler/i.test(x))){T.importToasts=ts;break;}}}
  T.importMs=Date.now()-t;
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
