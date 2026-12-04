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
      var j = i + 1, wert = '', rs = [], re = [], sicher = true, vorlage = q === '`', teile = [], start = j, hatAusdruck = false, folge = [], vl = vorlage ? { s: basis + i, e: basis + i, ausdr: [] } : null;   // nacht-skriptfett: vl = ganze Vorlage (Anfang, Ende, Ausdrücke)
      function teil(ende) {   // nacht-artb: festes Stück einer Vorlage zwischen den Ausdrücken
        var o = null;
        if (sicher && wert.length) { o = { s: basis + start, e: basis + ende, quote: q, wert: wert, rs: rs, re: re, teil: true, vl: vl }; teile.push(o); }
        folge.push({ t: 'f', lit: o, leer: sicher && !wert.length });   // nacht-timer: Reihenfolge der Stücke und Ausdrücke
      }
      while (j < n) {
        var c = text.charAt(j);
        if (c === q) {
          if (hatAusdruck) { teil(j); vl.e = basis + j + 1; vorl.push({ s: basis + i, e: basis + j + 1, teile: folge }); return { ende: j + 1, lits: teile, vl: vl }; }
          return { ende: j + 1, lit: sicher ? { s: basis + i, e: basis + j + 1, quote: q, wert: wert, rs: rs, re: re } : null };
        }
        if (c === '\n' && !vorlage) return { ende: j, lit: null };
        if (vorlage && c === '$' && text.charAt(j + 1) === '{') { teil(j); hatAusdruck = true; wert = ''; rs = []; re = []; sicher = true; var ex0 = j + 2; j = ausdruck(ex0); vl.ausdr.push([basis + ex0, basis + j - 1]); folge.push({ t: 'e', src: text.slice(ex0, j - 1) }); start = j; continue; }   // nacht-skriptfett: Ausdruck zwischen ${ und }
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
    function ausdruck(i) { return lauf(i, true); }   // Inhalt von ${ … } bis zur passenden Klammer; gibt die Stelle nach «}» zurück (nacht-skriptfett: mit Kommentaren, Regex-Literalen und Klammern wie das Skript selbst gelesen)
    var stk = [];   // nacht-skriptfett: stk = Klammern (Aufruf-Name und Nummer des Arguments), damit jede Zeichenkette ihren Aufruf kennt
    var KEYW = { 'if': 1, 'for': 1, 'while': 1, 'switch': 1, 'catch': 1, 'return': 1, 'typeof': 1, 'function': 1, 'in': 1, 'of': 1, 'else': 1, 'do': 1, 'new': 0 };
    function ctxVon(vorher, ende) {   // Aufruf, in dem die Zeichenkette als ganzes Argument steht; sonst null
      var t = stk.length ? stk[stk.length - 1] : null, nx = /\S/.exec(text.slice(ende, ende + 40)), nc = nx ? nx[0] : '';
      return { rahmen: t ? t.t : '', aufruf: t && t.t === '(' ? t.callee : null, arg: t && t.t === '(' ? t.arg : -1, ganz: (vorher === '(' || vorher === ',') && (nc === ',' || nc === ')') && !!t && t.t === '(' };
    }
    function lauf(i, imAusdruck) {
      var vor = '', wort = '', tief = 0;
      function regexErlaubt() { return vor === '' || '(,=:[!&|?{};+-*%<>~^}'.indexOf(vor) >= 0 || (vor === 'w' && REGEX_NACH_WORT[wort] === 1); }
      while (i < n) {
        var c = text.charAt(i);
        if (/\s/.test(c)) { i++; continue; }
        if (c === '/' && text.charAt(i + 1) === '/') { var z = text.indexOf('\n', i); bereiche.push([basis + i, basis + (z < 0 ? n : z)]); i = z < 0 ? n : z + 1; continue; }
        if (c === '/' && text.charAt(i + 1) === '*') { var z2 = text.indexOf('*/', i + 2); bereiche.push([basis + i, basis + (z2 < 0 ? n : z2 + 2)]); i = z2 < 0 ? n : z2 + 2; continue; }
        if (c === '"' || c === "'" || c === '`') {
          var vv = vor, r = zeichenkette(i, c), cx = r.lit || r.lits ? ctxVon(vv, r.ende) : null;
          if (r.lit) { r.lit.ctx = cx; aus.push(r.lit); }
          if (r.lits) r.lits.forEach(function (x) { x.ctx = cx; aus.push(x); });
          i = r.ende; vor = 's'; continue;
        }
        if (c === '(') { stk.push({ t: '(', callee: vor === 'w' && !KEYW[wort] ? wort : '', arg: 0 }); vor = c; i++; continue; }
        if (c === '[') { stk.push({ t: c }); vor = c; i++; continue; }
        if (c === '{') { stk.push({ t: c }); tief++; vor = c; i++; continue; }
        if (c === '}') { if (imAusdruck && tief === 0) return i + 1; stk.pop(); tief--; vor = c; i++; continue; }
        if (c === ')' || c === ']') { stk.pop(); vor = c; i++; continue; }
        if (c === ',') { if (stk.length && stk[stk.length - 1].t === '(') stk[stk.length - 1].arg++; vor = c; i++; continue; }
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
      return i;
    }
    lauf(0, false);
    aus.sort(function (x, y) { return x.s - y.s; });   // nacht-artb: nach Stelle, auch bei Stücken von Vorlagen (Ausdrücke sind verschachtelt)
    aus.vorlagen = vorl; aus.bereiche = bereiche;   // nacht-timer
    return aus;
  }
  E.skanne = skanne;

  /* ---------- Literale der Datei ---------- */
  var JSON_ART = /^application\/json$/i;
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
  /* nacht-ls107b: Verkettung «Ausdruck + "Text" + Ausdruck» (z. B. title:u.titel.replace(/<[^>]+>/g,"") + ": " + STATUS_WORT[status(u)]) wie eine Vorlage mit Löchern lesen: feste Stücke (Zeichenketten) und
     Ausdrücke. Gelesen werden Namenspfade mit Aufrufen und Indizes (a.b.c(…)[…]) und Zahlen; was anders aussieht, ist keine Verkettung für das Werkzeug. */
  var V_ZK = '"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'';
  var V_KL = '\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\)|\\[(?:[^\\[\\]]|\\[[^\\[\\]]*\\])*\\]';
  var V_TERM = '(?:' + V_ZK + '|[A-Za-z_$][\\w$]*(?:\\.[A-Za-z_$][\\w$]*|' + V_KL + ')*|\\d+(?:\\.\\d+)?)';
  function verkettungen(text, basis, sk) {
    var aus = [], re = new RegExp('(?<![\\w$.\\])"\'`])' + V_TERM + '(?:\\s*\\+\\s*' + V_TERM + ')+(?![\\w$(\\[.])', 'g'), m, nachS = Object.create(null);
    sk.forEach(function (l) { nachS[l.s] = l; });
    var innen = function (p) {
      var k;
      for (k = 0; k < sk.bereiche.length; k++) if (p >= sk.bereiche[k][0] && p < sk.bereiche[k][1]) return true;
      for (k = 0; k < sk.length; k++) { if (sk[k].s >= p + basis) break; if (p + basis < sk[k].e && p + basis > sk[k].s) return true; }
      return false;
    };
    while ((m = re.exec(text))) {
      if (innen(m.index)) continue;
      var rt = new RegExp(V_TERM, 'g'), t, teile = [], hatF = false, hatE = false, ok = true, pos = 0, ch = m[0];
      while (pos < ch.length && ok) {
        rt.lastIndex = pos; t = rt.exec(ch);
        if (!t || t.index !== pos) { ok = false; break; }
        var q0 = t[0].charAt(0);
        if (q0 === '"' || q0 === "'") {
          var li = nachS[basis + m.index + t.index];
          if (!li || li.teil || li.e !== basis + m.index + t.index + t[0].length) { ok = false; break; }
          teile.push({ t: 'f', lit: li, leer: !li.wert.length }); if (li.wert.length) hatF = true;
        } else { teile.push({ t: 'e', src: t[0] }); hatE = true; }
        pos = t.index + t[0].length;
        var pl = /^\s*\+\s*/.exec(ch.slice(pos)); if (pl) pos += pl[0].length; else break;
      }
      if (ok && hatF && hatE) { var vk = { s: basis + m.index, e: basis + m.index + ch.length, teile: teile, verkettung: true }; aus.push(vk); teile.forEach(function (tt) { if (tt.t === 'f' && tt.lit) tt.lit.vk = vk; }); }   // nacht-ls107b: die festen Stücke kennen ihre Verkettung (für die Umstellung auf HTML)
    }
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
      ls.forEach(function (l) { l.q = sc.k; if (sc.art === 'json') l.json = true; if (nachS[l.s]) { l.d = nachS[l.s]; nachS[l.s].lit = l; } aus.push(l); });
      d.forEach(function (e) { if (e.art === 'zahl') { var z = { s: e.s, e: e.e, quote: '', wert: e.wert, rs: [], re: [], zahl: true, d: e, q: sc.k }; e.lit = z; aus.push(z); } });
      (sk.vorlagen || []).forEach(function (v) { v.q = sc.k; v.skS = sc.s; v.skE = sc.s + sc.text.length; v.sk = sk; vorl.push(v); });   // mac-titel: Skript und seine Zeichenketten zur Vorlage (Block um die Vorlage)
      if (sc.art === 'js') verkettungen(sc.text, sc.s, sk).forEach(function (v) { v.q = sc.k; v.skS = sc.s; v.skE = sc.s + sc.text.length; v.sk = sk; vorl.push(v); });   // nacht-ls107b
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
  /* nacht-ls107b: Fundstellen bei gleichem Wortlaut mehrfach: nie raten. Jede Fundstelle nennt ihre Zeile in der Datei und ihre Stücke (segs); die Ansicht (35d) lässt wählen («nur diese» / «alle»). */
  function zeileAn(a, pos) { return a.src.slice(0, pos).split('\n').length; }
  function zeilenText(zl) { var z = []; zl.forEach(function (x) { if (x && z.indexOf(x) < 0) z.push(x); }); z.sort(function (p, q) { return p - q; }); return z.length ? ' (' + (z.length === 1 ? 'Zeile ' : 'Zeilen ') + z.slice(0, 8).join(', ') + (z.length > 8 ? ' …' : '') + ')' : ''; }
  function auszugVon(w, off) { var s0 = Math.max(0, off - 20), t = w.slice(s0, off + 40).replace(/\s+/g, ' '); return (s0 > 0 ? '…' : '') + t + (off + 40 < w.length ? '…' : ''); }
  function stellenAus(a, hits, T, vermutet) {
    return hits.map(function (h) {
      var segs = h.segs || [{ s: 0, e: T.length, lit: h.lit.i, off: h.off, wert: h.lit.wert }];
      return { segs: segs, zeile: zeileAn(a, h.lit.s), auszug: auszugVon(h.lit.wert, h.off || 0), daten: !!h.lit.json, vermutet: !!(vermutet && vermutet.length < hits.length && vermutet.indexOf(h) >= 0) };
    });
  }
  function mehrfachX(a, stellen, wo, anzahl) {
    stellen = stellen.map(function (x, i) { x.i0 = i; return x; }).sort(function (p, q) { return (q.vermutet ? 1 : 0) - (p.vermutet ? 1 : 0) || p.i0 - q.i0; });   // die vermutete Stelle zuerst
    var zl = stellen.map(function (x) { return x.zeile; });
    return { art: 'x', grund: 'mehrfach', anzahl: anzahl || stellen.length, stellen: stellen, satz: 'Dieser Text steht ' + mal(anzahl || stellen.length) + ' ' + wo + zeilenText(zl) + '. Das Werkzeug kann nicht sagen, welche Stelle gemeint ist, und ändert nichts, ohne dass du wählst.' };
  }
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
      hilfe: 'Zeit in Minuten (z. B. 15 oder 2,5) oder Minuten:Sekunden (z. B. 2:30). Sekunden von 00 bis 59, höchstens 999 Minuten, nicht 0.',
      lesen: function (t) {
        var m = /^\s*(\d{1,3})(?:\s*:\s*([0-5]\d))?\s*$/.exec(String(t)), dz = /^\s*(\d{1,3})[.,](\d{1,4})\s*$/.exec(String(t));   // nacht-ls107b: «2,5» gilt wie «2.5» (Minuten als Dezimalzahl)
        if (!m && !dz) return { fehler: 'Das ist keine gültige Zeit. Erlaubt: Minuten (z. B. 15 oder 2,5) oder Minuten:Sekunden (z. B. 2:30), Sekunden 00 bis 59, höchstens 999 Minuten.' };
        var sek = dz ? Math.round(parseFloat(dz[1] + '.' + dz[2]) * 60) : (+m[1]) * 60 + (m[2] ? +m[2] : 0);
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
    var r1 = /\??\.\s*([A-Za-z_$][\w$]*)/g,   /* nacht-ls107b: jede Eigenschaft nach einem Punkt (D.meta.ls: meta und ls) */  r2 = /([A-Za-z_$][\w$]*)\s*\??\.?\s*\[/g, r3 = /[A-Za-z_$][\w$]*/g;
    while ((m = r1.exec(expr))) props[m[1]] = 1;
    while ((m = r2.exec(expr))) idx[m[1]] = 1;
    while ((m = r3.exec(expr))) bare[m[0]] = 1;
    var erg = geschwisterFilter(a, expr, v, E.daten(a).filter(function (e) {
      if (!((props[e.key] && !e.skalar) || (idx[e.objekt]) || (e.skalar && bare[e.objekt]))) return false;
      return !!eintragGleich(e, w) && e.lit;
    }));   // mac-titel: mehrere gleiche Werte -> Geschwisterfelder entscheiden
    if (erg.length > 1) {   // nacht-ls107b: gleicher Wert mehrfach: der Pfad im Ausdruck (D.meta.ls) bestimmt die Stelle eindeutig, wenn er nur einen Eintrag trifft
      var rc = /([A-Za-z_$][\w$]*)((?:\s*\??\.\s*[A-Za-z_$][\w$]*|\s*\[\s*["'][^"']+["']\s*\])+)/g, ketten = [], mc;
      while ((mc = rc.exec(expr))) { var sg = mc[2].replace(/\[\s*["']([^"']+)["']\s*\]/g, '.$1').replace(/\s|\?/g, '').replace(/^\./, ''); if (sg.indexOf('.') >= 0 || sg) ketten.push(sg); }
      var enger = erg.filter(function (e) { var pf = String(e.pfad || '').replace(/\[\d+\]/g, ''); return ketten.some(function (k) { return pf === k || pf.slice(-k.length - 1) === '.' + k; }) && ketten.some(function (k) { return k.indexOf('.') >= 0; }); });
      if (enger.length >= 1 && enger.length < erg.length) erg = enger;
    }
    return erg;
  }
  /* nacht-ls107b: Vorlage mit HTML (`Lernbegleiter <span>LS ${x}</span>`): der angezeigte Textknoten beginnt hinter dem letzten «>» des ersten festen Stücks und endet vor dem ersten «<» des letzten;
     dazwischen darf kein Tag stehen. Liefert eine Kopie der Teile mit von/bis (Ausschnitt des Wertes) oder null. */
  function htmlTeile(teile) {
    var fi = [], k, aus = [], hatTag = false;
    teile.forEach(function (t, i) { if (t.t === 'f' && t.lit && /[<>]/.test(t.lit.wert)) hatTag = true; });
    if (!hatTag) return null;
    for (k = 0; k < teile.length; k++) fi.push(teile[k].t === 'f' && teile[k].lit ? teile[k].lit.wert : null);
    var erst = -1, letzt = -1;
    for (k = 0; k < teile.length; k++) if (teile[k].t === 'f' && teile[k].lit && /[<>]/.test(fi[k])) { if (erst < 0) erst = k; letzt = k; }
    var v0 = 0, tagEnde = -1;
    // Kandidaten: der Text beginnt im ersten Stück mit Tag (nach dessen letztem «>») und endet im nächsten Stück mit Tag (vor dessen erstem «<»); Stücke dazwischen ohne Tag
    var res = [];
    for (var s0 = 0; s0 < teile.length; s0++) {
      if (!(teile[s0].t === 'f' && teile[s0].lit && /[<>]/.test(fi[s0]))) continue;
      var gt = fi[s0].lastIndexOf('>'); if (gt < 0 || fi[s0].indexOf('<', gt) >= 0) continue;
      for (var e0 = s0; e0 < teile.length; e0++) {
        if (e0 > s0 && teile[e0].t === 'f' && teile[e0].lit && /[<>]/.test(fi[e0])) {
          var lt = fi[e0].indexOf('<'); if (lt < 0 || fi[e0].lastIndexOf('>', lt) >= 0 && false) break;
          var seq = [];
          for (k = s0; k <= e0; k++) {
            var t = teile[k];
            if (k === s0) seq.push({ t: 'f', lit: t.lit, von: gt + 1, bis: fi[k].length });
            else if (k === e0) seq.push({ t: 'f', lit: t.lit, von: 0, bis: lt });
            else seq.push(t);
          }
          res.push(seq); break;
        }
        if (e0 > s0 && teile[e0].t === 'f' && teile[e0].lit && !/[<>]/.test(fi[e0])) continue;
      }
    }
    return res.length ? res : null;
  }
  function vorlageDaten(a, T) {
    var vs0 = E.vorlagen(a), vs = [], kand = [], zaehler = 0;
    vs0.forEach(function (v) { vs.push(v); var ht = htmlTeile(v.teile); if (ht) ht.forEach(function (sq) { vs.push({ teile: sq, html: true }); }); });
    vs.forEach(function (v) {
      var teile = v.teile, fix = 0, loecher = 0, ok = true;
      function fw(t) { return t.von != null ? t.lit.wert.slice(t.von, t.bis) : t.lit.wert; }
      teile.forEach(function (t) { if (t.t === 'f') { if (t.lit) fix += fw(t).length; else if (!t.leer) ok = false; } else loecher++; });
      if (!ok || !loecher || fix < 2) return;
      var zu = [];
      (function rec(k, pos, acc) {
        if (zu.length > 60 || ++zaehler > 20000) return;
        if (k === teile.length) { if (pos === T.length) zu.push(acc.slice()); return; }
        var t = teile[k];
        if (t.t === 'f') { var w = t.lit ? fw(t) : ''; if (T.substr(pos, w.length) !== w) return; acc.push({ f: t, s: pos, e: pos + w.length }); rec(k + 1, pos + w.length, acc); acc.pop(); return; }
        for (var p = pos; p <= T.length; p++) { acc.push({ h: t, s: pos, e: p }); rec(k + 1, p, acc); acc.pop(); }
      })(0, 0, []);
      zu.forEach(function (acc) {
        var segs = [], score = 0, ref = [], unklar = [];
        acc.forEach(function (x) {
          if (x.f) { if (x.f.lit && !(x.f.von != null && x.e === x.s)) segs.push({ s: x.s, e: x.e, lit: x.f.lit.i, off: x.f.von != null ? x.f.von : 0, wert: x.f.lit.wert, vorlage: true }); return; }
          var rs = refsFuer(a, x.h.src, T.slice(x.s, x.e), v);
          if (rs.length === 1) {
            var r = rs[0], art = eintragGleich(r, T.slice(x.s, x.e)), sg = { s: x.s, e: x.e, lit: r.lit.i, off: 0, wert: r.lit.wert, daten: true };
            if (r.art === 'zahl') sg.fmt = art;
            segs.push(sg); score++; ref.push(r);
          } else if (rs.length > 1) {   // nacht-ls107b: derselbe Wert steht mehrfach in den Daten: nie raten, die Ansicht lässt wählen
            unklar.push({ s: x.s, e: x.e, stellen: rs.map(function (r) { var sg2 = { s: x.s, e: x.e, lit: r.lit.i, off: 0, wert: r.lit.wert, daten: true }; if (r.art === 'zahl') sg2.fmt = eintragGleich(r, T.slice(x.s, x.e)); return { segs: [sg2], zeile: zeileAn(a, r.lit.s), auszug: r.pfad || r.key, daten: true, dialog: !!sg2.fmt }; }) });
          }
        });
        if (score) kand.push({ segs: segs, score: score, unklar: unklar });
      });
    });
    if (!kand.length) return null;
    kand.sort(function (x, y) { return y.score - x.score; });
    if (kand.length > 1 && kand[1].score === kand[0].score) {
      var g0 = JSON.stringify(kand[0].segs.map(function (x) { return [x.s, x.e, x.lit]; }));
      if (kand.some(function (x) { return JSON.stringify(x.segs.map(function (y) { return [y.s, y.e, y.lit]; })) !== g0; })) return null;
    }
    var segs0 = kand[0].segs;
    var res = { art: 'l', segs: segs0, html: false, zusammengesetzt: true, daten: true, vorlage: true, dialog: segs0.some(function (x) { return !!x.fmt; }) };
    if (kand[0].unklar && kand[0].unklar.length) res.unklar = kand[0].unklar.map(function (u) { return { s: u.s, e: u.e, stellen: u.stellen, satz: 'Dieser Teil kommt aus ' + u.stellen.length + ' gleichen Werten in den Daten' + zeilenText(u.stellen.map(function (x) { return x.zeile; })) + '. Das Werkzeug kann nicht sagen, welcher gemeint ist.' }; });
    return res;
  }
  function minutenBeleg(a, key) {
    var re = new RegExp('(?:\\.\\s*|\\[\\s*[\'"]|\\b)' + esc(key) + '\\b[^;\\n]{0,30}\\*\\s*60\\b');
    return skripte(a).some(function (sc) { return sc.art === 'js' && re.test(sc.text); });
  }
  function zeitDaten(a, T, hinweis) {
    if (!/^\d{1,3}:[0-5]\d$/.test(T)) return null;
    var cand = E.daten(a).filter(function (e) { return e.art === 'zahl' && e.lit && FMT.minss.zeigen(e.wert) === T && minutenBeleg(a, e.key); });
    if (!cand.length) return null;
    if (cand.length > 1) {
      var zst = cand.map(function (e) { return { segs: [{ s: 0, e: T.length, lit: e.lit.i, off: 0, wert: e.wert, daten: true, fmt: 'minss' }], zeile: zeileAn(a, e.lit.s), auszug: e.pfad || e.key, daten: true, dialog: true }; });
      var vw = hinweis && Array.isArray(hinweis.umfeld) && hinweis.umfeld.length ? abstimmung(a, cand.map(function (e) { return { lit: e.lit }; }), hinweis.umfeld, T) : null;
      if (vw) zst.forEach(function (x) { if (x.segs[0].lit === vw.lit.i) x.vermutet = true; });
      return { art: 'x', grund: 'mehrfach', anzahl: cand.length, stellen: zst, satz: 'Diese Zeit kommt aus ' + cand.length + ' Einträgen «' + cand[0].key + '» in den Daten der Datei' + zeilenText(zst.map(function (x) { return x.zeile; })) + '. Das Werkzeug kann nicht sagen, welcher gemeint ist, und ändert nichts, ohne dass du wählst.' };
    }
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

  /* ---------- mac-modell-skript: «v» (Versuch) ----------
     Steht der Wortlaut an mehreren möglichen Stellen der Datei (mehrere Zeichenketten, Körper und Skript, mehrfach im Körper), in einem Attributwert
     (z. B. data-title, den das Skript mit textContent einsetzt) oder ist er aus Zeichenkette und Attributwert zusammengesetzt («Kapitel » + data-num),
     wird nicht geraten. Ergebnis { art: 'v', zerlegungen: [{ stuecke: [{ s, e, orte: [ort, …] }] }] }; ort = { typ: 'l', lit, off } | { typ: 'a', q, name, off }
     | { typ: 'k', g, off } (off: Anfang des Stücks im Wert). Das Werkzeug (35d) setzt die Änderung der Reihe nach an jedem Ort des Stücks ein, in dem sie liegt,
     lädt die Ansicht neu und behält den ersten Ort, der den neuen Text genau an der bearbeiteten Stelle zeigt; sonst Meldung, nichts geändert.
     Genau eine Zeichenkette oder genau ein Textknoten im Körper (ohne Attribut) bleibt beim bisherigen Weg ('l', 'k'). */
  var MAX_ORTE = 12, MAX_ZERL = 4;
  function attrListe(a) {
    var aus = [];
    a.el.forEach(function (n, i) { (n.attrs || []).forEach(function (x) { if (x.value && !/^(on.*|style|class)$/i.test(x.name)) aus.push({ q: i + 1, name: x.name, wert: x.value }); }); });
    return aus;
  }
  function attrTreffer(a, T) {
    var aus = [], lang = T.trim().length >= MIN_TEIL;
    attrListe(a).forEach(function (x) {
      if (lang) vorkommen(x.wert, T).forEach(function (off) { aus.push({ typ: 'a', q: x.q, name: x.name, off: off }); });
      else if (x.wert === T) aus.push({ typ: 'a', q: x.q, name: x.name, off: 0 });
    });
    return aus;
  }
  /* Zusammengesetzt aus zwei oder drei Stücken: Ende einer Zeichenkette (davor ein Tag oder nichts), ganzer Attributwert, Anfang einer Zeichenkette (danach ein Tag oder nichts).
     Mindestens ein Stück ist ein Attributwert. Kurze Stücke einer Zeichenkette (unter MIN_TEIL) zählen nur als ganze Zeichenkette. */
  function zerlegt(a, T) {
    if (T.length < 2 || T.length > 120 || !/\S/.test(T)) return [];
    var lits = E.literale(a).filter(function (l) { return !/&[#a-zA-Z]/.test(l.wert) && !l.json && !l.zahl; }), at = attrListe(a), aus = [];
    function ganzAttr(t) { return at.filter(function (x) { return x.wert === t; }).map(function (x) { return { typ: 'a', q: x.q, name: x.name, off: 0 }; }); }
    function litEnde(t) {
      return lits.filter(function (l) { var o = l.wert.length - t.length; if (o < 0 || l.wert.slice(o) !== t) return false; if (o === 0) return true; return t.trim().length >= MIN_TEIL && l.wert.charAt(o - 1) === '>'; })
        .map(function (l) { return { typ: 'l', lit: l.i, off: l.wert.length - t.length }; });
    }
    function litAnfang(t) {
      return lits.filter(function (l) { if (l.wert.slice(0, t.length) !== t) return false; if (l.wert.length === t.length) return true; return t.trim().length >= MIN_TEIL && l.wert.charAt(t.length) === '<'; })
        .map(function (l) { return { typ: 'l', lit: l.i, off: 0 }; });
    }
    function cap(l) { return l.slice(0, MAX_ORTE); }
    var p, r, A, B, M, oA, oB, oM;
    for (p = 1; p < T.length && aus.length < MAX_ZERL; p++) {
      A = T.slice(0, p); B = T.slice(p);
      var aA = ganzAttr(A), aB = ganzAttr(B);
      if (!aA.length && !aB.length) continue;
      oA = litEnde(A).concat(aA); oB = litAnfang(B).concat(aB);
      if (oA.length && oB.length) aus.push({ stuecke: [{ s: 0, e: p, orte: cap(oA) }, { s: p, e: T.length, orte: cap(oB) }] });
    }
    for (p = 1; p < T.length - 1 && aus.length < MAX_ZERL; p++) {
      A = T.slice(0, p); oA = litEnde(A); if (!oA.length) continue;
      for (r = p + 1; r < T.length && aus.length < MAX_ZERL; r++) {
        M = T.slice(p, r); B = T.slice(r); oM = ganzAttr(M); if (!oM.length) continue;
        oB = litAnfang(B); if (!oB.length) continue;
        aus.push({ stuecke: [{ s: 0, e: p, orte: cap(oA) }, { s: p, e: r, orte: cap(oM) }, { s: r, e: T.length, orte: cap(oB) }] });
      }
    }
    return aus;
  }
  function versuch(a, T, laAlle, la, k, kZiel) {
    if (laAlle.some(function (h) { return h.segs; })) return null;   // Verweise (&shy; …) im Treffer: bisheriger Weg
    var L = la.concat(laAlle.filter(function (h) { return la.indexOf(h) < 0; })).map(function (h) { return { typ: 'l', lit: h.lit.i, off: h.off }; });
    var A = attrTreffer(a, T);
    var K = (kZiel ? [kZiel] : []).concat(k.filter(function (x) { return !kZiel || x.g !== kZiel.g || x.off !== kZiel.off; })).map(function (x) { return { typ: 'k', g: x.g, off: x.off }; });
    if (la.length > 1 && !A.length) return null;   // auf nacht-ls107b: mehrere gleiche Zeichenketten ohne Entscheid -> Dialog «nur diese / alle» (mehrfachX); «v» nur, wo die Filter eine gewählt haben (die Wahl wird dann per Neuladen geprüft)
    var Z = zerlegt(a, T), n = L.length + A.length + K.length;
    if (!A.length && ((n === 1 && (L.length === 1 || !Z.length)) || (n === 0 && !Z.length))) return null;
    var zer = [];
    if (L.length || A.length) zer.push({ stuecke: [{ s: 0, e: T.length, orte: L.concat(A).slice(0, MAX_ORTE) }] });
    zer = zer.concat(Z);
    if (K.length) zer.push({ stuecke: [{ s: 0, e: T.length, orte: K.slice(0, MAX_ORTE) }] });
    return { art: 'v', zerlegungen: zer };
  }
  function eins(a, T, hinweis) {
    hinweis = hinweis || {};
    if (!/\S/.test(T)) return { art: 'w' };
    var pool = poolText(a), lits = E.literale(a).filter(function (l) { return !l.zahl; }), k = [], k2 = 0;   // nacht-timer: Zahlen der Daten sind keine Wortlaute
    var lang = T.trim().length >= MIN_KOPIE;   // kurzer Wortlaut zählt nur, wenn er einen ganzen Textknoten der Datei ergibt (sonst Zufallstreffer in Wörtern)
    pool.forEach(function (t) { if (lang) vorkommen(t.wert, T).forEach(function (off) { k.push({ g: t.g, off: off }); }); else if (t.wert === T) k.push({ g: t.g, off: 0 }); });
    /* a) das Literal enthält den ganzen Wortlaut (z. B. «<i></i>Text» oder die ganze Zeichenkette) */
    var la = [], lvor = null;
    lits.forEach(function (l) { if (!l.json) trefferIn(l, T).forEach(function (h) { la.push(h); }); });
    var laVor = null;   // nacht-ls107b: Kandidaten, bevor Umfeld, Nachbar und Elterntag vermuten: bleibt mehr als einer, wählt der Nutzer (nie raten)
    var laAlle = la.slice();   // mac-modell-skript: alle Treffer, vor den Filtern (für «v»)
    if (la.length > 1) { var lg = la.filter(function (x) { return x.segs || x.lit.wert === T || /<[a-zA-Z\/!][^>]*>/.test(x.lit.wert); }); if (lg.length >= 1 && lg.length < la.length) la = lg; }   // nacht-ls107b: der Text füllt eine Zeichenkette ganz (ein Knopf «Sitzt»): solche gehen vor Sätzen, die das Wort nur enthalten
    laVor = la.slice();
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
    var teile = [], mehrfachTeil = 0, mehrfachZeilen = [], mehrfachSt = [], rdMehr = null;
    function zerlege(mitJson) {   // nacht-ls107b: erst nur Skript-Zeichenketten; findet sich nichts, auch Werte aus den Daten (JSON) ab 6 Zeichen
      var gruppen = {}, tl = [], mt = 0, kk;
      lits.forEach(function (l) { if ((!l.json || (mitJson && l.wert.trim().length >= 6)) && l.wert.trim().length >= MIN_TEIL && vorkommen(T, l.wert).length === 1) (gruppen[l.wert] = gruppen[l.wert] || []).push(l); });
      Object.keys(gruppen).forEach(function (w) {
        if (gruppen[w].length > 1) { mt = Math.max(mt, gruppen[w].length); var pp = T.indexOf(w); gruppen[w].forEach(function (l) { mehrfachZeilen.push(zeileAn(a, l.s)); if (!mehrfachSt.length || mehrfachSt[0].w === w) mehrfachSt.push({ w: w, segs: [{ s: pp, e: pp + w.length, lit: l.i, off: 0, wert: l.wert }], zeile: zeileAn(a, l.s), auszug: auszugVon(l.wert, 0), daten: !!l.json }); }); return; }
        var p = T.indexOf(w); tl.push({ s: p, e: p + w.length, lit: gruppen[w][0].i, off: 0, wert: w });
      });
      tl.sort(function (x, y) { return x.s - y.s || y.e - x.e; });
      for (kk = tl.length - 1; kk > 0; kk--) if (tl[kk].s < tl[kk - 1].e) {   // überlappend: liegt das eine ganz im anderen, gilt das längere; sonst nicht eindeutig, beide weg
        if (tl[kk].e <= tl[kk - 1].e) tl.splice(kk, 1); else if (tl[kk].s === tl[kk - 1].s) tl.splice(kk - 1, 1); else { tl.splice(kk, 1); tl.splice(kk - 1, 1); kk--; }
      }
      return { teile: tl, mehrfach: mt };
    }
    if (!la.length) {
      var z0 = zerlege(false);
      var jGanz = lits.some(function (l) { return l.json && trefferIn(l, T).length; });   // der ganze Text steht in den Daten: das geht vor Teilen
      if (!z0.teile.length && !jGanz) { var z1 = zerlege(true); if (z1.teile.length) z0 = z1; }
      if (jGanz && z0.teile.length) { z0 = { teile: [], mehrfach: 0 }; }   // nacht-ls107b: der ganze Text steht in den Daten: ein zufälliges festes Stück darin (z. B. «nicht») geht nicht vor
      teile = z0.teile; mehrfachTeil = z0.mehrfach;
    }
    /* nacht-ls107b: Wortlaut = Ende eines Vorlagen-Stücks + berechneter Wert (z. B. «LS » + ${D.meta.ls}): das Stück davor ist der änderbare Teil, der Wert bleibt berechnet */
    if (!la.length && !teile.length) {
      var rd = [];
      lits.forEach(function (l) {
        if (!l.teil || l.json) return;
        var tail = /([^<>]*)$/.exec(l.wert)[1];
        if (tail.trim().length >= 2 && T.length > tail.length && T.indexOf(tail) === 0 && l.wert.length >= tail.length) rd.push({ l: l, tail: tail });
      });
      if (rd.length > 1) rdMehr = rd.map(function (x) { return { segs: [{ s: 0, e: x.tail.length, lit: x.l.i, off: x.l.wert.length - x.tail.length, wert: x.l.wert }], zeile: zeileAn(a, x.l.s), auszug: auszugVon(x.l.wert, x.l.wert.length - x.tail.length), daten: false }; });   // nacht-ls107b: mehr als ein Vorlagenstück passt: wählen lassen
      if (rd.length === 1) teile = [{ s: 0, e: rd[0].tail.length, lit: rd[0].l.i, off: rd[0].l.wert.length - rd[0].tail.length, wert: rd[0].l.wert }];
    }
    var kEin = k.length === 1 ? k[0] : null;
    /* nacht-artb: eine einzige Zeichenkette im Skript geht vor (vorher «mehrdeutig», wenn der Wortlaut auch einmal im Körper stand). Ist die Wahl falsch,
       zeigt die Ansicht nach dem Neuladen den neuen Text nicht, und 35d nimmt die Änderung zurück. */
    if (kZiel && T.trim().length < MIN_TEIL) return { art: 'k', g: kZiel.g, off: kZiel.off, ziel: true };   // kurze Wortlaute (Nummern): das Ziel des Links ist sicherer als eine Zeichenkette
    if (la.length === 1 && laVor.length === 1) return { art: 'l', segs: la[0].segs || [{ s: 0, e: T.length, lit: la[0].lit.i, off: la[0].off, wert: la[0].lit.wert }], html: /<[a-zA-Z\/!][^>]*>/.test(la[0].lit.wert) };
    if (kZiel) return { art: 'k', g: kZiel.g, off: kZiel.off, ziel: true };
    if (laVor.length > 1) return mehrfachX(a, stellenAus(a, laVor, T, la), 'im Skript der Datei');
    var vv = versuch(a, T, laAlle, la, k, kZiel);   // mac-modell-skript: Text nur im Attribut oder zusammengesetzt (mehrere Stellen fragt der Dialog oben): nicht raten, im Werkzeug per Neuladen prüfen
    if (vv) return vv;
    if (kEin) return { art: 'k', g: kEin.g, off: kEin.off };
    var dv = vorlageDaten(a, T) || zeitDaten(a, T, hinweis);   // nacht-timer: Text aus einer Vorlage mit Werten aus den Daten, Zeit aus «Minuten × 60»
    if (dv) return dv;
    if (rdMehr && !teile.length) return mehrfachX(a, rdMehr, 'im Skript der Datei');
    if (teile.length) return { art: 'l', segs: teile, html: false, zusammengesetzt: true };
    if (!la.length && !k.length) {   // nacht-skriptfett: Text aus den Daten der Datei (JSON): genau eine Zeichenkette dort
      var jh = [];
      lits.forEach(function (l) { if (l.json) trefferIn(l, T).forEach(function (h) { jh.push(h); }); });
      if (jh.length > 1) { var jg = jh.filter(function (x) { return x.segs || x.lit.wert === T || /<[a-zA-Z\/!][^>]*>/.test(x.lit.wert); }); if (jg.length >= 1 && jg.length < jh.length) jh = jg; }   // nacht-ls107b: ganze Zeichenkette geht vor Teiltreffern
      var jh0 = jh.slice(), jn = null;
      if (jh.length > 1 && hinweis.nachbar) { jn = jh.filter(function (x) { return nachbarnPassen(x, hinweis.nachbar, a); }); if (jn.length >= 1) jh = jn; }
      if (jh0.length > 1) return mehrfachX(a, stellenAus(a, jh0, T, jn && jn.length ? jn : null), 'in den Daten der Datei');
      if (jh.length === 1) return { art: 'l', segs: jh[0].segs || [{ s: 0, e: T.length, lit: jh[0].lit.i, off: jh[0].off, wert: jh[0].lit.wert }], html: /<[a-zA-Z\/!][^>]*>/.test(jh[0].lit.wert), json: true };
      if (jh.length > 1) return mehrfachX(a, stellenAus(a, jh, T), 'in den Daten der Datei');
    }
    if (k.length > 1) { var kal = LW.hoQuelle.alleTexte(a); return { art: 'x', grund: 'mehrfach', anzahl: k.length, satz: 'Dieser Text ist eine Kopie und steht ' + mal(k.length) + ' im Körper der Datei' + zeilenText(k.map(function (x) { return kal[x.g] && kal[x.g].s != null ? zeileAn(a, kal[x.g].s) : 0; })) + '. Das Werkzeug kann nicht sagen, welche Stelle der Ursprung ist, und ändert nichts.' }; }
    if (mehrfachTeil) return { art: 'x', grund: 'mehrfach', anzahl: mehrfachTeil, stellen: mehrfachSt.length > 1 ? mehrfachSt : undefined, satz: 'Ein Teil dieses Textes steht ' + mal(mehrfachTeil) + ' im Skript der Datei' + zeilenText(mehrfachZeilen) + '. Das Werkzeug kann nicht sagen, welche Stelle gemeint ist, und ändert nichts.' };
    /* nacht-ls107b: kurzer Wortlaut, den das Skript mit einem Ausdruck am Textanfang aus einem Text der Datei schneidet (lsNr aus <h1>: /^\s*LS\s*(\d+\.\d+)/, angezeigt «LS » + Nummer): Anfang genau eines Textes der Datei,
       dessen Element das Skript liest (Tag-Name steht im Skript) und das den Anfangsausdruck mit dem ersten Wort des Wortlauts hat. Gilt als Kopie davon; die Änderung dort erscheint im berechneten Text. */
    if (!lang && !k.length && T.trim().length >= 3) {
      var w1 = T.trim().split(/\s+/)[0], sks = skripte(a).filter(function (sc) { return sc.art === 'js'; });
      var beleg = sks.some(function (sc) { return new RegExp('/\\^[^/\\n]*' + esc(w1)).test(sc.text); });
      if (beleg) {
        var kc = pool.filter(function (t) { var el = a.el[t.q - 1]; return t.wert.indexOf(T) === 0 && !/[0-9A-Za-zÀ-ÿ]/.test(t.wert.charAt(T.length) || ' ') && el && /^h[1-6]$/.test(el.tagName) && sks.some(function (sc) { return new RegExp('\\b' + el.tagName + '\\b').test(sc.text); }); });
        if (kc.length === 1) return { art: 'k', g: kc[0].g, off: 0 };
      }
    }
    var at = 0;
    a.el.forEach(function (n) { (n.attrs || []).forEach(function (x) { if (x.value.indexOf(T) >= 0) at++; }); });
    if (at) return { art: 'x', grund: 'attribut', satz: 'Dieser Text stammt vermutlich aus einem Attribut der Datei. Das Werkzeug ändert ihn dort nicht; nimm das Code-Feld.' };
    return { art: 'x', grund: 'berechnet', satz: 'Dieser Text wird berechnet. Er steht so weder im Körper noch im Skript der Datei und lässt sich hier nicht ändern.' };
  }
  E.klassifiziere = function (a, werte, hinweis) {
    return (Array.isArray(werte) ? werte : []).map(function (T, k) {
      var h = hinweis;
      if (hinweis && Array.isArray(hinweis.nachbarn)) { h = Object.assign({}, hinweis); h.nachbar = hinweis.nachbarn[k] || null; }
      if (hinweis && Array.isArray(hinweis.elternN) && hinweis.elternN[k]) { if (h === hinweis) h = Object.assign({}, hinweis); h.eltern = hinweis.elternN[k]; }   // nacht-ls107b: Elternelement des jeweiligen Knotens   // nacht-artb: Nachbartexte je Knoten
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

  /* ---------- nacht-skriptfett: reiner Text im Skript auf HTML umstellen, nur an dieser Stelle ----------
     Steht ein Text im Skript als reiner Text (h("p", {}, "Text"), el.textContent = "Text", Vorlage als Kindtext), setzt die Datei ihn ohne HTML ein. Soll ein Wort dort fett werden,
     stellt das Werkzeug genau diese eine Stelle um und sonst nichts:
       textContent / innerText = "…"  ->  innerHTML = "…<b>Wort</b>…"
       Kindtext eines Aufrufs (h(tag, attrs, "…"), append, prepend, before, after)  ->  Object.assign(document.createElement("template"),{innerHTML:"…<b>Wort</b>…"}).content
         (ein Dokumentfragment: h() und append() nehmen Knoten wie Text; der übrige Text steht maskiert, & < > als Verweise)
       Vorlage mit ${…}: gleich, jeder Ausdruck wird dabei maskiert (String(…).replace(/[&<>]/g, …)), damit ein berechneter Wert nicht als HTML gelesen wird.
     Alle anderen Stellen des Skripts bleiben Byte für Byte gleich. Ob die Stelle eine solche ist, entscheidet E.stelle aus dem Quelltext um die Zeichenkette. */
  var KIND_AUFRUF = { h: 2, append: 0, prepend: 0, before: 0, after: 0, replaceChildren: 0, appendChild: -1 };
  /* Eine Hilfsfunktion des Skripts (function name(a, b, c) { … }), die ihr Argument Nr. arg unverändert als Kindtext an h(…) oder append(…) weitergibt (der Parameter kommt im Rumpf genau einmal vor,
     als ganzes Kind-Argument): ein Text, der ihr übergeben wird, wird dort als Kindtext eingesetzt, ein Fragment geht also ebenso durch. */
  function rumpfNach(src, i) {   // i zeigt auf «{»; gibt den Rumpf ohne Klammern zurück oder null
    var tief = 0, n = Math.min(src.length, i + 3000), q = '';
    for (var j = i; j < n; j++) {
      var c = src.charAt(j);
      if (q) { if (c === '\\') j++; else if (c === q) q = ''; continue; }
      if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (c === '{') tief++; else if (c === '}' && --tief === 0) return src.slice(i + 1, j);
    }
    return null;
  }
  var cacheW = Object.create(null);
  E.leitetWeiter = function (src, name, arg) {
    var key = name + ':' + arg + ':' + src.length;
    if (key in cacheW) return cacheW[key];
    var erg = false, m = new RegExp('function\\s+' + name.replace(/[^\w$]/g, '') + '\\s*\\(([^)]*)\\)\\s*\\{').exec(src);
    if (m && name === name.replace(/[^\w$]/g, '')) {
      var ps = m[1].split(',').map(function (x) { return x.trim(); }), p = ps[arg];
      if (p && /^[A-Za-z_$][\w$]*$/.test(p)) {
        var body = rumpfNach(src, m.index + m[0].length - 1);
        if (body !== null && (body.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""').match(new RegExp('\\b' + p.replace(/\$/g, '\\$') + '\\b', 'g')) || []).length === 1) {   // Vorkommen ausserhalb von Zeichenketten
          erg = new RegExp('\\bh\\(\\s*(?:"[^"]*"|\'[^\']*\')\\s*,\\s*(?:\\{[^{}]*\\}|null)\\s*,\\s*(?:[^(),]*,\\s*)*' + p.replace(/\$/g, '\\$') + '\\s*[,)]').test(body);
        }
      }
    }
    return (cacheW[key] = erg);
  };
  E.stelle = function (src, l) {
    var teil = !!(l.teil && l.vl), von = teil ? l.vl.s : l.s, bis = teil ? l.vl.e : l.e, vor = src.slice(Math.max(0, von - 60), von), nach = src.slice(bis, bis + 24), m;
    m = /(textContent|innerText)(\s*=\s*)$/.exec(vor);
    if (m && /^\s*(?:[;,)}\]]|$)/.test(nach) && !/^\s*[+?.\[(|&]/.test(nach)) return { art: 'inhalt', von: von, bis: bis, wort0: von - m[0].length, wort1: von - m[2].length, vl: teil ? l.vl : null };
    var c = l.ctx;
    if (c && c.ganz && c.aufruf && Object.prototype.hasOwnProperty.call(KIND_AUFRUF, c.aufruf) && c.arg >= KIND_AUFRUF[c.aufruf] && KIND_AUFRUF[c.aufruf] >= 0) return { art: 'kind', von: von, bis: bis, vl: teil ? l.vl : null, aufruf: c.aufruf };
    if (c && c.ganz && c.aufruf && !Object.prototype.hasOwnProperty.call(KIND_AUFRUF, c.aufruf) && !l.json && E.leitetWeiter(src, c.aufruf, c.arg)) return { art: 'kind', von: von, bis: bis, vl: teil ? l.vl : null, aufruf: c.aufruf, via: true };   // Hilfsfunktion, die den Text als Kindtext weitergibt (z. B. knopf(text, …))
    if (l.vk && !l.json && !l.teil) {   // nacht-ls107b: Verkettung «"Text" + Ausdruck + "Text"» als ganzes Kind-Argument von h(…) oder append(…): der ganze Ausdruck wird ein HTML-Fragment (Ausdrücke maskiert)
      var vv = l.vk, vor2 = src.slice(Math.max(0, vv.s - 120), vv.s), nach2 = src.slice(vv.e, vv.e + 8);
      if ((/\bh\(\s*(?:"[^"]*"|'[^']*')\s*,\s*(?:\{[^{}]*\}|null)\s*,\s*(?:[^(),]*,\s*)*$/.test(vor2) || /\.(?:append|prepend|before|after|replaceChildren)\(\s*(?:[^(),]*,\s*)*$/.test(vor2)) && /^\s*[,)]/.test(nach2)) return { art: 'kind', von: vv.s, bis: vv.e, vl: null, vk: vv, aufruf: 'h' };
    }
    return { art: null, grund: l.json ? 'daten' : c && c.aufruf ? 'aufruf' : /[+]\s*$/.test(vor) || /^\s*\+/.test(nach) ? 'verkettung' : /\?\s*$/.test(vor) || (/:\s*$/.test(vor) && !(c && c.rahmen === '{')) ? 'bedingung' : /(?:=|:)\s*$/.test(vor) || (c && (c.rahmen === '[' || c.rahmen === '{')) ? 'wert' : 'unbekannt', aufruf: c && c.aufruf || '' };
  };
  var STELLE_SATZ = {
    verkettung: 'Dieser Text wird im Skript mit einem anderen Ausdruck zusammengesetzt (+).',
    bedingung: 'Dieser Text steht im Skript in einer Bedingung (? :) und wird erst später eingesetzt.',
    wert: 'Dieser Text wird im Skript zuerst in einer Variablen, einem Objekt oder einer Liste abgelegt und erst später eingesetzt.',
    aufruf: 'Dieser Text geht im Skript an eine Hilfsfunktion, die ihn weitergibt.',
    daten: 'Dieser Text steht in den Daten der Datei (JSON) und wird vom Skript je nach Stelle ganz unterschiedlich eingesetzt, als Text oder als HTML.',
    unbekannt: 'Der Text steht im Skript an einer Stelle, deren Ausgabe das Werkzeug nicht sicher erkennt.'
  };
  function entInvis(t) { return t.replace(/[­  -‏  ⁠﻿]/g, function (c) { return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4); }); }
  function maskRoh(roh) {   // Rohtext aus dem Skript für HTML maskieren; null, wenn ein Escape ein &, < oder > verstecken könnte
    if (/\\(?:u00(?:26|3[ce])|x(?:26|3[ce])|u\{0*(?:26|3[ce])\})/i.test(roh)) return null;
    return roh.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var AUSDR_MASK = '.replace(/[&<>]/g,c=>"&#"+c.charCodeAt(0)+";")';

  /* nacht-ls107b: Text, der im Skript zuerst abgelegt wird (Variable «text = "…"», Feld «text» im JSON-Block) und erst später eingesetzt: das Werkzeug stellt die Stellen, an denen er eingesetzt wird, auf HTML um
     (Kind-Argument von h(…) oder append(…) wird ein Fragment mit innerHTML) und schreibt die Marken in die Zeichenkette. Das geht nur, wenn sich die Anzeige sonst nicht ändert: jede Verwendung ist ein ganzes Kind-Argument,
     jede Zuweisung eine einfache Zeichenkette ohne &, < und >. Sonst ein Satz mit den Zeilen. -> { stellen: [{ s, e }] } | { fehler: 'erz', satz } */
  var KIND_VOR = /(?:\bh\(\s*(?:"[^"]*"|'[^']*')\s*,\s*(?:\{[^{}]*\}|null)\s*,\s*(?:[^(),]*,\s*)*|\.(?:append|prepend|before|after|replaceChildren)\(\s*(?:[^(),]*,\s*)*)$/;
  function ohneZK(t) { return t.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, function (m) { return new Array(m.length + 1).join(' '); }); }
  function zeileMit(a, abs) { return a.src.slice(0, abs).split('\n').length; }
  function nutzungen0(a, l) {
    var js = skripte(a).filter(function (sc) { return sc.art === 'js'; }), stellen = [], plain = [], bad = [], name, re, m;
    function pruefeStelle(sc, ohne, von, bis) {   // Ausdruck [von, bis) im Text des Skripts: ganzes Kind-Argument?
      var vor = sc.text.slice(Math.max(0, von - 160), von), nach = sc.text.slice(bis, bis + 6);
      if (KIND_VOR.test(vor) && /^\s*[,)]/.test(nach)) stellen.push({ s: sc.s + von, e: sc.s + bis });
      else if (/^\s*(?:[+\-*\/%&|^]|\?\?|\|\||&&|<<|>>>?)?=(?![=>])/.test(sc.text.slice(bis, bis + 6))) bad.push(zeileMit(a, sc.s + von));
      else plain.push({ s: sc.s + von, e: sc.s + bis });   // andere Verwendung (document.title, Vergleich, Attribut): behält den reinen Text, die Marken werden dort entfernt
    }
    function zeilen(z) { var u = []; z.forEach(function (x) { if (u.indexOf(x) < 0) u.push(x); }); return (u.length === 1 ? ' (Zeile ' : ' (Zeilen ') + u.slice(0, 8).join(', ') + (u.length > 8 ? ' …' : '') + ')'; }
    if (l.json) {
      var e0 = l.d; if (!e0 || !e0.key) return { fehler: 'erz', satz: 'Der Wert in den Daten hat keinen Feldnamen, über den das Werkzeug seine Verwendungen finden kann.' };
      name = e0.key;
      if (E.daten(a).some(function (e) { return e.key === name && e.art === 'text' && /[&<>]/.test(e.wert); })) return { fehler: 'erz', satz: 'Ein Wert des Feldes «' + name + '» in den Daten enthält &, < oder >. Das Werkzeug stellt die Anzeige nicht auf HTML um, weil sich dieser Wert ändern würde.' };
      js.forEach(function (sc) {
        var ohne = ohneZK(sc.text); re = new RegExp('((?:[A-Za-z_$][\\w$]*(?:\\s*\\[[^\\]\\n]*\\])*\\s*\\.\\s*)+)' + esc(name) + '\\b', 'g');
        while ((m = re.exec(ohne))) pruefeStelle(sc, ohne, m.index, m.index + m[0].length);
        var re2 = new RegExp('\\[\\s*["\']' + esc(name) + '["\']\\s*\\]', 'g'); while ((m = re2.exec(sc.text))) bad.push(zeileMit(a, sc.s + m.index));
      });
    } else {
      var sc0 = js.filter(function (sc) { return l.s >= sc.s && l.s < sc.s + sc.text.length; })[0]; if (!sc0) return { fehler: 'skript' };
      var ZKR = '(?:"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\')', vorL = sc0.text.slice(Math.max(0, l.s - sc0.s - 400), l.s - sc0.s),
        ml = new RegExp('([A-Za-z_$][\\w$]*)\\s*=\\s*\\[\\s*(?:' + ZKR + '\\s*,\\s*)*$').exec(vorL);
      if (ml) {   // Text als Element einer Liste: die Verwendungen sind der Laufparameter von name.forEach/map(p => …) oder for (… of name)
        var lname = ml[1], lend = sc0.text.indexOf(']', l.s - sc0.s), zweite = [], mm;
        var elemRe = new RegExp(ZKR, 'g'), arrAll = sc0.text.slice(l.s - sc0.s - vorL.length + ml.index, lend + 1), ez;
        while ((ez = elemRe.exec(arrAll.slice(arrAll.indexOf('[') + 1)))) if (/[&<>]/.test(ez[0]) || /\$\{/.test(ez[0])) return { fehler: 'erz', satz: 'Ein Eintrag der Liste «' + lname + '» enthält &, < oder >. Das Werkzeug stellt die Anzeige nicht auf HTML um, weil sich dieser Eintrag ändern würde.' };
        var ohneL = ohneZK(sc0.text), reL = new RegExp('(?<![\\w$.])' + esc(lname) + '(?![\\w$])', 'g'), nutzL = 0;
        while ((mm = reL.exec(ohneL))) {
          var pL = mm.index, vL = sc0.text.slice(Math.max(0, pL - 40), pL), nL = sc0.text.slice(pL + lname.length, pL + lname.length + 80), par = null, rumpf0 = null;
          if (pL === l.s - sc0.s - vorL.length + ml.index) continue;   // die Deklaration
          var mf = /^\s*\.\s*(?:forEach|map)\(\s*(?:\(\s*([A-Za-z_$][\w$]*)[^)]*\)|([A-Za-z_$][\w$]*))\s*=>\s*/.exec(nL), mo = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s+of\s*$/.exec(vL);
          if (mf) { par = mf[1] || mf[2]; var st0 = pL + lname.length + mf[0].length; rumpf0 = /^\{/.test(sc0.text.slice(st0)) ? { von: st0 + 1, text: rumpfNach(sc0.text, st0) } : { von: st0, text: sc0.text.slice(st0).split(/\)\s*;?\s*(?:\n|$)/)[0] }; }
          else if (mo) { par = mo[1]; var br = sc0.text.indexOf('{', pL); if (br < 0) { zweite.push(zeileMit(a, sc0.s + pL)); continue; } rumpf0 = { von: br + 1, text: rumpfNach(sc0.text, br) }; }
          if (par === null || !rumpf0 || rumpf0.text === null) { zweite.push(zeileMit(a, sc0.s + pL)); continue; }
          nutzL++;
          var reP = new RegExp('(?<![\\w$.])' + esc(par) + '(?![\\w$])', 'g'), oR = ohneZK(rumpf0.text), mp;
          while ((mp = reP.exec(oR))) pruefeStelle(sc0, null, rumpf0.von + mp.index, rumpf0.von + mp.index + par.length);
        }
        if (zweite.length) bad.push.apply(bad, zweite);
        if (!nutzL && !bad.length) return { fehler: 'erz', satz: 'Das Werkzeug fand im Skript keine Stelle, an der die Liste «' + lname + '» durchlaufen wird. Es ändert nichts.' };
        if (bad.length) return { fehler: 'erz', satz: 'Die Liste «' + lname + '» wird im Skript an Stellen gebraucht, die das Werkzeug nicht auf HTML umstellen kann' + zeilen(bad) + '. Das Werkzeug ändert nichts.' };
        return { stellen: stellen, plain: plain };
      }
      var vor0 = sc0.text.slice(Math.max(0, l.s - sc0.s - 60), l.s - sc0.s), mv = /([A-Za-z_$][\w$]*)\s*=\s*$/.exec(vor0);
      if (!mv || /[=!<>]=?\s*$/.test(vor0.slice(0, vor0.length - mv[0].length + mv[1].length))) return { fehler: 'erz', satz: 'Der Text steht im Skript nicht in einer Zuweisung «name = "…"». Das Werkzeug findet seine Verwendungen nicht.' };
      name = mv[1];
      var von0 = 0, bis0 = sc0.text.length, fr = /function\s*[\w$]*\s*\([^)]*\)\s*\{/g, fm;   // die umgebende Funktion, sonst das ganze Skript
      while ((fm = fr.exec(sc0.text))) { var rb = rumpfNach(sc0.text, fm.index + fm[0].length - 1); if (rb !== null && fm.index + fm[0].length - 1 < l.s - sc0.s && fm.index + fm[0].length + rb.length >= l.s - sc0.s) { von0 = fm.index; bis0 = fm.index + fm[0].length + rb.length + 1; } }
      var scope = sc0.text.slice(von0, bis0), ohne0 = ohneZK(scope);
      if (new RegExp('\\$\\{[^}]*\\b' + esc(name) + '\\b').test(scope)) return { fehler: 'erz', satz: 'Die Variable «' + name + '» steht im Skript auch in einer Vorlage ${…}. Das Werkzeug stellt die Anzeige nicht auf HTML um.' };
      re = new RegExp('(?<![\\w$.])' + esc(name) + '(?![\\w$])', 'g');
      while ((m = re.exec(ohne0))) {
        var vb = von0 + m.index, ve = vb + name.length, vorX = sc0.text.slice(Math.max(0, vb - 160), vb), nachX = sc0.text.slice(ve, ve + 40);
        if (/\b(?:let|var|const)\s+(?:[A-Za-z_$][\w$]*(?:\s*=\s*[^,;]+)?\s*,\s*)*$/.test(vorX) && /^\s*[,;=]/.test(nachX)) { if (/^\s*=/.test(nachX) && !/^\s*==/.test(nachX)) { /* Zuweisung in der Deklaration: unten geprüft */ } else continue; }
        if (/^\s*=(?!=)/.test(nachX)) {   // Zuweisung: eine einfache Zeichenkette ohne &, <, > und ohne ${
          var rest = sc0.text.slice(ve).replace(/^\s*=\s*/, ''), zk = /^(?:"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)')\s*(?:[;,}]|\n|$)/.exec(rest), tz = /^`((?:[^`\\$]|\\.)*)`\s*(?:[;,}]|\n|$)/.exec(rest), wert = zk ? (zk[1] != null ? zk[1] : zk[2]) : tz ? tz[1] : null;
          if (wert === null || /[&<>]/.test(wert)) bad.push(zeileMit(a, sc0.s + vb)); continue;
        }
        pruefeStelle(sc0, ohne0, vb, ve);
      }
    }
    if (bad.length) return { fehler: 'erz', satz: 'Der Text wird im Skript an Stellen gebraucht, die das Werkzeug nicht auf HTML umstellen kann' + zeilen(bad) + ': eine Verwendung, die kein ganzes Kind-Argument von h(…) oder append(…) ist, oder eine Zuweisung, die nicht nur eine einfache Zeichenkette ohne &, < und > setzt. Es würden dort die Tags sichtbar oder sich die Anzeige ändern. Das Werkzeug ändert nichts.' };
    if (!stellen.length) return { fehler: 'erz', satz: 'Das Werkzeug fand im Skript keine Stelle, an der dieser Text sichtbar eingesetzt wird. Es ändert nichts.' };
    return { stellen: stellen, plain: plain };
  }
  E.nutzungen = function (a, l) {
    var r = nutzungen0(a, l);
    if (r.fehler === 'erz') r.satz = r.satz.replace(/\s*(?:Das Werkzeug|Es) (?:ändert nichts|lässt den Text, wie er ist)\.$/, '') + ' Das Werkzeug lässt den Text, wie er ist.';
    return r;
  };
  E.umstellenErz = function (a, liste, offen, zu) {
    var ls = E.literale(a), per = [], i, j, x, kl, hit, lit, l, sg, a0, b0, s1;
    for (i = 0; i < liste.length; i++) {
      x = liste[i]; kl = x.k;
      if (!kl || kl.art !== 'l' || !kl.segs || !kl.segs.length) return { fehler: 'skript' };
      hit = kl.segs.filter(function (g) { return g.s < x.o1 && g.e > x.o0; });
      if (!hit.length) return { fehler: 'skript' };
      lit = hit[0].lit;
      if (hit.some(function (g) { return g.lit !== lit; }) || (kl.zusammengesetzt && hit.length > 1)) return { fehler: 'erz', satz: 'Dieser Text ist im Skript aus mehreren Stücken zusammengesetzt, und die Markierung geht über mehrere Stücke. Das Werkzeug setzt hier keine Hülle ein.' };
      l = ls[lit]; if (!l) return { fehler: 'skript' };
      if (/&[#a-zA-Z]/.test(l.wert) && dekodiere(l.wert).ent) return { fehler: 'erz', satz: 'Dieser Text enthält Zeichenverweise (&…;) und steht im Skript als reiner Text. Das Werkzeug stellt ihn nicht um.' };
      sg = hit[0]; a0 = sg.off + (Math.max(x.o0, sg.s) - sg.s); b0 = sg.off + (Math.min(x.o1, sg.e) - sg.s);
      if (b0 <= a0 || b0 > l.wert.length) return { fehler: 'aufbau' };
      per.push({ l: l, a: a0, b: b0 });
    }
    /* je Stelle (Zeichenkette oder ganze Vorlage) eine Umstellung */
    var gruppen = [], seen = Object.create(null), nutzF = null;
    per.forEach(function (p) {
      var st = E.stelle(a.src, p.l), key = st.art ? st.von + ':' + st.bis : 'x' + p.l.i;
      if (!st.art && (st.grund === 'wert' || st.grund === 'daten') && !nutzF) {   // nacht-ls107b: abgelegter Text (Variable, Daten): die Verwendungen auf HTML umstellen
        var nz = E.nutzungen(a, p.l);
        if (nz.fehler) nutzF = nz;
        else { key = 'n' + p.l.i; if (!seen[key]) { seen[key] = { st: { art: 'nutz', von: p.l.s, bis: p.l.e, nutz: nz.stellen, plain: nz.plain }, marks: [], lits: [] }; gruppen.push(seen[key]); } seen[key].marks.push({ r0: p.l.rs[p.a], r1: p.l.re[p.b - 1], l: p.l, a: p.a, b: p.b }); return; }
      }
      if (!st.art) return gruppen.push({ st: st, p: p, fehler: true });
      if (!seen[key]) { seen[key] = { st: st, marks: [], lits: [] }; gruppen.push(seen[key]); }
      seen[key].marks.push({ r0: p.l.rs[p.a], r1: p.l.re[p.b - 1], l: p.l, a: p.a, b: p.b });
    });
    if (nutzF) return nutzF;
    for (i = 0; i < gruppen.length; i++) if (gruppen[i].fehler) return { fehler: 'erz', satz: 'Dieser Text steht im Skript als reiner Text. ' + (STELLE_SATZ[gruppen[i].st.grund] || STELLE_SATZ.unbekannt) + ' Das Werkzeug kann die Ausgabe nicht an genau dieser Stelle auf HTML umstellen und lässt den Text, wie er ist.' };
    var edits = [];
    for (i = 0; i < gruppen.length; i++) {
      var G = gruppen[i], st = G.st, marks = G.marks.sort(function (p, q) { return p.r0 - q.r0; }), neu, quote = G.marks[0].l.quote, roh0, teile;
      for (j = 1; j < marks.length; j++) if (marks[j].r0 < marks[j - 1].r1) return { fehler: 'aufbau' };
      function baue(g0, g1) {   // Rohtext von g0 bis g1 mit den Marken darin, maskiert; null bei Unsicherem
        var out = '', pos = g0, k, mk, t;
        for (k = 0; k < marks.length; k++) {
          mk = marks[k]; if (mk.r0 < g0 || mk.r1 > g1) continue;
          t = maskRoh(a.src.slice(pos, mk.r0)); if (t === null) return null; out += t;
          t = maskRoh(a.src.slice(mk.r0, mk.r1)); if (t === null) return null;
          out += jsText(offen, quote, false) + t + jsText(zu, quote, false); pos = mk.r1;
        }
        t = maskRoh(a.src.slice(pos, g1)); if (t === null) return null;
        return out + t;
      }
      if (st.vk) {   // nacht-ls107b: Verkettung: feste Stücke (mit den Marken) und Ausdrücke (maskiert) bleiben durch + verbunden
        var qs0 = Object.create(null), pieces = [];
        st.vk.teile.forEach(function (tt) { if (tt.t === 'f' && tt.lit) qs0[tt.lit.quote] = 1; });
        if (Object.keys(qs0).length !== 1) return { fehler: 'erz', satz: 'Dieser Text wird aus Stücken mit verschiedenen Anführungszeichen zusammengesetzt. Das Werkzeug stellt ihn nicht um.' };
        for (j = 0; j < st.vk.teile.length; j++) {
          var tv = st.vk.teile[j];
          if (tv.t === 'e') { pieces.push('String((' + tv.src + '))' + AUSDR_MASK); continue; }
          if (!tv.lit) return { fehler: 'aufbau' };
          var hatMarke = marks.some(function (mk) { return mk.l === tv.lit; });
          if (!hatMarke && /[&<>]/.test(tv.lit.wert)) return { fehler: 'erz', satz: 'Ein Stück dieses Textes enthält &, < oder >. Das Werkzeug stellt ihn nicht auf HTML um, weil sich die Anzeige dieses Stücks ändern würde.' };
          var tvs = baue(tv.lit.s + 1, tv.lit.e - 1); if (tvs === null) return { fehler: 'erz', satz: 'Der Text enthält Escape-Folgen, die ein &, < oder > verstecken. Das Werkzeug stellt ihn nicht um.' };
          pieces.push(quote + tvs + quote);
        }
        neu = pieces.join(' + ');
      } else if (st.vl) {
        var vl = st.vl, cur = vl.s + 1, w = '`', t2;
        for (j = 0; j < vl.ausdr.length; j++) {
          t2 = baue(cur, vl.ausdr[j][0] - 2); if (t2 === null) return { fehler: 'erz', satz: 'Der Text enthält Escape-Folgen, die ein &, < oder > verstecken. Das Werkzeug stellt ihn nicht um.' };
          w += t2 + '${String((' + a.src.slice(vl.ausdr[j][0], vl.ausdr[j][1]) + '))' + AUSDR_MASK + '}'; cur = vl.ausdr[j][1] + 1;
        }
        t2 = baue(cur, vl.e - 1); if (t2 === null) return { fehler: 'erz', satz: 'Der Text enthält Escape-Folgen, die ein &, < oder > verstecken. Das Werkzeug stellt ihn nicht um.' };
        neu = w + t2 + '`';
      } else {
        roh0 = baue(st.von + 1, st.bis - 1); if (roh0 === null) return { fehler: 'erz', satz: 'Der Text enthält Escape-Folgen, die ein &, < oder > verstecken. Das Werkzeug stellt ihn nicht um.' };
        neu = quote + roh0 + quote;
      }
      if (st.art === 'nutz') {   // nacht-ls107b: die Zeichenkette bekommt die Marken, jede Verwendung wird ein HTML-Fragment
        roh0 = baue(st.von + 1, st.bis - 1); if (roh0 === null) return { fehler: 'erz', satz: 'Der Text enthält Escape-Folgen, die ein &, < oder > verstecken. Das Werkzeug stellt ihn nicht um.' };
        edits.push({ von: st.von, bis: st.bis, ins: quote + roh0 + quote, st: st });
        (st.plain || []).forEach(function (sx) { if (!edits.some(function (e0) { return e0.von === sx.s && e0.bis === sx.e; })) edits.push({ von: sx.s, bis: sx.e, ins: 'String(' + a.src.slice(sx.s, sx.e) + ').replace(/<[^>]*>/g,"")', st: st }); });
        st.nutz.forEach(function (sx) { if (!edits.some(function (e0) { return e0.von === sx.s && e0.bis === sx.e; })) edits.push({ von: sx.s, bis: sx.e, ins: 'Object.assign(document.createElement("template"),{innerHTML:String(' + a.src.slice(sx.s, sx.e) + ')}).content', st: st }); });
      } else if (st.art === 'inhalt') {
        edits.push({ von: st.wort0, bis: st.wort1, ins: 'innerHTML', st: st });   // textContent -> innerHTML (der Teil « = » bleibt)
        edits.push({ von: st.von, bis: st.bis, ins: neu, st: st });
      } else edits.push({ von: st.von, bis: st.bis, ins: 'Object.assign(document.createElement("template"),{innerHTML:' + neu + '}).content', st: st });
    }
    edits.sort(function (p, q) { return q.von - p.von; });
    var src = a.src;
    edits.forEach(function (e) { src = src.slice(0, e.von) + e.ins + src.slice(e.bis); });
    /* Gegenprobe: das Skript liest sich wieder; der Text ohne Tags ist der alte Text, an der Stelle steht <b> nur um die Wörter */
    var l2 = E.literale(LW.hoQuelle.analysiere(src));
    var zaehl = Object.create(null), geaendert = [];
    gruppen.forEach(function (g) { g.marks.forEach(function (mk) { if (geaendert.indexOf(mk.l.i) < 0) geaendert.push(mk.l.i); }); });
    l2.forEach(function (x) { zaehl[x.wert] = (zaehl[x.wert] || 0) + 1; });
    for (i = 0; i < ls.length; i++) { if (geaendert.indexOf(i) >= 0) continue; if (!zaehl[ls[i].wert]) return { fehler: 'aufbau' }; zaehl[ls[i].wert]--; }   // jede andere Zeichenkette des Skripts gibt es unverändert noch
    var wertL2 = l2.map(function (x) { return x.wert; });
    for (i = 0; i < gruppen.length; i++) {
      var lits = [];
      gruppen[i].marks.forEach(function (mk) { if (lits.indexOf(mk.l) < 0) lits.push(mk.l); });
      for (j = 0; j < lits.length; j++) {
        var lw = lits[j].wert, ex = '', pz = 0;
        gruppen[i].marks.filter(function (mk) { return mk.l === lits[j]; }).forEach(function (mk) { ex += htmlText(lw.slice(pz, mk.a)) + offen + htmlText(lw.slice(mk.a, mk.b)) + zu; pz = mk.b; });
        ex += htmlText(lw.slice(pz));
        if (wertL2.indexOf(ex) < 0) return { fehler: 'aufbau' };
      }
    }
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
      if (opt.ersatz != null) {   // nacht-ls107b: Zeichen einsetzen (Sonderzeichen): an der Stelle (o0 = o1) oder anstelle der Markierung; kein Tag, kein &, kein <
        von = decZuRoh(d, D0 + x.o0, true); if (von < 0 && x.o0 > 0) von = decZuRoh(d, D0 + x.o0, false);
        bis = x.o1 > x.o0 ? decZuRoh(d, D0 + x.o1, false) : von;
        if (von < 0 || bis < von) return { fehler: 'aufbau' };
        if (bis > von && (x.text != null && dekodiere(l.wert.slice(von, bis)).dec !== String(x.text).slice(x.o0, x.o1) || /[<>]/.test(l.wert.slice(von, bis)))) return { fehler: 'aufbau' };
        eint.push({ l: l, lit: lit, von: von, bis: bis });
        continue;
      }
      von = decZuRoh(d, D0 + x.o0, true); bis = decZuRoh(d, D0 + x.o1, false);
      if (von < 0 || bis <= von) return { fehler: 'aufbau' };
      if (x.text != null && dekodiere(l.wert.slice(von, bis)).dec !== String(x.text).slice(x.o0, x.o1)) return { fehler: 'aufbau' };   // der Ausschnitt muss genau der markierte Text sein
      st = { l: l, lit: lit, von: von, bis: bis, exakt: null, innen: tagTiefe(l.wert, von, opt.namen || []) > 0 };
      VAR.forEach(function (v) { if (!st.exakt && l.wert.slice(von - v[0].length, von) === v[0] && l.wert.slice(bis, bis + v[1].length) === v[1]) st.exakt = v; });
      if (opt.nurWeg) {   // nacht-ls107b: nur entfernen (Format löschen): jede Hülle aus der Liste, die genau um den Text steht, auch verschachtelt, von innen nach aussen
        var x0 = von, x1 = bis, kette = [], gef = true;
        while (gef) {
          gef = false;
          for (var vi = 0; vi < VAR.length; vi++) { var vv = VAR[vi]; if (l.wert.slice(x0 - vv[0].length, x0) === vv[0] && l.wert.slice(x1, x1 + vv[1].length) === vv[1]) { kette.push({ v: vv, x0: x0 - vv[0].length, x1: x1 + vv[1].length }); x0 -= vv[0].length; x1 += vv[1].length; gef = true; break; } }
          if (!gef && opt.anker) {   // nacht-ls107b: das ganze <a …> … </a>, das den Text umgibt (auch bei Teilmarkierung oder Schreibmarke im Link), fällt weg; der Text bleibt
            var vor = l.wert.slice(0, x0), ra = /<a(?:\s[^<>]*)?>/gi, ma, letzt = null;
            while ((ma = ra.exec(vor))) letzt = ma;
            if (letzt && vor.slice(letzt.index).search(/<\/a\s*>/i) < 0) {
              var nach = l.wert.slice(x1), cm = /<\/a\s*>/i.exec(nach), nm = /<a[\s>]/i.exec(nach);
              if (cm && (!nm || nm.index > cm.index)) { kette.push({ v: [letzt[0], cm[0]], x0: letzt.index, x1: x1 + cm.index + cm[0].length }); x0 = letzt.index; x1 = x1 + cm.index + cm[0].length; gef = true; }
            }
          }
        }
        st.kette = kette;
      }
      eint.push(st);
    }
    if (opt.ersatz != null) {
      var edE = [];
      eint.forEach(function (e) { edE.push({ pos: jsStelle(e.l, e.von), del: jsStelle(e.l, e.bis) - jsStelle(e.l, e.von), ins: jsText(opt.ersatz, e.l.quote, false), art: 0, lit: e.lit, rohPos: e.von, rohDel: e.bis - e.von, rohIns: opt.ersatz }); });
      return edE.length ? E.wendeEdits(a, ls, edE) : a.src;
    }
    if (opt.nurWeg) {
      var edW = [];
      eint.forEach(function (e) {
        e.kette.forEach(function (k) {
          var innen0 = k.x0 + k.v[0].length, innen1 = k.x1 - k.v[1].length;
          edW.push({ pos: jsStelle(e.l, k.x0), del: jsStelle(e.l, innen0) - jsStelle(e.l, k.x0), ins: '', art: 0, lit: e.lit, rohPos: k.x0, rohDel: k.v[0].length, rohIns: '' });
          edW.push({ pos: jsStelle(e.l, innen1), del: jsStelle(e.l, k.x1) - jsStelle(e.l, innen1), ins: '', art: 1, lit: e.lit, rohPos: innen1, rohDel: k.v[1].length, rohIns: '' });
        });
      });
      if (!edW.length) return a.src;
      return E.wendeEdits(a, ls, edW);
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
    return E.wendeEdits(a, ls, edits);
  };
  /* nacht-ls107b: Link entfernen, wenn das Skript das <a> erst im Browser baut: h("a", {class:…, href:…}, "Text", …). Die Stelle im Skript, an der genau dieser Link entsteht, wird
     zu h("span", {class:…}, "Text", …): das href fällt aus den Eigenschaften, der Text bleibt, alles andere im Skript bleibt gleich. Gesucht wird der innerste Aufruf name("a", {…}, …),
     dessen Kindargumente (ab dem dritten) die Zeichenkette enthalten. Ergebnis: neue Quelle | { fehler: 'erz', satz } | null (kein solcher Aufruf). */
  function ueberspringe(src, i) {   // i steht auf einem Anführungszeichen: Index hinter der Zeichenkette (Vorlagen mit ${…} geschachtelt)
    var q = src.charAt(i), j = i + 1, c;
    while (j < src.length) {
      c = src.charAt(j);
      if (c === '\\') { j += 2; continue; }
      if (c === q) return j + 1;
      if (q === '`' && c === '$' && src.charAt(j + 1) === '{') { var t = 1; j += 2; while (j < src.length && t) { c = src.charAt(j); if (c === '"' || c === "'" || c === '`') { j = ueberspringe(src, j); continue; } if (c === '{') t++; else if (c === '}') t--; j++; } continue; }
      j++;
    }
    return src.length;
  }
  function aufrufArgs(src, op) {   // op steht auf «(»: [{s, e}] der Argumente auf oberster Ebene und Index von «)»
    var tief = 0, s0 = op + 1, args = [], j = op + 1, c;
    while (j < src.length) {
      c = src.charAt(j);
      if (c === '"' || c === "'" || c === '`') { j = ueberspringe(src, j); continue; }
      if (c === '/' && src.charAt(j + 1) === '/') { while (j < src.length && src.charAt(j) !== '\n') j++; continue; }
      if (c === '/' && src.charAt(j + 1) === '*') { var z = src.indexOf('*/', j + 2); j = z < 0 ? src.length : z + 2; continue; }
      if (c === '(' || c === '[' || c === '{') tief++;
      else if (c === ')' || c === ']' || c === '}') { if (tief === 0) { args.push({ s: s0, e: j }); return { args: args, zu: j }; } tief--; }
      else if (c === ',' && tief === 0) { args.push({ s: s0, e: j }); s0 = j + 1; }
      j++;
    }
    return null;
  }
  function eigenschaften(src, a0, a1) {   // Objekt-Literal {…} (src[a0..a1] ohne Klammern aussen): [{s, e, key}] der Eigenschaften auf oberster Ebene
    var tief = 0, s0 = a0, l = [], j = a0, c;
    function schluss(sx, ex) { var t = src.slice(sx, ex), m = /^\s*(?:(["'])([^"']+)\1|([A-Za-z_$][\w$-]*))\s*(?::|,|$)/.exec(t); l.push({ s: sx, e: ex, key: m ? (m[2] || m[3]) : null, roh: t }); }
    while (j < a1) {
      c = src.charAt(j);
      if (c === '"' || c === "'" || c === '`') { j = ueberspringe(src, j); continue; }
      if (c === '(' || c === '[' || c === '{') tief++; else if (c === ')' || c === ']' || c === '}') tief--;
      else if (c === ',' && tief === 0) { schluss(s0, j); s0 = j + 1; }
      j++;
    }
    if (src.slice(s0, a1).trim()) schluss(s0, a1);
    return l;
  }
  E.linkWegSkript = function (a, lit) {
    var ls = E.literale(a), l = ls[lit], src = a.src, re = /\b([A-Za-z_$][\w$]*)\(\s*(["'])a\2\s*,/g, m, best = null;
    if (!l) return null;
    while ((m = re.exec(src))) {
      var op = m.index + m[1].length, ar = aufrufArgs(src, op);
      if (!ar || ar.args.length < 3 || l.s < ar.args[2].s || l.e > ar.zu) continue;
      if (!best || op > best.op) best = { op: op, ar: ar, m: m };
    }
    if (!best) return null;
    var ar = best.ar, a0 = ar.args[0], a1 = ar.args[1], o = src.slice(a1.s, a1.e), lo = o.search(/\S/), ro = o.replace(/\s+$/, '').length;
    var keinHref = { fehler: 'erz', satz: 'Link entfernen: Das Skript baut dieses <a> mit seinen Eigenschaften aus einer Variablen oder per Programm (kein href:… im Aufruf). Das Werkzeug findet die Stelle, kann sie aber nicht ändern. Nur im Skript selbst entfernen.' };
    if (lo < 0 || o.charAt(lo) !== '{' || o.charAt(ro - 1) !== '}') return keinHref;
    var eg = eigenschaften(src, a1.s + lo + 1, a1.s + ro - 1), hi = -1, k;
    for (k = 0; k < eg.length; k++) { if (eg[k].key === 'href') hi = k; if (/^\s*\.\.\./.test(eg[k].roh)) return keinHref; }
    if (hi < 0) return keinHref;
    var von = eg[hi].s, bis = eg[hi].e;
    if (hi + 1 < eg.length) { bis += 1; if (hi === 0) while (/\s/.test(src.charAt(bis))) bis++; } else if (hi > 0) von = eg[hi - 1].e;   // das Komma des Nachbarn mitnehmen
    var anf = src.slice(a0.s, a0.e), qa = /["']/.exec(anf)[0], aw = a0.s + anf.indexOf(qa);
    var neu = src.slice(0, aw) + qa + 'span' + qa + src.slice(aw + 1 + 1 + 1, von) + src.slice(bis);   // "a" -> "span": von dem öffnenden bis hinter dem schliessenden Anführungszeichen
    return neu;
  };
  /* nacht-ls107b: Änderungen am JS-Text (pos/del/ins) und am entschlüsselten Wert (rohPos/rohDel/rohIns) von hinten nach vorn anwenden, danach Gegenprobe: jede Zeichenkette liest sich wieder wie geplant */
  E.jsStelleVon = jsStelle;
  E.jsTextVon = jsText;   // nacht-ls107b: Text als Quelltext einer Zeichenkette (für 35o)
  E.wendeEdits = function (a, ls, edits) {
    var i;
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
