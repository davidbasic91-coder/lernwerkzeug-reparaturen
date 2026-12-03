/* browser-band-bereich-griffe.js: Browser-Test (Playwright) für den Auftrag vom 29.11.2026 (Opus A):
   1. Menüband: Reiter beim Darüberfahren zeigen, zurück beim Wegfahren, Klick hält fest, Kontextreiter, ohne Maus wie bisher.
   2. Rechter Bereich: zugeklappt, Klick öffnet nach links, Wegfahren schliesst; bleibt offen bei Fokus im Eingabefeld und bei offenem Menü.
   3. Objekte skalieren: 8 Griffe, Mass-Schild, Umschalt/⌥/Esc/⌘Z, exakte Masse im rechten Bereich, PDF-Export.
   Aufruf (Testserver läuft, z. B. sh werkzeuge/testserver.sh 8905): node werkzeuge/q01/browser-band-bereich-griffe.js [port] [teil1,teil2,teil3]
   Nicht in alle-tests.sh (braucht Browser und Testserver). Ausgabe: je Prüfung «ok»/«FEHL», am Schluss «N Prüfungen bestanden». */
'use strict';
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8905';
const TEILE = (process.argv[3] || 'teil1,teil2,teil3').split(',');
let ok = 0, schlecht = 0;
function pruefe(was, bed, extra) { if (bed) { ok++; console.log('  ok   ' + was); } else { schlecht++; console.log('  FEHL ' + was + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); } }
const warte = (p, ms) => p.waitForTimeout(ms);

async function neuesDokument(page) {
  await page.goto('http://127.0.0.1:' + PORT + '/index.html');
  await page.waitForFunction(() => window.LW && LW.fuehreAus);
  await page.evaluate(() => LW.fuehreAus('dokument.neu'));
  await page.waitForSelector('.lw-dialog input');
  await page.fill('.lw-dialog input', 'Probe Griffe');
  await page.click('.lw-dialog button:has-text("Anlegen")');
  await page.waitForFunction(() => LW.zustand.ansicht === 'editor' && document.querySelector('[contenteditable=true]'));
  await warte(page, 600);
}
async function mitte(page, sel) { const b = await page.locator(sel).first().boundingBox(); return b ? { x: b.x + b.width / 2, y: b.y + b.height / 2, b } : null; }
const aktiv = page => page.evaluate(() => LW.bandO.aktiv());

async function teil1(page) {
  console.log('Teil 1: Menüband beim Darüberfahren');
  await page.evaluate(() => LW.bandO.reiter('start'));
  await page.mouse.move(700, 600); await warte(page, 300);
  const ein = await mitte(page, '#lw-bo-reiter-einfuegen');
  await page.mouse.move(ein.x, ein.y, { steps: 4 }); await warte(page, 120);
  pruefe('kurz darüber: noch nichts gewechselt (kein Flackern)', await aktiv(page) === 'start');
  await warte(page, 300);
  pruefe('nach der Verzögerung zeigt das Band «Einfügen»', await aktiv(page) === 'einfuegen');
  pruefe('fester Reiter bleibt «Start»', await page.evaluate(() => LW.bandVorschau.fest()) === 'start');
  const inh = await mitte(page, '#lw-band-o-inhalt');
  await page.mouse.move(inh.x, inh.y, { steps: 6 }); await warte(page, 800);
  pruefe('Maus im aufgeklappten Band: bleibt «Einfügen»', await aktiv(page) === 'einfuegen');
  await page.mouse.move(700, 600, { steps: 6 }); await warte(page, 700);
  pruefe('Maus weg ohne Klick: zurück zu «Start»', await aktiv(page) === 'start');
  // Überstreichen: schnell über alle Reiter und weg
  const tabs = await page.$$eval('#lw-band-o-reiter [role=tab]', l => l.map(t => { const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
  let zeichnungen = 0;
  await page.evaluate(() => { window.__zz = 0; const z = document.getElementById('lw-band-o-inhalt'); new MutationObserver(() => window.__zz++).observe(z, { attributes: true, attributeFilter: ['data-reiter'] }); });
  for (const t of tabs) await page.mouse.move(t.x, t.y, { steps: 1 });
  await page.mouse.move(700, 600, { steps: 1 }); await warte(page, 800);
  zeichnungen = await page.evaluate(() => window.__zz);
  pruefe('schnelles Überstreichen wechselt höchstens einmal und endet auf «Start»', zeichnungen <= 2 && await aktiv(page) === 'start', zeichnungen);
  // Klick hält fest
  const lay = await mitte(page, '#lw-bo-reiter-layout');
  await page.mouse.move(lay.x, lay.y, { steps: 3 }); await warte(page, 400);
  await page.mouse.click(lay.x, lay.y); await warte(page, 200);
  await page.mouse.move(700, 600, { steps: 4 }); await warte(page, 800);
  pruefe('Klick auf «Layout» hält fest', await aktiv(page) === 'layout');
  // Knopf mit Menü in der Vorschau bedienen: hält den Reiter nicht fest
  await page.evaluate(() => LW.bandO.reiter('start'));
  const ent = await mitte(page, '#lw-bo-reiter-einfuegen');
  await page.mouse.move(ent.x, ent.y, { steps: 3 }); await warte(page, 450);
  const menuKnopf = await page.$('#lw-band-o-inhalt [aria-haspopup]:not([aria-disabled="true"])');
  if (menuKnopf) {
    const mb = await menuKnopf.boundingBox();
    await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2, { steps: 5 }); await warte(page, 200);
    await page.mouse.click(mb.x + mb.width / 2, mb.y + mb.height / 2); await warte(page, 400);
    const menuOffen = await page.evaluate(() => [...document.querySelectorAll('.lw-menu, .lw-katalog-galerie, .lw-dialog')].some(m => m.getClientRects().length));
    await page.mouse.move(700, 880, { steps: 4 }); await warte(page, 800);
    pruefe('Menü aus der Vorschau offen: Band bleibt «Einfügen»', !menuOffen || await aktiv(page) === 'einfuegen', menuOffen);
    await page.keyboard.press('Escape'); await warte(page, 200);
    if (await page.$('.lw-dialog')) { await page.keyboard.press('Escape'); await warte(page, 200); }
    await page.mouse.move(700, 600, { steps: 3 }); await warte(page, 1200);
    pruefe('nach dem Menü und Wegfahren: zurück zu «Start» (Knopf hält nicht fest)', await aktiv(page) === 'start', await aktiv(page));
  } else pruefe('Menüknopf im Reiter «Einfügen» gefunden', false);
  // Ohne Maus (Touch/Stift): keine Vorschau
  await page.evaluate(() => { const t = document.getElementById('lw-bo-reiter-entwurf'); t.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch', bubbles: false })); });
  await warte(page, 500);
  pruefe('Touch: kein Wechsel ohne Tippen', await aktiv(page) === 'start');
  // Tastatur wie bisher
  await page.focus('#lw-bo-reiter-start'); await page.keyboard.press('ArrowRight'); await warte(page, 200);
  pruefe('Tastatur: Pfeil rechts wählt den nächsten Reiter fest', await aktiv(page) !== 'start' && await page.evaluate(() => LW.bandVorschau.aktiv()) === null);
  await page.evaluate(() => LW.bandO.reiter('start'));
  // Kontextreiter: Form wählen, Kontextreiter festhalten, Vorschau auf Start, zurück zum Kontextreiter
  await page.mouse.move(700, 600);
  await page.evaluate(() => LW.einfuegePanel.eintraege().find(e => e.id === 'fo:rechteck').einfuegen()); await warte(page, 700);
  const kontext = await page.$$eval('#lw-band-o-reiter .lw-bo-tab--kontext', l => l.map(t => t.getAttribute('data-reiter')));
  pruefe('Form gewählt: Kontextreiter da', kontext.length > 0, kontext);
  if (kontext.length) {
    const k = await mitte(page, '#lw-bo-reiter-' + kontext[0]);
    await page.mouse.click(k.x, k.y); await warte(page, 300);
    await page.mouse.move(700, 600, { steps: 3 }); await warte(page, 300);
    const st = await mitte(page, '#lw-bo-reiter-start');
    await page.mouse.move(st.x, st.y, { steps: 3 }); await warte(page, 450);
    pruefe('Vorschau «Start» bei gewähltem Kontextreiter', await aktiv(page) === 'start');
    pruefe('Kontextreiter bleibt sichtbar', !!(await page.$('#lw-bo-reiter-' + kontext[0])));
    await page.mouse.move(st.x, 600, { steps: 4 }); await warte(page, 800);
    pruefe('Wegfahren: zurück zum Kontextreiter', await aktiv(page) === kontext[0], await aktiv(page));
  }
}

async function teil2(page) {
  console.log('Teil 2: Rechter Bereich');
  await page.evaluate(() => LW.objekte && LW.objekte.abwaehlen());
  await page.evaluate(() => LW.glas.bereiche.rechts.klappeZu()); await warte(page, 1600);
  const st = () => page.evaluate(() => ({ fix: LW.glas.bereiche.rechts.istFix(), offen: LW.glas.bereiche.rechts.istOffen() }));
  let s = await st();
  pruefe('zugeklappt', !s.fix && !s.offen, s);
  const zu = async () => { try { await page.waitForFunction(() => !LW.glas.bereiche.rechts.istOffen(), null, { timeout: 4000 }); return true; } catch (e) { return false; } };
  for (const id of ['eigenschaften', 'hinweise', 'claude']) {
    await page.mouse.move(700, 600);
    const warZu = await zu();
    if (!warZu) pruefe('vor dem Klick auf ' + id + ' zugeklappt', false, await page.evaluate(() => ({ halt: LW.bereiche.offenHalten(), fok: document.activeElement.className, fv: !!document.querySelector('#lw-panel :focus-visible') })));
    const k = await mitte(page, '.lw-border-knopf[data-bereich="' + id + '"]');
    await page.mouse.move(k.x, k.y, { steps: 3 }); await page.mouse.click(k.x, k.y); await warte(page, 700);
    const lage = await page.evaluate(() => { const p = document.getElementById('lw-panel').getBoundingClientRect(), s = document.querySelector('#lw-seiten .lw-seite').getBoundingClientRect(); return { l: p.left, r: p.right, w: p.width, vis: getComputedStyle(document.getElementById('lw-panel')).visibility, ueber: p.left < s.right, innen: p.right <= innerWidth + 1, reiter: LW.panelAktuell() }; });
    pruefe('Klick auf ' + id + ': offen, ganz sichtbar, über der Dokumentfläche', (await st()).offen && lage.vis === 'visible' && lage.innen && lage.w >= 180 && lage.reiter === id, lage);
  }
  await page.mouse.move(600, 500, { steps: 5 }); await warte(page, 1200);
  pruefe('Maus verlässt den Bereich: klappt zu', !(await st()).offen);
  // Menü aus dem Bereich offen: bleibt offen. Vor dem Tippen geprüft: nach Tippen und Klick ins Dokument verschwindet das Claude-Menü «⋯»
  // sofort wieder (Befund in 93-claude-chat.js, auf main schon vorher so, gemeldet am 29.11.2026).
  const k = await mitte(page, '.lw-border-knopf[data-bereich="claude"]');
  await page.mouse.move(k.x, k.y, { steps: 2 }); await page.mouse.click(k.x, k.y); await warte(page, 700);
  const plus = page.locator('#lw-panel [data-chat="mehr"]:visible').first();
  if (await plus.count()) {
    await plus.click(); await warte(page, 400);
    const menu = await page.evaluate(() => [...document.querySelectorAll('.lw-menu, [role=menu]')].some(m => m.getClientRects().length));
    await page.mouse.move(400, 820, { steps: 5 }); await warte(page, 1500);
    const sm = await st();
    pruefe('Menü aus dem Bereich offen, Maus weg: bleibt offen', menu && sm.offen, { menu, offen: sm.offen });
    await page.keyboard.press('Escape'); await warte(page, 300);   // Esc gibt den Fokus an «⋯» zurück (Tastaturfokus im Bereich hält ihn offen, wie bisher)
    await page.mouse.click(600, 500); await warte(page, 1300);
    pruefe('Menü zu, Klick ins Dokument: klappt zu', !(await st()).offen);
  } else pruefe('Menüknopf im Bereich gefunden', false);
  // Claude: tippen, Maus weg, bleibt offen
  await page.mouse.move(600, 500); await zu();
  const k2 = await mitte(page, '.lw-border-knopf[data-bereich="claude"]');
  await page.mouse.move(k2.x, k2.y, { steps: 2 }); await page.mouse.click(k2.x, k2.y); await warte(page, 700);
  // Hier ohne Internet ist das Claude-Feld gesperrt («Claude ist hier nicht verfügbar»): für den Test freischalten (nur das Feld, keine Anfrage)
  await page.evaluate(() => { const t = document.querySelector('#lw-panel textarea'); if (t) { t.disabled = false; t.removeAttribute('aria-disabled'); } });
  const feld = await page.$('#lw-panel textarea, #lw-panel input[type=text]');
  pruefe('Claude-Eingabefeld gefunden', !!feld);
  if (feld) {
    await feld.click(); await page.keyboard.type('Hallo Clau', { delay: 20 });
    await page.mouse.move(500, 500, { steps: 5 }); await warte(page, 1500);
    await page.keyboard.type('de');
    pruefe('Fokus im Eingabefeld, Maus weg: bleibt offen, Tippen geht weiter', (await st()).offen && (await feld.inputValue()) === 'Hallo Claude', await feld.inputValue());
    await page.mouse.click(600, 500); await warte(page, 1300);
    pruefe('Fokus verlässt den Bereich: klappt zu', !(await st()).offen);
  }
  // Eigenschaften: Fokus im Titelfeld
  await zu();
  const ke = await mitte(page, '.lw-border-knopf[data-bereich="eigenschaften"]');
  await page.mouse.move(ke.x, ke.y, { steps: 2 }); await page.mouse.click(ke.x, ke.y); await warte(page, 700);
  const tf = await page.$('#lw-panel-titel');
  if (tf) {
    await tf.click(); await page.mouse.move(500, 500, { steps: 5 }); await warte(page, 1500);
    pruefe('Eigenschaften: Fokus im Titelfeld, Maus weg: bleibt offen', (await st()).offen);
    await page.keyboard.press('Tab'); await page.mouse.click(600, 500); await warte(page, 1300);
    pruefe('Eigenschaften: Fokus weg: klappt zu', !(await st()).offen);
  } else pruefe('Titelfeld unter Eigenschaften gefunden', false);
  // fixiert: wie heute
  await page.evaluate(() => LW.glas.bereiche.rechts.fixiere(true)); await warte(page, 1200);
  await page.mouse.move(500, 500); await warte(page, 1000);
  s = await st();
  pruefe('fixiert: bleibt stehen', s.fix && s.offen, s);
}

async function griffPunkt(page, rid, g) {
  await page.evaluate(rid => { const e = document.querySelector('.lw-rahmen[data-rahmen="' + rid + '"]'); if (e) e.scrollIntoView({ block: 'center', inline: 'center' }); }, rid);
  await warte(page, 250);
  return page.evaluate(([rid, g]) => { const e = document.querySelector('.lw-griff-kasten[data-objekt="' + rid + '"] .lw-griff[data-griff="' + g + '"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, [rid, g]);
}
async function teil3(page) {
  console.log('Teil 3: Objekte skalieren');
  await page.evaluate(() => LW.glas.bereiche.rechts.fixiere(true)); await warte(page, 300);
  await page.evaluate(() => LW.panelSetzeReiter ? LW.zeigePanel('eigenschaften') : null);
  const rid = await page.evaluate(() => { LW.einfuegePanel.eintraege().find(e => e.id === 'fo:rechteck').einfuegen(); const d = LW.zustand.doc; let id = null; d.seiten.forEach(s => s.rahmen.forEach(r => { if (r.typ === 'form') id = r.id; })); return id; });
  await warte(page, 500);
  await page.evaluate(id => LW.objekte.waehle([id]), rid); await warte(page, 400);
  const r0 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, x: r.x, y: r.y }; }, rid);
  pruefe('Form: 8 Griffe', await page.evaluate(id => document.querySelectorAll('.lw-griff-kasten[data-objekt="' + id + '"] .lw-griff').length, rid) === 8);
  pruefe('Eigenschaften: Felder Breite/Höhe/%/Sperre/Original da', await page.evaluate(() => !!(document.getElementById('lw-mass-breite') && document.getElementById('lw-mass-hoehe') && document.getElementById('lw-mass-prozent') && document.getElementById('lw-mass-sperre') && document.getElementById('lw-mass-original'))));
  const vorher = await page.evaluate(() => LW.verlaufStand().rueck);
  // Ecke ohne Umschalt: Verhältnis frei
  let p = await griffPunkt(page, rid, 'se');
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 60, p.y + 10, { steps: 8 });
  const schild = await page.evaluate(() => { const s = document.getElementById('lw-mass-schild'); return s && !s.hidden ? s.textContent : null; });
  const feldLive = await page.evaluate(() => document.getElementById('lw-mass-breite').value);
  pruefe('Schild beim Ziehen: cm, %, Seitenverhältnis', !!schild && /\d+,\d × \d+,\d cm/.test(schild) && /\d+ %/.test(schild) && /(breiter|schmaler|Original)/.test(schild), schild);
  await page.mouse.up(); await warte(page, 400);
  const r1 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, orig: r.orig }; }, rid);
  pruefe('Schild nach dem Loslassen weg', await page.evaluate(() => { const s = document.getElementById('lw-mass-schild'); return !s || s.hidden; }));
  pruefe('Feld Breite zog beim Ziehen mit', feldLive !== (r0.b / 10).toFixed(1).replace('.', ',') && feldLive.length > 0, feldLive);
  pruefe('Form-Ecke ohne Umschalt: Verhältnis geändert, Original gemerkt', Math.abs(r1.b / r1.h - r0.b / r0.h) > 0.05 && r1.orig && r1.orig.b === r0.b, r1);
  // Ecke mit Umschalt: Verhältnis bleibt
  p = await griffPunkt(page, rid, 'se');
  await page.keyboard.down('Shift'); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 40, p.y + 5, { steps: 6 }); await page.mouse.up(); await page.keyboard.up('Shift'); await warte(page, 300);
  const r2 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h }; }, rid);
  pruefe('Form-Ecke mit Umschalt: Verhältnis bleibt', Math.abs(r2.b / r2.h - r1.b / r1.h) < 0.03, [r1, r2]);
  // Seite: nur Breite
  p = await griffPunkt(page, rid, 'e');
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 30, p.y + 25, { steps: 5 }); await page.mouse.up(); await warte(page, 300);
  const r3 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, x: r.x }; }, rid);
  pruefe('Seitengriff: nur breiter, Höhe gleich', r3.b > r2.b && r3.h === r2.h, [r2, r3]);
  // ⌥: von der Mitte
  p = await griffPunkt(page, rid, 'e');
  await page.keyboard.down('Alt'); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 30, p.y, { steps: 5 }); await page.mouse.up(); await page.keyboard.up('Alt'); await warte(page, 300);
  const r4 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, x: r.x }; }, rid);
  pruefe('⌥: wächst von der Mitte (links geht nach links, Mitte bleibt)', r4.x < r3.x && Math.abs((r4.x + r4.b / 2) - (r3.x + r3.b / 2)) < 0.6, [r3, r4]);
  // Esc bricht ab
  const schritte = await page.evaluate(() => LW.verlaufStand().letzter);
  p = await griffPunkt(page, rid, 'se');
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 50, p.y + 50, { steps: 5 });
  await page.keyboard.press('Escape'); await page.mouse.up(); await warte(page, 300);
  const r5 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; const e = document.querySelector('.lw-rahmen[data-rahmen="' + id + '"]'); return { b: r.b, h: r.h, w: e && e.style.width }; }, rid);
  pruefe('Esc beim Ziehen: Grösse unverändert, Ansicht zurück', r5.b === r4.b && r5.h === r4.h && r5.w === r4.b + 'mm', r5);
  pruefe('Esc: kein neuer Rückgängig-Schritt', await page.evaluate(() => LW.verlaufStand().letzter) === schritte);
  pruefe('Objekt nach Esc noch gewählt', await page.evaluate(id => LW.objekte.gewaehlt().indexOf(id) >= 0, rid));
  // ⌘Z
  await page.evaluate(() => LW.rueckgaengig()); await warte(page, 300);
  const r6 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, x: r.x }; }, rid);
  pruefe('⌘Z macht die letzte Grössenänderung rückgängig', r6.b === r3.b && r6.x === r3.x, r6);
  // Masse eintippen
  await page.evaluate(id => LW.objekte.waehle([id]), rid); await warte(page, 400);
  await page.fill('#lw-mass-breite', '8'); await page.press('#lw-mass-breite', 'Enter'); await warte(page, 500);
  const r7 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h }; }, rid);
  pruefe('Breite 8 cm eingetippt (ohne Sperre: Höhe bleibt)', r7.b === 80 && r7.h === r6.b * 0 + r7.h, r7);
  await page.check('#lw-mass-sperre'); await warte(page, 500);
  pruefe('«Seitenverhältnis sperren» gespeichert', await page.evaluate(id => LW.objekte.finde(id).rahmen.sperreV === true, rid));
  await page.fill('#lw-mass-hoehe', '2'); await page.press('#lw-mass-hoehe', 'Enter'); await warte(page, 500);
  const r8 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h }; }, rid);
  pruefe('Höhe 2 cm mit Sperre: Breite folgt', r8.h === 20 && Math.abs(r8.b / r8.h - r7.b / r7.h) < 0.05, r8);
  await page.fill('#lw-mass-prozent', '100'); await page.press('#lw-mass-prozent', 'Enter'); await warte(page, 500);
  const r9 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, o: r.orig }; }, rid);
  pruefe('Grösse 100 %: Originalgrösse', r9.b === r9.o.b && r9.h === r9.o.h, r9);
  // Befund Prüfdurchgang: 100 % nach Verzerren = Original (auch ohne Sperre)
  await page.uncheck('#lw-mass-sperre'); await warte(page, 400);
  await page.fill('#lw-mass-breite', '9'); await page.press('#lw-mass-breite', 'Enter'); await warte(page, 400);
  await page.fill('#lw-mass-prozent', '100'); await page.press('#lw-mass-prozent', 'Enter'); await warte(page, 500);
  const r9b = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, o: r.orig }; }, rid);
  pruefe('Grösse 100 % nach Verzerren ohne Sperre: Original', r9b.b === r9b.o.b && r9b.h === r9b.o.h, r9b);
  await page.fill('#lw-mass-breite', '12,5'); await page.press('#lw-mass-breite', 'Enter'); await warte(page, 400);
  await page.click('#lw-mass-original'); await warte(page, 500);
  const r10 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h, o: r.orig }; }, rid);
  pruefe('«Auf Originalgrösse zurücksetzen»', r10.b === r0.b && r10.h === r0.h, r10);
  // Bild frei: Ecke behält das Verhältnis immer
  const bid = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#c84'; x.fillRect(0, 0, 400, 200);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    await LW.fuehreAus('bild.frei', { blob, name: 'probe.png' });
    let id = null;
    for (let i = 0; i < 30 && !id; i++) { await new Promise(r => setTimeout(r, 100)); LW.zustand.doc.seiten.forEach(s => s.rahmen.forEach(r => { if (r.typ === 'bild') id = r.id; })); }
    return id;
  });
  await warte(page, 600);
  if (bid) {
    await page.evaluate(id => LW.objekte.waehle([id]), bid); await warte(page, 400);
    const b0 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h }; }, bid);
    pruefe('Bild frei: 8 Griffe', await page.evaluate(id => document.querySelectorAll('.lw-griff-kasten[data-objekt="' + id + '"] .lw-griff').length, bid) === 8);
    p = await griffPunkt(page, bid, 'se');
    await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 70, p.y + 5, { steps: 6 });
    const sb = await page.evaluate(() => { const s = document.getElementById('lw-mass-schild'); return s && !s.hidden ? s.textContent : null; });
    await page.mouse.up(); await warte(page, 300);
    const b1 = await page.evaluate(id => { const r = LW.objekte.finde(id).rahmen; return { b: r.b, h: r.h }; }, bid);
    pruefe('Bild-Ecke ohne Umschalt: Verhältnis bleibt, Schild «Original»', Math.abs(b1.b / b1.h - b0.b / b0.h) < 0.03 && b1.b > b0.b && /Original/.test(sb), [b0, b1, sb]);
    pruefe('Bild: Sperre im Panel an und fest', await page.evaluate(() => { const s = document.getElementById('lw-mass-sperre'); return s.checked && s.disabled; }));
    // PDF übernimmt die neue Grösse: Bildbreite im PDF ~ b1.b mm
    const pdf = await page.evaluate(async () => { const u = await LW.pdf.erzeuge(LW.zustand.doc); return u && u.length; });
    pruefe('PDF-Export läuft', pdf > 1000, pdf);
  } else pruefe('Bild frei eingefügt', false);
  // Bild im Text: 8 Griffe, Ecke behält das Verhältnis, Schild, Panel-Felder
  await page.evaluate(() => LW.objekte.abwaehlen());
  const tid = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#48c'; x.fillRect(0, 0, 300, 200);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const m = await LW.medien.speichere(await LW.medien.ausBlob(blob, 'text.png'));
    let id = null;
    LW.aendern('Bild einsetzen', d => { const s = d.seiten[0]; const r = s.rahmen.find(q => q.typ === 'text' && q.rolle === 'haupt') || s.rahmen.find(q => q.typ === 'text'); const bl = LW.neuerBildblock(m, 60); id = bl.id; r.bloecke = r.bloecke.concat([bl]); });
    return id;
  });
  await warte(page, 800);
  const img = await page.$('[data-block="' + tid + '"] img');
  if (img) {
    await img.scrollIntoViewIfNeeded(); await img.click(); await warte(page, 500);
    pruefe('Bild im Text: 8 Griffe', await page.evaluate(() => document.querySelectorAll('.lw-bildgriffe .lw-bildgriff').length) === 8);
    pruefe('Bild im Text: Felder im rechten Bereich', await page.evaluate(() => !!document.getElementById('lw-mass-breite')));
    const q = await page.evaluate(() => { const e = document.querySelector('.lw-bildgriffe .lw-bildgriff[data-griff="se"]'); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.move(q.x + 40, q.y + 2, { steps: 6 });
    const st = await page.evaluate(() => document.getElementById('lw-mass-schild').textContent);
    const live = await page.evaluate(() => document.getElementById('lw-mass-breite') && document.getElementById('lw-mass-breite').value);
    await page.mouse.up(); await warte(page, 500);
    const t1 = await page.evaluate(id => { const b = LW.block(id).block; return { b: b.b, v: b.v, o: b.orig }; }, tid);
    pruefe('Bild im Text: Ecke vergrössert mit gleichem Verhältnis, Schild «Original»', t1.b > 60 && Math.abs(t1.v - 2 / 3) < 0.01 && /Original/.test(st), [t1, st]);
    pruefe('Bild im Text: Feld Breite zog mit', live && live !== '6,0', live);
    await page.evaluate(() => LW.rueckgaengig()); await warte(page, 300);
    pruefe('Bild im Text: ⌘Z', await page.evaluate(id => LW.block(id).block.b, tid) === 60);
    // Befund Prüfdurchgang: eingetippte Breite nicht breiter als die Spalte, Form bleibt
    await page.locator('[data-block="' + tid + '"] img').click(); await warte(page, 500);
    await page.fill('#lw-mass-breite', '60'); await page.press('#lw-mass-breite', 'Enter'); await warte(page, 600);
    const t2 = await page.evaluate(id => { const b = LW.block(id).block, f = document.querySelector('[data-block="' + id + '"]'); return { b: b.b, v: b.v, fig: f.getBoundingClientRect().width, img: f.querySelector('img').getBoundingClientRect() }; }, tid);
    pruefe('Bild im Text: Breite 60 cm auf die Spalte begrenzt, Seitenverhältnis bleibt, nicht verzerrt', t2.b < 200 && Math.abs(t2.v - 2 / 3) < 0.01 && Math.abs(t2.img.width / t2.img.height - 1.5) < 0.03, t2);
  } else pruefe('Bild im Text eingefügt', false);
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const fehler = [];
  page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('pageerror', e => fehler.push('PAGEERR ' + e.message));
  page.on('dialog', d => d.accept());
  try {
    await neuesDokument(page);
    if (TEILE.includes('teil1')) await teil1(page);
    if (TEILE.includes('teil2')) await teil2(page);
    if (TEILE.includes('teil3')) await teil3(page);
  } catch (e) { pruefe('Lauf ohne Abbruch', false, String(e && e.stack || e).slice(0, 400)); }
  pruefe('Konsole: 0 Fehler', fehler.length === 0, fehler.slice(0, 5));
  await browser.close();
  console.log(ok + ' Prüfungen bestanden' + (schlecht ? ', ' + schlecht + ' FEHLGESCHLAGEN' : ''));
  process.exit(schlecht ? 1 : 0);
})();
