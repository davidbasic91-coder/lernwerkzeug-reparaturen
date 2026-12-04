// nacht-par-a: wie t3/status.js, aber mit 35o UND 35p-a-master.js aus dem Zweig pa
const fs=require('fs'),vm=require('vm');const P='/private/tmp/claude-501/s/158647620193/scratchpad/nacht/pa/src/js/';
const ctx={console,document:{},setTimeout,window:null};ctx.window=ctx;ctx.LW={ui:{},an(){},hoQuelle:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P+'35o-ho-band.js','utf8'),ctx);
try{vm.runInContext(fs.readFileSync(P+'35p-a-master.js','utf8'),ctx);}catch(e){console.log('35p-a laden:',e.message);}
const B=ctx.LW.hoBand;
const inv=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(l=>/^\| \d+ \|/.test(l)).map(l=>{const c=l.split('|').map(x=>x.trim());return {nr:+c[1],id:c[2].replace(/`/g,'')};});
const z={};inv.forEach(r=>{const s=B.betroffen(r.id)?B.status(r.id):'durch';z[s]=(z[s]||0)+1;});console.log(inv.length,z);
const M=['master.dialog','master.zeigen','muster.ueberschreiben','muster.loesen','muster.zuruecksetzen','muster.anwenden','design.zeigen','design.anwenden','design.entfernen','vorlagenpaket.zeigen','vorlagenpaket.anwenden','blattdesign.zeigen','blattdesign.anwenden','blattdesign.entfernen','seitenvorlage.zeigen','band:katalog:designs'];
console.log(M.map(i=>i+'='+B.status(i)).join('  '));
