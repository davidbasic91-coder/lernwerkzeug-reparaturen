/* == 12-text.js: Zeichenformat, Textmarker (W21), Formatvorlagen (W17), Format übertragen (W18), Listen (W19),
   Zwischenablage, Ausrichtung und die Werte der Formatvorlage des aktuellen Absatzes (für das Menüband). Besitzer: Paket Band == */
(function () {
  'use strict';
  var LW = window.LW, E = LW.editor, el = LW.ui.el, ui = LW.ui;
  function imText() {
    if (!LW.zustand.doc) return 'Öffne zuerst ein Dokument.';
    if (LW.zustand.modus !== 'bearbeiten') return 'Nur im Modus «Bearbeiten» möglich.';
    return E.auswahl().rahmenId ? true : 'Setze zuerst die Schreibmarke in einen Text.';
  }
  /* M-06: Steht die Schreibmarke in einem Lernpfad-Text (59-lernpfad.js)? Dort gelten Formatvorlagen, Zeilenabstand und Listenebenen des Werkzeugs nicht.
     Wortlaut ENTWURF, von David freizugeben. */
  var LP_GRUND = 'Im Lernpfad-Dossier hat jede Seite ihre eigene Gestaltung. Formatvorlagen, Zeilenabstand und Listenebenen des Werkzeugs gelten dort nicht.';
  function imLernpfadText() { return !!(LW.lernpfad && LW.lernpfad.imText && LW.lernpfad.imText()); }
  LW.LP_GRUND = LP_GRUND;
  /* M-06 Rest: Absatzformate in der Markierung (Lernpfad), sonst null; Grundlage des Gedrückt-Zustands von Ausrichtung und Liste */
  function lpFormate() { return LW.lernpfad && typeof LW.lernpfad.absatzFormate === 'function' ? LW.lernpfad.absatzFormate() : null; }
  function mitMarkierung() {
    var g = imText(); if (g !== true) return g;
    return E.auswahl().text ? true : 'Markiere zuerst Text.';
  }

  /* ---------- Textstücke der Auswahl einzeln formatieren ---------- */
  /* Hülle eines Textstücks: Absatz oder Tabellenzelle im Rahmen; im Lernpfad jedes beschreibbare Feld (bs-t[data-lp-edit]), denn dort
     liegt Text oft nicht in einem <p> (Hinweis, Merken, Merksatz, Liste, Fuss …: M-04/M-06 Nachtrag) */
  var HUELLE = '.lw-rahmen p, .lw-rahmen td, .lw-rahmen th, [data-lp-edit]';
  LW.TEXT_HUELLE = HUELLE;
  function textKnoten(range) {
    var sc = range.startContainer, ec = range.endContainer;
    if (ec.nodeType === 3 && range.endOffset < ec.nodeValue.length) ec.splitText(range.endOffset);
    if (sc.nodeType === 3 && range.startOffset > 0) sc.splitText(range.startOffset);
    var wurzel = range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentNode : range.commonAncestorContainer;
    var w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, null), n, out = [];
    while ((n = w.nextNode())) {
      if (!n.nodeValue.length) continue;
      var p = n.parentNode.closest(HUELLE);
      if (!p) continue;
      var r2 = document.createRange(); r2.selectNodeContents(n);
      if (range.compareBoundaryPoints(Range.START_TO_START, r2) <= 0 && range.compareBoundaryPoints(Range.END_TO_END, r2) >= 0) out.push(n);
    }
    return out;
  }
  function loeseAus(k, vorfahr) {
    var cur = k;
    for (;;) {
      var p = cur.parentNode, links = p.cloneNode(false), rechts = p.cloneNode(false), gp = p.parentNode;
      while (p.firstChild !== cur) links.appendChild(p.firstChild);
      while (cur.nextSibling) rechts.appendChild(cur.nextSibling);
      if (links.firstChild) gp.insertBefore(links, p);
      gp.insertBefore(cur, p);
      if (rechts.firstChild) gp.insertBefore(rechts, p);
      gp.removeChild(p);
      if (p === vorfahr) break;
      var h = p.cloneNode(false); gp.replaceChild(h, cur); h.appendChild(cur); cur = h;
    }
  }
  /* opt.entferne: ['MARK','B',…]; opt.huellen: [['mark', {'data-farbe':'gelb'}], ['b']] */
  function formatiere(range, opt) {
    var knoten = textKnoten(range);
    knoten.forEach(function (k) {
      (opt.entferne || []).forEach(function (tag) {
        var grenze = k.parentNode.closest(HUELLE), v;
        while ((v = k.parentNode.closest(tag.toLowerCase())) && grenze.contains(v) && v !== grenze) loeseAus(k, v);
      });
      (opt.huellen || []).forEach(function (h) {
        var e = document.createElement(h[0]);
        Object.keys(h[1] || {}).forEach(function (a) { e.setAttribute(a, h[1][a]); });
        k.parentNode.replaceChild(e, k); e.appendChild(k);
      });
    });
    if (knoten.length) {
      var r = document.createRange();
      r.setStart(knoten[0], 0); r.setEnd(knoten[knoten.length - 1], knoten[knoten.length - 1].nodeValue.length);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
    return knoten.length;
  }
  LW.textFormatiere = formatiere;
  LW.textKnoten = textKnoten; LW.textLoeseAus = loeseAus;   // für «Direkt formatieren» (Modul direktformat)

  /* ---------- fett, kursiv, unterstrichen ---------- */
  function zeichenBefehl(id, titel, kommando, kuerzel) {
    LW.befehl(id, {
      titel: titel, kuerzel: kuerzel, aktiv: imText,
      gedrueckt: function () { try { return E.auswahl().rahmenId ? document.queryCommandState(kommando) : false; } catch (e) { return false; } },
      ausfuehren: function () {
        var a0 = E.auswahl(), f0 = a0.blockIds[0] && LW.block(a0.blockIds[0]), v0 = f0 && f0.block.typ === 'absatz' && LW.zustand.doc.vorlagen[f0.block.vorlage];
        if (v0 && ((kommando === 'bold' && v0.fett) || (kommando === 'italic' && v0.kursiv))) {
          ui.toast('Die Formatvorlage «' + v0.name + '» ist schon ' + (kommando === 'bold' ? 'fett' : 'kursiv') + '. Wähle eine andere Formatvorlage, wenn der Text das nicht sein soll.', 'hinweis');
          return false;
        }
        if (!E.auswahl().text) { document.execCommand(kommando); LW.melde('auswahl'); return true; } // gilt fürs Weitertippen
        return E.domBefehl(titel, function () { document.execCommand(kommando); });
      }
    });
  }
  zeichenBefehl('text.fett', 'Fett', 'bold', '⌘B');
  zeichenBefehl('text.kursiv', 'Kursiv', 'italic', '⌘I');
  zeichenBefehl('text.unterstrichen', 'Unterstrichen', 'underline', '⌘U');

  /* ---------- W21 Textmarker ---------- */
  var markerFarbe = 'gelb';
  LW.MARKERNAMEN = { gelb: 'Gelb', gruen: 'Grün', blau: 'Blau', rosa: 'Rosa', orange: 'Orange' };
  LW.befehl('text.marker', {
    titel: 'Textmarker', funktion: 'W21', aktiv: mitMarkierung,
    ausfuehren: function (farbe) {
      if (farbe && farbe !== 'keine' && LW.MARKERFARBEN.indexOf(farbe) < 0) farbe = null;
      farbe = farbe || markerFarbe;
      if (farbe !== 'keine') markerFarbe = farbe;
      return E.domBefehl(farbe === 'keine' ? 'Textmarker entfernen' : 'Textmarker', function (a) {
        formatiere(a.range, { entferne: ['MARK'], huellen: farbe === 'keine' ? [] : [['mark', { 'data-farbe': farbe }]] });
      });
    }
  });
  LW.befehl('text.marker-weg', { titel: 'Textmarker entfernen', aktiv: mitMarkierung, ausfuehren: function () { return LW.fuehreAus('text.marker', 'keine'); } });
  LW.markerFarbe = function () { return markerFarbe; };
  LW.funktionEcht('W21', 'text.marker');

  /* ---------- Blöcke der Auswahl im Modell ändern ---------- */
  function aendereBloecke(titel, fn) {
    E.syncAusDom();
    var a = E.auswahl();
    if (!a.blockIds.length) { ui.toast('Setze zuerst die Schreibmarke in einen Text.', 'hinweis'); return false; }
    if (imLernpfadText() && !a.blockIds.some(function (id) { var f = LW.block(id); return f && f.block.typ === 'absatz'; })) {   // M-06: kein Werkzeug-Absatz gewählt: Grund nennen, nichts ändern
      ui.toast(LP_GRUND, 'hinweis'); return false;
    }
    return LW.aendern(titel, function () {
      a.blockIds.forEach(function (id) { var f = LW.block(id); if (f && f.block.typ === 'absatz') fn(f.block, f); });
    }, { seiten: [a.seitenId] });
  }
  LW.aendereBloecke = aendereBloecke;

  /* ---------- W19 Listen ---------- */
  function listenBefehl(id, titel, art) {
    LW.befehl(id, {
      titel: titel, funktion: art === 'punkt' ? 'W19' : null, aktiv: imText,
      gedrueckt: function () {
        var lp = lpFormate(); if (lp) return lp.every(function (x) { return !!(x.liste && x.liste.art === (art === 'punkt' ? 'aufzaehlung' : 'nummerierung')); });   // M-06: Lernpfad liest das Absatzformat
        var a = E.auswahl(), f = a.blockIds[0] && LW.block(a.blockIds[0]); return !!(f && f.block.liste && f.block.liste.art === art); },
      ausfuehren: function () {
        var la = art === 'punkt' ? 'aufzaehlung' : 'nummerierung';   // M-06: im Lernpfad-Text das Absatzformat der Studio-Absätze
        var lp = LW.lernpfad && LW.lernpfad.absatzAendern ? LW.lernpfad.absatzAendern(titel, function (fm, alle) {
          if (alle.every(function (x) { return x.liste && x.liste.art === la; })) delete fm.liste; else fm.liste = { art: la, ebene: (fm.liste && fm.liste.ebene) || 1 };
        }) : null;
        if (lp !== null) return lp;
        var a = E.auswahl(), erster = a.blockIds[0] && LW.block(a.blockIds[0]);
        var aus = !!(erster && erster.block.liste && erster.block.liste.art === art);
        return aendereBloecke(aus ? 'Liste entfernen' : titel, function (b) {
          if (aus) b.liste = null;
          else { var l = b.liste || { ebene: 0 }; if (l.def && l.art !== art) { delete l.def; delete l.neu; } l.art = art; b.liste = l; }   // Runde 7, M2-B: andere Listenart verlässt die Definition
        });
      }
    });
  }
  listenBefehl('liste.punkt', 'Aufzählung', 'punkt');
  listenBefehl('liste.nummer', 'Nummerierung', 'nummer');
  function ebene(id, titel, d) {
    LW.befehl(id, { titel: titel, kuerzel: d > 0 ? 'Tab' : '⇧Tab', aktiv: function () {
      var g = imText(); if (g !== true) return g;
      if (imLernpfadText()) return LP_GRUND;   // M-06
      var a = E.auswahl(), f = a.blockIds[0] && LW.block(a.blockIds[0]);
      return f && f.block.liste ? true : 'Die Schreibmarke steht nicht in einer Liste.';
    }, ausfuehren: function () {
      return aendereBloecke(titel, function (b) { if (b.liste) b.liste.ebene = Math.max(0, Math.min(3, (b.liste.ebene || 0) + d)); });
    } });
  }
  ebene('liste.einruecken', 'Liste einrücken', 1);
  ebene('liste.ausruecken', 'Liste ausrücken', -1);
  LW.funktionEcht('W19', 'liste.punkt');

  /* ---------- Ausrichtung ---------- */
  /* Runde 3: Eine Formatvorlage kann eine Ausrichtung vorgeben (vorlage.ausrichtung). Die Ausrichtung am Absatz gewinnt; «links» wird darum
     nur dann ausdrücklich gemerkt, wenn die Vorlage etwas anderes vorgibt (sonst wie bisher null). */
  function vorlagenAusrichtung(b) { var d = LW.zustand.doc, v = d && b && d.vorlagen[b.vorlage]; return v && ['mitte', 'rechts', 'block'].indexOf(v.ausrichtung) >= 0 ? v.ausrichtung : null; }
  LW.blockAusrichtung = function (b) { return (b && b.ausrichtung) || vorlagenAusrichtung(b) || 'links'; };
  [['links', 'Linksbündig'], ['mitte', 'Zentriert'], ['rechts', 'Rechtsbündig']].forEach(function (x) {
    LW.befehl('text.aus-' + x[0], { titel: x[1], aktiv: imText,
      gedrueckt: function () {
        var lp = lpFormate(); if (lp) return lp.every(function (fm) { return (fm.ausrichtung || 'links') === x[0]; });   // M-06: Lernpfad liest das Absatzformat
        var a = E.auswahl(), f = a.blockIds[0] && LW.block(a.blockIds[0]); return !!f && LW.blockAusrichtung(f.block) === x[0]; },
      ausfuehren: function () {
        var lp = LW.lernpfad && LW.lernpfad.absatzAendern ? LW.lernpfad.absatzAendern(x[1], function (fm) { if (x[0] === 'links') delete fm.ausrichtung; else fm.ausrichtung = x[0]; }) : null;   // M-06
        if (lp !== null) return lp;
        return aendereBloecke(x[1], function (b) { b.ausrichtung = x[0] === 'links' ? (vorlagenAusrichtung(b) ? 'links' : null) : x[0]; }); } });
  });

  /* ---------- W17 Formatvorlagen ---------- */
  LW.vorlagenListe = function () {
    var d = LW.zustand.doc; if (!d) return [];
    return Object.keys(d.vorlagen).map(function (k) { return d.vorlagen[k]; }).filter(function (v) { return !v || v.art !== 'zeichen'; });   /* K-05c: Absatzvorlagen; die Katalog-Anzeige der Zeichenvorlagen kommt mit O-04 */
  };
  /* K-05c Zeichenvorlagen: [{ id, name, ... }] des Dokuments samt der eingebauten (Betont, Hervorgehoben), wenn das Dokument sie nicht selbst hält */
  LW.zeichenvorlagenListe = function () {
    var d = LW.zustand.doc; if (!d || !LW.zeichenvorlagen) return [];
    var z = LW.zeichenvorlagen(d);
    return Object.keys(z).map(function (k) { return z[k]; });
  };
  /* Markierten Text in <span data-zv="id"> fassen (id leer oder 'keine': Zeichenvorlage entfernen). Eine Stelle trägt höchstens eine Zeichenvorlage. Ein Schritt für Rückgängig. */
  LW.befehl('zeichenvorlage.setzen', {
    titel: 'Zeichenvorlage zuweisen', versteckt: true, aktiv: function () { return imLernpfadText() ? LP_GRUND : mitMarkierung(); },
    ausfuehren: function (id) {
      var d = LW.zustand.doc; if (!d) return false;
      if (id === 'keine' || id === '') id = null;
      if (id && !(LW.zeichenvorlagen && LW.zeichenvorlagen(d)[id])) { ui.toast('Diese Zeichenvorlage gibt es nicht.', 'fehler'); return false; }
      if (imLernpfadText()) { ui.toast(LP_GRUND, 'hinweis'); return false; }
      var g = mitMarkierung(); if (g !== true) { ui.toast(g, 'hinweis'); return false; }
      return E.domBefehl(id ? 'Zeichenvorlage «' + LW.zeichenvorlagen(d)[id].name + '»' : 'Zeichenvorlage entfernen', function (a) {
        formatiere(a.range, { entferne: ['span[data-zv]'], huellen: id ? [['span', { 'data-zv': id }]] : [] });
      });
    }
  });
  LW.befehl('vorlage.setzen', {
    titel: 'Formatvorlage zuweisen', aktiv: function () { return imLernpfadText() ? LP_GRUND : imText(); },   // M-06
    ausfuehren: function (id) {
      var d = LW.zustand.doc;
      if (!d.vorlagen[id]) { ui.toast('Diese Formatvorlage gibt es nicht.', 'fehler'); return false; }
      return aendereBloecke('Formatvorlage «' + d.vorlagen[id].name + '»', function (b) { b.vorlage = id; });
    }
  });
  /* K-05b Folgevorlage: Enter in einem Absatz (nicht in einer Liste) gibt dem neuen, leeren Absatz die «folge» der Formatvorlage (LW.folgeVorlage, 06c-kaskade.js),
     in jedem Rahmen (auch frei und auf Folien). Fehlt «folge»: gleiche Vorlage, der Editor ändert dann nichts. Der Hörer rechnet erst nach der Regel des Editors
     (10-editor.js, Überschrift im Hauptrahmen -> Standard), damit er sie nicht überholt. */
  E.taste(function (e) {
    if (e.key !== 'Enter' || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || !LW.folgeVorlage) return false;
    var d = LW.zustand.doc, sel = window.getSelection(), k = sel && sel.rangeCount ? sel.getRangeAt(0).startContainer : null;
    var p = k && (k.nodeType === 3 ? k.parentNode : k).closest ? (k.nodeType === 3 ? k.parentNode : k).closest('.lw-rahmen > p') : null;
    if (!d || !p || p.hasAttribute('data-liste') || imLernpfadText()) return false;
    var von = p.getAttribute('data-vorlage'), folge = von ? LW.folgeVorlage(d, von) : null;
    if (!folge || folge === von) return false;
    setTimeout(function () { setTimeout(function () {
      var s2 = window.getSelection(), n = s2 && s2.rangeCount ? s2.getRangeAt(0).startContainer : null;
      n = n && (n.nodeType === 3 ? n.parentNode : n).closest ? (n.nodeType === 3 ? n.parentNode : n).closest('.lw-rahmen > p') : null;
      if (n && n !== p && n.textContent === '' && n.getAttribute('data-vorlage') !== folge) {
        n.setAttribute('data-vorlage', folge);
        var r = n.closest('.lw-rahmen'), sp = r && r.parentNode && r.parentNode.getAttribute('data-seite');
        if (sp) E.markiereSchmutzig(sp);
      }
    }, 0); }, 0);
    return false;
  });
  /* K-05d Abweichungen vom Absatz: «Abweichungen löschen» setzt die gewählten Absätze auf ihre Formatvorlage zurück (direkte Auszeichnung, Ausrichtung,
     Zeilenabstand, Umbruchregeln), «Neu definieren» übernimmt die Abweichungen des ersten gewählten Absatzes in seine Formatvorlage (alle Absätze mit ihr folgen).
     Beides am Modell, je ein Schritt für Rückgängig. Wortlaut der Meldung ENTWURF, von David freizugeben. */
  var KEINE_ABW = 'Der Absatz folgt schon seiner Formatvorlage.';
  function abwAktiv() {
    var g = LW.gesperrt(); if (g) return g;
    if (imLernpfadText()) return LP_GRUND;
    if (LW.zustand.modus !== 'bearbeiten') return 'Nur im Modus «Bearbeiten» möglich.';
    var a = E.auswahl(); if (!a.blockIds.length) return 'Setze zuerst die Schreibmarke in einen Text.';
    return a.blockIds.some(function (id) { var f = LW.block(id); return f && LW.abweichung(f.block); }) ? true : KEINE_ABW;
  }
  LW.befehl('vorlage.abweichungen-loeschen', { titel: 'Abweichungen löschen', aktiv: abwAktiv,
    ausfuehren: function () {
      if (abwAktiv() !== true) { var g = abwAktiv(); ui.toast(g, 'hinweis'); return false; }
      return aendereBloecke('Abweichungen löschen', function (b) { LW.abweichungenEntfernen(b); });
    } });
  LW.befehl('vorlage.neu-definieren', { titel: 'Neu definieren', aktiv: abwAktiv,
    ausfuehren: function () {
      var g = abwAktiv(); if (g !== true) { ui.toast(g, 'hinweis'); return false; }
      var erster = true, name = '';
      E.syncAusDom();
      var a = E.auswahl(), fb = a.blockIds.map(function (id) { return LW.block(id); }).filter(function (f) { return f && LW.abweichung(f.block); })[0];
      if (fb && LW.zustand.doc.vorlagen[fb.block.vorlage]) name = LW.zustand.doc.vorlagen[fb.block.vorlage].name;
      return aendereBloecke('Formatvorlage «' + name + '» neu definieren', function (b) {
        if (!erster || !LW.abweichung(b)) return;
        erster = false; LW.neuDefinieren(LW.zustand.doc, b);
      });
    } });
  LW.aktuelleVorlage = function () {
    var a = E.auswahl(), f = a.blockIds[0] && LW.block(a.blockIds[0]);
    return f && f.block.typ === 'absatz' ? f.block.vorlage : null;
  };
  /* ---------- Formatvorlage des aktuellen Absatzes ändern (Menüband: Schriftart, Schriftgrösse, Schriftfarbe, Zeilenabstand) ----------
     Es gibt keine direkte Formatierung von markiertem Text: Diese Befehle ändern die Formatvorlage, und alle Absätze mit ihr gehen mit.
     LW.zielVorlage()            Formatvorlage des aktuellen Absatzes; steht die Schreibmarke gerade in keinem Absatz, die zuletzt benutzte
     LW.vorlageAendern(feld, wert, opt)   feld: schrift | groesse | farbe | zeilenhoehe; opt.vorlage, opt.still (ohne Meldung),
                                 opt.zusammen (gehört zum vorigen Schritt, z. B. solange man am Drehregler zieht)
     LW.SCHRIFTEN                die Schriften, die das Werkzeug kennt */
  LW.SCHRIFTEN = ['Inter', 'Century Gothic', 'TeX Gyre Adventor', 'Source Serif 4', 'Zilla Slab', 'Atkinson Hyperlegible', 'Poppins', 'Barlow Condensed', 'IBM Plex Mono'].concat(['Questrial', 'Didact Gothic', 'Mulish', 'Nunito', 'Quicksand', 'Comfortaa', 'Lexend', 'Jost', 'Lato', 'Open Sans', 'Source Sans 3', 'Work Sans', 'Lora', 'Merriweather', 'Crimson Pro', 'Caveat', 'Patrick Hand', 'Schoolbell', 'Fraunces', 'Playfair Display', 'Abril Fatface', 'Nunito Sans', 'Belleza', 'Cinzel']);
  /* Runde 3: Schriftdateien (Nebendateien unter schriften/, Quelle P/schriften-neu). Für den Bildschirm sorgt @font-face in 00-kopf.html
     (lädt erst, wenn ein Text die Schrift braucht); für das PDF holt der Export die Datei mit LW.holeDatei(pfad).
     kursiv / fettKursiv null: es gibt keinen eigenen Schnitt, die Schrift wird künstlich geneigt. format: 'ttf' oder 'otf' (CFF). */
  LW.SCHRIFT_DATEIEN = {
    'Century Gothic': { normal: 'schriften/centurygothic.ttf', fett: 'schriften/centurygothic_bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    'TeX Gyre Adventor': { normal: 'schriften/texgyreadventor/texgyreadventor-regular.otf', fett: 'schriften/texgyreadventor/texgyreadventor-bold.otf', kursiv: 'schriften/texgyreadventor/texgyreadventor-italic.otf', fettKursiv: null, format: 'otf' },
    'Source Serif 4': { normal: 'schriften/sourceserif4/SourceSerif4-Regular.ttf', fett: 'schriften/sourceserif4/SourceSerif4-Bold.ttf', kursiv: 'schriften/sourceserif4/SourceSerif4-It.ttf', fettKursiv: null, format: 'ttf' },
    'Zilla Slab': { normal: 'schriften/zillaslab/ZillaSlab-Regular.ttf', fett: 'schriften/zillaslab/ZillaSlab-Bold.ttf', kursiv: 'schriften/zillaslab/ZillaSlab-Italic.ttf', fettKursiv: null, format: 'ttf' },
    'Atkinson Hyperlegible': { normal: 'schriften/atkinsonhyperlegible/AtkinsonHyperlegible-Regular.ttf', fett: 'schriften/atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf', kursiv: 'schriften/atkinsonhyperlegible/AtkinsonHyperlegible-Italic.ttf', fettKursiv: null, format: 'ttf' },
    'Poppins': { normal: 'schriften/poppins/Poppins-Regular.ttf', fett: 'schriften/poppins/Poppins-Bold.ttf', kursiv: 'schriften/poppins/Poppins-Italic.ttf', fettKursiv: null, format: 'ttf' },
    'Barlow Condensed': { normal: 'schriften/barlowcondensed/BarlowCondensed-Regular.ttf', fett: 'schriften/barlowcondensed/BarlowCondensed-Bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    'IBM Plex Mono': { normal: 'schriften/ibmplexmono/IBMPlexMono-Regular.ttf', fett: 'schriften/ibmplexmono/IBMPlexMono-Bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    /* 29.11.2026: 20 freie Google-Schriften (OFL, Schoolbell Apache 2.0), Wunsch David */
    'Questrial': { normal: 'schriften/questrial/Questrial-Regular.ttf', fett: null, kursiv: null, fettKursiv: null, format: 'ttf' },
    'Didact Gothic': { normal: 'schriften/didactgothic/DidactGothic-Regular.ttf', fett: null, kursiv: null, fettKursiv: null, format: 'ttf' },
    'Mulish': { normal: 'schriften/mulish/Mulish-Regular.ttf', fett: 'schriften/mulish/Mulish-Bold.ttf', kursiv: 'schriften/mulish/Mulish-Italic.ttf', fettKursiv: 'schriften/mulish/Mulish-BoldItalic.ttf', format: 'ttf' },
    'Nunito': { normal: 'schriften/nunito/Nunito-Regular.ttf', fett: 'schriften/nunito/Nunito-Bold.ttf', kursiv: 'schriften/nunito/Nunito-Italic.ttf', fettKursiv: 'schriften/nunito/Nunito-BoldItalic.ttf', format: 'ttf' },
    'Quicksand': { normal: 'schriften/quicksand/Quicksand-Regular.ttf', fett: 'schriften/quicksand/Quicksand-Bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    'Comfortaa': { normal: 'schriften/comfortaa/Comfortaa-Regular.ttf', fett: 'schriften/comfortaa/Comfortaa-Bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    'Lexend': { normal: 'schriften/lexend/Lexend-Regular.ttf', fett: 'schriften/lexend/Lexend-Bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    /* 30.11.2026: Jost (OFL), Ersatz für Futura im Blatt-Design Bauhaus (E15 c, aenderungen/arbeitsblatt-designs) */
    'Jost': { normal: 'schriften/jost/Jost-Regular.ttf', fett: 'schriften/jost/Jost-Bold.ttf', kursiv: 'schriften/jost/Jost-Italic.ttf', fettKursiv: 'schriften/jost/Jost-BoldItalic.ttf', format: 'ttf' },
    /* 30.11.2026: Ersatzschriften (OFL) für Blatt-Designs Etappe 3 (E15 c): Nunito Sans statt Avenir Next (Liquid), Belleza statt Optima (Mandala, nur ein Schnitt), Cinzel statt Copperplate (Neodeco, ohne Kursiv); Arial Rounded (3D) wird Nunito */
    'Nunito Sans': { normal: 'schriften/nunitosans/NunitoSans-Regular.ttf', fett: 'schriften/nunitosans/NunitoSans-Bold.ttf', kursiv: 'schriften/nunitosans/NunitoSans-Italic.ttf', fettKursiv: 'schriften/nunitosans/NunitoSans-BoldItalic.ttf', format: 'ttf' },
    'Belleza': { normal: 'schriften/belleza/Belleza-Regular.ttf', format: 'ttf' },
    'Cinzel': { normal: 'schriften/cinzel/Cinzel-Regular.ttf', fett: 'schriften/cinzel/Cinzel-Bold.ttf', format: 'ttf' },
    'Lato': { normal: 'schriften/lato/Lato-Regular.ttf', fett: 'schriften/lato/Lato-Bold.ttf', kursiv: 'schriften/lato/Lato-Italic.ttf', fettKursiv: 'schriften/lato/Lato-BoldItalic.ttf', format: 'ttf' },
    'Open Sans': { normal: 'schriften/opensans/OpenSans-Regular.ttf', fett: 'schriften/opensans/OpenSans-Bold.ttf', kursiv: 'schriften/opensans/OpenSans-Italic.ttf', fettKursiv: 'schriften/opensans/OpenSans-BoldItalic.ttf', format: 'ttf' },
    'Source Sans 3': { normal: 'schriften/sourcesans3/SourceSans3-Regular.ttf', fett: 'schriften/sourcesans3/SourceSans3-Bold.ttf', kursiv: 'schriften/sourcesans3/SourceSans3-Italic.ttf', fettKursiv: 'schriften/sourcesans3/SourceSans3-BoldItalic.ttf', format: 'ttf' },
    'Work Sans': { normal: 'schriften/worksans/WorkSans-Regular.ttf', fett: 'schriften/worksans/WorkSans-Bold.ttf', kursiv: 'schriften/worksans/WorkSans-Italic.ttf', fettKursiv: 'schriften/worksans/WorkSans-BoldItalic.ttf', format: 'ttf' },
    'Lora': { normal: 'schriften/lora/Lora-Regular.ttf', fett: 'schriften/lora/Lora-Bold.ttf', kursiv: 'schriften/lora/Lora-Italic.ttf', fettKursiv: 'schriften/lora/Lora-BoldItalic.ttf', format: 'ttf' },
    'Merriweather': { normal: 'schriften/merriweather/Merriweather-Regular.ttf', fett: 'schriften/merriweather/Merriweather-Bold.ttf', kursiv: 'schriften/merriweather/Merriweather-Italic.ttf', fettKursiv: 'schriften/merriweather/Merriweather-BoldItalic.ttf', format: 'ttf' },
    'Crimson Pro': { normal: 'schriften/crimsonpro/CrimsonPro-Regular.ttf', fett: 'schriften/crimsonpro/CrimsonPro-Bold.ttf', kursiv: 'schriften/crimsonpro/CrimsonPro-Italic.ttf', fettKursiv: 'schriften/crimsonpro/CrimsonPro-BoldItalic.ttf', format: 'ttf' },
    'Caveat': { normal: 'schriften/caveat/Caveat-Regular.ttf', fett: 'schriften/caveat/Caveat-Bold.ttf', kursiv: null, fettKursiv: null, format: 'ttf' },
    'Patrick Hand': { normal: 'schriften/patrickhand/PatrickHand-Regular.ttf', fett: null, kursiv: null, fettKursiv: null, format: 'ttf' },
    'Schoolbell': { normal: 'schriften/schoolbell/Schoolbell-Regular.ttf', fett: null, kursiv: null, fettKursiv: null, format: 'ttf' },
    'Fraunces': { normal: 'schriften/fraunces/Fraunces-Regular.ttf', fett: 'schriften/fraunces/Fraunces-Bold.ttf', kursiv: 'schriften/fraunces/Fraunces-Italic.ttf', fettKursiv: 'schriften/fraunces/Fraunces-BoldItalic.ttf', format: 'ttf' },
    'Playfair Display': { normal: 'schriften/playfairdisplay/PlayfairDisplay-Regular.ttf', fett: 'schriften/playfairdisplay/PlayfairDisplay-Bold.ttf', kursiv: 'schriften/playfairdisplay/PlayfairDisplay-Italic.ttf', fettKursiv: 'schriften/playfairdisplay/PlayfairDisplay-BoldItalic.ttf', format: 'ttf' },
    'Abril Fatface': { normal: 'schriften/abrilfatface/AbrilFatface-Regular.ttf', fett: null, kursiv: null, fettKursiv: null, format: 'ttf' }
  };
  /* Century Gothic wurde bis Runde 2 mit Inter gezeichnet: 01-lib-eingebettet.js meldet die eingebetteten Inter-Bytes auch unter dem Namen
     «Century Gothic» an (FontFace mit __lwEingebettet). Diese Ersatz-Anmeldung nehmen wir wieder heraus, damit die echte Schrift aus @font-face gilt. */
  function ersatzCenturyGothicWeg() {
    if (!document.fonts || !document.fonts.forEach) return;
    var weg = [];
    try { document.fonts.forEach(function (f) { if (f.__lwEingebettet && String(f.family).replace(/["']/g, '') === 'Century Gothic') weg.push(f); }); } catch (e) { return; }
    weg.forEach(function (f) { try { document.fonts.delete(f); } catch (e) { /* bleibt */ } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(ersatzCenturyGothicWeg, 0); }); else setTimeout(ersatzCenturyGothicWeg, 0);
  var zielGemerkt = null, zielDoc = null;
  function merkeZiel() {
    var d = LW.zustand.doc;
    if (!d) { zielGemerkt = null; zielDoc = null; return; }
    if (zielDoc !== d.id) { zielDoc = d.id; zielGemerkt = null; }
    var akt = null; try { akt = LW.aktuelleVorlage(); } catch (e) { akt = null; }
    if (akt && d.vorlagen[akt]) zielGemerkt = akt;
    if (zielGemerkt && !d.vorlagen[zielGemerkt]) zielGemerkt = null;
  }
  LW.zielVorlage = function () {
    var d = LW.zustand.doc; if (!d) return null;
    merkeZiel();
    return zielGemerkt;
  };
  function zielAktiv() {
    if (!LW.zustand.doc) return 'Öffne zuerst ein Dokument.';
    if (LW.zustand.modus !== 'bearbeiten') return 'Nur im Modus «Bearbeiten» möglich.';
    if (imLernpfadText()) return LW.direkt && LW.direkt.aktiv() ? true : LP_GRUND;   // M-06: Formatvorlagen gibt es im Lernpfad-Text nicht; markierter Text geht (Band: Knopf gilt dann für den Text)
    return LW.zielVorlage() ? true : 'Setze zuerst die Schreibmarke in einen Text.';
  }
  LW.vorlageAbsaetze = function (id) { var n = 0; LW.alleBloecke(function (b) { if (b.typ === 'absatz' && b.vorlage === id) n += 1; }); return n; };
  var FELDER = {
    schrift: { name: 'Schriftart', pruefe: function (w) { return LW.SCHRIFTEN.indexOf(w) >= 0 ? w : null; }, zeige: function (w) { return w; } },
    groesse: { name: 'Schriftgrösse', pruefe: function (w) { w = parseFloat(w); return isNaN(w) ? null : Math.max(1, Math.min(96, Math.round(w * 2) / 2)); }, zeige: function (w) { return String(w).replace('.', ',') + ' pt'; } },
    farbe: { name: 'Schriftfarbe', pruefe: function (w) { return typeof w === 'string' && /^#[0-9a-fA-F]{6}$/.test(w) ? w.toUpperCase() : null; }, zeige: function () { return ''; } },
    zeilenhoehe: { name: 'Zeilenabstand', pruefe: function (w) { w = parseFloat(w); return isNaN(w) ? null : Math.max(1, Math.min(2.5, Math.round(w * 100) / 100)); }, zeige: function (w) { return String(w).replace('.', ','); } }
  };
  var letzteAenderung = null, hinweisToast = null;
  LW.vorlageAendern = function (feld, wert, opt) {
    opt = opt || {};
    var F = FELDER[feld], d = LW.zustand.doc;
    if (!F || !d) return false;
    var id = opt.vorlage && d.vorlagen[opt.vorlage] ? opt.vorlage : LW.zielVorlage();
    if (!id && imLernpfadText()) { ui.toast(LP_GRUND, 'hinweis'); return false; }   // M-06
    if (!id) { ui.toast('Setze zuerst die Schreibmarke in einen Text.', 'hinweis'); return false; }
    var w = F.pruefe(wert);
    if (w == null) { ui.toast('Dieser Wert geht für «' + F.name + '» nicht.', 'hinweis'); return false; }
    var v = d.vorlagen[id];
    if ((LW.vorlageWerte ? LW.vorlageWerte(d, id)[feld] : v[feld]) === w) return true;   /* K-05a: gleich dem (geerbten) Wert = keine Änderung; geschrieben wird in die Vorlage selbst */
    var titel = F.name + ' der Formatvorlage «' + v.name + '»';
    /* Mehrere Schritte kurz nacheinander am selben Wert (Drehen, Mausrad, Pfeiltasten) sind EIN Schritt für «Rückgängig». */
    var st = LW.verlaufStand(), jetzt = Date.now();
    var anh = !!(letzteAenderung && letzteAenderung.schluessel === feld + '|' + id + '|' + d.id && (opt.zusammen || jetzt - letzteAenderung.zeit < 1500) &&
      st.rueck === letzteAenderung.rueck && st.vor === 0 && st.letzter === titel);
    var ok = LW.aendern(titel, function (doc) { doc.vorlagen[id][feld] = w; }, { seiten: [], anhaengen: anh });
    if (!ok) return false;
    zielGemerkt = id;
    letzteAenderung = { schluessel: feld + '|' + id + '|' + d.id, zeit: jetzt, rueck: LW.verlaufStand().rueck };
    if (!opt.still) {
      var n = LW.vorlageAbsaetze(id);
      if (hinweisToast && hinweisToast.parentNode) hinweisToast.remove();
      var gezeigt = F.zeige(w);
      hinweisToast = ui.toast(F.name + (gezeigt ? ' ' + gezeigt : '') + ': ändert ' + (n === 1 ? 'den einen Absatz' : 'alle ' + n + ' Absätze') + ' mit der Formatvorlage «' + v.name + '».', 'hinweis');
    }
    return true;
  };
  [['schrift', 'vorlage.schrift'], ['groesse', 'vorlage.groesse'], ['farbe', 'vorlage.farbe'], ['zeilenhoehe', 'vorlage.zeilenhoehe']].forEach(function (x) {
    LW.befehl(x[1], { titel: FELDER[x[0]].name + ' der Formatvorlage', versteckt: true, aktiv: x[0] === 'zeilenhoehe' ? function () { return imLernpfadText() ? LP_GRUND : zielAktiv(); } : zielAktiv,   // M-06
      ausfuehren: function (wert) {
        if (wert == null) { ui.toast('«' + FELDER[x[0]].name + '» stellst du im Menüband unter «Start» ein.', 'hinweis'); return false; }
        if (typeof wert === 'object') return LW.vorlageAendern(x[0], wert.wert, { zusammen: !!wert.zusammen });
        return LW.vorlageAendern(x[0], wert);
      } });
  });
  LW.an('auswahl', merkeZiel); LW.an('doc-geladen', function () { zielGemerkt = null; letzteAenderung = null; merkeZiel(); });

  /* ---------- Ausrichtung als ein Knopf mit Auswahl (Menüband) ---------- */
  LW.befehl('text.ausrichtung', { titel: 'Ausrichtung', versteckt: true, aktiv: imText,
    ausfuehren: function (art) {
      if (['links', 'mitte', 'rechts'].indexOf(art) < 0) { ui.toast('Die Ausrichtung wählst du im Menüband unter «Start».', 'hinweis'); return false; }
      return LW.fuehreAus('text.aus-' + art);
    } });
  LW.aktuelleAusrichtung = function () {
    var a = E.auswahl(), f = a.blockIds[0] && LW.block(a.blockIds[0]);
    return f && f.block.typ === 'absatz' ? LW.blockAusrichtung(f.block) : null;
  };

  /* ---------- Zwischenablage (Menüband): dieselben Wege wie im Rechtsklick-Menü ---------- */
  LW.befehl('bearbeiten.ausschneiden', { titel: 'Ausschneiden', kuerzel: '⌘X', versteckt: true, aktiv: mitMarkierung,
    ausfuehren: function () { return E.domBefehl('Ausschneiden', function () { document.execCommand('cut'); }); } });
  LW.befehl('bearbeiten.kopieren', { titel: 'Kopieren', kuerzel: '⌘C', versteckt: true,
    aktiv: function () {
      if (!LW.zustand.doc) return 'Öffne zuerst ein Dokument.';
      return E.auswahl().text ? true : 'Markiere zuerst Text.';
    },
    ausfuehren: function () { var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      if (!ok) ui.toast('Kopieren über den Knopf erlaubt der Browser hier nicht. Drück ⌘C (Windows: Ctrl+C).', 'hinweis');
      return ok; } });
  LW.befehl('bearbeiten.einfuegen', { titel: 'Einfügen', kuerzel: '⌘V', versteckt: true, aktiv: imText,
    ausfuehren: function () {
      /* Der Browser gibt einer Seite die Zwischenablage nur über das Tastenkürzel. Wo er es doch erlaubt, läuft das Einfügen über denselben Weg wie ⌘V. */
      var ok = false; try { ok = document.execCommand('paste'); } catch (e) { ok = false; }
      if (!ok) ui.toast('Einfügen über den Knopf erlaubt der Browser nicht. Drück ⌘V (Windows: Ctrl+V).', 'hinweis');
      return ok;
    } });

  function zahlFeld(label, wert, min, max, schritt, beiAenderung) {
    var i = el('input', { class: 'lw-eingabe', type: 'number', min: min, max: max, step: schritt, value: wert });
    i.addEventListener('change', function () { var z = parseFloat(i.value); if (isNaN(z)) return; beiAenderung(Math.max(min, Math.min(max, z))); });
    return el('label', { class: 'lw-feld' }, [el('span', { text: label }), i]);
  }
  /* Runde 3: Zahl, die auch leer sein darf (leer = nicht gesetzt) */
  function zahlFeldLeer(label, wert, min, max, schritt, beiAenderung, feld) {
    var i = el('input', { class: 'lw-eingabe', type: 'number', min: min, max: max, step: schritt, value: wert == null || wert === '' ? '' : String(wert), data: { feld: feld || '' } });
    i.addEventListener('change', function () {
      if (String(i.value).trim() === '') { beiAenderung(0); return; }
      var z = parseFloat(i.value); if (isNaN(z)) return;
      z = Math.max(min, Math.min(max, Math.round(z * 100) / 100)); if (String(z) !== i.value) i.value = String(z);
      beiAenderung(z);
    });
    return el('label', { class: 'lw-feld' }, [el('span', { text: label }), i]);
  }
  function auswahlFeld(optionen, wert, beiAenderung, feld) {
    var s = el('select', { class: 'lw-auswahl', data: { feld: feld || '' } }, optionen.map(function (o) {
      var op = el('option', { value: o[0], text: o[1] }); if (String(wert) === o[0]) op.selected = true; return op;
    }));
    s.addEventListener('change', function () { beiAenderung(s.value); });
    return s;
  }
  /* Farbe für Linie oder Fläche: eine Rolle des Designs ('@akzent'), ein Ton des Vorlagenpakets ('~ton') oder eine eigene Farbe ('#RRGGBB') */
  function farbWahl(doc, wert, beiAenderung, feld) {
    var opt = LW.FARBROLLEN.map(function (r) { return ['@' + r[0], r[1] + ' (aus dem Design)']; });
    var toene = LW.stil(doc, 'toene') || {};
    Object.keys(toene).forEach(function (k) { opt.push(['~' + k, 'Ton «' + k + '» der Vorlage']); });
    opt.push(['eigen', 'Eigene Farbe']);
    var eigen = typeof wert === 'string' && wert.charAt(0) === '#';
    var sel = auswahlFeld(opt, eigen ? 'eigen' : (wert || '@akzent'), function (w) { if (w === 'eigen') { farbe.hidden = false; beiAenderung(farbe.value.toUpperCase()); } else { farbe.hidden = true; beiAenderung(w); } }, feld);
    var farbe = el('input', { type: 'color', class: 'lw-eingabe', value: (LW.stilFarbe(doc, wert, '#C49A6C')).toLowerCase(), 'aria-label': 'Eigene Farbe wählen', data: { feld: (feld || '') + '-eigen' } });
    farbe.hidden = !eigen;
    farbe.addEventListener('change', function () { beiAenderung(farbe.value.toUpperCase()); });
    return el('span', { class: 'lw-vorlagen-farbwahl' }, [sel, farbe]);
  }
  LW.befehl('vorlagen.verwalten', {
    titel: 'Formatvorlagen', funktion: 'W17',
    aktiv: function () { return LW.zustand.doc ? (LW.zustand.modus === 'bearbeiten' ? true : 'Nur im Modus «Bearbeiten» möglich.') : 'Öffne zuerst ein Dokument.'; },
    ausfuehren: function () {
      E.syncAusDom();
      var gemerkt = E.merkeAuswahl();
      var gewaehlt = LW.aktuelleVorlage() || 'standard';
      var liste = el('div', { class: 'lw-vorlagen-liste', role: 'listbox', 'aria-label': 'Formatvorlagen' });
      var form = el('div', { class: 'lw-vorlagen-form' });
      function setze(feld, wert, titel) {
        /* wert undefined: Feld entfernen (Runde 3: die neuen Felder sind freiwillig, «aus» heisst «nicht gesetzt») */
        LW.aendern(titel || 'Formatvorlage ändern', function (doc) { if (wert === undefined) delete doc.vorlagen[gewaehlt][feld]; else doc.vorlagen[gewaehlt][feld] = wert; }, { seiten: [] });
        zeichneListe();
      }
      /* ---------- Runde 3: weitere Merkmale (Vertrag 1). Jede Gruppe aufklappbar; offen, wenn die Vorlage dort etwas gesetzt hat. ---------- */
      function erweitert(v) {
        var doc = LW.zustand.doc;
        function gruppe(titel, offen, kinder, id) {
          var d = el('details', { class: 'lw-vorlagen-mehr', data: { gruppe: id } }, [el('summary', { text: titel })].concat([el('div', { class: 'lw-feldgruppe' }, kinder)]));
          if (offen) d.open = true;
          return d;
        }
        /* Ausrichtung und Zeichen */
        var aus = auswahlFeld([['', 'Linksbündig (Vorgabe)'], ['mitte', 'Zentriert'], ['rechts', 'Rechtsbündig'], ['block', 'Blocksatz']], v.ausrichtung || '', function (w) { setze('ausrichtung', w || undefined, 'Ausrichtung der Formatvorlage'); }, 'ausrichtung');
        var versal = auswahlFeld([['', 'Normal'], ['gross', 'Grossbuchstaben'], ['kapitaelchen', 'Kapitälchen']], v.versal || '', function (w) { setze('versal', w || undefined, 'Schreibweise der Formatvorlage'); }, 'versal');
        var unter = el('input', { type: 'checkbox', data: { feld: 'unterstrichen' } }); unter.checked = v.unterstrichen === true;
        unter.addEventListener('change', function () { setze('unterstrichen', unter.checked ? true : undefined, 'Unterstreichung der Formatvorlage'); });
        var zeichenKinder = [
          el('label', { class: 'lw-feld' }, [el('span', { text: 'Ausrichtung' }), aus]),
          el('label', { class: 'lw-feld' }, [el('span', { text: 'Schreibweise' }), versal]),
          zahlFeldLeer('Zeichenabstand (pt, auch weniger als 0)', v.laufweite, -5, 20, 0.1, function (z) { setze('laufweite', z || undefined, 'Zeichenabstand der Formatvorlage'); }, 'laufweite'),
          el('label', { class: 'lw-feld lw-feld--zeile' }, [unter, el('span', { text: 'Unterstrichen' })])];
        /* Runde 7, NK-02: Satzqualität (ENTWURF): ausgewogene Zeilen und Silbentrennung für diese Vorlage */
        var satz = el('input', { type: 'checkbox', data: { feld: 'satzqualitaet' } }); satz.checked = v.satzqualitaet === true;
        satz.addEventListener('change', function () { setze('satzqualitaet', satz.checked ? true : undefined, 'Satzqualität der Formatvorlage'); });
        zeichenKinder.push(el('label', { class: 'lw-feld lw-feld--zeile' }, [satz, el('span', { text: 'Satzqualität: ausgewogene Zeilen und Silbentrennung' })]));
        if (+v.ebene >= 1) {
          zeichenKinder.push(el('label', { class: 'lw-feld' }, [el('span', { text: 'Nummerierung der Überschrift' }),
            auswahlFeld([['', 'Keine'], ['1', '1, 2, 3 (Stufe 1)'], ['1.1', '1.1, 1.2 (Stufe 2)'], ['1.1.1', '1.1.1 (Stufe 3)'], ['1.1.1.1', '1.1.1.1 (Stufe 4)']], v.nummer || '', function (w) { setze('nummer', w || undefined, 'Nummerierung der Formatvorlage'); }, 'nummer')]));
        }
        form.appendChild(gruppe('Ausrichtung und Schreibweise', !!(v.ausrichtung || v.versal || v.laufweite || v.unterstrichen || v.nummer || v.satzqualitaet), zeichenKinder, 'zeichen'));
        /* Einzüge */
        form.appendChild(gruppe('Einzüge', !!(v.einzugLinks || v.einzugRechts || v.einzugErste), [
          zahlFeldLeer('Einzug links (mm)', v.einzugLinks, 0, 100, 0.5, function (z) { setze('einzugLinks', z || undefined, 'Einzug der Formatvorlage'); }, 'einzugLinks'),
          zahlFeldLeer('Einzug rechts (mm)', v.einzugRechts, 0, 180, 0.5, function (z) { setze('einzugRechts', z || undefined, 'Einzug der Formatvorlage'); }, 'einzugRechts'),
          zahlFeldLeer('Erste Zeile (mm; weniger als 0 = hängend)', v.einzugErste, -50, 50, 0.5, function (z) { setze('einzugErste', z || undefined, 'Einzug der Formatvorlage'); }, 'einzugErste')
        ], 'einzug'));
        /* Linien und Fläche */
        var linien = [['linieUnten', 'Linie unten'], ['linieOben', 'Linie oben'], ['linieLinks', 'Linie links']].map(function (x) {
          var l = v[x[0]] && typeof v[x[0]] === 'object' ? v[x[0]] : null;
          var an = el('input', { type: 'checkbox', data: { feld: x[0] } }); an.checked = !!l;
          var cur = l || { breite: 1, farbe: '@akzent', abstand: 2, stil: 'voll' };
          function neu(teil, w) { var o = JSON.parse(JSON.stringify(cur)); o[teil] = w; setze(x[0], o, x[1] + ' der Formatvorlage'); }
          an.addEventListener('change', function () { setze(x[0], an.checked ? JSON.parse(JSON.stringify(cur)) : undefined, x[1] + ' der Formatvorlage'); zeichneForm(); });
          var kinder = [el('label', { class: 'lw-feld lw-feld--zeile' }, [an, el('span', { text: x[1] })])];
          if (l) kinder.push(
            zahlFeldLeer('Stärke (pt)', l.breite, 0.25, 12, 0.25, function (z) { neu('breite', z || 0.25); }, x[0] + '-breite'),
            el('label', { class: 'lw-feld' }, [el('span', { text: 'Farbe' }), farbWahl(doc, l.farbe, function (w) { neu('farbe', w); }, x[0] + '-farbe')]),
            zahlFeldLeer('Abstand zum Text (pt)', l.abstand, 0, 30, 0.5, function (z) { neu('abstand', z || 0); }, x[0] + '-abstand'),
            el('label', { class: 'lw-feld' }, [el('span', { text: 'Art' }), auswahlFeld([['voll', 'Durchgezogen'], ['gestrichelt', 'Gestrichelt']], l.stil === 'gestrichelt' ? 'gestrichelt' : 'voll', function (w) { neu('stil', w); }, x[0] + '-stil')]));
          return el('div', { class: 'lw-vorlagen-linie' }, kinder);
        });
        var flAn = el('input', { type: 'checkbox', data: { feld: 'flaeche' } }); flAn.checked = !!v.flaeche;
        flAn.addEventListener('change', function () { setze('flaeche', flAn.checked ? '@flaeche' : undefined, 'Fläche der Formatvorlage'); zeichneForm(); });
        var flKinder = [el('label', { class: 'lw-feld lw-feld--zeile' }, [flAn, el('span', { text: 'Fläche hinter dem Absatz' })])];
        if (v.flaeche) flKinder.push(el('label', { class: 'lw-feld' }, [el('span', { text: 'Farbe der Fläche' }), farbWahl(doc, v.flaeche, function (w) { setze('flaeche', w, 'Fläche der Formatvorlage'); }, 'flaeche-farbe')]));
        if (v.flaeche || v.linieUnten || v.linieOben || v.linieLinks) flKinder.push(zahlFeldLeer('Innenabstand (pt)', v.innen, 0, 30, 0.5, function (z) { setze('innen', z || undefined, 'Innenabstand der Formatvorlage'); }, 'innen'));
        form.appendChild(gruppe('Linien und Fläche', !!(v.flaeche || v.linieUnten || v.linieOben || v.linieLinks), linien.concat([el('div', { class: 'lw-vorlagen-linie' }, flKinder)]), 'linien'));
        /* K-10d: Grundlinienraster (näherungsweise, 06-modell.js). Das Feld anGrundlinie ist freiwillig; der Abstand gehört zum Dokument (doc.grundlinie). */
        if (v.art !== 'zeichen') {
          var wirk = (LW.vorlageWerte && LW.vorlageWerte(doc, gewaehlt)) || v, glAn = el('input', { type: 'checkbox', data: { feld: 'anGrundlinie' } }); glAn.checked = wirk.anGrundlinie === true;
          glAn.addEventListener('change', function () {
            var basis = v.basis && LW.vorlageWerte ? LW.vorlageWerte(doc, v.basis) : null;   // erbt die Basis «an», muss «aus» ausdrücklich gesetzt werden
            setze('anGrundlinie', glAn.checked ? true : (basis && basis.anGrundlinie === true ? false : undefined), 'Grundlinienraster der Formatvorlage'); zeichneForm();
          });
          var glKinder = [el('label', { class: 'lw-feld lw-feld--zeile' }, [glAn, el('span', { text: 'An Grundlinienraster ausrichten' })])];
          if (wirk.anGrundlinie === true) glKinder.push(zahlFeldLeer('Abstand der Grundlinien (pt, im ganzen Dokument)', LW.grundlinieAbstand ? LW.grundlinieAbstand(doc) : 12, 4, 48, 0.5, function (z) {
            if (z && LW.hilfslinien && LW.hilfslinien.setzeGrundAbstand) LW.hilfslinien.setzeGrundAbstand(z);
          }, 'grundlinieAbstand'));
          glKinder.push(el('p', { class: 'lw-leise', text: 'Näherung: Zeilenhöhe und Abstände dieser Vorlage werden auf den Rasterabstand gerundet. Das Raster zeigst du im Reiter Ansicht.' }));
          form.appendChild(gruppe('Grundlinienraster', wirk.anGrundlinie === true, glKinder, 'grundlinie'));
        }
      }
      /* aufgelöste Werte einer Vorlage (Basis-Kette, 06c-kaskade.js), sonst die Vorlage selbst */
      function vw(v) { return (v && LW.vorlageWerte && LW.vorlageWerte(LW.zustand.doc, v.id || gewaehlt)) || v; }
      function zeichneListe() {
        liste.textContent = '';
        /* E24 (Etappe 3, Bitte Opus A): Vorlagen des Blatt-Designs zuerst, wie in der Galerie im Band; ohne Design unverändert */
        (LW.blattDesign && LW.blattDesign.ordne ? LW.blattDesign.ordne(LW.vorlagenListe(), LW.zustand.doc) : LW.vorlagenListe()).forEach(function (v) {
          var b = el('button', { type: 'button', class: 'lw-vorlagen-eintrag', role: 'option', 'aria-selected': v.id === gewaehlt ? 'true' : 'false', data: { vorlage: v.id } },
            [el('span', { text: v.name, style: { fontWeight: vw(v).fett ? '700' : '400', fontStyle: vw(v).kursiv ? 'italic' : 'normal' } }), el('small', { text: vw(v).groesse + ' pt' })]);
          b.addEventListener('click', function () { gewaehlt = v.id; zeichneListe(); zeichneForm(); });
          liste.appendChild(b);
        });
      }
      function zeichneForm() {
        var v0 = LW.zustand.doc.vorlagen[gewaehlt];
        form.textContent = '';
        if (!v0) return;
        var v = vw(v0);   // Wunsch Mitarbeiter 1: Felder zeigen die aufgelösten Werte (abgeleitete Vorlage, Feld basis); Ändern setzt den eigenen Wert
        var name = el('input', { class: 'lw-eingabe', type: 'text', value: v.name, data: { feld: 'name' } });
        name.addEventListener('change', function () { if (name.value.trim()) setze('name', name.value.trim(), 'Formatvorlage umbenennen'); });
        var fett = el('input', { type: 'checkbox', data: { feld: 'fett' } }); fett.checked = !!v.fett;
        fett.addEventListener('change', function () { setze('fett', fett.checked); });
        var kursiv = el('input', { type: 'checkbox', data: { feld: 'kursiv' } }); kursiv.checked = !!v.kursiv;
        kursiv.addEventListener('change', function () { setze('kursiv', kursiv.checked); });
        var farbe = el('input', { type: 'color', class: 'lw-eingabe', value: /^#[0-9a-fA-F]{6}$/.test(v.farbe) ? v.farbe : '#2C100E', data: { feld: 'farbe' } });
        farbe.addEventListener('change', function () { setze('farbe', farbe.value); });
        var ebeneSel = el('select', { class: 'lw-auswahl', data: { feld: 'ebene' } }, [['0', 'Kein Titel'], ['1', 'Überschrift Stufe 1'], ['2', 'Überschrift Stufe 2'], ['3', 'Überschrift Stufe 3'], ['4', 'Überschrift Stufe 4']].map(function (o) {
          var op = el('option', { value: o[0], text: o[1] }); if (String(v.ebene || 0) === o[0]) op.selected = true; return op;
        }));
        ebeneSel.addEventListener('change', function () { setze('ebene', parseInt(ebeneSel.value, 10)); });
        var gr = zahlFeld('Schriftgrösse (pt)', v.groesse, 1, 96, 0.5, function (z) { setze('groesse', z); });
        gr.querySelector('input').setAttribute('data-feld', 'groesse');
        /* Runde 3: Schriftart auch hier (bisher nur im Menüband) */
        var schriften = LW.SCHRIFTEN.slice(); if (v.schrift && schriften.indexOf(v.schrift) < 0) schriften.push(v.schrift);
        var schriftSel = auswahlFeld(schriften.map(function (n) { return [n, n]; }), v.schrift || 'Inter', function (w) { setze('schrift', w, 'Schriftart der Formatvorlage'); }, 'schrift');
        form.appendChild(el('div', { class: 'lw-feldgruppe' }, [
          el('label', { class: 'lw-feld' }, [el('span', { text: 'Name' }), name]),
          el('label', { class: 'lw-feld' }, [el('span', { text: 'Schriftart' }), schriftSel]),
          gr,
          el('label', { class: 'lw-feld lw-feld--zeile' }, [fett, el('span', { text: 'Fett' })]),
          el('label', { class: 'lw-feld lw-feld--zeile' }, [kursiv, el('span', { text: 'Kursiv' })]),
          el('label', { class: 'lw-feld' }, [el('span', { text: 'Farbe' }), farbe]),
          zahlFeld('Zeilenhöhe', v.zeilenhoehe, 1, 2.5, 0.05, function (z) { setze('zeilenhoehe', z); }),
          zahlFeld('Abstand davor (pt)', v.davor, 0, 72, 1, function (z) { setze('davor', z); }),
          zahlFeld('Abstand danach (pt)', v.danach, 0, 72, 1, function (z) { setze('danach', z); }),
          el('label', { class: 'lw-feld' }, [el('span', { text: 'Rolle im Dokument' }), ebeneSel])
        ]));
        erweitert(v);
        var zahl = 0; LW.alleBloecke(function (b) { if (b.vorlage === gewaehlt) zahl += 1; });
        form.appendChild(el('p', { class: 'lw-leise', text: 'Verwendet in ' + zahl + (zahl === 1 ? ' Absatz' : ' Absätzen') + '. Änderungen gelten sofort im ganzen Dokument.' }));
        var zeile = el('div', { class: 'lw-knopfzeile' });
        zeile.appendChild(ui.knopf('Auf Auswahl anwenden', 'ghost', function () {
          if (!E.setzeAuswahl(gemerkt)) { ui.toast('Es ist kein Text ausgewählt.', 'hinweis'); return; }
          LW.fuehreAus('vorlage.setzen', gewaehlt); gemerkt = E.merkeAuswahl(); zeichneForm();
        }));
        if (!v.fest) zeile.appendChild(ui.knopf('Formatvorlage löschen', 'ghost', function () {
          var weg = gewaehlt;
          var okV = LW.aendern('Formatvorlage löschen', function (doc) {
            LW.alleBloecke(function (b) { if (b.vorlage === weg) b.vorlage = 'standard'; });
            delete doc.vorlagen[weg];
          });
          if (okV && ui.geloescht) ui.geloescht('Formatvorlage gelöscht.');   // nur nach einem Schritt, den «Rückgängig» zurücknimmt
          gewaehlt = 'standard'; zeichneListe(); zeichneForm();
        }));
        form.appendChild(zeile);
      }
      zeichneListe(); zeichneForm();
      var neuKnopf = ui.knopf('Neue Formatvorlage', 'ghost', function () {
        var basis = LW.zustand.doc.vorlagen[gewaehlt] || LW.zustand.doc.vorlagen.standard, id = LW.neueId('v');
        LW.aendern('Neue Formatvorlage', function (doc) {
          var v = JSON.parse(JSON.stringify(basis)); v.id = id; v.name = basis.name + ' (Kopie)'; v.fest = false; doc.vorlagen[id] = v;
        }, { seiten: [] });
        gewaehlt = id; zeichneListe(); zeichneForm();
        var n = form.querySelector('[data-feld="name"]'); if (n) { n.focus(); n.select(); }
      }, 'plus');
      ui.dialog({ titel: 'Formatvorlagen', breite: 720, klasse: 'lw-dialog--vorlagen', ohneEnter: true,
        inhalt: el('div', { class: 'lw-vorlagen' }, [el('div', { class: 'lw-vorlagen-spalte' }, [liste, neuKnopf]), form]),
        knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    }
  });
  LW.funktionEcht('W17', 'vorlagen.verwalten');

  /* ---------- W18 Format übertragen ---------- */
  var pinsel = null;
  function pinselAus() { if (pinsel) { pinsel = null; document.body.removeAttribute('data-pinsel'); LW.melde('auswahl'); } }
  LW.pinselAktiv = function () { return !!pinsel; };
  LW.befehl('format.uebertragen', {
    titel: 'Format übertragen', funktion: 'W18', aktiv: imText,
    gedrueckt: function () { return !!pinsel; },
    ausfuehren: function () {
      if (pinsel && !pinsel.dauer && Date.now() - pinsel.seit < 600) {   // Doppelklick auf den Knopf: Pinsel bleibt an
        pinsel.dauer = true;
        ui.toast('Format übertragen bleibt an: Du kannst mehrere Stellen nacheinander formatieren. Esc oder ein Klick auf den Knopf beendet es.', 'hinweis');
        LW.melde('auswahl'); return true;
      }
      if (pinsel) { pinselAus(); return true; }
      E.syncAusDom();
      var a = E.auswahl(), f = a.blockIds[0] && LW.block(a.blockIds[0]);
      if (!f || f.block.typ !== 'absatz') { ui.toast('Setze die Schreibmarke zuerst in den Text, dessen Format du übernehmen willst.', 'hinweis'); return false; }
      var k = a.range.startContainer; k = k.nodeType === 3 ? k.parentNode : k;
      var m = k.closest('mark'), fm = k.closest('span[data-fmt]');
      pinsel = {
        seit: Date.now(), dauer: false,
        vorlage: f.block.vorlage, liste: f.block.liste ? JSON.parse(JSON.stringify(f.block.liste)) : null, ausrichtung: f.block.ausrichtung || null, rahmenlinie: f.block.rahmenlinie || null, flaeche: f.block.flaeche || null, flaecheArt: f.block.flaecheArt ? JSON.parse(JSON.stringify(f.block.flaecheArt)) : null, /* Farbeimer */ zeilenhoehe: f.block.zeilenhoehe || null, tabs: Array.isArray(f.block.tabs) ? JSON.parse(JSON.stringify(f.block.tabs)) : null,
        fmt: fm ? fm.getAttribute('style') : null,
        fett: !!k.closest('b'), kursiv: !!k.closest('i'), unter: !!k.closest('u'), marker: m ? m.getAttribute('data-farbe') : null
      };
      document.body.setAttribute('data-pinsel', 'an');
      ui.toast('Format aufgenommen. Markiere jetzt den Text, der es bekommen soll, oder klicke in ein Wort. Doppelklick auf den Knopf: für mehrere Stellen. Esc bricht ab.', 'hinweis');
      LW.melde('auswahl');
      return true;
    }
  });
  LW.pinselAnwenden = function () {
    if (!pinsel) return false;
    var p = pinsel, a = E.auswahl();
    if (!a.rahmenId || !a.blockIds.length) return false;
    if (!p.dauer) pinselAus();
    E.syncAusDom();
    a = E.auswahl();
    if (!a.text && a.range && a.range.collapsed) {   // nur geklickt: das Wort unter der Schreibmarke nehmen (wie in Word)
      try {
        var sl = window.getSelection(), k0 = a.range.startContainer, o0 = a.range.startOffset;
        if (k0.nodeType === 3) {
          var tx = k0.nodeValue, von = o0, bis = o0, wort = /[0-9A-Za-zÀ-ɏ]/;
          while (von > 0 && wort.test(tx.charAt(von - 1))) von -= 1;
          while (bis < tx.length && wort.test(tx.charAt(bis))) bis += 1;
          if (bis > von) { var wr = document.createRange(); wr.setStart(k0, von); wr.setEnd(k0, bis); sl.removeAllRanges(); sl.addRange(wr); a = E.auswahl(); }
        }
      } catch (err) { /* dann nur das Absatzformat */ }
    }
    // 1. Zeichenformat auf die Markierung (direkt im DOM), 2. Absatzformat im selben Schritt
    if (a.text) {
      var h = [];
      if (p.fett) h.push(['b']); if (p.kursiv) h.push(['i']); if (p.unter) h.push(['u']);
      if (p.marker) h.push(['mark', { 'data-farbe': p.marker }]);
      if (p.fmt) h.push(['span', { 'data-fmt': '1', style: p.fmt }]);   // direkte Schrift, Grösse, Farbe
      formatiere(a.range, { entferne: ['MARK', 'B', 'I', 'U', 'span[data-fmt]'], huellen: h });
    }
    Array.prototype.forEach.call(a.rahmenEl.children, function (kind) {
      if (a.blockIds.indexOf(kind.getAttribute('data-block')) < 0 || kind.tagName !== 'P') return;
      kind.setAttribute('data-vorlage', p.vorlage);
      if (p.liste) { kind.setAttribute('data-liste', p.liste.art); kind.setAttribute('data-ebene', String(p.liste.ebene || 0)); }
      else { kind.removeAttribute('data-liste'); kind.removeAttribute('data-ebene'); kind.removeAttribute('data-nr'); }
      if (p.ausrichtung) kind.setAttribute('data-aus', p.ausrichtung); else kind.removeAttribute('data-aus');
      if (p.rahmenlinie) kind.setAttribute('data-rl', p.rahmenlinie); else kind.removeAttribute('data-rl');   // D6
      if (p.zeilenhoehe) { kind.setAttribute('data-zh', String(p.zeilenhoehe)); kind.style.lineHeight = String(p.zeilenhoehe); } else { kind.removeAttribute('data-zh'); kind.style.lineHeight = ''; if (!kind.getAttribute('style')) kind.removeAttribute('style'); }
    });
    E.markiereSchmutzig(a.seitenId);
    var vorAbgleich = LW.verlaufStand();
    E.syncAusDom('Format übertragen');
    var nachAbgleich = LW.verlaufStand(), eigenerSchritt = nachAbgleich.letzter === 'Format übertragen' && nachAbgleich.vor === 0 && (nachAbgleich.rueck > vorAbgleich.rueck || vorAbgleich.letzter !== 'Format übertragen');
    /* Tabstopps gehen mit (Auftrag 29.11.2026): nach dem Abgleich (sonst stünden sie schon im Vorher-Stand). Hat der Abgleich einen Schritt
       «Format übertragen» angelegt, gehören sie dazu; sonst (am Text änderte sich nichts) ein eigener Schritt, nie an einen fremden angehängt. */
    var tabIds = a.blockIds.filter(function (id) { var f = LW.block(id); return f && f.block.typ === 'absatz' && JSON.stringify(f.block.tabs) !== JSON.stringify(p.tabs || undefined); });
    if (tabIds.length) {
      var tabAend = function () { tabIds.forEach(function (id) { var f = LW.block(id); if (!f) return; if (p.tabs) f.block.tabs = JSON.parse(JSON.stringify(p.tabs)); else delete f.block.tabs; }); };
      if (!eigenerSchritt || LW.aendern('Format übertragen', tabAend, { seiten: [a.seitenId], anhaengen: true }) === false) LW.aendern('Format übertragen', tabAend, { seiten: [a.seitenId] });
    }
    try { window.getSelection().collapseToEnd(); } catch (err) { /* egal */ }   // sonst deckt die schwebende Leiste die nächste Stelle zu
    return true;
  };
  LW.an('start', function () {
    var b = document.getElementById('lw-seiten');
    if (!b) return;
    b.addEventListener('mouseup', function () { if (pinsel) setTimeout(LW.pinselAnwenden, 0); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pinsel) { pinselAus(); ui.toast('Format übertragen abgebrochen.', 'hinweis'); } });
  });
  LW.funktionEcht('W18', 'format.uebertragen');
})();

/* ===== Tabulatoren wie in Word (Auftrag 29.11.2026) =====
   Modell: 06-modell.js (block.tabs, vorlage.tabs, doc.standardTab; im Text <span data-tab="1">\t</span>).
   Darstellung: Jeder Tab-Span wird ein nicht editierbarer Inline-Block, dessen Breite hier gemessen und gesetzt wird (in mm, darum zoomfest):
   links = bis zum Stopp, rechts/zentriert = der folgende Text endet am bzw. mittig um den Stopp, dezimal = am ersten Komma (oder Punkt) vor einer Ziffer.
   Füllzeichen als gepunktete, gestrichelte oder volle untere Linie des Spans (das PDF zeichnet Rahmenlinien, 40-export-pdf.js randSeiten).
   Vertikale Linie (art 'linie'): ein Strich über die Absatzhöhe an der Stelle, im Editor als Hintergrund des Absatzes, im PDF als eigenes Element.
   Ohne eigenen Stopp gilt der Standardabstand (doc.standardTab, Vorgabe 12,5 mm). Bei hängendem Einzug ist der linke Einzug ein Stopp (wie Word).
   Tab-Taste: setzt im Text einen Tabulator. In Listen und Tabellen bleibt sie, wie sie war (einrücken bzw. nächste Zelle), mit Umschalt geht der Fokus zurück.
   Schnittstelle LW.tabs: layout(wurzel, doc, opt), einfuegen(), dialog(), wahl()/setzeWahl(art), ARTEN, NAMEN, FUELL_NAMEN, ursprung(pEl).
   Befehle: tabs.dialog, tabs.setzen {pos, art, fuell}, tabs.verschieben {von, nach}, tabs.loeschen {pos}, tabs.alle-loeschen. */
(function () {
  'use strict';
  var LW = window.LW, E = LW.editor, ui = LW.ui, el = ui.el;
  var T = LW.tabs = {};
  var NAMEN = { links: 'Links', mitte: 'Zentriert', rechts: 'Rechts', dezimal: 'Dezimal', linie: 'Vertikale Linie' };
  var FUELL_NAMEN = { keine: 'Keine', punkte: 'Punkte ……', striche: 'Striche ----', linie: 'Linie ____' };
  T.ARTEN = ['links', 'mitte', 'rechts', 'dezimal', 'linie']; T.NAMEN = NAMEN; T.FUELL_NAMEN = FUELL_NAMEN;
  var MM_CSS = 96 / 25.4;
  function cmText(mm) { return (Math.round(mm / 10 * 100) / 100).toFixed(2).replace('.', ','); }
  T.cmText = cmText;
  function liesCm(t) { var z = parseFloat(String(t == null ? '' : t).replace(',', '.').replace(/[^0-9.\-]/g, '')); return isFinite(z) ? Math.round(z * 1000) / 100 : null; }   // cm-Text -> mm
  T.liesCm = liesCm;

  /* ---------- Messen ---------- */
  function massstab(e) { var s = e.closest('.lw-seite') || e, w = s.offsetWidth; return w > 0 ? s.getBoundingClientRect().width / w : 1; }   // Bildschirm-px je CSS-px (Zoom)
  /* Linker und rechter Rand des Textbereichs eines Absatzes in Bildschirm-px: Inhaltskante des umgebenden Rahmens (bzw. der Zelle) */
  T.ursprung = function (pEl) {
    var par = istZelle(pEl) ? pEl : pEl.parentNode; if (!par || !par.getBoundingClientRect) return null;   // Tabellenzelle: Text steht direkt im td
    var r = par.getBoundingClientRect(), cs = getComputedStyle(par), k = massstab(pEl);
    return { links: r.left + ((parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0)) * k,
      rechts: r.right - ((parseFloat(cs.borderRightWidth) || 0) + (parseFloat(cs.paddingRight) || 0)) * k, pxProMm: MM_CSS * k, k: k };
  };
  function istZelle(e) { return !!e && (e.tagName === 'TD' || e.tagName === 'TH'); }
  function blockIn(doc, id) {
    if (!id) return null;
    if (doc === LW.zustand.doc) { var f = LW.block(id); return f ? f.block : null; }
    var tr = null;
    (doc.seiten || []).forEach(function (s) { (s.rahmen || []).forEach(function (r) { if (!tr) LW.rahmenBloecke(r, doc).forEach(function (b) { if (b && b.id === id) tr = b; }); }); });
    return tr;
  }
  function segmentBreite(pEl, sp, naechste, dezimal) {
    var rg = document.createRange();
    rg.setStartAfter(sp);
    if (naechste) rg.setEndBefore(naechste); else rg.setEnd(pEl, pEl.childNodes.length);
    if (dezimal) {
      var tw = document.createTreeWalker(pEl, NodeFilter.SHOW_TEXT), n, gefunden = false;
      while ((n = tw.nextNode())) {
        if (!rg.intersectsNode(n) || n === sp.firstChild) continue;
        var m = /[,.](?=\d)/.exec(n.nodeValue);
        if (m) { rg.setEnd(n, m.index); gefunden = true; break; }
      }
      if (!gefunden && naechste) rg.setEndBefore(naechste);
    }
    var rc = rg.getBoundingClientRect();
    return rc.width || 0;
  }
  var FUELL_KL = ['lw-tab--punkte', 'lw-tab--striche', 'lw-tab--linie'];
  /* Breite als Klasse lw-tw-<n> (n = Breite in 1/20 mm) mit einer Regel in einem eigenen Stylesheet. Kein style-Attribut am Span: 10-editor.js
     (unsauber) zeichnet eine Seite neu, sobald ein Element im Absatz ein style-Attribut ohne data-fmt trägt. Klassen werden nicht gespeichert. */
  var breitenStil = null, breitenDa = {};
  function breiteKlasse(mm) {
    var n = Math.max(0, Math.round(mm * 20)), k = 'lw-tw-' + n;
    if (!breitenDa[n]) {
      if (!breitenStil) { breitenStil = document.createElement('style'); breitenStil.id = 'lw-tab-breiten'; document.head.appendChild(breitenStil); }
      breitenStil.appendChild(document.createTextNode('span[data-tab].' + k + '{width:' + (n / 20) + 'mm}\n')); breitenDa[n] = 1;
    }
    return k;
  }
  function setzeBreite(sp, mm) {
    var k = breiteKlasse(mm);
    Array.prototype.slice.call(sp.classList).forEach(function (c) { if (c.indexOf('lw-tw-') === 0 && c !== k) sp.classList.remove(c); });
    sp.classList.add(k);
    if (sp.hasAttribute('style')) sp.removeAttribute('style');
  }
  function layoutAbsatz(pEl, doc, opt, cache) {
    var spans = pEl.querySelectorAll('span[data-tab]');
    /* Tabellenzelle (Text direkt im td/th, ohne Absatz-Element): keine eigenen Stopps im Modell, es gelten die Standardtabstopps ab dem Zellrand (wie Word) */
    var block = istZelle(pEl) ? null : blockIn(doc, pEl.getAttribute('data-block'));
    var stopps = [];
    if (block) {
      if (Array.isArray(block.tabs)) stopps = LW.absatzTabs(doc, block);
      else { if (cache[block.vorlage] === undefined) cache[block.vorlage] = LW.absatzTabs(doc, block); stopps = cache[block.vorlage]; }
    }
    var balken = stopps.filter(function (s) { return s.art === 'linie'; });
    // alte Balken weg
    if (pEl.classList.contains('lw-tab-balken-an')) { pEl.classList.remove('lw-tab-balken-an'); pEl.style.backgroundImage = ''; pEl.style.backgroundSize = ''; pEl.style.backgroundPosition = ''; pEl.style.backgroundRepeat = ''; if (!pEl.getAttribute('style')) pEl.removeAttribute('style'); }
    Array.prototype.forEach.call(pEl.querySelectorAll(':scope > .lw-tab-balken'), function (b) { b.remove(); });
    if (!spans.length && !balken.length) return;
    var u = T.ursprung(pEl); if (!u || !(u.pxProMm > 0)) return;
    var ppm = u.pxProMm, std = LW.standardTab(doc), csP = getComputedStyle(pEl);
    var textStopps = stopps.filter(function (s) { return s.art !== 'linie'; });
    if ((parseFloat(csP.textIndent) || 0) < -0.5) {   // hängender Einzug: der linke Einzug ist ein Stopp
      var pr = pEl.getBoundingClientRect(), einz = (pr.left + (parseFloat(csP.paddingLeft) || 0) * u.k - u.links) / ppm;
      if (einz > 0.2 && !textStopps.some(function (s) { return Math.abs(s.pos - einz) < 0.3; })) textStopps = textStopps.concat([{ pos: einz, art: 'links', fuell: 'keine' }]).sort(function (a, b) { return a.pos - b.pos; });
    }
    var liste = Array.prototype.slice.call(spans);
    liste.forEach(function (sp) {
      if (sp.getAttribute('contenteditable') !== 'false') sp.setAttribute('contenteditable', 'false');
      if (!sp.classList.contains('lw-tab')) sp.classList.add('lw-tab');
      FUELL_KL.forEach(function (k) { sp.classList.remove(k); });
      setzeBreite(sp, 0);
    });
    var breiteMm = (u.rechts - u.links) / ppm;
    liste.forEach(function (sp, i) {
      var r = sp.getBoundingClientRect(), x = (r.left - u.links) / ppm, st = null;
      for (var j = 0; j < textStopps.length; j++) if (textStopps[j].pos > x + 0.05) { st = textStopps[j]; break; }
      var ziel, art = 'links', fuell = 'keine';
      if (st) { ziel = st.pos; art = st.art; fuell = st.fuell; }
      else { ziel = (Math.floor(Math.max(0, x) / std + 1e-6) + 1) * std; while (ziel <= x + 0.05) ziel += std; }
      var w = ziel - x;
      if (art !== 'links') {
        var seg = segmentBreite(pEl, sp, liste[i + 1] || null, art === 'dezimal') / ppm;
        w = art === 'mitte' ? ziel - x - seg / 2 : ziel - x - seg;
      }
      var platz = breiteMm - x - 0.3;
      if (w > platz) w = Math.max(0, platz);
      if (!(w > 0)) w = 0;
      setzeBreite(sp, w);
      if (fuell !== 'keine') sp.classList.add('lw-tab--' + fuell);
    });
    if (balken.length) {
      var prb = pEl.getBoundingClientRect(), kk = u.k;
      if (opt && opt.pdf) {
        if (getComputedStyle(pEl).position === 'static') pEl.style.position = 'relative';
        balken.forEach(function (b) {
          var e = document.createElement('span'); e.className = 'lw-tab-balken'; e.setAttribute('contenteditable', 'false'); e.setAttribute('aria-hidden', 'true');
          e.style.left = ((u.links + b.pos * ppm - prb.left) / kk) + 'px';
          pEl.appendChild(e);
        });
      } else {
        pEl.classList.add('lw-tab-balken-an');
        pEl.style.backgroundImage = balken.map(function () { return 'linear-gradient(currentColor,currentColor)'; }).join(',');
        pEl.style.backgroundSize = balken.map(function () { return '1px 100%'; }).join(',');
        pEl.style.backgroundPosition = balken.map(function (b) { return ((u.links + b.pos * ppm - prb.left) / kk).toFixed(2) + 'px 0'; }).join(',');
        pEl.style.backgroundRepeat = 'no-repeat';
      }
    }
  }
  /* Alle Absätze unter wurzel (Vorgabe: alle Seiten im Editor) neu setzen */
  T.layout = function (wurzel, doc, opt) {
    doc = doc || LW.zustand.doc; wurzel = wurzel || document.getElementById('lw-seiten');
    if (!doc || !wurzel) return 0;
    var cache = {}, n = 0, mitTabs = !!(doc.vorlagen && Object.keys(doc.vorlagen).some(function (k) { return doc.vorlagen[k] && Array.isArray(doc.vorlagen[k].tabs) && doc.vorlagen[k].tabs.length; }));
    Array.prototype.forEach.call(wurzel.querySelectorAll('table.lw-tabelle td, table.lw-tabelle th'), function (z) {   // Tabs in Zellen (z. B. aus Word)
      if (!z.querySelector('span[data-tab]')) return;
      try { layoutAbsatz(z, doc, opt, cache); n++; } catch (e) { console.error('LW Tabs', e); }
    });
    Array.prototype.forEach.call(wurzel.querySelectorAll('p.lw-b'), function (p) {
      if (!mitTabs && !p.querySelector('span[data-tab]') && !p.classList.contains('lw-tab-balken-an')) {
        var b = blockIn(doc, p.getAttribute('data-block'));
        if (!b || !Array.isArray(b.tabs) || !b.tabs.length) return;
      }
      try { layoutAbsatz(p, doc, opt, cache); n++; } catch (e) { console.error('LW Tabs', e); }
    });
    return n;
  };
  var geplant = false;
  function plane() { if (geplant) return; geplant = true; requestAnimationFrame(function () { geplant = false; if (LW.zustand.doc && LW.zustand.ansicht === 'editor') T.layout(); }); }
  T.plane = plane;
  ['doc-geladen', 'doc-geaendert', 'zoom', 'ansicht', 'modus', 'tippt', 'auswahl'].forEach(function (ev) { LW.an(ev, plane); });
  window.addEventListener('resize', plane);
  LW.an('start', function () {
    var b = document.getElementById('lw-seiten');
    if (b && window.MutationObserver) new MutationObserver(function (l) {
      for (var i = 0; i < l.length; i++) { if (l[i].type === 'childList') { plane(); return; } }
    }).observe(b, { childList: true, subtree: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(plane);
    /* Tab-Taste im Text: Tabulator setzen (vor 10-editor.js, das Tab sonst nur in Listen nutzt) */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return;
      var sel = window.getSelection(); if (!sel || !sel.rangeCount) return;
      var rg = sel.getRangeAt(0), k = rg.startContainer; k = k.nodeType === 3 ? k.parentNode : k;
      if (!k || !k.closest || !k.isContentEditable) return;
      var p = k.closest('#lw-seiten p.lw-b'); if (!p) return;
      if (p.hasAttribute('data-liste') || k.closest('td, th, table, .lw-kf-edit')) return;
      if (LW.gesperrt && LW.gesperrt()) return;
      if (LW.lernpfad && LW.lernpfad.imText && LW.lernpfad.imText()) return;
      e.preventDefault(); e.stopPropagation();
      T.einfuegen(rg, p);
    }, true);
  });
  /* Schreibmarke hinter den nr-ten Tabulator des Absatzes (Hilfe auch für Prüfungen) */
  T.schreibmarkeNach = function (p, nr) {
    var sp = p ? p.querySelectorAll('span[data-tab]')[nr] : null; if (!sp) return false;
    var nach = sp.nextSibling, off = 0;
    if (!nach || nach.nodeType !== 3 || nach.nodeValue === '') { nach = document.createTextNode('\u200B'); sp.parentNode.insertBefore(nach, sp.nextSibling); off = 1; }
    var r = document.createRange(); r.setStart(nach, off); r.collapse(true);
    var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r);
    return true;
  };
  T.einfuegen = function (rg, p) {
    if (!rg) { var s0 = window.getSelection(); if (!s0 || !s0.rangeCount) return false; rg = s0.getRangeAt(0); }
    if (!p) { var k0 = rg.startContainer; k0 = k0.nodeType === 3 ? k0.parentNode : k0; p = k0 && k0.closest ? k0.closest('#lw-seiten p.lw-b') : null; }
    if (!p) return false;
    var ende = rg.endContainer.nodeType === 3 ? rg.endContainer.parentNode : rg.endContainer;
    if (ende && ende.closest && ende.closest('#lw-seiten p.lw-b') !== p) rg.collapse(true);   // Markierung über mehrere Absätze: nichts löschen, Tab an den Anfang
    rg.deleteContents();
    var sp = document.createElement('span'); sp.setAttribute('data-tab', '1'); sp.setAttribute('contenteditable', 'false'); sp.className = 'lw-tab'; sp.textContent = '\t';
    rg.insertNode(sp);
    var nach = sp.nextSibling, off = 0;
    if (!nach || nach.nodeType !== 3 || nach.nodeValue === '') { nach = document.createTextNode('​'); sp.parentNode.insertBefore(nach, sp.nextSibling); off = 1; }
    var r2 = document.createRange(); r2.setStart(nach, off); r2.collapse(true);
    var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r2);
    try { p.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '\t' })); } catch (e) { var ev = document.createEvent('Event'); ev.initEvent('input', true, false); p.dispatchEvent(ev); }
    var blockId = p.getAttribute('data-block'), nr = Array.prototype.indexOf.call(p.querySelectorAll('span[data-tab]'), sp);
    E.syncAusDom('Tabulator');
    /* Der Abgleich kann den Absatz neu zeichnen (die Knoten oben sind dann weg): Absatz frisch suchen, Schreibmarke hinter den Tabulator */
    var p2 = blockId ? document.querySelector('#lw-seiten p.lw-b[data-block="' + blockId + '"]') : null;
    if (p2 && p2 !== p) p = p2;
    T.schreibmarkeNach(p, nr);
    T.layout(p.closest('.lw-seite') || undefined);
    return true;
  };

  /* ---------- Ändern (je markiertem Absatz) ---------- */
  function imTextGrund() {
    if (!LW.zustand.doc) return 'Öffne zuerst ein Dokument.';
    if (LW.zustand.modus !== 'bearbeiten') return 'Nur im Modus «Bearbeiten» möglich.';
    if (LW.gesperrt && LW.gesperrt()) return LW.gesperrt();
    return E.auswahl().blockIds.length ? true : 'Setze zuerst die Schreibmarke in einen Text.';
  }
  T.aktuelle = function () {
    var a = E.auswahl(), f = a && a.blockIds.length ? LW.block(a.blockIds[0]) : null;
    return f && f.block.typ === 'absatz' ? LW.absatzTabs(LW.zustand.doc, f.block) : [];
  };
  function aendere(titel, fn) { return LW.aendereBloecke(titel, function (b) { var l = LW.absatzTabs(LW.zustand.doc, b); l = fn(l) || l; b.tabs = LW.normTabs(l) || []; }); }
  T.aendere = aendere;
  LW.befehl('tabs.setzen', { titel: 'Tabstopp setzen', versteckt: true, aktiv: imTextGrund, ausfuehren: function (a) {
    if (!a || !isFinite(+a.pos)) return false;
    var neu = { pos: Math.round(+a.pos * 100) / 100, art: LW.TAB_ARTEN.indexOf(a.art) >= 0 ? a.art : 'links', fuell: LW.TAB_FUELL.indexOf(a.fuell) >= 0 ? a.fuell : 'keine' };
    return aendere('Tabstopp setzen', function (l) { return l.filter(function (t) { return Math.abs(t.pos - neu.pos) >= 0.05; }).concat([neu]); });
  } });
  LW.befehl('tabs.verschieben', { titel: 'Tabstopp verschieben', versteckt: true, aktiv: imTextGrund, ausfuehren: function (a) {
    if (!a || !isFinite(+a.von) || !isFinite(+a.nach)) return false;
    return aendere('Tabstopp verschieben', function (l) {
      var t = null; l.forEach(function (x) { if (!t && Math.abs(x.pos - a.von) < 0.05) t = x; });
      if (!t) return l;
      var rest = l.filter(function (x) { return x !== t && Math.abs(x.pos - a.nach) >= 0.05; });
      return rest.concat([{ pos: Math.max(0, Math.round(+a.nach * 100) / 100), art: t.art, fuell: t.fuell }]);
    });
  } });
  LW.befehl('tabs.loeschen', { titel: 'Tabstopp löschen', versteckt: true, aktiv: imTextGrund, ausfuehren: function (a) {
    if (!a || !isFinite(+a.pos)) return false;
    return aendere('Tabstopp löschen', function (l) { return l.filter(function (x) { return Math.abs(x.pos - a.pos) >= 0.05; }); });
  } });
  LW.befehl('tabs.alle-loeschen', { titel: 'Alle Tabstopps des Absatzes löschen', aktiv: imTextGrund, ausfuehren: function () {
    return aendere('Alle Tabstopps löschen', function () { return []; });
  } });

  /* ---------- Wahl der Art im Lineal (gemerkt) ---------- */
  var wahl = LW.ablage && LW.ablage.gemerkt ? LW.ablage.gemerkt('tab-art', 'links') : 'links';
  if (T.ARTEN.indexOf(wahl) < 0) wahl = 'links';
  T.wahl = function () { return wahl; };
  T.setzeWahl = function (a) { if (T.ARTEN.indexOf(a) >= 0) { wahl = a; if (LW.ablage && LW.ablage.merke) LW.ablage.merke('tab-art', a); LW.melde('tab-wahl', a); } return wahl; };
  T.naechsteWahl = function () { return T.setzeWahl(T.ARTEN[(T.ARTEN.indexOf(wahl) + 1) % T.ARTEN.length]); };

  /* ---------- Dialog «Tabstopps» ---------- */
  T.dialog = function (arg) {
    var g = imTextGrund(); if (g !== true) { ui.toast(g, 'hinweis'); return false; }
    E.syncAusDom();
    var doc = LW.zustand.doc, a = E.auswahl(), ids = a.blockIds.slice(), seitenId = a.seitenId;
    var f0 = LW.block(ids[0]), vid = f0 ? f0.block.vorlage : null, vname = vid && doc.vorlagen[vid] ? (doc.vorlagen[vid].name || vid) : 'Standard';
    var liste = (f0 ? LW.absatzTabs(doc, f0.block) : []).map(function (t) { return { pos: t.pos, art: t.art, fuell: t.fuell }; });
    var std = LW.standardTab(doc);
    var pos = el('input', { type: 'text', class: 'lw-feld', id: 'lw-tabs-pos', inputmode: 'decimal', 'aria-label': 'Tabstoppposition in cm', autocomplete: 'off' });
    var stdFeld = el('input', { type: 'text', class: 'lw-feld', id: 'lw-tabs-std', inputmode: 'decimal', value: cmText(std), 'aria-label': 'Standardtabstopps in cm' });
    function radios(name, werte, namen, start) {
      var box = el('div', { class: 'lw-tabs-wahl', role: 'radiogroup' });
      werte.forEach(function (w) {
        var r = el('input', { type: 'radio', name: name, value: w, id: 'lw-tabs-' + name + '-' + w }); if (w === start) r.checked = true;
        box.appendChild(el('label', { class: 'lw-tabs-radio', for: 'lw-tabs-' + name + '-' + w }, [r, document.createTextNode(' ' + namen[w])]));
      });
      return box;
    }
    var artBox = radios('art', T.ARTEN, NAMEN, (arg && arg.art) || wahl), fuellBox = radios('fuell', LW.TAB_FUELL, FUELL_NAMEN, 'keine');
    function gewaehlt(box) { var r = box.querySelector('input:checked'); return r ? r.value : null; }
    function setzeRadio(box, w) { Array.prototype.forEach.call(box.querySelectorAll('input'), function (r) { r.checked = r.value === w; }); }
    var lb = el('select', { class: 'lw-feld lw-tabs-liste', id: 'lw-tabs-liste', size: '6', 'aria-label': 'Tabstopps' });
    var zielBox = el('div', { class: 'lw-tabs-wahl', role: 'radiogroup' });
    [['absatz', ids.length > 1 ? 'Markierte Absätze (' + ids.length + ')' : 'Dieser Absatz'], ['vorlage', 'Formatvorlage «' + vname + '»']].forEach(function (z, i) {
      var r = el('input', { type: 'radio', name: 'ziel', value: z[0], id: 'lw-tabs-ziel-' + z[0] }); if (i === 0) r.checked = true;
      zielBox.appendChild(el('label', { class: 'lw-tabs-radio', for: 'lw-tabs-ziel-' + z[0] }, [r, document.createTextNode(' ' + z[1])]));
    });
    function zeichneListe(wahlPos) {
      liste.sort(function (x, y) { return x.pos - y.pos; });
      lb.textContent = '';
      liste.forEach(function (t, i) {
        var o = el('option', { value: String(i), text: cmText(t.pos) + ' cm · ' + NAMEN[t.art] + (t.fuell !== 'keine' ? ' · ' + FUELL_NAMEN[t.fuell].split(' ')[0] : '') });
        if (wahlPos != null && Math.abs(t.pos - wahlPos) < 0.05) o.selected = true;
        lb.appendChild(o);
      });
    }
    lb.addEventListener('change', function () { var t = liste[+lb.value]; if (!t) return; pos.value = cmText(t.pos); setzeRadio(artBox, t.art); setzeRadio(fuellBox, t.fuell); });
    function festlegen() {
      var mm = liesCm(pos.value);
      if (mm == null || mm < 0 || mm > 600) { ui.toast('Gib eine Position in cm ein, zum Beispiel 4,5.', 'hinweis'); pos.focus(); return; }
      var art = gewaehlt(artBox) || 'links', fu = gewaehlt(fuellBox) || 'keine';
      liste = liste.filter(function (t) { return Math.abs(t.pos - mm) >= 0.05; });
      liste.push({ pos: mm, art: art, fuell: fu });
      zeichneListe(mm);
    }
    function loeschen() { var i = +lb.value; if (!(i >= 0) || !liste[i]) { var mm = liesCm(pos.value); liste = liste.filter(function (t) { return mm == null || Math.abs(t.pos - mm) >= 0.05; }); } else liste.splice(i, 1); zeichneListe(); pos.value = ''; }
    pos.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); festlegen(); } });
    if (arg && isFinite(+arg.pos)) { pos.value = cmText(+arg.pos); var t0 = null; liste.forEach(function (t) { if (Math.abs(t.pos - arg.pos) < 0.05) t0 = t; }); if (t0) { setzeRadio(artBox, t0.art); setzeRadio(fuellBox, t0.fuell); } }
    zeichneListe(arg && arg.pos);
    var inhalt = el('div', { class: 'lw-tabs-dialog' }, [
      el('div', { class: 'lw-tabs-spalten' }, [
        el('div', { class: 'lw-tabs-links' }, [
          el('label', { for: 'lw-tabs-pos', text: 'Tabstoppposition (cm)' }), pos, lb,
          el('div', { class: 'lw-tabs-knoepfe' }, [
            ui.knopf('Festlegen', 'ghost', festlegen), ui.knopf('Löschen', 'ghost', loeschen), ui.knopf('Alle löschen', 'ghost', function () { liste = []; zeichneListe(); })
          ])
        ]),
        el('div', { class: 'lw-tabs-rechts' }, [
          el('div', { class: 'lw-tabs-titel', text: 'Ausrichtung' }), artBox,
          el('div', { class: 'lw-tabs-titel', text: 'Füllzeichen' }), fuellBox,
          el('label', { for: 'lw-tabs-std', text: 'Standardtabstopps (cm)' }), stdFeld,
          el('div', { class: 'lw-tabs-titel', text: 'Gilt für' }), zielBox
        ])
      ])
    ]);
    var dlg = ui.dialog({ titel: 'Tabstopps', breite: 560, klasse: 'lw-dialog--tabs', eingabe: true, inhalt: inhalt, knoepfe: [
      { text: 'Abbrechen', art: 'ghost', id: 'abbrechen' },
      { text: 'OK', art: 'haupt', id: 'ok', aktion: function () {
        if (String(pos.value).trim() && !liste.some(function (t) { return Math.abs(t.pos - (liesCm(pos.value) || -1)) < 0.05; })) festlegen();   // wie Word: eine eingetippte Position gilt beim OK
        var s = liesCm(stdFeld.value); if (s == null || s < 1 || s > 100) s = std;
        var ziel = gewaehlt(zielBox), sauber = LW.normTabs(liste) || [];
        return LW.aendern('Tabstopps', function (d) {
          if (Math.abs(s - LW.STANDARD_TAB) < 0.01) delete d.standardTab; else d.standardTab = s;
          ids.forEach(function (id) {
            var f = LW.block(id); if (!f || f.block.typ !== 'absatz') return;
            if (ziel === 'vorlage') delete f.block.tabs; else f.block.tabs = JSON.parse(JSON.stringify(sauber));
          });
          if (ziel === 'vorlage' && vid && d.vorlagen[vid]) {
            var basisTabs = d.vorlagen[vid].basis && LW.vorlageWerte ? (LW.vorlageWerte(d, d.vorlagen[vid].basis) || {}).tabs : null;
            if (sauber.length || (Array.isArray(basisTabs) && basisTabs.length)) d.vorlagen[vid].tabs = sauber; else delete d.vorlagen[vid].tabs;   // [] überdeckt geerbte Stopps
          }
        }, ziel === 'vorlage' || Math.abs(s - std) > 0.01 ? undefined : { seiten: [seitenId] }) !== false;
      } }
    ] });
    setTimeout(function () { try { pos.focus(); } catch (e) { /* egal */ } }, 30);
    return dlg;
  };
  LW.befehl('tabs.dialog', { titel: 'Tabstopps …', aktiv: imTextGrund, ausfuehren: function (arg) { return T.dialog(arg); } });

})();
