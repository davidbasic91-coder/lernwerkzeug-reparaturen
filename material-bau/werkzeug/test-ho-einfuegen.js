/* test-ho-einfuegen.js: «Einfügen» (src/js/35k-ho-einfuegen.js), BAUPLAN Task 4.3, reine Logik mit echtem LW.hoQuelle, ohne Browser.
   Geprüft: HTML je Art, Klassenvorschlag vom Nachbarn gleicher Art, Prüfung von HTML aus der Zwischenablage (parse5), Einfügen ändert die Quelle
   genau um den neuen Ausschnitt (vor/nach/anfang/ende, Zeilenende der Datei), Void-Elemente nur vor/nach, neue Stelle zeigt auf das neue Element.
   Aufruf: node material-bau/werkzeug/test-ho-einfuegen.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function probe(n) { return fs.readFileSync(path.join(__dirname, 'ho-proben', n), 'utf8'); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = { ui: {} };
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35k-ho-einfuegen.js'), 'utf8'), ctx, { filename: '35k-ho-einfuegen.js' });
var K = ctx.LW.hoEinfuegen, Q = ctx.LW.hoQuelle;
pruefe('Schnittstelle', !!(K && K.html && K.vorschlag && K.pruefeHtml && K.setze));

/* A: HTML je Art */
gleich('A1 Absatz mit Klasse', K.html('p', { klasse: 'ww-p' }), '<p class="ww-p">Neuer Absatz</p>');
gleich('A1 Überschrift ohne Klasse', K.html('h3'), '<h3>Neue Überschrift</h3>');
gleich('A1 Liste', K.html('ul', { klasse: ' a  b ' }), '<ul class="a b"><li>Punkt</li></ul>');
gleich('A1 Trennlinie', K.html('hr'), '<hr>');
gleich('A1 Tabelle 2×3', K.html('table', { zeilen: 2, spalten: 3 }), '<table><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></table>');
gleich('A1 Bild mit data: und Alternativtext, Anführungszeichen maskiert', K.html('img', { src: 'data:image/png;base64,AA==', alt: 'Ein "Bild"' }), '<img src="data:image/png;base64,AA==" alt="Ein &quot;Bild&quot;">');
gleich('A1 Tabelle begrenzt (höchstens 50 × 20)', K.html('table', { zeilen: 999, spalten: 999 }).split('<tr>').length - 1, 50);

/* B: Klassenvorschlag */
var src = probe('a-lernpfad.html'), a = Q.analysiere(src);
function qVon(tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
var h2 = qVon('h2'), sec2 = qVon('section', 1), ul = qVon('ul');
gleich('B1 Absatz nach h2: Klasse vom Nachbar-Absatz (ww-p)', K.vorschlag(a, h2, 'p', 'nach'), 'ww-p');
gleich('B2 Absatz am Ende der Seite: ww-p', K.vorschlag(a, sec2, 'p', 'ende'), 'ww-p');
gleich('B3 Überschrift ohne Klasse in der Datei: leer', K.vorschlag(a, h2, 'h2', 'nach'), '');
gleich('B4 Element ohne Nachbar gleicher Art: aus der Datei', K.vorschlag(a, ul, 'h1', 'nach'), 'kopf');
gleich('B5 HTML aus der Zwischenablage: kein Vorschlag', K.vorschlag(a, h2, null, 'nach'), '');

/* C: Prüfung mit parse5 */
pruefe('C1 gültiger Ausschnitt', K.pruefeHtml('<p class="x">Hallo <b>du</b></p>').ok);
pruefe('C2 Skript abgelehnt', !K.pruefeHtml('<p>x</p><script>alert(1)</script>').ok);
pruefe('C3 Ereignis-Attribut abgelehnt', !K.pruefeHtml('<img src="a.png" onerror="x()">').ok);
pruefe('C4 javascript:-Link abgelehnt', !K.pruefeHtml('<a href=" javascript:x()">a</a>').ok);
pruefe('C5 nur Text ohne Element abgelehnt', !K.pruefeHtml('nur Text').ok);
pruefe('C6 HTML-Fehler (Endtag ohne Anfang) abgelehnt, Meldung nennt den Fehler', (function () { var r = K.pruefeHtml('<p>a</p></div>'); return !r.ok && /HTML-Fehler/.test(r.fehler.join(' ')); })());
pruefe('C7 leer abgelehnt', !K.pruefeHtml('  ').ok);

/* D: Einfügen in die Quelle */
function nurNeu(alt, neu, neuTeil) { var p = Q.patch(alt, neu); return p.alt === '' && p.neu === neuTeil; }
var h = K.html('p', { klasse: 'ww-p' });
var r1 = K.setze(a, h2, h, 'nach');
pruefe('D1 nach: genau Zeilenende + Ausschnitt dazu', nurNeu(src, r1.src, '\n' + h) || Q.patch(src, r1.src).neu.replace('\n', '') === h);
var a1 = Q.analysiere(r1.src), qNeu = 0;
a1.el.forEach(function (n, i) { if (n.sourceCodeLocation.startOffset === r1.stelle) qNeu = i + 1; });
pruefe('D1 Stelle zeigt auf das neue Element', qNeu && a1.el[qNeu - 1].tagName === 'p' && Q.ausschnitt(a1, qNeu) === h);
var r2 = K.setze(a, h2, h, 'vor');
pruefe('D2 vor: Ausschnitt + Zeilenende vor dem Element', r2.src.indexOf(h + '\n<h2>') > 0 && Q.patch(src, r2.src).neu.length === h.length + 1);
var r3 = K.setze(a, sec2, h, 'anfang');
pruefe('D3 am Anfang darin: direkt nach dem Start-Tag', r3.src.indexOf('id="t1s">' + h) > 0);
var r4 = K.setze(a, sec2, h, 'ende');
pruefe('D4 am Ende darin: vor dem Endtag (Leerraum bleibt)', /<\/ul>\n<p class="ww-p">Neuer Absatz<\/p><\/section>|<p class="ww-p">Neuer Absatz<\/p>\s*<\/section>/.test(r4.src) && Q.patch(src, r4.src).alt === '');
var img = qVon('div', 2);
var ai = Q.analysiere('<p>a</p><img src="x.png"><p>b</p>');
gleich('D5 Void: am Anfang darin geht nicht', K.setze(ai, 2, h, 'anfang').fehler, 'void');
pruefe('D5 Void: nach geht', typeof K.setze(ai, 2, h, 'nach').src === 'string');
var crlf = probe('crlf.html'), ac = Q.analysiere(crlf), qp = 0;
ac.el.forEach(function (n, i) { if (!qp && n.tagName === 'p') qp = i + 1; });
pruefe('D6 Datei mit CRLF: neues Zeilenende ist CRLF', K.setze(ac, qp, h, 'nach').src.indexOf('\r\n' + h) > 0);
var tab = K.setze(a, h2, K.html('table', { zeilen: 2, spalten: 2 }), 'nach'), at = Q.analysiere(tab.src);
pruefe('D7 Tabelle eingefügt: im Baum mit 2 Zeilen', at.el.filter(function (n) { return n.tagName === 'tr'; }).length === 2);
pruefe('D8 Bytes ausserhalb unverändert', (function () { var p = Q.patch(src, tab.src); return src.slice(0, p.start) === tab.src.slice(0, p.start) && src.slice(p.start) === tab.src.slice(p.start + p.neu.length); })());

/* E: Befunde der Leitung (Rohtext-Elemente, javascript: verschleiert, falsche Lage bei gleichem Nachbarn) */
['script', 'style', 'textarea', 'title', 'noscript', 'xmp', 'iframe', 'noembed', 'noframes', 'select', 'option'].forEach(function (t) {
  var src2 = t === 'option' ? '<select><option>a</option></select>' : '<body><' + t + '>x</' + t + '></body>';
  var a2 = Q.analysiere(src2), q2 = 0;
  a2.el.forEach(function (n, i) { if (n.tagName === t) q2 = i + 1; });
  pruefe('E0 Element «' + t + '» gefunden', q2 > 0);
  ['anfang', 'ende'].forEach(function (wo) { gleich('E1 ' + t + ': ' + wo + ' darin gesperrt', (K.setze(a2, q2, h, wo) || {}).fehler, 'rohtext'); });
  ['vor', 'nach'].forEach(function (wo) {
    if (t === 'option') {   // A3-4b: neben <option> nur Optionen/Gruppen
      gleich('E1 option: ' + wo + ' mit Absatz abgelehnt (auswahl)', (K.setze(a2, q2, h, wo) || {}).fehler, 'auswahl');
      pruefe('E1 option: ' + wo + ' mit <option> geht', typeof K.setze(a2, q2, '<option>b</option>', wo).src === 'string');
    } else pruefe('E1 ' + t + ': ' + wo + ' geht', typeof K.setze(a2, q2, h, wo).src === 'string');
  });
});
(function () {
  var a2 = Q.analysiere('<body><svg><title>t</title></svg><div>x</div></body>'), q2 = 0;
  a2.el.forEach(function (n, i) { if (n.tagName === 'title') q2 = i + 1; });
  pruefe('E1 svg-title (kein Rohtext) darf Inhalt bekommen', typeof K.setze(a2, q2, h, 'anfang').src === 'string');
  var a3 = Q.analysiere('<body><template><p>a</p></template></body>'), q3 = 0;
  a3.el.forEach(function (n, i) { if (n.tagName === 'template') q3 = i + 1; });
  pruefe('E1 template: am Anfang darin liefert Quelle oder Meldung (nie Absturz)', typeof K.setze(a3, q3, h, 'anfang').src === 'string' || !!K.setze(a3, q3, h, 'anfang').fehler);
})();
var VERSTECKT = ['jav&#9;ascript:x()', '&#106;avascript:x()', 'JaVaScRiPt:x()', '  javascript:x()', '\tjava\nscript:x()', 'java&#x0A;script:x()', '\u0001javascript:x()', 'vbscript:x()', 'data:text/html,<b>x</b>', 'jav&Tab;ascript:x()', '&#x6A;avascript:x()', 'java&#0;script:x()'];
VERSTECKT.forEach(function (v) {
  pruefe('E2 abgelehnt: href="' + v.replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\u0001/g, '\\x01') + '"', !K.pruefeHtml('<a href="' + v.replace(/"/g, '&quot;') + '">a</a>').ok);
});
pruefe('E2 src und action auch geprüft', !K.pruefeHtml('<form action="jav&#9;ascript:x()"><input></form>').ok && !K.pruefeHtml('<img src="javascript:x()">').ok);
pruefe('E2 harmloser Link bleibt erlaubt', K.pruefeHtml('<a href="https://a.ch/?x=javascript">a</a><a href="#kap1">b</a><img src="data:image/png;base64,AA==">').ok);
(function () {
  var s2 = '<body><p>x</p><p>x</p><div>a</div></body>', a2 = Q.analysiere(s2), q2 = 0, k = 0;
  a2.el.forEach(function (n, i) { if (n.tagName === 'p' && k++ === 0) q2 = i + 1; });
  var r = K.setze(a2, q2, '<p>x</p>', 'nach');
  pruefe('E3 gleicher Nachbar, nach: Stelle = Beginn des neuen Elements', r.stelle === s2.indexOf('</p>') + 4 + 1);
  var r2 = K.setze(a2, q2, '<p>x</p>', 'vor');
  gleich('E3 vor gleichem Nachbarn: Stelle = Einfügepunkt', r2.stelle, s2.indexOf('<p>'));
  var s4 = '<body><div><p>x</p></div></body>', a4 = Q.analysiere(s4), q4 = 0;
  a4.el.forEach(function (n, i) { if (n.tagName === 'div') q4 = i + 1; });
  gleich('E3 am Anfang darin, Kind gleich dem Neuen', K.setze(a4, q4, '<p>x</p>', 'anfang').stelle, s4.indexOf('<p>'));
  gleich('E3 am Ende darin, Kind gleich dem Neuen', K.setze(a4, q4, '<p>x</p>', 'ende').stelle, s4.indexOf('</div>'));
})();
/* F: Rückgängig = ein Schritt (ein zusammenhängender Patch), Bytes ausserhalb gleich, Einfügen nur als Text */
['nach', 'vor', 'anfang', 'ende'].forEach(function (wo) {
  var r = K.setze(a, sec2, h, wo), p = Q.patch(src, r.src), o = Q.ausserhalb(src, r.src);
  pruefe('F1 ' + wo + ': ein Patch, nur Zuwachs (alt leer)', p.alt === '' && r.src.length - src.length >= h.length && r.src.length - src.length <= h.length + 1 && p.neu.length === r.src.length - src.length && r.src.slice(r.stelle, r.stelle + h.length) === h);
  pruefe('F1 ' + wo + ': rückwärts angewandt = Original', Q.wendePatch(r.src, p, true) === src && Q.wendePatch(src, p, false) === r.src);
  pruefe('F1 ' + wo + ': Bytes ausserhalb = Original', o.vorne + o.hinten === new TextEncoder().encode(src).length);
});
pruefe('F2 HTML aus der Zwischenablage: Text unverändert eingefügt', (function () { var t = '<p class="a">x &amp; y&nbsp;z</p>', r = K.setze(a, h2, t, 'nach'); return r.src.slice(r.stelle, r.stelle + t.length) === t && r.src.length === src.length + t.length + 1 && Q.patch(src, r.src).alt === ''; })());
pruefe('F3 Einfügefeld ist ein Textfeld (textarea), kein contenteditable', (function () { var q = fs.readFileSync(path.join(P, 'src', 'js', '35k-ho-einfuegen.js'), 'utf8'); return /el\('textarea'/.test(q) && !/contenteditable/i.test(q); })());

/* G: gemeinsame Regel für Panel (Auswahlfeld) und setze */
(function () {
  function von(s, t) { var a2 = Q.analysiere(s), n = null; a2.el.forEach(function (x) { if (x.tagName === t) n = x; }); return n; }
  ['img', 'hr'].forEach(function (t) { gleich('G1 nurAussen ' + t, K.nurAussen(von('<body><' + t + '></body>', t)), 'void'); });
  ['script', 'style', 'textarea', 'title', 'select'].forEach(function (t) { gleich('G1 nurAussen ' + t, K.nurAussen(von('<body><' + t + '>x</' + t + '></body>', t)), 'rohtext'); });
  gleich('G1 nurAussen div', K.nurAussen(von('<body><div>x</div></body>', 'div')), '');
  gleich('G1 nurAussen svg-title', K.nurAussen(von('<body><svg><title>t</title></svg></body>', 'title')), '');
})();
/* A3-4b: vor/nach <option>/<optgroup> nur, was dort gültig ist (in <select>: option, optgroup; in <optgroup>: option) */
var srcO = '<html><body><select name="s"><option>A</option><optgroup label="G"><option>B</option></optgroup></select></body></html>', aO = Q.analysiere(srcO);
function qO(tag, nr) { var k = 0; for (var i = 0; i < aO.el.length; i++) if (aO.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
var optA = qO('option'), grp = qO('optgroup'), optB = qO('option', 1);
pruefe('O1 Absatz nach <option> in <select>: abgelehnt', !!K.setze(aO, optA, K.html('p', {}), 'nach').fehler);
pruefe('O1 Tabelle vor <optgroup>: abgelehnt', !!K.setze(aO, grp, K.html('table', { zeilen: 1, spalten: 1 }), 'vor').fehler);
pruefe('O1 Trennlinie nach <option> in <optgroup>: abgelehnt', !!K.setze(aO, optB, K.html('hr', {}), 'nach').fehler);
pruefe('O2 <option> nach <option>: erlaubt', typeof K.setze(aO, optA, '<option>Neu</option>', 'nach').src === 'string');
pruefe('O2 <optgroup> vor <optgroup> in <select>: erlaubt', typeof K.setze(aO, grp, '<optgroup label="H"><option>C</option></optgroup>', 'vor').src === 'string');
pruefe('O3 <optgroup> nach <option> IN <optgroup>: abgelehnt (keine verschachtelten Gruppen)', !!K.setze(aO, optB, '<optgroup label="H"></optgroup>', 'nach').fehler);
pruefe('O3 Text neben <option>: abgelehnt', !!K.setze(aO, optA, 'Hallo', 'nach').fehler);
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
