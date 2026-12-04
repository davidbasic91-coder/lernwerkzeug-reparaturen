const setup=require('./lib.js');const path=require('path');const fs=require('fs');
const D=__dirname;const FILE=path.join(D,'../dateien/modell-folien.html');
(async()=>{
 const W=await setup(FILE,'p-dbg2');const R=await W.rf();
 const q0=await W.evalJs('LW.hoOriginal.quelle()');
 const FIND=nr=>`(()=>{const l=[];(function t(n){if(n.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/i.test(n.tagName))return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1)t(k);}})(document);const x=l[${nr}];const m=/[A-Za-zÄÖÜäöüß0-9]{2,}/.exec(x.data);const r=document.createRange();r.setStart(x,m.index);r.setEnd(x,m.index+m[0].length);const b=r.getBoundingClientRect();return {w:m[0],x:b.x+b.width/2,y:b.y+b.height/2,iw:innerWidth}})()`;
 for(const nr of [287,294]){
  const f=await W.fev(FIND(nr));console.log(nr,JSON.stringify(f));
  await W.mouse(R.x+f.x,R.y+f.y,2);await W.sleep(1500);
  console.log(' ce',await W.fev('(()=>{const c=document.querySelector("[contenteditable]");return c?c.tagName+"."+c.className+":"+getSelection():null})()'),'toasts',JSON.stringify(await W.toasts()));
  const q1=await W.evalJs('LW.hoOriginal.quelle()');console.log(' quelle gleich',q1===q0,q1.length-q0.length);
  if(q1!==q0){let i=0;while(q0[i]===q1[i])i++;console.log(' diff ab',i,JSON.stringify(q0.slice(i-60,i+80)),'=>',JSON.stringify(q1.slice(i-60,i+80)));}
  await W.key('Escape');await W.sleep(800);
 }
 await W.stop();
})().catch(e=>{console.error(e.stack);process.exit(1)});
