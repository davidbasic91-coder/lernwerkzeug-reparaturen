const setup=require('../lib.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await setup({datei:A+'/testdateien/lzk216-lernende.html',profil:A+'/profil/p1',dl:A+'/dl/p1',chromePort:9811,url:'http://127.0.0.1:9812/neu/index.html'});
 const {evalJs,mouse,mitte,sleep}=W;
 const tabs=process.argv.slice(2);
 for(const t of tabs){
  const p=await mitte(`document.querySelector('.lw-bo-tab[data-reiter="${t}"]')`);await mouse(p.x,p.y);await sleep(600);
  const r=await evalJs(`(()=>{const c=document.getElementById('lw-band-o-inhalt');return [...c.querySelectorAll('button,select,input')].map(e=>{const g=e.closest('.lw-bo-gruppe');return [g&&g.dataset.gruppe,e.tagName[0]+'.'+e.className.split(' ')[0].replace('lw-bo-',''),e.dataset.befehl||e.dataset.funktion||'',(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,28),e.getAttribute('aria-disabled')==='true'?'G':'',e.hasAttribute('data-lw-ho-grund')?'H':'',e.offsetParent?'':'u',e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')||''].join(' | ')})})()`);
  console.log('== '+t);console.log(r.join('\n'));
 }
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
