/* test-ho-erzeugt.js: Art b (Text, den das Skript der Datei erzeugt), reine Logik ohne Browser: LW.hoErzeugt (35q) und die neuen Botschaften in 35c.
   Teil A: skanne (Zeichenketten, Kommentare, Regex, Vorlagen, Escapes). Teil B: klassifiziere (k, l, zusammengesetzt, mehrfach, mehrdeutig, berechnet, Attribut, Leerraum).
   Teil C: setzeLiteral (Maskierung, Rückweg über skanne, nur die Stelle ändert sich). Teil D: pruefe für erwartet, dump, skriptliteral, wunsch.erz, abgelehnt erz, aufbau satz.
   Teil E: Rahmen-Skript bleibt gültiges JS ohne «</script». Das Verhalten im Rahmen prüft der Browser (Probe artb).
   Aufruf: node material-bau/werkzeug/test-ho-erzeugt.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function sort(o) { return Array.isArray(o) ? o.map(sort) : o && typeof o === 'object' ? Object.keys(o).sort().reduce(function (r, k) { r[k] = sort(o[k]); return r; }, {}) : o; }
function gleich(n, a, b) { var x = JSON.stringify(sort(a)), y = JSON.stringify(sort(b)); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'), ctx); });
var Q = ctx.LW.hoQuelle, B = ctx.LW.hoBruecke, E = ctx.LW.hoErzeugt;
function werte(t) { return E.skanne(t).map(function (l) { return l.wert; }); }

/* ---------- Teil A ---------- */
gleich('A1 einfache Zeichenketten', werte("var a='x', b=\"y z\";"), ['x', 'y z']);
gleich('A2 Kommentare werden übersprungen', werte("// 'nein'\nvar a='ja'; /* \"auch nein\" */ var b='ja2';"), ['ja', 'ja2']);
gleich('A3 Regex-Literal mit Anführungszeichen ist keine Zeichenkette', werte("var r=/[\"']+/g; var s='da';"), ['da']);
gleich('A4 Division ist kein Regex', werte("var x=a/2; var y='b'; var z=c/3;"), ['b']);
gleich('A5 Escapes', werte("'a\\nb\\'c\\\\d\\u00e4\\x41'"), ['a\nb\'c\\däA']);
gleich('A6 Vorlage ohne Ausdruck zählt ganz, mit ${} zählen die festen Stücke und die Zeichenketten darin (nacht-artb), nach Stelle geordnet', werte('`eins` + `zwei ${\'drin\'} x`'), ['eins', 'zwei ', 'drin', ' x']);
gleich('A7 Regex nach return', werte("function f(){return /'/.test(x)}var s='ok';"), ['ok']);
var l8 = E.skanne("x='a\\nb'");
gleich('A8 Zuordnung entschlüsselt -> roh', [l8[0].rs, l8[0].re, l8[0].s, l8[0].e], [[3, 4, 6], [4, 6, 7], 2, 8]);
gleich('A9 unsichere Escapes (Oktal) werden nicht geführt', werte("var a='\\1'; var b='ok';"), ['ok']);

/* ---------- Teil B ---------- */
var HTML = '<!DOCTYPE html><html><head><title>Kopf Titel</title></head><body>' +
  '<h1 id="t">Ein langer Titel der Seite</h1><p>Erster Absatz mit Text.</p><p>Zweiter Absatz mit Text.</p><p data-x="Nur im Attribut stehend">a</p><p>Inhalt</p><p>Inhalt</p><p>Inhalt</p>' +
  '<script>var aug="<i></i>Gruss an alle";var h=\'Hallo Welt\';var s1=\'Wert\',s2=\'Wert\',a1=\'Meldung ueber \',a2=\' Dinge.\';var m1=\'Inhalt\',m2="Inhalt",m3=\'Inhalt\';var r=\'wortwort\';</script></body></html>';
var a = Q.analysiere(HTML);
function kl(t) { return E.klassifiziere(a, [t])[0]; }
function W(c) { if (c && c.art === 'x' && c.grund === 'mehrfach' && c.stellen) { var v = c.stellen.filter(function (x) { return x.vermutet; }); if (v.length === 1) return { art: 'l', segs: v[0].segs, vermutet: true }; } return c; }   // nacht-ls107b: Umfeld/Nachbar/Elterntag raten nicht mehr, sie markieren nur die vermutete Fundstelle im Dialog
/* mac-modell-skript: mehrere mögliche Stellen -> «v» (35d probiert der Reihe nach per Neuladen). vo: Orte der ersten Zerlegung (Reihenfolge = Versuchsreihenfolge) */
function vo(c) { return c && c.art === 'v' ? c.zerlegungen[0].stuecke[0].orte.map(function (o) { return o.typ === 'l' ? 'l' + o.lit + '@' + o.off : o.typ === 'k' ? 'k' + o.g + '@' + o.off : 'a' + o.q + ':' + o.name + '@' + o.off; }) : null; }
gleich('B0 Literale gefunden', E.literale(a).map(function (l) { return l.wert; }), ['<i></i>Gruss an alle', 'Hallo Welt', 'Wert', 'Wert', 'Meldung ueber ', ' Dinge.', 'Inhalt', 'Inhalt', 'Inhalt', 'wortwort']);
var k1 = kl('Erster Absatz mit Text.');
pruefe('B1 Kopie: genau ein Textknoten der Datei -> k mit g und Offset 0', k1.art === 'k' && Q.alleTexte(a)[k1.g].wert === 'Erster Absatz mit Text.' && k1.off === 0);
var k2 = kl('langer Titel der');
pruefe('B2 Kopie eines Stücks (Teil eines Knotens, lang genug)', k2.art === 'k' && Q.alleTexte(a)[k2.g].wert === 'Ein langer Titel der Seite' && k2.off === 4);
gleich('B3 kurzer Wortlaut zählt nur als ganzer Knoten (sonst berechnet)', kl('lang').art + ':' + kl('lang').grund, 'x:berechnet');
var l4 = kl('Gruss an alle');
pruefe('B4 Literal im Skript, Text steckt in einer HTML-Zeichenkette', l4.art === 'l' && l4.html === true && l4.segs.length === 1 && l4.segs[0].off === 7 && l4.segs[0].wert === '<i></i>Gruss an alle');
pruefe('B5 ganze Zeichenkette', kl('Hallo Welt').art === 'l');
var l6 = kl('Meldung ueber 5 Dinge.');
pruefe('B6 zusammengesetzt: zwei Literale, dazwischen berechnet', l6.art === 'l' && l6.zusammengesetzt === true && l6.segs.length === 2 && l6.segs[0].e === 14 && l6.segs[1].s === 15);
gleich('B7 Zeichenkette zweimal im Skript -> mehrfach mit Fundstellen (Dialog, nacht-ls107b), kein «v»', [kl('Wert').art, kl('Wert').grund, kl('Wert').anzahl, kl('Wert').stellen.length], ['x', 'mehrfach', 2, 2]);
gleich('B8 «Inhalt»: dreimal Skript (und dreimal Körper) -> mehrfach 3 (Dialog)', [kl('Inhalt').grund, kl('Inhalt').anzahl], ['mehrfach', 3]);
gleich('B9 (mac-modell-skript) Teil zweier Körpertexte -> v mit zwei Kopie-Orten', kl('Absatz mit Text').zerlegungen.map(function (z) { return z.stuecke[0].orte.map(function (o) { return o.typ; }).join(''); }), ['kk']);
var a2 = Q.analysiere('<p>Gemeinsamer Text hier</p><script>var t="Gemeinsamer Text hier";</script>');
gleich('B10 (nacht-artb) gleicher Wortlaut im Körper und in genau einer Zeichenkette -> Zeichenkette geht vor', (function () { var c = E.klassifiziere(a2, ['Gemeinsamer Text hier'])[0]; return [c.art, c.zerlegungen[0].stuecke[0].orte[0].typ, c.zerlegungen[1].stuecke[0].orte[0].typ]; })(), ['v', 'l', 'k']);
/* nacht-artb: Kontext des Tags, Ziel eines Links, kurze Wortlaute nur begrenzt */
var a5 = Q.analysiere('<body><h2 id="z1">1 · Titel eins</h2><h2 id="z2">2 · Titel zwei</h2><p>1</p><p>Titel eins</p><script>var x=\'<p class="kopf a">Inhalt</p>\'+\'<button class="knopf">Inhalt<span></span></button>\';var c=\'Inhalt\';var f=\'#102030\';var e=\'1\';</script></body>');
gleich('B16 mehrere Zeichenketten: Tag und Klassen des Elternelements entscheiden (p.kopf)', (function () { var c0 = E.klassifiziere(a5, ['Inhalt'], { eltern: { tag: 'p', cls: 'kopf a bs-x' } })[0], c = W(c0); if (c0.art !== 'x' || !c0.stellen || c0.stellen.length < 2) return ['kein Dialog']; return [c.art, c.segs && c.segs[0].off]; })(), ['l', 18]);
gleich('B17 dasselbe für button.knopf', (function () { var c = W(E.klassifiziere(a5, ['Inhalt'], { eltern: { tag: 'button', cls: 'knopf' } })[0]); return [c.art, c.segs && E.literale(a5)[c.segs[0].lit].wert.slice(0, 7)]; })(), ['l', '<button']);
gleich('B18 ohne passendes Elternelement bleibt mehrfach', E.klassifiziere(a5, ['Inhalt'], { eltern: { tag: 'div', cls: '' } })[0].grund, 'mehrfach');
var gz1 = Q.alleTexte(a5).filter(function (t) { return t.wert === '1 · Titel eins'; })[0].g;
gleich('B19 Link-Ziel: kurze Nummer im Titel des Ziels -> k mit Offset', (function () { var c = E.klassifiziere(a5, ['1'], { ziel: [gz1] })[0]; return [c.art, c.g, c.off]; })(), ['k', gz1, 0]);
gleich('B20 Link-Ziel: Titel steht zweimal im Körper, im Ziel einmal -> k', (function () { var c = E.klassifiziere(a5, ['Titel eins'], { ziel: [gz1] })[0]; return [c.art, vo(c)[0], vo(c).length]; })(), ['v', 'k' + gz1 + '@4', 2]);
gleich('B21 (mac-modell-skript) ohne Ziel: derselbe Titel zweimal im Körper -> v mit zwei Kopie-Orten', vo(E.klassifiziere(a5, ['Titel eins'])[0]).length, 2);
gleich('B22 kurzer Wortlaut mitten in einer Zeichenkette zählt nicht (02 in #102030)', E.klassifiziere(a5, ['02'])[0].grund, 'berechnet');
gleich('B11 (mac-modell-skript) nur im Attribut -> v mit dem Attribut als Ort', vo(kl('Nur im Attribut stehend'))[0].replace(/^a\d+/, 'a'), 'a:data-x@0');
gleich('B12 nirgends -> berechnet', [kl('Zahl 4711 Quelle').art, kl('Zahl 4711 Quelle').grund], ['x', 'berechnet']);
gleich('B13 Leerraum -> w', kl('  \n').art, 'w');
gleich('B14 Kopie mehrfach im Körper -> mehrfach', (function () { var a3 = Q.analysiere('<p>Doppelter Text hier</p><div>Doppelter Text hier</div>'); var c = E.klassifiziere(a3, ['Doppelter Text hier'])[0]; return vo(c); })(), ['k0@0', 'k1@0']);
gleich('B15 keine Wörter einer bestimmten Datei: leere Liste', E.klassifiziere(a, []), []);
gleich('B16 script mit src wird nicht gelesen; der JSON-Block liefert seine Werte (nacht-timer), nicht die Feldnamen; als json markiert und nur Fallback der Zuordnung (nacht-skriptfett)', (function () { var l = E.literale(Q.analysiere('<script src="x.js">var a="nein";</script><script type="application/json">{"k":"nein"}</script><script>var b="ja";</script>')); return [l.map(function (x) { return x.wert; }), l.filter(function (x) { return x.json; }).map(function (x) { return x.wert; })]; })(), [['nein', 'ja'], ['nein']]);

/* ---------- Teil C ---------- */
function setze(html, i, v, n) { var aa = Q.analysiere(html); return E.setzeLiteral(aa, i, v, n); }
function lies(src) { return E.skanne(Q.rohtext(Q.analysiere(src), Q.analysiere(src).el.findIndex(function (x) { return x.tagName === 'script'; }) + 1).text).map(function (l) { return l.wert; }); }
var S1 = '<p>x</p><script>var a=\'Hallo Welt\';var b="zwei";</script>';
var r1 = setze(S1, 0, 'Hallo Welt', 'Hallo grosse Welt');
gleich('C1 Wort einsetzen', r1, S1.replace('Hallo Welt', 'Hallo grosse Welt'));
var r2 = setze(S1, 0, 'Hallo Welt', "Hallo O'Neil");
gleich('C2 Anführungszeichen der Zeichenkette werden maskiert', lies(r2), ["Hallo O'Neil", 'zwei']);
pruefe('C2b maskiert im Quelltext', r2.indexOf("Hallo O\\'Neil") > 0);
var r3 = setze(S1, 1, 'zwei', 'ein "Zitat" \\ und </script>');
gleich('C3 Doppelt, Rückstrich, Schlusstag', lies(r3), ['Hallo Welt', 'ein "Zitat" \\ und </script>']);
pruefe('C3b kein «</script» im neuen Quelltext ausser dem echten Ende', (r3.match(/<\/script/g) || []).length === 1);
var S2 = '<script>var a="<i></i>Fachlich & gut";</script>';
var r4 = setze(S2, 0, '<i></i>Fachlich & gut', '<i></i>Fachlich & besser <b>');
pruefe('C4 HTML-Zeichenkette: & und < im neuen Teil als Verweise', r4.indexOf('besser &lt;b&gt;') > 0 && lies(r4)[0] === '<i></i>Fachlich & besser &lt;b&gt;');
var S3 = '<script>var a=\'zeile\\nzwei\';</script>';
var r5 = setze(S3, 0, 'zeile\nzwei', 'zeile\ndrei');
gleich('C5 Escape \\n bleibt, nur das Wort ändert sich', r5, S3.replace('zwei', 'drei'));
gleich('C6 falscher vorher-Wert -> skript', setze(S1, 0, 'Falsch', 'x').fehler, 'skript');
gleich('C7 gleiche Werte -> Quelle unverändert', setze(S1, 0, 'Hallo Welt', 'Hallo Welt'), S1);
gleich('C8 Literal gibt es nicht -> skript', setze(S1, 9, 'a', 'b').fehler, 'skript');
var r9 = setze(S1, 0, 'Hallo Welt', 'Hallo Welt, wie geht es dir');
gleich('C9 U+2028 wird maskiert', lies(r9)[0], 'Hallo Welt, wie geht es dir');
var S10 = '<script>var a=`vor ${1} nach`,b="plain";</script>';
var r10 = setze(S10, 2, 'plain', 'neu');
gleich('C10 Zeichenkette neben einer Vorlage mit ${} bleibt änderbar', typeof r10, 'string');
var r10b = setze(S10, 0, 'vor ', 'Vorher ');
gleich('C10b festes Stück einer Vorlage: nur das Stück ändert sich, ${1} und der Rest bleiben', r10b, S10.replace('`vor ${1}', '`Vorher ${1}'));
var r10c = setze(S10, 1, ' nach', ' `und` ${x} danach');
gleich('C10c Gegenapostroph und ${ im neuen Text werden maskiert (die Zeichenketten lesen sich wieder gleich)', lies(r10c).slice(0, 3).join('|'), 'vor | `und` ${x} danach|plain');
var Q0 = Buffer.byteLength(S1);
var aus = Q.ausserhalb(S1, r1);
pruefe('C11 nur die Stelle ändert sich (Byte)', aus.vorne === Buffer.byteLength("<p>x</p><script>var a='Hallo ") && aus.hinten === Buffer.byteLength("Welt';var b=\"zwei\";</script>"));

/* ---------- Teil D ---------- */
gleich('D20 (nacht-artb) wunsch mit eltern und ziel', B.pruefe({ art: 'wunsch', q: 1, gs: [3], erz: ['x'], ek: 0, eltern: { tag: 'span', cls: 'a b' }, ziel: [4, 5] }, 5), { art: 'wunsch', q: 1, gs: [3], erz: ['x'], ek: 0, eltern: { tag: 'span', cls: 'a b' }, ziel: [4, 5] });
gleich('D21 wunsch: ziel mit Unsinn fällt weg, eltern mit falschem Tag fällt weg', B.pruefe({ art: 'wunsch', q: 1, erz: ['x'], ek: 0, eltern: { tag: '<x', cls: '' }, ziel: ['a'] }, 5), { art: 'wunsch', q: 1, erz: ['x'], ek: 0 });
gleich('D22 fertig mit neuladen', B.pruefe({ art: 'fertig', q: 1, grund: 'enter', neuladen: true }, 5), { art: 'fertig', q: 1, grund: 'enter', neuladen: true });
gleich('D23 fertig neuladen nur bei true', B.pruefe({ art: 'fertig', q: 1, grund: 'enter', neuladen: 1 }, 5), { art: 'fertig', q: 1, grund: 'enter' });
gleich('D24 inventarListe', B.pruefe({ art: 'inventarListe', quelle: 7, waisen: [{ wert: 'a', woerter: 1, sichtbar: true, host: true, einzeln: false }], erz: [{ wert: 'b', woerter: 1, sichtbar: false, gestempelt: true, eltern: { tag: 'p', cls: 'k' }, ziel: [1, 'x'] }] }, 5),
  { art: 'inventarListe', quelle: 7, waisen: [{ nr: -1, wert: 'a', woerter: 1, sichtbar: true, host: true, einzeln: false }], erz: [{ nr: -1, wert: 'b', woerter: 1, sichtbar: false, gestempelt: true, eltern: { tag: 'p', cls: 'k' }, ziel: [1] }] });
gleich('D1 erwartet', B.pruefe({ art: 'erwartet', q: 2, texte: ['a', 'b'] }, 5), { art: 'erwartet', q: 2, texte: ['a', 'b'] });
gleich('D2 erwartet mit Zahl -> null', B.pruefe({ art: 'erwartet', q: 2, texte: [1] }, 5), null);
gleich('D3 dump', B.pruefe({ art: 'dump', da: [true, false, 1] }, 5), { art: 'dump', da: [true, false, false] });
gleich('D4 dump ohne Liste -> null', B.pruefe({ art: 'dump' }, 5), null);
gleich('D5 skriptliteral', B.pruefe({ art: 'skriptliteral', q: 1, liste: [{ lit: 2, vorher: 'a', nachher: 'b' }, { lit: 5, vorher: 'c', nachher: 'd' }] }, 5), { art: 'skriptliteral', q: 1, liste: [{ lit: 2, vorher: 'a', nachher: 'b' }, { lit: 5, vorher: 'c', nachher: 'd' }] });
gleich('D6 skriptliteral nicht aufsteigend -> null', B.pruefe({ art: 'skriptliteral', q: 1, liste: [{ lit: 5, vorher: 'a', nachher: 'b' }, { lit: 2, vorher: 'c', nachher: 'd' }] }, 5), null);
gleich('D7 skriptliteral leer -> null', B.pruefe({ art: 'skriptliteral', q: 1, liste: [] }, 5), null);
gleich('D8 wunsch mit erz', B.pruefe({ art: 'wunsch', q: 3, erz: ['x', 'y'], ek: 1 }, 5), { art: 'wunsch', q: 3, erz: ['x', 'y'], ek: 1 });
gleich('D9 wunsch mit zu vielen erz -> ohne erz', B.pruefe({ art: 'wunsch', q: 3, erz: new Array(41).fill('x'), ek: 0 }, 5), { art: 'wunsch', q: 3 });
gleich('D10 abgelehnt erz mit satz', B.pruefe({ art: 'abgelehnt', q: 3, grund: 'erz', satz: 'Text' }, 5), { art: 'abgelehnt', q: 3, grund: 'erz', satz: 'Text' });
gleich('D11 aufbau mit satz', B.pruefe({ art: 'aufbau', q: 3, satz: 'Eigene Meldung' }, 5), { art: 'aufbau', q: 3, satz: 'Eigene Meldung' });
gleich('D12 aufbau ohne satz wie bisher', B.pruefe({ art: 'aufbau', q: 3 }, 5), { art: 'aufbau', q: 3 });
gleich('D13 unbekannter Grund bleibt abgelehnt', B.pruefe({ art: 'abgelehnt', q: 3, grund: 'constructor' }, 5), null);

/* ---------- nacht-artb: HTML-Verweise in Zeichenketten ---------- */
var SE = '<script>var d={"html":"<h1>Transparente Leistungs&shy;erwartungen.</h1><p>Fisch &amp; Chips</p>"};</script>';
var aE = Q.analysiere(SE);
var kE = E.klassifiziere(aE, ['Transparente Leistungs\u00aderwartungen.'])[0];
pruefe('E1 Text mit &shy;: art l mit zwei Stücken ohne den Verweis', kE.art === 'l' && kE.segs.length === 2 && kE.segs[0].e === 22 && kE.segs[1].s === 23 && kE.segs[1].e === 35);
var kE2 = E.klassifiziere(aE, ['Fisch & Chips'])[0];
pruefe('E2 Text mit &amp;: art l, die Stücke vor und nach dem Verweis', kE2.art === 'l' && kE2.segs.length === 2);
var kE3 = E.klassifiziere(aE, ['Chips'])[0];
pruefe('E3 Wort hinter dem Verweis: ein Stück, Offset roh (nach &amp;)', kE3.art === 'l' && kE3.segs.length === 1 && kE3.segs[0].wert.substr(kE3.segs[0].off, 5) === 'Chips');
var lE = E.literale(aE)[1], sE = kE.segs[1];
var nE = E.setzeLiteral(aE, sE.lit, lE.wert, lE.wert.replace('erwartungen', 'Erwartungen'));
pruefe('E4 Änderung hinter dem Verweis: &shy; bleibt erhalten', typeof nE === 'string' && nE.indexOf('Leistungs&shy;Erwartungen.') > 0);

/* ---------- nacht-artb: Nachbartexte entscheiden bei mehrfachem Wortlaut ---------- */
var SN = '<script>var d=[{"html":"<div><b>A</b><span>Erste Zeile</span></div>"},{"html":"<div><b>A</b><span>Zweite Zeile</span></div>"}];</script>';
var aN = Q.analysiere(SN);
var kN0 = E.klassifiziere(aN, ['A'], { eltern: { tag: 'b', cls: '' } })[0];
pruefe('F1 ohne Nachbarn: «A» steht zweimal -> mehrfach', kN0.art === 'x' && kN0.grund === 'mehrfach');
var kN1 = W(E.klassifiziere(aN, ['A'], { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: 'x', nach: 'Zweite Zeile' }] })[0]);
pruefe('F2 mit dem Text danach: die zweite Zeichenkette', kN1.art === 'l' && kN1.segs[0].lit === 3);
var kN2 = W(E.klassifiziere(aN, ['A'], { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: null, nach: 'Erste Zeile' }] })[0]);
pruefe('F3 mit dem anderen Text danach: die erste Zeichenkette', kN2.art === 'l' && kN2.segs[0].lit === 1);
/* mac-modell-skript: Klassen D, C, F. Zwei gleiche Zeichenketten (Fusszeile/Leiste), Text aus data-title, «Kapitel » + data-num zusammengesetzt */
var aV = Q.analysiere('<body><nav id="l"></nav><footer id="f"></footer><section data-num="3" data-title="Wahrnehmung und Beobachtung"></section>' +
  '<script>var s=document.querySelector("section");l.innerHTML="<a>Start</a>";f.textContent=x?"Start":"Ende";var h=document.createElement("h2");h.textContent=s.dataset.title;' +
  'var c=document.createElement("span");c.textContent="Kapitel "+s.dataset.num;</script></body>');
var vD = E.klassifiziere(aV, ['Start'], { eltern: { tag: 'a', cls: '' } })[0];   // wie D in modell.html: ein Filter (hier der Tag davor) wählt eine Zeichenkette, die vielleicht die falsche ist
gleich('V1 D: Filter wählt eine von zwei gleichen Zeichenketten -> v: die gewählte zuerst, die andere danach (per Neuladen geprüft)', [vD.art, vo(vD)], ['v', ['l1@3', 'l2@0']]);
gleich('V1b ohne Entscheid bleibt der Dialog (nacht-ls107b)', E.klassifiziere(aV, ['Start'])[0].grund, 'mehrfach');
var vC = E.klassifiziere(aV, ['Wahrnehmung und Beobachtung'])[0];
gleich('V2 C: Text nur in data-title -> v mit dem Attribut', vo(vC).map(function (s) { return s.replace(/^a\d+/, 'a'); }), ['a:data-title@0']);
var vK = E.klassifiziere(aV, ['Kapitel 3'])[0];
gleich('V3 F/C: «Kapitel » + data-num -> zusammengesetzt aus Zeichenkette und Attribut', vK.art === 'v' && vK.zerlegungen.some(function (z) { return z.stuecke.length === 2 && z.stuecke[0].orte.some(function (o) { return o.typ === 'l'; }) && z.stuecke[1].orte.some(function (o) { return o.typ === 'a' && o.name === 'data-num'; }); }), true);
var vS = E.setzeLiteral(aV, vD.zerlegungen[0].stuecke[0].orte[1].lit, 'Start', 'Anfang');
pruefe('V4 die zweite «Start»-Zeichenkette ist die der Fusszeile', typeof vS === 'string' && vS.indexOf('x?"Anfang":"Ende"') > 0 && vS.indexOf('<a>Start</a>') > 0);
pruefe('V5 pruefe: erztext mit Ort', !!B.pruefe({ art: 'erztext', q: 1, wert0: 'a', nachher: 'b', ort: [0, 2] }, 5) && !B.pruefe({ art: 'erztext', q: 1, wert0: 'a', nachher: 'b', ort: [-1] }, 5));

/* ---------- nacht-timer: Text aus Werten der Daten (Vorlage, Zeit) ---------- */
var LBJSON = '{"uebungen":[{"id":"u1","lz":"L3","titel":"Was hätte ein Plan geklärt?"},{"id":"u2","lz":"L4","titel":"Ziele prüfen, nicht raten"}],"gruppen":[{"titel":"Planung und Aktivität"}]}';
var LB = '<!DOCTYPE html><html><body><svg id="ring"></svg><script type="application/json" id="daten">' + LBJSON + '</script><script>\n' +
  'const D = JSON.parse(document.getElementById("daten").textContent);\n' +
  'const STAND_WORT = {neu:"Neu für mich", sitzt:"Sitzt"};\n' +
  'const STATUS_WORT = {offen:"Offen", begonnen:"Begonnen", sitzt:"Sitzt"};\n' +
  'D.uebungen.forEach(u => { const st = "offen"; const t = s("title", {}); t.textContent = `Lernziel ${nr(u.lz)}, ${u.titel.replace(/<[^>]+>/g,"")}: ${STATUS_WORT[st]}`; });\n' +
  'function kopf(u){ return h("span", {class:"tag"}, "Lernziel " + nr(u.lz)) + u.titel; }\n' +
  'function chip(e){ chip.textContent = STATUS_WORT[e.s]; }\n' +
  '</script></body></html>';
var aL = Q.analysiere(LB), dL = E.daten(aL);
gleich('G1 JSON-Block: nur Werte (keine Feldnamen) werden Literale', E.literale(aL).filter(function (l) { return l.d && l.d.objekt === 'json:daten'; }).map(function (l) { return l.d.pfad + '=' + l.wert; }),
  ['uebungen[0].id=u1', 'uebungen[0].lz=L3', 'uebungen[0].titel=Was hätte ein Plan geklärt?', 'uebungen[1].id=u2', 'uebungen[1].lz=L4', 'uebungen[1].titel=Ziele prüfen, nicht raten', 'gruppen[0].titel=Planung und Aktivität']);
gleich('G2 Objekt im Skript (unquotierte Schlüssel): STATUS_WORT.sitzt', dL.filter(function (e) { return e.objekt === 'STATUS_WORT'; }).map(function (e) { return e.pfad + '=' + e.wert; }), ['STATUS_WORT.offen=Offen', 'STATUS_WORT.begonnen=Begonnen', 'STATUS_WORT.sitzt=Sitzt']);
var TT = 'Lernziel 3, Was hätte ein Plan geklärt?: Offen', kT = E.klassifiziere(aL, [TT])[0], litW = function (aa, i) { return E.literale(aa)[i]; };
pruefe('G3 Tooltip: Vorlage erkannt, art l, zusammengesetzt, kein Dialog', kT.art === 'l' && kT.vorlage === true && kT.zusammengesetzt === true && !kT.dialog);
gleich('G3b Stücke: festes «Lernziel », ", ", Titel (JSON), ": ", Statuswort (STATUS_WORT.offen); die Nummer bleibt ohne Stück',
  kT.segs.map(function (sg) { var l = litW(aL, sg.lit); return [sg.s, sg.e, l.d ? l.d.pfad : 'vorlage:' + l.wert]; }),
  [[0, 9, 'vorlage:Lernziel '], [10, 12, 'vorlage:, '], [12, 39, 'uebungen[0].titel'], [39, 41, 'vorlage:: '], [41, 46, 'STATUS_WORT.offen']]);
var kT2 = E.klassifiziere(aL, ['Lernziel 4, Ziele prüfen, nicht raten: Offen'])[0];
gleich('G3c Titel mit Komma: die Daten entscheiden, wo geteilt wird (zweiter Eintrag)', kT2.segs.map(function (sg) { var l = litW(aL, sg.lit); return l.d ? l.d.pfad : 'v'; }), ['v', 'v', 'uebungen[1].titel', 'v', 'STATUS_WORT.offen']);
var kS = E.klassifiziere(aL, ['Lernziel 3, Was hätte ein Plan geklärt?: Sitzt'])[0], sSit = kS.segs[4];
gleich('G4 «Sitzt» steht auch in STAND_WORT: die Vorlage nimmt STATUS_WORT[…]', litW(aL, sSit.lit).d.pfad, 'STATUS_WORT.sitzt');
var tsrc = E.setzeLiteral(aL, kT.segs[2].lit, 'Was hätte ein Plan geklärt?', 'Was hätte der Plan geklärt?');
pruefe('G5 Titel ändern: nur dieser Wert im JSON ändert sich, JSON bleibt gültig', typeof tsrc === 'string' && tsrc === LB.replace('Was hätte ein Plan geklärt?', 'Was hätte der Plan geklärt?') && (function () { try { JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(tsrc)[1]); return true; } catch (e) { return false; } })());
var tsrc2 = E.setzeLiteral(aL, kT.segs[2].lit, 'Was hätte ein Plan geklärt?', 'Titel mit "Zitat", \\ und\tTab');
var j2 = JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(tsrc2)[1]);
pruefe('G5b Anführungszeichen, Rückstrich und Tab: gültiges JSON mit genau diesem Wert', j2.uebungen[0].titel === 'Titel mit "Zitat", \\ und\tTab' && j2.uebungen[1].titel === 'Ziele prüfen, nicht raten');
var tsrc3 = E.setzeLiteral(aL, kT.segs[2].lit, 'Was hätte ein Plan geklärt?', 'Titel <b>fett');
pruefe('G5c «<» im JSON-Titel wird abgelehnt (Meldung)', tsrc3.fehler === 'erz' && /Daten der Datei/.test(tsrc3.satz));
var ssrc = E.setzeLiteral(aL, kT.segs[4].lit, 'Offen', 'Frei');
pruefe('G6 Statuswort ändern: nur STATUS_WORT.offen ändert sich', ssrc === LB.replace('offen:"Offen"', 'offen:"Frei"'));
var hs = E.hinweisLit(aL, kT.segs[4].lit);
pruefe('G7 Hinweis zum Statuswort nennt die Daten und die Stellen im Skript (Zeilen 5 und 8 des Blocks)', /«STATUS_WORT\.offen»/.test(hs) && /an 2 Stellen gelesen/.test(hs) && /überall dort/.test(hs));
var ht = E.hinweisLit(aL, kT.segs[2].lit);
pruefe('G7b Hinweis zum Titel nennt JSON-Block und das Lesen von «titel» an weiteren Stellen', /uebungen\[0\]\.titel/.test(ht) && /JSON-Block «daten»/.test(ht) && /an 2 Stellen gelesen/.test(ht));
pruefe('G7c festes Stück der Vorlage hat keinen Datenhinweis', E.hinweisLit(aL, kT.segs[0].lit) === null);
gleich('G8 ohne Treffer in den Daten bleibt es berechnet', [E.klassifiziere(aL, ['Völlig frei berechnet 42'])[0].art, E.klassifiziere(aL, ['Völlig frei berechnet 42'])[0].grund], ['x', 'berechnet']);
gleich('G8b nur ein Teil stammt aus den Daten (Statuswort): die Stücke sind die festen und das Statuswort, der Rest bleibt berechnet', E.klassifiziere(aL, ['Lernziel 3, Anderer Titel: Offen'])[0].segs.map(function (sg) { return [sg.s, sg.e]; }), [[0, 9], [10, 12], [25, 27], [27, 32]]);
/* Zeit: Minuten × 60 */
var FO = '<!DOCTYPE html><html><body><span data-timer></span><script>\n' +
  'const DATA = {"slides": [{"step": 1, "timer": 0, "html": "<p>Titel</p>"}, {"step": 2, "timer": 12, "html": "<p>Tandem</p>"}, {"step": 3, "timer": 2.5, "html": "<p>Kurz</p>"}, {"step": 4, "timer": 12, "html": "<p>Doppelt</p>"}]};\n' +
  '(function(){ const slides = DATA.slides; let idx = 0, timer = {};\n' +
  'const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s/60) + ":" + String(s%60).padStart(2,"0"); };\n' +
  'function resetTimer(){ const d = (slides[idx].timer || 0) * 60; timer = {dur:d, left:d}; }\n' +
  '})();</script></body></html>';
var aF = Q.analysiere(FO);
var kZ = E.klassifiziere(aF, ['2:30'])[0];
pruefe('H1 Zeit 2:30 aus «timer» (Beleg: × 60 im Skript): art l, Dialog, Format minss, Zahl 2.5', kZ.art === 'l' && kZ.dialog === true && kZ.segs.length === 1 && kZ.segs[0].fmt === 'minss' && E.literale(aF)[kZ.segs[0].lit].d.pfad === 'DATA.slides[2].timer' && kZ.segs[0].wert === '2.5');
var kZ12 = E.klassifiziere(aF, ['12:00'])[0];
gleich('H2 12:00 kommt aus zwei Einträgen: ohne Umfeld mehrfach (mit Anzahl)', [kZ12.art, kZ12.grund, kZ12.anzahl], ['x', 'mehrfach', 2]);
var kZ12u = W(E.klassifiziere(aF, ['12:00'], { umfeld: ['Tandem', 'Titel', 'Kurz'] })[0]);
pruefe('H2b mit Umfeld (Text der Folie «Tandem») entscheidet der nächste Eintrag', kZ12u.art === 'l' && E.literale(aF)[kZ12u.segs[0].lit].d.pfad === 'DATA.slides[1].timer');
var zs = E.setzeLiteral(aF, kZ.segs[0].lit, '2.5', '15');
pruefe('H3 Zahl ändern: nur diese Zahl in der Datei ändert sich', zs === FO.replace('"timer": 2.5', '"timer": 15'));
var rueck = E.setzeLiteral(Q.analysiere(zs), E.literale(Q.analysiere(zs)).filter(function (l) { return l.zahl && l.d.pfad === 'DATA.slides[2].timer'; })[0].i, '15', '2.5');
pruefe('H3b zurückgesetzt: byte-gleich mit dem Original', rueck === FO);
gleich('H4 Eingaben: 15 | 15:00 | 05:00 | 2:30 | 2:20', ['15', '15:00', '05:00', '2:30', '2:20'].map(function (t) { var r = E.lesen('minss', t); return r.token || r.fehler; }), ['15', '15', '5', '2.5', '2.33']);
gleich('H4b Round-Trip: angezeigt wie eingegeben', ['15', '2.5', '2.33'].map(function (t) { return E.zeigen('minss', t); }), ['15:00', '2:30', '2:20']);
gleich('H5 unzulässig: leer, Text, 0, 0:00, 1000, 2:75, -3, 2,,5 (nacht-ls107b: 2,5 gilt jetzt)', ['', 'abc', '0', '0:00', '1000', '2:75', '-3', '2,,5'].map(function (t) { return !!E.lesen('minss', t).fehler; }), [true, true, true, true, true, true, true, true]);
pruefe('H5c (nacht-ls107b) «2,5» gilt wie «2.5» und «2:30»: gleicher Token', E.lesen('minss', '2,5').token === '2.5' && E.lesen('minss', '2.5').token === '2.5' && E.lesen('minss', '2:30').token === '2.5' && E.lesen('minss', '0,0').fehler);
pruefe('H5b Meldung nennt die erlaubten Formen', /Minuten:Sekunden \(z\. B\. 2:30\)/.test(E.lesen('minss', 'abc').fehler) && /nicht 0/.test(E.fmt.minss.hilfe) && /nicht 0|0 sein/.test(E.lesen('minss', '0').fehler));
var FO2 = FO.replace('(slides[idx].timer || 0) * 60', 'slides[idx].timer');
gleich('H6 Gegenprobe: ohne «× 60» im Skript keine Zuordnung (berechnet)', (function () { var c = E.klassifiziere(Q.analysiere(FO2), ['2:30'])[0]; return [c.art, c.grund]; })(), ['x', 'berechnet']);
gleich('H6b Gegenprobe: eine Zeit, die in den Daten nicht vorkommt (13:00) -> berechnet', E.klassifiziere(aF, ['13:00'])[0].grund, 'berechnet');
gleich('H7 Zahl aus der Datei als Vorlagenwert (zahlk, mit Komma)', (function () {
  var aN = Q.analysiere('<script>const D = {"preis": 2.5, "name": "Heft"};\nel.textContent = `Preis ${D.preis} Franken`;</script>');
  var c = E.klassifiziere(aN, ['Preis 2,5 Franken'])[0], c2 = E.klassifiziere(aN, ['Preis 2.5 Franken'])[0];
  return [c.art, c.dialog, c.segs.filter(function (x) { return x.fmt; }).map(function (x) { return x.fmt; }), c2.segs.filter(function (x) { return x.fmt; }).map(function (x) { return x.fmt; })];
})(), ['l', true, ['zahlk'], ['zahl']]);
pruefe('J1 Bruecke und Dialog bevorzugen an der Grenze den Wert aus den Daten (daten-Marke in den Stuecken)', /d: sg\.daten \? 1 : 0/.test(fs.readFileSync(path.join(P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8')) && /sg\.daten/.test(fs.readFileSync(path.join(P, 'src', 'js', '35d-ho-ansicht.js'), 'utf8')));
/* Tooltip im Rechtsklick (Brücke) */
var kt1 = B.pruefe({ art: 'kontext', q: 1, x: 5, y: 6, tip: { erz: ['Lernziel 3, X: Offen'], ek: 0, svg: true, eltern: { tag: 'title', cls: '' }, nachbarn: [{ vor: 'a', nach: null }], umfeld: ['x', 'y'] } }, 3);
pruefe('I1 kontext mit Tooltip: erz, ek, svg, eltern kommen durch', kt1 && kt1.tip && kt1.tip.erz[0] === 'Lernziel 3, X: Offen' && kt1.tip.ek === 0 && kt1.tip.svg === true && kt1.tip.eltern.tag === 'title' && kt1.q === 1);
var kt2 = B.pruefe({ art: 'kontext', q: 1, x: 5, y: 6, tip: { erz: [5], ek: 0 } }, 3), kt3 = B.pruefe({ art: 'kontext', q: 1, x: 5, y: 6 }, 3), kt4 = B.pruefe({ art: 'kontext', q: 1, x: 5, y: 6, tip: { erz: ['a', 'b'], ek: 0 } }, 3);
pruefe('I2 kontext: ungültiger Tooltip (Zahl, zwei Texte) wird weggelassen, ohne Tooltip bleibt es wie vorher', kt2 && !kt2.tip && kt3 && !kt3.tip && kt4 && !kt4.tip);
pruefe('I3 wunsch prüft die Felder weiter wie vorher (erz, ek, svg)', (function () { var w = B.pruefe({ art: 'wunsch', q: 1, erz: ['a'], ek: 0, svg: true }, 3); return w && w.erz[0] === 'a' && w.svg === true; })());
pruefe('I4 Rahmen-Skript kennt den Tooltip (tooltipVon)', /tooltipVon/.test(B.skript({ nonce: 'abcdefgh', attr: 'data-lw-q-x', rolle: 0, farbe: '' })));
/* echte Dateien (wenn die Testdateien da sind): LW_TESTDATEIEN=<Ordner> */
var TD = process.env.LW_TESTDATEIEN || '/tmp/claude-0/s/114070685768/scratchpad/testdateien';
if (fs.existsSync(path.join(TD, 'modell-folien.html')) && fs.existsSync(path.join(TD, 'lernbegleiter-ls107.html'))) {
  var aMF = Q.analysiere(fs.readFileSync(path.join(TD, 'modell-folien.html'), 'utf8')), kMF = E.klassifiziere(aMF, ['12:00'])[0];
  pruefe('R1 modell-folien: 12:00 -> DATA.slides[10].timer, Format minss', kMF.art === 'l' && kMF.dialog && E.literale(aMF)[kMF.segs[0].lit].d.pfad === 'DATA.slides[10].timer');
  var sMF = E.setzeLiteral(aMF, kMF.segs[0].lit, '12', '15');
  pruefe('R1b nur die Zahl ändert sich: "timer": 12 -> "timer": 15, Länge gleich', typeof sMF === 'string' && sMF === aMF.src.replace('"timer": 12,', '"timer": 15,') && sMF.length === aMF.src.length);
  var aLB = Q.analysiere(fs.readFileSync(path.join(TD, 'lernbegleiter-ls107.html'), 'utf8')), u0 = E.daten(aLB).filter(function (e) { return e.pfad === 'uebungen[0].titel'; })[0];
  var kLB = E.klassifiziere(aLB, ['Lernziel 3, ' + u0.wert + ': Offen'])[0];
  pruefe('R2 lernbegleiter: Tooltip -> Titel in uebungen[0].titel und STATUS_WORT.offen', kLB.art === 'l' && kLB.vorlage && E.literale(aLB)[kLB.segs[2].lit].d.pfad === 'uebungen[0].titel' && E.literale(aLB)[kLB.segs[4].lit].d.pfad === 'STATUS_WORT.offen');
  var rLB = E.setzeLiteral(aLB, kLB.segs[2].lit, u0.wert, u0.wert + ' (neu)');
  pruefe('R2b JSON bleibt gültig, genau ein Wert ändert sich', typeof rLB === 'string' && (function () { var j0 = JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(aLB.src)[1]), j1 = JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(rLB)[1]); j0.uebungen.forEach(function (u, i) { if (i) { if (JSON.stringify(u) !== JSON.stringify(j1.uebungen[i])) throw 1; } else if (j1.uebungen[0].titel !== u.titel + ' (neu)') throw 2; }); return JSON.stringify(j0.meta) === JSON.stringify(j1.meta) && rLB.length === aLB.src.length + 6; })());
  /* mac-titel: alle 42 Tooltips der Punkte (SVG <title>) im lernbegleiter, jedes Status-Wort; Titel-Stück -> uebungen[i].titel, setzeLiteral ändert nur diese Stelle */
  var jLB = JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(aLB.src)[1]), LLB = E.literale(aLB), zt = 0, zs = 0, falsch = [];
  jLB.uebungen.forEach(function (u, i) {
    var ti = u.titel.replace(/<[^>]+>/g, '');
    ['Offen', 'Begonnen', 'Sitzt'].forEach(function (w) {
      var T = 'Lernziel ' + String(u.lz).replace(/^L/, '') + ', ' + ti + ': ' + w, k = E.klassifiziere(aLB, [T])[0];
      var sg = k && k.segs ? k.segs.filter(function (x) { return x.daten && LLB[x.lit].d && LLB[x.lit].d.key === 'titel'; }) : [];
      if (sg.length === 1 && LLB[sg[0].lit].d.pfad === 'uebungen[' + i + '].titel' && sg[0].s === T.indexOf(ti) && sg[0].e === T.indexOf(ti) + ti.length) zt++; else falsch.push(i + '/' + w);
      if (w === 'Offen' && sg.length === 1) { var nn = E.setzeLiteral(aLB, sg[0].lit, ti, 'ZQ ' + ti), l0 = LLB[sg[0].lit]; if (nn === aLB.src.slice(0, l0.s + 1) + 'ZQ ' + aLB.src.slice(l0.s + 1)) zs++; }
    });
  });
  gleich('T1 lernbegleiter: alle 42 Tooltip-Titel (3 Status-Wörter) gehen an uebungen[i].titel', [jLB.uebungen.length, zt, falsch], [42, 126, []]);
  pruefe('T2 lernbegleiter: setzeLiteral ändert bei allen 42 Titeln nur die Zeichenkette in den Daten', zs === 42);
  var k16 = E.klassifiziere(aLB, ['Lernziel 3, Grundsätze einer erfolgreichen Aktivität: Offen'])[0];
  pruefe('T3 gleicher Titel in erklaerungen[5] und uebungen[16]: die Felder an «u» im Block (id, lz, titel) wählen uebungen[16]', k16.segs.some(function (x) { return x.daten && LLB[x.lit].d.pfad === 'uebungen[16].titel'; }));
  console.log('Echte Dateien: ' + TD);
}
/* mac-titel: gleicher Wert in zwei Einträgen, Geschwisterfelder entscheiden (synthetisch) */
(function () {
  var H = '<!DOCTYPE html><html><head></head><body><script type="application/json" id="daten">{"erkl": [{"lz": "L1", "titel": "Gleicher Titel"}], "ue": [{"id": "a1", "lz": "L1", "titel": "Gleicher Titel"}]}</script>' +
    '<script>const W = {offen:"Offen"};\nD.ue.forEach(u => { const x = "#a-" + u.id; t.textContent = `Ziel ${u.lz}, ${u.titel}: ${W.offen}`; });</script></body></html>';
  var aG = Q.analysiere(H), kG = E.klassifiziere(aG, ['Ziel L1, Gleicher Titel: Offen'])[0], LG = E.literale(aG);
  pruefe('T4 synthetisch: u.id im Block -> Eintrag mit id (ue[0].titel), nicht erkl[0].titel', kG && kG.segs && kG.segs.some(function (x) { return x.daten && LG[x.lit].d.pfad === 'ue[0].titel'; }));
  var H2 = H.replace('const x = "#a-" + u.id; ', ''), aG2 = Q.analysiere(H2), kG2 = E.klassifiziere(aG2, ['Ziel L1, Gleicher Titel: Offen'])[0], LG2 = E.literale(aG2);
  pruefe('T5 synthetisch: ohne unterscheidendes Feld bleibt der Titel mehrdeutig (kein Stück für titel, nichts geraten)', kG2 && kG2.segs && !kG2.segs.some(function (x) { return x.daten && LG2[x.lit].d.key === 'titel'; }));
  pruefe('T6 blockUm: Block um die Vorlage ohne Klammern in Zeichenketten', (function () { var v = E.vorlagen(aG)[0], b = E.blockUm(aG, v); return b && b.charAt(0) === '{' && b.indexOf('u.id') > 0 && b.indexOf('D.ue') < 0; })());
})();

/* ---------- Teil E ---------- */
var sk = B.skript({ nonce: 'abcdefgh', attr: 'data-lw-q-x', rolle: 0, farbe: '' });
pruefe('E1 Rahmen-Skript ohne «</script»', sk.toLowerCase().indexOf('</script') < 0);
try { new vm.Script(sk); pruefe('E2 Rahmen-Skript ist gültiges JS', true); } catch (e) { pruefe('E2 Rahmen-Skript ist gültiges JS: ' + e.message, false); }
pruefe('E3 Rahmen-Skript kennt die Art-b-Botschaften', /dumpe/.test(sk) && /skriptliteral/.test(sk) && /erwartet/.test(sk));
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
