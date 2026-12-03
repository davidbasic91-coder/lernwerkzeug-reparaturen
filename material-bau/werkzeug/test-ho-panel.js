/* test-ho-panel.js: Element-Panel (src/js/35f-ho-panel.js), BAUPLAN Task 4.1 und Oberfläche 4.2, ohne Browser.
   Teil A: reine Hilfen an ho-proben/a-lernpfad.html (Elementpfad-Nachbarn, Etikett, Attribute, Duplizieren, Verschieben, Zeile, Ziel für neue Regel).
   Teil B: Panel mit Attrappen-Oberfläche und Attrappe von LW.hoCss (Schnittstelle laut CRAFT-AUFTRAG): Abschnitte, Anfrage «regeln» an die Brücke,
           Anzeige der Treffer, Eigenschaft ändern -> LW.hoCss.setze -> ein Rückgängig-Schritt und «wende style»; Attribut ändern -> «wende attr»;
           ohne LW.hoCss kein Abschnitt «Stil-Regeln»; mit dem echten 35j: Klasse .band ändern = nur die Regel ändert sich.
   Aufruf: node material-bau/werkzeug/test-ho-panel.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function probe(n) { return fs.readFileSync(path.join(__dirname, 'ho-proben', n), 'utf8'); }
function lade(ctx, datei) { vm.runInContext(fs.readFileSync(path.join(P, datei), 'utf8'), ctx, { filename: datei }); }
function warte(ms) { return new Promise(function (ok) { setTimeout(ok, ms || 0); }); }

/* ---------- Attrappe für Elemente ---------- */
function E(tag, attrs, kinder) {
  var e = { tag: tag, attrs: {}, children: [], parentNode: null, hidden: false, disabled: false, textContent: '', value: '', listeners: {} };
  e.setAttribute = function (k, v) { e.attrs[k] = String(v); };
  e.getAttribute = function (k) { return k in e.attrs ? e.attrs[k] : null; };
  Object.defineProperty(e, 'firstChild', { get: function () { return e.children[0] || null; } });
  Object.defineProperty(e, 'tagName', { get: function () { return String(tag).toUpperCase(); } });
  e.appendChild = function (c) { if (c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = e; e.children.push(c); } return c; };
  e.removeChild = function (c) { e.children = e.children.filter(function (x) { return x !== c; }); c.parentNode = null; return c; };
  e.contains = function (x) { while (x) { if (x === e) return true; x = x.parentNode; } return false; };
  e.addEventListener = function (t, f) { (e.listeners[t] = e.listeners[t] || []).push(f); };
  e.feuer = function (t, ev) { (e.listeners[t] || []).forEach(function (f) { f(ev || { key: '', preventDefault: function () {} }); }); };
  e.focus = function () {}; e.blur = function () {}; e.click = function () { e.feuer('click'); };
  e.classList = { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } };
  function passt(x, sel) {
    var m;
    if ((m = /^\.([\w-]+)$/.exec(sel))) return String(x.attrs['class'] || '').split(/\s+/).indexOf(m[1]) >= 0;
    if ((m = /^\[([\w-]+)="([^"]*)"\]$/.exec(sel))) return x.attrs[m[1]] === m[2];
    if ((m = /^([a-z0-9]+)$/.exec(sel))) return x.tag === m[1];
    return false;
  }
  e.querySelectorAll = function (sel) { var aus = []; (function lauf(n) { n.children.forEach(function (c) { if (passt(c, sel)) aus.push(c); lauf(c); }); })(e); return aus; };
  e.querySelector = function (sel) { return e.querySelectorAll(sel)[0] || null; };
  Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k === 'text') e.textContent = v; else if (k === 'on') Object.keys(v).forEach(function (n) { e.addEventListener(n, v[n]); }); else e.setAttribute(k, v); });
  (Array.isArray(kinder) ? kinder : kinder == null ? [] : [kinder]).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : E('#text', { text: String(c) })); });
  return e;
}
function text(e) { return e.textContent + e.children.map(text).join(' '); }

function umgebung(mitCss, echtesCss) {
  var hoerer = {}, toasts = [], gesendet = [], kanalAuf = null, cssAufrufe = [];
  var ctx = { console: console, TextEncoder: TextEncoder, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Blob: function () {},
    getComputedStyle: function () { return { getPropertyValue: function () { return '230,211,181'; } }; } };
  ctx.window = ctx; ctx.addEventListener = function () {};
  ctx.document = { addEventListener: function () {}, body: E('body'), documentElement: E('html'), activeElement: null };
  vm.createContext(ctx);
  lade(ctx, 'lib-neu/parse5.js');
  var n = 0;
  var LW = ctx.LW = {
    an: function (nm, f) { (hoerer[nm] = hoerer[nm] || []).push(f); },
    melde: function (nm, d) { (hoerer[nm] || []).forEach(function (f) { f(d); }); },
    jetzt: function () { return 'jetzt'; }, neueId: function (p) { return p + (++n); }, ladeSkript: function () { return Promise.resolve(); },
    oeffne: function () { return Promise.resolve(); }, zeigeAnsicht: function () {}, herunterladen: function () {},
    ablage: { art: 'konto', speichern: function () { return Promise.resolve(); } },
    ui: { el: E, knopf: function (t, art, akt) { return E('button', { text: t, on: { click: akt } }); }, symbolknopf: function (s, t, akt) { return E('button', { 'aria-label': t, on: { click: akt } }); },
      toast: function (t) { toasts.push(t); }, fehler: function (w) { toasts.push(w); }, frage: function () { return Promise.resolve(true); }, dialogOffen: function () { return false; } }
  };
  lade(ctx, 'src/js/35b-ho-quelle.js'); lade(ctx, 'src/js/35c-ho-bruecke.js'); lade(ctx, 'src/js/35g-ho-umbruch.js');
  if (echtesCss) lade(ctx, 'src/js/35j-ho-css.js');
  else if (mitCss) {
    /* Attrappe nach der Schnittstelle im CRAFT-AUFTRAG */
    LW.hoCss = {
      regeln: function (a) { var st = 0; a.el.forEach(function (x, i) { if (!st && x.tagName === 'style') st = i + 1; }); return [
        { nr: 1, styleQ: st, selektor: '.page', s: 10, e: 20, bearbeitbar: true, eigenschaften: [{ name: 'width', wert: '210mm', wichtig: false, s: 11, e: 12 }] },
        { nr: 2, styleQ: st, selektor: 'p.ww-p::before', s: 30, e: 40, bearbeitbar: true, eigenschaften: [{ name: 'content', wert: '"» "', wichtig: true, s: 31, e: 32 }] }]; },
      setze: function (a, nr, name, wert) { cssAufrufe.push([nr, name, wert]); return a.src.replace('min-height: 297mm', 'min-height: 300mm'); },
      neueRegel: function (a, sel) { cssAufrufe.push(['neu', sel]); return a.src.replace('</style>', sel + ' {}\n</style>'); }
    };
  }
  lade(ctx, 'src/js/35d-ho-ansicht.js'); lade(ctx, 'src/js/35f-ho-panel.js');
  var B = LW.hoBruecke;
  B.verbinde = function (frame, o) { kanalAuf = function (m) { var x = B.pruefe(m, o.anzahl()); if (x) o.auf(x); return !!x; }; return { sende: function (m) { gesendet.push(m); }, verbunden: function () { return true; }, trenne: function () {} }; };
  return { ctx: ctx, LW: LW, toasts: toasts, gesendet: gesendet, css: cssAufrufe, rahmen: function (m) { return kanalAuf(m); } };
}

(async function () {
  /* ================= A: reine Hilfen ================= */
  var w = umgebung(true), H = w.LW.hoPanel, Q = w.LW.hoQuelle;
  pruefe('Schnittstelle', ['nachbar', 'kinderQ', 'etikett', 'attribute', 'dupliziere', 'schiebe', 'zeile', 'stilZiel', 'regelWert', 'abschnitt'].every(function (k) { return typeof H[k] === 'function'; }));
  var src = probe('a-lernpfad.html'), a = Q.analysiere(src);
  function qVon(tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }
  var sec2 = qVon('section', 1), h2 = qVon('h2'), p1 = qVon('p', 1), f2 = qVon('div', 1);
  gleich('A1 Etikett', [H.etikett(a, sec2), H.etikett(a, p1)], ['section#t1s.page', 'p.ww-p']);
  gleich('A2 Vorfahr von h2 = section', H.nachbar(a, h2, 'vorfahr'), sec2);
  gleich('A2 erstes Kind der section = .faden2', H.nachbar(a, sec2, 'kind'), f2);
  gleich('A2 nächstes Geschwister von .faden2 = h2', H.nachbar(a, f2, 'nach'), h2);
  gleich('A2 voriges Geschwister von h2 = .faden2', H.nachbar(a, h2, 'vor'), f2);
  gleich('A2 erstes Element: kein voriges', H.nachbar(a, qVon('html'), 'vor'), 0);
  pruefe('A2 Vorfahren bis <html>', (function () { var x = h2, n = 0; while (x) { x = H.nachbar(a, x, 'vorfahr'); n++; } return n === 4; })());
  gleich('A3 Attribute ohne id/class/style', H.attribute(a, qVon('div', 2)), [{ name: 'data-feld', wert: 'orte' }, { name: 'data-zeilen', wert: '3' }]);
  var d = H.dupliziere(a, h2);
  pruefe('A4 Duplizieren: Element zweimal, sonst gleich', typeof d === 'string' && d.split('<h2>Woher kommt das Wasser?</h2>').length === 3 && d.replace('<h2>Woher kommt das Wasser?</h2>', '') === src);
  var hoch = H.schiebe(a, h2, 'hoch');
  pruefe('A5 Verschieben nach oben: h2 vor .faden2', typeof hoch === 'string' && hoch.indexOf('<h2>Woher') < hoch.indexOf('<div class="faden2"></div>', hoch.indexOf('id="t1s"')) && hoch.length === src.length);
  var runter = H.schiebe(a, h2, 'runter');
  pruefe('A5 Verschieben nach unten: h2 hinter den nächsten Absatz', typeof runter === 'string' && runter.indexOf('<h2>Woher') > runter.indexOf('Regen fällt') && runter.length === src.length);
  pruefe('A5 erstes Kind nach oben: Fehler', !!(H.schiebe(a, f2, 'hoch').fehler));
  gleich('A6 Zeile', [H.zeile('a\nb\nc', 0), H.zeile('a\nb\nc', 2), H.zeile('a\nb\nc', 4)], [1, 2, 3]);
  gleich('A7 Ziel für neue Regel: Klasse, sonst id, sonst Tag', [H.stilZiel(a, p1), H.stilZiel(a, qVon('section', 2)), H.stilZiel(a, qVon('ul'))], ['.ww-p', '.page', 'ul']);
  gleich('A8 Wert mit !important', H.regelWert({ wert: 'red', wichtig: true }), 'red !important');

  /* ================= B: Panel mit Attrappen ================= */
  var O = w.LW.hoOriginal;
  await O.zeige({ v: 2, id: 'p1', art: 'htmloriginal', titel: 'M', dateitext: src, seiten: [] }); await warte(10);
  var spalte = w.ctx.document.body.querySelector('.lw-ho-spalte');
  pruefe('B1 Panel steht in der eigenen Spalte', !!spalte && /Klicke in der Ansicht/.test(text(spalte)));
  w.rahmen({ art: 'wahl', q: p1, tag: 'p', kette: [qVon('html'), qVon('body'), sec2, p1], text: 'Regen fällt', anzahl: 1, rechteck: { x: 0, y: 0, b: 1, h: 1 } });
  await warte(60);
  var t = text(spalte);
  pruefe('B2 Elementpfad mit Etiketten', /html › |html/.test(t) && /section#t1s\.page/.test(t) && /p\.ww-p/.test(t));
  pruefe('B2 Abschnitte Element, Stil-Regeln, Code', ['Element', 'Stil-Regeln', 'Code des Elements'].every(function (x) { return spalte.querySelectorAll('h3').some(function (h) { return h.textContent === x; }); }));
  var anfrage = w.gesendet.filter(function (m) { return m.art === 'regeln'; }).pop();
  gleich('B3 Anfrage an die Brücke: welche Regeln treffen (Nummer + Selektor)', anfrage && anfrage.liste, [{ nr: 1, sel: '.page' }, { nr: 2, sel: 'p.ww-p::before' }]);
  w.rahmen({ art: 'treffer', q: p1, nrn: [2] });
  await warte(60);
  t = text(spalte);
  pruefe('B4 Treffer: nur Regel 2 mit Selektor, <style> 1 und Zeile', /p\.ww-p::before/.test(t) && /<style> 1 · Zeile/.test(t) && !/^\.page$/.test(t));
  var feldContent = spalte.querySelectorAll('input').filter(function (i) { return i.attrs['aria-label'] === 'content'; })[0];
  gleich('B4 Wert mit !important im Feld', feldContent && feldContent.value, '"» " !important');
  var vorher = O.quelle();
  feldContent.value = '"› "'; feldContent.feuer('change');
  await warte(30);
  gleich('B5 Ändern ruft LW.hoCss.setze(analyse, nr, name, wert)', w.css[0], [2, 'content', '"› "']);
  pruefe('B5 Quelle geändert (Attrappe), Ansicht über «wende style»', O.quelle() !== vorher && w.gesendet.some(function (m) { return m.art === 'wende' && m.was === 'style'; }));
  O.rueckgaengig(); await warte(30);
  pruefe('B6 ein Rückgängig = Ursprung', O.quelle() === vorher);
  /* Attribut ändern -> wende attr */
  w.rahmen({ art: 'wahl', q: p1, tag: 'p', kette: [p1], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var kl = spalte.querySelectorAll('input').filter(function (i) { return i.value === 'ww-p'; })[0];
  kl.value = 'ww-p neu'; kl.feuer('change'); await warte(30);
  pruefe('B7 Klassen ändern: Quelle und «wende attr»', O.quelle().indexOf('<p class="ww-p neu">Regen') > 0 && w.gesendet.some(function (m) { return m.art === 'wende' && m.was === 'attr' && m.name === 'class' && m.wert === 'ww-p neu'; }));
  /* Duplizieren über den Knopf */
  await warte(60);
  var dup = spalte.querySelectorAll('button').filter(function (b) { return b.textContent === 'Duplizieren'; })[0];
  var vorDup = O.quelle(); dup.click(); await warte(30);
  pruefe('B8 Duplizieren-Knopf: Absatz zweimal', O.quelle().split('Regen fällt').length === 3 && O.quelle().length > vorDup.length);
  /* Pfeiltasten im Pfad */
  await warte(60);
  var pfad = spalte.querySelector('.lw-ho-pfad');
  var vorMarke = w.gesendet.length;
  pfad.feuer('keydown', { key: 'ArrowUp', preventDefault: function () {} });
  var mk = w.gesendet.slice(vorMarke).filter(function (m) { return m.art === 'markiere'; })[0];
  gleich('B9 Pfeil hoch im Pfad wählt den Vorfahr', mk && mk.q, sec2);
  await warte(60);
  spalte.querySelector('.lw-ho-pfad').feuer('keydown', { key: 'Enter', preventDefault: function () {} });
  pruefe('B10 Enter im Pfad = Text bearbeiten', w.gesendet.some(function (m) { return m.art === 'bearbeite' && m.q === sec2; }));
  /* Herkunft */
  w.rahmen({ art: 'wahl', q: h2, tag: 'h2', kette: [h2], text: 'Woher kommt das Wasser?', anzahl: 1, rechteck: {} }); await warte(60);
  spalte.querySelectorAll('button').filter(function (b) { return b.textContent === 'Herkunft suchen'; })[0].click();
  pruefe('B11 Herkunft: Fundstelle im Text mit Zeile', /steht 1× in der Datei/.test(text(spalte)) && /im Text · Zeile 20/.test(text(spalte)));
  /* Neue Regel */
  var neuR = spalte.querySelectorAll('button').filter(function (b) { return /^Neue Regel für/.test(b.textContent); })[0];
  neuR.click(); await warte(30);
  gleich('B12 Neue Regel für das Element (Tag ohne Klasse)', w.css[w.css.length - 1], ['neu', 'h2']);
  O.wegnehmen();

  /* ohne LW.hoCss */
  var w2 = umgebung(false), O2 = w2.LW.hoOriginal;
  await O2.zeige({ v: 2, id: 'p2', art: 'htmloriginal', titel: 'M', dateitext: src, seiten: [] }); await warte(10);
  w2.rahmen({ art: 'wahl', q: p1, tag: 'p', kette: [p1], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var sp2 = w2.ctx.document.body.querySelector('.lw-ho-spalte');
  pruefe('B13 ohne LW.hoCss: kein Abschnitt «Stil-Regeln», keine Anfrage', !sp2.querySelectorAll('h3').some(function (h) { return h.textContent === 'Stil-Regeln'; }) && !w2.gesendet.some(function (m) { return m.art === 'regeln'; }));
  O2.wegnehmen();

  /* mit dem echten 35j: Klasse .band in css-a.html ändern, nur die Regel ändert sich */
  var w3 = umgebung(false, true), O3 = w3.LW.hoOriginal, srcCss = probe('css-a.html');
  if (w3.LW.hoCss) {
    await O3.zeige({ v: 2, id: 'p3', art: 'htmloriginal', titel: 'C', dateitext: srcCss, seiten: [] }); await warte(10);
    var a3 = O3.analyse(), qBand = 0;
    a3.el.forEach(function (n, i) { if (!qBand && (n.attrs || []).some(function (x) { return x.name === 'class' && /\bband\b/.test(x.value); })) qBand = i + 1; });
    w3.rahmen({ art: 'wahl', q: qBand, tag: a3.el[qBand - 1].tagName, kette: [qBand], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
    var r3 = w3.LW.hoCss.regeln(a3), nrBand = r3.filter(function (r) { return r.selektor === '.band' && !r.media; })[0].nr;
    w3.rahmen({ art: 'treffer', q: qBand, nrn: [nrBand] }); await warte(60);
    var sp3 = w3.ctx.document.body.querySelector('.lw-ho-spalte');
    var f3 = sp3.querySelectorAll('input').filter(function (i) { return i.attrs['aria-label'] && r3[nrBand - 1].eigenschaften[0] && i.attrs['aria-label'] === r3[nrBand - 1].eigenschaften[0].name; })[0];
    var alt3 = O3.quelle(), R = r3[nrBand - 1];
    f3.value = 'blue'; f3.feuer('change'); await warte(30);
    var neu3 = O3.quelle(), v = 0, h = 0, m = Math.min(alt3.length, neu3.length);
    while (v < m && alt3[v] === neu3[v]) v++; while (h < m - v && alt3[alt3.length - 1 - h] === neu3[neu3.length - 1 - h]) h++;
    pruefe('B14 echtes 35j: Änderung liegt nur innerhalb der Regel .band', neu3 !== alt3 && v >= R.s && alt3.length - h <= R.e);
    O3.wegnehmen();
  } else pruefe('B14 35j fehlt', false);

  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(1); });
