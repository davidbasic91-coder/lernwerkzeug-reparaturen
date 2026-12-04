const run=require('./h.js');
run(async(W,FILE)=>{
 const fr=await W.rf();
 console.log(JSON.stringify(await W.fev(`(()=>{const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=tw.nextNode())if(t.data.trim()==='Planen')break;if(!t)return 'nicht da';const p=t.parentElement;p.scrollIntoView({block:'center'});const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();const st=document.elementsFromPoint(b.x+b.width/2,b.y+b.height/2).map(e=>e.tagName+'.'+(e.className.baseVal!==undefined?e.className.baseVal:e.className)+'#'+e.id+' pe='+getComputedStyle(e).pointerEvents+' q='+e.getAttribute('data-lw-q'));return {p:p.tagName,rect:[b.x,b.y,b.width,b.height],st}})()`)));
});
