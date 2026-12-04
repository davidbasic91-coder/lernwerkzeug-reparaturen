// klopft alle Skript-Textstellen (Logik wie endmessung Schritt 8), gibt je Stelle bearbeitbar/Meldung aus
const run=require('./h.js');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const nur=process.env.NUR?process.env.NUR.split(',').map(Number):null;
run(async(W,FILE)=>{
 const fs=require('fs');
 const quelle=()=>W.evalJs('LW.hoOriginal.quelle()');const q0=await quelle();
 const fr=await W.rf();
 const Q=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse();const o={};a.el.forEach((n,i)=>{o[i+1]=LW.hoQuelle.textknoten(a,i+1).map(t=>t.wert)});return o})()`);
 const SUCHE=fs.readFileSync(__dirname+'/suche.js','utf8').replace('__Q__',JSON.stringify(Q));
 const info=await W.fev(SUCHE);console.log(JSON.stringify(info));
 const POSI=i=>`(()=>{if(!window.__emStellen)return null;const t=window.__emStellen[${i}];if(!t||!t.isConnected)return null;for(let e=t.parentElement;e;e=e.parentElement){if(e.tagName==='DETAILS'&&!e.open)e.open=true;if(e.hidden)e.hidden=false;}t.parentElement.scrollIntoView({block:'center'});const m=/\\p{L}{2,}/u.exec(t.data);const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);let b=r.getBoundingClientRect();if(b.y<0||b.y>innerHeight-20){scrollBy(0,b.y-innerHeight/2);b=r.getBoundingClientRect();}const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:(!!el&&(el===t.parentElement||t.parentElement.contains(el)))||getComputedStyle(t.parentElement).pointerEvents==='none',wort:m[0]}})()`;
 const ceDa=()=>W.fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`);
 await W.evalJs(`window.__log=[];(function(){const o=LW.hoOriginal.sende;LW.hoOriginal.sende=function(m){if(m&&m.art==='bearbeite')window.__log.push({art:m.art,erz:(m.erzeugt||[]).map(e=>({a:e.art,w:String(e.wert).slice(0,30),segs:e.segs&&e.segs.length,satz:e.satz&&e.satz.slice(0,40)})),ek:m.ek});return o.apply(this,arguments)}})()`);
 const res=[];
 for(let i=0;i<info.stellen;i++){ if(nur&&!nur.includes(i))continue;
  if(!(await W.fev(`!!window.__emStellen&&window.__emStellen[${i}]&&window.__emStellen[${i}].isConnected`)))await W.fev(SUCHE);
  await W.evalJs(`document.querySelectorAll('#lw-toasts .lw-toast').forEach(e=>e.remove())`);const tv=[];
  const p=await W.fev(POSI(i));
  if(!p||p.y<5||p.y>p.innerH-5||!p.trifft){res.push({i,s:'nichtErreichbar',p:p&&{trifft:p.trifft,y:p.y}});console.log(i,'nichtErreichbar');continue;}
  await sleep(300);const p2=await W.fev(POSI(i));const k=fr.w/p2.innerW;
  const txt=await W.fev(`window.__emStellen[${i}].data.trim().slice(0,50)`);
  await W.mouse(fr.x+p2.x*k,fr.y+p2.y*k,2);
  let ce=false,nt=[],dg=false;for(let w=0;w<(+process.env.WARTE||12);w++){await sleep(300);ce=await ceDa();nt=(await W.toasts()).filter(t=>!tv.includes(t));dg=await W.evalJs(`!!document.querySelector('.lw-dialog')`);if(ce||nt.length||dg)break;}
  const lg=await W.evalJs('JSON.stringify(window.__log.splice(0))');res.push({i,txt,ce,nt,lg,dg});console.log(i,ce?'BEARB':dg?'DIALOG':'ABGEL',JSON.stringify(txt),nt.join(' | ').slice(0,60),lg.slice(0,+process.env.LGL||300));
  await W.key('Escape');await sleep(400);if(dg){await W.evalJs(`document.querySelectorAll('.lw-dialog [data-knopf],.lw-dialog button').forEach((b,k)=>{if(/Abbrechen/.test(b.textContent))b.click()})`);await sleep(300);}
 }
 const ok=res.filter(r=>r.ce).length,still=res.filter(r=>!r.ce&&!r.dg&&!(r.nt||[]).length&&r.s!=='nichtErreichbar').length;
 console.log(`stellen ${info.stellen} bearbeitbar ${ok} still ${still} dialog ${res.filter(r=>r.dg).length} nichtErreichbar ${res.filter(r=>r.s).length} quelleGleich ${(await quelle())===q0}`);
 fs.writeFileSync(process.env.OUTJSON||'/tmp/klopf.json',JSON.stringify({info,res},null,1));
});
