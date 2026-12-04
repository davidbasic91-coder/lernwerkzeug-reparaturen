/* test-ho-p-a.js: Master/Muster, Design, Blatt-Design, Vorlagenpaket, Seitenvorlage im Original-Modus (35p-a-master.js, nacht-par-a).
   Reine Logik (LW.hoBand.master.rein) mit parse5, 35b, 35j, 35o; dazu die Befehle über B.fuehre mit einer Attrappe von LW.hoOriginal.
   Je Schritt: Ergebnis lesbar, Rückgängig (Patch wie 35d) = Original (sha256); Entfernen = Original Byte für Byte.
   Echte Dateien: Kopien in scratchpad/nacht/m1b/dateien (nur gelesen), falls vorhanden.
   Aufruf: node material-bau/werkzeug/test-ho-p-a.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function js(n) { return fs.readFileSync(path.join(P, 'src', 'js', n), 'utf8'); }

var speicher = {}, toasts = [];
function sofort(v) { return { then: function (f) { return sofort(f ? f(v) : v); }, catch: function () { return this; } }; }
function kontext() {
  var c = { console: console, TextEncoder: TextEncoder, document: {}, setTimeout: setTimeout }; c.window = c; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), c);
  c.LW = { ui: { toast: function (t) { toasts.push(t); } }, an: function () {}, ablage: { wert: function (k) { return sofort(speicher[k] === undefined ? null : JSON.parse(speicher[k])); }, wertSetzen: function (k, v) { speicher[k] = JSON.stringify(v); return sofort(); } } };
  ['35b-ho-quelle.js', '35j-ho-css.js', '35o-ho-band.js', '35p-a-master.js'].forEach(function (f) { vm.runInContext(js(f), c, { filename: f }); });
  return c;
}
var c = kontext(), LW = c.LW, Q = LW.hoQuelle, B = LW.hoBand, M = B.master, MR = M.rein, R = B.rein;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function schritt(n, alt, neu) {
  if (!neu || typeof neu !== 'string') { pruefe(n + ': Ergebnis (' + JSON.stringify(neu) + ')', false); return null; }
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
  try { return Q.analysiere(neu); } catch (e) { pruefe(n + ': lesbar', false); return null; }
}
function enthaelt(n, s, t) { pruefe(n + (String(s).indexOf(t) >= 0 ? '' : '\n fehlt: ' + t + '\n in: ' + String(s).slice(0, 600)), typeof s === 'string' && s.indexOf(t) >= 0); }
function qSeite(a, nr) { return R.seiten(a)[nr]; }
function attr(a, q, n) { return R.attr(a, q, n); }

/* ========== 1 Block, Abschnitte, Muster «stilregel» ========== */
var H = '<!DOCTYPE html>\n<html>\n  <head>\n    <title>t</title>\n    <style>.page{background:#fff}</style>\n  </head>\n  <body>\n<section class="page cover" id="c"><h1>T</h1></section>\n<section class="page" id="p1"><p>a</p></section>\n<section class="page" id="p2" style="color:red"><p>b</p></section>\n  </body>\n</html>\n';
var a = Q.analysiere(H);
gleich('1 Arten', MR.arten(a).map(function (x) { return [x.name, x.seiten.length]; }), [['cover', 1], ['seite', 2]]);
var s1 = MR.musterSetzen(a, 'seite', { 'background-color': '#F0E9DF', padding: '15mm' }, 'Seite folgt dem Muster', 'stilregel');
var a1 = schritt('1 Muster seite', H, s1);
enthaelt('1 Block vor </head> mit Einzug', s1, '    <style data-lw-master>\n/* lw-muster: seite */\nhtml:not(#lw-muster) .page:not(.cover):not([data-lw-muster]), html:not(#lw-muster) [data-lw-muster="seite"] { background-color: #F0E9DF; padding: 15mm; }\n');
enthaelt('1 Platzhalter ::after', s1, 'html:not(#lw-muster) .page:not(.cover):not([data-lw-muster])::after, html:not(#lw-muster) [data-lw-muster="seite"]::after { content: "Seite folgt dem Muster";');
pruefe('1 nur der Block kam dazu', Q.patch(H, s1).alt === '');
var m = MR.muster(a1, 'seite');
gleich('1 Muster gelesen', [m.weg, m.werte, m.fuss], ['stilregel', { 'background-color': '#F0E9DF', padding: '15mm' }, 'Seite folgt dem Muster']);
gleich('1 Seite p1 folgt', MR.musterVon(a1, qSeite(a1, 1)).wie, 'art');
gleich('1 Seite cover ohne', MR.musterVon(a1, qSeite(a1, 0)).wie, 'keins');
var s1b = MR.musterSetzen(a1, 'seite', { padding: null }, undefined);
var a1b = schritt('1 Wert weg', s1, s1b); gleich('1 Wert weg gelesen', MR.muster(a1b, 'seite').werte, { 'background-color': '#F0E9DF' });
var s1c = MR.musterEntfernen(a1, 'seite');
gleich('1 Muster entfernen = Original Byte für Byte', sha(s1c), sha(H));
gleich('1 musterSetzen ohne Werte und Text = Entfernen', sha(MR.musterSetzen(a1, 'seite', { 'background-color': null, padding: null }, '')), sha(H));
gleich('1 Wert mit ; abgelehnt', MR.musterSetzen(a, 'seite', { color: 'red; x:y' }).fehler, 'wert');
gleich('1 Wert mit </style> abgelehnt', MR.musterSetzen(a, 'seite', { color: '</style>' }).fehler, 'wert');
var s1d = MR.musterSetzen(a, 'seite', {}, 'a"b</style>\\c');
enthaelt('1 Platzhaltertext maskiert', s1d, 'content: "a\\"b\\3C /style>\\\\c"');
gleich('1 Platzhaltertext zurückgelesen', MR.muster(Q.analysiere(s1d), 'seite').fuss, 'a"b</style>\\c');

/* Überschreiben, Lösen, Zurücksetzen, Anwenden (stilregel) */
var q1 = qSeite(a1, 1), q2 = qSeite(a1, 2), qc = qSeite(a1, 0);
var s2 = MR.ueberschreiben(a1, q1, { 'background-color': '#FFFFFF' }), a2 = schritt('2 überschreiben', s1, s2);
enthaelt('2 style der Seite', s2, '<section class="page" id="p1" style="background-color:#FFFFFF">');
gleich('2 überschrieben erkannt', MR.musterVon(a2, q1).ueber, ['background-color']);
var s3 = MR.zuruecksetzen(a2, [q1]); gleich('2 zurücksetzen nach überschreiben = vorher (Byte)', sha(s3), sha(s1));
var s4 = MR.loesen(a1, [q1]), a4 = schritt('3 lösen', s1, s4);
enthaelt('3 lösen setzt data-lw-muster=""', s4, '<section class="page" id="p1" data-lw-muster="">');
gleich('3 gelöst erkannt', MR.musterVon(a4, q1).wie, 'geloest');
gleich('3 nochmals lösen', MR.loesen(a4, [q1]).fehler, 'schon-geloest');
gleich('3 zurücksetzen nach lösen = vorher (Byte)', sha(MR.zuruecksetzen(a4, [q1])), sha(s1));
gleich('3 zurücksetzen ohne Abweichung', MR.zuruecksetzen(a1, [q1]).fehler, 'nichts');
gleich('3 lösen ohne Muster', MR.loesen(a1, [qc]).fehler, 'kein-muster');
var s5 = MR.anwenden(a1, [qc], 'seite'), a5 = schritt('4 anwenden auf cover', s1, s5);
enthaelt('4 Zuordnung', s5, '<section class="page cover" id="c" data-lw-muster="seite">');
gleich('4 cover hat jetzt Muster seite', [MR.musterVon(a5, qc).wie, MR.musterVon(a5, qc).name], ['zugeordnet', 'seite']);
gleich('4 anwenden auf eigene Art = nichts', MR.anwenden(a1, [q1], 'seite').fehler, 'nichts');
var s5b = MR.musterEntfernen(a5, 'seite'); gleich('4 Muster entfernen nimmt Zuordnungen mit = Original', sha(s5b), sha(H));
var s5c = MR.musterEntfernen(a4, 'seite'); gleich('4 Muster entfernen nimmt Lösungen der Art mit = Original', sha(s5c), sha(H));
/* zwei Muster in einem Block */
var s6 = MR.musterSetzen(a1, 'cover', { 'background-color': '#38291C', color: '#F2EBE2' }), a6 = schritt('5 zweites Muster', s1, s6);
gleich('5 zwei Abschnitte', MR.abschnitte(a6).map(function (x) { return x.name; }), ['seite', 'cover']);
enthaelt('5 Selektor cover', s6, 'html:not(#lw-muster) .page.cover:not([data-lw-muster]), html:not(#lw-muster) [data-lw-muster="cover"] {');
gleich('5 beide weg = Original', sha(MR.musterEntfernen(Q.analysiere(MR.musterEntfernen(a6, 'seite')), 'cover')), sha(H));

/* ========== 6 Zweiter Weg: master = 'attribut' ========== */
var t1 = MR.musterSetzen(a, 'seite', { 'background-color': '#EEE6DB' }, null, 'attribut'), b1 = schritt('6 Muster als Attribut', H, t1);
enthaelt('6 Regel nur über das Attribut', t1, '\nhtml:not(#lw-muster) [data-lw-muster="seite"] { background-color: #EEE6DB; }\n');
enthaelt('6 Seite p1 zugeordnet', t1, '<section class="page" id="p1" data-lw-muster="seite">');
enthaelt('6 Seite p2 zugeordnet', t1, '<section class="page" id="p2" style="color:red" data-lw-muster="seite">');
pruefe('6 cover nicht zugeordnet', t1.indexOf('id="c" data-lw-muster') < 0);
gleich('6 Weg gelesen', MR.muster(b1, 'seite').weg, 'attribut');
gleich('6 p1 zugeordnet', MR.musterVon(b1, qSeite(b1, 1)).wie, 'zugeordnet');
var t2 = MR.loesen(b1, [qSeite(b1, 1)]), b2 = schritt('6 lösen (Attribut weg)', t1, t2);
pruefe('6 lösen nimmt das Attribut weg', t2.indexOf('id="p1" data-lw-muster') < 0);
gleich('6 danach ohne Muster', MR.musterVon(b2, qSeite(b2, 1)).wie, 'keins');
gleich('6 zurücksetzen ordnet wieder zu (Byte)', sha(MR.zuruecksetzen(b2, [qSeite(b2, 1)])), sha(t1));
gleich('6 Muster entfernen = Original', sha(MR.musterEntfernen(b1, 'seite')), sha(H));
var t3 = MR.musterSetzen(b1, 'seite', { color: '#2C100E' }, undefined, 'stilregel');
enthaelt('6 bestehendes Muster behält seinen Weg', t3, '\nhtml:not(#lw-muster) [data-lw-muster="seite"] { background-color: #EEE6DB; color: #2C100E; }\n');

/* ========== 7 Design, Paket, Blatt in denselben Block; Entfernen = Original ========== */
var D = { name: 'Sand', farben: { hintergrund: '#F0E9DF', text: '#2C100E', ueberschrift: '#38291C', akzent: '#8F3E2E', flaeche: '#E1D2BE', linie: '#8C6542' } };
var d1 = MR.setzeAbschnitt(a, 'design', D.name, MR.designText(a, D)), e1 = schritt('7 Design', H, d1);
enthaelt('7 Design: Seiten', d1, 'html:not(#lw-design) .page { background-color: #F0E9DF; color: #2C100E; }');
enthaelt('7 Design: Überschriften', d1, 'html:not(#lw-design) h1, html:not(#lw-design) h2');
gleich('7 Design entfernen = Original', sha(MR.setzeAbschnitt(e1, 'design', null, null)), sha(H));
var PK = { id: 'probe', name: 'Probe', farben: D.farben, raender: { o: 15, r: 16, u: 16, l: 16 }, vorlagen: { standard: { schrift: 'Century Gothic', groesse: 10, fett: false, kursiv: false, farbe: '#1B232B', zeilenhoehe: 1.5, davor: 0, danach: 6, ausrichtung: 'block' }, u1: { schrift: 'Century Gothic', groesse: 12, fett: true, farbe: '#0F3D5E' }, hinweis: { groesse: 8 }, zz: { art: 'zeichen' } } };
var pt = MR.paketText(e1, PK, 'paket', { raender: true });
gleich('7 Paket: übernommen/ohne', [pt.uebernommen, pt.ohne], [['standard', 'u1'], ['hinweis', 'zz']]);
var d2 = MR.setzeAbschnitt(e1, 'paket', PK.id, pt.text), e2 = schritt('7 Paket dazu', d1, d2);
gleich('7 Reihenfolge paket vor design', MR.abschnitte(e2).map(function (x) { return x.art; }), ['paket', 'design']);
enthaelt('7 Paket: Standard', d2, 'html:not(#lw-paket) p, html:not(#lw-paket) li { font-family: "Century Gothic", "Century Gothic", sans-serif; font-size: 10pt; font-weight: 400; font-style: normal; color: #1B232B; line-height: 1.5; margin-top: 0pt; margin-bottom: 6pt; text-align: justify; }');
enthaelt('7 Paket: Ränder', d2, 'html:not(#lw-paket) .page { padding: 15mm 16mm 16mm 16mm; }');
var d3 = MR.setzeAbschnitt(e2, 'blatt', 'blatt-x', MR.paketText(e2, PK, 'blatt', {}).text), e3 = schritt('7 Blatt dazu', d2, d3);
var d4 = MR.musterSetzen(e3, 'seite', { padding: '10mm' }), e4 = schritt('7 Muster dazu', d3, d4);
gleich('7 Reihenfolge paket, blatt, design, muster', MR.abschnitte(e4).map(function (x) { return x.art; }), ['paket', 'blatt', 'design', 'muster']);
var w = e4; ['design', 'paket', 'blatt'].forEach(function (art) { w = Q.analysiere(MR.setzeAbschnitt(w, art, null, null)); });
w = Q.analysiere(MR.musterEntfernen(w, 'seite'));
gleich('7 alles einzeln entfernt = Original Byte für Byte', sha(w.src), sha(H));
gleich('7 Design ersetzen (zweites Design) statt doppelt', MR.abschnitte(Q.analysiere(MR.setzeAbschnitt(e1, 'design', 'Nacht', MR.designText(e1, { farben: { text: '#FFFFFF' } })))).length, 1);
/* :root-Variablen der Datei */
var HV = H.replace('<style>.page{background:#fff}</style>', '<style>:root{ --t:#111; --d:#222; --x:#333 }</style>'), av = Q.analysiere(HV);
enthaelt('7 :root-Variablen mit bekannter Rolle', MR.designText(av, D), 'html:not(#lw-design) { --t: #2C100E; --d: #38291C; }');
/* </head> nicht allein in der Zeile, CRLF */
var HI = '<html><head><title>t</title></head><body><div class="page">x</div></body></html>', ai = Q.analysiere(HI);
var i1 = MR.setzeAbschnitt(ai, 'design', 'Sand', MR.designText(ai, D));
enthaelt('8 inline vor </head>', i1, '</title><style data-lw-master>\n/* lw-design: Sand */');
gleich('8 inline entfernen = Original', sha(MR.setzeAbschnitt(Q.analysiere(i1), 'design', null, null)), sha(HI));
var HC = H.replace(/\n/g, '\r\n'), ac = Q.analysiere(HC), cc = MR.musterSetzen(ac, 'seite', { color: '#000' });
pruefe('8 CRLF: kein nacktes \\n', !/[^\r]\n/.test(cc));
gleich('8 CRLF entfernen = Original', sha(MR.musterEntfernen(Q.analysiere(cc), 'seite')), sha(HC));
gleich('8 ohne <head>-End-Tag', MR.setzeAbschnitt(Q.analysiere('<p>x'), 'design', 'S', 'a{}\n').fehler, 'ort');

/* ========== 9 Datei ohne Seiten: body ist die Seite ========== */
var HB = '<!DOCTYPE html>\n<html><head>\n<style>body{margin:0}</style>\n</head>\n<body class="x">\n<h1>T</h1><p>a</p>\n</body></html>\n', ab = Q.analysiere(HB);
gleich('9 Art dokument', MR.arten(ab).map(function (x) { return [x.name, !!x.body]; }), [['dokument', true]]);
var bb = MR.musterSetzen(ab, 'dokument', { 'background-color': '#FBF5E9' }), abb = schritt('9 Muster body', HB, bb);
enthaelt('9 Selektor body', bb, 'html:not(#lw-muster) body:not([data-lw-muster]), html:not(#lw-muster) [data-lw-muster="dokument"] { background-color: #FBF5E9; }');
var bq = MR.seiteZu(abb, 0); gleich('9 body folgt', MR.musterVon(abb, bq).wie, 'art');
gleich('9 lösen/zurücksetzen body = vorher', sha(MR.zuruecksetzen(Q.analysiere(MR.loesen(abb, [bq])), [bq])), sha(bb));
gleich('9 Seitenvorlage ohne Seiten', MR.neueSeite(ab, 'dokument', 0).fehler, 'seite');

/* ========== 10 Seitenvorlage ========== */
var n1 = MR.neueSeite(a, 'cover', qSeite(a, 1)), na = schritt('10 neue Seite cover nach p1', H, n1);
enthaelt('10 leere Seite der Art, ohne id', n1, '<section class="page" id="p1"><p>a</p></section>\n<section class="page cover">\n</section>');
gleich('10 jetzt 4 Seiten, 2 cover', [R.seiten(na).length, MR.arten(na)[0].seiten.length], [4, 2]);
var n2 = MR.neueSeite(a, 'seite', 0); enthaelt('10 ohne Wahl: nach der letzten, style weg', n2, '<p>b</p></section>\n<section class="page">\n</section>');

/* ========== 11 Vorschlag master: Werte, Einstellung, Wirkung über den Befehl ========== */
gleich('11 Werte', B.VORSCHLAG_WERTE.master, ['stilregel', 'attribut']);
gleich('11 Vorgabe', B.vorschlag.master, 'stilregel');
B.setzeVorschlag('master', 'xyz'); gleich('11 falscher Wert abgelehnt', B.vorschlag.master, 'stilregel');
B.setzeVorschlag('master', 'attribut'); gleich('11 gesichert in ho-vorschlaege', JSON.parse(speicher['ho-vorschlaege']).master, 'attribut');
var c2 = kontext(), geladen = null; c2.LW.hoBand.vorschlaegeLaden().then(function (v) { geladen = v.master; }); gleich('11 nach Neuladen', geladen, 'attribut');
/* Attrappe von LW.hoOriginal: Befehle laufen wie im Band (B.fuehre) */
function original(ctx, src, wahlId) {   // Wahl über die id der Seite (wie 35d nach jeder Änderung neu abgleicht)
  var S = { src: src, a: ctx.LW.hoQuelle.analysiere(src), wahlId: wahlId, verlauf: [] };
  function wahl() { for (var i = 0; i < S.a.el.length; i++) if (S.wahlId && R.attr(S.a, i + 1, 'id') === S.wahlId) return { q: i + 1 }; return null; }
  ctx.LW.hoOriginal = { analyse: function () { return S.a; }, quelle: function () { return S.src; }, wahl: wahl, fehlerText: function () { return 'Fehler'; },
    aendere: function (t, neu) { S.verlauf.push([t, S.src]); S.src = neu; S.a = ctx.LW.hoQuelle.analysiere(neu); return true; } };
  return S;
}
var S = original(c2, H, 'p1'), B2 = c2.LW.hoBand;
B2.fuehre('master.dialog', { art: 'seite', werte: { 'background-color': '#EEE6DB' } });
enthaelt('11 Befehl mit Vorschlag attribut: Seiten tragen data-lw-muster', S.src, 'id="p1" data-lw-muster="seite"');
B2.setzeVorschlag('master', 'stilregel'); var S2 = original(c2, H, 'p1');
B2.fuehre('master.dialog', { art: 'seite', werte: { 'background-color': '#EEE6DB' } });
pruefe('11 Befehl mit Vorschlag stilregel: keine Attribute', S2.src.indexOf('data-lw-muster="seite"') > 0 && S2.src.indexOf('id="p1" data-lw-muster') < 0);
enthaelt('11 stilregel-Selektor', S2.src, ':not([data-lw-muster])');

/* ========== 12 Befehle über B.fuehre: aktiv, Wirkung, Rückgängig ========== */
c2.LW.vorrat = { designs: [D, { name: 'Nacht', farben: { hintergrund: '#2C100E', text: '#F8F5F1' } }] }; c2.LW.vorlagenpakete = { liste: function () { return [PK]; } }; c2.LW.blattDesign = { liste: function () { return [Object.assign({}, PK, { id: 'blatt-probe', name: 'Blatt' })]; } };
var IDS = ['master.dialog', 'master.zeigen', 'muster.ueberschreiben', 'muster.loesen', 'muster.zuruecksetzen', 'muster.anwenden', 'design.zeigen', 'design.anwenden', 'design.entfernen', 'vorlagenpaket.zeigen', 'vorlagenpaket.anwenden', 'blattdesign.zeigen', 'blattdesign.anwenden', 'blattdesign.entfernen', 'seitenvorlage.zeigen', 'band:katalog:designs'];
IDS.forEach(function (id) { gleich('12 gebaut ' + id, B2.status(id), 'aktiv'); });
var S3 = original(c2, H, 'p1');
gleich('12 design.entfernen ohne Design: Grund', B2.aktiv('design.entfernen'), 'Es ist kein Design gesetzt.');
gleich('12 muster.loesen ohne Muster: Grund', typeof B2.aktiv('muster.loesen'), 'string');
function lauf(id, arg, teil) { var vor = S3.src; B2.fuehre(id, arg); pruefe('12 ' + id + ' schreibt', S3.src !== vor); if (teil) enthaelt('12 ' + id + ' Wirkung', S3.src, teil); return vor; }
lauf('design.anwenden', 'Sand', '/* lw-design: Sand */');
lauf('band:katalog:designs', 'nacht', '/* lw-design: Nacht */');
lauf('vorlagenpaket.anwenden', 'probe', '/* lw-paket: probe */');
lauf('blattdesign.anwenden', 'blatt-probe', '/* lw-blatt: blatt-probe */');
lauf('master.dialog', { art: 'seite', werte: { color: '#123456' } }, '/* lw-muster: seite */');
gleich('12 jetzt aktiv: loesen, ueberschreiben, anwenden', [B2.aktiv('muster.loesen'), B2.aktiv('muster.ueberschreiben'), B2.aktiv('muster.anwenden')], [true, true, true]);
lauf('muster.ueberschreiben', { color: '#654321' }, 'style="color:#654321"');
lauf('muster.zuruecksetzen');
lauf('muster.loesen', undefined, 'data-lw-muster=""');
lauf('muster.zuruecksetzen');
S3.wahlId = 'c'; lauf('muster.anwenden', 'seite', 'class="page cover" id="c" data-lw-muster="seite"');
lauf('seitenvorlage.zeigen', 'seite', '<section class="page">\n</section>');
lauf('blattdesign.entfernen'); lauf('design.entfernen');
pruefe('12 nach Entfernen kein Design/Blatt', !/lw-design|lw-blatt/.test(S3.src));
var z = S3.src; while (S3.verlauf.length) z = S3.verlauf.pop()[1];
gleich('12 Rückgängig bis zum Anfang = Original', sha(z), sha(H));

/* ========== 13 Echte Dateien (Kopien, nur gelesen) ========== */
var DIR = path.resolve(P, '..', 'm1b', 'dateien');
if (fs.existsSync(DIR)) fs.readdirSync(DIR).filter(function (f) { return /\.html$/.test(f); }).forEach(function (f) {
  var src = fs.readFileSync(path.join(DIR, f), 'utf8'), ar = Q.analysiere(src), arten = MR.arten(ar).filter(function (x) { return x.gueltig; });
  if (!arten.length) { pruefe('13 ' + f + ': eine Seitenart', false); return; }
  var x = MR.setzeAbschnitt(ar, 'design', D.name, MR.designText(ar, D)); var ax = schritt('13 ' + f + ' Design', src, x); if (!ax) return;
  var y = MR.musterSetzen(ax, arten[0].name, { 'background-color': '#FBF5E9' }, 'Probe'), ay = schritt('13 ' + f + ' Muster', x, y); if (!ay) return;
  var s0 = MR.arten(ay).filter(function (x) { return x.name === arten[0].name; })[0].seiten[0], ly = MR.loesen(ay, [s0]), al = schritt('13 ' + f + ' lösen', y, ly);
  gleich('13 ' + f + ' zurücksetzen = vorher', al && sha(MR.zuruecksetzen(al, [s0])), sha(y));
  function txt(x) { return Q.alleTexte(x).map(function (t) { return t.wert; }).join('').replace(/\s+/g, ''); }
  gleich('13 ' + f + ' Text des Dokuments unverändert (ohne Leerraum)', sha(txt(ay)), sha(txt(ar)));
  var zr = Q.analysiere(MR.setzeAbschnitt(Q.analysiere(MR.musterEntfernen(ay, arten[0].name)), 'design', null, null));
  gleich('13 ' + f + ' alles entfernt = Original Byte für Byte', sha(zr.src), sha(src));
});

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
