const verbinde=require('./lib.js');const fs=require('fs');
(async()=>{const W=await verbinde(9602,'/tmp/claude-0/s/038072112491/scratchpad/sp/dl','x',true);
 const fr=await W.rf();await W.mouse(fr.x+(+process.argv[2]||fr.w/2),fr.y+(+process.argv[3]||fr.h/2),1);await W.sleep(800);
 console.log(await W.evalJs(`[...document.querySelectorAll('.lw-ho-panel input, .lw-ho-panel textarea, .lw-ho-seite input, .lw-ho-seite textarea, input[placeholder], textarea')].map(i=>i.tagName+'|'+(i.getAttribute('aria-label')||'')+'|'+i.placeholder+'|'+i.value+'|'+i.className)`));
 const sc=await W.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('insp3.png',Buffer.from(sc.data,'base64'));process.exit(0)})();
