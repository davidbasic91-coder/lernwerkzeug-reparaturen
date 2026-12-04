/* nacht-par-f: «Formatvorlage ändern» im Original-Modus (Agent F, Auftrag P4); Knopf «Befehle suchen» im Kopf der Hülle (P3, unten).
   Die Formatvorlage eines Elements ist im Original die CSS-Regel seines Tags oder seiner Klasse (R.vorlageVon, 35o).
   «Vorlage ändern …» zeigt die Werte dieser Regel in einem Formular; Übernehmen schreibt nur die geänderten Eigenschaften
   in die Regel (R.vorlageSetze -> LW.hoCss.setze), ein Schritt, gilt für alle Elemente mit dieser Vorlage.
   Leeres Feld = Eigenschaft aus der Regel nehmen. Der Knopf erscheint zusätzlich im Dialog «Formatvorlagen».
   Reine Hilfen (Tests): LW.hoBand.rein.vorlageWerte(a, q) -> {selektor, werte}, rein.vorlageAendern(a, q, eingabe) -> src | {fehler} | a.src (nichts geändert). */
(function () {
  'use strict';
  var B = window.LW && LW.hoBand; if (!B || !B.rein) return;
  var R = B.rein;   // reine Hilfen gibt es auch ohne Oberfläche (Tests); Befehle nur mit B.def (Browser)
  var FELDER = [
    { name: 'font-family', label: 'Schrift (font-family)' },
    { name: 'font-size', label: 'Schriftgrösse (z. B. 12pt)' },
    { name: 'font-weight', label: 'Schnitt (z. B. 700 = fett, 400 = normal)' },
    { name: 'font-style', label: 'Stil (italic = kursiv, normal)' },
    { name: 'color', label: 'Farbe (z. B. #6b4f3a)' },
    { name: 'line-height', label: 'Zeilenabstand (z. B. 1.4)' },
    { name: 'margin-top', label: 'Abstand vor (z. B. 6pt)' },
    { name: 'margin-bottom', label: 'Abstand nach (z. B. 6pt)' },
    { name: 'margin-left', label: 'Einzug links (z. B. 1cm)' },
    { name: 'text-align', label: 'Ausrichtung (left, center, right, justify)' }
  ];
  R.VORLAGE_FELDER = FELDER;
  /* aktuelle Werte der Regel (die letzte Deklaration gilt); fehlt die Regel, sind alle leer */
  R.vorlageWerte = function (a, q) {
    var v = R.vorlageVon(a, q), C = LW.hoCss; if (!v || !C) return null;
    var w = {}; FELDER.forEach(function (f) { w[f.name] = ''; });
    if (v.nr) {
      var r = C.regeln(a)[v.nr - 1];
      (r && r.eigenschaften || []).forEach(function (p) { var k = String(p.name).toLowerCase(); if (k in w) w[k] = p.wert + (p.wichtig ? ' !important' : ''); });
    }
    return { selektor: v.selektor, neu: !v.nr, werte: w };
  };
  /* nur Geändertes schreiben; leer und vorher gesetzt = entfernen; leer und vorher leer = nichts */
  R.vorlageAendern = function (a, q, eingabe) {
    var alt = R.vorlageWerte(a, q); if (!alt) return { fehler: 'art' };
    var werte = {}, n = 0;
    FELDER.forEach(function (f) {
      if (!eingabe || !(f.name in eingabe)) return;
      var neu = String(eingabe[f.name] == null ? '' : eingabe[f.name]).trim(), vor = String(alt.werte[f.name]).trim();
      if (neu === vor) return;
      if (neu === '') { if (vor !== '') { werte[f.name] = null; n++; } return; }
      werte[f.name] = neu; n++;
    });
    if (!n) return a.src;
    return R.vorlageSetze(a, q, werte);
  };
  if (!B.def) return;
  function O() { return LW.hoOriginal; }
  function wahlQ() { var w = O().wahl(); return (w && w.q) || (B.mehr && B.mehr[0]) || 0; }
  var FEHLER = { wert: 'Ein Wert ist ungültig (keine Klammern { } ; und keine Kommentare).', 'nicht-bearbeitbar': 'Die Regel dieser Vorlage steht in einem @media-Block oder ist nicht bearbeitbar.', art: 'Für dieses Element gibt es keine Formatvorlage.', selektor: 'Der Name der Vorlage taugt nicht als CSS-Selektor.' };
  function grund() { if (!LW.hoCss) return 'Stilregeln (35j) fehlen.'; return wahlQ() ? true : 'Zuerst einen Absatz oder ein Element anklicken.'; }
  B.def('vorlage.aendern', grund, function (arg) {
    var q = wahlQ(), a = O().analyse(), alt = R.vorlageWerte(a, q); if (!alt) { LW.ui.toast(FEHLER.art); return false; }
    var weiter = function (eingabe) {
      if (!eingabe) return false;
      var b = O().analyse(), neu = R.vorlageAendern(b, q, eingabe);
      if (neu && neu.fehler) { LW.ui.toast(FEHLER[neu.fehler] || ('Die Vorlage liess sich nicht ändern (' + neu.fehler + ').'), 'fehler'); return false; }
      if (neu === b.src) { LW.ui.toast('Nichts geändert.', 'hinweis'); return true; }
      var ok = B.schreibe('Formatvorlage ändern: ' + alt.selektor, neu, B.wahlVerschoben(b, neu));
      if (ok !== false) LW.ui.toast('Die Regel «' + alt.selektor + '» ist geändert; sie gilt für alle Elemente mit dieser Vorlage.', 'hinweis');
      return ok;
    };
    if (arg && typeof arg === 'object' && !arg.target) return weiter(arg);   // direkt (Tests, Befehlsfeld mit Werten)
    return B.formular('Formatvorlage ändern: ' + alt.selektor + (alt.neu ? ' (neue Regel)' : ''), FELDER.map(function (f) { return { name: f.name, label: f.label, art: 'text', wert: alt.werte[f.name] }; }), 'Vorlage ändern').then(weiter);
  });
  if (LW.befehle && !LW.befehle['vorlage.aendern'] && LW.befehl) LW.befehl('vorlage.aendern', { titel: 'Formatvorlage ändern …', versteckt: true, aktiv: function () { return B.an() && grund() === true; }, ausfuehren: function () { return B.fuehre('vorlage.aendern'); } });
  /* Knopf im Dialog «Formatvorlagen» (35o) ergänzen, ohne 35o zu ändern */
  var bereich = B.BEF['formatvorlagen.bereich'];
  if (bereich && bereich.tun) {
    var tun0 = bereich.tun;
    bereich.tun = function () {
      var r = tun0.apply(this, arguments);
      try {
        var g = document.querySelector('[data-ho=vorlagen]'), zeilen = g && g.querySelectorAll(':scope > .lw-such-zeile'), z = zeilen && zeilen[zeilen.length - 1];
        if (z && !z.querySelector('[data-ho=vorlage-aendern]')) {
          var k = LW.ui.knopf('Vorlage ändern …', 'klein', function () { B.fuehre('vorlage.aendern'); });
          k.setAttribute('data-ho', 'vorlage-aendern'); z.appendChild(k);
        }
      } catch (e) { /* Dialog ohne die erwartete Form: Befehl bleibt über das Befehlsfeld erreichbar */ }
      return r;
    };
  }
  /* P3: Die Hülle des Original-Modus (.lw-ho, fixed, z-index 45) liegt über dem Kopf des Werkzeugs; dessen Knopf «Befehle suchen» (#lw-kopf-suche)
     ist dann nicht klickbar (gemessen: elementFromPoint = DIV.lw-ho-kopf). Darum derselbe Befehl als Knopf im Kopf der Hülle. */
  LW.an('ho-offen', function (d) {
    var kopf = d && d.kopf; if (!kopf || kopf.querySelector('[data-ho=befehle]') || !LW.ui || !LW.ui.knopf) return;
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || ''), k = LW.ui.knopf('Befehle suchen', 'ghost', function () { LW.fuehreAus('befehlsfeld'); }, 'suche');
    k.setAttribute('data-ho', 'befehle'); k.setAttribute('title', 'Befehle und Suche (' + (mac ? '⌘K' : 'Strg+K') + ')');
    var stand = kopf.querySelector('.lw-ho-stand'); kopf.insertBefore(k, stand ? stand.nextSibling : kopf.firstChild);
  });
  /* DURCH (Leitung 04.12.): «Papierkorb der Bibliothek» und «Filter zurücksetzen» schalten die Ansicht des Werkzeugs auf die Bibliothek.
     Im Original-Modus liegt die Hülle darüber, die Bibliothek blieb unsichtbar (gemessen: kein sichtbarer Bereich nach dem Klick).
     Darum im Original-Modus zuerst das Original schliessen (wie «Schliessen»: speichert Änderungen), dann den Befehl ausführen. */
  function umhuelle() { ['bibliothek.papierkorb', 'bibliothek.filter-zuruecksetzen'].forEach(function (id) {   // 41 lädt nach 35p: beim Öffnen des Originals einbauen
    var b = LW.befehle && LW.befehle[id]; if (!b || !b.ausfuehren || b.hoUmhuellt) return;
    var tun0 = b.ausfuehren; b.hoUmhuellt = true;
    b.ausfuehren = function () {
      var self = this, args = arguments;
      if (!(LW.hoOriginal && LW.hoOriginal.offen && LW.hoOriginal.offen())) return tun0.apply(self, args);
      return LW.hoOriginal.schliessen().then(function (ok) { return ok === false ? false : tun0.apply(self, args); });
    };
  }); }
  LW.an('ho-offen', umhuelle);
})();
