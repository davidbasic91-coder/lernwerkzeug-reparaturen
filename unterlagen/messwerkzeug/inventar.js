// inventar.js: Inventar aller bedienbaren Teile des Bands im Modus «Original bearbeiten».
// AUFRUF  node inventar.js <wt> <ausgabe-json> [--dateien modell,ls208,lzk216-lernende] [--port 9811] [--server 9812] [--test-dir <ordner mit den Testdateien>]
//   <wt>: Repo mit neu/index.html (der Skript startet den http-Server auf --server selbst, wenn dort keiner antwortet).
//   Je Datei: Import, «Original bearbeiten», dann je Ziel (keins, wort, absatz, liste, ueberschrift, tabelle, link, bild, objekt; soweit in der Datei vorhanden)
//   alle Reiter (auch Kontextreiter) lesen; Pfeile/Menü-Knöpfe/Galerie-Öffner anklicken und den Inhalt festhalten; danach schmales Fenster (Überlauf).
//   Zusammenführen aller Dateien -> knoepfe.json (+ knoepfe-zaehlung.md). Teile aus dem Code (LW.BAND_O: dokument, praesentation, kontext, verborgen),
//   die im Band nirgends erscheinen, kommen mit sichtbar:false dazu.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const oeffnen = require('./gemeinsam.js');
const { sleep, SCR } = oeffnen;
const A = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < A.length; i++) { if (A[i].startsWith('--')) { opt[A[i].slice(2)] = A[++i]; } else pos.push(A[i]); }
const WT = path.resolve(pos[0] || '.'), AUS = path.resolve(pos[1] || SCR + '/knoepfe.json');
const PORT = +(opt.port || 9811), SERVER = +(opt.server || 9812);
const DATEIEN = (opt.dateien || 'modell,ls208,lzk216-lernende').split(',');
const TESTDIR = opt['test-dir'] || SCR + '/testdateien';
const OUT = path.dirname(AUS) + '/inventar-lauf'; fs.mkdirSync(OUT, { recursive: true });
const ZIELE = ['keins', 'wort', 'absatz', 'liste', 'ueberschrift', 'tabelle', 'link', 'bild', 'objekt'];
const POPUP = a => ['Pfeil (Menü)', 'Menü-Knopf', 'Galerie-Öffner', 'Überlauf-Knopf'].includes(a);

const CODE_JS = `(()=>{
 const B=LW.BAND_O,out=[];
 const KEYS=['b','f','haken','zahl','katalog','feld','auswahl','select'];
 function walk(t,ctx,tiefe){
  if(!t||typeof t!=='object'||tiefe>6)return;
  if(Array.isArray(t)){t.forEach(x=>walk(x,ctx,tiefe+1));return;}
  const k=KEYS.find(k=>typeof t[k]==='string');
  if(k)out.push(Object.assign({},ctx,{id:t[k],idArt:k,label:t.kurz||t.name||t.label||'',hatWenn:typeof t.wenn==='function',gr:t.gr||'',pfeil:!!(t.pfeil||t.menu||t.oeffne),arg:t.arg===undefined?null:String(t.arg)}));
  for(const n of Object.keys(t)){const v=t[n];if(v&&typeof v==='object'&&n!=='sym')walk(v,ctx,tiefe+1);}
 }
 for(const set of ['dokument','praesentation','kontext','verborgen']){
  (B[set]||[]).forEach(r=>(r.gruppen||[]).forEach(g=>walk(g.teile||[],{set,reiter:r.id,reiterName:r.name||'',gruppe:g.id,gruppeName:g.name||''},0)));
 }
 const bef=LW.hoBand.befehle(), st={};bef.forEach(id=>st[id]=LW.hoBand.status(id));
 return {code:out,bef,gruende:Object.keys(window.__gr||{})};
})()`;

async function serverSicher() {
  try { const r = await fetch(`http://127.0.0.1:${SERVER}/neu/index.html`, { method: 'HEAD' }); if (r.ok) return null; } catch (e) {}
  const lg = fs.openSync(OUT + '/server-' + SERVER + '.log', 'a');
  const p = spawn('python3', ['-m', 'http.server', String(SERVER), '--bind', '127.0.0.1'], { cwd: WT, stdio: ['ignore', lg, lg] });
  await sleep(1200); return p;
}

// Einen Reiter lesen; popup-artige Teile (wenn frei) öffnen und den Inhalt festhalten
async function lies(W, reiterId, zustand, tabelle, geoeffnet, log) {
  if (!(await W.reiter(reiterId))) return;
  const liste = await W.scanTab(); if (!liste) return;
  for (const c of liste) {
    const k = c.schluessel;
    let e = tabelle.get(k);
    if (!e) { e = Object.assign({}, c, { zustaende: {}, kinder: [], sichtbarImBand: true }); delete e.gesperrt; delete e.grund; delete e.rect; tabelle.set(k, e); }
    e.zustaende[zustand] = { gesperrt: c.gesperrt, grund: c.grund, sichtbar: c.sichtbar, gedrueckt: c.gedrueckt };
    if (c.imUeberlauf) e.imUeberlauf = true;
  }
  // Auswahlfelder: Optionen
  const sel = await W.evalJs(`[...document.querySelectorAll('#lw-band-o-inhalt select')].map(s=>({label:s.getAttribute('aria-label')||'',optionen:[...s.options].map(o=>o.textContent.trim()).slice(0,80),n:s.options.length}))`);
  for (const s of sel) for (const e of tabelle.values()) if (e.art === 'Auswahl' && e.label === s.label && e.reiter === reiterId) { e.optionen = s.optionen; e.optionenZahl = s.n; }
  // popup-artige Teile öffnen
  for (const c of liste) {
    if (!POPUP(c.art) && !c.haspopup) continue;
    if (c.gesperrt || !c.sichtbar) continue;
    const k = c.schluessel; if (geoeffnet.has(k)) continue;
    geoeffnet.add(k);
    const e = tabelle.get(k);
    try {
      await W.mitZeit((async () => {
      await W.toastsLeeren(); await W.zu();
      const p = await W.mitte(`(()=>{const l=[...document.querySelectorAll('#lw-band-o-inhalt button, .lw-bo-gruppe-pop button')].filter(b=>(b.getAttribute('aria-label')||b.getAttribute('data-tipp')||b.textContent||'').replace(/\\s+/g,' ').trim().slice(0,80)===${JSON.stringify(c.label)}&&((b.className||'').indexOf(${JSON.stringify(c.klasse.split(' ')[0])})>=0));return l[${c.idx}]||l[0]})()`);
      if (!p) { e.oeffnet = { art: 'nicht gefunden' }; return; }
      await W.mouse(p.x, p.y); await sleep(650);
      const ov = await W.overlays();
      e.oeffnet = { menues: ov.menues.length, dialoge: ov.dialoge.length, galerien: ov.galerien.length, pops: ov.pops, toasts: ov.toasts };
      ov.menues.forEach(m => m.eintraege.forEach((x, i) => {
        const kk = k + '|menue|' + i + '|' + x.text;
        tabelle.set(kk, { reiter: c.reiter, gruppe: c.gruppe, gruppeName: c.gruppeName, id: '', idArt: '', label: x.text, art: 'Menüeintrag', elter: k, elterLabel: c.label, laufNr: i, menuName: m.name,
          zustaende: { [zustand]: { gesperrt: x.gesperrt, grund: x.grund } }, schluessel: kk, sichtbarImBand: true, kinder: [], tag: 'button', klasse: 'lw-menu-eintrag', idx: 0 });
      }));
      ov.galerien.forEach(g => g.eintraege.forEach((x, i) => {
        const kk = k + '|galerie|' + i + '|' + x.text;
        tabelle.set(kk, { reiter: c.reiter, gruppe: c.gruppe, gruppeName: c.gruppeName, id: '', idArt: '', label: x.text, art: 'Galerie-Eintrag (geöffnet)', elter: k, elterLabel: c.label, laufNr: i,
          zustaende: { [zustand]: { gesperrt: x.gesperrt, grund: x.grund } }, schluessel: kk, sichtbarImBand: true, kinder: [], tag: 'button', klasse: 'lw-katalog-kachel', idx: 0 });
      }));
      if (ov.dialoge.length) e.oeffnet.dialog = ov.dialoge.map(d => d.titel);
      if (ov.pops) {   // Überlauf-Popup: die Teile darin lesen
        const l2 = await W.scanTab();
        for (const c2 of l2) if (c2.imUeberlauf && !tabelle.has(c2.schluessel)) { tabelle.set(c2.schluessel, Object.assign({}, c2, { zustaende: { [zustand]: { gesperrt: c2.gesperrt, grund: c2.grund } }, kinder: [], sichtbarImBand: true, imUeberlauf: true })); }
      }
      await W.zu();
      })(), 40000, c.label);
    } catch (x) { e.oeffnet = { fehler: x.message.slice(0, 150) }; try { await W.zu(); } catch (y) {} }
  }
  log(`   ${zustand} / ${reiterId}: ${liste.length} Teile`);
}

async function eineDatei(name, tabelle, meta, log) {
  const W = await oeffnen({ datei: TESTDIR + '/' + name + '.html', name: 'inv-' + name, port: PORT, server: SERVER, out: OUT, pfad: opt.pfad });
  const m = { datei: name, setupFehler: W.setupFehler || null, ziele: {}, reiter: {} };
  meta.push(m);
  if (W.setupFehler) { try { await W.stop(); } catch (e) {} return null; }
  const geoeffnet = new Set();
  try {
    for (const z of ZIELE) {
      const n = z === 'keins' ? 1 : await W.zielAnzahl(z);
      if (!n) { m.ziele[z] = { vorhanden: false }; continue; }
      let r;
      if (z === 'keins') { r = { ok: true }; }
      else {
        r = await W.zielWaehlen(z, 0);
        if (!r.ok) r = await W.zielWaehlen(z, 3);
        if (!r.ok) r = await W.zielWaehlen(z, 7);
      }
      m.ziele[z] = { vorhanden: true, ok: r.ok, info: r };
      if (!r.ok) { log(` ${name}: Ziel ${z} nicht gewählt: ${r.grund || JSON.stringify(r).slice(0, 100)}`); continue; }
      // Reiterleiste neu zeichnen lassen (Kontextreiter «Element» erscheint erst nach einem Reiterwechsel)
      await W.reiter('start'); await W.reiter('ansicht');
      const tabs = await W.reiterListe(); m.reiter[z] = tabs.map(t => t.id);
      for (const t of tabs) await lies(W, t.id, z, tabelle, geoeffnet, log);
      await W.reiter('start');
    }
    // Überlauf: schmales Fenster, Ziel absatz
    for (const breite of [1000, 700]) {
      await W.send('Emulation.setDeviceMetricsOverride', { width: breite, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(900);
      await W.zielWaehlen('absatz', 0).catch(() => {});
      const tabs = await W.reiterListe();
      for (const t of tabs) {
        if (!(await W.reiter(t.id))) continue;
        // Überlauf-Gruppen und «Mehr»-Knöpfe öffnen
        const ob = await W.evalJs(`(()=>{const c=document.getElementById('lw-band-o-inhalt');return [...c.querySelectorAll('.lw-bo-gruppe--menu, .lw-bo-ueber-btn, .lw-bo-mehr-btn')].map((e,i)=>({i,gruppe:(e.closest('.lw-bo-gruppe')||e).dataset.gruppe||'',cls:e.className.split(' ')[0],sichtbar:!!e.offsetParent}))})()`);
        m['ueberlauf-' + breite + '-' + t.id] = ob.length;
        for (const o of ob.filter(x => x.sichtbar)) {
          const p = await W.mitte(`(()=>{const c=document.getElementById('lw-band-o-inhalt');const e=[...c.querySelectorAll('.lw-bo-gruppe--menu, .lw-bo-ueber-btn, .lw-bo-mehr-btn')][${o.i}];return e&&(e.tagName==='BUTTON'?e:e.querySelector('button')||e)})()`);
          if (!p) continue;
          await W.mouse(p.x, p.y); await sleep(600);
          const l2 = await W.scanTab() || [];
          const benutzt = new Set();
          for (const c2 of l2) {
            if (!c2.imUeberlauf) continue;
            const ziel = [...tabelle.values()].find(e => !e.elter && e.reiter === c2.reiter && e.id === c2.id && e.label === c2.label && e.art === c2.art && !benutzt.has(e));
            if (ziel) benutzt.add(ziel);
            const e = ziel || (tabelle.set(c2.schluessel, Object.assign({}, c2, { zustaende: {}, kinder: [], sichtbarImBand: true, nurImUeberlauf: true })), tabelle.get(c2.schluessel));
            benutzt.add(e); e.imUeberlauf = true; e.zustaende['ueberlauf' + breite] = { gesperrt: c2.gesperrt, grund: c2.grund };
          }
          const ov = await W.overlays(); m['ueberlauf-inhalt-' + breite + '-' + t.id + '-' + o.gruppe] = { pops: ov.pops, menues: ov.menues.length, eintraege: ov.menues.map(x => x.eintraege.length) };
          await W.zu();
        }
      }
      await W.send('Emulation.setDeviceMetricsOverride', { width: 1900, height: 1000, deviceScaleFactor: 1, mobile: false }); await sleep(600);
    }
    const code = await W.evalJs(CODE_JS);
    m.codeZahl = code.code.length; m.befehleZahl = code.bef.length;
    m.fehler = W.fehler().slice(0, 10);
    return code;
  } catch (e) { m.laufFehler = e.message.slice(0, 300); log('FEHLER ' + e.message); return null; }
  finally { try { await W.stop(); } catch (e) {} }
}

(async () => {
  const sp = await serverSicher();
  const logd = fs.openSync(OUT + '/inventar.log', 'a');
  const log = s => { console.log(s); fs.writeSync(logd, s + '\n'); };
  const tabelle = new Map(), meta = []; let code = null;
  for (const d of DATEIEN) { log('Datei ' + d); const c = await eineDatei(d, tabelle, meta, log); if (c && !code) code = c; }
  // Ergebnis
  const alle = [...tabelle.values()].map(e => {
    const z = e.zustaende || {}; let ziel = null;
    for (const s of ZIELE) if (z[s] && z[s].gesperrt === false) { ziel = s; break; }
    if (!ziel) for (const s of Object.keys(z)) if (z[s].gesperrt === false) { ziel = s; break; }
    e.ziel = ziel || 'nie frei in den geprüften Zielen';
    const gr = Object.values(z).map(x => x.grund).filter(Boolean); e.grundTexte = [...new Set(gr)].slice(0, 4);
    e.gesperrtImmer = !ziel; e.sichtbar = true;
    return e;
  });
  // Abgleich mit dem Code
  const ids = new Set(alle.filter(e => e.id).map(e => e.id));
  const gruppenArt = new Set(alle.map(e => e.gruppe + '|' + e.art));
  const ohne = [];
  if (code) {
    const gesehen = new Set();
    for (const c of code.code) {
      const key = c.set + '|' + c.reiter + '|' + c.gruppe + '|' + c.idArt + '|' + c.id + '|' + (c.arg || '');
      if (gesehen.has(key)) continue; gesehen.add(key);
      let da = false;
      if (c.idArt === 'b' || c.idArt === 'f') da = ids.has(c.id);
      else if (c.idArt === 'zahl') da = alle.some(e => e.gruppe === c.gruppe && (e.art === 'Zahlenfeld' || e.art === 'Zahlenfeld-Schritt'));
      else if (c.idArt === 'katalog') da = alle.some(e => e.gruppe === c.gruppe && /Galerie/.test(e.art));
      else if (c.idArt === 'haken') da = alle.some(e => e.gruppe === c.gruppe && e.art === 'Umschalter');
      else da = alle.some(e => e.gruppe === c.gruppe);
      if (da) continue;
      const grund = c.set === 'praesentation' ? 'Reiter nur für Präsentationen (im Original-Modus nie gezeigt)' : c.set === 'verborgen' ? 'verborgener Reiter (Material/Export), nie im Band gezeigt'
        : /^k-/.test(c.reiter) ? 'Kontextreiter «' + c.reiterName + '» des Werkzeug-Modells, im Original-Modus nicht gezeigt oder nicht erreicht' : 'im Original-Modus nicht gezeigt (nicht in den geprüften Zielen/Dateien aufgetaucht)';
      ohne.push({ reiter: c.reiter, gruppe: c.gruppe, gruppeName: c.gruppeName, id: c.id, idArt: c.idArt === 'b' ? 'befehl' : c.idArt === 'f' ? 'funktion' : c.idArt, label: c.label, art: 'Code-Eintrag', schluessel: 'code|' + key,
        sichtbar: false, sichtbarImBand: false, grundUnsichtbar: grund, codeMenge: c.set, ziel: null, gesperrtImmer: null, zustaende: {} });
    }
  }
  const befehleOhneKnopf = code ? code.bef.filter(b => !ids.has(b) && !ohne.some(o => o.id === b)) : [];
  const erg = { erstellt: new Date().toISOString(), repo: WT, dateien: DATEIEN, meta, knoepfe: alle.concat(ohne), befehleOhneKnopf };
  fs.writeFileSync(AUS, JSON.stringify(erg, null, 1));
  // Zählung
  const z = {}, zr = {}, gesperrt = alle.filter(e => e.gesperrtImmer).length;
  for (const e of alle) { zr[e.reiter] = (zr[e.reiter] || 0) + 1; z[e.art] = (z[e.art] || 0) + 1; }
  const txt = [`Knöpfe im Band (sichtbar): ${alle.length}; nur im Code (sichtbar:false): ${ohne.length}; in allen geprüften Zielen gesperrt: ${gesperrt}`,
    `Befehle (LW.hoBand.befehle) ohne Bandknopf: ${befehleOhneKnopf.length}`, '', 'je Reiter (sichtbar):', ...Object.entries(zr).map(([k, v]) => `  ${k}: ${v}`), '', 'je Art:', ...Object.entries(z).map(([k, v]) => `  ${k}: ${v}`),
    '', 'je Ziel (erster freier Zustand):', ...Object.entries(alle.reduce((o, e) => (o[e.ziel] = (o[e.ziel] || 0) + 1, o), {})).map(([k, v]) => `  ${k}: ${v}`)].join('\n');
  fs.writeFileSync(AUS.replace(/\.json$/, '-zaehlung.md'), txt + '\n');
  log(txt);
  if (sp) sp.kill();
})().catch(e => { console.error(e); process.exit(1); });
