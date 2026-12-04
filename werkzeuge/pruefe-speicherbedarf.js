// NX-04: LW.ablage.speicherbedarf() gegen eine unabhängige Zählung im localStorage prüfen (Testserver 8791). Dokumente: Bytes gegen Zeichen, kleine Abweichung durch Umlaute erwartet.
const { chromium } = require('playwright'); const fs = require('fs');
const G = '/home/user/lernwerkzeug/werkzeuge/gold/';
(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const fehler = []; page.on('pageerror', e => fehler.push(e.message));
  await page.goto('http://127.0.0.1:8791/neu/index.html'); await page.waitForFunction(() => window.LW && LW.ablage && LW.ablage.speicherbedarf); await page.addScriptTag({ path: G + 'hilfen-browser.js' }); await page.waitForTimeout(800);
  for (const n of ['gold-60-seiten', 'gold-alles', 'gold-praesentation']) await page.evaluate(async t => GOLDH.oeffne(t), fs.readFileSync(G + 'dokumente/' + n + '.lernwerk.json', 'utf8'));
  await page.evaluate(async () => { const d = LW.zustand.doc; await LW.ablage.fassungSpeichern(d.id, 'Probe', false);
    const k = LW.neuesDokument('Kette', 'dokument'); k.seiten = [LW.neueSeite(k, 'leer'), LW.neueSeite(k, 'leer')];
    const a = LW.neuerRahmen(20, 20, 80, 40, [LW.neuerBlock('standard', 'A')]), b = LW.neuerRahmen(20, 20, 80, 40, [LW.neuerBlock('standard', 'B')]);
    k.seiten[0].rahmen.push(a); k.seiten[1].rahmen.push(b); await LW.ablage.speichern(k); await LW.oeffne(k.id);
    LW.aendern('V', doc => { LW.story.verketten(doc, a.id, b.id); }, {}); await LW.jetztSpeichern(true); });
  const r = await page.evaluate(async () => {
    const b = await LW.ablage.speicherbedarf();
    // unabhängig: localStorage direkt
    const roh = { d: 0, f: 0, m: 0 }; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^lw1:/.test(k)) continue; const v = JSON.parse(localStorage.getItem(k)); const kk = k.slice(4);
      if (/^d-.*-t\d+$/.test(kk)) roh.d += JSON.stringify(v.text).length - 2; else if (/^f-.*-t\d+$/.test(kk)) roh.f += JSON.stringify(v.text).length - 2; else if (/^m-.*-t\d+$/.test(kk)) roh.m += v.text.length; }
    return { bedarf: { dokumente: b.dokumente, fassungen: b.fassungen, sicherungen: b.sicherungen, medienDb: b.medienDb, eintraege: b.eintraege, docs: b.je.length }, roh };
  });
  console.log(JSON.stringify(r, null, 1));
  await page.evaluate(() => LW.fuehreAus('ablage.migration-pruefen')); await page.waitForTimeout(3000);
  console.log('Bericht:', await page.evaluate(() => [...document.querySelectorAll('.lw-bericht-zeile')].slice(0, 3).map(x => x.textContent.trim()).join(' || ')));
  console.log('Fehler', fehler); await browser.close();
})();
