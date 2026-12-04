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
lade('35b-ho-quelle'); lade('35j-ho-css'); lade('35o-ho-band'); lade('35q-ho-erzeugt');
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
pruefe('S10 35d leitet sf-Botschaften weiter', /\^\(pb\|sf[|a-z]*\)-/.test(fs.readFileSync(path.join(S, '35d-ho-ansicht.js'), 'utf8')));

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
/* F11 (Entscheid David): neue Vorlage gegen spezifischere Regel: Selektor erhöhen, nie !important */
if (FV && FV.spezifitaet) {
  var sp = function (x) { return JSON.stringify(FV.spezifitaet(x)); };
  pruefe('F11 Spezifität .nav ul a[aria-current="page"] = 0,2,2', sp('.nav ul a[aria-current="page"]') === '[0,2,2]');
  pruefe('F11 Spezifität #a .b = 1,1,0; :where zählt 0; :not zählt Argument', sp('#a .b') === '[1,1,0]' && sp('.x:where(#y)') === '[0,1,0]' && sp('.x:not(#y)') === '[1,1,0]');
  pruefe('F11 lose: Attribut/Zustand weg (Skript setzt aria-current erst später)', FV.lose('.nav ul a[aria-current="page"]') === '.nav ul a' && FV.lose('li:nth-child(2) > a') === 'li > a' && FV.lose('a::before') === null);
  var NH = '<!DOCTYPE html><html><head><style>\n.nav ul a[aria-current="page"]{color:brown;font-weight:700}\n#kopf a{font-style:italic}\n</style></head><body><div class="nav"><ul><li><a href="#x">Eins</a></li></ul></div></body></html>';
  var na = Q.analysiere(NH), nq = qVon(na, 'a', 0);
  var passt = function (sel) { return sel === '.nav ul a' || sel === 'a'; };   // Ersatz für DOMParser: was im Browser am Link zutrifft
  var nn = FV.neu(na, nq, 'pv', { color: '#00aa00' }, passt);
  pruefe('F11 neue Vorlage: Selektor .pv.pv.pv (0,3,0 > 0,2,2), kein !important', typeof nn === 'string' && /\.pv\.pv\.pv ?\{[^}]*color: ?#00aa00/.test(nn) && nn.indexOf('!important') < 0);
  pruefe('F11 Klasse pv am Link', typeof nn === 'string' && /<a href="#x" class="pv">/.test(nn));
  pruefe('F11 Liste erkennt .pv.pv.pv als Vorlage .pv (Zeichen)', typeof nn === 'string' && FV.liste(Q.analysiere(nn)).some(function (v) { return v.klasse === 'pv' && v.sel === '.pv.pv.pv'; }));
  pruefe('F11 Rückgängig = Original', typeof nn === 'string' && sha(rueck(NH, nn)) === sha(NH));
  var nl = typeof nn === 'string' ? FV.loeschen(Q.analysiere(nn), '.pv.pv.pv') : null;
  pruefe('F11 Löschen der erhöhten Vorlage: Regel und Klasse weg = Original', nl === NH);
  pruefe('F11 ID-Gewicht: :not(#lw-vorrang)', FV.vorrangSel('pv', [{ spez: [1, 0, 1] }]) === '.pv:not(#lw-vorrang)' && sp('.pv:not(#lw-vorrang)') === '[1,1,0]');
  pruefe('F11 nur Tags: .pv genügt', FV.vorrangSel('pv', [{ spez: [0, 0, 3] }]) === '.pv');
  var nk = FV.neu(na, nq, 'pw', { 'font-size': '13pt' }, passt);
  pruefe('F11 Eigenschaft ohne Gegenregel: .pw einfach', typeof nk === 'string' && /\n\.pw ?\{/.test(nk));
}
/* ---------- V Vergleichen (35p-l) ---------- */
(function () { try { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '93-vergleich.js'), 'utf8'), ctx, { filename: '93-vergleich.js' }); } catch (e) { /* Teil 2 braucht die Oberfläche; Teil 1 (woerter) ist dann schon da */ } })();
lade('35p-l-vergleich');
var VG = ctx.LW.hoVergleich;
pruefe('V0 Modul 35p-l geladen', !!VG && typeof VG.unterschiede === 'function');
if (VG) {
  var VA = '<!DOCTYPE html>\n<html><head><title>T</title></head><body>\n<h1>Titel</h1>\n<p>Der Hund &amp; die Katze schlafen.</p>\n<p>Nur hier.</p>\n<p>Ende</p>\n</body></html>';
  var VB = '<!DOCTYPE html>\n<html><head><title>T</title></head><body>\n<h1>Titel neu</h1>\n<p>Der Hund &amp; die Maus schlafen.</p>\n<p>Ende</p>\n<p>Ganz neu.</p>\n</body></html>';
  var u = VG.unterschiede(VA, VB), L = u.liste;
  pruefe('V1 drei Unterschiede: Titel geändert, Katze->Maus, «Nur hier.» weg, «Ganz neu.» eingefügt (' + L.map(function (x) { return x.art; }).join(',') + ')', L.length === 4 && L.filter(function (x) { return x.art === 'geaendert'; }).length === 2 && L.some(function (x) { return x.art === 'weg' && x.vorher === 'Nur hier.'; }) && L.some(function (x) { return x.art === 'neu' && /Ganz neu\./.test(x.nachher); }));
  var km = L.filter(function (x) { return /Katze/.test(x.vorher); })[0];
  pruefe('V1 Markierung: «Katze» gelöscht, «Maus» eingefügt', !!km && km.teile.some(function (t) { return t.art === 'weg' && /Katze/.test(t.text); }) && km.teile.some(function (t) { return t.art === 'neu' && /Maus/.test(t.text); }));
  var e1 = VG.annehmen(VA, km);
  pruefe('V2 Annehmen schreibt «Maus» in die Quelle, &amp; bleibt', typeof e1 === 'string' && e1.indexOf('<p>Der Hund &amp; die Maus schlafen.</p>') > 0);
  pruefe('V2 Rückgängig = Original (sha256)', typeof e1 === 'string' && sha(rueck(VA, e1)) === sha(VA));
  pruefe('V3 Status nach Annehmen', VG.status(Q.analysiere(e1), km) === 'angenommen' && VG.status(Q.analysiere(VA), km) === 'offen');
  var alle = VG.alleAnnehmen(VA, L);
  pruefe('V4 Alle annehmen: Ergebnis = andere Fassung, byte-gleich (neues Element als Element, gelöschtes entfernt)', alle.fehler === 0 && alle.angenommen === 4 && alle.src === VB);
  pruefe('V4 Rückgängig = Original', sha(rueck(VA, alle.src)) === sha(VA));
  pruefe('V5 gleiche Fassung: keine Unterschiede', VG.unterschiede(VA, VA).liste.length === 0);
  var L8 = process.env.LS208 || '/tmp/claude-0/s/114070685768/scratchpad/testdateien/ls208.html';
  if (fs.existsSync(L8)) {
    var h8 = fs.readFileSync(L8, 'utf8'), h8b = h8.replace('Arbeitsdossier', 'Arbeitsheft');
    var u8 = VG.unterschiede(h8, h8b);
    pruefe('V6 ls208: ein Wort geändert -> ein Unterschied', u8.liste.length === 1 && u8.liste[0].art === 'geaendert');
    var e8 = u8.liste.length ? VG.annehmen(h8, u8.liste[0]) : null;
    pruefe('V6 ls208: Annehmen = andere Fassung, Rückgängig = Original', e8 === h8b && sha(rueck(h8, e8)) === sha(h8));
  }
}
if (VG && VG.marken) {
  /* Nachauftrag: neue Elemente als Element, Gestaltung, CSS, Skript-Text, Marken im Dokument */
  var GA = '<!DOCTYPE html>\n<html><head><style>\n.a { color: red; }\n.weg { margin: 0; }\n</style></head><body>\n<section><h2>Kapitel</h2>\n<p class="x">Ein <b>fetter</b> Satz.</p>\n</section>\n<p>Schluss</p>\n<script>var t = "Hallo Welt"; document.title = t;</script>\n<script type="application/json" id="d">{"entwurf": "Entwurf zur Durchsicht"}</script>\n</body></html>';
  var GB = '<!DOCTYPE html>\n<html><head><style>\n.a { color: blue; }\n.neu { padding: 2px; }\n</style></head><body>\n<section><h2>Kapitel</h2>\n<p class="y">Ein <i>fetter</i> Satz.</p>\n</section>\n<div class="kasten"><h3>Neu</h3>\n<p>Zwei Absätze</p></div>\n<p>Schluss</p>\n<script>var t = "Hallo Wald"; document.title = t;</script>\n<script type="application/json" id="d">{"entwurf": "Entwurf, bitte prüfen"}</script>\n</body></html>';
  var gu = VG.unterschiede(GA, GB), arten = gu.liste.map(function (x) { return x.art; }).join(',');
  pruefe('V8 Arten: format, neu (Element), skript (JS und JSON), css (' + arten + ')', gu.liste.some(function (x) { return x.art === 'format'; }) && gu.liste.filter(function (x) { return x.art === 'neu'; }).length === 1 && gu.liste.filter(function (x) { return x.art === 'skript'; }).length === 2 && gu.liste.filter(function (x) { return x.art === 'css'; }).length === 3);
  var gn = gu.liste.filter(function (x) { return x.art === 'neu'; })[0];
  pruefe('V9 neues Element: das ganze <div class="kasten"> mit h3 und p, ein Eintrag', !!gn && gn.element && gn.tag === 'div');
  var gn1 = gn ? VG.annehmen(GA, gn) : null;
  pruefe('V9 Annehmen fügt das Element ein (nach der section), Rückgängig = Original', typeof gn1 === 'string' && gn1.indexOf('</section>\n<div class="kasten"><h3>Neu</h3>\n<p>Zwei Absätze</p></div>\n<p>Schluss</p>') > 0 && sha(rueck(GA, gn1)) === sha(GA));
  var gf = gu.liste.filter(function (x) { return x.art === 'format'; })[0];
  pruefe('V10 Gestaltung: class x -> y und Zeichenformat (fett weg, kursiv dazu) erkannt', !!gf && /class/.test(gf.beschreibung.join(' ')) && /kursiv dazu/.test(gf.beschreibung.join(' ')) && /fett weg/.test(gf.beschreibung.join(' ')));
  var gf1 = gf ? VG.annehmen(GA, gf) : null;
  pruefe('V10 Annehmen: <p class="y">Ein <i>fetter</i> Satz.</p>, Rückgängig = Original', typeof gf1 === 'string' && gf1.indexOf('<p class="y">Ein <i>fetter</i> Satz.</p>') > 0 && sha(rueck(GA, gf1)) === sha(GA));
  var gs = gu.liste.filter(function (x) { return x.art === 'skript'; });
  var gs1 = gs.length ? VG.annehmen(GA, gs[0]) : null, gs2 = gs.length > 1 ? VG.annehmen(GA, gs[1]) : null;
  pruefe('V11 Skript-Text: "Hallo Welt" -> "Hallo Wald" im Skript', typeof gs1 === 'string' && gs1.indexOf('var t = "Hallo Wald"') > 0 && sha(rueck(GA, gs1)) === sha(GA));
  pruefe('V11 JSON-Daten: Entwurf-Text übernommen', typeof gs2 === 'string' && gs2.indexOf('{"entwurf": "Entwurf, bitte prüfen"}') > 0 && sha(rueck(GA, gs2)) === sha(GA));
  var gc = gu.liste.filter(function (x) { return x.art === 'css'; });
  pruefe('V12 CSS: geändert (.a), neu (.neu), weg (.weg)', gc.some(function (x) { return x.sel === '.a' && !x.neuRegel && !x.wegRegel; }) && gc.some(function (x) { return x.neuRegel && x.sel === '.neu'; }) && gc.some(function (x) { return x.wegRegel && x.sel === '.weg'; }));
  var galle = VG.alleAnnehmen(GA, gu.liste);
  pruefe('V13 Alle annehmen = andere Fassung byte-gleich (' + galle.angenommen + ' angenommen, ' + galle.fehler + ' Fehler)', galle.src === GB);
  pruefe('V13 danach kein Unterschied mehr; Rückgängig = Original', VG.unterschiede(galle.src, GB).liste.length === 0 && sha(rueck(GA, galle.src)) === sha(GA));
  var mk = VG.marken(gu.liste);
  pruefe('V14 Marken für das Dokument: je Eintrag eine, mit Stelle (q) bzw. Selektor/Skript-Text', mk.length === gu.liste.length && mk.every(function (m) { return m.q || m.sel || m.vorher; }));
  [['ls208', process.env.LS208 || '/tmp/claude-0/s/114070685768/scratchpad/testdateien/ls208.html'], ['ls107', process.env.LS107 || '/tmp/claude-0/s/114070685768/scratchpad/testdateien/lernbegleiter-ls107.html']].forEach(function (d) {
    if (!fs.existsSync(d[1])) return;
    var h = fs.readFileSync(d[1], 'utf8'), hb = /<\/h2>/.test(h) ? h.replace(/<\/h2>/, '</h2>\n<p class="vgl-neu">Ein ganz neuer Absatz zum Vergleich.</p>') : h.replace(/<\/li>/, '</li>\n<li class="vgl-neu">Ein ganz neuer Punkt zum Vergleich</li>');   // ls107 hat kein <p>/<h2> in der Quelle
    var uu = VG.unterschiede(h, hb), nn = uu.liste.filter(function (x) { return x.art === 'neu'; });
    pruefe('V15 ' + d[0] + ': neuer Absatz -> genau ein Eintrag «neu» als Element (' + uu.liste.map(function (x) { return x.art; }).join(',') + ')', uu.liste.length === 1 && nn.length === 1 && nn[0].element);
    var an = nn.length ? VG.annehmen(h, nn[0]) : null;
    pruefe('V15 ' + d[0] + ': Annehmen = andere Fassung byte-gleich, Rückgängig = Original', an === hb && sha(rueck(h, an)) === sha(h));
  });
}
var c35c = fs.readFileSync(path.join(S, fs.readdirSync(S).filter(function (f) { return /^35c/.test(f); })[0]), 'utf8'), c35o = fs.readFileSync(path.join(S, '35o-ho-band.js'), 'utf8');
pruefe('A1 Auswahl meldet «eigen» (Text direkt im gestempelten Element) und 35c gibt es weiter', /function eigenText/.test(c35c) && /au\.eigen = true/.test(c35c) && /ag\.eigen = true/.test(c35c));
pruefe('A1 35o: Text vom Skript im Element selbst -> das Element (keine Ablehnung)', /if \(m\.eigen === true\) return \{ a: a, qs:/.test(c35o));
var vk = fs.existsSync(path.join(S, '35p-l-vergleich.js')) ? fs.readFileSync(path.join(S, '35p-l-vergleich.js'), 'utf8') : '';
pruefe('V7 W14 (vergleich.zeigen) mit Annehmen/Ablehnen', /B\.def\('vergleich\.zeigen'/.test(vk) && /vgl-annehmen/.test(vk) && /vgl-ablehnen/.test(vk));

var fk = fs.existsSync(path.join(S, '35p-k-formatvorlagen.js')) ? fs.readFileSync(path.join(S, '35p-k-formatvorlagen.js'), 'utf8') : '';
pruefe('F10 W17 (vorlagen.verwalten) öffnet den Bereich statt nur einer Meldung', /B\.def\('vorlagen\.verwalten'[^\n]*oeffne\)/.test(fk) && /PI\.zeige\('formate'\)/.test(fk));
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
