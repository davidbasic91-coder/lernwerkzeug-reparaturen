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
gleich('B7 Zeichenkette zweimal im Skript -> mehrfach, Anzahl', [kl('Wert').art, kl('Wert').grund, kl('Wert').anzahl], ['x', 'mehrfach', 2]);
gleich('B8 «Inhalt»: dreimal Skript (und dreimal Körper) -> mehrfach 3', [kl('Inhalt').grund, kl('Inhalt').anzahl], ['mehrfach', 3]);
gleich('B9 Körper UND Skript -> mehrdeutig', kl('Absatz mit Text').art === 'x' ? 'x' : kl('Absatz mit Text').art, 'x');
var a2 = Q.analysiere('<p>Gemeinsamer Text hier</p><script>var t="Gemeinsamer Text hier";</script>');
gleich('B10 (nacht-artb) gleicher Wortlaut im Körper und in genau einer Zeichenkette -> Zeichenkette geht vor', E.klassifiziere(a2, ['Gemeinsamer Text hier'])[0].art, 'l');
/* nacht-artb: Kontext des Tags, Ziel eines Links, kurze Wortlaute nur begrenzt */
var a5 = Q.analysiere('<body><h2 id="z1">1 · Titel eins</h2><h2 id="z2">2 · Titel zwei</h2><p>1</p><p>Titel eins</p><script>var x=\'<p class="kopf a">Inhalt</p>\'+\'<button class="knopf">Inhalt<span></span></button>\';var c=\'Inhalt\';var f=\'#102030\';var e=\'1\';</script></body>');
gleich('B16 mehrere Zeichenketten: Tag und Klassen des Elternelements entscheiden (p.kopf)', (function () { var c = E.klassifiziere(a5, ['Inhalt'], { eltern: { tag: 'p', cls: 'kopf a bs-x' } })[0]; return [c.art, c.segs && c.segs[0].off]; })(), ['l', 18]);
gleich('B17 dasselbe für button.knopf', (function () { var c = E.klassifiziere(a5, ['Inhalt'], { eltern: { tag: 'button', cls: 'knopf' } })[0]; return [c.art, c.segs && E.literale(a5)[c.segs[0].lit].wert.slice(0, 7)]; })(), ['l', '<button']);
gleich('B18 ohne passendes Elternelement bleibt mehrfach', E.klassifiziere(a5, ['Inhalt'], { eltern: { tag: 'div', cls: '' } })[0].grund, 'mehrfach');
var gz1 = Q.alleTexte(a5).filter(function (t) { return t.wert === '1 · Titel eins'; })[0].g;
gleich('B19 Link-Ziel: kurze Nummer im Titel des Ziels -> k mit Offset', (function () { var c = E.klassifiziere(a5, ['1'], { ziel: [gz1] })[0]; return [c.art, c.g, c.off]; })(), ['k', gz1, 0]);
gleich('B20 Link-Ziel: Titel steht zweimal im Körper, im Ziel einmal -> k', (function () { var c = E.klassifiziere(a5, ['Titel eins'], { ziel: [gz1] })[0]; return [c.art, c.g, c.off]; })(), ['k', gz1, 4]);
gleich('B21 ohne Ziel: derselbe Titel zweimal im Körper -> mehrfach', E.klassifiziere(a5, ['Titel eins'])[0].grund, 'mehrfach');
gleich('B22 kurzer Wortlaut mitten in einer Zeichenkette zählt nicht (02 in #102030)', E.klassifiziere(a5, ['02'])[0].grund, 'berechnet');
gleich('B11 nur im Attribut -> Attribut', kl('Nur im Attribut stehend').grund, 'attribut');
gleich('B12 nirgends -> berechnet', [kl('Zahl 4711 Quelle').art, kl('Zahl 4711 Quelle').grund], ['x', 'berechnet']);
gleich('B13 Leerraum -> w', kl('  \n').art, 'w');
gleich('B14 Kopie mehrfach im Körper -> mehrfach', (function () { var a3 = Q.analysiere('<p>Doppelter Text hier</p><div>Doppelter Text hier</div>'); var c = E.klassifiziere(a3, ['Doppelter Text hier'])[0]; return [c.grund, c.anzahl]; })(), ['mehrfach', 2]);
gleich('B15 keine Wörter einer bestimmten Datei: leere Liste', E.klassifiziere(a, []), []);
gleich('B16 script mit src wird nicht gelesen; type=json (Daten der Datei) wird gelesen, aber als json markiert und nur als Fallback der Zuordnung (nacht-skriptfett)', (function () { var l = E.literale(Q.analysiere('<script src="x.js">var a="nein";</script><script type="application/json">{"k":"nein"}</script><script>var b="ja";</script>')); return [l.filter(function (x) { return !x.json; }).map(function (x) { return x.wert; }), l.filter(function (x) { return x.json; }).map(function (x) { return x.wert; })]; })(), [['ja'], ['k', 'nein']]);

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
var kN1 = E.klassifiziere(aN, ['A'], { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: 'x', nach: 'Zweite Zeile' }] })[0];
pruefe('F2 mit dem Text danach: die zweite Zeichenkette', kN1.art === 'l' && kN1.segs[0].lit === 3);
var kN2 = E.klassifiziere(aN, ['A'], { eltern: { tag: 'b', cls: '' }, nachbarn: [{ vor: null, nach: 'Erste Zeile' }] })[0];
pruefe('F3 mit dem anderen Text danach: die erste Zeichenkette', kN2.art === 'l' && kN2.segs[0].lit === 1);

/* ---------- Teil E ---------- */
var sk = B.skript({ nonce: 'abcdefgh', attr: 'data-lw-q-x', rolle: 0, farbe: '' });
pruefe('E1 Rahmen-Skript ohne «</script»', sk.toLowerCase().indexOf('</script') < 0);
try { new vm.Script(sk); pruefe('E2 Rahmen-Skript ist gültiges JS', true); } catch (e) { pruefe('E2 Rahmen-Skript ist gültiges JS: ' + e.message, false); }
pruefe('E3 Rahmen-Skript kennt die Art-b-Botschaften', /dumpe/.test(sk) && /skriptliteral/.test(sk) && /erwartet/.test(sk));
console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
