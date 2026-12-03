/* test-ho-quelle.js: LW.hoQuelle (src/js/35b-ho-quelle.js), Etappe 1 «Quelle» (BAUPLAN Task 1.1, Fassung 2), reine Logik ohne Browser.
   Teil A: die 22 Fälle aus Fassung 1, an die neuen Namen angepasst (ersetzeTexte -> ersetzeText, ohneStempel nur noch als Prüfhilfe hier).
   Teil B: die fehlenden Fälle aus dem Prüfbericht (Liste BAUPLAN Task 1.1 Step 1) und die neuen Schnittstellen (rohtext, ersetzeBereich,
   suche, patch/wendePatch, ausschnitt, verschiebe). Musterdateien: material-bau/werkzeug/ho-proben/ (selbst geschrieben, keine Inhalte von David).
   Aufruf: node material-bau/werkzeug/test-ho-quelle.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {}; vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), ctx);
var Q = ctx.LW.hoQuelle;
function probe(n) { return fs.readFileSync(path.join(__dirname, 'ho-proben', n), 'utf8'); }
var PR = 'k7x2';
function ohneStempel(h) { return String(h).replace(new RegExp(' data-lw-q-' + PR + '="\\d+"', 'g'), ''); }   // nur Prüfhilfe (M4)
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function nurStelle(n, alt, neu, s, eAlt) {   // Bytes ausserhalb [s, eAlt) unverändert
  var aus = Q.ausserhalb(alt, neu), vor = Buffer.byteLength(alt.slice(0, s)), hin = Buffer.byteLength(alt.slice(eAlt));
  pruefe(n + ' (vorne ' + aus.vorne + '/' + vor + ', hinten ' + aus.hinten + '/' + hin + ')', aus.vorne >= vor && aus.hinten >= hin);
}

/* ================= Teil A: 22 Fälle aus Fassung 1 ================= */
// A1 Stempel umkehrbar (10)
['a-lernpfad.html', 'b-skriptseiten.html', 'c-feste-seiten.html', 'e-fliess.html', 'rand.html'].forEach(function (n) {
  var s = probe(n), a = Q.analysiere(s);
  gleich(n + ': ohne Stempel = Original', ohneStempel(Q.stempel(a, PR)), s);
  pruefe(n + ': Kennungen vergeben', a.el.length > 3);
});
// A2 Text ändern: nur der geänderte Abschnitt, Entität bleibt (Text kommt dekodiert aus dem Rahmen)
var s = '<p>Alt &amp; gut <b>fett</b> ä</p>', a = Q.analysiere(s), q = qVon(a, 'p');
gleich('A2 Entität bleibt, nur erstes Wort neu', Q.ersetzeText(a, q, 0, 'Alt & gut ', 'Neu & gut '), '<p>Neu &amp; gut <b>fett</b> ä</p>');
// A3 statt «Aufbau anders -> null»: falscher Vorher-Text -> Abbruch (K1/K2: kein Rückfall)
gleich('A3 Vorher passt nicht -> fehler skript', Q.ersetzeText(a, q, 0, 'Anders ', 'x'), { fehler: 'skript' });
// A4 Attribute (3)
var t = '<div class="a" data-x=\'1\' hidden>t</div>', b = Q.analysiere(t), d = qVon(b, 'div');
gleich('A4 Attribut ändern', Q.setzeAttribut(b, d, 'class', 'a b'), '<div class="a b" data-x=\'1\' hidden>t</div>');
gleich('A4 Attribut neu', Q.setzeAttribut(b, d, 'title', 'Ä"x'), '<div class="a" data-x=\'1\' hidden title="Ä&quot;x">t</div>');
gleich('A4 Attribut weg', Q.setzeAttribut(b, d, 'data-x', null), '<div class="a" hidden>t</div>');
// A5 p ohne Ende: Zeilenumbruch bleibt
var u = '<div><p>eins\n<p>zwei\n</div>', c = Q.analysiere(u), p1 = qVon(c, 'p');
gleich('A5 implizites Ende', Q.ersetzeInnen(c, p1, 'EINS'), '<div><p>EINS\n<p>zwei\n</div>');
// A6 Emoji vor der Stelle verschiebt nichts
var v = '<p>😀</p><p>x</p>', e = Q.analysiere(v);
gleich('A6 Emoji', Q.ersetzeInnen(e, 2, 'y'), '<p>😀</p><p>y</p>');
// A7 Byte-Bilanz auf der Lernpfad-Probe (2)
var L = probe('a-lernpfad.html'), la = Q.analysiere(L), h2 = qVon(la, 'h2');
var L2 = Q.ersetzeInnen(la, h2, 'Neuer Titel äöü'), aus = Q.ausserhalb(L, L2);
var i0 = L.indexOf('>', L.indexOf('<h2')) + 1, i1 = L.indexOf('</h2>');
pruefe('A7 vorne unverändert bis zum Titel', aus.vorne >= Buffer.byteLength(L.slice(0, i0)));
pruefe('A7 hinten unverändert ab </h2>', aus.hinten >= Buffer.byteLength(L.slice(i1)));
// A8 Herkunft: Text aus Attribut
var w = '<section data-title="Kapitel Eins"><p>x</p></section>', f = Q.analysiere(w);
gleich('A8 Herkunft Attribut', Q.sucheText(f, 'Kapitel Eins').map(function (h) { return h.art + ':' + (h.name || ''); }), ['attribut:data-title']);
// A9 entfernen, einfügen (2)
gleich('A9 entfernen', Q.entferne(e, 2), '<p>😀</p>');
gleich('A9 einfügen nach', Q.fuegeEin(e, 1, '<hr>', 'nach'), '<p>😀</p><hr><p>x</p>');
var teilA = ok + fehler;

/* ================= Teil B: fehlende Fälle aus dem Prüfbericht ================= */
// B1 Entität bleibt im Knoten (M1): &auml; ausserhalb der Änderung bleibt, U+00A0 und &nbsp; bleiben wörtlich
var s1 = '<p>Gr&uuml;sse &auml; x&nbsp;y Ende</p>', a1 = Q.analysiere(s1);
gleich('B1 nur «Ende» ersetzt', Q.ersetzeText(a1, 1, 0, 'Grüsse ä x y Ende', 'Grüsse ä x y Schluss'), '<p>Gr&uuml;sse &auml; x&nbsp;y Schluss</p>');
gleich('B1 Einfügen neben Entität', Q.ersetzeText(a1, 1, 0, 'Grüsse ä x y Ende', 'Grüsse äh x y Ende'), '<p>Gr&uuml;sse &auml;h x&nbsp;y Ende</p>');
gleich('B1 neue Zeichen & < und U+00A0 sicher', Q.ersetzeText(a1, 1, 0, 'Grüsse ä x y Ende', 'Grüsse ä x y <&> Ende'), '<p>Gr&uuml;sse &auml; x&nbsp;y &lt;&amp;> Ende</p>');
gleich('B1 geänderte Entität selbst wird neu geschrieben', Q.ersetzeText(a1, 1, 0, 'Grüsse ä x y Ende', 'Grüsse ö x y Ende'), '<p>Gr&uuml;sse ö x&nbsp;y Ende</p>');
// B2 Skript-Text -> fehler 'skript' (K1): Quelle «0», Rahmen zeigt «5»
var st = probe('skript-text.html'), sa = Q.analysiere(st), nr = qVon(sa, 'span', 0);
gleich('B2 Skript-Text wird nicht gespeichert', Q.ersetzeText(sa, nr, 0, '5', '6'), { fehler: 'skript' });
gleich('B2 Quellwert geht', Q.ersetzeText(sa, nr, 0, '0', '6').indexOf('<span class="nr">6</span>') > 0, true);
gleich('B2 Textknoten, den die Quelle nicht hat', Q.ersetzeText(sa, nr, 5, 'x', 'y'), { fehler: 'skript' });
// B3 Geteilte Tabelle löscht nie Zeilen (K2): Text in Zeile 1 ändern, alle 4 Zeilen bleiben, kein automatischer Rückfall
var tg = probe('tabelle-geteilt.html'), ta = Q.analysiere(tg), td1 = qVon(ta, 'td', 0), tg2 = Q.ersetzeText(ta, td1, 0, '1', 'eins');
gleich('B3 vier Zeilen bleiben', (tg2.match(/<tr>/g) || []).length, 4);
gleich('B3 nur die Zelle', tg2, tg.replace('<td>1</td>', '<td>eins</td>'));
pruefe('B3 keine Rückfall-Funktion aus Rahmen-HTML', typeof Q.ersetzeTexte === 'undefined' && typeof Q.aufbau === 'undefined');
// B4 Formatierungs-Klon eindeutig (M2)
var kl = '<p><b>x<p>y</b>z</p>', ka = Q.analysiere(kl), starts = ka.el.map(function (n) { return n.sourceCodeLocation.startOffset; });
gleich('B4 jede Startposition nur einmal', starts.length, new Set(starts).size);
gleich('B4 Stempel ohne doppelte Kennung', (Q.stempel(ka, PR).match(/data-lw-q-/g) || []).length, ka.el.length);
// B5 vorhandenes data-lw-q und Muster im Text bleiben (M4)
var r = probe('rand.html'), ra = Q.analysiere(r), rs = Q.stempel(ra, PR);
pruefe('B5 vorhandenes data-lw-q="3" bleibt', rs.indexOf('<p data-lw-q-' + PR + '="') >= 0 && rs.indexOf(' data-lw-q="3">Vorhandene') > 0);
pruefe('B5 Muster im Text bleibt', rs.indexOf('<p data-lw-q-' + PR) >= 0 && rs.indexOf('data-lw-q="7" steht hier als Text') > 0);
pruefe('B5 kein Stempel in script/style/template-Inhalt', !/<script[^>]*data-lw-q-|<style[^>]*data-lw-q-|<template[^>]*>[^]*data-lw-q-[^]*<\/template>/.test(rs.replace(/<\/template>[^]*$/, '</template>')));
pruefe('B5 Präfix geprüft', (function () { try { Q.stempel(ra, 'x"y'); return false; } catch (x) { return true; } })());
pruefe('B5 keine ohneStempel-Funktion für die Quelle', typeof Q.ohneStempel === 'undefined');
// B6 CRLF und BOM (M1)
var cr = probe('crlf.html'), ca = Q.analysiere(cr), cp = qVon(ca, 'p', 0), cr2 = Q.ersetzeText(ca, cp, 0, 'Zeile eins\nZeile zwei & drei', 'Zeile eins\nZeile 2 & drei');
gleich('B6 CRLF bleibt, nur «zwei» -> «2»', cr2, cr.replace('Zeile zwei &amp;', 'Zeile 2 &amp;'));
var cr3 = Q.ersetzeText(ca, cp, 0, 'Zeile eins\nZeile zwei & drei', 'Zeile eins\nneu\nZeile zwei & drei');
pruefe('B6 neue Zeile in CRLF-Datei wird CRLF', cr3.indexOf('Zeile eins\r\nneu\r\nZeile zwei') > 0 && cr3.split('\r\n').length === cr.split('\r\n').length + 1 && !/[^\r]\n/.test(cr3));
var bo = probe('bom.html'), ba = Q.analysiere(bo), bh = qVon(ba, 'h2'), bo2 = Q.ersetzeText(ba, bh, 0, 'Mit BOM', 'Mit Bom');
pruefe('B6 BOM bleibt vorne', bo2.charCodeAt(0) === 0xFEFF && bo2 === bo.replace('Mit BOM', 'Mit Bom'));
gleich('B6 BOM: Stempel umkehrbar', ohneStempel(Q.stempel(ba, PR)), bo);
// B7 Rohtext-Elemente (M5)
['script', 'style', 'xmp', 'noscript', 'iframe'].forEach(function (tag) {
  var q7 = qVon(ra, tag), tk = Q.textknoten(ra, q7);
  if (tag === 'script' || tag === 'style') gleich('B7 ' + tag + ': keine Textknoten (Brücken-Regel)', tk.length, 0);
  else gleich('B7 ' + tag + ': fehler rohtext', Q.ersetzeText(ra, q7, 0, tk[0].wert, 'x'), { fehler: 'rohtext' });
});
var pl = Q.analysiere('<p>a</p><plaintext><b>roh'), plq = qVon(pl, 'plaintext');
gleich('B7 plaintext: fehler rohtext', Q.ersetzeText(pl, plq, 0, '<b>roh', 'x'), { fehler: 'rohtext' });
var ne = Q.analysiere('<noembed>a<b></noembed><noframes>c</noframes>');
gleich('B7 noembed: fehler rohtext', Q.ersetzeText(ne, qVon(ne, 'noembed'), 0, 'a<b>', 'x'), { fehler: 'rohtext' });
gleich('B7 noframes: fehler rohtext', Q.ersetzeText(ne, qVon(ne, 'noframes'), 0, 'c', 'x'), { fehler: 'rohtext' });
var sk = Q.rohtext(ra, qVon(ra, 'script'));
gleich('B7 rohtext script = wörtlich', sk.text, "var s = '<b>nicht</b> & echt'; if (s.length < 3) {}");
// B8 Void und selbstschliessend (M5)
gleich('B8 img: ersetzeInnen -> void', Q.ersetzeInnen(ra, qVon(ra, 'img'), 'x'), { fehler: 'void' });
gleich('B8 br/: fuegeEin anfang -> void', Q.fuegeEin(ra, qVon(ra, 'br'), 'x', 'anfang'), { fehler: 'void' });
gleich('B8 hr: fuegeEin ende -> void', Q.fuegeEin(ra, qVon(ra, 'hr'), 'x', 'ende'), { fehler: 'void' });
gleich('B8 svg rect/: ersetzeInnen -> void', Q.ersetzeInnen(ra, qVon(ra, 'rect'), 'x'), { fehler: 'void' });
pruefe('B8 img: vor/nach geht', Q.fuegeEin(ra, qVon(ra, 'img'), '<b>n</b>', 'nach').indexOf('alt="A"><b>n</b>') > 0);
// B9 setzeAttribut: Quellname und Anführungszeichen bleiben (M5)
var pAttr = 1 + ra.el.findIndex(function (n) { return n.attrs.some(function (x) { return x.name === 'data-x'; }); });
var rq = qVon(ra, 'rect'), sv = qVon(ra, 'svg');
gleich('B9 CLASS bleibt gross, einfache Anführungszeichen bleiben', Q.setzeAttribut(ra, rq, 'class', 'neu'), r.replace("CLASS='r'", "CLASS='neu'"));
gleich('B9 viewBox bleibt viewBox', Q.setzeAttribut(ra, sv, 'viewBox', '0 0 20 20'), r.replace('viewBox="0 0 10 10"', 'viewBox="0 0 20 20"'));
gleich('B9 \'…\' mit Apostroph im Wert', Q.setzeAttribut(ra, pAttr, 'data-x', "it's"), r.replace("data-x='einfach'", "data-x='it&#39;s'"));
var aq = qVon(ra, 'a');
gleich('B9 <a href=x/>: Wert ersetzt, ohne Anführungszeichen', Q.setzeAttribut(ra, aq, 'href', 'y.html'), r.replace('<a href=x/>', '<a href=y.html>'));
gleich('B9 <a href=x/>: neues Attribut nach dem Wert', Q.setzeAttribut(ra, aq, 'title', 'T'), r.replace('<a href=x/>', '<a href=x/ title="T">'));
gleich('B9 unquoted -> Wert mit Leerzeichen bekommt "', Q.setzeAttribut(ra, rq, 'x', '1 2'), r.replace(' x=1 ', ' x="1 2" '));
gleich('B9 ohne Wert (hidden) -> mit Wert', Q.setzeAttribut(ra, pAttr, 'hidden', 'ja'), r.replace('pelt" hidden>', 'pelt" hidden="ja">'));
gleich('B9 br/: neues Attribut vor «/»', Q.setzeAttribut(ra, qVon(ra, 'br'), 'class', 'k'), r.replace('<br/>', '<br class="k"/>'));
// B10 <pre>/<textarea> mit Zeilenumbruch am Anfang
var pq = qVon(ra, 'pre'), ptk = Q.textknoten(ra, pq)[0];
gleich('B10 pre: Wert ohne ersten Umbruch', ptk.wert, 'erste Zeile im pre');
gleich('B10 pre: Umbruch am Anfang bleibt', Q.ersetzeText(ra, pq, 0, 'erste Zeile im pre', 'erste Zeile im PRE'), r.replace('im pre</pre>', 'im PRE</pre>'));
var txq = qVon(ra, 'textarea');
gleich('B10 textarea: Umbruch am Anfang bleibt', Q.ersetzeText(ra, txq, 0, 'Text im Feld', 'Neu im Feld'), r.replace('<textarea>\nText', '<textarea>\nNeu'));
// B11 Mehrfachänderungen + Rückgängig = Ursprung byte-gleich (M13)
(function () {
  var src = probe('e-fliess.html'), stapel = [], cur = src, x;
  function schritt(neu) { if (typeof neu !== 'string') throw new Error(JSON.stringify(neu)); stapel.push(Q.patch(cur, neu)); cur = neu; }
  x = Q.analysiere(cur); schritt(Q.ersetzeText(x, qVon(x, 'b'), 0, 'fett', 'FETT & mehr'));
  x = Q.analysiere(cur); schritt(Q.setzeAttribut(x, qVon(x, 'a'), 'href', '#neu'));
  x = Q.analysiere(cur); schritt(Q.entferne(x, qVon(x, 'i')));
  x = Q.analysiere(cur); schritt(Q.fuegeEin(x, qVon(x, 'h1'), '<p class="neu">Neu</p>', 'nach'));
  x = Q.analysiere(cur); schritt(Q.verschiebe(x, qVon(x, 'p', 3), qVon(x, 'h1'), 'vor'));
  var zurueck = cur; for (var k = stapel.length - 1; k >= 0; k--) zurueck = Q.wendePatch(zurueck, stapel[k], true);
  gleich('B11 fünf Schritte zurück = Ursprung', zurueck, src);
  var vor = src; stapel.forEach(function (p) { vor = Q.wendePatch(vor, p, false); });
  gleich('B11 und wieder vorwärts = Endstand', vor, cur);
  gleich('B11 Patch passt nicht -> fehler patch', Q.wendePatch('ganz anders', stapel[0], false), { fehler: 'patch' });
})();
// B12 verschiebe, ausschnitt (M6)
var vs = '<ul><li>a</li><li>b</li><li>c</li></ul>', vsa = Q.analysiere(vs);
gleich('B12 ausschnitt', Q.ausschnitt(vsa, 3), '<li>b</li>');
gleich('B12 verschiebe nach hinten', Q.verschiebe(vsa, 2, 4, 'nach'), '<ul><li>b</li><li>c</li><li>a</li></ul>');
gleich('B12 verschiebe nach vorne', Q.verschiebe(vsa, 4, 2, 'vor'), '<ul><li>c</li><li>a</li><li>b</li></ul>');
gleich('B12 verschiebe in sich selbst -> fehler ziel', Q.verschiebe(Q.analysiere('<div><p>x</p></div>'), 1, 2, 'nach'), { fehler: 'ziel' });
gleich('B12 verschiebe ans Ende eines anderen', Q.verschiebe(vsa, 2, 1, 'ende'), '<ul><li>b</li><li>c</li><li>a</li></ul>');
// B13 ersetzeBereich, rohtext style (Task 4.2)
var sq = qVon(ra, 'style'), sr = Q.rohtext(ra, sq), i7 = sr.text.indexOf('red');
gleich('B13 rohtext style: Positionen in src', r.slice(sr.s, sr.e), sr.text);
gleich('B13 ersetzeBereich nur die Regel', Q.ersetzeBereich(ra, sr.s + i7, sr.s + i7 + 3, 'blue'), r.replace('color: red', 'color: blue'));
gleich('B13 ersetzeBereich ausserhalb -> fehler', Q.ersetzeBereich(ra, 5, 2, 'x'), { fehler: 'bereich' });
gleich('B13 rohtext auf p -> fehler art', Q.rohtext(ra, qVon(ra, 'p')), { fehler: 'art' });
// B14 suche (Task 4.4): Entität findet «&», U+00A0, Umlaute, Arten
function arten(h) { return h.map(function (x) { return x.art; }); }
var su = Q.suche(ra, '&', { nurText: true });
pruefe('B14 «&» findet &amp; im Text (ganze Entität)', su.length >= 2 && su.every(function (x) { return r.slice(x.s, x.e) === '&amp;' && x.art === 'text'; }));
var su2 = Q.suche(ra, 'ü', { nurText: true, gross: true }).map(function (x) { return r.slice(x.s, x.e); });
gleich('B14 Umlaute: wörtlich und als Entität', su2, ['ü', '&#252;', '&#x00FC;']);
var su3 = Q.suche(ra, 'a b', { nurText: true, gross: true });
gleich('B14 Leerzeichen trifft U+00A0', su3.map(function (x) { return r.slice(x.s, x.e); }), ['a b']);
gleich('B14 Gross/Klein', Q.suche(ra, 'ZELLE', { nurText: true, gross: true }).length + ':' + Q.suche(ra, 'ZELLE', { nurText: true }).length, '0:1');
gleich('B14 ganzes Wort', Q.suche(ra, 'Zeil', { nurText: true, ganzesWort: true }).length + ':' + Q.suche(ra, 'Zeil', { nurText: true }).length + ':' + Q.suche(ra, 'Zeile', { nurText: true, ganzesWort: true }).length, '0:1:1');
gleich('B14 Arten', arten(Q.suche(ra, 'band', {})), ['css', 'css']);
gleich('B14 Attribut mit Entität', Q.suche(ra, 'dop"pelt', { bereich: 'attribute' }).map(function (x) { return x.art + ':' + r.slice(x.s, x.e); }), ['attribut:dop&quot;pelt']);
var co = Q.suche(ra, 'nicht', {});
pruefe('B14 Skript-Inhalt = code, nicht text', co.length === 1 && co[0].art === 'code' && co[0].q === qVon(ra, 'script'));
gleich('B14 nurText findet keinen Skript-Text', Q.suche(ra, 'nicht', { nurText: true }).length, 0);
var ers = Q.suche(ra, 'Zelle', { nurText: true })[0];
gleich('B14 Ersetzen über ersetzeBereich: nur die Treffer-Bytes', Q.ersetzeBereich(ra, ers.s, ers.e, 'Feld'), r.replace('<td>Zelle', '<td>Feld'));
gleich('B14 q eines Text-Treffers = Element', ra.el[ers.q - 1].tagName, 'td');
// B15 textknoten-Regel und Fehlermeldung ohne parse5
gleich('B15 textknoten ohne template-Inhalt', Q.textknoten(ra, qVon(ra, 'template')).length, 0);
var tp = Q.analysiere('<p>a<b>b</b>c<script>x</script>d</p>');
gleich('B15 textknoten in Dokumentreihenfolge, ohne script', Q.textknoten(tp, 1).map(function (k) { return k.wert; }), ['a', 'b', 'c', 'd']);
(function () {
  var c2 = { console: console }; c2.window = c2; vm.createContext(c2); c2.LW = {};
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), c2);
  var m = ''; try { c2.LW.hoQuelle.analysiere('<p>x</p>'); } catch (x) { m = x.message; }
  gleich('B15 Meldung ohne parse5', m, 'parse5 fehlt (lib/parse5.js)');
})();
// B16 sucheText: Leerraum und U+00A0 vereinheitlicht, gleiche Mindestlänge
var sx = Q.analysiere('<p title="ab">Kapitel  Eins</p><p>ab cd</p>');
gleich('B16 U+00A0 und Leerraum', Q.sucheText(sx, 'Kapitel Eins').map(function (h) { return h.art; }), ['text']);
gleich('B16 Mindestlänge auch für Text', Q.sucheText(sx, 'ab').map(function (h) { return h.art; }), ['attribut']);

// B17 Befunde aus dem Zufallstest: HTML-Leerraum ist nicht JS-\\s, Attributname mit «=», offenes Rohtext-Element am Dateiende
var nb = Q.analysiere('<p a\u00A0b="1" =c="2">x</p>');
gleich('B17 U+00A0 gehört zum Attributnamen', Q.setzeAttribut(nb, 1, 'a\u00A0b', '9'), '<p a\u00A0b="9" =c="2">x</p>');
gleich('B17 Attributname beginnt mit =', Q.setzeAttribut(nb, 1, '=c', '8'), '<p a\u00A0b="1" =c="8">x</p>');
var ot = Q.analysiere('<p>a</p><title>offen <b>bis zum Ende'), otq = qVon(ot, 'title');
gleich('B17 offener title: ausschnitt bis Dateiende', Q.ausschnitt(ot, otq), '<title>offen <b>bis zum Ende');
gleich('B17 offener title: einfügen danach am Ende', Q.fuegeEin(ot, otq, 'X', 'nach'), '<p>a</p><title>offen <b>bis zum Ende' + 'X');
var oe = Q.analysiere('<p>eins\u00A0\n<p>zwei');
gleich('B17 implizites Ende: U+00A0 ist Inhalt, nur Leerraum danach bleibt', Q.ersetzeInnen(oe, 1, 'E'), '<p>E\n<p>zwei');

var ja = Q.analysiere('<p><< &am x</p>');
gleich('B17 rohes < vor neuem Buchstaben wird mit geschrieben', Q.ersetzeText(ja, 1, 0, '<< &am x', '<a< &am x'), '<p>&lt;a&lt; &am x</p>');   // beide Nachbaratome neu geschrieben
gleich('B17 rohes & vor neuem «p;» wird mit geschrieben', Q.ersetzeText(ja, 1, 0, '<< &am x', '<< &amp; x'), '<p><< &amp;amp; x</p>');
gleich('B17 Löschen zwischen & und Buchstaben bildet keine Entität', Q.ersetzeText(Q.analysiere('<p>&amX;</p>'), 1, 0, '&amX;', '&am;'), '<p>&amp;am;</p>');
var pr = Q.analysiere('<pre>abc</pre><pre>\nxyz</pre>');
gleich('B17 pre: neuer Umbruch am Anfang braucht einen mehr', Q.ersetzeText(pr, 1, 0, 'abc', '\nabc'), '<pre>\n\nabc</pre><pre>\nxyz</pre>');
gleich('B17 pre mit verschlucktem Umbruch: einer genügt', Q.ersetzeText(pr, 2, 0, 'xyz', '\nxyz'), '<pre>abc</pre><pre>\n\nxyz</pre>');

var oh = Q.analysiere('<html><head></head>\n&lt;ä\n<p>x</p></html>'), ohq = qVon(oh, 'html'), ohk = Q.textknoten(oh, ohq).filter(function (k) { return k.wert === '<ä\n'; })[0];
gleich('B17 unsichere Position (Text nach </head> ohne <body>) -> fehler ort', Q.ersetzeText(oh, ohq, ohk.i, '<ä\n', '<ö\n'), { fehler: 'ort' });

/* Leitung 03.12.: Text mit Eltern head/html nur als Leerraum annehmen, sonst { fehler: 'aufbau' } (neu geparst wandert er in den body) */
var hs = '<!DOCTYPE html>\n<html>\n<head>\n<title>T</title>\n</head>\n<body>\n<p>x</p>\n</body>\n</html>\n', ha = Q.analysiere(hs);
var hq = ha.el.map(function (n) { return n.tagName; }).indexOf('head') + 1, htq = ha.el.map(function (n) { return n.tagName; }).indexOf('html') + 1;
var hk = Q.textknoten(ha, hq).filter(function (t) { return t.wert === '\n'; })[0];
gleich('B18 Leerraum im <head> mit Text -> fehler aufbau', Q.ersetzeText(ha, hq, hk.i, '\n', '\nX'), { fehler: 'aufbau' });
var hNeu = Q.ersetzeText(ha, hq, hk.i, '\n', '\n  ');
pruefe('B18 Leerraum im <head> bleibt Leerraum: erlaubt, title bleibt im head', typeof hNeu === 'string' && /<head>\n  <title>/.test(hNeu) && Q.analysiere(hNeu).el.filter(function (n) { return n.tagName === 'title'; })[0].parentNode.tagName === 'head');
function textUnter(n, aus) { (n.childNodes || []).forEach(function (k) { if (k.nodeName === '#text') aus.push(k); else textUnter(k, aus); }); return aus; }
var direkt = textUnter(ha.doc, []).filter(function (k) { return /^(head|html)$/.test(k.parentNode.tagName); }).map(function (k) { return k.sourceCodeLocation.startOffset; });
var angenommen = Q.textknoten(ha, htq).filter(function (t) { return direkt.indexOf(t.s) >= 0 && typeof Q.ersetzeText(ha, htq, t.i, t.wert, t.wert + 'X') === 'string'; });
gleich('B18 Prüfmenge: 3 Leerraum-Knoten direkt unter head (2) und html (1)', direkt.length, 3);
gleich('B18 kein Textknoten direkt unter html/head nimmt sichtbaren Text an', angenommen.length, 0);
var bodyP = ha.el.map(function (n) { return n.tagName; }).indexOf('p') + 1;
pruefe('B18 normaler Text im body bleibt erlaubt', typeof Q.ersetzeText(ha, bodyP, 0, 'x', 'xX') === 'string');

console.log('Teil A (Fassung 1): ' + teilA + ' Prüfungen, Teil B: ' + (ok + fehler - teilA) + ' Prüfungen');
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
