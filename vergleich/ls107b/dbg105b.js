const run=require('./h.js');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
run(async(W,FILE)=>{
 const fr=await W.rf();
 for(const id of ['t2','t3','t4','t5']){
  for(const fx of [0.15,0.5]){
  await W.evalJs(`document.querySelectorAll('#lw-toasts .lw-toast').forEach(e=>e.remove())`);
  await W.fev(`window.__dbgL=[];document.getElementById('${id}').scrollIntoView({block:'center'})`);await sleep(500);
  const p2=await W.fev(`(()=>{const h=document.getElementById('${id}');const t=[...h.childNodes].find(n=>n.nodeType===3);const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();const x=b.left+b.width*${fx},y=b.top+b.height/2;const e=document.elementFromPoint(x,y);return {x,y,innerW:innerWidth,el:e&&e.localName+'.'+e.className+'#'+e.id}})()`);
  const k=fr.w/p2.innerW;
  await W.mouse(fr.x+p2.x*k,fr.y+p2.y*k,2);await sleep(1800);
  const ce=await W.fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`);
  console.log(id,fx,'CE',ce,p2.el,JSON.stringify(await W.fev('JSON.stringify(window.__dbgL)')),JSON.stringify((await W.toasts()).slice(-1)));
  await W.key('Escape');await sleep(500);
 }}
});
