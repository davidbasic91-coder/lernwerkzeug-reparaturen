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
  const griff2=async n=>fev(`(function(){var g=document.querySelector('[data-lw-pb="${n}"]');if(!g)return null;var r=g.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
  const stand=()=>ev('JSON.stringify(LW.hoOriginal.verlaufStand())').then(JSON.parse);
  const quelle=()=>ev('LW.hoOriginal.quelle()');
  const patch=async(a,b)=>ev(`(function(){var p=LW.hoQuelle.patch(${JSON.stringify(a)},${JSON.stringify(b)});return {alt:p.alt.slice(0,500),neu:p.neu.slice(0,700),start:p.start};})()`);
  /* Punkt im Element, an dem wirklich dieses Element getroffen wird (nicht ein Kind): Gitter, elementFromPoint */
  const punkt=async q=>fev(`(function(){var A=${JSON.stringify(await ATTR())};var e=document.querySelector('['+A+'="${q}"]');if(!e)return null;e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();for(var j=1;j<12;j++)for(var i=1;i<12;i++){var x=r.left+r.width*i/12,y=r.top+r.height*j/12;if(document.elementFromPoint(x,y)===e)return {x:x,y:y,l:r.left,t:r.top,w:r.width,h:r.height};}return null;})()`);
  const wahl=async q=>{const m=await punkt(q)||await mitte(q);await klick(m.x!=null&&m.l!=null&&await punkt(q)?m.x:m.l+Math.min(8,m.w/2),m.x!=null&&await punkt(q)?m.y:m.t+Math.min(8,m.h/2));await warte(600);const w=await ev('LW.hoOriginal.wahl()&&LW.hoOriginal.wahl().q');if(w!==q)throw new Error('Klick wählte q'+w+' statt q'+q);return w;};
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
    log('Downloads-Ordner vorher','(Cloud: keine Zählung; Downloads nur in dl/)');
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
    /* ---------- maus:fuehrungslinien + objekt.einrasten: Frei verschieben um 20 px nach rechts; mit Einrasten rastet die Kante auf 22 px (Linien sichtbar), ohne bleibt es 20 px ---------- */
    if(lauf('einrasten')){
      for(const [id,erwartet] of [['maus:fuehrungslinien',22],['objekt.einrasten',20]])await regel6(id,'lzk210-lernende.html',async()=>{
        /* Ausgangszustand erzwingen: fuehrungslinien schaltet ein (vorher aus); einrasten schaltet um (vorher an) */
        await ev(`LW.objekte.einrasten(${id==='objekt.einrasten'});1`);await warte(300);
        const vor=await ev('LW.objekte.einrasten()');
        await ev(`LW.hoBand.fuehre(${JSON.stringify(id)});1`);await warte(500);
        const nach=await ev('LW.objekte.einrasten()');const zust=await ev('JSON.stringify(LW.hoBand.pbStand?LW.hoBand.pbStand():null)');
        const q=48;await wahl(q);
        const zieh0=await ev('LW.hoBand.zieh');if(!zieh0)await ev('LW.hoBand.fuehre("objekt.frei");1');await warte(400);
        const pz=await punkt(q);let linien=null;
        await ziehe(pz.x,pz.y,pz.x+20,pz.y,{schritte:8,mitte:async()=>{linien=await fev(`(function(){var l=document.querySelector('[data-lw-pb="linien"]');return l?l.children.length:0;})()`);}});
        await warte(1200);await ev('LW.hoBand.fuehre("objekt.frei");1');
        return {q,einrastenVorher:vor,einrastenNachher:nach,gezogen:20,erwartetPx:erwartet,linienWaehrendZiehen:linien};
      },async(t,u)=>{const A=await ATTR();return fev(`(function(){var e=document.querySelector('[${A}="${u.q}"]');return e?{q:${u.q},style:e.getAttribute('style'),erwartetLeftPx:${u.erwartetPx}}:null;})()`);});
      await ev('LW.objekte.einrasten(true);1');
    }
    /* ---------- bild.zuschneiden: Bild in ls208 wählen, Befehl, Griffe oben links und unten rechts ziehen, Enter ---------- */
    if(lauf('zuschneiden'))await regel6('bild.zuschneiden','ls208.html',async()=>{
      const A=await ATTR();
      const q=await fev(`(function(){var A=${JSON.stringify(A)};var l=[].slice.call(document.querySelectorAll('img['+A+']')).filter(function(e){var r=e.getBoundingClientRect();return /^data:image[/](jpeg|png)/.test(e.src)&&r.width>150&&r.width<900&&r.height>100&&r.height<700;});return l.length?+l[0].getAttribute(A):0;})()`);
      const pz=await punkt(q);await wahl(q);
      const vor=await fev(`(function(){var e=document.querySelector('img[${A}="${q}"]');var r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),objectViewBox:getComputedStyle(e).objectViewBox,style:e.getAttribute('style')};})()`);
      await ev('LW.hoBand.fuehre("bild.zuschneiden");1');await warte(600);
      const an=await ev('LW.hoPB.zuschnittAn');
      const g1=await griff2('z-nw');await ziehe(g1.x,g1.y,g1.x+Math.round(vor.w*0.1),g1.y+Math.round(vor.h*0.1),{schritte:8});await warte(300);
      const g2=await griff2('z-se');await ziehe(g2.x,g2.y,g2.x-Math.round(vor.w*0.1),g2.y-Math.round(vor.h*0.1),{schritte:8});await warte(300);
      const zeigt=await fev(`(function(){var z=document.querySelector('[data-lw-pb="zuschnitt"]');return z?z.children.length:0;})()`);
      await taste('Enter','Enter');await warte(1200);
      return {q,vorher:vor,zuschnittAn:an,ebeneTeile:zeigt};
    },async(t,u)=>{const A=await ATTR();return fev(`(function(){var e=document.querySelector('img[${A}="${u.q}"]');if(!e)return null;return {q:${u.q},style:e.getAttribute('style'),objectViewBox:getComputedStyle(e).objectViewBox};})()`);});
    /* ---------- Autokorrektur: im Original tippen «koennen» + Leerzeichen (Wort in q48 durch Doppelklick gewählt) ---------- */
    const tipp=async()=>{const A=await ATTR();const q=48;
      const p=await fev(`(function(){var e=document.querySelector('[${A}="${q}"]');e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return {x:r.left+Math.min(20,r.width/2),y:r.top+r.height/2,vorher:e.textContent};})()`);
      await klick(p.x,p.y,1);await warte(400);await klick(p.x,p.y,2);await warte(1500);
      await tippe('koennen');await taste(' ','Space',' ');await warte(900);
      const im=await fev(`document.querySelector('[${A}="${q}"]').textContent`);
      await taste('Escape','Escape');await warte(1200);
      return {q,vorher:p.vorher,nachTippen:im};};
    const autoMess=async(t,u)=>{const A=await ATTR();return fev(`(function(){var e=document.querySelector('[${A}="${u.q}"]');return e?{q:${u.q},text:e.textContent}:null;})()`);};
    const autoZust=()=>ev('!!LW.sprache.autokorrekturAn');
    const autoSetze=async an=>{for(let i=0;i<3&&(await autoZust())!==an;i++){await ev('LW.hoBand.fuehre("sprache.autokorrektur-schalten");1');await warte(500);}if((await autoZust())!==an)throw new Error('Zustand nicht erreichbar');};
    if(lauf('auto')){
      /* Schalter: an -> Befehl -> aus: das Wort bleibt wie getippt */
      await regel6('sprache.autokorrektur-schalten','lzk210-lernende.html',async()=>{await autoSetze(true);const vor=await autoZust();
        await ev('LW.hoBand.fuehre("sprache.autokorrektur-schalten");1');await warte(600);const nach=await autoZust();const t=await tipp();return Object.assign({schalterVorher:vor,schalterNachher:nach},t);},autoMess);
      /* Schalter: aus -> Befehl -> an: das Wort wird beim Leerzeichen zu «können» */
      await regel6('sprache.autokorrektur-schalten (aus zu an)','lzk210-lernende.html',async()=>{await autoSetze(false);const vor=await autoZust();
        await ev('LW.hoBand.fuehre("sprache.autokorrektur-schalten");1');await warte(600);const nach=await autoZust();const t=await tipp();return Object.assign({schalterVorher:vor,schalterNachher:nach},t);},autoMess);
      /* Dialog: aus -> Befehl öffnet den Dialog -> Schalter per Maus anklicken -> Schliessen -> tippen */
      await regel6('sprache.autokorrektur','lzk210-lernende.html',async()=>{await autoSetze(false);await ev('LW.hoPB.sendeStand();1');
        await ev('LW.hoBand.fuehre("sprache.autokorrektur");1');await warte(800);
        const d=await ev(`(function(){var c=document.querySelector('[data-sprache="autokorrektur-schalter"]');if(!c)return null;var r=c.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,zeilen:document.querySelectorAll('.lw-tabelle-ui tbody tr').length,an:c.checked};})()`);
        if(!d)throw new Error('Dialog nicht da');
        for(const t of ['mouseMoved','mousePressed','mouseReleased'])await h.send('Input.dispatchMouseEvent',{type:t,x:d.x,y:d.y,button:t==='mouseMoved'?'none':'left',clickCount:1});
        await warte(500);const danach=await ev('(function(){var c=document.querySelector(\'[data-sprache="autokorrektur-schalter"]\');return {gehakt:c.checked,flag:!!LW.sprache.autokorrekturAn};})()');
        const k=await ev(`(function(){var b=[].slice.call(document.querySelectorAll('#lw-dialoge button')).filter(function(x){return /Schliessen/.test(x.textContent);})[0];if(!b)return null;var r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
        if(k)for(const t of ['mouseMoved','mousePressed','mouseReleased'])await h.send('Input.dispatchMouseEvent',{type:t,x:k.x,y:k.y,button:t==='mouseMoved'?'none':'left',clickCount:1});
        await warte(600);const offen=await ev('!!document.querySelector(\'[data-sprache="autokorrektur-schalter"]\')');
        const t=await tipp();return Object.assign({dialog:d,nachKlick:danach,dialogNochOffen:offen},t);},autoMess);
    }
    /* ---------- Textfluss (fluss.*) auf den Seiten div.page von lzk210-lernende ---------- */
    const seitenMess=async()=>fev(`JSON.stringify([].slice.call(document.querySelectorAll('.page')).map(function(p){return [p.getAttribute('data-lw-kette'),p.children.length];}))`).then(JSON.parse);
    const fuehre=async id=>ev(`Promise.resolve(LW.hoBand.fuehre(${JSON.stringify(id)})).then(function(x){return !!x;})`);
    const klickMain=async(x,y)=>{for(const t of ['mouseMoved','mousePressed','mouseReleased'])await h.send('Input.dispatchMouseEvent',{type:t,x,y,button:t==='mouseMoved'?'none':'left',clickCount:1});};
    const flussMess=async()=>({seiten:await seitenMess()});
    const flussWirkung=async()=>{const s=await seitenMess();return {seiten:s,mitKette:s.filter(x=>x[0]).length,marken:s.map(x=>x[0])};};
    if(lauf('fluss')){
      await regel6('fluss.einschalten','lzk210-lernende.html',async()=>{const v=await flussMess();const ok=await fuehre('fluss.einschalten');await ruhe(1500);return {vorher:v,ergebnis:ok,nachher:await flussMess()};},flussWirkung);
      await regel6('fluss.verbinden','lzk210-lernende.html',async()=>{const v=await flussMess();
        await ev('window.__f=null;Promise.resolve(LW.hoBand.fuehre("fluss.verbinden")).then(function(x){window.__f=x;});1');await warte(2500);
        const d=await ev(`(function(){var b=[].slice.call(document.querySelectorAll('#lw-dialoge button')).filter(function(x){return /Verbinden/.test(x.textContent);})[0];if(!b)return null;var r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,text:(document.querySelector('#lw-dialoge')||{}).textContent.replace(/\s+/g,' ').slice(0,300)};})()`);
        if(!d)throw new Error('Dialog «Verbinden» nicht da');await klickMain(d.x,d.y);await warte(2500);await ruhe(1500);
        return {vorher:v,dialogText:d.text,nachher:await flussMess()};},flussWirkung);
      await regel6('fluss.umschalten (aus zu an)','lzk210-lernende.html',async()=>{const v=await flussMess();const ok=await fuehre('fluss.umschalten');await ruhe(1500);return {vorher:v,ergebnis:ok,nachher:await flussMess()};},flussWirkung);
    }
    /* ausschalten und umschalten (an zu aus) auf einer Datei, die den Fluss schon hat (= Download von fluss.einschalten, Kopie lzk210-lernende-fluss.html) */
    if(lauf('fluss2')){
      await regel6('fluss.ausschalten','lzk210-lernende-fluss.html',async()=>{const v=await flussMess();const ok=await fuehre('fluss.ausschalten');await ruhe(1500);return {vorher:v,ergebnis:ok,nachher:await flussMess()};},flussWirkung);
      await regel6('fluss.umschalten (an zu aus)','lzk210-lernende-fluss.html',async()=>{const v=await flussMess();const ok=await fuehre('fluss.umschalten');await ruhe(1500);return {vorher:v,ergebnis:ok,nachher:await flussMess()};},flussWirkung);
    }
    /* ---------- Kette (kette.*): zwei Rahmen der Seite 1 (q94, q104) ---------- */
    const kettenWirkung=async()=>{const A=await ATTR();return fev(`JSON.stringify([].map.call(document.querySelectorAll('[data-lw-kette]:not(.page)'),function(e){return [+e.getAttribute('${A}'),e.getAttribute('data-lw-kette'),e.children.length];}))`).then(JSON.parse);};
    const verkn=async(q1,q2)=>{await wahl(q1);await fuehre('kette.verknuepfen');await warte(500);const zw=await ev('LW.hoPB.zustand.kettenWahl');const p=await punkt(q2);await klick(p.x,p.y);await ruhe(1500);return zw;};
    if(lauf('kette')||nur.includes('nurtrennen')){
      if(!nur.includes('nurtrennen'))await regel6('kette.verknuepfen','lzk210-lernende.html',async()=>{const v=await kettenWirkung();const zw=await verkn(94,104);return {vorher:v,wartetAufZiel:zw,nachher:await kettenWirkung()};},kettenWirkung);
      await regel6('kette.trennen','lzk210-lernende.html',async()=>{await verkn(94,104);const k=await kettenWirkung();const zwei=(await kettenWirkung()).filter(x=>x[1]==='k1:2')[0][0];await wahl(zwei);const ok=await fuehre('kette.trennen');await ruhe(1500);return {nachVerknuepfen:k,ergebnis:ok,nachher:await kettenWirkung()};},kettenWirkung);
      /* kette.zeigen ändert nur die Ansicht: Datei (sha) bleibt gleich, im Rahmen erscheint die Überlagerung */
      if(!nur.includes('nurtrennen')){const id='kette.zeigen',b={id,datei:'lzk210-lernende.html'};b.shaOriginal=sha(fs.readFileSync(path.join(h.KOPIEN,b.datei)));b.oeffnen=await oeffne(b.datei);await ruhe();
        const s0=await stand();await verkn(94,104);const dA=await dlSha();
        const uebAus=await fev(`(function(){var k=document.querySelector('[data-lw-pb="ketten"]');return k?k.querySelectorAll('rect').length:0;})()`);
        await fuehre('kette.zeigen');await warte(800);
        const ueb=await fev(`(function(){var k=document.querySelector('[data-lw-pb="ketten"]');return k?{rect:k.querySelectorAll('rect').length,linien:k.querySelectorAll('line').length,texte:[].map.call(k.querySelectorAll('text'),function(t){return t.textContent;})}:null;})()`);
        const dB=await dlSha();
        await fuehre('kette.zeigen');await warte(800);
        const uebWeg=await fev(`(function(){var k=document.querySelector('[data-lw-pb="ketten"]');return k?k.querySelectorAll('rect').length:0;})()`);
        const s1=await stand();await rueck(s1.rueck-s0.rueck);const dC=await dlSha();
        b.ergebnis={ueberlagerungVorZeigen:uebAus,ueberlagerungAn:ueb,ueberlagerungNachZweitemZeigen:uebWeg,schritte:s1.rueck-s0.rueck,download1:{sha:dA&&dA.sha,anders:!!dA&&dA.sha!==b.shaOriginal},downloadMitAnzeige:{sha:dB&&dB.sha,gleichWieDownload1:!!dB&&!!dA&&dB.sha===dA.sha},download2:{sha:dC&&dC.sha,gleichOriginal:!!dC&&dC.sha===b.shaOriginal}};
        erg[id]=b;fs.writeFileSync(ERG,JSON.stringify(erg,null,1));log(id,b.ergebnis);}
    }
  }catch(e){log('FEHLER',e.stack.slice(0,800));}
  log('Rahmen erreicht über',h.weg.art);log('Konsole',h.konsole.slice(0,12));
  log('Downloads-Ordner nachher','(Cloud: keine Zählung; Downloads nur in dl/)');
  await h.ende();})();
