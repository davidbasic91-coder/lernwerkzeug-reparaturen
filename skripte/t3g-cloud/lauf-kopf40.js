// Browserbeleg Block 16/17 (35p-g, nacht-band-g). Chrome 9861 (eigenes Profil t3g/profil), Server 9851 (t3/lw), Downloads t3g/dl, Bilder t3g/bilder.
// Dateien: Kopien in t3g/dateien (aus m1b/dateien). Aufruf: node lauf-g.js
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const G=__dirname, LWD='/tmp/claude-0/s/114070685768/scratchpad/wt/band';
const CHROME='/usr/bin/google-chrome';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const aus=[]; const log=(k,v)=>{aus.push([k,v]);console.log(k, typeof v==='string'?v:JSON.stringify(v).slice(0,700));};
const warte=ms=>new Promise(r=>setTimeout(r,ms));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.otf':'font/otf','.aff':'text/plain','.dic':'text/plain'};
(async()=>{
  const srv=http.createServer((q,r)=>{const p=path.join(LWD,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(LWD)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
  await new Promise((ok,nein)=>{srv.once('error',nein);srv.listen(9851,'127.0.0.1',ok);});
  const ch=spawn(CHROME,['--headless=new','--user-data-dir='+path.join(G,'profil'),'--remote-debugging-port=9861','--no-first-run','--no-sandbox','--use-mock-keychain','--password-store=basic','about:blank'],{stdio:'ignore'});
  let list,tries=0;while(tries++<80){try{list=await (await fetch('http://127.0.0.1:9861/json')).json();if(list.find(x=>x.type==='page'))break;}catch(e){}await warte(250);}
  const pg=list.find(x=>x.type==='page'); const ws=new WebSocket(pg.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};const konsole=[];const kind=[];
  const sendS=(method,params={},sessionId)=>new Promise((res,rej)=>{const i=++id;pend[i]=d=>d.error?rej(new Error(method+' '+JSON.stringify(d.error))):res(d.result);ws.send(JSON.stringify(sessionId?{id:i,method,params,sessionId}:{id:i,method,params}));});
  const send=(m,p)=>sendS(m,p||{});
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}
    else if(d.method==='Target.attachedToTarget'){if(d.params.targetInfo.type==='iframe'){const s2=d.params.sessionId;kind.push({sid:s2});sendS('Runtime.enable',{},s2).catch(()=>{});sendS('Page.enable',{},s2).catch(()=>{});sendS('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true},s2).catch(()=>{});}}
    else if(d.method==='Target.detachedFromTarget'){const k=kind.findIndex(x=>x.sid===d.params.sessionId);if(k>=0)kind.splice(k,1);}
    else if(d.method==='Runtime.exceptionThrown')konsole.push('Ausnahme: '+((d.params.exceptionDetails.exception&&d.params.exceptionDetails.exception.description)||d.params.exceptionDetails.text).slice(0,300));
    else if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')konsole.push('error: '+d.params.args.map(x=>x.value!==undefined?String(x.value):(x.description||'')).join(' ').slice(0,300));};
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:120000});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result.value;};
  const bild=async(name)=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(G,'bilder',name),Buffer.from(r.data,'base64'));return r.data;};
  const maus=async(type,x,y,o)=>send('Input.dispatchMouseEvent',Object.assign({type,x,y,button:'left',clickCount:1},o||{}));
  const klick=async(x,y,o)=>{await maus('mouseMoved',x,y,o);await maus('mousePressed',x,y,Object.assign({buttons:1},o||{}));await maus('mouseReleased',x,y,o);};
  const zieh=async(x0,y0,x1,y1,o)=>{await maus('mouseMoved',x0,y0,o);await maus('mousePressed',x0,y0,Object.assign({buttons:1},o||{}));for(let k=1;k<=10;k++){await maus('mouseMoved',x0+(x1-x0)*k/10,y0+(y1-y0)*k/10,Object.assign({buttons:1},o||{}));await warte(25);}await maus('mouseReleased',x1,y1,o);};
  /* Rahmen: im Baum (gleicher Prozess) oder als eigenes Ziel */
  const rahmenSitz=async()=>{const tr=await send('Page.getFrameTree');const fk=(tr.frameTree.childFrames||[]).map(c=>c.frame).pop();if(fk)return {sid:undefined,frameId:fk.id};const k=kind[kind.length-1];if(!k)throw new Error('kein Rahmen');const t2=await sendS('Page.getFrameTree',{},k.sid);return {sid:k.sid,frameId:t2.frameTree.frame.id};};
  const fev=async e=>{const s=await rahmenSitz();const welt=await sendS('Page.createIsolatedWorld',{frameId:s.frameId,worldName:'messen'},s.sid);const r=await sendS('Runtime.evaluate',{expression:e,contextId:welt.executionContextId,returnByValue:true,awaitPromise:true},s.sid);if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,400));return r.result.value;};
  /* Ebene <lw-anzeige> (geschlossener Shadow-Root) über DOM.getDocument pierce zählen */
  const ebene=async()=>{
    const z={host:0,raster:0,grund:0,hl:0,hlZu:0,linO:0,linL:0,em:0,mk:0,zeichen:{},rasterGroesse:'',grundGroesse:'',hlPos:[]};
    const lauf=(n,inHost)=>{if(!n)return;const at={};for(let i=0;n.attributes&&i<n.attributes.length;i+=2)at[n.attributes[i]]=n.attributes[i+1];
      if(n.localName==='lw-anzeige'){z.host++;inHost=true;}
      if(inHost&&at.class){const c=' '+at.class+' ';
        if(/ raster /.test(c)){z.raster++;z.rasterGroesse=(/background-size:([^;]+)/.exec(at.style||'')||[])[1]||'';}
        if(/ grund /.test(c)){z.grund++;z.grundGroesse=(/background-size:([^;]+)/.exec(at.style||'')||[])[1]||'';}
        if(/ hl /.test(c)){z.hl++;if(/ zu /.test(c))z.hlZu++;z.hlPos.push((at['data-achse']||'')+':'+((/(left|top):([\d.]+)px/.exec(at.style||'')||[])[2]||''));}
        if(/ lin o /.test(c))z.linO++; if(/ lin l /.test(c))z.linL++; if(/ em /.test(c))z.em++;
        if(/ mk /.test(c)){z.mk++;const t=(n.children||[]).map(k=>k.nodeValue||'').join('');z.zeichen[t]=(z.zeichen[t]||0)+1;}}
      (n.children||[]).forEach(k=>lauf(k,inHost));(n.shadowRoots||[]).forEach(k=>lauf(k,inHost));if(n.contentDocument)lauf(n.contentDocument,inHost);};
    const d=await send('DOM.getDocument',{depth:-1,pierce:true});lauf(d.root,false);
    if(!z.host&&kind.length){const s=kind[kind.length-1];const d2=await sendS('DOM.getDocument',{depth:-1,pierce:true},s.sid);lauf(d2.root,false);}
    return z;};
  const dlOrdner=path.join(G,'dl');
  const dl=async()=>{const vor=new Set(fs.readdirSync(dlOrdner));const k=await ev('(function(){var b=[].slice.call(LW.hoOriginal.huelle().querySelectorAll("button")).filter(function(x){return /HTML herunterladen/.test(x.textContent);})[0];if(!b)return false;b.click();return true;})()');if(!k)return null;for(let i=0;i<80;i++){await warte(150);const neu=fs.readdirSync(dlOrdner).filter(f=>!vor.has(f)&&!/crdownload$/.test(f));if(neu.length){await warte(200);const b=fs.readFileSync(path.join(dlOrdner,neu[0]));return {datei:neu[0],sha:sha(b),text:b.toString('utf8')};}}return null;};
  const rahmen=async()=>ev('(function(){var f=LW.hoOriginal.huelle().querySelector(".lw-ho-buehne iframe");var r=f.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,z:LW.hoBand.zoom||1};})()');
  const fuehre=async(bid,arg)=>ev(`Promise.resolve(LW.fuehreAus(${JSON.stringify(bid)}${arg!==undefined?','+JSON.stringify(arg):''})).then(function(x){return x===undefined?null:(typeof x==="object"?JSON.stringify(x):x);})`);
  const gedrueckt=async bid=>ev(`(function(){var d=LW.hoBand.BEF[${JSON.stringify(bid)}];return d&&d.gedrueckt?!!d.gedrueckt():null;})()`);
  const stand=async()=>ev('LW.hoOriginal.verlaufStand()');
  const oeffne=async(name,text)=>{
    await send('Page.navigate',{url:'http://127.0.0.1:9851/neu/index.html'});await warte(1500);
    return ev(`(async function(){var w=function(f,ms){return new Promise(function(r){var t0=Date.now();(function x(){var v=f();if(v||Date.now()-t0>(ms||20000))r(v);else setTimeout(x,25);})();});};
      await w(function(){return window.LW&&LW.befehle&&LW.befehle["import.html"]&&LW.hoOriginal&&LW.hoBand&&LW.hoBand.anzeige;},30000);
      if(LW.hoWeb&&LW.hoWeb.moeglich)LW.hoWeb.moeglich=function(){return false;};var ein=null,alt=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==="file"){ein=this;return;}return alt.apply(this,arguments);};
      LW.fuehreAus("import.html");HTMLInputElement.prototype.click=alt;if(!ein)return "keine Eingabe";
      var dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(text)}],${JSON.stringify(name)},{type:"text/html"}));ein.files=dt.files;ein.dispatchEvent(new Event("change"));
      var d=await w(function(){return document.querySelector("#lw-dialoge .lw-dialog-fuss button.lw-knopf--haupt");});if(!d)return "kein Dialog";d.click();
      await w(function(){return LW.hoOriginal.offen()&&LW.hoOriginal.huelle()&&LW.hoOriginal.analyse();},20000);
      await new Promise(function(r){setTimeout(r,2500);});
      return {offen:!!LW.hoOriginal.offen(),gleich:LW.hoOriginal.quelle()===${JSON.stringify(text)}};})()`);};
  const pruefDl=async(k,soll)=>{const d=await dl();log(k,{datei:d&&d.datei,sha:d&&d.sha.slice(0,16),gleich:!!d&&d.sha===soll});return d;};
  try{
    await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
    await send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:dlOrdner,eventsEnabled:true});
    await send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
    const N='lzk210-lernende.html', B=fs.readFileSync(path.join(G,'dateien',N)), T=B.toString('utf8'), S=sha(B);
    await send('Page.navigate',{url:'http://127.0.0.1:9851/neu/index.html'});await warte(2500);
    await ev('(function(){Object.keys(localStorage).filter(function(k){return /lw1-ui:/.test(k)&&/absatz|ho-/.test(k);}).forEach(function(k){localStorage.removeItem(k);});try{if(LW.absatzmarken&&LW.absatzmarken.an())LW.fuehreAus("ansicht.absatzmarken");}catch(e){}return 1;})()');
    const poll=async(f,ok,ms)=>{const t0=Date.now();let v;while(Date.now()-t0<(ms||30000)){v=await f();if(ok(v))return v;await warte(400);}return v;};
    log('geöffnet',await oeffne(N,T));
    const marken=async(an)=>{const e=await poll(ebene,z=>an?z.mk>0:z.mk===0);return {marken:e.mk,zeichen:e.zeichen};};
    const taste=async(mod,key,code,vk)=>{const o={key,code,windowsVirtualKeyCode:vk,modifiers:mod};await send('Input.dispatchKeyEvent',Object.assign({type:'rawKeyDown'},o));await send('Input.dispatchKeyEvent',Object.assign({type:'keyUp'},o));};
    const snap=()=>ev('(function(){var h=LW.hoOriginal.huelle();var f=h.querySelector(".lw-ho-buehne iframe");var out=[];var e=f;while(e&&e!==document.body){var p=e.parentNode;if(!p)break;[].forEach.call(p.children,function(c){var r=c.getBoundingClientRect();out.push([c.tagName+"."+String(c.className).slice(0,50)+(c.id?"#"+c.id:""),Math.round(r.top),Math.round(r.height),getComputedStyle(c).position,getComputedStyle(c).display]);});e=p;}return JSON.stringify(out);})()');
    log('Kopf vorher',await ev('(function(){var k=LW.hoOriginal.huelle().querySelector(".lw-ho-kopf");return JSON.stringify({w:k.getBoundingClientRect().width,kinder:[].map.call(k.children,function(c){var r=c.getBoundingClientRect();return [c.tagName+"."+String(c.className).slice(0,40),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),(c.textContent||"").slice(0,60)];})});})()'));
    const s0=JSON.parse(await snap());
    await fuehre('hilfslinie.neu',{achse:'x',pos:30,seite:await ev('LW.hoBand.anzeige.seiten(LW.hoOriginal.analyse())[0]')}); await warte(1500);
    const s1=JSON.parse(await snap());
    const m=new Map(s0.map(x=>[x[0],x])); const diff=[];
    for(const x of s1){const y=m.get(x[0]); if(!y)diff.push(['NEU',x]); else if(y[1]!==x[1]||y[2]!==x[2])diff.push(['GEÄNDERT',y,x]);}
    log('Diff',diff);
    log('Kopf',await ev('(function(){var k=LW.hoOriginal.huelle().querySelector(".lw-ho-kopf");var cs=getComputedStyle(k);return JSON.stringify({w:k.getBoundingClientRect().width,flexWrap:cs.flexWrap,kinder:[].map.call(k.children,function(c){var r=c.getBoundingClientRect();return [c.tagName+"."+String(c.className).slice(0,40),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),(c.textContent||"").slice(0,60)];})});})()'));
    log('Z Konsole',konsole.slice(0,10));
  }catch(err){log('ABBRUCH',String(err&&err.stack||err));}
  finally{fs.writeFileSync(path.join(G,'ergebnis-c8.json'),JSON.stringify(aus,null,1));try{await send('Browser.close');}catch(e){}try{ch.kill();}catch(e){}srv.close();process.exit(0);}
})();
