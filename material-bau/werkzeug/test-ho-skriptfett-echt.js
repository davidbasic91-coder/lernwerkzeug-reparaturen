/* test-ho-skriptfett-echt.js (nacht-skriptfett): Fett/Kursiv auf Text, den das Skript der Datei als REINEN Text einsetzt, im ECHTEN Browser (headless Chrome über CDP).
   Die Seite ist eine Musterdatei mit einem Skript im Stil von lernbegleiter-ls107 (h()-Hilfsfunktion, textContent, Vorlage), gestempelt mit LW.hoQuelle.stempel und mit der Brücke
   (LW.hoBruecke.einsetzen) als erstem Skript, wie 35d sie lädt. Die Rolle des Werkzeugs spielt dieser Test über den Port der Brücke. Klicks und Markierungen sind echte Eingaben
   (Input.dispatchMouseEvent). Geprüft wird, was die Brücke meldet (wahl mit sel, auswahl mit ganz, Herkunft der Knoten), dann die geänderte Quelle (R.stilErz, R.formatiereErz) in
   einem zweiten, ungestempelten Browser-Tab geöffnet: die Wirkung ist im Dokument sichtbar (berechneter Stil, <b> nur um das Wort), Rückgängig = Original.
   Teil A: ganzes Element (Dreifachklick, ein Klick): Selektor trifft genau dieses Element; Stilregel wirkt nach dem Neuladen; Schalter; Nachbarn bleiben unfett.
   Teil B: ein Wort in reinem Text: Textknoten ohne Herkunft, umstellen, Neuladen: <b> nur um das Wort, übriger Text unverändert.
   Aufruf: node material-bau/werkzeug/test-ho-skriptfett-echt.js   Umgebung: LW_CHROME (Pfad), LW_CDP_PORT, LW_PROFIL. Kein Browser: «ROT: nicht gemessen», Exit 1. */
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
  var eigen = !process.env.LW_PROFIL, dir = eigen ? fs.mkdtempSync(path.join(os.tmpdir(), 'lw-skriptfett-')) : process.env.LW_PROFIL, port0 = parseInt(process.env.LW_CDP_PORT || '0', 10) || 0;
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

var KEYS = {};
async function lauf() {
  var exe = findeChrome();
  if (!exe) { console.log('ROT: nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)'); process.exit(1); }
  var br = await starte(exe), cdp = br.cdp, aus = br.aus;
  var a = Q.analysiere(SRC), praefix = 'qtest01', ATTR = 'data-lw-q-' + praefix;
  var html = B.einsetzen(Q.stempel(a, praefix), { nonce: 'n0nce123abcdef', praefix: praefix });
  async function klick(x, y, n) { await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x, y: y }); for (var i = 1; i <= n; i++) { await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: x, y: y, button: 'left', clickCount: i }); await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x, y: y, button: 'left', clickCount: i }); } }
  /* Markieren von x0 bis x1: Klick an den Anfang (Schreibmarke), dann die Markierung über die Auswahl-Schnittstelle von der Stelle bei x0 bis zur Stelle bei x1 setzen (caretRangeFromPoint). Ein Ziehen mit der Maus
     per CDP und Umschalt+Pfeil bilden in headless Chrome keine Markierung (gemessen: leer, auch mit dem Stand 37cfcf0); die Brücke meldet die Markierung über selectionchange, wie bei jeder Markierung. */
  async function ziehe(x0, x1, y) {
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y }); await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y, button: 'left', buttons: 1, clickCount: 1 });
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x0, y: y, button: 'left', buttons: 0, clickCount: 1 }); await schlafe(150);
    await aus('(function(){var a=document.caretRangeFromPoint(' + x0 + ',' + y + '),b=document.caretRangeFromPoint(' + x1 + ',' + y + ');if(a&&b)getSelection().setBaseAndExtent(a.startContainer,a.startOffset,b.startContainer,b.startOffset);return true})()');
    await schlafe(150);
  }
  async function laden(quelle) {
    await cdp('Page.navigate', { url: 'data:text/html;charset=utf-8,' + encodeURIComponent(quelle || html) });
    for (var i = 0; i < 100; i++) { await schlafe(50); if (await aus('!!(window.__test&&window.__test.port&&document.readyState==="complete")')) break; }
    await schlafe(200);
  }
  async function ladeOhneBruecke(quelle) {   // so sieht jemand die gespeicherte Datei
    await cdp('Page.navigate', { url: 'data:text/html;charset=utf-8,' + encodeURIComponent(quelle) }); await schlafe(700);
  }
  async function botschaften() { return aus('window.__test.von.splice(0)'); }
  /* Mitte (oder Anfang und Ende) des Textes im ersten Textknoten, der den Text enthält */
  async function ort(text, wort) {
    return aus('(function(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),t;while((t=w.nextNode())){if(t.parentElement.closest("script,style"))continue;var i=t.data.indexOf(' + JSON.stringify(text) + ');if(i>=0){var j=' + (wort ? 'i+' + JSON.stringify(text).length * 0 : 'i') + ';var ww=' + JSON.stringify(wort || '') + ';var a=ww?t.data.indexOf(ww,i):i,e=ww?a+ww.length:i+' + JSON.stringify(text) + '.length;var r=document.createRange();r.setStart(t,a);r.setEnd(t,e);var b=r.getBoundingClientRect();return {x0:b.x,x1:b.x+b.width,x:b.x+b.width/2,y:b.y+b.height/2};}}return null;})()');
  }
  async function css(sel, prop) { return aus('(function(){var e=document.querySelector(' + JSON.stringify(sel) + ');return e?getComputedStyle(e)[' + JSON.stringify(prop) + ']:null})()'); }
  function lw(m) { return m; }
  var neu = null;

  /* ---------- Teil A: ganzes Element ---------- */
  await laden(); await botschaften();
  var p = await ort('Ein Tipp hilft Ihnen weiter.');
  await klick(p.x, p.y, 1); await schlafe(300);
  var ms = await botschaften(), wahl = ms.filter(function (m) { return m.art === 'wahl'; }).pop();
  pruefe('A1 Klick auf Text, den das Skript erzeugt hat: wahl meldet den Selektor des angeklickten Elements', !!(wahl && wahl.sel && wahl.selTag === 'p'));
  var selTipp = wahl && wahl.sel;
  gleich('A1 der Selektor trifft im Rahmen genau dieses eine Element', await aus('(function(){var l=document.querySelectorAll(' + JSON.stringify(selTipp || 'x') + ');return [l.length,l[0]&&l[0].textContent]})()'), [1, 'Ein Tipp hilft Ihnen weiter.']);
  pruefe('A1 Selektor ohne unsichere Zeichen ({ } Anführungszeichen)', !!selTipp && /^[A-Za-z0-9_\-#>:()\\ .]+$/.test(selTipp));
  /* Dreifachklick: ganzer Text des Absatzes markiert -> auswahl mit ganz */
  await laden(); await botschaften();
  p = await ort('Ein Tipp hilft Ihnen weiter.');
  await klick(p.x, p.y, 3); await schlafe(600);
  ms = await botschaften();
  var au = ms.filter(function (m) { return m.art === 'auswahl' && !m.grund && m.ganz; }).pop();
  pruefe('A2 Dreifachklick auf den ganzen Text des erzeugten Absatzes: auswahl meldet ganz (sel, tag p)', !!(au && au.ganz.tag === 'p' && /^[A-Za-z0-9_\-#>:()\\ .]+$/.test(au.ganz.sel)));
  pruefe('A2 die Knoten dieser Auswahl haben keine Herkunft (Text vom Skript, erz)', !!(au && au.erz && au.erz.length >= 1 && au.herk.every(function (g) { return g === -1; })));
  var selGanz = au && au.ganz.sel;
  /* Werkzeug: Stilregel in die Quelle, in einem ungestempelten Tab öffnen */
  var q1 = R.stilErz(a, { sel: selGanz, tag: 'p' }, 'fett', 'Fett');
  pruefe('A3 R.stilErz liefert die neue Quelle, das Skript bleibt unverändert', typeof q1 === 'string' && q1.indexOf('<style data-lw-erzstil>') > 0 && q1.indexOf(SRC.slice(SRC.indexOf('<script>'), SRC.indexOf('</script>'))) > 0);
  await ladeOhneBruecke(q1);
  gleich('A4 nach dem Neuladen (gespeicherte Datei): der gewählte Absatz ist fett', await css(selGanz, 'fontWeight'), '700');
  gleich('A4 die Nachbarn sind es nicht (Auftrag 1, Auftrag 2)', [await css('#aufgabe-U1 > p.auftrag', 'fontWeight'), await css('#app > p.auftrag', 'fontWeight')], ['400', '400']);
  var q2 = R.stilErz(Q.analysiere(q1), { sel: selGanz, tag: 'p' }, 'fett', 'Fett');
  gleich('A5 zweites Mal Fett: Regel weg, Datei = Original (byte-gleich)', q2, SRC);
  var q3 = R.stilErz(Q.analysiere(q1), { sel: selGanz, tag: 'p' }, 'kursiv', 'Kursiv');
  await ladeOhneBruecke(q3);
  gleich('A6 Kursiv dazu: Absatz fett und kursiv', [await css(selGanz, 'fontWeight'), await css(selGanz, 'fontStyle')], ['700', 'italic']);

  /* ---------- Teil B: ein Wort in reinem Text ---------- */
  await laden(); await botschaften();
  p = await ort('Planen Sie eine Aktivität zielorientiert.', 'Aktivität');
  await ziehe(p.x0 + 1, p.x1 - 1, p.y); await schlafe(600);
  ms = await botschaften();
  var aw = ms.filter(function (m) { return m.art === 'auswahl' && !m.grund && m.erz; }).pop();
  pruefe('B1 Wort in reinem Text markiert: auswahl mit erz (Text vom Skript, html false)', !!(aw && aw.erz.length === 1 && aw.erz[0].html === false && aw.erz[0].wert === 'Planen Sie eine Aktivität zielorientiert.'));
  var mw = { q: aw.q, i0: aw.i0, o0: aw.o0, i1: aw.i1, o1: aw.o1, anzahl: aw.anzahl, texte: aw.texte, herk: aw.herk, hoff: aw.hoff, erz: aw.erz, umfeld: aw.umfeld };
  var za = Q.analysiere(SRC), zz = R.erzAuswahl(za, mw), qw = zz && zz.erz ? R.formatiereErz(za, zz.erz, 'fett', 'mehrheit', 'Fett') : zz;
  pruefe('B2 Werkzeug: Fett um das Wort, Ausgabe dieser einen Stelle auf HTML umgestellt (Fragment)', typeof qw === 'string' && qw.indexOf('Object.assign(document.createElement("template"),{innerHTML:"Planen Sie eine <b>Aktivität<\\/b> zielorientiert."}).content') > 0);
  var pt = Q.patch(SRC, qw);
  pruefe('B2 der Unterschied zur Datei bleibt bei dieser einen Stelle', pt.alt.length < 60 && pt.neu.length < 200);
  await ladeOhneBruecke(qw);
  gleich('B3 nach dem Neuladen: <b> nur um das Wort, übriger Text gleich', await aus('document.querySelector("#aufgabe-U1 > p.auftrag").innerHTML'), 'Planen Sie eine <b>Aktivität</b> zielorientiert.');
  gleich('B3 die anderen Absätze unverändert', await aus('document.querySelector("#app > p.auftrag").innerHTML'), 'Zweiter Auftrag bleibt unfett.');
  gleich('B4 Rückgängig = Original (Byte-Vergleich über den Patch)', Q.wendePatch(qw, pt, true), SRC);
  br.zu();
}
lauf().then(function () {
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
}, function (e) { console.log('ROT: ' + e.message); process.exit(1); });
