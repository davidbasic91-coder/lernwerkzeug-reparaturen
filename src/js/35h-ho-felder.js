/* == 35h-ho-felder.js: PDF-Formularfelder für «HTML-Original bearbeiten» (Port der Studio-Regeln) ==
   LW.hoFelder.setze(pdfBytes, messung) → Promise<Uint8Array>: schreibt die gemessenen Felder als echte Widget-Einträge in das PDF (Chrome-Druck).
   LW.hoFelder.pruefe(pdfBytes, feldliste) → Promise<{ok, befunde[]}>: die Prüfungen des Studios am fertigen PDF.
   messung = { seiten: [{i, id?, b, h}] in px, felder: [{seite, name?, typ: 'text'|'kaestchen'|'radio', gruppe?, option?, x, y, b, h}] in px,
               relativ zur Seite }. feld.seite = der Wert `i` der Seite; die Seiten stehen in der Reihenfolge des PDFs.
   Quellen (1:1 portiert, Studio = «Basic Skills Studio Umzug/Studio/05 App/studio/dienst/export/», BFS = «H Werkzeuge/Dossier-Bau/pdf-felder/»):
   BFS schreiben.py (Widgets, AcroForm, DR, Tabs), Studio auswahl.py (Namensbereinigung `_zustandsname`), Studio kette.py (felder_aus_lage:
   px × 0,75, dann Einzug 3/2 pt nur bei Text; ordne_felder: Tab-Reihenfolge), Studio pruefungen.py (Prüfungen, lesereihenfolge).
   Entscheid D7: Auswahlfelder (radio) gibt es im PDF nicht, jedes radio wird ein Kästchen (Gerätetest 7.11.2026: PDFKit verliert Auswahlfelder).
   nacht-par-e (David 04.12.2026 «Auswahlfelder bauen»): typ 'auswahl' (aus <select>) wird ein echtes Choice-Feld /Ch mit /Opt (Klappliste: Ff Combo; Liste: size>1). Radio bleibt wie D7. */
(function () {
  'use strict';
  var H = LW.hoFelder = {};

  var PX_PT = 0.75;                 // kette.py:44
  var EINZUG_X = 3, EINZUG_Y = 2;   // kette.py:45 EINZUG_TEXT (nur Textfelder)
  var MIN_HOEHE_PT = 4;             // Bauplan Task 6.1 (kein Studio-Beleg gefunden)
  var FELD_PT = 10;                 // pruefungen.py:35 FELD_PT
  var DA_TEXT = '/Helv 10 Tf 0 g';  // schreiben.py:50 mit SCHRIFTGROESSE 10
  var DA_KAESTCHEN = '/ZaDb 0 Tf 0 g';   // schreiben.py:71
  var FF_MEHRZEILIG = 1 << 12;      // schreiben.py:8
  var FF_RADIO = 1 << 15, FF_KNOPF = 1 << 16;   // pruefungen.py:_felder
  var FF_COMBO = 1 << 17;           // nacht-par-e: Auswahlfeld als Klappliste (PDF 1.7, 12.7.4.4)
  var LAGE_TOL = 0.5;               // pruefungen.py LAGE_TOLERANZ_PT
  var A4_MM = [210, 297], A4_TOL = 0.5, PT_JE_MM = 72 / 25.4;   // pruefungen.py:33-34

  function fehlerMit(text, code, extra) { var e = new Error(text); e.code = code || 'felder'; if (extra) e.befunde = extra; return e; }
  function lib() { var L = window.PDFLib; if (!L || !L.PDFDocument) throw fehlerMit('pdf-lib ist nicht geladen.', 'lib'); return L; }
  function rund2(v) { return Number(v.toFixed(2)); }        // schreiben.py:30 round(…, 2)
  function f2(v) { return v.toFixed(2); }
  function N(s) { return lib().PDFName.of(s); }

  /* ASCII-Namen wie auswahl.py:_zustandsname (NFKD, nicht-ASCII weg, Rest → «_», nie «Off», eindeutig mit _2, _3 …) */
  function ascii(name) {
    var roh = String(name).normalize('NFKD').replace(/[^\x00-\x7f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'knopf';
    return roh === 'Off' ? 'Off_1' : roh;
  }
  function eindeutig(roh, belegt) {
    var k = roh, n = 1;
    while (belegt[k]) { n++; k = roh + '_' + n; }
    belegt[k] = 1; return k;
  }

  /* ---------- Lesereihenfolge: Port von pruefungen.py:560-583 (Rechtecke in PDF-Koordinaten, y nach oben) ---------- */
  function lesereihenfolge(items) {
    var geo = items.map(function (w, i) { return { cy: -(w.y0 + w.y1) / 2, i: i, x0: w.x0, h: w.y1 - w.y0, w: w }; });
    geo.sort(function (a, b) { return a.cy - b.cy || a.i - b.i; });
    var zeilen = [], anker = null;
    geo.forEach(function (g) {
      if (anker && Math.abs(g.cy - anker.cy) < Math.max(g.h, anker.h) / 2) zeilen[zeilen.length - 1].push(g);
      else { zeilen.push([g]); anker = g; }
    });
    var aus = [];
    zeilen.forEach(function (z) { z.sort(function (a, b) { return a.x0 - b.x0 || a.i - b.i; }); z.forEach(function (g) { aus.push(g.w); }); });
    return aus;
  }
  H.lesereihenfolge = lesereihenfolge;

  /* ---------- Plan: Messung → Felder in Punkt (Ursprung oben links) ---------- */
  function pdfSeiten(doc) {
    return doc.getPages().map(function (p) { var m = p.getMediaBox(); return { x: m.x, y: m.y, b: m.width, h: m.height }; });
  }
  function planen(messung, seitenPdf) {
    var seiten = messung.seiten, felder = messung.felder || [];
    if (!seiten) seiten = seitenPdf.map(function (s, k) { return { i: k + 1, id: 's' + (k + 1) }; });
    if (seiten.length !== seitenPdf.length)
      throw fehlerMit('Das PDF hat ' + seitenPdf.length + ' Seiten, die Messung ' + seiten.length + ': Mindestens eine Seite bricht im PDF anders um. Es werden keine Felder gesetzt.', 'seitenzahl');
    var nachI = {};
    seiten.forEach(function (s, k) {
      if (nachI[s.i] !== undefined) throw fehlerMit('Seitennummer ' + s.i + ' kommt in der Messung doppelt vor.', 'messung');
      nachI[s.i] = k;
    });
    var zaehler = seiten.map(function () { return 0; });
    var fest = {}, doppelt = [], plan = [];
    felder.forEach(function (f, n) {
      var wer = 'Feld ' + (n + 1) + (f && f.name ? ' «' + f.name + '»' : '');
      if (!f || (f.typ !== 'text' && f.typ !== 'kaestchen' && f.typ !== 'radio' && f.typ !== 'auswahl')) throw fehlerMit(wer + ': unbekannter Typ ' + JSON.stringify(f && f.typ) + '.', 'messung');   // nacht-par-e: auswahl
      var k = nachI[f.seite];
      if (k === undefined) throw fehlerMit(wer + ': Seite ' + JSON.stringify(f.seite) + ' gibt es nicht.', 'messung');
      ['x', 'y', 'b', 'h'].forEach(function (a) { if (typeof f[a] !== 'number' || !isFinite(f[a])) throw fehlerMit(wer + ': ' + a + ' ist keine Zahl.', 'messung'); });
      zaehler[k]++;
      var s = seiten[k], p = { f: f, k: k, typ: f.typ === 'text' || f.typ === 'auswahl' ? f.typ : 'kaestchen', name: null, radio: f.typ === 'radio' };   // nacht-par-e/-j: auswahl = Auswahlfeld (/Ch)
      if (!p.radio) {
        p.name = f.name ? String(f.name) : String(s.id !== undefined ? s.id : 's' + (k + 1)).replace(/\./g, '_') + '-f' + (zaehler[k] < 10 ? '0' : '') + zaehler[k];
        if (fest[p.name]) { doppelt.push(p.name); p.name = eindeutig(p.name, fest); } else fest[p.name] = 1;   // nacht/ablehnungen: zweites Feld gleichen Namens wird «name_2» (wie zwei getrennte Eingabefelder im HTML)
      }
      var x = f.x * PX_PT, y = f.y * PX_PT, b = f.b * PX_PT, h = f.h * PX_PT;   // kette.py:220
      if (p.typ === 'text' || p.typ === 'auswahl') {
        var r = [x + EINZUG_X, y + EINZUG_Y, x + b - EINZUG_X, y + h - EINZUG_Y];   // Einzug NACH dem Umrechnen (kette.py:223)
        if (r[3] - r[1] < MIN_HOEHE_PT) { var m = (r[1] + r[3]) / 2; r[1] = m - MIN_HOEHE_PT / 2; r[3] = m + MIN_HOEHE_PT / 2; }
        p.rect = r;
      } else p.rect = [x, y, x + b, y + h];
      plan.push(p);
    });
    H.hinweise = doppelt.length ? ['Feldname doppelt: ' + doppelt.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + '. Die weiteren Felder mit diesem Namen heissen im PDF mit angehängter Nummer (_2, _3 …), damit jedes für sich ausgefüllt wird.'] : [];
    plan.forEach(function (p) {            // radio → Kästchen je Option (D7); Name aus Gruppe + Option wie auswahl.py
      if (!p.radio) return;                // mit data-feld (f.name): dieser Name bleibt als Präfix, «<name>-<Option>» (wie ampelpick in 35i)
      var f = p.f, hatOpt = f.option !== undefined || f.wert !== undefined, opt = f.option !== undefined ? f.option : (f.wert !== undefined ? f.wert : (f.name || ''));
      /* A3-4c: Präfix auch über ascii(); ohne Option/Wert nur der Name (kein «name-name») */
      p.name = f.name ? eindeutig(ascii(f.name) + (hatOpt ? '-' + ascii(opt) : ''), fest) : eindeutig(ascii((f.gruppe || '') + ' ' + opt), fest);
    });
    plan.forEach(function (p) {
      var s = seitenPdf[p.k], r = p.rect;
      p.seite = p.k + 1;
      p.pdf = [rund2(r[0]), rund2(s.y + s.h - r[3]), rund2(r[2]), rund2(s.y + s.h - r[1])];   // schreiben.py:28-31 (Höhe = MediaBox oben)
    });
    return plan;
  }
  H.planen = function (messung, seitenPdf) { return planen(messung, seitenPdf); };

  /* ---------- Widgets bauen: schreiben.py ---------- */
  function formXObject(ct, b, h, inhalt) {
    return ct.register(ct.stream(inhalt, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, b, h] }));
  }
  function kreuz(b, h) {   // schreiben.py:14-17
    return 'q 0 0 0 RG 1.3 w ' + f2(b * .2) + ' ' + f2(h * .2) + ' m ' + f2(b * .8) + ' ' + f2(h * .8) + ' l S ' +
      f2(b * .2) + ' ' + f2(h * .8) + ' m ' + f2(b * .8) + ' ' + f2(h * .2) + ' l S Q';
  }
  function textName(L, s) { return /^[\x20-\x7e]*$/.test(s) ? L.PDFString.of(s) : L.PDFHexString.fromText(s); }
  function widget(L, ct, p, seiteRef) {
    var b = p.rect[2] - p.rect[0], h = p.rect[3] - p.rect[1];
    var basis = { Type: 'Annot', Subtype: 'Widget', F: 4, P: seiteRef, Rect: p.pdf, T: textName(L, p.name), Border: [0, 0, 0] };
    if (p.f && p.f.tu) basis.TU = textName(L, String(p.f.tu));   // optionale Beschriftung (Tooltip, Vorlesen)
    if (p.typ === 'auswahl') {   // nacht-par-e/-j: Auswahlfeld /Ch mit /Opt, Optionen aus dem <select>; Klappliste = Combo (Ff Bit 18), Liste (size>1) = Ff 0
      basis.FT = 'Ch'; basis.DA = L.PDFString.of(DA_TEXT); basis.Ff = p.f.liste ? 0 : FF_COMBO; basis.MK = {};
      basis.Opt = (p.f.optionen || []).map(function (o) { return textName(L, String(o)); });
      if (p.f.wert !== undefined && p.f.wert !== null && p.f.wert !== '') basis.V = textName(L, String(p.f.wert));
      basis.AP = { N: formXObject(ct, b, h, '/Tx BMC EMC') };
    } else if (p.typ === 'text') {
      basis.FT = 'Tx'; basis.DA = L.PDFString.of(DA_TEXT); basis.Ff = FF_MEHRZEILIG; basis.MK = {};
      basis.AP = { N: formXObject(ct, b, h, '/Tx BMC EMC') };
    } else {
      basis.FT = 'Btn'; basis.V = 'Off'; basis.AS = 'Off';
      basis.MK = { CA: L.PDFString.of('8') }; basis.DA = L.PDFString.of(DA_KAESTCHEN);
      basis.AP = { N: { Yes: formXObject(ct, b, h, kreuz(b, h)), Off: formXObject(ct, b, h, '') } };   // kein /D
    }
    return ct.register(ct.obj(basis));
  }
  function ordneSlots(L, ct, annots) {   // kette.py:ordne_felder: Widgets füllen die Widget-Plätze in Lesereihenfolge, Links bleiben
    var plaetze = [], ws = [];
    for (var i = 0; i < annots.size(); i++) {
      var a = ct.lookup(annots.get(i));
      if (a instanceof L.PDFDict && sub(a) === '/Widget' && a.has(N('Rect'))) { plaetze.push(i); ws.push({ ref: annots.get(i), r: rechteck(ct, a) }); }
    }
    var geo = ws.map(function (w) { return { x0: w.r[0], y0: w.r[1], x1: w.r[2], y1: w.r[3], ref: w.ref }; });
    lesereihenfolge(geo).forEach(function (g, k) { annots.set(plaetze[k], g.ref); });
  }
  function sub(d) { var s = d.get(N('Subtype')); return s ? s.toString() : ''; }
  function rechteck(ct, d) {
    var r = ct.lookup(d.get(N('Rect'))).asArray().map(function (n) { return ct.lookup(n).asNumber(); });
    return [Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.max(r[0], r[2]), Math.max(r[1], r[3])];
  }

  H.setze = function (pdfBytes, messung) {
    return Promise.resolve().then(function () {
      var L = lib();
      return L.PDFDocument.load(pdfBytes).then(function (doc) {
        var ct = doc.context, seitenPdf = pdfSeiten(doc);
        var plan = planen(messung || {}, seitenPdf);
        var seiten = doc.getPages(), felderRefs = [];
        var fonts = {
          Helv: ct.register(ct.obj({ Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica', Encoding: 'WinAnsiEncoding' })),
          ZaDb: ct.register(ct.obj({ Type: 'Font', Subtype: 'Type1', BaseFont: 'ZapfDingbats' }))
        };
        seiten.forEach(function (pg, k) {
          var hier = plan.filter(function (p) { return p.k === k; });
          if (!hier.length) return;
          // anlegen in Lesereihenfolge (Rechtecke in PDF-Koordinaten); Reihenfolge bei Gleichstand = Reihenfolge der Messung
          var geo = hier.map(function (p) { return { x0: p.pdf[0], y0: p.pdf[1], x1: p.pdf[2], y1: p.pdf[3], p: p }; });
          var neu = lesereihenfolge(geo).map(function (g) { return widget(L, ct, g.p, pg.ref); });
          var an = pg.node.Annots();
          if (!an) { an = ct.obj([]); pg.node.set(N('Annots'), an); }
          neu.forEach(function (r) { an.push(r); felderRefs.push(r); });
          ordneSlots(L, ct, an);
          pg.node.set(N('Tabs'), N('R'));
        });
        var af = ct.lookup(doc.catalog.get(N('AcroForm')));
        if (!(af instanceof L.PDFDict)) { af = ct.obj({ Fields: [] }); doc.catalog.set(N('AcroForm'), ct.register(af)); }
        var fl = ct.lookup(af.get(N('Fields')));
        if (!(fl instanceof L.PDFArray)) { fl = ct.obj([]); af.set(N('Fields'), fl); }
        felderRefs.forEach(function (r) { fl.push(r); });
        af.set(N('NeedAppearances'), L.PDFBool.True);
        af.set(N('DA'), L.PDFString.of(DA_TEXT));
        var dr = ct.lookup(af.get(N('DR')));
        if (!(dr instanceof L.PDFDict)) { dr = ct.obj({}); af.set(N('DR'), dr); }
        var fd = ct.lookup(dr.get(N('Font')));
        if (!(fd instanceof L.PDFDict)) { fd = ct.obj({}); dr.set(N('Font'), fd); }
        ['Helv', 'ZaDb'].forEach(function (k) { if (!fd.has(N(k))) fd.set(N(k), fonts[k]); });
        return doc.save({ useObjectStreams: false });
      });
    });
  };

  /* ---------- Prüfungen: Port von pruefungen.py ---------- */
  function befund(pruefung, bestanden, text, seiten) {
    var b = { pruefung: pruefung, bestanden: !!bestanden, text: text };
    if (seiten && seiten.length) b.seiten = seiten;
    return b;
  }
  function liste(namen, grenze) {
    grenze = grenze || 12; namen = namen.slice();
    return namen.slice(0, grenze).join(', ') + (namen.length > grenze ? ' … (+' + (namen.length - grenze) + ')' : '');
  }
  function erbe(ct, d, schluessel) {   // pruefungen.py:_erbe
    for (var n = 0; d && n < 20; n++) {
      if (d.has(N(schluessel))) return ct.lookup(d.get(N(schluessel)));
      d = ct.lookup(d.get(N('Parent')));
    }
    return undefined;
  }
  function vollname(L, ct, d) {        // pruefungen.py:_vollname
    var teile = [];
    for (var n = 0; d && n < 20; n++) {
      var t = d.get(N('T')); t = t && ct.lookup(t);
      if (t) teile.push(t.decodeText());
      d = ct.lookup(d.get(N('Parent')));
    }
    return teile.reverse().join('.');
  }
  function widgetsVon(L, ct, af, doc) {   // pruefungen.py:_felder
    var afDa = af && af.has(N('DA')) ? ct.lookup(af.get(N('DA'))).decodeText() : null, aus = [];
    doc.getPages().forEach(function (pg, k) {
      var an = pg.node.Annots();
      for (var i = 0; an && i < an.size(); i++) {
        var a = ct.lookup(an.get(i));
        if (!(a instanceof L.PDFDict) || sub(a) !== '/Widget') continue;
        var ft = erbe(ct, a, 'FT'), ffO = erbe(ct, a, 'Ff'), ff = ffO ? ffO.asNumber() : 0, typ;
        ft = ft ? ft.toString() : '';
        if (ft === '/Tx') typ = 'text';
        else if (ft === '/Ch') typ = 'auswahl';   // nacht-par-j
        else if (ft === '/Btn') typ = (ff & FF_RADIO) ? 'radio' : ((ff & FF_KNOPF) ? 'knopf' : 'kaestchen');
        else typ = 'andere';
        var daO = erbe(ct, a, 'DA'), da = daO ? daO.decodeText() : afDa, m = da && /([\d.]+)\s+Tf/.exec(da);
        var zust = [], ap = a.has(N('AP')) ? ct.lookup(a.get(N('AP'))) : null;
        if (ap instanceof L.PDFDict && ap.has(N('N'))) { var nn = ct.lookup(ap.get(N('N'))); if (nn instanceof L.PDFDict) zust = nn.keys().map(String); }
        aus.push({ seite: k + 1, typ: typ, name: vollname(L, ct, a), mehrzeilig: !!(ff & FF_MEHRZEILIG), pt: m ? parseFloat(m[1]) : null, zustaende: zust,
          dict: a, ref: an.get(i), rect: a.has(N('Rect')) ? rechteck(ct, a) : null });
      }
    });
    return aus;
  }
  function zaehle(plan) {
    var z = { text: 0, kaestchen: 0, auswahl: 0 };   // nacht-par-e: auswahl
    plan.forEach(function (p) { z[p.typ]++; });
    return z;
  }

  function seitenZiele(L, ct, doc) {
    var ids = {}; doc.getPages().forEach(function (p, i) { ids[p.ref.tag] = i; });
    return ids;
  }
  function benanntesZiel(L, ct, doc, name) {   // pruefungen.py:_benannte_ziele (Root /Dests und Namensbaum /Names/Dests)
    var dests = ct.lookup(doc.catalog.get(N('Dests')));
    if (dests instanceof L.PDFDict && dests.has(N(name))) return ct.lookup(dests.get(N(name)));
    var nm = ct.lookup(doc.catalog.get(N('Names'))), baum = nm instanceof L.PDFDict ? ct.lookup(nm.get(N('Dests'))) : null;
    function suche(k, tiefe) {
      if (!(k instanceof L.PDFDict) || tiefe > 20) return undefined;
      var ns = ct.lookup(k.get(N('Names')));
      if (ns instanceof L.PDFArray) for (var i = 0; i + 1 < ns.size(); i += 2) {
        var key = ct.lookup(ns.get(i)); if (key && key.decodeText && key.decodeText() === name) return ct.lookup(ns.get(i + 1));
      }
      var kids = ct.lookup(k.get(N('Kids')));
      if (kids instanceof L.PDFArray) for (var j = 0; j < kids.size(); j++) { var r = suche(ct.lookup(kids.get(j)), tiefe + 1); if (r) return r; }
      return undefined;
    }
    return suche(baum, 0);
  }
  function zielSeite(L, ct, doc, ids, ziel, tiefe) {   // pruefungen.py:_ziel_seite
    tiefe = tiefe || 0;
    if (!ziel || tiefe > 5) return null;
    if (ziel instanceof L.PDFName) return zielSeite(L, ct, doc, ids, benanntesZiel(L, ct, doc, ziel.decodeText()), tiefe + 1);
    if (ziel.decodeText && !(ziel instanceof L.PDFDict)) return zielSeite(L, ct, doc, ids, benanntesZiel(L, ct, doc, ziel.decodeText()), tiefe + 1);
    if (ziel instanceof L.PDFDict) return zielSeite(L, ct, doc, ids, ct.lookup(ziel.get(N('D'))), tiefe + 1);
    if (ziel instanceof L.PDFArray && ziel.size() > 0) { var r = ziel.get(0); return r && r.tag !== undefined && ids[r.tag] !== undefined ? ids[r.tag] : null; }
    return null;
  }
  function typ3(L, ct, doc) {   // pruefungen.py:_fonts_je_seite + pruefe_keine_type3
    var seiten = {}, namen = {};
    function lauf(res, nr, besucht) {
      if (!(res instanceof L.PDFDict)) return;
      var fonts = ct.lookup(res.get(N('Font')));
      if (fonts instanceof L.PDFDict) fonts.keys().forEach(function (k) {
        var f = ct.lookup(fonts.get(k));
        if (f instanceof L.PDFDict && ct.lookup(f.get(N('Subtype'))) && ct.lookup(f.get(N('Subtype'))).toString() === '/Type3') {
          seiten[nr] = (seiten[nr] || 0) + 1;
          var nm = f.get(N('Name')); namen[nm ? nm.toString().replace(/^\//, '') : 'ohne Namen'] = 1;
        }
      });
      var xo = ct.lookup(res.get(N('XObject')));
      if (xo instanceof L.PDFDict) xo.keys().forEach(function (k) {
        var rawRef = xo.get(k), x = ct.lookup(rawRef);
        var d = x && x.dict;
        if (d && ct.lookup(d.get(N('Subtype'))) && ct.lookup(d.get(N('Subtype'))).toString() === '/Form') {
          var tag = rawRef.tag || String(k);
          if (!besucht[tag]) { besucht[tag] = 1; lauf(ct.lookup(d.get(N('Resources'))), nr, besucht); }
        }
      });
    }
    doc.getPages().forEach(function (pg, i) { lauf(pg.node.Resources(), i + 1, {}); });
    return { seiten: Object.keys(seiten).map(Number), namen: Object.keys(namen) };
  }

  H.pruefe = function (pdfBytes, feldliste) {
    return Promise.resolve().then(function () {
      var L = lib();
      return L.PDFDocument.load(pdfBytes).then(function (doc) {
        var ct = doc.context, af = ct.lookup(doc.catalog.get(N('AcroForm')));
        af = af instanceof L.PDFDict ? af : null;
        var messung = Array.isArray(feldliste) ? { felder: feldliste } : (feldliste || {});
        var seitenPdf = pdfSeiten(doc), nPdf = seitenPdf.length, bef = [], plan = null, planFehler = null;
        var nSoll = messung.seiten ? messung.seiten.length : null;

        // seitenzahl (pruefungen.py:pruefe_seitenzahl); bei einer Feldliste ohne Seiten entfällt der Vergleich
        if (nSoll === null) bef.push(befund('seitenzahl', true, nPdf + ' Seiten (keine Seitenzahl in der Feldliste, nur Seitenbereich geprüft).'));
        else if (nSoll === nPdf) bef.push(befund('seitenzahl', true, nPdf + ' Seiten, wie in der Messung.'));
        else bef.push(befund('seitenzahl', false, nPdf > nSoll ?
          'Das PDF hat ' + nPdf + ' Seiten, die Messung ' + nSoll + ': Mindestens eine Seite bricht im PDF auf zwei Blätter um.' :
          'Das PDF hat ' + nPdf + ' Seiten, die Messung ' + nSoll + ': Es fehlen Seiten im PDF.'));
        try { plan = planen(messung, seitenPdf); } catch (e) { planFehler = e.message; }

        var ws = widgetsVon(L, ct, af, doc);
        var ist = { text: 0, kaestchen: 0, auswahl: 0 };   // nacht-par-e: auswahl
        ws.forEach(function (w) { if (ist[w.typ] !== undefined) ist[w.typ]++; });

        // feldzahl (pruefe_feldzahl)
        if (!plan) bef.push(befund('feldzahl', false, 'Soll nicht berechenbar: ' + planFehler));
        else {
          var soll = zaehle(plan);
          var aw = function (z) { return z.auswahl || soll.auswahl ? ' und ' + z.auswahl + ' Auswahlfelder' : ''; };   // nacht-par-e/-j: ohne Auswahlfelder bleibt der Text wie bisher
          bef.push(ist.text === soll.text && ist.kaestchen === soll.kaestchen && ist.auswahl === soll.auswahl ?
            befund('feldzahl', true, ist.text + ' Textfelder und ' + ist.kaestchen + ' Kästchen' + aw(ist) + ', wie in der Messung.') :
            befund('feldzahl', false, 'Im PDF: ' + ist.text + ' Textfelder und ' + ist.kaestchen + ' Kästchen' + aw(ist) + '; in der Messung: ' + soll.text + ' und ' + soll.kaestchen + (aw(soll) ? ' und ' + soll.auswahl : '') + '.'));
        }
        // feldnamen (pruefe_feldnamen)
        var imPdf = ws.filter(function (w) { return w.typ === 'text' || w.typ === 'kaestchen' || w.typ === 'auswahl'; }).map(function (w) { return w.name; });   // nacht-par-e/-j: auswahl
        if (!plan) bef.push(befund('feldnamen', false, 'Soll nicht berechenbar: ' + planFehler));
        else {
          var sollN = plan.map(function (p) { return p.name; });
          var fehlen = sollN.filter(function (n) { return imPdf.indexOf(n) < 0; }).sort();
          var zuviel = imPdf.filter(function (n) { return sollN.indexOf(n) < 0; }).sort();
          var dopp = imPdf.filter(function (n, i) { return imPdf.indexOf(n) !== i; }).filter(function (n, i, a) { return a.indexOf(n) === i; }).sort();
          if (!fehlen.length && !zuviel.length && !dopp.length) bef.push(befund('feldnamen', true, sollN.length + ' Feldnamen stimmen mit der Messung überein.'));
          else {
            var t = [];
            if (fehlen.length) t.push('fehlen im PDF: ' + liste(fehlen));
            if (zuviel.length) t.push('überzählig im PDF: ' + liste(zuviel));
            if (dopp.length) t.push('doppelt im PDF: ' + liste(dopp));
            bef.push(befund('feldnamen', false, 'Feldnamen weichen von der Messung ab; ' + t.join('; ') + '.'));
          }
        }
        // textfelder (pruefe_textfelder)
        var tx = ws.filter(function (w) { return w.typ === 'text'; });
        var nicht10 = tx.filter(function (w) { return w.pt !== FELD_PT; }), einz = tx.filter(function (w) { return !w.mehrzeilig; });
        if (!nicht10.length && !einz.length) bef.push(befund('textfelder', true, tx.length + ' Textfelder, alle ' + FELD_PT + ' pt und mehrzeilig.'));
        else {
          var tt = [];
          if (nicht10.length) tt.push(nicht10.length + ' von ' + tx.length + ' Textfeldern nicht ' + FELD_PT + ' pt');
          if (einz.length) tt.push(einz.length + ' nicht mehrzeilig');
          bef.push(befund('textfelder', false, tt.join('; ') + '.', nicht10.concat(einz).map(function (w) { return w.seite; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; })));
        }
        // kaestchen (pruefe_kaestchen): «an»-Erscheinungsbild neben /Off
        var ck = ws.filter(function (w) { return w.typ === 'kaestchen'; });
        var stumm = ck.filter(function (w) { return !w.zustaende.filter(function (z) { return z !== '/Off'; }).length; });
        bef.push(!stumm.length ? befund('kaestchen', true, ck.length + ' Kästchen, alle ankreuzbar.') :
          befund('kaestchen', false, stumm.length + ' von ' + ck.length + ' Kästchen ohne Erscheinungsbild für «an»: ' + liste(stumm.map(function (w) { return w.name; })) + '.',
            stumm.map(function (w) { return w.seite; })));
        // tabfolge (pruefe_tabfolge)
        var schlecht = [], ohneTabs = [], nTab = 0;
        doc.getPages().forEach(function (pg, k) {
          var hier = ws.filter(function (w) { return w.seite === k + 1 && w.rect; });
          if (!hier.length) return;
          nTab++;
          var soll2 = lesereihenfolge(hier.map(function (w) { return { x0: w.rect[0], y0: w.rect[1], x1: w.rect[2], y1: w.rect[3], w: w }; })).map(function (g) { return g.w; });
          if (hier.some(function (w, i) { return w.ref.tag !== soll2[i].ref.tag; })) schlecht.push(k + 1);
          var tb = pg.node.get(N('Tabs'));
          if (!tb || tb.toString() !== '/R') ohneTabs.push(k + 1);
        });
        if (schlecht.length || ohneTabs.length) {
          var tf = [];
          if (schlecht.length) tf.push('Reihenfolge der Felder weicht von der Lesereihenfolge ab auf ' + schlecht.length + ' Seiten (' + liste(schlecht, 30) + ')');
          if (ohneTabs.length) tf.push('/Tabs /R fehlt auf Seiten ' + liste(ohneTabs, 30));
          bef.push(befund('tabfolge', false, 'Tab-Reihenfolge: ' + tf.join('; ') + '.', schlecht.concat(ohneTabs)));
        } else bef.push(befund('tabfolge', true, 'Tab-Reihenfolge: auf allen ' + nTab + ' Seiten mit Feldern in Lesereihenfolge, /Tabs /R gesetzt.'));
        // lage: jedes Widget in der MediaBox ±0,5 pt (pruefe_auswahl, Lagepunkt)
        var aussen = [];
        ws.forEach(function (w) {
          var s = seitenPdf[w.seite - 1], r = w.rect;
          if (!r || r[0] < s.x - LAGE_TOL || r[2] > s.x + s.b + LAGE_TOL || r[1] < s.y - LAGE_TOL || r[3] > s.y + s.h + LAGE_TOL) aussen.push(w);
        });
        bef.push(!aussen.length ? befund('lage', true, ws.length + ' Felder liegen innerhalb der Seite.') :
          befund('lage', false, aussen.length + ' Felder ausserhalb der Seite: ' + liste(aussen.map(function (w) { return w.name + ' (Seite ' + w.seite + ')'; })) + '.',
            aussen.map(function (w) { return w.seite; })));
        // a4 (pruefe_a4): hoch oder quer, ±0,5 mm
        var nichtA4 = [];
        seitenPdf.forEach(function (s, k) {
          var b = s.b / PT_JE_MM, h = s.h / PT_JE_MM;
          var hoch = Math.abs(b - A4_MM[0]) <= A4_TOL && Math.abs(h - A4_MM[1]) <= A4_TOL, quer = Math.abs(b - A4_MM[1]) <= A4_TOL && Math.abs(h - A4_MM[0]) <= A4_TOL;
          if (!hoch && !quer) nichtA4.push([k + 1, b, h]);
        });
        bef.push(!nichtA4.length ? befund('a4', true, 'Alle ' + nPdf + ' Seiten sind A4 (hoch oder quer, ±' + A4_TOL + ' mm).') :
          befund('a4', false, nichtA4.length + ' Seiten nicht A4, z. B. Seite ' + nichtA4[0][0] + ': ' + nichtA4[0][1].toFixed(1) + ' × ' + nichtA4[0][2].toFixed(1) + ' mm.', nichtA4.map(function (s) { return s[0]; })));
        // keine_type3 (pruefe_keine_type3)
        var t3 = typ3(L, ct, doc);
        bef.push(!t3.seiten.length ? befund('keine_type3', true, 'Keine Type-3-Schrift im PDF.') :
          befund('keine_type3', false, 'Type-3-Schrift im PDF auf Seite ' + liste(t3.seiten) + '; Name: ' + liste(t3.namen) + '.', t3.seiten));
        // links (pruefe_links, _links): interne Verweise müssen auf eine echte Seite zeigen
        var ids = seitenZiele(L, ct, doc), intern = 0, ohne = [];
        doc.getPages().forEach(function (pg, k) {
          var an = pg.node.Annots();
          for (var i = 0; an && i < an.size(); i++) {
            var a = ct.lookup(an.get(i));
            if (!(a instanceof L.PDFDict) || sub(a) !== '/Link') continue;
            var akt = a.has(N('A')) ? ct.lookup(a.get(N('A'))) : null, s = akt instanceof L.PDFDict && akt.has(N('S')) ? ct.lookup(akt.get(N('S'))).toString() : '';
            if (s === '/URI' || s === '/GoToR' || s === '/Launch') continue;
            var ziel;
            if (a.has(N('Dest'))) ziel = ct.lookup(a.get(N('Dest')));
            else if (s === '/GoTo') ziel = ct.lookup(akt.get(N('D')));
            else { intern++; ohne.push([k + 1, 'ohne Ziel']); continue; }
            intern++;
            if (zielSeite(L, ct, doc, ids, ziel) === null) ohne.push([k + 1, 'zeigt auf keine Seite']);
          }
        });
        bef.push(!ohne.length ? befund('links', true, intern + ' interne Verweise, alle mit Ziel.') :
          befund('links', false, ohne.length + ' von ' + intern + ' internen Verweisen ohne Ziel (Seite ' + liste(ohne.map(function (o) { return o[0]; })) + '): ' + ohne[0][1] + '.', ohne.map(function (o) { return o[0]; })));

        return { ok: bef.every(function (b) { return b.bestanden; }), befunde: bef };
      });
    });
  };
})();
