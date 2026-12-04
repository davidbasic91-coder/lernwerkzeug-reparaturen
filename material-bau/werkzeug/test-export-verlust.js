/* test-export-verlust.js: K1, LW.exportVerlust(doc, ziel): Was geht beim Export verloren? (aus dem Dokument gelesen, ohne Export)
   Aufruf: node material-bau/werkzeug/test-export-verlust.js
   Lädt 40-export-pdf.js, 42-export-pptx.js und 45-export-word.js mit Attrappen; je Ziel ein Fall mit und einer ohne Verlust. */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..');
var ok = 0, fehler = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(n, a, b) { pruefe(n + ' ' + JSON.stringify(a), JSON.stringify(a) === JSON.stringify(b)); }
function hat(liste, teil) { return liste.some(function (t) { return t.indexOf(teil) >= 0; }); }

var LW = {
  ui: { el: function () { return {}; } }, editor: {}, zustand: {},
  befehl: function () {}, funktionEcht: function () {},
  rahmenBloecke: function (r) { return r.bloecke || []; },
  FARBEN_VORGABE: {}, dateiname: function (n) { return n; }
};
var ctx = { window: null, console: console, LW: LW, Promise: Promise, Map: Map, Uint8Array: Uint8Array, ArrayBuffer: ArrayBuffer, DataView: DataView,
  TextEncoder: TextEncoder, TextDecoder: TextDecoder, setTimeout: setTimeout, Buffer: Buffer, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, String: String };
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
['45-export-word.js', '42-export-pptx.js', '40-export-pdf.js'].forEach(function (f) {
  var d = path.join(P, 'src/js', f); vm.runInContext(fs.readFileSync(d, 'utf8'), ctx, { filename: d });
});
var V = function (doc, ziel) { return LW.exportVerlust(doc, ziel); };

/* Attrappen-Dokumente */
function doc(art, rahmen, extra) {
  var d = { art: art, vorlagen: { u1: { ebene: 1 }, standard: { ebene: 0 } }, seiten: [{ id: 's1', rahmen: rahmen }, { id: 's2', rahmen: [] }] };
  Object.keys(extra || {}).forEach(function (k) { d[k] = extra[k]; });
  return d;
}
function text(bloecke, extra) { var r = { id: 'r1', typ: 'text', bloecke: bloecke }; Object.keys(extra || {}).forEach(function (k) { r[k] = extra[k]; }); return r; }
var schlicht = doc('dokument', [text([{ id: 'b1', typ: 'absatz', vorlage: 'standard', html: 'Nur Text' }])]);
var voll = doc('dokument', [text([
  { id: 'b1', typ: 'absatz', vorlage: 'u1', html: 'Kapitel' },
  { id: 'b2', typ: 'absatz', vorlage: 'standard', html: 'Siehe <a href="https://example.org">hier</a>' },
  { id: 'b3', typ: 'feld', art: 'einzeilig', beschriftung: 'Name' }])]);

/* ---------- pdf ---------- */
gleich('pdf ohne Verlust', V(schlicht, 'pdf'), []);
var pdfMit = doc('dokument', [{ id: 'm', typ: 'medium', bloecke: [] }], { kommentare: [{ id: 'k' }] });
pdfMit.seiten[1].aufnahme = { medienId: 'x' };
var p = V(pdfMit, 'pdf');
pruefe('pdf: Sprachaufnahmen', hat(p, 'Sprachaufnahmen sind im PDF nicht enthalten'));
pruefe('pdf: Kommentare', hat(p, 'Kommentare sind im PDF nicht enthalten'));
pruefe('pdf: Medien', hat(p, 'Ein Video oder Ton steht im PDF nur als Vorschaubild'));
pruefe('pdf: keine Lesezeichen-Meldung', !hat(V(voll, 'pdf'), 'Lesezeichen'));

/* ---------- broschuere ---------- */
gleich('broschuere ohne Verlust', V(schlicht, 'broschuere'), []);
var b = V(voll, 'broschuere');
pruefe('broschuere: Links, Lesezeichen, Formularfelder', b.length === 1 && b[0] === 'Links, Lesezeichen und Formularfelder fehlen in der Broschüre. Brauchst du sie, speichere mit ‹Als PDF speichern›.');
gleich('broschuere nur Lesezeichen', V(doc('dokument', [text([{ id: 'b1', typ: 'absatz', vorlage: 'u1', html: 'Kapitel' }])]), 'broschuere'), ['Lesezeichen fehlen in der Broschüre. Brauchst du sie, speichere mit ‹Als PDF speichern›.']);
gleich('broschuere nur Link am Objekt', V(doc('dokument', [{ id: 'o', typ: 'bild', link: 'https://x.ch', bloecke: [] }]), 'broschuere'), ['Links fehlen in der Broschüre. Brauchst du sie, speichere mit ‹Als PDF speichern›.']);
gleich('broschuere Präsentation: nichts', V(doc('praesentation', voll.seiten[0].rahmen), 'broschuere'), []);

/* ---------- doppelseiten ---------- */
ctx.LW.bogenAktiv = function (d) { return d.bogen ? { erste: 'rechts' } : null; };
gleich('doppelseiten ohne Bogen', V(voll, 'doppelseiten'), []);
var dv = doc('dokument', voll.seiten[0].rahmen, { bogen: true });
gleich('doppelseiten mit Verlust', V(dv, 'doppelseiten'), ['Links, Lesezeichen und Formularfelder fehlen im PDF mit Doppelseiten. Brauchst du sie, speichere mit ‹Als PDF speichern›.']);
gleich('doppelseiten ohne Verlust', V(doc('dokument', schlicht.seiten[0].rahmen, { bogen: true }), 'doppelseiten'), []);

/* ---------- docx ---------- */
gleich('docx ohne Verlust', V(schlicht, 'docx'), []);
var w = V(voll, 'docx');
pruefe('docx: Feld wird Linie', w.length === 1 && w[0] === 'Ein Ausfüllfeld wird in Word zu einer Linie zum Schreiben von Hand.');
gleich('docx: Feld mit Schutz «felder» bleibt Feld', V(doc('dokument', voll.seiten[0].rahmen, { schutz: { art: 'felder' } }), 'docx'), []);
gleich('docx: Ankreuzfeld bleibt Feld', V(doc('dokument', [text([{ id: 'c', typ: 'feld', art: 'ankreuz' }])]), 'docx'), []);
var wd = doc('dokument', [{ id: 'o', typ: 'bild', link: '@s2', bloecke: [] }, { id: 'm', typ: 'medium', bloecke: [] }], { bogen: true });
wd.seiten[1].aufnahme = { medienId: 'x' };
w = V(wd, 'docx');
pruefe('docx: Sprung am Objekt auf eine Seite geht mit (nacht/ablehnungen)', !hat(w, 'Sprung an einem Objekt'));
pruefe('docx: Sprung am Objekt ins Leere', hat(V(doc('dokument', [{ id: 'o', typ: 'bild', link: '#weg', bloecke: [] }]), 'docx'), 'Ein Sprung an einem Objekt führt ins Leere'));
pruefe('docx: Sprachaufnahmen', hat(w, 'Sprachaufnahmen sind in Word nicht enthalten'));
pruefe('docx: Video nur Vorschaubild', hat(w, 'in Word nur als Vorschaubild'));
pruefe('docx: Doppelseiten', hat(w, 'Word zeigt die Seiten einzeln'));
ctx.LW.ebenen = { ausgabe: function (d, r) { return !r.verborgen; } };
pruefe('docx: Ebene aus', hat(V(doc('dokument', [{ id: 'v', typ: 'bild', verborgen: true, bloecke: [] }]), 'docx'), 'Ein Objekt auf einer ausgeblendeten'));
var wp = doc('praesentation', [], { master: { elemente: [{}] } });
wp.seiten[0].animationen = [{ ziel: 'x' }];
w = V(wp, 'docx');
pruefe('docx: Folienmaster und Animationen', hat(w, 'Folienmasters') && hat(w, 'Animationen und Übergänge'));
ctx.LW.hintergrund = function (d, s) { return s.id === 's2' ? '#FF0000' : '#FFFFFF'; };
pruefe('docx: verschiedene Hintergründe', hat(V(schlicht, 'docx'), 'nur einen Hintergrund'));

/* ---------- pptx ---------- */
delete ctx.LW.hintergrund;
gleich('pptx ohne Verlust', V(schlicht, 'pptx'), []);
var pv = doc('dokument', [
  text([{ id: 'v', typ: 'verzeichnis' }, { id: 'q', typ: 'absatz', html: '<span data-lw-ref="b1">1</span>' }]),
  text([{ id: 't', typ: 'tabelle', zeilen: [] }], { id: 'r2', drehung: 90 })], { kommentare: [{ id: 'k' }], bogen: true, kopfzeile: { x: 1 } });
ctx.LW.dossier = { fussnoten: function () { return [1]; }, zeileLeer: function (z) { return !z; },
  seitenFormat: function (d, i) { return i === 1 ? { b: 297, h: 210 } : { b: 338.67, h: 190.5 }; },
  ueberschriften: function () { return []; }, htmlStellen: function (bl) { return [{ html: bl.html || '' }]; } };
w = V(pv, 'pptx');
['Kommentare sind in der PowerPoint-Datei nicht enthalten', 'Fussnoten stehen als Text', 'Verzeichnisse stehen als Text', 'Querverweise sind Text',
  'Kopf- und Fusszeile sind Textfelder', 'nur eine Foliengrösse', 'jede Seite eine eigene Folie', 'gedrehter Textrahmen mit Tabelle'].forEach(function (t) { pruefe('pptx: ' + t, hat(w, t)); });
delete ctx.LW.dossier;
ctx.LW.pptx.animationenSchreiben = false;
var pa = doc('praesentation', []);
pa.seiten[0].animationen = [{ ziel: 'x' }];
pruefe('pptx: Animationen abgeschaltet', hat(V(pa, 'pptx'), 'Animationen sind in der PowerPoint-Datei nicht enthalten'));
ctx.LW.pptx.animationenSchreiben = true;
gleich('pptx: Animationen an, nichts', V(pa, 'pptx'), []);

/* ---------- Rand ---------- */
gleich('unbekanntes Ziel', V(schlicht, 'xyz'), []);
gleich('ohne Dokument', V(null, 'pdf'), []);
console.log(ok + ' Prüfungen bestanden' + (fehler ? ', ' + fehler + ' FEHLER' : ''));
process.exit(fehler ? 1 : 0);
