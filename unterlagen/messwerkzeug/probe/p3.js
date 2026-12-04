const setup=require('../lib.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await setup({datei:A+'/testdateien/lzk216-lernende.html',profil:A+'/profil/p1',dl:A+'/dl/p1',chromePort:9811,url:'http://127.0.0.1:9812/neu/index.html'});
 const {evalJs,mouse,mitte,sleep}=W;
 const tabs=await evalJs(`[...document.querySelectorAll('.lw-bo-tab')].map(t=>t.dataset.reiter)`);
 for(const t of tabs){
  const p=await mitte(`document.querySelector('.lw-bo-tab[data-reiter="${t}"]')`);await mouse(p.x,p.y);await sleep(600);
  const r=await evalJs(`(()=>{const c=document.getElementById('lw-band-o-inhalt');const els=[...c.querySelectorAll('button,select,input,[role=menuitem],[data-befehl],[data-funktion]')];
   const attrs=new Set();els.forEach(e=>[...e.attributes].forEach(a=>attrs.add(a.name)));
   return {n:els.length,gruppen:[...c.querySelectorAll('.lw-bo-gruppe')].map(g=>g.dataset.gruppe+(g.offsetParent?'':'(unsichtbar)')+':'+g.querySelectorAll('button,select,input').length),klassen:[...new Set(els.map(e=>e.tagName+'.'+e.className.split(' ')[0]))],attrs:[...attrs]}})()`);
  console.log(t,JSON.stringify(r));
 }
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
