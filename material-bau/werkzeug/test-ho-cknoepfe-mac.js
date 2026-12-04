/* test-ho-cknoepfe.js (mac-cknoepfe): Bandknöpfe, die in der Endmessung «C» waren. Reine Logik mit parse5, ohne Browser.
   A Formatierung löschen (R.formatWeg): ganz gewählte Hülle <b>/<i> … wird im umgebenden Element gerechnet (vorher «aufbau»); <span> ohne Attribut bleibt (keine Änderung statt Fehler «aufbau»); ist der <span style> das Ziel selbst,
     verliert er nur das style; ein <span style> in der Auswahl fällt weg wie bisher. Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original (sha256).
   B Fehlercode bleibt «aufbau» (test-ho-band C13); der head/body-Satz steht jetzt in TEXTE.kopf und wird nur gezeigt, wenn die Datei
     wirklich kein head/body hat (meldung/hatKopf in 35o), sonst die allgemeine Aufbau-Meldung.
   C Einpassen (R.einpassZoom): Seitenbreite in die Bühne, 30–200 %.
   D Brücke (35c): «bereit» trägt die Breite des Inhalts (nur ganze Zahl 1–100000).
   Aufruf: node material-bau/werkzeug/test-ho-cknoepfe.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {}; ['35b-ho-quelle.js', '35o-ho-band.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8'), ctx, { filename: f }); });
var Q = ctx.LW.hoQuelle, R = ctx.LW.hoBand.rein;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function ganz(a, q) { var tk = Q.textknoten(a, q); return { q: q, i0: 0, o0: 0, i1: tk.length - 1, o1: tk[tk.length - 1].wert.length, anzahl: tk.length, texte: tk.map(function (t) { return t.wert; }) }; }
function m(a, q, i0, o0, i1, o1) { var tk = Q.textknoten(a, q); return { q: q, i0: i0, o0: o0, i1: i1, o1: o1, anzahl: tk.length, texte: tk.slice(i0, i1 + 1).map(function (t) { return t.wert; }) }; }

/* A Formatierung löschen */
(function () {
  /* A1 wie modell.html Zeile 154 nach «Ausschneiden» von «David»: ganzes <span> ohne Attribut gewählt. Vorher: fehler «aufbau» (Ziel fiel weg). */
  var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<div class="cover-meta"><span> Basic</span><span>Stand: 01.12.2026</span></div>\n</body></html>';
  var a = Q.analysiere(H), q = qVon(a, 'span', 0);
  gleich('A1 span ohne Attribut, ganzes Element: keine Änderung (kein Fehler)', R.formatWeg(a, ganz(a, q)), H);
  gleich('A1b Teil eines span ohne Attribut: keine Änderung', R.formatWeg(a, m(a, q, 0, 1, 0, 4)), H);
  /* A2 Ziel ist selbst ein <span style>: style weg, Element bleibt */
  var H2 = '<!DOCTYPE html><html><head></head><body><p>Vor <span style="color:#c00;font-size:14pt">rot</span> nach</p></body></html>';
  var a2 = Q.analysiere(H2), qs = qVon(a2, 'span'), s = R.formatWeg(a2, ganz(a2, qs));
  pruefe('A2 kein Fehler', typeof s === 'string');
  pruefe('A2 nur das Format fällt weg (leeres span darf wegfallen, Cloud-Fassung)', ['<!DOCTYPE html><html><head></head><body><p>Vor <span>rot</span> nach</p></body></html>','<!DOCTYPE html><html><head></head><body><p>Vor rot nach</p></body></html>'].indexOf(s) >= 0);
  pruefe('A2 Rückgängig = Original (sha256)', sha(rueck(H2, s)) === sha(H2));
  /* A3 bisheriger Weg: <span style> ganz in der Auswahl des Absatzes fällt weg */
  var qp = qVon(a2, 'p'), s3 = R.formatWeg(a2, ganz(a2, qp));
  gleich('A3 span style in der Auswahl: Hülle weg', s3, '<!DOCTYPE html><html><head></head><body><p>Vor rot nach</p></body></html>');
  pruefe('A3 Rückgängig = Original (sha256)', sha(rueck(H2, s3)) === sha(H2));
  /* A4 Fett im Ziel-span mit style: b weg und style weg, Element bleibt */
  var H4 = '<!DOCTYPE html><html><head></head><body><p><span style="color:red"><b>ab</b>cd</span></p></body></html>';
  var a4 = Q.analysiere(H4), q4 = qVon(a4, 'span'), s4 = R.formatWeg(a4, ganz(a4, q4));
  pruefe('A4 b und style weg (leeres span darf wegfallen, Cloud-Fassung)', ['<!DOCTYPE html><html><head></head><body><p><span>abcd</span></p></body></html>','<!DOCTYPE html><html><head></head><body><p>abcd</p></body></html>'].indexOf(s4) >= 0);
  pruefe('A4 Rückgängig = Original (sha256)', sha(rueck(H4, s4)) === sha(H4));
  /* A5 normales Wort mit <b>: b fällt weg (unverändert gegen vorher) */
  var H5 = '<!DOCTYPE html><html><head></head><body><p>Ein <b>fettes</b> Wort</p></body></html>';
  var a5 = Q.analysiere(H5), s5 = R.formatWeg(a5, ganz(a5, qVon(a5, 'p')));
  gleich('A5 b weg', s5, '<!DOCTYPE html><html><head></head><body><p>Ein fettes Wort</p></body></html>');
  /* A6 ganz fettes Wort, gewählt ist das <b> selbst (wie ls105 «Abgrenzen»): vorher «aufbau», jetzt b weg */
  var qb5 = qVon(a5, 'b'), s6 = R.formatWeg(a5, ganz(a5, qb5));
  gleich('A6 gewähltes <b>: Hülle weg', s6, '<!DOCTYPE html><html><head></head><body><p>Ein fettes Wort</p></body></html>');
  pruefe('A6 Rückgängig = Original (sha256)', sha(rueck(H5, s6)) === sha(H5));
  /* A7 verschachtelt <i><b>…</b></i>, gewählt das <b> */
  var H7 = '<!DOCTYPE html><html><head></head><body><p>Ein <i><b>schräg</b></i> Wort</p></body></html>', a7 = Q.analysiere(H7), s7 = R.formatWeg(a7, ganz(a7, qVon(a7, 'b')));
  gleich('A7 <i><b> beide weg', s7, '<!DOCTYPE html><html><head></head><body><p>Ein schräg Wort</p></body></html>');
  /* A8 nur ein Teil des <b>: Rest bleibt fett */
  var s8 = R.formatWeg(a5, m(a5, qb5, 0, 0, 0, 3));
  pruefe('A8 Teil des <b>: kein Fehler, «tes» bleibt fett', typeof s8 === 'string' && s8.indexOf('<b>tes</b>') >= 0 && s8.indexOf('fet') >= 0);
})();

/* B kein head/body: Code bleibt «aufbau», Satz nur bei fehlendem head/body */
(function () {
  var a = Q.analysiere('<p>nur ein Absatz</p>');
  var hatHead = a.el.some(function (e) { return e.tagName === 'head' || e.tagName === 'body'; });
  if (!hatHead) gleich('B1 stilBlock ohne head/body: fehler aufbau (wie test-ho-band C13)', R.stilBlock(a, 'raender'), { fehler: 'aufbau' });
  else pruefe('B1 (Parser legt head/body als Quellelement an; Fall nicht prüfbar)', true);
  var src = fs.readFileSync(path.join(P, 'src', 'js', '35o-ho-band.js'), 'utf8');
  pruefe('B2 «aufbau» zeigt nicht mehr den head/body-Satz', !/TEXTE\.aufbau = 'Die Datei hat keinen head- und keinen body-Teil\.'/.test(src) && /TEXTE\.kopf = 'Die Datei hat keinen head- und keinen body-Teil\.'/.test(src) && /hatKopf\(\) \? O\(\)\.fehlerText\(f\) : TEXTE\.kopf/.test(src));
})();

/* C Einpassen */
gleich('C1 A4-Seite 794 px in Bühne 1000 px', R.einpassZoom(1000, 794), 1.23);
gleich('C2 schmale Bühne', R.einpassZoom(500, 794), 0.6);
gleich('C3 höchstens 200 %', R.einpassZoom(5000, 100), 2);
gleich('C4 mindestens 30 %', R.einpassZoom(100, 5000), 0.3);
gleich('C5 Breite unbekannt', R.einpassZoom(1000, 0), null);

/* D Brücke: bereit mit breite */
(function () {
  var c2 = { console: console, Date: { now: function () { return 1000; } }, Math: Math, JSON: JSON };
  c2.window = c2; c2.addEventListener = function () {}; c2.removeEventListener = function () {}; c2.LW = {};
  vm.createContext(c2);
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8'), c2, { filename: '35c-ho-bruecke.js' });
  var B = c2.LW.hoBruecke; function p(x) { var r = B.pruefe(x, 50); return r ? JSON.parse(JSON.stringify(r)) : r; }
  gleich('D1 bereit mit breite', p({ art: 'bereit', seiten: 3, hoehe: 3000, breite: 794 }), { art: 'bereit', seiten: 3, hoehe: 3000, breite: 794 });
  gleich('D2 bereit ohne breite wie bisher', p({ art: 'bereit', seiten: 3, hoehe: 3000 }), { art: 'bereit', seiten: 3, hoehe: 3000 });
  gleich('D3 breite unsinnig fällt weg', p({ art: 'bereit', seiten: 0, hoehe: 0, breite: 'x' }), { art: 'bereit', seiten: 0, hoehe: 0 });
  gleich('D4 breite zu gross fällt weg', p({ art: 'bereit', seiten: 0, hoehe: 0, breite: 1e9 }), { art: 'bereit', seiten: 0, hoehe: 0 });
})();

console.log('test-ho-cknoepfe: ' + ok + ' ok, ' + fehler + ' Fehler');
process.exit(fehler ? 1 : 0);
