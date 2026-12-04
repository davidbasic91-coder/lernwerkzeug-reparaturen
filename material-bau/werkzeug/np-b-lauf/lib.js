// Browserlauf nacht-par-b: Chrome Port 9631 (eigenes Profil, ohne Site-Isolation-Flags), Server 9731, Downloads pb-lauf/dl. Nur Kopien aus m1b/dateien.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const L=__dirname, ARB=process.env.PB_ARBEIT||'/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-b', LWD=path.join(L,'..','..','..'), KOPIEN=path.join(ARB,'dateien'), DL=path.join(ARB,'dl'), BILDER=path.join(ARB,'bilder'); // Cloud: Worktree-Wurzel wird bedient, Kopien/Downloads im Arbeitsordner
const CHROME=process.env.PB_CHROME||'/usr/bin/google-chrome';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const warte=ms=>new Promise(r=>setTimeout(r,ms));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.otf':'font/otf','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
[DL,BILDER].forEach(d=>fs.mkdirSync(d,{recursive:true}));
exports.start=async function(){
  const srv=http.createServer((q,r)=>{const p=path.join(LWD,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(LWD)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
  await new Promise((ok,nein)=>{srv.once('error',nein);srv.listen(9731,'127.0.0.1',ok);});
  const ch=spawn(CHROME,['--headless=new','--no-sandbox','--user-data-dir='+path.join(ARB,'profil'),'--remote-debugging-port=9631','--no-first-run','--use-mock-keychain','--password-store=basic','about:blank'],{stdio:'ignore'});
  let list,tries=0;while(tries++<80){try{list=await (await fetch('http://127.0.0.1:9631/json')).json();if(list.find(x=>x.type==='page'))break;}catch(e){}await warte(250);}
  const pg=list.find(x=>x.type==='page'); const ws=new WebSocket(pg.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};const konsole=[];const kind=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}
    else if(d.method==='Target.attachedToTarget'){if(d.params.targetInfo.type==='iframe'){kind.push({sid:d.params.sessionId,url:d.params.targetInfo.url});const s2=d.params.sessionId;sendS('Runtime.enable',{},s2).catch(()=>{});sendS('Page.enable',{},s2).catch(()=>{});}}
    else if(d.method==='Target.detachedFromTarget'){const k=kind.findIndex(x=>x.sid===d.params.sessionId);if(k>=0)kind.splice(k,1);}
    else if(d.method==='Runtime.exceptionThrown')konsole.push('Ausnahme: '+((d.params.exceptionDetails.exception&&d.params.exceptionDetails.exception.description)||d.params.exceptionDetails.text).slice(0,300));
    else if(d.method==='Runtime.consoleAPICalled'&&(d.params.type==='error'))konsole.push('error: '+d.params.args.map(x=>x.value!==undefined?String(x.value):(x.description||'')).join(' ').slice(0,300));};
  const sendS=(method,params={},sessionId)=>new Promise((res,rej)=>{const i=++id;pend[i]=d=>d.error?rej(new Error(method+' '+JSON.stringify(d.error))):res(d.result);ws.send(JSON.stringify(sessionId?{id:i,method,params,sessionId}:{id:i,method,params}));});
  const send=(m,p)=>sendS(m,p);
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:120000});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');
  await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
  await send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:DL,eventsEnabled:true});
  await send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:9731/neu/index.html'});
  await ev(`new Promise(function(r){var t0=Date.now();(function x(){if((window.LW&&LW.befehle&&LW.befehle["import.html"]&&LW.hoOriginal&&LW.hoBand&&LW.hoPB)||Date.now()-t0>30000)r(1);else setTimeout(x,50);})();})`);
  /* Rahmen: zuerst als eigenes Ziel (Target.setAutoAttach, flatten), sonst über den Rahmenbaum der Seite (gleicher Prozess) */
  const weg={art:null};
  const fev=async e=>{let welt,sid;const k=kind[kind.length-1];
    if(k){sid=k.sid;const t2=await sendS('Page.getFrameTree',{},sid);welt=await sendS('Page.createIsolatedWorld',{frameId:t2.frameTree.frame.id,worldName:'pb'},sid);weg.art='Target (eigener Prozess, flatten)';}
    else{const tr=await send('Page.getFrameTree');const fk=(tr.frameTree.childFrames||[]).map(c=>c.frame).pop();if(!fk)throw new Error('kein Rahmen');welt=await send('Page.createIsolatedWorld',{frameId:fk.id,worldName:'pb'});weg.art='Rahmenbaum der Seite (Target.setAutoAttach meldet kein eigenes Ziel)';}
    const r=await sendS('Runtime.evaluate',{expression:e,contextId:welt.executionContextId,returnByValue:true,awaitPromise:true},sid);if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,400));return r.result.value;};
  const rahmen=async()=>ev(`(function(){var f=LW.hoOriginal.huelle().querySelector(".lw-ho-buehne iframe");var r=f.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};})()`);
  /* Maus: Input.dispatchMouseEvent. Im Rahmen-Ziel, wenn es eins gibt (Koordinaten im Rahmen), sonst an der Seite (Koordinaten + Lage des Rahmens) */
  const maus=async(type,x,y,o)=>{const k=kind[kind.length-1];const p=Object.assign({type,x,y,button:type==='mouseMoved'&&!(o&&o.buttons)?'none':'left',clickCount:1},o||{});
    if(k)return sendS('Input.dispatchMouseEvent',p,k.sid);const f=await rahmen();p.x=x+f.x;p.y=y+f.y;return send('Input.dispatchMouseEvent',p);};
  const klick=async(x,y,n,o)=>{await maus('mouseMoved',x,y,o);await maus('mousePressed',x,y,Object.assign({clickCount:n||1},o||{}));await maus('mouseReleased',x,y,Object.assign({clickCount:n||1},o||{}));};
  const ziehe=async(x0,y0,x1,y1,o)=>{o=o||{};await maus('mouseMoved',x0,y0,o.mod);await maus('mousePressed',x0,y0,o.mod);const n=o.schritte||12;for(let k=1;k<=n;k++){await maus('mouseMoved',x0+(x1-x0)*k/n,y0+(y1-y0)*k/n,Object.assign({buttons:1},o.mod||{}));await warte(25);if(o.mitte&&k===n-1)await o.mitte();}await maus('mouseReleased',x1,y1,o.mod);};
  const taste=async(key,code,text,sid)=>{const k=kind[kind.length-1];const s=k?k.sid:undefined;const p={type:'keyDown',key,code,windowsVirtualKeyCode:{Enter:13,Escape:27,' ':32}[key]||0};if(text)p.text=text;await sendS('Input.dispatchKeyEvent',p,s);await sendS('Input.dispatchKeyEvent',{type:'keyUp',key,code},s);};
  const tippe=async t=>{for(const z of t){if(z===' ')await taste(' ','Space',' ');else{const k=kind[kind.length-1];await sendS('Input.dispatchKeyEvent',{type:'keyDown',key:z,text:z},k?k.sid:undefined);await sendS('Input.dispatchKeyEvent',{type:'keyUp',key:z},k?k.sid:undefined);}await warte(30);}};
  const bild=async(name)=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(BILDER,name),Buffer.from(r.data,'base64'));};
  const ruhe=async(ms)=>{await warte(ms||600);await ev(`new Promise(function(r){var t0=Date.now();(function x(){var s=LW.hoOriginal.verlaufStand&&LW.hoOriginal.verlaufStand();if(Date.now()-t0>8000||(LW.hoOriginal.analyse()&&!document.querySelector(".lw-ho-laedt")))r(1);else setTimeout(x,50);})();})`);await warte(300);};
  /* Öffnen über «HTML öffnen» (Dateiauswahl abgefangen, Inhalt als Datei) */
  const oeffne=async(name,text)=>{text=text==null?fs.readFileSync(path.join(KOPIEN,name),'utf8'):text;
    const r=await ev(`(async function(){var w=function(f,ms){return new Promise(function(r){var t0=Date.now();(function x(){var v=f();if(v||Date.now()-t0>(ms||20000))r(v);else setTimeout(x,25);})();});};
      if(LW.hoOriginal.offen()&&LW.hoOriginal.schliessen){try{await Promise.resolve(LW.hoOriginal.schliessen(true));}catch(e){}}
      try{localStorage.clear();}catch(e){}   /* Messlauf: der Browser-Speicher (5 MB) füllt sich sonst mit den Kopien früherer Öffnungen */
      var ein=null,alt=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==="file"){ein=this;return;}return alt.apply(this,arguments);};
      LW.fuehreAus("import.html");HTMLInputElement.prototype.click=alt;if(!ein)return "keine Eingabe";
      var dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(text)}],${JSON.stringify(name)},{type:"text/html"}));ein.files=dt.files;ein.dispatchEvent(new Event("change"));
      for(var i=0;i<3;i++){var dl=await w(function(){return document.querySelector("#lw-dialoge .lw-dialog-fuss button.lw-knopf--haupt");},4000);if(!dl)break;dl.click();await new Promise(function(r){setTimeout(r,300);});}
      window.__bereit=0;LW.an("ho-bereit",function(){window.__bereit++;});
      await w(function(){return LW.hoOriginal.offen()&&LW.hoOriginal.huelle()&&LW.hoOriginal.analyse()&&LW.hoOriginal.quelle()===${JSON.stringify(text)};},20000);
      await new Promise(function(r){setTimeout(r,2500);});
      return {gleich:LW.hoOriginal.quelle()===${JSON.stringify(text)},bauart:LW.hoOriginal.bauart(LW.hoOriginal.analyse())};})()`);
    return r;};
  const dlSha=async()=>{const vor=new Set(fs.readdirSync(DL));const k=await ev('(function(){var b=[].slice.call(LW.hoOriginal.huelle().querySelectorAll("button")).filter(function(x){return /HTML herunterladen/.test(x.textContent);})[0];if(!b)return false;b.click();return true;})()');if(!k)return null;
    for(let i=0;i<80;i++){await warte(150);const neu=fs.readdirSync(DL).filter(f=>!vor.has(f)&&!/crdownload$/.test(f));if(neu.length){await warte(400);const n2=fs.readdirSync(DL).filter(f=>!vor.has(f)&&!/crdownload$/.test(f));for(const f of n2){try{const b=fs.readFileSync(path.join(DL,f));if(b.length)return {datei:f,sha:sha(b),text:b.toString('utf8')};}catch(e){}}}}return null;};
  const ende=async()=>{try{ws.close();}catch(e){}ch.kill('SIGTERM');srv.close();await warte(800);};
  return {ev,fev,send,sendS,maus,klick,ziehe,taste,tippe,bild,ruhe,oeffne,dlSha,rahmen,ende,konsole,kind,weg,sha,warte,KOPIEN,DL};
};
