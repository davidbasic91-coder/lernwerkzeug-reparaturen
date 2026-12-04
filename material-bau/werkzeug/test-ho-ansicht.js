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
  var hoerer = {}, toasts = [], gespeichert = [], geladen = [], gesendet = [], kanalAuf = null, dateien = [], fragen = [], verb = [];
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
    zeigeAnsicht: function () {}, herunterladen: function (n, b) { dateien.push({ name: n, text: b.teile.map(function (x) { return typeof x === 'string' ? x : ''; }).join(''), roh: b.teile }); return Promise.resolve(); },
    ablage: { art: 'konto', speichern: function (d) { gespeichert.push(JSON.parse(JSON.stringify(d))); d.v = 2; return Promise.resolve(); } },
    ui: { el: E, knopf: function (t) { return E('button', { text: t }); }, symbolknopf: function (s, t) { return E('button', { 'aria-label': t }); },
      toast: function (t, a) { toasts.push([t, a]); }, fehler: function (w, e) { toasts.push([w + ': ' + (e && e.message), 'fehler']); },
      frage: function (t) { fragen.push(t); return Promise.resolve(fragen.antwort === undefined ? true : typeof fragen.antwort === 'function' ? fragen.antwort(t) : fragen.antwort); }, dialogOffen: function () { return false; } }
  };
  lade(ctx, 'src/js/35b-ho-quelle.js'); lade(ctx, 'src/js/35c-ho-bruecke.js'); lade(ctx, 'src/js/35g-ho-umbruch.js'); lade(ctx, 'src/js/35d-ho-ansicht.js'); lade(ctx, 'src/js/35e-ho-datei.js');
  var B = LW.hoBruecke;
  B.verbinde = function (frame, o) { verb.push(o); kanalAuf = function (m) { var x = B.pruefe(m, typeof o.anzahl === 'function' ? o.anzahl() : o.anzahl); if (x) o.auf(x); return !!x; }; return { sende: function (m) { gesendet.push(m); }, verbunden: function () { return true; }, trenne: function () {} }; };
  return { ctx: ctx, LW: LW, O: LW.hoOriginal, Q: LW.hoQuelle, toasts: toasts, gespeichert: gespeichert, gesendet: gesendet, dateien: dateien, fragen: fragen,
    rahmen: function (m) { return kanalAuf(m); }, hoerer: hoerer, verb: verb };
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
  /* fertig -> Umbruch (Bauart A). C8–C12 prüfen den Ablauf (Umbruch hängt am Text-Schritt, Rückgängig/Wiederholen) mit einer Messung, in der
     die unveränderte Seite «t1s» überläuft. Seit dem Entscheid David (03.12.) fasst der automatische Umbruch solche Seiten nicht an (D16/D17);
     für diesen Ablauf-Test darum der Schalter aus (alle Seiten). */
  Ow.umbruchNurBeruehrte = false;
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
  Ow.umbruchNurBeruehrte = true;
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

  /* ================= D: Prüfliste Craft 1 (Befunde 1, 2, 4, 5, 9, 10, 11, 13, 14, B1b) ================= */
  function findeRahmen(e) { if (e.tag === 'iframe') return e; for (var i = 0; i < e.children.length; i++) { var t = findeRahmen(e.children[i]); if (t) return t; } return null; }
  function qVon(O_, tag, klasse) { var a = O_.analyse(), q = 0; a.el.forEach(function (n, i) { if (!q && n.tagName === tag && (!klasse || (n.attrs || []).some(function (x) { return x.name === 'class' && x.value === klasse; }))) q = i + 1; }); return q; }
  async function oeffne(text, extra) {
    var e = umgebung(); var d = Object.assign({ v: 2, id: 'dd', art: 'htmloriginal', titel: 'D', dateitext: text, seiten: [] }, extra || {});
    await e.O.zeige(d); await warte(5); return e;
  }
  async function bearbeiteText(e, q, neuText) {
    var tk0 = e.Q.textknoten(e.O.analyse(), q).map(function (t) { return t.wert; });
    e.rahmen({ art: 'wunsch', q: q }); e.rahmen({ art: 'bearbeitet', q: q });
    e.rahmen({ art: 'text', q: q, i: 0, vorher: tk0[0], nachher: neuText });
    return tk0[0];
  }

  /* D13 (B3 Aufgabe 1, Entscheid David): windows-1252 wird als windows-1252 heruntergeladen, meta bleibt; Zeichen ausserhalb als &#N;, im Skript: nicht, Meldung */
  {
    var W16 = fs.readFileSync(path.join(__dirname, 'ho-proben', 'schwer-16-windows-1252.html')), t16 = new TextDecoder('windows-1252').decode(W16);
    var e16 = await oeffne(t16, { zeichensatz: 'windows-1252', dateiname: 'schwer-16.html' });
    var texte16 = (function alle(x) { return (x.textContent || '') + ' ' + (x.children || []).map(alle).join(' '); })(e16.ctx.document.body);
    pruefe('D13 Hülle offen und kein Hinweis «nicht mehr byte-gleich» beim Öffnen', !!findeRahmen(e16.ctx.document.body) && !/byte-gleich|UTF-8/.test(texte16));
    await e16.O.herunterladen();
    var dl16 = e16.dateien[0], b16 = dl16 && dl16.roh && dl16.roh[0];
    pruefe('D13 Download unverändert = Original-Bytes (windows-1252)', !!b16 && typeof b16 !== 'string' && Buffer.from(b16).equals(W16));
    pruefe('D13 kein Toast «als UTF-8»', !e16.toasts.some(function (t) { return /UTF-8/.test(t[0]); }));
    var qp16 = qVon(e16.O, 'p');
    await bearbeiteText(e16, qp16, e16.Q.textknoten(e16.O.analyse(), qp16)[0].wert + ' → fertig');
    await e16.O.herunterladen();
    var b16b = e16.dateien[1] && e16.dateien[1].roh[0], s16b = b16b && typeof b16b !== 'string' ? Buffer.from(b16b).toString('latin1') : '';
    pruefe('D13 geändert: Pfeil als &#8594; in 1252, meta unverändert', /&#8594; fertig/.test(s16b) && /<meta charset="windows-1252">/.test(s16b) && s16b.indexOf('Gr\xfcsse') > 0);
    var ba = bytesAusserhalb(W16.toString('latin1'), s16b);
    pruefe('D13 geändert: nur die Stelle anders', ba.v > 0 && ba.h > 0 && s16b.length - ba.v - ba.h === ' &#8594; fertig'.length && W16.length - ba.v - ba.h === 0);
    /* Nr. 60/b12: Zeichen im Skript: Rückfrage wie Word «Als UTF-8 speichern?»; Abbrechen: kein Download, klare Meldung */
    var t16s = t16.replace('</body>', '<script>var x = "→";</script></body>');
    var e16s = await oeffne(t16s, { zeichensatz: 'windows-1252' });
    var vorT = e16s.toasts.length;
    e16s.fragen.antwort = false;
    await e16s.O.herunterladen();
    pruefe('Nr. 60 Pfeil im Skript: Rückfrage «Als UTF-8 speichern?»', e16s.fragen.indexOf('Als UTF-8 speichern?') >= 0);
    pruefe('Nr. 60 Pfeil im Skript, Abbrechen: kein Download', e16s.dateien.length === 0);
    pruefe('Nr. 60 Pfeil im Skript, Abbrechen: Meldung mit Zeile', e16s.toasts.slice(vorT).some(function (t) { return /Nicht gespeichert/.test(t[0]) && /Zeile \d+/.test(t[0]); }));
    /* Ja: UTF-8 mit BOM, Quelle (auch meta windows-1252) unverändert; Browser lesen wegen des BOM UTF-8 */
    e16s.fragen.antwort = true;
    await e16s.O.herunterladen();
    var b16s = e16s.dateien[0] && e16s.dateien[0].roh[0];
    pruefe('Nr. 60 Ja: heruntergeladen als BOM + UTF-8 der Quelle', !!b16s && typeof b16s !== 'string' && Buffer.from(b16s).equals(Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), Buffer.from(t16s, 'utf8')])));
    pruefe('Nr. 60 Ja: zurückgelesen (TextDecoder wie Browser, BOM vor meta) = Quelle', !!b16s && new TextDecoder('utf-8').decode(b16s) === t16s);
    pruefe('Nr. 60 Ja: Dokument bleibt windows-1252 (Download ändert die Datei nicht)', e16s.O.offen().zeichensatz === 'windows-1252');
    e16s.fragen.antwort = undefined;
    /* UTF-8 unverändert wie bisher */
    var eU = await oeffne('<!DOCTYPE html><p>→</p>', { bom: true });
    await eU.O.herunterladen();
    pruefe('D13 UTF-8: Download als Text mit BOM wie bisher', eU.dateien[0] && eU.dateien[0].text === '\ufeff<!DOCTYPE html><p>→</p>');
    /* Nr. 61: UTF-16 wird als UTF-16 heruntergeladen (gleiche Bytes wie die Datei) */
    var T61 = '<!DOCTYPE html><meta charset="utf-16"><p>Grüsse → 😀</p>', B61 = Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(T61, 'utf16le')]);
    var e61 = await oeffne(T61, { bom: true, zeichensatz: 'utf-16le' });
    await e61.O.herunterladen();
    var b61 = e61.dateien[0] && e61.dateien[0].roh[0];
    pruefe('Nr. 61 UTF-16LE: Download = Original-Bytes', !!b61 && typeof b61 !== 'string' && Buffer.from(b61).equals(B61));
    e61.O.wegnehmen();
    e16.O.wegnehmen(); e16s.O.wegnehmen(); eU.O.wegnehmen();
  }

  /* D14 (B3 Aufgabe 2, Prüfliste Nr. 7): gebündelte Botschaft { art:'texte', q, liste:[{ i, vorher, nachher }] } → eine Quelländerung, ein Rückgängig-Schritt.
     Attrappe: die Botschaft geht direkt an den Empfänger von 35d (die Prüfung in 35c baut Opus A). */
  {
    var N = 60, teile = []; for (var ti = 0; ti < N; ti++) teile.push('<b>Wort ' + ti + '</b> &amp; ');
    var t14 = '<!DOCTYPE html>\n<html><head><title>T</title></head><body>\n<p class="viele">' + teile.join('') + 'Ende</p>\n<p>Zweiter Absatz</p>\n</body></html>\n';
    var e14 = await oeffne(t14), q14 = qVon(e14.O, 'p', 'viele'), auf14 = function (m) { e14.verb[e14.verb.length - 1].auf(m); };
    var tk14 = e14.Q.textknoten(e14.O.analyse(), q14);
    pruefe('D14 Probe hat mehr als 50 Textknoten', tk14.length > 50 * 2);
    e14.rahmen({ art: 'wunsch', q: q14 }); e14.rahmen({ art: 'bearbeitet', q: q14 });
    var liste14 = tk14.map(function (t) { return { i: t.i, vorher: t.wert, nachher: t.wert.replace('Wort', 'Satz').replace(' & ', ' + ') }; });
    var soll14 = t14.replace(/Wort (\d+)/g, 'Satz $1').replace(/<\/b> &amp; /g, '</b> + ');
    var tA = Date.now();
    auf14({ art: 'texte', q: q14, liste: liste14 }); await warte(5);
    var dauer14 = Date.now() - tA;
    gleich('D14 alle ' + liste14.length + ' Änderungen in der Quelle, sonst nichts', e14.O.quelle() === soll14, true);
    e14.O.rueckgaengig(); await warte(5); e14.rahmen({ art: 'fertig', q: q14, grund: 'beende' }); await warte(20);   // wie der echte Rahmen: «beende» → «fertig»
    gleich('D14 ein Rückgängig = Original (ein Schritt)', e14.O.quelle() === t14, true);
    e14.O.wiederholen(); await warte(20);   // keine Bearbeitung mehr offen: wartet nicht
    gleich('D14 Wiederholen = alle Änderungen', e14.O.quelle() === soll14, true);
    console.log('   D14: ' + liste14.length + ' Textknoten in ' + dauer14 + ' ms');
    /* neue Bearbeitung, einzelnes «text» bleibt gültig */
    e14.rahmen({ art: 'wunsch', q: q14 }); e14.rahmen({ art: 'bearbeitet', q: q14 });
    var tk14b = e14.Q.textknoten(e14.O.analyse(), q14);
    e14.rahmen({ art: 'text', q: q14, i: tk14b.length - 1, vorher: tk14b[tk14b.length - 1].wert, nachher: 'Schluss' });
    await warte(5);
    pruefe('D14 einzelnes «text» bleibt gültig', /Schluss<\/p>/.test(e14.O.quelle()));
    /* ein Eintrag passt nicht (Text vom Skript): nichts ändern, Meldung, Ansicht neu */
    var vor14 = e14.O.quelle(), tk14c = e14.Q.textknoten(e14.O.analyse(), q14), nT = e14.toasts.length;
    var schlecht = tk14c.map(function (t) { return { i: t.i, vorher: t.wert, nachher: t.wert + 'x' }; }); schlecht[30].vorher = 'gibt es nicht';
    auf14({ art: 'texte', q: q14, liste: schlecht }); await warte(5);
    pruefe('D14 ein falscher Eintrag: ganze Botschaft verworfen, Quelle unverändert', e14.O.quelle() === vor14);
    pruefe('D14 ein falscher Eintrag: Meldung', e14.toasts.slice(nT).some(function (t) { return /Skript der Datei/.test(t[0]); }));
    /* Reihenfolge der Liste egal (rückwärts = gleiches Ergebnis); doppelter Eintrag: verworfen, Meldung «nicht eindeutig» (nicht «Skript»); keine Liste: verworfen */
    var vor14r = e14.O.quelle(), tk14r = e14.Q.textknoten(e14.O.analyse(), q14);
    var rueck = tk14r.map(function (t) { return { i: t.i, vorher: t.wert, nachher: t.wert + '·' }; }).reverse();
    auf14({ art: 'texte', q: q14, liste: rueck }); await warte(5);
    var tk14r2 = e14.Q.textknoten(e14.O.analyse(), q14);
    pruefe('D14 Liste rückwärts: alle Knoten genau einmal geändert', tk14r2.length === tk14r.length && tk14r2.every(function (t, j) { return t.wert === tk14r[j].wert + '·'; }));
    var vor14d = e14.O.quelle(), tk14d = e14.Q.textknoten(e14.O.analyse(), q14), nTd = e14.toasts.length;
    auf14({ art: 'texte', q: q14, liste: [{ i: 2, vorher: tk14d[2].wert, nachher: 'A' }, { i: 2, vorher: tk14d[2].wert, nachher: 'B' }] }); await warte(5);
    pruefe('D14 doppelter Eintrag: Quelle unverändert', e14.O.quelle() === vor14d);
    pruefe('D14 doppelter Eintrag: Meldung nicht «vom Skript»', e14.toasts.length > nTd && !e14.toasts.slice(nTd).some(function (t) { return /Skript der Datei/.test(t[0]); }));
    e14.rahmen({ art: 'wunsch', q: q14 }); e14.rahmen({ art: 'bearbeitet', q: q14 });
    auf14({ art: 'texte', q: q14, liste: { 0: { i: 0, vorher: tk14d[0].wert, nachher: 'X' }, length: 1 } }); await warte(5);
    pruefe('D14 liste kein Array: Quelle unverändert', e14.O.quelle() === vor14d);
    e14.rahmen({ art: 'wunsch', q: q14 }); e14.rahmen({ art: 'bearbeitet', q: q14 });
    /* ohne laufende Bearbeitung: nicht übernehmen */
    e14.rahmen({ art: 'fertig', q: q14 }); await warte(5);
    var vor14b = e14.O.quelle();
    auf14({ art: 'texte', q: q14, liste: [{ i: 0, vorher: e14.Q.textknoten(e14.O.analyse(), q14)[0].wert, nachher: 'fremd' }] }); await warte(5);
    pruefe('D14 ohne Bearbeitung nicht übernommen', e14.O.quelle() === vor14b);
    e14.O.wegnehmen();
  }

  /* D15 (B3 Aufgabe 4, Leitung 14:25): eine Definition von «Überlauf»: sichtbare Kinder im Fluss über die Grenze (Seiten mit .faden2: deren Oberkante,
     sonst Seitenende); absolut/fixed gesetzte Teile (k.lage aus 35c) und .faden2 selbst zählen nicht. Messung direkt an 35d (lage prüft 35c, Opus A). */
  {
    var t15 = '<!DOCTYPE html><html><head></head><body><section class="page" id="p1"><p>a</p><div class="deko">d</div></section>' +
      '<section class="page" id="p2"><p>b</p><div class="faden2">f</div></section><section class="page" id="p3"><p>c</p><div class="deko2">x</div></section></body></html>';
    var e15 = await oeffne(t15), A15 = e15.O.analyse();
    function q15(id) { var q = 0; A15.el.forEach(function (n, i) { if ((n.attrs || []).some(function (x) { return x.name === 'id' && x.value === id; })) q = i + 1; }); return q; }
    function kind(q, tag, kl, top, unten, lage) { var k = { q: q, tag: tag, klassen: kl, h: unten - top, top: top, unten: unten, sichtbar: true, felder: 0 }; if (lage) k.lage = lage; return k; }
    var p1 = q15('p1'), p2 = q15('p2'), p3 = q15('p3');
    var mess15 = { art: 'messung', schriftFehlt: [], seiten: [
      { q: p1, id: 'p1', klassen: 'page', auto: false, faden2: false, faden2Top: null, top: 0, unten: 1123, kinder: [kind(p1 + 1, 'p', '', 40, 900), kind(p1 + 2, 'div', 'deko', 1000, 1300, 'absolute')] },
      { q: p2, id: 'p2', klassen: 'page', auto: false, faden2: true, faden2Top: 2123, top: 1123, unten: 2246, kinder: [kind(p2 + 1, 'p', '', 1163, 2173), kind(p2 + 2, 'div', 'faden2', 2123, 2223, 'absolute')] },
      { q: p3, id: 'p3', klassen: 'page', auto: false, faden2: false, faden2Top: null, top: 2246, unten: 3369, kinder: [kind(p3 + 1, 'p', '', 2286, 3446), kind(p3 + 2, 'div', 'deko2', 2300, 3600, 'fixed')] }] };
    var pu = e15.O.ueberlauf(true); await warte(2);
    e15.verb[e15.verb.length - 1].auf(mess15);
    var ue15 = await pu;
    gleich('D15 Überlauf: p1 (nur absolute Deko darüber) nicht, p2 (Block über .faden2) 50 px, p3 (Block über Seitenende, fixed Deko zählt nicht) 77 px',
      ue15.map(function (x) { return [x.name, x.px]; }), [['«p2»', 50], ['«p3»', 77]]);
    var f15 = e15.O.fuer35g(mess15);
    gleich('D15 fuer35g: gleiche Regel für Seiten ohne .faden2 (p1 kein, p3 77 px)', [f15.messung.seiten[0].ueberlauf, Math.round(f15.messung.seiten[2].ueberlauf)], [undefined, 77]);
    /* ohne lage (heutige 35c) zählt ein Block wie bisher – nur .faden2 ist sicher ausgenommen */
    var mess15b = JSON.parse(JSON.stringify(mess15)); mess15b.seiten.forEach(function (s) { s.kinder.forEach(function (k) { delete k.lage; }); });
    var pu2 = e15.O.ueberlauf(true); await warte(2); e15.verb[e15.verb.length - 1].auf(mess15b);
    gleich('D15 ohne lage: Deko zählt, .faden2 nicht', (await pu2).map(function (x) { return [x.name, x.px]; }), [['«p1»', 177], ['«p2»', 50], ['«p3»', 231]]);
    e15.O.wegnehmen();
  }

  /* D16 (B3 Aufgabe 4, LS 1.05 «k1x»): nach Text (automatischer Umbruch) meldet «passt nicht auf eine Seite» nur für die bearbeitete bzw. vom Umbruch
     berührte Seite; «Umbruch prüfen» (von Hand) meldet alle */
  {
    var t16 = '<!DOCTYPE html><html><head></head><body><section class="page" id="a"><p class="x">Text A</p><div class="faden2">f</div></section>' +
      '<section class="page" id="b"><p class="y">Text B</p><div class="faden2">f</div></section></body></html>';
    var e16m = await oeffne(t16, { bauart: 'A' }), A16 = e16m.O.analyse();
    function q16(tag, kl) { return qVon(e16m.O, tag, kl); }
    var qa = q16('p', 'x'), qb = q16('p', 'y'), sa = q16('section'), sb = sa + 3;
    function mess16() {
      var a = e16m.O.analyse(), qa_ = qVon(e16m.O, 'p', 'x'), qb_ = qVon(e16m.O, 'p', 'y'), sa_ = qVon(e16m.O, 'section'), sb_ = qb_ - 1;
      return { art: 'messung', schriftFehlt: [], seiten: [
        { q: sa_, id: 'a', klassen: 'page', auto: false, faden2: true, faden2Top: 1000, top: 0, unten: 1123, kinder: [{ q: qa_, tag: 'p', klassen: 'x', h: 100, top: 40, unten: 140, sichtbar: true, felder: 0 }, { q: qa_ + 1, tag: 'div', klassen: 'faden2', h: 30, top: 1000, unten: 1030, sichtbar: true, felder: 0 }] },
        { q: sb_, id: 'b', klassen: 'page', auto: false, faden2: true, faden2Top: 2123, top: 1123, unten: 2246, kinder: [{ q: qb_, tag: 'p', klassen: 'y', h: 2000, top: 1163, unten: 3163, sichtbar: true, felder: 0 }, { q: qb_ + 1, tag: 'div', klassen: 'faden2', h: 30, top: 2123, unten: 2153, sichtbar: true, felder: 0 }] }] };
    }
    await bearbeiteText(e16m, qa, 'Text A neu');
    var nT16 = e16m.toasts.length;
    e16m.rahmen({ art: 'fertig', q: qa, grund: 'esc' }); await warte(5);
    e16m.verb[e16m.verb.length - 1].auf(mess16()); await warte(5);
    var auto16 = e16m.toasts.slice(nT16).map(function (t) { return t[0]; });
    pruefe('D16 automatisch: keine Meldung «passt nicht» für die unveränderte Seite b', !auto16.some(function (t) { return /«b»/.test(t) && /passt nicht/.test(t); }));
    pruefe('D16 automatisch: dafür Hinweis «schon im Original» für b (Entscheid David)', auto16.some(function (t) { return /«b»/.test(t) && /schon im Original/.test(t); }));
    var nT16b = e16m.toasts.length;
    var pm = e16m.O.umbrechen(false); await warte(5);
    e16m.verb[e16m.verb.length - 1].auf(mess16()); await pm;
    pruefe('D16 von Hand: Meldung «passt nicht» für b', e16m.toasts.slice(nT16b).some(function (t) { return /«b»/.test(t[0]) && /passt nicht/.test(t[0]); }));
    /* Nr. 10 (Leitung): die Meldung nennt den Absatz, der allein länger ist als eine Seite (Anfang des Texts), und wählt ihn */
    var m10 = e16m.toasts.slice(nT16b).filter(function (t) { return /«b»/.test(t[0]); }).map(function (t) { return t[0]; });
    pruefe('D16/Nr. 10 Meldung nennt den Absatz: «Ein Absatz auf Seite «b» … ist länger als eine Seite; bitte kürzen oder teilen», ist ' + JSON.stringify(m10),
      m10.some(function (t) { return /Ein Absatz auf Seite «b»/.test(t) && /«Text B»/.test(t) && /länger als eine Seite/.test(t) && /kürzen oder teilen/.test(t); }));
    pruefe('D16/Nr. 10 der Absatz ist gewählt', e16m.O.wahl && e16m.O.wahl() && e16m.O.wahl().q === qVon(e16m.O, 'p', 'y'));
    /* Schalter aus (eine Zeile): automatisch wieder alle Seiten */
    e16m.O.umbruchNurBeruehrte = false;
    await bearbeiteText(e16m, qVon(e16m.O, 'p', 'x'), 'Text A neu 2');
    var nT16s = e16m.toasts.length;
    e16m.rahmen({ art: 'fertig', q: qVon(e16m.O, 'p', 'x'), grund: 'esc' }); await warte(5);
    e16m.verb[e16m.verb.length - 1].auf(mess16()); await warte(5);
    pruefe('D16 Schalter aus: automatisch Meldung auch für unveränderte Seite b', e16m.toasts.slice(nT16s).some(function (t) { return /«b»/.test(t[0]) && /passt nicht/.test(t[0]); }));
    e16m.O.umbruchNurBeruehrte = true;
    /* bearbeitet man b selbst, kommt die Meldung auch automatisch */
    await bearbeiteText(e16m, qVon(e16m.O, 'p', 'y'), 'Text B neu');
    var nT16c = e16m.toasts.length;
    e16m.rahmen({ art: 'fertig', q: qVon(e16m.O, 'p', 'y'), grund: 'esc' }); await warte(5);
    e16m.verb[e16m.verb.length - 1].auf(mess16()); await warte(5);
    pruefe('D16 automatisch, b bearbeitet: Meldung für b', e16m.toasts.slice(nT16c).some(function (t) { return /«b»/.test(t[0]) && /passt nicht/.test(t[0]); }));
    e16m.O.wegnehmen();
  }

  /* D17 (Entscheid David, 03.12.): Der automatische Umbruch fasst nur Seiten an, die in diesem Schritt geändert wurden. Eine Seite, die schon im
     Original überläuft (LS 1.05 k1d), bleibt unverändert und bekommt nur einen Hinweis (einmal). Wird sie selbst geändert, wird sie umbrochen.
     Annahmen (der Leitung gemeldet): «Umbruch prüfen» von Hand fasst alle Seiten an; eine Änderung ausserhalb jeder Seite (z. B. <style>) gilt für alle. */
  {
    var t17 = '<!DOCTYPE html><html><head></head><body><section class="page" id="a"><p class="x">Text A</p><div class="faden2">f</div></section>' +
      '<section class="page" id="b"><p class="y1">Text B1</p><p class="y2">Text B2</p><div class="faden2">f</div></section></body></html>';
    var H17 = { x: 100, y1: 600, y2: 600 };
    function mess17(e) {   // Seiten untereinander, Blöcke ab top + 40, .faden2 bei top + 1000
      var a = e.O.analyse(), seiten = [];
      a.el.forEach(function (n, i) {
        if (n.tagName !== 'section') return;
        var top = seiten.length * 1123, y = top + 40, id = (n.attrs.filter(function (x) { return x.name === 'id'; })[0] || {}).value;
        var kinder = n.childNodes.filter(function (c) { return c.lwQ; }).map(function (c) {
          var kl = (c.attrs.filter(function (x) { return x.name === 'class'; })[0] || {}).value || '';
          if (kl === 'faden2') return { q: c.lwQ, tag: c.tagName, klassen: kl, h: 30, top: top + 1000, unten: top + 1030, sichtbar: true, felder: 0 };
          var h = H17[kl] || 50, k = { q: c.lwQ, tag: c.tagName, klassen: kl, h: h, top: y, unten: y + h, sichtbar: true, felder: 0 }; y += h; return k;
        });
        seiten.push({ q: i + 1, id: id, klassen: 'page', auto: n.attrs.some(function (x) { return x.name === 'data-lw-auto'; }), faden2: true, faden2Top: top + 1000, top: top, unten: top + 1123, kinder: kinder });
      });
      return { art: 'messung', schriftFehlt: [], seiten: seiten };
    }
    async function umbruchRunden(e, start) {   // beantwortet Messungen und «bereit», bis der Umbruch fertig ist
      for (var r = 0; r < 8; r++) {
        await warte(5);
        var letzte = e.gesendet[e.gesendet.length - 1];
        if (e.gesendet.length > start && letzte && letzte.art === 'messe') { start = e.gesendet.length; e.verb[e.verb.length - 1].auf(mess17(e)); continue; }
        if (e.gesendet.length > start) { start = e.gesendet.length; e.rahmen({ art: 'bereit', seiten: 3, hoehe: 3000 }); continue; }
      }
      await warte(5);
    }
    var e17 = await oeffne(t17, { bauart: 'A' }), src17 = e17.O.analyse().src;
    await bearbeiteText(e17, qVon(e17.O, 'p', 'x'), 'Text A neu');
    var nT17 = e17.toasts.length, nG17 = e17.gesendet.length;
    e17.rahmen({ art: 'fertig', q: qVon(e17.O, 'p', 'x'), grund: 'esc' }); await umbruchRunden(e17, nG17);
    var t17a = e17.toasts.slice(nT17).map(function (t) { return t[0]; }), s17a = e17.O.analyse().src;
    pruefe('D17 a geändert: Seite b (im Original 240 px über) bleibt unverändert', s17a.indexOf('id="bb"') < 0 && s17a.indexOf('data-lw-auto') < 0 && s17a.replace('Text A neu', 'Text A') === src17);
    pruefe('D17 a geändert: Hinweis «läuft schon im Original über» für b', t17a.some(function (t) { return /«b»/.test(t) && /schon im Original/.test(t) && /240 px/.test(t) && /unverändert/.test(t); }));
    pruefe('D17 a geändert: keine Meldung «passt nicht» für b', !t17a.some(function (t) { return /passt nicht/.test(t); }));
    /* nochmals a ändern: der Hinweis kommt nicht jedes Mal */
    await bearbeiteText(e17, qVon(e17.O, 'p', 'x'), 'Text A neu 2');
    nT17 = e17.toasts.length; nG17 = e17.gesendet.length;
    e17.rahmen({ art: 'fertig', q: qVon(e17.O, 'p', 'x'), grund: 'esc' }); await umbruchRunden(e17, nG17);
    pruefe('D17 Hinweis je Seite nur einmal', !e17.toasts.slice(nT17).some(function (t) { return /schon im Original/.test(t[0]); }));
    /* b selbst ändern: b wird umbrochen (B2 auf eine neue Seite bb) */
    await bearbeiteText(e17, qVon(e17.O, 'p', 'y1'), 'Text B1 neu');
    nT17 = e17.toasts.length; nG17 = e17.gesendet.length;
    e17.rahmen({ art: 'fertig', q: qVon(e17.O, 'p', 'y1'), grund: 'esc' }); await umbruchRunden(e17, nG17);
    var s17c = e17.O.analyse().src;
    pruefe('D17 b geändert: b wird umbrochen (neue Seite bb mit B2)', /id="bb"[^]*Text B2/.test(s17c) && /id="b"[^]*Text B1 neu[^]*id="bb"/.test(s17c));
    e17.O.wegnehmen();
    /* Änderung ausserhalb jeder Seite (<style>): gilt für alle Seiten */
    var e17s = await oeffne(t17, { bauart: 'A' });
    e17s.O.aendere('Stil', e17s.O.analyse().src.replace('<head></head>', '<head><style>p{margin:0}</style></head>'), { ansicht: 'struktur' }); await warte(5);
    var nG17s = e17s.gesendet.length; e17s.O.umbrechen(true); await umbruchRunden(e17s, nG17s);
    pruefe('D17 <style> geändert: alle Seiten gelten als geändert, b wird umbrochen', /id="bb"/.test(e17s.O.analyse().src));
    e17s.O.wegnehmen();
    /* «Umbruch prüfen» von Hand: alle Seiten */
    var e17h = await oeffne(t17, { bauart: 'A' }), nG17h = e17h.gesendet.length;
    e17h.O.umbrechen(false); await umbruchRunden(e17h, nG17h);
    pruefe('D17 von Hand: b wird umbrochen', /id="bb"/.test(e17h.O.analyse().src));
    e17h.O.wegnehmen();

  /* D18 (Leitung, Standardweg mit Schalter «ein»): Text auf der BERÜHRTEN Seite so ändern, dass sie überläuft → automatischer Umbruch →
     Rückgängig → Wiederholen; die Quelle ist jedes Mal byte-gleich zum erwarteten Stand */
  {
    var t18 = '<!DOCTYPE html><html><head></head><body><section class="page" id="b"><p class="y1">Text B1</p><p class="y2">Text B2</p><div class="faden2">f</div></section></body></html>';
    var e18 = await oeffne(t18, { bauart: 'A' });
    pruefe('D18 Schalter steht auf «ein»', e18.O.umbruchNurBeruehrte === true);
    H17.y1 = 400; H17.y2 = 400;   // passt zuerst (800 ≤ 960)
    await bearbeiteText(e18, qVon(e18.O, 'p', 'y1'), 'Text B1 sehr lang');
    var nach18Text = t18.replace('Text B1', 'Text B1 sehr lang');
    H17.y1 = 700;                // durch die Änderung läuft b über (1100 > 960)
    var nG18 = e18.gesendet.length;
    e18.rahmen({ art: 'fertig', q: qVon(e18.O, 'p', 'y1'), grund: 'esc' }); await umbruchRunden(e18, nG18);
    var s18 = e18.O.analyse().src;
    var erwartet18 = '<!DOCTYPE html><html><head></head><body><section class="page" id="b"><p class="y1">Text B1 sehr lang</p><div class="faden2">f</div></section>\n' +
      '<section class="page" id="bb" data-lw-auto="1"><p class="y2">Text B2</p>\n  <div class="faden2">f</div></section></body></html>';
    gleich('D18 Umbruch: b behält B1, neue Seite bb (data-lw-auto) mit B2 – Quelle wie erwartet', s18, erwartet18);
    e18.O.rueckgaengig(); await warte(1000);
    pruefe('D18 Rückgängig (Text + Umbruch ein Schritt): byte-gleich zum Original', e18.O.analyse().src === t18);
    e18.O.wiederholen(); await warte(1000);
    pruefe('D18 Wiederholen: byte-gleich zum Stand nach dem Umbruch', e18.O.analyse().src === s18);
    H17.y1 = 600; H17.y2 = 600;
    e18.O.wegnehmen();
  }
  }

  /* D19 (Zusatz 9, Gegenlesung 7.2): Antwortet die Ansicht beim Beenden der Bearbeitung nicht (800 ms), geht es nicht still weiter:
     Hinweis, dass die letzte Eingabe vielleicht fehlt; die Bearbeitung gilt als beendet (nächstes Speichern wartet nicht erneut) */
  {
    var e19 = await oeffne('<!DOCTYPE html><html><head></head><body><p class="x">Eins</p></body></html>');
    var q19 = qVon(e19.O, 'p', 'x');
    await bearbeiteText(e19, q19, 'Eins zwei');   // Bearbeitung läuft, kein «fertig» vom Rahmen
    var nT19 = e19.toasts.length, t19 = Date.now();
    var ok19 = await e19.O.speichern();
    var neu19 = e19.toasts.slice(nT19).map(function (t) { return t[0]; });
    pruefe('D19 Speichern trotz stummer Ansicht (gespeichert wird der Stand der Quelle)', ok19 === true && /Eins zwei/.test(e19.gespeichert[e19.gespeichert.length - 1].dateitext || JSON.stringify(e19.gespeichert[e19.gespeichert.length - 1])));
    pruefe('D19 Hinweis: Ansicht hat nicht geantwortet, letzte Eingabe vielleicht nicht übernommen', neu19.some(function (t) { return /nicht geantwortet/.test(t) && /letzte Eingabe/.test(t); }));
    var t19b = Date.now(); await e19.O.speichern();
    pruefe('D19 zweites Speichern wartet nicht erneut 800 ms', Date.now() - t19b < 400);
    e19.O.wegnehmen();
  }

  /* 35g gibt bei ungültiger Stelle { fehler: 'stelle' } zurück (B3, Befund 2): verständlicher Text statt «Das ging nicht.» */
  pruefe('Fehlertext für stelle', /Umbruch/.test(O.fehlerText({ fehler: 'stelle' })));

  /* D12 (Leitung 14:50): Knopf «PDF mit Feldern» in der Kopfleiste (das Band liegt unter der Hülle) */
  {
    function knopfPdf(e) { return e.O.offen() && e.O.huelle().querySelector('[data-ho="pdf"]'); }
    async function mitBefehl(aktiv) {
      var e = umgebung(), aus = [];
      e.LW.befehle = { 'ho.pdf-felder': { titel: 'PDF mit Feldern', aktiv: function () { return aktiv; } } };
      e.LW.befehlAktiv = function (id) { var b = e.LW.befehle[id]; return b ? b.aktiv() : 'Noch nicht vorhanden.'; };
      e.LW.fuehreAus = function (id) { aus.push(id); return true; };
      await e.O.zeige({ v: 2, id: 'dp', art: 'htmloriginal', titel: 'D', dateitext: probe('a-lernpfad.html'), seiten: [] }); await warte(5);
      return { e: e, aus: aus };
    }
    var m1 = await mitBefehl(true), k1 = knopfPdf(m1.e);
    pruefe('D12 Knopf «PDF mit Feldern» da, wenn der Befehl da ist', !!k1 && /PDF mit Feldern/.test(k1.textContent));
    pruefe('D12 Knopf frei, wenn der Befehl aktiv ist', !!k1 && k1.getAttribute('aria-disabled') !== 'true');
    if (k1 && k1.listeners.click) k1.listeners.click.forEach(function (f) { f({}); });
    gleich('D12 Klick führt ho.pdf-felder aus', m1.aus, ['ho.pdf-felder']);
    m1.e.O.wegnehmen();
    var m2 = await mitBefehl('PDF mit Feldern gibt es in der installierten App.'), k2 = knopfPdf(m2.e);
    pruefe('D12 gesperrt im Browser (aria-disabled)', !!k2 && k2.getAttribute('aria-disabled') === 'true');
    pruefe('D12 gesperrt: Satz aus befehlAktiv als Titel', !!k2 && k2.getAttribute('title') === 'PDF mit Feldern gibt es in der installierten App.');
    m2.e.O.wegnehmen();
    var e3 = umgebung(); await e3.O.zeige({ v: 2, id: 'dq', art: 'htmloriginal', titel: 'D', dateitext: probe('a-lernpfad.html'), seiten: [] }); await warte(5);
    pruefe('D12 ohne Befehl kein Knopf', !knopfPdf(e3));
    e3.O.wegnehmen();
  }

  /* D1 (Nr. 1): Bauart B – Textänderung lädt die Ansicht nicht neu */
  {
    var e = await oeffne(probe('b-skriptseiten.html'), { dateiname: 'b.html' });
    var rf = findeRahmen(e.ctx.document.body), q = qVon(e.O, 'p'), vor = rf.srcdoc;
    pruefe('D1 Bauart B erkannt', e.O.offen().bauart === 'B' || /B/.test(e.O.offen().bauart || 'B'));
    await bearbeiteText(e, q, 'Erster Absatz geändert.'); e.rahmen({ art: 'fertig', q: q }); await warte(30);
    pruefe('D1 Bauart B: Text in der Quelle geändert', e.O.quelle().indexOf('Erster Absatz geändert.') > 0);
    pruefe('D1 Bauart B: Textänderung lädt die Ansicht nicht neu (srcdoc gleich)', rf.srcdoc === vor);
    e.O.wegnehmen();
  }

  /* D2 (Nr. 2): Rückgängig/Wiederholen einer Attribut-Änderung zeigt den Wert aus der Quelle */
  var e2 = await oeffne(text); var q2 = qVon(e2.O, 'p', 'ww-p');
  e2.O.aendere('Klasse', e2.Q.setzeAttribut(e2.O.analyse(), q2, 'class', 'ww-p neu'), { ansicht: { was: 'attr', q: q2, name: 'class', wert: 'ww-p neu' } });
  e2.rahmen({ art: 'gewendet', ok: true, nr: e2.gesendet.filter(function (m) { return m.art === 'wende'; }).pop().nr });
  e2.O.aendere('Titel', e2.Q.setzeAttribut(e2.O.analyse(), q2, 'title', 'T'), { ansicht: { was: 'attr', q: q2, name: 'title', wert: 'T' } });
  var letzteWende = function () { return e2.gesendet.filter(function (m) { return m.art === 'wende'; }).pop(); };
  e2.O.rueckgaengig(); await warte(10);
  pruefe('D2 Rückgängig (neues Attribut): Ansicht entfernt es (wert null), ist ' + JSON.stringify(letzteWende()), letzteWende().name === 'title' && letzteWende().wert === null);
  e2.O.rueckgaengig(); await warte(10);
  pruefe('D2 Rückgängig (Klasse): Ansicht zeigt den alten Wert «ww-p», ist ' + JSON.stringify(letzteWende()), letzteWende().name === 'class' && letzteWende().wert === 'ww-p');
  e2.O.wiederholen(); await warte(10);
  pruefe('D2 Wiederholen: Ansicht zeigt «ww-p neu»', letzteWende().name === 'class' && letzteWende().wert === 'ww-p neu');
  e2.O.wegnehmen();

  /* D3 (Nr. 4): «Gespeichert» nur, wenn sich während des Speicherns nichts geändert hat */
  var e3 = await oeffne(text), frei3 = null; var q3 = qVon(e3.O, 'p', 'ww-p');
  e3.LW.ablage.speichern = function (d) { d.v = 2; return new Promise(function (ok) { frei3 = ok; }); };
  e3.O.aendere('Klasse', e3.Q.setzeAttribut(e3.O.analyse(), q3, 'class', 'ww-p a'), { ansicht: 'struktur' });
  var sp3 = e3.O.speichern(); await warte(10);
  e3.O.aendere('Klasse 2', e3.Q.setzeAttribut(e3.O.analyse(), q3, 'class', 'ww-p b'), { ansicht: 'struktur' });
  frei3(); await sp3; await warte(5);
  pruefe('D3 Änderung während des Speicherns: weiter ungespeichert', e3.O.ungespeichert());
  pruefe('D3 Stand zeigt «Ungespeichert», ist «' + e3.O.huelle().querySelector('.lw-ho-stand').textContent + '»', /Ungespeichert/.test(e3.O.huelle().querySelector('.lw-ho-stand').textContent));
  pruefe('D3 keine Meldung «Gespeichert.» ohne Vorbehalt', !e3.toasts.some(function (t) { return t[0] === 'Gespeichert.'; }));
  e3.LW.ablage.speichern = function (d) { d.v = 3; return Promise.resolve(); };
  await e3.O.speichern();
  pruefe('D3 danach ohne Änderung: gespeichert', !e3.O.ungespeichert());
  e3.O.wegnehmen();

  /* D4 (Nr. 5): Mac-App, relative Dateien nur im Ordner der Datei */
  var lese = [], fehlendGemeldet = null;
  var e4 = umgebung();
  e4.LW.app = { da: function () { return true; }, roh: function () { return { fs: { readFile: function (p) { lese.push(p); return Promise.resolve(new Uint8Array([1, 2, 3])); } } }; } };
  e4.LW.an('ho-fehlend', function (f) { fehlendGemeldet = f; });
  var imgs = ['ok.png', 'sub/ok2.png', 'a/../b.png', '../geheim.png', '/etc/passwd', 'a/../../x.png', '%2e%2e/y.png', '%E0%A4%A.png', '..%2F..%2Fz.png', 'x\\..\\..\\w.png', '%43:/c.png', 'sub/%00x.png', '..'];
  var html4 = '<!doctype html><html><head><title>t</title></head><body>' + imgs.map(function (s) { return '<img src="' + s + '">'; }).join('') + '</body></html>';
  await e4.O.zeige({ v: 2, id: 'd4', art: 'htmloriginal', titel: 'D4', dateitext: html4, seiten: [], dateiPfad: '/Users/d/ordner/datei.html' }); await warte(20);
  var rf4 = findeRahmen(e4.ctx.document.body);
  gleich('D4 gelesen werden nur Dateien im Ordner', lese.slice().sort(), ['/Users/d/ordner/b.png', '/Users/d/ordner/ok.png', '/Users/d/ordner/sub/ok2.png']);
  pruefe('D4 Ansicht wird trotz kaputter Adresse aufgebaut (decodeURIComponent wirft nicht)', rf4 && rf4.srcdoc.length > 100 && !e4.toasts.some(function (t) { return /Ansicht liess sich nicht aufbauen/.test(t[0]); }));
  pruefe('D4 böse Pfade gelten als fehlend (' + (fehlendGemeldet && fehlendGemeldet.length) + ')', fehlendGemeldet && fehlendGemeldet.length === imgs.length - 3);
  e4.O.wegnehmen();
  /* D4b (Zusatz 6, Gegenlesung 7.2): nur bekannte Endungen (Bild, Stil, Skript, Schrift, Ton, Film) und nur bis 25 MB je Datei / 100 MB zusammen */
  {
    var lese4b = [], MB = 1024 * 1024, groesse4b = { 'a.png': 10, 'gross.png': 30 * MB, 'ohne-stat.jpg': 30 * MB, 'b1.woff2': 24 * MB, 'b2.woff2': 24 * MB, 'b3.woff2': 24 * MB, 'b4.woff2': 24 * MB, 'b5.woff2': 24 * MB };
    var e4b = umgebung(), fehlend4b = null;
    e4b.LW.app = { da: function () { return true; }, roh: function () { return { fs: {
      stat: function (p) { var n = p.replace(/^.*\//, ''); if (n === 'ohne-stat.jpg') return Promise.reject(new Error('stat geht nicht')); return Promise.resolve({ size: groesse4b[n] || 5, mode: 0o644 }); },
      readFile: function (p) { var n = p.replace(/^.*\//, ''); lese4b.push(n); return Promise.resolve(new Uint8Array(n === 'ohne-stat.jpg' ? 30 * MB : 3)); } } }; } };
    e4b.LW.an('ho-fehlend', function (f) { fehlend4b = f; });
    var srcs4b = ['a.png', 'notiz.txt', 'geheim', 'daten.json', 'gross.png', 'ohne-stat.jpg', 'b1.woff2', 'b2.woff2', 'b3.woff2', 'b4.woff2', 'b5.woff2'];
    var html4b = '<!doctype html><html><head><title>t</title></head><body>' + srcs4b.map(function (s) { return '<img src="' + s + '">'; }).join('') + '</body></html>';
    await e4b.O.zeige({ v: 2, id: 'd4b', art: 'htmloriginal', titel: 'D4b', dateitext: html4b, seiten: [], dateiPfad: '/Users/d/ordner/datei.html' }); await warte(30);
    gleich('D4b gelesen: nur bekannte Endungen, nicht über 25 MB (stat vorher), höchstens 100 MB zusammen', lese4b.slice().sort(), ['a.png', 'b1.woff2', 'b2.woff2', 'b3.woff2', 'b4.woff2', 'ohne-stat.jpg']);
    var rf4b = findeRahmen(e4b.ctx.document.body);
    pruefe('D4b ohne stat gelesene Datei über 25 MB kommt nicht in die Ansicht', rf4b && rf4b.srcdoc.indexOf('src="ohne-stat.jpg"') > 0 && rf4b.srcdoc.indexOf('src="a.png"') < 0);
    gleich('D4b ausgelassene gelten als fehlend', (fehlend4b || []).map(function (r) { return r.wert; }).sort(), ['b5.woff2', 'daten.json', 'geheim', 'gross.png', 'notiz.txt', 'ohne-stat.jpg']);
    e4b.O.wegnehmen();
  }

  /* D5 (Nr. 9): q-lose, unsichtbare Kinder (style, script, template) blockieren den Umbruch nicht */
  var e5 = await oeffne(text), a5 = e5.O.analyse(), sq = 0; a5.el.forEach(function (n, i) { if (!sq && n.tagName === 'section') sq = i + 1; });
  function kind(q, tag, extra) { return Object.assign({ q: q, tag: tag, klassen: '', h: 50, top: 100, unten: 150, sichtbar: true, felder: 0 }, extra || {}); }
  function mess(kinder, extra) { return { seiten: [Object.assign({ q: sq, id: 's', klassen: 'page', auto: false, faden2: false, faden2Top: null, top: 0, unten: 1123, kinder: kinder }, extra || {})], schriftFehlt: [] }; }
  var f5 = e5.O.fuer35g(mess([kind(sq + 1, 'p'), kind(0, 'style', { sichtbar: false, h: 0 }), kind(0, 'script', { sichtbar: false, h: 0 }), kind(0, 'template', { sichtbar: false, h: 0 })]));
  pruefe('D5 <style>/<script>/<template> ohne q blockieren nicht (ohneQ=' + f5.ohneQ + ')', f5.ohneQ === false);
  pruefe('D5 35g bekommt nur Kinder mit q', f5.messung.seiten[0].kinder.length === 1 && f5.messung.seiten[0].kinder[0].q === sq + 1);
  pruefe('D5 sichtbares Kind ohne q (vom Skript erzeugt) blockiert weiterhin', e5.O.fuer35g(mess([kind(sq + 1, 'p'), kind(0, 'div')])).ohneQ === true);
  /* D10b (B1b): leere Seite bekommt denselben Platz wie eine Seite mit Fluss */
  var kopf = kind(sq + 1, 'div', { klassen: 'band', top: 40, unten: 100, h: 60 }), fest = kind(sq + 2, 'div', { klassen: 'faden2', top: 1083, unten: 1100, h: 17 });
  var leer = e5.O.fuer35g(mess([kopf, fest], { faden2: true, faden2Top: 1083 })).messung.seiten[0].platz;
  var fluss = e5.O.fuer35g(mess([kopf, kind(sq + 3, 'p', { top: 100, unten: 150 }), fest], { faden2: true, faden2Top: 1083 })).messung.seiten[0].platz;
  pruefe('B1b leere Seite: platz = 983 (ab Unterkante Kopf), ist ' + leer, leer === 983);
  pruefe('B1b Seite mit Fluss: platz = 983, ist ' + fluss, fluss === 983);
  e5.O.wegnehmen();

  /* D6 (Nr. 10): nach Aufbau-Änderungen läuft bei A-L und C die Überlauf-Anzeige */
  for (var bi = 0; bi < 2; bi++) {
    var tx = bi ? probe('c-feste-seiten.html') : '<!doctype html><html><head><title>x</title></head><body><section class="page"><p>x</p></section></body></html>';
    var e6 = await oeffne(tx), bq = qVon(e6.O, 'body'), vorM = e6.gesendet.filter(function (m) { return m.art === 'messe'; }).length;
    e6.O.aendere('Einfügen', e6.Q.setzeAttribut(e6.O.analyse(), bq, 'class', 'neu'), { ansicht: 'struktur', umbruch: true }); await warte(20);
    e6.rahmen({ art: 'bereit', seiten: 2, hoehe: 1000 }); await warte(20);
    pruefe('D6 Bauart ' + e6.O.bauart(e6.O.analyse()) + ': nach Aufbau-Änderung wird gemessen (Überlauf)', e6.gesendet.filter(function (m) { return m.art === 'messe'; }).length > vorM);
    e6.rahmen({ art: 'messung', seiten: [], schriftFehlt: [] }); await warte(5);
    e6.O.wegnehmen();
  }

  /* D7 (Nr. 11): doc.verteilt */
  var e7 = await oeffne(text);
  pruefe('D7 Schnittstelle setzeVerteilt/verteilt', typeof e7.O.setzeVerteilt === 'function' && typeof e7.O.verteilt === 'function');
  e7.O.setzeVerteilt && e7.O.setzeVerteilt(true);
  pruefe('D7 doc.verteilt gesetzt, ungespeichert', e7.O.offen().verteilt === true && e7.O.ungespeichert());
  pruefe('D7 Messung für 35g trägt verteilt', e7.O.fuer35g(mess([kind(sq + 1, 'p')])).messung.verteilt === true);
  await e7.O.speichern();
  pruefe('D7 verteilt wird im Dokument gespeichert', e7.gespeichert[e7.gespeichert.length - 1].verteilt === true);
  e7.LW.melde('ho-verteilt', { id: 'dd' }); e7.O.setzeVerteilt && e7.O.setzeVerteilt(false);
  pruefe('D7 zurücknehmbar', e7.O.verteilt() === false);
  e7.O.wegnehmen();

  /* D8 (Nr. 13): print()-Schleife flutet keine Meldungen */
  var e8 = await oeffne(text);
  for (var di = 0; di < 30; di++) e8.rahmen({ art: 'drucke' });
  pruefe('D8 30× drucke = 1 Meldung (ist ' + e8.toasts.filter(function (t) { return /drucken/.test(t[0]); }).length + ')', e8.toasts.filter(function (t) { return /drucken/.test(t[0]); }).length === 1);
  e8.O.wegnehmen();

  /* D9 (Nr. 14): Text-Patches derselben Bearbeitung = ein Schritt; Rückgängig lädt nicht neu */
  var e9 = await oeffne(text), q9 = qVon(e9.O, 'p', 'ww-p'), rf9 = findeRahmen(e9.ctx.document.body);
  var t9 = await bearbeiteText(e9, q9, 'Eins'); e9.rahmen({ art: 'text', q: q9, i: 0, vorher: 'Eins', nachher: 'Eins zwei' }); e9.rahmen({ art: 'text', q: q9, i: 0, vorher: 'Eins zwei', nachher: 'Eins zwei drei' });
  e9.rahmen({ art: 'fertig', q: q9 }); await warte(10);
  var vor9 = rf9.srcdoc; e9.gesendet.length = 0;
  e9.O.rueckgaengig(); await warte(30);
  pruefe('D9 ein Rückgängig = Ursprung (3 Textänderungen = 1 Schritt)', e9.O.quelle() === text);
  pruefe('D9 Rückgängig lädt die Ansicht nicht neu', rf9.srcdoc === vor9);
  pruefe('D9 Rückgängig führt die Texte per «wende» nach', e9.gesendet.some(function (m) { return m.art === 'wende' && m.was === 'texte'; }));
  e9.O.wegnehmen();

  /* D11 (Nr. 3): ⌘Z / ⌘S setzen preventDefault */
  var e11 = await oeffne(text), pd = {};
  (e11.hoerer['dom:keydown'] || []).forEach(function (f) { ['z', 's'].forEach(function (k) { f({ metaKey: true, key: k, shiftKey: false, altKey: false, target: { closest: function () { return null; } }, preventDefault: function () { pd[k] = true; } }); }); });
  pruefe('D11 ⌘Z und ⌘S rufen preventDefault', pd.z === true && pd.s === true);
  e11.O.wegnehmen();


  /* F1 (Leitung): Verbindung verloren -> Ansicht neu laden; höchstens 3 automatische Neuladungen je 60 s */
  {
    var ef = await oeffne(text);
    pruefe('F1 35d übergibt «verloren» an die Brücke', typeof ef.verb[ef.verb.length - 1].verloren === 'function');
    var n0 = ef.verb.length;
    ef.verb[ef.verb.length - 1].verloren && ef.verb[ef.verb.length - 1].verloren('neu-geladen'); await warte(10);
    pruefe('F1 neu-geladen: Ansicht wird neu verbunden (' + (ef.verb.length - n0) + ' neue Verbindung)', ef.verb.length === n0 + 1);
    pruefe('F1 neu-geladen: kein Toast', !ef.toasts.length);
    ef.verb[ef.verb.length - 1].verloren && ef.verb[ef.verb.length - 1].verloren('keine-antwort'); await warte(10);
    pruefe('F1 keine-antwort: Toast «antwortet nicht» und neu verbunden', ef.verb.length === n0 + 2 && ef.toasts.some(function (t) { return /antwortet nicht/.test(t[0]); }));
    ef.verb[ef.verb.length - 1].verloren && ef.verb[ef.verb.length - 1].verloren('neu-geladen'); await warte(10);
    pruefe('F1 dritte Neuladung innerhalb 60 s geht noch', ef.verb.length === n0 + 3);
    ef.toasts.length = 0;
    ef.verb[ef.verb.length - 1].verloren && ef.verb[ef.verb.length - 1].verloren('neu-geladen'); await warte(10);
    pruefe('F1 vierte innerhalb 60 s: keine Endlosschleife, nicht neu verbunden', ef.verb.length === n0 + 3);
    pruefe('F1 vierte: nur Toast', ef.toasts.length === 1);
    /* alte Verbindung (nach Neuladung) meldet spät: ignorieren */
    var altV = ef.verb[n0 - 1]; altV.verloren && altV.verloren('neu-geladen'); await warte(10);
    pruefe('F1 Meldung einer alten Verbindung wird ignoriert', ef.verb.length === n0 + 3);
    ef.O.wegnehmen();
  }

  /* F2 (Leitung): wende style trägt stil, stile, alt */
  {
    var tsx = '<!doctype html><html><head><style>a{x:1}</style><style>p{color:red}</style></head><body><p>x</p></body></html>';
    var es = await oeffne(tsx), sq2 = 0; es.O.analyse().el.forEach(function (n, i) { if (n.tagName === 'style') sq2 = i + 1; });
    es.gesendet.length = 0;
    var rt = es.Q.rohtext(es.O.analyse(), sq2), neuS = es.Q.ersetzeBereich(es.O.analyse(), rt.s, rt.e, 'p{color:blue}');
    es.O.aendere('Stil', neuS, { ansicht: { was: 'style', q: sq2 } }); await warte(5);
    var ws = es.gesendet.filter(function (m) { return m.art === 'wende'; })[0];
    pruefe('F2 wende style: text, stil 1, stile 2, alt = alter Text, ist ' + JSON.stringify(ws), ws && ws.text === 'p{color:blue}' && ws.stil === 1 && ws.stile === 2 && ws.alt === 'p{color:red}');
    es.gesendet.length = 0; es.rahmen({ art: 'gewendet', ok: true, nr: ws.nr });
    es.O.rueckgaengig(); await warte(10);
    var ws2 = es.gesendet.filter(function (m) { return m.art === 'wende'; })[0];
    pruefe('F2 Rückgängig eines Stils: alt = Text vor dem Rückgängig, ist ' + JSON.stringify(ws2), ws2 && ws2.text === 'p{color:red}' && ws2.alt === 'p{color:blue}' && ws2.stil === 1 && ws2.stile === 2);
    es.O.wegnehmen();
  }

  /* F5 (Leitung): «Ungespeichert» = aktueller Text !== zuletzt gespeicherter/geöffneter Text */
  {
    var e5f = await oeffne(text), q5f = qVon(e5f.O, 'p', 'ww-p'), stand5 = function () { return e5f.O.huelle().querySelector('.lw-ho-stand').textContent; };
    /* Fund b (Leitung, Probe A+B): beim blossen Öffnen kein «Gespeichert», sondern «Unverändert»; «Gespeichert» erst nach einem Speichern */
    pruefe('F5/Fund b direkt nach dem Öffnen: Stand «Unverändert», ist «' + stand5() + '»', stand5() === 'Unverändert');
    pruefe('F5/Fund b beim Öffnen keine Meldung «Gespeichert»', !e5f.toasts.some(function (t) { return /Gespeichert/.test(t[0]); }));
    e5f.O.aendere('Klasse', e5f.Q.setzeAttribut(e5f.O.analyse(), q5f, 'class', 'ww-p a'), { ansicht: 'struktur' });
    pruefe('F5 nach Änderung: ungespeichert', e5f.O.ungespeichert() && /Ungespeichert/.test(stand5()));
    e5f.O.rueckgaengig(); await warte(10);
    pruefe('F5 Rückgängig bis zum geöffneten Stand (noch nie gespeichert): Stand «Unverändert», ist «' + stand5() + '»', !e5f.O.ungespeichert() && stand5() === 'Unverändert');
    e5f.O.wiederholen(); await warte(10);
    pruefe('F5 Wiederholen: wieder ungespeichert', e5f.O.ungespeichert());
    await e5f.O.speichern();
    pruefe('F5 gespeichert', !e5f.O.ungespeichert());
    e5f.O.rueckgaengig(); await warte(10);
    pruefe('F5 Rückgängig nach Speichern: ungespeichert', e5f.O.ungespeichert());
    e5f.O.wiederholen(); await warte(10);
    pruefe('F5 Wiederholen bis zum gespeicherten Stand: gespeichert, Stand «' + stand5() + '»', !e5f.O.ungespeichert() && stand5() === 'Gespeichert');
    e5f.O.wegnehmen();
  }

  /* nacht-par-k: «Direkt speichern» im Browser (35n über amOrt in 35d): Speichern schreibt in die verbundene Datei, Meldung nennt die Originaldatei;
     ohne Verbindung nur Ablage; in der Mac-App bleibt 35e zuständig (35n wird nicht gerufen) */
  {
    var html9 = '<!doctype html><html><head><title>t</title></head><body><p>Hallo Welt</p></body></html>';
    var mkHandle = function (txt) { var h = { name: 'x.html', kind: 'file', bytes: new TextEncoder().encode(txt), schreib: 0,
      queryPermission: function () { return Promise.resolve('granted'); }, requestPermission: function () { return Promise.resolve('granted'); },
      getFile: function () { var b = h.bytes; return Promise.resolve({ arrayBuffer: function () { return Promise.resolve(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); } }); },
      createWritable: function () { var tmp = null; return Promise.resolve({ write: function (b) { tmp = b; return Promise.resolve(); }, close: function () { h.bytes = tmp; h.schreib++; return Promise.resolve(); } }); } }; return h; };
    var e9 = await oeffne(html9); e9.ctx.navigator = {};   // im Browser gibt es navigator immer; Sicherung in OPFS fehlt hier (navigator.storage)
    lade(e9.ctx, 'src/js/35n-ho-speichern-web.js');
    var h9 = mkHandle(html9); await e9.LW.hoWeb.verbinde(e9.O.offen(), h9, h9.bytes);
    var neu9 = html9.replace('Hallo Welt', 'Hallo ZQprobe');
    e9.O.aendere('Test', neu9); await e9.O.speichern();
    pruefe('nacht-par-k Direkt speichern: Rückfrage «Originaldatei ersetzen?»', e9.fragen.indexOf('Originaldatei ersetzen?') >= 0);
    pruefe('nacht-par-k Direkt speichern: Datei hat genau den neuen Text', h9.schreib === 1 && Buffer.from(h9.bytes).toString('utf8') === neu9);
    pruefe('nacht-par-k Direkt speichern: Meldung «Gespeichert, auch in der Originaldatei.»', e9.toasts.some(function (t) { return t[0] === 'Gespeichert, auch in der Originaldatei.'; }));
    e9.O.rueckgaengig(); await warte(10); await e9.O.speichern();
    pruefe('nacht-par-k Rückgängig + Speichern: Datei = Original, keine zweite Rückfrage', Buffer.from(h9.bytes).toString('utf8') === html9 && h9.schreib === 2 && e9.fragen.filter(function (f) { return f === 'Originaldatei ersetzen?'; }).length === 1);
    e9.O.wegnehmen();
    var e9b = await oeffne(html9); e9b.ctx.navigator = {}; lade(e9b.ctx, 'src/js/35n-ho-speichern-web.js');
    e9b.O.aendere('Test', neu9); await e9b.O.speichern();
    pruefe('nacht-par-k ohne verbundene Datei: nur «Gespeichert.», keine Rückfrage', e9b.toasts.some(function (t) { return t[0] === 'Gespeichert.'; }) && e9b.fragen.length === 0);
    e9b.O.wegnehmen();
    var e9c = await oeffne(html9); e9c.ctx.navigator = {}; lade(e9c.ctx, 'src/js/35n-ho-speichern-web.js'); var ruf9 = 0;
    e9c.LW.app = { da: function () { return true; }, roh: function () { return null; } }; e9c.LW.hoWeb.speichere = function () { ruf9++; return Promise.resolve('datei'); };
    e9c.O.aendere('Test', neu9); await e9c.O.speichern();
    pruefe('nacht-par-k Mac-App: 35n wird nicht gerufen', ruf9 === 0);
    e9c.O.wegnehmen();
    /* Nr. 60/b12 im Browser (35n): windows-1252, Pfeil im Skript → Rückfrage; Abbrechen: Datei unberührt; Ja: UTF-8 mit BOM, danach Dokument utf-8 + bom, abgelegt */
    var W9 = fs.readFileSync(path.join(__dirname, 'ho-proben', 'schwer-16-windows-1252.html')), t9 = new TextDecoder('windows-1252').decode(W9);
    var e9d = await oeffne(t9, { zeichensatz: 'windows-1252' }); e9d.ctx.navigator = {}; lade(e9d.ctx, 'src/js/35n-ho-speichern-web.js');
    var h9d = mkHandle(''); h9d.bytes = new Uint8Array(W9); await e9d.LW.hoWeb.verbinde(e9d.O.offen(), h9d, h9d.bytes);
    var t9s = t9.replace('</body>', '<script>var x = "→";</script></body>');
    e9d.O.aendere('Test', t9s);
    e9d.fragen.antwort = function (t) { return t !== 'Als UTF-8 speichern?'; }; e9d.fragen.length = 0;
    await e9d.O.speichern();
    pruefe('Nr. 60 Browser: Rückfrage «Als UTF-8 speichern?» nach «Originaldatei ersetzen?»', e9d.fragen.indexOf('Originaldatei ersetzen?') >= 0 && e9d.fragen.indexOf('Als UTF-8 speichern?') > e9d.fragen.indexOf('Originaldatei ersetzen?'));
    pruefe('Nr. 60 Browser, Abbrechen: Datei unverändert, nichts geschrieben', h9d.schreib === 0 && Buffer.from(h9d.bytes).equals(W9));
    pruefe('Nr. 60 Browser, Abbrechen: Dokument bleibt windows-1252', e9d.O.offen().zeichensatz === 'windows-1252');
    e9d.fragen.antwort = true;
    var gesp9 = e9d.gespeichert.length;
    await e9d.O.speichern();
    pruefe('Nr. 60 Browser, Ja: Datei = BOM + UTF-8 der Quelle', h9d.schreib === 1 && Buffer.from(h9d.bytes).equals(Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), Buffer.from(t9s, 'utf8')])));
    pruefe('Nr. 60 Browser, Ja: Dokument jetzt utf-8 mit BOM', e9d.O.offen().zeichensatz === 'utf-8' && e9d.O.offen().bom === true);
    pruefe('Nr. 60 Browser, Ja: neuer Zeichensatz auch abgelegt', e9d.gespeichert.slice(gesp9).some(function (d) { return d.zeichensatz === 'utf-8' && d.bom === true; }));
    var nFr = e9d.fragen.filter(function (f) { return f === 'Als UTF-8 speichern?'; }).length;
    e9d.O.rueckgaengig(); await warte(10); await e9d.O.speichern();
    pruefe('Nr. 60 Browser: Rückgängig + Speichern: ohne neue Rückfrage, Datei = BOM + UTF-8 des Originals (Text gleich)', e9d.fragen.filter(function (f) { return f === 'Als UTF-8 speichern?'; }).length === nFr && new TextDecoder('utf-8').decode(h9d.bytes) === t9 && h9d.bytes[0] === 0xEF);
    e9d.O.wegnehmen();
  }

  /* nacht-par-h: Download und Speichern schreiben nie den Stand VOR dem Umbruch (Änderung mit umbruch:true, Rahmen noch nicht bereit) */
  {
    var th = probe('a-lernpfad.html'), eh = await oeffne(th), nh = th.replace('Lernpfad', 'Lernpfad-ZQh');
    eh.O.aendere('Test', nh, { umbruch: true });
    var pd = eh.O.herunterladen(), ps = eh.O.speichern();
    await warte(80);
    pruefe('par-h Umbruch offen: Download schreibt noch nichts', eh.dateien.length === 0);
    pruefe('par-h Umbruch offen: Speichern schreibt noch nichts', eh.gespeichert.length === 0);
    eh.rahmen({ art: 'bereit', seiten: 3, hoehe: 3000 });
    var nochOffen = true; eh.O.ruhig().then(function () { nochOffen = false; });   // gleich nach «bereit», vor dem ersten Umbruchlauf: darf nicht durchrutschen
    await warte(80);
    pruefe('par-h zwischen «bereit» und Umbruchlauf: Warten bleibt offen', nochOffen && eh.dateien.length === 0);
    eh.rahmen({ art: 'messung', seiten: [], schriftFehlt: [] });   // nichts zu tun: der Umbruch ist fertig
    await pd; await ps;
    pruefe('par-h nach dem Umbruch: Download geschrieben, enthält die Änderung', eh.dateien.length === 1 && eh.dateien[0].text.indexOf('Lernpfad-ZQh') > 0);
    pruefe('par-h nach dem Umbruch: Speichern geschrieben, Stand = Quelle', eh.gespeichert.length === 1 && eh.O.textAus(eh.gespeichert[0]) === eh.O.quelle());
    /* ohne offenen Umbruch bleibt es sofort */
    var vorD = eh.dateien.length; await eh.O.herunterladen();
    pruefe('par-h ohne offenen Umbruch: Download ohne Wartezeit', eh.dateien.length === vorD + 1);
    eh.O.wegnehmen();
  }

  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(1); });
