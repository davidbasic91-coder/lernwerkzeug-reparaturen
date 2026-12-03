/* test-ho-herkunft-echt.js: «Original bearbeiten», Weg über die Herkunft der Textknoten (Art a), im ECHTEN Browser (headless Chrome über CDP).
   Die Seite ist eine Musterdatei mit Skript (zerlegt Belege in unsichtbare Klammern, baut Chips aus <dt>/<dd>, schreibt eigenen Text),
   gestempelt mit LW.hoQuelle.stempel und mit der Brücke (LW.hoBruecke.einsetzen) als erstem Skript, wie 35d sie lädt. Die Rolle des Werkzeugs
   spielt dieser Test über den Port der Brücke (Botschaften wie 35d: wunsch -> bearbeite mit texte und quellen). Doppelklick und Tasten sind
   echte Eingaben (Input.dispatchMouseEvent / dispatchKeyEvent). Geprüft wird, was die Brücke meldet, und die Quelle nach Anwenden der Meldungen.
   Teil A (n1-a): Löschen neben unsichtbaren Zeichen löscht nur sichtbare Zeichen; die Datei bleibt ausserhalb bytegleich.
   Teil B (n1-b): Im Chip wird nur der erfasste Text bearbeitbar, nicht die Hülle des Skripts.
   Teil C: Gegenproben (Text vom Skript bleibt gesperrt; Element ohne Skript-Änderung geht wie bisher über «text»).
   Aufruf: node material-bau/werkzeug/test-ho-herkunft-echt.js   Umgebung: LW_CHROME (Pfad), LW_CDP_PORT (Standard 0 = frei), LW_PROFIL (Standard: Temp-Ordner)
   Kein Browser: «ROT: nicht gemessen», Exit 1 (nie grün ohne Messung). */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os'), cp = require('child_process'), http = require('http');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
['35b-ho-quelle.js', '35c-ho-bruecke.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8'), ctx); });
var Q = ctx.LW.hoQuelle, B = ctx.LW.hoBruecke;

/* Musterdatei: Skript wie in zusammenfassung-ls-1-05 (Beleg: splitText + verstecktes span; Chip: Kinder von dt/dd in neue spans) */
var SRC = '<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>Muster</title>\n<style>body{font:20px/1.5 sans-serif;margin:20px;width:700px}.kl{display:none}.chip{display:inline-block;padding:4px}</style></head>\n<body>\n' +
  '<header><dl class="meta"><dt>Handlungskompetenz</dt><dd>c2: Die betreuten Personen begleiten</dd></dl></header>\n' +
  '<p id="a">Wir treffen Entscheidungen.<span class="beleg">[Careum HKB C, S. 49]</span> Als Fachperson begleiten wir.</p>\n' +
  '<p id="b">Ohne Skript bleibt dieser Absatz, wie er ist.</p>\n' +
  '<div id="hin"></div>\n' +
  '<script>\n(function(){\n' +
  '  [].forEach.call(document.querySelectorAll(".beleg"),function(b){var e=b.firstChild,n=e.splitText(1),s1=document.createElement("span");s1.className="kl";b.insertBefore(s1,e);s1.appendChild(e);\n' +
  '    var t=n.splitText(n.data.length-1),s2=document.createElement("span");s2.className="kl";b.insertBefore(s2,t);s2.appendChild(t);});\n' +
  '  var dl=document.querySelector("dl.meta"),dt=dl.querySelector("dt"),dd=dl.querySelector("dd"),c=document.createElement("span"),l=document.createElement("span"),w=document.createElement("span");\n' +
  '  c.className="chip";while(dt.firstChild)l.appendChild(dt.firstChild);while(dd.firstChild)w.appendChild(dd.firstChild);c.appendChild(l);c.appendChild(w);dl.parentNode.insertBefore(c,dl);\n' +
  '  var ls=document.createElement("span");ls.className="chip";ls.textContent="LS 1.05";c.parentNode.insertBefore(ls,c);\n' +
  '  document.getElementById("hin").textContent="Sie sehen die Fachrichtung Kind.";\n' +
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
  var eigen = !process.env.LW_PROFIL, dir = eigen ? fs.mkdtempSync(path.join(os.tmpdir(), 'lw-herkunft-')) : process.env.LW_PROFIL, port0 = parseInt(process.env.LW_CDP_PORT || '0', 10) || 0;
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

var KEYS = { Backspace: ['Backspace', 8], Delete: ['Delete', 46], Enter: ['Enter', 13, '\r'], ArrowRight: ['ArrowRight', 39] };
async function lauf() {
  var exe = findeChrome();
  if (!exe) { console.log('ROT: nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)'); process.exit(1); }
  var br = await starte(exe), cdp = br.cdp, aus = br.aus;
  var a = Q.analysiere(SRC), alle = Q.alleTexte(a), praefix = 'qtest01', ATTR = 'data-lw-q-' + praefix;
  var html = B.einsetzen(Q.stempel(a, praefix), { nonce: 'n0nce123abcdef', praefix: praefix });
  async function taste(k, mods) { var d = KEYS[k]; await cdp('Input.dispatchKeyEvent', { type: d[2] && !mods ? 'keyDown' : 'rawKeyDown', key: k, code: d[0], windowsVirtualKeyCode: d[1], text: mods ? undefined : d[2], modifiers: mods || 0 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: d[0], windowsVirtualKeyCode: d[1], modifiers: mods || 0 }); }
  async function tippe(t) { for (var i = 0; i < t.length; i++) { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: t[i], text: t[i], unmodifiedText: t[i] }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: t[i] }); } }
  async function doppelklick(x, y) { await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x, y: y }); for (var i = 1; i <= 2; i++) { await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: x, y: y, button: 'left', clickCount: i }); await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x, y: y, button: 'left', clickCount: i }); } }
  async function laden() {
    await cdp('Page.navigate', { url: 'data:text/html;charset=utf-8,' + encodeURIComponent(html) });
    for (var i = 0; i < 100; i++) { await schlafe(50); if (await aus('!!(window.__test&&window.__test.port&&document.readyState==="complete")')) break; }
    await schlafe(200);
  }
  async function botschaften() { return aus('window.__test.von.splice(0)'); }
  /* Doppelklick auf das Wort (Mitte des Wortes im ersten Textknoten, der es enthält), dann wie 35d: bearbeite mit texte und quellen */
  async function starteBearbeiten(wort) {
    var p = await aus('(function(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),t;while((t=w.nextNode())){var i=t.data.indexOf(' + JSON.stringify(wort) + ');if(i>=0){var r=document.createRange();r.setStart(t,i);r.setEnd(t,i+' + wort.length + ');var b=r.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};}}return null;})()');
    if (!p) throw new Error('Wort fehlt: ' + wort);
    await botschaften();
    await doppelklick(p.x, p.y); await schlafe(150);
    var w = (await botschaften()).filter(function (m) { return m.art === 'wunsch'; })[0];
    if (!w) return { wunsch: null };
    var m = { art: 'bearbeite', q: w.q, texte: Q.textknoten(a, w.q).map(function (t) { return t.wert; }) };
    if (Array.isArray(w.gs) && w.gs.length) m.quellen = w.gs.filter(function (g) { return alle[g] && alle[g].q && alle[g].s != null; }).map(function (g) { return { g: g, wert: alle[g].wert }; });
    await aus('window.__test.port.postMessage(' + JSON.stringify(m) + '),1');
    await schlafe(200);
    var von = await botschaften();
    var ce = await aus('(function(){var c=document.querySelector("[contenteditable]");return c?{tag:c.localName,text:c.textContent,attr:c.getAttribute("' + ATTR + '")}:null})()');
    return { wunsch: w, von: von, ce: ce };
  }
  /* Ende: Enter, Botschaften einsammeln; quelltexte wie 35d quelltexteAnwenden über (q, i) auf die Quelle anwenden */
  async function beende() { await taste('Enter'); await schlafe(300); return botschaften(); }
  function anwenden(liste) {
    var src = SRC;
    liste.slice().sort(function (x, y) { return alle[y.g].s - alle[x.g].s; }).forEach(function (x) {
      var t = alle[x.g], r = Q.ersetzeText(Q.analysiere(SRC), t.q, t.i, x.vorher, x.nachher);
      if (typeof r !== 'string') throw new Error('ersetzeText: ' + JSON.stringify(r));
      var ende = r.length - (SRC.length - t.e); src = src.slice(0, t.s) + r.slice(t.s, ende) + src.slice(t.e);
    });
    return src;
  }
  function gVon(wert) { return alle.filter(function (t) { return t.wert === wert; })[0].g; }
  var gWir = gVon('Wir treffen Entscheidungen.'), gBeleg = gVon('[Careum HKB C, S. 49]'), gChip = gVon('c2: Die betreuten Personen begleiten');
  async function setzeAuswahl(js) { await aus('(function(){var p=document.getElementById("a"),b=p.querySelector(".beleg"),r=document.createRange();' + js + 'var s=getSelection();s.removeAllRanges();s.addRange(r);return 1})()'); }
  function quelltexte(von) { var l = []; von.forEach(function (m) { if (m.art === 'quelltexte') l = l.concat(m.liste); }); return l; }

  /* ---------- Teil A ---------- */
  var s, von, l;
  await laden(); s = await starteBearbeiten('treffen');
  gleich('A0 Absatz mit Beleg: über die Herkunft bearbeitbar, Element = p', s.ce && [s.ce.tag, s.von.map(function (m) { return m.art; })], ['p', ['bearbeitet']]);
  await setzeAuswahl('r.setStart(p.firstChild,0);r.setEnd(p.firstChild,p.firstChild.length);');
  await taste('Backspace'); von = await beende(); l = quelltexte(von);
  gleich('A1 ganzen ersten Knoten markiert, Rücktaste: nur dieser Knoten leer, «[» bleibt', l, [{ g: gWir, vorher: 'Wir treffen Entscheidungen.', nachher: '' }]);
  gleich('A1 Quelle: nur der Knoten weg', anwenden(l), SRC.replace('Wir treffen Entscheidungen.<span', '<span'));
  gleich('A1 Rahmen: Klammern noch da', await aus('document.querySelector(".beleg").textContent'), '[Careum HKB C, S. 49]');

  await laden(); s = await starteBearbeiten('treffen');
  await setzeAuswahl('r.setStart(b.childNodes[1],0);r.collapse(true);');
  await taste('Backspace'); l = quelltexte(await beende());
  gleich('A2 Cursor nach der unsichtbaren «[», Rücktaste: nur «.» weg', l, [{ g: gWir, vorher: 'Wir treffen Entscheidungen.', nachher: 'Wir treffen Entscheidungen' }]);

  await laden(); s = await starteBearbeiten('treffen');
  await setzeAuswahl('r.setStart(p.firstChild,p.firstChild.length);r.collapse(true);');
  await taste('Delete'); l = quelltexte(await beende());
  gleich('A3 Cursor vor der unsichtbaren «[», Entf: nur «C» weg', l, [{ g: gBeleg, vorher: '[Careum HKB C, S. 49]', nachher: '[areum HKB C, S. 49]' }]);
  gleich('A3 Quelle: nur «C» weg', anwenden(l), SRC.replace('[Careum', '[areum'));

  await laden(); s = await starteBearbeiten('treffen');
  await setzeAuswahl('var t=b.childNodes[1];r.setStart(t,0);r.setEnd(t,t.length);');
  await tippe('X'); l = quelltexte(await beende());
  gleich('A4 sichtbaren Beleg markiert, «X» getippt: Klammern bleiben', l, [{ g: gBeleg, vorher: '[Careum HKB C, S. 49]', nachher: '[X]' }]);

  await laden(); s = await starteBearbeiten('treffen');
  await setzeAuswahl('var t=b.childNodes[1];r.setStart(t,0);r.setEnd(t,t.length);');
  await taste('Backspace'); l = quelltexte(await beende());
  gleich('A5 sichtbaren Beleg markiert, Rücktaste: Klammern bleiben', l, [{ g: gBeleg, vorher: '[Careum HKB C, S. 49]', nachher: '[]' }]);

  await laden(); s = await starteBearbeiten('Fachperson');
  await tippe('Helfer'); l = quelltexte(await beende());
  gleich('A6 Wort per Doppelklick markiert und überschrieben (Absatz mit Beleg)', l, [{ g: gVon(' Als Fachperson begleiten wir.'), vorher: ' Als Fachperson begleiten wir.', nachher: ' Als Helfer begleiten wir.' }]);
  gleich('A6 Quelle', anwenden(l), SRC.replace('Als Fachperson', 'Als Helfer'));

  /* ---------- Teil B ---------- */
  await laden(); s = await starteBearbeiten('betreuten');
  gleich('B1 Chip: bearbeitbar ist nur der erfasste Text, nicht die Hülle', s.ce && [s.ce.text, s.von.map(function (m) { return m.art; })], ['c2: Die betreuten Personen begleiten', ['bearbeitet']]);
  await tippe('begleiteten'); l = quelltexte(await beende());
  gleich('B2 Chip: Änderung nur im <dd>', l, [{ g: gChip, vorher: 'c2: Die betreuten Personen begleiten', nachher: 'c2: Die begleiteten Personen begleiten' }]);
  gleich('B2 Quelle', anwenden(l), SRC.replace('Die betreuten', 'Die begleiteten'));

  /* ---------- Teil C ---------- */
  await laden(); s = await starteBearbeiten('Fachrichtung');
  gleich('C1 Text vom Skript: abgelehnt (skript), nichts bearbeitbar', [s.ce, s.von.map(function (m) { return m.art + (m.grund ? ':' + m.grund : ''); })], [null, ['abgelehnt:skript']]);
  await laden(); s = await starteBearbeiten('Absatz');
  await tippe('Teil'); von = await beende();
  gleich('C2 Element ohne Skript-Änderung: alter Weg (Botschaft text)', von.filter(function (m) { return m.art === 'text' || m.art === 'quelltexte'; }).map(function (m) { return [m.art, m.vorher, m.nachher]; }),
    [['text', 'Ohne Skript bleibt dieser Absatz, wie er ist.', 'Ohne Skript bleibt dieser Teil, wie er ist.']]);
  br.zu();
}
lauf().then(function () {
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
}, function (e) { console.log('ROT: ' + e.message); process.exit(1); });
