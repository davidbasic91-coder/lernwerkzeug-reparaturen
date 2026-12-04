const oeffnen=require('../gemeinsam.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await oeffnen({datei:A+'/testdateien/modell.html',name:'p7',port:9811,server:9812,out:A});
 const {evalJs,mouse,key,sleep}=W;
 const w=async(l)=>console.log(l,JSON.stringify(await evalJs('LW.hoOriginal.wahl()&&{q:LW.hoOriginal.wahl().q}')),JSON.stringify(await evalJs('LW.hoBand.sel&&{q:LW.hoBand.sel.q}')));
 await W.zielWaehlen('absatz');await w('gewählt');
 const fr=await W.rf();
 await mouse(fr.x+3,fr.y+3,1);await sleep(800);await w('Klick 3,3');
 await mouse(fr.x+fr.w-4,fr.y+fr.h-4,1);await sleep(800);await w('Klick rechts unten');
 await mouse(fr.x+fr.w/2,fr.y+3,1);await sleep(800);await w('Klick oben Mitte');
 await W.zielWaehlen('absatz');
 await W.fev(`document.body.focus()`).catch(()=>{});
 await key('Escape');await sleep(500);await w('Esc nach Fokus Rahmen');
 console.log(await W.fev(`JSON.stringify([innerWidth,innerHeight,document.body.getBoundingClientRect().width,document.documentElement.scrollWidth,getComputedStyle(document.body).margin])`));
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
