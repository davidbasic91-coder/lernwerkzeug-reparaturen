/* == 35q-ho-erzeugt.js: Text, den das Skript der Datei selbst erzeugt (Probe «Art b»). LW.hoErzeugt ==
   Läuft im Werkzeug, nichts hier fasst das DOM an. Die Brücke (35c) meldet den Wortlaut eines Textknotens, der nicht aus dem Quelltext stammt;
   hier wird er einer Stelle der Quelle zugeordnet:
     'k'  Kopie: der Wortlaut steht genau einmal als Text im Körper der Datei (der Ursprung); die Änderung geht dorthin.
     'l'  Literal: der Wortlaut steht in genau einer Zeichenkette im <script> (ganz darin, oder die Zeichenkette steckt im Wortlaut, zusammengesetzt).
     'w'  nur Leerraum, nicht änderbar, blockiert aber das Element nicht.
     'x'  nicht änderbar, mit Grund und Satz für die Meldung (berechnet, mehrfach, mehrdeutig, Attribut, …).
   Kein Wortlaut, keine Id, kein Selektor einer bestimmten Datei hier.
   LW.hoErzeugt: literale(a) -> [{ i, q, s, e, quote, wert, rs, re }]   (a = LW.hoQuelle.analysiere)
                 klassifiziere(a, werte[]) -> [{ art, ... }]
                 setzeLiteral(a, i, vorher, nachher) -> neue Quelle | { fehler }
                 skanne(text) -> Zeichenketten eines JS-Textes (für Tests) */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var E = LW.hoErzeugt = {};

  /* ---------- Zeichenketten in JS finden ----------
     Überspringt Kommentare und Regex-Literale (Regex nach Satzzeichen oder bestimmten Wörtern, sonst Division). Vorlagen mit ${…} werden nicht als
     Literal geführt (nur die Zeichenketten darin). rs/re: für jedes entschlüsselte Zeichen der Anfang und das Ende im JS-Text. */
  var REGEX_NACH_WORT = { 'return': 1, 'typeof': 1, 'case': 1, 'in': 1, 'of': 1, 'delete': 1, 'void': 1, 'throw': 1, 'new': 1, 'else': 1, 'do': 1, 'instanceof': 1 };
  var ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', '0': '\0' };
  function skanne(text, basis) {
    text = String(text); basis = basis || 0;
    var aus = [], n = text.length;
    function zeichenkette(i, q) {   // i zeigt auf das Anführungszeichen; gibt { ende, lit } zurück (lit null bei Unsicherem)
      var j = i + 1, wert = '', rs = [], re = [], sicher = true, vorlage = q === '`';
      while (j < n) {
        var c = text.charAt(j);
        if (c === q) return { ende: j + 1, lit: sicher ? { s: basis + i, e: basis + j + 1, quote: q, wert: wert, rs: rs, re: re } : null };
        if (c === '\n' && !vorlage) return { ende: j, lit: null };
        if (vorlage && c === '$' && text.charAt(j + 1) === '{') { sicher = false; j = ausdruck(j + 2); continue; }
        if (c === '\\') {
          var d = text.charAt(j + 1), len = 2, v;
          if (d === 'u') {
            var m = /^\{([0-9a-fA-F]+)\}/.exec(text.slice(j + 2, j + 12)), h = m ? null : /^[0-9a-fA-F]{4}/.exec(text.slice(j + 2, j + 6));
            if (m) { try { v = String.fromCodePoint(parseInt(m[1], 16)); } catch (e) { v = null; } len = 2 + m[0].length; }
            else if (h) { v = String.fromCharCode(parseInt(h[0], 16)); len = 6; } else v = null;
          } else if (d === 'x') { var x = /^[0-9a-fA-F]{2}/.exec(text.slice(j + 2, j + 4)); if (x) { v = String.fromCharCode(parseInt(x[0], 16)); len = 4; } else v = null; }
          else if (d === '\r' && text.charAt(j + 2) === '\n') { v = ''; len = 3; }
          else if (d === '\n' || d === '\r') v = '';
          else if (d === '0' && !/[0-9]/.test(text.charAt(j + 2))) v = '\0';
          else if (/[0-9]/.test(d)) v = null;
          else v = Object.prototype.hasOwnProperty.call(ESC, d) ? ESC[d] : d;
          if (v === null || d === '') { sicher = false; v = d; }
          for (var k = 0; k < v.length; k++) { rs.push(basis + j); re.push(basis + j + len); }
          wert += v; j += len; continue;
        }
        var cp = c; if (c >= '\ud800' && c <= '\udbff' && j + 1 < n) cp = text.substr(j, 2);
        for (var k2 = 0; k2 < cp.length; k2++) { rs.push(basis + j); re.push(basis + j + cp.length); }
        wert += cp; j += cp.length;
      }
      return { ende: n, lit: null };
    }
    function ausdruck(i) {   // Inhalt von ${ … } bis zur passenden Klammer; gibt die Stelle nach «}» zurück
      var tief = 1, vor = '';
      while (i < n) {
        var c = text.charAt(i);
        if (c === '{') { tief++; i++; vor = c; }
        else if (c === '}') { if (--tief === 0) return i + 1; i++; vor = c; }
        else if (c === '"' || c === "'" || c === '`') { var r = zeichenkette(i, c); if (r.lit) aus.push(r.lit); i = r.ende; vor = 's'; }
        else i++;
      }
      return i;
    }
    var i = 0, vor = '', wort = '';
    function regexErlaubt() { return vor === '' || '(,=:[!&|?{};+-*%<>~^}'.indexOf(vor) >= 0 || (vor === 'w' && REGEX_NACH_WORT[wort] === 1); }
    while (i < n) {
      var c = text.charAt(i);
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && text.charAt(i + 1) === '/') { var z = text.indexOf('\n', i); i = z < 0 ? n : z + 1; continue; }
      if (c === '/' && text.charAt(i + 1) === '*') { var z2 = text.indexOf('*/', i + 2); i = z2 < 0 ? n : z2 + 2; continue; }
      if (c === '"' || c === "'" || c === '`') { var r = zeichenkette(i, c); if (r.lit) aus.push(r.lit); i = r.ende; vor = 's'; continue; }
      if (c === '/') {
        if (regexErlaubt()) {
          var j = i + 1, kl = false;
          while (j < n) { var d = text.charAt(j); if (d === '\\') j++; else if (d === '\n') break; else if (kl) { if (d === ']') kl = false; } else if (d === '[') kl = true; else if (d === '/') break; j++; }
          i = j + 1; while (i < n && /[a-z]/i.test(text.charAt(i))) i++;
          vor = 's'; continue;
        }
        vor = c; i++; continue;
      }
      if (/[A-Za-z0-9_$]/.test(c)) { var w0 = i; while (i < n && /[A-Za-z0-9_$]/.test(text.charAt(i))) i++; wort = text.slice(w0, i); vor = 'w'; continue; }
      vor = c; i++;
    }
    return aus;
  }
  E.skanne = skanne;

  /* ---------- Literale der Datei ---------- */
  var JS_ART = /^(|text\/javascript|application\/javascript|text\/ecmascript|application\/ecmascript|module)$/i;
  var cacheL = new WeakMap();
  E.literale = function (a) {
    if (cacheL.has(a)) return cacheL.get(a);
    var Q = LW.hoQuelle, aus = [];
    a.el.forEach(function (n, k) {
      if (n.tagName !== 'script') return;
      var typ = (n.attrs || []).filter(function (x) { return x.name === 'type'; })[0], hat = (n.attrs || []).some(function (x) { return x.name === 'src'; });
      if (hat || !JS_ART.test(typ ? typ.value.trim() : '')) return;
      var r = Q.rohtext(a, k + 1); if (r.fehler) return;
      skanne(r.text, r.s).forEach(function (l) { l.q = k + 1; aus.push(l); });
    });
    aus.forEach(function (l, i) { l.i = i; });
    cacheL.set(a, aus);
    return aus;
  };

  /* ---------- Zuordnung ---------- */
  var cacheT = new WeakMap();
  function poolText(a) { if (!cacheT.has(a)) cacheT.set(a, LW.hoQuelle.alleTexte(a).filter(function (t) { return t.q && t.i >= 0 && t.s != null; })); return cacheT.get(a); }
  function vorkommen(hay, nadel) { var o = [], p = -1; if (!nadel) return o; while ((p = hay.indexOf(nadel, p + 1)) >= 0) o.push(p); return o; }
  function mal(n) { return n === 2 ? 'zweimal' : n + '-mal'; }
  var MIN_KOPIE = 10, MIN_TEIL = 4;   // ein Literal, das im Wortlaut steckt, zählt erst ab 4 Zeichen (ohne Leerraum an den Rändern)

  /* nacht-artb: Ein kurzer Wortlaut (unter MIN_TEIL Zeichen) zählt in einer Zeichenkette nur, wenn er sie ganz füllt oder zwischen Tags steht
     (sonst Zufallstreffer wie «02» in einer Farbe). */
  function begrenzt(w, off, T) {
    if (T.trim().length >= MIN_TEIL) return true;
    var vor = off === 0 ? '' : w.charAt(off - 1), nach = w.charAt(off + T.length);
    return (off === 0 || vor === '>') && (off + T.length === w.length || nach === '<');
  }
  /* nacht-artb: Steht der Wortlaut in mehreren Zeichenketten mit HTML, entscheidet das Tag direkt davor: Name und Klassen müssen zum Elternelement
     des Knotens in der Ansicht passen (eltern = { tag, cls }). */
  function kontextPasst(w, off, el) {
    if (!el || off === 0 || w.charAt(off - 1) !== '>') return false;
    var lt = w.lastIndexOf('<', off - 1); if (lt < 0) return false;
    var m = /^<([a-zA-Z][a-zA-Z0-9-]*)\b([^<>]*)>$/.exec(w.slice(lt, off)); if (!m || m[1].toLowerCase() !== String(el.tag)) return false;
    var c = /(?:^|\s)class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/.exec(m[2]), soll = c ? (c[1] || c[2] || c[3] || '').split(/\s+/).filter(Boolean) : [], ist = String(el.cls || '').split(/\s+/);
    return soll.every(function (x) { return ist.indexOf(x) >= 0; });
  }
  function eins(a, T, hinweis) {
    hinweis = hinweis || {};
    if (!/\S/.test(T)) return { art: 'w' };
    var pool = poolText(a), lits = E.literale(a), k = [], k2 = 0;
    var lang = T.trim().length >= MIN_KOPIE;   // kurzer Wortlaut zählt nur, wenn er einen ganzen Textknoten der Datei ergibt (sonst Zufallstreffer in Wörtern)
    pool.forEach(function (t) { if (lang) vorkommen(t.wert, T).forEach(function (off) { k.push({ g: t.g, off: off }); }); else if (t.wert === T) k.push({ g: t.g, off: 0 }); });
    /* a) das Literal enthält den ganzen Wortlaut (z. B. «<i></i>Text» oder die ganze Zeichenkette) */
    var la = [];
    lits.forEach(function (l) { vorkommen(l.wert, T).forEach(function (off) { if (begrenzt(l.wert, off, T)) la.push({ lit: l, off: off }); }); });
    if (la.length > 1 && hinweis.eltern) { var lk = la.filter(function (x) { return kontextPasst(x.lit.wert, x.off, hinweis.eltern); }); if (lk.length === 1) la = lk; }   // nacht-artb
    /* nacht-artb: Text in einem Sprung-Link: der Ursprung ist im Ziel des Links, wenn der Wortlaut dort genau einmal steht (z. B. Inhaltsspur -> Titel) */
    var kZiel = null;
    if (Array.isArray(hinweis.ziel) && hinweis.ziel.length) {
      var zl = [], inZiel = Object.create(null); hinweis.ziel.forEach(function (g) { inZiel[g] = 1; });
      pool.forEach(function (t) { if (inZiel[t.g]) vorkommen(t.wert, T).forEach(function (off) { zl.push({ g: t.g, off: off }); }); });
      if (zl.length === 1) kZiel = zl[0];
    }
    /* b) der Wortlaut ist aus Literalen zusammengesetzt: Literale, die im Wortlaut genau einmal stehen */
    var teile = [], mehrfachTeil = 0;
    if (!la.length) {
      var gruppen = {};
      lits.forEach(function (l) { if (l.wert.trim().length >= MIN_TEIL && vorkommen(T, l.wert).length === 1) (gruppen[l.wert] = gruppen[l.wert] || []).push(l); });
      Object.keys(gruppen).forEach(function (w) {
        if (gruppen[w].length > 1) { mehrfachTeil = Math.max(mehrfachTeil, gruppen[w].length); return; }
        var p = T.indexOf(w); teile.push({ s: p, e: p + w.length, lit: gruppen[w][0].i, off: 0, wert: w });
      });
      teile.sort(function (x, y) { return x.s - y.s; });
      for (k2 = teile.length - 1; k2 > 0; k2--) if (teile[k2].s < teile[k2 - 1].e) { teile.splice(k2, 1); teile.splice(k2 - 1, 1); k2--; }   // überlappend: nicht eindeutig, beide weg
    }
    var kEin = k.length === 1 ? k[0] : null;
    /* nacht-artb: eine einzige Zeichenkette im Skript geht vor (vorher «mehrdeutig», wenn der Wortlaut auch einmal im Körper stand). Ist die Wahl falsch,
       zeigt die Ansicht nach dem Neuladen den neuen Text nicht, und 35d nimmt die Änderung zurück. */
    if (kZiel && T.trim().length < MIN_TEIL) return { art: 'k', g: kZiel.g, off: kZiel.off, ziel: true };   // kurze Wortlaute (Nummern): das Ziel des Links ist sicherer als eine Zeichenkette
    if (la.length === 1) return { art: 'l', segs: [{ s: 0, e: T.length, lit: la[0].lit.i, off: la[0].off, wert: la[0].lit.wert }], html: /<[a-zA-Z\/!][^>]*>/.test(la[0].lit.wert) };
    if (kZiel) return { art: 'k', g: kZiel.g, off: kZiel.off, ziel: true };
    if (la.length > 1) return { art: 'x', grund: 'mehrfach', anzahl: la.length, satz: 'Dieser Text steht ' + mal(la.length) + ' im Skript der Datei. Das Werkzeug kann nicht sagen, welche Stelle gemeint ist, und ändert nichts.' };
    if (kEin) return { art: 'k', g: kEin.g, off: kEin.off };
    if (teile.length) return { art: 'l', segs: teile, html: false, zusammengesetzt: true };
    if (k.length > 1) return { art: 'x', grund: 'mehrfach', anzahl: k.length, satz: 'Dieser Text ist eine Kopie und steht ' + mal(k.length) + ' im Körper der Datei. Das Werkzeug kann nicht sagen, welche Stelle der Ursprung ist, und ändert nichts.' };
    if (mehrfachTeil) return { art: 'x', grund: 'mehrfach', anzahl: mehrfachTeil, satz: 'Ein Teil dieses Textes steht ' + mal(mehrfachTeil) + ' im Skript der Datei. Das Werkzeug kann nicht sagen, welche Stelle gemeint ist, und ändert nichts.' };
    var at = 0;
    a.el.forEach(function (n) { (n.attrs || []).forEach(function (x) { if (x.value.indexOf(T) >= 0) at++; }); });
    if (at) return { art: 'x', grund: 'attribut', satz: 'Dieser Text stammt vermutlich aus einem Attribut der Datei. Das Werkzeug ändert ihn dort nicht; nimm das Code-Feld.' };
    return { art: 'x', grund: 'berechnet', satz: 'Dieser Text wird berechnet. Er steht so weder im Körper noch im Skript der Datei und lässt sich hier nicht ändern.' };
  }
  E.klassifiziere = function (a, werte, hinweis) { return (Array.isArray(werte) ? werte : []).map(function (T) { return eins(a, String(T), hinweis); }); };

  /* ---------- Literal im Skript ändern ---------- */
  function htmlText(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function jsText(t, quote, html) {
    if (html) t = htmlText(t);
    t = t.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029').replace(/<\//g, '<\\/');
    return quote === '"' ? t.replace(/"/g, '\\"') : quote === "'" ? t.replace(/'/g, "\\'") : t.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  }
  E.setzeLiteral = function (a, i, vorher, nachher) {
    var l = E.literale(a)[i];
    if (!l) return { fehler: 'skript' };
    if (l.wert !== String(vorher)) return { fehler: 'skript' };
    vorher = String(vorher); nachher = String(nachher);
    if (vorher === nachher) return a.src;
    var v = 0, h = 0, m = Math.min(vorher.length, nachher.length);
    while (v < m && vorher.charCodeAt(v) === nachher.charCodeAt(v)) v++;
    while (h < m - v && vorher.charCodeAt(vorher.length - 1 - h) === nachher.charCodeAt(nachher.length - 1 - h)) h++;
    var d0 = v, d1 = vorher.length - h, neu = nachher.slice(v, nachher.length - h), html = /<[a-zA-Z\/!][^>]*>/.test(vorher);
    var von = d0 === 0 ? l.s + 1 : l.re[d0 - 1], bis = d1 > d0 ? l.re[d1 - 1] : von;
    if (d1 > d0) von = l.rs[d0];
    if (!l.rs.length && d1 > d0) return { fehler: 'ort' };
    var src = a.src.slice(0, von) + jsText(neu, l.quote, html) + a.src.slice(bis);
    var pr = skanne(src.slice(l.s, l.e + (src.length - a.src.length)));   // die geänderte Zeichenkette muss wieder genau den neuen Wortlaut ergeben
    var soll = vorher.slice(0, d0) + (html ? htmlText(neu) : neu) + vorher.slice(d1);   // in einer HTML-Zeichenkette steht der neue Teil mit Verweisen
    if (pr.length !== 1 || pr[0].wert !== soll || pr[0].quote !== l.quote) return { fehler: 'aufbau' };
    return src;
  };
})();
