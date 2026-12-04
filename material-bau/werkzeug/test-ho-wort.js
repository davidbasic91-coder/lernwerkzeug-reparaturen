/* test-ho-wort.js (nacht-fettwort): Zeichenformate ohne Markierung wie in Word.
   Schreibmarke im Wort -> nur dieses Wort; Schreibmarke zwischen Wörtern -> nichts (Meldung); ganzes Element gewählt (Schreibmarke ausserhalb des gewählten Elements
   oder keine) -> alles. Wortgrenzen: Umlaute, Ziffern, bedingter Trennstrich im Wort; Bindestrich trennt; Apostroph nur zwischen Buchstaben.
   Teil G: Gegenprobe mit dem Stand vor der Änderung (git show HEAD~0 der Datei, Commit-Stand aus WORT_ALT, Vorgabe 92a28de) muss bei den neuen Fällen rot sein.
   Aufruf: node material-bau/werkzeug/test-ho-wort.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0, ALT = process.env.WORT_ALT || '92a28de';
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lesen(f, alt) { return alt ? cp.execFileSync('git', ['show', ALT + ':src/js/' + f + '.js'], { cwd: P, encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'); }

/* Umgebung: Band mit Attrappe von LW.hoOriginal. auswahl = was die Brücke meldet, wahl = gewähltes Element */
function umgebung(alt) {
  var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet, setTimeout: function () { return 0; }, clearTimeout: function () {}, document: {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
  var toasts = [];
  ctx.LW = { ui: { el: function (t, a, k) { return { t: t, a: a, k: k }; }, toast: function (t) { toasts.push(t); } }, an: function () {} };
  ['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35o-ho-band'].forEach(function (f) { vm.runInContext(lesen(f, alt && f === '35o-ho-band'), ctx, { filename: f }); });
  var LW = ctx.LW; var S = { src: '', a: null, wq: 0, auswahl: null, verlauf: [] };
  LW.hoOriginal = {
    offen: function () { return true; }, analyse: function () { return S.a; }, quelle: function () { return S.src; }, fehlerText: function () { return 'Fehler'; },
    wahl: function () { return S.wq ? { q: S.wq } : null; }, holeAuswahl: function () { return Promise.resolve(S.auswahl ? JSON.parse(JSON.stringify(S.auswahl)) : null); },
    aendere: function (t, neu) { S.verlauf.push(S.src); S.src = neu; S.a = LW.hoQuelle.analysiere(neu); return true; }, sende: function () {}
  };
  S.laden = function (html) { S.src = html; S.a = LW.hoQuelle.analysiere(html); S.verlauf = []; S.wq = 0; S.auswahl = null; };
  S.rueck = function () { if (S.verlauf.length) { S.src = S.verlauf.pop(); S.a = LW.hoQuelle.analysiere(S.src); } };
  S.LW = LW; S.toasts = toasts;
  return S;
}
function qVon(S, tag, nr) { var k = 0, a = S.a; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
/* Schreibmarke im Text-Knoten Nr. i des Elements q bei Offset o (Knoten aus 35b: textknoten) */
function marke(S, q, i, o) {
  var tk = S.LW.hoQuelle.textknoten(S.a, q);
  S.auswahl = { art: 'auswahl', q: q, i0: i, o0: o, i1: i, o1: o, anzahl: tk.length, texte: [tk[i].wert], stelle: true, herk: tk.map(function (t) { return t.g; }).slice(i, i + 1), hoff: [0] };
}
function fett(S) { var vor = S.src; S.LW.hoBand.sel = S.auswahl && S.auswahl.q ? S.auswahl : null; return Promise.resolve(S.LW.hoBand.fuehre('text.fett')).then(function () { return S.src !== vor; }); }

var HTML = '<!DOCTYPE html><html><head><title>t</title></head><body><section class="page"><h2>Gruppe wählen</h2><p>Eine Gruppe soll Übersicht, Lern-Ziele und geht’s so.</p><p>Leistungs&shy;erwartungen  Zwei Spalten 3D</p></section></body></html>';
var HTML2 = HTML.replace('&shy;', '­');

function lauf(alt) {
  var S = umgebung(alt), R = S.LW.hoBand.rein, E = [];
  function neu() { S.laden(HTML2); }
  function fall(name, f) { E.push(function () { neu(); return f(); }); E[E.length - 1].n = name; }
  var qP, qSec, qH2, qP2;
  function ids() { qSec = qVon(S, 'section'); qH2 = qVon(S, 'h2'); qP = qVon(S, 'p', 0); qP2 = qVon(S, 'p', 1); }
  var res = {};
  function lies(i) { return S.LW.hoQuelle.textknoten(S.a, i)[0].wert; }
  var seq = Promise.resolve();
  function schritt(name, f) { seq = seq.then(function () { neu(); ids(); S.toasts.length = 0; return f(); }).then(function (r) { res[name] = r; }); }
  var pTxt = 'Eine Gruppe soll Übersicht, Lern-Ziele und geht’s so.';
  function ein(wort, nth) { var i = -1, k = 0; do { i = pTxt.indexOf(wort, i + 1); } while (i >= 0 && k++ < (nth || 0)); return i; }
  schritt('wort-gruppe', function () { marke(S, qP, 0, ein('Gruppe') + 3); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('wort-rand-links', function () { marke(S, qP, 0, ein('Gruppe')); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('wort-rand-rechts', function () { marke(S, qP, 0, ein('Gruppe') + 6); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('umlaut', function () { marke(S, qP, 0, ein('Übersicht') + 4); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('bindestrich-lern', function () { marke(S, qP, 0, ein('Lern') + 2); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('bindestrich-ziele', function () { marke(S, qP, 0, ein('Ziele') + 2); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('apostroph', function () { marke(S, qP, 0, ein('geht') + 1); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('trennstrich', function () { var t = 'Leistungs­erwartungen  Zwei Spalten 3D'; marke(S, qP2, 0, 3); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('ziffer', function () { var t = 'Leistungs­erwartungen  Zwei Spalten 3D'; marke(S, qP2, 0, t.length - 1); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('zwischen', function () { var t = 'Leistungs­erwartungen  Zwei Spalten 3D'; marke(S, qP2, 0, t.indexOf('  ') + 1); S.wq = qP2; return fett(S).then(function (g) { return { g: g, src: S.src, toast: S.toasts.slice() }; }); });
  schritt('element-fremde-marke', function () { marke(S, qP, 0, ein('Gruppe') + 2); S.wq = qSec; return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('element-ohne-marke', function () { S.wq = qP2; S.auswahl = { art: 'auswahl', q: 0 }; return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('marke-im-gewaehlten', function () { S.wq = qP; marke(S, qP, 0, ein('Gruppe') + 2); return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  schritt('markierung', function () { var i = ein('Gruppe'); S.wq = qP; S.auswahl = { art: 'auswahl', q: qP, i0: 0, o0: i, i1: 0, o1: i + 6, anzahl: 1, texte: [pTxt], stelle: false, herk: [S.LW.hoQuelle.textknoten(S.a, qP)[0].g], hoff: [0] }; return fett(S).then(function (g) { return { g: g, src: S.src }; }); });
  return seq.then(function () { return { res: res, orig: HTML2 }; });
}
var ORIG = HTML2;
function diff(src) { return src; }

lauf(false).then(function (r) { if (process.env.WORT_DEBUG) console.log(JSON.stringify(r.res['wort-gruppe']), JSON.stringify(r.res['zwischen']));
  var x = r.res, O = ORIG;
  function nur(s, alt, neu) { return s === O.replace(alt, neu); }
  var P0 = 'Eine Gruppe soll Übersicht, Lern-Ziele und geht’s so.';
  function pEin(inner) { return O.replace('<p>' + P0 + '</p>', '<p>' + inner + '</p>'); }
  pruefe('W1 Schreibmarke in «Gruppe»: nur <b>Gruppe</b>', x['wort-gruppe'].g && x['wort-gruppe'].src === pEin('Eine <b>Gruppe</b> soll Übersicht, Lern-Ziele und geht’s so.'));
  pruefe('W1 Rand links', x['wort-rand-links'].src === x['wort-gruppe'].src);
  pruefe('W1 Rand rechts', x['wort-rand-rechts'].src === x['wort-gruppe'].src);
  pruefe('W2 Umlaut: «Übersicht» ganz', x['umlaut'].src === pEin('Eine Gruppe soll <b>Übersicht</b>, Lern-Ziele und geht’s so.'));
  pruefe('W3 Bindestrich: «Lern» allein', x['bindestrich-lern'].src === pEin('Eine Gruppe soll Übersicht, <b>Lern</b>-Ziele und geht’s so.'));
  pruefe('W3 Bindestrich: «Ziele» allein', x['bindestrich-ziele'].src === pEin('Eine Gruppe soll Übersicht, Lern-<b>Ziele</b> und geht’s so.'));
  pruefe('W4 Apostroph in «geht’s» gehört zum Wort', x['apostroph'].src === pEin('Eine Gruppe soll Übersicht, Lern-Ziele und <b>geht’s</b> so.'));
  pruefe('W5 bedingter Trennstrich bleibt im Wort', x['trennstrich'].src.indexOf('<b>Leistungs­erwartungen</b>') > 0);
  pruefe('W5 Ziffer am Ende: «3D»', x['ziffer'].src.indexOf('Spalten <b>3D</b>') > 0);
  pruefe('W6 zwischen Wörtern (zwei Leerzeichen): nichts geschrieben, Meldung', x['zwischen'].g === false && x['zwischen'].src === O && x['zwischen'].toast.length === 1 && /zwischen Wörtern/.test(x['zwischen'].toast[0]));
  pruefe('W7 ganzes Element (Schreibmarke ausserhalb): alles in der Seite fett', x['element-fremde-marke'].g && /<h2><b>Gruppe wählen<\/b><\/h2>/.test(x['element-fremde-marke'].src) && /<p><b>Eine Gruppe soll/.test(x['element-fremde-marke'].src) && /<p><b>Leistungs/.test(x['element-fremde-marke'].src));
  pruefe('W8 ganzes Element ohne Schreibmarke: alles im Absatz', x['element-ohne-marke'].g && /<p><b>Leistungs­erwartungen  Zwei Spalten 3D<\/b><\/p>/.test(x['element-ohne-marke'].src) && x['element-ohne-marke'].src.indexOf('<p>' + P0 + '</p>') > 0);
  pruefe('W9 Schreibmarke im gewählten Element: nur das Wort', x['marke-im-gewaehlten'].src === x['wort-gruppe'].src);
  pruefe('W10 Markierung wie bisher: genau die Markierung', x['markierung'].src === x['wort-gruppe'].src);
  /* Rückgängig = Original (Patch wie 35d) */
  var S = umgebung(false), Q = S.LW.hoQuelle;
  Object.keys(x).forEach(function (k) { if (!x[k].g) return; var p = Q.patch(O, x[k].src); pruefe('W11 Rückgängig = Original (' + k + ')', sha(Q.wendePatch(x[k].src, p, true)) === sha(O)); });
  /* Wortgrenzen direkt */
  var R = S.LW.hoBand.rein, g = function (t, o) { return R.wortGrenzen(t, o); };
  gleich('W12 «Lern-Ziel» bei 2', g('Lern-Ziel', 2), [0, 4]); gleich('W12 «Lern-Ziel» bei 4 (am Strich, links Wort)', g('Lern-Ziel', 4), [0, 4]); gleich('W12 «Lern-Ziel» bei 5', g('Lern-Ziel', 5), [5, 9]);
  gleich('W12 «»Wort«» Anführungszeichen nicht im Wort', g('«Wort»', 3), [1, 5]); gleich('W12 \'Wort\' Apostrophe aussen nicht im Wort', g("'Wort'", 3), [1, 5]); gleich('W12 nur Leerraum', g('a   b', 2), null);
  gleich('W12 Satzzeichen allein', g('a , b', 2), null); gleich('W12 Ende des Textes am Wort', g('Haus', 4), [0, 4]); gleich('W12 Anfang vor Wort', g('Haus', 0), [0, 4]); gleich('W12 ß, é, Ä', g('Straße, café Ärger', 3), [0, 6]);
  /* Gegenprobe: alter Stand */
  return lauf(true).then(function (a) {
    var y = a.res;
    pruefe('G1 Gegenprobe alt: zwischen Wörtern wirkt auf das ganze Element (rot erwartet)', y['zwischen'].g === true);
    pruefe('G2 Gegenprobe alt: Schreibmarke ausserhalb des gewählten Elements wirkt nur auf das Wort (rot erwartet)', y['element-fremde-marke'].src === x['wort-gruppe'].src);
    pruefe('G3 Gegenprobe alt: Bindestrich-Wort ganz («Lern-Ziele»)', y['bindestrich-lern'].src.indexOf('<b>Lern-Ziele</b>') > 0);
    console.log((fehler ? 'ROT: ' : 'GRÜN: ') + ok + ' bestanden' + (fehler ? ', ' + fehler + ' Fehler' : ''));
    process.exit(fehler ? 1 : 0);
  });
}).catch(function (e) { console.log('ABBRUCH', e && e.stack || e); process.exit(2); });
