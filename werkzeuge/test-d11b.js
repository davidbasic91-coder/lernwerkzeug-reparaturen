/* D11b: Diagramme scharf auf Retina. Aufruf: LW_URL=... node werkzeuge/test-d11b.js [vorher|nachher]
   Prüft bei deviceScaleFactor 2: Vorschau-Leinwand und Bild im Dokument haben mindestens 2x so viele Pixel wie die Anzeigegrösse;
   Grösse in mm ändert sich nicht (LW_MM = Sollwert, sonst nur Ausgabe). */
var pw = require('playwright'), nr = process.argv[2] || 'nachher';
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }), p = await ctx.newPage(), fehler = [], rot = 0;
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto(process.env.LW_URL || 'http://127.0.0.1:8877/neu/index.html');
  await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(function () { return LW.neu('D11b', 'dokument'); });
  await p.waitForTimeout(500);
  await p.evaluate(function () { LW.fuehreAus('diagramm.einfuegen', { art: 'saeulen', titel: 'Test', kategorien: ['Mo', 'Di', 'Mi'], reihen: [{ name: 'A', werte: [3, 5, 2] }] }); });
  await p.waitForSelector('canvas.lw-dg-vorschau:not([hidden])'); await p.waitForTimeout(1200);
  var vor = await p.evaluate(function () { var c = document.querySelector('canvas.lw-dg-vorschau'), r = c.getBoundingClientRect(); return { px: c.width, css: r.width, dpr: devicePixelRatio }; });
  console.log('Vorschau', JSON.stringify(vor));
  if (vor.px < vor.css * vor.dpr - 1) { console.log('ROT: Vorschau hat ' + vor.px + ' px für ' + Math.round(vor.css * vor.dpr) + ' Geräte-Pixel'); rot = 1; }
  await (await p.$('canvas.lw-dg-vorschau')).screenshot({ path: 'aenderungen/analyse-b/bilder/D11b-' + nr + '.png' });
  await p.click('#lw-dialoge button:has-text("Einfügen")'); await p.waitForTimeout(1500);
  var bild = await p.evaluate(function () {
    var b = LW.diagramme.alle()[0]; if (!b) return null;
    var img = [].slice.call(document.querySelectorAll('img[src^="data:image/png"]')).filter(function (i) { return i.getBoundingClientRect().width > 100; })[0], r = img && img.getBoundingClientRect();
    return { mm: b.block.b, v: b.block.v, nat: img && img.naturalWidth, css: r && r.width, dpr: devicePixelRatio, kb: img && Math.round(img.src.length * 0.75 / 1024) };
  });
  console.log('Bild im Dokument', JSON.stringify(bild));
  if (!bild || !bild.nat) { console.log('ROT: Bild im Dokument nicht gefunden'); rot = 1; }
  else {
    if (bild.nat < bild.css * bild.dpr - 1) { console.log('ROT: Bild hat ' + bild.nat + ' px für ' + Math.round(bild.css * bild.dpr)); rot = 1; }
    var ref = process.env.LW_MM || '140'; if (Math.abs(+ref - bild.mm) > 0.01) { console.log('ROT: mm geändert ' + ref + ' -> ' + bild.mm); rot = 1; }
  }
  console.log('Fehler', JSON.stringify(fehler)); if (fehler.length) rot = 1;
  console.log(rot ? 'ROT' : 'GRUEN'); await br.close(); process.exitCode = rot;
})();
