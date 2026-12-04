/* == 35m-ho-ausgabe.js: Befehl «PDF mit Feldern» für Dokumente der Art 'htmloriginal'. LW.hoAusgabe ==
   Besitzer: Zweig ho-ausgabe. Hängt LW.hoPdf.speichere (35i-ho-pdf.js) an einen Befehl: Fortschritt («Messen …», «Drucken …», «Felder einsetzen …»),
   danach eine Zusammenfassung (Seiten, Textfelder, Kästchen, Meldungen, Speicherort) oder ein klarer Satz zum Fehler.
   Befehl: 'ho.pdf-felder'. Nur aktiv bei Art 'htmloriginal' in der installierten App (LW.app.da()). Im Browser gibt es nur den Hinweis:
   LW.app.drucken (20-app.js) gibt es nur in der App und «Drucken» im Browser ist gesperrt, also gibt es dort keinen Ausweichweg.
   Die Type-3-Warnung von LW.hoPdf bleibt (Entscheid David D15), wird hier aber ruhig als «Hinweis» gezeigt.
   LW.hoAusgabe: starte(doc) -> Promise { ok, code?, r? } (wird nie abgelehnt), warteAuf(), aktiv(), fehlerSatz(e). Keine eigene CSS, keine eigenen Symbole. */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var A = LW.hoAusgabe = {};

  var TEXT_KEINE_APP = 'PDF mit Feldern gibt es in der installierten App.';
  var laufend = null;

  function ui() { return LW.ui; }
  function inApp() { return !!(LW.app && typeof LW.app.da === 'function' && LW.app.da()); }
  function zahl(n, einzahl, mehrzahl) { return n + ' ' + (n === 1 ? einzahl : mehrzahl); }

  /* Bei offener HTML-Original-Hülle (35d) ist LW.zustand.doc null: das offene Original zählt als Dokument */
  function aktuell() {
    var h = LW.hoOriginal && typeof LW.hoOriginal.offen === 'function' ? LW.hoOriginal.offen() : null;
    return h || (LW.zustand && LW.zustand.doc) || null;
  }
  A.aktiv = function () {
    var d = aktuell();
    if (!d) return 'Öffne zuerst ein Dokument.';
    if (d.art !== 'htmloriginal') return 'PDF mit Feldern gibt es für Dokumente der Art «HTML-Original».';
    if (!inApp()) return TEXT_KEINE_APP;
    return true;
  };

  /* Fehlercode von LW.hoPdf -> { text, art } (art: 'fehler' | 'hinweis'). Unbekannte Codes gehen an LW.fehlerText. */
  A.fehlerSatz = function (e) {
    var c = e && e.code;
    if (c === 'keine-app') return { text: TEXT_KEINE_APP, art: 'hinweis' };
    if (c === 'laeuft') return { text: 'Es wird schon ein PDF erzeugt. Warte, bis es fertig ist.', art: 'hinweis' };
    if (c === 'kein-chrome') return { text: 'Für das PDF mit Feldern braucht die App Google Chrome. Chrome wurde nicht gefunden. Installiere Chrome und versuch es noch einmal.', art: 'fehler' };
    if (c === 'auszeit') return { text: 'Google Chrome hat zu lange gebraucht und wurde beendet. Das Dossier ist wohl zu gross oder zu langsam für den Druck. Versuch es noch einmal.', art: 'fehler' };
    if (c === 'chrome') return { text: 'Google Chrome liess sich nicht richtig ausführen. Schliesse hängende Chrome-Fenster und versuch es noch einmal.', art: 'fehler' };
    if (c === 'kein-pdf') return { text: 'Google Chrome hat kein PDF geschrieben. Versuch es noch einmal.', art: 'fehler' };
    if (c === 'kein-quelltext') return { text: 'Zu diesem Dokument gibt es keinen Quelltext. Öffne die HTML-Datei neu und versuch es noch einmal.', art: 'fehler' };
    var was = 'Das PDF mit Feldern ging nicht';
    return { text: LW.fehlerText ? LW.fehlerText(e, was) : was + '. Versuch es noch einmal.', art: 'fehler' };
  };

  /* Zusammenfassung als Dialog. «Warnung: …» (Type 3) wird ruhig als «Hinweis: …» gezeigt. */
  function zeigeZusammenfassung(r, dateiname) {
    var el = ui().el, mit = !!r.mitFelder, a = r.anzahl || { text: 0, kaestchen: 0 };
    var zeilen = [];
    if (mit) {
      zeilen.push(el('li', { text: zahl(r.seiten || 0, 'Seite', 'Seiten') }));
      zeilen.push(el('li', { text: zahl(a.text || 0, 'Textfeld', 'Textfelder') }));
      zeilen.push(el('li', { text: zahl(a.kaestchen || 0, 'Kästchen', 'Kästchen') }));
      if (a.auswahl) zeilen.push(el('li', { text: zahl(a.auswahl, 'Auswahlfeld', 'Auswahlfelder') }));   // nacht-par-e/-j
    } else if (r.seiten) {
      zeilen.push(el('li', { text: zahl(r.seiten, 'Seite', 'Seiten') }));
    }
    var ort = LW.app && LW.app.letzteDatei;
    var inhalt = [el('ul', null, zeilen)];
    var meldungen = (r.meldungen || []).map(function (m) { return String(m).replace(/^Warnung:\s*/, 'Hinweis: '); });
    if (meldungen.length) inhalt.push(el('div', null, meldungen.map(function (m) { return el('p', { text: m }); })));
    inhalt.push(el('p', { text: r.gespeichert === 'weiter'
      ? 'Die Datei wurde über den Browser gespeichert: «' + dateiname + '».'
      : 'Gespeichert im Ordner «Ausgabe»: «' + dateiname + '».' }));
    var knoepfe = [{ text: 'Schliessen', art: 'ghost' }];
    if (ort && r.gespeichert === true) knoepfe.push({ text: 'Im Finder zeigen', art: 'haupt', aktion: function () {
      function nein(e) { if (ui().fehler) ui().fehler('Der Finder liess sich nicht öffnen', e); else ui().toast('Der Finder liess sich nicht öffnen.', 'fehler'); }
      try { return Promise.resolve(LW.app.roh().shell.showItemInFolder(ort)).catch(nein); } catch (e) { nein(e); }
    } });
    ui().dialog({ titel: mit ? 'PDF mit Feldern gespeichert' : 'PDF ohne Felder gespeichert', inhalt: inhalt, knoepfe: knoepfe });
  }

  /* Ganzer Ablauf. Das Promise wird nie abgelehnt: { ok, code?, r? } */
  A.starte = function (doc) {
    if (laufend) { var s0 = A.fehlerSatz({ code: 'laeuft' }); ui().toast(s0.text, s0.art); return Promise.resolve({ ok: false, code: 'laeuft' }); }
    var fort = ui().fortschritt ? ui().fortschritt('Vorbereiten …') : null;
    function melde(t) { if (fort) fort.text(t); }
    function wegDamit() { if (fort) fort.weg(); }
    var p = Promise.resolve().then(function () { return LW.hoPdf.speichere(doc, { fortschritt: melde }); }).then(function (r) {
      wegDamit();
      r = r || {};
      var titel = String((doc && doc.titel) || 'Dokument').replace(/\.pdf$/i, '');
      if (r.gespeichert === false) return { ok: false, code: 'abgebrochen', r: r };   // «Nicht gespeichert.» hat 20-app.js schon gemeldet
      var dateiname = LW.app && LW.app.letzteDatei && r.gespeichert === true ? String(LW.app.letzteDatei).replace(/^.*\//, '') : titel + '.pdf';
      var nachher = r.gespeichert === 'weiter' && LW.herunterladen ? Promise.resolve(LW.herunterladen(titel + '.pdf', r.pdf)).catch(function () { return false; }) : Promise.resolve();
      return nachher.then(function () { zeigeZusammenfassung(r, dateiname); return { ok: true, r: r }; });
    }, function (e) {
      wegDamit();
      var s = A.fehlerSatz(e);
      ui().toast(s.text, s.art);
      return { ok: false, code: e && e.code, fehler: e };
    });
    laufend = p.then(function () { laufend = null; }, function () { laufend = null; });
    return p;
  };
  A.warteAuf = function () { return laufend || Promise.resolve(); };

  LW.befehl('ho.pdf-felder', {
    titel: 'PDF mit Feldern',
    aktiv: A.aktiv,
    ausfuehren: function () {
      var doc = aktuell();
      if (A.aktiv() !== true || !doc) return false;
      A.starte(doc);
      return true;
    }
  });
})();
