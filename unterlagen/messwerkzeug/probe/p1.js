const setup=require('../lib.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await setup({datei:A+'/testdateien/lzk216-lernende.html',profil:A+'/profil/p1',dl:A+'/dl/p1',chromePort:9811,url:'http://127.0.0.1:9812/neu/index.html'});
 console.log('setupFehler',W.setupFehler,W.T);
 const r=await W.evalJs(`(()=>{const b=document.getElementById('lw-band');return {html:b?b.outerHTML.length:0,tabs:[...document.querySelectorAll('.lw-bo-tab')].map(t=>t.dataset.reiter+':'+t.textContent.trim()+':'+!!t.offsetParent)}})()`);
 console.log(JSON.stringify(r));
 const h=await W.evalJs(`document.getElementById('lw-band').outerHTML.slice(0,6000)`);
 console.log(h);
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
