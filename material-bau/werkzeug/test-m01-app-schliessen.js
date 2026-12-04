/* test-m01-app-schliessen.js (M-01 a): In der Mac-App speichert das Verstecken/Schliessen des Fensters ungespeicherte Änderungen von
   HTML-Original (LW.hoOriginal) und Original 1:1 (LW.htmlDossier) automatisch, ohne Dialog (pagehide, visibilitychange, beforeunload).
   Im Browser bleibt die Rückfrage (beforeunload verhindert), nichts wird still gespeichert.
   Misst im ECHTEN Chrome (headless, CDP) mit der gebauten neu/index.html; Attrappen: LW.app.da, ungespeichert, speichern.
   Aufruf: python3 -I bauen.py && node material-bau/werkzeug/test-m01-app-schliessen.js   Umgebung: LW_CHROME, LW_CDP_PORT, LW_PROFIL
   Kein Browser: «ROT: nicht gemessen», Exit 1. */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), http = require('http');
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
  var PAGEHIDE = 'window.dispatchEvent(new Event("pagehide"))';
  var VERSTECKT = 'Object.defineProperty(document,"visibilityState",{configurable:true,get:function(){return "hidden"}});document.dispatchEvent(new Event("visibilitychange"));delete document.visibilityState';
  var VORHER = 'var e=new Event("beforeunload",{cancelable:true});window.dispatchEvent(e);verhindert=e.defaultPrevented';

  var r = await probe('true', 'true', PAGEHIDE);
  gleich('A1 App, ungespeichert, pagehide: beide speichern genau einmal', [r.o, r.d], [1, 1]);
  r = await probe('true', 'true', VERSTECKT);
  gleich('A2 App, ungespeichert, Fenster versteckt: beide speichern genau einmal', [r.o, r.d], [1, 1]);
  r = await probe('true', 'true', VORHER);
  gleich('A3 App, ungespeichert, beforeunload: beide speichern, keine Rückfrage', [r.o, r.d, r.verhindert], [1, 1, false]);
  r = await probe('true', 'false', PAGEHIDE + ';' + VERSTECKT);
  gleich('B1 App, nichts geändert: nichts gespeichert', [r.o, r.d], [0, 0]);
  r = await probe('false', 'true', PAGEHIDE + ';' + VERSTECKT);
  gleich('C1 Browser, ungespeichert, pagehide/versteckt: nicht still gespeichert', [r.o, r.d], [0, 0]);
  r = await probe('false', 'true', VORHER);
  gleich('C2 Browser, ungespeichert, beforeunload: Rückfrage bleibt, nichts gespeichert', [r.o, r.d, r.verhindert], [0, 0, true]);
  r = await probe('false', 'false', VORHER);
  gleich('C3 Browser, nichts geändert: keine Rückfrage', [r.o, r.d, r.verhindert], [0, 0, false]);
  /* M-01 a, Entscheid David 04.12.: beim Schliessen auch beim allerersten Mal direkt in die Originaldatei, ohne «Originaldatei ersetzen?» */
  r = await aus('(async function(){var LW=window.LW,arg=[];LW.app.da=function(){return true};' +
    'LW.hoOriginal.ungespeichert=function(){return true};LW.hoOriginal.speichern=function(o){arg.push(o);return Promise.resolve(true)};' +
    'LW.htmlDossier.ungespeichert=function(){return false};' +
    'window.dispatchEvent(new Event("pagehide"));await new Promise(function(r){setTimeout(r,50)});return arg})()');
  gleich('D1 App schliesst: HTML-Original speichert still', r, [{ still: true }]);
  r = await aus('(async function(){var LW=window.LW,ui=LW.ui,alt=ui.frage,n=0;ui.frage=function(){n++;return Promise.resolve(false)};' +
    'try{var f=LW.hoOriginal.ersetzenErlaubt;if(typeof f!=="function")return "fehlt";' +
    'var d1={dateiPfad:"/x.html"},a=await f(d1,true);var d2={dateiPfad:"/y.html"},b=await f(d2,false);var d3={dateiPfad:"/z.html",dateiErlaubt:true},c=await f(d3,false);' +
    'return {still:a,stillFragen:0,ohne:b,erlaubt:c,fragen:n,merkt:!!d1.dateiErlaubt}}finally{ui.frage=alt}})()');
  gleich('D2 still: ohne Frage ersetzen und merken; ohne still: Frage bleibt', r, { still: true, stillFragen: 0, ohne: false, erlaubt: true, fragen: 1, merkt: true });
  console.log((fehler ? 'FEHLER ' : 'OK ') + ok + ' bestanden, ' + fehler + ' Fehler');
  zu(); process.exit(fehler ? 1 : 0);
}
lauf().catch(function (e) { console.log('ROT: ' + e.message); process.exit(1); });
