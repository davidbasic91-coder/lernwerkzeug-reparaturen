// Misst Skript-Text-Stellen einer Datei im echten Werkzeug: alle Textknoten der Ansicht ohne Quelltext-Herkunft, klassifiziert wie das Werkzeug (35q) und mit E.stelle
const setup=require('./lib.js');const fs=require('fs');const path=require('path');
const D=__dirname,A=path.join(D,'../dateien');const kurz=process.argv[2];const FILE=path.join(A,kurz+'.html');
(async()=>{
 const W=await setup(FILE,'p-mess-'+kurz+'-'+Date.now());
 const texte=await W.fev(`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3){if(/\\S/.test(k.data))l.push(k.data);}else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);return l;})()`);
 console.log('Textknoten (nicht leer) im Rahmen:',texte.length);
 const r=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse(),E=LW.hoErzeugt,Q=LW.hoQuelle;const pool=Q.alleTexte(a).filter(t=>t.q&&t.i>=0&&t.s!=null).map(t=>t.wert);const T=${JSON.stringify(texte)};
  const ls=E.literale(a);const aus={q:0,l:{},x:{},k:0,w:0};const liste=[];
  T.forEach(t=>{ if(pool.indexOf(t)>=0){aus.q++;return;} const kl=E.klassifiziere(a,[t],{})[0]; if(kl.art==='k'){aus.k++;liste.push(['k',t.slice(0,50)]);return;} if(kl.art==='w'){aus.w++;return;}
    if(kl.art==='l'){const lit=ls[kl.segs[0].lit];const st=E.stelle(a.src,lit);const key=(kl.html?'html:':'rein:')+(st.art||('nein-'+st.grund));aus.l[key]=(aus.l[key]||0)+1;liste.push(['l/'+key,t.slice(0,50)]);}
    else{aus.x[kl.grund]=(aus.x[kl.grund]||0)+1;liste.push(['x/'+kl.grund,t.slice(0,50)]);}});
  return JSON.stringify({aus,liste});})()`);
 const o=JSON.parse(r);console.log(JSON.stringify(o.aus,null,1));fs.writeFileSync(D+'/mess107-'+kurz+'.json',JSON.stringify(o,null,1));
 await W.stop();
})().catch(e=>{console.error('FEHLER',e.stack);process.exit(1)});
