/* == 17g-varianten.js: Bausteine aus Davids Dossiers (LS 1.05, 2.05–2.08), voll bearbeitbar, mit Schaltern (Wunsch David 29.11.2026). ==
   Grundsatz G1: Ein Baustein besteht nur aus normalen Blöcken (Absätze mit Formatvorlage, Tabellen). Jeder Text ist direkt auf der Seite
   bearbeitbar (alle Zeichenformate, Listen, Links, Rückgängig); Zeilen, Spalten und Absätze lassen sich hinzufügen und entfernen; nichts ist gesperrt.
   Die Blöcke tragen nur eine Marke b.bs = { g: Gruppen-Id, art, rolle, s: Schalter }. Ein neuer Absatz (Enter) erbt die Marke und gehört so zum Kasten.

   API (auch für Opus A):
     LW.varianten.FAMILIEN                 { A, B, C, frei } je { name, palette }
     LW.varianten.palette(fam)             -> { rolle: '#RRGGBB' } (Kopie; 'frei' liefert die Design-Farben des Dokuments)
     LW.varianten.farbe(s, rolle)          Hex der Rolle in der Familie s.stil (Rückfall: Familie A)
     LW.varianten.SCHALTER                 [{ id, name, werte: [[wert, Beschriftung]] }]  stil, form, fuellung, akzent, icon, groesse
     LW.varianten.registriere(def)         def = { id, name, gruppe, beschreibung?, standard: {schalter}, schalter?: [ids, die gelten],
                                             akzente?: [rollen], varianten: [{ name, s: {schalter} }], bau: function (s, V) -> [teil] }
         teil = { rolle, absatz: { vorlage: {Felder einer Formatvorlage, ohne id}, html } }
              | { rolle, tabelle: { kopfzeilen, spalten: [Gewichte], abw?: {Tabellenformat-Werte}, zeilen: [[{ html, cs?, rs?, abw?: {fuellung, farbe, fett, ausrichtung, ...} }]] } }
         Zusätzliche Vorlagenfelder (nur hier, CSS aus diesem Modul): ecken (pt), linieRechts ({breite,farbe,stil}), kasten (Schlüssel: Absätze
         mit gleichem Schlüssel hintereinander bilden einen Kasten), symbol (Name aus dem Sprite, z. B. 'marke'), symbolFarbe.
     LW.varianten.bauteile()               alle registrierten Bauteile
     LW.varianten.einfuegen(artId, s?)     fügt hinter der Schreibmarke ein (ein Rückgängig-Schritt)
     LW.varianten.anwenden(g, aenderung)   Schalter einer Gruppe ändern; Text und Zelleninhalt bleiben
     LW.varianten.gruppeVonAuswahl()       { g, art, s } oder null
     LW.varianten.vorschau(artId, s)       HTML-Element mit Inline-Stilen (für die Galerie)
     LW.varianten.zeigen()                 Galerie (Befehl varianten.zeigen)
   == */
(function () {
  'use strict';
  var LW = window.LW, ui = LW.ui, el = ui.el, V = LW.varianten = {};

  /* ---------- Farbwelten (gemessen an den Seitenbildern, KATALOG.md Abschnitt 1) ---------- */
  V.FAMILIEN = {
    A: { name: 'Lernpfad 1.05', palette: { auftrag: '#391809', wissen: '#8B4303', einstieg: '#B99268', lerncheck: '#ECA204', loesung: '#94643F', nachschlagen: '#2C261E',
      kbalken: '#70330D', chip: '#FDD194', creme: '#FBF5E9', flaeche: '#F6EEE4', linie: '#E2D3C3', text: '#2A1A10', hell: '#FFFFFF', gruen: '#2F5228', blau: '#2E4A66', erledigt: '#B3A493', naechstes: '#BF9C76', spaeter: '#D8C3AC' } },
    B: { name: 'Lernpfad 2.06', palette: { auftrag: '#5B3726', wissen: '#6E7347', einstieg: '#9E7866', lerncheck: '#94643F', loesung: '#94643F', nachschlagen: '#7D4B33',
      kbalken: '#653F2D', chip: '#A4502C', creme: '#FBF3EE', flaeche: '#F6E9E1', linie: '#E6D5CA', text: '#2A1A10', hell: '#FFFFFF', gruen: '#4F6B3A', blau: '#3F5B73', erledigt: '#C9B8AC', naechstes: '#C0956E', spaeter: '#D9BFA7' } },
    C: { name: 'Arbeitsdossier', palette: { auftrag: '#5B3A29', wissen: '#976B3F', einstieg: '#C49A6C', lerncheck: '#442B1E', loesung: '#7E6457', nachschlagen: '#5B3A29',
      kbalken: '#EADFD2', chip: '#5B3A29', creme: '#F7F2EC', flaeche: '#EADFD2', linie: '#C49A6C', text: '#2A1A10', hell: '#FFFFFF', gruen: '#2F5228', blau: '#2E4A66', erledigt: '#7E6457', naechstes: '#976B3F', spaeter: '#C49A6C' } },
    frei: { name: 'Frei (Farben des Designs)', palette: null }
  };
  V.ROLLEN = [['auftrag', 'Auftrag'], ['wissen', 'Wissen'], ['einstieg', 'Einstieg'], ['lerncheck', 'Lerncheck'], ['loesung', 'Lösung'], ['nachschlagen', 'Nachschlagen'],
    ['kbalken', 'Kompetenz'], ['chip', 'Etikett'], ['gruen', 'Grün'], ['blau', 'Blau']];
  function hex(x) { return /^#[0-9a-f]{6}$/i.test(x || '') ? x.toUpperCase() : null; }
  function mischen(a, b, t) {   // a nach b, t 0..1
    a = hex(a) || '#000000'; b = hex(b) || '#FFFFFF';
    var r = [1, 3, 5].map(function (i) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); return Math.round(x + (y - x) * t); });
    return '#' + r.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('').toUpperCase();
  }
  V.mischen = mischen;
  V.palette = function (fam) {
    var f = V.FAMILIEN[fam] || V.FAMILIEN.A, out = {};
    if (f.palette) { Object.keys(f.palette).forEach(function (k) { out[k] = f.palette[k]; }); return out; }
    var doc = LW.zustand && LW.zustand.doc, F = function (r, d) { return hex(LW.farbe ? LW.farbe(doc, '@' + r, d) : d) || d; };
    var ak = F('akzent', '#9A4A22'), tx = F('text', '#2C100E'), fl = F('flaeche', '#F3E9E1'), li = F('linie', '#8A6F63');
    Object.keys(V.FAMILIEN.A.palette).forEach(function (k) { out[k] = V.FAMILIEN.A.palette[k]; });
    out.auftrag = tx; out.wissen = ak; out.einstieg = mischen(ak, '#FFFFFF', 0.35); out.lerncheck = mischen(ak, '#FFFFFF', 0.15); out.loesung = mischen(tx, ak, 0.5);
    out.nachschlagen = tx; out.kbalken = mischen(tx, ak, 0.35); out.chip = ak; out.creme = mischen(fl, '#FFFFFF', 0.5); out.flaeche = fl; out.linie = li; out.text = tx;
    return out;
  };
  V.farbe = function (s, rolle) { var p = V.palette(s && s.stil); return p[rolle] || V.FAMILIEN.A.palette[rolle] || '#5B3726'; };
  /* Lesbare Schrift auf einer Fläche: hell auf dunkel, dunkel auf hell */
  V.aufFlaeche = function (f) {
    f = hex(f) || '#FFFFFF';
    var r = parseInt(f.substr(1, 2), 16), g = parseInt(f.substr(3, 2), 16), b = parseInt(f.substr(5, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 150 ? '#FFFFFF' : '#2A1A10';
  };

  V.SCHALTER = [
    { id: 'stil', name: 'Stil', werte: [['A', 'Lernpfad 1.05'], ['B', 'Lernpfad 2.06'], ['C', 'Arbeitsdossier'], ['frei', 'Frei (Design)']] },
    { id: 'form', name: 'Form', werte: [['eckig', 'Eckig'], ['rund', 'Rund'], ['pille', 'Pille']] },
    { id: 'fuellung', name: 'Füllung', werte: [['voll', 'Gefüllt'], ['rand', 'Umrandet'], ['balken', 'Nur Balken'], ['hell', 'Hell']] },
    { id: 'akzent', name: 'Farbe', werte: V.ROLLEN },
    { id: 'icon', name: 'Icon', werte: [['an', 'Mit Icon'], ['aus', 'Ohne Icon']] },
    { id: 'groesse', name: 'Grösse', werte: [['normal', 'Normal'], ['kompakt', 'Kompakt']] }
  ];
  var STANDARD = { stil: 'A', form: 'rund', fuellung: 'hell', akzent: 'wissen', icon: 'an', groesse: 'normal' };
  V.ecken = function (s, gross) { return s.form === 'eckig' ? 0 : s.form === 'pille' ? (gross ? 14 : 10) : (s.stil === 'C' ? 0 : 6); };

  /* ---------- Bauteile ---------- */
  var arten = [], artNach = {};
  V.registriere = function (def) {
    if (!def || !def.id || typeof def.bau !== 'function') throw new Error('LW.varianten.registriere: id und bau nötig');
    if (artNach[def.id]) { console.warn('LW.varianten: Bauteil-Id doppelt, das spätere ersetzt das frühere: ' + def.id); arten = arten.filter(function (a) { return a.id !== def.id; }); }
    artNach[def.id] = def; arten.push(def);
    LW.melde && LW.melde('varianten-neu', def);
    return def;
  };
  V.bauteile = function () { return arten.slice(); };
  V.art = function (id) { return artNach[id] || null; };
  function voll(def, s) {
    var o = {}; Object.keys(STANDARD).forEach(function (k) { o[k] = STANDARD[k]; });
    Object.keys((def && def.standard) || {}).forEach(function (k) { o[k] = def.standard[k]; });
    Object.keys(s || {}).forEach(function (k) { if (s[k] != null) o[k] = s[k]; });
    return o;
  }
  V.voll = voll;
  function schluessel(s) { return ['stil', 'form', 'fuellung', 'akzent', 'icon', 'groesse'].map(function (k) { return String(s[k] || '-'); }).join('.'); }
  function bauen(def, s) {
    var teile = def.bau(s, V) || [];
    return teile.filter(function (t) { return t && (t.absatz || t.tabelle || typeof t.objekte === 'function'); });
  }

  /* ---------- Formatvorlagen im Dokument anlegen ---------- */
  var VFELDER = { schrift: 1, groesse: 1, fett: 1, kursiv: 1, farbe: 1, zeilenhoehe: 1, davor: 1, danach: 1, ausrichtung: 1, flaeche: 1, innen: 1,
    linieOben: 1, linieUnten: 1, linieLinks: 1, einzugLinks: 1, einzugRechts: 1, einzugErste: 1, versal: 1, laufweite: 1, unterstrichen: 1, umbruch: 1,
    ecken: 1, linieRechts: 1, kasten: 1, symbol: 1, symbolFarbe: 1 };
  VFELDER.schrift = 1;
  /* nr: wievielter Teil derselben Rolle (gleiche Rolle mehrfach mit verschiedenem Aussehen, z. B. zwei Knöpfe) */
  function vorlageId(def, rolle, s, nr) { return 'bs-' + def.id + '-' + rolle + (nr ? '-' + nr : '') + '-' + schluessel(s).replace(/[^a-z0-9]+/gi, '-'); }
  function legeVorlage(doc, id, name, v) {
    doc.vorlagen = doc.vorlagen || {};
    var schrift = 'Century Gothic';   /* Davids Standardschrift (29.11.2026); eine Vorlage kann eine andere setzen */
    var neu = { id: id, name: name, art: 'absatz', schrift: schrift, groesse: 11, fett: false, kursiv: false, farbe: '#2A1A10', zeilenhoehe: 1.35, davor: 0, danach: 6, ebene: 0, fest: false, folge: id, baustein: true };
    Object.keys(v || {}).forEach(function (k) { if (VFELDER[k]) neu[k] = JSON.parse(JSON.stringify(v[k])); });
    var alt = doc.vorlagen[id];
    if (alt && JSON.stringify(alt) === JSON.stringify(neu)) return;
    doc.vorlagen[id] = neu;
  }
  function blockAusTeil(doc, def, t, s, g, rollenName, nr) {
    var mark = { g: g, art: def.id, rolle: t.rolle, s: JSON.parse(JSON.stringify(s)) };
    if (t.absatz) {
      var id = vorlageId(def, t.rolle, s, nr);
      legeVorlage(doc, id, def.name + ' · ' + (rollenName || t.rolle), t.absatz.vorlage || {});
      var b = LW.neuerBlock(id, LW.saeubern(t.absatz.html || ''));
      if (t.absatz.liste) b.liste = JSON.parse(JSON.stringify(t.absatz.liste));
      b.bs = mark; return b;
    }
    var T = t.tabelle, zeilen = (T.zeilen || []).map(function (z) {
      return z.map(function (c) {
        if (c && c.weg) return { weg: true };
        var o = { html: LW.saeubern((c && c.html) || ''), cs: (c && c.cs) || 1, rs: (c && c.rs) || 1 };
        if (c && c.abw) o.abw = JSON.parse(JSON.stringify(c.abw));
        return o;
      });
    });
    var tb = { id: LW.neueId('b'), typ: 'tabelle', kopfzeilen: T.kopfzeilen || 0, spalten: (T.spalten || zeilen[0].map(function () { return 1; })).slice(), zeilen: zeilen };
    if (T.abw) tb.abw = tabAbw(T.abw);
    if (T.stil) tb.stil = T.stil;
    tb.bs = mark; return tb;
  }

  /* ---------- Teiltyp «objekte» (für Opus A: Titelseiten, Schaubilder, Formen-Gruppen) ----------
     teil = { rolle, objekte: function (s, V, ort, doc) -> [rahmen] }   SYNCHRON, ändert doc direkt (z. B. ort.seite.rahmen.push(...)) und gibt
     die neu angelegten Rahmen/Objekte zurück. ort = { seite, rahmen (Textrahmen der Schreibmarke), pos, ersetzen: [alte Objekte derselben Rolle] }.
     17g markiert die Rückgabe mit r.bs und klammert alles in EINEN Rückgängig-Schritt. Beim Schalterwechsel ruft V.anwenden die Funktion erneut
     mit ort.ersetzen (Kopien der alten Objekte, z. B. um deren Text zu übernehmen) und entfernt danach die alten Objekte. */
  function objekteAnlegen(doc, def, t, s, g, ort) {
    var mark = { g: g, art: def.id, rolle: t.rolle, s: JSON.parse(JSON.stringify(s)) };
    var neu = t.objekte(s, V, ort, doc) || [];
    if (neu && typeof neu.then === 'function') throw new Error('Teil «objekte» muss synchron sein (' + def.id + ')');
    neu.forEach(function (r) { if (r) r.bs = JSON.parse(JSON.stringify(mark)); });
    return neu;
  }

  /* Tabellenformat: das Dokument kennt die Kopffläche als «kopf» (06c LW.zellFormat); «kopfFuellung» (frühere Brief-Angabe) wird übersetzt */
  function tabAbw(a) { var o = JSON.parse(JSON.stringify(a)); if (o.kopfFuellung && !o.kopf) o.kopf = o.kopfFuellung; delete o.kopfFuellung; return o; }

  /* ---------- Einfügen ---------- */
  function ort() {
    var E = LW.editor; if (E.syncAusDom) E.syncAusDom();
    var a = E.auswahl ? E.auswahl() : {}, fest = E.festGewaehlt ? E.festGewaehlt() : null;
    return { seitenId: a.rahmenId ? a.seitenId : LW.zustand.seitenId, rahmenId: a.rahmenId, blockIds: fest ? [fest] : (a.blockIds || []).slice() };
  }
  function textRahmen(r) { return r && (r.typ === 'text' || !r.typ); }
  V.einfuegen = function (artId, sTeil) {
    var def = artNach[artId]; if (!def) return false;
    var g = LW.gesperrt && LW.gesperrt(); if (g) { ui.toast(g, 'hinweis'); return false; }
    var s = voll(def, sTeil), o = ort(), gid = LW.neueId('g');
    return !!LW.aendern('«' + def.name + '» einfügen', function (doc) { einsetzenIn(doc, def, s, o, gid); });
  };
  /* nacht-par-c: derselbe Einbau in ein beliebiges Dokument (Export eines Bausteins zu HTML, 35p-c); -> Gruppen-Id */
  V.inDokument = function (artId, sTeil, doc, o) {
    var def = artNach[artId]; if (!def) return null;
    var gid = LW.neueId('g'); einsetzenIn(doc, def, voll(def, sTeil), o || { seitenId: doc.seiten[0] && doc.seiten[0].id, rahmenId: null, blockIds: [] }, gid); return gid;
  };
  function einsetzenIn(doc, def, s, o, gid) {   // nacht-par-c: Rumpf von V.einfuegen (unverändert)
      var seite = null, rahmen = null;
      doc.seiten.forEach(function (x) { if (x.id === o.seitenId) seite = x; });
      if (!seite) seite = doc.seiten[0];
      seite.rahmen.forEach(function (r) { if (textRahmen(r) && r.id === o.rahmenId) rahmen = r; });
      if (!rahmen) ['haupt', 'inhalt'].forEach(function (rolle) { if (!rahmen) seite.rahmen.forEach(function (r) { if (!rahmen && textRahmen(r) && r.rolle === rolle) rahmen = r; }); });
      if (!rahmen) seite.rahmen.forEach(function (r) { if (!rahmen && textRahmen(r)) rahmen = r; });
      if (!rahmen) throw new Error('Auf dieser Seite gibt es keinen Textrahmen.');
      var alt = LW.rahmenBloecke(rahmen, doc), pos = alt.length, letzter = o.blockIds.length ? o.blockIds[o.blockIds.length - 1] : null;
      alt.forEach(function (b, i) { if (b.id === letzter) pos = i + 1; });
      var alleTeile = bauen(def, s);
      var zaehlerE = {};
      var neu = alleTeile.filter(function (t) { return !t.objekte; }).map(function (t) { var n = zaehlerE[t.rolle] || 0; zaehlerE[t.rolle] = n + 1; return blockAusTeil(doc, def, t, s, gid, t.name, n); });
      alleTeile.forEach(function (t) { if (t.objekte) objekteAnlegen(doc, def, t, s, gid, { seite: seite, rahmen: rahmen, pos: pos }); });
      if (neu.length) {
        var nb = alt.slice();
        Array.prototype.splice.apply(nb, [pos, 0].concat(neu));
        if (!nb[pos + neu.length] && rahmen.rolle !== 'frei') nb.push(LW.neuerBlock(LW.rahmenVorlage(rahmen)));
        rahmen.bloecke = nb;
      }
  }

  /* ---------- Schalter einer Gruppe ändern ---------- */
  function gruppenBloecke(g) {
    var out = [];
    LW.alleBloecke(function (b) { if (b.bs && b.bs.g === g) out.push(b); });
    var d = LW.zustand && LW.zustand.doc;
    ((d && d.seiten) || []).forEach(function (s) { (s.rahmen || []).forEach(function (r) { if (r.bs && r.bs.g === g) out.push(r); }); });
    return out;
  }
  V.anwenden = function (g, aenderung) {
    var liste = gruppenBloecke(g); if (!liste.length) return false;
    var def = artNach[liste[0].bs.art]; if (!def) return false;
    var s = voll(def, liste[0].bs.s); Object.keys(aenderung || {}).forEach(function (k) { s[k] = aenderung[k]; });
    var teile = bauen(def, s), nachRolle = {};
    teile.forEach(function (t) { (nachRolle[t.rolle] = nachRolle[t.rolle] || []).push(t); });
    return !!LW.aendern('«' + def.name + '» umgestalten', function (doc) {
      teile.forEach(function (t) {
        if (!t.objekte) return;
        (doc.seiten || []).forEach(function (seite) {
          var alte = (seite.rahmen || []).filter(function (r) { return r.bs && r.bs.g === g && r.bs.rolle === t.rolle; });
          if (!alte.length) return;
          objekteAnlegen(doc, def, t, s, g, { seite: seite, rahmen: null, pos: 0, ersetzen: JSON.parse(JSON.stringify(alte)) });
          seite.rahmen = seite.rahmen.filter(function (r) { return alte.indexOf(r) < 0; });
        });
      });
      var zaehler = {};
      LW.alleBloecke(function (b) {
        if (!b.bs || b.bs.g !== g) return;
        var kand = nachRolle[b.bs.rolle] || [], i = zaehler[b.bs.rolle] || 0, ki = Math.min(i, kand.length - 1), t = kand[ki];
        zaehler[b.bs.rolle] = i + 1;
        b.bs.s = JSON.parse(JSON.stringify(s));
        if (!t) return;
        if (t.absatz && b.typ === 'absatz') {
          var id = vorlageId(def, t.rolle, s, ki);
          legeVorlage(doc, id, def.name + ' · ' + (t.name || t.rolle), t.absatz.vorlage || {});
          b.vorlage = id;
        } else if (t.tabelle && b.typ === 'tabelle') {
          var T = t.tabelle;
          if (T.abw) b.abw = tabAbw(T.abw); else delete b.abw;
          (b.zeilen || []).forEach(function (z, r) {
            var tz = T.zeilen[Math.min(r, T.zeilen.length - 1)] || [];
            z.forEach(function (c, ci) {
              if (!c || c.weg) return;
              var tc = tz[Math.min(ci, tz.length - 1)];
              if (tc && tc.abw) c.abw = JSON.parse(JSON.stringify(tc.abw)); else delete c.abw;
            });
          });
        }
      });
    });
  };
  V.gruppeVonAuswahl = function () {
    var E = LW.editor, a = E && E.auswahl ? E.auswahl() : null, ids = (a && a.blockIds) || [], fund = null;
    var gew = LW.objekte && LW.objekte.gewaehlteRahmen ? LW.objekte.gewaehlteRahmen() : [];
    gew.forEach(function (r) { if (!fund && r && r.bs) fund = r.bs; });
    if (fund) return { g: fund.g, art: fund.art, s: voll(artNach[fund.art], fund.s) };
    if (!ids.length) return null;
    LW.alleBloecke(function (b) { if (!fund && b.bs && ids.indexOf(b.id) >= 0) fund = b.bs; });
    if (!fund) {   // Schreibmarke in einer Tabellenzelle
      var sel = window.getSelection && window.getSelection(), n = sel && sel.anchorNode, t = n && (n.nodeType === 1 ? n : n.parentElement);
      var tb = t && t.closest ? t.closest('table[data-block]') : null, id = tb && tb.getAttribute('data-block');
      if (id) LW.alleBloecke(function (b) { if (!fund && b.id === id && b.bs) fund = b.bs; });
    }
    return fund ? { g: fund.g, art: fund.art, s: voll(artNach[fund.art], fund.s) } : null;
  };

  /* ---------- CSS für die Zusatzfelder (ecken, linieRechts, kasten, symbol) ---------- */
  var symbolCache = {};
  function symbolUrl(name, farbe) {
    var k = name + farbe; if (symbolCache[k]) return symbolCache[k];
    var sy = document.getElementById('s-' + name); if (!sy) return '';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (sy.getAttribute('viewBox') || '0 0 16 16') + '" fill="none" stroke="' + farbe +
      '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + sy.innerHTML + '</svg>';
    return (symbolCache[k] = 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27') + '")');
  }
  V.symbolUrl = symbolUrl;
  function css(doc) {
    var out = [], gruppen = {};
    Object.keys((doc && doc.vorlagen) || {}).forEach(function (id) {
      var v = doc.vorlagen[id]; if (!v || !v.baustein) return;
      var S = '[data-vorlage="' + id + '"]', c = '';
      if (v.ecken) c += 'border-radius:' + v.ecken + 'pt;';
      if (v.linieRechts && v.linieRechts.breite) c += 'border-right:' + v.linieRechts.breite + 'pt ' + (v.linieRechts.stil === 'gestrichelt' ? 'dashed' : 'solid') + ' ' + (hex(v.linieRechts.farbe) || '#000') + ';';
      if (c) out.push(S + '{' + c + '}');
      if (v.symbol) {
        var u = symbolUrl(v.symbol, hex(v.symbolFarbe) || hex(v.farbe) || '#2A1A10');
        if (u) out.push(S + '::before{content:"";display:inline-block;width:1.15em;height:1.15em;margin-right:.45em;vertical-align:-.2em;background:' + u + ' center/contain no-repeat}');
      }
      if (v.kasten) (gruppen[v.kasten] = gruppen[v.kasten] || []).push(S);
    });
    Object.keys(gruppen).forEach(function (k) {
      var alle = ':is(' + gruppen[k].join(',') + ')';
      out.push(alle + ':has(+' + alle + '){margin-bottom:0!important;border-bottom-left-radius:0!important;border-bottom-right-radius:0!important;border-bottom-style:none!important;padding-bottom:1pt!important}');
      out.push(alle + '+' + alle + '{margin-top:0!important;border-top-left-radius:0!important;border-top-right-radius:0!important;border-top-style:none!important;padding-top:1pt!important}');
    });
    return out.join('\n');
  }
  var cssEl = null, letztesCss = '';
  function cssNeu() {
    var c = css(LW.zustand && LW.zustand.doc);
    if (c === letztesCss) return; letztesCss = c;
    if (!cssEl) { cssEl = document.createElement('style'); cssEl.id = 'lw-varianten-css'; document.head.appendChild(cssEl); }
    cssEl.textContent = c;
  }
  V.css = css;
  if (LW.an) { ['doc-geaendert', 'dokument-geoeffnet', 'doc-neu', 'aenderung', 'rueckgaengig'].forEach(function (n) { LW.an(n, cssNeu); }); }
  setInterval(cssNeu, 1500);   // Rückfall: Ereignisnamen ändern sich; die Prüfung ist billig (Vergleich eines Strings)

  /* ---------- Vorschau (Inline-Stile) ---------- */
  function vorlageStil(v) {
    var c = 'margin:0;font-family:"' + (v.schrift || 'Century Gothic') + '",sans-serif;font-size:' + ((v.groesse || 11) * 0.82) + 'pt;line-height:' + (v.zeilenhoehe || 1.35) + ';color:' + (v.farbe || '#2A1A10') + ';';
    if (v.fett) c += 'font-weight:700;'; if (v.kursiv) c += 'font-style:italic;';
    if (v.flaeche) c += 'background:' + v.flaeche + ';';
    var i = (v.innen || 0) * 0.82;
    if (v.flaeche || v.linieLinks || v.linieOben || v.linieUnten) c += 'padding:' + i + 'pt;';
    [['linieOben', 'top'], ['linieUnten', 'bottom'], ['linieLinks', 'left'], ['linieRechts', 'right']].forEach(function (x) {
      var l = v[x[0]]; if (l && l.breite) c += 'border-' + x[1] + ':' + l.breite + 'pt ' + (l.stil === 'gestrichelt' ? 'dashed' : 'solid') + ' ' + l.farbe + ';';
    });
    if (v.ecken) c += 'border-radius:' + v.ecken + 'pt;';
    if (v.versal === 'gross') c += 'text-transform:uppercase;';
    if (v.laufweite) c += 'letter-spacing:' + v.laufweite + 'pt;';
    if (v.ausrichtung === 'mitte') c += 'text-align:center;';
    if (v.einzugLinks) c += 'margin-left:' + v.einzugLinks * 0.82 + 'mm;';
    if (v.einzugRechts) c += 'margin-right:' + v.einzugRechts * 0.82 + 'mm;';
    if (v.einzugErste) c += 'text-indent:' + v.einzugErste * 0.82 + 'mm;';
    if (v.davor) c += 'margin-top:' + v.davor * 0.82 + 'pt;';
    if (v.danach) c += 'margin-bottom:' + v.danach * 0.82 + 'pt;';
    return c;
  }
  V.vorschau = function (artId, sTeil) {
    var def = artNach[artId], s = voll(def, sTeil);
    if (def && typeof def.vorschau === 'function') { var eigen = def.vorschau(s, V); if (eigen) return eigen; }   /* eigene Vorschau einer Art (z. B. Objekte) */
    var box = el('div', { class: 'lw-var-vorschau' });
    var vorher = null;
    bauen(def, s).forEach(function (t) {
      if (t.objekte) { var ph = document.createElement('p'); ph.textContent = '(' + (t.name || t.rolle) + ')'; ph.setAttribute('style', 'margin:0;font-size:8pt;color:#8A7060'); box.appendChild(ph); vorher = null; return; }
      if (t.absatz) {
        var v = t.absatz.vorlage || {}, p = document.createElement('p');
        p.setAttribute('style', vorlageStil(v)); p.innerHTML = LW.saeubern(t.absatz.html || '') || '&nbsp;';
        if (v.symbol) { var i = document.createElement('span'); i.setAttribute('style', 'display:inline-block;width:1.1em;height:1.1em;margin-right:.4em;vertical-align:-.2em;background:' + symbolUrl(v.symbol, v.symbolFarbe || v.farbe || '#2A1A10') + ' center/contain no-repeat'); p.insertBefore(i, p.firstChild); }
        if (vorher && v.kasten && vorher.kasten === v.kasten) { p.style.marginTop = '0'; p.style.borderTop = 'none'; p.style.borderTopLeftRadius = p.style.borderTopRightRadius = '0'; box.lastChild.style.marginBottom = '0'; box.lastChild.style.borderBottomLeftRadius = box.lastChild.style.borderBottomRightRadius = '0'; box.lastChild.style.borderBottom = 'none'; }
        box.appendChild(p); vorher = v;
      } else {
        var T = t.tabelle, tab = document.createElement('table');
        var sp = T.spalten || [], summe = sp.reduce(function (x, y) { return x + (+y || 1); }, 0) || 1;
        if (sp.length) { var cg = document.createElement('colgroup'); sp.forEach(function (w) { var c = document.createElement('col'); c.style.width = (100 * (+w || 1) / summe) + '%'; cg.appendChild(c); }); tab.appendChild(cg); }
        if (sp.length > 3) box.classList.add('lw-var-breit');
        tab.setAttribute('style', 'width:100%;table-layout:fixed;border-collapse:collapse;font-family:"Century Gothic",sans-serif;font-size:' + (sp.length > 4 ? 6.5 : 7.5) + 'pt;margin:0 0 6pt;' + ((T.abw && T.abw.ecken) ? 'border-radius:' + T.abw.ecken + 'pt;overflow:hidden;' : ''));
        (T.zeilen || []).forEach(function (z, r) {
          var tr = document.createElement('tr');
          z.forEach(function (c) {
            if (c.weg) return;
            var td = document.createElement(r < (T.kopfzeilen || 0) ? 'th' : 'td'), a = c.abw || {}, ta = T.abw || {};
            var lin = a.linie || ta.linie;
            var iv = a.innenV != null ? a.innenV : (ta.innenV != null ? ta.innenV : 3), ih = a.innenH != null ? a.innenH : (ta.innenH != null ? ta.innenH : 5);
            td.setAttribute('style', 'padding:' + iv + 'pt ' + ih + 'pt;overflow-wrap:break-word;hyphens:auto;vertical-align:' + (a.senkrecht || 'top') + ';text-align:' + (a.ausrichtung || 'left') + ';' +
              ((a.fuellung || (r < (T.kopfzeilen || 0) ? (ta.kopf || ta.kopfFuellung) : null)) ? 'background:' + (a.fuellung || ta.kopf || ta.kopfFuellung) + ';' : '') +
              'color:' + (a.farbe || (r < (T.kopfzeilen || 0) ? ta.kopfText : null) || '#2A1A10') + ';' + (a.fett ? 'font-weight:700;' : 'font-weight:400;') +
              (lin === 'keine' || ta.linienbreite === 0 ? 'border:none;' : 'border:' + (ta.linienbreite || 0.75) + 'pt solid ' + (lin || '#E2D3C3') + ';'));
            if (c.cs > 1) td.colSpan = c.cs; if (c.rs > 1) td.rowSpan = c.rs;
            td.innerHTML = LW.saeubern(c.html || '') || '&nbsp;';
            tr.appendChild(td);
          });
          tab.appendChild(tr);
        });
        box.appendChild(tab); vorher = null;
      }
    });
    return box;
  };

  /* ---------- Galerie ---------- */
  V.zeigen = function (startGruppe, beiWahl, hinweis) {   // nacht-par-c: beiWahl(artId, s, art) statt V.einfuegen (Original-Modus, 35p-c)
    var gruppen = [], nach = {};
    arten.forEach(function (a) { var g = a.gruppe || 'Weitere'; if (!nach[g]) { nach[g] = []; gruppen.push(g); } nach[g].push(a); });
    if (!gruppen.length) { ui.toast('Es sind noch keine Bausteine geladen.', 'hinweis'); return; }
    var aktiv = startGruppe && nach[startGruppe] ? startGruppe : gruppen[0];
    var reiter = el('div', { class: 'lw-var-reiter', role: 'tablist' }), flaeche = el('div', { class: 'lw-var-flaeche' }), dlg = null;
    function zeichne() {
      reiter.innerHTML = ''; flaeche.innerHTML = '';
      gruppen.forEach(function (g) {
        var b = el('button', { type: 'button', class: 'lw-var-tab' + (g === aktiv ? ' an' : ''), role: 'tab', 'aria-selected': g === aktiv ? 'true' : 'false', text: g + ' (' + nach[g].reduce(function (n, a) { return n + (a.varianten || [1]).length; }, 0) + ')' });
        b.addEventListener('click', function () { aktiv = g; zeichne(); });
        reiter.appendChild(b);
      });
      nach[aktiv].forEach(function (a) {
        flaeche.appendChild(el('h3', { class: 'lw-var-h', text: a.name + (a.beschreibung ? ' · ' + a.beschreibung : '') }));
        var raster = el('div', { class: 'lw-var-raster' });
        (a.varianten && a.varianten.length ? a.varianten : [{ name: 'Standard', s: {} }]).forEach(function (vr) {
          var vs = V.vorschau(a.id, vr.s);
          var karte = el('button', { type: 'button', class: 'lw-var-karte' + (vs.classList.contains('lw-var-breit') ? ' lw-var-karte-breit' : ''), title: a.name + ': ' + vr.name + ' einfügen' }, [vs, el('span', { class: 'lw-var-name', text: vr.name })]);
          karte.addEventListener('click', function () { if (dlg) dlg.schliessen(); if (beiWahl) beiWahl(a.id, vr.s, a); else V.einfuegen(a.id, vr.s); });   // nacht-par-c
          raster.appendChild(karte);
        });
        flaeche.appendChild(raster);
      });
    }
    zeichne();
    dlg = ui.dialog({ titel: 'Bausteine aus deinen Dossiers', klasse: 'lw-var-dialog', breite: 980,
      inhalt: [el('p', { class: 'lw-var-hinweis', text: hinweis || 'Klick auf ein Muster fügt es hinter der Schreibmarke ein. Danach ist alles bearbeitbar; Stil, Form, Füllung, Farbe, Icon und Grösse stellst du rechts unter «Eigenschaften» um.' }), reiter, flaeche],
      knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return dlg;
  };

  /* ---------- Eigenschaften: Abschnitt «Baustein» (17-panel.js ruft LW.varianten.panelTeil) ---------- */
  V.panelTeil = function () {
    var g = V.gruppeVonAuswahl(); if (!g) return null;
    var def = artNach[g.art]; if (!def) return null;
    var gelten = def.schalter || ['stil', 'form', 'fuellung', 'akzent', 'icon', 'groesse'];
    var teil = el('div', { class: 'lw-var-panel' }, [el('div', { class: 'lw-var-panel-kopf', text: 'Baustein: ' + def.name })]);
    V.SCHALTER.forEach(function (sc) {
      if (gelten.indexOf(sc.id) < 0) return;
      var werte = sc.id === 'akzent' && def.akzente ? sc.werte.filter(function (w) { return def.akzente.indexOf(w[0]) >= 0; }) : sc.werte;
      var id = LW.neueId('vs'), sel = el('select', { id: id, class: 'lw-var-wahl' });
      werte.forEach(function (w) { var o = el('option', { value: w[0], text: w[1] }); if (g.s[sc.id] === w[0]) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { var x = {}; x[sc.id] = sel.value; V.anwenden(g.g, x); if (LW.panelNeu) LW.panelNeu(); });
      teil.appendChild(el('label', { class: 'lw-var-zeile', for: id }, [el('span', { text: sc.name }), sel]));
    });
    var weg = ui.knopf('Baustein lösen', 'ghost', function () {
      LW.aendern('Baustein lösen', function () { LW.alleBloecke(function (b) { if (b.bs && b.bs.g === g.g) delete b.bs; }); });
      if (LW.panelNeu) LW.panelNeu();
    });
    weg.title = 'Die Schalter verschwinden; Text und Aussehen bleiben.';
    teil.appendChild(weg);
    return teil;
  };

  LW.befehl('varianten.zeigen', { titel: 'Bausteine aus deinen Dossiers …', ausfuehren: function (arg) { V.zeigen(typeof arg === 'string' ? arg : null); } });
  LW.befehl('varianten.einfuegen', { titel: 'Baustein einfügen', versteckt: true, ausfuehren: function (arg) { if (arg && arg.art) V.einfuegen(arg.art, arg.s); } });
})();
