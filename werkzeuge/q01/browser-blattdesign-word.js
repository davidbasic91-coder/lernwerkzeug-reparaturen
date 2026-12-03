/* browser-blattdesign-word.js: Browser-Test (Playwright) für den Word-Rückweg der Blatt-Designs (Opus B, Auftrag David 30.11.2026, 44-import-word.js blattRueckweg).
   Je Design: Musterblatt anlegen → Word-Export → Word-Import. Gleich bleiben müssen: Blockarten (Absätze, Infokasten, 9 Schreiblinien, Tabelle), Text der
   Infokasten-Einträge, Anzahl Textabsätze, Tabellenformat und Zellenformate (mittig). Spaltenbreiten kommen in mm zurück (gleiches Verhältnis, nicht verglichen).
   Aufruf (Testserver auf neu/, z. B. sh werkzeuge/testserver.sh 8902): node werkzeuge/q01/browser-blattdesign-word.js [port] [blatt-vektor,…]
   Nicht in alle-tests.sh (braucht Browser und Testserver). Am Programmcode ändert der Test nichts. Ausgabe: GLEICH/ANDERS je Design, Exit 1 bei Abweichung. */
'use strict';
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8902';
const IDS = (process.argv[3] || 'blatt-vektor,blatt-bauhaus,blatt-retro,blatt-80er,blatt-90er,blatt-3d,blatt-liquid,blatt-mandala,blatt-neodeco,blatt-sunburst').split(',');
(async () => {
  const b = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const p = await (await b.newContext({ viewport: { width: 1440, height: 1100 } })).newPage(); const f = [];
  p.on('pageerror', e => f.push(String(e))); p.on('console', m => { if (m.type() === 'error') f.push(m.text()); });
  await p.goto('http://127.0.0.1:' + PORT + '/neu/index.html');
  await p.waitForFunction(() => window.LW && LW.projektPruefen && LW.blattDesign && LW.wordImport, null, { timeout: 90000 });
  await p.evaluate(() => { try { localStorage.setItem('lw-datei-recht-gefragt', '1'); } catch (e) {} });
  let alleOk = true;
  for (const id of IDS) {
    await p.evaluate(() => LW.neu('Rückweg', 'dokument')); await p.waitForTimeout(700);
    await p.evaluate(async (id) => { var d = LW.zustand.doc, m = await LW.blattDesign.vorbereiten(d, id); LW.aendern('D', function () { LW.blattDesign.aufDoc(d, id, { raender: true, medien: m }); LW.blattDesign.musterblatt(d, id); }); }, id);
    await p.waitForTimeout(1200);
    const bild = () => p.evaluate(() => {
      var d = LW.zustand.doc, h = LW.story.hauptstory(d).bloecke, z = {};
      h.forEach(function (x) { var k = x.typ + (x.art ? ':' + x.art : ''); z[k] = (z[k] || 0) + 1; });
      var k = h.filter(x => x.typ === 'kasten')[0], t = h.filter(x => x.typ === 'tabelle')[0];
      return { arten: z, kasten: k ? k.eintraege.map(e => e.text).join('|') : null, tabFormat: t ? t.format || null : null,
        mitte: t ? t.zeilen.map(r => r.map(c => c.format ? 'm' : '.').join('')).join('/') : null, spalten: t ? t.spalten.join(',') : null,
        texte: h.filter(x => x.typ === 'absatz' && (x.html || '').replace(/<[^>]*>/g, '').trim()).length };
    });
    const vor = await bild();
    const docx = await p.evaluate(async () => { var bl = await LW.docxExport.erzeuge(LW.zustand.doc); var u = new Uint8Array(await bl.arrayBuffer()), s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); });
    await p.evaluate(async (data) => { var bin = atob(data), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); await LW.wordImport.ausBytes(u, 'rueckweg.docx', { oeffnen: true }); }, docx);
    await p.waitForTimeout(2500);
    const nach = await bild();
    const gleich = JSON.stringify(vor.arten) === JSON.stringify(nach.arten) && vor.kasten === nach.kasten && vor.tabFormat === nach.tabFormat && vor.mitte === nach.mitte && vor.texte === nach.texte;
    if (!gleich) alleOk = false;
    console.log(id, gleich ? 'GLEICH' : 'ANDERS', '\n  vor ', JSON.stringify(vor), '\n  nach', JSON.stringify(nach));
  }
  console.log(alleOk ? 'ALLE GLEICH' : 'ABWEICHUNGEN', '| fehler', f.length, f.slice(0, 5)); await b.close();
  process.exit(alleOk && !f.length ? 0 : 1);
})();
