/* == 35i-ho-pdf.js: HTML-Original bearbeiten, PDF mit Feldern über Chrome (nur in der Mac-App). LW.hoPdf ==
   Besitzer: Task 6.2 «HTML-Original bearbeiten». Ablauf wie das Studio (dienst/export/chrome.py und kette.py):
   Lauf 1 Messung: Arbeitsdatei = Quelle + eingespritztes Messskript, `--dump-dom --window-size=1400,2000`, Ergebnis aus <pre id="BSLAGE">.
   Lauf 2 Druck: Arbeitsdatei ohne Messskript, `--print-to-pdf`. Je Lauf ein frisches Chrome-Profil, danach gelöscht.
   Dann LW.hoFelder.setze (Felder einsetzen) und LW.hoFelder.pruefe (Prüfungen des Studios).
   Kein <base>: die Arbeitsdatei liegt versteckt im Ordner des Originals (.<Name>.lw-druck.html), relative Verweise und «#»-Links bleiben so unverändert;
   sie wird immer wieder gelöscht, auch bei Fehlern. Dateien nur über desktop.fs, Shell nur für Chrome, rm und pkill (q() für jeden Wert).
   Bauart ohne Seiten (D/E/F, Entscheid D8): PDF ohne Felder, mit Hinweis. Seitenzahl Messung ≠ Seitenzahl PDF: PDF ohne Felder, mit Meldung.
   Im Browser (ohne App) lehnt jede Funktion mit dem Code «keine-app» ab. */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var P = LW.hoPdf = {};

  var AUSZEIT_MS = 120000;                 // chrome.py AUSZEIT 120 s
  var VIRTUELLE_ZEIT_MS = 30000;           // chrome.py VIRTUELLE_ZEIT_MS (M25)
  var CHROME_ORTE = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '~/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary'
  ];
  /* Entscheid David 03.12.: Netz beim Druck erlaubt (wie die Ansicht, D11); darum kein --host-resolver-rules (das Studio sperrt das Netz). */
  var FLAGS = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-component-update', '--disable-sync', '--disable-extensions',
    '--use-mock-keychain', '--password-store=basic',   // nacht-band: kein Zugriff auf den Schlüsselbund (wie nacht-pdf)
    '--virtual-time-budget=' + VIRTUELLE_ZEIT_MS];
  var FLAGS_MESSEN = ['--dump-dom', '--window-size=1400,2000'];
  var FLAGS_DRUCK = ['--no-pdf-header-footer'];
  var TEXT_KEINE_APP = 'PDF mit Feldern gibt es in der installierten App.';
  // nur Dateien, die dieses Modul selbst anlegt, werden gelöscht (Name wird vor jedem rm geprüft)
  var MY_NAME = /^(\.[^\/]+\.lw-druck\.html|chrome-profil-[a-z0-9]+|lw-druck-[a-z0-9]+\.(pdf|txt))$/;

  function fehler(code, text, extra) { var e = new Error(text); e.code = code; if (extra) for (var k in extra) e[k] = extra[k]; return e; }
  function roh() { var a = LW.app; var d = a && a.da && a.da() && a.roh ? a.roh() : null; return d && d.fs && d.childProcess && d.childProcess.exec ? d : null; }
  function mussApp() { var d = roh(); if (!d) throw fehler('keine-app', TEXT_KEINE_APP); return d; }
  function q(s) { return LW.hoDatei && LW.hoDatei.q ? LW.hoDatei.q(s) : "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function teile(pfad) { var i = pfad.lastIndexOf('/'); return { ordner: i >= 0 ? pfad.slice(0, i) : '.', name: pfad.slice(i + 1) }; }
  function dateiAdresse(pfad) { return 'file://' + String(pfad).split('/').map(encodeURIComponent).join('/'); }   // je Teil kodiert, kein <base>
  function kennung() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function regexMasken(s) { return String(s).replace(/[\\^$.|?*+()[\]{}]/g, '\\$&'); }

  /* ---------- Messskript (läuft in der Arbeitsdatei, nicht im Werkzeug) ----------
     Wird als Text eingespritzt (messen.toString()), darf nichts von aussen benutzen. Messung relativ zum n-ten Seitenelement; zoom/Transform werden
     über das Verhältnis Rechteck zu Layoutgrösse (offsetWidth/offsetHeight) herausgerechnet. Ergebnis als JSON in <pre id="BSLAGE"> am Ende des Body. */
  function messen(marke) {
    var LAGE_ID = typeof marke === 'string' && marke ? marke : 'BSLAGE';   // je Lauf zufällig, damit die Datei kein eigenes Ergebnis unterschieben kann
    function r2(v) { return Math.round(v * 100) / 100; }
    function ausgabe(obj) {
      var pre = document.createElement('pre');
      pre.id = LAGE_ID;
      pre.textContent = JSON.stringify(obj).replace(/[<>&\u2028\u2029]/g, function (c) { return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4); });
      (document.body || document.documentElement).appendChild(pre);
    }
    function text(e) { return String((e && (e.textContent || '')) || '').replace(/\s+/g, ' ').replace(/^ | $/g, ''); }
    function beschriftung(f) {
      var t = f.getAttribute('aria-label') || f.getAttribute('title');
      if (!t && f.id) { var l = document.querySelector('label[for="' + String(f.id).replace(/["\\]/g, '\\$&') + '"]'); if (l) t = text(l); }
      if (!t && f.closest) { var l2 = f.closest('label'); if (l2) t = text(l2); }
      if (!t) t = f.getAttribute('placeholder');
      return t ? String(t).replace(/\s+/g, ' ').replace(/^ | $/g, '').slice(0, 250) : '';
    }
    function messe() {
      var alle = Array.prototype.slice.call(document.querySelectorAll('section.page, div.page'));
      var seitenEl = alle.filter(function (e) { var p = e.parentElement; return !(p && p.closest && p.closest('section.page, div.page')); });
      var erg = { seiten: [], felder: [] }, geo = [];
      seitenEl.forEach(function (el, k) {
        var r = el.getBoundingClientRect(), bw = el.offsetWidth || r.width, bh = el.offsetHeight || r.height;
        geo.push({ el: el, r: r, sx: r.width && bw ? r.width / bw : 1, sy: r.height && bh ? r.height / bh : 1 });
        erg.seiten.push({ i: k + 1, id: el.id ? String(el.id) : 's' + (k + 1), b: r2(bw), h: r2(bh) });
      });
      if (!seitenEl.length) return erg;
      var els = document.querySelectorAll('[data-feld], textarea, input, select, [contenteditable], div.ampelpick');   // nacht-pdf: dazu Textzeilen (input), Auswahllisten (select), contenteditable
      var KEIN_FELD = /^(hidden|button|submit|reset|image|file|range|color|password)$/;   // input-Arten, die kein Textfeld sind
      function istFeld(f) {
        var tag0 = String(f.tagName || '').toLowerCase(), typ0 = String(f.type || '').toLowerCase();
        if (f.getAttribute('data-feld') !== null || f.classList.contains('ampelpick') || tag0 === 'textarea') return true;
        if (tag0 === 'input') return !KEIN_FELD.test(typ0);
        if (tag0 === 'select') return true;
        var ce = f.getAttribute('contenteditable');
        if (ce === null || /^false$/i.test(ce)) return false;
        var up = f.parentElement && f.parentElement.closest('[contenteditable]');   // verschachtelt: nur das äusserste zählt
        return !(up && !/^false$/i.test(up.getAttribute('contenteditable')));
      }
      function seiteVon(f) { var k = -1, p = f; while (p && k < 0) { k = seitenEl.indexOf(p); p = p.parentElement; } return k; }
      function lage(f, k) {
        var fr = f.getBoundingClientRect();
        if (!(fr.width > 0 && fr.height > 0)) return null;     // nicht sichtbar: kein Feld
        var g = geo[k];
        return { seite: k + 1, x: r2((fr.left - g.r.left) / g.sx), y: r2((fr.top - g.r.top) / g.sy), b: r2(fr.width / g.sx), h: r2(fr.height / g.sy) };
      }
      Array.prototype.forEach.call(els, function (f) {
        if (!istFeld(f)) return;
        var k = seiteVon(f);
        if (k < 0) return;
        var tag = String(f.tagName || '').toLowerCase(), typ = String(f.type || '').toLowerCase(), feld, art;
        if (f.classList && f.classList.contains('ampelpick')) {   // Studio: ein Kästchen je Kind-Element <i> (gr, ge, or, ro …)
          var basis = f.getAttribute('data-feld') || f.getAttribute('data-feld-id') || '';
          Array.prototype.forEach.call(f.children || [], function (c) {
            if (String(c.tagName || '').toLowerCase() !== 'i') return;
            var l = lage(c, k);
            if (!l) return;
            l.typ = 'kaestchen';
            var kl = String(c.getAttribute('class') || '').replace(/^\s+/, '').split(/\s+/)[0];
            if (basis) l.name = basis + '-' + (kl || 'i');
            var tu0 = beschriftung(f);
            if (tu0) l.tu = tu0 + (kl ? ' (' + kl + ')' : '');
            erg.felder.push(l);
          });
          return;
        }
        if (tag === 'input' && typ === 'radio') art = 'radio';
        else if (tag === 'input' && typ === 'checkbox') art = 'kaestchen';
        else art = 'text';
        feld = lage(f, k);
        if (!feld) return;
        feld.typ = art;
        var n = f.getAttribute('data-feld');
        if (n) feld.name = n;
        if (art === 'radio') { feld.gruppe = f.getAttribute('name') || ''; feld.option = f.getAttribute('value') || ''; }
        var tu = beschriftung(f);
        if (tu) feld.tu = tu;
        erg.felder.push(feld);
      });
      return erg;
    }
    function los() {
      var fertig = false;
      function lauf() {
        if (fertig) return; fertig = true;
        try { ausgabe(messe()); } catch (e) { ausgabe({ fehler: String((e && e.message) || e) }); }
      }
      var warte = function () { setTimeout(lauf, 300); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(warte, warte); else warte();
    }
    if (document.readyState === 'complete') los(); else window.addEventListener('load', los);
  }
  P.messskript = '(' + messen.toString() + ')();';
  /* Messskript mit Marke dieses Laufs (nur [A-Za-z0-9-]); ohne Marke gilt die feste Kennung BSLAGE */
  function messskriptMit(marke) { return marke ? '(' + messen.toString() + ')(' + JSON.stringify(String(marke)) + ');' : P.messskript; }
  function neueMarke() { return 'BSLAGE-' + kennung() + Math.random().toString(36).slice(2, 10); }
  P.neueMarke = neueMarke;

  /* Messskript vor das echte Ende des body setzen (laut Parser, LW.hoQuelle/parse5), sonst ans Ende. Ein «</body>» in Kommentar,
     Skript oder Text zählt nicht. Ohne Parser oder bei Parserfehler: ans Ende (nie in einen Kommentar raten). */
  function bodyEnde(text) {
    try {
      var Q = window.LW && window.LW.hoQuelle;
      if (!Q || !Q.analysiere) return -1;
      var bom = text.charAt(0) === '\uFEFF' ? 1 : 0, doc = Q.analysiere(text.slice(bom)).doc, pos = -1;   // BOM stört parse5 (Position und Aufbau)
      (function lauf(n) {
        (n.childNodes || []).forEach(function (k) {
          if (k.tagName === 'body' && k.sourceCodeLocation && k.sourceCodeLocation.endTag) pos = k.sourceCodeLocation.endTag.startOffset;
          else if (k.tagName === 'html') lauf(k);
        });
      })(doc);
      return pos < 0 ? -1 : pos + bom;
    } catch (e) { return -1; }
  }
  function einspritzen(text, marke) {
    var tag = '<script>' + messskriptMit(marke) + '<\/script>', pos = bodyEnde(text);
    return pos < 0 ? text + '\n' + tag : text.slice(0, pos) + tag + text.slice(pos);
  }
  P.einspritzen = einspritzen;

  /* nacht-par-j: Papiergrösse A4 als Vorgabe für den Druck. Ohne eigene «@page { size }» druckt Chrome headless US Letter (612 × 792 pt;
     gemessen an zf-ls105, zf-ls204-lp, lernbegleiter-ls107, modell-folien). Die Regel steht VOR allen Regeln der Datei (gleich nach <head>,
     sonst nach dem Doctype), darum gewinnt eine eigene @page-Grösse der Datei (spätere Regel gewinnt). Nur in der Arbeitsdatei, nie im Original. */
  var A4_VORGABE = '<style>@page{size:A4}<\/style>';
  function a4Stelle(text) {
    try {
      var Q = window.LW && window.LW.hoQuelle;
      if (!Q || !Q.analysiere) return -1;
      var bom = text.charAt(0) === '\uFEFF' ? 1 : 0, doc = Q.analysiere(text.slice(bom)).doc, kopf = -1, typ = -1;
      (doc.childNodes || []).forEach(function (k) {
        if (k.nodeName === '#documentType' && k.sourceCodeLocation) typ = k.sourceCodeLocation.endOffset;
        if (k.tagName === 'html') (k.childNodes || []).forEach(function (h) {
          if (h.tagName === 'head' && h.sourceCodeLocation && h.sourceCodeLocation.startTag) kopf = h.sourceCodeLocation.startTag.endOffset;
        });
      });
      var pos = kopf >= 0 ? kopf : typ;
      return pos < 0 ? -1 : pos + bom;
    } catch (e) { return -1; }
  }
  function a4Vorgabe(text) {
    var pos = a4Stelle(text);
    if (pos < 0) return /^\uFEFF?\s*<!doctype/i.test(text) ? text : A4_VORGABE + text;   // ohne Parser: nur ohne Doctype vorn anfügen (Doctype muss zuerst stehen)
    return text.slice(0, pos) + A4_VORGABE + text.slice(pos);
  }
  P.a4Vorgabe = a4Vorgabe;

  /* BSLAGE aus dem DOM-Auszug lesen; null, wenn nicht vorhanden oder nicht lesbar */
  var BENANNT = { quot: '"', lt: '<', gt: '>', amp: '&', apos: "'", nbsp: '\u00a0' };
  function entitaeten(s) {   // einmal durchlaufen: «&amp;amp;» wird «&amp;», nicht «&»
    return s.replace(/&(?:#(\d+)|#[xX]([0-9a-fA-F]+)|([a-zA-Z]+));/g, function (all, d, h, n) {
      if (n) return Object.prototype.hasOwnProperty.call(BENANNT, n) ? BENANNT[n] : all;
      var c = d ? parseInt(d, 10) : parseInt(h, 16);
      return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : all;
    });
  }
  /* marke gegeben: nur das <pre> mit genau dieser id zählt. Ohne Marke: nur, wenn genau ein <pre id="BSLAGE"> da ist (sonst null) */
  function leseLage(dom, marke) {
    dom = String(dom || '');
    var m;
    if (marke) m = new RegExp('<pre id="' + regexMasken(marke) + '">([\\s\\S]*?)<\\/pre>').exec(dom);
    else {
      var alle = dom.match(/<pre id="BSLAGE">/g);
      if (!alle || alle.length !== 1) return null;
      m = /<pre id="BSLAGE">([\s\S]*?)<\/pre>/.exec(dom);
    }
    if (!m) return null;
    try { var o = JSON.parse(entitaeten(m[1])); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; }
  }
  P.leseLage = leseLage;

  /* ---------- Shell ---------- */
  function sh(d, befehl, ms) {
    return Promise.resolve().then(function () { return d.childProcess.exec(befehl, { timeout: ms }); }).then(function (r) {
      return { stdout: String((r && r.stdout) || ''), stderr: String((r && r.stderr) || ''), code: r && r.code !== undefined ? r.code : null, signal: (r && r.signal) || null, truncated: !!(r && r.truncated) };
    }, function (e) {
      var kill = e && (e.killed || e.signal || /timed? ?out|zeit/i.test(String(e.message || '')));
      return { stdout: String((e && e.stdout) || ''), stderr: String((e && e.stderr) || (e && e.message) || ''), code: e && e.code !== undefined && typeof e.code === 'number' ? e.code : null, signal: kill ? (e.signal || 'SIGTERM') : null, truncated: false, geworfen: true };
    });
  }
  function weg(d, pfad) {   // löscht nur eigene Dateien (Name geprüft); Fehler stören den Ablauf nicht
    var n = teile(pfad).name;
    if (!MY_NAME.test(n) || pfad.split('/').indexOf('..') >= 0) return Promise.resolve(false);
    return sh(d, 'rm -rf -- ' + q(pfad), 60000).then(function () { return true; });
  }
  function toteChrome(d, profil) {   // alle Prozesse mit diesem Profil (Chrome und Helfer); '[u]' verhindert, dass pkill die eigene Shell trifft
    return sh(d, 'pkill -9 -f ' + q('[u]ser-data-dir=' + regexMasken(profil)), 20000);
  }

  /* ---------- Chrome finden: der erste von vier Orten, der da ist ---------- */
  function absolut(d, pfad) {
    if (pfad.indexOf('~/') !== 0) return Promise.resolve(pfad);
    var h = d.os && d.os.homedir ? Promise.resolve(d.os.homedir()) : Promise.reject(fehler('keine-heimat', 'Der Benutzerordner ist nicht lesbar.'));
    return h.then(function (home) { return String(home).replace(/\/$/, '') + pfad.slice(1); });
  }
  P.chromePfad = function () {
    var d;
    try { d = mussApp(); } catch (e) { return Promise.reject(e); }
    var i = 0;
    function weiter() {
      if (i >= CHROME_ORTE.length) return Promise.reject(fehler('kein-chrome', 'Google Chrome wurde nicht gefunden (gesucht in «Programme» und «Programme» im Benutzerordner). Ohne Chrome gibt es kein PDF mit Feldern.'));
      var ort = CHROME_ORTE[i++];
      return absolut(d, ort).then(function (p) { return Promise.resolve(d.fs.exists(p)).then(function (da) { return da ? p : weiter(); }, weiter); });
    }
    return weiter();
  };

  /* ---------- ein Chrome-Lauf mit frischem Profil ---------- */
  function chromeLauf(d, chrome, tempOrdner, args, umleiten) {
    var profil = tempOrdner + '/chrome-profil-' + kennung();
    var teilen = [chrome].concat(FLAGS, ['--user-data-dir=' + profil], args.flags);
    var befehl = teilen.map(q).join(' ') + ' ' + q(args.url) + (umleiten ? ' > ' + q(umleiten) : '');
    return sh(d, befehl, AUSZEIT_MS).then(function (r) {
      var auszeit = !!r.signal || (r.code === null && !r.geworfen) || (r.geworfen && r.code === null && /timed? ?out|zeit/i.test(r.stderr));
      var nachher = auszeit ? toteChrome(d, profil) : Promise.resolve();
      return nachher.then(function () { return weg(d, profil); }).then(function () {
        if (auszeit) throw fehler('auszeit', 'Google Chrome hat nach ' + Math.round(AUSZEIT_MS / 1000) + ' s nicht geantwortet und wurde beendet. Das Dossier ist zu gross oder zu langsam für den Druck.');
        return r;
      });
    });
  }

  /* ---------- Quelltext des Dokuments ---------- */
  function quelltext(doc, pfad) {
    if (doc && typeof doc.dateitext === 'string') return Promise.resolve(doc.dateitext);
    if (doc && typeof doc.html === 'string') return Promise.resolve(doc.html);
    if (doc && typeof doc.quelltext === 'string') return Promise.resolve(doc.quelltext);
    if (pfad && LW.hoDatei && LW.hoDatei.lese) return LW.hoDatei.lese(pfad).then(function (x) { return x.text; });
    return Promise.reject(fehler('kein-quelltext', 'Zu diesem Dokument gibt es keinen Quelltext.'));
  }
  function bytesMitBom(text) {   // BOM, damit Chrome die Datei sicher als UTF-8 liest (auch ohne meta charset)
    var nutz = new TextEncoder().encode(text), b = new Uint8Array(nutz.length + 3);
    b.set([0xEF, 0xBB, 0xBF], 0); b.set(nutz, 3); return b;
  }

  /* ---------- erzeuge ----------
     doc: { titel, dateitext (Quelltext), dateiPfad (Ort des Originals), bauart? }.  opt.fortschritt(text) meldet die Schritte.
     Rückgabe: { pdf: Uint8Array, mitFelder, anzahl: {text, kaestchen}, seiten, meldungen: [Text], pruefung, dauerMs }. Fehler (code): keine-app, kein-chrome,
     auszeit, chrome, kein-pdf, kein-quelltext. Eine Messung, die nicht passt, ist kein Fehler: das PDF kommt ohne Felder, mit Meldung. */
  var laeuft = null;
  P.erzeuge = function (doc, opt) {
    opt = opt || {};
    var d;
    try { d = mussApp(); } catch (e) { return Promise.reject(e); }
    if (laeuft) return Promise.reject(fehler('laeuft', 'Es wird schon ein PDF erzeugt.'));
    var t0 = Date.now(), meldungen = [], aufraeumen = [];
    function melde(t) { if (opt.fortschritt) try { opt.fortschritt(t); } catch (e) { /* Anzeige darf nichts abbrechen */ } }
    var p = (async function () {
      var pfadOrig = doc && doc.dateiPfad || '';
      var basis = LW.app.ordner && LW.app.ordner.basis ? LW.app.ordner.basis : '~/Bau/Lernwerkzeug-Artefakt';
      var temp = await absolut(d, basis + '/Temp');
      await d.fs.mkdir(temp, { recursive: true });
      var chrome = await P.chromePfad();
      var text = await quelltext(doc, pfadOrig);
      var titel = String((doc && doc.titel) || 'Dokument');
      var ort = pfadOrig ? teile(pfadOrig) : { ordner: temp, name: 'dokument.html' };
      var arbeit = ort.ordner + '/.' + ort.name + '.lw-druck.html';
      var url = dateiAdresse(arbeit);
      var id = kennung();
      var pdfPfad = temp + '/lw-druck-' + id + '.pdf', domPfad = temp + '/lw-druck-' + id + '.txt';
      aufraeumen.push(arbeit, pdfPfad, domPfad);

      var messung = null, ohneSeiten = !!opt.ohneFelder || /^[DEF]$/i.test(String((doc && doc.bauart) || ''));   // nacht-band: opt.ohneFelder (Band «PDF ohne Felder»)
      if (ohneSeiten) {
        meldungen.push(opt.ohneFelder ? 'PDF ohne Felder, so gewählt.' : 'Dieses Dossier hat keine festen Seiten. Das PDF entsteht ohne Felder.');   // nacht-band
      } else {
        melde('Messen …');
        var marke = neueMarke();
        await d.fs.writeFile(arbeit, bytesMitBom(einspritzen(text, marke)));
        var r1 = await chromeLauf(d, chrome, temp, { flags: FLAGS_MESSEN, url: url }, domPfad);
        var dom = '';
        try { dom = new TextDecoder('utf-8').decode(await d.fs.readFile(domPfad)); } catch (e) { dom = r1.stdout; }
        messung = leseLage(dom, marke);
        if (!messung) { meldungen.push('Die Seiten liessen sich nicht messen. Das PDF entsteht ohne Felder.'); }
        else if (messung.fehler) { meldungen.push('Die Messung ist fehlgeschlagen (' + messung.fehler + '). Das PDF entsteht ohne Felder.'); messung = null; }
        else if (!messung.seiten || !messung.seiten.length) { meldungen.push('Dieses Dossier hat keine festen Seiten. Das PDF entsteht ohne Felder.'); messung = null; ohneSeiten = true; }
      }

      melde('Drucken …');
      await d.fs.writeFile(arbeit, bytesMitBom(a4Vorgabe(text)));   // nacht-par-j: A4 als Vorgabe (siehe a4Vorgabe)
      var r2 = await chromeLauf(d, chrome, temp, { flags: FLAGS_DRUCK.concat(['--print-to-pdf=' + pdfPfad]), url: url }, null);
      var pdf;
      try { pdf = new Uint8Array(await d.fs.readFile(pdfPfad)); } catch (e) { pdf = null; }
      if (!pdf || pdf.length < 5 || String.fromCharCode(pdf[0], pdf[1], pdf[2], pdf[3], pdf[4]) !== '%PDF-')
        throw fehler('kein-pdf', 'Google Chrome hat kein PDF geschrieben (Exit ' + r2.code + ')' + (r2.stderr ? ': ' + r2.stderr.trim().slice(-300) : '.'));

      var erg = { pdf: pdf, mitFelder: false, anzahl: { text: 0, kaestchen: 0 }, seiten: messung ? messung.seiten.length : 0, meldungen: meldungen, pruefung: null, ohneSeiten: ohneSeiten };
      if (messung && messung.felder && messung.felder.length) {
        melde('Felder einsetzen …');
        try {
          if (!(window.PDFLib && window.PDFLib.PDFDocument)) await LW.ladeSkript('lib/pdf-lib.min.js');   // 35h braucht pdf-lib; bisher kam es nur nach einem normalen PDF-Export (40-export-pdf.js)
          var mitFeldern = await LW.hoFelder.setze(pdf, messung);
          erg.pdf = mitFeldern; erg.mitFelder = true;
          messung.felder.forEach(function (f) { if (f.typ === 'text') erg.anzahl.text++; else erg.anzahl.kaestchen++; });
          erg.pruefung = await LW.hoFelder.pruefe(mitFeldern, messung);
          if (!erg.pruefung.ok) erg.pruefung.befunde.forEach(function (b) {
            if (b.bestanden) return;
            meldungen.push(b.pruefung === 'keine_type3' ? 'Warnung: ' + b.text + ' (meist ein Zeichen ohne Glyphe in der Schrift, zum Beispiel ✓). Das PDF bleibt gültig.' : 'Prüfung «' + b.pruefung + '»: ' + b.text);
          });
        } catch (e) {
          if (e && e.code === 'seitenzahl') meldungen.push(e.message);
          else meldungen.push('Die Felder liessen sich nicht einsetzen (' + ((e && e.message) || e) + '). Das PDF ist ohne Felder.');
          erg.pdf = pdf; erg.mitFelder = false;
        }
      } else if (messung) {
        meldungen.push('Im Dossier wurden keine Felder gefunden. Das PDF entsteht ohne Felder.');
      }
      erg.dauerMs = Date.now() - t0;
      return erg;
    })();
    laeuft = p.then(function () {}, function () {});
    var fertig = function () { laeuft = null; return Promise.all(aufraeumen.map(function (x) { return weg(d, x); })); };
    return p.then(function (r) { return fertig().then(function () { return r; }); }, function (e) { return fertig().then(function () { throw e; }); });
  };

  /* ---------- erzeugen und in «Ausgabe» ablegen ---------- */
  P.speichere = function (doc, opt) {
    var App = LW.app;
    return P.erzeuge(doc, opt).then(function (r) {
      var titel = String((doc && doc.titel) || 'Dokument').replace(/\.pdf$/i, '');
      return Promise.resolve(App.speichereDatei(titel + '.pdf', r.pdf)).then(function (ok) { r.gespeichert = ok; return r; });
    });
  };

  P.AUSZEIT_MS = AUSZEIT_MS;
  P.CHROME_ORTE = CHROME_ORTE.slice();
})();
