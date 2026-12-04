const setup=require('./lib.js');const fs=require('fs');
const D='/tmp/claude-0/s/038072112491/scratchpad/inv/';
const ids=JSON.parse(fs.readFileSync(D+'ids-eigen.json'));
(async()=>{
 const out={};
 for(const [name,datei] of [['modell-original',D+'td/modell-original.html'],['ls208-loesungen',D+'td/ls208-loesungen.html']]){
  const W=await setup({datei,profil:D+'profil',dl:D+'dl',chromePort:9601,url:'http://127.0.0.1:8961/neu/index.html'});
  const r={setupFehler:W.setupFehler||null,toasts:W.setupToasts||null};
  try{
   r.offen=await W.evalJs(`(()=>{var o=LW.hoOriginal.offen&&LW.hoOriginal.offen();return o?{typ:typeof o,keys:Object.keys(o).slice(0,8)}:null})()`);
   r.api=await W.evalJs(`Object.keys(LW.hoBand).filter(k=>/status|grund|betroffen|aktiv/i.test(k))`);
   r.res=await W.evalJs(`(()=>{var D=0;return ${JSON.stringify(ids.map(x=>x.id))}.map(function(id){return {id:id,status:LW.hoBand.status(id),grund:LW.hoBand.grundText(id),aktiv:LW.hoBand.aktiv(id)}})})()`);
   await W.send('Page.captureScreenshot',{format:'png'}).then(s=>fs.writeFileSync(D+(name==='modell-original'?'original.png':'original-2.png'),Buffer.from(s.data,'base64')));
  }catch(e){r.fehlerAbfrage=e.message}
  r.konsolenfehler=W.fehler();r.zahlEreignisse=W.ev.length;
  out[name]=r;await W.stop();await new Promise(r=>setTimeout(r,1500));
 }
 fs.writeFileSync(D+'roh.json',JSON.stringify(out,null,1));console.log('fertig');
})().catch(e=>{console.log('FEHLER',e);process.exit(1)});
