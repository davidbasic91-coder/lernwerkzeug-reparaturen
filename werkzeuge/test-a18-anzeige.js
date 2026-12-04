/* A18/K1: Export-Ansicht zeigt unter der Karte, was verloren geht.
   Aufruf: node werkzeuge/test-a18-anzeige.js PORT BILDNAME (z. B. A18-nachher). Mit Link und Überschrift
   muss unter «Broschüre» ein Satz stehen, unter «PDF» keiner. Ohne LW.exportVerlust: kein Satz, kein Fehler. */
var pw = require('playwright');
var port = process.argv[2] || '8894', bild = process.argv[3] || 'A18-nachher';
var rot = 0;
function pruefe(ok, was) { console.log((ok ? 'OK   ' : 'FEHL ') + was); if (!ok) rot++; }
(async function () {
  var b = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  var fehler = [];
  p.on('pageerror', function (e) { fehler.push(String(e)); });
  p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto('http://127.0.0.1:' + port + '/neu/index.html');
  await p.waitForFunction('window.LW && LW.projektPruefen');
  var info = await p.evaluate(async function () {
    await LW.neu('Test A18', 'dokument');
    var doc = LW.zustand.doc, r = doc.seiten[0].rahmen[0];
    var bl = LW.rahmenBloecke(r, doc), vk = Object.keys(doc.vorlagen || {}).filter(function (k) { return +doc.vorlagen[k].ebene > 0; })[0];
    if (bl[0] && vk) { bl[0].vorlage = vk; bl[0].html = 'Kapitel'; }
    r.link = 'https://example.org';
    return { vorlage: vk, hatFn: typeof LW.exportVerlust, sat: LW.exportVerlust ? LW.exportVerlust(doc, 'broschuere') : null };
  });
  console.log('Start', JSON.stringify(info));
  await p.evaluate(function () { LW.zeigeAnsicht('export'); });
  await p.waitForSelector('#ansicht-export .lw-ex-karte');
  await p.waitForTimeout(500);
  var txt = function (befehl) {
    return p.evaluate(function (id) {
      var k = document.querySelector('#ansicht-export [data-export="' + id + '"]'), z = k && k.closest('.lw-ex-zeile');
      return z ? Array.prototype.map.call(z.querySelectorAll('.lw-ex-verlust'), function (e) { return e.textContent; }) : null;
    }, befehl);
  };
  var br = await txt('export.broschuere'), pdf = await txt('export.pdf');
  console.log('Broschüre', JSON.stringify(br), 'PDF', JSON.stringify(pdf));
  if (info.hatFn === 'function') {
    pruefe(br && br.length === 1 && /Lesezeichen/.test(br[0]), 'unter «Broschüre» steht der Verlust-Satz');
    pruefe(pdf && pdf.length === 0, 'unter «PDF» steht nichts');
    var kon = await p.evaluate(function () {
      var e = document.querySelector('#ansicht-export .lw-ex-verlust span:last-child'); if (!e) return { k: 0 }; var c = getComputedStyle(e).color;
      function lum(rgb) { var a = rgb.match(/[\d.]+/g).slice(0, 3).map(function (v) { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
      var bc = 'rgb(255,255,255)', n = e; while (n) { var cc = getComputedStyle(n).backgroundColor, al = cc.match(/[\d.]+/g); if (al && (al.length < 4 || +al[3] > 0.5)) { bc = cc; break; } n = n.parentElement; }
      var l1 = lum(c), l2 = lum(bc); return { c: c, bc: bc, k: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) };
    });
    console.log('Kontrast', JSON.stringify(kon));
    pruefe(kon.k >= 4.5, 'Kontrast >= 4,5 (' + kon.k.toFixed(1) + ')');
  } else pruefe(br && br.length === 0, 'ohne Sätze nichts');
  await p.screenshot({ path: 'aenderungen/analyse-b/bilder/' + bild + '.png' });
  pruefe(fehler.length === 0, 'Konsole leer ' + fehler.join(' | '));
  await p.close(); await b.close();
  console.log(rot ? 'ROT ' + rot : 'GRUEN');
  process.exit(rot ? 1 : 0);
})();
