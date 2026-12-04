/* == 35l-ho-suchen.js: Suchen und Ersetzen im HTML-Original (BAUPLAN Task 4.4, D13) ==
   Besitzer: Craft (Zweig craft-ho-ansicht). Abschnitt «Suchen und ersetzen» oben im Element-Panel (Knopf «Suchen» im Kopf, ⌘F).
   Suchen über LW.hoQuelle.suche (Bereich: nur sichtbarer Text / auch Attribute / auch CSS / ganzer Quelltext; Gross/Klein; ganzes Wort).
   Ersetzen: im Text je Textknoten über LW.hoQuelle.ersetzeText (Entitäten und U+00A0 ausserhalb bleiben, Hinweis Opus A), in Attributen nur die Treffer-Bytes über
   ersetzeBereich (Entitäten ausserhalb bleiben; danach wird der neu geparste Wert geprüft), in CSS und Code über ersetzeBereich. Treffer im Skript (Inhalt von <script>) werden angezeigt, aber nie ersetzt (K1).
   «Alle ersetzen» = ein Rückgängig-Schritt: alle Unterschiede werden auf derselben Analyse gebildet und von hinten nach vorn eingesetzt.
   Reine Hilfen (Tests): LW.hoSuchen.{ finde(a, muster, o) -> Treffer[] (mit skript, ort, ausschnitt), ersetze(a, treffer[], durch, muster, o) -> string | { fehler } }. */
(function () {
  'use strict';
  var ui = LW.ui, el = ui.el;
  var F = LW.hoSuchen = {};
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }

  /* gleiche Regel wie LW.hoQuelle.suche (35b): Leerzeichen trifft auch U+00A0 und Zeilenumbruch */
  function regel(muster, o) {
    var m = String(muster).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '[\\s\\u00A0]+');
    return new RegExp(m, o.gross ? 'gu' : 'giu');
  }
  var WORT = /[\p{L}\p{N}_]/u;
  function treffer(text, re, o) {
    var aus = [], m; re.lastIndex = 0;
    while ((m = re.exec(text))) {
      if (!m[0].length) { re.lastIndex++; continue; }
      var s = m.index, e = s + m[0].length;
      if (o.ganzesWort && (WORT.test(text.charAt(s - 1) || ' ') || WORT.test(text.charAt(e) || ' '))) continue;
      aus.push([s, e]);
    }
    return aus;
  }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function imSkript(a, q) { var n = a.el[q - 1]; while (n) { if (n.tagName === 'script') return true; n = n.parentNode; } return false; }
  function seiteVon(a, q) {
    var n = a.el[q - 1];
    while (n) { if ((n.tagName === 'section' || n.tagName === 'div') && /(^|\s)page(\s|$)/.test(attr(n, 'class') || '')) return attr(n, 'id') || 'Seite'; n = n.parentNode; }
    return '';
  }
  var ATTR_VOR = /^[^\t\n\f\r ][^\t\n\f\r =]*[\t\n\f\r ]*=[\t\n\f\r ]*/;   // Name und «=» vor dem Wert (gleiche Regel wie 35b)
  /* Neuer Text für die Mitte eines Attributwerts: «&» immer; je nach Anführungszeichen das eigene; ohne Anführungszeichen alles, was den Wert beendet */
  function escAttrTeil(t, quote) {
    t = String(t).replace(/&/g, '&amp;');
    if (quote === '"') return t.replace(/"/g, '&quot;');
    if (quote === "'") return t.replace(/'/g, '&#39;');
    return t.replace(/[\t\n\f\r "'=<>`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
  }
  F.finde = function (a, muster, o) {
    o = o || {};
    if (!String(muster)) return [];
    var bereich = o.bereich || 'text';
    return Q().suche(a, muster, { gross: !!o.gross, ganzesWort: !!o.ganzesWort, bereich: bereich }).filter(function (h) {
      /* «sichtbarer Text»: der Titel der Datei (<title>) steht nicht auf der Seite; nur im ganzen Quelltext zählt er als Text */
      return !(bereich !== 'alles' && h.art === 'text' && h.q && a.el[h.q - 1].tagName === 'title');
    }).map(function (h) {
      var vor = a.src.slice(Math.max(0, h.s - 30), h.s), nach = a.src.slice(h.e, h.e + 30);
      return { s: h.s, e: h.e, q: h.q, art: h.art, skript: h.q ? imSkript(a, h.q) : false, seite: h.q ? seiteVon(a, h.q) : '',
        vor: vor.replace(/^[^<>]*>/, '').replace(/\s+/g, ' '), wort: a.src.slice(h.s, h.e), nach: nach.replace(/<[^<>]*$/, '').replace(/\s+/g, ' ') };
    });
  };

  /* Ersetzt die gegebenen Treffer (aus finde auf derselben Analyse). Treffer im Skript werden übersprungen. */
  F.ersetze = function (a, liste, durch, muster, o) {
    o = o || {}; durch = String(durch == null ? '' : durch);
    var re = regel(muster, o), patches = [], fehler = null;
    function dazu(neu) { if (typeof neu !== 'string') { fehler = fehler || neu; return; } patches.push(Q().patch(a.src, neu)); }
    var proKnoten = {}, proAttr = {}, erwartet = [];
    liste.forEach(function (h) {
      if (h.skript) return;
      if (h.art === 'text') {
        var tk = Q().textknoten(a, h.q), i;
        for (i = 0; i < tk.length; i++) if (tk[i].s != null && tk[i].s <= h.s && h.s < tk[i].e) break;
        if (i >= tk.length) { fehler = fehler || { fehler: 'ort' }; return; }
        var k = h.q + ':' + i; (proKnoten[k] = proKnoten[k] || { q: h.q, i: i, knoten: tk[i], hits: [] }).hits.push(h);
      } else if (h.art === 'attribut') {
        var n = a.el[h.q - 1], la = n.sourceCodeLocation.startTag.attrs || {}, nm = null;
        Object.keys(la).forEach(function (x) { if (la[x].startOffset <= h.s && h.e <= la[x].endOffset) nm = x; });
        if (!nm) { fehler = fehler || { fehler: 'ort' }; return; }
        var ka = h.q + ':' + nm; (proAttr[ka] = proAttr[ka] || { q: h.q, name: nm, hits: [] }).hits.push(h);
        var roh = a.src.slice(la[nm].startOffset, la[nm].endOffset), pm = ATTR_VOR.exec(roh);
        if (!pm) { fehler = fehler || { fehler: 'ort' }; return; }
        dazu(Q().ersetzeBereich(a, h.s, h.e, escAttrTeil(durch, roh.charAt(pm[0].length))));   // nur die Treffer-Bytes
      } else dazu(Q().ersetzeBereich(a, h.s, h.e, durch));   // css, code: wörtlich
    });
    /* Text je Knoten: im dekodierten Wert dieselben Treffer (in Reihenfolge) ersetzen; nur die gewählten */
    function ersetzeWert(wert, alleHits, gewaehlt, sAlle) {
      var tr = treffer(wert, re, o); if (tr.length !== alleHits.length) return null;
      var aus = wert;
      for (var j = tr.length - 1; j >= 0; j--) if (gewaehlt.indexOf(sAlle[j]) >= 0) aus = aus.slice(0, tr[j][0]) + durch + aus.slice(tr[j][1]);
      return aus;
    }
    var alleText = F.finde(a, muster, { gross: o.gross, ganzesWort: o.ganzesWort, bereich: 'alles' }).filter(function (h) { return h.art === 'text'; });   // alle Text-Treffer, auch im <title>
    Object.keys(proKnoten).forEach(function (k) {
      var x = proKnoten[k], imKnoten = alleText.filter(function (h) { return h.q === x.q && x.knoten.s <= h.s && h.s < x.knoten.e; });
      var nachher = ersetzeWert(x.knoten.wert, imKnoten, x.hits.map(function (h) { return h.s; }), imKnoten.map(function (h) { return h.s; }));
      if (nachher === null) { fehler = fehler || { fehler: 'ort' }; return; }
      dazu(Q().ersetzeText(a, x.q, x.i, x.knoten.wert, nachher));
    });
    var alleAttr = F.finde(a, muster, { gross: o.gross, ganzesWort: o.ganzesWort, bereich: 'attribute' }).filter(function (h) { return h.art === 'attribut'; });
    Object.keys(proAttr).forEach(function (k) {
      var x = proAttr[k], ao = a.el[x.q - 1].sourceCodeLocation.startTag.attrs[x.name], wert = attr(a.el[x.q - 1], x.name);
      var imAttr = alleAttr.filter(function (h) { return h.q === x.q && ao.startOffset <= h.s && h.e <= ao.endOffset; });
      var nachher = ersetzeWert(wert, imAttr, x.hits.map(function (h) { return h.s; }), imAttr.map(function (h) { return h.s; }));
      if (nachher === null) { fehler = fehler || { fehler: 'ort' }; return; }
      erwartet.push({ q: x.q, name: x.name, wert: nachher });
    });
    if (fehler) return fehler;
    patches.sort(function (x, y) { return y.start - x.start; });
    for (var i = 1; i < patches.length; i++) if (patches[i].start + patches[i].alt.length > patches[i - 1].start) return { fehler: 'bereich' };
    var src = a.src;
    patches.forEach(function (p) { var r = Q().wendePatch(src, p, false); if (typeof r === 'string') src = r; else fehler = r; });
    if (fehler) return fehler;
    /* Gegenprobe: neu geparst muss jeder geänderte Attributwert dem erwarteten Wert entsprechen (sonst lieber nichts schreiben) */
    if (erwartet.length) {
      var b; try { b = Q().analysiere(src); } catch (x) { return { fehler: 'aufbau' }; }
      if (b.el.length !== a.el.length) return { fehler: 'aufbau' };
      for (var j = 0; j < erwartet.length; j++) if (attr(b.el[erwartet[j].q - 1], erwartet[j].name) !== erwartet[j].wert) return { fehler: 'aufbau' };
    }
    return src;
  };

  /* ---------- Abschnitt im Panel ---------- */
  var Z = { offen: false, muster: '', durch: '', gross: false, ganzesWort: false, bereich: 'text', liste: null, aktiv: -1, fokus: false };
  var BEREICHE = [['text', 'nur sichtbarer Text'], ['attribute', 'auch Attribute'], ['css', 'auch CSS'], ['alles', 'ganzer Quelltext']];
  var ART = { text: 'Text', attribut: 'Attribut', css: 'CSS', code: 'Code' };
  function schluessel(a) { return [a && a.src, Z.muster, !!Z.gross, !!Z.ganzesWort, Z.bereich || 'text'].join('\u0000'); }
  function suche() {   // aktiver Treffer gilt nur, solange Quelle, Muster und Optionen gleich sind
    var a = O().analyse(), k = schluessel(a);
    Z.liste = Z.muster ? F.finde(a, Z.muster, Z) : []; Z.a = a;
    if (k !== Z.schluessel || Z.aktiv >= Z.liste.length) Z.aktiv = -1;
    Z.schluessel = k;
  }
  /* nacht-cknoepfe: Treffer im Text der Ansicht markieren (gelb, aktiver orange): je Treffer [q, i, o0, o1] im Knotentext, über die Anzeige-Botschaft an den Rahmen (35p-g).
     Reine Hilfe für Tests: F.markierung(a, liste, muster, o) -> [[q, i, o0, o1], ...] und Index des aktiven in dieser Liste. */
  F.markierung = function (a, liste, muster, o, aktiv) {
    var re = regel(muster, o || {}), aus = [], akt = -1, proKnoten = {};
    liste.forEach(function (h, idx) {
      if (h.art !== 'text' || !h.q) return;
      var tk = Q().textknoten(a, h.q), i;
      for (i = 0; i < tk.length; i++) if (tk[i].s != null && tk[i].s <= h.s && h.s < tk[i].e) break;
      if (i >= tk.length) return;
      var k = h.q + ':' + i; (proKnoten[k] = proKnoten[k] || { q: h.q, i: i, wert: tk[i].wert, hits: [] }).hits.push({ idx: idx, h: h });
    });
    Object.keys(proKnoten).forEach(function (k) {
      var x = proKnoten[k], tr = treffer(x.wert, re, o || {});
      if (tr.length !== x.hits.length) return;
      x.hits.forEach(function (e, j) { if (e.h.skript) return; if (e.idx === aktiv) akt = aus.length; aus.push([x.q, x.i, tr[j][0], tr[j][1]]); });
    });
    return { liste: aus, aktiv: akt };
  };
  function markiere(rolle) {
    var l = [], akt = -1;
    try {
      if (Z.offen && Z.liste && Z.liste.length && Z.a) { var m = F.markierung(Z.a, Z.liste.slice(0, 2000), Z.muster, Z, Z.aktiv); l = m.liste; akt = m.aktiv; }
    } catch (e) { l = []; }
    if (O() && O().offen && O().offen() && O().sende) O().sende({ art: 'anzeige', was: 'suche', treffer: l, aktiv: akt, rolle: !!rolle });
  }
  F.markiere = markiere;
  function zeichne(rolle) { if (LW.hoPanel && LW.hoPanel.abschnitt) LW.hoPanel.abschnitt('suchen', abschnitt, true); markiere(rolle); }
  function geheZu(i) {
    var h = Z.liste[i]; if (!h) return;
    Z.aktiv = i;
    if (h.q) O().waehle(h.q, true);
    zeichne(true);
  }
  function ersetzen(alle) {
    var a = O().analyse();
    suche();   // immer neu: mit dem Muster und den Optionen, die jetzt im Formular stehen, auf der aktuellen Quelle
    var ziel = alle ? Z.liste : (Z.aktiv >= 0 ? [Z.liste[Z.aktiv]] : Z.liste.slice(0, 1));
    var nutzbar = ziel.filter(function (h) { return h && !h.skript; });
    if (!nutzbar.length) { ui.toast(ziel.length ? 'Diese Treffer stehen im Skript der Datei und werden nicht ersetzt.' : 'Keine Treffer.', 'hinweis'); return; }
    var r = F.ersetze(a, nutzbar, Z.durch, Z.muster, Z);
    var n = nutzbar.length, ueber = ziel.length - n;
    var nach = typeof r === 'string' ? nutzbar[nutzbar.length - 1].e + (r.length - a.src.length) : 0;   // Ende der letzten ersetzten Stelle in der neuen Quelle
    if (O().aendere(alle ? 'Alle ersetzen (' + n + ')' : 'Ersetzen', r, { umbruch: true })) {
      ui.toast(n + ' ersetzt' + (ueber ? ', ' + ueber + ' im Skript nicht ersetzt' : '') + '.', 'ok');
      suche();
      Z.aktiv = -1;   // der nächste Treffer nach der ersetzten Stelle (die Liste hat sich verschoben)
      for (var k = 0; k < Z.liste.length; k++) if (Z.liste[k].s >= nach) { Z.aktiv = k; break; }
      zeichne();
      if (Z.aktiv >= 0) geheZu(Z.aktiv);
    }
  }
  function abschnitt() {
    if (!Z.offen) return null;
    var idS = LW.neueId('hos'), idE = LW.neueId('hos'), idB = LW.neueId('hos');
    var fs = el('input', { id: idS, type: 'search', spellcheck: 'false', autocomplete: 'off' }); fs.value = Z.muster;
    var fe = el('input', { id: idE, type: 'text', spellcheck: 'false', autocomplete: 'off' }); fe.value = Z.durch;
    var gr = el('input', { type: 'checkbox', id: LW.neueId('hos') }); gr.checked = Z.gross;
    var gw = el('input', { type: 'checkbox', id: LW.neueId('hos') }); gw.checked = Z.ganzesWort;
    var be = el('select', { id: idB }, BEREICHE.map(function (x) { return el('option', { value: x[0], text: x[1] }); })); be.value = Z.bereich;
    function lies() { Z.muster = fs.value; Z.durch = fe.value; Z.gross = gr.checked; Z.ganzesWort = gw.checked; Z.bereich = be.value; }
    function los() { lies(); suche(); Z.aktiv = Z.liste.length ? 0 : -1; Z.fokus = true; zeichne(); if (Z.liste.length) geheZu(0); }
    fs.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); los(); } if (e.key === 'Escape') { Z.offen = false; zeichne(); } });
    fe.addEventListener('input', function () { Z.durch = fe.value; });
    [gr, gw, be].forEach(function (x) { x.addEventListener('change', los); });
    var teile = [
      el('div', { class: 'lw-ho-zeile' }, [el('label', { for: idS, text: 'Suchen' }), fs]),
      el('div', { class: 'lw-ho-zeile' }, [el('label', { for: idE, text: 'Ersetzen durch' }), fe]),
      el('div', { class: 'lw-ho-zeile' }, [el('label', { for: idB, text: 'Bereich' }), be]),
      el('div', { class: 'lw-ho-zeile' }, [el('label', { for: gr.id, text: 'Gross/Klein' }), gr, el('label', { for: gw.id, text: 'Ganzes Wort' }), gw]),
      el('div', { class: 'lw-ho-knoepfe' }, [ui.knopf('Suchen', 'ghost', los), ui.knopf('Ersetzen', 'ghost', function () { lies(); ersetzen(false); }),
        ui.knopf('Alle ersetzen', 'ghost', function () { lies(); ersetzen(true); }), ui.knopf('Schliessen', 'ghost', function () { Z.offen = false; zeichne(); })])
    ];
    if (Z.liste) {
      var n = Z.liste.length, sk = Z.liste.filter(function (h) { return h.skript; }).length;
      teile.push(el('p', { class: 'lw-ho-leer', role: 'status', text: n ? n + ' Treffer' + (sk ? ', davon ' + sk + ' im Skript (werden nicht ersetzt)' : '') : 'Keine Treffer.' }));
      teile.push(el('ul', { class: 'lw-ho-treffer', 'aria-label': 'Treffer' }, Z.liste.slice(0, 300).map(function (h, i) {
        var ort = [h.seite, LW.hoPanel ? LW.hoPanel.etikett(O().analyse(), h.q) : '', h.skript ? 'im Skript' : ART[h.art]].filter(Boolean).join(' · ');
        return el('li', null, el('button', { type: 'button', 'aria-current': i === Z.aktiv ? 'true' : 'false', class: h.skript ? 'lw-ho-skript' : null, on: { click: function () { geheZu(i); } } },
          [el('span', { text: ort }), el('br'), el('span', { text: '…' + h.vor }), el('mark', { text: h.wort }), el('span', { text: h.nach + '…' })]));
      })));
      if (n > 300) teile.push(el('p', { class: 'lw-ho-leer', text: 'Gezeigt werden die ersten 300.' }));
    }
    if (Z.fokus) { Z.fokus = false; } else setTimeout(function () { if (document.activeElement === document.body || !document.activeElement) fs.focus(); }, 0);
    return el('section', { class: 'lw-ho-abschnitt', 'aria-label': 'Suchen und ersetzen' }, [el('h3', { text: 'Suchen und ersetzen' })].concat(teile));
  }
  F.panel = { z: Z, suche: suche, ersetzen: ersetzen };   // Hilfe für Tests (Zustand und Aktionen ohne Oberfläche)
  F.oeffne = function () { if (!O().offen()) return; Z.offen = true; zeichne(); setTimeout(function () { var h = O().huelle(), f = h && h.querySelector('.lw-ho-spalte input[type=search]'); if (f) f.focus(); }, 60); };

  LW.an('ho-offen', function (x) {
    Z.liste = null; Z.aktiv = -1;
    var k = ui.knopf('Suchen', 'ghost', function () { F.oeffne(); }, 'suche');
    k.setAttribute('aria-label', 'Suchen und ersetzen (⌘F)');
    var vor = x.kopf.querySelector('[data-ho="umbruch"]');
    if (vor) x.kopf.insertBefore(k, vor); else x.kopf.appendChild(k);
    zeichne();
  });
  LW.an('ho-quelle', function () { if (Z.offen && Z.liste) { Z.a = null; setTimeout(function () { if (Z.offen && Z.muster) { suche(); markiere(false); } }, 200); } });
  LW.an('ho-bereit', function () { if (Z.offen && Z.muster) { suche(); markiere(false); } });   // nacht-cknoepfe: nach dem Neuaufbau der Ansicht
  document.addEventListener('keydown', function (e) {
    if (!O() || !O().offen() || !(e.metaKey || e.ctrlKey) || e.altKey || String(e.key).toLowerCase() !== 'f') return;
    if (ui.dialogOffen && ui.dialogOffen()) return;
    e.preventDefault(); F.oeffne();
  }, true);
})();
