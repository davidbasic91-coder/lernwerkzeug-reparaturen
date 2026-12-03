/* B4: Bereichssprung F6 / Umschalt+F6 und Tab-Falle bei Objekten. Playwright headless, echte Tasten.
   Aufruf: node werkzeuge/test-b4.js [URL] [--bilder vorher|nachher]
   URL Vorgabe http://127.0.0.1:8874/neu/index.html. Bilder nach aenderungen/analyse-b/bilder/B4-<art>.png und B4-<art>-2.png. */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const args = process.argv.slice(2);
const URL = args.find(a => /^http/.test(a)) || 'http://127.0.0.1:8874/neu/index.html';
const bi = args.indexOf('--bilder'), BILD = bi >= 0 ? args[bi + 1] : null;
const BILDORT = path.resolve(__dirname, '..', 'aenderungen', 'analyse-b', 'bilder');

let fehler = 0;
function pruefe(ok, text) { console.log((ok ? 'OK   ' : 'FEHLT') + ' ' + text); if (!ok) fehler++; }

(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });   // nacht-band: kein Schlüsselbund
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const konsole = [];
  page.on('pageerror', e => konsole.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') konsole.push('console: ' + m.text()); });
  await page.goto(URL);
  await page.waitForFunction(() => window.LW && LW.projektPruefen);
  await page.evaluate(() => LW.neu('Bereichssprung', 'dokument'));
  await page.waitForTimeout(800);

  const bereich = () => page.evaluate(() => {
    const a = document.activeElement;
    const ids = ['lw-kopf', 'lw-band', 'lw-seitenleiste', 'lw-seiten', 'lw-kommentare', 'lw-panel', 'lw-status'];
    for (const id of ids) { const f = document.getElementById(id); if (f && a && f.contains(a)) return id === 'lw-seiten' ? (a.isContentEditable ? 'blatt' : 'lw-seiten?') : id; }
    return a ? a.tagName + (a.id ? '#' + a.id : '') : 'nichts';
  });

  /* Schreibmarke in den Text setzen (echter Klick), dann ein Wort schreiben */
  const text = page.locator('#lw-seiten .lw-rahmen[contenteditable="true"]').first();
  await text.click();
  await page.keyboard.type('Hallo Welt');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  const markeVor = await page.evaluate(() => JSON.stringify(LW.editor.merkeAuswahl()));

  /* 1. Vom Seitenanfang (Fokus nirgends) bis zum Blatt */
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  const weg = [];
  for (let i = 0; i < 4; i++) { await page.keyboard.press('F6'); weg.push(await bereich()); }
  console.log('F6 x4 ab Start: ' + weg.join(' → '));
  pruefe(weg[3] === 'blatt', '4 Drücke F6 vom Start bis zum Blatt (vorher 72 Tab-Drücke)');
  const markeNach = await page.evaluate(() => JSON.stringify(LW.editor.merkeAuswahl()));
  pruefe(markeNach === markeVor, 'im Blatt steht die letzte Schreibmarke wieder (vorher ' + markeVor + ', nachher ' + markeNach + ')');

  if (BILD) {   // Bild 1: Bereich rechts
    await page.keyboard.press('F6'); await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(BILDORT, 'B4-' + BILD + '.png') });
  }

  /* 2. Ganzer Umlauf vorwärts ab Kopfleiste */
  await page.locator('#lw-kopf button:visible').first().focus();
  const vor = [await bereich()];
  for (let i = 0; i < 6; i++) { await page.keyboard.press('F6'); vor.push(await bereich()); }
  console.log('F6 vorwärts: ' + vor.join(' → '));
  pruefe(vor.join(',') === 'lw-kopf,lw-band,lw-seitenleiste,blatt,lw-panel,lw-status,lw-kopf', 'F6 erreicht Kopf, Band, Seitenleiste, Blatt, Bereich rechts, Statusleiste und wieder Kopf');

  /* 3. Rückwärts */
  const rueck = [await bereich()];
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Shift+F6'); rueck.push(await bereich()); }
  console.log('Umschalt+F6: ' + rueck.join(' → '));
  pruefe(rueck.join(',') === 'lw-kopf,lw-status,lw-panel,blatt,lw-seitenleiste,lw-band,lw-kopf', 'Umschalt+F6 läuft rückwärts');

  if (BILD) {   // Bild 2: Seitenleiste
    await page.locator('#lw-kopf button:visible').first().focus();
    await page.keyboard.press('F6'); await page.keyboard.press('F6'); await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(BILDORT, 'B4-' + BILD + '-2.png') });
  }

  /* 4. Zugeklappter Bereich rechts wird übersprungen (echter Klick auf «zuklappen») */
  const zu = page.locator('#lw-panel [data-aktion="zu"]').first();
  if (await zu.count() && await zu.isVisible()) {
    await zu.click(); await page.waitForTimeout(700);
    await page.mouse.move(700, 500); await page.waitForTimeout(700);
    await page.locator('#lw-kopf button:visible').first().focus();
    const ohne = [await bereich()];
    for (let i = 0; i < 5; i++) { await page.keyboard.press('F6'); ohne.push(await bereich()); }
    console.log('F6 bei zugeklapptem Bereich rechts: ' + ohne.join(' → '));
    pruefe(ohne.indexOf('lw-panel') < 0 && ohne.indexOf('lw-status') > 0, 'zugeklappter Bereich rechts wird übersprungen');
    const auf = page.locator('#lw-panel [data-aktion="fix"], #lw-zone-rechts button').first();
    await page.evaluate(() => { const k = document.querySelector('#lw-panel [data-aktion="fix"]'); if (k) k.click(); });
    await page.waitForTimeout(700);
  } else pruefe(false, 'Knopf zum Zuklappen des Bereichs rechts nicht gefunden');

  /* 5. F6 in einem Dialog tut nichts */
  await page.evaluate(() => LW.ui.dialog({ titel: 'Probe', inhalt: LW.ui.el('p', { text: 'Probe' }) }));
  await page.waitForTimeout(300);
  const imDialog = await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 60));
  await page.keyboard.press('F6');
  pruefe(await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 60)) === imDialog, 'F6 im Dialog lässt den Fokus stehen');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);

  /* 6. Tab-Falle: zwei Objekte auf der Seite */
  await page.evaluate(() => { LW.fuehreAus('textrahmen.neu'); LW.fuehreAus('textrahmen.neu'); });
  await page.waitForTimeout(300);
  const ids = await page.evaluate(() => LW.seite(LW.zustand.seitenId).rahmen.filter(r => LW.objekte.beweglich(r)).map(r => r.id));
  pruefe(ids.length === 2, 'zwei Objekte auf der Seite (' + ids.length + ')');
  await page.evaluate(id => LW.objekte.waehle([id]), ids[0]);
  await page.waitForTimeout(100);
  const tabs = [];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    tabs.push(await page.evaluate(() => { const a = document.activeElement; return a && a.classList.contains('lw-griff-kasten') ? 'objekt:' + LW.objekte.gewaehlt().join('+') : (a ? a.tagName + '.' + String(a.className).split(' ')[0] : '-'); }));
  }
  console.log('Tab-Tab-Tab ab erstem Objekt: ' + tabs.join(' → '));
  pruefe(tabs[0] === 'objekt:' + ids[1], 'erster Tab: zum zweiten Objekt');
  pruefe(!/^objekt:/.test(tabs[1]), 'zweiter Tab: verlässt die Objekte');
  /* rückwärts: Umschalt+Tab am ersten Objekt verlässt ebenfalls */
  await page.evaluate(id => LW.objekte.waehle([id]), ids[0]); await page.waitForTimeout(100);
  await page.keyboard.press('Shift+Tab');
  pruefe(await page.evaluate(() => !document.activeElement.classList.contains('lw-griff-kasten')), 'Umschalt+Tab am ersten Objekt verlässt die Objekte');
  /* beide gewählt: Tab verlässt sofort */
  await page.evaluate(ids => LW.objekte.waehle(ids), ids); await page.waitForTimeout(100);
  await page.keyboard.press('Tab');
  pruefe(await page.evaluate(() => !document.activeElement.classList.contains('lw-griff-kasten')), 'beide gewählt: Tab verlässt die Objekte');

  pruefe(konsole.length === 0, 'Konsole leer' + (konsole.length ? ': ' + konsole.join(' | ') : ''));
  await browser.close();
  console.log(fehler ? 'ROT: ' + fehler + ' Prüfpunkte offen' : 'GRÜN');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
