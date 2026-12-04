const run=require('./h.js');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
run(async(W,FILE)=>{
 await W.rf();
 const r=await W.fev(`(()=>{const o=[];for(const id of ['t2','t3']){const h=document.getElementById(id);h.scrollIntoView({block:'center'});const t=[...h.childNodes].find(n=>n.nodeType===3);const rg=document.createRange();rg.selectNodeContents(t);const b=rg.getBoundingClientRect();const x=b.left+b.width*0.15,y=b.top+b.height/2;const e=document.elementFromPoint(x,y);const c=document.caretRangeFromPoint(x,y);const cs=c&&c.startContainer;const chain=[];for(let p=cs&&(cs.nodeType===1?cs:cs.parentElement);p&&chain.length<6;p=p.parentElement)chain.push(p.localName+'.'+p.className+(p.id?'#'+p.id:'')+'['+getComputedStyle(p).pointerEvents+','+getComputedStyle(p).userSelect+','+getComputedStyle(p).position+']');o.push({id,rect:[b.left,b.top,b.width,b.height],e:e&&e.localName+'#'+e.id+'.'+e.className,ceTxt:cs&&cs.data&&cs.data.slice(0,20),chain,hUS:getComputedStyle(h).userSelect,hPE:getComputedStyle(h).pointerEvents})}return JSON.stringify(o,null,1)})()`);
 console.log(r);
});
