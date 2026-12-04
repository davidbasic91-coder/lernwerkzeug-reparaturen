/* == 35p-b-fluss-maus.js: Textfluss/Kette, Maus-Gesten im Rahmen, Autokorrektur im Modus «Original bearbeiten» (nacht-par-b, Agent B) ==
   Befehle über LW.hoBand.def(id, aktiv, tun, mehr):
     fluss.verbinden, fluss.einschalten, fluss.ausschalten, fluss.umschalten, kette.verknuepfen, kette.trennen, kette.zeigen,
     maus:groesse, maus:drehen, maus:gummiband, maus:fuehrungslinien, bild.zuschneiden, sprache.autokorrektur, sprache.autokorrektur-schalten, objekt.einrasten.

   Textfluss als UMBAU (HTML kennt keine verketteten Rahmen):
   · Die Verbindung steht in der Datei: data-lw-kette="<kette>:<nr>" an jedem Rahmen (Element). «haupt» = die Seiten (section.page/div.page) als Textstrom.
   · Das Werkzeug verteilt den Text beim Bearbeiten (Ende einer Texteingabe, jede andere Änderung der Quelle) auf die Rahmen der Kette:
     ganze Blöcke (direkte Element-Kinder, wie 10d Stufe 1), der Rahmen misst im Rahmen-Dokument (pb-flussmiss -> pb-flussmass), das Werkzeug
     schreibt die Aufteilung fest in die HTML (PB.rein.verteile). Der Fluss-Schritt hängt am Schritt, der ihn ausgelöst hat (ein Rückgängig).
   · Grenze: Ausserhalb des Werkzeugs fliesst nichts nach. Die Datei zeigt im Browser genau die zuletzt geschriebene Aufteilung.
   · Lernpfad-Seiten (Bauart A, .faden2): dort verteilt schon der Umbruch (35g) die Blöcke über die Seiten; «haupt» schreibt nur die Verbindung.

   Maus (im Rahmen, Funktion pbRahmen in LW.hoBruecke.zusatz; Haken in 35c, markiert «nacht-par-b»):
   · Griffe am gewählten Element: 8 Grössengriffe (Ecke bei Bildern: Verhältnis bleibt, Umschalt: frei), Drehgriff (Umschalt: 15°-Schritte).
     Loslassen = ein Schritt: width/height (bzw. rotate) im style-Attribut (pb-groesse, pb-gedreht).
   · Gummiband: Ziehen auf leerer Fläche (html, body, Seite ohne Kind unter der Maus) wählt alle Elemente ganz im Band (wahl + dazu).
   · Führungslinien beim Ziehen (Frei verschieben) und bei der Grösse: Kanten und Mitten der anderen Elemente, Seite, gleicher Abstand,
     gleiche Breite/Höhe. Alt/Strg/⌘ = frei. Ein/aus: objekt.einrasten (gleicher Schalter wie im Werkzeug, LW.objekte.einrasten).
   · Zuschneiden: bild.zuschneiden zeigt das ganze Bild mit Rahmen und 8 Griffen; Enter oder Doppelklick übernimmt, Esc bricht ab.
     Geschrieben wird object-view-box: inset(…) wie bei bild.zuschneiden-prozent (35o R.zuschneiden).
   Autokorrektur: beim Leerzeichen während des Tippens im Original (Liste und Schalter des Werkzeugs, 88-sprache/17f). Der Ersatz läuft als
     Eingabe im Rahmen (execCommand insertText), kommt also als normaler Text-Schritt in die Quelle. */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var PB = LW.hoPB = {};
  var R = PB.rein = {};
  function Q() { return LW.hoQuelle; }

  /* =====================================================================================
     Teil 1: reine Logik (kein DOM). Getestet in material-bau/werkzeug/test-ho-p-b.js
     ===================================================================================== */
  var KET = /^([A-Za-z0-9_-]{1,40}):([1-9]\d{0,3})$/;
  R.ATTR = 'data-lw-kette';
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function fehl(f, mehr) { var o = { fehler: f }; if (mehr) Object.keys(mehr).forEach(function (k) { o[k] = mehr[k]; }); return o; }
  function istFehler(x) { return !!x && typeof x === 'object' && !!x.fehler; }
  R.istFehler = istFehler;
  function ende(a, q) { var n = knoten(a, q); return ort(n).startOffset + Q().ausschnitt(a, q).length; }
  function mitSrc(a, src) { return { src: src, doc: a.doc, el: a.el, zeilenende: a.zeilenende }; }
  function klassen(n) { return String(attr(n, 'class') || '').split(/\s+/).filter(Boolean); }
  R.istSeite = function (a, q) { var n = knoten(a, q); return !!n && (n.tagName === 'section' || n.tagName === 'div') && klassen(n).indexOf('page') >= 0; };
  R.seiten = function (a) { var l = []; a.el.forEach(function (n, i) { if (R.istSeite(a, i + 1)) l.push(i + 1); }); return l; };

  /* Ketten der Datei: { name: [q, …] } nach Nummer */
  R.ketten = function (a) {
    var k = {};
    a.el.forEach(function (n, i) { var v = attr(n, R.ATTR), m = v && KET.exec(String(v).trim()); if (m) (k[m[1]] = k[m[1]] || []).push({ q: i + 1, nr: +m[2] }); });
    Object.keys(k).forEach(function (nm) { k[nm] = k[nm].sort(function (x, y) { return x.nr - y.nr || x.q - y.q; }).map(function (x) { return x.q; }); });
    return k;
  };
  R.ketteVon = function (a, q) { var k = R.ketten(a), n; for (n in k) if (k[n].indexOf(q) >= 0) return n; return null; };

  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1, param: 1 };
  /* Nr. 66: Listen (ul/ol) dürfen Rahmen sein, ihre Punkte fliessen (ol zählt im Folgerahmen weiter, start). Bild, Video, Formularfeld, Tabelle:
     wie in Word kein Textrahmen (in Word steht die Tabelle IM Textfeld; hier: den Kasten um die Tabelle verketten). */
  var NIE = { html: 1, head: 1, body: 1, script: 1, style: 1, template: 1, title: 1, table: 1, thead: 1, tbody: 1, tr: 1, svg: 1, select: 1, textarea: 1, iframe: 1, video: 1, audio: 1, canvas: 1, picture: 1 };
  R.rahmenGrund = function (a, q) {   // true = darf Rahmen einer Kette sein
    var n = knoten(a, q);
    if (!n) return 'wahl';
    if (VOID[n.tagName] || NIE[n.tagName]) return 'art';
    return true;
  };
  /* Fluss-Einheiten eines Rahmens: zusammenhängende Folge direkter Element-Kinder. Bei Seiten («haupt») ohne Kopf, feste Teile und Schluss
     (Rollen wie im Umbruch 35g). anker = Element, vor dem neue Einheiten stehen (0 = am Ende). sep = Leerraum zwischen zwei Einheiten.
     Nr. 66: Kommentare vor einem Block gehören zu ihm und wandern mit (anf = Beginn samt Kommentaren). fest = Kennungen, die nicht fliessen
     (in der Ansicht absolut/fixed gesetzt, wie in Word Objekte mit fester Position): sie bleiben in ihrem Rahmen, units ohne sie.
     Text ohne eigenes Element: Fehler 'text' mit den Stellen (R.textBloecke umhüllt sie, dann fliesst er). */
  R.einheiten = function (a, q, haupt, fest) {
    var n = knoten(a, q); if (!n) return fehl('wahl');
    var els = [], text = false, kom = [];
    (n.childNodes || []).forEach(function (k, i) {
      if (k.nodeName === '#text') { if (/[^\t\n\f\r ]/.test(k.value)) text = true; }
      else if (k.nodeName === '#comment') kom.push(els.length);
      else if (k.tagName && k.lwQ && a.el[k.lwQ - 1] === k) els.push(k);
    });
    if (text) return fehl('text', { q: q });
    var U = LW.hoUmbruch;
    var rollen = haupt && U && U.rollen ? U.rollen(els.map(function (e) { return { tag: e.tagName, klassen: klassen(e) }; })) : els.map(function () { return 'fluss'; });
    els.forEach(function (e, i) { if (/^(script|style|template|link|meta)$/.test(e.tagName)) rollen[i] = 'fest'; });
    var i0 = rollen.indexOf('fluss'), i1 = i0;
    if (i0 >= 0) while (i1 + 1 < els.length && rollen[i1 + 1] === 'fluss') i1++;
    var lauf = i0 >= 0 ? els.slice(i0, i1 + 1).map(function (e) { return e.lwQ; }) : [], anker = 0;
    if (i0 >= 0) anker = i1 + 1 < els.length ? els[i1 + 1].lwQ : 0;
    else { var lk = -1; rollen.forEach(function (r, i) { if (r === 'kopf') lk = i; }); for (var j = lk + 1; j < els.length; j++) if (rollen[j] === 'schluss' || rollen[j] === 'fest') { anker = els[j].lwQ; break; } }
    /* Beginn jedes Blocks samt den Kommentaren direkt davor (nur Leerraum dazwischen) */
    var anf = {};
    lauf.forEach(function (uq) {
      var e = knoten(a, uq), s0 = ort(e).startOffset, kinder = n.childNodes, ix = kinder.indexOf(e);
      for (var b = ix - 1; b >= 0; b--) {
        var k = kinder[b];
        if (k.nodeName === '#comment') { s0 = ort(k).startOffset; continue; }
        if (k.nodeName === '#text' && !/[^\t\n\f\r ]/.test(k.value)) continue;
        break;
      }
      anf[uq] = s0;
    });
    var festIn = lauf.filter(function (x) { return fest && fest.indexOf(x) >= 0; }), units = lauf.filter(function (x) { return festIn.indexOf(x) < 0; });
    var sep = '\n';
    if (lauf.length > 1) sep = a.src.slice(ende(a, lauf[0]), anf[lauf[1]]);
    if (/[^\t\n\f\r ]/.test(sep)) return fehl('kommentar', { q: q });
    var r = { q: q, units: units, anker: anker, sep: sep || '', anf: units.map(function (x) { return anf[x]; }) };
    if (festIn.length) { r.fest = festIn; r.lauf = lauf; r.laufAnf = anf[lauf[0]]; r.laufEnde = ende(a, lauf[lauf.length - 1]); r.festAnf = festIn.map(function (x) { return anf[x]; }); }
    if (n.tagName === 'ol') r.ol = true;
    return r;
  };
  /* Nr. 66: Text ohne eigenes Element im Rahmen q: jede zusammenhängende Folge aus Text und Inline-Elementen (wie die anonymen Blöcke, die
     der Browser dafür ohnehin bildet) kommt in ein <div>; so sieht die Seite gleich aus und der Fluss verteilt ganze Blöcke. Neue Quelle. */
  var BLOCK = /^(address|article|aside|blockquote|details|dialog|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|hr|li|main|menu|nav|ol|p|pre|section|summary|table|ul|script|style|template|link|meta|noscript|canvas|video|audio|iframe)$/;
  R.textBloecke = function (a, q) {
    var n = knoten(a, q); if (!n) return fehl('wahl');
    var laeufe = [], lauf = null;
    (n.childNodes || []).forEach(function (k) {
      var inline = k.nodeName === '#text' || k.nodeName === '#comment' || (k.tagName && !BLOCK.test(k.tagName));
      if (!inline || !ort(k)) { lauf = null; return; }
      if (!lauf) laeufe.push(lauf = []);
      lauf.push(k);
    });
    var stellen = [];
    laeufe.forEach(function (l) {
      if (!l.some(function (k) { return k.nodeName === '#text' && /[^\t\n\f\r ]/.test(k.value); })) return;
      while (l.length && (l[0].nodeName === '#comment' || (l[0].nodeName === '#text' && !/[^\t\n\f\r ]/.test(l[0].value)))) l.shift();
      while (l.length && (l[l.length - 1].nodeName === '#comment' || (l[l.length - 1].nodeName === '#text' && !/[^\t\n\f\r ]/.test(l[l.length - 1].value)))) l.pop();
      var s0 = ort(l[0]).startOffset, e0 = ort(l[l.length - 1]).endOffset, t = a.src.slice(s0, e0);
      var v = /^[\t\n\f\r ]*/.exec(t)[0].length, h = /[\t\n\f\r ]*$/.exec(t)[0].length;   // Leerraum aussen bleibt aussen
      stellen.push({ s: s0 + v, e: e0 - h });
    });
    if (!stellen.length) return a.src;
    var src = a.src;
    stellen.sort(function (x, y) { return y.s - x.s; }).forEach(function (x) { src = src.slice(0, x.s) + '<div>' + src.slice(x.s, x.e) + '</div>' + src.slice(x.e); });
    var b = Q().analysiere(src);
    if (b.el.length !== a.el.length + stellen.length) return fehl('aufbau');
    return src;
  };
  /* Plan für alle Ketten (oder nur die genannten): [{ name, haupt, rahmen: [{ q, units, anker, sep }] }] | { fehler } */
  R.plan = function (a, nur, fest) {
    var k = R.ketten(a), aus = [];
    for (var nm in k) {
      if (nur && nur.indexOf(nm) < 0) continue;
      if (k[nm].length < 2) continue;
      var rs = [];
      for (var i = 0; i < k[nm].length; i++) { var e = R.einheiten(a, k[nm][i], nm === 'haupt', fest); if (istFehler(e)) return e; rs.push(e); }
      aus.push({ name: nm, haupt: nm === 'haupt', rahmen: rs });
    }
    return aus;
  };
  R.anzahlen = function (kette) { return kette.rahmen.map(function (r) { return r.units.length; }); };
  /* Aufteilung festschreiben: anzahlen = [[n je Rahmen] je Kette]. Gibt neue Quelle zurück (gleich a.src, wenn nichts zu tun ist). */
  R.verteile = function (a, plan, anzahlen) {
    var ersatz = [];
    for (var c = 0; c < plan.length; c++) {
      var ket = plan[c], soll = anzahlen[c], alle = [], sep = '\n', anfVon = {};
      if (!soll || soll.length !== ket.rahmen.length) return fehl('anzahl');
      ket.rahmen.forEach(function (r) {
        r.units.forEach(function (uq, j) { anfVon[uq] = r.anf ? r.anf[j] : ort(knoten(a, uq)).startOffset; });
        alle = alle.concat(r.units); if (r.units.length > 1 && sep === '\n') sep = r.sep;
      });
      var summe = 0; soll.forEach(function (x) { summe += x; });
      if (summe !== alle.length || soll.some(function (x) { return !(x >= 0) || x !== Math.floor(x); })) return fehl('anzahl');
      var text = alle.map(function (q) { return a.src.slice(anfVon[q], ende(a, q)); }), pos = 0;
      for (var i = 0; i < ket.rahmen.length; i++) {
        var r = ket.rahmen[i], neu = text.slice(pos, pos + soll[i]), alt = alle.slice(pos, pos + soll[i]);
        pos += soll[i];
        if (alt.join(',') === r.units.join(',')) continue;
        if (r.fest) {   // Nr. 66: feste (absolute) Blöcke bleiben im Rahmen, vor den fliessenden (ihre Lage hängt nicht an der Reihenfolge)
          var ft = r.fest.map(function (x, j) { return a.src.slice(r.festAnf[j], ende(a, x)); });
          ersatz.push({ s: r.laufAnf, e: r.laufEnde, neu: ft.concat(neu).join(r.lauf.length > 1 ? r.sep : sep) });
        } else if (r.units.length) {
          ersatz.push({ s: anfVon[r.units[0]], e: ende(a, r.units[r.units.length - 1]), neu: neu.join(sep) });
        } else if (neu.length) {
          var n = knoten(a, r.q), L = ort(n);
          if (r.anker) { var at = ort(knoten(a, r.anker)).startOffset; ersatz.push({ s: at, e: at, neu: neu.join(sep) + sep }); }
          else {
            var s0 = L.startTag.endOffset, e0 = L.endTag ? L.endTag.startOffset : ende(a, r.q), innen = a.src.slice(s0, e0);
            if (!/[^\t\n\f\r ]/.test(innen)) ersatz.push({ s: s0, e: e0, neu: sep + neu.join(sep) + (innen.length ? innen.slice(innen.lastIndexOf('\n') >= 0 ? innen.lastIndexOf('\n') : innen.length) : sep) });
            else ersatz.push({ s: e0, e: e0, neu: sep + neu.join(sep) });
          }
        }
      }
    }
    var src = a.src, b = a;
    if (ersatz.length) {
      ersatz.sort(function (x, y) { return y.s - x.s || y.e - x.e; });
      for (var k = 0; k < ersatz.length; k++) {
        if (k && ersatz[k].e > ersatz[k - 1].s) return fehl('ort');
        src = src.slice(0, ersatz[k].s) + ersatz[k].neu + src.slice(ersatz[k].e);
      }
      b = Q().analysiere(src);
      if (b.el.length !== a.el.length) return fehl('aufbau');
    }
    return olWeiter(b, plan, anzahlen);
  };
  /* Nr. 66: nummerierte Liste über mehrere Rahmen zählt weiter wie in Word: start am Folgerahmen = start des ersten + Punkte davor */
  function olWeiter(b, plan, anzahlen) {
    var src = b.src, setzen = [];
    plan.forEach(function (ket, c) {
      if (!ket.rahmen.some(function (r) { return r.ol; })) return;
      var qs = R.ketten(b)[ket.name] || [], n0 = qs[0] && knoten(b, qs[0]);
      if (!n0 || n0.tagName !== 'ol' || qs.length !== ket.rahmen.length) return;
      var st = parseInt(attr(n0, 'start'), 10); if (!(st === st)) st = 1;
      var bisher = 0;
      for (var i = 1; i < qs.length; i++) {
        bisher += anzahlen[c][i - 1];
        var n = knoten(b, qs[i]); if (!n || n.tagName !== 'ol') continue;
        var soll = st + bisher, ist = attr(n, 'start');
        if (ist === null ? soll !== 1 : String(soll) !== String(ist).trim()) setzen.push({ q: qs[i], wert: soll === 1 && ist === null ? null : String(soll) });
      }
    });
    setzen.sort(function (x, y) { return y.q - x.q; }).forEach(function (x) { src = Q().setzeAttribut(mitSrc(b, src), x.q, 'start', x.wert); });
    return src;
  }
  /* Verknüpfen: qs[0] ist der Rahmen, an dessen Kette (an ihr Ende) die übrigen kommen. Neue Kette: k1, k2, … */
  R.verknuepfe = function (a, qs) {
    if (!qs || qs.length < 2) return fehl('zwei');
    var k = R.ketten(a), nm = R.ketteVon(a, qs[0]), src = a.src, i;
    for (i = 0; i < qs.length; i++) { var g = R.rahmenGrund(a, qs[i]); if (g !== true) return fehl(g); }
    for (i = 1; i < qs.length; i++) if (R.ketteVon(a, qs[i])) return fehl('schon');
    for (i = 0; i < qs.length; i++) for (var j = 0; j < qs.length; j++) if (i !== j && enthaelt(a, qs[i], qs[j])) return fehl('verschachtelt');
    var liste;
    if (nm) liste = k[nm].concat(qs.slice(1));
    else { var max = 0; Object.keys(k).forEach(function (x) { var m = /^k(\d+)$/.exec(x); if (m && +m[1] > max) max = +m[1]; }); nm = 'k' + (max + 1); liste = qs.slice(); }
    for (var x = 0; x < liste.length; x++) for (var y = 0; y < liste.length; y++) if (x !== y && enthaelt(a, liste[x], liste[y])) return fehl('verschachtelt');
    return { name: nm, src: setzeKette(a, nm, liste, src) };
  };
  function enthaelt(a, aussen, innen) { for (var n = knoten(a, innen).parentNode; n; n = n.parentNode) if (n === knoten(a, aussen)) return true; return false; }
  function setzeKette(a, nm, liste, src) {   // absteigend schreiben, frühere Stellen bleiben gültig
    var sortiert = liste.map(function (q, i) { return { q: q, nr: i + 1 }; }).sort(function (x, y) { return ort(knoten(a, y.q)).startOffset - ort(knoten(a, x.q)).startOffset; });
    sortiert.forEach(function (x) { if (attr(knoten(a, x.q), R.ATTR) !== nm + ':' + x.nr) src = Q().setzeAttribut(mitSrc(a, src), x.q, R.ATTR, nm + ':' + x.nr); });
    return src;
  }
  R.setzeKette = function (a, nm, liste) { return setzeKette(a, nm, liste, a.src); };
  /* Trennen nach Rahmen q (wie 06b entkettenNach): die Rahmen danach verlassen die Kette, ihr Text kommt an das Ende des neuen letzten Rahmens
     (bleibt dort Übersatz, bis die Kette wieder fliesst). Ist q der letzte Rahmen, wird vor ihm getrennt. Eine Kette mit einem Rahmen löst sich auf. */
  R.trenne = function (a, q) {
    var nm = R.ketteVon(a, q); if (!nm) return fehl('keine-kette');
    var liste = R.ketten(a)[nm], i = liste.indexOf(q);
    if (liste.length < 2) return fehl('keine-kette');
    var bis = i < liste.length - 1 ? i : i - 1, bleibt = liste.slice(0, bis + 1), weg = liste.slice(bis + 1);
    var plan = R.plan(a, [nm]); if (istFehler(plan)) return plan;
    var p = plan[0], soll = p.rahmen.map(function (r, j) { return j < bis ? r.units.length : 0; }), rest = 0;
    p.rahmen.forEach(function (r, j) { if (j >= bis) rest += r.units.length; });
    soll[bis] = rest;
    var src = R.verteile(a, plan, [soll]); if (istFehler(src)) return src;
    var b = Q().analysiere(src), lb = R.ketten(b)[nm];   // Kennungen nach dem Verschieben neu (Blöcke haben gewandert)
    weg = lb.slice(bis + 1); bleibt = lb.slice(0, bis + 1);
    weg.concat(bleibt.length < 2 ? bleibt : []).sort(function (x, y) { return ort(knoten(b, y)).startOffset - ort(knoten(b, x)).startOffset; })
      .forEach(function (x) { src = Q().setzeAttribut(mitSrc(b, src), x, R.ATTR, null); });
    return { name: nm, src: src, bleibt: bleibt.length >= 2 ? bleibt : [], weg: weg };
  };
  /* Textfluss der Seiten («haupt») ein / aus */
  R.hauptEin = function (a) {
    var s = R.seiten(a); if (s.length < 2) return fehl('seiten');
    var k = R.ketten(a);
    for (var i = 0; i < s.length; i++) { var nm = R.ketteVon(a, s[i]); if (nm && nm !== 'haupt') return fehl('schon'); }
    if (k.haupt && k.haupt.join(',') === s.join(',')) return a.src;
    var src = a.src;   // alte haupt-Marken (andere Seiten) weg, dann neu
    (k.haupt || []).filter(function (q) { return s.indexOf(q) < 0; }).sort(function (x, y) { return y - x; }).forEach(function (q) { src = Q().setzeAttribut(mitSrc(a, src), q, R.ATTR, null); });
    var b = Q().analysiere(src);
    return setzeKette(b, 'haupt', s, src);
  };
  R.hauptAus = function (a) {
    var k = R.ketten(a); if (!k.haupt) return fehl('aus');
    var src = a.src;
    k.haupt.slice().sort(function (x, y) { return ort(knoten(a, y)).startOffset - ort(knoten(a, x)).startOffset; }).forEach(function (q) { src = Q().setzeAttribut(mitSrc(a, src), q, R.ATTR, null); });
    return src;
  };
  /* Autokorrektur (gleiche Regeln wie 88-sprache SP.korrigiere), rein, für den Rahmen als Quelltext mitgegeben */
  function korrigiere(token, davorText, LISTE) {
    if (/:\/\/|@/.test(token) || /^[("«„“”]*www\./i.test(token) || /[\p{L}\p{N}]\.[\p{L}\p{N}]/u.test(token) || /--\p{L}/u.test(token)) return token;
    var t = token, i;
    var q = /^["„“”]([^"„“”]+)["“”]([.,;:!?)]*)$/.exec(t);
    if (q) t = '«' + q[1] + '»' + q[2];
    else {
      var o = /^([(\[]*)["„“”](?=[\p{L}\p{N}])/u.exec(t);
      if (o) t = o[1] + '«' + t.slice(o[0].length);
      var c = /(?<=[\p{L}.!?…])["“”]([.,;:!?)\]]*)$/u.exec(t);
      if (c) { var bisher = String(davorText || '') + t.slice(0, c.index); if (bisher.lastIndexOf('«') > bisher.lastIndexOf('»')) t = t.slice(0, c.index) + '»' + c[1]; }
    }
    var m = /^([(«"]*)(.*?)([.,;:!?)»"]*)$/u.exec(t), lead = m[1], body = m[2], trail = m[3];
    if (body === '' && trail) { body = trail; trail = ''; }
    function gross1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    for (i = 0; i < LISTE.length; i++) {
      var e = LISTE[i];
      if (!e.ganzes_wort) continue;
      if (e.nicht_am_anfang && !(davorText || '').trim().length) continue;
      if (body === e.von) { t = lead + e.nach + trail; break; }
      if (/^[a-zäöü]/.test(e.von) && body === gross1(e.von)) { t = lead + gross1(e.nach) + trail; break; }
    }
    for (i = 0; i < LISTE.length; i++) { var e2 = LISTE[i]; if (!e2.ganzes_wort && t.indexOf(e2.von) >= 0) t = t.split(e2.von).join(e2.nach); }
    return t;
  }
  R.korrigiere = korrigiere;

  /* =====================================================================================
     Teil 2: im Rahmen (läuft im Dokument der Datei, Quelltext über LW.hoBruecke.zusatz). Keine Bezüge nach aussen.
     ===================================================================================== */
  function pbRahmen(api) {
    'use strict';
    var W = api.W, D = api.D, hk = api.hk, ATTR = api.K.attr, FARBE = '#e0218a';
    var st = { griffe: true, einrasten: true, auto: false, liste: [], ketten: [], zeigen: false };
    var korr = KORRIGIERE_PLATZ;
    function px(v) { return parseFloat(v) || 0; }
    function rect(n) { var r = n.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }
    function ebene(z) {   // Hülle für Griffe und Linien: gehört nicht zur Datei, liegt am Ende von <html>
      var e = D.createElement('div'); e.setAttribute('aria-hidden', 'true'); e.setAttribute('data-lw-pb', z);
      e.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;z-index:2147483647;pointer-events:none';
      D.documentElement.appendChild(e); return e;
    }
    function teil(eltern, css) { var e = D.createElement('div'); e.setAttribute('data-lw-pb', 't'); e.style.cssText = 'position:absolute;box-sizing:border-box;margin:0;padding:0;' + css; eltern.appendChild(e); return e; }
    function leeren(e) { while (e && e.firstChild) e.removeChild(e.firstChild); }
    function unsere(t) { for (var n = t; n && n.nodeType === 1; n = n.parentNode) if (n.getAttribute && n.getAttribute('data-lw-pb') !== null) return true; return false; }
    var schluck = 0;
    hk.klick = function (e) { var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode; if (unsere(t) || (schluck && Date.now() - schluck < 400)) { schluck = 0; e.preventDefault(); e.stopPropagation(); return true; } return false; };
    function inhalt(n) {   // Grösse wie width/height im style (box-sizing beachten)
      var r = n.getBoundingClientRect(), cs = W.getComputedStyle(n), box = cs.boxSizing !== 'border-box' && !(n instanceof W.SVGElement);
      return { b: Math.round(r.width - (box ? px(cs.paddingLeft) + px(cs.paddingRight) + px(cs.borderLeftWidth) + px(cs.borderRightWidth) : 0)),
        h: Math.round(r.height - (box ? px(cs.paddingTop) + px(cs.paddingBottom) + px(cs.borderTopWidth) + px(cs.borderBottomWidth) : 0)) };
    }

    /* ---------- Führungslinien und Einrasten ---------- */
    var linien = null, ziele = null;
    function zielListe(n) {   // Kanten und Mitten anderer sichtbarer Elemente und der Seite
      var xs = [], ys = [], boxen = [], l = api.qsa('[' + ATTR + ']'), vh = W.innerHeight, seite = n.closest ? n.closest('section.page, div.page') : null;
      for (var i = 0; i < l.length && boxen.length < 600; i++) {
        var e = l[i]; if (e === n || e.contains(n) || n.contains(e) || /^(html|head|body|script|style|br)$/.test(api.name(e))) continue;
        var r = rect(e); if (r.w < 1 || r.h < 1 || r.b < -vh || r.t > 2 * vh) continue;
        boxen.push(r); xs.push(r.l, (r.l + r.r) / 2, r.r); ys.push(r.t, (r.t + r.b) / 2, r.b);
      }
      var s = seite ? rect(seite) : { l: 0, t: -W.pageYOffset, r: D.documentElement.clientWidth, b: D.documentElement.scrollHeight - W.pageYOffset };
      if (seite) { var cs = W.getComputedStyle(seite); xs.push(s.l + px(cs.paddingLeft), s.r - px(cs.paddingRight)); ys.push(s.t + px(cs.paddingTop), s.b - px(cs.paddingBottom)); }
      xs.push(s.l, (s.l + s.r) / 2, s.r); ys.push(s.t, (s.t + s.b) / 2, s.b);
      return { xs: xs, ys: ys, boxen: boxen };
    }
    function naechste(werte, ziel, max) { var best = null; for (var i = 0; i < ziel.length; i++) for (var j = 0; j < werte.length; j++) { var d = ziel[i] - werte[j]; if (Math.abs(d) <= max && (!best || Math.abs(d) < Math.abs(best.d))) best = { d: d, at: ziel[i] }; } return best; }
    function zeigeLinien(l) {
      if (!linien) linien = ebene('linien');
      leeren(linien);
      var ox = W.pageXOffset, oy = W.pageYOffset;
      l.forEach(function (x) {
        if (x.x !== undefined) teil(linien, 'left:' + (x.x + ox) + 'px;top:' + (x.a + oy) + 'px;width:0;height:' + Math.max(1, x.b - x.a) + 'px;border-left:1px solid ' + FARBE);
        else if (x.y !== undefined) teil(linien, 'left:' + (x.a + ox) + 'px;top:' + (x.y + oy) + 'px;height:0;width:' + Math.max(1, x.b - x.a) + 'px;border-top:1px solid ' + FARBE);
        if (x.text) { var t = teil(linien, 'left:' + (x.tx + ox) + 'px;top:' + (x.ty + oy) + 'px;font:11px/1.3 system-ui,sans-serif;color:#fff;background:' + FARBE + ';padding:1px 4px;border-radius:3px;white-space:nowrap'); t.textContent = x.text; }
      });
    }
    function linienWeg() { if (linien) leeren(linien); }
    /* r = Rechteck nach der Bewegung; gibt Verschiebung {dx, dy} zum Einrasten und Linien */
    function rasten(r, z, kanten) {
      var aus = { dx: 0, dy: 0, l: [] }, M = 5;
      var kx = kanten.x ? kanten.x(r) : [r.l, (r.l + r.r) / 2, r.r], ky = kanten.y ? kanten.y(r) : [r.t, (r.t + r.b) / 2, r.b];
      var bx = naechste(kx, z.xs, M), by = naechste(ky, z.ys, M);
      if (bx) aus.dx = bx.d; if (by) aus.dy = by.d;
      if (!bx && kanten.abstand) {   // gleicher Abstand links und rechts
        var Lr = -1e9, Rl = 1e9; z.boxen.forEach(function (b) { if (b.b > r.t && b.t < r.b) { if (b.r <= r.l + 1 && b.r > Lr) Lr = b.r; if (b.l >= r.r - 1 && b.l < Rl) Rl = b.l; } });
        if (Lr > -1e9 && Rl < 1e9) { var x = ((Rl - r.r) - (r.l - Lr)) / 2; if (Math.abs(x) <= M) { aus.dx = x; aus.gx = { Lr: Lr, Rl: Rl }; } }
      }
      if (!by && kanten.abstand) {
        var Tb = -1e9, Bt = 1e9; z.boxen.forEach(function (b) { if (b.r > r.l && b.l < r.r) { if (b.b <= r.t + 1 && b.b > Tb) Tb = b.b; if (b.t >= r.b - 1 && b.t < Bt) Bt = b.t; } });
        if (Tb > -1e9 && Bt < 1e9) { var y = ((Bt - r.b) - (r.t - Tb)) / 2; if (Math.abs(y) <= M) { aus.dy = y; aus.gy = { Tb: Tb, Bt: Bt }; } }
      }
      var n = { l: r.l + aus.dx, r: r.r + aus.dx, t: r.t + aus.dy, b: r.b + aus.dy };
      if (bx) aus.l.push({ x: bx.at, a: Math.min(n.t, by ? by.at : n.t) - 20, b: Math.max(n.b, by ? by.at : n.b) + 20 });
      if (by) aus.l.push({ y: by.at, a: Math.min(n.l, bx ? bx.at : n.l) - 20, b: Math.max(n.r, bx ? bx.at : n.r) + 20 });
      if (aus.gx) { var m1 = (n.t + n.b) / 2, g = Math.round(n.l - aus.gx.Lr); aus.l.push({ y: m1, a: aus.gx.Lr, b: n.l, text: g + ' px', tx: aus.gx.Lr, ty: m1 + 3 }, { y: m1, a: n.r, b: aus.gx.Rl, text: g + ' px', tx: n.r, ty: m1 + 3 }); }
      if (aus.gy) { var m2 = (n.l + n.r) / 2, h = Math.round(n.t - aus.gy.Tb); aus.l.push({ x: m2, a: aus.gy.Tb, b: n.t, text: h + ' px', tx: m2 + 3, ty: aus.gy.Tb }, { x: m2, a: n.b, b: aus.gy.Bt, text: h + ' px', tx: m2 + 3, ty: n.b }); }
      return aus;
    }
    function frei(e) { return !!(e && (e.altKey || e.ctrlKey || e.metaKey)); }
    hk.zugStart = function (z) { linienWeg(); if (st.einrasten) { z.pbR = rect(z.n); z.pbZ = zielListe(z.n); } };
    hk.zug = function (z, e) {
      if (!st.einrasten || !z.pbR || frei(e)) { linienWeg(); return; }
      var r0 = z.pbR, r = { l: r0.l + z.dx, r: r0.r + z.dx, t: r0.t + z.dy, b: r0.b + z.dy };
      var a = rasten(r, z.pbZ, { abstand: true });
      z.dx = Math.round(z.dx + a.dx); z.dy = Math.round(z.dy + a.dy); zeigeLinien(a.l);
    };
    hk.zugEnde = function () { linienWeg(); };

    /* ---------- Griffe: Grösse und Drehen ---------- */
    var griffe = null, geste = null, RICHT = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'], CURSOR = { nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw', n: 'ns', s: 'ns', e: 'ew', w: 'ew' };
    function griffeWeg() { if (griffe) griffe.style.display = 'none'; }
    function griffFaehig(n) {
      if (!n || n.nodeType !== 1 || !D.documentElement.contains(n) || /^(html|head|body|br|script|style)$/.test(api.name(n))) return false;
      if (n.namespaceURI === 'http://www.w3.org/2000/svg' && api.name(n) !== 'svg') return false;   // nacht-svg: Teile einer SVG-Grafik (<text> u. a.) haben keine Ziehgriffe; die Griffe lägen über winzigen Texten und finge den Doppelklick ab
      var cs = W.getComputedStyle(n); return cs.display !== 'inline' && cs.display !== 'none' && cs.display !== 'contents';
    }
    function zeigeGriffe(n) {
      if (!st.griffe || zuschnitt || api.bearb() || !griffFaehig(n)) { griffeWeg(); return; }
      if (!griffe) {
        griffe = ebene('griffe');
        RICHT.forEach(function (d) { var g = teil(griffe, 'width:9px;height:9px;background:#fff;border:1.5px solid ' + FARBE + ';pointer-events:auto;cursor:' + CURSOR[d] + '-resize'); g.setAttribute('data-lw-pb', 'g-' + d); });
        var dr = teil(griffe, 'width:12px;height:12px;border-radius:50%;background:#fff;border:1.5px solid ' + FARBE + ';pointer-events:auto;cursor:grab'); dr.setAttribute('data-lw-pb', 'g-drehen');
        teil(griffe, 'width:0;height:14px;border-left:1px solid ' + FARBE).setAttribute('data-lw-pb', 'g-stiel');
      }
      if (griffe.parentNode !== D.documentElement) D.documentElement.appendChild(griffe);
      var r = rect(n), ox = W.pageXOffset, oy = W.pageYOffset, cx = (r.l + r.r) / 2, cy = (r.t + r.b) / 2;
      var lage = { nw: [r.l, r.t], n: [cx, r.t], ne: [r.r, r.t], e: [r.r, cy], se: [r.r, r.b], s: [cx, r.b], sw: [r.l, r.b], w: [r.l, cy] };
      for (var k = griffe.firstChild; k; k = k.nextSibling) {
        var w = k.getAttribute('data-lw-pb').slice(2);
        if (lage[w]) { k.style.left = (lage[w][0] + ox - 5) + 'px'; k.style.top = (lage[w][1] + oy - 5) + 'px'; }
        else if (w === 'drehen') { k.style.left = (cx + ox - 6) + 'px'; k.style.top = (r.t + oy - 28) + 'px'; }
        else if (w === 'stiel') { k.style.left = (cx + ox) + 'px'; k.style.top = (r.t + oy - 16) + 'px'; }
      }
      griffe.style.display = 'block';
    }
    hk.marke = function (n) { if (!geste) zeigeGriffe(api.bearb() ? null : n); };
    var schild = null;
    function zeigeSchild(text, x, y) { if (!schild) schild = ebene('schild'); leeren(schild); var t = teil(schild, 'left:' + (x + W.pageXOffset + 12) + 'px;top:' + (y + W.pageYOffset + 12) + 'px;font:11px/1.3 system-ui,sans-serif;color:#fff;background:#333;padding:2px 6px;border-radius:3px;white-space:nowrap'); t.textContent = text; }
    function schildWeg() { if (schild) leeren(schild); }
    function drehungVon(n) { var v = String(W.getComputedStyle(n).rotate || 'none'), m = /(-?[\d.]+)deg/.exec(v); return m ? parseFloat(m[1]) : 0; }
    D.addEventListener('mousedown', function (e) {
      if (!e.isTrusted || e.button !== 0) return;
      var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
      var art = t && t.getAttribute && t.getAttribute('data-lw-pb'), n = api.wahl();
      if (zuschnitt) { zuschnittStart(e, t); return; }
      if (!art || art.indexOf('g-') !== 0 || !n || api.bearb()) { gummiStart(e, t); return; }
      e.preventDefault(); e.stopPropagation();
      var r = rect(n), g = inhalt(n);
      geste = { art: art === 'g-drehen' ? 'drehen' : 'groesse', d: art.slice(2), n: n, x: e.clientX, y: e.clientY, r: r, b0: g.b, h0: g.h, b: g.b, h: g.h, dx: 0, dy: 0,
        alt: { width: n.style.width, height: n.style.height, rotate: n.style.rotate, translate: n.style.translate }, bild: /^(img|svg|video|canvas)$/.test(api.name(n)),
        c: { x: (r.l + r.r) / 2, y: (r.t + r.b) / 2 }, grad0: drehungVon(n), z: st.einrasten ? zielListe(n) : null };
      geste.w0 = Math.atan2(e.clientY - geste.c.y, e.clientX - geste.c.x) * 180 / Math.PI;
    }, true);
    D.addEventListener('mousemove', function (e) {
      if (zuschnitt && zuschnitt.zug) { zuschnittZug(e); return; }
      if (gummi) { gummiZug(e); return; }
      if (!geste) return;
      e.preventDefault();
      var G = geste, ddx = e.clientX - G.x, ddy = e.clientY - G.y, d = G.d;
      if (G.art === 'drehen') {
        var w = Math.atan2(e.clientY - G.c.y, e.clientX - G.c.x) * 180 / Math.PI, g = G.grad0 + (w - G.w0);
        if (e.shiftKey) g = Math.round(g / 15) * 15; else g = Math.round(g * 10) / 10;
        g = ((g % 360) + 360) % 360; G.grad = g;
        G.n.style.rotate = g + 'deg'; zeigeSchild(Math.round(g * 10) / 10 + '°', e.clientX, e.clientY); return;
      }
      var b = G.b0, h = G.h0, sx = /e/.test(d) ? 1 : /w/.test(d) ? -1 : 0, sy = /s/.test(d) ? 1 : /n/.test(d) ? -1 : 0;
      b = G.b0 + sx * ddx; h = G.h0 + sy * ddy;
      var ecke = sx && sy, halten = ecke && (G.bild ? !e.shiftKey : e.shiftKey);
      if (halten && G.b0 && G.h0) { var f = Math.max(b / G.b0, h / G.h0); b = G.b0 * f; h = G.h0 * f; }
      /* Einrasten: bewegte Kante an Kanten/Mitten der anderen, gleiche Breite/Höhe */
      var texte = [];
      if (G.z && !frei(e)) {
        var r = G.r, nr = { l: sx < 0 ? r.r - (r.w + b - G.b0) : r.l, r: sx > 0 ? r.l + (r.w + b - G.b0) : r.r, t: sy < 0 ? r.b - (r.h + h - G.h0) : r.t, b: sy > 0 ? r.t + (r.h + h - G.h0) : r.b };
        var kx = sx > 0 ? [nr.r] : sx < 0 ? [nr.l] : [], ky = sy > 0 ? [nr.b] : sy < 0 ? [nr.t] : [];
        var bx = kx.length ? naechste(kx, G.z.xs, 5) : null, by = ky.length ? naechste(ky, G.z.ys, 5) : null;
        if (!halten) {
          if (bx) { b += sx * bx.d; texte.push({ x: bx.at, a: Math.min(nr.t, nr.b) - 20, b: Math.max(nr.t, nr.b) + 20 }); }
          else if (sx) { var gb = null; G.z.boxen.forEach(function (o) { var dd = (o.r - o.l) - (nr.r - nr.l); if (Math.abs(dd) <= 4 && (!gb || Math.abs(dd) < Math.abs(gb))) gb = dd; }); if (gb !== null) { b += gb; texte.push({ y: nr.b + 8, a: nr.l, b: nr.l + r.w + b - G.b0, text: 'gleiche Breite', tx: nr.l, ty: nr.b + 10 }); } }
          if (by) { h += sy * by.d; texte.push({ y: by.at, a: Math.min(nr.l, nr.r) - 20, b: Math.max(nr.l, nr.r) + 20 }); }
          else if (sy) { var gh = null; G.z.boxen.forEach(function (o) { var dd = (o.b - o.t) - (nr.b - nr.t); if (Math.abs(dd) <= 4 && (!gh || Math.abs(dd) < Math.abs(gh))) gh = dd; }); if (gh !== null) { h += gh; texte.push({ x: nr.r + 8, a: nr.t, b: nr.t + r.h + h - G.h0, text: 'gleiche Höhe', tx: nr.r + 10, ty: nr.t }); } }
        }
      }
      b = Math.max(1, Math.round(b)); h = Math.max(1, Math.round(h));
      G.b = b; G.h = h; G.dx = sx < 0 ? G.b0 - b : 0; G.dy = sy < 0 ? G.h0 - h : 0;
      if (sx) G.n.style.width = b + 'px'; if (sy) G.n.style.height = h + 'px';
      G.n.style.translate = (G.dx || G.dy) ? G.dx + 'px ' + G.dy + 'px' : G.alt.translate;
      zeigeLinien(texte); zeigeSchild(b + ' × ' + h + ' px', e.clientX, e.clientY); zeigeGriffe(G.n);
    }, true);
    D.addEventListener('mouseup', function (e) {
      if (zuschnitt && zuschnitt.zug) { zuschnitt.zug = null; return; }
      if (gummi) { gummiEnde(e); return; }
      if (!geste) return;
      var G = geste; geste = null; e.preventDefault(); e.stopPropagation(); schluck = Date.now();
      Object.keys(G.alt).forEach(function (k) { G.n.style[k] = G.alt[k]; });
      linienWeg(); schildWeg(); zeigeGriffe(G.n);
      var q = api.qVon(G.n); if (!q) return;
      if (G.art === 'drehen') { if (G.grad !== undefined && G.grad !== G.grad0) api.sende({ art: 'pb-gedreht', q: q, grad: G.grad }); return; }
      var sx = /[ew]/.test(G.d), sy = /[ns]/.test(G.d);
      if ((sx && G.b !== G.b0) || (sy && G.h !== G.h0)) api.sende({ art: 'pb-groesse', q: q, b: sx ? G.b : 0, h: sy ? G.h : 0, dx: Math.round(G.dx), dy: Math.round(G.dy) });
    }, true);
    W.addEventListener('scroll', function () { if (!geste) zeigeGriffe(api.bearb() ? null : api.wahl()); if (zuschnitt) zuschnittZeigen(); zeigeKetten(); }, true);

    /* ---------- Gummiband ---------- */
    var gummi = null, band = null;
    function grund(c, t) { var a = c.getBoundingClientRect(), b = t.getBoundingClientRect(); return b.width * b.height > 0 && a.width * a.height >= 0.9 * b.width * b.height; }
    function leerBei(t, x, y) {
      if (!t || t.nodeType !== 1) return false;
      var nm = api.name(t);
      if (nm === 'html' || nm === 'body') return true;
      if (/^(svg|img|canvas)$/.test(nm) && t.parentElement && t.parentElement !== D.documentElement && grund(t, t.parentElement)) return leerBei(t.parentElement, x, y);   // Hintergrundbild der Seite zählt als Fläche
      if (/^(input|textarea|select|button|a|img|svg|video|canvas|iframe|label|summary)$/.test(nm) || api.inFeld(t)) return false;
      for (var k = t.firstChild; k; k = k.nextSibling) if (k.nodeType === 3 && /\S/.test(k.data)) return false;
      if (!t.firstElementChild) return false;
      for (var c = t.firstElementChild; c; c = c.nextElementSibling) { if (grund(c, t)) continue; var r = c.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return false; }
      return true;
    }
    function gummiStart(e, t) {
      if (api.bearb() || e.shiftKey && false) return;
      if (!leerBei(t, e.clientX, e.clientY)) return;
      gummi = { x: e.clientX, y: e.clientY, an: false };
      e.preventDefault();
    }
    function gummiZug(e) {
      var G = gummi, dx = e.clientX - G.x, dy = e.clientY - G.y;
      if (!G.an && Math.abs(dx) + Math.abs(dy) < 5) return;
      G.an = true; e.preventDefault();
      if (!band) band = ebene('band');
      leeren(band);
      var l = Math.min(G.x, e.clientX), t = Math.min(G.y, e.clientY);
      teil(band, 'left:' + (l + W.pageXOffset) + 'px;top:' + (t + W.pageYOffset) + 'px;width:' + Math.abs(dx) + 'px;height:' + Math.abs(dy) + 'px;border:1px dashed ' + FARBE + ';background:rgba(224,33,138,.08)');
    }
    function gummiEnde(e) {
      var G = gummi; gummi = null; if (band) leeren(band);
      if (!G.an) return;
      e.preventDefault(); e.stopPropagation(); schluck = Date.now();
      var l = Math.min(G.x, e.clientX), r = Math.max(G.x, e.clientX), t = Math.min(G.y, e.clientY), b = Math.max(G.y, e.clientY);
      var alle = api.qsa('[' + ATTR + ']'), drin = [];
      for (var i = 0; i < alle.length && drin.length < 400; i++) {
        var n = alle[i]; if (/^(html|head|body|script|style|br|meta|link|title)$/.test(api.name(n)) || n.ownerSVGElement) continue;   // Teile einer Grafik sind keine eigenen Objekte
        var q = n.getBoundingClientRect(); if (q.width < 1 && q.height < 1) continue;
        if (q.left >= l && q.right <= r && q.top >= t && q.bottom <= b) drin.push(n);
      }
      drin = drin.filter(function (n) { return !drin.some(function (m) { return m !== n && m.contains(n); }); });
      if (!drin.length) return;
      api.dazuWeg(); api.waehle(drin[0]);
      for (var j = 1; j < drin.length; j++) { api.dazuMarke(drin[j]); var m = api.info(drin[j]); m.dazu = true; api.sende(m); }
      api.sende({ art: 'pb-gummiband', anzahl: drin.length });
    }

    /* ---------- Zuschneiden mit der Maus (object-view-box: inset) ---------- */
    var zuschnitt = null, zEbene = null;
    function insetVon(n) { var m = /inset\(([^)]*)\)/.exec(String(W.getComputedStyle(n).objectViewBox || '')), t = m ? m[1].trim().split(/\s+/).map(parseFloat) : [0, 0, 0, 0]; while (t.length < 4) t.push(t.length === 3 ? t[1] : t[0] || 0); return t.map(function (x) { return isFinite(x) ? x : 0; }); }
    function zuschnittZeigen() {
      var Z = zuschnitt; if (!Z) return;
      if (!zEbene) zEbene = ebene('zuschnitt');
      if (zEbene.parentNode !== D.documentElement) D.documentElement.appendChild(zEbene);
      leeren(zEbene);
      var r = rect(Z.n), ox = W.pageXOffset, oy = W.pageYOffset, v = Z.v;
      var L = r.l + r.w * v[3] / 100, T = r.t + r.h * v[0] / 100, Rr = r.r - r.w * v[1] / 100, B = r.b - r.h * v[2] / 100;
      Z.box = { r: r, L: L, T: T, R: Rr, B: B };
      var dunkel = 'background:rgba(0,0,0,.45);pointer-events:none';
      teil(zEbene, 'left:' + (r.l + ox) + 'px;top:' + (r.t + oy) + 'px;width:' + r.w + 'px;height:' + (T - r.t) + 'px;' + dunkel);
      teil(zEbene, 'left:' + (r.l + ox) + 'px;top:' + (B + oy) + 'px;width:' + r.w + 'px;height:' + (r.b - B) + 'px;' + dunkel);
      teil(zEbene, 'left:' + (r.l + ox) + 'px;top:' + (T + oy) + 'px;width:' + (L - r.l) + 'px;height:' + (B - T) + 'px;' + dunkel);
      teil(zEbene, 'left:' + (Rr + ox) + 'px;top:' + (T + oy) + 'px;width:' + (r.r - Rr) + 'px;height:' + (B - T) + 'px;' + dunkel);
      var f = teil(zEbene, 'left:' + (L + ox) + 'px;top:' + (T + oy) + 'px;width:' + (Rr - L) + 'px;height:' + (B - T) + 'px;border:2px solid ' + FARBE + ';pointer-events:auto;cursor:move');
      f.setAttribute('data-lw-pb', 'z-mitte');
      var cx = (L + Rr) / 2, cy = (T + B) / 2, lage = { nw: [L, T], n: [cx, T], ne: [Rr, T], e: [Rr, cy], se: [Rr, B], s: [cx, B], sw: [L, B], w: [L, cy] };
      RICHT.forEach(function (d) { var g = teil(zEbene, 'left:' + (lage[d][0] + ox - 6) + 'px;top:' + (lage[d][1] + oy - 6) + 'px;width:12px;height:12px;background:' + FARBE + ';border:2px solid #fff;pointer-events:auto;cursor:' + CURSOR[d] + '-resize'); g.setAttribute('data-lw-pb', 'z-' + d); });
    }
    function zuschnittAn(q) {
      var n = api.alle(q)[0]; if (!n || api.name(n) !== 'img') return false;
      if (zuschnitt) zuschnittEnde(false);
      zuschnitt = { n: n, q: q, v0: insetVon(n), alt: n.style.objectViewBox || '', zug: null };
      zuschnitt.v = zuschnitt.v0.slice();
      n.style.objectViewBox = 'none'; griffeWeg(); zuschnittZeigen();
      return true;
    }
    function zuschnittEnde(uebernehmen) {
      var Z = zuschnitt; if (!Z) return; zuschnitt = null;
      Z.n.style.objectViewBox = Z.alt; if (zEbene) leeren(zEbene);
      var v = Z.v.map(function (x) { return Math.round(x * 10) / 10; });
      if (uebernehmen && v.join(' ') !== Z.v0.map(function (x) { return Math.round(x * 10) / 10; }).join(' ')) api.sende({ art: 'pb-zugeschnitten', q: Z.q, oben: v[0], rechts: v[1], unten: v[2], links: v[3] });
      else api.sende({ art: 'pb-zugeschnitten', q: Z.q, leer: true });
      zeigeGriffe(api.wahl());
    }
    function zuschnittStart(e, t) {
      var art = t && t.getAttribute && t.getAttribute('data-lw-pb');
      e.preventDefault(); e.stopPropagation();
      if (!art || art.indexOf('z-') !== 0) { schluck = Date.now(); zuschnittEnde(true); return; }   // Klick daneben: übernehmen
      zuschnitt.zug = { d: art.slice(2), x: e.clientX, y: e.clientY, v: zuschnitt.v.slice() };
    }
    function zuschnittZug(e) {
      var Z = zuschnitt, G = Z.zug, r = Z.box.r, d = G.d, px2 = (e.clientX - G.x) / r.w * 100, py = (e.clientY - G.y) / r.h * 100, v = G.v.slice(), MIN = 5;
      e.preventDefault();
      if (d === 'mitte') {
        var bx = Math.max(-v[3], Math.min(v[1], px2)), by = Math.max(-v[0], Math.min(v[2], py));
        v = [v[0] + by, v[1] - bx, v[2] - by, v[3] + bx];
      } else {
        if (/n/.test(d)) v[0] = Math.max(0, Math.min(100 - v[2] - MIN, v[0] + py));
        if (/s/.test(d)) v[2] = Math.max(0, Math.min(100 - v[0] - MIN, v[2] - py));
        if (/w/.test(d)) v[3] = Math.max(0, Math.min(100 - v[1] - MIN, v[3] + px2));
        if (/e/.test(d)) v[1] = Math.max(0, Math.min(100 - v[3] - MIN, v[1] - px2));
      }
      Z.v = v.map(function (x) { return Math.max(0, x); }); zuschnittZeigen();
      zeigeSchild('oben ' + Math.round(Z.v[0]) + ' %, rechts ' + Math.round(Z.v[1]) + ' %, unten ' + Math.round(Z.v[2]) + ' %, links ' + Math.round(Z.v[3]) + ' %', e.clientX, e.clientY);
    }
    D.addEventListener('dblclick', function (e) { if (zuschnitt) { e.preventDefault(); e.stopPropagation(); schildWeg(); zuschnittEnde(true); } }, true);
    D.addEventListener('keydown', function (e) {
      if (!zuschnitt || !e.isTrusted) return;
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); schildWeg(); zuschnittEnde(true); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); schildWeg(); zuschnitt.v = zuschnitt.v0.slice(); zuschnittEnde(false); }
    }, true);

    /* ---------- Autokorrektur beim Tippen ---------- */
    hk.taste = function (e, n) {
      if (!st.auto || e.key !== ' ' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return false;
      var sel = W.getSelection(); if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
      var r = sel.getRangeAt(0), k = r.startContainer, off = r.startOffset;
      if (!k || k.nodeType !== 3 || !n.contains(k)) return false;
      var vor = k.data.slice(0, off), mt = /\S+$/.exec(vor); if (!mt) return false;
      var token = mt[0], s = off - token.length, bis = D.createRange(); bis.selectNodeContents(n); bis.setEnd(k, s);
      var neu = korr(token, bis.toString(), st.liste);
      if (neu === token) return false;
      e.preventDefault(); e.stopPropagation();
      var x = D.createRange(); x.setStart(k, s); x.setEnd(k, off); sel.removeAllRanges(); sel.addRange(x);
      api.eingabe('insertText', neu + ' ');
      api.sende({ art: 'pb-auto', q: api.qVon(n) || 0, von: token.slice(0, 60), nach: neu.slice(0, 60) });
      return true;
    };

    /* ---------- Textfluss: messen ---------- */
    function knotenVon(q) { var l = api.alle(q); return l.length === 1 ? l[0] : null; }
    function hoehe(f) { return f.getBoundingClientRect().height; }
    function messeKette(k) {
      var fr = k.rahmen.map(function (r) { return knotenVon(r.q); });
      if (fr.some(function (x) { return !x; })) return { fehler: 'kopie' };
      var units = [], orte = [], fest = [];
      k.rahmen.forEach(function (r) { r.units.forEach(function (q) { var u = knotenVon(q); if (!u) { units.push(u); return; } var ps = W.getComputedStyle(u).position; if (ps === 'absolute' || ps === 'fixed') fest.push(q); else units.push(u); }); });
      if (units.some(function (x) { return !x; })) return { fehler: 'kopie' };
      /* Nr. 66: Blöcke mit fester Lage (absolute/fixed) fliessen nicht, sie bleiben wie Objekte mit fester Position in Word im Rahmen; gemessen werden die übrigen */
      units.forEach(function (u) { orte.push({ p: u.parentNode, n: u.nextSibling }); });
      var anker = k.rahmen.map(function (r) { return r.anker ? knotenVon(r.anker) : null; });
      units.forEach(function (u) { u.parentNode.removeChild(u); });
      var info = fr.map(function (f) {   // leer messen: Platz (h0), wächst der Rahmen mit?
        var cs = W.getComputedStyle(f), h0 = f.clientHeight, minH = px(cs.minHeight), maxH = cs.maxHeight;
        return { h0: h0, grenze: minH > 0 || (maxH && maxH !== 'none') };
      });
      function zuVoll(i) {
        var f = fr[i], I = info[i];
        if (f.scrollHeight > f.clientHeight + 1) return true;
        if (f.clientHeight > I.h0 + 1) return I.grenze || I.fest;
        return false;
      }
      fr.forEach(function (f, i) {   // wächst der leere Rahmen mit einer Probe? Wenn nicht: feste Höhe
        var probe = D.createElement('div'); probe.style.cssText = 'height:4000px;margin:0;padding:0;border:0';
        f.insertBefore(probe, anker[i] && anker[i].parentNode === f ? anker[i] : null);
        info[i].fest = f.clientHeight <= info[i].h0 + 1; f.removeChild(probe);
      });
      var anzahl = fr.map(function () { return 0; }), pos = 0, ueber = 0;
      for (var i = 0; i < fr.length; i++) {
        var letzt = i === fr.length - 1, an = anker[i] && anker[i].parentNode === fr[i] ? anker[i] : null;
        while (pos < units.length) {
          fr[i].insertBefore(units[pos], an);
          if (!letzt && anzahl[i] > 0 && zuVoll(i)) { fr[i].removeChild(units[pos]); break; }
          if (letzt && zuVoll(i)) ueber++;
          anzahl[i]++; pos++;
        }
      }
      units.forEach(function (u) { if (u.parentNode) u.parentNode.removeChild(u); });
      for (var j = units.length - 1; j >= 0; j--) orte[j].p.insertBefore(units[j], orte[j].n && orte[j].n.parentNode === orte[j].p ? orte[j].n : null);
      return fest.length ? { anzahl: anzahl, uebersatz: ueber, fest: fest } : { anzahl: anzahl, uebersatz: ueber };
    }
    hk['anpb-flussmiss'] = function (m) {
      var aus = [];
      try { (m.ketten || []).forEach(function (k) { aus.push(messeKette(k)); }); } catch (x) { aus = [{ fehler: 'mess' }]; }
      api.sende({ art: 'pb-flussmass', nr: m.nr, ketten: aus });
      zeigeGriffe(api.bearb() ? null : api.wahl()); zeigeKetten();
    };

    /* ---------- Verkettungen zeigen (nur Ansicht) ---------- */
    var kEbene = null;
    function zeigeKetten() {
      if (!st.zeigen || !st.ketten.length) { if (kEbene) leeren(kEbene); return; }
      if (!kEbene) kEbene = ebene('ketten');
      if (kEbene.parentNode !== D.documentElement) D.documentElement.appendChild(kEbene);
      leeren(kEbene);
      var ox = W.pageXOffset, oy = W.pageYOffset, ns = 'http://www.w3.org/2000/svg', svg = D.createElementNS(ns, 'svg');
      var hoch = D.documentElement.scrollHeight, breit = D.documentElement.scrollWidth;
      svg.setAttribute('width', breit); svg.setAttribute('height', hoch); svg.setAttribute('data-lw-pb', 'k-svg');
      svg.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none';
      st.ketten.forEach(function (k) {
        var fr = k.qs.map(knotenVon);
        fr.forEach(function (f, i) {
          if (!f) return;
          var r = rect(f), box = D.createElementNS(ns, 'rect');
          box.setAttribute('x', r.l + ox); box.setAttribute('y', r.t + oy); box.setAttribute('width', r.w); box.setAttribute('height', r.h);
          box.setAttribute('fill', 'none'); box.setAttribute('stroke', '#1f5fad'); box.setAttribute('stroke-dasharray', '4 3'); svg.appendChild(box);
          var tx = D.createElementNS(ns, 'text'); tx.setAttribute('x', r.l + ox + 4); tx.setAttribute('y', r.t + oy + 13); tx.setAttribute('fill', '#1f5fad'); tx.setAttribute('font-size', '11'); tx.setAttribute('font-family', 'system-ui,sans-serif');
          tx.textContent = k.name + ' ' + (i + 1) + '/' + fr.length; svg.appendChild(tx);
          var g = fr[i + 1]; if (!g) return;
          var s = rect(g), li = D.createElementNS(ns, 'line');
          li.setAttribute('x1', r.r + ox - 4); li.setAttribute('y1', r.b + oy - 4); li.setAttribute('x2', s.l + ox + 4); li.setAttribute('y2', s.t + oy + 4);
          li.setAttribute('stroke', '#1f5fad'); li.setAttribute('stroke-width', '1.5'); svg.appendChild(li);
          var c = D.createElementNS(ns, 'circle'); c.setAttribute('cx', s.l + ox + 4); c.setAttribute('cy', s.t + oy + 4); c.setAttribute('r', '3'); c.setAttribute('fill', '#1f5fad'); svg.appendChild(c);
        });
      });
      kEbene.appendChild(svg);
    }

    /* ---------- Botschaften vom Werkzeug ---------- */
    hk['anpb-stand'] = function (m) {
      if (typeof m.griffe === 'boolean') st.griffe = m.griffe;
      if (typeof m.einrasten === 'boolean') st.einrasten = m.einrasten;
      if (typeof m.auto === 'boolean') st.auto = m.auto;
      if (Array.isArray(m.liste)) st.liste = m.liste.filter(function (e) { return e && typeof e.von === 'string' && typeof e.nach === 'string'; });
      if (typeof m.zeigen === 'boolean') st.zeigen = m.zeigen;
      if (Array.isArray(m.ketten)) st.ketten = m.ketten;
      zeigeGriffe(api.bearb() ? null : api.wahl()); zeigeKetten();
      api.sende({ art: 'pb-stand', griffe: st.griffe, einrasten: st.einrasten, auto: st.auto, zeigen: st.zeigen, liste: st.liste.length });
    };
    hk['anpb-zuschneiden'] = function (m) { if (m.an) { if (!zuschnittAn(m.q)) api.sende({ art: 'pb-zugeschnitten', q: m.q || 0, leer: true }); } else if (zuschnitt) { schildWeg(); zuschnittEnde(true); } };
    W.addEventListener('resize', function () { zeigeKetten(); if (zuschnitt) zuschnittZeigen(); });
  }
  /* korrigiere wird als Quelltext in den Rahmen gegeben (eine Wahrheit für Tests und Rahmen) */
  PB.rahmenQuelle = String(pbRahmen).replace('KORRIGIERE_PLATZ', '(' + String(korrigiere) + ')');
  var rahmenFn = null;
  try { rahmenFn = { toString: function () { return PB.rahmenQuelle; } }; } catch (e) { rahmenFn = null; }
  if (LW.hoBruecke && LW.hoBruecke.zusatz && rahmenFn) LW.hoBruecke.zusatz.push(rahmenFn);

  /* Prüfung der Botschaften aus dem Rahmen (35c B.pruefeZusatz) */
  var P = LW.hoBruecke && LW.hoBruecke.pruefeZusatz;
  if (P) {
    P['pb-groesse'] = function (m, n, h) { return h.ganz(m.q, 1, n) && h.ganz(m.b, 0, 20000) && h.ganz(m.h, 0, 20000) && (m.b || m.h) && h.ganz(m.dx, -20000, 20000) && h.ganz(m.dy, -20000, 20000) ? { q: m.q, b: m.b, h: m.h, dx: m.dx, dy: m.dy } : null; };
    P['pb-gedreht'] = function (m, n, h) { return h.ganz(m.q, 1, n) && h.zahl(m.grad) && m.grad >= 0 && m.grad < 360 ? { q: m.q, grad: Math.round(m.grad * 10) / 10 } : null; };
    P['pb-zugeschnitten'] = function (m, n, h) {
      if (!h.ganz(m.q, 0, n)) return null;
      if (m.leer === true) return { q: m.q, leer: true };
      var v = [m.oben, m.rechts, m.unten, m.links];
      return v.every(function (x) { return h.zahl(x) && x >= 0 && x < 100; }) ? { q: m.q, oben: m.oben, rechts: m.rechts, unten: m.unten, links: m.links } : null;
    };
    P['pb-gummiband'] = function (m, n, h) { return h.ganz(m.anzahl, 1, 10000) ? { anzahl: m.anzahl } : null; };
    P['pb-auto'] = function (m, n, h) { return h.ganz(m.q, 0, n) ? { q: m.q, von: h.kurz(m.von, 60), nach: h.kurz(m.nach, 60) } : null; };
    P['pb-stand'] = function (m, n, h) { return { griffe: h.wahr(m.griffe), einrasten: h.wahr(m.einrasten), auto: h.wahr(m.auto), zeigen: h.wahr(m.zeigen), liste: h.ganz(m.liste, 0, 100000) ? m.liste : 0 }; };
    P['pb-flussmass'] = function (m, n, h) {
      if (!h.ganz(m.nr, 0, 1e9) || !Array.isArray(m.ketten) || m.ketten.length > 500) return null;
      var gut = true, k = m.ketten.map(function (x) {
        x = x || {};
        if (typeof x.fehler === 'string') return { fehler: h.kurz(x.fehler, 20) };
        if (!Array.isArray(x.anzahl) || x.anzahl.length > 5000 || !x.anzahl.every(function (y) { return h.ganz(y, 0, 1e6); }) || !h.ganz(x.uebersatz, 0, 1e6)) { gut = false; return null; }
        if (x.fest !== undefined && (!Array.isArray(x.fest) || x.fest.length > 5000 || !x.fest.every(function (y) { return h.ganz(y, 1, n); }))) { gut = false; return null; }
        return x.fest && x.fest.length ? { anzahl: x.anzahl.slice(), uebersatz: x.uebersatz, fest: x.fest.slice() } : { anzahl: x.anzahl.slice(), uebersatz: x.uebersatz };
      });
      return gut ? { nr: m.nr, ketten: k } : null;
    };
  }
})();

/* =====================================================================================
   Teil 3: Band (nur im Browser)
   ===================================================================================== */
(function () {
  'use strict';
  var LW = window.LW;
  var B = LW && LW.hoBand; if (!B || !B.def || typeof document === 'undefined') return;
  var PB = LW.hoPB, R = PB.rein, ui = LW.ui;
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  var TEXT = { zwei: 'Zuerst den Rahmen wählen, in dem der Text beginnt, dann «Verknüpfung erstellen» und den Folgerahmen anklicken (oder beide mit Shift-Klick wählen).',
    schon: 'Dieses Element gehört schon zu einer Kette. Zuerst «Verknüpfung aufheben».', verschachtelt: 'Ein Rahmen liegt im anderen. Verketten geht nur zwischen getrennten Elementen.',
    art: 'Dieses Element kann wie in Word kein Textrahmen sein (Bild, Video, Formularfeld, Tabelle). Verknüpfe den Kasten, in dem es steht (div, section, article …); es fliesst dann mit.', wahl: 'Zuerst ein Element in der Seite anklicken.',
    'keine-kette': 'Dieses Element ist mit keinem anderen verknüpft.', seiten: 'Die Datei hat keine zwei Seiten (section/div mit Klasse «page»).', aus: 'Der Textfluss über die Seiten ist schon aus.',
    text: 'Im Rahmen steht Text ohne eigenes Element (Absatz). Der Fluss verteilt nur ganze Blöcke.', kommentar: 'Zwischen den Blöcken des Rahmens steht ein HTML-Kommentar; so lässt sich nicht verteilen.',
    anzahl: 'Die Messung passt nicht zur Datei.', ort: 'Die Stellen in der Datei passen nicht.', aufbau: 'Die Verteilung würde den Aufbau der Datei ändern; nichts geändert.', kopie: 'Ein Rahmen der Kette steht in der Ansicht mehrfach (Skript der Datei).', mess: 'Die Ansicht konnte nicht messen.',
    bild: 'Zuerst ein Bild anklicken.', prozent: 'Die Werte passen nicht (0 bis unter 100 %).' };
  function meldung(f) { return TEXT[f.fehler] || O().fehlerText(f); }
  function schreibe(titel, neu, opt) {
    if (neu && neu.fehler) { toast(meldung(neu)); return false; }
    if (typeof neu !== 'string') return false;
    if (neu === O().quelle()) { if (!(opt && opt.still)) toast('Keine Änderung nötig.'); return false; }
    return O().aendere(titel, neu, opt);
  }
  function wahlQ() { var w = O() && O().wahl(); return w && w.q || 0; }
  function wahlGrund() { return wahlQ() || (B.mehr && B.mehr.length) ? true : TEXT.wahl; }
  function offen() { return !!(O() && O().offen && O().offen()); }

  /* ---------- Zustand (Werkzeug), an den Rahmen bei jedem Laden ---------- */
  PB.zustand = { fluss: true, zeigen: false, kettenWahl: 0 };
  function einrasten() { return LW.objekte && LW.objekte.einrasten ? LW.objekte.einrasten() : PB.rastenOhneObjekte !== false; }
  function setzeEinrasten(an) { if (LW.objekte && LW.objekte.einrasten) LW.objekte.einrasten(an); else PB.rastenOhneObjekte = an; }
  function autoAn() { return !!(LW.sprache && LW.sprache.autokorrekturAn); }
  function kettenListe() { var a = O().analyse(), k = a ? R.ketten(a) : {}; return Object.keys(k).map(function (n) { return { name: n, qs: k[n] }; }); }
  PB.sendeStand = function () {
    if (!offen()) return;
    O().sende({ art: 'pb-stand', griffe: true, einrasten: einrasten(), auto: autoAn(), liste: autoAn() ? (LW.sprache.autokorrektur || []) : [], zeigen: PB.zustand.zeigen, ketten: kettenListe() });
  };
  PB.letzterStand = null; PB.autoLog = [];
  LW.an('ho-pb-stand', function (m) { PB.letzterStand = m; });
  LW.an('ho-pb-auto', function (m) { PB.autoLog.push(m); });

  /* ---------- Textfluss: messen und festschreiben ---------- */
  var messNr = 0, offenMess = {};
  function miss(plan) {
    return new Promise(function (ok) {
      var nr = ++messNr, t = setTimeout(function () { delete offenMess[nr]; ok(null); }, 4000);
      offenMess[nr] = function (m) { clearTimeout(t); delete offenMess[nr]; ok(m); };
      O().sende({ art: 'pb-flussmiss', nr: nr, ketten: plan.map(function (k) { return { name: k.name, rahmen: k.rahmen.map(function (r) { return { q: r.q, units: r.units, anker: r.anker }; }) }; }) });
    });
  }
  LW.an('ho-pb-flussmass', function (m) { var f = offenMess[m.nr]; if (f) f(m); });
  function bauartA() { var a = O().analyse(); return !!a && O().bauart && O().bauart(a) === 'A'; }
  /* Verteilen: src = Quelle mit den Ketten (q gelten auch in der Ansicht, Attribute ändern die Kennungen nicht). opt.anhaengen: am letzten Schritt */
  PB.fliesse = function (titel, src, opt) {
    opt = opt || {};
    var a = Q().analysiere(src), plan = R.plan(a, opt.nur);
    /* Nr. 66: Text ohne Absatz im Rahmen: zuerst in Blöcke fassen (eigener Schritt, damit die Ansicht die neuen Kennungen hat); der Fluss
       folgt danach von selbst (nachher, am selben Schritt) */
    for (var rund = 0; R.istFehler(plan) && plan.fehler === 'text' && rund < 50; rund++) {
      var tb = R.textBloecke(a, plan.q); if (R.istFehler(tb) || tb === a.src) break;
      src = tb; a = Q().analysiere(src); plan = R.plan(a, opt.nur);
    }
    if (rund) return Promise.resolve(schreibe(titel, src, opt));
    if (R.istFehler(plan)) return Promise.resolve(schreibe(titel, opt.ohneFluss ? src : plan, opt));
    if (bauartA()) plan = plan.filter(function (k) { return !k.haupt; });   // Lernpfad: die Seiten verteilt der Umbruch (35g)
    if (!plan.length) return Promise.resolve(src === O().quelle() ? true : schreibe(titel, src, opt));
    var quelle0 = O().quelle();   // nacht-par-b: ändert sich die Quelle während der Messung (z. B. Verknüpfung aufheben), ist die Messung veraltet
    return miss(plan).then(function (m) {
      if (opt.still && O().quelle() !== quelle0) { PB.veraltet = true; return false; }
      if (!m) { toast('Die Ansicht hat nicht gemessen; die Aufteilung bleibt.'); return src === O().quelle() ? false : schreibe(titel, src, opt); }
      var f = m.ketten.filter(function (k) { return k && k.fehler; })[0];
      if (f) { if (!opt.still) toast(TEXT[f.fehler] || 'Messen ging nicht.'); return src === O().quelle() ? false : schreibe(titel, src, opt); }
      var fest = []; m.ketten.forEach(function (k) { if (k && k.fest) fest = fest.concat(k.fest); });
      if (fest.length) { plan = R.plan(a, plan.map(function (k) { return k.name; }), fest); if (R.istFehler(plan)) return schreibe(titel, plan, opt); }   // Nr. 66: feste Blöcke bleiben
      var neu = R.verteile(a, plan, m.ketten.map(function (k) { return k.anzahl; }));
      PB.letzteMessung = { plan: plan.map(function (k) { return { name: k.name, vorher: R.anzahlen(k) }; }), mass: m.ketten };
      var ueber = 0; m.ketten.forEach(function (k) { ueber += k.uebersatz || 0; });
      if (ueber && !opt.still) toast(ueber === 1 ? 'Ein Block passt nicht mehr in die Kette (Übersatz im letzten Rahmen).' : ueber + ' Blöcke passen nicht mehr in die Kette (Übersatz im letzten Rahmen).');
      if (neu && neu.fehler) return schreibe(titel, neu, opt);
      if (neu === O().quelle()) return opt.still ? false : true;
      return schreibe(titel, neu, opt);
    });
  };
  /* Beim Bearbeiten: nach jeder Änderung (nicht nach Rückgängig/Wiederholen), wenn die Ansicht bereit und nichts in Bearbeitung ist */
  var plan0 = 0, laeuft = false, kette0 = 0, bearbeitet = false;
  LW.an('ho-quelle', function () { if (!laeuft) { kette0 = 0; nachher(); } });
  LW.an('ho-fertig', function () { bearbeitet = false; nachher(); });
  LW.an('ho-bereit', function () { PB.sendeStand(); nachher(); });
  LW.an('ho-zu', function () { PB.zustand.kettenWahl = 0; });
  LW.an('ho-offen', function () { PB.zustand.kettenWahl = 0; PB.zustand.zeigen = false; });
  function nachher() {
    if (plan0) clearTimeout(plan0);
    plan0 = setTimeout(function () {
      plan0 = 0;
      if (!offen() || !PB.zustand.fluss || laeuft) return;
      var a = O().analyse(), v = O().verlaufStand && O().verlaufStand();
      if (!a || !v || v.vor > 0 || !v.rueck) return;   // nach Rückgängig nicht neu verteilen (sonst stimmt das Original nicht mehr)
      var k = R.ketten(a); if (!Object.keys(k).some(function (n) { return k[n].length > 1; })) return;
      if (++kette0 > 3) return;   // kein Pendeln
      laeuft = true;
      PB.fliesse('Textfluss', O().quelle(), { anhaengen: true, still: true, ansicht: 'struktur' }).then(function () { laeuft = false; if (PB.veraltet) { PB.veraltet = false; kette0 = 0; nachher(); } }, function () { laeuft = false; });
    }, 500);
  }
  PB.nachher = nachher;

  /* ---------- Befehle: Textfluss und Kette ---------- */
  function hauptGrund() { if (!offen()) return 'Zuerst eine Datei öffnen.'; var a = O().analyse(); return R.seiten(a).length >= 2 ? true : TEXT.seiten; }
  function hauptAn() { var a = offen() && O().analyse(); return !!a && !!R.ketten(a).haupt; }
  B.def('fluss.einschalten', function () { var g = hauptGrund(); return g !== true ? g : hauptAn() ? 'Der Textfluss über die Seiten ist schon an.' : true; }, function () {
    var a = O().analyse(), src = R.hauptEin(a);
    if (R.istFehler(src)) { toast(TEXT[src.fehler] || meldung(src)); return false; }
    return PB.fliesse('Textfluss einschalten', src, { nur: ['haupt'], ohneFluss: true, umbruch: true }).then(function (ok) {
      if (ok) toast(bauartA() ? 'Textfluss ist an: Die Seiten sind verbunden (data-lw-kette). Im Lernpfad verteilt der Umbruch die Blöcke über die Seiten.' : 'Textfluss ist an: Der Text läuft über die Seiten weiter. Die Aufteilung steht in der HTML.');
      return ok;
    });
  }, { gedrueckt: hauptAn });
  B.def('fluss.ausschalten', function () { var g = hauptGrund(); return g !== true ? g : hauptAn() ? true : TEXT.aus; }, function () {
    var ok = schreibe('Textfluss ausschalten', R.hauptAus(O().analyse()));
    if (ok) toast('Textfluss ist aus: Jede Seite behält ihren Text, wie er jetzt steht.');
    return ok;
  });
  B.def('fluss.umschalten', function () { return B.aktiv(hauptAn() ? 'fluss.ausschalten' : 'fluss.einschalten'); }, function () { return B.fuehre(hauptAn() ? 'fluss.ausschalten' : 'fluss.einschalten'); }, { gedrueckt: hauptAn });
  B.def('fluss.verbinden', function () { var g = hauptGrund(); return g !== true ? g : hauptAn() ? 'Die Seiten sind schon zu einem Textstrom verbunden.' : true; }, function () {
    var a = O().analyse(), src = R.hauptEin(a);
    if (R.istFehler(src)) { toast(TEXT[src.fehler] || meldung(src)); return false; }
    var b = Q().analysiere(src), plan = R.plan(b, ['haupt']);
    if (R.istFehler(plan)) { toast(meldung(plan)); return false; }
    var vorschau = bauartA() ? Promise.resolve(null) : miss(plan);
    return vorschau.then(function (m) {
      var n = R.seiten(a).length, k = m && m.ketten[0], vorher = R.anzahlen(plan[0]);
      var bewegt = k && k.anzahl ? k.anzahl.reduce(function (s, x, i) { return s + Math.abs(x - vorher[i]); }, 0) : 0;
      var text = 'Seiten: ' + n + '. ' + (bauartA() ? 'Im Lernpfad verteilt der Umbruch die Blöcke über die Seiten. ' : k && k.fehler ? (TEXT[k.fehler] || '') + ' ' : (bewegt ? 'Blöcke wandern zwischen den Seiten: ' + bewegt + '. ' : 'Keine Seite ist zu voll; jede Seite beginnt wie bisher. ') + (k && k.uebersatz ? k.uebersatz + ' Blöcke passen nicht (Übersatz auf der letzten Seite). ' : '')) + 'Die Verbindung steht danach in der Datei (data-lw-kette).';
      return ui.frage('Seiten zu einem Textstrom verbinden', text, 'Verbinden').then(function (ja) { return ja ? B.fuehre('fluss.einschalten') : false; });
    });
  });
  function ketteBeiWahl() { var a = offen() && O().analyse(), q = wahlQ(); return a && q ? R.ketteVon(a, q) : null; }
  B.def('kette.verknuepfen', function () { if (!offen()) return 'Zuerst eine Datei öffnen.'; var q = wahlQ(); if (!q) return TEXT.wahl; var g = R.rahmenGrund(O().analyse(), q); return g === true ? true : TEXT[g]; }, function () {
    var a = O().analyse();
    if (B.mehr && B.mehr.length >= 2) return verknuepfe(B.mehr.slice());
    var q = wahlQ(), g = R.rahmenGrund(a, q); if (g !== true) { toast(TEXT[g]); return false; }
    if (PB.zustand.kettenWahl) { PB.zustand.kettenWahl = 0; toast('Verknüpfen abgebrochen.'); return true; }
    PB.zustand.kettenWahl = q;
    toast('Klicke auf das Element, in dem der Text weiterlaufen soll. Nochmals «Verknüpfung erstellen» bricht ab.');
    return true;
  }, { gedrueckt: function () { return !!PB.zustand.kettenWahl; } });
  function verknuepfe(qs) {
    var a = O().analyse(), r = R.verknuepfe(a, qs);
    if (R.istFehler(r)) { toast(meldung(r)); return Promise.resolve(false); }
    return PB.fliesse('Verknüpfung erstellen', r.src, { nur: [r.name], ohneFluss: true }).then(function (ok) { if (ok) toast('Verknüpft (Kette ' + r.name + '). Der Text fliesst durch die Rahmen; die Aufteilung steht in der HTML.', 'ok'); PB.sendeStand(); return ok; });
  }
  PB.verknuepfe = verknuepfe;
  LW.an('ho-wahl', function (w) {
    var von = PB.zustand.kettenWahl;
    if (!von || !w || !w.q || w.dazu || w.von || w.q === von) return;
    PB.zustand.kettenWahl = 0;
    var a = O().analyse(), nm = R.ketteVon(a, von), start = nm ? R.ketten(a)[nm].slice(-1)[0] : von;   // angehängt wird am Ende der Kette
    verknuepfe([nm ? R.ketten(a)[nm][0] : von, w.q].filter(function (x, i, l) { return l.indexOf(x) === i; }).length === 2 ? [von, w.q] : [start, w.q]);
  });
  B.def('kette.trennen', function () { if (!offen()) return 'Zuerst eine Datei öffnen.'; var q = wahlQ(); if (!q) return TEXT.wahl; return ketteBeiWahl() ? true : TEXT['keine-kette']; }, function () {
    var a = O().analyse(), r = R.trenne(a, wahlQ());
    if (R.istFehler(r)) { toast(meldung(r)); return false; }
    return PB.fliesse('Verknüpfung aufheben', r.src, { nur: [r.name], ohneFluss: true }).then(function (ok) { if (ok) toast('Verknüpfung aufgehoben. Der Text der abgetrennten Rahmen steht am Ende des letzten Rahmens der Kette.', 'ok'); PB.sendeStand(); return ok; });
  });
  B.def('kette.zeigen', function () { return offen() ? true : 'Zuerst eine Datei öffnen.'; }, function () {
    PB.zustand.zeigen = !PB.zustand.zeigen; PB.sendeStand();
    var n = kettenListe().length;
    toast(PB.zustand.zeigen ? (n ? 'Verkettungen werden gezeigt (' + n + (n === 1 ? ' Kette' : ' Ketten') + ', nur in der Ansicht).' : 'Verkettungen werden gezeigt; die Datei hat noch keine.') : 'Verkettungen ausgeblendet.');
    return true;
  }, { gedrueckt: function () { return PB.zustand.zeigen; } });

  /* ---------- Maus: Grösse, Drehen, Gummiband, Führungslinien, Zuschneiden ---------- */
  LW.an('ho-pb-groesse', function (g) {
    var a = O().analyse(); if (!a || !g || !g.q) return;
    var w = {}; if (g.b) w.width = g.b + 'px'; if (g.h) w.height = g.h + 'px';
    var src = B.rein.stile(a, [g.q], w);
    if ((g.dx || g.dy) && typeof src === 'string') { var r2 = B.rein.verschiebeFrei(Q().analysiere(src), g.q, g.dx, g.dy); if (typeof r2 === 'string') src = r2; }
    schreibe('Grösse', src, { umbruch: true });
  });
  LW.an('ho-pb-gedreht', function (g) {
    var a = O().analyse(); if (!a || !g || !g.q) return;
    schreibe('Drehen', B.rein.stile(a, [g.q], { rotate: g.grad ? g.grad + 'deg' : null }), { umbruch: true });
  });
  LW.an('ho-pb-zugeschnitten', function (z) {
    PB.zuschnittAn = 0;
    var a = O().analyse(); if (!a || !z || !z.q || z.leer) { B.auf && B.auf(); return; }
    schreibe('Bild zuschneiden', B.rein.zuschneiden(a, z.q, { oben: z.oben, rechts: z.rechts, unten: z.unten, links: z.links }), { umbruch: true });
  });
  LW.an('ho-pb-gummiband', function (m) { toast(m.anzahl === 1 ? 'Ein Element gewählt (Gummiband).' : m.anzahl + ' Elemente gewählt (Gummiband).'); });
  B.def('maus:groesse', wahlGrund, function () { toast('Grösse: Am gewählten Element die Griffe (Ecken, Seiten) ziehen. Bild-Ecke hält das Verhältnis, Umschalt: frei. Loslassen = ein Schritt.'); return true; });
  B.def('maus:drehen', wahlGrund, function () { toast('Drehen: Den runden Griff über dem gewählten Element ziehen. Umschalt: in 15°-Schritten.'); return true; });
  B.def('maus:gummiband', function () { return offen() ? true : 'Zuerst eine Datei öffnen.'; }, function () { toast('Gummiband: Auf einer leeren Fläche (Rand der Seite, zwischen Kästen) ziehen. Alle Elemente ganz im Band werden gewählt.'); return true; });
  B.def('maus:fuehrungslinien', function () { return offen() ? true : 'Zuerst eine Datei öffnen.'; }, function () {
    if (!einrasten()) { setzeEinrasten(true); PB.sendeStand(); }
    toast('Führungslinien: Beim Ziehen (Frei verschieben) und bei der Grösse rasten Kanten, Mitten, Seitenrand, gleicher Abstand und gleiche Breite ein. Alt, Strg oder ⌘: frei.');
    return true;
  }, { gedrueckt: einrasten });
  B.def('objekt.einrasten', function () { return offen() ? true : 'Zuerst eine Datei öffnen.'; }, function () {
    var an = !einrasten(); setzeEinrasten(an); PB.sendeStand();
    toast(an ? 'Einrasten ist an: Beim Ziehen rasten Kanten und Mitten ein. Mit Alt, Strg oder ⌘ ziehst du frei.' : 'Einrasten ist aus.', 'ok');
    return true;
  }, { gedrueckt: einrasten });
  function bildQ() { var a = offen() && O().analyse(), q = wahlQ(); return a && q && a.el[q - 1] && a.el[q - 1].tagName === 'img' ? q : 0; }
  PB.zuschnittAn = 0;
  B.def('bild.zuschneiden', function () { return bildQ() || PB.zuschnittAn ? true : TEXT.bild; }, function () {
    if (PB.zuschnittAn) { O().sende({ art: 'pb-zuschneiden', an: false }); return true; }
    var q = bildQ(); if (!q) { toast(TEXT.bild); return false; }
    PB.zuschnittAn = q; O().sende({ art: 'pb-zuschneiden', q: q, an: true });
    toast('Zuschneiden: Griffe am Bild ziehen (Mitte verschiebt den Ausschnitt). Enter oder Doppelklick übernimmt, Esc bricht ab.');
    return true;
  }, { gedrueckt: function () { return !!PB.zuschnittAn; } });

  /* ---------- Autokorrektur ---------- */
  B.def('sprache.autokorrektur', function () { return LW.befehle && LW.befehle['sprache.autokorrektur'] ? true : 'Die Autokorrektur ist in dieser Fassung nicht eingebaut.'; }, function () {
    var r = LW.befehle['sprache.autokorrektur'].ausfuehren();   // Dialog des Werkzeugs: Schalter und Liste; gilt auch beim Tippen im Original
    var c = document.querySelector('[data-sprache="autokorrektur-schalter"]');
    if (c) c.addEventListener('change', function () { setTimeout(PB.sendeStand, 0); });
    return r;
  });
  B.def('sprache.autokorrektur-schalten', function () { return LW.sprache && 'autokorrekturAn' in LW.sprache ? true : 'Die Autokorrektur ist in dieser Fassung nicht eingebaut.'; }, function () {
    var w = LW.befehle && LW.befehle['sprache.autokorrektur-schalten'];
    if (w) w.ausfuehren();   // Schalter des Werkzeugs (17f: Ablage und Einstellungen)
    else { LW.sprache.autokorrekturAn = !LW.sprache.autokorrekturAn; try { localStorage.setItem('lw-autokorrektur-aus', LW.sprache.autokorrekturAn ? '0' : '1'); } catch (e) { /* gilt bis zum Neuladen */ } }
    var an = autoAn();
    PB.sendeStand(); toast('Autokorrektur ist ' + (an ? 'an: Beim Leerzeichen wird im Original verbessert.' : 'aus.'), 'ok');
    return true;
  }, { gedrueckt: autoAn });
})();
