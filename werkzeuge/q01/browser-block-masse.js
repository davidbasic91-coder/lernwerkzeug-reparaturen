/* browser-block-masse.js: Browser-Test (Playwright) für die Grösse von Tabelle, Kasten und Lernpfad-Baustein im Text (Auftrag David 29.11.2026, src/js/13k-block-masse.js).
   Je Blockart (tabelle, kasten, lp):
   1 Einfügen, 2 Auswählen und 8 Griffe, Ecke/Seite ziehen (Modell gegen Anzeige), Schild, Esc, ⌘Z, Spaltenbreite, Mindesthöhe,
   Umschalt (Seitenverhältnis), Alt (doppelt), 3 Felder im rechten Bereich (Breite, Höhe, 100 %, Zurücksetzen),
   4 Speichern und Laden, 5 PDF (nur Tabelle: schmaler/höher gezeichnet?), 6 Konsole und Tippen in der Zelle.
   Aufruf (Testserver auf neu/ läuft, z. B. cd neu && python3 -I -m http.server 8913 --bind 127.0.0.1):
     node werkzeuge/q01/browser-block-masse.js [port] [tabelle,kasten,lp,pdf]
   Die PDF-Auswertung ruft python3 -I (zlib) auf. Nicht in alle-tests.sh (braucht Browser und Testserver).
   Ausgabe: je Prüfung «ok»/«FEHL», am Schluss «N Prüfungen bestanden». Am Programmcode ändert der Test nichts. */
'use strict';
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const PORT = process.argv[2] || '8913';
const TEILE = (process.argv[3] || 'tabelle,kasten,lp,pdf').split(',');
let ok = 0, schlecht = 0;
function pruefe(was, bed, extra) { if (bed) { ok++; console.log('  ok   ' + was + (extra !== undefined ? '  [' + JSON.stringify(extra) + ']' : '')); } else { schlecht++; console.log('  FEHL ' + was + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); } }
const warte = (p, ms) => p.waitForTimeout(ms);
const stilGleich = (a, b) => { const n = x => x.split(';').map(t => t.trim()).filter(Boolean).sort().join(';'); return n(a) === n(b); };   // Reihenfolge der Angaben egal
const nah = (a, b, t) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= (t === undefined ? 0.4 : t);
const fehler = [];

const LP_STUDIO = { meta: { titel: 'Probe Block-Masse LP' }, zonen: [{ id: 'z_teila', titel: 'Teil A' }],
  seiten: [{ id: 'p_start', vorlage: 'kapitel', modus: 'auto', zone: 'z_teila', label: 'Start', bausteine: [
    { id: 'b_p', art: 'paragraph', props: { text: { absaetze: [{ laeufe: [{ text: 'Ein Text für den Baustein.' }] }] } } }] }] };

async function starte() {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
  page.on('pageerror', e => fehler.push('pageerror ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fehler.push('console ' + m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:' + PORT + '/index.html');
  await page.waitForFunction(() => window.LW && LW.fuehreAus && LW.lernpfad && LW.lpEinfuegen && LW.ablage);
  return { browser, page };
}
async function neuesDokument(page, titel) {
  await page.evaluate(() => LW.fuehreAus('dokument.neu'));
  await page.waitForSelector('.lw-dialog input');
  await page.fill('.lw-dialog input', titel);
  await page.click('.lw-dialog button:has-text("Anlegen")');
  await page.waitForFunction(() => LW.zustand.ansicht === 'editor' && document.querySelector('[contenteditable=true]'));
  await warte(page, 600);
}
async function lpDokument(page) {
  await page.evaluate(async (studio) => { const d = await LW.lernpfad.ausStudio(studio, {}, studio.meta.titel); await LW.ablage.speichern(d); await LW.oeffne(d.id); }, LP_STUDIO);
  await page.waitForFunction(() => LW.zustand.ansicht === 'editor' && LW.zustand.doc && LW.zustand.doc.lernpfad && document.querySelector('#lw-seiten [data-block]'), null, { timeout: 30000 });
  await warte(page, 1200);
}

/* ---------- Hilfen im Browser ---------- */
const modell = (page, id) => page.evaluate((id) => { const f = LW.block(id); return f ? { masse: f.block.masse ? { b: f.block.masse.b, h: f.block.masse.h } : null, orig: f.block.orig ? { b: f.block.orig.b, h: f.block.orig.h } : null, sperreV: !!f.block.sperreV } : null; }, id);
const anzeige = (page, id) => page.evaluate((id) => {
  const e = document.querySelector('#lw-seiten .lw-seite [data-block="' + id + '"]'); if (!e) return null;
  const s = e.closest('.lw-seite').getBoundingClientRect(), pp = s.width / LW.zustand.doc.format.b, r = e.getBoundingClientRect();
  const rf = e.closest('.lw-rahmen'), cs = getComputedStyle(rf), sp = (rf.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / pp;
  return { b: r.width / pp, h: r.height / pp, pp, spalte: sp, x: r.left, y: r.top, w: r.width, hh: r.height, scrollH: e.scrollHeight, clientH: e.clientHeight, stil: e.getAttribute('style') || '' };
}, id);
const griffe = page => page.evaluate(() => {
  const k = document.querySelector('.lw-blockgriffe'); if (!k) return { n: 0 };
  const g = [...k.querySelectorAll('.lw-blockgriff')], r = k.getBoundingClientRect();
  return { n: g.length, namen: g.map(x => x.getAttribute('data-griff')), box: { x: r.left, y: r.top, w: r.width, h: r.height }, boxen: document.querySelectorAll('.lw-blockgriffe').length };
});
const griffMitte = (page, name) => page.evaluate((name) => { const g = document.querySelector('.lw-blockgriffe .lw-blockgriff[data-griff="' + name + '"]'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, name);
const schildText = page => page.evaluate(() => { const s = document.getElementById('lw-mass-schild'); return s && !s.hidden && s.getClientRects().length ? s.innerText.replace(/\s+/g, ' ').trim() : null; });
const undoTiefe = page => page.evaluate(() => LW.verlaufStand().rueck);

/* Block wählen: Tabelle = Schreibmarke in die erste Zelle; Kasten/Baustein = als Ganzes (Klick auf den Block) */
async function waehle(page, art, id) {
  const sel = '#lw-seiten [data-block="' + id + '"]';
  await page.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {});
  if (art === 'tabelle') await page.locator(sel + ' td').first().click();
  else if (art === 'lp') await page.evaluate((id) => {   // ein Klick setzt in einem Baustein die Schreibmarke in den Text; als Ganzes gewählt wird er so, wie 59-lp-einfuegen.js es wiederherstellt
    const b = document.querySelector('#lw-seiten [data-block="' + id + '"]'), r = b.parentNode, f = LW.block(id); LW.zustand.seitenId = f.seite.id; r.focus({ preventScroll: true });
    const i = Array.prototype.indexOf.call(r.childNodes, b), q = document.createRange(); q.setStart(r, i); q.setEnd(r, i + 1); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(q);
  }, id);
  else await page.locator(sel).first().click({ position: { x: 4, y: 4 } });
  await warte(page, 350);
}
let AKT_ART = 'tabelle', NEU_GEWAEHLT = 0;
async function ziehe(page, id, griff, dx, dy, opt) {
  opt = opt || {};
  let m = await griffMitte(page, griff);
  if (!m) { NEU_GEWAEHLT++; await waehle(page, AKT_ART, id); await warteAufGriffe(page, id); m = await griffMitte(page, griff); }   // Auswahl war weg: neu wählen, damit der Rest des Tests etwas misst
  if (!m) return { fehl: 'kein Griff ' + griff };
  await page.mouse.move(m.x, m.y); await page.mouse.down();
  if (opt.umschalt) await page.keyboard.down('Shift');
  if (opt.alt) await page.keyboard.down('Alt');
  const n = 6; for (let i = 1; i <= n; i++) await page.mouse.move(m.x + dx * i / n, m.y + dy * i / n);
  await warte(page, 120);
  const schild = await schildText(page), mitte = await anzeige(page, id);
  if (opt.esc) { await page.keyboard.press('Escape'); await warte(page, 150); }
  if (opt.umschalt) await page.keyboard.up('Shift');
  if (opt.alt) await page.keyboard.up('Alt');
  await page.mouse.up(); await warte(page, 450);
  return { schild, mitte };
}
async function warteAufGriffe(page, id) { await page.waitForFunction((id) => { const k = document.querySelector('.lw-blockgriffe'); return k && k.getAttribute('data-block') === id; }, id, { timeout: 4000 }).catch(() => {}); await warte(page, 100); }
async function feldSetze(page, feld, wert) {
  await page.evaluate(({ feld, wert }) => { const i = document.getElementById(feld); i.focus(); i.value = wert; i.dispatchEvent(new Event('change', { bubbles: true })); }, { feld, wert });
  await warte(page, 500);
}
const feldWert = (page, feld) => page.evaluate((feld) => { const i = document.getElementById(feld); return i ? i.value : null; }, feld);

/* ---------- Einfügen je Art ---------- */
async function fuegeEin(page, art) {
  const vorher = await page.evaluate(() => { const o = []; LW.zustand.doc.seiten.forEach(s => s.rahmen.forEach(r => LW.rahmenBloecke(r).forEach(b => o.push(b.id)))); return o; });
  if (art === 'tabelle') await page.evaluate(() => LW.einfuegePanel.eintraege().find(e => e.id === 'tabelle:leer').einfuegen());
  else if (art === 'kasten') await page.evaluate(() => LW.fuehreAus('kasten.einfuegen', 'merken'));
  else await page.evaluate(() => LW.fuehreAus('lp.baustein.einfuegen', 'merken'));
  await warte(page, 700);
  return page.evaluate((vorher) => { let neu = null; LW.zustand.doc.seiten.forEach(s => s.rahmen.forEach(r => LW.rahmenBloecke(r).forEach(b => { if (!neu && vorher.indexOf(b.id) < 0 && b.typ !== 'absatz') neu = { id: b.id, typ: b.typ }; }))); return neu; }, vorher);
}

/* ---------- Eine Blockart prüfen ---------- */
async function pruefeArt(page, art) {
  const typ = art === 'lp' ? 'lp' : art;
  AKT_ART = art; NEU_GEWAEHLT = 0;
  console.log('Blockart ' + art);
  // 1 Einfügen
  const neu = await fuegeEin(page, art);
  pruefe('1 Einfügen: neuer Block vom Typ ' + typ + ' im Dokument', !!neu && neu.typ === typ, neu);
  if (!neu) return null;
  const id = neu.id;
  const a0 = await anzeige(page, id);
  pruefe('1 Einfügen: Block steht auf der Seite (Breite/Höhe in mm)', !!a0 && a0.b > 20 && a0.h > 3, a0 && { b: +a0.b.toFixed(1), h: +a0.h.toFixed(1), spalte: +a0.spalte.toFixed(1) });
  pruefe('1 Einfügen: ohne Grösse hat der Block kein masse und keinen Inline-Stil für Breite', (await modell(page, id)).masse === null && !/width|height/.test(a0.stil), a0.stil);
  // 2 Auswählen, Griffe
  await waehle(page, art, id); await warteAufGriffe(page, id);
  const g0 = await griffe(page);
  pruefe('2 Auswahl: genau 8 Griffe', g0.n === 8 && g0.boxen === 1, g0);
  pruefe('2 Auswahl: Griffe-Rahmen liegt auf dem Block (±1,5 px)', Math.abs(g0.box.x - a0.x) < 1.5 && Math.abs(g0.box.y - a0.y) < 1.5 && Math.abs(g0.box.w - a0.w) < 1.5 && Math.abs(g0.box.h - a0.hh) < 1.5, { box: g0.box, block: { x: a0.x, y: a0.y, w: a0.w, h: a0.hh } });
  if (art !== 'tabelle') pruefe('2 Auswahl: Block ist als Ganzes gewählt (festGewaehlt)', (await page.evaluate(() => LW.editor.festGewaehlt())) === id);
  // Ecke ziehen (SE, kleiner in der Breite, höher)
  const tiefe0 = await undoTiefe(page);
  const z1 = await ziehe(page, id, 'se', -Math.round(a0.w * 0.4), 90);
  await warteAufGriffe(page, id);
  const m1 = await modell(page, id), a1 = await anzeige(page, id);
  pruefe('2 Ecke ziehen: Modell masse gesetzt', !!m1.masse, m1);
  pruefe('2 Ecke ziehen: Modell gleich Anzeige (Breite und Höhe in mm, ±0,4)', !!m1.masse && nah(m1.masse.b, a1.b) && nah(m1.masse.h, a1.h), { modell: m1.masse, anzeige: { b: +a1.b.toFixed(2), h: +a1.h.toFixed(2) } });
  pruefe('2 Ecke ziehen: Breite kleiner als vorher, Höhe grösser als vorher', a1.b < a0.b - 5 && a1.h > a0.h + 5, { vorher: { b: +a0.b.toFixed(1), h: +a0.h.toFixed(1) }, nachher: { b: +a1.b.toFixed(1), h: +a1.h.toFixed(1) } });
  pruefe('2 Ecke ziehen: Original (orig) gemerkt = Grösse davor', !!m1.orig && nah(m1.orig.b, a0.b, 0.6) && nah(m1.orig.h, a0.h, 0.6), { orig: m1.orig, davor: { b: +a0.b.toFixed(1), h: +a0.h.toFixed(1) } });
  pruefe('2 Ecke ziehen: Mass-Schild zeigt Zahlen in der Form «b × h» während des Ziehens', !!z1.schild && /\d/.test(z1.schild), z1.schild);
  pruefe('2 Ecke ziehen: Schild nach dem Loslassen weg', (await schildText(page)) === null);
  pruefe('2 Ecke ziehen: Vorschau beim Ziehen stimmt mit dem Ergebnis überein (±0,6 mm)', !!z1.mitte && nah(z1.mitte.b, a1.b, 0.6) && nah(z1.mitte.h, a1.h, 0.6), z1.mitte && { b: +z1.mitte.b.toFixed(1), h: +z1.mitte.h.toFixed(1) });
  const tiefe1 = await undoTiefe(page);
  pruefe('2 Ecke ziehen: genau ein Rückgängig-Schritt', tiefe1 - tiefe0 === 1, { vorher: tiefe0, nachher: tiefe1 });
  const g1 = await griffe(page);
  pruefe('2 Ecke ziehen: Block bleibt gewählt (festGewaehlt oder Schreibmarke in der Tabelle)', g1.n === 8, { griffe: g1.n, fest: await page.evaluate(() => LW.editor.festGewaehlt()) });
  pruefe('2 Ecke ziehen: Griffe bleiben (8) und liegen auf der neuen Grösse', g1.n === 8 && Math.abs(g1.box.w - a1.w) < 1.5 && Math.abs(g1.box.h - a1.hh) < 1.5, { n: g1.n, box: g1.box, block: { w: a1.w, h: a1.hh } });
  // Seite ziehen: nur Breite
  const z2 = await ziehe(page, id, 'e', 60, 40);   // dy wird ignoriert
  const m2 = await modell(page, id), a2 = await anzeige(page, id);
  pruefe('2 Seitengriff (rechts): nur die Breite ändert sich, Höhe bleibt', !!m2.masse && nah(a2.b, a1.b + 60 / a1.pp, 0.8) && nah(a2.h, a1.h, 0.6), { b: +a2.b.toFixed(1), erwartetB: +(a1.b + 60 / a1.pp).toFixed(1), h: +a2.h.toFixed(1), hVorher: +a1.h.toFixed(1) });
  pruefe('2 Seitengriff: Modell gleich Anzeige', !!m2.masse && nah(m2.masse.b, a2.b) && nah(m2.masse.h, a2.h), { modell: m2.masse, anzeige: { b: +a2.b.toFixed(2), h: +a2.h.toFixed(2) } });
  const z3 = await ziehe(page, id, 's', 40, 70);   // dx wird ignoriert
  const m3 = await modell(page, id), a3 = await anzeige(page, id);
  pruefe('2 Seitengriff (unten): nur die Höhe ändert sich, Breite bleibt', !!m3.masse && nah(a3.h, a2.h + 70 / a2.pp, 0.8) && nah(a3.b, a2.b, 0.6), { h: +a3.h.toFixed(1), erwartetH: +(a2.h + 70 / a2.pp).toFixed(1), b: +a3.b.toFixed(1), bVorher: +a2.b.toFixed(1) });
  // Esc bricht ab
  const vorEsc = await modell(page, id), aEsc0 = await anzeige(page, id), tEsc0 = await undoTiefe(page);
  const z4 = await ziehe(page, id, 'se', -50, 50, { esc: true });
  const mEsc = await modell(page, id), aEsc = await anzeige(page, id), tEsc = await undoTiefe(page);
  pruefe('2 Esc: Ziehen abgebrochen, Modell unverändert', JSON.stringify(mEsc.masse) === JSON.stringify(vorEsc.masse), { vorher: vorEsc.masse, nachher: mEsc.masse });
  pruefe('2 Esc: Anzeige zurück (±0,3 mm), kein neuer Rückgängig-Schritt, Schild weg', nah(aEsc.b, aEsc0.b, 0.3) && nah(aEsc.h, aEsc0.h, 0.3) && tEsc === tEsc0 && (await schildText(page)) === null, { b: [+aEsc0.b.toFixed(1), +aEsc.b.toFixed(1)], h: [+aEsc0.h.toFixed(1), +aEsc.h.toFixed(1)], schritte: [tEsc0, tEsc], schildBeimZiehen: z4.schild });
  pruefe('2 Esc: Stil des Elements wieder wie vorher (kein hängengebliebener Zwischenwert)', stilGleich(aEsc.stil, aEsc0.stil), { vorher: aEsc0.stil, nachher: aEsc.stil });
  // Spaltenbreite: nach rechts über die Spalte hinaus
  await ziehe(page, id, 'e', 1200, 0);
  const aBr = await anzeige(page, id), mBr = await modell(page, id);
  pruefe('2 Breite grösser als die Spalte geht nicht (Anzeige ≤ Spalte)', aBr.b <= aBr.spalte + 0.5, { b: +aBr.b.toFixed(1), spalte: +aBr.spalte.toFixed(1) });
  pruefe('2 Breite grösser als die Spalte geht nicht (Modell ≤ Spalte)', !!mBr.masse && mBr.masse.b <= aBr.spalte + 0.5, { masse: mBr.masse, spalte: +aBr.spalte.toFixed(1) });
  // Mindestbreite 30 mm: von links nach rechts zusammenschieben
  await ziehe(page, id, 'e', -2000, 0);
  const aMin = await anzeige(page, id), mMin = await modell(page, id);
  pruefe('2 Mindestbreite 30 mm (Modell und Anzeige ≥ 29,5)', !!mMin.masse && mMin.masse.b >= 29.95 && aMin.b >= 29.5, { masse: mMin.masse, anzeige: +aMin.b.toFixed(1) });
  // Mindesthöhe = Inhalt: nach oben über den Inhalt hinaus
  await ziehe(page, id, 'e', 300, 0);   // wieder breiter, damit der Inhalt Platz hat
  const aE = await anzeige(page, id);
  await ziehe(page, id, 's', 0, -2000 + 0, {});
  const aH = await anzeige(page, id), mH = await modell(page, id);
  const sichtbar = await page.evaluate((id) => { const e = document.querySelector('#lw-seiten [data-block="' + id + '"]'); const r = e.getBoundingClientRect(); let unten = r.top; e.querySelectorAll('*').forEach(k => { const q = k.getBoundingClientRect(); if (q.height > 0 && q.bottom > unten) unten = q.bottom; }); return { inhaltUnten: unten, blockUnten: r.bottom, ueberlauf: getComputedStyle(e).overflow }; }, id);
  pruefe('2 Höhe kleiner als der Inhalt geht nicht: Inhalt bleibt im Block (unten ≤ Blockunterkante + 1,5 px)', sichtbar.inhaltUnten <= sichtbar.blockUnten + 1.5, sichtbar);
  pruefe('2 Höhe kleiner als der Inhalt: Block nicht kleiner als sein Inhalt (Anzeige ≥ 4 mm, ≥ natürliche Höhe bei dieser Breite)', aH.h >= 4 && aH.scrollH <= aH.clientH + 1, { anzeige: +aH.h.toFixed(1), modellH: mH.masse && mH.masse.h, scrollH: aH.scrollH, clientH: aH.clientH });
  pruefe('2 Höhe kleiner als der Inhalt: Modell gleich Anzeige (Modell nicht kleiner als angezeigt − 0,4)', !!mH.masse && mH.masse.h >= aH.h - 0.4, { modell: mH.masse, anzeige: +aH.h.toFixed(2) });
  // Griffe links und oben (der Block ist links ausgerichtet): Modell und Anzeige müssen trotzdem stimmen
  const aW0 = await anzeige(page, id);
  await ziehe(page, id, 'w', -30, 0);
  const aW = await anzeige(page, id), mW = await modell(page, id);
  pruefe('2 Griff links (w): Modell gleich Anzeige, linke Kante bleibt (Block steht links)', !!mW.masse && nah(mW.masse.b, aW.b) && Math.abs(aW.x - aW0.x) < 1.5, { breiteVorher: +aW0.b.toFixed(1), nachher: +aW.b.toFixed(1), linksVorher: Math.round(aW0.x), links: Math.round(aW.x), erwartetB: +Math.min(aW0.spalte, aW0.b + 30 / aW0.pp).toFixed(1) });
  const aN0 = await anzeige(page, id);
  await ziehe(page, id, 'n', 0, -25);
  const aN = await anzeige(page, id), mN = await modell(page, id);
  pruefe('2 Griff oben (n): Modell gleich Anzeige, obere Kante bleibt', !!mN.masse && nah(mN.masse.h, aN.h) && Math.abs(aN.y - aN0.y) < 1.5, { hoeheVorher: +aN0.h.toFixed(1), nachher: +aN.h.toFixed(1), obenVorher: Math.round(aN0.y), oben: Math.round(aN.y) });
  // Umschalt: Seitenverhältnis an der Ecke
  await ziehe(page, id, 's', 0, 120);   // etwas Höhe
  const aU0 = await anzeige(page, id);
  const zu = await ziehe(page, id, 'se', 40, 10, { umschalt: true });
  const aU = await anzeige(page, id);
  const v0 = aU0.b / aU0.h, v1 = aU.b / aU.h;
  pruefe('2 Umschalt an der Ecke: Seitenverhältnis bleibt (±3 %)', Math.abs(v1 - v0) / v0 < 0.03, { vorher: +v0.toFixed(3), nachher: +v1.toFixed(3), schild: zu.schild });
  // Alt: doppelt
  const aA0 = await anzeige(page, id);
  const za = await ziehe(page, id, 'e', -20, 0, { alt: true });
  const aA = await anzeige(page, id);
  const sollA = Math.max(30, aA0.b - 2 * 20 / aA0.pp);
  pruefe('2 Alt am Seitengriff: Änderung doppelt so gross (±1 mm)', nah(aA.b, sollA, 1) || aA.b <= 30.5, { vorher: +aA0.b.toFixed(1), nachher: +aA.b.toFixed(1), erwartet: +sollA.toFixed(1) });
  // ⌘Z
  const mVorU = await modell(page, id), aVorU = await anzeige(page, id);
  await page.keyboard.press('Control+z'); await warte(page, 500);
  const mU = await modell(page, id), aU2 = await anzeige(page, id);
  pruefe('2 Rückgängig mit Tastatur (Strg/⌘+Z im Text): macht genau den letzten Zug rückgängig (Breite wieder grösser)', aU2.b > aVorU.b + 5 || (mVorU.masse && mVorU.masse.b <= 30.1), { vor: mVorU.masse, nach: mU.masse });
  // Alles rückgängig bis Original
  for (let i = 0; i < 30; i++) { const m = await modell(page, id); if (!m.masse) break; await page.evaluate(() => LW.rueckgaengig()); await warte(page, 150); }
  const mAlles = await modell(page, id), aAlles = await anzeige(page, id);
  pruefe('2 Rückgängig bis zum Anfang: masse und orig weg, Anzeige wieder natürlich (±0,6 mm)', !mAlles.masse && !mAlles.orig && nah(aAlles.b, a0.b, 0.6) && nah(aAlles.h, a0.h, 0.6), { modell: mAlles, anzeige: { b: +aAlles.b.toFixed(1), h: +aAlles.h.toFixed(1) }, original: { b: +a0.b.toFixed(1), h: +a0.h.toFixed(1) } });

  if (NEU_GEWAEHLT) console.log('       Hinweis: der Block musste ' + NEU_GEWAEHLT + ' x neu gewählt werden, weil nach einer Änderung keine Griffe mehr da waren');
  // 3 Rechter Bereich
  await waehle(page, art, id); await warteAufGriffe(page, id);
  const hatTeil = await page.evaluate(() => !!document.getElementById('lw-mass-teil'));
  pruefe('3 Panel: Kachel «Grösse» mit Feldern vorhanden', hatTeil && await page.evaluate(() => ['lw-mass-breite', 'lw-mass-hoehe', 'lw-mass-prozent', 'lw-mass-sperre', 'lw-mass-original'].every(i => document.getElementById(i))));
  if (hatTeil) {
    const aP = await anzeige(page, id);
    const wB = await feldWert(page, 'lw-mass-breite'), wH = await feldWert(page, 'lw-mass-hoehe');
    pruefe('3 Panel: Felder zeigen die aktuelle Grösse in cm (±0,1 cm)', nah(parseFloat(wB.replace(',', '.')), aP.b / 10, 0.1) && nah(parseFloat(wH.replace(',', '.')), aP.h / 10, 0.1), { feld: [wB, wH], anzeige: [+(aP.b / 10).toFixed(2), +(aP.h / 10).toFixed(2)] });
    pruefe('3 Panel: «Auf Originalgrösse zurücksetzen» ist ohne Änderung gesperrt', await page.evaluate(() => document.getElementById('lw-mass-original').disabled));
    await feldSetze(page, 'lw-mass-breite', '9,0');
    const mB = await modell(page, id), aB = await anzeige(page, id);
    pruefe('3 Panel: Breite 9,0 cm tippen -> masse.b 90 mm, Anzeige 90 mm (±0,4)', !!mB.masse && nah(mB.masse.b, 90, 0.2) && nah(aB.b, 90, 0.4), { masse: mB.masse, anzeige: +aB.b.toFixed(2) });
    await waehle(page, art, id); await warteAufGriffe(page, id);
    await feldSetze(page, 'lw-mass-hoehe', '7,5');
    const mHh = await modell(page, id), aHh = await anzeige(page, id);
    pruefe('3 Panel: Höhe 7,5 cm tippen -> masse.h 75 mm, Anzeige 75 mm (±0,5), Breite bleibt 90', !!mHh.masse && nah(mHh.masse.h, 75, 0.2) && nah(aHh.h, 75, 0.5) && nah(mHh.masse.b, 90, 0.2), { masse: mHh.masse, anzeige: { b: +aHh.b.toFixed(2), h: +aHh.h.toFixed(2) } });
    await waehle(page, art, id); await warteAufGriffe(page, id);
    const wP = await feldWert(page, 'lw-mass-prozent');
    pruefe('3 Panel: Prozent-Feld zeigt eine Zahl', /^\d+$/.test(wP), wP);
    await feldSetze(page, 'lw-mass-prozent', '100');
    const mP = await modell(page, id), aPr = await anzeige(page, id);
    pruefe('3 Panel: 100 % ergibt Original (masse und orig weg, Anzeige = Original ±0,6 mm)', !mP.masse && !mP.orig && nah(aPr.b, a0.b, 0.6) && nah(aPr.h, a0.h, 0.6), { modell: mP, anzeige: { b: +aPr.b.toFixed(1), h: +aPr.h.toFixed(1) }, original: { b: +a0.b.toFixed(1), h: +a0.h.toFixed(1) } });
    // Zurücksetzen-Knopf
    await waehle(page, art, id); await warteAufGriffe(page, id);
    await feldSetze(page, 'lw-mass-breite', '8,0');
    await waehle(page, art, id); await warteAufGriffe(page, id);
    const mVor = await modell(page, id);
    const knopfFrei = await page.evaluate(() => { const k = document.getElementById('lw-mass-original'); return k && !k.disabled; });
    if (knopfFrei) { await page.evaluate(() => document.getElementById('lw-mass-original').click()); await warte(page, 500); }
    const mZ = await modell(page, id), aZ = await anzeige(page, id);
    pruefe('3 Panel: «Auf Originalgrösse zurücksetzen» entfernt masse und orig', !!mVor.masse && knopfFrei && !mZ.masse && !mZ.orig && nah(aZ.b, a0.b, 0.6), { vorher: mVor, nachher: mZ, anzeige: +aZ.b.toFixed(1) });
    // Sperre
    await waehle(page, art, id); await warteAufGriffe(page, id);
    await page.evaluate(() => document.getElementById('lw-mass-sperre').click()); await warte(page, 500);
    const mS = await modell(page, id);
    pruefe('3 Panel: «Seitenverhältnis sperren» setzt block.sperreV', mS.sperreV === true, mS);
    await waehle(page, art, id); await warteAufGriffe(page, id);
    await page.evaluate((id) => LW.blockMasse.setze(id, 70, 50), id); await warte(page, 500);   // Platz zum Wachsen in beide Richtungen
    await waehle(page, art, id); await warteAufGriffe(page, id);
    const aS0 = await anzeige(page, id);
    await ziehe(page, id, 'se', 30, 10);   // gesperrt: Ecke fest
    const aS1 = await anzeige(page, id);
    pruefe('3 Sperre: Ecke ziehen ohne Umschalt hält das Seitenverhältnis (±3 %)', Math.abs(aS1.b / aS1.h - aS0.b / aS0.h) / (aS0.b / aS0.h) < 0.03, { vorher: +(aS0.b / aS0.h).toFixed(3), nachher: +(aS1.b / aS1.h).toFixed(3), b: +aS1.b.toFixed(1), h: +aS1.h.toFixed(1) });
    // Wachsen bis zur Spaltenbreite: die Breite wird gekappt, die Höhe muss mit
    await ziehe(page, id, 'se', 900, 30);
    const aS2 = await anzeige(page, id);
    pruefe('3 Sperre: auch an der Spaltenbreite (Breite gekappt) bleibt das Seitenverhältnis (±3 %)', aS2.b >= aS2.spalte - 0.5 && Math.abs(aS2.b / aS2.h - aS1.b / aS1.h) / (aS1.b / aS1.h) < 0.03, { vorher: +(aS1.b / aS1.h).toFixed(3), nachher: +(aS2.b / aS2.h).toFixed(3), b: +aS2.b.toFixed(1), h: +aS2.h.toFixed(1), spalte: +aS2.spalte.toFixed(1) });
    await waehle(page, art, id); await warteAufGriffe(page, id);
    await page.evaluate(() => document.getElementById('lw-mass-sperre').click()); await warte(page, 400);
    // Zurück auf Original (alles rückgängig bis ohne masse)
    await page.evaluate((id) => { const f = LW.block(id); if (f && f.block.masse) LW.blockMasse.setze(id, f.block.orig ? f.block.orig.b : 50, f.block.orig ? f.block.orig.h : 50); }, id);
    await warte(page, 400);
  }
  return { id, a0 };
}

/* Tabelle: Zeilen gleichmässig höher, Tippen in der Zelle */
async function pruefeTabelle(page, id) {
  console.log('Tabelle: Zeilen und Tippen');
  const zeilen = () => page.evaluate((id) => [...document.querySelectorAll('#lw-seiten [data-block="' + id + '"] tr')].map(t => t.getBoundingClientRect().height), id);
  const z0 = await zeilen();
  await waehle(page, 'tabelle', id); await warteAufGriffe(page, id);
  const a0 = await anzeige(page, id);
  await ziehe(page, id, 's', 0, 150);
  const z1 = await zeilen(), a1 = await anzeige(page, id);
  const plus = z1.map((h, i) => h - z0[i]);
  pruefe('Tabelle: Höhe grösser, alle Zeilen (' + z0.length + ') werden höher', a1.h > a0.h + 5 && plus.every(p => p > 1), { vorher: z0.map(x => +x.toFixed(1)), nachher: z1.map(x => +x.toFixed(1)) });
  pruefe('Tabelle: Zeilen werden gleichmässig höher (Unterschied ≤ 1,5 px)', Math.max.apply(null, plus) - Math.min.apply(null, plus) <= 1.5, plus.map(x => +x.toFixed(1)));
  // Tippen
  await waehle(page, 'tabelle', id); await warteAufGriffe(page, id);
  const sel = '#lw-seiten [data-block="' + id + '"] td';
  await page.locator(sel).first().click(); await page.keyboard.type('Probe 123'); await warte(page, 500);
  const t1 = await page.evaluate((id) => document.querySelector('#lw-seiten [data-block="' + id + '"] td').innerText.trim(), id);
  pruefe('Tippen in der Zelle mit sichtbaren Griffen: Text erscheint', /Probe 123/.test(t1), t1);
  const g = await griffe(page);
  pruefe('Tippen: Griffe bleiben (8)', g.n === 8, g.n);
  await page.keyboard.press('Tab'); await page.keyboard.type('Zweite'); await warte(page, 400);
  const t2 = await page.evaluate((id) => [...document.querySelectorAll('#lw-seiten [data-block="' + id + '"] td')].slice(0, 2).map(x => x.innerText.trim()), id);
  pruefe('Tippen: Tab springt in die nächste Zelle, Text dort', /Probe 123/.test(t2[0]) && /Zweite/.test(t2[1]), t2);
  await page.evaluate(() => LW.editor.syncAusDom && LW.editor.syncAusDom()); await warte(page, 200);
  const imModell = await page.evaluate((id) => JSON.stringify(LW.block(id).block).indexOf('Probe 123') >= 0, id);
  pruefe('Tippen: Text steht im Modell', imModell);
  // Tippen nach einem Zug
  const aT0 = await anzeige(page, id);
  await ziehe(page, id, 'e', -40, 0);
  await page.locator(sel).first().click(); await page.keyboard.press('End'); await page.keyboard.type('X'); await warte(page, 500);
  const t3 = await page.evaluate((id) => document.querySelector('#lw-seiten [data-block="' + id + '"] td').innerText.trim(), id);
  const aT1 = await anzeige(page, id);
  pruefe('Tippen nach dem Ziehen: Text wächst weiter, Grösse bleibt', /Probe 123X/.test(t3) && nah(aT1.b, aT0.b - 40 / aT0.pp, 1), { text: t3, b: +aT1.b.toFixed(1) });
}

/* ---------- Speichern und Laden ---------- */
async function pruefeSpeichern(page, id, art) {
  await page.evaluate((id) => { const f = LW.block(id); const e = document.querySelector('#lw-seiten [data-block="' + id + '"]'); return LW.blockMasse.setze(id, 85, 62); }, id);
  await warte(page, 600);
  const m1 = await modell(page, id);
  const docId = await page.evaluate(() => LW.zustand.doc.id);
  await page.evaluate(() => LW.editor.syncAusDom && LW.editor.syncAusDom());
  const r = await page.evaluate(async (id) => { const d = LW.zustand.doc; await LW.ablage.speichern(d); const g = await LW.ablage.laden(d.id); let b = null; g.seiten.forEach(s => s.rahmen.forEach(r => LW.rahmenBloecke(r, g).forEach(x => { if (x.id === id) b = x; }))); return b ? { masse: b.masse || null, orig: b.orig || null } : 'Block fehlt'; }, id);
  pruefe('4 Speichern/Laden (' + art + '): masse noch da (Wert 85 × 62)', !!r && r !== 'Block fehlt' && !!r.masse && nah(r.masse.b, 85, 0.2) && nah(r.masse.h, 62, 0.2) && !!m1.masse, r);
  pruefe('4 Speichern/Laden (' + art + '): orig noch da', !!r && !!r.orig, r && r.orig);
  // Neu öffnen: Anzeige hat die Grösse
  await page.evaluate((id) => LW.oeffne(id), docId); await page.waitForFunction(() => LW.zustand.ansicht === 'editor' && document.querySelector('#lw-seiten [data-block]'), null, { timeout: 20000 }); await warte(page, 1200);
  const a = await anzeige(page, id);
  pruefe('4 Nach erneutem Öffnen (' + art + '): Anzeige hat die Grösse 85 mm Breite (±0,5)', !!a && nah(a.b, 85, 0.5), a && +a.b.toFixed(2));
}

/* ---------- PDF ---------- */
const PY = [
  'import re, sys, zlib, json',
  'NUM = r"(-?\\d+(?:\\.\\d+)?(?:e-?\\d+)?)"',
  'def formen(p):',
  '    d = open(p, "rb").read(); out = []',
  '    for m in re.finditer(rb"stream\\r?\\n(.*?)\\r?\\nendstream", d, re.S):',
  '        try: t = zlib.decompress(m.group(1)).decode("latin-1")',
  '        except Exception: continue',
  '        for q in re.finditer(r"(?:^|\\n)q\\n(.*?)\\nQ(?=\\n|$)", t, re.S):',
  '            k = q.group(1)',
  '            cm = re.findall(r"1 0 0 1 " + NUM + " " + NUM + " cm", k)',
  '            pts = [(float(a), float(b)) for a, b in re.findall(NUM + " " + NUM + " [ml]\\n", k)]',
  '            for a, b, c, e in re.findall(NUM + " " + NUM + " " + NUM + " " + NUM + " re", k): pts += [(float(a), float(b)), (float(a) + float(c), float(b) + float(e))]',
  '            if not pts: continue',
  '            tx = sum(float(a) for a, b in cm); ty = sum(float(b) for a, b in cm)',
  '            xs = [x + tx for x, y in pts]; ys = [y + ty for x, y in pts]',
  '            out.append([min(xs), min(ys), max(xs), max(ys)])',
  '    return out',
  'res = {}',
  'for name, p in (("vorher", sys.argv[1]), ("nachher", sys.argv[2])):',
  '    f = [x for x in formen(p) if not (x[2] - x[0] > 560 and x[3] - x[1] > 800)]   # ohne Seitenhintergrund',
  '    res[name] = {"formen": len(f), "x0": round(min(x[0] for x in f), 2), "x1": round(max(x[2] for x in f), 2), "y0": round(min(x[1] for x in f), 2), "y1": round(max(x[3] for x in f), 2)} if f else {"formen": 0}',
  'print(json.dumps(res))'
].join('\n');
async function pdfBytes(page) {
  const b64 = await page.evaluate(async () => { const b = await LW.pdf.erzeuge(LW.zustand.doc); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); });
  return Buffer.from(b64, 'base64');
}
async function pruefePdf(page, id) {
  console.log('PDF (Tabelle)');
  await page.evaluate((id) => { const f = LW.block(id); if (f && f.block.masse) LW.blockMasse.setze(id, f.block.orig ? f.block.orig.b : 100, f.block.orig ? f.block.orig.h : 30); }, id);
  await warte(page, 500);
  const a0 = await anzeige(page, id);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-pdf-'));
  const p0 = path.join(dir, 'vorher.pdf'), p1 = path.join(dir, 'nachher.pdf');
  const b0 = await pdfBytes(page); fs.writeFileSync(p0, b0);
  pruefe('5 PDF: erzeuge liefert Bytes mit %PDF-Kopf (vorher)', b0.length > 1000 && b0.slice(0, 5).toString() === '%PDF-', b0.length);
  await page.evaluate((id) => LW.blockMasse.setze(id, 80, 90), id); await warte(page, 600);
  const m1 = await modell(page, id), a1 = await anzeige(page, id);
  const b1 = await pdfBytes(page); fs.writeFileSync(p1, b1);
  pruefe('5 PDF: erzeuge liefert Bytes (nachher, Tabelle 80 × 90 mm)', b1.length > 1000 && b1.slice(0, 5).toString() === '%PDF-' && !!m1.masse, { bytes: b1.length, masse: m1.masse, anzeige: { b: +a1.b.toFixed(1), h: +a1.h.toFixed(1) }, vorher: { b: +a0.b.toFixed(1), h: +a0.h.toFixed(1) } });
  const r = spawnSync('python3', ['-I', '-c', PY, p0, p1], { encoding: 'utf8' });
  let erg = null; try { erg = JSON.parse(r.stdout); } catch (e) { /* unten gemeldet */ }
  pruefe('5 PDF: Auswertung mit python3 -I und zlib lief', !!erg, r.stderr ? r.stderr.slice(0, 300) : undefined);
  if (erg) {
    const v = erg.vorher, n = erg.nachher, MM = 72 / 25.4;
    const mm = x => +(x / MM).toFixed(1);
    pruefe('5 PDF: Linien und Flächen der Tabelle in den Content-Streams gefunden', v.formen > 0 && n.formen > 0, { vorher: v, nachher: n });
    if (v.formen > 0 && n.formen > 0) {
      const bv = v.x1 - v.x0, bn = n.x1 - n.x0, hv = v.y1 - v.y0, hn = n.y1 - n.y0;
      console.log('       PDF vorher : ' + v.formen + ' Formen, ' + mm(bv) + ' × ' + mm(hv) + ' mm (Anzeige ' + a0.b.toFixed(1) + ' × ' + a0.h.toFixed(1) + ')');
      console.log('       PDF nachher: ' + n.formen + ' Formen, ' + mm(bn) + ' × ' + mm(hn) + ' mm (Anzeige ' + a1.b.toFixed(1) + ' × ' + a1.h.toFixed(1) + ')');
      pruefe('5 PDF: Tabelle im PDF schmaler gezeichnet (nachher < vorher) und ≈ Breite der Anzeige (±1,5 mm)', bn < bv - 5 && Math.abs(bn / MM - a1.b) < 1.5, { vorherMm: mm(bv), nachherMm: mm(bn), anzeigeMm: +a1.b.toFixed(1) });
      pruefe('5 PDF: Tabelle im PDF höher gezeichnet (nachher > vorher) und ≈ Höhe der Anzeige (±1,5 mm)', hn > hv + 5 && Math.abs(hn / MM - a1.h) < 1.5, { vorherMm: mm(hv), nachherMm: mm(hn), anzeigeMm: +a1.h.toFixed(1) });
      pruefe('5 PDF: linke Kante bleibt (Block links ausgerichtet, ±0,5 pt)', Math.abs(n.x0 - v.x0) < 0.5, { vorher: v.x0, nachher: n.x0 });
    }
  }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* egal */ }
}

(async () => {
  const { browser, page } = await starte();
  let tabelleId = null;
  try {
    if (TEILE.includes('tabelle') || TEILE.includes('pdf')) {
      await neuesDokument(page, 'Probe Block-Masse Tabelle');
      const r = await pruefeArt(page, 'tabelle');
      if (r) {
        tabelleId = r.id;
        await pruefeTabelle(page, r.id);
        await pruefeSpeichern(page, r.id, 'tabelle');
        if (TEILE.includes('pdf')) await pruefePdf(page, r.id);
      }
    }
    if (TEILE.includes('kasten')) {
      await neuesDokument(page, 'Probe Block-Masse Kasten');
      const r = await pruefeArt(page, 'kasten');
      if (r) await pruefeSpeichern(page, r.id, 'kasten');
    }
    if (TEILE.includes('lp')) {
      await lpDokument(page);
      const r = await pruefeArt(page, 'lp');
      if (r) await pruefeSpeichern(page, r.id, 'lp');
    }
  } catch (e) { schlecht++; console.log('  FEHL Abbruch im Test: ' + (e && e.message ? e.message.split('\n')[0] : e)); }
  pruefe('6 Konsole: 0 Fehler (pageerror und console.error) im ganzen Lauf', fehler.length === 0, fehler.slice(0, 5));
  await browser.close();
  console.log(ok + ' Prüfungen bestanden' + (schlecht ? ', ' + schlecht + ' FEHL' : ''));
  process.exit(schlecht ? 1 : 0);
})();
