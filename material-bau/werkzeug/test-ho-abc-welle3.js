/* test-ho-abc-welle3.js: Reparaturen C1/C2/C3 (Zweig pruef/reparatur-1): ein Knopf wirkt wie beschriftet ODER lehnt mit wahrem Grund ab; Rückgängig = Original-Bytes.
   Reine Logik mit Attrappen (wie test-ho-abc-welle1.js). Aufruf: node material-bau/werkzeug/test-ho-abc-welle3.js (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lesen(f) { return fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'); }

function umgebung() {
  var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet, Promise: Promise, setTimeout: function () { return 0; }, clearTimeout: function () {}, document: {} }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
  var S = { toasts: [], menus: [], dialoge: [], eingaben: [], eingabeAntwort: null, src: '', a: null, wq: 0, auswahl: null, verlauf: [], medien: {} };
  function el(t, a, k) { var o = { t: t, a: a, k: k, kinder: [], appendChild: function (c) { o.kinder.push(c); return c; } }; return o; }
  ctx.LW = {
    ui: { el: el, knopf: function (t) { return { knopf: t }; }, toast: function (t) { S.toasts.push(t); }, menu: function (x, y, e, o) { S.menus.push({ eintraege: e, titel: o && o.titel }); },
      dialog: function (o) { S.dialoge.push(o); return o; }, eingabe: function (titel, label, wert, jaText, opt) { S.eingaben.push({ titel: titel, label: label, wert: wert, opt: opt }); return Promise.resolve(S.eingabeAntwort); } },
    an: function () {}
  };
  ['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35k-ho-einfuegen', '35j-ho-css', '35o-ho-band', '35p-h-rest'].forEach(function (f) { vm.runInContext(lesen(f), ctx, { filename: f }); });
  var LW = ctx.LW;
  LW.hoOriginal = {
    offen: function () { return { titel: 'T' }; }, analyse: function () { return S.a; }, quelle: function () { return S.src; }, fehlerText: function () { return 'Fehler'; },
    wahl: function () { return S.wq ? { q: S.wq } : null; }, holeAuswahl: function () { return Promise.resolve(S.auswahl ? JSON.parse(JSON.stringify(S.auswahl)) : null); },
    aendere: function (t, neu) { S.verlauf.push(S.src); S.src = neu; S.a = LW.hoQuelle.analysiere(neu); return true; }, sende: function () {}, waehle: function () {},
    verlaufListe: function () { return { rueck: ['Schritt A'], vor: [] }; }, springe: function () { return Promise.resolve(); }
  };
  S.laden = function (html) { S.src = html; S.a = LW.hoQuelle.analysiere(html); S.verlauf = []; S.wq = 0; S.auswahl = null; S.toasts.length = 0; S.menus.length = 0; S.dialoge.length = 0; S.eingaben.length = 0; };
  S.rueck = function () { if (S.verlauf.length) { S.src = S.verlauf.pop(); S.a = LW.hoQuelle.analysiere(S.src); } };
  S.LW = LW; S.ctx = ctx;
  return S;
}
function qId(S, id) { var a = S.a; for (var i = 0; i < a.el.length; i++) if (S.LW.hoBand.rein.attr(a, i + 1, 'id') === id) return i + 1; return 0; }
function waehle(S, id) { S.wq = qId(S, id); S.auswahl = null; S.LW.hoBand.sel = null; }
function textwahl(S, id) {   // Markierung «ganzer Text» im ersten Textknoten des Elements
  var q = qId(S, id), tk = S.LW.hoQuelle.textknoten(S.a, q);
  S.wq = q; S.auswahl = { art: 'auswahl', q: q, i0: 0, o0: 0, i1: 0, o1: tk[0].wert.length, anzahl: tk.length, texte: [tk[0].wert], herk: [tk[0].g], hoff: [0] };
  S.LW.hoBand.sel = S.auswahl;
}
function warte(ms) { return new Promise(function (f) { setTimeout(f, ms); }); }
function tu(S, id, arg) {   // Antwort des Befehls; hängt er (Dialog, der nie antwortet), nach 40 ms «HAENGT»
  var r; try { r = S.LW.hoBand.fuehre(id, arg); } catch (e) { return Promise.resolve('AUSNAHME'); }
  return Promise.race([Promise.resolve(r).then(function (x) { return x; }, function () { return 'AUSNAHME'; }), warte(40).then(function () { return 'HAENGT'; })]);
}

var S = umgebung(), B = S.LW.hoBand, R = B.rein, Q = S.LW.hoQuelle;
function rein(h) { S.laden(h); }

(async function () {
  /* ===== C1 Nr. 3: hoch/tief auf ein ganzes vom Skript erzeugtes Element ===== */
  var SC = '<!DOCTYPE html><html><head><title>t</title></head><body><div id="app"></div><script>document.getElementById("app").appendChild(h("p",{},"Eins"));</script></body></html>', ELS = { sel: '#app > p:nth-of-type(1)', tag: 'p' };
  function undo(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
  var h1 = R.stilErz(Q.analysiere(SC), ELS, 'hoch', 'Hochgestellt');
  pruefe('N3 hoch am Skript-Element: Regel vertical-align:super + kleinere Schrift (ist: ' + JSON.stringify(h1) + ')', typeof h1 === 'string' && /#app > p:nth-of-type\(1\)\{vertical-align:super!important;font-size:smaller!important\}/.test(h1));
  pruefe('N3 hoch: Rückgängig = Original-Bytes', typeof h1 === 'string' && sha(undo(SC, h1)) === sha(SC));
  var h2 = typeof h1 === 'string' ? R.stilErz(Q.analysiere(h1), ELS, 'tief', 'Tiefgestellt') : null;
  pruefe('N3 danach tief: ersetzt hoch (schliessen sich aus), keine zwei vertical-align', typeof h2 === 'string' && h2.indexOf('vertical-align:sub!important') > 0 && h2.indexOf('super') < 0 && (h2.match(/vertical-align/g) || []).length === 1);
  var h3 = typeof h2 === 'string' ? R.stilErz(Q.analysiere(h2), ELS, 'tief', 'Tiefgestellt') : null;
  pruefe('N3 tief nochmals: Schalter aus, Datei = Original (Byte für Byte)', h3 === SC);
  var h4 = R.stilErz(Q.analysiere(SC), ELS, 'fett', 'Fett'), h5 = typeof h4 === 'string' ? R.stilErz(Q.analysiere(h4), ELS, 'hoch', 'Hochgestellt') : null, h6 = typeof h5 === 'string' ? R.stilErz(Q.analysiere(h5), ELS, 'hoch', 'Hochgestellt') : null;
  pruefe('N3 hoch neben Fett: Fett bleibt, hoch weg beim zweiten Mal', typeof h5 === 'string' && h5.indexOf('font-weight:700') > 0 && h5.indexOf('vertical-align:super') > 0 && typeof h6 === 'string' && h6.indexOf('font-weight:700') > 0 && h6.indexOf('vertical-align') < 0 && h6.indexOf('font-size') < 0);
  /* ===== C1 2b-1: «Verweis auf Sprungziel» in einer Datei ohne ids: Überschrift bekommt die id im selben Schritt, statt «keine Sprungziele» ===== */
  var HV = '<!DOCTYPE html><html><head><title>t</title></head><body><section class="page" id="p1"><h2>Mein Abschnitt</h2><p id="a">Ein Wort hier</p></section></body></html>';
  S.laden(HV.replace(' id="p1"', '').replace(' id="a"', '')); var vSrc = S.src; var q = 0; S.a.el.forEach(function (n, i) { if (n.tagName === 'p') q = i + 1; });
  var tk = Q.textknoten(S.a, q); S.wq = q; S.auswahl = { art: 'auswahl', q: q, i0: 0, o0: 0, i1: 0, o1: tk[0].wert.length, anzahl: 1, texte: [tk[0].wert], herk: [tk[0].g], hoff: [0] }; B.sel = S.auswahl;
  var pv = tu(S, 'verweis.einfuegen'); await warte(10);
  var mv = S.menus[S.menus.length - 1], ev = mv && mv.eintraege || [];
  pruefe('V1 ohne ids: kein Hinweis «keine Sprungziele», sondern ein Menü mit der Überschrift (Toasts: ' + JSON.stringify(S.toasts) + ')', ev.length > 0 && S.toasts.every(function (t) { return !/keine Sprungziele/.test(t); }));
  if (ev.length) { ev[0].aktion(); await pv; }
  pruefe('V1 Überschrift hat eine id, Wort verlinkt, ein Schritt (Quelle: ' + S.src.slice(S.src.indexOf('<body>')) + ')', /<h2 id="lw-mein-abschnitt">/.test(S.src) && /<a href="#lw-mein-abschnitt">Ein Wort hier<\/a>/.test(S.src) && S.verlauf.length === 1);
  S.rueck(); pruefe('V1 Rückgängig = Original-Bytes', sha(S.src) === sha(vSrc));
  /* ===== C1 2b-3: Namen mit " < > & \ { } ; werden gespeichert (maskiert), nicht abgelehnt ===== */
  var HO = '<!DOCTYPE html><html><head><title>t</title></head><body><p id="a" style="border:1px solid #333;opacity:.5">Eins</p><p id="b">Zwei</p></body></html>', NM = 'Kasten "A" <b> & C;{x}\\';
  var ao = Q.analysiere(HO), qa = 0, qb = 0; ao.el.forEach(function (n, i) { var id = R.attr(ao, i + 1, 'id'); if (id === 'a') qa = i + 1; if (id === 'b') qb = i + 1; });
  var o1 = R.objektformatNeu(ao, qa, NM);
  pruefe('N3b Name mit Sonderzeichen: Quelle statt Ablehnung (ist: ' + JSON.stringify(o1).slice(0, 80) + ')', typeof o1 === 'string');
  if (typeof o1 === 'string') {
    var ob = Q.analysiere(o1), fl = R.objektformate(ob);
    gleich('N3b Format wird mit genau diesem Namen gelesen', fl.map(function (f) { return f.name; }), [NM]);
    function qid(an, id) { var r = 0; an.el.forEach(function (n, k) { if (R.attr(an, k + 1, 'id') === id) r = k + 1; }); return r; }
    pruefe('N3b Attribut am Element ist der Name (nach dem Lesen der Quelle)', R.attr(ob, qid(ob, 'a'), 'data-lw-objektformat') === NM);
    pruefe('N3b im Stilblock kein rohes </style, keine rohe Anführung im Namen', (o1.match(/<style[^>]*objektformate[^>]*>([\s\S]*?)<\/style>/) || ['', ''])[1].indexOf('<') < 0 && o1.indexOf('</style') === o1.lastIndexOf('</style'));
    var o2 = R.objektformatAnwenden(ob, [qid(ob, 'b')], NM), ob2 = typeof o2 === 'string' ? Q.analysiere(o2) : null;
    pruefe('N3b Anwenden auf ein zweites Element', !!ob2 && R.attr(ob2, qid(ob2, 'b'), 'data-lw-objektformat') === NM);
    pruefe('N3b Rückgängig = Original-Bytes', sha(undo(HO, o1)) === sha(HO));
  }
  gleich('N3b leerer Name bleibt abgelehnt (wahrer Grund)', R.objektformatNeu(ao, qa, '   '), { fehler: 'name' });
  /* ===== C1 2b-4: Bild zuschneiden mit negativen Prozent (Rand erweitern, wie Word) ===== */
  var HB = '<!DOCTYPE html><html><head><title>t</title></head><body><p>x</p><img id="i" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="50" height="50"></body></html>', ab = Q.analysiere(HB), qi = 0; ab.el.forEach(function (n, k) { if (n.tagName === 'img') qi = k + 1; });
  var z1 = R.zuschneiden(ab, qi, { oben: '-10', rechts: '0', unten: '5', links: '-2,5' });
  pruefe('N4 negative Werte: object-view-box mit negativem inset (ist: ' + JSON.stringify(z1).slice(-90) + ')', typeof z1 === 'string' && /object-view-box:inset\(-10% 0% 5% -2\.5%\)/.test(z1));
  pruefe('N4 Rückgängig = Original-Bytes', typeof z1 === 'string' && sha(undo(HB, z1)) === sha(HB));
  gleich('N4 Lesen gibt die negativen Werte zurück', typeof z1 === 'string' ? R.zuschnittLies(Q.analysiere(z1), qi) : null, { oben: -10, rechts: 0, unten: 5, links: -2.5 });
  gleich('N4 zu stark negativ (≤ -100) bleibt abgelehnt mit Grund', R.zuschneiden(ab, qi, { oben: -100, rechts: 0, unten: 0, links: 0 }), { fehler: 'prozent' });
  gleich('N4 oben + unten ≥ 100 bleibt abgelehnt', R.zuschneiden(ab, qi, { oben: 60, rechts: 0, unten: 40, links: 0 }), { fehler: 'prozent' });
  /* ===== C1 2b-5: Tabstopps werden nach Stelle sortiert statt abgelehnt (wie Word: n-ter Tabulator geht zum n-ten Stopp) ===== */
  var HT = '<!DOCTYPE html><html><head><title>t</title></head><body><p id="p">Name</p></body></html>', at = Q.analysiere(HT), qp = 0; at.el.forEach(function (n, k) { if (n.tagName === 'p') qp = k + 1; });
  var t1 = R.tabsSetze(at, qp, [{ pos: 4, art: 'l', fuell: '' }, { pos: 9, art: 'r', fuell: '.' }], ['A', 'B', 'C']), at1 = typeof t1 === 'string' ? Q.analysiere(t1) : null;
  pruefe('N5 Ausgang: zwei Tabs gesetzt', !!at1);
  var l0 = at1 && R.tabsLies(at1, qp);
  var t2 = at1 ? R.tabsAendern(at1, qp, [{ pos: 9, art: 'l', fuell: '' }, { pos: 3, art: 'r', fuell: '.' }], []) : null;
  pruefe('N5 Stellen vertauscht (9 und 3): Quelle statt Ablehnung (ist: ' + JSON.stringify(t2).slice(0, 60) + ')', typeof t2 === 'string');
  var l2 = typeof t2 === 'string' ? R.tabsLies(Q.analysiere(t2), qp) : null;
  gleich('N5 danach nach Stelle sortiert, Ausrichtung/Füllzeichen wandern mit der Stelle', l2 && l2.tabs.map(function (t) { return [t.pos, t.art, t.fuell]; }), [[3, 'r', '.'], [9, 'l', '']]);
  gleich('N5 Textteile bleiben in ihrer Reihenfolge', l2 && l2.segs, l0 && l0.segs);
  var t3 = at1 ? R.tabVerschieben(at1, qp, 12, 0) : null, l3 = typeof t3 === 'string' ? R.tabsLies(Q.analysiere(t3), qp) : null;
  gleich('N5 Tab 1 hinter Tab 2 verschoben: sortiert', l3 && l3.tabs.map(function (t) { return t.pos; }), [9, 12]);
  pruefe('N5 Rückgängig = Original-Bytes', typeof t2 === 'string' && sha(undo(t1, t2)) === sha(t1) && typeof t3 === 'string' && sha(undo(t1, t3)) === sha(t1));
  var t4 = R.tabsAendern(at1, qp, [{ pos: 5, art: "l", fuell: "" }, { pos: 5, art: "r", fuell: "" }], []);
  pruefe('N5 gleiche Stelle bleibt abgelehnt, mit wahrem Grund «zwei Tabstopps … derselben Stelle»', t4 && t4.fehler === 'reihenfolge' && /TEXTE\.reihenfolge = '[^']*derselben Stelle/.test(lesen('35o-ho-band')));
  /* ===== C1 2b-7: Vorlage neu definieren nimmt auch das Zeichenformat des ganzen Absatzes (fett/kursiv/unterstrichen/durchgestrichen), nicht nur das style-Attribut ===== */
  var HF = '<!DOCTYPE html><html><head><style>\np { color: #333; }\n</style></head><body>\n<p id="a"><b>Ganz fett</b></p>\n<p id="b"><em><u>Kursiv und unterstrichen</u></em></p>\n<p id="c">Eins <b>teils</b> fett</p>\n<p id="d" style="color:red"><b>Rot und fett</b></p>\n<p id="e">Schlicht</p>\n</body></html>', af = Q.analysiere(HF);
  function qf(an, id) { var r = 0; an.el.forEach(function (n, k) { if (R.attr(an, k + 1, 'id') === id) r = k + 1; }); return r; }
  var f1 = R.vorlageNeuDefinieren(af, qf(af, 'a'));
  pruefe('N7 Ganz fetter Absatz: Regel p bekommt font-weight (ist: ' + JSON.stringify(f1).slice(0, 60) + ')', typeof f1 === 'string' && /p \{[^}]*font-weight: ?700/.test(f1));
  pruefe('N7 fett: Rückgängig = Original-Bytes', typeof f1 === 'string' && sha(undo(HF, f1)) === sha(HF));
  var f2 = R.vorlageNeuDefinieren(af, qf(af, 'b'));
  pruefe('N7 kursiv + unterstrichen zusammen', typeof f2 === 'string' && /font-style: ?italic/.test(f2) && /text-decoration: ?underline/.test(f2));
  gleich('N7 nur ein Teil fett: bleibt abgelehnt (nichts Durchgehendes)', R.vorlageNeuDefinieren(af, qf(af, 'c')), { fehler: 'direkt' });
  gleich('N7 ohne alles: bleibt abgelehnt', R.vorlageNeuDefinieren(af, qf(af, 'e')), { fehler: 'direkt' });
  var f4 = R.vorlageNeuDefinieren(af, qf(af, 'd'));
  pruefe('N7 style-Attribut und Zeichenformat zusammen; style-Attribut fällt weg', typeof f4 === 'string' && /color: ?red/.test(f4) && /font-weight: ?700/.test(f4) && f4.indexOf('<p id="d">') > 0);
  pruefe('N7 Hinweistext nennt auch das Zeichenformat', /TEXTE\.direkt = '[^']*Zeichenformat/.test(lesen('35o-ho-band')));
  /* ===== C1 2b-8: AutoText mit mitgelieferten Bausteinen: leere Galerie sagt nicht «keine Einträge», sondern bietet Standardbausteine an ===== */
  var HA = '<!DOCTYPE html><html><head><title>t</title></head><body><p id="a">Brief</p></body></html>';
  S.laden(HA); textwahl(S, 'a'); var tk0 = Q.textknoten(S.a, qId(S, 'a'))[0]; S.auswahl = { art: 'auswahl', q: qId(S, 'a'), i0: 0, o0: 5, i1: 0, o1: 5, anzahl: 1, texte: [tk0.wert], herk: [tk0.g], hoff: [0] }; B.sel = S.auswahl;
  pruefe('A1 Befehl ist aktiv ohne eigene Einträge (Grund: ' + JSON.stringify(B.BEF['autotext.einfuegen'].aktiv()) + ')', B.BEF['autotext.einfuegen'].aktiv() === true);
  var pa = tu(S, 'autotext.einfuegen'); await warte(10);
  var ma = S.menus[S.menus.length - 1], ea = ma && ma.eintraege || [];
  pruefe('A1 Menü mit mitgelieferten Bausteinen (' + ea.length + ' Einträge, Toasts ' + JSON.stringify(S.toasts) + ')', ea.filter(function (e) { return e && e.text; }).length >= 4);
  var ersterA = ea.filter(function (e) { return e && e.aktion; })[0];
  if (ersterA) { var vor = S.src; ersterA.aktion(); await warte(30); pruefe('A1 Wahl setzt den Baustein an der Schreibmarke ein (ein Schritt)', S.src !== vor && S.verlauf.length === 1); S.rueck(); pruefe('A1 Rückgängig = Original-Bytes', sha(S.src) === sha(HA)); }
  /* ===== C2: Sortieren bei senkrecht verbundenen Zellen: lehnt ab wie Word, sagt aber WO und WARUM (Quelle: Microsoft-Answers-Frage «how sort table containing merged cells», Word 2010: Sortieren meldet, dass es bei verbundenen Zellen nicht geht; Antwort des MVP: nur nach Trennen der Zellen) ===== */
  var HS = '<!DOCTYPE html><html><head><title>t</title></head><body><table><tr><th id="k1">Name</th><th>Wert</th></tr><tr><td id="g" rowspan="2">Gruppe</td><td>b</td></tr><tr><td>a</td></tr><tr><td>c</td><td>d</td></tr></table></body></html>';
  S.laden(HS); waehle(S, 'g'); var rs = await tu(S, 'tabelle.sortieren-auf');
  pruefe('S1 Sortieren abgelehnt, Datei unverändert (Antwort ' + JSON.stringify(rs) + ')', rs === false && sha(S.src) === sha(HS));
  var ts = S.toasts[S.toasts.length - 1] || '';
  pruefe('S1 Toast nennt Zeile 2 und Spalte 1 und die Verbindung über 2 Zeilen (Toast: ' + ts + ')', /Zeile 2/.test(ts) && /Spalte 1/.test(ts) && /2 Zeilen/.test(ts));
  pruefe('S1 Toast sagt, dass Word das auch ablehnt, und was zu tun ist (Zellen teilen)', /Word/.test(ts) && /teilen|trennen/.test(ts));
  var HS2 = HS.replace(' rowspan="2"', '').replace('<td>b</td></tr><tr><td>a</td></tr>', '<td>b</td></tr><tr><td>x</td><td>a</td></tr>');
  S.laden(HS2); waehle(S, 'g'); var rs2 = await tu(S, 'tabelle.sortieren-auf');
  pruefe('S1 Gegenprobe: ohne senkrechte Verbindung wird sortiert (ein Schritt)', rs2 === true && S.verlauf.length === 1 && S.src.indexOf('<td>c</td>') < S.src.indexOf('Gruppe') && S.src.indexOf('Gruppe') < S.src.indexOf('<td>x</td>'));
  /* ===== C1 2b-6, 2b-9, 2b-12: Tabellen wie Word ===== */
  function qidT(an, id) { var r = 0; an.el.forEach(function (n, k) { if (R.attr(an, k + 1, 'id') === id) r = k + 1; }); return r; }
  var HT1 = '<!DOCTYPE html><html><head><title>t</title></head><body><p>vor</p>\n<table><tr><td id="z">nur</td></tr></table>\n<p>nach</p></body></html>';
  var at1x = Q.analysiere(HT1), tt1 = R.tabelle(at1x, qidT(at1x, 'z'));
  var w1 = R.zeileWeg(at1x, tt1);
  pruefe('T6 letzte Zeile löschen = Tabelle löschen (wie Word) (ist: ' + JSON.stringify(w1).slice(0, 70) + ')', typeof w1 === 'string' && w1.indexOf('<table') < 0 && w1.indexOf('<p>vor</p>') >= 0 && w1.indexOf('<p>nach</p>') > 0);
  pruefe('T6 Zeile: Rückgängig = Original-Bytes', typeof w1 === 'string' && sha(undo(HT1, w1)) === sha(HT1));
  var w2 = R.spalteWeg(at1x, tt1);
  pruefe('T6 letzte Spalte löschen = Tabelle löschen (wie Word)', typeof w2 === 'string' && w2.indexOf('<table') < 0 && w2.indexOf('<p>nach</p>') > 0 && sha(undo(HT1, w2)) === sha(HT1));
  var HT2 = '<!DOCTYPE html><html><head><title>t</title></head><body><table><tr><td id="z">a</td><td>b</td></tr></table></body></html>', at2x = Q.analysiere(HT2), tt2 = R.tabelle(at2x, qidT(at2x, 'z')), w3 = R.zeileWeg(at2x, tt2);
  pruefe('T6 Zeile mit zwei Spalten, einzige Zeile: ebenfalls Tabelle weg', typeof w3 === 'string' && w3.indexOf('<table') < 0);
  var HT3 = '<!DOCTYPE html><html><head><title>t</title></head><body><table><tr><td id="z">a</td></tr><tr><td>b</td></tr></table></body></html>', at3x = Q.analysiere(HT3), tt3 = R.tabelle(at3x, qidT(at3x, 'z')), w4 = R.zeileWeg(at3x, tt3);
  pruefe('T6 Gegenprobe: bei zwei Zeilen wird nur die Zeile gelöscht', typeof w4 === 'string' && w4.indexOf('<table') > 0 && w4.indexOf('>a<') < 0 && w4.indexOf('>b<') > 0);

  /* 2b-9: Tabelle teilen schon an Zeile 1 (Kopfzeile oben, Rest unten) – wie Word, das ab der ersten Zeile teilt */
  var HT4 = '<!DOCTYPE html><html><head><title>t</title></head><body><table><tr><th id="k">Kopf</th></tr><tr><td id="d1">a</td></tr><tr><td id="d2">b</td></tr></table></body></html>', at4x = Q.analysiere(HT4);
  var tl0 = R.tabelleTeilen(at4x, R.tabelle(at4x, qidT(at4x, 'd1')));
  pruefe('T9 Teilen an der ersten Datenzeile geht (ist: ' + JSON.stringify(tl0).slice(0, 80) + ')', typeof tl0 === 'string' && (tl0.match(/<table/g) || []).length === 2);
  var tl1 = R.tabelleTeilen(at4x, R.tabelle(at4x, qidT(at4x, 'k')));
  pruefe('T9 Teilen an Zeile 1: leerer Absatz vor der Tabelle, eine Tabelle (wie Word) (ist: ' + JSON.stringify(tl1).slice(0, 90) + ')', typeof tl1 === 'string' && (tl1.match(/<table/g) || []).length === 1 && /<p>&nbsp;<\/p>\s*<table>/.test(tl1));
  pruefe('T9 Zeile 1 teilen: Rückgängig = Original-Bytes', typeof tl1 === 'string' && sha(undo(HT4, tl1)) === sha(HT4));
  pruefe('T9 erste Datenzeile teilen: Rückgängig = Original-Bytes; Kopf steht in beiden Tabellen', typeof tl0 === 'string' && sha(undo(HT4, tl0)) === sha(HT4) && (tl0.match(/Kopf/g) || []).length === 2);
  var HT4b = '<!DOCTYPE html><html><head><title>t</title></head><body><table><tr><td id="e1">a</td></tr><tr><td id="e2">b</td></tr></table></body></html>', at4b = Q.analysiere(HT4b), tl2 = R.tabelleTeilen(at4b, R.tabelle(at4b, qidT(at4b, 'e2')));
  pruefe('T9 Gegenprobe: Tabelle ohne Kopf, an Zeile 2 geteilt: zwei Tabellen', typeof tl2 === 'string' && (tl2.match(/<table/g) || []).length === 2);

  /* 2b-12: zweite Beschriftung einer Tabelle wird angehängt (als eigener Absatz mit Klasse «beschriftung», ein caption pro Tabelle ist HTML-Regel) */
  var HT5 = '<!DOCTYPE html><html><head><title>t</title></head><body><table><caption>Tabelle 1</caption><tr><td id="z">a</td></tr></table><p>danach</p></body></html>', at5x = Q.analysiere(HT5), tt5 = R.tabelle(at5x, qidT(at5x, 'z'));
  var cb = R.beschriftung(at5x, tt5, 'Tabelle 2: Nachtrag');
  pruefe('T12 zweite Beschriftung: Quelle statt «Gibt es schon» (ist: ' + JSON.stringify(cb).slice(0, 70) + ')', typeof cb === 'string' && cb.indexOf('Tabelle 2: Nachtrag') > cb.indexOf('</table>') && cb.indexOf('Tabelle 2: Nachtrag') < cb.indexOf('<p>danach</p>') && (cb.match(/<caption/g) || []).length === 1);
  pruefe('T12 Rückgängig = Original-Bytes', typeof cb === 'string' && sha(undo(HT5, cb)) === sha(HT5));
  var HT6 = '<!DOCTYPE html><html><head><title>t</title></head><body><table><tr><td id="z">a</td></tr></table></body></html>', at6x = Q.analysiere(HT6), cb1 = R.beschriftung(at6x, R.tabelle(at6x, qidT(at6x, 'z')), 'Tabelle 1');
  pruefe('T12 Gegenprobe: erste Beschriftung bleibt ein <caption>', typeof cb1 === 'string' && /<table><caption>Tabelle 1<\/caption>/.test(cb1));
  var cb2 = typeof cb === 'string' ? Q.analysiere(cb) : null, cb3 = cb2 ? R.beschriftung(cb2, R.tabelle(cb2, qidT(cb2, 'z')), 'Tabelle 3') : null;
  pruefe('T12 dritte Beschriftung ebenfalls möglich', typeof cb3 === 'string' && cb3.indexOf('Tabelle 3') > 0);
  var HZ = S.LW.hoBand.restH, cbA = cb2;
  pruefe('T12 Tabellenverzeichnis nimmt caption und die weitere Beschriftung; Abbildungsverzeichnis nimmt sie nicht', !!cbA && HZ.verzeichnisZiele(cbA, 'tabellen').length === 2 && HZ.verzeichnisZiele(cbA, 'abbildungen').length === 0);

  /* ===== C1 2a Nr. 88: Diagramm fasst so viel wie eine Tabelle (100 Zeilen, 12 Zahlenspalten, wie 30-tabellen.js), nicht nur 20 × 6 ===== */
  var DG = (function () {   // 84-diagramme.js mit Attrappen laden: nur ordne() und ausGitter() zählen
    function stub() { var f = function () { return stub(); }; return new Proxy(f, { get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return ''; }; return stub(); }, apply: function () { return stub(); }, construct: function () { return stub(); }, set: function () { return true; } }); }
    var base = { an: function () {}, funktionEcht: function () {}, ui: { el: function () { return {}; } }, editor: {}, grafik: stub(), material: null }, cx = { console: console }; cx.window = cx; cx.LW = new Proxy(base, { get: function (t, k) { return k in t ? t[k] : stub(); } }); vm.createContext(cx);
    vm.runInContext(lesen('84-diagramme'), cx, { filename: '84-diagramme' }); return base.diagramme;
  })();
  var dkat = [], dw = []; for (var di = 0; di < 90; di++) { dkat.push('k' + di); dw.push(di); }
  var dord = DG.ordne({ kategorien: dkat, reihen: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (n) { return { name: 'r' + n, werte: dw }; }) });
  gleich('D88 ordne behält 90 Zeilen und 11 Reihen (Grenze 100 × 12)', [dord.kategorien.length, dord.reihen.length], [90, 11]);
  var dgross = DG.ordne({ kategorien: Array(130).fill('x'), reihen: Array(14).fill({ name: 'r', werte: [] }) });
  gleich('D88 darüber wird weiter begrenzt (100 × 12), nicht endlos', [dgross.kategorien.length, dgross.reihen.length], [100, 12]);

  /* Nr. 88, Schaubild: 24 statt 12 Elemente, sechs statt drei Ebenen; Zeichnung bleibt endlich (keine NaN), zu dichte Arten melden einen Hinweis */
  var SB = (function () {
    function stub() { var f = function () { return stub(); }; return new Proxy(f, { get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return '#000000'; }; return stub(); }, apply: function () { return '#000000'; }, construct: function () { return stub(); }, set: function () { return true; } }); }
    var g2 = { font: '10px x', measureText: function (t) { var m = /([\d.]+)px/.exec(this.font); return { width: String(t).length * 0.55 * (m ? parseFloat(m[1]) : 10) }; } };
    var base = { an: function () {}, funktionEcht: function () {}, ui: { el: function () { return {}; } }, editor: {}, grafik: stub(), material: null, farbe: function () { return '#336699'; } }, cx = { console: console, document: { createElement: function () { return { getContext: function () { return g2; } }; } } }; cx.window = cx; cx.LW = new Proxy(base, { get: function (t, k) { return k in t ? t[k] : stub(); } }); vm.createContext(cx);
    vm.runInContext(lesen('65-schaubild'), cx, { filename: '65-schaubild' }); return base.schaubild;
  })();
  function sbZeilen(n, tief) { var z = []; for (var i = 0; i < n; i++) z.push((tief ? '  '.repeat(Math.min(i, tief)) : '') + 'Element ' + i); return z; }
  var sbAlle = ['liste', 'ablauf', 'kreislauf', 'pyramide', 'zeitstrahl', 'trichter', 'stufen', 'strahlen'].map(function (art) { var d = SB.ordne({ art: art, zeilen: sbZeilen(24) }), p = SB.plane(d, { art: 'dokument' }, 170), nan = 0; JSON.stringify(p.shapes, function (k, v) { if (typeof v === 'number' && !isFinite(v)) nan++; return v; }); return d.zeilen.length === 24 && SB.mangel(d) === '' && nan === 0 && p.H > 0; });
  pruefe('SB88 alle acht Arten fassen 24 Elemente, ohne Mangel und ohne NaN in der Zeichnung', sbAlle.every(Boolean));
  gleich('SB88 darüber: Mangel «höchstens 24 Elemente»', /höchstens 24 Elemente/.test(SB.mangel({ art: 'liste', zeilen: sbZeilen(30), v: 1 })), true);
  var dAuf = SB.ordne({ art: 'aufbau', zeilen: sbZeilen(6, 5) }), dAuf7 = SB.ordne({ art: 'aufbau', zeilen: sbZeilen(7, 6) });
  gleich('SB88 Aufbau mit sechs Ebenen geht, mit sieben nicht (wahrer Grund im Satz)', [SB.mangel(dAuf), /höchstens sechs Ebenen/.test(SB.mangel(dAuf7))], ['', true]);
//@@ENDE@@
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('AUSNAHME im Test: ' + (e && e.stack || e)); process.exit(1); });
