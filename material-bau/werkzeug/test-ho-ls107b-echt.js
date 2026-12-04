/* test-ho-ls107b-echt.js (Beleg zu S1b in test-ho-ls107b.js): im ECHTEN Browser (headless Chrome über CDP) zeigt sich, dass ein Knoten ohne Zuordnung (art x) nie im bearbeitbaren Element liegt:
   Doppelklick auf den v-Knoten: nur dieser steht in der Hülle (span, contenteditable), der x-Knoten daneben liegt ausserhalb; ein Doppelklick auf den x-Knoten wird mit Grund «erz» (Meldung des Werkzeugs) abgelehnt;
   die Quelle bleibt byte-gleich. Der gemischte Fall in flushKarte ist darum nicht erreichbar (Vorsicht-Prüfung, Reihenfolge in S1b).
   Aufruf: node material-bau/werkzeug/test-ho-ls107b-echt.js   Umgebung: LW_CHROME (Pfad), LW_CDP_PORT, LW_PROFIL. Kein Browser: «ROT: nicht gemessen», Exit 1. */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os'), cp = require('child_process'), http = require('http');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
['35b-ho-quelle.js', '35c-ho-bruecke.js', '35q-ho-erzeugt.js', '35o-ho-band.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8'), ctx); });
var Q = ctx.LW.hoQuelle, B = ctx.LW.hoBruecke, E = ctx.LW.hoErzeugt, R = ctx.LW.hoBand.rein;


/* Musterdatei: Skript wie in lernbegleiter-ls107 */
var SRC = '<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>Muster</title>\n<style>body{font:20px/1.5 sans-serif;margin:20px;width:700px}p{margin:8px 0}.auftrag{font-weight:400}</style></head>\n<body>\n' +
  '<main id="app"></main>\n<script>\n(function(){\n' +
  'function h(tag, attrs, ...kinder){ const e = document.createElement(tag); if(attrs) for(const [k,v] of Object.entries(attrs)){ if(v == null) continue; if(k === "html") e.innerHTML = v; else e.setAttribute(k, v); } for(const k of kinder){ if(k == null) continue; e.append(k); } return e; }\n' +
  'function knopf(text, klasse, onclick){ return h("button", {type:"button", class:klasse, onclick}, text); }\n' +
  'const app = document.getElementById("app");\n' +
  'const art1 = h("article", {id:"aufgabe-U1"}, h("p", {class:"auftrag"}, "Planen Sie eine Aktivität zielorientiert."), h("p", {class:"hinweis"}, "Ein Tipp hilft Ihnen weiter."), knopf("Antwort prüfen", "btn", null));\n' +
  'const zaehler = h("p", {class:"zaehler"}); const n = 2, m = 5; zaehler.textContent = "Alle Schritte gezeigt";\n' +
  'const rm = h("p", {class:"titel"}, `Fast. ${n} von ${m} stimmen.`);\n' +
  'app.append(art1, h("p", {class:"auftrag"}, "Zweiter Auftrag bleibt unfett."), zaehler, rm);\n' +
  '})();\n</script>\n</body></html>\n';

/* --- Browser (eigener kleiner CDP-Client, ohne Pakete) --- */
function gibtDatei(p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }
function findeChrome() {
  var l = [process.env.LW_CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'].filter(Boolean);
  ['google-chrome', 'chromium', 'chromium-browser'].forEach(function (n) { (process.env.PATH || '').split(path.delimiter).filter(Boolean).forEach(function (d) { l.push(path.join(d, n)); }); });
  for (var i = 0; i < l.length; i++) if (gibtDatei(l[i])) return l[i];
  return null;
}
function schlafe(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function httpHol(port, pfad) {
  return new Promise(function (res, rej) {
    var rq = http.request({ host: '127.0.0.1', port: port, path: pfad, method: 'GET' }, function (a) { var t = ''; a.setEncoding('utf8'); a.on('data', function (c) { t += c; }); a.on('end', function () { res(t); }); });
    rq.on('error', rej); rq.end();
  });
}
async function starte(exe) {
  var eigen = !process.env.LW_PROFIL, dir = eigen ? fs.mkdtempSync(path.join(os.tmpdir(), 'lw-ls107b-')) : process.env.LW_PROFIL, port0 = parseInt(process.env.LW_CDP_PORT || '0', 10) || 0;
  if (!eigen) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  var kind = cp.spawn(exe, ['--headless=new', '--remote-debugging-port=' + port0, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--use-mock-keychain', '--password-store=basic'].concat(process.platform === 'linux' && process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : [], ['about:blank']), { stdio: 'ignore', detached: true });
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
  if (!info) throw new Error('kein Seitenziel');
  ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', function () { rej(new Error('WebSocket gescheitert')); }); });
  var nr = 0, offen = {};
  ws.addEventListener('message', function (ev) { var m = JSON.parse(String(ev.data)); if (m.id && offen[m.id]) { var o = offen[m.id]; delete offen[m.id]; if (m.error) o.rej(new Error(m.error.message)); else o.res(m.result); } });
  var cdp = function (methode, params) { return new Promise(function (res, rej) { var id = ++nr; offen[id] = { res: res, rej: rej }; ws.send(JSON.stringify({ id: id, method: methode, params: params || {} })); }); };
  var aus = async function (x) { var r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('Browser: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)); return r.result.value; };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 900, height: 700, deviceScaleFactor: 1, mobile: false });
  /* Der Test ist das Werkzeug: Port der Brücke abholen, alle Botschaften mitschreiben */
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__test={port:null,von:[]};window.addEventListener("message",function(e){var d=e.data||{};if(d.lw==="ho"&&d.art==="port"&&e.ports&&e.ports[0]&&!window.__test.port){window.__test.port=e.ports[0];e.ports[0].onmessage=function(m){window.__test.von.push(m.data);};}});' });
  return { cdp: cdp, aus: aus, zu: zu };
}

var SRC2 = '<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>M</title><style>body{font:20px sans-serif;margin:20px}</style></head><body><main id="app"></main><script>\n(function(){\nconst p=document.createElement("p");p.append("Alpha");p.append(" Beta");document.getElementById("app").append(p);\n})();\n</script></body></html>\n';
async function lauf() {
  var exe = findeChrome();
  if (!exe) { console.log('ROT: nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)'); process.exit(1); }
  var br = await starte(exe), cdp = br.cdp, aus = br.aus;
  var a = Q.analysiere(SRC2), praefix = 'qtest01', quelle0 = a.src;
  var html = B.einsetzen(Q.stempel(a, praefix), { nonce: 'n0nce123abcdef', praefix: praefix });
  async function dbl(x, y) {
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x, y: y });
    for (var c = 1; c <= 2; c++) { await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: x, y: y, button: 'left', clickCount: c }); await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x, y: y, button: 'left', clickCount: c }); }
    await schlafe(400);
  }
  async function lade() {
    await cdp('Page.navigate', { url: 'data:text/html;charset=utf-8,' + encodeURIComponent(html) });
    for (var i = 0; i < 100; i++) { await schlafe(50); if (await aus('!!(window.__test&&window.__test.port&&document.readyState==="complete")')) break; }
    await schlafe(300);
  }
  function pos(k) { return aus('(function(){var p=document.querySelector("#app p");var w=document.createRange();w.selectNodeContents(p.childNodes[' + k + ']);var b=w.getBoundingClientRect();return {x:b.left+8,y:b.top+b.height/2}})()'); }
  var ERZ = [{ art: 'v', wert: 'Alpha' }, { art: 'x', wert: ' Beta', satz: 'Meldung X' }];
  async function bearbeite(k) {
    await lade(); var r = await pos(k); await dbl(r.x, r.y);
    var ms = await aus('window.__test.von.splice(0)'), wu = ms.filter(function (m) { return m.art === 'wunsch'; })[0];
    if (!wu) return { ms: ms };
    await aus('window.__test.port.postMessage(' + JSON.stringify({ art: 'bearbeite', q: wu.q, texte: ['zz'], quellen: [], erzeugt: ERZ, ek: k }) + ')'); await schlafe(400);
    return { ms: await aus('window.__test.von.splice(0)'), dom: await aus('document.querySelector("#app").innerHTML') };
  }
  var v = await bearbeite(0);
  pruefe('X1 Doppelklick auf den v-Knoten: bearbeitet, nicht abgelehnt', !!v.ms && v.ms.some(function (m) { return m.art === 'bearbeitet'; }) && !v.ms.some(function (m) { return m.art === 'abgelehnt'; }));
  gleich('X2 nur der v-Knoten steht in der bearbeitbaren Hülle, der x-Knoten liegt ausserhalb', v.dom, '<p><span contenteditable="plaintext-only">Alpha</span> Beta</p>');
  var x = await bearbeite(1);
  var ab = (x.ms || []).filter(function (m) { return m.art === 'abgelehnt'; })[0];
  pruefe('X3 Doppelklick auf den x-Knoten: abgelehnt mit Grund erz und der Meldung des Werkzeugs, nichts bearbeitet', !!ab && ab.grund === 'erz' && ab.satz === 'Meldung X' && !x.ms.some(function (m) { return m.art === 'bearbeitet'; }));
  pruefe('X4 die Quelle bleibt byte-gleich (nichts wurde ans Werkzeug geschrieben: kein erztext, text, skriptliteral)', Q.analysiere(SRC2).src === quelle0 && !v.ms.concat(x.ms || []).some(function (m) { return /^(erztext|text|texte|skriptliteral|quelltexte)$/.test(m.art); }));
  br.zu();
}
lauf().then(function () {
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
}, function (e) { console.log('ROT: ' + e.message); process.exit(1); });
