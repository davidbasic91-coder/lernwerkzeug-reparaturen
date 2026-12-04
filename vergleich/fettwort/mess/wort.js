// wort.js <datei-ohne-.html> <fall> <arg> : Regel-5-Beleg «Fett ohne Markierung wie Word» (nacht-fettwort)
// fall: wort <Text>   Einzelklick (Schreibmarke) in das Wort <Text>, Fett
//       zwischen <Text>   Einzelklick in den Leerraum direkt hinter <Text> (Schreibmarke zwischen Wörtern), Fett
//       element <selektor> Klick auf die freie Fläche des Elements (kein Text darunter), Fett; ganze Elementwahl
//       waehle <selektor>  Elementwahl wie im Panel (LW.hoOriginal.waehle), Fett
const setup=require('./lib.js');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,, dn, fall, arg]=process.argv;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const ROOT=process.env.FW_ARBEIT||'/tmp/claude-0/s/114070685768/scratchpad/arbeit/fettwort';
const FILE='/tmp/claude-0/s/114070685768/scratchpad/testdateien/'+dn+'.html';
const tag=dn+'-'+fall+'-'+(arg||'').replace(/[^A-Za-z0-9]+/g,'_').slice(0,30);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const DL=ROOT+'/dl/'+tag;fs.rmSync(DL,{recursive:true,force:true});
 const W=await setup({datei:FILE,profil:ROOT+'/profil/'+tag,dl:DL+'/x',chromePort:+(process.env.FW_CHROME||9705),url:'http://127.0.0.1:'+(process.env.FW_SERVER||9706)+'/neu/index.html'});
 const info={dn,fall,arg,shaOrig:sha(fs.readFileSync(FILE))};
 try{
 if(W.setupFehler)throw new Error(W.setupFehler);
 const fr=await W.rf();
 const lade=async(sub)=>{const dir=DL+'/'+sub;fs.mkdirSync(dir,{recursive:true});await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let i=0;i<360;i++){await sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload')&&!x.startsWith('.'));if(l.length===1){await sleep(1000);return path.join(dir,l[0]);}}throw new Error('kein Download');};
 const speichern=async()=>{await W.knopf('Speichern');for(let i=0;i<48;i++){await sleep(250);const p=await W.mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Ersetzen')`);if(p){await W.mouse(p.x,p.y);break;}}await sleep(2500);};
 // Zielpunkt im Rahmen bestimmen (Koordinaten im Rahmen, dann nach aussen umrechnen)
 const PTf=(fall,arg)=>`(()=>{const fall=${JSON.stringify(fall)},arg=${JSON.stringify(arg||'')};
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;
  const vis=r=>r.width>1&&r.height>1;
  function pos(t,i0,i1){const r=document.createRange();r.setStart(t,i0);r.setEnd(t,i1);const q=[...r.getClientRects()].filter(vis)[0];return q?{x:q.left+q.width/2,y:q.top+q.height/2,w:q.width,l:q.left,r:q.right,h:q.height}:null;}
  if(fall==='wort'||fall==='zwischen'){
   if(fall==='zwischen'){while((t=tw.nextNode())){const i=t.data.indexOf(' '+arg+' ');if(i<0||!t.parentElement.offsetParent)continue;t.parentElement.scrollIntoView({block:'center'});const p=pos(t,i+1,i+1+arg.length);if(p&&p.y>0&&p.y<innerHeight)return {x:p.x,y:p.y,innerW:innerWidth,sy:scrollY,knoten:t.data.slice(Math.max(0,i-20),i+20)};}return null;}
   const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])('+arg+')(?![\\\\p{L}\\\\p{N}])','u');
   while((t=tw.nextNode())){const m=re.exec(t.data);if(!m)continue;const i=m.index+m[1].length;
     t.parentElement.scrollIntoView({block:'center'});
     const p=pos(t,i,i+m[2].length);if(p&&p.y>0&&p.y<innerHeight)return {x:p.x,y:p.y,innerW:innerWidth,sy:scrollY,wort:t.data.slice(i,i+m[2].length),elem:(t.parentElement.closest('a')?'a['+(t.parentElement.closest('a').getAttribute('href')||'')+']':t.parentElement.tagName),knoten:t.data.slice(0,60)};}
   return null;}
  if(fall==='element'){const e=document.querySelector(arg);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();
   // freie Fläche: Punkt am linken Rand (Innenabstand), dessen oberstes Element e selbst ist
   for(let dx of [3,6,10,14,20]) for(let fy of [.5,.4,.6,.3,.7]){const x=r.left+dx,y=Math.max(r.top,0)+Math.min(r.height,innerHeight-Math.max(r.top,0))*fy;if(document.elementFromPoint(x,y)===e)return {x,y,innerW:innerWidth,sy:scrollY,e:e.tagName+'.'+e.className};}
   return null;}
  return null;})()`;
 const PT=PTf(fall,arg);
 await W.fev(`document.documentElement.scrollTop=0;true`);await sleep(300);
 const stand=()=>W.fev(`(()=>{const s=getSelection();const a=s.anchorNode;return {sy:Math.round(scrollY),hash:location.hash,kollabiert:s.isCollapsed,sel:String(s).slice(0,40),anker:a?(a.data||a.nodeName).slice(0,40):null,ansicht:[...document.querySelectorAll('section[id],[data-view],.view')].filter(e=>e.offsetParent).map(e=>e.id).slice(0,6).join(','),aktiv:[...document.querySelectorAll('a.on,a[aria-current],.nav .on')].map(e=>e.textContent.trim().slice(0,20)).join(',')}})()`);
 if(fall==='waehle'){
  if(process.env.FW_VOR){let p=await W.fev(PTf('wort',process.env.FW_VOR));await sleep(500);p=await W.fev(PTf('wort',process.env.FW_VOR));info.vorWort=p;await W.mouse(fr.x+p.x*(fr.w/p.innerW),fr.y+p.y*(fr.w/p.innerW),1);await sleep(1500);info.vorStand=await stand();}
  const q=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse();const k=${JSON.stringify(arg)};return a.el.findIndex(n=>n.tagName===k.split('.')[0]&&(!k.split('.')[1]||(n.attrs||[]).some(x=>x.name==='class'&&x.value.split(/\\s+/).indexOf(k.split('.')[1])>=0)))+1})()`);
  info.q=q;if(!q)throw new Error('Element fehlt');
  await W.evalJs(`LW.hoOriginal.waehle(${q},true);true`);await sleep(1500);
 } else {
  let p=await W.fev(PT);if(!p)throw new Error('Ziel fehlt');await sleep(500);p=await W.fev(PT);
  info.ziel=p;const k=fr.w/p.innerW;
  info.vorKlick=await stand();
  await W.mouse(fr.x+p.x*k,fr.y+p.y*k,1);
  await sleep(1800);
  info.nachKlick=await stand();
 }
 info.wahl=await W.evalJs(`(()=>{const w=LW.hoOriginal.wahl();return w?{q:w.q,tag:w.tag,text:String(w.text||'').slice(0,50)}:null})()`);
 info.toastsVor=await W.toasts();
 const kp=await W.mitte(`document.querySelector('[data-befehl="text.fett"]')`);if(!kp)throw new Error('Fett-Knopf fehlt');
 await W.mouse(kp.x,kp.y);await sleep(2500);
 info.toasts=await W.toasts();
 info.stand=await stand();
 const q1=await W.evalJs('LW.hoOriginal.quelle()');
 const orig=fs.readFileSync(FILE,'utf8');
 info.geaendert=q1!==orig;
 // Unterschied: gemeinsamer Anfang/Ende
 {let a=0;while(a<orig.length&&a<q1.length&&orig[a]===q1[a])a++;let e=0;while(e<orig.length-a&&e<q1.length-a&&orig[orig.length-1-e]===q1[q1.length-1-e])e++;info.diff={byteAlt:Buffer.byteLength(orig),byteNeu:Buffer.byteLength(q1),alt:orig.slice(a,orig.length-e).slice(0,300),neu:q1.slice(a,q1.length-e).slice(0,300),neuLaenge:q1.length-e-a,anzahlB:(q1.match(/<b>/g)||[]).length-(orig.match(/<b>/g)||[]).length};}
 await W.key('Escape');await sleep(500);
 await speichern();const f=await lade('nach');
 info.shaDl=sha(fs.readFileSync(f));info.dl=f;
 // Download neu öffnen (file://) in eigenem Tab: Wirkung messen
 {const t=await W.send('Target.createTarget',{url:'file://'+f});const at=await W.send('Target.attachToTarget',{targetId:t.targetId,flatten:true});const s=at.sessionId;await sleep(2500);
  const r=await W.send('Runtime.evaluate',{expression:`(()=>{const L=[...document.querySelectorAll('b,strong')].map(e=>e.textContent.trim().slice(0,40));const fw=e=>getComputedStyle(e).fontWeight;return {anzahlB:L.length,beispiele:L.slice(0,8)}})()`,returnByValue:true},s);info.dlGeoeffnet=r.result.value;
  await W.send('Target.closeTarget',{targetId:t.targetId});}
 // Rückgängig
 let k=0;for(;k<10;k++){const q=await W.evalJs('LW.hoOriginal.quelle()');if(Buffer.from(q,'utf8').equals(fs.readFileSync(FILE)))break;const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);await sleep(2000);}
 info.klicksZurueck=k;await speichern();const f2=await lade('zurueck');info.shaZurueck=sha(fs.readFileSync(f2));
 info.rueckGleichOriginal=info.shaZurueck===info.shaOrig;
 info.konsole=(await W.fehler()).slice(0,5);
 }catch(e){info.FEHLER=e.message;try{info.toasts=await W.toasts();}catch(x){}}finally{fs.writeFileSync(path.join(__dirname,'erg-'+tag+'.json'),JSON.stringify(info,null,1));console.log(JSON.stringify(info,null,1));await W.stop();}
})();
