/* test-m03-import-geoeffnet.js (M-03 M7-Rest): Word- und HTML-Import melden «übernommen» nur, wenn das Dokument auch aufging
   (wie PowerPoint, 46-import-pptx.js). Sonst: «liegt in der Bibliothek. Öffnen ging nicht». Der Bericht erscheint dann nicht.
   Teil 1 (ohne Browser): W.meldung / H.meldung.  Teil 2 (echtes Chrome, gebaute neu/index.html): H.ausText mit LW.oeffne-Attrappe
   (null = Wechsel abgebrochen) liefert geoeffnet false/true; das angelegte Dokument wird danach gelöscht.
   NICHT geprüft: Word-Datei lesen (braucht mammoth/Datei), nur die Meldelogik. Aufruf: python3 -I bauen.py && node material-bau/werkzeug/test-m03-import-geoeffnet.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os'), cp = require('child_process'), http = require('http');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function schlafe(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function httpHol(port, p) { return new Promise(function (res, rej) { var rq = http.request({ host: '127.0.0.1', port: port, path: p, method: 'GET' }, function (a) { var t = ''; a.setEncoding('utf8'); a.on('data', function (c) { t += c; }); a.on('end', function () { res(t); }); }); rq.on('error', rej); rq.end(); }); }
function findeChrome() {
  var l = [process.env.LW_CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'].filter(Boolean);
  for (var i = 0; i < l.length; i++) try { if (fs.statSync(l[i]).isFile()) return l[i]; } catch (e) { /* weiter */ }
  return null;
}
/* ---- Teil 1: Meldelogik ohne Browser ---- */
function lade(datei, extra) {
  var k = { console: { log: console.log, warn: function () {}, error: function () {} }, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, Error: Error, Promise: Promise, TextDecoder: TextDecoder, TextEncoder: TextEncoder,
    document: { createElement: function () { return { content: { textContent: '' } }; }, head: { appendChild: function () {} } }, navigator: {}, setTimeout: setTimeout, clearTimeout: clearTimeout };
  k.window = k; vm.createContext(k);
  ['00-kern.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8'), k, { filename: f }); });
  k.LW.ui.el = function () { return {}; }; k.LW.befehl = k.LW.befehl || function () {}; k.LW.funktionEcht = k.LW.funktionEcht || function () {};
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', datei), 'utf8'), k, { filename: datei });
  return k.LW;
}
var W = lade('44-import-word.js').wordImport, H = lade('48-import-html.js').importHtml;
[['Word', W, 'Word-Datei übernommen: a.docx', 'a.docx'], ['HTML', H, 'HTML-Datei übernommen: a.html', 'a.html']].forEach(function (z) {
  var M = z[1].meldung;
  pruefe(z[0] + ': meldung vorhanden', typeof M === 'function');
  if (typeof M !== 'function') return;
  gleich(z[0] + ' geöffnet: übernommen + Bericht', M({ geoeffnet: true }, z[3]), { text: z[2], art: 'ok', zeigeBericht: true });
  gleich(z[0] + ' Öffnen nicht verlangt (undefined): übernommen', M({}, z[3]).art, 'ok');
  gleich(z[0] + ' Wechsel abgebrochen: Hinweis statt «übernommen», kein Bericht', M({ geoeffnet: false }, z[3]), { text: '«' + z[3] + '» liegt in der Bibliothek. Öffnen ging nicht, siehe Meldung.', art: 'hinweis', zeigeBericht: false });
});
/* ---- Teil 2: echtes Chrome ---- */
async function lauf() {
  var exe = findeChrome();
  if (!exe) { console.log('ROT: nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)'); process.exit(1); }
  var eigen = !process.env.LW_PROFIL, dir = eigen ? fs.mkdtempSync(path.join(os.tmpdir(), 'lw-m01-')) : process.env.LW_PROFIL, port0 = parseInt(process.env.LW_CDP_PORT || '0', 10) || 0;
  if (!eigen) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  var kind = cp.spawn(exe, ['--headless=new', '--remote-debugging-port=' + port0, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--use-mock-keychain', '--password-store=basic', 'about:blank'], { stdio: 'ignore', detached: true });
  var ws = null;
  function zu() { try { if (ws) ws.close(); } catch (e) { /* egal */ } try { process.kill(-kind.pid, 'SIGKILL'); } catch (e) { try { kind.kill('SIGKILL'); } catch (e2) { /* weg */ } } if (eigen) try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* egal */ } }
  process.on('exit', zu);
  var port = 0, t0 = Date.now();
  while (!port) {
    if (Date.now() - t0 > 20000) throw new Error('DevToolsActivePort nach 20 s nicht da');
    try { port = parseInt(fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10) || 0; } catch (e) { /* noch nicht */ }
    if (!port && port0) { try { await httpHol(port0, '/json/version'); port = port0; } catch (e) { /* noch nicht */ } }
    if (!port) await schlafe(25);
  }
  var info = null;
  for (var v = 0; v < 80 && !info; v++) { try { info = JSON.parse(await httpHol(port, '/json/list')).filter(function (x) { return x.type === 'page'; })[0]; } catch (e) { /* noch nicht */ } if (!info) await schlafe(100); }
  ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', function () { rej(new Error('WebSocket gescheitert')); }); });
  var nr = 0, offen = {};
  ws.addEventListener('message', function (ev) { var m = JSON.parse(String(ev.data)); if (m.id && offen[m.id]) { var o = offen[m.id]; delete offen[m.id]; if (m.error) o.rej(new Error(m.error.message)); else o.res(m.result); } });
  var cdp = function (m, p) { return new Promise(function (res, rej) { var id = ++nr; offen[id] = { res: res, rej: rej }; ws.send(JSON.stringify({ id: id, method: m, params: p || {} })); }); };
  var aus = async function (x) { var r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('Browser: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text)); return r.result.value; };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Page.navigate', { url: 'file://' + path.join(P, 'neu', 'index.html') });
  var bereit = false;
  for (var i = 0; i < 400 && !bereit; i++) { await schlafe(100); try { bereit = await aus('!!(window.LW&&LW.hoOriginal&&LW.htmlDossier&&LW.app&&LW.app.da&&document.readyState==="complete")'); } catch (e) { /* noch nicht */ } }
  if (!bereit) { console.log('ROT: nicht gemessen – Werkzeug lud nicht'); process.exit(1); }
  /* Attrappen einsetzen; liefert, wie oft speichern() aufgerufen wurde, und ob beforeunload verhindert wurde */
  async function probe(app, ungesp, ereignis) {
    return aus('(async function(){var LW=window.LW,n={o:0,d:0};' +
      'LW.app.da=function(){return ' + app + '};' +
      'LW.hoOriginal.ungespeichert=function(){return ' + ungesp + '};LW.hoOriginal.speichern=function(){n.o++;return Promise.resolve(true)};' +
      'LW.htmlDossier.ungespeichert=function(){return ' + ungesp + '};LW.htmlDossier.speichern=function(){n.d++;return Promise.resolve(true)};' +
      'var verhindert=false;' +
      ereignis +
      ';await new Promise(function(r){setTimeout(r,50)});return {o:n.o,d:n.d,verhindert:verhindert}})()');
  }
  async function ausText(oeffneErgebnis) {
    return aus('(async function(){var LW=window.LW,alt=LW.oeffne;LW.oeffne=function(){return Promise.resolve(' + oeffneErgebnis + ')};' +
      'try{var r=await LW.importHtml.ausText("<!DOCTYPE html><html><head><title>M7</title></head><body><section class=\\"page\\"><p>Test</p></section></body></html>","m7.html");' +
      'try{await LW.ablage.loeschen(r.docId)}catch(e){}return {geoeffnet:r.geoeffnet,docId:!!r.docId}}finally{LW.oeffne=alt}})()');
  }
  var r = await ausText('null');
  gleich('B1 Wechsel abgebrochen (LW.oeffne liefert null): geoeffnet false', r, { geoeffnet: false, docId: true });
  r = await ausText('{id:"x"}');
  gleich('B2 Dokument geöffnet: geoeffnet true', r, { geoeffnet: true, docId: true });
  console.log((fehler ? 'FEHLER ' : 'OK ') + ok + ' bestanden, ' + fehler + ' Fehler');
  zu(); process.exit(fehler ? 1 : 0);
}
lauf().catch(function (e) { console.log('ROT: ' + e.message); process.exit(1); });
