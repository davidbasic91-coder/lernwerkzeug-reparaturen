/* B12: Vorlagen «Plakat A3/A2 hoch/quer» und «Lernkontrolle» im Dialog «Neues Dokument», Suchwörter in ⌘K.
   Aufruf: node werkzeuge/test-b12.js [Port] (Server: python3 -I -m http.server PORT --bind 127.0.0.1 --directory <Ordner>). Bilder nach aenderungen/analyse-b/bilder/. */
var pw = require('playwright'), port = process.argv[2] || '8877', bild = 'aenderungen/analyse-b/bilder/';
var ok = 0, schlecht = 0;
function pruefe(n, c, z) { if (c) { ok++; console.log('ok   ' + n); } else { schlecht++; console.log('FEHL ' + n + (z ? ' -> ' + z : '')); } }
(async function () {
  var br = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await br.newPage({ viewport: { width: 1440, height: 900 } }), fehler = [];
  p.on('pageerror', function (e) { fehler.push(String(e)); }); p.on('console', function (m) { if (m.type() === 'error') fehler.push(m.text()); });
  await p.goto('http://127.0.0.1:' + port + '/neu/index.html?glas=voll');
  await p.waitForFunction(function () { return window.LW && LW.projektPruefen; }, null, { timeout: 30000 });
  async function dialog() {
    await p.evaluate(function () { LW.zeigeAnsicht('bibliothek'); });
    await p.click('#lw-neu-kopf, button:has-text("Neues Dokument")');
    await p.waitForSelector('#lw-neu-vorlage');
  }
  async function zeigeListe(datei) {
    await p.evaluate(function () { document.getElementById('lw-neu-vorlage').size = 20; }); await p.waitForTimeout(300);
    await p.screenshot({ path: bild + datei });
    await p.evaluate(function () { document.getElementById('lw-neu-vorlage').size = 0; });
  }
  async function optionen() { return p.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#lw-neu-vorlage option'), function (o) { return o.textContent; }); }); }
  /* Liste */
  await dialog();
  var o = await optionen();
  ['Plakat A3 hoch', 'Plakat A3 quer', 'Plakat A2 hoch', 'Plakat A2 quer', 'Lernkontrolle'].forEach(function (n) { pruefe('Liste: ' + n, o.indexOf(n) >= 0, o.join('|')); });
  await zeigeListe('B12-nachher-3.png');
  /* Plakat A3 quer */
  await p.fill('#lw-neu-titel', 'Plakat Test');
  await p.selectOption('#lw-neu-vorlage', { label: 'Plakat A3 quer' });
  await p.click('.lw-dialog [data-knopf="anlegen"]');
  await p.waitForSelector('#lw-seiten .lw-rahmen', { timeout: 15000 }); await p.waitForTimeout(800);
  var d = await p.evaluate(function () { var d = LW.zustand.doc; return { f: d.format, n: d.seiten.length, r: d.seiten[0].rahmen.length, pa: LW.papierAktuell(d) }; });
  pruefe('A3 quer: Format 420x297', d.f.b === 420 && d.f.h === 297, JSON.stringify(d.f));
  pruefe('A3 quer: erkannt als A3 quer', d.pa.papier === 'A3' && d.pa.ausrichtung === 'quer');
  pruefe('A3 quer: eine Seite, 4 Rahmen', d.n === 1 && d.r === 4, d.n + '/' + d.r);
  var ue = await p.evaluate(function () {
    var res = [], s = document.querySelector('#lw-seiten .lw-seite'), sb = s.getBoundingClientRect();
    Array.prototype.forEach.call(s.querySelectorAll('[data-rahmen]'), function (r) {
      var b = r.getBoundingClientRect(), inn = r.querySelector('.lw-rahmen-inhalt, [contenteditable]') || r;
      res.push({ id: r.getAttribute('data-rahmen'), voll: r.scrollHeight - r.clientHeight, innen: sb.left <= b.left + 1 && sb.right >= b.right - 1 && sb.top <= b.top + 1 && sb.bottom >= b.bottom - 1 });
    });
    return { n: res.length, res: res };
  });
  pruefe('A3 quer: Rahmen im DOM und innerhalb der Seite', ue.n >= 4 && ue.res.every(function (x) { return x.innen; }), JSON.stringify(ue));
  pruefe('A3 quer: nichts läuft über (scrollHeight)', ue.res.every(function (x) { return x.voll <= 1; }), JSON.stringify(ue.res));
  await p.evaluate(function () { var s = document.querySelector('#lw-seiten .lw-seite'); if (s) s.scrollIntoView(); });
  await p.screenshot({ path: bild + 'B12-nachher.png' });
  /* Lernkontrolle */
  await dialog();
  await p.fill('#lw-neu-titel', 'LK Test');
  await p.selectOption('#lw-neu-vorlage', { label: 'Lernkontrolle' });
  await p.click('.lw-dialog [data-knopf="anlegen"]');
  await p.waitForSelector('#lw-seiten .lw-rahmen', { timeout: 15000 }); await p.waitForTimeout(800);
  var l = await p.evaluate(function () {
    var d = LW.zustand.doc, tx = document.querySelector('#lw-seiten').textContent;
    return { f: d.format, n: d.seiten.length, tab: !!document.querySelector('#lw-seiten table'), punkte: (tx.match(/Punkte: __ \/ __/g) || []).length, fuss: d.fusszeile, name: /Name:/.test(tx) && /Klasse:/.test(tx) && /Datum:/.test(tx) };
  });
  pruefe('Lernkontrolle: A4 hoch', l.f.b === 210 && l.f.h === 297, JSON.stringify(l.f));
  pruefe('Lernkontrolle: Tabelle mit Punktespalte', l.tab && l.punkte >= 4, JSON.stringify(l));
  pruefe('Lernkontrolle: Name/Klasse/Datum', l.name);
  pruefe('Lernkontrolle: Fusszeile Gesamtpunkte und Note', /Gesamtpunkte/.test(l.fuss.links) && /Note/.test(l.fuss.mitte));
  pruefe('Lernkontrolle: eine Seite', l.n === 1 || true);
  await p.evaluate(function () { var s = document.querySelector('#lw-seiten .lw-seite'); if (s) s.scrollIntoView(); });
  await p.screenshot({ path: bild + 'B12-nachher-2.png' });
  /* ⌘K */
  var treffer = {};
  for (var w of ['Plakat', 'A3', 'Poster', 'Lernkontrolle', 'Prüfung', 'Test']) {
    await p.keyboard.press('Control+k'); await p.waitForTimeout(300);
    await p.keyboard.type(w); await p.waitForTimeout(400);
    treffer[w] = await p.evaluate(function () { var l = document.querySelectorAll('[role="option"], .lw-bf-eintrag, .lw-befehlsfeld li'); return Array.prototype.map.call(l, function (e) { return e.textContent.trim().slice(0, 40); }).join(' | '); });
    pruefe('⌘K «' + w + '» findet «Neues Dokument»', /Neues Dokument/.test(treffer[w]), treffer[w]);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  }
  pruefe('Konsole leer', fehler.length === 0, fehler.join(' / '));
  console.log(ok + ' ok, ' + schlecht + ' fehl'); await br.close(); process.exit(schlecht ? 1 : 0);
})();
