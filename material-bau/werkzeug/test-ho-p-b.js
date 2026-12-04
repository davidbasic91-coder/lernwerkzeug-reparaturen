/* test-ho-p-b.js: 35p-b-fluss-maus.js (nacht-par-b), reine Logik ohne Browser.
   Teil A: Ketten lesen, verknüpfen, trennen, Textfluss der Seiten ein/aus: Byte-Unterschied nur das Erwartete, Rückgängig (wie 35d) = Original (sha256).
   Teil B: Verteilen (Umbau): Blöcke wandern zwischen den Rahmen, Reihenfolge und Zahl der Elemente bleiben, Rückweg = Original.
   Teil C: Autokorrektur (gleiche Regeln wie 88-sprache), Rahmen-Skript (gültig, ohne «</script»/«<!--»), Prüfung der pb-Botschaften (35c).
   Aufruf: node material-bau/werkzeug/test-ho-p-b.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
var ctx = { console: console, TextEncoder: TextEncoder, Math: Math, JSON: JSON, Date: Date };
ctx.window = ctx; ctx.addEventListener = function () {}; ctx.removeEventListener = function () {}; ctx.LW = {};
vm.createContext(ctx);
['lib-neu/parse5.js', 'src/js/35b-ho-quelle.js', 'src/js/35c-ho-bruecke.js', 'src/js/35g-ho-umbruch.js', 'src/js/35p-b-fluss-maus.js'].forEach(function (f) {
  var p = path.join(P, f); if (!fs.existsSync(p)) { var d = path.dirname(p), b = path.basename(f).slice(0, 4); p = path.join(d, fs.readdirSync(d).filter(function (x) { return x.indexOf(b) === 0; })[0]); }
  vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: path.basename(p) });
});
var Q = ctx.LW.hoQuelle, R = ctx.LW.hoPB.rein, B = ctx.LW.hoBruecke;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function J(x) { return JSON.parse(JSON.stringify(x)); }
function qId(a, id) { for (var i = 0; i < a.el.length; i++) { var l = a.el[i].attrs || []; for (var j = 0; j < l.length; j++) if (l[j].name === 'id' && l[j].value === id) return i + 1; } return 0; }
function texte(src) { return Q.analysiere(src).el.filter(function (n) { return n.tagName === 'p'; }).map(function (n) { return n.childNodes.map(function (k) { return k.value || ''; }).join(''); }); }
function rueckOk(n, alt, neu) { pruefe(n + ': Rückgängig = Original (sha256)', typeof neu === 'string' && sha(rueck(alt, neu)) === sha(alt)); }

var H = '<!DOCTYPE html><html><head><title>t</title></head><body>\n'
  + '<div id="r1">\n  <p>Eins</p>\n  <p>Zwei</p>\n  <p>Drei</p>\n</div>\n<div id="r2"></div>\n<div id="r3">\n</div>\n<div id="tx">Text ohne Absatz</div>\n<img id="bi" src="x.png">\n'
  + '<section class="page" id="s1"><div class="band">Kopf</div>\n<p>x</p>\n<p>y</p>\n<div class="end">Ende</div></section>\n'
  + '<section class="page" id="s2"><div class="band">Kopf2</div>\n<div class="end">Ende2</div></section>\n</body></html>';
var a = Q.analysiere(H), r1 = qId(a, 'r1'), r2 = qId(a, 'r2'), r3 = qId(a, 'r3'), tx = qId(a, 'tx'), bi = qId(a, 'bi'), s1 = qId(a, 's1'), s2 = qId(a, 's2');

/* ---------- Teil A: Ketten ---------- */
gleich('A1 keine Kette in der Datei', J(R.ketten(a)), {});
gleich('A1 Seiten gefunden', J(R.seiten(a)), [s1, s2]);
var v = R.verknuepfe(a, [r1, r2]);
gleich('A2 neue Kette k1', v.name, 'k1');
var p = Q.patch(H, v.src);
pruefe('A2 nur zwei Attribute dazu', (v.src.length - H.length) === ' data-lw-kette="k1:1"'.length * 2);
pruefe('A2 Attribute an r1 und r2', v.src.indexOf('<div id="r1" data-lw-kette="k1:1">') > 0 && v.src.indexOf('<div id="r2" data-lw-kette="k1:2">') > 0);
rueckOk('A2', H, v.src);
var a2 = Q.analysiere(v.src);
gleich('A3 Kette gelesen', J(R.ketten(a2)), { k1: [r1, r2] });
var v3 = R.verknuepfe(a2, [r1, r3]);
pruefe('A3 anhängen an die Kette: r3 bekommt k1:3', !R.istFehler(v3) && v3.src.indexOf('<div id="r3" data-lw-kette="k1:3">') > 0);
gleich('A3 r2 schon in Kette: abgelehnt', J(R.verknuepfe(a2, [r3, r2])), { fehler: 'schon' });
gleich('A4 Bild kann kein Rahmen sein', J(R.verknuepfe(a, [r1, bi])), { fehler: 'art' });
gleich('A4 verschachtelt abgelehnt', J(R.verknuepfe(a, [s1, qId(a, 's1') + 1])), { fehler: 'verschachtelt' });
gleich('A4 nur ein Rahmen', J(R.verknuepfe(a, [r1])), { fehler: 'zwei' });
var Hk = '<body><div data-lw-kette="b:2" id="y"></div><div data-lw-kette="b:1" id="x"></div><div data-lw-kette="b:x"></div><div data-lw-kette="<b>:1"></div></body>';
var ak = Q.analysiere(Hk);
gleich('A5 Reihenfolge nach Nummer, ungültige Marken übergangen', J(R.ketten(ak)), { b: [qId(ak, 'x'), qId(ak, 'y')] });

/* ---------- Teil B: Verteilen ---------- */
var a3 = Q.analysiere(v3.src), plan = R.plan(a3);
gleich('B1 Plan: eine Kette, drei Rahmen', plan.length + ':' + plan[0].rahmen.length, '1:3');
gleich('B1 Einheiten r1 (3 Absätze), r2 und r3 leer', R.anzahlen(plan[0]), [3, 0, 0]);
gleich('B1 Trennzeichen zwischen Blöcken', plan[0].rahmen[0].sep, '\n  ');
var d1 = R.verteile(a3, plan, [[1, 1, 1]]);
pruefe('B2 verteilt: kein Fehler', typeof d1 === 'string');
pruefe('B2 r1 hat Eins, r2 Zwei, r3 Drei', /<div id="r1" data-lw-kette="k1:1">\n  <p>Eins<\/p>\n<\/div>/.test(d1) && d1.indexOf('<div id="r2" data-lw-kette="k1:2">\n  <p>Zwei</p>\n  </div>') > 0 || d1.indexOf('<div id="r2" data-lw-kette="k1:2"><p>Zwei</p>') > 0 || /id="r2"[^>]*>\s*<p>Zwei<\/p>\s*<\/div>/.test(d1));
pruefe('B2 r3: Drei', /id="r3"[^>]*>\s*<p>Drei<\/p>\s*<\/div>/.test(d1));
gleich('B2 Reihenfolge der Absätze gleich', texte(d1), texte(v3.src));
gleich('B2 Zahl der Elemente gleich', Q.analysiere(d1).el.length, a3.el.length);
rueckOk('B2', v3.src, d1);
var a4 = Q.analysiere(d1), plan4 = R.plan(a4);
gleich('B3 nach dem Verteilen gelesen', R.anzahlen(plan4[0]), [1, 1, 1]);
var d2 = R.verteile(a4, plan4, [[3, 0, 0]]);
pruefe('B3 zurück auf [3,0,0]: alle Absätze wieder in r1', /id="r1"[^>]*>\s*<p>Eins<\/p>\s*<p>Zwei<\/p>\s*<p>Drei<\/p>\s*<\/div>/.test(d2));
gleich('B3 Reihenfolge', texte(d2), texte(v3.src));
gleich('B4 gleiche Aufteilung: Quelle unverändert', sha(R.verteile(a4, plan4, [[1, 1, 1]])), sha(d1));
gleich('B5 falsche Summe abgelehnt', J(R.verteile(a4, plan4, [[1, 1]])), { fehler: 'anzahl' });
gleich('B5 Summe passt nicht', J(R.verteile(a4, plan4, [[2, 2, 0]])), { fehler: 'anzahl' });
var vt = R.verknuepfe(a, [tx, r2]), atx = Q.analysiere(vt.src);
gleich('B6 Text ohne Element: nicht verteilbar', J(R.plan(atx)).fehler, 'text');

/* ---------- Nr. 66: Text ohne Absatz, Kommentare, Listen, feste Blöcke ---------- */
var tb = R.textBloecke(atx, qId(atx, 'tx'));
pruefe('N66-1 Text ohne Absatz kommt in ein <div>, sonst nichts geändert', tb === vt.src.replace('>Text ohne Absatz</div>', '><div>Text ohne Absatz</div></div>'));
var atb = Q.analysiere(tb), ptb = R.plan(atb);
pruefe('N66-1 danach verteilbar: ein Block in tx', !R.istFehler(ptb) && JSON.stringify(R.anzahlen(ptb[0])) === '[1,0]');
rueckOk('N66-1', vt.src, tb);
var Hm = '<body><div id="m1" data-lw-kette="k:1">\n  Vorne <b>fett</b> weiter\n  <p>Absatz</p>\n  hinten\n</div><div id="m2" data-lw-kette="k:2"></div></body>';
var am = Q.analysiere(Hm), tbm = R.textBloecke(am, qId(am, 'm1'));
pruefe('N66-2 zwei Textläufe (mit Inline-Element) je ein <div>, Leerraum bleibt aussen', tbm === '<body><div id="m1" data-lw-kette="k:1">\n  <div>Vorne <b>fett</b> weiter</div>\n  <p>Absatz</p>\n  <div>hinten</div>\n</div><div id="m2" data-lw-kette="k:2"></div></body>');
var Hc = '<body><div id="c1" data-lw-kette="k:1">\n<p>A</p>\n<!-- zu B -->\n<p>B</p>\n<!-- zu C --><p>C</p>\n</div>\n<div id="c2" data-lw-kette="k:2">\n</div></body>';
var ac = Q.analysiere(Hc), pc = R.plan(ac);
pruefe('N66-3 Kommentar zwischen Blöcken: kein Fehler mehr', !R.istFehler(pc) && JSON.stringify(R.anzahlen(pc[0])) === '[3,0]');
var dc = R.verteile(ac, pc, [[1, 2]]);
pruefe('N66-3 Kommentare wandern mit ihrem Block', /id="c1"[^>]*>\n<p>A<\/p>\n<\/div>/.test(dc) && /id="c2"[^>]*>\n<!-- zu B -->\n<p>B<\/p>\n<!-- zu C --><p>C<\/p>\n<\/div>/.test(dc));
rueckOk('N66-3', Hc, dc);
var adc = Q.analysiere(dc), pdc = R.plan(adc), zur = R.verteile(adc, pdc, [[3, 0]]);
pruefe('N66-3 zurück auf [3,0]: c1 wie im Original (Kommentare an ihrem Platz), c2 leer (Leerraum wie bei jedem Verteilen)', zur.replace('\n\n</div></body>', '\n</div></body>') === Hc);
var Hl = '<body><ol id="o1" start="3">\n<li>a</li>\n<li>b</li>\n<li>c</li>\n</ol>\n<ol id="o2">\n</ol>\n<img id="im" src="x.png"><table id="ta"><tr><td>x</td></tr></table></body>';
var al = Q.analysiere(Hl), vl = R.verknuepfe(al, [qId(al, 'o1'), qId(al, 'o2')]);
pruefe('N66-4 Liste darf Rahmen sein', !R.istFehler(vl));
gleich('N66-4 Bild bleibt kein Rahmen (wie Word)', J(R.verknuepfe(al, [qId(al, 'o1'), qId(al, 'im')])), { fehler: 'art' });
gleich('N66-4 Tabelle bleibt kein Rahmen (in Word steht sie im Textfeld)', J(R.verknuepfe(al, [qId(al, 'o1'), qId(al, 'ta')])), { fehler: 'art' });
var al2 = Q.analysiere(vl.src), pl = R.plan(al2), dl = R.verteile(al2, pl, [[2, 1]]);
pruefe('N66-4 Punkt c wandert, o2 zählt weiter (start="5")', /<ol id="o2" data-lw-kette="k1:2" start="5">\n<li>c<\/li>\n<\/ol>/.test(dl) && /<ol id="o1" start="3" data-lw-kette="k1:1">\n<li>a<\/li>\n<li>b<\/li>\n<\/ol>/.test(dl));
rueckOk('N66-4', vl.src, dl);
var adl = Q.analysiere(dl), dl2 = R.verteile(adl, R.plan(adl), [[3, 0]]);
pruefe('N66-4 zurück: alle Punkte in o1, start an o2 nachgeführt', /<ol id="o1" start="3" data-lw-kette="k1:1">\n<li>a<\/li>\n<li>b<\/li>\n<li>c<\/li>\n<\/ol>/.test(dl2) && /<ol id="o2" data-lw-kette="k1:2" start="6">/.test(dl2));
var Hf = '<body><div id="f1" data-lw-kette="k:1">\n<p>A</p>\n<p id="abs" style="position:absolute">X</p>\n<p>B</p>\n</div>\n<div id="f2" data-lw-kette="k:2">\n</div></body>';
var af = Q.analysiere(Hf), qa = qId(af, 'abs'), pf = R.plan(af, null, [qa]);
pruefe('N66-5 feste Blöcke zählen nicht als Einheit', !R.istFehler(pf) && JSON.stringify(R.anzahlen(pf[0])) === '[2,0]' && JSON.stringify(pf[0].rahmen[0].fest) === JSON.stringify([qa]));
var df = R.verteile(af, pf, [[1, 1]]);
pruefe('N66-5 B wandert, der absolute Block bleibt in f1', /id="f1"[^>]*>\n<p id="abs" style="position:absolute">X<\/p>\n<p>A<\/p>\n<\/div>/.test(df) && /id="f2"[^>]*>\n<p>B<\/p>\n<\/div>/.test(df));
gleich('N66-5 Zahl der Elemente gleich', Q.analysiere(df).el.length, af.el.length);
rueckOk('N66-5', Hf, df);

/* trennen */
var t1 = R.trenne(a4, qId(a4, 'r2'));
pruefe('B7 trennen nach r2: kein Fehler', !R.istFehler(t1));
pruefe('B7 r3 verlässt die Kette (Attribut weg)', /<div id="r3">/.test(t1.src));
pruefe('B7 Drei steht am Ende von r2', /id="r2"[^>]*>\s*<p>Zwei<\/p>\s*<p>Drei<\/p>\s*<\/div>/.test(t1.src));
var at1 = Q.analysiere(t1.src); gleich('B7 Kette danach', J(R.ketten(at1)), { k1: [qId(at1, 'r1'), qId(at1, 'r2')] });
gleich('B7 Reihenfolge', texte(t1.src), texte(d1));
rueckOk('B7', d1, t1.src);
var t2 = R.trenne(at1, qId(at1, 'r2'));
gleich('B8 letzter Rahmen: vor ihm trennen, Kette mit einem Rahmen löst sich auf', J(R.ketten(Q.analysiere(t2.src))), {});
pruefe('B8 alles in r1', /id="r1">\s*<p>Eins<\/p>\s*<p>Zwei<\/p>\s*<p>Drei<\/p>\s*<\/div>/.test(t2.src));
gleich('B8 ohne Kette', J(R.trenne(a, r1)), { fehler: 'keine-kette' });

/* Seiten (haupt) */
var h1 = R.hauptEin(a);
pruefe('B9 Seiten verbunden', h1.indexOf('<section class="page" id="s1" data-lw-kette="haupt:1">') > 0 && h1.indexOf('<section class="page" id="s2" data-lw-kette="haupt:2">') > 0);
rueckOk('B9', H, h1);
var ah = Q.analysiere(h1), ph = R.plan(ah);
gleich('B9 Einheiten: ohne Kopf (band) und Schluss (end)', ph[0].rahmen.map(function (r) { return r.units.length; }), [2, 0]);
pruefe('B9 Anker der leeren Seite = .end', ph[0].rahmen[1].anker === qId(ah, 's2') + 2);
var hv = R.verteile(ah, ph, [[1, 1]]);
pruefe('B10 y wandert auf Seite 2 vor .end', /id="s2"[^>]*><div class="band">Kopf2<\/div>\n<p>y<\/p>\n<div class="end">Ende2<\/div>/.test(hv));
pruefe('B10 Seite 1 behält Kopf, x, Ende', /id="s1"[^>]*><div class="band">Kopf<\/div>\n<p>x<\/p>\n<div class="end">Ende<\/div>/.test(hv));
rueckOk('B10', h1, hv);
var aus = R.hauptAus(Q.analysiere(hv));
pruefe('B11 Textfluss aus: Marken weg, Aufteilung bleibt', aus.indexOf('data-lw-kette') < 0 && /id="s2"><div class="band">Kopf2<\/div>\n<p>y<\/p>/.test(aus));
gleich('B11 schon aus', J(R.hauptAus(a)), { fehler: 'aus' });
gleich('B11 eine Seite reicht nicht', J(R.hauptEin(Q.analysiere('<body><section class="page"><p>a</p></section></body>'))), { fehler: 'seiten' });

/* ---------- Teil C ---------- */
var L = [{ von: 'dass', nach: 'dass', ganzes_wort: true }, { von: 'teh', nach: 'the', ganzes_wort: true }, { von: 'zb', nach: 'z. B.', ganzes_wort: true }, { von: '...', nach: '…', ganzes_wort: false }];
gleich('C1 Wortliste', R.korrigiere('zb', 'Das ist ', L), 'z. B.');
gleich('C1 Gross am Satzanfang', R.korrigiere('Zb', '', L), 'Z. B.');
gleich('C1 Zeichenfolge', R.korrigiere('so...', 'x ', L), 'so…');
gleich('C1 Anführungszeichen', R.korrigiere('"Hallo"', 'x ', L), '«Hallo»');
gleich('C1 URL bleibt', R.korrigiere('http://zb.ch', 'x ', L), 'http://zb.ch');
gleich('C1 unbekannt bleibt', R.korrigiere('Haus', 'x ', L), 'Haus');
var sk = B.skript({ nonce: 'n0nce123abc', attr: 'data-lw-q-t1', rolle: 0, farbe: '' });
pruefe('C2 Rahmen-Skript mit Zusatz gültig', (function () { try { new vm.Script(sk); return true; } catch (e) { console.log(e.message); return false; } })());
pruefe('C2 Zusatz drin (pb-flussmiss, Griffe, Gummiband, Zuschnitt)', ['pb-flussmiss', 'g-drehen', 'pb-gummiband', 'pb-zugeschnitten', 'anpb-stand'].every(function (x) { return sk.indexOf(x) > 0; }));
pruefe('C2 kein «</script» und kein «<!--»', !/<\/script|<!--/i.test(sk));
pruefe('C2 korrigiere eingesetzt (kein Platzhalter)', sk.indexOf('KORRIGIERE_PLATZ') < 0);
function pr(m) { var r = B.pruefe(m, 50); return r ? J(r) : r; }
gleich('C3 pb-groesse gültig', pr({ art: 'pb-groesse', q: 3, b: 120, h: 0, dx: -20, dy: 0 }), { q: 3, b: 120, h: 0, dx: -20, dy: 0, art: 'pb-groesse' });
pruefe('C3 pb-groesse ohne Mass', pr({ art: 'pb-groesse', q: 3, b: 0, h: 0, dx: 0, dy: 0 }) === null);
pruefe('C3 pb-groesse q zu gross', pr({ art: 'pb-groesse', q: 99, b: 10, h: 0, dx: 0, dy: 0 }) === null);
pruefe('C3 pb-groesse Komma', pr({ art: 'pb-groesse', q: 3, b: 10.5, h: 0, dx: 0, dy: 0 }) === null);
gleich('C4 pb-gedreht', pr({ art: 'pb-gedreht', q: 2, grad: 15.04 }), { q: 2, grad: 15, art: 'pb-gedreht' });
pruefe('C4 pb-gedreht 360', pr({ art: 'pb-gedreht', q: 2, grad: 360 }) === null);
gleich('C5 pb-zugeschnitten', pr({ art: 'pb-zugeschnitten', q: 2, oben: 10, rechts: 0, unten: 5.5, links: 20 }), { q: 2, oben: 10, rechts: 0, unten: 5.5, links: 20, art: 'pb-zugeschnitten' });
pruefe('C5 pb-zugeschnitten 100 %', pr({ art: 'pb-zugeschnitten', q: 2, oben: 100, rechts: 0, unten: 0, links: 0 }) === null);
gleich('C5 pb-zugeschnitten leer', pr({ art: 'pb-zugeschnitten', q: 2, leer: true }), { q: 2, leer: true, art: 'pb-zugeschnitten' });
gleich('C6 pb-flussmass', pr({ art: 'pb-flussmass', nr: 4, ketten: [{ anzahl: [2, 1], uebersatz: 0 }, { fehler: 'kopie' }] }), { nr: 4, ketten: [{ anzahl: [2, 1], uebersatz: 0 }, { fehler: 'kopie' }], art: 'pb-flussmass' });
pruefe('C6 pb-flussmass mit Unsinn', pr({ art: 'pb-flussmass', nr: 4, ketten: [{ anzahl: [-1], uebersatz: 0 }] }) === null);
gleich('C7 pb-auto kürzt', pr({ art: 'pb-auto', q: 1, von: 'zb', nach: 'z. B.' }), { q: 1, von: 'zb', nach: 'z. B.', art: 'pb-auto' });
pruefe('C7 unbekannte pb-Art verworfen', pr({ art: 'pb-unbekannt' }) === null);
pruefe('C7 constructor als Art verworfen', pr({ art: 'constructor' }) === null);


/* ---------- Teil D: Messung im Rahmen (Fehler «absolut») und veraltete Messung (PB.veraltet) ---------- */
(function () {
  var rahmenSrc = ctx.LW.hoPB.rahmenQuelle;
  /* D1 (Nr. 66): pbRahmen mit gespielter Umgebung; Blöcke mit position:absolute/fixed fliessen nicht (fest), die übrigen werden gemessen */
  function messe(position, pos2) {
    var gesendet = [], hk = {};
    function kind(id, frame) { return { id: id, parentNode: frame, nextSibling: null }; }
    var frame = { id: 'f', clientHeight: 100, scrollHeight: 100, kinder: [] };
    frame.insertBefore = function (k) { frame.kinder.push(k); k.parentNode = frame; return k; };
    frame.removeChild = function (k) { frame.kinder.splice(frame.kinder.indexOf(k), 1); k.parentNode = null; return k; };
    var u1 = kind('u1', frame), u2 = kind('u2', frame); frame.kinder = [u1, u2];
    var knoten = { 1: frame, 2: u1, 3: u2 };
    var egal = function () { return egal; };
    var W = { addEventListener: egal, getComputedStyle: function (n) { return { position: n === frame ? 'relative' : n === u2 && pos2 ? pos2 : position, display: 'block', minHeight: '0px', maxHeight: 'none' }; }, pageXOffset: 0, pageYOffset: 0, innerHeight: 800 };
    var D = { addEventListener: egal, documentElement: { contains: function () { return false; }, appendChild: egal, clientWidth: 800, scrollHeight: 800 }, createElement: function () { return { style: {}, setAttribute: egal, appendChild: egal }; } };
    var api = { W: W, D: D, hk: hk, K: { attr: 'data-lw-q-t' }, sende: function (m) { gesendet.push(m); }, alle: function (q) { return knoten[q] ? [knoten[q]] : []; }, qsa: function () { return []; },
      name: function () { return 'div'; }, bearb: function () { return null; }, wahl: function () { return null; }, qVon: function () { return 0; }, eingabe: egal };
    var f = new vm.Script('(' + rahmenSrc + ')').runInContext(vm.createContext({ Math: Math, JSON: JSON, Date: Date }));
    f(api);
    hk['anpb-flussmiss']({ nr: 7, ketten: [{ name: 'k1', rahmen: [{ q: 1, units: [2, 3], anker: 0 }] }] });
    return gesendet.filter(function (m) { return m.art === 'pb-flussmass'; })[0];
  }
  var m1 = messe('absolute');
  pruefe('D1 absolut: Antwort kommt mit nr', !!m1 && m1.nr === 7);
  gleich('Nr. 66 D1 absolut: beide fest, keiner gemessen, kein Fehler', m1 && m1.ketten, [{ anzahl: [0], uebersatz: 0, fest: [2, 3] }]);
  var m2 = messe('fixed');
  gleich('Nr. 66 D1 fixed: ebenfalls fest', m2 && m2.ketten, [{ anzahl: [0], uebersatz: 0, fest: [2, 3] }]);
  var m3 = messe('static');
  gleich('Nr. 66 D1 statisch: beide gemessen, nichts fest', m3 && m3.ketten, [{ anzahl: [2], uebersatz: 0 }]);
  var m4 = messe('absolute', 'static');
  gleich('Nr. 66 D1 gemischt: u1 fest, u2 gemessen', m4 && m4.ketten, [{ anzahl: [1], uebersatz: 0, fest: [2] }]);
  pruefe('Nr. 66 D1 Meldung «absolut» gibt es nicht mehr (35p-b)', !/absolut: 'Die Blöcke dieser Seiten/.test(fs.readFileSync(path.join(P, 'src/js/35p-b-fluss-maus.js'), 'utf8')));
  pruefe('Nr. 66 D1 Prüfung der Botschaft lässt fest durch, ohne Unsinn', (function () { var pz = ctx.LW.hoBruecke.pruefeZusatz['pb-flussmass'], h = { ganz: function (x, a, b) { return x === Math.floor(x) && x >= a && x <= b; }, kurz: function (x, n) { return String(x).slice(0, n); } };
    var r = pz({ nr: 7, ketten: [{ anzahl: [1], uebersatz: 0, fest: [2] }] }, 10, h), r2 = pz({ nr: 7, ketten: [{ anzahl: [1], uebersatz: 0, fest: [99] }] }, 10, h), r3 = pz({ nr: 7, ketten: [{ anzahl: [1], uebersatz: 0, fest: 'x' }] }, 10, h);
    return !!r && JSON.stringify(r.ketten[0].fest) === '[2]' && r2 === null && r3 === null; })());

  /* D2: PB.fliesse mit still: ändert sich die Quelle während der Messung, wird nichts geschrieben und PB.veraltet gesetzt */
  function lauf(aendere, q0) {
    var C = { console: console, TextEncoder: TextEncoder, Math: Math, JSON: JSON, Date: Date, setTimeout: setTimeout, clearTimeout: clearTimeout }, an = {}, geschrieben = [], gesendet = [], toasts = [];
    C.window = C; C.addEventListener = function () {}; C.removeEventListener = function () {}; C.document = {};
    C.LW = { an: function (n, f) { (an[n] = an[n] || []).push(f); }, melde: function (n, m) { (an[n] || []).forEach(function (f) { f(m); }); } };
    var quelle = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<div id="r1" data-lw-kette="k1:1">\n<p>Eins</p>\n<p>Zwei</p>\n<p>Drei</p>\n</div>\n<div id="r2" data-lw-kette="k1:2">\n</div>\n</body></html>'
    if (q0) quelle = q0;
    vm.createContext(C);
    ['lib-neu/parse5.js', 'src/js/35b-ho-quelle.js', 'src/js/35c-ho-bruecke.js', 'src/js/35p-b-fluss-maus.js'].forEach(function (f) {
      var pp = path.join(P, f); if (!fs.existsSync(pp)) { var d = path.dirname(pp), b = path.basename(f).slice(0, 4); pp = path.join(d, fs.readdirSync(d).filter(function (x) { return x.indexOf(b) === 0; })[0]); }
      if (f.indexOf('35p-b') >= 0) {   // Teil 3 braucht Band und Original: gespielte Umgebung vor dem Laden
        var egal = function () { return egal; };
        C.LW.hoBand = { def: egal, fuehre: egal, aktiv: egal, rein: {}, mehr: [] };
        C.LW.ui = { toast: function (t) { toasts.push(t); }, frage: function () { return Promise.resolve(false); } };
        C.LW.hoOriginal = { offen: function () { return true; }, quelle: function () { return quelle; }, analyse: function () { return C.LW.hoQuelle.analysiere(quelle); }, bauart: function () { return 'C'; },
          sende: function (m) { gesendet.push(m); }, aendere: function (t, n) { geschrieben.push(n); quelle = n; return true; }, wahl: function () { return null; }, verlaufStand: function () { return { rueck: 1, vor: 0 }; }, fehlerText: String };
      }
      vm.runInContext(fs.readFileSync(pp, 'utf8'), C, { filename: path.basename(pp) });
    });
    var PBc = C.LW.hoPB, src0 = quelle, fertig = null;
    var vers = PBc.fliesse('Textfluss', quelle, { anhaengen: true, still: true, ansicht: 'struktur' }).then(function (r) { fertig = r; return r; });
    var mess = gesendet.filter(function (m) { return m.art === 'pb-flussmiss'; })[0];
    if (aendere) quelle = src0.replace('<p>Drei</p>', '<p>Drei!</p>');   // Schritt des Nutzers während der Messung
    if (mess) C.LW.melde('ho-pb-flussmass', { nr: mess.nr, ketten: [{ anzahl: [2, 1], uebersatz: 0 }] });
    return vers.then(function () { return { gemessen: !!mess, ergebnis: fertig, veraltet: !!PBc.veraltet, geschrieben: geschrieben.length, quelleDanach: quelle, src0: src0 }; });
  }
  var QT = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<div id="r1" data-lw-kette="k1:1">Nur Text</div>\n<div id="r2" data-lw-kette="k1:2">\n</div>\n</body></html>';
  var warten = [lauf(false), lauf(true), lauf(false, QT)];
  Promise.all(warten).then(function (r) {
    pruefe('D2 Messung wurde angefordert (ohne und mit Änderung)', r[0].gemessen && r[1].gemessen);
    pruefe('D2 ohne Änderung: Aufteilung wird geschrieben (2 Blöcke / 1 Block)', r[0].geschrieben === 1 && !r[0].veraltet && /<div id="r2"[^>]*>\s*<p>Drei<\/p>/.test(r[0].quelleDanach));
    pruefe('D2 Quelle während der Messung geändert: nichts geschrieben', r[1].geschrieben === 0);
    pruefe('D2 …Ergebnis false und PB.veraltet gesetzt', r[1].ergebnis === false && r[1].veraltet === true);
    pruefe('D2 …Quelle des Nutzers bleibt (Drei! noch da)', r[1].quelleDanach.indexOf('<p>Drei!</p>') > 0);
    pruefe('Nr. 66 D3 Fluss mit Text ohne Absatz: zuerst in <div> gefasst und geschrieben (ein Schritt), noch nicht gemessen', r[2].geschrieben === 1 && !r[2].gemessen && r[2].quelleDanach === QT.replace('>Nur Text</div>', '><div>Nur Text</div></div>'));
    console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
    process.exit(fehler ? 1 : 0);
  }, function (e) { console.log('FEHLER D2: ' + (e && e.stack)); process.exit(1); });
})();
