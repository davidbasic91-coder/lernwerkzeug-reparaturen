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
    var aus = [], n = text.length, vorl = [], bereiche = [];   // nacht-timer: vorl = Vorlagen mit ${…} (feste Stücke und Ausdrücke in Reihenfolge), bereiche = Kommentare und Regex-Literale
    function zeichenkette(i, q) {   // i zeigt auf das Anführungszeichen; gibt { ende, lit } zurück (lit null bei Unsicherem)
      var j = i + 1, wert = '', rs = [], re = [], sicher = true, vorlage = q === '`', teile = [], start = j, hatAusdruck = false, folge = [];
      function teil(ende) {   // nacht-artb: festes Stück einer Vorlage zwischen den Ausdrücken
        var o = null;
        if (sicher && wert.length) { o = { s: basis + start, e: basis + ende, quote: q, wert: wert, rs: rs, re: re, teil: true }; teile.push(o); }
        folge.push({ t: 'f', lit: o, leer: sicher && !wert.length });   // nacht-timer: Reihenfolge der Stücke und Ausdrücke
      }
      while (j < n) {
        var c = text.charAt(j);
        if (c === q) {
          if (hatAusdruck) { teil(j); vorl.push({ s: basis + i, e: basis + j + 1, teile: folge }); return { ende: j + 1, lits: teile }; }
          return { ende: j + 1, lit: sicher ? { s: basis + i, e: basis + j + 1, quote: q, wert: wert, rs: rs, re: re } : null };
        }
        if (c === '\n' && !vorlage) return { ende: j, lit: null };
        if (vorlage && c === '$' && text.charAt(j + 1) === '{') { teil(j); hatAusdruck = true; wert = ''; rs = []; re = []; sicher = true; var ex0 = j + 2; j = ausdruck(ex0); folge.push({ t: 'e', src: text.slice(ex0, j - 1) }); start = j; continue; }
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
        else if (c === '"' || c === "'" || c === '`') { var r = zeichenkette(i, c); if (r.lit) aus.push(r.lit); if (r.lits) r.lits.forEach(function (x) { aus.push(x); }); i = r.ende; vor = 's'; }
        else i++;
      }
      return i;
    }
    var i = 0, vor = '', wort = '';
    function regexErlaubt() { return vor === '' || '(,=:[!&|?{};+-*%<>~^}'.indexOf(vor) >= 0 || (vor === 'w' && REGEX_NACH_WORT[wort] === 1); }
    while (i < n) {
      var c = text.charAt(i);
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && text.charAt(i + 1) === '/') { var z = text.indexOf('\n', i); bereiche.push([basis + i, basis + (z < 0 ? n : z)]); i = z < 0 ? n : z + 1; continue; }
      if (c === '/' && text.charAt(i + 1) === '*') { var z2 = text.indexOf('*/', i + 2); bereiche.push([basis + i, basis + (z2 < 0 ? n : z2 + 2)]); i = z2 < 0 ? n : z2 + 2; continue; }
      if (c === '"' || c === "'" || c === '`') { var r = zeichenkette(i, c); if (r.lit) aus.push(r.lit); if (r.lits) r.lits.forEach(function (x) { aus.push(x); }); i = r.ende; vor = 's'; continue; }
      if (c === '/') {
        if (regexErlaubt()) {
          var j = i + 1, kl = false, i0r = i;
          while (j < n) { var d = text.charAt(j); if (d === '\\') j++; else if (d === '\n') break; else if (kl) { if (d === ']') kl = false; } else if (d === '[') kl = true; else if (d === '/') break; j++; }
          i = j + 1; while (i < n && /[a-z]/i.test(text.charAt(i))) i++;
          bereiche.push([basis + i0r, basis + i]);
          vor = 's'; continue;
        }
        vor = c; i++; continue;
      }
      if (/[A-Za-z0-9_$]/.test(c)) { var w0 = i; while (i < n && /[A-Za-z0-9_$]/.test(text.charAt(i))) i++; wort = text.slice(w0, i); vor = 'w'; continue; }
      vor = c; i++;
    }
    aus.sort(function (x, y) { return x.s - y.s; });   // nacht-artb: nach Stelle, auch bei Stücken von Vorlagen (Ausdrücke sind verschachtelt)
    aus.vorlagen = vorl; aus.bereiche = bereiche;   // nacht-timer
    return aus;
  }
  E.skanne = skanne;

  /* ---------- Literale der Datei ---------- */
  var JS_ART = /^(|text\/javascript|application\/javascript|text\/ecmascript|application\/ecmascript|module)$/i;
  var JSON_ART = /^application\/(json|[a-z0-9.+-]+\+json)$/i;   // nacht-timer: Daten der Datei im JSON-Block (z. B. <script type="application/json" id="daten">)
  var cacheL = new WeakMap(), cacheV = new WeakMap(), cacheDat = new WeakMap();

  /* ---------- nacht-timer: Daten im Skript ----------
     Objekt- und Feldliterale (const DATA = {…}, const STATUS_WORT = {…}, JSON-Block) werden gelesen; jeder Wert, der eine Zeichenkette oder Zahl ist, wird ein Eintrag
     { art: 'text' | 'zahl', wert, key (Name des Feldes), pfad (z. B. uebungen[3].titel), objekt (Name der Variablen oder 'json:<id>'), skalar (const NAME = Wert), s, e (Stelle in der Datei) }.
     Eine Zeichenkette ist dasselbe wie ein Literal in E.literale (Feld d zeigt auf den Eintrag); eine Zahl wird ein Pseudo-Literal (zahl: true, wert = Text der Zahl). */
  function datenParse(text, i0, basis, objekt, aus, skalar) {
    var n = text.length, i = i0, SZ = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
    function ws() {
      for (;;) {
        while (i < n && /\s/.test(text.charAt(i))) i++;
        if (text.charAt(i) === '/' && text.charAt(i + 1) === '/') { var z = text.indexOf('\n', i); i = z < 0 ? n : z + 1; }
        else if (text.charAt(i) === '/' && text.charAt(i + 1) === '*') { var z2 = text.indexOf('*/', i + 2); i = z2 < 0 ? n : z2 + 2; }
        else return;
      }
    }
    function zk() {   // Zeichenkette ab i (Anführungszeichen): { s, e, wert } oder null
      var q = text.charAt(i), j = i + 1;
      while (j < n) { var c = text.charAt(j); if (c === '\\') { j += 2; continue; } if (c === q) break; if (c === '\n' && q !== '`') return null; j++; }
      if (j >= n) return null;
      var l = skanne(text.slice(i, j + 1))[0], r = { s: basis + i, e: basis + j + 1, wert: l ? l.wert : null };
      i = j + 1; return r;
    }
    function ueberspringe() {   // Ausdruck bis zum nächsten , ] } auf gleicher Tiefe
      var tief = 0;
      while (i < n) {
        var c = text.charAt(i);
        if (c === '"' || c === "'" || c === '`') { if (!zk()) return false; continue; }
        if (c === '(' || c === '[' || c === '{') tief++;
        else if (c === ')' || c === ']' || c === '}') { if (tief === 0) return true; tief--; }
        else if (c === ',' && tief === 0) return true;
        i++;
      }
      return false;
    }
    function ende(vor) {   // steht hinter dem Wert ein Ende (, } ] ; oder, bei Skalaren, eine neue Zeile)?
      ws();
      return i >= n || ',}];'.indexOf(text.charAt(i)) >= 0 || (skalar && /\n/.test(text.slice(vor, i)));
    }
    function wert(pfad, key) {
      ws(); var c = text.charAt(i), m, v0 = i;
      if (c === '"' || c === "'") {
        var z = zk(); if (!z) return false;
        if (!ende(i)) return ueberspringe();
        if (z.wert !== null) aus.push({ art: 'text', wert: z.wert, key: key, pfad: pfad, objekt: objekt, skalar: !!skalar, s: z.s, e: z.e });
        return true;
      }
      if (c === '{') return objekt_(pfad);
      if (c === '[') return feld(pfad, key);
      if ((m = SZ.exec(text.slice(i, i + 40)))) {
        i += m[0].length;
        if (!ende(i)) return ueberspringe();
        aus.push({ art: 'zahl', wert: m[0], key: key, pfad: pfad, objekt: objekt, skalar: !!skalar, s: basis + v0, e: basis + v0 + m[0].length });
        return true;
      }
      return ueberspringe();
    }
    function objekt_(pfad) {
      i++;
      for (;;) {
        ws(); if (i >= n) return false;
        if (text.charAt(i) === '}') { i++; return true; }
        var k, c = text.charAt(i), m;
        if (c === '"' || c === "'") { var z = zk(); if (!z) return false; k = z.wert; }
        else if ((m = /^[A-Za-z_$][\w$]*|^\d+/.exec(text.slice(i, i + 80)))) { k = m[0]; i += k.length; }
        else return false;
        ws();
        if (text.charAt(i) === ':') { i++; if (!wert(pfad ? pfad + '.' + k : k, k)) return false; }
        else if (!ueberspringe()) return false;
        ws();
        if (text.charAt(i) === ',') { i++; continue; }
        if (text.charAt(i) === '}') { i++; return true; }
        return false;
      }
    }
    function feld(pfad, key) {
      i++; var nr = 0;
      for (;;) {
        ws(); if (i >= n) return false;
        if (text.charAt(i) === ']') { i++; return true; }
        if (!wert(pfad + '[' + nr + ']', key)) return false;
        nr++; ws();
        if (text.charAt(i) === ',') { i++; continue; }
        if (text.charAt(i) === ']') { i++; return true; }
        return false;
      }
    }
    var c0 = text.charAt(i);
    var wurzel = objekt.indexOf('json:') === 0 ? '' : objekt;
    return c0 === '{' ? objekt_(wurzel) : c0 === '[' ? feld(wurzel, objekt) : wert(objekt, objekt);
  }
  /* Einträge eines Skriptes: JSON-Block (ganzer Inhalt) oder JS (Zuweisungen NAME = {…} | […] | Zeichenkette | Zahl) */
  function datenScan(text, basis, json, id, sk) {
    var aus = [], i, m;
    if (json) { i = 0; while (i < text.length && /\s/.test(text.charAt(i))) i++; datenParse(text, i, basis, 'json:' + (id || ''), aus, false); return aus; }
    var innen = function (p) {
      for (var k = 0; k < sk.bereiche.length; k++) if (p >= sk.bereiche[k][0] && p < sk.bereiche[k][1]) return true;
      for (var k2 = 0; k2 < sk.length; k2++) { if (sk[k2].s >= p + basis) break; if (p + basis < sk[k2].e && p + basis > sk[k2].s) return true; }
      return false;
    };
    var re = /(?:\b(const|let|var)\s+)?([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*=(?![=>])\s*(?=[{\["'\d-])/g;
    while ((m = re.exec(text))) {
      var vor = text.charAt(m.index - 1);
      if (!m[1] && /[\w$.]/.test(vor)) continue;   // mitten in einem Namen
      if (!m[1] && /[!<>=+\-*\/%&|^]/.test(vor)) continue;   // +=, <= usw.
      if (innen(m.index)) continue;
      var kopf = m.index + m[0].length, c = text.charAt(kopf);
      if ((c === '"' || c === "'" || /[\d-]/.test(c)) && !m[1]) continue;   // Skalare nur bei const/let/var
      var vorher = aus.length;
      datenParse(text, kopf, basis, m[2], aus, c !== '{' && c !== '[');
      if (aus.length > vorher) { var ende = aus[aus.length - 1].e - basis; if (ende > re.lastIndex) re.lastIndex = ende; }
    }
    return aus;
  }
  function skripte(a) {   // Skripte der Datei: [{ k (Knoten-Nr), art: 'js' | 'json', text, s, id }]
    var aus = [];
    a.el.forEach(function (n, kk) {
      if (n.tagName !== 'script') return;
      var typ = (n.attrs || []).filter(function (x) { return x.name === 'type'; })[0], hat = (n.attrs || []).some(function (x) { return x.name === 'src'; });
      var id = (n.attrs || []).filter(function (x) { return x.name === 'id'; })[0], t = typ ? typ.value.trim() : '', art = hat ? null : JS_ART.test(t) ? 'js' : JSON_ART.test(t) ? 'json' : null;
      if (!art) return;
      var r = LW.hoQuelle.rohtext(a, kk + 1); if (r.fehler) return;
      aus.push({ k: kk + 1, art: art, text: r.text, s: r.s, id: id ? id.value : '' });
    });
    return aus;
  }
  E.literale = function (a) {
    if (cacheL.has(a)) return cacheL.get(a);
    var aus = [], vorl = [], dat = [];
    skripte(a).forEach(function (sc) {
      var sk = skanne(sc.text, sc.s), d = datenScan(sc.text, sc.s, sc.art === 'json', sc.id, sk), nachS = Object.create(null), ls;
      d.forEach(function (e) { e.q = sc.k; if (e.art === 'text') nachS[e.s] = e; dat.push(e); });
      if (sc.art === 'json') ls = sk.filter(function (l) { return nachS[l.s]; });   // nur Werte, keine Feldnamen
      else ls = sk;
      ls.forEach(function (l) { l.q = sc.k; if (nachS[l.s]) { l.d = nachS[l.s]; nachS[l.s].lit = l; } aus.push(l); });
      d.forEach(function (e) { if (e.art === 'zahl') { var z = { s: e.s, e: e.e, quote: '', wert: e.wert, rs: [], re: [], zahl: true, d: e, q: sc.k }; e.lit = z; aus.push(z); } });
      (sk.vorlagen || []).forEach(function (v) { v.q = sc.k; v.skS = sc.s; v.skE = sc.s + sc.text.length; v.sk = sk; vorl.push(v); });   // mac-titel: Skript und seine Zeichenketten zur Vorlage (Block um die Vorlage)
    });
    aus.sort(function (x, y) { return x.s - y.s; });
    aus.forEach(function (l, i) { l.i = i; });
    cacheL.set(a, aus); cacheV.set(a, vorl); cacheDat.set(a, dat);
    return aus;
  };
  E.vorlagen = function (a) { E.literale(a); return cacheV.get(a) || []; };
  E.daten = function (a) { E.literale(a); return cacheDat.get(a) || []; };
  E.datenScan = datenScan;

  /* ---------- nacht-artb: HTML-Verweise in Zeichenketten (z. B. &shy;, &amp;) ----------
     Der Textknoten der Ansicht hat sie schon aufgelöst. dekodiere(wert) -> { dec, teile: [{ ds, de, rs, re, ent }] }: dec ist der Text, wie ihn der Browser sieht;
     jedes Stück ist entweder gleich lang wie im Roh-Text (ent false) oder ein Verweis (ent true, ein Zeichen in dec, mehrere im Roh-Text). */
  var NAMEN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', shy: '\u00ad', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', laquo: '\u00ab', raquo: '\u00bb',
    lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', bdquo: '\u201e', middot: '\u00b7', bull: '\u2022', times: '\u00d7', euro: '\u20ac', copy: '\u00a9',
    auml: '\u00e4', ouml: '\u00f6', uuml: '\u00fc', Auml: '\u00c4', Ouml: '\u00d6', Uuml: '\u00dc', szlig: '\u00df', eacute: '\u00e9', egrave: '\u00e8', agrave: '\u00e0', ccedil: '\u00e7' };
  var cacheD = Object.create(null);
  function dekodiere(w) {
    if (cacheD[w]) return cacheD[w];
    var teile = [], dec = '', re = /&(#[0-9]+|#[xX][0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, p = 0, m, c;
    function plain(rs0, re0) { if (re0 > rs0) { teile.push({ ds: dec.length, de: dec.length + re0 - rs0, rs: rs0, re: re0, ent: false }); dec += w.slice(rs0, re0); } }
    while ((m = re.exec(w))) {
      c = null;
      if (m[1].charAt(0) === '#') { try { c = String.fromCodePoint(/^#[xX]/.test(m[1]) ? parseInt(m[1].slice(2), 16) : parseInt(m[1].slice(1), 10)); } catch (e) { c = null; } }
      else if (Object.prototype.hasOwnProperty.call(NAMEN, m[1])) c = NAMEN[m[1]];
      if (c === null) continue;   // unbekannter Verweis: bleibt wie er ist (kein Treffer möglich, aber harmlos)
      plain(p, m.index); teile.push({ ds: dec.length, de: dec.length + c.length, rs: m.index, re: m.index + m[0].length, ent: true }); dec += c; p = m.index + m[0].length;
    }
    plain(p, w.length);
    return (cacheD[w] = { dec: dec, teile: teile, ent: teile.some(function (x) { return x.ent; }) });
  }
  /* Treffer von T in einer Zeichenkette: [{ off (roher Anfang), segs? }]. Ohne Verweise im Treffer: wie bisher ein Stück (segs fehlt). */
  function trefferIn(l, T) {
    var w = l.wert, hits = [];
    if (!/&[#a-zA-Z]/.test(w) || !dekodiere(w).ent) { vorkommen(w, T).forEach(function (off) { if (begrenzt(w, off, T)) hits.push({ lit: l, off: off, ende: off + T.length }); }); return hits; }
    var d = dekodiere(w);
    vorkommen(d.dec, T).forEach(function (doff) {
      if (!begrenzt(d.dec, doff, T)) return;
      var segs = [], von = doff, bis = doff + T.length, roh0 = -1, roh1 = -1, ent = false;
      d.teile.forEach(function (x) {
        if (x.de <= von || x.ds >= bis) return;
        if (x.ent) { ent = true; if (roh0 < 0) roh0 = x.rs; roh1 = x.re; return; }
        var a0 = Math.max(von, x.ds), a1 = Math.min(bis, x.de), r0 = x.rs + (a0 - x.ds);
        if (roh0 < 0) roh0 = r0;
        segs.push({ s: a0 - doff, e: a1 - doff, lit: l.i, off: r0, wert: w }); roh1 = r0 + (a1 - a0);
      });
      hits.push(ent ? { lit: l, off: roh0, ende: roh1, segs: segs } : { lit: l, off: segs.length ? segs[0].off : roh0, ende: roh1 });
    });
    return hits;
  }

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
  /* nacht-artb: Textstück vor/hinter dem Treffer in einer HTML-Zeichenkette (zwischen Tags, ohne Leerraum an den Rändern, Verweise aufgelöst); '' wenn keins da ist */
  function glatt(s) { return dekodiere(s).dec.replace(/\s+/g, ' ').trim(); }
  function laufVor(w, off) {
    var pre = w.slice(0, off);
    for (var k = 0; k < 6; k++) {
      pre = pre.replace(/(<[^<>]*>)+\s*$/, ''); var m = /([^<>]*)$/.exec(pre), r = m ? glatt(m[1]) : '';
      if (r) return r; if (!m || m[1].length === pre.length) return ''; pre = pre.slice(0, pre.length - m[1].length);
    }
    return '';
  }
  function laufNach(w, ende) {
    var suf = w.slice(ende);
    for (var k = 0; k < 6; k++) {
      suf = suf.replace(/^\s*(<[^<>]*>)+/, ''); var m = /^([^<>]*)/.exec(suf), r = m ? glatt(m[1]) : '';
      if (r) return r; if (!m || m[1].length === suf.length) return ''; suf = suf.slice(m[1].length);
    }
    return '';
  }
  /* nacht-artb: Text je Literal ohne Tags (Verweise aufgelöst) und alle bekannten Texte der Datei in einer Zeichenkette (für «bekannt»); je Analyse einmal */
  var cacheP = new WeakMap();
  function planWerte(a) {
    if (!cacheP.has(a)) {
      var pl = E.literale(a).map(function (l) { return l.zahl ? '' : glatt(l.wert.replace(/<[^<>]*>/g, '\u0001')); });
      cacheP.set(a, { plain: pl, alle: pl.join('\u0002') + '\u0002' + poolText(a).map(function (t) { return glatt(t.wert); }).join('\u0002') });
    }
    return cacheP.get(a);
  }
  /* Ein Nachbartext der Ansicht, der nirgends in der Datei steht (Zeitanzeige, Zähler), sagt nichts über die Stelle: er wird beim Vergleich übergangen. */
  function bekannt(a, t) { var g = glatt(String(t)); return g.length > 0 && planWerte(a).alle.indexOf(g) >= 0; }
  /* Der Treffer passt zu den Nachbarn des Knotens in der Ansicht (nb = { vor, nach }): was die Zeichenkette davor/dahinter hat, muss gleich sein. */
  function nachbarnPassen(h, nb, a) {
    var w = h.lit.wert, v = laufVor(w, h.off), n = laufNach(w, h.ende);
    if (v && nb.vor != null && glatt(nb.vor) !== v && (!a || bekannt(a, nb.vor))) return false;   // nacht-artb: unbekannte Nachbartexte (berechnet) zählen nicht
    if (n && nb.nach != null && glatt(nb.nach) !== n && (!a || bekannt(a, nb.nach))) return false;
    return true;
  }
  /* nacht-artb: Umfeld. Die Texte um den Knoten in der Ansicht (hinweis.umfeld) kommen in der Datei bei der gemeinten Stelle vor: jeder Umfeld-Text stimmt für den Treffer,
     dessen Zeichenkette ihm am nächsten steht (Abstand in Zeichenketten, höchstens UMKREIS; bei Gleichstand keine Stimme). Entschieden ist es nur bei klarem Abstand:
     mindestens 2 Stimmen und mehr als der zweite. */
  var UMKREIS = 40;
  function abstimmung(a, la, umfeld, T) {
    var P = planWerte(a).plain, ws = [], seen = Object.create(null), tg = glatt(T), stimmen = la.map(function () { return 0; });
    umfeld.forEach(function (w) { var g = glatt(String(w)); if (g.length >= 3 && g !== tg && !seen[g]) { seen[g] = 1; ws.push(g); } });
    if (ws.length < 2) return null;
    ws.forEach(function (g) {
      var d = la.map(function (h) { var best = Infinity; for (var k = Math.max(0, h.lit.i - UMKREIS); k <= Math.min(P.length - 1, h.lit.i + UMKREIS); k++) if (P[k].indexOf(g) >= 0) best = Math.min(best, Math.abs(k - h.lit.i)); return best; });
      var m = Math.min.apply(null, d); if (m === Infinity) return;
      var w = d.reduce(function (r, x, i) { if (x === m) r.push(i); return r; }, []);
      if (w.length === 1) stimmen[w[0]]++;
    });
    var best = -1, bn = 0, zweit = 0;
    stimmen.forEach(function (n, i) { if (n > bn) { zweit = bn; bn = n; best = i; } else if (n > zweit) zweit = n; });
    return best >= 0 && bn >= 2 && bn > zweit ? la[best] : null;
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
  /* ---------- nacht-timer: berechneter Text aus Werten der Daten ----------
     1. Vorlage: `Lernziel ${nr(u.lz)}, ${u.titel…}: ${STATUS_WORT[st]}` steht im Skript, der Wortlaut ergibt sich daraus, und die Werte der Ausdrücke sind Werte in den Daten
        (Feld u.titel im JSON-Block, STATUS_WORT[…] in einem Objekt im Skript). Die festen Stücke und die Datenwerte werden Stücke (segs) des Wortlauts; ein berechneter Teil (nr(u.lz)) bleibt ohne Stück.
     2. Zeit «m:ss»: kommt in den Daten eine Zahl vor, die das Skript mit 60 malnimmt (Minuten → Sekunden), und ergibt sie in m:ss genau den Wortlaut, ist es diese Zahl.
     Ein Stück mit fmt (Zahl) lässt sich nur über die Eingabe des Werkzeugs ändern (dialog: true), nicht im Text selbst. */
  function esc(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var FMT = {
    minss: {
      zeigen: function (tok) { var sek = Math.max(0, Math.round(+tok * 60)); return Math.floor(sek / 60) + ':' + ('0' + (sek % 60)).slice(-2); },
      hilfe: 'Zeit in Minuten (z. B. 15) oder Minuten:Sekunden (z. B. 2:30). Sekunden von 00 bis 59, höchstens 999 Minuten, nicht 0.',
      lesen: function (t) {
        var m = /^\s*(\d{1,3})(?:\s*:\s*([0-5]\d))?\s*$/.exec(String(t));
        if (!m) return { fehler: 'Das ist keine gültige Zeit. Erlaubt: Minuten (z. B. 15) oder Minuten:Sekunden (z. B. 2:30), Sekunden 00 bis 59, höchstens 999 Minuten.' };
        var sek = (+m[1]) * 60 + (m[2] ? +m[2] : 0);
        if (!sek) return { fehler: 'Die Zeit darf nicht 0 sein: Mit 0 Minuten hat die Folie keine Uhr.' };
        if (sek % 60 === 0) return { token: String(sek / 60) };
        for (var d = 1; d <= 4; d++) { var tk = (sek / 60).toFixed(d).replace(/0+$/, ''); if (Math.round(parseFloat(tk) * 60) === sek) return { token: tk }; }
        return { fehler: 'Diese Zeit lässt sich in den Daten nicht genau schreiben.' };
      }
    },
    zahl: {
      zeigen: function (tok) { return String(+tok); },
      hilfe: 'Eine Zahl (z. B. 5 oder 2.5).',
      lesen: function (t) { var x = String(t).trim(); return /^-?(?:0|[1-9]\d{0,14})(?:\.\d{1,6})?$/.test(x) ? { token: x } : { fehler: 'Das ist keine gültige Zahl. Erlaubt: Ziffern, bei Dezimalzahlen ein Punkt (z. B. 5 oder 2.5).' }; }
    },
    zahlk: {
      zeigen: function (tok) { return String(+tok).replace('.', ','); },
      hilfe: 'Eine Zahl (z. B. 5 oder 2,5).',
      lesen: function (t) { var x = String(t).trim().replace(',', '.'); return /^-?(?:0|[1-9]\d{0,14})(?:\.\d{1,6})?$/.test(x) ? { token: x } : { fehler: 'Das ist keine gültige Zahl. Erlaubt: Ziffern, bei Dezimalzahlen ein Komma (z. B. 5 oder 2,5).' }; }
    }
  };
  E.fmt = FMT;
  function eintragGleich(e, w) {
    if (e.art === 'text') return e.wert === w ? 'text' : null;
    if (String(+e.wert) === w) return 'zahl';
    return String(+e.wert).replace('.', ',') === w ? 'zahlk' : null;
  }
  /* mac-titel: Steht derselbe Wert unter demselben Feld in mehreren Einträgen der Daten (z. B. «titel» einer Übung und einer Erklärung), entscheidet,
     welche Felder das Skript im Block um die Vorlage an derselben Variablen liest (u.id, u.lz, u.titel): Der Eintrag muss in seinem Objekt alle diese Felder haben.
     Bleibt genau einer, ist er gemeint; sonst bleibt es mehrdeutig (nichts wird geraten). */
  function blockUm(a, v) {   // Text des innersten Blocks { … } um die Vorlage v (Zeichenketten, Vorlagen, Kommentare, Regex übersprungen); null, wenn keiner da ist
    if (!v || v.skS == null || !v.sk) return null;
    var n0 = v.skS, n = v.skE - n0, maske = v.sk.maske;
    if (!maske) {
      maske = new Uint8Array(n);
      var weg = function (s0, e0) { for (var p = Math.max(0, s0 - n0); p < Math.min(n, e0 - n0); p++) maske[p] = 1; };
      v.sk.forEach(function (l) { weg(l.s, l.e); }); (v.sk.vorlagen || []).forEach(function (x) { weg(x.s, x.e); }); (v.sk.bereiche || []).forEach(function (b) { weg(b[0], b[1]); });
      v.sk.maske = maske;
    }
    var tief = 0, p = v.s - n0 - 1, anf = -1, end = -1, c;
    for (; p >= 0; p--) { if (maske[p]) continue; c = a.src.charAt(n0 + p); if (c === '}') tief++; else if (c === '{') { if (tief === 0) { anf = p; break; } tief--; } }
    if (anf < 0) return null;
    tief = 0;
    for (p = v.e - n0; p < n; p++) { if (maske[p]) continue; c = a.src.charAt(n0 + p); if (c === '{') tief++; else if (c === '}') { if (tief === 0) { end = p; break; } tief--; } }
    if (end < 0) return null;
    return a.src.slice(n0 + anf, n0 + end + 1);
  }
  function geschwisterFilter(a, expr, v, rs) {
    if (rs.length < 2) return rs;
    var key = rs[0].key, m = new RegExp('(?:^|[^\\w$.])([A-Za-z_$][\\w$]*)\\s*\\??\\.\\s*' + esc(key) + '\\b').exec(expr);
    if (!m || rs.some(function (e) { return e.key !== key || !/\]\.[^.\[\]]+$/.test(e.pfad); })) return rs;   // nur Felder in Objekten eines Feldes (uebungen[16].titel)
    var blk = blockUm(a, v); if (!blk) return rs;
    var re = new RegExp('(?:^|[^\\w$.])' + esc(m[1]) + '\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*)', 'g'), felder = Object.create(null), x;
    while ((x = re.exec(blk))) felder[x[1]] = 1;
    var alle = E.daten(a), noetig = Object.keys(felder);
    var rest = rs.filter(function (e) {
      var basis = e.pfad.slice(0, e.pfad.length - key.length - 1) + '.', da = Object.create(null);
      alle.forEach(function (y) { if (y.objekt === e.objekt && y.pfad.indexOf(basis) === 0) da[y.pfad.slice(basis.length).split(/[.\[]/)[0]] = 1; });
      return noetig.every(function (f) { return da[f]; });
    });
    return rest.length === 1 ? rest : rs;
  }
  E.blockUm = blockUm;   // mac-titel: für Tests
  function refsFuer(a, expr, w, v) {
    if (!w) return [];
    var props = Object.create(null), idx = Object.create(null), bare = Object.create(null), m;
    var r1 = /[A-Za-z_$][\w$]*\s*\??\.\s*([A-Za-z_$][\w$]*)/g, r2 = /([A-Za-z_$][\w$]*)\s*\??\.?\s*\[/g, r3 = /[A-Za-z_$][\w$]*/g;
    while ((m = r1.exec(expr))) props[m[1]] = 1;
    while ((m = r2.exec(expr))) idx[m[1]] = 1;
    while ((m = r3.exec(expr))) bare[m[0]] = 1;
    return geschwisterFilter(a, expr, v, E.daten(a).filter(function (e) {
      if (!((props[e.key] && !e.skalar) || (idx[e.objekt]) || (e.skalar && bare[e.objekt]))) return false;
      return !!eintragGleich(e, w) && e.lit;
    }));   // mac-titel: mehrere gleiche Werte -> Geschwisterfelder entscheiden
  }
  function vorlageDaten(a, T) {
    var vs = E.vorlagen(a), kand = [], zaehler = 0;
    vs.forEach(function (v) {
      var teile = v.teile, fix = 0, loecher = 0, ok = true;
      teile.forEach(function (t) { if (t.t === 'f') { if (t.lit) fix += t.lit.wert.length; else if (!t.leer) ok = false; } else loecher++; });
      if (!ok || !loecher || fix < 2) return;
      var zu = [];
      (function rec(k, pos, acc) {
        if (zu.length > 60 || ++zaehler > 20000) return;
        if (k === teile.length) { if (pos === T.length) zu.push(acc.slice()); return; }
        var t = teile[k];
        if (t.t === 'f') { var w = t.lit ? t.lit.wert : ''; if (T.substr(pos, w.length) !== w) return; acc.push({ f: t, s: pos, e: pos + w.length }); rec(k + 1, pos + w.length, acc); acc.pop(); return; }
        for (var p = pos; p <= T.length; p++) { acc.push({ h: t, s: pos, e: p }); rec(k + 1, p, acc); acc.pop(); }
      })(0, 0, []);
      zu.forEach(function (acc) {
        var segs = [], score = 0, ref = [];
        acc.forEach(function (x) {
          if (x.f) { if (x.f.lit) segs.push({ s: x.s, e: x.e, lit: x.f.lit.i, off: 0, wert: x.f.lit.wert, vorlage: true }); return; }
          var rs = refsFuer(a, x.h.src, T.slice(x.s, x.e), v);
          if (rs.length === 1) {
            var r = rs[0], art = eintragGleich(r, T.slice(x.s, x.e)), sg = { s: x.s, e: x.e, lit: r.lit.i, off: 0, wert: r.lit.wert, daten: true };
            if (r.art === 'zahl') sg.fmt = art;
            segs.push(sg); score++; ref.push(r);
          }
        });
        if (score) kand.push({ segs: segs, score: score });
      });
    });
    if (!kand.length) return null;
    kand.sort(function (x, y) { return y.score - x.score; });
    if (kand.length > 1 && kand[1].score === kand[0].score) {
      var g0 = JSON.stringify(kand[0].segs.map(function (x) { return [x.s, x.e, x.lit]; }));
      if (kand.some(function (x) { return JSON.stringify(x.segs.map(function (y) { return [y.s, y.e, y.lit]; })) !== g0; })) return null;
    }
    var segs0 = kand[0].segs;
    return { art: 'l', segs: segs0, html: false, zusammengesetzt: true, daten: true, vorlage: true, dialog: segs0.some(function (x) { return !!x.fmt; }) };
  }
  function minutenBeleg(a, key) {
    var re = new RegExp('(?:\\.\\s*|\\[\\s*[\'"]|\\b)' + esc(key) + '\\b[^;\\n]{0,30}\\*\\s*60\\b');
    return skripte(a).some(function (sc) { return sc.art === 'js' && re.test(sc.text); });
  }
  function zeitDaten(a, T, hinweis) {
    if (!/^\d{1,3}:[0-5]\d$/.test(T)) return null;
    var cand = E.daten(a).filter(function (e) { return e.art === 'zahl' && e.lit && FMT.minss.zeigen(e.wert) === T && minutenBeleg(a, e.key); });
    if (!cand.length) return null;
    if (cand.length > 1 && hinweis && Array.isArray(hinweis.umfeld) && hinweis.umfeld.length) {
      var w = abstimmung(a, cand.map(function (e) { return { lit: e.lit }; }), hinweis.umfeld, T);
      if (w) cand = [w.lit.d];
    }
    if (cand.length > 1) return { art: 'x', grund: 'mehrfach', anzahl: cand.length, satz: 'Diese Zeit kommt aus ' + cand.length + ' Einträgen «' + cand[0].key + '» in den Daten der Datei. Das Werkzeug kann nicht sagen, welcher gemeint ist, und ändert nichts.' };
    var e = cand[0];
    return { art: 'l', segs: [{ s: 0, e: T.length, lit: e.lit.i, off: 0, wert: e.wert, daten: true, fmt: 'minss' }], html: false, daten: true, dialog: true };
  }
  /* Hinweis zu einer Zeichenkette oder Zahl in den Daten: wo das Skript sie liest (die Änderung wirkt überall dort). null, wenn es kein Datenwert ist. */
  E.hinweisLit = function (a, i) {
    var l = E.literale(a)[i]; if (!l || !l.d) return null;
    var e = l.d, js = skripte(a).filter(function (sc) { return sc.art === 'js'; }), json = e.objekt.indexOf('json:') === 0 || /\[|\..*\./.test(e.pfad), zeilen = [], dieselben = E.daten(a).filter(function (x) { return x.objekt === e.objekt; }), von = Infinity, bis = -1;
    dieselben.forEach(function (x) { if (x.s < von) von = x.s; if (x.e > bis) bis = x.e; });
    var re = json ? new RegExp('\\.\\s*' + esc(e.key) + '\\b|\\[\\s*["\']' + esc(e.key) + '["\']\\s*\\]', 'g') : new RegExp('\\b' + esc(e.objekt.split('.')[0]) + '\\b', 'g'), m;
    js.forEach(function (sc) {
      re.lastIndex = 0;
      while ((m = re.exec(sc.text))) {
        var abs = sc.s + m.index; if (!json && abs >= von - 40 && abs < bis) continue;
        var z = a.src.slice(0, abs).split('\n').length; if (zeilen.indexOf(z) < 0) zeilen.push(z);
      }
    });
    var name = json ? e.key : e.objekt.split('.')[0], imJson = e.objekt.indexOf('json:') === 0;
    var wo = zeilen.length ? ' wird im Skript an ' + zeilen.length + (zeilen.length === 1 ? ' Stelle' : ' Stellen') + ' gelesen (Zeile' + (zeilen.length === 1 ? ' ' : 'n ') + zeilen.slice(0, 8).join(', ') + (zeilen.length > 8 ? ' …' : '') + ')' : ' wird im Skript nirgends gefunden';
    return 'Der Wert steht in den Daten der Datei («' + e.pfad + '»' + (imJson ? ', JSON-Block' + (e.objekt.length > 5 ? ' «' + e.objekt.slice(5) + '»' : '') : '') + '). «' + name + '»' + wo + ': die Änderung erscheint überall dort, nicht nur hier.';
  };
  /* Eingabe in m:ss usw. lesen: -> { token } | { fehler } */
  E.lesen = function (fmt, text) { return FMT[fmt] ? FMT[fmt].lesen(text) : { fehler: 'Dieses Format kennt das Werkzeug nicht.' }; };
  E.zeigen = function (fmt, tok) { return FMT[fmt] ? FMT[fmt].zeigen(tok) : String(tok); };

  function eins(a, T, hinweis) {
    hinweis = hinweis || {};
    if (!/\S/.test(T)) return { art: 'w' };
    var pool = poolText(a), lits = E.literale(a).filter(function (l) { return !l.zahl; }), k = [], k2 = 0;   // nacht-timer: Zahlen der Daten sind keine Wortlaute
    var lang = T.trim().length >= MIN_KOPIE;   // kurzer Wortlaut zählt nur, wenn er einen ganzen Textknoten der Datei ergibt (sonst Zufallstreffer in Wörtern)
    pool.forEach(function (t) { if (lang) vorkommen(t.wert, T).forEach(function (off) { k.push({ g: t.g, off: off }); }); else if (t.wert === T) k.push({ g: t.g, off: 0 }); });
    /* a) das Literal enthält den ganzen Wortlaut (z. B. «<i></i>Text» oder die ganze Zeichenkette) */
    var la = [], lvor = null;
    lits.forEach(function (l) { trefferIn(l, T).forEach(function (h) { la.push(h); }); });
    if (la.length > 1 && hinweis.eltern) { var lk = la.filter(function (x) { return kontextPasst(x.lit.wert, x.off, hinweis.eltern); }); if (lk.length >= 1) la = lk; }   // nacht-artb: Treffer mit passendem Tag davor gehen vor (auch mehrere), bei einem ist es entschieden
    if (la.length > 1 && hinweis.nachbar) { var ln = la.filter(function (x) { return nachbarnPassen(x, hinweis.nachbar, a); }); if (ln.length === 1) la = ln; else if (ln.length > 1) lvor = ln; }   // nacht-artb: gleiche Nachbartexte
    if (la.length > 1 && Array.isArray(hinweis.umfeld) && hinweis.umfeld.length) { var lu = abstimmung(a, lvor || la, hinweis.umfeld, T); if (lu) la = [lu]; }   // nacht-artb: Umfeld entscheidet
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
    if (la.length === 1) return { art: 'l', segs: la[0].segs || [{ s: 0, e: T.length, lit: la[0].lit.i, off: la[0].off, wert: la[0].lit.wert }], html: /<[a-zA-Z\/!][^>]*>/.test(la[0].lit.wert) };
    if (kZiel) return { art: 'k', g: kZiel.g, off: kZiel.off, ziel: true };
    if (la.length > 1) return { art: 'x', grund: 'mehrfach', anzahl: la.length, satz: 'Dieser Text steht ' + mal(la.length) + ' im Skript der Datei. Das Werkzeug kann nicht sagen, welche Stelle gemeint ist, und ändert nichts.' };
    if (kEin) return { art: 'k', g: kEin.g, off: kEin.off };
    var dv = vorlageDaten(a, T) || zeitDaten(a, T, hinweis);   // nacht-timer: Text aus einer Vorlage mit Werten aus den Daten, Zeit aus «Minuten × 60»
    if (dv) return dv;
    if (teile.length) return { art: 'l', segs: teile, html: false, zusammengesetzt: true };
    if (k.length > 1) return { art: 'x', grund: 'mehrfach', anzahl: k.length, satz: 'Dieser Text ist eine Kopie und steht ' + mal(k.length) + ' im Körper der Datei. Das Werkzeug kann nicht sagen, welche Stelle der Ursprung ist, und ändert nichts.' };
    if (mehrfachTeil) return { art: 'x', grund: 'mehrfach', anzahl: mehrfachTeil, satz: 'Ein Teil dieses Textes steht ' + mal(mehrfachTeil) + ' im Skript der Datei. Das Werkzeug kann nicht sagen, welche Stelle gemeint ist, und ändert nichts.' };
    var at = 0;
    a.el.forEach(function (n) { (n.attrs || []).forEach(function (x) { if (x.value.indexOf(T) >= 0) at++; }); });
    if (at) return { art: 'x', grund: 'attribut', satz: 'Dieser Text stammt vermutlich aus einem Attribut der Datei. Das Werkzeug ändert ihn dort nicht; nimm das Code-Feld.' };
    return { art: 'x', grund: 'berechnet', satz: 'Dieser Text wird berechnet. Er steht so weder im Körper noch im Skript der Datei und lässt sich hier nicht ändern.' };
  }
  E.klassifiziere = function (a, werte, hinweis) {
    return (Array.isArray(werte) ? werte : []).map(function (T, k) {
      var h = hinweis;
      if (hinweis && Array.isArray(hinweis.nachbarn)) { h = Object.assign({}, hinweis); h.nachbar = hinweis.nachbarn[k] || null; }   // nacht-artb: Nachbartexte je Knoten
      return eins(a, String(T), h);
    });
  };

  /* ---------- Literal im Skript ändern ---------- */
  function htmlText(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function jsText(t, quote, html) {
    if (html) t = htmlText(t);
    t = t.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/[\u0000-\u001f]/g, function (c) { return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); }).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029').replace(/<\//g, '<\\/');
    return quote === '"' ? t.replace(/"/g, '\\"') : quote === "'" ? t.replace(/'/g, "\\'") : t.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  }
  E.setzeLiteral = function (a, i, vorher, nachher) {
    var l = E.literale(a)[i];
    if (!l) return { fehler: 'skript' };
    if (l.wert !== String(vorher)) return { fehler: 'skript' };
    vorher = String(vorher); nachher = String(nachher);
    if (vorher === nachher) return a.src;
    if (l.zahl) {   // nacht-timer: Zahl in den Daten
      if (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(nachher)) return { fehler: 'aufbau' };
      return a.src.slice(0, l.s) + nachher + a.src.slice(l.e);
    }
    var v = 0, h = 0, m = Math.min(vorher.length, nachher.length);
    while (v < m && vorher.charCodeAt(v) === nachher.charCodeAt(v)) v++;
    while (h < m - v && vorher.charCodeAt(vorher.length - 1 - h) === nachher.charCodeAt(nachher.length - 1 - h)) h++;
    var d0 = v, d1 = vorher.length - h, neu = nachher.slice(v, nachher.length - h), html = /<[a-zA-Z\/!][^>]*>/.test(vorher);
    if (l.d && l.d.objekt.indexOf('json:') === 0 && !html && /[<>]/.test(neu)) return { fehler: 'erz', satz: 'Dieser Text steht in den Daten der Datei. Das Werkzeug schreibt dort kein «<» oder «>» hinein, weil die Datei den Text an anderen Stellen als HTML lesen könnte.' };   // nacht-timer
    var von = d0 === 0 ? l.s + (l.teil ? 0 : 1) : l.re[d0 - 1], bis = d1 > d0 ? l.re[d1 - 1] : von;
    if (d1 > d0) von = l.rs[d0];
    if (!l.rs.length && d1 > d0) return { fehler: 'ort' };
    var src = a.src.slice(0, von) + jsText(neu, l.quote, html) + a.src.slice(bis);
    var roh = src.slice(l.s, l.e + (src.length - a.src.length)), pr = skanne(l.teil ? '`' + roh + '`' : roh);   // die geänderte Zeichenkette muss wieder genau den neuen Wortlaut ergeben
    var soll = vorher.slice(0, d0) + (html ? htmlText(neu) : neu) + vorher.slice(d1);   // in einer HTML-Zeichenkette steht der neue Teil mit Verweisen
    if (pr.length !== 1 || pr[0].wert !== soll || pr[0].quote !== l.quote) return { fehler: 'aufbau' };
    return src;
  };
  /* ---------- nacht-artb: Hülle (Fett, Kursiv, Marker, …) um Text in einer HTML-Zeichenkette des Skripts ----------
     Ein Textknoten, den das Skript aus einer Zeichenkette mit HTML erzeugt (z. B. innerHTML), lässt sich formatieren, indem die Tags in die Zeichenkette geschrieben werden:
     <b>…</b> um den markierten Teil, maskiert für die Anführungszeichen der Zeichenkette. Steht der Text als reiner Text im Skript, wäre das Tag sichtbar: das lehnt der
     Aufrufer (35o) vorher ab. Jeder Eintrag: { k (Ergebnis von klassifiziere, art l), o0, o1 (Stück des Wortlauts T), text (der Wortlaut T) }.
     opt: { varianten: [[offen, zu], …] (gleichwertige Hüllen zum Erkennen, z. B. <b> und <strong>), namen: ['b','strong'] (Tag-Namen für «schon drin») }
     Ergebnis: neue Quelle | { fehler: 'erz', satz } | { fehler }. Gibt es die Hülle schon genau um den Text, wird sie entfernt (wie ein Schalter). */
  function rohZuDec(d, r) { for (var i = 0; i < d.teile.length; i++) { var t = d.teile[i]; if (t.rs <= r && r < t.re) return t.ent ? t.ds : t.ds + (r - t.rs); } return -1; }
  function decZuRoh(d, x, anfang) {
    for (var i = 0; i < d.teile.length; i++) {
      var t = d.teile[i];
      if (anfang ? (t.ds <= x && x < t.de) : (t.ds < x && x <= t.de)) return t.ent ? (anfang ? t.rs : t.re) : t.rs + (x - t.ds);
    }
    return -1;
  }
  function jsStelle(l, o) { return o === 0 ? l.s + (l.teil ? 0 : 1) : l.re[o - 1]; }
  function tagTiefe(w, bis, namen) {   // Zahl der offenen Tags mit diesen Namen vor der Stelle (grob)
    var re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^<>]*>/g, m, t = 0, n = w.slice(0, bis);
    while ((m = re.exec(n))) if (namen.indexOf(m[2].toLowerCase()) >= 0) t += m[1] ? -1 : 1;
    return t;
  }
  E.huelleErz = function (a, liste, offen, zu, opt) {
    opt = opt || {};
    var ls = E.literale(a), eint = [], i, x, kl, hit, lit, l, d, sg0, D0, von, bis, st;
    var VAR = (opt.varianten && opt.varianten.length ? opt.varianten : [[offen, zu]]);
    for (i = 0; i < liste.length; i++) {
      x = liste[i]; kl = x.k;
      if (!kl || kl.art !== 'l' || !kl.segs || !kl.segs.length) return { fehler: 'skript' };
      hit = kl.segs.filter(function (sg) { return sg.s < x.o1 && sg.e > x.o0; });
      lit = (hit[0] || kl.segs[0]).lit;
      if (hit.some(function (sg) { return sg.lit !== lit; }) || (kl.zusammengesetzt && hit.length > 1)) return { fehler: 'erz', satz: 'Dieser Text ist im Skript aus mehreren Stücken zusammengesetzt, und die Markierung geht über mehrere Stücke. Das Werkzeug setzt hier keine Hülle ein.' };
      l = ls[lit]; if (!l) return { fehler: 'skript' };
      d = dekodiere(l.wert); sg0 = kl.segs.filter(function (sg) { return sg.lit === lit; })[0];
      D0 = rohZuDec(d, sg0.off); if (D0 < 0) return { fehler: 'aufbau' }; D0 -= sg0.s;
      von = decZuRoh(d, D0 + x.o0, true); bis = decZuRoh(d, D0 + x.o1, false);
      if (von < 0 || bis <= von) return { fehler: 'aufbau' };
      if (x.text != null && dekodiere(l.wert.slice(von, bis)).dec !== String(x.text).slice(x.o0, x.o1)) return { fehler: 'aufbau' };   // der Ausschnitt muss genau der markierte Text sein
      st = { l: l, lit: lit, von: von, bis: bis, exakt: null, innen: tagTiefe(l.wert, von, opt.namen || []) > 0 };
      VAR.forEach(function (v) { if (!st.exakt && l.wert.slice(von - v[0].length, von) === v[0] && l.wert.slice(bis, bis + v[1].length) === v[1]) st.exakt = v; });
      eint.push(st);
    }
    var alleExakt = eint.length > 0 && eint.every(function (e) { return e.exakt; }), edits = [];
    if (!alleExakt && eint.some(function (e) { return e.innen && !e.exakt; })) return { fehler: 'erz', satz: 'Dieser Text ist im Skript schon so formatiert, aber nicht genau der markierte Abschnitt. Zum Entfernen den ganzen formatierten Abschnitt markieren.' };
    eint.forEach(function (e) {
      var q = e.l.quote, x0, x1;
      if (alleExakt) {
        x0 = e.von - e.exakt[0].length; x1 = e.bis + e.exakt[1].length;
        edits.push({ pos: jsStelle(e.l, x0), del: jsStelle(e.l, e.von) - jsStelle(e.l, x0), ins: '', art: 0, lit: e.lit, rohPos: x0, rohDel: e.exakt[0].length, rohIns: '' });
        edits.push({ pos: jsStelle(e.l, e.bis), del: jsStelle(e.l, x1) - jsStelle(e.l, e.bis), ins: '', art: 1, lit: e.lit, rohPos: e.bis, rohDel: e.exakt[1].length, rohIns: '' });
      } else if (!e.exakt) {
        edits.push({ pos: jsStelle(e.l, e.von), del: 0, ins: jsText(offen, q, false), art: 0, lit: e.lit, rohPos: e.von, rohDel: 0, rohIns: offen });
        edits.push({ pos: jsStelle(e.l, e.bis), del: 0, ins: jsText(zu, q, false), art: 1, lit: e.lit, rohPos: e.bis, rohDel: 0, rohIns: zu });
      }
    });
    if (!edits.length) return a.src;
    edits.sort(function (p, q2) { return q2.pos - p.pos || p.art - q2.art; });   // von hinten nach vorn; an gleicher Stelle zuerst das Öffnen (steht danach hinter dem Schliessen)
    var src = a.src, erw = Object.create(null);
    edits.forEach(function (e) { src = src.slice(0, e.pos) + e.ins + src.slice(e.pos + e.del); });
    edits.slice().sort(function (p, q2) { return q2.rohPos - p.rohPos || p.art - q2.art; }).forEach(function (e) {
      var w = erw[e.lit] !== undefined ? erw[e.lit] : ls[e.lit].wert;
      erw[e.lit] = w.slice(0, e.rohPos) + e.rohIns + w.slice(e.rohPos + e.rohDel);
    });
    var l2 = E.literale(LW.hoQuelle.analysiere(src));   // Gegenprobe: jede Zeichenkette liest sich wieder genau wie geplant
    if (l2.length !== ls.length) return { fehler: 'aufbau' };
    for (i = 0; i < ls.length; i++) {
      var soll = erw[i] !== undefined ? erw[i] : ls[i].wert;
      if (l2[i].wert !== soll || l2[i].quote !== ls[i].quote) return { fehler: 'aufbau' };
    }
    return src;
  };
})();
