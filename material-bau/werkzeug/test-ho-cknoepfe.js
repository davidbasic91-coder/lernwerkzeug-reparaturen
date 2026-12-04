/* test-ho-cknoepfe.js (Zweig nacht/cknoepfe): Knöpfe, die die Endmessung als «C» zählte. Reine Logik, ohne Browser.
   A «Formatierung löschen» auf Text, der ganz in <b>/<span style> steht (vorher Fehler 'aufbau' mit falscher Meldung «keinen head- und keinen body-Teil»)
   B «Suchen»: LW.hoSuchen.markierung (Treffer im Knotentext für die Markierung in der Ansicht, Skript-Treffer nie)
   C «Bilder»: LW.hoEinfuegen.bildOrt / bildEinsetzen-Weg (ohne Wahl: Ende der letzten Seite), Rückgängig = Original
   D Meldungstext «aufbau» und die Anzeige-Botschaft «suche» im Rahmen sind da
   Aufruf: node material-bau/werkzeug/test-ho-cknoepfe.js  (Exit 1 bei Fehler; LW_ALT=<Ordner> liest src/js aus einem anderen Stand = Gegenprobe) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), S = process.env.LW_ALT ? path.resolve(process.env.LW_ALT) : path.join(P, 'src', 'js'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
function lade(f) { vm.runInContext(fs.readFileSync(path.join(S, f + '.js'), 'utf8'), ctx, { filename: f + '.js' }); }
lade('35b-ho-quelle'); lade('35o-ho-band');
ctx.LW.ui = { el: function () {} }; ctx.LW.an = function () {}; ctx.document = { addEventListener: function () {} };
lade('35k-ho-einfuegen'); lade('35l-ho-suchen');
var Q = ctx.LW.hoQuelle, R = ctx.LW.hoBand.rein, K = ctx.LW.hoEinfuegen, F = ctx.LW.hoSuchen;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }

/* ---------- A Formatierung löschen ---------- */
var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<p>Ein <b>fettes</b> Wort <span style="color:red">rot</span> und <b>fett <i>kursiv</i></b>.</p>\n</body></html>';
var a = Q.analysiere(H);
function wahl(q, i0, o0, i1, o1) { var tk = Q.textknoten(a, q); return { q: q, i0: i0, o0: o0, i1: i1, o1: o1, anzahl: tk.length, texte: tk.slice(i0, i1 + 1).map(function (t) { return t.wert; }) }; }
var s = R.formatWeg(a, wahl(qVon(a, 'b'), 0, 0, 0, 6));
pruefe('A1 «fettes» (ganz in <b>): Format löschen geht', typeof s === 'string' && s.indexOf('<p>Ein fettes Wort <span') > 0);
pruefe('A1 Rückgängig = Original', typeof s === 'string' && sha(rueck(H, s)) === sha(H));
s = R.formatWeg(a, wahl(qVon(a, 'span'), 0, 0, 0, 3));
pruefe('A2 «rot» (ganz in <span style>): Format löschen geht', typeof s === 'string' && s.indexOf('Wort rot und') > 0 && s.indexOf('<span style') < 0);
pruefe('A2 Rückgängig = Original', typeof s === 'string' && sha(rueck(H, s)) === sha(H));
s = R.formatWeg(a, wahl(qVon(a, 'p'), 0, 0, 0, 3));
pruefe('A3 unformatierter Text: keine Änderung, kein Fehler', s === H);

/* ---------- B Suchen: Markierung ---------- */
var SQ = '<!DOCTYPE html><html><head><title>Wasser</title></head><body><section class="page"><p>Wasser &amp; Brot, Wasser und wasser.</p><p>Nichts hier</p></section><script>var t = "Wasser im Skript";</script></body></html>';
var sa = Q.analysiere(SQ), o = { bereich: 'text' }, liste = F.finde(sa, 'wasser', o);
var m = F.markierung(sa, liste, 'wasser', o, 1);
gleich('B1 nur sichtbarer Text: drei Treffer im Absatz (Titel und Skript nicht)', m.liste.map(function (x) { return [x[2], x[3]]; }), [[0, 6], [15, 21], [26, 32]]);
var alle = F.finde(sa, 'wasser', { bereich: 'alles' });
pruefe('B1 ganzer Quelltext: Skript-Treffer wird nie markiert', F.markierung(sa, alle, 'wasser', { bereich: 'alles' }, -1).liste.length === 4 && alle.some(function (h) { return h.skript; }));
pruefe('B1 alle im selben Element, selber Knoten', m.liste.every(function (x) { return x[0] === m.liste[0][0] && x[1] === 0; }));
var ot = { bereich: 'text' }, l2 = F.finde(sa, 'wasser', ot);
gleich('B2 aktiver Treffer wird in der Markierungsliste gefunden (Index 1 von 3)', F.markierung(sa, l2, 'wasser', ot, 1).aktiv, 1);
gleich('B2 ohne aktiven: -1', F.markierung(sa, l2, 'wasser', ot, -1).aktiv, -1);
gleich('B3 ohne Treffer: leere Liste', F.markierung(sa, [], 'xyz', ot, -1), { liste: [], aktiv: -1 });
var ent = F.finde(sa, '&', ot);
gleich('B4 Entität «&amp;»: Treffer im dekodierten Text bei 7', F.markierung(sa, ent, '&', ot, 0).liste.map(function (x) { return [x[2], x[3]]; }), [[7, 8]]);

/* ---------- C Bilder ---------- */
var BH = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<section class="page" id="s1"><p>Eins</p></section>\n<section class="page" id="s2"><p>Zwei</p></section>\n</body></html>';
var ba = Q.analysiere(BH);
gleich('C1 ohne Wahl: Ende der letzten Seite', K.bildOrt(ba, 0, 'nach'), { q: qVon(ba, 'section', 1), wo: 'ende' });
gleich('C2 mit Wahl: wie gewünscht', K.bildOrt(ba, qVon(ba, 'p'), 'vor'), { q: qVon(ba, 'p'), wo: 'vor' });
var ba2 = Q.analysiere('<html><body><p>x</p></body></html>');
gleich('C3 ohne Seiten: Ende des body', K.bildOrt(ba2, 0, 'nach'), { q: qVon(ba2, 'body'), wo: 'ende' });
var o1 = K.bildOrt(ba, 0, 'nach'), png = 'data:image/png;base64,iVBORw0KGgo=';
var r = K.setze(ba, o1.q, K.html('img', { src: png, alt: 'rot' }), o1.wo);
pruefe('C4 Bild steht am Ende der letzten Seite', !r.fehler && r.src.indexOf('<p>Zwei</p><img') > 0 && r.src.indexOf('alt="rot"') > 0);
pruefe('C4 Rückgängig = Original (sha256)', !r.fehler && sha(rueck(BH, r.src)) === sha(BH));
pruefe('C4 Ergebnis lesbar, ein Element mehr', (function () { try { return Q.analysiere(r.src).el.length === ba.el.length + 1; } catch (e) { return false; } })());

/* ---------- E Liste aufheben, wenn das Skript die Liste braucht ---------- */
var LH = '<!DOCTYPE html><html><head></head><body><ul id="navliste"><li><a href="#v">Verstehen</a></li><li>Zwei</li></ul><ul id="frei"><li>Eins</li></ul><script>document.getElementById("navliste").classList.remove("offen");</script></body></html>';
var la = Q.analysiere(LH);
function liWahl(q) { var tk = Q.textknoten(la, q); return [q]; }
var liA = qVon(la, 'li', 0), liF = qVon(la, 'li', 2);
var le1 = R.liste(la, [liA], 'ul');   // nacht-cknoepfe2 (Entscheid David 04.12.): aufheben erlaubt, die Warnung kommt vor dem Schreiben (35p-j, test-ho-cknoepfe2.js)
pruefe('E1 Aufzählung auf «Verstehen» (Liste mit id im Skript): wird aufgehoben', typeof le1 === 'string' && le1.indexOf('id="navliste"') < 0 && le1.indexOf('Verstehen') > 0);
pruefe('E1 Rückgängig = Original', typeof le1 === 'string' && sha(rueck(LH, le1)) === sha(LH));
var lr = R.liste(la, [liF], 'ul');
pruefe('E2 Liste mit id, die kein Skript nennt: Aufheben geht', typeof lr === 'string' && lr.indexOf('id="frei"') < 0 && lr.indexOf('Eins') > 0);
pruefe('E2 Rückgängig = Original', typeof lr === 'string' && sha(rueck(LH, lr)) === sha(LH));
var ln = R.liste(la, [liA], 'ol');
pruefe('E3 Umbenennen ul -> ol bleibt erlaubt (id bleibt)', typeof ln === 'string' && ln.indexOf('<ol id="navliste">') > 0);
pruefe('E4 Warn-Dialog statt Ablehnung (35p-j)', fs.existsSync(path.join(S, '35p-j-skriptschutz.js')) && !/fehl\('listeId'\)/.test(fs.readFileSync(path.join(S, '35o-ho-band.js'), 'utf8')));

/* ---------- D Texte und Rahmen ---------- */
var band = fs.readFileSync(path.join(S, '35o-ho-band.js'), 'utf8'), anz = fs.readFileSync(path.join(S, '35p-g-anzeige.js'), 'utf8');
pruefe('D1 falsche Meldung «keinen head- und keinen body-Teil» nicht mehr bei «aufbau» (nur noch TEXTE.kopf, wenn head fehlt: mac-cknoepfe)', !/TEXTE\.aufbau = 'Die Datei hat keinen head-/.test(band));
pruefe('D2 Anzeige-Botschaft «suche» im Rahmen', /m\.was === 'suche'/.test(anz) && /lw-suche-aktiv-ho/.test(anz));
pruefe('D3 Vergleichen: sichtbarer Dialog mit Dateifeld', /vergleich-datei/.test(band) && /B.vergleichDialog = function/.test(band));
pruefe('D4 Einpassen meldet «Auf die Breite eingepasst»', /Auf die Breite eingepasst/.test(band));
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
