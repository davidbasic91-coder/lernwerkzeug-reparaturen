// gemeinsam.js: Bausteine für inventar.js und messen.js (Band im Modus «Original bearbeiten»).
// Alles läuft mit echten Eingaben über CDP (Maus, Tastatur); ausgewertet wird im Seiten- und im Dokument-iframe.
// Grundlage: basis/cdp.js + lib.js (Kopie: Datei-Import ohne backendNodeId, siehe lib.js hakeDatei/waehleDatei).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const setup = require('./lib.js');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const SCR = '/private/tmp/claude-501/s/640766300554/scratchpad/abc';

// ---------- Seitenseitige Funktionen (als Text, laufen im Werkzeug-Fenster) ----------
// Alle bedienbaren Teile des gerade gezeigten Reiters.
const SCAN_JS = `(()=>{
 const c=document.getElementById('lw-band-o-inhalt'); if(!c) return null;
 const aktivTab=(document.querySelector('.lw-bo-tab[aria-selected="true"]')||{dataset:{}}).dataset.reiter||'';
 const R=[]; const zaehl={};
 const wurzeln=[c, ...document.querySelectorAll('.lw-bo-gruppe-pop')];
 for(const w of wurzeln){
  const imPop = w!==c;
  for(const e of w.querySelectorAll('button,select,input,[role=menuitem],[role=option]')){
   if(e.closest('.lw-bo-gruppe-pop')&&!imPop) continue;
   const g=e.closest('.lw-bo-gruppe');
   const cls=e.className&&e.className.baseVal===undefined?e.className:'';
   const label=(e.getAttribute('aria-label')||e.getAttribute('data-tipp')||e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,80);
   const befehl=e.dataset.befehl||'', funktion=e.dataset.funktion||'';
   let art='Knopf';
   if(e.tagName==='SELECT') art='Auswahl';
   else if(e.tagName==='INPUT') art='Zahlenfeld';
   else if(/lw-bo-zahl-btn|lw-bo-groesse-pfeil/.test(cls)) art='Zahlenfeld-Schritt';
   else if(/lw-katalog-kachel/.test(cls)) art='Galerie-Eintrag';
   else if(/lw-katalog-auf/.test(cls)) art='Galerie-Öffner';
   else if(/lw-bo-teil-pfeil/.test(cls)) art='Pfeil (Menü)';
   else if(/lw-bo-ueber-btn|lw-bo-mehr-btn/.test(cls)) art='Überlauf-Knopf';
   else if(e.hasAttribute('aria-pressed')||e.hasAttribute('aria-checked')||/lw-bo-haken/.test(cls)) art='Umschalter';
   else if(e.getAttribute('aria-haspopup')) art='Menü-Knopf';
   const gid=g?g.dataset.gruppe:'';
   const sk=[aktivTab,gid,befehl||funktion,label,art].join('|');
   const idx=zaehl[sk]=(zaehl[sk]===undefined?0:zaehl[sk]+1);
   const r=e.getBoundingClientRect();
   const gesperrt=e.getAttribute('aria-disabled')==='true'||e.disabled===true;
   R.push({reiter:aktivTab,gruppe:gid,gruppeName:g?(g.dataset.name||''):'',id:befehl||funktion||'',idArt:befehl?'befehl':funktion?'funktion':'',
    label,art,tag:e.tagName.toLowerCase(),klasse:String(cls).split(' ').slice(0,2).join(' '),taste:e.dataset.taste||'',idx,
    gesperrt,grund:e.getAttribute('aria-description')||'',hoGrund:e.hasAttribute('data-lw-ho-grund'),tipp:(e.getAttribute('data-tipp')||'').slice(0,160),
    gedrueckt:e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')||'',haspopup:e.getAttribute('aria-haspopup')||'',
    sichtbar:!!(e.offsetParent||e.getClientRects().length)&&r.width>0&&r.height>0,imUeberlauf:imPop,rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],schluessel:sk+'|'+idx});
  }
 }
 return R;
})()`;

// Offene Überlagerungen: Menüs, Dialoge, Galerien, Gruppen-Popups, Toasts.
const OVER_JS = `(()=>{
 const vis=e=>!!(e.offsetParent||getComputedStyle(e).position==='fixed')&&e.getClientRects().length>0;
 const menues=[...document.querySelectorAll('.lw-menu')].filter(vis).map(m=>({name:m.getAttribute('aria-label')||'',eintraege:[...m.querySelectorAll('.lw-menu-eintrag')].map(b=>({text:(b.querySelector('span')||b).textContent.trim().slice(0,80),gesperrt:b.getAttribute('aria-disabled')==='true',grund:b.getAttribute('aria-description')||b.title||''}))}));
 const dialoge=[...document.querySelectorAll('[role=dialog],.lw-dialog')].filter(vis).map(d=>({titel:((d.querySelector('h2,h1,[id^=dt]')||{}).textContent||'').trim().slice(0,80),knoepfe:[...d.querySelectorAll('.lw-dialog-fuss button,.lw-knopf')].map(b=>b.textContent.trim().slice(0,30)),felder:d.querySelectorAll('input,select,textarea').length,text:d.innerText.replace(/\\s+/g,' ').slice(0,160)}));
 const galerien=[...document.querySelectorAll('.lw-katalog-galerie')].filter(vis).map(g=>({eintraege:[...g.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>({text:(b.getAttribute('aria-label')||b.textContent||'').replace(/\\s+/g,' ').trim().slice(0,60),gesperrt:b.getAttribute('aria-disabled')==='true',grund:b.getAttribute('aria-description')||''}))}));
 const pops=[...document.querySelectorAll('.lw-bo-gruppe-pop')].filter(vis).length;
 const toasts=[...document.querySelectorAll('.lw-toast-text')].map(t=>t.textContent.trim());
 return {menues,dialoge,galerien,pops,toasts};
})()`;

module.exports = async function oeffnen(o) {
  // o: {datei, name, port, server, out, breite?}
  const profil = o.out + '/profil/' + o.port + '-' + o.name, dl = o.out + '/dl/' + o.name;
  const W = await setup({ datei: o.datei, profil, dl: dl + '/x', chromePort: o.port, url: `http://127.0.0.1:${o.server}/${o.pfad || 'neu'}/index.html` });
  W.o = o; W.dl = dl; W.sleep = sleep; W.sha = sha;
  if (W.setupFehler) return W;
  const { send, evalJs, fev, mouse, key, mitte } = W;
  const ORIG = fs.readFileSync(o.datei); W.ORIG = ORIG; W.S0 = sha(ORIG);
  W.fehlerAb = 0;   // Konsolenfehler: Zählstand, ab dem gezählt wird
  W.neueFehler = () => W.fehler().slice(W.fehlerAb);
  W.fehlerMark = () => { W.fehlerAb = W.fehler().length; };
  W.quelle = () => evalJs('LW.hoOriginal.quelle()');
  W.q0 = await W.quelle();
  W.quelleGleichDatei = Buffer.from(W.q0, 'utf8').equals(ORIG);
  W.kopfOffen = () => evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='HTML herunterladen')`);
  // warten, bis der Rahmen nach einer Änderung neu aufgebaut ist (ho-bereit) und eine Weile Ruhe ist
  W.ruhig = async (still = 700, max = 12000) => {
    let n = await evalJs('window.__bereit.length'), t0 = Date.now(), letzte = Date.now();
    while (Date.now() - t0 < max) { await sleep(100); const m = await evalJs('window.__bereit.length'); if (m !== n) { n = m; letzte = Date.now(); } else if (Date.now() - letzte >= still) return true; }
    return false;
  };
  W.overlays = () => evalJs(OVER_JS);
  W.zu = async () => {   // Menüs, Dialoge, Galerien schliessen
    for (let i = 0; i < 4; i++) {
      const ov = await W.overlays();
      if (!ov.menues.length && !ov.dialoge.length && !ov.galerien.length && !ov.pops) break;
      await key('Escape'); await sleep(350);
    }
  };
  W.toastsLeeren = () => evalJs(`document.querySelectorAll('.lw-toast').forEach(t=>t.lwWeg?t.lwWeg(true):t.remove());true`);
  W.reiter = async (id) => {
    const p = await mitte(`document.querySelector('.lw-bo-tab[data-reiter="${id}"]')`);
    if (!p) return false; await mouse(p.x, p.y); await sleep(500); return true;
  };
  W.reiterListe = () => evalJs(`[...document.querySelectorAll('.lw-bo-tab')].filter(b=>b.offsetParent).map(b=>({id:b.dataset.reiter,name:b.textContent.trim(),kontext:b.classList.contains('lw-bo-tab--kontext')}))`);
  W.scanTab = () => evalJs(SCAN_JS);
  // Ziele im Dokument (echte Mausklicks im iframe)
  const POS = (art, n) => `(()=>{
   const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>12&&r.height>8&&cs.visibility!=='hidden'&&cs.display!=='none'};
   const ohne=e=>e.closest('script,style,template,[hidden],summary,svg');
   const art=${JSON.stringify(art)}; let el=null, pt=null, treffer=[];
   if(art==='wort'){const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while((t=tw.nextNode())){const p=t.parentElement;if(!p||ohne(p)||!vis(p))continue;if(p.closest('a,input,textarea,button,select,table,li'))continue;const m=/(^|[^\\p{L}\\p{N}])(\\p{L}{5,12})(?![\\p{L}\\p{N}])/u.exec(t.data);if(!m)continue;const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+m[2].length);const b=r.getBoundingClientRect();if(b.width<8)continue;treffer.push({e:p,x:b.x+b.width/2,y:b.y+b.height/2,wort:m[2]});}}
   else{const sel={absatz:'p',liste:'li',tabelle:'td,th',bild:'img',objekt:'svg',link:'a[href]',ueberschrift:'h1,h2,h3,h4'}[art];
    for(const e of document.querySelectorAll(sel)){if(ohne(e)&&art!=='objekt')continue;if(art==='objekt'&&e.parentElement&&e.parentElement.closest('svg'))continue;if(!vis(e))continue;const tx=(e.textContent||'').trim();if(['absatz','liste','tabelle','link','ueberschrift'].includes(art)&&tx.length<(art==='absatz'?25:3))continue;if(art==='objekt'){const r0=e.getBoundingClientRect();if(r0.width<40||r0.height<30)continue;}
     const r=e.getBoundingClientRect();treffer.push({e,x:r.x+Math.min(30,r.width/2),y:r.y+r.height/2});}}
   const T=treffer[${n || 0}];if(!T)return null;
   T.e.scrollIntoView({block:'center'});
   return {anzahl:treffer.length};
  })()`;
  const POS2 = (art, n) => POS(art, n).replace('return {anzahl:treffer.length};', `
   const e2=T.e;let pos;
   if(art==='wort'){const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+T.wort+'(?![\\\\p{L}\\\\p{N}])','u');const tw=document.createTreeWalker(e2,NodeFilter.SHOW_TEXT);let t,m;while((t=tw.nextNode())){m=re.exec(t.data);if(m)break;}const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+T.wort.length);const b=r.getBoundingClientRect();pos={x:b.x+b.width/2,y:b.y+b.height/2};}
   else{const r=e2.getBoundingClientRect();pos={x:r.x+Math.min(30,r.width/2),y:r.y+r.height/2};}
   const hit=document.elementFromPoint(pos.x,pos.y);
   return {anzahl:treffer.length,x:pos.x,y:pos.y,innerW:innerWidth,innerH:innerHeight,trifft:!!hit&&(hit===e2||e2.contains(hit)||hit.contains(e2)),wort:T.wort||null,tag:e2.tagName.toLowerCase(),text:(e2.textContent||'').trim().slice(0,40)};`);
  W.zielAnzahl = async (art) => { try { const r = await fev(POS2(art, 0)); return r ? r.anzahl : 0; } catch (e) { return 0; } };
  W.keinZiel = async () => {
    await W.zu();
    await key('Escape'); await sleep(300); await key('Escape'); await sleep(300);
    let w = await evalJs('LW.hoOriginal.wahl()');
    if (w && w.q) {   // Klick auf die leere Bühne neben dem Rahmen
      const fr = await W.rf(); await mouse(Math.max(3, fr.x - 12), fr.y + fr.h / 2); await sleep(500);
      w = await evalJs('LW.hoOriginal.wahl()');
    }
    return !(w && w.q);
  };
  W.zielWaehlen = async (art, n = 0) => {
    if (art === 'keins') { const ok = await W.keinZiel(); return { ok, art }; }
    await W.zu();
    const fr = await W.rf();
    const sel = art === 'wort' ? 'wort' : art;
    let p = null; try { p = await fev(POS2(sel, n)); } catch (e) { return { ok: false, art, grund: 'Suche im Dokument: ' + e.message.slice(0, 120) }; }
    if (!p) return { ok: false, art, grund: 'kein solches Element im Dokument' };
    await sleep(250);
    p = await fev(POS2(sel, n));
    if (!p || p.y < 4 || p.y > p.innerH - 4) return { ok: false, art, grund: 'ausserhalb des Sichtbereichs' };
    if (!p.trifft) return { ok: false, art, grund: 'Stelle ist verdeckt' };
    const k = fr.w / p.innerW;
    await mouse(fr.x + p.x * k, fr.y + p.y * k, art === 'wort' ? 2 : 1);
    await sleep(900); await W.ruhig(500, 4000);
    const w = await evalJs('LW.hoOriginal.wahl()');
    const ce = art === 'wort' ? await fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`) : null;
    const sel2 = await evalJs(`(()=>{const s=LW.hoBand.sel;return s?{q:s.q,grund:s.grund||null,stelle:!!s.stelle}:null})()`);
    return { ok: !!((w && w.q) || (sel2 && sel2.q)) && (art !== 'wort' || !!ce), art, tag: p.tag, text: p.text, wort: p.wort, wahl: w ? { q: w.q, tag: w.tag } : null, sel: sel2, ce };
  };
  W.rf = () => evalJs(`(()=>{const e=document.querySelector('.lw-ho-rahmen'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  // Rückgängig bis zum Anfang; Beweis: Quelle = erste Quelle UND sha des Dokumenttexts gleich
  W.zurueckBisAnfang = async (max = 60) => {
    let k = 0, gesperrt = false;
    for (let i = 0; i < max; i++) {
      if ((await W.quelle()) === W.q0) break;
      const dis = await evalJs(`(()=>{const b=document.querySelector('[data-ho=zurueck]');return !b||b.disabled||b.getAttribute('aria-disabled')==='true'})()`);
      if (dis) { gesperrt = true; break; }
      const rk = await mitte(`document.querySelector('[data-ho=zurueck]')`); await mouse(rk.x, rk.y); k++; await sleep(900); await W.ruhig(500, 8000);
    }
    const q = await W.quelle();
    return { klicks: k, knopfGesperrt: gesperrt, amAnfang: q === W.q0, sha: sha(Buffer.from(q, 'utf8')) };
  };
  // Speichern und Herunterladen
  W.lade = async (sub) => {
    const dir = dl + '/' + sub; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir });
    await W.knopf('HTML herunterladen');
    const ls = () => fs.readdirSync(dir).filter(x => !x.endsWith('.crdownload') && !x.startsWith('.'));
    for (let i = 0; i < 360; i++) { await sleep(500); const l = ls(); if (l.length === 1) { await sleep(1000); const l2 = ls(); if (l2.length === 1 && l2[0] === l[0] && fs.existsSync(path.join(dir, l[0]))) return path.join(dir, l[0]); } }
    throw new Error('kein Download in ' + sub);
  };
  W.speichern = async () => { await W.knopf('Speichern'); await sleep(2500); };
  // Prüfung: Speichern -> Download -> sha = Original?  Dann (optional) Seite neu laden, Dokument aus der Bibliothek öffnen, Download -> sha?
  W.dateiPruefung = async (sub, neuLaden) => {
    const r = { zeit: new Date().toISOString() };
    try {
      const z = await W.zurueckBisAnfang(300); r.zurueck = z;
      await W.speichern(); const f = await W.lade(sub + '-download'); const b = fs.readFileSync(f);
      r.downloadSha = sha(b); r.downloadOk = r.downloadSha === W.S0; r.bytes = b.length; r.datei = f;
      if (neuLaden) {
        await W.ladeSeite(); await W.hakeDatei(); await evalJs(`window.__bereit=[];LW.an('ho-bereit',function(){window.__bereit.push(Date.now())});true`);
        const e = await evalJs(`(async()=>{if(LW.ablage.bereit)await LW.ablage.bereit;const l=await LW.ablage.liste();return {zahl:l.length,titel:l.map(x=>x.titel)}})()`);
        r.ablage = e;
        const ti = e.titel && e.titel[0];
        const p = await mitte(`[...document.querySelectorAll('button.lw-karte-offen')].find(x=>x.offsetParent&&x.querySelector('.lw-karte-titel')&&x.querySelector('.lw-karte-titel').textContent.trim()===${JSON.stringify(ti || '')})`);
        r.bibliothekTreffer = !!p;
        if (p) {
          await mouse(p.x, p.y);
          for (let i = 0; i < 100; i++) { await sleep(200); if (await W.kopfOffen()) break; if (i === 15) { const ob = await mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`); if (ob) { r.originalBearbeitenGeklickt = true; await mouse(ob.x, ob.y); } } }
          await sleep(2000);
          r.wiederGeoeffnet = await W.kopfOffen();
          if (r.wiederGeoeffnet) {
            const qq = await W.quelle(); r.quelleShaNachNeuLaden = sha(Buffer.from(qq, 'utf8'));
            const f2 = await W.lade(sub + '-neu'); const b2 = fs.readFileSync(f2); r.neuDownloadSha = sha(b2); r.neuDownloadOk = r.neuDownloadSha === W.S0;
            W.q0 = qq;   // nach dem Neuladen ist der Anfang die geladene Quelle
          }
        }
      }
    } catch (e) { r.fehler = e.message.slice(0, 300); }
    return r;
  };
  W.beginnPruefen = async () => {   // am Anfang? (Rückgängig bis zum Anfang, dann Quelle UND sha prüfen)
    const z = await W.zurueckBisAnfang(80);
    return z.amAnfang && z.sha === W.S0;
  };
  W._jsIdx = W.ev.length;
  W._timer = setInterval(() => {
    for (; W._jsIdx < W.ev.length; W._jsIdx++) {
      const e = W.ev[W._jsIdx];
      if (e.method === 'Page.javascriptDialogOpening') { (W.jsDialoge = W.jsDialoge || []).push({ typ: e.params.type, text: String(e.params.message).slice(0, 120) }); W.send('Page.handleJavaScriptDialog', { accept: e.params.type !== 'beforeunload' }).catch(() => {}); }
    }
  }, 150);
  const _stop0 = W.stop; W.stop = async () => { clearInterval(W._timer); return _stop0(); };
  W.mitZeit = (p, ms, was) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Zeitüberschreitung: ' + was)), ms))]);
  await W.ruhig(500, 3000).catch(() => {});
  return W;
};
module.exports.SCAN_JS = SCAN_JS; module.exports.OVER_JS = OVER_JS; module.exports.sleep = sleep; module.exports.sha = sha; module.exports.SCR = SCR;
