const run=require('./h.js');const fs=require('fs');
run(async(W,FILE)=>{
 const fr=await W.rf();
 const Q=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse();const o={};a.el.forEach((n,i)=>{o[i+1]=LW.hoQuelle.textknoten(a,i+1).map(t=>t.wert)});return o})()`);
 await W.fev(fs.readFileSync(__dirname+'/suche.js','utf8').replace('__Q__',JSON.stringify(Q)));
 for(const i of (process.env.NUR||'76,151,238').split(',').map(Number)){
  console.log(i,JSON.stringify(await W.fev(`(()=>{const t=window.__emStellen[${i}];const p=t.parentElement;for(let e=p;e;e=e.parentElement){if(e.tagName==='DETAILS')e.open=true}p.scrollIntoView({block:'center'});const m=/\\p{L}{2,}/u.exec(t.data);const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);const all=[...r.getClientRects()].map(x=>[x.x,x.y,x.width,x.height]);const pr=p.getBoundingClientRect();return {wort:m[0],rects:all,pr:[pr.x,pr.y,pr.width,pr.height],treffer:el&&(el.tagName+'.'+el.className+' '+(el.textContent||'').slice(0,40)),p:p.tagName,ptext:p.children.length,innerH:innerHeight}})()`)));
 }
});
