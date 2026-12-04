/* test-ho-pdf.js: LW.hoPdf (35i-ho-pdf.js), Task 6.2 «HTML-Original bearbeiten»: PDF mit Feldern über Chrome. Mit Attrappen von desktop.fs und
   desktop.childProcess.exec (kein echter Chrome), pdf-lib aus original/lib und dem echten 35h-ho-felder.js. Das Messskript wird zusätzlich mit vm
   syntaktisch geprüft und gegen ein kleines Dokumentmodell gerechnet. NICHT geprüft: echter Chrome (siehe die echte Probe im Bericht), Zeitablauf in der echten App.
   Aufruf: node material-bau/werkzeug/test-ho-pdf.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(name + (x === y ? '' : '\n   ist:  ' + x + '\n   soll: ' + y), x === y); }
function sortiert(o) { if (Array.isArray(o)) return o.map(sortiert); if (o && typeof o === 'object') { var r = {}; Object.keys(o).sort().forEach(function (k) { r[k] = sortiert(o[k]); }); return r; } return o; }
function abgelehnt(p) { return p.then(function () { return null; }, function (e) { return e; }); }

/* POSIX-Zerlegung einer Shell-Zeile (nur Einfachquoten, Backslash ausserhalb), um zu prüfen, was die Shell wirklich sieht */
function zerlege(s) {
  var t = [], cur = null, i = 0;
  while (i < s.length) {
    var c = s[i];
    if (c === "'") { var j = s.indexOf("'", i + 1); if (j < 0) throw new Error('offene Quote: ' + s); cur = (cur || '') + s.slice(i + 1, j); i = j + 1; }
    else if (c === '\\') { cur = (cur || '') + s[i + 1]; i += 2; }
    else if (c === ' ') { if (cur !== null) t.push(cur); cur = null; i++; }
    else if (c === '>' && cur === null) { t.push('>'); i++; }
    else { cur = (cur || '') + c; i++; }
  }
  if (cur !== null) t.push(cur);
  return t;
}

var ctx = { console: console, TextEncoder: TextEncoder, TextDecoder: TextDecoder, setTimeout: setTimeout, clearTimeout: clearTimeout, Date: Date, Math: Math };
ctx.window = ctx; ctx.self = ctx; ctx.LW = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'original', 'lib', 'pdf-lib.min.js'), 'utf8'), ctx, { filename: 'pdf-lib.min.js' });
var L = ctx.PDFLib;
var paar = vm.runInContext('(function (b, h) { return [b, h]; })', ctx);
var FELDER_QUELLE = fs.readFileSync(path.join(P, 'src', 'js', '35h-ho-felder.js'), 'utf8');
var DATEI_QUELLE = fs.readFileSync(path.join(P, 'src', 'js', '35e-ho-datei.js'), 'utf8');
var PARSE5_QUELLE = fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8');
var QUELLE_QUELLE = fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8');
var PDF_QUELLE = fs.readFileSync(path.join(P, 'src', 'js', '35i-ho-pdf.js'), 'utf8');

async function pdfBauen(n) { var d = await L.PDFDocument.create(); for (var i = 0; i < n; i++) d.addPage(paar(595.28, 841.89)); return await d.save(); }
var VA = '<style>@page{size:A4}@media print{#app>div[id^="ansicht-"][hidden]{display:block!important}#app>div[id^="ansicht-"]:not(:first-child){break-before:page}}</style>';   // nacht-par-j: A4 + alle Reiter im Druck sichtbar
var PX_B = 595.28 / 0.75, PX_H = 841.89 / 0.75;
function dom(lage) { return '<html><body><p>x</p><pre id="@MARKE@">' + lage + '</pre></body></html>'; }
function lageJson(o) { return JSON.stringify(o).replace(/[<>&]/g, function (c) { return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4); }); }
var MESSUNG2 = { seiten: [{ i: 1, id: 'cover', b: PX_B, h: PX_H }, { i: 2, id: 't1', b: PX_B, h: PX_H }],
  felder: [{ seite: 2, typ: 'text', name: 't1-f01', x: 60, y: 200, b: 300, h: 80, tu: 'Aufgabe 1: Antwort' }, { seite: 2, typ: 'kaestchen', name: 't1-f02', x: 60, y: 400, b: 14, h: 14, tu: 'Fertig, wenn: ä' }, { seite: 1, typ: 'text', x: 60, y: 100, b: 200, h: 60 }] };

/* opt: lage (DOM-Text oder Funktion), pdfSeiten, ohneChrome (nur Ort k vorhanden), exec (Überschreibung), keineApp, pdfAus, bauart */
function bauen(opt) {
  opt = opt || {};
  var map = {}, befehle = [], inhalte = [], spaeter = [];
  function kopie(b) { return Buffer.from(b); }
  var fsA = {
    readFile: function (p) { if (!(p in map)) return Promise.reject(new Error('ENOENT: ' + p)); return Promise.resolve(kopie(map[p])); },
    writeFile: function (p, b) { map[p] = typeof b === 'string' ? Buffer.from(b) : Buffer.from(b); return Promise.resolve(); },
    mkdir: function (p) { map['DIR ' + p] = 1; return Promise.resolve(); },
    exists: function (p) { return Promise.resolve(p in map || (opt.chromeOrt || []).indexOf(p) >= 0); }
  };
  var lauf = 0;
  var exec = opt.exec || async function (cmd, o) {
    var t = zerlege(cmd); befehle.push({ cmd: cmd, t: t, o: o });
    if (t[0] === 'rm') { delete map[t[t.length - 1]]; return { stdout: '', stderr: '', code: 0 }; }
    if (t[0] === 'pkill') return { stdout: '', stderr: '', code: 0 };
    var url = t[t.length > 3 && t[t.length - 2] === '>' ? t.length - 3 : t.length - 1];
    var datei = decodeURIComponent(url.replace(/^file:\/\//, ''));
    var gelesen = map[datei] ? map[datei].toString('utf8') : null;
    inhalte.push({ lauf: ++lauf, datei: datei, text: gelesen, bytes: map[datei] });
    if (opt.auszeit && opt.auszeit === lauf) return { stdout: '', stderr: '', code: null, signal: 'SIGTERM' };
    if (t.indexOf('--dump-dom') >= 0) {
      var ziel = t[t.length - 1];
      var l = typeof opt.lage === 'function' ? opt.lage() : (opt.lage === undefined ? dom(lageJson(MESSUNG2)) : opt.lage);
      var mk = /BSLAGE-[A-Za-z0-9]+/.exec(gelesen || '');   // Marke dieses Laufs aus der eingespritzten Arbeitsdatei
      map[ziel] = Buffer.from(String(l).split('@MARKE@').join(mk ? mk[0] : 'BSLAGE'));
      return { stdout: '', stderr: 'rauschen', code: 0 };
    }
    var pf = t.filter(function (x) { return x.indexOf('--print-to-pdf=') === 0; })[0];
    if (pf && !opt.keinPdf) map[pf.slice(15)] = Buffer.from(/-m\.pdf$/.test(pf) && opt.markerPdf ? await opt.markerPdf() : await pdfBauen(opt.pdfSeiten || 2));   // nacht-par-j: Marker-PDF
    return { stdout: '', stderr: 'CVDisplayLink', code: opt.keinPdf ? 1 : 0 };
  };
  var D = { fs: fsA, os: { homedir: function () { return Promise.resolve('/Users/x'); } }, childProcess: { exec: exec } };
  var LW = { app: { da: function () { return !opt.keineApp; }, roh: function () { return opt.keineApp ? null : D; }, ordner: { basis: '~/Bau/Lernwerkzeug-Artefakt' },
    speichereDatei: function (n, b) { spaeter.push([n, b]); return Promise.resolve(true); } } };
  var c = { console: console, Promise: Promise, JSON: JSON, Array: Array, Object: Object, String: String, Error: Error, Date: Date, Math: Math, Set: Set, Uint8Array: vm.runInContext('Uint8Array', ctx),
    ArrayBuffer: ArrayBuffer, parseInt: parseInt, RegExp: RegExp, TextDecoder: TextDecoder, TextEncoder: TextEncoder, crypto: require('crypto').webcrypto, setTimeout: setTimeout,
    PDFLib: L, encodeURIComponent: encodeURIComponent, decodeURIComponent: decodeURIComponent };
  c.window = c; c.LW = LW; vm.createContext(c);
  vm.runInContext(PARSE5_QUELLE, c, { filename: 'parse5.js' });
  vm.runInContext(QUELLE_QUELLE, c, { filename: '35b-ho-quelle.js' });
  vm.runInContext(DATEI_QUELLE, c, { filename: '35e-ho-datei.js' });
  if (opt.felderStub) c.LW.hoFelder = opt.felderStub; else vm.runInContext(FELDER_QUELLE, c, { filename: '35h-ho-felder.js' });
  vm.runInContext(PDF_QUELLE, c, { filename: '35i-ho-pdf.js' });
  return { LW: LW, H: LW.hoPdf, map: map, befehle: befehle, inhalte: inhalte, gespeichert: spaeter, ctx: c };
}
var CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
var PF = "/Users/x/Dok ü/a'b $(x) \"c\" `d`;e.html";
function doc(extra) { var d = { titel: 'Mein Dossier', dateiPfad: PF, html: '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><section class="page" id="t1">A</section></body></html>' }; for (var k in extra || {}) d[k] = extra[k]; return d; }
function spuren(w) { return Object.keys(w.map).filter(function (k) { return k.indexOf('DIR ') !== 0; }); }

(async function () {
  /* ---- Schnittstelle, Browser ---- */
  var w0 = bauen({ chromeOrt: [CHROME] });
  pruefe('Schnittstelle', !!(w0.H && w0.H.erzeuge && w0.H.chromePfad && w0.H.speichere && w0.H.messskript));
  var wk = bauen({ keineApp: true });
  var e = await abgelehnt(wk.H.erzeuge(doc()));
  pruefe('ohne App: abgelehnt mit Hinweis', e && e.code === 'keine-app' && /installierten App/.test(e.message) && /PDF mit Feldern/.test(e.message));
  pruefe('ohne App: chromePfad abgelehnt', (await abgelehnt(wk.H.chromePfad())) instanceof Error);
  pruefe('ohne App: kein Befehl', wk.befehle.length === 0);

  /* ---- Chrome-Orte ---- */
  gleich('vier Orte', w0.H.CHROME_ORTE.length, 4);
  gleich('Chrome Ort 1', await w0.H.chromePfad(), CHROME);
  var w1 = bauen({ chromeOrt: ['/Users/x/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] });
  gleich('Chrome Ort 2 mit ~ aufgelöst', await w1.H.chromePfad(), '/Users/x/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  var w2 = bauen({ chromeOrt: [] });
  e = await abgelehnt(w2.H.chromePfad());
  pruefe('kein Chrome: Fehler kein-chrome', e && e.code === 'kein-chrome');

  /* ---- Messskript: Syntax, kein </script, Rechnung ---- */
  var ms = w0.H.messskript;
  var syn = null; try { new vm.Script(ms); } catch (x) { syn = x; }
  (function () { var m = /var FLAGS = \[([\s\S]*?)\];/.exec(PDF_QUELLE), f = m ? m[1] : '';
    pruefe('Chrome-Start: FLAGS enthält --use-mock-keychain', f.indexOf("'--use-mock-keychain'") >= 0);
    pruefe('Chrome-Start: FLAGS enthält --password-store=basic', f.indexOf("'--password-store=basic'") >= 0); })();
  pruefe('Messskript: Syntax gültig', !syn);
  pruefe('Messskript: enthält kein </script', ms.toLowerCase().indexOf('</script') < 0);
  pruefe('Messskript: schreibt BSLAGE', ms.indexOf('BSLAGE') > 0);
  pruefe('Messskript: Selektoren der Aufgabe', ms.indexOf('section.page, div.page') > 0 && ms.indexOf('[data-feld], textarea, input, select, [contenteditable], div.ampelpick') > 0);
  // Dokumentmodell: Seite 1 mit Zoom 0,5 (Rechteck halb so gross wie Layout), Seite 2 ohne
  function el(o) { o.parentElement = o.parentElement || null; o.closest = function (s) { for (var p = this; p; p = p.parentElement) if (p.__sel && s.split(',').some(function (x) { return p.__sel.indexOf(x.trim()) >= 0; })) return p; return null; };
    o.getAttribute = function (n) { return o.attrs && o.attrs[n] !== undefined ? o.attrs[n] : null; }; o.classList = { contains: function (c) { return (o.klassen || []).indexOf(c) >= 0; } };
    o.getBoundingClientRect = function () { return { left: o.l, top: o.t, width: o.w, height: o.h }; }; return o; }
  var s1 = el({ __sel: ['section.page'], id: 'cover', l: 10, t: 10, w: 400, h: 600, offsetWidth: 800, offsetHeight: 1200, tagName: 'SECTION' });
  var s2 = el({ __sel: ['div.page'], id: '', l: 10, t: 700, w: 800, h: 1200, offsetWidth: 800, offsetHeight: 1200, tagName: 'DIV' });
  var tx = el({ tagName: 'TEXTAREA', type: 'textarea', l: 110, t: 110, w: 200, h: 100, parentElement: s1, attrs: { 'data-feld': 'c-f01', 'aria-label': ' Frage  eins ' } });
  var cb = el({ tagName: 'INPUT', type: 'checkbox', l: 30, t: 730, w: 14, h: 14, parentElement: s2, attrs: {} });
  var ver = el({ tagName: 'INPUT', type: 'checkbox', l: 30, t: 760, w: 0, h: 0, parentElement: s2, attrs: {} });
  var lose = el({ tagName: 'TEXTAREA', type: 'textarea', l: 0, t: 0, w: 50, h: 50, parentElement: null, attrs: {} });
  var ra = el({ tagName: 'INPUT', type: 'radio', l: 50, t: 800, w: 12, h: 12, parentElement: s2, attrs: { name: 'g1', value: 'ja' } });
  var ampel = el({ tagName: 'DIV', type: undefined, klassen: ['ampelpick'], l: 100, t: 800, w: 60, h: 20, parentElement: s2, attrs: { 'data-feld': 'amp-f01', 'aria-label': 'Ampel Frage' } });
  var ai1 = el({ tagName: 'I', l: 100, t: 800, w: 16, h: 16, parentElement: ampel, attrs: { 'class': 'gr on' } });
  var ai2 = el({ tagName: 'I', l: 120, t: 800, w: 16, h: 16, parentElement: ampel, attrs: { 'class': 'ro' } });
  var aib = el({ tagName: 'B', l: 140, t: 800, w: 16, h: 16, parentElement: ampel, attrs: {} });
  ampel.children = [ai1, aib, ai2];
  var kinder = {};
  var out = [];
  var fakeDoc = { readyState: 'complete', fonts: { ready: { then: function (f) { f(); } } }, body: { appendChild: function (n) { out.push(n); } },
    createElement: function () { return { }; }, querySelector: function () { return null; },
    querySelectorAll: function (sel) { if (sel.indexOf('section.page') === 0) return [s1, s2]; return [tx, cb, ver, lose, ra, ampel]; } };
  [s1, s2, tx, cb, ver, lose, ra, ampel, ai1, ai2, aib].forEach(function (x) { x.children = x.children || []; });
  var mctx = { document: fakeDoc, window: { addEventListener: function () {} }, setTimeout: function (f) { f(); }, JSON: JSON, Array: Array, String: String, Math: Math };
  vm.createContext(mctx); vm.runInContext(ms, mctx);
  var lage = out.length ? JSON.parse(out[0].textContent) : null;
  pruefe('Messskript: schreibt <pre id="BSLAGE">', out.length === 1 && out[0].id === 'BSLAGE' && lage);
  if (lage) {
    gleich('Seiten', lage.seiten, [{ i: 1, id: 'cover', b: 800, h: 1200 }, { i: 2, id: 's2', b: 800, h: 1200 }]);
    gleich('Felder: Zahl (unsichtbar und seitenlos fehlen, Ampel = 2 Kästchen)', lage.felder.length, 5);
    gleich('Zoom herausgerechnet: Textfeld', sortiert(lage.felder[0]), sortiert({ seite: 1, typ: 'text', x: 200, y: 200, b: 400, h: 200, name: 'c-f01', tu: 'Frage eins' }));
    gleich('Kästchen auf Seite 2', sortiert(lage.felder[1]), sortiert({ seite: 2, typ: 'kaestchen', x: 20, y: 30, b: 14, h: 14 }));
    gleich('Radio mit Gruppe', sortiert(lage.felder[2]), sortiert({ seite: 2, typ: 'radio', x: 40, y: 100, b: 12, h: 12, gruppe: 'g1', option: 'ja' }));
    gleich('Ampel: ein Kästchen je <i>, Name aus data-feld + Klasse', sortiert(lage.felder.slice(3)), sortiert([
      { seite: 2, typ: 'kaestchen', x: 90, y: 100, b: 16, h: 16, name: 'amp-f01-gr', tu: 'Ampel Frage (gr)' },
      { seite: 2, typ: 'kaestchen', x: 110, y: 100, b: 16, h: 16, name: 'amp-f01-ro', tu: 'Ampel Frage (ro)' }]));
  }

  /* ---- Messskript: Feld-Erkennung (istFeld) auf einem Dokumentmodell; Nachbau mit tagName, type, getAttribute, parentElement.closest ---- */
  (function () {
    function mk(tag, attrs, eltern, typ) {
      var o = { tagName: tag.toUpperCase(), type: typ, attrs: attrs || {}, parentElement: eltern || null, children: [], l: 0, t: 0, w: 100, h: 20 };
      o.getAttribute = function (n) { return o.attrs[n] !== undefined ? o.attrs[n] : null; };
      o.classList = { contains: function () { return false; } };
      o.getBoundingClientRect = function () { return { left: o.l, top: o.t, width: o.w, height: o.h }; };
      o.closest = function (s) {   // [attribut]-Selektoren, ab dem Element selbst, wie im Browser
        var m = /^\[([a-z-]+)\]$/.exec(s); if (!m) return null;   // andere Selektoren (z. B. label): keine Treffer im Nachbau
        for (var p = o; p; p = p.parentElement) if (p.attrs[m[1]] !== undefined) return p;
        return null;
      };
      return o;
    }
    function messen(bauer) {
      var seite = mk('section', {}); seite.id = 'p1'; seite.offsetWidth = 800; seite.offsetHeight = 1200; seite.w = 800; seite.h = 1200;
      var liste = bauer(seite);
      liste.forEach(function (x, i) { x.t = 10 + i * 30; });   // je Element eine eigene Zeile, damit man sie unterscheidet
      var out = [], d = { readyState: 'complete', fonts: null, body: { appendChild: function (n) { out.push(n); } },
        createElement: function () { return {}; }, querySelector: function () { return null; },
        querySelectorAll: function (sel) { return sel.indexOf('section.page') === 0 ? [seite] : liste; } };
      var c = { document: d, window: { addEventListener: function () {} }, setTimeout: function (f) { f(); }, JSON: JSON, Array: Array, String: String, Math: Math };
      vm.createContext(c); vm.runInContext(ms, c);
      var l = out.length ? JSON.parse(out[0].textContent) : null;
      return l && l.felder ? l.felder.map(function (f) { return Math.round((f.y - 10) / 30); }) : null;   // Indizes der erkannten Elemente
    }
    function einzeln(name, tag, attrs, typ, soll) {
      gleich('istFeld: ' + name, messen(function (s) { return [mk(tag, attrs, s, typ)]; }), soll ? [0] : []);
    }
    /* nacht-par-j: dieselbe Erkennung im Markierskript (Reiter-Dossiers); Auswahlwerte, Farbe nur im Farblauf */
    (function () {
      var seite = mk('section', {}), sel = mk('select', {}, seite, 'select-one'), farben = [];
      sel.options = [{ text: 'Bitte wählen', value: '' }, { text: ' Wer? ', value: 'w' }]; sel.selectedIndex = 1;
      sel.style = { setProperty: function (k, v) { farben.push(k + '=' + v); } };
      var liste = [mk('input', {}, seite, 'text'), mk('input', {}, seite, 'hidden'), mk('input', {}, seite, 'checkbox'), mk('input', {}, seite, 'radio'), sel,
        mk('div', { contenteditable: '' }, seite), mk('div', { contenteditable: 'false' }, seite), mk('textarea', {}, seite, 'textarea')];
      liste[3].attrs = { name: 'g', value: 'v1' };
      liste.forEach(function (x) { if (!x.style) x.style = { setProperty: function () {} }; });
      function lauf(farbig) {
        var out = [], d = { readyState: 'complete', fonts: null, body: { appendChild: function (n) { out.push(n); } }, createElement: function () { return {}; }, querySelector: function () { return null; },
          querySelectorAll: function () { return liste; } };
        var c = { document: d, window: { addEventListener: function () {} }, setTimeout: function (f) { f(); }, JSON: JSON, Array: Array, String: String, Math: Math };
        vm.createContext(c); vm.runInContext(bauen().H.markierskript('M1', farbig), c);
        return out.length ? JSON.parse(out[0].textContent) : null;
      }
      var m0 = lauf(false);
      gleich('Markierskript: Arten und Nummern (input, Kästchen, Radio, select, contenteditable, textarea; hidden und false fehlen)', m0.felder.map(function (f) { return f.n + ':' + f.typ; }),
        ['1:text', '2:kaestchen', '3:radio', '4:auswahl', '5:text', '6:text']);
      gleich('Markierskript: select mit Optionen und Wert', [m0.felder[3].optionen, m0.felder[3].wert], [['Bitte wählen', 'Wer?'], 'Wer?']);
      gleich('Markierskript: Radio mit Gruppe und Option', [m0.felder[2].gruppe, m0.felder[2].option], ['g', 'v1']);
      pruefe('Markierskript: ohne Farbe keine Stiländerung', farben.length === 0);
      var m1 = lauf(true);
      pruefe('Markierskript: Farblauf schreibt nichts, färbt rgb(1,0,4) für die Auswahlliste', m1 === null && farben.indexOf('background=rgb(1,0,4)') >= 0);
    })();
    einzeln('input ohne Typ -> Feld', 'input', {}, undefined, true);
    einzeln('input type="" -> Feld', 'input', {}, '', true);
    einzeln('input text -> Feld', 'input', {}, 'text', true);
    einzeln('input number -> Feld', 'input', {}, 'number', true);
    einzeln('input date -> Feld', 'input', {}, 'date', true);
    einzeln('input hidden -> kein Feld', 'input', {}, 'hidden', false);
    einzeln('input button -> kein Feld', 'input', {}, 'button', false);
    einzeln('input password -> kein Feld', 'input', {}, 'password', false);
    ['submit', 'reset', 'image', 'file', 'range', 'color'].forEach(function (t) { einzeln('input ' + t + ' -> kein Feld', 'input', {}, t, false); });
    einzeln('input TEXT gross -> Feld', 'input', {}, 'TEXT', true);
    einzeln('input PASSWORD gross -> kein Feld', 'input', {}, 'PASSWORD', false);
    einzeln('select -> Feld', 'select', {}, 'select-one', true);
    einzeln('contenteditable="" -> Feld', 'div', { contenteditable: '' }, undefined, true);
    einzeln('contenteditable="true" -> Feld', 'div', { contenteditable: 'true' }, undefined, true);
    einzeln('contenteditable="false" -> kein Feld', 'div', { contenteditable: 'false' }, undefined, false);
    einzeln('div ohne contenteditable -> kein Feld', 'div', {}, undefined, false);
    gleich('istFeld: verschachtelt contenteditable -> nur das äusserste', messen(function (s) {
      var a = mk('div', { contenteditable: '' }, s), b = mk('div', { contenteditable: 'true' }, a);
      return [a, b];
    }), [0]);
    gleich('istFeld: contenteditable=false aussen, innen true -> innen zählt', messen(function (s) {
      var a = mk('div', { contenteditable: 'false' }, s), b = mk('div', { contenteditable: 'true' }, a);
      return [a, b];
    }), [1]);
    gleich('istFeld: gemischte Liste behält Reihenfolge', messen(function (s) {
      return [mk('input', {}, s, 'text'), mk('input', {}, s, 'hidden'), mk('select', {}, s), mk('input', {}, s, 'button'), mk('div', { contenteditable: 'false' }, s), mk('div', { contenteditable: '' }, s)];
    }), [0, 2, 5]);
  })();

  /* ---- einspritzen und BSLAGE lesen ---- */
  var H = w0.H;
  var m1 = H.einspritzen('<html><body>A</body></html>');
  pruefe('einspritzen vor </body>', /<script>[\s\S]*<\/script><\/body><\/html>$/.test(m1) && m1.indexOf('A<script>') > 0);
  pruefe('einspritzen ohne </body> am Ende', /^<p>x<\/p>\n<script>/.test(H.einspritzen('<p>x</p>')));
  pruefe('einspritzen: letztes </BODY ', /<script>[\s\S]*<\/script><\/BODY >/.test(H.einspritzen('<body>&lt;/body></body></BODY >')));
  /* Befund A1 Nr. 5: echtes body-Ende laut Parser, nicht die Textsuche im Schlussfenster */
  (function () {
    var tag = '<script>' + H.messskript + '<\/script>';
    function stelle(name, text, pos) { gleich(name, H.einspritzen(text), pos < 0 ? text + '\n' + tag : text.slice(0, pos) + tag + text.slice(pos)); }
    var a = '<html><body>A</body><!-- </body> --></html>';
    stelle('einspritzen: </body> im Kommentar nach dem Ende', a, a.indexOf('</body>'));
    var b = '<html><body>A</body>\n<!-- ' + new Array(5000).join('z') + ' --></html>';
    stelle('einspritzen: echtes </body> weiter als 4000 Zeichen vor dem Ende', b, b.indexOf('</body>'));
    var c2 = '<html><body>A</body></html><!-- </body> -->';
    stelle('einspritzen: Kommentar hinter </html>', c2, c2.indexOf('</body>'));
    var d2 = '<body><script>var s = "</body>";<\/script><p>t</p></body>';
    stelle('einspritzen: </body> im Skripttext', d2, d2.lastIndexOf('</body>'));
    var e2 = '<html><body>A<!-- </body> --></html>';
    stelle('einspritzen: nur </body> im Kommentar, kein echtes Ende: ans Ende', e2, -1);
    var f2 = '<html><body>A</body></html>\r\n';
    stelle('einspritzen: Zeilenenden bleiben', f2, f2.indexOf('</body>'));
    gleich('leseLage: Array ist keine Lage', H.leseLage('<pre id="BSLAGE">[1,2]</pre>'), null);
    gleich('leseLage: Zahl ist keine Lage', H.leseLage('<pre id="BSLAGE">5</pre>'), null);
    gleich('leseLage: &nbsp; wird dekodiert', H.leseLage('<pre id="BSLAGE">{&quot;a&quot;:&quot;x&nbsp;y&quot;}</pre>'), { a: 'x\u00a0y' });
    gleich('leseLage: numerische und benannte Entitäten', H.leseLage('<pre id="BSLAGE">{&quot;a&quot;:&quot;&#39;&#x41;&apos;&amp;amp;&quot;}</pre>'), { a: "'A'&amp;" });
  })();
  /* ---- Befund 4: Marke je Lauf, gefälschtes BSLAGE aus der Quelldatei zählt nicht ---- */
  {
    var fake = '<pre id="BSLAGE">{"seiten":[{"i":1,"id":"fake","b":1,"h":1}],"felder":[]}</pre>', echt = '<pre id="BSLAGE-abc123">{"seiten":[],"felder":[],"echt":1}</pre>';
    gleich('leseLage mit Marke: Fälschung davor wird übergangen', H.leseLage('<body>' + fake + echt + '</body>', 'BSLAGE-abc123'), { seiten: [], felder: [], echt: 1 });
    gleich('leseLage mit Marke: nur Fälschung -> null', H.leseLage('<body>' + fake + '</body>', 'BSLAGE-abc123'), null);
    gleich('leseLage ohne Marke: zwei Treffer -> null', H.leseLage('<body>' + fake + fake + '</body>'), null);
    gleich('leseLage ohne Marke: ein Treffer wie bisher', H.leseLage('<body>' + fake + '</body>').felder, []);
    var ins = H.einspritzen('<html><body>A</body></html>', 'BSLAGE-abc123');
    pruefe('einspritzen mit Marke: Marke steht im Skript', ins.indexOf('BSLAGE-abc123') > 0);
    var sk = /<script>([\s\S]*)<\/script>/.exec(ins)[1], out2 = [];
    var c2 = { document: { readyState: 'complete', fonts: null, body: { appendChild: function (n) { out2.push(n); } }, createElement: function () { return {}; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; } },
      window: { addEventListener: function () {} }, setTimeout: function (f) { f(); }, JSON: JSON, Array: Array, String: String, Math: Math };
    vm.createContext(c2); vm.runInContext(sk, c2);
    pruefe('Messskript mit Marke: pre trägt die Marke als id', out2.length === 1 && out2[0].id === 'BSLAGE-abc123');
    var wfl = bauen({ chromeOrt: [CHROME], lage: '<html><body>' + fake + dom(lageJson(MESSUNG2)).replace('<html><body>', '') });   // Quelle fälscht BSLAGE, echte Messung steht dahinter
    var rfl = await wfl.H.erzeuge(doc());
    pruefe('erzeuge: gefälschtes BSLAGE der Quelle zählt nicht, echte Lage wird benutzt', rfl.mitFelder === true && rfl.seiten === 2);
  }
  gleich('leseLage mit Entitäten', H.leseLage('<pre id="BSLAGE">{&quot;a&quot;:&quot;x &amp; y&quot;}</pre>'), { a: 'x & y' });
  gleich('leseLage ohne pre', H.leseLage('<html></html>'), null);
  gleich('leseLage kaputt', H.leseLage('<pre id="BSLAGE">{nein</pre>'), null);

  /* ---- Hauptfall ---- */
  var w = bauen({ chromeOrt: [CHROME] });
  var r = await w.H.erzeuge(doc());
  pruefe('Ergebnis: mit Feldern, Prüfung grün', r.mitFelder === true && r.pruefung && r.pruefung.ok === true && r.meldungen.length === 0);
  gleich('Anzahl Felder', r.anzahl, { text: 2, kaestchen: 1, auswahl: 0 });   // nacht-par-e: auswahl
  var pd = await L.PDFDocument.load(r.pdf);
  gleich('PDF: Felder', pd.getForm().getFields().map(function (f) { return f.getName(); }).sort(), ['cover-f01', 't1-f01', 't1-f02']);
  var tus = [];
  pd.getPages().forEach(function (pg) { var an = pg.node.Annots(); for (var i = 0; an && i < an.size(); i++) { var a = pd.context.lookup(an.get(i)); var t = a.get(L.PDFName.of('TU')); if (t) tus.push(pd.context.lookup(t).decodeText()); } });
  gleich('TU je Feld (Beschriftung)', tus.sort(), ['Aufgabe 1: Antwort', 'Fertig, wenn: ä']);
  var ex = w.befehle.filter(function (b) { return b.t[0] !== 'rm' && b.t[0] !== 'pkill'; });
  gleich('zwei Chrome-Läufe', ex.length, 2);
  pruefe('Lauf 1 ist die Messung, Lauf 2 der Druck', ex[0].t.indexOf('--dump-dom') >= 0 && ex[1].t.indexOf('--dump-dom') < 0 && ex[1].t.some(function (x) { return /^--print-to-pdf=.*\.pdf$/.test(x); }));
  ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions',
    '--use-mock-keychain', '--password-store=basic', '--virtual-time-budget=30000'].forEach(function (s) {
    pruefe('Lauf 1 Schalter ' + s, ex[0].t.indexOf(s) >= 0); pruefe('Lauf 2 Schalter ' + s, ex[1].t.indexOf(s) >= 0); });
  // Entscheid David 03.12.: Netz beim Druck erlaubt, darum fehlt --host-resolver-rules in beiden Läufen bewusst
  pruefe('kein --host-resolver-rules (Netz erlaubt)', ex.every(function (b) { return !b.t.some(function (x) { return x.indexOf('--host-resolver-rules') === 0; }); }));
  pruefe('Lauf 1 Fenster 1400,2000', ex[0].t.indexOf('--window-size=1400,2000') >= 0);
  pruefe('Lauf 2 ohne Kopf-/Fusszeile', ex[1].t.indexOf('--no-pdf-header-footer') >= 0);
  gleich('Chrome-Pfad ist das Programm', [ex[0].t[0], ex[1].t[0]], [CHROME, CHROME]);
  var prof = ex.map(function (b) { return b.t.filter(function (x) { return x.indexOf('--user-data-dir=') === 0; })[0]; });
  pruefe('frisches Profil je Lauf (verschieden)', prof[0] && prof[1] && prof[0] !== prof[1]);
  pruefe('Profil unter Temp der App', /^--user-data-dir=\/Users\/x\/Bau\/Lernwerkzeug-Artefakt\/Temp\/chrome-profil-/.test(prof[0]));
  pruefe('Messung leitet in Datei um', ex[0].t[ex[0].t.length - 2] === '>' );
  gleich('Zeitgrenze je Lauf', [ex[0].o.timeout, ex[1].o.timeout], [120000, 120000]);
  // Arbeitsdatei
  var adr = '/Users/x/Dok ü/.a\'b $(x) "c" `d`;e.html.lw-druck.html';
  gleich('Lauf 1 liest die versteckte Arbeitsdatei neben dem Original', w.inhalte[0].datei, adr);
  gleich('Lauf 2 dieselbe Datei', w.inhalte[1].datei, adr);
  pruefe('Adresse je Teil kodiert (Leerzeichen, ü, Anführungszeichen)', ex[0].t[ex[0].t.length - 3 + 0 - 0] !== undefined && ex[0].t.some(function (x) { return x.indexOf('file:///Users/x/Dok%20%C3%BC/.a') === 0 && x.indexOf(' ') < 0 && x.indexOf('%22c%22') > 0; }));
  pruefe('Lauf 1: Messskript drin', w.inhalte[0].text.indexOf('BSLAGE') > 0 && w.inhalte[0].text.indexOf('<script>') > 0);
  pruefe('Lauf 2: kein Messskript', w.inhalte[1].text.indexOf('BSLAGE') < 0 && w.inhalte[1].text.indexOf('<script>') < 0);
  // nacht-par-j: Lauf 2 = Quelle mit A4-Vorgabe gleich nach <head> (sonst unverändert)
  pruefe('Lauf 2: Quelle unverändert ausser A4-Vorgabe (nach BOM)', w.inhalte[1].text === '\uFEFF' + doc().html.replace('<head>', '<head>' + VA));
  pruefe('kein <base>', w.inhalte[0].text.indexOf('<base') < 0 && w.inhalte[1].text.indexOf('<base') < 0);
  pruefe('Arbeitsdatei mit BOM', w.inhalte[1].bytes[0] === 0xEF && w.inhalte[1].bytes[1] === 0xBB && w.inhalte[1].bytes[2] === 0xBF);
  gleich('nach dem Lauf: nichts übrig', spuren(w), []);
  var rms = w.befehle.filter(function (b) { return b.t[0] === 'rm'; }).map(function (b) { return b.t[b.t.length - 1]; });
  pruefe('Profile gelöscht', rms.filter(function (x) { return /\/chrome-profil-/.test(x); }).length === 2);
  pruefe('Arbeitsdatei, PDF und DOM-Datei gelöscht', rms.indexOf(adr) >= 0 && rms.some(function (x) { return /lw-druck-.*\.pdf$/.test(x); }) && rms.some(function (x) { return /lw-druck-.*\.txt$/.test(x); }));
  pruefe('rm nur mit -rf --', w.befehle.filter(function (b) { return b.t[0] === 'rm'; }).every(function (b) { return b.t[1] === '-rf' && b.t[2] === '--'; }));
  var folge = w.befehle.map(function (b) { return b.t[0] === 'rm' ? 'R' : (b.t.indexOf('--dump-dom') >= 0 ? 'M' : 'D'); }).join('');
  pruefe('Reihenfolge M vor D, alle R nach D ausser Profil 1 (' + folge + ')', folge.indexOf('M') < folge.indexOf('D') && folge.lastIndexOf('R') > folge.indexOf('D'));

  /* ---- Quoting: genau ein Token für den Namen ---- */
  var namen = ["a'b", 'a$b', 'a"b', 'a`b', 'a;b', 'a b', "x'$(y)\"z`;'"];
  namen.forEach(function (n) { pruefe('q(' + n + ') bleibt ein Token', zerlege(w.LW.hoDatei.q(n)).length === 1 && zerlege(w.LW.hoDatei.q(n))[0] === n); });
  pruefe('kein Befehl hat Roh-$ ausserhalb von Quoten', w.befehle.every(function (b) { return b.cmd.replace(/'(?:[^']|'\\'')*'/g, '').indexOf('$') < 0; }));
  pruefe('die Shell sieht den Dateinamen mit Sonderzeichen nur als Teil einer Adresse oder eines Tokens', ex[0].t.length > 10);

  /* ---- Titel und Speichern ---- */
  var ws = bauen({ chromeOrt: [CHROME] });
  var rs = await ws.H.speichere(doc({ titel: 'Lernpfad LS 2.08.pdf' }));
  gleich('speichereDatei mit Titel.pdf', ws.gespeichert.map(function (x) { return x[0]; }), ['Lernpfad LS 2.08.pdf']);
  pruefe('speichereDatei bekommt die Bytes mit Feldern', ws.gespeichert[0][1] === rs.pdf && rs.gespeichert === true);

  /* ---- Fehler in Lauf 2: Aufräumen trotzdem ---- */
  var wf = bauen({ chromeOrt: [CHROME], keinPdf: true });
  e = await abgelehnt(wf.H.erzeuge(doc()));
  pruefe('kein PDF: Fehler kein-pdf', e && e.code === 'kein-pdf');
  gleich('kein PDF: trotzdem alles gelöscht', spuren(wf), []);
  pruefe('nach dem Fehler läuft ein neuer Aufruf wieder', (await abgelehnt(wf.H.erzeuge(doc()))).code === 'kein-pdf');
  var wf2 = bauen({ chromeOrt: [CHROME], exec: async function (c) { var t = zerlege(c); if (t[0] === 'rm') return { code: 0, stdout: '', stderr: '' }; throw new Error('Spawn kaputt'); } });
  e = await abgelehnt(wf2.H.erzeuge(doc()));
  pruefe('exec wirft: Fehler (kein Hängenbleiben)', e instanceof Error);

  /* ---- Zeitablauf ---- */
  var wz = bauen({ chromeOrt: [CHROME], auszeit: 2 });
  e = await abgelehnt(wz.H.erzeuge(doc()));
  pruefe('Zeitablauf: Fehler auszeit mit Meldung', e && e.code === 'auszeit' && /120 s/.test(e.message));
  var pk = wz.befehle.filter(function (b) { return b.t[0] === 'pkill'; });
  pruefe('Zeitablauf: pkill auf das Profil dieses Laufs', pk.length === 1 && pk[0].t[1] === '-9' && pk[0].t[2] === '-f' && /^\[u\]ser-data-dir=\\?\/?/.test(pk[0].t[3]) && /chrome-profil-/.test(pk[0].t[3]) && pk[0].t[3].indexOf('[u]ser') === 0);
  gleich('Zeitablauf: alles gelöscht', spuren(wz), []);
  var wz1 = bauen({ chromeOrt: [CHROME], auszeit: 1 });
  e = await abgelehnt(wz1.H.erzeuge(doc()));
  pruefe('Zeitablauf in der Messung ebenfalls gemeldet', e && e.code === 'auszeit');
  gleich('Zeitablauf Messung: alles gelöscht', spuren(wz1), []);
  var wz3 = bauen({ chromeOrt: [CHROME], exec: async function (c) { var t = zerlege(c); if (t[0] === 'rm' || t[0] === 'pkill') return { code: 0, stdout: '', stderr: '' }; var x = new Error('timed out'); x.killed = true; x.signal = 'SIGTERM'; throw x; } });
  e = await abgelehnt(wz3.H.erzeuge(doc()));
  pruefe('Zeitablauf als geworfener Fehler (killed)', e && e.code === 'auszeit');

  /* ---- Seitenzahl-Abweichung ---- */
  var wa = bauen({ chromeOrt: [CHROME], pdfSeiten: 3 });
  r = await wa.H.erzeuge(doc());
  pruefe('Seitenzahl ungleich: PDF ohne Felder', r.mitFelder === false && (await L.PDFDocument.load(r.pdf)).getForm().getFields().length === 0);
  pruefe('Seitenzahl ungleich, Nachmessen im Druck nicht lesbar: Meldung nennt 3 und 2', r.meldungen.length === 2 && /nicht lesen/.test(r.meldungen[0]) && /3 Seiten/.test(r.meldungen[1]) && /2/.test(r.meldungen[1]));
  gleich('Seitenzahl ungleich: nichts übrig', spuren(wa), []);

  /* ---- D8: Bauart ohne Seiten ---- */
  var wd = bauen({ chromeOrt: [CHROME] });
  r = await wd.H.erzeuge(doc({ bauart: 'D' }));
  pruefe('D: PDF ohne Felder, Hinweis (Eingabestellen nicht lesbar: Mock liefert keine Markerliste)', r.mitFelder === false && r.meldungen.length === 1 && /Eingabestellen liessen sich nicht lesen/.test(r.meldungen[0]));
  pruefe('D (nacht-par-j): Markierlauf M mit Markierskript, danach Druck ohne Skript', wd.befehle.filter(function (b) { return b.t[0] !== 'rm'; }).length === 2 && wd.inhalte[0].text.indexOf('markieren') > 0 && wd.inhalte[1].text.indexOf('<script>') < 0);
  gleich('D: nichts übrig', spuren(wd), []);
  var wd2 = bauen({ chromeOrt: [CHROME], lage: dom(lageJson({ seiten: [], felder: [] })) });
  r = await wd2.H.erzeuge(doc());
  pruefe('Messung ohne Seiten (E/F): PDF ohne Felder, Hinweis', r.mitFelder === false && r.ohneSeiten === true && /nicht lesen|keine Felder/.test(r.meldungen[0]));
  pruefe('E/F: drei Läufe (Messung, Markierlauf, Druck)', wd2.befehle.filter(function (b) { return b.t[0] !== 'rm'; }).length === 3);

  /* ---- BSLAGE fehlt, Messfehler, keine Felder ---- */
  var wl = bauen({ chromeOrt: [CHROME], lage: '<html><body>nix</body></html>' });
  r = await wl.H.erzeuge(doc());
  pruefe('BSLAGE fehlt: PDF ohne Felder, Meldung', r.mitFelder === false && /nicht messen/.test(r.meldungen[0]) && r.pdf.length > 100);
  var wl2 = bauen({ chromeOrt: [CHROME], lage: dom(lageJson({ fehler: 'kaputt' })) });
  r = await wl2.H.erzeuge(doc());
  pruefe('Messfehler: PDF ohne Felder, Meldung mit Grund', r.mitFelder === false && /kaputt/.test(r.meldungen[0]));
  var wl3 = bauen({ chromeOrt: [CHROME], lage: dom(lageJson({ seiten: [{ i: 1, id: 'a', b: PX_B, h: PX_H }, { i: 2, id: 'b', b: PX_B, h: PX_H }], felder: [] })) });
  r = await wl3.H.erzeuge(doc());
  pruefe('keine Felder gefunden: PDF, Meldung', r.mitFelder === false && /keine Felder/.test(r.meldungen[0]));
  var wl4 = bauen({ chromeOrt: [CHROME], lage: dom(lageJson({ seiten: MESSUNG2.seiten, felder: [{ seite: 2, typ: 'text', name: 'dop', x: 1, y: 1, b: 100, h: 50 }, { seite: 1, typ: 'text', name: 'dop', x: 1, y: 1, b: 100, h: 50 }] })) });
  r = await wl4.H.erzeuge(doc());
  pruefe('doppelter Feldname (nacht/ablehnungen): PDF mit Feldern dop und dop_2, Hinweis', r.mitFelder === true && r.meldungen.some(function (m) { return /doppelt/.test(m) && /_2/.test(m); }));
  if (r.mitFelder) { var fdop = (await L.PDFDocument.load(r.pdf)).getForm().getFields().map(function (f) { return f.getName(); }).sort(); gleich('doppelter Feldname: Namen', fdop, ['dop', 'dop_2']); }

  /* ---- pruefe rot: Meldung, PDF bleibt ---- */
  var stub = { setze: function (b) { return Promise.resolve(b); }, pruefe: function () { return Promise.resolve({ ok: false, befunde: [{ pruefung: 'schriften', bestanden: false, text: 'Type3-Schrift Mulish' }, { pruefung: 'tabs', bestanden: true, text: 'ok' }] }); } };
  var wp = bauen({ chromeOrt: [CHROME], felderStub: stub });
  r = await wp.H.erzeuge(doc());
  pruefe('Prüfung rot: Meldung mit Befund, PDF kommt trotzdem', r.mitFelder === true && r.pruefung.ok === false && r.meldungen.length === 1 && /Type3-Schrift/.test(r.meldungen[0]));

  var stub3 = { setze: function (b) { return Promise.resolve(b); }, pruefe: function () { return Promise.resolve({ ok: false, befunde: [{ pruefung: 'keine_type3', bestanden: false, text: 'Type-3-Schrift im PDF auf Seite 2' }] }); } };
  var w3 = bauen({ chromeOrt: [CHROME], felderStub: stub3 });
  r = await w3.H.erzeuge(doc());
  pruefe('Type3: nur Warnung, PDF mit Feldern bleibt', r.mitFelder === true && r.meldungen.length === 1 && /^Warnung: Type-3/.test(r.meldungen[0]) && /gültig/.test(r.meldungen[0]));

  /* ---- kein Pfad: Temp ---- */
  var wn = bauen({ chromeOrt: [CHROME] });
  r = await wn.H.erzeuge(doc({ dateiPfad: undefined }));
  pruefe('ohne Dateipfad: Arbeitsdatei im Temp-Ordner', /\/Temp\/\.dokument\.html\.lw-druck\.html$/.test(wn.inhalte[0].datei));
  /* ---- nacht-par-j: A4-Vorgabe für den Druck (Chrome headless druckt ohne @page-Grösse US Letter) ---- */
  (function () {
    var H2 = bauen().H, V = VA;
    gleich('A4: gleich nach <head>', H2.a4Vorgabe('<!DOCTYPE html><html><head><title>t</title></head><body>x</body></html>'),
      '<!DOCTYPE html><html><head>' + V + '<title>t</title></head><body>x</body></html>');
    gleich('A4: <head> mit Attributen', H2.a4Vorgabe('<!doctype html>\n<html lang="de"><head data-x="1">\n<style>@page{size:A4 landscape}</style></head></html>'),
      '<!doctype html>\n<html lang="de"><head data-x="1">' + V + '\n<style>@page{size:A4 landscape}</style></head></html>');
    pruefe('A4: eigene @page-Grösse der Datei steht danach (gewinnt)', (function () { var x = H2.a4Vorgabe('<!DOCTYPE html><html><head><style>@page{size:A4 landscape}</style></head></html>'); return x.indexOf(V) < x.indexOf('landscape'); })());
    gleich('A4: ohne <head>-Tag nach dem Doctype', H2.a4Vorgabe('<!DOCTYPE html><p>x</p>'), '<!DOCTYPE html>' + V + '<p>x</p>');
    gleich('A4: ohne Doctype und ohne <head> vorn', H2.a4Vorgabe('<p>x</p>'), V + '<p>x</p>');
    gleich('A4: BOM bleibt vorn', H2.a4Vorgabe('\uFEFF<!DOCTYPE html><html><head></head></html>'), '\uFEFF<!DOCTYPE html><html><head>' + V + '</head></html>');
    gleich('A4: <head> im Kommentar zählt nicht', H2.a4Vorgabe('<!DOCTYPE html><!-- <head> --><html><head></head></html>'), '<!DOCTYPE html><!-- <head> --><html><head>' + V + '</head></html>');
  })();
  var wa = bauen({ chromeOrt: [CHROME] });
  await wa.H.erzeuge(doc({ bauart: 'D' }));
  pruefe('A4: auch beim Druck ohne Felder (Bauart D)', wa.inhalte[wa.inhalte.length - 1].text.indexOf('@page{size:A4}') > 0);
  var wm = bauen({ chromeOrt: [CHROME] });
  await wm.H.erzeuge(doc());
  pruefe('A4: nicht im Messlauf', wm.inhalte[0].text.indexOf('@page{size:A4}') < 0 && wm.inhalte[1].text.indexOf('@page{size:A4}') > 0);

  /* ---- nacht-par-j: Dossiers ohne feste Seiten (Reiter, Lernbegleiter): Felder über Farbmarken ---- */
  (function () {
    var ms = bauen().H.markierskript('BSLAGE-x', true), ms0 = bauen().H.markierskript('BSLAGE-x', false), syn2 = null;
    try { new vm.Script(ms); new vm.Script(ms0); } catch (x) { syn2 = x; }
    pruefe('Markierskript: Syntax gültig, kein </script, mit und ohne Farbe', !syn2 && ms.toLowerCase().indexOf('</script') < 0 && ms.indexOf('true);') > 0 && ms0.indexOf('false);') > 0);
  })();
  async function markerPdf(n) {
    var d = await L.PDFDocument.create(), p1 = d.addPage(paar(595.28, 841.89)), p2 = d.addPage(paar(595.28, 841.89));
    for (var z = 2; z < (n || 2); z++) d.addPage(paar(595.28, 841.89));
    p1.drawRectangle({ x: 75, y: 700, width: 150, height: 30, color: L.rgb(1 / 255, 0, 1 / 255) });          // n = 1 (Text)
    p2.drawRectangle({ x: 75, y: 600, width: 12, height: 12, color: L.rgb(1 / 255, 0, 2 / 255) });           // n = 2 (Kästchen)
    p2.drawRectangle({ x: 75, y: 500, width: 120, height: 20, color: L.rgb(1 / 255, 0, 3 / 255) });          // n = 3 (Auswahl)
    p2.drawRectangle({ x: 300, y: 300, width: 50, height: 50, color: L.rgb(0.2, 0.2, 0.2) });                // kein Marker
    return await d.save();
  }
  var mliste = { marker: true, felder: [{ n: 1, typ: 'text', tu: 'Frage 1' }, { n: 2, typ: 'kaestchen', name: 'k-eins' }, { n: 3, typ: 'auswahl', optionen: ['Bitte wählen', 'Wer?', 'Wo?'], wert: 'Wo?' }, { n: 4, typ: 'radio', gruppe: 'g', option: 'x' }] };
  var wr = bauen({ chromeOrt: [CHROME], lage: dom(lageJson(mliste)), markerPdf: markerPdf });
  r = await wr.H.erzeuge(doc({ bauart: 'D' }));
  pruefe('Reiter: PDF mit Feldern, 1 Text, 1 Kästchen, 1 Auswahlliste', r.mitFelder === true && r.anzahl.text === 1 && r.anzahl.kaestchen === 1 && r.anzahl.auswahl === 1);
  pruefe('Reiter: Meldung «1 von 4 Eingabestellen nicht sichtbar»', r.meldungen.some(function (m) { return /^1 von 4 Eingabestellen/.test(m); }));
  var fo = (await L.PDFDocument.load(r.pdf)).getForm();
  gleich('Reiter: Feldnamen', fo.getFields().map(function (f) { return f.getName(); }).sort(), ['f001', 'f003', 'k-eins']);
  pruefe('Reiter: Arten Text, Auswahlliste (Optionen, Wert), Kästchen', fo.getTextField('f001') && fo.getCheckBox('k-eins') && fo.getDropdown('f003').getOptions().length === 3 && fo.getDropdown('f003').getSelected()[0] === 'Wo?');
  var lm = await wr.H.markerLage(await markerPdf());
  gleich('markerLage: Seite, Lage in px, Teile', [lm.felder[1], lm.felder[2], lm.felder[3]].map(function (f) { return [f.seite, f.x, f.y, f.b, f.h, f.teile]; }),
    [[1, 100, 149.19, 200, 40, 1], [2, 100, 306.52, 16, 16, 1], [2, 100, 429.19, 160, 26.67, 1]]);
  pruefe('Reiter: Arbeitsdatei im Markierlauf mit Farbskript, Druck ohne Skript, alles gelöscht', wr.inhalte[1].text.indexOf('true);') > 0 && wr.inhalte[2].text.indexOf('<script>') < 0 && spuren(wr).length === 0);
  /* nacht/ablehnungen (35h:67): A-Datei, deren Druck anders umbricht (3 statt 2 Seiten): Felder werden im Druck selbst gemessen, statt wegzufallen */
  var dumps = 0, wu = bauen({ chromeOrt: [CHROME], pdfSeiten: 3, markerPdf: function () { return markerPdf(3); },
    lage: function () { return ++dumps === 1 ? dom(lageJson(MESSUNG2)) : dom(lageJson(mliste)); } });
  r = await wu.H.erzeuge(doc());
  pruefe('35h:67 anderer Umbruch: PDF mit Feldern aus der Druckmessung', r.mitFelder === true && r.seiten === 3 && r.anzahl.text === 1 && r.anzahl.kaestchen === 1 && r.anzahl.auswahl === 1);
  pruefe('35h:67 Meldung nennt den anderen Umbruch und das Nachmessen', r.meldungen.some(function (m) { return /3 Seiten/.test(m) && /im Druck selbst gemessen/.test(m); }));
  pruefe('35h:67 Felder liegen im PDF auf den Seiten des Drucks', (await L.PDFDocument.load(r.pdf)).getForm().getFields().length === 3 && spuren(wu).length === 0);
  var wr2 = bauen({ chromeOrt: [CHROME], lage: dom(lageJson(mliste)), markerPdf: markerPdf, pdfSeiten: 3 });
  r = await wr2.H.erzeuge(doc({ bauart: 'D' }));
  pruefe('Reiter: Seitenzahl Marker-PDF ≠ Druck-PDF: ohne Felder, Meldung', r.mitFelder === false && r.meldungen.some(function (m) { return /3 Seiten/.test(m); }));
  /* Foliensatz */
  var H3 = bauen().H, folie = '<!DOCTYPE html><html><head></head><body><div id="stage"></div><script>.slide{x} const DATA = {"slides": []}<\/script></body></html>';
  pruefe('Foliensatz: A4 quer, jede Folie eine Seite', H3.a4Vorgabe(folie).indexOf('@page{size:A4 landscape;margin:0}') > 0 && H3.a4Vorgabe(folie).indexOf('break-after:page') > 0);
  pruefe('kein Foliensatz: keine Folienregel', H3.a4Vorgabe(doc().html).indexOf('landscape') < 0);
  /* Auswahlliste in 35h */
  var HF = bauen().LW.hoFelder, pdf2 = await HF.setze(await pdfBauen(1), { seiten: [{ i: 1, id: 's', b: PX_B, h: PX_H }], felder: [{ seite: 1, typ: 'auswahl', name: 'a1', optionen: ['x', 'y'], x: 50, y: 50, b: 120, h: 24 }] });
  var dd = (await L.PDFDocument.load(pdf2)).getForm().getDropdown('a1');
  gleich('Auswahlliste: /Ch mit Optionen', dd.getOptions(), ['x', 'y']);

  /* ---- dateitext hat Vorrang vor html ---- */
  var wt = bauen({ chromeOrt: [CHROME] });
  await wt.H.erzeuge(doc({ dateitext: '<html><body><section class="page" id="t1">DT</section></body></html>' }));
  pruefe('doc.dateitext wird gedruckt (vor html)', wt.inhalte[1].text.indexOf('>DT<') > 0 && wt.inhalte[1].text.indexOf('>A<') < 0);
  /* ---- Quelle aus Datei, wenn doc.html fehlt ---- */
  var wq = bauen({ chromeOrt: [CHROME] });
  wq.map[PF] = Buffer.from('<html><body><section class="page" id="t1">Q</section></body></html>');
  r = await wq.H.erzeuge(doc({ html: undefined }));
  pruefe('Quelle aus der Datei gelesen', wq.inhalte[0].text.indexOf('>Q<') > 0);

  /* ---- nacht-par-e: <select> -> Auswahlfeld (Choice /Ch mit /Opt) ---- */
  (function () {
    function el2(o) { o.getAttribute = function (n) { return o.attrs && o.attrs[n] !== undefined ? o.attrs[n] : null; }; o.hasAttribute = function (n) { return !!(o.attrs && o.attrs[n] !== undefined); };
      o.classList = { contains: function () { return false; } }; o.getBoundingClientRect = function () { return { left: o.l, top: o.t, width: o.w, height: o.h }; }; o.children = o.children || []; return o; }
    var sp = el2({ id: 'p1', l: 0, t: 0, w: 800, h: 1200, offsetWidth: 800, offsetHeight: 1200, tagName: 'SECTION' });
    var o1 = el2({ text: 'Ja', value: 'Ja', attrs: {} }), o2 = el2({ text: '  Nein ', value: 'Nein', attrs: { selected: '' } });
    var se = el2({ tagName: 'SELECT', type: 'select-one', l: 100, t: 50, w: 120, h: 20, parentElement: sp, attrs: { 'data-feld': 'auswahl1', 'aria-label': 'Wahl' }, options: [o1, o2], selectedIndex: 1 });
    var sl = el2({ tagName: 'SELECT', type: 'select-one', l: 100, t: 100, w: 120, h: 60, parentElement: sp, attrs: { 'data-feld': 'liste1', size: '3' }, options: [o1], selectedIndex: 0 });
    var aus = [], fd = { readyState: 'complete', fonts: { ready: { then: function (f) { f(); } } }, body: { appendChild: function (n) { aus.push(n); } }, createElement: function () { return {}; }, querySelector: function () { return null; },
      querySelectorAll: function (sel) { if (sel.indexOf('section.page') === 0) return [sp]; return [se, sl]; } };
    var mc = { document: fd, window: { addEventListener: function () {} }, setTimeout: function (f) { f(); }, JSON: JSON, Array: Array, String: String, Math: Math };
    vm.createContext(mc); vm.runInContext(ms, mc);
    var lg = aus.length ? JSON.parse(aus[0].textContent) : { felder: [] };
    pruefe('Auswahl: Messskript fragt select ab', /querySelectorAll\('[^']*\bselect\b/.test(ms));
    gleich('Auswahl: Klappliste gemessen', sortiert(lg.felder[0] || {}), sortiert({ seite: 1, typ: 'auswahl', x: 100, y: 50, b: 120, h: 20, name: 'auswahl1', tu: 'Wahl', optionen: ['Ja', 'Nein'], liste: false, wert: 'Nein' }));
    gleich('Auswahl: Liste (size 3) gemessen', sortiert(lg.felder[1] || {}), sortiert({ seite: 1, typ: 'auswahl', x: 100, y: 100, b: 120, h: 60, name: 'liste1', optionen: ['Ja'], liste: true }));
  })();
  var MESSUNG3 = { seiten: [{ i: 1, id: 't1', b: PX_B, h: PX_H }], felder: [{ seite: 1, typ: 'auswahl', name: 'auswahl1', x: 60, y: 100, b: 160, h: 24, optionen: ['Ja', 'Nein', 'Teilweise'], liste: false, wert: 'Nein', tu: 'Wahl' },
    { seite: 1, typ: 'auswahl', name: 'liste1', x: 60, y: 200, b: 160, h: 80, optionen: ['A', 'B'], liste: true }, { seite: 1, typ: 'text', name: 'feld1', x: 60, y: 300, b: 200, h: 40 }] };
  var w3 = bauen({ chromeOrt: [CHROME], lage: dom(lageJson(MESSUNG3)), pdfSeiten: 1 });
  var r3 = await w3.H.erzeuge(doc());
  pruefe('Auswahl: PDF mit Feldern, Prüfung grün' + (r3.pruefung ? ' ' + JSON.stringify(r3.pruefung.befunde.filter(function (b) { return !b.bestanden; })) : '') + ' ' + JSON.stringify(r3.meldungen), r3.mitFelder === true && r3.pruefung && r3.pruefung.ok === true);
  gleich('Auswahl: Anzahl', r3.anzahl, { text: 1, kaestchen: 0, auswahl: 2 });
  var pd3 = await L.PDFDocument.load(r3.pdf), ch = [];
  pd3.getPages().forEach(function (pg) { var an = pg.node.Annots(); for (var i = 0; an && i < an.size(); i++) { var d = pd3.context.lookup(an.get(i)), ft = d.get(L.PDFName.of('FT')); if (ft && ft.toString() === '/Ch') { var op = pd3.context.lookup(d.get(L.PDFName.of('Opt'))).asArray().map(function (x) { return pd3.context.lookup(x).decodeText(); }); var ff = d.get(L.PDFName.of('Ff')); ch.push([pd3.context.lookup(d.get(L.PDFName.of('T'))).decodeText(), op, ff ? pd3.context.lookup(ff).asNumber() : 0]); } } });
  gleich('Auswahl: /FT /Ch mit /Opt, Klappliste mit Combo-Flag', ch.sort(), [['auswahl1', ['Ja', 'Nein', 'Teilweise'], 131072], ['liste1', ['A', 'B'], 0]]);
  var fx = pd3.getForm().getFields().map(function (f) { return f.getName() + ':' + (f instanceof L.PDFDropdown ? 'PDFDropdown' : f instanceof L.PDFOptionList ? 'PDFOptionList' : f instanceof L.PDFTextField ? 'PDFTextField' : '?'); }).sort();
  gleich('Auswahl: pdf-lib liest Dropdown und Liste', fx, ['auswahl1:PDFDropdown', 'feld1:PDFTextField', 'liste1:PDFOptionList']);
  gleich('Auswahl: vorgewählter Wert', pd3.getForm().getDropdown('auswahl1').getSelected(), ['Nein']);

  /* ---- zwei Läufe gleichzeitig ---- */
  var wg = bauen({ chromeOrt: [CHROME] });
  var a = wg.H.erzeuge(doc()), b2 = wg.H.erzeuge(doc());
  e = await abgelehnt(b2);
  pruefe('zweiter gleichzeitiger Aufruf abgelehnt', e && e.code === 'laeuft');
  await a;

  console.log((fehler ? 'ROT: ' : 'GRÜN: ') + fehler + ' Fehler, ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABSTURZ: ' + (e && e.stack || e)); process.exit(1); });
