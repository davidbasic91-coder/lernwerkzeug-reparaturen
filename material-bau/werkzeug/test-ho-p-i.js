/* test-ho-p-i.js: nacht-par-i (35p-i-panels.js, 35c Brücke: taste/kz, ablage; 35d: bearbeiteVon), ohne Browser.
   A: Brücke prüft «taste» mit kz und «ablage». B: Kürzel-Karte (jedes Kürzel aus vergleich/np-i-liste.md hat einen Befehl), Kennung aus dem Tastenereignis.
   C: Kontextmenü je Art (Text, Tabelle, Bild, Rahmen, Form) und Art-Erkennung. D: Ablage: Bild, HTML, Text -> Quelle, Rückgängig = Original (sha256).
   E: Hinweise, Bereiche. F: Quelltext-Prüfungen (wunschan in 35c, bearbeiteVon in 35d/35f/35o, Reiter im Panel).
   Aufruf: node material-bau/werkzeug/test-ho-p-i.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lies(d) { return fs.readFileSync(path.join(P, 'src', 'js', d), 'utf8'); }

/* ---- A: Brücke ---- */
(function () {
  var ctx = { console: console, Date: { now: function () { return 1 } }, Math: Math, JSON: JSON }; ctx.window = ctx; ctx.addEventListener = function () {}; ctx.removeEventListener = function () {}; ctx.LW = {};
  vm.createContext(ctx); vm.runInContext(lies('35c-ho-bruecke.js'), ctx);
  var B = ctx.LW.hoBruecke;
  function p(m, n) { var r = B.pruefe(m, n || 50); return r ? JSON.parse(JSON.stringify(r)) : r; }
  gleich('A1 taste kz', p({ art: 'taste', taste: 'kz', kz: 'cs-g' }), { art: 'taste', taste: 'kz', shift: false, kz: 'cs-g' });
  gleich('A1 taste kz ohne Modifikator', p({ art: 'taste', taste: 'kz', kz: 'escape' }).kz, 'escape');
  pruefe('A1 kz mit Fremdzeichen abgelehnt', p({ art: 'taste', taste: 'kz', kz: 'x;y' }) === null);
  pruefe('A1 kz fehlt abgelehnt', p({ art: 'taste', taste: 'kz' }) === null);
  gleich('A1 alte Taste z unverändert', p({ art: 'taste', taste: 'z', shift: true }), { art: 'taste', taste: 'z', shift: true });
  var bild = 'data:image/png;base64,AAAA';
  gleich('A2 ablage Bild', p({ art: 'ablage', q: 3, typ: 'bild', name: 'a.png', daten: bild, vor: true }), { art: 'ablage', q: 3, typ: 'bild', name: 'a.png', daten: bild, vor: true });
  pruefe('A2 ablage Bild ohne data:image abgelehnt', p({ art: 'ablage', q: 3, typ: 'bild', name: 'a', daten: 'http://x/y.png' }) === null);
  pruefe('A2 ablage Bild mit data:text/html abgelehnt', p({ art: 'ablage', q: 3, typ: 'bild', name: 'a', daten: 'data:text/html,<script>' }) === null);
  pruefe('A2 ablage q 0 erlaubt', p({ art: 'ablage', q: 0, typ: 'text', name: 'a.txt', daten: 'x' }) !== null);
  pruefe('A2 ablage q ausserhalb abgelehnt', p({ art: 'ablage', q: 99, typ: 'text', name: 'a.txt', daten: 'x' }) === null);
  pruefe('A2 ablage unbekannte Art abgelehnt', p({ art: 'ablage', q: 1, typ: 'exe', name: 'a', daten: 'x' }) === null);
  pruefe('A2 ablage zu gross abgelehnt', p({ art: 'ablage', q: 1, typ: 'html', name: 'a', daten: new Array(2000002).join('x') }) === null);
})();

/* ---- Umgebung für B bis E ---- */
var ctx = { console: console, TextEncoder: TextEncoder, setTimeout: setTimeout, clearTimeout: clearTimeout }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
var regs = [], gemeldet = [], toasts = [], befehle = [], geschrieben = [];
ctx.LW = { ui: { el: function (t, a, k) { return { t: t, a: a, k: k }; }, toast: function (t) { toasts.push(t); } }, an: function (n, f) { regs.push([n, f]); } };
vm.runInContext(lies('35b-ho-quelle.js'), ctx); vm.runInContext(lies('35k-ho-einfuegen.js'), ctx); vm.runInContext(lies('35o-ho-band.js'), ctx);
var LW = ctx.LW, Q = LW.hoQuelle, Bd = LW.hoBand;
Bd.an = function () { return true; }; Bd.def = function () {}; Bd.fuehre = function (id, arg) { befehle.push([id, arg]); return true; };
Bd.aktiv = function () { return true; }; Bd.befehlsEintraege = function (l) { return l.map(function (x) { return x === 'trenner' ? x : { text: x[0], id: x[1], arg: x[2] }; }); }; Bd.wq = function () { return Bd.q0 || 0; };
Bd.schreibe = function (t, neu) { geschrieben.push([t, neu]); return typeof neu === 'string'; }; Bd.BEF = {};
LW.hoPanel = { abschnitt: function () {} }; LW.hoOriginal = { analyse: function () { return Bd.a0; }, wahl: function () { return Bd.q0 ? { q: Bd.q0 } : null; }, aendere: function (t, neu, o) { geschrieben.push([t, neu, o]); LW.hoOriginal.src = neu; return true; } };
vm.runInContext(lies('35p-i-panels.js'), ctx);
var PI = LW.hoPI, R = Bd.rein;
pruefe('Schnittstelle', !!(PI && PI.KZMAP && PI.kzVon && PI.art && PI.kontextListe && PI.ablageHtml && PI.hinweise));

/* ---- B: Kürzel ---- */
var liste = fs.readFileSync(path.join(P, 'vergleich', 'np-i-liste.md'), 'utf8');
function ev(o) { return Object.assign({ key: '', code: '', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false }, o); }
gleich('B1 ⌘X', PI.kzVon(ev({ key: 'x', metaKey: true })), 'c-x'); gleich('B1 ⇧⌘G', PI.kzVon(ev({ key: 'G', metaKey: true, shiftKey: true })), 'cs-g');
gleich('B1 ⌥⌘L (Mac: key ¬)', PI.kzVon(ev({ key: '¬', code: 'KeyL', metaKey: true, altKey: true })), 'ca-l'); gleich('B1 ⇧⌥⌘V', PI.kzVon(ev({ key: 'V', code: 'KeyV', metaKey: true, altKey: true, shiftKey: true })), 'cas-v');
gleich('B1 ⌥↑', PI.kzVon(ev({ key: 'ArrowUp', altKey: true })), 'a-arrowup'); gleich('B1 ⇧Tab', PI.kzVon(ev({ key: 'Tab', shiftKey: true })), 's-tab'); gleich('B1 Esc', PI.kzVon(ev({ key: 'Escape' })), 'escape');
gleich('B1 ⌘8', PI.kzVon(ev({ key: '8', code: 'Digit8', ctrlKey: true })), 'c-8');
var KZ_SOLL = { '⌘X': 'c-x', '⌘C': 'c-c', '⌘V': 'c-v', '⌘D': 'c-d', '⌘G': 'c-g', '⇧⌘G': 'cs-g', '⌘L': 'c-l', '⌥⌘L': 'ca-l', '⌘A': 'c-a', '⇧⌥⌘V': 'cas-v', 'Esc': 'escape', 'Tab': 'tab', '⇧Tab': 's-tab',
  'F5': 'f5', '⇧F5': 's-f5', 'F3': 'f3', '⌥⌘A': 'ca-a', '⌥↑': 'a-arrowup', '⌥↓': 'a-arrowdown', '⌥⇧↑': 'as-arrowup', '⌥⇧↓': 'as-arrowdown', '⇧⌘D': 'cs-d', '⇧⌘⌫': 'cs-backspace', '⌘8': 'c-8', 'Entf': 'delete', 'Rücktaste': 'backspace', 'Enter': 'enter', 'F2': 'f2', '⌘F': 'c-f' };
Object.keys(KZ_SOLL).forEach(function (k) { pruefe('B2 «' + k + '» steht in np-i-liste.md', liste.indexOf(k) >= 0); pruefe('B2 «' + k + '» hat einen Befehl', !!PI.KZMAP[KZ_SOLL[k]]); });
Object.keys(PI.KZMAP).forEach(function (k) { pruefe('B3 Kennung ' + k + ' passt zum Filter der Brücke', /^(c-(x|c|v|d|g|l|a|f|8)|cs-(g|d|backspace|v)|ca-(l|a|m)|cas-v|escape|tab|s-tab|f2|f3|f5|s-f5|a-arrow(up|down)|as-arrow(up|down)|delete|backspace|enter)$/.test(k)); });
PI.kuerzel('cs-g'); PI.kuerzel('c-x'); PI.kuerzel('nichts');
gleich('B4 kuerzel ruft die Befehle', befehle, [['objekt.gruppe-aufheben', undefined], ['objekt.ausschneiden', undefined]]);
var kzReg = regs.filter(function (r) { return r[0] === 'ho-kz'; })[0]; befehle.length = 0; kzReg[1]({ kz: 'f5' }); gleich('B5 Ereignis ho-kz -> schau.start', befehle, [['schau.start', undefined]]);

/* ---- C: Kontextmenü je Art ---- */
var H = '<!DOCTYPE html><html><body><section class="page"><h2>Titel</h2><p>Text <b>fett</b></p><table><tr><td>A</td><td>B</td></tr></table><img src="x.png"><div class="kasten"><p>drin</p></div><svg width="5" height="5"><rect width="5" height="5"/></svg><ul><li>eins</li></ul></section></body></html>';
var a = Q.analysiere(H); Bd.a0 = a;
function qVon(tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
gleich('C1 p = text', PI.art(a, qVon('p', 0)), 'text'); gleich('C1 td = tabelle', PI.art(a, qVon('td', 0)), 'tabelle'); gleich('C1 img = bild', PI.art(a, qVon('img')), 'bild');
gleich('C1 div = rahmen', PI.art(a, qVon('div')), 'rahmen'); gleich('C1 svg = form', PI.art(a, qVon('svg')), 'form'); gleich('C1 li = text', PI.art(a, qVon('li')), 'text');
gleich('C1 rect in svg = form', PI.art(a, qVon('rect')), 'form');   // nacht-par-i: gemessen in ls208 (path)
function ids(art) { return PI.kontextListe(art).l.filter(function (x) { return x !== 'trenner'; }).map(function (x) { return x[1]; }); }
pruefe('C2 Text: Text bearbeiten, Fett, Formatvorlage', ['taste:text-bearbeiten', 'text.fett', 'panel:formatvorlage'].every(function (i) { return ids('text').indexOf(i) >= 0; }));
pruefe('C2 Tabelle: Zeile, Spalte, Zellen verbinden, Tabelle löschen', ['tabelle.zeile-oben', 'tabelle.spalte-rechts', 'tabelle.zellen-verbinden', 'tabelle.loeschen'].every(function (i) { return ids('tabelle').indexOf(i) >= 0; }));
pruefe('C2 Bild: ersetzen, Alttext, drehen', ['bild.ersetzen', 'bild.alttext', 'ausrichten.drehen90'].every(function (i) { return ids('bild').indexOf(i) >= 0; }));
pruefe('C2 Rahmen: Anordnen, Gruppieren, Sperren', ['objekt.vorn', 'objekt.hinten', 'objekt.gruppieren', 'objekt.sperren'].every(function (i) { return ids('rahmen').indexOf(i) >= 0; }));
pruefe('C2 Form: vorn, hinten, spiegeln', ['objekt.vorn', 'objekt.hinten', 'ausrichten.drehen90'].every(function (i) { return ids('form').indexOf(i) >= 0; }));
pruefe('C2 Text hat keine Tabellenbefehle, Tabelle keine Bildbefehle', ids('text').indexOf('tabelle.loeschen') < 0 && ids('tabelle').indexOf('bild.ersetzen') < 0);
['text', 'tabelle', 'bild', 'rahmen', 'form'].forEach(function (art) { var d = PI.kontextListe(art); pruefe('C3 ' + art + ': jede Kennung ist ein Befehl des Bands oder bekannt', ids(art).every(function (i) { return /^[a-z0-9:.-]+$/.test(i); }) && !!d.titel); });
/* nacht-par-i: Anordnen wirkt auf das äusserste svg */
pruefe('C6 R.svgWurzel ist da', typeof R.svgWurzel === 'function');
if (typeof R.svgWurzel === 'function') {
  gleich('C6 rect in svg -> svg', R.svgWurzel(a, qVon('rect')), qVon('svg')); gleich('C6 svg -> svg', R.svgWurzel(a, qVon('svg')), qVon('svg')); gleich('C6 p bleibt p', R.svgWurzel(a, qVon('p', 0)), qVon('p', 0));
  var a2 = Q.analysiere('<html><body><div><svg><g><svg><rect/></svg></g></svg></div></body></html>'); var qs2 = 0; a2.el.forEach(function (n, i) { if (n.tagName === 'svg' && !qs2) qs2 = i + 1; }); var qr = 0; a2.el.forEach(function (n, i) { if (n.tagName === 'rect') qr = i + 1; });
  gleich('C6 verschachtelt -> äusserstes svg', R.svgWurzel(a2, qr), qs2);
  var ne = R.ebene(a, [R.svgWurzel(a, qVon('rect'))], 'vorn'); pruefe('C6 vorn auf svg setzt z-index am svg', typeof ne === 'string' && /<svg[^>]*z-index/.test(ne) && !/<rect[^>]*z-index/.test(ne));
}
Bd.q0 = qVon('img'); var ke = Bd.kontextEintraege(); gleich('C4 kontextEintraege Bild', [ke.art, ke.titel], ['bild', 'Bild']); pruefe('C4 liefert Einträge mit Kennung', ke.liste.some(function (x) { return x.id === 'bild.ersetzen'; }));
Bd.q0 = qVon('td'); gleich('C4 kontextEintraege Tabelle', Bd.kontextEintraege().art, 'tabelle');
var s35o = lies('35o-ho-band.js'); pruefe('C5 35o ruft B.kontextEintraege', /B\.kontextEintraege/.test(s35o));

/* ---- D: Ablage ---- */
var sha0 = sha(H), pq = qVon('p', 0);
function ablegen(m, q, vor) { geschrieben.length = 0; toasts.length = 0; var r = regs.filter(function (x) { return x[0] === 'ho-ablage'; })[0]; LW.hoOriginal.src = null; r[1](Object.assign({ q: q, vor: !!vor, name: 'x', typ: 'text', daten: '' }, m)); return geschrieben[0]; }
var g1 = ablegen({ typ: 'bild', name: 'foto.png', daten: 'data:image/png;base64,iVBORw0KGgo=' }, pq);
pruefe('D1 Bild: ein Schritt «Bild einfügen»', g1 && /Bild/.test(g1[0]) && typeof g1[1] === 'string');
pruefe('D1 Bild steht nach dem Absatz mit alt', g1 && /<\/p>\s*<img[^>]*src="data:image\/png;base64,iVBORw0KGgo="[^>]*alt="foto"/.test(g1[1]));
pruefe('D1 Rückgängig = Original (sha256)', g1 && sha(Q.wendePatch(g1[1], Q.patch(H, g1[1]), true)) === sha0);
var g2 = ablegen({ typ: 'bild', name: 'foto.png', daten: 'data:image/png;base64,iVBORw0KGgo=' }, pq, true);
pruefe('D1 Bild vor dem Absatz (obere Hälfte)', g2 && /<img[^>]*src="data:image\/png[^>]*>\s*<p>Text/.test(g2[1]));
var g3 = ablegen({ typ: 'html', name: 'a.html', daten: '<!DOCTYPE html><html><body><h3>Neu</h3><p>Eingefügt</p></body></html>' }, pq);
pruefe('D2 HTML-Datei: Inhalt von body', g3 && /<h3>Neu<\/h3>\s*<p>Eingefügt<\/p>/.test(g3[1]) && !/<body><h3/.test(g3[1].replace(H.slice(0, 40), '')) );
pruefe('D2 Rückgängig = Original', g3 && sha(Q.wendePatch(g3[1], Q.patch(H, g3[1]), true)) === sha0);
var g4 = ablegen({ typ: 'html', name: 'a.html', daten: '<p>zu <b>offen</p></div>' }, pq); pruefe('D2 kaputtes HTML: nichts geschrieben, Hinweis', !g4 && toasts.length === 1);
var g5 = ablegen({ typ: 'text', name: 'a.txt', daten: 'Erster Absatz\nzweite Zeile\n\nZweiter <Absatz> & mehr' }, pq);
pruefe('D3 Textdatei: je Absatz ein <p>, maskiert', g5 && /<p>Erster Absatz zweite Zeile<\/p>\s*<p>Zweiter &lt;Absatz&gt; &amp; mehr<\/p>/.test(g5[1]));
pruefe('D3 Rückgängig = Original', g5 && sha(Q.wendePatch(g5[1], Q.patch(H, g5[1]), true)) === sha0);
var g6 = ablegen({ typ: 'text', name: 'x.exe', daten: '' }, pq); pruefe('D4 leere Datei: Hinweis, nichts geschrieben (nacht/ablehnungen: keine Typ-/Grössengrenze mehr)', !g6 && toasts.length === 1 && /leer/.test(toasts[0]));
Bd.q0 = 0;
var g7 = ablegen({ typ: 'text', name: 'a.txt', daten: 'ohne Ziel' }, 0); pruefe('D5 ohne Ablagestelle und ohne Wahl: am Ende der ersten Seite', g7 && /ohne Ziel<\/p>\s*<\/section>/.test(g7[1]));

/* ---- E: Hinweise, Bereiche ---- */
var a2 = Q.analysiere('<html><body><section class="page"><img src="a.png"><img src="b.png" alt="ok"><a>leer</a><h2></h2><p id="x">1</p><p id="x">2</p></section></body></html>');
var hw = PI.hinweise(a2).map(function (x) { return x.art; }).sort();
gleich('E1 Hinweise', hw, ['bild-ohne-alt', 'doppelte-id', 'leere-ueberschrift', 'link-ohne-ziel']);
gleich('E2 Bereiche', PI.bereiche.map(function (b) { return b[0]; }), ['eigenschaften', 'absatz', 'formate', 'farben', 'ebenen', 'tabelle', 'bild', 'seiten', 'verlauf', 'auswahl', 'hinweise']);
pruefe('E3 elf Farben', PI.FARBEN.length === 11);

/* ---- F: Quelltext ---- */
pruefe('F1 35c: wunschan antwortet mit wunsch + gs', /m\.art === 'wunschan'[\s\S]{0,400}art: 'wunsch', q: m\.q, gs: gsVon/.test(lies('35c-ho-bruecke.js')));
pruefe('F2 35d: bearbeiteVon sendet wunschan', /O\.bearbeiteVon[\s\S]{0,500}art: 'wunschan'/.test(lies('35d-ho-ansicht.js')));
pruefe('F3 35f: Knopf und Pfad-Enter über bearbeiteQ', (lies('35f-ho-panel.js').match(/bearbeiteQ\(q\)/g) || []).length >= 2);
pruefe('F4 35o: taste:text-bearbeiten über bearbeiteVon', /bearbeiteVon \? O\(\)\.bearbeiteVon\(wq\(\)\)/.test(s35o));
pruefe('F5 35f: Reiterkopf-Haken und P.neu', /P\.kopf/.test(lies('35f-ho-panel.js')) && /P\.neu = /.test(lies('35f-ho-panel.js')));
pruefe('F6 REIHENFOLGE enthält 35p-i-panels.js', /35p-i-panels\.js/.test(fs.readFileSync(path.join(P, 'src', 'REIHENFOLGE.json'), 'utf8')));

/* nacht/ablehnungen: Ziehen und Ablegen ohne Typ- und Grössengrenze (vorher «Diese Datei lässt sich nicht einfügen … bis 8 MB … bis 2 MB») */
(function () {
  var a0 = { el: [] };
  var v = PI.ablageHtml(a0, 0, { typ: 'video', name: 'film.mp4', daten: 'data:video/mp4;base64,AAAA' });
  pruefe('AB-D1 Video eingebettet', v.html === '<video controls preload="metadata" src="data:video/mp4;base64,AAAA" title="film"></video>');
  var t = PI.ablageHtml(a0, 0, { typ: 'ton', name: 'ton.mp3', daten: 'data:audio/mpeg;base64,AAAA' });
  pruefe('AB-D2 Ton eingebettet', /^<audio controls/.test(t.html));
  var d = PI.ablageHtml(a0, 0, { typ: 'datei', name: 'Plan "A".pdf', daten: 'data:application/pdf;base64,JVBERi0=' });
  pruefe('AB-D3 andere Datei als Download-Link', d.html === '<p><a href="data:application/pdf;base64,JVBERi0=" download="Plan &quot;A&quot;.pdf">Plan "A".pdf</a></p>');
  var x = PI.ablageHtml(a0, 0, { typ: 'datei', name: 'x.xml', daten: 'data:text/xml;base64,PHg+' });
  pruefe('AB-D4 XML/HTML nie als Seite: octet-stream', /href="data:application\/octet-stream;base64,PHg\+"/.test(x.html));
  var g = PI.ablageHtml(a0, 0, { typ: 'bild', name: 'gross.png', daten: '', fehler: 'Bildformat image/tiff kann der Browser nicht anzeigen; bitte als PNG oder JPEG speichern' });
  pruefe('AB-D5 nicht anzeigbares Bild: Meldung mit Grund', /image\/tiff/.test(g.fehler));
  pruefe('AB-D6 keine Grössengrenze mehr im Rahmen (35c)', !/8 \* 1024 \* 1024/.test(lies('35c-ho-bruecke.js')) && !/8 \* 1024 \* 1024/.test(lies('35f-ho-panel.js')) && !/8 \* 1024 \* 1024/.test(lies('35k-ho-einfuegen.js')) && !/[28] \* 1024 \* 1024/.test(lies('35o-ho-band.js')));
})();
/* nacht/ablehnungen, Nr. 56 (David, Weg A): HTML mit Skript/iframe wird nach Rückfrage «Enthält Skript/iframe, trotzdem einfügen?» unverändert eingefügt;
   Abbrechen fügt nichts ein; nichts wird still entfernt. Rückgängig (Q.patch/Q.wendePatch wie 35d) = Original, sha256 gleich. */
(async function () {
  var crypto = require('crypto'); function sha(x) { return crypto.createHash('sha256').update(x, 'utf8').digest('hex'); }
  function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
  var K = LW.hoEinfuegen, fragen = [], antwort = true;
  LW.ui.frage = function (titel, text, ja) { fragen.push([titel, text, ja]); return Promise.resolve(antwort); };
  var H56 = '<!DOCTYPE html><html><head><title>t</title></head><body>\n<section class="page"><p>Eins</p></section>\n</body></html>';
  var SK = '<div class="w"><script>var x = 1 < 2 && "a";</script><iframe src="https://example.org/" title="e"></iframe><p onclick="f()">Klick</p></div>';
  var pr = K.pruefeHtml(SK);
  pruefe('N56-1 Prüfung: nur Ausführbares -> nurAktiv mit Liste', pr.ok === false && pr.nurAktiv === true && pr.aktiv.length === 3);
  pruefe('N56-1 echter HTML-Fehler bleibt Fehler (keine Rückfrage)', K.pruefeHtml('<p>a</p></div><script>x</script>').nurAktiv !== true);
  /* Weg 1: Dialog «HTML einfügen» (35k) */
  function dialogLauf(text) {
    var def = null; LW.ui.dialog = function (d) { def = d; };
    var a = Q.analysiere(H56); Bd.a0 = a; Bd.q0 = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'p') { Bd.q0 = i + 1; break; }
    LW.hoOriginal.src = null; geschrieben.length = 0;
    K.htmlDialog('nach');
    var feld = def.inhalt.k[1]; feld.value = text;
    return Promise.resolve(def.knoepfe[1].aktion());
  }
  fragen.length = 0; antwort = true;
  var zu = await dialogLauf(SK);
  gleich('N56-2 Ja: Rückfrage mit genau dem Text', fragen.map(function (f) { return f[0]; }), ['Enthält Skript/iframe, trotzdem einfügen?']);
  var neu = LW.hoOriginal.src;
  pruefe('N56-2 Ja: eingefügt, Skript, iframe und onclick unverändert (Byte-Unterschied = genau der Ausschnitt)', zu === true && typeof neu === 'string' && neu === H56.replace('<p>Eins</p>', '<p>Eins</p>\n' + SK));
  pruefe('N56-2 Ja: Rückgängig = Original (sha256)', typeof neu === 'string' && sha(rueck(H56, neu)) === sha(H56));
  fragen.length = 0; antwort = false;
  zu = await dialogLauf(SK);
  pruefe('N56-3 Abbrechen: gefragt, nichts eingefügt, Dialog bleibt offen', fragen.length === 1 && LW.hoOriginal.src === null && geschrieben.length === 0 && zu === false);
  fragen.length = 0; antwort = true;
  zu = await dialogLauf('<p>harmlos</p>');
  pruefe('N56-4 ohne Skript: keine Rückfrage, eingefügt', fragen.length === 0 && LW.hoOriginal.src === H56.replace('<p>Eins</p>', '<p>Eins</p>\n<p>harmlos</p>'));
  /* Weg 2: Ziehen und Ablegen einer HTML-Datei (35p-i): Skripte bleiben, Rückfrage */
  var ab = regs.filter(function (r) { return r[0] === 'ho-ablage'; })[0][1];
  var seite = '<html><head><title>x</title></head><body><p>Neu</p><script>machWas()</script></body></html>';
  var r1 = PI.ablageHtml(Q.analysiere(H56), 0, { typ: 'html', name: 's.html', daten: seite });
  pruefe('N56-5 Ablage: Skript wird nicht mehr still entfernt', r1.html === '<p>Neu</p><script>machWas()</script>' && !!r1.pruefung);
  var a = Q.analysiere(H56); Bd.a0 = a; LW.hoOriginal.src = null; geschrieben.length = 0; fragen.length = 0; antwort = false;
  var qp = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'p') { qp = i + 1; break; }
  await ab({ q: qp, typ: 'html', name: 's.html', daten: seite });
  pruefe('N56-6 Ablage, Abbrechen: nichts eingefügt', fragen.length === 1 && LW.hoOriginal.src === null);
  antwort = true; fragen.length = 0;
  await ab({ q: qp, typ: 'html', name: 's.html', daten: seite });
  var n2 = LW.hoOriginal.src;
  pruefe('N56-7 Ablage, Ja: mit Skript eingefügt', fragen.length === 1 && typeof n2 === 'string' && n2.indexOf('<p>Neu</p><script>machWas()</script>') > 0);
  pruefe('N56-7 Ablage, Ja: Rückgängig = Original (sha256)', typeof n2 === 'string' && sha(rueck(H56, n2)) === sha(H56));
  /* keine Stelle mehr, die Ausführbares still entfernt oder ohne Rückfrage ablehnt */
  ['35o-ho-band.js', '35p-c-vorfuehrung.js', '35p-d-werkzeug.js', '35p-i-panels.js', '35k-ho-einfuegen.js'].forEach(function (d) {
    var t = lies(d);
    pruefe('N56-8 ' + d + ': pruefeHtml-Ablehnung lässt nurAktiv durch zur Rückfrage', (t.match(/pruefeHtml\(/g) || []).length <= (t.match(/nurAktiv/g) || []).length);
  });
  pruefe('N56-8 35p-i: kein replace(<script…) mehr', !/replace\(\/<script/.test(lies('35p-i-panels.js')));
  console.log('test-ho-p-i: ' + ok + ' ok, ' + fehler + ' Fehler'); process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('FEHLER: ' + (e && e.stack || e)); process.exit(1); });
