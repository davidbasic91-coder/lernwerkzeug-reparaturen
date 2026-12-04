// Browserbeleg Block 16/17 (35p-g, nacht-band-g). Chrome 9861 (eigenes Profil t3g/profil), Server 9851 (t3/lw), Downloads t3g/dl, Bilder t3g/bilder.
// Dateien: Kopien in t3g/dateien (aus m1b/dateien). Aufruf: node lauf-g.js
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const G=__dirname, LWD='/tmp/claude-0/s/114070685768/scratchpad/wt/band';
const CHROME='/usr/bin/google-chrome';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const aus=[]; const log=(k,v)=>{aus.push([k,v]);console.log(k, typeof v==='string'?v:JSON.stringify(v).slice(0,1800));};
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
    await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');
    { const o0=ws.onmessage; ws.onmessage=m=>{ try{ const d=JSON.parse(m.data); if(d.method==='Page.javascriptDialogOpening'){ log('beforeunload-Dialog (Browser fragt vor dem Neuladen, nach echter Mausgeste), bestätigt',String(d.params.type)); send('Page.handleJavaScriptDialog',{accept:true}).catch(()=>{}); } }catch(e){} o0(m); }; }await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
    await send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:dlOrdner,eventsEnabled:true});
    await send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
    const rd=n=>{const b=fs.readFileSync(path.join(G,'dateien',n));return {n,b,t:b.toString('utf8'),s:sha(b)};};
    const L=rd('lzk210-lernende.html'), Z=rd('zf-ls105.html'); const M=96/25.4;
    log('Dateien',{lzk210:L.s.slice(0,16),zf:Z.s.slice(0,16)});
    await send('Page.navigate',{url:'http://127.0.0.1:9851/neu/index.html'});await warte(2500);
    const reset=()=>ev('(function(){Object.keys(localStorage).filter(function(k){return /lw1-ui:ho-/.test(k);}).forEach(function(k){localStorage.removeItem(k);});return 1;})()');
    await reset();
    const poll=async(f,ok,ms)=>{const t0=Date.now();let v;while(Date.now()-t0<(ms||30000)){v=await f();if(ok(v))return v;await warte(400);}return v;};
    const perQ=q=>`(function(){var l=document.querySelectorAll("*");for(var i=0;i<l.length;i++){var a=l[i].attributes;for(var j=0;j<a.length;j++)if(/^data-lw-q-/.test(a[j].name)&&a[j].value===String(${q}))return l[i];}return null;})()`;
    const lageQ=async q=>fev(`(function(){var e=${perQ(q)};if(!e)return null;var s=e.closest("div.page,section.page");var b=e.getBoundingClientRect(),r=s?s.getBoundingClientRect():{left:0,top:0};var MM=96/25.4;return {l_mm:Math.round((b.left-r.left)/MM*100)/100,o_mm:Math.round((b.top-r.top)/MM*100)/100};})()`);
    const attrHl=async sq=>ev(`LW.hoBand.rein.attr(LW.hoOriginal.analyse(),${sq},"data-lw-hilfslinien")`);
    const tab=[];
    const undoEins=async()=>{await ev('LW.hoOriginal.rueckgaengig();1');await warte(1200);};
    const undoAlle=async()=>{let n=0;while(n<40&&(await stand()).rueck>0){await undoEins();n++;}return n;};
    const sqErste=()=>ev('LW.hoBand.anzeige.seiten(LW.hoOriginal.analyse())[0]');
    /* Ein ID-Lauf. vor: Vorbereitung nach dem Öffnen (Funktion, gibt sq zurück oder nichts); tun: der Schritt; mess: Wirkung messen (mit Warten); reopen: gleiche Messung nach Neuöffnen; persist: ändert der Schritt die Datei? */
    const NUR=(process.env.NUR||'').split(',').filter(Boolean);
    const idLauf=async(id,D,o)=>{ if(NUR.length&&NUR.indexOf(id)<0)return;
      const rec={id,datei:D.n};
      try{
        await oeffne(D.n,D.t); if(o.vor)await o.vor();
        const dv=await dl(); rec.sha_vor=dv.sha.slice(0,12); rec.vor_gleich_orig=(dv.sha===D.s);
        const stV=await stand(); rec.rueck_vor=stV.rueck;
        const r=await o.tun(); rec.rueckgabe=r;
        await warte(900); rec.wirkung=await o.mess();
        const st=await stand(); rec.schritt=st.rueck-stV.rueck; rec.letzter=st.letzter;
        const dn=await dl(); rec.sha_nach=dn.sha.slice(0,12); rec.nach_gleich_orig=(dn.sha===D.s); rec.nach_gleich_vor=(dn.sha===dv.sha);
        if(o.nachMess)rec.nachMess=await o.nachMess(dn.text,D);
        if(o.persist){
          if(rec.schritt>0){await undoEins(); const d1=await dl(); rec.undo1_gleich_vor=(d1.sha===dv.sha);}
          const n=await undoAlle(); const d2=await dl(); rec.undo_alle=n; rec.undo_gleich_orig=(d2.sha===D.s);
          await oeffne(D.n,dn.text); await warte(800); rec.reopen=await o.mess();
          if(o.reopenAus)await o.reopenAus();
        } else {
          await o.aus(); await warte(900); rec.aus=await o.mess(true); const d3=await dl(); rec.aus_gleich_vor=(d3.sha===dv.sha);
          rec.undo_alle=await undoAlle(); const d4=await dl(); rec.undo_gleich_orig=(d4.sha===D.s);
          if(!o.panel)await o.tun();
          await oeffne(D.n,dn.text); await warte(800);
          rec.reopen_vor_befehl=await o.mess();
          if(o.panel){await o.tun(); await warte(900);}
          rec.reopen_an=await o.mess();
          await o.aus();
        }
        rec.ok=true;
      }catch(e){rec.fehler=String(e&&e.message||e).slice(0,300);}
      tab.push(rec);log('ID '+id,rec);
    };
    const ebenePoll=(pred)=>poll(ebene,pred,30000);
    /* ---- Hilfslinien (Datei ändernd) ---- */
    let SQ;
    const zweiLinien=async()=>{SQ=await sqErste();await fuehre('hilfslinie.neu',{achse:'x',pos:30,seite:SQ});await warte(900);await fuehre('hilfslinie.neu',{achse:'y',pos:60,seite:SQ});await warte(900);};
    await idLauf('hilfslinie.neu',L,{persist:true,vor:async()=>{SQ=await sqErste();},tun:()=>fuehre('hilfslinie.neu',{achse:'x',pos:30,seite:SQ}),
      mess:async()=>{const e=await ebenePoll(z=>z.hl>=1);return {marker:await attrHl(SQ),hl:e.hl,lagen:e.hlPos,erwartet_px:Math.round(30*M*10)/10};}});
    await idLauf('hilfslinie.setze',L,{persist:true,vor:zweiLinien,tun:()=>fuehre('hilfslinie.setze',{seite:SQ,i:0,pos:45}),
      mess:async()=>{const e=await ebenePoll(z=>z.hl>=2);return {marker:await attrHl(SQ),lagen:e.hlPos,erwartet_px:Math.round(45*M*10)/10};}});
    await idLauf('hilfslinie.loeschen',L,{persist:true,vor:zweiLinien,tun:()=>fuehre('hilfslinie.loeschen',{seite:SQ,i:0}),
      mess:async()=>{const e=await ebenePoll(z=>z.hl<=1);return {marker:await attrHl(SQ),hl:e.hl};}});
    await idLauf('hilfslinien.loeschen',L,{persist:true,vor:zweiLinien,tun:()=>fuehre('hilfslinien.loeschen',{seite:SQ}),
      mess:async()=>{const e=await ebenePoll(z=>z.hl===0);return {marker:await attrHl(SQ),hl:e.hl};}});
    /* ---- Einstellungen (Datei ändernd, Raster/Grundlinie sichtbar nötig) ---- */
    await idLauf('raster.einstellen',L,{persist:true,vor:async()=>{await fuehre('raster.zeigen');await warte(900);},tun:()=>fuehre('raster.einstellen',{abstand:5}),
      mess:async()=>{const e=await ebenePoll(z=>/^18\.8/.test(z.rasterGroesse));return {raster:e.raster,groesse:e.rasterGroesse,soll_px:18.898};},reopenAus:()=>fuehre('raster.zeigen')});
    await idLauf('grundlinie.einstellen',L,{persist:true,vor:async()=>{await fuehre('grundlinie.zeigen');await warte(900);},tun:()=>fuehre('grundlinie.einstellen',{abstand:14}),
      mess:async()=>{const e=await ebenePoll(z=>/18\.66/.test(z.grundGroesse));return {grund:e.grund,groesse:e.grundGroesse,soll_px:18.667};},reopenAus:()=>fuehre('grundlinie.zeigen')});
    /* ---- Ansichtsschalter (Datei unverändert) ---- */
    const sch=(id,pred,extra)=>idLauf(id,extra&&extra.D||L,Object.assign({persist:false,tun:()=>fuehre(id),aus:()=>fuehre(id)},extra));
    await sch('raster.zeigen',0,{mess:async(aus)=>{const e=await ebenePoll(z=>aus?z.raster===0:z.raster>0);return {raster:e.raster,groesse:e.rasterGroesse};}});
    await sch('grundlinie.zeigen',0,{mess:async(aus)=>{const e=await ebenePoll(z=>aus?z.grund===0:z.grund>0);return {grund:e.grund,groesse:e.grundGroesse};}});
    await sch('lineal.zeigen',0,{mess:async(aus)=>{const e=await ebenePoll(z=>aus?z.linO===0:z.linO>0);return {oben:e.linO,links:e.linL};}});
    await sch('ansicht.absatzmarken',0,{mess:async(aus)=>{const e=await ebenePoll(z=>aus?z.mk===0:z.mk>0);return {marken:e.mk,zeichen:e.zeichen};}});
    await sch('sprache.wellen',0,{mess:async(aus)=>{const n=await poll(()=>fev('CSS.highlights.has("lw-wellen-ho")?CSS.highlights.get("lw-wellen-ho").size:0'),v=>aus?v===0:v>0,60000);return {bereiche:n};}});
    await sch('hilfslinien.zeigen',0,{vor:zweiLinien,mess:async(aus)=>{const e=await ebenePoll(z=>aus?z.hl>=2:z.hl===0);return {hl:e.hl};}});
    await sch('hilfslinien.sperren',0,{vor:zweiLinien,mess:async(aus)=>{const e=await ebenePoll(z=>aus?z.hlZu===0:z.hlZu>=2);return {gesperrt:e.hlZu,von:e.hl};}});
    await sch('auswahlbereich.zeigen',0,{panel:true,mess:async(aus)=>{const v=await poll(()=>ev('(function(){var s=document.querySelector("[data-ho-anzeige=auswahlbereich]");return s?s.querySelectorAll(".lw-ho-ausw-zeile").length:0;})()'),n=>aus?n===0:n>0);return {zeilen:v};}});
    await sch('navigation.zeigen',0,{panel:true,D:Z,mess:async(aus)=>{const v=await poll(()=>ev('(function(){var s=document.querySelector("[data-ho-anzeige=navigation]");return s?s.querySelectorAll(".lw-ho-nav-ziel").length:0;})()'),n=>aus?n===0:n>0);return {eintraege:v};}});
    /* ---- raster.ausrichten: Schalter, Wirkung beim freien Verschieben (Datei ändernd) ---- */
    if(!NUR.length||NUR.indexOf('raster.ausrichten')>=0){
      const rec={id:'raster.ausrichten',datei:L.n};
      try{
        await oeffne(L.n,L.t); const dv=await dl(); rec.sha_vor=dv.sha.slice(0,12);
        const fr=await rahmen(); const sq=await sqErste(); const seiten=await fev('[].map.call(document.querySelectorAll("div.page"),function(s){var r=s.getBoundingClientRect();return {x:r.left,y:r.top+scrollY};})');
        const kand=await fev(`(function(){var s=document.querySelector("div.page");var l=[].slice.call(s.querySelectorAll("div,p,table")).filter(function(p){var b=p.getBoundingClientRect();return b.top>80&&b.top<600&&b.height>12&&b.height<200&&b.width>60&&b.width<500;});var p=l[0];var b=p.getBoundingClientRect();return {x:b.left,y:b.top};})()`);
        await klick(fr.x+kand.x+5,fr.y+kand.y+5); await warte(900);
        const q=await ev('LW.hoOriginal.wahl()&&LW.hoOriginal.wahl().q'); const l0=await lageQ(q); rec.vorher_mm=l0;
        await fuehre('objekt.frei'); await warte(500); await fuehre('raster.ausrichten'); await warte(600);
        rec.gedrueckt=await gedrueckt('raster.ausrichten');
        const kx=kand.x+5+3, ky=kand.y+5+3; const st0=await stand();
        await zieh(fr.x+kx,fr.y+ky,fr.x+kx+23,fr.y+ky+17); await warte(1700);
        const l2=await lageQ(q); rec.nachher_mm=l2; rec.rest_mm={l:Math.round((l2.l_mm%10)*100)/100,o:Math.round((l2.o_mm%10)*100)/100};
        rec.schritt=(await stand()).rueck-st0.rueck; const dn=await dl(); rec.sha_nach=dn.sha.slice(0,12); rec.nach_gleich_orig=(dn.sha===L.s);
        const fz=await fev(`(function(){var e=${perQ(q)};return e?e.getAttribute("style"):null;})()`); rec.stil_im_rahmen=fz;
        await fuehre('raster.ausrichten');
        const n=await undoAlle(); const d2=await dl(); rec.undo_alle=n; rec.undo_gleich_orig=(d2.sha===L.s);
        log('R-undo',{n,gleich:rec.undo_gleich_orig});
        await oeffne(L.n,dn.text); await warte(800); const l3=await lageQ(q); rec.reopen_mm=l3;
        rec.ok=true;
      }catch(e){rec.fehler=String(e&&e.message||e).slice(0,300);}
      tab.push(rec);log('ID raster.ausrichten',rec);
    }
    log('Z Konsole (Fehler)',konsole.slice(0,20));
  }catch(err){log('ABBRUCH',String(err&&err.stack||err));log('Z Konsole (Fehler)',konsole.slice(0,20));}
  finally{
    fs.writeFileSync(path.join(G,'ergebnis-id-voll.json'),JSON.stringify(aus,null,1));
    try{await send('Browser.close');}catch(e){} try{ch.kill();}catch(e){} srv.close();
    process.exit(0);
  }
})();
