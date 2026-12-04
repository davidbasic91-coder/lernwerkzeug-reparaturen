/* test-ho-artb-fett.js (nacht-artb): «Fett» und die anderen Hüllen-Befehle auf Text, den ein Skript der Datei verschoben oder erzeugt hat, dazu die Zuordnung bei
   mehrfachem Wortlaut (A/B, Moderationskarten) und der Text in SVG. Reine Logik ohne Browser (Quelle 35b, Zuordnung 35q, Band 35o, Brücke 35c, Ansicht 35d).
   Teil A: Auswahl über die Herkunft der Textknoten (Text im Körper, vom Skript verschoben; Fall «Lektionen» in zf-ls105).
   Teil B: Hülle in einer HTML-Zeichenkette des Skripts (<b>…</b>, maskiert, Schalter, Rückgängig byte-gleich), reiner Text und SVG werden abgelehnt.
   Teil C: Zuordnung: neutrale Nachbartexte (berechnete Zeitanzeige), Umfeld-Abstimmung (gleicher Wortlaut in mehreren Schritten).
   Teil D: Brücke: Botschaft auswahl mit herk/erz/umfeld, Rahmen-Skript. Teil E: Ansicht: SVG-Text mit Eingabefeld, ein Schritt, Rückgängig = Original.
   Teil G: Gegenprobe: dieselben Fälle mit dem Stand vor der Änderung (Commit ed63494) müssen rot sein.
   Optional (wenn ARTB_DATEIEN auf einen Ordner mit den Testdateien zeigt): echte Dateien zf-ls105.html und modell-folien.html (Teil H).
   Aufruf: node material-bau/werkzeug/test-ho-artb-fett.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lesen(f, alt) { return alt ? cp.execFileSync('git', ['show', 'ed63494:src/js/' + f + '.js'], { cwd: P, encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'); }
function umgebung(dateien, alt) {
  var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx); ctx.LW = {};
  dateien.forEach(function (f) { vm.runInContext(lesen(f, alt), ctx, { filename: f }); });
  return ctx.LW;
}
var LW = umgebung(['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35o-ho-band']), Q = LW.hoQuelle, E = LW.hoErzeugt, R = LW.hoBand.rein, B = LW.hoBruecke;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
function gVon(a, wert) { return Q.alleTexte(a).filter(function (t) { return t.wert === wert; })[0].g; }

/* ================= Teil A: Auswahl über die Herkunft ================= */
var HA = '<!DOCTYPE html><html><head><title>t</title></head><body><main><section class="kopf"><h1>Kopf</h1><dl class="meta"><dt>Titel</dt><dd>Eins</dd><dt>Lektionen</dt><dd>Kind 18</dd></dl></section>'
  + '<p>Selbstbestimmung ermöglichen und mehr</p></main><script>/* schiebt die Knoten um */</script></body></html>';
var aA = Q.analysiere(HA), qMain = qVon(aA, 'main'), qDt = qVon(aA, 'dt', 1), qDl = qVon(aA, 'dl'), gLek = gVon(aA, 'Lektionen'), gKind = gVon(aA, 'Kind 18'), gTitel = gVon(aA, 'Titel');
function mA(extra) {   // so meldet die Brücke «Lektionen» markiert, wenn das Skript den Knoten in ein eigenes Element ausserhalb von dt gestellt hat: q = main, Zählung der Ansicht ≠ Quelle
  var m = { q: qMain, i0: 7, o0: 0, i1: 7, o1: 9, anzahl: 31, texte: ['Lektionen'], ausrichtung: '', formate: '' };
  Object.keys(extra || {}).forEach(function (k) { m[k] = extra[k]; }); return m;
}
gleich('A1 ohne Herkunftsangabe: Zählung der Ansicht weicht ab -> skript', R.pruefeAuswahl(aA, mA()), { fehler: 'skript' });
var m2 = mA({ herk: [gLek], hoff: [0] });
gleich('A2 mit Herkunft (g, Offset 0): Auswahl gilt', R.pruefeAuswahl(aA, m2), null);
gleich('A2 umgerechnet auf das Quellelement dt', [m2.q === qDt, m2.i0, m2.o0, m2.i1, m2.o1, m2.anzahl, m2.texte], [true, 0, 0, 0, 9, 1, ['Lektionen']]);
var m3 = mA({ herk: [gLek], hoff: [0], o0: 2, o1: 6 });
R.pruefeAuswahl(aA, m3);
var s3 = R.formatiere(aA, m3, 'fett', 'mehrheit');
pruefe('A3 Fett: nur <b> um «ktio»', s3 === HA.replace('<dt>Lektionen</dt>', '<dt>Le<b>ktio</b>nen</dt>'));
pruefe('A3 Rückgängig = Original (sha256)', sha(rueck(HA, s3)) === sha(HA));
gleich('A3 ein Patch: «ktio» -> «<b>ktio</b>», Rückgängig ist genau die Umkehr', (function () { var p = Q.patch(HA, s3); return [p.alt, p.neu]; })(), ['ktio', '<b>ktio</b>']);
var m4 = mA({ herk: [gLek, gKind], hoff: [0, 0], i1: 8, texte: ['Lektionen', 'Kind 18'], o1: 7 });
gleich('A4 zwei Knoten (dt, dd): gemeinsames Elternelement dl', [R.pruefeAuswahl(aA, m4), m4.q === qDl, m4.i0, m4.i1, m4.texte], [null, true, 2, 3, ['Lektionen', 'Kind 18']]);
var s4 = R.formatiere(aA, m4, 'kursiv', 'mehrheit');
pruefe('A4 Kursiv über beide Knoten, Rückgängig = Original', typeof s4 === 'string' && s4.indexOf('<i>Lektionen</i>') > 0 && s4.indexOf('<i>Kind 18</i>') > 0 && sha(rueck(HA, s4)) === sha(HA));
gleich('A5 Text der Ansicht ≠ Quellknoten -> skript', R.pruefeAuswahl(aA, mA({ herk: [gTitel], hoff: [0] })), { fehler: 'skript' });
gleich('A6 Quellknoten nicht nebeneinander (Titel, Lektionen) -> skript', R.pruefeAuswahl(aA, mA({ herk: [gTitel, gLek], hoff: [0, 0], i1: 8, texte: ['Titel', 'Lektionen'], o1: 9 })), { fehler: 'skript' });
gleich('A7 ein Knoten ohne Quelle und mit Text (keine Angabe) -> skript', R.pruefeAuswahl(aA, mA({ herk: [-1], hoff: [0] })), { fehler: 'skript' });
var kopieWert = 'Selbstbestimmung ermöglichen und mehr';
var mK = { q: qMain, i0: 3, o0: 5, i1: 3, o1: 12, anzahl: 40, texte: [kopieWert], herk: [-1], hoff: [0], erz: [{ k: 0, wert: kopieWert, eltern: { tag: 'span', cls: '' }, nachbar: { vor: null, nach: null }, html: false, svg: false }], umfeld: [] };
gleich('A8 Kopie des Körpertextes (Skript hat ihn nochmals gebildet) -> Quellknoten', [R.pruefeAuswahl(aA, mK), mK.q === qVon(aA, 'p'), mK.o0, mK.o1], [null, true, 5, 12]);
var mS = mA({ herk: [gLek], hoff: [0], stelle: true, o0: 4, o1: 4 });
R.pruefeAuswahl(aA, mS);
gleich('A9 Schreibmarke (stelle): Wort an der Stelle über die Quelle', (function () { var w = R.wort(aA, mS); return [w.o0, w.o1]; })(), [0, 9]);
gleich('A10 Kopie mit Offset nur einzeln: zwei Knoten mit Offset -> skript', R.pruefeAuswahl(aA, mA({ herk: [gLek, gKind], hoff: [3, 0], i1: 8, texte: ['Lektionen', 'Kind 18'] })), { fehler: 'skript' });

/* ================= Teil B: Hülle in einer HTML-Zeichenkette des Skripts ================= */
var SB = '<!DOCTYPE html><html><body><div id="stage"></div><script>const DATA = {"slides": [{"html": "<p class=\\"eyebrow\\">Auftrag<\\/p><div class=\\"teile\\"><div><b>A<\\/b><span>Normenwechsel im Fall analysieren<\\/span><\\/div><\\/div>"}, '
  + '{"html": "<h2>Teil A, B, C.<\\/h2><div data-timer><\\/div><div class=\\"teile\\"><div><b>A<\\/b><span>Normenwechsel<\\/span><\\/div><\\/div>"}], '
  + '"steps": [{"material": ["Moderationskarten und Stifte", "Checkliste", "Raster"]}, {"material": ["Karten", "Moderationskarten und Stifte", "Ampel"]}]};\nstage.innerHTML = DATA.slides[0].html;</script></body></html>';
var aB = Q.analysiere(SB), qSt = qVon(aB, 'div');
var T1 = 'Normenwechsel im Fall analysieren';
function mErz(wert, o0, o1, e) {
  var en = { k: 0, wert: wert, eltern: { tag: 'span', cls: '' }, nachbar: { vor: 'A', nach: null }, html: false, svg: false };
  Object.keys(e || {}).forEach(function (k) { en[k] = e[k]; });
  return { q: qSt, i0: 4, o0: o0, i1: 4, o1: o1, anzahl: 50, texte: [wert], herk: [-1], hoff: [0], erz: [en], umfeld: [] };
}
function fett(a, m) { var z = R.erzAuswahl(a, m); return z && z.erz ? R.formatiereErz(a, z.erz, 'fett', 'mehrheit', 'Fett') : z; }
var mB1 = mErz(T1, 0, T1.length);
gleich('B1 Text vom Skript: «skript» wie bisher, die Zuordnung zum Literal liefert erzAuswahl', [R.pruefeAuswahl(aB, mB1), !!R.erzAuswahl(aB, mB1).erz], [{ fehler: 'skript' }, true]);
var sB1 = fett(aB, mB1);
pruefe('B1 Fett: <b>…</b> in der Zeichenkette, «</» maskiert, sonst nichts', sB1 === SB.replace('<span>Normenwechsel im Fall analysieren<\\/span>', '<span><b>Normenwechsel im Fall analysieren<\\/b><\\/span>'));
pruefe('B1 Rückgängig = Original (sha256)', sha(rueck(SB, sB1)) === sha(SB));
gleich('B1 die Zeichenkette liest sich wieder als HTML mit <b>', E.literale(Q.analysiere(sB1))[E.literale(aB).findIndex(function (l) { return l.wert.indexOf(T1) >= 0; })].wert.indexOf('<span><b>Normenwechsel im Fall analysieren</b></span>') > 0, true);
var sB2 = fett(aB, mErz(T1, 17, 21));
pruefe('B2 Teil des Textes («Fall»): nur diese Stelle', sB2 === SB.replace('Normenwechsel im Fall analysieren', 'Normenwechsel im <b>Fall<\\/b> analysieren'));
/* Schalter: dasselbe Wort nochmals -> Hülle weg, byte-gleich zum Original */
var aB2 = Q.analysiere(sB2);
var mB3 = { q: qSt, i0: 4, o0: 0, i1: 4, o1: 4, anzahl: 50, texte: ['Fall'], herk: [-1], hoff: [0], erz: [{ k: 0, wert: 'Fall', eltern: { tag: 'b', cls: '' }, nachbar: { vor: 'Normenwechsel im', nach: 'analysieren' }, html: false, svg: false }], umfeld: [] };
var sB3 = fett(aB2, mB3);
gleich('B3 Schalter: ganzer fetter Abschnitt markiert -> Hülle weg, Datei = Original (byte-gleich)', sB3, SB);
var mB3b = Object.assign({}, mB3, { texte: ['Fall'], o0: 1, o1: 3 });
gleich('B3 nur ein Teil des fetten Abschnitts -> Meldung statt Änderung', (function () { var r = fett(aB2, mB3b); return [r.fehler, /schon so formatiert/.test(r.satz)]; })(), ['erz', true]);
/* reiner Text */
var mB4 = { q: qSt, i0: 4, o0: 0, i1: 4, o1: 10, anzahl: 50, texte: ['Checkliste'], herk: [-1], hoff: [0], erz: [{ k: 0, wert: 'Checkliste', eltern: { tag: 'li', cls: '' }, nachbar: { vor: 'Material', nach: 'Raster' }, html: false, svg: false }], umfeld: ['Moderationskarten und Stifte', 'Raster', 'Material'] };
var r4 = fett(aB, mB4);
gleich('B4 reiner Text im Skript (kein HTML eingesetzt), in einer Liste abgelegt: Fett abgelehnt mit eigener Meldung, nicht «skript» (nacht-skriptfett: ein Text in einer Liste lässt sich nicht an genau einer Stelle umstellen)', [r4.fehler, /reiner Text/.test(r4.satz), /Liste/.test(r4.satz)], ['erz', true, true]);
var mB4b = JSON.parse(JSON.stringify(mB4)); mB4b.erz[0].html = true;
var r4b = fett(aB, mB4b);
pruefe('B4 setzt das Skript den Text als HTML ein (Brücke meldet html), geht Fett auch bei reinem Wortlaut', typeof r4b === 'string' && r4b.indexOf('"Checkliste"') < 0 && r4b.indexOf('"<b>Checkliste<\\/b>"') > 0 && sha(rueck(SB, r4b)) === sha(SB));
var mB5 = JSON.parse(JSON.stringify(mB4b)); mB5.erz[0].svg = true;
gleich('B5 Text in SVG: Fett abgelehnt (Tag würde die Grafik zerstören)', (function () { var r = fett(aB, mB5); return [r.fehler, /SVG/.test(r.satz)]; })(), ['erz', true]);
/* mehrere Knoten, Entität, Anführungszeichen, Marker */
var SC = '<script>var d=["<p>Eins <i>zwei</i> drei<\\/p>", \'<p class="x">Leistungs&shy;erwartungen. \\\'Zitat\\\'</p>\'];</script>';
var aC = Q.analysiere(SC), qC = 1;
var mC = { q: 1, i0: 0, o0: 0, i1: 2, o1: 5, anzahl: 9, texte: ['Eins ', 'zwei', ' drei'], herk: [-1, -1, -1], hoff: [0, 0, 0],
  erz: ['Eins ', 'zwei', ' drei'].map(function (w, k) { return { k: k, wert: w, eltern: { tag: k === 1 ? 'i' : 'p', cls: '' }, nachbar: { vor: null, nach: null }, html: true, svg: false }; }), umfeld: [] };
var sC = fett(aC, mC);
pruefe('B6 drei Knoten in einer Zeichenkette: jeder Knoten bekommt sein <b>', sC === SC.replace('<p>Eins <i>zwei</i> drei<\\/p>', '<p><b>Eins <\\/b><i><b>zwei<\\/b></i><b> drei<\\/b><\\/p>'));
pruefe('B6 Rückgängig = Original', sha(rueck(SC, sC)) === sha(SC));
var mC2 = { q: 1, i0: 0, o0: 10, i1: 0, o1: 21, anzahl: 9, texte: ['Leistungs­erwartungen. \'Zitat\''], herk: [-1], hoff: [0], erz: [{ k: 0, wert: 'Leistungs­erwartungen. \'Zitat\'', eltern: { tag: 'p', cls: 'x' }, nachbar: { vor: null, nach: null }, html: true, svg: false }], umfeld: [] };
var sC2 = fett(aC, mC2);
pruefe('B7 Text mit &shy; und Anführungszeichen der Zeichenkette (einfach): Verweis bleibt, Tag steht dahinter', typeof sC2 === 'string' && sC2.indexOf('Leistungs&shy;<b>erwartungen<\\/b>. \\\'Zitat\\\'') > 0 && sha(rueck(SC, sC2)) === sha(SC));
gleich('B7 die Zeichenkette mit einfachen Anführungszeichen liest sich wieder', E.literale(Q.analysiere(sC2)).map(function (l) { return l.quote; }), ["\"", "'"]);
var zM = R.erzAuswahl(aB, mErz(T1, 0, 13, { html: true })), sM = R.huelleErz(aB, zM.erz, 'Der Textmarker', '<span style="background-color:#FFF59D">', '</span>', { varianten: [['<span style="background-color:#FFF59D">', '</span>']] });
pruefe('B8 Textmarker (span mit style): Anführungszeichen der Zeichenkette maskiert, Rückgängig = Original', typeof sM === 'string' && sM.indexOf('<span><span style=\\"background-color:#FFF59D\\">Normenwechsel<\\/span> im Fall') > 0 && sha(rueck(SB, sM)) === sha(SB));
gleich('B8 Marker-Zeichenkette lesbar', E.literale(Q.analysiere(sM)).some(function (l) { return l.wert.indexOf('<span style="background-color:#FFF59D">Normenwechsel</span> im Fall') > 0; }), true);
gleich('B9 Markierung aus Quelltext und Skript gemischt -> Meldung (zwei Knoten)', (function () {
  var m = { q: qSt, i0: 3, o0: 0, i1: 4, o1: 5, anzahl: 50, texte: ['Teil', T1], herk: [0, -1], hoff: [0, 0], erz: [{ k: 1, wert: T1, eltern: { tag: 'span', cls: '' }, nachbar: { vor: null, nach: null }, html: true, svg: false }], umfeld: [] };
  var r = R.erzAuswahl(aB, m); return [r.fehler, /Quelltext|Datei und Text/.test(r.satz)];
})(), ['erz', true]);
gleich('B10 Text, der im Skript nicht steht (berechnet): Meldung des Werkzeugs, kein «skript»', (function () { var r = R.erzAuswahl(aB, mErz('Zahl 4711 berechnet', 0, 5)); return [r.fehler, /berechnet/.test(r.satz)]; })(), ['erz', true]);
gleich('B11 Befehl ohne Art-b-Weg (erzOk fehlt): pruefeAuswahl bleibt «skript»', R.pruefeAuswahl(aB, mB1), { fehler: 'skript' });

/* ================= Teil C: Zuordnung bei mehrfachem Wortlaut ================= */
function kl(a, T, h) { return E.klassifiziere(a, [T], h)[0]; }
function W(c) { if (c && c.art === 'x' && c.grund === 'mehrfach' && c.stellen) { var v = c.stellen.filter(function (x) { return x.vermutet; }); if (v.length === 1) return { art: 'l', segs: v[0].segs, vermutet: true }; } return c; }   // nacht-ls107b: Umfeld/Nachbar/Elterntag raten nicht mehr, sie markieren nur die vermutete Fundstelle im Dialog
var kA0 = kl(aB, 'A', { eltern: { tag: 'b', cls: '' } });
gleich('C1 «A» in zwei HTML-Zeichenketten, ohne Nachbarn -> mehrfach', [kA0.art, kA0.grund], ['x', 'mehrfach']);
var kA1r = kl(aB, 'A', { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: '12:00', nach: 'Normenwechsel' }] }), kA1 = W(kA1r);
pruefe('C2b «A» zweimal: der Nachbar vermutet nur, es kommt der Dialog (x mit zwei Fundstellen, genau eine vermutet), kein Raten', kA1r.art === 'x' && kA1r.stellen.length === 2 && kA1r.stellen.filter(function (x) { return x.vermutet; }).length === 1);
gleich('C2 Text davor berechnet («12:00» steht nirgends in der Datei): nur der Text danach zählt -> zweite Folie', [kA1.art, kA1.art === 'l' && E.literale(aB)[kA1.segs[0].lit].wert.indexOf('Teil A, B, C.') >= 0], ['l', true]);
var kA2 = W(kl(aB, 'A', { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: 'Auftrag', nach: 'Normenwechsel im Fall analysieren' }] }));
gleich('C3 beide Nachbarn bekannt -> erste Folie', [kA2.art, kA2.art === 'l' && E.literale(aB)[kA2.segs[0].lit].wert.indexOf('Auftrag') >= 0], ['l', true]);
var kA3 = W(kl(aB, 'A', { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: 'Teil A, B, C.', nach: 'Kriterien' }] }));
pruefe('C4 bekannter, aber anderer Nachbar (Kriterien steht in keiner Zeichenkette, «Teil A, B, C.» nur in der zweiten) -> zweite Folie', kA3.art === 'l' && E.literale(aB)[kA3.segs[0].lit].wert.indexOf('Teil A, B, C.') >= 0);
var kM0 = kl(aB, 'Moderationskarten und Stifte', { eltern: { tag: 'li', cls: '' } });
gleich('C5 «Moderationskarten und Stifte» zweimal, kein Nachbar im selben Text, ohne Umfeld -> mehrfach 2', [kM0.grund, kM0.anzahl], ['mehrfach', 2]);
var kM1 = W(kl(aB, 'Moderationskarten und Stifte', { eltern: { tag: 'li', cls: '' }, umfeld: ['Material', 'Karten', 'Ampel', 'Kopf'] }));
pruefe('C6 Umfeld (Karten, Ampel) entscheidet: die zweite Liste', kM1.art === 'l' && E.literale(aB)[kM1.segs[0].lit].s > SB.indexOf('"Karten"') - 5);
var kM2 = W(kl(aB, 'Moderationskarten und Stifte', { eltern: { tag: 'li', cls: '' }, umfeld: ['Checkliste', 'Raster', 'Fremd'] }));
pruefe('C7 anderes Umfeld: die erste Liste', kM2.art === 'l' && E.literale(aB)[kM2.segs[0].lit].s < SB.indexOf('"Karten"'));
var kM3 = kl(aB, 'Moderationskarten und Stifte', { eltern: { tag: 'li', cls: '' }, umfeld: ['Checkliste', 'Karten', 'Zufall'] });
gleich('C8 Umfeld ohne klaren Abstand (je ein Treffer) -> bleibt mehrfach', [kM3.art, kM3.grund], ['x', 'mehrfach']);
var kM4 = kl(aB, 'Moderationskarten und Stifte', { eltern: { tag: 'li', cls: '' }, umfeld: ['Raster'] });
gleich('C9 Umfeld mit weniger als zwei brauchbaren Texten -> bleibt mehrfach', [kM4.art, kM4.grund], ['x', 'mehrfach']);

/* ================= Teil D: Brücke ================= */
var ctxB = { console: console, Date: { now: function () { return 1000; } }, Math: Math, JSON: JSON }; ctxB.window = ctxB; ctxB.addEventListener = function () {}; ctxB.removeEventListener = function () {}; ctxB.LW = {};
vm.createContext(ctxB); vm.runInContext(lesen('35c-ho-bruecke'), ctxB, { filename: '35c-ho-bruecke.js' });
var Bb = ctxB.LW.hoBruecke;
function pb(m, n) { var r = Bb.pruefe(m, n || 50); return r ? JSON.parse(JSON.stringify(r)) : r; }
var gutA = { art: 'auswahl', q: 3, i0: 1, o0: 2, i1: 2, o1: 1, anzahl: 4, texte: ['ab c', 'd'], herk: [5, -1], hoff: [0, 0],
  erz: [{ k: 1, wert: 'd', eltern: { tag: 'span', cls: 'x y' }, nachbar: { vor: 'ab c', nach: null }, html: true, svg: false, ziel: [4] }], umfeld: ['Material', 'Karten'] };
var rA = pb(gutA);
gleich('D1 auswahl mit herk, hoff, erz und umfeld wird weitergegeben', [rA.herk, rA.hoff, rA.erz, rA.umfeld], [[5, -1], [0, 0], [{ k: 1, wert: 'd', html: true, svg: false, eltern: { tag: 'span', cls: 'x y' }, nachbar: { vor: 'ab c', nach: null }, ziel: [4] }], ['Material', 'Karten']]);
gleich('D2 herk mit falscher Länge: Auswahl bleibt, herk/erz fallen weg', (function () { var r = pb(Object.assign({}, gutA, { herk: [1] })); return [r.art, r.herk, r.erz]; })(), ['auswahl', undefined, undefined]);
gleich('D3 erz mit falschem k: erz fällt weg, herk bleibt', (function () { var x = JSON.parse(JSON.stringify(gutA)); x.erz[0].k = 7; var r = pb(x); return [r.herk, r.erz]; })(), [[5, -1], undefined]);
gleich('D4 Tag im Elternelement mit Zeichen <: eltern fällt weg', (function () { var x = JSON.parse(JSON.stringify(gutA)); x.erz[0].eltern.tag = '<b'; return pb(x).erz[0].eltern; })(), undefined);
gleich('D5 ohne die neuen Felder wie bisher', (function () { var r = pb({ art: 'auswahl', q: 3, i0: 0, o0: 0, i1: 0, o1: 1, anzahl: 1, texte: ['a'] }); return [r.herk, r.erz, r.umfeld]; })(), [undefined, undefined, undefined]);
gleich('D6 wunsch mit umfeld und svg', (function () { var r = pb({ art: 'wunsch', q: 3, erz: ['A'], ek: 0, umfeld: ['x1', 'y2'], svg: true }); return [r.umfeld, r.svg]; })(), [['x1', 'y2'], true]);
gleich('D7 wunsch: umfeld und svg ohne erz werden nicht übernommen', (function () { var r = pb({ art: 'wunsch', q: 3, umfeld: ['x1'], svg: true }); return [r.umfeld, r.svg]; })(), [undefined, undefined]);
var skB = Bb.skript({ nonce: 'abcdefgh', attr: 'data-lw-q-x', rolle: 0, farbe: '' });
try { new vm.Script(skB); pruefe('D8 Rahmen-Skript ist gültiges JS', true); } catch (e) { pruefe('D8 Rahmen-Skript ist gültiges JS: ' + e.message, false); }
pruefe('D9 Rahmen-Skript kennt viaHtml, herkunftVon, svgKnoten, umfeldVon', /viaHtml/.test(skB) && /herkunftVon/.test(skB) && /svgKnoten/.test(skB) && /umfeldVon/.test(skB) && /insertAdjacentHTML/.test(skB));

/* ================= Teil E: Ansicht, SVG-Text ================= */
function El(tag, attrs, kinder) {
  var e = { tag: tag, attrs: {}, children: [], parentNode: null, hidden: false, disabled: false, textContent: '', srcdoc: '', listeners: {} };
  e.setAttribute = function (k, v) { e.attrs[k] = String(v); }; e.getAttribute = function (k) { return k in e.attrs ? e.attrs[k] : null; };
  e.appendChild = function (c) { if (c) { c.parentNode = e; e.children.push(c); } return c; };
  e.removeChild = function (c) { e.children = e.children.filter(function (x) { return x !== c; }); c.parentNode = null; return c; };
  e.addEventListener = function (t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); };
  e.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  e.querySelector = function (sel) { for (var i = 0; i < e.children.length; i++) { var c = e.children[i]; if (sel.charAt(0) === '.' && String(c.attrs['class'] || '').split(/\s+/).indexOf(sel.slice(1)) >= 0) return c; var t = c.querySelector && c.querySelector(sel); if (t) return t; } return null; };
  Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k === 'text') e.textContent = v; else if (k !== 'on') e.setAttribute(k, v); });
  (Array.isArray(kinder) ? kinder : kinder == null ? [] : [kinder]).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : El('#text', { text: String(c) })); });
  return e;
}
function ansicht() {
  var hoerer = {}, toasts = [], gesendet = [], eingaben = [], antworten = [], kanalAuf = null;
  var ctx = { console: console, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Blob: function (t) { this.teile = t; }, btoa: function (s) { return Buffer.from(s, 'binary').toString('base64'); },
    getComputedStyle: function () { return { getPropertyValue: function () { return '230,211,181'; } }; } };
  ctx.window = ctx; ctx.addEventListener = function () {};
  ctx.document = { addEventListener: function () {}, body: El('body'), documentElement: El('html') };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
  var L = ctx.LW = {
    an: function (n, f) { (hoerer[n] = hoerer[n] || []).push(f); }, melde: function (n, d) { (hoerer[n] || []).forEach(function (f) { f(d); }); },
    jetzt: function () { return '2026-12-04T10:00:00Z'; }, neueId: function (p) { return p + 'x1'; }, ladeSkript: function () { return Promise.resolve(); }, oeffne: function () { return Promise.resolve(); }, zeigeAnsicht: function () {},
    herunterladen: function () { return Promise.resolve(); }, ablage: { art: 'konto', speichern: function () { return Promise.resolve(); } },
    ui: { el: El, knopf: function (t) { return El('button', { text: t }); }, symbolknopf: function (s, t) { return El('button', { 'aria-label': t }); }, toast: function (t, a) { toasts.push([t, a]); },
      fehler: function (w, e) { toasts.push([w, 'fehler']); }, frage: function () { return Promise.resolve(true); }, dialogOffen: function () { return false; },
      eingabe: function (titel, label, wert, ja) { eingaben.push([titel, label, wert]); return Promise.resolve(antworten.length ? antworten.shift() : null); } }
  };
  ['35b-ho-quelle', '35c-ho-bruecke', '35g-ho-umbruch', '35q-ho-erzeugt', '35d-ho-ansicht', '35e-ho-datei'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'), ctx, { filename: f }); });
  var Br = L.hoBruecke;
  Br.verbinde = function (frame, o) { kanalAuf = function (m) { var x = Br.pruefe(m, typeof o.anzahl === 'function' ? o.anzahl() : o.anzahl); if (x) o.auf(x); return !!x; }; return { sende: function (m) { gesendet.push(m); }, verbunden: function () { return true; }, trenne: function () {} }; };
  return { ctx: ctx, O: L.hoOriginal, Q: L.hoQuelle, toasts: toasts, gesendet: gesendet, eingaben: eingaben, antworten: antworten, rahmen: function (m) { return kanalAuf(m); } };
}
function warte(ms) { return new Promise(function (ok2) { setTimeout(ok2, ms || 0); }); }
var SE = '<!DOCTYPE html><html><head><title>Ring</title></head><body><div id="stage"></div><script>const D = {"html": "<h2>Prüfen im Ring.<\\/h2><svg class=\\"ring\\"><text x=\\"180\\" y=\\"50\\">A<\\/text><text x=\\"300\\" y=\\"200\\">B<\\/text><\\/svg>"};\nstage.innerHTML = D.html;</script></body></html>';
(async function () {
  var w = ansicht(), O = w.O, doc = { v: 2, id: 'de', art: 'htmloriginal', titel: 'Ring', seiten: O.persistent({ dateitext: SE }).seiten, seitenZahl: 1, dateiname: 'ring.html', bom: false };
  await O.zeige(doc); await warte(5);
  pruefe('E0 offen, Quelle = Text', O.quelle() === SE);
  var qS = qVon(O.analyse(), 'div');
  var wunsch = { art: 'wunsch', q: qS, svg: true, erz: ['A'], ek: 0, eltern: { tag: 'text', cls: '' }, nachbarn: [{ vor: 'Prüfen im Ring.', nach: 'B' }], umfeld: [] };
  w.antworten.push('Ä');
  w.rahmen(wunsch); await warte(20);
  var neu = O.quelle();
  pruefe('E1 SVG-Text «A»: Eingabefeld, Änderung in der Zeichenkette (nur diese Stelle)', neu === SE.replace('x=\\"180\\" y=\\"50\\">A<', 'x=\\"180\\" y=\\"50\\">&Auml;<') || neu === SE.replace('>A<\\/text><text x=\\"300\\"', '>Ä<\\/text><text x=\\"300\\"'));
  gleich('E1 das Eingabefeld zeigt den bisherigen Text', w.eingaben[0] && w.eingaben[0][2], 'A');
  gleich('E1 kein bearbeite an den Rahmen (SVG ist nicht contenteditable)', w.gesendet.filter(function (m) { return m.art === 'bearbeite'; }).length, 0);
  var vs = O.verlaufStand().rueck; await O.rueckgaengig(); await warte(10);
  pruefe('E2 ein Schritt im Verlauf, Rückgängig = Original (byte-gleich)', vs === 1 && O.quelle() === SE && sha(O.quelle()) === sha(SE));
  w.antworten.push(null); w.rahmen(wunsch); await warte(10);
  gleich('E3 Abbruch im Eingabefeld ändert nichts', O.quelle() === SE, true);
  w.antworten.push('A'); w.rahmen(wunsch); await warte(10);
  gleich('E3 unveränderter Text ändert nichts', O.quelle(), SE);
  w.antworten.push(''); w.rahmen(wunsch); await warte(10);
  pruefe('E4 leerer Text wird abgelehnt', O.quelle() === SE && w.toasts.some(function (t) { return /nicht leer/.test(t[0]); }));
  w.rahmen({ art: 'wunsch', q: qS, svg: true, erz: ['Zahl 4711'], ek: 0, eltern: { tag: 'text', cls: '' } }); await warte(10);
  pruefe('E5 SVG-Text, der im Skript nicht steht (berechnet): Meldung, keine Eingabe', w.toasts.some(function (t) { return /berechnet/.test(t[0]); }) && w.eingaben.length === 4);

  /* ================= Teil G: Gegenprobe, Stand vor der Änderung ================= */
  var alt = null;
  try { alt = umgebung(['35b-ho-quelle', '35q-ho-erzeugt', '35o-ho-band'], true); } catch (e) { console.log('Hinweis: Gegenprobe übersprungen (Commit ed63494 nicht lesbar): ' + e.message); }
  if (alt) {
    var Ra = alt.hoBand.rein, Qa = alt.hoQuelle, Ea = alt.hoErzeugt, aa = Qa.analysiere(HA), qa = Qa.alleTexte(aa).filter(function (t) { return t.wert === 'Lektionen'; })[0].g;
    gleich('G1 alt: «Lektionen» mit Herkunftsangabe -> weiterhin skript (Fall A rot)', Ra.pruefeAuswahl(aa, { q: qVon(aa, 'main'), i0: 7, o0: 0, i1: 7, o1: 9, anzahl: 31, texte: ['Lektionen'], herk: [qa], hoff: [0] }), { fehler: 'skript' });
    pruefe('G2 alt: keine Hülle für Skript-Text (erzAuswahl, huelleErz, herkunftsAuswahl fehlen)', !Ra.erzAuswahl && !Ra.formatiereErz && !Ra.herkunftsAuswahl && !Ea.huelleErz);
    var ab = Qa.analysiere(SB), k = Ea.klassifiziere(ab, ['A'], { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: '12:00', nach: 'Normenwechsel' }] })[0];
    gleich('G3 alt: «A» mit berechnetem Nachbarn -> mehrfach (Fall C2 rot)', [k.art, k.grund], ['x', 'mehrfach']);
    var k5 = Ea.klassifiziere(ab, ['Moderationskarten und Stifte'], { eltern: { tag: 'li', cls: '' }, umfeld: ['Material', 'Karten', 'Ampel', 'Kopf'] })[0];
    gleich('G4 alt: Umfeld wird nicht ausgewertet -> mehrfach (Fall C6 rot)', [k5.art, k5.grund], ['x', 'mehrfach']);
  }

  /* ================= Teil H: echte Dateien (nur wenn vorhanden) ================= */
  var ord = process.env.ARTB_DATEIEN;
  if (ord && fs.existsSync(path.join(ord, 'zf-ls105.html'))) {
    var zs = fs.readFileSync(path.join(ord, 'zf-ls105.html'), 'utf8'), az = Q.analysiere(zs), alle = Q.alleTexte(az);
    var gz = alle.filter(function (t) { return t.wert === 'Lektionen' && t.q && (az.el[t.q - 1].tagName === 'dt'); })[0];
    var mz = { q: qVon(az, 'main'), i0: 5, o0: 0, i1: 5, o1: 9, anzahl: 9999, texte: ['Lektionen'], herk: [gz.g], hoff: [0] };
    var okz = R.pruefeAuswahl(az, mz) === null, sz = okz ? R.formatiere(az, mz, 'fett', 'mehrheit') : null;
    pruefe('H1 zf-ls105 «Lektionen» (dt im Körper): Fett wirkt, Rückgängig = Datei', okz && typeof sz === 'string' && /<dt><(b|strong)>Lektionen<\/\1><\/dt>/.test(sz) && sha(rueck(zs, sz)) === sha(zs));
  }
  if (ord && fs.existsSync(path.join(ord, 'modell-folien.html'))) {
    var ms = fs.readFileSync(path.join(ord, 'modell-folien.html'), 'utf8'), am = Q.analysiere(ms);
    var kz = E.klassifiziere(am, ['Normenwechsel im Fall analysieren'], { eltern: { tag: 'span', cls: '' } })[0];
    var zz = kz.art === 'l' ? R.huelleErz(am, { eintraege: [{ k: kz, o0: 0, o1: 13, text: 'Normenwechsel im Fall analysieren', e: { html: true } }] }, 'Fett', '<b>', '</b>', {}) : null;
    pruefe('H2 modell-folien: Fett in slides[9].html, byte-gleich zurück, Datei bleibt lesbar', typeof zz === 'string' && zz.indexOf('<span><b>Normenwechsel<\\/b> im Fall analysieren<\\/span>') > 0 && sha(rueck(ms, zz)) === sha(ms));
  }
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})();
