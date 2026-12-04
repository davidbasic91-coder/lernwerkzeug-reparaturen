// Verteilung je Dokument: Teile in localStorage vs IndexedDB (nur lesen)
const verbinde=require('./lib.js');const fs=require('fs');const SP='/tmp/claude-0/s/038072112491/scratchpad/sp';
(async()=>{const W=await verbinde(9602,SP+'/dl','x',true);
 const r=await W.evalJs(`(async()=>{const L=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);L.push([k,(localStorage.getItem(k)||'').length])}
  const I=await new Promise((ok,no)=>{const q=indexedDB.open('lw1-ablage');q.onsuccess=()=>{const db=q.result;const tx=db.transaction('kv');const st=tx.objectStore('kv');const g=st.getAllKeys();g.onsuccess=()=>{const keys=g.result;const g2=st.getAll();g2.onsuccess=()=>{db.close();ok(keys.map((k,i)=>[k,g2.result[i].length]))}}};q.onerror=()=>no(q.error)});
  const l=await LW.ablage.liste({alle:true});return {L,I,docs:l.map(e=>({id:e.id,titel:e.titel}))}})()`);
 const out=[];
 for(const d of r.docs){const pre='d-'+d.id;const ls=r.L.filter(([k])=>k.startsWith('lw1:'+pre)),ix=r.I.filter(([k])=>k.startsWith(pre));
  const sum=a=>a.reduce((s,x)=>s+x[1],0);
  out.push({titel:d.titel,id:d.id,lsEintraege:ls.length,lsZeichen:sum(ls),idbEintraege:ix.length,idbZeichen:sum(ix),idbTeile:ix.map(x=>x[0].replace(pre,'')+':'+x[1])});}
 const andere=r.L.filter(([k])=>!k.startsWith('lw1:d-')).map(([k,n])=>k+':'+n);
 const ohneDoc=r.I.filter(([k])=>!r.docs.some(d=>k.startsWith('d-'+d.id)));
 const res={proDokument:out,lsAndere:andere,lsSumme:r.L.reduce((s,x)=>s+x[0].length+x[1],0),idbSummeZeichen:r.I.reduce((s,x)=>s+x[1],0),idbEintraege:r.I.length,idbOhneDokument:ohneDoc};
 fs.writeFileSync(SP+'/ende-verteilung.json',JSON.stringify(res,null,1));console.log(JSON.stringify(res,null,1).slice(0,6000));process.exit(0)})();
