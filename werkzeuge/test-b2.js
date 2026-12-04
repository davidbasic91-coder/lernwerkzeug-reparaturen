/* Test B2: Sperrgrund sichtbar und vorlesbar. Aufruf: node werkzeuge/test-b2.js [Port] [Bildpraefix] */
'use strict';
var path = require('path'), P = path.resolve(__dirname, '..');
var lp = require('./lp-probe-dossier.js');
var pw = require('playwright');
var port = process.argv[2] || '8871', bild = process.argv[3] || '';
var fehler = [];
function ok(b, t) { console.log((b ? 'OK   ' : 'FEHL ') + t); if (!b) fehler.push(t); }
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  var konsole = [];
  p.on('pageerror', function (e) { konsole.push(String(e)); });
  p.on('console', function (m) { if (m.type() === 'error') konsole.push(m.text()); });
  await p.goto('http://127.0.0.1:' + port + '/neu/index.html');
  await lp.oeffnen(p);
  await p.locator('#lw-band-o-reiter [role=tab]', { hasText: 'Layout' }).first().click(); await p.waitForTimeout(400);
  var knopf = p.locator('#lw-band-o-inhalt button', { hasText: 'Doppelseiten' }).first();
  ok(await knopf.count() > 0, 'Knopf Doppelseiten gefunden');
  var info = await knopf.evaluate(function (b) { var r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, bottom: r.bottom, ad: b.getAttribute('aria-description'), dis: b.getAttribute('aria-disabled') }; });
  console.log(JSON.stringify(info));
  ok(info.dis === 'true', 'Knopf gesperrt (aria-disabled)');
  ok(!!info.ad, 'aria-description gesetzt: ' + info.ad);
  await p.mouse.move(info.x, info.y); await p.waitForTimeout(900);
  var t = await p.evaluate(function () { var e = document.getElementById('lw-tipp'); if (!e) return null; var r = e.getBoundingClientRect(); var hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); var c = getComputedStyle(e); return { text: e.textContent, hidden: e.hidden, r: [r.left, r.top, r.right, r.bottom], hit: !!hit && (hit === e || e.contains(hit)), pos: c.position, fg: c.color, bg: c.backgroundColor, parent: e.parentNode.tagName }; });
  console.log(JSON.stringify(t));
  ok(t && !t.hidden, 'Tooltip sichtbar bei Maus');
  ok(t && info.ad && t.text.indexOf('Geht hier nicht: ') >= 0 && t.text.indexOf(info.ad) >= 0, 'Tooltip-Text enthält Grund');
  ok(t && t.hit, 'elementFromPoint trifft #lw-tipp');
  ok(t && t.r[1] >= info.bottom - 1, 'Tooltip liegt unter dem Knopf, nicht im Band abgeschnitten');
  ok(t && t.parent === 'BODY' && t.pos === 'fixed', 'Tooltip im body, fixed');
  if (bild) await p.screenshot({ path: path.join(P, 'aenderungen/analyse-b/bilder/' + bild + '.png') });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(await p.evaluate(function () { var e = document.getElementById('lw-tipp'); return !e || e.hidden; }), 'Esc schliesst den Tooltip');
  await p.mouse.move(5, 5); await p.waitForTimeout(300);
  // Tastaturfokus: Tab auf den Knopf
  await knopf.focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(900);
  var f = await p.evaluate(function () { var e = document.getElementById('lw-tipp'); return { sicht: !!e && !e.hidden, text: e && e.textContent, fokus: document.activeElement.textContent.trim() }; });
  console.log(JSON.stringify(f));
  ok(f.sicht && f.text.indexOf('Geht hier nicht') >= 0, 'Tooltip bei Tastaturfokus');
  await p.keyboard.press('Escape');
  // Rand rechts
  var rechts = await p.evaluate(function () { var bs = Array.prototype.slice.call(document.querySelectorAll('#lw-band-o-inhalt button')).filter(function (b) { return b.offsetParent && b.getAttribute('aria-disabled') === 'true'; }); bs.sort(function (a, b) { return b.getBoundingClientRect().right - a.getBoundingClientRect().right; }); var r = bs[0] && bs[0].getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  if (rechts) { await p.mouse.move(rechts.x, rechts.y); await p.waitForTimeout(900); var rr = await p.evaluate(function () { var e = document.getElementById('lw-tipp'); if (!e) return [0, 0, 1]; var r = e.getBoundingClientRect(); return [r.left, r.right, innerWidth]; }); ok(rr[0] >= 0 && rr[1] <= rr[2], 'Tooltip am Rand eingeklemmt ' + rr); await p.mouse.move(5, 5); }
  // Befehlsfeld
  await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
  await p.keyboard.type('Doppelseiten'); await p.waitForTimeout(700);
  var bf = await p.evaluate(function () { var g = document.querySelector('.lw-bf-eintrag[aria-disabled="true"] .lw-bf-grund'); if (!g) return null; var c = getComputedStyle(g); return { text: g.textContent, vis: g.offsetHeight > 0, fg: c.color, opacity: c.opacity }; });
  console.log(JSON.stringify(bf));
  ok(bf && bf.vis && /^Geht hier nicht: /.test(bf.text), 'Befehlsfeld zeigt Grund sichtbar');
  if (bild) await p.screenshot({ path: path.join(P, 'aenderungen/analyse-b/bilder/' + bild.replace(/-1$/, '') + '-2.png') });
  await p.keyboard.press('Escape');
  ok(konsole.length === 0, 'Konsole leer ' + konsole.join('|'));
  await br.close();
  console.log(fehler.length ? 'ROT ' + fehler.length : 'GRUEN');
  process.exit(fehler.length ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(2); });
