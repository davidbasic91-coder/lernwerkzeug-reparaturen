// Nachprüfung nach dem Lauf: Seite neu laden, alle Dokumente aus der Ablage laden, Marker suchen; Endmessung
const verbinde=require('./lib.js');const fs=require('fs');
const SP='/tmp/claude-0/s/038072112491/scratchpad/sp';
(async()=>{const W=await verbinde(9602,SP+'/dl','http://127.0.0.1:8962/neu/index.html',true);
 await W.ladeSeite();
 const R={};
 R.lesen=await W.evalJs(`(async()=>{const l=await LW.ablage.liste({alle:true});const o=[];for(const e of l){let d=null,fehler=null;try{d=await LW.ablage.laden(e.id)}catch(x){fehler=String(x)}
   const t=d&&JSON.stringify(d);const m=t&&t.match(/ZQ\\d\\dx/g);o.push({id:e.id,titel:e.titel,laenge:t?t.length:null,marker:m?[...new Set(m)]:[],fehler,korb:!!e.korb,seiten:d&&d.seiten&&d.seiten.length})}return o})()`);
 R.endmessung=await W.messe(null);
 if(process.env.NURLESEN){fs.writeFileSync(SP+'/ende-lesen.json',JSON.stringify(R.lesen,null,1));R.lesen.forEach(d=>console.log(d.titel,d.laenge,d.marker,d.fehler));process.exit(0)}
 // Grenze localStorage (Probe mit Wegwerf-Schlüssel, danach entfernt)
 R.lsProbe=await W.evalJs(`(()=>{const k='zz-probe';let n=0,schritt=100000,t='x'.repeat(schritt);let ok=0;try{while(true){localStorage.setItem(k,'x'.repeat(ok+schritt));ok+=schritt;if(ok>12e6)break}}catch(e){var name=e.name}
   let f=ok;let s=10000;try{while(s>=1){try{localStorage.setItem(k,'x'.repeat(f+s));f+=s}catch(e){s=Math.floor(s/10)}}}catch(e){}
   localStorage.removeItem(k);return {grenzeEinSchluesselZeichen:f,fehlername:name}})()`);
 R.nachProbe=await W.evalJs(`(()=>{let n=0;for(let i=0;i<localStorage.length;i++)n+=localStorage.key(i).length+localStorage.getItem(localStorage.key(i)).length;return n})()`);
 R.fehler=W.fehler(0);
 fs.writeFileSync(SP+'/ende.json',JSON.stringify(R,null,1));
 console.log(JSON.stringify({docs:R.lesen.length,lsProbe:R.lsProbe,nachProbe:R.nachProbe,fehler:R.fehler.length}));
 R.lesen.forEach(d=>console.log(d.titel,d.laenge,d.marker,d.fehler));
 process.exit(0)})();
