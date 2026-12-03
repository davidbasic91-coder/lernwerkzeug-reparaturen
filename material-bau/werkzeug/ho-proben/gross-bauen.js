/* gross-bauen.js: baut ein künstliches Lernpfad-Dossier mit 155 Seiten (ca. 5 MB) für Laufzeitmessungen des Umbruchs (Auftrag B1a).
   Aufruf: node material-bau/werkzeug/ho-proben/gross-bauen.js [Ausgabedatei]    Standard: gross-155.html neben diesem Skript.
   Quelle: aenderungen/html-original/ls208-geruest.json (37 Seiten, nur Gerüst). Seiten zyklisch; ab dem 2. Durchlauf Id-Präfix «r<n>_»
   (r1_w1, r1_w1b …), damit die Ids eindeutig bleiben und Ketten (Grundname + Buchstabe b–z) erhalten bleiben.
   Messkonvention wie material-bau/werkzeug/test-ho-umbruch.js: jedes direkte Kind der section hat data-h (px inkl. margin),
   jede section data-raum (Höhe von Oberkante Kopf bis Oberkante .faden2). Deterministisch (feste Saat), keine Zufallsquelle ausser mulberry32. */
'use strict';
var fs = require('fs'), path = require('path');
var P = path.resolve(__dirname, '..', '..', '..');
var AUS = process.argv[2] || path.join(__dirname, 'gross-155.html');
var ZIEL_SEITEN = 155, ZIEL_BYTES = 5.0 * 1024 * 1024, SAAT = 155;
var G = JSON.parse(fs.readFileSync(path.join(P, 'aenderungen/html-original/ls208-geruest.json'), 'utf8'));

/* ---------- Zufall und Blindtext ---------- */
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var R;
function zahl(a, b) { return a + Math.floor(R() * (b - a + 1)); }
function wahl(l) { return l[Math.floor(R() * l.length)]; }
var WORTE = ('Wasser Quelle Bach Fluss See Meer Regen Wolke Dampf Eis Schnee Grundwasser Leitung Hahn Pumpe Brunnen Kläranlage Haushalt Garten Landwirtschaft Industrie ' +
  'Kreislauf Verdunstung Niederschlag Versickerung Speicher Stausee Turbine Energie Strom Wärme Kälte Druck Menge Liter Kubikmeter Verbrauch Sparen Messen Schätzen Vergleichen ' +
  'Lernende Gruppe Klasse Aufgabe Auftrag Ergebnis Beobachtung Vermutung Begründung Beispiel Tabelle Skizze Notiz Frage Antwort Hinweis Tipp Zeit Minute Woche Tag Monat Jahr ' +
  'Schule Zimmer Tisch Heft Blatt Stift Lineal Waage Becher Glas Flasche Eimer Schlauch Messbecher Thermometer Uhr Zahl Wert Mittelwert Summe Differenz Prozent Anteil ' +
  'Natur Umwelt Pflanze Tier Mensch Körper Durst Trinken Essen Hygiene Gesundheit Sicherheit Verantwortung Entscheidung Meinung Diskussion Präsentation Plakat Bericht Lösung ' +
  'sauber klar trüb kalt warm heiss nass trocken knapp reichlich wichtig nützlich schwierig einfach genau ungefähr täglich jährlich regelmässig gemeinsam leise sorgfältig ' +
  'beobachten notieren erklären vergleichen berechnen zeichnen ausfüllen ergänzen begründen sammeln prüfen messen ordnen lesen schreiben besprechen vorstellen untersuchen').split(' ');
var FUELL = ['und', 'oder', 'aber', 'weil', 'wenn', 'dann', 'auch', 'sehr', 'oft', 'immer', 'meistens', 'zuerst', 'danach', 'dabei', 'darum', 'ausserdem', 'jedoch', 'denn', 'mit', 'ohne', 'für', 'bei', 'nach', 'vor', 'in', 'auf', 'aus', 'von', 'zu', 'der', 'die', 'das', 'den', 'dem', 'ein', 'eine', 'einer', 'jede', 'viele', 'manche', 'alle', 'kein', 'nicht', 'wird', 'ist', 'sind', 'kann', 'muss', 'soll', 'hat', 'haben', 'bleibt', 'zeigt', 'braucht'];
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
var ctx = { seitenNr: 1, ids: [] };   // wird je Seite gesetzt
function satz() {
  var n = zahl(7, 16), w = [], i;
  for (i = 0; i < n; i++) {
    var x = R() < 0.45 ? wahl(WORTE) : wahl(FUELL);
    if (i > 0 && i < n - 2 && R() < 0.08) x += ',';
    w.push(x);
  }
  var t = cap(w.join(' ')).replace(/,,/g, ',');
  /* Inline-Auszeichnung und Seitenverweise */
  var r = R();
  if (r < 0.18) t = t.replace(/ (\S+) (\S+)/, function (m, a, b) { return ' <b>' + a + ' ' + b + '</b>'; });
  else if (r < 0.32) t = t.replace(/ (\S+) /, function (m, a) { return ' <i>' + a + '</i> '; });
  else if (r < 0.42) t = t.replace(/ (\S+) (\S+)/, function (m, a, b) { return ' <span class="hl">' + a + ' ' + b + '</span>'; });
  else if (r < 0.50) t = t.replace(/ (\S+) /, function (m, a) { return ' <a href="#' + wahl(ctx.ids) + '">' + a + '</a> '; });
  else if (r < 0.54) t = t.replace(/ (\S+) /, function (m, a) { return ' ' + a + '<sup>' + zahl(1, 9) + '</sup> '; });
  var v = R();
  if (v < 0.07) t += ' (vgl. S. ' + zahl(1, ZIEL_SEITEN) + ')';
  else if (v < 0.11) t += ' Siehe Seite ' + zahl(1, ZIEL_SEITEN) + '.';
  else if (v < 0.14) t += ' (S.&nbsp;' + zahl(1, ZIEL_SEITEN) + ')';
  else if (v < 0.16) t += ' Mehr dazu auf S. ' + zahl(1, ZIEL_SEITEN) + ' und Seite ' + zahl(1, ZIEL_SEITEN) + '.';
  else if (v < 0.17) t += ' Wie 5 &lt; 7 &amp; 7 &gt; 5 zeigt, hilft ein Vergleich.';
  return t.replace(/([^.)>])$/, '$1.');
}
function saetze(n) { var s = []; for (var i = 0; i < n; i++) s.push(satz()); return s.join(' '); }
function titel(n) { var w = []; for (var i = 0; i < (n || zahl(2, 5)); i++) w.push(cap(wahl(WORTE))); return w.join(' '); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

/* ---------- Bausteine ---------- */
var D = 1;   // Dichte (Skala für Textmenge), wird so gewählt, dass die Datei ca. 5 MB gross wird
var zaehl = { felder: 0, tabellen: 0 };
function n(a, b) { return Math.max(1, Math.round(zahl(a, b) * D)); }
function absatz(a, b, kl) { return '<p' + (kl ? ' class="' + kl + '"' : '') + '>' + saetze(n(a, b)) + '</p>'; }
var fnr = 0;
function feld(art, extra) {
  zaehl.felder++; fnr++;
  var nm = 'f' + ctx.seitenNr + '-' + fnr;
  if (art === 'ta') return '<textarea class="feld" data-feld="' + nm + '" rows="' + zahl(3, 8) + '" placeholder="Antwort hier eintragen"></textarea>';
  return '<input type="text" class="feld" data-feld="' + nm + '" value="" maxlength="80"' + (extra || '') + '>';
}
function lis(a, b, mitFeld) {
  var li = [], k = n(a, b);
  for (var i = 0; i < k; i++) li.push('<li>' + saetze(zahl(1, 2)) + (mitFeld && R() < 0.4 ? ' ' + feld('in') : '') + '</li>');
  return li.join('');
}
function liste(tag, kl, a, b, mitFeld) { return '<' + tag + (kl ? ' class="' + kl + '"' : '') + '>' + lis(a, b, mitFeld) + '</' + tag + '>'; }
function tabelle(kl, zeilen, spalten, mitFelder) {
  zaehl.tabellen++;
  var h = '<tr>', r, c;
  for (c = 0; c < spalten; c++) h += '<th>' + titel(zahl(1, 2)) + '</th>';
  h += '</tr>';
  var rows = [];
  for (r = 0; r < zeilen; r++) {
    var tr = '<tr>';
    for (c = 0; c < spalten; c++) tr += '<td>' + (mitFelder && c > 0 ? feld('in') : (R() < 0.5 ? saetze(1) : cap(wahl(WORTE)) + ' ' + zahl(1, 999))) + '</td>';
    rows.push(tr + '</tr>');
  }
  return '<table class="' + kl + '"><thead>' + h + '</thead><tbody>' + rows.join('') + '</tbody></table>';
}
function svgKarte(k) {
  var s = '<svg viewBox="0 0 400 260" width="400" height="260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Skizze">', i;
  for (i = 0; i < k; i++) {
    var x = zahl(0, 380), y = zahl(0, 240);
    s += '<path d="M' + x + ' ' + y + ' l' + zahl(5, 40) + ' ' + zahl(-20, 20) + ' l' + zahl(-20, 20) + ' ' + zahl(5, 40) + ' z" fill="#' + (0x4a90d9 + i * 977 & 0xffffff).toString(16).padStart(6, '0') + '" stroke="#235" stroke-width="1"/>';
    if (i % 5 === 0) s += '<text x="' + x + '" y="' + y + '" font-size="10">' + cap(wahl(WORTE)) + '</text>';
  }
  return s + '</svg>';
}
function bildSrc() {
  var c = (zahl(0x555555, 0xdddddd)).toString(16);
  return 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27120%27 height=%2780%27%3E%3Crect width=%27120%27 height=%2780%27 fill=%27%23' + c + '%27/%3E%3C/svg%3E';
}
function plVerzeichnis(k) {
  var e = [];
  for (var i = 0; i < k; i++) {
    var nr = zahl(1, ZIEL_SEITEN), id = wahl(ctx.ids);
    e.push('<li><span class="t">' + titel() + '</span> <a class="pl" href="#' + id + '">' + nr + '</a></li>');
  }
  return '<ul class="tocl">' + e.join('') + '</ul>';
}

/* Ein direktes Kind der section; k = { tag, klassen }, s = Seitenkontext. Liefert { html (ohne data-h), felder } */
function kind(k, s) {
  var f00 = zaehl.felder, x = kind0(k, s);
  x.felder = zaehl.felder - f00; return x;
}
function kind0(k, s) {
  var t = k.tag, kl = (k.klassen || []), c = kl.join(' '), f0 = zaehl.felder, h;
  function tagOpen(extra) { return '<' + t + (c ? ' class="' + c + '"' : '') + (extra || ''); }
  if (t === 'img') {
    return { tag: t, open: tagOpen(' src="' + bildSrc() + '" alt="' + esc(titel()) + '" width="' + zahl(80, 600) + '" height="' + zahl(60, 300) + '"'), inner: null };
  }
  if (kl.indexOf('thumbs') >= 0) {
    var a = [], i;
    for (i = -4; i <= 4; i++) { var j = s.nr + i; if (j >= 1 && j <= ZIEL_SEITEN) a.push('<a href="#' + ctx.alleIds[j - 1] + '">' + j + '</a>'); }
    return { tag: t, open: tagOpen(), inner: a.join('') + '<span>Daumen</span>' };
  }
  if (kl.indexOf('faden2') >= 0) return { tag: t, open: tagOpen(), inner: '<i style="width:' + zahl(5, 95) + '%"></i><span>Faden</span>' };
  if (kl.indexOf('kopf') >= 0 || kl.indexOf('band') >= 0) {
    return { tag: t, open: tagOpen(), inner: '<span class="ref">LS 1.05 · ' + titel(2) + '</span> <span class="fz">Seite ' + s.kettePos + ' von ' + s.ketteN + '</span>' };
  }
  if (t === 'h1' || t === 'h2' || t === 'h3') return { tag: t, open: tagOpen(), inner: titel() };
  if (t === 'p') return { tag: t, open: tagOpen(), inner: kl.indexOf('ww-cap') >= 0 ? 'Tabelle ' + zahl(1, 99) + ': ' + saetze(1) : saetze(n(2, 7)) };
  if (t === 'ul' || t === 'ol') return { tag: t, open: tagOpen(), inner: lis(4, 9, kl.indexOf('steps') >= 0) };
  if (t === 'table') {
    var fill = kl.indexOf('fill') >= 0, tb = tabelle(c, n(5, 14), zahl(3, 5), fill);
    return { tag: t, open: tagOpen(), inner: tb.replace(/^<table[^>]*>|<\/table>$/g, '') };
  }
  /* div-Varianten */
  var inner = '';
  if (kl.indexOf('toc') >= 0) inner = plVerzeichnis(Math.round(155 * 0.9 * Math.min(1, D)));
  else if (kl.indexOf('tocleg') >= 0 || kl.indexOf('legend') >= 0) inner = '<ul>' + ['Wissen', 'Anwenden', 'Lösen', 'Vertiefen'].map(function (x) { return '<li><b>' + x + '</b> ' + saetze(1) + '</li>'; }).join('') + '</ul>';
  else if (kl.indexOf('map') >= 0) inner = svgKarte(Math.round(160 * D));
  else if (kl.indexOf('notes') >= 0) { inner = '<label>' + saetze(1) + '</label>'; for (var q = 0, m = n(2, 4); q < m; q++) inner += '<div class="zeile">' + saetze(1) + ' ' + feld('ta') + '</div>'; inner += feld('in'); }
  else if (kl.indexOf('ww-tiles') >= 0) { var tl = []; for (var u = 0, mu = zahl(3, 6); u < mu; u++) tl.push('<div class="tile"><b>' + titel(2) + '</b>' + absatz(2, 4) + '</div>'); inner = tl.join(''); }
  else if (kl.indexOf('ww-cmp') >= 0) inner = '<div class="l"><h4>' + titel(2) + '</h4>' + absatz(3, 6) + '</div><div class="r"><h4>' + titel(2) + '</h4>' + absatz(3, 6) + '</div>';
  else if (kl.indexOf('thsrc') >= 0) inner = 'Quelle: ' + titel(3) + ', S. ' + zahl(10, 300) + ' · ' + saetze(1);
  else if (kl.indexOf('thfoot') >= 0) inner = saetze(1);
  else if (kl.indexOf('lit') >= 0) inner = liste('ul', '', 8, 16);
  else if (kl.indexOf('lzbar') >= 0) inner = '<span class="lz">LZ ' + zahl(1, 40) + '</span> ' + saetze(1);
  else if (kl.indexOf('lzlist') >= 0) inner = liste('ul', '', 6, 12, true);
  else if (kl.indexOf('scale') >= 0) { var sc = []; for (var z = 1; z <= 10; z++) sc.push('<span class="st">' + z + '</span>'); inner = sc.join('') + feld('in'); }
  else if (kl.indexOf('flow4') >= 0 || kl.indexOf('agenda') >= 0 || kl.indexOf('nachgrid') >= 0 || kl.indexOf('grid3c') >= 0) { var fl = []; for (var y = 0, my = zahl(4, 8); y < my; y++) fl.push('<div class="step"><b>' + (y + 1) + '</b> ' + absatz(1, 3) + '</div>'); inner = fl.join(''); }
  else if (kl.indexOf('opener') >= 0 || kl.indexOf('intro') >= 0 || kl.indexOf('aintro') >= 0 || kl.indexOf('story') >= 0 || kl.indexOf('story-h') >= 0 || kl.indexOf('qa') >= 0) inner = absatz(3, 7) + absatz(2, 5) + (kl.indexOf('qa') >= 0 ? feld('ta') : '');
  else inner = absatz(2, 5) + (R() < 0.5 ? absatz(1, 3) : '');
  return { tag: t, open: tagOpen(), inner: inner };
}

/* ---------- Seiten ---------- */
function bauen() {
  R = mulberry(SAAT); fnr = 0; zaehl = { felder: 0, tabellen: 0 };
  var seiten = [], i, g, c;
  for (i = 0; i < ZIEL_SEITEN; i++) {
    g = G.seiten[i % G.seiten.length]; c = Math.floor(i / G.seiten.length);
    seiten.push({ nr: i + 1, g: g, id: (c ? 'r' + c + '_' : '') + g.id });
  }
  ctx.alleIds = seiten.map(function (s) { return s.id; }); ctx.ids = ctx.alleIds;
  /* Ketten (wie U.ketten): Seite mit faden2, danach angrenzende Seiten mit Id = Grundname + 1 Buchstabe b–z */
  var akt = null, ketten = [];
  seiten.forEach(function (s) {
    s.faden = s.g.kinder.some(function (k) { return (k.klassen || []).indexOf('faden2') >= 0; });
    if (!s.faden) { akt = null; s.kette = { s: [s] }; s.kette.s = [s]; ketten.push(s.kette); return; }
    if (akt && s.id.length === akt.grund.length + 1 && s.id.indexOf(akt.grund) === 0 && /[b-z]/.test(s.id.charAt(akt.grund.length))) { akt.s.push(s); s.kette = akt; }
    else { akt = { grund: s.id, s: [s] }; s.kette = akt; ketten.push(akt); }
  });
  var teile = [], lz = 0;
  seiten.forEach(function (s) {
    ctx.seitenNr = s.nr; fnr = 0;
    s.kettePos = s.faden ? s.kette.s.indexOf(s) + 1 : 1; s.ketteN = s.faden ? s.kette.s.length : 1;
    var kids = s.g.kinder.map(function (k) { var x = kind(k, s); x.k = k; x.fest = (k.klassen || []).some(function (z) { return z === 'thumbs' || z === 'faden2'; }); return x; });
    /* Höhen: Rohgewicht nach Textmenge, dann auf eine Seitenhöhe (930–1040 px) skaliert; Kopf-/Fusszeilen fest 0 */
    var gew = kids.map(function (x) { if (x.fest) return 0; var len = (x.inner || '').replace(/<[^>]*>/g, '').length; return 18 + Math.min(len / 5.5, 420) * (x.tag === 'img' ? 0.2 : 1); });
    var tot = 0; gew.forEach(function (w) { tot += w; });
    var ziel = zahl(930, 1040), fak = ziel / tot, hs = gew.map(function (w) { return w ? Math.max(6, Math.round(w * fak)) : 0; });
    var sum = 0; hs.forEach(function (h) { sum += h; });
    var slack = R() < 0.4 ? zahl(4, 30) : zahl(100, 320);
    var attrs = '';
    (s.g.attribute || []).forEach(function (a) {
      if (a === 'data-baustein') attrs += ' data-baustein="' + (s.g.klassen.indexOf('cover') >= 0 ? 'cover' : /^w|^v|glossar|lit|nach/.test(s.g.id) ? 'wi' : 'an') + '"';
      else if (a === 'data-lz') attrs += ' data-lz="lz' + (++lz) + '"';
      else if (a === 'style') attrs += ' style="--seite:' + s.nr + ';--farbe:#' + (zahl(0x2255aa, 0xaaddff)).toString(16) + '"';
      else attrs += ' ' + a + '=""';
    });
    var body = kids.map(function (x, j) {
      var h = x.open + ' data-h="' + hs[j] + '"' + (x.felder ? ' data-felder="' + x.felder + '"' : '');
      if (x.inner === null) return h + '>';
      return h + '>' + x.inner + '</' + x.tag + '>';
    });
    teile.push('<section class="' + s.g.klassen.join(' ') + '" id="' + s.id + '" data-raum="' + (sum + slack) + '"' + attrs + '>\n  ' + body.join('\n  ') + '\n</section>');
  });
  return teile;
}

function stilBlock() {
  var r = mulberry(SAAT + 1), s = ['.page{width:210mm;min-height:297mm;position:relative;box-sizing:border-box;padding:12mm 14mm 16mm 16mm;page-break-after:always;font:10.5pt/1.4 "Century Gothic",sans-serif}',
    '.faden2{position:absolute;left:8mm;top:0;bottom:0}.thumbs{position:absolute;right:4mm;top:3mm}.band{display:flex;justify-content:space-between}',
    'p.ww-p::before{content:"» "}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:2px 4px}textarea.feld{width:100%}'];
  var farbe = ['#1b5e8a', '#2f8f5b', '#b0402f', '#6a4c93', '#555', '#c28a00'], teile = ['.ww-p', '.kq', '.notes', '.tile', 'h3', 'li', 'td', '.band', '.step', '.lzbar'];
  for (var i = 0; i < 2600; i++) {
    s.push('.x' + i.toString(36) + ' ' + teile[Math.floor(r() * teile.length)] + '{margin:' + Math.floor(r() * 12) + 'px ' + Math.floor(r() * 20) + 'px;color:' + farbe[Math.floor(r() * farbe.length)] + ';border-left:' + Math.floor(r() * 4) + 'px solid ' + farbe[Math.floor(r() * farbe.length)] + ';font-size:' + (8 + Math.floor(r() * 6)) + 'pt}');
  }
  return s.join('\n');
}

/* Dichte so wählen, dass die Datei ZIEL_BYTES gross wird (feste Zahl Annäherungen, deterministisch) */
var html, byteN, versuch;
function seiteZuHtml() {
  var teile = bauen();
  return '<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><title>LS 1.05 Gross (künstlich, 155 Seiten)</title><style>\n' + stilBlock() + '\n</style></head>\n<body>\n' + teile.join('\n') +
    '\n<script>var s = "<section class=page id=fake>"; var info = {seiten:' + ZIEL_SEITEN + '};</script>\n</body></html>\n';
}
for (versuch = 0; versuch < 6; versuch++) {
  html = seiteZuHtml(); byteN = Buffer.byteLength(html, 'utf8');
  if (Math.abs(byteN - ZIEL_BYTES) / ZIEL_BYTES < 0.02) break;
  D = D * Math.pow(ZIEL_BYTES / byteN, 0.95);
}
fs.writeFileSync(AUS, html);
var secs = (html.match(/<section class="page/g) || []).length;
console.log('geschrieben: ' + AUS + '\nGrösse: ' + byteN + ' Bytes (' + (byteN / 1048576).toFixed(2) + ' MiB), Dichte ' + D.toFixed(3) + ', Versuche ' + (versuch + 1) +
  '\nSeiten: ' + secs + ', Eingabefelder (data-feld): ' + (html.match(/data-feld=/g) || []).length + ', Tabellen: ' + (html.match(/<table/g) || []).length +
  ', p.ww-cap: ' + (html.match(/class="ww-cap"/g) || []).length + ', Elemente (<): ' + (html.match(/<[a-z]/g) || []).length);
