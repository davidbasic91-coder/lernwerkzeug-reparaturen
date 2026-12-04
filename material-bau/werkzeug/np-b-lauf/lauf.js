// Belege je ID nach Regel 6: «HTML herunterladen» -> sha256; die heruntergeladene Datei neu öffnen, Wirkung im Rahmen messen;
// Rückgängig -> herunterladen -> sha gleich dem Original. Aufruf: node lauf.js [stufe …]
const lib=require('./lib.js'),fs=require('fs'),path=require('path');
const ERG=path.join(__dirname,'ergebnis.json');
const erg=fs.existsSync(ERG)?JSON.parse(fs.readFileSync(ERG,'utf8')):{};
const nur=process.argv.slice(2);
(async()=>{const h=await lib.start();const {ev,fev,klick,ziehe,maus,taste,tippe,ruhe,oeffne,dlSha,sha,warte}=h;
  const log=(k,v)=>console.log(k,typeof v==='string'?v:JSON.stringify(v).slice(0,700));
  const ATTR=async()=>fev(`(function(){var e=document.querySelector('body *');for(var n=document.body;n;n=n.firstElementChild){for(var i=0;i<n.attributes.length;i++)if(/^data-lw-q/.test(n.attributes[i].name))return n.attributes[i].name;}return null;})()`);
  const mitte=async q=>fev(`(function(){var A=${JSON.stringify(await ATTR())};var e=document.querySelector('['+A+'="${q}"]');if(!e)return null;e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};})()`);
  const griff=async n=>fev(`(function(){var g=document.querySelector('[data-lw-pb="${n}"]');if(!g||g.parentNode.style.display==='none')return null;var r=g.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
  const stand=()=>ev('JSON.stringify(LW.hoOriginal.verlaufStand())').then(JSON.parse);
  const quelle=()=>ev('LW.hoOriginal.quelle()');
  const patch=async(a,b)=>ev(`(function(){var p=LW.hoQuelle.patch(${JSON.stringify(a)},${JSON.stringify(b)});return {alt:p.alt.slice(0,500),neu:p.neu.slice(0,700),start:p.start};})()`);
  const wahl=async q=>{const m=await mitte(q);await klick(m.l+Math.min(8,m.w/2),m.t+Math.min(8,m.h/2));await warte(600);const w=await ev('LW.hoOriginal.wahl()&&LW.hoOriginal.wahl().q');if(w!==q)throw new Error('Klick wählte q'+w+' statt q'+q);return w;};
  const rueck=async n=>{for(let i=0;i<n;i++){await ev('LW.hoOriginal.rueckgaengig();1');await warte(900);}await ruhe();};
  /* Regel 6: tun() ändert; wirkung(text) misst in der neu geöffneten Datei */
  async function regel6(id,datei,tun,wirkung,mehr){
    const b={id,datei};const roh=fs.readFileSync(path.join(h.KOPIEN,datei));b.shaOriginal=sha(roh);
    b.oeffnen=await oeffne(datei);await ruhe();
    const s0=await stand(),q0=await quelle();
    b.tun=await tun();await ruhe(800);
    const s1=await stand(),q1=await quelle();b.schritte=s1.rueck-s0.rueck;b.letzter=s1.letzter;b.unterschied=await patch(q0,q1);
    const d1=await dlSha();b.download1={datei:d1&&d1.datei,sha:d1&&d1.sha,anders:!!d1&&d1.sha!==b.shaOriginal};
    if(mehr&&mehr.vorRueck)b.vorRueck=await mehr.vorRueck();
    await rueck(b.schritte);
    const d2=await dlSha();b.download2={datei:d2&&d2.datei,sha:d2&&d2.sha,gleichOriginal:!!d2&&d2.sha===b.shaOriginal};
    if(d1&&wirkung){const t=d1.text.replace(/^﻿/,'');b.neuGeoeffnet=await oeffne(datei,t);await ruhe();b.wirkung=await wirkung(t,b.tun);}
    erg[id]=b;fs.writeFileSync(ERG,JSON.stringify(erg,null,1));log(id,{schritte:b.schritte,letzter:b.letzter,dl1anders:b.download1.anders,dl2gleich:b.download2.gleichOriginal,wirkung:b.wirkung,tun:b.tun});
    return b;
  }
  const lauf=n=>!nur.length||nur.indexOf(n)>=0;
  try{
    log('Downloads-Ordner vorher',require('child_process').execSync('ls ~/Downloads | wc -l').toString().trim());
    /* ---------- maus:groesse: Griff unten rechts ziehen ---------- */
    if(lauf('groesse'))await regel6('maus:groesse','lzk210-lernende.html',async()=>{
      const q=await fev(`(function(){var A=${JSON.stringify(await ATTR())};var l=[].slice.call(document.querySelectorAll('['+A+']')).filter(function(e){var r=e.getBoundingClientRect(),cs=getComputedStyle(e);return /^(DIV|P|H2|H3|SPAN|TD)$/.test(e.tagName)&&!e.querySelector('['+A+']')&&!e.classList.contains('page')&&cs.display!=='inline'&&cs.display!=='table-cell'&&r.width>60&&r.height>15&&r.height<300&&r.top>80&&r.top<700;});return l.length?+l[0].getAttribute(A):0;})()`);
      const m0=await mitte(q);const w=await wahl(q);const g=await griff('g-se');
      await ziehe(g.x,g.y,g.x+40,g.y+30);await warte(900);
      return {q,gewaehlt:w,griff:g,vorher:{b:Math.round(m0.w),h:Math.round(m0.h)},stilVorher:null};
    },async(t,u)=>{const A=await ATTR();return fev(`(function(){var e=document.querySelector('[${A}="${u.q}"]');if(!e)return null;var b=e.getBoundingClientRect();return {q:${u.q},style:e.getAttribute('style'),b:Math.round(b.width),h:Math.round(b.height)};})()`);});
    /* ---------- maus:drehen: runder Griff ---------- */
    if(lauf('drehen'))await regel6('maus:drehen','lzk210-lernende.html',async()=>{
      const q=await fev(`(function(){var A=${JSON.stringify(await ATTR())};var l=[].slice.call(document.querySelectorAll('['+A+']')).filter(function(e){var r=e.getBoundingClientRect();return /^(DIV|P|H1|H2)$/.test(e.tagName)&&!e.querySelector('['+A+']')&&!e.classList.contains('page')&&r.width>60&&r.height>15&&r.height<200&&r.top>80&&r.top<700;});return l.length?+l[l.length>1?1:0].getAttribute(A):0;})()`);
      const w=await wahl(q);const g=await griff('g-drehen');const m=await mitte(q);
      /* Kreisbogen um die Mitte, 30° im Uhrzeigersinn, mit Umschalt (15°-Schritte) */
      const cx=m.x,cy=m.y,rad=Math.hypot(g.x-cx,g.y-cy),w0=Math.atan2(g.y-cy,g.x-cx);
      await maus('mouseMoved',g.x,g.y);await maus('mousePressed',g.x,g.y);
      for(let k=1;k<=10;k++){const a=w0+(Math.PI/6+0.02)*k/10;await maus('mouseMoved',cx+rad*Math.cos(a),cy+rad*Math.sin(a),{buttons:1,modifiers:8});await warte(30);}
      const a=w0+Math.PI/6+0.02;await maus('mouseReleased',cx+rad*Math.cos(a),cy+rad*Math.sin(a),{modifiers:8});await warte(900);
      return {q,gewaehlt:w,griff:g};
    },async(t,u)=>{const A=await ATTR();return fev(`(function(){var e=document.querySelector('[${A}="${u.q}"]');return e?{q:${u.q},style:e.getAttribute('style'),rotate:getComputedStyle(e).rotate}:null;})()`);});
    /* ---------- maus:gummiband: Band auf leerer Fläche, dann Gruppieren (schreibt) ---------- */
    if(lauf('gummiband'))await regel6('maus:gummiband','lzk210-lernende.html',async()=>{
      const A=await ATTR();
      const z=await fev(`(function(){var A=${JSON.stringify(A)};var p=document.querySelector('.page');p.scrollIntoView({block:'start'});var r=p.getBoundingClientRect();var k=[].slice.call(p.children).filter(function(e){var b=e.getBoundingClientRect();return e.hasAttribute(A)&&b.height>5&&b.top>r.top&&b.bottom<r.top+600;});var a=k[1],b=k[3];var ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();var L=Math.min.apply(0,k.slice(1,4).map(function(e){return e.getBoundingClientRect().left;})),R=Math.max.apply(0,k.slice(1,4).map(function(e){return e.getBoundingClientRect().right;})),B=Math.max.apply(0,k.slice(1,4).map(function(e){return e.getBoundingClientRect().bottom;}));return {x0:L-3,y0:ra.top-3,x1:R+3,y1:B+3,qs:k.slice(1,4).map(function(e){return +e.getAttribute(A);}),tags:k.slice(1,4).map(function(e){return e.tagName+'.'+e.className;})};})()`);
      await ev('window.__gb=[];LW.an("ho-pb-gummiband",function(m){window.__gb.push(m.anzahl);});1');
      await ziehe(z.x0,z.y0,z.x1,z.y1);await warte(900);
      const mehr=await ev('JSON.stringify(LW.hoBand.mehr)');const gb=await ev('window.__gb');
      const grund=await ev('JSON.stringify(LW.hoBand.rein.gruppieren(LW.hoOriginal.analyse(),LW.hoBand.mehr.slice()).fehler||null)');const g=await ev('Promise.resolve(LW.hoBand.fuehre("objekt.gruppieren")).then(function(x){return !!x;})');await warte(900);
      return {band:z,gewaehlt:JSON.parse(mehr),meldung:gb,gruppiert:g,grund};
    },async()=>fev(`(function(){var g=[].slice.call(document.querySelectorAll('.page > div')).filter(function(e){return e.children.length>=3&&!e.className;});return g.length?{gruppe:g[0].outerHTML.slice(0,120),kinder:g[0].children.length}:null;})()`));
    /* ---------- maus:fuehrungslinien + objekt.einrasten: Frei verschieben, Linien während des Ziehens, eingerasteter Wert ---------- */
    if(lauf('einrasten')){
      for(const [id,an] of [['maus:fuehrungslinien',true],['objekt.einrasten',false]])await regel6(id,'lzk210-lernende.html',async()=>{
        const A=await ATTR();
        if(id==='maus:fuehrungslinien'){await ev('LW.hoBand.fuehre("maus:fuehrungslinien")');}
        else{await ev('LW.hoBand.fuehre("objekt.einrasten")');}
        await warte(400);const zust=await ev('JSON.stringify(LW.hoPB.letzterStand)');
        const z=await fev(`(function(){var A=${JSON.stringify(A)};var l=[].slice.call(document.querySelectorAll('.page ['+A+']')).filter(function(e){var r=e.getBoundingClientRect();return /^(DIV|P|H2|H3)$/.test(e.tagName)&&e.parentNode.classList.contains('page')&&r.width>100&&r.width<620&&r.height>15&&r.height<200&&r.top>150&&r.top<700;});var e=l[0];var r=e.getBoundingClientRect();return {q:+e.getAttribute(A),l:r.left,t:r.top,w:r.width,h:r.height};})()`);
        await wahl(z.q);await ev('LW.hoBand.fuehre("objekt.frei")');await warte(400);
        /* 3 px nach rechts, 2 px nach unten: mit Einrasten springt die Kante zurück auf die Spalte (dx 0), ohne bleibt dx 3 */
        const x0=z.l+10,y0=z.t+Math.min(8,z.h/2);let linien=null;
        await ziehe(x0,y0,x0+3,y0+2,{schritte:6,mitte:async()=>{linien=await fev(`(function(){var l=document.querySelector('[data-lw-pb="linien"]');return l?l.children.length:0;})()`);}});
        await warte(900);await ev('LW.hoBand.fuehre("objekt.frei")');
        return {stand:JSON.parse(zust),q:z.q,linienWaehrendZiehen:linien};
      },null,{vorRueck:async()=>ev('(function(){var a=LW.hoOriginal.quelle();var m=/translate:\\s*([^;"]+)/.exec(a);return m?m[1]:null;})()')});
      /* Gegenprobe objekt.einrasten wieder an */
      await ev('LW.hoBand.fuehre("objekt.einrasten")');
    }
  }catch(e){log('FEHLER',e.stack.slice(0,800));}
  log('Rahmen erreicht über',h.weg.art);log('Konsole',h.konsole.slice(0,12));
  log('Downloads-Ordner nachher',require('child_process').execSync('ls ~/Downloads | wc -l').toString().trim());
  await h.ende();})();
