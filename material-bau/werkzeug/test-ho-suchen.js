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

/* C: Befunde der Durchsicht (Attribute, Bereich «sichtbarer Text», Panel-Ablauf) */
function frisch(quelle) {   // 35l mit Platzhalter-Oberfläche laden: Zustand und Aktionen des Panels ohne Browser
  var cx = { console: console, TextEncoder: TextEncoder }; cx.window = cx; vm.createContext(cx);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), cx);
  var meldungen = [], st = { src: quelle, a: null, gewaehlt: [] };
  cx.LW = { ui: { toast: function (t) { meldungen.push(t); } }, an: function () {} }; cx.document = { addEventListener: function () {} };
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), cx);
  cx.LW.hoOriginal = {
    analyse: function () { return st.a || (st.a = cx.LW.hoQuelle.analysiere(st.src)); },
    aendere: function (t, r) { if (typeof r !== 'string') return false; st.src = r; st.a = null; return true; },
    waehle: function (q) { st.gewaehlt.push(q); }, offen: function () { return true; }
  };
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35l-ho-suchen.js'), 'utf8'), cx, { filename: '35l-ho-suchen.js' });
  return { F: cx.LW.hoSuchen, Q: cx.LW.hoQuelle, st: st, meld: meldungen };
}

/* C1 Ersetzen nach neu getipptem Muster ohne Enter: keine alte Trefferliste */
var c1 = frisch('<p>Brot und Wasser</p><p>Wasser</p>');
var z1 = c1.F.panel.z; z1.muster = 'Brot'; z1.durch = 'X'; c1.F.panel.suche();
z1.muster = 'Wasser'; z1.durch = 'Meer';   // getippt, kein Enter, keine neue Suche
c1.F.panel.ersetzen(false);
gleich('C1 Ersetzen nutzt das aktuelle Muster (nicht die alte Trefferliste)', c1.st.src, '<p>Brot und Meer</p><p>Wasser</p>');
var z1b = c1.F.panel.z; z1b.gross = true; z1b.muster = 'wasser'; z1b.durch = 'Q'; c1.F.panel.ersetzen(true);   // Option geändert ohne Suche: «wasser» klein kommt nicht vor
gleich('C1b aktuelle Optionen (Gross/Klein) gelten beim Ersetzen', c1.st.src, '<p>Brot und Meer</p><p>Wasser</p>');
var c1c = frisch('<p>a b a b a</p><p>b</p>'), z1c = c1c.F.panel.z; z1c.muster = 'a'; z1c.durch = 'X'; c1c.F.panel.suche(); z1c.aktiv = 2;   // dritter «a» aktiv
z1c.muster = 'b'; c1c.F.panel.ersetzen(false);   // neues Muster ohne Suche: der alte aktive Index gilt nicht mehr, ersetzt wird der erste «b»
gleich('C1c neues Muster: aktiver Treffer der alten Liste gilt nicht', c1c.st.src, '<p>a X a b a</p><p>b</p>');

/* C2 Attribut: Entitäten ausserhalb des Treffers bleiben */
var qa = '<p title="Z&uuml;rich Haus" data-x=\'a&amp;Haus &quot;b\' class=Haus>x</p>';
var aa = Q.analysiere(qa), ra = F.ersetze(aa, F.finde(aa, 'Haus', { bereich: 'attribute' }), 'Kuh', 'Haus', { bereich: 'attribute' });
gleich('C2 Attribut: nur Treffer-Bytes, &uuml; &amp; &quot; bleiben', ra, '<p title="Z&uuml;rich Kuh" data-x=\'a&amp;Kuh &quot;b\' class=Kuh>x</p>');
var rb = F.ersetze(aa, F.finde(aa, 'Haus', { bereich: 'attribute' }), 'a"b\'c&d', 'Haus', { bereich: 'attribute' });
var ab = typeof rb === 'string' ? Q.analysiere(rb) : null;
gleich('C2b Sonderzeichen im neuen Text: neu geparst = erwarteter Wert (je Anführungszeichen-Art)', ab && [0, 1, 2].map(function (i) { return ab.el[0].attrs[i].value; }), ['Zürich a"b\'c&d', 'a&a"b\'c&d "b', 'a"b\'c&d']);
var rc = F.ersetze(aa, F.finde(aa, 'Haus', { bereich: 'attribute' }).slice(0, 1), 'Kuh', 'Haus', { bereich: 'attribute' });
gleich('C2c einzelner Attribut-Treffer', rc, qa.replace('Z&uuml;rich Haus', 'Z&uuml;rich Kuh'));
var rd = F.ersetze(aa, F.finde(aa, 'Haus', { bereich: 'attribute' }), 'a b', 'Haus', { bereich: 'attribute' });
var ad = typeof rd === 'string' ? Q.analysiere(rd) : null;
gleich('C2d unquotierter Wert mit Leerzeichen im neuen Text: weiterhin ein Attribut mit richtigem Wert', ad && [ad.el[0].attrs.length, ad.el[0].attrs[2].value], [3, 'a b']);

/* C3 aktiv nach dem Ersetzen: nächster Treffer nach der ersetzten Stelle */
var c3 = frisch('<p>a1 a2 a3</p>');
var z3 = c3.F.panel.z; z3.muster = 'a'; z3.durch = 'aa'; c3.F.panel.suche(); z3.aktiv = 0; c3.F.panel.ersetzen(false);
gleich('C3 Quelle', c3.st.src, '<p>aa1 a2 a3</p>');
gleich('C3 aktiv zeigt auf den nächsten Treffer nach der ersetzten Stelle (a2)', [z3.aktiv, z3.liste.length, c3.st.src.slice(z3.liste[z3.aktiv].s, z3.liste[z3.aktiv].s + 2)], [2, 4, 'a2']);
c3.F.panel.ersetzen(false);
gleich('C3b zweites Ersetzen: weiter mit a2 statt dieselbe Stelle noch einmal', c3.st.src, '<p>aa1 aa2 a3</p>');

/* C4 «nur sichtbarer Text»: nie style, script, noscript, template, title */
var s4 = '<html><head><title>Wasser</title><style>.x::after{content:"Wasser"}</style></head><body><noscript>Wasser</noscript><template><p>Wasser</p></template><script>var w="Wasser";</script><p>Wasser</p></body></html>';
var a4 = Q.analysiere(s4);
['text', 'attribute', 'css'].forEach(function (b) {
  var l = F.finde(a4, 'Wasser', { bereich: b }).filter(function (h) { return h.art === 'text'; });
  gleich('C4 Bereich ' + b + ': Text-Treffer nur im sichtbaren <p>', l.length, 1);
});
var r4 = F.ersetze(a4, F.finde(a4, 'Wasser', { bereich: 'text' }), 'X', 'Wasser', { bereich: 'text' });
gleich('C4 ersetzen im Bereich Text: nur das <p>', r4, s4.replace('<p>Wasser</p></body>', '<p>X</p></body>'));
var r4c = F.ersetze(a4, F.finde(a4, 'Wasser', { bereich: 'css' }), 'X', 'Wasser', { bereich: 'css' });
pruefe('C4 Bereich auch CSS: CSS wörtlich, Skript/noscript/template/title unberührt', typeof r4c === 'string' && r4c.indexOf('content:"X"') > 0 && r4c.indexOf('<script>var w="Wasser";</script>') > 0 && r4c.indexOf('<noscript>Wasser</noscript>') > 0 && r4c.indexOf('<template><p>Wasser</p></template>') > 0 && r4c.indexOf('<title>Wasser</title>') > 0);
var r4d = F.ersetze(a4, F.finde(a4, 'Wasser', { bereich: 'alles' }), 'X', 'Wasser', { bereich: 'alles' });
pruefe('C4 ganzer Quelltext: wörtlich, ausser Skript', typeof r4d === 'string' && r4d.indexOf('<title>X</title>') > 0 && r4d.indexOf('<noscript>X</noscript>') > 0 && r4d.indexOf('<script>var w="Wasser";</script>') > 0);

/* C5 Treffer über Knotengrenzen, Sonderzeichen */
var a5 = Q.analysiere('<p><b>Wa</b>sser &amp; <i>x</i></p>');
gleich('C5 «Wasser» über <b>Wa</b>sser: nicht gefunden (Treffer je Textknoten)', F.finde(a5, 'Wasser', { bereich: 'text' }).length, 0);
gleich('C5 im ganzen Quelltext auch nicht (Tag dazwischen)', F.finde(a5, 'Wasser', { bereich: 'alles' }).length, 0);
var a6 = Q.analysiere('<p>a &amp; b &lt; c</p><p title="x&y">1 < 2</p>');
var r6a = F.ersetze(a6, F.finde(a6, '&', { bereich: 'text' }), '+', '&', { bereich: 'text' });
gleich('C5 Muster «&»: trifft &amp;, Rest bleibt', r6a, '<p>a + b &lt; c</p><p title="x&y">1 < 2</p>');
var r6b = F.ersetze(a6, F.finde(a6, '<', { bereich: 'text' }), '&<', '<', { bereich: 'text' });
gleich('C5 Muster «<»: trifft &lt; und rohes «<», neuer Text wird escapt', r6b, '<p>a &amp; b &amp;&lt; c</p><p title="x&y">1 &amp;< 2</p>');   // kleinster Unterschied: das rohe «<» bleibt stehen, geparst «1 &< 2»
var r6c = F.ersetze(a6, F.finde(a6, 'x&y', { bereich: 'attribute' }), 'a<b&c', 'x&y', { bereich: 'attribute' });
gleich('C5 Muster «x&y» im Attribut', r6c, '<p>a &amp; b &lt; c</p><p title="a<b&amp;c">1 < 2</p>');

/* C6 alle ersetzen in einem Schritt, rückwärts = Original */
var s7 = '<html><head><title>T Wasser</title><style>.w{}/* Wasser */</style></head><body><p class="a" title="Z&uuml;rich Wasser">Wasser &amp; <b>Wasser</b>&nbsp;Wasser</p><script>x="Wasser"</script></body></html>';
var a7 = Q.analysiere(s7), r7a = F.ersetze(a7, F.finde(a7, 'Wasser', { bereich: 'alles' }), 'Meer & mehr', 'Wasser', { bereich: 'alles' });
var p7 = typeof r7a === 'string' ? Q.patch(s7, r7a) : null;
pruefe('C6 alle (alles): ein Patch, rückwärts = Original byte-gleich', !!p7 && Q.wendePatch(r7a, p7, true) === s7 && r7a.indexOf('x="Wasser"') > 0);
var c7 = frisch(s7), z7 = c7.F.panel.z; z7.muster = 'Wasser'; z7.durch = 'Meer'; z7.bereich = 'attribute'; c7.F.panel.ersetzen(true);
pruefe('C6 Panel: Alle ersetzen im Bereich Attribute', c7.st.src.indexOf('title="Z&uuml;rich Meer"') > 0 && c7.st.src.indexOf('Meer &amp; <b>Meer</b>&nbsp;Meer') > 0 && c7.st.src.indexOf('<title>T Wasser</title>') > 0);

/* A3-4: «&amp» ohne Semikolon vor Buchstabe ist im Attribut wörtlicher Text (kein Verweis): jeder Buchstabe ist ein eigener Treffer */
var srcE = '<html><body><p title="x&ampx">x&ampx</p></body></html>', aE = Q.analysiere(srcE);
var lE = F.finde(aE, 'x', { bereich: 'attribute' });
gleich('E1 Attribut x&ampx: Treffer sind die beiden x, nicht «&ampx»', lE.filter(function (h) { return h.art === 'attribut'; }).map(function (h) { return h.wort; }), ['x', 'x']);
gleich('E2 alle ersetzen im Attribut: title="y&ampy"', F.ersetze(aE, lE.filter(function (h) { return h.art === 'attribut'; }), 'y', 'x', { bereich: 'attribute' }), srcE.replace('x&ampx"', 'y&ampy"'));
var rE = F.ersetze(aE, lE, 'y', 'x', { bereich: 'attribute' });
pruefe('E3 alle ersetzen (Text und Attribut): String, Attribut neu geparst = y&ampy', typeof rE === 'string' && Q.analysiere(rE).el.filter(function (n) { return n.tagName === 'p'; })[0].attrs[0].value === 'y&ampy');
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
