// Harness ls107b: öffnet eine Testdatei im echten Werkzeug und klopft die Skript-Textstellen (wie endmessung Schritt 8), mit Diagnose.
const SCR=process.env.EM_SCR||'/tmp/claude-0/s/114070685768/scratchpad';
const setup=require(SCR+'/endmessung/lib.js');const fs=require('fs'),{spawn}=require('child_process'),cr=require('crypto');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const REPO=process.argv[2],OUT=process.argv[3],DN=process.argv[4]||'lernbegleiter-ls107',CP=+process.env.CP||9945,SP=+process.env.SP||9995;
module.exports=async function(fn){
 fs.mkdirSync(OUT,{recursive:true});
 const lg=fs.openSync(OUT+'/server.log','a');const srv=spawn('/usr/bin/python3',['-I','-m','http.server',String(SP),'--bind','127.0.0.1'],{cwd:REPO,stdio:['ignore',lg,lg]});
 await sleep(800);
 const FILE=(process.env.EM_DATEIEN||SCR+'/testdateien')+'/'+DN+'.html';
 const W=await setup({datei:FILE,profil:OUT+'/profil',dl:OUT+'/dl/x',chromePort:CP,url:`http://127.0.0.1:${SP}/neu/index.html`});
 try{ if(W.setupFehler)throw new Error(W.setupFehler); await fn(W,FILE); }
 catch(e){console.error('FEHLER',e.stack)} finally{await W.stop();srv.kill();}
};
