const verbinde=require('./lib.js');const fs=require('fs');const SP='/tmp/claude-0/s/038072112491/scratchpad/sp';
(async()=>{const W=await verbinde(9602,SP+'/dl','http://127.0.0.1:8962/neu/index.html',true);await W.ladeSeite();
 const m=await W.messe(null);const o={usage:m.usage,quota:m.quota,usageDetails:m.usageDetails,opfsBytes:m.opfsBytes,ls:m.ls,idb:m.idb.map(d=>({name:d.name,stores:d.stores&&Object.fromEntries(Object.entries(d.stores).map(([k,v])=>[k,{eintraege:v.eintraege,zeichen:v.zeichen}]))}))};
 fs.writeFileSync(SP+'/'+process.argv[2]+'-endstand.json',JSON.stringify(o,null,1));console.log(JSON.stringify(o));
 if(process.argv[3]==='close')await W.send('Browser.close').catch(()=>{});process.exit(0)})();
