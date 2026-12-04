/* == 35p-s-svgtext.js: Text in Inline-SVG (<text>, <tspan>) formatieren, wie anderer Text im Modus «Original bearbeiten» (nacht-svg) ==
   Problem (gemessen, Bericht n-svg.md): Die Formatbefehle des Bands (35o) umhüllen die Auswahl mit <b>, <i>, <u>, <span style="color:…">. Im
   HTML-Parser sind <b>, <i>, <u>, <span> aber «Ausbruch»-Elemente: In einem <svg> beenden sie den SVG-Teil. Der Text wird dann ausserhalb des SVG
   gelesen und fehlt in der Grafik. Hier wird dieselbe Auswahl (aus der Brücke, mit svg:true oder an den Namensräumen der Quelle erkannt) mit
   <tspan style="…"> umhüllt, mit den SVG-Eigenschaften:
     Fett font-weight · Kursiv font-style · Unterstrichen/Durchgestrichen text-decoration · Tief/Hoch baseline-shift (+ font-size 75 %)
     Schriftfarbe fill (nicht color) · Schriftgrösse font-size in Einheiten des SVG (px; das Band rechnet in pt = 0,75 × Einheit) · Schriftart font-family
   Textmarker: SVG-Text hat keinen Hintergrund; stattdessen ein dicker Strich in der Markerfarbe (stroke, 1em breit, paint-order:stroke). Ein Befehl, der in SVG nichts bedeutet, meldet «Das geht bei diesem Element nicht.».
   Alles andere (Text ändern, Gross/Klein, Sonderzeichen) braucht nichts Neues: die Quelle ersetzt nur Textknoten.
   Erkennung der Quelle: parse5 gibt jedem Element im <svg> den Namensraum http://www.w3.org/2000/svg (Elemente in foreignObject: HTML).
   Wird über LW.hoBand.rein eingehängt (R.formatiere, R.hat, R.stilText, R.formatWeg); ohne SVG-Auswahl läuft die alte Funktion unverändert. */
(function () {
  'use strict';
  var LW = window.LW, B = LW && LW.hoBand; if (!B || !B.rein) return;
  var R = B.rein, SVG = 'http://www.w3.org/2000/svg', OHNE = { script: 1, style: 1, template: 1 };
  function Q() { return LW.hoQuelle; }
  function kinder(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function textliste(n, aus) {
    if (OHNE[n.tagName]) return aus;
    kinder(n).forEach(function (k) { if (k.nodeName === '#text') aus.push(k); else if (k.tagName) textliste(k, aus); });
    return aus;
  }
  /* Liegt die Auswahl m in SVG-Text? (erster Textknoten der Auswahl: sein Elternelement im SVG-Namensraum) */
  function imSvg(a, m) {
    if (!m || !m.q || m.i0 == null) return false;
    var n = knoten(a, m.q); if (!n) return false;
    var t = textliste(n, [])[m.i0];
    return !!(t && t.parentNode && t.parentNode.namespaceURI === SVG);
  }
  R.svgAuswahl = imSvg;
  /* nicht leere Stücke der Auswahl: Textknoten mit Auswahlbereich; reiner Leerraum zählt nicht */
  function stuecke(a, m) {
    var tl = textliste(knoten(a, m.q), []), aus = [];
    for (var k = m.i0; k <= m.i1; k++) {
      var t = tl[k]; if (!t) continue;
      var d0 = k === m.i0 ? m.o0 : 0, d1 = k === m.i1 ? m.o1 : t.value.length;
      if (d1 > d0 && /\S/.test(t.value.slice(d0, d1))) aus.push(t);
    }
    return aus;
  }
  function dekl(stil) { return R.stilDekl(stil); }
  function tokens(v) { return String(v || '').toLowerCase().split(/\s+/).filter(Boolean); }

  /* Arten: Deklarationen, die ein Format setzen; ist(wert) = gilt der Wert als «an»; zusatz: Werte addieren sich über Elternelemente (text-decoration) */
  var SPEC = {
    fett: { d: [['font-weight', 'bold']], aus: [['font-weight', 'normal']], ist: function (v) { return /^(bold|bolder|[6-9]00)$/i.test(String(v).trim()); } },
    kursiv: { d: [['font-style', 'italic']], aus: [['font-style', 'normal']], ist: function (v) { return /^(italic|oblique)/i.test(String(v).trim()); } },
    unterstrichen: { d: [['text-decoration', 'underline']], aus: null, zusatz: true, ist: function (v) { return tokens(v).indexOf('underline') >= 0; } },
    durchgestrichen: { d: [['text-decoration', 'line-through']], aus: null, zusatz: true, ist: function (v) { return tokens(v).indexOf('line-through') >= 0; } },
    tief: { d: [['baseline-shift', 'sub'], ['font-size', '75%']], aus: null, ist: function (v) { return String(v).trim() === 'sub'; }, prop: 'baseline-shift' },
    hoch: { d: [['baseline-shift', 'super'], ['font-size', '75%']], aus: null, ist: function (v) { return String(v).trim() === 'super'; }, prop: 'baseline-shift' }
  };
  function propVon(s) { return s.prop || s.d[0][0]; }
  function stilText(paare) { return paare.map(function (p) { return p[0] + ':' + p[1]; }).join(';'); }
  /* ausdrücklicher Wert von prop für Text t: nächstes Element aufwärts bis zum <svg>, das ihn im style oder als Attribut hat; zusatz: jeder Treffer zählt */
  function wertAn(t, s, ohne) {   // ohne(n): Elemente, die nicht zählen (z. B. reine Stil-Hüllen, die gleich entfernt werden)
    var p = propVon(s), n = t.parentNode;
    for (; n && n.tagName; n = n.parentNode) {
      if (!(ohne && ohne(n))) {
        var w = dekl(attr(n, 'style'))[p]; if (w == null) w = attr(n, p);
        if (w != null) { if (s.zusatz) { if (s.ist(w)) return true; } else return s.ist(w); }
      }
      if (n.tagName === 'svg') break;
    }
    return false;
  }
  function hatSvg(a, m, art) {
    var s = SPEC[art]; if (!s) return false;
    var st = stuecke(a, m); if (!st.length) return null;
    return st.every(function (t) { return wertAn(t, s); });
  }
  /* reine Stil-Hülle: <tspan> mit genau einem Attribut style, dessen Deklarationen genau d sind */
  function reineHuelle(n, s) {
    if (n.tagName !== 'tspan' || (n.attrs || []).length !== 1 || n.attrs[0].name !== 'style' || !ort(n) || !ort(n).startTag || !ort(n).endTag) return false;
    var d = dekl(n.attrs[0].value), ks = Object.keys(d);
    return ks.length === s.d.length && s.d.every(function (p) { return d[p[0]] != null && (p[0] === propVon(s) ? s.ist(d[p[0]]) : true); });
  }
  /* Hüllen hl (reine Stil-<tspan>) um die Auswahl aufheben; eine Hülle, die über die Auswahl hinausgeht, wird geteilt (Start-Tag bleibt Byte für Byte).
     Wie LW.hoQuelle.entferneHuelle, aber nur für diese Elemente (die Zeilen-<tspan> der Datei bleiben unberührt). */
  function entferneGezielt(a, m, hl) {
    var S0 = Q().quellStelle(a, m.q, m.i0, m.o0), S1 = Q().quellStelle(a, m.q, m.i1, m.o1), src = a.src, edits = [], mehr = 0;
    if (typeof S0 !== 'number' || typeof S1 !== 'number') return { fehler: 'ort' };
    for (var h = 0; h < hl.length; h++) {
      var n = hl[h], L = ort(n), iS = L.startTag.endOffset, iE = L.endTag.startOffset, x0 = Math.max(iS, S0), x1 = Math.min(iE, S1);
      if (x1 <= x0) continue;
      var drin = kinder(n).filter(function (c) { return c.tagName && ort(c); });
      for (var c = 0; c < drin.length; c++) {   // Auswahlgrenze im Inhalt eines Kindes: liegt sie an dessen Innenrand, rückt sie an den Rand des Kindes, sonst geht es nicht
        var cs = ort(drin[c]).startOffset, ce = ort(drin[c]).endOffset, ct = ort(drin[c]).startTag, cd = ort(drin[c]).endTag;
        if (cs < x0 && x0 < ce) { if (ct && x0 <= ct.endOffset) x0 = cs; else return { fehler: 'verschachtelt' }; }
        if (cs < x1 && x1 < ce) { if (cd && x1 >= cd.startOffset) x1 = ce; else return { fehler: 'verschachtelt' }; }
      }
      var start = src.slice(L.startTag.startOffset, L.startTag.endOffset), schluss = src.slice(L.endTag.startOffset, L.endTag.endOffset), vor = x0 > iS, nach = x1 < iE;
      edits.push({ s: L.startOffset, e: L.endTag.endOffset, neu: (vor ? start + src.slice(iS, x0) + schluss : '') + src.slice(x0, x1) + (nach ? start + src.slice(x1, iE) + schluss : '') });
      mehr += (vor ? 1 : 0) + (nach ? 1 : 0) - 1;
    }
    if (!edits.length) return src;
    edits.sort(function (u, v) { return v.s - u.s; });
    edits.forEach(function (x) { src = src.slice(0, x.s) + x.neu + src.slice(x.e); });
    return Q().pruefeAufbau(a, src, mehr);
  }
  function entferneSvg(a, m, art) {
    var s = SPEC[art], st = stuecke(a, m), hl = [], gesehen = {}, rest = false;
    function rein(n) { return reineHuelle(n, s); }
    st.forEach(function (t) {
      for (var n = t.parentNode; n && n.tagName && n.tagName !== 'svg'; n = n.parentNode) {
        if (rein(n) && !gesehen[ort(n).startOffset]) { gesehen[ort(n).startOffset] = 1; hl.push(n); }
      }
      if (wertAn(t, s, rein)) rest = true;   // der Wert kommt auch von einem Element, das keine reine Hülle ist (text-Attribut, Klasse, andere Hülle)
    });
    if (!rest && hl.length) return entferneGezielt(a, m, hl);
    if (!s.aus) return { fehler: 'bereich' };   // Unterstreichung/Hoch/Tief aus einem übergeordneten Element: nicht in einer Hülle aufzuheben
    return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, 'tspan', { immer: true, attrs: { style: stilText(s.aus) } });
  }
  function huelle(a, m, stil) { return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, 'tspan', { immer: true, attrs: { style: stil } }); }

  /* Grösse +/−: das Band rechnet mit festen Schritten und hat eine Untergrenze von 6 (pt). Die Zeichenflächen im SVG sind klein (Einheiten statt pt):
     dort in Schritten von 15 % (gerundet auf zwei Stellen), ohne feste Untergrenze */
  ['plus', 'minus'].forEach(function (x, i) {
    var id = 'text.groesse-' + x, alt = B.BEF && B.BEF[id], gross = B.BEF && B.BEF['text.groesse']; if (!alt || !gross || !B.def) return;
    B.def(id, alt.aktiv, function () {
      if (B.sel && B.sel.svg && +B.sel.groesse > 0) return gross.tun(Math.max(0.2, Math.round(+B.sel.groesse * (i ? 1 / 1.15 : 1.15) * 100) / 100));
      return alt.tun.apply(this, arguments);
    });
  });

  var alteFormatiere = R.formatiere, alteHat = R.hat, alteStilText = R.stilText, alteFormatWeg = R.formatWeg;
  R.formatiere = function (a, m, art) {
    if (!imSvg(a, m)) return alteFormatiere.apply(this, arguments);
    var s = SPEC[art]; if (!s) return { fehler: 'art' };   // Textmarker u. a.: SVG-Text hat keinen Hintergrund
    var ist = hatSvg(a, m, art); if (ist === null) return { fehler: 'bereich' };
    if (ist) return entferneSvg(a, m, art);
    var gegen = art === 'tief' ? 'hoch' : art === 'hoch' ? 'tief' : null;
    if (gegen && hatSvg(a, m, gegen) === true) {   // hoch und tief schliessen sich aus: erst das andere aufheben, dann neu umhüllen (Auswahl über Zeichen-Offsets nachführen)
      var c0 = R.zuZeichen(a, m.q, m.i0, m.o0), c1 = R.zuZeichen(a, m.q, m.i1, m.o1);
      var s1 = entferneSvg(a, m, gegen); if (R.istFehler(s1)) return s1;
      var a1 = Q().analysiere(s1), z0 = R.ausZeichen(a1, m.q, c0, false), z1 = R.ausZeichen(a1, m.q, c1, true);
      if (!z0 || !z1) return { fehler: 'bereich' };
      return huelle(a1, { q: m.q, i0: z0.i, o0: z0.o, i1: z1.i, o1: z1.o }, stilText(s.d));
    }
    return huelle(a, m, stilText(s.d));
  };
  R.hat = function (a, m, art) {
    if (!imSvg(a, m)) return alteHat.apply(this, arguments);
    return hatSvg(a, m, art) === true;
  };
  /* Stil am Text (Farbe, Schrift, Grösse): deckt die Auswahl genau einen <tspan> ab, ändert sich dessen style; sonst neuer <tspan style> */
  R.stilText = function (a, m, name, wert) {
    if (!imSvg(a, m)) return alteStilText.apply(this, arguments);
    var marker = name === 'background-color';   // Textmarker: SVG-Text hat keinen Hintergrund; ein dicker Strich in der Markerfarbe, unter der Füllung gemalt (paint-order), ersetzt ihn
    var eig = name === 'color' ? 'fill' : name;
    if (marker && wert != null) wert = 'stroke:' + wert + ';stroke-width:1em;stroke-linejoin:round;paint-order:stroke';
    if (eig === 'font-size' && wert != null) {   // das Band rechnet in pt (= 0,75 × Einheit des SVG); im SVG gelten die Einheiten der Zeichenfläche (px)
      var mt = /^([\d.]+)pt$/.exec(String(wert)); if (mt) wert = (Math.round(parseFloat(mt[1]) / 0.75 * 100) / 100) + 'px';
    }
    var tl = textliste(knoten(a, m.q), []), t0 = tl[m.i0], t1 = tl[m.i1];
    for (var sp = t0.parentNode; sp && sp !== knoten(a, m.q).parentNode; sp = sp.parentNode) {
      if (sp.tagName !== 'tspan' || !ort(sp) || !sp.lwQ) continue;
      var eigene = textliste(sp, []);
      if (eigene[0] === t0 && eigene[eigene.length - 1] === t1 && m.o0 === 0 && m.o1 === t1.value.length) {
        var neu = attr(sp, 'style') || '';
        if (marker) {
          if (wert === null) ['stroke', 'stroke-width', 'stroke-linejoin', 'paint-order'].forEach(function (pp) { neu = Q().stilSetze(neu, pp, null); });
          else wert.split(';').forEach(function (pr) { var kv = pr.split(':'); neu = Q().stilSetze(neu, kv[0], kv[1]); });
        } else neu = Q().stilSetze(neu, eig, wert);
        return Q().setzeAttribut(a, sp.lwQ, 'style', neu === '' ? null : neu);
      }
      break;
    }
    if (wert === null) return a.src;
    return huelle(a, m, marker ? wert : eig + ':' + wert);
  };
  /* Formatierung löschen: reine Stil-Hüllen (<tspan style> ohne weitere Attribute), die ganz in der Auswahl liegen, fallen weg; Zeilen-tspan bleiben */
  R.formatWeg = function (a, m) {
    if (!imSvg(a, m)) return alteFormatWeg.apply(this, arguments);
    var schritte = [], k;
    for (k = 0; k < 6; k++) schritte.push(function (ak, mm) { return stilHuellenWeg(ak, mm); });   // Schicht für Schicht (verschachtelte Hüllen)
    return R.kette(a, m, schritte);
  };
  function stilHuellenWeg(a, m) {   // innerste reine Stil-Hüllen (<tspan style> ohne weitere Attribute), die ganz in der Auswahl liegen
    var tl = textliste(knoten(a, m.q), []), weg = [], g = {};
    for (var k = m.i0; k <= m.i1; k++) {
      var sp = tl[k] && tl[k].parentNode;
      if (!sp || sp.tagName !== 'tspan' || !ort(sp) || g[ort(sp).startOffset] || !ort(sp).endTag || !ort(sp).startTag) continue;
      if ((sp.attrs || []).length !== 1 || sp.attrs[0].name !== 'style') continue;
      var eigene = textliste(sp, []), i0 = tl.indexOf(eigene[0]), i1 = tl.indexOf(eigene[eigene.length - 1]);
      if (i0 < m.i0 || i1 > m.i1 || (i0 === m.i0 && m.o0 > 0) || (i1 === m.i1 && m.o1 < tl[i1].value.length)) continue;
      if (kinder(sp).some(function (c) { return c.tagName; })) continue;   // erst die inneren Hüllen
      g[ort(sp).startOffset] = 1; weg.push(sp);
    }
    if (!weg.length) return a.src;
    var src = a.src;
    weg.sort(function (x, y) { return ort(y).startOffset - ort(x).startOffset; }).forEach(function (sp) {
      var L = ort(sp); src = src.slice(0, L.startOffset) + src.slice(L.startTag.endOffset, L.endTag.startOffset) + src.slice(L.endTag.endOffset);
    });
    return Q().pruefeAufbau(a, src, -weg.length);
  }

  /* ---------- Beschreibung einer SVG-Grafik (wie der Alternativtext eines Bildes): aria-label am äussersten <svg> ----------
     Gewählt kann ein Teil der Grafik sein (path, rect, text …); gesetzt wird am umgebenden <svg>. Leer = Attribut weg. */
  function svgQ() {
    var O = LW.hoOriginal, a = O && O.analyse && O.analyse(), w = O && O.wahl && O.wahl(), q = 0;
    if (!a || !w || !w.q) return 0;
    for (var n = a.el[w.q - 1]; n; n = n.parentNode) if (n.tagName === 'svg' && n.lwQ) q = n.lwQ;
    return q;
  }
  B.svgQ = svgQ;
  if (B.def) B.def('svg.beschreibung', function () { return svgQ() ? true : 'Zuerst eine Grafik (SVG) anklicken.'; }, function () {
    var a = LW.hoOriginal.analyse(), q = svgQ();
    return LW.ui.eingabe('Beschreibung', 'Beschreibung der Grafik (für Screenreader; wie der Alternativtext eines Bildes)', R.attr(a, q, 'aria-label') || '', 'Übernehmen').then(function (v) {
      return v == null ? false : B.schreibe('Beschreibung der Grafik', R.attrs(LW.hoOriginal.analyse(), [q], 'aria-label', String(v).trim() === '' ? null : v));
    });
  });
  var PI = LW.hoPI;
  if (PI && PI.kontextListe) {   // Rechtsklick auf eine Grafik: Eintrag «Beschreibung …»
    var alteListe = PI.kontextListe;
    PI.kontextListe = function (art) {
      var d = alteListe.apply(this, arguments);
      if (art !== 'form' || !d || !d.l || d.l.some(function (e) { return e && e[1] === 'svg.beschreibung'; })) return d;
      var l = d.l.slice(), i = -1; l.forEach(function (e, k) { if (e && e[1] === 'kommentar.neu') i = k; });
      l.splice(i >= 0 ? i + 1 : l.length, 0, ['Beschreibung …', 'svg.beschreibung']);
      return { titel: d.titel, l: l };
    };
  }
  /* ---------- nacht-timer: Tooltip einer Grafik bearbeiten ----------
     Ein Tooltip (<title> in der Grafik) ist unsichtbar; das Skript der Datei setzt ihn oft aus Daten zusammen (Lernziel, Titel, Status). Ein Rechtsklick auf die Grafik meldet ihn
     (Brücke: kontext.tip); «Tooltip bearbeiten …» fragt nach dem Text und ändert, was dahintersteht: das feste Stück der Vorlage oder den Wert in den Daten (Meldung nennt, wo sonst noch gelesen wird). */
  if (LW.an) LW.an('ho-kontext', function (m) { B.tipp = m && m.tip && Array.isArray(m.tip.erz) ? Object.assign({}, m.tip, { q: m.q }) : null; });
  if (B.def) B.def('svg.tooltip', function () { return B.tipp ? true : 'Hier gibt es keinen Tooltip: Rechtsklick auf eine Grafik mit Tooltip (Text beim Darüberfahren).'; }, function () {
    var t = B.tipp; if (!t || !LW.hoOriginal || !LW.hoOriginal.svgBearbeite) return false;
    LW.hoOriginal.svgBearbeite(Object.assign({}, t, { svg: true, tip: true })); return true;
  });
  if (PI && PI.kontextListe) {
    var alteListe2 = PI.kontextListe;
    PI.kontextListe = function (art) {
      var d = alteListe2.apply(this, arguments);
      if (!B.tipp || !d || !d.l || d.l.some(function (e) { return e && e[1] === 'svg.tooltip'; })) return d;
      var l = d.l.slice(), i = -1; l.forEach(function (e, k) { if (e && e[1] === 'svg.beschreibung') i = k; });
      if (i < 0) l.forEach(function (e, k) { if (e && e[1] === 'kommentar.neu') i = k; });
      l.splice(i >= 0 ? i + 1 : l.length, 0, ['Tooltip bearbeiten …', 'svg.tooltip']);
      return { titel: d.titel, l: l };
    };
  }
})();
