/* Browser-Test (Task 7.1, aenderungen/html-original/BAUPLAN.md, D2/D3, M27): Öffnen einer HTML-Datei über den Dialog «HTML-Datei übernehmen».
   Kein playwright, keine Pakete: Chrome per Pfad (LW_CHROME oder macOS/Linux-Standard) mit --headless=new, gesteuert über CDP (WebSocket, Node 22),
   dieselbe Bauart wie material-bau/werkzeug/test-ho-umbruch-echt.js. Das gebaute Werkzeug (neu/) liefert der Test selbst über einen kleinen http-Server aus:
   vorher «sh pruefen.sh». Aufruf: node werkzeuge/q01/browser-ho.js     (kein Chrome: «ROT: nicht gemessen», Exitcode 1)
   Geprüft:
     A  Probe c-feste-seiten.html (keine Lernpfad-Datei): Dialog erscheint; genau ein Hauptknopf, und der heisst «Original bearbeiten»; kein Knopf «Original 1:1»;
        kein Wort «1:1» im Dialog; «In Bausteine umwandeln» bleibt; Klick auf Hauptknopf: Hülle öffnet (LW.hoOriginal.huelle()), Quelle = Datei.
        Text ändern, Rückgängig: Quelle wieder byte-gleich zur Datei; Änderung selbst war sichtbar (Gegenprobe, dass der Test etwas misst).
     B  Probe a-lernpfad.html (Lernpfad): Dialog mit «Bearbeitbar übernehmen», «Frei gestalten», «In Bausteine umwandeln»; Hauptknopf weiter «Original bearbeiten».
     C  Ohne LW.hoOriginal (M27, D2): Dialog erscheint trotzdem, genau ein Hauptknopf, nicht «Abbrechen»; bei Lernpfad-Datei ist es einer der übrigen Knöpfe. */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..'), PROBEN = path.join(P, 'material-bau', 'werkzeug', 'ho-proben'), NEU = path.join(P, 'neu');
var ok = 0, fehl = 0;
function pruefe(name, bed, info) { if (bed) ok++; else fehl++; console.log((bed ? '  ok   ' : '  FEHL ') + name + (!bed && info !== undefined ? '  ' + JSON.stringify(info) : '')); }
function schlafe(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function gibtDatei(p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }
function findeChrome() {
  var l = [];
  if (process.env.LW_CHROME) l.push(process.env.LW_CHROME);
  l.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium');
  ['google-chrome', 'chromium', 'chromium-browser'].forEach(function (n) { (process.env.PATH || '').split(path.delimiter).filter(Boolean).forEach(function (d) { l.push(path.join(d, n)); }); });
  for (var i = 0; i < l.length; i++) if (gibtDatei(l[i])) return l[i];
  return null;
}
function httpHol(port, methode, pfad) {
  return new Promise(function (res, rej) {
    var rq = http.request({ host: '127.0.0.1', port: port, path: pfad, method: methode }, function (a) { var t = ''; a.setEncoding('utf8'); a.on('data', function (c) { t += c; }); a.on('end', function () { res(t); }); });
    rq.on('error', rej); rq.end();
  });
}
var TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png' };
function starteServer() {
  return new Promise(function (res) {
    var s = http.createServer(function (rq, rs) {
      var p = decodeURIComponent(rq.url.split('?')[0]); if (p === '/') p = '/index.html';
      var f = path.join(NEU, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
      if (f.indexOf(NEU) !== 0 || !gibtDatei(f)) { rs.writeHead(404); rs.end('nein'); return; }
      rs.writeHead(200, { 'Content-Type': TYPEN[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); rs.end(fs.readFileSync(f));
    });
    s.listen(0, '127.0.0.1', function () { res({ s: s, port: s.address().port }); });
  });
}
async function starteBrowser(exe, url) {
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lw-ho-chrome-')), kind = null, ws = null, fertig = false;
  function raeume() {
    if (fertig) return; fertig = true;
    try { if (ws) ws.close(); } catch (e) { /* egal */ }
    if (kind && kind.pid) { try { process.kill(-kind.pid, 'SIGKILL'); } catch (e) { try { kind.kill('SIGKILL'); } catch (e2) { /* weg */ } } }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* egal */ }
  }
  process.on('exit', raeume);
  try {
    var args = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--use-mock-keychain', '--password-store=basic', 'about:blank'];
    if (process.platform === 'linux' && process.getuid && process.getuid() === 0) args.splice(1, 0, '--no-sandbox');
    var ende = null, fehlerStart = null;
    kind = cp.spawn(exe, args, { stdio: 'ignore', detached: true });
    kind.on('exit', function (c) { ende = 'Chrome beendet (Code ' + c + ')'; });
    kind.on('error', function (e) { fehlerStart = 'Start fehlgeschlagen: ' + e.message; });
    var port = 0, t1 = Date.now();
    while (!port) {
      if (fehlerStart || ende) throw new Error(fehlerStart || ende);
      if (Date.now() - t1 > 20000) throw new Error('DevToolsActivePort nach 20 s nicht da');
      try { port = parseInt(fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10) || 0; } catch (e) { /* noch nicht da */ }
      if (!port) await schlafe(25);
    }
    var info; try { info = JSON.parse(await httpHol(port, 'PUT', '/json/new?about:blank')); } catch (e) { info = null; }
    if (!info || !info.webSocketDebuggerUrl) info = JSON.parse(await httpHol(port, 'GET', '/json/list')).filter(function (x) { return x.type === 'page'; })[0];
    if (!info) throw new Error('kein Seitenziel gefunden');
    ws = new WebSocket(info.webSocketDebuggerUrl);
    await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', function () { rej(new Error('WebSocket gescheitert')); }); });
    var nr = 0, offen = {};
    ws.addEventListener('message', function (ev) {
      var m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
      if (m.id && offen[m.id]) { var o = offen[m.id]; delete offen[m.id]; if (m.error) o.rej(new Error(m.error.message + ' (' + o.methode + ')')); else o.res(m.result); }
    });
    var cdp = function (methode, params) { return new Promise(function (res, rej) { var id = ++nr; offen[id] = { res: res, rej: rej, methode: methode }; ws.send(JSON.stringify({ id: id, method: methode, params: params || {} })); }); };
    async function auswerte(ausdruck) {
      var r = await cdp('Runtime.evaluate', { expression: ausdruck, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('Fehler im Browser: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
      return r.result.value;
    }
    await cdp('Page.enable'); await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp('Page.navigate', { url: url });
    return { auswerte: auswerte, schliesse: raeume };
  } catch (e) { raeume(); throw e; }
}

/* Im Browser: Datei wählen wie ein Mensch (die Eingabe von waehle() abfangen, Datei setzen, change auslösen), Dialog beschreiben. */
function waehleDatei(name, text, ohneOriginal) {
  return '(async function () {' +
    'var warte = function (f, ms) { return new Promise(function (r) { var t0 = Date.now(); (function w() { var v = f(); if (v || Date.now() - t0 > (ms || 8000)) r(v); else setTimeout(w, 25); })(); }); };' +
    'await warte(function () { return window.LW && LW.befehle && LW.befehle["import.html"] && LW.hoOriginal; }, 20000);' +
    (ohneOriginal ? 'window.__hoSicher = LW.hoOriginal; LW.hoOriginal = undefined;' : '') +
    'var inhalt = ' + (Array.isArray(text) ? 'new Uint8Array(' + JSON.stringify(text) + ')' : JSON.stringify(text)) + ';' +
    /* nacht-gesamt: seit 35n (nacht-speichern) öffnet waehle() in Chrome den Dateidialog (showOpenFilePicker) statt input type=file.
       Dann wird der Dialog wie von einem Menschen beantwortet: mit einem echten FileSystemFileHandle (OPFS) der Datei. Sonst wie bisher die Eingabe abfangen. */
    'var weg = null;' +
    'if (LW.hoWeb && LW.hoWeb.moeglich && LW.hoWeb.moeglich()) {' +
    '  var wurzel = await navigator.storage.getDirectory(); var fh = await wurzel.getFileHandle(' + JSON.stringify(name) + ', { create: true }); var sch = await fh.createWritable(); await sch.write(inhalt); await sch.close();' +
    '  var altP = window.showOpenFilePicker; window.showOpenFilePicker = function () { weg = "dateidialog"; window.showOpenFilePicker = altP; return Promise.resolve([fh]); };' +
    '  LW.fuehreAus("import.html");' +
    '  if (!weg) return { fehler: "Dateidialog nicht aufgerufen" };' +
    '} else {' +
    '  var ein = null, alt = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.type === "file") { ein = this; return; } return alt.apply(this, arguments); };' +
    '  LW.fuehreAus("import.html"); await warte(function () { return ein; }, 3000); HTMLInputElement.prototype.click = alt;' +   // nacht-par-k: Eingabe kommt erst nach dem abgelehnten showOpenFilePicker
    '  if (!ein) return { fehler: "keine Dateieingabe" };' +
    '  weg = "eingabe"; var dt = new DataTransfer(); dt.items.add(new File([inhalt],' + JSON.stringify(name) + ', { type: "text/html" })); ein.files = dt.files; ein.dispatchEvent(new Event("change"));' +
    '}' +
    'var d = await warte(function () { return document.querySelector("#lw-dialoge .lw-dialog"); });' +
    'if (!d) return { dialog: false, weg: weg };' +
    'var kn = Array.prototype.map.call(d.querySelectorAll(".lw-dialog-fuss button"), function (b) { return { text: b.textContent.trim(), id: b.getAttribute("data-knopf"), haupt: /lw-knopf--haupt/.test(b.className) }; });' +
    'return { weg: weg, dialog: true, titel: d.querySelector("h2").textContent, knoepfe: kn, text: d.querySelector(".lw-dialog-inhalt").textContent };' +
  '})()';
}
var KLICK = 'document.querySelector("#lw-dialoge .lw-dialog-fuss button.lw-knopf--haupt").click(); 1';
var DIALOG_WEG = '(async function () { var a = document.querySelector("#lw-dialoge .lw-dialog-fuss button"); if (a) a.click(); await new Promise(function (r) { setTimeout(r, 300); }); })(); if (window.__hoSicher) { LW.hoOriginal = window.__hoSicher; window.__hoSicher = null; } 1';

(async function () {
  if (!gibtDatei(path.join(NEU, 'index.html'))) { console.log('ROT: nicht gemessen – neu/index.html fehlt (vorher sh pruefen.sh)'); process.exit(1); }
  var exe = findeChrome();
  if (!exe) { console.log('ROT: nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)'); process.exit(1); }
  var srv = await starteServer(), b;
  try {
    b = await starteBrowser(exe, 'http://127.0.0.1:' + srv.port + '/index.html');
    var A = fs.readFileSync(path.join(PROBEN, 'c-feste-seiten.html'), 'utf8'), L = fs.readFileSync(path.join(PROBEN, 'a-lernpfad.html'), 'utf8');
    var d, namen;

    /* A: Datei ohne Lernpfad */
    d = await b.auswerte(waehleDatei('c-feste-seiten.html', A));
    pruefe('A Dialog erscheint', d.dialog === true, d);
    pruefe('A Datei über den Dateidialog (35n, showOpenFilePicker) gewählt', d.weg === 'dateidialog', d.weg);   // nacht-gesamt
    if (d.dialog) {
      namen = d.knoepfe.map(function (k) { return k.text; });
      var haupt = d.knoepfe.filter(function (k) { return k.haupt; });
      pruefe('A genau ein Hauptknopf', haupt.length === 1, d.knoepfe);
      pruefe('A Hauptknopf = «Original bearbeiten»', haupt.length === 1 && haupt[0].text === 'Original bearbeiten', haupt);
      pruefe('A kein Knopf «Original 1:1»', !namen.some(function (t) { return /1:1/.test(t); }), namen);
      pruefe('A im Erklärtext kein «1:1»', !/1:1/.test(d.titel + ' ' + d.text), d.text);
      pruefe('A «In Bausteine umwandeln» bleibt', namen.indexOf('In Bausteine umwandeln') >= 0, namen);
      pruefe('A «Abbrechen» bleibt', namen.indexOf('Abbrechen') >= 0, namen);
    }
    await b.auswerte(KLICK);
    var st = await b.auswerte('(async function () { var t0 = Date.now(); while (Date.now() - t0 < 15000 && !(LW.hoOriginal.offen() && LW.hoOriginal.huelle())) await new Promise(function (r) { setTimeout(r, 50); }); var o = LW.hoOriginal; return { offen: !!o.offen(), huelle: !!o.huelle(), quelle: o.quelle() }; })()');
    pruefe('A Hülle öffnet', st.offen && st.huelle, { offen: st.offen, huelle: st.huelle });
    pruefe('A Quelle = Datei (Auslieferung byte-gleich)', st.quelle === A, { laenge: st.quelle && st.quelle.length, soll: A.length });
    /* Text ändern, Rückgängig */
    var r = await b.auswerte('(async function () { var o = LW.hoOriginal, q = o.quelle(), m = />([A-Za-zÄÖÜäöü][^<>&]{4,})</.exec(q); if (!m) return { fehler: "kein Text" };' +
      'var neu = q.slice(0, m.index + 1) + "GEAENDERT-XYZ" + q.slice(m.index + 1 + m[1].length);' +
      'var gut = o.aendere("Text ändern", neu, { ansicht: "struktur" }); var geaendert = o.quelle() === neu && o.ungespeichert();' +
      'o.rueckgaengig(); var t0 = Date.now(); while (Date.now() - t0 < 8000 && o.quelle() === neu) await new Promise(function (r) { setTimeout(r, 25); });' +
      'return { gut: gut, geaendert: geaendert, danach: o.quelle() }; })()');
    pruefe('A Änderung wirkt (Gegenprobe)', r.gut === true && r.geaendert === true, r);
    pruefe('A nach Rückgängig: Quelle byte-gleich zur Datei', r.danach === A, { laenge: r.danach && r.danach.length, soll: A.length });
    await b.auswerte('LW.hoOriginal.wegnehmen(); 1'); await b.auswerte(DIALOG_WEG);

    /* B: Lernpfad-Datei */
    d = await b.auswerte(waehleDatei('a-lernpfad.html', L));
    pruefe('B Dialog erscheint', d.dialog === true, d);
    if (d.dialog) {
      namen = d.knoepfe.map(function (k) { return k.text; });
      var hB = d.knoepfe.filter(function (k) { return k.haupt; });
      pruefe('B Hauptknopf = «Original bearbeiten»', hB.length === 1 && hB[0].text === 'Original bearbeiten', hB);
      pruefe('B kein «Original 1:1»', !namen.some(function (t) { return /1:1/.test(t); }) && !/1:1/.test(d.text), namen);
      ['In Bausteine umwandeln', 'Bearbeitbar übernehmen', 'Frei gestalten'].forEach(function (t) { pruefe('B Knopf «' + t + '» bleibt', namen.indexOf(t) >= 0, namen); });
    }
    await b.auswerte(DIALOG_WEG);

    /* C: Rückfall ohne hoOriginal – Dialog trotzdem, ein Hauptknopf, nicht «Abbrechen» */
    d = await b.auswerte(waehleDatei('c-feste-seiten.html', A, true));
    pruefe('C ohne Original: Dialog erscheint trotzdem (D2)', d.dialog === true, d);
    if (d.dialog) {
      var hC = d.knoepfe.filter(function (k) { return k.haupt; });
      pruefe('C genau ein Hauptknopf, nicht «Abbrechen»', hC.length === 1 && hC[0].text !== 'Abbrechen', d.knoepfe);
    }
    await b.auswerte(DIALOG_WEG);
    d = await b.auswerte(waehleDatei('a-lernpfad.html', L, true));
    if (d.dialog) {
      var hD = d.knoepfe.filter(function (k) { return k.haupt; });
      pruefe('C Lernpfad ohne Original: ein Hauptknopf, nicht «Abbrechen», kein «Original bearbeiten»', hD.length === 1 && hD[0].text !== 'Abbrechen' && !d.knoepfe.some(function (k) { return k.text === 'Original bearbeiten'; }), d.knoepfe);
    } else pruefe('C Lernpfad ohne Original: Dialog erscheint', false, d);
    await b.auswerte(DIALOG_WEG);

    /* E: windows-1252-Datei – Dialog sagt, dass «Original bearbeiten» windows-1252 bleibt (Entscheid David 03.12.2026) */
    /* Bytes: ü = 0xFC, € = 0x80 (windows-1252), also kein gültiges UTF-8 */
    var W = [].concat(Array.from(Buffer.from('<!DOCTYPE html><html><head><meta charset="windows-1252"><title>w</title></head><body><p>Gr', 'ascii')), [0xFC], Array.from(Buffer.from('sse ', 'ascii')), [0x80], Array.from(Buffer.from('</p></body></html>', 'ascii')));
    d = await b.auswerte(waehleDatei('w1252.html', W));
    pruefe('E windows-1252: Dialog erscheint', d.dialog === true, d);
    if (d.dialog) {
      pruefe('E Hinweis: bleibt windows-1252', /wieder als windows-1252/.test(d.text), d.text);
      pruefe('E kein alter Satz «wird sie UTF-8»', !/wird sie UTF-8/.test(d.text), d.text);
    }
  } catch (e) {
    fehl++; console.log('  FEHL Lauf abgebrochen: ' + (e && e.message));
  } finally {
    if (b) b.schliesse();
    srv.s.close();
  }
  console.log((fehl ? 'ROT: ' : 'GRÜN: ') + ok + ' Prüfungen ok, ' + fehl + ' Fehler');
  process.exit(fehl ? 1 : 0);
})();
