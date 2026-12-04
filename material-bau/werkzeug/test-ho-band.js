/* test-ho-band.js: Band im Modus «Original bearbeiten» (nacht-band). Reine Logik mit Attrappen, ohne Browser.
   Teil A: Brücke (35c): Prüfung der Botschaften auswahl, wahl mit dazu (Shift-Klick), gezogen (freies Verschieben).
   Teil B: Quelle (35b): quellStelle, umschliesse, entferneHuelle, hatHuelle, blockVon, benenneUm, stilSetze; Sonderfälle über <b>-Grenzen,
           Entitäten (&amp;, &nbsp;), Text vom Skript (abgelehnt).
   Teil C: Band-Schicht (35o, LW.hoBand.rein): je Funktion Byte-Unterschied = nur die erwartete Hülle bzw. das Tag/Attribut;
           Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original, sha256 gleich.
   Aufruf: node material-bau/werkzeug/test-ho-band.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }

/* ================= Teil A: Brücke ================= */
(function () {
  var ctx = { console: console, Date: { now: function () { return 1000; } }, Math: Math, JSON: JSON };
  ctx.window = ctx; ctx.addEventListener = function () {}; ctx.removeEventListener = function () {}; ctx.LW = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8'), ctx, { filename: '35c-ho-bruecke.js' });
  var B = ctx.LW.hoBruecke;
  function p(m, n) { var r = B.pruefe(m, n || 50); return r ? JSON.parse(JSON.stringify(r)) : r; }
  var gut = { art: 'auswahl', q: 3, i0: 0, o0: 2, i1: 1, o1: 1, anzahl: 4, texte: ['ab c', 'd'], ausrichtung: 'center', schrift: 'Century Gothic', groesse: 11, formate: 'b,i' };
  gleich('A1 auswahl gültig', p(gut), { art: 'auswahl', q: 3, i0: 0, o0: 2, i1: 1, o1: 1, anzahl: 4, texte: ['ab c', 'd'], ausrichtung: 'center', antwort: false, schrift: 'Century Gothic', groesse: 11, formate: 'b,i', stelle: false });
  pruefe('A1 Schreibmarke (stelle)', p({ art: 'auswahl', q: 3, i0: 1, o0: 2, i1: 1, o1: 2, anzahl: 2, texte: ['abc'], stelle: true }).stelle === true);
  pruefe('A1 stelle nur bei gleicher Stelle', p({ art: 'auswahl', q: 3, i0: 1, o0: 1, i1: 1, o1: 2, anzahl: 2, texte: ['abc'], stelle: true }).stelle === false);
  gleich('A1 auswahl leer (q 0)', p({ art: 'auswahl', q: 0 }), { art: 'auswahl', q: 0, antwort: false });
  gleich('A1 auswahl Kopie', p({ art: 'auswahl', q: 3, grund: 'kopie', antwort: true }), { art: 'auswahl', q: 3, grund: 'kopie', antwort: true });
  pruefe('A2 texte passt nicht zu i0..i1', p(Object.assign({}, gut, { texte: ['x'] })) === null);
  pruefe('A2 anzahl kleiner als i1+1', p(Object.assign({}, gut, { anzahl: 1 })) === null);
  pruefe('A2 i1 < i0', p(Object.assign({}, gut, { i0: 2, i1: 1, texte: [] })) === null);
  pruefe('A2 q ausserhalb', p(Object.assign({}, gut, { q: 99 })) === null);
  pruefe('A2 Text kein String', p(Object.assign({}, gut, { texte: ['a', 5] })) === null);
  gleich('A3 Schrift mit < wird leer', p(Object.assign({}, gut, { schrift: '<x>' })).schrift, '');
  gleich('A3 formate mit Fremdzeichen wird leer', p(Object.assign({}, gut, { formate: 'b;x' })).formate, '');
  gleich('A3 Grösse unsinnig wird 0', p(Object.assign({}, gut, { groesse: 1e9 })).groesse, 0);
  gleich('A3 ausrichtung mit Fremdzeichen wird leer', p(Object.assign({}, gut, { ausrichtung: 'a;b' })).ausrichtung, '');
  var w = { art: 'wahl', q: 2, tag: 'p', text: 't', anzahl: 1, kette: [1, 2], rechteck: { x: 1, y: 2, b: 3, h: 4 } };
  pruefe('A4 wahl ohne dazu', p(w).dazu === undefined);
  pruefe('A4 wahl mit dazu (Shift-Klick)', p(Object.assign({}, w, { dazu: true })).dazu === true);
  pruefe('A4 dazu nur als echtes true', p(Object.assign({}, w, { dazu: 'ja' })).dazu === undefined);
  var g5 = p({ art: 'gezogen', q: 2, dx: 12.4, dy: -30 }); gleich('A5 gezogen gültig', [g5.art, g5.q, g5.dx, g5.dy], ['gezogen', 2, 12, -30]);
  pruefe('A5 gezogen ohne Zahl', p({ art: 'gezogen', q: 2, dx: 'x', dy: 1 }) === null);
  pruefe('A5 gezogen zu weit', p({ art: 'gezogen', q: 2, dx: 1, dy: 30000 }) === null);
  pruefe('A5 gezogen q 0', p({ art: 'gezogen', q: 0, dx: 1, dy: 1 }) === null);
  var sk = B.skript({ nonce: 'n0nce123abc', praefix: 'ab12' });
  pruefe('A6 Skript gültig', (function () { try { new vm.Script(sk); return true; } catch (e) { console.log(e.message); return false; } })());
  pruefe('A6 Skript kennt Shift-Klick, ziehmodus, frageauswahl', sk.indexOf('dazuMarke') > 0 && sk.indexOf('ziehmodus') > 0 && sk.indexOf('frageauswahl') > 0);
})();

/* ================= Teil B: Quelle ================= */
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {}; vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), ctx);
var Q = ctx.LW.hoQuelle;
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
/* Rückgängig wie 35d: Patch aus gemeinsamem Anfang/Ende, rückwärts angewendet */
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function nurEinfuegung(n, alt, neu, erwartet) {   // neu = alt + genau die erwarteten Stücke an einer Stelle (gemeinsamer Anfang/Ende)
  var p = Q.patch(alt, neu);
  gleich(n + ': Unterschied', { alt: p.alt, neu: p.neu }, erwartet);
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
}
var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<p id="a">Ein <b>fettes</b> Wort</p>\n<p>A &amp; B&nbsp;C</p>\n<h2>Titel</h2>\n<p>Zwei\n</body></html>';
var a = Q.analysiere(H), qA = qVon(a, 'p', 0), qE = qVon(a, 'p', 1), qH = qVon(a, 'h2'), qZ = qVon(a, 'p', 2);
gleich('B1 Textknoten p#a', Q.textknoten(a, qA).map(function (t) { return t.wert; }), ['Ein ', 'fettes', ' Wort']);
var s1 = Q.umschliesse(a, qA, 0, 0, 0, 3, 'i', { gleich: ['i', 'em'] });
nurEinfuegung('B2 «Ein» kursiv', H, s1, { alt: 'Ein', neu: '<i>Ein</i>' });
pruefe('B2 Ergebnis', s1.indexOf('<p id="a"><i>Ein</i> <b>fettes</b>') > 0);
var s2 = Q.umschliesse(a, qA, 0, 0, 2, 5, 'b', { gleich: ['b', 'strong'] });
pruefe('B3 über <b>-Grenze: zwei neue b, das alte bleibt', s2.indexOf('<p id="a"><b>Ein </b><b>fettes</b><b> Wort</b></p>') > 0);
pruefe('B3 Rückgängig = Original', sha(rueck(H, s2)) === sha(H));
gleich('B3 hatHuelle danach', Q.hatHuelle(Q.analysiere(s2), qA, 0, 0, 2, 5, ['b', 'strong']), true);
var s3 = Q.entferneHuelle(a, qA, 1, 1, 1, 3, ['b']);
pruefe('B4 Teil aus <b> nehmen teilt die Hülle', s3.indexOf('Ein <b>f</b>et<b>tes</b> Wort') > 0);
pruefe('B4 Rückgängig = Original', sha(rueck(H, s3)) === sha(H));
var s4 = Q.entferneHuelle(a, qA, 1, 0, 1, 6, ['b']);
pruefe('B4 ganz aus <b>', s4.indexOf('<p id="a">Ein fettes Wort</p>') > 0);
var s5 = Q.umschliesse(a, qE, 0, 2, 0, 3, 'b', {});
pruefe('B5 &amp; als ganze Entität umhüllt', s5.indexOf('A <b>&amp;</b> B&nbsp;C') > 0);
var s6 = Q.umschliesse(a, qE, 0, 4, 0, 7, 'u', {});
pruefe('B5 über &nbsp; hinweg', s6.indexOf('A &amp; <u>B&nbsp;C</u>') > 0);
gleich('B5 Grenze mitten in der Entität geht nicht (quellStelle)', Q.quellStelle(a, qE, 0, 2), H.indexOf('&amp;'));
var s7 = Q.benenneUm(a, qH, 'h3');
nurEinfuegung('B6 h2 -> h3', H, s7, { alt: '2>Titel</h2', neu: '3>Titel</h3' });
var s8 = Q.benenneUm(a, qZ, 'h2');
pruefe('B6 p ohne End-Tag: </h2> ergänzt', s8.indexOf('<h2>Zwei\n</h2></body>') > 0);
gleich('B7 stilSetze neu', Q.stilSetze('', 'text-align', 'center'), 'text-align:center');
gleich('B7 stilSetze ändern', Q.stilSetze('color: red; text-align: left', 'text-align', 'right'), 'color: red; text-align: right');
gleich('B7 stilSetze weg', Q.stilSetze('text-align:left', 'text-align', null), '');
gleich('B8 blockVon', Q.blockVon(a, qA, 1, ['p', 'h2']), qA);
gleich('B9 umschliesse ohne Treffer bei Bereichsfehler', Q.umschliesse(a, qA, 0, 3, 0, 1, 'b', {}).fehler, 'bereich');

module.exports = { pruefe: pruefe, gleich: gleich, sha: sha, rueck: rueck, Q: Q, ctx: ctx, P: P };
if (require.main === module) {
  if (fs.existsSync(path.join(__dirname, 'ho-band-teil-c.js'))) require('./ho-band-teil-c.js')(module.exports);
  console.log(fehler || module.exports.fehler ? 'ROT: ' + (fehler + (module.exports.fehler || 0)) + ' Fehler, ' + (ok + (module.exports.ok || 0)) + ' bestanden' : 'GRÜN: ' + (ok + (module.exports.ok || 0)) + ' bestanden');
  process.exit(fehler || module.exports.fehler ? 1 : 0);
}
