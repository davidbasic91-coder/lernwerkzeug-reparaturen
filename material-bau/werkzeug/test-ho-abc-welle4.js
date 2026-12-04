/* test-ho-abc-welle4.js: Reparaturen Welle 4 (Zweig pruef/gesamt), Modus «Original bearbeiten».
   F1 symbol.aendern wirkt nur auf Symbole; auf einer anderen SVG lehnt der Knopf mit wahrem Grund ab; wo er wirkt, entsteht wohlgeformtes Markup.
   F2 Formatvorlage (Klasse), die schon gilt: nichts ändern, «… gilt schon» melden (kein Umschalten).
   Reine Logik mit Attrappen (wie test-ho-abc-welle3.js). Aufruf: node material-bau/werkzeug/test-ho-abc-welle4.js (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lesen(f) { return fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'); }
/* Testdatei aus der Messung; fehlt sie, ein Auszug mit derselben Hintergrund-SVG */
var LZK = path.resolve(P, '..', 'testdateien', 'lzk216-lernende.html');
var WIRES = '<svg class="wires" viewBox="0 0 297 210" preserveAspectRatio="none">\n<defs>\n  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.2" markerHeight="4.2"\n          orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#1c1c1c"/></marker>\n</defs>\n<path d="M 47.4 46.5 L 52.6 46.5" fill="none" stroke="#1c1c1c" stroke-width="0.7" marker-end="url(#ah)"/></svg>';
var DATEI = fs.existsSync(LZK) ? fs.readFileSync(LZK, 'utf8')
  : '<!DOCTYPE html><html><head><title>t</title><style>.page { width:297mm }\n.el { padding:2mm }</style></head><body>\n<div class="page" style="--ln:#767676;">\n' + WIRES + '<div class="el hdr">Kopf</div></div>\n<div class="page"><p>Zwei</p></div></body></html>';

function umgebung() {
  var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet, Promise: Promise, setTimeout: function () { return 0; }, clearTimeout: function () {}, document: {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
  var S = { toasts: [], menus: [], dialoge: [], src: '', a: null, wq: 0, auswahl: null, verlauf: [] };
  function el(t, a, k) { var o = { t: t, a: a, k: k, kinder: [], appendChild: function (c) { o.kinder.push(c); return c; }, addEventListener: function () {} }; return o; }
  ctx.LW = {
    ui: { el: el, knopf: function (t) { return { knopf: t }; }, toast: function (t) { S.toasts.push(t); }, menu: function (x, y, e, o) { S.menus.push({ eintraege: e, titel: o && o.titel }); },
      dialog: function (o) { S.dialoge.push(o); return o; }, eingabe: function () { return Promise.resolve(null); } },
    an: function () {}
  };
  ['58-vorrat', '35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35k-ho-einfuegen', '35j-ho-css', '35o-ho-band', '35p-e-felder-lp', '35p-h-rest'].forEach(function (f) { vm.runInContext(lesen(f), ctx, { filename: f }); });
  var LW = ctx.LW;
  LW.hoOriginal = {
    offen: function () { return { titel: 'T' }; }, analyse: function () { return S.a; }, quelle: function () { return S.src; }, fehlerText: function () { return 'Fehler'; },
    wahl: function () { return S.wq ? { q: S.wq } : null; }, holeAuswahl: function () { return Promise.resolve(S.auswahl ? JSON.parse(JSON.stringify(S.auswahl)) : null); },
    aendere: function (t, neu) { S.verlauf.push(S.src); S.src = neu; S.a = LW.hoQuelle.analysiere(neu); return true; }, sende: function () {}, waehle: function (q) { S.wq = q; },
    verlaufListe: function () { return { rueck: ['Schritt A'], vor: [] }; }, springe: function () { return Promise.resolve(); }
  };
  S.laden = function (html) { S.src = html; S.a = LW.hoQuelle.analysiere(html); S.verlauf = []; S.wq = 0; S.auswahl = null; S.toasts.length = 0; S.menus.length = 0; S.dialoge.length = 0; LW.hoBand.sel = null; LW.hoBand.mehr.length = 0; };
  S.rueck = function () { if (S.verlauf.length) { S.src = S.verlauf.pop(); S.a = LW.hoQuelle.analysiere(S.src); } };
  S.LW = LW;
  return S;
}
function warte(ms) { return new Promise(function (f) { setTimeout(f, ms); }); }
function tu(S, id, arg) {
  var r; try { r = S.LW.hoBand.fuehre(id, arg); } catch (e) { return Promise.resolve('AUSNAHME ' + e); }
  return Promise.race([Promise.resolve(r).then(function (x) { return x; }, function (e) { return 'AUSNAHME ' + e; }), warte(40).then(function () { return 'HAENGT'; })]);
}

var S = umgebung(), B = S.LW.hoBand, R = B.rein, Q = S.LW.hoQuelle, E = R.pe;
function qVon(a, fn) { for (var i = 0; i < a.el.length; i++) if (fn(a.el[i], i + 1)) return i + 1; return 0; }
function hatKl(a, q, k) { return (' ' + String(R.attr(a, q, 'class') || '').replace(/[\t\n\f\r]/g, ' ') + ' ').indexOf(' ' + k + ' ') >= 0; }
/* wohlgeformt: das Ergebnis neu gelesen hat am Symbol nur echte Attribute (keine Namen wie «path» oder leere), das Symbol enthält genau den Vorrat */
function svgWohlgeformt(src, q) {
  var a = Q.analysiere(src), n = a.el[q - 1];
  if (!n || n.tagName !== 'svg') return 'kein svg an q';
  var namen = (n.attrs || []).map(function (x) { return x.name; });
  if (namen.some(function (x) { return !/^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/.test(x) || /^(path|circle|svg)$/.test(x); })) return 'Attributnamen: ' + namen.join(',');
  var L = n.sourceCodeLocation, start = src.slice(L.startTag.startOffset, L.startTag.endOffset);
  if (!/^<svg\s[^<]*>$/.test(start)) return 'Start-Tag kaputt: ' + start;
  var kinder = (n.childNodes || []).filter(function (k) { return k.tagName; }).map(function (k) { return k.tagName; });
  if (kinder.join() !== 'path,circle') return 'Kinder: ' + kinder.join();
  return '';
}

(async function () {
  /* ===== F1 symbol.aendern auf der Hintergrund-SVG (kein Symbol) ===== */
  S.laden(DATEI); var alt = S.src;
  var qW = qVon(S.a, function (n) { return n.tagName === 'svg' && hatKl(S.a, qVon(S.a, function (m) { return m === n; }), 'wires'); });
  pruefe('F1 Testdatei hat die Hintergrund-SVG <svg class="wires" viewBox="0 0 297 210">', qW > 0 && R.attr(S.a, qW, 'viewBox') === '0 0 297 210');
  var svgP = S.LW.vorrat.symbolSvg('person', '#000000', 2);
  pruefe('F1 Vorrat hat das Symbol «person»', /^<svg\b/.test(svgP || ''));
  var r1 = E.symbolSetzen(S.a, qW, 'person', svgP);
  pruefe('F1 symbolSetzen auf der Hintergrund-SVG: abgelehnt statt Quelle (ist: ' + (typeof r1 === 'string' ? 'Quelle, Diff ab ' + (function () { var i = 0; while (i < alt.length && alt[i] === r1[i]) i++; return i + ': ' + JSON.stringify(r1.slice(i, i + 120)); })() : JSON.stringify(r1)) + ')', typeof r1 !== 'string' && r1 && r1.fehler);
  S.wq = qW;
  var g1 = B.aktiv('symbol.aendern');
  pruefe('F1 Knopf gesperrt mit konkretem Grund «kein Symbol» (ist: ' + JSON.stringify(g1) + ')', typeof g1 === 'string' && /kein Symbol/.test(g1) && /Einfügen › Symbol/.test(g1));
  var t1 = await tu(S, 'symbol.aendern', 'person');
  pruefe('F1 Befehl lehnt ab, Quelle byte-gleich, kein Schritt (Antwort ' + JSON.stringify(t1) + ', Toasts ' + JSON.stringify(S.toasts) + ')', t1 === false && sha(S.src) === sha(alt) && S.verlauf.length === 0);
  /* ein Kind der Hintergrund-SVG gewählt (Pfeil): auch abgelehnt */
  var qPf = qVon(S.a, function (n, q) { return n.tagName === 'path' && q > qW && n.parentNode && n.parentNode.tagName === 'svg'; });
  S.wq = qPf; var g1b = B.aktiv('symbol.aendern');
  pruefe('F1 Pfeil in der Hintergrund-SVG gewählt: ebenfalls gesperrt (ist: ' + JSON.stringify(g1b) + ')', typeof g1b === 'string' && /kein Symbol/.test(g1b));

  /* ===== F1 positiv: echtes Symbol (data-lw-symbol) mit anderer viewBox, Klasse «ic» ===== */
  var HS = '<!DOCTYPE html><html><head><title>t</title></head><body><p>Vor <svg data-lw-symbol="haus" viewBox="0 0 100 100" class="x"><path d="M1 1h4"/></svg> nach</p><p><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 2"/></svg></p></body></html>';
  S.laden(HS); var altS = S.src, qS = qVon(S.a, function (n) { return n.tagName === 'svg'; });
  S.wq = qS;
  pruefe('F1+ Symbol mit data-lw-symbol: Knopf aktiv (ist: ' + JSON.stringify(B.aktiv('symbol.aendern')) + ')', B.aktiv('symbol.aendern') === true);
  var t2 = await tu(S, 'symbol.aendern', 'person');
  var wf = t2 === true ? svgWohlgeformt(S.src, qS) : 'nicht ausgeführt (' + JSON.stringify(t2) + ', ' + JSON.stringify(S.toasts) + ')';
  pruefe('F1+ Ergebnis wohlgeformt (' + wf + '; Quelle: ' + S.src.slice(S.src.indexOf('<body>'), S.src.indexOf('<body>') + 400) + ')', wf === '');
  pruefe('F1+ Start-Tag: viewBox 0 0 24 24, data-lw-symbol="person", Klasse bleibt', /<svg data-lw-symbol="person" viewBox="0 0 24 24" class="x"[^<>]*>/.test(S.src));
  pruefe('F1+ ein Schritt; Rückgängig = Original-Bytes', S.verlauf.length === 1 && (S.rueck(), sha(S.src) === sha(altS)));
  var qIc = qVon(S.a, function (n, q) { return n.tagName === 'svg' && q > qS + 1; });
  S.wq = qIc; var t3 = await tu(S, 'symbol.aendern', 'person');
  pruefe('F1+ Symbol mit Klasse «ic»: wirkt, wohlgeformt (' + (t3 === true ? svgWohlgeformt(S.src, qIc) : JSON.stringify(t3)) + ')', t3 === true && svgWohlgeformt(S.src, qIc) === '');
  S.rueck(); pruefe('F1+ «ic»: Rückgängig = Original-Bytes', sha(S.src) === sha(altS));
  /* reine Logik: mehrere Attribute am selben Element, eines ersetzt (kürzer), andere neu: kein Versatz */
  var aa = Q.analysiere('<div><svg viewBox="0 0 297 210" preserveAspectRatio="none"><g></g></svg></div>'), qa = qVon(aa, function (n) { return n.tagName === 'svg'; });
  var ra = E.attrsSetzen(aa, [[qa, 'viewBox', '0 0 24 24'], [qa, 'fill', 'none'], [qa, 'data-x', '1']]);
  pruefe('F1 attrsSetzen: ersetzen + neu am selben Element ohne Versatz (ist: ' + ra + ')', ra === '<div><svg viewBox="0 0 24 24" preserveAspectRatio="none" data-x="1" fill="none"><g></g></svg></div>');

  /* ===== F2 Formatvorlage «.page» bei gewählter Seite ===== */
  S.laden(DATEI); alt = S.src;
  var qP = qVon(S.a, function (n, q) { return n.tagName === 'div' && hatKl(S.a, q, 'page'); });
  S.wq = qP;
  var kach = B.vorlagen().filter(function (v) { return v.id === 'klasse:page'; })[0];
  pruefe('F2 Kachel «.page» in «Alle Formatvorlagen»', !!kach);
  var t4 = await tu(S, 'vorlage.setzen', 'klasse:page');
  pruefe('F2 .page auf .page: Quelle byte-gleich, kein Schritt (Antwort ' + JSON.stringify(t4) + ', class jetzt ' + JSON.stringify(R.attr(S.a, qP, 'class')) + ')', sha(S.src) === sha(alt) && S.verlauf.length === 0);
  pruefe('F2 Meldung «… gilt schon» (Toasts: ' + JSON.stringify(S.toasts) + ')', S.toasts.some(function (t) { return /\.page/.test(t) && /gilt (hier )?schon/.test(t); }));
  /* alle anderen Klassen-Kacheln: an einem Element, das die Klasse schon hat, ändert keine etwas */
  var umsch = [];
  B.vorlagen().filter(function (v) { return /^klasse:/.test(v.id); }).forEach(function (v) {
    var kl = v.id.slice(7), q = qVon(S.a, function (n, qq) { return hatKl(S.a, qq, kl); }); if (!q) return;
    umsch.push({ kl: kl, q: q });
  });
  var kaputt = [];
  for (var i = 0; i < umsch.length; i++) {
    S.laden(DATEI); S.wq = umsch[i].q; await tu(S, 'vorlage.setzen', 'klasse:' + umsch[i].kl);
    if (sha(S.src) !== sha(DATEI) || S.verlauf.length) kaputt.push(umsch[i].kl);
  }
  pruefe('F2 alle Klassen-Kacheln (' + umsch.length + ' mit Element in der Datei) schalten nicht um (umgeschaltet: ' + kaputt.join(', ') + ')', umsch.length > 1 && kaputt.length === 0);
  /* positiv: Klasse an Element ohne sie wird gesetzt; Rückgängig = Original-Bytes */
  S.laden(DATEI);
  var qO = qVon(S.a, function (n, q) { return n.tagName === 'div' && !hatKl(S.a, q, 'page') && q > qP; });
  S.wq = qO; var t5 = await tu(S, 'vorlage.setzen', 'klasse:page');
  pruefe('F2+ .page an Element ohne die Klasse: gesetzt (Antwort ' + JSON.stringify(t5) + ')', t5 === true && hatKl(S.a, qO, 'page') && S.verlauf.length === 1);
  S.rueck(); pruefe('F2+ Rückgängig = Original-Bytes', sha(S.src) === sha(DATEI));

  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('AUSNAHME im Test: ' + (e && e.stack || e)); process.exit(1); });
