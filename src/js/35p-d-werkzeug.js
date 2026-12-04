/* nacht-par: 8 machbare und 12 werkzeuginterne Befehle (Agent D, Zweig nacht-par-d). Befehle über LW.hoBand.def(id, aktiv, tun, mehr).
   Teil 1 (rein, ohne DOM, getestet in material-bau/werkzeug/test-ho-p-d.js): LW.hoBand.werkzeug.*
     layoutSetzen/layoutWeg (Seitenlayout über data-lw-layout + <style data-lw-stil="layouts">), doppelseiten (<style data-lw-stil="doppelseiten">),
     serie (Seriendruck: Seiten je Zeile mit ersetzten «Platzhaltern»), platzhalter, scopeCss (@scope für übernommene HTML), kuerzel (data-lw-kuerzel
     + Eintrag im Verzeichnis), umfluss (position:absolute an der gemessenen Stelle, Rückweg über data-lw-umfluss), projektText/projektLies.
   Teil 2 (Browser): Befehle, Messrahmen (gleicher Ursprung, ohne Skripte), Dialoge. */
(function () {
  'use strict';
  var LW = window.LW;
  var B = LW && LW.hoBand; if (!B || !B.rein) return;
  var R = B.rein;
  var D = B.werkzeug = {};
  function Q() { return LW.hoQuelle; }
  function fehl(f) { return { fehler: f }; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function escT(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function escA(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }

  /* ---------- Seitenlayout (folien.layout, folien.layout-zuruecksetzen, panel:folien-layout) ---------- */
  var SEL = function (id) { return ':is(section,div,article).page[data-lw-layout="' + id + '"]'; };
  D.LAYOUTS = [
    ['titel', 'Titelfolie', 'Inhalt senkrecht und waagrecht in der Mitte', function (s) { return s + '{display:flex!important;flex-direction:column;justify-content:center;align-items:center;text-align:center}'; }],
    ['abschnitt', 'Abschnittsüberschrift', 'Inhalt senkrecht in der Mitte, linksbündig', function (s) { return s + '{display:flex!important;flex-direction:column;justify-content:center}'; }],
    ['titel-inhalt', 'Titel und Inhalt', 'Inhalt von oben nach unten (wie die Datei, ohne Spalten)', function (s) { return s + '{display:block!important;column-count:auto!important}'; }],
    ['zwei-spalten', 'Zwei Spalten', 'Text in zwei Spalten; Überschriften über beide', function (s) { return s + '{column-count:2;column-gap:10mm}' + s + '>:is(h1,h2,header,.faden2){column-span:all}'; }],
    ['bild-text', 'Bild und Text', 'Zweispaltiges Raster; Überschriften über die ganze Breite', function (s) { return s + '{display:grid!important;grid-template-columns:1fr 1fr;column-gap:8mm;align-content:start}' + s + '>:is(h1,h2,h3,header,.faden2){grid-column:1/-1}'; }],
    ['nur-titel', 'Nur Titel', 'Überschrift oben, Rest frei (Inhalt unter der Überschrift)', function (s) { return s + '{display:flex!important;flex-direction:column;justify-content:flex-start}'; }]
  ];
  D.layoutName = function (id) { var l = D.LAYOUTS.filter(function (x) { return x[0] === id; })[0]; return l ? l[1] : null; };
  function layoutCss(a) {
    var da = {};
    a.el.forEach(function (n) { var w = attr(n, 'data-lw-layout'); if (w != null) da[w] = 1; });
    var css = D.LAYOUTS.filter(function (l) { return da[l[0]]; }).map(function (l) { return l[3](SEL(l[0])); }).join('\n');
    return css ? '\n' + css + '\n' : null;
  }
  D.layoutVon = function (a, p) { return attr(knoten(a, p), 'data-lw-layout'); };
  D.layoutSetzen = function (a, seiten, id) {
    if (!D.layoutName(id)) return fehl('art');
    if (!seiten.length) return fehl('seite');
    var src = R.attrs(a, seiten, 'data-lw-layout', id); if (R.istFehler(src)) return src;
    var b = Q().analysiere(src);
    return R.stilBlockMit(b, 'layouts', layoutCss(b));
  };
  D.layoutWeg = function (a, seiten) {
    var mit = seiten.filter(function (p) { return D.layoutVon(a, p) != null; });
    if (!mit.length) return fehl('layout');
    var src = R.attrs(a, mit, 'data-lw-layout', null); if (R.istFehler(src)) return src;
    var b = Q().analysiere(src);
    return R.stilBlockMit(b, 'layouts', layoutCss(b));
  };

  /* ---------- Doppelseiten (seite.doppelseiten): nur Ansicht am Bildschirm als Druckbogen, gespiegelte Ränder auch im Druck ---------- */
  D.doppelseitenCss = function (spiegel) {
    var P = ':is(section,div,article).page', H = ':has(>' + P + ')';
    var css = '\n@media screen{' + H + '{display:grid!important;grid-template-columns:repeat(2,max-content);justify-content:safe center;align-items:start;column-gap:0!important}' +
      H + '>:not(.page){grid-column:1/-1}' + H + '>.page{margin-left:0!important;margin-right:0!important}' + H + '>.page:first-of-type{grid-column:2}}';
    if (spiegel && spiegel.links != null && spiegel.rechts != null && spiegel.links !== spiegel.rechts) css += '\n' + P + ':nth-of-type(even){padding-left:' + spiegel.rechts + '!important;padding-right:' + spiegel.links + '!important}';
    return css + '\n';
  };
  D.doppelseitenAn = function (a) { return R.stilBlockLies(a, 'doppelseiten') != null; };
  D.doppelseiten = function (a, an, spiegel) { return R.stilBlockMit(a, 'doppelseiten', an ? D.doppelseitenCss(spiegel) : null); };

  /* ---------- Seriendruck (serie.zeigen) ---------- */
  var PH = /«([^«»\n<>]{1,80})»/g;
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  /* nur Text ausserhalb von Tags, nicht in <script>/<style> */
  function imText(html, fn) {
    var aus = '', re = /<(script|style)\b[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->|<[^>]*>/gi, pos = 0, m;
    while ((m = re.exec(html))) { aus += fn(html.slice(pos, m.index)) + m[0]; pos = m.index + m[0].length; }
    return aus + fn(html.slice(pos));
  }
  D.platzhalter = function (src) { var g = {}, l = []; imText(String(src), function (t) { t.replace(PH, function (x, n) { var k = norm(n); if (!g[k]) { g[k] = 1; l.push(n.trim()); } return x; }); return t; }); return l; };
  function seitenBereich(a) {
    var s = R.seiten(a);
    if (!s.length) { for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body' && a.el[i].sourceCodeLocation && a.el[i].sourceCodeLocation.endTag) { var L = a.el[i].sourceCodeLocation; return { s: L.startTag.endOffset, e: L.endTag.startOffset }; } return null; }
    var erste = knoten(a, s[0]).sourceCodeLocation, e = erste.endOffset;
    s.forEach(function (q) { var L = knoten(a, q).sourceCodeLocation; if (L.endOffset > e && L.startOffset >= erste.startOffset) e = L.endOffset; });
    return { s: erste.startOffset, e: e };
  }
  /* serie = { spalten: [..], zeilen: [[..]] } -> { text, zeilen, ersetzt, unbekannt: [Namen ohne Spalte] } */
  D.serie = function (a, serie) {
    var bereich = seitenBereich(a); if (!bereich) return fehl('seite');
    var spalte = {}; (serie.spalten || []).forEach(function (s, i) { spalte[norm(s)] = i; });
    var block = a.src.slice(bereich.s, bereich.e), nl = a.zeilenende || '\n', ersetzt = 0, unbekannt = {};
    var teile = (serie.zeilen || []).map(function (z, nr) {
      var t = imText(block, function (x) { return x.replace(PH, function (ganz, n) { var i = spalte[norm(n)]; if (i == null) { unbekannt[n.trim()] = 1; return ganz; } ersetzt++; return escT(String(z[i] == null ? '' : z[i]).replace(/[\r\n]+/g, ' ').trim()); }); });
      if (nr > 0) t = t.replace(/(\sid\s*=\s*")([^"]+)(")/gi, function (m, p1, v, p3) { return p1 + v + '-' + (nr + 1) + p3; })
        .replace(/(\shref\s*=\s*"#)([^"]+)(")/gi, function (m, p1, v, p3) { return p1 + v + '-' + (nr + 1) + p3; });
      return t;
    });
    return { text: a.src.slice(0, bereich.s) + teile.join(nl) + a.src.slice(bereich.e), zeilen: teile.length, ersetzt: ersetzt, unbekannt: Object.keys(unbekannt) };
  };

  /* ---------- CSS einer übernommenen HTML-Datei in @scope (import.html) ---------- */
  function bloecke(css) {   // oberste Ebene: [{ kopf, inhalt|null }] (Kommentare weg, Zeichenketten beachtet)
    var aus = [], i = 0, n = css.length, kopf = '';
    while (i < n) {
      var c = css.charAt(i);
      if (c === '/' && css.charAt(i + 1) === '*') { var e = css.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === '"' || c === "'") { var j = i + 1; while (j < n && css.charAt(j) !== c) { if (css.charAt(j) === '\\') j++; j++; } kopf += css.slice(i, j + 1); i = j + 1; continue; }
      if (c === ';' && /^\s*@/.test(kopf)) { aus.push({ kopf: kopf.trim(), inhalt: null }); kopf = ''; i++; continue; }
      if (c === '{') {
        var tiefe = 1, k = i + 1;
        while (k < n && tiefe) { var d = css.charAt(k); if (d === '"' || d === "'") { var z = k + 1; while (z < n && css.charAt(z) !== d) { if (css.charAt(z) === '\\') z++; z++; } k = z + 1; continue; } if (d === '/' && css.charAt(k + 1) === '*') { var ee = css.indexOf('*/', k + 2); k = ee < 0 ? n : ee + 2; continue; } if (d === '{') tiefe++; else if (d === '}') tiefe--; k++; }
        aus.push({ kopf: kopf.trim(), inhalt: css.slice(i + 1, k - 1) }); kopf = ''; i = k; continue;
      }
      kopf += c; i++;
    }
    return aus;
  }
  function wurzelZuScope(sel) { return sel.split(',').map(function (s) { return s.replace(/(^|[\s>+~(])(html|body|:root)(?=$|[\s>+~:.#\[)])/gi, function (m, v) { return v + ':scope'; }); }).join(','); }
  function scopeTeile(css) {
    var drin = [], oben = [];
    bloecke(css).forEach(function (b) {
      if (/^@(font-face|keyframes|-webkit-keyframes|property|counter-style|font-feature-values)\b/i.test(b.kopf)) { oben.push(b.kopf + '{' + b.inhalt + '}'); return; }
      if (/^@(page|import|charset|namespace|layer)\b/i.test(b.kopf)) return;   // gelten nur für das ganze Dokument: weg (gemeldet)
      if (b.inhalt === null) return;
      if (/^@(media|supports|container|layer)\b/i.test(b.kopf)) { var t = scopeTeile(b.inhalt); if (t.drin) drin.push(b.kopf + '{' + t.drin + '}'); if (t.oben) oben.push(t.oben); return; }
      if (/^@/.test(b.kopf)) return;
      drin.push(wurzelZuScope(b.kopf) + '{' + b.inhalt + '}');
    });
    return { drin: drin.join('\n'), oben: oben.join('\n') };
  }
  /* css der fremden Datei -> CSS, das nur innerhalb von [data-lw-import="k"] gilt; @page/@import fallen weg (weg: Anzahl) */
  D.scopeCss = function (css, k) {
    var weg = bloecke(String(css)).filter(function (b) { return /^@(page|import|charset|namespace)\b/i.test(b.kopf); }).length;
    var t = scopeTeile(String(css));
    return { css: (t.oben ? '\n' + t.oben : '') + (t.drin ? '\n@scope ([data-lw-import="' + k + '"]){\n' + t.drin + '\n}' : '') + '\n', weg: weg };
  };
  D.cssBloecke = bloecke; // nacht/pruef-b: umbenannt (CSS-Blöcke, kein Rahmen; die Zählung in pruefen.sh traf den alten Namen)

  /* ---------- Verzeichnis-Kürzel (verzeichnis.kuerzel) ---------- */
  function textVon(n) { var t = ''; (function lauf(x) { ((x.content && x.content.childNodes) || x.childNodes || []).forEach(function (k) { if (k.nodeName === '#text') t += k.value; else if (k.tagName && !/^(script|style|template)$/.test(k.tagName)) lauf(k); }); })(n); return t.replace(/\s+/g, ' ').trim(); }
  D.kuerzel = function (a, q, kurz) {
    var h = knoten(a, q); if (!h || !/^h[1-6]$/.test(h.tagName)) return fehl('ueberschrift');
    kurz = kurz == null ? null : String(kurz).replace(/\s+/g, ' ').trim() || null;
    var src = R.attrs(a, [q], 'data-lw-kuerzel', kurz); if (R.istFehler(src)) return src;
    var id = attr(h, 'id'); if (!id) return src;
    var b = Q().analysiere(src), soll = kurz || textVon(knoten(b, q));
    var ziele = [];
    b.el.forEach(function (n, i) {
      if (n.tagName !== 'a' || attr(n, 'href') !== '#' + id) return;
      for (var p = n.parentNode; p; p = p.parentNode) if (attr(p, 'data-lw-verzeichnis') != null) { ziele.push(i + 1); break; }
    });
    ziele.sort(function (x, y) { return y - x; }).forEach(function (zq) {
      var c = Q().analysiere(src), n = knoten(c, zq), L = n.sourceCodeLocation;
      if (L && L.endTag && textVon(n) !== soll) src = src.slice(0, L.startTag.endOffset) + escT(soll) + src.slice(L.endTag.startOffset);
    });
    return src;
  };
  D.kuerzelVon = function (a, q) { return attr(knoten(a, q), 'data-lw-kuerzel'); };
  /* Inhaltsverzeichnis (35o) nimmt das Kürzel statt der Überschrift */
  if (typeof R.inhaltsverzeichnis === 'function' && !R.inhaltsverzeichnis.mitKuerzel) {
    var ivAlt = R.inhaltsverzeichnis;
    R.inhaltsverzeichnis = function (a) {
      var h = ivAlt(a); if (!h) return h;
      a.el.forEach(function (n) {
        var k = attr(n, 'data-lw-kuerzel'), id = attr(n, 'id'); if (k == null || !id || !/^h[1-4]$/.test(n.tagName)) return;
        var an = '<a href="#' + escA(id) + '">', i = h.indexOf(an); if (i < 0) return;
        var e = h.indexOf('</a>', i); if (e < 0) return;
        h = h.slice(0, i + an.length) + escT(k) + h.slice(e);
      });
      return h;
    };
    R.inhaltsverzeichnis.mitKuerzel = true;
  }

  /* ---------- Text umfliessen ignorieren (umfluss.ignorieren) ---------- */
  /* lage = { left, top, width } in px (gemessen). An: style bekommt position:absolute an genau dieser Stelle; der alte style-Wert steht in data-lw-umfluss.
     Aus: der alte style-Wert kommt Byte für Byte zurück, data-lw-umfluss geht weg. */
  D.umflussAn = function (a, q) { return attr(knoten(a, q), 'data-lw-umfluss') != null; };
  D.umfluss = function (a, q, lage) {
    var n = knoten(a, q); if (!n || !n.sourceCodeLocation || !n.sourceCodeLocation.startTag) return fehl('wahl');
    var merk = attr(n, 'data-lw-umfluss');
    if (merk != null) {
      var src0 = Q().setzeAttribut(a, q, 'style', merk === '∅' ? null : merk); if (R.istFehler(src0)) return src0;
      return Q().setzeAttribut(Q().analysiere(src0), q, 'data-lw-umfluss', null);
    }
    if (!lage) return fehl('lage');
    var alt = attr(n, 'style');
    var src = R.stile(a, [q], { position: 'absolute', left: Math.round(lage.left) + 'px', top: Math.round(lage.top) + 'px', width: Math.round(lage.width) + 'px', 'z-index': '1' }); if (R.istFehler(src)) return src;
    return Q().setzeAttribut(Q().analysiere(src), q, 'data-lw-umfluss', alt == null ? '∅' : alt);
  };

  /* ---------- Text bei Überlauf verkleinern (rahmen.autofit-text) ---------- */
  D.autofitTextAn = function (a, q) { return attr(knoten(a, q), 'data-lw-autofit-text') != null; };
  D.autofitText = function (a, q, groessePt) {   // groessePt null = aus (alter style-Wert zurück)
    var n = knoten(a, q); if (!n) return fehl('wahl');
    var merk = attr(n, 'data-lw-autofit-text');
    if (groessePt == null) {
      if (merk == null) return fehl('autofit');
      var s0 = Q().setzeAttribut(a, q, 'style', merk === '∅' ? null : merk); if (R.istFehler(s0)) return s0;
      return Q().setzeAttribut(Q().analysiere(s0), q, 'data-lw-autofit-text', null);
    }
    var alt = merk != null ? (merk === '∅' ? null : merk) : attr(n, 'style');
    var basis = merk != null ? Q().setzeAttribut(a, q, 'style', alt) : a.src; if (R.istFehler(basis)) return basis;
    var b = Q().analysiere(basis);
    var src = R.stile(b, [q], { 'font-size': groessePt + 'pt' }); if (R.istFehler(src)) return src;
    return Q().setzeAttribut(Q().analysiere(src), q, 'data-lw-autofit-text', alt == null ? '∅' : alt);
  };

  /* ---------- Projektdatei des Originals (projekt.speichern, projekt.laden) ---------- */
  /* Format wie die Projektdatei des Werkzeugs: { format:'lernwerkzeug', v, doc, medien }; doc.art = 'htmloriginal', doc.seiten = Stücke { id, ho } (wie in der Ablage, 35d M14) */
  D.projektText = function (doc, stuecke) {
    var d = { v: 2, id: doc.id, art: 'htmloriginal', titel: doc.titel, erstellt: doc.erstellt, geaendert: doc.geaendert, dateiname: doc.dateiname, bauart: doc.bauart, seitenZahl: doc.seitenZahl, seiten: stuecke };
    if (doc.bom) d.bom = true; if (doc.zeichensatz) d.zeichensatz = doc.zeichensatz; if (doc.klasse) d.klasse = doc.klasse;
    return JSON.stringify({ format: 'lernwerkzeug', v: 2, doc: d, medien: {} });
  };
  D.projektLies = function (text) {   // -> { art:'htmloriginal', text, doc } | { art:'werkzeug' } | { fehler }
    var o; try { o = JSON.parse(text); } catch (e) { return fehl('json'); }
    if (!o || o.format !== 'lernwerkzeug' || !o.doc || typeof o.doc !== 'object') return fehl('format');
    if (o.doc.art !== 'htmloriginal') return { art: 'werkzeug' };
    if (!Array.isArray(o.doc.seiten) || !o.doc.seiten.length || o.doc.seiten.some(function (s) { return !s || typeof s.ho !== 'string'; })) return fehl('seiten');
    return { art: 'htmloriginal', text: o.doc.seiten.map(function (s) { return s.ho; }).join(''), doc: o.doc };
  };

  if (!B.def || typeof document === 'undefined') return;

  /* =====================================================================================
     Teil 2: Befehle im Browser
     ===================================================================================== */
  var ui = LW.ui, el = ui.el;
  function O() { return LW.hoOriginal; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  var TEXT = { wahl: 'Zuerst ein Element in der Seite anklicken.', seite: 'Zuerst in eine Seite klicken (section/div mit Klasse «page»).', keineSeiten: 'Die Datei hat keine Seiten (section/div mit Klasse «page»).',
    layout: 'Die gewählte Seite hat kein Layout aus dem Band (data-lw-layout).', ueberschrift: 'Zuerst eine Überschrift (h1 bis h6) anklicken.', art: 'Dieses Layout gibt es nicht.',
    messung: 'Die Messung im Hintergrund ging nicht (die Seite baut sich vielleicht mit einem Skript auf).', autofit: 'Das gewählte Element hat keine Textanpassung aus dem Band.', lage: 'Die Lage liess sich nicht messen.' };
  function schreibe(titel, neu, opt) {
    if (neu && neu.fehler) { toast(TEXT[neu.fehler] || O().fehlerText(neu)); return false; }
    return B.schreibe(titel, neu, opt);
  }
  function wahlQ() { var w = O() && O().wahl(); return w && w.q ? w.q : 0; }
  function gewaehlteSeiten() {
    var a = O().analyse(), qs = B.mehr && B.mehr.length ? B.mehr.slice() : (wahlQ() ? [wahlQ()] : []);
    if (!qs.length && B.sel && B.sel.q && !B.sel.grund) qs = [B.sel.q];
    var g = {}, l = []; qs.forEach(function (q) { var p = R.seiteVon(a, q); if (p && !g[p]) { g[p] = 1; l.push(p); } });
    return l;
  }
  function seiteGrund() { if (!R.seiten(O().analyse()).length) return TEXT.keineSeiten; return gewaehlteSeiten().length ? true : TEXT.seite; }
  function wahlGrund() { return wahlQ() ? true : TEXT.wahl; }
  function immer() { return true; }
  function menuBei(anker, eintraege, titel) { var r = anker && anker.getBoundingClientRect ? anker.getBoundingClientRect() : { left: 200, bottom: 200 }; ui.menu(r.left, r.bottom + 6, eintraege, { titel: titel }); }
  function dateiName(t, endung) { return (String(t || 'Dokument').replace(/[\\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Dokument') + endung; }
  function zeit(z) { try { var d = new Date(z); return isNaN(d) ? String(z) : d.toLocaleString('de-CH'); } catch (e) { return String(z); } }
  function waehleDatei(accept) { return new Promise(function (ok) { var e = document.createElement('input'); e.type = 'file'; e.accept = accept; e.addEventListener('change', function () { ok(e.files && e.files[0] || null); }); e.click(); }); }
  function htmlBlob(text, doc) { return new Blob([(doc && doc.bom ? '﻿' : '') + text], { type: 'text/html' }); }

  /* ---------- Messrahmen: Kopie der Quelle mit Kennungen, gleicher Ursprung, ohne Skripte (sandbox ohne allow-scripts) ---------- */
  var MESS = 'mzd';
  function messRahmen(src) {
    var a = Q().analysiere(src), live = O().huelle() && O().huelle().querySelector('.lw-ho-buehne iframe');
    var b = live ? live.clientWidth : 1200, h = live ? live.clientHeight : 900;
    var f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-same-origin'); f.setAttribute('aria-hidden', 'true'); f.setAttribute('tabindex', '-1');
    f.style.cssText = 'position:fixed;left:-30000px;top:0;width:' + Math.max(400, b) + 'px;height:' + Math.max(300, h) + 'px;border:0;visibility:hidden';
    return new Promise(function (ok, nein) {
      var t = setTimeout(function () { nein(new Error('Zeit')); }, 15000);
      f.addEventListener('load', function () {
        var d = f.contentDocument; if (!d) { clearTimeout(t); nein(new Error('kein Zugriff')); return; }
        var fertig = d.fonts && d.fonts.ready ? Promise.race([d.fonts.ready, new Promise(function (r) { setTimeout(r, 3000); })]) : Promise.resolve();
        fertig.then(function () { clearTimeout(t); ok({ doc: d, win: f.contentWindow, el: function (q) { return d.querySelector('[data-lw-q-' + MESS + '="' + q + '"]'); }, weg: function () { if (f.parentNode) f.parentNode.removeChild(f); } }); });
      });
      f.srcdoc = Q().stempel(a, MESS);
      document.body.appendChild(f);
    });
  }
  D.messRahmen = messRahmen;
  function px(v) { return parseFloat(v) || 0; }
  function lageVon(m, e) {   // Lage für position:absolute im selben Enthaltenden Block
    var w = m.win, cs = w.getComputedStyle(e), r = e.getBoundingClientRect(), cb = null;
    for (var p = e.parentElement; p && p !== m.doc.documentElement; p = p.parentElement) if (w.getComputedStyle(p).position !== 'static') { cb = p; break; }
    var left, top;
    if (cb) { var rc = cb.getBoundingClientRect(); left = r.left - rc.left - cb.clientLeft + cb.scrollLeft; top = r.top - rc.top - cb.clientTop + cb.scrollTop; }
    else { left = r.left + w.pageXOffset; top = r.top + w.pageYOffset; }
    return { left: left - px(cs.marginLeft), top: top - px(cs.marginTop), width: px(cs.width) };
  }

  /* =========== 1. fassungen.zeigen: Verlauf der Sitzung und gesicherte Fassungen des Originals, wiederherstellbar =========== */
  function hoDocKopie() { var d = O().offen(), k = {}; Object.keys(d).forEach(function (x) { k[x] = d[x]; }); k.dateitext = O().quelle(); return O().persistent(k); }
  function fassungSichern(name) {
    var d = O().offen();
    return LW.ablage.fassungSpeichern(d.id, name || '', false, hoDocKopie()).then(function (fid) { toast('Fassung «' + (name || zeit(Date.now())) + '» gesichert.', 'ok'); return fid; },
      function (e) { if (ui.fehler) ui.fehler('Die Fassung liess sich nicht sichern', e); else toast('Die Fassung liess sich nicht sichern.', 'fehler'); return null; });
  }
  function fassungText(fid) { return LW.ablage.fassungLaden(O().offen().id, fid).then(function (doc) { return O().textAus(doc); }); }
  D.fassungSichern = fassungSichern; D.fassungText = fassungText;
  function fassungHerstellen(f) {
    return fassungText(f.fid).then(function (t) {
      if (t === O().quelle()) { toast('Diese Fassung ist gleich wie der jetzige Stand.'); return false; }
      return O().aendere('Fassung wiederherstellen' + (f.name ? ': ' + f.name : ''), t, { umbruch: false });
    });
  }
  D.fassungHerstellen = fassungHerstellen;
  function fassungenDialog() {
    var d = O().offen(), liste = el('div', { class: 'lw-feldgruppe', 'data-ho': 'fassungen-liste' }), dlg;
    var vl = O().verlaufListe ? O().verlaufListe() : { rueck: [], vor: [] };
    var verlauf = el('ol', { class: 'lw-text-leise', 'data-ho': 'verlauf' }, vl.rueck.map(function (t, i) {
      var n = vl.rueck.length - i;
      return el('li', {}, [el('span', { text: t + ' ' }), ui.knopf('Bis hierher zurück', 'ghost', function () { O().springe(-(n - 1)).then(function () { if (dlg) dlg.schliessen(); }); })]);
    }));
    function zeichne() {
      while (liste.firstChild) liste.removeChild(liste.firstChild);
      LW.ablage.fassungen(d.id).then(function (fs) {
        if (!fs.length) { liste.appendChild(el('p', { class: 'lw-text-leise', text: 'Noch keine gesicherte Fassung.' })); return; }
        fs.forEach(function (f) {
          var k1 = ui.knopf('Wiederherstellen', 'ghost', function () { fassungHerstellen(f).then(function (ok) { if (ok && dlg) dlg.schliessen(); }); }), k2 = ui.knopf('Herunterladen', 'ghost', function () { fassungText(f.fid).then(function (t) { return LW.herunterladen(dateiName(d.titel + ' (Fassung ' + (f.name || zeit(f.zeit)) + ')', '.html'), htmlBlob(t, d)); }); });
          k1.setAttribute('data-knopf', 'herstellen'); k2.setAttribute('data-knopf', 'fassung-laden');
          liste.appendChild(el('div', { class: 'lw-ho-zeile', 'data-fid': f.fid }, [el('span', { text: (f.name || 'Ohne Namen') + ' · ' + zeit(f.zeit) + (f.zeichen ? ' · ' + Math.round(f.zeichen / 1024) + ' KB' : '') }), k1, k2]));
        });
      });
    }
    var sichern = ui.knopf('Jetzige Fassung sichern …', 'ghost', function () { ui.eingabe('Fassung sichern', 'Name der Fassung', '', 'Sichern').then(function (n) { if (n === null || n === undefined) return; fassungSichern(String(n).trim()).then(zeichne); }); }, 'download');
    sichern.setAttribute('data-knopf', 'sichern');
    dlg = ui.dialog({ titel: 'Sichern und Fassungen (Original)', breite: 620, klasse: 'lw-dialog--ho-fassungen', inhalt: el('div', {}, [
      el('h3', { text: 'Gesicherte Fassungen dieser HTML' }), el('p', { class: 'lw-text-leise', text: 'Jede Fassung ist eine volle Kopie der HTML in der Ablage. «Wiederherstellen» ist ein Schritt; Rückgängig holt den Stand davor zurück.' }), sichern, liste,
      el('h3', { text: 'Verlauf dieser Sitzung (' + vl.rueck.length + ' Schritte)' }), vl.rueck.length ? verlauf : el('p', { class: 'lw-text-leise', text: 'Noch keine Änderung.' })]),
      knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    zeichne();
    return true;
  }
  B.def('fassungen.zeigen', immer, fassungenDialog);

  /* =========== 2. dokument.klassenkopie: Kopie der HTML als neues Original in der Ablage (die Originaldatei bleibt unberührt) =========== */
  D.klassenkopie = function (klasse, titel) {
    var d = O().offen(), jetzt = LW.jetzt(), text = O().quelle();
    var k = { v: 2, id: LW.neueId('d'), art: 'htmloriginal', titel: String(titel || '').trim() || (d.titel + ' – ' + klasse), erstellt: jetzt, geaendert: jetzt, dateitext: text, seiten: [],
      seitenZahl: d.seitenZahl, dateiname: d.dateiname, bauart: d.bauart, klasse: String(klasse || '').trim().slice(0, 60) };
    if (d.bom) k.bom = true; if (d.zeichensatz) k.zeichensatz = d.zeichensatz;   // kein dateiPfad: «Speichern» der Kopie schreibt nie in die Originaldatei
    return LW.ablage.speichern(O().persistent(k)).then(function () { return k; });
  };
  B.def('dokument.klassenkopie', immer, function () {
    var d = O().offen();
    return B.formular('Kopie für neue Klasse', [{ name: 'klasse', label: 'Klasse', wert: '' }, { name: 'titel', label: 'Titel der Kopie (leer = Titel – Klasse)', wert: '' }, { name: 'laden', label: 'Kopie zusätzlich als HTML-Datei herunterladen', art: 'check', wert: false }], 'Kopie anlegen').then(function (r) {
      if (!r) return false;
      if (!String(r.klasse || '').trim()) { toast('Bitte eine Klasse angeben.'); return false; }
      return D.klassenkopie(r.klasse, r.titel).then(function (k) {
        toast('Kopie «' + k.titel + '» liegt in der Bibliothek. Diese HTML bleibt offen und unverändert.', 'ok');
        if (r.laden) return LW.herunterladen(dateiName(k.titel, '.html'), htmlBlob(O().quelle(), d)).then(function () { return true; });
        return true;
      }, function (e) { if (ui.fehler) ui.fehler('Die Kopie liess sich nicht anlegen', e); return false; });
    });
  });

  /* =========== 3./4. import.docx, import.pptx: Inhalt nach der gewählten Stelle bzw. Seite ins Original =========== */
  var VERBOTEN = 'script,iframe,object,embed,frame,frameset,base,meta,link,noscript,template,form';
  function saeubere(wurzel) {   // DOM-Teil: Skripte, Ereignis-Attribute und javascript:-Adressen weg
    var weg = 0;
    Array.prototype.slice.call(wurzel.querySelectorAll(VERBOTEN)).forEach(function (x) { x.parentNode.removeChild(x); weg++; });
    Array.prototype.forEach.call(wurzel.querySelectorAll('*'), function (x) {
      Array.prototype.slice.call(x.attributes).forEach(function (at) {
        var v = String(at.value).replace(/[\u0000-\u001f]/g, '').trim();
        if (/^on/i.test(at.name) || /^(javascript|vbscript):/i.test(v) || /^data:\s*text\/html/i.test(v)) { x.removeAttribute(at.name); weg++; }
      });
    });
    return weg;
  }
  function serialisiere(knotenListe) { var box = document.createElement('div'); knotenListe.forEach(function (k) { box.appendChild(k); }); saeubere(box); return box.innerHTML; }
  function zielStelle() {   // -> { q, wo } : nach dem gewählten Element / nach dem Absatz der Schreibmarke; sonst nach der letzten Seite
    var a = O().analyse(), q = wahlQ() || (B.sel && B.sel.q && !B.sel.grund ? (R.vonTag(a, B.sel.q, R.BLOCK) || B.sel.q) : 0);
    if (q) return { q: q, wo: 'nach' };
    var s = R.seiten(a); if (s.length) return { q: s[s.length - 1], wo: 'ende' };
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') return { q: i + 1, wo: 'ende' };
    return null;
  }
  function seitenStelle() { var a = O().analyse(), s = R.seiten(a), p = gewaehlteSeiten()[0]; if (p) return { q: p, wo: 'nach' }; if (s.length) return { q: s[s.length - 1], wo: 'nach' }; return zielStelle(); }
  function einsetzenAn(titel, html, stelle, css) {
    if (!stelle) { toast('Die Datei hat keinen Ort zum Einfügen (kein <body>).'); return false; }
    var a = O().analyse();
    var p = LW.hoEinfuegen && LW.hoEinfuegen.pruefeHtml ? LW.hoEinfuegen.pruefeHtml(html) : { ok: true };
    if (p && p.ok === false && !p.nurAktiv) { toast((p.fehler && p.fehler[0]) || 'Dieses HTML geht nicht.'); return false; }
    function los() {
      a = O().analyse();
      var src = Q().fuegeEin(a, stelle.q, B.mitMarke(html), stelle.wo); if (R.istFehler(src)) return schreibe(titel, src);
      if (css) { src = R.stilBlockMit(Q().analysiere(src), css.art, css.text); if (R.istFehler(src)) return schreibe(titel, src); }
      return O().aendere(titel, src, { umbruch: true });
    }
    if (p && p.nurAktiv) return LW.hoEinfuegen.freigabe(p).then(function (ja) { return ja ? los() : false; });   // Nr. 56 (Weg A)
    return los();
  }
  D.docxHtml = function (bytes) {
    return LW.ladeSkript('lib/mammoth.browser.min.js').then(function () {
      var ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      return window.mammoth.convertToHtml({ arrayBuffer: ab }, { convertImage: window.mammoth.images.imgElement(function (bild) { return bild.read('base64').then(function (b64) { return { src: 'data:' + (bild.contentType || 'image/png') + ';base64,' + b64 }; }); }) });
    }).then(function (res) {
      var d = new DOMParser().parseFromString('<!DOCTYPE html><html><body>' + res.value + '</body></html>', 'text/html');
      var kinder = Array.prototype.slice.call(d.body.childNodes), bilder = d.body.querySelectorAll('img').length, elemente = d.body.querySelectorAll('*').length;
      return { html: serialisiere(kinder), meldungen: (res.messages || []).length, elemente: elemente, bilder: bilder };
    });
  };
  function docxImport() {
    return waehleDatei('.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document').then(function (f) {
      if (!f) return false;
      if (f.size > 40 * 1024 * 1024) { toast('Die Datei ist zu gross (über 40 MB).'); return false; }
      return f.arrayBuffer().then(function (ab) { var u = new Uint8Array(ab); if (u[0] !== 0x50 || u[1] !== 0x4B) throw new Error('Das ist keine Word-Datei (.docx).'); return D.docxHtml(u); }).then(function (r) {
        if (!r.html.trim()) { toast('In der Word-Datei steht nichts, was sich übernehmen lässt.'); return false; }
        var ok = einsetzenAn('Word-Datei einfügen: ' + f.name, '<div data-lw-import="docx">' + r.html + '</div>', zielStelle());
        if (ok) toast('Word-Datei «' + f.name + '» eingefügt (' + r.bilder + ' Bilder). Ein Schritt; Rückgängig nimmt alles weg.' + (r.meldungen ? ' ' + r.meldungen + ' Hinweise von mammoth (Formate vereinfacht).' : ''), 'ok');
        D.letzterImport = { art: 'docx', name: f.name, bilder: r.bilder, ok: !!ok };
        return ok;
      }, function (e) { toast('Die Word-Datei liess sich nicht lesen: ' + ((e && e.message) || 'unbekannt') + '. Es wurde nichts verändert.', 'fehler'); return false; });
    });
  }
  B.def('import.docx', immer, docxImport);
  function pt(v) { return Math.round((+v || 0) * 100) / 100 + 'pt'; }
  D.pptxHtml = function (bytes) {
    return LW.ladeSkript('lib/jszip.min.js').then(function () { return LW.ladeSkript('lib/pptxtojson.umd.js'); }).then(function () {
      var ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      return window.pptxtojson.parse(ab);
    }).then(function (j) {
      var W = (j.size && j.size.width) || 960, H = (j.size && j.size.height) || 540, nicht = {}, teile = [];
      (j.slides || []).forEach(function (s, i) {
        var box = document.createElement('div');
        box.setAttribute('data-lw-folie', String(i + 1));
        box.setAttribute('style', 'position:relative;width:' + pt(W) + ';height:' + pt(H) + ';max-width:100%;overflow:hidden;background:' + (s.fill && s.fill.type === 'color' && s.fill.value ? s.fill.value : '#fff') + ';box-sizing:border-box;break-inside:avoid;zoom:var(--lw-folie-zoom,0.5)');
        (function lege(liste, ziel) {
          (liste || []).forEach(function (e) {
            var x = document.createElement('div');
            x.setAttribute('style', 'position:absolute;left:' + pt(e.left) + ';top:' + pt(e.top) + ';width:' + pt(e.width) + ';height:' + pt(e.height) + (e.rotate ? ';transform:rotate(' + e.rotate + 'deg)' : '') + (e.fill && e.fill.type === 'color' && e.fill.value ? ';background:' + e.fill.value : ''));
            if (e.type === 'text' || e.type === 'shape') { x.innerHTML = e.content || ''; }
            else if (e.type === 'image' && /^data:image\//.test(e.base64 || e.src || '')) { var im = document.createElement('img'); im.setAttribute('src', e.base64 || e.src); im.setAttribute('alt', ''); im.setAttribute('style', 'width:100%;height:100%;object-fit:contain'); x.appendChild(im); }
            else if (e.type === 'table' && Array.isArray(e.data)) { var t = document.createElement('table'); t.setAttribute('style', 'width:100%;border-collapse:collapse'); e.data.forEach(function (z) { var tr = document.createElement('tr'); (z || []).forEach(function (c) { var td = document.createElement('td'); td.setAttribute('style', 'border:1px solid #999;padding:2pt'); td.innerHTML = (c && c.text) || ''; tr.appendChild(td); }); t.appendChild(tr); }); x.appendChild(t); }
            else if (e.type === 'group') { lege(e.elements, x); }
            else { nicht[e.type || '?'] = (nicht[e.type || '?'] || 0) + 1; return; }
            ziel.appendChild(x);
          });
        })(s.elements, box);
        teile.push(box);
      });
      return { html: serialisiere(teile), folien: teile.length, nicht: nicht, breite: W, hoehe: H };
    });
  };
  function pptxImport() {
    return waehleDatei('.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation').then(function (f) {
      if (!f) return false;
      if (f.size > 40 * 1024 * 1024) { toast('Die Datei ist zu gross (über 40 MB).'); return false; }
      return f.arrayBuffer().then(function (ab) { var u = new Uint8Array(ab); if (u[0] !== 0x50 || u[1] !== 0x4B) throw new Error('Das ist keine PowerPoint-Datei (.pptx).'); return D.pptxHtml(u); }).then(function (r) {
        if (!r.folien) { toast('In der PowerPoint-Datei steht keine Folie.'); return false; }
        /* Massstab: Folie auf die Breite des Satzspiegels (ca. 170 mm = 482 pt) */
        var zoom = Math.min(1, Math.round(482 / r.breite * 1000) / 1000);
        var html = '<div data-lw-import="pptx" style="--lw-folie-zoom:' + zoom + ';display:grid;gap:6mm">' + r.html + '</div>';
        var ok = einsetzenAn('PowerPoint-Datei einfügen: ' + f.name, html, zielStelle());
        var nicht = Object.keys(r.nicht).map(function (k) { return r.nicht[k] + '× ' + k; }).join(', ');
        if (ok) toast('PowerPoint «' + f.name + '»: ' + r.folien + ' Folien eingefügt.' + (nicht ? ' Nicht übernommen: ' + nicht + '.' : '') + ' Ein Schritt; Rückgängig nimmt alles weg.', 'ok');
        D.letzterImport = { art: 'pptx', name: f.name, folien: r.folien, nicht: r.nicht, ok: !!ok };
        return ok;
      }, function (e) { toast('Die PowerPoint-Datei liess sich nicht lesen: ' + ((e && e.message) || 'unbekannt') + '. Es wurde nichts verändert.', 'fehler'); return false; });
    });
  }
  B.def('import.pptx', immer, pptxImport);

  /* =========== 5. umfluss.ignorieren: position:absolute an der gemessenen Stelle (Text der Umgebung weicht nicht mehr aus) =========== */
  B.def('umfluss.ignorieren', wahlGrund, function () {
    var q = wahlQ(), a = O().analyse();
    if (D.umflussAn(a, q)) return schreibe('Text umfliessen ignorieren aus', D.umfluss(a, q, null), { umbruch: true });
    return messRahmen(O().quelle()).then(function (m) {
      var e = m.el(q); if (!e) { m.weg(); toast(TEXT.messung); return false; }
      var lage = lageVon(m, e); m.weg();
      return schreibe('Text umfliessen ignorieren', D.umfluss(O().analyse(), q, lage), { umbruch: true });
    }, function () { toast(TEXT.messung); return false; });
  }, { gedrueckt: function () { var q = wahlQ(); return !!(q && D.umflussAn(O().analyse(), q)); } });

  /* =========== 6. folien.layout, folien.layout-zuruecksetzen, panel:folien-layout =========== */
  function layoutAnwenden(id) { var a = O().analyse(), s = gewaehlteSeiten(); return schreibe('Layout «' + D.layoutName(id) + '»', D.layoutSetzen(a, s, id), { umbruch: true }); }
  function layoutDialog() {
    var dlg, a = O().analyse(), akt = gewaehlteSeiten().map(function (p) { return D.layoutVon(a, p); })[0];
    var knoepfe = D.LAYOUTS.map(function (l) {
      var k = ui.knopf((l[0] === akt ? '✓ ' : '') + l[1], 'ghost', function () { var ok = layoutAnwenden(l[0]); if (ok && dlg) dlg.schliessen(); });
      k.setAttribute('data-layout', l[0]); k.title = l[2];
      return el('div', { class: 'lw-ho-zeile' }, [k, el('span', { class: 'lw-text-leise', text: l[2] })]);
    });
    dlg = ui.dialog({ titel: 'Layout der Seite (' + gewaehlteSeiten().length + ' gewählt)', breite: 560, klasse: 'lw-dialog--ho-layout', inhalt: el('div', { class: 'lw-feldgruppe' }, [el('p', { class: 'lw-text-leise', text: 'Das Layout steht als data-lw-layout an der Seite; die Regel dazu in <style data-lw-stil="layouts">. «Zurücksetzen» nimmt beides weg.' })].concat(knoepfe)),
      knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  }
  B.def('folien.layout', seiteGrund, function (arg) { if (typeof arg === 'string' && D.layoutName(arg)) return layoutAnwenden(arg); return layoutDialog(); });
  B.def('folien.layout-zuruecksetzen', seiteGrund, function () { return schreibe('Layout zurücksetzen', D.layoutWeg(O().analyse(), gewaehlteSeiten()), { umbruch: true }); });
  B.def('panel:folien-layout', seiteGrund, function (arg) {
    if (typeof arg === 'string' && D.layoutName(arg)) return layoutAnwenden(arg);
    if (arg === '' || arg === 'keins') return B.fuehre('folien.layout-zuruecksetzen');
    var f = O().huelle() && O().huelle().querySelector('[data-ho="folien-layout"] select'); if (f) { f.focus(); return true; }
    return layoutDialog();
  });
  if (LW.hoPanel && LW.hoPanel.abschnitt) LW.hoPanel.abschnitt('folien-layout', function (a, q) {
    if (!q || !a) return null; var p = R.seiteVon(a, q); if (!p) return null;
    var akt = D.layoutVon(a, p) || '';
    var w = el('select', { class: 'lw-auswahl', 'aria-label': 'Layout der Seite' }, [['', 'Wie die Datei (kein Layout)']].concat(D.LAYOUTS.map(function (l) { return [l[0], l[1]]; })).map(function (x) { var o = el('option', { value: x[0], text: x[1] }); if (x[0] === akt) o.selected = true; return o; }));
    w.addEventListener('change', function () { B.fuehre('panel:folien-layout', w.value || 'keins'); });
    return el('section', { class: 'lw-ho-abschnitt', 'data-ho': 'folien-layout' }, [el('h3', { text: 'Layout der Seite' }), w]);
  });

  /* =========== 7. ansicht.lernende: Vorschau des Originals in der Fassung «Lernende» (35o Vorführung, ganze Datei) =========== */
  B.def('ansicht.lernende', function () { return B.schauStart ? true : 'Die Vorführung (35o) fehlt in dieser Fassung.'; }, function () {
    var s = B.schauLaeuft && B.schauLaeuft();
    if (s && s.modus === 'alle' && D.lernendeAn) { D.lernendeAn = false; return B.schauEnde(true); }
    D.lernendeAn = true;
    var ok = B.schauStart({ modus: 'alle', fassung: 'lernende' });
    if (ok) toast('Vorschau Lernende: die ganze Datei ohne Lösungen und Lehrteile (data-lw-fassung). Esc schliesst.', 'hinweis');
    return ok;
  }, { gedrueckt: function () { var s = B.schauLaeuft && B.schauLaeuft(); return !!(s && s.modus === 'alle' && D.lernendeAn); } });

  /* =========== 8. ablage.migration-pruefen: Trockenlauf des Werkzeugs + Prüfung des offenen Originals (Stücke, Ablage = Stand) =========== */
  D.pruefeOriginal = function () {
    var d = O().offen(), quelle = O().quelle(), st = O().stuecke(quelle), z = [];
    z.push({ art: st.join('') === quelle ? 'ok' : 'fehler', text: 'Stücke für die Ablage ergeben die Quelle Byte für Byte (' + st.length + ' Stücke, ' + quelle.length + ' Zeichen).' });
    return LW.ablage.laden(d.id).then(function (gesp) {
      var t = O().textAus(gesp), ung = O().ungespeichert();
      z.push({ art: ung ? 'hinweis' : (t === quelle ? 'ok' : 'fehler'), text: ung ? 'Es gibt ungespeicherte Änderungen; die Ablage hat den Stand vom letzten Speichern (' + t.length + ' Zeichen).' : 'Ablage = offener Stand: ' + (t === quelle ? 'ja' : 'NEIN') });
      var mig = LW.migriere ? LW.migriere(JSON.parse(JSON.stringify(gesp))) : gesp;
      z.push({ art: O().textAus(mig) === t ? 'ok' : 'fehler', text: 'Umstellung (LW.migriere) lässt den Text der HTML gleich: ' + (O().textAus(mig) === t ? 'ja' : 'NEIN') + (mig.nurLesen ? ' (nur lesbar)' : '') });
      return z;
    }, function (e) { z.push({ art: 'fehler', text: 'Ablage nicht lesbar: ' + (e && e.message) }); return z; });
  };
  B.def('ablage.migration-pruefen', immer, function () {
    toast('Die Dokumente werden geprüft …');
    return D.pruefeOriginal().then(function (zo) {
      return (LW.migrationPruefen ? LW.migrationPruefen() : Promise.resolve(null)).then(function (r) {
        var z = [{ art: 'hinweis', text: 'Offenes Original «' + O().offen().titel + '»:' }].concat(zo);
        if (r) { var gut = r.zeilen.filter(function (x) { return x.ok; }).length; z.push({ art: gut === r.zeilen.length ? 'ok' : 'fehler', text: 'Ablage: ' + gut + ' von ' + r.zeilen.length + ' Dokumenten in Ordnung. Gespeichert wurde nichts (' + (r.geschrieben || 0) + ' Schreibvorgänge).' }); r.zeilen.filter(function (x) { return !x.ok; }).slice(0, 20).forEach(function (x) { z.push({ art: 'fehler', text: x.titel + ': ' + (x.abweichung || 'nur lesbar') }); }); }
        D.letztePruefung = { original: zo, ablage: r && { n: r.zeilen.length, ok: r.zeilen.filter(function (x) { return x.ok; }).length, geschrieben: r.geschrieben } };
        ui.bericht('Umstellung prüfen (nichts wird gespeichert)', z);
        return true;
      });
    });
  });

  /* =========== 9. seite.doppelseiten: Druckbogen-Ansicht (CSS-Raster) und gespiegelte Ränder =========== */
  function spiegelMessen() {
    return messRahmen(O().quelle()).then(function (m) {
      var a = O().analyse(), s = R.seiten(a), e = s.length ? m.el(s[0]) : null, r = null;
      if (e) { var cs = m.win.getComputedStyle(e); r = { links: cs.paddingLeft, rechts: cs.paddingRight }; }
      m.weg(); return r;
    });
  }
  function doppelseiten(an, spiegeln) {
    if (!an) return schreibe('Doppelseiten aus', D.doppelseiten(O().analyse(), false));
    return (spiegeln ? spiegelMessen() : Promise.resolve(null)).then(function (sp) {
      if (spiegeln && sp && sp.links === sp.rechts) toast('Linker und rechter Rand sind gleich (' + sp.links + '); Spiegeln ändert nichts.');
      return schreibe('Doppelseiten', D.doppelseiten(O().analyse(), true, spiegeln ? sp : null));
    }, function () { toast(TEXT.messung); return false; });
  }
  B.def('seite.doppelseiten', function () { return R.seiten(O().analyse()).length ? true : TEXT.keineSeiten; }, function (arg) {
    if (arg && typeof arg === 'object') return doppelseiten(arg.an !== false, !!arg.spiegeln);
    var an = D.doppelseitenAn(O().analyse());
    return B.formular('Doppelseiten (Druckbogen)', [{ name: 'an', label: 'Doppelseiten anzeigen (erste Seite rechts, dann je zwei nebeneinander)', art: 'check', wert: !an }, { name: 'spiegeln', label: 'Ränder spiegeln (gerade Seiten: links und rechts getauscht, auch im Druck)', art: 'check', wert: false }], 'Übernehmen').then(function (r) {
      if (!r) return false;
      if (!r.an && !an) { toast('Doppelseiten sind schon aus.'); return false; }
      return doppelseiten(!!r.an, !!r.spiegeln);
    });
  }, { gedrueckt: function () { return !!(O() && O().analyse() && D.doppelseitenAn(O().analyse())); } });

  /* =========== 10. rahmen.autofit-text: Text bei Überlauf verkleinern (gemessen im Hintergrund, Grösse fest in die HTML) =========== */
  function ueberlauf(e) { return e.scrollHeight - e.clientHeight > 1 || e.scrollWidth - e.clientWidth > 1; }
  D.autofitMessen = function (q) {   // -> { pt, vorher, ziel } | { fehler }
    return messRahmen(O().quelle()).then(function (m) {
      try {
        var e = m.el(q); if (!e) return fehl('messung');
        var a = O().analyse(), p = R.seiteVon(a, q), seite = p ? m.el(p) : null;
        var box = ueberlauf(e) ? e : (seite && ueberlauf(seite) ? seite : null);
        var vorher = px(m.win.getComputedStyle(e).fontSize) * 0.75;
        if (!box) return { pt: null, vorher: vorher };
        var lo = 4, hi = vorher, gut = null;
        for (var i = 0; i < 14 && hi - lo > 0.1; i++) { var mitte = (lo + hi) / 2; e.style.setProperty('font-size', mitte + 'pt', 'important'); if (ueberlauf(box)) hi = mitte; else { gut = mitte; lo = mitte; } }
        if (gut == null) { e.style.setProperty('font-size', '4pt', 'important'); if (!ueberlauf(box)) gut = 4; }
        return { pt: gut == null ? null : Math.floor(gut * 2) / 2, vorher: vorher, ziel: box === e ? 'element' : 'seite', passtNie: gut == null };
      } finally { m.weg(); }
    });
  };
  function autofitText() {
    var q = wahlQ(), a = O().analyse();
    return D.autofitMessen(q).then(function (r) {
      if (r.fehler) { toast(TEXT.messung); return false; }
      if (r.passtNie) { toast('Auch mit 4 pt passt der Text nicht hinein. Nichts geändert.'); return false; }
      if (r.pt == null) { toast('Der Text passt schon (kein Überlauf im Element oder in seiner Seite).'); return false; }
      var ok = schreibe('Text verkleinern, bis er passt (' + r.pt + ' pt)', D.autofitText(a, q, r.pt), { umbruch: true });
      if (ok) toast('Schrift auf ' + r.pt + ' pt verkleinert (vorher ' + Math.round(r.vorher * 10) / 10 + ' pt); gemessen ' + (r.ziel === 'seite' ? 'an der Seite' : 'am Element') + '. Ändert sich der Text, «Textanpassung» nochmals wählen.', 'ok');
      return ok;
    }, function () { toast(TEXT.messung); return false; });
  }
  B.def('rahmen.autofit-text', wahlGrund, function (arg) {
    var q = wahlQ(), a = O().analyse();
    if (arg === 'aus' || (arg == null && D.autofitTextAn(a, q))) return schreibe('Textanpassung aus', D.autofitText(a, q, null), { umbruch: true });
    return autofitText();
  }, { gedrueckt: function () { var q = wahlQ(); return !!(q && D.autofitTextAn(O().analyse(), q)); },
    oeffne: function (anker) { var q = wahlQ(), an = !!(q && D.autofitTextAn(O().analyse(), q));
      menuBei(anker, [{ text: (an ? '' : '✓ ') + 'Nicht anpassen', aktion: function () { if (an) B.fuehre('rahmen.autofit-text', 'aus'); else if (BEF('rahmen.autofit-aus')) B.fuehre('rahmen.autofit-aus'); } },
        { text: (an ? '✓ ' : '') + 'Text bei Überlauf verkleinern', aktion: function () { B.fuehre('rahmen.autofit-text', 'an'); } },
        { text: 'Form an Text anpassen', aktion: function () { B.fuehre('rahmen.autofit-form'); } }], 'Textanpassung'); } });
  function BEF(id) { return B.BEF[id]; }

  /* =========== 11.–13. projekt.speichern, projekt.speichern-v2, projekt.speichern-geschuetzt =========== */
  function projektText() { var d = O().offen(); return D.projektText(d, O().stuecke(O().quelle()).map(function (t) { return { ho: t }; })); }
  D.projektTextJetzt = projektText;
  B.def('projekt.speichern', immer, function () {
    var d = O().offen();
    return LW.herunterladen(dateiName(d.titel, '.lernwerk.json'), projektText()).then(function (ok) { if (ok !== false) toast('Projektdatei des Originals gespeichert (die HTML in Stücken, wie in der Ablage).', 'ok'); return ok !== false; });
  });
  /* Modell 2 = Werkzeug-Dokument (ältere Fassungen kennen kein HTML-Original): Nachbau über den HTML-Import (35o mitKopie), mit Bildern */
  B.def('projekt.speichern-v2', function () { return B.mitKopie ? true : 'Der Nachbau (35o) fehlt.'; }, function () {
    var d0 = O().offen(), fort = ui.fortschritt ? ui.fortschritt('Projektdatei Modell 2 wird erstellt …') : null;
    return B.mitKopie(function (d) {
      d.v = 2; d.id = LW.neueId('d');
      return LW.medien.alleVon(d).then(function (medien) { return LW.herunterladen(dateiName(d0.titel + ' (Modell 2)', '.lernwerk.json'), JSON.stringify({ format: 'lernwerkzeug', v: 2, doc: d, medien: medien })).then(function (ok) { return { ok: ok, seiten: d.seiten.length, bilder: Object.keys(medien).length }; }); });
    }).then(function (r) {
      if (fort) fort.weg();
      if (r.ok !== false) toast('Projektdatei Modell 2 gespeichert: Nachbau als Werkzeug-Dokument (' + r.seiten + ' Seiten, ' + r.bilder + ' Bilder). Lage, Farben und Schriften der HTML sind vereinfacht.', 'ok');
      D.letzteV2 = r; return r.ok !== false;
    }, function (e) { if (fort) fort.weg(); toast('Die Projektdatei Modell 2 liess sich nicht erstellen: ' + ((e && e.message) || 'unbekannt') + '.', 'fehler'); return false; });
  });
  function kennwortDialog(titel, zweimal) {
    return new Promise(function (ok) {
      var k1 = el('input', { class: 'lw-eingabe', type: 'password', 'data-feld': 'kennwort', autocomplete: 'new-password' }), k2 = el('input', { class: 'lw-eingabe', type: 'password', 'data-feld': 'kennwort2', autocomplete: 'new-password' }), fertig = false;
      var f = el('p', { class: 'lw-fehlertext', role: 'alert', hidden: '' });
      ui.dialog({ titel: titel, breite: 480, eingabe: true, inhalt: el('div', { class: 'lw-feldgruppe' }, [el('label', { class: 'lw-feld' }, [el('span', { text: 'Kennwort' }), k1])].concat(zweimal ? [el('label', { class: 'lw-feld' }, [el('span', { text: 'Kennwort wiederholen' }), k2]), el('p', { class: 'lw-hinweis', text: 'Vergisst du das Kennwort, ist die Datei verloren.' })] : []).concat([f])),
        knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Weiter', art: 'haupt', id: 'ok', aktion: function () {
          if (!k1.value) { f.textContent = 'Gib ein Kennwort ein.'; f.hidden = false; return false; }
          if (zweimal && k1.value !== k2.value) { f.textContent = 'Die beiden Kennwörter sind nicht gleich.'; f.hidden = false; return false; }
          fertig = true; ok(k1.value); return true; } }], beimSchliessen: function () { if (!fertig) ok(null); } });
    });
  }
  B.def('projekt.speichern-geschuetzt', function () { return LW.projektVerschluesseln ? true : 'Die Verschlüsselung (34) fehlt.'; }, function () {
    var d = O().offen();
    return kennwortDialog('Projektdatei des Originals mit Kennwort verschlüsseln', true).then(function (k) {
      if (!k) return false;
      return LW.projektVerschluesseln(projektText(), k).then(function (t) { return LW.herunterladen(dateiName(d.titel, '.lernwerk.json'), t); }).then(function (ok) { if (ok !== false) toast('Verschlüsselte Projektdatei gespeichert.', 'ok'); return ok !== false; },
        function (e) { toast((e && e.message) || 'Verschlüsseln ging nicht.', 'fehler'); return false; });
    });
  });

  /* =========== 14. projekt.laden: Original-Projektdatei -> Inhalt ins offene Original (ein Schritt); Werkzeug-Projektdatei -> neues Dokument in der Bibliothek =========== */
  D.projektUebernehmen = function (text) {
    var r = D.projektLies(text);
    if (r.fehler) { toast('Das ist keine Projektdatei des Basic Skills Studio. Es wurde nichts verändert.', 'fehler'); return Promise.resolve(false); }
    if (r.art === 'htmloriginal') {
      if (r.text === O().quelle()) { toast('Die Projektdatei hat denselben Stand wie das offene Original.'); return Promise.resolve(false); }
      return Promise.resolve(O().aendere('Projektdatei übernehmen: ' + (r.doc.titel || ''), r.text, { umbruch: false }));
    }
    if (!LW.projektPruefen || !LW.projektMedienAblegen) { toast('Werkzeug-Projektdateien lassen sich hier nicht lesen (34 fehlt).'); return Promise.resolve(false); }
    var doc; try { doc = LW.projektPruefen(text); } catch (e) { toast(((e && e.message) || 'Die Projektdatei ist beschädigt.') + ' Es wurde nichts verändert.', 'fehler'); return Promise.resolve(false); }
    return LW.projektMedienAblegen(doc).then(function () { return LW.ablage.speichern(doc); }).then(function () { toast('Die Projektdatei enthält ein Werkzeug-Dokument. Es liegt jetzt als «' + doc.titel + '» in der Bibliothek; das Original bleibt offen und unverändert.', 'ok'); D.letzteUebernahme = doc.id; return true; });
  };
  B.def('projekt.laden', immer, function () {
    return waehleDatei('.json,.lernwerk.json,application/json').then(function (f) {
      if (!f) return false;
      if (f.size > 54 * 1024 * 1024) { toast('Die Datei ist zu gross.'); return false; }
      return f.text().then(function (text) {
        if (LW.projektIstGeschuetzt && LW.projektIstGeschuetzt(text)) return kennwortDialog('Kennwort der Projektdatei', false).then(function (k) { return k ? LW.projektEntschluesseln(text, k) : null; });
        return text;
      }).then(function (text) { return text == null ? false : D.projektUebernehmen(text); }, function (e) { toast(((e && e.message) || 'Die Datei liess sich nicht lesen.') + ' Es wurde nichts verändert.', 'fehler'); return false; });
    });
  });

  /* =========== 15. ablage.sicherung-datei: gespeicherter Stand des Originals (Ablage) als HTML-Datei; Sicherung vor einer Umstellung, falls es sie gibt =========== */
  B.def('ablage.sicherung-datei', immer, function () {
    var d = O().offen();
    return LW.ablage.neuesteSicherung(d.id).then(function (f) {
      if (f) return fassungText(f.fid).then(function (t) { return LW.herunterladen(dateiName(d.titel + ' (vor Umstellung)', '.html'), htmlBlob(t, d)); });
      return LW.ablage.laden(d.id).then(function (gesp) { return LW.herunterladen(dateiName(d.titel + ' (Sicherung)', '.html'), htmlBlob(O().textAus(gesp), d)); });
    }).then(function (ok) { if (ok !== false) toast('Sicherung als HTML-Datei gespeichert (Stand vom letzten Speichern in der Ablage).', 'ok'); return ok !== false; }, function (e) { toast('Die Sicherung liess sich nicht lesen: ' + ((e && e.message) || '') , 'fehler'); return false; });
  });

  /* =========== 16. serie.zeigen: Seriendruck aus einer Liste (CSV/Tabulator) -> neue HTML mit den Seiten je Zeile =========== */
  function serieDialog() {
    var d = O().offen(), ph = D.platzhalter(O().quelle()), dlg;
    var feld = el('textarea', { class: 'lw-eingabe', rows: '7', 'data-feld': 'liste', placeholder: 'Name;Klasse\nAnna;FaBe 24b\nBen;FaBe 24b' });
    var info = el('p', { class: 'lw-text-leise', 'data-ho': 'serie-info', text: ph.length ? 'Platzhalter in der HTML: ' + ph.map(function (x) { return '«' + x + '»'; }).join(', ') : 'Noch keine Platzhalter in der HTML. Schreibe «Spaltenname» in den Text oder füge ihn unten ein.' });
    function liste() { if (!LW.serie || !LW.serie.liste) throw new Error('Seriendruck (37) fehlt.'); return LW.serie.liste(feld.value); }
    var datei = ui.knopf('Liste aus Datei …', 'ghost', function () { waehleDatei('.csv,.txt,.tsv,text/csv,text/plain').then(function (f) { if (f) f.text().then(function (t) { feld.value = t; }); }); });
    var einf = ui.knopf('Platzhalter an der Schreibmarke einfügen …', 'ghost', function () {
      var s; try { s = liste(); } catch (e) { toast('Zuerst eine Liste mit Kopfzeile eingeben: ' + e.message); return; }
      menuBei(einf, s.spalten.map(function (n) { return { text: '«' + n + '»', aktion: function () { if (dlg) dlg.schliessen(); D.platzhalterEinfuegen(n); } }; }), 'Platzhalter');
    });
    function erzeuge(wie) {
      var s; try { s = liste(); } catch (e) { toast('Die Liste geht nicht: ' + e.message); return false; }
      var r = D.serie(O().analyse(), s); if (r.fehler) { toast(TEXT[r.fehler] || 'Das ging nicht.'); return false; }
      if (!r.ersetzt) { toast('Kein Platzhalter der HTML passt zu einer Spalte der Liste (' + s.spalten.join(', ') + ').'); return false; }
      D.letzteSerie = { zeilen: r.zeilen, ersetzt: r.ersetzt, unbekannt: r.unbekannt };
      var titel = d.titel + ' – Serie (' + r.zeilen + ')';
      var p = wie === 'ablage' ? D.alsNeuesOriginal(titel, r.text) : LW.herunterladen(dateiName(titel, '.html'), htmlBlob(r.text, d));
      return p.then(function () { toast('Serie: ' + r.zeilen + ' Fassungen, ' + r.ersetzt + ' Platzhalter ersetzt' + (r.unbekannt.length ? '; ohne Spalte: ' + r.unbekannt.join(', ') : '') + (wie === 'ablage' ? '. Liegt in der Bibliothek.' : '.') + ' Das Original bleibt unverändert.', 'ok'); return true; });
    }
    dlg = ui.dialog({ titel: 'Seriendruck (Original)', breite: 600, klasse: 'lw-dialog--ho-serie', eingabe: true, inhalt: el('div', { class: 'lw-feldgruppe' }, [info,
      el('label', { class: 'lw-feld' }, [el('span', { text: 'Liste (erste Zeile = Spaltennamen; Trennzeichen Tabulator, Semikolon oder Komma)' }), feld]), el('div', { class: 'lw-ho-zeile' }, [datei, einf]),
      el('p', { class: 'lw-text-leise', text: 'Je Zeile der Liste entstehen alle Seiten der HTML noch einmal, mit ersetzten Platzhaltern. Das Ergebnis ist eine neue HTML; das Original bleibt, wie es ist.' })]),
      knoepfe: [{ text: 'Schliessen', art: 'ghost' }, { text: 'Als neues Dokument', art: 'ghost', id: 'serie-ablage', aktion: function () { return erzeuge('ablage'); } }, { text: 'Serie herunterladen', art: 'haupt', id: 'serie-laden', aktion: function () { return erzeuge('laden'); } }] });
    return true;
  }
  D.platzhalterEinfuegen = function (name) {
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      if (!m || !m.q || m.i0 == null || m.grund || R.pruefeAuswahl(a, m)) { toast('Zuerst die Schreibmarke in den Text setzen.'); return false; }
      return schreibe('Platzhalter «' + name + '»', R.htmlAnStelle(a, m, escT('«' + name + '»')));
    });
  };
  D.alsNeuesOriginal = function (titel, text) {
    var d = O().offen(), jetzt = LW.jetzt();
    var k = { v: 2, id: LW.neueId('d'), art: 'htmloriginal', titel: titel, erstellt: jetzt, geaendert: jetzt, dateitext: text, seiten: [], seitenZahl: d.seitenZahl, dateiname: dateiName(titel, '.html'), bauart: d.bauart };
    if (d.bom) k.bom = true; if (d.zeichensatz) k.zeichensatz = d.zeichensatz;
    return LW.ablage.speichern(O().persistent(k)).then(function () { D.letztesNeues = k.id; return k; });
  };
  B.def('serie.zeigen', function () { return R.seiten(O().analyse()).length ? true : TEXT.keineSeiten; }, serieDialog);

  /* =========== 17. import.html: andere HTML-Datei nach der gewählten Seite einfügen; ihre Stilregeln gelten nur dort (@scope) =========== */
  D.htmlTeile = function (text, k) {   // -> { html, css, weg }
    var d = new DOMParser().parseFromString(String(text), 'text/html');
    var css = Array.prototype.map.call(d.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n');
    Array.prototype.slice.call(d.querySelectorAll('style')).forEach(function (s) { s.parentNode.removeChild(s); });
    var links = d.querySelectorAll('link[rel~="stylesheet"]').length;
    var weg = saeubere(d.body);
    var sc = D.scopeCss(css, k);
    var bodyStil = d.body.getAttribute('style'), bodyKlasse = d.body.getAttribute('class');
    var box = document.createElement('div'); box.setAttribute('data-lw-import', k); if (bodyKlasse) box.setAttribute('class', bodyKlasse); if (bodyStil) box.setAttribute('style', bodyStil);
    Array.prototype.slice.call(d.body.childNodes).forEach(function (n) { box.appendChild(n); });
    return { html: box.outerHTML, css: sc.css, weg: weg, regelnWeg: sc.weg, links: links, seiten: box.querySelectorAll('section.page,div.page,article.page').length };
  };
  B.def('import.html', immer, function () {
    return waehleDatei('.html,.htm,text/html').then(function (f) {
      if (!f) return false;
      if (f.size > 40 * 1024 * 1024) { toast('Die Datei ist zu gross (über 40 MB).'); return false; }
      return f.text().then(function (t) {
        var k = 'h' + Date.now().toString(36);
        var r = D.htmlTeile(t, k);
        var ok = einsetzenAn('HTML-Dossier einfügen: ' + f.name, r.html, seitenStelle(), r.css.trim() ? { art: 'import-' + k, text: r.css } : null);
        if (ok) toast('«' + f.name + '» eingefügt' + (r.seiten ? ' (' + r.seiten + ' Seiten)' : '') + '. Ihre Stilregeln gelten nur dort (@scope).' + (r.weg ? ' ' + r.weg + ' Skripte/Ereignisse weggelassen.' : '') + (r.links ? ' ' + r.links + ' externe Stildateien nicht übernommen.' : '') + (r.regelnWeg ? ' ' + r.regelnWeg + ' @page/@import-Regeln weggelassen.' : ''), 'ok');
        D.letzterImport = { art: 'html', name: f.name, seiten: r.seiten, weg: r.weg, ok: !!ok };
        return ok;
      });
    });
  });

  /* =========== 18. verzeichnis.kuerzel: Kürzel an der Überschrift (data-lw-kuerzel), Verzeichnis nimmt es =========== */
  function ueberschriftQ() { var a = O().analyse(), q = wahlQ() || (B.sel && B.sel.q && !B.sel.grund ? B.sel.q : 0); return q ? R.vonTag(a, q, ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) : 0; }
  B.def('verzeichnis.kuerzel', function () { return ueberschriftQ() ? true : TEXT.ueberschrift; }, function (arg) {
    var q = ueberschriftQ(), a = O().analyse();
    var weiter = typeof arg === 'string' ? Promise.resolve(arg) : ui.eingabe('Kürzel für das Verzeichnis', 'Kurzer Text, der im Inhaltsverzeichnis statt der Überschrift steht (leer = keins)', D.kuerzelVon(a, q) || '', 'Übernehmen');
    return weiter.then(function (v) {
      if (v === null || v === undefined) return false;
      return schreibe(String(v).trim() ? 'Kürzel für das Verzeichnis' : 'Kürzel entfernen', D.kuerzel(O().analyse(), q, String(v).trim() || null));
    });
  });
})();
