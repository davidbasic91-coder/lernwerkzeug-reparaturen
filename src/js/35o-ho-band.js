/* == 35o-ho-band.js: Das Band (Start, Einfügen, Entwurf, Layout, Referenzen, Überprüfen, Ansicht) im Modus «Original bearbeiten» (nacht-band) ==
   Jede Funktion schreibt eine kleine, saubere Änderung in die HTML-Quelle (LW.hoOriginal.aendere: genau ein Schritt im Verlauf; Rückgängig
   stellt die Quelle Byte für Byte her, 35d mit Q.patch/Q.wendePatch). Nichts wird im Werkzeug-Modell nachgebaut: Quelle ist die Datei.

   Aufbau
   · LW.hoBand.rein.*  reine Logik (kein DOM): (analyse, …) -> neue Quelle | { fehler }. Getestet in material-bau/werkzeug/test-ho-band.js.
   · Band: #lw-band wandert beim Öffnen in die Hülle (.lw-ho, vor den Körper) und beim Schliessen zurück. LW.befehlAktiv/LW.fuehreAus werden
     (nur solange der Modus offen ist) für die Befehle des Bands umgeleitet: jede Kennung ist entweder gebaut (BEF) oder trägt einen Grund
     (GRUND). Kein Knopf bleibt ohne Antwort. Haken in 14d (// nacht-band): ausloesen (klick), aktualisiere (grund, gedrueckt), zahl.
   · Eigener Kontextreiter «Element» (Objekt gewählt): Grösse, Hintergrund, Rahmen, Abstände, Anordnen, Drehen, freies Verschieben, Tabelle.
   · Vorschläge, die David umstellen kann (B.vorschlag, B.setzeVorschlag; Bericht n3-band.md):
       fettTag 'mehrheit' | 'b' | 'strong' (ebenso kursiv/durch), markierung false (true: neue Elemente tragen data-lw-band=""),
       kommentar 'attribut' (data-lw-kommentar) | 'html-kommentar', master 'stilregel' (gemeinsame CSS-Regel der Seiten).
   · Kennzeichen in der Datei (Davids Ja 03.12.2026): Präfix data-lw-…, unsichtbar, nur vom Werkzeug ausgewertet:
       data-lw-kommentar, data-lw-gruppe, data-lw-ebene, data-lw-gesperrt, data-lw-nicht-drucken, data-lw-stichwort, data-lw-fassung, data-lw-notiz. */
(function () {
  'use strict';
  var LW = window.LW;
  var B = LW.hoBand = {};
  var R = B.rein = {};
  function Q() { return LW.hoQuelle; }

  /* =====================================================================================
     Teil 1: reine Logik
     ===================================================================================== */
  var OHNE_TEXT = { script: 1, style: 1, template: 1 };   // gleiche Regel wie 35b/35c
  var BLOCK = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'dt', 'dd', 'blockquote', 'pre', 'figcaption', 'caption', 'td', 'th', 'div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav', 'figure', 'address', 'details', 'summary'];
  var ABSATZ = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'dt', 'dd', 'blockquote', 'pre', 'figcaption', 'caption', 'td', 'th', 'div'];
  R.BLOCK = BLOCK;
  /* Formate über die Auswahl: erste Kennung = Vorschlag, wenn die Datei noch keins hat; alle = «gleich» (schon formatiert) */
  var INLINE = { fett: ['b', 'strong'], kursiv: ['i', 'em'], unterstrichen: ['u'], durchgestrichen: ['s', 'del', 'strike'], tief: ['sub'], hoch: ['sup'], marker: ['mark'] };
  R.INLINE = INLINE;
  var FORMAT_WEG = ['b', 'strong', 'i', 'em', 'u', 's', 'del', 'strike', 'sub', 'sup', 'mark', 'font', 'big', 'small', 'tt'];

  function kinder(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  R.attr = function (a, q, name) { return attr(knoten(a, q), name); };
  function textliste(n, aus) {
    if (OHNE_TEXT[n.tagName]) return aus;
    kinder(n).forEach(function (k) { if (k.nodeName === '#text') aus.push(k); else if (k.tagName) textliste(k, aus); });
    return aus;
  }
  function mitSrc(a, src) { return { src: src, doc: a.doc, el: a.el, zeilenende: a.zeilenende }; }
  function fehl(f) { return { fehler: f }; }
  function istFehler(x) { return !!x && typeof x === 'object' && !!x.fehler; }
  R.istFehler = istFehler;
  function absteigend(a, qs) {   // eindeutig, nach Startstelle absteigend (spätere Stellen zuerst ändern, frühere bleiben gültig)
    var g = {};
    return qs.filter(function (q) { if (!knoten(a, q) || g[q]) return false; g[q] = 1; return true; })
      .sort(function (x, y) { return ort(knoten(a, y)).startOffset - ort(knoten(a, x)).startOffset; });
  }
  function vorfahr(a, q, p) { for (var n = knoten(a, q).parentNode; n; n = n.parentNode) if (n === knoten(a, p)) return true; return false; }
  function ohneVerschachtelte(a, qs) { return qs.filter(function (q) { return !qs.some(function (p) { return p !== q && vorfahr(a, q, p); }); }); }
  R.ohneVerschachtelte = ohneVerschachtelte;
  function elternQ(a, q) { for (var n = knoten(a, q).parentNode; n; n = n.parentNode) if (n.lwQ && ort(n) && ort(n).startTag && a.el[n.lwQ - 1] === n) return n.lwQ; return 0; }
  R.elternQ = elternQ;
  function geschwister(a, q) {
    var p = knoten(a, q).parentNode;
    return kinder(p).filter(function (k) { return k.tagName && k.lwQ && ort(k) && ort(k).startTag && a.el[k.lwQ - 1] === k; }).map(function (k) { return k.lwQ; });
  }
  R.geschwister = geschwister;
  function vonTag(a, q, tags) { var m = {}; tags.forEach(function (t) { m[t] = 1; }); for (var n = knoten(a, q); n && n.tagName; n = n.parentNode) if (m[n.tagName] && n.lwQ && a.el[n.lwQ - 1] === n) return n.lwQ; return 0; }
  R.vonTag = vonTag;

  /* ---------- Auswahl prüfen (K1) und umrechnen ---------- */
  /* m = Auswahl der Brücke. Fehler: keine (nichts markiert), kopie (Element mehrfach), skript (Text nicht aus der Datei) */
  R.pruefeAuswahl = function (a, m) {
    if (!m || !m.q) return fehl('keine');
    if (m.grund === 'kopie') return fehl('kopie');
    if (m.grund || m.i0 == null) return fehl('keine');
    if (!knoten(a, m.q)) return fehl('ort');
    var tk = Q().textknoten(a, m.q);
    if (tk.length !== m.anzahl) return fehl('skript');
    for (var k = m.i0; k <= m.i1; k++) if (!tk[k] || tk[k].s == null || tk[k].wert !== m.texte[k - m.i0]) return fehl('skript');
    return null;
  };
  /* Schreibmarke ohne Markierung: das Wort an der Stelle (wie Word) */
  var WORTZ = /[0-9A-Za-zÀ-ÖØ-öø-ÿĀ-ſ_'’\-]/;
  R.wort = function (a, m) {
    if (!m.stelle) return m;
    var t = Q().textknoten(a, m.q)[m.i0], w = t ? t.wert : '', s = m.o0, e = m.o0;
    while (s > 0 && WORTZ.test(w.charAt(s - 1))) s--;
    while (e < w.length && WORTZ.test(w.charAt(e))) e++;
    if (e <= s) return fehl('keine');
    var n = {}; Object.keys(m).forEach(function (k) { n[k] = m[k]; });
    n.o0 = s; n.o1 = e; n.stelle = false; n.texte = [w];
    return n;
  };
  /* Zeichen-Offset im ganzen Text von q <-> (i, o); ende: an einer Knotengrenze zum vorderen Knoten */
  R.zuZeichen = function (a, q, i, o) { var tk = Q().textknoten(a, q), c = 0; for (var k = 0; k < i; k++) c += tk[k].wert.length; return c + o; };
  R.ausZeichen = function (a, q, c, ende) {
    var tk = Q().textknoten(a, q), p = 0;
    for (var k = 0; k < tk.length; k++) {
      var l = tk[k].wert.length;
      if (ende ? c <= p + l : c < p + l) return { i: k, o: c - p };
      p += l;
    }
    return tk.length ? { i: tk.length - 1, o: tk[tk.length - 1].wert.length } : null;
  };
  function bereichNeu(a, q, c0, c1) { var s = R.ausZeichen(a, q, c0, false), e = R.ausZeichen(a, q, c1, true); return s && e ? { q: q, i0: s.i, o0: s.o, i1: e.i, o1: e.o } : null; }

  /* ---------- Zeichenformate (Hülle) ---------- */
  function zaehleTags(a) { var z = {}; a.el.forEach(function (n) { z[n.tagName] = (z[n.tagName] || 0) + 1; }); return z; }
  /* Vorschlag Tag: 'mehrheit' = das in der Datei häufigere der Kennungen, sonst die erste; oder fest (z. B. 'strong') */
  R.tagFuer = function (a, art, wahl) {
    var tags = INLINE[art];
    if (wahl && wahl !== 'mehrheit' && tags.indexOf(wahl) >= 0) return wahl;
    var z = zaehleTags(a), best = tags[0];
    tags.forEach(function (t) { if ((z[t] || 0) > (z[best] || 0)) best = t; });
    return best;
  };
  R.formatiere = function (a, m, art, wahl) {
    var tags = INLINE[art]; if (!tags) return fehl('art');
    var h = Q().hatHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, tags);
    if (h === null) return fehl('bereich');
    if (h === true) return Q().entferneHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, tags);
    var gegen = art === 'tief' ? ['sup'] : art === 'hoch' ? ['sub'] : null;   // hoch und tief schliessen sich aus
    if (gegen && Q().hatHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, gegen) === true) {
      var c0 = R.zuZeichen(a, m.q, m.i0, m.o0), c1 = R.zuZeichen(a, m.q, m.i1, m.o1);
      var s1 = Q().entferneHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, gegen); if (istFehler(s1)) return s1;
      var a1 = Q().analysiere(s1), m1 = bereichNeu(a1, m.q, c0, c1);
      return Q().umschliesse(a1, m.q, m1.i0, m1.o0, m1.i1, m1.o1, tags[0], { gleich: tags });
    }
    return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, R.tagFuer(a, art, wahl), { gleich: tags });
  };
  R.hat = function (a, m, art) { return Q().hatHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, INLINE[art]) === true; };
  /* Mehrere Hüllen nacheinander (Format übertragen, Format löschen): Auswahl über Zeichen-Offsets nachführen, ein Ergebnis */
  R.kette = function (a, m, schritte) {
    var c0 = R.zuZeichen(a, m.q, m.i0, m.o0), c1 = R.zuZeichen(a, m.q, m.i1, m.o1), src = a.src, ak = a;
    for (var k = 0; k < schritte.length; k++) {
      var mm = bereichNeu(ak, m.q, c0, c1); if (!mm) return fehl('bereich');
      var r = schritte[k](ak, mm);
      if (istFehler(r)) return r;
      if (r !== src) { src = r; ak = Q().analysiere(src); if (!knoten(ak, m.q) || knoten(ak, m.q).tagName !== knoten(a, m.q).tagName) return fehl('aufbau'); }
    }
    return src;
  };
  R.formatWeg = function (a, m) {
    var st = FORMAT_WEG.map(function (t) { return function (ak, mm) { return Q().hatHuelle(ak, mm.q, mm.i0, mm.o0, mm.i1, mm.o1, [t]) === false && !teilweise(ak, mm, t) ? ak.src : Q().entferneHuelle(ak, mm.q, mm.i0, mm.o0, mm.i1, mm.o1, [t]); }; });
    st.push(function (ak, mm) { return stilSpanWeg(ak, mm); });
    return R.kette(a, m, st);
  };
  function teilweise(a, m, tag) {   // irgendein Stück der Auswahl in tag?
    var tl = textliste(knoten(a, m.q), []);
    for (var k = m.i0; k <= m.i1; k++) for (var n = tl[k].parentNode; n && n !== knoten(a, m.q).parentNode; n = n.parentNode) if (n.tagName === tag) return true;
    return false;
  }
  function stilSpanWeg(a, m) {   // <span> nur mit style (ohne Klasse/Kennung), ganz in der Auswahl: Hülle weg
    var tl = textliste(knoten(a, m.q), []), weg = [], g = {};
    for (var k = m.i0; k <= m.i1; k++) {
      var sp = tl[k].parentNode;
      if (!sp || sp.tagName !== 'span' || g[ort(sp) && ort(sp).startOffset] || !ort(sp) || !ort(sp).endTag) continue;
      if ((sp.attrs || []).some(function (x) { return x.name !== 'style'; })) continue;
      var eigene = textliste(sp, []), i0 = tl.indexOf(eigene[0]), i1 = tl.indexOf(eigene[eigene.length - 1]);
      if (i0 < m.i0 || i1 > m.i1 || (i0 === m.i0 && m.o0 > 0) || (i1 === m.i1 && m.o1 < tl[i1].value.length)) continue;
      g[ort(sp).startOffset] = 1; weg.push(sp);
    }
    if (!weg.length) return a.src;
    var src = a.src;
    weg.sort(function (x, y) { return ort(y).startOffset - ort(x).startOffset; }).forEach(function (sp) {
      var L = ort(sp); src = src.slice(0, L.startOffset) + src.slice(L.startTag.endOffset, L.endTag.startOffset) + src.slice(L.endTag.endOffset);
    });
    return Q().pruefeAufbau(a, src, -weg.length);
  }
  /* Stil am Text (Farbe, Schrift, Grösse, Hintergrund): deckt die Auswahl genau einen <span> ab, ändert sich dessen style; sonst neuer <span style> */
  R.stilText = function (a, m, name, wert) {
    var tl = textliste(knoten(a, m.q), []), t0 = tl[m.i0], t1 = tl[m.i1];
    for (var sp = t0.parentNode; sp && sp !== knoten(a, m.q).parentNode; sp = sp.parentNode) {
      if (sp.tagName !== 'span' || !ort(sp) || !sp.lwQ) continue;
      var eigene = textliste(sp, []);
      if (eigene[0] === t0 && eigene[eigene.length - 1] === t1 && m.o0 === 0 && m.o1 === t1.value.length) {
        var neu = Q().stilSetze(attr(sp, 'style') || '', name, wert);
        return Q().setzeAttribut(a, sp.lwQ, 'style', neu === '' ? null : neu);
      }
      break;
    }
    if (wert === null) return a.src;
    return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, 'span', { immer: true, attrs: { style: name + ':' + wert } });
  };
  /* Text ersetzen in den Knoten der Auswahl (Gross-/Kleinschreibung, Sonderzeichen) */
  R.textUm = function (a, m, fn) {
    var tk = Q().textknoten(a, m.q), src = a.src;
    for (var k = m.i1; k >= m.i0; k--) {
      var w = tk[k].wert, s = k === m.i0 ? m.o0 : 0, e = k === m.i1 ? m.o1 : w.length;
      var neu = w.slice(0, s) + fn(w.slice(s, e), k === m.i0) + w.slice(e);
      if (neu === w) continue;
      var r = Q().ersetzeText(mitSrc(a, src), m.q, k, w, neu);
      if (istFehler(r)) return r;
      src = r;
    }
    return src;
  };
  R.grossKlein = function (a, m, art) {
    return R.textUm(a, m, function (t, erster) {
      if (art === 'gross') return t.toLocaleUpperCase('de-CH');
      if (art === 'klein') return t.toLocaleLowerCase('de-CH');
      if (art === 'satz') return erster ? t.charAt(0).toLocaleUpperCase('de-CH') + t.slice(1).toLocaleLowerCase('de-CH') : t.toLocaleLowerCase('de-CH');
      if (art === 'wort') return t.toLocaleLowerCase('de-CH').replace(/(^|[\s\-«"(])([a-zà-ÿ])/g, function (x, v, b) { return v + b.toLocaleUpperCase('de-CH'); });
      if (art === 'umkehren') return t.split('').map(function (c) { var u = c.toLocaleUpperCase('de-CH'); return c === u ? c.toLocaleLowerCase('de-CH') : u; }).join('');
      return t;
    });
  };
  /* Zeichen an der Stelle einsetzen (ersetzt eine Markierung in einem Textknoten) */
  R.setzeZeichen = function (a, m, zeichen) {
    if (m.i0 !== m.i1) return fehl('bereich');
    var w = Q().textknoten(a, m.q)[m.i0].wert;
    return Q().ersetzeText(a, m.q, m.i0, w, w.slice(0, m.o0) + zeichen + w.slice(m.o1));
  };

  /* ---------- Links ---------- */
  R.urlGut = function (u) {
    u = String(u || '').replace(/[\u0000- �]/g, '');
    if (!u) return false;
    return !/^(javascript|vbscript|data):/i.test(u);
  };
  R.link = function (a, m, href) {
    if (!R.urlGut(href)) return fehl('link');
    if (Q().hatHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, ['a']) !== false) {   // schon (teilweise) ein Link: dessen Ziel ändern, wenn genau einer
      var tl = textliste(knoten(a, m.q), []);
      for (var n = tl[m.i0].parentNode; n && n.tagName; n = n.parentNode) if (n.tagName === 'a' && n.lwQ) return Q().setzeAttribut(a, n.lwQ, 'href', href);
    }
    return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, 'a', { gleich: ['a'], attrs: { href: href } });
  };
  R.linkWeg = function (a, m) { return Q().entferneHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, ['a']); };
  R.linkVon = function (a, m) {
    var tl = textliste(knoten(a, m.q), []);
    for (var n = tl[m.i0] && tl[m.i0].parentNode; n && n.tagName; n = n.parentNode) if (n.tagName === 'a') return attr(n, 'href');
    return null;
  };
  R.ziele = function (a) {   // Sprungziele: Elemente mit id (Überschriften zuerst)
    var aus = [];
    a.el.forEach(function (n, i) { var id = attr(n, 'id'); if (id && !OHNE_TEXT[n.tagName] && !n.lwImTemplate) aus.push({ q: i + 1, id: id, tag: n.tagName, text: textliste(n, []).map(function (t) { return t.value; }).join('').replace(/\s+/g, ' ').trim().slice(0, 60) }); });
    aus.sort(function (x, y) { return (/^h[1-6]$/.test(y.tag) ? 1 : 0) - (/^h[1-6]$/.test(x.tag) ? 1 : 0); });
    return aus;
  };

  /* ---------- Blöcke (Absatz) ---------- */
  R.bloecke = function (a, m, tags) {
    tags = tags || ABSATZ;
    if (!m.i0 && m.i0 !== 0) { var b0 = vonTag(a, m.q, tags); return b0 ? [b0] : [m.q]; }
    var aus = [];
    for (var k = m.i0; k <= m.i1; k++) { var b = Q().blockVon(a, m.q, k, tags); if (b && aus.indexOf(b) < 0) aus.push(b); }
    return aus.length ? aus : [m.q];
  };
  function stilDekl(stil) {
    var o = {}; String(stil || '').split(';').forEach(function (t) { var p = t.indexOf(':'); if (p > 0) o[t.slice(0, p).trim().toLowerCase()] = t.slice(p + 1).trim(); });
    return o;
  }
  R.stilDekl = stilDekl;
  R.stilWert = function (a, q, name) { return stilDekl(attr(knoten(a, q), 'style'))[name] || null; };
  /* style-Deklarationen an mehreren Elementen setzen (wert null = entfernen); ein Ergebnis */
  R.stile = function (a, qs, werte) {
    var src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var stil = attr(knoten(a, q), 'style') || '', s = stil;
      Object.keys(werte).forEach(function (n) { s = Q().stilSetze(s, n, werte[n]); });
      if (s === stil) return;
      src = Q().setzeAttribut(mitSrc(a, src), q, 'style', s === '' ? null : s);
    });
    return src;
  };
  /* Umschalter: haben alle schon name:wert -> entfernen, sonst setzen */
  R.stilUm = function (a, qs, name, wert) {
    var alle = qs.every(function (q) { return R.stilWert(a, q, name) === wert; });
    var o = {}; o[name] = alle ? null : wert;
    return R.stile(a, qs, o);
  };
  R.attrs = function (a, qs, name, wert) {   // Attribut an mehreren Elementen (null = weg)
    var src = a.src;
    absteigend(a, qs).forEach(function (q) { if (attr(knoten(a, q), name) === (wert === null ? null : String(wert))) return; src = Q().setzeAttribut(mitSrc(a, src), q, name, wert); });
    return src;
  };
  R.umbenennen = function (a, qs, tag) {
    var src = a.src, ak = a;
    for (var k = 0; k < qs.length; k++) {
      if (knoten(ak, qs[k]).tagName === tag) continue;
      var r = Q().benenneUm(ak, qs[k], tag);
      if (istFehler(r)) return r;
      src = r; ak = Q().analysiere(src);
    }
    return src;
  };
  R.klasseUm = function (a, qs, kl) {
    var alle = qs.every(function (q) { return (' ' + (attr(knoten(a, q), 'class') || '') + ' ').replace(/[\t\n\f\r]/g, ' ').indexOf(' ' + kl + ' ') >= 0; });
    var src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var alt = attr(knoten(a, q), 'class'), l = String(alt || '').split(/[\t\n\f\r ]+/).filter(Boolean);
      if (alle) l = l.filter(function (x) { return x !== kl; }); else if (l.indexOf(kl) < 0) l.push(kl); else return;
      var neu = l.join(' ');
      if (neu === (alt || '')) return;
      src = Q().setzeAttribut(mitSrc(a, src), q, 'class', neu || null);
    });
    return src;
  };
  /* Einzug in Schritten (cm) auf margin-left; ganze Werte in cm */
  R.einzug = function (a, qs, schritt) {
    var src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var w = R.stilWert(a, q, 'margin-left'), v = w && /^-?[\d.]+cm$/.test(w) ? parseFloat(w) : 0, n = Math.max(0, Math.round((v + schritt) * 100) / 100);
      var stil = attr(knoten(a, q), 'style') || '', s = Q().stilSetze(stil, 'margin-left', n ? n + 'cm' : null);
      if (s !== stil) src = Q().setzeAttribut(mitSrc(a, src), q, 'style', s === '' ? null : s);
    });
    return src;
  };

  /* ---------- Listen ---------- */
  function zwischenLeer(a, x, y) { return /^[\t\n\f\r ]*$/.test(a.src.slice(Q().ausschnitt(a, x).length + ort(knoten(a, x)).startOffset, ort(knoten(a, y)).startOffset)); }
  function folgen(a, qs) {   // gleiche Eltern, in Reihenfolge, nur Leerraum dazwischen
    var g = geschwister(a, qs[0]), idx = qs.map(function (q) { return g.indexOf(q); });
    if (idx.some(function (i) { return i < 0; })) return false;
    var s = idx.slice().sort(function (x, y) { return x - y; });
    for (var k = 1; k < s.length; k++) if (s[k] !== s[k - 1] + 1 || !zwischenLeer(a, g[s[k - 1]], g[s[k]])) return false;
    return s.map(function (i) { return g[i]; });
  }
  R.folgen = folgen;
  R.liste = function (a, qs, art) {
    var lis = qs.map(function (q) { return vonTag(a, q, ['li']); });
    if (lis.every(Boolean)) {   // schon in einer Liste: gleiche Art = aufheben, andere Art = umbenennen
      var L = elternQ(a, lis[0]);
      if (!L || !/^(ul|ol)$/.test(knoten(a, L).tagName)) return fehl('art');
      if (knoten(a, L).tagName !== art) return Q().benenneUm(a, L, art);
      return R.listeAuf(a, L);
    }
    if (lis.some(Boolean)) return fehl('gemischt');
    var f = folgen(a, qs); if (!f) return fehl('folge');
    var src = a.src, s0 = ort(knoten(a, f[0])).startOffset, e1 = ort(knoten(a, f[f.length - 1])).startOffset + Q().ausschnitt(a, f[f.length - 1]).length, teile = [];
    f.forEach(function (q, k) {
      var n = knoten(a, q), roh = Q().ausschnitt(a, q), L = ort(n);
      if (n.tagName === 'p' && !(n.attrs || []).length && L.endTag) { teile.push('<li>' + src.slice(L.startTag.endOffset, L.endTag.startOffset) + '</li>'); }
      else teile.push('<li>' + roh + '</li>');
      if (k < f.length - 1) { var e = L.startOffset + roh.length; teile.push(src.slice(e, ort(knoten(a, f[k + 1])).startOffset)); }
    });
    var neu = src.slice(0, s0) + '<' + art + '>' + teile.join('') + '</' + art + '>' + src.slice(e1);
    var erw = 1 + f.filter(function (q) { var n = knoten(a, q); return !(n.tagName === 'p' && !(n.attrs || []).length && ort(n).endTag); }).length;
    return Q().pruefeAufbau(a, neu, erw);
  };
  R.listeAuf = function (a, L) {   // <ul><li>x</li></ul> -> <p>x</p> (li mit Block-Kindern: nur der Inhalt)
    var n = knoten(a, L), Ln = ort(n), src = a.src; if (!Ln.endTag) return fehl('ort');
    var aus = '', pos = Ln.startTag.endOffset, weniger = 1;
    kinder(n).forEach(function (k) {
      if (!k.tagName) return;
      var Lk = ort(k); if (!Lk || k.tagName !== 'li') { return; }
      var blockDrin = kinder(k).some(function (c) { return c.tagName && BLOCK.indexOf(c.tagName) >= 0; });
      var ke = Lk.endTag ? Lk.endTag.startOffset : Lk.startOffset + Q().ausschnitt(a, k.lwQ).length, inh = src.slice(Lk.startTag.endOffset, ke);
      aus += src.slice(pos, Lk.startOffset) + (blockDrin ? inh : '<p>' + inh + '</p>');
      if (blockDrin) weniger++;
      pos = Lk.startOffset + Q().ausschnitt(a, k.lwQ).length;
    });
    aus += src.slice(pos, Ln.endTag.startOffset);
    return Q().pruefeAufbau(a, src.slice(0, Ln.startOffset) + aus + src.slice(Ln.endTag.endOffset), -weniger);
  };

  /* ---------- Objekte ---------- */
  R.loeschen = function (a, qs) {
    var src = a.src;
    absteigend(a, ohneVerschachtelte(a, qs)).forEach(function (q) { src = Q().entferne(mitSrc(a, src), q); });
    return src;
  };
  R.duplizieren = function (a, q) { return Q().fuegeEin(a, q, Q().ausschnitt(a, q), 'nach'); };
  R.schieben = function (a, q, richtung) {
    var g = geschwister(a, q), i = g.indexOf(q), z;
    if (richtung === 'hoch') z = g[i - 1]; else if (richtung === 'runter') z = g[i + 1]; else if (richtung === 'anfang') z = i > 0 ? g[0] : 0; else z = i < g.length - 1 ? g[g.length - 1] : 0;
    if (!z) return fehl('rand');
    return Q().verschiebe(a, q, z, richtung === 'hoch' || richtung === 'anfang' ? 'vor' : 'nach');
  };
  function zahlen(a, name) { var l = []; a.el.forEach(function (n) { var w = stilDekl(attr(n, 'style'))[name]; if (w != null && /^-?\d+$/.test(w)) l.push(+w); }); return l; }
  /* Ebenenfolge über z-index (mit position:relative, falls nicht gesetzt) */
  R.ebene = function (a, qs, art) {
    var z = zahlen(a, 'z-index'), max = z.length ? Math.max.apply(null, z) : 0, min = z.length ? Math.min.apply(null, z) : 0, src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var akt = parseInt(R.stilWert(a, q, 'z-index'), 10) || 0, neu = art === 'vorn' ? max + 1 : art === 'hinten' ? min - 1 : art === 'vor' ? akt + 1 : akt - 1;
      var stil = attr(knoten(a, q), 'style') || '', s = Q().stilSetze(stil, 'z-index', String(neu));
      if (!R.stilWert(a, q, 'position')) s = Q().stilSetze(s, 'position', 'relative');
      src = Q().setzeAttribut(mitSrc(a, src), q, 'style', s);
    });
    return src;
  };
  /* Drehen/Spiegeln über die CSS-Eigenschaften rotate und scale (die Datei behält ihr transform) */
  R.drehen = function (a, qs, art) {
    var src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var stil = attr(knoten(a, q), 'style') || '', s = stil, r = parseFloat(R.stilWert(a, q, 'rotate')) || 0, sc = String(R.stilWert(a, q, 'scale') || '1 1').split(/\s+/).map(parseFloat);
      if (sc.length < 2) sc[1] = sc[0];
      if (art === 'null') { s = Q().stilSetze(Q().stilSetze(s, 'rotate', null), 'scale', null); }
      else if (art === 'h' || art === 'v') { if (art === 'h') sc[0] = -sc[0]; else sc[1] = -sc[1]; s = Q().stilSetze(s, 'scale', sc[0] === 1 && sc[1] === 1 ? null : sc[0] + ' ' + sc[1]); }
      else { var n = ((r + art) % 360 + 360) % 360; s = Q().stilSetze(s, 'rotate', n ? n + 'deg' : null); }
      if (s !== stil) src = Q().setzeAttribut(mitSrc(a, src), q, 'style', s === '' ? null : s);
    });
    return src;
  };
  /* Waagrecht ausrichten im Elternblock (Ränder auto); Bilder brauchen display:block */
  R.ausrichten = function (a, qs, art) {
    var w = art === 'links' ? ['0', 'auto'] : art === 'mitte' ? ['auto', 'auto'] : ['auto', '0'], src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var n = knoten(a, q), stil = attr(n, 'style') || '', s = Q().stilSetze(Q().stilSetze(stil, 'margin-left', w[0]), 'margin-right', w[1]);
      if (/^(img|svg|video|canvas|iframe|span|a|input|button|select)$/.test(n.tagName)) s = Q().stilSetze(s, 'display', 'block');
      if (s !== stil) src = Q().setzeAttribut(mitSrc(a, src), q, 'style', s);
    });
    return src;
  };
  /* Freies Verschieben (Maus): left/top in px; absolut gesetzte Elemente behalten position, sonst position:relative */
  R.verschiebeFrei = function (a, q, dx, dy) {
    var pos = R.stilWert(a, q, 'position'), l = R.stilWert(a, q, 'left'), t = R.stilWert(a, q, 'top');
    function px(v) { return v && /^-?[\d.]+px$/.test(v) ? parseFloat(v) : v ? NaN : 0; }
    var lx = px(l), ty = px(t);
    if (isNaN(lx) || isNaN(ty)) return fehl('einheit');
    var w = { left: Math.round(lx + dx) + 'px', top: Math.round(ty + dy) + 'px' };
    if (!pos || pos === 'static') w.position = 'relative';
    if (w.left === '0px' && w.top === '0px' && w.position === undefined && pos === 'relative' && !l && !t) return a.src;
    return R.stile(a, [q], w);
  };
  R.gruppieren = function (a, qs) {
    var f = folgen(a, qs); if (!f || f.length < 2) return fehl('folge');
    var nr = 1; a.el.forEach(function (n) { var g = parseInt(attr(n, 'data-lw-gruppe'), 10); if (g >= nr) nr = g + 1; });
    var s0 = ort(knoten(a, f[0])).startOffset, e1 = ort(knoten(a, f[f.length - 1])).startOffset + Q().ausschnitt(a, f[f.length - 1]).length;
    var neu = a.src.slice(0, s0) + '<div data-lw-gruppe="' + nr + '">' + a.src.slice(s0, e1) + '</div>' + a.src.slice(e1);
    return Q().pruefeAufbau(a, neu, 1);
  };
  R.gruppeAuf = function (a, q) {
    var n = knoten(a, q), L = ort(n);
    if (n.tagName !== 'div' || !L.endTag || attr(n, 'data-lw-gruppe') == null) return fehl('keine-gruppe');
    return Q().pruefeAufbau(a, a.src.slice(0, L.startOffset) + a.src.slice(L.startTag.endOffset, L.endTag.startOffset) + a.src.slice(L.endTag.endOffset), -1);
  };
  R.gruppeVon = function (a, q) { for (var n = knoten(a, q); n && n.tagName; n = n.parentNode) if (n.tagName === 'div' && attr(n, 'data-lw-gruppe') != null && n.lwQ) return n.lwQ; return 0; };

  /* ---------- Tabellen (ohne verbundene Zellen) ---------- */
  function zeilen(tab) {
    var aus = [];
    (function lauf(n) { kinder(n).forEach(function (k) { if (k.tagName === 'tr') aus.push(k); else if (/^(thead|tbody|tfoot)$/.test(k.tagName)) lauf(k); }); })(tab);
    return aus;
  }
  function zellen(tr) { return kinder(tr).filter(function (k) { return k.tagName === 'td' || k.tagName === 'th'; }); }
  R.tabelle = function (a, q, i) {
    var start = knoten(a, q);
    if (typeof i === 'number' && i >= 0) { var t = textliste(start, [])[i]; if (t) start = t.parentNode; }
    var z = null; for (var n = start; n && n.tagName; n = n.parentNode) if (n.tagName === 'td' || n.tagName === 'th') { z = n; break; }
    if (!z) return null;
    var tr = z.parentNode, tab = tr; while (tab && tab.tagName !== 'table') tab = tab.parentNode;
    if (!tab || !ort(tab) || !tr.lwQ) return null;
    var zl = zeilen(tab), verbunden = zl.some(function (r) { return zellen(r).some(function (c) { return (+attr(c, 'colspan') || 1) > 1 || (+attr(c, 'rowspan') || 1) > 1; }); });
    return { zelle: z.lwQ, zeile: tr.lwQ, tabelle: tab.lwQ, spalte: zellen(tr).indexOf(z), zeilen: zl.map(function (r) { return r.lwQ; }), verbunden: verbunden, gleich: zl.every(function (r) { return zellen(r).length === zellen(tr).length; }) };
  };
  function nurZellenText(a, neu, mehrEl) {   // Text darf nur um die neuen &nbsp; wachsen
    var b; try { b = Q().analysiere(neu); } catch (e) { return fehl('aufbau'); }
    return b.el.length === a.el.length + mehrEl ? neu : fehl('aufbau');
  }
  R.zeileEin = function (a, t, wo) {
    var tr = knoten(a, t.zeile), z = zellen(tr), nl = a.zeilenende || '\n';
    var html = '<tr>' + z.map(function (c) { var tg = c.tagName === 'th' && wo === 'unten' ? 'td' : c.tagName; return '<' + tg + '>&nbsp;</' + tg + '>'; }).join('') + '</tr>';
    var r = Q().fuegeEin(a, t.zeile, wo === 'oben' ? html + nl : nl + html, wo === 'oben' ? 'vor' : 'nach');
    return istFehler(r) ? r : nurZellenText(a, r, 1 + z.length);
  };
  R.spalteEin = function (a, t, wo) {
    if (t.verbunden || !t.gleich) return fehl('verbunden');
    var src = a.src;
    absteigend(a, t.zeilen).forEach(function (rq) {
      var c = zellen(knoten(a, rq))[t.spalte], tg = c.tagName;
      src = Q().fuegeEin(mitSrc(a, src), c.lwQ, '<' + tg + '>&nbsp;</' + tg + '>', wo === 'links' ? 'vor' : 'nach');
    });
    return nurZellenText(a, src, t.zeilen.length);
  };
  R.zeileWeg = function (a, t) { return t.zeilen.length < 2 ? fehl('letzte') : Q().entferne(a, t.zeile); };
  R.spalteWeg = function (a, t) {
    if (t.verbunden || !t.gleich) return fehl('verbunden');
    if (zellen(knoten(a, t.zeile)).length < 2) return fehl('letzte');
    var src = a.src;
    absteigend(a, t.zeilen.map(function (rq) { return zellen(knoten(a, rq))[t.spalte].lwQ; })).forEach(function (cq) { src = Q().entferne(mitSrc(a, src), cq); });
    return src;
  };
  R.kopfzeile = function (a, t) {   // erste Zeile: td <-> th
    var erste = knoten(a, t.zeilen[0]), z = zellen(erste), alleTh = z.every(function (c) { return c.tagName === 'th'; });
    return R.umbenennen(a, z.map(function (c) { return c.lwQ; }), alleTh ? 'td' : 'th');
  };
  R.beschriftung = function (a, t, text) {   // <caption> als erstes Kind der Tabelle
    var tab = knoten(a, t.tabelle);
    if (kinder(tab).some(function (k) { return k.tagName === 'caption'; })) return fehl('schon');
    return Q().fuegeEin(a, t.tabelle, '<caption>' + String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</caption>', 'anfang');
  };

  /* ---------- Seiten (Bauart mit section.page / div.page) ---------- */
  function istSeite(n) { return n && /^(section|div|article)$/.test(n.tagName) && (' ' + (attr(n, 'class') || '') + ' ').replace(/[\t\n\f\r]/g, ' ').indexOf(' page ') >= 0; }
  R.seiteVon = function (a, q) { for (var n = knoten(a, q); n && n.tagName; n = n.parentNode) if (istSeite(n) && n.lwQ) return n.lwQ; return 0; };
  R.seiten = function (a) { var l = []; a.el.forEach(function (n, i) { if (istSeite(n)) l.push(i + 1); }); return l; };
  R.neueSeite = function (a, p) {
    var n = knoten(a, p), L = ort(n), st = a.src.slice(L.startTag.startOffset, L.startTag.endOffset).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '');
    var nl = a.zeilenende || '\n';
    return Q().fuegeEin(a, p, nl + st + nl + '</' + n.tagName + '>', 'nach');
  };

  /* ---------- Einfügen ---------- */
  function escT(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function escA(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  R.escT = escT; R.escA = escA;
  R.FORMEN = {
    linie: '<svg width="200" height="10" viewBox="0 0 200 10" role="img" aria-label="Linie"><line x1="0" y1="5" x2="200" y2="5" stroke="currentColor" stroke-width="2"/></svg>',
    'pfeil-linie': '<svg width="200" height="16" viewBox="0 0 200 16" role="img" aria-label="Pfeil"><line x1="0" y1="8" x2="188" y2="8" stroke="currentColor" stroke-width="2"/><path d="M186 2 L198 8 L186 14 Z" fill="currentColor"/></svg>',
    rechteck: '<svg width="160" height="100" viewBox="0 0 160 100" role="img" aria-label="Rechteck"><rect x="1" y="1" width="158" height="98" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    'rund-rechteck': '<svg width="160" height="100" viewBox="0 0 160 100" role="img" aria-label="Abgerundetes Rechteck"><rect x="1" y="1" width="158" height="98" rx="14" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    ellipse: '<svg width="160" height="100" viewBox="0 0 160 100" role="img" aria-label="Ellipse"><ellipse cx="80" cy="50" rx="79" ry="49" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    dreieck: '<svg width="140" height="120" viewBox="0 0 140 120" role="img" aria-label="Dreieck"><path d="M70 2 L138 118 L2 118 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  };
  R.textfeld = function (text) { return '<div style="border:1px solid currentColor;padding:6px 10px">' + escT(text || 'Text') + '</div>'; };
  /* Inhaltsverzeichnis aus den Überschriften mit id (Sprungziele); Überschriften ohne id werden nicht angefasst */
  R.inhaltsverzeichnis = function (a) {
    var h = []; a.el.forEach(function (n) { if (/^h[1-4]$/.test(n.tagName) && attr(n, 'id') && !n.lwImTemplate) h.push(n); });
    if (!h.length) return null;
    return '<nav data-lw-verzeichnis="inhalt"><ul>' + h.map(function (n) { return '<li style="margin-left:' + ((+n.tagName.charAt(1) - 1) * 1.2) + 'em"><a href="#' + escA(attr(n, 'id')) + '">' + escT(textliste(n, []).map(function (t) { return t.value; }).join('').replace(/\s+/g, ' ').trim()) + '</a></li>'; }).join('') + '</ul></nav>';
  };

  /* ---------- Kennzeichen (data-lw-…) ---------- */
  R.MARKER = { kommentar: 'data-lw-kommentar', gruppe: 'data-lw-gruppe', ebene: 'data-lw-ebene', gesperrt: 'data-lw-gesperrt', nichtDrucken: 'data-lw-nicht-drucken',
    stichwort: 'data-lw-stichwort', fassung: 'data-lw-fassung', notiz: 'data-lw-notiz', band: 'data-lw-band', verzeichnis: 'data-lw-verzeichnis' };
  R.mitMarker = function (a, name) { var l = []; a.el.forEach(function (n, i) { if (attr(n, name) != null) l.push(i + 1); }); return l; };
  R.kommentarHtml = function (a, q, text) {   // Vorschlag B: HTML-Kommentar vor dem Element
    return Q().fuegeEin(a, q, '<!-- LW-Kommentar: ' + String(text).replace(/--/g, '‑‑').replace(/>/g, '›') + ' -->', 'vor');
  };
})();

/* =====================================================================================
   Teil 2: Band-Schicht (nur im Browser). Jede Kennung im Band: gebaut (BEF) oder Grund (GRUND). Nichts fällt ins Werkzeug-Modell durch.
   ===================================================================================== */
(function () {
  'use strict';
  var LW = window.LW;
  if (!LW || !LW.hoBand || typeof document === 'undefined') return;
  var B = LW.hoBand, R = B.rein, ui = LW.ui;
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }
  function K() { return LW.hoEinfuegen; }
  B.an = function () { return !!(LW.hoOriginal && LW.hoOriginal.offen && LW.hoOriginal.offen()); };
  B.vorschlag = { fettTag: 'mehrheit', kursivTag: 'mehrheit', markierung: false, kommentar: 'attribut', master: 'stilregel' };
  B.setzeVorschlag = function (n, w) { if (Object.prototype.hasOwnProperty.call(B.vorschlag, n)) B.vorschlag[n] = w; return B.vorschlag; };
  B.sel = null; B.mehr = []; B.zieh = false; B.pinsel = null; B.ablage = null; B.zoom = 1;

  var TEXTE = { keine: 'Zuerst Text in der Seite markieren oder ein Element anklicken.', kopie: 'Diese Stelle zeigt das Skript mehrfach. Bitte das Original wählen.',
    skript: 'Dieser Text kommt vom Skript der Datei, nicht aus der HTML. Er lässt sich hier nicht ändern.', link: 'Diese Adresse ist nicht erlaubt (javascript:, data:, vbscript:).',
    folge: 'Die gewählten Elemente müssen direkt aufeinander folgen (gleiche Ebene).', gemischt: 'Die Auswahl ist teils Liste, teils nicht.', verbunden: 'Die Tabelle hat verbundene Zellen; Spalten gehen hier nicht.',
    letzte: 'Die letzte Zeile bzw. Spalte bleibt stehen.', rand: 'Weiter geht es nicht.', 'keine-gruppe': 'Das gewählte Element ist keine Gruppe.', einheit: 'Die Lage ist nicht in px angegeben.',
    schon: 'Gibt es schon.', art: 'Das geht bei diesem Element nicht.', bereich: 'Die Markierung lässt sich hier nicht umhüllen.', wahl: 'Zuerst ein Element in der Seite anklicken.',
    tabelle: 'Zuerst in eine Tabellenzelle klicken.', seite: 'Die Datei hat keine Seiten (section/div mit Klasse «page»).', leer: 'Nichts gefunden.' };
  function meldung(f) { return TEXTE[f.fehler] || O().fehlerText(f); }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  /* Schreibt eine neue Quelle als einen Schritt; Fehler als Hinweis */
  function schreibe(titel, neu, opt) {
    if (neu && neu.fehler) { toast(meldung(neu)); return false; }
    if (typeof neu !== 'string') return false;
    if (neu === O().quelle()) { toast('Keine Änderung nötig.'); return false; }
    return O().aendere(titel, neu, opt);
  }
  B.schreibe = schreibe;
  function mitMarke(html) { return B.vorschlag.markierung ? String(html).replace(/^(\s*<[a-zA-Z][\w-]*)/, '$1 data-lw-band=""') : html; }

  /* ---------- Ziele: markierter Text, Blöcke, gewählte Objekte ---------- */
  function ganzesElement(a, q) {
    var tk = Q().textknoten(a, q).filter(function (t) { return t.s != null; });
    var alle = Q().textknoten(a, q); if (!tk.length || tk.length !== alle.length) return null;
    return { q: q, i0: 0, o0: 0, i1: alle.length - 1, o1: alle[alle.length - 1].wert.length, anzahl: alle.length, texte: alle.map(function (t) { return t.wert; }) };
  }
  /* Text: Markierung, sonst Wort an der Schreibmarke, sonst der ganze Text des gewählten Elements */
  function texte() {
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      if (m && m.q && m.grund === 'kopie') return { fehler: 'kopie' };
      if (m && m.q && m.i0 != null && !m.grund) {
        var f = R.pruefeAuswahl(a, m); if (f) return f;
        if (m.stelle) { var w = R.wort(a, m); if (!w.fehler) return { a: a, m: w }; }
        else return { a: a, m: m };
      }
      var wq = O().wahl() && O().wahl().q, g = wq && ganzesElement(a, wq);
      return g ? { a: a, m: g } : { fehler: wq ? 'skript' : 'keine' };
    });
  }
  function stelle() {   // Schreibmarke/Markierung für Einsetzen
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      if (!m || !m.q || m.i0 == null || m.grund) return { fehler: 'keine' };
      var f = R.pruefeAuswahl(a, m); return f || { a: a, m: m };
    });
  }
  function bloecke(tags) {
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      if (B.mehr.length > 1) return { a: a, qs: B.mehr.slice() };
      if (m && m.q && m.i0 != null && !m.grund && !R.pruefeAuswahl(a, m)) return { a: a, qs: R.bloecke(a, m, tags), m: m };
      var w = O().wahl(); if (w && w.q) return { a: a, qs: [(tags && R.vonTag(a, w.q, tags)) || w.q] };
      return { fehler: 'keine' };
    });
  }
  function objekte() {
    var a = O().analyse(), w = O().wahl();
    if (B.mehr.length) return Promise.resolve({ a: a, qs: B.mehr.slice() });
    if (w && w.q) return Promise.resolve({ a: a, qs: [w.q] });
    return Promise.resolve({ fehler: 'wahl' });
  }
  function hatZiel() { var w = O() && O().wahl(); return !!((B.sel && B.sel.q && !B.sel.grund) || (w && w.q) || B.mehr.length); }
  function hatWahl() { var w = O() && O().wahl(); return !!((w && w.q) || B.mehr.length); }
  function zielGrund() { return hatZiel() ? true : TEXTE.keine; }
  function wahlGrund() { return hatWahl() ? true : TEXTE.wahl; }
  /* Ablauf: Ziel holen -> rein -> schreiben */
  function mitText(titel, fn, opt) { return texte().then(function (z) { return z.fehler ? schreibe(titel, z) : schreibe(titel, fn(z.a, z.m), opt); }); }
  function mitBloecken(titel, fn, tags) { return bloecke(tags).then(function (z) { return z.fehler ? schreibe(titel, z) : schreibe(titel, fn(z.a, z.qs, z.m), { ansicht: 'struktur' }); }); }
  function mitObjekten(titel, fn, opt) { return objekte().then(function (z) { return z.fehler ? schreibe(titel, z) : schreibe(titel, fn(z.a, z.qs), opt); }); }
  function einsetzen(titel, html, wo) {   // neues HTML nach dem gewählten Element (oder nach dem Block der Schreibmarke)
    var a = O().analyse(), w = O().wahl(), q = w && w.q;
    var ziel = q ? Promise.resolve(q) : O().holeAuswahl().then(function (m) { return m && m.q && !m.grund ? (R.vonTag(O().analyse(), m.q, R.BLOCK) || m.q) : 0; });
    return ziel.then(function (zq) {
      a = O().analyse();
      if (!zq) return schreibe(titel, { fehler: 'keine' });
      var p = K() && K().pruefeHtml ? K().pruefeHtml(html) : { ok: true };
      if (p && p.ok === false) { toast(p.fehler || 'Dieses HTML geht nicht.'); return false; }
      var r = K().setze(a, zq, mitMarke(html), wo || 'nach');
      if (r.fehler) return schreibe(titel, r);
      return O().aendere(titel, r.src, { waehle: r.stelle, umbruch: true });
    });
  }
  B.einsetzen = einsetzen;

  /* ---------- Menüs ---------- */
  function menuBei(anker, eintraege, titel) {
    var r = anker && anker.getBoundingClientRect ? anker.getBoundingClientRect() : { left: 200, bottom: 200 };
    ui.menu(r.left, r.bottom + 6, eintraege, { titel: titel });
  }
  var FARBEN = [['#2C100E', 'Dunkelbraun'], ['#8B5E3C', 'Braun'], ['#C00000', 'Rot'], ['#E36C09', 'Orange'], ['#F2C200', 'Gelb'], ['#3A7D44', 'Grün'], ['#1F5FAD', 'Blau'], ['#6B3FA0', 'Violett'], ['#7F7F7F', 'Grau'], ['#FFFFFF', 'Weiss'], ['#000000', 'Schwarz']];
  function farbMenu(anker, titel, fn, ohne) {
    var e = FARBEN.map(function (f) { return { text: f[1] + ' ' + f[0], aktion: function () { fn(f[0]); } }; });
    e.push('trenner', { text: 'Eigene Farbe …', aktion: function () { ui.eingabe(titel, 'Farbe (#RRGGBB)', '#', 'Übernehmen').then(function (v) { if (v && /^#[0-9a-fA-F]{3,8}$/.test(v.trim())) fn(v.trim()); else if (v) toast('Bitte als #RRGGBB angeben.'); }); } });
    if (ohne) e.push('trenner', { text: ohne, aktion: function () { fn(null); } });
    menuBei(anker, e, titel);
  }
  function zeichenMenu(anker) {
    var Z = ['–', '—', '«', '»', '‹', '›', '„', '“', '…', '•', '·', '→', '←', '↑', '↓', '✓', '✗', '§', '©', '°', '±', '×', '÷', '≈', '≠', '≤', '≥', '€', ' ', '­'];
    menuBei(anker, Z.map(function (c) { return { text: c === ' ' ? 'Geschütztes Leerzeichen' : c === '­' ? 'Bedingter Trennstrich' : c, aktion: function () { stelle().then(function (z) { return z.fehler ? schreibe('Sonderzeichen', z) : schreibe('Sonderzeichen', R.setzeZeichen(z.a, z.m, c), { ansicht: 'struktur' }); }); } }; }), 'Sonderzeichen');
  }

  /* ---------- Befehle ---------- */
  var BEF = {};
  function def(id, aktiv, tun, mehr) { BEF[id] = { aktiv: aktiv, tun: tun }; if (mehr) Object.keys(mehr).forEach(function (k) { BEF[id][k] = mehr[k]; }); }
  function formatSel(art) { return B.sel && B.sel.formate ? B.sel.formate.split(',').some(function (t) { return R.INLINE[art].indexOf(t) >= 0; }) : false; }
  /* Zeichen */
  [['text.fett', 'fett', 'Fett'], ['text.kursiv', 'kursiv', 'Kursiv'], ['text.unterstrichen', 'unterstrichen', 'Unterstrichen'], ['text.durchgestrichen', 'durchgestrichen', 'Durchgestrichen'], ['text.tief', 'tief', 'Tiefgestellt'], ['text.hoch', 'hoch', 'Hochgestellt']].forEach(function (x) {
    def(x[0], zielGrund, function () { return mitText(x[2], function (a, m) { return R.formatiere(a, m, x[1], x[1] === 'fett' ? B.vorschlag.fettTag : x[1] === 'kursiv' ? B.vorschlag.kursivTag : 'mehrheit'); }, { ansicht: 'struktur' }); }, { gedrueckt: function () { return formatSel(x[1]); } });
  });
  def('text.marker', zielGrund, function (arg) { return mitText('Textmarker', function (a, m) { return arg === 'keine' ? R.stilText(a, m, 'background-color', null) : R.stilText(a, m, 'background-color', /^#/.test(arg || '') ? arg : '#FFF59D'); }); });
  def('text.farbe', zielGrund, function (arg) { return mitText('Schriftfarbe', function (a, m) { return R.stilText(a, m, 'color', arg === 'auto' || !arg ? null : arg); }); });
  BEF['vorlage.farbe'] = BEF['text.farbe'];
  def('text.schrift', zielGrund, function (arg) { return mitText('Schriftart', function (a, m) { return R.stilText(a, m, 'font-family', arg ? (/[\s,]/.test(arg) ? "'" + String(arg).replace(/'/g, '') + "'" : arg) : null); }); });
  def('text.groesse', zielGrund, function (arg) { var v = arg && typeof arg === 'object' ? arg.wert : arg; return mitText('Schriftgrösse', function (a, m) { return R.stilText(a, m, 'font-size', v ? (+v) + 'pt' : null); }); });
  BEF['vorlage.schrift'] = BEF['text.schrift']; BEF['vorlage.groesse'] = BEF['text.groesse'];
  def('text.grossklein', zielGrund, function (arg) { var art = arg === 'wechsel' ? 'umkehren' : arg || 'gross'; return mitText('Gross-/Kleinschreibung', function (a, m) { return R.grossKlein(a, m, art); }, { ansicht: 'struktur' }); });
  def('text.format-weg', zielGrund, function () { return mitText('Formatierung löschen', function (a, m) { return R.formatWeg(a, m); }); });
  def('fuellung.setzen', zielGrund, function (arg) { if (arg === undefined) return false; return mitBloecken('Füllfarbe', function (a, qs) { return R.stile(a, qs, { 'background-color': arg }); }); },
    { oeffne: function (anker) { farbMenu(anker, 'Füllfarbe (Absatz oder Element)', function (f) { B.fuehre('fuellung.setzen', f); }, 'Keine Füllung'); } });
  def('format.uebertragen', zielGrund, function () {
    return texte().then(function (z) {
      if (z.fehler) return schreibe('Format übertragen', z);
      var arten = Object.keys(R.INLINE).filter(function (k) { return R.hat(z.a, z.m, k); });
      B.pinsel = { arten: arten };
      toast(arten.length ? 'Format aufgenommen (' + arten.join(', ') + '). Jetzt den Zieltext markieren.' : 'Kein Zeichenformat an dieser Stelle. Ziel wird ohne Format.', 'hinweis');
      return true;
    });
  }, { gedrueckt: function () { return !!B.pinsel; } });
  function pinselAnwenden() {
    var p = B.pinsel; B.pinsel = null;
    return texte().then(function (z) {
      if (z.fehler) return;
      var st = Object.keys(R.INLINE).map(function (k) {
        var soll = p.arten.indexOf(k) >= 0;
        return function (ak, mm) { var ist = R.hat(ak, mm, k); return ist === soll ? ak.src : R.formatiere(ak, mm, k, 'mehrheit'); };
      });
      schreibe('Format übertragen', R.kette(z.a, z.m, st));
    });
  }
  /* Absatz */
  [['links', 'left'], ['mitte', 'center'], ['rechts', 'right'], ['block', 'justify']].forEach(function (x) {
    def('text.aus-' + x[0], zielGrund, function () { return mitBloecken('Ausrichten', function (a, qs) { return R.stilUm(a, qs, 'text-align', x[1]); }); },
      { gedrueckt: function () { return !!B.sel && B.sel.ausrichtung === x[1] || (x[0] === 'links' && B.sel && (B.sel.ausrichtung === 'start' || B.sel.ausrichtung === 'left')); } });
  });
  def('vorlage.zeilenhoehe', zielGrund, function (arg) { return mitBloecken('Zeilenabstand', function (a, qs) { return R.stile(a, qs, { 'line-height': arg === 'auto' || arg == null ? null : String(arg) }); }); });
  BEF['text.zeilenabstand'] = BEF['vorlage.zeilenhoehe'];
  def('absatz.rahmen-unten', zielGrund, function (arg) {
    var w = arg || 'unten', s = '1px solid currentColor';
    return mitBloecken('Rahmen', function (a, qs) { return R.stile(a, qs, w === 'kein' ? { border: null, 'border-top': null, 'border-bottom': null } : w === 'oben' ? { 'border-top': s } : w === 'beide' ? { 'border-top': s, 'border-bottom': s } : w === 'aussen' ? { border: s } : { 'border-bottom': s }); });
  }, { menu: function () { return [['unten', 'Rahmen unten'], ['oben', 'Rahmen oben'], ['beide', 'Oben und unten'], ['aussen', 'Rahmen aussen'], ['kein', 'Kein Rahmen']].map(function (x) { return { text: x[1], aktion: function () { B.fuehre('absatz.rahmen-unten', x[0]); } }; }); } });
  def('liste.punkt', zielGrund, function () { return mitBloecken('Aufzählung', function (a, qs) { return R.liste(a, qs, 'ul'); }); });
  def('liste.nummer', zielGrund, function () { return mitBloecken('Nummerierung', function (a, qs) { return R.liste(a, qs, 'ol'); }); });
  def('liste.einruecken', zielGrund, function () { return mitBloecken('Einzug vergrössern', function (a, qs) { return R.einzug(a, qs, 1); }); });
  def('liste.ausruecken', zielGrund, function () { return mitBloecken('Einzug verkleinern', function (a, qs) { return R.einzug(a, qs, -1); }); });
  def('absatz.seitenumbruch', zielGrund, function () { return mitBloecken('Seitenumbruch davor', function (a, qs) { return R.stilUm(a, qs.slice(0, 1), 'break-before', 'page'); }); });
  def('absatz.zusammenhalten', zielGrund, function () { return mitBloecken('Absätze zusammenhalten', function (a, qs) { return R.stilUm(a, qs, 'break-inside', 'avoid'); }); });
  def('absatz.abschnitt', zielGrund, function () { return mitBloecken('Abschnittsumbruch', function (a, qs) { return R.stilUm(a, qs.slice(0, 1), 'break-before', 'page'); }); });
  def('sprache.silbentrennung', zielGrund, function () { return mitBloecken('Silbentrennung', function (a, qs) { return R.stilUm(a, qs, 'hyphens', 'auto'); }); });
  def('vorlage.einzug', zielGrund, function (arg) { var f = arg && arg.feld === 'rechts' ? 'margin-right' : 'margin-left', v = arg ? arg.wert / 10 : 0; return mitBloecken('Einzug', function (a, qs) { var o = {}; o[f] = v ? v + 'cm' : null; return R.stile(a, qs, o); }); });
  def('vorlage.abstand', zielGrund, function (arg) { var f = arg && arg.feld === 'danach' ? 'margin-bottom' : 'margin-top', v = arg ? arg.wert : 0; return mitBloecken('Abstand', function (a, qs) { var o = {}; o[f] = v + 'pt'; return R.stile(a, qs, o); }); });
  /* Formatvorlagen: Tags und Klassen der Datei (35j) */
  def('vorlage.setzen', zielGrund, function (id) {
    id = String(id || '');
    if (/^tag:/.test(id)) return mitBloecken('Formatvorlage', function (a, qs) { return R.umbenennen(a, qs, id.slice(4)); }, ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
    if (/^klasse:/.test(id)) return mitBloecken('Formatvorlage', function (a, qs) { return R.klasseUm(a, qs, id.slice(7)); });
    toast('Diese Formatvorlage gibt es in der Datei nicht.'); return false;
  });
  def('zeichenvorlage.setzen', zielGrund, function (id) {
    if (id === 'keine') return mitText('Zeichenvorlage', function (a, m) { return R.formatWeg(a, m); });
    var k = String(id || '').replace(/^klasse:/, '');
    if (!/^[\w-]+$/.test(k)) return false;
    return mitText('Zeichenvorlage', function (a, m) { return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, 'span', { immer: true, attrs: { 'class': k } }); });
  }, { menu: function () { return klassen().map(function (k) { return { text: k.name, aktion: function () { B.fuehre('zeichenvorlage.setzen', k.id); } }; }).concat(['trenner', { text: 'Keine (Format löschen)', aktion: function () { B.fuehre('zeichenvorlage.setzen', 'keine'); } }]); } });
  function klassen() {
    var a = O() && O().analyse(), C = LW.hoCss; if (!a || !C) return [];
    var g = {}, aus = [];
    try { C.regeln(a).forEach(function (r) { var m = /^([a-z0-9]*)\.([\w-]+)$/.exec(String(r.selektor).trim()); if (m && !g[m[2]] && aus.length < 30 && !r.media) { g[m[2]] = 1; aus.push({ id: 'klasse:' + m[2], name: '.' + m[2] + (m[1] ? ' (' + m[1] + ')' : ''), r: r }); } }); } catch (e) { /* keine Regeln */ }
    return aus;
  }
  B.vorlagen = function () {
    var l = [{ id: 'tag:p', name: 'Standard (p)' }, { id: 'tag:h1', name: 'Überschrift 1' }, { id: 'tag:h2', name: 'Überschrift 2' }, { id: 'tag:h3', name: 'Überschrift 3' }, { id: 'tag:h4', name: 'Überschrift 4' }];
    return l.concat(klassen().map(function (k) {
      var e = {}; (k.r.eigenschaften || []).forEach(function (x) { e[x.name] = x.wert; });
      return { id: k.id, name: k.name, schrift: e['font-family'] || null, groesse: e['font-size'] ? parseFloat(e['font-size']) : null, farbe: e.color || null, fett: /bold|[6-9]00/.test(e['font-weight'] || ''), kursiv: /italic/.test(e['font-style'] || '') };
    }));
  };
  def('vorlagen.verwalten', function () { return LW.hoCss ? true : 'Stilregeln (35j) fehlen.'; }, function () { toast('Die Stilregeln der Datei stehen in der Spalte rechts unter «Stil» (ein Element anklicken). Neue Formatvorlage = neue Regel dort.', 'hinweis'); return true; });
  BEF['zeichenvorlagen.verwalten'] = BEF['vorlagen.verwalten'];
  /* Zwischenablage (Elemente; Text kopiert der Browser selbst) */
  def('bearbeiten.kopieren', wahlGrund, function () { return objekte().then(function (z) { if (z.fehler) return schreibe('Kopieren', z); B.ablage = R.ohneVerschachtelte(z.a, z.qs).map(function (q) { return Q().ausschnitt(z.a, q); }).join(z.a.zeilenende || '\n'); try { navigator.clipboard.writeText(B.ablage); } catch (e) { /* nur intern */ } toast('Kopiert.', 'erfolg'); return true; }); });
  def('bearbeiten.ausschneiden', wahlGrund, function () { return objekte().then(function (z) { if (z.fehler) return schreibe('Ausschneiden', z); B.ablage = R.ohneVerschachtelte(z.a, z.qs).map(function (q) { return Q().ausschnitt(z.a, q); }).join(z.a.zeilenende || '\n'); B.mehr = []; return schreibe('Ausschneiden', R.loeschen(z.a, z.qs), { umbruch: true }); }); });
  def('bearbeiten.einfuegen', function () { return B.ablage ? (hatZiel() ? true : TEXTE.keine) : 'Zuerst ein Element kopieren oder ausschneiden (Text fügt der Browser mit ⌘V selbst ein).'; }, function () { return einsetzen('Einfügen', B.ablage, 'nach'); });
  def('suchen.oeffnen', function () { return LW.hoSuchen ? true : 'Suchen (35l) fehlt.'; }, function () { LW.hoSuchen.oeffne(); return true; });
  /* Objekte */
  def('objekt.loeschen', wahlGrund, function () { return mitObjekten('Löschen', function (a, qs) { B.mehr = []; return R.loeschen(a, qs); }, { umbruch: true }); });
  def('objekt.duplizieren', wahlGrund, function () { return objekte().then(function (z) { return z.fehler ? schreibe('Duplizieren', z) : schreibe('Duplizieren', R.duplizieren(z.a, z.qs[0]), { umbruch: true }); }); });
  [['hoch', 'Nach oben'], ['runter', 'Nach unten']].forEach(function (x) { def('objekt.' + x[0], wahlGrund, function () { return objekte().then(function (z) { return z.fehler ? schreibe(x[1], z) : schreibe(x[1], R.schieben(z.a, z.qs[0], x[0]), { umbruch: true }); }); }); });
  [['vorn', 'In den Vordergrund'], ['vor', 'Eine Ebene nach vorn'], ['zurueck', 'Eine Ebene nach hinten'], ['hinten', 'In den Hintergrund']].forEach(function (x) {
    def('objekt.' + x[0], wahlGrund, function () { return mitObjekten(x[1], function (a, qs) { return R.ebene(a, qs, x[0]); }); });
  });
  def('objekt.gruppieren', function () { return B.mehr.length > 1 ? true : 'Zuerst mehrere Elemente mit Shift-Klick wählen.'; }, function () { return mitObjekten('Gruppieren', function (a, qs) { B.mehr = []; return R.gruppieren(a, qs); }); });
  def('objekt.gruppe-aufheben', function () { var a = O().analyse(), w = O().wahl(); return w && w.q && R.gruppeVon(a, w.q) ? true : TEXTE['keine-gruppe']; }, function () { return objekte().then(function (z) { return z.fehler ? schreibe('Gruppierung aufheben', z) : schreibe('Gruppierung aufheben', R.gruppeAuf(z.a, R.gruppeVon(z.a, z.qs[0]))); }); });
  def('ausrichten.drehen90', wahlGrund, function (arg) { var art = arg === 'links' ? -90 : arg === 'h' || arg === 'v' || arg === 'null' ? arg : 90; return mitObjekten('Drehen', function (a, qs) { return R.drehen(a, qs, art); }); },
    { menu: function () { return [[90, 'Rechts drehen 90°'], ['links', 'Links drehen 90°'], ['h', 'Horizontal spiegeln'], ['v', 'Vertikal spiegeln'], ['null', 'Drehung zurücksetzen']].map(function (x) { return { text: x[1], aktion: function () { B.fuehre('ausrichten.drehen90', x[0]); } }; }); } });
  def('ausrichten.zeigen', wahlGrund, function (arg) { return mitObjekten('Ausrichten', function (a, qs) { return R.ausrichten(a, qs, arg || 'mitte'); }); },
    { menu: function () { return [['links', 'Links ausrichten'], ['mitte', 'Zentrieren'], ['rechts', 'Rechts ausrichten']].map(function (x) { return { text: x[1], aktion: function () { B.fuehre('ausrichten.zeigen', x[0]); } }; }); } });
  def('objekt.anker-inline', wahlGrund, function () { return mitObjekten('Mit Text in Zeile', function (a, qs) { return R.stile(a, qs, { position: null, left: null, top: null, 'z-index': null }); }); });
  def('objekt.frei', wahlGrund, function () { B.zieh = !B.zieh; O().sende({ art: 'ziehmodus', an: B.zieh }); toast(B.zieh ? 'Frei verschieben: Element in der Seite mit der Maus ziehen. Jedes Loslassen ist ein Schritt.' : 'Frei verschieben aus.'); return true; }, { gedrueckt: function () { return B.zieh; } });
  def('objekt.groesse', wahlGrund, function (arg) { return mitObjekten('Grösse', function (a, qs) { var o = {}; o[arg.feld] = arg.wert ? Math.round(arg.wert) + 'px' : null; return R.stile(a, qs, o); }); });
  def('objekt.abstand', wahlGrund, function (arg) { return mitObjekten(arg.feld === 'padding' ? 'Innenabstand' : 'Abstand', function (a, qs) { var o = {}; o[arg.feld] = arg.wert ? arg.wert + 'pt' : null; return R.stile(a, qs, o); }); });
  def('objekt.rahmen', wahlGrund, function (arg) { return mitObjekten('Rahmen', function (a, qs) { return R.stile(a, qs, { border: arg ? '1px solid ' + arg : null }); }); },
    { oeffne: function (anker) { farbMenu(anker, 'Rahmen', function (f) { B.fuehre('objekt.rahmen', f); }, 'Kein Rahmen'); } });
  def('objekt.hintergrund', wahlGrund, function (arg) { return mitObjekten('Hintergrund', function (a, qs) { return R.stile(a, qs, { 'background-color': arg }); }); },
    { oeffne: function (anker) { farbMenu(anker, 'Hintergrund', function (f) { B.fuehre('objekt.hintergrund', f); }, 'Kein Hintergrund'); } });
  /* Tabelle */
  function tabelle() { return O().holeAuswahl().then(function (m) { var a = O().analyse(), w = O().wahl(), t = m && m.q && !m.grund ? R.tabelle(a, m.q, m.i0) : null; if (!t && w && w.q) t = R.tabelle(a, w.q); return t ? { a: a, t: t } : { fehler: 'tabelle' }; }); }
  function tabGrund() { var a = O().analyse(), w = O().wahl(); return (w && w.q && R.tabelle(a, w.q)) || (B.sel && B.sel.q && R.tabelle(a, B.sel.q, B.sel.i0)) ? true : TEXTE.tabelle; }
  [['zeile-oben', 'Zeile oberhalb', function (a, t) { return R.zeileEin(a, t, 'oben'); }], ['zeile-unten', 'Zeile unterhalb', function (a, t) { return R.zeileEin(a, t, 'unten'); }],
   ['spalte-links', 'Spalte links', function (a, t) { return R.spalteEin(a, t, 'links'); }], ['spalte-rechts', 'Spalte rechts', function (a, t) { return R.spalteEin(a, t, 'rechts'); }],
   ['zeile-weg', 'Zeile löschen', R.zeileWeg], ['spalte-weg', 'Spalte löschen', R.spalteWeg], ['kopfzeile', 'Kopfzeile', R.kopfzeile]].forEach(function (x) {
    def('tabelle.' + x[0], tabGrund, function () { return tabelle().then(function (z) { return z.fehler ? schreibe(x[1], z) : schreibe(x[1], x[2](z.a, z.t), { umbruch: true }); }); });
  });
  def('tabelle.beschriftung', tabGrund, function () { return tabelle().then(function (z) { if (z.fehler) return schreibe('Beschriftung', z); return ui.eingabe('Tabelle beschriften', 'Beschriftung', 'Tabelle 1', 'Einfügen').then(function (v) { return v ? schreibe('Beschriftung', R.beschriftung(z.a, z.t, v), { umbruch: true }) : false; }); }); });
  BEF['bild.beschriftung'] = { aktiv: wahlGrund, tun: function () { return ui.eingabe('Beschriftung', 'Text', 'Abbildung 1', 'Einfügen').then(function (v) { return v ? einsetzen('Beschriftung', '<p class="beschriftung">' + R.escT(v) + '</p>', 'nach') : false; }); } };
  /* Einfügen */
  function einfuegenArt(art) { return K() && K().einfuegenArt ? (K().einfuegenArt(art, 'nach'), true) : false; }
  def('tabelle.einfuegen', function () { return K() ? zielGrund() : 'Einfügen (35k) fehlt.'; }, function () { return einfuegenArt('table'); });
  BEF['tabelle.werkzeug'] = BEF['tabelle.einfuegen'];
  def('form.einfuegen', zielGrund, function (arg) { var f = R.FORMEN[arg || 'rechteck']; return f ? einsetzen('Form', '<p>' + f + '</p>', 'nach') : false; },
    { menu: function () { return Object.keys(R.FORMEN).map(function (k) { return { text: k.replace('-', ' '), aktion: function () { B.fuehre('form.einfuegen', k); } }; }); } });
  def('textrahmen.neu', zielGrund, function () { return einsetzen('Textfeld', R.textfeld('Text'), 'nach'); });
  def('seite.neu', function () { return R.seiten(O().analyse()).length ? true : TEXTE.seite; }, function () {
    var a = O().analyse(), w = O().wahl(), p = (w && w.q && R.seiteVon(a, w.q)) || (B.sel && B.sel.q && R.seiteVon(a, B.sel.q)) || R.seiten(a).slice(-1)[0];
    return schreibe('Neue Seite', R.neueSeite(a, p), { umbruch: true });
  });
  def('seite.duplizieren', function () { return hatZiel() && R.seiten(O().analyse()).length ? true : TEXTE.seite; }, function () {
    var a = O().analyse(), w = O().wahl(), p = (w && w.q && R.seiteVon(a, w.q)) || (B.sel && B.sel.q && R.seiteVon(a, B.sel.q));
    return p ? schreibe('Seite duplizieren', R.duplizieren(a, p), { umbruch: true }) : schreibe('Seite duplizieren', { fehler: 'wahl' });
  });
  def('einfuegen.panel', function () { return K() ? true : 'Einfügen (35k) fehlt.'; }, function (arg) {
    if (arg === 'bilder') { if (K().bildWaehlen) K().bildWaehlen('nach'); return true; }
    if (arg === 'tabellen') return einfuegenArt('table');
    if (arg === 'formen') return B.fuehre('form.einfuegen', 'rechteck');
    if (arg === 'text') return B.fuehre('textrahmen.neu');
    if (arg === 'symbole') { zeichenMenu(document.activeElement); return true; }
    if (arg === 'verzeichnisse') return B.fuehre('verzeichnis.einfuegen', 'inhalt');
    if (arg === 'seiten') return B.fuehre('seite.neu');
    if (K().htmlDialog) { K().htmlDialog('nach'); return true; }
    return false;
  });
  def('sonderzeichen.zeigen', zielGrund, function () { zeichenMenu(document.activeElement); return true; }, { oeffne: function (anker) { zeichenMenu(anker); } });
  def('verzeichnis.einfuegen', zielGrund, function (arg) {
    if (arg && arg !== 'inhalt') { toast('Abbildungs- und Tabellenverzeichnis: noch nicht gebaut (Beschriftungen haben keine feste Form in fremden HTML).'); return false; }
    var h = R.inhaltsverzeichnis(O().analyse()); if (!h) { toast('Keine Überschriften mit id gefunden (Sprungziele). Das Verzeichnis braucht sie.'); return false; }
    return einsetzen('Inhaltsverzeichnis', h, 'vor');
  });
  BEF['verzeichnis.zeigen'] = { aktiv: zielGrund, tun: function () { return B.fuehre('verzeichnis.einfuegen', 'inhalt'); } };
  /* Links und Verweise */
  function linkDialog(titel, nurIntern) {
    return texte().then(function (z) {
      if (z.fehler) return schreibe(titel, z);
      var alt = R.linkVon(z.a, z.m) || '', ziele = R.ziele(z.a).slice(0, 40);
      if (nurIntern) {
        if (!ziele.length) { toast('Die Datei hat keine Sprungziele (Elemente mit id).'); return false; }
        return new Promise(function (ok) { menuBei(document.activeElement, ziele.map(function (x) { return { text: '#' + x.id + (x.text ? ' · ' + x.text : ''), aktion: function () { ok(schreibe(titel, R.link(z.a, z.m, '#' + x.id))); } }; }), 'Sprungziel wählen'); });
      }
      return ui.eingabe(titel, 'Adresse (https://… oder #ziel)', alt || 'https://', 'Verknüpfen').then(function (v) { return v ? schreibe(titel, R.link(z.a, z.m, v.trim())) : false; });
    });
  }
  def('link.einfuegen', zielGrund, function () { return linkDialog('Link', false); }, { menu: function () { return [{ text: 'Link …', aktion: function () { linkDialog('Link', false); } }, { text: 'Verweis auf Sprungziel …', aktion: function () { linkDialog('Verweis', true); } }, 'trenner', { text: 'Link entfernen', aktion: function () { mitText('Link entfernen', R.linkWeg); } }]; } });
  def('verweis.einfuegen', zielGrund, function () { return linkDialog('Verweis', true); });
  BEF['sprungknopf.einfuegen'] = BEF['verweis.einfuegen'];
  /* Kommentare (Vorschlag: data-lw-kommentar; anders: HTML-Kommentar) */
  def('kommentar.neu', wahlGrund, function () {
    return ui.eingabe('Kommentar', 'Text (bleibt unsichtbar in der Datei)', '', 'Speichern').then(function (v) {
      if (!v) return false;
      return objekte().then(function (z) { if (z.fehler) return schreibe('Kommentar', z); return schreibe('Kommentar', B.vorschlag.kommentar === 'html-kommentar' ? R.kommentarHtml(z.a, z.qs[0], v) : R.attrs(z.a, z.qs.slice(0, 1), R.MARKER.kommentar, v), { ansicht: 'struktur' }); });
    });
  });
  function springe(name, richtung) {
    var a = O().analyse(), l = R.mitMarker(a, name); if (!l.length) { toast(TEXTE.leer); return false; }
    var w = O().wahl(), akt = w && w.q || 0, z = richtung > 0 ? l.filter(function (q) { return q > akt; })[0] || l[0] : l.filter(function (q) { return q < akt; }).slice(-1)[0] || l[l.length - 1];
    O().waehle(z); toast(String(R.attr(a, z, name)), 'hinweis'); return true;
  }
  function hatKommentare() { var a = O().analyse(); return R.mitMarker(a, R.MARKER.kommentar).length ? true : 'Die Datei hat keine Kommentare (data-lw-kommentar).'; }
  def('kommentar.naechster', hatKommentare, function () { return springe(R.MARKER.kommentar, 1); });
  def('kommentar.vorheriger', hatKommentare, function () { return springe(R.MARKER.kommentar, -1); });
  def('kommentar.zeigen', hatKommentare, function () { var a = O().analyse(); menuBei(document.activeElement, R.mitMarker(a, R.MARKER.kommentar).map(function (q) { return { text: R.attr(a, q, R.MARKER.kommentar), aktion: function () { O().waehle(q); } }; }).concat(['trenner', { text: 'Kommentar am gewählten Element löschen', aktion: function () { mitObjekten('Kommentar löschen', function (a2, qs) { return R.attrs(a2, qs, R.MARKER.kommentar, null); }); } }]), 'Kommentare'); return true; });
  BEF['kommentar.band'] = BEF['kommentar.zeigen'];
  /* Kennzeichen (data-lw-…): Ebene, Sperren, nicht drucken, Stichwort, Fassung, Notiz */
  function markerBefehl(id, name, titel, frage) {
    def(id, wahlGrund, function (arg) {
      var w = arg;
      var p = frage && w === undefined ? ui.eingabe(titel, frage, '', 'Setzen') : Promise.resolve(w === undefined ? '' : w);
      return p.then(function (v) { if (v === null || v === undefined || v === false) return false; return mitObjekten(titel, function (a, qs) { var alle = qs.every(function (q) { return R.attr(a, q, name) != null; }); return R.attrs(a, qs, name, alle && !frage ? null : String(v)); }); });
    }, { gedrueckt: function () { var a = O().analyse(), w = O().wahl(); return !!(w && w.q && R.attr(a, w.q, name) != null); } });
  }
  markerBefehl('objekt.sperren', R.MARKER.gesperrt, 'Sperren', null);
  markerBefehl('objekt.nicht-drucken', R.MARKER.nichtDrucken, 'Nicht drucken', null);
  markerBefehl('objekt.ebene', R.MARKER.ebene, 'Ebene', 'Name der Ebene');
  markerBefehl('stichwort.setzen', R.MARKER.stichwort, 'Stichwort', 'Stichwort');
  markerBefehl('fassung.setzen', R.MARKER.fassung, 'Fassung', 'Fassung (lehrperson oder lernende)');
  markerBefehl('notiz.setzen', R.MARKER.notiz, 'Notiz', 'Notiz (unsichtbar)');
  def('stichworte.zeigen', function () { return R.mitMarker(O().analyse(), R.MARKER.stichwort).length ? true : 'Keine Stichworte (data-lw-stichwort) in der Datei.'; }, function () { var a = O().analyse(); menuBei(document.activeElement, R.mitMarker(a, R.MARKER.stichwort).map(function (q) { return { text: R.attr(a, q, R.MARKER.stichwort), aktion: function () { O().waehle(q); } }; }), 'Stichworte'); return true; });
  /* Seite (Entwurf) */
  function seitenGrund() { return R.seiten(O().analyse()).length ? true : TEXTE.seite; }
  def('seite.farbe', seitenGrund, function (arg) { if (arg === undefined) return false; var a = O().analyse(); return schreibe('Seitenfarbe', R.stile(a, R.seiten(a), { 'background-color': arg })); },
    { oeffne: function (anker) { farbMenu(anker, 'Seitenfarbe (alle Seiten)', function (f) { B.fuehre('seite.farbe', f); }, 'Keine Farbe'); } });
  /* Ansicht und Überprüfen */
  def('zoom.100', function () { return true; }, function () { return zoom(1); });
  def('zoom.einpassen', function () { return true; }, function () { var h = O().huelle(), b = h && h.querySelector('.lw-ho-buehne'), f = h && h.querySelector('.lw-ho-buehne iframe'); if (!b || !f) return false; var w = f.contentDocument && f.contentDocument.documentElement ? f.contentDocument.documentElement.scrollWidth : 0; return zoom(w ? Math.max(0.3, Math.min(2, (b.clientWidth - 16) / w)) : 1); });
  function zoom(z) { var h = O().huelle(), f = h && h.querySelector('.lw-ho-buehne iframe'); if (!f) return false; B.zoom = z; f.style.zoom = z === 1 ? '' : String(Math.round(z * 100) / 100); toast('Zoom ' + Math.round(z * 100) + ' %'); return true; }
  def('zaehlen.zeigen', function () { return true; }, function () {
    var a = O().analyse(), t = [];
    (function lauf(n) { (n.childNodes || []).forEach(function (k) { if (k.nodeName === '#text') t.push(k.value); else if (k.tagName && !/^(script|style|template|head)$/.test(k.tagName)) lauf(k); }); })(a.doc);
    var s = t.join(' ').replace(/\s+/g, ' ').trim();
    toast('Wörter: ' + (s ? s.split(' ').length : 0) + ' · Zeichen: ' + s.length + ' (aus der HTML, ohne Skripttext)', 'hinweis'); return true;
  });
  def('verlauf.zeigen', function () { return true; }, function () { var v = O().verlaufStand(); toast('Verlauf: ' + v.rueck + ' Schritt(e) rückgängig, ' + v.vor + ' wiederholbar' + (v.letzter ? ' · zuletzt «' + v.letzter + '»' : ''), 'hinweis'); return true; });
  def('bearbeiten.rueckgaengig', function () { var v = O().verlaufStand(); return v && v.rueck ? true : 'Nichts rückgängig zu machen.'; }, function () { O().rueckgaengig(); return true; });
  def('bearbeiten.wiederholen', function () { var v = O().verlaufStand(); return v && v.vor ? true : 'Nichts zu wiederholen.'; }, function () { O().wiederholen(); return true; });
  def('muster.ansicht', seitenGrund, function () {
    var a = O().analyse(), p = R.seiten(a)[0]; O().waehle(p);
    toast('Musteransicht (Vorschlag): die erste Seite ist gewählt. Ihre Stilregeln rechts unter «Stil» gelten für alle Seiten mit derselben Klasse.', 'hinweis'); return true;
  });

  /* ---------- Gründe für alles, was (noch) nicht gebaut ist ---------- */
  var NUR_WERKZEUG = 'Gilt nur für Dokumente im Werkzeug. Im Original-Modus gibt es dafür kein Gegenstück in der HTML.';
  var NUR_ANSICHT = 'Nur Ansicht im Werkzeug-Modell; die Vorschau des Originals zeigt die Datei, wie der Browser sie druckt.';
  var GRUND = {
    'ansicht.absatzmarken': NUR_ANSICHT, 'lineal.zeigen': NUR_ANSICHT, 'navigation.zeigen': 'Gliederung: rechts die Spalte «Aufbau» zeigt die Elemente der Datei.', 'objekt.einrasten': NUR_ANSICHT,
    'hilfslinien.zeigen': NUR_ANSICHT, 'hilfslinien.sperren': NUR_ANSICHT, 'raster.zeigen': NUR_ANSICHT, 'raster.ausrichten': NUR_ANSICHT, 'grundlinie.zeigen': NUR_ANSICHT, 'sprache.wellen': NUR_ANSICHT,
    'ansicht.lernende': 'Die Lernenden-Ansicht gilt für Werkzeug-Dokumente; im Original den Knopf «Vorschau» oben nutzen.', 'seiten.sortieren': 'Seiten verschieben: Seite anklicken, dann «Nach oben/unten» im Reiter Element.',
    'projekt.speichern': NUR_WERKZEUG, 'projekt.laden': NUR_WERKZEUG, 'import.html': 'Ein HTML-Original ist schon offen.', 'fassungen.zeigen': NUR_WERKZEUG,
    'objektformat.neu': 'Objektformate: noch nicht gebaut (Aufwand mittel: Klasse + 35j-Regel aus dem gewählten Element).', 'objektformat.schnell': 'Objektformate: noch nicht gebaut.',
    'fluss.umschalten': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).', 'fluss.verbinden': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).',
    'auswahlbereich.zeigen': 'Auswahlbereich: rechts die Spalte «Aufbau» listet alle Elemente; Shift-Klick wählt mehrere.',
    'formel.einfuegen': 'Formel: noch nicht gebaut (Aufwand mittel: MathML-Dialog).', 'schaubild.einfuegen': 'Schaubild: noch nicht gebaut (Aufwand gross).', 'schaubild.dossier': 'Schaubild: noch nicht gebaut (Aufwand gross).',
    'diagramm.einfuegen': 'Diagramm: noch nicht gebaut (Aufwand gross).', 'mermaid.einfuegen': 'Mermaid: noch nicht gebaut (braucht ein Skript in der Datei).',
    'baustein.speichern': 'Bausteine: noch nicht gebaut (Aufwand mittel).', 'bausteine.zeigen': 'Bausteine: noch nicht gebaut (Aufwand mittel).', 'varianten.zeigen': 'Varianten: noch nicht gebaut.',
    'autotext.einfuegen': 'Autotext: noch nicht gebaut (Aufwand klein).', 'autotext.zeigen': 'Autotext: noch nicht gebaut.', 'felder.zeigen': 'Felder: oben «Felder» im Kopf des Original-Modus (35h).',
    'serie.zeigen': 'Seriendruck gibt es für HTML nicht (nicht übertragbar).', 'kopffuss.zeigen': 'Kopf- und Fusszeile: im Original Teil jeder Seite; direkt in der Seite bearbeiten. «Auf allen Seiten gleich»: noch nicht gebaut.',
    'medium.einfuegen': 'Audio/Video: noch nicht gebaut (Aufwand klein).', 'glossar.einfuegen': 'Glossar: noch nicht gebaut.', 'literatur.einfuegen': 'Literatur: noch nicht gebaut.', 'sprungkarten.einfuegen': 'Sprungkarten: noch nicht gebaut.',
    'nachschlagen.galerie': 'Nachschlagen: noch nicht gebaut.', 'vorlagenpaket.zeigen': NUR_WERKZEUG, 'blattdesign.zeigen': NUR_WERKZEUG, 'design.zeigen': 'Designs: gelten für Werkzeug-Dokumente; im Original die Stilregeln rechts (35j).', 'design.anwenden': 'Designs: gelten für Werkzeug-Dokumente.',
    'seite.wasserzeichen': 'Wasserzeichen: noch nicht gebaut (Aufwand klein: Hintergrundbild der Seiten).', 'seite.quer': 'Querformat: noch nicht gebaut (Aufwand mittel: @page und Seitenmasse in 35j).', 'seite.doppelseiten': 'Doppelseiten: noch nicht gebaut.',
    'tabs.dialog': 'Tabstopps: noch nicht gebaut (Davids Ja: Annäherung mit Füllpunkten folgt).', 'fussnote.band': 'Fussnoten: noch nicht gebaut (Aufwand mittel).', 'fussnoten.zeigen': 'Fussnoten: noch nicht gebaut.',
    'verweise.zeigen': 'Verweise: «Verweis» setzt Links auf Sprungziele; eine Liste ist noch nicht gebaut.', 'spruenge.zeigen': 'Sprünge: noch nicht gebaut.', 'verzeichnis.kuerzel': 'Verzeichnis-Kürzel: noch nicht gebaut.',
    'sprache.pruefen': 'Rechtschreibung: noch nicht gebaut für das Original (Aufwand mittel).', 'hilfe.grammatik': 'Grammatik: noch nicht gebaut.', 'hilfe.synonyme': 'Synonyme: noch nicht gebaut.', 'sprache.lesbarkeit': 'Lesbarkeit: noch nicht gebaut.',
    'stilsuche.zeigen': 'Stilsuche: noch nicht gebaut.', 'pruefregeln.zeit': 'Zeitbilanz: noch nicht gebaut (nur lesend, Aufwand mittel).', 'barrierefrei.pruefen': 'Barrierefreiheit: noch nicht gebaut für das Original.', 'pruefregeln.zeigen': 'Prüfregeln: noch nicht gebaut (nur lesend).',
    'pruefregeln.lernziele': 'Lernziele: noch nicht gebaut (nur lesend).', 'vorlesen.zeigen': 'Vorlesen: noch nicht gebaut.', 'hilfe.uebersetzen': 'Übersetzen: noch nicht gebaut.', 'sprache.pruefsprache': 'Prüfsprache: noch nicht gebaut (lang-Attribut).',
    'vergleich.zeigen': 'Vergleichen: noch nicht gebaut.', 'schutz.zeigen': 'Schutz: «Sperren» im Reiter Element setzt data-lw-gesperrt; ein Dialog ist noch nicht gebaut.', 'fassung.zeigen': 'Fassung: «Fassung» im Reiter Element setzt data-lw-fassung; die Umschaltung ist noch nicht gebaut.',
    'notizen.zeigen': 'Notizen: «Notiz» im Reiter Element setzt data-lw-notiz; die Ansicht ist noch nicht gebaut.', 'zeichnen.zeigen': 'Zeichnen: noch nicht gebaut.', 'aufnahme.zeigen': 'Aufnahme: nur Ansicht; noch nicht gebaut.',
    'pdfwerkstatt.zeigen': 'PDF-Werkstatt: für das Original «PDF» oben im Kopf (35i/35m).', 'export.docx': 'Word-Export aus dem Original: noch nicht gebaut.', 'import.docx': NUR_WERKZEUG, 'randreiter.zeigen': 'Randreiter: noch nicht gebaut.', 'randreiter.umschalten': 'Randreiter: noch nicht gebaut.',
    'objekt.einfuegen': 'Objekt einfügen: «Einfügen» → HTML (35k).', 'objekt.einfuegen-original': 'Objekt einfügen: «Einfügen» → HTML (35k).'
  };
  var DURCH = /^(ho\.|befehlsfeld|einstellungen|hilfe\.(zeigen|tasten|ueber)|app\.|band\.|anzeige\.|export\.pdf|export\.broschuere)/;
  B.betroffen = function (id) { return !!id && !DURCH.test(id); };
  B.aktiv = function (id) {
    var b = BEF[id];
    if (b) { if (!O().analyse()) return 'Das Original lädt noch.'; try { var a = b.aktiv(); return a === undefined ? true : a; } catch (e) { return 'Das geht gerade nicht.'; } }
    return GRUND[id] || 'Im Original-Modus noch nicht gebaut.';
  };
  B.status = function (id) { return BEF[id] ? 'aktiv' : GRUND[id] ? (/noch nicht gebaut/.test(GRUND[id]) ? 'noch nicht gebaut' : 'deaktiviert') : 'noch nicht gebaut'; };
  B.grundText = function (id) { return BEF[id] ? null : GRUND[id] || 'Im Original-Modus noch nicht gebaut.'; };
  B.befehle = function () { return Object.keys(BEF); };
  B.fuehre = function (id, arg) {
    var g = B.aktivMit(id, arg);
    if (g !== true) { toast(typeof g === 'string' ? g : 'Das geht gerade nicht.'); return false; }
    try { var r = BEF[id].tun(arg); if (r && r.then) r.then(null, function (e) { console.error('LW hoBand ' + id, e); toast('«' + id + '» ging nicht.', 'fehler'); }); return r; }
    catch (e) { console.error('LW hoBand ' + id, e); toast('«' + id + '» ging nicht.', 'fehler'); return false; }
  };

  /* ---------- Haken für 14d (// nacht-band) ---------- */
  function befehlVon(t) { return t.f ? (LW.echt && LW.echt[t.f]) || ('funktion:' + t.f) : (t.b || t.haken); }
  B.befehlVon = befehlVon;
  /* Gründe je Argument (ein Befehl, mehrere Knöpfe) */
  var ARG_GRUND = { 'einfuegen.panel|schaubilder': GRUND['schaubild.einfuegen'], 'einfuegen.panel|diagramme': GRUND['diagramm.einfuegen'], 'einfuegen.panel|piktogramme': 'Piktogramme: noch nicht gebaut (Aufwand klein: Bild einfügen nutzen).',
    'einfuegen.panel|bausteine': GRUND['bausteine.zeigen'], 'einfuegen.panel|nachschlagen': GRUND['nachschlagen.galerie'], 'einfuegen.panel|felder': GRUND['felder.zeigen'] };
  B.aktivMit = function (id, arg) { var g = B.aktiv(id); return g === true && arg != null && ARG_GRUND[id + '|' + arg] ? ARG_GRUND[id + '|' + arg] : g; };
  B.grund = function (t) { var id = befehlVon(t); if (!id || !B.betroffen(id)) return undefined; var g = B.aktivMit(id, t.arg); return g === true ? null : g; };
  B.gedrueckt = function (t) { var b = BEF[befehlVon(t)]; return b && b.gedrueckt ? !!b.gedrueckt() : null; };
  /* Klick: true = erledigt (14d tut nichts mehr). Eigene Menüs gehen vor die des Werkzeugs. */
  B.klick = function (t, anker, nurMenu) {
    if (!B.an()) return false;
    var id = befehlVon(t); if (!id || !B.betroffen(id)) return false;
    var g = B.aktivMit(id, t.arg), b = BEF[id];
    if (g !== true) { toast(typeof g === 'string' ? g : 'Das geht gerade nicht.'); return true; }
    if (b.oeffne && (nurMenu || !t.geteilt)) { b.oeffne(anker); return true; }
    if (b.menu && (nurMenu || (!t.geteilt && (t.menu || t.oeffne)))) { menuBei(anker, b.menu()); return true; }
    if (!b.oeffne && !b.menu && (t.menu || t.oeffne) && (nurMenu || !t.geteilt)) {   // Menü des Werkzeugs: Einträge laufen über LW.fuehreAus (umgeleitet)
      if (t.oeffne) t.oeffne(anker); else menuBei(anker, t.menu());
      return true;
    }
    B.fuehre(id, t.arg); return true;
  };
  var ZAHL = { 'einzug-links': ['margin-left', 'cm'], 'einzug-rechts': ['margin-right', 'cm'], 'abstand-davor': ['margin-top', 'pt'], 'abstand-danach': ['margin-bottom', 'pt'] };
  function zahlZiel() { var a = O().analyse(), w = O().wahl(), q = B.sel && B.sel.q && !B.sel.grund ? R.vonTag(a, B.sel.q, R.BLOCK) || B.sel.q : w && w.q; return a && q ? { a: a, q: q } : null; }
  B.zahl = function (t) {
    var z = ZAHL[t.zahl]; if (!z) return { grund: 'Im Original-Modus noch nicht gebaut.' };
    return {
      grund: hatZiel() ? null : TEXTE.keine,
      lese: function () { var zz = zahlZiel(); if (!zz) return 0; var v = R.stilWert(zz.a, zz.q, z[0]); return v && new RegExp('^-?[\\d.]+' + z[1] + '$').test(v) ? parseFloat(v) : 0; },
      schreibe: function (v) { mitBloecken(t.label || 'Abstand', function (a, qs) { var o = {}; o[z[0]] = v ? v + z[1] : null; return R.stile(a, qs, o); }); }
    };
  };

  /* ---------- Umleitung von LW.befehlAktiv / LW.fuehreAus und den Band-Helfern (nur solange offen) ---------- */
  var umgeleitet = false;
  function leiteUm() {
    if (umgeleitet) return; umgeleitet = true;
    var altA = LW.befehlAktiv, altF = LW.fuehreAus;
    LW.befehlAktiv = function (id) { return B.an() && B.betroffen(id) ? B.aktiv(id) : altA.apply(this, arguments); };
    LW.fuehreAus = function (id, arg) { return B.an() && B.betroffen(id) ? B.fuehre(id, arg) : altF.apply(this, arguments); };
    var D = LW.direkt;
    if (D) {
      var dB = D.befehl, dZ = D.ziel, dW = D.wert;
      D.befehl = function (f) { return B.an() ? ({ schrift: 'text.schrift', groesse: 'text.groesse', farbe: 'text.farbe', zeilenhoehe: 'text.zeilenabstand' }[f] || 'text.' + f) : dB.apply(this, arguments); };
      D.ziel = function (f) { if (!B.an()) return dZ.apply(this, arguments); return hatZiel() ? (B.sel && B.sel.q && !B.sel.grund ? 'markierter Text' : 'gewähltes Element') : null; };
      D.wert = function (f) { if (!B.an()) return dW.apply(this, arguments); return B.sel ? (f === 'schrift' ? B.sel.schrift || null : f === 'groesse' ? B.sel.groesse || null : null) : null; };
    }
    var H = LW.bandHilfen;
    if (H) ['befehlFuer', 'zielText', 'zielWert', 'zielName'].forEach(function (n) {
      var alt = H[n]; if (typeof alt !== 'function') return;
      H[n] = function (f) {
        if (!B.an()) return alt.apply(this, arguments);
        if (n === 'befehlFuer') return LW.direkt.befehl(f);
        if (n === 'zielText') return LW.direkt.ziel(f);
        if (n === 'zielWert') return LW.direkt.wert(f) || (f === 'groesse' ? 11 : null);
        return null;
      };
    });
    if (typeof LW.vorlagenListe === 'function') { var vL = LW.vorlagenListe; LW.vorlagenListe = function () { return B.an() ? B.vorlagen() : vL.apply(this, arguments); }; }
    if (typeof LW.aktuelleVorlage === 'function') { var aV = LW.aktuelleVorlage; LW.aktuelleVorlage = function () { if (!B.an()) return aV.apply(this, arguments); var a = O().analyse(), w = O().wahl(), q = B.sel && B.sel.q && !B.sel.grund ? R.vonTag(a, B.sel.q, ['p', 'h1', 'h2', 'h3', 'h4']) : w && w.q; return q ? 'tag:' + a.el[q - 1].tagName : null; }; }
    if (LW.bandKontext && LW.bandKontext.stand) { var st = LW.bandKontext.stand; LW.bandKontext.stand = function () { var s = st.apply(this, arguments) || { ids: [] }; if (!B.an()) return s; return { ids: (s.ids || []).concat(hatWahl() ? ['ho-element'] : []), art: s.art, hoTabelle: tabGrund() === true }; }; }
  }

  /* ---------- Kontextreiter «Element» ---------- */
  function element() {
    var T = LW.bandO_T, G = LW.bandO_G; if (!T || !G || !LW.BAND_O || !LW.BAND_O.kontext) return;
    if (LW.BAND_O.kontext.some(function (r) { return r.id === 'k-ho-element'; })) return;
    function K2(b, kurz, sym, x) { var o = { b: b, kurz: kurz, sym: sym, gr: 'k' }; if (x) Object.keys(x).forEach(function (k) { o[k] = x[k]; }); return T(o); }
    LW.BAND_O.kontext.push({ id: 'k-ho-element', name: 'Element', kontext: true, wennDa: function (s) { return B.an() && s && s.ids && s.ids.indexOf('ho-element') >= 0; }, gruppen: [
      G('ho-el-bearb', [{ stapel: [K2('objekt.duplizieren', 'Duplizieren', 'kopieren'), K2('objekt.loeschen', 'Löschen', 'papierkorb'), K2('objekt.frei', 'Frei verschieben', 'verschieben')] },
        { stapel: [K2('objekt.hoch', 'Nach oben', 'pfeil-hoch'), K2('objekt.runter', 'Nach unten', 'pfeil-runter'), K2('objekt.anker-inline', 'In Zeile', 'anker')] }], { name: 'Bearbeiten', prio: 1 }),
      G('ho-el-format', [{ stapel: [K2('objekt.hintergrund', 'Hintergrund', 'farbeimer', { pfeil: true }), K2('objekt.rahmen', 'Rahmen', 'rahmen', { pfeil: true })] },
        { titel: 'Grösse', zahlen: [{ zahl: 'ho-breite', label: 'Breite:', einheit: 'px', min: 0, max: 3000, schritt: 10 }, { zahl: 'ho-hoehe', label: 'Höhe:', einheit: 'px', min: 0, max: 3000, schritt: 10 }] },
        { titel: 'Abstand', zahlen: [{ zahl: 'ho-innen', label: 'Innen:', einheit: 'Pt.', min: 0, max: 100, schritt: 1 }, { zahl: 'ho-aussen', label: 'Aussen:', einheit: 'Pt.', min: 0, max: 100, schritt: 1 }] }], { name: 'Format', prio: 2 }),
      G('ho-el-anordnen', [{ stapel: [K2('objekt.vorn', 'Vordergrund', 'vorn'), K2('objekt.hinten', 'Hintergrund', 'hinten'), K2('ausrichten.zeigen', 'Ausrichten', 'ausrichten', { pfeil: true })] },
        { stapel: [K2('objekt.gruppieren', 'Gruppieren', 'gruppe'), K2('objekt.gruppe-aufheben', 'Gruppe auflösen', 'gruppe'), K2('ausrichten.drehen90', 'Drehen', 'drehen', { pfeil: true })] }], { name: 'Anordnen', prio: 3 }),
      G('ho-el-kennz', [{ stapel: [K2('kommentar.neu', 'Kommentar', 'sprechblase'), K2('objekt.sperren', 'Sperren', 'schloss'), K2('objekt.nicht-drucken', 'Nicht drucken', 'drucker')] },
        { stapel: [K2('objekt.ebene', 'Ebene', 'ebenen'), K2('fassung.setzen', 'Fassung', 'fassung'), K2('notiz.setzen', 'Notiz', 'notizbuch')] }], { name: 'Kennzeichen', prio: 4 }),
      G('ho-el-tabelle', [{ stapel: [K2('tabelle.zeile-oben', 'Zeile oben', 'tabelle'), K2('tabelle.zeile-unten', 'Zeile unten', 'tabelle'), K2('tabelle.zeile-weg', 'Zeile löschen', 'tabelle')] },
        { stapel: [K2('tabelle.spalte-links', 'Spalte links', 'tabelle'), K2('tabelle.spalte-rechts', 'Spalte rechts', 'tabelle'), K2('tabelle.spalte-weg', 'Spalte löschen', 'tabelle')] },
        { stapel: [K2('tabelle.kopfzeile', 'Kopfzeile', 'tabelle'), K2('tabelle.beschriftung', 'Beschriftung', 'beschriftung')] }], { name: 'Tabelle', prio: 5 })
    ] });
  }
  var ZAHL_EL = { 'ho-breite': ['width', 'px'], 'ho-hoehe': ['height', 'px'], 'ho-innen': ['padding', 'pt'], 'ho-aussen': ['margin', 'pt'] };
  var zahlAlt = B.zahl;
  B.zahl = function (t) {
    var z = ZAHL_EL[t.zahl]; if (!z) return zahlAlt(t);
    return { grund: hatWahl() ? null : TEXTE.wahl,
      lese: function () { var a = O().analyse(), w = O().wahl(); if (!a || !w || !w.q) return 0; var v = R.stilWert(a, w.q, z[0]); return v && new RegExp('^[\\d.]+' + z[1] + '$').test(v) ? parseFloat(v) : 0; },
      schreibe: function (v) { mitObjekten(t.label || 'Grösse', function (a, qs) { var o = {}; o[z[0]] = v ? v + z[1] : null; return R.stile(a, qs, o); }); } };
  };

  /* ---------- Gründe an Teilen ohne eigene Kennung (Pfeil ▾, Schriftfeld, Kataloge): jedes graue Teil sagt warum ---------- */
  var GM = 'data-lw-ho-grund';
  function grundSetzen(e, g) { if (g) { if (e.getAttribute('aria-description') !== g) e.setAttribute('aria-description', g); e.setAttribute(GM, ''); } }
  function teileBegruenden() {
    var band = document.getElementById('lw-band'); if (!band) return;
    if (!B.an()) { band.querySelectorAll('[' + GM + ']').forEach(function (e) { e.removeAttribute('aria-description'); e.removeAttribute(GM); }); return; }
    band.querySelectorAll('#lw-band-o-inhalt [aria-disabled="true"]').forEach(function (e) {
      if (e.getAttribute('aria-description') && !e.hasAttribute(GM)) return;
      var g = null, h = e.previousElementSibling;
      if (h && (h.getAttribute('aria-description'))) g = h.getAttribute('aria-description');
      else if (e.closest('.lw-bo-feld-huelle--schrift') || /Schriftgr/.test(e.getAttribute('aria-label') || '')) { var a = B.aktiv('text.schrift'); g = a === true ? null : a; }
      else if (e.getAttribute('role') === 'option' || e.closest('[class*="katalog"]')) { var d = e.closest('[data-katalog]'), k = d && d.getAttribute('data-katalog'); var a2 = /design/.test(k || '') || (LW.bandO.aktiv && LW.bandO.aktiv() === 'entwurf') ? GRUND['design.anwenden'] : B.aktiv('vorlage.setzen'); g = a2 === true ? null : a2; }
      grundSetzen(e, g || 'Im Original-Modus: siehe Hauptknopf daneben.');
    });
    band.querySelectorAll('[' + GM + ']:not([aria-disabled="true"])').forEach(function (e) { e.removeAttribute('aria-description'); e.removeAttribute(GM); });
  }
  B.teileBegruenden = teileBegruenden;
  var begruendetAn = false;

  /* ---------- Band in die Hülle und zurück ---------- */
  var platz = null;
  function bandRein(huelle) {
    var band = document.getElementById('lw-band'); if (!band || !huelle) return;
    if (!platz) platz = { eltern: band.parentNode, nach: band.nextSibling };
    var koerper = huelle.querySelector('.lw-ho-koerper');
    huelle.insertBefore(band, koerper || null);
    band.classList.add('lw-band--ho');
    zeichne(true);
  }
  function bandRaus() {
    var band = document.getElementById('lw-band'); if (!band || !platz) return;
    platz.eltern.insertBefore(band, platz.nach && platz.nach.parentNode === platz.eltern ? platz.nach : null);
    band.classList.remove('lw-band--ho'); platz = null;
    zeichne(true);
  }
  function zeichne(mitReiter) { try { if (LW.bandO && LW.bandO.neuZeichnen) LW.bandO.neuZeichnen(mitReiter); else if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { console.error('LW hoBand zeichnen', e); } }
  function auf() { try { if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { /* weiter */ } }
  B.taste = function (k) { var id = { b: 'text.fett', i: 'text.kursiv', u: 'text.unterstrichen', k: 'link.einfuegen' }[k]; if (id && B.an()) B.fuehre(id); };

  LW.an('ho-offen', function (d) { leiteUm(); element(); if (!begruendetAn && window.MutationObserver) { var bd = document.getElementById('lw-band'); if (bd) { begruendetAn = true; var plan = 0; new MutationObserver(function () { if (plan) return; plan = setTimeout(function () { plan = 0; teileBegruenden(); }, 0); }).observe(bd, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-disabled'] }); } } B.sel = null; B.mehr = []; B.zieh = false; B.pinsel = null; bandRein(d && d.huelle); });
  LW.an('ho-zu', function () { B.sel = null; B.mehr = []; B.zieh = false; B.pinsel = null; bandRaus(); });
  LW.an('ho-auswahl', function (m) { B.sel = m && m.q ? m : null; if (B.pinsel && m && m.q && !m.stelle && !m.grund) pinselAnwenden(); auf(); });
  LW.an('ho-wahl', function (w) {
    if (w && w.q && w.dazu) { var i = B.mehr.indexOf(w.q); if (i >= 0) B.mehr.splice(i, 1); else { if (!B.mehr.length && B.letzteWahl && B.letzteWahl !== w.q) B.mehr.push(B.letzteWahl); B.mehr.push(w.q); } }
    else B.mehr = [];
    B.letzteWahl = w && w.q || 0;
    zeichneKontext();
  });
  var kSig = '';
  function zeichneKontext() { var s = hatWahl() ? 'w' : ''; if (s !== kSig) { kSig = s; zeichne(false); } else auf(); }
  LW.an('ho-quelle', function () { B.mehr = []; auf(); });
  LW.an('ho-bereit', function () { if (B.zieh) O().sende({ art: 'ziehmodus', an: true }); auf(); });
  LW.an('ho-gezogen', function (g) { var a = O().analyse(); if (!a || !g || !g.q) return; schreibe('Frei verschieben', R.verschiebeFrei(a, g.q, g.dx, g.dy), { umbruch: true }); });
})();
