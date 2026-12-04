/* test-ho-bruecke.js: LW.hoBruecke (src/js/35c-ho-bruecke.js), BAUPLAN Task 2.1, reine Logik mit Attrappen, ohne Browser.
   Geprüft: Einsetzen als erstes im <head> (auch ohne <head>, mit Kommentar, BOM, Doctype, Attribut mit «>»), das Skript ist gültig und ohne
   «</script», keine CSP-Meta (D11), Nonce geprüft, fremde Botschaft ohne Port verworfen, nur der erste Port zählt, Prüfung jeder Botschaft (K3:
   q ganzzahlig im Bereich, tag, Längen, höchstens 50/s), Unterschied je Textknoten (diff) bei Tippen, Löschen über Knotengrenzen, Einfügen an
   Grenzen. Das Verhalten im Rahmen selbst (Kompatibilitätsblock, Klicks, contenteditable) prüft der Browser.
   Aufruf: node material-bau/werkzeug/test-ho-bruecke.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }

var hoerer = [], jetzt = 1000;
var ctx = { console: console, Date: { now: function () { return jetzt; } }, Math: Math, JSON: JSON };
ctx.window = ctx;
ctx.addEventListener = function (t, f) { if (t === 'message') hoerer.push(f); };
ctx.removeEventListener = function (t, f) { hoerer = hoerer.filter(function (x) { return x !== f; }); };
ctx.LW = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8'), ctx, { filename: '35c-ho-bruecke.js' });
var B = ctx.LW.hoBruecke;
pruefe('Schnittstelle', !!(B && B.einsetzen && B.skript && B.verbinde && B.pruefe && B.diff && B.stelle));

/* ---------- A: Einsetzen ---------- */
var cfg = { nonce: 'n0nce123abc', praefix: 'ab12' };
function vorKopf(h) { var x = B.einsetzen(h, cfg); return x; }
var h1 = '<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><title>x</title></head><body><p>a</p></body></html>';
var e1 = vorKopf(h1);
var sAt = e1.indexOf('<script>');
gleich('A1 Skript steht direkt nach <head>', e1.slice(sAt - 6, sAt), '<head>');
pruefe('A1 sonst nichts verändert', e1.slice(0, sAt) + e1.slice(e1.indexOf('</script>') + 9) === h1);
pruefe('A1 keine CSP-Meta (D11)', !/Content-Security-Policy/i.test(e1));
pruefe('A1 Nonce im Skript', e1.indexOf('n0nce123abc') > 0);
var skriptText = e1.slice(sAt + 8, e1.indexOf('</script>'));
pruefe('A2 Skript ist gültiges JS', (function () { try { new vm.Script(skriptText); return true; } catch (e) { console.log(e.message); return false; } })());
pruefe('A2 kein «</script» und kein «<!--» im Skript', !/<\/script|<!--/i.test(skriptText));
pruefe('A2 nur ein Skript eingesetzt', e1.split('<script>').length === 2);

var h2 = '﻿<!-- <head> im Kommentar --><!doctype html><html data-x="a>b"><HEAD data-y=\'>\'><title>t</title></HEAD><body></body></html>';
var e2 = vorKopf(h2), s2 = e2.indexOf('<script>');
gleich('A3 nach <HEAD …> mit «>» im Attribut, nicht im Kommentar', e2.slice(s2 - 17, s2), "<HEAD data-y='>'>");
var h3 = '<!DOCTYPE html><title>ohne head</title><p>x</p>';
var e3 = vorKopf(h3);
gleich('A4 ohne <head>/<html>: nach dem Doctype', e3.indexOf('<script>'), '<!DOCTYPE html>'.length);
var h4 = '<html>\n  <body><p>x</p></body></html>';
var e4 = vorKopf(h4);
gleich('A5 ohne <head> mit <html>: direkt nach <html>', e4.indexOf('<script>'), '<html>'.length);
var h5 = '<html><head\n><title>t</title>';
gleich('A6 Zeilenumbruch im Tag', B.stelle(h5), '<html><head\n>'.length);
gleich('A7 leere Datei', B.stelle(''), 0);
/* Leitung 6: der Parser beendet Kommentare auch mit «<!-->», «<!--->» und «--!>»; sonst liefe ein Skript der Datei VOR der Brücke.
   Geprüft mit dem echten parse5: das erste <script> im Dokument ist die Brücke. */
var p5c = { console: console }; p5c.window = p5c; vm.createContext(p5c); vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), p5c);
function erstesSkript(html) { var d = p5c.parse5.parse(html), gef = null; (function lauf(n) { if (gef) return; (n.childNodes || []).forEach(function (k) { if (!gef && k.tagName === 'script') gef = k; else if (!gef) lauf(k); }); })(d); return gef ? (gef.childNodes[0] || {}).value || '' : ''; }
var BOESE = '<script>evil()</script>';
[['<!-->', 'leer'], ['<!--->', 'kurz'], ['<!-- x --!>', 'mit !']].forEach(function (f) {
  [f[0] + BOESE + '<!DOCTYPE html><html><head></head><body>x</body></html>',
   '<!DOCTYPE html>' + f[0] + BOESE + '<html><head></head><body>x</body></html>',
   '<!DOCTYPE html><html>' + f[0] + BOESE + '<head></head><body>x</body></html>',
   '<!DOCTYPE html><html>' + f[0] + '<head>' + BOESE + '</head><body>x</body></html>'].forEach(function (h, j) {
    var e = B.einsetzen(h, { nonce: 'n0nce123abc', praefix: 'p1' });
    pruefe('A10 Kommentarende «' + f[1] + '» (Fall ' + (j + 1) + '): das erste Skript ist die Brücke', erstesSkript(e).indexOf('n0nce123abc') >= 0);
  });
});
gleich('A10 normaler Kommentar bleibt übersprungen', B.stelle('<!-- a --><!DOCTYPE html><html><head><title>t</title>'), '<!-- a --><!DOCTYPE html><html><head>'.length);
gleich('A10 «<!---->» (leerer Kommentar) übersprungen', B.stelle('<!----><html><head>'), '<!----><html><head>'.length);
pruefe('A8 falsche Nonce wird abgelehnt', (function () { try { B.einsetzen(h1, { nonce: 'a"b', praefix: 'ab' }); return false; } catch (e) { return true; } })());
pruefe('A8 falsches Präfix wird abgelehnt', (function () { try { B.einsetzen(h1, { nonce: 'abcdefgh', praefix: 'A-b' }); return false; } catch (e) { return true; } })());
var e9 = B.einsetzen(h1, { nonce: 'abcdefgh12', praefix: 'p1', farbe: '230,211,181', rolle: 120 });
pruefe('A9 Rollposition und Farbe gehen mit', /"rolle":120/.test(e9) && /230,211,181/.test(e9));
pruefe('A9 Farbe mit Fremdzeichen wird nicht übernommen', !/evil/.test(B.einsetzen(h1, { nonce: 'abcdefgh12', praefix: 'p1', farbe: '1,2,3);evil(' })));

/* ---------- B: Kanal (K3) ---------- */
function portAttrappe() { var p = { gesendet: [], onmessage: null, geschlossen: false }; p.postMessage = function (m) { p.gesendet.push(m); }; p.close = function () { p.geschlossen = true; }; p.start = function () {}; return p; }
var rahmenFenster = { name: 'rahmen' }, frame = { contentWindow: rahmenFenster };
var erhalten = [], verworfen = [];
var k = B.verbinde(frame, { nonce: 'n0nce123abc', anzahl: 10, auf: function (m) { erhalten.push(m); }, verworfen: function (g) { verworfen.push(g); } });
function schicke(data, source, ports) { hoerer.slice().forEach(function (f) { f({ data: data, source: source, ports: ports || [] }); }); }
schicke({ lw: 'ho', art: 'wahl', q: 1 }, rahmenFenster, []);
gleich('B1 Botschaft über window ohne Port wird verworfen', erhalten.length, 0);
var falsch = portAttrappe();
schicke({ lw: 'ho', art: 'port', nonce: 'falsch' }, rahmenFenster, [falsch]);
pruefe('B2 Port mit falscher Nonce wird nicht genommen', !k.verbunden());
var fremd = portAttrappe();
schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, { name: 'anderes' }, [fremd]);
pruefe('B3 Port aus fremdem Fenster wird nicht genommen', !k.verbunden());
var echt = portAttrappe();
schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, rahmenFenster, [echt]);
pruefe('B4 richtiger Port wird genommen', k.verbunden() && typeof echt.onmessage === 'function');
var zweiter = portAttrappe();
schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, { name: 'anderes' }, [zweiter]);
pruefe('B5 zweiter Port (anderes Fenster) wird nicht genommen, Verbindung bleibt', zweiter.onmessage === null && k.verbunden());
schicke({ lw: 'ho', art: 'wahl', q: 1 }, rahmenFenster, []);
gleich('B5 nach dem Port: Botschaften über window werden nicht weitergegeben', erhalten.length, 0);
echt.onmessage({ data: { art: 'wahl', q: 3, tag: 'p', kette: [1, 2, 3], text: 'Hallo', anzahl: 1, rechteck: { x: 1, y: 2, b: 3, h: 4 } } });
gleich('B6 gültige Botschaft kommt an', erhalten.length === 1 && erhalten[0].q, 3);
echt.onmessage({ data: { art: 'wahl', q: 11, tag: 'p', kette: [], anzahl: 1 } });
echt.onmessage({ data: { art: 'wahl', q: 2.5, tag: 'p', kette: [], anzahl: 1 } });
echt.onmessage({ data: { art: 'wahl', q: 2, tag: 'P<x', kette: [], anzahl: 1 } });
echt.onmessage({ data: { art: 'unbekannt' } });
echt.onmessage({ data: 'text' });
gleich('B7 q ausserhalb, q nicht ganzzahlig, falscher tag, unbekannte Art, keine Daten: verworfen', erhalten.length, 1);
k.sende({ art: 'markiere', q: 2 });
gleich('B8 senden geht über den Port', echt.gesendet, [{ art: 'markiere', q: 2 }]);
for (var i = 0; i < 60; i++) echt.onmessage({ data: { art: 'rolle', y: i } });
gleich('B9 höchstens 50 je Sekunde für Datei-auslösbare Arten (rolle) und ungültige; wahl zählt nicht dazu', erhalten.length, 1 + (50 - 5));
jetzt += 1001;
echt.onmessage({ data: { art: 'rolle', y: 1 } });
gleich('B9 nach einer Sekunde wieder offen', erhalten.length, 1 + (50 - 5) + 1);
k.trenne();
pruefe('B10 trennen schliesst den Port', echt.geschlossen);

/* ---------- C: Prüfung jeder Botschaft ---------- */
function pr(m) { return B.pruefe(m, 20); }
pruefe('C1 text gültig', !!pr({ art: 'text', q: 4, i: 0, vorher: 'a', nachher: 'b' }));
pruefe('C1 text: i negativ', !pr({ art: 'text', q: 4, i: -1, vorher: 'a', nachher: 'b' }));
pruefe('C1 text: vorher fehlt', !pr({ art: 'text', q: 4, i: 0, nachher: 'b' }));
pruefe('C1 text: zu lang', !pr({ art: 'text', q: 4, i: 0, vorher: 'a', nachher: new Array(200002).join('x') }));
gleich('C2 wahl: Text auf 120 gekürzt, Kette nur Zahlen im Bereich', (function () { var m = pr({ art: 'wahl', q: 2, tag: 'h2', text: new Array(300).join('a'), kette: [1, 2, 99, 'x'], anzahl: 2, rechteck: { x: 1, y: 2, b: 3, h: 4 } }); return [m.text.length, m.kette, m.anzahl]; })(), [120, [1, 2], 2]);
pruefe('C2 wahl ohne Element (q 0) ist erlaubt (Klick ins Leere)', !!pr({ art: 'wahl', q: 0, kette: [] }));
var mTag = pr({ art: 'wahl', q: 2, tag: ['p'], kette: [], anzahl: 1 });
pruefe('C2 (Leitung 7) tag als Array: geprüft und als String weitergegeben', !mTag || typeof mTag.tag === 'string');
gleich('C3 taste nur z, y, s, p', [!!pr({ art: 'taste', taste: 'z', shift: true }), !!pr({ art: 'taste', taste: 'q' })], [true, false]);
gleich('C4 treffer: nur Zahlen', pr({ art: 'treffer', q: 3, nrn: [1, 'a', 4.5, 7] }).nrn, [1, 7]);
pruefe('C5 messung: Seiten-Liste nötig', !pr({ art: 'messung' }) && !!pr({ art: 'messung', seiten: [] }));
/* A6: lage (cs.position) je Kind kommt durch, wenn bekannt; sonst weggelassen (35d überspringt absolute/fixed beim Überlauf) */
function lagen(werte) { var m = pr({ art: 'messung', seiten: [{ q: 1, kinder: werte.map(function (l) { return { q: 2, tag: 'div', lage: l }; }) }] }); return m ? JSON.parse(JSON.stringify(m.seiten[0].kinder.map(function (k) { return 'lage' in k ? k.lage : '-'; }))) : null; }
gleich('C5b (A6) messung: lage static|relative|absolute|fixed|sticky kommt durch', lagen(['static', 'relative', 'absolute', 'fixed', 'sticky']), ['static', 'relative', 'absolute', 'fixed', 'sticky']);
gleich('C5b (A6) messung: unbekannte lage wird weggelassen (Botschaft bleibt gültig)', lagen(['absolut', '', ['absolute'], 'ABSOLUTE', null, 'constructor', 'toString']), ['-', '-', '-', '-', '-', '-', '-']);
/* A7: Nachschlagetabellen nur mit eigenen Schlüsseln (kein constructor/toString/__proto__ aus Object.prototype) */
gleich('C5c (A7) abgelehnt mit grund constructor/toString/__proto__: verworfen', ['constructor', 'toString', '__proto__'].map(function (g) { return pr({ art: 'abgelehnt', q: 1, grund: g }); }), [null, null, null]);
pruefe('C5c (A7) abgelehnt mit bekanntem grund weiter gültig', !!pr({ art: 'abgelehnt', q: 1, grund: 'skript' }));
gleich('C5c (A7) taste constructor/toString: verworfen', ['constructor', 'toString'].map(function (t) { return pr({ art: 'taste', taste: t }); }), [null, null]);
pruefe('C6 Werte sind Kopien (kein Durchgriff auf Rahmen-Objekte)', (function () { var o = { art: 'link', href: 'http://x' }; var m = pr(o); return m !== o && m.href === 'http://x'; })());
pruefe('C7 link: href gekürzt', pr({ art: 'link', href: new Array(1000).join('h') }).href.length <= 300);
pruefe('C8 abgelehnt mit bekanntem Grund', !!pr({ art: 'abgelehnt', q: 3, grund: 'kopie' }) && !pr({ art: 'abgelehnt', q: 3, grund: '<b>' }));

/* ---------- D: Unterschied je Textknoten (K1) ---------- */
function d(base, cur) { return JSON.parse(JSON.stringify(B.diff(base, cur))); }
gleich('D1 gleich: nichts', d(['ab', 'cd'], 'abcd'), []);
gleich('D2 Tippen in Knoten 0', d(['Hallo ', 'Welt'], 'Hallo du Welt'), [{ i: 0, vorher: 'Hallo ', nachher: 'Hallo du ' }]);
gleich('D3 Tippen am Ende des letzten', d(['Hallo ', 'Welt'], 'Hallo Welt!'), [{ i: 1, vorher: 'Welt', nachher: 'Welt!' }]);
gleich('D4 Tippen am Anfang', d(['Hallo ', 'Welt'], 'XHallo Welt'), [{ i: 0, vorher: 'Hallo ', nachher: 'XHallo ' }]);
gleich('D5 Löschen über Knotengrenze', d(['abc', 'def', 'ghi'], 'abhi'), [{ i: 0, vorher: 'abc', nachher: 'ab' }, { i: 1, vorher: 'def', nachher: '' }, { i: 2, vorher: 'ghi', nachher: 'hi' }]);
gleich('D6 Ersetzen über Grenze', d(['abc', 'def'], 'abXef'), [{ i: 0, vorher: 'abc', nachher: 'abX' }, { i: 1, vorher: 'def', nachher: 'ef' }]);
gleich('D7 alles löschen', d(['abc', 'def'], ''), [{ i: 0, vorher: 'abc', nachher: '' }, { i: 1, vorher: 'def', nachher: '' }]);
gleich('D8 wiederholte Buchstaben (aa → aaa) gehen an den ersten passenden Knoten', d(['a', 'a'], 'aaa'), [{ i: 1, vorher: 'a', nachher: 'aa' }]);
gleich('D9 leere Basis: kein Ziel', d([], 'x'), null);
gleich('D10 Emoji als Ganzes', d(['a😀b'], 'a😀😀b'), [{ i: 0, vorher: 'a😀b', nachher: 'a😀😀b' }]);
gleich('D11 Einfügen an der Grenze geht an den Knoten davor', d(['ab', 'cd'], 'abXcd'), [{ i: 0, vorher: 'ab', nachher: 'abX' }]);
gleich('D12 Einfügen an der Grenze, erster Knoten leer', d(['', 'cd'], 'Xcd'), [{ i: 0, vorher: '', nachher: 'X' }]);


/* ---------- E: Werkzeug-Seite: Flut-Grenze, Navigation, Herzschlag (Nr. 7 Teil A, Nr. 12) ---------- */
var intervals = [];
ctx.setInterval = function (f, ms) { intervals.push({ f: f, ms: ms, aktiv: true }); return intervals.length; };
ctx.clearInterval = function (id) { if (intervals[id - 1]) intervals[id - 1].aktiv = false; };
function verbinde2(o) {
  var fr = { contentWindow: { name: 'r2' }, _l: [], addEventListener: function (t, f) { if (t === 'load') fr._l.push(f); }, removeEventListener: function (t, f) { fr._l = fr._l.filter(function (x) { return x !== f; }); } };
  var got = [], weg = [], verl = [];
  var kk = B.verbinde(fr, { nonce: 'n0nce123abc', anzahl: 10, auf: function (m) { got.push(m); }, verworfen: function (g) { weg.push(g); }, verloren: function (g) { verl.push(g); }, puls: o && o.puls });
  var po = portAttrappe();
  schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, fr.contentWindow, [po]);
  return { k: kk, fr: fr, port: po, got: got, weg: weg, verl: verl };
}
jetzt += 5000;
var v7 = verbinde2();
for (i = 0; i < 120; i++) v7.port.onmessage({ data: { art: 'text', q: 1, i: i, vorher: 'a', nachher: 'b' } });
gleich('E1 (Nr. 7) 120 echte Text-Botschaften in einer Sekunde kommen alle an', v7.got.length, 120);
gleich('E1 nichts verworfen', v7.weg, []);
for (i = 0; i < 60; i++) v7.port.onmessage({ data: { art: 'drucke' } });
gleich('E2 (Nr. 7) Datei-auslösbare Art (drucke) bleibt bei 50/s begrenzt', v7.got.filter(function (m) { return m.art === 'drucke'; }).length, 50);
pruefe('E2 und das Verwerfen wird gemeldet (nicht still)', v7.weg.indexOf('zu-viele') >= 0);
v7.k.trenne();
jetzt += 1001;
var v7b = verbinde2();
for (i = 0; i < 5100; i++) v7b.port.onmessage({ data: { art: 'text', q: 1, i: 0, vorher: 'a', nachher: 'b' } });
pruefe('E3 (Nr. 7) auch echte Botschaften haben eine hohe Grenze, Verwerfen wird gemeldet', v7b.got.length < 5100 && v7b.weg.indexOf('zu-viele') >= 0);
v7b.k.trenne();

jetzt += 1001;
var v12 = verbinde2();
v12.fr._l.slice().forEach(function (f) { f({}); });
pruefe('E4 (Nr. 12) erstes load nach dem Port (der Aufbau selbst): noch verbunden', v12.k.verbunden() && !v12.verl.length);
v12.fr._l.slice().forEach(function (f) { f({}); });
gleich('E5 (Nr. 12) zweites load = Rahmen wurde neu geladen/wegnavigiert: verloren gemeldet', v12.verl, ['neu-geladen']);
pruefe('E5 verbunden() ist danach false', !v12.k.verbunden());
v12.k.trenne();
var v12b = verbinde2({ puls: 1000 }), tick = intervals[intervals.length - 1] || { f: function () {}, aktiv: false, ms: 0 };
pruefe('E6 (Nr. 12) Herzschlag läuft', tick && tick.aktiv && tick.ms === 1000);
for (i = 0; i < 6; i++) { jetzt += 1000; tick.f(); v12b.port.onmessage({ data: { art: 'puls' } }); }
pruefe('E6 mit Antworten bleibt es verbunden, Puls geht an den Rahmen', v12b.k.verbunden() && v12b.port.gesendet.filter(function (m) { return m.art === 'puls'; }).length === 6 && !v12b.got.length);
for (i = 0; i < 9; i++) { jetzt += 1000; if (tick.aktiv) tick.f(); }
pruefe('E7a (F1) 9 Takte ohne Antwort (18 s Blockade) töten ein lebendes Dokument noch nicht', v12b.k.verbunden() && !v12b.verl.length);
for (i = 0; i < 4; i++) { jetzt += 1000; if (tick.aktiv) tick.f(); }
gleich('E7 (Nr. 12) ohne Antwort: verloren gemeldet', v12b.verl, ['keine-antwort']);
pruefe('E7 Herzschlag gestoppt, nicht mehr verbunden', !tick.aktiv && !v12b.k.verbunden());
v12b.k.trenne();
var v12c = verbinde2({ puls: 1000 }), tick8 = intervals[intervals.length - 1];
jetzt += 1000; tick8.f(); v12c.port.onmessage({ data: { art: 'puls' } });
jetzt += 600000; tick8.f();   // Hintergrund-Tab: Zeitgeber 10 min gedrosselt, Rahmen lebt
pruefe('E8 (Nr. 12) lange Pause der Zeitgeber (Hintergrund-Tab) ist kein Verbindungsverlust', v12c.k.verbunden() && !v12c.verl.length);
v12c.port.onmessage({ data: { art: 'puls' } }); jetzt += 1000; tick8.f(); jetzt += 1000; tick8.f();
pruefe('E8 danach mit Antwort weiter verbunden', v12c.k.verbunden() && !v12c.verl.length);
v12c.k.trenne();
/* A3-5: Neuladen sofort erkennen (gemessen in Chromium: load kommt VOR der Port-Botschaft, beim Neuladen schickt das neue Dokument sofort wieder einen Port) */
var v13 = verbinde2();
v13.fr._l.slice().forEach(function (f) { f({}); });   // load des neu geladenen Dokuments (das erste load kam vor dem Port)
var neuPort = portAttrappe();
schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, v13.fr.contentWindow, [neuPort]);
gleich('E9 (A3-5) Neuladen: zweiter Port aus demselben Rahmen = neu-geladen, sofort', v13.verl, ['neu-geladen']);
pruefe('E9 neuer Port wird nicht genommen, sondern geschlossen; nicht mehr verbunden', neuPort.onmessage === null && neuPort.geschlossen && !v13.k.verbunden());
var v14 = verbinde2();
v14.port.onmessage({ data: { art: 'text', q: 1, i: 0, vorher: 'a', nachher: 'b' } });
v14.port.onmessage({ data: { art: 'weg' } });
gleich('E10 (A3-5) weg über den Port (pagehide im Rahmen): erst die Änderung, dann neu-geladen', [v14.got.map(function (m) { return m.art; }), v14.verl], [['text'], ['neu-geladen']]);
var v15 = verbinde2();
schicke({ lw: 'ho', art: 'port', nonce: 'falsch' }, v15.fr.contentWindow, [portAttrappe()]);
schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, { name: 'fremd' }, [portAttrappe()]);
pruefe('E11 Port mit falscher Nonce oder aus fremdem Fenster nach dem Verbinden: kein Verlust', v15.k.verbunden() && !v15.verl.length);
v15.k.trenne();

/* ---------- F: Rahmen-Skript in einer DOM-Attrappe (Nr. 6, 8, 20, K1, K2/M3, plaintext-only, Einfügen) ----------
   Die Attrappe kann nur Logik prüfen; echtes Fokus-/Auswahl-/Tipp-Verhalten und die Sandbox-Ausnahmen prüft der Browser. */
function welt(opt) {
  opt = opt || {};
  var c = { console: console, Math: Math, JSON: JSON }, W = c, timers = [], ATTR = 'data-lw-q-t1';
  function T(d) { return { nodeType: 3, data: d, parentNode: null, nextSibling: null, firstChild: null }; }
  function E(tag, attrs, kids) {
    var e = { nodeType: 1, localName: tag, _a: {}, parentNode: null, firstChild: null, nextSibling: null, _k: [], style: { cssText: '' } };
    Object.keys(attrs || {}).forEach(function (n) { e._a[n] = String(attrs[n]); });
    e.getAttribute = function (n) { return n in e._a ? e._a[n] : null; };
    e.setAttribute = function (n, v) { e._a[n] = String(v); };
    e.removeAttribute = function (n) { delete e._a[n]; };
    function neuVerlinken() { var p = null; e._k.forEach(function (k) { k.parentNode = e; k.nextSibling = null; if (p) p.nextSibling = k; p = k; }); e.firstChild = e._k[0] || null; }
    e.appendChild = function (k) { e._k.push(k); neuVerlinken(); return k; };
    e.removeChild = function (k) { e._k = e._k.filter(function (x) { return x !== k; }); k.parentNode = null; neuVerlinken(); };
    (kids || []).forEach(function (k) { e._k.push(k); }); neuVerlinken();
    Object.defineProperty(e, 'textContent', { get: function () { return e._k.map(function (k) { return k.nodeType === 3 ? k.data : k.textContent; }).join(''); }, set: function (v) { e._k = [T(String(v))]; neuVerlinken(); } });
    Object.defineProperty(e, 'contentEditable', { get: function () { var v = e._a.contenteditable; return v === 'true' || v === 'false' || (v === 'plaintext-only' && !opt.ohnePlaintext) ? v : 'inherit'; } });
    Object.defineProperty(e, 'isContentEditable', { get: function () { for (var n = e; n && n.nodeType === 1; n = n.parentNode) { var v = n.contentEditable; if (v !== 'inherit') return v !== 'false'; } return false; } });
    e.contains = function (n) { for (; n; n = n.parentNode) if (n === e) return true; return false; };
    e.closest = function (sel) {
      var teile = sel.split(',');
      for (var n = e; n && n.nodeType === 1; n = n.parentNode) for (var j = 0; j < teile.length; j++) {
        var m = /^([a-z]+)(?:\[([a-z-]+)\])?$/.exec(teile[j].trim());
        if (m && m[1] === n.localName && (!m[2] || n.getAttribute(m[2]) !== null)) return n;
      }
      return null;
    };
    e.getBoundingClientRect = function () { return { left: 0, top: 0, width: 10, height: 10, right: 10, bottom: 10 }; };
    e.querySelectorAll = function () { return []; };
    e.matches = function () { return false; };
    e.focus = function () {};
    return e;
  }
  var head = E('head'), body = E('body'), html = E('html', {}, [head, body]);
  function alleEl(n, aus) { aus.push(n); n._k.forEach(function (k) { if (k.nodeType === 1) alleEl(k, aus); }); return aus; }
  var D = { documentElement: html, currentScript: null, _h: {}, befehle: [], addEventListener: function (t, f) { (D._h[t] = D._h[t] || []).push(f); },
    createElement: function (t) { return E(t); }, execCommand: function (a, b, v) { D.befehle.push([a, v]); return true; }, getElementById: function () { return null; }, getElementsByName: function () { return []; } };
  ['cookie'].forEach(function (n) { Object.defineProperty(D, n, { configurable: true, get: function () { throw new Error('SecurityError'); }, set: function () { throw new Error('SecurityError'); } }); });
  Object.defineProperty(c, 'indexedDB', { configurable: true, get: function () { throw new Error('SecurityError'); } });
  c.window = c; c.document = D;
  c.Document = function () {}; c.Document.prototype.querySelectorAll = function (sel) {
    var l = alleEl(html, []), m;
    if (sel === 'style') return l.filter(function (x) { return x.localName === 'style'; });
    if ((m = /^\[([^=\]]+)="(.*)"\]$/.exec(sel))) return l.filter(function (x) { return x.getAttribute(m[1]) === m[2]; });
    return [];
  };
  c.MessagePort = function () {}; c.MessagePort.prototype.postMessage = function (m) { this.gesendet.push(m); };
  c.MessageChannel = function () { this.port1 = new c.MessagePort(); this.port1.gesendet = []; this.port2 = {}; w.port = this.port1; };
  c.MutationObserver = function () { this.observe = function () {}; this.disconnect = function () {}; };
  c.setTimeout = function (f, ms) { timers.push({ f: f, ms: ms }); return timers.length; }; c.clearTimeout = function () {};
  c.parent = { postMessage: function (m, t, p) { w.hinaus.push(m); } };
  c.addEventListener = function (t, f) { (w.fh[t] = w.fh[t] || []).push(f); };
  c.history = { pushState: function () {}, replaceState: function () {} };
  c.pageXOffset = 0; c.pageYOffset = 0; c.scrollTo = function () {}; var auswahl = { bereiche: [], gesetzt: [], removeAllRanges: function () { auswahl.bereiche = []; }, addRange: function (r) { auswahl.bereiche = [r]; auswahl.gesetzt.push(r); },
    getRangeAt: function (i) { return auswahl.bereiche[i]; }, modify: function () {} };
  Object.defineProperty(auswahl, 'rangeCount', { get: function () { return auswahl.bereiche.length; } });
  Object.defineProperty(auswahl, 'isCollapsed', { get: function () { var r = auswahl.bereiche[0]; return !r || (r.startContainer === r.endContainer && r.startOffset === r.endOffset); } });
  c.getSelection = function () { return auswahl; };
  var w = { auswahl: auswahl, c: c, D: D, E: E, T: T, body: body, head: head, html: html, port: null, hinaus: [], fh: {}, timers: timers, ATTR: ATTR };
  vm.createContext(c);
  vm.runInContext(B.skript({ nonce: 'n0nce123abc', attr: ATTR, rolle: 0, farbe: '' }), c);
  w.an = function (m) { w.port.gesendet.length = 0; w.port.onmessage({ data: m }); return w.port.gesendet.slice(); };
  w.ereignis = function (typ, ziel, p) {
    var e = { isTrusted: true, target: ziel, type: typ, key: '', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, verhindert: false,
      preventDefault: function () { e.verhindert = true; }, stopPropagation: function () {} };
    Object.keys(p || {}).forEach(function (n) { e[n] = p[n]; });
    (D._h[typ] || []).forEach(function (f) { f(e); });
    return e;
  };
  return w;
}
function taste(w, ziel, key, extra) { w.port.gesendet.length = 0; var e = w.ereignis('keydown', ziel, Object.assign({ key: key, metaKey: true }, extra || {})); return { e: e, gesendet: w.port.gesendet.slice() }; }
function stempel(w, el, q) { el.setAttribute(w.ATTR, q); return el; }

var w1 = welt(), pTxt = stempel(w1, w1.E('p', {}, [w1.T('Hallo ')]), 1), ta = w1.E('textarea', {}, [w1.T('Notiz')]), ce = w1.E('div', { contenteditable: 'true' }, [w1.T('x')]), dv = w1.E('div', {}, [w1.T('y')]);
[pTxt, ta, ce, dv].forEach(function (x) { w1.body.appendChild(x); });
var r6 = taste(w1, ta, 'z');
pruefe('F1 (Nr. 6) ⌘Z in textarea der Datei: nicht abgefangen (natives Rückgängig)', !r6.e.verhindert && !r6.gesendet.length);
r6 = taste(w1, w1.E('input'), 'y');
pruefe('F1 ⌘Y in input (ausserhalb des Baums): nicht abgefangen', !r6.e.verhindert && !r6.gesendet.length);
r6 = taste(w1, ce, 's');
pruefe('F2 (F3-Befund) ⌘S in contenteditable der Datei: weiter abgefangen und als taste gesendet', r6.e.verhindert && r6.gesendet.length === 1 && r6.gesendet[0].taste === 's');
r6 = taste(w1, ta, 'p');
pruefe('F2b (F3-Befund) ⌘P in textarea der Datei: weiter abgefangen und als taste gesendet', r6.e.verhindert && r6.gesendet.length === 1 && r6.gesendet[0].taste === 'p');
r6 = taste(w1, ce, 'z');
pruefe('F2c ⌘Z in contenteditable: weiter beim Browser', !r6.e.verhindert && !r6.gesendet.length);
r6 = taste(w1, dv, 'z');
pruefe('F3 ⌘Z auf normalem Element: abgefangen und ans Werkzeug', r6.e.verhindert && r6.gesendet.length === 1 && r6.gesendet[0].art === 'taste' && r6.gesendet[0].taste === 'z');
r6 = taste(w1, dv, 'p', { isTrusted: false });
pruefe('F4 (K3) vom Skript der Datei ausgelöste (untrusted) Taste: ohne Wirkung', !r6.e.verhindert && !r6.gesendet.length);
/* Browser-Befund: Werkzeug wählt ein Element ohne Gegenstück in der Ansicht (<style>, <script>, <head>) -> Antwort q 0 MIT von, damit 35d die Wahl aus der Quelle behält */
var rv = JSON.parse(JSON.stringify(w1.an({ art: 'markiere', q: 77 })));
gleich('F0 markiere ohne Gegenstück: wahl q 0 mit von', rv.filter(function (m) { return m.art === 'wahl'; }).map(function (m) { return [m.q, m.von === true]; }), [[0, true]]);
gleich('F0 Prüfung lässt von bei q 0 durch', pr({ art: 'wahl', q: 0, kette: [], von: true }), { art: 'wahl', q: 0, kette: [], von: true });
/* Bearbeiten */
var rb = w1.an({ art: 'bearbeite', q: 1, texte: ['Hallo '] });
gleich('F5 bearbeite: Antwort bearbeitet', rb.map(function (m) { return m.art; }), ['bearbeitet']);
gleich('F5 nur contenteditable="plaintext-only"', pTxt.getAttribute('contenteditable'), 'plaintext-only');
r6 = taste(w1, pTxt, 'z');
pruefe('F6 ⌘Z im eigenen Bearbeiten-Modus bleibt abgefangen (beendet, Taste ans Werkzeug)', r6.e.verhindert && r6.gesendet.some(function (m) { return m.art === 'fertig'; }) && r6.gesendet.some(function (m) { return m.art === 'taste'; }));
gleich('F6 danach Attribut zurückgesetzt', pTxt.getAttribute('contenteditable'), null);
/* Einfügen nur als Text */
w1.an({ art: 'bearbeite', q: 1, texte: ['Hallo '] });
w1.D.befehle.length = 0;
var pe = w1.ereignis('paste', pTxt, { clipboardData: { getData: function (t) { return t === 'text/plain' ? 'a\nb\r\nc' : '<b>x</b>'; } } });
pruefe('F7 Einfügen im Bearbeiten-Modus nur als Text, Umbrüche werden Leerzeichen', pe.verhindert && w1.D.befehle.length === 1 && w1.D.befehle[0][0] === 'insertText' && w1.D.befehle[0][1] === 'a b c');
w1.an({ art: 'beende' });
pe = w1.ereignis('paste', pTxt, { clipboardData: { getData: function () { return 'x'; } } });
pruefe('F7 ausserhalb des Bearbeitens wird nichts umgelenkt', !pe.verhindert);
/* Browser ohne plaintext-only */
var w1b = welt({ ohnePlaintext: true }), pb = stempel(w1b, w1b.E('p', {}, [w1b.T('A')]), 1); w1b.body.appendChild(pb);
w1b.an({ art: 'bearbeite', q: 1, texte: ['A'] });
gleich('F8 Browser ohne plaintext-only: Ersatz contenteditable="true" (Einfügen/Aufbau bleiben geprüft)', pb.getAttribute('contenteditable'), 'true');

/* A3-2 (Prüfliste Nr. 7, Teil 35c): eine Bearbeitung über viele Knoten = EINE Botschaft texte { q, liste:[{ i, vorher, nachher }] } in Dokumentreihenfolge */
var w5 = welt(), sp5 = [], k5;
for (k5 = 0; k5 < 60; k5++) sp5.push(w5.E('span', {}, [w5.T('w' + k5 + ' ')]));
var p5 = stempel(w5, w5.E('p', {}, sp5), 1); w5.body.appendChild(p5);
w5.an({ art: 'bearbeite', q: 1, texte: sp5.map(function (x) { return x.firstChild.data; }) });
sp5[0].firstChild.data = 'w0'; for (k5 = 1; k5 < 60; k5++) sp5[k5].firstChild.data = '';   // Auswahl über alle 60 Knoten gelöscht
var g5 = JSON.parse(JSON.stringify(w5.an({ art: 'beende' })));
gleich('G1 60 Knoten geändert: genau eine texte-Botschaft, danach fertig', g5.map(function (m) { return m.art; }), ['texte', 'fertig']);
var t5 = g5[0] || {};
gleich('G1 liste: 60 Einträge, i aufsteigend 0…59', (t5.liste || []).map(function (x) { return x.i; }), sp5.map(function (x, i) { return i; }));
gleich('G1 Werte: erster gekürzt, übrige geleert', [t5.q, t5.liste && t5.liste[0], t5.liste && t5.liste[59]], [1, { i: 0, vorher: 'w0 ', nachher: 'w0' }, { i: 59, vorher: 'w59 ', nachher: '' }]);
var pt5 = JSON.parse(JSON.stringify(pr(t5) || {}));
gleich('G1 pruefe lässt texte unverändert durch', [pt5.art, pt5.q, pt5.liste], [t5.art, t5.q, t5.liste]);
var w5b = welt(), sp5b = [];
for (k5 = 0; k5 < 5; k5++) sp5b.push(w5b.E('span', {}, [w5b.T('v' + k5)]));
stempel(w5b, w5b.E('p', {}, sp5b), 1); w5b.body.appendChild(sp5b[0].parentNode);
w5b.an({ art: 'bearbeite', q: 1, texte: ['v0', 'v1', 'v2', 'v3', 'v4'] });
sp5b[2].firstChild.data = 'v2X';
gleich('G2 nur ein Knoten geändert: die alte text-Botschaft', JSON.parse(JSON.stringify(w5b.an({ art: 'beende' }))), [{ art: 'text', q: 1, i: 2, vorher: 'v2', nachher: 'v2X' }, { art: 'fertig', q: 1, grund: 'werkzeug' }]);
pruefe('G3 pruefe texte: i nicht aufsteigend -> abgelehnt', !pr({ art: 'texte', q: 1, liste: [{ i: 2, vorher: 'a', nachher: 'b' }, { i: 1, vorher: 'a', nachher: 'b' }] }));
pruefe('G3 pruefe texte: i doppelt -> abgelehnt', !pr({ art: 'texte', q: 1, liste: [{ i: 1, vorher: 'a', nachher: 'b' }, { i: 1, vorher: 'c', nachher: 'd' }] }));
pruefe('G3 pruefe texte: leere liste -> abgelehnt', !pr({ art: 'texte', q: 1, liste: [] }));
pruefe('G3 pruefe texte: Wert kein String -> abgelehnt', !pr({ art: 'texte', q: 1, liste: [{ i: 0, vorher: 'a', nachher: 5 }] }));
pruefe('G3 pruefe texte: Summe der Texte zu gross -> abgelehnt', !pr({ art: 'texte', q: 1, liste: [{ i: 0, vorher: new Array(150001).join('a'), nachher: '' }, { i: 1, vorher: new Array(150001).join('a'), nachher: '' }].concat([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(function (i) { return { i: i, vorher: new Array(150001).join('a'), nachher: '' }; })) }));
pruefe('G3 pruefe texte: ohne q -> abgelehnt', !pr({ art: 'texte', liste: [{ i: 0, vorher: 'a', nachher: 'b' }] }));

/* A3-5: pagehide im Rahmen: offene Änderung zuerst senden, dann weg */
var w6 = welt(), p6 = stempel(w6, w6.E('p', {}, [w6.T('Alt')]), 1); w6.body.appendChild(p6);
w6.an({ art: 'bearbeite', q: 1, texte: ['Alt'] });
p6.firstChild.data = 'Neu'; w6.port.gesendet.length = 0;
(w6.fh.pagehide || []).forEach(function (f) { f({}); });
gleich('G4 pagehide: offene Änderung, dann weg', JSON.parse(JSON.stringify(w6.port.gesendet)).map(function (m) { return m.art; }), ['text', 'weg']);

/* Zusatz 8: Doppelklick = Bearbeiten mit markiertem Wort; Tasten bis zum Start gehen nicht verloren */
function bereich(t, s, e) { var r = { startContainer: t, endContainer: t, startOffset: s, endOffset: e }; r.cloneRange = function () { var k = bereich(t, s, e); k.kopie = true; return k; }; return r; }
var w8 = welt(), t8 = w8.T('Hallo Welt'), p8 = stempel(w8, w8.E('p', {}, [t8]), 1); w8.body.appendChild(p8);
w8.auswahl.bereiche = [bereich(t8, 6, 10)];                                   // der Browser hat «Welt» markiert
w8.port.gesendet.length = 0;
w8.ereignis('dblclick', t8, { clientX: 5, clientY: 5 });
gleich('Z8 Doppelklick: Wunsch ans Werkzeug', JSON.parse(JSON.stringify(w8.port.gesendet)).map(function (m) { return m.art + ':' + m.q; }), ['wunsch:1']);
var k8a = w8.ereignis('keydown', t8, { key: 'M', metaKey: false }), k8b = w8.ereignis('keydown', t8, { key: 'e', metaKey: false });
pruefe('Z8 Tasten vor dem Start werden aufgehalten (nicht verloren)', k8a.verhindert && k8b.verhindert);
w8.D.befehle.length = 0; w8.auswahl.gesetzt.length = 0;
w8.an({ art: 'bearbeite', q: 1, texte: ['Hallo Welt'] });
var g8a = w8.auswahl.gesetzt[w8.auswahl.gesetzt.length - 1] || {};
gleich('Z8 beim Start ist das Wort markiert (die Auswahl des Doppelklicks)', [g8a.startOffset, g8a.endOffset, g8a.startContainer === t8], [6, 10, true]);
gleich('Z8 die gepufferten Tasten werden danach eingetippt (ersetzen das Wort)', JSON.parse(JSON.stringify(w8.D.befehle)), [['insertText', 'M'], ['insertText', 'e']]);
var w8b = welt(), t8b = w8b.T('Eins zwei'), p8b = stempel(w8b, w8b.E('p', {}, [t8b]), 1); w8b.body.appendChild(p8b);
w8b.ereignis('dblclick', t8b, { clientX: 5, clientY: 5 });
w8b.ereignis('keydown', t8b, { key: 'Backspace', metaKey: false }); w8b.ereignis('keydown', t8b, { key: 'Delete', metaKey: false });
var k8c = w8b.ereignis('keydown', t8b, { key: 'ArrowLeft', metaKey: false });
w8b.D.befehle.length = 0; w8b.an({ art: 'bearbeite', q: 1, texte: ['Eins zwei'] });
gleich('Z8 Rücktaste/Entf werden nachgeholt, Pfeiltasten nicht aufgehalten', [JSON.parse(JSON.stringify(w8b.D.befehle)), k8c.verhindert], [[['delete', null], ['forwardDelete', null]], false]);
var w8c = welt(), t8c = w8c.T('x'), p8c = stempel(w8c, w8c.E('p', {}, [t8c]), 1), ta8 = w8c.E('textarea', {}, [w8c.T('')]); w8c.body.appendChild(p8c); w8c.body.appendChild(ta8);
w8c.ereignis('dblclick', t8c, { clientX: 5, clientY: 5 });
pruefe('Z8 Tippen in ein Feld der Datei wird nicht aufgehalten', !w8c.ereignis('keydown', ta8, { key: 'a', metaKey: false }).verhindert);
w8c.timers.filter(function (t) { return t.ms === 3000; }).forEach(function (t) { t.f(); });   // 3 s ohne Start (z. B. das Werkzeug lehnt ab)
pruefe('Z8 nach 3 s ohne Start wird nichts mehr aufgehalten', !w8c.ereignis('keydown', t8c, { key: 'a', metaKey: false }).verhindert);

/* A5-1 (Leitung, im Browser gemessen): Tasten über CDP ohne «key» (keydown key '', dann keypress mit charCode) oder nur keypress (char)
   gingen vor dem Start verloren. Jetzt puffert auch keypress. */
function z9(text) { var w = welt(), t = w.T(text || 'Wasser im Alltag'), p = stempel(w, w.E('p', {}, [t]), 1); w.body.appendChild(p); w.ereignis('dblclick', t, { clientX: 5, clientY: 5 }); return { w: w, t: t }; }
function z9start(z, q) { z.w.D.befehle.length = 0; var r = z.w.an({ art: 'bearbeite', q: q || 1, texte: [z.t.data] }); return { befehle: JSON.parse(JSON.stringify(z.w.D.befehle)), gesendet: JSON.parse(JSON.stringify(r)) }; }
var z9a = z9();
'Quark'.split('').forEach(function (ch) { z9a.w.ereignis('keydown', z9a.t, { key: '' }); z9a.w.ereignis('keypress', z9a.t, { key: '', charCode: ch.charCodeAt(0) }); });
gleich('Z9 (A5-1) keydown ohne key + keypress: nach dem Start eingetippt', z9start(z9a).befehle, 'Quark'.split('').map(function (c) { return ['insertText', c]; }));
var z9b = z9(), kp9 = z9b.w.ereignis('keypress', z9b.t, { key: 'Q', charCode: 81 });
z9b.w.ereignis('keypress', z9b.t, { key: 'u', charCode: 117 });
pruefe('Z9 (A5-1) nur keypress (char): aufgehalten', kp9.verhindert);
gleich('Z9 (A5-1) nur keypress: nach dem Start eingetippt', z9start(z9b).befehle, [['insertText', 'Q'], ['insertText', 'u']]);
var z9c = z9(), kd9 = z9c.w.ereignis('keydown', z9c.t, { key: 'a' });
if (!kd9.verhindert) z9c.w.ereignis('keypress', z9c.t, { key: 'a', charCode: 97 });   // wie der Browser: nach verhindertem keydown kein keypress
gleich('Z9 keypress nach schon gepuffertem keydown: nicht doppelt', z9start(z9c).befehle, [['insertText', 'a']]);
var z9d = z9(), kp9c = z9d.w.ereignis('keypress', z9d.t, { key: 'Enter', charCode: 13 }), kp9d = z9d.w.ereignis('keypress', z9d.t, { key: 'c', charCode: 99, ctrlKey: true });
pruefe('Z9 keypress Enter / Ctrl+Zeichen: nicht gepuffert', !kp9c.verhindert && !kp9d.verhindert && z9start(z9d).befehle.length === 0);

/* A5-2: Option-Zeichen (Mac) und AltGr (Windows: Ctrl+Alt) werden gepuffert; tote Taste beendet den Puffer, geht durch und zählt als verworfen */
var z10 = z9(), o10 = z10.w.ereignis('keydown', z10.t, { key: '@', altKey: true }), g10 = z10.w.ereignis('keydown', z10.t, { key: '{', altKey: true, ctrlKey: true }), c10 = z10.w.ereignis('keydown', z10.t, { key: 'v', ctrlKey: true }), m10 = z10.w.ereignis('keydown', z10.t, { key: 'v', metaKey: true });
pruefe('Z10 (A5-2) Option-Zeichen und AltGr-Zeichen aufgehalten, ⌘/Ctrl-Kürzel nicht', o10.verhindert && g10.verhindert && !c10.verhindert && !m10.verhindert);
gleich('Z10 (A5-2) Option-/AltGr-Zeichen nach dem Start eingetippt', z9start(z10).befehle, [['insertText', '@'], ['insertText', '{']]);
var z10b = z9(); z10b.w.ereignis('keydown', z10b.t, { key: 'a' });
var d10 = z10b.w.ereignis('keydown', z10b.t, { key: 'Dead', altKey: true }), n10 = z10b.w.ereignis('keydown', z10b.t, { key: 'e' });
pruefe('Z10 (A5-2) tote Taste wird durchgelassen, danach wird nichts mehr aufgehalten', !d10.verhindert && !n10.verhindert);
var s10 = z9start(z10b);
gleich('Z10 (A5-2) vor der toten Taste gepuffertes wird eingetippt', s10.befehle, [['insertText', 'a']]);
gleich('Z10 (A5-2) tote Taste und Folgezeichen zählen als verworfen (Hinweis)', s10.gesendet.filter(function (m) { return m.art === 'tastenweg'; }), [{ art: 'tastenweg', q: 1, anzahl: 2 }]);

/* A5-3: aufgehaltene Tasten nie still verwerfen: anderes Element startet, 3 s ohne Start, neuer Doppelklick -> «tastenweg»; bei «abgelehnt» meldet 35d schon */
var z11 = z9(), t11b = z11.w.T('Zweites'), p11b = stempel(z11.w, z11.w.E('p', {}, [t11b]), 2); z11.w.body.appendChild(p11b);
z11.w.ereignis('keydown', z11.t, { key: 'x' }); z11.w.ereignis('keydown', z11.t, { key: 'y' });
var r11 = z11.w.an({ art: 'bearbeite', q: 2, texte: ['Zweites'] });
gleich('Z11 (A5-3) anderes Element startet: tastenweg mit Anzahl, nichts eingetippt', [JSON.parse(JSON.stringify(r11)).filter(function (m) { return m.art === 'tastenweg'; }), z11.w.D.befehle.length], [[{ art: 'tastenweg', q: 1, anzahl: 2 }], 0]);
var z11b = z9(); z11b.w.ereignis('keydown', z11b.t, { key: 'x' });
var r11b = JSON.parse(JSON.stringify(z11b.w.an({ art: 'bearbeite', q: 1, texte: ['anders'] })));
gleich('Z11 (A5-3) abgelehnt: nur «abgelehnt» (Hinweis von 35d), kein zweiter', r11b.map(function (m) { return m.art; }), ['abgelehnt']);
var z11c = z9(); z11c.w.ereignis('keydown', z11c.t, { key: 'x' }); z11c.w.port.gesendet.length = 0;
z11c.w.timers.filter(function (t) { return t.ms === 3000; }).forEach(function (t) { t.f(); });
gleich('Z11 (A5-3) 3 s ohne Start: tastenweg', JSON.parse(JSON.stringify(z11c.w.port.gesendet)), [{ art: 'tastenweg', q: 1, anzahl: 1 }]);
var z11d = z9(); z11d.w.port.gesendet.length = 0; z11d.w.timers.filter(function (t) { return t.ms === 3000; }).forEach(function (t) { t.f(); });
gleich('Z11 3 s ohne Start und ohne Tasten: keine Meldung', z11d.w.port.gesendet.length, 0);
var z11e = z9(); z11e.w.ereignis('keydown', z11e.t, { key: 'x' }); z11e.w.port.gesendet.length = 0; z11e.w.ereignis('dblclick', z11e.t, { clientX: 5, clientY: 5 });
gleich('Z11 (A5-3) neuer Doppelklick vor dem Start: tastenweg, dann wunsch', JSON.parse(JSON.stringify(z11e.w.port.gesendet)).map(function (m) { return m.art; }), ['tastenweg', 'wunsch']);
var z11f = z9(); z11f.w.ereignis('keydown', z11f.t, { key: 'x' }); z11f.w.port.gesendet.length = 0; z11f.w.ereignis('keydown', z11f.t, { key: 'Escape' });
gleich('Z11 Escape vor dem Start: bewusst abgebrochen, keine Meldung', z11f.w.port.gesendet.length, 0);
gleich('Z11 pruefe tastenweg', [JSON.parse(JSON.stringify(B.pruefe({ art: 'tastenweg', q: 1, anzahl: 3 }, 5))), B.pruefe({ art: 'tastenweg', q: 1, anzahl: -1 }, 5), B.pruefe({ art: 'tastenweg', q: 9, anzahl: 1 }, 5)], [{ art: 'tastenweg', anzahl: 3, q: 1 }, null, null]);

/* K1: Text vom Skript verändert; K2/M3: Kopien */
var w2 = welt(), pk1 = stempel(w2, w2.E('p', {}, [w2.T('Neu vom Skript')]), 1), pk2 = stempel(w2, w2.E('p', {}, [w2.T('Kopie')]), 2), pk3 = stempel(w2, w2.E('p', {}, [w2.T('Kopie')]), 2), leer = stempel(w2, w2.E('p', {}, []), 3), sty = stempel(w2, w2.E('style', {}, [w2.T('a{}')]), 4);
[pk1, pk2, pk3, leer, sty].forEach(function (x) { w2.body.appendChild(x); });
function grund(w, m) { var r = w.an(m)[0]; return r && (r.grund || r.art); }
gleich('F9 (K1) Text im DOM ≠ Quelle: abgelehnt «skript»', grund(w2, { art: 'bearbeite', q: 1, texte: ['Original'] }), 'skript');
gleich('F9 (K1) Anzahl Textknoten anders: abgelehnt «skript»', grund(w2, { art: 'bearbeite', q: 1, texte: ['Neu vom Skript', 'mehr'] }), 'skript');
gleich('F10 (K2/M3) Kennung zweimal im DOM: abgelehnt «kopie»', grund(w2, { art: 'bearbeite', q: 2, texte: ['Kopie'] }), 'kopie');
gleich('F10 Kennung nicht im DOM: «fehlt»', grund(w2, { art: 'bearbeite', q: 9, texte: ['x'] }), 'fehlt');
gleich('F10 Element ohne Text: «leer»', grund(w2, { art: 'bearbeite', q: 3, texte: [] }), 'leer');
gleich('F10 style-Element: «rohtext»', grund(w2, { art: 'bearbeite', q: 4, texte: ['a{}'] }), 'rohtext');
pruefe('F10 in keinem dieser Fälle wurde contenteditable gesetzt', pk1.getAttribute('contenteditable') === null && pk2.getAttribute('contenteditable') === null);

/* Nr. 8: wende style ohne Kennung am style-Element */
var w3 = welt(), s1 = w3.E('style', {}, [w3.T('p{color:red}')]), s2 = w3.E('style', {}, [w3.T('h1{margin:0}')]), p3 = stempel(w3, w3.E('p', {}, [w3.T('t')]), 1);
w3.head.appendChild(s1); w3.head.appendChild(s2); w3.body.appendChild(p3);
var g8 = w3.an({ art: 'wende', was: 'style', q: 7, stil: 1, stile: 2, alt: 'h1{margin:0}', text: 'h1{margin:1px}', nr: 5 })[0];
pruefe('F11 (Nr. 8) wende style über Nummer: ok ohne Neuladen', g8 && g8.art === 'gewendet' && g8.ok === true && g8.nr === 5);
gleich('F11 zweites <style> hat den neuen Text, erstes unverändert', [s2.textContent, s1.textContent], ['h1{margin:1px}', 'p{color:red}']);
g8 = w3.an({ art: 'wende', was: 'style', q: 7, stil: 0, stile: 3, text: 'x', nr: 6 })[0];
pruefe('F12 Anzahl <style> im DOM ≠ Quelle (Skript hat eins gebaut): nicht eindeutig → ok:false (Neuladen)', g8.ok === false && s1.textContent === 'p{color:red}');
g8 = w3.an({ art: 'wende', was: 'style', q: 7, stil: 1, stile: 2, alt: 'anders', text: 'x', nr: 7 })[0];
pruefe('F13 Inhalt im DOM ≠ alter Text der Quelle (Skript hat geändert): ok:false', g8.ok === false && s2.textContent === 'h1{margin:1px}');
g8 = w3.an({ art: 'wende', was: 'style', q: 7, text: 'x', nr: 8 })[0];
pruefe('F14 ohne Nummer (altes Format): ok:false → Neuladen wie bisher', g8.ok === false);
g8 = w3.an({ art: 'wende', was: 'style', q: 7, stil: 5, stile: 2, text: 'x', nr: 9 })[0];
pruefe('F14 Nummer ausserhalb: ok:false', g8.ok === false);
g8 = w3.an({ art: 'wende', was: 'style', q: 1, stil: 0, stile: 2, text: 'x', nr: 10 })[0];
pruefe('F15 Nummer bei einem q, das kein style ist, wird nicht auf <style> angewendet, wenn q gestempelt und kein style: ok:false', g8.ok === false && s1.textContent === 'p{color:red}');

/* Nr. 20: Cookies / IndexedDB */
var w4 = welt(), cookieOk = false, idbOk = false;
try { w4.D.cookie = 'a=1; path=/'; w4.D.cookie = 'b=2'; cookieOk = w4.D.cookie === 'a=1; b=2'; } catch (e) { console.log(String(e)); }
pruefe('F16 (Nr. 20) document.cookie wirft nicht, Lesen gibt zurück, was gesetzt wurde (nur im Speicher)', cookieOk);
try { w4.D.cookie = 'a=; max-age=0'; cookieOk = w4.D.cookie === 'b=2'; } catch (e2) { cookieOk = false; }
pruefe('F16 Löschen mit max-age=0 wirkt', cookieOk);
var req = null, fehlerAufruf = 0;
try { req = w4.c.indexedDB.open('db', 1); req.onerror = function (ev) { fehlerAufruf++; ev.preventDefault(); }; w4.timers.slice().forEach(function (t) { t.f(); }); idbOk = true; } catch (e3) { console.log(String(e3)); }
pruefe('F17 (Nr. 20) indexedDB.open wirft nicht, liefert Anfrage, die asynchron per onerror scheitert', idbOk && !!req && fehlerAufruf === 1 && !!req.error);

/* A5-3: Werkzeugseite zeigt für «tastenweg» genau einen Hinweis selbst und gibt die Botschaft nicht weiter */
var hinweise = []; ctx.LW.ui = { toast: function (t, art) { hinweise.push([t, art]); } };
jetzt += 5000;
var v11 = verbinde2();
v11.port.onmessage({ data: { art: 'tastenweg', q: 1, anzahl: 2 } });
gleich('Z11 (A5-3) Werkzeug: ein Hinweis «Eingabe nicht übernommen», nicht an auf()', [hinweise, v11.got.length], [[['Eingabe nicht übernommen.', 'hinweis']], 0]);
hinweise.length = 0; v11.port.onmessage({ data: { art: 'abgelehnt', q: 1, grund: 'skript' } });
gleich('Z11 (A5-3) Werkzeug: abgelehnt geht an 35d (dessen Hinweis), kein eigener', [hinweise.length, v11.got.length], [0, 1]);
v11.k.trenne();

/* A7: STRENG nur mit eigenen Schlüsseln. Hinweis: m.art ist dort schon von pruefe geprüft, 'constructor' kommt gar nicht bis dahin (der Test ist darum von Anfang an grün) */
jetzt += 5000;
var v12 = verbinde2();
v12.port.onmessage({ data: { art: 'constructor', q: 1 } }); v12.port.onmessage({ data: { art: 'toString' } });
gleich('E12 (A7) Art constructor/toString über den Port: ungültig, nichts weitergegeben', [v12.got.length, v12.weg], [0, ['ungueltig', 'ungueltig']]);
v12.k.trenne();

/* A7 (Leitung): Wege der Brücke im Modus «Frei verschieben»: Taste/Klick -> Brücke -> geprüfte Botschaft -> Patch (35o R, Rückgängig sha256) */
(function () {
  var T7 = require('./test-ho-band.js');   // Q (35b) und Kontext; 35o dazuladen für R
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35o-ho-band.js'), 'utf8'), T7.ctx, { filename: '35o-ho-band.js' });
  var R7 = T7.ctx.LW.hoBand.rein, Q7 = T7.Q;
  var H7 = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<div id="k" style="width:10px;height:10px">Kasten</div>\n</body></html>', a7 = Q7.analysiere(H7);
  var q7 = 0; a7.el.forEach(function (n, i) { if (n.tagName === 'div') q7 = i + 1; });
  function patch(n, neu) { pruefe(n + ': Patch ohne Fehler', typeof neu === 'string'); pruefe(n + ': Rückgängig = Original (sha256)', T7.sha(T7.rueck(H7, neu)) === T7.sha(H7)); return neu; }
  var w = welt(); w.c.getComputedStyle = function () { return { boxSizing: 'border-box' }; }; w.c.SVGElement = function () {};
  var t = w.T('Kasten'), d = stempel(w, w.E('div', {}, [t]), q7); w.body.appendChild(d);
  w.ereignis('click', t, { clientX: 5, clientY: 5 });
  w.an({ art: 'ziehmodus', an: true });
  function k(key, extra) { w.port.gesendet.length = 0; var e = w.ereignis('keydown', d, Object.assign({ key: key }, extra || {})); return { e: e, m: JSON.parse(JSON.stringify(w.port.gesendet)) }; }
  /* Pfeiltasten verschieben */
  var r1 = k('ArrowRight'), m1 = r1.m[0] || {};
  gleich('A7 Pfeil rechts: Botschaft gezogen', [r1.e.verhindert, m1.art, m1.q, m1.dx, m1.dy], [true, 'gezogen', q7, 1, 0]);
  var p1 = B.pruefe(m1, a7.el.length); gleich('A7 Pfeil rechts: Prüfung lässt durch', JSON.parse(JSON.stringify(p1)), { art: 'gezogen', dx: 1, dy: 0, q: q7 });
  var s1 = patch('A7 Pfeil rechts', R7.verschiebeFrei(a7, p1.q, p1.dx, p1.dy)); pruefe('A7 Pfeil rechts: left:1px', /left:1px/.test(s1));
  var r2 = k('ArrowUp', { shiftKey: true }), m2 = r2.m[0] || {};
  gleich('A7 Umschalt+Pfeil hoch: 10 px', [m2.art, m2.dx, m2.dy], ['gezogen', 0, -10]);
  var s2 = patch('A7 Umschalt+Pfeil hoch', R7.verschiebeFrei(a7, q7, m2.dx, m2.dy)); pruefe('A7 Umschalt+Pfeil hoch: top:-10px', /top:-10px/.test(s2));
  /* gross (Alt+Pfeil) */
  var r3 = k('ArrowRight', { altKey: true }), m3 = r3.m[0] || {};
  gleich('A7 Alt+Pfeil rechts: Botschaft gross', [r3.e.verhindert, m3.art, m3.q, m3.b, m3.h], [true, 'gross', q7, 11, 10]);
  var p3 = B.pruefe(m3, a7.el.length); gleich('A7 gross: Prüfung lässt durch', JSON.parse(JSON.stringify(p3)), { art: 'gross', b: 11, h: 10, q: q7 });
  var s3 = patch('A7 gross', R7.groessePx(a7, p3.q, p3.b, p3.h)); pruefe('A7 gross: width:11px', /width:11px;height:10px/.test(s3));
  gleich('A7 gross ungültig (0) abgelehnt', B.pruefe({ art: 'gross', q: q7, b: 0, h: 10 }, a7.el.length), null);
  /* ohne Ziehmodus: Pfeile gehen an den Browser */
  w.an({ art: 'ziehmodus', an: false }); var r4 = k('ArrowRight');
  pruefe('A7 ohne Ziehmodus: Pfeil nicht abgefangen, nichts gesendet', !r4.e.verhindert && r4.m.length === 0);
  /* F6 */
  var r5 = k('F6'), r6 = k('F6', { shiftKey: true });
  gleich('A7 F6: Botschaft taste f6', [r5.e.verhindert, r5.m[0] && r5.m[0].art, r5.m[0] && r5.m[0].taste, r6.m[0] && r6.m[0].shift], [true, 'taste', 'f6', true]);
  gleich('A7 F6: Prüfung lässt durch', JSON.parse(JSON.stringify(B.pruefe(r5.m[0], a7.el.length))), { art: 'taste', taste: 'f6', shift: false });
  /* kontext (Rechtsklick) */
  w.port.gesendet.length = 0; var e7 = w.ereignis('contextmenu', t, { clientX: 40, clientY: 60 }), m7 = JSON.parse(JSON.stringify(w.port.gesendet)).filter(function (x) { return x.art === 'kontext'; })[0] || {};
  gleich('A7 Rechtsklick: Botschaft kontext', [e7.verhindert, m7.q, m7.x, m7.y], [true, q7, 40, 60]);
  gleich('A7 kontext: Prüfung lässt durch', JSON.parse(JSON.stringify(B.pruefe(m7, a7.el.length))), { art: 'kontext', x: 40, y: 60, q: q7 });
  var e8 = w.ereignis('contextmenu', t, { clientX: 1, clientY: 1, isTrusted: false });
  pruefe('A7 Rechtsklick vom Skript der Datei: nicht abgefangen', !e8.verhindert);
})();

/* ---------- PB (nacht-par-b): Zusatz-Skripte im Rahmen (Haken taste, klick, an<art>), Autokorrektur beim Tippen, Fehler im Zusatz ---------- */
(function () {
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35p-b-fluss-maus.js'), 'utf8'), ctx, { filename: '35p-b-fluss-maus.js' });
  pruefe('PB0 35p-b hängt genau einen Zusatz an', B.zusatz.length === 1);
  function bereich(D) {
    var r = { startContainer: null, startOffset: 0, endContainer: null, endOffset: 0, wurzel: null };
    r.setStart = function (k, o) { r.startContainer = k; r.startOffset = o; }; r.setEnd = function (k, o) { r.endContainer = k; r.endOffset = o; };
    r.selectNodeContents = function (n) { r.wurzel = n; r.startContainer = n; r.startOffset = 0; }; r.collapse = function () {};
    r.toString = function () { return r.endContainer && r.endContainer.nodeType === 3 ? r.endContainer.data.slice(0, r.endOffset) : ''; };
    return r;
  }
  var L = [{ von: 'zb', nach: 'z. B.', ganzes_wort: true }];
  function weltPB() {
    var w = welt(); w.D.createRange = function () { return bereich(w.D); };
    w.c.getComputedStyle = function () { return { display: 'block' }; };
    return w;
  }
  var w = weltPB(), t = w.T('Das ist zb'), pp = stempel(w, w.E('p', {}, [t]), 1); w.body.appendChild(pp);
  var st = w.an({ art: 'pb-stand', auto: true, liste: L, einrasten: false });
  gleich('PB1 pb-stand: Antwort mit Zustand', st.map(function (m) { return [m.art, m.auto, m.einrasten, m.liste]; }), [['pb-stand', true, false, 1]]);
  w.an({ art: 'bearbeite', q: 1, texte: ['Das ist zb'] });
  var r0 = bereich(w.D); r0.setStart(t, 10); r0.setEnd(t, 10); w.auswahl.removeAllRanges(); w.auswahl.addRange(r0);
  w.D.befehle.length = 0; w.port.gesendet.length = 0;
  var e1 = w.ereignis('keydown', t, { key: ' ' });
  pruefe('PB2 Leerzeichen nach «zb»: abgefangen', e1.verhindert);
  gleich('PB2 Ersatz als Eingabe (insertText)', w.D.befehle, [['insertText', 'z. B. ']]);
  var ra = w.auswahl.bereiche[0];
  gleich('PB2 vorher das Wort markiert', [ra.startOffset, ra.endOffset], [8, 10]);
  gleich('PB2 pb-auto gemeldet', w.port.gesendet.filter(function (m) { return m.art === 'pb-auto'; }).map(function (m) { return [m.q, m.von, m.nach]; }), [[1, 'zb', 'z. B.']]);
  var t2 = w.T('Das ist gut'); pp.removeChild(t); pp.appendChild(t2);
  r0 = bereich(w.D); r0.setStart(t2, 11); r0.setEnd(t2, 11); w.auswahl.removeAllRanges(); w.auswahl.addRange(r0); w.D.befehle.length = 0;
  pruefe('PB3 Wort ohne Eintrag: Leerzeichen geht durch', !w.ereignis('keydown', t2, { key: ' ' }).verhindert && !w.D.befehle.length);
  w.an({ art: 'pb-stand', auto: false });
  pp.removeChild(t2); var t3 = w.T('x zb'); pp.appendChild(t3);
  r0 = bereich(w.D); r0.setStart(t3, 4); r0.setEnd(t3, 4); w.auswahl.removeAllRanges(); w.auswahl.addRange(r0); w.D.befehle.length = 0;
  pruefe('PB3 Autokorrektur aus: nichts ersetzt', !w.ereignis('keydown', t3, { key: ' ' }).verhindert && !w.D.befehle.length);
  w.an({ art: 'pb-stand', auto: true });
  pruefe('PB3 mit ⌘: nicht ersetzt', !w.ereignis('keydown', t3, { key: ' ', metaKey: true }).verhindert || !w.D.befehle.some(function (b) { return b[0] === 'insertText'; }));
  var w2 = weltPB(); stempel(w2, w2.E('p', {}, [w2.T('a')]), 1);
  gleich('PB4 unbekannte Art: still', w2.an({ art: 'pb-gibtsnicht' }), []);
  gleich('PB4 constructor als Art: still', w2.an({ art: 'constructor' }), []);
  var bi = stempel(w2, w2.E('p', {}, [w2.T('kein Bild')]), 2); w2.body.appendChild(bi);
  gleich('PB5 Zuschneiden an einem Nicht-Bild: leer zurück', w2.an({ art: 'pb-zuschneiden', q: 2, an: true }).map(function (m) { return [m.art, m.leer]; }), [['pb-zugeschnitten', true]]);
  var g = w2.E('div', { 'data-lw-pb': 'g-se' }); w2.html.appendChild(g); w2.port.gesendet.length = 0;
  var ek = w2.ereignis('click', g, { clientX: 1, clientY: 1 });
  pruefe('PB6 Klick auf einen Griff: keine Wahl, abgefangen', ek.verhindert && !w2.port.gesendet.some(function (m) { return m.art === 'wahl'; }));
  B.zusatz.push({ toString: function () { return 'function (api) { throw new Error("kaputt"); }'; } });
  var w3 = weltPB(), p3 = stempel(w3, w3.E('p', {}, [w3.T('Hallo')]), 1); w3.body.appendChild(p3);
  gleich('PB7 fehlerhafter Zusatz: Brücke läuft weiter (bearbeite)', w3.an({ art: 'bearbeite', q: 1, texte: ['Hallo'] }).map(function (m) { return m.art; }), ['bearbeitet']);
  B.zusatz.pop();
})();

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
