/* test-ho-p-h.js (Zweig nacht-par-h): reine Hilfen aus 35p-h-rest.js (LW.hoBand.restH), ohne Browser.
   slug, verzeichnisZiele, mitIds (nur id-Attribute dazu), mitVerzeichnis (Verzeichnis + id in einem Schritt, Rückgängig = Original),
   doppelPlan, druckText (Skript nur in der Druckkopie). Dazu: Befehle eingetragen. Aufruf: node material-bau/werkzeug/test-ho-p-h.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }

var ctx = { console: console, TextEncoder: TextEncoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {}; vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35b-ho-quelle.js'), 'utf8'), ctx);
var Q = ctx.LW.hoQuelle, BEF = {};
function tun() { return true; }
['objekt.groesse', 'objekt.abstand', 'verzeichnis.einfuegen', 'sprungkarten.einfuegen', 'tabelle.beschriftung'].forEach(function (k) { BEF[k] = { aktiv: tun, tun: tun }; });
ctx.LW.ui = { toast: function () {} };
ctx.LW.hoBand = { BEF: BEF, def: function (id, a, t, m) { BEF[id] = { aktiv: a, tun: t }; if (m) Object.keys(m).forEach(function (k) { BEF[id][k] = m[k]; }); }, rein: { vonTag: function () { return 0; }, BLOCK: [] } };
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35p-h-rest.js'), 'utf8'), ctx, { filename: '35p-h-rest.js' });
var H = ctx.LW.hoBand.restH;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }

/* H1 Befehle */
['tabelle.einfuegen', 'tabelle.werkzeug', 'objekt.groesse', 'objekt.abstand', 'verzeichnis.einfuegen', 'verzeichnis.zeigen', 'sprungkarten.einfuegen',
  'export.pdf', 'export.broschuere', 'export.pdf-doppelseiten', 'export.pdf-formular', 'export.pdf-dialog', 'app.drucken'].forEach(function (id) { pruefe('H1 eingetragen: ' + id, !!BEF[id] && typeof BEF[id].tun === 'function'); });
pruefe('H1 tabelle.werkzeug = tabelle.einfuegen', BEF['tabelle.werkzeug'] === BEF['tabelle.einfuegen']);
pruefe('H1 B.pdfImBrowser', typeof ctx.LW.hoBand.pdfImBrowser === 'function');

/* H2 slug */
var v = {};
gleich('H2 slug Umlaute', H.slug('Übung: Größe & Maß', v), 'lw-uebung-groesse-mass');
gleich('H2 slug doppelt', H.slug('Übung: Größe & Maß', v), 'lw-uebung-groesse-mass-2');
gleich('H2 slug leer', H.slug('  ', {}), 'lw-abschnitt');

/* H3 Ziele, mitIds, Verzeichnis */
var S = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<p>Start</p>\n<h1>Einleitung</h1>\n<h2 id="teil">Teil A</h2>\n<figure><img src="x.png" alt=""><figcaption>Abb. 1 Haus</figcaption></figure>\n<table><caption>Tab. 1 Zahlen</caption><tr><td>1</td></tr></table>\n<p class="beschriftung">Abb. 2 Baum</p>\n<h5>Zu tief</h5>\n</body></html>';
var a = Q.analysiere(S);
gleich('H3 Ziele inhalt', H.verzeichnisZiele(a, 'inhalt'), [qVon(a, 'h1'), qVon(a, 'h2')]);
gleich('H3 Ziele abbildungen', H.verzeichnisZiele(a, 'abbildungen'), [qVon(a, 'figcaption'), qVon(a, 'p', 1)]);
gleich('H3 Ziele tabellen', H.verzeichnisZiele(a, 'tabellen'), [qVon(a, 'caption')]);
var m = H.mitIds(a, H.verzeichnisZiele(a, 'inhalt'));
gleich('H3 mitIds: nur h1 neu', m.neu.map(function (x) { return x.id; }), ['lw-einleitung']);
var p = Q.patch(S, m.src); gleich('H3 mitIds: Unterschied nur das Attribut', { alt: p.alt, neu: p.neu }, { alt: '', neu: ' id="lw-einleitung"' });
gleich('H3 mitIds ohne Bedarf = gleiche Quelle', H.mitIds(a, [qVon(a, 'h2')]).src === S, true);
var r = H.mitVerzeichnis(a, qVon(a, 'p'), 'inhalt', 'vor');
pruefe('H3 Verzeichnis: id gesetzt und Verweis', r.src.indexOf('<h1 id="lw-einleitung">') > 0 && r.src.indexOf('<a href="#lw-einleitung">Einleitung</a>') > 0 && r.src.indexOf('<a href="#teil">Teil A</a>') > 0);
pruefe('H3 Verzeichnis vor «Start»', r.src.indexOf('</nav><p>Start</p>') > 0 || r.src.indexOf('</nav>\n<p>Start</p>') > 0 || /<\/nav>\s*<p>Start/.test(r.src));
gleich('H3 Verzeichnis: 1 neue id', r.neu, 1);
pruefe('H3 h5 nicht im Verzeichnis', r.src.indexOf('Zu tief</a>') < 0);
pruefe('H3 Rückgängig = Original (sha256)', sha(rueck(S, r.src)) === sha(S));
var r2 = H.mitVerzeichnis(a, qVon(a, 'p'), 'abbildungen', 'vor');
pruefe('H3 Abbildungsverzeichnis', /data-lw-verzeichnis="abbildungen"/.test(r2.src) && r2.src.indexOf('>Abb. 1 Haus</a>') > 0 && r2.src.indexOf('>Abb. 2 Baum</a>') > 0 && r2.neu === 2);
var r3 = H.mitVerzeichnis(a, qVon(a, 'p'), 'tabellen', 'vor');
pruefe('H3 Tabellenverzeichnis', r3.src.indexOf('<caption id="lw-tab-1-zahlen">') > 0 && r3.src.indexOf('href="#lw-tab-1-zahlen"') > 0);
pruefe('H3 Rückgängig Abb./Tab. = Original', sha(rueck(S, r2.src)) === sha(S) && sha(rueck(S, r3.src)) === sha(S));
var leer = Q.analysiere('<html><body><p>x</p></body></html>');
gleich('H3 ohne Ziele: Fehler', H.mitVerzeichnis(leer, 3, 'tabellen').fehler, 'ziele-tabellen');
var scr = Q.analysiere('<html><body><h2>Echt</h2><script>document.write("<h2>Skript</h2>")</script></body></html>');
gleich('H3 Text aus Skript zählt nicht', H.verzeichnisZiele(scr, 'inhalt').length, 1);

/* H4 Doppelseiten */
gleich('H4 doppelPlan 5', H.doppelPlan(5), [[-1, 0], [1, 2], [3, 4]]);
gleich('H4 doppelPlan 4', H.doppelPlan(4), [[-1, 0], [1, 2], [3, -1]]);
gleich('H4 doppelPlan 1', H.doppelPlan(1), [[-1, 0]]);
gleich('H4 doppelPlan 0', H.doppelPlan(0), []);

/* H5 Druckkopie */
var d = H.druckText(S, 'm1');
pruefe('H5 Skript vor </body>', /print\(\);[\s\S]*<\/script><\/body>/.test(d));
pruefe('H5 Datei sonst gleich', d.replace(/<script>addEventListener\("load"[\s\S]*?<\/script>/, '') === S);
pruefe('H5 ohne body: angehängt', H.druckText('<p>x</p>', 'm').indexOf('<p>x</p><script>') === 0);

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
