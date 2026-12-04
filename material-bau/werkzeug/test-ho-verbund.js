/* test-ho-verbund.js: Verbundtest «HTML-Original bearbeiten»: die Module zusammen, ohne Browser und ohne Chrome.
   Teil 1 Kette: analysiere -> ersetzeText -> hoCss.setze/neueRegel -> setzeAttribut -> hoUmbruch.wende (Schritte aus simuliere einer Messung) -> Text;
          nach jedem Schritt neu analysiert; alle Unterschiede (Q.patch) rückwärts mit wendePatch = Original byte-gleich.
   Teil 2 35i (LW.hoPdf): einspritzen (Messskript genau einmal, Quelle ausserhalb der Einfügestelle byte-gleich), leseLage, Lage -> 35h (setze/pruefe).
   Teil 3 Messform: was 35g erwartet gegen das, was 35c (messe) und der Rahmen 35d (fuer35g) daraus machen (35d fuer35g läuft als echter Code, O.fuer35g des geladenen Moduls).
          Unterschiede sind BEFUNDE (zählen nicht als Fehler); Ablationsprobe: welche Felder 35g wirklich liest.
   Teil 4 Zufall: Saaten x N gemischte Änderungen (Text, CSS, Attribut, Umbruch) an allen ho-proben/*.html (ausser schwer-*) und einem aus
          ls208-geruest.json gebauten Dossier; nach jeder Änderung Bytes ausserhalb der geänderten Stellen = 0, am Ende rückwärts = Original.
   Teil 5 Schwere Dateien: ho-proben/schwer-erwartet.json (falls vorhanden): analysiere ohne Ausnahme, jeder Textknoten wert+'X' und zurück, Fehlerarten = «ablehnen».
   Aufruf: node material-bau/werkzeug/test-ho-verbund.js [Saaten=1,2,3] [N=100] [--voll] [--teile=1,2,3,4,5]   (--voll: Teil 5 ohne Selbstdrosselung, Teil 4 auch mit Dateien über 1 MB)   Exit 1 bei Fehler */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..'), PROBEN = path.join(__dirname, 'ho-proben');
var T0 = Date.now(), fehler = 0, ok = 0, befunde = [], zeiten = {};
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function befund(t) { befunde.push(t); console.log('BEFUND: ' + t); }
var anzahl = {};
function teil(name) { var t = Date.now(), z0 = ok + fehler; return function () { zeiten[name] = Date.now() - t; anzahl[name] = ok + fehler - z0; console.log('  (' + name + ': ' + anzahl[name] + ' Prüfungen, ' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); }; }
var ARGS = process.argv.slice(2), VOLL = ARGS.indexOf('--voll') >= 0, TEILE = [1, 2, 3, 4, 5];
ARGS.forEach(function (x) { var m = /^--teile=([\d,]+)$/.exec(x); if (m) TEILE = m[1].split(',').map(Number); });
ARGS = ARGS.filter(function (x) { return x !== '--voll' && x.indexOf('--teile=') !== 0; });
var SAATEN = (ARGS[0] || '1,2,3').split(',').map(Number).filter(function (x) { return x > 0; }), N = +ARGS[1] || 100;

/* ---------- Umgebung ---------- */
var ctx = { console: console, TextEncoder: TextEncoder, TextDecoder: TextDecoder }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
['35b-ho-quelle.js', '35g-ho-umbruch.js', '35j-ho-css.js', '35i-ho-pdf.js'].forEach(function (n) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', n), 'utf8'), ctx, { filename: n }); });
var Q = ctx.LW.hoQuelle, U = ctx.LW.hoUmbruch, C = ctx.LW.hoCss, PDF = ctx.LW.hoPdf;
pruefe('Module geladen (hoQuelle, hoUmbruch, hoCss, hoPdf)', !!(Q && U && C && PDF));
function probe(n) { return fs.readFileSync(path.join(PROBEN, n), 'utf8'); }

/* ---------- Hilfen ---------- */
function attr(n, name) { var a = (n.attrs || []).filter(function (x) { return x.name === name; })[0]; return a ? a.value : null; }
function klassen(n) { return (attr(n, 'class') || '').split(/\s+/).filter(Boolean); }
function elKinder(n) { return (n.childNodes || []).filter(function (k) { return k.tagName; }); }
function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function arten(s) { return s.map(function (x) { return x.art; }); }
function struktur(s) { return s.filter(function (x) { return x.art !== 'meldung'; }); }
function spanne(a, q) { var s = a.el[q - 1].sourceCodeLocation.startOffset; return [s, s + Q.ausschnitt(a, q).length]; }
/* Bytes ausserhalb [s, e) der alten Quelle, die im neuen Text anders sind (exakt wie ausserhalbGeaendert in ho-proben/zufall.js) */
function ausserhalbGeaendert(alt, neu, s, e) {
  var A = Buffer.from(alt, 'utf8'), B = Buffer.from(neu, 'utf8'), vor = Buffer.byteLength(alt.slice(0, s)), hin = Buffer.byteLength(alt.slice(e)), d = 0, k;
  if (B.length < vor + hin) return vor + hin - B.length + 1;
  for (k = 0; k < vor; k++) if (A[k] !== B[k]) d++;
  for (k = 1; k <= hin; k++) if (A[A.length - k] !== B[B.length - k]) d++;
  return d;
}
/* Mehrere Stellen [s, e) (sortiert, verschmolzen): die Stücke dazwischen stehen unverändert und in gleicher Reihenfolge im neuen Text (0 = ja) */
function ausserhalbMehrere(alt, neu, reg) {
  reg = reg.slice().sort(function (x, y) { return x[0] - y[0]; });
  var m = [];
  reg.forEach(function (r) { var l = m[m.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else m.push([r[0], r[1]]); });
  var stuecke = [], p = 0;
  m.forEach(function (r) { stuecke.push(alt.slice(p, r[0])); p = r[1]; });
  stuecke.push(alt.slice(p));
  var vorn = stuecke[0], hinten = stuecke[stuecke.length - 1];
  if (stuecke.length === 1) return alt === neu ? 0 : 1;
  if (neu.slice(0, vorn.length) !== vorn) return 1;
  if (neu.length < vorn.length + hinten.length || neu.slice(neu.length - hinten.length) !== hinten) return 1;
  var pos = vorn.length, ende = neu.length - hinten.length;
  for (var k = 1; k < stuecke.length - 1; k++) { var j = neu.indexOf(stuecke[k], pos); if (j < 0 || j + stuecke[k].length > ende) return 1; pos = j + stuecke[k].length; }
  return 0;
}
var ROH = { script: 1, style: 1, xmp: 1, noscript: 1, iframe: 1, noembed: 1, noframes: 1, plaintext: 1 };
var UMHAENGEN = { html: 1, head: 1, table: 1, tbody: 1, thead: 1, tfoot: 1, tr: 1, colgroup: 1, select: 1, frameset: 1 };
var OHNE_TEXT = { script: 1, style: 1, template: 1 };
function kinderVon(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
/* wie textliste in 35b (Regel der Brücke): Textknoten im Teilbaum von n, ohne script/style/template */
function textliste(n, aus) { if (OHNE_TEXT[n.tagName]) return aus; kinderVon(n).forEach(function (k) { if (k.nodeName === '#text') aus.push(k); else if (k.tagName) textliste(k, aus); }); return aus; }
/* Jeder erreichbare Textknoten genau einmal: [{ q, i, T }] mit q = nächster Vorfahr, den die Analyse als Stelle kennt */
function textStellen(a) {
  var aus = [];
  a.el.forEach(function (el, k) {
    var L = textliste(el, []);
    L.forEach(function (T, i) {
      var p = T.parentNode; while (p && !(p.lwQ && a.el[p.lwQ - 1] === p)) p = p.parentNode;
      if (p === el) aus.push({ q: k + 1, i: i, T: T });
    });
  });
  return aus;
}

/* ---------- Simulierte Messung (wie die Leitung im Rahmen messen wird, nur mit Zahlen aus data-h/data-raum oder einer Hash-Höhe) ----------
   Höhe: .thumbs/.faden2 = 0, Blöcke mit Kopf-Klasse (band, lzbar, kopf, ww-top, opener) = 10 (unabhängig von der Rolle), sonst data-h oder 8..60 aus dem Hash des Quelltextes (bleibt beim Verschieben gleich).
   Raum je Kette: data-raum der Grundseite oder opt.raum + Hash(Grundname + opt.salz) % opt.streu; platz = Raum - Kopf-Höhen. */
var KOPFNAMEN = ['band', 'lzbar', 'kopf', 'ww-top', 'opener'];   // wie KOPF in 35g
function miss(src, opt) {
  opt = opt || {};
  var a = Q.analysiere(src), seiten = [], ids = [], rohRaum = [];
  a.el.forEach(function (n, i) {
    var id = attr(n, 'id'); if (id) ids.push(id);
    if (n.tagName !== 'section' || klassen(n).indexOf('page') < 0) return;
    var bl = elKinder(n).map(function (k) { return { q: a.el.indexOf(k) + 1, tag: k.tagName, klassen: klassen(k), h: 0, felder: +(attr(k, 'data-felder') || 0), k: k }; });
    var r = U.rollen(bl);
    bl.forEach(function (b, j) {
      var dh = attr(b.k, 'data-h');
      if (dh !== null) b.h = +dh; else if (b.klassen.indexOf('thumbs') >= 0 || b.klassen.indexOf('faden2') >= 0) b.h = 0;
      else if (b.klassen.some(function (c) { return KOPFNAMEN.indexOf(c) >= 0; })) b.h = 10; else b.h = 8 + hash(Q.ausschnitt(a, b.q).replace(/\s+/g, ' ').replace(/\d+/g, '#').trim()) % 53;   // ohne Ziffern: die Nummernkarte schreibt Seitenzahlen um, das ändert keine Blockhöhe (Modell-Artefakt, sonst plant die Wiederholung scheinbar neu)
    });
    var s = { q: i + 1, id: id, klassen: klassen(n), auto: attr(n, 'data-lw-auto') === '1', faden2: bl.some(function (x) { return x.klassen.indexOf('faden2') >= 0; }),
      platz: 0, kinder: bl.map(function (b) { return { q: b.q, tag: b.tag, klassen: b.klassen, h: b.h, felder: b.felder }; }) };
    if (attr(n, 'data-ueber') === '1') s.ueberlauf = true;
    if (opt.nr) s.nr = opt.nr + seiten.length;
    seiten.push(s); rohRaum.push(attr(n, 'data-raum'));
  });
  var raeume = seiten.map(function () { return 0; });
  U.ketten(seiten).forEach(function (k) {
    var raum = rohRaum[k.seiten[0]] !== null ? +rohRaum[k.seiten[0]] : (opt.raum || 110) + hash(k.grund + (opt.salz || '')) % (opt.streu || 40);
    k.seiten.forEach(function (ix) {
      var s = seiten[ix], r = U.rollen(s.kinder), kopf = 0;
      s.kinder.forEach(function (b, j) { if (r[j] === 'kopf') kopf += b.h; });
      s.platz = raum - kopf; raeume[ix] = raum;
    });
  });
  var m = { seiten: seiten, ids: ids, verteilt: !!opt.verteilt };
  Object.defineProperty(m, 'raeume', { value: raeume, enumerable: false });
  return m;
}
function blockMenge(src) {   // Seitenblöcke (ohne thumbs/faden2/band), Ziffern und Leerraum vereinheitlicht: Schlüssel -> { n, kopf }
  var a = Q.analysiere(src), m = {};
  a.el.forEach(function (n) {
    if (n.tagName !== 'section' || klassen(n).indexOf('page') < 0) return;
    elKinder(n).forEach(function (k) {
      var kl = klassen(k); if (kl.indexOf('thumbs') >= 0 || kl.indexOf('faden2') >= 0 || kl.indexOf('band') >= 0) return;
      var t = Q.ausschnitt(a, a.el.indexOf(k) + 1).replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
      m[t] = m[t] || { n: 0, kopf: kl.some(function (c) { return KOPFNAMEN.indexOf(c) >= 0; }) || k.tagName === 'h1' }; m[t].n++;
    });
  });
  return m;
}
function verloren(vor, nach) { return Object.keys(vor).filter(function (k) { return (nach[k] ? nach[k].n : 0) < vor[k].n; }).map(function (k) { return { text: k, kopf: vor[k].kopf }; }); }
function sektion(src, id) { var m = new RegExp('<section[^>]* id="' + id + '"[\\s\\S]*?</section>').exec(src); return m ? m[0] : null; }
function seitenAnzahl(src) { return (src.match(/<section[^>]* class="[^"]*\bpage\b/g) || []).length; }

/* ---------- Dossier aus dem Gerüst (LS 2.08, nur Struktur) als HTML ---------- */
function bauLs208() {
  var G = JSON.parse(fs.readFileSync(path.join(P, 'aenderungen', 'html-original', 'ls208-geruest.json'), 'utf8')), z = 0;
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function kind(k, s, j) {
    var cls = (k.klassen || []).join(' '), at = cls ? ' class="' + cls + '"' : '', t = 'Inhalt ' + s.id + ' ' + j + ' äö &amp; Grüsse', kl = k.klassen || [];
    if (k.tag === 'img') return '<img' + at + ' src="data:," alt="">';
    if (k.tag === 'table') return '<table' + at + '><tr><td>Zelle ' + s.id + ' ' + j + '</td><td>' + (++z) + '</td></tr></table>';
    if (k.tag === 'ul' || k.tag === 'ol') return '<' + k.tag + at + '><li>Eins ' + j + '<li>Zwei</' + k.tag + '>';
    if (kl.indexOf('band') >= 0) return '<div' + at + '><span class="ref">LS 2.08 · ' + esc(s.id) + '</span> <span class="fz">Seite 1 von 1</span></div>';
    if (kl.indexOf('thumbs') >= 0) return '<div' + at + '><a class="pl" href="#' + s.id + '">' + (++z) + '</a></div>';
    if (kl.indexOf('faden2') >= 0) return '<div' + at + '><i>Faden</i></div>';
    if (k.tag === 'p' && j % 3 === 0) t += ' Siehe S. ' + (z % 9 + 1) + ' und Seite ' + (z % 7 + 2) + '.';
    return '<' + k.tag + at + '>' + t + '</' + k.tag + '>';
  }
  var h = '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<title>LS 2.08 Gerüst</title>\n<style>\n.page { width: 210mm; min-height: 297mm; }\n.faden2 { position: absolute; left: 8mm; }\np.ww-p { margin: 0 0 2mm; color: #123; }\n@media print { .page { break-after: page; } }\n</style>\n</head>\n<body>\n';
  G.seiten.forEach(function (s) {
    var at = (s.attribute || []).map(function (n) { return n === 'style' ? ' style="--x:1"' : ' ' + n + '="' + (n === 'data-lz' ? 'lz-' + s.id : 'wi') + '"'; }).join('');
    h += '<section class="' + (s.klassen || []).join(' ') + '" id="' + s.id + '"' + at + '>\n  ' + (s.kinder || []).map(function (k, j) { return kind(k, s, j); }).join('\n  ') + '\n</section>\n';
  });
  return h + '<script>var s = "<section class=page id=fake>";</script>\n</body>\n</html>\n';
}
var LS208 = bauLs208();

/* ================= Teil 1: Kette ================= */
function ersterText(a, hinten) {
  var l = textStellen(a).filter(function (x) { var p = x.T.parentNode.tagName; return x.T.sourceCodeLocation && x.T.value.length > 0 && !ROH[p] && !UMHAENGEN[p] && !OHNE_TEXT[p]; });
  return l.length ? l[hinten ? l.length - 1 : 0] : null;
}
function kette(name, orig, o) {
  o = o || {};
  var cur = orig, a = Q.analysiere(cur), patches = [], uebersprungen = [];
  function schritt(art, neu, nach) {
    if (typeof neu !== 'string') { pruefe(name + ': ' + art + ' lieferte ' + JSON.stringify(neu), false); return false; }
    var p = Q.patch(cur, neu);
    pruefe(name + ': ' + art + ' ändert etwas', p.alt !== '' || p.neu !== '');
    patches.push(p); cur = neu; a = Q.analysiere(cur);
    if (nach) nach(a);
    return true;
  }
  // 1 Text vorne
  var t1 = ersterText(a, false);
  if (t1) {
    var w1 = t1.T.value + ' Ä&<X';
    schritt('Text vorne', Q.ersetzeText(a, t1.q, t1.i, t1.T.value, w1), function (b) { gleich(name + ': Text vorne neu gelesen', Q.textknoten(b, t1.q)[t1.i].wert, w1); });
  } else uebersprungen.push('Text');
  // 2 CSS: Eigenschaft in der ersten bearbeitbaren Regel
  var regeln = C.regeln(a).filter(function (r) { return r.bearbeitbar; });
  if (regeln.length) {
    var R = regeln[0], nr = R.nr;
    schritt('CSS setze', C.setze(a, nr, 'color', '#123456'), function (b) {
      var Rn = C.regeln(b)[nr - 1], e = Rn && Rn.eigenschaften.filter(function (x) { return x.name === 'color'; }).pop();
      pruefe(name + ': CSS color gelesen', !!e && e.wert === '#123456');
      gleich(name + ': CSS Regelzahl gleich', C.regeln(b).length, C.regeln(Q.analysiere(orig)).length);
    });
  } else uebersprungen.push('CSS setze');
  // 3 neue Regel
  var nR = C.neueRegel(a, '.verbund-kette');
  if (typeof nR === 'string') schritt('CSS neueRegel', nR, function (b) { pruefe(name + ': neue Regel gelesen', C.regeln(b).some(function (r) { return r.selektor === '.verbund-kette'; })); });
  else uebersprungen.push('neueRegel (' + nR.fehler + ')');
  // 4 Attribut
  var qa = 0; a.el.forEach(function (el, i) { if (!qa && /^(p|div|section|h1|h2|span|li|td|table|body)$/.test(el.tagName)) qa = i + 1; });
  if (qa) schritt('Attribut', Q.setzeAttribut(a, qa, 'data-verbund', 'ä"&1'), function (b) { gleich(name + ': Attribut gelesen', attr(b.el[qa - 1], 'data-verbund'), 'ä"&1'); });
  // 5 Umbruch
  var seiten0 = seitenAnzahl(cur);
  if (seiten0) {
    var m = miss(cur, { raum: o.raum || 70, streu: 20, salz: 'k' }), s = U.simuliere(m), st = struktur(s.schritte);
    if (o.erwarteSchritte) pruefe(name + ': Umbruch hat Schritte (' + arten(st).join(',') + ')', st.length > 0);
    if (st.length) {
      var neu = U.wende(a, s.schritte);
      schritt('Umbruch (' + arten(st).join(',') + ')', neu, function (b) {
        var w = struktur(U.plane(miss(cur, { raum: o.raum || 70, streu: 20, salz: 'k' })));
        if (o.wiederholungBefund) gleich(name + ': Wiederholung nach dem Umbruch plant nichts mehr', arten(w), []);
        else gleich(name + ': Wiederholung ohne Schritte', arten(w), []);
      });
    } else uebersprungen.push('Umbruch (keine Schritte)');
  } else uebersprungen.push('Umbruch (keine Seiten)');
  // 6 Text hinten
  var t2 = ersterText(a, true);
  if (t2) {
    var w2 = t2.T.value + ' Ende 😀';
    schritt('Text hinten', Q.ersetzeText(a, t2.q, t2.i, t2.T.value, w2), function (b) { gleich(name + ': Text hinten neu gelesen', Q.textknoten(b, t2.q)[t2.i].wert, w2); });
  }
  // rückwärts
  var r = cur;
  for (var k = patches.length - 1; k >= 0; k--) { r = Q.wendePatch(r, patches[k], true); if (typeof r !== 'string') { pruefe(name + ': wendePatch rückwärts #' + k + ' ' + JSON.stringify(r), false); break; } }
  if (typeof r === 'string') {
    pruefe(name + ': rückwärts = Original (Zeichen)', r === orig);
    pruefe(name + ': rückwärts = Original (Bytes)', Buffer.compare(Buffer.from(r, 'utf8'), Buffer.from(orig, 'utf8')) === 0);
  }
  var f = orig; patches.forEach(function (p) { if (typeof f === 'string') f = Q.wendePatch(f, p, false); });
  pruefe(name + ': vorwärts = Endstand', f === cur);
  pruefe(name + ': mindestens 3 Schritte', patches.length >= 3);
  return { schritte: patches.length, uebersprungen: uebersprungen };
}
var ende1 = teil('Teil 1 Kette');
console.log('--- Teil 1: Kette ---');
var KETTEN = [['a-lernpfad.html', { erwarteSchritte: true, raum: 60 }], ['b-skriptseiten.html'], ['c-feste-seiten.html'], ['e-fliess.html'], ['rand.html'], ['css-a.html'], ['css-b.html'], ['css-c.html'], ['crlf.html'], ['bom.html'], ['tabelle-geteilt.html'], ['skript-text.html']];
var okVor1 = ok + fehler;
KETTEN.forEach(function (k) { var r = kette(k[0], probe(k[0]), k[1]); if (r.uebersprungen.length) console.log('  ' + k[0] + ': ' + r.schritte + ' Schritte, übersprungen: ' + r.uebersprungen.join('; ')); });
var rl = kette('ls208-gebaut', LS208, { erwarteSchritte: true, raum: 70, wiederholungBefund: true });
console.log('  ls208-gebaut: ' + rl.schritte + ' Schritte' + (rl.uebersprungen.length ? ', übersprungen: ' + rl.uebersprungen.join('; ') : ''));
var zahl1 = ok + fehler - okVor1;
ende1();

/* ================= Teil 2: 35i einspritzen, leseLage, Lage -> 35h ================= */
var ende2 = teil('Teil 2 35i');
console.log('--- Teil 2: 35i ---');
var MS = PDF.messskript, TAG = '<script>' + MS + '<\/script>';
pruefe('messskript: Text, ohne </script', typeof MS === 'string' && MS.length > 500 && MS.toLowerCase().indexOf('</script') < 0);
var synFehler = null; try { new vm.Script(MS); } catch (e) { synFehler = e; }
pruefe('messskript: Syntax gültig', !synFehler);
function zaehle(t, s) { var n = 0, i = -1; while ((i = t.indexOf(s, i + 1)) >= 0) n++; return n; }
function skripteMitMessskript(html) {
  var d = ctx.parse5.parse(html), n = 0;
  (function lauf(x) { kinderVon(x).forEach(function (k) { if (k.tagName === 'script' && k.childNodes && k.childNodes[0] && k.childNodes[0].value === MS) n++; if (k.tagName) lauf(k); }); })(d);
  return n;
}
function einfuegePunkt(alt, neu) {   // erste Stelle, an der sich beide unterscheiden (Bytes)
  var A = Buffer.from(alt, 'utf8'), B = Buffer.from(neu, 'utf8'), v = 0, m = Math.min(A.length, B.length); while (v < m && A[v] === B[v]) v++; return v;
}
function einspritzFall(name, text, o) {
  o = o || {};
  var neu = PDF.einspritzen(text);
  gleich(name + ': Messskript genau einmal (Text)', zaehle(neu, MS), 1);
  gleich(name + ': <script> genau einmal mehr', zaehle(neu, '<script') - zaehle(text, '<script'), 1);
  var zusatz = Buffer.byteLength(neu) - Buffer.byteLength(text);
  pruefe(name + ': nur das Skript kam dazu (' + zusatz + ' Bytes, Skript ' + Buffer.byteLength(TAG) + ')', zusatz === Buffer.byteLength(TAG) || (o.angehaengt && zusatz === Buffer.byteLength(TAG) + 1));
  var v = einfuegePunkt(text, neu);
  pruefe(name + ': Bytes ausserhalb der Einfügestelle gleich (0 Abweichungen)', ausserhalbGeaendert(text, neu, Buffer.from(text, 'utf8').slice(0, v).toString('utf8').length, Buffer.from(text, 'utf8').slice(0, v).toString('utf8').length) === 0);
  if (o.vorStelle !== undefined) pruefe(name + ': Skript steht vor der erwarteten Stelle', neu.indexOf(TAG) === o.vorStelle || (o.angehaengt && neu.indexOf(TAG) >= text.length));
  if (o.skriptElemente !== undefined) gleich(name + ': Skript-Element mit Messskript im geparsten Ergebnis', skripteMitMessskript(neu), o.skriptElemente);
  return neu;
}
var KOPF = '<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><title>Ü</title></head>\n<body>\n<section class="page" id="a">Hallo ä €😀</section>\n';
var T1 = KOPF + '</body>\n</html>\n';
einspritzFall('mit </body>', T1, { vorStelle: T1.indexOf('</body>'), skriptElemente: 1 });
einspritzFall('ohne </body> (Fragment)', '<p>nur ein Absatz ä</p>\r\n', { angehaengt: true, skriptElemente: 1 });
einspritzFall('leerer Text', '', { angehaengt: true });
var T3 = KOPF + '<p>x</p></body>\n<!-- Rest -->\n</body>\n</html>\n';
einspritzFall('mehrere </body>: vor dem letzten', T3, { vorStelle: T3.lastIndexOf('</body>') });
var T4 = KOPF + '</BODY >\n</HTML>\n';
einspritzFall('</BODY > gross, mit Leerzeichen', T4, { vorStelle: T4.indexOf('</BODY >'), skriptElemente: 1 });
var T5 = '﻿' + KOPF.replace(/\n/g, '\r\n') + '</body>\r\n</html>\r\n';
einspritzFall('BOM und CRLF', T5, { vorStelle: T5.indexOf('</body>'), skriptElemente: 1 });
var T6 = KOPF + '<script>var s = "<section class=page id=fake>"; /* </body> */</script>\n</body>\n</html>\n';
einspritzFall('</body> nur als Skript-Text davor', T6, { vorStelle: T6.lastIndexOf('</body>'), skriptElemente: 1 });
var T7 = KOPF + '</body>\n' + new Array(300).join('<!-- fuell fuell fuell fuell fuell -->\n') + '</html>\n';
var n7 = einspritzFall('</body> weiter als 4000 Zeichen vom Ende', T7, { angehaengt: true });
if (n7.indexOf(TAG) > T7.indexOf('</body>')) befund('35i einspritzen (Z. 127-132): sucht </body> nur in den letzten 4000 Zeichen; steht es weiter vorne, wird das Messskript ans Dateiende gehängt (nach </html>; ein Browser parst es dann trotzdem in den Body). Gelesen, Fall hier gemessen.');
var T8 = KOPF + '</body>\n</html>\n<!-- Hinweis: </body> kommt auch hier vor -->\n';
var n8 = PDF.einspritzen(T8), k8 = skripteMitMessskript(n8);
gleich('</body> im Kommentar nach </html>: Messskript steht einmal im Text', zaehle(n8, MS), 1);
if (k8 !== 1) befund('35i einspritzen: steht ein «</body>» in einem Kommentar oder Text NACH dem echten </body> (letzter Treffer im Fenster), landet das Messskript dort und ist kein Skript-Element mehr (geparst gemessen: ' + k8 + ' Skript-Elemente mit Messskript statt 1). Folge: keine Messung, PDF ohne Felder mit Meldung. Kleinstes Beispiel: "<body></body></html><!-- </body> -->".');
pruefe('einspritzen: Quelle bleibt unverändert (Eingabe ist Wert)', T1 === KOPF + '</body>\n</html>\n');

/* leseLage: Eingabe ist der DOM-Auszug von Chrome --dump-dom (Text), darin <pre id="BSLAGE">JSON</pre>; das Messskript schreibt < > & als \uXXXX */
function kodiere(o) { return JSON.stringify(o).replace(/[<>&\u2028\u2029]/g, function (c) { return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4); }); }
function domMit(inhalt, vor) { return '<html><head></head><body>' + (vor || '<p>x</p>') + '<pre id="BSLAGE">' + inhalt + '</pre></body></html>'; }
var LAGE = { seiten: [{ i: 1, id: 'cover', b: 793.7, h: 1122.52 }, { i: 2, id: 't1', b: 793.7, h: 1122.52 }],
  felder: [{ seite: 2, typ: 'text', name: 't1-f01', x: 60, y: 200, b: 300, h: 80, tu: 'Frage <1> & "Antwort" ä' }, { seite: 2, typ: 'kaestchen', name: 't1-f02', x: 60, y: 400, b: 14, h: 14, tu: 'Fertig' },
    { seite: 1, typ: 'radio', gruppe: 'g1', option: 'ja', x: 5, y: 6, b: 12, h: 12 }] };
gleich('leseLage: Messskript-Kodierung rund', PDF.leseLage(domMit(kodiere(LAGE))), LAGE);
gleich('leseLage: mit Entitäten (&quot; &amp; &lt; &gt;) wie ein Serialisierer', PDF.leseLage(domMit('{&quot;a&quot;:&quot;x &amp; y &lt;b&gt;&quot;}')), { a: 'x & y <b>' });
gleich('leseLage: Fehlerobjekt des Messskripts', PDF.leseLage(domMit(kodiere({ fehler: 'kaputt' }))), { fehler: 'kaputt' });
gleich('leseLage: pre fehlt -> null', PDF.leseLage('<html><body><p>x</p></body></html>'), null);
gleich('leseLage: kaputtes JSON -> null', PDF.leseLage(domMit('{nein')), null);
gleich('leseLage: leeres pre -> null', PDF.leseLage(domMit('')), null);
gleich('leseLage: JSON-Zahl -> null', PDF.leseLage(domMit('5')), null);
gleich('leseLage: JSON null -> null', PDF.leseLage(domMit('null')), null);
gleich('leseLage: undefined/null/Zahl als Eingabe -> null', [PDF.leseLage(undefined), PDF.leseLage(null), PDF.leseLage(5)], [null, null, null]);
gleich('leseLage: zwei pre ohne Marke -> null (Datei kann eine Lage vorlegen, Leitung 7.2)', PDF.leseLage(domMit('{"a":1}') + domMit('{"a":2}')), null);
gleich('leseLage: pre mit anderer Id -> null', PDF.leseLage('<pre id="X">{"a":1}</pre>'), null);
var arr = PDF.leseLage(domMit('[1,2]'));
if (Array.isArray(arr)) befund('35i leseLage (Z. 137-141): ein JSON-Array in <pre id="BSLAGE"> wird als Lage zurückgegeben (typeof object); nur Objekte sollten gelten. Folge im Rahmen: messung.seiten fehlt -> Meldung «keine festen Seiten». Gelesen/gemessen, Randfall.');
gleich('leseLage: <pre id="BSLAGE"> mit weiterem Attribut wird nicht gefunden (strenge Form)', PDF.leseLage('<pre id="BSLAGE" class="x">{"a":1}</pre>'), null);
var nb = PDF.leseLage(domMit(kodiere({ tu: 'a b' }).replace(' ', '&nbsp;')));
if (nb && nb.tu === 'a&nbsp;b') befund('35i leseLage (Z. 136-141): kennt nur &quot; &lt; &gt; &amp;; ein &nbsp; (so serialisiert ein Browser U+00A0 in Text) bleibt als «&nbsp;» im Wert. Betrifft nur Namen/Gruppen/Optionen mit U+00A0 (Beschriftung `tu` hat das Messskript schon zu Leerzeichen gemacht). Vermutet für Chrome (nicht im Browser gemessen), Modul gelesen.');

/* Lage -> 35h: Lage aus leseLage gegen pdf-lib und LW.hoFelder (setze/pruefe) */
var ctxF = { console: console, TextEncoder: TextEncoder, TextDecoder: TextDecoder, setTimeout: setTimeout, clearTimeout: clearTimeout, Promise: Promise };
ctxF.window = ctxF; ctxF.self = ctxF; ctxF.LW = {}; vm.createContext(ctxF);
var felderGeladen = false, felderHinweis = '';
try {
  vm.runInContext(fs.readFileSync(path.join(P, 'original', 'lib', 'pdf-lib.min.js'), 'utf8'), ctxF, { filename: 'pdf-lib.min.js' });
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35h-ho-felder.js'), 'utf8'), ctxF, { filename: '35h-ho-felder.js' });
  felderGeladen = !!(ctxF.LW.hoFelder && ctxF.PDFLib && ctxF.PDFLib.PDFDocument);
} catch (e) { felderHinweis = String(e && e.message || e); }
pruefe('35h geladen (mit pdf-lib aus original/lib)' + felderHinweis, felderGeladen);
ende2();

/* --- echtes 35d: laedt src/js/35d-ho-ansicht.js im vm mit kleinen Attrappen; O.zeige laeuft synchron (ladeSkript liefert ein synchrones then) --- */
function echt35d() {
  function E(tag, attrs, kinder) {
    var e = { tag: tag, attrs: {}, children: [], parentNode: null, textContent: '', srcdoc: '', listeners: {} };
    e.setAttribute = function (k, v) { e.attrs[k] = String(v); }; e.getAttribute = function (k) { return k in e.attrs ? e.attrs[k] : null; };
    e.removeAttribute = function (k) { delete e.attrs[k]; };
    e.appendChild = function (c) { if (c) { c.parentNode = e; e.children.push(c); } return c; }; e.removeChild = function (c) { e.children = e.children.filter(function (x) { return x !== c; }); return c; };
    e.insertBefore = function (c) { return e.appendChild(c); }; e.addEventListener = function () {}; e.querySelector = function () { return null; }; e.querySelectorAll = function () { return []; };
    e.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
    Object.defineProperty(e, 'lastChild', { get: function () { return e.children[e.children.length - 1]; } });
    Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k === 'text') e.textContent = v; else if (k !== 'on') e.setAttribute(k, v); });
    (Array.isArray(kinder) ? kinder : kinder == null ? [] : [kinder]).forEach(function (c) { if (c != null && c !== false) e.appendChild(c); });
    return e;
  }
  var ctx = { console: console, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Blob: function (t) { this.teile = t; },
    btoa: function (s) { return Buffer.from(s, 'binary').toString('base64'); }, getComputedStyle: function () { return { getPropertyValue: function () { return ''; } }; } };
  ctx.window = ctx; ctx.addEventListener = function () {};
  ctx.document = { addEventListener: function () {}, body: E('body'), documentElement: E('html') };
  vm.createContext(ctx);
  ['lib-neu/parse5.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), ctx, { filename: f }); });
  var hoerer = {};
  var LW = ctx.LW = { an: function (n, f) { (hoerer[n] = hoerer[n] || []).push(f); }, melde: function () {}, jetzt: function () { return 'x'; }, neueId: function (p) { return p + 'x1'; },
    ladeSkript: function () { return { then: function (ok) { return ok(); } }; },   // synchron: O.zeige setzt S sofort
    oeffne: function () { return Promise.resolve(); }, zeigeAnsicht: function () {}, herunterladen: function () {},
    ablage: { art: 'konto', speichern: function () { return Promise.resolve(); } },
    ui: { el: E, knopf: function (t) { return E('button', { text: t }); }, symbolknopf: function (s, t) { return E('button', { 'aria-label': t }); },
      toast: function () {}, fehler: function () {}, frage: function () { return Promise.resolve(true); }, dialogOffen: function () { return false; } } };
  ['src/js/35b-ho-quelle.js', 'src/js/35c-ho-bruecke.js', 'src/js/35g-ho-umbruch.js', 'src/js/35d-ho-ansicht.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), ctx, { filename: f }); });
  LW.hoBruecke.verbinde = function () { return { sende: function () {}, verbunden: function () { return true; }, trenne: function () {} }; };
  return { LW: LW, O: LW.hoOriginal, U: LW.hoUmbruch, Q: LW.hoQuelle };
}
var ECHT35D = echt35d();
/* O.fuer35g des heutigen 35d (nicht eine Kopie): die Datei wird mit O.zeige geoeffnet (S.a = Analyse der Quelle), dann gemessen */
function echtFuer35g(src, m35c, verteilt) {
  ECHT35D.O.wegnehmen();
  ECHT35D.O.zeige({ v: 2, id: 'verbund', art: 'htmloriginal', titel: 'V', dateitext: src, seiten: [], verteilt: !!verteilt });
  var f = ECHT35D.O.fuer35g(m35c);
  ECHT35D.O.wegnehmen();
  return f;
}

/* ================= Teil 3: Messform ================= */
var ende3 = teil('Teil 3 Messform');
console.log('--- Teil 3: Messform 35g <-> 35c/35d ---');
/* 35c-ho-bruecke.js messe() sendet {art:'messung', seiten, schriftFehlt}, die Prüfung im Rahmen nimmt genau diese Felder an;
   35d fuer35g macht daraus die Form von 35g. Ab hier läuft fuer35g als echter Code (O.fuer35g des geladenen 35d, echtFuer35g oben), nicht als Kopie. */
var H35C = { oben: ['art', 'seiten', 'schriftFehlt'],
  seite: ['q', 'id', 'klassen', 'auto', 'faden2', 'faden2Top', 'top', 'unten', 'kinder'],
  kind: ['q', 'tag', 'klassen', 'h', 'top', 'unten', 'sichtbar', 'felder'],
  typen: { klassen: 'string (class-Attribut)', id: 'string', faden2Top: 'Zahl|null (px, Seitenkoordinate)', h: 'Zahl (px, Höhe + margin-bottom)' } };
var H35D = (function () {   // was das echte fuer35g liefert: Schlüssel aus einer Probe (Seite ohne .faden2 mit Überlauf, damit auch «ueberlauf» vorkommt)
  var ks = [{ q: 2, tag: 'p', klassen: '', h: 10, top: 5, unten: 2500, sichtbar: true, felder: 0 }];
  var f = echtFuer35g('<!DOCTYPE html><html><body><section class="page" id="s"><p>x</p></section></body></html>', { seiten: [{ q: 1, id: 's', klassen: 'page', auto: false, faden2: false, faden2Top: null, top: 0, unten: 1123, kinder: ks }] }).messung;
  return { oben: Object.keys(f), seite: Object.keys(f.seiten[0]), kind: Object.keys(f.seiten[0].kinder[0]) };
})();
var H35G = { oben: ['seiten', 'ids', 'verteilt'], seite: ['q', 'id', 'klassen', 'auto', 'faden2', 'platz', 'ueberlauf', 'nr', 'kinder'], kind: ['q', 'tag', 'klassen', 'h', 'felder'] };   // Kopf von 35g Z. 5-10
// a) Tabelle gegen die Quellen prüfen, soweit sie lesbar sind
var kopf35g = fs.readFileSync(path.join(P, 'src', 'js', '35g-ho-umbruch.js'), 'utf8').split('\n').slice(0, 12).join('\n');
H35G.seite.concat(H35G.kind, H35G.oben).forEach(function (f) { pruefe('35g-Kopf nennt «' + f + '»', kopf35g.indexOf(f) >= 0); });
var quelle35c = null;   // aktuelle Datei (nicht mehr git show SHA35C: ohne den alten Commit fielen die Prüfungen still weg)
try { quelle35c = fs.readFileSync(path.join(P, 'src', 'js', '35c-ho-bruecke.js'), 'utf8'); } catch (e) { quelle35c = null; }
pruefe('35c-Quelle src/js/35c-ho-bruecke.js lesbar', !!quelle35c);
if (quelle35c) {
  var i0 = quelle35c.indexOf('function messe()'), i1 = quelle35c.indexOf("sende({ art: 'messung'", i0), mes = quelle35c.slice(i0, i1);
  H35C.seite.filter(function (f) { return f !== 'kinder'; }).concat(H35C.kind).forEach(function (f) { pruefe('35c messe() liefert «' + f + '»', new RegExp('\\b' + f + '\\s*:').test(mes)); });
  var i2 = quelle35c.indexOf("case 'messung'"), pr = quelle35c.slice(i2, i2 + 2200);
  H35C.seite.concat(H35C.kind).forEach(function (f) { pruefe('35c Prüfung (Zeile ~419-434) behält «' + f + '»', new RegExp('\\b' + f + '\\s*:').test(pr)); });
} else console.log('  (35c-Quelle nicht lesbar: Tabelle nicht gegen die Quelle geprüft, als Fehler gezählt)');
// b) Unterschiede als Befund (aus den Listen)
function unterschied(a, b) { return a.filter(function (x) { return b.indexOf(x) < 0; }); }
var fehltInGeliefert = unterschied(H35G.seite.concat(H35G.kind), H35D.seite.concat(H35D.kind));
var nurGemessen = unterschied(H35C.seite.concat(H35C.kind), H35G.seite.concat(H35G.kind));
console.log('  35g erwartet, Rahmen (35d fuer35g) liefert nicht: ' + fehltInGeliefert.join(', '));
console.log('  35c misst, 35g liest nicht: ' + nurGemessen.join(', '));
befund('Messform 35c -> 35g, Namen: 35c liefert faden2Top/top/unten (Seite) und top/unten/sichtbar (Kind); 35g erwartet «platz». Die Umrechnung steht im Rahmen (35d fuer35g, echter Code): platz = faden2Top - Oberkante des ersten Fluss-Blocks, ohne Fluss Unterkante des letzten Kopf-Blocks (413f21a). Gemessen am echten fuer35g.');
befund('Messform, fehlendes Feld: «nr» (gedruckte Seitenzahl, 35g Z. 7 und Z. 176 `s.nr || i + 1`) wird weder von 35c gemessen noch von 35d gesetzt. 35g nimmt Index + 1 an; Seiten ohne Zahl (Titel, Verzeichnis ohne Nummer) verschieben dann die Nummernkarte. Gelesen.');
befund('Messform, Typ: 35c liefert klassen als String (class-Attribut), 35g-Kopf und test-ho-umbruch.js nutzen Arrays. 35g verarbeitet beides (kl() Z. 20); unten geprüft: gleiches Ergebnis. Gelesen, gemessen.');
befund('Messform, Einheiten: 35c h = getBoundingClientRect().height + margin-bottom (CSS-px), top/unten mit Scroll-Offset; 35g erwartet px inkl. margin-bottom. Einheiten und Bezug stimmen. Gelesen (35c Z. 273-275).');

// c) Szenarien (aus test-ho-umbruch.js übernommen, kleiner)
function b(tag, kl, h, m, extra) { return '<' + tag + (kl ? ' class="' + kl + '"' : '') + ' data-h="' + h + '"' + (extra || '') + '>' + (m || '') + '</' + tag + '>'; }
var TH = '<div class="thumbs" data-h="0"><a href="#k1">1</a></div>', F2 = '<div class="faden2 slim" data-h="0"><i>Faden</i></div>';
function band(h) { return '<div class="band wi" data-h="' + (h || 10) + '"><span class="ref">LS 2.08</span> <span class="fz">Seite 1 von 1</span></div>'; }
function seite(id, raum, kinder, extra) { return '<section class="page" id="' + id + '" data-raum="' + raum + '"' + (extra || '') + '>\n  ' + kinder.join('\n  ') + '\n</section>'; }
function datei(seiten) { return '<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><title>M</title><style>.page{x:1}</style></head><body>\n' + seiten.join('\n') + '\n</body></html>\n'; }
function p(h, m, extra) { return b('p', 'ww-p', h, m, extra); }
var SZ = {
  wandern: { src: datei([seite('k1', 90, [TH, band(), p(30, 'A1'), p(30, 'A2'), p(30, 'A3'), F2]), seite('k1b', 90, [TH, band(), p(30, 'B1'), F2])]) },
  neueSeite: { src: datei([seite('w1', 100, [TH, band(), p(30, 'A1'), p(30, 'A2'), p(30, 'A3'), F2]), seite('w2', 110, [TH, band(), p(30, 'C1'), F2])]) },
  zurueck: { src: datei([seite('k1', 110, [TH, band(), p(30, 'A1'), F2]), seite('k1b', 110, [TH, band(), p(30, 'B1'), F2], ' data-lw-auto="1"'), seite('k2', 110, [TH, band(), p(30, 'C1'), F2])]) },
  ueberlauf: { src: datei(['<section class="page" id="cover" data-ueber="1">\n  ' + b('div', 'box', 500, 'X') + '\n</section>', seite('k1', 110, [TH, band(), p(30, 'A1'), F2])]) },
  felder: { src: datei([seite('k1', 90, [TH, band(), p(30, 'A1'), p(30, 'A2'), b('div', 'notes', 30, 'N', ' data-felder="2"'), F2]), seite('k1b', 110, [TH, band(), F2])]), opt: { verteilt: true } },
  nummern: { src: datei([seite('toc', 200, [TH, b('div', 'kopf', 10, 'K'), '<p data-h="10">S. 3, Seite 4, Seite 4 von 9</p>', F2]), seite('k1', 110, [TH, band(), p(30, 'A1'), F2]), seite('w1', 90, [TH, band(), p(30, 'B1'), p(30, 'B2'), p(30, 'B3'), F2]), seite('w2', 110, [TH, band(), p(30, 'C1'), F2])]), opt: { nr: 5 } },
  ids: { src: datei([seite('w1', 100, [TH, band(), p(30, 'A1'), p(30, 'A2'), p(30, 'A3'), F2])]), extraIds: ['w1b'] }
};
Object.keys(SZ).forEach(function (k) { var s = SZ[k]; s.m = miss(s.src, s.opt || {}); if (s.extraIds) s.m.ids = s.m.ids.concat(s.extraIds); });
function kopie(o) { return JSON.parse(JSON.stringify(o)); }
function planNur(m) { try { return JSON.stringify(U.plane(kopie(m))); } catch (e) { return 'AUSNAHME ' + e.message; } }
function ergebnis(m) { try { var s = U.simuliere(kopie(m)); return JSON.stringify([s.schritte, s.messung]); } catch (e) { return 'AUSNAHME ' + e.message; } }
function nimm(m, ebene, feld) {
  var c = kopie(m);
  if (ebene === 'oben') delete c[feld];
  else c.seiten.forEach(function (s) { if (ebene === 'seite') delete s[feld]; else s.kinder.forEach(function (k) { delete k[feld]; }); });
  return c;
}
// d) Probe 1: jedes von 35g erwartete Feld wirkt (Ablation: Feld weglassen -> anderes Ergebnis oder Ausnahme)
Object.keys(SZ).forEach(function (k) { pruefe('Szenario «' + k + '»: Grundlauf ohne Ausnahme', ergebnis(SZ[k].m).indexOf('AUSNAHME') !== 0); });
var wirkt = {};
['oben', 'seite', 'kind'].forEach(function (ebene) {
  H35G[ebene].forEach(function (f) {
    var w = false;
    Object.keys(SZ).forEach(function (k) { if (!w && ergebnis(nimm(SZ[k].m, ebene, f)) !== ergebnis(SZ[k].m)) w = true; });
    wirkt[ebene + '.' + f] = w;
    pruefe('35g liest ' + ebene + '.' + f + ' (Ablation ändert das Ergebnis)', w);
  });
});
console.log('  von 35g gelesen (Ablation): ' + Object.keys(wirkt).filter(function (k) { return wirkt[k]; }).join(', '));
// e) Probe 2: Felder von 35c, die 35g nicht liest, ändern nichts
var mit35c = { seiten: kopie(SZ.wandern.m).seiten, ids: SZ.wandern.m.ids, verteilt: false, art: 'messung', schriftFehlt: ['X'] };
mit35c.seiten.forEach(function (s, k) { s.faden2Top = 1000 + k; s.top = k * 1200; s.unten = k * 1200 + 1100; s.kinder.forEach(function (c, j) { c.top = j * 50; c.unten = j * 50 + 40; c.sichtbar = j % 2 === 0; }); });
gleich('35c-Zusatzfelder (faden2Top, top, unten, sichtbar, schriftFehlt, art) ändern den Plan nicht', planNur(mit35c), planNur(SZ.wandern.m));
['faden2Top', 'top', 'unten', 'sichtbar'].forEach(function (f) { pruefe('35g-Quelle liest «' + f + '» nicht', !new RegExp('\\.' + f + '\\b').test(fs.readFileSync(path.join(P, 'src', 'js', '35g-ho-umbruch.js'), 'utf8'))); });
// f) Probe 3: klassen als String (35c-Form) = klassen als Array
function alsString(m) { var c = kopie(m); c.seiten.forEach(function (s) { s.klassen = s.klassen.join(' '); s.kinder.forEach(function (k) { k.klassen = k.klassen.join(' '); }); }); return c; }
Object.keys(SZ).forEach(function (k) { gleich('klassen als String = Array («' + k + '»)', planNur(alsString(SZ[k].m)), planNur(SZ[k].m)); });
// g) Probe 4: Rahmen-Weg. Geometrie in der Form von 35c, Umrechnung durch das echte fuer35g (35d), Plan gleich dem Plan der Direktmessung?
function von35c(m) {
  return { art: 'messung', schriftFehlt: [], seiten: m.seiten.map(function (s, k) {
    var top = k * 2000, y = top;
    var kinder = s.kinder.map(function (c) { var o = { q: c.q, tag: c.tag, klassen: c.klassen.join(' '), h: c.h, top: y, unten: y + c.h, sichtbar: true, felder: c.felder || 0 }; y += c.h; return o; });
    return { q: s.q, id: s.id || '', klassen: s.klassen.join(' '), auto: s.auto, faden2: s.faden2, faden2Top: s.faden2 ? top + m.raeume[k] : null, top: top, unten: top + 1100, kinder: kinder };
  }) };
}
function fuer35g(src, m, verteilt) { return echtFuer35g(src, m, verteilt).messung; }   // echtes O.fuer35g (Kopie von 35d entfernt)
function planJ(m) { try { return JSON.stringify(U.plane(kopie(m))); } catch (e) { return 'AUSNAHME ' + e.message; } }
['wandern', 'neueSeite', 'zurueck', 'felder', 'nummern', 'ids'].forEach(function (k) {
  var s = SZ[k], r = von35c(s.m), f = fuer35g(s.src, r, s.m.verteilt);
  if (s.extraIds) f.ids = f.ids.concat(s.extraIds);
  if (s.m.seiten[0].nr) f.seiten.forEach(function (x, i) { x.nr = s.m.seiten[i].nr; });
  gleich('Rahmen-Weg 35c -> fuer35g -> plane = Direktmessung («' + k + '»)', planJ(f), planJ(s.m));
});
var roh = planJ(von35c(SZ.wandern.m));
if (roh !== planJ(SZ.wandern.m)) befund('Misst man in der Form von 35c und gibt sie OHNE fuer35g an 35g.plane (platz fehlt -> 0), ist der Plan ein anderer (Szenario «wandern»: ' + (roh.length > 200 ? roh.slice(0, 200) + '…' : roh) + '). Kein Absturz. Die Umrechnung im Rahmen ist also nötig. Gemessen.');
pruefe('35c-Form ohne Umrechnung stürzt 35g.plane nicht ab', roh.indexOf('AUSNAHME') !== 0);
// h) Probe 5: Seite ohne Fluss-Block (Davids leere Seite) vor einer Werkzeug-Seite
var LEER_SRC = datei([seite('k1', 110, [TH, band(), p(30, 'A1'), F2]), seite('k1b', 110, [TH, band(), F2]), seite('k1c', 110, [TH, band(), p(105, 'C1'), F2], ' data-lw-auto="1"')]);
var mL = miss(LEER_SRC), fL = fuer35g(LEER_SRC, von35c(mL), false);
var planDirekt = U.plane(kopie(mL)), planRahmen = U.plane(kopie(fL));
console.log('  leere Seite k1b: platz direkt ' + mL.seiten[1].platz + ', über fuer35g ' + fL.seiten[1].platz + '; Plan direkt: ' + arten(planDirekt).join(',') + ' | über Rahmen: ' + arten(planRahmen).join(','));
gleich('leere Seite k1b (Davids Seite ohne Fluss): platz über das echte fuer35g = Direktmessung', fL.seiten[1].platz, mL.seiten[1].platz);
gleich('leere Seite k1b: Plan über das echte fuer35g = Plan der Direktmessung', planRahmen, planDirekt);
// i) Probe 6: wende mit q = 0 (Rahmen 35d verwirft das vorher: «ohneQ») und Seiten ohne Id
var sq = U.plane(kopie(SZ.wandern.m)), sq0 = kopie(sq); sq0.forEach(function (x) { if (x.art === 'verschiebe') x.kinder = x.kinder.map(function () { return 0; }); });
var ausn = null; try { U.wende(Q.analysiere(SZ.wandern.src), sq0); } catch (e) { ausn = e; }
if (ausn) befund('35g wende mit q = 0 in verschiebe.kinder wirft «' + ausn.constructor.name + ': ' + ausn.message + '» statt eines Fehlerobjekts. Schutz liegt nur im Rahmen (35d Z. 395/401 «ohneQ»). Gemessen; kein Fehler, solange der Rahmen es abfängt.');
var OHNE_ID = datei(['<section class="page">\n  ' + [TH, band(), p(60, 'A1'), p(60, 'A2'), F2].join('\n  ') + '\n</section>', '<section class="page">\n  ' + [TH, band(), p(10, 'B1'), F2].join('\n  ') + '\n</section>']);
var mo = miss(OHNE_ID, { raum: 100, streu: 1 }), so = null, ausn2 = null; try { so = U.plane(kopie(mo)); U.wende(Q.analysiere(OHNE_ID), so); } catch (e) { ausn2 = e; }
console.log('  Seiten ohne Id: Plan ' + (so ? arten(so).join(',') : '-') + (ausn2 ? ', wende: ' + ausn2.message : ', wende ok'));
if (ausn2) befund('35g wende bei Seiten ohne Id: wirft «' + ausn2.message + '» (Plan: ' + (so ? JSON.stringify(arten(so)) : '-') + '). 35c liefert id "" für Seiten ohne Id (Z. 278), 35g sucht Seiten nur über die Id (phaseStruktur seiteQ). Kleinstes Beispiel: zwei <section class="page"> ohne id, die erste läuft über. Gemessen.');
// j) Probe 7: loser Text hinter einem Absatz ohne </p>, dessen Nachbarblock wegwandert
var LOSE = datei([seite('k1', 100, [TH, band(), '<p class="ww-p" data-h="60">Absatz A\n  <div class="x" data-h="60">Block B</div>\n  lose Wörter\n  ' + F2])]);
var mLose = miss(LOSE), sLose = U.plane(kopie(mLose)), nLose = null;
try { nLose = U.wende(Q.analysiere(LOSE), sLose); } catch (e) { nLose = null; }
if (typeof nLose === 'string') {
  var pAbsatz = (function () { var b2 = Q.analysiere(nLose), t = null; b2.el.forEach(function (el, i) { if (el.tagName === 'p' && !t) t = Q.ausschnitt(b2, i + 1); }); return t; })();
  var vorher = (function () { var b2 = Q.analysiere(LOSE), t = null; b2.el.forEach(function (el, i) { if (el.tagName === 'p' && !t) t = Q.ausschnitt(b2, i + 1); }); return t; })();
  console.log('  loser Text: Plan ' + arten(sLose).join(',') + '; <p> vorher «' + String(vorher).replace(/\s+/g, ' ') + '», nachher «' + String(pAbsatz).replace(/\s+/g, ' ') + '»');
  if (pAbsatz && pAbsatz.indexOf('lose Wörter') >= 0 && vorher.indexOf('lose Wörter') < 0) befund('35g/Quelle, loser Text hinter implizitem </p>: <p>A<div>B</div> lose Wörter: wandert <div> weg, gehört «lose Wörter» danach zum <p> (der Parser schliesst das <p> erst am nächsten Block). Der Text ändert die Zuordnung (Abstand/Format). Nur bei Dateien mit <p> ohne </p> UND losem Text direkt in der Seite. Gemessen im Modell (Plan ' + arten(sLose).join(',') + ').');
}
ende3();

/* ================= Teil 4: Zufall ================= */
var ende4 = teil('Teil 4 Zufall');
console.log('--- Teil 4: Zufall (Saaten ' + SAATEN.join(',') + ', je ' + N + ' Änderungen) ---');
var STUECKE = ['&', '<', '>', ' ', '😀', '&amp;', 'ä', 'x', ' ', '\n', '"', "'", '👩‍👩‍👧', '&auml;'];
var CSSNAMEN = ['color', 'margin', 'padding-top', '--verbund', 'background', 'font-size', 'border', 'width'];
var CSSWERTE = ['red', '#123', '0', '1px solid #abc', 'calc(1px + 2px)', "'Century Gothic', sans-serif", 'url(data:,x) no-repeat', '12.5mm'];
function zufallsDatei(name, orig, saat, nAend, stat) {
  var z = rng(saat * 1000003 + hash(name)), cur = orig, patches = [], fl = 0, umbrueche = 0;
  function wahl(l) { return l[Math.floor(z() * l.length)]; }
  function zt() { var t = '', k = 1 + Math.floor(z() * 4); while (k--) t += wahl(STUECKE); return t; }
  function fehl(t) { fl++; fehler++; if (fl <= 5) console.log('FEHLER ' + name + ' (Saat ' + saat + '): ' + t); }
  function zaehle1(k) { stat[k] = (stat[k] || 0) + 1; }
  for (var n = 0; n < nAend; n++) {
    var flVor = fl, a = Q.analysiere(cur), seitenZahl = seitenAnzahl(cur);
    var art = wahl(['text', 'text', 'text', 'text', 'css', 'css', 'attribut', 'attribut', seitenZahl ? 'umbruch' : 'attribut', seitenZahl ? 'umbruch' : 'text']);
    var neu = null, regionen = null, pruef = null, ziffern = false;
    try {
      if (art === 'text') {
        var kand = textStellen(a).filter(function (x) { var pt = x.T.parentNode.tagName; return x.T.sourceCodeLocation && x.T.value.length && !UMHAENGEN[pt] && !OHNE_TEXT[pt] && !(pt === 'section' && klassen(x.T.parentNode).indexOf('page') >= 0); });   // loser Text direkt in section.page: siehe BEFUND «loser Text hinter implizitem </p>»
        if (!kand.length) { zaehle1('text-leer'); continue; }
        var k = wahl(kand), v = k.T.value, p0 = Math.floor(z() * (v.length + 1)), p1 = Math.min(v.length, p0 + Math.floor(z() * 4)); if (p0 > 0 && /[\uDC00-\uDFFF]/.test(v.charAt(p0))) p0--; if (p1 > 0 && /[\uDC00-\uDFFF]/.test(v.charAt(p1))) p1--; var nach = v.slice(0, p0) + zt() + v.slice(p1);
        neu = Q.ersetzeText(a, k.q, k.i, v, nach);
        if (ROH[k.T.parentNode.tagName]) { if (!neu || neu.fehler !== 'rohtext') fehl('Rohtext nicht abgelehnt: ' + JSON.stringify(neu && neu.fehler)); zaehle1('rohtext-abgelehnt'); continue; }
        regionen = [[k.T.sourceCodeLocation.startOffset, k.T.sourceCodeLocation.endOffset]];
        pruef = function (b) { var tk = Q.textknoten(b, k.q)[k.i]; if (!tk || tk.wert !== nach) fehl('Text neu gelesen: ' + JSON.stringify(tk && tk.wert) + ' statt ' + JSON.stringify(nach)); };
      } else if (art === 'css') {
        var Rs = C.regeln(a).filter(function (r) { return r.bearbeitbar; }), aktion = Rs.length ? wahl(['setze', 'setze', 'entferne', 'neu']) : 'neu';
        if (aktion === 'neu') {
          var sel = '.v' + saat + '-' + n, styles = []; a.el.forEach(function (el, i) { if (el.tagName === 'style') styles.push(spanne(a, i + 1)); });
          var kopfEl = a.el.filter(function (el) { return el.tagName === 'head'; })[0];
          neu = C.neueRegel(a, sel);
          regionen = styles.length ? [[styles[0][0], styles[styles.length - 1][1]]] : (kopfEl && kopfEl.sourceCodeLocation && kopfEl.sourceCodeLocation.endTag ? [[kopfEl.sourceCodeLocation.startOffset, kopfEl.sourceCodeLocation.endTag.endOffset]] : null);
          var zahlR = C.regeln(a).length;
          pruef = function (b) { var rr = C.regeln(b); if (!rr.some(function (r) { return r.selektor === sel; }) || rr.length !== zahlR + 1) fehl('neue Regel nicht gelesen oder Regelzahl falsch (' + zahlR + ' -> ' + rr.length + ')'); };
        } else {
          var R = wahl(Rs), name = aktion === 'entferne' && R.eigenschaften.length ? wahl(R.eigenschaften).name : (R.eigenschaften.length && z() < 0.5 ? wahl(R.eigenschaften).name : wahl(CSSNAMEN)), wert = aktion === 'entferne' ? null : wahl(CSSWERTE);
          if (aktion === 'entferne' && !R.eigenschaften.length) { zaehle1('css-nichts-zu-entfernen'); continue; }
          neu = C.setze(a, R.nr, name, wert); regionen = [[R.s, R.e]];
          var zahlR2 = C.regeln(a).length, nrR = R.nr, key = name.toLowerCase();
          pruef = function (b) {
            var rr = C.regeln(b), Rn = rr[nrR - 1];
            if (rr.length !== zahlR2 || !Rn) { fehl('CSS: Regelzahl ' + zahlR2 + ' -> ' + rr.length); return; }
            var e = Rn.eigenschaften.filter(function (x) { return x.name.toLowerCase() === key; }).pop();
            if (wert === null) { if (e) fehl('CSS: ' + name + ' nicht entfernt'); } else if (!e || e.wert !== wert) fehl('CSS: ' + name + ' = ' + JSON.stringify(e && e.wert) + ' statt ' + JSON.stringify(wert));
          };
        }
      } else if (art === 'attribut') {
        var cand = []; a.el.forEach(function (el, i) { if (el.sourceCodeLocation && el.sourceCodeLocation.startTag) cand.push(i + 1); });
        var qa = wahl(cand), el0 = a.el[qa - 1], namen = el0.attrs.map(function (x) { return x.name; });
        var an = namen.length && z() < 0.6 ? wahl(namen) : 'data-z' + n, aw = z() < 0.2 ? null : zt() + (z() < 0.5 ? 'w' : '');
        var st = el0.sourceCodeLocation.startTag;
        neu = Q.setzeAttribut(a, qa, an, aw); regionen = [[st.startOffset, st.endOffset]];
        pruef = function (b) { var v2 = attr(b.el[qa - 1], an); if (aw === null ? v2 !== null : v2 !== aw) fehl('Attribut ' + an + ' = ' + JSON.stringify(v2) + ' statt ' + JSON.stringify(aw)); };
      } else {   // umbruch
        if (seitenZahl > 60 || umbrueche >= 8) { zaehle1('umbruch-ausgelassen'); continue; }
        var par = { raum: 110 + Math.floor(z() * 220), streu: 1 + Math.floor(z() * 40), salz: String(saat) + ':' + n };
        var m = miss(cur, par), sim = U.simuliere(m), stp = struktur(sim.schritte);
        if (!stp.length) { zaehle1('umbruch-ohne-schritte'); continue; }
        var nurStruktur = stp.filter(function (x) { return x.art !== 'nummern'; }), idQ = {};
        a.el.forEach(function (el, i) { if (el.tagName === 'section' && attr(el, 'id')) idQ[attr(el, 'id')] = i + 1; });
        regionen = [];
        nurStruktur.forEach(function (x) { (x.art === 'verschiebe' ? [x.von, x.nach] : x.art === 'neueSeite' ? [x.nach] : [x.id]).forEach(function (id) { if (idQ[id]) regionen.push(spanne(a, idQ[id])); }); });
        var ohneNr = U.wende(a, nurStruktur);
        if (typeof ohneNr !== 'string') { fehl('wende lieferte ' + JSON.stringify(ohneNr)); continue; }
        if (ausserhalbMehrere(cur, ohneNr, regionen)) fehl('Umbruch ' + arten(nurStruktur).join(',') + ': Bytes ausserhalb der berührten Seiten geändert');
        neu = U.wende(a, sim.schritte);
        if (typeof neu !== 'string') { fehl('wende (mit Nummern) lieferte ' + JSON.stringify(neu)); continue; }
        if (stp.length !== nurStruktur.length) { if (neu.replace(/\d/g, '') !== ohneNr.replace(/\d/g, '')) fehl('Nummern ändern mehr als Ziffern'); }
        else if (neu !== ohneNr) fehl('Umbruch ohne Nummern-Schritt: wende(alle) != wende(Struktur)');
        regionen = null;    // oben schon geprüft (Seiten), Nummern über die Ziffern
        umbrueche++;
        var weg1 = verloren(blockMenge(cur), blockMenge(neu));
        var nachM = blockMenge(neu);
        weg1.forEach(function (x) { if (x.kopf && nachM[x.text]) zaehle1('kopf-kopie-entfernt'); else if (x.kopf) { fehl('Umbruch verliert Block mit Kopf-Klasse (Text kommt nirgends mehr vor): ' + x.text.slice(0, 100)); } else { fehl('Umbruch verliert Inhalt: ' + x.text.slice(0, 100)); if (process.env.VB_DBG) console.log('VOR:\n' + cur + '\nNACH:\n' + neu + '\nSCHRITTE ' + JSON.stringify(stp)); } });
        var plan2 = struktur(U.plane(miss(neu, par)));
        if (plan2.length) {
          zaehle1('wiederholung-nicht-leer'); fehl('Wiederholung nach dem Umbruch plant wieder ' + arten(plan2).join(','));
          var neu2 = U.wende(Q.analysiere(neu), plan2), nachM2 = typeof neu2 === 'string' ? blockMenge(neu2) : {};
          if (typeof neu2 === 'string') verloren(blockMenge(neu), blockMenge(neu2)).forEach(function (x) { if (x.kopf && nachM2[x.text]) zaehle1('kopf-kopie-entfernt'); else if (x.kopf) fehl('Zweiter Umbruch verliert Block mit Kopf-Klasse: ' + x.text.slice(0, 100)); else fehl('Zweiter Umbruch verliert Inhalt: ' + x.text.slice(0, 100)); });
        }
        zaehle1('umbruch:' + stp.map(function (x) { return x.art; }).join('+'));
      }
    } catch (e) { fehl(art + ' warf eine Ausnahme: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); continue; }
    if (neu && neu.fehler) { zaehle1(art + ':' + neu.fehler); if (art === 'text' && neu.fehler === 'skript') fehl('Text: Fehler «skript» für einen Knoten der eigenen Analyse'); continue; }
    if (typeof neu !== 'string') { fehl(art + ': kein Text zurück: ' + JSON.stringify(neu)); continue; }
    if (regionen) {
      if (regionen.length === 1) { var an2 = ausserhalbGeaendert(cur, neu, regionen[0][0], regionen[0][1]); if (an2) fehl(art + ' #' + n + ': ' + an2 + ' Bytes ausserhalb der Stelle geändert'); }
      else if (ausserhalbMehrere(cur, neu, regionen)) fehl(art + ' #' + n + ': Bytes ausserhalb der Stellen geändert');
    }
    if (pruef) pruef(Q.analysiere(neu));
    zaehle1(art); if (fl === flVor) ok++;
    if (neu !== cur) patches.push(Q.patch(cur, neu));
    cur = neu;
  }
  var r = cur;
  for (var k2 = patches.length - 1; k2 >= 0; k2--) { r = Q.wendePatch(r, patches[k2], true); if (typeof r !== 'string') { fehl('wendePatch rückwärts #' + k2 + ': ' + JSON.stringify(r)); break; } }
  if (typeof r === 'string') {
    if (r !== orig || Buffer.compare(Buffer.from(r, 'utf8'), Buffer.from(orig, 'utf8')) !== 0) fehl('rückwärts != Original'); else ok++;
  }
  return { fehler: fl, aenderungen: patches.length };
}

var grosse4 = [];   // Dateien über 1 MB (z. B. gross-155.html von Opus B, 5 MB): Zufall nur mit --voll, sonst ein Lauf dauert Minuten
var dateien4 = fs.readdirSync(PROBEN).filter(function (n) { if (!/\.html$/.test(n) || /^schwer-/.test(n)) return false; if (!VOLL && fs.statSync(path.join(PROBEN, n)).size > 1e6) { grosse4.push(n); return false; } return true; }).sort().map(function (n) { return [n, probe(n)]; });
if (grosse4.length) console.log('  ohne --voll ausgelassen (über 1 MB): ' + grosse4.join(', '));
dateien4.push(['ls208-gebaut', LS208]);
var gesamt4 = { aenderungen: 0, stat: {} }, zeile4 = {};
dateien4.forEach(function (d) {
  if (TEILE.indexOf(4) < 0) return;
  var st = {}, f = 0, an = 0, t0 = Date.now();
  SAATEN.forEach(function (saat) { var r = zufallsDatei(d[0], d[1], saat, N, st); f += r.fehler; an += r.aenderungen; });
  gesamt4.aenderungen += an; Object.keys(st).forEach(function (k) { gesamt4.stat[k] = (gesamt4.stat[k] || 0) + st[k]; });
  console.log('  ' + (d[0] + '                              ').slice(0, 30) + ' ' + an + ' Änderungen, Fehler ' + f + ' | text ' + (st.text || 0) + ', css ' + (st.css || 0) + ', attribut ' + (st.attribut || 0) + ', umbruch ' + Object.keys(st).filter(function (k) { return k.indexOf('umbruch:') === 0; }).reduce(function (s, k) { return s + st[k]; }, 0) + (st['wiederholung-nicht-leer'] ? ', Wiederholung nicht leer ' + st['wiederholung-nicht-leer'] : '') + (st['inhaltsverlust-kopfklasse'] ? ', Inhaltsverlust ' + st['inhaltsverlust-kopfklasse'] : '') + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
});
console.log('  Dateien ' + dateien4.length + ', Änderungen angewendet ' + gesamt4.aenderungen + '; abgelehnt/übersprungen: ' + JSON.stringify(Object.keys(gesamt4.stat).filter(function (k) { return /:|-/.test(k) && k.indexOf('umbruch:') !== 0; }).reduce(function (o, k) { o[k] = gesamt4.stat[k]; return o; }, {})));
console.log('  Umbruch-Arten: ' + JSON.stringify(Object.keys(gesamt4.stat).filter(function (k) { return k.indexOf('umbruch:') === 0; }).reduce(function (o, k) { o[k.slice(8)] = gesamt4.stat[k]; return o; }, {})));
ende4();

/* ================= Teil 5: Schwere Dateien ================= */
var ende5 = teil('Teil 5 schwer');
console.log('--- Teil 5: schwere Dateien ---');
var ERW = path.join(PROBEN, 'schwer-erwartet.json');
var umgehaengtGesamt = 0;
function teil5() {
  if (!fs.existsSync(ERW)) { console.log('  ho-proben/schwer-erwartet.json fehlt: Teil 5 übersprungen (kein Fehler).'); return 0; }
  var J; try { J = JSON.parse(fs.readFileSync(ERW, 'utf8')); } catch (e) { pruefe('schwer-erwartet.json ist lesbares JSON (' + e.message + ')', false); return 0; }
  var liste = Array.isArray(J) ? J : (J && Array.isArray(J.dateien) ? J.dateien : Object.keys(J && J.dateien || J || {}).map(function (k) { var v = (J.dateien || J)[k]; return typeof v === 'object' && v ? Object.assign({ datei: k }, v) : { datei: k }; }));
  var geprueft = 0;
  liste.forEach(function (e) {
    var name = e.datei || e.name || e.file; if (!name || /^_/.test(name)) return;
    var pfad = path.join(PROBEN, name);
    if (!fs.existsSync(pfad)) { pruefe('schwer: ' + name + ' existiert', false); return; }
    var kod = String(e.kodierung || 'utf8').toLowerCase(), enc = /1252|latin|ansi/.test(kod) ? 'latin1' : 'utf8';
    var src = fs.readFileSync(pfad, enc), t0 = Date.now(), fl = 0, nur = {}, nKnoten = 0, nGeprueft = 0;
    function fehl(t) { fl++; fehler++; if (fl <= 5) console.log('FEHLER schwer ' + name + ': ' + t); }
    var a; try { a = Q.analysiere(src); } catch (x) { fehl('analysiere warf: ' + x.message); return; }
    ok++;
    var stellen = [];   // jedes (q, i): alle Stellen q, in jeder alle Textknoten ihres Teilbaums (wie Q.textknoten), also Vorfahren zählen mit
    a.el.forEach(function (el, k) { var L = textliste(el, []); Q.textknoten(a, k + 1).forEach(function (t, i) { stellen.push({ q: k + 1, i: i, wert: t.wert, T: L[i] }); }); });
    var schritt = Math.max(1, +e.stichprobe || 1), gedrosselt = false, umgehaengt = 0, zurueckAnders = 0;
    if (!VOLL && src.length > 200000 && stellen.length / schritt > 40) { schritt = Math.ceil(stellen.length / 40); gedrosselt = true; }   // grosse Dateien: ein Durchgang kostet ~0,2 s
    else if (!e.stichprobe && !VOLL && stellen.length > 600) { schritt = Math.ceil(stellen.length / 600); gedrosselt = true; }
    var fehlerarten = {};
    stellen.forEach(function (s, idx) {
      nKnoten++;
      if (idx % schritt) return;
      nGeprueft++;
      var alt = s.wert, nach = alt + 'X', neu;
      try { neu = Q.ersetzeText(a, s.q, s.i, alt, nach); } catch (x) { fehl('ersetzeText (q ' + s.q + ', i ' + s.i + ') warf: ' + x.message); return; }
      if (neu && typeof neu === 'object') { fehlerarten[neu.fehler] = (fehlerarten[neu.fehler] || 0) + 1; return; }
      if (typeof neu !== 'string') { fehl('ersetzeText: weder Text noch Fehler (q ' + s.q + ')'); return; }
      var rueck = Q.wendePatch(neu, Q.patch(src, neu), true);
      if (rueck !== src) { fehl('zurück != Original (q ' + s.q + ', i ' + s.i + ')'); return; }
      var b = Q.analysiere(neu), tk = Q.textknoten(b, s.q)[s.i];
      if (!tk || tk.wert !== nach) {
        var pt = s.T && s.T.parentNode && s.T.parentNode.tagName;
        if (UMHAENGEN[pt]) { umgehaengt++; return; }   // Leerraum in html/head/table…: der Parser hängt den neuen Text um (kein Text, den der Rahmen anbietet); als BEFUND gezählt
        fehl('neu geparst ' + JSON.stringify(tk && tk.wert) + ' statt ' + JSON.stringify(nach) + ' (q ' + s.q + ', i ' + s.i + ', Eltern ' + pt + ')'); return;
      }
      var zur = Q.ersetzeText(b, s.q, s.i, nach, alt);
      if (zur !== src) {
        var zt2 = typeof zur === 'string' ? Q.textknoten(Q.analysiere(zur), s.q)[s.i] : null;
        if (zt2 && zt2.wert === alt) { zurueckAnders++; return; }   // gleicher Text, aber die Quelle schreibt eine Entität neu (M1, so gewollt): kein Fehler, gezählt
        fehl('ersetzeText zurück != Original und anderer Text (q ' + s.q + ', i ' + s.i + (typeof zur === 'string' ? ')' : ': ' + JSON.stringify(zur) + ')')); return;
      }
      ok++;
    });
    if (zurueckAnders) befund('schwer ' + name + ': bei ' + zurueckAnders + ' (q,i) schreibt ersetzeText beim Zurücksetzen (wert+X -> wert) die Quelle nicht byte-gleich zurück (Entität ohne Semikolon wird mit «;» neu geschrieben, Text bleibt gleich). Rückwärts-Patch ist byte-gleich (geprüft). Gemessen, so in 35b gewollt (M1).');
    if (umgehaengt) { umgehaengtGesamt += umgehaengt; befund('schwer ' + name + ': ' + umgehaengt + ' (q,i) Leerraum-Textknoten unter html/head (u. ä.): ersetzeText liefert einen String, aber neu geparst steht der Text woanders (der Parser hängt ihn in den body um). Folgen: byte-genau zurück geht (geprüft), aber die Ansicht zeigt den Aufbau anders. Der Rahmen bietet diese Knoten nicht an (kein sichtbarer Text). Gemessen.'); }
    var erw = e.ablehnen, erwMap = null;
    if (erw !== undefined && erw !== null) {
      if (typeof erw === 'number') { var summe = Object.keys(fehlerarten).reduce(function (s, k) { return s + fehlerarten[k]; }, 0); if (summe !== erw) fehl('abgelehnt gesamt ' + summe + ' statt ' + erw + ' (' + JSON.stringify(fehlerarten) + ')'); else ok++; }
      else if (Array.isArray(erw)) {
        var arr = erw.map(function (x) { return typeof x === 'string' ? x : (x && x.fehler); }), a1 = Object.keys(fehlerarten).sort(), a2 = arr.filter(function (x, i) { return arr.indexOf(x) === i; }).sort();
        if (JSON.stringify(a1) !== JSON.stringify(a2)) fehl('Fehlerarten ' + JSON.stringify(a1) + ' statt ' + JSON.stringify(a2) + ' (Liste als Menge gelesen)'); else ok++;
      } else if (typeof erw === 'object') {
        erwMap = {}; Object.keys(erw).forEach(function (k) { if (+erw[k] > 0) erwMap[k] = +erw[k]; });
        if (schritt > 1) { // Stichprobe: nur die Arten vergleichen (Zahlen hängen von der Auswahl ab)
          var k1 = Object.keys(fehlerarten).sort(), k2 = Object.keys(erwMap).sort(), fremd = k1.filter(function (x) { return k2.indexOf(x) < 0; });
          if (fremd.length) fehl('Stichprobe: unerwartete Fehlerarten ' + JSON.stringify(fremd) + ' (erwartet ' + JSON.stringify(erwMap) + ', gefunden ' + JSON.stringify(fehlerarten) + ')'); else ok++;
        } else if (JSON.stringify(sortiert(fehlerarten)) !== JSON.stringify(sortiert(erwMap))) fehl('Fehlerarten ' + JSON.stringify(fehlerarten) + ' statt ' + JSON.stringify(erwMap)); else ok++;
      }
    }
    geprueft++;
    console.log('  ' + (name + '                                        ').slice(0, 40) + ' ' + stellen.length + ' Textknoten, geprüft ' + nGeprueft + (schritt > 1 ? ' (jeder ' + schritt + '.' + (gedrosselt ? ', selbst gedrosselt, --voll für alle' : '') + ')' : '') + ', abgelehnt ' + JSON.stringify(fehlerarten) + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s' + (fl ? ', FEHLER ' + fl : ''));
  });
  return geprueft;
}
function sortiert(o) { var r = {}; Object.keys(o).sort().forEach(function (k) { r[k] = o[k]; }); return r; }
var zahl5 = TEILE.indexOf(5) >= 0 ? teil5() : 0;
ende5();

/* ================= Teil 2b (async): Lage -> 35h ================= */
async function felderProbe() {
  if (!felderGeladen) return;
  var F = ctxF.LW.hoFelder, L = ctxF.PDFLib, paar = vm.runInContext('(function (b, h) { return [b, h]; })', ctxF);
  pruefe('35h: Schnittstelle setze/pruefe/planen', typeof F.setze === 'function' && typeof F.pruefe === 'function' && typeof F.planen === 'function');
  var d = await L.PDFDocument.create(); d.addPage(paar(595.28, 841.89)); d.addPage(paar(595.28, 841.89));
  var pdf = await d.save();
  var lage = PDF.leseLage(domMit(kodiere(LAGE)));
  var plan = F.planen(lage, [{ x: 0, y: 0, b: 595.28, h: 841.89 }, { x: 0, y: 0, b: 595.28, h: 841.89 }]);
  gleich('35h planen aus leseLage: Namen', plan.map(function (x) { return x.name; }), ['t1-f01', 't1-f02', 'g1_ja']);
  var aus = await F.setze(pdf, JSON.parse(JSON.stringify(lage)));
  pruefe('35h setze: PDF-Bytes mit Feldern (grösser als ohne)', aus && aus.length > pdf.length);
  var pr = await F.pruefe(aus, JSON.parse(JSON.stringify(lage)));
  pruefe('35h pruefe: Ergebnis hat ok (' + (pr && pr.ok) + ')' + (pr && !pr.ok ? ' ' + JSON.stringify(pr.befunde) : ''), pr && pr.ok === true);
  var fehl1 = null; try { await F.setze(pdf, { seiten: [{ i: 1, id: 'a', b: 1, h: 1 }], felder: [] }); } catch (e) { fehl1 = e; }
  pruefe('35h: Seitenzahl Messung != PDF -> abgelehnt mit Code seitenzahl', !!fehl1 && fehl1.code === 'seitenzahl');
}

(async function () {
  var t = Date.now();
  try { await felderProbe(); } catch (e) { pruefe('35h-Probe ohne Ausnahme: ' + (e && e.message), false); }
  zeiten['Teil 2b Felder'] = Date.now() - t;
  var sek = ((Date.now() - T0) / 1000).toFixed(1);
  console.log('Teile: Kette ' + zahl1 + ' Prüfungen; Schweres: ' + zahl5 + ' Dateien; Befunde: ' + befunde.length + '; Zeit ' + sek + ' s (' + Object.keys(zeiten).map(function (k) { return k + ' ' + (zeiten[k] / 1000).toFixed(1); }).join(', ') + ')');
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})();
