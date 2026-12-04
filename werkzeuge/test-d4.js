/* D4: Werkzeugleiste mit 8 Knöpfen, «Bilder» öffnet Klappliste (Eigenes Bild + 11 Material-Arten). Aufruf: LW_URL=... node werkzeuge/test-d4.js */
var pw = require('playwright'), fehlerAnz = 0;
function ok(b, t) { if (!b) { fehlerAnz++; process.exitCode = 1; } console.log((b ? 'OK     ' : 'FEHLER ') + t); }
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 } }), fehler = [];
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto(process.env.LW_URL || 'http://127.0.0.1:8873/neu/index.html');
  await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(async function () { await LW.neu('D4', 'dokument'); });
  await p.waitForTimeout(600);
  var n = await p.$$eval('#lw-werkzeugleiste button', function (b) { return b.length; });
  ok(n === 8, 'Werkzeugleiste hat 8 Knöpfe (gefunden: ' + n + ')');
  var knopf = await p.$('#lw-werkzeugleiste [data-werkzeug=bild]');
  ok(!!knopf, 'Knopf «Bilder» da');
  if (!knopf) { console.log('Fehler', JSON.stringify(fehler)); await br.close(); return; }
  ok((await knopf.getAttribute('aria-haspopup')) === 'menu' && (await knopf.getAttribute('aria-expanded')) === 'false', 'Bilder: aria-haspopup=menu, aria-expanded=false');
  await knopf.click(); await p.waitForTimeout(400);
  var m = await p.$('.lw-wl-menue');
  ok(!!m && (await m.getAttribute('role')) === 'menu', 'Klick öffnet Klappliste (role=menu)');
  ok((await knopf.getAttribute('aria-expanded')) === 'true', 'aria-expanded=true');
  var eintraege = await p.$$eval('.lw-wl-menue [role=menuitem]', function (l) { return l.map(function (e) { return e.textContent; }); });
  ok(eintraege.length === 12, '12 Einträge (gefunden: ' + eintraege.length + ')');
  ok(/Eigenes Bild aus Datei/.test(eintraege[0] || ''), 'erster Eintrag «Eigenes Bild aus Datei …»');
  ok(await p.evaluate(function () { return !!document.querySelector('.lw-wl-menue [role=separator]'); }), 'Trennlinie da');
  await p.screenshot({ path: 'aenderungen/analyse-b/bilder/D4-nachher-liste.png' });
  // Darüberfahren über «Icons»
  await p.hover('.lw-wl-menue [data-material=icons]'); await p.waitForTimeout(1200);
  ok(await p.evaluate(function () { var s = document.querySelector('.lw-mat-schwebe'); return !!s && s.getAttribute('data-reiter') === 'icons'; }), 'Darüberfahren über «Icons» zeigt die Schwebe');
  await p.screenshot({ path: 'aenderungen/analyse-b/bilder/D4-nachher.png' });
  // Pfeil rechts auf einer Art kommt nicht in Frage ohne Fokus: Klick auf «Fotos»
  await p.click('.lw-wl-menue [data-material=fotos]'); await p.waitForTimeout(800);
  var fenster = await p.evaluate(function () {
    var d = document.querySelector('#lw-dialoge [role=dialog], #lw-dialoge .lw-dialog'); if (!d) return null;
    var sel = d.querySelector('[role=tab][aria-selected=true]'); return { text: (sel ? sel.textContent : d.textContent.slice(0, 80)) };
  });
  ok(!!fenster && /Fotos/i.test(fenster.text), 'Klick auf «Fotos» öffnet das Material-Fenster bei Fotos (' + JSON.stringify(fenster) + ')');
  ok(!(await p.$('.lw-wl-menue')), 'Liste nach der Wahl zu');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // Tastatur: Pfeil rechts auf «Bilder» öffnet, Esc schliesst und gibt den Fokus zurück
  await p.focus('#lw-werkzeugleiste [data-werkzeug=bild]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400);
  ok(!!(await p.$('.lw-wl-menue')), 'Pfeil rechts öffnet die Liste');
  ok(await p.evaluate(function () { return !!document.activeElement.closest('.lw-wl-menue'); }), 'Fokus ist in der Liste');
  await p.keyboard.press('ArrowDown');
  ok(await p.evaluate(function () { return document.activeElement.getAttribute('data-material') === 'fotos'; }), 'Pfeil runter bewegt (Fotos)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok(!(await p.$('.lw-wl-menue')), 'Esc schliesst');
  ok(await p.evaluate(function () { return document.activeElement.getAttribute('data-werkzeug') === 'bild'; }), 'Fokus zurück auf «Bilder»');
  // Enter öffnet, Tab schliesst
  await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(!!(await p.$('.lw-wl-menue')), 'Enter öffnet die Liste');
  await p.keyboard.press('Tab'); await p.waitForTimeout(400);
  ok(!(await p.$('.lw-wl-menue')), 'Tab schliesst');
  // Datei-Dialog
  await p.click('#lw-werkzeugleiste [data-werkzeug=bild]'); await p.waitForTimeout(400);
  var fc = p.waitForEvent('filechooser', { timeout: 5000 });
  await p.click('.lw-wl-menue [data-eigenes]');
  var gut = false; try { await fc; gut = true; } catch (e) { /* kein Dialog */ }
  ok(gut, '«Eigenes Bild aus Datei …» löst den Datei-Dialog aus');
  ok(fehler.length === 0, 'Konsole leer ' + JSON.stringify(fehler));
  await br.close();
  console.log(fehlerAnz ? 'ROT (' + fehlerAnz + ')' : 'GRÜN');
})();
