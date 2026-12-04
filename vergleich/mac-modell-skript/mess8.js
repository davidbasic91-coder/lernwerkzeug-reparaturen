// mess8.js – Schritt 8 der Endmessung (Text aus Skripten) mit voller Liste und Protokoll je Stelle.
// Nutzt lib.js der Endmessung (nur lesen). Aufruf: node mess8.js <repo> <ausgabe> <datei> <chromePort> <serverPort> [max]
// Zusätzlich zur Endmessung: jedes ui.toast (auch gleicher Text wie schon sichtbar), Aufruf O.bearbeite mit Zuordnung (35q), Element und Pfad der Stelle.
const EM='/private/tmp/claude-501/s/383309756187/scratchpad/mac/em/werkzeuge/endmessung';
const setup=require(EM+'/lib.js');const fs=require('fs');const {spawn}=require('child_process');
const [REPO,OUT,DN,CPs,SPs,MAXs]=process.argv.slice(2);const CP=+CPs,SP=+SPs,MAX=+(MAXs||100000);
const DAT='/private/tmp/claude-501/s/383309756187/scratchpad/mac/testdateien';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const lg=fs.openSync(OUT+'/server.log','a');
 const srv=spawn('/private/tmp/claude-501/s/383309756187/scratchpad/mac/venv/bin/python',['-I','-m','http.server',String(SP),'--bind','127.0.0.1'],{cwd:REPO,stdio:['ignore',lg,lg]});
 await sleep(1500);
 const out={datei:DN,start:new Date().toISOString(),liste:[]};const J=OUT+'/'+DN+'-stellen.json';const save=()=>fs.writeFileSync(J,JSON.stringify(out,null,1));
 const W=await setup({datei:DAT+'/'+DN+'.html',profil:OUT+'/profil-'+DN,dl:OUT+'/dl-'+DN,chromePort:CP,url:`http://127.0.0.1:${SP}/neu/index.html`});
 try{
  if(W.setupFehler)throw new Error(W.setupFehler);
  await W.evalJs(`(()=>{window.__tl=[];const t0=LW.ui.toast;LW.ui.toast=function(t,a,o){window.__tl.push({z:Date.now(),t:String(t),a:a});return t0.apply(this,arguments)};
   window.__bl=[];const O=LW.hoOriginal,b0=O.bearbeite;O.bearbeite=function(q,gs,erz,ek,h){const e={z:Date.now(),q:q,erz:erz,ek:ek};window.__bl.push(e);return b0.apply(this,arguments)};
   const k0=LW.hoErzeugt.klassifiziere;LW.hoErzeugt.klassifiziere=function(a,w,h){const r=k0.apply(this,arguments);try{window.__kl=(window.__kl||[]);window.__kl.push({z:Date.now(),werte:(w||[]).map(x=>String(x).slice(0,80)),r:r.map(c=>({art:c.art,grund:c.grund||null,satz:c.satz||null,segs:c.segs?c.segs.length:null}))});}catch(x){}return r};return true})()`);
  const q0=await W.evalJs('LW.hoOriginal.quelle()');
  const Q=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse();const o={};a.el.forEach((n,i)=>{o[i+1]=LW.hoQuelle.textknoten(a,i+1).map(t=>t.wert)});return o})()`);
  const SUCHE=`(()=>{const Q=${JSON.stringify(Q)};let ATTR=null;for(const e of document.querySelectorAll('*')){for(const a of e.attributes){if(/^data-lw-q-/.test(a.name)){ATTR=a.name;break}}if(ATTR)break}
   const OHNE={script:1,style:1,template:1};const nm=n=>String(n.localName||'').toLowerCase();
   function texte(n,aus){if(OHNE[nm(n)])return aus;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)aus.push(k);else if(k.nodeType===1&&!OHNE[nm(k)])texte(k,aus)}return aus}
   const stat=new Map();const status=e=>{if(stat.has(e))return stat.get(e);const q=e.getAttribute(ATTR);const ist=texte(e,[]).map(t=>t.data),soll=Q[q]||[];const cn=document.querySelectorAll('['+ATTR+'="'+q+'"]').length;const s=cn!==1?'kopie':(ist.length===soll.length&&ist.every((v,i)=>v===soll[i]))?'ok':'anders';stat.set(e,s);return s};
   const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;const st=new Map();let sichtbar=0;
   while(t=tw.nextNode()){const p=t.parentElement;if(!p||p.closest('script,style,template'))continue;if(!/\\p{L}{2,}/u.test(t.data))continue;if(!p.getClientRects().length||getComputedStyle(p).visibility==='hidden')continue;sichtbar++;
    let e=p;while(e&&!e.hasAttribute(ATTR))e=e.parentElement;const s=e?status(e):'ohneStempel';if(s==='ok')continue;
    if(!st.has(p))st.set(p,{art:s,t,e});}
   const be=x=>x?(x.localName+(x.id?'#'+x.id:'')+(x.className&&typeof x.className==='string'?'.'+x.className.trim().split(/\\s+/).join('.'):'')):null;
   window.__emStellen=[...st.values()].map(x=>x.t);
   window.__emInfo=[...st.values()].map(x=>({art:x.art,text:x.t.data.trim().slice(0,120),eltern:be(x.t.parentElement),pfad:(()=>{const r=[];let n=x.t.parentElement;while(n&&n!==x.e&&r.length<6){r.unshift(be(n));n=n.parentElement}return r.join(' > ')})(),stempel:be(x.e),q:x.e?+x.e.getAttribute(ATTR):null,
     geschwisterTexte:[...x.t.parentElement.childNodes].filter(k=>k.nodeType===3).length}));
   const arten={};st.forEach(v=>arten[v.art]=(arten[v.art]||0)+1);
   return {attr:ATTR,sichtbareTextknoten:sichtbar,stellen:st.size,arten}})()`;
  Object.assign(out,await W.fev(SUCHE));out.info=await W.fev('window.__emInfo');save();
  const fr=await W.rf();
  const POSI=i=>`(()=>{if(!window.__emStellen)return null;const t=window.__emStellen[${i}];if(!t||!t.isConnected)return null;t.parentElement.scrollIntoView({block:'center'});const m=/\\p{L}{2,}/u.exec(t.data);const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===t.parentElement||t.parentElement.contains(el)),wort:m[0]}})()`;
  const klickPos=async(js,n)=>{const p=await W.fev(js);if(!p||p.y<5||p.y>p.innerH-5||!p.trifft)return {ok:false,grund:p?(!p.trifft?'verdeckt':'ausserhalb'):'fehlt'};await sleep(300);const p2=await W.fev(js);if(!p2)return {ok:false,grund:'fehlt'};const k=fr.w/p2.innerW;await W.mouse(fr.x+p2.x*k,fr.y+p2.y*k,n);return {ok:true};};
  const ceDa=()=>W.fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`);
  const n=Math.min(out.stellen,MAX);
  for(let i=0;i<n;i++){
   if(!(await W.fev(`!!window.__emStellen&&window.__emStellen[${i}]&&window.__emStellen[${i}].isConnected`))){await W.fev(SUCHE);}
   const tv=await W.toasts();const z0=Date.now();await W.evalJs('window.__kl=[];true');
   const r=await klickPos(POSI(i),2);const e={i,...out.info[i]};
   if(!r.ok){e.erreichbar=false;e.grund=r.grund;out.liste.push(e);continue;}
   await sleep(900);const ce=await ceDa();e.ce=ce;
   if(ce)e.ceText=await W.fev(`String(document.querySelector('[contenteditable]:not([contenteditable=false])').textContent).trim().slice(0,60)`);
   const nt=(await W.toasts()).filter(t=>!tv.includes(t));e.meldungEndmessung=ce?null:(nt[0]||'(keine Meldung)');
   const lg2=await W.evalJs(`({t:window.__tl.filter(x=>x.z>=${z0}).map(x=>x.t),b:window.__bl.filter(x=>x.z>=${z0}).map(x=>({q:x.q,erz:x.erz,ek:x.ek})),kl:window.__kl})`);
   e.toastsEcht=lg2.t;e.bearbeiteAufrufe=lg2.b;e.zuordnung=lg2.kl;
   out.liste.push(e);
   await W.key('Escape');await sleep(400);
   if(i%20===0){save();console.log(DN,i,'/',n);}
  }
  out.quelleUnveraendert=(await W.evalJs('LW.hoOriginal.quelle()'))===q0;
 }catch(x){out.fehler=x.message.slice(0,500);console.error(x);}
 finally{out.ende=new Date().toISOString();save();try{await W.stop();}catch(e){}srv.kill();}
})();
