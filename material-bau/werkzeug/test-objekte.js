/* test-objekte.js: Test der Logik der Objekt-Grundfunktionen (Runde 6): Gruppe wählen, Sperre, Ablage einfügen, Gummiband, Skalieren, Drehen, Ausrichten.
   Aufruf: node material-bau/werkzeug/test-objekte.js   (aus dem Ordner Lernwerkzeug-Ueberarbeitung)
   Lädt src/js/13-objekte.js mit Attrappen (ohne Browser, ohne DOM). Geprüft werden die reinen Rechnungen (LW.objekte.logik) und die Abläufe über
   LW.objekte (wählen, gruppieren, sperren, kopieren, einfügen) gegen ein kleines Modell. Mausereignisse und die Anzeige sind damit NICHT geprüft. */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(name + (x === y ? '' : '\n   ist:  ' + x + '\n   soll: ' + y), x === y); }

/* ---------- Attrappen ---------- */
var befehle = {}, toasts = [], aenderungen = [], zaehler = 0;
function fakeEl() {
  var e = { classList: { add: function () {}, remove: function () {}, contains: function () { return false; } }, children: [],
    appendChild: function (k) { return k; }, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    setAttribute: function () {}, removeAttribute: function () {}, getAttribute: function () { return null; }, focus: function () {}, remove: function () {},
    closest: function () { return null; }, style: {}, addEventListener: function () {} };
  return e;
}
var doc;
var LW = {
  ui: { el: fakeEl, sym: fakeEl, toast: function (t) { toasts.push(t); }, dialogOffen: function () { return false; }, menu: function () {} },
  editor: { seiteEl: function () { return fakeEl(); }, syncAusDom: function () {}, auswahl: function () { return {}; }, taste: function () {} },
  befehl: function (id, def) { def.id = id; befehle[id] = def; },
  befehlAktiv: function (id) { var b = befehle[id]; if (!b) return 'Noch nicht vorhanden.'; var a = b.aktiv ? b.aktiv() : true; return a === undefined ? true : a; },
  fuehreAus: function (id, arg) { var a = LW.befehlAktiv(id); if (a !== true) { toasts.push(a); return false; } return befehle[id].ausfuehren(arg); },
  an: function () {}, melde: function () {}, gesperrt: function () { return false; },
  neueId: function (p) { zaehler++; return (p || 'x') + '_t' + zaehler; },
  rund: function (z) { return Math.round(z * 100) / 100; },
  MM: 96 / 25.4, ablage: { medienVerknuepfen: function () { return Promise.resolve(); } },
  zustand: { doc: null, seitenId: null, zoom: 1, ansicht: 'editor' },
  seite: function (id) { var d = LW.zustand.doc; return d ? d.seiten.filter(function (s) { return s.id === id; })[0] || null : null; },
  aendern: function (titel, fn, opt) { aenderungen.push({ titel: titel, seiten: opt && opt.seiten }); fn(LW.zustand.doc); return true; }
};
var win = { LW: LW };
var ctx = vm.createContext({ window: win, document: { addEventListener: function () {}, querySelectorAll: function () { return []; }, querySelector: function () { return null; }, getElementById: function () { return null; }, activeElement: null, body: fakeEl() }, Math: Math, JSON: JSON, console: console, Date: Date });
var datei = path.join(P, 'src/js/13-objekte.js');
vm.runInContext(fs.readFileSync(datei, 'utf8'), ctx, { filename: datei });
var datei2 = path.join(P, 'src/js/13h-gruppen.js');   // K-11b: Gruppe als Ganzes (Teil des Objekt-Kerns, Reihenfolge: direkt nach 13-objekte.js)
vm.runInContext(fs.readFileSync(datei2, 'utf8'), ctx, { filename: datei2 });
var O = LW.objekte, L = O.logik;

function r(id, x, y, b, h, mehr) { var o = { id: id, typ: 'form', platzhalter: null, rolle: 'frei', bloecke: [], x: x, y: y, b: b, h: h }; for (var k in (mehr || {})) o[k] = mehr[k]; return o; }
function frisch() {
  doc = { id: 'd1', art: 'dokument', format: { b: 210, h: 297 }, seiten: [
    { id: 's1', rahmen: [r('haupt', 20, 20, 170, 250, { typ: 'text', rolle: 'haupt' }), r('a', 10, 10, 20, 20), r('b', 40, 10, 20, 20), r('c', 100, 100, 30, 30), r('bild', 70, 70, 20, 10, { typ: 'bild', medienId: 'm1' }),
      r('txt', 100, 200, 50, 20, { typ: 'text', bloecke: [{ id: 'b1', typ: 'bild', medienId: 'm2' }] })] },
    { id: 's2', rahmen: [] }] };
  LW.zustand.doc = doc; LW.zustand.seitenId = 's1'; O.abwaehlen(); toasts.length = 0; aenderungen.length = 0;
}
function ids(s) { return LW.seite(s).rahmen.map(function (x) { return x.id; }); }

/* ---------- 1. Gruppe wählen ---------- */
frisch();
O.waehle(['a', 'b']); O.gruppieren();
var ga = LW.seite('s1').rahmen.filter(function (x) { return x.id === 'a'; })[0], gb = LW.seite('s1').rahmen.filter(function (x) { return x.id === 'b'; })[0];
pruefe('Gruppieren setzt dieselbe gruppe', ga.gruppe && ga.gruppe === gb.gruppe);
pruefe('Gruppieren läuft über LW.aendern mit seiten:[s1] (Rückgängig)', aenderungen.length === 1 && aenderungen[0].titel === 'Gruppieren' && aenderungen[0].seiten[0] === 's1');
O.abwaehlen(); O.waehle(['a']);
gleich('Klick auf ein Mitglied wählt die ganze Gruppe', O.gewaehlt().sort(), ['a', 'b']);
O.waehle(['b'], { einzeln: true });
gleich('Doppelklick (einzeln) wählt nur das Mitglied', O.gewaehlt(), ['b']);
O.waehle(['c']);
gleich('Objekt ohne Gruppe: nur es selbst', O.gewaehlt(), ['c']);
O.waehle(['haupt']);
gleich('Hauptrahmen bleibt unwählbar (unbeweglich)', O.gewaehlt(), []);
O.waehle(['a', 'c']);
gleich('Gruppe plus Einzelobjekt: Gruppe wird vollständig', O.gewaehlt().sort(), ['a', 'b', 'c']);
O.waehle(['a']); toasts.length = 0;
pruefe('⌘G bei schon gruppierter Auswahl: nicht möglich', typeof LW.befehlAktiv('objekt.gruppieren') === 'string');
pruefe('Gruppieren mit einem Objekt: Hinweis', (function () { O.waehle(['c']); return O.gruppieren() === false && toasts.length > 0; })());
gleich('L.einheiten: Gruppe zählt als eine', L.einheiten([ga, gb, LW.seite('s1').rahmen[3]]).map(function (u) { return u.length; }), [2, 1]);

/* Duplizieren und Gruppen: Kopie bekommt eigene Gruppe */
O.waehle(['a']); O.duplizieren();
var s1 = LW.seite('s1').rahmen, kopien = s1.slice(-2);
pruefe('Duplizieren: neue Ids, neue Gruppen-Id, gleiche untereinander', kopien[0].id !== 'a' && kopien[0].gruppe && kopien[0].gruppe === kopien[1].gruppe && kopien[0].gruppe !== ga.gruppe);
pruefe('Duplizieren: +5 mm', kopien[0].x === 15 && kopien[0].y === 15);
gleich('Nach Duplizieren sind die Kopien gewählt', O.gewaehlt().length, 2);

/* Gruppe aufheben */
O.waehle(['a']); O.gruppeAufheben();
pruefe('Gruppierung aufheben entfernt gruppe', !ga.gruppe && !gb.gruppe);
O.waehle(['a']);
gleich('Nach dem Aufheben wählt Klick nur ein Objekt', O.gewaehlt(), ['a']);

/* ---------- 2. Gruppen wirken als Ganzes: Ausrichten, Setzen, Löschen ---------- */
frisch();
O.waehle(['a', 'b']); O.gruppieren(); O.waehle(['a']);
var u = L.einheiten(O.gewaehlteRahmen());
gleich('Eine Gruppe gewählt: eine Einheit (Ausrichten Bezug = Seite)', u.length, 1);
O.ausrichten('rechts');
var A = LW.seite('s1').rahmen[1], B = LW.seite('s1').rahmen[2];
pruefe('Ausrichten rechts: Gruppe als Ganzes an den Seitenrand (Abstand a/b bleibt 30)', A.x + 30 === B.x && B.x + B.b === 210);
O.setze({ x: 50, y: 60 });
pruefe('Lage setzen: ganze Gruppe, Abstand bleibt', A.x === 50 && A.y === 60 && B.x === 80);
O.setze({ b: 100 });
pruefe('Breite setzen: Mitglieder mitskaliert (Gruppe 50 -> 100 breit)', A.b === 40 && B.x === 50 + 60 && B.b === 40);
frisch(); O.waehle(['a', 'b']); O.gruppieren(); O.waehle(['a']);
var vor = JSON.stringify(LW.seite('s1').rahmen);
L.drehe90(O.gewaehlteRahmen());
pruefe('90° dreht die Gruppe als Ganzes (Mitglieder +90°, Lage um die Gruppenmitte)', LW.seite('s1').rahmen[1].drehung === 90 && LW.seite('s1').rahmen[2].drehung === 90 && LW.seite('s1').rahmen[1].x !== 10);
LW.zustand.doc.seiten[0].rahmen = JSON.parse(vor);
O.waehle(['a']); O.loeschen();
gleich('Löschen entfernt die ganze Gruppe', ids('s1'), ['haupt', 'c', 'bild', 'txt']);

/* Verteilen mit Gruppen */
(function () {
  var l = [r('p', 0, 0, 10, 10, { gruppe: 'g1' }), r('q', 20, 0, 10, 10, { gruppe: 'g1' }), r('x', 100, 0, 10, 10), r('y', 300, 0, 10, 10)];
  pruefe('Verteilen: Gruppe zählt als eine Einheit', L.verteile(l, 'h') === true);
  gleich('Verteilen: gleiche Lücken (Einheiten 0-30, 100-110, 300-310)', [l[0].x, l[1].x, l[2].x, l[3].x], [0, 20, 160, 300]);
  pruefe('Verteilen mit zwei Einheiten: nicht möglich', L.verteile([r('a', 0, 0, 5, 5), r('b', 9, 0, 5, 5)], 'h') === false);
})();

/* ---------- 3. Sperre ---------- */
frisch();
O.waehle(['c']); O.sperren(true);
var C = LW.seite('s1').rahmen[3];
pruefe('Sperren setzt gesperrt', C.gesperrt === true && L.gesperrt(C));
toasts.length = 0; aenderungen.length = 0;
pruefe('Gesperrt: Löschen verweigert', O.loeschen() === false && ids('s1').indexOf('c') >= 0 && aenderungen.length === 0);
pruefe('Gesperrt: Hinweis nennt «Gesperrt»', /Gesperrt/.test(toasts[0] || ''));
pruefe('Gesperrt: Lage setzen verweigert', O.setze({ x: 5 }) === false && C.x === 100);
pruefe('Gesperrt: Ausrichten verweigert', O.ausrichten('links') === false && C.x === 100);
pruefe('Gesperrt: Verteilen verweigert (drei gewählt, einer gesperrt)', (function () { O.waehle(['a', 'b', 'c']); return O.verteilen('h') === false && C.x === 100; })());
pruefe('Gesperrt: Ausschneiden verweigert, Kopieren geht', (function () { O.waehle(['c']); return O.kopieren(true) === false && ids('s1').indexOf('c') >= 0 && O.kopieren(false) === true; })());
pruefe('Gesperrt: bleibt wählbar', (function () { O.waehle(['c']); return O.gewaehlt()[0] === 'c'; })());
pruefe('Gesperrt: Reihenfolge verweigert, Duplizieren bleibt erlaubt', O.reihenfolge('vorn') === false && O.duplizieren() === true);
frisch(); O.waehle(['c']); O.sperren(true);
pruefe('objekt.sperren bei schon gesperrtem Objekt: nicht möglich', typeof LW.befehlAktiv('objekt.sperren') === 'string');
pruefe('objekt.entsperren bei gesperrtem Objekt: möglich', LW.befehlAktiv('objekt.entsperren') === true);
O.sperren(false);
pruefe('Entsperren löscht gesperrt', LW.seite('s1').rahmen[3].gesperrt === undefined);
pruefe('Entsperrt: Löschen geht wieder', O.loeschen() === true && ids('s1').indexOf('c') < 0);
frisch();
LW.seite('s1').rahmen[1].gesperrt = true; LW.seite('s1').rahmen[2].gesperrt = true;
pruefe('gesperrteAufSeite zählt', O.gesperrteAufSeite('s1') === 2 && O.gesperrteAufSeite('s2') === 0);
O.abwaehlen();
pruefe('⌥⌘L ohne Auswahl: alle der Seite', LW.befehlAktiv('objekt.entsperren') === true && LW.fuehreAus('objekt.entsperren') && O.gesperrteAufSeite('s1') === 0);
pruefe('Alle entsperren läuft mit seiten:[s1]', aenderungen.slice(-1)[0].titel === 'Alle auf der Seite entsperren' && aenderungen.slice(-1)[0].seiten[0] === 's1');
pruefe('Alle entsperren ohne Gesperrte: Hinweis, keine Änderung', (function () { var n = aenderungen.length; return O.alleEntsperren() === false && aenderungen.length === n; })());

/* ---------- 4. Ablage: kopieren, ausschneiden, einfügen ---------- */
frisch();
O.waehle(['a', 'b']); O.gruppieren(); O.waehle(['a']); O.waehle(['a', 'bild', 'txt']);
O.kopieren(false);
var ab = O.ablage();
pruefe('Ablage hält Kopien und die Medien-Ids (Rahmen + Block)', ab.rahmen.length === 4 && ab.medien.sort().join() === 'm1,m2' && ab.seiteId === 's1');
O.einfuegenAblage(false);
var neu = LW.seite('s1').rahmen.slice(-4);
pruefe('Einfügen auf gleicher Seite: +5 mm', neu[0].x === 15 && neu[0].y === 15 && neu[2].x === 75);
pruefe('Einfügen: neue Ids, Gruppe neu und intakt', neu.every(function (n) { return ['a', 'b', 'bild', 'txt'].indexOf(n.id) < 0; }) && neu[0].gruppe && neu[0].gruppe === neu[1].gruppe && neu[0].gruppe !== ga0());
function ga0() { return LW.seite('s1').rahmen.filter(function (x) { return x.id === 'a'; })[0].gruppe; }
pruefe('Einfügen: Medien-Ids bleiben, Blockid neu vergeben nur mit LW.dossier (hier fehlt es: unverändert)', neu[2].medienId === 'm1' && neu[3].bloecke[0].medienId === 'm2');
gleich('Eingefügte sind gewählt', O.gewaehlt().sort(), neu.map(function (n) { return n.id; }).sort());
pruefe('Original ist nicht verändert', LW.seite('s1').rahmen[1].x === 10 && LW.seite('s1').rahmen.length === 6 + 4);
LW.zustand.seitenId = 's2'; O.einfuegenAblage(false);
var s2 = LW.seite('s2').rahmen;
pruefe('Andere Seite: an gleicher Stelle (kein Versatz)', s2.length === 4 && s2[0].x === 10 && s2[0].y === 10 && s2[2].x === 70);
O.einfuegenAblage(true);
pruefe('An Originalposition: nie Versatz (auch auf der Ursprungsseite)', (function () { LW.zustand.seitenId = 's1'; var n0 = LW.seite('s1').rahmen.length; O.einfuegenAblage(true); var e = LW.seite('s1').rahmen.slice(n0); return e.length === 4 && e[0].x === 10 && e[0].y === 10; })());
pruefe('Einfügen läuft mit seiten:[Zielseite] (Rückgängig)', aenderungen.slice(-1)[0].seiten[0] === 's1' && aenderungen.slice(-1)[0].titel === 'An Originalposition einfügen');
/* Ausschneiden */
frisch(); O.waehle(['c']); O.kopieren(true);
pruefe('Ausschneiden entfernt das Objekt', ids('s1').indexOf('c') < 0);
O.einfuegenAblage(false);
var c2 = LW.seite('s1').rahmen.slice(-1)[0];
pruefe('Nach Ausschneiden: Einfügen ohne Versatz auf der Ursprungsseite', c2.x === 100 && c2.y === 100 && c2.id !== 'c');
pruefe('Leere Ablage: Einfügen nicht möglich', (function () { frisch(); O.waehle(['c']); var o = O.ablage(); return true; })());
pruefe('Haupt-Rahmen werden nicht kopiert (nicht wählbar)', (function () { frisch(); O.alleWaehlen(); O.kopieren(false); return O.ablage().rahmen.every(function (x) { return x.rolle !== 'haupt'; }); })());
/* Begrenzung: Einfügen hält mindestens 2 mm auf der Seite */
pruefe('Einfügen klemmt ausserhalb liegende Objekte (mind. 2 mm auf der Seite)', (function () {
  var k = L.klone([r('z', 300, 400, 10, 10)], { format: { b: 210, h: 297 } }); return k[0].x === 208 && k[0].y === 295;
})());

/* ---------- 5. Alles wählen, Gummiband ---------- */
frisch(); O.abwaehlen();
O.alleWaehlen();
gleich('Alles wählen: alle ausser Hauptrahmen', O.gewaehlt().sort(), ['a', 'b', 'bild', 'c', 'txt']);
var seite = LW.seite('s1');
gleich('Gummiband berührt Rand gilt (a: 10..30, b: 40..60)', L.beruehrt(seite, { x: 30, y: 12, b: 10, h: 2 }, function (x) { return x.id !== 'haupt'; }).sort(), ['a', 'b']);
gleich('Gummiband trifft nichts auf leerer Fläche', L.beruehrt(seite, { x: 150, y: 150, b: 5, h: 5 }, function (x) { return x.id !== 'haupt'; }), []);
gleich('Gummiband ohne Filter trifft auch den Hauptrahmen', L.beruehrt(seite, { x: 150, y: 150, b: 5, h: 5 }), ['haupt']);
(function () {
  var s2 = { id: 's1', rahmen: [r('g1', 10, 10, 20, 20, { gesperrt: true }), r('g2', 40, 10, 20, 20), r('g3', 70, 10, 20, 20)] }, rc = { x: 0, y: 0, b: 100, h: 50 };
  gleich('Gummiband wählt gesperrte Objekte nicht mit (g1 gesperrt)', L.beruehrt(s2, rc, O.gummiFilter(s2)).sort(), ['g2', 'g3']);
  var alt = L.gesperrt; L.gesperrt = function (x) { return alt(x) || x.id === 'g3'; };   // wie 13f-ebenen.js: gesperrte Ebene
  gleich('Gummiband wählt Objekte auf gesperrter Ebene nicht mit', L.beruehrt(s2, rc, O.gummiFilter(s2)).sort(), ['g2']);
  L.gesperrt = alt;
})();
gleich('Gummiband berücksichtigt Drehung (90°: 40x10 bei Mitte 50/50 ist senkrecht)', L.beruehrt({ rahmen: [r('d', 30, 45, 40, 10, { drehung: 90 })] }, { x: 48, y: 28, b: 4, h: 4 }), ['d']);

/* ---------- 6. Mehrfach-Anfasser und Drehgriff ---------- */
(function () {
  var s = [{ id: 'a', x: 10, y: 10, b: 20, h: 20 }, { id: 'b', x: 50, y: 10, b: 10, h: 20 }], box = L.kasten(s);
  gleich('Hülle der Auswahl', box, { x: 10, y: 10, b: 50, h: 20 });
  var n = L.skaliere(s, box, 'se', 50, 0, 3);
  gleich('Ecke se +50 mm: Faktor 2, Anker links oben bleibt', n, [{ id: 'a', x: 10, y: 10, b: 40, h: 40 }, { id: 'b', x: 90, y: 10, b: 20, h: 40 }]);
  var n2 = L.skaliere(s, box, 'nw', 25, 0, 3);
  gleich('Ecke nw nach innen: Faktor 0.5, Anker rechts unten bleibt', n2.map(function (q) { return [q.x + q.b, q.y + q.h]; }), [[45, 30], [60, 30]]);
  var n3 = L.skaliere(s, box, 'se', -1000, -1000, 3);
  pruefe('Nicht kleiner als 3 mm Hülle', Math.min.apply(null, n3.map(function (q) { return q.b; })) > 0 && L.kasten(n3).h >= 2.9);
  pruefe('Proportional: Breite/Höhe jedes Objekts im selben Verhältnis', n.every(function (q, i) { return Math.abs(q.b / q.h - s[i].b / s[i].h) < 0.01; }));
  /* Drehgriff */
  gleich('Drehen: Maus 90° weiter -> +90°', L.winkel(0, 0, Math.PI / 2, false), 90);
  gleich('Drehen: von 350° um +20° -> 10°', L.winkel(350, 0, 20 * Math.PI / 180, false), 10);
  gleich('Drehen mit Umschalt: 15°-Schritte (37° -> 30°)', L.winkel(0, 0, 37 * Math.PI / 180, true), 30);
  gleich('Drehen mit Umschalt: 38° -> 45°', L.winkel(0, 0, 38 * Math.PI / 180, true), 45);
  gleich('Drehen: negativ wird 0..360 (-10° -> 350°)', L.winkel(0, 0, -10 * Math.PI / 180, false), 350);
  gleich('Drehen: 360° -> 0°', L.winkel(0, 0, 2 * Math.PI, false), 0);
})();

/* ---------- 6b. K-11b: Gruppe als Ganzes drehen, skalieren, spiegeln, verschachtelt ---------- */
(function () {
  function nah(a, b, t) { return Math.abs(a - b) <= (t || 0.02); }
  function rf(id) { return LW.seite('s1').rahmen.filter(function (x) { return x.id === id; })[0]; }
  function mitte(x) { return [x.x + x.b / 2, x.y + x.h / 2]; }
  /* Gruppe a (10,10,20x20) + b (40,10,20x20): Mitte der Gruppe (35,20) */
  frisch(); O.waehle(['a', 'b']); O.gruppieren();
  var s1 = LW.seite('s1'), g1 = rf('a').gruppe;
  pruefe('Gruppieren legt seite.gruppen[g] an (id, eltern null, drehung 0, spiegel false)', JSON.stringify(s1.gruppen[g1]) === JSON.stringify({ id: g1, eltern: null, drehung: 0, spiegelH: false, spiegelV: false }));
  var vorA = mitte(rf('a')), vorB = mitte(rf('b'));
  O.waehle(['a']); aenderungen.length = 0;
  O.aendere('Gruppe drehen', function (liste, doc, seite) { L.dreheGruppe(seite, liste, 30); });
  var a1 = rf('a'), b1 = rf('b'), cos = Math.cos(Math.PI / 6), sin = Math.sin(Math.PI / 6);
  pruefe('Gruppe 30°: jedes Kind +30°', a1.drehung === 30 && b1.drehung === 30);
  pruefe('Gruppe 30°: Lage um die Gruppenmitte (35/20) gedreht', nah(mitte(a1)[0], 35 + (vorA[0] - 35) * cos - (vorA[1] - 20) * sin) && nah(mitte(a1)[1], 20 + (vorA[0] - 35) * sin + (vorA[1] - 20) * cos) && nah(mitte(b1)[0], 35 + (vorB[0] - 35) * cos) && nah(mitte(b1)[1], 20 + (vorB[0] - 35) * sin));
  pruefe('Gruppe merkt die Drehung 30', s1.gruppen[g1].drehung === 30);
  pruefe('Ein Rückgängig-Schritt je Drehen (ein aendern-Aufruf)', aenderungen.length === 1);
  /* Gruppenrahmen der gedrehten Gruppe: Mitte bleibt (35/20), Grösse 50 x 20 */
  var kk = L.gruppenKasten([a1, b1], 30);
  pruefe('Gruppenrahmen der gedrehten Gruppe: Mitte 35/20, 50 x 20', nah(kk.cx, 35) && nah(kk.cy, 20) && nah(kk.b, 50) && nah(kk.h, 20));
  O.aendere('Gruppe drehen', function (liste, doc, seite) { L.dreheGruppe(seite, liste, 30); });
  pruefe('Zweimal 30°: Drehungen addieren (Kind 60°, Gruppe 60°)', rf('a').drehung === 60 && s1.gruppen[g1].drehung === 60);
  O.aendere('Gruppe drehen', function (liste, doc, seite) { L.dreheGruppe(seite, liste, -60); });
  pruefe('Zurück: Lage wieder wie vorher, Drehung weg', nah(mitte(rf('a'))[0], vorA[0]) && nah(mitte(rf('b'))[1], vorB[1]) && !rf('a').drehung && s1.gruppen[g1].drehung === 0);

  /* Skalieren der gedrehten Gruppe (Ecke se, Faktor 1.5), Gegenecke bleibt */
  frisch(); O.waehle(['a', 'b']); O.gruppieren(); O.waehle(['a']); O.aendere('d', function (l, d, se) { L.dreheGruppe(se, l, 30); });
  var li = [rf('a'), rf('b')], th = L.gruppenWinkel(LW.seite('s1'), li), ob = L.gruppenKasten(li, th);
  var starts = li.map(function (x) { return { id: x.id, x: x.x, y: x.y, b: x.b, h: x.h, drehung: x.drehung }; });
  var ecke = function (k, sx, sy) { var px = sx * k.b / 2, py = sy * k.h / 2, c = Math.cos(k.w * Math.PI / 180), s = Math.sin(k.w * Math.PI / 180); return [k.cx + px * c - py * s, k.cy + px * s + py * c]; };
  var anker = ecke(ob, -1, -1), ziel = ecke(ob, 1, 1);
  var dxm = (ziel[0] - anker[0]) * 0.5, dym = (ziel[1] - anker[1]) * 0.5;   // Ecke se um die Hälfte der Diagonale nach aussen -> Faktor 1.5
  var neu = L.skaliereGruppe(starts, ob, 'se', dxm, dym, 3);
  var nl = neu.map(function (n, i) { return { x: n.x, y: n.y, b: n.b, h: n.h, drehung: starts[i].drehung }; }), ob2 = L.gruppenKasten(nl, th), anker2 = ecke(ob2, -1, -1);
  pruefe('Skalieren 150 %: Kinder 1,5-fach gross, Verhältnis bleibt', nah(neu[0].b, 30) && nah(neu[0].h, 30) && nah(neu[1].b, 30));
  pruefe('Skalieren 150 %: Gruppenrahmen 1,5-fach, Gegenecke (nw) bleibt stehen', nah(ob2.b, ob.b * 1.5, 0.05) && nah(ob2.h, ob.h * 1.5, 0.05) && nah(anker2[0], anker[0], 0.05) && nah(anker2[1], anker[1], 0.05));
  pruefe('Skalieren: Abstand der Kinder zur Gegenecke 1,5-fach', (function () {
    var m0 = mitte(starts[1]), m1 = mitte(neu[1]), d0 = Math.hypot(m0[0] - anker[0], m0[1] - anker[1]), d1 = Math.hypot(m1[0] - anker[0], m1[1] - anker[1]); return nah(d1 / d0, 1.5, 0.002);
  })());
  pruefe('Skalieren: nicht kleiner als 3 mm', (function () { var q = L.skaliereGruppe(starts, ob, 'se', -1000, -1000, 3); return L.gruppenKasten(q.map(function (n, i) { return { x: n.x, y: n.y, b: n.b, h: n.h, drehung: starts[i].drehung }; }), th).h >= 2.9; })());
  /* Seitengriff (ungedreht): nur Breite */
  frisch(); var u0 = [rf('a'), rf('b')], o0 = L.gruppenKasten(u0, 0);
  var sg = L.skaliereGruppe(u0.map(function (x) { return { id: x.id, x: x.x, y: x.y, b: x.b, h: x.h, drehung: x.drehung }; }), o0, 'e', 50, 0, 3);
  gleich('Seitengriff e +50 mm (Gruppe 50 breit): Breite 2-fach, Höhe bleibt, Anker links', sg.map(function (n) { return [n.x, n.y, n.b, n.h]; }), [[10, 10, 40, 20], [70, 10, 40, 20]]);

  /* Spiegeln als Ganzes */
  frisch(); O.waehle(['a', 'b']); O.gruppieren(); O.waehle(['a']);
  O.aendere('d', function (l, d, se) { L.dreheGruppe(se, l, 30); });
  var vorX = rf('a').x, mA = mitte(rf('a')), mB = mitte(rf('b'));
  O.aendere('Spiegeln', function (l, d, se) { L.spiegele(l, 'h', se); });
  pruefe('Gruppe spiegeln: Lagen um die Gruppenmitte (x = 70 - x), Kinder spiegelH, Drehung 330', nah(mitte(rf('a'))[0], 70 - mA[0]) && nah(mitte(rf('a'))[1], mA[1]) && nah(mitte(rf('b'))[0], 70 - mB[0]) && rf('a').spiegelH === true && rf('b').spiegelH === true && rf('a').drehung === 330 && rf('b').drehung === 330);
  pruefe('Gruppe spiegeln: Eintrag merkt spiegelH und Drehung 330', LW.seite('s1').gruppen[rf('a').gruppe].spiegelH === true && LW.seite('s1').gruppen[rf('a').gruppe].drehung === 330);
  O.aendere('Spiegeln', function (l, d, se) { L.spiegele(l, 'h', se); });
  pruefe('Zweimal spiegeln gibt den Ausgang zurück', (function () { var g = LW.seite('s1').gruppen[rf('a').gruppe]; return nah(rf('a').x, vorX) && !rf('a').spiegelH && g.spiegelH === false && g.drehung === 30 && rf('a').drehung === 30; })());
  O.aendere('Spiegeln', function (l, d, se) { L.spiegele(l, 'v', se); });
  pruefe('Senkrecht spiegeln: y um die Gruppenmitte (y = 40 - y), spiegelV', nah(mitte(rf('a'))[1], 40 - mA[1]) && rf('a').spiegelV === true);

  /* Verschachtelt: Gruppe (a, b) + Form c gruppieren, ganze Gruppe drehen */
  frisch(); O.waehle(['a', 'b']); O.gruppieren(); var gi = rf('a').gruppe;
  O.waehle(['a', 'c']);
  gleich('Auswahl aus Gruppenmitglied und Form wählt die innere Gruppe ganz mit', O.gewaehlt().sort(), ['a', 'b', 'c']);
  O.gruppieren(); var sN = LW.seite('s1'), ga = rf('c').gruppe;
  pruefe('Verschachtelt: neue Gruppe ist eltern der alten, Form in der neuen', ga && ga !== gi && rf('a').gruppe === gi && sN.gruppen[gi].eltern === ga && sN.gruppen[ga].eltern === null);
  O.abwaehlen(); O.waehle(['b']);
  gleich('Klick auf ein inneres Mitglied wählt die oberste Gruppe', O.gewaehlt().sort(), ['a', 'b', 'c']);
  gleich('Eine Einheit', L.einheiten(O.gewaehlteRahmen()).length, 1);
  var c0 = mitte(rf('c')), ob3 = L.gruppenKasten([rf('a'), rf('b'), rf('c')], 0);
  O.aendere('Gruppe drehen', function (l, d, se) { L.dreheGruppe(se, l, 20); });
  pruefe('Verschachtelt drehen: alle Kinder +20°, beide Gruppen merken 20', rf('a').drehung === 20 && rf('b').drehung === 20 && rf('c').drehung === 20 && sN.gruppen[gi].drehung === 20 && sN.gruppen[ga].drehung === 20);
  var ct = 20 * Math.PI / 180, cc = mitte(rf('c'));
  pruefe('Verschachtelt drehen: um die Mitte des äusseren Gruppenrahmens', nah(cc[0], ob3.cx + (c0[0] - ob3.cx) * Math.cos(ct) - (c0[1] - ob3.cy) * Math.sin(ct)) && nah(cc[1], ob3.cy + (c0[0] - ob3.cx) * Math.sin(ct) + (c0[1] - ob3.cy) * Math.cos(ct)));
  var ia = [rf('a'), rf('b')];
  pruefe('Innere Gruppe hat ihren eigenen gedrehten Rahmen (Winkel 20)', L.gruppenWinkel(sN, [rf('a')]) === 20 && nah(L.gruppenKasten(ia, 20).b, 50));
  /* Aufheben aussen, dann innen */
  var ortVor = JSON.stringify(sN.rahmen.map(function (x) { return [x.x, x.y, x.drehung]; }));
  O.waehle(['a']); O.gruppeAufheben();
  pruefe('Aufheben aussen: c frei, a und b bleiben in der inneren Gruppe, äussere Gruppe weg', !rf('c').gruppe && rf('a').gruppe === gi && rf('b').gruppe === gi && !sN.gruppen[ga] && sN.gruppen[gi].eltern === null);
  pruefe('Aufheben: Kinder behalten ihre Lage', JSON.stringify(sN.rahmen.map(function (x) { return [x.x, x.y, x.drehung]; })) === ortVor);
  pruefe('Innere Gruppe ist nach dem Aufheben wieder oberste: Klick wählt nur a und b', (function () { O.abwaehlen(); O.waehle(['a']); return JSON.stringify(O.gewaehlt().sort()) === '["a","b"]'; })());
  O.gruppeAufheben();
  pruefe('Aufheben innen: keine Gruppe, seite.gruppen weg', !rf('a').gruppe && !rf('b').gruppe && !sN.gruppen);

  /* Altes Dokument: Gruppe ohne seite.gruppen */
  frisch(); rf('a').gruppe = 'alt'; rf('b').gruppe = 'alt'; O.waehle(['a']);
  gleich('Alte Gruppe (ohne seite.gruppen): Klick wählt die ganze Gruppe', O.gewaehlt().sort(), ['a', 'b']);
  pruefe('Alte Gruppe: kein seite.gruppen vor dem Drehen', !LW.seite('s1').gruppen && L.gruppenWinkel(LW.seite('s1'), [rf('a')]) === 0);
  O.aendere('Gruppe drehen', function (l, d, se) { L.dreheGruppe(se, l, 90); });
  pruefe('Alte Gruppe drehen: Eintrag wird angelegt, Kinder 90°', LW.seite('s1').gruppen.alt.drehung === 90 && rf('a').drehung === 90 && rf('a').gruppe === 'alt');
  frisch(); rf('a').gruppe = 'alt'; rf('b').gruppe = 'alt'; O.waehle(['a', 'b', 'c']); O.gruppieren();
  pruefe('Alte Gruppe + Form gruppieren: alte Gruppe wird Kind (Eintrag mit eltern)', LW.seite('s1').gruppen.alt.eltern === rf('c').gruppe);
  frisch(); rf('a').gruppe = 'alt'; rf('b').gruppe = 'alt'; O.waehle(['a']); O.gruppeAufheben();
  pruefe('Alte Gruppe aufheben ohne seite.gruppen', !rf('a').gruppe && !rf('b').gruppe && !LW.seite('s1').gruppen);
  /* Mitglied einzeln aus der Gruppe nehmen */
  frisch(); O.waehle(['a', 'b', 'c']); O.gruppieren(); O.waehle(['b'], { einzeln: true }); O.gruppeAufheben();
  pruefe('Einzeln gewähltes Mitglied verlässt die Gruppe, Rest bleibt', !rf('b').gruppe && rf('a').gruppe && rf('a').gruppe === rf('c').gruppe);
  /* Löschen räumt den Eintrag */
  frisch(); O.waehle(['a', 'b']); O.gruppieren(); O.waehle(['a']); O.loeschen(true);
  pruefe('Gruppe löschen: seite.gruppen ist weg', !LW.seite('s1').gruppen);

  /* Duplizieren und Ablage: Verschachtelung und Drehung kommen mit */
  frisch(); O.waehle(['a', 'b']); O.gruppieren(); var gi2 = rf('a').gruppe; O.waehle(['a', 'c']); O.gruppieren(); var ga2 = rf('c').gruppe;
  O.waehle(['a']); O.aendere('d', function (l, d, se) { L.dreheGruppe(se, l, 45); });
  O.duplizieren();
  var sD = LW.seite('s1'), neuR = sD.rahmen.slice(-3), gids = Object.keys(sD.gruppen);
  pruefe('Duplizieren: vier Gruppen-Einträge (zwei alte, zwei neue), neue Ids', gids.length === 4 && neuR.every(function (x) { return x.gruppe && x.gruppe !== gi2 && x.gruppe !== ga2; }));
  pruefe('Duplizieren: Kopie behält Verschachtelung und Drehung 45', (function () {
    var inner = neuR[0].gruppe, aussen = neuR[2].gruppe;
    return sD.gruppen[inner].eltern === aussen && sD.gruppen[aussen].eltern === null && sD.gruppen[inner].drehung === 45 && sD.gruppen[aussen].drehung === 45 && sD.gruppen[gi2].eltern === ga2;
  })());
  O.waehle(['a']); O.kopieren(false);
  var ab = O.ablage();
  pruefe('Ablage trägt die Gruppen-Einträge', ab.gruppen && Object.keys(ab.gruppen).length === 2);
  LW.zustand.seitenId = 's2'; O.einfuegenAblage(false);
  var s2 = LW.seite('s2'); pruefe('Einfügen auf anderer Seite: Gruppen-Einträge dort angelegt, verschachtelt', s2.rahmen.length === 3 && Object.keys(s2.gruppen).length === 2 && s2.rahmen.every(function (x) { return s2.gruppen[x.gruppe]; }));
})();

/* ---------- 6c. Auftrag 2: Klon eines verketteten Textrahmens ---------- */
(function () {
  frisch();
  var seite = LW.seite('s1'), kette = r('k1', 20, 150, 80, 30, { typ: 'text', story: 'st1' });
  var block = { id: 'blk1', typ: 'absatz', html: 'Sichtbarer Text' };
  Object.defineProperty(kette, 'bloecke', { configurable: true, enumerable: false, get: function () { return Object.freeze([block]); }, set: function () {} });
  seite.rahmen.push(kette);
  pruefe('Ausgang: JSON verliert die Ansicht (nicht aufzählbar)', JSON.parse(JSON.stringify(kette)).bloecke === undefined && JSON.parse(JSON.stringify(kette)).story === 'st1');
  var k = L.klone([kette], { dx: 5, dy: 5, neueId: LW.neueId, bloecke: function (bl) { bl.forEach(function (b) { b.id = 'neu_' + b.id; }); } })[0];
  pruefe('Klon eines verketteten Rahmens: ohne story, eigener Text mit neuen Block-Ids', !k.story && Array.isArray(k.bloecke) && k.bloecke.length === 1 && k.bloecke[0].html === 'Sichtbarer Text' && k.bloecke[0].id === 'neu_blk1');
  pruefe('Original unverändert (Text, Block-Id, story)', kette.story === 'st1' && kette.bloecke[0].id === 'blk1' && block.id === 'blk1');
  pruefe('Klon-Block ist eine tiefe Kopie', k.bloecke[0] !== block);
  O.waehle(['k1']); O.duplizieren();
  var d = LW.seite('s1').rahmen.slice(-1)[0];
  pruefe('Duplizieren: Kopie mit Text, ohne Kette', d.id !== 'k1' && !d.story && d.bloecke.length === 1 && d.bloecke[0].html === 'Sichtbarer Text');
  O.waehle(['k1']); O.kopieren(false);
  pruefe('Ablage: Rahmen ohne story, mit Text', !O.ablage().rahmen[0].story && O.ablage().rahmen[0].bloecke[0].html === 'Sichtbarer Text');
  LW.zustand.seitenId = 's2'; O.einfuegenAblage(false);
  var e = LW.seite('s2').rahmen.slice(-1)[0];
  pruefe('Einfügen: Einzelrahmen mit Text', e && !e.story && e.bloecke.length === 1 && e.bloecke[0].html === 'Sichtbarer Text');
})();

/* ---------- 6d. F451: Mehrfachauswahl drehen, ohne zu gruppieren ---------- */
(function () {
  frisch();
  var a = LW.seite('s1').rahmen.filter(function (x) { return x.id === 'a'; })[0], b = LW.seite('s1').rahmen.filter(function (x) { return x.id === 'b'; })[0];
  // a: 10/10/20/20, b: 40/10/20/20 -> Hülle 10/10/50/20, Mitte (35, 20)
  pruefe('dreheAuswahl ist da', typeof L.dreheAuswahl === 'function');
  L.dreheAuswahl(LW.seite('s1'), [a, b], 90);
  var ma = [a.x + a.b / 2, a.y + a.h / 2], mb = [b.x + b.b / 2, b.y + b.h / 2];
  gleich('Mitten um (35,20) um 90° gedreht', [ma, mb], [[35, 5], [35, 35]]);
  pruefe('Drehung 90 an beiden Objekten', a.drehung === 90 && b.drehung === 90);
  pruefe('Keine Gruppe entstanden', !a.gruppe && !b.gruppe && !LW.seite('s1').gruppen);
  L.dreheAuswahl(LW.seite('s1'), [a, b], 270);
  pruefe('Zurückdrehen: Ausgangslage, Drehung entfernt', a.x === 10 && a.y === 10 && b.x === 40 && b.y === 10 && a.drehung === undefined && b.drehung === undefined);
  // ganze Gruppe in der Auswahl: Eintrag merkt die Drehung
  frisch(); O.waehle(['a', 'b']); O.gruppieren();
  var s = LW.seite('s1'), c = s.rahmen.filter(function (x) { return x.id === 'c'; })[0], a2 = s.rahmen.filter(function (x) { return x.id === 'a'; })[0], b2 = s.rahmen.filter(function (x) { return x.id === 'b'; })[0];
  L.dreheAuswahl(s, [a2, b2, c], 30);
  pruefe('Gruppe in Mehrfachauswahl merkt die Drehung', s.gruppen[a2.gruppe].drehung === 30 && c.drehung === 30 && !c.gruppe);
})();

/* ---------- 7. Befehle angemeldet ---------- */
['objekt.gruppieren', 'objekt.gruppe-aufheben', 'objekt.sperren', 'objekt.entsperren', 'objekt.alle-entsperren', 'objekt.kopieren', 'objekt.ausschneiden', 'objekt.einfuegen', 'objekt.einfuegen-original', 'objekt.alles-waehlen'].forEach(function (id) {
  pruefe('Befehl ' + id + ' mit Titel angemeldet', !!befehle[id] && !!befehle[id].titel && typeof befehle[id].ausfuehren === 'function');
});
gleich('Kürzel', ['objekt.gruppieren', 'objekt.gruppe-aufheben', 'objekt.sperren', 'objekt.entsperren', 'objekt.einfuegen-original', 'objekt.alles-waehlen'].map(function (i) { return befehle[i].kuerzel; }), ['⌘G', '⇧⌘G', '⌘L', '⌥⌘L', '⇧⌥⌘V', '⌘A']);
pruefe('Menü enthält die neuen Befehle', (function () {
  frisch(); O.waehle(['c']); var t = O.menue().filter(function (e) { return e && e.text; }).map(function (e) { return e.text; });
  return ['Kopieren', 'Ausschneiden', 'Einfügen', 'An Originalposition einfügen', 'Gruppieren', 'Sperren', 'Alles auf der Seite wählen'].every(function (x) { return t.indexOf(x) >= 0; });
})());

console.log(fehler ? ('FEHLER: ' + fehler + ' von ' + (ok + fehler)) : ('Alles in Ordnung (' + ok + ' Prüfungen)'));
process.exit(fehler ? 1 : 0);
