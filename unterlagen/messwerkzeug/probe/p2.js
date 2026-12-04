const setup=require('../basis/lib.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await setup({datei:A+'/testdateien/lzk216-lernende.html',profil:A+'/profil/p1',dl:A+'/dl/p1',chromePort:9811,url:'http://127.0.0.1:9812/neu/index.html',nurLaden:true});
 const {send,evalJs,mouse,mitte,tippe,key,sleep,ev}=W;
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 await mouse(5,5);
 const pk=await mitte(`[...document.querySelectorAll('button')].find(b=>/Befehle suchen/.test(b.textContent))`);await mouse(pk.x,pk.y);await sleep(800);
 await tippe('HTML-Dossier übernehmen');await sleep(800);await key('Enter');await sleep(1500);
 const fc=ev.filter(e=>e.method==='Page.fileChooserOpened');
 console.log(JSON.stringify(fc.map(e=>e.params)));
 console.log(await evalJs('navigator.userAgent'));
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
