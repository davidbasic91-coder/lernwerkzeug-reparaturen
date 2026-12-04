/* test-ho-ablehnungen.js (nacht/ablehnungen): Funktionen, die vorher mit einer Meldung ablehnten, obwohl Word sie ausführt.
   Reine Logik ohne Browser (35o LW.hoBand.rein). Jede Änderung: Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original (sha256).
   AB1 Enter ohne Absatz (td, div, pre, Inline-Hülle, Ende, Anfang)   AB2 Sortieren über tbody-Grenzen, Kopfzeile, waagrecht verbunden
   AB3 Spalten gleich breit mit <col>/<colgroup>/verbundenen Zellen    AB4 Spalte einfügen/löschen mit verbundenen Zellen
   AB5 Tabelle teilen über tbody-Grenzen und senkrecht verbunden       AB6 Frei verschieben bei left/top in mm, %, calc
   AB7 Füllzeichen bei zentrierten und Dezimal-Tabs
   Aufruf: node material-bau/werkzeug/test-ho-ablehnungen.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var T = require('./test-ho-band.js'), Q = T.Q, ctx = T.ctx, sha = T.sha, rueck = T.rueck;
var fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
if (!ctx.LW.hoBand) vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35o-ho-band.js'), 'utf8'), ctx, { filename: '35o-ho-band.js' });
var R = ctx.LW.hoBand.rein;
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function koerper(s) { return s.slice(s.indexOf('<body>') + 6, s.indexOf('</body>')); }
function gut(n, alt, r, soll) {   // r: neue Quelle (oder {src}); soll: erwarteter body; Rückgängig = Original
  var neu = r && r.src !== undefined ? r.src : r;
  if (typeof neu !== 'string') { pruefe(n + ': kein Ergebnis (' + JSON.stringify(r) + ')', false); return null; }
  if (soll != null) gleich(n, koerper(neu), soll);
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
  pruefe(n + ': Datei lässt sich wieder lesen', (function () { try { Q.analysiere(neu); return true; } catch (e) { return false; } })());
  return neu;
}
function doc(b, kopf) { return '<!DOCTYPE html><html><head><title>t</title>' + (kopf || '') + '</head><body>' + b + '</body></html>'; }
function tab(a, tdNr) { var q = qVon(a, 'td', tdNr); return R.tabelle(a, q); }

/* AB1 Enter ohne Absatz */
(function () {
  var H = doc('<table><tr><td>abc def</td></tr></table><div id="d" class="k">nur <b id="x">Te</b>xt<p>p</p></div><pre>a b</pre><section>Ende</section>'), a = Q.analysiere(H);
  var r = R.teileAbsatz(a, qVon(a, 'td'), 0, 3);
  var s = gut('AB1 Zelle: zweiter Teil in neuem <div>', H, r, '<table><tr><td>abc<div> def</div></td></tr></table><div id="d" class="k">nur <b id="x">Te</b>xt<p>p</p></div><pre>a b</pre><section>Ende</section>');
  gleich('AB1 Zelle: Schreibmarke geht im neuen Absatz weiter', s && s.slice(r.stelle, r.stelle + 5), '<div>');
  r = R.teileAbsatz(a, qVon(a, 'b'), 0, 1);
  gut('AB1 Inline-Hülle wird geschlossen und ohne id wieder geöffnet; der Lauf endet vor dem <p>', H, r, '<table><tr><td>abc def</td></tr></table><div id="d" class="k">nur <b id="x">T</b><div><b>e</b>xt</div><p>p</p></div><pre>a b</pre><section>Ende</section>');
  r = R.teileAbsatz(a, qVon(a, 'section'), 0, 4);
  gut('AB1 am Ende: leerer Absatz danach', H, r, '<table><tr><td>abc def</td></tr></table><div id="d" class="k">nur <b id="x">Te</b>xt<p>p</p></div><pre>a b</pre><section>Ende<div><br></div></section>');
  r = R.teileAbsatz(a, qVon(a, 'section'), 0, 0);
  gut('AB1 am Anfang: leerer Absatz davor', H, r, '<table><tr><td>abc def</td></tr></table><div id="d" class="k">nur <b id="x">Te</b>xt<p>p</p></div><pre>a b</pre><section><div><br></div>Ende</section>');
  r = R.teileAbsatz(a, qVon(a, 'pre'), 0, 1);
  gut('AB1 <pre>: Zeilenwechsel', H, r, '<table><tr><td>abc def</td></tr></table><div id="d" class="k">nur <b id="x">Te</b>xt<p>p</p></div><pre>a\n b</pre><section>Ende</section>');
  pruefe('AB1 Meldung «absatz» kommt nicht mehr', !R.istFehler(R.teileAbsatz(a, qVon(a, 'div'), 0, 2)));
})();

/* AB2 Sortieren */
(function () {
  var H = doc('<table><thead><tr><th>Ort</th><th>Zahl</th></tr></thead><tbody><tr><td>Chur</td><td>3</td></tr><tr><td>Aarau</td><td>10</td></tr></tbody><tbody><tr><td>Bern</td><td>2</td></tr></tbody><tfoot><tr><td>Summe</td><td>15</td></tr></tfoot></table>'), a = Q.analysiere(H);
  gut('AB2 über zwei tbody, thead und tfoot bleiben', H, R.sortieren(a, tab(a, 0), false), '<table><thead><tr><th>Ort</th><th>Zahl</th></tr></thead><tbody><tr><td>Aarau</td><td>10</td></tr><tr><td>Bern</td><td>2</td></tr></tbody><tbody><tr><td>Chur</td><td>3</td></tr></tbody><tfoot><tr><td>Summe</td><td>15</td></tr></tfoot></table>');
  gut('AB2 nach Spalte 2 absteigend (numerisch)', H, R.sortieren(a, tab(a, 1), true), '<table><thead><tr><th>Ort</th><th>Zahl</th></tr></thead><tbody><tr><td>Aarau</td><td>10</td></tr><tr><td>Chur</td><td>3</td></tr></tbody><tbody><tr><td>Bern</td><td>2</td></tr></tbody><tfoot><tr><td>Summe</td><td>15</td></tr></tfoot></table>');
  var H2 = doc('<table><tr><th>K</th><th>W</th></tr><tr><td colspan="2">Zwischentitel b</td></tr><tr><td>a</td><td>1</td></tr></table>'), a2 = Q.analysiere(H2);
  gut('AB2 Kopfzeile aus th erkannt, waagrecht verbundene Zeile sortiert mit', H2, R.sortieren(a2, tab(a2, 1), false), '<table><tr><th>K</th><th>W</th></tr><tr><td>a</td><td>1</td></tr><tr><td colspan="2">Zwischentitel b</td></tr></table>');
  var H3 = doc('<table><tr><td rowspan="2">x</td><td>b</td></tr><tr><td>a</td></tr></table>'), a3 = Q.analysiere(H3);
  gleich('AB2 senkrecht verbunden: wie Word abgelehnt (mit Satz zu Zeile/Spalte, abc-C2)', (function (r) { return [r.fehler, /^Sortieren geht hier nicht: Die Zelle in Zeile \d+, Spalte \d+ ist über \d+ Zeilen verbunden/.test(r.satz)]; })(R.sortieren(a3, tab(a3, 1), false)), ['senkrecht', true]);
})();

/* AB3 Spalten gleich breit */
(function () {
  var H = doc('<table><colgroup><col style="width:5em"><col span="2"></colgroup><tr><td>a</td><td>b</td><td>c</td></tr></table>'), a = Q.analysiere(H);
  gut('AB3 <col> mit span bekommen die Breiten', H, R.breiten(a, tab(a, 0)), '<table style="table-layout:fixed;width:100%"><colgroup><col style="width:33.333%"><col span="2" style="width:66.667%"></colgroup><tr><td>a</td><td>b</td><td>c</td></tr></table>');
  var H2 = doc('<table><caption>T</caption><tr><td colspan="2">a</td></tr><tr><td>b</td><td>c</td></tr></table>'), a2 = Q.analysiere(H2);
  gut('AB3 verbundene Zellen ohne <col>: <colgroup> nach caption', H2, R.breiten(a2, tab(a2, 0)), '<table style="table-layout:fixed;width:100%"><caption>T</caption><colgroup><col style="width:50%"><col style="width:50%"></colgroup><tr><td colspan="2">a</td></tr><tr><td>b</td><td>c</td></tr></table>');
  var H3 = doc('<table><colgroup span="3"></colgroup><tr><td>a</td><td>b</td><td>c</td></tr></table>'), a3 = Q.analysiere(H3);
  gut('AB3 <colgroup span> ohne <col>: <col> hinein', H3, R.breiten(a3, tab(a3, 0)), '<table style="table-layout:fixed;width:100%"><colgroup><col style="width:33.333%"><col style="width:33.333%"><col style="width:33.333%"></colgroup><tr><td>a</td><td>b</td><td>c</td></tr></table>');
  var H4 = doc('<table><col style="width:2cm"><tr><td>a</td><td>b</td></tr></table>'), a4 = Q.analysiere(H4);
  gut('AB4a zu wenige <col>: fehlende ergänzt', H4, R.breiten(a4, tab(a4, 0)), '<table style="table-layout:fixed;width:100%"><col style="width:50%"><col style="width:50%"><tr><td>a</td><td>b</td></tr></table>');
})();

/* AB4 Spalte einfügen / löschen mit verbundenen Zellen */
(function () {
  var H = doc('<table><tr><th colspan="2">Kopf</th><th>X</th></tr><tr><td rowspan="2">r</td><td>b</td><td>c</td></tr><tr><td>e</td><td>f</td></tr></table>'), a = Q.analysiere(H);
  gut('AB4 Spalte rechts von «r»: Kopf wird breiter, unter «r» neue Zellen je Zeile', H, R.spalteEin(a, tab(a, 0), 'rechts'), '<table><tr><th colspan="3">Kopf</th><th>X</th></tr><tr><td rowspan="2">r</td><td>&nbsp;</td><td>b</td><td>c</td></tr><tr><td>&nbsp;</td><td>e</td><td>f</td></tr></table>');
  gut('AB4 Spalte links von «c»', H, R.spalteEin(a, tab(a, 2), 'links'), '<table><tr><th colspan="2">Kopf</th><th>&nbsp;</th><th>X</th></tr><tr><td rowspan="2">r</td><td>b</td><td>&nbsp;</td><td>c</td></tr><tr><td>e</td><td>&nbsp;</td><td>f</td></tr></table>');
  gut('AB4 Spalte «b» löschen: Kopf wird schmaler', H, R.spalteWeg(a, tab(a, 1)), '<table><tr><th>Kopf</th><th>X</th></tr><tr><td rowspan="2">r</td><td>c</td></tr><tr><td>f</td></tr></table>');
  gut('AB4 Spalte «r» löschen (senkrecht verbunden)', H, R.spalteWeg(a, tab(a, 0)), '<table><tr><th>Kopf</th><th>X</th></tr><tr><td>b</td><td>c</td></tr><tr><td>e</td><td>f</td></tr></table>');
})();

/* AB5 Tabelle teilen */
(function () {
  var H = doc('<table id="t"><thead><tr><th>K</th><th>W</th></tr></thead><tbody><tr><td rowspan="3">r</td><td>1</td></tr><tr><td>2</td></tr></tbody><tbody><tr><td>3</td></tr></tbody></table>'), a = Q.analysiere(H);
  var t = R.tabelle(a, qVon(a, 'td', 2));
  gut('AB5 teilen bei «2»: verbundene Zelle gekürzt, Rest in der neuen Tabelle, über tbody', H, R.tabelleTeilen(a, t), '<table id="t"><thead><tr><th>K</th><th>W</th></tr></thead><tbody><tr><td>r</td><td>1</td></tr></tbody></table>\n<table><thead><tr><th>K</th><th>W</th></tr></thead><tbody><tr><td rowspan="2">&nbsp;</td><td>2</td></tr></tbody><tbody><tr><td>3</td></tr></tbody></table>');
})();

/* AB6 Frei verschieben bei anderen Einheiten */
(function () {
  var H = doc('<div style="position:absolute;left:20mm;top:10%">x</div><div style="position:relative;left:calc(2cm + 5px);top:1em">y</div>'), a = Q.analysiere(H);
  gut('AB6 mm und %: Verschiebung als calc(… + px)', H, R.verschiebeFrei(a, qVon(a, 'div', 0), 12, -3), '<div style="position:absolute;left:calc(20mm + 12px);top:calc(10% - 3px)">x</div><div style="position:relative;left:calc(2cm + 5px);top:1em">y</div>');
  gut('AB6 calc wird nachgeführt', H, R.verschiebeFrei(a, qVon(a, 'div', 1), -5, 4), '<div style="position:absolute;left:20mm;top:10%">x</div><div style="position:relative;left:2cm;top:calc(1em + 4px)">y</div>');
})();

/* AB7 Füllzeichen bei zentrierten und Dezimal-Tabs */
(function () {
  var H = doc('<p id="z">Name\tDatum 12,50\tEnde</p>'), a = Q.analysiere(H), q = qVon(a, 'p');
  var r = R.tabsSetze(a, q, [{ pos: 6, art: 'm', fuell: '.' }, { pos: 12, art: 'd', fuell: '-' }], ['Name', 'Mitte', 'Betrag 12,50']);
  var s = gut('AB7 zentriert und dezimal mit Füllzeichen', H, r);
  pruefe('AB7 Platzhalter links des zentrierten Texts (halbe Breite)', s && s.indexOf('<span data-lw-tabplatz="Mitte" data-lw-halb="" aria-hidden="true"></span></span>') > 0);
  pruefe('AB7 Platzhalter rechts des zentrierten Texts vor der nächsten Füllung', s && s.indexOf('<span data-lw-tabteil="">Mitte</span></span><span data-lw-tabplatz="Mitte" data-lw-halb=""') > 0);
  pruefe('AB7 Dezimal: Platzhalter = Teil vor dem Komma', s && s.indexOf('<span data-lw-tabplatz="Betrag 12" aria-hidden="true"></span>') > 0);
  pruefe('AB7 Stilblock für den Platzhalter im head', s && /<style data-lw-stil="tabplatz">[^<]*::before\{content:attr\(data-lw-tabplatz\)\}/.test(s));
  var b = s && Q.analysiere(s), l = b && R.tabsLies(b, qVon(b, 'p'));
  gleich('AB7 Teile lesen sich ohne Platzhalter zurück', l && l.segs, ['Name', 'Mitte', 'Betrag 12,50']);
  gleich('AB7 keine Meldung «fuellung» mehr', R.istFehler(R.tabsSetze(a, q, [{ pos: 6, art: 'd', fuell: '_' }], ['a', 'b'])), false);
})();

/* AB8 Zauberstab: sehr grosses Bild wird verkleinert bearbeitet statt abgelehnt (59c, reine Rechnung) */
(function () {
  var c = { console: console, Math: Math }; c.window = c; c.LW = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '59c-zauberstab-bild.js'), 'utf8'), c);
  var g = c.LW.zauberstabBildLogik.arbeitsGroesse(20000, 10000, 100e6);
  pruefe('AB8 200 MP -> höchstens 100 MP, Seitenverhältnis 2:1', g.w * g.h <= 100e6 && g.w * g.h > 99e6 && Math.abs(g.w / g.h - 2) < 0.001 && g.verkleinert.w === 20000);
  gleich('AB8 kleines Bild bleibt', JSON.parse(JSON.stringify(c.LW.zauberstabBildLogik.arbeitsGroesse(400, 200, 100e6))), { w: 400, h: 200, verkleinert: null });
  pruefe('AB8 Meldung «zu gross für den Zauberstab» ist weg', fs.readFileSync(path.join(T.P, 'src', 'js', '59c-zauberstab-bild.js'), 'utf8').indexOf('zu gross für den Zauberstab') < 0);
})();

/* AB9 Zeichenvorlage mit Klassennamen ausserhalb [\w-] (früher stilles return false, 35o zeichenvorlage.setzen) */
(function () {
  var U = R.cssUnescape;
  gleich('AB9 cssUnescape', [U('gr\\:n'), U('\\31 23'), U('blüte'), U('a\\.b')], ['gr:n', '123', 'blüte', 'a.b']);
  var alt = doc('<p>Ein Wort hier</p>', '<style>.gr\\:n{color:green}</style>'), a = Q.analysiere(alt), q = qVon(a, 'p');
  var tk = a.el[q - 1].kinder ? null : null;
  var neu = Q.umschliesse(a, q, 0, 4, 0, 8, 'span', { immer: true, attrs: { 'class': U('gr\\:n') } });
  if (neu && neu.src === undefined && typeof neu !== 'string') neu = null;
  gut('AB9 Klasse «gr:n» um «Wort»', alt, neu, null);
  pruefe('AB9 class-Attribut', /<span class="gr:n">Wort<\/span>/.test(koerper(typeof neu === 'string' ? neu : (neu && neu.src) || '')));
})();
/* AB10 Liste auf teils Liste, teils Absatz (früher 'gemischt') und auf nicht folgende Absätze (früher 'folge') */
(function () {
  var alt = doc('<ul><li>a</li></ul>\n<p>b</p>\n<p>c</p>\n<h2>x</h2>\n<p>d</p>'), a = Q.analysiere(alt);
  var neu = R.liste(a, [qVon(a, 'li'), qVon(a, 'p', 0), qVon(a, 'p', 1), qVon(a, 'p', 2)], 'ol');
  gut('AB10 gemischt -> alles Nummerierung', alt, neu, '<ol><li>a</li></ol>\n<ol><li>b</li>\n<li>c</li></ol>\n<h2>x</h2>\n<ol><li>d</li></ol>');
  var neu2 = R.liste(a, [qVon(a, 'li'), qVon(a, 'p', 0)], 'ul');
  gut('AB10 gemischt gleiche Art: Liste bleibt, Absatz wird Liste', alt, neu2, '<ul><li>a</li></ul>\n<ul><li>b</li></ul>\n<p>c</p>\n<h2>x</h2>\n<p>d</p>');
})();
/* AB11 Gruppieren frei liegender Objekte, die nicht nebeneinander stehen (früher 'folge') */
(function () {
  var alt = doc('<div class="seite"><img src="a.png" style="position:absolute;left:10px;top:10px">\n<p>Text</p>\n<img src="b.png" style="position:absolute;left:90px;top:40px"></div>'), a = Q.analysiere(alt);
  var neu = R.gruppieren(a, [qVon(a, 'img', 0), qVon(a, 'img', 1)]);
  gut('AB11 Gruppe aus zwei freien Bildern', alt, neu, '<div class="seite"><div data-lw-gruppe="1"><img src="a.png" style="position:absolute;left:10px;top:10px"><img src="b.png" style="position:absolute;left:90px;top:40px"></div>\n<p>Text</p>\n</div>');
  var alt2 = doc('<p>a</p><p>b</p><p>c</p>'), a2 = Q.analysiere(alt2);
  gleich('AB11 Absätze im Fluss, nicht nebeneinander: wie Word nicht gruppierbar', R.gruppieren(a2, [qVon(a2, 'p', 0), qVon(a2, 'p', 2)]), { fehler: 'folge' });
})();
/* AB12 (Nr. 7) Sonderzeichen über eine Markierung, die über mehrere Textknoten geht (früher 'bereich'): ersetzt wie Word */
(function () {
  var alt = doc('<p id="p">Alpha <b>Beta <i>Gamma</i> Delta</b> Epsilon <a href="#x">Zeta</a> Eta</p>'), a = Q.analysiere(alt), q = qVon(a, 'p');
  var tk = Q.textknoten(a, q).map(function (t) { return t.wert; });   // ['Alpha ', 'Beta ', 'Gamma', ' Delta', ' Epsilon ', 'Zeta', ' Eta']
  var m = { q: q, i0: 1, o0: 2, i1: 5, o1: 2 };
  gut('AB12 von «Be|ta» bis «Ze|ta»: <b> und <a> behalten ihre Teile, <i> fällt weg', alt, R.setzeZeichen(a, m, '§'), '<p id="p">Alpha <b>Be§</b><a href="#x">ta</a> Eta</p>');
  gut('AB12 innerhalb <b> über <i>: <i> geschlossen und offen', alt, R.setzeZeichen(a, { q: q, i0: 1, o0: 0, i1: 2, o1: 3 }, '–'), '<p id="p">Alpha <b>–<i>ma</i> Delta</b> Epsilon <a href="#x">Zeta</a> Eta</p>');
  gut('AB12 ganze <b> markiert: fällt weg; Zeichen mit & und < werden maskiert', alt, R.setzeZeichen(a, { q: q, i0: 0, o0: 6, i1: 4, o1: 0 }, '<&'), '<p id="p">Alpha &lt;&amp; Epsilon <a href="#x">Zeta</a> Eta</p>');
  pruefe('AB12 Meldung «bereich» kommt nicht mehr', tk.length === 7 && !R.istFehler(R.setzeZeichen(a, m, 'x')));
})();
/* AB13 (Nr. 4) Format ausschalten, wenn eine Grenze in einem Kind der Hülle liegt oder Hüllen verschachtelt sind (früher 'verschachtelt'): wie Word */
(function () {
  var alt = doc('<p>Al<b>pha <i id="k">Beta Gamma</i> Delta</b> Eps</p>'), a = Q.analysiere(alt), q = qVon(a, 'p');
  // Textknoten: 'Al', 'pha ', 'Beta Gamma', ' Delta', ' Eps'
  gut('AB13 Fett aus «ta Gam» (Grenzen im <i>): <i> wird geteilt, id nur am ersten Teil', alt, Q.entferneHuelle(a, q, 2, 2, 2, 7, ['b', 'strong']),
    '<p>Al<b>pha <i id="k">Be</i></b><i>ta Ga</i><b><i>mma</i> Delta</b> Eps</p>');
  gut('AB13 Fett aus von «pha» bis «Be|ta»: Grenze rechts im <i>', alt, Q.entferneHuelle(a, q, 1, 0, 2, 2, ['b', 'strong']),
    '<p>Alpha <i id="k">Be</i><b><i>ta Gamma</i> Delta</b> Eps</p>');
  var alt2 = doc('<p>A <strong>B <b>C D</b> E</strong> F</p>'), a2 = Q.analysiere(alt2), q2 = qVon(a2, 'p');
  // 'A ', 'B ', 'C D', ' E', ' F'
  gut('AB13 verschachtelt <strong><b>: «C D» ganz entfettet', alt2, Q.entferneHuelle(a2, q2, 2, 0, 2, 3, ['b', 'strong']), '<p>A <strong>B </strong>C D<strong> E</strong> F</p>');
  gut('AB13 verschachtelt, Teil: «D E»', alt2, Q.entferneHuelle(a2, q2, 2, 2, 3, 2, ['b', 'strong']), '<p>A <strong>B <b>C </b></strong>D E F</p>');
  pruefe('AB13 über R.formatiere (Band «Fett» als Schalter)', typeof R.formatiere(a, { q: q, i0: 2, o0: 2, i1: 2, o1: 7 }, 'fett') === 'string');
})();
/* AB14 (Nr. 31) Tabstopp mit Schreibmarke in <a> in <b> (früher 'art'): beide Hüllen am Tab geschlossen, danach ohne id wieder geöffnet */
(function () {
  var alt = doc('<p>Vor <b id="f">fett <a href="#z">Link text</a></b> nach</p>'), a = Q.analysiere(alt), q = qVon(a, 'p'), qa = qVon(a, 'a');
  var neu = gut('AB14 Tab in <a> in <b>', alt, R.tabEinfuegen(a, { q: qa, i0: 0, o0: 4, i1: 0, o1: 4 }, { pos: 4, art: 'l', fuell: '' }));
  gleich('AB14 Teile', neu && R.tabsLies(Q.analysiere(neu), q).segs, ['Vor <b id="f">fett <a href="#z">Link</a></b>', '<b><a href="#z"> text</a></b> nach']);
})();
/* AB15 (Nr. 40) Umfluss passend bei Bildadresse mit Leerzeichen, Klammern, Anführungszeichen (früher 'art') */
(function () {
  var alt = doc('<p>T<img src="Bild (1) &quot;neu&quot;.png" alt="x">t</p><p><img alt="ohne"></p>'), a = Q.analysiere(alt);
  var neu = gut('AB15 src mit Leerzeichen/Klammern/"', alt, R.umflussKontur(a, qVon(a, 'img', 0)));
  var b = neu && Q.analysiere(neu);
  pruefe('AB15 Wert im style lesbar als CSS-Zeichenkette', b && R.stilWert(b, qVon(b, 'img', 0), 'shape-outside') === 'url("Bild (1) \\"neu\\".png")');
  var neu2 = gut('AB15 Bild ohne src: Rand', alt, R.umflussKontur(a, qVon(a, 'img', 1)));
  pruefe('AB15 ohne src: border-box', neu2 && /shape-outside: ?border-box/.test(neu2));
})();
/* AB16 (Nr. 44) Verankern, wenn das Objekt nicht in einem Absatz steht (früher 'anker') */
(function () {
  var alt = doc('<section class="page"><p>Text</p><img src="a.png" style="float:left;position:absolute;left:5px"><p>mehr</p></section>'), a = Q.analysiere(alt), qi = qVon(a, 'img');
  gut('AB16 über dem Text: eigene Zeile an seiner Stelle', alt, R.ankerUeber(a, qi), '<section class="page"><p>Text</p><img src="a.png" style="display:block"><p>mehr</p></section>');
  gut('AB16 an Absatz: bezogen auf die Seite', alt, R.ankerEigen(a, qi), '<section class="page" style="position:relative"><p>Text</p><img src="a.png" style="position:absolute;left:5px;top:0"><p>mehr</p></section>');
})();
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
if (require.main === module) process.exit(fehler ? 1 : 0);
module.exports = { fehler: fehler };
