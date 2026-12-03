/* == 35c-ho-bruecke.js: Brücke zwischen der Live-Ansicht eines HTML-Originals (Rahmen mit dem Skript der Datei) und dem Werkzeug ==
   BAUPLAN «HTML-Original bearbeiten» Task 2.1 (K1, K2, K3, M3, M17, D11). Besitzer: Craft (Zweig craft-ho-ansicht).

   Werkzeug-Seite:
   LW.hoBruecke.einsetzen(html, { nonce, praefix, rolle?, farbe? }) -> string   Brückenskript als erstes in <head> (ohne <head>: nach <html>
       bzw. nach dem Doctype). Keine Netz-Sperre, keine CSP (D11). nonce: 8–64 Zeichen a–z, A–Z, 0–9; praefix wie LW.hoQuelle.stempel.
   LW.hoBruecke.stelle(html) -> Zahl             wo das Skript hinkommt (Kommentare, BOM, Doctype, «>» in Attributwerten beachtet)
   LW.hoBruecke.skript(cfg) -> string            das Skript selbst (ohne <script>-Tags)
   LW.hoBruecke.verbinde(frame, { nonce, anzahl (Zahl oder Funktion), auf(m), verworfen?(grund) }) -> { sende(m), verbunden(), trenne() }
       Nimmt nur den ERSTEN MessageChannel-Port mit passender Nonce aus frame.contentWindow; danach hört es nicht mehr auf window (K3).
       Jede Botschaft über den Port geht durch pruefe(); höchstens 50 je Sekunde.
   LW.hoBruecke.pruefe(m, anzahl) -> Kopie | null   prüft Art, q (ganzzahlig, 1…anzahl), tag (/^[a-z][a-z0-9-]*$/), Längen; gibt nur
       geprüfte Kopien weiter (nie Rahmen-Objekte).
   LW.hoBruecke.diff(basis[], jetzt) -> [{ i, vorher, nachher }] | null   Unterschied je Textknoten (K1) aus der aneinandergehängten Fassung.

   Rahmen -> Werkzeug (über den Port): bereit {seiten, hoehe} · wahl {q, kette, tag, text ≤ 120, rechteck, anzahl, von?} · wunsch {q}
     (Doppelklick: möchte bearbeiten) · bearbeitet {q} · abgelehnt {q, grund: kopie|skript|fehlt|leer|rohtext} · text {q, i, vorher, nachher}
     · ruhe {q} (1 s ohne Tippen) · fertig {q, grund} · aufbau {q} (Aufbau im Element geändert) · taste {taste: z|y|s|p, shift}
     · drucke · link {href} · rolle {y} · messung {seiten, schriftFehlt} · gewendet {ok, nr} · treffer {q, nrn}
   Werkzeug -> Rahmen: markiere {q|0, rollen} · bearbeite {q, texte[]} · beende · messe · wende {was: attr|style|texte, nr, …} · regeln {q, liste}

   Im Rahmen gilt dieselbe Textknoten-Regel wie in LW.hoQuelle: alle Textknoten im Teilbaum, ohne Inhalt von script, style, template.
   Bearbeiten nur, wenn die Kennung genau einmal im DOM steht (sonst «Kopie», M3, K2) und die Texte im DOM genau denen der Quelle entsprechen
   (sonst «vom Skript», K1). Der angeklickte Knoten wird selbst geführt, nicht per querySelector gesucht (M3). */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var B = LW.hoBruecke = {};

  /* ---------- Unterschied je Textknoten (läuft im Werkzeug für Tests und im Rahmen) ----------
     basis: Werte der Textknoten wie in der Quelle; jetzt: aneinandergehängter Text im DOM. Der geänderte Bereich (gleicher Anfang, gleiches
     Ende) wird auf die Knoten verteilt: Einfügen an einer Grenze geht an den Knoten davor; Löschen über Grenzen leert die Knoten dazwischen. */
  function diff(basis, jetzt) {
    var alt = basis.join(''), n = basis.length;
    if (alt === jetzt) return [];
    if (!n) return null;
    var p = 0, m = Math.min(alt.length, jetzt.length);
    while (p < m && alt.charCodeAt(p) === jetzt.charCodeAt(p)) p++;
    var s = 0;
    while (s < m - p && alt.charCodeAt(alt.length - 1 - s) === jetzt.charCodeAt(jetzt.length - 1 - s)) s++;
    var e = alt.length - s, ein = jetzt.slice(p, jetzt.length - s), o = [], k, k0 = -1, k1 = -1, pos = 0;
    for (k = 0; k < n; k++) { o.push(pos); pos += basis[k].length; }
    if (e === p) {   // reines Einfügen
      for (k = 0; k < n; k++) if (o[k] <= p && p <= o[k] + basis[k].length) { k0 = k; break; }
      k1 = k0;
    } else {
      for (k = 0; k < n; k++) if (o[k] <= p && p < o[k] + basis[k].length) { k0 = k; break; }
      for (k = n - 1; k >= 0; k--) if (o[k] < e && e <= o[k] + basis[k].length) { k1 = k; break; }
    }
    if (k0 < 0 || k1 < 0) return null;
    var neu = basis.slice();
    if (k0 === k1) neu[k0] = basis[k0].slice(0, p - o[k0]) + ein + basis[k0].slice(e - o[k0]);
    else {
      neu[k0] = basis[k0].slice(0, p - o[k0]) + ein;
      for (k = k0 + 1; k < k1; k++) neu[k] = '';
      neu[k1] = basis[k1].slice(e - o[k1]);
    }
    var aus = [];
    for (k = 0; k < n; k++) if (neu[k] !== basis[k]) aus.push({ i: k, vorher: basis[k], nachher: neu[k] });
    return aus;
  }
  B.diff = diff;

  /* ---------- Das Skript im Rahmen ----------
     Läuft als erstes Skript der Seite. Alles, was es braucht, hält es in seinem Abschluss; den eigenen <script>-Knoten nimmt es weg.
     Wird als Text eingesetzt (Function.prototype.toString), darum ES5 und ohne Zugriff auf Werkzeug-Namen. */
  function rahmen(K, diff) {
    'use strict';
    var W = window, D = document, ATTR = K.attr, binde = Function.prototype.bind;
    var eigen = D.currentScript;
    try { if (eigen && eigen.parentNode) eigen.parentNode.removeChild(eigen); } catch (e0) { /* egal */ }
    var qsa = binde.call(Document.prototype.querySelectorAll, D), jetztZeit = binde.call(Date.now, Date);

    /* Kompatibilitätsblock (M17): Speicher im Arbeitsspeicher, Verlauf ohne Wirkung, Drucken geht ans Werkzeug */
    function speicher() {
      var d = Object.create(null), s = {
        getItem: function (k) { k = String(k); return k in d ? d[k] : null; },
        setItem: function (k, v) { d[String(k)] = String(v); },
        removeItem: function (k) { delete d[String(k)]; },
        clear: function () { d = Object.create(null); },
        key: function (i) { var l = Object.keys(d); return i >= 0 && i < l.length ? l[i] : null; }
      };
      Object.defineProperty(s, 'length', { get: function () { return Object.keys(d).length; } });
      return s;
    }
    ['localStorage', 'sessionStorage'].forEach(function (n) {
      try { Object.defineProperty(W, n, { configurable: true, enumerable: true, value: speicher() }); } catch (e) { /* bleibt, wie es ist */ }
    });
    try { W.history.pushState = function () {}; W.history.replaceState = function () {}; } catch (e1) { /* egal */ }

    /* Kanal (K3): ein Port je Ladevorgang, die Nonce geht nur einmal hinaus */
    var kanal = new MessageChannel(), port = kanal.port1, post = binde.call(MessagePort.prototype.postMessage, port);
    function sende(m) { try { post(m); } catch (e) { /* Werkzeug weg */ } }
    W.parent.postMessage({ lw: 'ho', art: 'port', nonce: K.nonce }, '*', [kanal.port2]);
    try { W.print = function () { sende({ art: 'drucke' }); }; } catch (e2) { /* egal */ }

    function qVon(n) { var v = n && n.nodeType === 1 && n.getAttribute(ATTR), q = v ? +v : 0; return q > 0 && q === Math.floor(q) ? q : 0; }
    function gestempelt(n) { if (n && n.nodeType !== 1) n = n.parentNode; while (n && n.nodeType === 1) { if (qVon(n)) return n; n = n.parentNode; } return null; }
    function alle(q) { return qsa('[' + ATTR + '="' + q + '"]'); }
    var OHNE = { script: 1, style: 1, template: 1 };
    function name(n) { return String(n.localName || '').toLowerCase(); }
    function texte(n, aus) {
      if (OHNE[name(n)]) return aus;
      for (var k = n.firstChild; k; k = k.nextSibling) { if (k.nodeType === 3) aus.push(k); else if (k.nodeType === 1 && !OHNE[name(k)]) texte(k, aus); }
      return aus;
    }
    function werte(n) { return texte(n, []).map(function (t) { return t.data; }); }

    /* Markierung: ein Rahmen über dem gewählten Element (gehört nicht zur Datei, liegt am Ende von <html>) */
    var marke = null;
    function zeigeMarke(n) {
      if (!n || !D.documentElement.contains(n)) { if (marke) marke.style.display = 'none'; return; }
      if (!marke) {
        marke = D.createElement('div');
        marke.setAttribute('aria-hidden', 'true');
        marke.style.cssText = 'position:absolute;pointer-events:none;z-index:2147483647;box-sizing:border-box;margin:0;padding:0;border-radius:2px;' +
          (K.farbe ? 'border:2px solid rgb(' + K.farbe + ');box-shadow:0 0 0 1px rgba(' + K.farbe + ',.35)' : 'outline:2px solid Highlight');
      }
      if (marke.parentNode !== D.documentElement) D.documentElement.appendChild(marke);
      var r = n.getBoundingClientRect();
      marke.style.left = (r.left + W.pageXOffset - 2) + 'px'; marke.style.top = (r.top + W.pageYOffset - 2) + 'px';
      marke.style.width = (r.width + 4) + 'px'; marke.style.height = (r.height + 4) + 'px'; marke.style.display = 'block';
    }

    var gewaehlt = null, bearb = null, punkt = null;
    function info(n, von) {
      var q = qVon(n), r = n.getBoundingClientRect(), kette = [];
      for (var p = n; p && p.nodeType === 1; p = p.parentNode) { var x = qVon(p); if (x) kette.unshift(x); }
      var m = { art: 'wahl', q: q, tag: name(n), kette: kette, text: String(n.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120), anzahl: alle(q).length,
        rechteck: { x: r.left + W.pageXOffset, y: r.top + W.pageYOffset, b: r.width, h: r.height } };
      if (von) m.von = true;
      return m;
    }
    function waehle(n, von) {
      gewaehlt = n; zeigeMarke(n);
      sende(n ? info(n, von) : { art: 'wahl', q: 0, kette: [] });
    }
    function rolleZu(ziel) {
      try { ziel = decodeURIComponent(ziel); } catch (e) { /* roh */ }
      if (!ziel || ziel === 'top') { W.scrollTo(0, 0); return; }
      var z = D.getElementById(ziel) || D.getElementsByName(ziel)[0];
      if (z && z.scrollIntoView) z.scrollIntoView();
    }

    /* ---------- Bearbeiten ---------- */
    function flush() {
      if (!bearb) return;
      clearTimeout(bearb.zeit); bearb.zeit = 0;
      var jetzt = werte(bearb.n).join(''), ae = diff(bearb.basis, jetzt);
      if (ae === null) { aufbau(); return; }
      for (var k = ae.length - 1; k >= 0; k--) {   // absteigend: ein geleerter Knoten fällt in der Quelle weg, die Nummern davor bleiben
        var x = ae[k];
        sende({ art: 'text', q: bearb.q, i: x.i, vorher: x.vorher, nachher: x.nachher });
        if (x.nachher === '') bearb.basis.splice(x.i, 1); else bearb.basis[x.i] = x.nachher;
      }
    }
    function aufraeumen() {
      if (!bearb) return null;
      var b = bearb; bearb = null;
      clearTimeout(b.zeit); clearTimeout(b.ruhe);
      if (b.mo) b.mo.disconnect();
      if (b.weg) b.weg.disconnect();
      if (b.vorherCe === null) b.n.removeAttribute('contenteditable'); else b.n.setAttribute('contenteditable', b.vorherCe);
      return b;
    }
    function beende(grund) {
      if (!bearb) return;
      flush();
      var b = aufraeumen();
      if (b) sende({ art: 'fertig', q: b.q, grund: grund || 'ende' });
    }
    function aufbau() { var b = aufraeumen(); if (b) sende({ art: 'aufbau', q: b.q }); }
    function plane() {
      if (!bearb) return;
      clearTimeout(bearb.zeit); clearTimeout(bearb.ruhe);
      bearb.zeit = setTimeout(flush, 400);
      bearb.ruhe = setTimeout(function () { if (bearb) { var q = bearb.q; flush(); sende({ art: 'ruhe', q: q }); } }, 1000);
    }
    function bearbeite(m) {
      var liste = alle(m.q);
      if (liste.length !== 1) { sende({ art: 'abgelehnt', q: m.q, grund: liste.length ? 'kopie' : 'fehlt' }); return; }
      var n = liste[0];
      if (OHNE[name(n)]) { sende({ art: 'abgelehnt', q: m.q, grund: 'rohtext' }); return; }
      var ist = werte(n), soll = m.texte || [];
      if (!ist.length) { sende({ art: 'abgelehnt', q: m.q, grund: 'leer' }); return; }
      if (ist.length !== soll.length || ist.some(function (v, i) { return v !== soll[i]; })) { sende({ art: 'abgelehnt', q: m.q, grund: 'skript' }); return; }
      if (bearb) beende('neu');
      gewaehlt = n; zeigeMarke(n);
      bearb = { n: n, q: m.q, basis: ist, zeit: 0, ruhe: 0, vorherCe: n.getAttribute('contenteditable') };
      n.setAttribute('contenteditable', 'plaintext-only');
      bearb.mo = new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
          var a = ms[i].addedNodes[j];
          if (a.nodeType === 1 && name(a) !== 'br' && a !== marke) { flush(); aufbau(); return; }   // nur Text darf entstehen (Platzhalter-<br> des Browsers zählt nicht)
        }
      });
      bearb.mo.observe(n, { childList: true, subtree: true });
      bearb.weg = new MutationObserver(function () { if (bearb && !D.documentElement.contains(bearb.n)) { flush(); beende('weg'); } });   // Element verschwindet: erst Unterschied, dann fertig
      bearb.weg.observe(D.documentElement, { childList: true, subtree: true });
      try {
        n.focus();
        var sel = W.getSelection(), r = punkt && D.caretRangeFromPoint ? D.caretRangeFromPoint(punkt.x, punkt.y) : null;
        if (!r || !n.contains(r.startContainer)) { r = D.createRange(); r.selectNodeContents(n); r.collapse(false); }
        sel.removeAllRanges(); sel.addRange(r);
      } catch (e) { /* Cursor bleibt, wo der Browser ihn setzt */ }
      punkt = null;
      sende({ art: 'bearbeitet', q: m.q });
    }

    /* ---------- Ereignisse der Seite (nur echte Eingaben, keine vom Skript der Datei ausgelösten) ---------- */
    D.addEventListener('click', function (e) {
      if (!e.isTrusted) return;
      var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
      var a = t && t.closest ? t.closest('a[href]') : null, drin = bearb && t && bearb.n.contains(t);
      if (a) {
        e.preventDefault();
        if (!drin) { var h = a.getAttribute('href') || ''; if (h.charAt(0) === '#') rolleZu(h.slice(1)); else sende({ art: 'link', href: h.slice(0, 300) }); }
      }
      if (drin) return;   // Klick im bearbeiteten Element: Cursor setzen
      if (bearb) beende('klick');
      waehle(gestempelt(t));
    }, true);
    D.addEventListener('dblclick', function (e) {
      if (!e.isTrusted || bearb) return;
      var n = gestempelt(e.target);
      if (!n) return;
      gewaehlt = n; punkt = { x: e.clientX, y: e.clientY };
      sende({ art: 'wunsch', q: qVon(n) });
    }, true);
    D.addEventListener('keydown', function (e) {
      if (!e.isTrusted) return;
      var mod = e.metaKey || e.ctrlKey, k = String(e.key || '').toLowerCase();
      if (mod && !e.altKey && (k === 'z' || k === 'y' || k === 's' || k === 'p')) {
        e.preventDefault(); e.stopPropagation();
        if (bearb && (k === 'z' || k === 'y')) beende('taste'); else if (bearb) flush();
        sende({ art: 'taste', taste: k, shift: !!e.shiftKey });
        return;
      }
      if (!bearb) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); e.stopPropagation(); beende(e.key === 'Escape' ? 'esc' : 'enter'); }
      else if (e.key === 'Enter') e.preventDefault();   // Zeilenumbruch gibt es im Text des Originals nicht
    }, true);
    D.addEventListener('paste', function (e) {   // Einfügen nur als Text, Zeilenumbrüche werden Leerzeichen
      if (!bearb) return;
      e.preventDefault();
      var t = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      D.execCommand('insertText', false, t.replace(/\r\n?|\n/g, ' '));
    }, true);
    D.addEventListener('drop', function (e) { if (bearb) e.preventDefault(); }, true);
    D.addEventListener('input', function () { if (bearb) { plane(); zeigeMarke(bearb.n); } }, true);
    var rollZeit = 0;
    W.addEventListener('scroll', function () {
      if (rollZeit) return;
      rollZeit = setTimeout(function () { rollZeit = 0; sende({ art: 'rolle', y: Math.round(W.pageYOffset) }); }, 300);
    }, true);
    W.addEventListener('resize', function () { zeigeMarke(bearb ? bearb.n : gewaehlt); });
    W.addEventListener('load', function () {
      function fertig() {
        if (K.rolle) W.scrollTo(0, K.rolle);
        sende({ art: 'bereit', seiten: qsa('section.page, div.page').length, hoehe: D.documentElement.scrollHeight });
      }
      if (D.fonts && D.fonts.ready) D.fonts.ready.then(fertig, fertig); else fertig();
    });

    /* ---------- Messen (für LW.hoUmbruch, Form oben in 35g) ---------- */
    var FELD = 'input,textarea,select,[data-feld],.ampelpick';
    function messe() {
      var y = W.pageYOffset, seiten = [];
      Array.prototype.forEach.call(qsa('section.page, div.page'), function (s) {
        var f2 = null, kinder = [];
        for (var k = s.firstElementChild; k; k = k.nextElementSibling) {
          if (k.classList && k.classList.contains('faden2')) f2 = f2 || k;
          var r = k.getBoundingClientRect(), cs = W.getComputedStyle(k), mb = parseFloat(cs.marginBottom) || 0;
          kinder.push({ q: qVon(k), tag: name(k), klassen: String(k.getAttribute('class') || ''), h: r.height + mb, top: r.top + y, unten: r.bottom + y + mb,
            sichtbar: cs.display !== 'none' && cs.visibility !== 'hidden', felder: k.querySelectorAll(FELD).length + (k.matches(FELD) ? 1 : 0) });
        }
        var rs = s.getBoundingClientRect();
        seiten.push({ q: qVon(s), id: s.id || '', klassen: String(s.getAttribute('class') || ''), auto: s.getAttribute('data-lw-auto') === '1', faden2: !!f2,
          faden2Top: f2 ? f2.getBoundingClientRect().top + y : null, top: rs.top + y, unten: rs.bottom + y, kinder: kinder });
      });
      var fehlt = [];
      try { if (D.fonts && D.fonts.forEach) D.fonts.forEach(function (f) { if (f.status === 'error' && fehlt.indexOf(f.family) < 0) fehlt.push(String(f.family)); }); } catch (e) { /* egal */ }
      sende({ art: 'messung', seiten: seiten, schriftFehlt: fehlt.slice(0, 20) });
    }

    /* ---------- Ansicht nachführen ---------- */
    var NAME = /^[A-Za-z_:][-A-Za-z0-9_:.]*$/;
    function wende(m) {
      var ok = false;
      try {
        var l = alle(m.q), i;
        if (m.was === 'attr' && NAME.test(m.name) && m.name.toLowerCase().indexOf('data-lw-q') !== 0) {
          for (i = 0; i < l.length; i++) { if (m.wert === null) l[i].removeAttribute(m.name); else l[i].setAttribute(m.name, String(m.wert)); }
          ok = l.length > 0;
        } else if (m.was === 'style' && l.length === 1 && name(l[0]) === 'style') { l[0].textContent = String(m.text); ok = true; }
        else if (m.was === 'texte' && l.length === 1) {
          var tk = texte(l[0], []), soll = m.texte || [];
          if (tk.length === soll.length) { for (i = 0; i < tk.length; i++) if (tk[i].data !== soll[i]) tk[i].data = String(soll[i]); ok = true; }
        }
      } catch (e) { ok = false; }
      if (ok) zeigeMarke(gewaehlt);
      sende({ art: 'gewendet', ok: ok, nr: m.nr });
    }
    /* Welche CSS-Regeln treffen das Element? (Task 4.2) Pseudo-Elemente werden weggelassen, ungültige Selektoren treffen nicht. */
    function teileListe(sel) {
      var aus = [], tief = 0, an = 0, q = '';
      for (var i = 0; i < sel.length; i++) {
        var c = sel.charAt(i);
        if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; }
        if (c === '"' || c === "'") q = c; else if (c === '(' || c === '[') tief++; else if (c === ')' || c === ']') tief--;
        else if (c === ',' && !tief) { aus.push(sel.slice(an, i)); an = i + 1; }
      }
      aus.push(sel.slice(an));
      return aus;
    }
    function passt(n, sel) {
      return teileListe(String(sel)).some(function (t) {
        t = t.replace(/::?(before|after|first-line|first-letter|marker|placeholder|selection|backdrop|file-selector-button)\b(\([^)]*\))?/gi, '').trim();
        if (!t) return false;
        try { return n.matches(t); } catch (e) { return false; }
      });
    }
    function regeln(m) {
      var n = gewaehlt && qVon(gewaehlt) === m.q ? gewaehlt : alle(m.q)[0], nrn = [];
      if (n) (m.liste || []).forEach(function (r) { if (passt(n, r.sel)) nrn.push(r.nr); });
      sende({ art: 'treffer', q: m.q, nrn: nrn });
    }

    /* ---------- Botschaften vom Werkzeug ---------- */
    port.onmessage = function (e) {
      var m = e.data || {};
      if (m.art === 'markiere') {
        var n = m.q ? (gewaehlt && qVon(gewaehlt) === m.q && D.documentElement.contains(gewaehlt) ? gewaehlt : alle(m.q)[0]) : null;
        if (bearb && (!n || n !== bearb.n)) beende('wahl');
        if (n && m.rollen && n.scrollIntoView) n.scrollIntoView({ block: 'center' });
        waehle(n || null, true);
      } else if (m.art === 'bearbeite') bearbeite(m);
      else if (m.art === 'beende') beende('werkzeug');
      else if (m.art === 'messe') messe();
      else if (m.art === 'wende') wende(m);
      else if (m.art === 'regeln') regeln(m);
    };
  }

  /* ---------- Werkzeug-Seite ---------- */
  var SCHLUSS = '</' + 'script>';
  B.stelle = function (h) {
    h = String(h); var i = 0, n = h.length;
    if (h.charCodeAt(0) === 0xFEFF) i = 1;
    function leer() { while (i < n && /[\t\n\f\r ]/.test(h.charAt(i))) i++; }
    function kommentare() { for (;;) { leer(); if (h.substr(i, 4) !== '<!--') return; var j = h.indexOf('-->', i + 4); i = j < 0 ? n : j + 3; } }
    function tagEnde(j) { var q = ''; for (j = j + 1; j < n; j++) { var c = h.charAt(j); if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '>') return j + 1; } return n; }
    function istTag(nm) { return h.substr(i, nm.length + 1).toLowerCase() === '<' + nm && /[\t\n\f\r \/>]/.test(h.charAt(i + nm.length + 1)); }
    kommentare();
    if (h.substr(i, 9).toLowerCase() === '<!doctype') { var d = h.indexOf('>', i); i = d < 0 ? n : d + 1; }
    var ohneKopf = i;
    kommentare();
    if (istTag('html')) { i = tagEnde(i); ohneKopf = i; kommentare(); }
    if (istTag('head')) return tagEnde(i);
    return ohneKopf;
  };
  B.skript = function (K) {
    var cfg = JSON.stringify(K).replace(/</g, '\\u003c');
    return '(' + rahmen.toString() + ')(' + cfg + ',' + diff.toString() + ');';
  };
  B.einsetzen = function (html, o) {
    o = o || {};
    if (!/^[A-Za-z0-9]{8,64}$/.test(String(o.nonce || ''))) throw new Error('Brücke: Nonce fehlt oder ist ungültig');
    if (!/^[a-z0-9]{1,24}$/.test(String(o.praefix || ''))) throw new Error('Brücke: Präfix für die Kennung: nur a–z und 0–9');
    var rolle = +o.rolle, K = { nonce: String(o.nonce), attr: 'data-lw-q-' + o.praefix, rolle: isFinite(rolle) && rolle > 0 ? Math.round(rolle) : 0,
      farbe: /^\d{1,3},\s*\d{1,3},\s*\d{1,3}$/.test(String(o.farbe || '').trim()) ? String(o.farbe).trim() : '' };
    html = String(html);
    var at = B.stelle(html);
    return html.slice(0, at) + '<script>' + B.skript(K) + SCHLUSS + html.slice(at);
  };
  B.nonce = function () {
    var z = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', s = '', a = null;
    try { a = new Uint8Array(24); (window.crypto || {}).getRandomValues(a); } catch (e) { a = null; }
    for (var i = 0; i < 24; i++) s += z.charAt((a ? a[i] : Math.floor(Math.random() * 256)) % z.length);
    return s;
  };

  /* ---------- Prüfen jeder Botschaft (K3) ---------- */
  var TAG = /^[a-z][a-z0-9-]*$/, GRUENDE = { kopie: 1, skript: 1, fehlt: 1, leer: 1, rohtext: 1 }, TASTEN = { z: 1, y: 1, s: 1, p: 1 };
  var MAX_TEXT = 200000;
  function ganz(x, lo, hi) { return typeof x === 'number' && x === Math.floor(x) && x >= lo && x <= hi; }
  function zahl(x) { return typeof x === 'number' && isFinite(x); }
  function kurz(x, n) { return typeof x === 'string' ? x.slice(0, n) : ''; }
  function wahr(x) { return x === true; }
  B.pruefe = function (m, anzahl) {
    if (!m || typeof m !== 'object' || typeof m.art !== 'string') return null;
    var n = +anzahl || 0, q = m.q;
    function mitQ(o, null0) { if (!ganz(q, null0 ? 0 : 1, n)) return null; o.q = q; return o; }
    switch (m.art) {
      case 'bereit': return { art: 'bereit', seiten: ganz(m.seiten, 0, 1e6) ? m.seiten : 0, hoehe: zahl(m.hoehe) ? m.hoehe : 0 };
      case 'wahl': {
        if (!ganz(q, 0, n)) return null;
        if (q === 0) return wahr(m.von) ? { art: 'wahl', q: 0, kette: [], von: true } : { art: 'wahl', q: 0, kette: [] };
        if (!TAG.test(String(m.tag || ''))) return null;
        var r = m.rechteck || {};
        var o = { art: 'wahl', q: q, tag: m.tag, text: kurz(m.text, 120), anzahl: ganz(m.anzahl, 0, 1e6) ? m.anzahl : 0,
          kette: Array.isArray(m.kette) ? m.kette.slice(0, 500).filter(function (x) { return ganz(x, 1, n); }) : [],
          rechteck: { x: zahl(r.x) ? r.x : 0, y: zahl(r.y) ? r.y : 0, b: zahl(r.b) ? r.b : 0, h: zahl(r.h) ? r.h : 0 } };
        if (wahr(m.von)) o.von = true;
        return o;
      }
      case 'wunsch': case 'bearbeitet': case 'ruhe': case 'aufbau': return mitQ({ art: m.art });
      case 'abgelehnt': return GRUENDE[m.grund] ? mitQ({ art: 'abgelehnt', grund: m.grund }) : null;
      case 'fertig': return mitQ({ art: 'fertig', grund: kurz(m.grund, 20) });
      case 'text':
        if (!ganz(m.i, 0, 1e6) || typeof m.vorher !== 'string' || typeof m.nachher !== 'string' || m.vorher.length > MAX_TEXT || m.nachher.length > MAX_TEXT) return null;
        return mitQ({ art: 'text', i: m.i, vorher: m.vorher, nachher: m.nachher });
      case 'taste': return TASTEN[m.taste] ? { art: 'taste', taste: m.taste, shift: wahr(m.shift) } : null;
      case 'drucke': return { art: 'drucke' };
      case 'link': return typeof m.href === 'string' ? { art: 'link', href: m.href.slice(0, 300) } : null;
      case 'rolle': return zahl(m.y) ? { art: 'rolle', y: Math.max(0, m.y) } : null;
      case 'gewendet': return { art: 'gewendet', ok: wahr(m.ok), nr: ganz(m.nr, 0, 1e9) ? m.nr : 0 };
      case 'treffer': return mitQ({ art: 'treffer', nrn: Array.isArray(m.nrn) ? m.nrn.slice(0, 5000).filter(function (x) { return ganz(x, 1, 1e6); }) : [] });
      case 'messung': {
        if (!Array.isArray(m.seiten) || m.seiten.length > 5000) return null;
        var gut = true, seiten = m.seiten.map(function (s) {
          s = s || {};
          if (!ganz(s.q, 0, n) || !Array.isArray(s.kinder) || s.kinder.length > 5000) { gut = false; return null; }
          return { q: s.q, id: kurz(s.id, 200), klassen: kurz(s.klassen, 500), auto: wahr(s.auto), faden2: wahr(s.faden2), faden2Top: zahl(s.faden2Top) ? s.faden2Top : null,
            top: zahl(s.top) ? s.top : 0, unten: zahl(s.unten) ? s.unten : 0,
            kinder: s.kinder.map(function (k) {
              k = k || {};
              if (!ganz(k.q, 0, n) || !TAG.test(String(k.tag || ''))) { gut = false; return null; }
              return { q: k.q, tag: k.tag, klassen: kurz(k.klassen, 500), h: zahl(k.h) ? k.h : 0, top: zahl(k.top) ? k.top : 0, unten: zahl(k.unten) ? k.unten : 0,
                sichtbar: k.sichtbar !== false, felder: ganz(k.felder, 0, 1e6) ? k.felder : 0 };
            }) };
        });
        if (!gut) return null;
        return { art: 'messung', seiten: seiten, schriftFehlt: Array.isArray(m.schriftFehlt) ? m.schriftFehlt.slice(0, 20).map(function (x) { return kurz(x, 100); }) : [] };
      }
    }
    return null;
  };

  /* ---------- Verbinden (K3): erster Port mit passender Nonce, danach nur noch der Port ---------- */
  B.verbinde = function (frame, o) {
    var port = null, aus = false, fenster = 0, zaehler = 0;
    function anzahl() { return typeof o.anzahl === 'function' ? o.anzahl() : o.anzahl; }
    function weg(g) { if (o.verworfen) try { o.verworfen(g); } catch (e) { /* egal */ } }
    function aufWindow(e) {
      if (port || aus) return;
      var d = e && e.data;
      if (!d || typeof d !== 'object' || d.lw !== 'ho') return;
      if (d.art !== 'port' || e.source !== (frame && frame.contentWindow) || d.nonce !== o.nonce || !e.ports || !e.ports[0]) { weg('ohne-port'); return; }
      port = e.ports[0];
      window.removeEventListener('message', aufWindow);
      port.onmessage = function (ev) {
        if (aus) return;
        var t = Date.now();
        if (t - fenster >= 1000) { fenster = t; zaehler = 0; }
        if (++zaehler > 50) { weg('zu-viele'); return; }
        var m = B.pruefe(ev && ev.data, anzahl());
        if (!m) { weg('ungueltig'); return; }
        o.auf(m);
      };
      if (port.start) port.start();
      if (o.verbunden) o.verbunden();
    }
    window.addEventListener('message', aufWindow);
    return {
      sende: function (m) { if (port && !aus) try { port.postMessage(m); } catch (e) { /* Rahmen weg */ } },
      verbunden: function () { return !!port && !aus; },
      trenne: function () { aus = true; window.removeEventListener('message', aufWindow); if (port) { try { port.onmessage = null; port.close(); } catch (e) { /* egal */ } } }
    };
  };
})();
