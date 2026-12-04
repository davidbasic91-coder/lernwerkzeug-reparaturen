/* B13: Seitenformat Hoch/Quer im Bereich rechts = Befehl seite.quer. Aufruf: node werkzeuge/test-b13.js [vorher|nachher] */
var pw = require('playwright'), nr = process.argv[2] || 'nachher';
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 } }), fehler = [];
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto((process.env.LW_URL || 'http://127.0.0.1:8875/neu/index.html'));
  await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(async function () {
    await LW.neu('B13', 'dokument');
    LW.aendern('Test', function (d) {
      var h = d.seiten[0].rahmen.filter(function (r) { return r.rolle === 'haupt'; })[0];
      var bl = LW.story.bloeckeVon(d, h.story); bl.push(LW.neuerBlock('standard', 'Zweiter Abschnitt')); bl[bl.length - 1].abschnitt = {};
    });
  });
  await p.waitForTimeout(600);
  var z = function () { return p.evaluate(function () { var d = LW.zustand.doc; return { abschnitte: LW.abschnitte(d).length, format: d.format.b + 'x' + d.format.h, ausrichtung: [0, 1].map(function (i) { return LW.abschnittAusrichtung(d, i); }), titel: LW.verlaufStand().letzter }; }); };
  var waehle2 = async function () {
    var id = await p.evaluate(function () { var d = LW.zustand.doc; return d.seiten[d.seiten.length - 1].id; });
    var box = await (await p.$$('[data-seite="' + id + '"]'))[0].boundingBox();
    await p.mouse.click(box.x + box.width / 2, box.y + box.height - 10); await p.waitForTimeout(400);
  };
  var knopf = function (a) { return p.$('[data-feld=format-ausrichtung] button[data-ausrichtung=' + a + ']'); };
  console.log('start', JSON.stringify(await z()));
  await waehle2();
  var vk = await p.$('[data-feld=format-verknuepft]');
  if (vk) { await vk.click(); await p.waitForTimeout(600); await waehle2(); }   // «Wie vorheriger Abschnitt» abschalten, sonst ist der Knopf gesperrt
  await p.screenshot({ path: 'aenderungen/analyse-b/bilder/B13-' + nr + '.png' });
  var q = await knopf('quer');
  if (!q) console.log('Knopf fehlt'); else {
    console.log('Quer gesperrt', await q.isDisabled());
    await q.click(); await p.waitForTimeout(500); console.log('nach Quer (Bereich rechts)', JSON.stringify(await z()));
    var zq = await z(); if (zq.titel !== 'Querformat (Abschnitt)' || zq.ausrichtung[1] !== 'quer') { console.log('FEHLER: Bereich rechts nutzt nicht den Befehl seite.quer'); process.exitCode = 1; }
    await p.screenshot({ path: 'aenderungen/analyse-b/bilder/B13-' + nr + '-quer.png' });
    await p.keyboard.press('Control+z'); await p.waitForTimeout(500); console.log('nach Strg+Z', JSON.stringify(await z()));
    await waehle2();
    await p.evaluate(function () { LW.fuehreAus('seite.quer'); }); await p.waitForTimeout(500); console.log('nach Band-Befehl', JSON.stringify(await z()));
    await p.keyboard.press('Control+z'); await p.waitForTimeout(500); console.log('nach Strg+Z', JSON.stringify(await z()));
  }
  console.log('Fehler', JSON.stringify(fehler)); await br.close();
})();
