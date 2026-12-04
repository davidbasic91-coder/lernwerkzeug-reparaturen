const run=require('./h.js');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
run(async(W,FILE)=>{
 const fr=await W.rf();
 for(const txt of ['Alle zuklappen','Alle aufklappen']){
  await W.evalJs(`document.querySelectorAll('#lw-toasts .lw-toast').forEach(e=>e.remove())`);
  const info=await W.fev(`(()=>{const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=tw.nextNode())if(t.data.trim()==='${txt}')break;const el=t.parentElement;el.scrollIntoView({block:'center'});return 1})()`);
  await sleep(500);
  const p=await W.fev(`(()=>{const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=tw.nextNode())if(t.data.trim()==='${txt}')break;const rg=document.createRange();rg.selectNodeContents(t);const b=rg.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;const e=document.elementFromPoint(x,y);const c=document.caretRangeFromPoint(x,y);return {x,y,innerW:innerWidth,rect:[b.left,b.top,b.width,b.height],e:e&&e.localName+'.'+e.className+' '+(e.textContent||'').slice(0,20),caret:c&&(c.startContainer.nodeType===3?'T:'+c.startContainer.data.slice(0,25):'E:'+c.startContainer.localName),us:getComputedStyle(e).userSelect,disp:getComputedStyle(e).display}})()`);
  console.log(txt,JSON.stringify(p));
  const k=fr.w/p.innerW;await W.mouse(fr.x+p.x*k,fr.y+p.y*k,2);await sleep(1800);
  const ce=await W.fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`);
  console.log(' CE',ce,JSON.stringify(await W.toasts()).slice(-120));
  await W.key('Escape');await sleep(500);
 }
});
