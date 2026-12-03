/* test-ho-ansicht.js: LW.hoOriginal (src/js/35d-ho-ansicht.js), BAUPLAN Task 2.2, mit echtem LW.hoQuelle/LW.hoBruecke/LW.hoUmbruch und Attrappen
   für Oberfläche und Rahmen (kein Browser).
   Teil A: Stücke für die Ablage (M14) – zusammen = Text, Grenzen an Elementen, eine Änderung lässt die anderen Stücke gleich; mit echtem
           04-ablage.js: zweites Speichern nach einer Änderung schreibt nur wenige Teile neu.
   Teil B: Bauart, relative Dateien, Netz an ho-proben.
   Teil C: Ablauf mit Attrappen-Rahmen: Text ändern (Unterschied je Knoten, K1), Skript-Text abgelehnt, nur die Stelle ändert sich, Rückgängig als
           Patch-Liste (M13) = Ursprung byte-gleich, Wiederholen, eine Bearbeitung = ein Schritt, Speichern über LW.ablage mit Stücken, Herunterladen mit BOM,
           Umbruch nach Fertigstellen hängt am Text-Schritt (D5), Attribut über «wende», fremde Botschaft ohne laufende Bearbeitung wird nicht übernommen.
   Was nur der Browser zeigt (Rahmen, Klicks, Darstellung), steht in CRAFT-BERICHT.md. Aufruf: node material-bau/werkzeug/test-ho-ansicht.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function probe(n) { return fs.readFileSync(path.join(__dirname, 'ho-proben', n), 'utf8'); }
function lade(ctx, datei) { vm.runInContext(fs.readFileSync(path.join(P, datei), 'utf8'), ctx, { filename: datei }); }

/* ---------- kleine Attrappe für Elemente der Oberfläche ---------- */
function E(tag, attrs, kinder) {
  var e = { tag: tag, attrs: {}, children: [], parentNode: null, hidden: false, disabled: false, textContent: '', srcdoc: '', listeners: {} };
  e.setAttribute = function (k, v) { e.attrs[k] = String(v); };
  e.getAttribute = function (k) { return k in e.attrs ? e.attrs[k] : null; };
  e.appendChild = function (c) { if (c) { c.parentNode = e; e.children.push(c); } return c; };
  e.removeChild = function (c) { e.children = e.children.filter(function (x) { return x !== c; }); c.parentNode = null; return c; };
  e.addEventListener = function (t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); };
  e.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  function passt(x, sel) {
    var m;
    if ((m = /^\.([\w-]+)$/.exec(sel))) return String(x.attrs['class'] || '').split(/\s+/).indexOf(m[1]) >= 0;
    if ((m = /^\[([\w-]+)="([^"]*)"\]$/.exec(sel))) return x.attrs[m[1]] === m[2];
    return false;
  }
  e.querySelector = function (sel) { for (var i = 0; i < e.children.length; i++) { var c = e.children[i]; if (passt(c, sel)) return c; var t = c.querySelector && c.querySelector(sel); if (t) return t; } return null; };
  Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k === 'text') e.textContent = v; else if (k !== 'on') e.setAttribute(k, v); });
  (Array.isArray(kinder) ? kinder : kinder == null ? [] : [kinder]).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : E('#text', { text: String(c) })); });
  return e;
}

function umgebung(opt) {
  opt = opt || {};
  var hoerer = {}, toasts = [], gespeichert = [], geladen = [], gesendet = [], kanalAuf = null, dateien = [], fragen = [];
  var ctx = { console: console, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Blob: function (t) { this.teile = t; },
    btoa: function (s) { return Buffer.from(s, 'binary').toString('base64'); }, getComputedStyle: function () { return { getPropertyValue: function () { return '230,211,181'; } }; } };
  ctx.window = ctx;
  ctx.addEventListener = function () {};
  ctx.document = { addEventListener: function (t, f) { (hoerer['dom:' + t] = hoerer['dom:' + t] || []).push(f); }, body: E('body'), documentElement: E('html') };
  vm.createContext(ctx);
  lade(ctx, 'lib-neu/parse5.js');
  var LW = ctx.LW = {
    an: function (n, f) { (hoerer[n] = hoerer[n] || []).push(f); },
    melde: function (n, d) { (hoerer[n] || []).forEach(function (f) { f(d); }); },
    jetzt: function () { return '2026-12-03T10:00:00Z'; }, neueId: function (p) { return p + 'x1'; },
    ladeSkript: function () { return Promise.resolve(); },
    oeffne: function (id) { geladen.push(id); return Promise.resolve(); },
    zeigeAnsicht: function () {}, herunterladen: function (n, b) { dateien.push({ name: n, text: b.teile.join('') }); return Promise.resolve(); },
    ablage: { art: 'konto', speichern: function (d) { gespeichert.push(JSON.parse(JSON.stringify(d))); d.v = 2; return Promise.resolve(); } },
    ui: { el: E, knopf: function (t) { return E('button', { text: t }); }, symbolknopf: function (s, t) { return E('button', { 'aria-label': t }); },
      toast: function (t, a) { toasts.push([t, a]); }, fehler: function (w, e) { toasts.push([w + ': ' + (e && e.message), 'fehler']); },
      frage: function (t) { fragen.push(t); return Promise.resolve(true); }, dialogOffen: function () { return false; } }
  };
  lade(ctx, 'src/js/35b-ho-quelle.js'); lade(ctx, 'src/js/35c-ho-bruecke.js'); lade(ctx, 'src/js/35g-ho-umbruch.js'); lade(ctx, 'src/js/35d-ho-ansicht.js');
  var B = LW.hoBruecke;
  B.verbinde = function (frame, o) { kanalAuf = function (m) { var x = B.pruefe(m, typeof o.anzahl === 'function' ? o.anzahl() : o.anzahl); if (x) o.auf(x); return !!x; }; return { sende: function (m) { gesendet.push(m); }, verbunden: function () { return true; }, trenne: function () {} }; };
  return { ctx: ctx, LW: LW, O: LW.hoOriginal, Q: LW.hoQuelle, toasts: toasts, gespeichert: gespeichert, gesendet: gesendet, dateien: dateien, fragen: fragen,
    rahmen: function (m) { return kanalAuf(m); }, hoerer: hoerer };
}
function warte(ms) { return new Promise(function (ok) { setTimeout(ok, ms || 0); }); }
function bytesAusserhalb(alt, neu) { var v = 0, h = 0, m = Math.min(alt.length, neu.length); while (v < m && alt[v] === neu[v]) v++; while (h < m - v && alt[alt.length - 1 - h] === neu[neu.length - 1 - h]) h++; return { v: v, h: h }; }

(async function () {
  var w0 = umgebung(), O = w0.O, Q = w0.Q;
  pruefe('Schnittstelle', ['ausText', 'zeige', 'offen', 'speichern', 'sichern', 'ungespeichert', 'wegnehmen', 'schliessen', 'herunterladen', 'aendere', 'rueckgaengig', 'wiederholen', 'stuecke', 'persistent', 'textAus', 'bauart', 'umbrechen'].every(function (k) { return typeof O[k] === 'function'; }));

  /* ================= A: Stücke (M14) ================= */
  var gross = '<!DOCTYPE html><html><head><title>gross</title></head><body>\n';
  for (var i = 0; i < 3000; i++) gross += '<section class="page" id="s' + i + '"><p class="ww-p">Absatz ' + i + ' mit etwas Text, der die Seite füllt &amp; zählt.</p><div>Block ' + (i * 7) + '</div></section>\n';
  gross += '</body></html>';
  var st = O.stuecke(gross);
  pruefe('A1 Stücke zusammen = Text', st.join('') === gross);
  pruefe('A1 mehrere Stücke (' + st.length + ')', st.length > 5);
  pruefe('A2 jedes Stück endet an einer Elementgrenze (ausser dem letzten)', st.slice(0, -1).every(function (s) { return /<\/[a-z][^>]*>$/i.test(s); }));
  pruefe('A2 kein Stück grösser als 60 000 Zeichen', st.every(function (s) { return s.length <= 60000; }));
  var mitte = gross.indexOf('Absatz 1500 '), geaendert = gross.slice(0, mitte) + 'Absatz NEU 1500 ' + gross.slice(mitte + 12);
  var st2 = O.stuecke(geaendert), setA = {}; st.forEach(function (s) { setA[s] = 1; });
  var neuStuecke = st2.filter(function (s) { return !setA[s]; }).length;
  pruefe('A3 eine Änderung in der Mitte ändert höchstens 2 Stücke (hier ' + neuStuecke + ')', neuStuecke >= 1 && neuStuecke <= 2);
  var langOhneTag = 'x'.repeat(150000);
  pruefe('A4 Text ohne Elementgrenzen wird hart geteilt, nichts geht verloren', O.stuecke(langOhneTag).join('') === langOhneTag && O.stuecke(langOhneTag).every(function (s) { return s.length <= 60000; }));
  gleich('A5 leere Datei: ein leeres Stück', O.stuecke(''), ['']);
  var doc = { id: 'd1', art: 'htmloriginal', titel: 't', dateitext: gross, seiten: [], seitenZahl: 3000 };
  var pers = O.persistent(doc);
  pruefe('A6 persistent: ohne dateitext, Stücke in seiten {id, ho}', !('dateitext' in pers) && pers.seiten.length === st.length && pers.seiten.every(function (s) { return typeof s.id === 'string' && typeof s.ho === 'string'; }));
  pruefe('A6 textAus(persistent) = Text', O.textAus(JSON.parse(JSON.stringify(pers))) === gross);
  pruefe('A6 Kennung je Stück hängt nur vom Inhalt ab', O.persistent({ dateitext: geaendert }).seiten.filter(function (s) { return pers.seiten.some(function (p) { return p.id === s.id; }); }).length === st2.length - neuStuecke);

  /* mit echtem 04-ablage.js: Browser-Ablage auf einem Speicher-Ersatz */
  (function () {
    var mem = {};
    var c = { console: console, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, JSON: JSON, Math: Math, Date: Date,
      Blob: function (t) { this.size = Buffer.byteLength(t.join(''), 'utf8'); }, localStorage: { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; } } };
    c.window = c; c.addEventListener = function () {};
    vm.createContext(c);
    c.LW = { ablage: {}, faehigkeit: function () { return Promise.resolve(null); }, melde: function () {}, an: function () {}, MODELL_V: 3, migriere: function (d) { return d; }, migrationNoetig: function () { return false } };
    try { lade(c, 'src/js/04-ablage.js'); } catch (e) { console.log('Hinweis: 04-ablage.js liess sich nicht laden: ' + e.message); return; }
    var A = c.LW.ablage;
    A.bereit.then(function () {
      var d = O.persistent({ v: 2, id: 'dm14', art: 'htmloriginal', titel: 'gross', geaendert: 1, seitenZahl: 3000, dateitext: gross });
      return A.speichern(d).then(function () {
        var erst = JSON.parse(JSON.stringify(A.stat.letzte));
        var d2 = O.persistent({ v: 2, id: 'dm14', art: 'htmloriginal', titel: 'gross', geaendert: 2, seitenZahl: 3000, dateitext: geaendert });
        return A.speichern(d2).then(function () {
          var zweit = A.stat.letzte;
          console.log('Messung M14: erstes Speichern ' + erst.teile + ' Teile; nach einer Änderung ' + zweit.geschrieben + ' von ' + zweit.teile + ' neu geschrieben');
          pruefe('A7 echte Ablage: erstes Speichern ' + erst.teile + ' Teile, nach einer Änderung neu geschrieben ' + zweit.geschrieben + ' von ' + zweit.teile, erst.teile > 5 && zweit.geschrieben <= 3);
          return A.laden('dm14').then(function (g) { pruefe('A7 echte Ablage: geladen = geänderter Text', O.textAus(g) === geaendert); });
        });
      });
    }).catch(function (e) { pruefe('A7 echte Ablage: ' + e.message, false); }).then(function () { ablageFertig(); });
  })();
  var ablageFertig; await new Promise(function (ok) { ablageFertig = ok; });

  /* ================= B: Bauart, Dateien, Netz ================= */
  function ana(n) { return Q.analysiere(probe(n)); }
  gleich('B1 Bauart der Musterdateien', ['a-lernpfad.html', 'b-skriptseiten.html', 'c-feste-seiten.html', 'e-fliess.html', 'skript-text.html'].map(function (n) { return O.bauart(ana(n)); }), ['A', 'B', 'C', 'D', 'D']);
  gleich('B1 Lösungsdatei: section.page ohne .faden2', O.bauart(Q.analysiere('<section class="page"><p>x</p></section>')), 'A-L');
  var rel = O.relativeDateien(Q.analysiere('<link rel="stylesheet" href="a.css"><link rel="preconnect" href="b"><img src="bild.png"><img src="data:image/png;base64,AA"><script src="https://x/y.js"></script><script src="//cdn/x.js"></script><a href="seite2.html">x</a>'));
  gleich('B2 relative Dateien (Bild, CSS; nicht data:, Netz, Links)', rel.map(function (r) { return r.wert; }), ['a.css', 'bild.png']);
  gleich('B3 Netz erkannt', [O.netz(Q.analysiere('<img src="https://x/a.png">')), O.netz(Q.analysiere('<a href="https://x">x</a><img src="a.png">'))], [true, false]);

  /* ================= C: Ablauf mit Attrappen-Rahmen ================= */
  var w = umgebung(), Ow = w.O, Qw = w.Q;
  var text = probe('a-lernpfad.html');
  var docC = { v: 2, id: 'dc', art: 'htmloriginal', titel: 'Muster', seiten: O.persistent({ dateitext: text }).seiten, seitenZahl: 3, dateiname: 'a-lernpfad.html', bom: true };
  await Ow.zeige(docC); await warte(5);
  pruefe('C1 offen, Text aus den Stücken', Ow.offen() === docC && Ow.quelle() === text);
  var srcdoc = w.ctx.document.body.children[0].querySelector('.lw-ho-koerper') ? '' : '';
  var rahmen = (function find(e) { if (e.tag === 'iframe') return e; for (var i = 0; i < e.children.length; i++) { var t = find(e.children[i]); if (t) return t; } return null; })(w.ctx.document.body);
  pruefe('C1 Rahmen mit sandbox allow-scripts (ohne allow-same-origin)', rahmen && rahmen.attrs.sandbox === 'allow-scripts');
  pruefe('C1 srcdoc mit Brücke und Kennungen, Brücke vor allem anderen im <head>', /<head data-lw-q-q[a-z0-9]{7}="\d+"><script>\(function rahmen/.test(rahmen.srcdoc) && / data-lw-q-q[a-z0-9]{7}="\d+"/.test(rahmen.srcdoc));
  pruefe('C1 eine Spalte für das Panel (K4)', !!w.ctx.document.body.children[0].querySelector('.lw-ho-spalte'));
  var a0 = Ow.analyse(), qP = 0;
  a0.el.forEach(function (n, i) { if (!qP && n.tagName === 'p' && (n.attrs || []).some(function (x) { return x.name === 'class' && x.value === 'ww-p'; })) qP = i + 1; });
  var tk = Qw.textknoten(a0, qP).map(function (t) { return t.wert; });
  /* ohne laufende Bearbeitung: Textbotschaft wird nicht übernommen */
  w.rahmen({ art: 'text', q: qP, i: 0, vorher: tk[0], nachher: 'X' });
  pruefe('C2 Text ohne begonnene Bearbeitung wird nicht übernommen', Ow.quelle() === text);
  w.rahmen({ art: 'wunsch', q: qP });
  var bear = w.gesendet.filter(function (m) { return m.art === 'bearbeite'; }).pop();
  gleich('C3 Doppelklick-Wunsch -> bearbeite mit den Texten der Quelle', bear && bear.texte, tk);
  w.rahmen({ art: 'bearbeitet', q: qP });
  var t0 = tk[0], t1 = t0.replace('Lernpfad', 'kurzer Lernpfad');
  w.rahmen({ art: 'text', q: qP, i: 0, vorher: t0, nachher: t1 });
  var s1 = Ow.quelle(), au = bytesAusserhalb(text, s1);
  pruefe('C4 nur die Stelle ändert sich (Entitäten bleiben)', s1.indexOf('Ein kurzer Lernpfad f&uuml;r die 2.&nbsp;Klasse &amp; alle anderen.') > 0 && au.v + au.h >= text.length - 'Lernpfad'.length);
  w.rahmen({ art: 'text', q: qP, i: 0, vorher: t1, nachher: t1 + '!' });
  pruefe('C5 zweite Änderung in derselben Bearbeitung', Ow.quelle().indexOf('anderen.!') > 0 && Qw.textknoten(Ow.analyse(), qP)[0].wert === t1 + '!');
  w.rahmen({ art: 'text', q: qP, i: 0, vorher: 'falsch', nachher: 'Y' });
  pruefe('C6 vorher ≠ Quelle -> «vom Skript», nichts geändert', Qw.textknoten(Ow.analyse(), qP)[0].wert === t1 + '!' && w.toasts.some(function (t) { return /Skript der Datei/.test(t[0]); }));
  pruefe('C7 ungespeichert gemeldet', Ow.ungespeichert());
  /* fertig -> Umbruch (Bauart A): Messung beantworten, keine Schritte nötig */
  w.rahmen({ art: 'bearbeite' === 'x' ? '' : 'wunsch', q: qP }); w.rahmen({ art: 'bearbeitet', q: qP });
  w.rahmen({ art: 'text', q: qP, i: 0, vorher: t1 + '!', nachher: t1 + '!?' });
  var verlaufVor = Ow._verlauf ? Ow._verlauf().length : null;
  w.rahmen({ art: 'fertig', q: qP, grund: 'esc' });
  await warte(5);
  var messe = w.gesendet.filter(function (m) { return m.art === 'messe'; }).length;
  pruefe('C8 Fertigstellen bei Bauart A misst für den Umbruch (D5)', messe >= 1);
  /* Messung: Seite «t1s» läuft über -> 35g plant eine neue Seite; Umbruch hängt am Text-Schritt */
  var a1 = Ow.analyse(), seiten = [];
  a1.el.forEach(function (n, i) {
    if (n.tagName !== 'section') return;
    var kinder = (n.childNodes || []).filter(function (k) { return k.tagName; }).map(function (k, j) {
      return { q: k.lwQ, tag: k.tagName, klassen: ((k.attrs || []).filter(function (x) { return x.name === 'class'; })[0] || {}).value || '', h: k.tagName === 'div' && j === 0 ? 0 : 400, top: 100 + j * 400, unten: 100 + (j + 1) * 400, sichtbar: true, felder: 0 };
    });
    var id = ((n.attrs || []).filter(function (x) { return x.name === 'id'; })[0] || {}).value;
    seiten.push({ q: i + 1, id: id, klassen: 'page', auto: false, faden2: true, faden2Top: id === 't1s' ? 1100 : 5000, top: 0, unten: 1123, kinder: kinder });
  });
  w.rahmen({ art: 'messung', seiten: seiten, schriftFehlt: [] });
  await warte(5);
  var nachUmbruch = Ow.quelle();
  pruefe('C9 Umbruch angewendet (neue Seite t1sb)', /id="t1sb"/.test(nachUmbruch));
  w.rahmen({ art: 'bereit', seiten: 4, hoehe: 4000 });
  await warte(5);
  /* zweite Runde: nichts mehr zu tun */
  var a2 = Ow.analyse(), seiten2 = [];
  a2.el.forEach(function (n, i) { if (n.tagName === 'section') seiten2.push({ q: i + 1, id: ((n.attrs || []).filter(function (x) { return x.name === 'id'; })[0] || {}).value, klassen: 'page', auto: false, faden2: true, faden2Top: 5000, top: 0, unten: 1123, kinder: [] }); });
  w.rahmen({ art: 'messung', seiten: seiten2, schriftFehlt: [] });
  await warte(5);
  /* Rückgängig: Text + Umbruch = ein Schritt, dann Ursprung */
  Ow.rueckgaengig(); await warte(5);
  pruefe('C10 ein Rückgängig nimmt Text UND Umbruch zurück', !/id="t1sb"/.test(Ow.quelle()) && Qw.textknoten(Ow.analyse(), qP)[0].wert === t1 + '!');
  Ow.rueckgaengig(); await warte(5);
  pruefe('C11 Rückgängig bis zum Ursprung: byte-gleich', Ow.quelle() === text);
  Ow.rueckgaengig(); await warte(5);
  pruefe('C11 nichts mehr rückgängig zu machen: Meldung', w.toasts.some(function (t) { return /Nichts mehr/.test(t[0]); }));
  Ow.wiederholen(); Ow.wiederholen(); await warte(5);
  pruefe('C12 Wiederholen stellt Text und Umbruch wieder her', /id="t1sb"/.test(Ow.quelle()) && Qw.textknoten(Ow.analyse(), qP)[0].wert === t1 + '!?');
  /* Attribut über wende */
  var vorAttr = w.gesendet.length;
  Ow.aendere('Klasse', Qw.setzeAttribut(Ow.analyse(), qP, 'class', 'ww-p neu'), { ansicht: { was: 'attr', q: qP, name: 'class', wert: 'ww-p neu' } });
  var wd = w.gesendet.slice(vorAttr).filter(function (m) { return m.art === 'wende'; })[0];
  pruefe('C13 Attribut: Ansicht über «wende», kein neues srcdoc', wd && wd.was === 'attr' && wd.name === 'class' && wd.wert === 'ww-p neu');
  w.rahmen({ art: 'gewendet', ok: true, nr: wd.nr });
  /* Speichern */
  await Ow.speichern();
  var sp = w.gespeichert[w.gespeichert.length - 1];
  pruefe('C14 Speichern: Stücke in seiten, ohne dateitext, zusammen = Quelle', sp && !('dateitext' in sp) && Ow.textAus(sp) === Ow.quelle());
  pruefe('C14 danach gespeichert', !Ow.ungespeichert());
  await Ow.herunterladen();
  var dl = w.dateien[0];
  pruefe('C15 Herunterladen: Name der Datei, BOM vorne, sonst Quelle', dl.name === 'a-lernpfad.html' && dl.text === '﻿' + Ow.quelle());
  /* Kopie und Skript-Text: Meldungen */
  w.rahmen({ art: 'abgelehnt', q: qP, grund: 'kopie' });
  w.rahmen({ art: 'abgelehnt', q: qP, grund: 'skript' });
  pruefe('C16 Meldungen «Kopie» und «Skript der Datei»', w.toasts.some(function (t) { return /Kopie/.test(t[0]); }) && w.toasts.some(function (t) { return /Dieser Text kommt vom Skript der Datei/.test(t[0]); }));
  /* Taste s aus dem Rahmen: Rückfrage (K3) */
  w.rahmen({ art: 'taste', taste: 's', shift: false });
  pruefe('C17 ⌘S aus dem Rahmen fragt zuerst', w.fragen.some(function (t) { return /Speichern/.test(t); }));
  /* fremde Botschaft mit q ausserhalb wird von pruefe verworfen */
  pruefe('C18 q ausserhalb wird verworfen', w.rahmen({ art: 'text', q: 99999, i: 0, vorher: 'a', nachher: 'b' }) === false);
  Ow.wegnehmen();
  pruefe('C19 wegnehmen: nichts mehr offen', Ow.offen() === null);

  /* C20: .faden2 über dem Inhalt (Platz ≤ 0, wie in der Musterdatei) -> kein Umbruch */
  await Ow.zeige({ v: 2, id: 'dc2', art: 'htmloriginal', titel: 'M2', dateitext: text, seiten: [] }); await warte(5);
  w.rahmen({ art: 'wunsch', q: qP }); w.rahmen({ art: 'bearbeitet', q: qP });
  w.rahmen({ art: 'text', q: qP, i: 0, vorher: t0, nachher: t0 + 'Z' });
  var nurText = Ow.quelle();
  w.rahmen({ art: 'fertig', q: qP, grund: 'esc' }); await warte(5);
  var s20 = seiten.map(function (s) { return Object.assign({}, s, { faden2Top: 0 }); });
  w.rahmen({ art: 'messung', seiten: s20, schriftFehlt: [] }); await warte(5);
  pruefe('C20 .faden2 über dem Inhalt: Umbruch wird nicht angewendet', Ow.quelle() === nurText);
  Ow.wegnehmen();

  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(1); });
