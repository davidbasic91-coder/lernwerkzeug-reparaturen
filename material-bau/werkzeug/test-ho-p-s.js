/* test-ho-p-s.js: Text in Inline-SVG formatieren (35p-s-svgtext.js, nacht-svg). Reine Logik mit parse5, ohne Browser.
   Prüft: Auswahl in <text>/<tspan> wird erkannt; Fett, Kursiv, Unterstrichen, Durchgestrichen, Tief/Hoch, Farbe, Grösse, Schrift schreiben
   <tspan style="…"> (nie <b>, <i>, <u>, <span>); Umschalten zurück ergibt die Datei Byte für Byte; Rückgängig (wie 35d) = Original (sha256);
   nur das Erwartete ändert sich; Gegenprobe: die alte Hülle <b> bricht aus dem <svg> aus (Parser). HTML-Text ausserhalb bleibt beim alten Weg.
   Aufruf: node material-bau/werkzeug/test-ho-p-s.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {}; ['35b-ho-quelle.js', '35o-ho-band.js', '35p-s-svgtext.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8'), ctx, { filename: f }); });
var Q = ctx.LW.hoQuelle, R = ctx.LW.hoBand.rein;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function m(a, q, i0, o0, i1, o1) { var tk = Q.textknoten(a, q); return { q: q, i0: i0, o0: o0, i1: i1, o1: o1, anzahl: tk.length, texte: tk.slice(i0, i1 + 1).map(function (t) { return t.wert; }) }; }
function diff(n, alt, neu, erw, html) {
  if (!neu || neu.fehler) { pruefe(n + ': kein Fehler (' + (neu && neu.fehler) + ')', false); return; }
  var p = Q.patch(alt, neu);
  if (erw) gleich(n + ': Unterschied', { alt: p.alt, neu: p.neu }, erw);
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
  var b = Q.analysiere(neu);
  if (!html) pruefe(n + ': kein b/i/u/span im SVG', !b.el.some(function (e) { return /^(b|i|u|span|strong|em|s|sub|sup)$/.test(e.tagName) && e.namespaceURI !== 'http://www.w3.org/2000/svg' ? e.parentNode && /^(text|tspan)$/.test(e.parentNode.tagName) : false; }) && neu.indexOf('<b>') < 0 && neu.indexOf('<span') < 0);
  if (!html) pruefe(n + ': tspan liegt im SVG-Namensraum', b.el.filter(function (e) { return e.tagName === 'tspan'; }).every(function (e) { return e.namespaceURI === 'http://www.w3.org/2000/svg'; }));
}
var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<svg viewBox="0 0 100 50"><text id="t1" x="5" y="10" font-size="4">Eins zwei drei</text>'
  + '<text id="t2" x="5" y="20"><tspan x="5" dy="0">Zeile A</tspan><tspan x="5" dy="5">Zeile B</tspan></text><text id="t3" x="5" y="40" font-weight="700" fill="#2E6F9E">Titel</text></svg>\n<p>Aussen</p>\n</body></html>';
var a = Q.analysiere(H), q1 = qVon(a, 'text', 0), q2 = qVon(a, 'text', 1), q3 = qVon(a, 'text', 2), qP = qVon(a, 'p');
var S = function (q, i0, o0, i1, o1) { return m(a, q, i0, o0, i1, o1); };
/* A Erkennung */
pruefe('A1 SVG-Text erkannt', R.svgAuswahl(a, S(q1, 0, 5, 0, 9)) === true);
pruefe('A1 HTML-Text nicht', R.svgAuswahl(a, S(qP, 0, 0, 0, 6)) === false);
pruefe('A1 ohne Auswahl nicht', R.svgAuswahl(a, null) === false);
/* B Fett */
var s = R.formatiere(a, S(q1, 0, 5, 0, 9), 'fett', 'mehrheit');
diff('B1 «zwei» fett', H, s, { alt: 'zwei', neu: '<tspan style="font-weight:bold">zwei</tspan>' });
var a2 = Q.analysiere(s), tk = Q.textknoten(a2, q1);
pruefe('B1 hat fett danach', R.hat(a2, m(a2, q1, 1, 0, 1, 4), 'fett') === true && R.hat(a, S(q1, 0, 5, 0, 9), 'fett') === false);
var s2 = R.formatiere(a2, m(a2, q1, 1, 0, 1, 4), 'fett');
pruefe('B2 nochmals Fett = Datei wie vorher (Byte für Byte)', s2 === H);
var sT = R.formatiere(a, S(q3, 0, 0, 0, 5), 'fett');
diff('B3 Titel (schon font-weight=700 am text): normal in tspan', H, sT, { alt: 'Titel', neu: '<tspan style="font-weight:normal">Titel</tspan>' });
var sZ = R.formatiere(a, S(q2, 0, 0, 0, 5), 'fett');
diff('B4 Teil einer Zeile (tspan) fett', H, sZ, { alt: 'Zeile', neu: '<tspan style="font-weight:bold">Zeile</tspan>' });
pruefe('B4 Zeilen-tspan bleibt (x, dy)', sZ.indexOf('<tspan x="5" dy="0"><tspan style="font-weight:bold">Zeile</tspan> A</tspan>') > 0);
var sQ = R.formatiere(a, S(q2, 0, 0, 1, 7), 'fett');   // «Zeile A» und «Zeile B» (zwei tspan)
diff('B5 über zwei Zeilen', H, sQ);
pruefe('B5 zwei Hüllen, Zeilen-tspan bleiben', (sQ.match(/<tspan style="font-weight:bold">/g) || []).length === 2 && sQ.indexOf('<tspan x="5" dy="5">') > 0);
var a5 = Q.analysiere(sQ); pruefe('B5 hat fett über beide', R.hat(a5, m(a5, q2, 0, 0, 1, 7), 'fett') === true);
pruefe('B5 nochmals = Datei wie vorher', R.formatiere(a5, m(a5, q2, 0, 0, 1, 7), 'fett') === H);
/* C Kursiv, Unterstrichen, Durchgestrichen, Tief/Hoch */
diff('C1 kursiv', H, R.formatiere(a, S(q1, 0, 0, 0, 4), 'kursiv'), { alt: 'Eins', neu: '<tspan style="font-style:italic">Eins</tspan>' });
diff('C2 unterstrichen', H, R.formatiere(a, S(q1, 0, 0, 0, 4), 'unterstrichen'), { alt: 'Eins', neu: '<tspan style="text-decoration:underline">Eins</tspan>' });
diff('C3 durchgestrichen', H, R.formatiere(a, S(q1, 0, 0, 0, 4), 'durchgestrichen'), { alt: 'Eins', neu: '<tspan style="text-decoration:line-through">Eins</tspan>' });
diff('C4 tief', H, R.formatiere(a, S(q1, 0, 0, 0, 4), 'tief'), { alt: 'Eins', neu: '<tspan style="baseline-shift:sub;font-size:75%">Eins</tspan>' });
var sh = R.formatiere(a, S(q1, 0, 0, 0, 4), 'hoch'), ah = Q.analysiere(sh), st = R.formatiere(ah, m(ah, q1, 0, 0, 0, 4), 'tief');
pruefe('C5 tief ersetzt hoch', st.indexOf('baseline-shift:sub') > 0 && st.indexOf('baseline-shift:super') < 0 && st.indexOf('<tspan style="baseline-shift:sub;font-size:75%">Eins</tspan>') > 0);
var su = R.formatiere(a, S(q1, 0, 0, 0, 4), 'unterstrichen'), au = Q.analysiere(su);
pruefe('C6 Unterstrichen zurück = Datei wie vorher', R.formatiere(au, m(au, q1, 0, 0, 0, 4), 'unterstrichen') === H);
var sk = R.formatiere(au, m(au, q1, 0, 0, 0, 4), 'kursiv'), ak = Q.analysiere(sk);   // zweites Format auf dasselbe Wort
pruefe('C7 unterstrichen und kursiv nebeneinander', sk.indexOf('font-style:italic') > 0 && sk.indexOf('text-decoration:underline') > 0 && R.hat(ak, m(ak, q1, 0, 0, 0, 4), 'unterstrichen') === true && R.hat(ak, m(ak, q1, 0, 0, 0, 4), 'kursiv') === true);
var sk2 = R.formatiere(ak, m(ak, q1, 0, 0, 0, 4), 'unterstrichen');
pruefe('C7 Unterstrichen davon wieder weg, Kursiv bleibt', sk2 && !sk2.fehler && sk2.indexOf('text-decoration') < 0 && sk2.indexOf('font-style:italic') > 0);
/* D Farbe, Grösse, Schrift */
s = R.stilText(a, S(q1, 0, 5, 0, 9), 'color', '#c00000'); diff('D1 Farbe (fill)', H, s, { alt: 'zwei', neu: '<tspan style="fill:#c00000">zwei</tspan>' });
var ad = Q.analysiere(s); s2 = R.stilText(ad, m(ad, q1, 1, 0, 1, 4), 'color', '#0000ff');
pruefe('D2 Farbe ändern (ganze Hülle): nur der Wert', s2.indexOf('<tspan style="fill:#0000ff">zwei</tspan>') > 0 && (s2.match(/<tspan/g) || []).length === 3);
s2 = R.stilText(ad, m(ad, q1, 1, 0, 1, 4), 'color', null);
pruefe('D3 Farbe zurücksetzen: Stil weg', s2.indexOf('<tspan>zwei</tspan>') > 0 && s2.indexOf('fill:') < 0);
s = R.stilText(a, S(q1, 0, 5, 0, 9), 'font-size', '9pt'); diff('D4 Grösse 9 pt = 12 Einheiten', H, s, { alt: 'zwei', neu: '<tspan style="font-size:12px">zwei</tspan>' });
s = R.stilText(a, S(q1, 0, 5, 0, 9), 'font-family', "'Century Gothic'"); diff('D5 Schrift', H, s, { alt: 'zwei', neu: '<tspan style="font-family:\'Century Gothic\'">zwei</tspan>' });
var MK = 'stroke:#FFF59D;stroke-width:1em;stroke-linejoin:round;paint-order:stroke';
s = R.stilText(a, S(q1, 0, 5, 0, 9), 'background-color', '#FFF59D'); diff('D6 Textmarker im SVG = dicker Strich unter der Füllung', H, s, { alt: 'zwei', neu: '<tspan style="' + MK + '">zwei</tspan>' });
var am = Q.analysiere(s), s3 = R.stilText(am, m(am, q1, 1, 0, 1, 4), 'background-color', '#C8E6C9');
pruefe('D7 Textmarker anderer Farbe: nur der Wert', s3 && s3.indexOf('stroke:#C8E6C9') > 0 && s3.indexOf('#FFF59D') < 0 && (s3.match(/<tspan/g) || []).length === 3);
s3 = R.stilText(am, m(am, q1, 1, 0, 1, 4), 'background-color', null);
pruefe('D8 Textmarker weg: Datei wie vorher', s3.indexOf('<tspan>zwei</tspan>') > 0 && s3.indexOf('stroke') < 0);
gleich('D9 Textmarker über formatiere (Art ohne Format): Fehler', R.formatiere(a, S(q1, 0, 5, 0, 9), 'marker'), { fehler: 'art' });
/* E Format löschen */
var ae = Q.analysiere(sk);
s = R.formatWeg(ae, m(ae, q1, 0, 0, 1, 10));   // ganze Auswahl über die Hüllen
pruefe('E1 Format löschen: Hüllen weg, Datei wie vorher', s === H || (s && s.indexOf('<tspan style=') < 0));
/* F Gegenprobe und HTML ausserhalb */
var alt = '<!DOCTYPE html><html><body><svg><text id="x">Eins <b>zwei</b> drei</text></svg><p>Rest</p></body></html>', aa = Q.analysiere(alt);
var bEl = aa.el.filter(function (e) { return e.tagName === 'b'; })[0];
pruefe('F1 Gegenprobe: <b> im <svg> bricht aus (Elternelement ist nicht <text>)', !!bEl && bEl.parentNode.tagName !== 'text' && bEl.namespaceURI !== 'http://www.w3.org/2000/svg');
s = R.formatiere(a, S(qP, 0, 0, 0, 6), 'fett', 'mehrheit'); diff('F2 HTML-Text bleibt bei <b>', H, s, { alt: 'Aussen', neu: '<b>Aussen</b>' }, true);
s = R.stilText(a, S(qP, 0, 0, 0, 6), 'color', '#c00'); diff('F3 HTML-Farbe bleibt bei color', H, s, { alt: 'Aussen', neu: '<span style="color:#c00">Aussen</span>' }, true);
/* G Text ändern (ersetzeText): ein SVG-Wort, nur dieses Wort */
var g = Q.ersetzeText(a, q1, 0, 'Eins zwei drei', 'Eins ZQ drei');
diff('G1 Wort ändern', H, g, { alt: 'zwei', neu: 'ZQ' }, true);
g = Q.ersetzeText(a, q1, 0, 'Eins zwei drei', 'Eins & <zwei> drei');
pruefe('G2 Sonderzeichen im SVG-Text maskiert', g.indexOf('Eins &amp; &lt;zwei> drei') > 0 || g.indexOf('Eins &amp; &lt;zwei&gt; drei') > 0);
/* H Beschreibung der Grafik (aria-label am svg) */
pruefe('H1 svgQ vorhanden', typeof ctx.LW.hoBand.svgQ === 'function');
var qS = qVon(a, 'svg', 0), hb = R.attrs(a, [qS], 'aria-label', 'Kreislauf mit sechs Schritten');
diff('H2 Beschreibung setzen', H, hb, { alt: '', neu: ' aria-label="Kreislauf mit sechs Schritten"' }, true);
var ab = Q.analysiere(hb), hb2 = R.attrs(ab, [qVon(ab, 'svg', 0)], 'aria-label', null);
pruefe('H3 Beschreibung leeren = Datei wie vorher', hb2 === H);
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
