'use strict';
var fs=require('fs'),vm=require('vm'),path=require('path');
var P=process.argv[2], D='/tmp/claude-0/s/114070685768/scratchpad/testdateien';
var ctx={console:console,TextEncoder:TextEncoder};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P+'/lib-neu/parse5.js','utf8'),ctx);ctx.LW={};
vm.runInContext(fs.readFileSync(P+'/src/js/35b-ho-quelle.js','utf8'),ctx);
vm.runInContext(fs.readFileSync(P+'/src/js/35o-ho-band.js','utf8'),ctx);
var Q=ctx.LW.hoQuelle,R=ctx.LW.hoBand.rein;
var ke={kopf:{alle:['{titel}','','']},fuss:{alle:['','Seite {seite}','']},format:'1',abstand:8};
fs.readdirSync(D).filter(f=>/\.html$/.test(f)).forEach(function(f){
  var src=fs.readFileSync(D+'/'+f,'utf8'),a=Q.analysiere(src),r;
  try{r=R.kopffuss(a,ke,{titel:'T',datum:'x'});}catch(e){r={fehler:'EXC '+e.message};}
  console.log(f.padEnd(28),'seiten='+R.seiten(a).length,typeof r==='string'?'wirkt':'ABLEHNT '+r.fehler);
});
