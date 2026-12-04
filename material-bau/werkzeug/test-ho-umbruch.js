/* Test für src/js/35g-ho-umbruch.js (Etappe 5, Task 5.1): Umbruch für Lernpfad-Seiten, reine Logik.
   Aufruf: node material-bau/werkzeug/test-ho-umbruch.js   Kein Browser.
   LW.hoQuelle: liegt src/js/35b-ho-quelle.js vor (Opus A), wird das echte Modul geladen, sonst eine kleine Attrappe
   nach BAUPLAN Task 1.1 (Code aus Fassung 1 + ausschnitt + ersetzeBereich).
   Messung: ein Test-Messer liest data-h (Blockhöhe inkl. margin-bottom) und data-raum (Höhe von Oberkante Kopf bis Oberkante .faden2)
   aus den Musterquellen; platz = data-raum − Kopf-Höhen. So lässt sich nach wende() erneut messen (Wiederholung). */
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
/* Übersicht: je Seite die Kennzeichen der Kinder (data-m, sonst erste Klasse) */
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
function sectionText(src, id) { var m = new RegExp('<section[^>]* id="' + id + '"[\\s\\S]*?</section>').exec(src); return m ? m[0] : null; }

/* 1 Rollen und Gruppen an LS 2.08, Seite w1 (aus ls208-geruest.json) */
var GERUEST = JSON.parse(fs.readFileSync(path.join(P, 'aenderungen/html-original/ls208-geruest.json'), 'utf8'));
var gq = 0;
function gBloecke(s) { return s.kinder.map(function (k) { return { q: ++gq, tag: k.tag, klassen: [].concat(k.klassen || []), h: 10 }; }); }
var w1 = GERUEST.seiten.filter(function (s) { return s.id === 'w1'; })[0];
gleich('Rollen w1', U.rollen(gBloecke(w1)),
  ['fest', 'kopf', 'kopf', 'fluss', 'fluss', 'fluss', 'fluss', 'fluss', 'fluss', 'fluss', 'schluss', 'schluss', 'fest']);
gleich('Gruppen w1 (h3 mit Folgeblock, Beschriftung mit Tabelle davor)',
  U.gruppen(gBloecke(w1)).map(function (g) { return g.kinder.map(function (x) { return x.tag + (x.klassen[0] ? '.' + x.klassen[0] : ''); }); }),
  [['div.kq'], ['p.ww-p'], ['div.ww-tiles'], ['h3', 'p.ww-p'], ['table.tw', 'p.ww-cap']]);
var v1 = GERUEST.seiten.filter(function (s) { return s.id === 'v1'; })[0];
gleich('Rollen v1: thsrc in der Mitte ist Fluss, am Ende Schluss', U.rollen(gBloecke(v1)),
  ['fest', 'kopf', 'fluss', 'fluss', 'fluss', 'fluss', 'fluss', 'fluss', 'schluss', 'schluss', 'fest']);
var t1o = GERUEST.seiten.filter(function (s) { return s.id === 't1o'; })[0];
gleich('Rollen t1o: Kopf nur als Folge oben', U.rollen(gBloecke(t1o)).slice(0, 6), ['fest', 'kopf', 'kopf', 'fluss', 'fluss', 'fluss']);
['t1e', 't1a1', 't1a2b', 't1a3b', 't1sb'].forEach(function (id) {   // Entscheid David 03.12.2026: .end bleibt unten (Schluss)
  var s = GERUEST.seiten.filter(function (x) { return x.id === id; })[0], b = gBloecke(s), r = U.rollen(b);
  gleich('Rollen ' + id + ': .end ist Schluss', r[b.length - 2], 'schluss');
});
gleich('Überschrift am Ende bildet eigene Gruppe', U.gruppen([{ tag: 'p', klassen: [], h: 1 }, { tag: 'h3', klassen: [], h: 1 }]).length, 2);
gleich('Beschriftung ohne Tabelle davor bleibt eigene Gruppe', U.gruppen([{ tag: 'p', klassen: [], h: 1 }, { tag: 'p', klassen: ['ww-cap'], h: 1 }]).length, 2);

/* 2 Ids: alle 37 Ids aus LS 2.08 */
var ids37 = GERUEST.seiten.map(function (s) { return s.id; });
gleich('37 Ids im Gerüst', ids37.length, 37);
var gMess = { seiten: GERUEST.seiten.map(function (s, i) {
  var bl = gBloecke(s);
  return { q: 1000 + i, id: s.id, klassen: [].concat(s.klassen || []), auto: false, faden2: bl.some(function (x) { return x.klassen.indexOf('faden2') >= 0; }), platz: 1000, kinder: bl };
}), ids: ids37 };
var ketten = U.ketten(gMess.seiten).map(function (k) { return k.seiten.map(function (i) { return gMess.seiten[i].id; }); });
gleich('Ketten LS 2.08 (Anzahl)', ketten.length, 24);
gleich('Ketten LS 2.08 (mehrseitig)', ketten.filter(function (k) { return k.length > 1; }),
  [['k1', 'k1b', 'k1c', 'k1d'], ['w1', 'w1b', 'w1c'], ['t1a2', 't1a2b'], ['w5', 'w5b'], ['t1a3', 't1a3b'], ['t1s', 't1sb'], ['v1', 'v1b', 'v1c'], ['glossar', 'glossarb']]);
pruefe('cover (ohne faden2) gehört zu keiner Kette', ketten.every(function (k) { return k.indexOf('cover') < 0; }));
function nid(kette, alle) { return U.neueId(kette[0], kette, alle || ids37); }
gleich('neue Id k1 → k1e', nid(['k1', 'k1b', 'k1c', 'k1d']), 'k1e');
gleich('neue Id w1 → w1d', nid(['w1', 'w1b', 'w1c']), 'w1d');
gleich('neue Id glossar → glossarc (nicht glossas)', nid(['glossar', 'glossarb']), 'glossarc');
gleich('neue Id t1s → t1sc', nid(['t1s', 't1sb']), 't1sc');
gleich('neue Id lit → litb (nicht liu)', nid(['lit']), 'litb');
gleich('neue Id t1a2 → t1a2c', nid(['t1a2', 't1a2b']), 't1a2c');
gleich('neue Id toc → tocb', nid(['toc']), 'tocb');
gleich('neue Id k1, k1e schon vergeben → k1f', nid(['k1', 'k1b', 'k1c', 'k1d'], ids37.concat(['k1e'])), 'k1f');
gleich('neue Id kein Buchstabe frei → null', U.neueId('a', ['a', 'az'], ['a', 'az']), null);
pruefe('jede neue Id ist frei und nicht im Gerüst', ketten.every(function (k) { var n = nid(k); return n && ids37.indexOf(n) < 0 && n.length === k[0].length + 1; }));
/* Kollisionen aus dem Inventar */
var t2 = U.ketten([{ id: 't2w4', faden2: true }, { id: 't2w4w', faden2: true }, { id: 't2w5', faden2: true }]);
gleich('t2w4w ist Fortsetzung von t2w4 (Entscheid David)', t2.map(function (k) { return k.seiten; }), [[0, 1], [2]]);
gleich('neue Id nach t2w4w → t2w4x', U.neueId('t2w4', ['t2w4', 't2w4w'], ['t2w4', 't2w4w']), 't2w4x');
gleich('glossar/glossarb/lit: lit ist keine Fortsetzung', U.ketten([{ id: 'glossar', faden2: true }, { id: 'glossarb', faden2: true }, { id: 'lit', faden2: true }]).map(function (k) { return k.seiten; }), [[0, 1], [2]]);
gleich('t1s/t1sb: t1s ist keine Fortsetzung von t1 (nicht angrenzend)', U.ketten([{ id: 't1', faden2: true }, { id: 't1a3', faden2: true }, { id: 't1s', faden2: true }, { id: 't1sb', faden2: true }]).map(function (k) { return k.seiten; }), [[0], [1], [2, 3]]);
gleich('Buchstabe a ist keine Fortsetzung (t1a)', U.ketten([{ id: 't1', faden2: true }, { id: 't1a', faden2: true }]).length, 2);
gleich('Fortsetzung nur mit b–z (k1a nicht)', U.ketten([{ id: 'k1', faden2: true }, { id: 'k1a', faden2: true }]).length, 2);
gleich('Fortsetzung nur angrenzend', U.ketten([{ id: 'k1', faden2: true }, { id: 'x', faden2: true }, { id: 'k1b', faden2: true }]).length, 3);

/* 3 Nullprobe an LS 2.08: Gerüst mit Platz → keine Schritte */
gleich('Nullprobe Gerüst LS 2.08', U.plane(gMess), []);

/* 4 Block wandert an den Anfang der Folgeseite (Davids Seite) */
var S1 = datei([
  seite('k1', 90, [TH, band(10), p(30, 'A1'), p(30, 'A2'), p(30, 'A3'), F2]),
  seite('k1b', 90, [TH, band(10), p(30, 'B1'), F2])
]);
var r1 = rund(S1);
gleich('wandern: Schritte', arten(r1.schritte), ['verschiebe', 'meldung']);
gleich('wandern: Schritt', r1.schritte[0].von + '→' + r1.schritte[0].nach + ' ' + r1.schritte[0].wo, 'k1→k1b anfang');
gleich('wandern: Ergebnis', bild(r1.neu), { k1: ['thumbs', 'band', 'A1', 'A2', 'faden2'], k1b: ['thumbs', 'band', 'A3', 'B1', 'faden2'] });
gleich('wandern: Hinweis Lösungsdatei', meldungen(r1.schritte, 'loesung').length, 1);
pruefe('wandern: Text vor k1 byte-gleich', r1.neu.slice(0, S1.indexOf('<section')) === S1.slice(0, S1.indexOf('<section')));
pruefe('wandern: Block 1:1 übernommen', r1.neu.indexOf(p(30, 'A3')) > r1.neu.indexOf('id="k1b"'));
pruefe('wandern: Skript-Text unverändert', r1.neu.indexOf('<script>var s = "<section class=page id=fake>";</script>') > 0);
wiederholung('wandern', r1.neu);

/* 5 Neue Seite, wenn die Kette endet */
var S2 = datei([
  seite('w1', 100, [TH, band(10), b('div', 'lzbar', 10, 'LZ'), p(30, 'A1'), p(30, 'A2'), p(30, 'A3'), F2], ' data-lz="lz1" data-baustein="wi" style="--x:1"'),
  seite('w2', 110, [TH, band(10), p(30, 'C1'), F2])
]);
var r2 = rund(S2);
gleich('neue Seite: Schritte', arten(struktur(r2.schritte)), ['neueSeite', 'verschiebe', 'nummern']);
gleich('neue Seite: Id und Ort', [r2.schritte[0].id, r2.schritte[0].nach], ['w1b', 'w1']);
gleich('neue Seite: Ergebnis', bild(r2.neu), { w1: ['thumbs', 'band', 'LZ', 'A1', 'A2', 'faden2'], w1b: ['thumbs', 'band', 'A3', 'faden2'], w2: ['thumbs', 'band', 'C1', 'faden2'] });
var neu2 = sectionText(r2.neu, 'w1b');
pruefe('neue Seite: data-lw-auto="1"', /data-lw-auto="1"/.test(neu2));
pruefe('neue Seite: ohne data-lz', !/data-lz/.test(neu2));
pruefe('neue Seite: übrige section-Attribute übernommen', /data-baustein="wi"/.test(neu2) && /style="--x:1"/.test(neu2) && /class="page"/.test(neu2));
pruefe('neue Seite: thumbs 1:1', neu2.indexOf(TH) > 0);
pruefe('neue Seite: faden2 1:1', neu2.indexOf(F2) > 0);
pruefe('neue Seite: .ref = Fortsetzung', neu2.indexOf('<span class="ref">Fortsetzung</span>') > 0);
pruefe('neue Seite: Kopf ohne lzbar', neu2.indexOf('lzbar') < 0);
pruefe('neue Seite: steht direkt nach w1', r2.neu.indexOf('id="w1b"') > r2.neu.indexOf('id="w1"') && r2.neu.indexOf('id="w1b"') < r2.neu.indexOf('id="w2"'));
gleich('neue Seite: Familienzähler', [/Seite \d von \d/.exec(sectionText(r2.neu, 'w1'))[0], /Seite \d von \d/.exec(neu2)[0], /Seite \d von \d/.exec(sectionText(r2.neu, 'w2'))[0]], ['Seite 1 von 2', 'Seite 2 von 2', 'Seite 1 von 1']);
wiederholung('neue Seite', r2.neu);

/* 6 Schluss bleibt unten, Überschrift wandert mit */
var S3 = datei([
  seite('w1', 120, [TH, band(10), p(30, 'A1'), p(30, 'A2'), b('h3', '', 10, 'H'), p(30, 'A3'), b('div', 'thsrc', 10, 'Q'), b('div', 'thfoot', 5, 'FU'), F2]),
  seite('w1b', 130, [TH, band(10), p(30, 'B1'), b('div', 'thsrc', 10, 'Q2'), F2])
]);
var r3 = rund(S3);
gleich('Schluss/Überschrift: Ergebnis', bild(r3.neu), { w1: ['thumbs', 'band', 'A1', 'A2', 'Q', 'FU', 'faden2'], w1b: ['thumbs', 'band', 'H', 'A3', 'B1', 'Q2', 'faden2'] });
wiederholung('Schluss/Überschrift', r3.neu);

/* 7 Beschriftung bleibt bei der Tabelle davor */
var TAB = '<table class="tw ww-t" data-h="40" data-m="T"><tr><td>Zelle</td></tr></table>';
var S4 = datei([
  seite('w3', 100, [TH, band(10), p(30, 'A1'), p(20, 'A2'), TAB, b('p', 'ww-cap', 10, 'CAP'), F2]),
  seite('w3b', 110, [TH, band(10), p(30, 'B1'), F2])
]);
var r4 = rund(S4);
gleich('Tabelle + Beschriftung: Ergebnis', bild(r4.neu), { w3: ['thumbs', 'band', 'A1', 'A2', 'faden2'], w3b: ['thumbs', 'band', 'T', 'CAP', 'B1', 'faden2'] });
pruefe('Tabelle 1:1 (ohne eingefügtes tbody)', r4.neu.indexOf(TAB) > r4.neu.indexOf('id="w3b"'));
wiederholung('Tabelle + Beschriftung', r4.neu);

/* 8 Zurückziehen aus Werkzeug-Seite, leere Werkzeug-Seite weg */
var S5 = datei([
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2]),
  seite('k1b', 110, [TH, band(10), p(30, 'B1'), p(30, 'B2'), F2], ' data-lw-auto="1"'),
  seite('k2', 110, [TH, band(10), p(30, 'C1'), F2])
]);
var r5 = rund(S5);
gleich('zurückziehen: Schritte', arten(struktur(r5.schritte)), ['verschiebe', 'entferneSeite', 'nummern']);
gleich('zurückziehen: Ergebnis', bild(r5.neu), { k1: ['thumbs', 'band', 'A1', 'B1', 'B2', 'faden2'], k2: ['thumbs', 'band', 'C1', 'faden2'] });
pruefe('zurückziehen: Seite k1b nicht mehr da', r5.neu.indexOf('id="k1b"') < 0);
wiederholung('zurückziehen', r5.neu);
/* teilweise zurückziehen */
var S5b = datei([
  seite('k1', 110, [TH, band(10), p(30, 'A1'), p(30, 'A2'), F2]),
  seite('k1b', 110, [TH, band(10), p(30, 'B1'), p(30, 'B2'), F2], ' data-lw-auto="1"')
]);
var r5b = rund(S5b);
gleich('teilweise zurückziehen: Ergebnis', bild(r5b.neu), { k1: ['thumbs', 'band', 'A1', 'A2', 'B1', 'faden2'], k1b: ['thumbs', 'band', 'B2', 'faden2'] });
gleich('teilweise zurückziehen: keine Nummern', arten(struktur(r5b.schritte)), ['verschiebe']);
wiederholung('teilweise zurückziehen', r5b.neu);

/* 9 Davids Seite bleibt (nicht kürzen, nicht entfernen) */
var S6 = datei([
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2]),
  seite('k1b', 110, [TH, band(10), p(30, 'B1'), F2]),
  seite('k1c', 110, [TH, band(10), F2])
]);
gleich('Davids Seiten: keine Schritte', U.plane(miss(S6)), []);
/* leere Werkzeug-Seite hinter Davids Seite: weg, Davids Seite bleibt */
var S6b = datei([
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2]),
  seite('k1b', 110, [TH, band(10), F2]),
  seite('k1c', 110, [TH, band(10), F2], ' data-lw-auto="1"')
]);
var r6b = rund(S6b);
gleich('leere Werkzeug-Seite weg, leere Davids Seite bleibt', bild(r6b.neu), { k1: ['thumbs', 'band', 'A1', 'faden2'], k1b: ['thumbs', 'band', 'faden2'] });
/* über Davids Seite hinweg wird nicht zurückgezogen */
var S6c = datei([
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2]),
  seite('k1b', 110, [TH, band(10), p(90, 'B1'), F2]),
  seite('k1c', 110, [TH, band(10), p(30, 'C1'), F2], ' data-lw-auto="1"')
]);
gleich('nicht über Davids Seite hinweg zurückziehen', U.plane(miss(S6c)), []);
/* Werkzeug-Seite hinter Werkzeug-Seite: leere überspringen */
var S6d = datei([
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2]),
  seite('k1b', 110, [TH, band(10), F2], ' data-lw-auto="1"'),
  seite('k1c', 110, [TH, band(10), p(30, 'C1'), F2], ' data-lw-auto="1"')
]);
var r6d = rund(S6d);
gleich('leere Werkzeug-Seite überspringen', bild(r6d.neu), { k1: ['thumbs', 'band', 'A1', 'C1', 'faden2'] });
wiederholung('leere Werkzeug-Seite überspringen', r6d.neu);

/* 10 Seite ohne faden2: nur melden */
var S7 = datei([
  '<section class="page" id="cover" data-ueber="1">\n  ' + b('div', 'box', 500, 'X') + '\n</section>',
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2])
]);
var s7 = U.plane(miss(S7));
gleich('ohne faden2: nur Meldung', arten(s7), ['meldung']);
gleich('ohne faden2: Meldung Überlauf', [s7[0].typ, s7[0].seite], ['ueberlauf', 'cover']);
gleich('ohne faden2: wende ändert nichts', U.wende(Q.analysiere(S7), s7), S7);
/* 10b (nacht/ablehnungen): Seite ohne faden2 mit Id und messbarem Seitenende bricht um (früher nur Meldung «Seiten ohne Fusszeile werden nicht umbrochen») */
var S7b = datei([
  '<section class="page" id="frei" data-raum="100" data-ueber="1">\n  ' + p(40, 'X1') + '\n  ' + p(40, 'X2') + '\n  ' + p(40, 'X3') + '\n</section>',
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2])
]);
var r7b = rund(S7b);
gleich('ohne faden2 umbrechen: Schritte', arten(struktur(r7b.schritte)), ['neueSeite', 'verschiebe', 'nummern']);
gleich('ohne faden2 umbrechen: keine Überlauf-Meldung', meldungen(r7b.schritte, 'ueberlauf').length, 0);
gleich('ohne faden2 umbrechen: Seiten danach', bild(r7b.neu), { frei: ['X1', 'X2'], freib: ['X3'], k1: ['thumbs', 'band', 'A1', 'faden2'] });
pruefe('ohne faden2 umbrechen: Fortsetzung data-lw-auto', /<section class="page" id="freib"[^>]*data-lw-auto="1"/.test(r7b.neu));
wiederholung('ohne faden2 umbrechen', r7b.neu);
(function () {   // Rückgängig byte-gleich (Q.patch wie 35d)
  var pt = Q.patch(S7b, r7b.neu), zur = Q.wendePatch(r7b.neu, pt, true);
  if (zur != null) gleich('ohne faden2 umbrechen: Rückgängig = Original', require('crypto').createHash('sha256').update(zur).digest('hex'), require('crypto').createHash('sha256').update(S7b).digest('hex'));
})();
var S7c = datei(['<section class="page" data-raum="100" data-ueber="1">\n  ' + p(40, 'X1') + '\n  ' + p(80, 'X2') + '\n</section>']);
gleich('ohne faden2 und ohne Id: Meldung mit Grund', meldungen(U.plane(miss(S7c)), 'ueberlauf').map(function (m) { return /keine Id/.test(m.text); }), [true]);

/* 11 Einzelne Gruppe zu gross: Meldung, kein Verschieben */
var S8 = datei([seite('k1', 110, [TH, band(10), b('h3', '', 10, 'H'), p(200, 'A1'), F2])]);
var s8 = U.plane(miss(S8));
gleich('zu gross: nur Meldung', arten(s8), ['meldung']);
gleich('zu gross: Typ', s8[0].typ, 'zuGross');

/* 11b (nacht/ablehnungen, 35g:127): ein Block, der nicht auf eine Seite passt, wird geteilt wie in Word (Tabelle nach Zeilen, Liste nach Punkten,
   Kasten nach Kindern, Absatz nach Zeilen), die nächste Runde verteilt die Teile. Rückgängig über Q.patch = Original (sha256). */
(function () {
  var sha = function (x) { return require('crypto').createHash('sha256').update(x).digest('hex'); };
  function runden(src) {
    var cur = src, n = 0, alle = [];
    for (; n < 6; n++) { var st = U.plane(miss(cur)), w = struktur(st); alle.push(st); if (!w.length) break; cur = U.wende(Q.analysiere(cur), st); }
    return { neu: cur, runden: n, schritte: alle };
  }
  function zurueck(name, alt, neu) { var pt = Q.patch(alt, neu), z = Q.wendePatch(neu, pt, true); gleich(name + ': Rückgängig = Original (sha256)', z == null ? null : sha(z), sha(alt)); }
  function tr(m) { return '<tr data-h="20" data-m="' + m + '"><td>' + m + '</td><td><b>x</b></td></tr>'; }
  var zeilen = []; for (var i = 1; i <= 8; i++) zeilen.push(tr('R' + i));
  var TAB = '<table class="tw" id="tab1" data-m="T" data-teile="reihen" data-rest="4"><colgroup><col style="width:30%"><col></colgroup><thead><tr data-h="0"><th>Kopf</th><th>K2</th></tr></thead><tbody>' +
    zeilen.slice(0, 5).join('') + '</tbody><tbody>' + zeilen.slice(5).join('') + '</tbody><tfoot><tr data-h="0"><td>Fuss</td><td></td></tr></tfoot></table>';
  var S = datei([seite('k1', 110, [TH, band(10), b('h3', '', 10, 'H'), TAB, F2])]);
  var r1 = U.plane(miss(S));
  gleich('11b Tabelle: Runde 1 teilt (kein «zu gross»)', arten(r1), ['teile']);
  gleich('11b Tabelle: Schnitt nach 4 Zeilen', [r1[0].wie, r1[0].schnitte.length], ['reihen', 1]);
  var n1 = U.wende(Q.analysiere(S), r1);
  var tabs = (n1.match(/<table[\s\S]*?<\/table>/g) || []);
  gleich('11b Tabelle: zwei Tabellen', tabs.length, 2);
  pruefe('11b Tabelle: id nur am ersten Teil', /id="tab1"/.test(tabs[0]) && !/id="tab1"/.test(tabs[1]));
  pruefe('11b Tabelle: Kopf (colgroup, thead) in beiden Teilen', tabs.every(function (t) { return /<colgroup>/.test(t) && /<thead>/.test(t); }));
  pruefe('11b Tabelle: tfoot nur im letzten Teil', !/<tfoot>/.test(tabs[0]) && /<tfoot>/.test(tabs[1]));
  gleich('11b Tabelle: Zeilen R1–R4 / R5–R8', tabs.map(function (t) { return (t.match(/data-m="R\d"/g) || []).join(' '); }), ['data-m="R1" data-m="R2" data-m="R3" data-m="R4"', 'data-m="R5" data-m="R6" data-m="R7" data-m="R8"']);
  pruefe('11b Tabelle: kein Text verloren oder doppelt (ohne Kopf/Fuss)', (n1.match(/<td>R\d<\/td>/g) || []).length === 8);
  zurueck('11b Tabelle', S, n1);
  var rr = runden(S);
  gleich('11b Tabelle: nach dem Teilen verteilt die nächste Runde', bild(rr.neu), { k1: ['thumbs', 'band', 'H', 'T', 'faden2'], k1b: ['thumbs', 'band', 'T', 'faden2'] });
  pruefe('11b Tabelle: zur Ruhe in höchstens 3 Runden', rr.runden <= 3);
  gleich('11b Tabelle: keine Meldung «zu gross»', [].concat.apply([], rr.schritte).filter(function (x) { return x.typ === 'zuGross'; }).length, 0);
  zurueck('11b Tabelle, alle Runden', S, rr.neu);
  /* Liste (ol: start wird weitergezählt) */
  var li = []; for (i = 1; i <= 6; i++) li.push('<li data-h="30" data-m="L' + i + '">Punkt ' + i + '</li>');
  var SL = datei([seite('k1', 110, [TH, band(10), '<ol class="x" id="liste" start="3" data-m="O" data-teile="punkte" data-rest="0">' + li.join('') + '</ol>', F2])]);
  var nl = U.wende(Q.analysiere(SL), U.plane(miss(SL)));
  var ols = nl.match(/<ol[^>]*>/g) || [];
  gleich('11b Liste: zwei Teile, Nummern laufen weiter (start 3, 6)', ols, ['<ol class="x" id="liste" start="3" data-m="O" data-teile="punkte" data-rest="0">', '<ol class="x" start="6" data-m="O" data-teile="punkte" data-rest="0">']);
  zurueck('11b Liste', SL, nl);
  gleich('11b Liste: verteilt auf zwei Seiten', bild(runden(SL).neu), { k1: ['thumbs', 'band', 'O', 'faden2'], k1b: ['thumbs', 'band', 'O', 'faden2'] });
  /* Kasten mit Kindern */
  var SK = datei([seite('k1', 110, [TH, band(10), '<div class="kasten" id="k" data-m="K" data-teile="kinder" data-rest="2"><p data-h="40">a</p><p data-h="40">b</p><p data-h="40">c</p></div>', F2])]);
  var nk = U.wende(Q.analysiere(SK), U.plane(miss(SK)));
  gleich('11b Kasten: zwei Kästen, Kinder a b | c', (nk.match(/<div class="kasten"[^>]*>[\s\S]*?<\/div>/g) || []).map(function (t) { return t.replace(/<[^>]+>/g, ''); }), ['ab', 'c']);
  zurueck('11b Kasten', SK, nk);
  /* Absatz nach Zeilen: Inline-Hülle über die Schnittstelle */
  var SP = datei([seite('k1', 110, [TH, band(10), '<p class="ww-p" id="lang" data-h="120" data-m="P" data-teile="zeilen" data-zeilen="0:0:30,0:6,30,1:2:30,2:0:30">Alpha <b>Beta Gamma</b> Delta Epsilon</p>'.replace('0:6,30', '0:6:30'), F2])]);
  var rp = U.plane(miss(SP));
  gleich('11b Absatz: Schnitt nach drei Zeilen (zwei passen nicht: Absatzkontrolle hält zwei am Ende)', rp[0] && [rp[0].wie, rp[0].schnitte], ['zeilen', [{ i: 1, o: 2 }]]);
  var np = U.wende(Q.analysiere(SP), rp);
  pruefe('11b Absatz: <b> geschlossen und ohne id wieder geöffnet', np.indexOf('<p class="ww-p" id="lang" data-h="120" data-m="P" data-teile="zeilen" data-zeilen="0:0:30,0:6:30,1:2:30,2:0:30">Alpha <b>Be</b></p>\n<p class="ww-p" data-h="120" data-m="P" data-teile="zeilen" data-zeilen="0:0:30,0:6:30,1:2:30,2:0:30"><b>ta Gamma</b> Delta Epsilon</p>') > 0);
  zurueck('11b Absatz', SP, np);
  /* ohne Teile bleibt die Meldung (Bild, feste Höhe) */
  gleich('11b Block ohne messbare Teile: weiter «zu gross»', U.plane(miss(datei([seite('k1', 110, [TH, band(10), p(200, 'A1'), F2])]))).map(function (x) { return x.typ; }), ['zuGross']);
})();

/* 12 Nummern: ein Durchgang, S./Seite, a.pl, Familien, Literatur bleibt */
var S9 = datei([
  seite('toc', 200, [TH, b('div', 'kopf', 10, 'K'),
    '<p data-h="10" data-m="T1">Auf S. 3 und Seite 4, S.&nbsp;3, Seite 4 von 9, Seiten 4 und Webseite 4.</p>',
    '<p data-h="10" data-m="T2"><a class="pl" href="#w1">3</a> <a class="pl" href="#w2">4</a> <a class="pl" href="#x">S. 3</a> <a class="x" href="#w2">4</a></p>',
    '<div class="lit" data-h="10" data-m="L">Müller, S. 4</div>', F2]),
  seite('k1', 110, [TH, band(10), p(30, 'A1'), F2]),
  seite('w1', 90, [TH, band(10), p(30, 'B1'), p(30, 'B2'), p(30, 'B3'), F2]),
  seite('w2', 110, [TH, band(10), p(30, 'C1'), F2])
]);
var r9 = rund(S9);
var nr9 = r9.schritte.filter(function (s) { return s.art === 'nummern'; })[0];
gleich('Nummern: Karte', nr9 && nr9.karte, { 4: 5 });
var toc9 = sectionText(r9.neu, 'toc');
pruefe('Nummern: S. 3 bleibt (Seite 3 = w1 bleibt)', toc9.indexOf('Auf S. 3 und Seite 5,') > 0);
pruefe('Nummern: Entität bleibt', toc9.indexOf('S.&nbsp;3,') > 0);
pruefe('Nummern: «Seite n von m» ausserhalb der Kette unverändert', toc9.indexOf('Seite 4 von 9') > 0);
pruefe('Nummern: «Seiten 3» und «Webseite 3» unverändert', toc9.indexOf('Seiten 4 und Webseite 4.') > 0);
pruefe('Nummern: a.pl numerisch', toc9.indexOf('<a class="pl" href="#w2">5</a>') > 0 && toc9.indexOf('<a class="pl" href="#w1">3</a>') > 0);
pruefe('Nummern: a.pl nicht numerisch bleibt, anderes a bleibt', toc9.indexOf('<a class="pl" href="#x">S. 3</a>') > 0 && toc9.indexOf('<a class="x" href="#w2">4</a>') > 0);
pruefe('Nummern: Literatur unverändert', toc9.indexOf('Müller, S. 4') > 0);
wiederholung('Nummern', r9.neu);
/* ein Durchgang: 3→4 und 4→5 gleichzeitig, nicht 3→5 */
var S10 = datei([
  seite('toc', 200, [TH, b('div', 'kopf', 10, 'K'), '<p data-h="10" data-m="T1">S. 2, S. 3, S. 4</p>', F2]),
  seite('w1', 90, [TH, band(10), p(30, 'B1'), p(30, 'B2'), p(30, 'B3'), F2]),
  seite('w2', 110, [TH, band(10), p(30, 'C1'), F2]),
  seite('w3', 110, [TH, band(10), p(30, 'D1'), F2])
]);
var r10 = rund(S10);
pruefe('Nummern in einem Durchgang', sectionText(r10.neu, 'toc').indexOf('S. 2, S. 4, S. 5') > 0);

/* 13 Feld-Warnung nur, wenn die Datei schon verteilt ist */
var S11 = datei([
  seite('k1', 90, [TH, band(10), p(30, 'A1'), p(30, 'A2'), b('div', 'notes', 30, 'N', '', ' data-felder="2"'), F2]),
  seite('k1b', 110, [TH, band(10), F2])
]);
gleich('Feld-Warnung bei verteilter Datei', meldungen(U.plane(miss(S11, { verteilt: true })), 'felder').length, 1);
gleich('keine Feld-Warnung bei nicht verteilter Datei', meldungen(U.plane(miss(S11)), 'felder').length, 0);

/* 14 Kaskade: zwei neue Seiten, simuliere + Wiederholung */
var S12 = datei([
  seite('w5', 110, [TH, band(10), p(30, 'A1'), p(30, 'A2'), p(30, 'A3'), p(30, 'A4'), p(30, 'A5'), p(30, 'A6'), p(30, 'A7'), F2])
]);
var r12 = rund(S12);
gleich('Kaskade: Ergebnis', bild(r12.neu), { w5: ['thumbs', 'band', 'A1', 'A2', 'A3', 'faden2'], w5b: ['thumbs', 'band', 'A4', 'A5', 'A6', 'faden2'], w5c: ['thumbs', 'band', 'A7', 'faden2'] });
var sim = U.simuliere(miss(S12));
gleich('simuliere: zweiter Plan leer', U.plane(sim.messung), []);
wiederholung('Kaskade', r12.neu);
/* Kürzen danach: A2..A5 weg → Werkzeug-Seiten ziehen zurück und verschwinden */
var S12k = r12.neu.replace(/<p class="ww-p" data-h="30" data-m="A[2-5]">A[2-5]<\/p>/g, '');
var r12k = rund(S12k);
gleich('Kürzen nach Kaskade', bild(r12k.neu), { w5: ['thumbs', 'band', 'A1', 'A6', 'A7', 'faden2'] });
wiederholung('Kürzen nach Kaskade', r12k.neu);

/* 15 Nullprobe an allen Musterquellen nach dem Umbruch und wende([]) */
[S1, S2, S3, S4, S5, S9, S12].forEach(function (s, i) { gleich('wende ohne Schritte ' + i, U.wende(Q.analysiere(s), []), s); });

/* 17 Befund B1b (Chromium, Probe 8d): Block in eine Seite ohne Fluss kommt vor .faden2, nicht dahinter */
var S17 = datei([
  seite('k1', 60, [TH, band(10), p(30, 'A1'), p(30, 'G'), F2]),
  seite('k1b', 200, [TH, band(10), F2])
]);
var a17 = Q.analysiere(S17), qG17 = 0;
a17.el.forEach(function (n, i) { if (attr(n, 'data-m') === 'G') qG17 = i + 1; });
var r17 = U.wende(a17, [{ art: 'verschiebe', kinder: [qG17], von: 'k1', nach: 'k1b', wo: 'anfang' }]);
gleich('leere Seite: Block vor .faden2', bild(r17).k1b, ['thumbs', 'band', 'G', 'faden2']);
pruefe('leere Seite: Einrückung wie die Nachbarn', /\n  <p class="ww-p" data-h="30" data-m="G">G<\/p>\n  <div class="faden2/.test(r17));

/* 18 Befund 1 (Inhaltsverlust): ein Block mit Kopf-Klasse, der auf eine Werkzeug-Seite wandert, darf nie verloren gehen.
   entferneSeite nur, wenn die Seite ausser den beim Anlegen kopierten Teilen (thumbs, faden2, ein Kopf-Block) nichts enthält. */
(function () {
  var LZ = b('div', 'lzbar', 40, 'LZ');
  var Sa = datei([
    seite('k1', 200, [TH, band(10), p(30, 'A1'), F2]),
    seite('k1b', 200, [TH, band(10), LZ, F2], ' data-lw-auto="1"')
  ]);
  var pa = U.plane(miss(Sa));
  gleich('Befund 1: Werkzeug-Seite mit gewandertem lzbar wird nicht entfernt', pa.filter(function (x) { return x.art === 'entferneSeite'; }), []);
  gleich('Befund 1: Seite mit Kopf-Block und nichts sonst: keine Schritte', pa, []);
  /* die Kette über mehrere Runden: lzbar steht am Ende des Flusses, wandert auf eine neue Seite, danach darf nichts verschwinden */
  var Sb = datei([seite('k1', 80, [TH, band(10), p(30, 'A1'), p(20, 'A2'), LZ, F2])]);
  var src = Sb, nach = [];
  for (var runde = 0; runde < 5; runde++) {
    var r = rund(src); nach.push(arten(struktur(r.schritte)).join(',') || '-'); src = r.neu;
    ['A1', 'A2', 'LZ'].forEach(function (m) { pruefe('Befund 1: Runde ' + (runde + 1) + ' enthält ' + m, src.indexOf('data-m="' + m + '"') > 0); });
  }
  pruefe('Befund 1: lzbar wanderte tatsächlich auf eine neue Seite (Runde 1: ' + nach[0] + ')', /neueSeite/.test(nach[0]));
  gleich('Befund 1: Wiederholung bringt Ruhe (Schritte der Runden 3–5)', nach.slice(2), ['-', '-', '-']);
  gleich('Befund 1: Inhaltsbytes der Blöcke erhalten', [src.split(LZ).length - 1, src.split(p(30, 'A1')).length - 1, src.split(p(20, 'A2')).length - 1], [1, 1, 1]);
  /* ein überzähliger Kopf-Block (nicht die Kopie der Vorlage) hält die Werkzeug-Seite am Leben, auch ohne Fluss */
  var Sc = datei([
    seite('k1', 200, [TH, band(10), p(30, 'A1'), F2]),
    seite('k1b', 200, [TH, band(10), b('div', 'band', 10, 'B2'), F2], ' data-lw-auto="1"')
  ]);
  gleich('Befund 1: zweites .band auf Werkzeug-Seite zählt als Inhalt', U.plane(miss(Sc)).filter(function (x) { return x.art === 'entferneSeite'; }), []);
})();

/* 19 Befund 2: wende mit Stelle q ausserhalb 1..a.el.length gibt { fehler } zurück, wirft nicht */
(function () {
  var a = Q.analysiere(S1), n = a.el.length, qs = [0, -1, n + 1, 99999, 1.5, NaN, null, 'x'];
  var qOk = 0; a.el.forEach(function (e, i) { if (attr(e, 'data-m') === 'A1') qOk = i + 1; });
  function versuche(name, schritt) {
    var r; try { r = U.wende(a, [schritt]); } catch (e) { fehler++; console.log('FEHLER: ' + name + ': Ausnahme «' + e.message + '»'); return; }
    pruefe(name + ' → { fehler }', r && typeof r === 'object' && typeof r.fehler === 'string');
  }
  qs.forEach(function (q) {
    versuche('Befund 2: verschiebe q=' + q, { art: 'verschiebe', kinder: [qOk, q], von: 'k1', nach: 'k1b', wo: 'anfang' });
    versuche('Befund 2: entferneSeite q=' + q, { art: 'entferneSeite', q: q, id: 'k1b' });
    versuche('Befund 2: neueSeite vorlage=' + q, { art: 'neueSeite', id: 'k1c', vorlage: q, nach: 'k1b', platz: 10 });
  });
  pruefe('Befund 2: gültiger Plan liefert weiter einen Text', typeof U.wende(a, [{ art: 'verschiebe', kinder: [qOk], von: 'k1', nach: 'k1b', wo: 'anfang' }]) === 'string');
  gleich('Befund 2: Quelle bleibt unverändert nach Fehler', a.src, S1);
})();

/* 16 Laufzeit (B1a): wende arbeitet in einem Zug (höchstens eine Analyse für die Nummern) und ist byte-gleich mit dem Stand vorher
   (ho-proben/umbruch-35g-vorher.js) – an allen Musterquellen oben und an Zufallsdossiers (feste Saat). */
(function () {
  var kv = { console: console, Math: Math, JSON: JSON, Object: Object, Array: Array, TextEncoder: TextEncoder, document: {}, navigator: {} };
  kv.window = kv; vm.createContext(kv);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu/parse5.js'), 'utf8'), kv);
  if (echteQuelle) vm.runInContext(fs.readFileSync(path.join(P, 'src/js/35b-ho-quelle.js'), 'utf8'), kv);
  else vm.runInContext('(' + attrappe.toString() + ')();', kv);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'ho-proben/umbruch-35g-vorher.js'), 'utf8'), kv, { filename: 'umbruch-35g-vorher.js' });
  var V = kv.LW.hoUmbruch, QV = kv.LW.hoQuelle;
  function kopie(x) { return JSON.parse(JSON.stringify(x)); }
  /* Fälle von Befund 17 (Block in eine Seite, auf der kein Fluss bleibt): dort weicht neu absichtlich ab → statt alt = neu wird geprüft,
     dass auf keiner Seite ein Block hinter .faden2 steht */
  var befund17 = 0;
  function istFall17(m, s) {
    var weg = {}; s.forEach(function (x) { if (x.art === 'verschiebe') x.kinder.forEach(function (q) { weg[q] = 1; }); });
    return s.some(function (x) {
      if (x.art !== 'verschiebe') return false;
      var z = m.seiten.filter(function (y) { return y.id === x.nach; })[0]; if (!z) return false;
      var r = U.rollen(z.kinder);
      return !z.kinder.some(function (k, i) { return r[i] === 'fluss' && !weg[k.q]; });
    });
  }
  function nichtsHinterFaden(src) {
    var a = Q.analysiere(src);
    return a.el.every(function (n) {
      if (n.tagName !== 'section') return true;
      var k = elKinder(n), f = -1;
      k.forEach(function (x, i) { if (f < 0 && klassen(x).indexOf('faden2') >= 0) f = i; });
      return f < 0 || k.slice(f + 1).every(function (x) { return klassen(x).indexOf('faden2') >= 0; });
    });
  }
  function vergleiche(name, src) {
    var m = miss(src), s = U.plane(m), neu = U.wende(Q.analysiere(src), kopie(s));
    if (istFall17(m, s)) { befund17++; return nichtsHinterFaden(neu) ? true : (console.log('  hinter .faden2: ' + name), false); }
    var alt = V.wende(QV.analysiere(src), kopie(s));
    return neu === alt ? true : (console.log('  verschieden: ' + name), false);
  }
  /* Analysen zählen */
  var echt = Q.analysiere, zaehler = 0, mindest = 0;   // gezählt werden Analysen der ganzen Datei (beginnt mit <!DOCTYPE), nicht der Vorlage einer neuen Seite
  Q.analysiere = function (x) { if (/^<!DOCTYPE/i.test(String(x)) && String(x).length >= mindest) zaehler++; return echt.apply(this, arguments); };
  var s12 = U.plane(miss(S12)), a12 = echt(S12); zaehler = 0; mindest = S12.length / 2; U.wende(a12, s12);
  pruefe('wende: höchstens eine Analyse der Datei (Kaskade, gemessen ' + zaehler + ')', s12.some(function (x) { return x.art === 'neueSeite'; }) && zaehler <= 1);
  var sK = U.plane(miss(S12k)), aK = echt(S12k); zaehler = 0; mindest = S12k.length / 2; U.wende(aK, sK);
  pruefe('wende: höchstens eine Analyse (Kürzen, gemessen ' + zaehler + ')', sK.some(function (x) { return x.art === 'entferneSeite'; }) && zaehler <= 1);
  Q.analysiere = echt;
  var muster = { S1: S1, S2: S2, S3: S3, S4: S4, S5: S5, S9: S9, S11: S11, S12: S12, S12k: S12k }, gut = 0, n = 0, k;
  for (k in muster) { n++; if (vergleiche(k, muster[k])) gut++; }
  gleich('alt = neu an den Musterquellen', gut, n);
  /* Zufallsdossiers: Ketten, Werkzeug-Seiten, Tabellen mit ww-cap, Überschriften, .end, Seiten ohne faden2, Seitenverweise */
  var saat = 7; function z() { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }
  function block(i) {
    var h = Math.round(z() * 300) + 5, w = z();
    if (w < 0.15) return '<h2 data-h="' + h % 60 + '">Titel ' + i + '</h2>';
    if (w < 0.3) return '<table class="ww-t" data-h="' + h + '"><tr><td>S. ' + (1 + (i % 9)) + '</td></tr></table>' + (z() < 0.6 ? '\n  <p class="ww-cap" data-h="20">Tab. ' + i + '</p>' : '');
    if (w < 0.38) return '<ul data-h="' + h + '"><li>a</li><li>b</li></ul>';
    return '<p class="ww-p" data-h="' + h + '">Text ' + i + ' siehe S.&nbsp;' + (1 + (i % 12)) + '</p>';
  }
  function zufall() {
    var seiten = [], nk = 2 + Math.floor(z() * 5), i = 0;
    for (var k = 0; k < nk; k++) {
      var grund = ['w', 'k', 't', 'v'][k % 4] + (k + 1), lang = 1 + Math.floor(z() * 4);
      for (var j = 0; j < lang; j++) {
        var id = grund + (j ? 'bcdefg'.charAt(j - 1) : ''), auto = j > 0 && z() < 0.3;
        var kinder = ['<div class="thumbs" data-h="0"><a class="pl" href="#x">' + (seiten.length + 1) + '</a></div>',
          '<div class="band wi" data-h="12"><span class="ref">LS · Teil</span> <span class="fz">Seite ' + (j + 1) + ' von ' + lang + '</span></div>'];
        var nb = auto ? Math.floor(z() * 2) : 1 + Math.floor(z() * 6);
        for (var b2 = 0; b2 < nb; b2++) kinder.push(block(i++));
        if (z() < 0.25) kinder.push('<div class="end" data-h="15">Ende</div>');
        if (z() < 0.92) kinder.push('<div class="faden2 slim" data-h="0"><i>F</i></div>');
        seiten.push(seite(id, 500 + Math.round(z() * 500), kinder, auto ? ' data-lw-auto="1"' : ''));
      }
    }
    return datei(seiten);
  }
  var zg = 0, zs = 0, zn = 150;
  for (var i = 0; i < zn; i++) {
    var src = zufall();
    if (U.plane(miss(src)).some(function (x) { return x.art !== 'meldung'; })) zs++;
    if (vergleiche('Zufall ' + i, src)) zg++;
  }
  gleich('alt = neu an ' + zn + ' Zufallsdossiers (' + zs + ' mit Umbruch, davon ' + befund17 + ' Fälle Befund 17 ohne Block hinter .faden2)', zg, zn);
  pruefe('Zufallsdossiers decken Umbruch ab', zs > zn / 2);

  /* Befund 3: unrealistische Pläne (zufällige verschiebe/neueSeite/entferneSeite, auch doppelt und widersprüchlich), feste Saat.
     Wo der alte Weg abbricht (Ausnahme), muss der neue auch abbrechen (Ausnahme oder { fehler }); sonst byte-gleich. */
  var saat3 = 11; function z3() { saat3 = (saat3 * 16807) % 2147483647; return saat3 / 2147483647; }
  function ri(n) { return Math.floor(z3() * n); }
  function seite3(id, n, auto, enge) {
    var s = '<section class="page" id="' + id + '"' + (auto ? ' data-lw-auto="1"' : '') + '>' + (enge ? '' : '\n  ') + '<div class="thumbs">t</div>' + (enge ? '' : '\n  ') + '<div class="band"><span class="ref">R</span></div>';
    for (var i = 0; i < n; i++) s += (enge ? '' : '\n  ') + '<p class="ww-p">' + id + '-' + i + '</p>';
    return s + (enge ? '' : '\n  ') + '<div class="faden2">f</div>' + (enge ? '' : '\n') + '</section>';
  }
  function doc3(enge) {
    var ss = [], k = 2 + ri(3);
    for (var i = 0; i < k; i++) ss.push(seite3('s' + i, 1 + ri(4), z3() < 0.3, enge));
    return '<!DOCTYPE html>\n<html><head><title>x</title></head><body>\n' + ss.join(enge ? '' : '\n') + '\n</body></html>\n';
  }
  function versuch(f, an, plan) { try { var r = f(an, kopie(plan)); return (r && typeof r === 'object') ? { stopp: r.fehler } : { text: r }; } catch (e) { return { stopp: e.message }; } }
  var nPlan = 600, nAbbruch = 0, nGleich = 0, schlecht = [];
  for (var t3 = 0; t3 < nPlan; t3++) {
    var src3 = doc3(t3 % 4 === 3), a3 = echt(src3), qs3 = [], ids3 = [], alle3 = [];
    a3.el.forEach(function (n, i) { alle3.push(i + 1); if (n.tagName === 'section') { qs3.push(i + 1); ids3.push(attr(n, 'id')); } });
    var plan3 = [], m3 = 1 + ri(4);
    for (var j3 = 0; j3 < m3; j3++) {
      var w3 = z3();
      if (w3 < 0.6) { var ks = []; for (var c3 = 1 + ri(2); c3 > 0; c3--) ks.push(alle3[ri(alle3.length)]); plan3.push({ art: 'verschiebe', kinder: ks, von: ids3[ri(ids3.length)], nach: ids3[ri(ids3.length)], wo: z3() < 0.5 ? 'anfang' : 'ende' }); }
      else if (w3 < 0.8) plan3.push({ art: 'neueSeite', id: 'n' + j3, vorlage: qs3[ri(qs3.length)], nach: ids3[ri(ids3.length)], platz: 100 });
      else plan3.push({ art: 'entferneSeite', q: z3() < 0.7 ? qs3[ri(qs3.length)] : alle3[ri(alle3.length)], id: 'x' });
    }
    var ra = versuch(V.wende.bind(V), QV.analysiere(src3), plan3), rn = versuch(U.wende.bind(U), Q.analysiere(src3), plan3);
    if (ra.stopp !== undefined) { nAbbruch++; if (rn.stopp === undefined) schlecht.push({ t: t3, alt: ra.stopp, plan: plan3 }); }
    else if (rn.text !== ra.text) schlecht.push({ t: t3, alt: 'Text', neu: rn.stopp || 'anderer Text', plan: plan3 });
    else nGleich++;
  }
  if (schlecht.length) console.log('  Abweichungen Zufallsvergleich (erste 3): ' + JSON.stringify(schlecht.slice(0, 3)));
  gleich('Befund 3: alt/neu an ' + nPlan + ' unrealistischen Plänen gleich (alt bricht ab: ' + nAbbruch + ', beide Text und gleich: ' + nGleich + ')', schlecht.length, 0);
  pruefe('Befund 3: der Zufallsvergleich deckt Abbrüche und Ergebnisse ab', nAbbruch > 20 && nGleich > 100);
})();

console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
