/* test-m06-lernpfad-gedrueckt.js (M-06 Rest): Im Lernpfad-Text zeigen Ausrichtungs- und Listenknöpfe ihren Gedrückt-Zustand
   (aus dem Absatzformat an der Marke: LW.lernpfad.absatzFormate), ausserhalb des Lernpfads bleibt es wie bisher (Block des Dokuments).
   Aufruf: node material-bau/werkzeug/test-m06-lernpfad-gedrueckt.js   Lädt 00-kern.js und 12-text.js ohne Browser; LW.lernpfad und E.auswahl sind Attrappen.
   NICHT geprüft: die echte Marke im Lernpfad-DOM (L.absatzFormate liest dort), nur die Zuordnung Format -> Knopf. */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function gleich(n, a, b) { if (a === b) ok++; else { fehler++; console.log('FEHLER: ' + n + '\n ist:  ' + a + '\n soll: ' + b); } }
var k = { console: { log: console.log, warn: function () {}, error: function () {} }, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, Promise: Promise, navigator: {}, setTimeout: setTimeout, clearTimeout: clearTimeout,
  document: { createElement: function () { return {}; }, addEventListener: function () {} } };
k.window = k; vm.createContext(k);
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '00-kern.js'), 'utf8'), k);
var LW = k.LW;
LW.ui.el = function () { return {}; }; LW.editor.taste = function () {};
try { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '12-text.js'), 'utf8'), k, { filename: '12-text.js' }); } catch (e) { /* spätere Teile brauchen mehr Editor; die Befehle stehen schon */ }
var formate = null;   // null = nicht im Lernpfad
LW.lernpfad = { absatzFormate: function () { return formate; }, imText: function () { return !!formate; } };
LW.editor.auswahl = function () { return { blockIds: [], rahmenId: null }; };
function ged(id) { return LW.befehle[id].gedrueckt(); }

formate = [{ ausrichtung: 'mitte' }];
gleich('Lernpfad: «Zentriert» gedrückt bei ausrichtung mitte', ged('text.aus-mitte'), true);
gleich('Lernpfad: «Linksbündig» nicht gedrückt bei mitte', ged('text.aus-links'), false);
gleich('Lernpfad: «Rechtsbündig» nicht gedrückt bei mitte', ged('text.aus-rechts'), false);
formate = [{}];
gleich('Lernpfad: ohne eigenes Format gilt links', ged('text.aus-links'), true);
gleich('Lernpfad: ohne eigenes Format ist «Zentriert» nicht gedrückt', ged('text.aus-mitte'), false);
formate = [{ ausrichtung: 'rechts' }, { ausrichtung: 'rechts' }];
gleich('Lernpfad: alle markierten Absätze rechts: «Rechtsbündig» gedrückt', ged('text.aus-rechts'), true);
formate = [{ ausrichtung: 'rechts' }, {}];
gleich('Lernpfad: gemischte Markierung: «Rechtsbündig» nicht gedrückt', ged('text.aus-rechts'), false);
formate = [{ liste: { art: 'aufzaehlung', ebene: 1 } }];
gleich('Lernpfad: «Aufzählung» gedrückt', ged('liste.punkt'), true);
gleich('Lernpfad: «Nummerierung» nicht gedrückt bei Aufzählung', ged('liste.nummer'), false);
formate = [{ liste: { art: 'nummerierung', ebene: 1 } }];
gleich('Lernpfad: «Nummerierung» gedrückt', ged('liste.nummer'), true);
gleich('Lernpfad: «Aufzählung» nicht gedrückt bei Nummerierung', ged('liste.punkt'), false);
formate = [{}];
gleich('Lernpfad: Absatz ohne Liste: «Aufzählung» nicht gedrückt', ged('liste.punkt'), false);

/* Gegenprobe: ausserhalb des Lernpfads zählt der Block des Dokuments wie bisher */
formate = null;
LW.editor.auswahl = function () { return { blockIds: ['b1'], rahmenId: 'r1' }; };
LW.block = function () { return { block: { liste: { art: 'punkt' }, ausrichtung: 'mitte', vorlage: 'x' } }; };
LW.zustand.doc = { vorlagen: {} };
gleich('Dokument: Block mit Aufzählung: «Aufzählung» gedrückt', ged('liste.punkt'), true);
gleich('Dokument: «Nummerierung» nicht gedrückt', ged('liste.nummer'), false);
gleich('Dokument: Block zentriert: «Zentriert» gedrückt', ged('text.aus-mitte'), true);
gleich('Dokument: «Linksbündig» nicht gedrückt', ged('text.aus-links'), false);

console.log((fehler ? 'FEHLER ' : 'OK ') + ok + ' bestanden, ' + fehler + ' Fehler');
process.exit(fehler ? 1 : 0);
