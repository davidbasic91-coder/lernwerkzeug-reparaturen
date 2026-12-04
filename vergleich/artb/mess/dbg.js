var fs=require('fs'),vm=require('vm');var P=''+(process.env.WORKTREE||'.')+'';
var ctx={console:console,TextEncoder:TextEncoder,Date:Date,Math:Math,JSON:JSON,WeakMap:WeakMap,WeakSet:WeakSet};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P+'/lib-neu/parse5.js','utf8'),ctx);ctx.LW={};
['35b-ho-quelle','35c-ho-bruecke','35q-ho-erzeugt'].forEach(function(f){vm.runInContext(fs.readFileSync(P+'/src/js/'+f+'.js','utf8'),ctx);});
var SE = '<script>var d={"html":"<h1>Transparente Leistungs&shy;erwartungen.</h1><p>Fisch &amp; Chips</p>"};</script>';
var a=ctx.LW.hoQuelle.analysiere(SE);console.log(JSON.stringify(ctx.LW.hoErzeugt.klassifiziere(a,['Chips'])));
