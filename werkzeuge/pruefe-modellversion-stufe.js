// X-06d: eingetragene Migrationsstufe 3 (Teststufe) auf Lernpfad und «Original 1:1»: Trockenlauf, Speichern mit Version der Stufe, Sicherung.
// Aufruf: Testserver auf 8791, dann node werkzeuge/pruefe-modellversion-stufe.js
const { chromium } = require('playwright'); const fs = require('fs');
const G = '/home/user/lernwerkzeug/werkzeuge/gold/';
(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const fehler = []; page.on('pageerror', e => fehler.push(e.message));
  const laden = async () => { await page.goto('http://127.0.0.1:8791/neu/index.html'); await page.waitForFunction(() => window.LW && LW.migrationPruefen && LW.htmlDossier); await page.addScriptTag({ path: G + 'hilfen-browser.js' }); await page.waitForTimeout(800); };
  await laden();
  const ids = await page.evaluate(async (lp) => {
    const out = {};
    out.lernpfad = (await GOLDH.oeffne(lp)).id;
    const h = await LW.htmlDossier.ausText('<!doctype html><html><head><title>Original</title></head><body><section class="page"><h1>Eins</h1><p>Text</p></section></body></html>', 'original.html');
    out.original = h && (h.docId || h.id || (h.doc && h.doc.id)) || null;
    return out;
  }, fs.readFileSync(G + 'dokumente/gold-lernpfad-probe.lernwerk.json', 'utf8'));
  console.log('angelegt:', JSON.stringify(ids));
  // Modell 3 mit eingetragener Teststufe
  await page.evaluate(() => { LW.MODELL_V = 3; LW.migriereSchritt(3, function (doc) { doc.testStufe3 = true; }); });
  console.log('Trockenlauf:', JSON.stringify(await page.evaluate(async () => { const r = await LW.migrationPruefen(); return r.zeilen.map(z => z.titel + ' ' + z.vVorher + '→' + z.vNachher + ' ' + (z.ok ? 'ok' : z.abweichung)); })));
  for (const [n, id] of Object.entries(ids)) {
    if (!id) { console.log(n, 'nicht angelegt'); continue; }
    console.log(n, await page.evaluate(async (id) => { await LW.oeffne(id); const d = LW.zustand.doc; const vOffen = d.v; d.titel += ' x'; LW.aendern('Tippen', () => {}, {}); await LW.jetztSpeichern(true);
      const roh = JSON.parse((await LW.ablage.rohLaden(id)).text); const f = await LW.ablage.fassungen(id);
      return 'offen v' + vOffen + ', Platte v' + roh.v + ', testStufe3=' + !!roh.testStufe3 + ', Sicherungen ' + f.filter(x => x.sicherung).length; }, id));
  }
  console.log('Fehler', fehler); await browser.close();
})();
