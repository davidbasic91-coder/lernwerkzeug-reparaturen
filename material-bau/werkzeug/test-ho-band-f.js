/* test-ho-band-f.js (nacht-par-f): Band im Original-Modus, Auflagen P1/P2/P4. Reine Logik, ohne Browser.
   P1: Enter teilt den Absatz (R.teileAbsatz, Brücke «absatz», 35b erster Text im leeren Absatz);
       Auswahl über einen Schritt nachführen (R.globalAuswahl / R.auswahlAusGlobal): «hoch, dann tief» trifft nur das markierte Zeichen.
   Jede Änderung: Byte-Unterschied = nur das Erwartete, Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original (sha256).
   Aufruf: node material-bau/werkzeug/test-ho-band-f.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var T = require('./test-ho-band.js'), Q = T.Q, ctx = T.ctx, sha = T.sha, rueck = T.rueck;
var fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35o-ho-band.js'), 'utf8'), ctx, { filename: '35o-ho-band.js' });
var R = ctx.LW.hoBand.rein;
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function m(a, q, i0, o0, i1, o1) { var tk = Q.textknoten(a, q); return { q: q, i0: i0, o0: o0, i1: i1, o1: o1, anzahl: tk.length, texte: tk.slice(i0, i1 + 1).map(function (t) { return t.wert; }) }; }
function diff(n, alt, r, erw) {
  var neu = r && r.src !== undefined ? r.src : r;
  if (!neu || typeof neu !== 'string') { pruefe(n + ': kein Fehler (' + JSON.stringify(r) + ')', false); return null; }
  var p = Q.patch(alt, neu);
  if (erw) gleich(n + ': Unterschied', { alt: p.alt, neu: p.neu }, erw);
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
  return neu;
}
function koerper(s) { return s.slice(s.indexOf('<body>') + 6, s.indexOf('</body>')); }
var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<p id="a" class="k">Ein <b id="bb">fettes</b> Wort</p>\n<h2 id="t">Titel</h2>\n<ul><li>eins zwei</li></ul>\n<div id="d">nur Text</div>\n<p>A &amp; B</p>\n</body></html>';
var a = Q.analysiere(H), qA = qVon(a, 'p', 0), qB = qVon(a, 'b', 0), qH = qVon(a, 'h2'), qL = qVon(a, 'li'), qD = qVon(a, 'div'), qE = qVon(a, 'p', 1);

/* F1 Enter mitten im Absatz: «Ein | fettes Wort» -> zwei Absätze, zweiter ohne id, gleiche Klasse */
var r = R.teileAbsatz(a, qA, 0, 3);
var s1 = diff('F1 Enter mitten im Text', H, r, { alt: '', neu: '</p><p class="k">' });
gleich('F1 Stelle = Start des neuen Absatzes', s1 && s1.slice(r.stelle, r.stelle + 16), '<p class="k"> <b');
pruefe('F1 Ergebnis', s1 && koerper(s1).indexOf('<p id="a" class="k">Ein</p><p class="k"> <b id="bb">fettes</b> Wort</p>') === 1);
/* F2 Enter in einer Inline-Hülle: «fet|tes» in <b>: Hülle schliessen und ohne id wieder öffnen */
r = R.teileAbsatz(a, qB, 0, 3);
diff('F2 Enter in <b>', H, r, { alt: '', neu: '</b></p><p class="k"><b>' });
/* F3 Enter am Ende einer Überschrift -> neuer leerer Absatz <p><br></p> danach */
r = R.teileAbsatz(a, qH, 0, 5);
var s3 = diff('F3 Enter am Ende der Überschrift', H, r, { alt: '', neu: '<p><br></p>' });
gleich('F3 Stelle zeigt auf den neuen Absatz', s3 && s3.slice(r.stelle, r.stelle + 3), '<p>');
/* F4 Enter am Anfang: leerer Absatz davor, es geht im bisherigen weiter */
r = R.teileAbsatz(a, qA, 0, 0);
var s4 = diff('F4 Enter am Anfang', H, r);
pruefe('F4 Ergebnis', s4 && koerper(s4).indexOf('\n<p class="k"><br></p><p id="a" class="k">Ein') === 0);
gleich('F4 Stelle = bisheriger Absatz (mit id)', s4 && s4.slice(r.stelle, r.stelle + 10), '<p id="a" ');
/* F5 Liste: neues <li> */
r = R.teileAbsatz(a, qL, 0, 4);
diff('F5 Enter im Listenpunkt', H, r, { alt: '', neu: '</li><li>' });
/* F6 Text direkt im div: kein Absatz -> Meldung */
gleich('F6 Enter ohne Absatz', R.teileAbsatz(a, qD, 0, 3), { fehler: 'absatz' });
/* F7 Entität: Stelle nach «A &amp;» (dekodiert 3) */
r = R.teileAbsatz(a, qE, 0, 3);
diff('F7 Enter nach einer Entität', H, r, { alt: '', neu: '</p><p>' });
pruefe('F7 Entität bleibt ganz', r.src && r.src.indexOf('<p>A &amp;</p><p> B</p>') > 0);
/* F8 leerer Absatz: Enter macht noch einen; erster Text (35b) */
var aL = Q.analysiere(s3), qP = qVon(aL, 'p', 1);
gleich('F8 leerer Absatz hat keinen Text', Q.textknoten(aL, qP).length, 0);
r = R.teileAbsatz(aL, qP, 0, 0);
diff('F8 Enter im leeren Absatz', s3, r, { alt: '', neu: '<p><br></p>' });
var s9 = Q.ersetzeText(aL, qP, 0, '', 'Neu & mehr');
diff('F9 erster Text im leeren Absatz', s3, s9, { alt: '', neu: 'Neu &amp; mehr' });
var a9 = Q.analysiere(s9); gleich('F9 Text steht vor dem <br>', Q.textknoten(a9, qP).map(function (t) { return t.wert; }), ['Neu & mehr']);
gleich('F9 nur bei leerem Element', Q.ersetzeText(a, qA, 5, '', 'x'), { fehler: 'skript' });
/* F10 Brücke: Botschaft «absatz» geprüft */
(function () {
  var c = { console: console, Date: { now: function () { return 1000; } }, Math: Math, JSON: JSON }; c.window = c; c.addEventListener = function () {}; c.removeEventListener = function () {}; c.LW = {};
  vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8'), c);
  var Br = c.LW.hoBruecke;
  gleich('F10 absatz gültig', JSON.parse(JSON.stringify(Br.pruefe({ art: 'absatz', q: 3, i: 1, o: 2, wert: 'abc' }, 10))), { art: 'absatz', i: 1, o: 2, wert: 'abc', q: 3 });
  pruefe('F10 absatz o hinter dem Text abgelehnt', Br.pruefe({ art: 'absatz', q: 3, i: 1, o: 9, wert: 'abc' }, 10) === null);
  pruefe('F10 absatz ohne wert abgelehnt', Br.pruefe({ art: 'absatz', q: 3, i: 1, o: 0 }, 10) === null);
  var sk = Br.skript({ nonce: 'n0nce123abc', praefix: 'ab12' });
  pruefe('F10 Skript gültig und kennt absatzTeilen, textwahl, anfang', (function () { try { new vm.Script(sk); return true; } catch (e) { return false; } })() && sk.indexOf('absatzTeilen') > 0 && sk.indexOf("'textwahl'") > 0 && sk.indexOf('m.anfang') > 0);
})();

/* F11 «hoch, dann tief»: Auswahl «2» in «H2O». Nach «hoch» wird die Auswahl über den Schritt nachgeführt; «tief» trifft nur die 2 */
var HH = '<!DOCTYPE html><html><head></head><body>\n<p id="x">H2O und mehr</p>\n<p>Rest</p>\n</body></html>', ah = Q.analysiere(HH), qx = qVon(ah, 'p', 0);
var m0 = m(ah, qx, 0, 1, 0, 2), g = R.globalAuswahl(ah, m0);
gleich('F11 Auswahl im ganzen Text', g && g.text, '2');
var sh = R.formatiere(ah, m0, 'hoch', 'mehrheit'); diff('F11 hoch', HH, sh, { alt: '2', neu: '<sup>2</sup>' });
var ah2 = Q.analysiere(sh), z = R.auswahlAusGlobal(ah2, g);
gleich('F11 Auswahl danach (im <sup>)', z, { a: { q: qVon(ah2, 'sup'), i: 0, o: 0 }, e: { q: qVon(ah2, 'sup'), i: 0, o: 1 } });
/* die Brücke meldet die gesetzte Auswahl im gestempelten Element um sie (sup): q = sup, i0/i1 = 0 */
var m2 = m(ah2, z.a.q, z.a.i, z.a.o, z.e.i, z.e.o), st = R.formatiere(ah2, m2, 'tief', 'mehrheit');
var stt = diff('F11 dann tief', sh, st, { alt: 'p>2</sup', neu: 'b>2</sub' });
/* Gegenprobe ohne Nachführen: ohne Auswahl nimmt «tief» den ganzen Text des gewählten Elements (so sah es der Prüfer) */
var tkx = Q.textknoten(ah2, qx), sg = R.formatiere(ah2, m(ah2, qx, 0, 0, tkx.length - 1, tkx[tkx.length - 1].wert.length), 'tief', 'mehrheit');
pruefe('F11 Gegenprobe: ganzes Element wäre mehr als die 2', typeof sg === 'string' && koerper(sg).indexOf('<sub>H</sub>') > 0);
pruefe('F11 nur die 2 tief, Rest unverändert', stt && koerper(stt) === '\n<p id="x">H<sub>2</sub>O und mehr</p>\n<p>Rest</p>\n');
/* F12 Blockoperation (Liste) über zwei Absätze: Auswahl danach wieder da, Text gleich */
var HB = '<!DOCTYPE html><html><head></head><body>\n<p>Alpha Beta</p>\n<p>Gamma</p>\n</body></html>', ab = Q.analysiere(HB), q1 = qVon(ab, 'p', 0);
var mb = m(ab, q1, 0, 6, 0, 10), gb = R.globalAuswahl(ab, mb);
var sl = R.liste(ab, [q1, qVon(ab, 'p', 1)], 'ul'); diff('F12 Liste', HB, sl);
var zb = R.auswahlAusGlobal(Q.analysiere(sl), gb), al = Q.analysiere(sl);
gleich('F12 Auswahl im ersten Listenpunkt', zb && [al.el[zb.a.q - 1].tagName, zb.a.o, zb.e.o], ['li', 6, 10]);
/* F13 Text an der Stelle anders (Schritt hat Text davor geändert): keine Auswahl statt einer falschen */
gleich('F13 anderer Text -> null', R.auswahlAusGlobal(Q.analysiere(HB.replace('Alpha', 'Alfa')), gb), null);
/* F14 Schreibmarke (leere Auswahl) */
var gc = R.globalAuswahl(ab, m(ab, q1, 0, 5, 0, 5)); gleich('F14 Schreibmarke', R.auswahlAusGlobal(ab, gc), { a: { q: q1, i: 0, o: 5 }, e: { q: q1, i: 0, o: 5 } });

module.exports = { pruefe: pruefe, gleich: gleich, R: R, Q: Q, ctx: ctx, T: T, diff: diff, qVon: qVon, m: m };
if (require.main === module) {
  var f = fehler + (module.exports.fehler || 0), o = ok + (module.exports.ok || 0);
  console.log(f ? 'ROT: ' + f + ' Fehler, ' + o + ' bestanden' : 'GRÜN: ' + o + ' bestanden');
  process.exit(f ? 1 : 0);
}
