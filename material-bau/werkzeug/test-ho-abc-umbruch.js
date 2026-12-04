/* Test T3.10 / T3.1 / T3.11 (Inhaltsverlust beim Umbruch), T1/T3.6/T3.8/T4 (echtes fuer35g) und T2 (loser Text) fuer src/js/35g-ho-umbruch.js.
   Aufruf: node material-bau/werkzeug/test-ho-abc-umbruch.js   Kein Browser. Harness (Messer, Attrappen) wie test-ho-umbruch.js:
   data-h = Blockhoehe, data-raum = Hoehe von Oberkante Kopf bis Oberkante .faden2; platz = data-raum - Kopf-Hoehen. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) {
  var x = JSON.stringify(a), y = JSON.stringify(b);
  if (x === y) ok++; else { fehler++; console.log('FEHLER: ' + name + '\n  erwartet ' + y + '\n  gemessen ' + x); }
}

/* --- Umgebung --- */
var kontext = { console: console, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, TextEncoder: TextEncoder,
  document: {}, navigator: {}, setTimeout: setTimeout, clearTimeout: clearTimeout };
kontext.window = kontext;
vm.createContext(kontext);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu/parse5.js'), 'utf8'), kontext, { filename: 'parse5.js' });
var echteQuelle = fs.existsSync(path.join(P, 'src/js/35b-ho-quelle.js'));
if (echteQuelle) vm.runInContext(fs.readFileSync(path.join(P, 'src/js/35b-ho-quelle.js'), 'utf8'), kontext, { filename: '35b-ho-quelle.js' });
else vm.runInContext('(' + attrappe.toString() + ')();', kontext, { filename: 'attrappe-ho-quelle.js' });
var modul = path.join(P, 'src/js/35g-ho-umbruch.js');
if (!fs.existsSync(modul)) { console.log('ROT: src/js/35g-ho-umbruch.js fehlt'); process.exit(1); }
vm.runInContext(fs.readFileSync(modul, 'utf8'), kontext, { filename: '35g-ho-umbruch.js' });
var LW = kontext.LW, Q = LW.hoQuelle, U = LW.hoUmbruch;
console.log('hoQuelle: ' + (echteQuelle ? 'echtes Modul 35b' : 'Attrappe nach Task 1.1'));

/* Attrappe LW.hoQuelle (nur was der Umbruch braucht), Code aus BAUPLAN-fassung1.md Task 1.1 */
function attrappe() {
  var LW = window.LW = window.LW || {};
  var Q = LW.hoQuelle = {};
  function kinder(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
  function ort(n) { return n && n.sourceCodeLocation; }
  Q.analysiere = function (src) {
    src = String(src);
    var doc = window.parse5.parse(src, { sourceCodeLocationInfo: true }), el = [], gesehen = {};
    (function lauf(n) { kinder(n).forEach(function (k) { if (k.tagName) { if (ort(k) && ort(k).startTag && !gesehen[ort(k).startOffset]) { gesehen[ort(k).startOffset] = 1; el.push(k); } lauf(k); } }); })(doc);
    el.sort(function (x, y) { return ort(x).startOffset - ort(y).startOffset; });
    return { src: src, doc: doc, el: el };
  };
  function knoten(a, q) { var n = a.el[q - 1]; if (!n) throw new Error('Stelle ' + q + ' gibt es nicht'); return n; }
  function setze(src, s, e, neu) { return src.slice(0, s) + neu + src.slice(e); }
  function innen(n) { var L = ort(n); return { s: L.startTag.endOffset, e: L.endTag ? L.endTag.startOffset : L.endOffset, offen: !L.endTag }; }
  function escAttr(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  Q.ausschnitt = function (a, q) { var L = ort(knoten(a, q)); return a.src.slice(L.startOffset, L.endOffset); };
  Q.ersetzeBereich = function (a, s, e, neu) { return setze(a.src, s, e, neu); };
  Q.ersetzeInnen = function (a, q, html) {
    var r = innen(knoten(a, q)), rest = r.offen ? (/\s*$/.exec(a.src.slice(r.s, r.e)) || [''])[0] : '';
    return setze(a.src, r.s, r.e, html + rest);
  };
  Q.ersetzeAussen = function (a, q, html) { var L = ort(knoten(a, q)); return setze(a.src, L.startOffset, L.endOffset, html); };
  Q.entferne = function (a, q) { return Q.ersetzeAussen(a, q, ''); };
  Q.fuegeEin = function (a, q, html, wo) {
    var n = knoten(a, q), L = ort(n), r = innen(n);
    var at = wo === 'vor' ? L.startOffset : wo === 'nach' ? L.endOffset : wo === 'anfang' ? r.s : r.e;
    return setze(a.src, at, at, html);
  };
  Q.setzeAttribut = function (a, q, name, wert) {
    var n = knoten(a, q), st = ort(n).startTag, ao = st.attrs && st.attrs[name.toLowerCase()], src = a.src;
    if (ao) {
      if (wert === null) { var s = ao.startOffset; while (s > 0 && /\s/.test(src.charAt(s - 1))) s--; return setze(src, s, ao.endOffset, ''); }
      return setze(src, ao.startOffset, ao.endOffset, name + '="' + escAttr(wert) + '"');
    }
    if (wert === null) return src;
    var e = st.endOffset - 1; if (src.charAt(e - 1) === '/') e--;
    while (e > st.startOffset && /\s/.test(src.charAt(e - 1))) e--;
    return setze(src, e, e, ' ' + name + '="' + escAttr(wert) + '"');
  };
}

/* --- Musterquellen --- */
function attr(n, name) { var a = (n.attrs || []).filter(function (x) { return x.name === name; })[0]; return a ? a.value : null; }
function klassen(n) { return (attr(n, 'class') || '').split(/\s+/).filter(Boolean); }
function elKinder(n) { return (n.childNodes || []).filter(function (k) { return k.tagName; }); }
function b(tag, kl, h, m, innen, extra) {
  return '<' + tag + (kl ? ' class="' + kl + '"' : '') + ' data-h="' + h + '"' + (m ? ' data-m="' + m + '"' : '') + (extra || '') + '>' + (innen || m || '') + '</' + tag + '>';
}
var TH = '<div class="thumbs" data-h="0"><a href="#k1">1</a><span>Daumen</span></div>';
var F2 = '<div class="faden2 slim" data-h="0"><i>Faden</i></div>';
function band(h) { return '<div class="band wi" data-h="' + (h || 10) + '"><span class="ref">LS 2.08 · Wissen</span> <span class="fz">Seite 1 von 1</span></div>'; }
function seite(id, raum, kinder, extra) {
  return '<section class="page" id="' + id + '" data-raum="' + raum + '"' + (extra || '') + '>\n  ' + kinder.join('\n  ') + '\n</section>';
}
function datei(seiten) { return '<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><title>Muster</title><style>.page{x:1}</style></head><body>\n' + seiten.join('\n') + '\n<script>var s = "<section class=page id=fake>";</script>\n</body></html>\n'; }
function p(h, m, extra) { return b('p', 'ww-p', h, m, null, extra); }

/* Test-Messer: wie die Leitung im Rahmen messen wird, nur mit Zahlen aus data-h/data-raum */
function miss(src, opt) {
  var a = Q.analysiere(src), seiten = [], ids = [];
  a.el.forEach(function (n, i) {
    if (n.tagName !== 'section' || klassen(n).indexOf('page') < 0) return;
    var bl = elKinder(n).map(function (k) {
      var o = { q: a.el.indexOf(k) + 1, tag: k.tagName, klassen: klassen(k), h: +(attr(k, 'data-h') || 0), felder: +(attr(k, 'data-felder') || 0) };
      var art = attr(k, 'data-teile');   // nacht/ablehnungen (35g:127): Teile wie die Brücke sie misst; Blockhöhe = data-rest + Summe der Teile
      if (art === 'zeilen') o.teile = { art: art, liste: attr(k, 'data-zeilen').split(',').map(function (z) { var x = z.split(':'); return { i: +x[0], o: +x[1], h: +x[2] }; }) };
      else if (art) {
        var teile = [];
        (function lauf(e) { elKinder(e).forEach(function (c) { if (art === 'reihen' && (c.tagName === 'thead' || c.tagName === 'tfoot')) return; if (art === 'reihen' ? c.tagName === 'tr' : true) teile.push({ q: a.el.indexOf(c) + 1, h: +(attr(c, 'data-h') || 0) }); else if (art === 'reihen') lauf(c); }); })(k);
        o.teile = { art: art, liste: teile };
        o.h = +(attr(k, 'data-rest') || 0) + teile.reduce(function (x, t) { return x + t.h; }, 0);
      }
      return o;
    });
    var r = U.rollen(bl), kopf = 0;
    bl.forEach(function (x, j) { if (r[j] === 'kopf') kopf += x.h; });
    var s = { q: i + 1, id: attr(n, 'id'), klassen: klassen(n), auto: attr(n, 'data-lw-auto') === '1',
      faden2: bl.some(function (x) { return x.klassen.indexOf('faden2') >= 0; }),
      platz: +(attr(n, 'data-raum') || 0) - kopf, kinder: bl };
    if (attr(n, 'data-ueber') === '1') s.ueberlauf = true;
    seiten.push(s); if (s.id) ids.push(s.id);
  });
  return { seiten: seiten, ids: ids, verteilt: !!(opt && opt.verteilt) };
}
function bild(src) {
  var a = Q.analysiere(src), o = {};
  a.el.forEach(function (n) {
    if (n.tagName !== 'section' || klassen(n).indexOf('page') < 0) return;
    o[attr(n, 'id')] = elKinder(n).map(function (k) { return attr(k, 'data-m') || klassen(k)[0] || k.tagName; });
  });
  return o;
}
function arten(schritte) { return schritte.map(function (s) { return s.art; }); }
function struktur(schritte) { return schritte.filter(function (s) { return s.art !== 'meldung'; }); }
function meldungen(schritte, typ) { return schritte.filter(function (s) { return s.art === 'meldung' && (!typ || s.typ === typ); }); }
function rund(src, opt) { var s = U.plane(miss(src, opt)); return { schritte: s, neu: U.wende(Q.analysiere(src), s) }; }
function wiederholung(name, neu, opt) {
  var s2 = U.plane(miss(neu, opt));
  gleich(name + ': Wiederholung ohne Schritte', s2, []);
  gleich(name + ': wende ohne Schritte = Quelle', U.wende(Q.analysiere(neu), []), neu);
}


/* ===== Teil 1: T3.10 Inhaltsverlust ===== */
var KOEPFE = ['lzbar', 'opener', 'kopf', 'ww-top', 'band', 'h1'];
function blockMit(kl) { return kl === 'h1' ? '<h1 data-h="40">INHALT-' + kl + '</h1>' : '<div class="' + kl + '" data-h="40">INHALT-' + kl + '</div>'; }
function zaehle(src, s) { return src.split(s).length - 1; }
/* Mehrere Runden bis ohne Schritte; liefert { src, runden, schritte[] } */
function lauf(src, opt, max) {
  var cur = src, alle = [], n = 0;
  for (; n < (max || 8); n++) {
    var s = U.plane(miss(cur, opt)), st = struktur(s);
    alle.push(arten(s));
    if (!st.length) break;
    cur = U.wende(Q.analysiere(cur), s);
  }
  return { src: cur, runden: n, schritte: alle };
}
KOEPFE.forEach(function (kl) {
  var SRC = datei([seite('k1', 90, [TH, band(), p(50, 'A'), blockMit(kl), F2])]);
  var r = lauf(SRC);
  gleich('T3.10 «' + kl + '»: Block im Fluss bleibt erhalten (genau einmal)', zaehle(r.src, 'INHALT-' + kl), 1);
  gleich('T3.10 «' + kl + '»: Absatz A bleibt erhalten', zaehle(r.src, 'data-m="A"'), 1);
  gleich('T3.10 «' + kl + '»: Umbruch ist nach hoechstens 2 Runden stabil (T3.1/T3.11)', r.runden <= 2, true);
  gleich('T3.10 «' + kl + '»: letzte Runde ohne Schritte', r.schritte[r.schritte.length - 1], []);
});
/* Dateiblock aus dem Befund: Block "kopf" mit Umlauten mitten auf der Seite, mehrere Seiten, 7 Umbrueche */
(function () {
  var inh = '<div class="kopf" data-h="40">Inhalt t#p # äö &amp; Grüsse</div>';
  var SRC = datei([seite('k1', 100, [TH, band(), p(30, 'A1'), p(30, 'A2'), inh, p(30, 'A3'), p(30, 'A4'), F2])]);
  var r = lauf(SRC);
  gleich('T3.11 Kopf-Block mit Umlauten: Inhalt erhalten', zaehle(r.src, 'Inhalt t#p # äö &amp; Grüsse'), 1);
  gleich('T3.11 alle vier Absaetze erhalten', ['A1', 'A2', 'A3', 'A4'].map(function (m) { return zaehle(r.src, 'data-m="' + m + '"'); }), [1, 1, 1, 1]);
  gleich('T3.11 Wiederholung nach dem Umbruch leer', r.schritte[r.schritte.length - 1], []);
})();
/* Direkt: entferneSeite darf nie eine Seite mit Block treffen. Seite k1b (Werkzeug) mit lzbar als einzigem Block */
(function () {
  var SRC = datei([seite('k1', 200, [TH, band(), p(30, 'A1'), F2]), seite('k1b', 200, [TH, band(), '<div class="lzbar" data-h="40">LZ-INHALT</div>', F2], ' data-lw-auto="1"')]);
  var s = U.plane(miss(SRC)), neu = U.wende(Q.analysiere(SRC), s);
  gleich('Werkzeug-Seite mit lzbar nach Kopf: nie entfernt', zaehle(neu, 'LZ-INHALT'), 1);
  var sicher = U.sicher || function () { return 'U.sicher fehlt'; };
  /* Schutz U.sicher: ein Plan, der eine Seite mit Inhalt entfernen will, wird bereinigt */
  var a0 = Q.analysiere(SRC);
  function qVon(a, id) { return a.el.indexOf(a.el.filter(function (n) { return n.tagName === 'section' && attr(n, 'id') === id; })[0]) + 1; }
  gleich('U.sicher: entferneSeite einer Seite mit lzbar wird verworfen', sicher(a0, [{ art: 'entferneSeite', q: qVon(a0, 'k1b'), id: 'k1b' }]), []);
  gleich('U.sicher: gewollter Plan bleibt unveraendert', sicher(a0, s), s);
  var leer = datei([seite('k1', 200, [TH, band(), p(30, 'A1'), F2]), seite('k1b', 200, [TH, band(), F2], ' data-lw-auto="1"')]), aL = Q.analysiere(leer);
  gleich('U.sicher: leere Werkzeug-Seite darf weg', sicher(aL, [{ art: 'entferneSeite', q: qVon(aL, 'k1b'), id: 'k1b' }]).length, 1);
})();

/* Zufall: Fluss-Bloecke mit Kopf-Klassen, Vorlagen mit band / kopf / ohne Kopf; jeder Fluss-Block (eindeutiges data-m) bleibt genau einmal, Umbruch stabil */
(function () {
  var seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function wahl(l) { return l[Math.floor(rnd() * l.length)]; }
  var verloren = 0, doppelt = 0, instabil = 0, laeufe = 0, bsp = null;
  for (var t = 0; t < 400; t++) {
    var kopfArt = wahl(['band', 'kopf', 'keiner', 'lzbar']), kopfH = kopfArt === 'keiner' ? [] : [kopfArt === 'band' ? band() : '<div class="' + kopfArt + '" data-h="10">KOPF</div>'];
    var bl = [], n = 3 + Math.floor(rnd() * 6), ms = [];
    for (var i = 0; i < n; i++) {
      var m = 'M' + t + 'x' + i, kl = i === 0 ? 'p' : wahl(['p', 'p', 'lzbar', 'opener', 'kopf', 'ww-top', 'band', 'h1']), h = 20 + Math.floor(rnd() * 50);
      ms.push(m);
      bl.push(kl === 'p' ? b('p', 'ww-p', h, m) : kl === 'h1' ? b('h1', '', h, m) : b('div', kl, h, m));
    }
    var SRC = datei([seite('k1', 100 + Math.floor(rnd() * 80), [TH].concat(kopfH, bl, [F2]))]);
    var r = lauf(SRC, undefined, 12); laeufe++;
    ms.forEach(function (m) { var c = zaehle(r.src, 'data-m="' + m + '"'); if (c === 0) { verloren++; bsp = bsp || SRC; } else if (c > 1) doppelt++; });
    if (r.schritte[r.schritte.length - 1].length) instabil++;
  }
  gleich('Zufall T3.10: ' + laeufe + ' Laeufe, verlorene Fluss-Bloecke', verloren, 0);
  gleich('Zufall T3.10: doppelte Bloecke', doppelt, 0);
  gleich('Zufall T3.1/T3.11: Laeufe, die nicht zur Ruhe kommen', instabil, 0);
  if (bsp && process.env.DBG) console.log(bsp);
})();

/* Seiten ohne Id duerfen die Nummernkarte nicht durcheinanderbringen (Zufall-Wiederholung nicht leer: Schluessel war die Id, id-lose Seiten kollidierten) */
(function () {
  function ohne(raum, k) { return '<section class="page" data-raum="' + raum + '">\n  ' + [TH, band(), p(30, k), F2].join('\n  ') + '\n</section>'; }
  var SRC = datei([ohne(200, 'A1'), ohne(200, 'B1'), ohne(200, 'C1')]), s = U.plane(miss(SRC));
  gleich('Seiten ohne Id, nichts zu tun: keine Schritte (auch keine Nummernkarte)', struktur(s), []);
  var mix = datei([seite('k1', 200, [TH, band(), p(30, 'A1'), F2]), ohne(200, 'B1'), ohne(200, 'C1'), seite('k2', 200, [TH, band(), p(30, 'D1'), F2])]);
  gleich('Seiten ohne Id zwischen Seiten mit Id: keine Schritte', struktur(U.plane(miss(mix))), []);
})();

/* Rueckgaengig nach dem Umbruch ergibt die Original-Bytes (Patch-Paar wie 35d: Q.patch / Q.wendePatch) */
KOEPFE.forEach(function (kl) {
  var SRC = datei([seite('k1', 90, [TH, band(), p(50, 'A'), blockMit(kl), F2])]), cur = SRC, patches = [];
  for (var i = 0; i < 4; i++) {
    var s = U.plane(miss(cur)); if (!struktur(s).length) break;
    var neu = U.wende(Q.analysiere(cur), s); patches.push(Q.patch(cur, neu)); cur = neu;
  }
  var zur = cur; patches.slice().reverse().forEach(function (pt) { zur = Q.wendePatch(zur, pt, true); });
  gleich('Rueckgaengig «' + kl + '»: Original-Bytes (' + patches.length + ' Umbrueche)', zur === SRC, true);
  gleich('Rueckgaengig «' + kl + '»: es gab einen Umbruch', patches.length >= 1, true);
});

/* ===== Teil 3: T2 loser Text hinter implizitem </p> ===== */
(function () {
  function ersterAbsatz(src) { var a = Q.analysiere(src), t = null; a.el.forEach(function (el, i) { if (el.tagName === 'p' && !t) t = Q.ausschnitt(a, i + 1); }); return t; }
  /* a) <p> ohne </p>, dann der wegwandernde Block, dann loser Text */
  var LOSE = datei([seite('k1', 100, [TH, band(), '<p class="ww-p" data-h="60">Absatz A\n  <div class="x" data-h="60" data-m="B">Block B</div>\n  lose Wörter\n  ' + F2])]);
  var s = U.plane(miss(LOSE)), neu = U.wende(Q.analysiere(LOSE), s);
  gleich('T2: Block wandert (Plan hat verschiebe)', arten(s).indexOf('verschiebe') >= 0, true);
  gleich('T2: loser Text steht noch genau einmal', zaehle(neu, 'lose Wörter'), 1);
  pruefe('T2: loser Text gehoert nicht zum <p> «Absatz A» (<p> danach: «' + String(ersterAbsatz(neu)).replace(/\s+/g, ' ') + '»)', ersterAbsatz(neu).indexOf('lose Wörter') < 0);
  var a1 = Q.analysiere(LOSE), dq = a1.el.filter(function (n) { return n.tagName === 'div' && klassen(n).indexOf('x') >= 0; })[0], dL = dq.sourceCodeLocation;
  function ziff(t) { return t.replace(/\d+/g, '#'); }   // die Nummernkarte schreibt Seite 1 von 1 -> 1 von 2 um
  gleich('T2: Bytes ausserhalb des verschobenen Blocks gleich (Block wird durch </p> ersetzt; ohne Ziffern der Nummernkarte)', ziff(neu.slice(0, dL.startOffset + 4)) === ziff(LOSE.slice(0, dL.startOffset) + '</p>'), true);
  gleich('T2: Rest hinter dem Block gleich', ziff(neu).indexOf(ziff(LOSE.slice(dL.endOffset, a1.src.indexOf('</section>') + 10))) === ziff(LOSE.slice(0, dL.startOffset)).length + 4, true);
  gleich('T2: Block B steht einmal (auf der neuen Seite)', zaehle(neu, 'data-m="B"'), 1);
  /* b) das Ergebnis ist stabil, kein zweiter Umbruch */
  gleich('T2: Wiederholung ohne Schritte', struktur(U.plane(miss(neu))), []);
  /* c) <p> MIT </p>: nichts wird eingefuegt */
  var MIT = datei([seite('k1', 100, [TH, band(), '<p class="ww-p" data-h="60">Absatz A</p>\n  <div class="x" data-h="60" data-m="B">Block B</div>\n  lose Wörter\n  ' + F2])]);
  var n2 = U.wende(Q.analysiere(MIT), U.plane(miss(MIT)));
  gleich('T2: <p> mit </p>: kein zusaetzliches </p>', zaehle(n2, '</p>'), 1);
  /* d) <p> ohne </p>, danach Block und gleich der naechste Block (kein loser Text): nichts eingefuegt */
  var KEIN = datei([seite('k1', 100, [TH, band(), '<p class="ww-p" data-h="60">Absatz A\n  <div class="x" data-h="60" data-m="B">Block B</div>\n  <div class="y" data-h="10">C</div>\n  ' + F2])]);
  var n3 = U.wende(Q.analysiere(KEIN), U.plane(miss(KEIN)));
  gleich('T2: kein loser Text hinter dem Block: kein </p> eingefuegt', zaehle(n3, '</p>'), 0);
  /* e) zwei hintereinander wegwandernde Bloecke, loser Text erst hinter dem zweiten: </p> am ersten */
  var ZWEI = datei([seite('k1', 150, [TH, band(), '<p class="ww-p" data-h="100">Absatz A\n  <div class="x" data-h="60" data-m="B">Block B</div>\n  <div class="x" data-h="60" data-m="C">Block C</div>\n  lose Wörter\n  ' + F2])]);
  var sZ = U.plane(miss(ZWEI)), nZ = U.wende(Q.analysiere(ZWEI), sZ);
  gleich('T2 zwei Bloecke: beide wandern', sZ.filter(function (x) { return x.art === 'verschiebe'; }).reduce(function (n, x) { return n + x.kinder.length; }, 0), 2);
  pruefe('T2 zwei Bloecke: loser Text nicht im <p> («' + String(ersterAbsatz(nZ)).replace(/\s+/g, ' ') + '»)', ersterAbsatz(nZ).indexOf('lose Wörter') < 0);
  gleich('T2 zwei Bloecke: genau ein </p> neu', zaehle(nZ, '</p>'), 1);
  /* f) <p> ohne </p> wandert selbst mit seinem Block weg: kein leeres <p></p> */
  var BEIDE = datei([seite('k1', 100, [TH, band(), p(50, 'A1'), '<p class="ww-p" data-h="50" data-m="P2">Absatz P2\n  <div class="x" data-h="50" data-m="B">Block B</div>\n  lose Wörter\n  ' + F2])]);
  var nB = U.wende(Q.analysiere(BEIDE), U.plane(miss(BEIDE)));
  gleich('T2 <p> wandert mit: Bytes des <p> stehen einmal, kein leeres <p></p>', [zaehle(nB, '<p></p>'), zaehle(nB, 'data-m="P2"')], [0, 1]);
})();

console.log('abc-umbruch: ' + ok + ' ok, ' + fehler + ' Fehler');
process.exit(fehler ? 1 : 0);
