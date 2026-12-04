// Diagnose: je Stelle doppelklicken, "ZQ" tippen, Escape; Quelle geändert? Meldung? (Beleg nach Regel 5 fährt der Mac)
const run=require('./h.js');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const nur=process.env.NUR.split(',').map(Number);
run(async(W,FILE)=>{
 const quelle=()=>W.evalJs('LW.hoOriginal.quelle()');const q0=await quelle();const fr=await W.rf();
 const Q=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse();const o={};a.el.forEach((n,i)=>{o[i+1]=LW.hoQuelle.textknoten(a,i+1).map(t=>t.wert)});return o})()`);
 const SUCHE=fs.readFileSync(__dirname+'/suche.js','utf8').replace('__Q__',JSON.stringify(Q));
 await W.fev(SUCHE);
 const POSI=i=>`(()=>{const t=window.__emStellen[${i}];if(!t||!t.isConnected)return null;t.parentElement.scrollIntoView({block:'center'});const m=/\\p{L}{2,}/u.exec(t.data);const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const b=r.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth}})()`;
 for(const i of nur){
  await W.ladeSeite&&0;
  if(!(await W.fev(`!!window.__emStellen&&window.__emStellen[${i}]&&window.__emStellen[${i}].isConnected`)))await W.fev(SUCHE);
  await W.evalJs(`document.querySelectorAll('#lw-toasts .lw-toast').forEach(e=>e.remove())`);
  const txt=await W.fev(`window.__emStellen[${i}].data.trim().slice(0,40)`);
  const p=await W.fev(POSI(i));await sleep(300);const p2=await W.fev(POSI(i));const k=fr.w/p2.innerW;
  const vorher=await quelle();
  await W.mouse(fr.x+p2.x*k,fr.y+p2.y*k,2);await sleep(1500);
  await W.tippe('ZQ');await sleep(500);await W.key('Escape');await sleep(4000);
  const nach=await quelle();const ts=await W.toasts();
  let d=null;if(nach!==vorher){let a=0;while(vorher[a]===nach[a])a++;let b=0;while(vorher[vorher.length-1-b]===nach[nach.length-1-b]&&b<vorher.length-a)b++;d={alt:vorher.slice(Math.max(0,a-25),vorher.length-b+10).slice(0,120),neu:nach.slice(Math.max(0,a-25),nach.length-b+10).slice(0,120)};}
  const sicht=await W.fev(`(window.__emStellen[${i}].isConnected?window.__emStellen[${i}].data:'(neu aufgebaut)').slice(0,50)`).catch(()=>'?');
  console.log(i,JSON.stringify(txt),'geaendert',nach!==vorher,'toasts',JSON.stringify(ts),'\n   ',JSON.stringify(d),'\n   Ansicht:',JSON.stringify(sicht));
 }
});
