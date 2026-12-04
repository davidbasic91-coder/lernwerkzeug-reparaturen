// nacht-par-a: Browserbeleg nach Regel 6 je ID. Aufruf: node beweis.js <fall> <datei> [B]
//  A (Standard): Datei öffnen, Befehl über die Oberfläche, «HTML herunterladen» (d1), Wirkung im Rahmen, Rückgängig, «HTML herunterladen» (d2).
//  B: d1 neu öffnen (Import wie oben), Wirkung im Rahmen sichtbar, Abschnitt im Block.
const setup=require('./lib.js');const fs=require('fs');const crypto=require('crypto');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const [,,FALL,DATEI,MODUS]=process.argv;const B='/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-a/pa-lauf';
const name=FALL.replace(/[^a-z0-9]+/gi,'-')+(MODUS==='B'?'-B':'');
const E={fall:FALL,modus:MODUS||'A',datei:DATEI,sha0:sha(DATEI),schritte:[]};
const log=(...a)=>{E.schritte.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));};
// Wirkung im Rahmen: berechnete Werte
const BLICK=`(()=>{const g=(s,p)=>{const e=document.querySelector(s);return e?getComputedStyle(e)[p]:null};const ga=(s)=>{const e=document.querySelector(s);return e?getComputedStyle(e,'::after').content:null};
return {coverBg:g('.page.cover','backgroundColor'),tocBg:g('.page.toc-page','backgroundColor'),coverNach:ga('.page.cover'),bodyBg:g('body','backgroundColor'),bodyFarbe:g('body','color'),h1:g('h1','color'),coverPad:g('.page.cover','paddingTop'),
seiten:document.querySelectorAll('.page').length,dateiSeiten:document.querySelectorAll('.page.cover,.page.toc-page').length,coverAttr:(document.querySelector('.page.cover')||{}).getAttribute?.('data-lw-muster'),tocAttr:(document.querySelector('.page.toc-page')||{}).getAttribute?.('data-lw-muster'),coverStil:(document.querySelector('.page.cover')||{}).getAttribute?.('style'),
block:!!document.querySelector('style[data-lw-master]'),
vor:(()=>{const e=document.querySelector('.page');if(!e)return null;const c=getComputedStyle(e,'::before');return {content:c.content,pos:c.position,bild:(c.backgroundImage||'').slice(0,40),z:c.zIndex}})(),
nr:(()=>{const e=document.querySelector('.nr');if(!e)return null;const c=getComputedStyle(e);return {bg:c.backgroundColor,radius:c.borderRadius,farbe:c.color,w:c.minWidth}})(),
h1Nach:(()=>{const e=document.querySelector('h1');if(!e)return null;const c=getComputedStyle(e,'::after');return {content:c.content,w:c.width,h:c.height,bg:c.backgroundColor}})(),
kasten:['.merken','.bridgebox','.qbox','.box'].map(s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return [s,c.backgroundColor,c.borderLeftWidth+' '+c.borderLeftStyle+' '+c.borderLeftColor,c.borderRadius]}).filter(Boolean),
seitenStil:(document.querySelectorAll('.page')[1]||{}).getAttribute?.('style'),
elem:['th','tbody td','.foot','.f-nr','.bridgebox','.box > ul','.box > b:first-child','.box > strong:first-child','.box','.merken > b:first-child','ul','li'].map(s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return [s,c.backgroundColor,c.color,c.borderTopWidth+' '+c.borderTopStyle,c.borderLeftStyle,c.columnCount,c.listStyleType,c.fontSize]}).filter(Boolean)}})()`;
const ABSCHN=`JSON.stringify(LW.hoBand.master.rein.abschnitte(LW.hoOriginal.analyse()).map(x=>x.art+':'+x.name))`;
process.on('exit',c=>{if(!E.fertig){E.fehler=(E.fehler||'')+' vorzeitig beendet (Ereignisschleife leer, Chrome weg?)';try{fs.mkdirSync(B+'/erg',{recursive:true});fs.writeFileSync(B+'/erg/'+name+'.json',JSON.stringify(E,null,1));}catch(e){}console.log(JSON.stringify({fall:E.fall,modus:E.modus,fehler:E.fehler,schritte:E.schritte}));}});
(async()=>{
 const W=await setup(DATEI,name);
 if(W.setupFehler){E.fehler='setup: '+W.setupFehler;return ende(W);}
 const {evalJs,fev,knopf,klick,sleep}=W;
 const fuehre=async(id,arg)=>{await evalJs('window.__bereit.length=0');const r=await evalJs(`(()=>{const r=LW.fuehreAus(${JSON.stringify(id)}${arg!==undefined?','+JSON.stringify(arg):''});return r===undefined?'undefined':JSON.stringify(r)})()`);log('fuehreAus',id,arg===undefined?'':arg,'→',r);await sleep(900);return r;};
 const warte=async()=>{await W.bereit();await sleep(900);};
 const menuEintrag=async(start)=>{await klick(`[...document.querySelectorAll('.lw-menu .lw-menu-eintrag')].find(b=>b.textContent.trim().startsWith(${JSON.stringify(start)}))`,'Menüeintrag '+start);log('Klick Menüeintrag',start);};
 const karte=async(k)=>{await evalJs('window.__bereit.length=0');await klick(`document.querySelector('[data-karte=${JSON.stringify(k)}]')`,'Karte '+k);log('Klick Karte',k);};
 const tippeIn=async(sel,text)=>{await klick(`document.querySelector(${JSON.stringify(sel)})`,sel);await evalJs(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});i.select&&i.select();})()`);await W.tippe(text);log('Tippe',sel,text);};
 const waehleSeite=async(sel)=>{ // echter Mausklick auf die Seite im Rahmen
  const r=await W.rf();const p=await fev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'start'});const t=e.querySelector('h1,h2,p,div')||e;const b=t.getBoundingClientRect();return {x:b.x+Math.min(30,b.width/2),y:b.y+Math.min(10,b.height/2),iw:innerWidth}})()`);
  await sleep(500);const p2=await fev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});const t=e.querySelector('h1,h2,p,div')||e;const b=t.getBoundingClientRect();return {x:b.x+Math.min(30,b.width/2),y:b.y+Math.min(10,b.height/2),iw:innerWidth}})()`);
  const s=r.w/p2.iw;await W.mouse(r.x+p2.x*s,r.y+p2.y*s);await sleep(900);
  const zu=await evalJs(`(()=>{const a=LW.hoOriginal.analyse(),w=LW.hoOriginal.wahl();const q=w&&w.q!=null?LW.hoBand.master.rein.seiteZu(a,w.q):null;return q==null?null:LW.hoBand.master.rein.artVon(a,q)})()`);
  log('Klick in Seite',sel,'→ Seitenart der Auswahl',zu);return zu;};
 const q0=await evalJs('LW.hoOriginal.quelle()');
 E.vorher=await fev(BLICK);E.abschnitteVorher=await evalJs(ABSCHN);
 if(MODUS==='B'){ // neu geöffnet: Wirkung sichtbar?
  E.nachher=E.vorher;E.abschnitte=E.abschnitteVorher;
  if(FALL==='master.zeigen'||FALL==='muster.ueberschreiben'){await fuehre('master.zeigen');E.ansicht=await evalJs(`(document.querySelector('.lw-dialog--ho-musteransicht')||{}).innerText||null`);await knopf('Schliessen');log('Klick Schliessen');}
  const d=await W.lade('neu');E.shaNeu=sha(d);return ende(W);
 }
 // ---------- A: Handlung über die Oberfläche ----------
 try{
 switch(FALL){
  case 'master.dialog': {
   await fuehre('master.dialog');
   await evalJs(`(()=>{const s=document.querySelector('[data-mu=art]');s.value='cover';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);log('Seitenart cover gewählt');
   await tippeIn('[data-mu="background-color"]','#FBF5E9');await tippeIn('[data-mu="fuss"]','Probe-Platzhalter');
   await evalJs('window.__bereit.length=0');await knopf('Übernehmen');log('Klick Übernehmen');await warte();break;}
  case 'master.duplizieren': { // Vorschlag über Einstellungen auf «duplizieren», dann Muster anlegen
   await evalJs('LW.hoBand.vorschlaegeZeigen()');await sleep(800);
   await evalJs(`(()=>{const s=document.querySelector('[data-einst=ho-master]');s.value='duplizieren';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
   E.einst={nachher:await evalJs(`LW.hoBand.vorschlag.master`),ablage:await evalJs(`JSON.stringify(LW.ablage.wert('ho-vorschlaege'))`)};log('Einstellungen ho-master',E.einst);
   await W.key('Escape');await sleep(500);
   await fuehre('master.dialog');
   await evalJs(`(()=>{const s=document.querySelector('[data-mu=art]');s.value='toc-page';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
   await tippeIn('[data-mu="background-color"]','#FBF5E9');await evalJs('window.__bereit.length=0');await knopf('Übernehmen');log('Klick Übernehmen');await warte();break;}
  case 'master.attribut': { // Vorschlag über Einstellungen auf «attribut», dann Muster anlegen
   await evalJs('LW.hoBand.vorschlaegeZeigen()');await sleep(800);
   const vor=await evalJs(`(document.querySelector('[data-einst=ho-master]')||{}).value`);
   await evalJs(`(()=>{const s=document.querySelector('[data-einst=ho-master]');s.value='attribut';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
   E.einst={vorher:vor,nachher:await evalJs(`LW.hoBand.vorschlag.master`),ablage:await evalJs(`JSON.stringify(LW.ablage.wert('ho-vorschlaege'))`)};log('Einstellungen ho-master',E.einst);
   await W.key('Escape');await sleep(500);
   await fuehre('master.dialog');
   await evalJs(`(()=>{const s=document.querySelector('[data-mu=art]');s.value='cover';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
   await tippeIn('[data-mu="background-color"]','#FBF5E9');await evalJs('window.__bereit.length=0');await knopf('Übernehmen');log('Klick Übernehmen');await warte();break;}
  case 'master.zeigen': {
   await fuehre('master.zeigen');E.ansicht=await evalJs(`(document.querySelector('.lw-dialog--ho-musteransicht')||{}).innerText||null`);await knopf('Schliessen');break;}
  case 'muster.ueberschreiben': {
   await waehleSeite('.page.cover');await fuehre('muster.ueberschreiben');
   await tippeIn('.lw-dialog--ho-ueberschreiben [data-mu="background-color"]','#E8DED6');await evalJs('window.__bereit.length=0');await knopf('Übernehmen');log('Klick Übernehmen');await warte();break;}
  case 'muster.loesen': { await waehleSeite('.page.cover');await fuehre('muster.loesen');await warte();break;}
  case 'muster.zuruecksetzen': { await waehleSeite('.page.cover');await fuehre('muster.zuruecksetzen');await warte();break;}
  case 'muster.anwenden': { await waehleSeite('.page.toc-page');await fuehre('muster.anwenden');await evalJs('window.__bereit.length=0');await menuEintrag('cover');await warte();break;}
  case 'design.zeigen': { await fuehre('design.zeigen');await karte('Sand');await warte();break;}
  case 'design.anwenden': { await fuehre('design.anwenden','Nacht');await warte();break;}
  case 'band:katalog:designs': {
   const tab=await evalJs(`(()=>{const t=[...document.querySelectorAll('[role=tab]')].find(b=>/Entwurf|Design/.test(b.textContent));return t?t.textContent.trim():null})()`);
   if(tab){await klick(`[...document.querySelectorAll('[role=tab]')].find(b=>b.textContent.trim()===${JSON.stringify(tab)})`,'Reiter');log('Klick Reiter',tab);}
   await evalJs('window.__bereit.length=0');
   await klick(`document.querySelector('.lw-katalog--designs .lw-katalog-kachel[data-design="Nacht"]')`,'Kachel Nacht');log('Klick Band-Kachel Nacht (Katalog designs)');await warte();break;}
  case 'design.entfernen': { await fuehre('design.entfernen');await warte();break;}
  case 'vorlagenpaket.zeigen': { await fuehre('vorlagenpaket.zeigen');await klick(`document.querySelector('[data-mu=raender]')`,'Ränder');log('Klick Ränder übernehmen');await karte('basix-pro');await warte();break;}
  case 'vorlagenpaket.anwenden': { await fuehre('vorlagenpaket.anwenden','ls101-praesentation');await warte();break;}
  case 'vorlagenpaket.kaesten': { await fuehre('vorlagenpaket.anwenden','basix-tanne');await warte();break;}
  case 'vorlagenpaket.stil': { await fuehre('vorlagenpaket.anwenden','basix-pro');await warte();break;}
  case 'blattdesign.kaesten': { await fuehre('blattdesign.anwenden','blatt-bauhaus');await warte();break;}
  case 'blattdesign.zeigen': { await fuehre('blattdesign.zeigen');await karte('blatt-vektor');await warte();break;}
  case 'blattdesign.anwenden': { await fuehre('blattdesign.anwenden','blatt-bauhaus');await warte();break;}
  case 'blattdesign.entfernen': { await fuehre('blattdesign.entfernen');await warte();break;}
  case 'seitenvorlage.zeigen': { await waehleSeite('.page.cover');await fuehre('seitenvorlage.zeigen');await evalJs('window.__bereit.length=0');await menuEintrag('cover');await warte();break;}
  default: throw new Error('unbekannter Fall');
 }}catch(e){E.fehler='Handlung: '+e.message;}
 E.toasts=await W.toasts();
 E.nachher=await fev(BLICK);E.abschnitte=await evalJs(ABSCHN);
 E.geaendert=(await evalJs('LW.hoOriginal.quelle()'))!==q0;
 const d1=await W.lade('d1');E.d1=d1;E.sha1=sha(d1);
 E.rueckKlicks=await W.rueck(q0);await W.sleep(500);
 E.nachRueck=await fev(BLICK);
 const d2=await W.lade('d2');E.d2=d2;E.sha2=sha(d2);
 return ende(W);
})().catch(e=>{E.fehler=(E.fehler||'')+' '+e.message;fs.writeFileSync(B+'/erg/'+name+'.json',JSON.stringify(E,null,1));process.exit(1);});
async function ende(W){E.fertig=true;E.jsFehler=W.fehler().slice(0,8);try{await W.stop();}catch(e){}fs.mkdirSync(B+'/erg',{recursive:true});fs.writeFileSync(B+'/erg/'+name+'.json',JSON.stringify(E,null,1));
 console.log(JSON.stringify({fall:E.fall,modus:E.modus,fehler:E.fehler||null,sha0:E.sha0.slice(0,12),sha1:E.sha1&&E.sha1.slice(0,12),sha2:E.sha2&&E.sha2.slice(0,12),shaNeu:E.shaNeu&&E.shaNeu.slice(0,12),vorher:E.vorher,nachher:E.nachher,rueck:E.rueckKlicks,abschnitte:E.abschnitte,toasts:E.toasts,js:E.jsFehler.length}));process.exit(0);}
