'use strict';
/* Kleine CDP-Bibliothek (Node 22, eingebautes WebSocket, keine Pakete) */
var fs = require('fs'), http = require('http'), cp = require('child_process');
function schlafe(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function httpHol(port, methode, pfad) {
  return new Promise(function (res, rej) {
    var rq = http.request({ host: '127.0.0.1', port: port, path: pfad, method: methode }, function (a) { var t = ''; a.setEncoding('utf8'); a.on('data', function (c) { t += c; }); a.on('end', function () { res(t); }); });
    rq.on('error', rej); rq.end();
  });
}
async function verbinde(url) {
  var ws = new WebSocket(url);
  await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', function () { rej(new Error('WebSocket')); }); });
  var nr = 0, offen = {}, hoerer = [];
  ws.addEventListener('message', function (ev) {
    var m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
    if (m.id && offen[m.id]) { var o = offen[m.id]; delete offen[m.id]; if (m.error) o.rej(new Error(m.error.message + ' (' + o.methode + ')')); else o.res(m.result); }
    else if (m.method) hoerer.forEach(function (h) { h(m); });
  });
  return {
    cdp: function (methode, params, sessionId) { return new Promise(function (res, rej) { var id = ++nr; offen[id] = { res: res, rej: rej, methode: methode }; var o = { id: id, method: methode, params: params || {} }; if (sessionId) o.sessionId = sessionId; ws.send(JSON.stringify(o)); }); },
    hoere: function (f) { hoerer.push(f); }, zu: function () { try { ws.close(); } catch (e) {} }
  };
}
async function starte(profil, port) {
  fs.mkdirSync(profil, { recursive: true });
  var args = ['--headless=new', '--no-sandbox', '--use-mock-keychain', '--password-store=basic', '--user-data-dir=' + profil, '--remote-debugging-port=' + port,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', 'about:blank'];
  var kind = cp.spawn('/usr/bin/google-chrome', args, { stdio: 'ignore', detached: true });
  var t0 = Date.now(), info = null;
  while (!info) {
    if (Date.now() - t0 > 30000) throw new Error('Chrome startet nicht');
    try { var l = JSON.parse(await httpHol(port, 'GET', '/json/list')).filter(function (x) { return x.type === 'page'; }); if (l[0]) info = l[0]; } catch (e) { /* noch nicht */ }
    if (!info) await schlafe(100);
  }
  var seite = await verbinde(info.webSocketDebuggerUrl);
  var v = JSON.parse(await httpHol(port, 'GET', '/json/version'));
  var browser = await verbinde(v.webSocketDebuggerUrl);
  function ende() {
    seite.zu(); browser.zu();
    try { process.kill(-kind.pid, 'SIGKILL'); } catch (e) { try { kind.kill('SIGKILL'); } catch (e2) {} }
  }
  return { seite: seite, browser: browser, ende: ende, version: v.Browser };
}
module.exports = { starte: starte, schlafe: schlafe };
