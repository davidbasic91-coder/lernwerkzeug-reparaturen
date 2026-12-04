// nacht-par-a: Aufbau im echten Werkzeug (nach m1b/mess/lib.js): Server 9721, Chrome 9621, Import über die Befehlssuche, Klick «Original bearbeiten».
const {start}=require('./cdp.js');const fs=require('fs');const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B='/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-a/pa-lauf';
module.exports=async function setup(FILE,name){
 const T={};fs.rmSync(B+'/profil/'+name,{recursive:true,force:true,maxRetries:8,retryDelay:700});fs.mkdirSync(B+'/dl/'+name,{recursive:true});
 const c=await start(B+'/profil/'+name,9621,B+'/dl/'+name);const {send,evalJs,ev}=c;
 await send('Emulation.setDeviceMetricsOverride',{width:1900,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:true,flatten:true});
 await send('Page.navigate',{url:'http://127.0.0.1:9721/neu/index.html'});
 for(let i=0;i<120;i++){await sleep(500);try{if(await evalJs('typeof LW!=="undefined"&&!!LW.hoOriginal&&!!LW.hoQuelle&&!!(LW.hoBand&&LW.hoBand.master)'))break;}catch(e){}}
 await sleep(3000);
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const mouse=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});}};
 const KEYS={Enter:{code:'Enter',vk:13,text:'\r'},Escape:{code:'Escape',vk:27}};
 const key=async(k)=>{const d=KEYS[k];await send('Input.dispatchKeyEvent',{type:d.text?'keyDown':'rawKeyDown',key:k,code:d.code,windowsVirtualKeyCode:d.vk,text:d.text});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:d.code,windowsVirtualKeyCode:d.vk});};
 const tippe=async(s)=>{for(const ch of s){await send('Input.dispatchKeyEvent',{type:'keyDown',key:ch,text:ch,unmodifiedText:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});await sleep(15);}};
 const mitte=async(js)=>evalJs(`(()=>{const b=(${js});if(!b)return null;b.scrollIntoView&&b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 const klick=async(js,was)=>{const p=await mitte(js);if(!p)throw new Error('fehlt: '+(was||js));await mouse(p.x,p.y);await sleep(600);return p;};
 const knopf=async(text)=>klick(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(text)})`,'Knopf '+text);
 const toasts=()=>evalJs(`[...document.querySelectorAll('.lw-toast-text')].map(t=>t.textContent.trim())`);
 const fsid=()=>{const live=new Map();ev.forEach(e=>{if(e.method==='Target.attachedToTarget'&&e.params.targetInfo.type==='iframe')live.set(e.params.sessionId,1);else if(e.method==='Target.detachedFromTarget')live.delete(e.params.sessionId);});const l=[...live.keys()];return l.length?l[l.length-1]:null;};
 const fev=async(expr)=>{const s=fsid();if(!s)throw new Error('kein Frame');const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},s);if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result.value;};
 const rf=()=>evalJs(`(()=>{const e=document.querySelector('.lw-ho-rahmen'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
 const fehler=()=>ev.filter(e=>e.method==='Runtime.exceptionThrown'||(e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')).map(e=>(e.method+' '+JSON.stringify(e.params)).slice(0,400));
 const bereit=async()=>{for(let i=0;i<300;i++){await sleep(100);if(await evalJs('window.__bereit.length?1:0'))return true;}return false;};
 const W={c,send,evalJs,fev,fsid,mouse,key,tippe,knopf,klick,mitte,rf,sleep,toasts,ev,T,fehler,bereit,stop:c.stop,B};
 try{
  await evalJs(`window.__bereit=[];LW.an('ho-bereit',function(){window.__bereit.push(Date.now())});true`);
  await mouse(5,5);
  await klick(`[...document.querySelectorAll('button')].find(b=>/Befehle suchen/.test(b.textContent))`,'Befehle suchen');
  await tippe('HTML-Dossier übernehmen');await sleep(800);await key('Enter');
  let fc=null;for(let i=0;i<40&&!fc;i++){await sleep(250);fc=ev.find(e=>e.method==='Page.fileChooserOpened');}
  if(!fc)throw new Error('kein Dateidialog');
  await send('DOM.enable');
  await send('DOM.setFileInputFiles',{files:[FILE],backendNodeId:fc.params.backendNodeId});
  let ok=false;for(let i=0;i<600&&!ok;i++){await sleep(100);ok=await evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`);}
  if(!ok)throw new Error('Dialog «Original bearbeiten» erscheint nicht');
  await evalJs(`window.__bereit.length=0`);await knopf('Original bearbeiten');
  if(!await bereit())throw new Error('Ansicht nicht bereit; Toasts: '+JSON.stringify(await toasts()));
  await sleep(1500);
 }catch(e){W.setupFehler=e.message;try{W.setupToasts=await toasts();}catch(x){}}
 W.lade=async(sub)=>{const dir=B+'/dl/'+name+'/'+sub;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await knopf('HTML herunterladen');let vor='';for(let i=0;i<120;i++){await sleep(500);const alle=fs.readdirSync(dir);const l=alle.filter(x=>!x.endsWith('.crdownload'));if(l.length&&alle.length===l.length){const f=path.join(dir,l[0]);let g='';try{g=l[0]+':'+fs.statSync(f).size;}catch(e){continue;}if(g===vor)return f;vor=g;}}throw new Error('kein Download');};
 W.rueck=async(ziel)=>{let n=0;for(let i=0;i<12;i++){const q=await evalJs('LW.hoOriginal.quelle()');if(q===ziel)break;const dis=await evalJs(`(()=>{const b=document.querySelector('[data-ho=zurueck]');return !b||b.disabled||b.getAttribute('aria-disabled')==='true'})()`);if(dis)break;await evalJs('window.__bereit.length=0');await klick(`document.querySelector('[data-ho=zurueck]')`,'Rückgängig');n++;await bereit();await sleep(800);}return n;};
 return W;
};
