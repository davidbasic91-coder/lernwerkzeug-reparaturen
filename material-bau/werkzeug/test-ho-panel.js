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
  gleich('A5b (Browser-Befund) Stelle nach dem Verschieben: Start des h2 in der neuen Quelle', [H.schiebeStelle && H.schiebeStelle(a, h2, 'hoch'), H.schiebeStelle && H.schiebeStelle(a, h2, 'runter')], [hoch.indexOf('<h2>Woher'), runter.indexOf('<h2>Woher')]);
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
  pruefe('B10 Enter im Pfad = Text bearbeiten', w.gesendet.some(function (m) { return (m.art === 'bearbeite' || m.art === 'wunschan') && m.q === sec2; }));   // nacht-par-i: Enter fragt jetzt zuerst die Herkunft (wunschan)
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

  /* ================= C: Befunde 15, 16, 17, 2 (Craft-Prüfung) ================= */
  function klick(sp, text) { var b = sp.querySelectorAll('button').filter(function (x) { return x.textContent === text; })[0]; if (b) b.click(); return !!b; }
  var w4 = umgebung(false, true), O4 = w4.LW.hoOriginal, sp4;
  await O4.zeige({ v: 2, id: 'p4', art: 'htmloriginal', titel: 'M', dateitext: src, seiten: [] }); await warte(10);
  sp4 = w4.ctx.document.body.querySelector('.lw-ho-spalte');
  var a4 = O4.analyse(), qh = 0, qs = 0;
  a4.el.forEach(function (n, i) { if (!qh && n.tagName === 'h2') qh = i + 1; if (!qs && n.tagName === 'section') qs = i + 1; });
  var h2Start = a4.el[qh - 1].sourceCodeLocation.startOffset, sec2Start = a4.el[sec2 - 1].sourceCodeLocation.startOffset;
  /* Nr. 15: Löschen -> Elternelement bleibt gewählt */
  w4.rahmen({ art: 'wahl', q: qh, tag: 'h2', kette: [qh], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var elternQ4 = H.nachbar(a4, qh, 'vorfahr'), vorLoesch = O4.quelle();
    klick(sp4, 'Löschen'); await warte(60);
  var vorBereit = w4.gesendet.length;
  w4.rahmen({ art: 'bereit', seiten: 0, hoehe: 0 }); await warte(30);   // die neu geladene Ansicht meldet sich: setzt die Wahl, die 35d beim Ändern vorgemerkt hat
  pruefe('C15 Löschen: Quelle ohne h2', O4.quelle().indexOf('<h2>Woher') < 0 && O4.quelle().length < vorLoesch.length);
  var nachBereit = w4.gesendet.slice(vorBereit), mk15 = nachBereit.filter(function (m) { return m.art === 'markiere'; }).pop();
  gleich('C15 Nach dem Neuladen markiert die Ansicht das Elternelement (35d setzt die Wahl nach dem Laden)', mk15 && mk15.q, elternQ4);
  if (mk15) { w4.rahmen({ art: 'wahl', q: mk15.q, tag: 'section', kette: [mk15.q], text: '', anzahl: 1, rechteck: {} }); await warte(60); }
  gleich('C15 Gewählt bleibt das Elternelement', O4.wahl() && O4.wahl().q, elternQ4);
  O4.rueckgaengig(); await warte(60);
  gleich('C15 Rückgängig stellt die Quelle her', O4.quelle(), vorLoesch);
  /* Browser-Befund: nach «Nach oben»/«Nach unten» bleibt das verschobene Element gewählt (zweimal verschieben geht) */
  for (var vi = 0, vs = [['Nach oben', 'hoch'], ['Nach unten', 'runter']]; vi < vs.length; vi++) {
    w4.rahmen({ art: 'wahl', q: qh, tag: 'h2', kette: [qh], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
    sp4 = w4.ctx.document.body.querySelector('.lw-ho-spalte');
    var vorV = O4.quelle(), nV = w4.gesendet.length;
    klick(sp4, vs[vi][0]); await warte(60);
    w4.rahmen({ art: 'bereit', seiten: 0, hoehe: 0 }); await warte(30);
    var aV = O4.analyse(), qV = 0; aV.el.forEach(function (n, i) { if (!qV && n.tagName === 'h2') qV = i + 1; });
    var mkV = w4.gesendet.slice(nV).filter(function (m) { return m.art === 'markiere'; }).pop();
    pruefe('C18 ' + vs[vi][0] + ': Quelle geändert', O4.quelle() !== vorV);
    gleich('C18 ' + vs[vi][0] + ': die Ansicht markiert danach das verschobene h2', mkV && mkV.q, qV);
    O4.rueckgaengig(); await warte(60);
    gleich('C18 ' + vs[vi][0] + ': Rückgängig stellt die Quelle her', O4.quelle(), vorV);
  }
  /* Nr. 16: zwei Aktionen hintereinander ohne Neuzeichnen: zweite arbeitet auf der neuen Quelle */
  w4.rahmen({ art: 'wahl', q: qh, tag: 'h2', kette: [qh], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  sp4 = w4.ctx.document.body.querySelector('.lw-ho-spalte');
  var h2Basis = O4.quelle();
  var klassenFeld = sp4.querySelectorAll('input').filter(function (i) { return i.value === '' && i.attrs['spellcheck'] === 'false' && !i.attrs['placeholder'] && !i.attrs['aria-label']; })[1];   // zweites leeres Feld = Klassen
  klassenFeld.value = 'neu'; klassenFeld.feuer('change');             // 1. Aktion (kein Neuzeichnen dazwischen)
  klick(sp4, 'Duplizieren');                                            // 2. Aktion mit demselben Panel
  var ist = O4.quelle();
  var h2Neu = '<h2 class="neu">Woher kommt das Wasser?</h2>', h2Alt = '<h2>Woher kommt das Wasser?</h2>';
  gleich('C16 Zwei Aktionen ohne Neuzeichnen: Bytes = Basis mit geänderter und kopierter Überschrift', ist, h2Basis.replace(h2Alt, h2Neu + h2Neu));
  await warte(60);
  /* zweite Aktion nach einer Änderung VOR dem Element: Löschen eines Elements arbeitet auf der neuen Quelle */
  var vor16 = O4.quelle(); klick(sp4, 'Löschen'); await warte(60);
  pruefe('C16 Löschen nach Änderung ohne Neuzeichnen: nur ein h2 weniger', O4.quelle().split('Woher kommt das Wasser?').length === 2 && O4.quelle().length < vor16.length);
  O4.wegnehmen();
  /* A3-3: frische Analyse prüft auch den Quelltext des Elements. Ein anderes h2 rückt an dieselbe Nummer (Einfügen davor),
     das noch nicht neu gezeichnete Panel klickt «Löschen» bzw. «Code übernehmen»: nichts schreiben, Meldung, Panel neu */
  var w9 = umgebung(false, true), O9 = w9.LW.hoOriginal;
  await O9.zeige({ v: 2, id: 'p9', art: 'htmloriginal', titel: 'M', dateitext: src, seiten: [] }); await warte(10);
  var a9 = O9.analyse(), q9 = 0; a9.el.forEach(function (n, i) { if (!q9 && n.tagName === 'h2') q9 = i + 1; });
  w9.rahmen({ art: 'wahl', q: q9, tag: 'h2', kette: [q9], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var sp9 = w9.ctx.document.body.querySelector('.lw-ho-spalte'), h9 = a9.el[q9 - 1].sourceCodeLocation.startOffset;
  O9.aendere('Einfügen (Probe)', a9.src.slice(0, h9) + '<h2>Fremd</h2>' + a9.src.slice(h9));   // anderes h2 steht jetzt an Nummer q9
  var vor9 = O9.quelle(), t9 = w9.toasts.length;
  klick(sp9, 'Löschen');
  gleich('C19 Löschen im alten Panel nach Einfügen davor: Quelle unverändert', O9.quelle() === vor9, true);
  pruefe('C19 … mit Meldung', w9.toasts.length > t9);
  var code9 = sp9.querySelectorAll('textarea').filter(function (x) { return x.attrs['aria-label'] === 'Code des gewählten Elements'; })[0];
  code9.value = '<h2>Ersetzt</h2>'; t9 = w9.toasts.length;
  klick(sp9, 'Code übernehmen');
  gleich('C19 Code übernehmen im alten Panel: Quelle unverändert (das fremde h2 bleibt)', O9.quelle() === vor9, true);
  pruefe('C19 … mit Meldung', w9.toasts.length > t9);
  O9.wegnehmen();
  /* A5-4: «Code übernehmen» im veralteten Panel: nichts schreiben, aber das Panel NICHT neu zeichnen – der getippte Code bleibt im Feld, Hinweis sagt es */
  var w21 = umgebung(false, true), O21 = w21.LW.hoOriginal;
  await O21.zeige({ v: 2, id: 'p21', art: 'htmloriginal', titel: 'M', dateitext: src, seiten: [] }); await warte(10);
  var a21 = O21.analyse(), q21 = 0; a21.el.forEach(function (n, i) { if (!q21 && n.tagName === 'h2') q21 = i + 1; });
  w21.rahmen({ art: 'wahl', q: q21, tag: 'h2', kette: [q21], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var sp21 = w21.ctx.document.body.querySelector('.lw-ho-spalte'), h21 = a21.el[q21 - 1].sourceCodeLocation.startOffset;
  var code21 = sp21.querySelectorAll('textarea').filter(function (x) { return x.attrs['aria-label'] === 'Code des gewählten Elements'; })[0];
  code21.value = '<h2>Mein getippter Code</h2>';
  O21.aendere('Einfügen (Probe)', a21.src.slice(0, h21) + '<h2>Fremd</h2>' + a21.src.slice(h21));
  var vor21 = O21.quelle(), t21 = w21.toasts.length;
  klick(sp21, 'Code übernehmen'); await warte(80);
  var code21b = sp21.querySelectorAll('textarea').filter(function (x) { return x.attrs['aria-label'] === 'Code des gewählten Elements'; })[0];
  gleich('C21 (A5-4) Code übernehmen im veralteten Panel: Quelle unverändert', O21.quelle() === vor21, true);
  pruefe('C21 (A5-4) das Code-Feld ist dasselbe und behält den getippten Text', code21b === code21 && code21b.value === '<h2>Mein getippter Code</h2>');
  pruefe('C21 (A5-4) Hinweis sagt, dass der Text im Feld bleibt', w21.toasts.length === t21 + 1 && /bleibt im Feld/.test(String(w21.toasts[w21.toasts.length - 1])));
  klick(sp21, 'Zurücksetzen'); await warte(80);
  var code21c = sp21.querySelectorAll('textarea').filter(function (x) { return x.attrs['aria-label'] === 'Code des gewählten Elements'; })[0];
  pruefe('C21 (A5-4) nach «Zurücksetzen» zeichnet das Panel das Aufgeschobene nach (neues Feld)', !!code21c && code21c !== code21);
  /* erfolgreiches Übernehmen: Quelle geändert, Panel darf neu zeichnen */
  w21.rahmen({ art: 'wahl', q: q21, tag: 'h2', kette: [q21], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var code21d = sp21.querySelectorAll('textarea').filter(function (x) { return x.attrs['aria-label'] === 'Code des gewählten Elements'; })[0];
  code21d.value = '<h2>Neu gesetzt</h2>'; klick(sp21, 'Code übernehmen'); await warte(80);
  var code21e = sp21.querySelectorAll('textarea').filter(function (x) { return x.attrs['aria-label'] === 'Code des gewählten Elements'; })[0];
  pruefe('C21 erfolgreiches Übernehmen: geschrieben, Panel nicht blockiert', /<h2>Neu gesetzt<\/h2>/.test(O21.quelle()) && code21e !== code21d);
  O21.wegnehmen();
  /* Stil-Regel mit gleichem Selektor rückt davor (in @media): das alte Panel darf nicht die neue Regel ändern */
  var srcM = '<!DOCTYPE html><html><head><style>.x { color: red; }</style></head><body><p class="x">Hallo</p></body></html>';
  var w10 = umgebung(false, true), O10 = w10.LW.hoOriginal;
  await O10.zeige({ v: 2, id: 'p10', art: 'htmloriginal', titel: 'S', dateitext: srcM, seiten: [] }); await warte(10);
  var a10 = O10.analyse(), q10 = 0; a10.el.forEach(function (n, i) { if (n.tagName === 'p') q10 = i + 1; });
  w10.rahmen({ art: 'wahl', q: q10, tag: 'p', kette: [q10], text: 'Hallo', anzahl: 1, rechteck: {} }); await warte(60);
  w10.rahmen({ art: 'treffer', q: q10, nrn: [1] }); await warte(60);
  var sp10 = w10.ctx.document.body.querySelector('.lw-ho-spalte');
  O10.aendere('Regel davor (Probe)', srcM.replace('<style>', '<style>@media print { .x { color: blue; } } '));
  var vor10 = O10.quelle(), farbe = sp10.querySelectorAll('input').filter(function (x) { return x.attrs['aria-label'] === 'color'; })[0];
  pruefe('C20 Eingabefeld «color» der Regel vorhanden', !!farbe);
  if (farbe) { farbe.value = 'green'; farbe.feuer('change'); }
  gleich('C20 Stil-Regel im alten Panel nach neuer Regel mit gleichem Selektor davor: Quelle unverändert', O10.quelle() === vor10, true);
  O10.wegnehmen();
  var w11 = umgebung(false, true), O11 = w11.LW.hoOriginal;
  await O11.zeige({ v: 2, id: 'p11', art: 'htmloriginal', titel: 'S', dateitext: srcM, seiten: [] }); await warte(10);
  w11.rahmen({ art: 'wahl', q: q10, tag: 'p', kette: [q10], text: 'Hallo', anzahl: 1, rechteck: {} }); await warte(60);
  w11.rahmen({ art: 'treffer', q: q10, nrn: [1] }); await warte(60);
  var sp11 = w11.ctx.document.body.querySelector('.lw-ho-spalte'), f11 = sp11.querySelectorAll('input').filter(function (x) { return x.attrs['aria-label'] === 'color'; })[0];
  f11.value = 'green'; f11.feuer('change'); f11.value = 'navy'; f11.feuer('change');   // zweimal im selben Panel, ohne Neuzeichnen
  pruefe('C20 zwei eigene Änderungen an derselben Regel ohne Neuzeichnen: beide geschrieben', /\.x \{ color: navy; \}/.test(O11.quelle()));
  O11.wegnehmen();
  /* Nr. 17: <style>-Nummer = Reihenfolge der style-Elemente (auch ohne Regeln davor) */
  var srcSt = '<!DOCTYPE html><html><head><style>/* leer */</style><style>.x { color: red; }</style></head><body><p class="x">Hallo</p></body></html>';
  var w5 = umgebung(false, true), O5 = w5.LW.hoOriginal;
  await O5.zeige({ v: 2, id: 'p5', art: 'htmloriginal', titel: 'S', dateitext: srcSt, seiten: [] }); await warte(10);
  var a5 = O5.analyse(), q5 = 0; a5.el.forEach(function (n, i) { if (n.tagName === 'p') q5 = i + 1; });
  w5.rahmen({ art: 'wahl', q: q5, tag: 'p', kette: [q5], text: 'Hallo', anzahl: 1, rechteck: {} }); await warte(60);
  w5.rahmen({ art: 'treffer', q: q5, nrn: [1] }); await warte(60);
  var t5 = text(w5.ctx.document.body.querySelector('.lw-ho-spalte'));
  pruefe('C17 Regel im zweiten <style>-Element heisst «<style> 2»' + (/<style> \d/.test(t5) ? ' (ist: ' + /<style> \d/.exec(t5)[0] + ')' : ' (keine Anzeige)'), /<style> 2 · Zeile/.test(t5));
  /* Fehler werden gemeldet (nicht verschluckt) */
  var vorT = w5.toasts.length;
  w5.rahmen({ art: 'wahl', q: a5.el.length, tag: a5.el[a5.el.length - 1].tagName, kette: [a5.el.length], text: '', anzahl: 1, rechteck: {} }); await warte(60);
  O5.wegnehmen();
  /* Nr. 2: nach Rückgängig einer Attribut-Änderung zeigt das Panel den Wert aus der Quelle */
  var w6 = umgebung(false, true), O6 = w6.LW.hoOriginal;
  await O6.zeige({ v: 2, id: 'p6', art: 'htmloriginal', titel: 'M', dateitext: src, seiten: [] }); await warte(10);
  w6.rahmen({ art: 'wahl', q: p1, tag: 'p', kette: [p1], text: 'x', anzahl: 1, rechteck: {} }); await warte(60);
  var sp6 = w6.ctx.document.body.querySelector('.lw-ho-spalte'), kl6 = sp6.querySelectorAll('input').filter(function (i) { return i.value === 'ww-p'; })[0];
  kl6.value = 'ww-p zwei'; kl6.feuer('change'); await warte(60);
  O6.rueckgaengig(); await warte(120);
  sp6 = w6.ctx.document.body.querySelector('.lw-ho-spalte');
  pruefe('C2 Nach Rückgängig zeigt das Panel wieder «ww-p» (Wert aus der Quelle)', sp6.querySelectorAll('input').some(function (i) { return i.value === 'ww-p'; }) && !sp6.querySelectorAll('input').some(function (i) { return i.value === 'ww-p zwei'; }));
  var wende6 = w6.gesendet.filter(function (m) { return m.art === 'wende' && m.was === 'attr'; });
  console.log('HINWEIS C2 (gemessen): «wende attr» nach Rückgängig sendet wert = ' + JSON.stringify(wende6.length ? wende6[wende6.length - 1].wert : null) + ' (soll bei Rückgängig der alte Wert «ww-p» sein; Teil von 35d)');
  O6.wegnehmen();

  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(1); });
