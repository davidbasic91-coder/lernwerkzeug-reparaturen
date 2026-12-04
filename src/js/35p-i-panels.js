/* nacht-par-i: alles ausserhalb des Bands im Modus «Original bearbeiten».
   1. «Text bearbeiten» ohne Quellstempel: 35d O.bearbeiteVon, 35c Botschaft «wunschan» (hier nur der Verweis, die Arbeit steht in 35c/35d/35f/35o).
   2. Tastenkürzel: aus dem Rahmen (35c Botschaft taste/kz -> ho-kz) und bei Fokus im Werkzeug (document keydown) an die Befehle des Bands.
   3. Kontextmenü je Art (Text, Tabelle, Bild, Rahmen, Form): B.kontextEintraege (35o ruft es auf).
   4. Ziehen und Ablegen: Bild-, HTML-, Textdatei in den Rahmen (35c Botschaft ablage -> ho-ablage): Einfügen an der Ablagestelle, ein Schritt.
   5. Bereiche rechts (Reiter in der Spalte der Hülle): Eigenschaften, Absatz und Zeichen, Formatvorlagen, Farben, Ebenen, Tabelle, Bild, Seiten, Verlauf,
      Auswahl, Hinweise. Jeder Knopf läuft über LW.hoBand.fuehre (Befehle des Bands) oder LW.hoBand.schreibe: ein Rückgängig-Schritt in der Original-HTML.
   Reine Hilfen (Tests): LW.hoPI.{ KZMAP, kzVon(e), art(a, q), kontextListe(art), ablageHtml(a, q, m), hinweise(a), bereiche } */
(function () {
  'use strict';
  var LW = window.LW, B = LW && LW.hoBand; if (!B || !B.def) return;
  var P = LW.hoPI = {};
  var R = B.rein;
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }
  function K() { return LW.hoEinfuegen; }
  var ui = LW.ui, el = ui && ui.el;

  /* ---------- 2. Tastenkürzel ---------- */
  var KZMAP = P.KZMAP = {
    'c-x': 'objekt.ausschneiden', 'c-c': 'objekt.kopieren', 'c-v': 'objekt.einfuegen', 'c-d': 'objekt.duplizieren', 'c-g': 'objekt.gruppieren', 'cs-g': 'objekt.gruppe-aufheben',
    'c-l': 'objekt.sperren', 'ca-l': 'objekt.entsperren', 'c-a': 'objekt.alles-waehlen', 'cas-v': 'objekt.einfuegen-original', 'c-f': 'suchen.oeffnen', 'c-8': 'ansicht.absatzmarken',
    'ca-a': 'kommentar.neu', 'ca-m': 'kommentar.neu', 'f3': 'autotext.einfuegen', 'f5': 'schau.start', 's-f5': 'schau.start-aktuell', 'escape': 'objekt.waehlen',
    'tab': 'liste.einruecken', 's-tab': 'liste.ausruecken', 'a-arrowup': 'seite.hoch', 'a-arrowdown': 'seite.runter', 'as-arrowup': 'lp.baustein.hoch', 'as-arrowdown': 'lp.baustein.runter',
    'cs-d': 'lp.baustein.duplizieren', 'cs-backspace': 'lp.baustein.loeschen', 'delete': 'objekt.loeschen', 'backspace': 'objekt.loeschen', 'enter': 'taste:text-bearbeiten', 'f2': 'taste:text-bearbeiten'
  };
  /* Kennung wie in 35c: «c» (⌘/Strg) «a» (Alt) «s» (Umschalt), «-», Taste */
  P.kzVon = function (e) {
    var k = String(e.key || ''), c = String(e.code || '');
    if (k.length !== 1 || e.altKey) { var m1 = /^Key([A-Z])$/.exec(c) || /^Digit(\d)$/.exec(c); if (m1) k = m1[1]; }
    k = k.toLowerCase(); if (!k || k === 'dead' || k === 'process' || k === 'unidentified') return '';
    var mods = ((e.metaKey || e.ctrlKey) ? 'c' : '') + (e.altKey ? 'a' : '') + (e.shiftKey ? 's' : '');
    return mods ? mods + '-' + k : k;
  };
  P.kuerzel = function (kz) {
    var id = KZMAP[kz]; if (!id || !B.an()) return false;
    B.fuehre(id); return true;
  };
  LW.an('ho-kz', function (m) { if (m && m.kz) P.kuerzel(m.kz); });
  function inFeldW(t) { return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]')); }
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('keydown', function (e) {
    if (!B.an() || e.defaultPrevented || e.isComposing) return;
    if (ui.dialogOffen && ui.dialogOffen()) return;
    if (document.querySelector('.lw-menu')) return;
    if (inFeldW(e.target)) return;
    var kz = P.kzVon(e), id = KZMAP[kz]; if (!id) return;
    var a = document.activeElement, leer = !a || a === document.body || a.tagName === 'HTML';
    if (/^(tab|s-tab|escape|enter|delete|backspace|f2)$/.test(kz) && !leer) return;   // Tab, Esc, Enter … gehören sonst dem Knopf mit dem Fokus
    if (/^(tab|s-tab)$/.test(kz)) return;   // Tab im Werkzeug bleibt Fokuswechsel
    if (/^c-(c|x|a)$/.test(kz)) { try { var sl = window.getSelection(); if (sl && !sl.isCollapsed) return; } catch (x) { /* weiter */ } }
    if (kz === 'c-f') return;   // ⌘F: 35l
    e.preventDefault(); e.stopPropagation();
    B.fuehre(id);
  }, true);

  /* ---------- 3. Kontextmenü je Art ---------- */
  var FORM = { svg: 1, canvas: 1, video: 1, audio: 1, object: 1, embed: 1, iframe: 1, picture: 1 };
  var RAHMEN = { div: 1, section: 1, article: 1, aside: 1, figure: 1, header: 1, footer: 1, main: 1, nav: 1, details: 1, fieldset: 1, form: 1 };
  P.art = function (a, q) {
    var n = a && q ? a.el[q - 1] : null; if (!n) return 'text';
    if (R.tabelle(a, q)) return 'tabelle';
    var t = n.tagName;
    for (var v = n; v; v = v.parentNode) if (v.tagName === 'svg') return 'form';   // nacht-par-i: Teile einer Inline-SVG (path, rect, text …) sind Form
    if (t === 'img') return 'bild';
    if (FORM[t]) return 'form';
    if (RAHMEN[t]) return 'rahmen';
    return 'text';
  };
  var UNTEN = ['trenner', ['Duplizieren', 'objekt.duplizieren'], ['Löschen', 'objekt.loeschen'], 'trenner', ['Nicht drucken', 'objekt.nicht-drucken'], ['Umgebendes Element wählen', 'objekt.waehlen'], ['Auswahlbereich …', 'bereich:auswahl-liste']];
  var KOPF = [['Ausschneiden', 'bearbeiten.ausschneiden'], ['Kopieren', 'bearbeiten.kopieren'], ['Einfügen', 'bearbeiten.einfuegen'], 'trenner'];
  var LISTEN = {
    text: { titel: 'Text', l: KOPF.concat([['Text bearbeiten', 'taste:text-bearbeiten'], ['Fett', 'text.fett'], ['Kursiv', 'text.kursiv'], ['Unterstrichen', 'text.unterstrichen'], 'trenner',
      ['Aufzählung', 'liste.punkt'], ['Nummerierung', 'liste.nummer'], ['Formatvorlage …', 'panel:formatvorlage'], 'trenner', ['Link am Objekt …', 'objekt.link'], ['Kommentar …', 'kommentar.neu']], UNTEN) },
    tabelle: { titel: 'Tabelle', l: KOPF.concat([['Text bearbeiten', 'taste:text-bearbeiten'], 'trenner', ['Zeile oben einfügen', 'tabelle.zeile-oben'], ['Zeile unten einfügen', 'tabelle.zeile-unten'], ['Spalte links einfügen', 'tabelle.spalte-links'],
      ['Spalte rechts einfügen', 'tabelle.spalte-rechts'], ['Zeile löschen', 'tabelle.zeile-weg'], ['Spalte löschen', 'tabelle.spalte-weg'], 'trenner', ['Zellen verbinden', 'tabelle.zellen-verbinden'], ['Zelle teilen', 'tabelle.zelle-teilen'],
      ['Kopfzeile', 'tabelle.kopfzeile'], ['Beschriftung …', 'tabelle.beschriftung'], ['Aufsteigend sortieren', 'tabelle.sortieren-auf'], ['Absteigend sortieren', 'tabelle.sortieren-ab'], ['Tabelle löschen', 'tabelle.loeschen'], 'trenner', ['Kommentar …', 'kommentar.neu']], UNTEN) },
    bild: { titel: 'Bild', l: KOPF.concat([['Bild ersetzen …', 'bild.ersetzen'], ['Alternativtext …', 'bild.alttext'], ['Beschriftung …', 'bild.beschriftung'], ['Originalverhältnis', 'bild.verhaeltnis'], ['Zuschneiden …', 'bild.zuschneiden-prozent'], 'trenner',
      ['Rechts drehen', 'ausrichten.drehen90', 90], ['Links drehen', 'ausrichten.drehen90', 'links'], ['Horizontal spiegeln', 'ausrichten.drehen90', 'h'], ['Vertikal spiegeln', 'ausrichten.drehen90', 'v'], 'trenner',
      ['In den Vordergrund', 'objekt.vorn'], ['In den Hintergrund', 'objekt.hinten'], ['Link am Objekt …', 'objekt.link'], ['Kommentar …', 'kommentar.neu']], UNTEN) },
    rahmen: { titel: 'Rahmen', l: KOPF.concat([['Text bearbeiten', 'taste:text-bearbeiten'], 'trenner', ['In den Vordergrund', 'objekt.vorn'], ['Eine Ebene nach vorn', 'objekt.vor'], ['Eine Ebene nach hinten', 'objekt.zurueck'], ['In den Hintergrund', 'objekt.hinten'], 'trenner',
      ['Gruppieren', 'objekt.gruppieren'], ['Gruppierung aufheben', 'objekt.gruppe-aufheben'], ['Sperren', 'objekt.sperren'], ['Entsperren', 'objekt.entsperren'], ['Rechts drehen', 'ausrichten.drehen90', 90], ['Ausrichten …', 'ausrichten.zeigen'], 'trenner',
      ['Link am Objekt …', 'objekt.link'], ['Kommentar …', 'kommentar.neu']], UNTEN) },
    form: { titel: 'Form', l: KOPF.concat([['In den Vordergrund', 'objekt.vorn'], ['In den Hintergrund', 'objekt.hinten'], ['Eine Ebene nach vorn', 'objekt.vor'], ['Eine Ebene nach hinten', 'objekt.zurueck'], 'trenner',
      ['Rechts drehen', 'ausrichten.drehen90', 90], ['Horizontal spiegeln', 'ausrichten.drehen90', 'h'], ['Vertikal spiegeln', 'ausrichten.drehen90', 'v'], ['Sperren', 'objekt.sperren'], ['Entsperren', 'objekt.entsperren'], ['Kommentar …', 'kommentar.neu']], UNTEN) }
  };
  P.kontextListe = function (art) { return LISTEN[art] || LISTEN.text; };
  B.kontextEintraege = function () {
    var a = O().analyse(), q = B.wq ? B.wq() : 0, art = P.art(a, q), d = P.kontextListe(art);
    return { titel: d.titel, art: art, liste: B.befehlsEintraege(d.l) };
  };

  /* ---------- 4. Ziehen und Ablegen ---------- */
  function escT(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* -> { html, titel } | { fehler } */
  P.ablageHtml = function (a, q, m) {
    if (!m || !m.daten) return { fehler: m && m.fehler ? 'Die Datei lässt sich nicht einfügen: ' + m.fehler + '.' : 'Die Datei ist leer.' };   // nacht/ablehnungen: keine Typ- und Grössengrenze mehr
    var tag = m.typ === 'bild' ? 'img' : 'p', klasse = K() && q ? K().vorschlag(a, q, tag, m.vor ? 'vor' : 'nach') : '';
    if (m.typ === 'bild') return { titel: 'Bild einfügen (hineingezogen)', html: K().html('img', { klasse: klasse, src: m.daten, alt: String(m.name || '').replace(/\.[^.]*$/, '') }) };
    var nameOhne = String(m.name || '').replace(/\.[^.]*$/, ''), escA = function (t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
    if (m.typ === 'video' || m.typ === 'ton') {   // nacht/ablehnungen: eingebettet (data:), wie Word ein Video einbettet
      var mt = m.typ === 'video' ? 'video' : 'audio';
      return { titel: (mt === 'video' ? 'Video' : 'Ton') + ' einfügen (hineingezogen)', html: '<' + mt + ' controls preload="metadata"' + (klasse ? ' class="' + escA(klasse) + '"' : '') + ' src="' + escA(m.daten) + '" title="' + escA(nameOhne) + '"></' + mt + '>' };
    }
    if (m.typ === 'datei') {   // nacht/ablehnungen: jede andere Datei eingebettet als Link zum Herunterladen (Word: Objekt als Symbol)
      var du = String(m.daten).replace(/^data:(?:text\/html|application\/xhtml\+xml|image\/svg\+xml|text\/xml|application\/xml)?(;|,)/i, 'data:application/octet-stream$1');   // nie als Seite öffnen
      return { titel: 'Datei einfügen (hineingezogen)', html: '<p' + (klasse ? ' class="' + escA(klasse) + '"' : '') + '><a href="' + escA(du) + '" download="' + escA(m.name || 'Datei') + '">' + escT(m.name || 'Datei') + '</a></p>' };
    }
    if (m.typ === 'html') {
      var t = m.daten;
      var bm = /<body[^>]*>([\s\S]*?)(?:<\/body>|$)/i.exec(t); if (bm) t = bm[1];   // ganze Seite: der Inhalt von body; Skripte bleiben (Nr. 56, Weg A: nie still entfernen)
      var p = K().pruefeHtml(t);
      if (p && p.ok === false && !p.nurAktiv) return { fehler: (p.fehler && p.fehler[0]) || 'Dieses HTML geht nicht.' };
      return { titel: 'HTML einfügen (hineingezogen)', html: t.trim(), pruefung: p && p.nurAktiv ? p : null };
    }
    var ab = String(m.daten).replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!ab.length) return { fehler: 'Die Textdatei ist leer.' };
    var c = klasse ? ' class="' + String(klasse).replace(/"/g, '&quot;') + '"' : '';
    return { titel: 'Text einfügen (hineingezogen)', html: ab.map(function (x) { return '<p' + c + '>' + escT(x).replace(/\n/g, ' ') + '</p>'; }).join('\n') };
  };
  LW.an('ho-ablage', function (m) {
    if (!B.an() || !m) return;
    var a = O().analyse(); if (!a) return;
    var q = m.q, wo = m.vor ? 'vor' : 'nach';
    if (!(q >= 1 && q <= a.el.length)) {
      var w = O().wahl(); q = w && w.q; wo = 'nach';
      if (!q) { var s = R.seiten(a)[0]; if (s) { q = s; wo = 'ende'; } else for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') { q = i + 1; wo = 'ende'; break; } }
    }
    var r = P.ablageHtml(a, q, m);
    if (r.fehler) { ui.toast(r.fehler, 'hinweis'); return; }
    if (!q) { ui.toast('Zuerst ein Element anklicken: dort wird eingefügt.', 'hinweis'); return; }
    function los() {
      var a2 = O().analyse();
      var s2 = K().setze(a2, q, B.mitMarke ? B.mitMarke(r.html) : r.html, wo);
      if (s2.fehler) { B.schreibe(r.titel, s2); return false; }
      return O().aendere(r.titel, s2.src, { waehle: s2.stelle, umbruch: true });
    }
    if (r.pruefung) return K().freigabe(r.pruefung).then(function (ja) { return ja ? los() : false; });   // Nr. 56 (Weg A): Rückfrage; Abbrechen fügt nichts ein
    return los();
  });

  /* ---------- 5. Bereiche rechts ---------- */
  var BEREICHE = P.bereiche = [
    ['eigenschaften', 'Eigenschaften'], ['absatz', 'Absatz und Zeichen'], ['formate', 'Formatvorlagen'], ['farben', 'Farben'], ['ebenen', 'Ebenen'], ['tabelle', 'Tabelle'],
    ['bild', 'Bild'], ['seiten', 'Seiten'], ['verlauf', 'Verlauf'], ['auswahl', 'Auswahl'], ['hinweise', 'Hinweise']
  ];
  var akt = 'eigenschaften', spalteEl = null;
  P.aktuell = function () { return akt; };
  P.zeige = function (id) { if (!BEREICHE.some(function (b) { return b[0] === id; })) return false; akt = id; if (spalteEl) spalteEl.setAttribute('data-bereich', id); if (LW.hoPanel && LW.hoPanel.neu) LW.hoPanel.neu(); return true; };
  LW.an('ho-offen', function (x) { spalteEl = x && x.spalte; akt = 'eigenschaften'; if (spalteEl) spalteEl.setAttribute('data-bereich', akt); });
  LW.an('ho-zu', function () { spalteEl = null; });
  function Pn() { return LW.hoPanel; }
  Pn().kopf = function () {
    if (spalteEl) spalteEl.setAttribute('data-bereich', akt);
    return el('div', { class: 'lw-ho-reiter', role: 'tablist', 'aria-label': 'Bereiche' }, BEREICHE.map(function (b) {
      return el('button', { type: 'button', role: 'tab', 'aria-selected': b[0] === akt ? 'true' : 'false', 'data-bereich': b[0], text: b[1], on: { click: function () { P.zeige(b[0]); } } });
    }));
  };

  function sektion(id, titel, kinder) { return el('section', { class: 'lw-ho-abschnitt', 'data-b': id, 'aria-label': titel }, [el('h3', { text: titel })].concat(kinder)); }
  function hinweis(t) { return el('p', { class: 'lw-ho-leer', text: t }); }
  function bk(text, id, arg, opt) {   // Knopf für einen Befehl des Bands; ist er gerade nicht möglich, steht der Grund im Titel und die Antwort kommt beim Klick
    var g = B.aktivMit ? B.aktivMit(id, arg) : B.aktiv(id), k = ui.knopf(text, 'ghost', function () { B.fuehre(id, arg); }, opt && opt.symbol);
    if (g !== true) { k.setAttribute('aria-disabled', 'true'); k.title = typeof g === 'string' ? g : 'Das geht gerade nicht.'; k.classList.add('lw-ho-aus'); }
    else { var gd = B.BEF[id] && B.BEF[id].gedrueckt ? B.BEF[id].gedrueckt() : null; if (gd != null) k.setAttribute('aria-pressed', gd ? 'true' : 'false'); }
    k.setAttribute('data-befehl', id);
    return k;
  }
  function reihe(kn) { return el('div', { class: 'lw-ho-knoepfe' }, kn); }
  function gruppe(titel, kn) { return el('div', { class: 'lw-ho-gruppe' }, [el('h4', { text: titel }), reihe(kn)]); }
  function zahlFeld(label, wert, fn, opt) {
    var id = LW.neueId('pi'), f = el('input', { id: id, type: 'text', inputmode: 'decimal', spellcheck: 'false', autocomplete: 'off' }); f.value = wert == null ? '' : String(wert);
    var alt = f.value; function weiter() { if (f.value !== alt) { alt = f.value; fn(f.value.trim()); } }
    f.addEventListener('change', weiter); f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); weiter(); } });
    return el('div', { class: 'lw-ho-zeile' }, [el('label', { for: id, text: label }), f]);
  }
  /* F5 (Welle 1): leeres Feld = Angabe entfernen, 0 = 0 setzen, Unsinn = Hinweis */
  function zahlSetzen(id, feld, v) { var w = B.zahlEingabe(v); if (w === undefined) { LW.ui.toast('Bitte eine Zahl eingeben (leer = Angabe entfernen).', 'hinweis'); return; } B.fuehre(id, { feld: feld, wert: w }); }
  function textVon(a, q) { try { return Q().textknoten(a, q).map(function (t) { return t.wert; }).join('').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } }
  function kurz(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
  function waehlen(q) { return function () { O().waehle(q, true); }; }
  function wahlQ() { return B.wq ? B.wq() : 0; }

  var FARBEN = [['#2C100E', 'Dunkelbraun'], ['#8B5E3C', 'Braun'], ['#C00000', 'Rot'], ['#E36C09', 'Orange'], ['#F2C200', 'Gelb'], ['#3A7D44', 'Grün'], ['#1F5FAD', 'Blau'], ['#6B3FA0', 'Violett'], ['#7F7F7F', 'Grau'], ['#FFFFFF', 'Weiss'], ['#000000', 'Schwarz']];
  P.FARBEN = FARBEN;

  var PANELS = {
    absatz: function (a, q) {
      var sz = q ? R.stilWert && R.stilWert(a, q, 'font-size') : '';
      return sektion('absatz', 'Absatz und Zeichen', [
        hinweis(q ? 'Wirkt auf die Markierung im Text, sonst auf das gewählte Element.' : 'Zuerst Text markieren oder ein Element anklicken.'),
        gruppe('Zeichen', [bk('Fett', 'text.fett'), bk('Kursiv', 'text.kursiv'), bk('Unterstrichen', 'text.unterstrichen'), bk('Durchgestrichen', 'text.durchgestrichen'), bk('Tiefgestellt', 'text.tief'), bk('Hochgestellt', 'text.hoch'), bk('Format löschen', 'text.format-weg')]),
        zahlFeld('Schriftart', '', function (v) { B.fuehre('text.schrift', v || null); }),
        zahlFeld('Grösse (pt)', sz && /pt$/.test(sz) ? parseFloat(sz) : '', function (v) { B.fuehre('text.groesse', v ? +v : null); }),
        gruppe('Ausrichtung', [bk('Links', 'text.aus-links'), bk('Mitte', 'text.aus-mitte'), bk('Rechts', 'text.aus-rechts'), bk('Blocksatz', 'text.aus-block')]),
        zahlFeld('Zeilenabstand', '', function (v) { B.fuehre('text.zeilenabstand', v || 'auto'); }),
        zahlFeld('Einzug links (mm)', '', function (v) { zahlSetzen('vorlage.einzug', 'links', v); }),
        zahlFeld('Abstand davor (pt)', '', function (v) { zahlSetzen('vorlage.abstand', 'davor', v); }),
        zahlFeld('Abstand danach (pt)', '', function (v) { zahlSetzen('vorlage.abstand', 'danach', v); }),
        gruppe('Liste', [bk('Aufzählung', 'liste.punkt'), bk('Nummerierung', 'liste.nummer'), bk('Einrücken', 'liste.einruecken'), bk('Ausrücken', 'liste.ausruecken')]),
        gruppe('Umbruch', [bk('Seitenumbruch davor', 'absatz.seitenumbruch'), bk('Nicht vom nächsten Absatz trennen', 'absatz.zusammenhalten'), bk('Zeilen nicht trennen', 'absatz.zeilen-zusammenhalten'), bk('Silbentrennung', 'sprache.silbentrennung')])
      ]);
    },
    formate: function (a, q) {
      var j = B.vorlageJetzt ? B.vorlageJetzt() : null, abs = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Absatzformate' }), zei = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Zeichenformate' });
      (B.vorlagen ? B.vorlagen() : []).forEach(function (v) {
        var k = ui.knopf((B.istJetzt && B.istJetzt(v, j) ? '✓ ' : '') + v.name, 'ghost', function () { B.fuehre('vorlage.setzen', v.id); });
        k.setAttribute('data-vorlage', v.id); abs.appendChild(el('li', null, k));
      });
      (B.klassen ? B.klassen() : []).forEach(function (c) { var k = ui.knopf(c.name, 'ghost', function () { B.fuehre('zeichenvorlage.setzen', c.id); }); k.setAttribute('data-zeichen', c.id); zei.appendChild(el('li', null, k)); });
      zei.appendChild(el('li', null, ui.knopf('Keine (Format löschen)', 'ghost', function () { B.fuehre('zeichenvorlage.setzen', 'keine'); })));
      return sektion('formate', 'Formatvorlagen', [hinweis(q ? 'Absatzformate: Tag oder Klasse des gewählten Elements. Zeichenformate: Klasse auf die Markierung.' : 'Zuerst ein Element anklicken.'), el('h4', { text: 'Absatzformate' }), abs, el('h4', { text: 'Zeichenformate' }), zei,
        reihe([bk('Abweichung entfernen', 'vorlage.abweichungen-loeschen'), bk('Vorlage aus Element neu definieren', 'vorlage.neu-definieren'), bk('Alle Formatvorlagen …', 'formatvorlagen.bereich')])]);
    },
    farben: function () {
      function sw(titel, id) {
        var z = el('div', { class: 'lw-ho-farben', role: 'group', 'aria-label': titel });
        FARBEN.forEach(function (f) { var k = el('button', { type: 'button', class: 'lw-ho-farbe', title: f[1] + ' ' + f[0], 'aria-label': titel + ' ' + f[1], 'data-farbe': f[0], style: 'background:' + f[0], on: { click: function () { B.fuehre(id, f[0]); } } }); z.appendChild(k); });
        var c = el('input', { type: 'color', 'aria-label': titel + ': eigene Farbe', value: '#1f5fad' }); c.addEventListener('change', function () { B.fuehre(id, c.value); });
        z.appendChild(c);
        z.appendChild(ui.knopf(id === 'text.farbe' ? 'Automatisch' : 'Keine', 'ghost', function () { B.fuehre(id, id === 'text.farbe' ? 'auto' : null); }));
        return el('div', { class: 'lw-ho-gruppe' }, [el('h4', { text: titel }), z]);
      }
      return sektion('farben', 'Farben', [sw('Schriftfarbe', 'text.farbe'), sw('Füllung (Absatz oder Element)', 'fuellung.setzen'), sw('Seitenfarbe', 'seite.farbe'), sw('Hintergrund des Elements', 'objekt.hintergrund')]);
    },
    ebenen: function (a, q) {
      var l = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Ebenen der Datei' }), n = R.ebenenNamen(a);
      n.forEach(function (nm) { var qs = R.inEbene(a, nm); l.appendChild(el('li', null, [ui.knopf(nm + ' (' + qs.length + ')', 'ghost', waehlen(qs[0])), el('span', { class: 'lw-ho-name', text: '' })])); });
      return sektion('ebenen', 'Ebenen', [n.length ? l : hinweis('Die Datei hat noch keine Ebenen (data-lw-ebene). «Neue Ebene» legt eine für das gewählte Element an.'),
        reihe([bk('Neue Ebene …', 'ebene.neu'), bk('Auswahl auf Ebene …', 'ebene.auswahl-hierher'), bk('Umbenennen …', 'ebene.umbenennen'), bk('Ebene nach vorn …', 'ebene.hoch'), bk('Ebene nach hinten …', 'ebene.runter'), bk('Sperren …', 'ebene.sperren'), bk('Nicht drucken …', 'ebene.druck'), bk('Sichtbar …', 'ebene.sichtbar'), bk('Ebene löschen …', 'ebene.loeschen')]),
        gruppe('Gewähltes Element', [bk('In den Vordergrund', 'objekt.vorn'), bk('Eine Ebene nach vorn', 'objekt.vor'), bk('Eine Ebene nach hinten', 'objekt.zurueck'), bk('In den Hintergrund', 'objekt.hinten'), bk('Sperren', 'objekt.sperren'), bk('Entsperren', 'objekt.entsperren'), bk('Alle entsperren', 'objekt.alle-entsperren'), bk('Nicht drucken', 'objekt.nicht-drucken')])]);
    },
    tabelle: function (a, q) {
      var t = q ? R.tabelle(a, q) : null;
      return sektion('tabelle', 'Tabelle', [hinweis(t ? 'Die Tabelle des gewählten Elements.' : 'Zuerst in eine Tabellenzelle klicken. Neue Tabelle: Reiter «Eigenschaften» › Einfügen.'),
        gruppe('Einfügen', [bk('Zeile oben', 'tabelle.zeile-oben'), bk('Zeile unten', 'tabelle.zeile-unten'), bk('Spalte links', 'tabelle.spalte-links'), bk('Spalte rechts', 'tabelle.spalte-rechts')]),
        gruppe('Löschen', [bk('Zeile löschen', 'tabelle.zeile-weg'), bk('Spalte löschen', 'tabelle.spalte-weg'), bk('Tabelle löschen', 'tabelle.loeschen')]),
        gruppe('Zellen und Aufbau', [bk('Zellen verbinden', 'tabelle.zellen-verbinden'), bk('Zelle teilen', 'tabelle.zelle-teilen'), bk('Kopfzeile', 'tabelle.kopfzeile'), bk('Beschriftung …', 'tabelle.beschriftung'), bk('Spalten gleich breit', 'tabelle.breiten'), bk('Tabelle teilen', 'tabelle.teilen')]),
        gruppe('Sortieren und Stil', [bk('Aufsteigend', 'tabelle.sortieren-auf'), bk('Absteigend', 'tabelle.sortieren-ab'), bk('Stil …', 'tabelle.stil'), bk('Ampel …', 'tabelle.ampel')])]);
    },
    bild: function (a, q) {
      var bq = B.bildQ ? B.bildQ() : 0, alt = bq ? R.attr(a, bq, 'alt') || '' : '';
      var altF = zahlFeld('Alternativtext', alt, function (v) { if (bq) B.schreibe('Alternativtext', R.attrs(O().analyse(), [bq], 'alt', v)); });
      return sektion('bild', 'Bild', [hinweis(bq ? 'Das gewählte Bild.' : 'Zuerst ein Bild anklicken. Neues Bild: Reiter «Eigenschaften» › Einfügen › Bild.'), altF,
        gruppe('Bild', [bk('Ersetzen …', 'bild.ersetzen'), bk('Alternativtext …', 'bild.alttext'), bk('Beschriftung …', 'bild.beschriftung'), bk('Originalverhältnis', 'bild.verhaeltnis'), bk('Zuschneiden …', 'bild.zuschneiden-prozent')]),
        gruppe('Lage', [bk('Frei verschieben', 'bild.loesen'), bk('Im Text', 'bild.einsetzen'), bk('Rechts drehen', 'ausrichten.drehen90', 90), bk('Links drehen', 'ausrichten.drehen90', 'links'), bk('Spiegeln horizontal', 'ausrichten.drehen90', 'h'), bk('Spiegeln vertikal', 'ausrichten.drehen90', 'v'), bk('Drehung zurück', 'ausrichten.drehen90', 'null')]),
        zahlFeld('Breite (px)', '', function (v) { B.fuehre('objekt.groesse', { feld: 'width', wert: +v || 0 }); }),
        zahlFeld('Höhe (px)', '', function (v) { B.fuehre('objekt.groesse', { feld: 'height', wert: +v || 0 }); })]);
    },
    seiten: function (a, q) {
      var l = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Seiten der Datei' }), s = R.seiten(a), jetzt = B.aktSeite ? B.aktSeite() : 0;
      s.forEach(function (sq, i) {
        var h = ''; try { var tk = textVon(a, sq); h = kurz(tk, 40); } catch (e) { /* ohne */ }
        var k = ui.knopf((sq === jetzt ? '▸ ' : '') + 'Seite ' + (i + 1) + (h ? ' – ' + h : ''), 'ghost', waehlen(sq)); k.setAttribute('data-seite', String(sq)); l.appendChild(el('li', null, k));
      });
      return sektion('seiten', 'Seiten', [s.length ? l : hinweis('Die Datei hat keine Seiten (section oder div mit Klasse «page»).'),
        reihe([bk('Neue Seite', 'seite.neu'), bk('Duplizieren', 'seite.duplizieren'), bk('Löschen', 'seite.loeschen'), bk('Nach oben', 'seite.hoch'), bk('Nach unten', 'seite.runter'), bk('Querformat', 'seite.quer'), bk('Seitenformat …', 'seite.format'), bk('Wasserzeichen …', 'seite.wasserzeichen'), bk('Überlauf prüfen', 'seite.ueberlauf')])]);
    },
    verlauf: function () {
      var v = O().verlaufListe ? O().verlaufListe() : null, l = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Verlauf' });
      if (v) {
        var z = [{ titel: 'Datei geöffnet', n: -v.rueck.length }].concat(v.rueck.map(function (t, i) { return { titel: t, n: i + 1 - v.rueck.length }; }), v.vor.map(function (t, i) { return { titel: t, n: i + 1, vor: true }; }));
        z.forEach(function (s) {
          var li = el('li', { 'data-n': String(s.n), 'data-ho': 'schritt' }, [el('span', { class: s.vor ? 'lw-text-leise' : '', text: (s.n === 0 ? '▸ ' : '') + s.titel })]);
          if (s.n) li.appendChild(ui.knopf(s.n < 0 ? 'Hierher zurück' : 'Bis hier wiederholen', 'klein', function () { O().springe(s.n).then(function () { if (Pn().neu) setTimeout(Pn().neu, 200); }); }));
          else li.appendChild(el('span', { class: 'lw-text-leise', text: 'jetzt' }));
          l.appendChild(li);
        });
      }
      return sektion('verlauf', 'Verlauf', [hinweis('Grau = rückgängig gemacht. Ein Sprung macht mehrere Schritte auf einmal rückgängig oder wiederholt sie.'), l,
        reihe([bk('Rückgängig', 'bearbeiten.rueckgaengig'), bk('Wiederholen', 'bearbeiten.wiederholen')])]);
    },
    auswahl: function (a, q) {
      var w = B.aktSeite ? B.aktSeite() : 0, wurzel = w || R.seiten(a)[0] || 0;
      if (!wurzel) for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') { wurzel = i + 1; break; }
      var l = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Elemente der Seite' }), sel = q;
      (wurzel && R.seitenElemente ? R.seitenElemente(a, wurzel) : []).slice(0, 300).forEach(function (e) {
        var k = ui.knopf((e.q === sel ? '▸ ' : '') + (e.name || (e.tag + (e.id ? '#' + e.id : ''))) + (e.text ? ' – ' + kurz(e.text, 30) : '') + (e.gesperrt ? ' (gesperrt)' : ''), 'ghost', waehlen(e.q)); k.setAttribute('data-q', String(e.q));
        l.appendChild(el('li', null, [k, ui.knopf('↑', 'klein', function () { B.schreibe('Verschieben', LW.hoPanel.schiebe(O().analyse(), e.q, 'hoch'), { umbruch: true }); }), ui.knopf('↓', 'klein', function () { B.schreibe('Verschieben', LW.hoPanel.schiebe(O().analyse(), e.q, 'runter'), { umbruch: true }); })]));
      });
      return sektion('auswahl', 'Auswahl', [hinweis('Elemente der Seite in der Reihenfolge der Datei. ↑ und ↓ verschieben in der Datei (und damit in der Stapelung).'), l,
        reihe([bk('Alles wählen', 'objekt.alles-waehlen'), bk('Umgebendes Element wählen', 'objekt.waehlen'), bk('Gruppieren', 'objekt.gruppieren'), bk('Gruppierung aufheben', 'objekt.gruppe-aufheben'), bk('Auswahlbereich …', 'bereich:auswahl-liste')])]);
    },
    hinweise: function (a) {
      var h = P.hinweise(a), l = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Hinweise' });
      h.forEach(function (x) { l.appendChild(el('li', { 'data-hinweis': x.art }, [el('span', { text: x.text }), x.q ? ui.knopf('Hinzeigen', 'klein', waehlen(x.q)) : null])); });
      return sektion('hinweise', 'Hinweise', [h.length ? l : hinweis('Keine Auffälligkeiten gefunden.'), reihe([bk('Barrierefreiheit prüfen', 'barrierefrei.pruefen'), bk('Sprache prüfen', 'sprache.pruefen'), bk('Überlauf prüfen', 'seite.ueberlauf')])]);
    }
  };
  /* Auffälligkeiten aus der Quelle (Bilder ohne Alternativtext, Links ohne Ziel oder Text, doppelte ids, leere Überschriften) */
  P.hinweise = function (a) {
    var aus = [], ids = {};
    a.el.forEach(function (n, i) {
      var q = i + 1, id = R.attr(a, q, 'id');
      if (n.tagName === 'img' && R.attr(a, q, 'alt') == null) aus.push({ art: 'bild-ohne-alt', q: q, text: 'Bild ohne Alternativtext (alt)' });
      else if (n.tagName === 'a' && !(R.attr(a, q, 'href')) && !R.attr(a, q, 'name') && !id) aus.push({ art: 'link-ohne-ziel', q: q, text: 'Link ohne Ziel: ' + kurz(textVon(a, q), 30) });
      else if (/^h[1-6]$/.test(n.tagName) && !textVon(a, q) && !(n.childNodes || []).some(function (c) { return c.tagName; })) aus.push({ art: 'leere-ueberschrift', q: q, text: 'Leere Überschrift ' + n.tagName });
      if (id) { if (ids[id]) aus.push({ art: 'doppelte-id', q: q, text: 'Die id «' + id + '» steht mehrfach' }); ids[id] = 1; }
    });
    return aus.slice(0, 200);
  };
  BEREICHE.forEach(function (b) {
    if (b[0] === 'eigenschaften' || !PANELS[b[0]]) return;
    Pn().abschnitt('pi-' + b[0], function (a, q) { return akt === b[0] ? PANELS[b[0]](a, q || 0) : null; });
  });
})();
