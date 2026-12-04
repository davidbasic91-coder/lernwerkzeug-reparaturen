/* test-ho-p-e.js (nacht-par-e): reine Logik aus 35p-e (LW.hoBand.rein.pe), ohne Browser.
   Je Umformung: Ergebnis lesbar, erwartete Wirkung, Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original (sha256).
   Aufruf: node material-bau/werkzeug/test-ho-p-e.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
['35b-ho-quelle.js', '35o-ho-band.js', '35p-e-felder-lp.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f), 'utf8'), ctx, { filename: f }); });
var Q = ctx.LW.hoQuelle, R = ctx.LW.hoBand.rein, E = R.pe;
pruefe('E0 R.pe geladen', !!E && typeof E.sortiere === 'function');
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function gut(n, alt, neu) {
  if (!neu || typeof neu !== 'string') { pruefe(n + ': Ergebnis (' + JSON.stringify(neu) + ')', false); return null; }
  pruefe(n + ': Rückgängig = Original (sha256)', sha(rueck(alt, neu)) === sha(alt));
  var a; try { a = Q.analysiere(neu); } catch (e) { a = null; } pruefe(n + ': lesbar', !!a); return a;
}
function qVon(a, fn) { for (var i = 0; i < a.el.length; i++) if (fn(a.el[i])) return i + 1; return 0; }
function at(n, k) { var l = n.attrs || []; for (var i = 0; i < l.length; i++) if (l[i].name === k) return l[i].value; return null; }
function idQ(a, id) { return qVon(a, function (n) { return at(n, 'id') === id; }); }

/* ---------- E1 Auswahlfelder ---------- */
gleich('E1 Klappliste', E.auswahlHtml('auswahl1', ['Ja', ' Nein ', '', 'A<B'], false, ''), '<select data-feld="auswahl1"><option>Ja</option><option>Nein</option><option>A&lt;B</option></select>');
gleich('E1 Liste mit size', E.auswahlHtml('liste1', ['a', 'b', 'c'], true, 'Wahl "x"'), '<select data-feld="liste1" size="3" aria-label="Wahl &quot;x&quot;"><option>a</option><option>b</option><option>c</option></select>');
gleich('E1 leer = Fehler', E.auswahlHtml('x', ['', ' '], false).fehler, 'leer');

/* ---------- Lernpfad-Muster wie ls208 ---------- */
function seite(id, bs, zone, extra) {
  var z = [['#a', 'Start', ' k0 zs'], ['#c', 'Teil 1', ' k1 zt'], ['#e', 'Nach', ' k2 zn']];
  return '<section class="page " id="' + id + '" data-baustein="' + bs + '"><div class="thumbs">' + z.map(function (x) { return '<a href="' + x[0] + '" class="' + (x[1] === zone ? 'on' : '') + x[2] + '">' + x[1] + '</a>'; }).join('') + '</div><div class="kopf">K</div><h2>Titel ' + id + '</h2><p>Inhalt ' + id + '</p>' + (extra || '') + '<div class="pnr2">1</div></section>';
}
var track = '<div class="faden2"><div class="track2"><a class="sn done" href="#c"><span class="d">✓</span><span class="nm">Ein&shy;stieg</span><span class="pg">S. <b>3</b></span></a><a class="sn now" href="#d"><span class="d"></span><span class="nm">A1</span><span class="pg">S. <b>4</b></span></a></div></div>';
var startTrack = '<div class="faden2"><div class="track2 zone"><b>Start</b><span>x</span></div></div>';
var H = '<!DOCTYPE html><html><head><style>:root{--o:#5a3d29;--o2:var(--o);--x:12px}</style></head><body>\n'
  + seite('a', 'Landkarte', 'Start', startTrack) + '\n' + seite('b', 'Kapitel 1', 'Start', startTrack) + '\n' + seite('c', 'Auftrag', 'Teil 1', track) + '\n' + seite('d', 'Auftrag', 'Teil 1', track) + '\n' + seite('e', 'Glossar', 'Nach') + '\n</body></html>';
var a = Q.analysiere(H), lp = E.lp(a);
gleich('E2 Zonen', lp.zonen.map(function (z) { return [z.href, z.text, z.klasse, z.seiten, z.teil]; }), [['#a', 'Start', ' k0 zs', 2, false], ['#c', 'Teil 1', ' k1 zt', 2, true], ['#e', 'Nach', ' k2 zn', 1, false]]);
gleich('E2 Stationen', lp.zonen[1].stationen, [{ href: '#c', name: 'Ein­stieg' }, { href: '#d', name: 'A1' }]);
gleich('E2 Zone je Seite', lp.seiten.map(function (s) { return s.zone; }), ['#a', '#a', '#c', '#c', '#e']);

/* E3 Seiten sortieren: e vor a, sonst gleich; Text zwischen den Seiten bleibt */
var S = R.seiten(a), s3 = E.sortiere(a, [S[4], S[0], S[1], S[2], S[3]]), a3 = gut('E3 sortieren', H, s3);
gleich('E3 neue Reihenfolge', R.seiten(a3).map(function (q) { return at(a3.el[q - 1], 'id'); }), ['e', 'a', 'b', 'c', 'd']);
gleich('E3 gleiche Länge', s3.length, H.length);
gleich('E3 unvollständig = Fehler', E.sortiere(a, [S[0]]).fehler, 'folge');
/* Nr. 70: Seiten in verschiedenen Elementen (je eine Hülle) lassen sich umstellen; die Hüllen bleiben an ihrem Platz */
var HW = '<!DOCTYPE html><html><body>\n<div class="w" id="w1"><section class="page" id="p1"><p>1</p></section></div>\n<main><div class="w" id="w2"><section class="page" id="p2"><p>2</p></section></div></main>\n<section class="page" id="p3"><p>3</p></section>\n</body></html>';
var aw = Q.analysiere(HW), SW = R.seiten(aw), sw = E.sortiere(aw, [SW[2], SW[0], SW[1]]), aw2 = gut('Nr. 70 sortieren über Hüllen', HW, sw);
gleich('Nr. 70 neue Reihenfolge', aw2 && R.seiten(aw2).map(function (q) { return at(aw2.el[q - 1], 'id'); }), ['p3', 'p1', 'p2']);
gleich('Nr. 70 Hüllen bleiben, Seiten wandern', sw, HW.replace('<section class="page" id="p1"><p>1</p></section>', 'X1').replace('<section class="page" id="p2"><p>2</p></section>', 'X2').replace('<section class="page" id="p3"><p>3</p></section>', 'X3')
  .replace('X1', '<section class="page" id="p3"><p>3</p></section>').replace('X2', '<section class="page" id="p1"><p>1</p></section>').replace('X3', '<section class="page" id="p2"><p>2</p></section>'));
var sz = E.sortiere(aw2, [R.seiten(aw2)[1], R.seiten(aw2)[2], R.seiten(aw2)[0]]);
gleich('Nr. 70 zurück sortiert = Original', sz, HW);
var HN = '<body><section class="page" id="n1"><section class="page" id="n2"></section></section></body>', an = Q.analysiere(HN);
gleich('Nr. 70 Seite in Seite: Grund', E.sortiere(an, [R.seiten(an)[1], R.seiten(an)[0]]).fehler, 'verschachtelt');

/* E4 Seiteneigenschaften: Zone wechseln, Beschriftung, Inhaltsverzeichnis */
var s4 = E.seiteEigenschaften(a, S[1], { baustein: 'Wissen', lz: '2|Neu', zone: '#e' }), a4 = gut('E4 Eigenschaften', H, s4), l4 = E.lp(a4);
gleich('E4 Zone b', l4.seiten[1].zone, '#e');
gleich('E4 baustein/lz', [l4.seiten[1].baustein, l4.seiten[1].lz], ['Wissen', '2|Neu']);
pruefe('E4 Klassen «on k2 zn» und « k0 zs»', s4.indexOf('<a href="#a" class=" k0 zs">Start</a><a href="#c" class=" k1 zt">Teil 1</a><a href="#e" class="on k2 zn">Nach</a></div><div class="kopf">K</div><h2>Titel b') > 0);

/* E5 Zonen: umbenennen, umstellen, neue Zone, Station umbenennen, neue Station; Löschen einer Zone mit Seiten = Fehler */
var neu = [{ alt: 1, text: 'Teil Eins', href: '#c', stationen: [{ alt: 1, name: 'A1', href: '#d' }, { alt: 0, name: 'Start', href: '#c' }, { alt: null, name: 'Neu', href: '#e' }] }, { alt: 0, text: 'Beginn', href: '#a' }, { alt: 2, text: 'Nach', href: '#e' }, { alt: null, text: 'Extra', href: '' }];
var s5 = E.zonenSetzen(a, neu), a5 = gut('E5 Zonen', H, s5), l5 = E.lp(a5);
gleich('E5 neue Zonen', l5.zonen.map(function (z) { return z.text; }), ['Teil Eins', 'Beginn', 'Nach', 'Extra']);
gleich('E5 Seiten behalten Zone', l5.seiten.map(function (s) { return s.zone; }), ['#a', '#a', '#c', '#c', '#e']);
gleich('E5 Stationen', l5.zonen[0].stationen.map(function (s) { return s.name + s.href; }), ['A1#d', 'Start#c', 'Neu#e']);
pruefe('E5 Zonenlabel im Fuss umbenannt', s5.indexOf('<div class="track2 zone"><b>Beginn</b>') > 0);
pruefe('E5 Station behält ihren Rest (S. 3, done)', s5.indexOf('<a class="sn done" href="#c"><span class="d">✓</span><span class="nm">Start</span><span class="pg">S. <b>3</b></span></a>') > 0);
gleich('E5 Löschen mit Seiten', E.zonenSetzen(a, [{ alt: 0, text: 'Start', href: '#a' }, { alt: 1, text: 'Teil 1', href: '#c' }]).fehler, 'seiten');
gleich('E5 unverändert = gleiche Quelle', E.zonenSetzen(a, lp.zonen.map(function (z, i) { return { alt: i, text: z.text, href: z.href, stationen: z.stationen.map(function (s, k) { return { alt: k, name: s.name, href: s.href }; }) }; })) === H, true);

/* E6 Neue Seite aus Vorlage */
gleich('E6 Vorlagen', E.vorlagen(a).map(function (v) { return v.name; }), ['Landkarte', 'Kapitel 1', 'Auftrag', 'Glossar']);
var r6 = E.seiteNeu(a, S[2], S[3], { titel: 'Mein <Titel>', zone: '#e' }), a6 = gut('E6 neue Seite', H, r6.src), p6 = idQ(a6, r6.id);
gleich('E6 id', r6.id, 'c-2');
gleich('E6 nach Seite d', R.seiten(a6).map(function (q) { return at(a6.el[q - 1], 'id'); }), ['a', 'b', 'c', 'd', 'c-2', 'e']);
var t6 = Q.ausschnitt(a6, p6);
pruefe('E6 Rahmen da, Inhalt weg', t6.indexOf('class="thumbs"') > 0 && t6.indexOf('class="kopf"') > 0 && t6.indexOf('class="faden2"') > 0 && t6.indexOf('Inhalt c') < 0 && t6.indexOf('<h2>Mein &lt;Titel></h2>') > 0);
gleich('E6 Zone der neuen Seite', E.lp(a6).seiten[4].zone, '#e');

/* E7 Symbole */
var HS = '<!DOCTYPE html><html><head><style>:root{--o:#5a3d29;--o2:var(--o);--x:12px}</style></head><body><p>A <svg class="ic " viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M1 1"/></svg> B <svg viewBox="0 0 24 24"><path stroke="#ff0000" d="M2 2"/></svg></p></body></html>';
var as = Q.analysiere(HS), sy = E.symbole(as);
gleich('E7 zwei Symbole', sy.length, 2);
gleich('E7 symbolVon (Pfad im SVG)', E.symbolVon(as, sy[0] + 1), sy[0]);
var s7 = E.symbolSetzen(as, sy[0], 'herz', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="#000000"><path d="M9 9" fill="#000000"/></svg>'), a7 = gut('E7 Symbol ändern', HS, s7);
pruefe('E7 Inhalt ersetzt, Start-Tag bleibt', s7.indexOf('<svg class="ic " viewBox="0 0 24 24" fill="none" stroke="currentColor" data-lw-symbol="herz"><path d="M9 9" fill="currentColor"/></svg>') > 0);
gleich('E7 Farbvariablen (var aufgelöst, 12px nicht)', E.farbVariablen(as), [{ name: '--o', wert: '#5a3d29' }, { name: '--o2', wert: '#5a3d29' }]);
var s8 = E.symbolFarbe(as, sy, '--o2'), a8 = gut('E7 Symbolfarbe', HS, s8);
pruefe('E7 color:var(--o2) an beiden', (s8.match(/style="color:var\(--o2\)"/g) || []).length === 2);
pruefe('E7 Hex-Strich wird currentColor', s8.indexOf('stroke="#ff0000"') < 0 && s8.indexOf('<path stroke="currentColor" d="M2 2"/>') > 0);
var s9 = E.symbolFarbe(Q.analysiere(s8), E.symbole(Q.analysiere(s8)), null);
pruefe('E7 Farbe der Umgebung entfernt color', s9.indexOf('var(--o2)') < 0);

/* E8 Felder-Liste und Beschriftung */
var HF = '<!DOCTYPE html><html><body><section class="page"><span data-feld="feld1"></span><select data-feld="auswahl1"><option>a</option><option>b</option></select><input type="checkbox" data-feld="k1"></section></body></html>';
var af = Q.analysiere(HF), fl = E.felder(af);
gleich('E8 Felder', fl.map(function (f) { return [f.seite, f.art, f.name]; }), [[1, 'Textfeld', 'feld1'], [1, 'Klappliste', 'auswahl1'], [1, 'Ankreuzfeld', 'k1']]);
var o = {}; o[fl[1].q] = 'Wahl'; var s10 = E.beschriftungen(af, o); gut('E8 Beschriftung', HF, s10);
pruefe('E8 aria-label', s10.indexOf('<select data-feld="auswahl1" aria-label="Wahl">') > 0);

/* E9 Schaubild aus Formen als HTML */
var geo = { art: 'kreis', name: 'Kreis', b: 100, h: 50, teile: [{ typ: 'form', form: 'rechteck', x: 0, y: 0, b: 40, h: 20, fuellung: '#8B4303', linie: '#000000', linienbreite: 1 },
  { typ: 'text', x: 50, y: 10, b: 40, h: 20, bloecke: [{ html: '<b>Hallo</b>', ausrichtung: 'mitte' }], stil: { fuellung: '#E8DED6', kontur: { farbe: '#391809', breite: 1 }, radius: 2, innen: [1, 1, 1, 1], vertikal: 'mitte' } }] };
/* Entscheid C: wie 06b-story.js LW.rahmenBloecke für Rahmen mit eigenem Feld (dort Zeile «eigenes Feld») */
if (!ctx.LW.rahmenBloecke) ctx.LW.rahmenBloecke = function (r) { var e = r && Object.getOwnPropertyDescriptor(r, 'bloecke'); return e && Array.isArray(e.value) ? e.value : []; };
var h9 = E.schaubildHtml(geo, function (f, b, h) { return { teile: [{ art: 'form', d: 'M0 0 H' + b + ' V' + h + ' H0 Z' }] }; });
/* Entscheid C: ohne bloeckeVon liest 35p-e über LW.rahmenBloecke (wie in der Oberfläche); fehlt es, kein Zugriff auf r.bloecke */
var h9b = E.schaubildHtml(geo, function (f, b, h) { return { teile: [{ art: 'form', d: 'M0 0' }] }; }, function (r) { return r.bloecke; });
pruefe('E9 bloeckeVon wird benutzt', h9b.indexOf('<b>Hallo</b>') > 0);
var rbAlt = ctx.LW.rahmenBloecke; ctx.LW.rahmenBloecke = function (r) { return [{ html: 'ueberRB', ausrichtung: 'links' }]; };
var h9c = E.schaubildHtml(geo, function (f, b, h) { return { teile: [{ art: 'form', d: 'M0 0' }] }; });
pruefe('E9 ohne bloeckeVon: LW.rahmenBloecke', h9c.indexOf('ueberRB') > 0 && h9c.indexOf('<b>Hallo</b>') < 0);
ctx.LW.rahmenBloecke = rbAlt;
pruefe('E9 Behälter', h9.indexOf('<div data-lw-schaubild-dossier="kreis" role="img" aria-label="Kreis" style="position:relative;width:100mm;height:50mm') === 0);
pruefe('E9 Form als SVG', h9.indexOf('<path d="M0 0 H40 V20 H0 Z" fill="#8B4303" stroke="#000000"') > 0);
pruefe('E9 Text bearbeitbar als HTML', h9.indexOf('<p style="margin:0;text-align:center"><b>Hallo</b></p>') > 0);
var ae = Q.analysiere('<!DOCTYPE html><html><body>' + h9 + '</body></html>'); pruefe('E9 lesbar', ae.el.length > 5);

console.log('test-ho-p-e: ' + ok + ' bestanden, ' + fehler + ' Fehler');
process.exit(fehler ? 1 : 0);
