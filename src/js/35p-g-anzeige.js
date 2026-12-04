/* == 35p-g-anzeige.js: Anzeige über dem Original (nacht-band-g, Block 16/17) ==
   Hilfslinien, Raster, Grundlinienraster, Lineal (mit Einzugsmarken), Absatzmarken, Wellenlinien der Rechtschreibung,
   Navigation und Auswahlbereich im Modus «Original bearbeiten».

   Grundsatz: Zeigen ändert die HTML nie (Download-sha bleibt). Gezeichnet wird IM Rahmen, in einer eigenen Ebene <lw-anzeige> mit
   geschlossenem Shadow-Root an <html> (nicht im body, kein Textknoten im Licht-DOM, @media print ausgeblendet). Die Brücke (35c) setzt das
   Zeichenskript (LW.hoBruecke.anzeigeRahmen) als drittes Argument ein und reicht Botschaften {art:'anzeige'} durch; Antworten aus dem Rahmen
   prüft LW.hoBruecke.pruefeAnzeige. Wellenlinien: CSS Custom Highlight im Rahmen (kein DOM), Stilblatt über adoptedStyleSheets.
   Ein/Aus (Hilfslinien zeigen/sperren, Raster, Am Raster ausrichten, Grundlinien, Lineal, Absatzmarken, Wellen) sind Ansicht des Geräts:
   LW.ablage.merke('ho-…'), nicht in der Datei.
   In der Datei (unsichtbare Marker, je ein Rückgängig-Schritt, nur wenn jemand sie setzt):
     data-lw-hilfslinien="x:20 y:35.5" an der Seite (section/div.page, ohne Seiten am body): x = senkrechte Linie mm von links, y = waagrechte mm von oben
     data-lw-raster="5"      an <html> (sonst body): Rasterabstand in mm (Vorgabe 10 steht nicht in der Datei)
     data-lw-grundlinie="14" an <html> (sonst body): Grundlinienabstand in pt (Vorgabe 12 steht nicht in der Datei)
     data-lw-name="…"        am Element (Auswahlbereich: Umbenennen); Auge = data-lw-ausgeblendet (+ Stilblock wie «Ebene ausblenden»)
   Reine Logik: LW.hoBand.anzeige (Test: material-bau/werkzeug/test-ho-anzeige.js). */
(function () {
  'use strict';
  var LW = window.LW;
  if (!LW || !LW.hoBand || !LW.hoBand.rein) return;
  var B = LW.hoBand, R = B.rein;
  function Q() { return LW.hoQuelle; }
  var A = B.anzeige = {};

  /* =====================================================================================
     Teil 1: reine Logik (Node-Test)
     ===================================================================================== */
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function mitTag(n) { return !!(n && n.sourceCodeLocation && n.sourceCodeLocation.startTag); }
  function klassen(n) { return String(attr(n, 'class') || '').split(/[\t\n\f\r ]+/).filter(Boolean); }
  function fehl(f) { return { fehler: f }; }
  function rund1(z) { return Math.round(z * 10) / 10; }
  function zahlText(z) { return String(rund1(z)); }
  A.MARKER = { hl: 'data-lw-hilfslinien', raster: 'data-lw-raster', grund: 'data-lw-grundlinie', name: 'data-lw-name', aus: 'data-lw-ausgeblendet' };
  A.RASTER = { vorgabe: 10, min: 2, max: 100 };
  A.GRUND = { vorgabe: 12, min: 4, max: 48 };
  A.HL_MAX = 3000;   // mm

  /* Seiten: section/div mit Klasse page (wie 35c messe); ohne Seiten der body (nur mit eigenem Tag in der Quelle) */
  A.seiten = function (a) {
    var l = [];
    a.el.forEach(function (n, i) { if ((n.tagName === 'section' || n.tagName === 'div') && mitTag(n) && !n.lwImTemplate && klassen(n).indexOf('page') >= 0) l.push(i + 1); });
    if (l.length) return l;
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body' && mitTag(a.el[i])) return [i + 1];
    return [];
  };
  A.seiteVon = function (a, q) {
    var s = A.seiten(a), n = knoten(a, q);
    for (; n; n = n.parentNode) if (n.lwQ && a.el[n.lwQ - 1] === n && s.indexOf(n.lwQ) >= 0) return n.lwQ;
    return s.length === 1 ? s[0] : 0;
  };
  A.wurzel = function (a) {
    var b = 0;
    for (var i = 0; i < a.el.length; i++) { if (a.el[i].tagName === 'html' && mitTag(a.el[i])) return i + 1; if (!b && a.el[i].tagName === 'body' && mitTag(a.el[i])) b = i + 1; }
    return b;
  };

  /* ---------- Hilfslinien ---------- */
  A.hlLies = function (s) {
    var aus = [];
    String(s == null ? '' : s).split(/[\s,;]+/).forEach(function (t) {
      var m = /^([xy]):(-?\d+(?:\.\d+)?)$/.exec(t); if (!m) return;
      var p = parseFloat(m[2]); if (p >= 0 && p <= A.HL_MAX) aus.push({ achse: m[1], pos: rund1(p) });
    });
    return aus;
  };
  A.hlText = function (l) { return l.map(function (x) { return x.achse + ':' + zahlText(x.pos); }).join(' '); };
  A.hl = function (a) {   // { seiteQ: [{achse,pos}] } nur Seiten mit Linien
    var aus = {};
    A.seiten(a).forEach(function (q) { var l = A.hlLies(attr(knoten(a, q), A.MARKER.hl)); if (l.length) aus[q] = l; });
    return aus;
  };
  A.hlZahl = function (a) { var h = A.hl(a), n = 0; Object.keys(h).forEach(function (k) { n += h[k].length; }); return n; };
  function hlSchreibe(a, sq, l) { return Q().setzeAttribut(a, sq, A.MARKER.hl, l.length ? A.hlText(l) : null); }
  function seiteOk(a, sq) { return A.seiten(a).indexOf(sq) >= 0; }
  function posOk(p) { return typeof p === 'number' && isFinite(p) && p >= 0 && p <= A.HL_MAX; }
  A.hlNeu = function (a, sq, achse, pos) {
    if (!seiteOk(a, sq)) return fehl('seite');
    if (achse !== 'x' && achse !== 'y') return fehl('art');
    pos = +pos; if (!posOk(pos)) return fehl('mass');
    var l = A.hlLies(attr(knoten(a, sq), A.MARKER.hl));
    if (l.some(function (x) { return x.achse === achse && x.pos === rund1(pos); })) return fehl('schon');
    l.push({ achse: achse, pos: rund1(pos) });
    return hlSchreibe(a, sq, l);
  };
  A.hlSetze = function (a, sq, i, pos) {
    if (!seiteOk(a, sq)) return fehl('seite');
    var l = A.hlLies(attr(knoten(a, sq), A.MARKER.hl));
    if (!(i >= 0 && i < l.length)) return fehl('keine-linie');
    pos = +pos; if (!posOk(pos)) return fehl('mass');
    if (l[i].pos === rund1(pos)) return a.src;
    l[i] = { achse: l[i].achse, pos: rund1(pos) };
    return hlSchreibe(a, sq, l);
  };
  A.hlWeg = function (a, sq, i) {
    if (!seiteOk(a, sq)) return fehl('seite');
    var l = A.hlLies(attr(knoten(a, sq), A.MARKER.hl));
    if (!(i >= 0 && i < l.length)) return fehl('keine-linie');
    l.splice(i, 1);
    return hlSchreibe(a, sq, l);
  };
  A.hlAlleWeg = function (a, sq) {
    if (!seiteOk(a, sq)) return fehl('seite');
    if (attr(knoten(a, sq), A.MARKER.hl) == null) return fehl('keine-linie');
    return Q().setzeAttribut(a, sq, A.MARKER.hl, null);
  };

  /* ---------- Raster und Grundlinien (am Wurzelelement) ---------- */
  function wert(a, name, g) { var w = A.wurzel(a), v = w ? parseFloat(attr(knoten(a, w), name)) : NaN; return v >= g.min && v <= g.max ? v : g.vorgabe; }
  function setzeWert(a, name, g, z) {
    var w = A.wurzel(a); if (!w) return fehl('aufbau');
    z = rund1(+String(z).replace(',', '.'));
    if (!(z >= g.min && z <= g.max)) return fehl('mass');
    var alt = attr(knoten(a, w), name);
    if (z === g.vorgabe) return alt == null ? a.src : Q().setzeAttribut(a, w, name, null);
    return Q().setzeAttribut(a, w, name, zahlText(z));
  }
  A.raster = function (a) { return wert(a, A.MARKER.raster, A.RASTER); };
  A.rasterSetze = function (a, mm) { return setzeWert(a, A.MARKER.raster, A.RASTER, mm); };
  A.grund = function (a) { return wert(a, A.MARKER.grund, A.GRUND); };
  A.grundSetze = function (a, pt) { return setzeWert(a, A.MARKER.grund, A.GRUND, pt); };

  /* ---------- Navigation und Auswahlbereich ---------- */
  var OHNE = { script: 1, style: 1, template: 1 };
  function text(n) {
    var t = '';
    (function lauf(k) { if (OHNE[k.tagName]) return; ((k.content && k.content.childNodes) || k.childNodes || []).forEach(function (c) { if (c.nodeName === '#text') t += c.value; else if (c.tagName) lauf(c); }); })(n);
    return t.replace(/\s+/g, ' ').trim();
  }
  A.text = function (a, q) { var n = knoten(a, q); return n ? text(n) : ''; };
  A.gliederung = function (a) {
    var l = [];
    a.el.forEach(function (n, i) { var m = /^h([1-6])$/.exec(n.tagName); if (m && mitTag(n) && !n.lwImTemplate) l.push({ q: i + 1, ebene: +m[1], text: text(n).slice(0, 120), seite: 0 }); });
    var s = A.seiten(a); if (s.length > 1) l.forEach(function (h) { h.seite = s.indexOf(A.seiteVon(a, h.q)) + 1; });
    return l;
  };
  A.elemente = function (a, sq) {   // Kinder der Seite in Quellreihenfolge (oberstes zuletzt, wie die Datei); ohne script/style/template/link/meta
    var n = knoten(a, sq); if (!n) return [];
    var aus = [];
    ((n.content && n.content.childNodes) || n.childNodes || []).forEach(function (k) {
      if (!k.tagName || !k.lwQ || a.el[k.lwQ - 1] !== k || !mitTag(k) || /^(script|style|template|link|meta|noscript|base|title)$/.test(k.tagName)) return;
      aus.push({ q: k.lwQ, tag: k.tagName, id: attr(k, 'id') || '', klassen: klassen(k).join(' '), text: text(k).slice(0, 60), name: attr(k, A.MARKER.name) || '',
        gesperrt: attr(k, 'data-lw-gesperrt') != null, nichtDrucken: attr(k, 'data-lw-nicht-drucken') != null, aus: attr(k, A.MARKER.aus) != null, ebene: attr(k, 'data-lw-ebene') || '' });
    });
    return aus;
  };
  A.umbenennen = function (a, q, name) { if (!knoten(a, q) || !mitTag(knoten(a, q))) return fehl('ort'); name = String(name == null ? '' : name).trim(); return Q().setzeAttribut(a, q, A.MARKER.name, name ? name.slice(0, 120) : null); };

  /* ---------- Botschaften aus dem Rahmen (für LW.hoBruecke.pruefe, K3: nur geprüfte Kopien) ---------- */
  function ganz(x, lo, hi) { return typeof x === 'number' && x === Math.floor(x) && x >= lo && x <= hi; }
  function zahl(x) { return typeof x === 'number' && isFinite(x); }
  A.pruefe = function (m, n) {
    if (!m || typeof m !== 'object') return null;
    switch (m.was) {
      case 'sicht': return ganz(m.seite, 0, n) ? { art: 'anzeige', was: 'sicht', seite: m.seite } : null;
      case 'hl':
        if (!ganz(m.seite, 1, n) || !ganz(m.i, -1, 1000) || (m.achse !== 'x' && m.achse !== 'y') || !zahl(m.pos) || Math.abs(m.pos) > 1e5) return null;
        return { art: 'anzeige', was: 'hl', seite: m.seite, i: m.i, achse: m.achse, pos: m.pos, weg: m.weg === true };
      case 'einzug':
        if (!ganz(m.q, 1, n) || !(m.ea === 'links' || m.ea === 'rechts' || m.ea === 'erste') || !zahl(m.mm) || Math.abs(m.mm) > 1000) return null;
        return { art: 'anzeige', was: 'einzug', q: m.q, ea: m.ea, mm: m.mm };
      case 'texte': {
        if (!ganz(m.nr, 1, 1e9) || !Array.isArray(m.liste) || m.liste.length > 2000) return null;
        var summe = 0, l = [];
        for (var i = 0; i < m.liste.length; i++) { var u = m.liste[i]; if (!u || !ganz(u.k, 0, 1e6) || typeof u.text !== 'string' || u.text.length > 50000) return null; summe += u.text.length; l.push({ k: u.k, text: u.text }); }
        return summe > 1000000 ? null : { art: 'anzeige', was: 'texte', nr: m.nr, liste: l };
      }
      case 'wort':
        if (!ganz(m.q, 1, n) || !ganz(m.i, 0, 1e6) || !ganz(m.o0, 0, 1e6) || !ganz(m.o1, 1, 1e6) || m.o1 <= m.o0 || typeof m.vorher !== 'string' || m.vorher.length > 200000 || m.o1 > m.vorher.length ||
          typeof m.wort !== 'string' || m.wort !== m.vorher.slice(m.o0, m.o1) || !ganz(m.x, -1e5, 1e5) || !ganz(m.y, -1e5, 1e5)) return null;
        return { art: 'anzeige', was: 'wort', q: m.q, i: m.i, o0: m.o0, o1: m.o1, vorher: m.vorher, wort: m.wort, x: m.x, y: m.y };
    }
    return null;
  };
  if (LW.hoBruecke) LW.hoBruecke.pruefeAnzeige = A.pruefe;

  /* ---------- Das Zeichenskript im Rahmen (läuft als Text: ES5, ohne Namen von aussen; nie das Schliesstag von script im Text) ---------- */
  function anzeigeRahmen(X) {
    'use strict';
    var W = X.W, D = X.D, MM = 96 / 25.4, PT = 96 / 72, LIN = 18, FANG = 6;
    var Z = { hl: {}, hlZeigen: true, gesperrt: false, raster: 10, rasterAn: false, fang: false, grund: 12, grundAn: false, lineal: false, marken: false, wellen: false, wahl: 0 };
    var host = null, sr = null, ebSeiten = null, ebMarken = null, ebLineal = null, cO = null, cL = null, plan = 0, planM = 0, planW = 0, planS = 0, letzteSicht = -1;
    var zug = null, maus = { bis: 0, alt: false }, wNr = 0, wEinheiten = [], wFunde = [], wBlatt = null, sBlatt = null;  // nacht-cknoepfe: sBlatt = Treffer von «Suchen»
    function jetzt() { return Date.now(); }
    function neu(tag, cls, st) { var e = D.createElement(tag); if (cls) e.className = cls; if (st) e.setAttribute('style', st); return e; }
    function leere(e) { while (e && e.firstChild) e.removeChild(e.firstChild); }
    function seiten() { var l = Array.prototype.slice.call(X.qsa('section.page, div.page')); return l.length ? l : (D.body ? [D.body] : []); }
    function hlVon(s) { var q = X.qVon(s); return (q && Z.hl[q]) || []; }
    var CSS0 = ':host{all:initial!important;display:block!important;position:absolute!important;left:0!important;top:0!important;width:0!important;height:0!important;overflow:visible!important;z-index:2147483646!important;pointer-events:none!important}' +
      '@media print{:host{display:none!important}}*{box-sizing:border-box}' +
      '.s{position:absolute;pointer-events:none}.raster{background-image:linear-gradient(to right,rgba(0,120,215,.25) 1px,transparent 1px),linear-gradient(to bottom,rgba(0,120,215,.25) 1px,transparent 1px)}' +
      '.grund{background-image:linear-gradient(to bottom,rgba(222,0,120,.38) 1px,transparent 1px)}' +
      '.hl{position:absolute;pointer-events:auto}.hl.x{width:7px;margin-left:-3px;cursor:ew-resize}.hl.y{height:7px;margin-top:-3px;cursor:ns-resize}' +
      '.hl::after{content:"";position:absolute;background:#00a8f0}.hl.x::after{left:3px;top:0;bottom:0;width:1px}.hl.y::after{top:3px;left:0;right:0;height:1px}.hl.zu{pointer-events:none}.hl.zug::after{background:#e0362c}' +
      '.lin{position:fixed;background:#f4efe8;pointer-events:auto;overflow:hidden}.lin.o{left:0;top:0;right:0;height:18px;border-bottom:1px solid #b9a998;cursor:s-resize}' +
      '.lin.l{left:0;top:0;bottom:0;width:18px;border-right:1px solid #b9a998;cursor:e-resize}.lin canvas{position:absolute;left:0;top:0}' +
      '.ecke{position:fixed;left:0;top:0;width:18px;height:18px;background:#e7dfd3;border:solid #b9a998;border-width:0 1px 1px 0;pointer-events:none}' +
      '.em{position:absolute;width:10px;height:8px;margin-left:-5px;background:#6b4a2b;pointer-events:auto;cursor:ew-resize}.em.erste{top:0;clip-path:polygon(0 0,100% 0,50% 100%)}' +
      '.em.links{bottom:0;clip-path:polygon(50% 0,100% 100%,0 100%)}.em.rechts{bottom:0;clip-path:polygon(50% 0,100% 100%,0 100%)}' +
      '.mk{position:absolute;font-family:Arial,Helvetica,sans-serif;line-height:1;color:#2f7fd0;pointer-events:none;white-space:pre}' +
      '.zl{position:fixed;pointer-events:none;background:#00a8f0}';
    function bau() {
      if (host && D.documentElement.contains(host)) return;
      host = D.createElement('lw-anzeige'); host.setAttribute('aria-hidden', 'true');
      sr = host.attachShadow({ mode: 'closed' });
      var st = D.createElement('style'); st.textContent = CSS0; sr.appendChild(st);
      ebSeiten = neu('div', 's', 'left:0;top:0'); ebMarken = neu('div', 's', 'left:0;top:0'); ebLineal = neu('div', '', '');
      sr.appendChild(ebSeiten); sr.appendChild(ebMarken); sr.appendChild(ebLineal);
      D.documentElement.appendChild(host);
    }
    function rechteck(s) { var r = s.getBoundingClientRect(); return { x: r.left + W.pageXOffset, y: r.top + W.pageYOffset, b: r.width, h: r.height, vx: r.left, vy: r.top }; }
    function innen(s) {   // Inhaltskasten der Seite (ohne Rand und Innenabstand), im Dokument
      var r = rechteck(s), cs = W.getComputedStyle(s), f = function (k) { return parseFloat(cs[k]) || 0; };
      return { x: r.x + f('borderLeftWidth') + f('paddingLeft'), y: r.y + f('borderTopWidth') + f('paddingTop'), r: r.x + r.b - f('borderRightWidth') - f('paddingRight'), u: r.y + r.h - f('borderBottomWidth') - f('paddingBottom') };
    }
    function hatHl() { for (var k in Z.hl) if (Object.prototype.hasOwnProperty.call(Z.hl, k) && Z.hl[k].length) return true; return false; }
    function braucht() { return (Z.hlZeigen && hatHl()) || Z.rasterAn || Z.grundAn || Z.lineal || Z.marken || !!zug; }

    /* ---------- Seitenebene: Raster, Grundlinien, Hilfslinien ---------- */
    function zeichneSeiten() {
      leere(ebSeiten);
      seiten().forEach(function (s) {
        var r = rechteck(s); if (!r.b || !r.h) return;
        if (Z.rasterAn) { var g = Math.max(2, Z.raster * MM); ebSeiten.appendChild(neu('div', 's raster', 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.b + 'px;height:' + r.h + 'px;background-size:' + g + 'px ' + g + 'px')); }
        if (Z.grundAn) { var c = innen(s), gg = Math.max(2, Z.grund * PT); ebSeiten.appendChild(neu('div', 's grund', 'left:' + c.x + 'px;top:' + c.y + 'px;width:' + Math.max(0, c.r - c.x) + 'px;height:' + Math.max(0, c.u - c.y) + 'px;background-size:100% ' + gg + 'px')); }
        if (Z.hlZeigen) hlVon(s).forEach(function (l, i) {
          if (zug && zug.art === 'hl' && zug.seite === X.qVon(s) && zug.i === i) return;   // die gezogene Linie zeichnet der Zug selbst
          var e = neu('div', 'hl ' + l[0] + (Z.gesperrt ? ' zu' : ''), l[0] === 'x' ? 'left:' + (r.x + l[1] * MM) + 'px;top:' + r.y + 'px;height:' + r.h + 'px' : 'top:' + (r.y + l[1] * MM) + 'px;left:' + r.x + 'px;width:' + r.b + 'px');
          e.setAttribute('data-seite', String(X.qVon(s))); e.setAttribute('data-i', String(i)); e.setAttribute('data-achse', l[0]);
          e.setAttribute('title', (l[0] === 'x' ? 'Senkrechte Hilfslinie ' : 'Waagrechte Hilfslinie ') + String(l[1]).replace('.', ',') + ' mm');
          ebSeiten.appendChild(e);
        });
      });
    }
    /* ---------- Lineal (fest am Fensterrand, Nullpunkt = linke obere Ecke der Seite in der Mitte des Fensters) ---------- */
    function seiteMitte() {
      var l = seiten(), my = W.innerHeight / 2, best = null, bd = 1e9;
      l.forEach(function (s) { var r = s.getBoundingClientRect(); if (!r.height) return; var d = my < r.top ? r.top - my : my > r.bottom ? my - r.bottom : 0; if (d < bd) { bd = d; best = s; } });
      return best;
    }
    function zeichneLineal() {
      leere(ebLineal); cO = cL = null;
      if (!Z.lineal) return;
      var s = seiteMitte(), vw = D.documentElement.clientWidth || W.innerWidth, vh = D.documentElement.clientHeight || W.innerHeight, dpr = W.devicePixelRatio || 1;
      var o = neu('div', 'lin o'), l = neu('div', 'lin l');
      cO = neu('canvas'); cO.width = Math.round(vw * dpr); cO.height = Math.round(LIN * dpr); cO.style.width = vw + 'px'; cO.style.height = LIN + 'px';
      cL = neu('canvas'); cL.width = Math.round(LIN * dpr); cL.height = Math.round(vh * dpr); cL.style.width = LIN + 'px'; cL.style.height = vh + 'px';
      o.appendChild(cO); l.appendChild(cL); ebLineal.appendChild(o); ebLineal.appendChild(l); ebLineal.appendChild(neu('div', 'ecke'));
      if (!s) return;
      var r = s.getBoundingClientRect(), c = innen(s), sx = W.pageXOffset, sy = W.pageYOffset;
      function skala(cv, laenge, null0, von, bis, waag) {
        var g = cv.getContext('2d'); g.scale(dpr, dpr);
        g.fillStyle = '#e4dbcf'; if (waag) { g.fillRect(0, 0, laenge, LIN); g.fillStyle = '#fbf8f4'; g.fillRect(von, 0, bis - von, LIN); } else { g.fillRect(0, 0, LIN, laenge); g.fillStyle = '#fbf8f4'; g.fillRect(0, von, LIN, bis - von); }
        g.strokeStyle = '#6b5a48'; g.fillStyle = '#4a3b2c'; g.lineWidth = 1; g.font = '9px Arial, sans-serif'; g.textBaseline = 'top';
        var a0 = Math.floor(-null0 / MM) - 1, a1 = Math.ceil((laenge - null0) / MM) + 1;
        for (var mm = a0; mm <= a1; mm++) {
          var p = Math.round(null0 + mm * MM) + 0.5, h = mm % 10 === 0 ? 10 : mm % 5 === 0 ? 6 : 3;
          if (MM < 3 && mm % 5 !== 0) continue;
          g.beginPath(); if (waag) { g.moveTo(p, LIN); g.lineTo(p, LIN - h); } else { g.moveTo(LIN, p); g.lineTo(LIN - h, p); } g.stroke();
          if (mm % 10 === 0) { var t = String(Math.abs(mm / 10)); if (waag) g.fillText(t, p + 2, 1); else { g.save(); g.translate(1, p + 2); g.fillText(t, 0, 0); g.restore(); } }
        }
      }
      skala(cO, vw, r.left, c.x - sx, c.r - sx, true);
      skala(cL, vh, r.top, c.y - sy, c.u - sy, false);
      /* Einzugsmarken des gewählten Absatzes */
      var n = Z.wahl ? X.alle(Z.wahl)[0] : null;
      if (n && n.getBoundingClientRect) {
        var rn = n.getBoundingClientRect(), cs = W.getComputedStyle(n), f = function (k) { return parseFloat(cs[k]) || 0; };
        var li = rn.left + f('borderLeftWidth') + f('paddingLeft'), re = rn.right - f('borderRightWidth') - f('paddingRight'), er = li + f('textIndent');
        [['erste', er, 'Erstzeileneinzug'], ['links', li, 'Linker Einzug'], ['rechts', re, 'Rechter Einzug']].forEach(function (x) {
          var e = neu('div', 'em ' + x[0], 'left:' + x[1] + 'px'); e.setAttribute('data-em', x[0]); e.setAttribute('title', x[2]); o.appendChild(e);
        });
      }
    }
    /* ---------- Absatzmarken (nur im Fenster, höchstens 6000 Zeichen) ---------- */
    var BLOCKD = { block: 1, 'list-item': 1, 'table-cell': 1, 'table-caption': 1, flex: 1, grid: 1, 'flow-root': 1, table: 1, 'inline-block': 1 };
    var ROH = { script: 1, style: 1, template: 1, noscript: 1, textarea: 1, title: 1 };
    function sichtbareTexte(rand, mitBr) {   // Textknoten (und br) im Fenster ± rand
      var vh = W.innerHeight, aus = [];
      var tw = D.createTreeWalker(D.body || D.documentElement, 5, { acceptNode: function (x) {
        if (x.nodeType === 1) { var t = String(x.localName || ''); if (ROH[t] || x === host) return 2; if (mitBr && t === 'br') return 1; var r0 = x.getBoundingClientRect(); if (r0.bottom < -rand || r0.top > vh + rand) { var cs0 = W.getComputedStyle(x); if (cs0.position === 'static' && cs0.display !== 'contents') return 2; } return 3; }
        return 1;
      } });
      var k; while ((k = tw.nextNode())) aus.push(k);
      return aus;
    }
    var blockCache = null;
    function blockVon(n) {
      for (var e = n.parentNode; e && e.nodeType === 1; e = e.parentNode) {
        if (e === D.body || e === D.documentElement) return e;
        var d = blockCache.get(e); if (d === undefined) { d = W.getComputedStyle(e).display; blockCache.set(e, d); }
        if (BLOCKD[d]) return e;
      }
      return D.body;
    }
    function zeichneMarken() {
      planM = 0; leere(ebMarken);
      if (!Z.marken) return;
      var sx = W.pageXOffset, sy = W.pageYOffset, vh = W.innerHeight, zahl = 0, MAX = 6000, rg = D.createRange(), letzte = new Map(), reihe = [];
      blockCache = new Map();
      function marke(zeichen, x, y, h) {
        if (zahl++ > MAX) return;
        var e = neu('span', 'mk', 'left:' + (x + sx) + 'px;top:' + (y + sy) + 'px;font-size:' + Math.max(8, Math.min(28, Math.round(h * 0.8))) + 'px');
        e.textContent = zeichen; ebMarken.appendChild(e);
      }
      sichtbareTexte(300, true).forEach(function (t) {
        if (t.nodeType === 1) {   // br
          try { rg.selectNode(t); var rb = rg.getBoundingClientRect(); if (rb.height && rb.top < vh + 50 && rb.bottom > -50) marke('↵', rb.left, rb.top + rb.height * 0.1, rb.height); } catch (e) { /* weiter */ }
          return;
        }
        var b = blockVon(t); if (!letzte.has(b)) reihe.push(b); letzte.set(b, t);
        var d = t.data, pre = false;
        for (var i = 0; i < d.length && zahl <= MAX; i++) {
          var c = d.charAt(i); if (!/[ \t\n\r ]/.test(c)) continue;
          rg.setStart(t, i); rg.setEnd(t, i + 1);
          var rs = rg.getClientRects(); if (!rs.length) continue;
          var r = rs[0]; if (r.width < 0.5 || r.bottom < -20 || r.top > vh + 20) continue;
          if (c === '\t') marke('→', r.left, r.top + r.height * 0.1, r.height);
          else if (c === '\n' || c === '\r') { if (pre || W.getComputedStyle(t.parentNode).whiteSpace.indexOf('pre') === 0) { pre = true; continue; } marke('·', r.left + r.width / 2 - r.height * 0.12, r.top + r.height * 0.1, r.height); }
          else marke(c === ' ' ? '°' : '·', r.left + r.width / 2 - r.height * 0.12, r.top + r.height * 0.1, r.height);
        }
      });
      reihe.forEach(function (b) {
        var t = letzte.get(b), d = t.data, e = d.replace(/[ \t\n\r]+$/, '').length; if (!e) e = d.length;
        try { rg.setStart(t, Math.max(0, e - 1)); rg.setEnd(t, e); var rs = rg.getClientRects(), r = rs[rs.length - 1]; if (r && r.height && r.top < vh + 20 && r.bottom > -20) marke('¶', r.right + 1, r.top + r.height * 0.1, r.height); } catch (x) { /* weiter */ }
      });
      Array.prototype.forEach.call(D.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li'), function (p) {   // leere Absätze
        if (/\S/.test(p.textContent) || p.querySelector('img,svg,video,canvas,input,textarea,select,iframe,object')) return;
        var r = p.getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > vh) return;
        var cs = W.getComputedStyle(p); marke('¶', r.left + (parseFloat(cs.paddingLeft) || 0), r.top + (parseFloat(cs.paddingTop) || 0), parseFloat(cs.fontSize) * 1.2 || 14);
      });
      blockCache = null;
    }
    /* ---------- Wellenlinien: Text der sichtbaren Blöcke ans Werkzeug, Funde als CSS Highlight ---------- */
    function hlApi() { return !!(W.CSS && W.CSS.highlights && typeof W.Highlight === 'function'); }
    function wellenWeg() { wEinheiten = []; wFunde = []; if (hlApi()) W.CSS.highlights.delete('lw-wellen-ho'); }
    function wellenSammle() {
      planW = 0;
      if (!Z.wellen || !hlApi()) { wellenWeg(); return; }
      blockCache = new Map();
      var map = new Map(), liste = [];
      sichtbareTexte(400, false).forEach(function (t) {
        if (!/\S/.test(t.data)) { var b0 = blockVon(t), u0 = map.get(b0); if (u0) { u0.blaetter.push({ n: t, pos: u0.text.length }); u0.text += t.data; } return; }
        var b = blockVon(t), u = map.get(b);
        if (!u) { if (liste.length >= 1500) return; u = { blaetter: [], text: '' }; map.set(b, u); liste.push(u); }
        u.blaetter.push({ n: t, pos: u.text.length }); u.text += t.data;
      });
      blockCache = null;
      wEinheiten = liste.filter(function (u) { return u.text.length <= 50000; });
      wNr++;
      X.sende({ art: 'anzeige', was: 'texte', nr: wNr, liste: wEinheiten.map(function (u, k) { return { k: k, text: u.text }; }) });
    }
    function bereich(u, s, e) {
      var r = D.createRange(), an = false;
      for (var i = 0; i < u.blaetter.length; i++) {
        var b = u.blaetter[i], l = b.n.data.length;
        if (!an && s >= b.pos && s < b.pos + l) { r.setStart(b.n, s - b.pos); an = true; }
        if (an && e <= b.pos + l) { r.setEnd(b.n, e - b.pos); return r; }
      }
      return null;
    }
    function wellenFunde(m) {
      if (!Z.wellen || m.nr !== wNr || !hlApi()) return;
      var h = new W.Highlight(); wFunde = [];
      (m.liste || []).forEach(function (x) {
        var u = wEinheiten[x.k]; if (!u) return;
        (x.f || []).forEach(function (f) { var r = null; try { r = bereich(u, f[0], f[1]); } catch (e) { r = null; } if (r && r.toString() === f[2]) { h.add(r); wFunde.push({ r: r, wort: f[2] }); } });
      });
      if (!wBlatt && W.CSSStyleSheet) { try { wBlatt = new W.CSSStyleSheet(); wBlatt.replaceSync('::highlight(lw-wellen-ho){text-decoration:underline wavy #d32f2f;text-decoration-skip-ink:none}'); D.adoptedStyleSheets = D.adoptedStyleSheets.concat([wBlatt]); } catch (e) { wBlatt = null; } }
      if (wFunde.length) W.CSS.highlights.set('lw-wellen-ho', h); else W.CSS.highlights.delete('lw-wellen-ho');
    }
    /* nacht-cknoepfe: Treffer von «Suchen und ersetzen»: je Treffer [q, i, o0, o1]; i = Nr. des Textknotens im Element q (wie bei «wort»), o0/o1 = Zeichen im Knotentext.
       Alle Treffer gelb, der aktive orange und im Bild. Nur Ansicht (CSS Custom Highlight), nichts in der Datei. */
    function sucheZeigen(m) {
      if (!hlApi()) return;
      W.CSS.highlights.delete('lw-suche-ho'); W.CSS.highlights.delete('lw-suche-aktiv-ho');
      var l = Array.isArray(m.treffer) ? m.treffer : [];
      if (!l.length) return;
      if (!sBlatt && W.CSSStyleSheet) { try { sBlatt = new W.CSSStyleSheet(); sBlatt.replaceSync('::highlight(lw-suche-ho){background-color:#ffe066;color:#000}::highlight(lw-suche-aktiv-ho){background-color:#ff9f1c;color:#000}'); D.adoptedStyleSheets = D.adoptedStyleSheets.concat([sBlatt]); } catch (e) { sBlatt = null; } }
      var alle = new W.Highlight(), aktiv = new W.Highlight(), ersterAktiv = null, cache = {};
      for (var k = 0; k < l.length && k < 2000; k++) {
        var t = l[k], q = t[0], el = cache[q];
        if (el === undefined) { var ns = X.alle(q); el = cache[q] = ns.length === 1 ? { n: ns[0], tx: X.texte(ns[0], []) } : null; }
        if (!el) continue;
        var tn = el.tx[t[1]]; if (!tn || t[2] < 0 || t[3] > tn.data.length || t[3] <= t[2]) continue;
        var r = D.createRange(); try { r.setStart(tn, t[2]); r.setEnd(tn, t[3]); } catch (e2) { continue; }
        if (m.aktiv === k) { aktiv.add(r); ersterAktiv = r; } else alle.add(r);
      }
      if (alle.size) W.CSS.highlights.set('lw-suche-ho', alle);
      if (aktiv.size) W.CSS.highlights.set('lw-suche-aktiv-ho', aktiv);
      if (ersterAktiv && m.rolle) { var rc = ersterAktiv.getBoundingClientRect(); if (rc.top < 40 || rc.bottom > W.innerHeight - 40) { var pe = ersterAktiv.startContainer.parentNode; if (pe && pe.scrollIntoView) pe.scrollIntoView({ block: 'center' }); } }
    }
    function fundBei(x, y) {
      for (var i = 0; i < wFunde.length; i++) { var rs; try { rs = wFunde[i].r.getClientRects(); } catch (e) { continue; } for (var j = 0; j < rs.length; j++) if (x >= rs[j].left - 1 && x <= rs[j].right + 1 && y >= rs[j].top - 1 && y <= rs[j].bottom + 1) return wFunde[i]; }
      return null;
    }

    /* ---------- Zeichnen planen ---------- */
    function zeichne() {
      plan = 0;
      if (!braucht()) { if (host) { leere(ebSeiten); leere(ebMarken); leere(ebLineal); } return; }
      bau(); zeichneSeiten(); zeichneLineal(); zeichneMarken();
    }
    function plane() { if (!plan) plan = W.requestAnimationFrame(zeichne); }
    function planeMarken(ms) { if (!Z.marken) return; if (planM) W.clearTimeout(planM); planM = W.setTimeout(function () { if (host) zeichneMarken(); }, ms); }
    function planeWellen(ms) { if (!Z.wellen) return; if (planW) W.clearTimeout(planW); planW = W.setTimeout(wellenSammle, ms); }
    function meldeSicht() {
      planS = 0; var s = seiteMitte(), q = s ? X.qVon(s) : 0;
      if (q !== letzteSicht) { letzteSicht = q; X.sende({ art: 'anzeige', was: 'sicht', seite: q }); }
    }
    W.addEventListener('scroll', function () {
      if (Z.lineal && host) W.requestAnimationFrame(function () { if (host) zeichneLineal(); });
      planeMarken(120); planeWellen(500);
      if (!planS) planS = W.setTimeout(meldeSicht, 250);
    }, true);
    W.addEventListener('resize', function () { plane(); planeMarken(150); planeWellen(500); });
    try {
      if (W.ResizeObserver && D.body) new W.ResizeObserver(function () { if (braucht()) plane(); }).observe(D.body);
      if (W.MutationObserver && D.body) new W.MutationObserver(function () { if (Z.marken) planeMarken(300); if (Z.wellen) planeWellen(800); if (Z.lineal) plane(); }).observe(D.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
    } catch (e0) { /* ohne Beobachter: Zeichnen beim Rollen und bei jeder Botschaft */ }

    /* ---------- Maus: Hilfslinien ziehen, aus dem Lineal ziehen, Einzugsmarken (vor der Brücke, Fenster in der Fangphase) ---------- */
    function vonUns(e) {   // geschlossener Shadow-Root: von aussen endet composedPath am Wirt, darum Treffer im Root selbst suchen
      if (!sr || !host) return null;
      var p = e.composedPath ? e.composedPath() : [];
      if (p[0] !== host) return null;
      var t = typeof e.clientX === 'number' && sr.elementFromPoint ? sr.elementFromPoint(e.clientX, e.clientY) : null;
      return t && t !== host && sr.contains(t) ? t : null;
    }
    function halt(e) { e.preventDefault(); e.stopImmediatePropagation(); }
    function seiteBei(cx, cy) { var l = seiten(); for (var i = 0; i < l.length; i++) { var r = l[i].getBoundingClientRect(); if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return l[i]; } return null; }
    function zugLinie(achse) { var e = neu('div', 'zl', achse === 'x' ? 'top:0;bottom:0;width:1px' : 'left:0;right:0;height:1px'); ebLineal.appendChild(e); return e; }
    W.addEventListener('mousedown', function (e) {
      var t = vonUns(e); if (!t || e.button !== 0) return;
      halt(e);
      if (t.classList.contains('hl')) {
        if (Z.gesperrt) return;
        zug = { art: 'hl', seite: +t.getAttribute('data-seite'), i: +t.getAttribute('data-i'), achse: t.getAttribute('data-achse') };
        zug.linie = zugLinie(zug.achse); zeichneSeiten();
      } else if (t.getAttribute('data-em')) {
        var n = Z.wahl ? X.alle(Z.wahl)[0] : null; if (!n) return;
        var cs = W.getComputedStyle(n);
        zug = { art: 'em', em: t.getAttribute('data-em'), x0: e.clientX, el: t, l0: parseFloat(t.style.left) || 0, wert: parseFloat(t.getAttribute('data-em') === 'erste' ? cs.textIndent : t.getAttribute('data-em') === 'links' ? cs.marginLeft : cs.marginRight) || 0 };
      } else if (t.closest && t.closest('.lin')) {
        var waag = !!t.closest('.lin.o');
        zug = { art: 'neu', achse: waag ? 'y' : 'x' }; zug.linie = zugLinie(zug.achse);
      } else return;
      zugBewege(e);
    }, true);
    function zugBewege(e) {
      if (!zug) return;
      if (zug.art === 'em') { zug.el.style.left = (zug.l0 + e.clientX - zug.x0) + 'px'; return; }
      if (zug.achse === 'x') zug.linie.style.left = e.clientX + 'px'; else zug.linie.style.top = e.clientY + 'px';
    }
    W.addEventListener('mousemove', function (e) { if (!zug) return; halt(e); zugBewege(e); }, true);
    W.addEventListener('mouseup', function (e) {
      maus.bis = jetzt() + 150; maus.alt = !!e.altKey;   // für das Einrasten beim freien Verschieben (filter)
      if (!zug) return;
      halt(e);
      var z = zug; zug = null;
      if (z.linie && z.linie.parentNode) z.linie.parentNode.removeChild(z.linie);
      if (z.art === 'em') {
        var dx = e.clientX - z.x0; if (!dx) return;
        var mm = (z.wert + (z.em === 'rechts' ? -dx : dx)) / MM;
        X.sende({ art: 'anzeige', was: 'einzug', q: Z.wahl, ea: z.em, mm: Math.round(mm * 10) / 10 });
        return;
      }
      var imLineal = e.clientY < LIN || e.clientX < LIN;
      if (z.art === 'neu') {
        var s = seiteBei(e.clientX, e.clientY); if (!s || imLineal) { plane(); return; }
        var r = s.getBoundingClientRect();
        X.sende({ art: 'anzeige', was: 'hl', seite: X.qVon(s), i: -1, achse: z.achse, pos: Math.round(((z.achse === 'x' ? e.clientX - r.left : e.clientY - r.top) / MM) * 10) / 10 });
        return;
      }
      var sl = null; seiten().forEach(function (x) { if (X.qVon(x) === z.seite) sl = x; });
      if (!sl) { plane(); return; }
      var rr = sl.getBoundingClientRect(), p = z.achse === 'x' ? e.clientX - rr.left : e.clientY - rr.top, lang = z.achse === 'x' ? rr.width : rr.height;
      var weg = imLineal || p < -2 || p > lang + 2;
      X.sende({ art: 'anzeige', was: 'hl', seite: z.seite, i: z.i, achse: z.achse, pos: Math.max(0, Math.round(p / MM * 10) / 10), weg: weg });
      plane();
    }, true);
    ['click', 'dblclick', 'auxclick'].forEach(function (art) { W.addEventListener(art, function (e) { if (vonUns(e)) halt(e); }, true); });
    W.addEventListener('contextmenu', function (e) {
      if (vonUns(e)) { halt(e); return; }
      if (!Z.wellen || !wFunde.length) return;
      var f = fundBei(e.clientX, e.clientY); if (!f) return;
      var r = f.r, n = r.startContainer; if (n !== r.endContainer || n.nodeType !== 3) return;
      var el = X.gestempelt(n), q = el ? X.qVon(el) : 0; if (!q || X.alle(q).length !== 1) return;
      var i = X.texte(el, []).indexOf(n); if (i < 0) return;
      halt(e);
      X.sende({ art: 'anzeige', was: 'wort', q: q, i: i, o0: r.startOffset, o1: r.endOffset, vorher: n.data, wort: f.wort, x: Math.round(e.clientX), y: Math.round(e.clientY) });
    }, true);

    /* ---------- Einrasten beim freien Verschieben (nur Mauszug, nicht Pfeiltasten; Alt = frei) ---------- */
    function filter(m) {
      if (!m || m.art !== 'gezogen' || jetzt() > maus.bis || maus.alt) return m;
      var n = X.alle(m.q)[0]; if (!n) return m;
      var s = null; seiten().forEach(function (x) { if (!s && x.contains(n)) s = x; }); if (!s) return m;
      var gx = Z.fang ? Z.raster * MM : 0, lx = [], ly = [];
      if (Z.hlZeigen) hlVon(s).forEach(function (l) { (l[0] === 'x' ? lx : ly).push(l[1] * MM); });
      if (!gx && !lx.length && !ly.length) return m;
      var rs = s.getBoundingClientRect(), r = n.getBoundingClientRect();
      function rast(a0, a1, linien, g) {
        var best = null;
        linien.forEach(function (L) { [a0, a1].forEach(function (k) { var d = L - k; if (Math.abs(d) <= FANG && (best === null || Math.abs(d) < Math.abs(best))) best = d; }); });
        if (best === null && g) best = Math.round(a0 / g) * g - a0;
        return best || 0;
      }
      var x0 = r.left - rs.left + m.dx, y0 = r.top - rs.top + m.dy;
      return { art: 'gezogen', q: m.q, dx: Math.round(m.dx + rast(x0, x0 + r.width, lx, gx)), dy: Math.round(m.dy + rast(y0, y0 + r.height, ly, gx)) };
    }

    return {
      botschaft: function (m) {
        if (m.was === 'zustand' && m.z) {
          var alt = Z; Z = m.z;
          if (!Z.wellen) wellenWeg(); else if (!alt.wellen || alt.wellen !== Z.wellen) planeWellen(0);
          if (Z.marken) planeMarken(0); else if (host) leere(ebMarken);
          plane();
          if (letzteSicht < 0) meldeSicht();
        } else if (m.was === 'funde') wellenFunde(m);
        else if (m.was === 'suche') sucheZeigen(m);   // nacht-cknoepfe
        else if (m.was === 'neu-pruefen') planeWellen(0);
        else if (m.was === 'sicht') { letzteSicht = -1; meldeSicht(); }
        else if (m.was === 'zeige') {   // Navigation: zugeklappte <details> um das Ziel öffnen (nur Ansicht, nicht die Quelle), dann hinrollen
          var n = X.alle(m.q)[0];
          if (n) {
            for (var p = n.parentNode; p && p.nodeType === 1; p = p.parentNode) {
              if (p.localName !== 'details' || p.open) continue;
              var su = p.querySelector(':scope > summary'); if (!(su && su.contains(n))) p.open = true;
            }
            if (n.scrollIntoView) n.scrollIntoView({ block: 'center' });
          }
        }
      },
      filter: filter
    };
  }
  if (LW.hoBruecke) LW.hoBruecke.anzeigeRahmen = anzeigeRahmen;
  A.rahmenSkript = anzeigeRahmen;

  /* =====================================================================================
     Teil 2: Befehle und Bereiche (nur im Browser)
     ===================================================================================== */
  if (!B.def || typeof document === 'undefined') return;
  var ui = LW.ui, def = B.def;
  function O() { return LW.hoOriginal; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  function gemerkt(k, v) { return LW.ablage && LW.ablage.gemerkt ? LW.ablage.gemerkt(k, v) : v; }
  function merke(k, v) { if (LW.ablage && LW.ablage.merke) LW.ablage.merke(k, v); }
  var V = { hlZeigen: ['ho-hilfslinien-zeigen', true], gesperrt: ['ho-hilfslinien-gesperrt', false], rasterAn: ['ho-raster-an', false], fang: ['ho-raster-ausrichten', false],
    grundAn: ['ho-grundlinie-zeigen', false], lineal: ['ho-lineal', false], marken: ['ho-absatzmarken', false], wellen: ['ho-wellen', false] };
  function an(k) { return gemerkt(V[k][0], V[k][1]) === true; }
  function setze(k, b) { merke(V[k][0], !!b); senden(); LW.melde('ho-anzeige-stand', k); try { if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { /* weiter */ } return !!b; }
  B.anzeigeAn = an; B.anzeigeSetze = setze;   // für Tests und andere Module
  var G = { sicht: 0, nav: false, ausw: false };
  B.anzeigeStand = G;
  var TX = { seite: 'Diese Stelle liegt auf keiner Seite (section/div mit Klasse «page», sonst body).', art: 'Achse x (senkrecht) oder y (waagrecht).', mass: 'Das Mass liegt ausserhalb.',
    schon: 'Diese Hilfslinie gibt es schon.', 'keine-linie': 'Diese Hilfslinie gibt es nicht (mehr).', aufbau: 'Die Datei hat weder <html> noch <body> als Tag.' };
  function schreibe(titel, neu, opt) { if (neu && neu.fehler && TX[neu.fehler]) { toast(TX[neu.fehler]); return false; } return B.schreibe(titel, neu, opt); }
  function offen() { return B.an() && !!O().analyse(); }
  function blockQ() { var a = O().analyse(), w = O().wahl(), q = (B.sel && B.sel.q && !B.sel.grund ? B.sel.q : 0) || (w && w.q) || 0; return q ? (R.vonTag(a, q, R.BLOCK) || q) : 0; }

  /* ---------- Zustand an den Rahmen ---------- */
  function zustand() {
    var a = O().analyse(), h = a ? A.hl(a) : {}, hl = {};
    Object.keys(h).forEach(function (q) { hl[q] = h[q].map(function (x) { return [x.achse, x.pos]; }); });
    return { hl: hl, hlZeigen: an('hlZeigen'), gesperrt: an('gesperrt'), raster: a ? A.raster(a) : 10, rasterAn: an('rasterAn'), fang: an('fang'), grund: a ? A.grund(a) : 12,
      grundAn: an('grundAn'), lineal: an('lineal'), marken: an('marken'), wellen: an('wellen'), wahl: an('lineal') ? blockQ() : 0 };
  }
  var letzterZustand = '';
  function senden(zwingend) {
    if (!B.an() || !O().analyse()) return;
    var z = zustand(), s = JSON.stringify(z);
    if (!zwingend && s === letzterZustand) return;
    letzterZustand = s; O().sende({ art: 'anzeige', was: 'zustand', z: z });
  }
  B.anzeigeSenden = senden;
  LW.an('ho-bereit', function () { letzterZustand = ''; senden(true); });
  LW.an('ho-quelle', function () { senden(); if (G.nav || G.ausw) panelNeu(); });
  LW.an('ho-wahl', function () { if (an('lineal')) senden(); if (G.ausw) panelNeu(); });
  LW.an('ho-auswahl', function () { if (an('lineal')) senden(); });
  LW.an('ho-zu', function () { letzterZustand = ''; G.sicht = 0; });
  LW.an('ho-offen', function () { letzterZustand = ''; G.sicht = 0; panelNeu(); });

  /* ---------- Botschaften aus dem Rahmen ---------- */
  LW.an('ho-anzeige', function (m) {
    if (!m || !B.an()) return;
    var a = O().analyse(); if (!a) return;
    if (m.was === 'sicht') { G.sicht = m.seite; if (G.ausw) panelNeu(); return; }
    if (m.was === 'hl') {
      if (an('gesperrt') && m.i >= 0) { toast('Die Hilfslinien sind gesperrt.'); senden(true); return; }
      if (m.i < 0) { schreibe('Hilfslinie hinzufügen', A.hlNeu(a, m.seite, m.achse, m.pos)); if (!an('hlZeigen')) setze('hlZeigen', true); return; }
      var r = m.weg ? A.hlWeg(a, m.seite, m.i) : A.hlSetze(a, m.seite, m.i, m.pos);
      if (r === a.src) { senden(true); return; }
      if (schreibe(m.weg ? 'Hilfslinie löschen' : 'Hilfslinie verschieben', r) === false) senden(true);
      return;
    }
    if (m.was === 'einzug') {
      var q = m.q, css = { links: 'margin-left', rechts: 'margin-right', erste: 'text-indent' }[m.ea], o = {};
      if (!css || !a.el[q - 1]) return;
      o[css] = m.mm ? (Math.round(m.mm) / 10).toFixed(2).replace(/\.?0+$/, '') + 'cm' : null;
      schreibe({ links: 'Linker Einzug', rechts: 'Rechter Einzug', erste: 'Erstzeileneinzug' }[m.ea], R.stile(a, [q], o), { ansicht: 'struktur' });
      return;
    }
    if (m.was === 'texte') { wellenPruefen(m); return; }
    if (m.was === 'wort') { wortMenu(m); return; }
  });

  /* ---------- Rechtschreibung ---------- */
  function SP() { return LW.sprache; }
  var spLaedt = null;
  function spBereit() {
    var sp = SP(); if (!sp || !sp.pruefe || !sp.ladeRechtschreibung) return Promise.reject(new Error('Rechtschreibung fehlt'));
    if (sp.rechtschreibungBereit && sp.rechtschreibungBereit()) return Promise.resolve(sp);
    if (!spLaedt) spLaedt = sp.ladeRechtschreibung().then(function () { spLaedt = null; return sp; }, function (e) { spLaedt = null; throw e; });
    return spLaedt;
  }
  function wellenPruefen(m) {
    if (!an('wellen')) return;
    spBereit().then(function (sp) {
      var liste = m.liste.map(function (u) {
        var f = []; try { if (/\p{L}{2}/u.test(u.text)) f = sp.pruefe(u.text, { ohneVorschlaege: true }); } catch (e) { console.error('LW hoAnzeige Wellen', e); }
        return { k: u.k, f: f.map(function (x) { return [x.start, x.ende, x.wort]; }) };
      });
      B.anzeigeFunde = liste.reduce(function (n, u) { return n + u.f.length; }, 0);
      O().sende({ art: 'anzeige', was: 'funde', nr: m.nr, liste: liste });
    }, function (e) { if (ui.fehler) ui.fehler('Die Rechtschreibprüfung liess sich nicht laden', e); else toast('Die Rechtschreibprüfung liess sich nicht laden.', 'fehler'); });
  }
  function wortMenu(m) {
    var h = O().huelle(), f = h && h.querySelector('.lw-ho-buehne iframe'); if (!f) return;
    var r = f.getBoundingClientRect(), z = B.zoom || 1, x = r.left + m.x * z, y = r.top + m.y * z;
    spBereit().then(function (sp) {
      var vs = []; try { vs = sp.vorschlaege(m.wort.replace(/’/g, "'")).slice(0, 6); } catch (e) { vs = []; }
      var ersetze = function (neuWort) {
        var a = O().analyse(), nach = m.vorher.slice(0, m.o0) + neuWort + m.vorher.slice(m.o1);
        schreibe('Rechtschreibung: «' + m.wort + '» ersetzen', Q().ersetzeText(a, m.q, m.i, m.vorher, nach), { ansicht: 'struktur' });
      };
      var e = vs.length ? vs.map(function (v) { return { text: v, aktion: function () { ersetze(v); } }; }) : [{ text: '(keine Vorschläge)', aktion: function () {} }];
      e.push('trenner', { text: 'Ignorieren', aktion: function () { sp.ignoriere(m.wort); O().sende({ art: 'anzeige', was: 'neu-pruefen' }); } },
        { text: 'Zum Wörterbuch hinzufügen', aktion: function () { if (sp.eigenesWortHinzu(m.wort)) O().sende({ art: 'anzeige', was: 'neu-pruefen' }); } },
        { text: 'Ändern …', aktion: function () { ui.eingabe('Wort ändern', 'Neues Wort für «' + m.wort + '»', m.wort, 'Ersetzen').then(function (v) { if (v != null && v !== m.wort) ersetze(v); }); } });
      ui.menu(x, y, e, { titel: 'Rechtschreibung «' + m.wort + '»' });
    }, function () { toast('Die Rechtschreibprüfung liess sich nicht laden.', 'fehler'); });
  }

  /* ---------- Seite für Hilfslinien: gewähltes Element, sonst die Seite im Fenster, sonst die erste ---------- */
  function seiteJetzt(arg) {
    var a = O().analyse(), s = A.seiten(a);
    if (arg && arg.seite && s.indexOf(+arg.seite) >= 0) return +arg.seite;
    var w = O().wahl(), q = (w && w.q) || (B.sel && B.sel.q) || 0, v = q ? A.seiteVon(a, q) : 0;
    if (v) return v;
    if (G.sicht && s.indexOf(G.sicht) >= 0) return G.sicht;
    return s[0] || 0;
  }
  function seitenName(a, sq) { var s = A.seiten(a), i = s.indexOf(sq); return s.length > 1 ? 'Seite ' + (i + 1) : (a.el[sq - 1].tagName === 'body' ? 'Dokument' : 'Seite'); }
  function grundDoc() { return offen() ? true : 'Das Original lädt noch.'; }
  function hlDa() { return A.hlZahl(O().analyse()) ? true : 'Die Datei hat keine Hilfslinien (data-lw-hilfslinien).'; }
  function dialogMass(titel, felder, knopf) {   // felder: [{k, text, wert, min, max, schritt}] -> Promise<{k: zahl}|null>
    return new Promise(function (ok) {
      var el = ui.el, ein = {}, fertig = false;
      var inhalt = el('div', { class: 'lw-feldgruppe' }, felder.map(function (f) {
        var i = el('input', { class: 'lw-eingabe', type: 'number', step: String(f.schritt || 0.5), min: f.min != null ? String(f.min) : null, max: f.max != null ? String(f.max) : null, value: f.wert != null ? String(f.wert) : '', placeholder: f.leer || '' });
        i.setAttribute('data-feld', f.k); ein[f.k] = i;
        return el('label', { class: 'lw-feld' }, [el('span', { text: f.text }), i]);
      }));
      ui.dialog({ titel: titel, breite: 460, inhalt: inhalt, eingabe: true, beimSchliessen: function () { if (!fertig) ok(null); }, knoepfe: [
        { text: 'Abbrechen', art: 'ghost', aktion: function () { fertig = true; ok(null); } },
        { text: knopf, art: 'haupt', aktion: function () { var r = {}; Object.keys(ein).forEach(function (k) { var v = String(ein[k].value || '').replace(',', '.').trim(); r[k] = v === '' ? null : parseFloat(v); }); fertig = true; ok(r); } }
      ] });
    });
  }

  /* ---------- Befehle: Hilfslinien ---------- */
  def('hilfslinie.neu', grundDoc, function (arg) {
    var sq = seiteJetzt(arg); if (!sq) { toast(TX.seite); return false; }
    if (arg && typeof arg === 'object' && arg.achse) { var r0 = schreibe('Hilfslinie hinzufügen', A.hlNeu(O().analyse(), sq, arg.achse, arg.pos)); if (r0 && !an('hlZeigen')) setze('hlZeigen', true); return r0; }
    var a0 = O().analyse();
    return dialogMass('Hilfslinie hinzufügen (' + seitenName(a0, sq) + ')', [{ k: 'x', text: 'Senkrechte Linie, von links (mm)', leer: 'leer lassen = keine', min: 0 }, { k: 'y', text: 'Waagrechte Linie, von oben (mm)', leer: 'leer lassen = keine', min: 0 }], 'Hinzufügen').then(function (r) {
      if (!r) return false;
      var a = O().analyse(), src = a.src;
      ['x', 'y'].forEach(function (k) { if (r[k] == null || isNaN(r[k])) return; var s = A.hlNeu(Q().analysiere(src), sq, k, r[k]); if (typeof s === 'string') src = s; else if (TX[s.fehler]) toast(TX[s.fehler]); });
      if (src === a.src) { toast('Gib ein Mass innerhalb der Seite ein.'); return false; }
      var ok = schreibe('Hilfslinie hinzufügen', src); if (ok && !an('hlZeigen')) setze('hlZeigen', true); return ok;
    });
  });
  function linieWaehlen(titel, fn) {
    var a = O().analyse(), sq = seiteJetzt(), l = A.hlLies(R.attr(a, sq, A.MARKER.hl));
    if (!l.length) { toast('Auf dieser Seite gibt es keine Hilfslinien.'); return false; }
    var anker = document.activeElement, rr = anker && anker.getBoundingClientRect ? anker.getBoundingClientRect() : { left: 200, bottom: 200 };
    ui.menu(rr.left, rr.bottom + 6, l.map(function (x, i) { return { text: (x.achse === 'x' ? 'Senkrecht ' : 'Waagrecht ') + String(x.pos).replace('.', ',') + ' mm', aktion: function () { fn(sq, i, x); } }; }), { titel: titel });
    return true;
  }
  def('hilfslinie.setze', hlDa, function (arg) {
    if (arg && typeof arg === 'object' && arg.pos != null) { var sq = seiteJetzt(arg), i = arg.i != null ? +arg.i : +arg.id; return schreibe('Hilfslinie verschieben', A.hlSetze(O().analyse(), sq, i, +arg.pos)); }
    return linieWaehlen('Hilfslinie verschieben', function (sq, i, x) {
      dialogMass('Hilfslinie verschieben', [{ k: 'pos', text: (x.achse === 'x' ? 'Von links' : 'Von oben') + ' (mm)', wert: x.pos, min: 0 }], 'Verschieben').then(function (r) { if (r && r.pos != null) schreibe('Hilfslinie verschieben', A.hlSetze(O().analyse(), sq, i, r.pos)); });
    });
  });
  def('hilfslinie.loeschen', hlDa, function (arg) {
    if (arg && typeof arg === 'object' && (arg.i != null || arg.id != null)) return schreibe('Hilfslinie löschen', A.hlWeg(O().analyse(), seiteJetzt(arg), arg.i != null ? +arg.i : +arg.id));
    return linieWaehlen('Hilfslinie löschen', function (sq, i) { schreibe('Hilfslinie löschen', A.hlWeg(O().analyse(), sq, i)); });
  });
  def('hilfslinien.loeschen', function () { var g = grundDoc(); if (g !== true) return g; var a = O().analyse(), sq = seiteJetzt(); return sq && R.attr(a, sq, A.MARKER.hl) != null ? true : 'Diese Seite hat keine Hilfslinien.'; },
    function (arg) { return schreibe('Alle Hilfslinien der Seite löschen', A.hlAlleWeg(O().analyse(), seiteJetzt(arg))); });
  function schalter(id, k, texte) {
    def(id, grundDoc, function () { var j = setze(k, !an(k)); toast(j ? texte[0] : texte[1], 'ok'); return true; }, { gedrueckt: function () { return an(k); } });
  }
  schalter('hilfslinien.zeigen', 'hlZeigen', ['Hilfslinien eingeblendet. Ziehe sie aus dem Lineal auf die Seite; Elemente rasten beim freien Verschieben daran ein.', 'Hilfslinien ausgeblendet. Sie rasten jetzt auch nichts ein.']);
  schalter('hilfslinien.sperren', 'gesperrt', ['Hilfslinien gesperrt: Sie lassen sich nicht mehr anfassen, rasten aber weiter ein.', 'Hilfslinien entsperrt.']);

  /* ---------- Raster und Grundlinien ---------- */
  def('raster.zeigen', grundDoc, function () { var j = setze('rasterAn', !an('rasterAn')); toast(j ? 'Raster eingeblendet (' + String(A.raster(O().analyse())).replace('.', ',') + ' mm). Eingerastet wird nur mit «Am Raster ausrichten».' : 'Raster ausgeblendet.', 'ok'); return true; }, { gedrueckt: function () { return an('rasterAn'); } });
  def('raster.ausrichten', grundDoc, function () { var j = setze('fang', !an('fang')); toast(j ? 'Am Raster ausrichten ist an: Beim freien Verschieben rastet das Element am Raster ein (' + String(A.raster(O().analyse())).replace('.', ',') + ' mm), auch wenn das Raster nicht angezeigt wird. Mit Alt ziehst du frei.' : 'Am Raster ausrichten ist aus.', 'ok'); return true; }, { gedrueckt: function () { return an('fang'); } });
  def('raster.einstellen', grundDoc, function (arg) {
    var go = function (v) { var a = O().analyse(), neu = A.rasterSetze(a, v); if (neu === a.src) { if (!an('rasterAn')) setze('rasterAn', true); return true; } var ok = schreibe('Rasterabstand einstellen', neu); if (ok && !an('rasterAn')) setze('rasterAn', true); return ok; };
    if (arg && typeof arg === 'object' && arg.abstand != null) return go(arg.abstand);
    return dialogMass('Raster einstellen', [{ k: 'abstand', text: 'Abstand der Rasterlinien (mm)', wert: A.raster(O().analyse()), min: A.RASTER.min, max: A.RASTER.max, schritt: 1 }], 'Übernehmen').then(function (r) { return r && r.abstand != null ? go(r.abstand) : false; });
  });
  def('grundlinie.zeigen', grundDoc, function () { var j = setze('grundAn', !an('grundAn')); toast(j ? 'Grundlinienraster eingeblendet (' + String(A.grund(O().analyse())).replace('.', ',') + ' pt), ab dem Inhalt jeder Seite.' : 'Grundlinienraster ausgeblendet.', 'ok'); return true; }, { gedrueckt: function () { return an('grundAn'); } });
  def('grundlinie.einstellen', grundDoc, function (arg) {
    var go = function (v) { var a = O().analyse(), neu = A.grundSetze(a, v); if (neu === a.src) { if (!an('grundAn')) setze('grundAn', true); return true; } var ok = schreibe('Grundlinienraster ändern', neu); if (ok && !an('grundAn')) setze('grundAn', true); return ok; };
    if (arg && typeof arg === 'object' && arg.abstand != null) return go(arg.abstand);
    return dialogMass('Grundlinienraster einstellen', [{ k: 'abstand', text: 'Abstand der Grundlinien (pt)', wert: A.grund(O().analyse()), min: A.GRUND.min, max: A.GRUND.max, schritt: 0.5 }], 'Übernehmen').then(function (r) { return r && r.abstand != null ? go(r.abstand) : false; });
  });

  /* ---------- Lineal, Absatzmarken, Wellen ---------- */
  schalter('lineal.zeigen', 'lineal', ['Lineal eingeblendet. Ziehe die Marken für die Einzüge des gewählten Absatzes; aus dem Lineal ziehst du Hilfslinien.', 'Lineal ausgeblendet.']);
  schalter('ansicht.absatzmarken', 'marken', ['Absatzmarken eingeblendet: ¶ Absatz, ↵ Zeilenumbruch, · Leerzeichen, ° geschütztes Leerzeichen, → Tab. Sie stehen nur auf dem Bildschirm.', 'Absatzmarken ausgeblendet.']);
  def('sprache.wellen', grundDoc, function () {
    var j = setze('wellen', !an('wellen'));
    if (j) spBereit().then(null, function () { toast('Die Rechtschreibprüfung liess sich nicht laden.', 'fehler'); });
    toast(j ? 'Wellenlinien sind ein: Unbekannte Wörter bekommen eine Linie. Rechtsklick auf das Wort zeigt Vorschläge.' : 'Wellenlinien sind aus.', 'ok');
    return true;
  }, { gedrueckt: function () { return an('wellen'); } });

  /* ---------- Navigation und Auswahlbereich (Abschnitte in der rechten Spalte, 35f) ---------- */
  function P() { return LW.hoPanel; }
  function panelNeu() {
    if (!P() || !P().abschnitt) return;
    P().abschnitt('g-navigation', navAbschnitt, true);
    P().abschnitt('g-auswahl', auswAbschnitt, true);
  }
  function kasten(titel, kinder, zu) {
    var el = ui.el, k = el('section', { class: 'lw-ho-abschnitt', 'data-ho-anzeige': titel === 'Navigation' ? 'navigation' : 'auswahlbereich' }, [el('h3', { text: titel })].concat(kinder));
    var x = ui.symbolknopf ? ui.symbolknopf('schliessen', titel + ' schliessen', zu) : ui.knopf('Schliessen', 'ghost', zu);
    k.firstChild.appendChild(x);
    return k;
  }
  function navAbschnitt() {
    if (!G.nav || !offen()) return null;
    var el = ui.el, a = O().analyse(), g = A.gliederung(a), s = A.seiten(a), w = O().wahl(), wq = w && w.q ? w.q : 0;
    var liste = el('ul', { class: 'lw-ho-nav', role: 'tree', 'aria-label': 'Überschriften' }, g.map(function (h) {
      var b = el('button', { type: 'button', class: 'lw-ho-nav-ziel', 'data-q': String(h.q), style: 'padding-left:' + ((h.ebene - 1) * 12 + 4) + 'px', 'aria-current': h.q === wq ? 'true' : null, text: (h.text || '(ohne Text)') + (h.seite ? '  · S. ' + h.seite : '') });
      b.addEventListener('click', function () { O().sende({ art: 'anzeige', was: 'zeige', q: h.q }); O().waehle(h.q, true); });
      return el('li', { role: 'treeitem', 'aria-level': String(h.ebene) }, [b]);
    }));
    var kinder = [g.length ? liste : el('p', { class: 'lw-text-leise', text: 'Die Datei hat keine Überschriften (h1–h6).' })];
    if (s.length > 1) {
      kinder.push(el('h4', { text: 'Seiten' }));
      kinder.push(el('div', { class: 'lw-ho-nav-seiten' }, s.map(function (q, i) { var b = el('button', { type: 'button', class: 'lw-knopf lw-knopf--ghost', 'data-q': String(q), 'aria-current': q === G.sicht ? 'true' : null, text: String(i + 1) }); b.addEventListener('click', function () { O().waehle(q, true); }); return b; })));
    }
    return kasten('Navigation', kinder, function () { G.nav = false; panelNeu(); auf(); });
  }
  function mehrUm(q) {   // wie Shift-Klick in der Ansicht (35o ho-wahl mit dazu)
    var i = B.mehr.indexOf(q);
    if (i >= 0) B.mehr.splice(i, 1); else { var w = O().wahl(); if (!B.mehr.length && w && w.q && w.q !== q) B.mehr.push(w.q); B.mehr.push(q); }
    auf(); panelNeu();
  }
  function auf() { try { if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { /* weiter */ } }
  function mitElement(q, id) { O().waehle(q); setTimeout(function () { B.fuehre(id); }, 30); }
  function auswAbschnitt() {
    if (!G.ausw || !offen()) return null;
    var el = ui.el, a = O().analyse(), w = O().wahl(), wq = w && w.q ? w.q : 0, sq = (wq && A.seiteVon(a, wq)) || seiteJetzt();
    if (!sq) return kasten('Auswahlbereich', [el('p', { class: 'lw-text-leise', text: TX.seite })], function () { G.ausw = false; panelNeu(); });
    var l = A.elemente(a, sq).reverse();   // oberstes (zuletzt in der Datei) zuerst, wie im Werkzeug
    var ziehQ = 0;
    var zeilen = l.map(function (x) {
      var name = x.name || (x.tag + (x.id ? '#' + x.id : x.klassen ? '.' + x.klassen.split(' ')[0] : '')) + (x.text ? ' – ' + x.text : '');
      var gew = x.q === wq || B.mehr.indexOf(x.q) >= 0;
      var haupt = el('button', { type: 'button', class: 'lw-ho-ausw-name', 'data-q': String(x.q), 'aria-pressed': gew ? 'true' : 'false', title: 'Klick: wählen · Umschalt/⌘: dazu · Doppelklick: umbenennen', text: name });
      haupt.addEventListener('click', function (e) { if (e.shiftKey || e.metaKey || e.ctrlKey) mehrUm(x.q); else { B.mehr = []; O().waehle(x.q, true); } });
      haupt.addEventListener('dblclick', function () { ui.eingabe('Element umbenennen', 'Name im Auswahlbereich (data-lw-name; leer = ohne Namen)', x.name, 'Umbenennen').then(function (v) { if (v != null) schreibe('Element umbenennen', A.umbenennen(O().analyse(), x.q, v)); }); });
      function sk(sym, titel, an0, fn) { var b = ui.symbolknopf(sym, titel, fn); b.setAttribute('aria-pressed', an0 ? 'true' : 'false'); return b; }
      var z = el('li', { class: 'lw-ho-ausw-zeile', draggable: 'true', 'data-q': String(x.q) }, [haupt,
        sk('auge', x.aus ? 'Einblenden' : 'Ausblenden', x.aus, function () { var a1 = O().analyse(); schreibe(x.aus ? 'Element einblenden' : 'Element ausblenden', R.attrsMitStil(a1, [x.q], A.MARKER.aus, x.aus ? null : '', 'ausgeblendet')); }),
        sk('schloss', x.gesperrt ? 'Entsperren' : 'Sperren', x.gesperrt, function () { mitElement(x.q, 'objekt.sperren'); }),
        sk('drucker', x.nichtDrucken ? 'Drucken' : 'Nicht drucken', x.nichtDrucken, function () { mitElement(x.q, 'objekt.nicht-drucken'); }),
        sk('seite-hoch', 'Nach vorn (in der Datei später)', false, function () { mitElement(x.q, 'objekt.runter'); }),
        sk('seite-runter', 'Nach hinten (in der Datei früher)', false, function () { mitElement(x.q, 'objekt.hoch'); })]);
      z.addEventListener('dragstart', function (e) { ziehQ = x.q; try { e.dataTransfer.setData('text/plain', String(x.q)); e.dataTransfer.effectAllowed = 'move'; } catch (e2) { /* egal */ } });
      z.addEventListener('dragover', function (e) { if (ziehQ && ziehQ !== x.q) { e.preventDefault(); } });
      z.addEventListener('drop', function (e) {
        e.preventDefault(); var von = ziehQ; ziehQ = 0; if (!von || von === x.q) return;
        var a1 = O().analyse();   // Liste: oben = später in der Datei. Auf eine Zeile fallen lassen = über ihr stehen = in der Datei nach ihr
        schreibe('Reihenfolge ändern', Q().verschiebe(a1, von, x.q, 'nach'), { umbruch: true, ansicht: 'struktur' });
      });
      if (gew) z.setAttribute('aria-current', 'true');
      return z;
    });
    var s = A.seiten(a);
    return kasten('Auswahlbereich', [el('p', { class: 'lw-text-leise', text: seitenName(a, sq) + (s.length > 1 ? ' von ' + s.length : '') + ' · ' + l.length + (l.length === 1 ? ' Element' : ' Elemente') + ' (oben = vorn)' }),
      el('ul', { class: 'lw-ho-ausw', 'aria-label': 'Elemente der Seite' }, zeilen)], function () { G.ausw = false; panelNeu(); auf(); });
  }
  def('navigation.zeigen', grundDoc, function () { G.nav = !G.nav; panelNeu(); auf(); toast(G.nav ? 'Navigation rechts: Überschriften und Seiten anklicken springt dorthin.' : 'Navigation geschlossen.', 'ok'); return true; }, { gedrueckt: function () { return G.nav; } });
  def('auswahlbereich.zeigen', grundDoc, function () { G.ausw = !G.ausw; panelNeu(); auf(); toast(G.ausw ? 'Auswahlbereich rechts: alle Elemente der Seite; Umschalt-Klick wählt mehrere, Ziehen ändert die Reihenfolge.' : 'Auswahlbereich geschlossen.', 'ok'); return true; }, { gedrueckt: function () { return G.ausw; } });
})();
