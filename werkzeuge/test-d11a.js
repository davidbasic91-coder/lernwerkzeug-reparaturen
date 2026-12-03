/* D11a: Foto-Kacheln im Material-Fenster scharf auf Retina. Aufruf: LW_URL=... node werkzeuge/test-d11a.js [bildpfad] */
var pw = require('playwright');
function ok(b, t) { if (!b) { process.exitCode = 1; } console.log((b ? 'OK     ' : 'FEHLER ') + t); }
async function lauf(br, dpr, bild) {
  var ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr }), p = await ctx.newPage(), fehler = [], kb = 0;
  p.on('pageerror', function (e) { fehler.push(String(e)); });
  p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  p.on('response', async function (r) { try { var b = await r.body(); kb += b.length; } catch (e) {} });
  await p.goto(process.env.LW_URL || 'http://127.0.0.1:8876/neu/index.html');
  await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(async function () { await LW.neu('D11a', 'dokument'); });
  await p.waitForTimeout(500); kb = 0;
  await p.evaluate(function () { LW.material.zeige('fotos'); });
  await p.waitForSelector('.lw-mat-kachel--foto .lw-mat-papier--foto > img', { timeout: 15000 });
  await p.waitForTimeout(3500);
  var m = await p.evaluate(function () {
    var l = Array.prototype.slice.call(document.querySelectorAll('.lw-mat-kachel--foto .lw-mat-papier--foto > img')).filter(function (i) { return i.clientWidth > 0; });
    return l.map(function (i) { return { nat: i.naturalWidth, w: i.clientWidth }; });
  });
  ok(m.length > 0, 'DPR ' + dpr + ': ' + m.length + ' Fotokacheln sichtbar');
  var schlecht = m.filter(function (x) { return x.nat < x.w * dpr * 0.9; });
  ok(schlecht.length === 0, 'DPR ' + dpr + ': naturalWidth >= Anzeigebreite*DPR*0.9 (erste: ' + JSON.stringify(m[0]) + ', zu klein: ' + schlecht.length + ')');
  console.log('INFO   DPR ' + dpr + ': geladen ' + Math.round(kb / 1024) + ' KB nach dem Öffnen');
  if (bild) { var k = await p.$('.lw-mat-kachel--foto'); if (k) await k.screenshot({ path: bild }); }
  ok(fehler.length === 0, 'DPR ' + dpr + ': Konsole leer ' + JSON.stringify(fehler));
  await ctx.close();
}
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  await lauf(br, 2, process.argv[2] || null);
  await lauf(br, 1, null);
  await br.close();
})();
