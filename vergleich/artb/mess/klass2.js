'use strict';
var fs=require('fs'),vm=require('vm'),path=require('path');
var P=''+(process.env.WORKTREE||'.')+'';
var ctx={console:console,TextEncoder:TextEncoder,Date:Date,Math:Math,JSON:JSON,WeakMap:WeakMap,WeakSet:WeakSet};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P+'/lib-neu/parse5.js','utf8'),ctx);ctx.LW={};
['35b-ho-quelle','35c-ho-bruecke','35q-ho-erzeugt'].forEach(function(f){vm.runInContext(fs.readFileSync(P+'/src/js/'+f+'.js','utf8'),ctx);});
var Q=ctx.LW.hoQuelle,E=ctx.LW.hoErzeugt;
var f=process.argv[2];var src=fs.readFileSync((process.env.ARTB_DATEIEN||'dateien')+'/'+f+'.html','utf8');
var a=Q.analysiere(src);
var lits=E.literale(a);console.log('literale',lits.length);
// DATA.slides
var m=/const DATA = (\{.*\});\n/.exec(src);var D=JSON.parse(m[1]);
var txt=[];
D.slides.forEach(function(s,i){var re=/(<([a-zA-Z0-9]+)\b([^<>]*)>)([^<>]+)</g,x;while((x=re.exec(s.html)))if(/\S/.test(x[4])){var c=/class="([^"]*)"/.exec(x[3]);txt.push([i,x[4],{tag:x[2].toLowerCase(),cls:c?c[1]:''}]);}});
console.log('slidetexte',txt.length);
var dec=function(t){return t.replace(/&shy;/g,'­').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ');};
var res={};
txt.slice(0,400).forEach(function(t){var T=dec(t[1]);var k=E.klassifiziere(a,[T],{eltern:t[2]})[0];var key=k.art+(k.grund?'-'+k.grund:'');res[key]=(res[key]||0)+1;if(key!=='l')console.log(t[0],JSON.stringify(T.slice(0,60)),key);});
console.log(res);
