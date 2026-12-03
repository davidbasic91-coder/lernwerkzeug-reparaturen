/* D1–D3 (Entscheid David): rechte Leiste nur Eigenschaften, Hinweise, Claude, Vaults; «Auswahl» nur bei Aufruf; Verlauf als Knopf im Kopf.
   Aufruf: LW_URL=http://127.0.0.1:PORT/neu/index.html node werkzeuge/test-d1-d3.js [d1|d2|d3|alle] */
var pw = require('playwright'), teil = process.argv[2] || 'alle';
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 } }), fehler = [], ok = 0, nok = 0;
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  function pruefe(name, wahr, info) { if (wahr) { ok++; console.log('OK   ' + name); } else { nok++; console.log('FAIL ' + name + (info ? '  ' + info : '')); } }
  await p.goto(process.env.LW_URL || 'http://127.0.0.1:8874/neu/index.html');
  await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(async function () { await LW.neu('D1-D3', 'dokument'); });
  await p.waitForTimeout(800);
  var reiter = function () { return p.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#lw-panel-reiter [role=tab]'), function (b) { return b.getAttribute('data-panel'); }).join(','); }); };
  var r0 = await reiter();
  if (teil === 'd1' || teil === 'alle') {
    pruefe('D1 Reiter Formatvorlagen fehlt rechts', r0.indexOf('formatvorlagen') < 0, r0);
    await p.evaluate(function () { LW.fuehreAus('formatvorlagen.bereich'); }); await p.waitForTimeout(500);
    var dlg = await p.evaluate(function () { var d = document.querySelector('[role=dialog]'); return d ? (d.getAttribute('aria-label') || d.textContent.slice(0, 40)) : ''; });
    pruefe('D1 Befehl formatvorlagen.bereich öffnet das Fenster Formatvorlagen', /Formatvorlage/.test(dlg), dlg);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    pruefe('D1 Rechte Leiste ohne Formatvorlagen auch nach dem Befehl', (await reiter()).indexOf('formatvorlagen') < 0);
  }
  if (teil === 'd2' || teil === 'alle') {
    pruefe('D2 Reiter Auswahl fehlt am Anfang', r0.indexOf('auswahl') < 0, r0);
    await p.evaluate(function () { LW.fuehreAus('auswahlbereich.zeigen'); }); await p.waitForTimeout(500);
    var r2 = await reiter(), akt = await p.evaluate(function () { return LW.panelAktuell(); });
    pruefe('D2 auswahlbereich.zeigen blendet Auswahl ein und wählt ihn', r2.indexOf('auswahl') >= 0 && akt === 'auswahl', r2 + ' / ' + akt);
    await p.click('#lw-panel-reiter-eigenschaften'); await p.waitForTimeout(400);
    pruefe('D2 Wechsel auf Eigenschaften blendet Auswahl wieder aus', (await reiter()).indexOf('auswahl') < 0, await reiter());
  }
  if (teil === 'd3' || teil === 'alle') {
    pruefe('D3 Reiter Verlauf fehlt rechts', r0.indexOf('verlauf') < 0, r0);
    pruefe('D3 LW.verlaufKnopf liefert einen Knopf', await p.evaluate(function () { var k = LW.verlaufKnopf && LW.verlaufKnopf(); return !!(k && k.tagName === 'BUTTON' && k.getAttribute('aria-haspopup')); }));
    await p.locator('[contenteditable=true]').first().click(); await p.keyboard.type('Wasser'); await p.waitForTimeout(900);
    await p.evaluate(function () { LW.fuehreAus('verlauf.zeigen'); }); await p.waitForTimeout(400);
    var liste = await p.evaluate(function () { var l = document.querySelector('.lw-verlauf-klapp .lw-verlauf-liste'); return l ? l.querySelectorAll('button').length : 0; });
    pruefe('D3 verlauf.zeigen öffnet die Klappliste mit Ursprung und Schritten', liste >= 2, 'Einträge ' + liste);
    var fokus = await p.evaluate(function () { return !!(document.activeElement && document.activeElement.closest('.lw-verlauf-klapp')); });
    pruefe('D3 Fokus liegt in der Liste', fokus);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    pruefe('D3 Esc schliesst die Liste', await p.evaluate(function () { return !document.querySelector('.lw-verlauf-klapp'); }));
    await p.evaluate(function () { LW.fuehreAus('verlauf.zeigen'); }); await p.waitForTimeout(300);
    await p.click('.lw-verlauf-klapp .lw-verlauf-liste button'); await p.waitForTimeout(400);
    pruefe('D3 Klick auf Ursprung springt zurück', await p.evaluate(function () { return LW.verlaufListe().stand === 0; }));
    pruefe('D3 Nach dem Sprung bleibt die Liste offen (man sieht den neuen Stand)', await p.evaluate(function () { return !!document.querySelector('.lw-verlauf-klapp'); }));
    await p.waitForTimeout(400);
    pruefe('D3 Nach dem Sprung liegt der Fokus in der Liste', await p.evaluate(function () { return !!(document.activeElement && document.activeElement.closest('.lw-verlauf-klapp')); }));
    await p.evaluate(function () { var r = document.querySelector('[contenteditable=true]'); if (r) r.focus(); });   // auch wenn der Fokus im Dokument liegt
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    pruefe('D3 Esc schliesst die Liste auch mit Fokus im Dokument', await p.evaluate(function () { return !document.querySelector('.lw-verlauf-klapp'); }));
  }
  if (teil === 'd3' || teil === 'alle') {
    await p.evaluate(function () { if (document.querySelector('[data-verlauf-knopf]')) return; var s = document.getElementById('lw-kopf-suche'); s.parentNode.insertBefore(LW.verlaufKnopf(), s); });   // Opus A setzt ihn im Kopf selbst (16-rahmen.js); nur ohne ihn einsetzen
    await p.click('[data-verlauf-knopf]'); await p.waitForTimeout(300);
    pruefe('D3 Knopf im Kopf öffnet die Liste an sich selbst', await p.evaluate(function () { var k = document.querySelector('[data-verlauf-knopf]'), l = document.querySelector('.lw-verlauf-klapp'); return !!(l && k.getAttribute('aria-expanded') === 'true' && Math.abs(l.getBoundingClientRect().right - k.getBoundingClientRect().right) < 20); }));
    await p.click('[data-verlauf-knopf]'); await p.waitForTimeout(300);
    pruefe('D3 Nochmals Klick schliesst, Fokus auf dem Knopf', await p.evaluate(function () { return !document.querySelector('.lw-verlauf-klapp') && document.activeElement && document.activeElement.hasAttribute('data-verlauf-knopf'); }));
  }
  pruefe('Rechte Leiste: genau Eigenschaften, Claude, Hinweise', (await reiter()) === 'eigenschaften,claude,hinweise', await reiter());
  pruefe('Konsole leer', fehler.length === 0, fehler.join(' | '));
  console.log(ok + ' bestanden, ' + nok + ' gescheitert');
  await br.close(); process.exit(nok ? 1 : 0);
})();
