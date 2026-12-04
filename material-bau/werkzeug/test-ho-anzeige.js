/* test-ho-anzeige.js: Anzeige über dem Original (35p-g, nacht-band-g, Block 16/17). Reine Logik, ohne Browser.
   Teil A: Brücke (35c) mit Zusatz: Skript gültig, enthält das Zeichenskript; pruefe('anzeige') geht an 35p-g; jede Botschaft geprüft.
   Teil B: Marker in der Datei: data-lw-hilfslinien (neu/setzen/löschen/alle), data-lw-raster, data-lw-grundlinie, data-lw-name.
           Je Schritt: Unterschied = nur das Attribut, Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original (sha256).
   Teil C: Navigation (Gliederung) und Auswahlbereich (Elemente der Seite).
   Aufruf: node material-bau/werkzeug/test-ho-anzeige.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function js(n) { return fs.readFileSync(path.join(P, 'src', 'js', n), 'utf8'); }

var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON };
ctx.window = ctx; ctx.addEventListener = function () {}; ctx.removeEventListener = function () {}; ctx.LW = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
vm.runInContext(js('35b-ho-quelle.js'), ctx, { filename: '35b' });
vm.runInContext(js('35c-ho-bruecke.js'), ctx, { filename: '35c' });
vm.runInContext(js('35o-ho-band.js'), ctx, { filename: '35o' });
vm.runInContext(js('35p-g-anzeige.js'), ctx, { filename: '35p-g' });
var Q = ctx.LW.hoQuelle, Br = ctx.LW.hoBruecke, A = ctx.LW.hoBand.anzeige;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function schritt(n, alt, neu, erw) {   // erw: {alt, neu} des Patches
  if (typeof neu !== 'string') { pruefe(n + ': kein Fehler (' + JSON.stringify(neu) + ')', false); return alt; }
  var p = Q.patch(alt, neu);
  if (erw) gleich(n + ': Unterschied', { alt: p.alt, neu: p.neu }, erw);
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
  return neu;
}

/* ================= Teil A: Brücke ================= */
pruefe('A0 Zusatz eingehängt', typeof Br.anzeigeRahmen === 'function' && typeof Br.pruefeAnzeige === 'function');
var sk = Br.skript({ nonce: 'n0nce123abc', praefix: 'ab12' });
pruefe('A1 Skript gültig', (function () { try { new vm.Script(sk); return true; } catch (e) { console.log(e.message); return false; } })());
pruefe('A1 Skript enthält das Zeichenskript', sk.indexOf('lw-anzeige') > 0 && sk.indexOf('lw-wellen-ho') > 0 && sk.indexOf('attachShadow') > 0);
pruefe('A1 kein Schliesstag von script', sk.toLowerCase().indexOf('</' + 'script') < 0);
function p(m, n) { var r = Br.pruefe(m, n || 50); return r ? JSON.parse(JSON.stringify(r)) : r; }
gleich('A2 sicht', p({ art: 'anzeige', was: 'sicht', seite: 4 }), { art: 'anzeige', was: 'sicht', seite: 4 });
pruefe('A2 sicht ausserhalb', p({ art: 'anzeige', was: 'sicht', seite: 99 }) === null);
gleich('A3 hl neu', p({ art: 'anzeige', was: 'hl', seite: 3, i: -1, achse: 'x', pos: 20.5 }), { art: 'anzeige', was: 'hl', seite: 3, i: -1, achse: 'x', pos: 20.5, weg: false });
pruefe('A3 hl weg nur als true', p({ art: 'anzeige', was: 'hl', seite: 3, i: 0, achse: 'y', pos: 1, weg: 'ja' }).weg === false);
pruefe('A3 hl falsche Achse', p({ art: 'anzeige', was: 'hl', seite: 3, i: 0, achse: 'z', pos: 1 }) === null);
pruefe('A3 hl pos keine Zahl', p({ art: 'anzeige', was: 'hl', seite: 3, i: 0, achse: 'x', pos: 'a' }) === null);
gleich('A4 einzug', p({ art: 'anzeige', was: 'einzug', q: 5, ea: 'links', mm: 12.5 }), { art: 'anzeige', was: 'einzug', q: 5, ea: 'links', mm: 12.5 });
pruefe('A4 einzug falsche Art', p({ art: 'anzeige', was: 'einzug', q: 5, ea: 'oben', mm: 1 }) === null);
gleich('A5 texte', p({ art: 'anzeige', was: 'texte', nr: 2, liste: [{ k: 0, text: 'Hallo Welt', x: 1 }] }), { art: 'anzeige', was: 'texte', nr: 2, liste: [{ k: 0, text: 'Hallo Welt' }] });
pruefe('A5 texte ohne Liste', p({ art: 'anzeige', was: 'texte', nr: 2, liste: 'x' }) === null);
var w = { art: 'anzeige', was: 'wort', q: 3, i: 0, o0: 4, o1: 9, vorher: 'Ein Felher hier', wort: 'Felhe', x: 10, y: 20 };
gleich('A6 wort', p(w), w);
pruefe('A6 wort passt nicht zum Text', p(Object.assign({}, w, { wort: 'Fehler' })) === null);
pruefe('A6 wort o1 > Länge', p(Object.assign({}, w, { o1: 99 })) === null);
pruefe('A7 unbekanntes was', p({ art: 'anzeige', was: 'boese' }) === null);

/* ================= Teil B: Marker ================= */
var H = '<!DOCTYPE html>\n<html lang="de">\n<head><title>t</title></head>\n<body>\n<section class="page" id="s1"><h1>Titel</h1><p>Eins</p><div class="box" data-lw-name="Kasten">K</div></section>\n<section class="page" id="s2"><h2>Zwei</h2><p>Drei</p></section>\n</body>\n</html>\n';
var a = Q.analysiere(H), s1 = qVon(a, 'section', 0), s2 = qVon(a, 'section', 1), html = qVon(a, 'html');
gleich('B0 Seiten', A.seiten(a), [s1, s2]);
gleich('B0 Seite von p', A.seiteVon(a, qVon(a, 'p', 1)), s2);
gleich('B0 Wurzel = html', A.wurzel(a), html);
gleich('B0 ohne Seiten: body', A.seiten(Q.analysiere('<html><body><p>x</p></body></html>')), [qVon(Q.analysiere('<html><body><p>x</p></body></html>'), 'body')]);
gleich('B1 hlLies', JSON.parse(JSON.stringify(A.hlLies('x:20 y:35.55 z:1 x:-3 y:abc'))), [{ achse: 'x', pos: 20 }, { achse: 'y', pos: 35.6 }]);
var h1 = schritt('B2 hlNeu x 20', H, A.hlNeu(a, s1, 'x', 20), { alt: '', neu: ' data-lw-hilfslinien="x:20"' });
var a1 = Q.analysiere(h1);
var h2 = schritt('B2 hlNeu y 35,5', h1, A.hlNeu(a1, s1, 'y', 35.5), { alt: '', neu: ' y:35.5' });
var a2 = Q.analysiere(h2);
gleich('B2 hl lesen', JSON.parse(JSON.stringify(A.hl(a2)))[s1], [{ achse: 'x', pos: 20 }, { achse: 'y', pos: 35.5 }]);
gleich('B2 Zahl', A.hlZahl(a2), 2);
gleich('B2 doppelt abgelehnt', JSON.parse(JSON.stringify(A.hlNeu(a2, s1, 'x', 20))), { fehler: 'schon' });
gleich('B2 falsche Seite', JSON.parse(JSON.stringify(A.hlNeu(a2, qVon(a2, 'p'), 'x', 20))), { fehler: 'seite' });
gleich('B2 Mass ausserhalb', JSON.parse(JSON.stringify(A.hlNeu(a2, s1, 'x', -1))), { fehler: 'mass' });
var h3 = schritt('B3 hlSetze 1 -> 40', h2, A.hlSetze(a2, s1, 1, 40), { alt: '35.5', neu: '40' });
pruefe('B3 gleiche Stelle = keine Änderung', A.hlSetze(a2, s1, 0, 20) === h2);
var a3 = Q.analysiere(h3);
var h4 = schritt('B4 hlWeg 0', h3, A.hlWeg(a3, s1, 0), { alt: 'x:20 ', neu: '' });
var a4 = Q.analysiere(h4);
var h5 = schritt('B4 letzte weg = Attribut weg', h4, A.hlWeg(a4, s1, 0), { alt: ' data-lw-hilfslinien="y:40"', neu: '' });
pruefe('B4 wieder Original', sha(h5) === sha(H));
var h6 = schritt('B5 hlAlleWeg', h3, A.hlAlleWeg(a3, s1), { alt: ' data-lw-hilfslinien="x:20 y:40"', neu: '' });
pruefe('B5 = Original', sha(h6) === sha(H));
gleich('B5 ohne Linien: Fehler', JSON.parse(JSON.stringify(A.hlAlleWeg(a, s1))), { fehler: 'keine-linie' });
gleich('B6 Raster Vorgabe', A.raster(a), 10);
var r1 = schritt('B6 Raster 5 mm', H, A.rasterSetze(a, '5'), { alt: '', neu: ' data-lw-raster="5"' });
gleich('B6 Raster gelesen', A.raster(Q.analysiere(r1)), 5);
pruefe('B6 Raster Vorgabe ohne Marker = keine Änderung', A.rasterSetze(a, 10) === H);
var r2 = schritt('B6 Raster zurück auf 10 = Marker weg', r1, A.rasterSetze(Q.analysiere(r1), 10), { alt: ' data-lw-raster="5"', neu: '' });
pruefe('B6 = Original', r2 === H);
gleich('B6 Raster 1 abgelehnt', JSON.parse(JSON.stringify(A.rasterSetze(a, 1))), { fehler: 'mass' });
gleich('B6 Raster 101 abgelehnt', JSON.parse(JSON.stringify(A.rasterSetze(a, 101))), { fehler: 'mass' });
var g1 = schritt('B7 Grundlinie 14,5 pt', H, A.grundSetze(a, '14,5'), { alt: '', neu: ' data-lw-grundlinie="14.5"' });
gleich('B7 gelesen', A.grund(Q.analysiere(g1)), 14.5);
gleich('B7 Vorgabe', A.grund(a), 12);
gleich('B7 49 abgelehnt', JSON.parse(JSON.stringify(A.grundSetze(a, 49))), { fehler: 'mass' });
var qBox = qVon(a, 'div');
var n1 = schritt('B8 umbenennen', H, A.umbenennen(a, qBox, 'Infobox'), { alt: 'Kasten', neu: 'Infobox' });
schritt('B8 Name leer = Attribut weg', H, A.umbenennen(a, qBox, ''), { alt: ' data-lw-name="Kasten"', neu: '' });
pruefe('B8 gelesen', A.elemente(Q.analysiere(n1), s1).filter(function (e) { return e.q === qBox; })[0].name === 'Infobox');

/* ================= Teil C: Navigation und Auswahlbereich ================= */
gleich('C1 Gliederung', JSON.parse(JSON.stringify(A.gliederung(a))).map(function (h) { return [h.ebene, h.text, h.seite]; }), [[1, 'Titel', 1], [2, 'Zwei', 2]]);
gleich('C2 Elemente Seite 1', A.elemente(a, s1).map(function (e) { return e.tag + ':' + e.text; }), ['h1:Titel', 'p:Eins', 'div:K']);
gleich('C2 Elemente Seite 2', A.elemente(a, s2).map(function (e) { return e.tag; }), ['h2', 'p']);
var aSk = Q.analysiere('<html><body><section class="page"><p>a</p><script>x()</script><style>p{}</style></section></body></html>');
gleich('C3 ohne script/style', A.elemente(aSk, qVon(aSk, 'section')).map(function (e) { return e.tag; }), ['p']);

console.log((fehler ? 'ROT' : 'GRÜN') + ': ' + ok + ' Prüfungen bestanden, ' + fehler + ' Fehler');
process.exit(fehler ? 1 : 0);
