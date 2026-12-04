const run=require('./h.js');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
run(async(W,FILE)=>{
 await W.rf();
 const r=await W.fev(`(()=>{const o=[];for(const id of ['t2','t3','t4','t5']){const h=document.getElementById(id);if(!h)continue;const ts=[...h.childNodes].filter(n=>n.nodeType===3);o.push({id,n:h.childNodes.length,ts:ts.map(t=>({d:t.data,h:window.__dbgH(t)}))})}return JSON.stringify(o)})()`);
 console.log(r);
});
