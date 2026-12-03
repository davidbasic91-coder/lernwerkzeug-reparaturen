/* D11c: Bewegung nur über transform/opacity. Aufruf: LW_URL=... node werkzeuge/test-d11c.js [vorher|nachher]
   Misst (CDP Performance): Layout-Läufe und Bildabstände beim Vordergrundfenster (body.lw-vorn) und beim Band-Einklappen.
   Prüft: #lw-app animiert kein filter; Endzustand der Bewegungen; Konsole leer. Gleiter und Band (width/height) werden nur gemeldet. */
var pw = require('playwright'), nr = process.argv[2] || 'nachher';
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), p = await ctx.newPage(), fehler = [], rot = 0;
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  var url = process.env.LW_URL || 'http://127.0.0.1:8878/neu/index.html'; url += (url.indexOf('?') < 0 ? '?' : '&') + 'glas=voll';
  await p.goto(url); await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(function () { return LW.neu('D11c', 'dokument'); }); await p.waitForTimeout(800);
  var cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  async function metr() { var m = (await cdp.send('Performance.getMetrics')).metrics, o = {}; m.forEach(function (x) { o[x.name] = x.value; }); return o; }
  async function messe(name, aktion) {
    await p.evaluate(function () { window.__t = []; window.__lauf = true; requestAnimationFrame(function f(t) { window.__t.push(t); if (window.__lauf) requestAnimationFrame(f); }); });
    var a = await metr(); await aktion(); await p.waitForTimeout(900); var b = await metr();
    var t = await p.evaluate(function () { window.__lauf = false; var x = window.__t.slice(1), g = []; for (var i = 1; i < x.length; i++) g.push(x[i] - x[i - 1]); return { frames: x.length, max: Math.round(Math.max.apply(null, g.concat([0]))) }; });
    var r = { layout: b.LayoutCount - a.LayoutCount, stil: b.RecalcStyleCount - a.RecalcStyleCount, layoutMs: Math.round((b.LayoutDuration - a.LayoutDuration) * 1000), frames: t.frames, maxMs: t.max };
    console.log(name, JSON.stringify(r)); return r;
  }
  await messe('vorn-an', function () { return p.evaluate(function () { LW.glas.vorn('t', true); }); });
  var zu = await p.evaluate(function () { var a = document.getElementById('lw-app'), cs = getComputedStyle(a); return { tp: cs.transitionProperty, f: cs.filter, tr: cs.transform }; });
  console.log('Endzustand vorn', JSON.stringify(zu));
  await p.screenshot({ path: 'aenderungen/analyse-b/bilder/D11c-' + nr + '-vorn.png' });
  await messe('vorn-aus', function () { return p.evaluate(function () { LW.glas.vorn('t', false); }); });
  await messe('band-zu', function () { return p.evaluate(function () { LW.bandKlappe(true); }); });
  var bz = await p.evaluate(function () { var b = document.getElementById('lw-band'); return { zu: b.classList.contains('lw-band--zu'), h: document.getElementById('lw-band-o-inhalt').getBoundingClientRect().height }; });
  console.log('Endzustand Band zu', JSON.stringify(bz)); if (!bz.zu || bz.h > 8) { console.log('ROT: Band nicht zu'); rot = 1; }
  await p.screenshot({ path: 'aenderungen/analyse-b/bilder/D11c-' + nr + '.png' });
  await messe('band-auf', function () { return p.evaluate(function () { LW.bandKlappe(false); }); });
  var ba = await p.evaluate(function () { return document.getElementById('lw-band-o-inhalt').getBoundingClientRect().height; });
  console.log('Endzustand Band auf', ba); if (ba !== 84) { console.log('ROT: Band nicht 84 hoch'); rot = 1; }
  var tp = await p.evaluate(function () {
    function e(s) { var el = document.querySelector(s); return el ? getComputedStyle(el).transitionProperty : null; }
    return { app: e('#lw-app'), gleiter: e('.lw-gleiter'), band: e('#lw-band-o-inhalt') };
  });
  console.log('transition-property', JSON.stringify(tp));
  if (/filter/.test(tp.app)) { console.log('ROT: #lw-app animiert filter'); rot = 1; }
  ['gleiter', 'band'].forEach(function (k) { if (tp[k] && /width|height/.test(tp[k])) console.log('HINWEIS: ' + k + ' animiert noch width/height (bewusst belassen, siehe Bericht)'); });
  console.log('Fehler', JSON.stringify(fehler)); if (fehler.length) rot = 1;
  console.log(rot ? 'ROT' : 'GRUEN'); await br.close(); process.exitCode = rot;
})();
