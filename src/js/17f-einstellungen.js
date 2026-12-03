/* == 17f-einstellungen.js: Fenster «Einstellungen» (Wunsch David 29.11.2026, Vorschlag aenderungen/analyse-b/bedienung/einst/). Besitzer: Opus B ==
   Links die Gruppen, rechts der Inhalt der gewählten Gruppe. Jede Einstellung wirkt sofort.
   Schnittstelle:
     LW.einstellungen.gruppe(id, { titel, zeichne(ziel), prio })  eigene Gruppe einhängen (auch nach dem Laden, auch bei offenem Fenster); kleine prio steht oben
     LW.einstellungen.zeige(gruppeId?)                              Fenster öffnen (oder zur Gruppe wechseln)
     LW.einstellungen.gruppen()                                     [{ id, titel }] in Anzeigereihenfolge
     LW.einstellungen.schalter(titel, hinweis, lesen, setzen, opt)  Hilfe: Zeile mit Schalter (role=switch), für eigene Gruppen
   Befehle: einstellungen.zeigen, anzeige.ruhig, anzeige.deckend, sprache.autokorrektur-schalten. */
(function () {
  'use strict';
  var LW = window.LW, ui = LW.ui, el = ui.el;
  var E = LW.einstellungen = LW.einstellungen || {};
  var gruppen = [];          // [{ id, titel, zeichne, prio, nr }]
  var offen = null;          // { dlg, nav, inhalt, wahl }
  var zaehler = 0;

  function sortiert() {
    return gruppen.slice().sort(function (a, b) { return (a.prio - b.prio) || (a.nr - b.nr); });
  }
  function finde(id) { for (var i = 0; i < gruppen.length; i++) if (gruppen[i].id === id) return gruppen[i]; return null; }

  E.gruppe = function (id, def) {
    def = def || {};
    if (!id || typeof def.zeichne !== 'function') return false;
    var alt = finde(id);
    var g = { id: id, titel: def.titel || id, zeichne: def.zeichne, prio: typeof def.prio === 'number' ? def.prio : 100, nr: alt ? alt.nr : ++zaehler };
    if (alt) gruppen[gruppen.indexOf(alt)] = g; else gruppen.push(g);
    if (offen) { zeichneNav(); if (offen.wahl === id) zeichneInhalt(); }
    return true;
  };
  E.gruppen = function () { return sortiert().map(function (g) { return { id: g.id, titel: g.titel }; }); };

  /* ---------- Bausteine ---------- */
  /* Zeile mit Schalter: lesen() -> Boolean, setzen(Boolean) */
  E.schalter = function (titel, hinweis, lesen, setzen, opt) {
    opt = opt || {};
    var c = el('input', { type: 'checkbox', class: 'lw-schalter', role: 'switch', 'data-einst': opt.id || '' });
    c.checked = !!lesen();
    c.setAttribute('aria-checked', c.checked ? 'true' : 'false');
    if (opt.aus) c.disabled = true;
    var zustand = el('span', { class: 'lw-einst-zustand', 'aria-hidden': 'true', text: c.checked ? 'An' : 'Aus' });
    c.addEventListener('change', function () {
      setzen(c.checked);
      var jetzt = !!lesen();   // gilt, was wirklich gesetzt ist
      c.checked = jetzt;
      c.setAttribute('aria-checked', jetzt ? 'true' : 'false');
      zustand.textContent = jetzt ? 'An' : 'Aus';
    });
    var kopf = el('label', { class: 'lw-schalter-zeile lw-einst-schalter' }, [c, el('span', { class: 'lw-einst-titel', text: titel }), zustand]);
    return el('div', { class: 'lw-einst-zeile' }, [kopf, hinweis ? el('p', { class: 'lw-text-leise lw-einst-hinweis', text: hinweis }) : null]);
  };
  function absatz(t, leise) { return el('p', { class: leise ? 'lw-text-leise lw-einst-hinweis' : 'lw-einst-text', text: t }); }
  function knopfZeile(text, aktion, hinweis, art) {
    return el('div', { class: 'lw-einst-zeile' }, [ui.knopf(text, art || 'ghost', aktion), hinweis ? el('p', { class: 'lw-text-leise lw-einst-hinweis', text: hinweis }) : null]);
  }
  function schliesseUnd(fn) { if (offen) offen.dlg.schliessen(); fn(); }
  function befehlGrund(id) {
    if (!LW.befehle[id]) return 'Das gibt es hier nicht.';
    var a = LW.befehlAktiv ? LW.befehlAktiv(id) : true;
    return a === true ? '' : String(a);
  }
  function gruppeEin(id, titel, prio, zeichne) { E.gruppe(id, { titel: titel, prio: prio, zeichne: zeichne }); }

  /* ---------- Gruppe: Farbe der Oberfläche ---------- */
  gruppeEin('farbe', 'Farbe der Oberfläche', 10, function (ziel) {
    ziel.appendChild(absatz('Gilt für das ganze Programm, nicht für deine Dokumente.', true));
    if (LW.farben && LW.farben.auswahl) LW.farben.auswahl(ziel);
    else ziel.appendChild(absatz('Die Farbwahl ist in dieser Fassung nicht eingebaut.', true));
  });

  /* ---------- Gruppe: Anzeige ---------- */
  LW.befehl('anzeige.ruhig', {
    titel: 'Ruhiger Modus ein oder aus',
    aktiv: function () { return LW.glas && LW.glas.setzeRuhig ? true : 'Das geht in dieser Fassung nicht.'; },
    ausfuehren: function () { var G = LW.glas; G.setzeRuhig(!G.ruhigGewaehlt()); if (ui.toast) ui.toast('Ruhiger Modus ist ' + (G.ruhigGewaehlt() ? 'an.' : 'aus.'), 'ok'); return true; }
  });
  LW.befehl('anzeige.deckend', {
    titel: 'Deckende Flächen ein oder aus',
    aktiv: function () { return LW.glas && LW.glas.setzeDeckend ? true : 'Das geht in dieser Fassung nicht.'; },
    ausfuehren: function () { var G = LW.glas; G.setzeDeckend(!G.deckendGewaehlt()); if (ui.toast) ui.toast('Deckende Flächen sind ' + (G.deckendGewaehlt() ? 'an.' : 'aus.'), 'ok'); return true; }
  });
  gruppeEin('anzeige', 'Bewegung und Barrierefreiheit', 20, function (ziel) {
    var G = LW.glas;
    if (G && G.setzeRuhig) {
      ziel.appendChild(E.schalter('Ruhiger Modus', 'Weniger Glanz und Bewegung. Hilft bei einem langsamen Computer.', G.ruhigGewaehlt, G.setzeRuhig, { id: 'ruhig' }));
      ziel.appendChild(E.schalter('Deckende Flächen', 'Die Flächen sind nicht mehr durchsichtig. Das ist ruhiger zu lesen.', G.deckendGewaehlt, G.setzeDeckend, { id: 'deckend' }));
    } else ziel.appendChild(absatz('Diese Einstellungen gibt es in dieser Fassung nicht.', true));
    var H = LW.hilfslinien, doc = LW.zustand && LW.zustand.doc;
    if (H && H.rasterAbstand && H.setzeRasterAbstand) {
      if (doc && doc.art !== 'htmldossier' && doc.art !== 'htmloriginal') {
        var feld = el('input', { class: 'lw-eingabe lw-einst-zahl', type: 'number', step: '1', 'data-einst': 'raster', 'aria-label': 'Rasterabstand in Millimetern', value: String(H.rasterAbstand(doc)) });
        feld.addEventListener('change', function () {
          var w = parseFloat(String(feld.value).replace(',', '.'));
          if (!H.setzeRasterAbstand(w)) ui.toast('Dieser Abstand geht nicht. Wähle einen anderen Wert.', 'hinweis');
          feld.value = String(H.rasterAbstand(LW.zustand.doc));
        });
        ziel.appendChild(el('div', { class: 'lw-einst-zeile' }, [
          el('label', { class: 'lw-feld lw-einst-feld' }, [el('span', { text: 'Abstand der Rasterlinien (mm)' }), feld]),
          absatz('Gilt nur für das offene Dokument.', true)]));
      } else ziel.appendChild(absatz('Der Rasterabstand gilt für ein Dokument. Öffne zuerst eines, dann kannst du ihn hier einstellen.', true));
    }
  });

  /* ---------- Gruppe: Schreiben ---------- */
  var KEY_AUTOKORR = 'lw-autokorrektur-aus';   // wie 88-sprache.js: «1» heisst aus
  function setzeAutokorr(an) {
    LW.sprache.autokorrekturAn = !!an;
    try { localStorage.setItem(KEY_AUTOKORR, an ? '0' : '1'); } catch (e) { /* gilt bis zum Neuladen */ }
  }
  LW.befehl('sprache.autokorrektur-schalten', {
    titel: 'Autokorrektur ein oder aus',
    aktiv: function () { return LW.sprache && 'autokorrekturAn' in LW.sprache ? true : 'Die Autokorrektur ist in dieser Fassung nicht eingebaut.'; },
    ausfuehren: function () { setzeAutokorr(!LW.sprache.autokorrekturAn); if (ui.toast) ui.toast('Autokorrektur ist ' + (LW.sprache.autokorrekturAn ? 'an.' : 'aus.'), 'ok'); return true; }
  });
  gruppeEin('schreiben', 'Schreiben', 30, function (ziel) {
    if (LW.sprache && 'autokorrekturAn' in LW.sprache) {
      ziel.appendChild(E.schalter('Autokorrektur', 'Beim Leerzeichen werden Tippfehler, gerade Anführungszeichen und «ß» automatisch verbessert. Mit Rückgängig holst du das alte Wort zurück.',
        function () { return LW.sprache.autokorrekturAn; }, setzeAutokorr, { id: 'autokorrektur' }));
      if (LW.befehle['sprache.autokorrektur']) ziel.appendChild(knopfZeile('Liste der Korrekturen ansehen', function () { schliesseUnd(function () { LW.fuehreAus('sprache.autokorrektur'); }); }));
    } else ziel.appendChild(absatz('Die Autokorrektur ist in dieser Fassung nicht eingebaut.', true));
  });

  /* ---------- Gruppe: Speichern und Sicherung ---------- */
  gruppeEin('speichern', 'Speichern und Sicherung', 40, function (ziel) {
    var App = LW.app;
    ziel.appendChild(el('h3', { class: 'lw-einst-h', text: 'Sicherungsordner' }));
    if (App && App.da && App.da()) {
      ziel.appendChild(absatz('Sicherungskopien liegen in: ' + (App.ordner && App.ordner.sicherung ? App.ordner.sicherung : 'dem Ordner «Sicherung»'), false));
      if (LW.befehle['app.zeigen']) ziel.appendChild(knopfZeile('App und Dateien öffnen', function () { schliesseUnd(function () { LW.fuehreAus('app.zeigen'); }); }, 'Dort kannst du den Ordner öffnen und die Rechte prüfen.'));
      if (LW.befehle['app.sicherung-jetzt'] && befehlGrund('app.sicherung-jetzt') === '') ziel.appendChild(knopfZeile('Sicherungskopie jetzt schreiben', function () { LW.fuehreAus('app.sicherung-jetzt'); }));
    } else ziel.appendChild(absatz('Sicherungskopien auf deinem Computer gibt es nur in der installierten App.', true));
    ziel.appendChild(el('h3', { class: 'lw-einst-h', text: 'Vault-Ordner' }));
    if (LW.befehle['vault.ordner']) {
      var g = befehlGrund('vault.ordner');
      var z = knopfZeile('Vault-Ordner ändern …', function () { schliesseUnd(function () { LW.fuehreAus('vault.ordner'); }); },
        g || 'Wähle dort zuerst den Vault (BFS, Didaktik oder Aufgaben).');
      if (g) z.querySelector('.lw-knopf').setAttribute('aria-disabled', 'true');
      ziel.appendChild(z);
    } else ziel.appendChild(absatz('Die Vault-Suche ist in dieser Fassung nicht eingebaut.', true));
  });

  /* ---------- Fenster ---------- */
  function zeichneNav() {
    if (!offen) return;
    var nav = offen.nav, hatFokus = nav.contains(document.activeElement);
    nav.textContent = '';
    sortiert().forEach(function (g) {
      var an = g.id === offen.wahl;
      var b = el('button', { type: 'button', class: 'lw-einst-gruppe lw-w', 'data-gruppe': g.id, 'aria-pressed': an ? 'true' : 'false', tabindex: an ? '0' : '-1', text: g.titel });
      if (an) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { waehle(g.id, false); });
      nav.appendChild(b);
    });
    if (hatFokus) { var a = nav.querySelector('[aria-pressed="true"]'); if (a) a.focus(); }
  }
  function zeichneInhalt() {
    var g = finde(offen.wahl), ziel = offen.inhalt;
    ziel.textContent = '';
    if (!g) return;
    ziel.appendChild(el('h3', { class: 'lw-einst-gruppentitel', text: g.titel }));
    var kasten = el('div', { class: 'lw-einst-kasten' });
    ziel.appendChild(kasten);
    try { g.zeichne(kasten); } catch (e) { kasten.appendChild(absatz('Diese Gruppe lässt sich nicht anzeigen.', true)); if (window.console) console.warn('einstellungen:', g.id, e); }
    ziel.scrollTop = 0;
  }
  function waehle(id, mitFokus) {
    if (!offen || !finde(id)) return;
    offen.wahl = id;
    zeichneNav(); zeichneInhalt();
    if (mitFokus) { var b = offen.nav.querySelector('[aria-pressed="true"]'); if (b) b.focus(); }
  }

  E.zeige = function (gruppeId) {
    if (offen) { if (gruppeId) waehle(gruppeId, false); return offen.dlg; }
    var liste = sortiert();
    if (!liste.length) return null;
    var nav = el('div', { class: 'lw-einst-nav', role: 'group', 'aria-label': 'Gruppen der Einstellungen' });
    var inhalt = el('div', { class: 'lw-einst-inhalt', role: 'region', 'aria-label': 'Inhalt der gewählten Gruppe' });
    var st = { dlg: null, nav: nav, inhalt: inhalt, wahl: finde(gruppeId) ? gruppeId : liste[0].id };
    nav.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
      var l = sortiert(), i = 0;
      for (; i < l.length; i++) if (l[i].id === st.wahl) break;
      var n = e.key === 'ArrowDown' ? Math.min(l.length - 1, i + 1) : e.key === 'ArrowUp' ? Math.max(0, i - 1) : e.key === 'Home' ? 0 : l.length - 1;
      e.preventDefault(); e.stopPropagation();
      waehle(l[n].id, true);
    });
    offen = st;
    zeichneNav(); zeichneInhalt();
    st.dlg = ui.dialog({
      titel: 'Einstellungen', breite: 880, klasse: 'lw-dialog--einstellungen',
      inhalt: el('div', { class: 'lw-einst' }, [nav, inhalt]),
      knoepfe: [{ text: 'Fertig', art: 'haupt' }],
      beimSchliessen: function () { offen = null; }
    });
    var a = nav.querySelector('[aria-pressed="true"]'); if (a) a.focus();
    return st.dlg;
  };

  LW.befehl('einstellungen.zeigen', {
    titel: 'Einstellungen',
    aktiv: function () { return true; },
    ausfuehren: function (arg) { E.zeige(arg && typeof arg === 'object' ? arg.gruppe : (typeof arg === 'string' ? arg : undefined)); return true; }
  });
  LW.melde('einstellungen-bereit');   // Opus A hängt hier seine Gruppe «Hilfe» ein
})();
