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
       data-lw-kommentar, data-lw-gruppe, data-lw-ebene, data-lw-gesperrt, data-lw-nicht-drucken, data-lw-stichwort, data-lw-fassung, data-lw-notiz, data-lw-abschnitt (Abschnittsumbruch, F3 Welle 1), data-lw-sprungknopf (F7). */
(function () {
  'use strict';
  var LW = window.LW;
  var B = LW.hoBand = {};
  var R = B.rein = {};
  /* CSS-Bezeichner mit Escapes (\: \31 23) -> Klassenname im Attribut. nacht/ablehnungen */
  R.cssUnescape = function (t) { return String(t).replace(/\\([0-9a-fA-F]{1,6}) ?|\\([^\n])/g, function (g, h, c) { if (h) { var n = parseInt(h, 16); return n > 0 && n <= 0x10FFFF ? String.fromCodePoint(n) : '\uFFFD'; } return c; }); };
  R.svgWurzel = function (a, q) {   // nacht-par-i: äusserstes svg um ein Element (sonst q selbst)
    var n = a.el[q - 1], wurzel = 0;
    for (var v = n; v; v = v.parentNode) if (v.tagName === 'svg' && v.lwQ && a.el[v.lwQ - 1] === v) wurzel = v.lwQ;
    return wurzel || q;
  };
  /* mac-cknoepfe: Zoom für «Einpassen» (Seitenbreite): Breite der Bühne (px) und des Inhalts (CSS-px im Rahmen); 16 px Rand, 30–200 %, abgerundet auf ganze % */
  R.einpassZoom = function (buehne, inhalt) { return inhalt > 0 && buehne > 0 ? Math.max(0.3, Math.min(2, Math.floor((buehne - 16) / inhalt * 100) / 100)) : null; };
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
    var tk = Q().textknoten(a, m.q), gut = tk.length === m.anzahl;
    for (var k = m.i0; gut && k <= m.i1; k++) if (!tk[k] || tk[k].s == null || tk[k].wert !== m.texte[k - m.i0]) gut = false;
    if (gut) return null;
    if (R.herkunftsAuswahl(a, m)) return null;   // nacht-artb: Skript hat Text verschoben (gleiche Textknoten, anderes Elternelement): über die Herkunft der Knoten zur Quelle
    return fehl('skript');
  };
  /* nacht-artb: Wie kommt jeder Textknoten der Auswahl zu seiner Stelle in der Quelle? Die Brücke meldet je Knoten den Quellknoten (herk, hoff) oder, für Text vom Skript,
     die Angaben zur Zuordnung (erz). Ergebnis je Knoten: q (Quellknoten g, Offset), l (Zeichenkette im Skript, Ergebnis von hoErzeugt), w (nur Leerraum), x (nicht änderbar, satz),
     n (keine Angabe). */
  R.stuecke = function (a, m, wahl) {   // wahl (nacht-ls107b): { k: Nummer der Fundstelle | 'alle' } nach dem Dialog «Welche Stelle ändern?»
    var E = LW.hoErzeugt, n = m.texte.length, aus = [];
    for (var k = 0; k < n; k++) {
      var t = m.texte[k], e, kl;
      if (m.herk && m.herk[k] >= 0) { aus.push({ art: 'q', g: m.herk[k], off: m.hoff ? m.hoff[k] : 0 }); continue; }
      if (!/\S/.test(t)) { aus.push({ art: 'w' }); continue; }
      e = (m.erz || []).filter(function (x) { return x.k === k; })[0];
      if (!e || !E) { aus.push({ art: 'n' }); continue; }
      kl = E.klassifiziere(a, [e.wert], { eltern: e.eltern, ziel: e.ziel, nachbarn: e.nachbar ? [e.nachbar] : undefined, umfeld: m.umfeld })[0];
      if (kl.art === 'k') aus.push({ art: 'q', g: kl.g, off: kl.off });
      else if (kl.art === 'l') aus.push({ art: 'l', k: kl, e: e, wert: e.wert });
      else if (kl.art === 'w') aus.push({ art: 'w' });
      else if (kl.art === 'x' && kl.grund === 'mehrfach' && Array.isArray(kl.stellen) && kl.stellen.length > 1) {   // nacht-ls107b: gleicher Wortlaut mehrfach: nie raten, der Nutzer wählt
        if (wahl && wahl[k] !== undefined) {
          var gew = wahl[k] === 'alle' ? kl.stellen : [kl.stellen[wahl[k]]].filter(Boolean), ks = gew.map(function (st) { return { art: 'l', segs: st.segs, html: /<[a-zA-Z\/!][^>]*>/.test(st.segs[0].wert) }; });
          if (ks.length) { aus.push({ art: 'l', k: ks[0], ks: ks, e: e, wert: e.wert }); continue; }
        }
        aus.push({ art: 'x', satz: kl.satz, stellen: kl.stellen, nr: k });
      }
      else aus.push({ art: 'x', satz: kl.satz });
    }
    return aus;
  };
  function kettenQ(a, q) { var l = []; for (var p = q; p; p = elternQ(a, p)) l.push(p); return l; }
  /* nacht-artb: Auswahl aus Textknoten, die das Skript an eine andere Stelle gesetzt hat, in die Quelle umrechnen (ändert m: q, i0, o0, i1, o1, anzahl, texte). Nur wenn jeder
     markierte Knoten ein ganzer, unveränderter Quellknoten ist (oder eine Kopie davon, dann nur einzeln mit Offset) und die Quellknoten nebeneinander liegen. */
  R.herkunftsAuswahl = function (a, m) {
    if (!m || !Array.isArray(m.texte) || !m.texte.length || (!Array.isArray(m.herk) && !Array.isArray(m.erz))) return false;
    var st = R.stuecke(a, m), alle = Q().alleTexte(a), n = st.length, qi = [], k, s0, sl;
    for (k = 0; k < n; k++) { if (st[k].art !== 'q' && st[k].art !== 'w') return false; if (st[k].art === 'q') qi.push(k); }
    if (!qi.length || qi[0] !== 0 || qi[qi.length - 1] !== n - 1) return false;
    if (qi.length > 1 && qi.some(function (j) { return st[j].off !== 0; })) return false;
    for (k = 0; k < qi.length; k++) {
      var sq = alle[st[qi[k]].g], tx = m.texte[qi[k]];
      if (!sq || sq.s == null || !sq.q || sq.wert.substr(st[qi[k]].off, tx.length) !== tx) return false;
    }
    s0 = alle[st[0].g]; sl = alle[st[n - 1].g];
    var c0 = kettenQ(a, s0.q), c1 = kettenQ(a, sl.q), C = 0;
    for (k = 0; k < c0.length; k++) if (c1.indexOf(c0[k]) >= 0) { C = c0[k]; break; }
    if (!C) return false;
    var tkC = Q().textknoten(a, C), idx = [];
    for (k = 0; k < qi.length; k++) { var sx = alle[st[qi[k]].g], ix = -1; for (var j = 0; j < tkC.length; j++) if (tkC[j].s === sx.s) { ix = j; break; } if (ix < 0) return false; idx.push(ix); }
    for (k = 1; k < idx.length; k++) if (idx[k] !== idx[k - 1] + 1) return false;
    var off0 = st[0].off, offL = st[n - 1].off;
    m.q = C; m.o0 += off0; m.o1 += offL; m.i0 = idx[0]; m.i1 = idx[idx.length - 1];
    m.anzahl = tkC.length; m.texte = tkC.slice(m.i0, m.i1 + 1).map(function (t) { return t.wert; });
    m.quelle = true;
    return true;
  };
  /* nacht-artb: Auswahl in Text, den das Skript aus Zeichenketten erzeugt (Art b, Zeichenkette mit HTML). Ergebnis { a, m, erz: { eintraege } } oder { fehler, satz? } oder null (nichts zu tun). */
  R.erzAuswahl = function (a, m, opt) {   // opt.punkt (nacht-ls107b): die Schreibmarke selbst, nicht das Wort (Sonderzeichen)
    if (!m || !Array.isArray(m.texte) || !Array.isArray(m.erz) || !m.erz.length) return null;
    var st = R.stuecke(a, m, opt && opt.wahl), n = st.length, k, ein = [], hatL = false, hatQ = false;
    for (k = 0; k < n; k++) { if (st[k].art === 'x') return st[k].stellen ? { fehler: 'erz', satz: st[k].satz, mehrfach: { nr: st[k].nr, stellen: st[k].stellen } } : { fehler: 'erz', satz: st[k].satz }; if (st[k].art === 'n') return fehl('skript'); if (st[k].art === 'l') hatL = true; if (st[k].art === 'q') hatQ = true; }
    if (!hatL) return null;
    if (hatQ) return { fehler: 'erz', satz: 'Die Markierung umfasst Text aus der Datei und Text, den das Skript erzeugt. Das geht nicht in einem Schritt: einzeln markieren.' };
    var o0 = m.o0, o1 = m.o1;
    if (m.stelle && !(opt && opt.punkt)) {   // Schreibmarke ohne Markierung: das Wort an der Stelle (wie bei Text aus der Datei)
      var gr = R.wortGrenzen(m.texte[0] || '', o0);   // nacht-fettwort: gleiche Wortgrenzen wie bei Text aus der Datei
      if (!gr) return fehl('zwischen');
      o0 = gr[0]; o1 = gr[1];
    }
    for (k = 0; k < n; k++) {
      if (st[k].art !== 'l') continue;
      var a0 = k === 0 ? o0 : 0, a1 = k === n - 1 ? o1 : m.texte[k].length;
      if (a1 > a0 || (opt && opt.punkt && a1 === a0)) (st[k].ks || [st[k].k]).forEach(function (kk) { ein.push({ k: kk, o0: a0, o1: a1, text: st[k].wert, e: st[k].e, alle: !!st[k].ks && st[k].ks.length > 1 }); });
    }
    if (!ein.length) return fehl('keine');
    return { a: a, m: m, erz: { eintraege: ein } };
  };
  /* Hülle in Text vom Skript: nur in HTML-Zeichenketten (sonst wäre das Tag sichtbar) und nicht in SVG-Text. offen/zu: die Tags; bez: Name der Formatierung für die Meldung */
  R.huelleErz = function (a, plan, bez, offen, zu, opt) {
    var ein = plan.eintraege, i, reinN = 0;
    for (i = 0; i < ein.length; i++) {
      if (ein[i].e && ein[i].e.svg) return { fehler: 'erz', satz: bez + ' geht in Text einer SVG-Grafik nicht: ein HTML-Tag würde dort die Grafik zerstören. Der Text lässt sich in der Grafik nur ersetzen (Doppelklick).' };
      if (!ein[i].k.html && !(ein[i].e && ein[i].e.html)) reinN++;
    }
    if (reinN) {   // nacht-skriptfett: reiner Text im Skript: die Ausgabe genau dieser Stelle wird auf HTML umgestellt (E.umstellenErz), alles andere bleibt
      if (reinN !== ein.length) return { fehler: 'erz', satz: 'Die Markierung umfasst Text, den das Skript als HTML einsetzt, und Text, den es als reinen Text einsetzt. Das geht nicht in einem Schritt: einzeln markieren.' };
      var ur = LW.hoErzeugt.umstellenErz(a, ein.map(function (x) { return { k: x.k, o0: x.o0, o1: x.o1, text: x.text }; }), offen, zu);
      if (ur && ur.fehler === 'erz' && ur.satz) ur.satz = bez + ' geht hier nicht: ' + ur.satz;
      return ur;
    }
    var hr = LW.hoErzeugt.huelleErz(a, ein.map(function (x) { return { k: x.k, o0: x.o0, o1: x.o1, text: x.text }; }), offen, zu, opt);
    if (hr && hr.fehler === 'aufbau') return { fehler: 'erz', satz: bez + ' lässt sich hier nicht in die Zeichenkette des Skripts setzen: Der Text steht dort anders aufgebaut, als er erscheint. Das Werkzeug ändert nichts.' };   // nacht-ls107b: nicht «Die Datei hat keinen head- und keinen body-Teil»
    return hr;
  };
  /* nacht-ls107b: Format löschen in Text vom Skript: Hüllen (b, strong, i, em, u, s, …), die in einer HTML-Zeichenkette des Skripts genau um den Text stehen, fallen weg; reiner Text hat keine. */
  R.formatWegErz = function (a, plan) {
    var ein = plan.eintraege, html = [], i;
    for (i = 0; i < ein.length; i++) {
      if (ein[i].e && ein[i].e.svg) return { fehler: 'erz', satz: 'Formatierung löschen geht in Text einer SVG-Grafik nicht: Die Darstellung kommt aus dem Skript der Datei.' };
      if (ein[i].k.html || (ein[i].e && ein[i].e.html)) html.push(ein[i]);
    }
    if (!html.length) return a.src;
    return LW.hoErzeugt.huelleErz(a, html.map(function (x) { return { k: x.k, o0: x.o0, o1: x.o1, text: x.text }; }), '', '', { nurWeg: true, varianten: FORMAT_WEG.map(function (t) { return ['<' + t + '>', '</' + t + '>']; }) });
  };
  /* nacht-ls107b: Link entfernen in Text vom Skript: das <a href="…"> … </a>, das in der Zeichenkette des Skripts genau um den Text steht (Adresse beliebig), fällt weg */
  R.linkWegErz = function (a, plan) {
    var ein = plan.eintraege, html = ein.filter(function (x) { return x.k.html || (x.e && x.e.html); }), r = null, i, lit;
    var kein = { fehler: 'erz', satz: 'Link entfernen: Im Skript steht kein Link (<a>) um diesen Text. Der Text ist kein Link.' };
    if (html.length) {   // 1. ein <a …> … </a> in der HTML-Zeichenkette (auch bei Teilmarkierung oder Schreibmarke im Link: das ganze <a> fällt weg, der Text bleibt)
      r = LW.hoErzeugt.huelleErz(a, html.map(function (x) { return { k: x.k, o0: x.o0, o1: x.o1, text: x.text }; }), '', '', { nurWeg: true, anker: true, varianten: [['<\u0000>', '</\u0000>']] });
      if (typeof r === 'string' && r !== a.src) return r;
      if (r && r.fehler) return r;
    }
    for (i = 0; i < ein.length; i++) {   // 2. das Skript baut das <a> erst im Browser: h("a", {href:…}, "Text") wird h("span", {…}, "Text")
      var sg = ein[i].k && ein[i].k.segs && ein[i].k.segs[0]; if (!sg) continue;
      lit = sg.lit; var w = LW.hoErzeugt.linkWegSkript(a, lit);
      if (w) return w;
    }
    return kein;
  };
  /* nacht-skriptfett: ganzes Element, das das Skript der Datei erzeugt hat (kein Stempel in der Quelle): Fett/Kursiv/Unterstrichen als Stilregel im <style data-lw-erzstil> der Datei, mit dem
     Selektor des Elements (Kette von Tag-Namen ab der nächsten Id). Das Skript wird nicht angefasst; was es beim Laden aufbaut, bekommt die Regel. Ein zweites Mal entfernt sie wieder (Schalter). */
  var ERZSTIL = { fett: ['font-weight', '700'], kursiv: ['font-style', 'italic'], unterstrichen: ['text-decoration', 'underline'], durchgestrichen: ['text-decoration', 'line-through'], hoch: ['vertical-align', 'super'], tief: ['vertical-align', 'sub'] };   // abc-C1 Nr. 3: hoch/tief = vertical-align + kleinere Schrift (wie sup/sub), beide schliessen sich aus
  function erzRegeln(text) { return String(text).split('\n').map(function (z) { return z.trim(); }).filter(Boolean).map(function (z) { var m = /^(.*?)\{(.*)\}$/.exec(z); return m ? { sel: m[1].trim(), dekl: m[2].split(';').map(function (d) { return d.trim(); }).filter(Boolean) } : null; }).filter(Boolean); }
  function erzText(regeln) { return regeln.filter(function (r) { return r.dekl.length; }).map(function (r) { return r.sel + '{' + r.dekl.join(';') + '}'; }).join('\n'); }
  R.stilErz = function (a, st, art, bez) {
    var spec = ERZSTIL[art]; if (!spec) return fehl('art');
    if (!st || typeof st.sel !== 'string' || !st.sel.length || st.sel.length > 600 || !/^[A-Za-z0-9_\-#>:()\\ .\u00a0-\uffff]+$/.test(st.sel)) return fehl('skript');   // nur Namen, #id, >, :nth-of-type(n), Escapes: nichts, was eine Regel verlässt
    var wert = spec[1], prop = spec[0], bl = null, i, tx = '', r, alt;
    for (i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'style' && attr(a.el[i], 'data-lw-erzstil') != null) { bl = i + 1; break; }
    if (bl) { var ro = Q().rohtext(a, bl); if (ro.fehler) return fehl('aufbau'); tx = ro.text; }
    var regeln = erzRegeln(tx), reg = regeln.filter(function (x) { return x.sel === st.sel; })[0];
    function tokens(d) { return d ? d.replace(/\s*!important\s*$/, '').split(/\s+/).filter(Boolean) : []; }
    if (art === 'hoch' || art === 'tief') {   // ein Wert für vertical-align: gleicher Wert = ausschalten, anderer = ersetzen
      if (!reg) { reg = { sel: st.sel, dekl: [] }; regeln.push(reg); }
      var vI = reg.dekl.findIndex(function (d) { return d.slice(0, d.indexOf(':')).trim() === 'vertical-align'; });
      var fI = reg.dekl.findIndex(function (d) { return d.slice(0, d.indexOf(':')).trim() === 'font-size'; });
      if (vI >= 0 && tokens(reg.dekl[vI].slice(reg.dekl[vI].indexOf(':') + 1)).indexOf(wert) >= 0) reg.dekl = reg.dekl.filter(function (d, k) { return k !== vI && k !== fI; });
      else { var vd = 'vertical-align:' + wert + '!important'; if (vI >= 0) reg.dekl[vI] = vd; else reg.dekl.push(vd); if (fI < 0) reg.dekl.push('font-size:smaller!important'); }
    } else {
    var dIdx = reg ? reg.dekl.findIndex(function (d) { return d.slice(0, d.indexOf(':')).trim() === prop; }) : -1;
    if (reg && dIdx >= 0) {
      var ist = tokens(reg.dekl[dIdx].slice(reg.dekl[dIdx].indexOf(':') + 1)), hat = ist.indexOf(wert) >= 0;
      if (hat) ist = ist.filter(function (t) { return t !== wert; }); else ist.push(wert);
      if (ist.length) reg.dekl[dIdx] = prop + ':' + ist.join(' ') + '!important'; else reg.dekl.splice(dIdx, 1);
    } else if (reg) reg.dekl.push(prop + ':' + wert + '!important');
    else regeln.push({ sel: st.sel, dekl: [prop + ':' + wert + '!important'] });
    }
    var neuTx = erzText(regeln);
    if (bl) {
      var ro2 = Q().rohtext(a, bl);
      return neuTx === '' ? Q().entferne(a, bl) : Q().ersetzeBereich(a, ro2.s, ro2.e, '\n' + neuTx + '\n');
    }
    var html = '<style data-lw-erzstil>\n' + neuTx + '\n</style>';
    for (i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') return Q().fuegeEin(a, i + 1, html, 'ende');
    for (var j = 0; j < a.el.length; j++) if (a.el[j].tagName === 'body') return Q().fuegeEin(a, j + 1, html, 'anfang');
    return fehl('aufbau');
  };
  /* nacht-ls107b: Absatz-Befehle (Ausrichtung, Liste, Seitenumbruch, Einzug, Abstand, Silbentrennung …) auf ein Element, das das Skript der Datei erzeugt hat: gleiche Stilregel im
     <style data-lw-erzstil> wie bei Fett (Selektor aus der Brücke). Die Befehle rechnen auf einem Stellvertreter <p style="…">x</p> mit den Angaben der Regel, das Ergebnis geht als Regel zurück;
     das Skript der Datei bleibt unverändert. Befehle, die den Aufbau ändern würden (Umbenennen, Klasse), lehnen sichtbar mit Satz ab. */
  var SEL_ERZ = /^[A-Za-z0-9_\-#>:()\\ . -￿]+$/;
  function erzSelOk(sel) { return typeof sel === 'string' && sel.length > 0 && sel.length <= 600 && SEL_ERZ.test(sel); }
  function erzBlock(a) { for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'style' && attr(a.el[i], 'data-lw-erzstil') != null) return i + 1; return 0; }
  function erzLiesRegeln(a) { var bl = erzBlock(a); if (!bl) return { bl: 0, regeln: [] }; var ro = Q().rohtext(a, bl); return ro.fehler ? null : { bl: bl, regeln: erzRegeln(ro.text) }; }
  function erzSchreibeRegeln(a, bl, regeln) {
    var neuTx = erzText(regeln);
    if (bl) { var ro2 = Q().rohtext(a, bl); return neuTx === '' ? Q().entferne(a, bl) : Q().ersetzeBereich(a, ro2.s, ro2.e, '\n' + neuTx + '\n'); }
    if (neuTx === '') return a.src;
    var html = '<style data-lw-erzstil>\n' + neuTx + '\n</style>';
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') return Q().fuegeEin(a, i + 1, html, 'ende');
    for (var j = 0; j < a.el.length; j++) if (a.el[j].tagName === 'body') return Q().fuegeEin(a, j + 1, html, 'anfang');
    return fehl('aufbau');
  }
  function erzDeklZuStil(dekl) { return dekl.map(function (d) { return d.replace(/\s*!important\s*$/, ''); }).join(';'); }
  R.stilErzWeg = function (a, st) {   // Format löschen am ganzen Element: die Regel des Elements entfällt
    if (!st || !erzSelOk(st.sel)) return fehl('skript');
    var L = erzLiesRegeln(a); if (!L) return fehl('aufbau');
    var rest = L.regeln.filter(function (x) { return x.sel !== st.sel; });
    if (rest.length === L.regeln.length) return a.src;
    return erzSchreibeRegeln(a, L.bl, rest);
  };
  R.stilErzVirtuell = function (a, st, fn, bez) {
    if (!st || !erzSelOk(st.sel)) return fehl('skript');
    var L = erzLiesRegeln(a); if (!L) return fehl('aufbau');
    var reg = L.regeln.filter(function (x) { return x.sel === st.sel; })[0], alt = reg ? erzDeklZuStil(reg.dekl) : '';
    function stellvertreter(stil) { return '<p' + (stil ? ' style="' + stil.replace(/"/g, '&quot;') + '"' : '') + '>x</p>'; }
    var va = Q().analysiere(stellvertreter(alt)), vq = 0, i;
    for (i = 0; i < va.el.length; i++) if (va.el[i].tagName === 'p') { vq = i + 1; break; }
    if (!vq) return fehl('aufbau');
    var r = fn(va, [vq]);
    if (istFehler(r)) return r;
    if (typeof r !== 'string') return fehl('aufbau');
    var vb = Q().analysiere(r), pq = 0;
    for (i = 0; i < vb.el.length; i++) if (vb.el[i].tagName === 'p') { pq = i + 1; break; }
    var neuStil = pq ? (attr(vb.el[pq - 1], 'style') || '') : '';
    var kontrolle = r.replace(/^<p( style="[^"]*")?>/, '<p>');
    if (!pq || kontrolle !== '<p>x</p>' || (vb.el[pq - 1].attrs || []).some(function (x) { return x.name !== 'style'; })) return { fehler: 'erz', satz: (bez || 'Das') + ' geht an diesem Text nicht: Er wird vom Skript der Datei erzeugt, und dieser Befehl müsste den Aufbau ändern, nicht nur die Darstellung.' };
    if (neuStil === alt) return a.src;
    var dekl = [], o = R.stilDekl(neuStil);
    Object.keys(o).forEach(function (k) { if (o[k] !== '') dekl.push(k + ':' + o[k] + '!important'); });
    var regeln = L.regeln.filter(function (x) { return x.sel !== st.sel; });
    if (reg) regeln = L.regeln.map(function (x) { return x.sel === st.sel ? { sel: x.sel, dekl: dekl } : x; });
    else if (dekl.length) regeln.push({ sel: st.sel, dekl: dekl });
    return erzSchreibeRegeln(a, L.bl, regeln);
  };
  /* Liste am Skript-Element: Aufzählung/Nummerierung als Stilregel (display:list-item), Schalter */
  R.listeErz = function (a, st, art) {
    var typ = art === 'ol' ? 'decimal' : 'disc';
    return R.stilErzVirtuell(a, st, function (va, qs) {
      var q = qs[0], d = R.stilDekl(attr(knoten(va, q), 'style') || ''), s = attr(knoten(va, q), 'style') || '', k;
      if (d.display === 'list-item' && d['list-style-type'] === typ) { ['display', 'list-style-type', 'list-style-position'].forEach(function (n) { s = Q().stilSetze(s, n, null); }); if (d['margin-left'] === '1cm') s = Q().stilSetze(s, 'margin-left', null); }
      else { s = Q().stilSetze(s, 'display', 'list-item'); s = Q().stilSetze(s, 'list-style-type', typ); s = Q().stilSetze(s, 'list-style-position', 'outside'); if (!d['margin-left']) s = Q().stilSetze(s, 'margin-left', '1cm'); }
      return Q().setzeAttribut(va, q, 'style', s === '' ? null : s);
    }, 'Die Liste');
  };
  R.formatiereErz = function (a, plan, art, wahl, bez) {
    var tags = INLINE[art]; if (!tags) return fehl('art');
    var t = R.tagFuer(a, art, wahl);
    return R.huelleErz(a, plan, bez, '<' + t + '>', '</' + t + '>', { varianten: tags.map(function (x) { return ['<' + x + '>', '</' + x + '>']; }), namen: tags });
  };
  /* Schreibmarke ohne Markierung: das Wort an der Stelle (wie Word) */
  /* nacht-fettwort: Wortgrenzen wie Word. Wortzeichen: Buchstaben (inkl. Umlaute, ß, Akzente), Ziffern, Unterstrich, bedingter Trennstrich (U+00AD, steckt in Wörtern wie «Leistungs­erwartungen»).
     Apostroph (' ’) gehört nur zum Wort, wenn auf beiden Seiten ein Wortzeichen steht («geht’s»). Der Bindestrich trennt (Word und Chrome-Doppelklick: «Lern-Ziel» sind zwei Wörter, der Strich gehört
     keinem). Die Schreibmarke direkt am Wortrand (vor oder nach dem Wort) zählt zum Wort; zwischen Leerraum/Satzzeichen auf beiden Seiten: kein Wort -> null. */
  var WORTZ = /[0-9A-Za-z_\u00AD\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u0370-\u03FF\u0400-\u04FF]/;
  var APOS = /['\u2019]/;
  function wz(w, i) { return i >= 0 && i < w.length && WORTZ.test(w.charAt(i)); }
  function wz2(w, i) { return wz(w, i) || (i >= 0 && i < w.length && APOS.test(w.charAt(i)) && wz(w, i - 1) && wz(w, i + 1)); }
  R.wortGrenzen = function (w, o) {
    var s = o, e = o;
    while (s > 0 && wz2(w, s - 1)) s--;
    while (e < w.length && wz2(w, e)) e++;
    return e > s && /[^\u00AD'\u2019]/.test(w.slice(s, e)) ? [s, e] : null;
  };
  R.wort = function (a, m) {
    if (!m.stelle) return m;
    var t = Q().textknoten(a, m.q)[m.i0], w = t ? t.wert : '', g = R.wortGrenzen(w, m.o0);
    if (!g) return fehl('zwischen');
    var n = {}; Object.keys(m).forEach(function (k) { n[k] = m[k]; });
    n.o0 = g[0]; n.o1 = g[1]; n.stelle = false; n.texte = [w];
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
  function zeichenIn(a, qb, q, i, o) {   // nacht-par-f: (q, i, o) als Zeichen-Offset im Text des umgebenden Elements qb; -1 = nicht gefunden
    var t = Q().textknoten(a, q)[i], tb = Q().textknoten(a, qb), c = 0; if (!t) return -1;
    for (var k = 0; k < tb.length; k++) { if (tb[k].s === t.s && tb[k].e === t.e && t.s != null) return c + o; c += tb[k].wert.length; }
    return -1;
  }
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
      /* nacht-par-f (P1): Offsets im Block um die Auswahl rechnen. Ist q selbst die Gegen-Hülle (Auswahl im <sup>, so meldet es die Brücke),
         fällt q beim Entfernen weg und die Nummer zeigte danach auf ein anderes Element (gemessen: «tief» traf den nächsten Absatz). */
      var qb = vonTag(a, m.q, BLOCK) || elternQ(a, m.q) || m.q;
      var c0 = zeichenIn(a, qb, m.q, m.i0, m.o0), c1 = zeichenIn(a, qb, m.q, m.i1, m.o1); if (c0 < 0 || c1 < 0) return fehl('bereich');
      var s1 = Q().entferneHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, gegen); if (istFehler(s1)) return s1;
      var a1 = Q().analysiere(s1), m1 = bereichNeu(a1, qb, c0, c1); if (!m1) return fehl('bereich');
      return Q().umschliesse(a1, qb, m1.i0, m1.o0, m1.i1, m1.o1, tags[0], { gleich: tags });
    }
    return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, R.tagFuer(a, art, wahl), { gleich: tags });
  };
  R.hat = function (a, m, art) { return Q().hatHuelle(a, m.q, m.i0, m.o0, m.i1, m.o1, INLINE[art]) === true; };
  /* Mehrere Hüllen nacheinander (Format übertragen, Format löschen): Auswahl über Zeichen-Offsets nachführen, ein Ergebnis */
  R.kette = function (a, m, schritte) {
    /* nacht-cknoepfe: liegt die Auswahl ganz in einer Hülle (<b>, <span style>), verschwindet deren Element beim Entfernen; darum im umgebenden Block (wie «formatiere») rechnen.
       Vorher meldete «Formatierung löschen» auf fettem Text «aufbau» (gemessen in «modell»: «Die Datei hat keinen head- und keinen body-Teil.»). */
    var qb = vonTag(a, m.q, BLOCK) || elternQ(a, m.q) || m.q;
    var c0 = zeichenIn(a, qb, m.q, m.i0, m.o0), c1 = zeichenIn(a, qb, m.q, m.i1, m.o1), src = a.src, ak = a;
    if (c0 < 0 || c1 < 0) { qb = m.q; c0 = R.zuZeichen(a, m.q, m.i0, m.o0); c1 = R.zuZeichen(a, m.q, m.i1, m.o1); }
    for (var k = 0; k < schritte.length; k++) {
      var mm = bereichNeu(ak, qb, c0, c1); if (!mm) return fehl('bereich');
      var r = schritte[k](ak, mm);
      if (istFehler(r)) return r;
      if (r !== src) { src = r; ak = Q().analysiere(src); if (!knoten(ak, qb) || knoten(ak, qb).tagName !== knoten(a, qb).tagName) return fehl('aufbau'); }
    }
    return src;
  };
  R.formatWeg = function (a, m) {
    /* mac-cknoepfe: Ist das gewählte Element selbst eine Format-Hülle (<b>, <i> …, auch verschachtelt), fiele es beim Entfernen weg und die Kette meldete «aufbau»
       (gemessen: ls105 «Abgrenzen», ls208 «Denkleistung»). Darum im nächsten Element ausserhalb dieser Hüllen rechnen. */
    var qb = m.q, n = knoten(a, m.q);
    while (n && FORMAT_WEG.indexOf(n.tagName) >= 0 && elternQ(a, qb)) { qb = elternQ(a, qb); n = knoten(a, qb); }
    if (qb !== m.q) { var c0 = zeichenIn(a, qb, m.q, m.i0, m.o0), c1 = zeichenIn(a, qb, m.q, m.i1, m.o1), mb = c0 >= 0 && c1 >= 0 ? bereichNeu(a, qb, c0, c1) : null; if (mb) m = mb; }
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
      if (!(sp.attrs || []).length || (sp.attrs || []).some(function (x) { return x.name !== 'style'; })) continue;   // mac-cknoepfe: <span> ohne Attribut trägt keine Formatierung, bleibt
      var eigene = textliste(sp, []), i0 = tl.indexOf(eigene[0]), i1 = tl.indexOf(eigene[eigene.length - 1]);
      if (i0 < m.i0 || i1 > m.i1 || (i0 === m.i0 && m.o0 > 0) || (i1 === m.i1 && m.o1 < tl[i1].value.length)) continue;
      g[ort(sp).startOffset] = 1; weg.push(sp);
    }
    if (!weg.length) return a.src;
    /* mac-cknoepfe: Ist der <span style> das Ziel selbst (ganzes Element gewählt), bleibt er stehen und verliert nur das style (sonst fiele das Ziel weg: «aufbau») */
    var selbst = knoten(a, m.q), mitSelbst = weg.indexOf(selbst) >= 0;
    weg = weg.filter(function (sp) { return sp !== selbst; });
    var src = a.src;
    weg.sort(function (x, y) { return ort(y).startOffset - ort(x).startOffset; }).forEach(function (sp) {
      var L = ort(sp); src = src.slice(0, L.startOffset) + src.slice(L.startTag.endOffset, L.endTag.startOffset) + src.slice(L.endTag.endOffset);
    });
    if (weg.length) { src = Q().pruefeAufbau(a, src, -weg.length); if (istFehler(src)) return src; }
    if (mitSelbst) src = Q().setzeAttribut(mitSrc(a, src), m.q, 'style', null);
    return src;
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
    if (m.i0 !== m.i1) return R.ersetzeBereich(a, m, zeichen);   // nacht/ablehnungen (Nr. 7): Markierung über mehrere Textknoten wie Word ersetzen
    var w = Q().textknoten(a, m.q)[m.i0].wert;
    return Q().ersetzeText(a, m.q, m.i0, w, w.slice(0, m.o0) + zeichen + w.slice(m.o1));
  };
  /* nacht/ablehnungen (Nr. 7): markierten Text über mehrere Textknoten (auch über <b>, <a> …) durch Text ersetzen, wie Word beim Tippen über eine Markierung.
     Elemente ganz in der Markierung fallen weg; was vor der Markierung beginnt und darin endet, behält sein End-Tag, was darin beginnt und danach endet, seinen Start-Tag.
     Geprüft: der Text von q ist danach genau vorher[0..c0) + Text + vorher[c1..]. */
  R.ersetzeBereich = function (a, m, neuText) {
    var n0 = knoten(a, m.q); if (!n0) return fehl('ort');
    var s = Q().quellStelle(a, m.q, m.i0, m.o0), e = Q().quellStelle(a, m.q, m.i1, m.o1);
    if (typeof s !== 'number') return s; if (typeof e !== 'number') return e;
    if (e < s) return fehl('bereich');
    var zu = [], auf = [], kaputt = false;
    (function lauf(n) {
      kinder(n).forEach(function (k) {
        if (!k.tagName) return;
        var L = ort(k); if (!L) { kaputt = true; return; }
        var ks = L.startOffset, ke = L.endOffset;
        if (ke <= s || ks >= e) return;                    // ganz ausserhalb
        if (ks >= s && ke <= e) return;                    // ganz in der Markierung: fällt weg
        if (!L.startTag || !L.endTag) { kaputt = true; return; }
        if (ks < s && L.endTag.startOffset >= s && L.endTag.startOffset < e) zu.push({ at: L.endTag.startOffset, t: a.src.slice(L.endTag.startOffset, L.endTag.endOffset) });
        if (ks >= s && ks < e && ke > e) auf.push({ at: ks, t: a.src.slice(ks, L.startTag.endOffset) });
        lauf(k);
      });
    })(n0);
    if (kaputt) return fehl('ort');
    zu.sort(function (x, y) { return x.at - y.at; }); auf.sort(function (x, y) { return x.at - y.at; });
    var mitte = escT(neuText) + zu.map(function (x) { return x.t; }).join('') + auf.map(function (x) { return x.t; }).join('');
    var neu = a.src.slice(0, s) + mitte + a.src.slice(e);
    var vor = Q().textknoten(a, m.q).map(function (t) { return t.wert; }).join(''), c0 = R.zuZeichen(a, m.q, m.i0, m.o0), c1 = R.zuZeichen(a, m.q, m.i1, m.o1);
    var b2; try { b2 = Q().analysiere(neu); } catch (x) { return fehl('aufbau'); }
    var q2 = 0; for (var i = 0; i < b2.el.length; i++) if (ort(b2.el[i]).startOffset === ort(n0).startOffset) { q2 = i + 1; break; }
    if (!q2 || Q().textknoten(b2, q2).map(function (t) { return t.wert; }).join('') !== vor.slice(0, c0) + String(neuText) + vor.slice(c1)) return fehl('aufbau');
    return neu;
  };

  /* nacht-ls107b: Sonderzeichen in Text vom Skript: das Zeichen kommt an der Stelle in die Zeichenkette des Skripts (JSON, Literal, Vorlagenstück) */
  R.setzeZeichenErz = function (a, plan, zeichen) {
    var ein = plan.eintraege;
    if (ein.length > 1 && ein.every(function (x) { return x.alle; })) {   // nacht-ls107b: «Alle Stellen»: von hinten nach vorn, jede an ihrer Zeichenkette (die vorderen Stellen bleiben dabei, wo sie sind)
      var src = a.src, ls = LW.hoErzeugt.literale(a), reihe = ein.slice().sort(function (p, q) { return ls[q.k.segs[0].lit].s - ls[p.k.segs[0].lit].s; });
      for (var ri = 0; ri < reihe.length; ri++) {
        var b2 = Q().analysiere(src), r2 = LW.hoErzeugt.huelleErz(b2, [{ k: reihe[ri].k, o0: reihe[ri].o0, o1: reihe[ri].o1, text: reihe[ri].text }], '', '', { ersatz: zeichen });
        if (typeof r2 !== 'string') return r2 && r2.fehler === 'aufbau' ? { fehler: 'erz', satz: 'Das Sonderzeichen lässt sich hier nicht an die Zeichenkette des Skripts setzen (der Text ist dort anders aufgebaut, als er erscheint).' } : r2;
        src = r2;
      }
      return src;
    }
    if (ein.length !== 1) return { fehler: 'erz', satz: 'Das Sonderzeichen geht nur an einer Stelle, nicht über mehrere Texte des Skripts.' };
    if (ein[0].e && ein[0].e.svg) { /* in SVG-Text ist ein Zeichen reiner Text: erlaubt */ }
    var r = LW.hoErzeugt.huelleErz(a, [{ k: ein[0].k, o0: ein[0].o0, o1: ein[0].o1, text: ein[0].text }], '', '', { ersatz: zeichen });
    if (r && r.fehler === 'aufbau') return { fehler: 'erz', satz: 'Das Sonderzeichen lässt sich hier nicht an die Zeichenkette des Skripts setzen (der Text ist dort anders aufgebaut, als er erscheint).' };
    return r;
  };

  /* ---------- Links ---------- */
  R.urlGut = function (u) {
    u = String(u || '').replace(/[\u0000- \uFFFD]/g, '');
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
  R.blockStellen = function (a, m, tags) {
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
  /* Welle 4 F2: Klassen-Formatvorlage zuweisen wie in Word: gilt sie an allen Zielen schon, ändert sich nichts (kein Umschalten).
     Entfernen geht nur ausdrücklich (Feld «Klassen» im Element-Panel, Formatvorlage löschen). */
  R.klasseSetzen = function (a, qs, kl, name) {
    var alle = qs.length && qs.every(function (q) { return (' ' + (attr(knoten(a, q), 'class') || '') + ' ').replace(/[\t\n\f\r]/g, ' ').indexOf(' ' + kl + ' ') >= 0; });
    if (alle) return { fehler: 'gilt', satz: 'Die Formatvorlage «' + (name || '.' + kl) + '» gilt hier schon; nichts geändert. Entfernen: im Element-Panel das Feld «Klassen» leeren.' };
    return R.klasseUm(a, qs, kl);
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
  R.liste = function (a, qs, art, ohneTeile) {
    var lis = qs.map(function (q) { return vonTag(a, q, ['li']); });
    if (lis.every(Boolean)) {   // schon in einer Liste: gleiche Art = aufheben, andere Art = umbenennen
      var L = elternQ(a, lis[0]);
      if (!L || !/^(ul|ol)$/.test(knoten(a, L).tagName)) return fehl('art');
      if (knoten(a, L).tagName !== art) return Q().benenneUm(a, L, art);
      /* nacht-cknoepfe: Aufheben nimmt <ul>/<ol> samt Kennung weg. Braucht das Skript der Datei diese id (Lernbegleiter: <ul id="navliste">), bricht es danach mit
         «Cannot read properties of null» (gemessen in ls107, «Aufzählung» auf «Verstehen» in der Navigation): dann lieber nicht aufheben. */
      /* nacht-cknoepfe2 (Entscheid David 04.12.): nicht mehr abgelehnt. Aufheben ist erlaubt; vor dem Schreiben warnt 35p-j (LW.hoSkriptSchutz) mit Grund. */
      return R.listeAuf(a, L);
    }
    if (lis.some(Boolean)) return ohneTeile ? fehl('gemischt') : R.listeTeile(a, qs, art);   // nacht/ablehnungen: teils Liste (früher 'gemischt') -> alles wird Liste dieser Art, wie Word
    var f = folgen(a, qs); if (!f) return ohneTeile ? fehl('folge') : R.listeTeile(a, qs, art);   // nicht direkt folgend (früher 'folge') -> jede zusammenhängende Gruppe wird eine Liste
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
  /* nacht/ablehnungen: Liste auf eine gemischte oder nicht zusammenhängende Auswahl. Gruppen: Listenpunkte je Liste (andere Art -> Liste umbenennen,
     gleiche Art bleibt), übrige Blöcke je Folge von Geschwistern (-> neue Liste). Von hinten nach vorn, damit die Stellen davor gelten. */
  R.listeTeile = function (a, qs, art) {
    var gruppen = [], beiL = {}, rest = [];
    qs.forEach(function (q) {
      var li = vonTag(a, q, ['li']);
      if (li) { var L = elternQ(a, li); if (!L || !/^(ul|ol)$/.test(knoten(a, L).tagName)) return; if (!beiL[L]) { beiL[L] = { art: 'liste', q: L }; gruppen.push(beiL[L]); } }
      else rest.push(q);
    });
    rest.sort(function (x, y) { return ort(knoten(a, x)).startOffset - ort(knoten(a, y)).startOffset; });
    var lauf = [];
    rest.forEach(function (q) {
      if (lauf.length && folgen(a, lauf.concat([q]))) lauf.push(q);
      else { if (lauf.length) gruppen.push({ art: 'bloecke', qs: lauf }); lauf = [q]; }
    });
    if (lauf.length) gruppen.push({ art: 'bloecke', qs: lauf });
    if (!gruppen.length) return fehl('art');
    gruppen.forEach(function (g) { g.s = ort(knoten(a, g.q || g.qs[0])).startOffset; g.n = g.qs ? g.qs.map(function (q) { return ort(knoten(a, q)).startOffset; }) : null; });
    gruppen.sort(function (x, y) { return y.s - x.s; });
    var cur = a;
    for (var i = 0; i < gruppen.length; i++) {
      var g = gruppen[i], qBei = function (st) { for (var k = 0; k < cur.el.length; k++) if (ort(cur.el[k]) && ort(cur.el[k]).startOffset === st) return k + 1; return 0; };
      var r;
      if (g.art === 'liste') { var lq = qBei(g.s); if (!lq) return fehl('ort'); if (knoten(cur, lq).tagName === art) continue; r = Q().benenneUm(cur, lq, art); }
      else { var bq = g.n.map(qBei); if (bq.some(function (x) { return !x; })) return fehl('ort'); r = R.liste(cur, bq, art, true); }
      if (istFehler(r)) return r;
      cur = Q().analysiere(typeof r === 'string' ? r : r.src);
    }
    return cur === a ? fehl('art') : cur.src;
  };
  /* ---------- nacht-par-f (P1): Auswahl über einen Schritt hinweg; Enter teilt den Absatz ---------- */
  /* Auswahl m (Regel der Brücke) -> Zeichen-Offsets im Text des ganzen Dokuments (Q.alleTexte) und der markierte Text; null = nicht abbildbar */
  R.globalAuswahl = function (a, m) {
    if (!m || !m.q || m.i0 == null || m.grund) return null;
    var tk = Q().textknoten(a, m.q), t0 = tk[m.i0], t1 = tk[m.i1];
    if (!t0 || !t1 || t0.s == null || t1.s == null) return null;
    var alle = Q().alleTexte(a), c = 0, g0 = -1, g1 = -1, voll = [];
    for (var k = 0; k < alle.length; k++) {
      var t = alle[k];
      if (g0 < 0 && t.s === t0.s && t.e === t0.e) g0 = c + m.o0;
      if (g1 < 0 && t.s === t1.s && t.e === t1.e) g1 = c + m.o1;
      c += t.wert.length; voll.push(t.wert);
    }
    if (g0 < 0 || g1 < g0) return null;
    return { g0: g0, g1: g1, text: voll.join('').slice(g0, g1) };
  };
  /* Gegenstück nach dem Schritt: { a: {q, i, o}, e: {q, i, o} } (q/i wie Q.alleTexte: Elternelement und Index in dessen Textliste); null, wenn
     der Text an der Stelle nicht mehr derselbe ist oder ein Ende in einem Element ohne Stelle in der Quelle liegt */
  R.auswahlAusGlobal = function (a, w) {
    if (!w) return null;
    var alle = Q().alleTexte(a), c = 0, s = null, e = null, voll = [];
    for (var k = 0; k < alle.length; k++) {
      var t = alle[k], l = t.wert.length;
      if (!e && w.g1 > c && w.g1 <= c + l) e = { t: t, o: w.g1 - c };
      if (!s && (w.g0 < c + l || (w.g0 === w.g1 && w.g0 === c + l && w.g0 > c))) s = { t: t, o: w.g0 - c };
      c += l; voll.push(t.wert);
    }
    if (w.g0 === w.g1 && e) s = e;   // Schreibmarke: am Ende des vorderen Knotens (wie die Brücke)
    if (!s || !e || voll.join('').slice(w.g0, w.g1) !== w.text || !s.t.q || !e.t.q || s.t.i < 0 || e.t.i < 0) return null;
    return { a: { q: s.t.q, i: s.t.i, o: s.o }, e: { q: e.t.q, i: e.t.i, o: e.o } };
  };
  var TEIL_ABSATZ = { p: 1, h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, li: 1, dt: 1, dd: 1 };
  function mitStelle(r, stelle) { return typeof r === 'string' ? { src: r, stelle: stelle } : r; }
  function ohneId(tagText) { return tagText.replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, ''); }
  /* Enter im Absatz (Schreibmarke i/o im Textknoten i von q): der Absatz wird an der Stelle geteilt, wie in Word. Inline-Hüllen um die Stelle
     werden geschlossen und im neuen Absatz wieder geöffnet (ohne id). Überschrift am Ende -> neuer Absatz <p>. Am Ende bzw. am Anfang entsteht ein
     leerer Absatz mit <br> als Platzhalter (sonst hätte die Zeile keine Höhe). -> { src, stelle (Start des Absatzes, in dem es weitergeht) } | { fehler } */
  R.teileAbsatz = function (a, q, i, o) {
    var n0 = knoten(a, q); if (!n0) return fehl('ort');
    var tl = textliste(n0, []), t = tl[i];
    if (!tl.length && i === 0 && o === 0 && TEIL_ABSATZ[n0.tagName] && ort(n0) && ort(n0).startTag) {   // Enter im leeren Absatz: noch ein leerer danach
      var Le = ort(n0), ee = Le.startOffset + Q().ausschnitt(a, q).length, tg = /^h[1-6]$/.test(n0.tagName) ? 'p' : n0.tagName;
      var st = (tg === n0.tagName ? ohneId(a.src.slice(Le.startOffset, Le.startTag.endOffset)) : '<p>') + '<br></' + tg + '>';
      return mitStelle(Q().pruefeAufbau(a, a.src.slice(0, ee) + st + a.src.slice(ee), 2), ee);
    }
    if (!t || !ort(t)) return fehl('skript');
    var b = null, kette = [];
    for (var n = t.parentNode; n && n.tagName; n = n.parentNode) { if (TEIL_ABSATZ[n.tagName]) { b = n; break; } if (BLOCK.indexOf(n.tagName) >= 0 || n.tagName === 'body') break; kette.unshift(n); }
    if (!b) return teileLauf(a, q, i, o, t, kette, n);   // nacht/ablehnungen: Text ohne eigenen Absatz (direkt in td, div, section …): wie Word ein neuer Absatz
    var Lb = ort(b); if (!Lb || !Lb.startTag) return fehl('ort');
    for (var k = 0; k < kette.length; k++) if (!ort(kette[k]) || !ort(kette[k]).startTag || !ort(kette[k]).endTag) return fehl('ort');
    var s = Q().quellStelle(a, q, i, o); if (typeof s !== 'number') return s;
    var bt = textliste(b, []), bi = bt.indexOf(t); if (bi < 0) return fehl('ort');
    var vor = bt.slice(0, bi).map(function (x) { return x.value; }).join('') + t.value.slice(0, o), nach = t.value.slice(o) + bt.slice(bi + 1).map(function (x) { return x.value; }).join('');
    var LEER = /^[\t\n\f\r ]*$/, src = a.src, ende = Lb.startOffset + Q().ausschnitt(a, b.lwQ).length, neu, stelle;
    if (LEER.test(nach)) {   // am Ende: leerer Absatz danach (Überschrift -> p)
      var tag = /^h[1-6]$/.test(b.tagName) ? 'p' : b.tagName, start = tag === b.tagName ? ohneId(src.slice(Lb.startOffset, Lb.startTag.endOffset)) : '<p>';
      var stueck = start + '<br>' + (Lb.endTag || tag !== b.tagName ? '</' + tag + '>' : '');
      if (!Lb.endTag && !/^(p|li|dt|dd)$/.test(b.tagName)) return fehl('ort');
      neu = src.slice(0, ende) + stueck + src.slice(ende); stelle = ende;
      return mitStelle(Q().pruefeAufbau(a, neu, 2), stelle);
    }
    if (LEER.test(vor)) {   // am Anfang: leerer Absatz davor, es geht im bisherigen Absatz weiter
      var st0 = ohneId(src.slice(Lb.startOffset, Lb.startTag.endOffset)), stv = st0 + '<br>' + '</' + b.tagName + '>';
      neu = src.slice(0, Lb.startOffset) + stv + src.slice(Lb.startOffset); stelle = Lb.startOffset + stv.length;
      return mitStelle(Q().pruefeAufbau(a, neu, 2), stelle);
    }
    var zu = kette.slice().reverse().map(function (x) { return '</' + x.tagName + '>'; }).join(''), auf = kette.map(function (x) { var L = ort(x); return ohneId(src.slice(L.startOffset, L.startTag.endOffset)); }).join('');
    var bStart = ohneId(src.slice(Lb.startOffset, Lb.startTag.endOffset)), mitte = zu + (Lb.endTag ? '</' + b.tagName + '>' : '') + bStart + auf;
    if (!Lb.endTag && !/^(p|li|dt|dd)$/.test(b.tagName)) return fehl('ort');
    neu = src.slice(0, s) + mitte + src.slice(s); stelle = s + zu.length + (Lb.endTag ? b.tagName.length + 3 : 0);
    return mitStelle(Q().pruefeAufbau(a, neu, 1 + kette.length), stelle);
  };
  /* nacht/ablehnungen: Enter in Text, der in keinem Absatz steht (anonymer Textlauf in td/th, div, section, caption, body …). Wie Word (und Chrome beim
     Bearbeiten): der Lauf wird an der Stelle geteilt, der zweite Teil kommt in ein neutrales <div> (ohne Klasse, ohne Abstand); Inline-Hüllen werden
     geschlossen und im neuen <div> wieder geöffnet. Am Ende: <div><br></div> nach dem Lauf; am Anfang: <div><br></div> davor. In <pre>: Zeilenwechsel. */
  function teileLauf(a, q, i, o, t, kette, C) {
    if (!C || !C.tagName || !ort(C) || !ort(C).startTag) return fehl('ort');
    for (var k = 0; k < kette.length; k++) if (!ort(kette[k]) || !ort(kette[k]).startTag || !ort(kette[k]).endTag) return fehl('ort');
    var s = Q().quellStelle(a, q, i, o); if (typeof s !== 'number') return s;
    var src = a.src, LC = ort(C);
    if (C.tagName === 'pre' || C.tagName === 'textarea') {   // Zeilenwechsel im vorformatierten Text (Elementzahl bleibt, Text wächst um den Wechsel)
      var nlz = a.zeilenende === '\r\n' ? '\r\n' : '\n', zw = src.slice(0, s) + (s === LC.startTag.endOffset ? nlz + nlz : nlz) + src.slice(s), bz;   // nlz doppelt: direkt nach <pre> schluckt der Parser einen Zeilenwechsel
      try { bz = Q().analysiere(zw); } catch (e) { return fehl('aufbau'); }
      return bz.el.length === a.el.length ? mitStelle(zw, LC.startOffset) : fehl('aufbau');
    }
    var oben = kette.length ? kette[0] : t, sg = kinder(C), ix = sg.indexOf(oben); if (ix < 0) return fehl('ort');
    function inline(x) { return x.nodeName === '#text' || x.nodeName === '#comment' || (x.tagName && BLOCK.indexOf(x.tagName) < 0 && !/^(ul|ol|dl|table|hr|form|fieldset|nav|menu|p|h[1-6])$/.test(x.tagName)); }
    var v = ix, h = ix; while (v > 0 && inline(sg[v - 1])) v--; while (h < sg.length - 1 && inline(sg[h + 1])) h++;
    for (var j = v; j <= h; j++) if (!ort(sg[j])) return fehl('ort');
    var lauf = sg.slice(v, h + 1), texte = [];
    lauf.forEach(function (x) { if (x.nodeName === '#text') texte.push(x); else if (x.tagName) textliste(x, texte); });
    var ti = texte.indexOf(t); if (ti < 0) return fehl('ort');
    var vor = texte.slice(0, ti).map(function (x) { return x.value; }).join('') + t.value.slice(0, o), nach = t.value.slice(o) + texte.slice(ti + 1).map(function (x) { return x.value; }).join('');
    var LEER = /^[\t\n\f\r ]*$/, start = ort(sg[v]).startOffset, ende = ort(sg[h]).endOffset, leerDiv = '<div><br></div>', neu;
    if (LEER.test(nach)) { neu = src.slice(0, ende) + leerDiv + src.slice(ende); return mitStelle(Q().pruefeAufbau(a, neu, 2), ende); }
    if (LEER.test(vor)) { neu = src.slice(0, start) + leerDiv + src.slice(start); return mitStelle(Q().pruefeAufbau(a, neu, 2), C.tagName === 'body' ? start + leerDiv.length : LC.startOffset); }
    var zu = kette.slice().reverse().map(function (x) { return '</' + x.tagName + '>'; }).join(''), auf = kette.map(function (x) { var L = ort(x); return ohneId(src.slice(L.startOffset, L.startTag.endOffset)); }).join('');
    neu = src.slice(0, s) + zu + '<div>' + auf + src.slice(s, ende) + '</div>' + src.slice(ende);
    return mitStelle(Q().pruefeAufbau(a, neu, 1 + kette.length), s + zu.length);
  }
  R.teileLauf = teileLauf;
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
    /* nacht/ablehnungen: left/top in anderen Einheiten (mm, %, em, calc …): wie Word verschieben, die Verschiebung kommt als px dazu (calc) */
    function plus(v, d) {
      if (!isNaN(px(v))) return Math.round(px(v) + d) + 'px';
      var m = /^calc\((.*) ([+-]) (\d+(?:\.\d+)?)px\)$/.exec(v); if (m) { var z = Math.round((m[2] === '-' ? -1 : 1) * parseFloat(m[3]) + d); return z ? 'calc(' + m[1] + (z < 0 ? ' - ' : ' + ') + Math.abs(z) + 'px)' : m[1]; }
      if (/^-?[\d.]+(mm|cm|pt|%|em|rem|vw|vh|in|pc|ex|ch)$/.test(v) || /^(calc|var|min|max|clamp)\(/.test(v)) return d ? 'calc(' + v + (d < 0 ? ' - ' : ' + ') + Math.abs(Math.round(d)) + 'px)' : v;
      return v === 'auto' ? Math.round(d) + 'px' : null;
    }
    var w = { left: plus(l, dx), top: plus(t, dy) };
    if (w.left === null || w.top === null) return fehl('einheit');
    if (!pos || pos === 'static') w.position = 'relative';
    if (w.left === '0px' && w.top === '0px' && w.position === undefined && pos === 'relative' && !l && !t) return a.src;
    return R.stile(a, [q], w);
  };
  R.gruppieren = function (a, qs) {
    var f = folgen(a, qs);
    if (!f && qs.length >= 2) return R.gruppierenFrei(a, qs);   // nacht/ablehnungen: frei liegende Objekte (absolute) im selben Element, nicht nebeneinander
    if (!f || f.length < 2) return fehl('folge');
    var nr = 1; a.el.forEach(function (n) { var g = parseInt(attr(n, 'data-lw-gruppe'), 10); if (g >= nr) nr = g + 1; });
    var s0 = ort(knoten(a, f[0])).startOffset, e1 = ort(knoten(a, f[f.length - 1])).startOffset + Q().ausschnitt(a, f[f.length - 1]).length;
    var neu = a.src.slice(0, s0) + '<div data-lw-gruppe="' + nr + '">' + a.src.slice(s0, e1) + '</div>' + a.src.slice(e1);
    return Q().pruefeAufbau(a, neu, 1);
  };
  /* Wie Word Formen gruppiert: nur frei liegende Objekte (position absolute/fixed im style) gleicher Eltern. Die späteren rücken hinter das erste
     (ihre Lage bezieht sich auf dasselbe Element, bleibt also); die Gruppe steht an der Stelle des ersten. Objekte im Textfluss gruppiert Word nicht. */
  R.gruppierenFrei = function (a, qs) {
    var g = geschwister(a, qs[0]), idx = qs.map(function (q) { return g.indexOf(q); });
    if (idx.some(function (i) { return i < 0; })) return fehl('folge');
    if (!qs.every(function (q) { return /^(absolute|fixed)$/.test(String(R.stilWert(a, q, 'position') || '')); })) return fehl('folge');
    var sortiert = qs.slice().sort(function (x, y) { return ort(knoten(a, x)).startOffset - ort(knoten(a, y)).startOffset; });
    var teile = sortiert.map(function (q) { return Q().ausschnitt(a, q); }), src = a.src;
    for (var k = sortiert.length - 1; k >= 1; k--) {   // von hinten: spätere entfernen
      var L = ort(knoten(a, sortiert[k])); src = src.slice(0, L.startOffset) + src.slice(L.startOffset + teile[k].length);
    }
    var nr = 1; a.el.forEach(function (n) { var x = parseInt(attr(n, 'data-lw-gruppe'), 10); if (x >= nr) nr = x + 1; });
    var L0 = ort(knoten(a, sortiert[0])), e0 = L0.startOffset + teile[0].length;
    var neu = src.slice(0, L0.startOffset) + '<div data-lw-gruppe="' + nr + '">' + teile.join('') + '</div>' + src.slice(e0);
    var b; try { b = Q().analysiere(neu); } catch (e) { return fehl('aufbau'); }   // eigene Prüfung: Text wandert mit, darum gleiche Elemente (+ div) und gleiche Zeichen
    var tags = function (x) { return x.el.map(function (n) { return n.tagName; }).sort().join(','); };
    var zeichen = function (x) { return x.el.filter(function (n) { return n.tagName === 'body'; }).map(function () { return Q().alleTexte(x).map(function (t) { return t.wert; }).join('').split('').sort().join(''); })[0]; };
    if (b.el.length !== a.el.length + 1 || tags(b) !== tags({ el: a.el.concat([{ tagName: 'div' }]) }) || zeichen(b) !== zeichen(a)) return fehl('aufbau');
    return neu;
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
  /* nacht/ablehnungen: Spalten einfügen und löschen über das Raster (wie Word auch bei verbundenen Zellen): eine Zelle, die über die neue Grenze reicht,
     wird breiter (colspan + 1); eine verbundene Zelle in der gelöschten Spalte wird schmaler (colspan − 1). Neue Zellen: &nbsp;, Tag wie der Nachbar. */
  function zellOps(a, ops) { ops.sort(function (x, y) { return y.off - x.off || y.nr - x.nr; }); var src = a.src; ops.forEach(function (o) { src = o.tun(src); }); return src; }
  R.spalteEin = function (a, t, wo) {
    var g = R.raster(a, t.tabelle), e = g.zellen.filter(function (x) { return x.q === t.zelle; })[0]; if (!e) return fehl('tabelle');
    var k = wo === 'links' ? e.c : e.c + e.cs, ops = [], neuZ = 0, breiter = {}, nr = 0;
    g.zeilen.forEach(function (trq, r) {
      var reihe = g.belegt[r] || [], l = reihe[k - 1], re = reihe[k];
      if (l && re && l === re) { if (l.r === r && !breiter[l.q]) { breiter[l.q] = 1; var L0 = ort(knoten(a, l.q)), cs = l.cs + 1, q0 = l.q; ops.push({ off: L0.startOffset, nr: nr++, tun: function (s) { return Q().setzeAttribut(mitSrc(a, s), q0, 'colspan', String(cs)); } }); } return; }
      var vorb = (wo === 'links' ? re || l : l || re), tg = vorb ? knoten(a, vorb.q).tagName : 'td', html = '<' + tg + '>&nbsp;</' + tg + '>';
      var vor = g.zellen.filter(function (x) { return x.r === r && x.c < k; }).pop(), off;
      if (vor) off = ort(knoten(a, vor.q)).endOffset; else off = ort(knoten(a, trq)).startTag.endOffset;
      neuZ++; ops.push({ off: off, nr: nr++, tun: function (s) { return s.slice(0, off) + html + s.slice(off); } });
    });
    return nurZellenText(a, zellOps(a, ops), neuZ);
  };
  /* abc-C1 2b-6: wie Word: ist es die einzige Zeile (Spalte), geht mit ihr die ganze Tabelle */
  R.zeileWeg = function (a, t) { return t.zeilen.length < 2 ? Q().entferne(a, t.tabelle) : Q().entferne(a, t.zeile); };
  R.spalteWeg = function (a, t) {
    var g = R.raster(a, t.tabelle), e = g.zellen.filter(function (x) { return x.q === t.zelle; })[0]; if (!e) return fehl('tabelle');
    var n = g.belegt.reduce(function (m, r) { return Math.max(m, r.length); }, 0); if (n < 2) return Q().entferne(a, t.tabelle);
    var c = e.c, gesehen = {}, schmaler = [], weg = [];
    g.belegt.forEach(function (reihe) { var x = reihe[c]; if (!x || gesehen[x.q]) return; gesehen[x.q] = 1; if (x.cs > 1) schmaler.push(x); else weg.push(x.q); });
    var src = a.src, b = a;
    schmaler.forEach(function (x) { src = Q().setzeAttribut(b, x.q, 'colspan', x.cs - 1 > 1 ? String(x.cs - 1) : null); b = Q().analysiere(src); });
    absteigend(b, weg).forEach(function (cq) { src = Q().entferne(mitSrc(b, src), cq); });
    return src;
  };
  R.kopfzeile = function (a, t) {   // erste Zeile: td <-> th
    var erste = knoten(a, t.zeilen[0]), z = zellen(erste), alleTh = z.every(function (c) { return c.tagName === 'th'; });
    return R.umbenennen(a, z.map(function (c) { return c.lwQ; }), alleTh ? 'td' : 'th');
  };
  R.beschriftung = function (a, t, text) {   // <caption> als erstes Kind der Tabelle
    var tab = knoten(a, t.tabelle);
    var et = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    /* abc-C1 2b-12: eine Tabelle hat höchstens ein <caption> (HTML); jede weitere Beschriftung steht als Absatz «beschriftung» unter der Tabelle (wie weitere Beschriftungen in Word), gekennzeichnet für das Tabellenverzeichnis */
    if (kinder(tab).some(function (k) { return k.tagName === 'caption'; })) return Q().fuegeEin(a, t.tabelle, '<p class="beschriftung" data-lw-tabellenbeschriftung="">' + et + '</p>', 'nach');
    return Q().fuegeEin(a, t.tabelle, '<caption>' + et + '</caption>', 'anfang');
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
  var MK = R.MARKER = { kommentar: 'data-lw-kommentar', gruppe: 'data-lw-gruppe', ebene: 'data-lw-ebene', gesperrt: 'data-lw-gesperrt', nichtDrucken: 'data-lw-nicht-drucken',
    stichwort: 'data-lw-stichwort', fassung: 'data-lw-fassung', notiz: 'data-lw-notiz', band: 'data-lw-band', verzeichnis: 'data-lw-verzeichnis', abschnitt: 'data-lw-abschnitt' };
  R.mitMarker = function (a, name) { var l = []; a.el.forEach(function (n, i) { if (attr(n, name) != null) l.push(i + 1); }); return l; };
  R.kommentarHtml = function (a, q, text) {   // Vorschlag B: HTML-Kommentar vor dem Element
    return Q().fuegeEin(a, q, '<!-- LW-Kommentar: ' + String(text).replace(/--/g, '‑‑').replace(/>/g, '›') + ' -->', 'vor');
  };

  /* ---------- Stilblöcke der Band-Funktionen: <style data-lw-stil="…"> einmal je Art, im head (sonst vor dem ersten Element im body) ---------- */
  R.STIL = {
    druck: '@media print{[data-lw-nicht-drucken]{display:none!important}}',
    animation: '@media screen and (prefers-reduced-motion:no-preference){[data-lw-animation="erscheinen"]{animation:lw-erscheinen .01s .4s backwards}[data-lw-animation="einblenden"]{animation:lw-einblenden .8s ease backwards}[data-lw-animation="einfliegen"]{animation:lw-einfliegen .8s ease-out backwards}[data-lw-animation="zoomen"]{animation:lw-zoomen .7s ease-out backwards}[data-lw-animation="pulsieren"]{animation:lw-pulsieren 1s ease-in-out 1}[data-lw-animation="vergroessern"]{animation:lw-vergroessern 1s ease-in-out 1}}' +
      '@keyframes lw-erscheinen{from{opacity:0}}@keyframes lw-einblenden{from{opacity:0}}@keyframes lw-einfliegen{from{opacity:0;translate:0 2em}}@keyframes lw-zoomen{from{opacity:0;scale:.6}}@keyframes lw-pulsieren{50%{opacity:.55}}@keyframes lw-vergroessern{50%{scale:1.12}}'
  };
  R.ANIMATIONEN = ['erscheinen', 'einblenden', 'einfliegen', 'zoomen', 'pulsieren', 'vergroessern'];
  R.AUSGANG = ['ausblenden', 'hinausfliegen'];   // nacht-band (B8): Ausgangs-Effekte wirken nur in der Vorführung beim Verlassen der Seite; ohne Regel in der Datei bleibt der Inhalt sichtbar
  R.hatStil = function (a, art) { return a.el.some(function (n) { return n.tagName === 'style' && attr(n, 'data-lw-stil') === art; }); };
  R.wahlNachStil = function (a, art, neu, q) {   // Wahl q bleibt auf demselben Element, auch wenn ein neuer Stilblock die Nummern verschiebt; gibt startOffset oder null
    if (!q || typeof neu !== 'string' || R.hatStil(a, art) || neu.indexOf('data-lw-stil="' + art + '"') < 0) return null;
    try { var b = Q().analysiere(neu), alt = a.el[q - 1], n = b.el[q]; if (!n || !alt || n.tagName !== alt.tagName) return null; return n.sourceCodeLocation.startOffset; } catch (e) { return null; }
  };
  R.stilBlock = function (a, art) {   // gibt die Quelle mit dem Block zurück (unverändert, wenn es ihn schon gibt)
    if (R.hatStil(a, art)) return a.src;
    var html = '<style data-lw-stil="' + art + '">' + R.STIL[art] + '</style>';
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') return Q().fuegeEin(a, i + 1, html, 'ende');
    for (var j = 0; j < a.el.length; j++) if (a.el[j].tagName === 'body') return Q().fuegeEin(a, j + 1, html, 'anfang');
    return fehl('aufbau');
  };
  /* Marker setzen und den nötigen Stilblock in einem Schritt (z. B. «Nicht drucken» + Druckregel) */
  R.attrsMitStil = function (a, qs, name, wert, art) {
    var src = R.attrs(a, qs, name, wert);
    if (istFehler(src) || wert === null) return src;
    var b = Q().analysiere(src); return R.stilBlock(b, art);
  };
  /* Abschnittsumbruch davor (F3, Welle 1). Im Werkzeug beginnt ein neuer Abschnitt immer auf einer neuen Seite (10d-fluss.js: block.abschnitt -> seiteVorher) und trägt eigene
     Seitenangaben (07b-abschnitte.js). Im HTML-Original: das Element trägt data-lw-abschnitt (unterscheidbar vom blossen Seitenumbruch) und break-before:page.
     Der Wert des Kennzeichens merkt, ob der Seitenumbruch schon vorher da war («seite»): dann bleibt er beim Entfernen stehen. Zweiter Klick = Entfernen. */
  R.abschnitt = function (a, qs) {
    var q = qs[0], m = attr(knoten(a, q), MK.abschnitt);
    if (m != null) {
      var s1 = R.attrs(a, [q], MK.abschnitt, null);
      if (m === 'seite' || R.stilWert(a, q, 'break-before') !== 'page') return s1;
      return R.stile(Q().analysiere(s1), [q], { 'break-before': null });
    }
    var schon = R.stilWert(a, q, 'break-before') === 'page', s2 = schon ? a.src : R.stile(a, [q], { 'break-before': 'page' });
    return R.attrs(Q().analysiere(s2), [q], MK.abschnitt, schon ? 'seite' : '');
  };
  R.ebenenNamen = function (a) { var g = {}, l = []; a.el.forEach(function (n) { var v = attr(n, MK.ebene); if (v != null && !g[v]) { g[v] = 1; l.push(v); } }); return l; };
  R.inEbene = function (a, name) { var l = []; a.el.forEach(function (n, i) { if (attr(n, MK.ebene) === name) l.push(i + 1); }); return l; };
  /* ---------- Lesende Prüfungen, Teil 2 (nacht-band, Block 2): Text je Block, Barrierefreiheit der HTML ---------- */
  R.textBloecke = function (a) {   // [{q, text}] in Dokumentreihenfolge, je nächstem Block-Vorfahren; ohne head/script/style/template
    var map = {}, reihe = [], BL = /^(p|li|td|th|h[1-6]|dt|dd|caption|figcaption|blockquote|summary|label|button|div|section|article|body)$/;
    (function lauf(n, blk) {
      if (n.tagName === 'head' || OHNE_TEXT[n.tagName] || n.lwImTemplate) return;
      if (n.tagName && BL.test(n.tagName) && n.lwQ) blk = n.lwQ;
      kinder(n).forEach(function (k) {
        if (k.nodeName === '#text') { if (!blk || !/\S/.test(k.value)) return; if (!map[blk]) { map[blk] = { q: blk, text: '' }; reihe.push(map[blk]); } map[blk].text += k.value; }
        else if (k.tagName) lauf(k, blk);
      });
    })(a.doc, 0);
    reihe.forEach(function (r) { r.text = r.text.replace(/\s+/g, ' ').trim(); });
    return reihe.filter(function (r) { return r.text; });
  };
  R.barrierefreiHtml = function (a) {   // Regeln, die nur die HTML-Datei betreffen: [{art:'muss'|'sollte', text, q}]
    var f = [], html = null, h = 0, titel = null;
    a.el.forEach(function (n) {
      if (n.tagName === 'html') html = n;
      if (n.tagName === 'title') titel = n;
      if (n.lwImTemplate) return;
      if (n.tagName === 'img' && attr(n, 'alt') === null) f.push({ art: 'muss', q: n.lwQ, text: 'Bild ohne Alternativtext (alt): ' + String(attr(n, 'src') || '').slice(0, 60) });
      if (n.tagName === 'img' && attr(n, 'alt') !== null && /\.(png|jpe?g|gif|webp|svg)$/i.test(attr(n, 'alt'))) f.push({ art: 'sollte', q: n.lwQ, text: 'Alternativtext ist ein Dateiname: ' + attr(n, 'alt') });
      var m = /^h([1-6])$/.exec(n.tagName || '');
      if (m) { var e = +m[1]; if (h && e > h + 1) f.push({ art: 'sollte', q: n.lwQ, text: 'Überschrift springt von h' + h + ' auf h' + e + ': ' + textliste(n, []).map(function (t) { return t.value; }).join('').trim().slice(0, 60) }); h = e; }
      if ((n.tagName === 'a' || n.tagName === 'button') && !textliste(n, []).some(function (t) { return /\S/.test(t.value); }) && !attr(n, 'aria-label') && !attr(n, 'title') && !kinder(n).some(function (k) { return k.tagName === 'img' && attr(k, 'alt'); }))
        f.push({ art: 'muss', q: n.lwQ, text: (n.tagName === 'a' ? 'Link' : 'Knopf') + ' ohne lesbaren Namen' });
      if (n.tagName === 'table' && !a.el.some(function (x) { var p = x; if (x.tagName !== 'th') return false; while (p && p !== n) p = p.parentNode; return p === n; })) f.push({ art: 'sollte', q: n.lwQ, text: 'Tabelle ohne Kopfzellen (th)' });
    });
    if (html && !attr(html, 'lang')) f.unshift({ art: 'muss', q: html.lwQ, text: 'Die Sprache der Seite fehlt (<html lang="de">).' });
    if (!titel || !textliste(titel, []).some(function (t) { return /\S/.test(t.value); })) f.unshift({ art: 'muss', q: 0, text: 'Der Titel der Seite fehlt (<title>).' });
    return f;
  };
  /* ---------- Objekte und Bilder, Teil 2 (nacht-band, Block 2): Lage/Grösse, Verteilen, gleiche Grösse, Bild ---------- */
  R.laenge = function (v) {   // Eingabe -> CSS-Länge; '' = entfernen (null); ungültig = undefined
    v = String(v == null ? '' : v).trim().replace(',', '.');
    if (v === '') return null;
    if (/^auto$/i.test(v)) return 'auto';
    var m = /^(-?\d+(?:\.\d+)?)\s*(px|mm|cm|pt|%|em|rem)?$/i.exec(v);
    return m ? m[1] + (m[2] ? m[2].toLowerCase() : 'px') : undefined;
  };
  R.lage = function (a, q, w) {   // w: {breite, hoehe, links, oben} als Eingabetext; links/oben setzen position:relative, wenn das Element nicht positioniert ist
    var o = {}, z = { breite: 'width', hoehe: 'height', links: 'left', oben: 'top' }, falsch = false;
    Object.keys(z).forEach(function (k) { if (!(k in w)) return; var v = R.laenge(w[k]); if (v === undefined) falsch = true; else o[z[k]] = v; });
    if (falsch) return fehl('zahl');
    var pos = R.stilWert(a, q, 'position');
    if ((o.left || o.top) && (!pos || pos === 'static')) o.position = 'relative';
    if (!o.left && !o.top && pos === 'relative' && 'left' in o && 'top' in o) o.position = null;
    return R.stile(a, [q], o);
  };
  /* Gleichmässig verteilen: l = [{q, x, y, b, h}] (gemessen im Rahmen); erstes und letztes bleiben, die anderen rücken mit left/top (px, relativ) */
  R.verteilen = function (a, l, achse) {
    if (!l || l.length < 3) return fehl('drei');
    var X = achse === 'v' ? 'y' : 'x', G = achse === 'v' ? 'h' : 'b', s = l.slice().sort(function (p, r) { return p[X] - r[X]; });
    var ges = s[s.length - 1][X] + s[s.length - 1][G] - s[0][X], summe = s.reduce(function (t, e) { return t + e[G]; }, 0), luecke = (ges - summe) / (s.length - 1);
    var ziel = s[0][X] + s[0][G], verschieb = [];
    for (var i = 1; i < s.length - 1; i++) { var d = Math.round(ziel + luecke - s[i][X]); if (d) verschieb.push({ q: s[i].q, d: d }); ziel = ziel + luecke + s[i][G]; }
    if (!verschieb.length) return a.src;
    var src = a.src, fehler = null;
    absteigend(a, verschieb.map(function (v) { return v.q; })).forEach(function (q) {
      if (fehler) return; var d = verschieb.filter(function (v) { return v.q === q; })[0].d;
      var r = R.verschiebeFrei(mitSrc(a, src), q, achse === 'v' ? 0 : d, achse === 'v' ? d : 0);
      if (istFehler(r)) fehler = r; else src = r;
    });
    return fehler || src;
  };
  /* Gleiche Breite/Höhe wie das zuerst gewählte (gemessene Aussenmasse; box-sizing:border-box, damit Rand und Innenabstand mitzählen) */
  R.gleichGross = function (a, ref, qs, was) {
    if (!ref || !qs.length) return fehl('zwei');
    var w = { 'box-sizing': 'border-box' };
    if (was !== 'hoehe') w.width = Math.round(ref.b * 100) / 100 + 'px';
    if (was !== 'breite') w.height = Math.round(ref.h * 100) / 100 + 'px';
    return R.stile(a, qs, w);
  };
  R.istBild = function (a, q) { var n = knoten(a, q); return !!n && n.tagName === 'img'; };
  R.bildErsetzen = function (a, q, src) {
    if (!R.istBild(a, q)) return fehl('bild');
    if (!/^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(String(src))) return fehl('art');
    var s = Q().setzeAttribut(a, q, 'src', src);
    return attr(knoten(a, q), 'srcset') != null ? Q().setzeAttribut(mitSrc(a, s), q, 'srcset', null) : s;
  };
  R.verhaeltnis = function (a, q) {   // Originalverhältnis: die zweite Seite folgt der ersten (height bzw. width auf auto), object-fit weg
    if (!R.istBild(a, q)) return fehl('bild');
    var w = R.stilWert(a, q, 'width') || attr(knoten(a, q), 'width'), h = R.stilWert(a, q, 'height') || attr(knoten(a, q), 'height');
    var o = { 'object-fit': null, 'aspect-ratio': null };
    if (w) o.height = 'auto'; else if (h) o.width = 'auto'; else if (!R.stilWert(a, q, 'object-fit') && !R.stilWert(a, q, 'aspect-ratio')) return fehl('verhaeltnis');
    return R.stile(a, [q], o);
  };
  R.zuschneiden = function (a, q, p) {   // p = {oben, rechts, unten, links} in % des Bildes; alles 0 = Zuschnitt weg; negativ = Rand erweitern (abc-C1 2b-4, Chrome nimmt inset(-10% …) an, gemessen). CSS object-view-box (Chrome)
    if (!R.istBild(a, q)) return fehl('bild');
    var v = ['oben', 'rechts', 'unten', 'links'].map(function (k) { var x = parseFloat(String(p[k] == null ? 0 : p[k]).replace(',', '.')); return isFinite(x) ? x : NaN; });
    if (v.some(function (x) { return isNaN(x) || x <= -100 || x >= 100; }) || v[0] + v[2] >= 100 || v[1] + v[3] >= 100) return fehl('prozent');
    var leer = v.every(function (x) { return !x; });
    return R.stile(a, [q], { 'object-view-box': leer ? null : 'inset(' + v.map(function (x) { return x + '%'; }).join(' ') + ')' });
  };
  R.zuschnittLies = function (a, q) { var m = /^inset\(([^)]*)\)$/.exec(R.stilWert(a, q, 'object-view-box') || ''); if (!m) return { oben: 0, rechts: 0, unten: 0, links: 0 }; var t = m[1].trim().split(/\s+/).map(parseFloat); while (t.length < 4) t.push(t[t.length === 3 ? 1 : t.length === 2 ? 0 : 0]); return { oben: t[0], rechts: t[1], unten: t[2], links: t[3] }; };
  /* ---------- Tabelle, Teil 2 (nacht-band, Block 2): Raster, verbinden, teilen, sortieren, Breiten, Tabelle teilen, Stil, Ampel ---------- */
  R.raster = function (a, tq) {   // Zellen mit Zeile/Spalte im Raster (colspan/rowspan berücksichtigt)
    var zl = zeilen(knoten(a, tq)), belegt = [], liste = [];
    zl.forEach(function (tr, r) {
      belegt[r] = belegt[r] || []; var c = 0;
      zellen(tr).forEach(function (z) {
        while (belegt[r][c]) c++;
        var cs = Math.max(1, +attr(z, 'colspan') || 1), rs = Math.max(1, +attr(z, 'rowspan') || 1), e = { q: z.lwQ, r: r, c: c, cs: cs, rs: rs, zeile: tr.lwQ };
        for (var i = 0; i < rs; i++) { belegt[r + i] = belegt[r + i] || []; for (var j = 0; j < cs; j++) belegt[r + i][c + j] = e; }
        liste.push(e); c += cs;
      });
    });
    return { zeilen: zl.map(function (tr) { return tr.lwQ; }), zellen: liste, belegt: belegt };
  };
  function innen(a, n) { var L = ort(n); return L && L.startTag && L.endTag ? a.src.slice(L.startTag.endOffset, L.endTag.startOffset) : null; }
  function leer(html) { return !String(html || '').replace(/<br\s*\/?>/gi, '').replace(/&nbsp;|&#160;| /g, '').trim(); }
  R.verbinden = function (a, t, richtung) {   // mit der rechten oder unteren Nachbarzelle; Inhalt der Nachbarzelle kommt nach einem <br> dazu
    var g = R.raster(a, t.tabelle), e = g.zellen.filter(function (x) { return x.q === t.zelle; })[0];
    if (!e) return fehl('tabelle');
    var z = g.zellen.filter(function (x) { return richtung === 'unten' ? x.r === e.r + e.rs && x.c === e.c && x.cs === e.cs : x.r === e.r && x.c === e.c + e.cs && x.rs === e.rs; })[0];
    if (!z) return fehl('nachbar');
    var nz = knoten(a, z.q), ne = knoten(a, e.q), inh = innen(a, nz), ein = innen(a, ne);
    if (inh === null || ein === null) return fehl('aufbau');
    var src = Q().entferne(a, z.q); if (istFehler(src)) return src;
    if (!leer(inh)) src = Q().fuegeEin(mitSrc(a, src), e.q, (leer(ein) ? '' : '<br>') + inh, 'ende');
    if (leer(ein) && !leer(inh)) { var L = ort(ne); src = src.slice(0, L.startTag.endOffset) + src.slice(L.startTag.endOffset).replace(ein, ''); }
    return Q().setzeAttribut(mitSrc(a, src), e.q, richtung === 'unten' ? 'rowspan' : 'colspan', String(richtung === 'unten' ? e.rs + z.rs : e.cs + z.cs));
  };
  R.zelleTeilen = function (a, t) {   // verbundene Zelle: wieder einzeln; einfache Zelle: in zwei Spalten (Nachbarn der Spalte bekommen colspan+1)
    var g = R.raster(a, t.tabelle), e = g.zellen.filter(function (x) { return x.q === t.zelle; })[0];
    if (!e) return fehl('tabelle');
    var z = knoten(a, e.q), tg = z.tagName, leerZ = '<' + tg + '>&nbsp;</' + tg + '>', ops = [];   // {off, tun(src)}
    function nach(q, html) { var L = ort(knoten(a, q)); ops.push({ off: L.endOffset, tun: function (s) { return s.slice(0, L.endOffset) + html + s.slice(L.endOffset); } }); }
    function anfang(trq, html) { var L = ort(knoten(a, trq)); ops.push({ off: L.startTag.endOffset, tun: function (s) { return s.slice(0, L.startTag.endOffset) + html + s.slice(L.startTag.endOffset); } }); }
    function attrSetzen(q, name, wert) { var L = ort(knoten(a, q)); ops.push({ off: L.startOffset, tun: function (s) { return Q().setzeAttribut(mitSrc(a, s), q, name, wert); } }); }
    if (e.cs > 1 || e.rs > 1) {
      if (e.cs > 1) nach(e.q, new Array(e.cs).join(leerZ));
      for (var r = e.r + 1; r < e.r + e.rs && r < g.zeilen.length; r++) {
        var vor = g.zellen.filter(function (x) { return x.r === r && x.c < e.c; }).pop();
        if (vor) nach(vor.q, new Array(e.cs + 1).join(leerZ)); else anfang(g.zeilen[r], new Array(e.cs + 1).join(leerZ));
      }
      if (e.cs > 1) attrSetzen(e.q, 'colspan', null);
      if (e.rs > 1) attrSetzen(e.q, 'rowspan', null);
    } else {
      nach(e.q, leerZ);
      var gesehen = {};
      g.belegt.forEach(function (reihe) { var x = reihe[e.c]; if (x && x.q !== e.q && !gesehen[x.q]) { gesehen[x.q] = 1; attrSetzen(x.q, 'colspan', String(x.cs + 1)); } });
    }
    ops.sort(function (x, y) { return y.off - x.off; });
    var src = a.src; ops.forEach(function (o) { src = o.tun(src); });
    return src;
  };
  /* nacht/ablehnungen: Sortieren wie Word. Kopfzeilen = die Zeilen am Anfang, die im thead stehen oder nur th haben; Zeilen im tfoot bleiben stehen.
     Alle übrigen Zeilen werden sortiert, auch über mehrere tbody hinweg (jede Stelle einer Datenzeile bekommt die Zeile, die nach dem Sortieren dorthin
     gehört). Waagrecht verbundene Zellen gehen (Spalte nach dem Raster); senkrecht verbundene Zellen in den Datenzeilen lehnt auch Word ab. */
  R.sortierZeilen = function (a, t) {
    var tab = knoten(a, t.tabelle), zl = zeilen(tab), kopf = true;
    return zl.filter(function (tr) {
      if (tr.parentNode.tagName === 'tfoot') return false;
      if (kopf && (tr.parentNode.tagName === 'thead' || zellen(tr).every(function (c) { return c.tagName === 'th'; }))) return false;
      kopf = false; return true;
    });
  };
  R.sortieren = function (a, t, ab) {
    var l = R.sortierZeilen(a, t); if (l.length < 2) return fehl('sortieren');
    if (l.some(function (tr) { return !ort(tr); })) return fehl('ort');
    var g = R.raster(a, t.tabelle), e = g.zellen.filter(function (x) { return x.q === t.zelle; })[0], sp = e ? e.c : t.spalte;
    var rIdx = l.map(function (tr) { return g.zeilen.indexOf(tr.lwQ); });
    var senk = g.zellen.filter(function (z) { return z.rs > 1 && rIdx.some(function (r) { return r >= z.r && r < z.r + z.rs; }); })[0];
    /* abc-C2: Word lehnt das auch ab (Microsoft Answers «how sort table containing merged cells», Word 2010: Meldung, dass Sortieren bei verbundenen Zellen nicht geht; MVP: nur nach dem Trennen der Zellen) [gelesen, Forum]. Wir lehnen ab und sagen, welche Zelle es ist. */
    if (senk) return { fehler: 'senkrecht', satz: 'Sortieren geht hier nicht: Die Zelle in Zeile ' + (senk.r + 1) + ', Spalte ' + (senk.c + 1) + ' ist über ' + senk.rs + ' Zeilen verbunden, dann bleiben die Zeilen nicht zusammen. Word lehnt das Sortieren bei verbundenen Zellen ebenfalls ab. Zuerst diese Zelle teilen.' };
    var coll = typeof Intl !== 'undefined' ? new Intl.Collator('de', { numeric: true, sensitivity: 'base' }) : null;
    var schl = l.map(function (tr, i) { var r = rIdx[i], z = g.belegt[r] && g.belegt[r][sp], c = z && z.r === r ? knoten(a, z.q) : null; return { i: i, k: c ? textliste(c, []).map(function (x) { return x.value; }).join('').replace(/\s+/g, ' ').trim() : '' }; });
    var neu = schl.slice().sort(function (x, y) { var v = coll ? coll.compare(x.k, y.k) : (x.k < y.k ? -1 : x.k > y.k ? 1 : 0); return (ab ? -v : v) || x.i - y.i; });
    if (neu.every(function (x, i) { return x.i === i; })) return fehl('sortiert');
    var st = l.map(function (tr) { return a.src.slice(ort(tr).startOffset, ort(tr).endOffset); }), src = a.src;
    for (var i = l.length - 1; i >= 0; i--) src = src.slice(0, ort(l[i]).startOffset) + st[neu[i].i] + src.slice(ort(l[i]).endOffset);
    return src;
  };
  R.breiten = function (a, t) {   // Spalten gleich breit (wie Word «Spalten gleichmässig verteilen»): table-layout:fixed, Breiten in %
    /* nacht/ablehnungen: Hat die Tabelle <col>/<colgroup> oder verbundene Zellen, bekommen die <col> die Breiten (fehlende <col> werden ergänzt bzw.
       ein <colgroup> am Anfang der Tabelle eingesetzt); sonst wie bisher die Zellen der ersten Zeile. */
    var tab = knoten(a, t.tabelle), cols = [], gruppen = [];
    (function lauf(n) { kinder(n).forEach(function (k) { if (k.tagName === 'col') cols.push(k); else if (k.tagName === 'colgroup') { gruppen.push(k); lauf(k); } }); })(tab);
    var g = R.raster(a, t.tabelle), n = g.belegt.reduce(function (m, r) { return Math.max(m, r.length); }, 0); if (n < 1) return fehl('tabelle');
    var pz = function (k) { return (Math.round(100000 * k / n) / 1000) + '%'; };
    var w = { 'table-layout': 'fixed' }; if (!R.stilWert(a, t.tabelle, 'width')) w.width = '100%';
    if (!cols.length && !gruppen.length && !t.verbunden && t.gleich) {
      var erste = zellen(knoten(a, t.zeilen[0]));
      var src0 = R.stile(a, erste.map(function (c) { return c.lwQ; }), { width: pz(1) });
      return R.stile(mitSrc(a, src0), [t.tabelle], w);
    }
    var src = R.stile(a, [t.tabelle], w), b = Q().analysiere(src), summe = 0;
    cols.forEach(function (c) { var sp = Math.max(1, +attr(c, 'span') || 1); summe += sp; src = R.stile(b, [c.lwQ], { width: pz(sp) }); b = Q().analysiere(src); });
    if (!cols.length && gruppen.length) {   // <colgroup span="…"> ohne <col>: <col> hinein
      var gq = gruppen[0], gsp = Math.max(1, +attr(gq, 'span') || 1), ein = '';
      for (var j = 0; j < Math.min(gsp, n); j++) ein += '<col style="width:' + pz(1) + '">';
      summe = Math.min(gsp, n); src = Q().fuegeEin(b, gq.lwQ, ein, 'anfang'); if (istFehler(src)) return src; b = Q().analysiere(src);
      if (attr(gq, 'span') != null) { src = Q().setzeAttribut(b, gq.lwQ, 'span', null); b = Q().analysiere(src); }
    }
    if (summe < n) {
      var mehr = ''; for (var k = summe; k < n; k++) mehr += '<col style="width:' + pz(1) + '">';
      var letzte = null; b.el.forEach(function (x) { if (x.tagName === 'col' && ort(x)) { for (var v = x.parentNode; v; v = v.parentNode) if (v === b.el[t.tabelle - 1]) { letzte = x; break; } } });
      if (letzte) src = Q().fuegeEin(b, letzte.lwQ, mehr, 'nach');
      else {
        var cap = kinder(b.el[t.tabelle - 1]).filter(function (x) { return x.tagName === 'caption'; })[0];
        src = cap ? Q().fuegeEin(b, cap.lwQ, '<colgroup>' + mehr + '</colgroup>', 'nach') : Q().fuegeEin(b, t.tabelle, '<colgroup>' + mehr + '</colgroup>', 'anfang');
      }
    }
    return src;
  };
  /* Tabelle teilen (wie Word): ab der gewählten Zeile eine zweite Tabelle direkt danach; Kopfzeile (th am Anfang oder thead) wird kopiert.
     nacht/ablehnungen: auch über tbody-Grenzen und mit verbundenen Zellen: eine senkrecht verbundene Zelle über der Teilung wird gekürzt, ihr Rest steht
     als leere verbundene Zelle in der ersten Zeile der neuen Tabelle. Zeilen im tfoot bleiben in der ersten Tabelle. */
  R.tabelleTeilen = function (a, t) {
    var l = R.sortierZeilen(a, t), tr0 = knoten(a, t.zeile), ix = l.indexOf(tr0);
    /* abc-C1 2b-9: wie Word: an der ersten Zeile der Tabelle steht danach ein leerer Absatz davor (die Tabelle rückt nach unten); an der ersten Datenzeile unter einer Kopfzeile wird zwischen Kopf und Daten geteilt */
    var alleZ = zeilen(knoten(a, t.tabelle));
    if (alleZ[0] === tr0) return Q().fuegeEin(a, t.tabelle, '<p>&nbsp;</p>' + (a.zeilenende || '\n'), 'vor');
    if (ix < 0) return fehl('teilen');
    if (l.some(function (x) { return !ort(x); })) return fehl('ort');
    var g = R.raster(a, t.tabelle), rs = g.zeilen.indexOf(t.zeile), ops = [], nr = 0, src = a.src;
    var quer = g.zellen.filter(function (z) { return z.r < rs && z.r + z.rs > rs; });
    quer.forEach(function (z) {
      var tg = knoten(a, z.q).tagName, rest = z.r + z.rs - rs, html = '<' + tg + (rest > 1 ? ' rowspan="' + rest + '"' : '') + (z.cs > 1 ? ' colspan="' + z.cs + '"' : '') + '>&nbsp;</' + tg + '>';
      var vor = g.zellen.filter(function (x) { return x.r === rs && x.c < z.c; }).pop(), off = vor ? ort(knoten(a, vor.q)).endOffset : ort(tr0).startTag.endOffset;
      ops.push({ off: off, nr: nr++, tun: function (s) { return s.slice(0, off) + html + s.slice(off); } });
    });
    if (ops.length) { src = zellOps(a, ops); }
    var b = Q().analysiere(src);
    quer.forEach(function (z) { var oben = rs - z.r; src = Q().setzeAttribut(b, z.q, 'rowspan', oben > 1 ? String(oben) : null); b = Q().analysiere(src); });
    var tab = knoten(b, t.tabelle), tr = knoten(b, t.zeile), tb = { tabelle: t.tabelle, zeilen: zeilen(tab).map(function (r) { return r.lwQ; }) };
    var lb = R.sortierZeilen(b, tb), Lt = ort(tab), nl = b.zeilenende || '\n', kopf = '', erste = knoten(b, tb.zeilen[0]);
    if (erste.parentNode.tagName === 'thead' && ort(erste.parentNode)) kopf = src.slice(ort(erste.parentNode).startOffset, ort(erste.parentNode).endOffset);
    else if (lb.indexOf(erste) < 0) { var kz = zeilen(tab).filter(function (r) { return lb.indexOf(r) < 0 && r.parentNode.tagName !== 'tfoot' && ort(r); }); kz = kz.filter(function (r) { return zeilen(tab).indexOf(r) < zeilen(tab).indexOf(lb[0]); }); kopf = kz.map(function (r) { return src.slice(ort(r).startOffset, ort(r).endOffset); }).join(''); }
    var letzte = lb[lb.length - 1], von = ort(tr).startOffset, bis = ort(letzte).endOffset, rest2 = src.slice(von, bis), el = tr.parentNode, elL = letzte.parentNode;
    if (el.tagName === 'tbody' && ort(el)) rest2 = src.slice(ort(el).startTag.startOffset, ort(el).startTag.endOffset) + rest2;
    if (elL.tagName === 'tbody' && ort(elL)) rest2 = rest2 + '</tbody>';
    var start = src.slice(Lt.startTag.startOffset, Lt.startTag.endOffset).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '');
    var neuT = nl + start + kopf + rest2 + '</table>';
    var s2 = src.slice(0, Lt.endOffset) + neuT + src.slice(Lt.endOffset);
    var vonL = von; while (vonL > 0 && /[ \t\r\n]/.test(s2.charAt(vonL - 1))) vonL--;
    return s2.slice(0, vonL) + s2.slice(bis);
  };
  R.STIL.tabstil = 'table[data-lw-tabstil="gl"] tr>:first-child{font-weight:700;background:rgba(0,0,0,.05)}table[data-lw-tabstil="up"] tr>:first-child{width:3em;text-align:center}table[data-lw-tabstil="up"] tr>:last-child{width:40%}table[data-lw-tabstil="fill"] td{height:10mm;vertical-align:top}table[data-lw-tabstil="ampel"] tr>:first-child{width:7em;white-space:nowrap}';
  R.STIL.ampel = '[data-lw-ampel]>:first-child{-webkit-print-color-adjust:exact;print-color-adjust:exact}[data-lw-ampel]>:first-child::before{margin-right:.35em}' +
    '[data-lw-ampel="gr"]>:first-child{background:#A9E5A0}[data-lw-ampel="gr"]>:first-child::before{content:"●"}[data-lw-ampel="ge"]>:first-child{background:#FFE066}[data-lw-ampel="ge"]>:first-child::before{content:"▲"}' +
    '[data-lw-ampel="or"]>:first-child{background:#FFC078}[data-lw-ampel="or"]>:first-child::before{content:"◆"}[data-lw-ampel="ro"]>:first-child{background:#F8B3D1}[data-lw-ampel="ro"]>:first-child::before{content:"■"}';
  R.TABSTILE = ['standard', 'gl', 'up', 'fill', 'ampel'];
  R.tabStil = function (a, t, id) { if (R.TABSTILE.indexOf(id) < 0) return fehl('art'); return id === 'standard' ? R.attrs(a, [t.tabelle], 'data-lw-tabstil', null) : R.attrsMitStil(a, [t.tabelle], 'data-lw-tabstil', id, 'tabstil'); };
  R.ampel = function (a, t, c) { if (['gr', 'ge', 'or', 'ro', 'keine'].indexOf(c) < 0) return fehl('art'); return c === 'keine' ? R.attrs(a, [t.zeile], 'data-lw-ampel', null) : R.attrsMitStil(a, [t.zeile], 'data-lw-ampel', c, 'ampel'); };

  /* ---------- Tabstopps an festen Stellen (nacht-band Block 15, Davids Entscheid «Feste Positionen bauen»)
     Absatz mit data-lw-tabs="8:l:. 15:r:" (Stelle in cm vom linken Rand des Absatzes : l|r|m|d : Füllzeichen . - _ oder leer).
     Form: Absatz display:grid mit Spalten bis zu jeder Stelle; je Spalte eine Zelle (flex). Der Text steht in <span data-lw-tabteil>.
     links: Text beginnt an der Stelle; rechts: Text endet an der Stelle; zentriert: Mitte an der Stelle; dezimal: Komma/Punkt an der Stelle.
     Ohne Tabs entsteht genau der alte Inhalt (Teile hintereinander). ---------- */
  var TAB_BLOCK = { p: 1, li: 1, h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, td: 1, th: 1, div: 1, dt: 1, dd: 1 };
  var TAB_ARTEN = { l: 1, r: 1, m: 1, d: 1 }, TAB_FUELL = { '': 'none', '.': '1px dotted', '-': '1px dashed', '_': '1px solid' };
  function tabsVon(n) { var v = attr(n, 'data-lw-tabs'); if (v == null) return null; return v.trim() ? v.trim().split(/\s+/).map(function (x) { var p = x.split(':'); return { pos: Number(p[0]), art: p[1] || 'l', fuell: p[2] || '' }; }) : []; }
  function hatTab(n) { return !!n && attr(n, 'data-lw-tabs') != null; }
  R.tabsText = function (tabs) { return tabs.map(function (t) { return t.pos + ':' + t.art + ':' + t.fuell; }).join(' '); };
  function tabTeile(a, n) {   // [{q, art:''|'ganz'|'rest', a0, e0}] in Reihenfolge
    var l = []; (function geh(k) { kinder(k).forEach(function (x) { if (!x.tagName) return; var v = attr(x, 'data-lw-tabteil'); if (v != null && x.tagName === 'span') { var L = ort(x); l.push({ n: x, art: v, a0: L.startTag.endOffset, e0: L.endTag.startOffset }); } else geh(x); }); })(n);
    return l;
  }
  R.tabsLies = function (a, q) {   // {tabs, segs:[html], stellen:[[a0,e0,versatz]] je Teil} oder null
    var n = knoten(a, q); if (!n || !TAB_BLOCK[n.tagName]) return null;
    var L = ort(n); if (!L || !L.startTag || !L.endTag) return null;
    var tabs = tabsVon(n);
    if (!tabs) return { tabs: [], segs: [a.src.slice(L.startTag.endOffset, L.endTag.startOffset)], stellen: [[L.startTag.endOffset, L.endTag.startOffset, 0, 0]], neu: true };
    var segs = [], stellen = [];
    tabTeile(a, n).forEach(function (t) {
      var h = a.src.slice(t.a0, t.e0);
      if (t.art === 'rest' && segs.length) { stellen.push([t.a0, t.e0, segs.length - 1, segs[segs.length - 1].length]); segs[segs.length - 1] += h; }
      else { segs.push(h); stellen.push([t.a0, t.e0, segs.length - 1, 0]); }
    });
    if (segs.length !== tabs.length + 1) return null;
    return { tabs: tabs, segs: segs, stellen: stellen };
  };
  function cm(x) { return (Math.round(x * 100) / 100) + 'cm'; }
  function tabZelle(inhalt) { return '<span data-lw-tabzelle="" style="display:flex;align-items:baseline;min-width:0">' + inhalt + '</span>'; }
  function tabTeil(h, art) { return '<span data-lw-tabteil="' + (art || '') + '">' + h + '</span>'; }
  function dezimalTeilung(h) { for (var i = 0; i < h.length; i++) { var c = h[i]; if (c === '<' || c === '&') return -1; if ((c === ',' || c === '.') && /\d/.test(h[i + 1] || '') && i > 0) return i; } return -1; }
  function tabAnfang(h, art) {   // der Teil, der an einer Stelle beginnt (art des Tabs davor)
    if (art === 'm') return '<span data-lw-tabanker="m" style="display:flex;width:0;justify-content:center;white-space:nowrap">' + tabTeil(h) + '</span>';
    if (art === 'd') { var i = dezimalTeilung(h), g = i < 0 ? h : h.slice(0, i), r = i < 0 ? '' : h.slice(i);
      return '<span data-lw-tabanker="d" style="display:flex;width:0;white-space:nowrap"><span data-lw-tabteil="ganz" style="display:flex;width:0;justify-content:flex-end">' + g + '</span>' + (r || i >= 0 ? tabTeil(r, 'rest') : '') + '</span>'; }
    return tabTeil(h);
  }
  /* nacht/ablehnungen: Füllzeichen auch bei zentrierten und Dezimal-Tabs (wie Word). Der Text eines solchen Tabs ragt über die Stelle nach links
     (zentriert: halbe Breite, dezimal: Teil vor dem Komma) und nach rechts. Ein unsichtbarer Platzhalter gleicher Breite (Text als erzeugter Inhalt
     ::before aus data-lw-tabplatz, also kein zweiter Text in der Datei; zentriert mit zoom:.5 = halbe Breite) steht vor bzw. nach der Füllung. */
  function tabKlartext(h) { return String(h).replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); }
  function tabPlatz(h, art, seite) {   // seite 'l' (vor der Stelle) | 'r' (nach der Stelle)
    var txt = tabKlartext(h); if (art === 'd') { var i = dezimalTeilung(h); txt = i < 0 ? (seite === 'l' ? txt : '') : tabKlartext(seite === 'l' ? h.slice(0, i) : h.slice(i)); }
    if (!txt) return '';
    return '<span data-lw-tabplatz="' + escA(txt) + '"' + (art === 'm' ? ' data-lw-halb=""' : '') + ' aria-hidden="true"></span>';
  }
  R.STIL.tabplatz = '[data-lw-tabplatz]{visibility:hidden;white-space:pre;flex:none}[data-lw-tabplatz]::before{content:attr(data-lw-tabplatz)}[data-lw-tabplatz][data-lw-halb]{zoom:.5}';
  R.tabsInnen = function (tabs, segs) {
    var out = '';
    for (var c = 0; c <= tabs.length; c++) {
      var z = '';
      if (c === 0) z += tabTeil(segs[0]); else if (tabs[c - 1].art !== 'r') z += tabAnfang(segs[c], tabs[c - 1].art);
      if (c > 0 && c < tabs.length && tabs[c].fuell && /^[md]$/.test(tabs[c - 1].art)) z += tabPlatz(segs[c], tabs[c - 1].art, 'r');   // nacht/ablehnungen
      if (c < tabs.length) {
        z += '<span data-lw-tabfuell="' + tabs[c].fuell + '" style="flex:1 1 auto;min-width:.5em;margin:0 .2em;border-bottom:' + TAB_FUELL[tabs[c].fuell] + '"></span>';
        if (tabs[c].fuell && /^[md]$/.test(tabs[c].art)) z += tabPlatz(segs[c + 1], tabs[c].art, 'l');   // nacht/ablehnungen
        if (tabs[c].art === 'r') z += '<span data-lw-tabteil="" style="white-space:nowrap">' + segs[c + 1] + '</span>';
      }
      out += tabZelle(z);
    }
    return out;
  };
  function tabsPruefe(tabs) {
    for (var i = 0; i < tabs.length; i++) { var t = tabs[i]; if (!(t.pos > 0 && t.pos < 100) || !TAB_ARTEN[t.art] || !(t.fuell in TAB_FUELL)) return fehl('wert'); if (i && !(t.pos > tabs[i - 1].pos)) return fehl('reihenfolge'); }
    return null;
  }
  R.tabsSetze = function (a, q, tabs, segs) {   // schreibt Inhalt, data-lw-tabs und die Rasterstile; ohne Tabs = Teile hintereinander, Stile weg
    var n = knoten(a, q), L = ort(n);
    tabs = tabs.slice().sort(function (x, y) { return x.pos - y.pos; });   // abc-C1 2b-5: wie Word: die Stopps stehen nach Stelle, der n-te Tabulator geht zum n-ten Stopp (Ausrichtung und Füllzeichen wandern mit der Stelle)
    var f = tabsPruefe(tabs); if (f) return f;
    var war = hatTab(n), inhalt = tabs.length ? R.tabsInnen(tabs, segs) : segs.join('');
    var src = a.src.slice(0, L.startTag.endOffset) + inhalt + a.src.slice(L.endTag.startOffset), b = Q().analysiere(src), st = attr(n, 'style') || '';
    if (tabs.length) {
      var spalten = tabs.map(function (t, i) { return cm(t.pos - (i ? tabs[i - 1].pos : 0)); }).join(' ') + ' minmax(0,1fr)';
      st = Q().stilSetze(Q().stilSetze(Q().stilSetze(st, 'display', 'grid'), 'grid-template-columns', spalten), 'align-items', 'baseline');
      src = Q().setzeAttribut(b, q, 'style', st); src = Q().setzeAttribut(Q().analysiere(src), q, 'data-lw-tabs', R.tabsText(tabs));
      return inhalt.indexOf('data-lw-tabplatz') >= 0 ? R.stilBlock(Q().analysiere(src), 'tabplatz') : src;   // nacht/ablehnungen
    }
    if (!war) return src;
    st = Q().stilSetze(Q().stilSetze(Q().stilSetze(st, 'display', null), 'grid-template-columns', null), 'align-items', null);
    src = Q().setzeAttribut(b, q, 'style', st || null); return Q().setzeAttribut(Q().analysiere(src), q, 'data-lw-tabs', null);
  };
  R.tabAbsatz = function (a, q) { for (var n = knoten(a, q); n && n.tagName; n = n.parentNode) { if (TAB_BLOCK[n.tagName] && n.lwQ && (hatTab(n) || attr(n, 'data-lw-tabteil') == null && attr(n, 'data-lw-tabzelle') == null && attr(n, 'data-lw-tabanker') == null)) return n.lwQ; if (n.tagName === 'body') return 0; } return 0; };
  R.tabStelleIm = function (a, m) {   // Schreibmarke -> {q (Absatz), k (Teil), rel (Stelle im Teil)} oder Fehler
    var t = textliste(knoten(a, m.q) || {}, [])[m.i0]; if (!t) return fehl('keine');
    var p = R.tabAbsatz(a, m.q); if (!p) return fehl('art');
    var par = t.parentNode, P = knoten(a, p), kette = [];
    /* nacht/ablehnungen (Nr. 31): Schreibmarke auch in <b>, <a>, <span> … im Absatz (wie Word): diese Hüllen werden am Tab geschlossen und danach ohne id wieder geöffnet */
    while (par && par !== P && attr(par, 'data-lw-tabteil') == null) {
      if (BLOCK.indexOf(par.tagName) >= 0 || !ort(par) || !ort(par).startTag || !ort(par).endTag || attr(par, 'data-lw-tabzelle') != null || attr(par, 'data-lw-tabanker') != null) return fehl('art');
      kette.unshift(par); par = par.parentNode;
    }
    if (!par || (par === P && hatTab(P))) return fehl('art');
    var s = Q().quellStelle(a, m.q, m.i0, m.o0); if (istFehler(s)) return s;
    var l = R.tabsLies(a, p); if (!l) return fehl('art');
    for (var i = 0; i < l.stellen.length; i++) { var x = l.stellen[i]; if (s >= x[0] && s <= x[1]) return { q: p, k: x[2], rel: x[3] + s - x[0], l: l, zu: kette.slice().reverse().map(function (e) { return '</' + e.tagName + '>'; }).join(''), auf: kette.map(function (e) { return ohneId(a.src.slice(ort(e).startOffset, ort(e).startTag.endOffset)); }).join('') }; }
    return fehl('art');
  };
  /* nacht-ls107b: Tabstopp im Text, den das Skript erzeugt: der Absatz bekommt per Stilregel das Raster (display:grid, Spalten, align-items), der Text an der Schreibmarke wird in der Zeichenkette des Skripts
     in die Zellen geteilt (Zelle vor dem Tab, Füllung, Zelle danach). Reiner Text wird dazu an dieser einen Stelle auf HTML umgestellt. Die Angabe data-lw-tabs kann das Skript-Element nicht tragen:
     weitere Tabs im selben Absatz setzt das Werkzeug dort nicht (sichtbarer Satz). */
  function tabsErsteZelle(inner, tabs) { return inner.replace('<span data-lw-tabzelle=""', '<span data-lw-tabzelle="" data-lw-tabs="' + R.tabsText(tabs) + '"'); }   // nacht-ls107b: die Angabe der Tabs steht in der ersten Zelle (das Skript-Element kann data-lw-tabs nicht tragen)
  /* nacht-ls107b: weiterer Tab in einem Text vom Skript, der schon Tabs hat. Die Zellen stehen in der Zeichenkette (erste Zelle trägt data-lw-tabs). Das Werkzeug liest den Bereich der Zellen als Absatz,
     fügt den Tab wie bei festem Text ein (R.tabsLies/tabsInnen), schreibt den Bereich zurück und setzt das Raster mit allen Spalten neu. */
  R.tabErzWeiter = function (a, x, lit, blk, tab) {
    var EZ = LW.hoErzeugt, w = lit.wert, start = w.indexOf('<span data-lw-tabzelle'), re = /<(\/?)span\b[^>]*>/g, m, tiefe = 0, ende = start;
    if (start < 0 || x.k.segs[0].off == null) return fehl('art');
    var kopfTag = /^<span[^>]*>/.exec(w.slice(start)), sp = kopfTag && /data-lw-tabs="([^"]*)"/.exec(kopfTag[0]);
    if (!sp) return { fehler: 'erz', satz: 'In diesem Text stehen Tabs ohne Angabe ihrer Stellen. Das Werkzeug setzt keinen weiteren Tab und ändert nichts.' };
    re.lastIndex = start;
    while ((m = re.exec(w))) { tiefe += m[1] ? -1 : 1; if (tiefe === 0) { ende = m.index + m[0].length; if (w.indexOf('<span data-lw-tabzelle', ende) !== ende) break; } }
    if (tiefe !== 0 || ende <= start) return { fehler: 'erz', satz: 'Die Tabs in diesem Text sind nicht zu Ende geschlossen. Das Werkzeug ändert nichts.' };
    var caret = x.k.segs[0].off + x.o0 - start;
    if (caret < 0 || caret > ende - start) return fehl('art');
    var pre = '<!DOCTYPE html><html><body><p data-lw-tabs="' + sp[1] + '">', b = Q().analysiere(pre + w.slice(start, ende) + '</p></body></html>'), qp = 0;
    b.el.forEach(function (n, i) { if (!qp && n.tagName === 'p') qp = i + 1; });
    var l = qp ? R.tabsLies(b, qp) : null; if (!l) return fehl('art');
    var s = pre.length + caret, k = -1, rel = 0;
    for (var i = 0; i < l.stellen.length; i++) { var st = l.stellen[i]; if (s >= st[0] && s <= st[1]) { k = st[2]; rel = st[3] + s - st[0]; break; } }
    if (k < 0) return fehl('art');
    var tabs = l.tabs.slice(), segs = l.segs.slice(), h = segs[k];
    segs.splice(k, 1, h.slice(0, rel), h.slice(rel)); tabs.splice(k, 0, { pos: Number(tab.pos), art: tab.art || 'l', fuell: tab.fuell || '' });
    var f = tabsPruefe(tabs); if (f) return f;
    var inner = tabsErsteZelle(R.tabsInnen(tabs, segs), tabs), ls = EZ.literale(a);
    var r = EZ.wendeEdits(a, ls, [{ pos: EZ.jsStelleVon(lit, start), del: EZ.jsStelleVon(lit, ende) - EZ.jsStelleVon(lit, start), ins: EZ.jsTextVon(inner, lit.quote, false), art: 0, lit: lit.i, rohPos: start, rohDel: ende - start, rohIns: inner }]);
    if (typeof r !== 'string') return r && r.fehler ? { fehler: 'erz', satz: 'Tabstopp: Der Text steht im Skript anders, als er erscheint. Das Werkzeug ändert nichts.' } : fehl('skript');
    var spalten = tabs.map(function (t, j) { return cm(t.pos - (j ? tabs[j - 1].pos : 0)); }).join(' ') + ' minmax(0,1fr)';
    return R.stilErzVirtuell(Q().analysiere(r), blk, function (b2, qs) { return R.stile(b2, qs, { display: 'grid', 'grid-template-columns': spalten, 'align-items': 'baseline' }); }, 'Tabstopp');
  };
  R.tabErz = function (a, plan, blk, tab) {
    var ein = plan.eintraege, x = ein[0], T = x && x.text, EZ = LW.hoErzeugt;
    if (ein.length !== 1 || typeof T !== 'string') return { fehler: 'erz', satz: 'Tabstopp geht nur an einer Stelle in einem Text des Skripts, nicht über mehrere Texte.' };
    if (x.e && x.e.svg) return { fehler: 'erz', satz: 'Tabstopp geht in Text einer SVG-Grafik nicht.' };
    var f = tabsPruefe([tab]); if (f) return f;
    var lit0 = x.k && x.k.segs && x.k.segs.length === 1 ? EZ.literale(a)[x.k.segs[0].lit] : null;
    if (lit0 && typeof lit0.wert === 'string' && lit0.wert.indexOf('data-lw-tabzelle') >= 0) return R.tabErzWeiter(a, x, lit0, blk, tab);   // nacht-ls107b: schon Tabs in dieser Zeichenkette: weiterer Tab
    if (/<[a-z]/i.test(T) || /\t|data-lw-tab/.test(T)) return { fehler: 'erz', satz: 'In diesem Absatz stehen Markup oder Tabs im Text, die das Werkzeug dort nicht lesen kann. Es setzt hier keinen Tab und ändert nichts.' };
    var o = x.o0, seg0 = T.slice(0, o), seg1 = T.slice(o);
    var inner = tabsErsteZelle(R.tabsInnen([tab], [escT(seg0), escT(seg1)]), [tab]), kopf = { k: x.k, o0: 0, o1: T.length, text: T }, r;
    var html = x.k.html || (x.e && x.e.html);
    if (!html) {   // 1. reiner Text: dieselbe Stelle auf HTML umstellen (Text bleibt gleich)
      r = EZ.umstellenErz(a, [kopf], '', '');
      if (typeof r !== 'string') return r && r.fehler === 'erz' && r.satz ? { fehler: 'erz', satz: 'Tabstopp geht hier nicht: ' + r.satz } : (r || fehl('skript'));
      var a1 = Q().analysiere(r), kl = EZ.klassifiziere(a1, [T], { eltern: x.e && x.e.eltern, nachbarn: x.e && x.e.nachbar ? [x.e.nachbar] : undefined })[0];
      if (!kl || kl.art !== 'l') return { fehler: 'erz', satz: 'Tabstopp: Nach der Umstellung auf HTML fand das Werkzeug den Text im Skript nicht wieder. Es ändert nichts.' };
      a = a1; kopf = { k: kl, o0: 0, o1: T.length, text: T };
    }
    r = EZ.huelleErz(a, [kopf], '', '', { ersatz: inner });
    if (typeof r !== 'string') return r && r.fehler === 'aufbau' ? { fehler: 'erz', satz: 'Tabstopp: Der Text steht im Skript anders, als er erscheint. Das Werkzeug ändert nichts.' } : (r || fehl('skript'));
    var spalten = cm(tab.pos) + ' minmax(0,1fr)';
    return R.stilErzVirtuell(Q().analysiere(r), blk, function (b, qs) { return R.stile(b, qs, { display: 'grid', 'grid-template-columns': spalten, 'align-items': 'baseline' }); }, 'Tabstopp');
  };
  R.tabEinfuegen = function (a, m, tab) {   // Tab an der Schreibmarke: Teil k wird geteilt, der neue Tab steht zwischen Tab k-1 und Tab k
    var z = R.tabStelleIm(a, m); if (istFehler(z)) return z;
    var tabs = z.l.tabs.slice(), segs = z.l.segs.slice(), h = segs[z.k];
    segs.splice(z.k, 1, h.slice(0, z.rel) + (z.zu || ''), (z.auf || '') + h.slice(z.rel)); tabs.splice(z.k, 0, { pos: Number(tab.pos), art: tab.art || 'l', fuell: tab.fuell || '' });
    return R.tabsSetze(a, z.q, tabs, segs);
  };
  R.tabsAendern = function (a, q, tabs, weg) {   // gleiche Tabs mit neuen Werten; weg = Nummern (0-basiert) der zu entfernenden Tabs
    var l = R.tabsLies(a, q); if (!l || !l.tabs.length) return fehl('art'); if (tabs.length !== l.tabs.length) return fehl('wert');
    var t2 = [], s2 = [l.segs[0]];
    tabs.forEach(function (t, i) { if ((weg || []).indexOf(i) >= 0) s2[s2.length - 1] += l.segs[i + 1]; else { t2.push({ pos: Number(t.pos), art: t.art, fuell: t.fuell || '' }); s2.push(l.segs[i + 1]); } });
    return R.tabsSetze(a, q, t2, s2);
  };
  R.tabWeg = function (a, qs) {   // alle Tabs der Absätze entfernen: der Text steht wieder hintereinander
    var src = a.src;
    absteigend(a, qs).forEach(function (q) { var b = mitSrc(a, src), l = R.tabsLies(b, q); if (!l || !l.tabs.length) return; var r = R.tabsSetze(b, q, [], l.segs); if (!istFehler(r)) src = r; });
    return src;
  };
  R.mitTab = function (a) { var l = []; a.el.forEach(function (n, i) { if (TAB_BLOCK[n.tagName] && hatTab(n)) l.push(i + 1); }); return l; };
  R.tabVerschieben = function (a, q, wert, i) {   // Tab i (0-basiert, Vorgabe 0) an eine neue Stelle in cm
    var l = R.tabsLies(a, q); if (!l || !l.tabs.length) return fehl('art'); i = i || 0; if (!l.tabs[i]) return fehl('art');
    var c = Number(String(wert).replace(',', '.')); if (!(c > 0 && c < 100)) return fehl('zahl');
    var tabs = l.tabs.map(function (t) { return { pos: t.pos, art: t.art, fuell: t.fuell }; }); tabs[i].pos = Math.round(c * 100) / 100;
    return R.tabsSetze(a, q, tabs, l.segs);
  };
  R.tabStelle = function (a, q, i) { var l = R.tabsLies(a, q); return l && l.tabs.length ? l.tabs[i || 0].pos : null; };
  R.tabstopp = function (a, m) { return R.tabEinfuegen(a, m, { pos: 12, art: 'r', fuell: '.' }); };   // alter Knopf: Füllpunkte bis 12 cm, Text rechtsbündig
  R.htmlAnStelle = function (a, m, html) {   // rohes HTML an der Schreibmarke (Anfang der Markierung) einsetzen
    var t = textliste(knoten(a, m.q) || {}, [])[m.i0]; if (!t) return fehl('keine');
    if (t.parentNode && /^(script|style|textarea|title)$/.test(t.parentNode.tagName)) return fehl('art');
    var s = Q().quellStelle(a, m.q, m.i0, m.o0); if (istFehler(s)) return s;
    return a.src.slice(0, s) + html + a.src.slice(s);
  };
  R.feldName = function (a, basis) { var g = {}; a.el.forEach(function (n) { var v = attr(n, 'data-feld'); if (v) g[v] = 1; }); for (var i = 1; ; i++) if (!g[basis + i]) return basis + i; };
  R.FELD = {
    text: function (n) { return '<span data-feld="' + n + '" style="display:inline-block;min-width:6cm;min-height:1.2em;border-bottom:1px solid #999;vertical-align:bottom"></span>'; },
    luecke: function (n) { return '<span data-feld="' + n + '" style="display:inline-block;min-width:3cm;min-height:1.2em;border-bottom:1px solid #999;vertical-align:bottom"></span>'; },
    linie: function (n) { return '<span data-feld="' + n + '" style="display:inline-block;width:100%;min-height:1.4em;border-bottom:1px solid #999"></span>'; },
    zahl: function (n) { return '<span data-feld="' + n + '" style="display:inline-block;min-width:2.5cm;min-height:1.2em;border-bottom:1px solid #999;vertical-align:bottom"></span>'; },
    datum: function (n) { return '<span data-feld="' + n + '" style="display:inline-block;min-width:3cm;min-height:1.2em;border-bottom:1px solid #999;vertical-align:bottom"></span>'; },
    ankreuz: function (n) { return '<input type="checkbox" data-feld="' + n + '">'; },
    radio: function (n, g) { return '<input type="radio" name="' + g + '" value="' + n + '">'; },
    mehrzeilig: function (n) { return '<textarea data-feld="' + n + '" rows="4" style="width:100%"></textarea>'; }
  };
  /* Sprungknopf (F7, Welle 1). Im Werkzeug ein Rahmen mit Beschriftung und Link (61-spruenge.js: S.sprungknopf, Fläche @akzent, Text hell/dunkel nach Kontrast; Ziele: nächste,
     vorherige, erste, letzte Seite oder eine bestimmte). Im Original: ein Link <a href="#ziel"> in Knopf-Optik, Kennzeichen data-lw-sprungknopf. Farben: der Ersatzwert
     für @akzent im Werkzeug (#9A4A22, 61-spruenge.js/LW.farbe) mit weisser Schrift (Kontrast dort berechnet). */
  R.sprungknopf = function (href, text) {
    return '<a href="' + esc(href) + '" data-lw-sprungknopf="" style="display:inline-block;padding:2mm 5mm;border-radius:2mm;background:#9A4A22;color:#FFFFFF;font-weight:700;text-decoration:none">' + esc(text) + '</a>';
  };
  R.STIL.wasserzeichen = '[data-lw-wasserzeichen]{position:relative}[data-lw-wasserzeichen]::after{content:attr(data-lw-wasserzeichen);position:absolute;left:50%;top:50%;translate:-50% -50%;rotate:-35deg;font-size:72pt;font-weight:700;color:rgba(0,0,0,.08);white-space:nowrap;pointer-events:none}';
  /* ---------- Gruppe B/C (nacht-band, Block 1): Tabstopp verschieben, Kopf-/Fusszeile, Fassungen für Ausgabe, Vorführung, Meta ---------- */
  /* Tabstopp verschieben: R.tabVerschieben (Block 15, feste Stellen) */

  /* Kopf- und Fusszeile für Seiten section/div/article.page: je Seite ein Element am Seitenende, Stilblock mit den Einstellungen.
     einst = { kopf: { alle: [links, mitte, rechts], erste: null|[…], gerade: null|[…] }, fuss: {…}, format: '1'|'i'|'I'|'a'|'A', abstand: mm, relativ: bool }
     Platzhalter: {seite} (CSS-Zähler, läuft mit), {seiten} {titel} {datum} (Wert beim Setzen). */
  var KF_FORMAT = { '1': 'decimal', i: 'lower-roman', I: 'upper-roman', a: 'lower-alpha', A: 'upper-alpha' };
  R.KF_FORMAT = KF_FORMAT;
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kfZelle(v, w) {
    var t = esc(v).replace(/\{seiten\}/g, String(w.seiten)).replace(/\{titel\}/g, esc(w.titel)).replace(/\{datum\}/g, esc(w.datum)).replace(/\{seite\}/g, '<span data-lw-seitenzahl=""></span>');
    return '<span data-lw-vorlage="' + esc(v) + '">' + t + '</span>';
  }
  function kfZeile(art, drei, w) { drei = drei || ['', '', '']; return '<div data-lw-kf="' + art + '">' + [0, 1, 2].map(function (i) { return kfZelle(drei[i] || '', w); }).join('') + '</div>'; }
  function kfTeil(teil, t, w) {
    t = t || {}; var h = kfZeile('alle', t.alle, w);
    if (t.erste) h += kfZeile('erste', t.erste, w);
    if (t.gerade) h += kfZeile('gerade', t.gerade, w);
    return '<div data-lw-kopffuss="' + teil + '">' + h + '</div>';
  }
  R.kopffussCss = function (e) {
    var ab = Math.max(0, Math.min(60, Number(e.abstand) || 8)), fmt = KF_FORMAT[e.format] || 'decimal', P = ':is(section,div,article).page';
    var zn = e.zaehler || 'lw-seite';   // nacht-kopffuss: zählt die Datei die Seiten selbst (counter-increment an der Seite), zeigt die Zeile DEREN Zähler und das Werkzeug zählt nicht mit
    var c = (e.zaehler ? (e.relativ ? P + '{position:relative}' : '') : P + '{counter-increment:lw-seite' + (e.relativ ? ';position:relative' : '') + '}') +
      '[data-lw-kopffuss]{position:absolute;left:15mm;right:15mm;font-size:9pt;line-height:1.3;pointer-events:none}' +
      '[data-lw-kopffuss="kopf"]{top:' + ab + 'mm}[data-lw-kopffuss="fuss"]{bottom:' + ab + 'mm}' +
      '[data-lw-kf]{display:grid;grid-template-columns:1fr auto 1fr;column-gap:4mm}[data-lw-kf]>span:nth-child(2){text-align:center}[data-lw-kf]>span:nth-child(3){text-align:right}' +
      '[data-lw-kf="erste"],[data-lw-kf="gerade"]{display:none}' +
      '[data-lw-seitenzahl]::after{content:counter(' + zn + ',' + fmt + ')}';
    if (e.erste) c += P + ':nth-child(1 of ' + P + ') [data-lw-kf="erste"]{display:grid}' + P + ':nth-child(1 of ' + P + ') [data-lw-kf]:not([data-lw-kf="erste"]){display:none}';
    if (e.gerade) c += P + ':nth-child(even of ' + P + ') [data-lw-kf="gerade"]{display:grid}' + P + ':nth-child(even of ' + P + ') [data-lw-kf="alle"]{display:none}';
    return c;
  };
  function lwStil(n, art) { return n.tagName === 'style' && attr(n, 'data-lw-stil') === art; }
  function fremdCss(a) { var t = []; a.el.forEach(function (n) { if (n.tagName === 'style' && attr(n, 'data-lw-stil') == null) t.push(kinder(n).map(function (k) { return k.value || ''; }).join('')); var s = attr(n, 'style'); if (s) t.push(s); }); return t.join('\n'); }
  function stilText(a) { var t = []; a.el.forEach(function (n) { if (n.tagName === 'style' && attr(n, 'data-lw-stil') == null) t.push(kinder(n).map(function (k) { return k.value || ''; }).join('')); }); return t.join('\n'); }
  var POS = /position\s*:\s*(relative|absolute|fixed|sticky)/;
  R.seitePositioniert = function (a) {   // hat jede Seite schon eine Lage (CSS-Regel mit .page am Ende des Selektors oder style am Element)?
    var re = /([^{}]+)\{([^{}]*)\}/g, m, css = stilText(a), ja = false;
    while ((m = re.exec(css))) if (POS.test(m[2]) && m[1].split(',').some(function (x) { return /\.page(?![\w-])[^\s>+~]*$/.test(x.trim()); })) ja = true;
    return ja || (R.seiten(a).length > 0 && R.seiten(a).every(function (q) { return POS.test(attr(knoten(a, q), 'style') || ''); }));
  };
  /* Regeln der Datei, die Kinder einer Seite von vorn/hinten zählen (nur wenn das gezählte Element direkt in der Seite stehen kann:
     ohne Vorfahren im Selektor oder mit .page/section/div/article/body davor; Regeln an der Seite selbst zählen nicht) */
  R.kinderRegeln = function (a) {
    var re = /([^{}]+)\{[^{}]*\}/g, m, css = stilText(a), r = { vorn: false, hinten: false }, sn = R.seiten(a).map(function (q) { return knoten(a, q); });
    function kannKindSein(c) {   // nacht-kopffuss: gibt es in der Datei ein Kind einer Seite, auf das Tag und Klassen dieses Teils passen? (Klassen/Tags ohne Kind in einer Seite: Regel trifft keine Kinder der Seite)
      var tag = (/^[a-zA-Z][\w-]*/.exec(c) || [''])[0].toLowerCase(), kl = (c.replace(/:not\([^)]*\)/g, '').match(/\.[\w-]+/g) || []).map(function (x) { return x.slice(1); });
      if (/#[\w-]/.test(c.replace(/:not\([^)]*\)/g, '')) || /\[/.test(c) || c === '*' || c === ':root') return true;
      return a.el.some(function (n) {
        if (!n.tagName || sn.indexOf(n.parentNode) < 0) return false;
        if (tag && n.tagName !== tag) return false;
        var cl = ' ' + (attr(n, 'class') || '').replace(/\s+/g, ' ') + ' ';
        return kl.every(function (k) { return cl.indexOf(' ' + k + ' ') >= 0; });
      });
    }
    while ((m = re.exec(css))) m[1].split(',').forEach(function (sel) {
      var teile = sel.trim().replace(/\s*([>+~])\s*/g, ' $1 ').split(/\s+/).filter(function (x) { return x && !/^[>+~]$/.test(x); });
      teile.forEach(function (c, i) {
        var h = /:(last-child|last-of-type|nth-last-child|nth-last-of-type|only-child|only-of-type)/.test(c), v = /:(first-child|first-of-type|nth-child|nth-of-type|only-child|only-of-type)/.test(c);
        if (!h && !v) return; if (/\.page(?![\w-])/.test(c)) return;
        if (/^(td|th|tr|thead|tbody|tfoot|caption|colgroup|col|li|dt|dd|option|optgroup|figcaption|legend|summary)(?![\w-])/i.test(c)) return;   // nacht-kopffuss: kann nicht direkt in der Seite stehen
        if (i > 0 && !/^(\.page|(section|div|article)\.page|body|html|:root|\*|section|div|article)$/.test(teile[i - 1].replace(/:.*$/, ''))) return;
        if (!kannKindSein(c.replace(/:(?!not\().*$/, ''))) return;
        if (h) r.hinten = true; if (v) r.vorn = true;
      });
    });
    return r;
  };
  /* nacht-kopffuss: Zähler, mit dem die Datei selbst die Seiten zählt (counter-increment in einer Regel, deren Selektor auf .page endet); sonst null.
     Zähler an anderen Elementen (Schritte, Listen) stören das Werkzeug nicht: es zählt unter dem eigenen Namen lw-seite. */
  R.seitenZaehler = function (a) {
    var re = /([^{}]+)\{([^{}]*)\}/g, m, css = stilText(a), name = null;
    while (!name && (m = re.exec(css))) {
      var d = /counter-increment\s*:\s*([^;}]+)/i.exec(m[2]);
      if (!d || !m[1].split(',').some(function (x) { return /\.page(?![\w-])[^\s>+~]*$/.test(x.trim()); })) continue;
      var t = d[1].trim().split(/\s+/);
      for (var i = 0; i < t.length && !name; i++) if (/^-?[a-zA-Z_][\w-]*$/.test(t[i]) && !/^(none|inherit|initial|unset)$/i.test(t[i]) && !(/^-?\d+$/.test(t[i + 1] || '') && +t[i + 1] === 0)) name = t[i];
    }
    return name;
  };
  /* nacht-kopffuss: absolut gesetzte Elemente IN einer Seite ohne positionierten Vorfahren zwischen Element und Seite: ihr Bezug wäre heute ausserhalb der Seite,
     mit position:relative an der Seite würden sie springen. Nur diese zählen. Was nicht sicher erkannt wird (Attribut-/Pseudoklassen-Selektoren), zählt als absolut
     und als nicht positioniert; Regeln mit Vorfahren-Selektor zählen für «absolut» (Endteil) und nicht für «positioniert». fixed bleibt am Fenster und zählt nicht. */
  R.absolutOhneBezug = function (a) {
    var re = /([^{}]+)\{([^{}]*)\}/g, m, css = stilText(a), abs = [], pos = [], sn = R.seiten(a).map(function (q) { return knoten(a, q); }), aus = [];
    while ((m = re.exec(css))) {
      var pd = /(?:^|[;\s])position\s*:\s*(relative|absolute|fixed|sticky)/i.exec(m[2]); if (!pd) continue;
      m[1].split(',').forEach(function (sel) {
        sel = sel.trim().replace(/::?(before|after)\s*$/, function () { return '\u0000'; }); if (/\u0000/.test(sel)) return;   // Pseudo-Elemente sind keine Elemente der Seite
        var t = sel.replace(/\s*([>+~])\s*/g, ' $1 ').split(/\s+/).filter(Boolean), last = t[t.length - 1];
        if (/^[>+~]$/.test(last)) return;
        if (/^absolute$/i.test(pd[1])) abs.push(last); if (t.length === 1) pos.push(last);
      });
    }
    function passt(n, c, unbekannt) {
      var cc = c.replace(/:not\([^)]*\)/g, ''), tag = (/^[a-zA-Z][\w-]*/.exec(cc) || [''])[0].toLowerCase(), kl = (cc.match(/\.[\w-]+/g) || []).map(function (x) { return x.slice(1); }), id = (/#([\w-]+)/.exec(cc) || [])[1];
      if (tag && n.tagName !== tag) return false; if (id && attr(n, 'id') !== id) return false;
      var cl = ' ' + (attr(n, 'class') || '').replace(/\s+/g, ' ') + ' '; if (!kl.every(function (k) { return cl.indexOf(' ' + k + ' ') >= 0; })) return false;
      return /[\[:]/.test(cc) || /:not\(/.test(c) ? unbekannt : true;
    }
    function lage(n, liste, unbekannt, wert) { var st = attr(n, 'style') || ''; if (new RegExp('(?:^|;)\\s*position\\s*:\\s*' + wert, 'i').test(st)) return true; return liste.some(function (c) { return passt(n, c, unbekannt); }); }
    a.el.forEach(function (n) {
      if (!n.tagName || sn.indexOf(n) >= 0) return;
      var hoch = [], k = n.parentNode; while (k && k.tagName && sn.indexOf(k) < 0) { hoch.push(k); k = k.parentNode; }
      if (!k || sn.indexOf(k) < 0) return;   // nicht in einer Seite
      if (!lage(n, abs, true, 'absolute')) return;
      if (hoch.some(function (h) { return lage(h, pos, false, '(relative|absolute|fixed|sticky)'); })) return;
      aus.push(n.lwQ || 0);
    });
    return aus;
  };
  R.seitenPseudo = function (a) {
    var re = /([^{}]+)\{[^{}]*\}/g, m, css = stilText(a);
    while ((m = re.exec(css))) if (m[1].split(',').some(function (x) { return /\.page(?![\w-])[^\s>+~]*::?(before|after)\s*$/.test(x.trim()); })) return true;
    return false;
  };
  R.kopffussWeg = function (a) {   // alle Kopf-/Fusszeilen-Elemente und den Stilblock entfernen
    var weg = []; a.el.forEach(function (n) { if (attr(n, 'data-lw-kopffuss') != null || lwStil(n, 'kopffuss')) { var L = ort(n); if (L) weg.push([L.startOffset, L.endOffset]); } });
    weg.sort(function (x, y) { return y[0] - x[0]; }); var src = a.src;
    weg.forEach(function (w) { src = src.slice(0, w[0]) + src.slice(w[1]); }); return src;
  };
  R.kopffussLies = function (a) {
    var st = null; a.el.forEach(function (n) { if (!st && lwStil(n, 'kopffuss')) st = n; }); if (!st) return null;
    var e = { format: attr(st, 'data-lw-kf-format') || '1', abstand: Number(attr(st, 'data-lw-kf-abstand')) || 8, relativ: attr(st, 'data-lw-kf-relativ') === '1', kopf: { alle: ['', '', ''], erste: null, gerade: null }, fuss: { alle: ['', '', ''], erste: null, gerade: null } };
    ['kopf', 'fuss'].forEach(function (teil) {
      var el = null; a.el.forEach(function (n) { if (!el && attr(n, 'data-lw-kopffuss') === teil) el = n; }); if (!el) return;
      kinder(el).forEach(function (z) { var art = z.tagName && attr(z, 'data-lw-kf'); if (!art) return; e[teil][art] = kinder(z).filter(function (s) { return s.tagName; }).map(function (s) { return attr(s, 'data-lw-vorlage') || ''; }); });
    });
    e.erste = !!(e.kopf.erste || e.fuss.erste); e.gerade = !!(e.kopf.gerade || e.fuss.gerade);
    return e;
  };
  R.kopffuss = function (a, e, w) {   // w = { titel, datum }
    var seiten = R.seiten(a); if (!seiten.length) return fehl('seite');
    var eltern = seiten.map(function (q) { return knoten(a, q).parentNode; });
    if (eltern.some(function (p) { return p !== eltern[0]; })) return fehl('seitenEltern');
    var css = fremdCss(a);
    var zname = R.seitenZaehler(a);   // nacht-kopffuss: statt abzulehnen den Zähler der Datei zeigen
    if (R.seitenPseudo(a)) return fehl('seitenPseudo');   // nacht-kopffuss: nur Pseudo-Elemente der Seite selbst (Selektor endet auf .page…::before/::after), nicht «.page … .band:after"
    var sk = R.kinderRegeln(a), hinten = sk.hinten, vorn = sk.vorn;
    if (hinten && vorn) return fehl('kinderRegeln');   // die Datei zählt Kinder der Seite von vorn und von hinten: ein neues Element verschöbe ihre Regeln
    var relativ = !R.seitePositioniert(a);
    if (relativ && R.absolutOhneBezug(a).length) return fehl('lage');   // nacht-kopffuss: nur wenn .page mit position:relative wirklich ein absolut gesetztes Element verschöbe
    e = e || {}; w = w || {};
    var src = R.kopffussWeg(a), b = Q().analysiere(src), sq = R.seiten(b);
    var wert = { seiten: sq.length, titel: w.titel || '', datum: w.datum || '' };
    var ee = { kopf: e.kopf || {}, fuss: e.fuss || {}, format: KF_FORMAT[e.format] ? e.format : '1', abstand: Math.max(0, Math.min(60, Number(e.abstand) === 0 ? 0 : Number(e.abstand) || 8)), relativ: relativ, zaehler: zname };
    ee.erste = !!(ee.kopf.erste || ee.fuss.erste); ee.gerade = !!(ee.kopf.gerade || ee.fuss.gerade);
    var html = kfTeil('kopf', ee.kopf, wert) + kfTeil('fuss', ee.fuss, wert);
    sq.slice().reverse().forEach(function (q) { src = Q().fuegeEin(mitSrc(b, src), q, html, hinten ? 'anfang' : 'ende'); });
    var blk = '<style data-lw-stil="kopffuss" data-lw-kf-format="' + ee.format + '" data-lw-kf-abstand="' + ee.abstand + '"' + (ee.relativ ? ' data-lw-kf-relativ="1"' : '') + (ee.zaehler ? ' data-lw-kf-zaehler="' + esc(ee.zaehler) + '"' : '') + '>' + R.kopffussCss(ee) + '</style>';
    var c = Q().analysiere(src);
    for (var i = 0; i < c.el.length; i++) if (c.el[i].tagName === 'head') return Q().fuegeEin(c, i + 1, blk, 'ende');
    for (var j = 0; j < c.el.length; j++) if (c.el[j].tagName === 'body') return Q().fuegeEin(c, j + 1, blk, 'anfang');
    return fehl('aufbau');
  };

  /* Fassungen für die Ausgabe (PDF, Vorführung): eine Kopie der Quelle mit eingesetzter Regel; nie als Schritt, nur für die Ausgabe */
  R.VARIANTE = {
    lernende: '[data-lw-fassung="lehrperson"]{display:none!important}',
    lehrperson: '[data-lw-fassung="lernende"]{display:none!important}',
    handzettel: '[data-lw-notiz]::after{content:"Notiz: " attr(data-lw-notiz);display:block;margin:2mm 0;padding:2mm 3mm;border-left:3px solid #8B5E3C;background:#F6F0EA;color:#2C100E;font:9pt/1.35 sans-serif;white-space:pre-wrap}',
    alle: ''
  };
  R.mitStilKopie = function (src, css, kennung) {   // css vor </head> (sonst nach <body…>, sonst vorn)
    var blk = '<style data-lw-ausgabe="' + (kennung || 'x') + '">' + css + '</style>', m = /<\/head\s*>/i.exec(src);
    if (m) return src.slice(0, m.index) + blk + src.slice(m.index);
    m = /<body\b[^>]*>/i.exec(src); if (m) return src.slice(0, m.index + m[0].length) + blk + src.slice(m.index + m[0].length);
    return blk + src;
  };
  R.variante = function (src, art) { if (!Object.prototype.hasOwnProperty.call(R.VARIANTE, art)) return fehl('art'); return art === 'alle' ? src : R.mitStilKopie(src, R.VARIANTE[art], art); };

  /* Vorführung: Daten je Seite aus der Analyse (Übergang, Notizen) */
  R.schauSeiten = function (a) {
    return R.seiten(a).map(function (q, i) {
      var n = knoten(a, q), notizen = [];
      (function geh(k) { kinder(k).forEach(function (c) { if (!c.tagName) return; var v = attr(c, MK.notiz); if (v) notizen.push(v); geh(c); }); })(n);
      var v0 = attr(n, MK.notiz); if (v0) notizen.unshift(v0);
      return { nr: i + 1, q: q, uebergang: attr(n, 'data-lw-uebergang') || '', richtung: attr(n, 'data-lw-uebergang-richtung') || '', dauer: Number(attr(n, 'data-lw-uebergang-dauer')) || 0, auto: Number(attr(n, 'data-lw-uebergang-auto')) || 0, notizen: notizen, fassung: attr(n, MK.fassung) || '' };
    });
  };
  /* Meta im Kopf setzen (null = weg), z. B. Sollzeit der Zeitbilanz */
  R.meta = function (a, name, wert) {
    var hit = null; a.el.forEach(function (n) { if (!hit && n.tagName === 'meta' && attr(n, 'name') === name) hit = n; });
    if (hit) { if (wert === null) { var L = ort(hit); return a.src.slice(0, L.startOffset) + a.src.slice(L.endOffset); } return Q().setzeAttribut(a, hit.lwQ, 'content', String(wert)); }
    if (wert === null) return a.src;
    var html = '<meta name="' + esc(name) + '" content="' + esc(wert) + '">';
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') return Q().fuegeEin(a, i + 1, html, 'ende');
    return fehl('aufbau');
  };
  R.metaLies = function (a, name) { var v = null; a.el.forEach(function (n) { if (v === null && n.tagName === 'meta' && attr(n, 'name') === name) v = attr(n, 'content'); }); return v; };
  /* Neues leeres Original: A4, eine Seite */
  R.leeresOriginal = function (titel) {
    return '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<title>' + esc(titel || 'Neues Dokument') + '</title>\n<style>\n@page{size:A4;margin:0}\nbody{margin:0;background:#eee;font:11pt/1.45 "Century Gothic",Arial,sans-serif;color:#2C100E}\n.page{width:210mm;height:297mm;box-sizing:border-box;padding:20mm;margin:0 auto 8mm;background:#fff;overflow:hidden;position:relative}\n@media print{body{background:none}.page{margin:0;break-after:page}}\n</style>\n</head>\n<body>\n<section class="page">\n<h1>' + esc(titel || 'Neues Dokument') + '</h1>\n<p>Text</p>\n</section>\n</body>\n</html>\n';
  };
  /* ---------- Block 3 (nacht-band): Stilblock mit eigenem Inhalt, Seite (quer, Format, Ränder, Titel), Fussnoten, Nummerierung ---------- */
  R.stilBlockMit = function (a, art, css) {   // <style data-lw-stil="art"> mit diesem Inhalt; css null = Block weg
    var da = 0; a.el.forEach(function (n, i) { if (!da && n.tagName === 'style' && attr(n, 'data-lw-stil') === art) da = i + 1; });
    if (da) {
      if (css === null) return Q().entferne(a, da);
      var L = ort(knoten(a, da)); if (a.src.slice(L.startTag.endOffset, L.endTag.startOffset) === css) return a.src;
      return a.src.slice(0, L.startTag.endOffset) + css + a.src.slice(L.endTag.startOffset);
    }
    if (css === null) return a.src;
    var html = '<style data-lw-stil="' + escA(art) + '">' + css + '</style>';
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') return Q().fuegeEin(a, i + 1, html, 'ende');
    for (var j = 0; j < a.el.length; j++) if (a.el[j].tagName === 'body') return Q().fuegeEin(a, j + 1, html, 'anfang');
    return fehl('aufbau');
  };
  R.stilBlockLies = function (a, art) { for (var i = 0; i < a.el.length; i++) { var n = a.el[i]; if (n.tagName === 'style' && attr(n, 'data-lw-stil') === art) { var L = ort(n); return a.src.slice(L.startTag.endOffset, L.endTag.startOffset); } } return null; };
  /* Seite quer: Kennzeichen an der Seite, Masse getauscht; Druck über eine benannte Seite (@page lw-quer) */
  R.STIL.quer = ':is(section,div,article).page[data-lw-seite="quer"]{width:297mm!important;height:210mm!important;min-height:210mm!important;page:lw-quer}@page lw-quer{size:A4 landscape}';
  R.seiteQuer = function (a, p) { var quer = attr(knoten(a, p), 'data-lw-seite') === 'quer'; return quer ? R.attrs(a, [p], 'data-lw-seite', null) : R.attrsMitStil(a, [p], 'data-lw-seite', 'quer', 'quer'); };
  R.PAPIER = { A4: [210, 297], A5: [148, 210], A3: [297, 420], Letter: [216, 279], F169: [338.7, 190.5], F43: [254, 190.5] };   // F169/F43: Folien wie PowerPoint (nacht-band Block 12)
  function papierGroesse(name) { var m = R.PAPIER[name]; return name === 'Letter' ? 'letter' : /^F/.test(name) ? m[0] + 'mm ' + m[1] + 'mm' : name; }
  R.papier = function (a, name) {   // alle Seiten: Breite/Höhe und @page; A4 hoch = Block weg (die Datei bestimmt wieder)
    if (!R.PAPIER[name]) return fehl('art');
    if (name === 'A4') return R.stilBlockMit(a, 'papier', null);
    var m = R.PAPIER[name];
    return R.stilBlockMit(a, 'papier', ':is(section,div,article).page:not([data-lw-seite="quer"]){width:' + m[0] + 'mm!important;height:' + m[1] + 'mm!important;min-height:' + m[1] + 'mm!important}@page{size:' + papierGroesse(name) + '}');
  };
  R.papierLies = function (a) { var c = R.stilBlockLies(a, 'papier'); var m = c && /@page\{size:([^}]+)\}/.exec(c); if (!m) return 'A4'; var k = Object.keys(R.PAPIER).filter(function (n) { return papierGroesse(n) === m[1]; })[0]; return k || m[1]; };
  R.raender = function (a, w) {   // w = {oben, rechts, unten, links} in mm; alles leer = Block weg
    var v = ['oben', 'rechts', 'unten', 'links'].map(function (k) { var x = String(w[k] == null ? '' : w[k]).trim().replace(',', '.'); return x === '' ? '' : (/^\d+(\.\d+)?$/.test(x) && +x <= 100 ? x : NaN); });
    if (v.some(function (x) { return x !== x; })) return fehl('zahl');
    if (v.every(function (x) { return x === ''; })) return R.stilBlockMit(a, 'raender', null);
    var css = ['top', 'right', 'bottom', 'left'].map(function (s, i) { return v[i] === '' ? '' : 'padding-' + s + ':' + v[i] + 'mm!important'; }).filter(Boolean).join(';');
    return R.stilBlockMit(a, 'raender', ':is(section,div,article).page{' + css + '}');
  };
  R.raenderSeite = function (a, p, w) {   // nur diese Seite: padding im style-Attribut der Seite (leer = Wert der Datei)
    var o = {}, falsch = false;
    [['oben', 'padding-top'], ['rechts', 'padding-right'], ['unten', 'padding-bottom'], ['links', 'padding-left']].forEach(function (x) { var v = String(w[x[0]] == null ? '' : w[x[0]]).trim().replace(',', '.'); if (v === '') o[x[1]] = null; else if (/^\d+(\.\d+)?$/.test(v) && +v <= 100) o[x[1]] = v + 'mm'; else falsch = true; });
    return falsch ? fehl('zahl') : R.stile(a, [p], o);
  };
  R.raenderLies = function (a) { var c = R.stilBlockLies(a, 'raender') || '', o = {}; [['oben', 'top'], ['rechts', 'right'], ['unten', 'bottom'], ['links', 'left']].forEach(function (x) { var m = new RegExp('padding-' + x[1] + ':([\\d.]+)mm').exec(c); o[x[0]] = m ? m[1] : ''; }); return o; };
  R.titel = function (a, text) {   // <title> setzen (oder im head anlegen)
    var t = 0; a.el.forEach(function (n, i) { if (!t && n.tagName === 'title') t = i + 1; });
    var neu = escT(String(text).replace(/\s+/g, ' ').trim());
    if (t) { var L = ort(knoten(a, t)); return a.src.slice(0, L.startTag.endOffset) + neu + a.src.slice(L.endTag.startOffset); }
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') return Q().fuegeEin(a, i + 1, '<title>' + neu + '</title>', 'anfang');
    return fehl('aufbau');
  };
  R.titelLies = function (a) { for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'title') return textliste(a.el[i], []).map(function (t) { return t.value; }).join(''); return ''; };
  /* Fussnoten: Verweis <sup data-lw-fnref="id"><a href="#lw-fn-id">N</a></sup>, Text am Ende der Seite in <aside data-lw-fussnoten>.
     Nummern stehen als Text in der Datei (auch für Word/PDF) und werden bei jedem Einfügen/Löschen in einem Schritt neu gezählt. */
  R.STIL.fussnoten = '[data-lw-fnref]>a{text-decoration:none}aside[data-lw-fussnoten]{margin-top:6mm;border-top:.5pt solid currentColor;padding-top:2mm;font-size:8.5pt}aside[data-lw-fussnoten]>p{margin:0 0 1mm}[data-lw-fnnr]{vertical-align:super;font-size:75%}[data-lw-fn]>a:last-child{text-decoration:none}';
  function fnTeile(a, q) {   // Notiz: Nummer-span und Rücksprung-Link
    var n = knoten(a, q), k = kinder(n).filter(function (x) { return x.tagName; });
    return { nr: k.filter(function (x) { return attr(x, 'data-lw-fnnr') != null; })[0], zurueck: k.filter(function (x) { return x.tagName === 'a'; }).pop() };
  }
  R.fussnoten = function (a) {   // [{id, ref (q), note (q), text, seite}] in der Reihenfolge der Notizen
    var refs = {}, l = [];
    a.el.forEach(function (n, i) { var id = attr(n, 'data-lw-fnref'); if (id != null) refs[id] = i + 1; });
    a.el.forEach(function (n, i) {
      var id = attr(n, 'data-lw-fn'); if (id == null) return;
      var t = fnTeile(a, i + 1), L = ort(n), von = t.nr ? ort(t.nr).endOffset : L.startTag.endOffset, bis = t.zurueck ? ort(t.zurueck).startOffset : L.endTag.startOffset;
      var text = a.src.slice(von, bis).replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      l.push({ id: id, ref: refs[id] || 0, note: i + 1, seite: R.seiteVon(a, i + 1), text: text });
    });
    return l;
  };
  /* nacht-ls107b: Fussnoten-Verweise, die das Skript in einer HTML-Zeichenkette trägt (<sup data-lw-fnref="N"><a …>N</a></sup>): [{id, lit, von, bis}] mit der Stelle der angezeigten Nummer im Wert der Zeichenkette */
  R.fnSkriptVerweise = function (a) {
    var aus = [], re = /<sup[^>]*data-lw-fnref="(\d+)"[^>]*><a[^>]*>(\d*)<\/a><\/sup>/g;
    if (!LW.hoErzeugt) return aus;
    LW.hoErzeugt.literale(a).forEach(function (l) { var m; re.lastIndex = 0; if (typeof l.wert !== 'string' || l.wert.indexOf('data-lw-fnref') < 0) return; while ((m = re.exec(l.wert))) { var von = m.index + m[0].length - '</a></sup>'.length - m[2].length; aus.push({ id: m[1], lit: l.i, von: von, bis: von + m[2].length, s0: m.index, s1: m.index + m[0].length }); } });
    return aus;
  };
  R.fussnotenNummern = function (a, ordnung) {   // Nummern 1, 2, 3 … in der Reihenfolge der Verweise; Verweis und Notiz bekommen dieselbe. ordnung (nacht-ls107b): Ids in der Reihenfolge der Ansicht (Position im Dokument wie in Word), gilt zuerst
    var nr = {}, z = 0, aend = [], sv = R.fnSkriptVerweise(a);
    if (Array.isArray(ordnung)) ordnung.forEach(function (id) { id = String(id); if (!nr[id]) nr[id] = String(++z); });
    a.el.forEach(function (n) { var id = attr(n, 'data-lw-fnref'); if (id != null && !nr[id]) nr[id] = String(++z); });
    sv.forEach(function (v) { if (!nr[v.id]) nr[v.id] = String(++z); });   // nacht-ls107b: Verweise im Skript zählen nach den festen weiter
    function setze(n, wert) { if (!n) return; var L = ort(n); if (!L.endTag) return; if (a.src.slice(L.startTag.endOffset, L.endTag.startOffset) !== wert) aend.push([L.startTag.endOffset, L.endTag.startOffset, wert]); }
    a.el.forEach(function (n, i) {
      var id = attr(n, 'data-lw-fnref'); if (id != null) setze(kinder(n).filter(function (x) { return x.tagName === 'a'; })[0], nr[id]);
      id = attr(n, 'data-lw-fn'); if (id != null && nr[id]) setze(fnTeile(a, i + 1).nr, nr[id]);
    });
    var src = a.src; aend.sort(function (x, y) { return y[0] - x[0]; }).forEach(function (e) { src = src.slice(0, e[0]) + e[2] + src.slice(e[1]); });
    var ed = [], b = sv.length ? Q().analysiere(src) : null, ls = b ? LW.hoErzeugt.literale(b) : [], EZ = LW.hoErzeugt;   // nacht-ls107b: die Nummern im Skript-Text nachführen (am neuen Stand gelesen)
    if (b) R.fnSkriptVerweise(b).forEach(function (v) { var l = ls[v.lit], neu = nr[v.id]; if (l && neu && l.wert.slice(v.von, v.bis) !== neu) ed.push({ pos: EZ.jsStelleVon(l, v.von), del: EZ.jsStelleVon(l, v.bis) - EZ.jsStelleVon(l, v.von), ins: neu, art: 0, lit: v.lit, rohPos: v.von, rohDel: v.bis - v.von, rohIns: neu }); });
    if (ed.length) { var r2 = EZ.wendeEdits(b, ls, ed); if (typeof r2 === 'string') src = r2; }
    return src;
  };
  /* nacht-ls107b: Fussnote an Text vom Skript: der Verweis kommt in die Zeichenkette des Skripts (hinter das Wort oder die Markierung, reiner Text wird dort auf HTML umgestellt), die Notiz in den Fussnotenkasten der Datei.
     Nummer = Zahl der Verweise + 1 (fest, im Skript-Text gespeichert, bleibt beim Neuaufbau); fussnotenNummern führt sie bei späteren Änderungen nach. */
  R.fussnoteErz = function (a, plan, text, ordnung) {   // ordnung = { ids[], vor } aus der Ansicht: Verweise in der Reihenfolge der Ansicht und wie viele vor der Schreibmarke stehen
    text = String(text || '').trim(); if (!text) return fehl('leer');
    var ids = R.fussnoten(a).map(function (f) { return +f.id || 0; }).concat(R.fnSkriptVerweise(a).map(function (v) { return +v.id || 0; })), id = String((ids.length ? Math.max.apply(null, ids) : 0) + 1);
    var gleiche = {}; a.el.forEach(function (n) { var x = attr(n, 'data-lw-fnref'); if (x != null) gleiche[x] = 1; }); R.fnSkriptVerweise(a).forEach(function (v) { gleiche[v.id] = 1; });
    var nr = Object.keys(gleiche).length + 1;
    var marker = '<sup data-lw-fnref="' + id + '"><a href="#lw-fn-' + id + '" id="lw-fnref-' + id + '">' + nr + '</a></sup>';
    var src = R.huelleErz(a, plan, 'Die Fussnote', '', marker, { varianten: [['<\u0000>', '</\u0000>']] });
    if (!src || src.fehler || typeof src !== 'string') return src || fehl('keine');
    if (src === a.src) return fehl('keine');
    var b = Q().analysiere(src), note = '<p data-lw-fn="' + id + '" id="lw-fn-' + id + '"><span data-lw-fnnr="">' + nr + '</span> ' + escT(text) + ' <a href="#lw-fnref-' + id + '" aria-label="zurück zum Text">↩</a></p>';
    var aside = 0, letzte = 0; b.el.forEach(function (n, i) { if (attr(n, 'data-lw-fussnoten') != null) aside = i + 1; });
    if (aside) { R.fussnoten(b).forEach(function (f) { if (knoten(b, f.note).parentNode === knoten(b, aside)) letzte = f.note; }); src = letzte ? Q().fuegeEin(b, letzte, note, 'nach') : Q().fuegeEin(b, aside, note, 'anfang'); }
    else { var ziel = 0; b.el.forEach(function (n, i) { if (n.tagName === 'body') ziel = i + 1; }); if (!ziel) return fehl('aufbau'); src = Q().fuegeEin(b, ziel, '<aside data-lw-fussnoten="">' + note + '</aside>', 'ende'); }
    if (istFehler(src)) return src;
    if (ordnung && Array.isArray(ordnung.ids) && ordnung.vor >= 0 && ordnung.vor <= ordnung.ids.length) {   // nacht-ls107b: Nummern nach Position im Dokument über feste und Skript-Fussnoten hinweg
      var ids0 = ordnung.ids.filter(function (x) { return x !== id; }), vo = Math.min(ordnung.vor, ids0.length);
      src = R.fussnotenNummern(Q().analysiere(src), ids0.slice(0, vo).concat([id], ids0.slice(vo)));
    }
    return R.stilBlock(Q().analysiere(src), 'fussnoten');
  };
  R.fussnoteEin = function (a, m, text) {   // m = Textstelle (wie htmlAnStelle); Notiz auf derselben Seite in der Reihenfolge der Verweise
    text = String(text || '').trim(); if (!text) return fehl('leer');
    var ids = R.fussnoten(a).map(function (f) { return +f.id || 0; }), id = String((ids.length ? Math.max.apply(null, ids) : 0) + 1);
    var src = R.htmlAnStelle(a, m, '<sup data-lw-fnref="' + id + '"><a href="#lw-fn-' + id + '" id="lw-fnref-' + id + '">0</a></sup>');
    if (istFehler(src)) return src;
    var b = Q().analysiere(src), ref = 0; b.el.forEach(function (n, i) { if (attr(n, 'data-lw-fnref') === id) ref = i + 1; });
    var p = R.seiteVon(b, ref), note = '<p data-lw-fn="' + id + '" id="lw-fn-' + id + '"><span data-lw-fnnr="">0</span> ' + escT(text) + ' <a href="#lw-fnref-' + id + '" aria-label="zurück zum Text">↩</a></p>';
    var aside = 0, vorher = 0;
    b.el.forEach(function (n, i) { if (!aside && attr(n, 'data-lw-fussnoten') != null && (p ? R.seiteVon(b, i + 1) === p : true)) aside = i + 1; });
    if (aside) {   // nach der letzten Notiz dieses Kastens, deren Verweis vor dem neuen steht
      R.fussnoten(b).forEach(function (f) { if (f.id !== id && f.ref && f.ref < ref && knoten(b, f.note).parentNode === knoten(b, aside)) vorher = f.note; });
      src = vorher ? Q().fuegeEin(b, vorher, note, 'nach') : Q().fuegeEin(b, aside, note, 'anfang');
    } else {
      var ziel = p; if (!ziel) b.el.forEach(function (n, i) { if (n.tagName === 'body') ziel = i + 1; });
      if (!ziel) return fehl('aufbau');
      src = Q().fuegeEin(b, ziel, '<aside data-lw-fussnoten="">' + note + '</aside>', 'ende');
    }
    if (istFehler(src)) return src;
    src = R.fussnotenNummern(Q().analysiere(src));
    return R.stilBlock(Q().analysiere(src), 'fussnoten');
  };
  R.fussnoteText = function (a, id, text) {   // Text der Notiz ersetzen (Nummer und Rücksprung bleiben)
    text = String(text || '').trim(); if (!text) return fehl('leer');
    var f = R.fussnoten(a).filter(function (x) { return x.id === String(id); })[0]; if (!f) return fehl('fn');
    var n = knoten(a, f.note), L = ort(n), t = fnTeile(a, f.note);
    var von = t.nr ? ort(t.nr).endOffset : L.startTag.endOffset, bis = t.zurueck ? ort(t.zurueck).startOffset : L.endTag.startOffset;
    return a.src.slice(0, von) + ' ' + escT(text) + (t.zurueck ? ' ' : '') + a.src.slice(bis);
  };
  R.fussnoteWeg = function (a, id) {   // Verweis und Notiz weg (leerer Kasten mit), dann neu nummerieren
    var f = R.fussnoten(a).filter(function (x) { return x.id === String(id); })[0]; if (!f) return fehl('fn');
    var aside = knoten(a, f.note).parentNode, rest = kinder(aside).filter(function (x) { return x.tagName && x !== knoten(a, f.note); }).length;
    var qs = [!rest && attr(aside, 'data-lw-fussnoten') != null && aside.lwQ ? aside.lwQ : f.note]; if (f.ref) qs.push(f.ref);
    var src = a.src; absteigend(a, qs).forEach(function (q) { src = Q().entferne(mitSrc(a, src), q); });
    var b2 = Q().analysiere(src), sv2 = R.fnSkriptVerweise(b2), ord = null;
    var weg = sv2.filter(function (v) { return v.id === String(id); });
    if (weg.length) {   // nacht-ls107b: der Verweis steht im Skript-Text: dort herausnehmen (der Rest der Zeichenkette bleibt)
      var EZ2 = LW.hoErzeugt, ls2 = EZ2.literale(b2), ed2 = weg.map(function (v) { var l = ls2[v.lit]; return { pos: EZ2.jsStelleVon(l, v.s0), del: EZ2.jsStelleVon(l, v.s1) - EZ2.jsStelleVon(l, v.s0), ins: '', art: 0, lit: v.lit, rohPos: v.s0, rohDel: v.s1 - v.s0, rohIns: '' }; });
      var r3 = EZ2.wendeEdits(b2, ls2, ed2); if (typeof r3 !== 'string') return fehl('aufbau');
      src = r3; b2 = Q().analysiere(src); sv2 = R.fnSkriptVerweise(b2);
    }
    if (sv2.length) {   // nacht-ls107b: bleiben Skript-Verweise, gilt die bisherige Reihenfolge der angezeigten Nummern (nicht «feste zuerst»)
      var anz = {}; b2.el.forEach(function (n) { var id = attr(n, 'data-lw-fnref'); if (id == null) return; var ak = kinder(n).filter(function (x) { return x.tagName === 'a'; })[0]; anz[id] = ak ? +Q().textknoten(b2, b2.el.indexOf(ak) + 1).map(function (t) { return t.wert; }).join('') || 0 : 0; });
      sv2.forEach(function (v) { var l = LW.hoErzeugt.literale(b2)[v.lit]; if (l) anz[v.id] = +l.wert.slice(v.von, v.bis) || 0; });
      ord = Object.keys(anz).sort(function (x, y) { return anz[x] - anz[y]; });
    }
    return R.fussnotenNummern(b2, ord);
  };
  /* Nummerierung: Liste bearbeiten (Format, Start), neu beginnen, benannte Listen (data-lw-liste + Stilblock je Name) */
  R.LISTENFORMAT = { '1': 'decimal', a: 'lower-alpha', A: 'upper-alpha', i: 'lower-roman', I: 'upper-roman' };
  R.listeVon = function (a, q) { for (var n = knoten(a, q); n && n.tagName; n = n.parentNode) if ((n.tagName === 'ol' || n.tagName === 'ul') && n.lwQ) return n.lwQ; return 0; };
  R.listeBearbeiten = function (a, lq, typ, start) {
    var n = knoten(a, lq); if (!n || n.tagName !== 'ol') return fehl('ol');
    if (typ != null && !R.LISTENFORMAT[typ]) return fehl('art');
    var s = String(start == null ? '' : start).trim(); if (s !== '' && !/^-?\d{1,6}$/.test(s)) return fehl('zahl');
    var src = R.attrs(a, [lq], 'start', s === '' || s === '1' ? null : s);
    return istFehler(src) ? src : R.attrs(Q().analysiere(src), [lq], 'type', typ == null || typ === '1' ? null : typ);
  };
  R.neuBeginnen = function (a, lq) { var n = knoten(a, lq); if (!n || n.tagName !== 'ol') return fehl('ol'); return attr(n, 'start') == null ? fehl('eins') : R.attrs(a, [lq], 'start', null); };
  R.listenNamen = function (a) { var g = {}, l = []; a.el.forEach(function (n) { var v = attr(n, 'data-lw-liste'); if (v != null && !g[v]) { g[v] = 1; l.push(v); } }); return l; };
  R.listeDefinieren = function (a, lq, name) {   // die Liste wird zum Vorbild: Name als data-lw-liste
    var n = knoten(a, lq); if (!n || !/^(ol|ul)$/.test(n.tagName)) return fehl('ol'); name = String(name || '').trim(); if (!name || /["<>&]/.test(name)) return fehl('name');
    if (R.listenNamen(a).indexOf(name) >= 0) return fehl('schon');
    return R.attrs(a, [lq], 'data-lw-liste', name);
  };
  R.listeAnwenden = function (a, lq, name) {   // Liste bekommt Element (ol/ul), class, type und Namen des Vorbilds (gleiches Aussehen über die Klassen der Datei)
    var vorbild = null; a.el.forEach(function (n) { if (!vorbild && attr(n, 'data-lw-liste') === name) vorbild = n; });
    if (!vorbild) return fehl('leer');
    var n = knoten(a, lq); if (!n || !/^(ol|ul)$/.test(n.tagName)) return fehl('ol'); if (n === vorbild) return fehl('schon');
    var src = a.src;
    [['data-lw-liste', name], ['class', attr(vorbild, 'class')], ['type', attr(vorbild, 'type')]].forEach(function (x) { var b = Q().analysiere(src), r = R.attrs(b, [lq], x[0], x[1] == null ? null : x[1]); if (!istFehler(r)) src = r; });
    if (n.tagName !== vorbild.tagName) { var r = Q().benenneUm(Q().analysiere(src), lq, vorbild.tagName); if (istFehler(r)) return r; src = r; }
    return src;
  };
  /* ---------- Block 4 (nacht-band): Rahmen gestalten, Gestaltung kopieren/einfügen/entfernen, Objektformate, Umfluss Kontur, Ebene ausblenden, Formatvorlage neu definieren ---------- */
  R.GESTALTUNG = ['background-color', 'border', 'border-radius', 'opacity', 'padding', 'box-shadow'];
  R.gestaltungWert = function (name, v) {   // Eingabe -> CSS-Wert; '' = weg (null); ungültig = undefined
    v = String(v == null ? '' : v).trim(); if (v === '') return null;
    if (/[;{}<>"\\]/.test(v) || v.length > 120) return undefined;
    if (name === 'opacity') { var z = parseFloat(v.replace(',', '.').replace('%', '')); return isFinite(z) && z >= 0 && z <= 100 ? String(Math.round(z) / 100) : undefined; }
    if (name === 'border-radius' || name === 'padding') { var l = v.replace(/,/g, '.').split(/\s+/).map(R.laenge); return l.length <= 4 && l.every(function (x) { return typeof x === 'string'; }) ? l.join(' ') : undefined; }
    if (name === 'box-shadow' && /^(ja|an|1)$/i.test(v)) return '0 1mm 3mm rgba(0,0,0,.25)';
    if (name === 'border' && /^(keine?|nein|0)$/i.test(v)) return 'none';
    return v;
  };
  R.gestaltungLies = function (a, q) { var d = stilDekl(attr(knoten(a, q), 'style')), o = {}; R.GESTALTUNG.forEach(function (n) { if (d[n] != null) o[n] = d[n]; }); return o; };
  R.gestalten = function (a, qs, w) {   // w = {name: Eingabe}; nur genannte Eigenschaften ändern sich
    var o = {}, falsch = false;
    Object.keys(w).forEach(function (n) { if (R.GESTALTUNG.indexOf(n) < 0) return; var v = R.gestaltungWert(n, w[n]); if (v === undefined) falsch = n; else o[n] = v; });
    if (falsch) return fehl('wert');
    return R.stile(a, qs, o);
  };
  R.gestaltungEinsetzen = function (a, qs, g) {   // genau die kopierte Gestaltung: fehlende Eigenschaften des Vorbilds fallen am Ziel weg
    var o = {}; R.GESTALTUNG.forEach(function (n) { o[n] = g[n] != null ? g[n] : null; }); return R.stile(a, qs, o);
  };
  R.gestaltungWeg = function (a, qs) { var o = {}; R.GESTALTUNG.forEach(function (n) { o[n] = null; }); return R.stile(a, qs, o); };
  /* Objektformate: data-lw-objektformat="Name" + eine Regel je Format im Stilblock «objektformate».
     Selektor mit zwei :not(#…) wiegt mehr als die Regeln der Datei, aber weniger als das style-Attribut (= Abweichung). */
  /* abc-C1 2b-3: Namen mit " < > & \ { } ; (und Zeilenumbrüchen) gehen: im Stilblock als CSS-Hex-Escape («\22 »), im Attribut vom Quelltext-Schreiber maskiert */
  function ofCss(name) { return String(name).replace(/["<>&\\{};\u0000-\u001f]/g, function (c) { return '\\' + c.charCodeAt(0).toString(16) + ' '; }); }
  function ofUnCss(t) { return String(t).replace(/\\([0-9a-fA-F]{1,6}) ?/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); }); }
  function ofSel(name) { return '[data-lw-objektformat="' + ofCss(name) + '"]:not(#lw-0):not(#lw-1)'; }
  R.objektformate = function (a) {   // [{name, werte:{}}] in der Reihenfolge des Blocks
    var c = R.stilBlockLies(a, 'objektformate') || '', l = [], re = /\[data-lw-objektformat="([^"]+)"\]:not\(#lw-0\):not\(#lw-1\)\{([^}]*)\}/g, m;
    while ((m = re.exec(c))) l.push({ name: ofUnCss(m[1]), werte: stilDekl(m[2]) });
    return l;
  };
  function ofSchreib(a, l) { return R.stilBlockMit(a, 'objektformate', l.length ? l.map(function (f) { return ofSel(f.name) + '{' + R.GESTALTUNG.filter(function (n) { return f.werte[n] != null; }).map(function (n) { return n + ':' + f.werte[n]; }).join(';') + '}'; }).join('') : null); }
  function ofName(name) { name = String(name || '').trim(); return name && name.length <= 40 ? name : null; }
  R.objektformatNeu = function (a, q, name) {   // Format aus der Gestaltung des Elements; das Element bekommt das Format, die Werte wandern aus dem style-Attribut in die Regel
    name = ofName(name); if (!name) return fehl('name');
    var l = R.objektformate(a); if (l.some(function (f) { return f.name === name; })) return fehl('schon');
    var g = R.gestaltungLies(a, q); l.push({ name: name, werte: g });
    var src = R.stile(a, [q], (function () { var o = {}; Object.keys(g).forEach(function (n) { o[n] = null; }); return o; })());
    src = R.attrs(Q().analysiere(src), [q], 'data-lw-objektformat', name);
    var b = Q().analysiere(src); return ofSchreib(b, l);
  };
  R.objektformatAnwenden = function (a, qs, name) {   // Abweichungen (style) bleiben, wie in InDesign
    if (!R.objektformate(a).some(function (f) { return f.name === name; })) return fehl('leer');
    return R.attrs(a, qs, 'data-lw-objektformat', name);
  };
  R.objektformatLoesen = function (a, qs) {   // Verbindung lösen, Aussehen bleibt: Werte des Formats ins style-Attribut (vorhandene Abweichungen gehen vor)
    var l = R.objektformate(a), src = a.src;
    absteigend(a, qs).forEach(function (q) {
      var f = l.filter(function (x) { return x.name === attr(knoten(a, q), 'data-lw-objektformat'); })[0]; if (!f) return;
      var d = stilDekl(attr(knoten(a, q), 'style')), o = {};
      Object.keys(f.werte).forEach(function (k) { if (d[k] == null) o[k] = f.werte[k]; });
      src = R.stile(Q().analysiere(src), [q], o); src = R.attrs(Q().analysiere(src), [q], 'data-lw-objektformat', null);
    });
    return src;
  };
  R.objektformatBearbeiten = function (a, name, w) {   // w wie bei R.gestalten; leer = Eigenschaft aus dem Format nehmen
    var l = R.objektformate(a), f = l.filter(function (x) { return x.name === name; })[0]; if (!f) return fehl('leer');
    var falsch = false;
    Object.keys(w).forEach(function (n) { if (R.GESTALTUNG.indexOf(n) < 0) return; var v = R.gestaltungWert(n, w[n]); if (v === undefined) falsch = true; else if (v === null) delete f.werte[n]; else f.werte[n] = v; });
    return falsch ? fehl('wert') : ofSchreib(a, l);
  };
  /* Umfluss passend: Bild folgt seinem Umriss (shape-outside mit dem Bild selbst; braucht durchsichtige Stellen im Bild), sonst dem Rand mit Ecken */
  R.umflussKontur = function (a, q) {
    var n = knoten(a, q); if (!n) return fehl('wahl');
    var fl = R.stilWert(a, q, 'float'), o = { 'float': fl === 'right' ? 'right' : 'left', 'shape-margin': R.stilWert(a, q, 'shape-margin') || '6pt' };
    /* nacht/ablehnungen (Nr. 40): jede Adresse als CSS-Zeichenkette (Leerzeichen, Klammern, Anführungszeichen maskiert); Bild ohne src: Umfluss am Rand wie bei anderen Objekten */
    var s = n.tagName === 'img' ? String(attr(n, 'src') || '').trim() : '';
    o['shape-outside'] = s ? 'url("' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r\n?|\n|\f/g, '\\a ') + '")' : 'border-box';
    return R.stile(a, [q], o);
  };
  /* Ebene ausblenden: Platz bleibt (visibility), wie eine ausgeblendete Ebene; gilt auch im Druck */
  R.STIL.ausgeblendet = '[data-lw-ausgeblendet]{visibility:hidden!important}';
  /* Formatvorlage (Tag oder Klasse mit Regel) neu definieren / Zeilenabstand der Vorlage: über die Stilregeln der Datei (35j) */
  R.vorlageVon = function (a, q) {   // {selektor, nr|0}
    var n = knoten(a, q), C = LW.hoCss; if (!n || !C) return null;
    var regeln = C.regeln(a).filter(function (r) { return !r.media && r.bearbeitbar; }), kl = String(attr(n, 'class') || '').split(/\s+/).filter(Boolean);
    function finde(sel) { var t = regeln.filter(function (r) { return String(r.selektor).trim() === sel; }); return t.length ? t[t.length - 1].nr : 0; }
    for (var i = 0; i < kl.length; i++) { var s1 = '.' + kl[i], s2 = n.tagName + '.' + kl[i], nr = finde(s1) || finde(s2); if (nr) return { selektor: finde(s1) ? s1 : s2, nr: nr }; }
    return { selektor: n.tagName, nr: finde(n.tagName) };
  };
  R.vorlageSetze = function (a, q, werte) {   // werte {name: wert|null} in die Regel der Vorlage (fehlt sie, neue Regel)
    var v = R.vorlageVon(a, q), C = LW.hoCss; if (!v) return fehl('art');
    var src = a.src, b = a, nr = v.nr;
    if (!nr) { src = C.neueRegel(a, v.selektor); if (istFehler(src)) return src; b = Q().analysiere(src); nr = R.vorlageVon(b, q + (b.el.length - a.el.length)).nr; if (!nr) return fehl('art'); }
    var namen = Object.keys(werte);
    for (var i = 0; i < namen.length; i++) { var r = C.setze(b, nr, namen[i], werte[namen[i]]); if (istFehler(r)) return r; src = r; b = Q().analysiere(src); }
    return src;
  };
  R.zeichenGanz = function (a, q) {   // CSS der Zeichenformate, die den ganzen Text des Elements umhüllen (nur Text mit Zeichen zählt)
    var n = knoten(a, q), tl = n ? textliste(n, []).filter(function (t) { return /\S/.test(t.value); }) : [], o = {};
    if (!tl.length) return o;
    var CSS = { fett: ['font-weight', '700'], kursiv: ['font-style', 'italic'], unterstrichen: ['text-decoration', 'underline'], durchgestrichen: ['text-decoration', 'line-through'] };
    Object.keys(CSS).forEach(function (k) {
      var ganz = tl.every(function (t) { for (var p = t.parentNode; p && p !== n; p = p.parentNode) if (INLINE[k].indexOf(p.tagName) >= 0) return true; return false; });
      if (!ganz) return; var c = CSS[k]; o[c[0]] = o[c[0]] ? o[c[0]] + ' ' + c[1] : c[1];
    });
    return o;
  };
  R.vorlageNeuDefinieren = function (a, q) {   // direkte Formatierung (style) wird zur Vorlage; das style-Attribut fällt weg
    var d = stilDekl(attr(knoten(a, q), 'style')), z = R.zeichenGanz(a, q);   // abc-C1 2b-7: auch Zeichenformat, das den ganzen Absatz deckt (<b>/<i>/<u>/<s> um den ganzen Text)
    Object.keys(z).forEach(function (k) { if (d[k] == null) d[k] = z[k]; else if (k === 'text-decoration' && d[k].indexOf(z[k]) < 0) d[k] += ' ' + z[k]; });
    if (!Object.keys(d).length) return fehl('direkt');
    var src = R.vorlageSetze(a, q, d); if (istFehler(src)) return src;
    var b = Q().analysiere(src), q2 = q + (b.el.length - a.el.length);
    return attr(knoten(b, q2), 'style') != null ? R.attrs(b, [q2], 'style', null) : src;
  };
  /* ---------- Block 5 (nacht-band): Textanpassung, Anker, Bausteine (Glossar, Literatur, Sprungkarten), Link am Objekt, Form, Video/Ton, Bild frei ---------- */
  var AUTOFIT = ['height', 'max-height', 'overflow'];
  R.autofitForm = function (a, qs) {   // die bisherigen Werte im style-Attribut merkt sich data-lw-autofit="…" (für «Textanpassung aus»)
    var src = a.src;
    absteigend(a, qs).forEach(function (q) {
      if (istFehler(src)) return; var b = Q().analysiere(src), d = stilDekl(attr(knoten(b, q), 'style')), alt = attr(knoten(b, q), 'data-lw-autofit');
      var merk = alt != null ? alt : AUTOFIT.filter(function (k) { return d[k] != null; }).map(function (k) { return k + ':' + d[k]; }).join(';');
      src = R.stile(b, [q], { height: 'auto', 'max-height': 'none', overflow: 'visible' }); if (istFehler(src)) return;
      src = R.attrs(Q().analysiere(src), [q], 'data-lw-autofit', merk || 'form');
    });
    return src;
  };
  R.autofitAus = function (a, qs) {   // nur, was «Form anpassen» gesetzt hat; die gemerkten Werte kommen zurück
    var nur = qs.filter(function (q) { return attr(knoten(a, q), 'data-lw-autofit') != null; }); if (!nur.length) return fehl('autofit');
    var src = a.src;
    absteigend(a, nur).forEach(function (q) {
      var b = Q().analysiere(src), m = attr(knoten(b, q), 'data-lw-autofit'), d = m === 'form' ? {} : stilDekl(m), o = {};
      AUTOFIT.forEach(function (k) { o[k] = d[k] != null ? d[k] : null; });
      src = R.stile(b, [q], o); src = R.attrs(Q().analysiere(src), [q], 'data-lw-autofit', null);
    });
    return src;
  };
  var TEXTBLOCK = /^(p|li|h[1-6]|td|th|dd|dt|figcaption|caption|blockquote)$/;
  function absatzUm(a, q) { for (var n = knoten(a, q).parentNode; n && n.tagName; n = n.parentNode) { if (TEXTBLOCK.test(n.tagName) && n.lwQ) return n.lwQ; if (istSeite(n) || n.tagName === 'body') return 0; } return 0; }
  R.absatzUm = absatzUm;
  R.ankerUeber = function (a, q) {   // Objekt aus dem Absatz nehmen und als eigene Zeile davor setzen
    var n = knoten(a, q); if (!n) return fehl('wahl'); var p = absatzUm(a, q);
    if (!p) return R.stile(a, [q], { display: 'block', position: null, left: null, top: null, 'float': null });   // nacht/ablehnungen (Nr. 44): steht schon zwischen den Absätzen: eigene Zeile an seiner Stelle
    var html = Q().ausschnitt(a, q), src = Q().entferne(a, q); if (istFehler(src)) return src;
    var b = Q().analysiere(src); src = Q().fuegeEin(b, p, html, 'vor'); if (istFehler(src)) return src;
    var c = Q().analysiere(src); return R.stile(c, [p], { display: 'block', position: null, left: null, top: null, 'float': null });
  };
  R.ankerEigen = function (a, q) {   // frei auf der Seite, bezogen auf den Absatz (folgt ihm): Absatz position:relative, Objekt absolute
    var p = absatzUm(a, q) || elternQ(a, q); if (!p) return fehl('anker');   // nacht/ablehnungen (Nr. 44): ohne Absatz bezogen auf das umgebende Element (Kasten, Seite), wie Word auf den nächsten Absatz
    var src = R.stile(a, [q], { position: 'absolute', left: R.stilWert(a, q, 'left') || '0', top: R.stilWert(a, q, 'top') || '0', display: null, 'float': null });
    var pos = R.stilWert(a, p, 'position'); return pos && pos !== 'static' ? src : R.stile(Q().analysiere(src), [p], { position: 'relative' });
  };
  R.ankerLoesen = function (a, q) {   // zurück in den Textfluss: Lage-Stile weg (der Absatz behält seine Werte)
    if (!R.stilWert(a, q, 'position') && !R.stilWert(a, q, 'display') && !R.stilWert(a, q, 'left') && !R.stilWert(a, q, 'top')) return fehl('anker');
    return R.stile(a, [q], { position: null, left: null, top: null, display: null });
  };
  /* Bausteine zum Nachschlagen: einfache HTML-Blöcke mit data-lw-baustein; die Gestaltung kommt aus der Datei (Klassen-Vorschlag beim Einsetzen) */
  R.BAUSTEINE = {
    glossar: { titel: 'Glossar-Tabelle', html: function () { var z = '<tr><td>Begriff</td><td>Erklärung</td></tr>'; return '<table data-lw-baustein="glossar"><thead><tr><th>Begriff</th><th>Erklärung</th></tr></thead><tbody>' + z + z + z + '</tbody></table>'; } },
    literatur: { titel: 'Literaturliste', html: function () { return '<section data-lw-baustein="literatur"><h2>Literatur</h2><ul><li>Name, Vorname (Jahr). Titel. Ort: Verlag.</li><li>Name, Vorname (Jahr). Titel. Ort: Verlag.</li></ul></section>'; } },
    sprungkarten: { titel: 'Sprungkarten «Nachschlagen»', html: function (a) {
      var z = R.ziele(a).filter(function (x) { return /^h[1-4]$/.test(knoten(a, x.q).tagName); }).slice(0, 30);
      if (!z.length) return null;
      return '<nav data-lw-baustein="sprungkarten" aria-label="Nachschlagen"><ul>' + z.map(function (x) { return '<li><a href="#' + escA(x.id) + '">' + escT(x.text || x.id) + '</a></li>'; }).join('') + '</ul></nav>';
    } }
  };
  R.baustein = function (a, q, art, wo) {
    var b = R.BAUSTEINE[art]; if (!b) return fehl('art');
    var html = b.html(a); if (!html) return fehl('ziele');
    var r = LW.hoEinfuegen && LW.hoEinfuegen.setze ? LW.hoEinfuegen.setze(a, q, html, wo || 'nach') : Q().fuegeEin(a, q, html, wo || 'nach');
    return r && typeof r === 'object' && r.src ? r.src : r;
  };
  /* Link am Objekt: das Element in <a href> hüllen; steckt es schon allein in einem Link, dessen Ziel ändern; leer = Link weg */
  R.objektLinkVon = function (a, q) { var e = knoten(a, q).parentNode; return e && e.tagName === 'a' && kinder(e).filter(function (k) { return k.tagName || /\S/.test(k.value || ''); }).length === 1 ? e.lwQ : 0; };
  R.objektLink = function (a, q, href) {
    href = String(href || '').trim(); var l = R.objektLinkVon(a, q);
    if (!href) { if (!l) return fehl('leer'); var L = ort(knoten(a, l)); return a.src.slice(0, L.startOffset) + a.src.slice(L.startTag.endOffset, L.endTag.startOffset) + a.src.slice(L.endOffset); }
    if (!R.urlGut(href)) return fehl('link');
    if (l) return Q().setzeAttribut(a, l, 'href', href);
    var N = ort(knoten(a, q)); return a.src.slice(0, N.startOffset) + '<a href="' + escA(href) + '">' + a.src.slice(N.startOffset, N.endOffset) + '</a>' + a.src.slice(N.endOffset);
  };
  /* Form (SVG aus «Form einfügen»): Füllung, Linienfarbe, Linienstärke an den Zeichenelementen */
  var ZEICHEN = /^(rect|ellipse|circle|path|line|polygon|polyline)$/;
  R.formTeile = function (a, q) { var l = []; (function geh(n) { kinder(n).forEach(function (k) { if (!k.tagName) return; if (ZEICHEN.test(k.tagName) && k.lwQ) l.push(k.lwQ); geh(k); }); })(knoten(a, q)); return l; };
  R.formEigenschaften = function (a, q, w) {   // w = {fuellung, linie, staerke}; leer = unverändert, «keine» = none
    var n = knoten(a, q); if (!n || n.tagName !== 'svg') return fehl('form');
    var teile = R.formTeile(a, q); if (!teile.length) return fehl('form');
    var farbe = function (v) { v = String(v == null ? '' : v).trim(); if (v === '') return undefined; if (/^keine?$/i.test(v)) return 'none'; return /^(#[0-9a-fA-F]{3,8}|currentColor|[a-z]{3,20}|rgba?\([\d\s.,%]+\))$/.test(v) ? v : null; };
    var f = farbe(w.fuellung), li = farbe(w.linie), st = String(w.staerke == null ? '' : w.staerke).trim().replace(',', '.');
    if (f === null || li === null || (st !== '' && !/^\d+(\.\d+)?$/.test(st))) return fehl('wert');
    var src = a.src;
    [['fill', f], ['stroke', li], ['stroke-width', st === '' ? undefined : st]].forEach(function (x) { if (x[1] === undefined) return; var b = Q().analysiere(src); src = R.attrs(b, teile.filter(function (t) { return !(x[0] === 'fill' && knoten(b, t).tagName === 'line'); }), x[0], x[1]); });
    return src;
  };
  /* Video und Ton: Start automatisch, Schleife, Steuerung, stumm, Vorschaubild */
  R.MEDIUM = ['autoplay', 'loop', 'controls', 'muted'];
  R.mediumEigenschaften = function (a, q, w) {
    var n = knoten(a, q); if (!n || !/^(video|audio)$/.test(n.tagName)) return fehl('medium');
    var src = a.src;
    R.MEDIUM.forEach(function (k) { if (!(k in w)) return; src = R.attrs(Q().analysiere(src), [q], k, w[k] ? '' : null); });
    if (n.tagName === 'video' && 'poster' in w) { var p = String(w.poster || '').trim(); if (p && !R.urlGut(p)) return fehl('link'); src = R.attrs(Q().analysiere(src), [q], 'poster', p || null); }
    return src;
  };
  /* Bild frei auf der Seite: am Ende der Seite, absolut (Seite wird position:relative, wenn nötig) */
  R.bildFrei = function (a, p, daten, alt, mm) {   // mm: Breite (Vorgabe 50)
    if (!/^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(String(daten))) return fehl('art');
    var pos = R.stilWert(a, p, 'position'), src = Q().fuegeEin(a, p, '<img src="' + daten + '" alt="' + escA(alt || '') + '" style="position:absolute;left:20mm;top:20mm;width:' + (mm > 0 && mm <= 400 ? Math.round(mm) : 50) + 'mm;height:auto">', 'ende');
    if (istFehler(src)) return src;
    return pos && pos !== 'static' ? src : R.stile(Q().analysiere(src), [p], { position: 'relative' });
  };
  /* ---------- Block 6 (nacht-band): AutoText, Formel, Video/Ton einfügen, eigene HTML-Bausteine, Text eines Elements (Vorlesen) ---------- */
  R.textAnStelle = function (a, m, text) {   // reiner Text an der Schreibmarke; Zeilenwechsel = <br>
    text = String(text == null ? '' : text); if (!text) return fehl('leer');
    return R.htmlAnStelle(a, m, text.split(/\r?\n/).map(escT).join('<br>'));
  };
  R.formelHtml = function (daten, latex, alt, bMm) {   // Formel als Bild (PNG aus dem Formelsatz), LaTeX in data-lw-formel zum Bearbeiten
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(daten))) return fehl('art');
    var b = Math.round(Math.max(1, +bMm || 0) * 10) / 10;
    return '<img src="' + daten + '" alt="' + escA(alt || '') + '" data-lw-formel="' + escA(latex) + '" style="width:' + b + 'mm;height:auto">';
  };
  R.formelErsetzen = function (a, q, daten, latex, alt, bMm) {
    var n = knoten(a, q); if (!n || attr(n, 'data-lw-formel') == null) return fehl('formel');
    var h = R.formelHtml(daten, latex, alt, bMm); if (istFehler(h)) return h;
    var src = R.attrs(a, [q], 'src', daten);
    src = R.attrs(Q().analysiere(src), [q], 'alt', alt || '');
    src = R.attrs(Q().analysiere(src), [q], 'data-lw-formel', latex);
    return R.stile(Q().analysiere(src), [q], { width: (Math.round(Math.max(1, +bMm || 0) * 10) / 10) + 'mm', height: 'auto' });
  };
  R.mediumHtml = function (adresse) {   // Video oder Ton über eine Adresse (Datei neben der HTML oder https) oder eingebettet (data:video/…, data:audio/…; nacht/ablehnungen, wie Word)
    adresse = String(adresse || '').trim();
    var dm = /^data:(video|audio)\/[\w.+-]+[;,]/i.exec(adresse);
    if (!adresse || (/^data:/i.test(adresse) && !dm) || (!dm && !R.urlGut(adresse))) return fehl('link');
    var ton = dm ? dm[1].toLowerCase() === 'audio' : /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus)(\?|#|$)/i.test(adresse);
    return ton ? '<audio src="' + escA(adresse) + '" controls></audio>' : '<video src="' + escA(adresse) + '" controls style="max-width:100%"></video>';
  };
  /* Eigene HTML-Bausteine: Ausschnitt eines Elements; beim Einsetzen fallen id-Attribute weg (sonst doppelte Sprungziele) */
  R.bausteinVon = function (a, q) { var n = knoten(a, q); if (!n || /^(html|head|body)$/.test(n.tagName)) return fehl('wahl'); return Q().ausschnitt(a, q); };
  R.ohneIds = function (html) { return String(html).replace(/(<[a-zA-Z][^<>]*?)\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g, '$1'); };
  R.textVon = function (a, q) {   // sichtbarer Text eines Elements (ohne script/style), Leerraum zusammengefasst
    var n = knoten(a, q); if (!n) return '';
    var t = []; (function geh(k) { kinder(k).forEach(function (c) { if (c.nodeName === '#text') t.push(c.value); else if (c.tagName && !/^(script|style|template|head)$/.test(c.tagName)) { geh(c); if (/^(p|li|h[1-6]|div|section|td|th|tr|br|figcaption|dt|dd)$/.test(c.tagName)) t.push(' '); } }); })(n);
    return t.join('').replace(/\s+/g, ' ').trim();
  };

  /* ---------- Block 7 (nacht-band): Textstücke für die Claude-Hilfen, Ersetzen im Text eines Elements, Wort an der Schreibmarke ---------- */
  var EINHEIT = /^(p|li|h[1-6]|td|th|dt|dd|figcaption|caption|blockquote|summary|legend)$/, NICHT_IN = /^(script|style|template|noscript|head|svg|math|textarea|select)$/;
  var KASTEN = /^(div|section|article|aside|header|footer)$/;
  function hatEinheitInnen(n) { return kinder(n).some(function (k) { return k.tagName && (EINHEIT.test(k.tagName) || /^(div|section|article|table|ul|ol|dl|figure|aside|nav|header|footer|main)$/.test(k.tagName) || hatEinheitInnen(k)); }); }
  R.textEinheiten = function (a, imQ) {   // [{q, text}] in Dokumentreihenfolge; nur innerste Textblöcke; imQ: nur in diesem Element (oder es selbst)
    var l = [], wurzel = imQ ? knoten(a, imQ) : null;
    a.el.forEach(function (n, i) {
      if (!(EINHEIT.test(n.tagName) || (KASTEN.test(n.tagName) && kinder(n).some(function (k) { return k.nodeName === '#text' && /\S/.test(k.value); }))) || hatEinheitInnen(n)) return;   // Kasten mit Text direkt darin zählt auch
      for (var p = n, drin = !wurzel; p && p.tagName; p = p.parentNode) { if (NICHT_IN.test(p.tagName)) return; if (p === wurzel) drin = true; }
      if (!drin) return;
      var t = R.textVon(a, i + 1); if (t) l.push({ q: i + 1, text: t });
    });
    return l;
  };
  function textMuster(s) { return new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00A0]')); }
  R.textErsetzenIn = function (a, q, falsch, richtig) {   // erste Stelle in einem Textknoten des Elements; über Formatierungsgrenzen hinweg: Fehler 'stelle'
    falsch = String(falsch || ''); if (!falsch) return fehl('leer');
    var tk = Q().textknoten(a, q), re = textMuster(falsch);
    for (var i = 0; i < tk.length; i++) {
      var m = re.exec(tk[i].wert); if (!m) continue;
      return Q().ersetzeText(a, q, i, tk[i].wert, tk[i].wert.slice(0, m.index) + String(richtig == null ? '' : richtig) + tk[i].wert.slice(m.index + m[0].length));
    }
    return fehl('stelle');
  };
  R.wortAnStelle = function (a, m) {   // {q, i, o0, o1, wort, satz} aus der Markierung (ein Textknoten) oder dem Wort an der Schreibmarke
    if (!m || !m.q || m.i0 == null) return fehl('keine');
    if (m.i1 != null && m.i1 !== m.i0) return fehl('wort');
    var tk = Q().textknoten(a, m.q)[m.i0]; if (!tk) return fehl('keine');
    var w = tk.wert, o0 = m.o0, o1 = m.o1 == null ? m.o0 : m.o1, B_ = /[\p{L}\p{N}'’-]/u;
    if (o0 === o1) { while (o0 > 0 && B_.test(w.charAt(o0 - 1))) o0--; while (o1 < w.length && B_.test(w.charAt(o1))) o1++; }
    var wort = w.slice(o0, o1).trim(); if (!wort || /\s/.test(wort) || wort.length > 60) return fehl('wort');
    var blk = m.q; for (var n = knoten(a, m.q); n && n.tagName; n = n.parentNode) if (EINHEIT.test(n.tagName) && n.lwQ) { blk = n.lwQ; break; }
    return { q: m.q, i: m.i0, o0: o0, o1: o1, wort: wort, vorher: w, satz: R.textVon(a, blk).slice(0, 600) };
  };
  R.wortErsetzen = function (a, st, neu) {
    var tk = Q().textknoten(a, st.q)[st.i]; if (!tk || tk.wert !== st.vorher) return fehl('stelle');
    return Q().ersetzeText(a, st.q, st.i, st.vorher, st.vorher.slice(0, st.o0) + String(neu) + st.vorher.slice(st.o1));
  };
  R.einheitenTexte = function (a, liste) {   // [{q, text}] -> Inhalt jedes Elements durch reinen Text ersetzen; ein Textknoten: nur dieser
    var src = a.src, fehler = null;
    liste.slice().sort(function (x, y) { return y.q - x.q; }).forEach(function (z) {
      if (fehler) return; var b = Q().analysiere(src), n = knoten(b, z.q), ks = kinder(n);
      var r = ks.length === 1 && ks[0].nodeName === '#text' ? Q().ersetzeText(b, z.q, 0, ks[0].value, z.text) : Q().ersetzeInnen(b, z.q, escT(z.text));
      if (istFehler(r)) fehler = r; else src = r;
    });
    return fehler || src;
  };
  R.hatObjekt = function (a, q) { var ja = false; (function geh(n) { kinder(n).forEach(function (k) { if (!k.tagName) return; if (/^(img|svg|video|audio|iframe|object|embed|canvas|input|select|textarea|button|math|picture)$/.test(k.tagName)) ja = true; else geh(k); }); })(knoten(a, q)); return ja; };
  R.mitFormat = function (a, q) { return kinder(knoten(a, q)).some(function (k) { return !!k.tagName; }); };

  /* ---------- Block 8 (nacht-band): Auswahlbereich, Statistik, Grösse per Taste ---------- */
  R.seitenElemente = function (a, p) {   // direkte Elemente der Seite (bzw. des body) mit ihren Merkern, in Reihenfolge der Datei
    var n = knoten(a, p); if (!n) return [];
    return kinder(n).filter(function (k) { return k.tagName && k.lwQ && !/^(script|style|template|link|meta)$/.test(k.tagName); }).map(function (k) {
      return { q: k.lwQ, tag: k.tagName, id: attr(k, 'id') || '', name: attr(k, 'data-lw-name') || '', text: R.textVon(a, k.lwQ).slice(0, 60),
        aus: attr(k, 'data-lw-ausgeblendet') != null, nichtDrucken: attr(k, MK.nichtDrucken) != null, gesperrt: attr(k, MK.gesperrt) != null };
    });
  };
  R.elementName = function (a, q, name) {   // eigener Name im Auswahlbereich (data-lw-name); leer = Name weg
    name = String(name == null ? '' : name).trim(); if (name.length > 60) return fehl('name');
    return R.attrs(a, [q], 'data-lw-name', name || null);
  };
  R.statistik = function (a, seite) {   // Zahlen für die Statusanzeige (aus der HTML, ohne Skript- und Stiltext)
    var us = R.textEinheiten(a), t = us.map(function (u) { return u.text; }).join(' '), s = R.seiten(a);
    return { seiten: s.length, seite: seite ? s.indexOf(seite) + 1 : 0, woerter: t.split(/\s+/).filter(function (x) { return /[0-9A-Za-zÀ-ÖØ-öø-ÿĀ-ž]/.test(x); }).length,
      zeichen: t.length, ohneLeer: t.replace(/\s/g, '').length, absaetze: us.length };
  };
  R.groessePx = function (a, q, b, h) {   // Alt+Pfeil: Breite und Höhe in px (das style-Attribut gilt vor den Regeln der Datei)
    if (!(b >= 1 && h >= 1 && b <= 20000 && h <= 20000)) return fehl('wert');
    return R.stile(a, [q], { width: Math.round(b) + 'px', height: Math.round(h) + 'px' });
  };

  /* ---------- Block 11 (nacht-band): Diagramm, Diagramm aus Text, Schaubild als Bild mit Daten (data-lw-grafik = Art, data-lw-daten = JSON zum Bearbeiten) ---------- */
  R.GRAFIK = /^(diagramm|mermaid|schaubild)$/;
  function grafikB(bMm) { return Math.round(Math.max(5, Math.min(+bMm || 100, 400)) * 10) / 10; }
  R.grafikHtml = function (daten, feld, d, alt, bMm) {
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(daten)) || !R.GRAFIK.test(String(feld)) || !d || typeof d !== 'object') return fehl('art');
    return '<img src="' + daten + '" alt="' + escA(alt || '') + '" data-lw-grafik="' + feld + '" data-lw-daten="' + escA(JSON.stringify(d)) + '" style="width:' + grafikB(bMm) + 'mm;height:auto">';
  };
  R.grafikVon = function (a, q) {   // {feld, daten, b, alt} oder null
    var n = knoten(a, q); if (!n) return null;
    var feld = attr(n, 'data-lw-grafik'), roh = attr(n, 'data-lw-daten'), d; if (!R.GRAFIK.test(String(feld)) || !roh) return null;
    try { d = JSON.parse(roh); } catch (e) { return null; }
    return d && typeof d === 'object' ? { feld: feld, daten: d, b: parseFloat(R.stilWert(a, q, 'width')) || 100, alt: attr(n, 'alt') || '' } : null;
  };
  R.grafikErsetzen = function (a, q, daten, feld, d, alt, bMm) {
    var g = R.grafikVon(a, q); if (!g || g.feld !== feld) return fehl('grafik');
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(daten)) || !d || typeof d !== 'object') return fehl('art');
    var src = R.attrs(a, [q], 'src', daten);
    src = R.attrs(Q().analysiere(src), [q], 'alt', alt || '');
    src = R.attrs(Q().analysiere(src), [q], 'data-lw-daten', JSON.stringify(d));
    return R.stile(Q().analysiere(src), [q], { width: grafikB(bMm) + 'mm', height: 'auto' });
  };
  /* ---------- Block 13 (nacht-band): Rand-Reiter im Original. Je Seite ein <div data-lw-randreiter> (absolut, am Ende der Seite),
     gezeichnet vom Werkzeug (LW.randreiter.baue, über bauer); Einstellungen als JSON am Element; Gestaltung im Block <style data-lw-stil="randreiter">.
     Kapitel = höchste Überschriftenebene der Datei, Unterkapitel = die nächste. Nach Änderungen an Überschriften: «Rand-Reiter» neu übernehmen. ---------- */
  R.RR_CSS = ':is(section,div,article).page:has(>[data-lw-randreiter]){position:relative}[data-lw-randreiter]{position:absolute;box-sizing:border-box;pointer-events:none;overflow:visible;z-index:4;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
    + '[data-lw-randreiter] .lw-rr-tab{position:absolute;display:flex;align-items:center;justify-content:center;box-sizing:border-box;overflow:hidden;white-space:nowrap;line-height:1;font-weight:700;letter-spacing:.08em;text-align:center}'
    + '[data-lw-randreiter] .lw-rr-dreh{writing-mode:vertical-rl;transform:rotate(180deg);text-transform:uppercase}';
  R.randreiterVon = function (a) {   // Einstellungen der vorhandenen Rand-Reiter oder null
    for (var i = 0; i < a.el.length; i++) { var v = attr(a.el[i], 'data-lw-randreiter'); if (v != null) { try { var c = JSON.parse(v); return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; } } }
    return null;
  };
  R.randreiterIndex = function (a) {   // { ab:[], ueberschriften:[{ebene, text, blockId, si, ab}] } wie im Werkzeug
    var seiten = R.seiten(a), stufen = [];
    a.el.forEach(function (n) { var m = /^h([1-6])$/.exec(n.tagName); if (m && stufen.indexOf(+m[1]) < 0) stufen.push(+m[1]); });
    stufen.sort(); var u = [];
    a.el.forEach(function (n, i) {
      var m = /^h([1-6])$/.exec(n.tagName); if (!m) return; var e = stufen.indexOf(+m[1]) + 1; if (e > 2) return;
      var p = R.seiteVon(a, i + 1), si = seiten.indexOf(p); if (si < 0) return;
      if (n.parentNode && attr(n.parentNode, 'data-lw-randreiter') != null) return;
      u.push({ ebene: e, text: R.textVon(a, i + 1), blockId: 'q' + (i + 1), si: si, ab: 0 });
    });
    return { ab: seiten.map(function () { return 0; }), ueberschriften: u };
  };
  function rrWeg(src) {   // alle Rand-Reiter entfernen (von hinten)
    for (var g = 0; g < 2000; g++) {
      var a = Q().analysiere(src), q = 0;
      for (var i = a.el.length - 1; i >= 0 && !q; i--) if (attr(a.el[i], 'data-lw-randreiter') != null) q = i + 1;
      if (!q) return src; src = Q().entferne(a, q); if (istFehler(src)) return src;
    }
    return src;
  }
  R.randreiter = function (a, cfg, bauer) {   // cfg null = alle weg; sonst je Seite neu (ein Schritt)
    var da = R.randreiterVon(a) != null, src = rrWeg(a.src); if (istFehler(src)) return src;
    if (!cfg) { if (!da) return fehl('leer'); return R.stilBlockMit(Q().analysiere(src), 'randreiter', null); }
    var b = Q().analysiere(src), ix = R.randreiterIndex(b);
    if (!ix.ueberschriften.some(function (x) { return x.ebene === 1; })) return fehl('ziele');
    var k = R.papierLies(b), m = R.PAPIER[k] || R.PAPIER.A4, seiten = R.seiten(b), json = escA(JSON.stringify(cfg)), n = 0;
    for (var si = seiten.length - 1; si >= 0; si--) {
      var c = Q().analysiere(src), p = R.seiten(c)[si], quer = attr(knoten(c, p), 'data-lw-seite') === 'quer';
      var pf = quer ? { b: Math.max(m[0], m[1]), h: Math.min(m[0], m[1]) } : { b: m[0], h: m[1] };
      var html = bauer(ix, si, pf, cfg); if (!html) continue;
      html = String(html).replace(/^<div\b/, '<div data-lw-randreiter="' + json + '" aria-hidden="true"');
      src = Q().fuegeEin(c, p, html, 'ende'); if (istFehler(src)) return src; n++;
    }
    if (!n) return fehl('ziele');
    return R.stilBlockMit(Q().analysiere(src), 'randreiter', R.RR_CSS);
  };

  /* ---------- Block 14 (nacht-band): Zeichnungen aus der Vorführung behalten. Je Seite ein <svg data-lw-zeichnung> über der ganzen Seite
     (viewBox in mm, absolut, ohne Mausereignisse), Striche als <path>; Seite position:relative über den Block <style data-lw-stil="zeichnung">. ---------- */
  R.ZEICHNUNG_CSS = ':is(section,div,article).page:has(>svg[data-lw-zeichnung]){position:relative}svg[data-lw-zeichnung]{position:absolute;left:0;top:0;pointer-events:none;overflow:visible;z-index:5}';
  function zStrich(s) {   // nur wohlgeformte Striche
    if (!s || !/^#[0-9a-fA-F]{6}$/.test(s.farbe) || !(s.breite > 0 && s.breite <= 50) || !Array.isArray(s.punkte) || s.punkte.length < 2 || s.punkte.length % 2) return null;
    if (!s.punkte.every(function (v) { return typeof v === 'number' && isFinite(v) && Math.abs(v) < 5000; })) return null;
    var r = function (v) { return Math.round(v * 100) / 100; }, p = s.punkte, d = 'M' + r(p[0]) + ' ' + r(p[1]);
    for (var i = 2; i < p.length; i += 2) d += 'L' + r(p[i]) + ' ' + r(p[i + 1]);
    if (p.length === 2) d += 'l0 0.01';
    return '<path d="' + d + '" fill="none" stroke="' + s.farbe.toUpperCase() + '" stroke-width="' + r(s.breite) + '"' + (s.deck && s.deck < 1 ? ' stroke-opacity="' + r(s.deck) + '"' : '') + ' stroke-linecap="round" stroke-linejoin="round"/>';
  }
  R.zeichnungen = function (a, liste) {   // liste = [{ q (Seite), b, h (mm), striche: [{ farbe, breite (mm), deck, punkte: [x0,y0,…] in mm }] }]; ein Schritt
    var src = a.src, n = 0;
    (liste || []).slice().sort(function (x, y) { return y.q - x.q; }).forEach(function (z) {
      if (istFehler(src)) return; var b = Q().analysiere(src), p = knoten(b, z.q); if (!p || !istSeite(p)) return;
      var teile = (z.striche || []).map(zStrich).filter(Boolean); if (!teile.length || !(z.b > 0) || !(z.h > 0)) return;
      var svg = '<svg data-lw-zeichnung="" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + z.b + ' ' + z.h + '" style="width:' + z.b + 'mm;height:' + z.h + 'mm" aria-hidden="true">' + teile.join('') + '</svg>';
      src = Q().fuegeEin(b, z.q, svg, 'ende'); n++;
    });
    if (istFehler(src)) return src;
    if (!n) return fehl('leer');
    return R.stilBlockMit(Q().analysiere(src), 'zeichnung', R.ZEICHNUNG_CSS);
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
  /* nacht-band A4: umschaltbar in Einstellungen › «Original bearbeiten»; bleibt nach dem Neuladen (LW.ablage.wert('ho-vorschlaege'), je Person) */
  B.VORSCHLAG_WERTE = { fettTag: ['mehrheit', 'b', 'strong'], kursivTag: ['mehrheit', 'i', 'em'], markierung: [false, true], kommentar: ['attribut', 'html-kommentar'], master: ['stilregel', 'attribut', 'duplizieren'] };   // nacht-par-a: master liest 35p-a-master.js
  var VOR_KEY = 'ho-vorschlaege';
  B.setzeVorschlag = function (n, w, nichtSichern) {
    if (!B.VORSCHLAG_WERTE[n] || B.VORSCHLAG_WERTE[n].indexOf(w) < 0) return B.vorschlag;
    B.vorschlag[n] = w;
    if (!nichtSichern && LW.ablage && LW.ablage.wertSetzen) B.vorschlagGesichert = LW.ablage.wertSetzen(VOR_KEY, JSON.parse(JSON.stringify(B.vorschlag))).catch(function (e) { console.error('LW hoBand Vorschläge', e); toast('Die Einstellung liess sich nicht sichern.', 'fehler'); });
    return B.vorschlag;
  };
  B.vorschlaegeLaden = function () {
    if (!LW.ablage || !LW.ablage.wert) return Promise.resolve(B.vorschlag);
    return LW.ablage.wert(VOR_KEY).then(function (x) { if (x && typeof x === 'object') Object.keys(B.VORSCHLAG_WERTE).forEach(function (n) { if (Object.prototype.hasOwnProperty.call(x, n)) B.setzeVorschlag(n, x[n], true); }); return B.vorschlag; }, function () { return B.vorschlag; });
  };
  B.sel = null; B.mehr = []; B.zieh = false; B.pinsel = null; B.ablage = null; B.zoom = 1;

  var TEXTE = { keine: 'Zuerst Text in der Seite markieren oder ein Element anklicken.', zwischen: 'Die Schreibmarke steht zwischen Wörtern, nicht in einem Wort. Ein Wort anklicken (oder Text markieren, oder das ganze Element wählen); ein Format «für das nächste Getippte» kennt das Werkzeug nicht.', kopie: 'Diese Stelle zeigt das Skript mehrfach. Bitte das Original wählen.',
    skript: 'Dieser Text kommt vom Skript der Datei, nicht aus der HTML. Er lässt sich hier nicht ändern.', link: 'Diese Adresse ist nicht erlaubt (javascript:, data:, vbscript:).',
    folge: 'Die gewählten Elemente müssen direkt aufeinander folgen (gleiche Ebene).', gemischt: 'Die Auswahl ist teils Liste, teils nicht.', verbunden: 'Die Tabelle hat verbundene Zellen; Spalten gehen hier nicht.',
    letzte: 'Die letzte Zeile bzw. Spalte bleibt stehen.', rand: 'Weiter geht es nicht.', 'keine-gruppe': 'Das gewählte Element ist keine Gruppe.', einheit: 'Die Lage ist nicht in px angegeben.',
    schon: 'Gibt es schon.', art: 'Das geht bei diesem Element nicht.', bereich: 'Die Markierung lässt sich hier nicht umhüllen.', wahl: 'Zuerst ein Element in der Seite anklicken.',
    tabelle: 'Zuerst in eine Tabellenzelle klicken.', absatz: 'Ein neuer Absatz geht hier nicht: Der Text steht nicht in einem Absatz (p, h1–h6, li, dt, dd).',   // absatz: nacht-par-f (nacht/ablehnungen: tritt nicht mehr auf, teileLauf)
    seite: 'Die Datei hat keine Seiten (section/div mit Klasse «page»).', leer: 'Nichts gefunden.' };
  function hatKopf() { var a = O() && O().analyse(); return !!a && a.el.some(function (n) { return n.tagName === 'head'; }) && a.el.some(function (n) { return n.tagName === 'body'; }); }   // mac-cknoepfe
  function meldung(f) { if (f.fehler === 'aufbau' && !TEXTE.aufbau) return hatKopf() ? O().fehlerText(f) : TEXTE.kopf; return ((f.fehler === 'erz' || f.fehler === 'senkrecht' || f.fehler === 'gilt') && f.satz) || TEXTE[f.fehler] || O().fehlerText(f); }   // aufbau: mac-cknoepfe   // nacht-artb: erz = eigener Satz (Text vom Skript)
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  /* Schreibt eine neue Quelle als einen Schritt; Fehler als Hinweis */
  function schreibe(titel, neu, opt) {
    var mw = wahlVor; wahlVor = null;   // nacht-par-f (P1): Auswahl, mit der dieser Schritt rechnete
    if (neu && neu.fehler) { toast(meldung(neu)); return false; }
    if (typeof neu !== 'string') return false;
    if (neu === O().quelle()) { toast('Keine Änderung nötig.'); return false; }
    var gw = mw && Date.now() - mw.zeit < 5000 && mw.a === O().analyse() ? R.globalAuswahl(mw.a, mw.m) : null;
    var ok = O().aendere(titel, neu, opt);
    if (ok && gw) wahlNachLaden(gw);
    return ok;
  }
  /* nacht-par-f (P1): Nach einem Schritt lädt die Ansicht neu und die Textauswahl wäre weg (dann wirkte «tief» nach «hoch» aufs ganze Element).
     Die Auswahl wird über die Zeichen-Offsets im ganzen Dokument nachgeführt und, sobald die Ansicht bereit ist, im Rahmen wieder gesetzt. */
  var wahlVor = null, wahlNach = null, bearbNach = null;
  function merkeWahl(a, m) { wahlVor = m && m.q && m.i0 != null && !m.grund ? { a: a, m: m, zeit: Date.now() } : null; }
  function wahlNachLaden(gw) { var w = wahlNach = { gw: gw, zeit: Date.now() }; setTimeout(function () { if (wahlNach === w) sendeWahlNach(); }, 2500); }
  function sendeWahlNach() {
    var w = wahlNach; wahlNach = null;
    if (!w || !B.an()) return;
    var z = R.auswahlAusGlobal(O().analyse(), w.gw);
    if (z) O().sende({ art: 'textwahl', a: z.a, e: z.e });
  }
  B.wahlNachLaden = wahlNachLaden;   // für den Test
  B.schreibe = schreibe;
  function mitMarke(html) { return B.vorschlag.markierung ? String(html).replace(/^(\s*<[a-zA-Z][\w-]*)/, '$1 data-lw-band=""') : html; }
  B.mitMarke = mitMarke;   // nacht-band A4: für den Test

  /* ---------- Ziele: markierter Text, Blöcke, gewählte Objekte ---------- */
  function ganzesElement(a, q) {
    var tk = Q().textknoten(a, q).filter(function (t) { return t.s != null; });
    var alle = Q().textknoten(a, q); if (!tk.length || tk.length !== alle.length) return null;
    return { q: q, i0: 0, o0: 0, i1: alle.length - 1, o1: alle[alle.length - 1].wert.length, anzahl: alle.length, texte: alle.map(function (t) { return t.wert; }) };
  }
  /* Text: Markierung, sonst Wort an der Schreibmarke, sonst der ganze Text des gewählten Elements */
  /* nacht-ls107b: Text vom Skript, der an mehreren Stellen steht: der Dialog «Welche Stelle ändern?» (35d) fragt, danach läuft der Befehl an der gewählten Stelle (oder an allen). Nie raten. */
  function erzMitWahl(a, m, opt) {
    var ze = R.erzAuswahl(a, m, opt);
    if (ze && ze.mehrfach && O().stellenWahl) {
      return O().stellenWahl({ stellen: ze.mehrfach.stellen }).then(function (w) {
        if (!w) return { fehler: 'erz', satz: 'Abgebrochen. Es wurde nichts geändert.' };
        var wahl = Object.assign({}, opt && opt.wahl), o2 = Object.assign({}, opt); wahl[ze.mehrfach.nr] = w.alle ? 'alle' : w.i; o2.wahl = wahl;
        return erzMitWahl(a, m, o2);
      });
    }
    return Promise.resolve(ze);
  }
  function texte(erzOk) {   // erzOk (nacht-artb): der Befehl kann Text vom Skript (Zeichenkette mit HTML) formatieren; dann kommt { a, m, erz }
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      /* nacht-fettwort: Eine Schreibmarke zählt nur, wenn sie in dem Element steht, das gewählt ist. Wurde ein anderes (z. B. grösseres) Element gewählt
         (Klick auf den Rahmen/die Fläche, Elementwahl im Panel), ist die Schreibmarke ein Rest und das ganze Element gemeint. */
      var wq0 = O().wahl() && O().wahl().q;
      if (m && m.stelle && wq0 && m.q && wq0 !== m.q) m = null;
      if (m && m.q && m.grund === 'kopie') return { fehler: 'kopie' };
      if (m && m.q && m.i0 != null && !m.grund) {
        var f = R.pruefeAuswahl(a, m);
        if (f && erzOk && erzOk.stil && f.fehler === 'skript' && m.ganz && !m.stelle) return { a: a, stil: m.ganz };   // nacht-skriptfett: Markierung füllt den ganzen Text eines Elements vom Skript: Stilregel, Skript bleibt
        if (f) { return (erzOk && f.fehler === 'skript' ? erzMitWahl(a, m) : Promise.resolve(null)).then(function (ze) { return ze || f; }); }
        if (m.stelle) { var w = R.wort(a, m); if (!w.fehler) { merkeWahl(a, w); return { a: a, m: w }; } return w; }   // merkeWahl: nacht-par-f; nacht-fettwort: Schreibmarke zwischen Wörtern: nichts tun (nicht auf das ganze Element ausweichen)
        else { merkeWahl(a, m); return { a: a, m: m }; }
      }
      var wq = O().wahl() && O().wahl().q, g = wq && ganzesElement(a, wq);
      if (erzOk && erzOk.stil && O().wahl() && O().wahl().sel) return { a: a, stil: { sel: O().wahl().sel, tag: O().wahl().selTag } };   // nacht-skriptfett: gewählt ist ein Element, das das Skript erzeugt hat
      return g ? { a: a, m: g } : { fehler: wq ? 'skript' : 'keine' };
    });
  }
  function stelle(erzOk) {   // Schreibmarke/Markierung für Einsetzen; erzOk (nacht-ls107b): auch Text vom Skript, dann { a, erz }
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      if (!m || !m.q || m.i0 == null || m.grund) return { fehler: 'keine' };
      var f = R.pruefeAuswahl(a, m); if (!f) merkeWahl(a, m);
      if (f && erzOk && f.fehler === 'skript') return erzMitWahl(a, m, { punkt: true }).then(function (ze) { if (ze && ze.erz) return { a: a, erz: ze.erz }; return ze || f; });
      return f || { a: a, m: m };   // merkeWahl: nacht-par-f
    });
  }
  function bloecke(tags) {
    return O().holeAuswahl().then(function (m) {
      var a = O().analyse();
      if (B.mehr.length > 1) return { a: a, qs: B.mehr.slice() };
      if (m && m.q && m.i0 != null && !m.grund && !R.pruefeAuswahl(a, m)) { merkeWahl(a, m); return { a: a, qs: R.blockStellen(a, m, tags), m: m }; }   // merkeWahl: nacht-par-f
      var w = O().wahl();
      /* nacht-par-f (Punkt 5): Ist Text markiert, der nicht zu den Textknoten des gestempelten Elements gehört (Skript-Text, grund «leer»),
         wäre die Wahl nur der nächste gestempelte Vorfahre (z. B. main). Den nicht umbauen, sondern ehrlich ablehnen.
         Gilt nur, wenn die Wahl genau dieser Vorfahre ist, nicht ein anderes, selbst gewähltes Element. */
      var pf = m && m.q && m.i0 != null && !m.grund ? R.pruefeAuswahl(a, m) : null;   // «skript»: Textknoten der Seite passen nicht zur Quelle
      if (m && m.q && ((pf && pf.fehler === 'skript') || m.grund === 'leer') && (!w || w.q === m.q)) {
        if (m.blk) return { a: a, stilBlk: m.blk };   // nacht-ls107b: das Absatz-Element des Skript-Blocks
        /* nacht-cknoepfe2: Der Text kommt vom Skript, aber er steht direkt im gestempelten Element (m.eigen: kein Block dazwischen).
           Das Element selbst steht in der Quelle; eine Absatzvorlage gilt dann für dieses Element. */
        if (m.eigen === true) return { a: a, qs: [(tags && R.vonTag(a, m.q, tags)) || m.q], skriptText: true };
        return { fehler: 'skript' };
      }
      if (w && w.sel && (w.blk || w.sel)) return { a: a, stilBlk: w.blk || { sel: w.sel, tag: w.selTag } };   // nacht-ls107b: gewählt ist ein Element, das das Skript erzeugt hat
      if (w && w.q) return { a: a, qs: [(tags && R.vonTag(a, w.q, tags)) || w.q] };
      return { fehler: 'keine' };
    });
  }
  /* nacht-par-i: Anordnen-Befehle (Vordergrund, Ebene, drehen, spiegeln, sperren) wirken bei einem Ziel innerhalb einer Inline-SVG auf das äusserste svg */
  var svgModus = false;
  var svgWurzel = R.svgWurzel;
  function svgZiele(a, qs) { if (!svgModus) return qs; var aus = []; qs.forEach(function (q) { var r = svgWurzel(a, q); if (aus.indexOf(r) < 0) aus.push(r); }); return aus; }
  function objekte() {
    var a = O().analyse(), w = O().wahl();
    if (B.mehr.length) return Promise.resolve({ a: a, qs: svgZiele(a, B.mehr.slice()) });
    if (w && w.q) return Promise.resolve({ a: a, qs: svgZiele(a, [w.q]) });
    return Promise.resolve({ fehler: 'wahl' });
  }
  function hatZiel() { var w = O() && O().wahl(); return !!((B.sel && B.sel.q && !B.sel.grund) || (w && w.q) || B.mehr.length); }
  function hatWahl() { var w = O() && O().wahl(); return !!((w && w.q) || B.mehr.length); }
  function zielGrund() { return hatZiel() ? true : TEXTE.keine; }
  function wahlGrund() { return hatWahl() ? true : TEXTE.wahl; }
  /* Ablauf: Ziel holen -> rein -> schreiben */
  function mitText(titel, fn, opt, erzFn, stilFn) { return texte(erzFn ? { stil: !!stilFn } : false).then(function (z) { return z.fehler ? schreibe(titel, z) : z.stil ? schreibe(titel, stilFn(z.a, z.stil), opt) : z.erz ? schreibe(titel, erzFn(z.a, z.erz), opt) : schreibe(titel, fn(z.a, z.m), opt); }); }   // nacht-skriptfett: stilFn = ganzes Element vom Skript über eine Stilregel   // nacht-artb: erzFn für Text vom Skript
  function mitBloecken(titel, fn, tags, stilFn) { return bloecke(tags).then(function (z) { return z.fehler ? schreibe(titel, z) : z.stilBlk ? schreibe(titel, stilFn ? stilFn(z.a, z.stilBlk) : R.stilErzVirtuell(z.a, z.stilBlk, fn, titel), { ansicht: 'struktur' }) : schreibe(titel, fn(z.a, z.qs, z.m), { ansicht: 'struktur' }); }); }   // nacht-ls107b: stilBlk = Element, das das Skript erzeugt hat (Stilregel, Skript bleibt)
  function mitObjekten(titel, fn, opt) { return objekte().then(function (z) { return z.fehler ? schreibe(titel, z) : schreibe(titel, fn(z.a, z.qs), opt); }); }
  function einsetzen(titel, html, wo) {   // neues HTML nach dem gewählten Element (oder nach dem Block der Schreibmarke)
    var a = O().analyse(), w = O().wahl(), q = w && w.q;
    var ziel = q ? Promise.resolve(q) : O().holeAuswahl().then(function (m) { return m && m.q && !m.grund ? (R.vonTag(O().analyse(), m.q, R.BLOCK) || m.q) : 0; });
    return ziel.then(function (zq) {
      a = O().analyse();
      if (!zq) return schreibe(titel, { fehler: 'keine' });
      var p = K() && K().pruefeHtml ? K().pruefeHtml(html) : { ok: true };
      if (p && p.ok === false && !p.nurAktiv) { toast(p.fehler || 'Dieses HTML geht nicht.'); return false; }
      return (p && p.nurAktiv ? K().freigabe(p) : Promise.resolve(true)).then(function (ja) {   // Nr. 56 (Weg A): Rückfrage statt Ablehnung; Abbrechen fügt nichts ein
        if (!ja) return false;
        a = O().analyse();
        var r = K().setze(a, zq, mitMarke(html), wo || 'nach');
        if (r.fehler) return schreibe(titel, r);
        return O().aendere(titel, r.src, { waehle: r.stelle, umbruch: true });
      });
    });
  }
  B.einsetzen = einsetzen;
  B.stelle = stelle; // nacht-par-e

  /* ---------- Menüs ---------- */
  function menuBei(anker, eintraege, titel) {
    var r = anker && anker.getBoundingClientRect ? anker.getBoundingClientRect() : { left: 200, bottom: 200 };
    ui.menu(r.left, r.bottom + 6, eintraege, { titel: titel });
  }
  B.menuBei = menuBei; // nacht-par-e
  var FARBEN = [['#2C100E', 'Dunkelbraun'], ['#8B5E3C', 'Braun'], ['#C00000', 'Rot'], ['#E36C09', 'Orange'], ['#F2C200', 'Gelb'], ['#3A7D44', 'Grün'], ['#1F5FAD', 'Blau'], ['#6B3FA0', 'Violett'], ['#7F7F7F', 'Grau'], ['#FFFFFF', 'Weiss'], ['#000000', 'Schwarz']];
  function farbMenu(anker, titel, fn, ohne) {
    var e = FARBEN.map(function (f) { return { text: f[1] + ' ' + f[0], aktion: function () { fn(f[0]); } }; });
    e.push('trenner', { text: 'Eigene Farbe …', aktion: function () { ui.eingabe(titel, 'Farbe (#RRGGBB)', '#', 'Übernehmen').then(function (v) { if (v && /^#[0-9a-fA-F]{3,8}$/.test(v.trim())) fn(v.trim()); else if (v) toast('Bitte als #RRGGBB angeben.'); }); } });
    if (ohne) e.push('trenner', { text: ohne, aktion: function () { fn(null); } });
    menuBei(anker, e, titel);
  }
  function zeichenMenu(anker) {
    var Z = ['–', '—', '«', '»', '‹', '›', '„', '“', '…', '•', '·', '→', '←', '↑', '↓', '✓', '✗', '§', '©', '°', '±', '×', '÷', '≈', '≠', '≤', '≥', '€', ' ', '­'];
    menuBei(anker, Z.map(function (c) { return { text: c === ' ' ? 'Geschütztes Leerzeichen' : c === '­' ? 'Bedingter Trennstrich' : c, aktion: function () { stelle(true).then(function (z) { return z.fehler ? schreibe('Sonderzeichen', z) : z.erz ? schreibe('Sonderzeichen', R.setzeZeichenErz(z.a, z.erz, c), { ansicht: 'struktur' }) : schreibe('Sonderzeichen', R.setzeZeichen(z.a, z.m, c), { ansicht: 'struktur' }); }); } }; }), 'Sonderzeichen');
  }

  /* ---------- Befehle ---------- */
  var BEF = {};
  function def(id, aktiv, tun, mehr) { BEF[id] = { aktiv: aktiv, tun: tun }; if (mehr) Object.keys(mehr).forEach(function (k) { BEF[id][k] = mehr[k]; }); }
  B.def = def; B.BEF = BEF; // nacht-par: Erweiterungen in 35p-*.js tragen hier ihre Befehle ein
  function formatSel(art) { return B.sel && B.sel.formate ? B.sel.formate.split(',').some(function (t) { return R.INLINE[art].indexOf(t) >= 0; }) : false; }
  /* Zeichen */
  [['text.fett', 'fett', 'Fett'], ['text.kursiv', 'kursiv', 'Kursiv'], ['text.unterstrichen', 'unterstrichen', 'Unterstrichen'], ['text.durchgestrichen', 'durchgestrichen', 'Durchgestrichen'], ['text.tief', 'tief', 'Tiefgestellt'], ['text.hoch', 'hoch', 'Hochgestellt']].forEach(function (x) {
    def(x[0], zielGrund, function () {
      var wahl = x[1] === 'fett' ? B.vorschlag.fettTag : x[1] === 'kursiv' ? B.vorschlag.kursivTag : 'mehrheit';
      return mitText(x[2], function (a, m) { return R.formatiere(a, m, x[1], wahl); }, { ansicht: 'struktur' }, function (a, plan) { return R.formatiereErz(a, plan, x[1], wahl, x[2]); }, function (a, st) { return R.stilErz(a, st, x[1], x[2]); });   // nacht-artb: Text vom Skript; nacht-skriptfett: ganzes Element vom Skript
    }, { gedrueckt: function () { return formatSel(x[1]); } });
  });
  /* Textmarker: dieselben fünf Farben wie im Werkzeug (--mk-* in src/css/00-werte.css; Menü 14-band.js schickt die Namen). Eigene Farbe: '#…'. Ohne Angabe (Hauptklick):
     die zuletzt gewählte Farbe, sonst gelb (wie LW.markerFarbe im Werkzeug, 12-text.js). */
  var MARKERWERTE = { gelb: '#FFE066', gruen: '#A9E5A0', blau: '#A6D3F7', rosa: '#F8B3D1', orange: '#FFC078' }, markerLetzte = 'gelb';
  function markerFarbe(arg) {
    if (typeof arg === 'string' && /^#/.test(arg)) return arg;
    if (typeof arg === 'string' && Object.prototype.hasOwnProperty.call(MARKERWERTE, arg)) { markerLetzte = arg; return MARKERWERTE[arg]; }
    return MARKERWERTE[markerLetzte];
  }
  B.MARKERWERTE = MARKERWERTE;
  def('text.marker', zielGrund, function (arg) {
    var farbe = arg === 'keine' ? null : markerFarbe(arg);
    return mitText('Textmarker', function (a, m) { return arg === 'keine' ? R.stilText(a, m, 'background-color', null) : R.stilText(a, m, 'background-color', farbe); }, undefined, function (a, plan) {   // nacht-artb: Text vom Skript
      if (arg === 'keine') return { fehler: 'erz', satz: 'Den Textmarker entfernt das Werkzeug in Text, den das Skript der Datei erzeugt, nicht.' };
      var of = '<span style="background-color:' + farbe + '">';
      return R.huelleErz(a, plan, 'Der Textmarker', of, '</span>', { varianten: [[of, '</span>']] });
    });
  });
  def('text.farbe', zielGrund, function (arg) { return mitText('Schriftfarbe', function (a, m) { return R.stilText(a, m, 'color', arg === 'auto' || !arg ? null : arg); }); });
  BEF['vorlage.farbe'] = BEF['text.farbe'];
  def('text.schrift', zielGrund, function (arg) { return mitText('Schriftart', function (a, m) { return R.stilText(a, m, 'font-family', arg ? (/[\s,]/.test(arg) ? "'" + String(arg).replace(/'/g, '') + "'" : arg) : null); }); });
  def('text.groesse', zielGrund, function (arg) { var v = arg && typeof arg === 'object' ? arg.wert : arg; return mitText('Schriftgrösse', function (a, m) { return R.stilText(a, m, 'font-size', v ? (+v) + 'pt' : null); }); });
  BEF['vorlage.schrift'] = BEF['text.schrift']; BEF['vorlage.groesse'] = BEF['text.groesse'];
  def('text.grossklein', zielGrund, function (arg) { var art = arg === 'wechsel' ? 'umkehren' : arg || 'gross'; return mitText('Gross-/Kleinschreibung', function (a, m) { return R.grossKlein(a, m, art); }, { ansicht: 'struktur' }); });
  def('text.format-weg', zielGrund, function () { return mitText('Formatierung löschen', function (a, m) { return R.formatWeg(a, m); }, undefined, function (a, plan) { return R.formatWegErz(a, plan); }, function (a, st) { return R.stilErzWeg(a, st); }); });   // nacht-ls107b: Text vom Skript
  /* Füllfarbe: wie im Werkzeug (63h-fuellung-menue.js): Hauptklick ohne Angabe wendet die zuletzt gewählte Farbe an; gibt es noch keine, öffnet das Farbmenü.
     'keine', '' oder null nimmt die Füllung weg. */
  var fuellungLetzte = null;
  function fuellungMenue(anker) { farbMenu(anker, 'Füllfarbe (Absatz oder Element)', function (f) { B.fuehre('fuellung.setzen', f); }, 'Keine Füllung'); }
  def('fuellung.setzen', zielGrund, function (arg) {
    if (arg === undefined) { if (fuellungLetzte) arg = fuellungLetzte; else { fuellungMenue(document.activeElement); return false; } }
    var wert = arg === null || arg === 'keine' || arg === '' ? null : String(arg);
    return mitBloecken('Füllfarbe', function (a, qs) { return R.stile(a, qs, { 'background-color': wert }); }).then(function (ok) { if (ok && wert) fuellungLetzte = wert; return ok; });
  },
    { oeffne: function (anker) { fuellungMenue(anker); } });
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
  def('liste.punkt', zielGrund, function () { return mitBloecken('Aufzählung', function (a, qs) { return R.liste(a, qs, 'ul'); }, undefined, function (a, st) { return R.listeErz(a, st, 'ul'); }); });
  def('liste.nummer', zielGrund, function () { return mitBloecken('Nummerierung', function (a, qs) { return R.liste(a, qs, 'ol'); }, undefined, function (a, st) { return R.listeErz(a, st, 'ol'); }); });
  def('liste.einruecken', zielGrund, function () { return mitBloecken('Einzug vergrössern', function (a, qs) { return R.einzug(a, qs, 1); }); });
  def('liste.ausruecken', zielGrund, function () { return mitBloecken('Einzug verkleinern', function (a, qs) { return R.einzug(a, qs, -1); }); });
  def('absatz.seitenumbruch', zielGrund, function () { return mitBloecken('Seitenumbruch davor', function (a, qs) { return R.stilUm(a, qs.slice(0, 1), 'break-before', 'page'); }); });
  function blockGedrueckt(fn) { return function () { var z = zahlZiel(); return !!z && fn(z.a, z.q); }; }
  /* Word «Absätze nicht trennen» = Werkzeug «Nicht vom nächsten Absatz trennen» (keepNext, 10d-fluss.js) = CSS break-after:avoid */
  def('absatz.zusammenhalten', zielGrund, function () { return mitBloecken('Nicht vom nächsten Absatz trennen', function (a, qs) { return R.stilUm(a, qs, 'break-after', 'avoid'); }); },
    { gedrueckt: blockGedrueckt(function (a, q) { return R.stilWert(a, q, 'break-after') === 'avoid'; }) });
  /* Word «Zeilen nicht trennen» (keepLines; im Werkzeug nur in den Formatvorlagen) = CSS break-inside:avoid */
  def('absatz.zeilen-zusammenhalten', zielGrund, function () { return mitBloecken('Zeilen nicht trennen', function (a, qs) { return R.stilUm(a, qs, 'break-inside', 'avoid'); }); },
    { gedrueckt: blockGedrueckt(function (a, q) { return R.stilWert(a, q, 'break-inside') === 'avoid'; }) });
  def('absatz.abschnitt', zielGrund, function () { return mitBloecken('Abschnittsumbruch', function (a, qs) { return R.abschnitt(a, qs); }); },
    { gedrueckt: blockGedrueckt(function (a, q) { return R.attr(a, q, R.MARKER.abschnitt) != null; }) });
  def('sprache.silbentrennung', zielGrund, function () { return mitBloecken('Silbentrennung', function (a, qs) { return R.stilUm(a, qs, 'hyphens', 'auto'); }); });
  /* Einzug/Abstand (F5, Welle 1): 0 ist ein Wert und wird als «0cm»/«0pt» geschrieben (wie in Word «0 pt»). Die Angabe entfernt nur der eigene Weg: wert null
     (leeres Feld im Reiter Element, B.zahlEingabe). */
  def('vorlage.einzug', zielGrund, function (arg) { var f = arg && arg.feld === 'rechts' ? 'margin-right' : 'margin-left', w = arg ? arg.wert : 0; return mitBloecken('Einzug', function (a, qs) { var o = {}; o[f] = w === null ? null : (w || 0) / 10 + 'cm'; return R.stile(a, qs, o); }); });
  def('vorlage.abstand', zielGrund, function (arg) { var f = arg && arg.feld === 'danach' ? 'margin-bottom' : 'margin-top', w = arg ? arg.wert : 0; return mitBloecken('Abstand', function (a, qs) { var o = {}; o[f] = w === null ? null : (w || 0) + 'pt'; return R.stile(a, qs, o); }); });
  /* Formatvorlagen: Tags und Klassen der Datei (35j) */
  def('vorlage.setzen', zielGrund, function (id) {
    id = String(id || '');
    if (/^tag:/.test(id)) return mitBloecken('Formatvorlage', function (a, qs) { return R.umbenennen(a, qs, id.slice(4)); }, ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
    if (/^klasse:/.test(id)) return mitBloecken('Formatvorlage', function (a, qs) { return R.klasseSetzen(a, qs, id.slice(7), '.' + cssUnescape(id.slice(7))); });   // Welle 4 F2: kein Umschalten
    toast('Diese Formatvorlage gibt es in der Datei nicht.'); return false;
  });
  def('zeichenvorlage.setzen', zielGrund, function (id) {
    if (id === 'keine') return mitText('Zeichenvorlage', function (a, m) { return R.formatWeg(a, m); }, undefined, function (a, plan) {   // nacht-ls107b: Text vom Skript: <span class="…"> um genau diesen Text fällt weg, dazu die Hüllen von «Format löschen»
      var ein = plan.eintraege, html = ein.filter(function (x) { return x.k.html || (x.e && x.e.html); });
      if (!html.length) return a.src;
      var vs = FORMAT_WEG.map(function (t) { return ['<' + t + '>', '</' + t + '>']; });
      klassen().forEach(function (c) { vs.push(['<span class="' + c.id.replace(/^klasse:/, '') + '">', '</span>']); });
      return LW.hoErzeugt.huelleErz(a, html.map(function (x) { return { k: x.k, o0: x.o0, o1: x.o1, text: x.text }; }), '', '', { nurWeg: true, varianten: vs });
    });
    var k = cssUnescape(String(id || '').replace(/^klasse:/, ''));   // nacht/ablehnungen: jeder Klassenname (auch ä, Escapes wie \:), früher still «return false»
    if (!k || /\s/.test(k)) { toast(k ? 'Ein Klassenname ohne Leerzeichen: «' + k + '» wären mehrere Klassen.' : 'Diese Zeichenvorlage gibt es in der Datei nicht.'); return false; }
    return mitText('Zeichenvorlage', function (a, m) { return Q().umschliesse(a, m.q, m.i0, m.o0, m.i1, m.o1, 'span', { immer: true, attrs: { 'class': k } }); }, undefined, function (a, plan) {   // nacht-ls107b: Text vom Skript: <span class="k"> um den markierten Text in der Zeichenkette des Skripts
      var o = '<span class="' + k.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">';
      return R.huelleErz(a, plan, 'Zeichenvorlage', o, '</span>', { varianten: [[o, '</span>']] });
    });
  }, { menu: function () { return klassen().map(function (k) { return { text: k.name, aktion: function () { B.fuehre('zeichenvorlage.setzen', k.id); } }; }).concat(['trenner', { text: 'Keine (Format löschen)', aktion: function () { B.fuehre('zeichenvorlage.setzen', 'keine'); } }]); } });
  var cssUnescape = R.cssUnescape;
  function klassen() {
    var a = O() && O().analyse(), C = LW.hoCss; if (!a || !C) return [];
    var g = {}, aus = [];
    try { C.regeln(a).forEach(function (r) { var m = /^([a-z0-9]*)\.((?:[\w-]|[^\x00-\x7f]|\\[0-9a-fA-F]{1,6} ?|\\[^0-9a-fA-F\n])+)$/.exec(String(r.selektor).trim()); if (m && !g[m[2]] && aus.length < 30 && !r.media) { g[m[2]] = 1; aus.push({ id: 'klasse:' + m[2], name: '.' + cssUnescape(m[2]) + (m[1] ? ' (' + m[1] + ')' : ''), r: r }); } }); } catch (e) { /* keine Regeln */ }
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
  def('ausrichten.drehen90', wahlGrund, function (arg) { if (arg && typeof arg === 'object') arg = arg.richtung;   // F10 (Welle 1): das Band schickt { richtung: 'links' | 'rechts' } (14e-band-kontext.js:182)
    var art = arg === 'links' ? -90 : arg === 'h' || arg === 'v' || arg === 'null' ? arg : 90; return mitObjekten('Drehen', function (a, qs) { return R.drehen(a, qs, art); }); },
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
  def('tabelle.beschriftung', tabGrund, function () { return tabelle().then(function (z) { if (z.fehler) return schreibe('Beschriftung', z); return ui.eingabe('Tabelle beschriften', 'Beschriftung', 'Tabelle ' + (z.a.el.filter(function (n, i) { return n.tagName === 'caption' || R.attr(z.a, i + 1, 'data-lw-tabellenbeschriftung') != null; }).length + 1), 'Einfügen').then(function (v) { return v ? schreibe('Beschriftung', R.beschriftung(z.a, z.t, v), { umbruch: true }) : false; }); }); });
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
    if (arg === 'nachschlagen') return B.fuehre('nachschlagen.einfuegen');   // nacht-band Block 5
    if (arg === 'bausteine') return B.fuehre('bausteine.zeigen');   // nacht-band Block 6
    if (arg === 'schaubilder') return B.fuehre('schaubild.einfuegen');   // nacht-band Block 11
    if (arg === 'felder') return B.fuehre('felder.zeigen');   // nacht-par-e
    if (arg === 'diagramme') return B.fuehre('diagramm.einfuegen');
    if (arg === 'piktogramme') return B.fuehre('material.zeigen', 'piktogramme');   // nacht-band Block 10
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
    return texte({ stil: false }).then(function (z) {   // nacht-ls107b: Text vom Skript mit HTML-Hülle <a href>
      if (z.fehler) return schreibe(titel, z);
      var ziele = R.ziele(z.a).slice(0, 40);
      var alt = z.m && !z.erz ? R.linkVon(z.a, z.m) || '' : '';
      function setze(href) {
        if (z.erz) {
          if (!R.urlGut(href)) return schreibe(titel, fehl('link'));
          var of = '<a href="' + String(href).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '">';
          return schreibe(titel, R.huelleErz(z.a, z.erz, titel === 'Verweis' ? 'Der Verweis' : 'Der Link', of, '</a>', { varianten: [[of, '</a>']], namen: ['a'] }));
        }
        return schreibe(titel, R.link(z.a, z.m, href));
      }
      if (nurIntern) {
        /* abc-C1 2b-1: Überschriften (h1–h4) ohne id sind auch Ziele; die id wird im selben Schritt gesetzt (wie Verzeichnis und Sprungkarten, 35p-h-rest.js H.mitIds). Nicht bei Text vom Skript: dort verschieben die Stellen. */
        var HR = B.restH, neue = !z.erz && HR ? HR.verzeichnisZiele(z.a, 'inhalt').filter(function (q) { return R.attr(z.a, q, 'id') == null; }).slice(0, 40) : [];
        if (!ziele.length && !neue.length) { toast('Die Datei hat keine Sprungziele (Elemente mit id) und keine Überschrift, die eines werden könnte.'); return false; }
        function setzeNeu(q) { var r = HR.mitIds(z.a, [q]); return schreibe(titel, R.link(Q().analysiere(r.src), z.m, '#' + r.neu[0].id)); }
        var eint = ziele.map(function (x) { return { text: '#' + x.id + (x.text ? ' · ' + x.text : ''), aktion: function () { ok(setze('#' + x.id)); } }; }), ok;
        neue.forEach(function (q) { var t = Q().textknoten(z.a, q).map(function (t) { return t.wert; }).join('').replace(/\s+/g, ' ').trim().slice(0, 60); eint.push({ text: 'Überschrift · ' + t + ' (id wird gesetzt)', aktion: function () { ok(setzeNeu(q)); } }); });
        return new Promise(function (f) { ok = f; menuBei(document.activeElement, eint, 'Sprungziel wählen'); });
      }
      return ui.eingabe(titel, 'Adresse (https://… oder #ziel)', alt || 'https://', 'Verknüpfen').then(function (v) { return v ? setze(v.trim()) : false; });
    });
  }
  def('link.einfuegen', zielGrund, function () { return linkDialog('Link', false); }, { menu: function () { return [{ text: 'Link …', aktion: function () { linkDialog('Link', false); } }, { text: 'Verweis auf Sprungziel …', aktion: function () { linkDialog('Verweis', true); } }, 'trenner', { text: 'Link entfernen', aktion: function () { B.fuehre('link.entfernen'); } }]; } });
  def('link.entfernen', zielGrund, function () { return mitText('Link entfernen', R.linkWeg, undefined, function (a, plan) { return R.linkWegErz(a, plan); }); });   // nacht-ls107b
  def('verweis.einfuegen', zielGrund, function () { return linkDialog('Verweis', true); });
  /* Sprungknopf (F7, Welle 1): eigener Befehl, kein Link-Alias. arg { ziel: 'naechste' | 'vorherige' | 'erste' | 'letzte' | '#id' | 'id', text }. Ohne arg: Menü der Ziele, dann die Beschriftung. */
  var KNOPF_REL = [['naechste', 'Weiter (nächste Seite)', 'Weiter'], ['vorherige', 'Zurück (vorherige Seite)', 'Zurück'], ['erste', 'Zum Anfang (erste Seite)', 'Zum Anfang'], ['letzte', 'Zum Schluss (letzte Seite)', 'Zum Schluss']];
  function knopfZiel(a, ziel) {   // -> { id, text } | { grund }
    var rel = KNOPF_REL.filter(function (k) { return k[0] === ziel; })[0];
    if (rel) {
      var seiten = R.seiten(a), w = O().wahl(), cur = w && w.q ? R.seiteVon(a, w.q) : 0, i = seiten.indexOf(cur);
      if (i < 0) return { grund: 'Zuerst etwas auf der Seite anklicken, auf der der Knopf stehen soll.' };
      var j = ziel === 'naechste' ? i + 1 : ziel === 'vorherige' ? i - 1 : ziel === 'erste' ? 0 : seiten.length - 1;
      if (j < 0 || j >= seiten.length || j === i) return { grund: 'Dort gibt es keine ' + (ziel === 'naechste' ? 'nächste' : ziel === 'vorherige' ? 'vorherige' : 'andere') + ' Seite.' };
      var id = R.attr(a, seiten[j], 'id');
      return id ? { id: id, text: rel[2] } : { grund: 'Die Zielseite hat keine id; ohne id lässt sie sich nicht verlinken. Der Knopf zielt auf ein Element mit id.' };
    }
    var id2 = String(ziel || '').replace(/^#/, '');
    return R.ziele(a).some(function (z) { return z.id === id2; }) ? { id: id2, text: '' } : { grund: 'Das Sprungziel «#' + id2 + '» gibt es in der Datei nicht (gebraucht wird ein Element mit id).' };
  }
  def('sprungknopf.einfuegen', zielGrund, function (arg) {
    var a = O().analyse();
    function setze(id, text) { return einsetzen('Sprungknopf', R.sprungknopf('#' + id, text), 'nach'); }
    if (arg && typeof arg === 'object' && arg.ziel) {
      var z = knopfZiel(a, arg.ziel); if (z.grund) { toast(z.grund); return false; }
      var t = String(arg.text || '').trim() || z.text || 'Weiter';
      return setze(z.id, t);
    }
    var ziele = R.ziele(a).slice(0, 40), eintraege = [];
    KNOPF_REL.forEach(function (k) { var z = knopfZiel(a, k[0]); if (!z.grund) eintraege.push({ text: k[1], aktion: function () { frage(z.id, z.text); } }); });
    ziele.forEach(function (x) { eintraege.push({ text: '#' + x.id + (x.text ? ' · ' + x.text.slice(0, 40) : ''), aktion: function () { frage(x.id, 'Weiter'); } }); });
    if (!eintraege.length) { toast('Die Datei hat keine Sprungziele (Elemente mit id). Der Knopf braucht eines.'); return false; }
    var fertig = null; function frage(id, vorgabe) { ui.eingabe('Sprungknopf', 'Beschriftung des Knopfes', vorgabe, 'Einfügen').then(function (v) { fertig(v && v.trim() ? setze(id, v.trim()) : false); }); }
    return new Promise(function (ok) { fertig = ok; menuBei(document.activeElement, eintraege, 'Sprungziel wählen'); });
  });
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
  /* mac-cknoepfe: Einpassen = Seitenbreite (wie Word). Der Rahmen ist sandboxed (contentDocument = null), darum kam vorher immer 100 % heraus; die Breite meldet die Brücke («bereit»). */
  def('zoom.einpassen', function () { return O().inhaltBreite && O().inhaltBreite() > 0 ? true : 'Die Breite der Seite ist noch nicht bekannt (die Ansicht lädt noch).'; }, function () {
    var h = O().huelle(), b = h && h.querySelector('.lw-ho-buehne'), f = h && h.querySelector('.lw-ho-buehne iframe'); if (!b || !f) return false;
    var z = R.einpassZoom(b.clientWidth, O().inhaltBreite()); if (!z) { toast('Die Breite der Seite ist nicht bekannt.'); return false; }
    return zoom(z, 'Auf die Breite eingepasst: Zoom ');
  });
  function zoom(z, text) { var h = O().huelle(), f = h && h.querySelector('.lw-ho-buehne iframe'); if (!f) return false; B.zoom = z; f.style.zoom = z === 1 ? '' : String(Math.round(z * 100) / 100); toast((text || 'Zoom ') + Math.round(z * 100) + ' %'); return true; }   // text: mac-cknoepfe
  def('zaehlen.zeigen', function () { return true; }, function () {
    var a = O().analyse(), t = [];
    (function lauf(n) { (n.childNodes || []).forEach(function (k) { if (k.nodeName === '#text') t.push(k.value); else if (k.tagName && !/^(script|style|template|head)$/.test(k.tagName)) lauf(k); }); })(a.doc);
    var s = t.join(' ').replace(/\s+/g, ' ').trim();
    toast('Wörter: ' + (s ? s.split(' ').length : 0) + ' · Zeichen: ' + s.length + ' (aus der HTML, ohne Skripttext)', 'hinweis'); return true;
  });
  /* F8 (Welle 1): «Verlauf» (Tipp «Schritte-Verlauf öffnen», 14c) öffnet das Verlaufs-Panel (bereich:verlauf-liste, weiter unten) statt eines Toasts */
  def('verlauf.zeigen', function () { return BEF['bereich:verlauf-liste'].aktiv(); }, function () { return BEF['bereich:verlauf-liste'].tun(); });
  def('bearbeiten.rueckgaengig', function () { var v = O().verlaufStand(); return v && v.rueck ? true : 'Nichts rückgängig zu machen.'; }, function () { O().rueckgaengig(); return true; });
  def('bearbeiten.wiederholen', function () { var v = O().verlaufStand(); return v && v.vor ? true : 'Nichts zu wiederholen.'; }, function () { O().wiederholen(); return true; });
  def('muster.ansicht', seitenGrund, function () {
    var a = O().analyse(), p = R.seiten(a)[0]; O().waehle(p);
    toast('Musteransicht (Vorschlag): die erste Seite ist gewählt. Ihre Stilregeln rechts unter «Stil» gelten für alle Seiten mit derselben Klasse.', 'hinweis'); return true;
  });

  /* ---------- Weitere Kennungen (Aliasse auf Gebautes und kleine Ergänzungen) ---------- */
  function alias(id, ziel, arg) { BEF[id] = { aktiv: function () { return BEF[ziel].aktiv(); }, tun: function (a) { return BEF[ziel].tun(arg !== undefined ? arg : a); }, gedrueckt: BEF[ziel].gedrueckt }; }
  alias('text.marker-weg', 'text.marker', 'keine');
  alias('absatz.rahmen-oben', 'absatz.rahmen-unten', 'oben'); alias('absatz.rahmen-beide', 'absatz.rahmen-unten', 'beide'); alias('absatz.rahmen-kein', 'absatz.rahmen-unten', 'kein');
  def('text.ausrichtung', zielGrund, function (arg) { var x = { links: 'left', mitte: 'center', rechts: 'right', block: 'justify', left: 'left', center: 'center', right: 'right', justify: 'justify' }[arg] || 'left'; return mitBloecken('Ausrichten', function (a, qs) { return R.stilUm(a, qs, 'text-align', x); }); });
  ['links', 'mitte', 'rechts'].forEach(function (k) { alias('ausrichten.' + k, 'ausrichten.zeigen', k); });
  alias('ausrichten.spiegeln-h', 'ausrichten.drehen90', 'h'); alias('ausrichten.spiegeln-v', 'ausrichten.drehen90', 'v'); alias('ausrichten.drehung-null', 'ausrichten.drehen90', 'null'); alias('bild.drehen', 'ausrichten.drehen90');   // Argument { richtung } wird durchgereicht (F10); ohne Angabe 90° rechts
  alias('objekt.kopieren', 'bearbeiten.kopieren'); alias('objekt.ausschneiden', 'bearbeiten.ausschneiden'); alias('objekt.einfuegen', 'bearbeiten.einfuegen'); alias('objekt.einfuegen-original', 'bearbeiten.einfuegen');
  alias('kasten.kopieren', 'bearbeiten.kopieren'); alias('kasten.ausschneiden', 'bearbeiten.ausschneiden'); alias('kasten.einfuegen-kopie', 'objekt.duplizieren'); alias('kasten.einfuegen', 'textrahmen.neu');
  alias('lp.baustein.hoch', 'objekt.hoch'); alias('lp.baustein.runter', 'objekt.runter'); alias('lp.baustein.duplizieren', 'objekt.duplizieren'); alias('lp.baustein.loeschen', 'objekt.loeschen');
  alias('tabelle.zeile-loeschen', 'tabelle.zeile-weg'); alias('tabelle.spalte-loeschen', 'tabelle.spalte-weg');
  alias('symbol.einfuegen', 'sonderzeichen.zeigen'); alias('symbole.zeigen', 'sonderzeichen.zeigen');
  alias('maus:verschieben', 'objekt.frei'); alias('band:feld:schrift', 'text.schrift'); alias('band:feld:groesse', 'text.groesse'); alias('band:menu:grossklein-5', 'text.grossklein');
  alias('band:katalog:formatvorlagen', 'vorlage.setzen'); alias('panel:ausrichtung-segment', 'text.ausrichtung');
  ['einzug-links', 'einzug-rechts', 'abstand-davor', 'abstand-danach'].forEach(function (z) { BEF['band:zahl:' + z] = { aktiv: zielGrund, tun: function (v) { var x = B.zahl({ zahl: z }); return x.grund ? false : (x.schreibe(+v || 0), true); } }; });
  function seitenOp(id, ziel, titel) { def(id, function () { var a = O().analyse(), w = O().wahl(); return w && w.q && R.seiteVon(a, w.q) ? true : 'Zuerst etwas auf der Seite anklicken.'; }, function () { var a = O().analyse(), p = R.seiteVon(a, O().wahl().q); return schreibe(titel, ziel(a, p), { umbruch: true }); }); }
  seitenOp('seite.loeschen', function (a, p) { return R.loeschen(a, [p]); }, 'Seite löschen');
  seitenOp('seite.hoch', function (a, p) { return R.schieben(a, p, 'hoch'); }, 'Seite nach oben');
  seitenOp('seite.runter', function (a, p) { return R.schieben(a, p, 'runter'); }, 'Seite nach unten');
  def('seite.ueberlauf', function () { return O().ueberlauf ? true : 'Umbruch fehlt.'; }, function () { O().ueberlauf(); return true; });
  def('dokument.speichern', function () { return true; }, function () { return O().speichern(); });
  def('tabelle.loeschen', tabGrund, function () { return tabelle().then(function (z) { return z.fehler ? schreibe('Tabelle löschen', z) : schreibe('Tabelle löschen', R.loeschen(z.a, [z.t.tabelle]), { umbruch: true }); }); });
  function bildQ() { var a = O().analyse(), w = O().wahl(); return w && w.q && a.el[w.q - 1].tagName === 'img' ? w.q : 0; }
  def('bild.alttext', function () { return bildQ() ? true : 'Zuerst ein Bild anklicken.'; }, function () {
    var a = O().analyse(), q = bildQ();
    return ui.eingabe('Alternativtext', 'Beschreibung des Bildes', R.attr(a, q, 'alt') || '', 'Übernehmen').then(function (v) { return v == null ? false : schreibe('Alternativtext', R.attrs(O().analyse(), [q], 'alt', v)); });
  });
  alias('bild.alt', 'bild.alttext'); alias('panel:objekt-alt', 'bild.alttext');
  def('bild.einfuegen', function () { return K() && K().bildWaehlen ? zielGrund() : 'Einfügen (35k) fehlt.'; }, function () { K().bildWaehlen('nach'); return true; });
  alias('bild.werkzeug', 'bild.einfuegen');
  def('lp.baustein.einfuegen', function () { return K() && K().htmlDialog ? zielGrund() : 'Einfügen (35k) fehlt.'; }, function () { K().htmlDialog('nach'); return true; });
  [['plus', 1], ['minus', -1]].forEach(function (x) { def('text.groesse-' + x[0], zielGrund, function () { var g = B.sel && B.sel.groesse ? +B.sel.groesse : 11; return BEF['text.groesse'].tun(Math.max(6, Math.round(g + x[1]))); }); });
  def('sprache.trennen', zielGrund, function () { return BEF['sprache.silbentrennung'].tun(); });
  def('sprache.pruefsprache', zielGrund, function () { return ui.eingabe('Sprache', 'Sprachcode (z. B. de-CH, fr, en)', 'de-CH', 'Setzen').then(function (v) { if (!v) return false; if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(v.trim())) { toast('Bitte einen Sprachcode wie de-CH angeben.'); return false; } var lg = v.trim(); return texte({}).then(function (z) { if (z && z.erz) { var o = '<span lang="' + lg + '">'; return schreibe('Sprache', R.huelleErz(z.a, z.erz, 'Sprache', o, '</span>', { varianten: [[o, '</span>']] })); } return mitBloecken('Sprache', function (a, qs) { return R.attrs(a, qs, 'lang', lg); }); }); }); });   // nacht-ls107b: Text vom Skript: <span lang> um den Text in der Zeichenkette
  def('vorlage.abweichungen-loeschen', zielGrund, function () { return mitBloecken('Direkte Formatierung am Absatz löschen', function (a, qs) { return R.attrs(a, qs, 'style', null); }); });
  def('objekt.alles-waehlen', function () { return hatWahl() ? true : TEXTE.wahl; }, function () { var a = O().analyse(); B.mehr = R.geschwister(a, O().wahl().q); toast(B.mehr.length + ' Elemente auf dieser Ebene gewählt (für Gruppieren, Löschen, Ausrichten …).'); auf(); return true; });

  /* ---------- Druckregel, Ebenen, Fassung, Animation, Übergang, Tabstopps, Umfluss (Reviewer-Liste und Davids vier Punkte) ---------- */
  /* Stilblock im head verschiebt die Nummern der Elemente danach um 1: Wahl mitnehmen */
  function wahlNachStil(a, art, neu) {   // opt für schreibe: Wahl auf dasselbe Element, auch wenn ein neuer Stilblock die Nummern verschiebt
    var w = O().wahl(); if (!w || !w.q || typeof neu !== 'string') return undefined;
    var st = R.wahlNachStil(a, art, neu, w.q); return st == null ? undefined : { waehle: st };
  }
  B.wahlNachStil = wahlNachStil;
  function mitObjektenStil(titel, art, fn) { return objekte().then(function (z) { if (z.fehler) return schreibe(titel, z); var neu = fn(z.a, z.qs), w = O().wahl(); var plus = !R.istFehler(neu) && !R.hatStil(z.a, art) && typeof neu === 'string' && neu.indexOf('data-lw-stil="' + art + '"') >= 0 ? 1 : 0; var st; if (plus && w && w.q) { try { st = Q().analysiere(neu).el[w.q + plus - 1].sourceCodeLocation.startOffset; } catch (e) { st = null; } } return schreibe(titel, neu, st != null ? { waehle: st } : undefined); }); }
  def('objekt.nicht-drucken', wahlGrund, function () { return mitObjektenStil('Nicht drucken', 'druck', function (a, qs) { var alle = qs.every(function (q) { return R.attr(a, q, R.MARKER.nichtDrucken) != null; }); return R.attrsMitStil(a, qs, R.MARKER.nichtDrucken, alle ? null : '', 'druck'); }); },
    { gedrueckt: function () { var a = O().analyse(), w = O().wahl(); return !!(w && w.q && R.attr(a, w.q, R.MARKER.nichtDrucken) != null); } });
  function hatEbenen() { return R.ebenenNamen(O().analyse()).length ? true : 'Die Datei hat noch keine Ebenen (data-lw-ebene). «Neue Ebene» legt eine an.'; }
  function ebeneWaehlen(titel, fn) { var a = O().analyse(); menuBei(document.activeElement, R.ebenenNamen(a).map(function (n) { return { text: n + ' (' + R.inEbene(a, n).length + ')', aktion: function () { fn(n); } }; }), titel); return true; }
  function ebeneAlle(titel, name, fn) { var a = O().analyse(), neu = fn(a, R.inEbene(a, name)), o = wahlNachStil(a, 'druck', neu) || {}; o.ansicht = 'struktur'; return schreibe(titel, neu, o); }
  def('ebene.neu', wahlGrund, function () { return ui.eingabe('Neue Ebene', 'Name der Ebene (gilt für das gewählte Element)', 'Ebene ' + (R.ebenenNamen(O().analyse()).length + 1), 'Anlegen').then(function (v) { if (!v || !v.trim()) return false; return mitObjekten('Neue Ebene', function (a, qs) { return R.attrs(a, qs, R.MARKER.ebene, v.trim()); }); }); });
  def('ebene.auswahl-hierher', function () { var h = hatEbenen(); return h === true ? wahlGrund() : h; }, function () { return ebeneWaehlen('Auswahl auf Ebene', function (n) { mitObjekten('Auf Ebene ' + n, function (a, qs) { return R.attrs(a, qs, R.MARKER.ebene, n); }); }); });
  def('ebene.umbenennen', hatEbenen, function () { return ebeneWaehlen('Ebene umbenennen', function (n) { ui.eingabe('Ebene umbenennen', 'Neuer Name', n, 'Umbenennen').then(function (v) { if (v && v.trim() && v.trim() !== n) ebeneAlle('Ebene umbenennen', n, function (a, qs) { return R.attrs(a, qs, R.MARKER.ebene, v.trim()); }); }); }); });
  def('ebene.hoch', hatEbenen, function () { return ebeneWaehlen('Ebene nach vorn', function (n) { ebeneAlle('Ebene nach vorn', n, function (a, qs) { return R.ebene(a, qs, 'vor'); }); }); });
  def('ebene.runter', hatEbenen, function () { return ebeneWaehlen('Ebene nach hinten', function (n) { ebeneAlle('Ebene nach hinten', n, function (a, qs) { return R.ebene(a, qs, 'zurueck'); }); }); });
  def('ebene.sperren', hatEbenen, function () { return ebeneWaehlen('Ebene sperren/entsperren', function (n) { ebeneAlle('Ebene sperren', n, function (a, qs) { var alle = qs.every(function (q) { return R.attr(a, q, R.MARKER.gesperrt) != null; }); return R.attrs(a, qs, R.MARKER.gesperrt, alle ? null : ''); }); }); });
  def('ebene.druck', hatEbenen, function () { return ebeneWaehlen('Ebene drucken ein/aus', function (n) { ebeneAlle('Ebene nicht drucken', n, function (a, qs) { var alle = qs.every(function (q) { return R.attr(a, q, R.MARKER.nichtDrucken) != null; }); return R.attrsMitStil(a, qs, R.MARKER.nichtDrucken, alle ? null : '', 'druck'); }); }); });
  def('objekt.entsperren', wahlGrund, function () { return mitObjekten('Entsperren', function (a, qs) { return R.attrs(a, qs, R.MARKER.gesperrt, null); }); });
  def('objekt.alle-entsperren', function () { return R.mitMarker(O().analyse(), R.MARKER.gesperrt).length ? true : 'Nichts gesperrt (data-lw-gesperrt).'; }, function () { var a = O().analyse(); return schreibe('Alle entsperren', R.attrs(a, R.mitMarker(a, R.MARKER.gesperrt), R.MARKER.gesperrt, null)); });
  [['lehr', 'lehrperson', 'Nur Lehrperson'], ['lern', 'lernende', 'Nur Lernende'], ['alle', null, 'Für alle']].forEach(function (x) {
    def('objekt.fassung-' + x[0], wahlGrund, function () { return mitObjekten('Fassung: ' + x[2], function (a, qs) { return R.attrs(a, qs, R.MARKER.fassung, x[1]); }); },
      { gedrueckt: function () { var a = O().analyse(), w = O().wahl(); return !!(w && w.q && R.attr(a, w.q, R.MARKER.fassung) === x[1]); } });
  });
  def('fassung.seite', function () { var a = O().analyse(), w = O().wahl(); return w && w.q && R.seiteVon(a, w.q) ? true : 'Zuerst etwas auf der Seite anklicken.'; }, function () {
    menuBei(document.activeElement, [['lehrperson', 'Seite nur Lehrperson'], ['lernende', 'Seite nur Lernende'], [null, 'Seite für alle']].map(function (x) { return { text: x[1], aktion: function () { var a = O().analyse(); schreibe('Fassung der Seite', R.attrs(a, [R.seiteVon(a, O().wahl().q)], R.MARKER.fassung, x[0])); } }; }), 'Fassung der Seite'); return true; });
  R.ANIMATIONEN.concat(R.AUSGANG).forEach(function (n) {
    def('animation.effekt.' + n, wahlGrund, function () { return mitObjektenStil('Animation: ' + n, 'animation', function (a, qs) { return R.attrsMitStil(a, qs, 'data-lw-animation', n, 'animation'); }); },
      { gedrueckt: function () { var a = O().analyse(), w = O().wahl(); return !!(w && w.q && R.attr(a, w.q, 'data-lw-animation') === n); } });
  });
  def('animation.entfernen', function () { var a = O().analyse(), w = O().wahl(); return w && w.q && R.attr(a, w.q, 'data-lw-animation') != null ? true : 'Das gewählte Element hat keine Animation.'; }, function () { return mitObjekten('Animation entfernen', function (a, qs) { return R.attrs(a, qs, 'data-lw-animation', null); }); });
  def('animation.start-wahl', function () { var a = O().analyse(), w = O().wahl(); return w && w.q && R.attr(a, w.q, 'data-lw-animation') != null ? true : 'Zuerst eine Animation setzen.'; }, function () {
    menuBei(document.activeElement, [[null, 'Beim Laden'], ['0.5s', '0,5 s danach'], ['1s', '1 s danach'], ['2s', '2 s danach']].map(function (x) { return { text: x[1], aktion: function () { mitObjekten('Animation: Start', function (a, qs) { return R.stilUm(a, qs, 'animation-delay', x[0]); }); } }; }), 'Start'); return true; });
  var UEBERGAENGE = { keiner: null, ueberblenden: 'ueberblenden', schieben: 'schieben', wischen: 'wischen', aufdecken: 'aufdecken', teilen: 'teilen', zoomen: 'zoomen', schwarzblende: 'schwarzblende' };
  function seiteGrund() { var a = O().analyse(), w = O().wahl(); return w && w.q && R.seiteVon(a, w.q) ? true : 'Zuerst etwas auf der Seite anklicken.'; }
  function seiteMarker(titel, name, wert) { var a = O().analyse(); return schreibe(titel, R.attrs(a, [R.seiteVon(a, O().wahl().q)], name, wert)); }
  Object.keys(UEBERGAENGE).forEach(function (k) { def('uebergang.art.' + k, seiteGrund, function () { return seiteMarker('Übergang', 'data-lw-uebergang', UEBERGAENGE[k]); }); });
  def('uebergang.richtung', seiteGrund, function () { menuBei(document.activeElement, ['links', 'rechts', 'oben', 'unten'].map(function (r) { return { text: r, aktion: function () { seiteMarker('Übergang: Richtung', 'data-lw-uebergang-richtung', r); } }; }), 'Richtung'); return true; });
  def('uebergang.dauer', seiteGrund, function () { return ui.eingabe('Übergang', 'Dauer in Sekunden', '0.5', 'Setzen').then(function (v) { if (!v) return false; if (!/^\d+(\.\d+)?$/.test(v.trim())) { toast('Bitte eine Zahl wie 0.5 angeben.'); return false; } return seiteMarker('Übergang: Dauer', 'data-lw-uebergang-dauer', v.trim() + 's'); }); });
  def('uebergang.auto-an', seiteGrund, function () { return ui.eingabe('Übergang', 'Automatisch weiter nach Sekunden (leer = aus)', '', 'Setzen').then(function (v) { if (v === null || v === undefined) return false; v = String(v).trim(); if (v && !/^\d+(\.\d+)?$/.test(v)) { toast('Bitte eine Zahl angeben.'); return false; } return seiteMarker('Übergang: automatisch', 'data-lw-uebergang-auto', v ? v + 's' : null); }); });
  def('uebergang.alle', seiteGrund, function () { var a = O().analyse(), p = R.seiteVon(a, O().wahl().q), w = R.attr(a, p, 'data-lw-uebergang'); return schreibe('Übergang für alle Seiten', R.attrs(a, R.seiten(a), 'data-lw-uebergang', w)); });
  def('umfluss.keiner', wahlGrund, function () { return mitObjekten('Kein Umfluss', function (a, qs) { return R.stile(a, qs, { 'float': null, clear: null }); }); });
  def('umfluss.rechteck', wahlGrund, function (arg) { var r = arg === 'rechts' ? 'right' : 'left'; return mitObjekten('Umfluss Rechteck', function (a, qs) { return R.stile(a, qs, { 'float': r, margin: r === 'left' ? '0 1em .5em 0' : '0 0 .5em 1em' }); }); },
    { menu: function () { return [['links', 'Links, Text fliesst rechts'], ['rechts', 'Rechts, Text fliesst links']].map(function (x) { return { text: x[1], aktion: function () { B.fuehre('umfluss.rechteck', x[0]); } }; }); } });
  def('umfluss.oben-unten', wahlGrund, function () { return mitObjekten('Umfluss oben und unten', function (a, qs) { return R.stile(a, qs, { 'float': null, clear: 'both' }); }); });
  def('umfluss.abstand', wahlGrund, function () { return ui.eingabe('Umfluss', 'Abstand zum Text in pt', '8', 'Setzen').then(function (v) { if (!v || !/^\d+(\.\d+)?$/.test(v.trim())) return false; return mitObjekten('Umfluss: Abstand', function (a, qs) { return R.stile(a, qs, { margin: v.trim() + 'pt' }); }); }); });
  def('umfluss.zeigen', wahlGrund, function () { menuBei(document.activeElement, [['umfluss.keiner', 'Kein Umfluss'], ['umfluss.rechteck', 'Rechteck (links)'], ['umfluss.oben-unten', 'Oben und unten'], ['umfluss.abstand', 'Abstand …']].map(function (x) { return { text: x[1], aktion: function () { B.fuehre(x[0]); } }; }), 'Umfluss'); return true; });

  /* ---------- Formularfelder (wie 35i sie fürs PDF misst: [data-feld], textarea, checkbox, radio) ---------- */
  function feldAnStelle(titel, art, basis) {
    return stelle().then(function (z) {
      if (z.fehler) return schreibe(titel, z);
      var n = R.feldName(z.a, basis), html = art === 'radio' ? R.FELD.radio(n, R.feldName(z.a, 'gruppe')) : R.FELD[art](n);
      return schreibe(titel, R.htmlAnStelle(z.a, z.m, mitMarke(html)), { ansicht: 'struktur' });
    });
  }
  [['text', 'text', 'feld', 'Textfeld'], ['luecke', 'luecke', 'luecke', 'Lücke'], ['linie', 'linie', 'linie', 'Schreiblinie'], ['zahl', 'zahl', 'zahl', 'Zahlfeld'], ['datum', 'datum', 'datum', 'Datumsfeld'],
   ['ankreuz', 'ankreuz', 'kreuz', 'Ankreuzfeld'], ['check', 'ankreuz', 'kreuz', 'Kontrollkästchen'], ['radio', 'radio', 'option', 'Optionsfeld']].forEach(function (x) {
    def('felder.einfuegen.' + x[0], zielGrund, function () { return feldAnStelle(x[3], x[1], x[2]); });
  });
  def('felder.einfuegen.mehrzeilig', zielGrund, function () { return einsetzen('Mehrzeiliges Feld', R.FELD.mehrzeilig(R.feldName(O().analyse(), 'text')), 'nach'); });
  BEF['felder.einfuegen.kasten'] = BEF['felder.einfuegen.mehrzeilig'];   // F6 Welle 1: im Werkzeug ist «kasten» das mehrzeilige Schreibfeld (36-felder.js:276), nicht das Ankreuz-Kästchen
  def('felder.einfuegen', zielGrund, function () { menuBei(document.activeElement, [['text', 'Textfeld'], ['mehrzeilig', 'Mehrzeilig'], ['luecke', 'Lücke'], ['linie', 'Schreiblinie'], ['zahl', 'Zahl'], ['datum', 'Datum'], ['ankreuz', 'Ankreuzfeld'], ['radio', 'Optionsfeld']].map(function (x) { return { text: x[1], aktion: function () { B.fuehre('felder.einfuegen.' + x[0]); } }; }), 'Formularfeld'); return true; });
  /* ---------- Listen als Menü (Panels im Werkzeug): Notizen, Fassung, Schutz, Animation, Übergang, Verweise ---------- */
  function listeMenu(titel, name, leer) {
    return function () { var a = O().analyse(), l = R.mitMarker(a, name); if (!l.length) { toast(leer); return false; }
      menuBei(document.activeElement, l.map(function (q) { var v = R.attr(a, q, name); return { text: (v || '(ohne Wert)') + ' · <' + a.el[q - 1].tagName + '>', aktion: function () { O().waehle(q); } }; }), titel); return true; };
  }
  def('notizen.zeigen', function () { return true; }, listeMenu('Notizen', R.MARKER.notiz, 'Keine Notizen (data-lw-notiz). «Notiz» im Reiter Element setzt eine.'));
  def('fassung.zeigen', function () { return true; }, listeMenu('Fassung', R.MARKER.fassung, 'Nichts einer Fassung zugeordnet (data-lw-fassung).'));
  def('schutz.zeigen', function () { return true; }, listeMenu('Gesperrt', R.MARKER.gesperrt, 'Nichts gesperrt (data-lw-gesperrt).'));
  def('animation.zeigen', function () { return true; }, listeMenu('Animationen', 'data-lw-animation', 'Keine Animationen (data-lw-animation).'));
  def('uebergang.zeigen', function () { return true; }, listeMenu('Übergänge', 'data-lw-uebergang', 'Keine Übergänge (data-lw-uebergang).'));
  function sprungListe(titel, nurIntern) { return function () { var a = O().analyse(), l = []; a.el.forEach(function (n, i) { var h = n.tagName === 'a' && R.attr(a, i + 1, 'href'); if (h && (!nurIntern || h.charAt(0) === '#')) l.push({ text: h.slice(0, 60), aktion: function () { O().waehle(i + 1); } }); }); if (!l.length) { toast('Keine ' + titel + ' in der Datei.'); return false; } menuBei(document.activeElement, l, titel); return true; }; }
  def('verweise.zeigen', function () { return true; }, sprungListe('Verweise', false));
  def('spruenge.zeigen', function () { return true; }, sprungListe('Sprünge', true));
  def('seite.wasserzeichen', seiteGrund, function () { return ui.eingabe('Wasserzeichen', 'Text (leer = entfernen)', 'ENTWURF', 'Setzen').then(function (v) { if (v === null || v === undefined) return false; var a = O().analyse(), p = R.seiteVon(a, O().wahl().q); v = String(v).trim(); var neu = v ? R.attrsMitStil(a, [p], 'data-lw-wasserzeichen', v, 'wasserzeichen') : R.attrs(a, [p], 'data-lw-wasserzeichen', null); return schreibe('Wasserzeichen', neu, wahlNachStil(a, 'wasserzeichen', neu)); }); });
  [['oben', 'top'], ['zentrum', 'middle'], ['unten', 'bottom']].forEach(function (x) { def('ausrichten.' + x[0], wahlGrund, function () { return mitObjekten('Vertikal ausrichten', function (a, qs) { return R.stilUm(a, qs, 'vertical-align', x[1]); }); }); });

  /* =================== Gruppe B/C (nacht-band, Block 1) =================== */
  /* Formular mit mehreren Feldern; B.formular lässt sich im Browserlauf ersetzen. felder: [{ name, label, art: 'text'|'lang'|'check'|'wahl', wert, optionen: [[wert, text]] }] */
  B.formular = function (titel, felder, knopf) {
    return new Promise(function (ok) {
      var fertig = false, el = ui.el, refs = {};
      var inhalt = el('div', { class: 'lw-feldgruppe' }, felder.map(function (f) {
        var e;
        if (f.art === 'check') { e = el('input', { type: 'checkbox', class: 'lw-schalter' }); e.checked = !!f.wert; refs[f.name] = e; return el('label', { class: 'lw-schalter-zeile' }, [e, f.label]); }
        if (f.art === 'wahl') e = el('select', { class: 'lw-eingabe' }, (f.optionen || []).map(function (o) { var x = el('option', { value: o[0], text: o[1] }); if (String(o[0]) === String(f.wert)) x.selected = true; return x; }));
        else if (f.art === 'lang') { e = el('textarea', { class: 'lw-eingabe', rows: '6' }); e.value = f.wert || ''; }
        else e = el('input', { class: 'lw-eingabe', type: 'text', value: f.wert == null ? '' : String(f.wert) });
        refs[f.name] = e; return el('label', { class: 'lw-feld' }, [el('span', { text: f.label }), e]);
      }));
      ui.dialog({ titel: titel, breite: 560, eingabe: true, inhalt: inhalt, knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: knopf || 'Übernehmen', art: 'haupt', aktion: function () {
        var r = {}; felder.forEach(function (f) { var e = refs[f.name]; r[f.name] = f.art === 'check' ? e.checked : e.value; }); fertig = true; ok(r);
      } }], beimSchliessen: function () { if (!fertig) ok(null); } });
    });
  };
  TEXTE.zahl = 'Bitte eine Zahl angeben (z. B. 12,5).';
  TEXTE.seitenEltern = 'Die Seiten stehen nicht nebeneinander im selben Element. Seitenzahlen und «erste/gerade Seite anders» brauchen das.';
  TEXTE.zaehler = 'Die Datei zählt schon selbst mit CSS-Zählern (counter-increment). Eine Seitenzahl des Werkzeugs würde ihre Zähler überschreiben; darum hier nicht.';
  TEXTE.seitenPseudo = 'Die Seiten haben schon ::before/::after in der CSS der Datei. Kopf-/Fusszeile würde damit zusammenstossen.';
  TEXTE.kinderRegeln = 'Die CSS der Datei zählt die Kinder der Seiten von vorn und von hinten (z. B. :first-child und :last-child). Ein neues Element in jeder Seite würde diese Regeln verschieben.';
  TEXTE.lage = 'Die Seiten sind nicht positioniert, die Datei hat aber absolut gesetzte Elemente. Kopf-/Fusszeile würde sie verschieben; darum hier nicht.';
  function heute() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }

  /* ---------- Kopf- und Fusszeile ---------- */
  function kfStand() { var a = O().analyse(); return R.kopffussLies(a) || { kopf: { alle: ['', '', ''], erste: null, gerade: null }, fuss: { alle: ['', '', '{seite}'], erste: null, gerade: null }, format: '1', abstand: 8, erste: false, gerade: false, neu: true }; }
  function kfSchreibe(titel, e) { var a = O().analyse(), d = O().offen(); return schreibe(titel, R.kopffuss(a, e, { titel: (d && d.titel) || '', datum: heute() }), { umbruch: true }); }
  function kfGrund() { var a = O() && O().analyse(); return a && R.seiten(a).length ? true : TEXTE.seite; }
  function kfAn() { var a = O() && O().analyse(); return a && R.kopffussLies(a) ? true : 'Zuerst Kopf- und Fusszeile einrichten (Einfügen › Kopf- und Fusszeile).'; }
  var FORMATE = [['1', '1, 2, 3'], ['i', 'i, ii, iii'], ['I', 'I, II, III'], ['a', 'a, b, c'], ['A', 'A, B, C']];
  function kfDialog(fokus) {
    var e = kfStand(), drei = function (t, z, l) { z = z || ['', '', '']; return [{ name: t + 'L', label: l + ' links', wert: z[0] }, { name: t + 'M', label: l + ' Mitte', wert: z[1] }, { name: t + 'R', label: l + ' rechts', wert: z[2] }]; };
    var felder = drei('k', e.kopf.alle, 'Kopfzeile').concat(drei('f', e.fuss.alle, 'Fusszeile'), [
      { name: 'erste', label: 'Erste Seite anders', art: 'check', wert: e.erste }].concat(drei('ke', e.kopf.erste, 'Erste Seite: Kopf'), drei('fe', e.fuss.erste, 'Erste Seite: Fuss'), [
      { name: 'gerade', label: 'Gerade und ungerade Seiten anders', art: 'check', wert: e.gerade }], drei('kg', e.kopf.gerade, 'Gerade Seiten: Kopf'), drei('fg', e.fuss.gerade, 'Gerade Seiten: Fuss'), [
      { name: 'format', label: 'Format der Seitenzahl', art: 'wahl', optionen: FORMATE, wert: e.format },
      { name: 'abstand', label: 'Abstand vom Seitenrand (mm)', wert: e.abstand },
      { name: 'weg', label: 'Kopf- und Fusszeile entfernen', art: 'check', wert: false }]));
    void fokus;
    return B.formular('Kopf- und Fusszeile (Platzhalter: {seite} {seiten} {titel} {datum})', felder, 'Übernehmen').then(function (r) {
      if (!r) return false;
      if (r.weg) { var a0 = O().analyse(); return R.kopffussLies(a0) ? schreibe('Kopf- und Fusszeile entfernen', R.kopffussWeg(a0), { umbruch: true }) : (toast('Es gibt keine Kopf- und Fusszeile.'), false); }
      var ab = Number(String(r.abstand).replace(',', '.')); if (!(ab >= 0 && ab <= 60)) { toast('Abstand: eine Zahl von 0 bis 60 (mm).'); return false; }
      function z(t) { return [r[t + 'L'] || '', r[t + 'M'] || '', r[t + 'R'] || ''].map(function (x) { return String(x).replace(/[\r\n]+/g, ' '); }); }
      return kfSchreibe('Kopf- und Fusszeile', { kopf: { alle: z('k'), erste: r.erste ? z('ke') : null, gerade: r.gerade ? z('kg') : null }, fuss: { alle: z('f'), erste: r.erste ? z('fe') : null, gerade: r.gerade ? z('fg') : null }, format: r.format, abstand: ab });
    });
  }
  function kfMit(titel, fn) { var e = kfStand(); fn(e); return kfSchreibe(titel, e); }
  def('kopffuss.zeigen', kfGrund, function () { return kfDialog(); });
  def('kopffuss.bearbeiten', kfGrund, function () { return kfDialog('kopf'); });
  def('fusszeile.bearbeiten', kfGrund, function () { return kfDialog('fuss'); });
  def('kopffuss.seitenzahl', kfGrund, function (arg) {
    var lagen = [['fuss-rechts', 'Unten rechts'], ['fuss-mitte', 'Unten Mitte'], ['fuss-links', 'Unten links'], ['kopf-rechts', 'Oben rechts'], ['kopf-mitte', 'Oben Mitte'], ['kopf-links', 'Oben links']];
    function setze(l) { var t = l.split('-'), i = { links: 0, mitte: 1, rechts: 2 }[t[1]]; return kfMit('Seitenzahl einfügen', function (e) { var z = e[t[0]].alle.slice(); if (z[i].indexOf('{seite}') < 0) z[i] = z[i] ? z[i] + ' {seite}' : '{seite}'; e[t[0]].alle = z; }); }
    if (arg && arg.lage) return setze(arg.lage);
    menuBei(document.activeElement, lagen.map(function (l) { return { text: l[1], aktion: function () { setze(l[0]); } }; }), 'Seitenzahl');
    return true;
  });
  def('kopffuss.zahlformat', kfAn, function (arg) {
    if (arg && arg.format) return kfMit('Format der Seitenzahl', function (e) { e.format = arg.format; });
    menuBei(document.activeElement, FORMATE.map(function (f) { return { text: f[1], aktion: function () { kfMit('Format der Seitenzahl', function (e) { e.format = f[0]; }); } }; }), 'Format der Seitenzahl');
    return true;
  });
  def('kopffuss.feld', function () { var g = kfAn(); return g === true ? zielGrund() : g; }, function () {   // Seitenzahl an der Schreibmarke (läuft mit dem Zähler der Kopf-/Fusszeile)
    return stelle().then(function (z) { return z.fehler ? schreibe('Seitenzahl', z) : schreibe('Seitenzahl an der Schreibmarke', R.htmlAnStelle(z.a, z.m, '<span data-lw-seitenzahl=""></span>')); });
  });
  def('kopffuss.erste-anders', kfGrund, function () { return kfMit('Erste Seite anders', function (e) { if (e.kopf.erste || e.fuss.erste) { e.kopf.erste = null; e.fuss.erste = null; } else { e.kopf.erste = ['', '', '']; e.fuss.erste = ['', '', '']; } }); }, { gedrueckt: function () { var a = O() && O().analyse(), e = a && R.kopffussLies(a); return !!(e && e.erste); } });
  def('kopffuss.gerade-anders', kfGrund, function () { return kfMit('Gerade und ungerade Seiten anders', function (e) { if (e.kopf.gerade || e.fuss.gerade) { e.kopf.gerade = null; e.fuss.gerade = null; } else { e.kopf.gerade = e.kopf.alle.slice().reverse(); e.fuss.gerade = e.fuss.alle.slice().reverse(); } }); }, { gedrueckt: function () { var a = O() && O().analyse(), e = a && R.kopffussLies(a); return !!(e && e.gerade); } });
  def('kopffuss.abstand', kfGrund, function () { var e = kfStand(); return ui.eingabe('Abstand der Kopf- und Fusszeile', 'Abstand vom Seitenrand in mm', String(e.abstand), 'Setzen').then(function (v) { if (v === null || v === undefined) return false; var n = Number(String(v).replace(',', '.')); if (!(n >= 0 && n <= 60)) { toast('Bitte eine Zahl von 0 bis 60.'); return false; } return kfMit('Abstand der Kopf- und Fusszeile', function (x) { x.abstand = n; }); }); });
  def('band:menu:kopffuss', kfGrund, function () {
    menuBei(document.activeElement, [{ text: 'Kopf- und Fusszeile bearbeiten …', aktion: function () { B.fuehre('kopffuss.zeigen'); } }, { text: 'Seitenzahl einfügen …', aktion: function () { B.fuehre('kopffuss.seitenzahl'); } }, { text: 'Format der Seitenzahl …', aktion: function () { B.fuehre('kopffuss.zahlformat'); } },
      'trenner', { text: 'Erste Seite anders', aktion: function () { B.fuehre('kopffuss.erste-anders'); } }, { text: 'Gerade und ungerade Seiten anders', aktion: function () { B.fuehre('kopffuss.gerade-anders'); } }, { text: 'Abstand vom Rand …', aktion: function () { B.fuehre('kopffuss.abstand'); } }], 'Kopf- und Fusszeile');
    return true;
  });

  /* ---------- Vorführung des Originals (eigener Rahmen ohne Brücke; Skripte der Datei laufen wie in der Ansicht, sandbox ohne same-origin) ---------- */
  var SCHAU_SKRIPT = '(function(){var P="section.page,div.page,article.page",akt=null;function L(){return [].slice.call(document.querySelectorAll(P));}' +
    'function passe(p){var b=document.body;b.style.transform="none";document.documentElement.style.overflow="hidden";scrollTo(0,0);var br=b.getBoundingClientRect(),r=p.getBoundingClientRect(),k=Math.min(innerWidth/r.width,innerHeight/r.height);' +
    'b.style.transformOrigin="0 0";b.style.transform="translate("+((innerWidth-r.width*k)/2-br.left)+"px,"+((innerHeight-r.height*k)/2-br.top)+"px) scale("+k+") translate("+(br.left-r.left)+"px,"+(br.top-r.top)+"px)";}' +
    'var KF={ueberblenden:[{opacity:0},{opacity:1}],zoomen:[{transform:"scale(.3)",opacity:0},{transform:"none",opacity:1}],schwarzblende:[{filter:"brightness(0)"},{filter:"brightness(1)"}],teilen:[{clipPath:"inset(0 50% 0 50%)"},{clipPath:"inset(0 0 0 0)"}]};' +
    'function bew(a,r){r=r||"rechts";if(a==="schieben"){var d={links:"-100%,0",rechts:"100%,0",oben:"0,-100%",unten:"0,100%"}[r]||"100%,0";return [{transform:"translate("+d+")"},{transform:"none"}];}' +
    'if(a==="wischen")return [{clipPath:{rechts:"inset(0 0 0 100%)",links:"inset(0 100% 0 0)",unten:"inset(100% 0 0 0)",oben:"inset(0 0 100% 0)"}[r]||"inset(0 0 0 100%)"},{clipPath:"inset(0 0 0 0)"}];' +
    'if(a==="aufdecken")return [{clipPath:{rechts:"inset(0 100% 0 0)",links:"inset(0 0 0 100%)",unten:"inset(0 0 100% 0)",oben:"inset(100% 0 0 0)"}[r]||"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}];return KF[a]||null;}' +
    'function neu(p){try{p.getAnimations({subtree:true}).forEach(function(x){if(typeof CSSAnimation!=="undefined"&&x instanceof CSSAnimation){x.cancel();x.play();}});}catch(e){}}' +
    'function zeige(m){var l=L();if(m.modus==="alle"){l.forEach(function(s){s.style.visibility="";});document.body.style.transform="";document.documentElement.style.overflow="";akt=null;return;}if(!l.length)return;' +
    'var i=Math.max(0,Math.min(l.length-1,m.i|0)),p=l[i];' +
    'var weg=akt&&akt!==p&&!m.still?[].slice.call(akt.querySelectorAll("[data-lw-animation=ausblenden],[data-lw-animation=hinausfliegen]")):[];' +
    'if(weg.length&&weg[0].animate){weg.forEach(function(x){x.animate(x.getAttribute("data-lw-animation")==="ausblenden"?[{opacity:1},{opacity:0}]:[{transform:"none",opacity:1},{transform:"translateY(2em)",opacity:0}],{duration:600,easing:"ease-in",fill:"forwards"});});' +
    'parent.postMessage({lw:"schau",art:"ausgang",n:weg.length},"*");setTimeout(function(){weg.forEach(function(x){x.getAnimations().forEach(function(a){a.cancel();});});zeige2(m,l,i,p);},650);return;}zeige2(m,l,i,p);}' +
    'function lage(p){var r=p.getBoundingClientRect();return {r:[r.left,r.top,r.width,r.height],w:p.offsetWidth,h:p.offsetHeight};}' +   // nacht-band (B14): Lage der Seite für das Zeichnen
    'function zeige2(m,l,i,p){akt=p;l.forEach(function(s){s.style.visibility=s===p?"":"hidden";});passe(p);var LG=lage(p);neu(p);var u=m.uebergang,k=u&&u.art?bew(u.art,u.richtung):null;' +
    'if(k&&p.animate&&!m.still)p.animate(k,{duration:Math.max(50,(u.dauer||0.7)*1000),easing:"ease-out"});parent.postMessage({lw:"schau",art:"gezeigt",i:i,n:l.length,r:LG.r,w:LG.w,h:LG.h},"*");}' +
    'addEventListener("message",function(e){if(e.source!==parent||!e.data||e.data.lw!=="schau")return;if(e.data.art==="zeige")zeige(e.data);});' +
    'addEventListener("keydown",function(e){parent.postMessage({lw:"schau",art:"taste",key:e.key},"*");if(/^(Arrow|Page|Home|End| |Escape)/.test(e.key))e.preventDefault();},true);' +
    'addEventListener("click",function(e){if(e.target.closest&&e.target.closest("a,button,input,textarea,select,label,[contenteditable]"))return;parent.postMessage({lw:"schau",art:"taste",key:"Klick"},"*");},true);' +
    'addEventListener("resize",function(){if(akt){passe(akt);var g=lage(akt);parent.postMessage({lw:"schau",art:"lage",r:g.r,w:g.w,h:g.h},"*");}});function bereit(){parent.postMessage({lw:"schau",art:"bereit",n:L().length},"*");}if(document.readyState==="complete")bereit();else addEventListener("load",bereit);})();';
  function schauText(src) { var s = '<script data-lw-schau>' + SCHAU_SKRIPT + '<\/script>', m = /<\/body\s*>/i.exec(src); return m ? src.slice(0, m.index) + s + src.slice(m.index) : src + s; }
  var SCH = null;   // { box, ansichten: [{ frames: [{ f, versatz, bereit }], notiz, naechste, uhr }], seiten, i, n, start, auto, beamer, quelle, modus }
  B.schauLaeuft = function () { return SCH ? { i: SCH.i, n: SCH.n, modus: SCH.modus, rolle: SCH.rolle, beamer: !!(SCH.beamer && !SCH.beamer.closed), ausgang: SCH.ausgang || 0 } : null; };
  function rahmen(dok, quelle) { var f = dok.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('title', 'Vorführung'); f.style.cssText = 'border:0;width:100%;height:100%;background:#000;display:block'; f.srcdoc = schauText(quelle); return f; }
  function seiteDaten(i) { var s = SCH.seiten[i] || {}; return s.uebergang ? { art: s.uebergang, richtung: s.richtung, dauer: s.dauer } : null; }
  function schickeAlle(still) {
    if (!SCH) return;
    SCH.ansichten.forEach(function (v) {
      v.frames.forEach(function (fr) {
        if (!fr.bereit || !fr.f.contentWindow) return;
        var i = SCH.i + fr.versatz;
        fr.f.style.visibility = SCH.modus !== 'alle' && i >= SCH.n ? 'hidden' : '';
        fr.f.contentWindow.postMessage({ lw: 'schau', art: 'zeige', i: Math.min(i, SCH.n - 1), modus: SCH.modus, uebergang: fr.versatz ? null : seiteDaten(i), still: !!still || !!fr.versatz }, '*');
      });
      if (v.notiz) { var s = SCH.seiten[SCH.i] || {}; v.notiz.textContent = s.notizen && s.notizen.length ? s.notizen.join('\n\n') : 'Keine Notizen auf dieser Seite (Notiz im Reiter Element setzt data-lw-notiz).'; }
      if (v.stand) v.stand.textContent = 'Seite ' + (SCH.i + 1) + ' von ' + SCH.n;
    });
    clearTimeout(SCH.auto); var a = (SCH.seiten[SCH.i] || {}).auto; if (a > 0 && SCH.modus !== 'alle' && SCH.i < SCH.n - 1) SCH.auto = setTimeout(function () { gehe(1); }, a * 1000);
  }
  function gehe(d, abs) {
    if (!SCH) return;
    var i = abs != null ? abs : SCH.i + d;
    if (i >= SCH.n && SCH.modus === 'folie') { schauEnde(); return; }
    SCH.i = Math.max(0, Math.min(SCH.n - 1, i)); schickeAlle();
  }
  function taste(k) {
    if (!SCH) return;
    if (zTaste(k)) return;   // nacht-band (B14): S, H, E, L, Esc beim Zeichnen
    if (k === 'Escape') schauEnde();
    else if (SCH.modus === 'alle') return;
    else if (/^(ArrowRight|ArrowDown|PageDown|Enter| |Klick|n)$/.test(k)) gehe(1);
    else if (/^(ArrowLeft|ArrowUp|PageUp|Backspace|p)$/.test(k)) gehe(-1);
    else if (k === 'Home') gehe(0, 0);
    else if (k === 'End') gehe(0, SCH.n - 1);
  }
  function nachricht(e) {
    if (!SCH || !e.data || e.data.lw !== 'schau') return;
    var fr = null; SCH.ansichten.forEach(function (v) { v.frames.forEach(function (x) { if (x.f.contentWindow === e.source) fr = x; }); }); if (!fr) return;
    if (e.data.art === 'bereit') { fr.bereit = true; if (!SCH.n) SCH.n = e.data.n; schickeAlle(true); }
    else if (e.data.art === 'taste') taste(e.data.key);
    else if (e.data.art === 'gezeigt') { SCH.gezeigt = (SCH.gezeigt || 0) + 1; if (!fr.versatz && e.data.r) { SCH.mm = SCH.mm || {}; fr.lage = { r: e.data.r, w: e.data.w, h: e.data.h }; SCH.mm[e.data.i] = zMm(fr); zLage(fr, e.data); } }   // nacht-band (B14)
    else if (e.data.art === 'lage') { zLage(fr, e.data); }
    else if (e.data.art === 'ausgang') { SCH.ausgang = (SCH.ausgang || 0) + (+e.data.n || 0); }   // nacht-band (B8): Ausgangs-Effekte gespielt (Zähler für Tests)
  }
  function tasteDoc(e) { if (!SCH || e.defaultPrevented) return; if (/^(Arrow|Page|Home|End|Escape|Enter|Backspace)| /.test(e.key) || /^[shelSHEL]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); taste(e.key); } }
  function ansichtBauen(dok, rolle, quelle) {
    var el = function (t, css, txt) { var x = dok.createElement(t); if (css) x.style.cssText = css; if (txt != null) x.textContent = txt; return x; };
    var box = el('div', 'position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;color:#eee;font:14px/1.4 system-ui,sans-serif');
    box.setAttribute('data-lw-ho-schau', rolle); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', rolle === 'referent' ? 'Referentenansicht' : 'Vorführung'); box.tabIndex = -1;
    var v = { box: box, frames: [] };
    if (rolle === 'referent') {
      var links = el('div', 'flex:1 1 64%;display:flex;flex-direction:column;padding:12px;gap:8px'), rechts = el('div', 'flex:0 0 34%;display:flex;flex-direction:column;padding:12px 12px 12px 0;gap:10px');
      var f1 = rahmen(dok, quelle), f2 = rahmen(dok, quelle); f2.style.height = '30vh';
      links.appendChild(f1);
      var kopf = el('div', 'display:flex;gap:8px;align-items:center'); v.stand = el('strong', ''); v.uhr = el('span', 'margin-left:auto;font-variant-numeric:tabular-nums');
      kopf.appendChild(v.stand); kopf.appendChild(v.uhr); links.appendChild(kopf);
      var knopf = function (t, fn) { var b = el('button', 'background:#333;color:#eee;border:1px solid #666;border-radius:6px;padding:4px 10px;cursor:pointer', t); b.type = 'button'; b.addEventListener('click', fn); return b; };
      var leiste = el('div', 'display:flex;gap:6px'); leiste.appendChild(knopf('◀ Zurück', function () { gehe(-1); })); leiste.appendChild(knopf('Weiter ▶', function () { gehe(1); })); leiste.appendChild(knopf('Beenden', function () { schauEnde(); }));
      rechts.appendChild(el('div', 'font-weight:600', 'Als Nächstes')); rechts.appendChild(f2); rechts.appendChild(el('div', 'font-weight:600', 'Notizen'));
      v.notiz = el('div', 'flex:1;overflow:auto;white-space:pre-wrap;background:#111;border-radius:6px;padding:8px;font-size:16px'); rechts.appendChild(v.notiz); rechts.appendChild(leiste);
      box.appendChild(links); box.appendChild(rechts);
      v.frames.push({ f: f1, versatz: 0 }, { f: f2, versatz: 1 });
    } else {
      var f = rahmen(dok, quelle); box.appendChild(f); v.frames.push({ f: f, versatz: 0 });
      if (rolle === 'alle') {
        var zu = el('button', 'position:absolute;top:10px;right:16px;background:#333;color:#eee;border:1px solid #666;border-radius:6px;padding:4px 10px;cursor:pointer', 'Schliessen (Esc)'); zu.type = 'button'; zu.addEventListener('click', function () { schauEnde(); }); box.appendChild(zu);
      }
    }
    return v;
  }
  function uhrTick() { if (!SCH) return; var s = Math.floor((Date.now() - SCH.start) / 1000), t = new Date(); SCH.ansichten.forEach(function (v) { if (v.uhr) v.uhr.textContent = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + ' · ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }); }
  function schauStart(opt) {
    opt = opt || {};
    if (SCH) schauEnde();
    var a = O().analyse(), seiten = R.schauSeiten(a);
    var modus = opt.modus || 'folie';
    if (!seiten.length && modus !== 'alle') { toast(TEXTE.seite); return false; }
    var w = O().wahl(), ab = 0;
    if (opt.ab === 'aktuell' && w && w.q) { var p = R.seiteVon(a, w.q); seiten.forEach(function (s, i) { if (s.q === p) ab = i; }); }
    var quelle = opt.fassung ? R.variante(O().quelle(), opt.fassung) : O().quelle();
    SCH = { ansichten: [], seiten: seiten, i: ab, n: seiten.length, start: Date.now(), modus: modus, rolle: opt.rolle || (modus === 'alle' ? 'alle' : 'folie'), quelle: quelle };
    var v = ansichtBauen(document, SCH.rolle, quelle); SCH.ansichten.push(v); SCH.box = v.box;
    document.body.appendChild(v.box);
    window.addEventListener('message', nachricht); document.addEventListener('keydown', tasteDoc, true);
    SCH.uhrT = setInterval(uhrTick, 1000); uhrTick();
    try { v.box.focus(); } catch (e) { /* egal */ }
    if (opt.beamer) beamerAuf();
    bandFrisch();   // nacht-par-d: Knopf «gedrückt» nachführen
    return true;
  }
  function bandFrisch() { try { if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { /* egal */ } }   // nacht-par-d
  function beamerAuf() {
    if (!SCH) return false;
    var win = null; try { win = window.open('', 'lw-ho-beamer', 'popup,width=1280,height=720'); } catch (e) { win = null; }
    if (!win) { toast('Das zweite Fenster wurde blockiert. Bitte Fenster für das Werkzeug erlauben.'); return false; }
    try { win.document.title = 'Beamer: ' + ((O().offen() && O().offen().titel) || ''); win.document.body.style.cssText = 'margin:0;background:#000'; while (win.document.body.firstChild) win.document.body.removeChild(win.document.body.firstChild); } catch (e) { toast('Das zweite Fenster lässt sich nicht einrichten.'); return false; }
    var rolle = SCH.rolle === 'referent' ? 'folie' : 'referent';
    if (SCH.tausch) rolle = SCH.rolle;
    var v = ansichtBauen(win.document, rolle, SCH.quelle); v.beamer = true; win.document.body.appendChild(v.box);
    win.addEventListener('message', nachricht); win.document.addEventListener('keydown', tasteDoc, true);
    SCH.ansichten = SCH.ansichten.filter(function (x) { return !x.beamer; }); SCH.ansichten.push(v); SCH.beamer = win;
    win.addEventListener('beforeunload', function () { if (SCH) SCH.ansichten = SCH.ansichten.filter(function (x) { return x !== v; }); });
    return true;
  }
  function schauEnde(ohneFrage) {
    if (!SCH) return false;
    var s = SCH; SCH = null;
    if (!ohneFrage) setTimeout(function () { zBehalten(s); }, 0);   // nacht-band (B14): Zeichnungen behalten?
    clearTimeout(s.auto); clearInterval(s.uhrT);
    window.removeEventListener('message', nachricht); document.removeEventListener('keydown', tasteDoc, true);
    if (s.box && s.box.parentNode) s.box.parentNode.removeChild(s.box);
    if (s.beamer && !s.beamer.closed) { try { s.beamer.close(); } catch (e) { /* egal */ } }
    bandFrisch();   // nacht-par-d
    return true;
  }
  B.schauEnde = schauEnde; B.schauTaste = taste;
  B.schauStart = schauStart; // nacht-par-d
  LW.an('ho-zu', function () { schauEnde(true); });
  function immer() { return true; }
  def('schau.start', kfGrund, function () { return schauStart({ ab: 'anfang' }); });
  def('schau.start-aktuell', kfGrund, function () { return schauStart({ ab: 'aktuell' }); });
  def('schau.ende', function () { return SCH ? true : 'Es läuft keine Vorführung.'; }, function () { return schauEnde(); });
  def('schau.zeigen', kfGrund, function () {
    menuBei(document.activeElement, [{ text: 'Von Anfang an', aktion: function () { schauStart({ ab: 'anfang' }); } }, { text: 'Ab dieser Seite', aktion: function () { schauStart({ ab: 'aktuell' }); } },
      { text: 'Referentenansicht (Notizen, Uhr)', aktion: function () { schauStart({ ab: 'anfang', rolle: 'referent' }); } }, { text: 'Mit Beamer-Fenster', aktion: function () { schauStart({ ab: 'anfang', rolle: 'referent', beamer: true }); } },
      'trenner', { text: 'Nur Fassung Lernende', aktion: function () { schauStart({ ab: 'anfang', fassung: 'lernende' }); } }, { text: 'Nur Fassung Lehrperson', aktion: function () { schauStart({ ab: 'anfang', fassung: 'lehrperson' }); } }], 'Vorführen');
    return true;
  });
  def('uebergang.vorschau', seiteGrund, function () { return schauStart({ ab: 'aktuell' }); });
  def('animation.vorschau', seiteGrund, function () { return schauStart({ ab: 'aktuell' }); });
  def('referent.zeigen', kfGrund, function () { return schauStart({ ab: 'aktuell', rolle: 'referent' }); });
  def('beamer.einrichten', kfGrund, function () { if (SCH) return beamerAuf(); return schauStart({ ab: 'aktuell', rolle: 'referent', beamer: true }); });
  def('referent.folgen', kfGrund, function () { if (SCH) return beamerAuf(); return schauStart({ ab: 'aktuell', rolle: 'referent', beamer: true }); });
  def('beamer.tauschen', function () { return SCH && SCH.beamer && !SCH.beamer.closed ? true : 'Zuerst die Vorführung mit Beamer-Fenster starten.'; }, function () {
    var hier = SCH.ansichten.filter(function (v) { return !v.beamer; })[0]; if (!hier) return false;
    var neu = SCH.rolle === 'referent' ? 'folie' : 'referent';
    if (hier.box.parentNode) hier.box.parentNode.removeChild(hier.box);
    var v = ansichtBauen(document, neu, SCH.quelle); SCH.ansichten = SCH.ansichten.filter(function (x) { return x !== hier; }); SCH.ansichten.unshift(v); SCH.box = v.box; SCH.rolle = neu; SCH.tausch = true;
    document.body.appendChild(v.box); try { v.box.focus(); } catch (e) { /* egal */ }
    return beamerAuf();
  });
  def('fassung.vorschau-lehr', immer, function () { return schauStart({ modus: 'alle', fassung: 'lehrperson' }); });

  /* ---------- Ausgabe: PDF-Fassungen (App), Word, PowerPoint ---------- */
  function inApp() { return !!(LW.app && typeof LW.app.da === 'function' && LW.app.da()); }
  var PDF_ART = { lernende: ['Lernende', ' – Lernende'], lehrperson: ['Lehrperson', ' – Lehrperson'], ohneFelder: ['ohne Felder', ' – ohne Felder'], handzettel: ['Handzettel mit Notizen', ' – Handzettel'] };
  function pdfFassung(art) {
    if (!inApp()) { if (B.pdfImBrowser) return B.pdfImBrowser(art); toast('PDF gibt es in der installierten App (Chrome druckt dort die Datei). Im Browser geht hier kein PDF.'); return false; }   // nacht-par-h
    var d = O().offen(), info = PDF_ART[art]; if (!info) return false;
    var text = art === 'ohneFelder' ? O().quelle() : R.variante(O().quelle(), art);
    var fort = ui.fortschritt ? ui.fortschritt('PDF «' + info[0] + '» wird erstellt …') : null;
    return LW.hoPdf.speichere({ titel: d.titel + info[1], dateitext: text, dateiPfad: d.dateiPfad, bauart: d.bauart }, { fortschritt: function (t) { if (fort) fort.text(t); }, ohneFelder: art === 'ohneFelder' || art === 'handzettel' }).then(function (r) {
      if (fort) fort.weg();
      toast((r.gespeichert === false ? 'PDF nicht gespeichert.' : 'PDF «' + info[0] + '» gespeichert: ' + r.seiten + ' Seiten.') + (r.meldungen && r.meldungen.length ? ' ' + r.meldungen.join(' ') : ''), r.gespeichert === false ? 'hinweis' : 'ok');
      return r.gespeichert !== false;
    }, function (e) { if (fort) fort.weg(); toast((LW.hoAusgabe && LW.hoAusgabe.fehlerSatz ? LW.hoAusgabe.fehlerSatz(e) : (e && e.message) || 'Das PDF liess sich nicht erstellen.'), 'fehler'); return false; });
  }
  B.pdfFassung = pdfFassung;
  function b64Bytes(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  /* Kopie des Originals als Werkzeug-Dokument im Speicher (nichts in der Ablage): Bilder nur für die Dauer des Exports oder der Prüfung */
  function mitKopie(fn, opt) {
    opt = opt || {};
    var M = LW.medien, holeAlt = M.hole, speichereAlt = M.speichere, medien = {}, n = 0, fertig = false;
    function zurueck() { if (fertig) return; fertig = true; M.hole = holeAlt; M.speichere = speichereAlt; }
    M.speichere = function (m) { var id = 'lwho-' + (++n); m.id = id; m.dataUrl = 'data:' + m.typ + ';base64,' + m.b64; m.bytes = function () { return b64Bytes(m.b64); }; medien[id] = m; return Promise.resolve(m); };
    M.hole = function (mid) { return medien[mid] ? Promise.resolve(medien[mid]) : holeAlt.apply(M, arguments); };
    var d0 = O().offen(), res;
    try { res = LW.importHtml.lies(opt.text != null ? opt.text : O().quelle(), { titel: d0.titel }); } catch (e) { zurueck(); return Promise.reject(e); }   // nacht-par-h: opt.text (Fassung)
    var d = res.doc;
    var p = LW.importHtml.bilderEinsetzen(res);   // Bilder nur im Speicher (medien oben), auch für die Prüfregeln
    return p.then(function () {
      if (!d.seiten.length) throw new Error('In der Datei steht kein Text, den das Werkzeug übernehmen kann.');
      return opt.ohneVerteilen ? null : LW.importHtml.verteilen(d).then(function (v) { LW.importHtml.fertigstellen(d, v); });
    }).then(function () { return fn(d, res.bericht); }).then(function (x) { zurueck(); return x; }, function (e) { zurueck(); throw e; });
  }
  B.mitKopie = mitKopie;
  function exportiere(art) {
    var d0 = O().offen(), name = String(d0.titel || 'Dokument').replace(/[\\/:*?"<>|]+/g, '-') + (art === 'docx' ? '.docx' : '.pptx');
    var fort = ui.fortschritt ? ui.fortschritt((art === 'docx' ? 'Word' : 'PowerPoint') + '-Datei wird erstellt …') : null;
    return mitKopie(function (d) {
      var doc = LW.fassung && LW.fassung.fuerExport && LW.story && LW.story.kopie ? LW.fassung.fuerExport(LW.story.kopie(d)) : d;
      var erz = art === 'docx' ? LW.docxExport.erzeuge(doc) : LW.pptx.erzeuge(doc);
      return erz.then(function (blob) {
        var m = ((art === 'docx' ? LW.docxExport.meldungen : LW.pptx.meldungen) || []).slice();
        return LW.herunterladen(name, blob).then(function (ok) { return { ok: ok, m: m, groesse: blob.size || blob.length || 0 }; });
      });
    }).then(function (r) {
      if (fort) fort.weg();
      if (r.ok === false) return false;
      var t = (art === 'docx' ? 'Word' : 'PowerPoint') + '-Datei gespeichert: ' + name + '. Sie ist ein Nachbau aus Text, Tabellen und Bildern; Lage, Farben und Schriften der HTML sind vereinfacht.';
      if (r.m.length && ui.bericht) ui.toast(t, 'ok', { dauer: 15000, knoepfe: [{ text: 'Bericht zeigen', aktion: function () { ui.bericht('Vereinfacht oder nicht übernommen', r.m.map(function (x) { return { art: 'hinweis', text: x }; }), { einleitung: name + ' wurde gespeichert.' }); } }] });
      else ui.toast(t, 'ok', { dauer: 12000 });
      B.letzterExport = { art: art, name: name, groesse: r.groesse, meldungen: r.m.length };
      return true;
    }, function (e) { if (fort) fort.weg(); console.error('LW Original-Export', e); toast('Die ' + (art === 'docx' ? 'Word' : 'PowerPoint') + '-Datei liess sich nicht erstellen: ' + ((e && e.message) || 'unbekannter Fehler') + '.', 'fehler'); return false; });
  }
  def('export.docx', function () { return LW.docxExport && LW.importHtml ? true : 'Der Word-Export ist nicht geladen.'; }, function () { return LW.einmal ? LW.einmal('export.docx', 'Der Word-Export', function () { return exportiere('docx'); }) : exportiere('docx'); });
  def('export.pptx', function () { return LW.pptx && LW.importHtml ? true : 'Der PowerPoint-Export ist nicht geladen.'; }, function () { return LW.einmal ? LW.einmal('export.pptx', 'Der PowerPoint-Export', function () { return exportiere('pptx'); }) : exportiere('pptx'); });
  def('handzettel.zeigen', immer, function () { return pdfFassung('handzettel'); });
  def('panel:export-karten', immer, function () {
    menuBei(document.activeElement, [{ text: 'PDF mit Feldern', aktion: function () { LW.fuehreAus('ho.pdf-felder'); } }, { text: 'PDF Fassung Lernende', aktion: function () { pdfFassung('lernende'); } }, { text: 'PDF Fassung Lehrperson', aktion: function () { pdfFassung('lehrperson'); } },
      { text: 'PDF ohne Felder', aktion: function () { pdfFassung('ohneFelder'); } }, { text: 'Handzettel mit Notizen (PDF)', aktion: function () { pdfFassung('handzettel'); } }, 'trenner',
      { text: 'Als Word-Datei', aktion: function () { B.fuehre('export.docx'); } }, { text: 'Als PowerPoint-Datei', aktion: function () { B.fuehre('export.pptx'); } }, { text: 'HTML-Datei herunterladen', aktion: function () { O().herunterladen(); } }], 'Exportieren');
    return true;
  });

  /* ---------- Prüfregeln (nur lesen, auf der Kopie) ---------- */
  function regelnAus() { try { var a = LW.ablage.gemerkt('pruefregeln-aus', []); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  def('pruefregeln.zeigen', function () { return LW.regeln ? true : 'Die Prüfregeln sind nicht geladen.'; }, function () {
    return mitKopie(function (d) { return LW.regeln.pruefe(d, { aus: regelnAus() }); }, { ohneVerteilen: true }).then(function (l) {
      B.letztePruefung = l.length;
      ui.bericht('Prüfregeln', l.length ? l.map(function (b) { return { art: 'hinweis', text: b.text }; }) : [{ art: 'ok', text: 'Keine Befunde.' }], { einleitung: 'Geprüft wurde eine Kopie der Datei (nur lesen, nichts geändert). «Seite n» zählt die Seiten der Datei.' });
      return true;
    }, function (e) { toast('Die Prüfung ging nicht: ' + ((e && e.message) || '') , 'fehler'); return false; });
  });
  def('pruefregeln.zeit', function () { return LW.regeln ? true : 'Die Prüfregeln sind nicht geladen.'; }, function () {
    var a = O().analyse(), soll = R.metaLies(a, 'lw-soll-minuten');
    return mitKopie(function (d) { if (soll && /^\d+$/.test(soll)) d.sollMinuten = Number(soll); return LW.regeln.zeitbilanz(d); }, { ohneVerteilen: true }).then(function (z) {
      B.letzteZeit = { summe: z.summeMin, soll: z.sollMin, auftraege: z.auftraege.length };
      var t = z.auftraege.length ? z.summeMin + ' Min. verplant in ' + z.auftraege.length + (z.auftraege.length === 1 ? ' Auftrag' : ' Aufträgen') + '.' : 'In der Datei steht keine Zeitangabe («n Min.» direkt unter einer Überschrift).';
      if (z.sollMin) t += ' Sollzeit ' + z.sollMin + ' Min.: ' + (z.differenz >= 0 ? 'noch ' + z.differenz + ' Min. frei.' : (-z.differenz) + ' Min. zu viel.');
      return ui.eingabe('Zeitbilanz', t + ' Sollzeit in Minuten (leer lassen = keine):', soll || '', 'Sollzeit setzen', { erlaubeLeer: true }).then(function (v) {
        if (v === null || v === undefined) return true; v = String(v).trim();
        if (v && !/^\d{1,4}$/.test(v)) { toast('Sollzeit: ganze Minuten, z. B. 90.'); return false; }
        var b = O().analyse(); return schreibe('Sollzeit', R.meta(b, 'lw-soll-minuten', v || null));
      });
    }, function (e) { toast('Die Zeitbilanz ging nicht: ' + ((e && e.message) || ''), 'fehler'); return false; });
  });
  def('pruefregeln.lernziele', function () { return LW.regeln ? true : 'Die Prüfregeln sind nicht geladen.'; }, function () {
    var a = O().analyse(), alt = R.metaLies(a, 'lw-lernziele') || '';
    return B.formular('Lernziele-Abdeckung', [{ name: 'lz', label: 'Lernziele, eines pro Zeile (z. B. «1.1 K2 Ich kann …»)', art: 'lang', wert: alt.replace(/ \| /g, '\n') }, { name: 'merken', label: 'Lernziele in der Datei merken (meta, ein Schritt)', art: 'check', wert: !!alt }], 'Prüfen').then(function (r) {
      if (!r) return false;
      var lz = LW.regeln.lernzieleLesen(r.lz || ''); if (!lz.length) { toast('Bitte mindestens ein Lernziel angeben.'); return false; }
      var text = [], b = O().analyse(); b.el.forEach(function (n) { if (/^(script|style|template|head|title)$/.test(n.tagName)) return; (n.childNodes || []).forEach(function (k) { if (k.nodeName === '#text') text.push(k.value); }); });
      var erg = LW.regeln.abdeckungText(text.join('\n'), lz); B.letzteAbdeckung = { gesamt: erg.gesamt, abgedeckt: erg.abgedeckt };
      ui.bericht('Lernziele-Abdeckung', erg.liste.map(function (z) { return { art: z.abgedeckt ? 'ok' : 'hinweis', text: (z.id ? z.id + ' ' : '') + z.text + (z.abgedeckt ? ' – abgedeckt (' + (z.durch === 'nummer' ? 'Nummer im Text' : 'Stichwörter: ' + z.gefunden.join(', ')) + ')' : ' – im Text nicht gefunden') }; }), { einleitung: erg.abgedeckt + ' von ' + erg.gesamt + ' Lernzielen kommen im Text vor (nur lesen).' });
      return r.merken ? schreibe('Lernziele merken', R.meta(b, 'lw-lernziele', String(r.lz).split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).join(' | '))) : true;
    });
  });

  /* ---------- Neues Dokument, Dokument-Tabs ---------- */
  B.neuesOriginal = function (t) {   // speichert das offene Original (falls geändert) und öffnet ein leeres A4-Original
    return O().sichern().then(function (ok) { if (ok === false) return false; var name = String(t).replace(/[\\/:*?"<>|]+/g, '-') + '.html'; return O().ausText(R.leeresOriginal(t), name).then(function () { toast('Neues HTML-Original «' + t + '» angelegt.', 'ok'); return true; }); });
  };
  def('dokument.neu', immer, function () {
    menuBei(document.activeElement, [{ text: 'Neues HTML-Original (A4, leer)', aktion: function () {
      ui.eingabe('Neues HTML-Original', 'Titel', 'Neues Dokument', 'Anlegen').then(function (t) { if (t) B.neuesOriginal(t); });
    } }, { text: 'Neues Dokument im Werkzeug …', aktion: function () { O().schliessen().then(function (ok) { if (ok !== false) LW.fuehreAus('dokument.neu'); }); } }], 'Neu');
    return true;
  });
  def('ui:dokument-tabs', function () { return LW.dokTabs && LW.dokTabs.liste ? true : 'Die Dokument-Tabs sind nicht geladen.'; }, function () {
    var l = (LW.dokTabs.liste() || []).filter(function (t) { return t && t.id; }), d = O().offen();
    var e = [{ text: '● ' + ((d && d.titel) || 'HTML-Original') + ' (offen, HTML-Original)', aktion: function () { } }];
    if (l.length) e.push('trenner');
    l.forEach(function (t) { e.push({ text: t.titel || 'Ohne Titel', aktion: function () { O().schliessen().then(function (ok) { if (ok === false) return; if (LW.dokTabs.waehle) LW.dokTabs.waehle(t.id); else LW.oeffne(t.id); }); } }); });
    if (!l.length) e.push({ text: 'Keine weiteren Dokumente offen', aktion: function () { } });
    menuBei(document.activeElement, e, 'Dokumente (Wechsel speichert und schliesst das Original)');
    return true;
  });

  /* ---------- Tabelle, Teil 2 (nacht-band, Block 2) ---------- */
  TEXTE.nachbar = 'Daneben bzw. darunter liegt keine Zelle mit gleicher Höhe bzw. Breite.';
  TEXTE.sortieren = 'Zum Sortieren braucht es mindestens zwei Datenzeilen (ohne Kopf- und Fusszeilen).';   // nacht/ablehnungen: Datenzeilen über tbody-Grenzen werden sortiert
  TEXTE.senkrecht = 'Tabellen mit senkrecht verbundenen Zellen lassen sich nicht sortieren (so auch in Word). Zuerst die Zellen teilen.';   // nacht/ablehnungen
  TEXTE.sortiert = 'Die Zeilen sind schon so sortiert.';
  TEXTE.spalten = 'Die Tabelle legt ihre Spaltenbreiten mit <col> fest; die werden hier nicht überschrieben.';
  TEXTE.teilen = 'Zuerst in eine Datenzeile ab der zweiten klicken; ab dieser Zeile entsteht die zweite Tabelle.';
  function tabSchreib(titel, fn, opt) { return tabelle().then(function (z) { return z.fehler ? schreibe(titel, z) : schreibe(titel, fn(z.a, z.t), opt || { umbruch: true }); }); }
  function tabSchreibStil(titel, art, fn) { return tabelle().then(function (z) { if (z.fehler) return schreibe(titel, z); var neu = fn(z.a, z.t), o = wahlNachStil(z.a, art, neu) || {}; o.umbruch = true; return schreibe(titel, neu, o); }); }
  def('tabelle.zellen-verbinden', tabGrund, function (arg) {
    var r = arg && (arg.richtung || arg);
    if (r === 'rechts' || r === 'unten') return tabSchreib('Zellen verbinden', function (a, t) { return R.verbinden(a, t, r); });
    menuBei(document.activeElement, [{ text: 'Mit der Zelle rechts verbinden', aktion: function () { B.fuehre('tabelle.zellen-verbinden', 'rechts'); } }, { text: 'Mit der Zelle darunter verbinden', aktion: function () { B.fuehre('tabelle.zellen-verbinden', 'unten'); } }], 'Zellen verbinden');
    return true;
  });
  def('tabelle.zelle-teilen', tabGrund, function () { return tabSchreib('Zelle teilen', R.zelleTeilen); });
  def('tabelle.sortieren-auf', tabGrund, function () { return tabSchreib('Sortieren aufsteigend', function (a, t) { return R.sortieren(a, t, false); }); });
  def('tabelle.sortieren-ab', tabGrund, function () { return tabSchreib('Sortieren absteigend', function (a, t) { return R.sortieren(a, t, true); }); });
  def('tabelle.breiten', tabGrund, function () { return tabSchreib('Spalten gleich breit', R.breiten); });
  def('tabelle.teilen', tabGrund, function () { return tabSchreib('Tabelle teilen', R.tabelleTeilen); });
  var TABSTIL_NAMEN = { standard: 'Standardtabelle (ohne Zusatz)', gl: 'Begriffsspalte', up: 'Nummer und Ergebnis', fill: 'Ausfülltabelle', ampel: 'Ampeltabelle' };
  function tabJetzt(name, q) { var a = O().analyse(), w = O().wahl(), t = w && w.q ? R.tabelle(a, w.q) : (B.sel && B.sel.q ? R.tabelle(a, B.sel.q, B.sel.i0) : null); return t ? R.attr(a, t[q], name) : undefined; }
  def('tabelle.stil', tabGrund, function (arg) {
    var id = arg && (arg.id || arg);
    if (typeof id === 'string') return tabSchreibStil('Tabellenstil', 'tabstil', function (a, t) { return R.tabStil(a, t, id); });
    var jetzt = tabJetzt('data-lw-tabstil', 'tabelle') || 'standard';
    menuBei(document.activeElement, R.TABSTILE.map(function (s) { return { text: (s === jetzt ? '✓ ' : '') + TABSTIL_NAMEN[s], aktion: function () { B.fuehre('tabelle.stil', s); } }; }), 'Tabellenstil');
    return true;
  });
  var AMPEL_NAMEN = { gr: '● Erreicht', ge: '▲ Fast erreicht', or: '◆ Noch offen', ro: '■ Nicht erreicht', keine: 'Ohne Ampel' };
  def('tabelle.ampel', tabGrund, function (arg) {
    var c = arg && (arg.farbe || arg);
    if (typeof c === 'string') return tabSchreibStil('Ampel der Zeile', 'ampel', function (a, t) { return R.ampel(a, t, c); });
    var jetzt = tabJetzt('data-lw-ampel', 'zeile') || 'keine';
    menuBei(document.activeElement, ['gr', 'ge', 'or', 'ro', 'trenner', 'keine'].map(function (k) { return k === 'trenner' ? k : { text: (k === jetzt ? '✓ ' : '') + AMPEL_NAMEN[k], aktion: function () { B.fuehre('tabelle.ampel', k); } }; }), 'Ampel der Zeile');
    return true;
  });

  /* ---------- Objekte und Bilder, Teil 2 (nacht-band, Block 2) ---------- */
  TEXTE.drei = 'Zum Verteilen mindestens drei Elemente mit Shift-Klick wählen.';
  TEXTE.zwei = 'Zuerst das Vorbild anklicken, dann die anderen mit Shift-Klick dazu wählen.';
  TEXTE.bild = 'Zuerst ein Bild anklicken.';
  TEXTE.verhaeltnis = 'Das Bild hat keine eigene Breite oder Höhe; es steht schon im Originalverhältnis.';
  TEXTE.prozent = 'Bitte Werte über -100 und unter 100 % angeben (negativ erweitert den Rand); oben + unten und links + rechts zusammen unter 100 %.';
  TEXTE.masse = 'Für mindestens ein Element fehlt die Messung aus der Ansicht. Bitte die Elemente neu anklicken.';
  B.rechtecke = {};
  LW.an('ho-wahl', function (w) { if (w && w.q && w.rechteck) B.rechtecke[w.q] = w.rechteck; });
  LW.an('ho-quelle', function () { B.rechtecke = {}; });
  LW.an('ho-zu', function () { B.rechtecke = {}; });
  /* Datei wählen (Bild) -> Promise<dataUrl|null>; für Tests ersetzbar */
  B.dateiWaehlen = function (accept) {
    return new Promise(function (ok) {
      var e = document.createElement('input'); e.type = 'file'; e.accept = accept;
      e.addEventListener('change', function () {
        var f = e.files && e.files[0]; if (!f) return ok(null);
        if (/image/.test(accept) && LW.hoBildLesen) { LW.hoBildLesen(f).then(function (rb) { if (rb.fehler) toast(rb.fehler); ok(rb.fehler ? null : rb.url); }); return; }   // nacht/ablehnungen: ohne 8-MB-Grenze, jedes Format, das der Browser zeigt
        var r = new FileReader(); r.onload = function () { ok(String(r.result)); }; r.onerror = function () { ok(null); }; r.readAsDataURL(f);
      });
      e.click();
    });
  };
  function bildGrund() { return bildQ() ? true : TEXTE.bild; }
  def('bild.ersetzen', bildGrund, function () {
    var q = bildQ();
    return B.dateiWaehlen('image/*').then(function (d) { return d ? schreibe('Bild ersetzen', R.bildErsetzen(O().analyse(), q, d), { umbruch: true }) : false; });
  });
  def('bild.verhaeltnis', bildGrund, function () { return schreibe('Originalverhältnis', R.verhaeltnis(O().analyse(), bildQ()), { umbruch: true }); });
  def('bild.zuschneiden-prozent', bildGrund, function () {
    var a = O().analyse(), q = bildQ(), j = R.zuschnittLies(a, q);
    return B.formular('Bild zuschneiden (Prozent des Bildes; negativ = Rand erweitern)', [{ name: 'oben', label: 'Oben (%)', wert: String(j.oben) }, { name: 'rechts', label: 'Rechts (%)', wert: String(j.rechts) }, { name: 'unten', label: 'Unten (%)', wert: String(j.unten) }, { name: 'links', label: 'Links (%)', wert: String(j.links) }], 'Zuschneiden').then(function (r) {
      return r ? schreibe('Bild zuschneiden', R.zuschneiden(O().analyse(), q, r), { umbruch: true }) : false;
    });
  });
  def('bild.loesen', bildGrund, function () { if (!B.zieh) return LW.fuehreAus('objekt.frei'); toast('Frei verschieben ist schon an: Bild mit der Maus ziehen.'); return true; });
  def('bild.einsetzen', bildGrund, function () { return mitObjekten('Bild in den Text setzen', function (a, qs) { return R.stile(a, qs, { position: null, left: null, top: null, 'z-index': null }); }); });
  def('objekt.lage', wahlGrund, function () {
    var a = O().analyse(), q = O().wahl().q, w = function (n) { return R.stilWert(a, q, n) || ''; };
    return B.formular('Lage und Grösse', [{ name: 'breite', label: 'Breite (z. B. 120px, 6cm, 50%; leer = wie in der Datei)', wert: w('width') }, { name: 'hoehe', label: 'Höhe', wert: w('height') },
      { name: 'links', label: 'Nach rechts verschieben (left)', wert: w('left') }, { name: 'oben', label: 'Nach unten verschieben (top)', wert: w('top') }], 'Übernehmen').then(function (r) {
      return r ? schreibe('Lage und Grösse', R.lage(O().analyse(), q, r), { umbruch: true }) : false;
    });
  });
  alias('panel:objekt-mass', 'objekt.lage');
  function gemessen(qs) { var l = qs.map(function (q) { var r = B.rechtecke[q]; return r ? { q: q, x: r.x, y: r.y, b: r.b, h: r.h } : null; }); return l.every(Boolean) ? l : null; }
  [['h', 'Waagrecht verteilen'], ['v', 'Senkrecht verteilen']].forEach(function (x) {
    def('ausrichten.verteilen-' + x[0], function () { return B.mehr.length >= 3 ? true : TEXTE.drei; }, function () {
      var a = O().analyse(), l = gemessen(B.mehr); if (!l) { toast(TEXTE.masse); return false; }
      return schreibe(x[1], R.verteilen(a, l, x[0]), { umbruch: true });
    });
  });
  [['breite', 'Gleiche Breite'], ['hoehe', 'Gleiche Höhe'], ['groesse', 'Gleiche Grösse']].forEach(function (x) {
    def('ausrichten.gleich-' + x[0], function () { return B.mehr.length >= 2 ? true : TEXTE.zwei; }, function () {
      var a = O().analyse(), ref = B.rechtecke[B.mehr[0]]; if (!ref) { toast(TEXTE.masse); return false; }
      return schreibe(x[1], R.gleichGross(a, ref, B.mehr.slice(1), x[0]), { umbruch: true });
    });
  });

  /* ---------- Lesende Prüfungen, Teil 2 (nacht-band, Block 2): nichts wird geschrieben ---------- */
  function zeigeQ(q) { return q ? function () { O().waehle(q); } : null; }
  def('barrierefrei.pruefen', function () { return LW.barrierefrei ? true : 'Die Barrierefreiheit-Prüfung ist nicht geladen.'; }, function () {
    var a = O().analyse(), eigen = R.barrierefreiHtml(a);
    return mitKopie(function (d) { return LW.barrierefrei.pruefe(d); }, { ohneVerteilen: true }).then(function (l) {
      var z = eigen.map(function (x) { return { art: x.art === 'muss' ? 'fehler' : 'hinweis', text: x.text, zeigen: zeigeQ(x.q) }; })
        .concat((l || []).map(function (x) { return { art: x.art === 'muss' ? 'fehler' : 'hinweis', text: x.text + (x.hilfe ? ' – ' + x.hilfe : '') }; }));
      B.letzteBarriere = { html: eigen.length, werkzeug: (l || []).length };
      ui.bericht('Barrierefreiheit (nur lesen)', z, { einleitung: eigen.length + ' Stellen aus den HTML-Regeln (mit «Zeigen»), ' + (l || []).length + ' aus den Regeln des Werkzeugs (auf einer Kopie gemessen, ohne Sprung).' });
      return true;
    }, function (e) { toast('Prüfen ging nicht: ' + (e && e.message || e)); return false; });
  });
  def('sprache.lesbarkeit', function () { return LW.sprache && LW.sprache.lesbarkeit ? true : 'Die Sprachfunktionen sind nicht geladen.'; }, function () {
    var a = O().analyse(), text = R.textBloecke(a).map(function (b) { return b.text; }).join('\n'), r = LW.sprache.lesbarkeit(text);
    if (!r.woerter) { toast('Kein Text zum Auswerten.'); return false; }
    function z(x, st) { return (Math.round(x * Math.pow(10, st)) / Math.pow(10, st)).toLocaleString('de-CH', { minimumFractionDigits: st, maximumFractionDigits: st }); }
    var l = [{ art: 'ok', text: 'Sätze: ' + r.saetze }, { art: 'ok', text: 'Wörter: ' + r.woerter }, { art: 'ok', text: 'Mittlere Satzlänge: ' + z(r.satzlaenge, 1) + ' Wörter' }, { art: 'ok', text: 'Mittlere Silbenzahl je Wort: ' + z(r.silbenProWort, 2) }];
    if (r.flesch !== undefined) { l.push({ art: 'ok', text: 'Flesch (deutsch, nach Amstad): ' + z(r.flesch, 0) + ' (höher = leichter)' }); l.push({ art: 'ok', text: 'Wiener Sachtextformel 1: ' + z(r.wstf1, 1) + ' (4 = leicht, 15 = schwer)' }); }
    B.letzteLesbarkeit = r;
    ui.bericht('Lesbarkeit (ganze Datei)', l, { einleitung: 'Gezählt wird der sichtbare Text der HTML-Datei (ohne Skript und Stil). Richtwerte für Sachtexte, keine Noten.' });
    return true;
  });
  def('stilsuche.zeigen', function () { return LW.stilsuche ? true : 'Die Stilsuche ist nicht geladen.'; }, function () {
    return mitKopie(function (d) { return LW.stilsuche.finde(d); }, { ohneVerteilen: true }).then(function (f) {
      f = f || []; B.letzteStilsuche = f.length;
      ui.bericht('Stilsuche (nur lesen)', f.slice(0, 300).map(function (x) { var k = String(x.kontext || ''), v = Math.max(0, x.start - 20); return { art: 'hinweis', text: x.name + ': …' + k.slice(v, x.ende + 20).replace(/\s+/g, ' ') + '…' }; }),
        { einleitung: f.length + ' Fundstellen. Ändern im Original: mit Suchen und Ersetzen (⌘F) oder direkt im Text; ein Knopf «Alle korrigieren» ist hier nicht gebaut.' });
      return true;
    }, function (e) { toast('Stilsuche ging nicht: ' + (e && e.message || e)); return false; });
  });
  def('sprache.pruefen', function () { return LW.sprache && LW.sprache.ladeRechtschreibung ? true : 'Die Rechtschreibung ist nicht geladen.'; }, function () {
    var fp = ui.fortschritt ? ui.fortschritt('Die Rechtschreibung wird geladen …') : null;
    return LW.sprache.ladeRechtschreibung().then(function () {
      if (fp) fp.weg();
      var a = O().analyse(), woerter = {}, reihe = [];
      R.textBloecke(a).forEach(function (b) { LW.sprache.pruefe(b.text, { ohneVorschlaege: true }).forEach(function (t) { if (!woerter[t.wort]) { woerter[t.wort] = { wort: t.wort, q: b.q, n: 0 }; reihe.push(woerter[t.wort]); } woerter[t.wort].n++; }); });
      B.letzteRechtschreibung = reihe.length;
      ui.bericht('Rechtschreibung (nur lesen)', reihe.slice(0, 200).map(function (w) { var v = []; try { v = LW.sprache.vorschlaege(w.wort).slice(0, 4); } catch (e) { v = []; } return { art: 'hinweis', text: w.wort + (w.n > 1 ? ' (' + w.n + '×)' : '') + (v.length ? ' – Vorschläge: ' + v.join(', ') : ' – keine Vorschläge'), zeigen: zeigeQ(w.q) }; }),
        { einleitung: reihe.length + ' unbekannte Wörter' + (reihe.length > 200 ? ' (die ersten 200)' : '') + '. Ändern: im Text oder mit Suchen und Ersetzen (⌘F). Eigene Wörter gelten wie im Werkzeug.' });
      return true;
    }, function (e) { if (fp) fp.weg(); toast('Die Rechtschreibung liess sich nicht laden: ' + (e && e.message || e)); return false; });
  });

  /* ---------- Block 3 (nacht-band): Seite (quer, Papier, Ränder, Titel, Seitenzahl), Fussnoten, Nummerierung ---------- */
  TEXTE.ol = 'Zuerst in eine nummerierte Liste klicken.';
  TEXTE.liste = 'Zuerst in eine Liste klicken.';
  TEXTE.eins = 'Die Liste beginnt schon bei 1.';
  TEXTE.name = 'Bitte einen Namen angeben (höchstens 40 Zeichen).';
  TEXTE.fn = 'Diese Fussnote gibt es nicht mehr.';
  /* mac-cknoepfe: Hier setzte «if (!TEXTE.aufbau)» den head/body-Satz als Text für «aufbau». Damit zeigte jeder Fehler «aufbau» diesen Satz,
     auch wenn die Datei head und body hat (z. B. «Formatierung löschen» in modell.html, Endmessung). Jetzt entscheidet meldung() nach der Datei. */
  TEXTE.kopf = 'Die Datei hat keinen head- und keinen body-Teil.';
  /* Änderung im head (Stilblock, title, Regel) oder nur an Attributen: alles im body rückt um gleich viele Elemente (auch 0, aber an andere Stellen); die Wahl wandert mit */
  function wahlVerschoben(a, neu) {
    var w = O().wahl(); if (!w || !w.q || typeof neu !== 'string') return undefined;
    try { var b = Q().analysiere(neu), d = b.el.length - a.el.length; return { waehle: b.el[w.q + d - 1].sourceCodeLocation.startOffset }; } catch (e) { return undefined; }
  }
  B.wahlVerschoben = wahlVerschoben;
  function kn(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function at(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function seitenGrund() { return R.seiten(O().analyse()).length ? true : TEXTE.seite; }
  function aktSeite() { var a = O().analyse(), w = O().wahl(); return w && w.q ? R.seiteVon(a, w.q) : 0; }
  def('seite.quer', seiteGrund, function (arg) {
    var a = O().analyse(), p = aktSeite(), quer = R.attr(a, p, 'data-lw-seite') === 'quer';
    if ((arg === 'hoch' && !quer) || (arg === 'quer' && quer)) { toast('Die Seite steht schon so.'); return false; }
    var neu = R.seiteQuer(a, p); return schreibe(quer ? 'Seite hoch' : 'Seite quer', neu, wahlVerschoben(a, neu));
  }, { gedrueckt: function () { var p = aktSeite(); return !!(p && R.attr(O().analyse(), p, 'data-lw-seite') === 'quer'); } });
  var PAPIER_NAMEN = { A4: 'A4 (210 × 297 mm, wie die Datei)', A5: 'A5 (148 × 210 mm)', A3: 'A3 (297 × 420 mm)', Letter: 'Letter (216 × 279 mm)' };
  def('seite.format', seitenGrund, function (arg) {
    var name = arg && (arg.papier || arg);
    if (typeof name === 'string') { var a = O().analyse(), neu = R.papier(a, name); return schreibe('Papierformat ' + name, neu, wahlVerschoben(a, neu)); }
    var jetzt = R.papierLies(O().analyse());
    menuBei(document.activeElement, Object.keys(PAPIER_NAMEN).map(function (k) { return { text: (k === jetzt ? '✓ ' : '') + PAPIER_NAMEN[k], aktion: function () { B.fuehre('seite.format', k); } }; }), 'Papierformat (alle Seiten)');
    return true;
  });
  def('panel:seitenformat', seitenGrund, function (arg) {
    if (arg === 'hoch' || arg === 'quer') return B.fuehre('seite.quer', arg);
    var p = aktSeite(), quer = p && R.attr(O().analyse(), p, 'data-lw-seite') === 'quer';
    var e = p ? [{ text: (quer ? '' : '✓ ') + 'Hochformat (diese Seite)', aktion: function () { B.fuehre('seite.quer', 'hoch'); } }, { text: (quer ? '✓ ' : '') + 'Querformat (diese Seite)', aktion: function () { B.fuehre('seite.quer', 'quer'); } }, 'trenner'] : [];
    e.push({ text: 'Papierformat …', aktion: function () { B.fuehre('seite.format'); } });
    menuBei(document.activeElement, e, 'Seitenformat'); return true;
  });
  def('panel:raender', seitenGrund, function () {
    var a = O().analyse(), p = aktSeite(), alle = R.raenderLies(a), f = function (k) { return R.stilWert(a, p, { oben: 'padding-top', rechts: 'padding-right', unten: 'padding-bottom', links: 'padding-left' }[k]) || ''; };
    var felder = [{ name: 'bereich', label: 'Gilt für', art: 'wahl', optionen: p ? [['alle', 'Alle Seiten'], ['seite', 'Nur die gewählte Seite']] : [['alle', 'Alle Seiten']], wert: 'alle' }];
    ['oben', 'rechts', 'unten', 'links'].forEach(function (k) { felder.push({ name: k, label: k.charAt(0).toUpperCase() + k.slice(1) + ' (mm; leer = wie in der Datei)', wert: alle[k] || (p ? f(k).replace(/mm$/, '') : '') }); });
    return B.formular('Seitenränder', felder, 'Übernehmen').then(function (r) {
      if (!r) return false; var b = O().analyse();
      if (r.bereich === 'seite' && p) return schreibe('Seitenränder dieser Seite', R.raenderSeite(b, p, r));
      var neu = R.raender(b, r); return schreibe('Seitenränder', neu, wahlVerschoben(b, neu));
    });
  });
  def('panel:titel', function () { return true; }, function () {
    return ui.eingabe('Titel des Dokuments', 'Titel (steht im Browser-Reiter und in der PDF)', R.titelLies(O().analyse()), 'Übernehmen').then(function (v) {
      if (v === null || v === undefined) return false; var a = O().analyse(), neu = R.titel(a, v); return schreibe('Titel', neu, wahlVerschoben(a, neu));
    });
  });
  def('panel:seitenzahl', function () { return true; }, function () { var n = R.seiten(O().analyse()).length; toast(n ? n + (n === 1 ? ' Seite' : ' Seiten') + ' (section/div mit Klasse «page»).' : TEXTE.seite); return true; });
  /* Fussnoten */
  function fnBei() { var a = O().analyse(), w = O().wahl(); if (!w || !w.q) return null; for (var n = kn(a, w.q); n && n.tagName; n = n.parentNode) { var id = at(n, 'data-lw-fnref'); if (id == null) id = at(n, 'data-lw-fn'); if (id != null) return id; } return null; }
  def('fussnote.einfuegen', function () { return true; }, function () {
    return stelle(true).then(function (z) {
      if (z.erz) return (O().fnOrdnung ? O().fnOrdnung() : Promise.resolve(null)).then(function (ord) {   // nacht-ls107b: Position der Schreibmarke unter den Verweisen der Ansicht (vor dem Dialog gemessen)
        return ui.eingabe('Fussnote einfügen', 'Text der Fussnote (der Verweis kommt in den Text des Skripts, die Notiz in den Fussnotenkasten der Datei)', '', 'Einfügen').then(function (v) { return v && v.trim() ? schreibe('Fussnote einfügen', R.fussnoteErz(z.a, z.erz, v, ord), { umbruch: true }) : false; });
      });   // nacht-ls107b
      if (z.fehler) return schreibe('Fussnote', z);
      return ui.eingabe('Fussnote einfügen', 'Text der Fussnote', '', 'Einfügen').then(function (v) { return v && v.trim() ? schreibe('Fussnote einfügen', R.fussnoteEin(O().analyse(), z.m, v), { umbruch: true }) : false; });
    });
  });
  def('fussnote.bearbeiten', function () { return fnBei() != null ? true : 'Zuerst eine Fussnote (Nummer im Text oder Text unten) anklicken.'; }, function (arg) {
    var id = (arg && arg.id) || fnBei(), f = R.fussnoten(O().analyse()).filter(function (x) { return x.id === String(id); })[0];
    if (!f) { toast(TEXTE.fn); return false; }
    return ui.eingabe('Fussnote ' + id + ' bearbeiten', 'Text der Fussnote (leer = Fussnote samt Nummer im Text löschen)', f.text, 'Übernehmen').then(function (v) {
      if (v === null || v === undefined) return false; var a = O().analyse();
      return v.trim() ? schreibe('Fussnote bearbeiten', R.fussnoteText(a, id, v)) : schreibe('Fussnote löschen', R.fussnoteWeg(a, id), { umbruch: true });
    });
  });
  def('fussnoten.zeigen', function () { return true; }, function () {
    var a = O().analyse(), l = R.fussnoten(a); if (!l.length) { toast('Die Datei hat keine Fussnoten (data-lw-fn).'); return false; }
    var nr = {}, z = 0; a.el.forEach(function (n) { var id = at(n, 'data-lw-fnref'); if (id != null && !nr[id]) nr[id] = ++z; });
    menuBei(document.activeElement, l.map(function (f) { return { text: (nr[f.id] || '–') + ' ' + f.text.slice(0, 60), aktion: function () { O().waehle(f.ref || f.note); } }; }), 'Fussnoten (' + l.length + ')');
    return true;
  });
  def('fussnote.band', function () { return true; }, function () {
    menuBei(document.activeElement, [{ text: 'Fussnote an der Schreibmarke einfügen …', aktion: function () { B.fuehre('fussnote.einfuegen'); } }, { text: 'Alle Fussnoten zeigen', aktion: function () { B.fuehre('fussnoten.zeigen'); } }], 'Fussnote');
    return true;
  });
  /* Nummerierung */
  function listeQ(tag) { var a = O().analyse(), w = O().wahl(); if (!w || !w.q) return 0; var q = R.listeVon(a, w.q); return q && (!tag || kn(a, q).tagName === tag) ? q : 0; }
  function olGrund() { return listeQ('ol') ? true : TEXTE.ol; }
  function listeGrund() { return listeQ() ? true : TEXTE.liste; }
  var LISTENFORMATE = [['1', '1, 2, 3'], ['a', 'a, b, c'], ['A', 'A, B, C'], ['i', 'i, ii, iii'], ['I', 'I, II, III']];
  def('nummerierung.bearbeiten', olGrund, function () {
    var a = O().analyse(), q = listeQ('ol');
    return B.formular('Liste bearbeiten', [{ name: 'typ', label: 'Zahlenformat', art: 'wahl', optionen: LISTENFORMATE, wert: R.attr(a, q, 'type') || '1' }, { name: 'start', label: 'Beginnt bei', wert: R.attr(a, q, 'start') || '1' }], 'Übernehmen').then(function (r) {
      return r ? schreibe('Liste bearbeiten', R.listeBearbeiten(O().analyse(), q, r.typ, r.start)) : false;
    });
  });
  def('nummerierung.neuBeginnen', olGrund, function () { return schreibe('Nummerierung neu beginnen', R.neuBeginnen(O().analyse(), listeQ('ol'))); });
  def('nummerierung.neu', listeGrund, function () {
    var q = listeQ();
    return ui.eingabe('Neue Liste aus dieser Liste', 'Name (andere Listen können dann so aussehen wie diese)', 'Liste ' + (R.listenNamen(O().analyse()).length + 1), 'Anlegen').then(function (v) { return v ? schreibe('Liste benennen', R.listeDefinieren(O().analyse(), q, v)) : false; });
  });
  def('nummerierung.anwenden', function () { var g = listeGrund(); if (g !== true) return g; return R.listenNamen(O().analyse()).length ? true : 'Es gibt noch keine benannte Liste. «Neue Liste aus dieser Liste» legt eine an.'; }, function (arg) {
    var q = listeQ(), name = arg && (arg.name || arg);
    if (typeof name === 'string') return schreibe('Liste anwenden', R.listeAnwenden(O().analyse(), q, name));
    menuBei(document.activeElement, R.listenNamen(O().analyse()).map(function (n) { return { text: n, aktion: function () { B.fuehre('nummerierung.anwenden', n); } }; }), 'Liste anwenden');
    return true;
  });
  def('panel:liste-segment', zielGrund, function (arg) {
    if (arg === 'punkte') return B.fuehre('liste.punkt'); if (arg === 'nummern') return B.fuehre('liste.nummer');
    if (arg === 'keine') { var q = listeQ(); if (!q) { toast('Hier ist keine Liste.'); return false; } return schreibe('Liste aufheben', R.listeAuf(O().analyse(), q), { umbruch: true }); }
    var q2 = listeQ(), t = q2 && kn(O().analyse(), q2).tagName;
    menuBei(document.activeElement, [['keine', 'Keine Liste', !t], ['punkte', 'Punkte', t === 'ul'], ['nummern', 'Nummern', t === 'ol']].map(function (x) { return { text: (x[2] ? '✓ ' : '') + x[1], aktion: function () { B.fuehre('panel:liste-segment', x[0]); } }; }), 'Liste');
    return true;
  });

  /* ---------- Block 4 (nacht-band): Rahmen gestalten, Gestaltung kopieren/einfügen/entfernen, Objektformate, Umfluss Kontur, Ebene ausblenden, Formatvorlagen ---------- */
  TEXTE.wert = 'Ein Wert ist ungültig (keine ; { } < > " erlaubt; Deckkraft 0 bis 100; Ecken und Innenabstand als Längen wie 2mm oder 4px).';
  TEXTE.direkt = 'Der Absatz hat weder eine direkte Formatierung (style) noch ein Zeichenformat (fett, kursiv, unterstrichen, durchgestrichen), das den ganzen Text deckt; es gibt nichts zu übernehmen.';
  var GEST_FELDER = [['background-color', 'Füllung (z. B. #f3ece4; leer = wie in der Datei)'], ['border', 'Kontur (z. B. 1px solid #8a6a4a; «keine»)'], ['border-radius', 'Ecken (z. B. 3mm)'],
    ['opacity', 'Deckkraft in % (leer = 100)'], ['padding', 'Innenabstand (z. B. 4mm oder 2mm 4mm)'], ['box-shadow', 'Schatten («ja» = leichter Schatten, oder CSS-Wert)']];
  function gestFelder(werte) { return GEST_FELDER.map(function (x) { var v = werte[x[0]]; if (x[0] === 'opacity' && v != null) v = String(Math.round(parseFloat(v) * 100)); return { name: x[0], label: x[1], wert: v == null ? '' : v }; }); }
  def('rahmen.gestalten', wahlGrund, function () {
    var a = O().analyse(), q = O().wahl().q || B.mehr[0];
    return B.formular('Rahmen gestalten', gestFelder(R.gestaltungLies(a, q)), 'Übernehmen').then(function (r) { return r ? mitObjekten('Rahmen gestalten', function (b, qs) { return R.gestalten(b, qs, r); }, { umbruch: true }) : false; });
  });
  alias('panel:rahmenstil', 'rahmen.gestalten');
  B.gestaltung = null;
  def('rahmen.stil-kopieren', wahlGrund, function () {
    var a = O().analyse(), g = R.gestaltungLies(a, O().wahl().q || B.mehr[0]), n = Object.keys(g).length;
    B.gestaltung = g;
    toast(n ? 'Gestaltung kopiert (' + Object.keys(g).join(', ') + '). Jetzt das Ziel anklicken und «Gestaltung einfügen».' : 'Das Element hat keine eigene Gestaltung im style-Attribut (sein Aussehen kommt aus den Regeln der Datei). «Gestaltung einfügen» nimmt am Ziel die eigene Gestaltung weg.', 'hinweis');
    return true;
  }, { gedrueckt: function () { return !!B.gestaltung; } });
  def('rahmen.stil-einfuegen', function () { var g = wahlGrund(); if (g !== true) return g; return B.gestaltung ? true : 'Zuerst «Gestaltung kopieren» an einem Element.'; }, function () {
    var g = B.gestaltung; return mitObjekten('Gestaltung einfügen', function (a, qs) { return R.gestaltungEinsetzen(a, qs, g); }, { umbruch: true });
  });
  def('rahmen.stil-entfernen', wahlGrund, function () { return mitObjekten('Gestaltung entfernen', R.gestaltungWeg, { umbruch: true }); });
  /* Objektformate */
  function ofNamen() { return R.objektformate(O().analyse()).map(function (f) { return f.name; }); }
  function ofGrund() { var g = wahlGrund(); if (g !== true) return g; return ofNamen().length ? true : 'Es gibt noch kein Objektformat. «Neues Format aus Auswahl» legt eines an.'; }
  function ofVon() { var a = O().analyse(), w = O().wahl(); return w && w.q ? R.attr(a, w.q, 'data-lw-objektformat') : null; }
  function mitOfStil(titel, fn) { return objekte().then(function (z) { if (z.fehler) return schreibe(titel, z); var neu = fn(z.a, z.qs); return schreibe(titel, neu, wahlVerschoben(z.a, neu)); }); }
  def('objektformat.neu', wahlGrund, function () {
    return ui.eingabe('Neues Objektformat', 'Name (die Gestaltung des Elements wird zum Format)', 'Format ' + (ofNamen().length + 1), 'Anlegen').then(function (v) {
      if (!v) return false; var a = O().analyse(), neu = R.objektformatNeu(a, O().wahl().q || B.mehr[0], v); return schreibe('Neues Objektformat', neu, wahlVerschoben(a, neu));
    });
  });
  function ofMenu(titel, fn) { var jetzt = ofVon(); menuBei(document.activeElement, ofNamen().map(function (n) { return { text: (n === jetzt ? '✓ ' : '') + n, aktion: function () { fn(n); } }; }), titel); return true; }
  def('objektformat.anwenden', ofGrund, function (arg) {
    var name = arg && (arg.name || arg);
    if (typeof name === 'string') return mitObjekten('Objektformat anwenden', function (a, qs) { return R.objektformatAnwenden(a, qs, name); });
    return ofMenu('Objektformat anwenden', function (n) { B.fuehre('objektformat.anwenden', n); });
  });
  alias('objektformat.schnell', 'objektformat.anwenden');
  def('objektformat.loesen', function () { var g = wahlGrund(); if (g !== true) return g; return ofVon() ? true : 'Das gewählte Element hat kein Objektformat.'; }, function () { return mitObjekten('Objektformat lösen', R.objektformatLoesen); });
  def('objektformat.abweichungenLoeschen', function () { var g = wahlGrund(); if (g !== true) return g; return ofVon() ? true : 'Das gewählte Element hat kein Objektformat.'; }, function () { return mitObjekten('Abweichungen löschen', R.gestaltungWeg); });
  def('objektformat.bearbeiten', function () { return ofNamen().length ? true : 'Es gibt noch kein Objektformat. «Neues Format aus Auswahl» legt eines an.'; }, function (arg) {
    var name = (arg && (arg.name || arg)) || ofVon();
    if (typeof name !== 'string') return ofMenu('Objektformat bearbeiten', function (n) { B.fuehre('objektformat.bearbeiten', n); });
    var f = R.objektformate(O().analyse()).filter(function (x) { return x.name === name; })[0]; if (!f) { toast(TEXTE.leer); return false; }
    return B.formular('Objektformat «' + name + '» bearbeiten (gilt für alle Elemente mit diesem Format)', gestFelder(f.werte), 'Übernehmen').then(function (r) {
      if (!r) return false; var a = O().analyse(), neu = R.objektformatBearbeiten(a, name, r); return schreibe('Objektformat bearbeiten', neu, wahlVerschoben(a, neu));
    });
  });
  /* Umfluss passend; Ebene ein-/ausblenden */
  def('umfluss.kontur', wahlGrund, function () { return mitObjekten('Umfluss: passend', function (a, qs) { return R.umflussKontur(a, qs[0]); }, { umbruch: true }); });
  def('ebene.sichtbar', hatEbenen, function () {
    return ebeneWaehlen('Ebene ein-/ausblenden', function (n) {
      var a = O().analyse(), qs = R.inEbene(a, n), aus = qs.every(function (q) { return R.attr(a, q, 'data-lw-ausgeblendet') != null; });
      var neu = R.attrsMitStil(a, qs, 'data-lw-ausgeblendet', aus ? null : '', 'ausgeblendet'), o = wahlVerschoben(a, neu) || {}; o.ansicht = 'struktur';
      schreibe(aus ? 'Ebene einblenden' : 'Ebene ausblenden', neu, o);
    });
  });
  /* Formatvorlage aus dem Absatz neu definieren; Zeilenabstand der Vorlage */
  function absatzQ() { var w = O().wahl(); return w && w.q ? w.q : 0; }
  function cssGrund() { if (!LW.hoCss) return 'Stilregeln (35j) fehlen.'; return absatzQ() ? true : TEXTE.wahl; }
  def('vorlage.neu-definieren', cssGrund, function () {
    var a = O().analyse(), q = absatzQ(), v = R.vorlageVon(a, q), neu = R.vorlageNeuDefinieren(a, q);
    if (!R.istFehler(neu)) toast('Die Regel «' + v.selektor + '» hat jetzt die Formatierung dieses Elements; sie gilt für alle Elemente mit dieser Vorlage.', 'hinweis');
    return schreibe('Formatvorlage neu definieren', neu, wahlVerschoben(a, neu));
  });
  def('text.zeilenabstand-vorlage', cssGrund, function (arg) {
    var go = function (v) {
      v = String(v || '').trim().replace(',', '.'); if (!/^(normal|\d+(\.\d+)?(px|pt|em|rem|%)?)$/.test(v)) { toast('Bitte eine Zahl (z. B. 1.4) oder eine Länge (z. B. 14pt) angeben.'); return false; }
      var a = O().analyse(), neu = R.vorlageSetze(a, absatzQ(), { 'line-height': v }); return schreibe('Zeilenabstand der Formatvorlage', neu, wahlVerschoben(a, neu));
    };
    if (arg != null && typeof arg !== 'object') return go(arg);
    var v0 = R.vorlageVon(O().analyse(), absatzQ());
    return ui.eingabe('Zeilenabstand der Formatvorlage', 'Zeilenabstand für «' + (v0 ? v0.selektor : '?') + '» (z. B. 1.4 oder 14pt)', '1.4', 'Übernehmen').then(function (v) { return v ? go(v) : false; });
  });

  /* ---------- Block 5 (nacht-band): Textanpassung, Anker, Wählen, Bausteine, Link am Objekt, Form, Video/Ton, Bild frei ---------- */
  TEXTE.autofit = 'Das gewählte Element hat keine Textanpassung aus dem Band (data-lw-autofit).';
  TEXTE.anker = 'Das Objekt steht nicht in einem Absatz (p, li, Überschrift, Zelle) bzw. hat keinen Anker.';
  TEXTE.ziele = 'Die Datei hat keine Überschriften mit id (Sprungziele). Zuerst «Sprungziel» an Überschriften setzen.';
  TEXTE.form = 'Zuerst eine Form (SVG aus «Form einfügen») anklicken.';
  TEXTE.medium = 'Zuerst ein Video oder einen Ton (video, audio) anklicken.';
  function wq() { var w = O().wahl(); return (w && w.q) || B.mehr[0] || 0; }
  def('rahmen.autofit-form', wahlGrund, function () { return mitObjekten('Form an Text anpassen', R.autofitForm, { umbruch: true }); },
    { gedrueckt: function () { var q = wq(); return !!(q && R.attr(O().analyse(), q, 'data-lw-autofit') != null); } });
  def('rahmen.autofit-aus', wahlGrund, function () { return mitObjekten('Textanpassung aus', R.autofitAus, { umbruch: true }); });
  def('rahmen.autofit', wahlGrund, function () {
    var an = R.attr(O().analyse(), wq(), 'data-lw-autofit') != null;
    menuBei(document.activeElement, [{ text: (an ? '✓ ' : '') + 'Form an Text anpassen (Höhe folgt dem Text)', aktion: function () { B.fuehre('rahmen.autofit-form'); } }, { text: (an ? '' : '✓ ') + 'Nicht anpassen (Höhe der Datei)', aktion: function () { B.fuehre('rahmen.autofit-aus'); } }], 'Textanpassung');
    return true;
  });
  /* Wählen: das umgebende Element (wie Esc im Werkzeug); Objekt zeigen per Nummer */
  def('objekt.waehlen', wahlGrund, function () {
    var a = O().analyse(), n = a.el[wq() - 1], e = n && n.parentNode;
    if (!e || !e.lwQ || /^(body|html)$/.test(e.tagName)) { toast('Es gibt kein umgebendes Element mehr (die Seite ist schon gewählt).'); return false; }
    O().waehle(e.lwQ); return true;
  });
  def('objekt.zeige', function () { return true; }, function (arg) { var q = +(arg && (arg.q || arg)); if (!(q >= 1 && q <= O().analyse().el.length)) { toast('Das Objekt gibt es nicht mehr.'); return false; } O().waehle(q); return true; });
  /* Anker */
  def('objekt.anker-ueber', wahlGrund, function () { var a = O().analyse(), q = wq(), p = R.absatzUm(a, q), neu = R.ankerUeber(a, q); return schreibe('Über dem Text verankern', neu, typeof neu === 'string' && p ? { waehle: Q().analysiere(neu).el[p - 1].sourceCodeLocation.startOffset, umbruch: true } : { umbruch: true }); });
  def('objekt.anker-eigen', wahlGrund, function () { return mitObjekten('An Absatz verankert', function (a, qs) { return R.ankerEigen(a, qs[0]); }, { umbruch: true }); });
  def('objekt.anker-loesen', wahlGrund, function () { return mitObjekten('Anker lösen', function (a, qs) { return R.ankerLoesen(a, qs[0]); }, { umbruch: true }); });
  /* Bausteine zum Nachschlagen: nach dem gewählten Element (sonst am Ende der ersten Seite bzw. des body) */
  function bausteinOrt(a) { var q = wq(); if (q) return { q: q, wo: 'nach' }; var s = R.seiten(a); if (s.length) return { q: s[0], wo: 'ende' }; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') return { q: i + 1, wo: 'ende' }; return null; }
  function bausteinEin(art) { var a = O().analyse(), o = bausteinOrt(a); if (!o) { toast(TEXTE.seite); return false; } return schreibe(R.BAUSTEINE[art].titel + ' einfügen', R.baustein(a, o.q, art, o.wo), { umbruch: true }); }
  def('glossar.einfuegen', function () { return true; }, function () { return bausteinEin('glossar'); });
  def('literatur.einfuegen', function () { return true; }, function () { return bausteinEin('literatur'); });
  def('sprungkarten.einfuegen', function () { return true; }, function () { return bausteinEin('sprungkarten'); });
  def('nachschlagen.einfuegen', function () { return true; }, function (arg) {
    var art = arg && (arg.art || arg); if (typeof art === 'string' && R.BAUSTEINE[art]) return bausteinEin(art);
    menuBei(document.activeElement, Object.keys(R.BAUSTEINE).map(function (k) { return { text: R.BAUSTEINE[k].titel, aktion: function () { B.fuehre('nachschlagen.einfuegen', k); } }; }), 'Nachschlagen einfügen');
    return true;
  });
  alias('nachschlagen.galerie', 'nachschlagen.einfuegen');
  /* Link am Objekt */
  def('objekt.link', wahlGrund, function (arg) {
    var go = function (v) { var a = O().analyse(), q = wq(), neu = R.objektLink(a, q, v), l = R.objektLinkVon(a, q); return schreibe(String(v).trim() ? 'Link am Objekt' : 'Link entfernen', neu, typeof neu === 'string' ? { waehle: Q().analysiere(neu).el[(l ? (String(v).trim() ? q : q - 1) : q + 1) - 1].sourceCodeLocation.startOffset } : undefined); };
    if (typeof arg === 'string') return go(arg);
    var a = O().analyse(), l = R.objektLinkVon(a, wq());
    return ui.eingabe('Link am Objekt', 'Adresse (https://…) oder Sprungziel (#id); leer = Link entfernen', l ? R.attr(a, l, 'href') || '' : 'https://', 'Übernehmen').then(function (v) { return v === null || v === undefined || v === 'https://' ? false : go(v); });
  });
  /* Form, Video/Ton */
  def('form.eigenschaften', function () { var a = O().analyse(), q = wq(); return q && a.el[q - 1].tagName === 'svg' && R.formTeile(a, q).length ? true : TEXTE.form; }, function () {
    var a = O().analyse(), q = wq(), t = R.formTeile(a, q)[0];
    return B.formular('Form bearbeiten', [{ name: 'fuellung', label: 'Füllung (#RRGGBB, «keine»; leer = unverändert)', wert: R.attr(a, t, 'fill') || '' }, { name: 'linie', label: 'Linienfarbe', wert: R.attr(a, t, 'stroke') || '' }, { name: 'staerke', label: 'Linienstärke (px)', wert: R.attr(a, t, 'stroke-width') || '' }], 'Übernehmen').then(function (r) {
      return r ? schreibe('Form bearbeiten', R.formEigenschaften(O().analyse(), q, r)) : false;
    });
  });
  def('medium.eigenschaften', function () { var a = O().analyse(), q = wq(); return q && /^(video|audio)$/.test(a.el[q - 1].tagName) ? true : TEXTE.medium; }, function () {
    var a = O().analyse(), q = wq(), n = a.el[q - 1], hat = function (k) { return R.attr(a, q, k) != null; };
    var f = [{ name: 'autoplay', label: 'Automatisch starten', art: 'check', wert: hat('autoplay') }, { name: 'loop', label: 'Schleife', art: 'check', wert: hat('loop') }, { name: 'controls', label: 'Steuerung zeigen', art: 'check', wert: hat('controls') }, { name: 'muted', label: 'Stumm', art: 'check', wert: hat('muted') }];
    if (n.tagName === 'video') f.push({ name: 'poster', label: 'Vorschaubild (Adresse; leer = keines)', wert: R.attr(a, q, 'poster') || '' });
    return B.formular(n.tagName === 'video' ? 'Video bearbeiten' : 'Ton bearbeiten', f, 'Übernehmen').then(function (r) { return r ? schreibe('Video oder Ton bearbeiten', R.mediumEigenschaften(O().analyse(), q, r)) : false; });
  });
  def('bild.frei', seiteGrund, function () {
    var p = aktSeite();
    return B.dateiWaehlen('image/*').then(function (d) { return d ? schreibe('Bild frei einfügen', R.bildFrei(O().analyse(), p, d, ''), { umbruch: true }) : false; });
  });

  /* ---------- Block 6 (nacht-band): AutoText, Formel, Video/Ton einfügen, eigene HTML-Bausteine, Vorlesen, Vergleichen ---------- */
  TEXTE.formel = 'Zuerst eine Formel anklicken, die mit «Formel einfügen» entstanden ist (data-lw-formel).';
  TEXTE.autotext = 'Es gibt noch keine AutoText-Einträge. «AutoText verwalten» legt welche an.';
  /* AutoText: Einträge aus LW.autotext (gelten in allen Dokumenten) an der Schreibmarke einsetzen; Verwalten = Dialog des Werkzeugs (ändert nur die Einträge) */
  /* abc-C1 2b-8: mitgelieferte Standardbausteine (gängige Brief-Formeln), solange das Kürzel nicht von einem eigenen Eintrag belegt ist. Eigene Einträge stehen zuerst. */
  var AT_STANDARD = [{ kuerzel: 'sgdh', name: 'Anrede, förmlich', text: 'Sehr geehrte Damen und Herren' }, { kuerzel: 'fg', name: 'Grussformel', text: 'Freundliche Grüsse' }, { kuerzel: 'mfg', name: 'Grussformel, förmlich', text: 'Mit freundlichen Grüssen' },
    { kuerzel: 'dank', name: 'Dank für die Nachricht', text: 'Besten Dank für Ihre Nachricht.' }, { kuerzel: 'anh', name: 'Hinweis auf den Anhang', text: 'Im Anhang finden Sie die Unterlagen.' }];
  function atEigene() { try { return LW.autotext ? LW.autotext.liste() : []; } catch (e) { return []; } }
  function atStandard() { var belegt = {}; atEigene().forEach(function (e) { belegt[String(e.kuerzel).toLowerCase()] = 1; }); return AT_STANDARD.filter(function (e) { return !belegt[e.kuerzel]; }); }
  function atFinde(k) { var e = LW.autotext && LW.autotext.finde ? LW.autotext.finde(k) : null; return e || AT_STANDARD.filter(function (x) { return x.kuerzel === String(k).toLowerCase(); })[0] || null; }
  def('autotext.einfuegen', function () { return true; }, function (arg) {
    var k = arg && (arg.kuerzel || arg);
    if (typeof k === 'string') {
      var e = atFinde(k); if (!e) { toast('Diesen AutoText gibt es nicht.'); return false; }
      return stelle().then(function (z) { return z.fehler ? schreibe('AutoText', z) : schreibe('AutoText «' + e.name + '»', R.textAnStelle(z.a, z.m, e.text), { ansicht: 'struktur' }); });
    }
    var eig = atEigene(), std = atStandard(), it = function (e, mit) { return { text: e.name + ' (' + e.kuerzel + ')' + (mit ? ' · mitgeliefert' : ''), aktion: function () { B.fuehre('autotext.einfuegen', e.kuerzel); } }; };
    menuBei(document.activeElement, eig.map(function (e) { return it(e, false); }).concat(eig.length && std.length ? ['trenner'] : [], std.map(function (e) { return it(e, true); })), 'AutoText einfügen');
    return true;
  });
  def('autotext.zeigen', function () { return LW.befehle && LW.befehle['autotext.zeigen'] ? true : 'AutoText (82) fehlt.'; }, function () { return LW.befehle['autotext.zeigen'].ausfuehren(); });
  /* Formel: LaTeX -> Formelsatz des Werkzeugs (MathJax, lokal) -> PNG im Original, LaTeX bleibt in data-lw-formel */
  function formelBild(latex) {
    var F = LW.formeln;
    return F.setze(latex).then(function (satz) { return F.png(satz, 11); }).then(function (p) {
      return new Promise(function (ok, nein) { var r = new FileReader(); r.onload = function () { ok({ daten: String(r.result), bMm: p.bMm }); }; r.onerror = nein; r.readAsDataURL(p.blob); });
    });
  }
  function formelFrage(titel, start) { return ui.eingabe(titel, 'Formel in LaTeX-Schreibweise, z. B. a^2 + b^2 = c^2 oder \\frac{1}{2}', start || '', 'Übernehmen'); }
  def('formel.einfuegen', function () { return LW.formeln ? zielGrund() : 'Formeln (85) fehlen.'; }, function (arg) {
    var go = function (latex) {
      latex = String(latex || '').trim(); if (!latex) return false;
      return formelBild(latex).then(function (f) { return einsetzen('Formel einfügen', R.formelHtml(f.daten, latex, LW.formeln.altText(latex), f.bMm), 'nach'); }, function (e) { toast(String(e && e.message || e), 'fehler'); return false; });
    };
    return typeof arg === 'string' ? go(arg) : formelFrage('Formel einfügen').then(function (v) { return v ? go(v) : false; });
  });
  function formelQ() { var w = O().wahl(), a = O().analyse(); return w && w.q && R.attr(a, w.q, 'data-lw-formel') != null ? w.q : 0; }
  def('formel.bearbeiten', function () { return !LW.formeln ? 'Formeln (85) fehlen.' : formelQ() ? true : TEXTE.formel; }, function (arg) {
    var q = formelQ(), alt = R.attr(O().analyse(), q, 'data-lw-formel');
    var go = function (latex) {
      latex = String(latex || '').trim(); if (!latex || latex === alt) return false;
      return formelBild(latex).then(function (f) { return schreibe('Formel bearbeiten', R.formelErsetzen(O().analyse(), q, f.daten, latex, LW.formeln.altText(latex), f.bMm)); }, function (e) { toast(String(e && e.message || e), 'fehler'); return false; });
    };
    return typeof arg === 'string' ? go(arg) : formelFrage('Formel bearbeiten', alt).then(function (v) { return v ? go(v) : false; });
  });
  /* Video oder Ton einfügen (über eine Adresse) */
  def('medium.einfuegen', zielGrund, function (arg) {
    var go = function (v) { var h = R.mediumHtml(v); if (R.istFehler(h)) { toast('Bitte eine Video- oder Tondatei wählen oder eine Adresse angeben: eine Datei neben der HTML (z. B. film.mp4) oder https://…'); return false; } return einsetzen(/^<audio/.test(h) ? 'Ton einfügen' : 'Video einfügen', h, 'nach'); };
    if (typeof arg === 'string') return go(arg);
    var adresse = function () { return ui.eingabe('Video oder Ton einfügen', 'Adresse der Datei: neben der HTML (z. B. film.mp4, ton.mp3) oder https://…', '', 'Einfügen').then(function (v) { return v ? go(v) : false; }); };
    var einbetten = function () { return B.dateiWaehlen('video/*,audio/*').then(function (d) { return d ? go(d) : false; }); };   // nacht/ablehnungen: eingebettet in die HTML-Datei
    return new Promise(function (ok) {
      var gewaehlt = false;
      ui.dialog({ titel: 'Video oder Ton einfügen', breite: 460, inhalt: ui.el('p', { text: 'Die Datei in die HTML einbetten (wie Word: die HTML wird um die Grösse der Datei grösser) oder über eine Adresse verknüpfen?' }),
        knoepfe: [{ text: 'Abbrechen', art: 'ghost' },
          { text: 'Adresse …', aktion: function () { gewaehlt = true; ok(adresse()); } },
          { text: 'Datei einbetten …', art: 'haupt', aktion: function () { gewaehlt = true; ok(einbetten()); } }],
        beimSchliessen: function () { if (!gewaehlt) ok(false); } });
    });
  });
  /* Eigene HTML-Bausteine (Ablage «ho-bausteine», gelten in allen Originalen) */
  var HB = 'ho-bausteine', hbListe = [];
  function hbLaden() { return LW.ablage && LW.ablage.wert ? LW.ablage.wert(HB).then(function (x) { hbListe = x && Array.isArray(x.eintraege) ? x.eintraege.filter(function (e) { return e && typeof e.name === 'string' && typeof e.html === 'string'; }) : []; return hbListe; }, function () { return hbListe; }) : Promise.resolve(hbListe); }
  function hbSichern() { return LW.ablage.wertSetzen(HB, { format: 'lw-ho-bausteine', v: 1, eintraege: hbListe }); }
  B.hoBausteine = function () { return hbListe.slice(); };   // für Tests
  hbLaden();
  def('baustein.speichern', function () { return LW.ablage && LW.ablage.wertSetzen ? wahlGrund() : 'Die Ablage fehlt.'; }, function (arg) {
    var a = O().analyse(), q = wq(), html = R.bausteinVon(a, q);
    if (R.istFehler(html)) return schreibe('Baustein sichern', html);
    // nacht/ablehnungen: keine 2-MB-Grenze mehr (die Ablage ist IndexedDB; Word kennt bei Bausteinen keine Grenze)
    var go = function (name) {
      name = String(name || '').trim().slice(0, 80); if (!name) return false;
      return hbLaden().then(function () { hbListe = hbListe.filter(function (e) { return e.name !== name; }).concat([{ name: name, html: html }]); return hbSichern(); }).then(function () { toast('Baustein «' + name + '» gesichert. «Bausteine» setzt ihn in jedes Original ein.', 'ok'); return true; });
    };
    if (typeof arg === 'string') return go(arg);
    var n = a.el[q - 1].tagName;
    return ui.eingabe('Auswahl als Baustein sichern', 'Name des Bausteins', 'Baustein ' + n + ' ' + (hbListe.length + 1), 'Sichern').then(function (v) { return v ? go(v) : false; });
  });
  def('bausteine.zeigen', function () { return hbListe.length ? zielGrund() : 'Es gibt noch keine Bausteine. Element anklicken und «Auswahl als Baustein sichern».'; }, function (arg) {
    var name = arg && (arg.name || arg);
    if (typeof name === 'string') {
      var e = hbListe.filter(function (x) { return x.name === name; })[0]; if (!e) { toast('Diesen Baustein gibt es nicht.'); return false; }
      return einsetzen('Baustein «' + name + '» einfügen', R.ohneIds(e.html), 'nach');
    }
    menuBei(document.activeElement, hbListe.map(function (e) { return { text: e.name, aktion: function () { B.fuehre('bausteine.zeigen', e.name); } }; }).concat(['trenner', { text: 'Baustein löschen …', aktion: function () {
      menuBei(document.activeElement, hbListe.map(function (e) { return { text: e.name, aktion: function () { ui.frage('Baustein löschen', 'Der Baustein «' + e.name + '» wird aus deinen Bausteinen gelöscht. Die Dateien bleiben unberührt.', 'Löschen', 'sperre').then(function (ja) { if (ja) { hbListe = hbListe.filter(function (x) { return x !== e; }); hbSichern(); } }); } }; }), 'Baustein löschen');
    } }]), 'Bausteine');
    return true;
  });
  /* Vorlesen (Stimme des Geräts): Text des gewählten Elements, sonst der ersten Seite bzw. des body; ändert nichts */
  function stimmeDa() { return !!(window.speechSynthesis && speechSynthesis.getVoices && speechSynthesis.getVoices().length); }
  def('vorlesen.zeigen', function () { return stimmeDa() ? true : 'Dieses Gerät hat keine Stimme zum Vorlesen (speechSynthesis ohne Stimmen).'; }, function () {
    var a = O().analyse(), q = wq(); if (!q) { var s = R.seiten(a); q = s[0] || 0; if (!q) for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') { q = i + 1; break; } }
    var t = R.textVon(a, q); if (!t) { toast('Hier gibt es keinen Text zum Vorlesen.'); return false; }
    var v = speechSynthesis.getVoices(), de = v.filter(function (x) { return /^de/i.test(x.lang); })[0];
    var u = new SpeechSynthesisUtterance(t.slice(0, 30000)); u.lang = de ? de.lang : 'de-CH'; if (de) u.voice = de;
    speechSynthesis.cancel(); speechSynthesis.speak(u); toast('Vorlesen läuft («Vorlesen beenden» hält an).', 'hinweis'); return true;
  });
  def('vorlesen.stopp', function () { return window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending) ? true : 'Es wird gerade nichts vorgelesen.'; }, function () { speechSynthesis.cancel(); return true; });
  /* Vergleichen: Text des Originals mit einer anderen HTML-Datei (z. B. einer älteren Fassung); nur lesen */
  function htmlText(html) { var d = new DOMParser().parseFromString(html, 'text/html'); [].slice.call(d.querySelectorAll('script,style,template,noscript')).forEach(function (x) { x.remove(); }); [].slice.call(d.querySelectorAll('p,li,h1,h2,h3,h4,h5,h6,td,th,div,section,br,figcaption')).forEach(function (x) { x.appendChild(d.createTextNode(' ')); }); return (d.body ? d.body.textContent : '').replace(/\s+/g, ' ').trim(); }
  B.vergleiche = function (andereHtml) {   // -> {gleich, eintraege:[{art, text}]}; für Tests
    var alt = htmlText(andereHtml), neu = htmlText(O().quelle()), teile = LW.vergleich.woerter(alt, neu), l = [];
    teile.forEach(function (t, i) {
      if (t.art === 'gleich') return;
      var j = i - 1, k = i + 1; while (j >= 0 && teile[j].art !== 'gleich') j--; while (k < teile.length && teile[k].art !== 'gleich') k++;
      var vor = j >= 0 ? teile[j].text.slice(-40) : '', nach = k < teile.length ? teile[k].text.slice(0, 40) : '';
      l.push({ art: t.art === 'neu' ? 'ok' : 'hinweis', text: (t.art === 'neu' ? 'Neu: «' : t.art === 'weg' ? 'Weg: «' : 'Geändert: «') + t.text.trim().slice(0, 200) + '»' + (vor || nach ? ' (… ' + vor.trim() + ' ▸ ' + nach.trim() + ' …)' : '') });
    });
    return { gleich: !l.length, eintraege: l };
  };
  /* nacht-cknoepfe: «Vergleichen» zeigt einen sichtbaren Dialog: (1) mit der Fassung beim Öffnen (ohne Dateiwahl), (2) mit einer gewählten HTML-Datei (sichtbares Dateifeld,
     keine Grössengrenze für Bilder). Ergebnis: Liste der Unterschiede im Text (nur lesen). */
  B.ursprung = null;
  LW.an('ho-offen', function () { B.ursprung = O().quelle(); });
  LW.an('ho-zu', function () { B.ursprung = null; });
  function zeigeVergleich(text, name) {
    var e = B.vergleiche(text);
    ui.bericht('Vergleich mit ' + name, e.gleich ? [{ art: 'ok', text: 'Der Text ist gleich.' }] : e.eintraege.slice(0, 300), { einleitung: e.gleich ? 'Kein Unterschied im Text (nur lesen; Gestaltung wird nicht verglichen).' : e.eintraege.length + ' Unterschiede im Text (nur lesen; Gestaltung wird nicht verglichen). «Neu» steht im offenen Original, «Weg» nur in ' + name + '.' });
    return e;
  }
  B.vergleichDialog = function () {
    var el = ui.el, datei = el('input', { type: 'file', accept: 'text/html,.html,.htm', 'data-ho': 'vergleich-datei', 'aria-label': 'HTML-Datei zum Vergleichen wählen' });
    var meldung = el('p', { class: 'lw-text-leise', role: 'status' });
    var feld = el('div', { class: 'lw-feldgruppe' }, [
      el('p', { text: 'Vergleicht den Text des offenen Originals mit einer anderen Fassung. Es wird nichts geändert.' }),
      el('p', null, [ui.knopf('Mit der Fassung beim Öffnen vergleichen', 'ghost', function () {
        if (typeof B.ursprung !== 'string') { meldung.textContent = 'Die Fassung beim Öffnen ist nicht mehr da.'; return; }
        zeigeVergleich(B.ursprung, 'der Fassung beim Öffnen');
      })]),
      el('p', { text: 'Oder mit einer HTML-Datei, zum Beispiel einer älteren Fassung:' }), datei, meldung]);
    datei.addEventListener('change', function () {
      var f = datei.files && datei.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { zeigeVergleich(String(r.result), '«' + f.name + '»'); };
      r.onerror = function () { meldung.textContent = 'Die Datei liess sich nicht lesen.'; };
      r.readAsText(f, 'utf-8');
    });
    ui.dialog({ titel: 'Vergleichen', breite: 520, inhalt: feld, knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  };
  def('vergleich.zeigen', function () { return LW.vergleich && LW.vergleich.woerter ? true : 'Vergleichen (93) fehlt.'; }, function () { return B.vergleichDialog(); });

  /* ---------- Block 7 (nacht-band): Claude-Hilfen im Original (Grammatik, Synonyme, Übersetzen, Kontext, Änderungen prüfen), eigene Wörter ---------- */
  var HI_FEHLT = 'Claude-Hilfen (90–92) fehlen.';
  function HI() { return LW.hilfe; }
  function hiA() { return LW.hilfe && LW.hilfe.auftraege; }
  function hiGrund() { return HI() && hiA() ? (HI().grund() || true) : HI_FEHLT; }
  function hiStill() { /* Abbruch und Fehler zeigt der Sende-Dialog */ }
  function einheitenJetzt() { var a = O().analyse(), w = O().wahl(); return R.textEinheiten(a, w && w.q || 0).map(function (u) { return { q: u.q, text: hiA().glatt(u.text), html: escHt(hiA().glatt(u.text)) }; }); }
  function escHt(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var STELLE_TEXT = 'Die Stelle steht nicht mehr so im Text oder geht über eine Formatierung (fett, Link …). Bitte von Hand ändern.';
  /* Liste mit Übernehmen/Verwerfen je Eintrag; uebernimm(e) -> true, wenn geschrieben */
  function hiListe(titel, eintraege, zeile, uebernimm, kopf) {
    var el = ui.el, liste = eintraege.slice(), halter = el('div', { class: 'lw-hilfe-liste', 'data-hilfe': 'ho-liste' });
    function zeichne() {
      halter.textContent = '';
      if (!liste.length) { halter.appendChild(el('p', { text: 'Alle Vorschläge sind erledigt.' })); return; }
      liste.forEach(function (e) {
        halter.appendChild(el('div', { class: 'lw-hilfe-zeile', 'data-hilfe': 'vorschlag' }, [el('div', { class: 'lw-hilfe-inhalt' }, zeile(e)), el('div', { class: 'lw-hilfe-knoepfe' }, [
          ui.knopf('Übernehmen', 'klein', function () { if (uebernimm(e)) { liste = liste.filter(function (x) { return x !== e; }); zeichne(); } }),
          ui.knopf('Verwerfen', 'klein', function () { liste = liste.filter(function (x) { return x !== e; }); zeichne(); })])]));
      });
    }
    zeichne();
    return ui.dialog({ titel: titel, breite: 640, inhalt: el('div', { class: 'lw-feldgruppe' }, (kopf ? [el('p', { class: 'lw-text-leise', text: kopf })] : []).concat([halter])), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
  }
  function ersetzeSchritt(titel, q, falsch, richtig) {
    var neu = R.textErsetzenIn(O().analyse(), q, falsch, richtig);
    if (R.istFehler(neu)) { toast(STELLE_TEXT); return false; }
    schreibe(titel, neu, { ansicht: 'struktur' }); return true;
  }
  function zeileMitStelle(text, falsch, richtig, grund) {
    var el = ui.el, i = text.indexOf(falsch), vor = i > 0 ? text.slice(Math.max(0, i - 30), i) : '', nach = i >= 0 ? text.slice(i + falsch.length, i + falsch.length + 30) : '';
    return [el('div', {}, [(i > 30 ? '…' : '') + vor, el('s', { text: falsch }), ' ', el('ins', { text: richtig || '(löschen)' }), nach]), grund ? el('div', { class: 'lw-text-leise', text: grund }) : null];
  }
  def('hilfe.grammatik', hiGrund, function () {
    var us = einheitenJetzt(); if (!us.length) { toast('Kein Text zum Prüfen.', 'hinweis'); return false; }
    var A = hiA(), w = O().wahl();
    HI().senden({ titel: 'Grammatik prüfen' + (w && w.q ? ' (gewähltes Element)' : ' (ganze Datei)'), wozu: 'die Grammatik prüft', text: us.map(function (u) { return u.text; }).join('\n'), auftrag: A.grammatik.baue(us), json: true, schweiz: false }).then(function (r) {
      var erg = A.grammatik.lies(r.daten, us);
      if (!erg) { toast('Die Antwort von Claude war nicht lesbar. Versuch es noch einmal.', 'fehler'); return; }
      if (!erg.vorschlaege.length) { toast('Claude hat keine Fehler gefunden. Das ist keine Garantie: Lies den Text trotzdem selbst.', 'ok'); return; }
      hiListe('Grammatik prüfen', erg.vorschlaege, function (v) { return zeileMitStelle(us[v.u].text, v.falsch, v.richtig, v.grund); }, function (v) { return ersetzeSchritt('Grammatik', us[v.u].q, v.falsch, v.richtig); }, 'Claude kann sich irren. Jede Übernahme ist ein Schritt (Rückgängig).');
    }, hiStill);
    return true;
  });
  def('hilfe.synonyme', hiGrund, function () {
    return O().holeAuswahl().then(function (m) {
      var st = R.wortAnStelle(O().analyse(), m);
      if (R.istFehler(st)) { toast(st.fehler === 'wort' ? 'Bitte ein einzelnes Wort markieren oder die Schreibmarke in ein Wort setzen.' : 'Zuerst die Schreibmarke in ein Wort setzen (Doppelklick in den Text).', 'hinweis'); return false; }
      var A = hiA();
      HI().senden({ titel: 'Synonyme für «' + st.wort + '»', wozu: 'Synonyme für das Wort «' + st.wort + '» vorschlägt', text: st.satz, auftrag: A.synonyme.baue(st.wort, st.satz), json: true, stufe: 'schnell' }).then(function (r) {
        var liste = A.synonyme.lies(r.daten, st.wort);
        if (!liste) { toast('Die Antwort von Claude war nicht lesbar. Versuch es noch einmal.', 'fehler'); return; }
        if (!liste.length) { toast('Claude kennt kein passendes Synonym für «' + st.wort + '».', 'hinweis'); return; }
        var dlg = hiListe('Synonyme für «' + st.wort + '»', liste, function (s) { return [ui.el('strong', { text: s.wort }), s.hinweis ? ui.el('span', { class: 'lw-text-leise', text: ' ' + s.hinweis }) : null]; }, function (s) {
          var neu = R.wortErsetzen(O().analyse(), st, s.wort); if (R.istFehler(neu)) { toast(STELLE_TEXT); return false; }
          schreibe('Synonym', neu, { ansicht: 'struktur' }); if (dlg && dlg.schliessen) dlg.schliessen(); return true;
        });
      }, hiStill);
      return true;
    });
  });
  def('hilfe.uebersetzen', hiGrund, function (arg) {
    var us = einheitenJetzt(); if (!us.length) { toast('Kein Text zum Übersetzen.', 'hinweis'); return false; }
    var A = hiA();
    var go = function (sprache) {
      HI().senden({ titel: 'Übersetzen: ' + sprache.name, wozu: 'den Text übersetzt (' + sprache.name + ')', text: us.map(function (u) { return u.text; }).join('\n'), auftrag: A.uebersetzen.baue(us, sprache), json: true, schweiz: false }).then(function (r) {
        var erg = A.uebersetzen.lies(r.daten, us, sprache);
        if (!erg || !erg.zeilen.length) { toast('Die Antwort von Claude war nicht brauchbar. Versuch es noch einmal.', 'fehler'); return; }
        var a = O().analyse(), obj = erg.zeilen.filter(function (z) { return R.hatObjekt(a, us[z.u].q); }).length;
        erg.zeilen = erg.zeilen.filter(function (z) { return !R.hatObjekt(a, us[z.u].q); });
        if (!erg.zeilen.length) { toast('Alle übersetzten Stücke enthalten Bilder oder Objekte; sie bleiben unverändert.', 'hinweis'); return; }
        var mitF = erg.zeilen.filter(function (z) { return R.mitFormat(a, us[z.u].q); }).length;
        ui.frage('Übersetzung übernehmen', erg.zeilen.length + ' Textstücke werden ersetzt' + (erg.fehlend ? ', ' + erg.fehlend + ' fehlen in der Antwort und bleiben' : '') + '. ' + (mitF ? mitF + ' davon haben Formatierung im Text (fett, Link …); sie werden zu reinem Text. ' : '') + (obj ? obj + ' mit Bild oder Objekt darin bleiben unverändert. ' : '') + 'Alles ist ein Schritt (Rückgängig).', 'Übernehmen').then(function (ja) {
          if (ja) schreibe('Übersetzen: ' + sprache.name, R.einheitenTexte(O().analyse(), erg.zeilen.map(function (z) { return { q: us[z.u].q, text: z.text }; })), { ansicht: 'struktur' });
        });
      }, hiStill);
      return true;
    };
    var id = arg && (arg.sprache || arg);
    var s0 = A.SPRACHEN.filter(function (s) { return s.id === id; })[0]; if (s0) return go(s0);
    menuBei(document.activeElement, A.SPRACHEN.map(function (s) { return { text: s.name, aktion: function () { B.fuehre('hilfe.uebersetzen', s.id); } }; }), 'Übersetzen in …');
    return true;
  });
  /* Kontext für Claude: nummerierte Textstücke + Antwortform; «Änderungen von Claude prüfen» liest die Antwort (nichts geht an einen Server) */
  B.kontextText = function () {
    var us = einheitenJetzt(), a = O().analyse(), t = '';
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'title') { t = R.textVon(a, i + 1); break; }
    return ['Kontext aus dem Lernwerkzeug: Text der HTML-Datei «' + (t || 'ohne Titel') + '», in nummerierten Absätzen.', 'Wenn du Änderungen vorschlägst, antworte mit einer JSON-Liste in dieser Form:',
      '[{"absatz":1,"alt":"wörtlicher Ausschnitt aus dem Absatz","neu":"neuer Text für diesen Ausschnitt"}]', 'Der Ausschnitt «alt» muss im Absatz genau so vorkommen und darf nicht über fett, kursiv oder Links hinweggehen.', '',
      us.map(function (u, i) { return '[' + (i + 1) + '] ' + u.text; }).join('\n')].join('\n');
  };
  B.kontextLies = function (text) {   // -> {liste:[{u, q, alt, neu}], verworfen} | null
    var us = einheitenJetzt(), roh; try { roh = JSON.parse(String(text).trim().replace(/^```(json)?|```$/g, '')); } catch (e) { return null; }
    if (roh && Array.isArray(roh.aenderungen)) roh = roh.aenderungen; if (!Array.isArray(roh)) return null;
    var l = [], v = 0;
    roh.forEach(function (x) { var nr = x && Number(x.absatz), u = us[nr - 1]; if (!u || typeof x.alt !== 'string' || typeof x.neu !== 'string' || !x.alt || u.text.indexOf(hiA().glatt(x.alt)) < 0) { v++; return; } l.push({ u: nr - 1, q: u.q, alt: hiA().glatt(x.alt), neu: x.neu, text: u.text }); });
    return { liste: l, verworfen: v };
  };
  def('hilfe.kontext', function () { return hiA() ? true : HI_FEHLT; }, function () {
    var text = B.kontextText(), fertig = function () { toast('Der Kontext ist kopiert. Füge ihn bei Claude ein. Entferne vorher Namen und Angaben von Lernenden.', 'ok'); };
    var zeige = function () { var f = ui.el('textarea', { class: 'lw-eingabe', rows: '12', readonly: 'readonly', 'aria-label': 'Kontext für Claude', 'data-hilfe': 'kontext-text' }); f.value = text; ui.dialog({ titel: 'Kontext für Claude', breite: 640, inhalt: ui.el('div', { class: 'lw-feldgruppe' }, [ui.el('p', { text: 'Das Kopieren ging nicht von selbst. Der Text ist markiert: Kopiere ihn mit ⌘C und füge ihn bei Claude ein.' }), f]), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] }); f.focus(); f.select(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(fertig, zeige); else zeige();
    return true;
  });
  B.vorschlaegeZeigen = function (text) {
    var erg = B.kontextLies(text); if (!erg) { toast('Das ist keine lesbare Antwort (erwartet: JSON-Liste mit absatz, alt, neu).', 'fehler'); return false; }
    if (!erg.liste.length) { toast('Keine Änderung passt zum Text' + (erg.verworfen ? ' (' + erg.verworfen + ' verworfen)' : '') + '.', 'hinweis'); return false; }
    hiListe('Änderungen von Claude prüfen', erg.liste, function (x) { return zeileMitStelle(x.text, x.alt, x.neu, ''); }, function (x) { return ersetzeSchritt('Änderung von Claude', x.q, x.alt, x.neu); }, erg.verworfen ? erg.verworfen + ' Einträge passten nicht zum Text und fehlen hier.' : 'Jede Übernahme ist ein Schritt (Rückgängig).');
    return true;
  };
  def('hilfe.vorschlaege', function () { return hiA() ? true : HI_FEHLT; }, function (arg) {
    if (typeof arg === 'string') return B.vorschlaegeZeigen(arg);
    var f = ui.el('textarea', { class: 'lw-eingabe', rows: '10', 'aria-label': 'Antwort von Claude', 'data-hilfe': 'antwort', placeholder: '[{"absatz":1,"alt":"…","neu":"…"}]' });
    ui.dialog({ titel: 'Änderungen von Claude prüfen', breite: 640, eingabe: true, inhalt: ui.el('div', { class: 'lw-feldgruppe' }, [ui.el('p', { text: 'Füge hier die Antwort von Claude ein (nach «Kontext für Claude kopieren»). Du siehst danach jede Änderung einzeln. Es geht nichts an Claude.' }), f]),
      knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Prüfen', art: 'haupt', aktion: function () { B.vorschlaegeZeigen(f.value); } }] });
    return true;
  });
  def('hilfe.fenster', function () { return HI() ? true : HI_FEHLT; }, function () {
    menuBei(document.activeElement, [['Grammatik prüfen (mit Claude)', 'hilfe.grammatik'], ['Synonyme (mit Claude)', 'hilfe.synonyme'], ['Übersetzen (mit Claude) …', 'hilfe.uebersetzen'], ['Kontext für Claude kopieren', 'hilfe.kontext'], ['Änderungen von Claude prüfen …', 'hilfe.vorschlaege'], ['Claude-Hilfen ein oder aus …', 'hilfe.schalter']].map(function (x) {
      var g = B.aktiv(x[1]); return { text: x[0], gesperrt: g === true ? undefined : g, aktion: function () { B.fuehre(x[1]); } };
    }), 'Claude-Hilfen');
    return true;
  });
  alias('panel:claude-hilfen', 'hilfe.fenster');
  /* Einstellungen ohne Dokument: Dialoge des Werkzeugs (ändern nur Einstellungen bzw. Wortlisten, nie die Datei) */
  function werkzeugDialog(id) { def(id, function () { var b = LW.befehle && LW.befehle[id]; if (!b) return 'Fehlt in dieser Fassung.'; try { var g = b.aktiv ? b.aktiv() : true; return g === undefined ? true : g; } catch (e) { return 'Das geht gerade nicht.'; } }, function () { return LW.befehle[id].ausfuehren(); }); }
  werkzeugDialog('hilfe.schalter');
  /* Eigene Wörter gelten für alle Dokumente (Ablage), nicht für ein Werkzeug-Dokument: der Werkzeug-Grund «Öffne zuerst ein Dokument» gilt hier nicht */
  def('sprache.eigene-woerter', function () { return LW.befehle && LW.befehle['sprache.eigene-woerter'] ? true : 'Fehlt in dieser Fassung.'; }, function () { return LW.befehle['sprache.eigene-woerter'].ausfuehren(); });

  /* ---------- Block 8 (nacht-band): Formatvorlagen-Bereich, Verlauf, Auswahlbereich, Statuszeile, Navigation, Tasten, Rechtsklick, Schnellzugriff ---------- */
  function befehlsEintraege(l) { return l.map(function (x) { if (x === 'trenner') return x; var g = B.aktiv(x[1]); return { text: x[0], gesperrt: g === true ? undefined : g, aktion: function () { B.fuehre(x[1], x[2]); } }; }); }
  /* Formatvorlagen: Liste aus B.vorlagen (Tags und Klassen der Datei), ✓ = Vorlage des gewählten Elements */
  function vorlageJetzt() { var a = O().analyse(), q = wq(); if (!q) return null; return { tag: a.el[q - 1].tagName, klassen: String(R.attr(a, q, 'class') || '').split(/\s+/).filter(Boolean), stil: R.attr(a, q, 'style') }; }
  function istJetzt(v, j) { return !!j && (v.id === 'tag:' + j.tag || (v.id.indexOf('klasse:') === 0 && j.klassen.indexOf(v.id.slice(7)) >= 0)); }
  function vorlageBenutzt(a, v) {
    if (v.id.indexOf('tag:') === 0) { var t = v.id.slice(4); return a.el.some(function (n) { return n.tagName === t; }); }
    var k = ' ' + v.id.slice(7) + ' '; return a.el.some(function (n, i) { return (' ' + (R.attr(a, i + 1, 'class') || '') + ' ').indexOf(k) >= 0; });
  }
  def('formatvorlagen.bereich', function () { return true; }, function () {
    var el = ui.el, nurBenutzt = true, halter = el('div', { 'data-ho': 'vorlagen-liste' }), info = el('p', { class: 'lw-text-leise' }), filter = el('div', { class: 'lw-such-zeile' });
    function zeichne() {
      var a = O().analyse(), j = vorlageJetzt(), l = B.vorlagen().filter(function (v) { return !nurBenutzt || vorlageBenutzt(a, v) || istJetzt(v, j); });
      halter.textContent = ''; filter.textContent = '';
      filter.appendChild(ui.knopf((nurBenutzt ? '✓ ' : '') + 'Empfohlen (in der Datei benutzt)', 'klein', function () { nurBenutzt = true; zeichne(); }));
      filter.appendChild(ui.knopf((nurBenutzt ? '' : '✓ ') + 'Alle', 'klein', function () { nurBenutzt = false; zeichne(); }));
      l.forEach(function (v) { halter.appendChild(el('div', { class: 'lw-such-zeile', 'data-ho': 'vorlage', 'data-id': v.id }, [ui.knopf((istJetzt(v, j) ? '✓ ' : '') + v.name, 'klein', function () { if (B.fuehre('vorlage.setzen', v.id) !== false) setTimeout(zeichne, 400); })])); });
      if (!l.length) halter.appendChild(el('p', { text: 'Keine Formatvorlagen gefunden.' }));
      info.textContent = !j ? 'Zuerst einen Absatz oder ein Element anklicken; dann setzt ein Klick die Vorlage.' : j.stil ? '+ Abweichung: Das Element hat direkte Formatierung (style). «Abweichung entfernen» nimmt sie weg, «Neu definieren» macht sie zur Vorlage.' : 'Das Element folgt nur seiner Vorlage (keine Abweichung).';
    }
    zeichne();
    ui.dialog({ titel: 'Formatvorlagen', breite: 520, inhalt: el('div', { class: 'lw-feldgruppe', 'data-ho': 'vorlagen' }, [filter, halter, info, el('div', { class: 'lw-such-zeile' }, [
      ui.knopf('Abweichung entfernen', 'klein', function () { var q = wq(); if (!q) { toast(TEXTE.wahl); return; } var a = O().analyse(); if (schreibe('Abweichung entfernen', R.attrs(a, [q], 'style', null), wahlVerschoben(a, a.src))) setTimeout(zeichne, 400); }),
      ui.knopf('Vorlage aus Element neu definieren', 'klein', function () { if (B.fuehre('vorlage.neu-definieren') !== false) setTimeout(zeichne, 400); })])]), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  });
  alias('bereich:formatvorlagen-liste', 'formatvorlagen.bereich');
  def('panel:formatvorlage', function () { return true; }, function () {
    var j = vorlageJetzt();
    menuBei(document.activeElement, B.vorlagen().map(function (v) { return { text: (istJetzt(v, j) ? '✓ ' : '') + v.name, gesperrt: j ? undefined : TEXTE.wahl, aktion: function () { B.fuehre('vorlage.setzen', v.id); } }; }).concat(['trenner', { text: 'Alle Formatvorlagen …', aktion: function () { B.fuehre('formatvorlagen.bereich'); } }]), 'Formatvorlage');
    return true;
  });
  /* Verlauf: Liste der Schritte; ein Sprung macht mehrere Schritte rückgängig oder wiederholt sie */
  def('bereich:verlauf-liste', function () { return O().verlaufListe ? true : 'Fehlt in dieser Fassung.'; }, function () {
    var el = ui.el, halter = el('div', { 'data-ho': 'verlauf-liste' });
    function zeichne() {
      var v = O().verlaufListe(); halter.textContent = ''; if (!v) return;
      var z = [{ titel: 'Datei geöffnet', n: -v.rueck.length }].concat(v.rueck.map(function (t, i) { return { titel: t, n: i + 1 - v.rueck.length }; }), v.vor.map(function (t, i) { return { titel: t, n: i + 1, vor: true }; }));
      z.forEach(function (s) {
        halter.appendChild(el('div', { class: 'lw-such-zeile', 'data-ho': 'schritt', 'data-n': String(s.n) }, [el('span', { class: s.vor ? 'lw-text-leise' : '', text: (s.n === 0 ? '▸ ' : '') + s.titel }),
          s.n ? ui.knopf(s.n < 0 ? 'Hierher zurück' : 'Bis hier wiederholen', 'klein', function () { O().springe(s.n).then(function () { setTimeout(zeichne, 400); }); }) : el('span', { class: 'lw-text-leise', text: 'jetzt' })]));
      });
    }
    zeichne();
    ui.dialog({ titel: 'Verlauf', breite: 520, inhalt: el('div', { class: 'lw-feldgruppe' }, [el('p', { class: 'lw-text-leise', text: 'Grau = rückgängig gemacht (lässt sich wiederholen). Ein Sprung macht mehrere Schritte auf einmal rückgängig oder wiederholt sie.' }), halter]), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  });
  /* Auswahlbereich: Elemente der aktuellen Seite (sonst des body) */
  function bereichWurzel() { var a = O().analyse(); if (!a) return 0; var p = aktSeite() || R.seiten(a)[0]; if (p) return p; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') return i + 1; return 0; }
  def('bereich:auswahl-liste', function () { return bereichWurzel() ? true : TEXTE.seite; }, function () {
    var el = ui.el, halter = el('div', { 'data-ho': 'auswahl-liste' }), wurzel = bereichWurzel(), wurzelId = (function () { var a = O().analyse(); return a.el[wurzel - 1].sourceCodeLocation.startOffset; })(), mehr = [];
    function jetzt() { var a = O().analyse(); for (var i = 0; i < a.el.length; i++) if (a.el[i].sourceCodeLocation && a.el[i].sourceCodeLocation.startOffset === wurzelId) return i + 1; return bereichWurzel(); }
    function tu(titel, fn) { var a = O().analyse(), neu = fn(a); if (schreibe(titel, neu, wahlVerschoben(a, neu))) setTimeout(zeichne, 400); }
    function zeichne() {
      var a = O().analyse(), w = jetzt(), l = R.seitenElemente(a, w), sel = wq(); wurzelId = a.el[w - 1].sourceCodeLocation.startOffset; halter.textContent = '';
      l.forEach(function (e, i) {
        var box = el('input', { type: 'checkbox', 'aria-label': 'Mehrfachwahl' }); box.checked = mehr.indexOf(i) >= 0;
        box.addEventListener('change', function () { var k = mehr.indexOf(i); if (box.checked && k < 0) mehr.push(i); if (!box.checked && k >= 0) mehr.splice(k, 1); var qs = mehr.map(function (j) { return l[j] && l[j].q; }).filter(Boolean); if (qs.length) { O().waehle(qs[0]); setTimeout(function () { B.mehr = qs.length > 1 ? qs : []; auf(); }, 300); } });
        halter.appendChild(el('div', { class: 'lw-such-zeile', 'data-ho': 'element', 'data-q': String(e.q) }, [box,
          el('span', { text: (e.q === sel ? '▸ ' : '') + (e.name || (e.tag + (e.id ? '#' + e.id : ''))) + (e.text ? ' – ' + e.text : '') + (e.gesperrt ? ' (gesperrt)' : '') }),
          ui.knopf('Wählen', 'klein', function () { O().waehle(e.q); setTimeout(zeichne, 300); }),
          ui.knopf('↑', 'klein', function () { var P = LW.hoPanel; tu('Verschieben', function (b) { return P.schiebe(b, e.q, 'hoch'); }); }),
          ui.knopf('↓', 'klein', function () { var P = LW.hoPanel; tu('Verschieben', function (b) { return P.schiebe(b, e.q, 'runter'); }); }),
          ui.knopf(e.aus ? 'Einblenden' : 'Ausblenden', 'klein', function () { tu(e.aus ? 'Einblenden' : 'Ausblenden', function (b) { return R.attrsMitStil(b, [e.q], 'data-lw-ausgeblendet', e.aus ? null : '', 'ausgeblendet'); }); }),
          ui.knopf(e.nichtDrucken ? 'Drucken' : 'Nicht drucken', 'klein', function () { tu(e.nichtDrucken ? 'Drucken' : 'Nicht drucken', function (b) { return R.attrsMitStil(b, [e.q], R.MARKER.nichtDrucken, e.nichtDrucken ? null : '', 'druck'); }); }),
          ui.knopf('Umbenennen', 'klein', function () { ui.eingabe('Element umbenennen', 'Name im Auswahlbereich (leer = kein Name)', e.name, 'Übernehmen').then(function (v) { if (v != null) tu('Umbenennen', function (b) { return R.elementName(b, e.q, v); }); }); })]));
      });
      if (!l.length) halter.appendChild(el('p', { text: 'Auf dieser Seite gibt es keine Elemente.' }));
    }
    zeichne();
    ui.dialog({ titel: 'Auswahlbereich', breite: 760, inhalt: el('div', { class: 'lw-feldgruppe' }, [el('p', { class: 'lw-text-leise', text: 'Elemente der Seite in der Reihenfolge der Datei. ↑/↓ verschiebt in der Datei (und damit in der Stapelung). Ausblenden lässt den Platz frei. Jede Änderung ist ein Schritt.' }), halter]), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  });
  /* Statuszeile: Seite x von y, Wörter, Zeichen, Zoom (unten in der Hülle; ein/aus) */
  B.statusAn = false;
  function statusZeichne() {
    var h = O().huelle && O().huelle(), z = h && h.querySelector('[data-ho=statuszeile]');
    if (!B.statusAn || !h || !O().analyse()) { if (z) z.parentNode.removeChild(z); return; }
    if (!z) { z = ui.el('div', { 'data-ho': 'statuszeile', class: 'lw-text-leise', role: 'status', style: 'position:absolute;left:0;right:0;bottom:0;padding:2px 10px;background:var(--lw-flaeche, #fff);border-top:1px solid rgba(0,0,0,.12);font-size:12px;z-index:5' }); if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.appendChild(z); }
    var s = R.statistik(O().analyse(), aktSeite());
    z.textContent = (s.seiten ? 'Seite ' + (s.seite || '–') + ' von ' + s.seiten + ' · ' : '') + s.woerter + ' Wörter · ' + s.zeichen + ' Zeichen (' + s.ohneLeer + ' ohne Leerzeichen) · Sprache Deutsch (Schweiz) · Zoom ' + Math.round((B.zoom || 1) * 100) + ' %';
  }
  def('ui:statusleiste', function () { return true; }, function () { B.statusAn = !B.statusAn; statusZeichne(); return true; }, { gedrueckt: function () { return B.statusAn; } });
  LW.an('ho-wahl', function () { if (B.statusAn) statusZeichne(); }); LW.an('ho-quelle', function () { if (B.statusAn) setTimeout(statusZeichne, 0); }); LW.an('ho-bereit', function () { if (B.statusAn) statusZeichne(); });
  /* Navigation (Seitenleiste): Seiten, Gliederung, Sprungziele, Suchen */
  def('ui:seitenleiste', function () { return true; }, function () {
    var el = ui.el, a = O().analyse(), seiten = R.seiten(a), zeile = function (text, q, tiefe) { return el('div', { class: 'lw-such-zeile', 'data-ho': 'nav', style: tiefe ? 'padding-left:' + (tiefe * 14) + 'px' : '' }, [ui.knopf(text, 'klein', function () { O().waehle(q); })]); };
    var gl = []; a.el.forEach(function (n, i) { var m = /^h([1-4])$/.exec(n.tagName); if (m) gl.push(zeile(R.textVon(a, i + 1).slice(0, 70) || n.tagName, i + 1, +m[1] - 1)); });
    var zi = R.ziele(a).slice(0, 200).map(function (x) { return zeile('#' + x.id + (x.text ? ' – ' + x.text.slice(0, 60) : ''), x.q, 0); });
    var se = seiten.map(function (p, i) { var h = a.el.slice(p).filter(function (n, k) { return /^h[1-6]$/.test(n.tagName) && R.seiteVon(a, p + k + 1) === p; })[0]; return zeile('Seite ' + (i + 1) + (h ? ' – ' + R.textVon(a, h.lwQ).slice(0, 60) : ''), p, 0); });
    ui.dialog({ titel: 'Navigation', breite: 560, inhalt: el('div', { class: 'lw-feldgruppe', 'data-ho': 'navigation' }, [
      ui.knopf('Suchen …', 'klein', function () { B.fuehre('suchen.oeffnen'); }),
      el('h3', { text: 'Seiten (' + seiten.length + ')' })].concat(se.length ? se : [el('p', { class: 'lw-text-leise', text: 'Die Datei hat keine Seiten (section.page).' })],
      [el('h3', { text: 'Gliederung' })], gl.length ? gl : [el('p', { class: 'lw-text-leise', text: 'Keine Überschriften h1–h4.' })],
      [el('h3', { text: 'Sprungziele' })], zi.length ? zi : [el('p', { class: 'lw-text-leise', text: 'Keine Elemente mit id.' })])), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  });
  /* Tasten */
  def('taste:text-bearbeiten', wahlGrund, function () { O().bearbeiteVon ? O().bearbeiteVon(wq()) : O().bearbeite(wq()); return true; });   // nacht-par-i: über die Herkunft (wie Doppelklick)
  def('taste:pfeile', wahlGrund, function (arg) {
    var a = O().analyse(), q = wq();
    if (arg && (arg.dx || arg.dy)) return schreibe('Frei verschieben', R.verschiebeFrei(a, q, +arg.dx || 0, +arg.dy || 0), { umbruch: true });
    if (arg && arg.b && arg.h) return schreibe('Grösse', R.groessePx(a, q, +arg.b, +arg.h), { umbruch: true });
    if (!B.zieh) B.fuehre('objekt.frei');
    toast('Pfeiltasten schieben das gewählte Element um 1 px (Umschalt: 10 px), Alt+Pfeil ändert die Grösse. Das geht im Modus «Frei verschieben» (jetzt an). Jeder Tastendruck ist ein Schritt.', 'hinweis');
    return true;
  });
  LW.an('ho-gross', function (g) { var a = O().analyse(); if (!a || !g || !g.q) return; schreibe('Grösse', R.groessePx(a, g.q, g.b, g.h), { umbruch: true }); });
  var BEREICHE = [function () { return document.getElementById('lw-band'); }, function () { var h = O().huelle(); return h && h.querySelector('.lw-ho-buehne iframe'); }, function () { var h = O().huelle(); return h && h.querySelector('.lw-ho-spalte'); }, function () { var h = O().huelle(); return h && h.querySelector('.lw-ho-kopf'); }];
  B.bereichNr = -1;
  function sichtbarB(e) { if (!e || e.closest('[hidden], [inert], [aria-hidden="true"]')) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width >= 2 && r.height >= 2 && c.visibility !== 'hidden' && c.display !== 'none'; }
  function bereichJetzt() {   // Bereich mit dem Fokus (sonst der zuletzt angesprungene)
    var a = document.activeElement; if (!a) return B.bereichNr;
    for (var i = 0; i < BEREICHE.length; i++) { var r = BEREICHE[i](); if (r && (r === a || r.contains(a))) return i; }
    return B.bereichNr;
  }
  function bereichSprung(zurueck) {
    B.bereichNr = bereichJetzt();
    for (var t = 0; t < BEREICHE.length; t++) {
      B.bereichNr = (B.bereichNr + (zurueck ? -1 : 1) + BEREICHE.length) % BEREICHE.length;
      var r = BEREICHE[B.bereichNr](); if (!r) continue;
      var f = r.tagName === 'IFRAME' ? (sichtbarB(r) ? r : null) : [].slice.call(r.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, textarea')).filter(sichtbarB)[0];
      if (f && f.focus) { f.focus(); if (document.activeElement === f) return true; }
    }
    return false;
  }
  def('taste:f6', function () { return true; }, function (arg) { return bereichSprung(!!(arg && arg.zurueck)); });
  if (typeof document.addEventListener === 'function') document.addEventListener('keydown', function (e) { if (e.key === 'F6' && !e.metaKey && !e.ctrlKey && !e.altKey && B.an && B.an()) { e.preventDefault(); bereichSprung(e.shiftKey); } }, true);
  /* Rechtsklick: Menü des Werkzeugs (aus der Ansicht über die Brücke, oder per Knopf am gewählten Element) */
  function kontextMenu(x, y) {
    if (B.kontextEintraege) { var ex = B.kontextEintraege(); if (ex) { ui.menu(x, y, ex.liste, { titel: ex.titel }); return; } }   // nacht-par-i: Menü je Art (35p-i)
    ui.menu(x, y, befehlsEintraege([['Ausschneiden', 'bearbeiten.ausschneiden'], ['Kopieren', 'bearbeiten.kopieren'], ['Einfügen', 'bearbeiten.einfuegen'], 'trenner',
      ['Text bearbeiten', 'taste:text-bearbeiten'], ['Duplizieren', 'objekt.duplizieren'], ['Löschen', 'objekt.loeschen'], 'trenner',
      ['Link am Objekt …', 'objekt.link'], ['Kommentar …', 'kommentar.neu'], ['Nicht drucken', 'objekt.nicht-drucken'], ['Formatvorlage …', 'panel:formatvorlage'], 'trenner',
      ['Umgebendes Element wählen', 'objekt.waehlen'], ['Auswahlbereich …', 'bereich:auswahl-liste']]), { titel: 'Element' });
  }
  LW.an('ho-kontext', function (m) {
    var h = O().huelle(), f = h && h.querySelector('.lw-ho-buehne iframe'); if (!f || !m) return;
    var r = f.getBoundingClientRect(), z = B.zoom || 1; setTimeout(function () { kontextMenu(r.left + m.x * z, r.top + m.y * z); }, 120);
  });
  def('ui:rechtsklick', wahlGrund, function () { var r = document.activeElement && document.activeElement.getBoundingClientRect ? document.activeElement.getBoundingClientRect() : { left: 200, bottom: 200 }; kontextMenu(r.left, r.bottom + 6); return true; });
  /* Schnellzugriff und Dokumentmenü */
  def('ui:schnellzugriff', function () { return true; }, function () {
    menuBei(document.activeElement, befehlsEintraege([['Speichern', 'dokument.speichern'], ['Rückgängig', 'bearbeiten.rueckgaengig'], ['Wiederholen', 'bearbeiten.wiederholen'], ['Verlauf …', 'bereich:verlauf-liste']]).concat([{ text: 'Drucken / PDF …', aktion: function () { LW.fuehreAus('export.pdf'); } }]), 'Schnellzugriff');
    return true;
  });
  def('ui:kopfleiste-dokumentmenue', function () { return true; }, function () {
    var nw = 'Gilt nur für Dokumente im Werkzeug (Ablage). Das Original ist eine Datei auf deinem Rechner.';
    menuBei(document.activeElement, befehlsEintraege([['Speichern', 'dokument.speichern'], ['Fassungen …', 'fassung.zeigen']]).concat([{ text: 'HTML herunterladen', aktion: function () { if (O().herunterladen) O().herunterladen(); } }, 'trenner',
      { text: 'Papierkorb', gesperrt: nw }, { text: 'Klassenkopie', gesperrt: nw }, { text: 'Lernsituation zuordnen', gesperrt: nw }]), 'Dokument');
    return true;
  });
  def('bereich:einstellungen', function () { return LW.befehle && LW.befehle['einstellungen.zeigen'] ? true : 'Fehlt in dieser Fassung.'; }, function () { return LW.befehle['einstellungen.zeigen'].ausfuehren(); });

  /* ---------- Block 9 (nacht-band): Vault (Obsidian) im Original ---------- */
  /* Suchen und Lesen in der grossen Ansicht (die Leiste rechts liegt unter dem Original); «Einfügen» setzt den Text nach dem gewählten Element bzw. dem Block der Schreibmarke */
  def('vault.suche', function () { return LW.befehle && LW.befehle['vault.lesen'] ? true : 'Die Vault-Suche fehlt in dieser Fassung.'; }, function (arg) { return LW.befehle['vault.lesen'].ausfuehren(typeof arg === 'string' ? arg : undefined); });
  werkzeugDialog('vault.lesen'); werkzeugDialog('vault.neu-einlesen'); werkzeugDialog('vault.ordner');
  if (typeof LW.einfuegenHtml === 'function') { var einH = LW.einfuegenHtml; LW.einfuegenHtml = function (html, opt) { return B.an() ? einsetzen(opt && opt.vorlage === 'zitat' ? 'Zitat aus dem Vault' : 'Text aus dem Vault', html, 'nach') : einH.apply(this, arguments); }; }   // nacht-band


  /* ---------- Block 10 (nacht-band): Material im Original (Fotos, Illustrationen, Icons, Piktogramme, Emojis, Figuren, Muster; Formen über «Form einfügen») ---------- */
  def('material.zeigen', function () { return LW.material && LW.material.zeige ? true : 'Das Material-Fenster fehlt in dieser Fassung.'; }, function (arg) { return LW.material.zeige(arg); });
  var MAT_TYP = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
  B.materialSperre = function () { return hatZiel() || aktSeite() ? false : 'Zuerst im Original etwas anklicken: Das Material kommt danach (im Text) bzw. auf dieselbe Seite (frei).'; };
  B.material = function (e, wahl, holeDatei) {   // aus 98b (nacht-band): Bild-Material als <img> mit data-URL, ein Schritt
    var g = B.materialSperre(); if (g) { toast(g, 'hinweis'); return Promise.resolve(false); }
    return holeDatei().then(function (dat) {
      return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok({ url: String(r.result), name: dat.name }); }; r.onerror = function () { ok(null); }; r.readAsDataURL(dat.blob); });
    }).then(function (d) {
      if (!d) return false;
      var url = d.url, m = /\.(\w+)$/.exec(d.name || ''), typ = m && MAT_TYP[m[1].toLowerCase()];
      if (typ && !/^data:image\//.test(url)) url = url.replace(/^data:[^;,]*/, 'data:' + typ);   // Blob ohne Typ
      var mm = Math.max(5, Math.min(+wahl.mm || 40, 400)), alt = e.alt || e.n || '';
      if (wahl.ort === 'frei') { var p = aktSeite(); if (!p) { toast(TEXTE.seite); return false; } return schreibe('Material einfügen', R.bildFrei(O().analyse(), p, url, alt, mm), { umbruch: true }); }
      return einsetzen('Material einfügen', '<img src="' + url + '" alt="' + R.escA(alt) + '" style="width:' + mm + 'mm;height:auto">', 'nach');
    });
  };
  /* ---------- Block 11 (nacht-band): Diagramm, Diagramm aus Text, Schaubild im Original.
     Die Dialoge des Werkzeugs (84, 84b, 65) laufen unverändert; nur ihr Unterbau LW.grafik (83) schreibt im Original-Modus in die HTML:
     ein <img> (PNG) mit data-lw-grafik (Art) und data-lw-daten (JSON), ein Schritt. Platz für die Breite: fest 170 × 250 mm (A4 mit Rand). ---------- */
  TEXTE.grafik = 'Zuerst ein Diagramm oder Schaubild anklicken, das hier eingefügt wurde (data-lw-grafik).';
  var GF = null, GF_PLATZ = { b: 170, h: 250, typ: 'text', bloecke: [] };
  function gfQ(id) { var m = /^ho:(\d+)$/.exec(String(id || '')); return m ? +m[1] : 0; }
  function gfBlock(a, q) { var g = R.grafikVon(a, q); if (!g) return null; var bl = { id: 'ho:' + q, typ: 'bild', b: g.b, alt: g.alt }; bl[g.feld] = g.daten; return bl; }
  function gfDaten(bl) { var k = ['diagramm', 'mermaid', 'schaubild'].filter(function (f) { return bl[f] && typeof bl[f] === 'object'; })[0]; return k ? { feld: k, daten: bl[k] } : null; }
  function gfUrl(blob) { return new Promise(function (ok, nein) { var r = new FileReader(); r.onload = function () { ok(String(r.result).replace(/^data:[^;,]*/, 'data:image/png')); }; r.onerror = nein; r.readAsDataURL(blob); }); }
  function gfWahl(feld) { var w = O().wahl(), a = O().analyse(); if (!w || !w.q || !a) return 0; var g = R.grafikVon(a, w.q); return g && g.feld === feld ? w.q : 0; }
  function gfEinbauen() {   // 83-grafik lädt nach 35o: beim ersten Gebrauch bzw. beim Start einbauen
    if (GF || !LW.grafik) return !!GF; GF = LW.grafik;
    var gfAlt = {};
    ['bearbeitenOk', 'merkeOrt', 'zielRahmen', 'finde', 'einfuegen', 'ersetzen', 'loeschen', 'alle'].forEach(function (k) { gfAlt[k] = GF[k]; });
    GF.bearbeitenOk = function () { return B.an() ? true : gfAlt.bearbeitenOk.apply(this, arguments); };
    GF.merkeOrt = function () { return B.an() ? { ho: true, seitenId: null, rahmenId: null, nachBlock: null, inTabelle: null } : gfAlt.merkeOrt.apply(this, arguments); };
    GF.zielRahmen = function () { return B.an() ? GF_PLATZ : gfAlt.zielRahmen.apply(this, arguments); };
    GF.finde = function (id) {
      if (!B.an()) return gfAlt.finde.apply(this, arguments);
      var q = gfQ(id), a = O().analyse(), bl = q && a ? gfBlock(a, q) : null;
      return bl ? { block: bl, rahmen: GF_PLATZ, seite: null, index: 0 } : null;   // seite null: die Dialoge springen danach nicht im Werkzeug
    };
    GF.einfuegen = function (titel, blob, name, ort, setze) {
      if (!B.an()) return gfAlt.einfuegen.apply(this, arguments);
      var bl = { id: 'ho:neu', typ: 'bild' }; setze(bl, GF_PLATZ, { id: 'ho' });
      var g = gfDaten(bl); if (!g) return Promise.reject(new Error('Es fehlen die Daten.'));
      return gfUrl(blob).then(function (url) { var h = R.grafikHtml(url, g.feld, g.daten, bl.alt, bl.b); if (R.istFehler(h)) throw new Error('Das Bild liess sich nicht einsetzen.'); return einsetzen(titel, h, 'nach'); })
        .then(function (ok) { if (ok === false) throw new Error('Das Einfügen ging nicht.'); return 'ho:fertig'; });
    };
    GF.ersetzen = function (titel, id, blob, name, setze) {
      if (!B.an()) return gfAlt.ersetzen.apply(this, arguments);
      var q = gfQ(id), f = GF.finde(id); if (!f) return Promise.reject(new Error('Diesen Inhalt gibt es nicht mehr.'));
      setze(f.block, GF_PLATZ, { id: 'ho' }); var g = gfDaten(f.block);
      return gfUrl(blob).then(function (url) { var neu = R.grafikErsetzen(O().analyse(), q, url, g.feld, g.daten, f.block.alt, f.block.b); return neu === O().quelle() ? true : schreibe(titel, neu); })   // unverändert: kein Schritt, kein Fehler
        .then(function (ok) { if (ok === false) throw new Error('Das Ändern ging nicht.'); return 'ho:fertig'; });
    };
    GF.loeschen = function (titel, id) { if (!B.an()) return gfAlt.loeschen.apply(this, arguments); var q = gfQ(id); return q ? schreibe(titel, Q().entferne(O().analyse(), q)) : false; };
    GF.alle = function (feld) {
      if (!B.an()) return gfAlt.alle.apply(this, arguments);
      var a = O().analyse(), l = []; if (!a) return l;
      for (var i = 1; i <= a.el.length; i++) { var bl = gfBlock(a, i); if (bl && bl[feld]) l.push({ block: bl, seite: null, nr: 0, rahmen: GF_PLATZ }); }
      return l;
    };
    return true;
  }
  LW.an('start', gfEinbauen);
  function gfBefehl(id) { gfEinbauen(); return LW.befehle && LW.befehle[id] ? LW.befehle[id] : null; }
  [['diagramm', 'Diagramme (84)'], ['mermaid', 'Diagramme aus Text (84b)'], ['schaubild', 'Schaubilder (65)']].forEach(function (x) {
    var feld = x[0], fehlt = x[1] + ' fehlen in dieser Fassung.';
    def(feld + '.einfuegen', function () { return gfBefehl(feld + '.einfuegen') && GF ? (gfWahl(feld) ? true : zielGrund()) : fehlt; }, function (arg) {
      var q = gfWahl(feld); return gfBefehl(feld + '.einfuegen').ausfuehren(q && (arg == null || typeof arg !== 'object') ? 'ho:' + q : (arg && typeof arg === 'object' ? arg : (feld === 'mermaid' ? undefined : {})));
    });
    def(feld + '.bearbeiten', function () { return gfBefehl(feld + '.bearbeiten') && GF ? (gfWahl(feld) ? true : TEXTE.grafik) : fehlt; }, function () { return gfBefehl(feld + '.bearbeiten').ausfuehren('ho:' + gfWahl(feld)); });
  });

  /* ---------- Block 12 (nacht-band): Hinweise, Folienformat, Foliennummern, Kasten bearbeiten ---------- */
  alias('panel:hinweise', 'pruefregeln.zeigen');
  def('folien.format', seitenGrund, function (arg) {
    var name = arg && (arg.papier || arg); if (typeof name === 'string') return B.fuehre('seite.format', name);
    var jetzt = R.papierLies(O().analyse()), l = [['F169', 'Breitbild 16:9 (338,7 × 190,5 mm, wie PowerPoint)'], ['F43', 'Standard 4:3 (254 × 190,5 mm)'], ['A4', 'A4 hoch (wie die Datei)']];
    menuBei(document.activeElement, l.map(function (x) { return { text: (x[0] === jetzt ? '✓ ' : '') + x[1], aktion: function () { B.fuehre('seite.format', x[0]); } }; }), 'Folienformat (alle Seiten)');
    return true;
  });
  alias('folien.nummern', 'kopffuss.seitenzahl');
  alias('kasten.bearbeiten', 'rahmen.gestalten');

  /* ---------- Block 13 (nacht-band): Rand-Reiter (Zeichnung aus dem Werkzeug, 51b) ---------- */
  function rrBauer(ix, si, pf, cfg) {
    var e = LW.randreiter.baue({ art: 'dokument', seiten: [] }, ix, si, pf, cfg, false, {}); if (!e) return null;
    e.removeAttribute('contenteditable'); e.classList.remove('lw-zusatz'); return e.outerHTML;
  }
  function rrGrund() {
    if (!LW.randreiter || !LW.randreiter.baue) return 'Rand-Reiter (51b) fehlen in dieser Fassung.';
    var a = O().analyse(); if (!a || !R.seiten(a).length) return TEXTE.seite;
    return R.randreiterIndex(a).ueberschriften.some(function (x) { return x.ebene === 1; }) ? true : 'Die Seiten haben keine Überschriften. Die Rand-Reiter zeigen die Kapitel, also die Überschriften der Datei.';
  }
  B.rrLetzte = null;
  function rrAus(a) { B.rrLetzte = R.randreiterVon(a) || B.rrLetzte; return schreibe('Rand-Reiter aus', R.randreiter(a, null, rrBauer)); }
  def('randreiter.zeigen', rrGrund, function () {
    var a = O().analyse(), da = R.randreiterVon(a), alt = da || B.rrLetzte || {}, S = LW.randreiter.STILE;
    return B.formular('Rand-Reiter (Kapitel am Seitenrand; Kapitel = oberste Überschriftenebene der Datei)', [
      { name: 'an', label: 'Rand-Reiter zeigen', art: 'check', wert: true },
      { name: 'stil', label: 'Stil', art: 'wahl', optionen: LW.randreiter.STIL_IDS.map(function (id) { return [id, S[id].name]; }), wert: alt.stil || 'original' },
      { name: 'ebene2', label: 'Unterkapitel (nächste Überschriftenebene) beim aktiven Kapitel zeigen', art: 'check', wert: !!alt.ebene2 },
      { name: 'farbe', label: 'Farbe des aktiven Reiters (#RRGGBB; leer = Farbe des Stils)', wert: alt.farbe || '' }
    ], 'Übernehmen').then(function (r) {
      if (!r) return false;
      var b = O().analyse();
      if (!r.an) return R.randreiterVon(b) ? rrAus(b) : true;
      var f = String(r.farbe || '').trim(); if (f && !/^#[0-9a-fA-F]{6}$/.test(f)) { toast('Die Farbe bitte als #RRGGBB angeben (z. B. #8B4303).'); return false; }
      var cfg = { an: true, stil: S[r.stil] ? r.stil : 'original', ebene2: !!r.ebene2 }; if (f) cfg.farbe = f.toUpperCase();
      return schreibe('Rand-Reiter', R.randreiter(b, cfg, rrBauer));
    });
  });
  def('randreiter.umschalten', rrGrund, function () {
    var a = O().analyse(); if (R.randreiterVon(a)) return rrAus(a);
    return schreibe('Rand-Reiter ein', R.randreiter(a, B.rrLetzte || { an: true, stil: 'original', ebene2: false }, rrBauer));
  }, { gedrueckt: function () { var a = O().analyse(); return !!(a && R.randreiterVon(a)); } });

  /* ---------- Block 14 (nacht-band): Zeichnen in der Vorführung des Originals (wie 75-zeichnen: Stift, Leuchtstift, Radierer, Laserpunkt).
     Tasten S, H, E, L; Esc = Zeiger. Die Leiste erscheint erst, wenn ein Werkzeug gewählt ist. Striche in mm der Seite, je Seite im Speicher;
     am Ende «Zeichnungen behalten?»: je Seite ein <svg data-lw-zeichnung> (ein Schritt). ---------- */
  var ZF = [['#1A1A1A', 'Schwarz'], ['#D62828', 'Rot'], ['#1D4ED8', 'Blau'], ['#15803D', 'Grün'], ['#F5C400', 'Gelb'], ['#FFFFFF', 'Weiss']];
  var ZW = [[null, 'Zeiger', ''], ['stift', 'Stift', 'S'], ['leucht', 'Leuchtstift', 'H'], ['radierer', 'Radierer', 'E'], ['laser', 'Laserpunkt', 'L']], ZT = { s: 'stift', h: 'leucht', e: 'radierer', l: 'laser' };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function zMm(fr) { var l = fr.lage; return { b: Math.round(l.w * 25.4 / 96 * 10) / 10, h: Math.round(l.h * 25.4 / 96 * 10) / 10 }; }
  function zWerkzeug(w) {
    if (!SCH) return false; SCH.werkzeug = w || null; if (w) SCH.leiste = true;
    if (!SCH.farbe) SCH.farbe = '#D62828';
    if (w !== 'laser') SCH.laser = null; zMalen(); return true;
  }
  B.schauWerkzeug = function (w) { return zWerkzeug(w); };
  B.schauTinte = function () { return SCH ? JSON.parse(JSON.stringify(SCH.tinte || {})) : null; };
  function zLeiste(v, dok) {
    if (v.zl || v.beamer && v.rolle === 'folie') return v.zl;
    var bar = dok.createElement('div'); bar.setAttribute('data-lw-ho-zeichnen', ''); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Zeichnen');
    bar.style.cssText = 'position:absolute;left:12px;bottom:12px;z-index:3;display:flex;gap:4px;padding:4px;background:rgba(30,30,30,.85);border-radius:8px';
    var knopf = function (t, titel, fn) { var b = dok.createElement('button'); b.type = 'button'; b.textContent = t; b.title = titel; b.style.cssText = 'background:#333;color:#eee;border:1px solid #666;border-radius:6px;padding:3px 8px;cursor:pointer;font:13px system-ui,sans-serif'; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); }); bar.appendChild(b); return b; };
    v.zk = ZW.map(function (w) { var b = knopf(w[1], w[1] + (w[2] ? ' (' + w[2] + ')' : ' (Esc)'), function () { zWerkzeug(w[0]); }); b.dataset.w = w[0] || ''; return b; });
    v.zf = knopf('Farbe', 'Farbe des Stifts wechseln', function () { var i = ZF.map(function (f) { return f[0]; }).indexOf(SCH.farbe); SCH.farbe = ZF[(i + 1) % ZF.length][0]; zMalen(); });
    knopf('Seite leeren', 'Alle Striche auf dieser Seite löschen', function () { if (SCH.tinte) delete SCH.tinte[SCH.i]; zMalen(); });
    v.box.appendChild(bar); v.zl = bar; return bar;
  }
  function zPunkt(v, fr, e) { var r = v.zsvg.getBoundingClientRect(), m = zMm(fr); return [Math.round((e.clientX - r.left) / r.width * m.b * 100) / 100, Math.round((e.clientY - r.top) / r.height * m.h * 100) / 100]; }
  function zOverlay(v, fr) {
    if (v.zsvg) return v.zsvg;
    var dok = v.box.ownerDocument, s = dok.createElementNS(SVGNS, 'svg'); s.setAttribute('data-lw-ho-tinte', ''); s.style.cssText = 'position:absolute;z-index:2;overflow:visible;touch-action:none';
    s.addEventListener('pointerdown', function (e) {
      if (!SCH || !SCH.werkzeug || SCH.werkzeug === 'laser') return; e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      var p = zPunkt(v, fr, e), l = SCH.tinte[SCH.i] = SCH.tinte[SCH.i] || [];
      if (SCH.werkzeug === 'radierer') { SCH.zug = { radiert: true }; zRadiere(p); return; }
      var leucht = SCH.werkzeug === 'leucht'; SCH.zug = { farbe: leucht && SCH.farbe === '#D62828' ? '#F5C400' : SCH.farbe, breite: leucht ? 7.2 : 1.2, deck: leucht ? 0.4 : 1, punkte: p.slice() }; l.push(SCH.zug); zMalen();
    });
    s.addEventListener('pointermove', function (e) {
      if (!SCH) return; var p = zPunkt(v, fr, e);
      if (SCH.werkzeug === 'laser') { SCH.laser = p; zMalen(); return; }
      if (!SCH.zug) return; if (SCH.zug.radiert) { zRadiere(p); return; }
      var z = SCH.zug.punkte, dx = p[0] - z[z.length - 2], dy = p[1] - z[z.length - 1]; if (dx * dx + dy * dy < 0.25) return; z.push(p[0], p[1]); zMalen();
    });
    var aus = function () { if (SCH) { SCH.zug = null; } };
    s.addEventListener('pointerup', aus); s.addEventListener('pointercancel', aus); s.addEventListener('pointerleave', function () { if (SCH && SCH.werkzeug === 'laser') { SCH.laser = null; zMalen(); } });
    v.box.appendChild(s); v.zsvg = s; return s;
  }
  function zRadiere(p) { var l = SCH.tinte[SCH.i]; if (!l) return; var vorher = l.length; SCH.tinte[SCH.i] = l.filter(function (z) { for (var i = 0; i < z.punkte.length; i += 2) { var dx = z.punkte[i] - p[0], dy = z.punkte[i + 1] - p[1]; if (dx * dx + dy * dy < 16) return false; } return true; }); if (SCH.tinte[SCH.i].length !== vorher) zMalen(); }
  function zMalen() {
    if (!SCH) return; SCH.tinte = SCH.tinte || {};
    SCH.ansichten.forEach(function (v) {
      var fr = v.frames.filter(function (x) { return !x.versatz; })[0]; if (!fr || !fr.lage || SCH.modus === 'alle') return;
      var hatTinte = (SCH.tinte[SCH.i] || []).length || SCH.laser || SCH.werkzeug; if (!hatTinte && !v.zsvg) return;
      var s = zOverlay(v, fr), m = zMm(fr), fb = fr.f.getBoundingClientRect(), bb = v.box.getBoundingClientRect(), l = fr.lage.r;
      s.style.left = (fb.left - bb.left + l[0]) + 'px'; s.style.top = (fb.top - bb.top + l[1]) + 'px'; s.style.width = l[2] + 'px'; s.style.height = l[3] + 'px';
      s.setAttribute('viewBox', '0 0 ' + m.b + ' ' + m.h); s.style.pointerEvents = SCH.werkzeug && !v.beamer ? 'auto' : 'none';
      s.style.cursor = SCH.werkzeug === 'laser' ? 'none' : SCH.werkzeug ? 'crosshair' : '';
      while (s.firstChild) s.removeChild(s.firstChild);
      (SCH.tinte[SCH.i] || []).forEach(function (z) {
        var p = z.punkte, d = 'M' + p[0] + ' ' + p[1]; for (var i = 2; i < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1]; if (p.length === 2) d += 'l0 0.01';
        var e = s.ownerDocument.createElementNS(SVGNS, 'path'); e.setAttribute('d', d); e.setAttribute('fill', 'none'); e.setAttribute('stroke', z.farbe); e.setAttribute('stroke-width', z.breite); e.setAttribute('stroke-opacity', z.deck); e.setAttribute('stroke-linecap', 'round'); e.setAttribute('stroke-linejoin', 'round'); s.appendChild(e);
      });
      if (SCH.laser) { var c = s.ownerDocument.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', SCH.laser[0]); c.setAttribute('cy', SCH.laser[1]); c.setAttribute('r', 2.2); c.setAttribute('fill', '#FF1A1A'); c.setAttribute('fill-opacity', '0.85'); s.appendChild(c); }
      var bar = SCH.leiste ? zLeiste(v, v.box.ownerDocument) : null;
      if (bar) { (v.zk || []).forEach(function (b) { var an = (b.dataset.w || null) === SCH.werkzeug; b.style.background = an ? '#8B4303' : '#333'; b.setAttribute('aria-pressed', an ? 'true' : 'false'); }); if (v.zf) v.zf.style.borderColor = SCH.farbe; }
    });
  }
  function zLage(fr, d) { if (fr.versatz || !d.r) return; fr.lage = { r: d.r, w: d.w, h: d.h }; zMalen(); }
  function zTaste(k) {   // true: von der Zeichnung verbraucht
    if (!SCH || SCH.modus === 'alle') return false;
    if (k === 'Escape' && SCH.werkzeug) { zWerkzeug(null); return true; }
    var w = ZT[String(k).toLowerCase()]; if (w && String(k).length === 1) { zWerkzeug(SCH.werkzeug === w ? null : w); return true; }
    return false;
  }
  function zBehalten(s) {   // nach dem Ende: fragen, dann ein Schritt
    var t = s.tinte || {}, liste = [];
    Object.keys(t).forEach(function (i) { var st = (t[i] || []).filter(function (z) { return z.punkte && z.punkte.length >= 2; }), sd = s.seiten[+i]; if (st.length && sd && s.mm && s.mm[i]) liste.push({ q: sd.q, b: s.mm[i].b, h: s.mm[i].h, striche: st }); });
    if (!liste.length) return;
    var n = liste.reduce(function (x, z) { return x + z.striche.length; }, 0);
    ui.frage('Zeichnungen behalten?', n + (n === 1 ? ' Strich' : ' Striche') + ' auf ' + liste.length + (liste.length === 1 ? ' Seite' : ' Seiten') + '. «Behalten» legt sie als Zeichnung (SVG) auf die Seiten, ein Schritt; Rückgängig nimmt sie wieder weg.', 'Behalten', 'haupt').then(function (ja) {
      if (ja) schreibe('Zeichnungen behalten', R.zeichnungen(O().analyse(), liste));
    });
  }
  def('zeichnen.zeigen', kfGrund, function () { if (SCH) return zWerkzeug('stift'); var ok = schauStart({ ab: 'aktuell' }); if (ok) zWerkzeug('stift'); return ok; });

  /* schwebe.laser: Laserpunkt über dem ganzen Bildschirm hängt nicht am Dokument; die Funktion des Werkzeugs (78) gilt unverändert (nur in der App) */
  def('schwebe.laser', function () { var b = LW.befehle && LW.befehle['schwebe.laser']; if (!b) return 'Laserpunkt (78) fehlt in dieser Fassung.'; var g = typeof b.aktiv === 'function' ? b.aktiv() : true; return g === undefined ? true : g; }, function (arg) { return LW.befehle['schwebe.laser'].ausfuehren(arg); });

  /* ---------- Tabstopps an festen Stellen (Block 15): setzen (Dialog), bearbeiten/löschen (Dialog), verschieben; Lineal in Block 16 ---------- */
  var TAB_ART_W = [['l', 'Links'], ['r', 'Rechts'], ['m', 'Zentriert'], ['d', 'Dezimal (Komma)']], TAB_FUELL_W = [['', 'Keine'], ['.', 'Punkte ……'], ['-', 'Striche ----'], ['_', 'Linie ____']];
  TEXTE.reihenfolge = 'Zwei Tabstopps eines Absatzes stehen an derselben Stelle. Jeder Tabstopp braucht eine eigene Stelle (die Stopps ordnet das Werkzeug selbst von links nach rechts).';
  // nacht/ablehnungen: TEXTE.fuellung entfällt, Füllzeichen gehen bei allen Tab-Arten (R.tabsInnen, tabPlatz)
  function tabZahl(v) { return Number(String(v == null ? '' : v).trim().replace(',', '.')); }
  def('tabs.setzen', zielGrund, function (arg) {
    return tabQ(true).then(function (zt) { return zt.erzTab ? stelle(true).then(function (zs) { return tabErzDialog(zt, zs, arg); }) : tabsSetzenNormal(arg); });
  });
  function tabErzDialog(zt, zs, arg) {   // nacht-ls107b: Tabstopp im Text vom Skript
    if (zs.fehler || !zs.erz) return schreibe('Tabstopp', zs.fehler ? zs : { fehler: 'erz', satz: 'Tabstopp: Die Schreibmarke in den Text setzen, an dem der Tab stehen soll.' });
    var go = function (t) { return schreibe('Tabstopp setzen', R.tabErz(zs.a, zs.erz, zt.stilBlk, t), { ansicht: 'struktur' }); };
    if (arg && typeof arg === 'object' && arg.pos) return go(arg);
    return B.formular('Tabstopp an der Schreibmarke', [{ name: 'pos', label: 'Stelle in cm vom linken Rand des Absatzes', wert: '8' }, { name: 'art', label: 'Ausrichtung', art: 'wahl', optionen: TAB_ART_W, wert: 'l' }, { name: 'fuell', label: 'Füllzeichen', art: 'wahl', optionen: TAB_FUELL_W, wert: '' }], 'Setzen').then(function (r) {
      if (!r) return false; var p = tabZahl(r.pos); if (!(p > 0 && p < 100)) { toast('Bitte eine Stelle in cm angeben (z. B. 8 oder 12,5).'); return false; }
      return go({ pos: Math.round(p * 100) / 100, art: r.art, fuell: r.fuell });
    });
  }
  function tabsSetzenNormal(arg) {
    return stelle().then(function (z) {
      if (z.fehler) return schreibe('Tabstopp', z);
      var o = R.tabStelleIm(z.a, z.m); if (R.istFehler(o)) return schreibe('Tabstopp', o);
      var davor = o.k ? o.l.tabs[o.k - 1].pos : 0, danach = o.l.tabs[o.k] ? o.l.tabs[o.k].pos : null;
      var go = function (t) { var a = O().analyse(), m2 = R.tabStelleIm(a, z.m); return schreibe('Tabstopp setzen', R.istFehler(m2) ? m2 : R.tabEinfuegen(a, z.m, t), { ansicht: 'struktur' }); };
      if (arg && typeof arg === 'object' && arg.pos) return go(arg);
      var vor = danach ? Math.round((davor + danach) / 2 * 10) / 10 : Math.round((davor + 4) * 10) / 10;
      return B.formular('Tabstopp an der Schreibmarke', [{ name: 'pos', label: 'Stelle in cm vom linken Rand des Absatzes' + (davor || danach ? ' (zwischen ' + davor + ' und ' + (danach || '…') + ')' : ''), wert: String(vor).replace('.', ',') },
        { name: 'art', label: 'Ausrichtung', art: 'wahl', optionen: TAB_ART_W, wert: 'l' }, { name: 'fuell', label: 'Füllzeichen', art: 'wahl', optionen: TAB_FUELL_W, wert: '' }], 'Setzen').then(function (r) {
        if (!r) return false; var p = tabZahl(r.pos); if (!(p > 0 && p < 100)) { toast('Bitte eine Stelle in cm angeben (z. B. 8 oder 12,5).'); return false; }
        return go({ pos: Math.round(p * 100) / 100, art: r.art, fuell: r.fuell });
      });
    });
  }
  function tabQ(erzOk) { return bloecke(['p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th', 'div', 'dt', 'dd']).then(function (z) {
    if (z.fehler) return z; if (z.stilBlk && erzOk) return { erzTab: true, a: z.a, stilBlk: z.stilBlk }; if (z.stilBlk) return { fehler: 'erz', satz: 'Tabstopps gehen hier nicht: Dieser Text wird vom Skript der Datei erzeugt, und ein Tabstopp wirkt nur mit Tabulatorzeichen im Text, die das Skript hier nicht setzt.' };   // nacht-ls107b
    var mit = R.mitTab(z.a), qs = z.qs.map(function (q) { return R.tabAbsatz(z.a, q) || q; }).filter(function (q) { return mit.indexOf(q) >= 0; });
    if (!qs.length && z.m) { var o = R.tabStelleIm(z.a, z.m); if (!R.istFehler(o) && mit.indexOf(o.q) >= 0) qs = [o.q]; }
    return { a: z.a, qs: qs, m: z.m }; }); }
  def('tabs.loeschen', zielGrund, function () { return tabQ().then(function (z) { if (z.fehler) return schreibe('Tabstopps löschen', z); return z.qs.length ? schreibe('Tabstopps im Absatz löschen', R.tabWeg(z.a, z.qs)) : (toast('Hier ist kein Tabstopp.'), false); }); });
  def('tabs.alle-loeschen', function () { return R.mitTab(O().analyse()).length ? true : 'Keine Tabstopps (data-lw-tabs) in der Datei.'; }, function () { var a = O().analyse(); return schreibe('Alle Tabstopps löschen', R.tabWeg(a, R.mitTab(a))); });
  B.tabsBearbeiten = function (q) {   // Dialog: alle Tabs des Absatzes (Stelle, Ausrichtung, Füllzeichen, entfernen); 1 Schritt
    var l = R.tabsLies(O().analyse(), q), f = [];
    l.tabs.forEach(function (t, i) { var n = i + 1; f.push({ name: 'pos' + i, label: 'Tab ' + n + ': Stelle (cm)', wert: String(t.pos).replace('.', ',') }, { name: 'art' + i, label: 'Tab ' + n + ': Ausrichtung', art: 'wahl', optionen: TAB_ART_W, wert: t.art }, { name: 'fuell' + i, label: 'Tab ' + n + ': Füllzeichen', art: 'wahl', optionen: TAB_FUELL_W, wert: t.fuell }, { name: 'weg' + i, label: 'Tab ' + n + ' entfernen', art: 'check', wert: false }); });
    return B.formular('Tabstopps des Absatzes', f, 'Übernehmen').then(function (r) {
      if (!r) return false; var tabs = [], weg = [];
      for (var i = 0; i < l.tabs.length; i++) { var p = tabZahl(r['pos' + i]); if (!(p > 0 && p < 100)) { toast('Bitte jede Stelle in cm angeben.'); return false; } tabs.push({ pos: Math.round(p * 100) / 100, art: r['art' + i], fuell: r['fuell' + i] }); if (r['weg' + i]) weg.push(i); }
      var keep = tabs.filter(function (t, i) { return weg.indexOf(i) < 0; });
      var srt = keep.map(function (t) { return t.pos; }).sort(function (x, y) { return x - y; });
      for (var j = 1; j < srt.length; j++) if (!(srt[j] > srt[j - 1])) { toast(TEXTE.reihenfolge); return false; }
      return schreibe('Tabstopps bearbeiten', R.tabsAendern(O().analyse(), q, tabs, weg), { ansicht: 'struktur' });
    });
  };
  def('tabs.dialog', zielGrund, function () { return tabQ(true).then(function (z) { if (z.erzTab) return stelle(true).then(function (zs) { return tabErzDialog(z, zs); }); if (z.fehler) return schreibe('Tabstopps', z); if (z.qs.length) return B.tabsBearbeiten(z.qs[0]); return B.fuehre('tabs.setzen'); }); });
  def('tabs.verschieben', zielGrund, function (arg) {
    return tabQ().then(function (z) {
      if (z.fehler) return schreibe('Tabstopp verschieben', z);
      var q = z.qs[0]; if (!q) { toast('Hier ist kein Tabstopp. Zuerst «Tabstopp» setzen.'); return false; }
      var i = 0; if (z.m) { var o = R.tabStelleIm(z.a, z.m); if (!R.istFehler(o) && o.q === q && o.k) i = o.k - 1; }
      if (arg && typeof arg === 'object' && arg.cm != null) return schreibe('Tabstopp verschieben', R.tabVerschieben(O().analyse(), q, arg.cm, arg.i != null ? arg.i : i), { ansicht: 'struktur' });
      return ui.eingabe('Tabstopp verschieben', 'Neue Stelle von Tab ' + (i + 1) + ' in cm vom linken Rand', String(R.tabStelle(z.a, q, i)).replace('.', ','), 'Verschieben').then(function (v) {
        if (v === null || v === undefined) return false;
        return schreibe('Tabstopp verschieben', R.tabVerschieben(O().analyse(), q, v, i), { ansicht: 'struktur' });
      });
    });
  });
  /* Ebene löschen: mit Inhalt (Davids Entscheid «Inhalt mitlöschen», wie InDesign); 1 Schritt */
  def('ebene.loeschen', hatEbenen, function (arg) {
    var go = function (n) { var a = O().analyse(), qs = R.inEbene(a, n); B.mehr = []; return schreibe('Ebene «' + n + '» löschen', R.loeschen(a, qs), { umbruch: true, ansicht: 'struktur' }); };
    if (typeof arg === 'string') return go(arg);
    return ebeneWaehlen('Ebene löschen (mit Inhalt)', function (n) { var k = R.inEbene(O().analyse(), n).length; ui.frage('Ebene löschen', 'Die Ebene «' + n + '» und ihr Inhalt (' + k + (k === 1 ? ' Element' : ' Elemente') + ') werden gelöscht. Rückgängig holt alles zurück.', 'Löschen', 'gefahr').then(function (ja) { if (ja) go(n); }); });
  });

  /* ---------- nacht-band A4: Gruppe «Original bearbeiten» in den Einstellungen (Zahnrad oben rechts) ---------- */
  var VOR_TEXT = {
    fettTag: ['Fett schreibt', { mehrheit: 'wie die Datei (die häufigere Kennung)', b: '<b>', strong: '<strong>' }],
    kursivTag: ['Kursiv schreibt', { mehrheit: 'wie die Datei (die häufigere Kennung)', i: '<i>', em: '<em>' }],
    kommentar: ['Kommentar als', { attribut: 'Attribut data-lw-kommentar', 'html-kommentar': 'HTML-Kommentar <!-- … -->' }],
    master: ['Muster schreibt', { stilregel: 'Stilregel je Seitenart (gilt für alle Seiten dieser Art)', attribut: 'Attribut data-lw-muster an jeder Seite (ausdrücklich zugeordnet)', duplizieren: 'Vorlageseite duplizieren (Werte als style in jede Seite kopiert, neue Seiten kopieren die Vorlageseite samt style)' }]   // nacht-par-a
  };
  function vorschlagGruppe(ziel) {
    var el = ui.el, box = el('div', { class: 'lw-feldgruppe', 'data-einst': 'original' });
    box.appendChild(el('p', { class: 'lw-text-leise lw-einst-hinweis', text: 'Wie «Original bearbeiten» neue Stellen in die HTML schreibt. Gilt für dich, über alle Dateien.' }));
    Object.keys(VOR_TEXT).forEach(function (n) {
      var w = el('select', { class: 'lw-auswahl', 'aria-label': VOR_TEXT[n][0], 'data-einst': 'ho-' + n }, B.VORSCHLAG_WERTE[n].map(function (x) { var o = el('option', { value: x, text: VOR_TEXT[n][1][x] }); if (x === B.vorschlag[n]) o.selected = true; return o; }));
      w.addEventListener('change', function () { B.setzeVorschlag(n, w.value); });
      box.appendChild(el('label', { class: 'lw-feld' }, [el('span', { text: VOR_TEXT[n][0] }), w]));
    });
    if (LW.einstellungen.schalter) box.appendChild(LW.einstellungen.schalter('Geänderte Stellen markieren', 'Setzt data-lw-band an jedes Element, das das Band neu schreibt.', function () { return !!B.vorschlag.markierung; }, function (v) { B.setzeVorschlag('markierung', !!v); }, { id: 'ho-markierung' }));
    ziel.appendChild(box);
  }
  B.vorschlaegeZeigen = function () { if (LW.einstellungen && LW.einstellungen.zeige) { LW.einstellungen.zeige('original'); return true; } return false; };
  function meldeVorschlaege() {
    if (meldeVorschlaege.da || !LW.einstellungen || typeof LW.einstellungen.gruppe !== 'function') return;
    meldeVorschlaege.da = true; LW.einstellungen.gruppe('original', { titel: 'Original bearbeiten', prio: 45, zeichne: vorschlagGruppe });
  }
  LW.an('start', function () { meldeVorschlaege(); B.vorschlaegeLaden(); });
  LW.an('einstellungen-bereit', meldeVorschlaege);
  meldeVorschlaege(); if (LW.ablage && LW.ablage.wert) B.vorschlaegeLaden();

  /* ---------- Gründe für alles, was (noch) nicht gebaut ist ---------- */
  var NUR_WERKZEUG = 'Gilt nur für Dokumente im Werkzeug. Im Original-Modus gibt es dafür kein Gegenstück in der HTML.';
  var NUR_ANSICHT = 'Nur Ansicht im Werkzeug-Modell; die Vorschau des Originals zeigt die Datei, wie der Browser sie druckt.';
  var GRUND = {
    'rahmen.autofit-text': 'Im Original nicht übertragbar: «Text verkleinern, bis er passt» braucht eine Messung bei jedem Anzeigen; die HTML bleibt ohne Skript fest. Ersatz: «Form an Text anpassen» oder die Schriftgrösse verkleinern.',
    'kette.verknuepfen': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht). Der Text steht in der HTML in einem Element und fliesst über die Seiten, wie der Browser ihn umbricht.', 'kette.trennen': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).', 'kette.zeigen': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).', 'fluss.einschalten': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).', 'fluss.ausschalten': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).',
    'umfluss.ignorieren': 'Im Original nicht übertragbar: In CSS weicht Text schwebenden Elementen (float) immer aus; ein Absatz kann den Umfluss nicht übergehen. Ersatz: am schwebenden Element «Kein Umfluss» oder «Oben und unten».',
    'kopffuss.schliessen': 'Kopf- und Fusszeile haben im Original keinen eigenen Bearbeitungsmodus: «Kopf- und Fusszeile» ändert sie in einem Schritt, danach ist nichts offen.',
    'ansicht.absatzmarken': NUR_ANSICHT, 'lineal.zeigen': NUR_ANSICHT, 'navigation.zeigen': 'Gliederung: rechts die Spalte «Aufbau» zeigt die Elemente der Datei.', 'objekt.einrasten': NUR_ANSICHT,
    'hilfslinien.zeigen': NUR_ANSICHT, 'hilfslinien.sperren': NUR_ANSICHT, 'raster.zeigen': NUR_ANSICHT, 'raster.ausrichten': NUR_ANSICHT, 'grundlinie.zeigen': NUR_ANSICHT, 'sprache.wellen': NUR_ANSICHT,
    'ansicht.lernende': 'Die Lernenden-Ansicht gilt für Werkzeug-Dokumente; im Original den Knopf «Vorschau» oben nutzen.', 'seiten.sortieren': 'Seiten verschieben: Seite anklicken, dann «Nach oben/unten» im Reiter Element.',
    'projekt.speichern': NUR_WERKZEUG, 'projekt.laden': NUR_WERKZEUG, 'import.html': 'Ein HTML-Original ist schon offen.', 'fassungen.zeigen': NUR_WERKZEUG,
   
    'fluss.umschalten': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).', 'fluss.verbinden': 'Textfluss zwischen Rahmen: das Original hat keine verketteten Rahmen (CSS kennt das nicht).',
    'auswahlbereich.zeigen': 'Auswahlbereich: rechts die Spalte «Aufbau» listet alle Elemente; Shift-Klick wählt mehrere.',
    'schaubild.dossier': 'Schaubild: noch nicht gebaut (Aufwand gross).',
    
    'felder.zeigen': 'Felder: oben «Felder» im Kopf des Original-Modus (35h).',
    'serie.zeigen': 'Seriendruck gibt es für HTML nicht (nicht übertragbar).',     
    'vorlagenpaket.zeigen': NUR_WERKZEUG, 'blattdesign.zeigen': NUR_WERKZEUG, 'design.zeigen': 'Designs: gelten für Werkzeug-Dokumente; im Original die Stilregeln rechts (35j).', 'design.anwenden': 'Designs: gelten für Werkzeug-Dokumente.',
    'seite.doppelseiten': 'Im Original nicht übertragbar: Die HTML hat einzelne Seiten; Chrome druckt keine Doppelseiten (Druckbogen). Für Druckbogen das PDF in einem Programm mit Broschürendruck drucken (z. B. Acrobat Reader: Drucken > Broschüre).',
    'verzeichnis.kuerzel': 'Verzeichnis-Kürzel: noch nicht gebaut.',   // nacht-par-c: aufnahme.zeigen gebaut (35p-c)
    'pdfwerkstatt.zeigen': 'PDF-Werkstatt: für das Original «PDF» oben im Kopf (35i/35m).', 'import.docx': NUR_WERKZEUG,
    'projekt.speichern-v2': NUR_WERKZEUG, 'projekt.speichern-geschuetzt': NUR_WERKZEUG, 'ablage.sicherung-datei': 'Sicherung der Werkzeug-Ablage; das Original speichert «Speichern» als HTML-Datei.', 'ablage.migration-pruefen': NUR_WERKZEUG,
    'bibliothek.papierkorb': NUR_WERKZEUG, 'bibliothek.filter-zuruecksetzen': NUR_WERKZEUG, 'dokument.papierkorb': NUR_WERKZEUG, 'dokument.klassenkopie': NUR_WERKZEUG, 'dokument.lernsituation': NUR_WERKZEUG, 'meine-bilder.verwalten': NUR_WERKZEUG,
    'import.pptx': NUR_WERKZEUG, 'felder.einfuegen.auswahl': 'Auswahlliste gibt es im PDF nicht (Entscheid D7: nur Text, Kästchen, Optionsfeld). Optionsfelder nehmen.', 'felder.einfuegen.liste': 'Auswahlliste gibt es im PDF nicht (Entscheid D7). Optionsfelder nehmen.'
  };
  /* nacht-band Block 12: Gründe für den Rest (ehrlich: «nicht übertragbar» = deaktiviert; was ginge, aber fehlt, heisst «noch nicht gebaut») */
  (function () {
    var MASTER = 'Folienmaster und Muster gibt es nur im Werkzeug-Modell. Im Original übernehmen die Stilregeln der Datei diese Rolle (rechts «Stilregeln»; «Formatvorlage neu definieren» ändert eine Regel für alle Elemente).';
    var DESIGN = 'Designs, Blatt-Designs und Vorlagenpakete gelten für Werkzeug-Dokumente. Im Original bestimmen die Stilregeln der Datei das Aussehen (rechts «Stilregeln»).';
    var LAYOUT = 'Folienlayouts und Seitenvorlagen sind Platzhalter im Werkzeug-Modell; die HTML hat keine. Neue Seite im Original: «Neue Seite» bzw. «Seite duplizieren».';
    var LP = 'Teile, Zonen und Seitenvorlagen des Lernpfads sind Daten im Werkzeug-Modell; im Original gibt es sie nicht. Neue Seite: «Neue Seite» bzw. «Seite duplizieren».';
    var FARBEN = 'Die Farben folgen im Werkzeug dem Design des Dokuments; das Original hat kein Design. Farbe ändern: das Bild bzw. Schaubild bearbeiten.';
    var g = {
      'hilfslinie.neu': NUR_ANSICHT, 'hilfslinie.setze': NUR_ANSICHT, 'hilfslinie.loeschen': NUR_ANSICHT, 'hilfslinien.loeschen': NUR_ANSICHT, 'grundlinie.einstellen': NUR_ANSICHT, 'raster.einstellen': NUR_ANSICHT,
      'master.dialog': MASTER, 'master.zeigen': MASTER, 'muster.ueberschreiben': MASTER, 'muster.loesen': MASTER, 'muster.zuruecksetzen': MASTER, 'muster.anwenden': MASTER,
      'design.entfernen': DESIGN, 'vorlagenpaket.anwenden': DESIGN, 'blattdesign.anwenden': DESIGN, 'blattdesign.entfernen': DESIGN, 'band:katalog:designs': DESIGN,
      'folien.layout': LAYOUT, 'folien.layout-zuruecksetzen': LAYOUT, 'panel:folien-layout': LAYOUT, 'seitenvorlage.zeigen': LAYOUT,
      'lp.zonen': LP, 'lp.seite.eigenschaften': LP, 'lp.seite.neu': LP,
      'schaubild.farbenNachfuehren': FARBEN, 'symbol.farbenNachfuehren': FARBEN,
      'symbol.aendern': 'Bild-Symbole des Werkzeugs gibt es im Original nicht; «Symbol» fügt dort ein Zeichen ein. Ändern: das Zeichen überschreiben, ein Bild über «Bild ersetzen».',
      'schaubild.dossier': 'Schaubild aus einzelnen Formen gibt es nur im Werkzeug. Im Original: «Schaubild einfügen» (als Bild mit Daten, im Dialog bearbeitbar).',
      'verzeichnis.kuerzel': 'Verzeichnis-Kürzel sind Werkzeug-Daten; im Original nicht übertragbar. Einträge ins Verzeichnis kommen dort aus den Überschriften.',
      // nacht-par-c: aufnahme.zeigen, aufnahme.video, schwebe.fenster gebaut (35p-c)
      'sprache.autokorrektur': 'Autokorrektur: noch nicht gebaut (beim Tippen im Original greift sie nicht; die Liste gehört zum Werkzeug).', 'sprache.autokorrektur-schalten': 'Autokorrektur: noch nicht gebaut (beim Tippen im Original greift sie nicht).'   // nacht-par-c: varianten.*, bereich:bausteine-galerie gebaut (35p-c)
    };
    Object.keys(g).forEach(function (k) { GRUND[k] = g[k]; });
    /* nacht-band Korrektur der Leitung (04.12.): diese 50 waren zu früh «deaktiviert»; sie gehen über CSS, Attribute, Einfügen, Umbau oder eine Anzeige über dem Original und werden gebaut */
    var ZURUECK = 'fluss.verbinden fluss.einschalten fluss.ausschalten fluss.umschalten kette.verknuepfen kette.trennen kette.zeigen seiten.sortieren objekt.einrasten hilfslinie.neu hilfslinie.setze hilfslinie.loeschen hilfslinien.zeigen hilfslinien.sperren hilfslinien.loeschen raster.zeigen raster.ausrichten raster.einstellen grundlinie.zeigen grundlinie.einstellen auswahlbereich.zeigen felder.zeigen kopffuss.schliessen navigation.zeigen lp.seite.neu lp.seite.eigenschaften lp.zonen ansicht.absatzmarken symbol.aendern symbol.farbenNachfuehren schaubild.farbenNachfuehren schaubild.dossier master.dialog muster.ueberschreiben muster.loesen muster.zuruecksetzen master.zeigen muster.anwenden design.zeigen design.anwenden design.entfernen vorlagenpaket.zeigen vorlagenpaket.anwenden blattdesign.zeigen blattdesign.anwenden blattdesign.entfernen seitenvorlage.zeigen lineal.zeigen sprache.wellen band:katalog:designs'.split(' ');
    ZURUECK.forEach(function (k) { GRUND[k] = 'Im Original-Modus noch nicht gebaut (wird gebaut; Weg über CSS, Attribute, Einfügen oder eine Anzeige über dem Original).'; });
    /* nacht-band Leitung 04.12.: 8 weitere werden gebaut; 2 warten auf Davids Entscheid D7 */
    'fassungen.zeigen dokument.klassenkopie import.docx import.pptx umfluss.ignorieren folien.layout folien.layout-zuruecksetzen ansicht.lernende ablage.migration-pruefen seite.doppelseiten rahmen.autofit-text projekt.speichern projekt.speichern-v2 projekt.speichern-geschuetzt projekt.laden ablage.sicherung-datei serie.zeigen import.html verzeichnis.kuerzel panel:folien-layout'.split(' ').forEach(function (k) { delete GRUND[k]; });   // nacht-par-d: 8 + 12 in 35p-d gebaut
    /* nacht-band David 04.12.: «Trotzdem versuchen» (12 werkzeuginterne) und «Auswahlfelder bauen» (D7): alle werden gebaut oder mit Beleg gemeldet */
    'felder.einfuegen.auswahl felder.einfuegen.liste'.split(' ').forEach(function (k) { GRUND[k] = 'Im Original-Modus noch nicht gebaut (wird gebaut).'; });
    'bibliothek.papierkorb bibliothek.filter-zuruecksetzen meine-bilder.verwalten dokument.papierkorb dokument.lernsituation pdfwerkstatt.zeigen'.split(' ').forEach(function (k) { delete GRUND[k]; });   // laufen durch (DURCH)
    'felder.zeigen felder.einfuegen.auswahl felder.einfuegen.liste lp.seite.neu lp.seite.eigenschaften lp.zonen symbol.aendern symbol.farbenNachfuehren schaubild.farbenNachfuehren schaubild.dossier kopffuss.schliessen seiten.sortieren'.split(' ').forEach(function (k) { delete GRUND[k]; });   // nacht-par-e: in 35p-e gebaut
    GRUND['bild.zuschneiden'] = 'Zuschneiden mit der Maus: noch nicht gebaut (Brücke im Rahmen folgt). Zuschneiden in Prozent geht schon.';
    'fluss.verbinden fluss.einschalten fluss.ausschalten fluss.umschalten kette.verknuepfen kette.trennen kette.zeigen maus:groesse maus:drehen maus:gummiband maus:fuehrungslinien bild.zuschneiden sprache.autokorrektur sprache.autokorrektur-schalten objekt.einrasten'.split(' ').forEach(function (k) { delete GRUND[k]; });   // nacht-par-b: gebaut in 35p-b-fluss-maus.js
  })();
  /* nacht-band Leitung 04.12.: Werkzeug-Befehle, die ohne offenes Dokument gehen, laufen auch im Original-Modus unverändert */
  var DURCH = /^(ho\.|befehlsfeld|einstellungen|hilfe\.(zeigen|tasten|ueber)(?![\w-])|app\.(?!drucken$)|band\.|anzeige\.|(bibliothek\.papierkorb|bibliothek\.filter-zuruecksetzen|meine-bilder\.verwalten|dokument\.papierkorb|dokument\.lernsituation|pdfwerkstatt\.zeigen)$)/;
  B.betroffen = function (id) { return !!id && !DURCH.test(id); };   // nacht-par-h: export.pdf*, export.broschuere, app.drucken laufen über 35p-h-rest.js
  B.aktiv = function (id) {
    var b = BEF[id];
    if (b) { if (!O().analyse()) return 'Das Original lädt noch.'; try { var a = b.aktiv(); return a === undefined ? true : a; } catch (e) { return 'Das geht gerade nicht.'; } }
    if (!B.betroffen(id)) return true;   // nacht-band: DURCH = Sache des Werkzeugs
    return GRUND[id] || 'Im Original-Modus noch nicht gebaut.';
  };
  B.status = function (id) { return !B.betroffen(id) ? 'durch' : BEF[id] ? 'aktiv' : GRUND[id] ? (/noch nicht gebaut/.test(GRUND[id]) ? 'noch nicht gebaut' : 'deaktiviert') : 'noch nicht gebaut'; };
  B.grundText = function (id) { return BEF[id] || !B.betroffen(id) ? null : GRUND[id] || 'Im Original-Modus noch nicht gebaut.'; };   // nacht-band: DURCH hat keinen Grund
  B.befehle = function () { return Object.keys(BEF); };
  var SVG_ANORDNEN = { 'objekt.vorn': 1, 'objekt.vor': 1, 'objekt.zurueck': 1, 'objekt.hinten': 1, 'ausrichten.drehen90': 1, 'objekt.sperren': 1, 'objekt.entsperren': 1 };   // nacht-par-i
  B.fuehre = function (id, arg) {
    var g = B.aktivMit(id, arg);
    if (g !== true) { toast(typeof g === 'string' ? g : 'Das geht gerade nicht.'); return false; }
    if (SVG_ANORDNEN[id]) { svgModus = true; setTimeout(function () { svgModus = false; }, 0); }   // nacht-par-i
    try { var r = BEF[id].tun(arg); if (r && r.then) r.then(null, function (e) { console.error('LW hoBand ' + id, e); toast('«' + id + '» ging nicht.', 'fehler'); }); return r; }
    catch (e) { console.error('LW hoBand ' + id, e); toast('«' + id + '» ging nicht.', 'fehler'); return false; }
  };

  /* ---------- Haken für 14d (// nacht-band) ---------- */
  function befehlVon(t) { return t.f ? (LW.echt && LW.echt[t.f]) || ('funktion:' + t.f) : (t.b || t.haken); }
  B.befehlVon = befehlVon;
  /* Gründe je Argument (ein Befehl, mehrere Knöpfe) */
  var ARG_GRUND = {};   // nacht-par-e: «felder» läuft jetzt über felder.zeigen (35p-e)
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
      schreibe: function (v) { return mitBloecken(t.label || 'Abstand', function (a, qs) { var o = {}; o[z[0]] = v === null || v === undefined ? null : v + z[1]; return R.stile(a, qs, o); }); }   // F5: 0 bleibt 0 (nicht löschen)
    };
  };
  /* Text eines Zahlfelds (Reiter Element) -> Wert: leer = null (Angabe entfernen), Zahl (auch 0, Komma), sonst undefined (nichts tun) */
  B.zahlEingabe = function (text) { var t = String(text == null ? '' : text).trim().replace(',', '.'); if (t === '') return null; return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : undefined; };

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
      else if (e.getAttribute('role') === 'option' || e.closest('[class*="katalog"]')) { var d = e.closest('[data-katalog]'), k = d && d.getAttribute('data-katalog'); var a2 = /design/.test(k || '') || (LW.bandO.aktiv && LW.bandO.aktiv() === 'entwurf') ? B.aktiv('design.anwenden') : B.aktiv('vorlage.setzen'); g = a2 === true ? null : a2; }   // nacht-par-a: design.anwenden ist gebaut (vorher GRUND)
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
    if (!platz) platz = { eltern: band.parentNode, nach: band.nextSibling, band: band };
    var koerper = huelle.querySelector('.lw-ho-koerper');
    huelle.insertBefore(band, koerper || null);
    band.classList.add('lw-band--ho');
    zeichne(true);
  }
  function bandRaus() {
    var band = platz && (document.getElementById('lw-band') || platz.band); if (!band || !platz) return;   // die Hülle ist beim Schliessen schon weg (35d abbauen): das Band hängt dann nicht mehr im Dokument
    platz.eltern.insertBefore(band, platz.nach && platz.nach.parentNode === platz.eltern ? platz.nach : null);
    band.classList.remove('lw-band--ho'); platz = null;
    zeichne(true);
  }
  function zeichne(mitReiter) { try { if (LW.bandO && LW.bandO.neuZeichnen) LW.bandO.neuZeichnen(mitReiter); else if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { console.error('LW hoBand zeichnen', e); } }
  function auf() { try { if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { /* weiter */ } }
  B.taste = function (k, shift) { if (k === 'f6') { if (B.an()) B.fuehre('taste:f6', { zurueck: !!shift }); return; } var id = { b: 'text.fett', i: 'text.kursiv', u: 'text.unterstrichen', k: 'link.einfuegen' }[k]; if (id && B.an()) B.fuehre(id); };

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
  /* nacht-par-f (P1): Enter beim Bearbeiten teilt den Absatz (35c meldet «absatz»); danach geht es im neuen Absatz weiter (Schreibmarke am Anfang) */
  LW.an('ho-absatz', function (m) {
    var a = O().analyse(); if (!a || !m || !m.q) return;
    var tk = Q().textknoten(a, m.q);
    if (!(tk.length === 0 && m.i === 0 && m.wert === '') && (!tk[m.i] || tk[m.i].wert !== m.wert)) { toast('Die Stelle passt nicht mehr zur Datei. Es wurde kein neuer Absatz gemacht.'); return; }
    var r = R.teileAbsatz(a, m.q, m.i, m.o);
    if (r.fehler) { toast(meldung(r)); return; }
    if (O().aendere('Neuer Absatz', r.src, { waehle: r.stelle, umbruch: true })) bearbNach = { stelle: r.stelle, zeit: Date.now() };
  });
  B.absatzNachLaden = function () { return bearbNach; };
  LW.an('ho-bereit', function () {
    if (wahlNach) setTimeout(sendeWahlNach, 0);
    if (bearbNach) {
      var w = bearbNach; bearbNach = null;
      setTimeout(function () {
        var a = O().analyse(), q = a && O().qAnStelle(a, w.stelle);
        if (q) O().sende({ art: 'bearbeite', q: q, texte: Q().textknoten(a, q).map(function (t) { return t.wert; }), anfang: true, leer: true });
      }, 0);
    }
  });
  B.wq = wq; B.aktSeite = aktSeite; B.bildQ = bildQ; B.befehlsEintraege = befehlsEintraege; B.klassen = klassen; B.vorlageJetzt = vorlageJetzt; B.istJetzt = istJetzt; B.einsetzenAm = einsetzen; B.texte = TEXTE; // nacht-par-i
  LW.an('ho-gezogen', function (g) { var a = O().analyse(); if (!a || !g || !g.q) return; schreibe('Frei verschieben', R.verschiebeFrei(a, g.q, g.dx, g.dy), { umbruch: true }); });
})();
