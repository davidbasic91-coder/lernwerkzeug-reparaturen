const setup=require('../lib.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await setup({datei:A+'/testdateien/'+(process.argv[2]||'lzk216-lernende')+'.html',profil:A+'/profil/p1',dl:A+'/dl/p1',chromePort:9811,url:'http://127.0.0.1:9812/neu/index.html'});
 const {evalJs,mouse,mitte,sleep,fev,rf}=W;
 const fr=await rf();
 const st=async(l)=>{console.log(l,JSON.stringify(await evalJs(`(()=>{const w=LW.hoOriginal.wahl();return {wahl:w&&JSON.stringify(w).slice(0,150),tabs:[...document.querySelectorAll('.lw-bo-tab')].map(t=>t.dataset.reiter).join(','),freigeschaltet:[...document.querySelectorAll('#lw-band-o-inhalt [data-befehl],#lw-band-o-inhalt [data-funktion]')].filter(b=>b.getAttribute('aria-disabled')!=='true').length}})()`)))};
 await st('start');
 const p=await fev(`(()=>{const e=[...document.querySelectorAll('p')].find(p=>p.getBoundingClientRect().width>100&&p.textContent.length>40);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+30,y:r.y+r.height/2,w:innerWidth,t:e.textContent.slice(0,40)}})()`);
 console.log(JSON.stringify(p));
 const k=fr.w/p.w;
 await mouse(fr.x+p.x*k,fr.y+p.y*k,1);await sleep(1000);await st('1 klick');
 console.log(await evalJs(`JSON.stringify(LW.hoBand.sel||null)`));
 await sleep(2000);await st('nach 3s');console.log(await evalJs(`JSON.stringify(LW.bandO.sichtbareReiter().map(r=>r.id))+JSON.stringify(LW.bandKontext.stand())+' '+document.querySelectorAll('.lw-bo-tab').length+' '+JSON.stringify(LW.BAND_O.kontext.map(k=>k.id))`));
 console.log(await evalJs(`JSON.stringify(LW.hoBand.sel||null)`));
 console.log(await fev(`String(getSelection())+'|'+(document.querySelector('[contenteditable]:not([contenteditable=false])')?'ce':'-')`));
 const tp=await mitte(`document.querySelector('.lw-bo-tab[data-reiter="layout"]')`);await mouse(tp.x,tp.y);await sleep(800);console.log('nach Reiterwechsel',await evalJs(`[...document.querySelectorAll('.lw-bo-tab')].map(t=>t.dataset.reiter).join(',')`));
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
