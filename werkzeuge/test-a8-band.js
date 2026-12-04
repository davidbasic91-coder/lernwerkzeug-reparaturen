/* A8: Band «Dieses Dokument wurde in einem anderen Fenster geändert.» (zwei Tabs, Browser-Ablage). Aufruf: node werkzeuge/test-a8-band.js PORT [vorher|nachher] */
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8878', MODUS = process.argv[3] || 'nachher';
const BILD = __dirname + '/../aenderungen/analyse-b/bilder/A8-';
let fehler = 0; const meld = [];
function ok(b, t) { console.log((b ? 'OK   ' : 'FEHL ') + t); if (!b) fehler++; }
(async () => {
  const br = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  async function seite() {
    const p = await ctx.newPage();
    p.on('pageerror', e => meld.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') meld.push('console ' + m.text()); });
    await p.goto('http://127.0.0.1:' + PORT + '/neu/index.html');
    await p.waitForFunction(() => window.LW && LW.projektPruefen, null, { timeout: 30000 }); return p;
  }
  const p1 = await seite();
  const id = await p1.evaluate(async () => { await LW.neu('A8 Band', 'dokument'); return LW.zustand.doc.id; });
  const tippe = async (p, t) => { await p.click('#lw-seiten [contenteditable="true"]'); await p.keyboard.press('Control+End'); await p.keyboard.type(t); };
  const speichere = p => p.evaluate(() => LW.jetztSpeichern(true));
  const fassungen = (p) => p.evaluate(i => LW.ablage.fassungen(i).then(f => f.length), id);
  await tippe(p1, 'Start'); await speichere(p1);
  async function tab2() {
    const p2 = await seite(); await p2.evaluate(i => LW.oeffne(i), id);
    await p2.waitForFunction(i => LW.zustand.doc && LW.zustand.doc.id === i, id); return p2;
  }
  const p2 = await tab2();
  await tippe(p1, ' Fremd1'); await speichere(p1);
  await p2.waitForTimeout(800);
  await p2.screenshot({ path: BILD + MODUS + '.png' });
  if (MODUS === 'nachher') {
    ok(await p2.locator('#lw-fremdband[role="alert"]').count() === 1, 'Band erscheint in Tab 2');
    ok((await p2.locator('#lw-fremdband').innerText()).includes('in einem anderen Fenster geändert'), 'Text stimmt');
    ok(await p1.locator('#lw-fremdband').count() === 0, 'kein Band im schreibenden Tab 1');
    await p2.focus('#lw-fremdband button'); await p2.keyboard.press('Enter');   // Tastatur: Neu laden
    await p2.waitForTimeout(800);
    ok(await p2.locator('#lw-fremdband').count() === 0, 'Band weg nach Neu laden');
    ok((await p2.locator('#lw-seiten').innerText()).includes('Fremd1'), 'Tab 2 zeigt Text aus Tab 1');
    // Durchgang 2: Meinen Stand behalten
    await tippe(p2, ' Mein2');
    await tippe(p1, ' Fremd2'); await speichere(p1);
    await p2.waitForTimeout(800);
    ok(await p2.locator('#lw-fremdband').count() === 1, 'Band erscheint ein zweites Mal');
    const vorher = await fassungen(p2);
    await p2.click('#lw-fremdband >> text=Meinen Stand behalten'); await p2.waitForTimeout(1500);
    ok(await p2.locator('#lw-fremdband').count() === 0, 'Band weg nach Behalten');
    const nach = await fassungen(p2);
    ok(nach === vorher + 1, 'eine Fassung mehr (' + vorher + ' -> ' + nach + ')');
    ok(/Mein2/.test(await p2.locator('#lw-seiten').innerText()), 'Tab 2 behält seinen Text');
  }
  ok(meld.length === 0, 'Konsole leer ' + JSON.stringify(meld));
  await br.close(); console.log(fehler ? fehler + ' Fehler' : 'alle bestanden'); process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
