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
    if (!t && i === 0 && String(vorher) === '' && knoten(a, q) && !textliste(knoten(a, q), []).length) return ersterText(a, q, String(nachher));   // nacht-par-f: erster Text im leeren Absatz (Enter)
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
  /* nacht-par-f: leeres Element (z. B. neuer Absatz <p><br></p> nach Enter) bekommt seinen ersten Text vorne; Aufbau bleibt (gleich viele Elemente) */
  function ersterText(a, q, nachher) {
    var n = knoten(a, q), L = ort(n);
    if (!L || !L.startTag || ROH[n.tagName] || VOID[n.tagName]) return { fehler: 'ort' };
    if (nachher === '') return a.src;
    var stueck = escText(nachher, a.zeilenende);
    if (textImKontext(n, stueck) !== nachher) return { fehler: 'aufbau' };
    var neu = setze(a.src, L.startTag.endOffset, L.startTag.endOffset, stueck), b;
    try { b = Q.analysiere(neu); } catch (e) { return { fehler: 'aufbau' }; }
    return b.el.length === a.el.length ? neu : { fehler: 'aufbau' };
  }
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

  /* ---------- nacht-band: Textauswahl -> Quelle (B2), Hüllen (B3), Absatzformat, Stil am Block ----------
     Eine Auswahl ist (q, i0, o0, i1, o1): q = gestempeltes Element, i = Index des Textknotens nach der Textknoten-Regel (textliste),
     o = DOM-Offset (UTF-16) im dekodierten Text. Jede Funktion gibt die neue Quelle zurück oder { fehler }; geändert werden nur Tags
     um die Stücke bzw. der Tagname bzw. ein Attribut. Nach jeder Strukturänderung wird neu geparst und geprüft, dass der ganze Text
     des Dokuments gleich blieb und genau die erwarteten Elemente dazukamen/wegfielen (sonst { fehler: 'aufbau' }). */
  var STRUKTUR = { html: 1, head: 1, table: 1, thead: 1, tbody: 1, tfoot: 1, tr: 1, colgroup: 1, ul: 1, ol: 1, dl: 1, select: 1, optgroup: 1, datalist: 1, frameset: 1 };
  function quellOffset(at, L, len, d) {   // dekodierter Offset -> Quell-Offset auf einer Atomgrenze; null = mitten in einer Entität/CRLF/Paar
    if (d <= 0) return L.startOffset;
    if (d >= len) return L.endOffset;
    for (var j = 0; j < at.length; j++) { if (at[j].d0 === d) return at[j].s; if (at[j].d0 < d && d < at[j].d1) return null; }
    return null;
  }
  Q.quellStelle = function (a, q, i, d) {
    var t = textliste(knoten(a, q), [])[i], L = ort(t);
    if (!t || !L) return { fehler: 'skript' };
    if (!(d >= 0 && d <= t.value.length)) return { fehler: 'bereich' };
    var at = mitPositionen(atome(a.src, L.startOffset, L.endOffset, t.value, false));
    if (!at) return { fehler: 'ort' };
    var s = quellOffset(at, L, t.value.length, d);
    return s === null ? { fehler: 'ort' } : s;
  };
  /* Stücke der Auswahl je Textknoten: { t, s, e (Quelle), leer (nur HTML-Leerraum) } */
  function auswahlStuecke(a, q, i0, o0, i1, o1) {
    var liste = textliste(knoten(a, q), []), aus = [];
    if (!(i0 === (i0 | 0) && i1 === (i1 | 0) && o0 === (o0 | 0) && o1 === (o1 | 0)) || !liste[i0] || !liste[i1] || i1 < i0 || (i0 === i1 && o1 <= o0)) return { fehler: 'bereich' };
    if (o0 < 0 || o0 > liste[i0].value.length || o1 < 0 || o1 > liste[i1].value.length) return { fehler: 'bereich' };
    for (var i = i0; i <= i1; i++) {
      var t = liste[i], L = ort(t);
      if (!L) return { fehler: 'skript' };
      if (t.parentNode && ROH[t.parentNode.tagName]) return { fehler: 'rohtext' };
      var d0 = i === i0 ? o0 : 0, d1 = i === i1 ? o1 : t.value.length;
      if (d1 <= d0) continue;
      var at = mitPositionen(atome(a.src, L.startOffset, L.endOffset, t.value, false));
      if (!at) return { fehler: 'ort' };
      var s = quellOffset(at, L, t.value.length, d0), e = quellOffset(at, L, t.value.length, d1);
      if (s === null || e === null) return { fehler: 'ort' };
      aus.push({ t: t, s: s, e: e, leer: /^[\t\n\f\r ]*$/.test(t.value.slice(d0, d1)), ganz: d0 === 0 && d1 === t.value.length });
    }
    return aus;
  }
  function vorfahrIn(n, tags) { for (var k = n.parentNode; k && k.tagName; k = k.parentNode) if (tags[k.tagName]) return k; return null; }
  function menge(l) { var o = {}; (l || []).forEach(function (x) { o[String(x).toLowerCase()] = 1; }); return o; }
  function ganzerText(a) { return textliste(a.doc, []).map(function (t) { return t.value; }).join(''); }
  function pruefeNeu(a, neu, mehr) {   // gleicher Text im ganzen Dokument, Elementzahl + mehr
    var b; try { b = Q.analysiere(neu); } catch (e) { return { fehler: 'aufbau' }; }
    if (b.el.length !== a.el.length + mehr || ganzerText(b) !== ganzerText(a)) return { fehler: 'aufbau' };
    return neu;
  }
  Q.pruefeAufbau = pruefeNeu;   // nacht-band: für 35o (Listen, Gruppen)
  /* Ist jedes sichtbare Stück der Auswahl schon in einem der Tags? true/false; null = nichts Sichtbares oder Fehler */
  Q.hatHuelle = function (a, q, i0, o0, i1, o1, tags) {
    var st = auswahlStuecke(a, q, i0, o0, i1, o1), m = menge(tags), n = 0;
    if (!Array.isArray(st)) return null;
    for (var k = 0; k < st.length; k++) { if (st[k].leer) continue; n++; if (!vorfahrIn(st[k].t, m)) return false; }
    return n ? true : null;
  };
  /* B3: Stücke der Auswahl in <tag …>…</tag> setzen (je Textknoten ein Stück; Stücke in einem Tag aus o.gleich bleiben, ebenso reiner Leerraum).
     o.attrs: { name: wert } (Werte werden maskiert). */
  Q.umschliesse = function (a, q, i0, o0, i1, o1, tag, o) {
    o = o || {};
    if (!/^[a-z][a-z0-9]*$/.test(String(tag))) return { fehler: 'art' };
    var st = auswahlStuecke(a, q, i0, o0, i1, o1);
    if (!Array.isArray(st)) return st;
    var gleich = menge((o.gleich || []).concat(o.immer ? [] : [tag])), attrs = '';   // o.immer: auch in einem gleichen Tag umhüllen (span mit Stil)
    Object.keys(o.attrs || {}).forEach(function (k) {
      if (!/^[a-z][a-z0-9-]*$/.test(k)) throw new Error('Attributname «' + k + '» geht nicht');
      attrs += ' ' + k + '="' + escAttr(o.attrs[k], '"') + '"';
    });
    var edits = st.filter(function (x) {
      if (x.leer && (x.ganz || STRUKTUR[x.t.parentNode && x.t.parentNode.tagName])) return false;   // Leerraum zwischen Elementen nie umhüllen (Tabellen, Listen)
      return !vorfahrIn(x.t, gleich);
    });
    if (!edits.length) return a.src;
    var src = a.src;
    for (var k = edits.length - 1; k >= 0; k--) src = src.slice(0, edits[k].s) + '<' + tag + attrs + '>' + src.slice(edits[k].s, edits[k].e) + '</' + tag + '>' + src.slice(edits[k].e);
    return pruefeNeu(a, src, edits.length);
  };
  /* Gegenstück: Hüllen aus tags um die Auswahl aufheben. Eine Hülle, die über die Auswahl hinausgeht, wird geteilt (vorher/nachher behalten
     ihren Start-Tag, Byte für Byte). nacht/ablehnungen (Nr. 4), wie Word: Liegt eine Auswahlgrenze in einem Kindelement der Hülle (<b>Al<i>pha|Be</i>ta</b>),
     wird dieses Kind an der Grenze geteilt (geschlossen und ohne id wieder geöffnet); verschachtelte Hüllen (<b>..<b>..</b>..</b>, <strong><b>) werden
     von aussen nach innen in mehreren Durchgängen aufgehoben (die Auswahl wird über die Zeichen im ganzen Dokument nachgeführt). */
  function ohneIdTag(t) { return t.replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, ''); }
  function huelleWegEinmal(a, q, i0, o0, i1, o1, tags) {
    var st = auswahlStuecke(a, q, i0, o0, i1, o1), m = menge(tags), hl = [], gesehen = {};
    if (!Array.isArray(st)) return st;
    if (!st.length) return { src: a.src, rest: false };
    st.forEach(function (x) {
      for (var k = x.t.parentNode; k && k.tagName; k = k.parentNode) {
        if (!m[k.tagName] || !ort(k)) continue;
        var s = ort(k).startOffset;
        if (!gesehen[s]) { gesehen[s] = 1; hl.push(k); }
      }
    });
    if (!hl.length) return { src: a.src, rest: false };
    var aussen = hl.filter(function (h) { return !vorfahrIn(h, m); }), rest = aussen.length < hl.length;
    var S0 = st[0].s, S1 = st[st.length - 1].e, src = a.src, edits = [], mehr = 0;
    function kette(n, p) {   // Elemente zwischen n (ausschliesslich) und der Stelle p, aussen nach innen, die p echt enthalten
      var l = [];
      (function lauf(x) {
        kinder(x).forEach(function (c) {
          if (!c.tagName || !ort(c)) return;
          var L = ort(c), cs = L.startOffset, ce = ende(c);
          if (cs < p && p < ce) { l.push(c); lauf(c); }
        });
      })(n);
      return l;
    }
    for (var h = 0; h < aussen.length; h++) {
      var n = aussen[h], L = ort(n);
      if (!L.startTag || !L.endTag) return { fehler: 'ort' };
      var iS = L.startTag.endOffset, iE = L.endTag.startOffset, x0 = Math.max(iS, S0), x1 = Math.min(iE, S1);
      if (x1 <= x0) continue;
      /* Grenze gleich am Anfang bzw. Ende eines Kinds: über dessen Tag hinaus nehmen (sonst entstünde ein leeres Stück wie <b></b>) */
      for (var w = 0; w < 50; w++) { var kx = kette(n, x0).filter(function (c) { return ort(c).startTag && ort(c).startTag.endOffset === x0; })[0]; if (!kx) break; x0 = ort(kx).startOffset; }
      for (w = 0; w < 50; w++) { var ky = kette(n, x1).filter(function (c) { return ort(c).endTag && ort(c).endTag.startOffset === x1; }).pop(); if (!ky) break; x1 = ort(ky).endTag.endOffset; }
      var k0 = x0 > iS ? kette(n, x0) : [], k1 = x1 < iE ? kette(n, x1) : [];
      for (var c = 0; c < k0.length + k1.length; c++) {
        var cc = c < k0.length ? k0[c] : k1[c - k0.length], Lc = ort(cc), pp = c < k0.length ? x0 : x1;
        if (!Lc.startTag || !Lc.endTag || pp < Lc.startTag.endOffset || pp > Lc.endTag.startOffset) return { fehler: 'ort' };   // Grenze in einem Tag
      }
      function zu(l) { return l.slice().reverse().map(function (x) { return '</' + x.tagName + '>'; }).join(''); }
      function auf(l) { return l.map(function (x) { var Lx = ort(x); return ohneIdTag(src.slice(Lx.startOffset, Lx.startTag.endOffset)); }).join(''); }
      var start = src.slice(L.startTag.startOffset, L.startTag.endOffset), schluss = src.slice(L.endTag.startOffset, L.endTag.endOffset);
      var vor = x0 > iS, nach = x1 < iE;
      edits.push({ s: L.startOffset, e: L.endTag.endOffset,
        neu: (vor ? start + src.slice(iS, x0) + zu(k0) + schluss + auf(k0) : '') + src.slice(x0, x1) + (nach ? zu(k1) + ohneIdTag(start) + auf(k1) + src.slice(x1, iE) + schluss : '') });
      mehr += (vor ? 1 + k0.length : 0) + (nach ? 1 + k1.length : 0) - 1;
    }
    if (!edits.length) return { src: a.src, rest: rest };
    edits.sort(function (u, v) { return v.s - u.s; });
    edits.forEach(function (x) { src = src.slice(0, x.s) + x.neu + src.slice(x.e); });
    var g = pruefeNeu(a, src, mehr);
    return typeof g === 'string' ? { src: g, rest: rest } : g;
  }
  function globalStelle(a, q, i, o) {   // (q, i, o) -> Zeichen im ganzen Dokument (Textliste des Dokuments)
    var t = textliste(knoten(a, q), [])[i], alle = textliste(a.doc, []), c = 0;
    for (var k = 0; k < alle.length; k++) { if (alle[k] === t) return c + o; c += alle[k].value.length; }
    return -1;
  }
  Q.entferneHuelle = function (a, q, i0, o0, i1, o1, tags) {
    var g0 = globalStelle(a, q, i0, o0), g1 = globalStelle(a, q, i1, o1), r = huelleWegEinmal(a, q, i0, o0, i1, o1, tags), n = 0;
    while (r && !r.fehler && r.rest && n++ < 8) {
      if (g0 < 0 || g1 < 0) return { fehler: 'verschachtelt' };
      var b = Q.analysiere(r.src), alle = textliste(b.doc, []), qd = 0;
      for (var k = 0; k < b.el.length; k++) if (b.el[k].tagName === 'html') { qd = k + 1; break; }
      if (!qd) return { fehler: 'verschachtelt' };
      var tl = textliste(b.el[qd - 1], []), vorne = 0;   // Text ausserhalb von <html> (vor dem Doctype …) gibt es nicht; vorne zählt nur zur Sicherheit
      for (k = 0; k < alle.length && alle[k] !== tl[0]; k++) vorne += alle[k].value.length;
      var p0 = stelleIn(tl, g0 - vorne, false), p1 = stelleIn(tl, g1 - vorne, true);
      if (!p0 || !p1) return { fehler: 'verschachtelt' };
      var r2 = huelleWegEinmal(b, qd, p0.i, p0.o, p1.i, p1.o, tags);
      if (r2 && !r2.fehler && r2.src !== r.src) r2 = typeof pruefeNeu(a, r2.src, Q.analysiere(r2.src).el.length - a.el.length) === 'string' ? r2 : { fehler: 'aufbau' };
      r = r2;
    }
    if (!r || r.fehler) return r || { fehler: 'aufbau' };
    return r.src;
  };
  function stelleIn(tl, c, hinten) {
    var p = 0;
    for (var k = 0; k < tl.length; k++) { var l = tl[k].value.length; if (hinten ? c <= p + l : c < p + l) return { i: k, o: c - p }; p += l; }
    return tl.length ? { i: tl.length - 1, o: tl[tl.length - 1].value.length } : null;
  }
  /* Block zur Auswahl: nächstes Element (Text i in q oder q selbst und aufwärts) mit Tag aus tags; 0 = keins */
  Q.blockVon = function (a, q, i, tags) {
    var m = menge(tags), n = knoten(a, q);
    if (typeof i === 'number' && i >= 0) { var t = textliste(n, [])[i]; if (t) n = t.parentNode; }
    for (; n && n.tagName; n = n.parentNode) if (m[n.tagName] && n.lwQ && a.el[n.lwQ - 1] === n) return n.lwQ;
    return 0;
  };
  /* Absatzformat: Tagname im Start- und End-Tag ersetzen (Attribute bleiben); fehlt der End-Tag, kommt er ans Ende des Inhalts */
  Q.benenneUm = function (a, q, tag) {
    if (!/^[a-z][a-z0-9]*$/.test(String(tag))) return { fehler: 'art' };
    var n = knoten(a, q), L = ort(n), src = a.src;
    if (istVoid(a, n) || !L.startTag) return { fehler: 'void' };
    if (n.tagName === tag) return src;
    function nameLaenge(at) { return (/^[^\t\n\f\r \/>]+/.exec(src.slice(at, at + 120)) || [''])[0].length; }
    var s1 = L.startTag.startOffset + 1, l1 = nameLaenge(s1);
    var neu;
    if (L.endTag) { var s2 = L.endTag.startOffset + 2, l2 = nameLaenge(s2); neu = src.slice(0, s1) + tag + src.slice(s1 + l1, s2) + tag + src.slice(s2 + l2); }
    else {   // nacht-band: ohne End-Tag reicht parse5 das Ende oft bis ans Dateiende; massgebend ist das Ende des letzten Inhalts
      var e = L.startTag.endOffset;
      (function tief(x) { (x.childNodes || []).forEach(function (c) { var l = c.sourceCodeLocation; if (l && l.endOffset > e) e = l.endOffset; tief(c); }); })(n);
      neu = src.slice(0, s1) + tag + src.slice(s1 + l1, e) + '</' + tag + '>' + src.slice(e); }
    var b = pruefeNeu(a, neu, 0);
    if (typeof b !== 'string') return b;
    var nb = Q.analysiere(neu);
    function eltern(x) { for (var p = x.parentNode; p; p = p.parentNode) if (p.lwQ) return p.lwQ; return 0; }
    for (var k = 0; k < a.el.length; k++) {   // gleicher Baum (Name und Elternelement je Element), nur dieser Name neu
      if ((k === q - 1 ? tag : a.el[k].tagName) !== nb.el[k].tagName || eltern(a.el[k]) !== eltern(nb.el[k])) return { fehler: 'aufbau' };
    }
    if (nb.doc.childNodes.length !== a.doc.childNodes.length) return { fehler: 'aufbau' };
    return neu;
  };
  /* Eine Deklaration in einem style-Wert setzen (wert) oder entfernen (null). Andere Deklarationen bleiben Zeichen für Zeichen.
     Rückgabe: neuer Wert, '' = Attribut kann weg. */
  Q.stilSetze = function (stil, name, wert) {
    stil = String(stil || ''); name = String(name).toLowerCase();
    var teile = [], an = 0, tief = 0, qu = '';
    for (var i = 0; i < stil.length; i++) {
      var c = stil.charAt(i);
      if (qu) { if (c === '\\') i++; else if (c === qu) qu = ''; continue; }
      if (c === '"' || c === "'") qu = c; else if (c === '(') tief++; else if (c === ')') tief--;
      else if (c === ';' && !tief) { teile.push(stil.slice(an, i)); an = i + 1; }
    }
    teile.push(stil.slice(an));
    var k = -1;
    teile.forEach(function (t, j) { var p = t.indexOf(':'); if (p > 0 && t.slice(0, p).trim().toLowerCase() === name) k = j; });
    if (wert === null || wert === undefined) {
      if (k < 0) return stil;
      teile.splice(k, 1);
      return teile.every(function (t) { return !t.trim(); }) ? '' : teile.join(';');
    }
    if (k >= 0) { var t0 = teile[k], p0 = t0.indexOf(':'), w = t0.slice(p0 + 1), vorn = /^\s*/.exec(w)[0], hinten = /\s*$/.exec(w)[0]; teile[k] = t0.slice(0, p0 + 1) + vorn + wert + hinten; return teile.join(';'); }
    var dekl = name + ':' + wert;
    if (!stil.trim()) return dekl;
    if (!teile[teile.length - 1].trim()) { teile[teile.length - 1] = dekl; return teile.join(';'); }   // endet mit «;»
    return stil + ';' + dekl;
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
