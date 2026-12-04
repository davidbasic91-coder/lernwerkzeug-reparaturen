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
    log('0 Downloads-Ordner vorher',fs.readdirSync(dlOrdner).length);
    await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:true});
    await send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:dlOrdner,eventsEnabled:true});
    await send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
    const NAME='lzk210-lernende.html', BUF=fs.readFileSync(path.join(G,'dateien',NAME)), TEXT=BUF.toString('utf8'), SHA0=sha(BUF);
    log('A Datei sha',SHA0);
    /* Gerätezustand sauber: alle Anzeigen aus (localStorage im eigenen Profil) */
    await send('Page.navigate',{url:'http://127.0.0.1:9851/neu/index.html'});await warte(2500);
    await ev('(function(){Object.keys(localStorage).filter(function(k){return /lw1-ui:ho-(hilfslinien|raster|grundlinie|lineal|absatzmarken|wellen)/.test(k);}).forEach(function(k){localStorage.removeItem(k);});return 1;})()');
    log('A geöffnet',await oeffne(NAME,TEXT));
    await pruefDl('A Download ohne Änderung = Original',SHA0);
    const seiten=await fev('[].map.call(document.querySelectorAll("section.page, div.page"),function(s){var r=s.getBoundingClientRect();return {x:r.left,y:r.top+scrollY,b:r.width,h:r.height};})');
    log('A Seiten im Rahmen',{zahl:seiten.length,erste:seiten[0]});
    log('A Ebene vorher',await ebene());
    await bild('g01-offen.png');

    const perQ=q=>`(function(){var l=document.querySelectorAll("*");for(var i=0;i<l.length;i++){var a=l[i].attributes;for(var j=0;j<a.length;j++)if(/^data-lw-q-/.test(a[j].name)&&a[j].value===String(${q}))return l[i];}return null;})()`;
    const lageQ=async q=>fev(`(function(){var e=${perQ(q)};if(!e)return null;var s=e.closest("div.page,section.page");var b=e.getBoundingClientRect(),r=s?s.getBoundingClientRect():{left:0,top:0};var M=96/25.4;return {l_px:Math.round((b.left-r.left)*100)/100,o_px:Math.round((b.top-r.top)*100)/100,l_mm:Math.round((b.left-r.left)/M*100)/100,o_mm:Math.round((b.top-r.top)/M*100)/100};})()`);
    const attrHl=async sq=>ev(`LW.hoBand.rein.attr(LW.hoOriginal.analyse(),${sq},"data-lw-hilfslinien")`);
    const zurueckAlle=async()=>{let n=0;while(n<40&&(await stand()).rueck>0){await ev('LW.hoOriginal.rueckgaengig();1');await warte(700);n++;}return n;};
    const STUFE=process.env.STUFE||'1234';
    let fr=await rahmen(); const scr=await fev('scrollY'); const sq=await ev('LW.hoBand.anzeige.seiten(LW.hoOriginal.analyse())[0]'); const M=96/25.4;
    await fuehre('lineal.zeigen'); await warte(1000);
    if(STUFE.includes('1')){
      /* Stufe 1: Hilfslinie aus dem Lineal ziehen, dann mit der Maus verschieben, dann aufs Lineal ziehen = löschen */
      const yZiel=seiten[0].y-scr+60*M;
      fr=await rahmen(); await zieh(fr.x+400,fr.y+9,fr.x+400,fr.y+yZiel); await warte(1300);
      log('S1 waagrechte Linie aus dem oberen Lineal (Ziel 60 mm)',{stand:await stand(),marker:await attrHl(sq),ebene:(await ebene()).hlPos});
      const xZiel=seiten[0].x+30*M;
      fr=await rahmen(); await zieh(fr.x+9,fr.y+300,fr.x+xZiel,fr.y+300); await warte(1300);
      log('S1 senkrechte Linie aus dem linken Lineal (Ziel 30 mm)',{stand:await stand(),marker:await attrHl(sq)});
      await bild('g20-linien-maus.png');
      const hlNow=(await attrHl(sq))||''; const xm=/x:([\d.]+)/.exec(hlNow); const xPos=xm?seiten[0].x+parseFloat(xm[1])*M:xZiel;
      fr=await rahmen(); await zieh(fr.x+xPos,fr.y+400,fr.x+xPos+20*M,fr.y+400); await warte(1300);
      log('S1 senkrechte Linie mit der Maus +20 mm verschoben',{stand:await stand(),marker:await attrHl(sq)});
      const ym=/y:([\d.]+)/.exec((await attrHl(sq))||''); 
      if(ym){const yPos=seiten[0].y-scr+parseFloat(ym[1])*M; fr=await rahmen(); await zieh(fr.x+600,fr.y+yPos,fr.x+600,fr.y+8); await warte(1300);
        log('S1 waagrechte Linie aufs Lineal gezogen = gelöscht',{stand:await stand(),marker:await attrHl(sq)});}
      await fuehre('hilfslinien.sperren'); await warte(600); const st=await stand(); const x2=/x:([\d.]+)/.exec((await attrHl(sq))||'');
      if(x2){const xp=seiten[0].x+parseFloat(x2[1])*M; fr=await rahmen(); await zieh(fr.x+xp,fr.y+400,fr.x+xp+50,fr.y+400); await warte(1200);}
      log('S1 gesperrt: Mauszug ändert nichts',{gleich:JSON.stringify(st)===JSON.stringify(await stand()),marker:await attrHl(sq)});
      await fuehre('hilfslinien.sperren'); await warte(400);
      log('S1 Rückgängig-Schritte',await zurueckAlle());
      await pruefDl('S1 Download nach Rückgängig = Original',SHA0);
    }
    if(STUFE.includes('2')){
      /* Stufe 2: Einzug über das Lineal */
      const bl=await fev(`(function(){var l=[].slice.call(document.querySelectorAll("div.page *")).filter(function(p){if(/^(SCRIPT|STYLE|SVG|svg|PATH|path)$/.test(p.tagName)||p.closest("svg"))return false;var own=[].some.call(p.childNodes,function(c){return c.nodeType===3&&/[A-Za-zÄÖÜäöü]{4,}/.test(c.data);});var b=p.getBoundingClientRect();return own&&b.top>80&&b.top<600&&b.width>120&&b.height>10&&getComputedStyle(p).display==="block";});var p=l[0];if(!p)return null;var b=p.getBoundingClientRect();return {x:b.left,y:b.top,tag:p.tagName};})()`);
      log('S2 Block',bl);
      if(bl){
        fr=await rahmen(); await klick(fr.x+bl.x+20,fr.y+bl.y+5); await warte(1000);
        const q=await ev('LW.hoOriginal.wahl()&&LW.hoOriginal.wahl().q'); const bq=await ev('(function(){var a=LW.hoOriginal.analyse(),w=LW.hoOriginal.wahl();return LW.hoBand.rein.vonTag(a,w.q,LW.hoBand.rein.BLOCK)||w.q;})()');
        await warte(800); const e=await ebene();
        const v=await fev(`(function(){var e=(${perQ(bq)});if(!e)return null;var cs=getComputedStyle(e),b=e.getBoundingClientRect();return {ml:cs.marginLeft,ti:cs.textIndent,mr:cs.marginRight,innenLinks:b.left+parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth),innenRechts:b.right-parseFloat(cs.paddingRight)-parseFloat(cs.borderRightWidth)};})()`);
        log('S2 gewählt',{q,block:bq,einzugsmarken:e.em,vorher:v});
        const src0=await ev('LW.hoOriginal.quelle()');
        if(v){
          fr=await rahmen(); await zieh(fr.x+v.innenLinks,fr.y+14,fr.x+v.innenLinks+38,fr.y+14); await warte(1500);
          const n=await fev(`(function(){var e=(${perQ(bq)});return e?{ml:getComputedStyle(e).marginLeft}:null;})()`);
          log('S2 Linker Einzug +38 px (≈10 mm)',{stand:await stand(),nachher:n,unterschied:await ev(`(function(){var p=LW.hoQuelle.patch(${JSON.stringify(src0)},LW.hoOriginal.quelle());return {alt:p.alt.slice(0,120),neu:p.neu.slice(0,160)};})()`)});
          fr=await rahmen(); await zieh(fr.x+v.innenLinks+38,fr.y+4,fr.x+v.innenLinks+38+19,fr.y+4); await warte(1500);
          log('S2 Erstzeileneinzug +19 px (≈5 mm)',{stand:await stand(),ti:await fev(`(function(){var e=(${perQ(bq)});return e?getComputedStyle(e).textIndent:null;})()`)});
          const v2=await fev(`(function(){var e=(${perQ(bq)});if(!e)return null;var cs=getComputedStyle(e),b=e.getBoundingClientRect();return b.right-parseFloat(cs.paddingRight)-parseFloat(cs.borderRightWidth);})()`);
          fr=await rahmen(); await zieh(fr.x+v2,fr.y+14,fr.x+v2-19,fr.y+14); await warte(1500);
          log('S2 Rechter Einzug -19 px (≈5 mm)',{stand:await stand(),mr:await fev(`(function(){var e=(${perQ(bq)});return e?getComputedStyle(e).marginRight:null;})()`)});
          await bild('g21-einzug.png');
        }
        log('S2 Rückgängig-Schritte',await zurueckAlle());
        await pruefDl('S2 Download nach Rückgängig = Original',SHA0);
      }
    }
    if(STUFE.includes('3')){
      /* Stufe 3: Einrasten beim freien Verschieben; Lage über den Stempel q gemessen */
      const kand=await fev(`(function(){var s=document.querySelector("div.page");var l=[].slice.call(s.querySelectorAll("div,p,table")).filter(function(p){var b=p.getBoundingClientRect();return b.top>80&&b.top<600&&b.height>12&&b.height<200&&b.width>60&&b.width<500;});var p=l[0];if(!p)return null;var b=p.getBoundingClientRect();return {x:b.left,y:b.top};})()`);
      fr=await rahmen(); await klick(fr.x+kand.x+5,fr.y+kand.y+5); await warte(900);
      const q=await ev('LW.hoOriginal.wahl()&&LW.hoOriginal.wahl().q'); const l0=await lageQ(q);
      log('S3 Element',{q,lage:l0});
      await fuehre('hilfslinie.neu',{achse:'x',pos:45,seite:sq}); await warte(1200);
      await fuehre('objekt.frei'); await warte(500);
      const st0=await stand(); const dx=45*M-l0.l_px+3; const r0=await lageQ(q);
      const kx=seiten[0].x+r0.l_px+8, ky=seiten[0].y-scr+r0.o_px+8;
      fr=await rahmen(); await zieh(fr.x+kx,fr.y+ky,fr.x+kx+dx,fr.y+ky+11); await warte(1600);
      const l1=await lageQ(q);
      log('S3 an Hilfslinie 45 mm (losgelassen 3 px rechts daneben)',{schritt:JSON.stringify(st0)!==JSON.stringify(await stand()),nachher:l1,soll_l_mm:45});
      await ev('LW.hoOriginal.rueckgaengig();1'); await warte(1300);
      const l1b=await lageQ(q);
      fr=await rahmen(); await zieh(fr.x+kx,fr.y+ky,fr.x+kx+dx,fr.y+ky+11,{modifiers:1}); await warte(1600);
      log('S3 gleicher Zug mit Alt = frei',{nachher:await lageQ(q),vorZug:l1b});
      await ev('LW.hoOriginal.rueckgaengig();1'); await warte(1300);
      await fuehre('hilfslinien.zeigen'); await fuehre('raster.ausrichten'); await warte(600);   // Linien aus (rasten dann nicht), Raster an
      fr=await rahmen(); await zieh(fr.x+kx,fr.y+ky,fr.x+kx+23,fr.y+ky+17); await warte(1600);
      const l2=await lageQ(q);
      log('S3 Am Raster ausrichten (10 mm), gezogen +23/+17 px',{vorher:l0,nachher:l2,rest_l_mm:Math.round((l2.l_mm%10)*100)/100,rest_o_mm:Math.round((l2.o_mm%10)*100)/100});
      await bild('g22-raster-eingerastet.png');
      await ev('LW.hoOriginal.rueckgaengig();1'); await warte(1300);
      await fuehre('raster.ausrichten'); await fuehre('hilfslinien.zeigen'); await fuehre('objekt.frei'); await warte(500);
      log('S3 Rückgängig-Schritte',await zurueckAlle());
      await pruefDl('S3 Download nach Rückgängig = Original',SHA0);
    }
    await fuehre('lineal.zeigen'); await warte(400);
    if(STUFE.includes('4')){
      const N2='zf-ls105.html', B2=fs.readFileSync(path.join(G,'dateien',N2)), T2=B2.toString('utf8'), S2=sha(B2);
      log('S4 geöffnet '+N2,await oeffne(N2,T2));
      const navAn=await gedrueckt('navigation.zeigen'); if(!navAn) await fuehre('navigation.zeigen'); await warte(1200);
      const nav=await ev('(function(){var s=document.querySelector("[data-ho-anzeige=navigation]");if(!s)return null;var b=[].slice.call(s.querySelectorAll(".lw-ho-nav-ziel"));return {eintraege:b.length,qs:b.map(function(x){return +x.getAttribute("data-q");})};})()');
      const scrollMass=`(function(){var c=[document.scrollingElement].concat([].slice.call(document.querySelectorAll("*")).filter(function(e){var s=getComputedStyle(e).overflowY;return (s==="auto"||s==="scroll")&&e.scrollHeight>e.clientHeight+5;}));return c.map(function(e){return (e.tagName||"")+(e.className&&typeof e.className==="string"?"."+e.className.split(" ")[0]:"")+":"+Math.round(e.scrollTop);}).slice(0,4);})()`;
      for(const idx of [12,30]){
        const ziel=nav.qs[Math.min(idx,nav.eintraege-1)];
        const vor={scroll:await fev(scrollMass),top:(await lageQ(ziel))};
        const r=await ev(`(function(){var b=document.querySelector('.lw-ho-nav-ziel[data-q="${ziel}"]');b.scrollIntoView({block:"nearest"});var r=b.getBoundingClientRect();return {x:r.left+20,y:r.top+r.height/2};})()`);
        fr=await rahmen(); await klick(r.x,r.y); await warte(1500);
        const ft=await fev(`(function(){var e=(${perQ(ziel)});if(!e)return null;var b=e.getBoundingClientRect();return {top:Math.round(b.top),innerHeight:innerHeight,sichtbar:b.top>=0&&b.bottom<=innerHeight};})()`);
        log('S4 Navigation Eintrag '+idx,{soll:ziel,wahl:await ev('LW.hoOriginal.wahl()&&LW.hoOriginal.wahl().q'),vorher:{scroll:vor.scroll},nachher:{scroll:await fev(scrollMass),ueberschrift:ft}});
      }
      await bild('g23-navigation.png');
      if(!navAn) await fuehre('navigation.zeigen');
      await pruefDl('S4 Download = Original',S2);
    }
    log('Z Konsole (Fehler)',konsole.slice(0,20));
  }catch(err){log('ABBRUCH',String(err&&err.stack||err));log('Z Konsole (Fehler)',konsole.slice(0,20));}
  finally{
    fs.writeFileSync(path.join(G,'ergebnis.json'),JSON.stringify(aus,null,1));
    try{await send('Browser.close');}catch(e){} try{ch.kill();}catch(e){} srv.close();
    log('0 Downloads-Ordner nachher',fs.readdirSync(dlOrdner).length);
    process.exit(0);
  }
})();
