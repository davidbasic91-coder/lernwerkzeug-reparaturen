/* test-m09-ebenen-gesperrt.js (M-09 Nr 2): Die Ebenen-Knöpfe (Ganz nach vorn, Eine Ebene vor/zurück, Ganz nach hinten) sind wie Drehen, Löschen
   und Lage bei gesperrten Objekten gesperrt (Eintrag «sperrbar»); ihr Grund kommt aus LW.bandHilfen.sperrGrund. Ohne Sperre sind sie aktiv.
   Misst im ECHTEN Chrome mit der gebauten neu/index.html: Band-Daten LW.BAND_O.kontext durchsucht; sperrGrund mit einem gesperrten Rahmen
   (LW.objekte.gewaehlteRahmen ersetzt). Aufruf: python3 -I bauen.py && node material-bau/werkzeug/test-m09-ebenen-gesperrt.js
   NICHT geprüft: Klick auf den grauen Knopf in der echten Oberfläche (nur über die Daten und sperrGrund). */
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
  for (var i = 0; i < 400 && !bereit; i++) { await schlafe(100); try { bereit = await aus('!!(window.LW&&LW.BAND_O&&LW.BAND_O.kontext&&LW.bandHilfen&&LW.bandHilfen.sperrGrund&&document.readyState==="complete")'); } catch (e) { /* noch nicht */ } }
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
  /* alle Einträge mit Befehl (b) in den Kontextreitern einsammeln */
  var eintraege = await aus('(function(){var out=[];function geh(x,pfad){if(!x||typeof x!=="object")return;if(typeof x.b==="string"&&x.kurz){out.push({b:x.b,kurz:x.kurz,sperrbar:x.sperrbar||null});}' +
    'if(Array.isArray(x))x.forEach(function(y){geh(y)});else Object.keys(x).forEach(function(k){if(typeof x[k]==="object")geh(x[k])})}geh(LW.BAND_O.kontext);return out})()');
  function von(b) { return eintraege.filter(function (e) { return e.b === b; }); }
  ['objekt.vorn', 'objekt.vor', 'objekt.zurueck', 'objekt.hinten'].forEach(function (b) {
    var l = von(b);
    pruefe(b + ': kommt im Band vor', l.length >= 1);
    pruefe(b + ': jeder Eintrag ist bei gesperrtem Objekt gesperrt (sperrbar)', l.length >= 1 && l.every(function (e) { return !!e.sperrbar; }));
  });
  ['objekt.lage', 'ausrichten.drehen90', 'objekt.loeschen'].forEach(function (b) { pruefe('Vergleich ' + b + ' bleibt sperrbar', von(b).some(function (e) { return !!e.sperrbar; })); });
  gleich('Gegenprobe: «Duplizieren» bleibt auch bei Sperre bedienbar (nicht sperrbar)', von('objekt.duplizieren').every(function (e) { return !e.sperrbar; }), true);
  /* Verhalten: gesperrter Rahmen gewählt -> Grund; sonst keiner */
  var g = await aus('(function(){var alt=LW.objekte.gewaehlteRahmen;var t=LW.BAND_O.kontext&&null;var gef=null;(function geh(x){if(gef||!x||typeof x!=="object")return;if(x.b==="objekt.vorn"&&x.kurz){gef=x;return}Object.keys(x).forEach(function(k){geh(x[k])})})(LW.BAND_O.kontext);' +
    'LW.objekte.gewaehlteRahmen=function(){return [{gesperrt:true}]};var mit=LW.bandHilfen.sperrGrund(gef);LW.objekte.gewaehlteRahmen=function(){return [{gesperrt:false}]};var ohne=LW.bandHilfen.sperrGrund(gef);LW.objekte.gewaehlteRahmen=alt;return {mit:mit,ohne:ohne}})()');
  pruefe('Gesperrtes Objekt: «Ganz nach vorn» hat einen Grund (Text)', typeof g.mit === 'string' && /Gesperrt/.test(g.mit));
  gleich('Nicht gesperrt: kein Grund', g.ohne, null);
  console.log((fehler ? 'FEHLER ' : 'OK ') + ok + ' bestanden, ' + fehler + ' Fehler');
  zu(); process.exit(fehler ? 1 : 0);
}
lauf().catch(function (e) { console.log('ROT: ' + e.message); process.exit(1); });
