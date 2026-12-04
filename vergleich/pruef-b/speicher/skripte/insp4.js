const verbinde=require('./lib.js');const fs=require('fs');
(async()=>{const W=await verbinde(9602,'/tmp/claude-0/s/038072112491/scratchpad/sp/dl','x',true);
 const tp=await W.mitte(`[...document.querySelectorAll('.lw-bo-tab')].find(b=>b.textContent.trim()==='${process.argv[2]}')`);await W.mouse(tp.x,tp.y);await W.sleep(800);
 console.log(await W.evalJs(`[...document.querySelectorAll('.lw-bo-gruppe')].filter(g=>g.offsetParent).map(g=>(g.dataset.name||g.dataset.gruppe)+': '+[...g.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.dataset.befehl||'')+'='+(b.getAttribute('aria-label')||b.textContent.trim())).join(' | '))`));
 process.exit(0)})();
