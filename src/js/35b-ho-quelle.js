/* == 35b-ho-quelle.js: HTML-Original als Zeichenkette (Etappe 1 «Quelle», BAUPLAN Task 1.1, Fassung 2).
   Die Datei bleibt das Original (a.src). Kennungen gibt es nur in der Ansichtskopie (stempel). Jede Änderung setzt nur die
   betroffene Stelle neu, mit parse5-Positionen; alles ausserhalb bleibt Byte für Byte (Entitäten, U+00A0, CRLF, BOM).
   Positionen sind UTF-16-Einheiten der JS-Zeichenkette. Nichts hier fasst das DOM an.
   Fehler kommen als Objekt { fehler: 'skript' | 'rohtext' | 'aufbau' | 'ort' | 'void' | 'ziel' | 'bereich' | 'art' | 'patch' } zurück, nie still.
   Textknoten-Regel (gleich wie die Brücke): alle Textknoten im Teilbaum von q in Dokumentreihenfolge, ohne den Inhalt von
   script, style und template (auch verschachtelt); Kommentare zählen nicht. */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var Q = LW.hoQuelle = {};

  function p5() { if (!window.parse5 || !window.parse5.parse) throw new Error('parse5 fehlt (lib/parse5.js)'); return window.parse5; }
  function kinder(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function setze(src, s, e, neu) { return src.slice(0, s) + neu + src.slice(e); }

  var ROH = { script: 1, style: 1, xmp: 1, noscript: 1, iframe: 1, noembed: 1, noframes: 1, plaintext: 1 };   // Rohtext (M5)
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1, param: 1, keygen: 1, basefont: 1, bgsound: 1, frame: 1 };
  var LEER = /[\t\n\f\r ]/, NAME = /^([^\t\n\f\r ][^\t\n\f\r =]*)([\t\n\f\r ]*=[\t\n\f\r ]*)?([\s\S]*)$/;   // HTML-Leerraum (U+00A0 gehört nicht dazu); Attributname darf mit «=» beginnen
  var OHNE_TEXT = { script: 1, style: 1, template: 1 };   // Textknoten-Regel der Brücke (Befund 18)

  /* ---------- Analyse ---------- */
  Q.analysiere = function (src) {
    src = String(src);
    var P = p5(), doc = P.parse(src, { sourceCodeLocationInfo: true }), roh = [], el = [], gesehen = {};
    (function lauf(n, inTemplate) {
      kinder(n).forEach(function (k) {
        if (!k.tagName) return;
        if (ort(k) && ort(k).startTag) roh.push({ n: k, t: inTemplate });
        lauf(k, inTemplate || k.tagName === 'template');
      });
    })(doc, false);
    roh.sort(function (x, y) { return ort(x.n).startOffset - ort(y.n).startOffset; });   // stabil: das Original vor seinen Klonen
    roh.forEach(function (r) {
      var s = ort(r.n).startOffset;
      if (gesehen[s]) { r.n.lwQ = gesehen[s]; return; }   // Formatierungs-Klon (M2): gleiche Stelle nur einmal
      el.push(r.n); r.n.lwQ = gesehen[s] = el.length; r.n.lwImTemplate = r.t;
    });
    return { src: src, doc: doc, el: el, zeilenende: /\r\n/.test(src) ? '\r\n' : '\n' };
  };
  /* Ende eines Elements: parse5 lässt bei Rohtext/RCDATA ohne Endtag bis Dateiende (z. B. <title>, <noscript>) endOffset = startOffset
     stehen (gemessen); dann gilt das Ende des Start-Tags bzw. des letzten Kindes. */
  function ende(n) {
    var L = ort(n), e = Math.max(L.endOffset, L.startTag ? L.startTag.endOffset : 0, L.endTag ? L.endTag.endOffset : 0);
    kinder(n).forEach(function (k) { var Lk = ort(k); if (Lk) e = Math.max(e, k.tagName && Lk.startTag ? ende(k) : Lk.endOffset); });
    return e;
  }
  function knoten(a, q) { var n = (q === (q | 0)) && a.el[q - 1]; if (!n) throw new Error('Stelle ' + q + ' gibt es nicht'); return n; }
  function istVoid(a, n) {   // Void oder selbstschliessend (Fremdinhalt wie <rect/>)
    var L = ort(n);
    if (VOID[n.tagName]) return true;
    return !L.endTag && a.src.charAt(L.startTag.endOffset - 2) === '/' && n.namespaceURI !== 'http://www.w3.org/1999/xhtml';
  }

  /* ---------- Ansichtskopie ---------- */
  Q.stempel = function (a, praefix) {
    praefix = String(praefix == null ? '' : praefix);
    if (!/^[a-z0-9]{1,24}$/.test(praefix)) throw new Error('Präfix für die Kennung: nur a–z und 0–9');
    var src = a.src, teile = [], pos = 0, name = ' data-lw-q-' + praefix + '="';
    a.el.forEach(function (n, i) {
      if (n.tagName === 'script' || n.tagName === 'style' || n.lwImTemplate) return;   // nie in script/style/template-Inhalt (M4)
      var st = ort(n).startTag.startOffset + 1, m = /^[^\t\n\f\r \/>]+/.exec(src.slice(st, st + 120)), at = st + (m ? m[0].length : 0);
      teile.push(src.slice(pos, at), name + (i + 1) + '"'); pos = at;
    });
    teile.push(src.slice(pos));
    return teile.join('');
  };

  /* ---------- Textknoten und Abbild Quelle <-> Text ---------- */
  function textliste(n, aus) {
    if (OHNE_TEXT[n.tagName]) return aus;
    kinder(n).forEach(function (k) { if (k.nodeName === '#text') aus.push(k); else if (k.tagName) textliste(k, aus); });
    return aus;
  }
  Q.textknoten = function (a, q) {
    return textliste(knoten(a, q), []).map(function (t, i) { var L = ort(t); return { i: i, wert: t.value, s: L ? L.startOffset : null, e: L ? L.endOffset : null }; });
  };

  /* Probe m9: alle Textknoten des Dokuments in Dokumentreihenfolge (gleiche Regel wie die Brücke für das ganze Dokument).
     g = Ordnungszahl; q/i = Elternelement und Index in dessen Liste (für ersetzeText); q 0 = Elternelement ohne Stelle in der Quelle. */
  Q.alleTexte = function (a) {
    var listen = new Map();
    return textliste(a.doc, []).map(function (t, g) {
      var p = t.parentNode, q = p && p.lwQ && ort(p) && a.el[p.lwQ - 1] === p ? p.lwQ : 0, i = -1, L = ort(t);   // Formatierungsklon (M2): nicht das Element q
      if (q) { if (!listen.has(p)) listen.set(p, textliste(p, [])); i = listen.get(p).indexOf(t); }
      return { g: g, q: q, i: i, wert: t.value, s: L ? L.startOffset : null, e: L ? L.endOffset : null };
    });
  };

  var cacheText = {}, cacheAttr = {};
  function dekodiereText(atom) {
    if (cacheText.hasOwnProperty(atom)) return cacheText[atom];
    var f = p5().parseFragment(atom), v = '';
    f.childNodes.forEach(function (k) { v += k.value || ''; });
    return (cacheText[atom] = v);
  }
  function dekodiereAttr(atom, folge) {   // im Attribut hängt die Dekodierung vom Folgezeichen ab (&amp= bleibt roh)
    var k = atom + '\u0000' + folge;
    if (cacheAttr.hasOwnProperty(k)) return cacheAttr[k];
    var f = p5().parseFragment('<i a="' + atom + folge + '">'), v = f.childNodes[0] && f.childNodes[0].attrs[0] ? f.childNodes[0].attrs[0].value : null;
    if (v !== null && folge) v = v.slice(-folge.length) === folge ? v.slice(0, -folge.length) : null;
    return (cacheAttr[k] = v);
  }
  var ENT = /^&(?:#[xX][0-9a-fA-F]*;?|#[0-9]*;?|[A-Za-z0-9]*;?)/;
  /* Zerlegt src[s, e) in Atome { s, e, d } (d = dekodierter Text). Atome: Entität, CRLF/CR, ein Codepunkt.
     Prüft gegen den Wert von parse5; passt es nicht, ist die Position nicht verlässlich -> null (gemessen: Text nach </head> ohne <body>,
     den der Parser aufteilt, bekommt eine Startposition mitten in einer Entität). */
  function atome(src, s, e, wert, imAttr) {
    var aus = [], i = s, d = '';
    while (i < e) {
      var c = src.charCodeAt(i), j, t;
      if (c === 38) {   // &
        var m = ENT.exec(src.slice(i, Math.min(e, i + 40)));
        j = i + m[0].length;
        if (imAttr) { var f = j < e && /[=A-Za-z0-9]/.test(src.charAt(j)) ? src.charAt(j) : ''; t = dekodiereAttr(src.slice(i, j), f); if (t === null) return null; }
        else t = dekodiereText(src.slice(i, j));
        if (imAttr && t === src.slice(i, j) && j > i + 1) { j = i + 1; t = '&'; }   // A3-4: im Attribut kein Verweis (z. B. «&ampx»): wörtlicher Text, Zeichen für Zeichen
      } else if (c === 13) { j = src.charCodeAt(i + 1) === 10 && i + 1 < e ? i + 2 : i + 1; t = '\n'; }
      else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < e) { j = i + 2; t = src.slice(i, j); }
      else { j = i + 1; t = src.charAt(i); }
      aus.push({ s: i, e: j, d: t }); d += t; i = j;
    }
    return d === wert ? aus : null;
  }
  function mitPositionen(at) { if (!at) return null; var p = 0; at.forEach(function (x) { x.d0 = p; p += x.d.length; x.d1 = p; }); return at; }
  /* Dekodierter Bereich [d0, d1) -> Quellbereich, auf ganze Atome erweitert */
  function quellbereich(at, d0, d1) {
    var i0 = -1, i1 = -1, k;
    for (k = 0; k < at.length; k++) if (at[k].d1 > d0) { i0 = k; break; }
    if (d1 <= d0) {   // reines Einfügen an der Grenze
      if (i0 < 0) return { s: at.length ? at[at.length - 1].e : null, e: at.length ? at[at.length - 1].e : null, D0: d0, D1: d0 };
      if (at[i0].d0 === d0) return { s: at[i0].s, e: at[i0].s, D0: d0, D1: d0 };
      return { s: at[i0].s, e: at[i0].e, D0: at[i0].d0, D1: at[i0].d1 };
    }
    for (k = at.length - 1; k >= 0; k--) if (at[k].d0 < d1) { i1 = k; break; }
    return { s: at[i0].s, e: at[i1].e, D0: at[i0].d0, D1: at[i1].d1 };
  }
  function escText(t, nl) { t = String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); return nl === '\r\n' ? t.replace(/\r?\n/g, '\r\n') : t; }
  function escAttr(t, quote) { t = String(t).replace(/&/g, '&amp;'); return quote === "'" ? t.replace(/'/g, '&#39;') : t.replace(/"/g, '&quot;'); }

  /* ---------- Text ändern (K1, M1, M5) ---------- */
  Q.ersetzeText = function (a, q, i, vorher, nachher) {
    var t = textliste(knoten(a, q), [])[i];
    if (!t) return { fehler: 'skript' };                                   // diesen Textknoten gibt es in der Quelle nicht
    if (t.parentNode && ROH[t.parentNode.tagName]) return { fehler: 'rohtext' };
    if (String(vorher) !== t.value) return { fehler: 'skript' };           // Text kam vom Skript, nicht aus der Datei (K1)
    if (!ort(t)) return { fehler: 'skript' };
    vorher = String(vorher); nachher = String(nachher);
    /* Text direkt unter head/html: nur Leerraum. Sichtbarer Text dort wandert neu geparst in den body (und head-Kinder danach mit) */
    if (t.parentNode && (t.parentNode.tagName === 'head' || t.parentNode.tagName === 'html') && !/^[\t\n\f\r ]*$/.test(nachher)) return { fehler: 'aufbau' };
    if (vorher === nachher) return a.src;
    var v = 0, h = 0, m = Math.min(vorher.length, nachher.length);
    while (v < m && vorher.charCodeAt(v) === nachher.charCodeAt(v)) v++;
    while (h < m - v && vorher.charCodeAt(vorher.length - 1 - h) === nachher.charCodeAt(nachher.length - 1 - h)) h++;
    var L = ort(t), at = mitPositionen(atome(a.src, L.startOffset, L.endOffset, t.value, false));
    if (!at) return { fehler: 'ort' };   // Position des Knotens passt nicht zum Text: lieber nichts schreiben
    /* Ein rohes «<» oder «&» neben der Stelle kann mit dem neuen Text ein Tag oder eine Entität bilden (gemessen: «<» + «a»).
       Darum wird der neue Knoten im Kontext seines Elternelements geprüft; passt er nicht, wird zuerst je ein Nachbaratom mit
       neu geschrieben, dann der ganze Knoten; ändert sich der Aufbau trotzdem: { fehler: 'aufbau' }. */
    var b = at.length ? quellbereich(at, v, vorher.length - h) : { s: L.startOffset, e: L.endOffset, D0: 0, D1: 0 }, versuche = [b];
    if (at.length) {
      var i0 = 0, i1 = at.length - 1, k;
      for (k = 0; k < at.length; k++) { if (at[k].s < b.s) i0 = k; if (at[k].e > b.e && i1 === at.length - 1 && at[k].s >= b.e) { i1 = k; break; } }
      versuche.push({ s: Math.min(b.s, at[i0].s), e: Math.max(b.e, at[i1].e), D0: Math.min(b.D0, at[i0].d0), D1: Math.max(b.D1, at[i1].d1) });
      versuche.push({ s: L.startOffset, e: L.endOffset, D0: 0, D1: vorher.length });
    }
    for (var x = 0; x < versuche.length; x++) {
      var w = versuche[x], stueck = escText(nachher.slice(w.D0, nachher.length - (vorher.length - w.D1)), a.zeilenende);
      var knotenNeu = a.src.slice(L.startOffset, w.s) + stueck + a.src.slice(w.e, L.endOffset);
      if (textImKontext(t.parentNode, knotenNeu) !== nachher) continue;
      // <pre>/<textarea>/<listing>: der Parser verschluckt einen Zeilenumbruch direkt nach dem Start-Tag; beginnt der Knoten dort neu mit «\n», braucht die Quelle einen mehr
      var el = t.parentNode, Le = ort(el);
      if (/^(pre|textarea|listing)$/.test(el.tagName) && Le && Le.startTag && L.startOffset === Le.startTag.endOffset && w.s === L.startOffset && /^\r?\n/.test(stueck)) stueck = a.zeilenende + stueck;
      return setze(a.src, w.s, w.e, stueck);
    }
    return { fehler: 'aufbau' };
  };
  function textImKontext(eltern, html) {   // dekodierter Text, wenn html im Elternelement nur Text ergibt, sonst null
    var f; try { f = p5().parseFragment(eltern, html); } catch (x) { return null; }
    var v = '', nurText = true;
    f.childNodes.forEach(function (k) { if (k.nodeName === '#text') v += k.value; else nurText = false; });
    return nurText && f.childNodes.length <= 1 ? v : null;
  }

  /* ---------- Elemente ---------- */
  function innen(n) { var L = ort(n); return { s: L.startTag.endOffset, e: L.endTag ? L.endTag.startOffset : ende(n), offen: !L.endTag }; }
  Q.ausschnitt = function (a, q) { var n = knoten(a, q); return a.src.slice(ort(n).startOffset, ende(n)); };
  Q.ersetzeInnen = function (a, q, html) {
    var n = knoten(a, q);
    if (istVoid(a, n)) return { fehler: 'void' };
    var r = innen(n), rest = r.offen ? (/[\t\n\f\r ]*$/.exec(a.src.slice(r.s, r.e)) || [''])[0] : '';
    return setze(a.src, r.s, r.e, html + rest);
  };
  Q.ersetzeAussen = function (a, q, html) { var n = knoten(a, q); return setze(a.src, ort(n).startOffset, ende(n), html); };
  Q.entferne = function (a, q) { return Q.ersetzeAussen(a, q, ''); };
  function einfuegeStelle(a, n, wo) {
    var L = ort(n);
    if (wo === 'vor') return L.startOffset;
    if (wo === 'nach') return ende(n);
    if (wo !== 'anfang' && wo !== 'ende') throw new Error('Ort «' + wo + '» gibt es nicht (vor, nach, anfang, ende)');
    if (istVoid(a, n)) return null;
    var r = innen(n);
    if (wo === 'anfang') return r.s;
    return r.offen ? r.e - (/[\t\n\f\r ]*$/.exec(a.src.slice(r.s, r.e)) || [''])[0].length : r.e;
  }
  Q.fuegeEin = function (a, q, html, wo) {
    var at = einfuegeStelle(a, knoten(a, q), wo);
    if (at === null) return { fehler: 'void' };
    return setze(a.src, at, at, html);
  };
  Q.verschiebe = function (a, q, zielQ, wo) {   // M6: ausschnitt + entferne + fuegeEin in einem Schritt
    var n = knoten(a, q), L = ort(n), z = knoten(a, zielQ), at = einfuegeStelle(a, z, wo);
    if (at === null) return { fehler: 'void' };
    var s = L.startOffset, e = ende(n), text = a.src.slice(s, e), src = a.src;
    if (at > s && at < e) return { fehler: 'ziel' };   // Ziel liegt im verschobenen Element
    if (at <= s) return src.slice(0, at) + text + src.slice(at, s) + src.slice(e);
    return src.slice(0, s) + src.slice(e, at) + text + src.slice(at);
  };

  /* ---------- Attribute (M5) ---------- */
  function attrOrt(n, name) {
    var at = ort(n).startTag.attrs || {}, k = String(name).toLowerCase();
    return Object.prototype.hasOwnProperty.call(at, k) ? at[k] : null;
  }
  Q.setzeAttribut = function (a, q, name, wert) {
    var n = knoten(a, q), st = ort(n).startTag, ao = attrOrt(n, name), src = a.src;
    if (ao) {
      if (wert === null || wert === undefined) { var s = ao.startOffset; while (s > st.startOffset && LEER.test(src.charAt(s - 1))) s--; return setze(src, s, ao.endOffset, ''); }
      var roh = src.slice(ao.startOffset, ao.endOffset), m = NAME.exec(roh);
      if (!m[2]) return setze(src, ao.startOffset, ao.endOffset, m[1] + '="' + escAttr(wert, '"') + '"');   // Attribut ohne Wert
      var w0 = ao.startOffset + m[1].length + m[2].length, q0 = src.charAt(w0);
      if (q0 === '"' || q0 === "'") return setze(src, w0 + 1, ao.endOffset - 1, escAttr(wert, q0));
      if (/^[^\s"'=<>`&]+$/.test(wert)) return setze(src, w0, ao.endOffset, wert);                       // bleibt ohne Anführungszeichen
      return setze(src, w0, ao.endOffset, '"' + escAttr(wert, '"') + '"');
    }
    if (wert === null || wert === undefined) return src;
    var e = st.startOffset + 1 + (/^[^\t\n\f\r \/>]+/.exec(src.slice(st.startOffset + 1, st.startOffset + 121)) || [''])[0].length;
    var alle = st.attrs || {};
    Object.keys(alle).forEach(function (k) { if (alle[k].endOffset > e) e = alle[k].endOffset; });   // nach dem letzten Attribut (nie vor ein «/» eines Werts)
    return setze(src, e, e, ' ' + name + '="' + escAttr(wert, '"') + '"');
  };

  /* ---------- Rohtext, Bereich ---------- */
  Q.rohtext = function (a, q) {
    var n = knoten(a, q);
    if (!ROH[n.tagName]) return { fehler: 'art' };
    var r = innen(n);
    return { s: r.s, e: r.e, text: a.src.slice(r.s, r.e) };
  };
  Q.ersetzeBereich = function (a, s, e, neu) {
    if (s !== (s | 0) || e !== (e | 0) || s < 0 || e < s || e > a.src.length) return { fehler: 'bereich' };
    return setze(a.src, s, e, String(neu));
  };

  /* ---------- Herkunft ---------- */
  function norm(t) { return String(t).replace(/[\s\u00A0]+/g, ' ').trim(); }
  Q.sucheText = function (a, text) {
    var t = norm(text), hits = [];
    if (!t) return hits;
    function passt(w) { w = norm(w); return w === t || (t.length > 3 && w.indexOf(t) >= 0); }   // gleiche Mindestlänge für Text und Attribut
    a.el.forEach(function (n, i) {
      (n.attrs || []).forEach(function (at) { if (passt(at.value)) hits.push({ q: i + 1, art: 'attribut', name: at.name }); });
      if (!OHNE_TEXT[n.tagName]) kinder(n).forEach(function (k) { if (k.nodeName === '#text' && passt(k.value)) hits.push({ q: i + 1, art: 'text' }); });
    });
    return hits;
  };

  /* ---------- Suchen (Task 4.4) ---------- */
  function qVon(n) { while (n) { if (n.lwQ) return n.lwQ; n = n.parentNode; } return 0; }
  function qAn(a, pos) {   // innerstes Element, das pos enthält
    var lo = 0, hi = a.el.length - 1, k = -1;
    while (lo <= hi) { var mi = (lo + hi) >> 1; if (ort(a.el[mi]).startOffset <= pos) { k = mi; lo = mi + 1; } else hi = mi - 1; }
    for (; k >= 0; k--) if (ende(a.el[k]) > pos) return k + 1;
    return 0;
  }
  function regel(muster, o) {
    var m = String(muster).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '[\\s\\u00A0]+');   // Leerzeichen trifft auch U+00A0 und Zeilenumbruch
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
  Q.suche = function (a, muster, o) {
    o = o || {};
    if (!String(muster)) return [];
    var bereich = o.nurText ? 'text' : (o.bereich || 'alles'), stufe = { text: 1, attribute: 2, css: 3, alles: 4 }[bereich] || 4;
    var re = regel(muster, o), aus = [];
    function belegt(s, e) { for (var k = 0; k < aus.length; k++) if (aus[k].s < e && s < aus[k].e) return true; return false; }
    // Text (dekodiert, Treffer auf ganze Entitäten erweitert)
    (function lauf(n) {
      kinder(n).forEach(function (k) {
        if (k.nodeName === '#text') {
          if (!ort(k) || (k.parentNode && ROH[k.parentNode.tagName])) return;
          var tr = treffer(k.value, re, o);
          if (!tr.length) return;
          var at = mitPositionen(atome(a.src, ort(k).startOffset, ort(k).endOffset, k.value, false));
          if (!at) return;   // Position unsicher: der Treffer kommt im ganzen Quelltext als «code»
          tr.forEach(function (x) { var b = quellbereich(at, x[0], x[1]); aus.push({ s: b.s, e: b.e, q: qVon(k.parentNode), art: 'text' }); });
        } else if (k.tagName && !OHNE_TEXT[k.tagName]) lauf(k);
      });
    })(a.doc);
    // Attributwerte
    if (stufe >= 2) a.el.forEach(function (n, i) {
      var la = ort(n).startTag.attrs || {};
      (n.attrs || []).forEach(function (att) {
        var ao = la[att.name.toLowerCase()];
        if (!ao) return;
        var roh = a.src.slice(ao.startOffset, ao.endOffset), m = NAME.exec(roh);
        if (!m[2]) return;
        var w0 = ao.startOffset + m[1].length + m[2].length, w1 = ao.endOffset, q0 = a.src.charAt(w0);
        if (q0 === '"' || q0 === "'") { w0++; w1--; }
        var tr = treffer(att.value, re, o);
        if (!tr.length) return;
        var at = mitPositionen(atome(a.src, w0, w1, att.value, true));
        if (!at) return;
        tr.forEach(function (x) { var b = quellbereich(at, x[0], x[1]); if (!belegt(b.s, b.e)) aus.push({ s: b.s, e: b.e, q: i + 1, art: 'attribut' }); });
      });
    });
    // CSS in <style>
    if (stufe >= 3) a.el.forEach(function (n, i) {
      if (n.tagName !== 'style') return;
      var r = Q.rohtext(a, i + 1);
      treffer(r.text, re, o).forEach(function (x) { aus.push({ s: r.s + x[0], e: r.s + x[1], q: i + 1, art: 'css' }); });
    });
    // ganzer Quelltext: alles, was noch nicht getroffen ist (Tags, Kommentare, Skripte, Entitäten wörtlich)
    if (stufe >= 4) treffer(a.src, re, o).forEach(function (x) { if (!belegt(x[0], x[1])) aus.push({ s: x[0], e: x[1], q: qAn(a, x[0]), art: 'code' }); });
    aus.sort(function (x, y) { return x.s - y.s; });
    return aus;
  };

  /* ---------- Rückgängig als Unterschied (M13) ---------- */
  Q.patch = function (alt, neu) {
    alt = String(alt); neu = String(neu);
    var v = 0, h = 0, m = Math.min(alt.length, neu.length);
    while (v < m && alt.charCodeAt(v) === neu.charCodeAt(v)) v++;
    while (h < m - v && alt.charCodeAt(alt.length - 1 - h) === neu.charCodeAt(neu.length - 1 - h)) h++;
    return { start: v, alt: alt.slice(v, alt.length - h), neu: neu.slice(v, neu.length - h) };
  };
  Q.wendePatch = function (src, p, rueckwaerts) {
    var weg = rueckwaerts ? p.neu : p.alt, hin = rueckwaerts ? p.alt : p.neu;
    if (src.slice(p.start, p.start + weg.length) !== weg) return { fehler: 'patch' };
    return src.slice(0, p.start) + hin + src.slice(p.start + weg.length);
  };

  /* ---------- Prüfhilfe ---------- */
  Q.ausserhalb = function (alt, neu) {
    var enc = new TextEncoder(), x = enc.encode(alt), y = enc.encode(neu), v = 0, h = 0, m = Math.min(x.length, y.length);
    while (v < m && x[v] === y[v]) v++;
    while (h < m - v && x[x.length - 1 - h] === y[y.length - 1 - h]) h++;
    return { vorne: v, hinten: h };
  };
})();
