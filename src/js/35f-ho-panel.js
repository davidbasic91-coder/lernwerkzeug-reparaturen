/* == 35f-ho-panel.js: Element-Panel für «HTML-Original bearbeiten» (BAUPLAN Task 4.1, Oberfläche von Task 4.2) ==
   Besitzer: Craft (Zweig craft-ho-ansicht). Steht in der eigenen rechten Spalte der Hülle (35d, K4), nicht in #lw-zone-rechts.
   Vorbild im Verhalten: Eigenschaften, Code des gewählten Elements und CSS-Designer von Dreamweaver.
   Inhalt: Elementpfad (anklickbar; Tastatur: ↑ Vorfahr, ↓ erstes Kind, ← → Geschwister, Enter = Text bearbeiten), Tag, id, Klassen, Attribute,
   Stil (style-Attribut), Bild ersetzen (data:), Herkunft von Text (LW.hoQuelle.suche), Duplizieren, Verschieben, Löschen, Code des Elements
   (ausschnitt -> ersetzeAussen), fehlende Dateien, Abschnitt «Stil-Regeln» (LW.hoCss; fehlt es, bleibt der Abschnitt weg).
   Jede Änderung geht über LW.hoQuelle bzw. LW.hoCss und LW.hoOriginal.aendere (ein Rückgängig-Schritt je Änderung).
   Reine Hilfen für Tests: LW.hoPanel.{ nachbar(a, q, richtung), kinderQ(a, q), etikett(a, q), attribute(a, q), dupliziere(a, q), schiebe(a, q, richtung),
   zeile(src, pos), stilZiel(a, q), regelWert(e) }. Andere Module hängen eigene Abschnitte über LW.hoPanel.abschnitt(id, fn) an. */
(function () {
  'use strict';
  var ui = LW.ui, el = ui.el;
  var P = LW.hoPanel = {};
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }
  function C() { return LW.hoCss && LW.hoCss.regeln && LW.hoCss.setze ? LW.hoCss : null; }

  /* ---------- reine Hilfen ---------- */
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  P.kinderQ = function (a, q) {
    var n = q ? knoten(a, q) : a.doc, aus = [];
    if (!n) return aus;
    ((n.content && n.content.childNodes) || n.childNodes || []).forEach(function (k) {
      if (k.tagName && k.lwQ && k.sourceCodeLocation && k.sourceCodeLocation.startTag && aus.indexOf(k.lwQ) < 0) aus.push(k.lwQ);
      else if (k.tagName && !k.sourceCodeLocation) P.kinderQ({ el: a.el, doc: k }, 0).forEach(function (x) { aus.push(x); });   // gedachtes <html>/<head>/<body> ohne Quelltext: durchreichen
    });
    return aus;
  };
  function elternQ(a, q) {
    var n = knoten(a, q); n = n && n.parentNode;
    while (n) { if (n.lwQ && n.sourceCodeLocation && n.sourceCodeLocation.startTag) return n.lwQ; n = n.parentNode; }
    return 0;
  }
  /* richtung: 'vorfahr' | 'kind' | 'vor' | 'nach' -> q oder 0 */
  P.nachbar = function (a, q, richtung) {
    if (!knoten(a, q)) return 0;
    if (richtung === 'vorfahr') return elternQ(a, q);
    if (richtung === 'kind') return P.kinderQ(a, q)[0] || 0;
    var g = P.kinderQ(a, elternQ(a, q)), i = g.indexOf(q);
    if (i < 0) return 0;
    return richtung === 'vor' ? g[i - 1] || 0 : richtung === 'nach' ? g[i + 1] || 0 : 0;
  };
  P.etikett = function (a, q) {
    var n = knoten(a, q); if (!n) return '';
    var id = attr(n, 'id'), k = String(attr(n, 'class') || '').trim().split(/[\t\n\f\r ]+/).filter(Boolean);
    return n.tagName + (id ? '#' + id : '') + (k.length ? '.' + k.slice(0, 2).join('.') : '');
  };
  P.attribute = function (a, q) {
    var n = knoten(a, q); if (!n) return [];
    return (n.attrs || []).filter(function (x) { return x.name !== 'id' && x.name !== 'class' && x.name !== 'style'; }).map(function (x) { return { name: x.name, wert: x.value }; });
  };
  P.dupliziere = function (a, q) { var n = knoten(a, q); if (!n) return { fehler: 'ort' }; return Q().fuegeEin(a, q, Q().ausschnitt(a, q), 'nach'); };
  /* Verschieben um eine Stelle unter den Geschwistern: 'hoch' = vor das vorherige, 'runter' = hinter das nächste */
  P.schiebe = function (a, q, richtung) {
    var z = P.nachbar(a, q, richtung === 'hoch' ? 'vor' : 'nach');
    if (!z) return { fehler: 'ort' };
    return Q().verschiebe(a, q, z, richtung === 'hoch' ? 'vor' : 'nach');
  };
  /* Start des verschobenen Elements in der neuen Quelle (wie Q.verschiebe: 'hoch' landet am Start des Nachbarn, 'runter' endet am Ende des Nachbarn) */
  P.schiebeStelle = function (a, q, richtung) {
    var z = P.nachbar(a, q, richtung === 'hoch' ? 'vor' : 'nach');
    if (!z) return null;
    var zs = knoten(a, z).sourceCodeLocation.startOffset;
    return richtung === 'hoch' ? zs : zs + Q().ausschnitt(a, z).length - Q().ausschnitt(a, q).length;
  };
  P.zeile = function (src, pos) { var n = 1; for (var i = src.indexOf('\n'); i >= 0 && i < pos; i = src.indexOf('\n', i + 1)) n++; return n; };
  P.stilZiel = function (a, q) {   // Selektor für «Neue Regel»: erste Klasse, sonst id, sonst Tag
    var n = knoten(a, q); if (!n) return '';
    var k = String(attr(n, 'class') || '').trim().split(/[\t\n\f\r ]+/).filter(Boolean);
    if (k.length && /^[A-Za-z_][-\w]*$/.test(k[0])) return '.' + k[0];
    var id = attr(n, 'id');
    if (id && /^[A-Za-z_][-\w]*$/.test(id)) return '#' + id;
    return n.tagName;
  };
  P.regelWert = function (e) { return e.wert + (e.wichtig ? ' !important' : ''); };
  /* Nr. 16 / A3-3: jede Aktion holt die Analyse beim Klick frisch (die Quelle kann sich seit dem Zeichnen geändert haben).
     Das Element muss noch an derselben Nummer stehen, dasselbe Tag und denselben Quelltext haben (merk.code, beim Zeichnen gemerkt
     und nach eigenen Änderungen nachgeführt), sonst wird nichts geschrieben: Meldung und Panel neu. */
  function frisch(q, tag, merk, behalte) {
    var a = O().analyse(), n = a && knoten(a, q);
    if (!n || n.tagName !== tag || (merk && Q().ausschnitt(a, q) !== merk.code)) {
      /* A5-4 behalte: getippter, nicht übernommener Text (Code-Feld) – Panel nicht neu zeichnen, damit er nicht verloren geht */
      if (behalte) { ui.toast('Die Auswahl hat sich verändert. Dein Text bleibt im Feld; wähle das Element neu.', 'hinweis'); return null; }
      ui.toast('Die Auswahl hat sich verändert. Wähle das Element neu.', 'hinweis'); zeichneBald(true); return null;
    }
    return a;
  }
  function nachfuehren(merk, q, tag) {   // nach einer eigenen Änderung am Element: den neuen Quelltext merken
    var a = O().analyse(), n = a && knoten(a, q);
    merk.code = n && n.tagName === tag ? Q().ausschnitt(a, q) : null;
  }
  function bearbeiteQ(q) { if (O().bearbeiteVon) O().bearbeiteVon(q); else O().bearbeite(q); }   // nacht-par-i: über die Herkunft (wie Doppelklick)
  var NAME_OK = /^[A-Za-z_:][-A-Za-z0-9_:.]*$/;

  /* ---------- weitere Abschnitte (35k Einfügen, 35l Suchen) ---------- */
  var abschnitte = [];
  P.abschnitt = function (id, fn, vorne) { abschnitte = abschnitte.filter(function (x) { return x.id !== id; }); abschnitte[vorne ? 'unshift' : 'push']({ id: id, fn: fn }); zeichneBald(true); };

  /* ---------- Zeichnen ---------- */
  var spalte = null, live = null, fehlend = [], treffer = null, offenWartet = false, zeit = 0;
  function istFokusDrin() { var f = document.activeElement; return !!(spalte && f && spalte.contains(f) && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)); }
  /* zwingend: neue Wahl oder neuer Abschnitt; sonst wartet das Neuzeichnen, solange jemand in einem Feld des Panels schreibt */
  var zwingendOffen = false;
  /* A5-4: im Code-Feld getippter, nicht übernommener Text geht bei keinem gewöhnlichen Neuzeichnen verloren (auch nicht beim Verlassen des Felds) */
  var codeFeld = null;   // { f, code }
  function codeOffen() { return !!(codeFeld && spalte && spalte.contains(codeFeld.f) && !codeFeld.f.readOnly && codeFeld.f.value !== codeFeld.code); }   // readOnly: nacht/ablehnungen (Feld wird noch gefüllt)
  function zeichneBald(zwingend) {
    if (!spalte) return;
    if (zwingend) zwingendOffen = true;
    clearTimeout(zeit);
    zeit = setTimeout(function () { if (!zwingendOffen && (istFokusDrin() || codeOffen())) { offenWartet = true; return; } zwingendOffen = false; zeichne(); }, 30);
  }
  function aendere(titel, neu, opt) {
    var ok = O().aendere(titel, neu, opt);
    if (ok) ansage(titel + ': erledigt.');
    return ok;
  }
  function ansage(t) { if (live) { live.textContent = ''; setTimeout(function () { if (live) live.textContent = t; }, 30); } }
  function feld(label, wert, aufAendern, opt) {
    opt = opt || {};
    var id = LW.neueId('hof');
    var f = el(opt.mehrzeilig ? 'textarea' : 'input', { id: id, type: opt.mehrzeilig ? null : 'text', class: opt.klasse || null, rows: opt.mehrzeilig ? (opt.zeilen || 3) : null, spellcheck: 'false', autocomplete: 'off' });
    f.value = wert == null ? '' : String(wert);
    var alt = f.value;
    function weiter() { if (f.value !== alt) { var v = f.value; alt = v; aufAendern(v); } }
    f.addEventListener('change', weiter);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !opt.mehrzeilig) { e.preventDefault(); weiter(); } if (e.key === 'Escape') { f.value = alt; f.blur(); } });
    f.addEventListener('blur', function () { if (offenWartet) { offenWartet = false; zeichneBald(); } });
    return el('div', { class: 'lw-ho-zeile' }, [el('label', { for: id, text: label }), f]);
  }
  function knopf(text, aktion, symbol) { return ui.knopf(text, 'ghost', aktion, symbol); }
  function abschnitt(titel, kinder, extra) { return el('section', Object.assign({ class: 'lw-ho-abschnitt' }, extra || {}), [el('h3', { text: titel })].concat(kinder)); }
  P.neu = function () { zeichneBald(true); };   // nacht-par-i
  P.abschnittEl = abschnitt;   // nacht-par-i

  function zeichne() {
    if (!spalte || !O().offen()) return;
    var a = O().analyse(), w = O().wahl(), q = w && w.q && knoten(a, w.q) ? w.q : 0;
    var f = document.activeElement, pfadFokus = !!(f && f.classList && f.classList.contains('lw-ho-pfad') && spalte.contains(f));
    if (pfadFokus) P.fokusPfad = true;
    while (spalte.firstChild) spalte.removeChild(spalte.firstChild);
    if (!live) live = el('div', { class: 'lw-ho-live', role: 'status', 'aria-live': 'polite' });   // bleibt dasselbe Element, damit Ansagen nicht verloren gehen
    spalte.appendChild(live);
    if (P.kopf) { var kt = P.kopf(); if (kt) spalte.appendChild(kt); }   // nacht-par-i: Reiter der Bereiche (35p-i)
    abschnitte.filter(function (x) { return x.id === 'suchen'; }).forEach(function (x) { var t = x.fn(a, q); if (t) spalte.appendChild(t); });
    spalte.appendChild(teilElement(a, q, w));
    if (q) {
      var st = teilStilRegeln(a, q); if (st) spalte.appendChild(st);
      abschnitte.filter(function (x) { return x.id !== 'suchen'; }).forEach(function (x) { var t = x.fn(a, q); if (t) spalte.appendChild(t); });
      spalte.appendChild(teilCode(a, q));
    } else abschnitte.filter(function (x) { return x.id !== 'suchen'; }).forEach(function (x) { var t = x.fn(a, 0); if (t) spalte.appendChild(t); });
    if (fehlend.length) spalte.appendChild(abschnitt('Fehlende Dateien', [
      el('p', { class: 'lw-ho-leer', text: 'Diese Dateien liegen neben dem Original und fehlen in der Ansicht des Browsers. In der Mac-App werden sie gelesen.' }),
      el('ul', { class: 'lw-ho-liste' }, fehlend.slice(0, 50).map(function (f) { return el('li', { text: f.tag + ' ' + f.name + ': ' + f.wert }); }))]));
  }

  function teilElement(a, q, w) {
    if (!q) return abschnitt('Element', [el('p', { class: 'lw-ho-leer', text: 'Klicke in der Ansicht auf ein Element. Doppelklick ändert Text.' })]);
    var n = knoten(a, q), kette = [], p = q;
    while (p) { kette.unshift(p); p = elternQ(a, p); }
    var pfad = el('ol', { class: 'lw-ho-pfad', tabindex: '0', role: 'group', 'aria-label': 'Elementpfad. Pfeil hoch: übergeordnetes Element, Pfeil runter: erstes Kind, links und rechts: Nachbarn, Enter: Text bearbeiten' },
      kette.map(function (x) {
        return el('li', null, el('button', { type: 'button', tabindex: '-1', 'aria-current': x === q ? 'true' : 'false', text: P.etikett(a, x), on: { click: function () { O().waehle(x, true); } } }));
      }));
    pfad.addEventListener('keydown', function (e) {
      var r = { ArrowUp: 'vorfahr', ArrowDown: 'kind', ArrowLeft: 'vor', ArrowRight: 'nach' }[e.key];
      if (r) { e.preventDefault(); var z = P.nachbar(a, q, r); if (z) { O().waehle(z, true); P.fokusPfad = true; } else ansage('Dort gibt es kein Element.'); return; }
      if (e.key === 'Enter') { e.preventDefault(); bearbeiteQ(q); }
    });
    if (P.fokusPfad) { P.fokusPfad = false; setTimeout(function () { pfad.focus(); }, 0); }
    var teile = [pfad];
    var info = n.tagName + (w && w.anzahl > 1 ? ' · Kopie: ' + w.anzahl + '× in der Ansicht (vom Skript)' : '') + (w && w.anzahl === 0 ? ' · nicht in der Ansicht' : '');
    teile.push(el('p', { class: 'lw-ho-leer', text: info }));
    var tag = n.tagName, merk = { code: Q().ausschnitt(a, q) };
    function setze(name, wert, titel) {
      var a = frisch(q, tag, merk); if (!a) return;
      if (aendere(titel || 'Attribut ' + name, Q().setzeAttribut(a, q, name, wert), { ansicht: { was: 'attr', q: q, name: name, wert: wert } })) nachfuehren(merk, q, tag);
    }
    teile.push(feld('id', attr(n, 'id'), function (v) { setze('id', v.trim() === '' ? null : v.trim(), 'id ändern'); }));
    teile.push(feld('Klassen', attr(n, 'class'), function (v) { setze('class', v.trim() === '' ? null : v.replace(/\s+/g, ' ').trim(), 'Klassen ändern'); }));
    teile.push(feld('Stil', attr(n, 'style'), function (v) { setze('style', v.trim() === '' ? null : v, 'Stil ändern'); }, { mehrzeilig: true, zeilen: 2 }));
    var liste = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Weitere Attribute' }, P.attribute(a, q).map(function (x) {
      var f = el('input', { type: 'text', 'aria-label': 'Wert von ' + x.name, spellcheck: 'false' }); f.value = x.wert;
      f.addEventListener('change', function () { setze(x.name, f.value); });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); setze(x.name, f.value); } });
      f.addEventListener('blur', function () { if (offenWartet) { offenWartet = false; zeichneBald(); } });
      return el('li', null, [el('span', { class: 'lw-ho-name', text: x.name }), f, ui.symbolknopf('schliessen', 'Attribut ' + x.name + ' entfernen', function () { setze(x.name, null, 'Attribut entfernen'); })]);
    }));
    var neuName = el('input', { type: 'text', class: 'lw-ho-name', 'aria-label': 'Name des neuen Attributs', placeholder: 'Name', spellcheck: 'false' });
    var neuWert = el('input', { type: 'text', 'aria-label': 'Wert des neuen Attributs', placeholder: 'Wert', spellcheck: 'false' });
    function neuesAttribut() {
      var nm = neuName.value.trim();
      if (!NAME_OK.test(nm) || /^data-lw-q/i.test(nm)) { ui.toast('Dieser Attributname geht nicht.', 'hinweis'); return; }
      setze(nm, neuWert.value, 'Attribut hinzufügen');
    }
    neuWert.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); neuesAttribut(); } });
    liste.appendChild(el('li', null, [neuName, neuWert, ui.knopf('Hinzufügen', 'ghost', neuesAttribut, 'plus')]));
    teile.push(liste);
    var kn = [knopf('Text bearbeiten', function () { bearbeiteQ(q); }, 'stift'),
      knopf('Duplizieren', function () { var a = frisch(q, tag, merk); if (!a) return; var s = Q().ausschnitt(a, q).length; aendere('Duplizieren', P.dupliziere(a, q), { waehle: knoten(a, q).sourceCodeLocation.startOffset + s, umbruch: true }); }, 'kopie'),
      knopf('Nach oben', function () { var a = frisch(q, tag, merk); if (a) aendere('Verschieben', P.schiebe(a, q, 'hoch'), { waehle: P.schiebeStelle(a, q, 'hoch'), umbruch: true }); }, 'hoch'),
      knopf('Nach unten', function () { var a = frisch(q, tag, merk); if (a) aendere('Verschieben', P.schiebe(a, q, 'runter'), { waehle: P.schiebeStelle(a, q, 'runter'), umbruch: true }); }, 'runter'),
      knopf('Löschen', function () {
        var a = frisch(q, tag, merk); if (!a) return;
        var e = elternQ(a, q), opt = { umbruch: true };
        if (e) opt.waehle = knoten(a, e).sourceCodeLocation.startOffset;   // Nr. 15: 35d führt die Wahl selbst auf das Elternelement (liegt vor dem Gelöschten, Stelle bleibt gleich)
        aendere('Löschen', Q().entferne(a, q), opt);
      }, 'papierkorb')];
    if (n.tagName === 'img') kn.push(knopf('Bild ersetzen', function () { if (frisch(q, tag, merk)) bildErsetzen(q, tag, merk); }, 'bild'));
    kn.push(knopf('Herkunft suchen', function () { herkunft(w && w.text ? w.text : ''); }, 'kompass'));
    teile.push(el('div', { class: 'lw-ho-knoepfe' }, kn));
    teile.push(el('div', { class: 'lw-ho-herkunft' }));
    return abschnitt('Element', teile, { 'aria-label': 'Gewähltes Element' });
  }

  /* nacht/ablehnungen: Bild aus Datei lesen, ohne Grössen- und Formatgrenze (wie Word: jedes Bild). Was der Browser nicht anzeigen kann
     (z. B. TIFF, HEIC in Chrome), wird mit Grund gemeldet: Versuch über new Image(). -> Promise<{ url } | { fehler }> */
  LW.hoBildLesen = function (f) {
    return new Promise(function (ok) {
      var r = new FileReader();
      r.onerror = function () { ok({ fehler: 'Die Datei liess sich nicht lesen.' }); };
      r.onload = function () {
        var url = String(r.result || ''), im = new Image(), fertig = false;
        im.onload = function () { if (!fertig) { fertig = true; ok({ url: url, b: im.naturalWidth, h: im.naturalHeight }); } };
        im.onerror = function () { if (!fertig) { fertig = true; ok({ fehler: 'Dieses Bildformat (' + (f.type || String(f.name || '').replace(/^.*\./, '.') || 'unbekannt') + ') kann der Browser nicht anzeigen, darum auch die HTML-Datei nicht. Bitte das Bild als PNG oder JPEG speichern und erneut wählen.' }); } };
        im.src = url;
      };
      r.readAsDataURL(f);
    });
  };
  function bildErsetzen(q, tag, merk) {
    var e = el('input', { type: 'file', accept: 'image/*' });
    e.addEventListener('change', function () {
      var f = e.files && e.files[0]; if (!f) return;
      LW.hoBildLesen(f).then(function (rb) {
      if (rb.fehler) { ui.toast(rb.fehler, 'hinweis'); return; }
      var r = { result: rb.url };
      (function () { var a2 = frisch(q, tag, merk); if (!a2) return; if (aendere('Bild ersetzen', Q().setzeAttribut(a2, q, 'src', String(r.result)), { ansicht: { was: 'attr', q: q, name: 'src', wert: String(r.result) } })) nachfuehren(merk, q, tag); })();
      });
    });
    e.click();
  }
  /* Herkunft: wo steht der Text in der Datei? (im Text, in einem Attribut, im CSS, im Skript oder sonst im Code) */
  var ART = { text: 'im Text', attribut: 'in einem Attribut', css: 'in einer Stil-Regel', code: 'im Skript oder Code' };
  function herkunft(text) {
    var ziel = spalte && spalte.querySelector('.lw-ho-herkunft');
    if (!ziel) return;
    while (ziel.firstChild) ziel.removeChild(ziel.firstChild);
    var t = String(text).replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!t) { ziel.appendChild(el('p', { class: 'lw-ho-leer', text: 'Das Element hat keinen Text.' })); return; }
    var a = O().analyse(), hits = Q().suche(a, t, { bereich: 'alles' });
    ziel.appendChild(el('p', { class: 'lw-ho-leer', text: hits.length ? '«' + t + '» steht ' + hits.length + '× in der Datei:' : '«' + t + '» steht so nicht in der Datei. Der Text entsteht wohl erst beim Ausführen des Skripts.' }));
    ziel.appendChild(el('ul', { class: 'lw-ho-treffer' }, hits.slice(0, 20).map(function (h) {
      return el('li', null, el('button', { type: 'button', text: ART[h.art] + ' · Zeile ' + P.zeile(a.src, h.s) + ' · ' + P.etikett(a, h.q), on: { click: function () { if (h.q) O().waehle(h.q, true); } } }));
    })));
    ansage(hits.length + ' Fundstellen.');
  }

  function teilCode(a, q) {
    var tag = knoten(a, q).tagName, code = Q().ausschnitt(a, q);
    var gross = code.length > 200000;   // nacht/ablehnungen: auch ein sehr grosses Element steht ganz im Feld und lässt sich ändern; nur das Füllen kommt nach dem Zeichnen
    var f = el('textarea', { class: 'lw-ho-code', rows: '10', spellcheck: 'false', 'aria-label': 'Code des gewählten Elements' });
    if (gross) { f.placeholder = 'Der Code wird geladen …'; f.readOnly = true; setTimeout(function () { f.value = code; f.readOnly = false; f.placeholder = ''; }, 0); }
    else f.value = code;
    codeFeld = { f: f, code: code };
    f.addEventListener('blur', function () { if (offenWartet) { offenWartet = false; zeichneBald(); } });
    var kn = el('div', { class: 'lw-ho-knoepfe' }, [
      knopf('Code übernehmen', function () {
        if (f.readOnly) { ui.toast('Der Code wird noch geladen.', 'hinweis'); return; }   // nacht/ablehnungen (vorher: «zu gross für das Code-Feld»)
        if (f.value === code) { ui.toast('Der Code ist unverändert.', 'hinweis'); return; }
        var a = frisch(q, tag, { code: code }, true); if (!a) return;   // A3-3: nur, wenn das Element noch genau den angezeigten Code hat; A5-4: Text bleibt im Feld
        var s = knoten(a, q).sourceCodeLocation.startOffset;
        codeFeld = null;   // übernommen: das Panel darf neu zeichnen
        if (!aendere('Code ändern', Q().ersetzeAussen(a, q, f.value), { waehle: f.value.trim() ? s + (f.value.length - f.value.replace(/^\s+/, '').length) : null, umbruch: true })) codeFeld = { f: f, code: code };
      }),
      knopf('Zurücksetzen', function () { f.value = code; if (offenWartet) { offenWartet = false; zeichneBald(); } })
    ]);
    return abschnitt('Code des Elements', [f, kn].concat(gross ? [el('p', { class: 'lw-ho-leer', text: 'Sehr grosses Element (' + Math.round(code.length / 1024) + ' KB): ganzer Code im Feld.' })] : []));   // nacht/ablehnungen
  }

  /* ---------- Stil-Regeln (Oberfläche Task 4.2; Logik LW.hoCss aus 35j) ---------- */
  var regelCache = { a: null, r: null };
  function regeln(a) { if (regelCache.a !== a) { regelCache.a = a; try { regelCache.r = C().regeln(a); } catch (e) { regelCache.r = []; } } return regelCache.r; }
  function teilStilRegeln(a, q) {
    if (!C()) return null;
    var alle = regeln(a), w = treffer && treffer.q === q && treffer.a === a ? treffer.nrn : null;
    if (!w) {
      var liste = alle.filter(function (r) { return r.bearbeitbar !== false; }).map(function (r) { return { nr: r.nr, sel: r.selektor }; });
      O().sende({ art: 'regeln', q: q, liste: liste });
    }
    var teile = [];
    if (!alle.length) teile.push(el('p', { class: 'lw-ho-leer', text: 'Die Datei hat keine Stil-Regeln in <style>.' }));
    else if (!w) teile.push(el('p', { class: 'lw-ho-leer', text: 'Prüfe, welche Regeln das Element treffen …' }));
    else if (!w.length) teile.push(el('p', { class: 'lw-ho-leer', text: O().wahl() && O().wahl().anzahl === 0 ? 'Das Element ist nicht in der Ansicht; welche Regeln es treffen, lässt sich nicht prüfen.' : 'Keine Regel in <style> trifft dieses Element.' }));
    (w || []).forEach(function (nr) {
      var R = alle[nr - 1]; if (!R) return;
      var stylesVorher = a.el.filter(function (x) { return x.tagName === 'style'; }).indexOf(knoten(a, R.styleQ)) + 1;   // Nr. 17: Reihenfolge aller <style>-Elemente, auch ohne Regeln
      var regelText = a.src.slice(R.s, R.e), regelMedia = R.media || '';   // A3-3: Regel beim Zeichnen gemerkt
      var kopf = el('div', { class: 'lw-ho-regel-kopf' }, [el('code', { text: R.selektor }), el('span', { text: '<style> ' + stylesVorher + ' · Zeile ' + P.zeile(a.src, R.s) + (R.media ? ' · ' + R.media : '') })]);
      function setze(name, wert, titel) {
        var a = O().analyse(), alt = regeln(a), r = alt[nr - 1];   // Nr. 16 / A3-3: frisch; nur schreiben, wenn die Regel noch dieselbe ist (Selektor, style, @media, Quelltext)
        if (!r || r.selektor !== R.selektor || r.styleQ !== R.styleQ || (r.media || '') !== regelMedia || a.src.slice(r.s, r.e) !== regelText) { ui.toast('Die Regeln haben sich verändert. Wähle das Element neu.', 'hinweis'); zeichneBald(true); return; }
        if (aendere(titel, C().setze(a, nr, name, wert), { ansicht: { was: 'style', q: R.styleQ } })) { var b = O().analyse(), rn = regeln(b)[nr - 1]; regelText = rn ? b.src.slice(rn.s, rn.e) : null; }
      }
      var props = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Eigenschaften von ' + R.selektor }, R.eigenschaften.map(function (e) {
        var f = el('input', { type: 'text', 'aria-label': e.name, spellcheck: 'false' }); f.value = P.regelWert(e);
        function weiter() { if (f.value.trim() !== P.regelWert(e).trim()) setze(e.name, f.value.trim(), 'Stil-Regel ändern'); }
        f.addEventListener('change', weiter);
        f.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); weiter(); } });
        f.addEventListener('blur', function () { if (offenWartet) { offenWartet = false; zeichneBald(); } });
        return el('li', null, [el('span', { class: 'lw-ho-name', text: e.name }), f, ui.symbolknopf('schliessen', e.name + ' entfernen', function () { setze(e.name, null, 'Stil-Regel: Eigenschaft entfernen'); })]);
      }));
      var nn = el('input', { type: 'text', class: 'lw-ho-name', placeholder: 'Eigenschaft', 'aria-label': 'Neue Eigenschaft für ' + R.selektor, spellcheck: 'false' });
      var nw = el('input', { type: 'text', placeholder: 'Wert', 'aria-label': 'Wert der neuen Eigenschaft', spellcheck: 'false' });
      function neu() { if (!nn.value.trim() || !nw.value.trim()) { ui.toast('Gib Eigenschaft und Wert an.', 'hinweis'); return; } setze(nn.value.trim(), nw.value.trim(), 'Stil-Regel: Eigenschaft hinzufügen'); }
      nw.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); neu(); } });
      props.appendChild(el('li', null, [nn, nw, ui.knopf('Hinzufügen', 'ghost', neu, 'plus')]));
      teile.push(el('div', { class: 'lw-ho-regel' }, [kopf, props]));
    });
    var ziel = P.stilZiel(a, q);
    teile.push(el('div', { class: 'lw-ho-knoepfe' }, [knopf('Neue Regel für ' + ziel, function () {
      var s = typeof C().neueRegel === 'function' ? C().neueRegel(O().analyse(), ziel) : { fehler: 'art' };
      if (aendere('Neue Stil-Regel', s, { ansicht: 'struktur' })) ansage('Neue Regel ' + ziel + ' am Ende des letzten <style>.');
    })]));
    return abschnitt('Stil-Regeln', teile, { 'aria-label': 'Stil-Regeln, die das Element treffen' });
  }

  /* ---------- Ereignisse ---------- */
  LW.an('ho-offen', function (x) { spalte = x.spalte; fehlend = []; treffer = null; zeichne(); });
  LW.an('ho-zu', function () { spalte = null; live = null; treffer = null; });
  var letzteQ = 0;
  LW.an('ho-wahl', function (w) {
    if (!spalte) return;
    var neuQ = w && w.q || 0, gewechselt = neuQ !== letzteQ; letzteQ = neuQ;
    if (treffer && (!w || treffer.q !== w.q)) treffer = null;
    if (live && w && w.q) { var a = O().analyse(), l = [], p = w.q; while (p) { l.unshift(P.etikett(a, p)); p = elternQ(a, p); } ansage('Gewählt: ' + l.join(' › ')); }
    zeichneBald(gewechselt);
  });
  LW.an('ho-quelle', function () { treffer = null; zeichneBald(); });
  LW.an('ho-treffer', function (m) { var w = O().wahl(); if (!w || w.q !== m.q) return; treffer = { q: m.q, a: O().analyse(), nrn: m.nrn }; zeichneBald(); });
  LW.an('ho-fehlend', function (l) { fehlend = l || []; zeichneBald(); });
})();
