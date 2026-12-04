const verbinde=require('./lib.js');const fs=require('fs');
(async()=>{const W=await verbinde(9602,'/tmp/claude-0/s/038072112491/scratchpad/sp/dl','x',true);
 const fr=await W.rf();
 const w=process.argv[2];
 const POSW=(w)=>`(()=>{const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+${JSON.stringify(w)}+'(?![\\\\p{L}\\\\p{N}])','u');const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t,m;while((t=tw.nextNode())){if(t.parentElement.closest('script,style,template'))continue;m=re.exec(t.data);if(m)break}if(!t)return null;const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+${JSON.stringify(w)}.length);const b=r.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,vis:b.height>0}})()`;
 const p=await W.fev(POSW(w));console.log(p);
 const k=fr.w/p.innerW;await W.mouse(fr.x+p.x*k,fr.y+p.y*k,+(process.argv[3]||2));await W.sleep(1000);
 console.log(await W.fev(`[...document.querySelectorAll('[contenteditable]')].map(e=>e.tagName+':'+e.getAttribute('contenteditable'))`), await W.evalJs('window.__spion&&window.__spion.toasts'));
 const sc=await W.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('insp2.png',Buffer.from(sc.data,'base64'));process.exit(0)})();
