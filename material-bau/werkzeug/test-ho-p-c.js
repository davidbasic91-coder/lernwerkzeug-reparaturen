/* test-ho-p-c.js: 35p-c (nacht-par-c): Bausteine als HTML, Sprachaufnahme je Seite, Video, Schwebefenster. Reine Logik (Teil 1) ohne Browser.
   Geprüft: T.tonListe, T.tonSetzen (setzen, ersetzen, entfernen), T.seiteMit (neue Seite nach p), T.fensterDaten (Titel, Notizen);
   jede Änderung: Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original, sha256 gleich.
   Die sechs Befehls-IDs (varianten.zeigen, varianten.einfuegen, bereich:bausteine-galerie, aufnahme.zeigen, aufnahme.video, schwebe.fenster)
   stehen im Quelltext mit def(...); ihr Verhalten im Browser belegt der Bericht (berichte/np-c.md).
   Aufruf: node material-bau/werkzeug/test-ho-p-c.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }

var TB = require('./test-ho-band.js');   // Kontext mit parse5 und 35b; sha, rueck
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35o-ho-band.js'), 'utf8'), TB.ctx, { filename: '35o-ho-band.js' });
var QUELLE = fs.readFileSync(path.join(P, 'src', 'js', '35p-c-vorfuehrung.js'), 'utf8');
vm.runInContext(QUELLE, TB.ctx, { filename: '35p-c-vorfuehrung.js' });
var Q = TB.Q, sha = TB.sha, rueck = TB.rueck, B = TB.ctx.LW.hoBand, T = B.vorfuehrung, R = B.rein;
pruefe('P0 Modul geladen (LW.hoBand.vorfuehrung)', !!T && typeof T.tonSetzen === 'function' && typeof T.seiteMit === 'function' && typeof T.fensterDaten === 'function');

/* alle IDs von 35p-c stehen als def(...) im Quelltext */
['varianten.zeigen', 'varianten.einfuegen', 'bereich:bausteine-galerie', 'aufnahme.zeigen', 'aufnahme.video', 'schwebe.fenster'].forEach(function (id) {
  pruefe('P1 Befehl ' + id + ' ist definiert', QUELLE.indexOf("def('" + id + "'") >= 0);
});
pruefe('P1 schwebe.fenster: Browserweg (documentPictureInPicture)', QUELLE.indexOf('documentPictureInPicture.requestWindow') >= 0);
pruefe('P1 aufnahme.video: getDisplayMedia', QUELLE.indexOf('getDisplayMedia') >= 0);

var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<div class="page" id="s1" style="color:red" data-lw-notiz="Erste Notiz">\n<h2>Titel Eins</h2>\n<p>Text A</p>\n</div>\n<div class="page" id="s2">\n<p>Text B</p>\n<p data-lw-notiz="Zweite &amp; dritte">x</p>\n</div>\n</body></html>';
var a = Q.analysiere(H), seiten = R.seiten(a);
gleich('P2 zwei Seiten', seiten.length, 2);
gleich('P2 tonListe leer', T.tonListe(a), [null, null]);

/* ---- tonSetzen ---- */
var uri = 'data:audio/mp4;base64,AAAAAAAA';   // 6 Bytes
var s1 = T.tonSetzen(a, { 0: { uri: uri, dauer: 1.234 } }, null);
pruefe('T1 Quelle ist Text', typeof s1 === 'string');
var a1 = Q.analysiere(s1), l1 = T.tonListe(a1);
gleich('T1 Seite 1 hat Aufnahme (Dauer, Typ, Bytes)', [!!l1[0], l1[0] && l1[0].dauer, l1[0] && l1[0].typ, l1[0] && l1[0].bytes, l1[1]], [true, 1.2, 'audio/mp4', 6, null]);
pruefe('T1 audio steht am Ende von Seite 1 (vor </div>)', /<audio data-lw-ton=""[^>]*hidden src="data:audio\/mp4;base64,AAAAAAAA"[^>]*>\s*<\/audio>\s*\n?<\/div>\n<div class="page" id="s2"/.test(s1));
pruefe('T1 Rückgängig = Original (sha256)', sha(rueck(H, s1)) === sha(H));
var s2 = T.tonSetzen(a1, { 0: { uri: 'data:audio/mp4;base64,BBBBBBBB', dauer: 2 }, 1: { uri: uri, dauer: 0.5 } }, null);
var l2 = T.tonListe(Q.analysiere(s2));
gleich('T2 ersetzt Seite 1, neu Seite 2', [l2[0].dauer, l2[1].dauer, (s2.match(/data-lw-ton/g) || []).length], [2, 0.5, 2]);
pruefe('T2 alte Aufnahme weg', s2.indexOf('AAAAAAAA"', s2.indexOf('id="s1"')) < s2.indexOf('id="s2"') ? s2.slice(0, s2.indexOf('id="s2"')).indexOf('AAAAAAAA') < 0 : true);
var s3 = T.tonSetzen(Q.analysiere(s2), null, 'alle');
pruefe('T3 alle entfernen = Original (Byte für Byte, sha256)', sha(s3) === sha(H));
var s4 = T.tonSetzen(Q.analysiere(s2), null, [0]);
gleich('T4 nur Seite 1 entfernt', T.tonListe(Q.analysiere(s4)).map(function (x) { return !!x; }), [false, true]);
pruefe('T5 ohne Seiten: Fehler', (function () { var b = Q.analysiere('<p>x</p>'); var r = T.tonSetzen(b, { 0: { uri: uri, dauer: 1 } }, null); return r && r.fehler === 'seite'; })());
var s6 = T.tonSetzen(a, { 0: { uri: 'data:audio/mp4;base64,A"B&C', dauer: 1 } }, null);
pruefe('T6 Anführungszeichen und & im URI werden maskiert', s6.indexOf('A"B') < 0 && s6.indexOf('A&quot;B&amp;C') > 0);

/* ---- seiteMit ---- */
var ns = T.seiteMit(a, seiten[0], '<p>Baustein</p>');
pruefe('S1 Quelle ist Text', typeof ns === 'string');
var an = Q.analysiere(ns), sn = R.seiten(an);
gleich('S1 drei Seiten', sn.length, 3);
pruefe('S1 neue Seite steht nach Seite 1 und vor Seite 2', ns.indexOf('<p>Baustein</p>') > ns.indexOf('Text A') && ns.indexOf('<p>Baustein</p>') < ns.indexOf('id="s2"'));
var nstart = /<div class="page"[^>]*>\s*<p>Baustein<\/p>/.exec(ns);
pruefe('S1 neue Seite ohne id, mit padding:0;position:relative;overflow:hidden, Stil der Vorgängerin bleibt', !!nstart && nstart[0].indexOf(' id=') < 0 && nstart[0].indexOf('padding:0;position:relative;overflow:hidden') > 0 && nstart[0].indexOf('color:red') > 0);
pruefe('S1 Rückgängig = Original (sha256)', sha(rueck(H, ns)) === sha(H));
var ns2 = T.seiteMit(Q.analysiere('<div class="page">\n<p>x</p>\n</div>'), 1, '<i>y</i>');
pruefe('S2 Seite ohne style: style wird angelegt', typeof ns2 === 'string' && /<div class="page" style="padding:0;position:relative;overflow:hidden">/.test(ns2));
pruefe('S3 ungültige Stelle: Fehler', T.seiteMit(a, 9999, '<p/>').fehler === 'seite');

/* ---- fensterDaten ---- */
var fd = T.fensterDaten(a, 'Mein Dossier');
gleich('F1 Titel, Art, Seitenzahl', [fd.titel, fd.art, fd.ho, fd.seiten.length], ['Mein Dossier', 'dokument', true, 2]);
gleich('F2 Notizen je Seite', fd.seiten.map(function (s) { return s.notizen; }), ['Erste Notiz', 'Zweite & dritte']);
gleich('F3 Seitenkennungen', fd.seiten.map(function (s) { return s.id; }), ['ho-1', 'ho-2']);
gleich('F4 Titel der Seite = erste Überschrift', [fd.seiten[0].rahmen.length && fd.seiten[0].rahmen[0].bloecke[0].html, fd.seiten[1].rahmen.length], ['Titel Eins', 0]);
gleich('F5 ohne Titel: leer', T.fensterDaten(a).titel, '');

console.log('test-ho-p-c: ' + ok + ' ok, ' + fehler + ' Fehler');
process.exit(fehler ? 1 : 0);
