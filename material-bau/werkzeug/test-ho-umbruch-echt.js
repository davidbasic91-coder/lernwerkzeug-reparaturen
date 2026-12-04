/* Test für src/js/35g-ho-umbruch.js im ECHTEN Browser (Auftrag B1b): Proben ho-proben/umbruch-*.html werden in headless Chrome/Chromium gemessen.
   Aufruf: node material-bau/werkzeug/test-ho-umbruch-echt.js
   Kein playwright, keine npm-Pakete: nur Node-Bordmittel (child_process, fs, os, path, http, globales WebSocket; Node 22). Der Browser wird per Pfad gesucht
   (LW_CHROME, dann macOS-Chrome, macOS-Chromium, /opt/pw-browsers/chromium-STERN/chrome-linux64/chrome, dann google-chrome, chromium, chromium-browser im PATH;
   LW_CHROME_NUR=1: nur LW_CHROME zulassen), mit --headless=new und einem freien festen --remote-debugging-port gestartet (Port über /json/version abgefragt) und über das Chrome DevTools Protocol (CDP, WebSocket) gesteuert.
   Kein Browser oder Start gescheitert: «ROT: nicht gemessen – …», Exitcode 1 (nie grün ohne Messung).

   Messkette je Probe und Runde, so wie Craft (Zweig origin/craft-ho-stand1, 35c/35d) es tut:
     Quelle -> LW.hoQuelle.analysiere -> LW.hoQuelle.stempel(a, 'q' + 7 Zeichen) [35d ladeAnsicht Z. 305: Q().stempel(aAnsicht, S.praefix)]
     -> im Chromium laden (Viewport = Seitenbreite, Schriften warten wie 35c «load»/fonts.ready)
     -> messe() aus 35c (wörtlich, ho-proben/umbruch-messe.js) -> O.fuer35g des ECHTEN 35d (geladen, nicht kopiert) -> LW.hoUmbruch.plane
     -> wende -> neue Quelle, wiederholen, höchstens 5 Runden mit Änderung (35d O.umbrechen: ++runde > 5 bricht ab).
   Gestempelt wird im Node mit dem echten 35b (stempel ist dort die einzige Stelle, die Kennungen setzt; Craft stempelt auch ausserhalb des Rahmens und
   setzt dann nur die Brücke ein). Die Brücke (Kanal, Markierungen) wird nicht geladen: sie fügt keine Seiten-Kinder hinzu und beeinflusst die Masse nicht.
   Die Probenhöhen sind feste CSS-Höhen (keine Textumbrüche), damit das Ergebnis auf jedem Rechner (Schriften!) gleich ist. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var P = path.resolve(__dirname, '..', '..');
var PROBEN = path.join(__dirname, 'ho-proben');
var ok = 0, fehler = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) {
  var x = JSON.stringify(a), y = JSON.stringify(b);
  if (x === y) ok++; else { fehler++; console.log('FEHLER: ' + name + '\n  erwartet ' + y + '\n  gemessen ' + x); }
}

/* --- Module (wie test-ho-umbruch.js) --- */
var kontext = { console: console, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, TextEncoder: TextEncoder,
  document: {}, navigator: {}, setTimeout: setTimeout, clearTimeout: clearTimeout };
kontext.window = kontext;
vm.createContext(kontext);
['lib-neu/parse5.js', 'src/js/35b-ho-quelle.js', 'src/js/35g-ho-umbruch.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), kontext, { filename: path.basename(f) });
});
var LW = kontext.LW, Q = LW.hoQuelle, U = LW.hoUmbruch;

/* --- attr (wie 35d) und das ECHTE 35d: fuer35g ist O.fuer35g des geladenen src/js/35d-ho-ansicht.js, keine Kopie mehr --- */
function attr(n, name) { var l = n.attrs || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
/* --- echtes 35d: laedt src/js/35d-ho-ansicht.js im vm mit kleinen Attrappen; O.zeige laeuft synchron (ladeSkript liefert ein synchrones then) --- */
function echt35d() {
  function E(tag, attrs, kinder) {
    var e = { tag: tag, attrs: {}, children: [], parentNode: null, textContent: '', srcdoc: '', listeners: {} };
    e.setAttribute = function (k, v) { e.attrs[k] = String(v); }; e.getAttribute = function (k) { return k in e.attrs ? e.attrs[k] : null; };
    e.removeAttribute = function (k) { delete e.attrs[k]; };
    e.appendChild = function (c) { if (c) { c.parentNode = e; e.children.push(c); } return c; }; e.removeChild = function (c) { e.children = e.children.filter(function (x) { return x !== c; }); return c; };
    e.insertBefore = function (c) { return e.appendChild(c); }; e.addEventListener = function () {}; e.querySelector = function () { return null; }; e.querySelectorAll = function () { return []; };
    e.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
    Object.defineProperty(e, 'lastChild', { get: function () { return e.children[e.children.length - 1]; } });
    Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k === 'text') e.textContent = v; else if (k !== 'on') e.setAttribute(k, v); });
    (Array.isArray(kinder) ? kinder : kinder == null ? [] : [kinder]).forEach(function (c) { if (c != null && c !== false) e.appendChild(c); });
    return e;
  }
  var ctx = { console: console, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Blob: function (t) { this.teile = t; },
    btoa: function (s) { return Buffer.from(s, 'binary').toString('base64'); }, getComputedStyle: function () { return { getPropertyValue: function () { return ''; } }; } };
  ctx.window = ctx; ctx.addEventListener = function () {};
  ctx.document = { addEventListener: function () {}, body: E('body'), documentElement: E('html') };
  vm.createContext(ctx);
  ['lib-neu/parse5.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), ctx, { filename: f }); });
  var hoerer = {};
  var LW = ctx.LW = { an: function (n, f) { (hoerer[n] = hoerer[n] || []).push(f); }, melde: function () {}, jetzt: function () { return 'x'; }, neueId: function (p) { return p + 'x1'; },
    ladeSkript: function () { return { then: function (ok) { return ok(); } }; },   // synchron: O.zeige setzt S sofort
    oeffne: function () { return Promise.resolve(); }, zeigeAnsicht: function () {}, herunterladen: function () {},
    ablage: { art: 'konto', speichern: function () { return Promise.resolve(); } },
    ui: { el: E, knopf: function (t) { return E('button', { text: t }); }, symbolknopf: function (s, t) { return E('button', { 'aria-label': t }); },
      toast: function () {}, fehler: function () {}, frage: function () { return Promise.resolve(true); }, dialogOffen: function () { return false; } } };
  ['src/js/35b-ho-quelle.js', 'src/js/35c-ho-bruecke.js', 'src/js/35g-ho-umbruch.js', 'src/js/35d-ho-ansicht.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), ctx, { filename: f }); });
  LW.hoBruecke.verbinde = function () { return { sende: function () {}, verbunden: function () { return true; }, trenne: function () {} }; };
  return { LW: LW, O: LW.hoOriginal, U: LW.hoUmbruch, Q: LW.hoQuelle };
}
var ECHT35D = echt35d();
function fuer35g(src, m, verteilt) {   // O.zeige setzt S.a (Analyse der Quelle, daraus die Ids) und S.doc.verteilt, O.fuer35g rechnet wie in der App
  ECHT35D.O.wegnehmen();
  ECHT35D.O.zeige({ v: 2, id: 'echt', art: 'htmloriginal', titel: 'E', dateitext: src, seiten: [], verteilt: !!verteilt });
  var f = ECHT35D.O.fuer35g(m);
  ECHT35D.O.wegnehmen();
  return f;
}

/* --- Hilfen --- */
function klassen(n) { return (attr(n, 'class') || '').split(/\s+/).filter(Boolean); }
function ort(n) { return n.sourceCodeLocation; }
function elKinder(n) { return (n.childNodes || []).filter(function (k) { return k.tagName; }); }
function sections(a) { return a.el.filter(function (n) { return n.tagName === 'section' && klassen(n).indexOf('page') >= 0; }); }
function secText(a, n) { return a.src.slice(ort(n).startOffset, ort(n).endOffset); }
function ziffern(t) { return t.replace(/\d+/g, '#'); }
function token(k) { return attr(k, 'data-b') || klassen(k)[0] || k.tagName; }
function enden(src) {   // id -> Liste der Kennzeichen der direkten Kinder
  var a = Q.analysiere(src), o = [];
  sections(a).forEach(function (s) { o.push([attr(s, 'id'), elKinder(s).map(token)]); });
  return o;
}
function praefix() { var c = 'abcdefghijklmnopqrstuvwxyz0123456789', s = 'q'; for (var i = 0; i < 7; i++) s += c.charAt(Math.floor(Math.random() * c.length)); return s; }

/* Beschreibung eines Schritts (q -> Kennzeichen data-b / Seiten-Id der Messquelle) */
function beschreibe(a, s) {
  var bq = function (q) { var n = a.el[q - 1]; return attr(n, 'data-b') || attr(n, 'id') || n.tagName; };
  if (s.art === 'neueSeite') return 'neueSeite ' + s.id + ' nach ' + s.nach + ' vorlage ' + bq(s.vorlage);
  if (s.art === 'verschiebe') return 'verschiebe ' + s.kinder.map(bq).join('+') + ' ' + s.von + '>' + s.nach + ' ' + s.wo;
  if (s.art === 'entferneSeite') return 'entferneSeite ' + s.id;
  if (s.art === 'nummern') return 'nummern ' + JSON.stringify(s.karte) + ' ' + JSON.stringify(s.familien);
  if (s.art === 'meldung') return 'meldung ' + s.typ + (s.seite ? ' ' + s.seite : '');
  return 'unbekannt ' + s.art;
}

/* Masse der Proben (aus dem CSS der Proben, unabhängig von der Messung): Seite 1123 px, oben 40, Band 46, h1 46, .faden2 unten 24 + 30 */
function platzSoll(a, s) {
  var kinder = elKinder(s), f2 = kinder.some(function (k) { return klassen(k).indexOf('faden2') >= 0; });
  var h1 = kinder.some(function (k) { return k.tagName === 'h1'; });
  if (!f2) {   // seit nacht/ablehnungen (35d fuer35g): ohne .faden2 reicht der Platz bis zum Seitenende (1123), ab Oberkante des ersten Fluss-Blocks
    var band = kinder.some(function (k) { return klassen(k).indexOf('band') >= 0; });
    return 1123 - (40 + (band ? 46 : 0) + (h1 ? 46 : 0));
  }
  return (1123 - 24 - 30) - (40 + 46 + (h1 ? 46 : 0));
}

/* Unabhängige Prüfung der Seitenzahlen im Endstand: «Seite n von m» je Kette, a.pl-Nummern = Position der Zielseite */
function pruefeNummern(name, src) {
  var a = Q.analysiere(src), ss = sections(a), ids = ss.map(function (s) { return attr(s, 'id'); }), i;
  var kette = [];   // je Seite: [Position in der Kette, Länge]
  for (i = 0; i < ss.length; i++) {
    var f2 = elKinder(ss[i]).some(function (k) { return klassen(k).indexOf('faden2') >= 0; });
    var grund = i > 0 && kette[i - 1] && ids[i].length === kette[i - 1].grund.length + 1 && ids[i].indexOf(kette[i - 1].grund) === 0 && /[b-z]/.test(ids[i].slice(-1));
    kette.push(!f2 ? null : grund ? { grund: kette[i - 1].grund, start: kette[i - 1].start } : { grund: ids[i], start: i });
  }
  var laenge = {}; kette.forEach(function (k) { if (k) laenge[k.start] = (laenge[k.start] || 0) + 1; });
  ss.forEach(function (s, i) {
    a.el.forEach(function (n) {
      var L = ort(n), im = L.startOffset >= ort(s).startOffset && L.endOffset <= ort(s).endOffset;
      if (!im) return;
      if (klassen(n).indexOf('fz') >= 0) {
        var m = /Seite\s+(\d+)\s+von\s+(\d+)/.exec(secText(a, n)), k = kette[i];
        pruefe(name + ': .fz in ' + ids[i] + ' lesbar', !!m);
        if (m && k) gleich(name + ': Seite n von m in ' + ids[i], [+m[1], +m[2]], [i - k.start + 1, laenge[k.start]]);
      }
      if (n.tagName === 'a' && klassen(n).indexOf('pl') >= 0) {
        var ziel = (attr(n, 'href') || '').replace('#', ''), zi = ids.indexOf(ziel);
        if (zi >= 0) gleich(name + ': a.pl in ' + ids[i] + ' -> ' + ziel, (/\d+/.exec(secText(a, n).replace(/<[^>]*>/g, '')) || [''])[0], String(zi + 1));
      }
    });
  });
}

/* --- Browser: eigener kleiner CDP-Client (ohne Pakete) --- */
var cp = require('child_process'), os = require('os'), http = require('http');
var MESSE = fs.readFileSync(path.join(PROBEN, 'umbruch-messe.js'), 'utf8');
var KEIN_CHROME = 'nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)';
function gibtDatei(p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }
function suchePfade() {
  var l = [], pw = [];
  if (process.env.LW_CHROME) l.push(process.env.LW_CHROME);
  if (process.env.LW_CHROME_NUR === '1') return l;
  l.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium');
  try { fs.readdirSync('/opt/pw-browsers').filter(function (d) { return /^chromium-/.test(d); }).sort().reverse().forEach(function (d) { pw.push('/opt/pw-browsers/' + d + '/chrome-linux64/chrome'); }); } catch (e) { /* kein Verzeichnis */ }
  l = l.concat(pw);
  ['google-chrome', 'chromium', 'chromium-browser'].forEach(function (n) { (process.env.PATH || '').split(path.delimiter).filter(Boolean).forEach(function (d) { l.push(path.join(d, n)); }); });
  return l;
}
function findeChrome() { var l = suchePfade(); for (var i = 0; i < l.length; i++) if (gibtDatei(l[i])) return l[i]; return null; }
function schlafe(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function httpHol(port, methode, pfad) {
  return new Promise(function (res, rej) {
    var rq = http.request({ host: '127.0.0.1', port: port, path: pfad, method: methode }, function (a) { var t = ''; a.setEncoding('utf8'); a.on('data', function (c) { t += c; }); a.on('end', function () { res(t); }); });
    rq.on('error', rej); rq.end();
  });
}
/* Startet Chrome, verbindet, liefert {seite, schliesse}. Wirft Error mit Grund, wenn der Start scheitert. */
function freierPort() { return new Promise(function (res, rej) { var sv = require('net').createServer(); sv.on('error', rej); sv.listen(0, '127.0.0.1', function () { var p = sv.address().port; sv.close(function () { res(p); }); }); }); }
async function starteBrowser(exe) {
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lw-umbruch-chrome-')), kind = null, ws = null, fertig = false;
  function raeume() {
    if (fertig) return; fertig = true;
    try { if (ws) ws.close(); } catch (e) { /* egal */ }
    if (kind && kind.pid) { try { process.kill(-kind.pid, 'SIGKILL'); } catch (e) { try { kind.kill('SIGKILL'); } catch (e2) { /* weg */ } } }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* egal */ }
  }
  process.on('exit', raeume);
  try {
    var frei = await freierPort();   // nacht-ls107b: freier fester Port statt 0: Chrome schreibt DevToolsActivePort nicht überall (Mac); der Port wird über /json/version abgefragt
    var args = ['--headless=new', '--remote-debugging-port=' + frei, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--use-mock-keychain', '--password-store=basic'];
    if (process.platform === 'linux' && process.getuid && process.getuid() === 0) args.push('--no-sandbox');
    args.push('about:blank');
    var ende = null, fehlerStart = null;
    kind = cp.spawn(exe, args, { stdio: 'ignore', detached: true });
    kind.on('exit', function (c, sg) { ende = 'Chrome beendet (Code ' + c + (sg ? ', Signal ' + sg : '') + ')'; });
    kind.on('error', function (e) { fehlerStart = 'Start fehlgeschlagen: ' + e.message; });
    var port = 0, t1 = Date.now();
    while (!port) {
      if (fehlerStart || ende) throw new Error(fehlerStart || ende + ' vor DevToolsActivePort');
      if (Date.now() - t1 > 60000) throw new Error('Chrome meldet sich nach 60 s nicht (weder DevToolsActivePort noch /json/version auf Port ' + frei + ')');
      try { port = parseInt(fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10) || 0; } catch (e) { /* noch nicht da */ }
      if (!port) { try { await httpHol(frei, 'GET', '/json/version'); port = frei; } catch (e) { /* noch nicht da */ } }
      if (!port) await schlafe(100);
    }
    var info; try { info = JSON.parse(await httpHol(port, 'PUT', '/json/new?about:blank')); } catch (e) { info = null; }
    if (!info || !info.webSocketDebuggerUrl) {
      var liste = JSON.parse(await httpHol(port, 'GET', '/json/list'));
      info = liste.filter(function (x) { return x.type === 'page'; })[0];
      if (!info) throw new Error('kein Seitenziel (page) gefunden');
    }
    ws = new WebSocket(info.webSocketDebuggerUrl);
    await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', function () { rej(new Error('WebSocket-Verbindung gescheitert')); }); });
    var nr = 0, offen = {};
    ws.addEventListener('message', function (ev) {
      var m = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
      if (m.id && offen[m.id]) { var o = offen[m.id]; delete offen[m.id]; if (m.error) o.rej(new Error(m.error.message + ' (' + o.methode + ')')); else o.res(m.result); }
    });
    ws.addEventListener('close', function () { Object.keys(offen).forEach(function (k) { offen[k].rej(new Error('Verbindung geschlossen')); delete offen[k]; }); });
    var cdp = function (methode, params) { return new Promise(function (res, rej) { var id = ++nr; offen[id] = { res: res, rej: rej, methode: methode }; ws.send(JSON.stringify({ id: id, method: methode, params: params || {} })); }); };
    async function auswerte(ausdruck) {   // Runtime.evaluate, Promise abwarten, Wert zurück
      var r = await cdp('Runtime.evaluate', { expression: ausdruck, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('Fehler im Browser: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
      return r.result.value;
    }
    await cdp('Page.enable'); await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false });
    var frameId = (await cdp('Page.getFrameTree')).frameTree.frame.id;
    var seite = {
      /* Inhalt per Page.setDocumentContent setzen, auf readyState «complete» und document.fonts.ready warten, Messung (35c messe) ausführen */
      messe: async function (html, attrName) {
        await cdp('Page.setDocumentContent', { frameId: frameId, html: html });
        await auswerte('new Promise(function (r) { var t0 = Date.now(); (function w() { if (document.readyState === "complete" || Date.now() - t0 > 10000) r(1); else setTimeout(w, 10); })(); })');
        await auswerte(MESSE + '\n;1');
        await auswerte('document.fonts && document.fonts.ready ? document.fonts.ready.then(function () { return 1; }) : 1');
        return await auswerte('(function (a) { window.__messung = null; window.__messeBauen(a)(); return window.__messung; })(' + JSON.stringify(attrName) + ')');
      }
    };
    return { seite: seite, schliesse: raeume };
  } catch (e) { raeume(); throw e; }
}

/* --- Läufer --- */
async function lade(page, src, verteilt) {
  var a = Q.analysiere(src), pf = praefix(), html = Q.stempel(a, pf);
  var m = await page.messe(html, 'data-lw-q-' + pf);
  return { a: a, m: m, f: fuer35g(src, m, verteilt), stempel: html };
}
async function lauf(page, pr, name, src0) {
  var src = src0, runden = [], r, stabil = false;
  for (r = 1; r <= 7; r++) {
    var L = await lade(page, src, pr.verteilt);
    gleich(name + ' R' + r + ': keine Schrift fehlt', L.m.schriftFehlt, []);
    pruefe(name + ' R' + r + ': alle Elemente gestempelt (ohneQ = false)', L.f.ohneQ === false);
    pruefe(name + ' R' + r + ': Messung sieht ' + sections(L.a).length + ' Seiten', L.m.seiten.length === sections(L.a).length);
    L.m.seiten.forEach(function (s, i) { gleich(name + ' R' + r + ': Seite ' + s.id + ' hat Stempel auf allen Kindern', s.kinder.every(function (k) { return k.q > 0; }), true); });
    L.m.seiten.forEach(function (s, i) {
      var sa = sections(L.a)[i];
      if (!(pr.platzAus && pr.platzAus.indexOf(s.id) >= 0)) gleich(name + ' R' + r + ': platz ' + s.id, Math.round(L.f.messung.seiten[i].platz * 100) / 100, platzSoll(L.a, sa));
    });
    var schritte = U.plane(L.f.messung), wirk = schritte.filter(function (x) { return x.art !== 'meldung'; });
    var beschr = schritte.map(function (s) { return beschreibe(L.a, s); }).sort();
    runden.push({ L: L, schritte: schritte, beschr: beschr, wirk: wirk.length });
    if (!wirk.length) { stabil = true; break; }
    if (r > 5) break;
    var neu = U.wende(L.a, schritte);
    pruefe(name + ' R' + r + ': wende liefert Text', typeof neu === 'string');
    if (typeof neu !== 'string') break;
    src = neu;
  }
  return { runden: runden, stabil: stabil, ende: src, wende: runden.filter(function (x) { return x.wirk; }).length };
}

/* Invarianten am Endstand (aus der Messung des Browsers) */
function pruefeInvarianten(name, L, ausnahme) {
  L.f.messung.seiten.forEach(function (s, i) {
    if (ausnahme && ausnahme.indexOf(s.id) >= 0) return;
    var sm = L.m.seiten[i], r = U.rollen(s.kinder), summe = 0;
    s.kinder.forEach(function (k, j) { if (r[j] === 'fluss' || r[j] === 'schluss') summe += k.h; });
    if (s.faden2) {
      pruefe(name + ': Seite ' + s.id + ' Fluss+Schluss ' + summe + ' <= platz ' + s.platz + ' + 0.5', summe <= s.platz + 0.5);
      var unten = 0; sm.kinder.forEach(function (k, j) { if (r[j] === 'fluss' || r[j] === 'schluss') unten = Math.max(unten, k.unten); });
      pruefe(name + ': Seite ' + s.id + ' letzter Block endet über .faden2 (' + unten + ' <= ' + sm.faden2Top + ')', unten <= sm.faden2Top + 0.5);
    } else pruefe(name + ': Seite ' + s.id + ' (ohne .faden2) ohne ueberlauf', s.ueberlauf === undefined);
  });
}

/* Byte-Prüfungen: unberührte Teile bleiben gleich */
function pruefeBytes(name, alt, neu, pr) {
  var aa = Q.analysiere(alt), an = Q.analysiere(neu), sa = sections(aa), sn = sections(an), i;
  var erst = sa.filter(function (s) { return attr(s, 'id') === pr.erste; })[0];
  pruefe(name + ': erste betroffene Seite ' + pr.erste + ' vorhanden', !!erst);
  var k = 0; while (k < alt.length && k < neu.length && alt.charCodeAt(k) === neu.charCodeAt(k)) k++;
  pruefe(name + ': gemeinsamer Anfang (' + k + ' Bytes) reicht bis zur ersten betroffenen Seite (' + (erst ? ort(erst).startOffset : '?') + ')', !!erst && k >= ort(erst).startOffset);
  var ende = ort(sa[sa.length - 1]).endOffset, endeN = ort(sn[sn.length - 1]).endOffset;
  gleich(name + ': Rest der Datei nach der letzten Seite', neu.slice(endeN), alt.slice(ende));
  (pr.unveraendert || []).forEach(function (id) {
    var x = sa.filter(function (s) { return attr(s, 'id') === id; })[0], y = sn.filter(function (s) { return attr(s, 'id') === id; })[0];
    pruefe(name + ': Seite ' + id + ' Byte für Byte gleich', !!x && !!y && secText(aa, x) === secText(an, y));
  });
  sa.forEach(function (x) {   // alle übrigen Seiten: nur Ziffern dürfen sich ändern
    var id = attr(x, 'id'), y = sn.filter(function (s) { return attr(s, 'id') === id; })[0];
    if (!y || (pr.betroffen || []).indexOf(id) >= 0) return;
    gleich(name + ': Seite ' + id + ' nur Ziffern verändert', ziffern(secText(an, y)), ziffern(secText(aa, x)));
  });
  /* Blöcke mit data-b: wörtlich gleich, wo immer sie nachher stehen */
  var vorher = {}, anzahl = {};
  aa.el.forEach(function (n) { var b = attr(n, 'data-b'); if (b) vorher[b] = a_text(aa, n); });
  an.el.forEach(function (n) { var b = attr(n, 'data-b'); if (b) { anzahl[b] = (anzahl[b] || 0) + 1; if (vorher[b] !== undefined) var mitNr = /class="pl"/.test(vorher[b]); pruefe(name + ': Block ' + b + ' wörtlich unverändert' + (mitNr ? ' (ausser Ziffern der Seitenverweise)' : ''), mitNr ? ziffern(vorher[b]) === ziffern(a_text(an, n)) : vorher[b] === a_text(an, n) || (pr.blockAus || []).indexOf(b) >= 0); } });
  Object.keys(vorher).forEach(function (b) { gleich(name + ': Block ' + b + ' kommt genau einmal vor', anzahl[b] || 0, 1); });
  /* Davids Seiten (ohne data-lw-auto): alle noch da, Starttag gleich */
  sa.forEach(function (x) {
    if (attr(x, 'data-lw-auto') === '1') return;
    var id = attr(x, 'id'), y = sn.filter(function (s) { return attr(s, 'id') === id; })[0];
    pruefe(name + ': Davids Seite ' + id + ' noch vorhanden', !!y);
    if (y) gleich(name + ': Davids Seite ' + id + ' Starttag unverändert', an.src.slice(ort(y).startOffset, ort(y).startTag.endOffset), aa.src.slice(ort(x).startOffset, ort(x).startTag.endOffset));
  });
}
function a_text(a, n) { return a.src.slice(ort(n).startOffset, ort(n).endOffset); }

/* --- Proben mit Erwartungen (von Hand aus den Blockhöhen hergeleitet: platz 937 mit h1, 983 ohne) --- */
var PRO = [
  { n: '1 Absatz zu lang', d: 'umbruch-1-absatz.html', erste: 't1', betroffen: ['t1'], unveraendert: ['titel'],
    r1: ['neueSeite t1b nach t1 vorlage t1', 'verschiebe D t1>t1b anfang', 'nummern {"3":4,"4":5} [["t1","t1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'H1', 'A', 'B', 'C', 'faden2']], ['t1b', ['thumbs', 'band', 'D', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']], ['t3', ['thumbs', 'band', 'h1', 'V1', 'faden2']]], neu: ['t1b'] },
  { n: '2 Tabelle + Beschriftung', d: 'umbruch-2-tabelle.html', erste: 't1', betroffen: ['t1'], unveraendert: ['titel'],
    r1: ['neueSeite t1b nach t1 vorlage t1', 'verschiebe T+CAP t1>t1b anfang', 'nummern {"3":4} [["t1","t1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'faden2']], ['t1b', ['thumbs', 'band', 'T', 'CAP', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: ['t1b'] },
  { n: '3 Überschrift mit Folgeblock', d: 'umbruch-3-ueberschrift.html', erste: 't1', betroffen: ['t1'], unveraendert: ['titel'],
    r1: ['neueSeite t1b nach t1 vorlage t1', 'verschiebe H2+D t1>t1b anfang', 'nummern {"3":4} [["t1","t1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'faden2']], ['t1b', ['thumbs', 'band', 'H2', 'D', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: ['t1b'] },
  { n: '4 Kaskade über 3 Seiten', d: 'umbruch-4-kaskade.html', erste: 'k1', betroffen: ['k1', 'k1b', 'k1c'], unveraendert: ['titel'],
    r1: ['neueSeite k1d nach k1c vorlage k1c', 'verschiebe X k1>k1b anfang', 'verschiebe F k1b>k1c anfang', 'verschiebe I k1c>k1d anfang',
      'nummern {"5":6} [["k1","k1b","k1c","k1d"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'faden2']], ['k1b', ['thumbs', 'band', 'X', 'D', 'E', 'faden2']],
      ['k1c', ['thumbs', 'band', 'F', 'G', 'H', 'faden2']], ['k1d', ['thumbs', 'band', 'I', 'faden2']], ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: ['k1d'] },
  { n: '5a Kürzen: Zurückziehen, Seite entfernt', d: 'umbruch-5a-kuerzen.html', erste: 'k1', betroffen: ['k1', 'k1b', 'k1c'], unveraendert: ['titel'],
    r1: ['verschiebe D k1b>k1 ende', 'verschiebe F k1c>k1b ende', 'entferneSeite k1c', 'nummern {"4":3,"5":4} [["k1","k1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'D', 'faden2']], ['k1b', ['thumbs', 'band', 'E', 'F', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] },
  { n: '5b Kürzen: ganze Werkzeug-Seite fällt weg', d: 'umbruch-5b-seite-weg.html', erste: 'k1', betroffen: ['k1', 'k1b'], unveraendert: ['titel'],
    r1: ['verschiebe G k1b>k1 ende', 'entferneSeite k1b', 'nummern {"3":2,"4":3} [["k1"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'G', 'faden2']], ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] },
  { n: '6 Schluss mit .end bleibt unten', d: 'umbruch-6-schluss-end.html', erste: 'k1', betroffen: ['k1'], unveraendert: ['titel'],
    r1: ['neueSeite k1b nach k1 vorlage k1', 'verschiebe C k1>k1b anfang', 'nummern {"3":4} [["k1","k1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'goto', 'end', 'faden2']], ['k1b', ['thumbs', 'band', 'C', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: ['k1b'] },
  { n: '7 Felder, Datei schon verteilt', d: 'umbruch-7-felder.html', verteilt: true, erste: 't1', betroffen: ['t1'], unveraendert: ['titel'],
    r1: ['neueSeite t1b nach t1 vorlage t1', 'verschiebe F2 t1>t1b anfang', 'nummern {"3":4} [["t1","t1b"]]', 'meldung loesung', 'meldung felder'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'A', 'B', 'F1', 'faden2']], ['t1b', ['thumbs', 'band', 'F2', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: ['t1b'],
    extra: function (name, R) { var s = R.runden[0].L.f.messung.seiten[1]; gleich(name + ': Feld-Block F2 hat 2 Felder (div[data-feld] + textarea)', s.kinder.filter(function (k) { return k.felder > 0; }).map(function (k) { return k.felder; }), [2, 2]); } },
  { n: '7b Felder, Datei nicht verteilt', d: 'umbruch-7-felder.html', verteilt: false, erste: 't1', betroffen: ['t1'], unveraendert: ['titel'],
    r1: ['neueSeite t1b nach t1 vorlage t1', 'verschiebe F2 t1>t1b anfang', 'nummern {"3":4} [["t1","t1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'A', 'B', 'F1', 'faden2']], ['t1b', ['thumbs', 'band', 'F2', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: ['t1b'] },
  { n: '8a Davids Seiten: Fluss geht in Davids Folgeseite', d: 'umbruch-8a-david-fluss.html', erste: 'k1', betroffen: ['k1', 'k1b', 'k1c'], unveraendert: ['titel'],
    r1: ['verschiebe D k1>k1b anfang', 'verschiebe F k1c>k1b ende', 'entferneSeite k1c', 'nummern {"4":3,"5":4} [["k1","k1b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'faden2']], ['k1b', ['thumbs', 'band', 'D', 'E', 'F', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] },
  { n: '8b Davids Seite sperrt das Zurückziehen', d: 'umbruch-8b-david-sperre.html', erste: 'titel', betroffen: [], unveraendert: ['titel', 'k1', 'k1b', 'k1c', 't2'],
    r1: [], runden: 0, gleichBleibt: true,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'faden2']], ['k1b', ['thumbs', 'band', 'D', 'E', 'G', 'faden2']],
      ['k1c', ['thumbs', 'band', 'F', 'faden2']], ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] },
  { n: '8c Davids leere Seite wird nicht entfernt', d: 'umbruch-8c-david-leer.html', erste: 'titel', betroffen: [], unveraendert: ['titel', 'k1', 'k1b', 't2'],
    r1: [], runden: 0, gleichBleibt: true,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'faden2']], ['k1b', ['thumbs', 'band', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] },
  { n: '8d Zurückziehen in Davids leere Seite (platz leerer Seiten: ab Unterkante des letzten Kopf-Blocks, 35d 413f21a)', d: 'umbruch-8d-david-leer-nimmt.html', erste: 'k1b', betroffen: ['k1b', 'k1c'], unveraendert: ['titel', 'k1'],
    r1: ['verschiebe G1 k1c>k1b anfang', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['k1', ['thumbs', 'band', 'h1', 'A', 'B', 'C', 'faden2']], ['k1b', ['thumbs', 'band', 'G1', 'faden2']],
      ['k1c', ['thumbs', 'band', 'G2', 'faden2']], ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] },
  { n: '9 Seite ohne .faden2 läuft über (seit nacht/ablehnungen: bricht um wie Word, Seite hat Id)', d: 'umbruch-9-ohne-faden.html', erste: 'titel', betroffen: ['titel', 'titelb'], unveraendert: ['t1'],
    r1: ['meldung loesung', 'neueSeite titelb nach titel vorlage titel', 'nummern {"2":3} [["titel","titelb"]]', 'verschiebe Tx titel>titelb anfang'], runden: 1,
    ende: [['titel', ['h1', 'Tz', 'Ty']], ['titelb', ['Tx']], ['t1', ['thumbs', 'band', 'h1', 'A', 'B', 'faden2']]], neu: [],
    extra: function (name, R) { var s = R.runden[0].L.f.messung.seiten[0]; pruefe(name + ': ueberlauf gemessen (' + Math.round(s.ueberlauf) + ' px)', s.ueberlauf > 0.5 && !s.faden2); } },
  { n: '10 Seitenzahlen über zwei Ketten', d: 'umbruch-10-nummern.html', erste: 't1', betroffen: ['t1', 't3'], unveraendert: ['titel'],
    r1: ['neueSeite t1b nach t1 vorlage t1', 'neueSeite t3b nach t3 vorlage t3', 'verschiebe D t1>t1b anfang', 'verschiebe C3 t3>t3b anfang',
      'nummern {"3":4,"4":5,"5":7} [["t1","t1b"],["t3","t3b"]]', 'meldung loesung'], runden: 1,
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'H1', 'A', 'B', 'C', 'faden2']], ['t1b', ['thumbs', 'band', 'D', 'faden2']],
      ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']], ['t3', ['thumbs', 'band', 'h1', 'A3', 'B3', 'faden2']], ['t3b', ['thumbs', 'band', 'C3', 'faden2']],
      ['t4', ['thumbs', 'band', 'h1', 'R1', 'R2', 'faden2']]], neu: ['t1b', 't3b'], blockAus: ['R1'],
    extra: function (name, R) {
      var t = R.ende;
      pruefe(name + ': Verweise S. 3 -> S. 4, S. 4 -> S. 5, «Seite 2» bleibt', t.indexOf('Wasserkreislauf (S. 4), die Wasserwerke (S. 5) und die Quellen (Seite 2)') >= 0);
      pruefe(name + ': Literaturangabe .lit «S. 3» bleibt', t.indexOf('<span class="lit">Meier 2020, S. 3</span>') >= 0);
    } },
  { n: '11 Unteilbarer Block zu gross', d: 'umbruch-11-zu-gross.html', erste: 'titel', betroffen: [], unveraendert: ['titel', 't1'],
    r1: ['meldung zuGross t1'], runden: 0, gleichBleibt: true, endMeld: ['meldung zuGross t1'], ausnahme: ['t1'],
    ende: [['titel', ['h1', 'Tz']], ['t1', ['thumbs', 'band', 'h1', 'H1', 'A', 'faden2']], ['t2', ['thumbs', 'band', 'h1', 'U1', 'U2', 'faden2']]], neu: [] }
];

async function haupt() {
  var exe = findeChrome();
  if (!exe) { console.log('ROT: ' + KEIN_CHROME); return 1; }
  var browser;
  try { browser = await starteBrowser(exe); } catch (e) { console.log('ROT: nicht gemessen – Chrome (' + exe + ') nicht gestartet: ' + (e && e.message || e)); return 1; }
  var t0 = Date.now();
  try {
    var page = browser.seite;
    for (var i = 0; i < PRO.length; i++) {
      var pr = PRO[i], name = pr.n, src = fs.readFileSync(path.join(PROBEN, pr.d), 'utf8'), f0 = fehler, ok0 = ok, puffer = [], logAlt = console.log;
      if (pr.bekannt) console.log = function (s) { puffer.push(String(s)); };
      var R = await lauf(page, pr, name, src), ersteBeschr = R.runden[0].beschr;
      gleich(name + ': Schritte Runde 1', ersteBeschr, pr.r1.slice().sort());
      pruefe(name + ': stabil nach höchstens 5 Runden', R.stabil && R.wende <= 5);
      gleich(name + ': Runden mit Änderung', R.wende, pr.runden);
      var letzte = R.runden[R.runden.length - 1];
      gleich(name + ': im stabilen Stand nur erwartete Meldungen', letzte.beschr, (pr.endMeld || []).slice().sort());
      gleich(name + ': Seiten und Blöcke im Endstand', enden(R.ende), pr.ende);
      /* neue Seiten: Werkzeug-Seite, ohne data-lz, «Fortsetzung» */
      var an = Q.analysiere(R.ende), sn = sections(an);
      pr.neu.forEach(function (id) {
        var s = sn.filter(function (x) { return attr(x, 'id') === id; })[0];
        pruefe(name + ': neue Seite ' + id + ' ist data-lw-auto="1", ohne data-lz, class="page"', !!s && attr(s, 'data-lw-auto') === '1' && attr(s, 'data-lz') === null && klassen(s).indexOf('page') >= 0);
        pruefe(name + ': neue Seite ' + id + ' trägt «Fortsetzung» im Kopf', !!s && /class="ref"[^>]*>Fortsetzung</.test(secText(an, s)));
      });
      gleich(name + ': Zahl der Seiten', sn.length, pr.ende.length);
      if (pr.gleichBleibt) pruefe(name + ': Datei unverändert (Byte für Byte)', R.ende === src);
      pruefeNummern(name, R.ende);
      pruefeInvarianten(name, letzte.L, pr.ausnahme);
      pruefeBytes(name, src, R.ende, pr);
      /* wende ohne Schritte ändert nichts; plane auf dem Endstand ist wiederholbar (gleiche Antwort) */
      gleich(name + ': wende ohne Schritte = Quelle', U.wende(Q.analysiere(R.ende), []), R.ende);
      var L2 = await lade(page, R.ende, pr.verteilt);
      gleich(name + ': zweite Messung des Endstands gleich', U.plane(L2.f.messung).map(function (s) { return beschreibe(L2.a, s); }).sort(), (pr.endMeld || []).slice().sort());
      if (pr.extra) pr.extra(name, R);
      console.log = logAlt;
      console.log('  ' + name + ': Runde 1 = [' + ersteBeschr.join('; ') + '], Runden mit Änderung = ' + R.wende);
      if (pr.bekannt) {   // bekannte Lücke: Soll-Werte stimmen noch nicht; Abweichungen werden gemeldet, aber nicht als Fehler gezählt
        if (fehler > f0) { puffer.forEach(function (z) { console.log('    ~ ' + z.split('\n').join('\n      ')); }); console.log('  BEKANNT (' + (fehler - f0) + ' Abweichungen von der Soll-Erwartung, nicht als Fehler gezählt): ' + name); fehler = f0; ok = ok0; }
        else console.log('  BEHOBEN: ' + name + ' – Marke «bekannt» in der Probenliste entfernen');
      }
    }
  } finally { browser.schliesse(); }
  var dt = (Date.now() - t0) / 1000;
  pruefe('Laufzeit unter 30 s (' + dt.toFixed(1) + ' s)', dt < 30);
  console.log((ok + fehler) + ' Prüfungen' + (fehler ? ', ' + fehler + ' FEHLER' : ', alle bestanden'));
  return fehler ? 1 : 0;
}
haupt().then(function (c) { process.exit(c); }, function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(1); });
