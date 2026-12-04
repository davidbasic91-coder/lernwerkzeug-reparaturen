// Desktop-Nachbau für den PDF-Schritt (übernommen aus nacht/t4/mess/lib4.js, Bericht vergleich/n4-pdf.md):
// window.claude.use('desktop') liefert fs, childProcess.exec und os über Node, damit LW.app.da() wahr ist und der echte PDF-Code (35i, 35h, 35m) läuft.
// Heimordner = eigener Ordner im Ausgabeordner. Das ist ein Nachbau, nicht die echte Mac-App.
const {exec}=require('child_process');const fs=require('fs');
const SHIM=`(function(){var pend={},n=0;
window.__nr=function(id,ok,val){var p=pend[id];delete pend[id];ok?p.ok(val):p.no(Object.assign(new Error(val.message),{code:val.code}));};
function call(op,args){return new Promise(function(ok,no){var id=++n;pend[id]={ok:ok,no:no};nodeCall(JSON.stringify({id:id,op:op,args:args}));});}
function b64(u){var s='',i=0;for(;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
function unb(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
function enc(d){if(typeof d==='string')return {s:d};if(d instanceof ArrayBuffer)d=new Uint8Array(d);return {b:b64(new Uint8Array(d.buffer,d.byteOffset,d.byteLength))};}
var D={fs:{exists:function(p){return call('exists',[p]);},mkdir:function(p,o){return call('mkdir',[p]);},
 writeFile:function(p,d){return call('write',[p,enc(d)]);},readFile:function(p,e){return call('read',[p]).then(function(b){var u=unb(b);return e?new TextDecoder('utf-8').decode(u):u;});},readdir:function(p){return call('readdir',[p]);},
 rm:function(p){return call('rm',[p]);},rename:function(a,b){return call('rename',[a,b]);},stat:function(p){return call('stat',[p]);}},
 childProcess:{exec:function(c,o){return call('exec',[c,(o&&o.timeout)||120000]);}},
 os:{homedir:function(){return call('home',[]);}},
 shell:{showItemInFolder:function(p){return Promise.resolve();},trashItem:function(p){return call('rm',[p]);}}};
window.__D=D;
window.claude={use:function(n){return Promise.resolve(n==='desktop'?D:null);}};})();`;
function nachbau(HOME){
 fs.mkdirSync(HOME,{recursive:true});
 const ab=p=>{p=String(p);if(p==='~')return HOME;if(p.startsWith('~/'))return HOME+p.slice(1);return p;};
 const log=[];
 async function handle(m,send){
  const {id:rid,op,args}=JSON.parse(m);let ok=true,val=null;
  try{
   if(op==='exists')val=fs.existsSync(ab(args[0]));
   else if(op==='mkdir'){fs.mkdirSync(ab(args[0]),{recursive:true});val=true;}
   else if(op==='write'){const d=args[1];fs.writeFileSync(ab(args[0]),d.s!==undefined?Buffer.from(d.s,'utf8'):Buffer.from(d.b,'base64'));val=true;}
   else if(op==='read')val=fs.readFileSync(ab(args[0])).toString('base64');
   else if(op==='rm'){fs.rmSync(ab(args[0]),{recursive:true,force:true});val=true;}
   else if(op==='rename'){fs.renameSync(ab(args[0]),ab(args[1]));val=true;}
   else if(op==='stat'){const s=fs.statSync(ab(args[0]));val={size:s.size,mtimeMs:s.mtimeMs,mode:s.mode,isFile:true};}
   else if(op==='readdir')val=fs.readdirSync(ab(args[0]),{withFileTypes:true}).map(e=>({name:e.name,isFile:e.isFile(),isDirectory:e.isDirectory()}));
   else if(op==='home')val=HOME;
   else if(op==='exec'){log.push(args[0].slice(0,400));val=await new Promise(r=>exec(args[0].replace("'--headless=new'","'--headless=new' '--use-mock-keychain' '--password-store=basic'"),{timeout:args[1],maxBuffer:1<<28,shell:'/bin/sh',env:Object.assign({},process.env,{HOME:HOME})},(e,so,se)=>r({stdout:so,stderr:se,code:e?(typeof e.code==='number'?e.code:null):0,signal:e&&e.signal||null})));}
  }catch(e){ok=false;val={message:e.message,code:e.code};}
  send('Runtime.evaluate',{expression:`__nr(${rid},${ok},${JSON.stringify(val)})`}).catch(()=>{});
 }
 return {log,HOME,onEvent:(d,send)=>{if(d.method==='Runtime.bindingCalled'&&d.params.name==='nodeCall')handle(d.params.payload,send);},
  einrichten:async(send)=>{await send('Runtime.addBinding',{name:'nodeCall'});await send('Page.addScriptToEvaluateOnNewDocument',{source:SHIM});}};
}
module.exports={nachbau};
