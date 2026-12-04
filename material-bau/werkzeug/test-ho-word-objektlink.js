/* test-ho-word-objektlink.js (nacht/ablehnungen): Word-Export, Sprung an einem Objekt (früher «in Word nicht möglich und weggelassen», 45-export-word.js)
   wird interner Link: w:hyperlink w:anchor um den Lauf mit dem Bild, Textmarke am Ziel (Block oder Seitenanfang). Dazu: Animationen/Übergänge im Bericht.
   Aufruf: node material-bau/werkzeug/test-ho-word-objektlink.js   (ohne Browser; Umgebung wie test-word-anker.js) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(name + (x === y ? '' : '\n   ist:  ' + x + '\n   soll: ' + y), x === y); }
function bibPfad(n) { var a = path.join(P, 'neu/lib', n), b = path.join(P, 'original/lib', n); return fs.existsSync(a) ? a : b; }
var JSZip = require(bibPfad('jszip.min.js'));
var PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

/* ---------- Umgebung (eine je Version von 45-export-word.js) ---------- */
function umgebung(datei45) {
  var k = { console: { log: console.log, warn: function () {}, error: console.error }, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, RegExp: RegExp, String: String, Promise: Promise,
    Map: Map, Uint8Array: Uint8Array, ArrayBuffer: ArrayBuffer, DataView: DataView, TextEncoder: TextEncoder, TextDecoder: TextDecoder, Buffer: Buffer, setTimeout: setTimeout, clearTimeout: clearTimeout,
    atob: function (s) { return Buffer.from(s, 'base64').toString('binary'); },
    document: { addEventListener: function () {}, getElementById: function () { return null; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
      body: { appendChild: function () {}, classList: { add: function () {} } }, documentElement: { style: {} }, head: { appendChild: function () {} }, createDocumentFragment: function () { return { appendChild: function () {} }; },
      createElement: function () {
        var e = { content: { textContent: '', childNodes: [] }, style: {}, setAttribute: function () {}, appendChild: function () {} };
        Object.defineProperty(e, 'innerHTML', { set: function (h) { e.content.childNodes = h ? [{ nodeType: 3, nodeValue: String(h) }] : []; }, get: function () { return ''; } });
        return e;
      } },
    navigator: {}, addEventListener: function () {}, matchMedia: function () { return { matches: false, addEventListener: function () {} }; } };
  k.window = k; k.self = k; k.globalThis = k; vm.createContext(k);
  function lade(f, voll) { vm.runInContext(fs.readFileSync(voll ? f : path.join(P, 'src', 'js', f), 'utf8'), k, { filename: voll ? path.basename(f) : f }); }
  ['00-kern.js', '06-modell.js', '06b-story.js', '06c-kaskade.js'].forEach(function (f) { lade(f); });
  var LW = k.LW;
  function leerFn() { return function () {}; }
  LW.editor = new Proxy({}, { get: function (o, n) { return n in o ? o[n] : leerFn(); }, set: function (o, n, v) { o[n] = v; return true; } });
  LW.ui = new Proxy({ el: function () { return { appendChild: function () {}, setAttribute: function () {} }; } }, { get: function (o, n) { return n in o ? o[n] : leerFn(); } });
  LW.befehl = leerFn(); LW.funktionEcht = leerFn(); LW.an = leerFn(); LW.dateiname = function (n) { return n; };
  var reihe = JSON.parse(fs.readFileSync(path.join(P, 'src/REIHENFOLGE.json'), 'utf8')).filter(function (x) { return /^js\//.test(x); }).map(function (x) { return x.slice(3); });
  reihe.slice(4, reihe.indexOf('45-export-word.js')).forEach(function (f) { try { lade(f); } catch (e) { /* braucht DOM: für den Export nicht nötig */ } });
  LW.saeubern = function (h) { return h; };
  LW.objekte = { gewaehlteRahmen: function () { return []; }, finde: function () { return null; }, alsPng: function () { return Promise.resolve({ bytes: PNG, mime: 'image/png' }); } };   // nach dem Laden (13-objekte.js würde es ersetzen)
  lade(bibPfad('docx.iife.js'), true); vm.runInContext('globalThis.docx = docx;', k);
  var D = k.docx, PB = D.Packer.toBuffer.bind(D.Packer);
  function blob(b) { return { type: 'application/octet-stream', arrayBuffer: function () { return Promise.resolve(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); } }; }
  D.Packer.toBlob = function (x) { return PB(x).then(blob); };   // Node kennt toBlob nicht
  k.JSZip = { loadAsync: function (bl) {   // die Nachbearbeitung (Gruppen, Ketten, Stile) lädt JSZip im Fenster; hier: dieselbe Bibliothek mit Node-Ausgabe
    return bl.arrayBuffer().then(function (ab) { return JSZip.loadAsync(Buffer.from(ab)); }).then(function (z) {
      return { file: function (n, c) { return arguments.length > 1 ? z.file(n, c) : z.file(n); }, generateAsync: function () { return z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }).then(blob); } };
    });
  } };
  lade(datei45, true);
  return { LW: LW, D: D, W: LW.docxExport.intern };
}
var neu = umgebung(path.join(P, 'src/js/45-export-word.js')), LW = neu.LW;
function bl(id, t) { return { id: id, typ: 'absatz', vorlage: 'standard', html: t, liste: null, ausrichtung: null }; }
function bild(id, link) { return { id: id, typ: 'form', form: 'rechteck', x: 40, y: 60, b: 30, h: 20, link: link }; }
function ausfuehren(d) {
  var kopie = LW.story && LW.story.kopie ? LW.story.kopie(d) : d;
  return LW.docxExport.erzeuge(kopie).then(function (b) { return b.arrayBuffer(); }).then(function (ab) { return JSZip.loadAsync(Buffer.from(ab)); })
    .then(function (z) { MEDIEN = Object.keys(z.files).filter(function (n) { return /^word\/media\//.test(n); }); return z.file('word/document.xml').async('string'); })
    .then(function (x) { return { xml: x, meldungen: (LW.docxExport.meldungen || []).slice() }; });
}
var MEDIEN = [];
function anz(s, re) { return (s.match(re) || []).length; }
// reine Funktion
var lx = LW.docxExport.linkXml('<w:p><w:r><w:t>a</w:t></w:r><w:r><w:drawing><wp:docPr id="1" name="lw_b3Form"/></w:drawing></w:r></w:p>');
gleich('linkXml: Lauf mit Bild in w:hyperlink, Marke weg', [lx.n, lx.xml], [1, '<w:p><w:r><w:t>a</w:t></w:r><w:hyperlink w:anchor="lw_b3" w:history="1"><w:r><w:drawing><wp:docPr id="1" name="Form"><a:hlinkClick xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" r:id="rIdLWSprung1"/></wp:docPr></w:drawing></w:r></w:hyperlink></w:p>']);
var ohne = '<w:p><w:r><w:drawing><wp:docPr id="1" name="Form"/></w:drawing></w:r></w:p>';
pruefe('linkRels: Beziehung auf #Textmarke', LW.docxExport.linkRels('<Relationships></Relationships>', lx.ziele) === '<Relationships><Relationship Id="rIdLWSprung1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="#lw_b3" TargetMode="External"/></Relationships>');
pruefe('linkXml: ohne Marke unverändert', LW.docxExport.linkXml(ohne).xml === ohne);

var d = LW.neuesDokument('T', 'dokument');
d.seiten[0].rahmen[0].bloecke = [bl('b1', 'Eins'), bl('b2', 'Zwei')];
d.seiten[0].rahmen.push(bild('o1', '#b2'));
d.seiten[0].rahmen.push(bild('o2', 'naechste'));
d.seiten[0].rahmen.push(bild('o3', 'https://example.org/'));
d.seiten[0].rahmen.push(bild('o4', '#gibtsnicht'));
var s2 = JSON.parse(JSON.stringify(d.seiten[0])); s2.id = 's2x'; s2.rahmen = s2.rahmen.slice(0, 1); s2.rahmen[0].id = 'rz2'; s2.rahmen[0].bloecke = [];
d.seiten.push(s2);
d.seiten[0].animationen = [{ id: 'a1' }, { id: 'a2' }]; d.seiten[1].uebergang = 'blende';
// GIF-Bild im Text (früher «Bildtyp image/gif wird nicht unterstützt» und Platzhalter): als GIF in word/media
var GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
LW.medien = Object.assign(LW.medien || {}, { hole: function (id) { return id === 'gif1' ? { typ: 'image/gif', name: 'g.gif', bpx: 1, hpx: 1, bytes: function () { return new Uint8Array(GIF); } } : null; } });
d.seiten[0].rahmen[0].bloecke.push({ id: 'bg', typ: 'bild', medienId: 'gif1', b: 20, v: 1, alt: 'G' });
ausfuehren(d).then(function (r) {
  var x = r.xml;
  pruefe('Sprung #b2: Link auf Textmarke lw_b2', /<w:hyperlink w:anchor="lw_b2" w:history="1"><w:r>(?:(?!<\/w:r>)[\s\S])*<w:drawing>/.test(x));
  pruefe('Textmarke lw_b2 vorhanden', /<w:bookmarkStart w:name="lw_b2" w:id="\d+"\/>/.test(x));
  pruefe('Sprung «naechste» auf leere Seite: Link und Textmarke lw_seite_2', x.indexOf('w:anchor="lw_seite_2"') > 0 && /w:name="lw_seite_2"/.test(x));
  pruefe('Webadresse bleibt a:hlinkClick', anz(x, /<a:hlinkClick /g) >= 1);
  pruefe('keine Marke übrig', !/[]/.test(x));
  pruefe('Sprung ins Leere: Meldung', r.meldungen.some(function (m) { return m.indexOf('führt ins Leere') >= 0; }));
  pruefe('alte Ablehnung «in Word nicht möglich» weg', !r.meldungen.some(function (m) { return m.indexOf('in Word nicht möglich') >= 0; }));
  pruefe('GIF als Bild in word/media (kein Platzhalter)', MEDIEN.some(function (n) { return /\.gif$/.test(n); }) && !r.meldungen.some(function (m) { return /Bildtyp/.test(m); }));
  pruefe('Animationen und Übergänge im Bericht', r.meldungen.some(function (m) { return m.indexOf('2 Animationen und ein Übergang fehlen in der Word-Datei') >= 0; }));
  require('fs').writeFileSync(process.env.LW_DOCX_AUS || '/dev/null', x);
}).catch(function (e) { fehler++; console.log('FEHLER: Ausnahme ' + (e && e.stack || e)); }).then(function () {
  console.log((fehler ? 'ROT' : 'GRÜN') + ': ' + ok + ' bestanden' + (fehler ? ', ' + fehler + ' Fehler' : ''));
  process.exit(fehler ? 1 : 0);
});
