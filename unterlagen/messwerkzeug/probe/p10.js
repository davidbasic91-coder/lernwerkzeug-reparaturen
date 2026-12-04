const oeffnen=require('../gemeinsam.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await oeffnen({datei:A+'/testdateien/lzk216-lernende.html',name:'p10',port:9811,server:9812,out:A,pfad:'skripte/band-abc/neu-gegenprobe'});
 await W.zielWaehlen('wort');
 console.log(await W.evalJs(`(async()=>{await LW.hoBand.fuehre('text.kursiv');return [window.__gpD, typeof LW.herunterladen, LW.herunterladen.toString().slice(0,200)]})()`));
 await W.stop();
})();
