/* test-ho-abc-welle1.js: 10 belegte Fehler im Band des Modus «Original bearbeiten» (35o-ho-band.js), Welle 1 (Zweig pruef/reparatur-1).
   Regel: Ein Knopf wirkt wie beschriftet ODER lehnt mit wahrem, sichtbarem Grund ab (Toast). Jede Änderung ist rückgängig machbar,
   nach Rückgängig ergibt die Datei die Original-Bytes (sha256). Reine Logik mit Attrappen (wie test-ho-wort.js / test-ho-band.js), ohne Browser.
   Je Fehler ein Block (F1 … F10). Aufruf: node material-bau/werkzeug/test-ho-abc-welle1.js  (Exit 1 bei Fehler) */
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
  ['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35k-ho-einfuegen', '35o-ho-band'].forEach(function (f) { vm.runInContext(lesen(f), ctx, { filename: f }); });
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
function versuche(f) { try { return f(); } catch (e) { return { ausnahme: String(e && e.message || e) }; } }

var H = '<!DOCTYPE html><html><head><title>t</title></head><body><section class="page" id="p1"><h2 id="t">Titel</h2><p id="a">Ein Wort</p><p id="b" style="margin-top:12pt;margin-left:2cm">Zwei</p></section><section class="page" id="p2"><p id="c">Drei</p></section></body></html>';
var S = umgebung(), B = S.LW.hoBand, R = B.rein;
function rein(neuesHtml) { S.laden(neuesHtml || H); }

(async function () {
  /* ===== F1 Textmarker: Menü schickt Namen (gelb, gruen, blau, rosa, orange); Befehl nimmt nur '#…' -> alle gelb ===== */
  var MK = { gelb: '#FFE066', gruen: '#A9E5A0', blau: '#A6D3F7', rosa: '#F8B3D1', orange: '#FFC078' }, ergeb = {};
  for (var name in MK) {
    rein(); textwahl(S, 'a'); await tu(S, 'text.marker', name);
    ergeb[name] = S.src;
    pruefe('F1 ' + name + ' -> ' + MK[name] + ' (ist: ' + (S.src.match(/background-color:[^";]+/) || ['nichts'])[0] + ')', S.src.indexOf('<span style="background-color:' + MK[name] + '">Ein Wort</span>') > 0);
    S.rueck(); pruefe('F1 ' + name + ': Rückgängig = Original (sha256)', sha(S.src) === sha(H));
  }
  pruefe('F1 fünf verschiedene Ergebnisse', Object.keys(ergeb).map(function (k) { return ergeb[k]; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).length === 5);
  rein(); textwahl(S, 'a'); await tu(S, 'text.marker', '#123456'); pruefe('F1 eigene Farbe #123456 bleibt', S.src.indexOf('background-color:#123456') > 0);
  rein(); textwahl(S, 'a'); await tu(S, 'text.marker', 'blau'); var mitBlau = S.src; textwahl(S, 'a'); await tu(S, 'text.marker', 'keine');
  pruefe('F1 «Marker entfernen» nimmt die Farbe wieder weg', S.src.indexOf('background-color') < 0);
  rein(); textwahl(S, 'a'); await tu(S, 'text.marker', 'blau'); textwahl(S, 'c'); await tu(S, 'text.marker');
  pruefe('F1 Hauptklick ohne Farbe = zuletzt gewählte (blau)', S.src.indexOf('<p id="c"><span style="background-color:#A6D3F7">Drei</span></p>') > 0);

  /* ===== F2 Füllfarbe, Hauptklick ohne Farbe (Farbeimer) ===== */
  var S2 = umgebung(), B2 = S2.LW.hoBand; S2.laden(H); waehle(S2, 'a');
  var r2 = await tu(S2, 'fuellung.setzen');
  pruefe('F2 ohne früher gewählte Farbe: Menü geöffnet oder Toast mit Grund (Menüs ' + S2.menus.length + ', Toasts ' + S2.toasts.length + ')', S2.menus.length + S2.toasts.length > 0);
  pruefe('F2 ohne Farbe: Datei unverändert', sha(S2.src) === sha(H));
  await tu(S2, 'fuellung.setzen', '#F8B3D1'); pruefe('F2 mit Farbe: background-color gesetzt', S2.src.indexOf('<p id="a" style="background-color:#F8B3D1">') > 0);
  waehle(S2, 'c'); await tu(S2, 'fuellung.setzen');
  pruefe('F2 Hauptklick wendet die zuletzt gewählte Füllfarbe an', S2.src.indexOf('<p id="c" style="background-color:#F8B3D1">') > 0);
  S2.rueck(); S2.rueck(); pruefe('F2 Rückgängig = Original (sha256)', sha(S2.src) === sha(H));
  S2.laden(H); waehle(S2, 'a'); await tu(S2, 'fuellung.setzen', '#F8B3D1'); await tu(S2, 'fuellung.setzen', null);
  pruefe('F2 «Keine Füllung» (null) entfernt die Füllung', sha(S2.src) === sha(H));

  /* ===== F3 «Abschnitt» = Seitenumbruch? Soll unterscheidbar sein und rückgängig machbar ===== */
  var S3 = umgebung(), B3 = S3.LW.hoBand; S3.laden(H); waehle(S3, 'c');
  await tu(S3, 'absatz.seitenumbruch'); var nurSeite = S3.src; S3.rueck();
  await tu(S3, 'absatz.abschnitt'); var abschnitt = S3.src;
  pruefe('F3 Abschnitt ist nicht dasselbe wie Seitenumbruch', abschnitt !== nurSeite);
  pruefe('F3 Abschnitt trägt Marker data-lw-abschnitt', /<p id="c"[^>]*data-lw-abschnitt/.test(abschnitt));
  pruefe('F3 Abschnitt beginnt auf neuer Seite (break-before:page)', /<p id="c"[^>]*break-before:page/.test(abschnitt));
  pruefe('F3 gedrückt-Zustand: an', B3.BEF['absatz.abschnitt'].gedrueckt && B3.BEF['absatz.abschnitt'].gedrueckt() === true);
  await tu(S3, 'absatz.abschnitt'); pruefe('F3 zweiter Klick nimmt den Abschnitt weg = Original Byte für Byte', sha(S3.src) === sha(H));
  await tu(S3, 'absatz.abschnitt'); while (S3.verlauf.length) S3.rueck(); pruefe('F3 Rückgängig bis zum Anfang = Original (sha256)', sha(S3.src) === sha(H));
  S3.laden(H); waehle(S3, 'c'); await tu(S3, 'absatz.seitenumbruch'); var mitSeite = S3.src; await tu(S3, 'absatz.abschnitt'); await tu(S3, 'absatz.abschnitt');
  pruefe('F3 war der Seitenumbruch schon da, bleibt er nach Abschnitt aus/an (Byte gleich)', sha(S3.src) === sha(mitSeite));

  /* ===== F4 «Nicht trennen» = break-after:avoid (Word: nicht vom nächsten Absatz trennen); Zeilen nicht trennen = break-inside:avoid ===== */
  var S4 = umgebung(), B4 = S4.LW.hoBand; S4.laden(H); waehle(S4, 'a');
  await tu(S4, 'absatz.zusammenhalten');
  pruefe('F4 zusammenhalten setzt break-after:avoid (ist: ' + (S4.src.match(/<p id="a"[^>]*>/) || [''])[0] + ')', /<p id="a" style="break-after:avoid">/.test(S4.src));
  pruefe('F4 zusammenhalten setzt NICHT break-inside', S4.src.indexOf('break-inside') < 0);
  pruefe('F4 gedrückt-Zustand: an', B4.BEF['absatz.zusammenhalten'].gedrueckt && B4.BEF['absatz.zusammenhalten'].gedrueckt() === true);
  await tu(S4, 'absatz.zusammenhalten'); pruefe('F4 zweiter Klick = Original Byte für Byte', sha(S4.src) === sha(H));
  await tu(S4, 'absatz.zeilen-zusammenhalten');
  pruefe('F4 «Zeilen nicht trennen» setzt break-inside:avoid', /<p id="a" style="break-inside:avoid">/.test(S4.src));
  pruefe('F4 «Zeilen nicht trennen» setzt NICHT break-after', S4.src.indexOf('break-after') < 0);
  await tu(S4, 'absatz.zeilen-zusammenhalten'); pruefe('F4 Zeilen: zweiter Klick = Original Byte für Byte', sha(S4.src) === sha(H));
  await tu(S4, 'absatz.zusammenhalten'); S4.rueck(); pruefe('F4 Rückgängig = Original (sha256)', sha(S4.src) === sha(H));

  /* ===== F5 Abstand-Zahlenfeld: 0 löscht die Angabe statt 0 zu setzen ===== */
  var S5 = umgebung(), B5 = S5.LW.hoBand; S5.laden(H); waehle(S5, 'b');
  var z5 = versuche(function () { return B5.zahl({ zahl: 'abstand-davor', label: 'Abstand davor' }); });
  await versuche(function () { return z5.schreibe(0); });
  pruefe('F5 Feld «Abstand davor» 0 -> margin-top:0pt (ist: ' + (S5.src.match(/<p id="b"[^>]*>/) || [''])[0] + ')', /<p id="b" style="margin-top:0pt;margin-left:2cm">/.test(S5.src));
  S5.rueck(); pruefe('F5 Rückgängig = Original (sha256)', sha(S5.src) === sha(H));
  var z5b = B5.zahl({ zahl: 'einzug-links' }); await versuche(function () { return z5b.schreibe(0); });
  pruefe('F5 Feld «Einzug links» 0 -> margin-left:0cm', /<p id="b" style="margin-top:12pt;margin-left:0cm">/.test(S5.src)); S5.rueck();
  await tu(S5, 'vorlage.einzug', { feld: 'links', wert: 0 });
  pruefe('F5 vorlage.einzug 0 -> margin-left:0cm (nicht gelöscht)', /<p id="b" style="margin-top:12pt;margin-left:0cm">/.test(S5.src)); S5.rueck();
  await tu(S5, 'vorlage.einzug', { feld: 'links', wert: null });
  pruefe('F5 eigener Weg zum Löschen: vorlage.einzug wert null -> Angabe weg', /<p id="b" style="margin-top:12pt">/.test(S5.src)); S5.rueck();
  await tu(S5, 'vorlage.abstand', { feld: 'davor', wert: 0 });
  pruefe('F5 vorlage.abstand 0 -> margin-top:0pt', /<p id="b" style="margin-top:0pt;margin-left:2cm">/.test(S5.src)); S5.rueck();
  await tu(S5, 'vorlage.abstand', { feld: 'davor', wert: null });
  pruefe('F5 eigener Weg zum Löschen: vorlage.abstand wert null -> Angabe weg (nicht «nullpt»)', /<p id="b" style="margin-left:2cm">/.test(S5.src)); S5.rueck();
  pruefe('F5 nach allen Schritten = Original (sha256)', sha(S5.src) === sha(H));
  var ze = versuche(function () { return [B5.zahlEingabe(''), B5.zahlEingabe('0'), B5.zahlEingabe(' 5,5 '), B5.zahlEingabe('x')]; });
  gleich('F5 Feldtext -> Wert: leer = löschen (null), 0 = 0, Komma, Unsinn = undefined', ze, [null, 0, 5.5, undefined]);

  /* ===== F6 Einfügen > «Schreibfeld mehrzeilig» (kasten) erzeugt ein Ankreuz-Kästchen ===== */
  var S6 = umgebung(), B6 = S6.LW.hoBand; S6.laden(H); waehle(S6, 'a');
  await tu(S6, 'felder.einfuegen.kasten');
  pruefe('F6 kasten fügt ein mehrzeiliges Feld ein (textarea)', S6.src.indexOf('<textarea') > 0);
  pruefe('F6 kasten fügt KEIN Ankreuz-Kästchen ein', S6.src.indexOf('type="checkbox"') < 0);
  S6.rueck(); pruefe('F6 Rückgängig = Original (sha256)', sha(S6.src) === sha(H));
  S6.laden(H); waehle(S6, 'a'); await tu(S6, 'felder.einfuegen.mehrzeilig'); var mz = S6.src; S6.laden(H); waehle(S6, 'a'); await tu(S6, 'felder.einfuegen.kasten');
  gleich('F6 kasten = mehrzeilig (gleiche Bytes)', sha(S6.src), sha(mz));

  /* ===== F7 «Sprungknopf» ist Alias auf normalen Link ===== */
  var S7 = umgebung(), B7 = S7.LW.hoBand; S7.laden(H); waehle(S7, 'a');
  pruefe('F7 Sprungknopf ist nicht mehr derselbe Befehl wie Verweis', B7.BEF['sprungknopf.einfuegen'] !== B7.BEF['verweis.einfuegen']);
  await tu(S7, 'sprungknopf.einfuegen', { ziel: '#p2', text: 'Weiter' });
  pruefe('F7 fügt einen Knopf ein: <a href="#p2" … data-lw-sprungknopf>Weiter</a> (ist: ' + (S7.src.match(/<a [^>]*>[^<]*<\/a>/) || ['nichts'])[0].slice(0, 200) + ')', /<a href="#p2"[^>]*data-lw-sprungknopf[^>]*>Weiter<\/a>/.test(S7.src));
  pruefe('F7 Knopf-Optik (display:inline-block, Hintergrund, Rundung)', /<a href="#p2"[^>]*style="(?=[^"]*display:inline-block)(?=[^"]*background:#[0-9A-Fa-f]{6})(?=[^"]*border-radius)/.test(S7.src));
  pruefe('F7 Knopf steht nach dem gewählten Absatz, nicht im Text darin', /<p id="a">Ein Wort<\/p>\s*<a href="#p2"/.test(S7.src));
  S7.rueck(); pruefe('F7 Rückgängig = Original (sha256)', sha(S7.src) === sha(H));
  await tu(S7, 'sprungknopf.einfuegen', { ziel: 'p2', text: 'Weiter' }); pruefe('F7 Ziel ohne # wird als #p2 verstanden', S7.src.indexOf('href="#p2"') > 0); S7.rueck();
  await tu(S7, 'sprungknopf.einfuegen', { ziel: 'naechste' }); pruefe('F7 Ziel «naechste» (Weiter): Link auf die nächste Seite #p2, Beschriftung «Weiter»', /<a href="#p2"[^>]*data-lw-sprungknopf[^>]*>Weiter<\/a>/.test(S7.src)); S7.rueck();
  S7.toasts.length = 0; await tu(S7, 'sprungknopf.einfuegen', { ziel: 'vorherige' }); pruefe('F7 «vorherige» auf der ersten Seite: Toast mit Grund, nichts geändert', S7.toasts.length === 1 && sha(S7.src) === sha(H));
  S7.toasts.length = 0; await tu(S7, 'sprungknopf.einfuegen', { ziel: 'gibts-nicht', text: 'X' });
  pruefe('F7 unbekanntes Ziel: Toast mit Grund, Datei unverändert', S7.toasts.length > 0 && sha(S7.src) === sha(H));
  S7.eingabeAntwort = 'Zum Titel'; S7.menus.length = 0; var lauf7 = tu(S7, 'sprungknopf.einfuegen');
  await warte(20);
  var m7 = S7.menus[0];
  pruefe('F7 ohne Angabe: Menü der Sprungziele', !!m7 && m7.eintraege.length > 0);
  if (m7) { var e7 = m7.eintraege.filter(function (x) { return x && x.text && /#t\b/.test(x.text); })[0]; if (e7) e7.aktion(); await Promise.race([lauf7, warte(40)]); await warte(20);
    pruefe('F7 Menü -> Beschriftung abgefragt -> Knopf eingefügt', /<a href="#t"[^>]*data-lw-sprungknopf[^>]*>Zum Titel<\/a>/.test(S7.src)); }

  /* ===== F8 «Verlauf» zeigt nur Toast; soll das Verlaufs-Panel öffnen ===== */
  var S8 = umgebung(), B8 = S8.LW.hoBand; S8.laden(H);
  await tu(S8, 'verlauf.zeigen');
  pruefe('F8 öffnet den Dialog «Verlauf» (Dialoge ' + S8.dialoge.length + ', Titel ' + (S8.dialoge[0] && S8.dialoge[0].titel) + ')', S8.dialoge.length === 1 && S8.dialoge[0].titel === 'Verlauf');
  pruefe('F8 kein Toast mit «Verlauf: … Schritt(e)»', !S8.toasts.some(function (t) { return /Verlauf:/.test(t); }));
  pruefe('F8 Datei unverändert', sha(S8.src) === sha(H));
  var S8b = umgebung(); S8b.laden(H); S8b.LW.hoOriginal.verlaufListe = null; S8b.toasts.length = 0;
  pruefe('F8 ohne Verlauf in der Fassung: ehrlicher Grund (nicht true)', typeof S8b.LW.hoBand.aktiv('verlauf.zeigen') === 'string');

  /* ===== F9 Zeitbilanz: Dialog sagt «leer lassen = keine», ui.eingabe verweigert leere Eingabe ===== */
  var ui2 = (function () {   // echtes ui.eingabe aus 02-ui.js, mit Attrappen für el und dialog
    var q = lesen('02-ui'), a = q.indexOf('ui.eingabe = function'), b = q.indexOf('/* ---------- Menü', a);
    var cx = { Promise: Promise }; vm.createContext(cx); cx.log = []; cx.el = function (t, at, k) { return { t: t, at: at, k: k, value: (at && at.value) || '', focus: function () { cx.log.push('focus'); } }; };
    cx.ui = { dialog: function (o) { cx.dlg = o; return o; } };
    vm.runInContext('(function(){ var el = this.el, ui = this.ui; ' + q.slice(a, b) + ' }).call(this);', cx);
    return cx;
  })();
  function eingabeTest(opt, text) {
    var c = ui2, erledigt = null; ui2.dlg = null; ui2.log.length = 0;
    var p = ui2.ui.eingabe('Zeitbilanz', 'Sollzeit', '90', 'Setzen', opt); p.then(function (v) { erledigt = { v: v }; });
    var feld = ui2.dlg.inhalt.k[1]; feld.value = text;
    var haupt = ui2.dlg.knoepfe.filter(function (k) { return k.art === 'haupt'; })[0], r = haupt.aktion();
    return Promise.resolve().then(function () { return Promise.resolve(); }).then(function () { return { r: r, erledigt: erledigt, log: ui2.log.slice() }; });
  }
  var e0 = await eingabeTest(undefined, ''); pruefe('F9 Standard (ohne Option) verweigert leere Eingabe wie bisher (Dialog bleibt offen)', e0.r === false && e0.erledigt === null);
  var e1 = await eingabeTest({ erlaubeLeer: true }, ''); pruefe('F9 mit erlaubeLeer wird leere Eingabe zu «»', e1.r !== false && e1.erledigt && e1.erledigt.v === '');
  var e2 = await eingabeTest({ erlaubeLeer: true }, ' 45 '); pruefe('F9 mit erlaubeLeer: 45 bleibt 45', e2.erledigt && e2.erledigt.v === '45');
  var S9 = umgebung(), B9 = S9.LW.hoBand;
  var H9 = H.replace('<title>t</title>', '<title>t</title><meta name="lw-soll-minuten" content="90">');
  S9.laden(H9);
  S9.LW.regeln = { zeitbilanz: function () { return { summeMin: 30, sollMin: 90, auftraege: [1], differenz: 60 }; } };
  S9.LW.medien = { hole: function () {}, speichere: function () {} };
  S9.LW.importHtml = { lies: function () { return { doc: { seiten: [1] }, bericht: {} }; }, bilderEinsetzen: function () { return Promise.resolve(); }, verteilen: function () { return Promise.resolve(); }, fertigstellen: function () {} };
  S9.eingabeAntwort = ''; await tu(S9, 'pruefregeln.zeit'); await warte(20);
  pruefe('F9 Zeitbilanz fragt mit erlaubeLeer (Eingaben ' + JSON.stringify(S9.eingaben.map(function (e) { return e.opt; })) + ')', S9.eingaben.length === 1 && S9.eingaben[0].opt && S9.eingaben[0].opt.erlaubeLeer === true);
  pruefe('F9 leere Antwort entfernt die Sollzeit (meta weg)', S9.src.indexOf('lw-soll-minuten') < 0 && S9.src.indexOf('<title>t</title></head>') > 0);
  S9.rueck(); pruefe('F9 Rückgängig = Original (sha256)', sha(S9.src) === sha(H9));

  /* ===== F10 «Links drehen» dreht rechts ===== */
  var S10 = umgebung(), B10 = S10.LW.hoBand; S10.laden(H); waehle(S10, 'a');
  await tu(S10, 'bild.drehen', { richtung: 'links' });
  pruefe('F10 Links drehen -> rotate:270deg (= -90°) (ist: ' + (S10.src.match(/<p id="a"[^>]*>/) || [''])[0] + ')', /<p id="a" style="rotate:270deg">/.test(S10.src));
  S10.rueck(); await tu(S10, 'bild.drehen', { richtung: 'rechts' });
  pruefe('F10 Rechts drehen -> rotate:90deg', /<p id="a" style="rotate:90deg">/.test(S10.src));
  await tu(S10, 'bild.drehen', { richtung: 'links' }); pruefe('F10 rechts dann links = Original Byte für Byte', sha(S10.src) === sha(H));
  S10.rueck(); S10.rueck(); pruefe('F10 Rückgängig = Original (sha256)', sha(S10.src) === sha(H));
  await tu(S10, 'bild.drehen'); pruefe('F10 ohne Angabe (alter Aufruf) dreht weiter rechts 90°', /rotate:90deg/.test(S10.src)); S10.rueck();
  await tu(S10, 'ausrichten.drehen90', 'links'); pruefe('F10 ausrichten.drehen90 «links» weiter -90°', /rotate:270deg/.test(S10.src)); S10.rueck();
  await tu(S10, 'ausrichten.drehen90', { richtung: 'links' }); pruefe('F10 ausrichten.drehen90 mit Objekt {richtung:links} -90°', /rotate:270deg/.test(S10.src));

  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('AUSNAHME im Test: ' + (e && e.stack || e)); process.exit(1); });
