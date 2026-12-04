/* test-ho-p-d.js: reine Teile von 35p-d-werkzeug.js (nacht-par-d), ohne Browser.
   Je Änderung: Ergebnis enthält das Erwartete, Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original (sha256), Rückweg über den Befehl selbst = Original.
   Aufruf: node material-bau/werkzeug/test-ho-p-d.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var T = require('./test-ho-band.js'), Q = T.Q, ctx = T.ctx, sha = T.sha, rueck = T.rueck;
var fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function enthaelt(n, s, teil) { pruefe(n + (typeof s === 'string' && s.indexOf(teil) >= 0 ? '' : '\n ist: ' + (s && s.fehler ? 'Fehler ' + s.fehler : String(s).slice(0, 300)) + '\n fehlt: ' + teil), typeof s === 'string' && s.indexOf(teil) >= 0); }
function undo(n, alt, neu) { pruefe(n + ': Rückgängig = Original (sha256)', typeof neu === 'string' && sha(rueck(alt, neu)) === sha(alt)); }
vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35o-ho-band.js'), 'utf8'), ctx, { filename: '35o-ho-band.js' });
vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35p-d-werkzeug.js'), 'utf8'), ctx, { filename: '35p-d-werkzeug.js' });
var B = ctx.LW.hoBand, R = B.rein, D = B.werkzeug;
pruefe('D0 Modul geladen (LW.hoBand.werkzeug)', !!D && typeof D.layoutSetzen === 'function');
function qVon(a, tag, nr, kl) { var k = 0; for (var i = 0; i < a.el.length; i++) { var n = a.el[i]; if (n.tagName === tag && (!kl || (n.attrs || []).some(function (x) { return x.name === 'class' && (' ' + x.value + ' ').indexOf(' ' + kl + ' ') >= 0; })) && k++ === (nr || 0)) return i + 1; } return 0; }

var H = '<!DOCTYPE html>\n<html><head><title>t</title>\n<style>.page{padding:10mm 12mm 10mm 20mm}</style>\n</head><body>\n<nav data-lw-verzeichnis="inhalt"><ul><li><a href="#k1">Kapitel eins mit langem Namen</a></li></ul></nav>\n' +
  '<section class="page" id="s1"><h1 id="k1">Kapitel eins mit langem Namen</h1><p>Hallo «Name» aus «Klasse».</p><img src="x.png" style="width:20mm"></section>\n' +
  '<section class="page" id="s2"><h2 id="k2">Zwei</h2><p>Text <a href="#k1">zurück</a> «Unbekannt»</p></section>\n</body></html>';
var a = Q.analysiere(H), p1 = qVon(a, 'section', 0), p2 = qVon(a, 'section', 1);

/* Layout */
var l1 = D.layoutSetzen(a, [p1], 'zwei-spalten');
enthaelt('L1 Attribut an der Seite', l1, '<section class="page" id="s1" data-lw-layout="zwei-spalten">');
enthaelt('L1 Stilblock mit Regel', l1, '<style data-lw-stil="layouts">');
enthaelt('L1 Regel nur für das Layout', l1, '[data-lw-layout="zwei-spalten"]{column-count:2');
pruefe('L1 keine Regel für andere Layouts', l1.indexOf('data-lw-layout="titel"]') < 0);
undo('L1', H, l1);
var b1 = Q.analysiere(l1), l2 = D.layoutSetzen(b1, [qVon(b1, 'section', 1)], 'titel');
enthaelt('L2 zweites Layout dazu', l2, '[data-lw-layout="titel"]{display:flex');
enthaelt('L2 erstes bleibt', l2, '[data-lw-layout="zwei-spalten"]');
var b2 = Q.analysiere(l2), w1 = D.layoutWeg(b2, [qVon(b2, 'section', 0), qVon(b2, 'section', 1)]);
gleich('L3 Zurücksetzen beider = Original byte-gleich', sha(w1), sha(H));
gleich('L3 Zurücksetzen ohne Layout = Fehler', D.layoutWeg(a, [p1]).fehler, 'layout');
gleich('L3 unbekanntes Layout = Fehler', D.layoutSetzen(a, [p1], 'xyz').fehler, 'art');
gleich('L4 layoutVon', D.layoutVon(b1, qVon(b1, 'section', 0)), 'zwei-spalten');

/* Doppelseiten */
var d1 = D.doppelseiten(a, true, { links: '20mm', rechts: '12mm' });
enthaelt('S1 Stilblock', d1, '<style data-lw-stil="doppelseiten">');
enthaelt('S1 Raster nur am Bildschirm', d1, '@media screen{:has(>:is(section,div,article).page){display:grid');
enthaelt('S1 erste Seite rechts', d1, '>.page:first-of-type{grid-column:2}');
enthaelt('S1 breite Seiten bleiben erreichbar (safe center)', d1, 'justify-content:safe center');
enthaelt('S1 gespiegelte Ränder', d1, ':nth-of-type(even){padding-left:12mm!important;padding-right:20mm!important}');
undo('S1', H, d1);
pruefe('S1 an erkannt', D.doppelseitenAn(Q.analysiere(d1)) && !D.doppelseitenAn(a));
gleich('S2 aus = Original byte-gleich', sha(D.doppelseiten(Q.analysiere(d1), false)), sha(H));
pruefe('S3 gleiche Ränder: kein Spiegeln', D.doppelseitenCss({ links: '10mm', rechts: '10mm' }).indexOf('nth-of-type') < 0);

/* Seriendruck */
gleich('R1 Platzhalter gefunden (nur Text, nicht in Tags)', D.platzhalter(H), ['Name', 'Klasse', 'Unbekannt']);
var s = D.serie(a, { spalten: ['Name', 'Klasse'], zeilen: [['Anna', 'FaBe <24b>'], ['Ben & Co', 'FaBe 24c']] });
gleich('R2 zwei Zeilen, 4 ersetzt, 1 ohne Spalte', [s.zeilen, s.ersetzt, s.unbekannt], [2, 4, ['Unbekannt']]);
enthaelt('R2 Anna (escaped)', s.text, 'Hallo Anna aus FaBe &lt;24b>.');
enthaelt('R2 Ben (escaped)', s.text, 'Hallo Ben &amp; Co aus FaBe 24c.');
enthaelt('R2 ids der Kopie eindeutig', s.text, 'id="s1-2"');
enthaelt('R2 Sprungziel der Kopie angepasst', s.text, 'href="#k1-2"');
pruefe('R2 Verzeichnis vor den Seiten bleibt einmal', s.text.split('data-lw-verzeichnis').length === 2);
pruefe('R2 Kopf und Stil bleiben gleich', s.text.indexOf(H.slice(0, H.indexOf('<section'))) === 0);
try { Q.analysiere(s.text); pruefe('R2 Ergebnis lesbar', true); } catch (e) { pruefe('R2 Ergebnis lesbar', false); }

/* @scope */
var sc = D.scopeCss('@charset "utf-8";@import url(x.css);@page{size:A4}\nbody{margin:0}\nhtml body .page{color:red}\n:root{--a:1}\n@media print{body p{color:blue}}\n@font-face{font-family:X;src:url(a.woff)}\n/* k{} */a[title="}"]{x:y}', 'h1');
pruefe('C1 @page/@import/@charset weg (3)', sc.weg === 3 && sc.css.indexOf('@page') < 0 && sc.css.indexOf('@import') < 0);
enthaelt('C1 body -> :scope', sc.css, ':scope{margin:0}');
enthaelt('C1 html body -> :scope :scope', sc.css, ':scope :scope .page{color:red}');
enthaelt('C1 :root -> :scope', sc.css, ':scope{--a:1}');
enthaelt('C1 @media bleibt, innen gescoped', sc.css, '@media print{:scope p{color:blue}}');
enthaelt('C1 @font-face oben', sc.css, '@font-face{font-family:X;src:url(a.woff)}');
enthaelt('C1 Block @scope', sc.css, '@scope ([data-lw-import="h1"]){');
enthaelt('C1 Zeichenkette mit } heil', sc.css, 'a[title="}"]{x:y}');
pruefe('C1 @font-face nicht im @scope', sc.css.indexOf('@font-face') < sc.css.indexOf('@scope'));

/* Kürzel */
var hq = qVon(a, 'h1'), k1 = D.kuerzel(a, hq, 'Kap. 1');
enthaelt('K1 Attribut an der Überschrift', k1, '<h1 id="k1" data-lw-kuerzel="Kap. 1">');
enthaelt('K1 Verzeichnis-Eintrag = Kürzel', k1, '<a href="#k1">Kap. 1</a></li>');
enthaelt('K1 Verweis ausserhalb Verzeichnis bleibt', k1, '<a href="#k1">zurück</a>');
undo('K1', H, k1);
var kb = Q.analysiere(k1);
gleich('K2 Kürzel weg = Original byte-gleich', sha(D.kuerzel(kb, hq, null)), sha(H));
gleich('K2 kuerzelVon', D.kuerzelVon(kb, hq), 'Kap. 1');
gleich('K3 keine Überschrift = Fehler', D.kuerzel(a, p1, 'x').fehler, 'ueberschrift');
var iv = R.inhaltsverzeichnis(kb);
pruefe('K4 neues Inhaltsverzeichnis nimmt das Kürzel', typeof iv === 'string' && iv.indexOf('<a href="#k1">Kap. 1</a>') >= 0 && iv.indexOf('<a href="#k2">Zwei</a>') >= 0);

/* Umfluss */
var iq = qVon(a, 'img'), u1 = D.umfluss(a, iq, { left: 75.6, top: 120.2, width: 75.4 });
enthaelt('U1 position:absolute an der gemessenen Stelle', u1, 'position:absolute');
enthaelt('U1 Lage', u1, 'left:76px'); enthaelt('U1 top', u1, 'top:120px'); enthaelt('U1 Breite', u1, 'width:75px');
enthaelt('U1 alter Stil gemerkt', u1, 'data-lw-umfluss="width:20mm"');
undo('U1', H, u1);
var ub = Q.analysiere(u1); pruefe('U2 an erkannt', D.umflussAn(ub, iq) && !D.umflussAn(a, iq));
gleich('U2 aus = Original byte-gleich', sha(D.umfluss(ub, iq, null)), sha(H));
var pq = qVon(a, 'p'), u3 = D.umfluss(a, pq, { left: 0, top: 0, width: 100 });
gleich('U3 ohne style: aus = Original byte-gleich', sha(D.umfluss(Q.analysiere(u3), pq, null)), sha(H));
gleich('U3 ohne Lage = Fehler', D.umfluss(a, pq, null).fehler, 'lage');

/* Autofit Text */
var t1 = D.autofitText(a, pq, 9.5);
enthaelt('A1 Schriftgrösse', t1, 'font-size:9.5pt'); enthaelt('A1 Merker', t1, 'data-lw-autofit-text="∅"');
undo('A1', H, t1);
var t2 = D.autofitText(Q.analysiere(t1), pq, 8);
enthaelt('A2 nochmals: neue Grösse', t2, 'font-size:8pt'); pruefe('A2 nur eine Grösse', t2.split('font-size').length === 2);
gleich('A3 aus = Original byte-gleich', sha(D.autofitText(Q.analysiere(t2), pq, null)), sha(H));
var t4 = D.autofitText(a, iq, 7);
gleich('A4 mit altem style: aus = Original byte-gleich', sha(D.autofitText(Q.analysiere(t4), iq, null)), sha(H));

/* Projektdatei */
var stuecke = [{ ho: H.slice(0, 100) }, { ho: H.slice(100) }];
var pt = D.projektText({ id: 'd1', titel: 'T', erstellt: 'x', geaendert: 'y', dateiname: 't.html', bauart: 'b', seitenZahl: 2, bom: true }, stuecke);
var pl = D.projektLies(pt);
gleich('P1 Projektdatei hin und zurück: Text byte-gleich', [pl.art, sha(pl.text)], ['htmloriginal', sha(H)]);
pruefe('P1 Format wie das Werkzeug', JSON.parse(pt).format === 'lernwerkzeug' && JSON.parse(pt).doc.bom === true);
gleich('P2 Werkzeug-Projekt erkannt', D.projektLies(JSON.stringify({ format: 'lernwerkzeug', v: 2, doc: { art: 'dokument' } })).art, 'werkzeug');
gleich('P3 kein JSON', D.projektLies('<html>').fehler, 'json');
gleich('P3 fremdes Format', D.projektLies('{"a":1}').fehler, 'format');
gleich('P3 kaputte Stücke', D.projektLies(JSON.stringify({ format: 'lernwerkzeug', doc: { art: 'htmloriginal', seiten: [{ x: 1 }] } })).fehler, 'seiten');

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
