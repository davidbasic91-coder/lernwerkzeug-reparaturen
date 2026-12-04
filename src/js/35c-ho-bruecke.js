/* == 35c-ho-bruecke.js: Brücke zwischen der Live-Ansicht eines HTML-Originals (Rahmen mit dem Skript der Datei) und dem Werkzeug ==
   BAUPLAN «HTML-Original bearbeiten» Task 2.1 (K1, K2, K3, M3, M17, D11). Besitzer: Opus A (Entscheid David 03.12.; erste Fassung Craft).

   Werkzeug-Seite:
   LW.hoBruecke.einsetzen(html, { nonce, praefix, rolle?, farbe? }) -> string   Brückenskript als erstes in <head> (ohne <head>: nach <html>
       bzw. nach dem Doctype). Keine Netz-Sperre, keine CSP (D11). nonce: 8–64 Zeichen a–z, A–Z, 0–9; praefix wie LW.hoQuelle.stempel.
   LW.hoBruecke.stelle(html) -> Zahl             wo das Skript hinkommt (Kommentare, BOM, Doctype, «>» in Attributwerten beachtet)
   LW.hoBruecke.skript(cfg) -> string            das Skript selbst (ohne <script>-Tags)
   LW.hoBruecke.verbinde(frame, { nonce, anzahl (Zahl oder Funktion), auf(m), verworfen?(grund) }) -> { sende(m), verbunden(), trenne() }
       Nimmt nur den ERSTEN MessageChannel-Port mit passender Nonce aus frame.contentWindow; danach gibt es nichts mehr über window weiter (K3);
       ein weiterer Port mit Nonce aus demselben Rahmen = neu geladen (A3-5), ebenso «weg» über den Port (pagehide im Rahmen).
       Jede Botschaft über den Port geht durch pruefe(); Grenzen je Sekunde siehe bei verbinde (streng 50 für Datei-auslösbare Arten, hoch 5000 sonst).
       Optionen auch: verloren(grund 'neu-geladen'|'keine-antwort') (Nr. 12), puls (ms).
   LW.hoBruecke.pruefe(m, anzahl) -> Kopie | null   prüft Art, q (ganzzahlig, 1…anzahl), tag (/^[a-z][a-z0-9-]*$/), Längen; gibt nur
       geprüfte Kopien weiter (nie Rahmen-Objekte).
   LW.hoBruecke.diff(basis[], jetzt) -> [{ i, vorher, nachher }] | null   Unterschied je Textknoten (K1) aus der aneinandergehängten Fassung.

   Rahmen -> Werkzeug (über den Port): bereit {seiten, hoehe} · wahl {q, kette, tag, text ≤ 120, rechteck, anzahl, von?} · wunsch {q}
     (Doppelklick: möchte bearbeiten) · bearbeitet {q} · abgelehnt {q, grund: kopie|skript|fehlt|leer|rohtext} · text {q, i, vorher, nachher}
     · texte {q, liste:[{i, vorher, nachher}]} (ein Schritt über mehrere Knoten, i aufsteigend, alle bezogen auf den Stand vor dem Schritt)
     · ruhe {q} (1 s ohne Tippen) · fertig {q, grund} · aufbau {q} (Aufbau im Element geändert) · taste {taste: z|y|s|p, shift}
     · tastenweg {q, anzahl} (nach Doppelklick aufgehaltene Tasten nicht übernommen; das Werkzeug zeigt «Eingabe nicht übernommen.»)
     · drucke · weg (pagehide: neu laden/wegnavigieren) · link {href} · rolle {y} · messung {seiten, schriftFehlt} (Kinder mit lage = position) · gewendet {ok, nr} · treffer {q, nrn}
     · auswahl {q, i0, o0, i1, o1, anzahl, texte, ausrichtung, schrift, groesse, formate, stelle (Schreibmarke), grund?, antwort?} (nacht-band; taste auch b|i|u|k; wahl mit dazu = Shift-Klick)
     · gezogen {q, dx, dy} (nacht-band: freies Verschieben, nur im ziehmodus)
     · taste {taste:'kz', kz} (nacht-par-i: übrige Kürzel, Kennung c/a/s + «-» + Taste) · ablage {q, typ: bild|html|text, name, daten, vor} (nacht-par-i: Datei in den Rahmen gezogen)
   Werkzeug -> Rahmen: markiere {q|0, rollen} · bearbeite {q, texte[]} · beende · messe · wende {was: attr|style|texte, nr, …} · regeln {q, liste} · frageauswahl · ziehmodus {an} (nacht-band) · wunschan {q} (nacht-par-i: Antwort wunsch {q, gs})

   Im Rahmen gilt dieselbe Textknoten-Regel wie in LW.hoQuelle: alle Textknoten im Teilbaum, ohne Inhalt von script, style, template.
   Bearbeiten nur, wenn die Kennung genau einmal im DOM steht (sonst «Kopie», M3, K2) und die Texte im DOM genau denen der Quelle entsprechen
   (sonst «vom Skript», K1). Der angeklickte Knoten wird selbst geführt, nicht per querySelector gesucht (M3). */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var B = LW.hoBruecke = {};
  B.zusatz = [];        // nacht-par-b: Funktionen, die im Rahmen mitlaufen (Quelltext ohne äussere Bezüge, kein Skript-Ende-Tag, kein Kommentar-Anfang)
  B.pruefeZusatz = {};  // nacht-par-b: Prüfung weiterer Botschaften (Art -> fn(m, anzahl, hilfen) -> Kopie | null)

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
  function rahmen(K, diff, zusatz, anzeigeF) {   // nacht-par-b: zusatz = Erweiterungen im Rahmen (35p-b); nacht-band-g: anzeigeF = Anzeige über dem Original (35p-g)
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
    /* Cookies und IndexedDB werfen im Rahmen ohne eigenen Ursprung (SecurityError beim blossen Zugriff). Ersatz: Cookies nur im Arbeitsspeicher
       (Lesen gibt zurück, was gesetzt wurde, so laufen «Hinweis schon gesehen»-Logiken weiter); IndexedDB: open/deleteDatabase liefern eine
       Anfrage, die asynchron mit onerror scheitert – das ist der Weg, den Dateien ohnehin für «nicht verfügbar» abfangen (Ausnahme beim Zugriff nicht). */
    try {
      var kekse = Object.create(null);
      Object.defineProperty(D, 'cookie', { configurable: true, enumerable: true,
        get: function () { return Object.keys(kekse).map(function (k) { return k === '' ? kekse[k] : k + '=' + kekse[k]; }).join('; '); },
        set: function (v) {
          var t = String(v).split(';'), kv = t[0], i = kv.indexOf('='), nm = i < 0 ? '' : kv.slice(0, i).trim(), wert = (i < 0 ? kv : kv.slice(i + 1)).trim(), weg = false;
          for (var j = 1; j < t.length; j++) {
            var a = t[j].trim(), g = a.indexOf('='), an = (g < 0 ? a : a.slice(0, g)).trim().toLowerCase(), aw = g < 0 ? '' : a.slice(g + 1).trim();
            if (an === 'max-age' && parseInt(aw, 10) <= 0) weg = true;
            if (an === 'expires' && Date.parse(aw) < jetztZeit()) weg = true;
          }
          if (weg) delete kekse[nm]; else kekse[nm] = wert;
        } });
    } catch (e3) { /* bleibt, wie es ist */ }
    function idbAnfrage() {
      var r = { result: undefined, error: null, readyState: 'pending', source: null, transaction: null, onerror: null, onsuccess: null, onblocked: null, onupgradeneeded: null, _l: [],
        addEventListener: function (t, f) { r._l.push([t, f]); }, removeEventListener: function (t, f) { r._l = r._l.filter(function (x) { return x[0] !== t || x[1] !== f; }); }, dispatchEvent: function () { return true; } };
      setTimeout(function () {
        r.readyState = 'done';
        r.error = typeof W.DOMException === 'function' ? new W.DOMException('In dieser Ansicht gibt es keine Datenbank.', 'InvalidStateError') : { name: 'InvalidStateError', message: 'In dieser Ansicht gibt es keine Datenbank.' };
        var ev = { type: 'error', target: r, currentTarget: r, defaultPrevented: false, preventDefault: function () { ev.defaultPrevented = true; }, stopPropagation: function () {} };
        try { if (typeof r.onerror === 'function') r.onerror(ev); } catch (e) { /* Fehler der Datei */ }
        r._l.forEach(function (x) { if (x[0] === 'error') try { x[1](ev); } catch (e) { /* Fehler der Datei */ } });
      }, 0);
      return r;
    }
    try {
      Object.defineProperty(W, 'indexedDB', { configurable: true, enumerable: true, value: { open: idbAnfrage, deleteDatabase: idbAnfrage,
        cmp: function (a, b) { return a < b ? -1 : a > b ? 1 : 0; }, databases: function () { return Promise.reject(new Error('Keine Datenbank in dieser Ansicht.')); } } });
    } catch (e4) { /* bleibt, wie es ist */ }

    /* Kanal (K3): ein Port je Ladevorgang, die Nonce geht nur einmal hinaus */
    var kanal = new MessageChannel(), port = kanal.port1, post = binde.call(MessagePort.prototype.postMessage, port);
    var anz = null;   // nacht-band-g: Anzeige über dem Original (35p-g), filter darf «gezogen» einrasten
    function sende(m) { if (anz && anz.filter) { try { m = anz.filter(m) || m; } catch (eF) { /* ohne Einrasten */ } } try { post(m); } catch (e) { /* Werkzeug weg */ } }
    W.parent.postMessage({ lw: 'ho', art: 'port', nonce: K.nonce }, '*', [kanal.port2]);
    try { W.print = function () { sende({ art: 'drucke' }); }; } catch (e2) { /* egal */ }

    function qVon(n) { var v = n && n.nodeType === 1 && n.getAttribute(ATTR), q = v ? +v : 0; return q > 0 && q === Math.floor(q) ? q : 0; }
    function gestempelt(n) { if (n && n.nodeType !== 1) n = n.parentNode; while (n && n.nodeType === 1) { if (qVon(n)) return n; n = n.parentNode; } return null; }
    function alle(q) { return qsa('[' + ATTR + '="' + q + '"]'); }
    var hk = {};   // nacht-par-b: Haken für Erweiterungen (Maus, Autokorrektur, Textfluss); leer = altes Verhalten
    var OHNE = { script: 1, style: 1, template: 1 };
    function name(n) { return String(n.localName || '').toLowerCase(); }
    function istSvg(n) { return !!n && n.nodeType === 1 && n.namespaceURI === 'http://www.w3.org/2000/svg'; }   // nacht-svg: Text in <svg> (<text>, <tspan>) hat im Browser kein contenteditable
    function texte(n, aus) {
      if (OHNE[name(n)]) return aus;
      for (var k = n.firstChild; k; k = k.nextSibling) { if (k.nodeType === 3) aus.push(k); else if (k.nodeType === 1 && !OHNE[name(k)]) texte(k, aus); }
      return aus;
    }
    function werte(n) { return texte(n, []).map(function (t) { return t.data; }); }

    /* ---------- Herkunft der Textknoten (Probe m9, Ansatz 1) ----------
       Bis zum ersten Eingriff eines Skripts ist das DOM der geparste Quelltext. Bis dahin bekommt jeder Textknoten seine Ordnungszahl g
       in der Textknoten-Liste des ganzen Dokuments (gleiche Regel wie LW.hoQuelle.alleTexte), Offset 0 und seinen Wert (soll).
       Danach (zu) entstehen keine neuen Einträge mehr; nur splitText vererbt g und Offset an das abgespaltene Stück.
       u = Ordnungszahl beim Erfassen (bleibt, auch wenn g nachrückt); urEl: je Element beim Einfrieren der Bereich [a, b) seiner u (n1-b). */
    var herkunft = new WeakMap(), stuecke = Object.create(null), urwert = Object.create(null), zu = false, mo0 = null, urEl = new WeakMap(), geleert = Object.create(null), urPar = [];   // urPar[u]: Elternelement beim Einfrieren (Art b, nacht-artb)
    /* nacht-artb: Zeichenketten, die das Skript als HTML einsetzt (innerHTML, outerHTML, insertAdjacentHTML, setHTMLUnsafe): { el, s }. Damit weiss das Werkzeug, ob ein Textknoten aus HTML stammt (dann darf ein Tag wie <b> in die Zeichenkette). */
    var htmlWege = [], HTML_NAMEN = { innerHTML: 1, outerHTML: 1, insertAdjacentHTML: 1, setHTMLUnsafe: 1 };
    function htmlMerke(el, v) { if (el && typeof v === 'string' && v.length <= 400000) { htmlWege.push({ el: el, s: v }); if (htmlWege.length > 600) htmlWege.shift(); } }
    function viaHtml(t) { var s = t.data; if (!s) return false; for (var i = htmlWege.length - 1; i >= 0; i--) { var w = htmlWege[i]; try { if (w.el.contains(t) && w.s.indexOf(s) >= 0) return true; } catch (e) { /* weiter */ } } return false; }   // nacht-artb
    function erfasse() {   // vor dem ersten Eingriff: ganz neu aufbauen (der Parser kann einen Knoten noch verlängern)
      if (zu) return;
      var l = texte(D, []); herkunft = new WeakMap(); stuecke = Object.create(null); urwert = Object.create(null);
      for (var g = 0; g < l.length; g++) { herkunft.set(l[g], { g: g, u: g, off: 0, soll: l[g].data }); stuecke[g] = [l[g]]; urwert[g] = l[g].data; }
      return l;
    }
    function vorEingriff() {   // vor dem ersten Eingriff eines Skripts (oder bei DOMContentLoaded): erfassen und einfrieren
      if (zu) return;
      var l = erfasse(); zu = true;
      (function lauf(n, z) {   // gleiche Reihenfolge wie texte(D): Bereich der u je Element
        for (var k = n.firstChild; k; k = k.nextSibling) {
          if (k.nodeType === 3) { urPar[z.n] = n; z.n++; }
          else if (k.nodeType === 1 && !OHNE[name(k)]) { var a0 = z.n; lauf(k, z); urEl.set(k, { a: a0, b: z.n }); }
        }
      })(D, { n: 0 });
      if (mo0) { mo0.disconnect(); mo0 = null; }
    }
    try {
      mo0 = new MutationObserver(function () { erfasse(); });
      mo0.observe(D, { childList: true, subtree: true, characterData: true });
      var schreibt = { Node: ['appendChild', 'insertBefore', 'replaceChild', 'removeChild', 'normalize', 'textContent', 'nodeValue'],
        Element: ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'insertAdjacentText', 'insertAdjacentElement', 'append', 'prepend', 'before', 'after', 'replaceWith', 'remove', 'replaceChildren', 'setHTMLUnsafe'],
        CharacterData: ['data', 'appendData', 'insertData', 'deleteData', 'replaceData', 'before', 'after', 'replaceWith', 'remove'],
        HTMLElement: ['innerText', 'outerText'], Document: ['write', 'writeln', 'open', 'append', 'prepend', 'replaceChildren', 'execCommand'],
        Range: ['insertNode', 'deleteContents', 'extractContents', 'surroundContents'] };
      Object.keys(schreibt).forEach(function (k) {
        var P = W[k] && W[k].prototype; if (!P) return;
        schreibt[k].forEach(function (nm) {
          var d = Object.getOwnPropertyDescriptor(P, nm); if (!d || !d.configurable) return;
          if (typeof d.value === 'function') { var f = d.value, hn = HTML_NAMEN[nm] === 1, ia = nm === 'insertAdjacentHTML'; d.value = function () { vorEingriff(); if (hn) { var pz = ia ? String(arguments[0]).toLowerCase() : ''; htmlMerke(ia && (pz === 'beforebegin' || pz === 'afterend') ? this.parentNode : this, ia ? arguments[1] : arguments[0]); } return f.apply(this, arguments); }; }   // nacht-artb: htmlMerke
          else if (d.set) { var s0 = d.set, hs = HTML_NAMEN[nm] === 1, ho = nm === 'outerHTML'; d.set = function (v) { vorEingriff(); if (hs) htmlMerke(ho ? this.parentNode : this, v); return s0.call(this, v); }; }
          else return;
          Object.defineProperty(P, nm, d);
        });
      });
      var teilen = Text.prototype.splitText;
      Text.prototype.splitText = function () {
        vorEingriff();
        var e = herkunft.get(this), alt = this.data, r = teilen.apply(this, arguments);
        if (e && e.soll === alt && r && r.nodeType === 3 && this.data + r.data === alt) {   // das neue Stück erbt Quellknoten und Offset
          e.soll = this.data;
          herkunft.set(r, { g: e.g, u: e.u, off: e.off + this.data.length, soll: r.data }); stuecke[e.g].push(r);
        }
        return r;
      };
      D.addEventListener('DOMContentLoaded', function () { vorEingriff(); }, true);
    } catch (eH) { zu = true; }   // ohne Beobachter keine Herkunft: alles bleibt beim alten Weg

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
      if (hk.marke) hk.marke(n);   // nacht-par-b: Griffe folgen der Marke
    }

    /* nacht-band: weitere gewählte Elemente (Shift-Klick), je eine dünne Marke; ein zweiter Shift-Klick nimmt das Element wieder weg */
    var dazu = [];
    function dazuWeg() { dazu.forEach(function (x) { if (x.m.parentNode) x.m.parentNode.removeChild(x.m); }); dazu = []; }
    function dazuMarke(n) {
      for (var j = 0; j < dazu.length; j++) if (dazu[j].n === n) { if (dazu[j].m.parentNode) dazu[j].m.parentNode.removeChild(dazu[j].m); dazu.splice(j, 1); return; }
      var m = D.createElement('div'), r = n.getBoundingClientRect();
      m.setAttribute('aria-hidden', 'true');
      m.style.cssText = 'position:absolute;pointer-events:none;z-index:2147483646;box-sizing:border-box;margin:0;padding:0;border-radius:2px;' +
        (K.farbe ? 'border:2px dashed rgb(' + K.farbe + ')' : 'outline:2px dashed Highlight') + ';left:' + (r.left + W.pageXOffset - 2) + 'px;top:' + (r.top + W.pageYOffset - 2) + 'px;width:' + (r.width + 4) + 'px;height:' + (r.height + 4) + 'px';
      D.documentElement.appendChild(m); dazu.push({ n: n, m: m });
    }
    var gewaehlt = null, bearb = null, punkt = null;
    /* Zusatz 8: zwischen Doppelklick und Start des Bearbeitens (Weg übers Werkzeug) das markierte Wort merken und Tasten puffern */
    var warte = null;   // { q, wort: Range|null, tasten: [], zeit, zu: nach toter Taste nichts mehr puffern, weg: Zahl verlorener Tasten }
    function warteEnde() { var w = warte; warte = null; if (w) clearTimeout(w.zeit); return w; }
    /* A5-3: aufgehaltene oder durchgelassene, aber nie angekommene Tasten nie still verwerfen. Bei «abgelehnt» meldet das Werkzeug schon (35d), dort nicht. */
    function tastenWeg(w, alle) { var n = w ? (alle ? w.tasten.length : 0) + w.weg : 0; if (n) sende({ art: 'tastenweg', q: w.q, anzahl: n }); }
    function zeichenTaste(e) { return !e.metaKey && !(e.ctrlKey && !e.altKey); }   // A5-2: Option (Mac) und AltGr (Windows: Ctrl+Alt) sind Zeichen, ⌘/Ctrl-Kürzel nicht
    /* nacht-skriptfett: Ein Element, das das Skript der Datei erzeugt hat (ohne Stempel), lässt sich über einen Selektor ansprechen: Kette von Tag-Namen mit Stelle unter gleichen Geschwistern,
       von der nächsten Id (oder body) bis zum Element. Gilt nur, wenn er genau dieses eine Element trifft; sonst null. */
    function cssEsc(x) { try { return W.CSS && W.CSS.escape ? W.CSS.escape(x) : String(x).replace(/[^a-zA-Z0-9_-]/g, '\\$&'); } catch (e) { return String(x); } }
    function selektorVon(el) {
      if (!el || el.nodeType !== 1 || el === D.documentElement) return null;
      var segs = [], p = el;
      try {
        for (; p && p.nodeType === 1 && p !== D.documentElement; p = p.parentNode) {
          if (p.id && /^[^\s]+$/.test(p.id) && qsa('#' + cssEsc(p.id)).length === 1) { segs.unshift('#' + cssEsc(p.id)); break; }
          var tag = p.localName, k = 0, gleich = 0;
          if (!tag) return null;
          if (tag === 'body' || tag === 'head') { segs.unshift(tag); break; }
          for (var sb = p.parentNode ? p.parentNode.firstElementChild : null; sb; sb = sb.nextElementSibling) if (sb.localName === tag) { gleich++; if (sb === p) k = gleich; }
          segs.unshift(tag + (gleich > 1 ? ':nth-of-type(' + k + ')' : ''));
        }
        var sel = segs.join(' > '), tr = qsa(sel);
        return tr.length === 1 && tr[0] === el && sel.length <= 600 ? sel : null;
      } catch (e) { return null; }
    }
    /* nacht-ls107b: Absatz-Element (Anzeige nicht inline) eines Skript-Elements: für Befehle wie Liste, Seitenumbruch, Einzug (Stilregel im Werkzeug) */
    function blockSelektor(el, grenze) {
      try {
        for (var p = el; p && p.nodeType === 1 && p !== grenze && !qVon(p); p = p.parentNode) {
          var d = W.getComputedStyle(p).display;
          if (d && d.indexOf('inline') !== 0 && d !== 'contents') { var sb = selektorVon(p); return sb ? { sel: sb, tag: name(p) } : null; }
        }
      } catch (e) { /* ohne blk */ }
      return null;
    }
    function info(n, von, ziel) {
      var q = qVon(n), r = n.getBoundingClientRect(), kette = [];
      for (var p = n; p && p.nodeType === 1; p = p.parentNode) { var x = qVon(p); if (x) kette.unshift(x); }
      var m = { art: 'wahl', q: q, tag: name(n), kette: kette, text: String(n.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120), anzahl: alle(q).length,
        rechteck: { x: r.left + W.pageXOffset, y: r.top + W.pageYOffset, b: r.width, h: r.height } };
      if (von) m.von = true;
      if (ziel && ziel !== n && ziel.nodeType === 1 && !qVon(ziel) && n.contains(ziel)) { var sl0 = selektorVon(ziel); if (sl0) { m.sel = sl0; m.selTag = name(ziel); } var bk0 = blockSelektor(ziel, n); if (bk0) m.blk = bk0; }   // nacht-skriptfett: das angeklickte Element hat das Skript erzeugt; nacht-ls107b: blk = sein Absatz-Element
      return m;
    }
    function waehle(n, von, ziel) {
      gewaehlt = n; zeigeMarke(n);
      sende(n ? info(n, von, ziel) : von ? { art: 'wahl', q: 0, kette: [], von: true } : { art: 'wahl', q: 0, kette: [] });   // von ohne Gegenstück (style, script, head): 35d behält die Wahl aus der Quelle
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
      if (!ae.length) return;
      if (bearb.karte) { flushKarte(ae); return; }
      /* eine Botschaft je Bearbeitungsschritt (A3-2): ein Knoten -> text, mehrere -> texte { liste } in Dokumentreihenfolge;
         alle i beziehen sich auf den Stand VOR diesem Schritt (die Gegenseite wendet absteigend an, ein geleerter Knoten fällt weg) */
      if (ae.length === 1) sende({ art: 'text', q: bearb.q, i: ae[0].i, vorher: ae[0].vorher, nachher: ae[0].nachher });
      else sende({ art: 'texte', q: bearb.q, liste: ae.map(function (x) { return { i: x.i, vorher: x.vorher, nachher: x.nachher }; }) });
      for (var k = ae.length - 1; k >= 0; k--) {   // absteigend: ein geleerter Knoten fällt in der Quelle weg, die Nummern davor bleiben
        var x = ae[k];
        if (x.nachher === '') bearb.basis.splice(x.i, 1); else bearb.basis[x.i] = x.nachher;
      }
    }
    /* Probe m9: Bearbeiten über die Herkunft. Ein Textknoten gilt als geprüft, wenn er erfasst ist, sein Text seit der Erfassung gleich blieb,
       der erfasste Quellknoten g in der Quelle denselben Wert hat (urwert) und das Stück an seinem Offset genau dort steht.
       Bearbeitet wird das grösste Element zwischen dem angeklickten Textknoten und dem gestempelten Element, dessen Textknoten alle geprüft sind. */
    function quellwerte(l) { var o = Object.create(null); (Array.isArray(l) ? l : []).forEach(function (x) { if (x && typeof x.g === 'number' && typeof x.wert === 'string') o[x.g] = x.wert; }); return o; }
    function geprueft(t, qu) { var el = erzL.get(t); if (el) return t.data === el.soll; var e = herkunft.get(t); return !!e && t.data === e.soll && typeof qu[e.g] === 'string' && urwert[e.g] === qu[e.g] && qu[e.g].substr(e.off, e.soll.length) === e.soll; }
    function herkunftsWeg(n, w, quellen) {
      var qu = quellwerte(quellen), t = null, r;
      if (w && w.wort && w.wort.startContainer && w.wort.startContainer.nodeType === 3) t = w.wort.startContainer;
      else if (punkt && D.caretRangeFromPoint && (r = D.caretRangeFromPoint(punkt.x, punkt.y)) && r.startContainer.nodeType === 3) t = r.startContainer;
      else if (punkt) t = textAmPunkt();   // nacht-ls107b
      if (!t && !w && !punkt) { var tl = texte(n, []); for (var ki = 0; ki < tl.length; ki++) if (herkunft.get(tl[ki]) && geprueft(tl[ki], qu)) { t = tl[ki]; break; } }   // nacht-par-i: «Text bearbeiten» vom Werkzeug aus (kein Doppelklick): erster geprüfter Textknoten
      /* nacht-ls107b: Bei user-select:none (Überschriften in <summary>, Knöpfe) springt die Wortauswahl des Doppelklicks in einen anderen Text der Seite. Liegt das Wort nicht am Punkt,
         gilt der Textknoten unter dem Punkt, und die falsche Wortauswahl wird verworfen (gemessen zf-ls105: h2#t2 bis h2#t5 nahmen den Text einer anderen Stelle). */
      if (punkt && t && D.elementFromPoint) { var ep = D.elementFromPoint(punkt.x, punkt.y), t2; if (ep && ep.nodeType === 1 && !ep.contains(t) && !(t.parentNode && t.parentNode.contains && t.parentNode.contains(ep)) && (t2 = textAmPunkt()) && t2 !== t) { t = t2; if (w) w.wort = null; } }   // der Text unter dem Zeiger, nicht ein anderer Text der Seite
      if (!t || !n.contains(t) || !geprueft(t, qu)) return null;
      if (!getroffen(w && w.wort && w.wort.startContainer === t ? w.wort : null, t)) return null;   // nacht-artb (m11 C): das Wort unter dem Mauszeiger muss in diesem Knoten liegen
      return hostFuer(t, n, qu);
    }
    /* nacht-artb: Treffer prüfen. Der Doppelklick auf Text aus CSS (::before, attr()) setzt die Auswahl ins nächste echte Wort (gemessen m11);
       dann liegt der Punkt nicht in dessen Rechtecken, und es wird nichts bearbeitet. */
    function getroffen(r, t) {
      if (!punkt) return true;
      try {
        if (!r) { r = D.caretRangeFromPoint ? D.caretRangeFromPoint(punkt.x, punkt.y) : null; if (!r || r.startContainer !== t) return true; var o = r.startOffset; r = D.createRange(); r.setStart(t, Math.max(0, o - 1)); r.setEnd(t, Math.min(t.data.length, o + 1)); }
        var l = r.getClientRects(); if (!l.length) return true;
        for (var i = 0; i < l.length; i++) { var c = l[i]; if (punkt.x >= c.left - 3 && punkt.x <= c.right + 3 && punkt.y >= c.top - 3 && punkt.y <= c.bottom + 3) return true; }
        return false;
      } catch (e) { return true; }
    }
    /* nacht-artb (m11 B): Lässt sich das Element um den Knoten nicht als Ganzes bearbeiten (Nachbarn vom Skript, Stücke anderer Quellknoten),
       wird nur dieser eine Knoten bearbeitbar: er bekommt für die Dauer der Bearbeitung eine eigene Hülle (span), danach steht er wieder wie vorher. */
    function einzeln(t, qu) {
      if (!/\S/.test(t.data) || !t.parentNode || t.parentNode.nodeType !== 1 || OHNE[name(t.parentNode)]) return null;
      return { n: t, qu: qu, einzeln: true };
    }
    function schluessel(x) { if (erzL.get(x)) return 'L'; var e = herkunft.get(x); return e ? 'u' + e.u : null; }
    function hostFuer(t, n, qu) {
      function ganz(el) { return texte(el, []).every(function (x) { return geprueft(x, qu); }); }
      var a = t.parentNode;
      if (!a || a.nodeType !== 1 || OHNE[name(a)]) return null;
      if (!ganz(a)) return einzeln(t, qu);
      /* n1-b: Ein Element, das das Skript gebaut oder umgefüllt hat (z. B. eine Hülle um Text aus mehreren Quell-Elementen), wird nie als Ganzes
         bearbeitbar: dann nur das Element direkt um den Knoten, und nur, wenn es allein Stücke dieses einen Quellknotens enthält. Hinauf geht es
         nur über Elemente, die genau ihre Quellknoten von vor dem Skriptlauf enthalten. */
      if (!wieVorher(a)) {   // nacht-artb: Knoten aus Zeichenketten des Skripts (L) dürfen neben Stücken eines Quellknotens stehen
        var u0 = null, gut = texte(a, []).every(function (x) { var k = schluessel(x); if (k === 'L') return true; if (!k) return false; if (u0 === null) u0 = k; return k === u0; });
        return gut ? { n: a, qu: qu } : einzeln(t, qu);
      }
      while (a !== n && a.parentNode && a.parentNode.nodeType === 1 && wieVorher(a.parentNode) && ganz(a.parentNode)) a = a.parentNode;
      return { n: a, qu: qu };
    }
    function wieVorher(el) {   // Element stand vor dem Skriptlauf und enthält genau seine damaligen Quellknoten (Stücke zählen zum Knoten)
      var r = urEl.get(el), da = Object.create(null), l = texte(el, []), k, e;
      if (!r) return false;
      for (k = 0; k < l.length; k++) { e = herkunft.get(l[k]); if (!e || e.u < r.a || e.u >= r.b) return false; da[e.u] = 1; }
      for (k = r.a; k < r.b; k++) if (!da[k] && !geleert[k]) return false;
      return true;
    }
    function gsVon(n) { var o = {}, l = []; texte(n, []).forEach(function (t) { var e = herkunft.get(t); if (e && !o[e.g]) { o[e.g] = 1; l.push(e.g); } }); return l.sort(function (a, b) { return a - b; }).slice(0, 20000); }
    function flushHerkunft(ae) {
      var K = bearb.karte, je = Object.create(null), gs = [], liste = [], k, j, x, e, g;
      for (k = 0; k < ae.length; k++) {
        x = ae[k]; e = herkunft.get(K.knoten[x.i]);
        if (!e || e.soll !== x.vorher) { aufbau(); return; }
        if (!je[e.g]) { je[e.g] = []; gs.push(e.g); }
        je[e.g].push({ e: e, x: x, off: e.off });
      }
      gs.sort(function (a, b) { return a - b; });
      for (k = 0; k < gs.length; k++) {   // je Quellknoten: Stücke von hinten nach vorn einsetzen (die Offsets davor bleiben gültig)
        g = gs[k]; var v = K.qu[g], l = je[g].slice().sort(function (a, b) { return b.off - a.off; });
        for (j = 0; j < l.length; j++) {
          if (v.substr(l[j].off, l[j].x.vorher.length) !== l[j].x.vorher) { aufbau(); return; }
          v = v.slice(0, l[j].off) + l[j].x.nachher + v.slice(l[j].off + l[j].x.vorher.length);
        }
        liste.push({ g: g, vorher: K.qu[g], nachher: v });
      }
      sende({ art: 'quelltexte', q: bearb.q, liste: liste });
      if (!bearb.kopien) bearb.kopien = hatKopien(ae.map(function (x) { return x.vorher; }));
      /* nachführen: Offsets der übrigen Stücke, Werte, Basis; ein leerer Quellknoten fällt beim Neu-Analysieren weg -> Nummern dahinter -1 */
      var leer = [];
      for (k = 0; k < gs.length; k++) {
        g = gs[k];
        (stuecke[g] || []).forEach(function (t) {
          var p = herkunft.get(t); if (!p) return; var verschub = 0;
          je[g].forEach(function (c) { if (c.off < p.off) verschub += c.x.nachher.length - c.x.vorher.length; });
          p.off += verschub;
        });
        je[g].forEach(function (c) { c.e.soll = c.x.nachher; });
        K.qu[g] = urwert[g] = liste[k].nachher;
        if (liste[k].nachher === '') leer.push(g);
      }
      for (k = ae.length - 1; k >= 0; k--) {
        x = ae[k];
        if (x.nachher === '') { bearb.basis.splice(x.i, 1); K.knoten.splice(x.i, 1); } else bearb.basis[x.i] = x.nachher;
      }
      leer.sort(function (a, b) { return b - a; }).forEach(function (g0) { umnummern(g0, K.qu); });
    }
    function umnummern(g0, qu) {   // Quellknoten g0 gibt es nicht mehr: seine Stücke vergessen, alle g > g0 um eins zurück
      (stuecke[g0] || []).forEach(function (t) { var p = herkunft.get(t); if (p) geleert[p.u] = 1; herkunft.delete(t); });
      var max = 0; Object.keys(stuecke).forEach(function (k) { if (+k > max) max = +k; });
      for (var g = g0; g < max; g++) {
        stuecke[g] = stuecke[g + 1]; urwert[g] = urwert[g + 1]; qu[g] = qu[g + 1];
        (stuecke[g] || []).forEach(function (t) { var p = herkunft.get(t); if (p) p.g = g; });
      }
      delete stuecke[max]; delete urwert[max]; delete qu[max];
    }
    /* ---------- Art b: Text, den das Skript der Datei selbst erzeugt ----------
       Ein Textknoten ohne Herkunft (kein Stück des Quelltexts) wird beim Doppelklick samt den gleichartigen Knoten seines Elternelements gemeldet (wunsch.erz).
       Das Werkzeug (35q) ordnet jeden einer Stelle zu und schickt das Ergebnis mit «bearbeite» zurück (erzeugt):
         k  Kopie eines Quellknotens g ab Offset off: der Knoten wird wie ein Stück von g behandelt (herkunft, stuecke); die Änderung geht als «quelltexte» an die Quelle,
            gleich lange Stücke von g in der Ansicht ziehen mit (gleiche).
         l  Zeichenketten im Skript (Segmente des Wortlauts): die Änderung muss ganz in einem Segment liegen und geht als «skriptliteral» an die Quelle.
         w  nur Leerraum.
       «erwartet» nennt dem Werkzeug die neuen Wortlaute; es lädt die Ansicht aus der Quelle neu und fragt mit «dumpe», ob sie dort stehen (sonst Rückgängig). */
    var erzL = new WeakMap(), erzK = new WeakSet(), erzX = new WeakMap(), litw = Object.create(null);   // nacht-ls107b: erzX = Knoten ohne Zuordnung (Meldung des Werkzeugs)
    /* nacht-ls107b: Knöpfe und Links mit user-select:none geben keine Wortauswahl, und caretRangeFromPoint liefert dort das Element statt des Textknotens:
       dann der Textknoten unter dem Punkt (sein Rechteck trifft), sonst der einzige Text des Elements unter dem Punkt */
    function textAmPunkt() {
      if (!punkt || !D.elementFromPoint) return null;
      try {
        var el = D.elementFromPoint(punkt.x, punkt.y); if (!el || el.nodeType !== 1) return null;
        var tl = texte(el, []).filter(function (x) { return /\S/.test(x.data); }), k, rr, rs, i;
        for (k = 0; k < tl.length; k++) { rr = D.createRange(); rr.selectNodeContents(tl[k]); rs = rr.getClientRects(); for (i = 0; i < rs.length; i++) if (punkt.x >= rs[i].left - 3 && punkt.x <= rs[i].right + 3 && punkt.y >= rs[i].top - 3 && punkt.y <= rs[i].bottom + 3) return tl[k]; }
        return tl.length === 1 ? tl[0] : null;
      } catch (e) { return null; }
    }
    function auswahlAmPunkt(r, x, y) {
      try { var l = r.getClientRects(); if (!l.length) return true; for (var i = 0; i < l.length; i++) if (x >= l[i].left - 3 && x <= l[i].right + 3 && y >= l[i].top - 3 && y <= l[i].bottom + 3) return true; return false; } catch (e) { return true; }
    }
    /* mac-modell-skript (auf nacht-ls107b: nach auswahlAmPunkt): Das Wort des Doppelklicks gilt nur, wenn es unter dem Mauszeiger liegt. In einem Link wählt der Browser beim Doppelklick kein
       neues Wort; dann stand noch die Auswahl der letzten Bearbeitung da, und das Werkzeug nahm deren Knoten (gemessen modell.html, Seitenleiste:
       Doppelklick auf «Kap. 3» nach «Kap. 2» -> Meldung «kommt vom Skript», oder stumm). Geht das Wort über zwei Textknoten
       (z. B. <b>Start</b><span>Inhalt</span> ohne Leerraum), gilt nur das Stück im Knoten unter dem Zeiger (gemessen: sonst wurde «Start» bearbeitet). */
    function wortAmPunkt(wort, x, y) {
      if (!wort || !D.caretRangeFromPoint) return wort;
      var c = null; try { c = D.caretRangeFromPoint(x, y); } catch (e) { return wort; }
      if (!c || !c.startContainer || c.startContainer.nodeType !== 3) return wort;
      var t = c.startContainer, r;
      try {
        if (!wort.intersectsNode(t)) return null;   // alte Auswahl an anderer Stelle: zählt nicht
        if (wort.startContainer === t && wort.endContainer === t) return wort;
        r = D.createRange();
        r.setStart(t, wort.startContainer === t ? wort.startOffset : 0);
        r.setEnd(t, wort.endContainer === t ? wort.endOffset : t.data.length);
      } catch (e2) { return wort; }
      return r.collapsed ? null : r;
    }
    function klickKnoten(w) {
      var r = w && w.wort && w.wort.startContainer && w.wort.startContainer.nodeType === 3 ? w.wort : (punkt && D.caretRangeFromPoint ? D.caretRangeFromPoint(punkt.x, punkt.y) : null);
      return r && r.startContainer.nodeType === 3 ? r.startContainer : textAmPunkt();
    }
    function ohneHerkunft(el) { return texte(el, []).filter(function (x) { return !herkunft.get(x) && !erzL.get(x); }); }
    /* nacht-artb: Texte um den Knoten in der Reihenfolge der Seite (bis 12 davor und danach, ohne Leerraum): das Werkzeug sucht die Stelle, in deren Umgebung in der Datei dieselben Texte stehen */
    function umfeldVon(alleT, t) {
      var i = alleT.indexOf(t), aus = [], seen = Object.create(null);
      if (i < 0) return aus;
      for (var k = Math.max(0, i - 12); k <= Math.min(alleT.length - 1, i + 12); k++) {
        if (k === i) continue;
        var w = alleT[k].data.replace(/\s+/g, ' ').trim().slice(0, 160);
        if (w.length >= 3 && !seen[w]) { seen[w] = 1; aus.push(w); }
      }
      return aus;
    }
    function nachbarVon(alleT, x) { var i = alleT.indexOf(x), a = i > 0 ? alleT[i - 1].data : null, b = i >= 0 && i + 1 < alleT.length ? alleT[i + 1].data : null; return { vor: a == null ? null : a.slice(-300), nach: b == null ? null : b.slice(0, 300) }; }
    /* nacht-artb: Text in SVG */
    function imSvg(t) { try { return !!(t.parentNode && t.parentNode.closest && t.parentNode.closest('svg') && W.SVGElement && t.parentNode instanceof W.SVGElement); } catch (e) { return false; } }
    function svgKnoten(el) {   // Text in einer SVG-Grafik: der Textknoten unter dem Mauszeiger (SVG-Text hat keine Wortauswahl wie HTML)
      if (!el || el.nodeType !== 1 || !imSvg({ parentNode: el })) return null;
      var tx = el.closest ? el.closest('text,tspan,textPath') : null, l = tx ? texte(tx, []).filter(function (x) { return /\S/.test(x.data); }) : [];
      return l.length ? l[0] : null;
    }
    function erzFelder(wm, n, wort, svgK) {
      var t = svgK || klickKnoten({ wort: wort });
      if (!t || !n.contains(t) || !t.parentNode || t.parentNode.nodeType !== 1) return;
      var l = ohneHerkunft(t.parentNode);
      if (!l.length || l.length > 40) return;
      wm.erz = l.map(function (x) { return x.data.slice(0, 20000); });
      wm.ek = l.indexOf(t);
      wm.eltern = elternVon(t); wm.elternN = l.map(function (x) { return elternVon(x); }); var z = linkZiel(t); if (z) wm.ziel = z;   // nacht-artb; nacht-ls107b: elternN = Elternelement je Knoten
      var alleT = texte(D, []).filter(function (x) { return /\S/.test(x.data); });   // nacht-artb: Text davor und danach in der Reihenfolge der Seite (für die Zuordnung bei mehrfachem Wortlaut)
      wm.nachbarn = l.map(function (x) { return nachbarVon(alleT, x); });
      wm.umfeld = umfeldVon(alleT, t);   // nacht-artb
      if (svgK) wm.svg = true;   // nacht-artb: SVG-Text lässt sich nicht an Ort und Stelle schreiben (contenteditable gilt nicht für SVG), das Werkzeug fragt nach dem neuen Text
    }
    /* nacht-timer: Tooltip einer Grafik (<title> als Kind eines SVG-Elements, vom Zeiger aus nach oben gesucht), den das Skript der Datei erzeugt hat: Felder zur Zuordnung wie bei «wunsch» */
    function tooltipVon(t, n) {
      try {
        var el = t && t.nodeType === 1 ? t : t && t.parentNode;
        for (; el && el.nodeType === 1 && imSvg({ parentNode: el }); el = el.parentNode) {
          for (var c = el.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 1 || name(c) !== 'title') continue;
            var tk = null; for (var k = c.firstChild; k; k = k.nextSibling) if (k.nodeType === 3 && /\S/.test(k.data)) { tk = k; break; }
            if (!tk || herkunft.get(tk) || erzL.get(tk)) continue;
            var wm = {}; erzFelder(wm, n, null, tk);
            if (Array.isArray(wm.erz)) return wm;
          }
        }
        /* nacht-ls107b: HTML-Attribut title, das das Skript gesetzt hat (Element ohne Stempel): der Wert ist der Tooltip; Zuordnung wie beim SVG-Tooltip über die Zeichenketten des Skripts */
        for (var e2 = t && t.nodeType === 1 ? t : t && t.parentNode; e2 && e2.nodeType === 1 && n && n.contains(e2); e2 = e2.parentNode) {
          if (imSvg({ parentNode: e2 }) || qVon(e2)) continue;
          var tv = e2.getAttribute('title');
          if (tv && /\S/.test(tv) && tv.length < 2000) { var ei = { tag: name(e2), cls: String(e2.getAttribute('class') || '').slice(0, 300) }; return { erz: [tv], ek: 0, eltern: ei, elternN: [ei], nachbarn: [{ vor: null, nach: null }], umfeld: [], svg: true, attr: true }; }
        }
      } catch (x) { /* ohne Tooltip */ }
      return null;
    }
    function erzeugtAblehnen(m) {   // ein Knoten ohne Zuordnung (art x): die Meldung des Werkzeugs zeigen (der angeklickte zuerst)
      if (!Array.isArray(m.erzeugt)) return false;
      /* nacht-ls107b: nur der angeklickte Knoten entscheidet. Liegt er in der Quelle (ek -1) oder ist er zugeordnet, beginnt die Bearbeitung; ein anderer Knoten ohne Zuordnung im selben Element
         meldet sich erst, wenn jemand ihn ändert (flushKarte). Vorher lehnte ein einziger solcher Knoten das ganze Element ab (zf-ls105, Quellenzeile unter der Tabelle). */
      var x = m.erzeugt[m.ek] && m.erzeugt[m.ek].art === 'x' ? m.erzeugt[m.ek] : null;
      if (!x) return false;
      sende({ art: 'abgelehnt', q: m.q, grund: 'erz', satz: String(x.satz || '').slice(0, 400) });
      return true;
    }
    function erzeugtEintragen(n, w, m) {
      var t = klickKnoten(w), qu = quellwerte(m.quellen);
      if (!Array.isArray(m.erzeugt) || !t || !t.parentNode || !n.contains(t)) return;
      var l = ohneHerkunft(t.parentNode);
      if (l.length !== m.erzeugt.length) return;
      l.forEach(function (x, k) {
        var z = m.erzeugt[k];
        if (!z || z.wert !== x.data) return;
        if (z.art === 'k' && typeof qu[z.g] === 'string' && urwert[z.g] === qu[z.g] && qu[z.g].substr(z.off, x.data.length) === x.data && stuecke[z.g]) {
          var e0 = herkunft.get(stuecke[z.g][0]); herkunft.set(x, { g: z.g, u: e0 ? e0.u : -1, off: z.off, soll: x.data }); stuecke[z.g].push(x); erzK.add(x);
        } else if (z.art === 'l' && Array.isArray(z.segs)) {
          erzL.set(x, { soll: x.data, segs: z.segs.map(function (sg) { litw[sg.lit] = sg.wert; return { s: sg.s, e: sg.e, lit: sg.lit, off: sg.off, d: sg.daten ? 1 : 0 }; }) });
        } else if (z.art === 'w') erzL.set(x, { soll: x.data, segs: [] });
        else if (z.art === 'v') erzL.set(x, { soll: x.data, segs: [], v: true, wert0: x.data, ort: ortVon(x) });   // mac-modell-skript: mehrere mögliche Quellen, das Werkzeug probiert sie per Neuladen
        else if (z.art === 'x') erzX.set(x, String(z.satz || '').slice(0, 400));   // nacht-ls107b: Knoten ohne Zuordnung, meldet sich erst beim Ändern
      });
    }
    /* mac-modell-skript: Ort eines Textknotens = Weg der Elementnummern von <body> zu seinem Elternelement (ohne die Marke). Nach dem Neuladen bildet das Skript
       die Seite gleich auf; «dumpe» mit orte prüft dann genau an dieser Stelle, ob der neue Text dort steht (nicht irgendwo in der Seite). */
    function elKinder(p) { var l = [], c; for (c = p.firstElementChild; c; c = c.nextElementSibling) if (c !== marke) l.push(c); return l; }
    function ortVon(x) {
      var w = [], e = x.parentNode;
      while (e && e !== D.body && e.nodeType === 1 && e.parentNode) { w.unshift(elKinder(e.parentNode).indexOf(e)); e = e.parentNode; }
      return e === D.body && w.length <= 200 ? w : null;
    }
    function ortEl(w) {
      var e = D.body, k;
      if (!Array.isArray(w) || !e) return null;
      for (k = 0; k < w.length && e; k++) e = elKinder(e)[w[k]] || null;
      return e;
    }
    function flushKarte(ae) {
      var K = bearb.karte, aeK = [], aeL = [], aeV = [], erwartet = [], vorab = [];
      var xm = ae.filter(function (x) { return erzX.has(K.knoten[x.i]); })[0];   // nicht erreichbar über hostFuer (x nie geprueft); Vorsicht, Test S1b. nacht-ls107b: ein Knoten ohne Zuordnung wurde geändert: sichtbare Meldung, nichts wird geschrieben (vor «v», damit kein erztext gesendet wird)
      if (xm) { aufbau(erzX.get(K.knoten[xm.i]) + ' Die Änderung wurde nicht übernommen.'); return; }
      ae.forEach(function (x) { var en = erzL.get(K.knoten[x.i]); (en ? (en.v ? aeV : aeL) : aeK).push(x); });
      for (var iv = 0; iv < aeV.length; iv++) {   // mac-modell-skript: «v» meldet nur alt/neu und den Ort; die Quelle wählt das Werkzeug (Versuch mit Neuladen)
        var xv = aeV[iv], ev = erzL.get(K.knoten[xv.i]);
        if (ev.soll !== xv.vorher || !ev.ort) { aufbau(); return; }
        if (xv.nachher === '') { aufbau('Dieser Text kommt vom Skript der Datei und darf nicht ganz leer werden. Lösche ihn im Code-Feld.'); return; }
      }
      aeV.forEach(function (x) { var en = erzL.get(K.knoten[x.i]); en.soll = x.nachher; bearb.basis[x.i] = x.nachher; sende({ art: 'erztext', q: bearb.q, wert0: en.wert0, nachher: x.nachher, ort: en.ort }); });
      aeK.forEach(function (x) { var e = herkunft.get(K.knoten[x.i]); if (e) vorab.push({ g: e.g, off: e.off, vorher: x.vorher, nachher: x.nachher, knoten: K.knoten[x.i], erz: erzK.has(K.knoten[x.i]) }); });
      if (aeL.length) { if (!flushLiteral(aeL, erwartet)) return; }
      if (aeK.length) {
        flushHerkunft(aeK);
        if (!bearb) return;
        vorab.forEach(function (c) { if (c.erz && c.nachher !== '') erwartet.push(c.nachher); });
        gleiche(vorab);
      }
      if (erwartet.length) sende({ art: 'erwartet', q: bearb.q, texte: erwartet });
    }
    function gleiche(vorab) {   // andere Stücke desselben Quellknotens in der Ansicht nachziehen (Ursprung und Kopie bleiben gleich)
      vorab.forEach(function (c) {
        (stuecke[c.g] || []).forEach(function (p) {
          var e = herkunft.get(p); if (!e || p === c.knoten || p.data !== e.soll) return;
          var ein = c.off - e.off;
          if (e.off === c.off && e.soll === c.vorher) { p.data = c.nachher; e.soll = c.nachher; }
          else if (ein >= 0 && ein + c.vorher.length <= e.soll.length && e.soll.substr(ein, c.vorher.length) === c.vorher) { e.soll = e.soll.slice(0, ein) + c.nachher + e.soll.slice(ein + c.vorher.length); p.data = e.soll; }
        });
      });
    }
    function flushLiteral(ae, erwartet) {
      var K = bearb.karte, neu = Object.create(null), alt = Object.create(null), versch = Object.create(null), lits = [], k, x, en, v, h, a0, a1, sg, c, o, lv, i;
      for (k = 0; k < ae.length; k++) {
        x = ae[k]; en = erzL.get(K.knoten[x.i]);
        if (!en || en.soll !== x.vorher || x.nachher === '') { aufbau(); return false; }
        v = 0; h = 0; var mm = Math.min(x.vorher.length, x.nachher.length);
        while (v < mm && x.vorher.charCodeAt(v) === x.nachher.charCodeAt(v)) v++;
        while (h < mm - v && x.vorher.charCodeAt(x.vorher.length - 1 - h) === x.nachher.charCodeAt(x.nachher.length - 1 - h)) h++;
        a0 = v; a1 = x.vorher.length - h;
        c = en.segs.filter(function (s0) { return s0.s <= a0 && a1 <= s0.e; });
        if (c.length > 1) { var cd = c.filter(function (s0) { return s0.d; }); if (cd.length === 1) c = cd; }   // nacht-timer: an der Grenze zwischen festem Stück und Wert aus den Daten gehört die Änderung dem Wert
        if (c.length !== 1) { aufbau('Dieser Teil des Textes wird vom Skript berechnet (er steht in keiner Zeichenkette des Skripts). Er lässt sich hier nicht ändern.'); return false; }   // liegt nicht ganz in einer Zeichenkette des Skripts (berechneter Teil)
        sg = c[0]; lv = neu[sg.lit] !== undefined ? neu[sg.lit] : litw[sg.lit];
        var adj = 0; (versch[sg.lit] || []).forEach(function (z) { if (z.pos <= sg.off) adj += z.delta; });   // nacht-artb: frühere Änderungen in derselben Zeichenkette verschieben die Stelle
        o = sg.off + adj + (a0 - sg.s);
        if (lv.substr(sg.off + adj, sg.e - sg.s) !== x.vorher.slice(sg.s, sg.e)) { aufbau(); return false; }
        if (alt[sg.lit] === undefined) { alt[sg.lit] = litw[sg.lit]; lits.push(sg.lit); }
        var ins = x.nachher.slice(v, x.nachher.length - h);
        neu[sg.lit] = lv.slice(0, o) + ins + lv.slice(o + (a1 - a0));
        (versch[sg.lit] = versch[sg.lit] || []).push({ pos: sg.off + (a0 - sg.s), delta: ins.length - (a1 - a0) });
        x.sg = sg; x.delta = x.nachher.length - x.vorher.length;
      }
      lits.sort(function (p, q) { return p - q; });
      sende({ art: 'skriptliteral', q: bearb.q, liste: lits.map(function (l) { return { lit: l, vorher: alt[l], nachher: neu[l] }; }) });
      lits.forEach(function (l) { litw[l] = neu[l]; });
      for (k = 0; k < ae.length; k++) {
        x = ae[k]; en = erzL.get(K.knoten[x.i]); en.soll = x.nachher;
        en.segs.forEach(function (s0) { if (s0 === x.sg) s0.e += x.delta; else { if (s0.s >= x.sg.e - x.delta) { s0.s += x.delta; s0.e += x.delta; } if (s0.lit === x.sg.lit && s0.off > x.sg.off) s0.off += x.delta; } });
        bearb.basis[x.i] = x.nachher; erwartet.push(x.nachher);
      }
      return true;
    }
    /* ---------- nacht-artb: Stücke eines vom Skript entfernten Quellknotens (S1) ----------
       Setzt das Skript ein Element per Zeichenkette neu (z. B. textContent='' und neue Knoten aus Teilen des alten Textes), ist der Quellknoten
       nicht mehr im Dokument (Waise), sein Wert aber bekannt. Neue Textknoten unter dem früheren Elternelement der Waise, deren Wortlaut der Reihe
       nach im Wert der Waise steht, werden Stücke davon (g, u, Offset). Leerraum zählt nur genau an der laufenden Stelle. */
    var waiseK = new WeakSet();
    function ohneQuelle(x) { return !herkunft.get(x) && !erzL.get(x); }
    function waisenIndex() {
      var m = new Map();
      Object.keys(stuecke).forEach(function (k) {
        var l = stuecke[k], i, e, p;
        if (!l || !l.length) return;
        for (i = 0; i < l.length; i++) if (l[i].isConnected) return;
        e = herkunft.get(l[0]); if (!e) return;
        p = urPar[e.u]; if (!p || p.nodeType !== 1 || !p.isConnected) return;
        if (!m.has(p)) m.set(p, []);
        m.get(p).push(+k);
      });
      return m;
    }
    function waisenZuordnen(P, gs) {
      var neu = texte(P, []).filter(ohneQuelle), j0 = 0, pos = 0, zahl = 0, belegt = Object.create(null);
      gs = gs.slice().sort(function (a, b) { return a - b; });
      neu.forEach(function (x) {
        if (!x.data) return;
        var leer = !/\S/.test(x.data);
        for (var j = j0; j < gs.length; j++) {
          var v = urwert[gs[j]], ab = j === j0 ? pos : 0, o = leer ? (v.substr(ab, x.data.length) === x.data ? ab : -1) : v.indexOf(x.data, ab);
          if (o >= 0) {
            var g = gs[j], e0 = herkunft.get(stuecke[g][0]);
            if (!belegt[g]) { belegt[g] = 1; stuecke[g].forEach(function (alt) { herkunft.delete(alt); }); stuecke[g] = []; }   // der entfernte Knoten zählt nicht mehr als Stück
            herkunft.set(x, { g: g, u: e0.u, off: o, soll: x.data }); stuecke[g].push(x); waiseK.add(x);
            j0 = j; pos = o + x.data.length; zahl++;
            return;
          }
          if (leer) return;
        }
      });
      return zahl;
    }
    function waisenFuer(t) {   // vor dem Bearbeiten: hat t keine Herkunft, die Waisen seiner Vorfahren zuordnen
      if (!t || t.nodeType !== 3 || !ohneQuelle(t)) return;
      var idx = waisenIndex();
      if (!idx.size) return;
      for (var P = t.parentNode; P && P.nodeType === 1; P = P.parentNode) if (idx.has(P)) { waisenZuordnen(P, idx.get(P)); if (herkunft.get(t)) return; }
    }
    /* nacht-artb: Steht der Text, der sich gerade ändert, noch woanders als Kopie des Skripts (Textknoten ohne Herkunft oder Attribut data-*,
       aria-label, title, alt), soll das Skript die Kopien neu bilden: das Werkzeug lädt die Ansicht nach dem Bearbeiten neu (fertig.neuladen). */
    var KOPIE_ATTR = /^(data-|aria-label$|title$|alt$|placeholder$)/;
    function hatKopien(alt) {
      alt = alt.map(function (v) { return String(v).trim(); }).filter(function (v) { return v.length >= 3; });
      if (!alt.length) return false;
      function trifft(w) { w = String(w).trim(); return w.length >= 3 && alt.some(function (v) { return w.indexOf(v) >= 0 || (w.length >= 4 && v.indexOf(w) >= 0); }); }
      var l = texte(D, []), k, el, i;
      for (k = 0; k < l.length; k++) if (!herkunft.get(l[k]) && (!bearb || !bearb.n.contains(l[k])) && trifft(l[k].data)) return true;
      el = qsa('*');
      for (k = 0; k < el.length; k++) for (i = 0; i < el[k].attributes.length; i++) { var a = el[k].attributes[i]; if (KOPIE_ATTR.test(a.name) && a.name.indexOf(ATTR) !== 0 && trifft(a.value)) return true; }
      return false;
    }
    /* nacht-artb: Angaben für die Zuordnung im Werkzeug (35q): Elternelement (Name, Klassen) und, für Text in einem Sprung-Link, die Quellknoten des Ziels */
    function linkZiel(t) {
      var p = t.parentNode, a = p && p.closest ? p.closest('a[href^="#"]') : null, id, z;
      if (!a) return null;
      try { id = decodeURIComponent(a.getAttribute('href').slice(1)); } catch (e) { id = a.getAttribute('href').slice(1); }
      z = id ? D.getElementById(id) : null;
      return z && !z.contains(a) && !a.contains(z) ? gsVon(z).slice(0, 2000) : null;
    }
    function elternVon(t) { var p = t.parentNode; return { tag: name(p), cls: String(p.getAttribute('class') || '').slice(0, 300) }; }
    /* nacht-artb: Bestand der Stellen mit Text vom Skript (für Zählung und Bericht). Ordnet zuerst alle Waisen zu wie beim Doppelklick. */
    function sichtbar(t) { return !unsichtbar(t); }
    function inventar() {
      waisenIndex().forEach(function (gs, P) { waisenZuordnen(P, gs); });
      var aus = { waisen: [], erz: [], quelle: 0 };
      texte(D, []).forEach(function (t, nr) {
        if (!/\S/.test(t.data) || (marke && marke.contains(t))) return;
        var w = t.data.trim().split(/\s+/).length, n = gestempelt(t), qu = urwert, h = null;
        if (waiseK.has(t)) { h = n ? hostFuer(t, n, qu) : null; aus.waisen.push({ nr: nr, wert: t.data.slice(0, 300), woerter: w, sichtbar: sichtbar(t), host: !!h, einzeln: !!(h && h.einzeln) }); }
        else if (!herkunft.get(t)) { if (aus.erz.length < 5000) aus.erz.push({ nr: nr, wert: t.data.slice(0, 2000), woerter: w, sichtbar: sichtbar(t), eltern: elternVon(t), ziel: linkZiel(t), gestempelt: !!n }); }
        else aus.quelle++;
      });
      sende({ art: 'inventarListe', waisen: aus.waisen.slice(0, 5000), erz: aus.erz, quelle: aus.quelle });
    }
    function aufraeumen() {
      if (!bearb) return null;
      var b = bearb; bearb = null;
      clearTimeout(b.zeit); clearTimeout(b.ruhe);
      if (b.mo) b.mo.disconnect();
      if (b.weg) b.weg.disconnect();
      if (b.svg) caretWeg();   // nacht-svg: kein contenteditable gesetzt, nur die eigene Schreibmarke entfernen
      else if (b.vorherCe === null) b.n.removeAttribute('contenteditable'); else b.n.setAttribute('contenteditable', b.vorherCe);
      if (b.huelle && b.huelle.parentNode) {   // nacht-artb: Hülle weg, der Text steht wieder wie vorher
        var hp = b.huelle.parentNode; while (b.huelle.firstChild) { if (b.huelle.firstChild.nodeType === 1 && name(b.huelle.firstChild) === 'br') b.huelle.removeChild(b.huelle.firstChild); else hp.insertBefore(b.huelle.firstChild, b.huelle); }
        hp.removeChild(b.huelle); if (gewaehlt === b.huelle) gewaehlt = hp;
      }
      return b;
    }
    function beende(grund) {
      if (!bearb) return;
      flush();
      var b = aufraeumen();
      if (b) sende(b.kopien ? { art: 'fertig', q: b.q, grund: grund || 'ende', neuladen: true } : { art: 'fertig', q: b.q, grund: grund || 'ende' });   // neuladen: Kopien des geänderten Textes, das Skript soll sie neu bilden (nacht-artb)
    }
    function aufbau(satz) { var b = aufraeumen(); if (b) sende(satz ? { art: 'aufbau', q: b.q, satz: satz } : { art: 'aufbau', q: b.q }); }   // satz: eigene Meldung (Art b)
    function plane() {
      if (!bearb) return;
      clearTimeout(bearb.zeit); clearTimeout(bearb.ruhe);
      bearb.zeit = setTimeout(flush, 400);
      bearb.ruhe = setTimeout(function () { if (bearb) { var q = bearb.q; flush(); sende({ art: 'ruhe', q: q }); } }, 1000);
    }
    /* mac-modell-skript (Klasse E): Ein Element steht mehrmals in der Ansicht mit derselben Kennung (das Skript hat es geklont, z. B. der Kopf einer Tabelle,
       die über mehrere Seiten läuft). Haben alle Kopien genau den Text der Quelle, ist die Quelle eindeutig: bearbeitet wird die angeklickte Kopie, geschrieben
       wird in die Quelle (wie bei jedem Element), und nach dem Bearbeiten lädt das Werkzeug die Ansicht neu, damit das Skript die anderen Kopien neu bildet. */
    function kopieWaehlen(liste, w, m) {
      var soll = Array.isArray(m.texte) ? m.texte : null, t, l;
      if (!soll || !soll.length) return null;
      liste = Array.prototype.slice.call(liste);   // alle() gibt eine NodeList
      if (!liste.every(function (n) { var v = werte(n); return v.length === soll.length && v.every(function (x, i) { return x === soll[i]; }); })) return null;
      t = klickKnoten(w);
      l = t ? liste.filter(function (n) { return n.contains(t); }) : liste.filter(function (n) { return n === gewaehlt; });
      return l.length === 1 ? l[0] : null;
    }
    function bearbeite(m) {
      var w = warteEnde(); if (w && w.q !== m.q) { tastenWeg(w, true); w = null; }
      var liste = alle(m.q), kopieGew = null;
      if (liste.length > 1 && (kopieGew = kopieWaehlen(liste, w, m))) liste = [kopieGew];
      if (liste.length !== 1) { sende({ art: 'abgelehnt', q: m.q, grund: liste.length ? 'kopie' : 'fehlt' }); return; }
      var n = liste[0];
      if (OHNE[name(n)]) { sende({ art: 'abgelehnt', q: m.q, grund: 'rohtext' }); return; }
      var ist = werte(n), soll = m.texte || [];
      if (!ist.length && m.leer === true && !soll.length) { n.insertBefore(D.createTextNode(''), n.firstChild); ist = ['']; soll = ['']; }   // nacht-par-f: neuer leerer Absatz (Enter); 35b setzt den ersten Text
      if (!ist.length) { sende({ art: 'abgelehnt', q: m.q, grund: 'leer' }); return; }
      var karte = null;
      if (ist.length !== soll.length || ist.some(function (v, i) { return v !== soll[i]; })) {   // Reihenfolge anders: Probe m9, Weg über die Herkunft
        if (erzeugtAblehnen(m)) return;
        erzeugtEintragen(n, w, m);   // Art b: vom Skript erzeugte Textknoten einer Quelle zuordnen
        karte = herkunftsWeg(n, w, m.quellen);
        if (!karte) { sende({ art: 'abgelehnt', q: m.q, grund: 'skript' }); return; }
        if (karte.einzeln) {   // nacht-artb: eigene Hülle nur für diesen Knoten (wird in aufraeumen wieder entfernt)
          if (bearb) beende('neu');
          var hl = D.createElement('span'); karte.n.parentNode.insertBefore(hl, karte.n); hl.appendChild(karte.n); karte.huelle = hl; karte.n = hl;
        }
        n = karte.n; ist = werte(n);
      }
      if (bearb) beende('neu');
      gewaehlt = n; zeigeMarke(n);
      bearb = { n: n, q: m.q, basis: ist, zeit: 0, ruhe: 0, vorherCe: n.getAttribute('contenteditable'), karte: karte ? { knoten: texte(n, []), qu: karte.qu } : null, svg: istSvg(n), huelle: karte && karte.huelle || null, kopien: !!kopieGew };   // mac-modell-skript: kopieGew -> nach dem Bearbeiten neu laden (Kopien neu bilden)   // nacht-svg: svg; nacht-artb: huelle, kopien
      if (!bearb.svg) {   // nacht-svg: SVG-Text bleibt ohne contenteditable (der Browser kennt es dort nicht); die Tasten setzt svgTaste in Textänderungen um
        n.setAttribute('contenteditable', 'plaintext-only');
        if (n.contentEditable !== 'plaintext-only') n.setAttribute('contenteditable', 'true');   // Browser ohne plaintext-only: Einfügen (paste) und Aufbau-Wächter bleiben die Sperre
      }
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
        var sel = W.getSelection(), wort = w && w.wort && n.contains(w.wort.startContainer) && n.contains(w.wort.endContainer) ? w.wort : null;
        var r = wort || (punkt && D.caretRangeFromPoint ? D.caretRangeFromPoint(punkt.x, punkt.y) : null);
        if (!wort && punkt && (!r || r.startContainer.nodeType !== 3)) { var tp = textAmPunkt(); if (tp && n.contains(tp)) { r = D.createRange(); r.setStart(tp, 0); r.collapse(true); } }   // nacht-ls107b: Knopf/Link ohne Wortauswahl
        if (m.anfang === true) { var t0 = texte(n, [])[0]; r = D.createRange(); if (t0) r.setStart(t0, 0); else r.selectNodeContents(n); r.collapse(true); }   // nacht-par-f: nach Enter am Anfang des neuen Absatzes
        if (!r || !n.contains(r.startContainer)) { r = D.createRange(); r.selectNodeContents(n); r.collapse(false); }
        sel.removeAllRanges(); sel.addRange(r);
        /* Doppelklick ohne Wortauswahl des Browsers (z. B. user-select: none in der Datei): das Wort an der Stelle selbst markieren */
        if (w && !wort && sel.modify) { sel.modify('move', 'backward', 'word'); sel.modify('extend', 'forward', 'word'); if (!sel.rangeCount || !n.contains(sel.getRangeAt(0).endContainer) || !n.contains(sel.getRangeAt(0).startContainer)) { sel.removeAllRanges(); sel.addRange(r); } }   // nacht-svg: auch der Anfang muss im Element liegen (winzige Texte wie eine Ziffer: die Wortauswahl griff auf den Text davor)
        if (bearb.svg) { W.focus(); zeigeCaret(); }   // nacht-svg
      } catch (e) { /* Cursor bleibt, wo der Browser ihn setzt */ }
      punkt = null;
      sende({ art: 'bearbeitet', q: m.q });
      if (w) w.tasten.forEach(function (k) {   // aufgehaltene Tasten jetzt eintippen (ersetzt das markierte Wort)
        if (k === 'Backspace') eingabe('deleteContentBackward', '');
        else if (k === 'Delete') eingabe('deleteContentForward', '');
        else eingabe('insertText', k);
      });
      tastenWeg(w, false);   // tote Taste und was danach vor dem Start kam
    }

    /* ---------- Ereignisse der Seite (nur echte Eingaben, keine vom Skript der Datei ausgelösten) ---------- */
    /* nacht-artb: Ein Klick auf einen Link wirkt erst nach LINK_WARTEN ms (Sprung der Brücke und Klick-Ereignis für das Skript der Datei, nachgereicht).
       Kommt vorher der zweite Klick eines Doppelklicks, springt nichts: der Doppelklick bearbeitet den Text des Links, der Link bleibt unter der Maus. */
    var LINK_WARTEN = 450, linkZeit = 0, nachgereicht = null;
    /* nacht-artb: Bedienelemente der Datei (Link, Knopf, Zusammenfassung, Feld, Zeiger-Mauszeiger, Rolle, Tabulator-Stopp) behalten ihre Klicks, anderes (reiner Text) nicht */
    var BEDIEN = 'a[href],button,summary,input,select,textarea,label,option,[contenteditable],[onclick],[tabindex],[role=button],[role=tab],[role=link],[role=menuitem],[role=switch],[role=checkbox],[role=radio],[role=option],[role=treeitem]';
    function interaktiv(t) { try { return !!(t.closest && t.closest(BEDIEN)) || W.getComputedStyle(t).cursor === 'pointer'; } catch (e) { return true; } }
    function linkAus(a) { var h = a.getAttribute('href') || ''; if (h.charAt(0) === '#') rolleZu(h.slice(1)); else sende({ art: 'link', href: h.slice(0, 300) }); }
    function linkStopp() { if (linkZeit) { clearTimeout(linkZeit); linkZeit = 0; } }
    D.addEventListener('click', function (e) {
      if (!e.isTrusted) { if (e === nachgereicht) e.preventDefault(); return; }   // nachgereichter Klick: das Skript der Datei sieht ihn, der Browser folgt dem Link nicht
      if (hk.klick && hk.klick(e)) return;   // nacht-par-b: Klick nach einer Geste (Griff, Gummiband) gehört der Geste
      var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
      try { if (t && t.closest && t.closest('summary')) e.preventDefault(); } catch (es) { /* ohne */ }   // nacht-ls107b: ein Klick auf eine Überschrift in <summary> klappt das Kapitel nicht auf/zu (der Doppelklick verschob sonst den Text unter dem Zeiger: zf-ls105 h2#t2 bis t5)
      var a = t && t.closest ? t.closest('a[href]') : null, bt = !a && t && t.closest ? t.closest('button') : null, drin = bearb && t && bearb.n.contains(t);   // nacht-ls107b: bt = Knopf: gleiche Verzögerung wie beim Link, sonst verschiebt seine Aktion den Text unter dem Zeiger vor dem Bearbeiten (zf-ls105 «Alle aufklappen»)
      if (a || bt) {
        e.preventDefault();
        if (!drin) {
          e.stopImmediatePropagation(); linkStopp();
          if (e.detail <= 1) {
            var ziel = e.target, x0 = e.clientX, y0 = e.clientY;
            linkZeit = setTimeout(function () {
              linkZeit = 0; if (a) linkAus(a);
              var ev; try { ev = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: W, detail: 1, clientX: x0, clientY: y0, button: 0 }); } catch (e5) { ev = null; }
              if (ev && ziel && ziel.isConnected) { nachgereicht = ev; try { ziel.dispatchEvent(ev); } catch (e6) { /* Fehler der Datei */ } nachgereicht = null; }
            }, LINK_WARTEN);
          }
        }
      }
      if (!drin && !a && t && !interaktiv(t)) e.stopPropagation();   // nacht-artb: Text anklicken löst keine Eigenaktion der Datei aus (z. B. Folien weiterschalten), sonst wandert das Ziel des Doppelklicks weg
      if (drin) return;   // Klick im bearbeiteten Element: Cursor setzen
      if (e.shiftKey && !bearb) { var nd = gestempelt(t); if (nd) { dazuMarke(nd); var md = info(nd); md.dazu = true; sende(md); } return; }   // nacht-band: Shift-Klick wählt dazu
      if (bearb) beende('klick');
      dazuWeg(); waehle(gestempelt(t), false, t);   // nacht-skriptfett: t = das angeklickte Element
    }, true);
    /* nacht-band: freies Verschieben. Nur wenn das Werkzeug es einschaltet (ziehmodus) und nur das gewählte Element; während des Ziehens
       verschiebt die Ansicht das Element nur sichtbar (translate), beim Loslassen kommt «gezogen {q, dx, dy}», die Quelle ändert das Werkzeug */
    var ziehAn = false, zug = null;
    D.addEventListener('mousedown', function (e) {
      if (!e.isTrusted || !ziehAn || bearb || e.button !== 0 || e.shiftKey || !gewaehlt || !D.documentElement.contains(gewaehlt)) return;
      var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
      if (!t || !gewaehlt.contains(t)) return;
      e.preventDefault(); e.stopPropagation();
      zug = { n: gewaehlt, x: e.clientX, y: e.clientY, alt: gewaehlt.style.translate || '', dx: 0, dy: 0 };
      if (hk.zugStart) hk.zugStart(zug);   // nacht-par-b: Führungslinien
    }, true);
    D.addEventListener('mousemove', function (e) {
      if (!zug) return;
      zug.dx = Math.round(e.clientX - zug.x); zug.dy = Math.round(e.clientY - zug.y);
      if (hk.zug) hk.zug(zug, e);   // nacht-par-b: Einrasten (ändert dx/dy)
      zug.n.style.translate = zug.dx + 'px ' + zug.dy + 'px'; zeigeMarke(zug.n);
    }, true);
    D.addEventListener('mouseup', function (e) {
      if (!zug) return;
      var z = zug; zug = null; e.preventDefault(); e.stopPropagation();
      if (hk.zugEnde) hk.zugEnde(z);   // nacht-par-b
      z.n.style.translate = z.alt;
      if (z.dx || z.dy) sende({ art: 'gezogen', q: qVon(z.n), dx: z.dx, dy: z.dy }); else zeigeMarke(z.n);
    }, true);
    D.addEventListener('contextmenu', function (e) {   // nacht-band: Rechtsklick zeigt das Menü des Werkzeugs (nicht in Feldern der Datei, nicht beim Bearbeiten)
      if (!e.isTrusted || bearb || inFeld(e.target)) return;
      var n = gestempelt(e.target); if (!n) return;
      e.preventDefault(); e.stopPropagation();
      if (n !== gewaehlt) { dazuWeg(); waehle(n); }
      var km = { art: 'kontext', q: qVon(n), x: Math.round(e.clientX), y: Math.round(e.clientY) }, tt = tooltipVon(e.target, n);
      if (tt) km.tip = tt;   // nacht-timer: Tooltip der Grafik unter dem Zeiger
      sende(km);
    }, true);
    /* nacht-ls107b: Text, den die Datei für die Maus durchlässig macht (pointer-events:none, z. B. der Titel über einer Grafik, lernbegleiter-ls107 «Planen»): ein Doppelklick trifft die Grafik darunter.
       Liegt der Punkt auf dem Text eines solchen Elements, das das Werkzeug kennt, gilt dieser Text (Wort unter dem Punkt). -> { n, wort } | null */
    function durchsichtig(x, y) {
      try {
        var els = D.body.getElementsByTagName('*');
        for (var i = 0; i < els.length; i++) {
          var el = els[i]; if (!gestempelt(el) || W.getComputedStyle(el).pointerEvents !== 'none') continue;
          for (var c = el.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 3 || !/\S/.test(c.data)) continue;
            var r = D.createRange(); r.selectNodeContents(c);
            var inn = false, rs = r.getClientRects(); for (var j = 0; j < rs.length; j++) if (x >= rs[j].left && x <= rs[j].right && y >= rs[j].top && y <= rs[j].bottom) inn = true;
            if (!inn) continue;
            for (var k = 0; k < c.data.length; k++) {
              var r1 = D.createRange(); r1.setStart(c, k); r1.setEnd(c, k + 1);
              var b = r1.getBoundingClientRect(); if (!(x >= b.left && x <= b.right && y >= b.top && y <= b.bottom)) continue;
              var a0 = k, a1 = k + 1, WZ = /[\w\u00C0-\u024F]/;
              while (a0 > 0 && WZ.test(c.data.charAt(a0 - 1))) a0--;
              while (a1 < c.data.length && WZ.test(c.data.charAt(a1))) a1++;
              var w = D.createRange(); w.setStart(c, a0); w.setEnd(c, a1);
              return { n: el, wort: w };
            }
          }
        }
      } catch (e) { /* ohne */ }
      return null;
    }
    D.addEventListener('dblclick', function (e) {
      if (!e.isTrusted || bearb) return;
      var dsl = durchsichtig(e.clientX, e.clientY), n = gestempelt(dsl ? dsl.n : e.target);
      if (!n) return;
      if (dsl) { try { var sl9 = W.getSelection(); sl9.removeAllRanges(); sl9.addRange(dsl.wort); } catch (x9) { /* ohne */ } }
      gewaehlt = n; punkt = { x: e.clientX, y: e.clientY };
      var wort = null;
      try { var sl = W.getSelection(); if (sl.rangeCount && !sl.isCollapsed) { var r0 = sl.getRangeAt(0); if (n.contains(r0.startContainer) && n.contains(r0.endContainer) && auswahlAmPunkt(r0, e.clientX, e.clientY)) wort = r0.cloneRange(); } } catch (x) { /* ohne Wort */ }   // nacht-ls107b: nur eine Auswahl unter dem Mauszeiger (bei Knöpfen mit user-select:none blieb die alte Auswahl eines anderen Textes stehen)
      wort = wortAmPunkt(wort, e.clientX, e.clientY);   // mac-modell-skript: Wort über zwei Knoten -> nur das Stück im Knoten unter dem Zeiger
      tastenWeg(warteEnde(), true);
      var svgK = svgKnoten(e.target); if (svgK && herkunft.get(svgK)) svgK = null;   // nacht-artb: Text in einer SVG-Grafik, den das Skript erzeugt hat
      if (!svgK) warte = { q: qVon(n), wort: wort, tasten: [], zu: false, weg: 0, zeit: setTimeout(function () { var w = warte; warte = null; tastenWeg(w, true); }, 3000) };   // lehnt das Werkzeug ab, kommt kein Start: nach 3 s nichts mehr aufhalten
      waisenFuer(svgK || klickKnoten({ wort: wort }));   // nacht-artb: S1
      var wm = { art: 'wunsch', q: qVon(n), gs: gsVon(n) }; erzFelder(wm, n, wort, svgK);
      sende(wm);
    }, true);
    /* Eingabefelder und bearbeitbare Bereiche der Datei selbst (nicht unser Bearbeiten-Modus): nur ⌘Z/Y bleiben dem Browser, sonst ginge das native Rückgängig verloren; ⌘S/⌘P gehen weiter ans Werkzeug */
    function inFeld(t) {
      if (t && t.nodeType !== 1) t = t.parentNode;
      if (!t || t.nodeType !== 1 || (bearb && bearb.n.contains(t))) return false;
      try { return !!((t.closest && t.closest('input,textarea,select')) || t.isContentEditable); } catch (e) { return false; }
    }
    /* nacht-par-i: Kürzel-Kennung «c» (⌘/Strg) «a» (Alt) «s» (Umschalt) + «-» + Taste, z. B. cs-g = ⇧⌘G, as-arrowup = ⌥⇧↑ */
    var KZ = /^(c-(x|c|v|d|g|l|a|f|8)|cs-(g|d|backspace|v)|ca-(l|a|m)|cas-v|escape|tab|s-tab|f2|f3|f5|s-f5|a-arrow(up|down)|as-arrow(up|down)|delete|backspace|enter)$/;
    function kzVon(e) {
      var k = String(e.key || ''), c = String(e.code || '');
      if (k.length !== 1 || e.altKey) { var m1 = /^Key([A-Z])$/.exec(c) || /^Digit(\d)$/.exec(c); if (m1) k = m1[1]; }
      k = k.toLowerCase(); if (!k || k === 'dead' || k === 'process' || k === 'unidentified') return '';
      var mods = ((e.metaKey || e.ctrlKey) ? 'c' : '') + (e.altKey ? 'a' : '') + (e.shiftKey ? 's' : '');
      return mods ? mods + '-' + k : k;
    }
    function kzOk(kz, e) {
      var mod = /^c/.test(kz), t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
      if (!gewaehlt || !D.documentElement.contains(gewaehlt)) { if (!mod || !/^(c-(a|f|v|8)|cas-v|ca-m|f3|f5|s-f5)$/.test(kz)) return false; }
      if (!mod && /^(escape|tab|s-tab|delete|backspace|enter|f2)$/.test(kz)) {
        if (t && t.closest && t.closest('a,button,summary,select,[tabindex]')) return false;
        if (/^(tab|s-tab)$/.test(kz)) return !!(gewaehlt && gewaehlt.closest && gewaehlt.closest('li'));
      }
      if (/^c-(c|x|a)$/.test(kz)) { try { var sl = W.getSelection(); if (sl && !sl.isCollapsed) return false; } catch (x) { /* weiter */ } }
      return true;
    }
    D.addEventListener('keydown', function (e) {
      if (!e.isTrusted) return;
      var mod = e.metaKey || e.ctrlKey, k = String(e.key || '').toLowerCase();
      if (mod && !e.altKey && !e.shiftKey && (k === 'b' || k === 'i' || k === 'u' || k === 'k') && !inFeld(e.target)) {   // nacht-band (B6): Formate ans Werkzeug, Auswahl zuerst
        e.preventDefault(); e.stopPropagation();
        if (bearb) flush();
        meldeAuswahl(true);
        sende({ art: 'taste', taste: k, shift: false });
        return;
      }
      if (mod && !e.altKey && (k === 's' || k === 'p' || ((k === 'z' || k === 'y') && !inFeld(e.target)))) {
        e.preventDefault(); e.stopPropagation();
        if (bearb && (k === 'z' || k === 'y')) beende('taste'); else if (bearb) flush();
        sende({ art: 'taste', taste: k, shift: !!e.shiftKey });
        return;
      }
      if (e.key === 'F6' && !mod && !e.altKey) { e.preventDefault(); e.stopPropagation(); if (bearb) flush(); sende({ art: 'taste', taste: 'f6', shift: !!e.shiftKey }); return; }   // nacht-band: Bereichssprung ans Werkzeug
      if (!bearb && !warte && ziehAn && gewaehlt && !mod && !inFeld(e.target) && /^Arrow(Left|Right|Up|Down)$/.test(e.key) && D.documentElement.contains(gewaehlt)) {   // nacht-band: Pfeiltasten im Modus «Frei verschieben» (Umschalt 10 px, Alt: Grösse)
        e.preventDefault(); e.stopPropagation();
        var st = e.shiftKey ? 10 : 1, ri = e.key.slice(5), ddx = ri === 'Left' ? -st : ri === 'Right' ? st : 0, ddy = ri === 'Up' ? -st : ri === 'Down' ? st : 0, rg0 = gewaehlt.getBoundingClientRect();
        if (e.altKey) {   // Grösse des Inhalts (wie width/height im style): bei box-sizing:content-box ohne Innenabstand und Rand
          var cs = getComputedStyle(gewaehlt), px = function (k) { return parseFloat(cs[k]) || 0; }, inhalt = cs.boxSizing !== 'border-box' && !(gewaehlt instanceof SVGElement);
          var bb = Math.round(rg0.width - (inhalt ? px('paddingLeft') + px('paddingRight') + px('borderLeftWidth') + px('borderRightWidth') : 0)), hh = Math.round(rg0.height - (inhalt ? px('paddingTop') + px('paddingBottom') + px('borderTopWidth') + px('borderBottomWidth') : 0));
          sende({ art: 'gross', q: qVon(gewaehlt), b: Math.max(1, bb + ddx), h: Math.max(1, hh + ddy) });
        }
        else sende({ art: 'gezogen', q: qVon(gewaehlt), dx: ddx, dy: ddy });
        return;
      }
      /* nacht-par-i: übrige Kürzel des Werkzeugs (⌘X/C/V/D/G/L/A/F/8, Esc, Entf, Rücktaste, Enter, F2, F3, F5, Alt+Pfeil, Tab in Listen …) ans Werkzeug, wie bei Fokus im Werkzeug */
      if (!bearb && !warte && !e.isComposing && !inFeld(e.target)) {
        var kz = kzVon(e);
        if (kz && KZ.test(kz) && kzOk(kz, e)) { e.preventDefault(); e.stopPropagation(); sende({ art: 'taste', taste: 'kz', kz: kz }); return; }
      }
      if (!bearb && warte) {   // Zusatz 8: Doppelklick, Bearbeiten startet gleich: Zeichen, Rücktaste, Entf aufheben (nicht in Feldern der Datei, nicht während IME)
        var k8 = String(e.key || '');
        if (e.key === 'Escape') { warteEnde(); return; }   // bewusst abgebrochen: keine Meldung
        if (!e.isComposing && !inFeld(e.target)) {
          /* A5-2: tote Taste (Akzent) lässt sich nicht nachspielen: Puffer zu, Taste geht durch, zählt als verworfen (Hinweis) */
          if (k8 === 'Dead') { warte.zu = true; warte.weg++; return; }
          if ((k8.length === 1 && zeichenTaste(e)) || ((k8 === 'Backspace' || k8 === 'Delete') && !mod)) {
            if (warte.zu || warte.tasten.length >= 200) { warte.weg++; return; }
            e.preventDefault(); e.stopPropagation(); warte.tasten.push(k8); return;
          }
        }
      }
      if (bearb && hk.taste && hk.taste(e, bearb.n)) return;   // nacht-par-b: Autokorrektur beim Tippen
      if (!bearb) return;
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !bearb.karte) { e.preventDefault(); e.stopPropagation(); absatzTeilen(); return; }   // nacht-par-f: Enter teilt den Absatz wie in Word
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); e.stopPropagation(); beende(e.key === 'Escape' ? 'esc' : 'enter'); }
      else if (e.key === 'Enter') e.preventDefault();   // Zeilenumbruch gibt es im Text des Originals nicht
      else if (bearb.svg) svgTaste(e);   // nacht-svg: Tasten in SVG-Text
    }, true);
    /* nacht-par-f (P1): Enter beim Bearbeiten. Markierter Text wird zuerst gelöscht; dann Stelle (Textknoten i im bearbeiteten Element, Offset o)
       bestimmen, letzten Unterschied senden, Bearbeiten beenden und «absatz» melden. Das Werkzeug teilt den Absatz in der Quelle und beginnt
       danach das Bearbeiten im neuen Absatz. Ohne Textknoten an der Stelle: wie bisher nur beenden. */
    function absatzTeilen() {
      var sel = W.getSelection();
      if (sel && sel.rangeCount && !sel.isCollapsed) eingabe('deleteContentBackward', '');
      var l = texte(bearb.n, []), i = -1, o = 0;
      if (sel && sel.rangeCount) {
        var r = sel.getRangeAt(0), c = r.startContainer;
        if (c.nodeType === 3) { i = l.indexOf(c); o = r.startOffset; }
        else for (var k = 0; k < l.length; k++) { try { if (r.comparePoint(l[k], 0) >= 0) { i = k; o = 0; break; } } catch (x) { break; } }
        if (i < 0 && c.nodeType !== 3 && l.length) { i = l.length - 1; o = l[i].data.length; }
      }
      var q = bearb.q;
      flush();
      var basis = bearb ? bearb.basis.slice() : [];
      beende('enter');
      if (i < 0 || i >= l.length) return;
      /* nach flush gilt der Stand der Quelle (bearb.basis); ein geleerter Knoten fiel dort weg: Index in der Liste ohne leere Knoten */
      var j = 0, ok = false;
      for (var k2 = 0; k2 < l.length; k2++) { if (k2 === i) { ok = true; break; } if (l[k2].data !== '') j++; }
      if (!ok || basis[j] !== l[i].data) return;
      sende({ art: 'absatz', q: q, i: j, o: o, wert: l[i].data });
    }
    /* nacht-par-f (P1): Textauswahl vom Werkzeug setzen (nach einem Schritt, der die Ansicht neu lud). a/e = {q, i (Textliste von q), o} */
    function textwahl(m) {
      if (bearb || !m.a || !m.e) return;
      try {
        var na = alle(m.a.q)[0], ne = alle(m.e.q)[0]; if (!na || !ne) return;
        var ta = texte(na, [])[m.a.i], te = texte(ne, [])[m.e.i]; if (!ta || !te) return;
        var r = D.createRange(); r.setStart(ta, Math.min(m.a.o, ta.data.length)); r.setEnd(te, Math.min(m.e.o, te.data.length));
        var sl = W.getSelection(); sl.removeAllRanges(); sl.addRange(r);
      } catch (x) { /* Auswahl bleibt, wie sie ist */ }
    }
    /* A5-1 (im Browser gemessen): kommt eine Taste ohne «key» (z. B. CDP keyDown nur mit text) oder nur als keypress, fängt keydown nichts ab.
       keypress kommt nur für Zeichen und nicht nach einem verhinderten keydown, darum hier ohne Doppelung puffern. */
    D.addEventListener('keypress', function (e) {
      if (!e.isTrusted || bearb || !warte || warte.zu || e.isComposing || !zeichenTaste(e) || inFeld(e.target)) return;
      var z = String(e.key || ''), c = e.charCode | 0;
      if (z.length !== 1) z = c >= 32 && c !== 127 ? String.fromCharCode(c) : '';
      if (!z) return;
      if (warte.tasten.length >= 200) { warte.weg++; return; }
      e.preventDefault(); e.stopPropagation(); warte.tasten.push(z);
    }, true);
    D.addEventListener('paste', function (e) {   // Einfügen nur als Text, Zeilenumbrüche werden Leerzeichen
      if (!bearb) return;
      e.preventDefault();
      var t = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      eingabe('insertText', t.replace(/\r\n?|\n/g, ' '));
    }, true);
    /* nacht-par-i: Dateien in den Rahmen ziehen: Bild, HTML- oder Textdatei (und Text/HTML aus einem anderen Fenster) -> «ablage» ans Werkzeug, das an der Ablagestelle einfügt */
    function dateiZug(e) { var dt = e.dataTransfer, t = dt && dt.types ? Array.prototype.slice.call(dt.types) : []; return t.indexOf('Files') >= 0; }
    D.addEventListener('dragover', function (e) { if (!e.isTrusted || bearb || !dateiZug(e)) return; e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch (x) { /* egal */ } }, true);
    D.addEventListener('drop', function (e) {
      if (bearb) { e.preventDefault(); return; }
      if (!e.isTrusted || !dateiZug(e)) return;
      e.preventDefault(); e.stopPropagation();
      var f = e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return;
      var n = gestempelt(e.target), q = n ? qVon(n) : 0, vor = false;
      try { if (n) { var rg = n.getBoundingClientRect(); vor = e.clientY < rg.top + rg.height / 2; } } catch (x) { /* nach */ }
      var nm = String(f.name || ''), ty = String(f.type || '').toLowerCase(), typ = /^image\/(png|jpe?g|gif|webp|svg\+xml|bmp)$/.test(ty) ? 'bild' : (/\.html?$/i.test(nm) || ty === 'text/html') ? 'html' : (/\.(txt|md|csv)$/i.test(nm) || ty === 'text/plain') ? 'text' : '';
      // nacht/ablehnungen: ohne Grössengrenze; Video/Ton eingebettet, jede andere Datei als eingebettete Datei (Link zum Herunterladen), wie Word «Objekt einfügen»
      if (!typ) typ = /^video\//.test(ty) ? 'video' : /^audio\//.test(ty) ? 'ton' : /^image\//.test(ty) ? 'bild' : 'datei';
      var r = new FileReader();
      r.onload = function () {
        var daten = String(r.result || '');
        if (typ !== 'bild') { sende({ art: 'ablage', q: q, typ: typ, name: nm, mime: ty, daten: daten, vor: vor }); return; }
        var im = new Image();   // Versuch: zeigt der Browser das Bild? (TIFF/HEIC nein) -> sonst Meldung mit Grund
        im.onload = function () { sende({ art: 'ablage', q: q, typ: typ, name: nm, mime: ty, daten: daten, vor: vor }); };
        im.onerror = function () { sende({ art: 'ablage', q: q, typ: typ, name: nm, daten: '', fehler: 'Bildformat ' + (ty || nm.replace(/^.*\./, '.')) + ' kann der Browser nicht anzeigen; bitte als PNG oder JPEG speichern', vor: vor }); };
        im.src = daten;
      };
      r.onerror = function () { sende({ art: 'ablage', q: q, typ: typ, name: nm, daten: '', fehler: String(r.error && r.error.message || 'Lesefehler'), vor: vor }); };
      if (typ === 'html' || typ === 'text') r.readAsText(f); else r.readAsDataURL(f);
    }, true);
    /* Unsichtbare Zeichen (n1-a): Hat das bearbeitete Element Text, der nicht zu sehen ist (z. B. Klammern, die das Skript der Datei in ein
       verstecktes Element legt), löscht der Browser ihn beim Löschen nebenan mit (gemessen). Dann löschen wir selbst und nur sichtbare Zeichen. */
    function unsichtbar(t) {
      if (!t.data.length || (bearb && bearb.svg)) return false;   // nacht-svg: Rechtecke von Bereichen in SVG-Text sind nicht verlässlich
      var p = t.parentNode;
      if (!p || p.nodeType !== 1) return true;
      try {
        if (p.checkVisibility) { if (!p.checkVisibility({ visibilityProperty: true })) return true; }
        else if (!p.getClientRects().length || W.getComputedStyle(p).visibility !== 'visible') return true;
        if (/\S/.test(t.data)) { var r = D.createRange(); r.selectNodeContents(t); if (!r.getClientRects().length) return true; }
      } catch (e) { return false; }
      return false;
    }
    var LOESCHEN = { deleteContentBackward: ['backward', 'character'], deleteContentForward: ['forward', 'character'], deleteWordBackward: ['backward', 'word'],
      deleteWordForward: ['forward', 'word'], deleteSoftLineBackward: ['backward', 'lineboundary'], deleteSoftLineForward: ['forward', 'lineboundary'],
      deleteHardLineBackward: ['backward', 'paragraphboundary'], deleteHardLineForward: ['forward', 'paragraphboundary'] };
    var SELBST = { insertText: 1, insertReplacementText: 1, insertFromPaste: 1, deleteByCut: 1, deleteContent: 1 };
    /* true: erledigt (der Browser soll nichts tun); false: der Browser macht es wie immer */
    function sichtbarSchneiden(typ, text) {
      if (!bearb || !(LOESCHEN[typ] || SELBST[typ])) return false;
      var l = texte(bearb.n, []), k;
      for (k = 0; k < l.length && !unsichtbar(l[k]); k++) { /* suchen */ }
      if (k === l.length && !bearb.svg) return false;   // alles sichtbar: wie bisher (nacht-svg: SVG-Text immer selbst, der Browser kann dort nichts ändern)
      var sel = W.getSelection();
      if (!sel || !sel.rangeCount) return false;
      var r = sel.getRangeAt(0).cloneRange();
      if (!bearb.n.contains(r.startContainer) || !bearb.n.contains(r.endContainer)) return false;
      if (r.collapsed && (LOESCHEN[typ] || !bearb.svg)) {   // nacht-svg: Einfügen an der Schreibmarke in SVG-Text macht diese Funktion selbst (weiter unten)
        if (!LOESCHEN[typ]) return false;   // Einfügen an einer Stelle: der Browser schreibt in den Knoten an der Stelle
        if (!sel.modify) return false;
        sel.modify('extend', LOESCHEN[typ][0], LOESCHEN[typ][1]);
        var x = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
        sel.removeAllRanges(); sel.addRange(r);
        if (!x || x.collapsed) return true;   // nichts zu löschen
        r = x;
      }
      var teile = [], ziel = null, t, s, e;
      for (k = 0; k < l.length; k++) {
        t = l[k];
        if (!r.intersectsNode(t)) continue;
        s = t === r.startContainer ? r.startOffset : 0; e = t === r.endContainer ? r.endOffset : t.data.length;
        if (e > s && !unsichtbar(t)) { teile.push({ t: t, s: s, n: e - s }); if (!ziel) ziel = { t: t, o: s }; }
      }
      if (!ziel && r.startContainer.nodeType === 3 && !unsichtbar(r.startContainer)) ziel = { t: r.startContainer, o: r.startOffset };
      if (!ziel && text && bearb.svg && l.length) ziel = { t: l[0], o: 0 };   // nacht-svg: Schreibmarke im Element selbst: an den Anfang des ersten Textes
      if (text && !ziel) return false;
      for (k = teile.length - 1; k >= 0; k--) teile[k].t.deleteData(teile[k].s, teile[k].n);
      if (text) ziel.t.insertData(ziel.o, text);
      if (ziel) { var c = D.createRange(); c.setStart(ziel.t, ziel.o + (text ? text.length : 0)); c.collapse(true); sel.removeAllRanges(); sel.addRange(c); }
      plane(); zeigeMarke(bearb.n); zeigeCaret();
      return true;
    }
    var imBefehl = false;
    function eingabe(typ, text) {   // aufgehaltene Tasten und Einfügen: selbst, wenn nötig, sonst wie bisher über execCommand
      if (sichtbarSchneiden(typ, text)) return;
      imBefehl = true;
      try {
        if (typ === 'deleteContentBackward') D.execCommand('delete', false, null);
        else if (typ === 'deleteContentForward') D.execCommand('forwardDelete', false, null);
        else D.execCommand('insertText', false, text);
      } finally { imBefehl = false; }
    }

    /* ---------- nacht-svg: Text in <svg> (<text>, <tspan>) ----------
       Der Browser kennt contenteditable dort nicht (gemessen: Doppelklick markiert das Wort, Tippen ändert nichts). Die Auswahl (Wortauswahl,
       Klick, Ziehen, Umschalt+Pfeile, Selection.modify) geht im SVG-Text aber (gemessen). Darum setzt svgTaste die Tasten selbst in Textänderungen
       um (dieselbe Funktion wie bei unsichtbarem Text: sichtbarSchneiden), und eine eigene Schreibmarke zeigt die Stelle. Geändert werden nur die
       Textknoten im bearbeiteten Element; die Quelle bekommt dieselben Botschaften wie sonst (text/texte). */
    var caret = null, caretZeit = 0;
    function caretWeg() {
      if (caretZeit) { clearInterval(caretZeit); caretZeit = 0; }
      if (caret && caret.parentNode) caret.parentNode.removeChild(caret);
      caret = null;
    }
    function caretStelle(t, o) {   // Rechteck der Schreibmarke an (Textknoten, Offset): rechts vom Zeichen davor, sonst links vom Zeichen danach
      try {
        var r = D.createRange(), rc, b;
        if (o > 0) { r.setStart(t, o - 1); r.setEnd(t, o); rc = r.getClientRects(); if (rc.length) { b = rc[rc.length - 1]; return { x: b.right, y: b.top, h: b.height }; } }
        if (o < t.data.length) { r.setStart(t, o); r.setEnd(t, o + 1); rc = r.getClientRects(); if (rc.length) { b = rc[0]; return { x: b.left, y: b.top, h: b.height }; } }
        b = t.parentNode.getBoundingClientRect(); return { x: b.left, y: b.top, h: b.height };
      } catch (e) { return null; }
    }
    function zeigeCaret() {
      if (!bearb || !bearb.svg) { caretWeg(); return; }
      var sl = W.getSelection(), st = null;
      if (sl && sl.rangeCount && sl.isCollapsed) {
        var r = sl.getRangeAt(0);
        if (r.startContainer.nodeType === 3 && bearb.n.contains(r.startContainer)) st = caretStelle(r.startContainer, r.startOffset);
      }
      if (!st || !st.h) { if (caret) caret.style.display = 'none'; return; }
      if (!caret) {
        caret = D.createElement('div');
        caret.setAttribute('aria-hidden', 'true');
        caret.style.cssText = 'position:absolute;pointer-events:none;z-index:2147483647;box-sizing:border-box;margin:0;padding:0;width:2px;border-radius:1px';
      }
      if (caret.parentNode !== D.documentElement) D.documentElement.appendChild(caret);
      var f = ''; try { f = W.getComputedStyle(bearb.n).fill; } catch (e) { f = ''; }
      caret.style.background = f && f !== 'none' ? f : '#000';
      caret.style.left = (st.x + W.pageXOffset - 1) + 'px'; caret.style.top = (st.y + W.pageYOffset) + 'px'; caret.style.height = st.h + 'px';
      caret.style.display = 'block'; caret.style.visibility = 'visible';
      if (caretZeit) clearInterval(caretZeit);
      caretZeit = setInterval(function () { if (caret) caret.style.visibility = caret.style.visibility === 'hidden' ? 'visible' : 'hidden'; }, 530);
    }
    function svgBewege(art, ri, gran) {   // Schreibmarke/Auswahl bewegen, aber nicht aus dem bearbeiteten Element heraus
      var sl = W.getSelection(); if (!sl || !sl.rangeCount || !sl.modify) return;
      var vor = sl.getRangeAt(0).cloneRange();
      sl.modify(art, ri, gran);
      if (!sl.focusNode || !bearb.n.contains(sl.focusNode)) { sl.removeAllRanges(); sl.addRange(vor); }
      zeigeCaret();
    }
    function svgTaste(e) {   // true: Taste erledigt (Browser soll nichts tun)
      if (!bearb || !bearb.svg || e.isComposing) return false;
      var k = String(e.key || ''), mod = e.metaKey || e.ctrlKey, kl = k.toLowerCase(), sl = W.getSelection();
      var gran = e.metaKey ? 'lineboundary' : (e.ctrlKey || e.altKey) ? 'word' : 'character', art = e.shiftKey ? 'extend' : 'move';
      if (mod && !e.altKey && kl === 'a') {
        var ra = D.createRange(); ra.selectNodeContents(bearb.n); sl.removeAllRanges(); sl.addRange(ra); zeigeCaret();
      } else if (mod && !e.altKey && kl === 'x') {   // Ausschneiden: erst kopieren, dann die Auswahl löschen
        try { D.execCommand('copy'); } catch (ex) { /* egal */ }
        if (sl && !sl.isCollapsed) eingabe('deleteContent', '');
      } else if (mod && !e.altKey && (kl === 'c' || kl === 'v')) return false;   // Kopieren geht im Browser; Einfügen kommt als paste
      else if (k === 'Backspace' || k === 'Delete') {
        var vor = k === 'Backspace';
        eingabe(gran === 'word' ? (vor ? 'deleteWordBackward' : 'deleteWordForward') : gran === 'lineboundary' ? (vor ? 'deleteSoftLineBackward' : 'deleteSoftLineForward') : (vor ? 'deleteContentBackward' : 'deleteContentForward'), '');
      } else if (k === 'ArrowLeft' || k === 'ArrowRight') svgBewege(art, k === 'ArrowLeft' ? 'backward' : 'forward', gran);
      else if (k === 'Home' || k === 'End') svgBewege(art, k === 'Home' ? 'backward' : 'forward', 'lineboundary');
      else if (k === 'ArrowUp' || k === 'ArrowDown') { /* eine Zeile: nichts */ }
      else if (k.length === 1 && zeichenTaste(e)) eingabe('insertText', k);
      else return false;
      e.preventDefault(); e.stopPropagation();
      return true;
    }
    D.addEventListener('beforeinput', function (e) {
      if (!bearb || imBefehl || !e.cancelable || e.isComposing) return;
      var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
      if (!t || !bearb.n.contains(t)) return;
      var text = /^insert/.test(e.inputType) ? (typeof e.data === 'string' ? e.data : (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '')) : '';
      if (/^insert/.test(e.inputType) && !text) return;
      if (sichtbarSchneiden(e.inputType, String(text).replace(/\r\n?|\n/g, ' '))) e.preventDefault();
    }, true);
    D.addEventListener('input', function () { if (bearb) { plane(); zeigeMarke(bearb.n); } }, true);
    var rollZeit = 0;
    W.addEventListener('scroll', function () {
      if (rollZeit) return;
      rollZeit = setTimeout(function () { rollZeit = 0; sende({ art: 'rolle', y: Math.round(W.pageYOffset) }); }, 300);
    }, true);
    W.addEventListener('resize', function () { zeigeMarke(bearb ? bearb.n : gewaehlt); zeigeCaret(); });
    /* nacht-band (B1): Textauswahl melden. q = gestempeltes Element um die Auswahl, i/o = Textknoten (Regel wie texte) und DOM-Offset von
       erstem und letztem nicht leeren Stück; texte = Werte der Knoten i0…i1, anzahl = Zahl aller Textknoten in q (Gegenprobe K1 im Werkzeug);
       ausrichtung = berechnetes text-align am Start. Kopie (Kennung mehrfach): grund kopie. Gesendet bei selectionchange (entprellt, nur bei
       Änderung) und als Antwort auf frageauswahl (dann zuerst flush). */
    var auswahlZeit = 0, auswahlLetzt = '';
    /* nacht-artb: Woher stammen die Textknoten der Auswahl? herk[k] = Quellknoten g (-1: keiner), hoff[k] = Offset im Quellknoten (nur wenn der Text seit dem Erfassen gleich blieb).
       erz: Knoten ohne Quelle (Text vom Skript) mit den Angaben für die Zuordnung in 35q (wie beim Doppelklick) und html (setzt das Skript den Text als HTML ein?).
       umfeld: Texte um den ersten solchen Knoten. Damit kann das Werkzeug Text, den das Skript verschoben oder erzeugt hat, trotzdem der Quelle zuordnen. */
    function herkunftVon(tk, i0, i1) {
      var herk = [], hoff = [], erz = [], umfeld = null, alleT = null;
      for (var k = i0; k <= i1; k++) {
        var t = tk[k], e = herkunft.get(t);
        if (e && e.soll === t.data) { herk.push(e.g); hoff.push(e.off); continue; }
        herk.push(-1); hoff.push(0);
        if (!/\S/.test(t.data) || t.data.length > 20000 || erz.length >= 12) continue;
        if (!alleT) { alleT = texte(D, []).filter(function (x) { return /\S/.test(x.data); }); umfeld = umfeldVon(alleT, t); }
        var en = { k: k - i0, wert: t.data, nachbar: nachbarVon(alleT, t), html: viaHtml(t), svg: imSvg(t) };
        if (t.parentNode && t.parentNode.nodeType === 1) en.eltern = elternVon(t);
        try { var z = linkZiel(t); if (z) en.ziel = z; } catch (e2) { /* ohne Ziel */ }
        erz.push(en);
      }
      var o = { herk: herk, hoff: hoff };
      if (erz.length) { o.erz = erz; o.umfeld = umfeld || []; }
      return o;
    }
    /* nacht-cknoepfe2: true, wenn Anfang und Ende der Auswahl im gestempelten Element n liegen und zwischen ihnen und n kein Block-Element
       und kein anderes gestempeltes Element steht. Dann meint eine Absatzvorlage das Element n selbst, auch wenn sein Text vom Skript kommt. */
    function eigenText(r, n) {
      function ok(c) {
        var e = c && c.nodeType === 1 ? c : c && c.parentNode;
        for (; e && e !== n; e = e.parentNode) {
          if (e.nodeType !== 1 || qVon(e)) return false;
          var d = ''; try { d = String(W.getComputedStyle(e).display || ''); } catch (x) { return false; }
          if (d.indexOf('inline') !== 0 && d !== 'contents') return false;
        }
        return e === n;
      }
      return !!n && ok(r.startContainer) && ok(r.endContainer);
    }
    function auswahlInfo() {
      var sl = W.getSelection();
      if (!sl || !sl.rangeCount) return { art: 'auswahl', q: 0 };
      var r = sl.getRangeAt(0), n = gestempelt(r.commonAncestorContainer);
      if (sl.isCollapsed) {   // nacht-band: Schreibmarke in einem Textknoten = Stelle (i0 = i1, o0 = o1, stelle)
        var sc = r.startContainer;
        if (!n || sc.nodeType !== 3 || !D.documentElement.contains(n)) return { art: 'auswahl', q: 0 };
        var qs = qVon(n); if (alle(qs).length !== 1) return { art: 'auswahl', q: 0 };
        var tks = texte(n, []), ks = tks.indexOf(sc);
        if (ks < 0) return { art: 'auswahl', q: 0 };
        var hs = herkunftVon(tks, ks, ks);   // nacht-artb
        var rs = { art: 'auswahl', q: qs, i0: ks, o0: r.startOffset, i1: ks, o1: r.startOffset, anzahl: tks.length, texte: [sc.data], stelle: true, herk: hs.herk, hoff: hs.hoff, erz: hs.erz, umfeld: hs.umfeld };
        if (eigenText(r, n)) rs.eigen = true;   // nacht-cknoepfe2
        return rs;
      }
      if (!n || !D.documentElement.contains(n)) return { art: 'auswahl', q: 0 };
      var q = qVon(n);
      if (alle(q).length !== 1) return { art: 'auswahl', q: q, grund: 'kopie' };
      var tk = texte(n, []), i0 = -1, o0 = 0, i1 = -1, o1 = 0, k, t, s, e;
      for (k = 0; k < tk.length; k++) {
        t = tk[k];
        if (!r.intersectsNode(t)) continue;
        s = t === r.startContainer ? r.startOffset : 0; e = t === r.endContainer ? r.endOffset : t.data.length;
        if (e <= s) continue;
        if (i0 < 0) { i0 = k; o0 = s; }
        i1 = k; o1 = e;
      }
      var eig = eigenText(r, n);   // nacht-cknoepfe2: Auswahl liegt direkt im gestempelten Element (kein Block dazwischen), auch wenn der Text vom Skript kommt
      if (i0 < 0) return eig ? { art: 'auswahl', q: q, grund: 'leer', eigen: true } : { art: 'auswahl', q: q, grund: 'leer' };
      var aus = '', schrift = '', groesse = 0, fm = {};
      try {
        var p0 = tk[i0].parentNode, cs = W.getComputedStyle(p0);
        aus = String(cs.textAlign || ''); schrift = String(cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim(); groesse = Math.round(parseFloat(cs.fontSize) * 0.75 * 2) / 2 || 0;
        for (var pf = p0; pf && pf !== n.parentNode && pf.nodeType === 1; pf = pf.parentNode) fm[name(pf)] = 1;   // Formate am Anfang der Auswahl (für «gedrückt»)
      } catch (x) { aus = ''; }
      var svg = istSvg(tk[i0].parentNode);   // nacht-svg: in <svg> gibt es kein <b>/<i>; Formate kommen aus dem berechneten Stil (und die Grösse in Einheiten des SVG, 2 Stellen)
      if (svg) {
        try {
          groesse = Math.round(parseFloat(W.getComputedStyle(tk[i0].parentNode).fontSize) * 0.75 * 100) / 100 || 0;
          var cb = W.getComputedStyle(tk[i0].parentNode);
          if (parseInt(cb.fontWeight, 10) >= 600 || cb.fontWeight === 'bold') fm.b = 1;
          if (cb.fontStyle === 'italic' || cb.fontStyle === 'oblique') fm.i = 1;
          for (var pd = tk[i0].parentNode; pd && istSvg(pd) && name(pd) !== 'svg'; pd = pd.parentNode) {
            var cd = W.getComputedStyle(pd);
            if (String(cd.textDecorationLine).indexOf('underline') >= 0 || String(pd.getAttribute('text-decoration') || '').indexOf('underline') >= 0) fm.u = 1;
            if (String(cd.textDecorationLine).indexOf('line-through') >= 0 || String(pd.getAttribute('text-decoration') || '').indexOf('line-through') >= 0) fm.s = 1;
            var bs = String(cd.baselineShift || pd.getAttribute('baseline-shift') || '');
            if (bs === 'sub') fm.sub = 1; else if (bs === 'super') fm.sup = 1;
          }
        } catch (xs) { /* ohne berechnete Formate */ }
      }
      var formate = ['b', 'strong', 'i', 'em', 'u', 's', 'del', 'strike', 'sub', 'sup', 'mark', 'a'].filter(function (x) { return fm[x]; }).join(',');
      var hh = i1 - i0 < 200 ? herkunftVon(tk, i0, i1) : {};   // nacht-artb
      var res = { art: 'auswahl', q: q, i0: i0, o0: o0, i1: i1, o1: o1, anzahl: tk.length, texte: tk.slice(i0, i1 + 1).map(function (x) { return x.data; }), ausrichtung: aus,
        schrift: schrift.slice(0, 60), groesse: groesse, formate: formate, herk: hh.herk, hoff: hh.hoff, erz: hh.erz, umfeld: hh.umfeld };   // nacht-artb: Herkunft/Skript-Text der Auswahl
      if (eig) res.eigen = true;   // nacht-cknoepfe2
      if (svg) res.svg = true;   // nacht-svg: 35p-s-svgtext schreibt dann <tspan style> statt <b>/<span>
      if (hh.erz) {   // nacht-skriptfett: füllt die Markierung den ganzen Text eines Elements, das das Skript erzeugt hat, kennt das Werkzeug dessen Selektor (ganzes Element über eine Stilregel)
        try {
          var ce = tk[i0].parentNode; while (ce && ce.nodeType === 1 && !ce.contains(tk[i1])) ce = ce.parentNode;   // kleinstes Element um den ersten und letzten markierten Text (ein Dreifachklick reicht in den nächsten Absatz, commonAncestor wäre zu gross)
          var bk1 = blockSelektor(tk[i0].parentNode, n); if (bk1) res.blk = bk1;   // nacht-ls107b: Absatz-Element der Markierung
          if (ce && ce.nodeType === 1 && !qVon(ce) && n.contains(ce)) {
            var tE = texte(ce, []).filter(function (x) { return /\S/.test(x.data); });
            if (tE.length && tE.every(function (x) { return r.comparePoint(x, 0) !== -1 && r.comparePoint(x, x.data.length) !== 1; })) { var sg0 = selektorVon(ce); if (sg0) res.ganz = { sel: sg0, tag: name(ce) }; }
          }
        } catch (eg) { /* ohne ganz */ }
      }
      return res;
    }
    function meldeAuswahl(antwort) {
      var m = auswahlInfo(), z = JSON.stringify(m);
      if (!antwort && z === auswahlLetzt) return;
      auswahlLetzt = z;
      if (antwort) m.antwort = true;
      sende(m);
    }
    D.addEventListener('selectionchange', function () {
      if (bearb && bearb.svg) zeigeCaret();   // nacht-svg
      if (auswahlZeit) clearTimeout(auswahlZeit);
      auswahlZeit = setTimeout(function () { auswahlZeit = 0; meldeAuswahl(false); }, 120);
    });
    W.addEventListener('pagehide', function () { if (bearb) flush(); sende({ art: 'weg' }); });   // A3-5: Dokument geht (neu laden, wegnavigieren): offene Änderung zuerst, dann weg
    W.addEventListener('load', function () {
      function fertig() {
        if (K.rolle) W.scrollTo(0, K.rolle);
        /* mac-cknoepfe: breite = Breite des Inhalts (breiteste Seite section/div.page, sonst body) für «Einpassen»; der Rahmen ist sandboxed, das Werkzeug kann sie nicht selbst lesen */
        var br = 0; Array.prototype.forEach.call(qsa('section.page, div.page'), function (s) { br = Math.max(br, s.offsetWidth || 0); }); if (!br && D.body) br = D.body.offsetWidth || 0;
        sende({ art: 'bereit', seiten: qsa('section.page, div.page').length, hoehe: D.documentElement.scrollHeight, breite: br });
      }
      if (D.fonts && D.fonts.ready) D.fonts.ready.then(fertig, fertig); else fertig();
    });

    /* ---------- Messen (für LW.hoUmbruch, Form oben in 35g) ---------- */
    var FELD = 'input,textarea,select,[data-feld],.ampelpick';
    /* nacht/ablehnungen (35g:127): Teile eines hohen Blocks, damit der Umbruch ihn wie Word teilen kann (Form in 35g oben). Nur für Blöcke über
       einem Viertel der Seitenhöhe; Höhe je Teil = Abstand der Oberkanten (der letzte bis zur Unterkante). */
    var KASTEN = /^(div|section|article|aside|blockquote|figure|form|fieldset|main|nav|details|dl)$/, TEXTBLOCK = /^(p|h[1-6]|li|dt|dd|blockquote|div|pre|address|figcaption|caption|td|th)$/;
    function hoehen(liste, unten) {
      return liste.map(function (x, i) { return Math.max(0, (i + 1 < liste.length ? liste[i + 1].top : unten) - x.top); });
    }
    function teileVon(k, r) {
      var tg = name(k), els, out;
      function stapel(kinder) {   // Elemente untereinander, alle gestempelt
        if (kinder.length < 2) return null;
        var l = [];
        for (var i = 0; i < kinder.length; i++) {
          var c = kinder[i], q = qVon(c), rc = c.getBoundingClientRect(), cs = W.getComputedStyle(c);
          if (!q || cs.position === 'absolute' || cs.position === 'fixed' || cs.float !== 'none') return null;
          if (l.length && rc.top < l[l.length - 1].bottom - 1) return null;
          l.push({ q: q, top: rc.top, bottom: rc.bottom });
        }
        var hs = hoehen(l, r.bottom);
        return l.map(function (x, i) { return { q: x.q, h: hs[i] }; });
      }
      if (tg === 'table') {
        els = Array.prototype.filter.call(k.rows || [], function (tr) { var p = name(tr.parentNode); return p !== 'thead' && p !== 'tfoot'; });
        out = stapel(els); return out ? { art: 'reihen', liste: out } : null;
      }
      var kinder = Array.prototype.slice.call(k.children || []).filter(function (c) { return !OHNE[name(c)]; });
      var nurText = !Array.prototype.some.call(k.childNodes, function (c) { return c.nodeType === 3 && /\S/.test(c.data); });
      if ((tg === 'ul' || tg === 'ol') && kinder.length >= 2) { out = stapel(kinder); return out ? { art: 'punkte', liste: out } : null; }
      if (KASTEN.test(tg) && nurText && kinder.length >= 2) { out = stapel(kinder); if (out) return { art: 'kinder', liste: out }; }
      if (!TEXTBLOCK.test(tg)) return null;
      var block = false;
      Array.prototype.forEach.call(k.querySelectorAll('*'), function (e) { var d = W.getComputedStyle(e).display; if (!/^(inline|contents|none)/.test(d) && name(e) !== 'br') block = true; });
      if (block) return null;
      var tk = texte(k, []), zeilen = [], rg = D.createRange(), letzt = -Infinity;
      for (var i = 0; i < tk.length; i++) {
        for (var o = 0; o < tk[i].data.length; o++) {
          rg.setStart(tk[i], o); rg.setEnd(tk[i], o + 1);
          var rs = rg.getClientRects(); if (!rs.length || !rs[0].height) continue;
          if (rs[0].top > letzt + Math.max(2, rs[0].height / 2)) { zeilen.push({ i: i, o: o, top: rs[0].top }); }
          letzt = Math.max(letzt, rs[0].top);
        }
      }
      if (zeilen.length < 2) return null;
      var hz = hoehen(zeilen, r.bottom);
      return { art: 'zeilen', liste: zeilen.map(function (z, j) { return { i: z.i, o: z.o, h: hz[j] }; }) };
    }
    function messe() {
      var y = W.pageYOffset, seiten = [];
      Array.prototype.forEach.call(qsa('section.page, div.page'), function (s) {
        var f2 = null, kinder = [];
        for (var k = s.firstElementChild; k; k = k.nextElementSibling) {
          if (k.classList && k.classList.contains('faden2')) f2 = f2 || k;
          var r = k.getBoundingClientRect(), cs = W.getComputedStyle(k), mb = parseFloat(cs.marginBottom) || 0;
          kinder.push({ q: qVon(k), tag: name(k), klassen: String(k.getAttribute('class') || ''), h: r.height + mb, top: r.top + y, unten: r.bottom + y + mb,
            sichtbar: cs.display !== 'none' && cs.visibility !== 'hidden', felder: k.querySelectorAll(FELD).length + (k.matches(FELD) ? 1 : 0), lage: cs.position });   // A6: lage für den Überlauf (35d)
          if (r.height > s.getBoundingClientRect().height / 4 && cs.position !== 'absolute' && cs.position !== 'fixed') { try { var tl = teileVon(k, r); if (tl) kinder[kinder.length - 1].teile = tl; } catch (e) { /* ohne Teile: Meldung wie bisher */ } }   // nacht/ablehnungen 35g:127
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
        } else if (m.was === 'style') {
          /* stempel kennzeichnet <style> nicht (M4); darum: n-tes <style> in Quellreihenfolge (stil), nur wenn ihre Zahl im DOM der Quelle entspricht (stile)
             und – wenn mitgegeben – der Text im DOM dem bisherigen Text der Quelle (alt) gleicht. Sonst ok:false, das Werkzeug lädt neu. */
          var st = null;
          if (l.length === 1 && name(l[0]) === 'style') st = l[0];
          else if (!l.length && typeof m.stil === 'number' && m.stil === Math.floor(m.stil) && m.stil >= 0) {
            var alle0 = qsa('style');
            if (m.stile === alle0.length && m.stil < alle0.length) st = alle0[m.stil];
          }
          if (st && (typeof m.alt !== 'string' || st.textContent === m.alt)) { st.textContent = String(m.text); ok = true; }
        }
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
        dazuWeg();   // nacht-band
        if (n && m.rollen && n.scrollIntoView) n.scrollIntoView({ block: 'center' });
        waehle(n || null, true);
      } else if (m.art === 'bearbeite') bearbeite(m);
      else if (m.art === 'beende') beende('werkzeug');
      else if (m.art === 'messe') messe();
      else if (m.art === 'wende') wende(m);
      else if (m.art === 'regeln') regeln(m);
      else if (m.art === 'dumpe') sende({ art: 'dump', da: (Array.isArray(m.texte) ? m.texte : []).map(function (t, k) {
        var o = Array.isArray(m.orte) ? m.orte[k] : null, el;
        if (o) { el = ortEl(o); return !!el && texte(el, []).some(function (x) { return x.data === t && !herkunft.get(x); }); }   // mac-modell-skript: genau am bearbeiteten Ort, der ganze Textknoten
        return texte(D, []).some(function (x) { return x.data.indexOf(t) >= 0 && !herkunft.get(x); }) || [].slice.call(qsa('[title]')).some(function (e) { return String(e.getAttribute('title')).indexOf(t) >= 0; });
      }) });   // Art b: steht der Text nach dem Neuladen wirklich in der Ansicht? (nacht-ls107b: auch im title)
      else if (m.art === 'inventar') inventar();   // nacht-artb
      else if (m.art === 'fnordnung') {   // nacht-ls107b: Fussnoten-Verweise in der Reihenfolge der Ansicht (feste und vom Skript erzeugte) und wie viele davor stehen, wo die Schreibmarke ist (-1: unbekannt)
        var fr = [].slice.call(qsa('[data-lw-fnref]')), fs0 = D.getSelection ? D.getSelection() : null, fa = fs0 && fs0.rangeCount ? fs0.getRangeAt(0).startContainer : null, fv = -1;
        if (fa) { fv = 0; fr.forEach(function (r) { var cp = r.compareDocumentPosition(fa); if ((cp & 4) && !(cp & 16)) fv++; }); }
        sende({ art: 'fnOrdnungListe', ids: fr.map(function (r) { return String(r.getAttribute('data-lw-fnref')); }).slice(0, 2000), vor: fv });
      }
      else if (m.art === 'frageauswahl') { if (bearb) flush(); meldeAuswahl(true); }   // nacht-band
      else if (m.art === 'textwahl') textwahl(m);   // nacht-par-f
      else if (m.art === 'ziehmodus') ziehAn = !!m.an;   // nacht-band: freies Verschieben ein/aus
      else if (m.art === 'anzeige' && typeof anzeigeF === 'function') { try { if (!anz) anz = anzeigeF({ W: W, D: D, sende: sende, qVon: qVon, alle: alle, texte: texte, gestempelt: gestempelt, qsa: qsa }); anz.botschaft(m); } catch (eA) { /* Anzeige ist nur Beigabe */ } }   // nacht-band-g
      else if (m.art === 'wunschan') {   // nacht-par-i: «Text bearbeiten» vom Werkzeug aus (Panel, Elementpfad, Kontextmenü): wie Doppelklick, mit der Herkunft der Quellknoten (gs)
        var ln = alle(m.q);
        if (ln.length > 1 && gewaehlt && ln.indexOf(gewaehlt) >= 0) sende({ art: 'wunsch', q: m.q, gs: gsVon(gewaehlt) });   // mac-modell-skript (E): die gewählte Kopie
        else if (ln.length !== 1) sende({ art: 'abgelehnt', q: m.q, grund: ln.length ? 'kopie' : 'fehlt' });
        else sende({ art: 'wunsch', q: m.q, gs: gsVon(ln[0]) });
      }
      else if (m.art === 'puls') sende({ art: 'puls' });   // Herzschlag: das Werkzeug merkt so, ob dieses Dokument noch lebt (Nr. 12)
      else if (typeof m.art === 'string' && Object.prototype.hasOwnProperty.call(hk, 'an' + m.art)) hk['an' + m.art](m);   // nacht-par-b: Botschaften der Erweiterungen
    };
    /* nacht-par-b: Erweiterungen (Funktionen aus LW.hoBruecke.zusatz) bekommen die inneren Werkzeuge der Brücke */
    (zusatz || []).forEach(function (f) {
      try { f({ W: W, D: D, K: K, hk: hk, sende: sende, qVon: qVon, gestempelt: gestempelt, alle: alle, name: name, qsa: qsa, info: info, waehle: waehle, zeigeMarke: zeigeMarke,
        dazuMarke: dazuMarke, dazuWeg: dazuWeg, eingabe: eingabe, inFeld: inFeld, wahl: function () { return gewaehlt; }, bearb: function () { return bearb ? bearb.n : null; }, zieht: function () { return !!zug; } }); } catch (eZ) { /* Erweiterung fehlerhaft: Brücke läuft weiter */ }
    });
  }

  /* ---------- Werkzeug-Seite ---------- */
  var SCHLUSS = '</' + 'script>';
  B.stelle = function (h) {
    h = String(h); var i = 0, n = h.length;
    if (h.charCodeAt(0) === 0xFEFF) i = 1;
    function leer() { while (i < n && /[\t\n\f\r ]/.test(h.charAt(i))) i++; }
    /* Kommentarenden wie der Parser: «<!-->», «<!--->», sonst das frühere von «-->» und «--!>» (Leitung 6) */
      function kommentare() { for (;;) { leer(); if (h.substr(i, 4) !== '<!--') return; var k = i + 4;
        if (h.charAt(k) === '>') { i = k + 1; continue; }
        if (h.substr(k, 2) === '->') { i = k + 2; continue; }
        var j1 = h.indexOf('-->', k), j2 = h.indexOf('--!>', k);
        if (j1 >= 0 && (j2 < 0 || j1 <= j2)) i = j1 + 3; else if (j2 >= 0) i = j2 + 4; else i = n; } }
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
    return '(' + rahmen.toString() + ')(' + cfg + ',' + diff.toString() + ',[' + B.zusatz.map(function (f) { return String(f); }).join(',') + '],' + (typeof B.anzeigeRahmen === 'function' ? B.anzeigeRahmen.toString() : 'null') + ');';   // nacht-par-b: Erweiterungen; nacht-band-g: Anzeige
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
  var LAGEN = { static: 1, relative: 1, absolute: 1, fixed: 1, sticky: 1 };
  function eigen(t, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k); }   // A6/A7: nur eigene Schlüssel (kein constructor, toString, __proto__)
  var SEL_OK = /^[A-Za-z0-9_\-#>:()\\ .\u00a0-\uffff]+$/;   // nacht-skriptfett: Selektor aus Namen, #id, >, :nth-of-type(n), Escapes; keine Klammern { } und kein Anführungszeichen (kein Einschleusen von CSS)
  var TAG = /^[a-z][a-z0-9-]*$/, GRUENDE = { kopie: 1, skript: 1, fehlt: 1, leer: 1, rohtext: 1, erz: 1 }, TASTEN = { z: 1, y: 1, s: 1, p: 1, b: 1, i: 1, u: 1, k: 1, f6: 1, kz: 1 };   // b, i, u, k, f6: nacht-band; kz: nacht-par-i; erz: nacht-artb
  var MAX_TEXT = 200000, MAX_KNOTEN = 20000, MAX_SUMME = 2000000;
  function ganz(x, lo, hi) { return typeof x === 'number' && x === Math.floor(x) && x >= lo && x <= hi; }
  function zahl(x) { return typeof x === 'number' && isFinite(x); }
  function kurz(x, n) { return typeof x === 'string' ? x.slice(0, n) : ''; }
  function wahr(x) { return x === true; }
  /* nacht-timer: die Felder zur Zuordnung von erzeugtem Text (erz, ek, eltern, nachbarn, umfeld, svg, ziel) prüfen und nach w0 übernehmen; gemeinsam für «wunsch» und den Tooltip im «kontext» */
  function erzAus(m, w0) {
        if (w0 && Array.isArray(m.erz) && m.erz.length <= 40 && m.erz.every(function (t) { return typeof t === 'string'; }) && ganz(m.ek, -1, 40)) { w0.erz = m.erz.slice(); w0.ek = m.ek; }   // Art b
        if (w0 && w0.erz && m.eltern && typeof m.eltern === 'object' && TAG.test(String(m.eltern.tag || ''))) w0.eltern = { tag: String(m.eltern.tag), cls: kurz(m.eltern.cls, 300) };   // nacht-artb
        if (w0 && w0.erz && Array.isArray(m.elternN) && m.elternN.length === w0.erz.length && m.elternN.every(function (x) { return x && typeof x === 'object' && TAG.test(String(x.tag || '')); })) w0.elternN = m.elternN.map(function (x) { return { tag: String(x.tag), cls: kurz(x.cls, 300) }; });   // nacht-ls107b
        if (w0 && w0.erz && Array.isArray(m.nachbarn) && m.nachbarn.length === w0.erz.length && m.nachbarn.every(function (x) { return x && typeof x === 'object' && (x.vor == null || typeof x.vor === 'string') && (x.nach == null || typeof x.nach === 'string'); })) w0.nachbarn = m.nachbarn.map(function (x) { return { vor: x.vor == null ? null : kurz(x.vor, 300), nach: x.nach == null ? null : kurz(x.nach, 300) }; });   // nacht-artb
        if (w0 && w0.erz && Array.isArray(m.umfeld) && m.umfeld.length <= 30 && m.umfeld.every(function (x) { return typeof x === 'string'; })) w0.umfeld = m.umfeld.map(function (x) { return kurz(x, 200); });   // nacht-artb
        if (w0 && w0.erz && wahr(m.svg)) w0.svg = true;   // nacht-artb: SVG-Text
        if (w0 && w0.erz && Array.isArray(m.ziel) && m.ziel.length <= 2000 && m.ziel.every(function (x) { return ganz(x, 0, 1e6); })) w0.ziel = m.ziel.slice();
  }
  B.pruefe = function (m, anzahl) {
    if (!m || typeof m !== 'object' || typeof m.art !== 'string') return null;
    var n = +anzahl || 0, q = m.q;
    function mitQ(o, null0) { if (!ganz(q, null0 ? 0 : 1, n)) return null; o.q = q; return o; }
    switch (m.art) {
      case 'bereit': { var be = { art: 'bereit', seiten: ganz(m.seiten, 0, 1e6) ? m.seiten : 0, hoehe: zahl(m.hoehe) ? m.hoehe : 0 }; if (ganz(m.breite, 1, 1e5)) be.breite = m.breite; return be; }   // mac-cknoepfe: breite für «Einpassen»
      case 'wahl': {
        if (!ganz(q, 0, n)) return null;
        if (q === 0) return wahr(m.von) ? { art: 'wahl', q: 0, kette: [], von: true } : { art: 'wahl', q: 0, kette: [] };
        if (!TAG.test(String(m.tag || ''))) return null;
        var r = m.rechteck || {};
        var o = { art: 'wahl', q: q, tag: String(m.tag), text: kurz(m.text, 120), anzahl: ganz(m.anzahl, 0, 1e6) ? m.anzahl : 0,
          kette: Array.isArray(m.kette) ? m.kette.slice(0, 500).filter(function (x) { return ganz(x, 1, n); }) : [],
          rechteck: { x: zahl(r.x) ? r.x : 0, y: zahl(r.y) ? r.y : 0, b: zahl(r.b) ? r.b : 0, h: zahl(r.h) ? r.h : 0 } };
        if (wahr(m.von)) o.von = true;
        if (wahr(m.dazu)) o.dazu = true;   // nacht-band: Shift-Klick
        if (typeof m.sel === 'string' && SEL_OK.test(m.sel) && m.sel.length <= 600 && TAG.test(String(m.selTag || ''))) { o.sel = m.sel; o.selTag = String(m.selTag); }   // nacht-skriptfett
        if (m.blk && typeof m.blk === 'object' && typeof m.blk.sel === 'string' && SEL_OK.test(m.blk.sel) && m.blk.sel.length <= 600 && TAG.test(String(m.blk.tag || ''))) o.blk = { sel: m.blk.sel, tag: String(m.blk.tag) };   // nacht-ls107b
        return o;
      }
      case 'gezogen': return zahl(m.dx) && zahl(m.dy) && Math.abs(m.dx) <= 20000 && Math.abs(m.dy) <= 20000 ? mitQ({ art: 'gezogen', dx: Math.round(m.dx), dy: Math.round(m.dy) }) : null;   // nacht-band
      case 'gross': return ganz(m.b, 1, 20000) && ganz(m.h, 1, 20000) ? mitQ({ art: 'gross', b: m.b, h: m.h }) : null;   // nacht-band: Grösse per Alt+Pfeil
      case 'kontext': {   // nacht-band: Rechtsklick; nacht-timer: tip = Tooltip (<title>) einer Grafik unter dem Zeiger, mit den Feldern zur Zuordnung
        if (!ganz(m.x, -1e5, 1e5) || !ganz(m.y, -1e5, 1e5)) return null;
        var kx = mitQ({ art: 'kontext', x: m.x, y: m.y });
        if (kx && m.tip && typeof m.tip === 'object') { var tp = {}; tp.erz = null; erzAus(m.tip, tp); if (Array.isArray(tp.erz) && tp.erz.length === 1) kx.tip = tp; }
        return kx;
      }
      case 'tastenweg': return ganz(m.anzahl, 1, 1e4) ? mitQ({ art: 'tastenweg', anzahl: m.anzahl }) : null;   // A5-3
      case 'erztext': return typeof m.wert0 === 'string' && typeof m.nachher === 'string' && m.wert0.length <= MAX_TEXT && m.nachher.length <= MAX_TEXT && Array.isArray(m.ort) && m.ort.length <= 200 && m.ort.every(function (x) { return ganz(x, 0, 1e6); })
        ? mitQ({ art: 'erztext', wert0: m.wert0, nachher: m.nachher, ort: m.ort.slice() }) : null;   // mac-modell-skript: Text mit mehreren möglichen Quellen (35d probiert)
      case 'erwartet': return Array.isArray(m.texte) && m.texte.length <= 200 && m.texte.every(function (t) { return typeof t === 'string' && t.length <= MAX_TEXT; }) ? mitQ({ art: 'erwartet', texte: m.texte.slice() }) : null;   // Art b
      case 'dump': return Array.isArray(m.da) && m.da.length <= 200 ? { art: 'dump', da: m.da.map(wahr) } : null;
      case 'skriptliteral': {   // Art b: geänderte Zeichenketten im Skript, lit aufsteigend
        if (!Array.isArray(m.liste) || !m.liste.length || m.liste.length > 200) return null;
        var sl = [], ss = 0, sv = -1;
        for (var js = 0; js < m.liste.length; js++) {
          var es = m.liste[js] || {};
          if (!ganz(es.lit, sv + 1, 1e6) || typeof es.vorher !== 'string' || typeof es.nachher !== 'string' || es.vorher.length > MAX_TEXT || es.nachher.length > MAX_TEXT) return null;
          ss += es.vorher.length + es.nachher.length; if (ss > MAX_SUMME) return null;
          sv = es.lit; sl.push({ lit: es.lit, vorher: es.vorher, nachher: es.nachher });
        }
        return mitQ({ art: 'skriptliteral', liste: sl });
      }
      case 'wunsch': {   // Probe m9: gs = erfasste Quellknoten im Element (für die Werte der Quelle)
        var w0 = mitQ({ art: 'wunsch' });
        erzAus(m, w0);
        if (w0 && Array.isArray(m.gs) && m.gs.length <= MAX_KNOTEN) { var gsl = m.gs.filter(function (x) { return ganz(x, 0, 1e6); }); if (gsl.length === m.gs.length) w0.gs = gsl; }
        return w0;
      }
      case 'aufbau': { var au = mitQ({ art: 'aufbau' }); if (au && typeof m.satz === 'string') au.satz = kurz(m.satz, 400); return au; }   // Art b: satz = eigene Meldung
      case 'bearbeitet': case 'ruhe': return mitQ({ art: m.art });
      case 'absatz': return ganz(m.i, 0, 1e6) && ganz(m.o, 0, 1e7) && typeof m.wert === 'string' && m.wert.length <= MAX_TEXT && m.o <= m.wert.length ? mitQ({ art: 'absatz', i: m.i, o: m.o, wert: m.wert }) : null;   // nacht-par-f: Enter
      case 'quelltexte': {   // Probe m9: Änderung je Quellknoten g (Ordnungszahl im ganzen Dokument), g streng aufsteigend
        if (!Array.isArray(m.liste) || !m.liste.length || m.liste.length > MAX_KNOTEN) return null;
        var ql = [], qs = 0, qv = -1;
        for (var jq = 0; jq < m.liste.length; jq++) {
          var eq = m.liste[jq] || {};
          if (!ganz(eq.g, qv + 1, 1e6) || typeof eq.vorher !== 'string' || typeof eq.nachher !== 'string' || eq.vorher.length > MAX_TEXT || eq.nachher.length > MAX_TEXT) return null;
          qs += eq.vorher.length + eq.nachher.length; if (qs > MAX_SUMME) return null;
          qv = eq.g; ql.push({ g: eq.g, vorher: eq.vorher, nachher: eq.nachher });
        }
        return mitQ({ art: 'quelltexte', liste: ql });
      }
      case 'abgelehnt': { var ab = eigen(GRUENDE, m.grund) ? mitQ({ art: 'abgelehnt', grund: m.grund }) : null; if (ab && m.grund === 'erz') ab.satz = kurz(m.satz, 400); return ab; }
      case 'fertig': { var fe = mitQ({ art: 'fertig', grund: kurz(m.grund, 20) }); if (fe && wahr(m.neuladen)) fe.neuladen = true; return fe; }   // nacht-artb: neuladen
      case 'fnOrdnungListe': return Array.isArray(m.ids) && m.ids.length <= 2000 && ganz(m.vor, -1, 1e5) ? { art: 'fnOrdnungListe', ids: m.ids.map(function (x) { return kurz(x, 20); }), vor: m.vor } : null;   // nacht-ls107b
      case 'inventarListe': {   // nacht-artb: Bestand der Stellen mit Text vom Skript
        if (!Array.isArray(m.waisen) || !Array.isArray(m.erz) || m.waisen.length > 5000 || m.erz.length > 5000) return null;
        var el0 = function (x) { x = x || {}; return { tag: TAG.test(String(x.tag || '')) ? String(x.tag) : 'x', cls: kurz(x.cls, 300) }; };
        return { art: 'inventarListe', quelle: ganz(m.quelle, 0, 1e7) ? m.quelle : 0,
          waisen: m.waisen.map(function (x) { x = x || {}; return { nr: ganz(x.nr, 0, 1e7) ? x.nr : -1, wert: kurz(x.wert, 300), woerter: ganz(x.woerter, 0, 1e6) ? x.woerter : 0, sichtbar: wahr(x.sichtbar), host: wahr(x.host), einzeln: wahr(x.einzeln) }; }),
          erz: m.erz.map(function (x) { x = x || {}; return { nr: ganz(x.nr, 0, 1e7) ? x.nr : -1, wert: kurz(x.wert, 2000), woerter: ganz(x.woerter, 0, 1e6) ? x.woerter : 0, sichtbar: wahr(x.sichtbar), gestempelt: wahr(x.gestempelt), eltern: el0(x.eltern),
            ziel: Array.isArray(x.ziel) && x.ziel.length <= 2000 ? x.ziel.filter(function (g) { return ganz(g, 0, 1e6); }) : null }; }) };
      }
      case 'text':
        if (!ganz(m.i, 0, 1e6) || typeof m.vorher !== 'string' || typeof m.nachher !== 'string' || m.vorher.length > MAX_TEXT || m.nachher.length > MAX_TEXT) return null;
        return mitQ({ art: 'text', i: m.i, vorher: m.vorher, nachher: m.nachher });
      case 'texte': {   // A3-2: mehrere Knoten eines Schritts; i streng aufsteigend, Summe der Texte begrenzt
        if (!Array.isArray(m.liste) || !m.liste.length || m.liste.length > MAX_KNOTEN) return null;
        var liste = [], summe = 0, vor = -1;
        for (var j = 0; j < m.liste.length; j++) {
          var e = m.liste[j] || {};
          if (!ganz(e.i, vor + 1, 1e6) || typeof e.vorher !== 'string' || typeof e.nachher !== 'string' || e.vorher.length > MAX_TEXT || e.nachher.length > MAX_TEXT) return null;
          summe += e.vorher.length + e.nachher.length; if (summe > MAX_SUMME) return null;
          vor = e.i; liste.push({ i: e.i, vorher: e.vorher, nachher: e.nachher });
        }
        return mitQ({ art: 'texte', liste: liste });
      }
      case 'taste': {
        if (!eigen(TASTEN, m.taste)) return null;
        var tt = { art: 'taste', taste: m.taste, shift: wahr(m.shift) };
        if (m.taste === 'kz') { if (typeof m.kz !== 'string' || !/^(?:[cas]{1,3}-)?[a-z0-9]{1,12}$/.test(m.kz)) return null; tt.kz = m.kz; }   // nacht-par-i
        return tt;
      }
      case 'ablage': {   // nacht-par-i: Datei in den Rahmen gezogen (Bild als data-URL, HTML und Text als Text); q = 0: nicht auf einem Element abgelegt
        var AT = { bild: 1, html: 1, text: 1 };
        if (!ganz(q, 0, n) || !eigen(AT, m.typ) || typeof m.daten !== 'string' || m.daten.length > 12000000) return null;
        if (m.typ !== 'bild' && m.daten.length > MAX_TEXT * 10) return null;
        if (m.typ === 'bild' && !/^data:image\/(png|jpe?g|gif|webp|svg\+xml|bmp)[;,]/i.test(m.daten.slice(0, 40))) return null;
        return { art: 'ablage', q: q, typ: m.typ, name: kurz(m.name, 200), daten: m.daten, vor: wahr(m.vor) };
      }
      case 'auswahl': {   // nacht-band (B1)
        if (!ganz(q, 0, n)) return null;
        if (q === 0) return { art: 'auswahl', q: 0, antwort: wahr(m.antwort) };
        if (m.grund === 'kopie' || m.grund === 'leer') { var ag = { art: 'auswahl', q: q, grund: m.grund, antwort: wahr(m.antwort) }; if (m.grund === 'leer' && m.eigen === true) ag.eigen = true; return ag; }   // eigen: nacht-cknoepfe2
        if (!ganz(m.i0, 0, 1e6) || !ganz(m.i1, m.i0, 1e6) || !ganz(m.o0, 0, 1e7) || !ganz(m.o1, 0, 1e7) || !ganz(m.anzahl, m.i1 + 1, MAX_KNOTEN)) return null;
        if (!Array.isArray(m.texte) || m.texte.length !== m.i1 - m.i0 + 1) return null;
        var at = [], as = 0;
        for (var ja = 0; ja < m.texte.length; ja++) { if (typeof m.texte[ja] !== 'string' || m.texte[ja].length > MAX_TEXT) return null; as += m.texte[ja].length; if (as > MAX_SUMME) return null; at.push(m.texte[ja]); }
        var au = { art: 'auswahl', q: q, i0: m.i0, o0: m.o0, i1: m.i1, o1: m.o1, anzahl: m.anzahl, texte: at,
          ausrichtung: /^[a-z-]{0,20}$/.test(String(m.ausrichtung || '')) ? String(m.ausrichtung || '') : '', antwort: wahr(m.antwort),
          schrift: /^[^<>"';{}]{0,60}$/.test(String(m.schrift || '')) ? String(m.schrift || '') : '', groesse: zahl(m.groesse) && m.groesse >= 0 && m.groesse <= 1000 ? m.groesse : 0,
          formate: /^[a-z,]{0,80}$/.test(String(m.formate || '')) ? String(m.formate || '') : '', stelle: m.stelle === true && m.i0 === m.i1 && m.o0 === m.o1 };
        if (m.eigen === true) au.eigen = true;   // nacht-cknoepfe2
        /* nacht-artb: Herkunft der Knoten (herk, hoff), Knoten vom Skript (erz) und Umfeld; ungültige Angaben fallen weg, die Auswahl bleibt */
        if (Array.isArray(m.herk) && Array.isArray(m.hoff) && m.herk.length === at.length && m.hoff.length === at.length && m.herk.every(function (x) { return ganz(x, -1, 1e6); }) && m.hoff.every(function (x) { return ganz(x, 0, 1e7); })) { au.herk = m.herk.slice(); au.hoff = m.hoff.slice(); }
        if (au.herk && Array.isArray(m.erz) && m.erz.length <= 12) {
          var ez = [];
          for (var je = 0; je < m.erz.length; je++) {
            var x = m.erz[je];
            if (!x || typeof x !== 'object' || !ganz(x.k, 0, at.length - 1) || typeof x.wert !== 'string' || x.wert.length > 20000) { ez = null; break; }
            var o = { k: x.k, wert: x.wert, html: wahr(x.html), svg: wahr(x.svg) };
            if (x.eltern && typeof x.eltern === 'object' && TAG.test(String(x.eltern.tag || ''))) o.eltern = { tag: String(x.eltern.tag), cls: kurz(x.eltern.cls, 300) };
            if (x.nachbar && typeof x.nachbar === 'object') o.nachbar = { vor: typeof x.nachbar.vor === 'string' ? kurz(x.nachbar.vor, 300) : null, nach: typeof x.nachbar.nach === 'string' ? kurz(x.nachbar.nach, 300) : null };
            if (Array.isArray(x.ziel) && x.ziel.length <= 2000 && x.ziel.every(function (g) { return ganz(g, 0, 1e6); })) o.ziel = x.ziel.slice();
            ez.push(o);
          }
          if (ez && ez.length) {
            au.erz = ez;
            au.umfeld = Array.isArray(m.umfeld) && m.umfeld.length <= 30 && m.umfeld.every(function (x) { return typeof x === 'string'; }) ? m.umfeld.map(function (x) { return kurz(x, 200); }) : [];
          }
        }
        if (m.ganz && typeof m.ganz === 'object' && typeof m.ganz.sel === 'string' && SEL_OK.test(m.ganz.sel) && m.ganz.sel.length <= 600 && TAG.test(String(m.ganz.tag || ''))) au.ganz = { sel: m.ganz.sel, tag: String(m.ganz.tag) };   // nacht-skriptfett
        if (m.blk && typeof m.blk === 'object' && typeof m.blk.sel === 'string' && SEL_OK.test(m.blk.sel) && m.blk.sel.length <= 600 && TAG.test(String(m.blk.tag || ''))) au.blk = { sel: m.blk.sel, tag: String(m.blk.tag) };   // nacht-ls107b
        return au;
      }
      case 'anzeige': return typeof B.pruefeAnzeige === 'function' ? B.pruefeAnzeige(m, n) : null;   // nacht-band-g (35p-g)
      case 'drucke': return { art: 'drucke' };
      case 'puls': return { art: 'puls' };
      case 'weg': return { art: 'weg' };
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
              var o = { q: k.q, tag: String(k.tag), klassen: kurz(k.klassen, 500), h: zahl(k.h) ? k.h : 0, top: zahl(k.top) ? k.top : 0, unten: zahl(k.unten) ? k.unten : 0,
                sichtbar: k.sichtbar !== false, felder: ganz(k.felder, 0, 1e6) ? k.felder : 0 };
              if (eigen(LAGEN, k.lage)) o.lage = k.lage;   // A6: nur bekannte Werte, sonst weglassen
              var tl = k.teile;   // nacht/ablehnungen 35g:127: Teile eines hohen Blocks (Form in 35g), streng geprüft; Unpassendes fällt weg
              if (tl && typeof tl === 'object' && /^(reihen|punkte|kinder|zeilen)$/.test(String(tl.art)) && Array.isArray(tl.liste) && tl.liste.length >= 2 && tl.liste.length <= 20000) {
                var zl = tl.art === 'zeilen', li = tl.liste.map(function (x) {
                  x = x || {}; if (!zahl(x.h) || x.h < 0) return null;
                  return zl ? (ganz(x.i, 0, 1e7) && ganz(x.o, 0, 1e9) ? { i: x.i, o: x.o, h: x.h } : null) : (ganz(x.q, 1, n) ? { q: x.q, h: x.h } : null);
                });
                if (li.every(Boolean)) o.teile = { art: tl.art, liste: li };
              }
              return o;
            }) };
        });
        if (!gut) return null;
        return { art: 'messung', seiten: seiten, schriftFehlt: Array.isArray(m.schriftFehlt) ? m.schriftFehlt.slice(0, 20).map(function (x) { return kurz(x, 100); }) : [] };
      }
    }
    if (eigen(B.pruefeZusatz, m.art)) { var zx = B.pruefeZusatz[m.art](m, n, { ganz: ganz, zahl: zahl, kurz: kurz, wahr: wahr, TAG: TAG }); if (zx && typeof zx === 'object') { zx.art = m.art; return zx; } }   // nacht-par-b
    return null;
  };

  /* ---------- Verbinden (K3): erster Port mit passender Nonce, danach nur noch der Port ----------
     Grenzen je Sekunde (nichts wird still verworfen: jedes Verwerfen geht als verworfen('zu-viele'|'ungueltig') ans Werkzeug):
       – streng (50): Arten, die das Skript der Datei selbst auslösen kann (drucke, rolle) sowie ungültige Botschaften;
       – hoch (5000): alle übrigen, echte Botschaften der Brücke (z. B. ein Text je Knoten beim Löschen über viele Knoten).
     Verbindung tot (Nr. 12): zweites load des Rahmens nach dem Port (neu geladen/wegnavigiert) oder keine Antwort auf den Herzschlag
     (o.puls ms, Standard 2000; tot nach AUSFALL = 10 Takten ohne Antwort, also ~20 s: ein Skript der Datei, das den Rahmen kurz blockiert (grosse Rechnung, Layout), ist kein Verlust – bei 3 Takten (~6 s) wäre ein lebendes Dokument getötet und sein Port geschlossen worden) -> verloren('neu-geladen'|'keine-antwort'); verbunden() ist dann false. */
  var STRENG = { drucke: 1, rolle: 1, auswahl: 1, ablage: 1 }, GRENZE_STRENG = 50, GRENZE_HOCH = 5000, AUSFALL = 10;
  B.verbinde = function (frame, o) {
    var port = null, aus = false, tot = false, fenster = 0, zStreng = 0, zHoch = 0, loads = 0, uhr = null, offen = false, fehlt = 0;
    function anzahl() { return typeof o.anzahl === 'function' ? o.anzahl() : o.anzahl; }
    function weg(g) { if (o.verworfen) try { o.verworfen(g); } catch (e) { /* egal */ } }
    function aufraeumen() {
      window.removeEventListener('message', aufWindow);
      if (uhr !== null && typeof clearInterval === 'function') clearInterval(uhr);
      uhr = null;
      try { if (frame && frame.removeEventListener) frame.removeEventListener('load', aufLoad); } catch (e) { /* egal */ }
    }
    function verloren(g) {
      if (aus || tot) return;
      tot = true; aufraeumen();
      if (port) { try { port.onmessage = null; port.close(); } catch (e) { /* egal */ } }
      if (o.verloren) try { o.verloren(g); } catch (e) { /* egal */ }
    }
    function aufLoad() { if (port && !aus && !tot && ++loads >= 2) verloren('neu-geladen'); }
    function aufWindow(e) {
      if (aus || tot) return;
      var d = e && e.data;
      if (!d || typeof d !== 'object' || d.lw !== 'ho') return;
      if (port) {   /* A3-5: schon verbunden. Ein neuer Port mit Nonce aus demselben Rahmen heisst: das Dokument wurde neu geladen (gemessen: load kommt vor dem Port, darum greift der load-Zähler dort nicht). Nie übernommen. */
        if (d.art === 'port' && e.source === (frame && frame.contentWindow) && d.nonce === o.nonce) {
          if (e.ports && e.ports[0]) try { e.ports[0].close(); } catch (x) { /* egal */ }
          verloren('neu-geladen');
        }
        return;
      }
      if (d.art !== 'port' || e.source !== (frame && frame.contentWindow) || d.nonce !== o.nonce || !e.ports || !e.ports[0]) { weg('ohne-port'); return; }
      port = e.ports[0];
      port.onmessage = function (ev) {
        if (aus || tot) return;
        var t = Date.now();
        if (t - fenster >= 1000) { fenster = t; zStreng = 0; zHoch = 0; }
        var m = B.pruefe(ev && ev.data, anzahl());
        if (!m) { if (++zStreng > GRENZE_STRENG) weg('zu-viele'); else weg('ungueltig'); return; }
        if (m.art === 'puls') { offen = false; fehlt = 0; return; }
        if (m.art === 'weg') { verloren('neu-geladen'); return; }   // A3-5: pagehide im Rahmen (neu laden, wegnavigieren)
        if (m.art === 'tastenweg') {   // A5-3: genau ein Hinweis, hier gezeigt (bei «abgelehnt» zeigt 35d seinen, dann kommt kein tastenweg)
          if (++zStreng > GRENZE_STRENG) { weg('zu-viele'); return; }
          var U = window.LW && window.LW.ui; if (U && U.toast) U.toast('Eingabe nicht übernommen.', 'hinweis');
          return;
        }
        if (eigen(STRENG, m.art) ? ++zStreng > GRENZE_STRENG : ++zHoch > GRENZE_HOCH) { weg('zu-viele'); return; }
        o.auf(m);
      };
      if (port.start) port.start();
      var takt = o.puls > 0 ? o.puls : 2000;
      if (typeof setInterval === 'function') uhr = setInterval(function () {
        if (aus || tot) return;
        /* gezählt werden Takte, deren Puls unbeantwortet blieb – nicht die Uhrzeit: gedrosselte Zeitgeber (Hintergrund-Tab) sind kein Verlust */
        if (offen && ++fehlt >= AUSFALL) { verloren('keine-antwort'); return; }
        offen = true;
        try { port.postMessage({ art: 'puls' }); } catch (e) { /* Rahmen weg */ }
      }, takt);
      if (o.verbunden) o.verbunden();
    }
    window.addEventListener('message', aufWindow);
    try { if (frame && frame.addEventListener) frame.addEventListener('load', aufLoad); } catch (e) { /* egal */ }
    return {
      sende: function (m) { if (port && !aus && !tot) try { port.postMessage(m); } catch (e) { /* Rahmen weg */ } },
      verbunden: function () { return !!port && !aus && !tot; },
      trenne: function () { aus = true; aufraeumen(); if (port) { try { port.onmessage = null; port.close(); } catch (e) { /* egal */ } } }
    };
  };
})();
