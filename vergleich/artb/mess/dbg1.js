const setup=require('./lib.js');const path=require('path');const fs=require('fs');
const D=__dirname;const FILE=path.join(D,'../dateien/modell-folien.html');
(async()=>{
 const W=await setup(FILE,'p-dbg1');
 const R=await W.rf();console.log('rahmen',JSON.stringify(R));
 await W.shot('dbg1-0');
 console.log('frame state',await W.fev('JSON.stringify({hash:location.hash,on:[...document.querySelectorAll(".slide")].findIndex(s=>s.classList.contains("on")),w:innerWidth,h:innerHeight,notes:document.getElementById("notes").className})'));
 await W.mouse(R.x+R.w-6,R.y+R.h-6);await W.sleep(300);
 await W.tippe('n');await W.sleep(800);
 console.log('nach n',await W.fev('JSON.stringify({notes:document.getElementById("notes").className,act:document.activeElement.tagName})'));
 await W.key('ArrowRight');await W.sleep(800);
 console.log('nach ->',await W.fev('JSON.stringify({hash:location.hash,on:[...document.querySelectorAll(".slide")].findIndex(s=>s.classList.contains("on"))})'));
 await W.shot('dbg1-1');
 await W.stop();
})().catch(e=>{console.error(e.stack);process.exit(1)});
