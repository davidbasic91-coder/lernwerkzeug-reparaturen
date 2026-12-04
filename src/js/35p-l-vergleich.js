/* nacht-cknoepfe2: W14 «Vergleichen» wie in Word (Auftrag 3 und Nachauftrag der Leitung 04.12.): die offene Original-HTML mit einer zweiten
   Fassung vergleichen (Fassung beim Öffnen oder eine gewählte HTML-Datei).
   Verglichen wird wie in Word absatzweise:
   - Text: Einheiten sind die Blöcke (p, h1–h6, li, td …) mit ihrem eigenen Text, dazu Bilder, Videos, SVG. Geänderte Blöcke werden gepaart.
   - Neue Elemente der anderen Fassung werden beim Annehmen als Element übernommen (das grösste ganz neue Element, mit seinem Leerraum davor),
     gelöschte als Element entfernt.
   - Gestaltung: Tag, Attribute (class, style …) und Zeichenformate im Block (b, i, span …) sowie die CSS-Regeln der Datei (je Selektor und @media).
   - Text vom Skript: die Zeichenketten in den Skripten (35q-Literale, auch JSON-Daten) mit Buchstaben.
   Unterschiede stehen rechts in der Spalte UND im Dokument selbst (Rahmen: gelöscht rot durchgestrichen, eingefügt grüne Marke an der Stelle,
   Gestaltung blauer Rahmen, CSS violett). Annehmen schreibt die andere Fassung an dieser Stelle in die Original-HTML (ein Schritt, Rückgängig
   byte-gleich), Ablehnen lässt die offene Fassung. Nach jedem Schritt wird neu verglichen; ein Eintrag ist «angenommen», wenn sein Unterschied
   nicht mehr besteht (Rückgängig macht ihn wieder offen).
   Reine Hilfen (Tests): LW.hoVergleich.{ unterschiede(aktSrc, andereSrc) -> { liste, zuViele }, annehmen(src, u) -> src | { fehler },
   alleAnnehmen(src, liste) -> { src, angenommen, fehler }, status(a, u), marken(liste) } */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var V = LW.hoVergleich = {};
  function Q() { return LW.hoQuelle; }

  /* ---------- Bausteine ---------- */
  var BLOCK = {}, MEDIEN = { img: 1, video: 1, audio: 1, iframe: 1, svg: 1, hr: 1, object: 1, embed: 1, canvas: 1, picture: 1 };
  ('p h1 h2 h3 h4 h5 h6 li dt dd td th caption figcaption blockquote pre title legend label summary button option div section article aside header ' +
    'footer nav main figure form fieldset details table tr thead tbody tfoot ul ol dl body address textarea').split(' ').forEach(function (t) { BLOCK[t] = 1; });
  V.BLOCK = BLOCK;
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function ort(n) { return n && n.sourceCodeLocation; }
  function start(n) { return ort(n).startOffset; }
  function ausschnitt(a, n) { return Q().ausschnitt(a, n.lwQ); }
  function innenRoh(a, n) { var L = ort(n); return L && L.startTag && L.endTag ? a.src.slice(L.startTag.endOffset, L.endTag.startOffset) : null; }
  function leerVor(a, n) { var s = start(n), m = /[ \t\r\n]*$/.exec(a.src.slice(Math.max(0, s - 200), s)); return m ? m[0] : ''; }
  function attrText(n) { return (n.attrs || []).map(function (x) { return x.name + '=' + x.value; }).sort().join('\u0001'); }
  function attrMap(n) { var o = {}; (n.attrs || []).forEach(function (x) { o[x.name] = x.value; }); return o; }
  function blockVon(n) { for (; n && n.tagName; n = n.parentNode) if (BLOCK[n.tagName]) return n; return null; }
  function hatVorfahr(n, tags) { for (n = n && n.parentNode; n && n.tagName; n = n.parentNode) if (tags[n.tagName]) return true; return false; }
  function geschwister(n, d) { var p = n.parentNode, l = p && p.childNodes, i = l ? l.indexOf(n) : -1; return i < 0 ? null : l[i + d] || null; }   // parse5 kennt kein previousSibling
  function tiefe(n) { var d = 0; for (; n && n.tagName; n = n.parentNode) d++; return d; }
  function istIn(n, s) { for (; n; n = n.parentNode) if (n === s) return true; return false; }
  function einfach(n) {   // keine Blöcke darin, Endtag in der Quelle: Inneres darf als Ganzes ersetzt werden
    if (!ort(n) || !ort(n).endTag) return false;
    var ok = true;
    (function lauf(k) { (k.childNodes || []).forEach(function (c) { if (!ok || !c.tagName) return; if (BLOCK[c.tagName] || c.tagName === 'template') { ok = false; return; } lauf(c); }); })(n);
    return ok;
  }
  function textVon(n) { var s = ''; (function lauf(k) { (k.childNodes || []).forEach(function (c) { if (c.nodeName === '#text') s += c.value; else if (c.tagName && !/^(script|style|template)$/.test(c.tagName)) lauf(c); }); })(n); return norm(s); }
  var KOPF = { head: 1 }, SVG = { svg: 1 };

  /* Einheiten einer Fassung: [{ el, art: 'text'|'medium', key, text, texte:[alleTexte-Einträge], pos }] */
  function einheiten(a) {
    var map = new Map(), aus = [];
    Q().alleTexte(a).forEach(function (t) {
      if (!t.q || t.i < 0 || t.s == null) return;
      var p = a.el[t.q - 1]; if (!p || /^(script|style|template|noscript)$/.test(p.tagName)) return;
      if (p.tagName === 'svg' || hatVorfahr(p, SVG) || MEDIEN[p.tagName]) return;   // Text in SVG gehört zur Einheit «svg»
      var b = blockVon(p); if (!b) return;
      if (hatVorfahr(b, KOPF) && b.tagName !== 'title') return;
      var u = map.get(b);
      if (!u) { u = { el: b, art: 'text', texte: [], pos: t.s }; map.set(b, u); aus.push(u); }
      u.texte.push(t);
    });
    a.el.forEach(function (n) {
      if (!MEDIEN[n.tagName] || hatVorfahr(n, SVG) || hatVorfahr(n, KOPF) || !ort(n)) return;
      if (n.tagName === 'img' && n.parentNode && n.parentNode.tagName === 'picture') return;
      var m = attrMap(n), k = n.tagName === 'svg' ? norm(ausschnitt(a, n)).slice(0, 4000) : (m.src || m.data || m.poster || '') + '|' + (m.alt || '');
      aus.push({ el: n, art: 'medium', key: '\u0001' + n.tagName + '|' + k, text: n.tagName === 'img' ? '[Bild' + (m.alt ? ': ' + m.alt : '') + ']' : '[' + n.tagName + ']', texte: [], pos: start(n) });
    });
    aus.forEach(function (u) { if (u.art === 'text') { u.text = norm(u.texte.map(function (t) { return t.wert; }).join('')); u.key = u.text; } });
    aus = aus.filter(function (u) { return u.art === 'medium' || u.text; });
    aus.sort(function (x, y) { return x.pos - y.pos; });
    return aus;
  }

  /* Myers über Folgen: -> Schritte 'g'|'w'|'n' oder null (mehr als maxD Unterschiede) */
  function myers(A, B, maxD) {
    var n = A.length, m = B.length, max = Math.min(n + m, maxD), off = max + 1, v = new Int32Array(2 * max + 3), spur = [], d, k, x, y, fertig = false;
    for (d = 0; d <= max && !fertig; d++) {
      spur.push(v.slice());
      for (k = -d; k <= d; k += 2) {
        if (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) x = v[off + k + 1]; else x = v[off + k - 1] + 1;
        y = x - k;
        while (x < n && y < m && A[x] === B[y]) { x++; y++; }
        v[off + k] = x;
        if (x >= n && y >= m) { fertig = true; break; }
      }
    }
    if (!fertig) return null;
    var aus = [], x2 = n, y2 = m;
    for (var dd = spur.length - 1; dd >= 0 && (x2 > 0 || y2 > 0); dd--) {
      var vv = spur[dd], kk = x2 - y2, pk;
      if (dd === 0) { while (x2 > 0 && y2 > 0) { aus.push('g'); x2--; y2--; } break; }
      if (kk === -dd || (kk !== dd && vv[off + kk - 1] < vv[off + kk + 1])) pk = kk + 1; else pk = kk - 1;
      var px = vv[off + pk], py = px - pk;
      while (x2 > px && y2 > py) { aus.push('g'); x2--; y2--; }
      if (x2 === px) { aus.push('n'); y2--; } else { aus.push('w'); x2--; }
    }
    return aus.reverse().join('');
  }
  function folge(A, B) {   // gleicher Anfang/Ende abschneiden, dann Myers; -> { sch, zuViele }
    var vorn = 0, hinten = 0;
    while (vorn < A.length && vorn < B.length && A[vorn] === B[vorn]) vorn++;
    while (hinten < A.length - vorn && hinten < B.length - vorn && A[A.length - 1 - hinten] === B[B.length - 1 - hinten]) hinten++;
    var mA = A.slice(vorn, A.length - hinten), mB = B.slice(vorn, B.length - hinten), sch = myers(mA, mB, 4000), zuViele = false;
    if (sch == null) { zuViele = true; sch = ''; for (var z = 0; z < Math.max(mA.length, mB.length); z++) sch += z < mA.length && z < mB.length ? 'x' : z < mA.length ? 'w' : 'n'; }
    return { sch: new Array(vorn + 1).join('g') + sch + new Array(hinten + 1).join('g'), zuViele: zuViele };
  }
  function woerterMenge(s) { var o = {}; (String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).forEach(function (w) { o[w] = 1; }); return o; }
  function aehnlich(x, y) {
    if (x.art !== y.art) return 0;
    if (x.art === 'medium') return x.el.tagName === y.el.tagName ? 0.5 : 0;
    var a = woerterMenge(x.text), b = woerterMenge(y.text), na = 0, nb = 0, g = 0, k;
    for (k in a) { na++; if (b[k]) g++; }
    for (k in b) nb++;
    return na + nb ? 2 * g / (na + nb) : (x.text === y.text ? 1 : 0);
  }
  /* Läufe aus w/n/x: monoton paaren, wenn ähnlich genug (Word paart geänderte Absätze) */
  function paare(UA, UB, sch) {
    var paar = [], nurA = [], nurB = [], ia = 0, ib = 0, p = 0;
    while (p < sch.length) {
      if (sch[p] === 'g') { paar.push([UA[ia++], UB[ib++], true]); p++; continue; }
      var wA = [], wB = [];
      while (p < sch.length && sch[p] !== 'g') { if (sch[p] === 'w' || sch[p] === 'x') wA.push(UA[ia++]); if (sch[p] === 'n' || sch[p] === 'x') wB.push(UB[ib++]); p++; }
      var i = 0, j = 0;
      while (i < wA.length && j < wB.length) {
        var s = aehnlich(wA[i], wB[j]);
        if (s >= 0.34 || (wA.length === 1 && wB.length === 1 && s > 0)) { paar.push([wA[i++], wB[j++], false]); continue; }
        var sB = j + 1 < wB.length ? aehnlich(wA[i], wB[j + 1]) : 0, sA = i + 1 < wA.length ? aehnlich(wA[i + 1], wB[j]) : 0;
        if (sB >= sA && sB >= 0.34) nurB.push(wB[j++]);
        else if (sA >= 0.34) nurA.push(wA[i++]);
        else if (wA[i].art === 'text' && wB[j].art === 'text' && wA[i].el.tagName === wB[j].el.tagName) paar.push([wA[i++], wB[j++], false]);   // gleiche Stelle, gleiche Art: geänderter Absatz (wie Word)
        else nurA.push(wA[i++]);
      }
      while (i < wA.length) nurA.push(wA[i++]);
      while (j < wB.length) nurB.push(wB[j++]);
    }
    return { paar: paar, nurA: nurA, nurB: nurB };
  }
  function teile(vorher, nachher) {
    var W = LW.vergleich && LW.vergleich.woerter;
    if (W) { try { return W(vorher, nachher); } catch (e) { /* unten */ } }
    return [{ art: 'weg', text: vorher }, { art: 'neu', text: nachher }].filter(function (t) { return t.text; });
  }
  function zaehle(units, flag) {   // je Element: Einheiten darunter (alle / mit flag)
    var ges = new Map(), mit = new Map();
    units.forEach(function (u) { for (var n = u.el; n && n.tagName; n = n.parentNode) { ges.set(n, (ges.get(n) || 0) + 1); if (u[flag]) mit.set(n, (mit.get(n) || 0) + 1); } });
    return { ges: ges, mit: mit };
  }
  function obersteGanz(u, z) {   // grösstes Element über u.el, dessen Einheiten alle neu (bzw. alle weg) sind; null = u.el selbst nicht ganz
    var n = u.el;
    if (z.ges.get(n) !== z.mit.get(n)) return null;
    while (n.parentNode && n.parentNode.tagName && !/^(body|html|head)$/.test(n.parentNode.tagName) && z.ges.get(n.parentNode) === z.mit.get(n.parentNode)) n = n.parentNode;
    return /^(body|html|head)$/.test(n.tagName) ? null : n;
  }
  var INLINE_NAMEN = { b: 'fett', strong: 'fett', i: 'kursiv', em: 'kursiv', u: 'unterstrichen', s: 'durchgestrichen', del: 'durchgestrichen', sub: 'tief', sup: 'hoch', mark: 'markiert', span: 'Zeichenformat', a: 'Link', code: 'Code', small: 'klein', br: 'Zeilenumbruch', font: 'Schrift' };
  function inlineListe(n) { var o = []; (function lauf(k) { (k.childNodes || []).forEach(function (c) { if (!c.tagName) return; o.push(c.tagName + (c.attrs && c.attrs.length ? '[' + attrText(c) + ']' : '')); lauf(c); }); })(n); return o.join(','); }

  /* ---------- Skript-Zeichenketten (35q) und JSON-Daten ---------- */
  function literale(a) {
    var aus = [], E = LW.hoErzeugt;
    if (E && E.literale) { try { E.literale(a).forEach(function (l) { aus.push({ s: l.s, e: l.e, wert: l.wert, q: l.q }); }); } catch (e) { /* ohne */ } }
    a.el.forEach(function (n, k) {
      if (n.tagName !== 'script') return;
      var typ = (n.attrs || []).filter(function (x) { return x.name === 'type'; })[0];
      if (!typ || !/json/i.test(typ.value)) return;
      var r = Q().rohtext(a, k + 1); if (r.fehler) return;
      var re = /"(?:[^"\\\n]|\\.)*"/g, m;
      while ((m = re.exec(r.text))) { var w; try { w = JSON.parse(m[0]); } catch (e) { continue; } if (aus.some(function (x) { return x.s === r.s + m.index; })) continue; aus.push({ s: r.s + m.index, e: r.s + m.index + m[0].length, wert: w, q: k + 1 }); }
    });
    aus.sort(function (x, y) { return x.s - y.s; });
    return aus.filter(function (l) { return /\p{L}{2,}/u.test(l.wert); });
  }

  /* ---------- CSS-Regeln ---------- */
  function regeln(a) {
    var C = LW.hoCss; if (!C || !C.regeln) return [];
    var zahl = {}, aus = [];
    try {
      C.regeln(a).forEach(function (r) {
        if (r.s == null || r.e == null) return;
        var k0 = (r.media || '') + '|' + norm(r.selektor); zahl[k0] = (zahl[k0] || 0) + 1;
        aus.push({ key: k0 + '#' + zahl[k0], media: r.media || '', sel: norm(r.selektor), s: r.s, e: r.e, styleQ: r.styleQ,
          dekl: (r.eigenschaften || []).map(function (p) { return p.name.toLowerCase() + ': ' + norm(p.wert) + (p.wichtig ? ' !important' : ''); }).join('; ') });
      });
    } catch (e) { /* ohne Regeln */ }
    return aus;
  }

  /* ---------- Unterschiede ---------- */
  V.unterschiede = function (aktSrc, andereSrc) {
    var a = Q().analysiere(aktSrc), b = Q().analysiere(andereSrc), UA = einheiten(a), UB = einheiten(b);
    var f = folge(UA.map(function (u) { return u.key; }), UB.map(function (u) { return u.key; })), pr = paare(UA, UB, f.sch);
    var liste = [], partner = new Map();
    function eintrag(o) { o.andere = andereSrc; liste.push(o); }
    pr.paar.forEach(function (p) { partner.set(p[1], p[0]); p[1].gepaart = true; p[0].gepaart = true; });
    pr.nurA.forEach(function (u) { u.weg = true; }); pr.nurB.forEach(function (u) { u.neu = true; });
    /* gepaarte Blöcke: Text geändert, Gestaltung geändert */
    pr.paar.forEach(function (p) {
      var x = p[0], y = p[1];
      if (x.art === 'text' && x.key !== y.key) {
        eintrag({ art: 'geaendert', key: 'g' + y.el.lwQ, q: x.el.lwQ, pos: x.pos, vorher: x.text, nachher: y.text, teile: teile(x.text, y.text), tag: x.el.tagName });
      }
      var fm = [], tagAnders = x.el.tagName !== y.el.tagName, attrAnders = attrText(x.el) !== attrText(y.el);
      var innenAnders = x.art === 'text' && x.key === y.key && einfach(x.el) && einfach(y.el) && inlineListe(x.el) !== inlineListe(y.el);
      if (tagAnders) fm.push('<' + x.el.tagName + '> → <' + y.el.tagName + '>');
      if (attrAnders) {
        var ma = attrMap(x.el), mb = attrMap(y.el), namen = {}; Object.keys(ma).concat(Object.keys(mb)).forEach(function (k) { namen[k] = 1; });
        Object.keys(namen).sort().forEach(function (k) { if (ma[k] !== mb[k]) fm.push(k + ': ' + (ma[k] == null ? '–' : '«' + String(ma[k]).slice(0, 60) + '»') + ' → ' + (mb[k] == null ? '–' : '«' + String(mb[k]).slice(0, 60) + '»')); });
      }
      if (innenAnders) {
        var ia = inlineListe(x.el), ib = inlineListe(y.el), wa = {}, wb = {};
        ia.split(',').forEach(function (t) { if (t) wa[INLINE_NAMEN[t.split('[')[0]] || t.split('[')[0]] = 1; }); ib.split(',').forEach(function (t) { if (t) wb[INLINE_NAMEN[t.split('[')[0]] || t.split('[')[0]] = 1; });
        var dazu = Object.keys(wb).filter(function (k) { return !wa[k]; }), weg = Object.keys(wa).filter(function (k) { return !wb[k]; });
        var anders = '';
        if (!dazu.length && !weg.length) {   // gleiche Formate, andere Attribute (z. B. class an <a>)
          var la = ia.split(','), lb = ib.split(','), d = [];
          for (var z = 0; z < Math.max(la.length, lb.length); z++) if (la[z] !== lb[z]) d.push('<' + String(lb[z] || la[z]).split('[')[0] + '> ' + String(lb[z] || '').replace(/^[^\[]*\[?|\]$/g, '').replace(/\u0001/g, ', ').slice(0, 80));
          anders = d.length ? ': ' + d.slice(0, 3).join('; ') : ' anders';
        }
        fm.push('Zeichenformat im Text' + (dazu.length ? ': ' + dazu.join(', ') + ' dazu' : '') + (weg.length ? (dazu.length ? '; ' : ': ') + weg.join(', ') + ' weg' : '') + anders);
      }
      if (fm.length) eintrag({ art: 'format', key: 'f' + y.el.lwQ, q: x.el.lwQ, pos: x.pos + 0.5, vorher: x.text, nachher: y.text, beschreibung: fm, innen: innenAnders, tag: x.el.tagName,
        teile: [{ art: 'gleich', text: x.text }] });
    });
    /* nur in der anderen Fassung: grösstes ganz neues Element */
    var zB = zaehle(UB, 'neu'), gesehenB = new Set();
    pr.nurB.forEach(function (u) {
      var T = obersteGanz(u, zB);
      if (T && gesehenB.has(T)) return;
      if (T) gesehenB.add(T);
      var anker = ankerFuer(a, b, T || u.el, UB, partner), text = T ? textVon(T) : u.text;
      if (!anker) return;
      eintrag({ art: 'neu', key: 'n' + (T || u.el).lwQ + (T ? '' : 't'), q: anker.q, wo: anker.wo, pos: anker.pos, vorher: '', nachher: text || u.text, tag: (T || u.el).tagName,
        teile: [{ art: 'neu', text: text || u.text }], element: !!T, bq: (T || u.el).lwQ });
    });
    /* nur in der offenen Fassung: grösstes ganz gelöschtes Element */
    var zA = zaehle(UA, 'weg'), gesehenA = new Set(), wz = {};
    pr.nurA.forEach(function (u) {
      var T = obersteGanz(u, zA);
      if (T && gesehenA.has(T)) return;
      if (T) gesehenA.add(T);
      var text = T ? textVon(T) : u.text, k0 = 'w' + (T || u.el).tagName + '|' + (T ? '' : 't') + (text || u.key).slice(0, 200); wz[k0] = (wz[k0] || 0) + 1;
      eintrag({ art: 'weg', key: k0 + '#' + wz[k0], q: (T || u.el).lwQ, pos: T ? start(T) : u.pos, vorher: text || u.text, nachher: '', tag: (T || u.el).tagName, element: !!T,
        teile: [{ art: 'weg', text: text || u.text }] });
    });
    /* Text vom Skript: Zeichenketten der Skripte */
    var LA = literale(a), LB = literale(b), fl = folge(LA.map(function (l) { return l.wert; }), LB.map(function (l) { return l.wert; })), ia = 0, ib = 0, p = 0, sk = 0;
    while (p < fl.sch.length) {
      if (fl.sch[p] === 'g') { ia++; ib++; p++; continue; }
      var wA = [], wB = [];
      while (p < fl.sch.length && fl.sch[p] !== 'g') { if (fl.sch[p] !== 'n') wA.push(ia++); if (fl.sch[p] !== 'w') wB.push(ib++); p++; }
      for (var k = 0; k < Math.min(wA.length, wB.length); k++) {
        var la = LA[wA[k]], lb = LB[wB[k]];
        eintrag({ art: 'skript', key: 's' + wB[k], pos: la.s, vorher: la.wert, nachher: lb.wert, teile: teile(la.wert, lb.wert), q: la.q });
      }
      sk += Math.abs(wA.length - wB.length);
    }
    /* Gestaltung: CSS-Regeln je @media und Selektor */
    var RA = regeln(a), RB = regeln(b), ka = {}, kb = {};
    RA.forEach(function (r) { ka[r.key] = r; }); RB.forEach(function (r) { kb[r.key] = r; });
    RB.forEach(function (r) {
      var x = ka[r.key];
      if (x && x.dekl !== r.dekl) eintrag({ art: 'css', key: 'c' + r.key, pos: x.s, sel: r.sel, media: r.media, vorher: x.dekl, nachher: r.dekl, teile: teile(x.dekl, r.dekl) });
      else if (!x) eintrag({ art: 'css', key: 'c' + r.key, pos: cssAnker(a, RA, ka, RB, r).pos, sel: r.sel, media: r.media, vorher: '', nachher: r.dekl, teile: [{ art: 'neu', text: r.sel + ' { ' + r.dekl + ' }' }], neuRegel: true });
    });
    RA.forEach(function (r) { if (!kb[r.key]) eintrag({ art: 'css', key: 'c' + r.key, pos: r.s, sel: r.sel, media: r.media, vorher: r.dekl, nachher: '', teile: [{ art: 'weg', text: r.sel + ' { ' + r.dekl + ' }' }], wegRegel: true }); });
    liste.sort(function (x, y) { return x.pos - y.pos; });
    liste.forEach(function (u, i) { u.nr = i + 1; });
    return { liste: liste, zuViele: f.zuViele || fl.zuViele, einheitenA: UA.length, einheitenB: UB.length, skriptRest: sk };
  };
  /* Ort für ein neues Element T (in b) in a: nach dem Gegenstück des vorigen Geschwisters mit gepaarter Einheit, sonst vor dem nächsten */
  function ankerFuer(a, b, T, UB, partner) {
    function letzteGepaarte(S, rueck) {
      var l = UB.filter(function (u) { return partner.has(u) && istIn(u.el, S); });
      return l.length ? l[rueck ? l.length - 1 : 0] : null;
    }
    function gegen(u, S) {   // Element in a auf der Höhe von S
      var ua = partner.get(u).el, n = ua, d = tiefe(u.el) - tiefe(S);
      for (var k = 0; k < d && n.parentNode && n.parentNode.tagName; k++) n = n.parentNode;
      return n.tagName === S.tagName && !/^(body|html|head)$/.test(n.tagName) ? n : ua;
    }
    var S, u;
    for (S = geschwister(T, -1); S; S = geschwister(S, -1)) { if (!S.tagName) continue; u = letzteGepaarte(S, true); if (u) { var n1 = gegen(u, S); return { q: n1.lwQ, wo: 'nach', pos: start(n1) + ausschnitt(a, n1).length - 0.1, ws: leerVor(b, T) }; } }
    for (S = geschwister(T, 1); S; S = geschwister(S, 1)) { if (!S.tagName) continue; u = letzteGepaarte(S, false); if (u) { var n2 = gegen(u, S); return { q: n2.lwQ, wo: 'vor', pos: start(n2) - 0.1, ws: leerVor(b, S) }; } }
    var vor = null, nach = null;
    UB.forEach(function (x) { if (!partner.has(x)) return; if (start(x.el) < start(T)) vor = x; else if (!nach) nach = x; });
    if (vor) { var e = partner.get(vor).el; return { q: e.lwQ, wo: 'nach', pos: start(e) + ausschnitt(a, e).length - 0.1, ws: leerVor(b, T) }; }
    if (nach) { var e2 = partner.get(nach).el; return { q: e2.lwQ, wo: 'vor', pos: start(e2) - 0.1, ws: leerVor(b, T) }; }
    var body = a.el.filter(function (n) { return n.tagName === 'body'; })[0];
    return body ? { q: body.lwQ, wo: 'ende', pos: a.src.length, ws: leerVor(b, T) } : null;
  }
  function cssAnker(a, RA, ka, RB, r) {   // neue Regel: nach der vorigen Regel derselben @media, die es in a gibt
    var i = RB.indexOf(r), k;
    for (k = i - 1; k >= 0; k--) if (RB[k].media === r.media && ka[RB[k].key]) return { pos: ka[RB[k].key].e, at: ka[RB[k].key].e, nach: true };
    for (k = i + 1; k < RB.length; k++) if (RB[k].media === r.media && ka[RB[k].key]) return { pos: ka[RB[k].key].s, at: ka[RB[k].key].s, nach: false };
    var st = a.el.filter(function (n) { return n.tagName === 'style'; });
    if (!st.length) return { pos: 0, at: -1 };
    var rt = Q().rohtext(a, st[st.length - 1].lwQ);
    return { pos: rt.e, at: rt.e, nach: true, media: r.media };
  }

  /* ---------- Annehmen ---------- */
  var cache = { a: null, b: null, r: null };
  function aktuell(src, andere) {   // Unterschiede für (src, andere), zwischengespeichert
    if (cache.a === src && cache.b === andere && cache.r) return cache.r;
    var r = V.unterschiede(src, andere); cache = { a: src, b: andere, r: r }; return r;
  }
  function suche(src, u) { var r = aktuell(src, u.andere); for (var k = 0; k < r.liste.length; k++) if (r.liste[k].key === u.key) return r.liste[k]; return null; }
  V.status = function (a, u) { if (u.abgelehnt) return 'abgelehnt'; return suche(typeof a === 'string' ? a : a.src, u) ? 'offen' : 'angenommen'; };
  var bCache = { src: null, a: null };
  function bAnalyse(src) { if (bCache.src !== src) bCache = { src: src, a: Q().analysiere(src) }; return bCache.a; }
  function anwenden(src, u) {
    var a = Q().analysiere(src), b = bAnalyse(u.andere), n, m;
    if (u.art === 'geaendert') {
      var x = a.el[u.q - 1], y = b.el[+u.key.slice(1) - 1];
      if (!x || !y) return { fehler: 'veraltet' };
      if (einfach(x) && einfach(y)) return Q().ersetzeInnen(a, u.q, innenRoh(b, y));
      /* Block mit Blöcken darin: eigene Textknoten der Reihe nach (wie bisher) */
      var ta = einheitVon(a, x), tb = einheitVon(b, y), s = src, k;
      for (k = ta.length - 1; k >= 0; k--) {
        var nach = k < tb.length ? tb[k].wert : '';
        if (k === ta.length - 1 && tb.length > ta.length) nach += tb.slice(ta.length).map(function (t) { return t.wert; }).join(' ');
        if (nach === ta[k].wert) continue;
        var r = Q().ersetzeText(Q().analysiere(s), ta[k].q, ta[k].i, ta[k].wert, nach); if (typeof r !== 'string') return r; s = r;
      }
      return s;
    }
    if (u.art === 'format') {
      var xa = a.el[u.q - 1], yb = b.el[+u.key.slice(1) - 1];
      if (!xa || !yb) return { fehler: 'veraltet' };
      var La = ort(xa), Lb = ort(yb), s2 = src;
      var stB = u.andere.slice(Lb.startTag.startOffset, Lb.startTag.endOffset);
      /* von hinten nach vorne: Endtag, Inneres, Starttag (alle Stellen aus derselben Analyse) */
      if (La.endTag && xa.tagName !== yb.tagName) s2 = s2.slice(0, La.endTag.startOffset) + '</' + yb.tagName + '>' + s2.slice(La.endTag.endOffset);
      if (u.innen && einfach(xa) && einfach(yb)) s2 = s2.slice(0, La.startTag.endOffset) + innenRoh(b, yb) + s2.slice(La.endTag.startOffset);
      s2 = s2.slice(0, La.startTag.startOffset) + stB + s2.slice(La.startTag.endOffset);
      return s2;
    }
    if (u.art === 'neu') {
      n = b.el[u.bq - 1]; if (!n) return { fehler: 'veraltet' };
      var roh = u.element ? ausschnitt(b, n) : '', ws = leerVor(b, n);
      if (!u.element) {   // Block mit gepaarten Blöcken darin: nur sein Text an den Nachbartext
        var anA = a.el[u.q - 1], tk = anA ? einheitVon(a, anA) : [];
        if (!tk.length) return { fehler: 'veraltet' };
        var t0 = u.wo === 'vor' ? tk[0] : tk[tk.length - 1], tr = /\s$/.test(t0.wert) ? '' : ' ';
        return Q().ersetzeText(a, t0.q, t0.i, t0.wert, u.wo === 'vor' ? u.nachher + ' ' + t0.wert : t0.wert + tr + u.nachher);
      }
      if (u.wo === 'nach') return Q().fuegeEin(a, u.q, ws + roh, 'nach');
      if (u.wo === 'vor') { m = b.el[u.bq - 1]; var nx = m && geschwister(m, 1), ws2 = ''; if (nx && nx.nodeName === '#text' && !/\S/.test(nx.value)) ws2 = nx.value; return Q().fuegeEin(a, u.q, roh + (ws2 || ws), 'vor'); }
      return Q().fuegeEin(a, u.q, ws + roh, 'ende');
    }
    if (u.art === 'weg') {
      n = a.el[u.q - 1]; if (!n) return { fehler: 'veraltet' };
      if (!u.element) {
        var tw = einheitVon(a, n), s3 = src;
        for (var j = tw.length - 1; j >= 0; j--) { var r3 = Q().ersetzeText(Q().analysiere(s3), tw[j].q, tw[j].i, tw[j].wert, ''); if (typeof r3 !== 'string') return r3; s3 = r3; }
        return s3;
      }
      var s0 = start(n), lv = leerVor(a, n).length, e0 = s0 + ausschnitt(a, n).length;
      return Q().ersetzeBereich(a, s0 - lv, e0, '');
    }
    if (u.art === 'skript') {
      var LA = literale(a), LB = literale(b), la = null, lb = LB[+u.key.slice(1)];
      var best = null; LA.forEach(function (l) { if (l.wert === u.vorher && (!best || Math.abs(l.s - u.pos) < Math.abs(best.s - u.pos))) best = l; });
      la = best;
      if (!la || !lb) return { fehler: 'veraltet' };
      return Q().ersetzeBereich(a, la.s, la.e, u.andere.slice(lb.s, lb.e));
    }
    if (u.art === 'css') {
      var RA = regeln(a), RB = regeln(b), ka = {}, rb = null, ra = null, key = u.key.slice(1);
      RA.forEach(function (r) { ka[r.key] = r; if (r.key === key) ra = r; }); RB.forEach(function (r) { if (r.key === key) rb = r; });
      if (ra && rb) return Q().ersetzeBereich(a, ra.s, ra.e, u.andere.slice(rb.s, rb.e));
      if (ra && !rb) {   // Regel weg, mit dem Leerraum ihrer Zeile
        var s4 = ra.s, e4 = ra.e, ls = src.lastIndexOf('\n', s4 - 1) + 1, le = src.indexOf('\n', e4);
        if (/^[ \t]*$/.test(src.slice(ls, s4)) && (le < 0 ? /^[ \t]*$/.test(src.slice(e4)) : /^[ \t\r]*$/.test(src.slice(e4, le)))) { s4 = ls; e4 = le < 0 ? src.length : le + 1; }
        return Q().ersetzeBereich(a, s4, e4, '');
      }
      if (!ra && rb) {
        var an = cssAnker(a, RA, ka, RB, rb), rohR = u.andere.slice(rb.s, rb.e), lvR = (/[ \t\r\n]*$/.exec(u.andere.slice(Math.max(0, rb.s - 120), rb.s)) || [''])[0];
        if (an.at < 0) { var hd = a.el.filter(function (x) { return x.tagName === 'head'; })[0]; if (!hd) return { fehler: 'ort' }; return Q().fuegeEin(a, hd.lwQ, '<style>' + (rb.media ? '@media ' + rb.media + ' { ' + rohR + ' }' : rohR) + '</style>', 'ende'); }
        if (an.media) rohR = '@media ' + an.media + ' {' + lvR + rohR + '\n}';
        return Q().ersetzeBereich(a, an.at, an.at, an.nach ? lvR + rohR : rohR + lvR);
      }
      return { fehler: 'veraltet' };
    }
    return { fehler: 'art' };
  }
  function einheitVon(a, el) { var l = einheiten(a).filter(function (u) { return u.el === el && u.art === 'text'; })[0]; return l ? l.texte : []; }
  V.annehmen = function (src, u) {
    src = typeof src === 'string' ? src : src.src;
    var jetzt = suche(src, u);
    if (!jetzt) return { fehler: 'veraltet' };
    return anwenden(src, jetzt);
  };
  /* Alle: einmal vergleichen, dann von hinten nach vorne anwenden (Stellen davor bleiben gültig: q zählt in Dokumentreihenfolge) */
  V.alleAnnehmen = function (src, liste) {
    var aus = src, n = 0, fehler = 0, keys = {};
    liste.forEach(function (u) { keys[u.key] = 1; });
    var jetzt = liste.length ? aktuell(src, liste[0].andere).liste.filter(function (u) { return keys[u.key]; }) : [];
    fehler = Object.keys(keys).length - jetzt.length;
    jetzt.slice().sort(function (x, y) { return y.pos - x.pos; }).forEach(function (u) { var r = anwenden(aus, u); if (typeof r === 'string') { if (r !== aus) n++; aus = r; } else fehler++; });
    return { src: aus, angenommen: n, fehler: fehler };
  };
  /* Marken für den Rahmen (Anzeige im Dokument selbst) */
  V.marken = function (liste) {
    return liste.slice(0, 400).map(function (u) {
      var m = { nr: u.nr, art: u.art, q: u.q || 0 };
      if (u.art === 'geaendert') { m.vorher = u.vorher; m.teile = u.teile; }
      else if (u.art === 'neu') { m.wo = u.wo; m.text = String(u.nachher).slice(0, 80); }
      else if (u.art === 'weg') m.text = String(u.vorher).slice(0, 80);
      else if (u.art === 'format') m.text = u.beschreibung.join('; ').slice(0, 120);
      else if (u.art === 'skript') { m.vorher = u.vorher; m.text = String(u.nachher).slice(0, 80); }
      else if (u.art === 'css') { m.sel = u.sel; m.text = (u.neuRegel ? 'neue Regel ' : u.wegRegel ? 'Regel weg ' : 'Regel ') + u.sel; }
      return m;
    });
  };

  /* ---------- Rahmen: Marken im Dokument ---------- */
  function rahmenFn(api) {
    var W = api.W, D = api.D, host = null, sr = null, eb = null, blatt = null, letzte = null, zeit = 0;
    var BL = {}; 'p h1 h2 h3 h4 h5 h6 li dt dd td th caption figcaption blockquote pre title legend label summary button option div section article aside header footer nav main figure form fieldset details table tr thead tbody tfoot ul ol dl body address textarea'.split(' ').forEach(function (t) { BL[t] = 1; });
    function bau() {
      if (host && D.documentElement.contains(host)) return;
      host = D.createElement('lw-vergleich'); host.setAttribute('aria-hidden', 'true');
      host.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483646;pointer-events:none';
      sr = host.attachShadow({ mode: 'closed' });
      var st = D.createElement('style');
      st.textContent = '.b{position:absolute;box-sizing:border-box;border:2px solid;border-radius:3px}.l{position:absolute;font:11px/1.3 Arial,Helvetica,sans-serif;padding:1px 4px;border-radius:3px;white-space:nowrap;max-width:420px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 1px 2px rgba(0,0,0,.25)}' +
        '.neu{color:#1d6b2a;background:#e3f4e6;border-color:#1d6b2a;text-decoration:underline}.weg{color:#a3201b;background:#fbe4e2;border-color:#a3201b;text-decoration:line-through}.fm{color:#1f4fa0;background:#e5edfa;border-color:#1f4fa0}.css{color:#6a2c91;background:#f1e6f8;border-color:#6a2c91}' +
        '.b.neu,.b.weg,.b.fm,.b.css{background:transparent}.b.neu{border-style:dashed}.strich{position:absolute;height:0;border-top:3px solid #1d6b2a}';
      sr.appendChild(st); eb = D.createElement('div'); sr.appendChild(eb);
      D.documentElement.appendChild(host);
      if (!blatt && W.CSSStyleSheet) { try { blatt = new W.CSSStyleSheet(); blatt.replaceSync('::highlight(lw-vgl-weg){color:#a3201b;text-decoration:line-through;background-color:#fbe4e2}'); D.adoptedStyleSheets = D.adoptedStyleSheets.concat([blatt]); } catch (e) { blatt = null; } }
    }
    function px(x) { return Math.round(x) + 'px'; }
    function kasten(r, kl) { var d = D.createElement('div'); d.className = 'b ' + kl; d.style.left = px(r.left + W.pageXOffset - 2); d.style.top = px(r.top + W.pageYOffset - 2); d.style.width = px(r.width + 4); d.style.height = px(r.height + 4); eb.appendChild(d); return d; }
    function marke(x, y, text, kl) { var d = D.createElement('div'); d.className = 'l ' + kl; d.textContent = text; d.style.left = px(x + W.pageXOffset); d.style.top = px(y + W.pageYOffset); eb.appendChild(d); return d; }
    function eigeneTexte(e) {   // Textknoten, deren nächster Block e ist (wie die Einheiten der Quelle)
      var aus = [], w = D.createTreeWalker(e, 4), t;
      while ((t = w.nextNode())) {
        var p = t.parentNode, ok = true;
        for (; p && p !== e; p = p.parentNode) { var nm = String(p.localName || '').toLowerCase(); if (/^(script|style|template|noscript)$/.test(nm) || BL[nm]) { ok = false; break; } }
        if (ok) aus.push(t);
      }
      return aus;
    }
    function normiert(tk) {   // normierter Text und je Zeichen [Knoten, Offset]
      var s = '', ab = [];
      tk.forEach(function (t) { var d = t.data; for (var i = 0; i < d.length; i++) { var c = d.charAt(i); if (/\s/.test(c)) { if (s && s.charAt(s.length - 1) !== ' ') { s += ' '; ab.push([t, i]); } } else { s += c; ab.push([t, i]); } } });
      if (s.charAt(s.length - 1) === ' ') { s = s.slice(0, -1); ab.pop(); }
      return { s: s, ab: ab };
    }
    function bereich(nm, von, bis) { var r = D.createRange(); r.setStart(nm.ab[von][0], nm.ab[von][1]); r.setEnd(nm.ab[bis - 1][0], nm.ab[bis - 1][1] + 1); return r; }
    function zeichne() {
      bau(); eb.textContent = ''; var weg = [];
      if (W.CSS && W.CSS.highlights) W.CSS.highlights.delete('lw-vgl-weg');
      (letzte || []).forEach(function (m) {
        try {
          var e = m.q ? api.alle(m.q)[0] : null, r;
          if (m.art === 'geaendert' && e) {
            var nm = normiert(eigeneTexte(e)), soll = (m.teile || []).filter(function (t) { return t.art !== 'neu'; }).map(function (t) { return t.text; }).join('');
            if (nm.s !== soll) { r = e.getBoundingClientRect(); kasten(r, 'weg'); marke(r.left, r.top - 16, m.nr + ' geändert', 'weg'); return; }
            var o = 0;
            m.teile.forEach(function (t) {
              if (t.art === 'gleich') { o += t.text.length; return; }
              if (t.art === 'weg') { if (t.text.length && o + t.text.length <= nm.ab.length) weg.push(bereich(nm, o, o + t.text.length)); o += t.text.length; return; }
              var rr, rc;   // neu: grüne Marke an der Stelle
              if (o > 0) { rr = bereich(nm, o - 1, o); rc = rr.getBoundingClientRect(); marke(rc.right, rc.top - 15, m.nr + ' + ' + t.text.trim().slice(0, 60), 'neu'); }
              else if (nm.ab.length) { rr = bereich(nm, 0, 1); rc = rr.getBoundingClientRect(); marke(rc.left, rc.top - 15, m.nr + ' + ' + t.text.trim().slice(0, 60), 'neu'); }
            });
          } else if (m.art === 'weg' && e) {
            r = e.getBoundingClientRect(); kasten(r, 'weg'); marke(r.left, r.top - 16, m.nr + ' gelöscht', 'weg');
            var rg = D.createRange(); rg.selectNodeContents(e); weg.push(rg);
          } else if (m.art === 'neu' && e) {
            r = e.getBoundingClientRect();
            var y = m.wo === 'vor' || m.wo === 'anfang' ? r.top - 2 : r.bottom + 1, s1 = D.createElement('div'); s1.className = 'strich';
            s1.style.left = px(r.left + W.pageXOffset); s1.style.top = px(y + W.pageYOffset); s1.style.width = px(Math.max(40, r.width)); eb.appendChild(s1);
            marke(r.left, y + 2, m.nr + ' + neu: ' + (m.text || ''), 'neu');
          } else if (m.art === 'format' && e) {
            r = e.getBoundingClientRect(); kasten(r, 'fm'); marke(r.left, r.top - 16, m.nr + ' Format: ' + (m.text || ''), 'fm');
          } else if (m.art === 'skript' && m.vorher) {
            var w = D.createTreeWalker(D.body || D.documentElement, 4), t, n = 0;
            while ((t = w.nextNode()) && n < 3) {
              var i = t.data.indexOf(m.vorher); if (i < 0) continue;
              var p = t.parentNode; if (!p || /^(script|style)$/i.test(p.localName || '')) continue;
              var rs = D.createRange(); rs.setStart(t, i); rs.setEnd(t, i + m.vorher.length); weg.push(rs); n++;
              var rc2 = rs.getBoundingClientRect(); if (rc2.width || rc2.height) marke(rc2.left, rc2.bottom + 1, m.nr + ' Skript-Text → ' + (m.text || ''), 'neu');
            }
          } else if (m.art === 'css' && m.sel) {
            var l = []; try { l = Array.prototype.slice.call(D.querySelectorAll(m.sel), 0, 30); } catch (eS) { l = []; }
            l.forEach(function (x, k) { var rx = x.getBoundingClientRect(); if (!rx.width && !rx.height) return; kasten(rx, 'css'); if (!k) marke(rx.left, rx.top - 16, m.nr + ' CSS: ' + (m.text || ''), 'css'); });
          }
        } catch (eM) { /* eine Marke darf die anderen nicht aufhalten */ }
      });
      if (weg.length && W.CSS && W.CSS.highlights && W.Highlight) { try { var h = new W.Highlight(); weg.forEach(function (x) { h.add(x); }); W.CSS.highlights.set('lw-vgl-weg', h); } catch (eH) { /* ohne */ } }
      api.sende({ art: 'vgl-gezeichnet', anzahl: (letzte || []).length, kaesten: eb.childNodes.length, weg: weg.length });
    }
    api.hk['anvgl-marken'] = function (m) {
      letzte = Array.isArray(m.liste) ? m.liste : [];
      if (!letzte.length) { if (host) eb.textContent = ''; if (W.CSS && W.CSS.highlights) W.CSS.highlights.delete('lw-vgl-weg'); api.sende({ art: 'vgl-gezeichnet', anzahl: 0, kaesten: 0, weg: 0 }); return; }
      zeichne();
    };
    W.addEventListener('resize', function () { if (!letzte || !letzte.length) return; clearTimeout(zeit); zeit = setTimeout(zeichne, 200); });
    W.addEventListener('load', function () { if (letzte && letzte.length) setTimeout(zeichne, 50); });
  }
  if (LW.hoBruecke && LW.hoBruecke.zusatz) LW.hoBruecke.zusatz.push(rahmenFn);
  if (LW.hoBruecke && LW.hoBruecke.pruefeZusatz) LW.hoBruecke.pruefeZusatz['vgl-gezeichnet'] = function (m, n, h) { return { art: 'vgl-gezeichnet', anzahl: h.ganz(m.anzahl, 0, 1e5) ? m.anzahl : 0, kaesten: h.ganz(m.kaesten, 0, 1e6) ? m.kaesten : 0, weg: h.ganz(m.weg, 0, 1e6) ? m.weg : 0 }; };

  /* ---------- Oberfläche ---------- */
  var B = LW.hoBand; if (!B || !B.def || !LW.ui) return;
  var ui = LW.ui, el = ui.el;
  function O() { return LW.hoOriginal; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  var lauf = null;   // { name, andere, liste (alle je gesehenen Einträge), abgelehnt {key:1} }
  V.lauf = function () { return lauf; };
  V.gezeichnet = null;
  function neu() { if (LW.hoPanel && LW.hoPanel.neu) LW.hoPanel.neu(); }
  function stand() {   // live: aktuelle Unterschiede; neue Schlüssel hinten an die Liste
    var r = aktuell(O().quelle(), lauf.andere), da = {};
    lauf.liste.forEach(function (u) { da[u.key] = u; });
    r.liste.forEach(function (u) { if (!da[u.key]) { u.nr = lauf.liste.length + 1; lauf.liste.push(u); da[u.key] = u; } });
    var live = {}; r.liste.forEach(function (u) { live[u.key] = u; });
    return { live: live, r: r };
  }
  function sendeMarken() {
    if (!O() || !O().sende) return;
    if (!lauf) { O().sende({ art: 'vgl-marken', liste: [] }); return; }
    var s = stand(), offen = lauf.liste.filter(function (u) { return s.live[u.key] && !lauf.abgelehnt[u.key]; }).map(function (u) { var x = s.live[u.key], y = {}; for (var k in x) y[k] = x[k]; y.nr = u.nr; return y; });
    O().sende({ art: 'vgl-marken', liste: V.marken(offen) });
  }
  V.sendeMarken = sendeMarken;
  LW.an('ho-vgl-gezeichnet', function (m) { V.gezeichnet = m; });
  LW.an('ho-bereit', function () { if (lauf) setTimeout(sendeMarken, 200); });
  V.starte = function (text, name) {
    var r;
    try { r = V.unterschiede(O().quelle(), String(text)); } catch (e) { toast('Die andere Fassung liess sich nicht lesen (' + e.message + ').'); return false; }
    lauf = { name: name, andere: String(text), liste: r.liste, zuViele: r.zuViele, abgelehnt: {}, skriptRest: r.skriptRest };
    cache = { a: O().quelle(), b: String(text), r: r };
    if (!r.liste.length) { toast('Kein Unterschied mit ' + name + ' (Text, Gestaltung, Skript-Text).', 'erfolg'); lauf = null; neu(); sendeMarken(); return true; }
    toast(r.liste.length + (r.liste.length === 1 ? ' Unterschied' : ' Unterschiede') + ' mit ' + name + ': im Dokument markiert und rechts in der Spalte, einzeln annehmen oder ablehnen.', 'hinweis');
    neu(); sendeMarken();
    setTimeout(function () { var s = document.querySelector('[data-ho=vgl-bereich]'); if (s) try { s.scrollIntoView({ block: 'start' }); } catch (e) { /* egal */ } }, 300);
    return true;
  };
  function nachSchreiben() { setTimeout(function () { neu(); sendeMarken(); }, 50); }
  function annehmen(u) {
    var neuSrc = V.annehmen(O().quelle(), u);
    if (neuSrc && neuSrc.fehler) { toast(neuSrc.fehler === 'veraltet' ? 'Diesen Unterschied gibt es so nicht mehr. Bitte neu vergleichen.' : O().fehlerText(neuSrc)); return false; }
    delete lauf.abgelehnt[u.key]; u.abgelehnt = false;
    var ok = B.schreibe('Vergleich: Unterschied ' + u.nr + ' annehmen', neuSrc);
    nachSchreiben();
    return ok;
  }
  function zeige(u) {
    var s = stand(), x = s.live[u.key];
    if (x && x.q) { try { O().waehle(x.q, true); } catch (e) { /* egal */ } }
  }
  function darstellung(u) {
    var kinder = [];
    if (u.art === 'format') kinder.push(el('div', { class: 'lw-text-leise', text: u.beschreibung.join(' · ') }));
    if (u.art === 'css') kinder.push(el('div', { class: 'lw-text-leise', text: (u.media ? '@media ' + u.media + ' · ' : '') + u.sel }));
    u.teile.forEach(function (t, k) {
      var tx = t.text;
      if (t.art === 'gleich') { if (tx.length > 60) tx = (k ? tx.slice(0, 28) + ' … ' : '') + (k < u.teile.length - 1 ? ' … ' + tx.slice(-28) : tx.slice(-28)); kinder.push(el('span', { text: tx })); }
      else kinder.push(el(t.art === 'neu' ? 'ins' : 'del', { text: tx.length > 400 ? tx.slice(0, 400) + ' …' : tx, style: t.art === 'neu' ? 'color:#1d6b2a;text-decoration:underline;background:#e3f4e6' : 'color:#a3201b;text-decoration:line-through;background:#fbe4e2' }));
    });
    return el('div', { class: 'lw-vgl-text', 'data-ho': 'vgl-text' }, kinder);
  }
  var ARTEN = { geaendert: 'Text geändert', weg: 'Gelöscht (nur in der offenen Fassung)', format: 'Gestaltung geändert', skript: 'Text im Skript geändert', css: 'Gestaltung (CSS-Regel)' };
  function bereich() {
    if (!lauf) return null;
    var s = stand(), st = lauf.liste.map(function (u) { return lauf.abgelehnt[u.key] ? 'abgelehnt' : s.live[u.key] ? 'offen' : 'angenommen'; });
    var off = st.filter(function (x) { return x === 'offen'; }).length;
    var liste = el('ol', { class: 'lw-ho-liste', 'data-ho': 'vgl-liste', 'aria-label': 'Unterschiede' });
    lauf.liste.forEach(function (u, k) {
      var z = st[k], x = s.live[u.key] || u;
      var kA = ui.knopf('Annehmen', 'klein', function () { annehmen(u); }); kA.setAttribute('data-ho', 'vgl-annehmen');
      var kB = ui.knopf('Ablehnen', 'klein', function () { lauf.abgelehnt[u.key] = 1; neu(); sendeMarken(); }); kB.setAttribute('data-ho', 'vgl-ablehnen');
      var kZ = ui.knopf('Zeigen', 'klein', function () { zeige(u); }); kZ.setAttribute('data-ho', 'vgl-zeigen');
      var art = u.art === 'neu' ? 'Eingefügt (nur in ' + lauf.name + (u.element ? '; wird als Element <' + u.tag + '> übernommen' : '; Text an den Nachbartext') + ')' : (ARTEN[u.art] || u.art);
      liste.appendChild(el('li', { 'data-nr': String(u.nr), 'data-status': z, 'data-art': u.art, 'data-ho': 'vgl-eintrag' }, [
        el('div', { class: 'lw-text-leise', text: u.nr + '. ' + art + ' · ' + (z === 'offen' ? 'offen' : z === 'angenommen' ? '✓ angenommen' : '✗ abgelehnt') }),
        darstellung(x), el('div', { class: 'lw-ho-knoepfe' }, z === 'offen' ? [kA, kB, kZ] : z === 'abgelehnt' ? [kA, kZ] : [kZ])]));
    });
    var alleA = ui.knopf('Alle annehmen', 'ghost', function () {
      var s2 = stand(), off2 = lauf.liste.filter(function (u) { return s2.live[u.key] && !lauf.abgelehnt[u.key]; });   // wie Word: Abgelehnte bleiben abgelehnt
      var r = V.alleAnnehmen(O().quelle(), off2);
      if (!r.angenommen) { toast('Nichts anzunehmen.'); return; }
      if (B.schreibe('Vergleich: ' + r.angenommen + ' Unterschiede annehmen', r.src)) toast(r.angenommen + ' angenommen' + (r.fehler ? ', ' + r.fehler + ' gingen nicht (Stelle geändert)' : '') + '. Ein Schritt (Rückgängig).', 'erfolg');
      nachSchreiben();
    }); alleA.setAttribute('data-ho', 'vgl-alle-annehmen');
    var alleB = ui.knopf('Alle ablehnen', 'ghost', function () { var s3 = stand(); lauf.liste.forEach(function (u) { if (s3.live[u.key]) lauf.abgelehnt[u.key] = 1; }); neu(); sendeMarken(); });
    var ende = ui.knopf('Vergleich beenden', 'ghost', function () { lauf = null; neu(); sendeMarken(); }); ende.setAttribute('data-ho', 'vgl-ende');
    return el('section', { class: 'lw-ho-abschnitt', 'data-ho': 'vgl-bereich', 'aria-label': 'Vergleich' }, [
      el('h3', { text: 'Vergleich mit ' + lauf.name }),
      el('p', { class: 'lw-ho-leer', text: lauf.liste.length + ' Unterschiede, ' + off + ' offen. Im Dokument: rot durchgestrichen = nur in der offenen Datei, grüne Marke = steht in ' + lauf.name +
        ', blauer Rahmen = Gestaltung, violett = CSS-Regel. Annehmen übernimmt ' + lauf.name + ' an dieser Stelle in die Datei (ein Schritt).' + (lauf.zuViele ? ' Sehr viele Unterschiede: Stücke wurden der Reihe nach gepaart.' : '') +
        (lauf.skriptRest ? ' ' + lauf.skriptRest + ' Zeichenketten im Skript stehen nur in einer Fassung (Programmänderung, kein Text).' : '') }),
      el('div', { class: 'lw-ho-knoepfe' }, [alleA, alleB, ende]), liste]);
  }
  if (LW.hoPanel && LW.hoPanel.abschnitt) LW.hoPanel.abschnitt('vergleich', function () { return bereich(); }, true);
  LW.an('ho-zu', function () { lauf = null; });

  /* W14: Dialog (Fassung beim Öffnen oder HTML-Datei) */
  function dialog() {
    var d = null, datei = el('input', { type: 'file', accept: 'text/html,.html,.htm', 'data-ho': 'vergleich-datei', 'aria-label': 'HTML-Datei zum Vergleichen wählen' });
    var meldung = el('p', { class: 'lw-text-leise', role: 'status' });
    function los(text, name) { if (d && d.schliessen) d.schliessen(); V.starte(text, name); }
    var feld = el('div', { class: 'lw-feldgruppe' }, [
      el('p', { text: 'Vergleicht das offene Original mit einer zweiten Fassung: Text, neue und gelöschte Elemente, Gestaltung (Tags, Klassen, Stile, CSS-Regeln) und Text in den Skripten. Die Unterschiede erscheinen im Dokument und rechts in der Spalte; jeden kannst du annehmen (die andere Fassung kommt an dieser Stelle in die Datei) oder ablehnen.' }),
      el('p', null, [ui.knopf('Mit der Fassung beim Öffnen vergleichen', 'ghost', function () {
        if (typeof B.ursprung !== 'string') { meldung.textContent = 'Die Fassung beim Öffnen ist nicht mehr da.'; return; }
        los(B.ursprung, 'der Fassung beim Öffnen');
      })]),
      el('p', { text: 'Oder mit einer HTML-Datei, zum Beispiel einer anderen Fassung:' }), datei, meldung]);
    datei.addEventListener('change', function () {
      var f = datei.files && datei.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { los(String(r.result), '«' + f.name + '»'); };
      r.onerror = function () { meldung.textContent = 'Die Datei liess sich nicht lesen.'; };
      r.readAsText(f, 'utf-8');
    });
    d = ui.dialog({ titel: 'Vergleichen', breite: 560, inhalt: feld, knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  }
  B.vergleichDialog = dialog;
  B.def('vergleich.zeigen', function () { return LW.hoQuelle ? true : 'Quelle (35b) fehlt.'; }, dialog);
})();
