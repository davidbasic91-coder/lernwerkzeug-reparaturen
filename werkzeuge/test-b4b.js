/* Test B4 Teil 2: Menueband als Werkzeugleiste (WAI-ARIA toolbar, wandernder tabindex), echte Tasten.
   Aufruf: node werkzeuge/test-b4b.js [Port] [Bildname ohne .png]   (Server auf neu/index.html muss laufen) */
'use strict';
var path = require('path'), P = path.resolve(__dirname, '..');
var pw = require('playwright');
var port = process.argv[2] || '8876', bild = process.argv[3] || '';
var fehler = [];
function ok(b, t) { console.log((b ? 'OK   ' : 'FEHL ') + t); if (!b) fehler.push(t); }

function info() {   // im Browser: wo steht der Fokus?
  var e = document.activeElement; if (!e || e === document.body) return { reg: 'body' };
  var reg = e.closest('#lw-kopf') ? 'kopf' : e.closest('#lw-band-o-inhalt') ? 'inhalt' : e.closest('#lw-band-o-reiter') ? 'reiter'
    : e.closest('#lw-band') ? 'band' : e.closest('#lw-arbeitsflaeche,#lw-seiten') ? 'flaeche' : '?';
  return { reg: reg, tag: e.tagName.toLowerCase(), name: (e.getAttribute('aria-label') || (e.textContent || '').trim()).slice(0, 40),
    dis: e.getAttribute('aria-disabled'), desc: e.getAttribute('aria-description'), popup: e.getAttribute('aria-haspopup'), ti: e.getAttribute('tabindex') };
}
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  var konsole = [];
  p.on('pageerror', function (e) { konsole.push(String(e)); });
  p.on('console', function (m) { if (m.type() === 'error') konsole.push(m.text()); });
  var schlecht = [];   // Century Gothic liegt aus Lizenzgruenden nicht im Repository: deren 404 ist erwartet
  p.on('response', function (r) { if (r.status() >= 400) { console.log('Antwort ' + r.status() + ': ' + r.url()); if (!/centurygothic/i.test(r.url())) schlecht.push(r.url()); } });
  await p.goto('http://127.0.0.1:' + port + '/neu/index.html');
  await p.waitForFunction(function () { return window.LW && LW.projektPruefen; }, null, { timeout: 90000 });
  await p.evaluate(async function () { await LW.neu('Probe B4', 'dokument'); });
  await p.waitForTimeout(1500);

  // 1. Tab-Anzahl vom ersten Kopf-Element bis zur Flaeche
  async function zaehle() {
    await p.evaluate(function () {
      var k = Array.prototype.filter.call(document.querySelectorAll('#lw-kopf button, #lw-kopf input'), function (e) { return e.getClientRects().length && e.tabIndex >= 0; })[0];
      k.focus();
    });
    var n = 0, band = 0, inhalt = 0, f;
    for (; n < 200; ) {
      await p.keyboard.press('Tab'); n++;
      f = await p.evaluate(info);
      if (f.reg === 'reiter' || f.reg === 'inhalt' || f.reg === 'band') band++;
      if (f.reg === 'inhalt') inhalt++;
      if (f.reg === 'flaeche') break;
    }
    return { n: n, band: band, inhalt: inhalt, erreicht: f.reg === 'flaeche' };
  }
  var z = await zaehle();
  console.log('Tab bis Fläche: ' + z.n + ' (Band gesamt ' + z.band + ', davon Band-Inhalt ' + z.inhalt + ')');
  ok(z.erreicht, 'Fläche per Tab erreicht');
  ok(z.inhalt === 1, 'Band-Inhalt ist genau 1 Tab-Stopp (gemessen ' + z.inhalt + ')');
  ok(z.n <= 40, 'deutlich weniger Tab-Drücke bis zur Fläche (gemessen ' + z.n + ')');

  // 2. Rolle und Name
  var rolle = await p.evaluate(function () { var z = document.getElementById('lw-band-o-inhalt'); return { role: z.getAttribute('role'), label: z.getAttribute('aria-label') }; });
  console.log(JSON.stringify(rolle));
  ok(rolle.role === 'toolbar' && !!rolle.label, 'Band-Inhalt role=toolbar mit aria-label');

  // In den Band-Inhalt per Tab: vom aktiven Reiter aus
  async function insBand() {
    await p.evaluate(function () { document.querySelector('#lw-band-o-reiter [aria-selected="true"]').focus(); });
    for (var i = 0; i < 5; i++) { await p.keyboard.press('Tab'); if ((await p.evaluate(info)).reg === 'inhalt') return true; }
    return false;
  }
  ok(await insBand(), 'Tab vom Reiter erreicht den Band-Inhalt');
  var erstes = await p.evaluate(info);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  var zweites = await p.evaluate(info);
  console.log('erst ' + erstes.name + ' → Pfeil rechts → ' + zweites.name);
  ok(zweites.reg === 'inhalt' && zweites.name !== erstes.name, 'Pfeil rechts wandert zum nächsten Element');
  ok(zweites.ti === '0', 'neues Element hat tabindex 0');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  if (bild) await p.screenshot({ path: path.join(P, 'aenderungen/analyse-b/bilder/' + bild + '.png') });
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100);
  ok((await p.evaluate(info)).name === zweites.name, 'Pfeil links geht zurück');
  await p.keyboard.press('End'); await p.waitForTimeout(100);
  var ende = await p.evaluate(info);
  var letzter = await p.evaluate(function () {
    var z = document.getElementById('lw-band-o-inhalt');
    var l = Array.prototype.filter.call(z.querySelectorAll('[data-rov]'), function (e) { return e.getClientRects().length > 0; });
    var e = l[l.length - 1]; return e ? (e.getAttribute('aria-label') || (e.textContent || '').trim()).slice(0, 40) : null;
  });
  ok(ende.reg === 'inhalt' && ende.name === letzter, 'Ende springt zum letzten Element (' + ende.name + ')');
  await p.keyboard.press('Home'); await p.waitForTimeout(100);
  ok((await p.evaluate(info)).name === erstes.name, 'Pos1 springt zum ersten Element');

  // 3. Gesperrter Knopf erreichbar, mit Grund
  var gesperrt = null;
  for (var i = 0; i < 30; i++) {
    var f = await p.evaluate(info);
    if (f.dis === 'true' && f.tag === 'button') { gesperrt = f; break; }
    if (f.tag === 'input' || f.tag === 'select') break;
    await p.keyboard.press('ArrowRight');
  }
  console.log('gesperrt: ' + JSON.stringify(gesperrt));
  ok(!!gesperrt, 'gesperrter Knopf per Pfeil erreichbar');
  ok(gesperrt && !!gesperrt.desc, 'gesperrter Knopf hat aria-description');

  // 4. Enter und Leertaste loesen einen Knopf aus
  await p.evaluate(function () {
    window.__b4 = [];
    var alt = LW.fuehreAus;
    LW.fuehreAus = function (id) { window.__b4.push(id); return alt.apply(this, arguments); };
  });
  await p.keyboard.press('Home');
  var ziel = null;
  for (i = 0; i < 40; i++) {
    f = await p.evaluate(info);
    if (f.tag === 'button' && f.dis !== 'true' && !f.popup) { ziel = f; break; }
    if (f.tag === 'input' || f.tag === 'select') { await p.keyboard.press('End'); }
    await p.keyboard.press(f.tag === 'input' || f.tag === 'select' ? 'ArrowLeft' : 'ArrowRight');
  }
  console.log('auslösen: ' + JSON.stringify(ziel));
  ok(!!ziel, 'freier Knopf gefunden');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  var n1 = await p.evaluate(function () { return window.__b4.length; });
  ok(n1 > 0, 'Enter löst den Knopf aus (' + (await p.evaluate(function () { return window.__b4.join(','); })) + ')');
  await p.keyboard.press('Escape');
  // zurueck in den Band-Inhalt: der zuletzt benutzte Knopf ist der Tab-Stopp
  ok(await insBand(), 'wieder im Band-Inhalt');
  var wieder = await p.evaluate(info);
  ok(wieder.name === ziel.name, 'Tab-Stopp ist der zuletzt benutzte Knopf (' + wieder.name + ')');
  await p.keyboard.press(' '); await p.waitForTimeout(300);
  ok(await p.evaluate(function () { return window.__b4.length; }) > n1, 'Leertaste löst den Knopf aus');
  await p.keyboard.press('Escape');

  // 5. Eingabefeld behaelt die Pfeiltasten
  var feld = await p.evaluate(function () { var s = document.querySelector('#lw-band-o-inhalt select, #lw-band-o-inhalt input'); if (!s) return null; s.focus(); return s.tagName; });
  if (feld) {
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
    ok((await p.evaluate(info)).tag === feld.toLowerCase(), 'Pfeil rechts im Feld bleibt im Feld');
  }

  // 6. Nach Reiterwechsel weiterhin 1 Tab-Stopp
  await p.evaluate(function () { document.querySelector('#lw-band-o-reiter [aria-selected="true"]').focus(); });
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  var stopps = await p.evaluate(function () {
    var z = document.getElementById('lw-band-o-inhalt');
    return { reiter: z.getAttribute('data-reiter'), label: z.getAttribute('aria-label'),
      n: Array.prototype.filter.call(z.querySelectorAll('button, input, select, textarea, [tabindex]'), function (e) { return !e.disabled && e.tabIndex >= 0 && e.getClientRects().length > 0; }).length };
  });
  console.log(JSON.stringify(stopps));
  ok(stopps.n === 1, 'nach Reiterwechsel genau 1 Tab-Stopp im Band-Inhalt (' + stopps.reiter + ')');
  ok(stopps.label && stopps.label !== rolle.label, 'aria-label folgt dem Reiter (' + stopps.label + ')');
  for (i = 0; i < 4 && (await p.evaluate(info)).reg !== 'inhalt'; i++) await p.keyboard.press('Tab');
  var vor = await p.evaluate(info);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  var nach = await p.evaluate(info);
  ok(vor.reg === 'inhalt' && nach.reg === 'inhalt' && nach.name !== vor.name, 'Pfeil rechts im neuen Reiter wandert (' + vor.name + ' → ' + nach.name + ')');

  // 7. Kontextreiter (Textrahmen waehlen): weiterhin 1 Tab-Stopp
  await p.evaluate(async function () { LW.fuehreAus('textrahmen.neu'); await new Promise(function (r) { setTimeout(r, 600); }); });
  var kontext = await p.evaluate(function () {
    var z = document.getElementById('lw-band-o-inhalt');
    return { reiter: Array.prototype.map.call(document.querySelectorAll('#lw-band-o-reiter .lw-bo-tab--kontext'), function (t) { return t.textContent; }).join(','),
      n: Array.prototype.filter.call(z.querySelectorAll('button, input, select, textarea, [tabindex]'), function (e) { return !e.disabled && e.tabIndex >= 0 && e.getClientRects().length > 0; }).length };
  });
  console.log('Kontext: ' + JSON.stringify(kontext));
  ok(kontext.n === 1, 'mit Kontextreiter genau 1 Tab-Stopp im Band-Inhalt');

  if (!schlecht.length) konsole = konsole.filter(function (t) { return !/^Failed to load resource/.test(t); });
  ok(konsole.length === 0, 'Konsole leer' + (konsole.length ? ': ' + konsole.join(' | ') : ''));
  await br.close();
  console.log(fehler.length ? 'ROT: ' + fehler.length + ' Fehler' : 'GRÜN: alle Prüfungen bestanden');
  process.exit(fehler.length ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(2); });
