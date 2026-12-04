const setup=require('../lib.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await setup({datei:A+'/testdateien/'+(process.argv[2]||'lzk216-lernende')+'.html',profil:A+'/profil/p1',dl:A+'/dl/p1',chromePort:9811,url:'http://127.0.0.1:9812/neu/index.html'});
 const {evalJs,mouse,mitte,sleep,fev,rf}=W;
 console.log('setup',W.setupFehler);
 console.log(await evalJs(`Object.keys(LW.hoOriginal).join(' ')`));
 const info=await fev(`(()=>{const o={};o.tags={};document.querySelectorAll('body *').forEach(e=>o.tags[e.tagName]=(o.tags[e.tagName]||0)+1);o.title=document.title;o.w=innerWidth;o.h=innerHeight;o.len=document.body.innerText.length;return o})()`);
 console.log(JSON.stringify(info));
 console.log(JSON.stringify(await rf()));
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
