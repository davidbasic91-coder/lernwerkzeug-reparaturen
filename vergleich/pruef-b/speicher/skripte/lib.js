// Treiber: verbindet sich mit laufendem Chrome (Port 9602), echte Eingaben über CDP. Nach endmessung/lib.js, angepasst (Linux, ein Profil für alle Dateien).
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports=async function verbinde(port,dl,url,ohneFsa){
 let list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
 const pg=list.find(x=>x.type==='page');
 const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={},ev=[];
 const send=(method,params={},sid)=>new Promise((res,rej)=>{const i=++id;pend[i]=d=>d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);const m={id:i,method,params};if(sid)m.sessionId=sid;ws.send(JSON.stringify(m));});
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}else{
   if(d.method==='Target.attachedToTarget'){const s=d.params.sessionId;(async()=>{try{await send('Runtime.enable',{},s);await send('Log.enable',{},s);}catch(e){}if(d.params.waitingForDebugger){try{await send('Runtime.runIfWaitingForDebugger',{},s);}catch(e){}}})();}
   d.t=Date.now();ev.push(d);}};
 const evalJs=async(expr,aw=true)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:aw,returnByValue:true,timeout:600000});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,800));return r.result.value;};
 fs.mkdirSync(dl,{recursive:true});
 await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dl});
 await send('Page.enable');await send('Runtime.enable');await send('Log.enable');await send('DOM.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1900,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
 // Beobachter (ändert nichts): protokolliert Toasts, fehlschlagende localStorage-Schreibvorgänge und IndexedDB-put-Fehler
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{if(window.__spion)return;if('__OHNEFSA__'==='1'){try{window.showOpenFilePicker=undefined;delete window.showOpenFilePicker}catch(e){}}window.__spion={toasts:[],lsFehler:[],idbFehler:[],lsOk:0,idbPut:0};
  const S=window.__spion;const ck=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file')window.__fi=this;return ck.apply(this,arguments)};const so=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){try{const r=so.call(this,k,v);S.lsOk++;return r}catch(e){S.lsFehler.push({k:String(k).slice(0,60),len:String(v).length,name:e.name,msg:String(e.message).slice(0,120)});throw e}};
  const pu=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){const r=pu.apply(this,arguments);S.idbPut++;try{r.addEventListener('error',()=>S.idbFehler.push({k:String(k).slice(0,60),len:(v&&v.length)||0,name:r.error&&r.error.name,msg:r.error&&String(r.error.message).slice(0,120)}))}catch(e){}return r};
  const mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const ts=n.matches&&n.matches('.lw-toast-text')?[n]:[...n.querySelectorAll?n.querySelectorAll('.lw-toast-text'):[]];for(const t of ts)S.toasts.push(t.textContent.trim())}});
  document.addEventListener('DOMContentLoaded',()=>mo.observe(document.documentElement,{childList:true,subtree:true}));})()`.replace('__OHNEFSA__',ohneFsa?'1':'0')});
 const mouse=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});}};
 const KEYS={Enter:{code:'Enter',vk:13,text:'\r'},Escape:{code:'Escape',vk:27},Backspace:{code:'Backspace',vk:8}};
 const key=async(k)=>{const d=KEYS[k];await send('Input.dispatchKeyEvent',{type:d.text?'keyDown':'rawKeyDown',key:k,code:d.code,windowsVirtualKeyCode:d.vk,text:d.text});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:d.code,windowsVirtualKeyCode:d.vk});};
 const tippe=async(s)=>{for(const ch of s){await send('Input.dispatchKeyEvent',{type:'keyDown',key:ch,text:ch,unmodifiedText:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});await sleep(15);}};
 const mitte=async(js)=>evalJs(`(()=>{const b=(${js});if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 const knopf=async(text)=>{const p=await mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(text)})`);if(!p)throw new Error('Knopf fehlt: '+text);await mouse(p.x,p.y);return p;};
 const fsid=()=>{const live=new Map();ev.forEach(e=>{if(e.method==='Target.attachedToTarget'&&e.params.targetInfo.type==='iframe')live.set(e.params.sessionId,1);else if(e.method==='Target.detachedFromTarget')live.delete(e.params.sessionId);});const l=[...live.keys()];return l.length?l[l.length-1]:null;};
 const fev=async(expr)=>{const s=fsid();if(!s)throw new Error('kein Frame');const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},s);if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result.value;};
 const rf=()=>evalJs(`(()=>{const e=document.querySelector('.lw-ho-rahmen'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
 const fehler=(ab=0)=>ev.filter(e=>e.t>=ab&&(e.method==='Runtime.exceptionThrown'||(e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')||(e.method==='Log.entryAdded'&&e.params.entry.level==='error'))).map(e=>(e.method+' '+JSON.stringify(e.params)).slice(0,500));
 const warnungen=(ab=0)=>ev.filter(e=>e.t>=ab&&((e.method==='Runtime.consoleAPICalled'&&e.params.type==='warning')||(e.method==='Log.entryAdded'&&e.params.entry.level==='warning'))).map(e=>(e.method+' '+JSON.stringify(e.params)).slice(0,300));
 const ladeSeite=async()=>{await send('Page.navigate',{url});
  for(let i=0;i<120;i++){await sleep(500);try{if(await evalJs('typeof LW!=="undefined"&&!!LW.hoOriginal&&!!LW.ablage'))break;}catch(e){}}
  await sleep(3000);};
 // Messung: storage.estimate, localStorage (Zeichen), IndexedDB (alle Datenbanken, Einträge, Zeichen), Marker-Suche
 const messe=(marker)=>evalJs(`(async()=>{const o={};const e=await navigator.storage.estimate();o.usage=e.usage;o.quota=e.quota;o.usageDetails=e.usageDetails||null;
  let k=0,v=0,n=0,lw=0;const lsKeys=[];for(let i=0;i<localStorage.length;i++){const kk=localStorage.key(i),vv=localStorage.getItem(kk)||'';k+=kk.length;v+=vv.length;n++;if(kk.indexOf('lw1:')===0)lw+=kk.length+vv.length;lsKeys.push([kk,vv.length])}
  o.ls={eintraege:n,zeichenSchluessel:k,zeichenWerte:v,summe:k+v,davonLw1:lw};
  o.lsGross=lsKeys.sort((a,b)=>b[1]-a[1]).slice(0,6);
  const dbs=indexedDB.databases?await indexedDB.databases():[];o.idb=[];let treffer=0;const gefLs=[];
  ${'marker'?'':''}
  const M=${JSON.stringify(marker||null)};
  if(M){for(const [kk] of lsKeys){if((localStorage.getItem(kk)||'').indexOf(M)>=0)gefLs.push(kk)}}
  for(const d of dbs){const x={name:d.name,version:d.version};try{x.stores=await new Promise((ok,nein)=>{const q=indexedDB.open(d.name);q.onerror=()=>nein(q.error);q.onsuccess=async()=>{const db=q.result;const R={};try{for(const sn of [...db.objectStoreNames]){const tx=db.transaction(sn,'readonly');const st=tx.objectStore(sn);const keys=await new Promise(r=>{const g=st.getAllKeys();g.onsuccess=()=>r(g.result)});const vals=await new Promise(r=>{const g=st.getAll();g.onsuccess=()=>r(g.result)});let z=0,gr=[],tr=[];vals.forEach((val,i)=>{const l=typeof val==='string'?val.length:(val&&val.size)||(val&&val.byteLength)||JSON.stringify(val).length;z+=l;gr.push([String(keys[i]).slice(0,40),l]);if(M&&typeof val==='string'&&val.indexOf(M)>=0)tr.push(String(keys[i]))});R[sn]={eintraege:vals.length,zeichen:z,gross:gr.sort((a,b)=>b[1]-a[1]).slice(0,6),markerTreffer:tr}}}catch(e){R.fehler=String(e)}db.close();ok(R)}})}catch(e){x.fehler=String(e)}o.idb.push(x)}
  try{const walk=async(dir,pfad,acc)=>{for await(const [n,h] of dir.entries()){if(h.kind==='directory')await walk(h,pfad+n+'/',acc);else{const f=await h.getFile();acc[pfad.split('/')[0]||'(wurzel)']=(acc[pfad.split('/')[0]||'(wurzel)']||0)+f.size;acc.__dateien=(acc.__dateien||0)+1}}};const acc={};await walk(await navigator.storage.getDirectory(),'',acc);o.opfsBytes=acc}catch(e){o.opfsBytes='Fehler '+e}
  o.markerLs=gefLs;o.spion=window.__spion?JSON.parse(JSON.stringify(window.__spion)):null;return o})()`);
 return {send,evalJs,fev,fsid,mouse,key,tippe,knopf,mitte,rf,sleep,ev,fehler,warnungen,ladeSeite,messe,close:()=>ws.close()};
};
