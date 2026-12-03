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
schicke({ lw: 'ho', art: 'port', nonce: 'n0nce123abc' }, rahmenFenster, [zweiter]);
pruefe('B5 zweiter Port wird nicht genommen', zweiter.onmessage === null);
gleich('B5 nach dem Port hört das Werkzeug nicht mehr auf window', hoerer.length, 0);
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
gleich('B9 höchstens 50 Botschaften je Sekunde (alle gezählt, auch ungültige)', erhalten.length, 1 + (50 - 6));
jetzt += 1001;
echt.onmessage({ data: { art: 'rolle', y: 1 } });
gleich('B9 nach einer Sekunde wieder offen', erhalten.length, 1 + (50 - 6) + 1);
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
gleich('C3 taste nur z, y, s, p', [!!pr({ art: 'taste', taste: 'z', shift: true }), !!pr({ art: 'taste', taste: 'q' })], [true, false]);
gleich('C4 treffer: nur Zahlen', pr({ art: 'treffer', q: 3, nrn: [1, 'a', 4.5, 7] }).nrn, [1, 7]);
pruefe('C5 messung: Seiten-Liste nötig', !pr({ art: 'messung' }) && !!pr({ art: 'messung', seiten: [] }));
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

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
