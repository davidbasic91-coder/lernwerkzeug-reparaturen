const oeffnen=require('../gemeinsam.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await oeffnen({datei:A+'/testdateien/lzk216-lernende.html',name:'p7',port:9811,server:9812,out:A});
 const r=await W.evalJs(`(()=>{const B=LW.BAND_O;const o={};for(const k of Object.keys(B)){o[k]=Array.isArray(B[k])?B[k].map(r=>r.id+':'+(r.gruppen||[]).length):typeof B[k]}
  const g=B.dokument[0].gruppen[0];o.beispiel=JSON.stringify(g,(k,v)=>typeof v==='function'?'fn':v).slice(0,1500);
  o.bef=LW.hoBand.befehle().length;return o})()`);
 console.log(JSON.stringify(r,null,1));
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
