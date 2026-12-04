const oeffnen=require('../gemeinsam.js');
(async()=>{
 const A='/private/tmp/claude-501/s/640766300554/scratchpad/abc';
 const W=await oeffnen({datei:A+'/testdateien/'+process.argv[2]+'.html',name:'p7',port:9811,server:9812,out:A});
 console.log('setup',W.setupFehler,W.quelleGleichDatei);
 for(const a of ['wort','absatz','liste','tabelle','bild','objekt','link','ueberschrift','keins']){
  console.log(a,'n=',await W.zielAnzahl(a));
  const r=await W.zielWaehlen(a);console.log(JSON.stringify(r));
  const tabs=(await W.reiterListe()).map(t=>t.id).join(',');
  const fr=await W.evalJs(`[...document.querySelectorAll('#lw-band-o-inhalt [data-befehl],#lw-band-o-inhalt [data-funktion]')].filter(b=>b.getAttribute('aria-disabled')!=='true').length`);
  console.log('  tabs',tabs,'frei',fr);
 }
 await W.stop();
})().catch(e=>{console.error(e);process.exit(1)});
