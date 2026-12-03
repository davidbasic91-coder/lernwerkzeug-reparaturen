/* D12 (Entscheid David 29.11.): rechte Leiste Eigenschaften, Claude, Hinweise; Reiter und Fixieren/Zuklappen in einer Zeile; «vaults» landet links.
   Aufruf: LW_URL=http://127.0.0.1:PORT/neu/index.html node werkzeuge/test-d12.js [bildpfad] */
var pw = require('playwright');
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 } }), fehler = [], ok = 0, nok = 0;
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  function pruefe(n, w, i) { if (w) { ok++; console.log('OK   ' + n); } else { nok++; console.log('FAIL ' + n + (i ? '  ' + i : '')); } }
  await p.goto((process.env.LW_URL || 'http://127.0.0.1:8875/neu/index.html') + '?glas=voll');
  await p.waitForFunction('window.LW && LW.projektPruefen');
  await p.evaluate(async function () { await LW.neu('D12', 'dokument'); }); await p.waitForTimeout(900);
  var r = await p.evaluate(function () {
    var ids = Array.prototype.map.call(document.querySelectorAll('#lw-panel-reiter [role=tab]'), function (b) { return b.getAttribute('data-panel'); }).join(',');
    var t = document.getElementById('lw-panel-reiter').getBoundingClientRect(), f = document.querySelector('#lw-panel [data-aktion=fix]').getBoundingClientRect(), z = document.querySelector('#lw-panel [data-aktion=zu]').getBoundingClientRect();
    var i = document.getElementById('lw-panel-inhalt').getBoundingClientRect();
    return { ids: ids, dy: Math.abs((t.top + t.height / 2) - (f.top + f.height / 2)), rechtsVon: f.left >= t.right - 1 && z.left >= f.right - 1, inhaltTop: Math.round(i.top), reiterUnten: Math.round(t.bottom) };
  });
  pruefe('Reihenfolge Eigenschaften, Claude, Hinweise', r.ids === 'eigenschaften,claude,hinweise', r.ids);
  pruefe('Reiter und Fixieren/Zuklappen in einer Zeile', r.dy < 4 && r.rechtsVon, JSON.stringify(r));
  pruefe('Inhalt beginnt direkt unter der Zeile', r.inhaltTop - r.reiterUnten < 12, JSON.stringify(r));
  var v = await p.evaluate(function () { var aufruf = null, alt = LW.seitenReiter; LW.seitenReiter = { zeige: function (n) { aufruf = n; }, aktuell: function () { return 'seiten'; } }; LW.zeigePanel('vaults'); LW.seitenReiter = alt; return { aufruf: aufruf, rechts: LW.panelAktuell() }; });
  pruefe('zeigePanel(vaults) landet links (LW.seitenReiter.zeige)', v.aufruf === 'vaults' && v.rechts !== 'vaults', JSON.stringify(v));
  await p.click('#lw-panel-reiter-claude'); await p.waitForTimeout(300);
  pruefe('Klick auf Claude wählt den Reiter', await p.evaluate(function () { return LW.panelAktuell() === 'claude'; }));
  if (process.argv[2]) { await p.click('#lw-panel-reiter-eigenschaften'); await p.mouse.move(700, 880); await p.waitForTimeout(300); await p.screenshot({ path: process.argv[2] }); }
  pruefe('Konsole leer', fehler.length === 0, fehler.join(' | '));
  console.log(ok + ' bestanden, ' + nok + ' gescheitert'); await br.close(); process.exit(nok ? 1 : 0);
})();
