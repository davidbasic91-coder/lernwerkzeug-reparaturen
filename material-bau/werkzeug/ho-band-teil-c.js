/* ho-band-teil-c.js: Teil C von test-ho-band.js (35o, LW.hoBand.rein). Je Funktion: Byte-Unterschied (Q.patch) = nur das Erwartete,
   Rückgängig (wie 35d) = Original (sha256). Wird von test-ho-band.js geladen; allein: node test-ho-band.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = function (T) {
  var fehler0 = 0, ok0 = 0;
  function pruefe(n, b) { if (b) ok0++; else { fehler0++; console.log('FEHLER: ' + n); } }
  function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
  var Q = T.Q, ctx = T.ctx, sha = T.sha, rueck = T.rueck;
  vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35o-ho-band.js'), 'utf8'), ctx, { filename: '35o-ho-band.js' });
  var R = ctx.LW.hoBand.rein;
  function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
  function diff(n, alt, neu, erw) {
    if (neu && neu.fehler) { pruefe(n + ': kein Fehler (' + neu.fehler + ')', false); return; }
    var p = Q.patch(alt, neu);
    if (erw) gleich(n + ': Unterschied', { alt: p.alt, neu: p.neu }, erw);
    pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
    try { Q.analysiere(neu); pruefe(n + ': Ergebnis lesbar', true); } catch (e) { pruefe(n + ': Ergebnis lesbar', false); }
  }
  function enthaelt(n, s, teil) { pruefe(n + (s && s.indexOf && s.indexOf(teil) >= 0 ? '' : '\n ist: ' + (s && s.fehler ? 'Fehler ' + s.fehler : String(s).slice(0, 400)) + '\n fehlt: ' + teil), !!s && typeof s === 'string' && s.indexOf(teil) >= 0); }
  function m(q, i0, o0, i1, o1, a) { var tk = Q.textknoten(a, q); return { q: q, i0: i0, o0: o0, i1: i1, o1: o1, anzahl: tk.length, texte: tk.slice(i0, i1 + 1).map(function (t) { return t.wert; }) }; }

  var H = '<!DOCTYPE html><html><head><title>t</title><style>.k{color:red}</style></head><body>\n<p id="a">Ein <b>fettes</b> Wort</p>\n<p>A &amp; B&nbsp;C</p>\n<h2 id="t">Titel</h2>\n<p>Zwei</p>\n<p>Drei</p>\n<div id="s"></div><script>document.getElementById("s").textContent="Skripttext";</script>\n'
    + '<table><tr><th>K1</th><th>K2</th></tr><tr><td>a</td><td>b</td></tr></table>\n<ul><li>x</li><li>y</li></ul>\n<section class="page" id="p1"><p>S</p></section>\n</body></html>';
  var a = Q.analysiere(H), qA = qVon(a, 'p', 0), qE = qVon(a, 'p', 1), qH = qVon(a, 'h2'), qZ = qVon(a, 'p', 2), qD = qVon(a, 'p', 3);

  /* C1 Auswahl prüfen (K1) */
  pruefe('C1 gültige Auswahl', R.pruefeAuswahl(a, m(qA, 0, 0, 0, 3, a)) === null);
  gleich('C1 Text vom Skript abgelehnt', R.pruefeAuswahl(a, { q: qVon(a, 'div'), i0: 0, o0: 0, i1: 0, o1: 4, anzahl: 1, texte: ['Skripttext'] }), { fehler: 'skript' });
  gleich('C1 anderer Text abgelehnt', R.pruefeAuswahl(a, { q: qA, i0: 0, o0: 0, i1: 0, o1: 3, anzahl: 3, texte: ['Eins '] }), { fehler: 'skript' });
  gleich('C1 Kopie abgelehnt', R.pruefeAuswahl(a, { q: qA, grund: 'kopie' }), { fehler: 'kopie' });
  /* C2 Wort an der Schreibmarke */
  var w = R.wort(a, { q: qA, i0: 2, o0: 3, i1: 2, o1: 3, stelle: true, anzahl: 3, texte: [' Wort'] });
  gleich('C2 Wort an der Stelle', [w.o0, w.o1], [1, 5]);
  /* C3 Fett, Kursiv, Unterstrichen ... (Mehrheit, über <b>-Grenzen, Entitäten) */
  gleich('C3 Mehrheit: b (1×) statt strong', R.tagFuer(a, 'fett', 'mehrheit'), 'b');
  gleich('C3 fest strong', R.tagFuer(a, 'fett', 'strong'), 'strong');
  var s = R.formatiere(a, m(qA, 0, 0, 0, 3, a), 'fett', 'mehrheit'); diff('C3 «Ein» fett', H, s, { alt: 'Ein', neu: '<b>Ein</b>' });
  s = R.formatiere(a, m(qA, 1, 0, 1, 6, a), 'fett'); diff('C3 Fett weg (ganzes <b>)', H, s, { alt: '<b>fettes</b>', neu: 'fettes' });
  s = R.formatiere(a, m(qA, 0, 0, 2, 5, a), 'kursiv'); diff('C3 kursiv über <b>-Grenze', H, s); enthaelt('C3 kursiv über <b>-Grenze: Inhalt', s, '<i>Ein </i><b><i>fettes</i></b><i> Wort</i>');
  s = R.formatiere(a, m(qE, 0, 2, 0, 7, a), 'unterstrichen'); diff('C3 unterstrichen über &amp;/&nbsp;', H, s, { alt: '&amp; B&nbsp;C', neu: '<u>&amp; B&nbsp;C</u>' });
  ['durchgestrichen', 'tief', 'hoch', 'marker'].forEach(function (art) { var t = R.INLINE[art][0]; diff('C3 ' + art, H, R.formatiere(a, m(qZ, 0, 0, 0, 4, a), art), { alt: 'Zwei', neu: '<' + t + '>Zwei</' + t + '>' }); });
  var hs = R.formatiere(a, m(qZ, 0, 0, 0, 4, a), 'hoch'), ah = Q.analysiere(hs), ts = R.formatiere(ah, m(qZ, 0, 0, 0, 4, ah), 'tief');
  enthaelt('C3 tief ersetzt hoch', ts, '<p><sub>Zwei</sub></p>'); pruefe('C3 tief ersetzt hoch: kein sup', ts.indexOf('<sup>') < 0);
  pruefe('C3 hat fett', R.hat(a, m(qA, 1, 1, 1, 3, a), 'fett') && !R.hat(a, m(qA, 0, 0, 0, 3, a), 'fett'));
  /* C4 Format löschen */
  var fx = '<!DOCTYPE html><html><head></head><body><p>a<b>b<i>c</i></b><span style="color:red">d</span><span class="k">e</span></p></body></html>', fa = Q.analysiere(fx);
  s = R.formatWeg(fa, m(qVon(fa, 'p'), 0, 0, 4, 1, fa)); diff('C4 Format löschen', fx, s); enthaelt('C4 Format löschen: Inhalt', s, '<p>abcd<span class="k">e</span></p>');
  /* C5 Stil am Text */
  s = R.stilText(a, m(qZ, 0, 0, 0, 4, a), 'color', '#c00'); diff('C5 Farbe neu', H, s, { alt: 'Zwei', neu: '<span style="color:#c00">Zwei</span>' });
  var as = Q.analysiere(s), s2 = R.stilText(as, m(qZ, 0, 0, 0, 4, as), 'font-size', '12pt'); diff('C5 zweiter Stil am selben span', s, s2, { alt: '', neu: ';font-size:12pt' });
  var s3 = R.stilText(Q.analysiere(s2), m(qZ, 0, 0, 0, 4, Q.analysiere(s2)), 'color', null); enthaelt('C5 Stil weg', s3, '<span style="font-size:12pt">Zwei</span>');
  /* C6 Gross/klein, Sonderzeichen */
  diff('C6 GROSS', H, R.grossKlein(a, m(qZ, 0, 0, 0, 4, a), 'gross'), { alt: 'wei', neu: 'WEI' });
  s = R.grossKlein(a, m(qA, 0, 0, 2, 5, a), 'klein'); diff('C6 klein über <b>', H, s); enthaelt('C6 klein: Inhalt', s, 'ein <b>fettes</b> wort');
  diff('C6 Sonderzeichen', H, R.setzeZeichen(a, { q: qZ, i0: 0, o0: 2, i1: 0, o1: 2 }, '§'), { alt: '', neu: '§' });
  diff('C6 Sonderzeichen &', H, R.setzeZeichen(a, { q: qZ, i0: 0, o0: 2, i1: 0, o1: 2 }, '&'), { alt: '', neu: '&amp;' });
  /* C7 Link */
  diff('C7 Link', H, R.link(a, m(qZ, 0, 0, 0, 4, a), '#t'), { alt: 'Zwei', neu: '<a href="#t">Zwei</a>' });
  gleich('C7 javascript: abgelehnt', R.link(a, m(qZ, 0, 0, 0, 4, a), ' javascript:alert(1)'), { fehler: 'link' });
  gleich('C7 data: abgelehnt', R.link(a, m(qZ, 0, 0, 0, 4, a), 'DATA:text/html,x'), { fehler: 'link' });
  var la = Q.analysiere(R.link(a, m(qZ, 0, 0, 0, 4, a), '#t')); diff('C7 Link weg', la.src, R.linkWeg(la, m(qZ, 0, 0, 0, 4, la)), { alt: '<a href="#t">Zwei</a>', neu: 'Zwei' });
  gleich('C7 Ziele', R.ziele(a).map(function (z) { return z.id; }).slice(0, 2), ['t', 'a']);
  /* C8 Absatz */
  diff('C8 Ausrichten mitte', H, R.stilUm(a, [qZ], 'text-align', 'center'), { alt: '', neu: ' style="text-align:center"' });
  diff('C8 mehrere Absätze', H, R.stile(a, [qZ, qD], { 'line-height': '1.5' }));
  enthaelt('C8 mehrere: beide', R.stile(a, [qZ, qD], { 'line-height': '1.5' }), '<p style="line-height:1.5">Zwei</p>\n<p style="line-height:1.5">Drei</p>');
  diff('C8 Einzug', H, R.einzug(a, [qZ], 1), { alt: '', neu: ' style="margin-left:1cm"' });
  var ea = Q.analysiere(R.einzug(a, [qZ], 1)); diff('C8 Einzug zurück = Attribut weg', ea.src, R.einzug(ea, [qZ], -1), { alt: ' style="margin-left:1cm"', neu: '' });
  diff('C8 Überschrift', H, R.umbenennen(a, [qZ], 'h3'), { alt: 'p>Zwei</p', neu: 'h3>Zwei</h3' });
  diff('C8 Klasse', H, R.klasseUm(a, [qZ], 'k'), { alt: '', neu: ' class="k"' });
  diff('C8 bloecke', H, R.stile(a, R.blockStellen(a, m(qA, 1, 0, 1, 2, a)), { 'margin-top': '6pt' }), { alt: '', neu: ' style="margin-top:6pt"' });
  /* C9 Listen */
  s = R.liste(a, [qZ, qD], 'ul'); diff('C9 Liste aus zwei Absätzen', H, s); enthaelt('C9 Liste: Inhalt', s, '<ul><li>Zwei</li>\n<li>Drei</li></ul>');
  var la2 = Q.analysiere(s); s2 = R.liste(la2, [qVon(la2, 'li', 0)], 'ul'); gleich('C9 Liste aufheben = Original', s2, H);
  s2 = R.liste(la2, [qVon(la2, 'li', 0)], 'ol'); enthaelt('C9 Liste umbenennen', s2, '<ol><li>Zwei</li>\n<li>Drei</li></ol>');
  s = R.liste(a, [qA, qZ], 'ul'); diff('C9 nicht folgend: je Gruppe eine Liste (nacht/ablehnungen)', H, s); enthaelt('C9 nicht folgend: Inhalt', s, '<ul><li>Zwei</li></ul>'); enthaelt('C9 nicht folgend: erster', s, '<ul><li><p id="a">Ein <b>fettes</b> Wort</p></li></ul>');
  /* C10 Objekte */
  diff('C10 Löschen', H, R.loeschen(a, [qZ]), { alt: '<p>Zwei</p>', neu: '' });
  s = R.loeschen(a, [qZ, qD, qVon(a, 'b')]); diff('C10 Löschen mehrere', H, s); enthaelt('C10 mehrere: Inhalt', s, 'Ein  Wort</p>');
  diff('C10 Duplizieren', H, R.duplizieren(a, qZ), { alt: '', neu: '<p>Zwei</p>' });
  s = R.schieben(a, qD, 'hoch'); diff('C10 hoch', H, s); enthaelt('C10 hoch: Inhalt', s, '<p>Drei</p><p>Zwei</p>');
  diff('C10 vorn', H, R.ebene(a, [qZ], 'vorn'), { alt: '', neu: ' style="z-index:1;position:relative"' });
  diff('C10 drehen 90', H, R.drehen(a, [qZ], 90), { alt: '', neu: ' style="rotate:90deg"' });
  var da = Q.analysiere(R.drehen(a, [qZ], 90)); diff('C10 drehen auf 0 = weg', da.src, R.drehen(da, [qZ], 270), { alt: ' style="rotate:90deg"', neu: '' });
  diff('C10 spiegeln', H, R.drehen(a, [qZ], 'h'), { alt: '', neu: ' style="scale:-1 1"' });
  diff('C10 ausrichten', H, R.ausrichten(a, [qZ], 'mitte'), { alt: '', neu: ' style="margin-left:auto;margin-right:auto"' });
  diff('C10 frei verschieben', H, R.verschiebeFrei(a, qZ, 12, -5), { alt: '', neu: ' style="left:12px;top:-5px;position:relative"' });
  var va = Q.analysiere(R.verschiebeFrei(a, qZ, 12, -5)); diff('C10 frei verschieben 2×', va.src, R.verschiebeFrei(va, qZ, 3, 5), { alt: '2px;top:-5', neu: '5px;top:0' });
  s = R.gruppieren(a, [qZ, qD]); diff('C10 Gruppieren', H, s); enthaelt('C10 Gruppe', s, '<div data-lw-gruppe="1"><p>Zwei</p>\n<p>Drei</p></div>');
  var ga = Q.analysiere(s); gleich('C10 Gruppe aufheben = Original', R.gruppeAuf(ga, R.gruppeVon(ga, qVon(ga, 'p', 2))), H);
  /* C11 Tabelle */
  var tq = qVon(a, 'td', 0), t = R.tabelle(a, tq);
  gleich('C11 Tabelle erkannt', [t.spalte, t.zeilen.length, t.verbunden, t.gleich], [0, 2, false, true]);
  diff('C11 Zeile unten', H, R.zeileEin(a, t, 'unten'), { alt: '', neu: '\n<tr><td>&nbsp;</td><td>&nbsp;</td></tr>' });
  s = R.spalteEin(a, t, 'rechts'); diff('C11 Spalte rechts', H, s); enthaelt('C11 Spalte: Inhalt', s, '<tr><th>K1</th><th>&nbsp;</th><th>K2</th></tr><tr><td>a</td><td>&nbsp;</td><td>b</td></tr>');
  diff('C11 Zeile weg', H, R.zeileWeg(a, t), { alt: 'tr><td>a</td><td>b</td></tr><', neu: '' });
  s = R.spalteWeg(a, t); diff('C11 Spalte weg', H, s); enthaelt('C11 Spalte weg: Inhalt', s, '<tr><th>K2</th></tr><tr><td>b</td></tr>');
  s = R.kopfzeile(a, t); diff('C11 Kopfzeile aus', H, s); enthaelt('C11 Kopfzeile: td', s, '<tr><td>K1</td><td>K2</td></tr>');
  diff('C11 Beschriftung', H, R.beschriftung(a, t, 'T<1>'), { alt: '', neu: 'caption>T&lt;1></caption><' });
  var vx = '<!DOCTYPE html><html><head></head><body><table><tr><td colspan="2">a</td></tr><tr><td>b</td><td>c</td></tr></table></body></html>', vb = Q.analysiere(vx);
  enthaelt('C11 verbundene Zellen: Spalte wie Word (nacht/ablehnungen)', R.spalteEin(vb, R.tabelle(vb, qVon(vb, 'td', 1)), 'rechts'), '<td colspan="3">a</td></tr><tr><td>b</td><td>&nbsp;</td><td>c</td>');
  /* C12 Seiten, Einfügen, Kennzeichen */
  gleich('C12 Seiten', R.seiten(a).length, 1);
  diff('C12 neue Seite', H, R.neueSeite(a, R.seiten(a)[0]), { alt: '', neu: 'section class="page">\n</section>\n<' });
  enthaelt('C12 Inhaltsverzeichnis', R.inhaltsverzeichnis(a), '<a href="#t">Titel</a>');
  diff('C12 Kennzeichen Kommentar', H, R.attrs(a, [qZ], R.MARKER.kommentar, 'Prüfen'), { alt: '', neu: ' data-lw-kommentar="Prüfen"' });
  diff('C12 Kommentar als HTML-Kommentar', H, R.kommentarHtml(a, qZ, 'a -- b'), { alt: '', neu: '!-- LW-Kommentar: a ‑‑ b --><' });
  /* C13 Druckregel, Ebenen, Animation (Stilblock einmal), Tabstopp mit Füllpunkten (nacht-band, Reviewer-Liste und Davids Punkte) */
  s = R.attrsMitStil(a, [qZ], R.MARKER.nichtDrucken, '', 'druck'); diff('C13 Nicht drucken + Druckregel', H, s);
  enthaelt('C13 Druckregel im head', s, '<style data-lw-stil="druck">@media print{[data-lw-nicht-drucken]{display:none!important}}</style></head>');
  enthaelt('C13 Marker', s, '<p data-lw-nicht-drucken="">Zwei</p>');
  var sa = Q.analysiere(s), qD2 = qVon(sa, 'p', 3), s2 = R.attrsMitStil(sa, [qD2], R.MARKER.nichtDrucken, '', 'druck');
  gleich('C13 Stilblock verschiebt die Nummern um 1', qD2, qD + 1);
  gleich('C13 Druckregel nur einmal', s2.split('data-lw-stil="druck"').length - 1, 1); diff('C13 zweites Element: nur Marker', s, s2, { alt: '', neu: ' data-lw-nicht-drucken=""' });
  gleich('C13 Marker weg lässt die Regel', R.attrsMitStil(Q.analysiere(s2), [qD2], R.MARKER.nichtDrucken, null, 'druck'), s);
  s = R.attrsMitStil(a, [qZ], 'data-lw-animation', 'einblenden', 'animation'); diff('C13 Animation einblenden', H, s);
  enthaelt('C13 Animation Marker', s, '<p data-lw-animation="einblenden">Zwei</p>'); enthaelt('C13 Animation Keyframes', s, '@keyframes lw-einblenden{from{opacity:0}}');
  pruefe('C13 Animation: Bewegung aus bei prefers-reduced-motion', s.indexOf('prefers-reduced-motion:no-preference') > 0);
  var ohneHead = '<!DOCTYPE html><p>x</p>'; gleich('C13 ohne head/body: Fehler statt Raten', R.stilBlock(Q.analysiere(ohneHead), 'druck'), { fehler: 'aufbau' });
  s = R.attrs(a, [qZ, qD], R.MARKER.ebene, 'Bilder'); var ea = Q.analysiere(s);
  gleich('C13 Ebenen-Namen', JSON.parse(JSON.stringify(R.ebenenNamen(ea))), ['Bilder']); gleich('C13 in Ebene', R.inEbene(ea, 'Bilder').length, 2);
  diff('C13 Ebene umbenennen', s, R.attrs(ea, R.inEbene(ea, 'Bilder'), R.MARKER.ebene, 'Fotos'));
  gleich('C13 Ebene auflösen = Original', R.attrs(ea, R.inEbene(ea, 'Bilder'), R.MARKER.ebene, null), H);
  /* C14 Formularfelder an der Schreibmarke, Wasserzeichen */
  var mz = { q: qZ, i0: 0, o0: 2, i1: 0, o1: 2, anzahl: 1, texte: ['Zwei'], stelle: true };
  gleich('C14 Feldname frei', R.feldName(a, 'feld'), 'feld1');
  diff('C14 Textfeld an der Schreibmarke', H, R.htmlAnStelle(a, mz, R.FELD.text('feld1')), { alt: '', neu: R.FELD.text('feld1') });
  enthaelt('C14 Textfeld Lage', R.htmlAnStelle(a, mz, R.FELD.text('feld1')), '<p>Zw<span data-feld="feld1"');
  diff('C14 Ankreuzfeld', H, R.htmlAnStelle(a, mz, R.FELD.ankreuz('kreuz1')), { alt: '', neu: '<input type="checkbox" data-feld="kreuz1">' });
  var fa = Q.analysiere(R.htmlAnStelle(a, mz, R.FELD.text('feld1'))); gleich('C14 nächster Feldname', R.feldName(fa, 'feld'), 'feld2');
  var pq = R.seiten(a)[0]; s = R.attrsMitStil(a, [pq], 'data-lw-wasserzeichen', 'ENTWURF', 'wasserzeichen'); diff('C14 Wasserzeichen', H, s);
  enthaelt('C14 Wasserzeichen Marker', s, '<section class="page" id="p1" data-lw-wasserzeichen="ENTWURF">'); enthaelt('C14 Wasserzeichen Stil', s, 'content:attr(data-lw-wasserzeichen)');
  /* C15 Block B/C: Tabstopp verschieben, Kopf-/Fusszeile, Ausgabe-Fassungen, Vorführung, Meta, neues Original */
  var KH = '<!DOCTYPE html><html><head><title>Dossier</title><style>.page{width:210mm}</style></head><body>\n<section class="page"><p>Eins</p></section>\n<section class="page"><p>Zwei</p></section>\n<section class="page"><p>Drei</p></section>\n</body></html>';
  var ka = Q.analysiere(KH), ke = { kopf: { alle: ['{titel}', '', 'LS 1.05'] }, fuss: { alle: ['', 'Seite {seite} von {seiten}', ''], erste: ['', '', ''] }, format: '1', abstand: 10 };
  s = R.kopffuss(ka, ke, { titel: 'Dossier', datum: '04.12.2026' }); diff('C15 Kopf-/Fusszeile', KH, s);
  gleich('C15 Kopf-/Fusszeile auf jeder Seite', s.split('<div data-lw-kopffuss="kopf">').length - 1, 3);
  enthaelt('C15 Seitenzahl als Zähler', s, '<span data-lw-vorlage="Seite {seite} von {seiten}">Seite <span data-lw-seitenzahl=""></span> von 3</span>');
  enthaelt('C15 Titel eingesetzt', s, '<span data-lw-vorlage="{titel}">Dossier</span>');
  enthaelt('C15 Stilblock mit Einstellungen', s, '<style data-lw-stil="kopffuss" data-lw-kf-format="1" data-lw-kf-abstand="10" data-lw-kf-relativ="1">');
  enthaelt('C15 Erste Seite anders', s, ':nth-child(1 of :is(section,div,article).page) [data-lw-kf="erste"]{display:grid}');
  enthaelt('C15 Zähler an der Seite', s, ':is(section,div,article).page{counter-increment:lw-seite;position:relative}');
  /* nacht-kopffuss: «lage» lehnt nur ab, wenn ein absolut gesetztes Element IN einer Seite ohne positionierten Vorfahren steht (Gegenproben: ohne solches Element, mit positioniertem Vorfahren, fixed) */
  var KA = KH.replace('.page{width:210mm}', '.page{width:210mm}.el{position:absolute}').replace('<p>Zwei</p>', '<p class="el">Zwei</p>');
  gleich('C15 Seite ohne Lage + absolutes Element in der Seite', R.kopffuss(Q.analysiere(KA), ke, {}), { fehler: 'lage' });
  pruefe('C15 lage: ohne absolutes Element in einer Seite geht es', typeof R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', '.page{width:210mm}.el{position:absolute}')), ke, {}) === 'string');
  pruefe('C15 lage: absolutes Element in positioniertem Kasten geht es', typeof R.kopffuss(Q.analysiere(KA.replace('<p class="el">Zwei</p>', '<div class="box"><p class="el">Zwei</p></div>').replace('.el{position:absolute}', '.el{position:absolute}.box{position:relative}')), ke, {}) === 'string');
  pruefe('C15 lage: Kasten mit Vorfahren-Selektor zählt nicht als positioniert (Ablehnung bleibt)', R.kopffuss(Q.analysiere(KA.replace('<p class="el">Zwei</p>', '<div class="box"><p class="el">Zwei</p></div>').replace('.el{position:absolute}', '.el{position:absolute}.x .box{position:relative}')), ke, {}).fehler === 'lage');
  pruefe('C15 lage: fixed verschiebt sich nicht', typeof R.kopffuss(Q.analysiere(KA.replace('position:absolute', 'position:fixed')), ke, {}) === 'string');
  pruefe('C15 lage: absolut im style-Attribut erkannt', R.kopffuss(Q.analysiere(KH.replace('<p>Zwei</p>', '<p style="position:absolute;top:5mm">Zwei</p>')), ke, {}).fehler === 'lage');
  var kp = R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', 'section.page{width:210mm;position:relative}.el{position:absolute}')), ke, {}); enthaelt('C15 Seite mit Lage: keine eigene', kp, ':is(section,div,article).page{counter-increment:lw-seite}[');
  pruefe('C15 Seite mit Lage erkannt', R.seitePositioniert(Q.analysiere(KH.replace('.page{width:210mm}', '@media screen{.page{position:relative}}'))) && !R.seitePositioniert(Q.analysiere(KH.replace('.page{width:210mm}', '.page p{position:relative}'))));
  var kl = R.kopffussLies(Q.analysiere(s)); gleich('C15 Einstellungen zurückgelesen', JSON.parse(JSON.stringify([kl.kopf.alle, kl.fuss.alle, kl.fuss.erste, kl.erste, kl.gerade, kl.abstand])), [['{titel}', '', 'LS 1.05'], ['', 'Seite {seite} von {seiten}', ''], ['', '', ''], true, false, 10]);
  gleich('C15 Kopf-/Fusszeile entfernen = Original', R.kopffussWeg(Q.analysiere(s)), KH);
  var s3 = R.kopffuss(Q.analysiere(s), { kopf: kl.kopf, fuss: kl.fuss, format: 'i', abstand: 10 }, { titel: 'Dossier' }); diff('C15 Format ändern', s, s3);
  enthaelt('C15 römische Zahlen', s3, 'counter(lw-seite,lower-roman)'); gleich('C15 nicht doppelt', s3.split('<div data-lw-kopffuss="kopf">').length - 1, 3);
  /* nacht-kopffuss: Zählt die Datei die Seiten selbst (counter-increment an .page), zeigt die Zeile DEREN Zähler; das Werkzeug zählt nicht mit, die Zähler der Datei bleiben unberührt */
  var kz = R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', '.page{width:210mm;counter-increment:s}')), ke, {});
  pruefe('C15 Datei zählt Seiten selbst: kein Fehler', typeof kz === 'string');
  enthaelt('C15 Datei zählt selbst: Zeile zeigt den Zähler der Datei', kz, '[data-lw-seitenzahl]::after{content:counter(s,decimal)}');
  pruefe('C15 Datei zählt selbst: Werkzeug zählt nicht mit (kein lw-seite)', kz.indexOf('counter-increment:lw-seite') < 0 && kz.indexOf('counter(lw-seite') < 0);
  pruefe('C15 Datei zählt selbst: Regel der Datei unverändert', kz.indexOf('<style>.page{width:210mm;counter-increment:s}</style>') >= 0);
  enthaelt('C15 Datei zählt selbst: Zähler im Stilblock gemerkt', kz, 'data-lw-kf-zaehler="s"');
  gleich('C15 Datei zählt selbst: entfernen = Original', R.kopffussWeg(Q.analysiere(kz)), KH.replace('.page{width:210mm}', '.page{width:210mm;counter-increment:s}'));
  gleich('C15 Seitenzähler: Name bei Zahl und mehreren Namen', [R.seitenZaehler(Q.analysiere(KH.replace('.page{width:210mm}', 'section.page,.x{counter-increment:pg 1 q}'))), R.seitenZaehler(Q.analysiere(KH.replace('.page{width:210mm}', '.page{counter-increment:none}'))), R.seitenZaehler(Q.analysiere(KH.replace('.page{width:210mm}', '.page{counter-increment:a 0 b}')))], ['pg', null, 'b']);
  var kzf = R.kopffuss(Q.analysiere(kz), { kopf: {}, fuss: { alle: ['', '{seite}', ''] }, format: 'I' }, {}); enthaelt('C15 Datei zählt selbst: Format ändern', kzf, 'counter(s,upper-roman)'); gleich('C15 Datei zählt selbst: nicht doppelt', kzf.split('<div data-lw-kopffuss="fuss">').length - 1, 3);
  /* Zähler an anderen Elementen (Schritte, Listen) stören nicht: das Werkzeug zählt unter eigenem Namen */
  var ks = R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', '.page{width:210mm}.steps{counter-reset:s}.steps li{counter-increment:s}')), ke, {});
  pruefe('C15 Zähler an Listen: kein Fehler, eigener Zähler lw-seite', typeof ks === 'string' && ks.indexOf(':is(section,div,article).page{counter-increment:lw-seite;position:relative}') >= 0 && ks.indexOf('counter(lw-seite,decimal)') >= 0);
  pruefe('C15 Seite mit ::after der Seite lehnt weiter ab; Pseudo an Kindern (.page .band:after) nicht', R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', '.page[style*="--p"] .band:after{height:4px}')), ke, {}) .fehler === undefined);
  gleich('C15 Kopf-/Fusszeile: Seite hat ::after', R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', '.page::after{content:"x"}')), ke, {}), { fehler: 'seitenPseudo' });
  gleich('C15 Kopf-/Fusszeile ohne Seiten', R.kopffuss(Q.analysiere('<html><head></head><body><p>x</p></body></html>'), ke, {}), { fehler: 'seite' });
  var kv = R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', '.page p:last-child{margin:0}')), ke, {}); enthaelt('C15 bei :last-child am Seitenanfang', kv, '<section class="page"><div data-lw-kopffuss="kopf">');
  gleich('C15 Kinderregeln in fremden Kästen zählen nicht', JSON.parse(JSON.stringify(R.kinderRegeln(Q.analysiere(KH.replace('.page{width:210mm}', '.page:last-child{x:1}.box > .bd p:last-child{x:1}.tbl tr:nth-child(even) td{x:1}'))))), { vorn: false, hinten: false });
  gleich('C15 Kinderregeln direkt in der Seite', JSON.parse(JSON.stringify(R.kinderRegeln(Q.analysiere(KH.replace('.page{width:210mm}', '.page > p:first-child{x:1}p:last-of-type{x:1}'))))), { vorn: true, hinten: true });
  gleich('C15 Kinderregeln: Klasse ohne Kind in einer Seite zählt nicht', JSON.parse(JSON.stringify(R.kinderRegeln(Q.analysiere(KH.replace('.page{width:210mm}', '.fm:last-child{x:1}.sn:not(:first-child):before{x:1}td:first-child{x:1}'))))), { vorn: false, hinten: false });
  gleich('C15 Kinderregeln: Klasse mit Kind in einer Seite zählt', JSON.parse(JSON.stringify(R.kinderRegeln(Q.analysiere(KH.replace('.page{width:210mm}', '.fm:last-child{x:1}').replace('<p>Eins</p>', '<p class="fm">Eins</p>'))))), { vorn: false, hinten: true });
  gleich('C15 Kopf-/Fusszeile: Kinderregeln vorn und hinten', R.kopffuss(Q.analysiere(KH.replace('.page{width:210mm}', 'p:last-child,p:first-child{margin:0}')), ke, {}), { fehler: 'kinderRegeln' });
  enthaelt('C15 Escape im Text', R.kopffuss(ka, { kopf: { alle: ['<b>&', '', ''] }, fuss: {} }, {}), '<span data-lw-vorlage="&lt;b&gt;&amp;">&lt;b&gt;&amp;</span>');
  var VH = '<html><head><title>x</title></head><body><p data-lw-fassung="lehrperson">L</p><p data-lw-notiz="Hallo">N</p></body></html>';
  enthaelt('C15 Fassung Lernende', R.variante(VH, 'lernende'), '<style data-lw-ausgabe="lernende">[data-lw-fassung="lehrperson"]{display:none!important}</style></head>');
  enthaelt('C15 Handzettel', R.variante(VH, 'handzettel'), 'attr(data-lw-notiz)'); gleich('C15 alle = unverändert', R.variante(VH, 'alle'), VH);
  gleich('C15 unbekannte Fassung', R.variante(VH, 'x'), { fehler: 'art' }); enthaelt('C15 ohne head', R.mitStilKopie('<body><p>x</p></body>', 'p{}', 't'), '<body><style data-lw-ausgabe="t">p{}</style><p>');
  var SH = '<html><head></head><body><section class="page" data-lw-uebergang="schieben" data-lw-uebergang-dauer="0.8" data-lw-notiz="Start"><p data-lw-notiz="Mitte">x</p></section><section class="page"><p>y</p></section></body></html>';
  gleich('C15 Vorführung: Seiten, Übergang, Notizen', JSON.parse(JSON.stringify(R.schauSeiten(Q.analysiere(SH)).map(function (x) { return [x.nr, x.uebergang, x.dauer, x.notizen]; }))), [[1, 'schieben', 0.8, ['Start', 'Mitte']], [2, '', 0, []]]);
  s = R.meta(ka, 'lw-soll-minuten', 90); diff('C15 Sollzeit als meta', KH, s); enthaelt('C15 Sollzeit im head', s, '<meta name="lw-soll-minuten" content="90"></head>');
  gleich('C15 Sollzeit gelesen', R.metaLies(Q.analysiere(s), 'lw-soll-minuten'), '90');
  diff('C15 Sollzeit ändern', s, R.meta(Q.analysiere(s), 'lw-soll-minuten', 45), { alt: '90', neu: '45' });
  gleich('C15 Sollzeit weg = Original', R.meta(Q.analysiere(s), 'lw-soll-minuten', null), KH);
  var leer = R.leeresOriginal('Neu <1>'); pruefe('C15 neues Original lesbar, eine Seite', R.seiten(Q.analysiere(leer)).length === 1 && leer.indexOf('<title>Neu &lt;1&gt;</title>') > 0);

  /* C16 Block 2 Tabelle: verbinden, teilen, sortieren, Breiten, Tabelle teilen, Stil, Ampel */
  var TB = '<!DOCTYPE html><html><head><title>T</title></head><body>\n<table class="tbl"><tr><th>Name</th><th>Wert</th><th>X</th></tr>\n<tr><td>Bern</td><td>10</td><td>a</td></tr>\n<tr><td>Aarau</td><td>2</td><td>&nbsp;</td></tr>\n<tr><td>Chur</td><td>2</td><td>c</td></tr>\n</table>\n</body></html>';
  var tb = Q.analysiere(TB), tdq = function (b, nr) { return R.tabelle(b, qVon(b, 'td', nr)); };
  s = R.verbinden(tb, tdq(tb, 1), 'rechts'); diff('C16 verbinden rechts', TB, s); enthaelt('C16 verbinden rechts: Inhalt', s, '<td colspan="2">10<br>a</td></tr>');
  s = R.verbinden(tb, tdq(tb, 4), 'rechts'); enthaelt('C16 verbinden mit leerer Zelle', s, '<td colspan="2">2</td></tr>');
  s = R.verbinden(tb, tdq(tb, 5), 'unten'); diff('C16 leere Zelle nimmt Inhalt', TB, s); enthaelt('C16 leere Zelle nimmt Inhalt: Text', s, '<td rowspan="2">c</td></tr>\n<tr><td>Chur</td><td>2</td></tr>');
  var s2 = R.verbinden(tb, tdq(tb, 0), 'unten'); diff('C16 verbinden unten', TB, s2); enthaelt('C16 verbinden unten: Inhalt', s2, '<td rowspan="2">Bern<br>Aarau</td>');
  gleich('C16 rechts am Rand: Fehler', R.verbinden(tb, tdq(tb, 2), 'rechts'), { fehler: 'nachbar' });
  var b2 = Q.analysiere(s2), s3 = R.zelleTeilen(b2, tdq(b2, 0)); diff('C16 Zelle teilen (rowspan)', s2, s3); enthaelt('C16 Zelle teilen: neue Zelle unten', s3, '<tr><td>&nbsp;</td><td>2</td>');
  var b3 = Q.analysiere(R.verbinden(tb, tdq(tb, 1), 'rechts')), s4 = R.zelleTeilen(b3, tdq(b3, 1)); enthaelt('C16 Zelle teilen (colspan)', s4, '<td>10<br>a</td><td>&nbsp;</td></tr>');
  s = R.zelleTeilen(tb, tdq(tb, 0)); diff('C16 einfache Zelle in zwei Spalten', TB, s); enthaelt('C16 Nachbarn colspan', s, '<th colspan="2">Name</th>'); enthaelt('C16 neue Zelle', s, '<td>Bern</td><td>&nbsp;</td>');
  s = R.sortieren(tb, tdq(tb, 0), false); diff('C16 sortieren auf', TB, s); enthaelt('C16 sortieren: Reihenfolge', s, '<tr><td>Aarau</td><td>2</td><td>&nbsp;</td></tr>\n<tr><td>Bern</td><td>10</td><td>a</td></tr>\n<tr><td>Chur</td>');
  s = R.sortieren(tb, tdq(tb, 1), false); enthaelt('C16 sortieren Zahlen (2 vor 10, stabil)', s, '<tr><td>Aarau</td><td>2</td><td>&nbsp;</td></tr>\n<tr><td>Chur</td><td>2</td><td>c</td></tr>\n<tr><td>Bern</td>');
  s = R.sortieren(tb, tdq(tb, 0), true); enthaelt('C16 sortieren ab', s, '<tr><td>Chur</td><td>2</td><td>c</td></tr>\n<tr><td>Bern</td>');
  var sAuf = R.sortieren(tb, tdq(tb, 0), false); gleich('C16 schon sortiert', R.sortieren(Q.analysiere(sAuf), tdq(Q.analysiere(sAuf), 0), false), { fehler: 'sortiert' });
  gleich('C16 Kopfzeile bleibt oben', sAuf.indexOf('<tr><th>Name') < sAuf.indexOf('Aarau'), true);
  s = R.breiten(tb, tdq(tb, 0)); diff('C16 Spalten gleich breit', TB, s); enthaelt('C16 Breiten', s, '<table class="tbl" style="table-layout:fixed;width:100%"><tr><th style="width:33.333%">');
  enthaelt('C16 Breiten mit col: die <col> bekommen die Breiten (nacht/ablehnungen)', R.breiten(Q.analysiere(TB.replace('<tr><th>', '<colgroup><col style="width:5em"></colgroup><tr><th>')), tdq(Q.analysiere(TB.replace('<tr><th>', '<colgroup><col style="width:5em"></colgroup><tr><th>')), 0)), '<colgroup><col style="width:33.333%"><col style="width:33.333%"><col style="width:33.333%"></colgroup>');
  s = R.tabelleTeilen(tb, tdq(tb, 3)); diff('C16 Tabelle teilen', TB, s); enthaelt('C16 Tabelle teilen: zweite Tabelle mit Kopf', s, '<tr><td>Bern</td><td>10</td><td>a</td></tr>\n</table>\n<table class="tbl"><tr><th>Name</th><th>Wert</th><th>X</th></tr><tr><td>Aarau</td>');
  gleich('C16 Tabelle teilen zwei Tabellen', (s.match(/<table/g) || []).length, 2);
  (function (r) { gleich('C16 Tabelle teilen erste Datenzeile: geht jetzt (abc-C1 2b-9): erste Tabelle nur Kopf, zweite Kopf + Daten', typeof r === 'string' ? [(r.match(/<table/g) || []).length, (r.match(/<th>Name<\/th>/g) || []).length] : r, [2, 2]); })(R.tabelleTeilen(tb, tdq(tb, 0)));
  s = R.tabStil(tb, tdq(tb, 0), 'gl'); diff('C16 Tabellenstil', TB, s); enthaelt('C16 Tabellenstil Kennzeichen', s, '<table class="tbl" data-lw-tabstil="gl">'); enthaelt('C16 Tabellenstil Stilblock', s, '<style data-lw-stil="tabstil">');
  gleich('C16 Tabellenstil Standard = Original', R.tabStil(Q.analysiere(s), tdq(Q.analysiere(s), 0), 'standard').replace(/<style data-lw-stil="tabstil">[^<]*<\/style>/, ''), TB);
  s = R.ampel(tb, tdq(tb, 0), 'ge'); diff('C16 Ampel', TB, s); enthaelt('C16 Ampel Zeile', s, '<tr data-lw-ampel="ge"><td>Bern</td>'); enthaelt('C16 Ampel Stil', s, '<style data-lw-stil="ampel">');
  gleich('C16 Ampel falsche Farbe', R.ampel(tb, tdq(tb, 0), 'blau'), { fehler: 'art' });

  /* C17 Block 2 Objekte/Bilder: Lage, Verteilen, gleiche Grösse, Bild ersetzen, Verhältnis, Zuschneiden */
  var OB = '<!DOCTYPE html><html><head><title>O</title></head><body>\n<div class="k">A</div><div class="k" style="color:red">B</div><div class="k">C</div>\n<img src="x.png" alt="Bild" width="200" style="height:80px">\n</body></html>';
  var ob = Q.analysiere(OB), dq = function (nr) { return qVon(ob, 'div', nr); }, iq = qVon(ob, 'img', 0);
  s = R.lage(ob, dq(0), { breite: '6cm', hoehe: '', links: '12', oben: '' }); diff('C17 Lage und Grösse', OB, s, { alt: '', neu: ' style="width:6cm;left:12px;position:relative"' });
  gleich('C17 Lage: ungültige Zahl', R.lage(ob, dq(0), { breite: 'breit' }), { fehler: 'zahl' });
  gleich('C17 Länge lesen', [R.laenge('12,5'), R.laenge('3 mm'), R.laenge(''), R.laenge('x')], ['12.5px', '3mm', null, undefined]);
  s = R.verteilen(ob, [{ q: dq(0), x: 0, y: 0, b: 10, h: 5 }, { q: dq(1), x: 20, y: 0, b: 10, h: 5 }, { q: dq(2), x: 100, y: 0, b: 10, h: 5 }], 'h');
  diff('C17 waagrecht verteilen', OB, s); enthaelt('C17 verteilen: nur das mittlere rückt (+30px)', s, '<div class="k" style="color:red;left:30px;top:0px;position:relative">B</div>');
  gleich('C17 verteilen: zwei sind zu wenig', R.verteilen(ob, [{ q: dq(0), x: 0, y: 0, b: 1, h: 1 }, { q: dq(1), x: 5, y: 0, b: 1, h: 1 }], 'h'), { fehler: 'drei' });
  s = R.verteilen(ob, [{ q: dq(0), x: 0, y: 0, b: 10, h: 10 }, { q: dq(1), x: 0, y: 20, b: 10, h: 10 }, { q: dq(2), x: 0, y: 40, b: 10, h: 10 }], 'v'); gleich('C17 schon gleichmässig = unverändert', s, OB);
  s = R.gleichGross(ob, { b: 120.5, h: 40 }, [dq(1), dq(2)], 'breite'); diff('C17 gleiche Breite', OB, s); enthaelt('C17 gleiche Breite: Wert', s, '<div class="k" style="color:red;box-sizing:border-box;width:120.5px">B</div><div class="k" style="box-sizing:border-box;width:120.5px">C</div>');
  var png = 'data:image/png;base64,iVBORw0KGgo=';
  s = R.bildErsetzen(ob, iq, png); diff('C17 Bild ersetzen', OB, s, { alt: 'x.png', neu: png });
  gleich('C17 Bild ersetzen: nur Bilddaten', R.bildErsetzen(ob, iq, 'javascript:alert(1)'), { fehler: 'art' });
  gleich('C17 Bild ersetzen: kein Bild', R.bildErsetzen(ob, dq(0), png), { fehler: 'bild' });
  s = R.verhaeltnis(ob, iq); diff('C17 Originalverhältnis', OB, s, { alt: '80px', neu: 'auto' });
  s = R.zuschneiden(ob, iq, { oben: '10', rechts: '0', unten: '5,5', links: '0' }); diff('C17 Zuschneiden', OB, s, { alt: '', neu: ';object-view-box:inset(10% 0% 5.5% 0%)' });
  gleich('C17 Zuschnitt lesen', R.zuschnittLies(Q.analysiere(s), iq), { oben: 10, rechts: 0, unten: 5.5, links: 0 });
  gleich('C17 Zuschnitt 0 = Original', R.zuschneiden(Q.analysiere(s), iq, { oben: 0, rechts: 0, unten: 0, links: 0 }), OB);
  gleich('C17 Zuschneiden zu viel', R.zuschneiden(ob, iq, { oben: 60, rechts: 0, unten: 50, links: 0 }), { fehler: 'prozent' });

  /* C18 Block 2 lesende Prüfungen: Text je Block, Barrierefreiheit der HTML */
  var PB = '<!DOCTYPE html><html><head><title></title><style>p{x:1}</style></head><body>\n<h1>Titel</h1><h3>Sprung</h3><p>Ein <b>fetter</b> Satz.</p><ul><li>Punkt</li></ul>\n<img src="a.png"><img src="b.png" alt="b.png"><a href="#x"></a>\n<table><tr><td>1</td></tr></table><script>var t="nicht";</script>\n</body></html>';
  var pb = Q.analysiere(PB);
  gleich('C18 Text je Block', R.textBloecke(pb).map(function (b) { return b.text; }), ['Titel', 'Sprung', 'Ein fetter Satz.', 'Punkt', '1']);
  gleich('C18 Barrierefreiheit HTML', R.barrierefreiHtml(pb).map(function (f) { return f.art + ':' + f.text.slice(0, 20); }),
    ['muss:Der Titel der Seite ', 'muss:Die Sprache der Seit', 'sollte:Überschrift springt ', 'muss:Bild ohne Alternativ', 'sollte:Alternativtext ist e', 'muss:Link ohne lesbaren N', 'sollte:Tabelle ohne Kopfzel']);
  gleich('C18 saubere Datei: nichts', R.barrierefreiHtml(Q.analysiere('<!DOCTYPE html><html lang="de"><head><title>T</title></head><body><h1>A</h1><h2>B</h2><img src="a.png" alt="Ein Kind"><table><tr><th>K</th></tr></table></body></html>')), []);

  /* C19 Block 3: Seite quer, Papierformat, Ränder, Titel, Fussnoten, Nummerierung */
  var PG = '<!DOCTYPE html><html><head><title>Alt</title></head><body>\n<section class="page"><h1>Kopf</h1><p>Ein Satz hier.</p><ol><li>a</li></ol><ul class="pk"><li>b</li></ul></section>\n<section class="page"><p>Zweite Seite.</p><ol start="3" type="a"><li>c</li></ol></section>\n</body></html>';
  var pg = Q.analysiere(PG), sq = function (nr) { return qVon(pg, 'section', nr); }, ohneStil = function (x) { return x.replace(/<style data-lw-stil="[^"]*">[^<]*<\/style>/g, ''); };
  s = R.seiteQuer(pg, sq(0)); diff('C19 Seite quer', PG, s); enthaelt('C19 Seite quer: Kennzeichen', s, '<section class="page" data-lw-seite="quer">'); enthaelt('C19 Seite quer: Druck', s, '@page lw-quer{size:A4 landscape}');
  gleich('C19 Seite wieder hoch = Original (ohne Stilblock)', ohneStil(R.seiteQuer(Q.analysiere(s), qVon(Q.analysiere(s), 'section', 0))), PG);
  s = R.papier(pg, 'A5'); diff('C19 Papierformat A5', PG, s); enthaelt('C19 A5 Masse', s, 'width:148mm!important;height:210mm!important'); gleich('C19 Papierformat lesen', R.papierLies(Q.analysiere(s)), 'A5');
  gleich('C19 Papierformat A4 = Original', R.papier(Q.analysiere(s), 'A4'), PG); gleich('C19 Papierformat unbekannt', R.papier(pg, 'B9'), { fehler: 'art' });
  s = R.raender(pg, { oben: '20', rechts: '', unten: '', links: '15,5' }); diff('C19 Ränder alle Seiten', PG, s); enthaelt('C19 Ränder Werte', s, '{padding-top:20mm!important;padding-left:15.5mm!important}');
  gleich('C19 Ränder lesen', R.raenderLies(Q.analysiere(s)), { oben: '20', rechts: '', unten: '', links: '15.5' });
  gleich('C19 Ränder leer = Original', R.raender(Q.analysiere(s), {}), PG); gleich('C19 Ränder ungültig', R.raender(pg, { oben: 'x' }), { fehler: 'zahl' });
  s = R.raenderSeite(pg, sq(1), { oben: '10' }); diff('C19 Ränder nur diese Seite', PG, s, { alt: '', neu: ' style="padding-top:10mm"' });
  s = R.titel(pg, 'Neu & <gut>'); diff('C19 Titel', PG, s, { alt: 'Alt', neu: 'Neu &amp; &lt;gut>' }); gleich('C19 Titel lesen', R.titelLies(Q.analysiere(s)), 'Neu & <gut>');
  var pp = qVon(pg, 'p', 0), hh = qVon(pg, 'h1', 0);
  s = R.fussnoteEin(pg, { q: pp, i0: 0, o0: 3 }, 'Quelle A'); diff('C19 Fussnote einfügen', PG, s);
  enthaelt('C19 Fussnote: Verweis', s, '<p>Ein<sup data-lw-fnref="1"><a href="#lw-fn-1" id="lw-fnref-1">1</a></sup> Satz hier.</p>');
  enthaelt('C19 Fussnote: Notiz am Ende der Seite', s, '<aside data-lw-fussnoten=""><p data-lw-fn="1" id="lw-fn-1"><span data-lw-fnnr="">1</span> Quelle A <a href="#lw-fnref-1" aria-label="zurück zum Text">↩</a></p></aside></section>');
  var f1 = Q.analysiere(s), s2 = R.fussnoteEin(f1, { q: qVon(f1, 'h1', 0), i0: 0, o0: 4 }, 'Vorne'); diff('C19 zweite Fussnote davor', s, s2);
  enthaelt('C19 zweite Fussnote: neu nummeriert', s2, '<h1>Kopf<sup data-lw-fnref="2"><a href="#lw-fn-2" id="lw-fnref-2">1</a></sup></h1><p>Ein<sup data-lw-fnref="1"><a href="#lw-fn-1" id="lw-fnref-1">2</a></sup>');
  enthaelt('C19 zweite Fussnote: Notizen in Verweisreihenfolge', s2, '<span data-lw-fnnr="">1</span> Vorne <a href="#lw-fnref-2" aria-label="zurück zum Text">↩</a></p><p data-lw-fn="1" id="lw-fn-1"><span data-lw-fnnr="">2</span> Quelle A');
  gleich('C19 Fussnoten lesen', R.fussnoten(Q.analysiere(s2)).map(function (f) { return f.id + ':' + f.text; }), ['2:Vorne', '1:Quelle A']);
  var s3 = R.fussnoteText(Q.analysiere(s2), '1', 'Quelle B'); diff('C19 Fussnote bearbeiten', s2, s3, { alt: 'A', neu: 'B' });
  var s4 = R.fussnoteWeg(Q.analysiere(s2), '2'); diff('C19 Fussnote löschen', s2, s4); gleich('C19 Fussnote löschen: Rest neu nummeriert = eine Fussnote', s4, s.replace('<title>Alt</title>', '<title>Alt</title>'));
  gleich('C19 letzte Fussnote löschen = Original (ohne Stilblock)', ohneStil(R.fussnoteWeg(Q.analysiere(s4), '1')), PG);
  gleich('C19 Fussnote ohne Text', R.fussnoteEin(pg, { q: pp, i0: 0, o0: 3 }, ' '), { fehler: 'leer' });
  var ol1 = qVon(pg, 'ol', 0), ol2 = qVon(pg, 'ol', 1), ul1 = qVon(pg, 'ul', 0);
  gleich('C19 Liste von li', R.listeVon(pg, qVon(pg, 'li', 0)), ol1);
  s = R.listeBearbeiten(pg, ol1, 'A', '5'); diff('C19 Liste bearbeiten', PG, s); enthaelt('C19 Liste bearbeiten: Werte', s, '<ol start="5" type="A"><li>a</li></ol>');
  gleich('C19 Liste bearbeiten 1 und Start 1 = Original', R.listeBearbeiten(Q.analysiere(s), ol1, '1', '1'), PG);
  gleich('C19 Liste bearbeiten: Aufzählung', R.listeBearbeiten(pg, ul1, 'A', '1'), { fehler: 'ol' }); gleich('C19 Liste bearbeiten: Start ungültig', R.listeBearbeiten(pg, ol1, '1', 'x'), { fehler: 'zahl' });
  s = R.neuBeginnen(pg, ol2); diff('C19 Nummerierung neu beginnen', PG, s, { alt: 'start="3" ', neu: '' }); gleich('C19 neu beginnen: schon bei 1', R.neuBeginnen(pg, ol1), { fehler: 'eins' });
  s = R.listeDefinieren(pg, ul1, 'Punkte'); diff('C19 Neue Liste aus dieser Liste', PG, s, { alt: '', neu: ' data-lw-liste="Punkte"' }); gleich('C19 Listennamen', R.listenNamen(Q.analysiere(s)), ['Punkte']);
  gleich('C19 Name doppelt', R.listeDefinieren(Q.analysiere(s), ol1, 'Punkte'), { fehler: 'schon' });
  var s5 = R.listeAnwenden(Q.analysiere(s), ol1, 'Punkte'); diff('C19 Liste anwenden', s, s5); enthaelt('C19 Liste anwenden: wie das Vorbild', s5, '<ul data-lw-liste="Punkte" class="pk"><li>a</li></ul>');
  gleich('C19 Liste anwenden: unbekannter Name', R.listeAnwenden(pg, ol1, 'Nichts'), { fehler: 'leer' });

  /* C20 Block 4: Rahmen gestalten, Gestaltung kopieren/einfügen/entfernen, Objektformate, Umfluss passend, Formatvorlage neu definieren */
  if (!ctx.LW.hoCss) vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35j-ho-css.js'), 'utf8'), ctx, { filename: '35j-ho-css.js' });
  var RG = '<!DOCTYPE html><html><head><title>R</title><style>\n.kasten { color: #333; }\np { margin: 0; }\n</style></head><body>\n<div class="kasten" style="background-color:#eee;border-radius:2mm;color:red">A</div>\n<div class="kasten">B</div>\n<img src="data:image/png;base64,iVBORw0KGgo=" alt="x">\n<p style="font-size:14pt;line-height:1.5">Absatz</p>\n</body></html>';
  var rg = Q.analysiere(RG), d0 = qVon(rg, 'div', 0), d1 = qVon(rg, 'div', 1), im = qVon(rg, 'img', 0), p0 = qVon(rg, 'p', 0);
  s = R.gestalten(rg, [d1], { 'background-color': '#f3ece4', border: '1px solid #8a6a4a', 'border-radius': '3', opacity: '80', padding: '', 'box-shadow': 'ja' }); diff('C20 Rahmen gestalten', RG, s, { alt: '', neu: ' style="background-color:#f3ece4;border:1px solid #8a6a4a;border-radius:3px;opacity:0.8;box-shadow:0 1mm 3mm rgba(0,0,0,.25)"' });
  gleich('C20 Rahmen gestalten: ungültig', R.gestalten(rg, [d1], { border: 'x;y' }), { fehler: 'wert' });
  gleich('C20 Gestaltung lesen (nur Gestaltung, nicht color)', R.gestaltungLies(rg, d0), { 'background-color': '#eee', 'border-radius': '2mm' });
  s = R.gestaltungEinsetzen(rg, [d1], R.gestaltungLies(rg, d0)); diff('C20 Gestaltung einfügen', RG, s, { alt: '', neu: ' style="background-color:#eee;border-radius:2mm"' });
  s = R.gestaltungWeg(rg, [d0]); diff('C20 Gestaltung entfernen (color bleibt)', RG, s, { alt: 'background-color:#eee;border-radius:2mm;', neu: '' });
  s = R.objektformatNeu(rg, d0, 'Hinweis'); diff('C20 Objektformat neu', RG, s); enthaelt('C20 Objektformat: Element', s, '<div class="kasten" style="color:red" data-lw-objektformat="Hinweis">A</div>');
  enthaelt('C20 Objektformat: Regel', s, '<style data-lw-stil="objektformate">[data-lw-objektformat="Hinweis"]:not(#lw-0):not(#lw-1){background-color:#eee;border-radius:2mm}</style>');
  gleich('C20 Objektformate lesen', R.objektformate(Q.analysiere(s)).map(function (f) { return f.name; }), ['Hinweis']);
  var of = Q.analysiere(s), s2 = R.objektformatAnwenden(of, [qVon(of, 'div', 1)], 'Hinweis'); diff('C20 Objektformat anwenden', s, s2, { alt: '', neu: ' data-lw-objektformat="Hinweis"' });
  gleich('C20 Objektformat anwenden: unbekannt', R.objektformatAnwenden(of, [qVon(of, 'div', 1)], 'X'), { fehler: 'leer' });
  var s3 = R.objektformatBearbeiten(Q.analysiere(s2), 'Hinweis', { 'background-color': '#dde', 'border-radius': '' }); diff('C20 Objektformat bearbeiten', s2, s3, { alt: 'eee;border-radius:2mm', neu: 'dde' });
  var o3 = Q.analysiere(s3), s4 = R.objektformatLoesen(o3, [qVon(o3, 'div', 0)]); diff('C20 Objektformat lösen', s3, s4); enthaelt('C20 lösen: Werte ins style', s4, '<div class="kasten" style="color:red;background-color:#dde">A</div>');
  gleich('C20 Name doppelt', R.objektformatNeu(Q.analysiere(s), qVon(Q.analysiere(s), 'div', 1), 'Hinweis'), { fehler: 'schon' });
  s = R.umflussKontur(rg, im); diff('C20 Umfluss passend (Bild)', RG, s); enthaelt('C20 Umfluss passend: Umriss', s, 'style="float:left;shape-margin:6pt;shape-outside:url(&quot;data:image/png;base64,iVBORw0KGgo=&quot;)"');
  s = R.umflussKontur(rg, d1); enthaelt('C20 Umfluss passend (Kasten)', s, 'style="float:left;shape-margin:6pt;shape-outside:border-box"');
  gleich('C20 Vorlage von Kasten / Absatz', [R.vorlageVon(rg, d0), R.vorlageVon(rg, p0)], [{ selektor: '.kasten', nr: 1 }, { selektor: 'p', nr: 2 }]);
  s = R.vorlageNeuDefinieren(rg, p0); diff('C20 Formatvorlage neu definieren', RG, s); enthaelt('C20 neu definieren: Regel', s, 'p { margin: 0; font-size: 14pt; line-height: 1.5; }'); enthaelt('C20 neu definieren: style weg', s, '<p>Absatz</p>');
  gleich('C20 neu definieren ohne direkte Formatierung', R.vorlageNeuDefinieren(rg, d1), { fehler: 'direkt' });
  s = R.vorlageSetze(rg, d1, { 'line-height': '1.3' }); diff('C20 Zeilenabstand der Vorlage', RG, s); enthaelt('C20 Zeilenabstand: Regel', s, '.kasten { color: #333; line-height: 1.3; }');
  var RH = '<!DOCTYPE html><html><head><title>R</title></head><body><h2 style="color:blue">X</h2></body></html>', rh = Q.analysiere(RH);
  s = R.vorlageNeuDefinieren(rh, qVon(rh, 'h2', 0)); diff('C20 neu definieren ohne Regel: neue Regel', RH, s); enthaelt('C20 neue Regel h2', s, 'h2'); enthaelt('C20 neue Regel: Wert', s, 'color: blue'); enthaelt('C20 h2 ohne style', s, '<h2>X</h2>');

  /* C21 Block 5: Textanpassung, Anker, Bausteine, Link am Objekt, Form, Video/Ton, Bild frei */
  var AN = '<!DOCTYPE html><html><head><title>A</title></head><body>\n<section class="page"><h2 id="z1">Ziel eins</h2><p>Text <img src="a.png" alt="A"> weiter.</p><div class="box" style="height:20mm">Box</div>'
    + '<svg width="10" height="10"><rect x="1" y="1" width="8" height="8" fill="none" stroke="currentColor"/><line x1="0" y1="0" x2="5" y2="5"/></svg><video src="v.mp4" controls></video><h3 id="z2">Ziel zwei</h3></section>\n</body></html>';
  var an = Q.analysiere(AN), aimg = qVon(an, 'img', 0), abox = qVon(an, 'div', 0), asvg = qVon(an, 'svg', 0), avid = qVon(an, 'video', 0), ap = qVon(an, 'p', 0), asec = qVon(an, 'section', 0);
  s = R.autofitForm(an, [abox]); diff('C21 Form an Text', AN, s); enthaelt('C21 Form an Text: Werte und Merker', s, '<div class="box" style="height:auto;max-height:none;overflow:visible" data-lw-autofit="height:20mm">');
  enthaelt('C21 Form an Text ohne eigene Höhe', R.autofitForm(an, [ap]), '<p style="height:auto;max-height:none;overflow:visible" data-lw-autofit="form">'); gleich('C21 Textanpassung aus ohne eigene Höhe = Original', R.autofitAus(Q.analysiere(R.autofitForm(an, [ap])), [ap]), AN);
  gleich('C21 Textanpassung aus = Original', R.autofitAus(Q.analysiere(s), [abox]), AN); gleich('C21 Textanpassung aus ohne Marker', R.autofitAus(an, [abox]), { fehler: 'autofit' });
  s = R.ankerUeber(an, aimg); diff('C21 Anker über dem Text', AN, s); enthaelt('C21 Anker über: Bild vor dem Absatz', s, '<img src="a.png" alt="A" style="display:block"><p>Text  weiter.</p>');
  s = R.ankerEigen(an, aimg); diff('C21 Anker am Absatz', AN, s); enthaelt('C21 Anker am Absatz: Werte', s, '<p style="position:relative">Text <img src="a.png" alt="A" style="position:absolute;left:0;top:0"> weiter.</p>');
  gleich('C21 Anker lösen nach Anker am Absatz', R.ankerLoesen(Q.analysiere(s), aimg), AN.replace('<p>', '<p style="position:relative">'));
  pruefe('C21 Anker: Objekt nicht im Absatz -> eigene Zeile an seiner Stelle (nacht/ablehnungen Nr. 44)', /<div class="box" style="height:20mm;display:block">Box<\/div>/.test(R.ankerUeber(an, abox))); gleich('C21 Anker lösen ohne Anker', R.ankerLoesen(an, aimg), { fehler: 'anker' });
  s = R.baustein(an, ap, 'glossar', 'nach'); diff('C21 Glossar einfügen', AN, s); enthaelt('C21 Glossar', s, '<table data-lw-baustein="glossar"><thead><tr><th>Begriff</th><th>Erklärung</th></tr></thead>');
  s = R.baustein(an, ap, 'literatur', 'nach'); diff('C21 Literatur einfügen', AN, s); enthaelt('C21 Literatur', s, '<section data-lw-baustein="literatur"><h2>Literatur</h2><ul>');
  s = R.baustein(an, ap, 'sprungkarten', 'nach'); diff('C21 Sprungkarten einfügen', AN, s); enthaelt('C21 Sprungkarten', s, '<nav data-lw-baustein="sprungkarten" aria-label="Nachschlagen"><ul><li><a href="#z1">Ziel eins</a></li><li><a href="#z2">Ziel zwei</a></li></ul></nav>');
  gleich('C21 Sprungkarten ohne Ziele', R.baustein(Q.analysiere('<!DOCTYPE html><html><head></head><body><p>x</p></body></html>'), 4, 'sprungkarten', 'nach'), { fehler: 'ziele' });
  s = R.objektLink(an, aimg, '#z2'); diff('C21 Link am Objekt', AN, s); enthaelt('C21 Link am Objekt: Hülle', s, '<a href="#z2"><img src="a.png" alt="A"></a>');
  var lk = Q.analysiere(s), s2 = R.objektLink(lk, aimg + 1, 'https://example.org'); diff('C21 Link am Objekt ändern', s, s2, { alt: '#z2', neu: 'https://example.org' });
  gleich('C21 Link am Objekt entfernen = Original', R.objektLink(lk, aimg + 1, ''), AN); gleich('C21 Link am Objekt: javascript abgelehnt', R.objektLink(an, aimg, 'javascript:alert(1)'), { fehler: 'link' });
  s = R.formEigenschaften(an, asvg, { fuellung: '#f3ece4', linie: '#8a6a4a', staerke: '2' }); diff('C21 Form bearbeiten', AN, s);
  enthaelt('C21 Form: Rechteck', s, '<rect x="1" y="1" width="8" height="8" fill="#f3ece4" stroke="#8a6a4a" stroke-width="2"/>'); enthaelt('C21 Form: Linie ohne Füllung', s, '<line x1="0" y1="0" x2="5" y2="5" stroke="#8a6a4a" stroke-width="2"/>');
  gleich('C21 Form: ungültige Farbe', R.formEigenschaften(an, asvg, { fuellung: 'url(x)' }), { fehler: 'wert' }); gleich('C21 Form: keine Form', R.formEigenschaften(an, abox, {}), { fehler: 'form' });
  s = R.mediumEigenschaften(an, avid, { autoplay: true, loop: true, controls: true, muted: true, poster: 'p.png' }); diff('C21 Video bearbeiten', AN, s, { alt: '', neu: ' autoplay="" loop="" muted="" poster="p.png"' });
  gleich('C21 Video: Steuerung aus', R.mediumEigenschaften(an, avid, { controls: false }), AN.replace(' controls>', '>'));
  var png = 'data:image/png;base64,iVBORw0KGgo=';
  s = R.bildFrei(an, asec, png, ''); diff('C21 Bild frei', AN, s); enthaelt('C21 Bild frei: am Ende der Seite', s, '<img src="' + png + '" alt="" style="position:absolute;left:20mm;top:20mm;width:50mm;height:auto"></section>'); enthaelt('C21 Bild frei: Seite relativ', s, '<section class="page" style="position:relative">');

  /* C22 Block 6: AutoText-Text, Formel als Bild, Video/Ton, eigene HTML-Bausteine, Text eines Elements */
  var BX = '<!DOCTYPE html><html><head><title>B</title></head><body>\n<section class="page" id="s"><p id="p1">Hallo Welt</p><div id="d1" class="k"><p id="p2">A <b>fett</b></p></div><img id="f" src="x.png" alt="" data-lw-formel="a"></section>\n</body></html>';
  var bx = Q.analysiere(BX), bp1 = qVon(bx, 'p', 0), bd1 = qVon(bx, 'div', 0), bf = qVon(bx, 'img', 0);
  s = R.textAnStelle(bx, { q: bp1, i0: 0, o0: 5, i1: 0, o1: 5 }, 'X <y>\nZ'); diff('C22 AutoText an der Schreibmarke', BX, s, { alt: '', neu: 'X &lt;y><br>Z' });
  gleich('C22 AutoText leer', R.textAnStelle(bx, { q: bp1, i0: 0, o0: 0, i1: 0, o1: 0 }, ''), { fehler: 'leer' });
  var png0 = 'data:image/png;base64,iVBORw0KGgo=';
  gleich('C22 Formel als Bild', R.formelHtml(png0, 'a<b', 'Formel: a<b', 12.34), '<img src="' + png0 + '" alt="Formel: a<b" data-lw-formel="a<b" style="width:12.3mm;height:auto">');
  gleich('C22 Formel: nur PNG', R.formelHtml('data:text/html;base64,AA==', 'a', '', 5), { fehler: 'art' });
  s = R.formelErsetzen(bx, bf, png0, 'b^2', 'Formel: b^2', 20); diff('C22 Formel bearbeiten', BX, s); enthaelt('C22 Formel bearbeiten: Werte', s, '<img id="f" src="' + png0 + '" alt="Formel: b^2" data-lw-formel="b^2" style="width:20mm;height:auto">');
  gleich('C22 Formel bearbeiten: keine Formel', R.formelErsetzen(bx, bp1, png0, 'b', '', 2), { fehler: 'formel' });
  gleich('C22 Video', R.mediumHtml('film.mp4'), '<video src="film.mp4" controls style="max-width:100%"></video>'); gleich('C22 Ton', R.mediumHtml('https://example.org/a.MP3?x=1'), '<audio src="https://example.org/a.MP3?x=1" controls></audio>');
  gleich('C22 Medium: eingebettet (nacht/ablehnungen)', [R.mediumHtml('data:video/mp4;base64,AA'), R.mediumHtml('data:audio/mpeg;base64,AA')], ['<video src="data:video/mp4;base64,AA" controls style="max-width:100%"></video>', '<audio src="data:audio/mpeg;base64,AA" controls></audio>']); gleich('C22 Medium: data:text/html bleibt aus', R.mediumHtml('data:text/html,<b>'), { fehler: 'link' }); gleich('C22 Medium: javascript', R.mediumHtml('javascript:x'), { fehler: 'link' });
  gleich('C22 Baustein von Element', R.bausteinVon(bx, bd1), '<div id="d1" class="k"><p id="p2">A <b>fett</b></p></div>'); gleich('C22 Baustein: nicht body', R.bausteinVon(bx, qVon(bx, 'body', 0)), { fehler: 'wahl' });
  gleich('C22 Baustein ohne ids', R.ohneIds('<div id="d1" class="k"><p id=\'p2\' data-id="x">A</p><a href="#id=1">l</a></div>'), '<div class="k"><p data-id="x">A</p><a href="#id=1">l</a></div>');
  gleich('C22 Text eines Elements', R.textVon(bx, qVon(bx, 'section', 0)), 'Hallo Welt A fett');

  /* C23 Block 7: Textstücke, Ersetzen im Element, Wort an der Schreibmarke, Übersetzen als reiner Text */
  var HX = '<!DOCTYPE html><html><head><title>T</title><style>p{}</style></head><body>\n<section class="page"><h2 id="h">Titel</h2><p id="a">Das ist ein Fehlr im Satz.</p><ul><li>Punkt <b>fett</b> eins</li></ul><div><p>Im&nbsp;Kasten</p></div><script>var x="<p>nein</p>";</script></section>\n</body></html>';
  var hx = Q.analysiere(HX), hp = qVon(hx, 'p', 0), hli = qVon(hx, 'li', 0), hp2 = qVon(hx, 'p', 1);
  gleich('C23 Textstücke', R.textEinheiten(hx).map(function (u) { return u.text; }), ['Titel', 'Das ist ein Fehlr im Satz.', 'Punkt fett eins', 'Im Kasten']);
  gleich('C23 Textstücke im Element', R.textEinheiten(hx, qVon(hx, 'ul', 0)).map(function (u) { return u.q; }), [hli]);
  s = R.textErsetzenIn(hx, hp, 'Fehlr', 'Fehler'); diff('C23 Ersetzen im Element', HX, s, { alt: '', neu: 'e' });
  gleich('C23 Ersetzen mit Leerzeichen trifft &nbsp;', R.textErsetzenIn(hx, hp2, 'Im Kasten', 'Im Rahmen'), HX.replace('Im&nbsp;Kasten', 'Im Rahmen'));
  gleich('C23 Ersetzen über Formatierung: Fehler', R.textErsetzenIn(hx, hli, 'Punkt fett', 'X'), { fehler: 'stelle' });
  s = R.textErsetzenIn(hx, hli, 'fett', 'kräftig'); enthaelt('C23 Ersetzen im fetten Teil', s, '<li>Punkt <b>kräftig</b> eins</li>');
  var st = R.wortAnStelle(hx, { q: hp, i0: 0, o0: 14, i1: 0, o1: 14 }); gleich('C23 Wort an der Schreibmarke', [st.wort, st.o0, st.o1, st.satz], ['Fehlr', 12, 17, 'Das ist ein Fehlr im Satz.']);
  gleich('C23 Wort aus Markierung über zwei Wörter', R.wortAnStelle(hx, { q: hp, i0: 0, o0: 4, i1: 0, o1: 11 }), { fehler: 'wort' });
  gleich('C23 Wort ersetzen', R.wortErsetzen(hx, st, 'Irrtum'), HX.replace('Fehlr', 'Irrtum'));
  s = R.einheitenTexte(hx, [{ q: hp, text: 'This is <an> error.' }, { q: hli, text: 'Point bold one' }]); diff('C23 Übersetzen', HX, s);
  enthaelt('C23 Übersetzen: ein Textknoten', s, '<p id="a">This is &lt;an> error.</p>'); enthaelt('C23 Übersetzen: Formatierung wird reiner Text', s, '<li>Point bold one</li>');
  gleich('C23 Formatierung im Element', [R.mitFormat(hx, hp), R.mitFormat(hx, hli)], [false, true]);
  gleich('C23 Objekt im Element', [R.hatObjekt(hx, hp), R.hatObjekt(hx, hli), (function () { var o = Q.analysiere('<p>a <img src=x> b</p>'); return R.hatObjekt(o, qVon(o, 'p', 0)); })()], [false, false, true]);
  gleich('C23 Kasten mit Text zählt', R.textEinheiten(Q.analysiere('<div class=k>Hallo <b>du</b></div><div><p>x</p></div>')).map(function (u) { return u.text; }), ['Hallo du', 'x']);
  /* C24 Block 8: Auswahlbereich, Statistik, Grösse per Taste */
  var H8 = '<!DOCTYPE html><html><head><style>p{margin:0}</style></head><body><section class="page" id="p1"><h1 id="t">Titel hier</h1><p data-lw-name="Einstieg">Ein zwei drei.</p><img src="x.png" data-lw-ausgeblendet="" data-lw-nicht-drucken=""><script>var x=1;</script></section><section class="page"><p>Vier.</p></section></body></html>';
  var h8 = Q.analysiere(H8), p8 = qVon(h8, 'section', 0), l8 = R.seitenElemente(h8, p8);
  gleich('C24 Elemente der Seite', l8.map(function (e) { return [e.tag, e.id, e.name, e.text, e.aus, e.nichtDrucken]; }), [['h1', 't', '', 'Titel hier', false, false], ['p', '', 'Einstieg', 'Ein zwei drei.', false, false], ['img', '', '', '', true, true]]);
  s = R.elementName(h8, qVon(h8, 'h1', 0), 'Kopf'); diff('C24 Element umbenennen', H8, s, { alt: '', neu: ' data-lw-name="Kopf"' });
  gleich('C24 Name entfernen', R.elementName(h8, qVon(h8, 'p', 0), '  '), H8.replace(' data-lw-name="Einstieg"', ''));
  gleich('C24 Name zu lang', R.elementName(h8, qVon(h8, 'p', 0), new Array(62).join('x')), { fehler: 'name' });
  gleich('C24 Statistik', R.statistik(h8, qVon(h8, 'section', 1)), { seiten: 2, seite: 2, woerter: 6, zeichen: 31, ohneLeer: 26, absaetze: 3 });
  s = R.groessePx(h8, qVon(h8, 'img', 0), 120.4, 80); enthaelt('C24 Grösse per Taste', s, 'style="width:120px;height:80px"');
  gleich('C24 Grösse ungültig', R.groessePx(h8, qVon(h8, 'img', 0), 0, 80), { fehler: 'wert' });
  /* C25 Block 10/11: Material frei mit Breite; Diagramm/Schaubild als Bild mit Daten */
  var PNG = 'data:image/png;base64,iVBORw0KGgo=';
  var H9 = '<!DOCTYPE html><html><head></head><body><section class="page" id="p1"><p id="a">Text</p></section></body></html>', h9 = Q.analysiere(H9);
  enthaelt('C25 Bild frei mit Breite', R.bildFrei(h9, qVon(h9, 'section', 0), PNG, 'Stern', 20), 'width:20mm;height:auto');
  enthaelt('C25 Bild frei ohne Breite (50)', R.bildFrei(h9, qVon(h9, 'section', 0), PNG, 'Stern'), 'width:50mm;height:auto');
  var gh = R.grafikHtml(PNG, 'diagramm', { art: 'saeulen', titel: 'A "B" & C' }, 'Säulen', 120);
  gleich('C25 Grafik-HTML', gh, '<img src="' + PNG + '" alt="Säulen" data-lw-grafik="diagramm" data-lw-daten="{&quot;art&quot;:&quot;saeulen&quot;,&quot;titel&quot;:&quot;A \\&quot;B\\&quot; &amp; C&quot;}" style="width:120mm;height:auto">');
  gleich('C25 Grafik falsche Art', R.grafikHtml(PNG, 'skript', {}, '', 10), { fehler: 'art' });
  gleich('C25 Grafik kein PNG', R.grafikHtml('data:text/html;base64,AA==', 'diagramm', {}, '', 10), { fehler: 'art' });
  var H10 = H9.replace('<p id="a">Text</p>', '<p id="a">Text</p>' + gh), h10 = Q.analysiere(H10), qg = qVon(h10, 'img', 0);
  gleich('C25 Grafik lesen', R.grafikVon(h10, qg), { feld: 'diagramm', daten: { art: 'saeulen', titel: 'A "B" & C' }, b: 120, alt: 'Säulen' });
  gleich('C25 Grafik lesen: kein Grafik-Bild', R.grafikVon(h10, qVon(h10, 'p', 0)), null);
  s = R.grafikErsetzen(h10, qg, PNG.replace('=', 'A='), 'diagramm', { art: 'linien' }, 'Linien', 90);
  var g2 = R.grafikVon(Q.analysiere(s), qg);
  gleich('C25 Grafik ersetzen', [g2.daten, g2.b, g2.alt], [{ art: 'linien' }, 90, 'Linien']);
  gleich('C25 Grafik ersetzen: andere Art', R.grafikErsetzen(h10, qg, PNG, 'schaubild', {}, '', 90), { fehler: 'grafik' });
  /* C26 Block 12: Folienformat */
  var H11 = '<!DOCTYPE html><html><head></head><body><section class="page" id="p1"><p>x</p></section></body></html>', h11 = Q.analysiere(H11);
  s = R.papier(h11, 'F169'); enthaelt('C26 Folie 16:9 Breite', s, 'width:338.7mm!important;height:190.5mm!important'); enthaelt('C26 Folie 16:9 @page', s, '@page{size:338.7mm 190.5mm}');
  gleich('C26 Folienformat lesen', R.papierLies(Q.analysiere(s)), 'F169');
  enthaelt('C26 A5 bleibt', R.papier(h11, 'A5'), '@page{size:A5}');
  /* C27 Block 13: Rand-Reiter */
  var H12 = '<!DOCTYPE html><html><head></head><body><section class="page" id="p1"><h2>Eins</h2><h3>Eins a</h3><p>x</p></section><section class="page" id="p2"><h2>Zwei</h2><p>y</p></section></body></html>', h12 = Q.analysiere(H12);
  var ixs = R.randreiterIndex(h12); gleich('C27 Kapitel aus h2/h3', ixs.ueberschriften.map(function (x) { return x.ebene + x.text + x.si; }).join(','), '1Eins0,2Eins a0,1Zwei1');
  var rrB = function (ix, si, pf, cfg) { return '<div class="lw-rr" style="width:' + pf.b + 'mm"><span class="lw-rr-tab">' + si + '</span></div>'; };
  s = R.randreiter(h12, { stil: 'rund', an: true }, rrB); enthaelt('C27 Reiter je Seite', s, '<div data-lw-randreiter="{&quot;stil&quot;:&quot;rund&quot;,&quot;an&quot;:true}" aria-hidden="true" class="lw-rr" style="width:210mm"><span class="lw-rr-tab">1</span></div></section>');
  enthaelt('C27 Stilblock', s, '<style data-lw-stil="randreiter">');
  gleich('C27 Einstellungen lesen', R.randreiterVon(Q.analysiere(s)).stil, 'rund');
  var s2 = R.randreiter(Q.analysiere(s), { stil: 'eckig', an: true }, rrB); gleich('C27 neu übernehmen ersetzt', (s2.match(/data-lw-randreiter=/g) || []).length, 2);
  gleich('C27 aus = Ausgangsdatei', R.randreiter(Q.analysiere(s2), null, rrB), H12);
  gleich('C27 aus ohne Reiter = Fehler', R.istFehler(R.randreiter(h12, null, rrB)), true);
  gleich('C27 ohne Überschriften = Fehler', R.istFehler(R.randreiter(Q.analysiere('<html><body><section class="page"><p>x</p></section></body></html>'), { stil: 'rund' }, rrB)), true);
  /* C28 Block 14: Zeichnungen aus der Vorführung */
  var H13 = '<!DOCTYPE html><html><head></head><body><section class="page" id="p1"><p>x</p></section><section class="page" id="p2"><p>y</p></section></body></html>', h13 = Q.analysiere(H13);
  var pz = R.seiten(h13);
  s = R.zeichnungen(h13, [{ q: pz[0], b: 210, h: 297, striche: [{ farbe: '#d62828', breite: 1.2, deck: 1, punkte: [10, 10, 20.456, 30] }] }, { q: pz[1], b: 210, h: 297, striche: [{ farbe: '#F5C400', breite: 7.2, deck: 0.4, punkte: [5, 5] }] }]);
  enthaelt('C28 Strich Seite 1', s, '<svg data-lw-zeichnung="" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" style="width:210mm;height:297mm" aria-hidden="true"><path d="M10 10L20.46 30" fill="none" stroke="#D62828" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></section>');
  enthaelt('C28 Leuchtstift Deckkraft, Punkt', s, '<path d="M5 5l0 0.01" fill="none" stroke="#F5C400" stroke-width="7.2" stroke-opacity="0.4"');
  enthaelt('C28 Stilblock', s, '<style data-lw-stil="zeichnung">');
  gleich('C28 ungültige Striche = Fehler', R.istFehler(R.zeichnungen(h13, [{ q: pz[0], b: 210, h: 297, striche: [{ farbe: 'red', breite: 1, punkte: [1, 2] }, { farbe: '#000000', breite: 1, punkte: [1] }] }])), true);
  gleich('C28 nur Seiten', R.istFehler(R.zeichnungen(h13, [{ q: 1, b: 210, h: 297, striche: [{ farbe: '#000000', breite: 1, punkte: [1, 2, 3, 4] }] }])), true);
  /* C29 Block 15: Tabstopps an festen Stellen (links, rechts, zentriert, dezimal, Füllzeichen), Ebene löschen mit Inhalt */
  var TH = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<p id="z">Name Datum 12,50</p>\n<p>Fett <b>hier</b> ok</p>\n</body></html>';
  var t0 = Q.analysiere(TH), qT = qVon(t0, 'p', 0), qB = qVon(t0, 'p', 1);
  var mT = function (a, o) { var tk = Q.textknoten(a, qT); var k = 0, i = 0; for (; i < tk.length; i++) { if (o <= k + tk[i].wert.length) break; k += tk[i].wert.length; } return { q: qT, i0: i, o0: o - k, i1: i, o1: o - k, anzahl: tk.length, texte: [tk[i].wert], stelle: true }; };
  s = R.tabEinfuegen(t0, mT(t0, 5), { pos: 6, art: 'l', fuell: '.' }); diff('C29 Tab links mit Punkten', TH, s);
  enthaelt('C29 Kennzeichen und Raster', s, '<p id="z" style="display:grid;grid-template-columns:6cm minmax(0,1fr);align-items:baseline" data-lw-tabs="6:l:.">');
  enthaelt('C29 Zelle 1 mit Füllpunkten', s, '<span data-lw-tabteil="">Name </span><span data-lw-tabfuell="." style="flex:1 1 auto;min-width:.5em;margin:0 .2em;border-bottom:1px dotted"></span>');
  var t1 = Q.analysiere(s); gleich('C29 gelesen', JSON.parse(JSON.stringify(R.tabsLies(t1, qT).tabs)), [{ pos: 6, art: 'l', fuell: '.' }]);
  /* zweiter Tab (dezimal) im zweiten Teil: Schreibmarke vor «12,50» */
  var tk1 = Q.textknoten(t1, qT); gleich('C29 Text in Teilen', tk1.map(function (x) { return x.wert; }), ['Name ', 'Datum 12,50']);
  var m2 = { q: qT, i0: 1, o0: 6, i1: 1, o1: 6, anzahl: 2, texte: ['Datum 12,50'], stelle: true };
  var s2 = R.tabEinfuegen(t1, m2, { pos: 14, art: 'd', fuell: '' }); diff('C29 Tab dezimal', s, s2);
  enthaelt('C29 Dezimal: Komma an der Stelle', s2, '<span data-lw-tabanker="d" style="display:flex;width:0;white-space:nowrap"><span data-lw-tabteil="ganz" style="display:flex;width:0;justify-content:flex-end">12</span><span data-lw-tabteil="rest">,50</span></span>');
  enthaelt('C29 Spalten 6 + 8 cm', s2, 'grid-template-columns:6cm 8cm minmax(0,1fr)');
  var t2 = Q.analysiere(s2); gleich('C29 Teile wieder gelesen', R.tabsLies(t2, qT).segs, ['Name ', 'Datum ', '12,50']);
  gleich('C29 Stelle davor: sortiert statt abgelehnt (abc-C1 2b-5)', R.tabsLies(Q.analysiere(R.tabEinfuegen(t1, m2, { pos: 5, art: 'l', fuell: '' })), qT).tabs.map(function (t) { return t.pos; }), [5, 6]);
  gleich('C29 gleiche Stelle abgelehnt (Reihenfolge)', R.tabEinfuegen(t1, m2, { pos: 6, art: 'l', fuell: '' }), { fehler: 'reihenfolge' });
  enthaelt('C29 Füllzeichen bei zentriert wie Word (nacht/ablehnungen)', R.tabEinfuegen(t0, mT(t0, 5), { pos: 6, art: 'm', fuell: '.' }), '<span data-lw-tabplatz="Datum 12,50" data-lw-halb="" aria-hidden="true"></span>');
  /* bearbeiten: Tab 1 rechtsbündig, Tab 2 zentriert */
  var s3 = R.tabsAendern(t2, qT, [{ pos: 6, art: 'r', fuell: '-' }, { pos: 14, art: 'm', fuell: '' }]); diff('C29 bearbeiten rechts/zentriert', s2, s3);
  enthaelt('C29 Rechts: Text am Ende der Zelle', s3, '<span data-lw-tabfuell="-" style="flex:1 1 auto;min-width:.5em;margin:0 .2em;border-bottom:1px dashed"></span><span data-lw-tabteil="" style="white-space:nowrap">Datum </span>');
  enthaelt('C29 Zentriert: Mitte an der Stelle', s3, '<span data-lw-tabanker="m" style="display:flex;width:0;justify-content:center;white-space:nowrap"><span data-lw-tabteil="">12,50</span></span>');
  gleich('C29 Tab 1 entfernen = nur Tab 2 (Teile zusammen)', R.tabsLies(Q.analysiere(R.tabsAendern(t2, qT, [{ pos: 6, art: 'l', fuell: '.' }, { pos: 14, art: 'd', fuell: '' }], [0])), qT).segs, ['Name Datum ', '12,50']);
  s = R.tabVerschieben(t2, qT, '7,5', 1); gleich('C29 verschieben Tab 2', R.tabStelle(Q.analysiere(s), qT, 1), 7.5);
  gleich('C29 verschieben vor Tab 1: sortiert, Ausrichtung wandert mit (abc-C1 2b-5)', R.tabsLies(Q.analysiere(R.tabVerschieben(t2, qT, '5', 1)), qT).tabs.map(function (t) { return t.pos + t.art; }), ['5d', '6l']);
  gleich('C29 verschieben auf Stelle von Tab 1 abgelehnt', R.tabVerschieben(t2, qT, '6', 1), { fehler: 'reihenfolge' });
  gleich('C29 falsche Zahl', R.tabVerschieben(t2, qT, 'x'), { fehler: 'zahl' });
  gleich('C29 alle löschen = Original', R.tabWeg(t2, R.mitTab(t2)), TH);
  gleich('C29 aus bearbeitetem: löschen = Original', R.tabWeg(Q.analysiere(s3), [qT]), TH);
  var tkB = Q.textknoten(t0, qB), sB = R.tabEinfuegen(t0, { q: qB, i0: 1, o0: 2, i1: 1, o1: 2, anzahl: tkB.length, texte: ['hier'], stelle: true }, { pos: 5, art: 'l', fuell: '' });   // nacht/ablehnungen Nr. 31: wie Word
  diff('C29 Schreibmarke in <b>: <b> am Tab geschlossen und wieder geöffnet', TH, sB);
  gleich('C29 Schreibmarke in <b>: Teile', sB && R.tabsLies(Q.analysiere(sB), qB).segs, ['Fett <b>hi</b>', '<b>er</b> ok']);
  gleich('C29 Tab ohne Tabs: nichts', R.tabWeg(t0, [qT]), TH);
  /* Ebene löschen mit Inhalt: 1 Schritt, Rückgängig bytegleich */
  var eh = R.attrs(a, [qZ, qD], R.MARKER.ebene, 'Bilder'), eA = Q.analysiere(eh), el2 = R.loeschen(eA, R.inEbene(eA, 'Bilder'));
  diff('C29 Ebene löschen mit Inhalt', eh, el2); pruefe('C29 Inhalt weg', el2.indexOf('Zwei') < 0 && el2.indexOf('data-lw-ebene') < 0); pruefe('C29 Rest bleibt', el2.indexOf('fettes') > 0);

  /* C30 (A2) Wahl nach neuem Stilblock: bleibt auf demselben Element (Wasserzeichen, Nicht drucken) */
  (function () {
    var qS = qVon(a, 'section'), s1 = R.attrsMitStil(a, [qS], 'data-lw-wasserzeichen', 'ENTWURF', 'wasserzeichen');
    var st = R.wahlNachStil(a, 'wasserzeichen', s1, qS);
    pruefe('C30 Wasserzeichen: Wahl gefunden', typeof st === 'number');
    enthaelt('C30 Wasserzeichen: Wahl = dieselbe Seite', s1.slice(st, st + 60), '<section class="page" id="p1"');
    var b1 = Q.analysiere(s1); pruefe('C30 zweites Mal: kein Versatz', R.wahlNachStil(b1, 'wasserzeichen', R.attrsMitStil(b1, [qVon(b1, 'section')], 'data-lw-wasserzeichen', 'X', 'wasserzeichen'), qVon(b1, 'section')) === null);
    var s2 = R.attrsMitStil(a, [qH], R.MARKER.nichtDrucken, '', 'druck'), st2 = R.wahlNachStil(a, 'druck', s2, qH);
    enthaelt('C30 Nicht drucken: Wahl = dieselbe Überschrift', s2.slice(st2, st2 + 20), '<h2 id="t"');
    var H0 = '<!DOCTYPE html><html><body>\n<p>A</p>\n<section class="page" id="s"><p>B</p></section>\n</body></html>', a0 = Q.analysiere(H0), q0 = qVon(a0, 'section');
    var s3 = R.attrsMitStil(a0, [q0], 'data-lw-wasserzeichen', 'E', 'wasserzeichen'), st3 = R.wahlNachStil(a0, 'wasserzeichen', s3, q0);
    enthaelt('C30 ohne head: Wahl = dieselbe Seite', s3.slice(st3, st3 + 30), '<section class="page" id="s"');
    diff('C30 ohne head', H0, s3);
  })();

  /* C31 Leitung 04.12.: 6 Werkzeug-Befehle laufen im Original-Modus durch (nicht gesperrt); 8 werden gebaut; D7 wartet */
  (function () {
    var c2 = { console: console, document: {}, setTimeout: setTimeout }; c2.window = c2; c2.LW = { ui: {}, an: function () {}, hoQuelle: Q }; vm.createContext(c2);   // UI-Teil mit Attrappen (nur Kennungen, kein Lauf)
    vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35o-ho-band.js'), 'utf8'), c2, { filename: '35o-ho-band.js' });
    var HB = c2.LW.hoBand; HB.an = function () { return true; };
    'bibliothek.papierkorb bibliothek.filter-zuruecksetzen meine-bilder.verwalten dokument.papierkorb dokument.lernsituation pdfwerkstatt.zeigen'.split(' ').forEach(function (k) {
      pruefe('C31 durch (nicht gesperrt): ' + k, HB.betroffen(k) === false && HB.grund({ b: k }) === undefined && HB.grundText(k) === null && HB.aktiv(k) === true && HB.status(k) === 'durch');
    });
    pruefe('C31 ähnliche Kennung bleibt betroffen', HB.betroffen('dokument.papierkorb-leeren') === true);
    'fassungen.zeigen dokument.klassenkopie import.docx import.pptx umfluss.ignorieren folien.layout folien.layout-zuruecksetzen ansicht.lernende'.split(' ').forEach(function (k) {
      gleich('C31 noch nicht gebaut: ' + k, HB.status(k), 'noch nicht gebaut');
    });
    'ablage.migration-pruefen seite.doppelseiten rahmen.autofit-text projekt.speichern projekt.speichern-v2 ablage.sicherung-datei projekt.speichern-geschuetzt projekt.laden serie.zeigen import.html verzeichnis.kuerzel panel:folien-layout felder.einfuegen.auswahl felder.einfuegen.liste'.split(' ').forEach(function (k) {
      gleich('C31 David 04.12. noch nicht gebaut: ' + k, HB.status(k), 'noch nicht gebaut');
    });
  })();

  /* C32 (A4) Vorschläge umschaltbar und dauerhaft (fett, kursiv, Markierung, Kommentar; Master baut Agent A) */
  (function () {
    var qT = qA, sB = R.formatiere(a, m(qT, 0, 0, 0, 3, a), 'fett', 'b'), sS = R.formatiere(a, m(qT, 0, 0, 0, 3, a), 'fett', 'strong');
    diff('C32 fett b', H, sB, { alt: 'Ein', neu: '<b>Ein</b>' }); diff('C32 fett strong', H, sS, { alt: 'Ein', neu: '<strong>Ein</strong>' });
    diff('C32 kursiv i', H, R.formatiere(a, m(qT, 0, 0, 0, 3, a), 'kursiv', 'i'), { alt: 'Ein', neu: '<i>Ein</i>' });
    diff('C32 kursiv em', H, R.formatiere(a, m(qT, 0, 0, 0, 3, a), 'kursiv', 'em'), { alt: 'Ein', neu: '<em>Ein</em>' });
    var Hm = H.replace('<p id="a">', '<p id="a"><strong>x</strong> <strong>y</strong> '), am = Q.analysiere(Hm), qm = qVon(am, 'p', 0), tk = Q.textknoten(am, qm);
    var sm = R.formatiere(am, { q: qm, i0: tk.length - 1, o0: 1, i1: tk.length - 1, o1: 5, anzahl: tk.length, texte: tk.slice(-1).map(function (t) { return t.wert; }) }, 'fett', 'mehrheit');
    enthaelt('C32 fett mehrheit = strong, wenn die Datei mehr strong hat', sm, '<strong>');
    /* Umschalten und Neuladen (UI-Teil mit Attrappen; Ablage im Speicher) */
    var speicher = {};
    function sofort(v) { return { then: function (f) { return sofort(f ? f(v) : v); }, catch: function () { return this; } }; }   // synchron wie ein erfülltes Promise
    function neu() {
      var c = { console: console, document: {}, setTimeout: setTimeout }; c.window = c;
      c.LW = { ui: { toast: function () {} }, an: function () {}, hoQuelle: Q, ablage: { wert: function (k) { return sofort(speicher[k] === undefined ? null : JSON.parse(speicher[k])); }, wertSetzen: function (k, v) { speicher[k] = JSON.stringify(v); return sofort(); } } };
      vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(T.P, 'src', 'js', '35o-ho-band.js'), 'utf8'), c, { filename: '35o-ho-band.js' }); return c.LW.hoBand;
    }
    var B1 = neu(), werte = B1.VORSCHLAG_WERTE;
    gleich('C32 Werte', JSON.stringify(werte), JSON.stringify({ fettTag: ['mehrheit', 'b', 'strong'], kursivTag: ['mehrheit', 'i', 'em'], markierung: [false, true], kommentar: ['attribut', 'html-kommentar'], master: ['stilregel', 'attribut', 'duplizieren'] }));   // nacht-par-a: master
    B1.setzeVorschlag('fettTag', 'xyz'); gleich('C32 falscher Wert abgelehnt', B1.vorschlag.fettTag, 'mehrheit');
    Object.keys(werte).forEach(function (n) { werte[n].forEach(function (w) { B1.setzeVorschlag(n, w); gleich('C32 gesetzt ' + n + '=' + w, B1.vorschlag[n], w); }); });
    B1.setzeVorschlag('fettTag', 'strong'); B1.setzeVorschlag('kursivTag', 'em'); B1.setzeVorschlag('markierung', true); B1.setzeVorschlag('kommentar', 'html-kommentar');
    gleich('C32 Markierung wirkt', B1.mitMarke('<p>x</p>'), '<p data-lw-band="">x</p>');
    var B2 = neu(), geladen = null; B2.vorschlaegeLaden().then(function (v) { geladen = v; });
    gleich('C32 nach Neuladen gleich', JSON.stringify(geladen), JSON.stringify({ fettTag: 'strong', kursivTag: 'em', markierung: true, kommentar: 'html-kommentar', master: 'duplizieren' }));   // nacht-par-a: Schleife setzt zuletzt master=duplizieren
    B2.setzeVorschlag('markierung', false); gleich('C32 Markierung aus wirkt', B2.mitMarke('<p>x</p>'), '<p>x</p>');
  })();
  T.fehler = (T.fehler || 0) + fehler0; T.ok = (T.ok || 0) + ok0;
};
