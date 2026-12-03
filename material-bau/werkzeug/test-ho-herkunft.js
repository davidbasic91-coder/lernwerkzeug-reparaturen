/* test-ho-herkunft.js: Probe m9 (Ansatz 1, Herkunft der Textknoten), reine Logik ohne Browser.
   Teil A: LW.hoQuelle.alleTexte – Ordnungszahl g im ganzen Dokument; jedes g mit Stelle zeigt über (q, i) auf denselben Knoten wie
           LW.hoQuelle.textknoten; ohne script/style/template; Reihenfolge = Quellposition; ersetzeText über (q, i) ändert nur diesen Knoten.
   Teil B: LW.hoBruecke.pruefe für «wunsch» mit gs und die neue Botschaft «quelltexte».
   Teil C: das Rahmen-Skript bleibt gültiges JS ohne «</script».
   Das Verhalten im Rahmen (Erfassen vor dem Skript, splitText, Bearbeiten über die Herkunft) prüft der Browser (scratchpad m9/probe.js, mehrschritt.js).
   Aufruf: node material-bau/werkzeug/test-ho-herkunft.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8'), ctx);
var Q = ctx.LW.hoQuelle, B = ctx.LW.hoBruecke;

/* ---------- Teil A ---------- */
var proben = fs.readdirSync(path.join(__dirname, 'ho-proben')).filter(function (n) { return /\.html$/.test(n); }).sort();
var gesamt = 0;
proben.forEach(function (n) {
  var src = fs.readFileSync(path.join(__dirname, 'ho-proben', n), 'utf8'), a = Q.analysiere(src), l = Q.alleTexte(a), gut = true, reihe = true, letzt = -1;
  l.forEach(function (t, g) {
    if (t.g !== g) gut = false;
    if (t.q) { var k = Q.textknoten(a, t.q)[t.i]; if (!k || k.wert !== t.wert || k.s !== t.s || k.e !== t.e) gut = false; }
    if (t.s != null) { if (t.s < letzt) reihe = false; letzt = t.s; }
  });
  pruefe('A1 ' + n + ': jedes g mit q zeigt über (q, i) auf denselben Knoten (' + l.length + ' Knoten)', gut);
  pruefe('A2 ' + n + ': g folgt der Quellposition', reihe);
  var html = a.el.findIndex(function (x) { return x.tagName === 'html'; });
  if (html >= 0) gleich('A3 ' + n + ': Anzahl = Textknoten von <html>', l.length, Q.textknoten(a, html + 1).length);
  /* A4: ein Knoten mit Text über (q, i) ändern: nur seine Bytes ändern sich, alle anderen g behalten Wert */
  var z = l.filter(function (t) { return t.q && t.s != null && /[A-Za-zÄÖÜäöü]{4,}/.test(t.wert); })[0];
  if (z) {
    var neu = Q.ersetzeText(a, z.q, z.i, z.wert, z.wert.replace(/[A-Za-zÄÖÜäöü]{4,}/, 'Qqqq'));
    if (typeof neu === 'string') {
      var aus = Q.ausserhalb(src, neu), l2 = Q.alleTexte(Q.analysiere(neu));
      pruefe('A4 ' + n + ': nur die Stelle geändert', Buffer.byteLength(src.slice(0, z.s)) <= aus.vorne && Buffer.byteLength(src.slice(z.e)) <= aus.hinten);
      pruefe('A4 ' + n + ': übrige Knoten gleich', l2.length === l.length && l2.every(function (t, g) { return g === z.g || t.wert === l[g].wert; }));
    } else pruefe('A4 ' + n + ': ersetzeText ' + JSON.stringify(neu), /aufbau|ort|rohtext/.test(neu.fehler));
  }
  gesamt += l.length;
});
var a0 = Q.analysiere('<!DOCTYPE html><html><head><title>T</title><style>p{}</style><script>var x="<p>";</script></head><body><p>A<b>B</b>C</p><template><p>T</p></template><span>D</span></body></html>');
gleich('A5 ohne script/style/template-Inhalt, mit title', Q.alleTexte(a0).map(function (t) { return t.wert; }), ['T', 'A', 'B', 'C', 'D']);
var l0 = Q.alleTexte(a0);
gleich('A6 q/i: «C» ist Knoten 2 im <p>, «B» Knoten 0 im <b>', [a0.el[l0[3].q - 1].tagName, l0[3].i, a0.el[l0[2].q - 1].tagName, l0[2].i], ['p', 2, 'b', 0]);
/* A8 Formatierungsklon (M2): Text im Klon gehört nicht zum Original-Element -> q = 0 (nicht über die Herkunft änderbar) */
var a8 = Q.analysiere('<p><b>eins<p>zwei</b> drei</p>'), l8 = Q.alleTexte(a8);
gleich('A8 Text im Formatierungsklon: q = 0', l8.map(function (t) { return [t.wert, t.q > 0]; }), [['eins', true], ['zwei', false], [' drei', true]]);
var a1 = Q.analysiere('<p>x</p>Text ohne body-Tag');
var l1 = Q.alleTexte(a1);
pruefe('A7 Text in einem Element ohne Stelle (implizites body): q = 0', l1.some(function (t) { return t.wert === 'Text ohne body-Tag' && t.q === 0; }));
console.log('Teil A: ' + proben.length + ' Musterdateien, ' + gesamt + ' Textknoten');

/* ---------- Teil B ---------- */
gleich('B1 wunsch mit gs', B.pruefe({ art: 'wunsch', q: 3, gs: [0, 5, 9] }, 10), { art: 'wunsch', q: 3, gs: [0, 5, 9] });
gleich('B2 wunsch ohne gs (alter Weg)', B.pruefe({ art: 'wunsch', q: 3 }, 10), { art: 'wunsch', q: 3 });
gleich('B3 wunsch mit ungültigem gs: gs fällt weg', B.pruefe({ art: 'wunsch', q: 3, gs: [1, -1] }, 10), { art: 'wunsch', q: 3 });
gleich('B4 wunsch mit gs als Text: gs fällt weg', B.pruefe({ art: 'wunsch', q: 3, gs: '1,2' }, 10), { art: 'wunsch', q: 3 });
pruefe('B5 wunsch q ausserhalb: verworfen', B.pruefe({ art: 'wunsch', q: 11, gs: [1] }, 10) === null);
var gut = { art: 'quelltexte', q: 2, liste: [{ g: 4, vorher: '[A, S. 49]', nachher: '[A, S. 48]' }, { g: 7, vorher: 'x', nachher: '' }] };
var b6 = B.pruefe(gut, 10);
gleich('B6 quelltexte gültig', b6 && [b6.art, b6.q, b6.liste], [gut.art, gut.q, gut.liste]);
pruefe('B7 quelltexte g nicht aufsteigend', B.pruefe({ art: 'quelltexte', q: 2, liste: [{ g: 7, vorher: 'a', nachher: 'b' }, { g: 4, vorher: 'a', nachher: 'b' }] }, 10) === null);
pruefe('B8 quelltexte g doppelt', B.pruefe({ art: 'quelltexte', q: 2, liste: [{ g: 4, vorher: 'a', nachher: 'b' }, { g: 4, vorher: 'a', nachher: 'c' }] }, 10) === null);
pruefe('B9 quelltexte ohne Liste', B.pruefe({ art: 'quelltexte', q: 2, liste: [] }, 10) === null);
pruefe('B10 quelltexte nachher kein Text', B.pruefe({ art: 'quelltexte', q: 2, liste: [{ g: 1, vorher: 'a', nachher: 5 }] }, 10) === null);
pruefe('B11 quelltexte g nicht ganzzahlig', B.pruefe({ art: 'quelltexte', q: 2, liste: [{ g: 1.5, vorher: 'a', nachher: 'b' }] }, 10) === null);
pruefe('B12 quelltexte q fehlt', B.pruefe({ art: 'quelltexte', liste: [{ g: 1, vorher: 'a', nachher: 'b' }] }, 10) === null);
var gross = 'x'.repeat(200001);
pruefe('B13 quelltexte Text zu lang', B.pruefe({ art: 'quelltexte', q: 2, liste: [{ g: 1, vorher: gross, nachher: 'b' }] }, 10) === null);
var kopie = B.pruefe(gut, 10);
pruefe('B14 Kopie, nicht dasselbe Objekt', kopie !== gut && kopie.liste !== gut.liste && kopie.liste[0] !== gut.liste[0]);

/* ---------- Teil C ---------- */
var sk = B.skript({ nonce: 'n0nce123abc', attr: 'data-lw-q-ab12', rolle: 0, farbe: '' });
pruefe('C1 Rahmen-Skript ist gültiges JS', (function () { try { new vm.Script(sk); return true; } catch (e) { console.log(e.message); return false; } })());
pruefe('C2 kein «</script» und kein «<!--»', !/<\/script|<!--/i.test(sk));
pruefe('C3 Erfassen, splitText-Hülle und neue Botschaft im Rahmen-Skript', /splitText/.test(sk) && /MutationObserver/.test(sk) && /quelltexte/.test(sk) && /herkunftsWeg/.test(sk));

pruefe('C4 keine Messhilfe im Rahmen-Skript (n1-c): kein «__lwHo»', !/__lwHo/.test(sk));
pruefe('C5 keine Messhilfe in src/js (n1-c)', fs.readdirSync(path.join(P, 'src', 'js')).every(function (f) { return !/__lwHo/.test(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8')); }));

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
