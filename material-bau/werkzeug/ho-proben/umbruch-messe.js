/* Hilfsdatei für test-ho-umbruch-echt.js. Läuft im Browser (Chromium), wird per addScriptTag in die Probe geladen.
   Messfunktion: WÖRTLICH aus src/js/35c-ho-bruecke.js, Zweig origin/craft-ho-stand1 (Stand 79ea88e), Zeilen 266–284 («var FELD» bis Ende von «function messe»).
   Wörtlich ebenfalls aus 35c (Zeilen 69, 97, 101): W, D, qsa, qVon, name. ATTR kommt dort aus K.attr = 'data-lw-q-' + Präfix (B.einsetzen);
   hier wird ATTR übergeben. sende() ist in 35c der Kanal zum Werkzeug (postMessage); hier legt es die Botschaft in window.__messung ab.
   Die Messfunktion selbst ist unverändert und wird nicht nachgebaut. */
window.__messeBauen = function (ATTR) {
  var W = window, D = document, binde = Function.prototype.bind;      // 35c Z. 69 (ohne K/binde-Rest)
  var qsa = binde.call(Document.prototype.querySelectorAll, D);       // 35c Z. 70
  function sende(m) { window.__messung = m; }                          // Ersatz für den Kanal (35c Z. 82)
  function qVon(n) { var v = n && n.nodeType === 1 && n.getAttribute(ATTR), q = v ? +v : 0; return q > 0 && q === Math.floor(q) ? q : 0; }   // 35c Z. 97
  function name(n) { return String(n.localName || '').toLowerCase(); }   // 35c Z. 101
  /* ---- ab hier wörtlich 35c Z. 266–284 ---- */
    var FELD = 'input,textarea,select,[data-feld],.ampelpick';
    function messe() {
      var y = W.pageYOffset, seiten = [];
      Array.prototype.forEach.call(qsa('section.page'), function (s) {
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
  /* ---- Ende wörtlich ---- */
  return messe;
};
