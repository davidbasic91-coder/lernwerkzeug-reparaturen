/* test-ho-cknoepfe2.js (Zweig nacht/cknoepfe2), reine Logik ohne Browser.
   S Skriptschutz (35p-j): was ein Skript der Datei mit Namen sucht, Warnung statt Ablehnung, Aufheben trotzdem byte-gleich rückgängig
   F Formatvorlagen (35p-k): Liste, Werte, Ändern, Neu aus Auswahl, Löschen; jedes Mal Rückgängig = Original (sha256)
   Aufruf: node material-bau/werkzeug/test-ho-cknoepfe2.js  (Exit 1 bei Fehler; LW_ALT=<Ordner> = Gegenprobe mit anderem src/js) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), S = process.env.LW_ALT ? path.resolve(process.env.LW_ALT) : path.join(P, 'src', 'js'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
function lade(f) { try { vm.runInContext(fs.readFileSync(path.join(S, f + '.js'), 'utf8'), ctx, { filename: f + '.js' }); return true; } catch (e) { console.log('fehlt/Fehler: ' + f + ' ' + e.message); return false; } }
lade('35b-ho-quelle'); lade('35j-ho-css'); lade('35o-ho-band');
var mitOberflaeche = false;   // ohne LW.ui: nur reine Hilfen
var R = ctx.LW.hoBand.rein; ctx.LW.hoBand.def = null;
lade('35p-f-vorlage'); lade('35p-j-skriptschutz'); lade('35p-k-formatvorlagen');
var Q = ctx.LW.hoQuelle, SK = ctx.LW.hoSkriptSchutz, FV = ctx.LW.hoFV;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }

/* ---------- S Skriptschutz ---------- */
pruefe('S0 Modul 35p-j geladen', !!SK && typeof SK.verloren === 'function');
var LH = '<!DOCTYPE html><html><head></head><body><ul id="navliste"><li><a href="#v">Verstehen</a></li><li>Zwei</li></ul><p class="faden2">f</p><ul id="frei"><li>Eins</li></ul>' +
  '<script>var $ = function (s) { return document.querySelector(s); }; $("#navliste").classList.add("x"); document.querySelector(".faden2");</script><script type="application/json" id="daten">{"a":"#frei"}</script></body></html>';
if (SK) {
  var bz = SK.bezuege(LH);
  pruefe('S1 Skript sucht navliste (aus «#navliste»)', bz.ids.indexOf('navliste') >= 0);
  pruefe('S1 JSON-Daten zählen nicht als Skript («#frei» nur in type=application/json)', bz.ids.indexOf('frei') < 0);
  pruefe('S1 Klasse faden2 (querySelector)', bz.klassen.some(function (k) { return k.name === 'faden2'; }));
  var la = Q.analysiere(LH), neu = R.liste(la, [qVon(la, 'li', 0)], 'ul');
  pruefe('S2 R.liste hebt navliste jetzt auf (keine Ablehnung)', typeof neu === 'string' && neu.indexOf('id="navliste"') < 0);
  var w = SK.verloren(LH, neu);
  pruefe('S3 verloren meldet navliste (ul)', w.length === 1 && w[0].name === 'navliste' && w[0].tag === 'ul');
  var t = SK.text(w, 'Aufzählung');
  pruefe('S4 Text: «Das Skript dieser Datei braucht diese Liste, die Navigation kann danach nicht mehr funktionieren.»', t.satz === 'Das Skript dieser Datei braucht diese Liste, die Navigation kann danach nicht mehr funktionieren.');
  pruefe('S4 Knopf «Trotzdem aufheben»', t.knopf === 'Trotzdem aufheben');
  pruefe('S5 Rückgängig = Original (sha256)', sha(rueck(LH, neu)) === sha(LH));
  var frei = R.liste(la, [qVon(la, 'li', 2)], 'ul');
  pruefe('S6 Liste ohne Skript-Bezug: keine Warnung', typeof frei === 'string' && SK.verloren(LH, frei).length === 0);
  var ohneF = LH.replace('<p class="faden2">f</p>', '');
  pruefe('S7 letzte .faden2 weg: Warnung (Klasse)', SK.verloren(LH, ohneF).some(function (x) { return x.art === 'klasse' && x.name === 'faden2'; }));
  pruefe('S8 Text ändern ohne Wegfall: keine Warnung', SK.verloren(LH, LH.replace('Zwei', 'Drei')).length === 0);
  /* echte Datei ls107 (Kopie), falls vorhanden */
  var L7 = process.env.LS107 || '/tmp/claude-0/s/114070685768/scratchpad/testdateien/lernbegleiter-ls107.html';
  if (fs.existsSync(L7)) {
    var h7 = fs.readFileSync(L7, 'utf8'), a7 = Q.analysiere(h7), li7 = 0;
    for (var i = 0; i < a7.el.length && !li7; i++) if (a7.el[i].tagName === 'li' && /Verstehen/.test(Q.ausschnitt(a7, i + 1)) && /navliste/.test(Q.ausschnitt(a7, R.elternQ(a7, i + 1)).slice(0, 60))) li7 = i + 1;
    var n7 = li7 ? R.liste(a7, [li7], 'ul') : null;
    pruefe('S9 ls107: Aufzählung auf «Verstehen» hebt navliste auf', typeof n7 === 'string' && n7.indexOf('id="navliste"') < 0);
    pruefe('S9 ls107: Warnung navliste', typeof n7 === 'string' && SK.verloren(h7, n7).some(function (x) { return x.name === 'navliste'; }));
    pruefe('S9 ls107: Rückgängig = Original (sha256)', typeof n7 === 'string' && sha(rueck(h7, n7)) === sha(h7));
  }
}
var sk = fs.existsSync(path.join(S, '35p-j-skriptschutz.js')) ? fs.readFileSync(path.join(S, '35p-j-skriptschutz.js'), 'utf8') : '';
pruefe('S10 Rahmen fängt Skriptfehler ab (preventDefault, Botschaft sf-fehler)', /addEventListener\('error'/.test(sk) && /preventDefault/.test(sk) && /sf-fehler/.test(sk));
pruefe('S10 35d leitet sf-Botschaften weiter', /\^\(pb\|sf\)-/.test(fs.readFileSync(path.join(S, '35d-ho-ansicht.js'), 'utf8')));

/* ---------- F Formatvorlagen ---------- */
pruefe('F0 Modul 35p-k geladen', !!FV && typeof FV.liste === 'function');
var FH = '<!DOCTYPE html>\n<html><head><style>\np { color: #333; }\n.merk { font-weight: 700; }\nspan.hl { background: yellow; }\n@media print { .merk { color: black; } }\n</style></head><body>\n<p>Eins</p>\n<p class="merk">Zwei</p>\n<p style="color: red; font-size: 14pt">Drei</p>\n<span class="hl">x</span>\n</body></html>';
if (FV) {
  var fa = Q.analysiere(FH), l = FV.liste(fa);
  function v(sel) { return l.filter(function (x) { return x.sel === sel; })[0]; }
  pruefe('F1 Liste: p, h1–h6, .merk, span.hl', !!v('p') && !!v('h6') && !!v('.merk') && !!v('span.hl') && l.length === 9);
  pruefe('F1 Arten: .merk Absatz, span.hl Zeichen', v('.merk').art === 'absatz' && v('span.hl').art === 'zeichen');
  pruefe('F1 benutzt: p 3, .merk 1, h1 0', v('p').benutzt === 3 && v('.merk').benutzt === 1 && v('h1').benutzt === 0);
  pruefe('F2 Werte .merk: font-weight 700', FV.werte(fa, '.merk').werte['font-weight'] === '700');
  var fn = FV.aendern(fa, '.merk', { 'font-size': '13pt', color: '#8b5e3c', 'margin-top': '6pt', 'font-family': 'Georgia', 'font-weight': '700' });
  pruefe('F3 Ändern: Schrift, Grösse, Farbe, Abstand in der Regel .merk', typeof fn === 'string' && /\.merk \{[^}]*font-size: 13pt[^}]*\}/.test(fn) && /color: #8b5e3c/.test(fn) && /font-family: Georgia/.test(fn) && /margin-top: 6pt/.test(fn));
  pruefe('F3 @media-Regel unberührt', typeof fn === 'string' && fn.indexOf('@media print { .merk { color: black; } }') > 0);
  pruefe('F3 Rückgängig = Original', typeof fn === 'string' && sha(rueck(FH, fn)) === sha(FH));
  var fh1 = FV.aendern(fa, 'h1', { color: 'blue' });
  pruefe('F4 Ändern einer Vorlage ohne Regel (h1): neue Regel', typeof fh1 === 'string' && /h1 \{[^}]*color: blue/.test(fh1) && sha(rueck(FH, fh1)) === sha(FH));
  var q3 = qVon(fa, 'p', 2), fneu = FV.neu(fa, q3, 'warnung', { 'font-weight': '700', color: 'red', 'font-size': '14pt' });
  pruefe('F5 Neu aus Auswahl: Regel .warnung mit color red, 14pt, 700', typeof fneu === 'string' && /\.warnung \{[^}]*color: red[^}]*\}/.test(fneu) && /font-size: 14pt/.test(fneu) && /font-weight: 700/.test(fneu));
  pruefe('F5 Klasse am Element, style weg', typeof fneu === 'string' && fneu.indexOf('<p class="warnung">Drei</p>') > 0);
  pruefe('F5 Rückgängig = Original', typeof fneu === 'string' && sha(rueck(FH, fneu)) === sha(FH));
  pruefe('F5 Name doppelt / ungültig: Fehler', FV.neu(fa, q3, 'merk', {}).fehler === 'gibt-es' && FV.neu(fa, q3, '1x', {}).fehler === 'name');
  var floe = FV.loeschen(fa, '.merk');
  pruefe('F6 Löschen .merk: beide Regeln weg (auch @media), Klasse am Element weg', typeof floe === 'string' && floe.indexOf('.merk') < 0 && floe.indexOf('<p>Zwei</p>') > 0);
  pruefe('F6 Rückgängig = Original', typeof floe === 'string' && sha(rueck(FH, floe)) === sha(FH));
  var fp = FV.loeschen(fa, 'p');
  pruefe('F7 Löschen p: Regel weg, Absätze bleiben', typeof fp === 'string' && fp.indexOf('color: #333') < 0 && (fp.match(/<p/g) || []).length === 3 && sha(rueck(FH, fp)) === sha(FH));
  pruefe('F8 Löschen ohne Regel (h2): Fehler leer', FV.loeschen(fa, 'h2').fehler === 'leer');
  /* echte Dateien (Kopien), falls vorhanden: ls208 und ls107 */
  [['ls208', process.env.LS208 || '/tmp/claude-0/s/114070685768/scratchpad/testdateien/ls208.html'], ['ls107', process.env.LS107 || '/tmp/claude-0/s/114070685768/scratchpad/testdateien/lernbegleiter-ls107.html']].forEach(function (d) {
    if (!fs.existsSync(d[1])) return;
    var h = fs.readFileSync(d[1], 'utf8'), a = Q.analysiere(h), li = FV.liste(a), mitRegel = li.filter(function (x) { return x.regel && x.benutzt && x.art !== 'element'; });
    pruefe('F9 ' + d[0] + ': Liste hat Vorlagen mit Regel (' + li.length + ' gesamt)', mitRegel.length > 0);
    var s0 = mitRegel[0], n1 = FV.aendern(a, s0.sel, { color: '#123456' });
    pruefe('F9 ' + d[0] + ': Ändern ' + s0.sel + ' + Rückgängig = Original', typeof n1 === 'string' && n1 !== h && sha(rueck(h, n1)) === sha(h));
    var qp = qVon(a, 'p', 0) || qVon(a, 'h2', 0) || qVon(a, 'h1', 0) || qVon(a, 'li', 0), n2 = qp ? FV.neu(a, qp, 'testvorlage', { color: 'red' }) : null;
    pruefe('F9 ' + d[0] + ': Neu + Rückgängig = Original', typeof n2 === 'string' && /\.testvorlage/.test(n2) && sha(rueck(h, n2)) === sha(h));
    var n3 = FV.loeschen(a, s0.sel);
    pruefe('F9 ' + d[0] + ': Löschen ' + s0.sel + ' + Rückgängig = Original', typeof n3 === 'string' && sha(rueck(h, n3)) === sha(h));
  });
}
var fk = fs.existsSync(path.join(S, '35p-k-formatvorlagen.js')) ? fs.readFileSync(path.join(S, '35p-k-formatvorlagen.js'), 'utf8') : '';
pruefe('F10 W17 (vorlagen.verwalten) öffnet den Bereich statt nur einer Meldung', /B\.def\('vorlagen\.verwalten'[^\n]*oeffne\)/.test(fk) && /PI\.zeige\('formate'\)/.test(fk));
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
