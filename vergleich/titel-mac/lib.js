// mac-titel: Aufbau im echten Werkzeug (Kopie von vergleich/timer/lib.js; Mac, Ports aus der Umgebung, Profil und Downloads unter b-titel-tmp). Import über die Befehlssuche «HTML-Dossier übernehmen», «Original bearbeiten».
const {start}=require('./cdp.js');const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function setup1(FILE,profilName,opt){opt=opt||{};
 const D=__dirname, T=process.env.TITEL_TMP, PORT=+process.env.TITEL_PORT, WEB=+process.env.TITEL_WEB;
 fs.rmSync(T+'/profil/'+profilName,{recursive:true,force:true});
 const c=await start(T+'/profil/'+profilName,PORT);const {send,evalJs,ev}=c;
 await send('Emulation.setDeviceMetricsOverride',{width:1900,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'try{delete window.showOpenFilePicker;delete window.showSaveFilePicker;delete window.showDirectoryPicker;}catch(e){}'});
 await send('Page.navigate',{url:'http://127.0.0.1:'+WEB+'/neu/index.html'});
 await sleep(9000);
 await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:T+'/dl'});
 if(opt.haken){const h=require('./haken.js');await evalJs(h.installiere());}
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const mouse=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});}};
 const KEYS={Enter:{code:'Enter',vk:13,text:'\r'},Escape:{code:'Escape',vk:27},Backspace:{code:'Backspace',vk:8},Delete:{code:'Delete',vk:46},ArrowLeft:{code:'ArrowLeft',vk:37},ArrowRight:{code:'ArrowRight',vk:39},End:{code:'End',vk:35},Home:{code:'Home',vk:36}};
 const key=async(k,mods=0)=>{const d=KEYS[k];await send('Input.dispatchKeyEvent',{type:d.text&&!mods?'keyDown':'rawKeyDown',key:k,code:d.code,windowsVirtualKeyCode:d.vk,text:mods?undefined:d.text,modifiers:mods});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:d.code,windowsVirtualKeyCode:d.vk,modifiers:mods});};
 const tippe=async(t)=>{for(const ch of t){await send('Input.dispatchKeyEvent',{type:'keyDown',key:ch,text:ch,unmodifiedText:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});await sleep(15);}};
 const cmdKey=async(ch,shift=false)=>{const code='Key'+ch.toUpperCase(),vk=ch.toUpperCase().charCodeAt(0),m=4|(shift?8:0);await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:ch,code,windowsVirtualKeyCode:vk,modifiers:m});await send('Input.dispatchKeyEvent',{type:'keyUp',key:ch,code,windowsVirtualKeyCode:vk,modifiers:m});};
 const mitte=async(js)=>evalJs(`(()=>{const b=(${js});if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 const knopf=async(text)=>{const p=await mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(text)})`);if(!p)throw new Error('Knopf fehlt: '+text);await mouse(p.x,p.y);return p;};
 const log=[];
 // 1. Befehlssuche öffnen (echter Klick), Befehl tippen, Enter
 await mouse(5,5);ev.length=0;
 const pk=await mitte(`[...document.querySelectorAll('button')].find(b=>/Befehle suchen/.test(b.textContent))`);await mouse(pk.x,pk.y);await sleep(800);
 await tippe('HTML-Dossier übernehmen');await sleep(800);
 log.push({befehlssuche:await evalJs(`[...document.querySelectorAll('[role=option],li')].filter(x=>x.offsetParent).map(x=>x.textContent.trim().slice(0,60)).slice(0,5)`)});
 await key('Enter');
 let fc=null;for(let i=0;i<40&&!fc;i++){await sleep(250);fc=ev.find(e=>e.method==='Page.fileChooserOpened'&&e.params.backendNodeId);}
 if(!fc)throw new Error('kein Dateidialog');
 await send('DOM.enable');
 await send('DOM.setFileInputFiles',{files:[FILE],backendNodeId:fc.params.backendNodeId});
 await sleep(2500);
 const knoepfe=await evalJs(`[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()).filter(t=>/Original|Bausteine|Abbrechen|Frei/.test(t))`);
 log.push({dialog:knoepfe});
 await knopf('Original bearbeiten');
 for(let i=0;i<60;i++){await sleep(500);if(await evalJs(`!!document.querySelector('.lw-ho-rahmen')`))break;}
 await sleep(6000);
 const fsid=()=>{const live=new Map();ev.forEach(e=>{if(e.method==='Target.attachedToTarget'&&e.params.targetInfo.type==='iframe')live.set(e.params.sessionId,1);else if(e.method==='Target.detachedFromTarget')live.delete(e.params.sessionId);});const l=[...live.keys()];return l.length?l[l.length-1]:null;};
 const fev=async(expr)=>{const s=fsid();const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},s);if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result.value;};
 const rf=()=>evalJs(`(()=>{const e=document.querySelector('.lw-ho-rahmen'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
 const shot=async(name)=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(D+'/bilder/'+name+'.png',Buffer.from(r.data,'base64'));};
 const toasts=()=>evalJs(`[...document.querySelectorAll('.lw-toast-text')].map(t=>t.textContent.trim())`);
 return {c,send,evalJs,fev,fsid,mouse,key,tippe,cmdKey,knopf,mitte,rf,shot,sleep,toasts,ev,log,stop:c.stop};
};

const {execSync}=require('child_process');
module.exports=async function setup(FILE,profilName,opt){
 let letzter;
 for(let i=0;i<4;i++){
  try{return await setup1(FILE,profilName,opt);}catch(e){letzter=e;console.error('SETUP-VERSUCH',i+1,e.message.slice(0,120));try{execSync('pkill -f "user-data-dir='+process.env.TITEL_TMP+'/profil/'+profilName+'"');}catch(x){}await new Promise(r=>setTimeout(r,3000));}
 }
 throw letzter;
};
