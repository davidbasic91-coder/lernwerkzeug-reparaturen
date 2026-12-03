// K-01d/X-06b/X-06d: Modellversion beim Speichern, Sicherung, Trockenlauf. Modell 3 wird nur in der Testseite nachgestellt (LW.MODELL_V = 3).
// Aufruf: Testserver auf 8791 (Projektordner), dann node werkzeuge/pruefe-modellversion.js. Teil 2 legt eine Teststufe 3 an (doc.testStufe3).
const { chromium } = require('playwright'); const fs = require('fs');
const G = '/home/user/lernwerkzeug/werkzeuge/gold/', URL = 'http://127.0.0.1:8791/neu/index.html';
(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const fehler = []; page.on('pageerror', e => fehler.push(e.message));
  const laden = async (m3) => { await page.goto(URL); await page.waitForFunction(() => window.LW && LW.story && LW.migrationPruefen); await page.addScriptTag({ path: G + 'hilfen-browser.js' }); await page.waitForTimeout(800); if (m3) await page.evaluate(() => { LW.MODELL_V = 3; }); };
  const neuesKettenDoc = () => page.evaluate(async () => {
    const d = LW.neuesDokument('Kette', 'dokument'); d.seiten = [LW.neueSeite(d, 'leer'), LW.neueSeite(d, 'leer')];
    const ra = LW.neuerRahmen(20, 20, 80, 40, [LW.neuerBlock('standard', 'ALPHA')]), rb = LW.neuerRahmen(20, 20, 80, 40, [LW.neuerBlock('standard', 'CHARLIE')]);
    d.seiten[0].rahmen.push(ra); d.seiten[1].rahmen.push(rb); await LW.ablage.speichern(d); await LW.oeffne(d.id); return { id: d.id, a: ra.id, b: rb.id }; });
  const zustand = (id) => page.evaluate(async (id) => { const roh = JSON.parse((await LW.ablage.rohLaden(id)).text); const f = await LW.ablage.fassungen(id);
    return 'Platte v' + roh.v + ', stories ' + Object.keys(roh.stories || {}).length + ', Sicherungen ' + f.filter(x => x.sicherung).map(x => x.name + ' (v' + x.v + ')').join('; ') + ', offen ' + LW.zustand.doc.v; }, id);
  const verketten = (k) => page.evaluate(async (k) => { LW.aendern('Verketten', doc => { LW.story.verketten(doc, k.a, k.b); }, {}); await LW.jetztSpeichern(true); }, k);
  const trennen = (k) => page.evaluate(async (k) => { LW.aendern('Trennen', doc => { LW.story.entkettenNach(doc, k.a); }, {}); await LW.jetztSpeichern(true); }, k);

  await laden(false); let k = await neuesKettenDoc(); await verketten(k);
  console.log('1 Modell 2, verkettet:', await zustand(k.id));
  await laden(false); console.log('1b neu geladen:', await page.evaluate(async id => { const d = await LW.ablage.laden(id); return 'nurLesen=' + !!d.nurLesen + ' v' + d.v; }, k.id));

  await laden(true); k = await neuesKettenDoc();
  await page.evaluate(async () => { LW.aendern('Tippen', d => { d.titel += ' x'; }, {}); await LW.jetztSpeichern(true); });
  console.log('2a Modell 3, ohne Kette:', await zustand(k.id));
  await verketten(k); console.log('2b verkettet:', await zustand(k.id));
  await page.evaluate(async () => { LW.aendern('Tippen', d => { d.titel += ' y'; }, {}); await LW.jetztSpeichern(true); }); console.log('2c nochmals:', await zustand(k.id));
  await laden(true); console.log('2d neu geladen (Modell 3):', await page.evaluate(async id => { await LW.oeffne(id); const d = LW.zustand.doc; return 'nurLesen=' + !!d.nurLesen + ' v' + d.v + ' text=' + JSON.stringify(d.stories ? Object.values(d.stories)[0].bloecke.map(b => b.html) : null); }, k.id));
  console.log('2e Sicherung laden:', await page.evaluate(async id => { const f = (await LW.ablage.fassungen(id)).find(x => x.sicherung); const d = await LW.ablage.fassungLaden(id, f.fid); return 'v' + d.v + ' stories=' + !!d.stories + ' titel=' + d.titel; }, k.id));
  await trennen(k); console.log('2f getrennt:', await zustand(k.id));
  await laden(false); console.log('2g Modell 2 öffnet:', await page.evaluate(async id => { const d = await LW.ablage.laden(id); return 'nurLesen=' + !!d.nurLesen + ' v' + d.v; }, k.id));

  await laden(true);
  const gold = await page.evaluate(async t => { const d = await GOLDH.oeffne(t); return { id: d.id, v: d.v, migration: d.migration || null }; }, fs.readFileSync(G + 'dokumente/gold-alles.lernwerk.json', 'utf8'));
  await page.evaluate(async () => { LW.aendern('Tippen', d => { d.titel += ' z'; }, {}); await LW.jetztSpeichern(true); });
  console.log('3 altes Dokument unter Modell 3:', JSON.stringify(gold), '->', await zustand(gold.id));
  console.log('4 Trockenlauf Modell 3:', JSON.stringify(await page.evaluate(async () => { const r = await LW.migrationPruefen(); return { n: r.zeilen.length, ok: r.zeilen.filter(z => z.ok).length, geschrieben: r.geschrieben, schlecht: r.zeilen.filter(z => !z.ok).map(z => z.titel + ': ' + z.abweichung) }; })));
  console.log('Fehler', fehler); await browser.close();
})();
