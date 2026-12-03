/* test-ho-suchen.js: Suchen und Ersetzen (src/js/35l-ho-suchen.js), BAUPLAN Task 4.4, reine Logik mit echtem LW.hoQuelle, ohne Browser.
   Geprüft: Entitäten (&amp; findet «&»), U+00A0 (Leerzeichen trifft &nbsp;), Umlaute, Gross/Klein, ganzes Wort, Bereiche; Ersetzen im Text je Knoten
   über ersetzeText ändert nur die Treffer-Bytes und lässt Entitäten ausserhalb stehen; «alle» in einem Durchgang = Ursprung über einen Patch zurück;
   Treffer im Skript werden gezeigt (skript: true), aber nie ersetzt; Attribute über setzeAttribut; CSS wörtlich.
   Aufruf: node material-bau/werkzeug/test-ho-suchen.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = { ui: {}, an: function () {} }; ctx.document = { addEventListener: function () {} };
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35l-ho-suchen.js'), 'utf8'), ctx, { filename: '35l-ho-suchen.js' });
var F = ctx.LW.hoSuchen, Q = ctx.LW.hoQuelle;
pruefe('Schnittstelle', !!(F && F.finde && F.ersetze));

var src = '<!DOCTYPE html><html><head><style>.wasser { color: blue; } /* Wasser */</style></head><body>\n' +
  '<section class="page" id="s1"><p class="wasser">Wasser &amp; Brot f&uuml;r 2&nbsp;Klassen.</p>\n<p title="Wasser im Bild">Das wasser fliesst. Wassermann.</p></section>\n' +
  '<script>var t = "Wasser im Skript"; document.title = "Wasser";</script>\n</body></html>';
var a = Q.analysiere(src);
function arten(l) { return l.map(function (h) { return h.art + (h.skript ? '*' : ''); }); }

/* A: Finden */
gleich('A1 nur Text, ohne Gross/Klein: Wasser, wasser, Wassermann', F.finde(a, 'wasser', { bereich: 'text' }).map(function (h) { return h.wort; }), ['Wasser', 'wasser', 'Wasser']);
gleich('A2 ganzes Wort: Wassermann nicht', F.finde(a, 'wasser', { bereich: 'text', ganzesWort: true }).length, 2);
gleich('A3 Gross/Klein: nur «wasser»', F.finde(a, 'wasser', { bereich: 'text', gross: true }).map(function (h) { return h.wort; }), ['wasser']);
gleich('A4 &amp; findet «&» (Treffer = die Entität im Quelltext)', F.finde(a, '&', { bereich: 'text' }).map(function (h) { return h.wort; }), ['&amp;']);
gleich('A5 Umlaut über Entität: «für» trifft f&uuml;r', F.finde(a, 'für', { bereich: 'text' }).map(function (h) { return h.wort; }), ['f&uuml;r']);
gleich('A6 Leerzeichen trifft U+00A0: «2 Klassen»', F.finde(a, '2 Klassen', { bereich: 'text' }).map(function (h) { return h.wort; }), ['2&nbsp;Klassen']);
gleich('A7 Bereiche: Attribute dazu (class, title)', arten(F.finde(a, 'Wasser', { bereich: 'attribute' })), ['attribut', 'text', 'attribut', 'text', 'text']);
gleich('A8 CSS dazu', arten(F.finde(a, 'wasser', { bereich: 'css' })), ['css', 'css', 'attribut', 'text', 'attribut', 'text', 'text']);
var alles = F.finde(a, 'Wasser', { bereich: 'alles' });
gleich('A9 ganzer Quelltext: Treffer im Skript markiert', alles.filter(function (h) { return h.skript; }).length, 2);
pruefe('A10 Ort: Seite und Ausschnitt', alles.filter(function (h) { return h.art === 'text'; })[0].seite === 's1' && /Brot/.test(alles.filter(function (h) { return h.art === 'text'; })[0].nach));

/* B: Ersetzen */
function patch(alt, neu) { return Q.patch(alt, neu); }
var t1 = F.finde(a, 'Brot', { bereich: 'text' });
var r1 = F.ersetze(a, t1, 'Käse & Wein', 'Brot', {});
gleich('B1 Text: nur die Treffer-Bytes ändern sich, & wird &amp;', patch(src, r1), { start: src.indexOf('Brot'), alt: 'Brot', neu: 'Käse &amp; Wein' });
pruefe('B1 Entitäten im selben Knoten bleiben wörtlich', r1.indexOf('Wasser &amp; Käse &amp; Wein f&uuml;r 2&nbsp;Klassen.') > 0);
var tAlle = F.finde(a, 'wasser', { bereich: 'alles' });
var rAlle = F.ersetze(a, tAlle, 'Wasser!', 'wasser', { bereich: 'alles' });
pruefe('B2 alle: Skript bleibt unverändert', typeof rAlle === 'string' && rAlle.indexOf('var t = "Wasser im Skript"; document.title = "Wasser";') > 0);
pruefe('B2 alle: Text, Attribut (setzeAttribut), CSS, Kommentar ersetzt', /<p class="Wasser!">Wasser! &amp;/.test(rAlle) && /title="Wasser! im Bild"/.test(rAlle) && /\.Wasser! \{/.test(rAlle) && /\/\* Wasser! \*\//.test(rAlle) && /Das Wasser! fliesst\. Wasser!mann\./.test(rAlle));
var p = Q.patch(src, rAlle);
pruefe('B3 alle = ein Unterschied, rückwärts = Ursprung byte-gleich', Q.wendePatch(rAlle, p, true) === src);
var nurSkript = tAlle.filter(function (h) { return h.skript; });
gleich('B4 nur Skript-Treffer: nichts ersetzt', F.ersetze(a, nurSkript, 'X', 'wasser', { bereich: 'alles' }), src);
var einer = F.finde(a, 'wasser', { bereich: 'text' })[1];
var r5 = F.ersetze(a, [einer], 'Meer', 'wasser', {});
gleich('B5 einzelner Treffer im Knoten mit mehreren: nur dieser', r5, src.replace('Das wasser fliesst', 'Das Meer fliesst'));
var r6 = F.ersetze(a, F.finde(a, '2 Klassen', { bereich: 'text' }), 'drei Gruppen', '2 Klassen', {});
gleich('B6 Treffer über &nbsp;: Entität wird mit ersetzt, Rest bleibt', r6, src.replace('2&nbsp;Klassen', 'drei Gruppen'));
var r7 = F.ersetze(a, F.finde(a, 'Das wasser fliesst. Wassermann.', { bereich: 'text' }), '', 'Das wasser fliesst. Wassermann.', {});
pruefe('B7 ganzen Knotentext leeren', typeof r7 === 'string' && r7.indexOf('<p title="Wasser im Bild"></p>') > 0);

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
