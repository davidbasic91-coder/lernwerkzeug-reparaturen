/* == 16c-tabs.js: Leiste mit Dokument-Tabs im Editor (unter dem Menüband). ==
   Jedes geöffnete Dokument bekommt einen Tab. Klick wechselt, Ziehen sortiert um, jeder Tab behält seinen Rückgängig-Verlauf
   (nur im Arbeitsspeicher: 16-rahmen.js ruft beim Wechsel parke/hole, 00-kern.js gibt den Verlauf ab und setzt ihn ein).
   - Liste [{id, titel, art}] gemerkt in LW.ablage unter 'tabs'. Aktiver Tab = LW.zustand.doc.id.
   - Tabs von gelöschten oder in den Papierkorb gelegten Dokumenten verschwinden beim Prüfen (ausser dem aktiven: ein neues Dokument ist evtl. noch nicht gespeichert).
   - Das Original-HTML-Dossier (art 'htmldossier') und das HTML-Original (art 'htmloriginal', 35d) bekommen keinen Tab.
   Schnittstelle LW.dokTabs (LW.tabs gehört den Tabstopps): { parke, hole, liste, neuZeichnen } (dazu für Tests und Befehle: pruefen, verschiebe, schliesse, waehle). */
(function () {
  'use strict';
  var LW = window.LW;
  var ui = LW.ui || {};
  var SCHLUESSEL = 'tabs';

  var tabs = [];          // [{ id, titel, art }]
  var geparkt = {};       // id -> { v, stempel }  (nur Arbeitsspeicher)
  var speicherZustand = 'leer';
  var fokusId = null;     // Tab mit dem rollenden Tabindex
  var zieht = null;       // id des gerade gezogenen Tabs
  var beschaeftigt = false;
  var pruefLaeuft = false;

  /* ---------- Ablage ---------- */
  function lies() {
    try {
      if (!LW.ablage || !LW.ablage.gemerkt) return [];
      var g = LW.ablage.gemerkt(SCHLUESSEL, []);
      return Array.isArray(g) ? g : [];
    } catch (e) { return []; }
  }
  function merke() {
    try {
      if (LW.ablage && LW.ablage.merke) LW.ablage.merke(SCHLUESSEL, tabs.map(function (t) { return { id: t.id, titel: t.titel, art: t.art }; }));
    } catch (e) { /* egal */ }
  }
  function artVon(doc) { return doc && doc.lernpfad ? 'lernpfad' : (doc && doc.art) || 'dokument'; }
  function aktivId() { return LW.zustand && LW.zustand.doc ? LW.zustand.doc.id : null; }
  function index(id) { for (var i = 0; i < tabs.length; i++) if (tabs[i].id === id) return i; return -1; }

  function start() {
    var seen = {};
    lies().forEach(function (t) {
      if (!t || typeof t.id !== 'string' || seen[t.id] || t.art === 'htmldossier' || t.art === 'htmloriginal') return;
      seen[t.id] = true;
      tabs.push({ id: t.id, titel: String(t.titel == null ? '' : t.titel), art: t.art || 'dokument' });
    });
  }

  /* ---------- Verlauf parken ---------- */
  function parke(doc, v) {
    if (!doc || !doc.id || !v) return;
    geparkt[doc.id] = { v: v, stempel: doc.geaendert };
  }
  function hole(doc) {
    if (!doc || !doc.id) return null;
    var e = geparkt[doc.id];
    if (!e) return null;
    delete geparkt[doc.id];
    if (e.stempel === doc.geaendert) return e.v;
    var hatte = e.v && ((e.v.rueck && e.v.rueck.length) || (e.v.vor && e.v.vor.length));
    if (hatte && ui.toast) ui.toast('Rückgängig für «' + (doc.titel || 'Ohne Titel') + '» geht nicht mehr: Das Dokument wurde inzwischen anderswo geändert.', 'hinweis');
    return null;
  }

  /* ---------- Darstellung ---------- */
  function leiste() { try { return document.getElementById('lw-tabs'); } catch (e) { return null; } }
  function ungespeichert() { return speicherZustand === 'offen' || speicherZustand === 'fehler' || speicherZustand === 'konflikt'; }

  function neuZeichnen() {
    var box = leiste();
    if (!box || !ui.el) return;
    var aktiv = aktivId();
    var hatFokus = false, fid = null;
    try {
      var af = document.activeElement;
      if (af && box.contains(af)) { hatFokus = true; var te = af.closest ? af.closest('[role="tab"]') : null; fid = te ? te.getAttribute('data-id') : null; }
    } catch (e) { /* egal */ }
    while (box.firstChild) box.removeChild(box.firstChild);
    var zeile = box.parentNode && box.parentNode.id === 'lw-tabs-zeile' ? box.parentNode : null;
    if (zeile) { zeile.hidden = tabs.length === 0; box.hidden = false; plusAnhaengen(zeile); } else box.hidden = tabs.length === 0;
    if (fokusId === null || index(fokusId) < 0) fokusId = index(aktiv) >= 0 ? aktiv : (tabs[0] ? tabs[0].id : null);
    var aktivEl = null, fokusEl = null;
    tabs.forEach(function (t) {
      var istAktiv = t.id === aktiv;
      var titel = t.titel || 'Ohne Titel';
      var kinder = [
        ui.sym(t.art === 'praesentation' ? 'folie' : t.art === 'lernpfad' ? 'ziel' : 'seite'),
        ui.el('span', { class: 'lw-tab-titel', text: titel })
      ];
      if (istAktiv && ungespeichert()) kinder.push(ui.el('span', { class: 'lw-tab-punkt', role: 'img', 'aria-label': 'nicht gespeichert', title: 'nicht gespeichert' }));
      kinder.push(ui.el('button', {
        type: 'button', class: 'lw-tab-zu', tabindex: '-1', 'aria-label': '«' + titel + '» schliessen', title: 'Schliessen',
        on: { click: function (e) { e.stopPropagation(); schliesse(t.id); }, mousedown: function (e) { e.stopPropagation(); } }
      }, ui.sym('schliessen')));
      var e = ui.el('div', {
        class: 'lw-tab' + (istAktiv ? ' lw-tab--aktiv' : ''), role: 'tab', 'aria-selected': istAktiv ? 'true' : 'false',
        tabindex: t.id === fokusId ? '0' : '-1', draggable: 'true', title: titel, data: { id: t.id },
        on: {
          click: function () { waehle(t.id); },
          mousedown: function (ev) { if (ev.button === 1) ev.preventDefault(); },
          auxclick: function (ev) { if (ev.button === 1) { ev.preventDefault(); schliesse(t.id); } },
          focus: function () { setzeFokusId(t.id); },
          keydown: function (ev) { taste(ev, t.id); },
          dragstart: function (ev) { zieht = t.id; try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', t.id); } catch (x) { /* egal */ } e.classList.add('lw-tab--zieht'); },
          dragover: function (ev) { if (!zieht) return; ev.preventDefault(); try { ev.dataTransfer.dropEffect = 'move'; } catch (x) { /* egal */ } markiere(e, nachMitte(ev, e)); },
          dragleave: function () { e.classList.remove('lw-tab--vor', 'lw-tab--nach'); },
          drop: function (ev) { if (!zieht) return; ev.preventDefault(); var von = zieht; var nach = nachMitte(ev, e); raeumeZiehen(); verschiebe(von, t.id, nach); },
          dragend: function () { raeumeZiehen(); }
        }
      }, kinder);
      e.setAttribute('aria-label', titel + (istAktiv && ungespeichert() ? ', nicht gespeichert' : ''));
      box.appendChild(e);
      if (istAktiv) aktivEl = e;
      if (t.id === fokusId) fokusEl = e;
    });
    if (hatFokus) {
      var ziel = (fid && tabEl(fid)) || fokusEl || aktivEl;
      if (ziel) try { ziel.focus(); } catch (e2) { /* egal */ }
    }
    if (aktivEl && aktivEl.scrollIntoView) { try { aktivEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e3) { /* egal */ } }
  }

  function tabEl(id) {
    var box = leiste(); if (!box) return null;
    var l = box.querySelectorAll('[role="tab"]');
    for (var i = 0; i < l.length; i++) if (l[i].getAttribute('data-id') === id) return l[i];
    return null;
  }
  function setzeFokusId(id) {
    fokusId = id;
    var box = leiste(); if (!box) return;
    var l = box.querySelectorAll('[role="tab"]');
    for (var i = 0; i < l.length; i++) l[i].setAttribute('tabindex', l[i].getAttribute('data-id') === id ? '0' : '-1');
  }
  function nachMitte(ev, e) {
    var r = e.getBoundingClientRect();
    return ev.clientX > r.left + r.width / 2;
  }
  function markiere(e, nach) {
    var box = leiste();
    if (box) { var l = box.querySelectorAll('.lw-tab--vor, .lw-tab--nach'); for (var i = 0; i < l.length; i++) if (l[i] !== e) l[i].classList.remove('lw-tab--vor', 'lw-tab--nach'); }
    e.classList.toggle('lw-tab--nach', !!nach); e.classList.toggle('lw-tab--vor', !nach);
  }
  function raeumeZiehen() {
    zieht = null;
    var box = leiste(); if (!box) return;
    var l = box.querySelectorAll('.lw-tab--vor, .lw-tab--nach, .lw-tab--zieht');
    for (var i = 0; i < l.length; i++) l[i].classList.remove('lw-tab--vor', 'lw-tab--nach', 'lw-tab--zieht');
  }

  /* ---------- Reihenfolge ---------- */
  /* id vor (nach=false) oder hinter (nach=true) den Tab zielId setzen. true, wenn sich etwas geändert hat. */
  function verschiebe(id, zielId, nach) {
    var i = index(id);
    if (i < 0 || index(zielId) < 0 || id === zielId) return false;
    var vorher = tabs.map(function (t) { return t.id; }).join('|');
    var t = tabs.splice(i, 1)[0];
    var j = index(zielId);
    tabs.splice(nach ? j + 1 : j, 0, t);
    if (tabs.map(function (x) { return x.id; }).join('|') === vorher) return false;
    merke(); neuZeichnen();
    return true;
  }
  function schiebeUm(id, schritt) {
    var i = index(id), j = i + schritt;
    if (i < 0 || j < 0 || j >= tabs.length) return false;
    return verschiebe(id, tabs[j].id, schritt > 0);
  }

  /* ---------- Wechseln und Schliessen ---------- */
  function waehle(id) {
    var doc = LW.zustand && LW.zustand.doc;
    if (doc && doc.id === id) {
      if (LW.zustand.ansicht !== 'editor' && LW.zeigeAnsicht) LW.zeigeAnsicht('editor');
      return Promise.resolve(doc);
    }
    if (!LW.oeffne) return Promise.resolve(null);
    return Promise.resolve(LW.oeffne(id)).then(function (d) { if (!d) pruefen(); return d || null; }, function () { pruefen(); return null; });
  }
  function entferne(id) {
    var i = index(id);
    if (i >= 0) tabs.splice(i, 1);
    delete geparkt[id];
    if (fokusId === id) fokusId = null;
    merke(); neuZeichnen();
  }
  function schliesse(id) {
    var i = index(id);
    if (i < 0) return Promise.resolve(false);
    if (id !== aktivId()) { entferne(id); return Promise.resolve(true); }
    var nb = tabs[i + 1] || tabs[i - 1];
    if (nb) {
      return waehle(nb.id).then(function (d) { if (d) { entferne(id); return true; } return false; });
    }
    if (!LW.dokumentSchliessen) return Promise.resolve(false);
    return Promise.resolve(LW.dokumentSchliessen()).then(function (ok) { if (ok) entferne(id); return !!ok; }, function () { return false; });
  }
  function wechsleRelativ(schritt) {
    if (tabs.length < 2 || beschaeftigt) return;
    var i = index(aktivId());
    var j = i < 0 ? 0 : (i + schritt + tabs.length) % tabs.length;
    beschaeftigt = true;
    waehle(tabs[j].id).then(function () { beschaeftigt = false; }, function () { beschaeftigt = false; });
  }

  /* ---------- Tastatur ---------- */
  function taste(ev, id) {
    var k = ev.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      ev.preventDefault();
      var s = k === 'ArrowLeft' ? -1 : 1;
      if (ev.altKey && ev.shiftKey) { schiebeUm(id, s); return; }
      var j = index(id) + s;
      if (j >= 0 && j < tabs.length) { setzeFokusId(tabs[j].id); var e = tabEl(tabs[j].id); if (e) e.focus(); }
    } else if (k === 'Enter' || k === ' ') {
      ev.preventDefault(); waehle(id);
    } else if (k === 'Delete' || k === 'Backspace') {
      ev.preventDefault(); schliesse(id);
    }
  }
  function globaleTaste(ev) {
    if (ev.key !== 'Tab' || !ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (!LW.zustand || LW.zustand.ansicht !== 'editor' || tabs.length < 2) return;
    try { if (ui.dialogOffen && ui.dialogOffen()) return; } catch (e) { /* egal */ }
    ev.preventDefault(); ev.stopPropagation();
    wechsleRelativ(ev.shiftKey ? -1 : 1);
  }

  /* ---------- «+» neben der Tab-Liste (Wunsch David 30.11.2026) ----------
     Ausserhalb von role=tablist (dort sind nur Tabs erlaubt) und ausserhalb des Rollbereichs; einmal erzeugt, damit Menü-Zustand und Fokus beim Neuzeichnen bleiben. */
  var plusKnopf = null, menuWarOffen = false;
  function plusAnhaengen(zeile) {
    if (!plusKnopf) {
      plusKnopf = ui.el('button', {
        type: 'button', class: 'lw-tabs-plus', 'aria-label': 'Dokument öffnen oder neu anlegen', 'aria-haspopup': 'menu', title: 'Dokument öffnen oder neu anlegen',
        on: {
          /* pointerdown kommt vor dem mousedown, mit dem 02-ui.js das offene Menü schliesst: so schliesst ein zweiter Klick das Menü, statt es neu zu öffnen */
          pointerdown: function () { menuWarOffen = plusKnopf.getAttribute('aria-expanded') === 'true'; },
          click: function () { if (menuWarOffen) { menuWarOffen = false; return; } plusMenue(plusKnopf); }
        }
      }, ui.sym('plus'));
    }
    if (plusKnopf.parentNode !== zeile) zeile.appendChild(plusKnopf);
  }

  /* ---------- Menü am «+» ---------- */
  var MAX_ZULETZT = 8;
  function zuletztOhneTab() {
    if (!LW.ablage || !LW.ablage.liste) return Promise.resolve([]);
    var p;
    try { p = Promise.resolve(LW.ablage.liste()); } catch (e) { return Promise.resolve([]); }
    return p.then(function (l) {
      return (Array.isArray(l) ? l : []).filter(function (e) { return e && !e.korb && e.art !== 'htmldossier' && e.art !== 'htmloriginal' && index(e.id) < 0; })
        .sort(function (a, b) { return String(b.geaendert || '').localeCompare(String(a.geaendert || '')); }).slice(0, MAX_ZULETZT);
    }, function () { return []; });
  }
  function plusMenue(knopf) {
    if (!ui.menu || !knopf) return Promise.resolve(null);
    return zuletztOhneTab().then(function (zuletzt) {
      var eintraege = [{ text: 'Neues Dokument …', aktion: function () { if (LW.fuehreAus) LW.fuehreAus('dokument.neu'); } }, 'trenner'];
      if (zuletzt.length) zuletzt.forEach(function (e) { eintraege.push({ text: e.titel || 'Ohne Titel', aktion: function () { waehle(e.id); } }); });
      else eintraege.push({ text: 'Keine weiteren Dokumente', gesperrt: 'Alle Dokumente sind schon als Tab offen.' });
      eintraege.push('trenner', { text: 'Alle in der Bibliothek …', aktion: function () { if (LW.zeigeAnsicht) LW.zeigeAnsicht('bibliothek'); } });
      if (!knopf.isConnected) return null;   // Leiste in der Zwischenzeit weg (z. B. Ansicht gewechselt)
      try { knopf.focus(); } catch (e) { /* egal */ }
      var r = knopf.getBoundingClientRect();
      ui.menu(r.left, r.bottom + 6, eintraege, { titel: 'Dokument öffnen oder neu anlegen' });
      return eintraege;
    });
  }

  /* ---------- Prüfen gegen die Ablage ---------- */
  function pruefen() {
    if (!LW.ablage || !LW.ablage.liste) return Promise.resolve();
    var p;
    try { p = Promise.resolve(LW.ablage.liste()); } catch (e) { return Promise.resolve(); }
    return p.then(function (eintraege) {
      if (!Array.isArray(eintraege)) return;
      var karte = {};
      eintraege.forEach(function (e) { if (e && !e.korb) karte[e.id] = e; });
      var aktiv = aktivId(), geaendert = false;
      tabs = tabs.filter(function (t) {
        if (t.id === aktiv) return true;
        if (!karte[t.id]) { delete geparkt[t.id]; geaendert = true; return false; }
        return true;
      });
      tabs.forEach(function (t) {
        var e = karte[t.id];
        if (e && e.titel != null && e.titel !== t.titel) { t.titel = String(e.titel); geaendert = true; }
      });
      Object.keys(geparkt).forEach(function (id) { if (index(id) < 0) delete geparkt[id]; });
      if (geaendert) { merke(); neuZeichnen(); }
    }).catch(function () { /* Ablage nicht erreichbar: Tabs bleiben, wie sie sind */ });
  }

  /* ---------- Ereignisse ---------- */
  LW.an('doc-geladen', function (doc) {
    if (doc && doc.id && doc.art !== 'htmldossier' && doc.art !== 'htmloriginal') {
      var i = index(doc.id);
      var titel = doc.titel == null ? '' : String(doc.titel);
      if (i < 0) tabs.push({ id: doc.id, titel: titel, art: artVon(doc) });
      else { tabs[i].titel = titel; tabs[i].art = artVon(doc); }
      fokusId = doc.id;
      merke();
    }
    neuZeichnen();
  });
  LW.an('doc-geaendert', function () {
    var doc = LW.zustand && LW.zustand.doc;
    if (!doc) return;
    var i = index(doc.id);
    if (i < 0) return;
    var titel = doc.titel == null ? '' : String(doc.titel);
    if (tabs[i].titel === titel) return;
    tabs[i].titel = titel; merke(); neuZeichnen();
  });
  LW.an('speicher', function (z) {
    var vorher = ungespeichert();
    speicherZustand = z;
    if (vorher !== ungespeichert()) neuZeichnen();
  });
  LW.an('ansicht', function () { pruefen(); });

  try { window.addEventListener('keydown', globaleTaste, true); } catch (e) { /* egal */ }

  start();
  neuZeichnen();
  pruefen();

  /* Eigener Name: LW.tabs gehört den Tabstopps (12-text.js, Lineal, PDF) */
  var T = LW.dokTabs = {};
  T.parke = parke; T.hole = hole; T.neuZeichnen = neuZeichnen;
  T.liste = function () { return tabs.map(function (t) { return { id: t.id, titel: t.titel, art: t.art }; }); };
  T.pruefen = pruefen; T.plusMenue = plusMenue; T.zuletztOhneTab = zuletztOhneTab; T.verschiebe = verschiebe; T.schliesse = schliesse; T.waehle = waehle;
})();
