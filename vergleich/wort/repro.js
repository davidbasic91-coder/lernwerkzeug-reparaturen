// repro.js <datei> <variante> <wort> : variante wort-enter | wort-ohne | fett
const EM='/tmp/claude-0/s/114070685768/scratchpad/arbeit/wort/em/werkzeuge/endmessung';
const setup=require(EM+'/lib.js');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,, dn, variante, wort]=process.argv;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const OUT='/tmp/claude-0/s/114070685768/scratchpad/arbeit/wort/aus';
const FILE='/tmp/claude-0/s/114070685768/scratchpad/testdateien/'+dn+'.html';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const DL=OUT+'/dl/'+dn+'-'+variante;fs.rmSync(DL,{recursive:true,force:true});
 const W=await setup({datei:FILE,profil:OUT+'/profil-'+dn+'-'+variante,dl:DL+'/x',chromePort:9631,url:'http://127.0.0.1:9731/neu/index.html'});
 try{
 if(W.setupFehler)throw new Error(W.setupFehler);
 const fr=await W.rf();
 const POSW=(w)=>`(()=>{const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+${JSON.stringify(w)}+'(?![\\\\p{L}\\\\p{N}])','u');const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t,m;while((t=tw.nextNode())){if(t.parentElement.closest('script,style,template'))continue;m=re.exec(t.data);if(m)break}if(!t)return null;t.parentElement.scrollIntoView({block:'center'});const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+${JSON.stringify(w)}.length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===t.parentElement||t.parentElement.contains(el)||el.contains(t.parentElement))}})()`;
 const dbl=async(w)=>{const p=await W.fev(POSW(w));if(!p)throw new Error('Wort fehlt');await sleep(300);const p2=await W.fev(POSW(w));const k=fr.w/p2.innerW;await W.mouse(fr.x+p2.x*k,fr.y+p2.y*k,2);await sleep(900);return p2;};
 const lade=async(sub)=>{const dir=DL+'/'+sub;fs.mkdirSync(dir,{recursive:true});await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');for(let i=0;i<360;i++){await sleep(500);const l=fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload')&&!x.startsWith('.'));if(l.length===1){await sleep(1000);return path.join(dir,l[0]);}}throw new Error('kein Download');};
 const speichern=async()=>{await W.knopf('Speichern');for(let i=0;i<48;i++){await sleep(250);const p=await W.mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Ersetzen')`);if(p){await W.mouse(p.x,p.y);break;}}await sleep(2500);};
 const info={dn,variante,wort,shaOrig:sha(fs.readFileSync(FILE))};
 if(variante==='debug2'){await W.fev(`window.__L=[];['mousedown','click','dblclick'].forEach(t=>document.addEventListener(t,e=>{const x=e.target;window.__L.push(t+' '+x.nodeName+'.'+(x.className&&x.className.baseVal===undefined?x.className:'')+' y='+Math.round(e.clientY)+' sy='+Math.round(scrollY)+' trusted='+e.isTrusted+' dp='+e.defaultPrevented)},true));true`);}
 const p=await dbl(wort);
 if(variante==='debug2'){console.log(JSON.stringify(await W.fev('window.__L'),null,1),JSON.stringify(p),await W.fev('scrollY+" "+location.hash'));await W.stop();return;}
 info.sel=await W.fev('String(getSelection())');
 info.ce=await W.fev(`(()=>{const a=getSelection().anchorNode;const e=a&&(a.nodeType==1?a:a.parentElement);const c=e&&e.closest('[contenteditable]');return {tag:e&&e.tagName,ce:c?c.tagName+'.'+c.className:null}})()`);
 if(variante==='debug'){const st=await W.fev(`(()=>{const s=getSelection();const r=s.rangeCount?s.getRangeAt(0):null;const ce=[...document.querySelectorAll('[contenteditable]')].map(e=>e.tagName+'.'+e.className+'#'+e.id+'='+e.getAttribute('contenteditable'));return {sel:String(s),coll:s.isCollapsed,a:r&&(r.startContainer.nodeName+':'+(r.startContainer.className||r.startContainer.parentElement.className)+' '+r.startOffset),b:r&&(r.endContainer.nodeName+':'+(r.endContainer.className||'')+' '+r.endOffset),sca:r&&(r.commonAncestorContainer.nodeName+'.'+r.commonAncestorContainer.className),ce,url:location.href}})()`);console.log(JSON.stringify(st,null,1));await W.stop();return;}
 if(variante==='fett'){
  const kp=await W.mitte(`document.querySelector('[data-befehl="text.fett"]')`);await W.mouse(kp.x,kp.y);await sleep(2500);
 } else {
  await W.tippe('ZQprobe');await sleep(300);
  if(variante==='wort-enter'){await W.key('Enter');await sleep(1500);}
 }
 await W.key('Escape');await sleep(500);
 await speichern();const f=await lade('nach');
 info.dl=f;info.shaDl=sha(fs.readFileSync(f));
 // Rückgängig
 let k=0;for(;k<10;k++){const q=await W.evalJs('LW.hoOriginal.quelle()');if(Buffer.from(q,'utf8').equals(fs.readFileSync(FILE)))break;const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);await sleep(2000);}
 info.klicksZurueck=k;await speichern();const f2=await lade('zurueck');info.shaZurueck=sha(fs.readFileSync(f2));
 fs.writeFileSync(OUT+'/'+dn+'-'+variante+'.json',JSON.stringify(info,null,1));
 console.log(JSON.stringify(info));
 }catch(e){console.log('FEHLER',e.message)}finally{await W.stop();}
})();
