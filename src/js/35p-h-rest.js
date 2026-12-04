/* == 35p-h-rest.js (Zweig nacht-par-h): Rest-Befehle im Modus «Original bearbeiten». Lückenliste: scratchpad/vergleich/np-h-luecken.md ==
   1 tabelle.einfuegen / tabelle.werkzeug: Dialog Zeilen/Spalten, dann 35k (vorher TypeError «zeilen»).
   2 objekt.groesse / objekt.abstand ohne Wert (⌘K, Menü): Formular fragt den Wert (vorher TypeError «feld»).
   3 verzeichnis.einfuegen (inhalt, abbildungen, tabellen), verzeichnis.zeigen, sprungkarten.einfuegen: fehlende id werden im selben Schritt gesetzt.
   4 export.pdf, export.broschuere, export.pdf-doppelseiten, export.pdf-formular, export.pdf-dialog (aus DURCH genommen, 35o):
     App = LW.hoPdf.erzeuge ohne Felder (Chrome druckt die Datei, genau); Browser = Nachbau über B.mitKopie + LW.pdf.bytes.
     Broschüre und Doppelseiten: aus diesem PDF mit pdf-lib ausgeschossen. Fassungen und Handzettel im Browser: B.pdfImBrowser (Haken in pdfFassung).
   5 app.drucken: verstecktes iframe sandbox="allow-scripts allow-modals" mit der Datei und print().
   Reine Hilfen für Tests: LW.hoBand.restH (slug, mitIds, verzeichnisZiele, verzeichnisHtml, mitVerzeichnis, doppelPlan, druckText). */
(function () {
  'use strict';
  var LW = window.LW, B = LW && LW.hoBand; if (!B || !B.def) return;
  var def = B.def, BEF = B.BEF, R = B.rein, ui = LW.ui;
  var H = B.restH = {};
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }
  function K() { return LW.hoEinfuegen; }
  function toast(t, art, opt) { ui.toast(t, art || 'hinweis', opt); }
  function inApp() { return !!(LW.app && typeof LW.app.da === 'function' && LW.app.da()); }
  function kinder(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function text(n) { var s = ''; (function lauf(x) { if (/^(script|style|template)$/.test(x.tagName || '')) return; kinder(x).forEach(function (k) { if (k.nodeName === '#text') s += k.value; else if (k.tagName) lauf(k); }); })(n); return s.replace(/\s+/g, ' ').trim(); }
  function escT(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escA(s) { return escT(s).replace(/"/g, '&quot;'); }
  function wahlQ() { var w = O().wahl(); return (w && w.q) || (B.mehr && B.mehr[0]) || (B.sel && B.sel.q && !B.sel.grund ? (R.vonTag(O().analyse(), B.sel.q, R.BLOCK) || B.sel.q) : 0); }

  /* ---------- reine Hilfen ---------- */
  H.slug = function (t, vergeben) {
    var s = String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'abschnitt';
    var x = 'lw-' + s, k = 2; while (vergeben[x]) x = 'lw-' + s + '-' + (k++);
    vergeben[x] = 1; return x;
  };
  function alleIds(a) { var v = {}; a.el.forEach(function (n) { var i = attr(n, 'id'); if (i != null) v[i] = 1; }); return v; }
  /* Ziele je Art: inhalt = h1–h4; abbildungen = figcaption und Absätze mit Klasse «beschriftung» ausserhalb von Tabellen; tabellen = caption */
  H.verzeichnisZiele = function (a, art) {
    var l = [];
    a.el.forEach(function (n, i) {
      if (n.lwImTemplate) return;
      var t = n.tagName, ok = false;
      if (art === 'inhalt') ok = /^h[1-4]$/.test(t);
      else if (art === 'tabellen') ok = t === 'caption' || attr(n, 'data-lw-tabellenbeschriftung') != null;   // abc-C1 2b-12: weitere Tabellenbeschriftungen unter der Tabelle (35o R.beschriftung)
      else if (art === 'abbildungen') {
        if (t === 'figcaption') ok = true;
        else if (/(^|\s)beschriftung(\s|$)/.test(attr(n, 'class') || '') && attr(n, 'data-lw-tabellenbeschriftung') == null) { ok = true; for (var p = n.parentNode; p; p = p.parentNode) if (p.tagName === 'table') ok = false; }
      }
      if (ok && text(n)) l.push(i + 1);
    });
    return l;
  };
  /* Fehlende id an den Elementen qs setzen: neue Quelle (oder die alte, wenn alle eine haben) */
  H.mitIds = function (a, qs) {
    var v = alleIds(a), src = a.src, neu = [];
    qs.forEach(function (q) { if (attr(a.el[q - 1], 'id') == null) neu.push({ q: q, id: H.slug(text(a.el[q - 1]), v) }); });
    neu.slice().sort(function (x, y) { return a.el[y.q - 1].sourceCodeLocation.startOffset - a.el[x.q - 1].sourceCodeLocation.startOffset; }).forEach(function (x) {
      src = Q().setzeAttribut({ src: src, doc: a.doc, el: a.el, zeilenende: a.zeilenende }, x.q, 'id', x.id);
    });
    return { src: src, neu: neu };
  };
  H.verzeichnisHtml = function (a, qs, art) {
    if (!qs.length) return null;
    return '<nav data-lw-verzeichnis="' + art + '"><ul>' + qs.map(function (q) {
      var n = a.el[q - 1], ein = art === 'inhalt' ? (+n.tagName.charAt(1) - 1) * 1.2 : 0;
      return '<li' + (ein ? ' style="margin-left:' + ein + 'em"' : '') + '><a href="#' + escA(attr(n, 'id')) + '">' + escT(text(n)) + '</a></li>';
    }).join('') + '</ul></nav>';
  };
  /* Verzeichnis vor (bzw. nach) q einsetzen, fehlende id im selben Schritt: { src, stelle, neu } oder { fehler } */
  H.mitVerzeichnis = function (a, q, art, wo) {
    var qs = H.verzeichnisZiele(a, art); if (!qs.length) return { fehler: 'ziele-' + art };
    var m = H.mitIds(a, qs), a2 = m.src === a.src ? a : Q().analysiere(m.src);   // Attribute ändern die Nummern nicht
    var html = H.verzeichnisHtml(a2, qs, art);
    var r = K() && K().setze ? K().setze(a2, q, html, wo || 'vor') : { src: Q().fuegeEin(a2, q, html, wo || 'vor'), stelle: 0 };
    if (r.fehler) return r;
    return { src: r.src, stelle: r.stelle, neu: m.neu.length };
  };
  /* Doppelseiten: erste Seite allein (rechts), dann Paare (2|3), (4|5) … ; Indizes ab 0 */
  H.doppelPlan = function (n) { var l = []; if (n > 0) l.push([-1, 0]); for (var i = 1; i < n; i += 2) l.push(i + 1 < n ? [i, i + 1] : [i, -1]); return l; };
  /* Druck: Skript am Ende einsetzen (nur in der Kopie für das versteckte iframe; die Datei bleibt) */
  H.druckText = function (src, marke) {
    var s = '<script>addEventListener("load",function(){setTimeout(function(){try{parent.postMessage({lwDruck:' + JSON.stringify(marke) + ',stand:"vor"},"*");print();}catch(e){}parent.postMessage({lwDruck:' + JSON.stringify(marke) + ',stand:"nach"},"*");},400);});<\/script>';
    var i = src.search(/<\/body\s*>/i); return i >= 0 ? src.slice(0, i) + s + src.slice(i) : src + s;
  };

  /* ---------- 1 Tabelle einfügen ---------- */
  function zahl(v, min, max, std) { var n = parseInt(String(v || '').trim(), 10); return n >= min && n <= max ? n : std; }
  def('tabelle.einfuegen', function () { return K() && K().einfuegenArt ? (O().wahl() && O().wahl().q ? true : 'Wähle zuerst ein Element, nach dem die Tabelle stehen soll.') : 'Einfügen (35k) fehlt.'; }, function (arg) {
    var z = arg && typeof arg === 'object' ? Promise.resolve(arg) : B.formular('Tabelle einfügen', [{ name: 'zeilen', label: 'Zeilen (1–50)', wert: '3' }, { name: 'spalten', label: 'Spalten (1–20)', wert: '3' }], 'Einfügen');
    return z.then(function (r) {
      if (!r) return false;
      var q0 = O().quelle();
      K().einfuegenArt('table', 'nach', '', { zeilen: zahl(r.zeilen, 1, 50, 3), spalten: zahl(r.spalten, 1, 20, 3) });
      return O().quelle() !== q0;
    });
  });
  BEF['tabelle.werkzeug'] = BEF['tabelle.einfuegen'];

  /* ---------- 2 Grösse und Abstand ohne Wert ---------- */
  ['objekt.groesse', 'objekt.abstand'].forEach(function (id) {
    var alt = BEF[id]; if (!alt) return;
    var gr = id === 'objekt.groesse';
    def(id, alt.aktiv, function (arg) {
      if (arg && arg.feld) return alt.tun(arg);
      return B.formular(gr ? 'Grösse' : 'Abstand', [
        { name: 'feld', label: gr ? 'Was' : 'Welcher Abstand', art: 'wahl', wert: gr ? 'width' : 'margin', optionen: gr ? [['width', 'Breite'], ['height', 'Höhe'], ['max-width', 'Höchstbreite']] : [['margin', 'Aussenabstand'], ['padding', 'Innenabstand']] },
        { name: 'wert', label: gr ? 'Wert in px (leer = Angabe entfernen)' : 'Wert in pt (leer = Angabe entfernen)', wert: '' }], 'Übernehmen').then(function (r) {
        if (!r) return false;
        var w = String(r.wert || '').trim().replace(',', '.');
        if (w && !(+w >= 0)) { toast('Bitte eine Zahl angeben (z. B. 12,5).'); return false; }
        return alt.tun({ feld: r.feld, wert: w ? +w : null });
      });
    });
  });

  /* ---------- 3 Verzeichnisse und Sprungkarten ---------- */
  var V_TEXT = { inhalt: 'Inhaltsverzeichnis', abbildungen: 'Abbildungsverzeichnis', tabellen: 'Tabellenverzeichnis' };
  var V_LEER = { inhalt: 'Die Datei hat keine Überschriften (h1–h4) mit Text.', abbildungen: 'Die Datei hat keine Bildbeschriftungen (figcaption oder Absatz mit Klasse «beschriftung»). «Beschriftung» im Reiter Bild setzt eine.', tabellen: 'Die Datei hat keine Tabellenbeschriftungen (caption). «Tabellenbeschriftung» setzt eine.' };
  function verzeichnis(art) {
    var a = O().analyse(), q = wahlQ();
    if (!q) { toast('Zuerst das Element anklicken, vor dem das Verzeichnis stehen soll.'); return false; }
    var r = H.mitVerzeichnis(a, q, art, 'vor');
    if (r.fehler) { toast(V_LEER[art] || O().fehlerText(r)); return false; }
    var ok = O().aendere(V_TEXT[art] + ' einfügen', r.src, { waehle: r.stelle, umbruch: true });
    if (ok && r.neu) toast(r.neu + (r.neu === 1 ? ' Sprungziel (id) gesetzt.' : ' Sprungziele (id) gesetzt.') + ' Alles ein Schritt.', 'ok');
    return ok;
  }
  var altV = BEF['verzeichnis.einfuegen'];
  def('verzeichnis.einfuegen', altV ? altV.aktiv : function () { return true; }, function (arg) { return verzeichnis(V_TEXT[arg] ? arg : 'inhalt'); });
  BEF['verzeichnis.zeigen'] = { aktiv: BEF['verzeichnis.einfuegen'].aktiv, tun: function () { return verzeichnis('inhalt'); } };
  var altS = BEF['sprungkarten.einfuegen'];
  def('sprungkarten.einfuegen', function () { return true; }, function () {
    var a = O().analyse(), qs = H.verzeichnisZiele(a, 'inhalt');
    if (!qs.length) { toast(V_LEER.inhalt); return false; }
    var m = H.mitIds(a, qs); if (!m.neu.length) return altS.tun();
    /* erst id setzen, dann der bestehende Baustein; zusammen ein Schritt */
    var q = wahlQ(), a2 = Q().analysiere(m.src), wo = 'nach';
    if (!q) { var s = R.seiten(a2); if (s.length) { q = s[0]; wo = 'ende'; } else for (var i = 0; i < a2.el.length; i++) if (a2.el[i].tagName === 'body') { q = i + 1; wo = 'ende'; } }
    if (!q) { toast('Die Datei hat keinen body.'); return false; }
    var neu = R.baustein(a2, q, 'sprungkarten', wo);
    if (!neu || typeof neu !== 'string') { toast(O().fehlerText(neu || { fehler: 'art' })); return false; }
    var ok = O().aendere('Sprungkarten «Nachschlagen» einfügen', neu, { umbruch: true });
    if (ok) toast('Sprungkarten «Nachschlagen» eingefügt; ' + m.neu.length + ' Sprungziele (id) gesetzt. Alles ein Schritt.', 'ok');   // nacht-cknoepfe: sagt auch, was eingefügt wurde
    return ok;
  });

  /* ---------- 4 PDF ---------- */
  var laeuft = false;
  function titel() { return String((O().offen() || {}).titel || 'Dokument').replace(/[\\/:*?"<>|]+/g, '-'); }
  function ladePdfLib() { return window.PDFLib ? Promise.resolve() : LW.pdf.schrift(false, false); }
  /* Grund-PDF: { bytes, exakt, meldungen } */
  function grundPdf(fort, text) {
    if (inApp() && LW.hoPdf && LW.hoPdf.erzeuge) {
      var d = O().offen();
      return LW.hoPdf.erzeuge({ titel: d.titel, dateitext: text != null ? text : O().quelle(), dateiPfad: d.dateiPfad, bauart: d.bauart }, { ohneFelder: true, fortschritt: fort })
        .then(function (r) { return { bytes: r.pdf, exakt: true, meldungen: r.meldungen || [] }; });
    }
    return B.mitKopie(function (doc) { return LW.pdf.bytes(doc, { art: 'pdf' }); }, { text: text })
      .then(function (b) { return { bytes: b, exakt: false, meldungen: (LW.pdf.letzterBericht || []).slice() }; });
  }
  function ausschiessen(bytes, art) {
    return ladePdfLib().then(function () {
      var L = window.PDFLib;
      return Promise.all([L.PDFDocument.load(bytes), L.PDFDocument.create()]).then(function (zwei) {
        var q = zwei[0], ziel = zwei[1], seiten = q.getPages();
        return ziel.embedPages(seiten).then(function (e) {
          if (art === 'broschuere') {
            var W = 841.89, Hh = 595.28, hb = W / 2;
            LW.pdf.heftReihenfolge(seiten.length).forEach(function (blatt) {
              var p = ziel.addPage([W, Hh]);
              blatt.forEach(function (idx, pos) { if (idx < 0) return; var s = seiten[idx], sk = Math.min(hb / s.getWidth(), Hh / s.getHeight()); p.drawPage(e[idx], { x: pos * hb + (hb - s.getWidth() * sk) / 2, y: (Hh - s.getHeight() * sk) / 2, xScale: sk, yScale: sk }); });
            });
          } else {
            H.doppelPlan(seiten.length).forEach(function (paar) {
              var l = paar[0] >= 0 ? seiten[paar[0]] : null, r = paar[1] >= 0 ? seiten[paar[1]] : null, mus = l || r;
              var bw = (l ? l.getWidth() : 0) + (r ? r.getWidth() : 0), bh = Math.max(l ? l.getHeight() : 0, r ? r.getHeight() : 0);
              var p = ziel.addPage([bw || mus.getWidth(), bh]);
              if (l) p.drawPage(e[paar[0]], { x: 0, y: bh - l.getHeight() });
              if (r) p.drawPage(e[paar[1]], { x: l ? l.getWidth() : 0, y: bh - r.getHeight() });
            });
          }
          ziel.setTitle(titel() + (art === 'broschuere' ? ' (Broschüre)' : ' (Doppelseiten)'));
          return ziel.save();
        });
      });
    });
  }
  var NACHBAU = 'Im Browser ist es ein Nachbau aus Text, Tabellen und Bildern (das Werkzeug kann die HTML hier nicht selbst drucken). Genau wie die HTML: «Drucken» und dort «Als PDF sichern», oder die installierte App.';
  function pdfAusgabe(art, name, fn) {
    if (laeuft) { toast('Es wird schon ein PDF erstellt. Einen Moment bitte.'); return false; }
    laeuft = true;
    var fort = ui.fortschritt ? ui.fortschritt(name + ' wird erstellt …') : null;
    var f = function (t) { if (fort && t) fort.text(String(t)); };
    return Promise.resolve().then(function () { return fn(f); }).then(function (g) {
      var datei = titel() + (art === 'pdf' ? '' : ' – ' + name) + '.pdf';
      return LW.herunterladen(datei, g.bytes).then(function (ok) {
        if (fort) fort.weg();
        if (ok === false) return false;
        B.letzterExport = { art: art, name: datei, groesse: g.bytes.length, exakt: g.exakt };
        toast(name + ' gespeichert: ' + datei + '. ' + (g.exakt ? 'So, wie Chrome die HTML druckt.' : NACHBAU) + (g.meldungen && g.meldungen.length ? ' ' + g.meldungen.slice(0, 3).join(' ') : ''), 'ok', { dauer: 12000 });
        return true;
      });
    }).then(function (x) { laeuft = false; return x; }, function (e) {
      laeuft = false; if (fort) fort.weg(); console.error('LW hoBand PDF', e);
      toast(name + ' liess sich nicht erstellen: ' + ((LW.hoAusgabe && LW.hoAusgabe.fehlerSatz ? LW.hoAusgabe.fehlerSatz(e) : e && e.message) || 'unbekannter Fehler') + '.', 'fehler');
      return false;
    });
  }
  function pdfDa() { return LW.pdf && LW.pdf.bytes && B.mitKopie ? true : 'Der PDF-Export ist nicht geladen.'; }
  function seitenDa() { var g = pdfDa(); if (g !== true) return g; return R.seiten(O().analyse()).length ? true : 'Die Datei hat keine Seiten (section/div mit Klasse «page»).'; }
  def('export.pdf', pdfDa, function () { return pdfAusgabe('pdf', 'PDF', function (f) { return grundPdf(f); }); });
  def('export.broschuere', seitenDa, function () { return pdfAusgabe('broschuere', 'Broschüre', function (f) { return grundPdf(f).then(function (g) { return ausschiessen(g.bytes, 'broschuere').then(function (b) { g.bytes = b; return g; }); }); }); });
  def('export.pdf-doppelseiten', seitenDa, function () { return pdfAusgabe('doppelseiten', 'Doppelseiten', function (f) { return grundPdf(f).then(function (g) { return ausschiessen(g.bytes, 'doppelseiten').then(function (b) { g.bytes = b; return g; }); }); }); });
  def('export.pdf-formular', pdfDa, function () {
    if (inApp() && LW.befehle['ho.pdf-felder']) return LW.fuehreAus('ho.pdf-felder');   // App: Chrome druckt die Datei, dann echte Felder (35i/35m)
    return pdfAusgabe('formular', 'Ausfüllbares PDF', function () {
      return B.mitKopie(function (doc) {
        if (!LW.pdf.hatFelder(doc)) { var e = new Error('Die Datei hat keine Ausfüllfelder, die das Werkzeug erkennt. «Feld einfügen» setzt welche; in der installierten App kommen die Felder der HTML ins PDF («PDF mit Feldern»).'); throw e; }
        return LW.pdf.bytes(doc, { art: 'formular' });
      }).then(function (b) { return { bytes: b, exakt: false, meldungen: (LW.pdf.letzterBericht || []).slice() }; });
    });
  });
  /* Fassungen und Handzettel im Browser (Haken in pdfFassung, 35o) */
  var FASSUNG = { lernende: 'PDF Lernende', lehrperson: 'PDF Lehrperson', ohneFelder: 'PDF ohne Felder', handzettel: 'Handzettel' };
  B.pdfImBrowser = function (art) {
    var name = FASSUNG[art]; if (!name) return false;
    var t = art === 'ohneFelder' ? O().quelle() : R.variante(O().quelle(), art);
    if (t && t.fehler) { toast('Diese Fassung gibt es nicht.'); return false; }
    if (art !== 'handzettel') return pdfAusgabe(art, name, function (f) { return grundPdf(f, t); });
    return pdfAusgabe(art, name, function () {
      return B.mitKopie(function (doc) { return LW.handzettel.erzeuge(doc, { art: '4' }); }, { text: t }).then(function (r) { return { bytes: r.bytes, exakt: false, meldungen: r.hinweise || [] }; });
    });
  };
  def('export.pdf-dialog', pdfDa, function () {
    var el = ui.el, dlg, app = inApp();
    function k(text, id, arg) { return ui.knopf(text, '', function () { dlg.schliessen(); if (arg) B.pdfFassungAus(arg); else LW.fuehreAus(id); }, 'pdf'); }
    var teile = [
      el('p', { class: 'lw-text-leise', text: app ? 'Chrome druckt die HTML-Datei; das PDF sieht aus wie die Datei.' : NACHBAU }),
      el('div', { class: 'lw-feldgruppe' }, [k('Als PDF speichern', 'export.pdf'), k('Als Broschüre speichern', 'export.broschuere'), k('Als Doppelseiten speichern', 'export.pdf-doppelseiten'),
        k(app ? 'PDF mit Feldern speichern' : 'Ausfüllbares PDF speichern', 'export.pdf-formular'), k('PDF Fassung Lernende', null, 'lernende'), k('PDF Fassung Lehrperson', null, 'lehrperson'), k('Handzettel (PDF)', null, 'handzettel'), k('Drucken …', 'app.drucken')])
    ];
    dlg = ui.dialog({ titel: 'PDF, Broschüre, Drucken', breite: 520, inhalt: el('div', {}, teile), knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  });
  B.pdfFassungAus = function (art) { return inApp() ? B.pdfFassung(art) : B.pdfImBrowser(art); };

  /* ---------- 5 Drucken ---------- */
  var druck = null;
  def('app.drucken', function () { return O().offen() ? true : 'Öffne zuerst ein Dokument.'; }, function () {
    if (druck) { toast('Der Druck wird schon vorbereitet.'); return false; }
    var marke = 'd' + Date.now().toString(36), f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts allow-modals');
    f.setAttribute('aria-hidden', 'true'); f.setAttribute('data-lw-druck', marke);
    f.style.cssText = 'position:fixed;left:-12000px;top:0;width:1200px;height:900px;border:0;';
    var fertig;
    var p = new Promise(function (ok) { fertig = ok; });
    function weg(stand) { window.removeEventListener('message', hoer); if (f.parentNode) f.parentNode.removeChild(f); druck = null; fertig(stand); }
    function hoer(e) { if (e.source !== f.contentWindow || !e.data || e.data.lwDruck !== marke) return; B.letzterDruck = (B.letzterDruck || []).concat([e.data.stand]); if (e.data.stand === 'nach') setTimeout(function () { weg('nach'); }, 200); }
    window.addEventListener('message', hoer);
    druck = { f: f, marke: marke };
    B.letzterDruck = [];
    f.srcdoc = H.druckText(O().quelle(), marke);
    document.body.appendChild(f);
    setTimeout(function () { if (druck && druck.marke === marke) { weg('zeit'); toast('Der Druckdialog kam nicht. Wenn der Browser hier nicht drucken darf: «Als PDF speichern» oder «HTML herunterladen» und im Browser drucken.'); } }, 120000);
    toast('Druckdialog der HTML-Datei (so, wie der Browser sie druckt). Dort auch «Als PDF sichern».', 'ok');
    return p.then(function (s) { return s === 'nach'; });
  });
})();
