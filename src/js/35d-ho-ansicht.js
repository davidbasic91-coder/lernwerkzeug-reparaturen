/* == 35d-ho-ansicht.js: HTML-Original bearbeiten – Ansicht, Rückgängig, Speichern, Umbruch (BAUPLAN Task 2.2; K1, K4, M13–M16, M19, D4, D5) ==
   Besitzer: Craft (Zweig craft-ho-ansicht). Dokumentart 'htmloriginal'. Die Datei bleibt das Original: Feld `dateitext` (nicht `quelle`, M16).
   Gezeigt wird eine Kopie mit Kennungen (LW.hoQuelle.stempel) in iframe sandbox="allow-scripts", mit der Brücke (35c) als erstem Skript.
   Jede Änderung geht über LW.hoQuelle (nur die Stelle ändert sich), wird als Unterschied in den Verlauf gelegt (M13) und die Ansicht nachgeführt:
   Text steht schon im Rahmen; Attribut/Stil per Botschaft `wende`; alles andere (und Bauart B) mit neuem srcdoc an derselben Rollposition.

   Gespeichert (M14): Der Text geht in `seiten` als Stücke { id, ho } an Elementgrenzen; welche Grenze gilt, bestimmt der Inhalt davor (Fingerabdruck),
   so verschiebt eine Änderung die Stücke dahinter nicht und LW.ablage schreibt nur die geänderten Teile neu (04-ablage.js bleibt unverändert).
   Im Speicher hält das Dokument nur `dateitext`.

   LW.hoOriginal: ausText(text, name, extra) -> Promise<{ doc, stand }> · zeige(doc) · offen() · speichern() · sichern() · ungespeichert() · wegnehmen()
     · schliessen(nichtFragen) · herunterladen() · analyse() · quelle() · aendere(titel, neu, opt) -> bool · rueckgaengig() · wiederholen()
     · waehle(q, rollen) · bearbeite(q) · wahl() · sende(m) · umbrechen() · huelle()
     Hilfen (rein, für Tests): stuecke(text), textAus(doc), persistent(doc), bauart(a), relativeDateien(a), netz(a), qAnStelle(a, s)
   Ereignisse (LW.melde): ho-offen {huelle, spalte, kopf, doc} · ho-zu · ho-quelle {a} · ho-wahl {q, …} · ho-bereit · ho-treffer {q, nrn} · ho-stand bool */
(function () {
  'use strict';
  var ui = LW.ui, el = ui.el;
  var O = LW.hoOriginal = {};
  function Q() { return LW.hoQuelle; }
  function U() { return LW.hoUmbruch; }
  function Br() { return LW.hoBruecke; }

  /* ---------- Stücke für die Ablage (M14) ---------- */
  var ST_MIN = 6000, ST_MAX = 24000, ST_HART = 60000;
  function h32(s, a, b) { var h = 0x811c9dc5; for (var i = a; i < b; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  O.stuecke = function (text) {
    text = String(text); var aus = [], an = 0, re = /<\/[A-Za-z][^>]{0,40}>/g, m;
    while ((m = re.exec(text))) {
      var e = m.index + m[0].length, len = e - an;
      while (e - an > ST_HART) { aus.push(text.slice(an, an + ST_HART)); an += ST_HART; len = e - an; }
      if (len >= ST_MAX || (len >= ST_MIN && h32(text, Math.max(an, e - 48), e) % 5 === 0)) { aus.push(text.slice(an, e)); an = e; }
    }
    while (text.length - an > ST_HART) { aus.push(text.slice(an, an + ST_HART)); an += ST_HART; }
    if (an < text.length || !aus.length) aus.push(text.slice(an));
    return aus;
  };
  function kennung(s) { return 'ho' + h32(s, 0, s.length).toString(36) + s.length.toString(36); }
  O.persistent = function (doc) {
    var kopie = {};
    Object.keys(doc).forEach(function (k) { if (k !== 'dateitext' && k !== 'seiten') kopie[k] = doc[k]; });
    kopie.seiten = O.stuecke(doc.dateitext).map(function (t) { return { id: kennung(t), ho: t }; });
    return kopie;
  };
  O.textAus = function (doc) {
    if (typeof doc.dateitext === 'string') return doc.dateitext;
    return (doc.seiten || []).map(function (s) { return s && typeof s.ho === 'string' ? s.ho : ''; }).join('');
  };

  /* ---------- Bauart (Tabelle im BAUPLAN) ---------- */
  function attr(n, name) { var l = n.attrs || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function klassen(n) { return String(attr(n, 'class') || '').split(/[\t\n\f\r ]+/).filter(Boolean); }
  function elKinder(n) { return (n.childNodes || []).filter(function (k) { return !!k.tagName; }); }
  O.bauart = function (a) {
    var seiten = 0, mitFaden = 0, divSeiten = 0, skriptSeiten = false;
    a.el.forEach(function (n) {
      var k = klassen(n);
      if (n.tagName === 'section' && k.indexOf('page') >= 0) { seiten++; if (elKinder(n).some(function (c) { return klassen(c).indexOf('faden2') >= 0; })) mitFaden++; }
      if (n.tagName === 'div' && k.indexOf('page') >= 0) divSeiten++;
      if (n.tagName === 'script' && !attr(n, 'src')) {
        var t = (n.childNodes[0] && n.childNodes[0].value) || '';
        if (/createElement\(\s*['"](section|div)['"]/.test(t) && /['"\s.]page\b/.test(t)) skriptSeiten = true;
      }
    });
    if (mitFaden) return 'A';
    if (seiten) return 'A-L';
    if (skriptSeiten) return 'B';
    if (divSeiten) return 'C';
    return 'D';
  };
  var BAUART_TEXT = { A: 'Lernpfad', 'A-L': 'Lösungsdatei', B: 'Skript baut Seiten', C: 'feste Seiten', D: 'ohne Seiten' };

  /* ---------- Relative Dateien (M19) und Netz-Adressen ---------- */
  var REL_ATTR = { img: ['src'], script: ['src'], link: ['href'], source: ['src'], video: ['src', 'poster'], audio: ['src'], iframe: ['src'], embed: ['src'], input: ['src'] };
  function relativ(u) { u = String(u || '').trim(); return !!u && !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(u); }
  O.relativeDateien = function (a) {
    var aus = [];
    a.el.forEach(function (n, i) {
      var namen = REL_ATTR[n.tagName]; if (!namen) return;
      if (n.tagName === 'link' && !/\b(stylesheet|icon)\b/i.test(attr(n, 'rel') || '')) return;
      namen.forEach(function (nm) { var w = attr(n, nm); if (w != null && relativ(w)) aus.push({ q: i + 1, tag: n.tagName, name: nm, wert: w }); });
    });
    return aus;
  };
  O.netz = function (a) {
    return a.el.some(function (n) { return ['src', 'href'].some(function (nm) { var w = attr(n, nm); return w && /^(https?:)?\/\//i.test(w) && n.tagName !== 'a'; }); });
  };
  O.qAnStelle = function (a, s) {
    for (var i = 0; i < a.el.length; i++) { var L = a.el[i].sourceCodeLocation; if (L && L.startOffset === s) return i + 1; }
    return 0;
  };

  /* ---------- Anlegen ---------- */
  O.ausText = function (text, dateiname, extra) {
    extra = extra || {};
    text = String(text || '');
    var jetzt = LW.jetzt(), name = String(dateiname || 'HTML-Datei');
    return LW.ladeSkript('lib/parse5.js').then(function () {
      var a = Q().analysiere(text), titel = '';
      a.el.some(function (n) { if (n.tagName === 'title') { titel = ((n.childNodes[0] && n.childNodes[0].value) || '').replace(/\s+/g, ' ').trim(); return true; } return false; });
      var bauart = O.bauart(a);
      var doc = { v: 2, id: LW.neueId('d'), art: 'htmloriginal', titel: titel || name.replace(/\.html?$/i, ''), erstellt: jetzt, geaendert: jetzt,
        dateitext: text, seiten: [], seitenZahl: Math.max(1, a.el.filter(function (n) { return /^(section|div)$/.test(n.tagName) && klassen(n).indexOf('page') >= 0; }).length),
        dateiname: name, bauart: bauart };
      if (extra.bom) doc.bom = true;
      if (extra.zeichensatz) doc.zeichensatz = extra.zeichensatz;
      if (extra.dateiPfad) { doc.dateiPfad = extra.dateiPfad; doc.dateiSha = extra.dateiSha; doc.dateiBom = !!extra.dateiBom; }
      var stand = { bauart: bauart, relativ: O.relativeDateien(a).length, groesse: text.length };
      return LW.ablage.speichern(O.persistent(doc)).then(function () { return LW.oeffne(doc.id); }).then(function () { return { doc: doc, stand: stand }; });
    });
  };

  /* Mac-App (D4): Datei am Ort öffnen. Die Dateiwahl im Browser kennt keinen Pfad; darum wählt man die Datei hier noch einmal im
     Dialog des Systems (LW.hoDatei.waehle). Abbruch: null (dann bleibt es bei der Kopie im Werkzeug). Nicht in der echten App geprüft. */
  O.amOrtMoeglich = function () { return !!(LW.hoDatei && LW.app && LW.app.da && LW.app.da()); };
  O.oeffneAmOrt = function () {
    if (!O.amOrtMoeglich()) return Promise.resolve(null);
    return LW.hoDatei.waehle().then(function (pfad) {
      if (!pfad) return null;
      return LW.hoDatei.lese(pfad).then(function (r) {
        return O.ausText(r.text, pfad.replace(/^.*\//, ''), { dateiPfad: pfad, dateiSha: r.sha, dateiBom: r.bom, bom: r.bom, zeichensatz: r.zeichensatz || 'utf-8' });
      });
    });
  };

  /* ---------- Zustand ---------- */
  var S = null;   // { doc, src, a, praefix, frame, kanal, huelle, spalte, kopf, verlauf, vor, geaendert, wahl, rolle, bauart, anhang, bearbeitet, warten, ... }
  var MAX_VERLAUF = 200, MAX_VERLAUF_ZEICHEN = 40e6;
  function zufall(n) { var z = 'abcdefghijklmnopqrstuvwxyz0123456789', s = ''; for (var i = 0; i < n; i++) s += z.charAt(Math.floor(Math.random() * z.length)); return s; }
  function farbe() { try { return getComputedStyle(document.documentElement).getPropertyValue('--sand').trim(); } catch (e) { return ''; } }
  function fehl(was, e) { if (ui.fehler) return ui.fehler(was, e); ui.toast(was + '.', 'fehler'); }
  O.offen = function () { return S ? S.doc : null; };
  O.analyse = function () { return S ? S.a : null; };
  O.quelle = function () { return S ? S.src : null; };
  O.probiert = function () { return !!(S && S.vLaeuft); };   // mac-modell-skript: läuft der Versuch mit mehreren möglichen Orten noch?
  O.wahl = function () { return S ? S.wahl : null; };
  O.huelle = function () { return S ? S.huelle : null; };
  O.inhaltBreite = function () { return S && S.inhaltBreite || 0; };   // mac-cknoepfe: Breite des Inhalts im Rahmen (CSS-px, Meldung «bereit»)
  O.ungespeichert = function () { return !!(S && S.geaendert); };
  O.verteilt = function () { return !!(S && S.doc.verteilt); };
  /* Die Datei ging an Lernende (z. B. nach dem PDF mit Feldern): Feld-Warnung des Umbruchs (35g, felder). Wird im Dokument gespeichert. Auch über LW.melde('ho-verteilt', { id }). */
  O.setzeVerteilt = function (ja) {
    if (!S) return false;
    ja = !!ja;
    if (!!S.doc.verteilt === ja) return true;
    if (ja) S.doc.verteilt = true; else delete S.doc.verteilt;
    S.stand = (S.stand || 0) + 1; abgleich();
    return true;
  };
  LW.an('ho-verteilt', function (x) { if (S && (!x || !x.id || x.id === S.doc.id)) O.setzeVerteilt(true); });
  O.sende = function (m) { if (S && S.kanal) S.kanal.sende(m); };

  function zeigeStand(t) {
    if (!S) return;
    var s = S.kopf.querySelector('.lw-ho-stand');
    if (s) s.textContent = t || (S.geaendert ? 'Ungespeicherte Änderungen' : S.gespeichertJe ? 'Gespeichert' : 'Unverändert');   // Fund b: beim blossen Öffnen kein «Gespeichert»
    var kr = S.kopf.querySelector('[data-ho="zurueck"]'), kv = S.kopf.querySelector('[data-ho="vor"]');
    if (kr) kr.disabled = !S.verlauf.length;
    if (kv) kv.disabled = !S.vor.length;
    pdfStand();   // LW.zustand.doc ist beim Aufbau der Kopfleiste evtl. noch nicht dieses Dokument
  }
  /* «Ungespeichert» = aktueller Stand weicht vom zuletzt gespeicherten (oder geöffneten) ab: Text und «verteilt» (F5) */
  function abgleich() { if (S) setzeGeaendert(S.src !== S.gespText || !!S.doc.verteilt !== S.gespVerteilt); }
  function setzeGeaendert(an) {
    if (!S) return;
    var war = S.geaendert; S.geaendert = an; zeigeStand();
    if (war !== an) LW.melde('ho-stand', an);
  }

  /* ---------- Änderungen und Verlauf (M13) ---------- */
  function groesse(e) { var n = 0; e.patches.forEach(function (p) { n += p.alt.length + p.neu.length; }); return n; }
  function kuerze() {
    var summe = 0; S.verlauf.forEach(function (e) { summe += groesse(e); });
    while (S.verlauf.length > MAX_VERLAUF || (summe > MAX_VERLAUF_ZEICHEN && S.verlauf.length > 1)) summe -= groesse(S.verlauf.shift());
  }
  function neueQuelle(src, opt) {
    S.src = src; S.doc.dateitext = src; S.stand = (S.stand || 0) + 1;
    S.a = Q().analysiere(src);
    LW.melde('ho-quelle', { a: S.a, ansicht: opt && opt.ansicht });
  }
  function gleicheAnsicht(x, y) {   // Wertvergleich (die Objekte sind je Aufruf neu): gleiche Art und gleiches Element
    if (x === y) return true;
    return !!x && !!y && typeof x === 'object' && typeof y === 'object' && x.was === y.was && x.q === y.q && x.name === y.name;
  }
  var FEHLER_TEXT = {
    skript: 'Dieser Text kommt vom Skript der Datei. Er lässt sich hier nicht ändern.',
    rohtext: 'In diesem Element (Skript, Stil) lässt sich Text nicht direkt ändern. Nimm das Code-Feld.',
    aufbau: 'Diese Änderung würde den Aufbau der Datei verändern. Nimm dafür das Code-Feld.',
    ort: 'Diese Stelle lässt sich in der Datei nicht eindeutig finden. Nimm das Code-Feld.',
    void: 'Dieses Element hat keinen Inhalt (z. B. ein Bild). Wähle «vor» oder «nach».',
    ziel: 'Das Ziel liegt im Element selbst.', bereich: 'Der Bereich passt nicht.', art: 'Das geht bei diesem Element nicht.', patch: 'Der Schritt passt nicht mehr zur Datei.',
    stelle: 'Der Umbruch passt nicht mehr zur Datei (eine Stelle fehlt). Es wurde nichts geändert; bitte «Umbruch prüfen».'
  };
  O.fehlerText = function (f) { return FEHLER_TEXT[f && f.fehler] || 'Das ging nicht.'; };
  /* titel: Name des Schritts; neu: neue Quelle (oder { fehler }). opt: { ansicht: { was:'text'|'attr'|'style', q, … } | 'struktur', anhaengen, waehle (Stelle in neu), still, umbruch (Bauart A: danach umbrechen, im selben Schritt) } */
  O.aendere = function (titel, neu, opt) {
    opt = opt || {};
    if (!S) return false;
    if (neu && typeof neu === 'object' && neu.fehler) { if (!opt.still) ui.toast(O.fehlerText(neu), 'hinweis'); return false; }
    if (typeof neu !== 'string') return false;
    if (neu === S.src) return true;
    var p = Q().patch(S.src, neu), ansicht = opt.ansicht || 'struktur';
    if (opt.anhaengen && S.anhang && S.verlauf[S.verlauf.length - 1] === S.anhang) {
      S.anhang.patches.push(p);
      if (!gleicheAnsicht(S.anhang.ansicht, ansicht)) S.anhang.ansicht = 'struktur';
      if (titel && S.anhang.titel.indexOf(titel) < 0) S.anhang.titel += ' + ' + titel;
    } else {
      var e = { titel: String(titel || 'Änderung'), patches: [p], ansicht: ansicht };
      S.verlauf.push(e); S.anhang = e;   // ein folgender Text- oder Umbruch-Schritt mit «anhaengen» kommt dazu
      kuerze();
    }
    S.vor = [];
    var altWahl = S.wahl && S.wahl.q ? S.a.el[S.wahl.q - 1] : null, altStart = altWahl ? altWahl.sourceCodeLocation.startOffset : -1;
    var altA = S.a;   // Analyse vor der Änderung: der alte Stil-Text für «wende»
    neueQuelle(neu, opt);
    abgleich();
    if (opt.umbruch && /^(A|A-L|C)$/.test(S.bauart)) S.umbruchNachBereit = true;   // D5: nach Aufbau-Änderungen umbrechen (A) bzw. Überlauf melden (A-L, C; M11), sobald die Ansicht neu geladen ist (gleicher Schritt)
    /* Wahl nachführen: neue Stelle (Einfügen) oder das bisher gewählte Element */
    var qNeu = 0;
    if (opt.waehle != null) qNeu = O.qAnStelle(S.a, opt.waehle);
    else if (altStart >= 0) qNeu = O.qAnStelle(S.a, altStart < p.start ? altStart : altStart + p.neu.length - p.alt.length);
    nachfuehren(ansicht, qNeu, altA);
    return true;
  };
  function nachfuehren(ansicht, qNeu, altA) {
    if (ansicht && ansicht.was === 'text' && S.kanal && S.kanal.verbunden()) return;   // steht schon im Rahmen (auch bei Bauart B), Aufbau und Kennungen bleiben
    if (ansicht && ansicht !== 'struktur' && S.bauart !== 'B' && S.kanal && S.kanal.verbunden()) {
      var nr = ++S.wendeNr, m = { art: 'wende', nr: nr, was: ansicht.was, q: ansicht.q };
      if (ansicht.was === 'attr') { m.name = ansicht.name; m.wert = ansicht.wert === undefined ? null : ansicht.wert; }
      else if (ansicht.was === 'style') {   // 35c findet das <style> über seine Nummer in der Quelle (stil von stile) und prüft den alten Text (alt)
        var stile = S.a.el.filter(function (x) { return x.tagName === 'style'; }), nq = S.a.el[ansicht.q - 1], ra = altA ? Q().rohtext(altA, ansicht.q) : null;
        m.text = Q().rohtext(S.a, ansicht.q).text; m.stil = stile.indexOf(nq); m.stile = stile.length;
        if (ra && typeof ra.text === 'string') m.alt = ra.text;
      }
      else if (ansicht.was === 'texte') m.texte = Q().textknoten(S.a, ansicht.q).map(function (t) { return t.wert; });
      S.wendeOffen[nr] = qNeu;
      S.kanal.sende(m);
      meldeWahlNeu(qNeu);
      return;
    }
    ladeAnsicht(qNeu);
  }
  function meldeWahlNeu(q) {
    if (!q) { S.wahl = null; LW.melde('ho-wahl', null); return; }
    var alt = S.wahl || {};
    S.wahl = { q: q, anzahl: alt.q === q ? alt.anzahl : 1, kette: kette(q), tag: S.a.el[q - 1].tagName, rechteck: alt.rechteck || null };
    LW.melde('ho-wahl', S.wahl);
  }
  function kette(q) {
    var l = [], n = S.a.el[q - 1];
    while (n) { if (n.lwQ && n.sourceCodeLocation) l.unshift(n.lwQ); n = n.parentNode; }
    return l;
  }
  function wendeVerlauf(rueck) {
    if (!S) return;
    var von = rueck ? S.verlauf : S.vor, nach = rueck ? S.vor : S.verlauf;
    if (!von.length) { ui.toast(rueck ? 'Nichts mehr rückgängig zu machen.' : 'Nichts zum Wiederholen.', 'hinweis'); return; }
    var e = von.pop(), src = S.src, liste = rueck ? e.patches.slice().reverse() : e.patches;
    for (var i = 0; i < liste.length; i++) {
      var r = Q().wendePatch(src, liste[i], rueck);
      if (typeof r !== 'string') { von.push(e); ui.toast(FEHLER_TEXT.patch, 'fehler'); return; }
      src = r;
    }
    nach.push(e); S.anhang = null;
    var qAlt = S.wahl ? S.wahl.q : 0;
    var altA = S.a;
    neueQuelle(src);
    merkeAbdruck();   // Rückgängig/Wiederholen stellt einen früheren Stand her; der gilt als Ausgangspunkt für den nächsten Umbruch
    abgleich();
    ui.toast((rueck ? 'Rückgängig: ' : 'Wiederholt: ') + e.titel, 'ok');
    var ans = e.ansicht;
    if (ans && ans.was === 'text') ans = { was: 'texte', q: ans.q };
    else if (ans && ans.was === 'attr') {   // Wert aus der Quelle lesen, nicht den Wert des Schritts (sonst bliebe die Ansicht beim neuen Wert)
      var nAttr = S.a.el[ans.q - 1];
      ans = nAttr ? { was: 'attr', q: ans.q, name: ans.name, wert: attr(nAttr, ans.name) } : 'struktur';
    }
    nachfuehren(ans, qAlt && qAlt <= S.a.el.length ? qAlt : 0, altA);
  }
  O.rueckgaengig = function () { beendeBearbeiten().then(vRuhig).then(function () { wendeVerlauf(true); }); };
  O.wiederholen = function () { beendeBearbeiten().then(vRuhig).then(function () { wendeVerlauf(false); }); };
  function vRuhig() { var meinS = S, t0 = Date.now(); return new Promise(function (ok) { (function w() { if (!S || S !== meinS || !S.vLaeuft || Date.now() - t0 > 60000) return ok(); setTimeout(w, 50); })(); }); }   // mac-modell-skript
  /* läuft gerade eine Bearbeitung im Rahmen: beenden und auf den letzten Unterschied warten (400-ms-Bündelung) */
  function beendeBearbeiten() {
    if (!S || !S.bearbeitet || !S.kanal || !S.kanal.verbunden()) return Promise.resolve();
    S.kanal.sende({ art: 'beende' });
    var meinS = S;
    /* Zusatz 9: keine Antwort in 800 ms → nicht still weiter. Hinweis; die Bearbeitung gilt als beendet, damit das nächste Speichern nicht wieder wartet.
       Gespeichert/rückgängig gemacht wird der Stand der Quelle (jede Eingabe kommt sofort als «text»/«texte» an; fehlen kann nur die allerletzte). */
    return erwarte('fertig', 800).then(function (m) {
      if (!m && S === meinS && S.bearbeitet) {
        S.bearbeitet = false;
        ui.toast('Die Ansicht hat beim Beenden der Bearbeitung nicht geantwortet. Die letzte Eingabe ist vielleicht nicht übernommen; bitte prüfen.', 'hinweis');
      }
      return m;
    });
  }

  /* ---------- Warten auf Botschaften ---------- */
  function erwarte(art, ms) {
    return new Promise(function (ok) {
      if (!S) { ok(null); return; }
      var w = { art: art, ok: ok, t: setTimeout(function () { S && (S.warten = S.warten.filter(function (x) { return x !== w; })); ok(null); }, ms || 4000) };
      S.warten.push(w);
    });
  }
  function erfuelle(m) {
    S.warten = S.warten.filter(function (w) { if (w.art !== m.art) return true; clearTimeout(w.t); w.ok(m); return false; });
  }

  /* ---------- Ansicht (Rahmen) laden ---------- */
  function mime(n) {
    var e = String(n).toLowerCase().replace(/[?#].*$/, '').split('.').pop();
    return { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', css: 'text/css', js: 'text/javascript',
      woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', mp3: 'audio/mpeg', ico: 'image/x-icon', bmp: 'image/bmp' }[e] || 'application/octet-stream';
  }
  function base64(bytes) { var s = '', B = 0x8000; for (var i = 0; i < bytes.length; i += B) s += String.fromCharCode.apply(null, bytes.subarray(i, i + B)); return btoa(s); }
  /* Pfad einer relativen Datei, begrenzt auf den Ordner der Datei: kein `..` über den Ordner hinaus, kein `/…`, kein Laufwerk, kein Schema, kein `\`,
     kein NUL; ungültige %-Folgen (decodeURIComponent wirft) -> null. Rückgabe: Pfad im Ordner oder null (= Datei gilt als fehlend). */
  O.ordnerPfad = function (ordner, wert) {
    var w;
    try { w = decodeURIComponent(String(wert).replace(/[?#].*$/, '')); } catch (e) { return null; }
    if (!w || /[\u0000\\]/.test(w) || /^\//.test(w) || /^[a-z][a-z0-9+.-]*:/i.test(w) || /^[a-z]:/i.test(w)) return null;
    var teile = [], l = w.split('/');
    for (var i = 0; i < l.length; i++) {
      if (l[i] === '' || l[i] === '.') continue;
      if (l[i] === '..') { if (!teile.length) return null; teile.pop(); continue; }
      teile.push(l[i]);
    }
    return teile.length ? String(ordner).replace(/\/+$/, '') + '/' + teile.join('/') : null;
  };
  /* Mac-App: relative Dateien neben dem Original als data:-Adressen in die Ansichtskopie (M19); dateitext bleibt unverändert.
     Nur Attributwerte ändern sich, der Aufbau bleibt: die Kennungen (q) der Ansicht passen zur Quelle. */
  var NACHBAR_MAX = 25 * 1024 * 1024, NACHBAR_SUMME = 100 * 1024 * 1024;
  function ansichtsQuelle() {
    var rel = O.relativeDateien(S.a);
    S.fehlend = [];
    if (!rel.length) return Promise.resolve(S.a);
    var app = LW.app && LW.app.da && LW.app.da() && LW.app.roh ? LW.app.roh() : null;
    if (!app || !app.fs || !S.doc.dateiPfad) { S.fehlend = rel; return Promise.resolve(S.a); }
    var ordner = S.doc.dateiPfad.replace(/\/[^\/]*$/, ''), stellen = [], fs = app.fs, summe = 0;
    /* Zusatz 6: nur bekannte Endungen (Liste von mime) und höchstens NACHBAR_MAX je Datei / NACHBAR_SUMME zusammen. Grösse wenn möglich vorher
       per stat (dann wird eine zu grosse Datei gar nicht gelesen); ohne stat wird nach dem Lesen geprüft. Ausgelassenes gilt als fehlend. */
    var kandidaten = rel.map(function (r) {
      var pfad = O.ordnerPfad(ordner, r.wert);
      if (!pfad) return { r: r, grund: 'ort' };   // ausserhalb des Ordners oder ungültig: gilt als fehlend, wird nie gelesen
      if (mime(r.wert) === 'application/octet-stream') return { r: r, grund: 'endung' };
      return { r: r, pfad: pfad };
    });
    return Promise.all(kandidaten.map(function (k) {
      if (!k.pfad || !fs.stat) return null;
      return Promise.resolve().then(function () { return fs.stat(k.pfad); }).then(function (st) { if (st && typeof st.size === 'number') k.groesse = st.size; }, function () {});
    })).then(function () {
      kandidaten.forEach(function (k) {
        if (!k.pfad) return;
        if (k.groesse > NACHBAR_MAX) { k.grund = 'gross'; return; }
        if (k.groesse != null && summe + k.groesse > NACHBAR_SUMME) { k.grund = 'summe'; return; }
        if (k.groesse != null) summe += k.groesse;
      });
      kandidaten.forEach(function (k) { if (k.grund) S.fehlend.push(k.r); });
      return Promise.all(kandidaten.filter(function (k) { return !k.grund; }).map(function (k) { return lies(k.r, k.pfad, k.groesse != null); }));
    }).then(function () {
      if (!stellen.length) return S.a;
      stellen.sort(function (x, y) { return y.s - x.s; });
      var t = S.src;
      stellen.forEach(function (x) { t = t.slice(0, x.s) + x.neu + t.slice(x.e); });
      return Q().analysiere(t);
    });
    function lies(r, pfad, gezaehlt) {
      var gelesen;
      try { gelesen = Promise.resolve(fs.readFile(pfad)); } catch (e) { gelesen = Promise.reject(e); }
      return gelesen.then(function (roh) {
        var b = roh instanceof Uint8Array ? roh : new Uint8Array(roh.buffer || roh);
        if (!gezaehlt) {   // ohne stat: Grösse erst nach dem Lesen bekannt
          if (b.length > NACHBAR_MAX || summe + b.length > NACHBAR_SUMME) { S.fehlend.push(r); return; }
          summe += b.length;
        }
        var ao = S.a.el[r.q - 1].sourceCodeLocation.startTag.attrs[r.name];
        if (ao) stellen.push({ s: ao.startOffset, e: ao.endOffset, neu: r.name + '="data:' + mime(r.wert) + ';base64,' + base64(b) + '"' });
      }, function () { S.fehlend.push(r); });
    }
  }
  function ladeAnsicht(qNachher) {
    if (!S) return Promise.resolve();
    var meinS = S;
    S.wahlNachLaden = qNachher || 0;
    return beendeBearbeiten().then(ansichtsQuelle).then(function (aAnsicht) {
      if (S !== meinS) return;
      if (S.kanal) S.kanal.trenne();
      S.bearbeitet = false;
      var nonce = Br().nonce(), html = Br().einsetzen(Q().stempel(aAnsicht, S.praefix), { nonce: nonce, praefix: S.praefix, rolle: S.rolle, farbe: farbe() });
      var kanal = S.kanal = Br().verbinde(S.frame, { nonce: nonce, anzahl: function () { return S ? S.a.el.length : 0; }, auf: empfange,
        verloren: function (g) { verlorenBehandeln(meinS, kanal, g); },
        verworfen: function (g) { if (g === 'zu-viele' && S && !S.flutGemeldet) { S.flutGemeldet = true; ui.toast('Die Datei sendet sehr viele Botschaften; ein Teil wird nicht beachtet.', 'hinweis'); } } });
      S.frame.srcdoc = html;
      LW.melde('ho-fehlend', S.fehlend);
    }, function (e) { fehl('Die Ansicht liess sich nicht aufbauen', e); });
  }

  /* Verbindung zur Ansicht verloren (35c: Datei neu geladen/wegnavigiert oder Herzschlag unbeantwortet): Ansicht aus der Quelle neu laden.
     Höchstens 3 automatische Neuladungen je 60 s (sonst Endlosschleife bei einer Datei, die sich selbst neu lädt); danach nur ein Toast. */
  function verlorenBehandeln(meinS, kanal, grund) {
    if (S !== meinS || S.kanal !== kanal) return;   // späte Meldung einer alten Verbindung
    var jetzt = Date.now();
    S.neuLadungen = S.neuLadungen.filter(function (t) { return jetzt - t < 60000; });
    if (S.neuLadungen.length >= 3) { ui.toast('Die Verbindung zur Ansicht ist mehrfach abgebrochen. Schliesse die Datei und öffne sie neu.', 'fehler'); return; }
    S.neuLadungen.push(jetzt);
    if (grund === 'keine-antwort') ui.toast('Die Datei antwortet nicht (Skript blockiert?). Die Ansicht wird neu geladen.', 'hinweis');
    ladeAnsicht(S.wahl && S.wahl.q ? S.wahl.q : 0);
  }

  /* ---------- Botschaften aus dem Rahmen ---------- */
  var GRUND_TEXT = {
    kopie: 'Dieses Element ist eine Kopie, die das Skript der Datei erzeugt hat. Ändern lässt sich nur das Original (im Elementpfad wählen oder im Code).',
    skript: 'Dieser Text kommt vom Skript der Datei. Er lässt sich hier nicht ändern.',
    fehlt: 'Dieses Element gibt es in der Ansicht nicht mehr.', leer: 'Dieses Element hat keinen Text. Füge Text über das Code-Feld oder «Einfügen» hinzu.',
    rohtext: 'In diesem Element (Skript, Stil) lässt sich Text nicht direkt ändern. Nimm das Code-Feld.'
  };
  /* Gebündelte Textänderungen auf EINER Analyse: jede Änderung einzeln über ersetzeText (gleiche Prüfungen wie «text»), ihr Bereich liegt im eigenen
     Textknoten [s, e); die Bereiche werden von hinten nach vorn eingesetzt. Ein Fehler verwirft die ganze Botschaft (nichts halb übernehmen). */
  function texteAnwenden(a, q, liste) {
    if (!Array.isArray(liste)) return { fehler: 'ort' };
    var tk = Q().textknoten(a, q), stuecke = [], gesehen = {}, L = a.src.length;
    for (var k = 0; k < liste.length; k++) {
      var x = liste[k];
      if (!x || typeof x.i !== 'number' || Math.floor(x.i) !== x.i || gesehen[x.i]) return { fehler: 'ort' };   // kaputter oder doppelter Eintrag: nicht eindeutig
      var t = tk[x.i];
      if (!t || t.s == null) return { fehler: 'skript' };
      gesehen[x.i] = 1;
      var r = Q().ersetzeText(a, q, x.i, x.vorher, x.nachher);
      if (typeof r !== 'string') return r;
      if (r === a.src) continue;
      var ende = r.length - (L - t.e);   // ersetzeText ändert nur im Knoten: davor und danach gleich
      if (ende < t.s || r.slice(0, t.s) !== a.src.slice(0, t.s) || r.slice(ende) !== a.src.slice(t.e)) return { fehler: 'ort' };
      stuecke.push({ s: t.s, e: t.e, neu: r.slice(t.s, ende) });
    }
    stuecke.sort(function (u, v) { return u.s - v.s; });
    var teile = [], pos = 0;
    for (k = 0; k < stuecke.length; k++) {
      if (stuecke[k].s < pos) return { fehler: 'ort' };   // Stücke überlappen: nicht eindeutig
      teile.push(a.src.slice(pos, stuecke[k].s), stuecke[k].neu); pos = stuecke[k].e;
    }
    teile.push(a.src.slice(pos));
    return teile.join('');
  }
  /* Probe m9: wie texteAnwenden, aber jede Änderung nennt ihren Quellknoten über die Ordnungszahl g im ganzen Dokument (LW.hoQuelle.alleTexte) */
  function quelltexteAnwenden(a, liste) {
    if (!Array.isArray(liste)) return { fehler: 'ort' };
    var alle = Q().alleTexte(a), stuecke = [], L = a.src.length;
    for (var k = 0; k < liste.length; k++) {
      var x = liste[k], t = x && typeof x.g === 'number' ? alle[x.g] : null;
      if (!t || !t.q || t.i < 0 || t.s == null) return { fehler: 'skript' };
      var r = Q().ersetzeText(a, t.q, t.i, x.vorher, x.nachher);
      if (typeof r !== 'string') return r;
      if (r === a.src) continue;
      var ende = r.length - (L - t.e);
      if (ende < t.s || r.slice(0, t.s) !== a.src.slice(0, t.s) || r.slice(ende) !== a.src.slice(t.e)) return { fehler: 'ort' };
      stuecke.push({ s: t.s, e: t.e, neu: r.slice(t.s, ende) });
    }
    stuecke.sort(function (u, v) { return u.s - v.s; });
    var teile = [], pos = 0;
    for (k = 0; k < stuecke.length; k++) {
      if (stuecke[k].s < pos) return { fehler: 'ort' };
      teile.push(a.src.slice(pos, stuecke[k].s), stuecke[k].neu); pos = stuecke[k].e;
    }
    teile.push(a.src.slice(pos));
    return teile.join('');
  }
  /* ---------- Art b: Text, den das Skript der Datei erzeugt (Zuordnung in 35q, Meldungen aus 35c) ---------- */
  /* Ergänzt die Botschaft «bearbeite» um die Zuordnung der erzeugten Knoten. Nicht zuordenbare Knoten (art x) tragen ihre Meldung; die Brücke lehnt nur ab, wenn sie sie braucht. */
  function erzeugtVorbereiten(m, erz, ek, hinweis) {
    if (!Array.isArray(erz) || !erz.length || !LW.hoErzeugt) return true;
    var kl = LW.hoErzeugt.klassifiziere(S.a, erz, hinweis), alle = null;
    m.ek = ek;
    m.erzeugt = kl.map(function (c, k) {
      var o = { art: c.art, wert: erz[k] };
      if (c.art === 'x') o.satz = c.satz;
      if (c.art === 'k') {
        alle = alle || Q().alleTexte(S.a); o.g = c.g; o.off = c.off;
        m.quellen = (m.quellen || []).filter(function (x) { return x.g !== c.g; }).concat([{ g: c.g, wert: alle[c.g].wert }]);
      } else if (c.art === 'l') { o.segs = c.segs; o.html = !!c.html; }
      else if (c.art === 'v') { S.vKl = S.vKl || Object.create(null); S.vKl[erz[k]] = c; }   // mac-modell-skript: Orte zum Probieren (vVersuch)
      return o;
    });
    return { kl: kl };   // nacht-timer: die Zuordnung auch für den Dialog (Zahlen aus den Daten)
  }
  /* «skriptliteral»: geänderte Zeichenketten im Skript (lit = Nummer in LW.hoErzeugt.literale), von hinten nach vorn als Teilstücke auf die Quelle */
  function literaleAnwenden(a, liste) {
    if (!Array.isArray(liste) || !LW.hoErzeugt) return { fehler: 'ort' };
    var lauf = a.src;
    for (var k = liste.length - 1; k >= 0; k--) {
      var r = LW.hoErzeugt.setzeLiteral(a, liste[k].lit, liste[k].vorher, liste[k].nachher);
      if (typeof r !== 'string') return r;
      var p = Q().patch(a.src, r), w = Q().wendePatch(lauf, p, false);
      if (typeof w !== 'string') return w;
      lauf = w;
    }
    return lauf;
  }
  /* Nach einer Bearbeitung mit erzeugtem Text: Ansicht aus der Quelle neu laden und prüfen, ob die neuen Wortlaute dort stehen; sonst Rückgängig */
  function erzeugtPruefen(pr) {
    var meinS = S;
    if (!S || !S.kanal || S.verlauf[S.verlauf.length - 1] !== pr.eintrag) return Promise.resolve();   // der Verlauf hat sich inzwischen geändert: nicht mehr prüfen
    var bereit = erwarte('bereit', 20000);
    ladeAnsicht(pr.q);
    return bereit.then(function (b) {
      if (S !== meinS || !b) return null;
      S.kanal.sende({ art: 'dumpe', texte: pr.texte });
      return erwarte('dump', 5000);
    }).then(function (d) {
      if (S !== meinS || !d || S.verlauf[S.verlauf.length - 1] !== pr.eintrag) return;
      if (d.da.every(Boolean)) { ui.toast('Geändert: Das Skript der Datei erzeugt den neuen Text.' + (pr.hinweis ? ' ' + pr.hinweis : ''), pr.hinweis ? 'hinweis' : 'ok'); return; }   // nacht-timer: Hinweis zu Werten aus den Daten
      ui.toast('Die Änderung ergibt nach dem Neuladen nicht den neuen Text (die Zuordnung zur Quelle war nicht richtig). Sie wird zurückgenommen.', 'hinweis');
      O.rueckgaengig();
    });
  }
  /* ---------- mac-modell-skript: Text mit mehreren möglichen Quellen («v» aus 35q) ----------
     Die Brücke meldet je bearbeitetem Knoten alt (wert0), neu (nachher) und den Ort (Weg der Elementnummern). Nach «fertig» setzt das Werkzeug die Änderung der Reihe
     nach an jedem möglichen Ort ein (Zeichenkette im Skript, Attributwert, Textknoten im Körper; bei zusammengesetztem Text im Stück, in dem die Änderung liegt),
     lädt die Ansicht neu und fragt, ob genau am bearbeiteten Ort jetzt der neue Text steht. Der erste Ort, bei dem das stimmt, bleibt (ein Schritt im Verlauf).
     Ein Ort, bei dem es nicht stimmt, wird still verworfen (kein Schritt bleibt, auch kein «Wiederholen»). Stimmt keiner: Meldung, nichts geändert.
     Nie wird geraten: was bleibt, ist am bearbeiteten Ort nach dem Neuladen gemessen. */
  function vDiff(a, b) {
    var v = 0, h = 0, m = Math.min(a.length, b.length);
    while (v < m && a.charCodeAt(v) === b.charCodeAt(v)) v++;
    while (h < m - v && a.charCodeAt(a.length - 1 - h) === b.charCodeAt(b.length - 1 - h)) h++;
    return { a0: v, a1: a.length - h, ins: b.slice(v, b.length - h) };
  }
  function vKandidaten(kl, T, d) {
    var aus = [], gesehen = Object.create(null);
    (kl.zerlegungen || []).forEach(function (z) {
      (z.stuecke || []).forEach(function (st) {
        if (!(st.s <= d.a0 && d.a1 <= st.e)) return;
        (st.orte || []).forEach(function (o) {
          var key = JSON.stringify(o) + '|' + st.s + '|' + st.e;
          if (gesehen[key]) return; gesehen[key] = 1;
          aus.push({ ort: o, st: st });
        });
      });
    });
    return aus;
  }
  function vSetze(c, T, d) {   // neue Quelle mit der Änderung am Ort c, oder null
    var E = LW.hoErzeugt, alt = T.slice(c.st.s, c.st.e), r0 = d.a0 - c.st.s, neu = alt.slice(0, r0) + d.ins + alt.slice(r0 + (d.a1 - d.a0)), o = c.ort, w, r;
    if (o.typ === 'l') {
      var l = E.literale(S.a)[o.lit]; if (!l || l.wert.substr(o.off, alt.length) !== alt) return null;
      r = E.setzeLiteral(S.a, o.lit, l.wert, l.wert.slice(0, o.off) + neu + l.wert.slice(o.off + alt.length));
    } else if (o.typ === 'a') {
      var n = S.a.el[o.q - 1]; w = n ? attr(n, o.name) : null; if (typeof w !== 'string' || w.substr(o.off, alt.length) !== alt) return null;
      r = Q().setzeAttribut(S.a, o.q, o.name, w.slice(0, o.off) + neu + w.slice(o.off + alt.length));
    } else if (o.typ === 'k') {
      var t = Q().alleTexte(S.a)[o.g]; if (!t || t.wert.substr(o.off, alt.length) !== alt) return null;
      r = Q().ersetzeText(S.a, t.q, t.i, t.wert, t.wert.slice(0, o.off) + neu + t.wert.slice(o.off + alt.length));
    }
    return typeof r === 'string' && r !== S.src ? r : null;
  }
  function vVerwerfen(e) {   // einen eigenen Versuch still zurücknehmen (kein Toast, kein «Wiederholen»)
    if (S.verlauf[S.verlauf.length - 1] !== e) return false;
    var src = S.src, l = e.patches.slice().reverse();
    for (var i = 0; i < l.length; i++) { var r = Q().wendePatch(src, l[i], true); if (typeof r !== 'string') return false; src = r; }
    S.verlauf.pop(); S.anhang = null;
    neueQuelle(src); merkeAbdruck(); abgleich();
    return true;
  }
  function vPruefe(q, wert, ort) {
    var meinS = S, bereit = erwarte('bereit', 20000);
    ladeAnsicht(q);
    return bereit.then(function (b) {
      if (S !== meinS || !b) return null;
      S.kanal.sende({ art: 'dumpe', texte: [wert], orte: [ort] });
      return erwarte('dump', 5000);
    }).then(function (dm) { return !!(dm && dm.da && dm.da[0]); });
  }
  function vEins(it) {
    var meinS = S, kl = S.vKl && S.vKl[it.wert0];
    if (!kl) { ui.toast('Diese Änderung liess sich keiner Stelle der Datei zuordnen. Es wurde nichts geändert.', 'hinweis'); return ladeAnsicht(it.q); }
    var d = vDiff(it.wert0, it.nachher), liste = vKandidaten(kl, it.wert0, d), k = 0, n = 0;
    function weiter() {
      if (S !== meinS) return null;
      while (k < liste.length) {
        var c = liste[k++], src = vSetze(c, it.wert0, d);
        if (!src) continue;
        n++;
        O.aendere('Text ändern', src, { ansicht: { was: 'text', q: it.q } });
        var e = S.verlauf[S.verlauf.length - 1];
        return vPruefe(it.q, it.nachher, it.ort).then(function (ok) {
          if (S !== meinS) return null;
          if (ok) { ui.toast('Geändert: Das Skript der Datei erzeugt den neuen Text.', 'ok'); return null; }
          if (!vVerwerfen(e)) { ui.toast('Die Änderung ergibt nach dem Neuladen nicht den neuen Text. Bitte «Rückgängig».', 'hinweis'); return null; }
          return weiter();
        });
      }
      ui.toast(n ? 'Dieser Text steht an ' + (n === 2 ? 'zwei' : n) + ' möglichen Stellen der Datei. Keine davon ergibt nach dem Neuladen den neuen Text an dieser Stelle. Es wurde nichts geändert; nimm das Code-Feld.'
        : 'Diese Änderung lässt sich keiner Stelle der Datei zuordnen (sie reicht über Teile, die das Skript zusammensetzt). Es wurde nichts geändert; ändere die Teile einzeln.', 'hinweis');
      return ladeAnsicht(it.q);
    }
    return Promise.resolve().then(weiter);
  }
  function vLauf(liste, pr) {
    var meinS = S;
    S.vLaeuft = true;
    var p = pr ? erzeugtPruefen(pr) : Promise.resolve();
    liste.forEach(function (it) { p = p.then(function () { if (S === meinS) return vEins(it); }); });
    return p.then(function () { if (meinS) meinS.vLaeuft = false; }, function () { if (meinS) meinS.vLaeuft = false; });
  }
  /* nacht-artb: Text in einer SVG-Grafik, den das Skript der Datei erzeugt (z. B. Beschriftung eines Rings). SVG-Elemente sind nicht contenteditable: das Werkzeug fragt nach dem
     neuen Text und schreibt ihn in die Zeichenkette des Skripts (gleiche Zuordnung und gleiche Regeln wie beim Schreiben im Text: die Änderung muss ganz in einem Stück der
     Zeichenkette liegen). Danach prüft erzeugtPruefen wie bei jedem Art-b-Text, ob die Ansicht den neuen Text zeigt (sonst Rückgängig). */
  function zeileVon(a, lit) { var l = LW.hoErzeugt.literale(a)[lit]; return l ? a.src.slice(0, l.s).split('\n').length : 0; }
  /* nacht-timer: Eingabe im Dialog. kl = Zuordnung (art l, segs); Änderungen müssen ganz in einem Stück liegen (Zeichenkette im Skript oder Zahl in den Daten, dann mit Format fmt). */
  function zeilenListe(a, liste) { var z = []; liste.forEach(function (x) { var n = zeileVon(a, x.lit); if (n && z.indexOf(n) < 0) z.push(n); }); return z.length ? (z.length === 1 ? 'Zeile ' : 'Zeilen ') + z.join(', ') : ''; }
  /* nacht-ls107b: gleicher Wortlaut an mehreren Stellen: nie raten. Der Dialog nennt jede Fundstelle mit ihrer Zeile und lässt wählen: «nur diese» oder «alle» (wie «Ersetzen» in Word).
     -> Promise von null (abgebrochen), { i } (nur diese) oder { alle: true } */
  function stellenWahl(kl, T) {
    return new Promise(function (ok) {
      var entschieden = false, st = kl.stellen || [], el = ui.el, zeig = st.slice(0, 8);
      var liste = el('ul', { class: 'lw-liste' }, zeig.map(function (x, i) { return el('li', { text: 'Zeile ' + x.zeile + (x.vermutet ? ' (vermutet: passt zum Umfeld der Stelle in der Ansicht)' : '') + (x.auszug ? ': ' + x.auszug : '') }); }));
      var knoepfe = [{ text: 'Abbrechen', art: 'ghost' }];
      zeig.forEach(function (x, i) { knoepfe.push({ text: 'Nur Zeile ' + x.zeile, art: 'ghost', aktion: function () { entschieden = true; ok({ i: i }); } }); });
      knoepfe.push({ text: 'Alle ' + st.length + ' Stellen', art: 'haupt', aktion: function () { entschieden = true; ok({ alle: true }); } });
      ui.dialog({ titel: 'Welche Stelle ändern?', breite: 520, inhalt: el('div', { class: 'lw-feldgruppe' }, [el('p', { text: 'Dieser Text steht an ' + st.length + ' Stellen der Datei. Das Werkzeug kann nicht sagen, welche gemeint ist, und rät nicht.' }), liste, el('p', { class: 'lw-text-leise', text: 'Wähle «Nur Zeile …» für eine Stelle oder «Alle Stellen» für alle (wie «Ersetzen» in Word). Rückgängig macht es wieder.' })]), knoepfe: knoepfe, beimSchliessen: function () { if (!entschieden) ok(null); } });
    });
  }
  function erzDialog(q, T, kl, o) {
    var E = LW.hoErzeugt, sS = S, a0 = S.a, fm = null;
    kl.segs.forEach(function (sg) { if (sg.fmt && E.fmt[sg.fmt]) fm = E.fmt[sg.fmt]; });
    var label = o.label || (fm ? 'Neuer Wert. ' + fm.hilfe + ' Er steht in den Daten der Datei.' : 'Text');
    ui.eingabe(o.titel, label, T, 'Übernehmen').then(function (v) {
      if (S !== sS || v == null) return;
      v = String(v).replace(/[\r\n]+/g, ' ');
      if (v === T) return;
      if (v === '') { ui.toast('Der Text darf nicht leer sein.', 'hinweis'); return; }
      var vv = 0, h = 0, mm = Math.min(T.length, v.length);
      while (vv < mm && T.charCodeAt(vv) === v.charCodeAt(vv)) vv++;
      while (h < mm - vv && T.charCodeAt(T.length - 1 - h) === v.charCodeAt(v.length - 1 - h)) h++;
      var d0 = vv, d1 = T.length - h, ins = v.slice(vv, v.length - h);
      var c = kl.segs.filter(function (sg) { return sg.s <= d0 && d1 <= sg.e; });
      if (c.length > 1) { var cd = c.filter(function (sg) { return sg.daten; }); if (cd.length === 1) c = cd; }   // an der Grenze zwischen festem Stück und Wert aus den Daten gehört die Änderung dem Wert
      var fertig = function (sg, gruppe) {   // nacht-ls107b: gruppe = die Stücke aller gewählten Fundstellen («alle»), sonst nur sg
      var lv = sg.wert, neuW, h1 = E.hinweisLit(a0, sg.lit), z1 = sg.vorlage ? zeileVon(a0, sg.lit) : 0;
      if (sg.fmt) {
        var rd = E.lesen(sg.fmt, v.slice(sg.s, sg.e + (v.length - T.length)));
        if (rd.fehler) { ui.toast(rd.fehler, 'hinweis'); return; }
        neuW = rd.token;
        if (neuW === lv) { ui.toast('Der Wert in den Daten bleibt gleich.', 'hinweis'); return; }
      } else { var oo = sg.off + (d0 - sg.s); neuW = lv.slice(0, oo) + ins + lv.slice(oo + (d1 - d0)); }
      var liste = [], gesehen = Object.create(null);
      (gruppe || [sg]).forEach(function (g) {
        if (gesehen[g.lit]) return; gesehen[g.lit] = 1;
        var nw = neuW;
        if (!sg.fmt && g !== sg) { var o2 = g.off + (d0 - g.s); nw = g.wert.slice(0, o2) + ins + g.wert.slice(o2 + (d1 - d0)); }
        liste.push({ lit: g.lit, vorher: g.wert, nachher: nw });
      });
      var rs = literaleAnwenden(S.a, liste);
      if (typeof rs !== 'string') { ui.toast(rs && rs.fehler === 'skript' ? 'Dieser Text kommt vom Skript der Datei. Die Änderung wird nicht gespeichert.' : rs && rs.fehler === 'erz' && rs.satz ? rs.satz : O.fehlerText(rs), 'hinweis'); return; }
      if (rs === S.src) return;
      var hint = h1 || (z1 ? 'Dieses Stück steht in der Vorlage im Skript (Zeile ' + z1 + '); nur diese Vorlage ändert sich.' : '');
      if (liste.length > 1) hint = 'Geändert an ' + liste.length + ' Stellen' + (zeilenListe(a0, liste) ? ' (' + zeilenListe(a0, liste) + ')' : '') + '. ' + hint;
      O.aendere(o.undo || 'Text ändern', rs, { ansicht: { was: 'text', q: q } });
      if (sg.fmt) { ui.toast('Geändert. ' + (hint || 'Der Wert steht in den Daten der Datei.'), 'hinweis'); return; }
      var pr = { texte: [v], q: q, eintrag: S.anhang, hinweis: hint };
      setTimeout(function () { erzeugtPruefen(pr); }, 0);
      };
      if (kl.alle && c.length === 1) { fertig(c[0], kl.alle.map(function (ss) { return ss.filter(function (x) { return x.s <= d0 && d1 <= x.e; })[0]; }).filter(Boolean)); return; }
      if (c.length === 0 && Array.isArray(kl.unklar)) {   // nacht-ls107b: der Teil kommt aus gleichen Werten in den Daten: wählen lassen, nie raten
        var un = kl.unklar.filter(function (u) { return u.s <= d0 && d1 <= u.e; })[0];
        if (un) { stellenWahl(un, T).then(function (w) { if (!w || S !== sS) return; fertig(w.alle ? un.stellen[0].segs[0] : un.stellen[w.i].segs[0], w.alle ? un.stellen.map(function (st) { return st.segs[0]; }) : null); }); return; }
      }
      if (c.length !== 1) { ui.toast(kl.vorlage ? 'Dieser Text ist aus mehreren Teilen zusammengesetzt. Ändere einen Teil nach dem anderen; Teile, die das Skript berechnet (z. B. eine Nummer), lassen sich hier nicht ändern.' : 'Dieser Teil des Textes wird vom Skript berechnet (er steht in keiner Zeichenkette des Skripts). Er lässt sich hier nicht ändern.', 'hinweis'); return; }
      fertig(c[0], null);
    });
  }
  O.stellenWahl = stellenWahl;   // nacht-ls107b: auch für die Befehle des Bands (Sonderzeichen, Zeichenvorlage, Sprache, Format …)
  function mehrfachWaehlen(q, T, kl, o) {
    var sS = S;
    stellenWahl(kl, T).then(function (w) {
      if (!w || S !== sS) return;
      var st = kl.stellen, wahl = w.alle ? st : [st[w.i]], dlg = st.some(function (x) { return x.dialog; });
      erzDialog(q, T, { art: 'l', segs: wahl[0].segs, alle: w.alle ? st.map(function (x) { return x.segs; }) : null, html: false, dialog: dlg, daten: dlg }, o);
    });
  }
  O.svgBearbeite = function (m) {
    var E = LW.hoErzeugt, T = Array.isArray(m.erz) ? m.erz[m.ek] : null;
    if (!S || !E || typeof T !== 'string') return;
    var kl = E.klassifiziere(S.a, [T], { eltern: m.eltern, ziel: m.ziel, nachbarn: m.nachbarn && m.nachbarn[m.ek] ? [m.nachbarn[m.ek]] : undefined, umfeld: m.umfeld })[0];
    if (kl.art === 'x' && kl.grund === 'mehrfach' && kl.stellen && kl.stellen.length > 1) { mehrfachWaehlen(m.q, T, kl, m.tip ? { titel: 'Tooltip bearbeiten', label: 'Tooltip (erscheint, wenn man mit der Maus über der Grafik verweilt)', undo: 'Tooltip ändern' } : { titel: 'Text in der Grafik ändern', label: 'Text' }); return; }
    if (kl.art === 'x') { ui.toast(kl.satz, 'hinweis'); return; }
    if (kl.art !== 'l') { ui.toast(kl.art === 'k' ? 'Dieser Text in der Grafik ist eine Kopie von Text im Körper der Datei. Ändere ihn dort.' : 'Dieser Text in der Grafik lässt sich hier nicht ändern.', 'hinweis'); return; }
    erzDialog(m.q, T, kl, m.tip ? { titel: 'Tooltip bearbeiten', label: 'Tooltip (erscheint, wenn man mit der Maus über der Grafik verweilt)', undo: 'Tooltip ändern' } : { titel: 'Text in der Grafik ändern', label: 'Text' });
  };
  function empfange(m) {
    if (!S) return;
    switch (m.art) {
      case 'bereit':
        S.seitenImDom = m.seiten;
        S.inhaltBreite = m.breite || 0;   // mac-cknoepfe: für «Einpassen» (35o)
        if (S.bauart === 'D' && m.seiten > 0) S.bauart = 'B';
        if (S.wahlNachLaden) { var q0 = S.wahlNachLaden; S.wahlNachLaden = 0; S.kanal.sende({ art: 'markiere', q: q0 }); }
        else if (S.wahl) { S.wahl = null; LW.melde('ho-wahl', null); }
        zeigeBauart();
        LW.melde('ho-bereit', m);
        if (S.umbruchNachBereit && !umbrichtGerade && !S.umbruchPlan) { var sPlan = S; S.umbruchPlan = true; setTimeout(function () { if (S !== sPlan) return; S.umbruchPlan = false; S.umbruchNachBereit = false; O.umbrechen(true); }, 0); }   // nacht-par-h: Flag erst im Lauf löschen, sonst Lücke bis zum ersten Umbruchlauf (O.ruhig)
        break;
      case 'wahl':
        if (m.von && !m.q) break;   // vom Werkzeug gewählt, aber ohne Gegenstück in der Ansicht (z. B. <head>): die Wahl aus der Quelle bleibt
        S.wahl = m.q ? m : null;
        if (m.q && !m.von && S.bearbeitet) S.bearbeitet = false;
        LW.melde('ho-wahl', S.wahl);
        break;
      case 'wunsch': if (m.svg && Array.isArray(m.erz)) O.svgBearbeite(m); else O.bearbeite(m.q, m.gs, m.erz, m.ek, { eltern: m.eltern, elternN: m.elternN, ziel: m.ziel, nachbarn: m.nachbarn, umfeld: m.umfeld }); break;   // nacht-artb: umfeld, SVG-Text
      case 'inventarListe': case 'fnOrdnungListe': break;   // nacht-artb: Antwort auf O.artbInventar (erfuelle unten)
      case 'bearbeitet': S.bearbeitet = true; S.anhang = null; S.bearbQ = m.q; break;
      case 'abgelehnt': S.bearbeitet = false; ui.toast(m.grund === 'erz' && m.satz ? m.satz : GRUND_TEXT[m.grund] || 'Das lässt sich hier nicht ändern.', 'hinweis'); break;
      case 'text': {
        if (!S.bearbeitet || m.q !== S.bearbQ) break;   // nur während einer Bearbeitung, die das Werkzeug selbst begonnen hat
        var r = Q().ersetzeText(S.a, m.q, m.i, m.vorher, m.nachher);
        if (typeof r !== 'string') {
          ui.toast(r && r.fehler === 'skript' ? 'Dieser Text kommt vom Skript der Datei. Die Änderung wird nicht gespeichert.' : O.fehlerText(r), 'hinweis');
          S.kanal.sende({ art: 'beende' }); ladeAnsicht(m.q);
          break;
        }
        O.aendere('Text ändern', r, { ansicht: { was: 'text', q: m.q }, anhaengen: true });
        break;
      }
      case 'texte': {   // Prüfliste Nr. 7: eine Botschaft je Bearbeitung (35c bündelt) → eine Quelländerung, ein Rückgängig-Schritt
        if (!S.bearbeitet || m.q !== S.bearbQ) break;
        var rt = texteAnwenden(S.a, m.q, m.liste);
        if (typeof rt !== 'string') {
          ui.toast(rt && rt.fehler === 'skript' ? 'Dieser Text kommt vom Skript der Datei. Die Änderung wird nicht gespeichert.' : O.fehlerText(rt), 'hinweis');
          S.kanal.sende({ art: 'beende' }); ladeAnsicht(m.q);
          break;
        }
        if (rt !== S.src) O.aendere('Text ändern', rt, { ansicht: { was: 'text', q: m.q }, anhaengen: true });
        break;
      }
      case 'quelltexte': {   // Probe m9: Änderung je Quellknoten g (Herkunft aus der Brücke), ein Schritt
        if (!S.bearbeitet || m.q !== S.bearbQ) break;
        var rg = quelltexteAnwenden(S.a, m.liste);
        if (typeof rg !== 'string') {
          ui.toast(rg && rg.fehler === 'skript' ? 'Dieser Text kommt vom Skript der Datei. Die Änderung wird nicht gespeichert.' : O.fehlerText(rg), 'hinweis');
          S.kanal.sende({ art: 'beende' }); ladeAnsicht(m.q);
          break;
        }
        if (rg !== S.src) O.aendere('Text ändern', rg, { ansicht: { was: 'text', q: m.q }, anhaengen: true });
        break;
      }
      case 'skriptliteral': {   // Art b: Zeichenketten im Skript ändern, ein Schritt
        if (!S.bearbeitet || m.q !== S.bearbQ) break;
        var rs = literaleAnwenden(S.a, m.liste);
        if (typeof rs !== 'string') {
          ui.toast(rs && rs.fehler === 'skript' ? 'Dieser Text kommt vom Skript der Datei. Die Änderung wird nicht gespeichert.' : O.fehlerText(rs), 'hinweis');
          S.kanal.sende({ art: 'beende' }); ladeAnsicht(m.q);
          break;
        }
        if (LW.hoErzeugt && LW.hoErzeugt.hinweisLit) { var hh = []; m.liste.forEach(function (x) { var t = LW.hoErzeugt.hinweisLit(S.a, x.lit); if (t && hh.indexOf(t) < 0) hh.push(t); }); if (hh.length) S.erzHinweis = ((S.erzHinweis ? S.erzHinweis + ' ' : '') + hh.join(' ')).slice(0, 900); }   // nacht-timer
        if (rs !== S.src) O.aendere('Text ändern', rs, { ansicht: { was: 'text', q: m.q }, anhaengen: true });
        break;
      }
      case 'erztext': if (S.bearbeitet && m.q === S.bearbQ) { S.vOffen = S.vOffen || Object.create(null); S.vOffen[m.ort.join('/') + '\n' + m.wert0] = { wert0: m.wert0, nachher: m.nachher, ort: m.ort, q: m.q }; } break;   // mac-modell-skript
      case 'erwartet': if (S.bearbeitet && m.q === S.bearbQ) S.erwartet = (S.erwartet || []).concat(m.texte); break;   // Art b: neue Wortlaute, nach «fertig» geprüft
      case 'aufbau': S.bearbeitet = false; ui.toast(m.satz || FEHLER_TEXT.aufbau, 'hinweis'); ladeAnsicht(m.q); break;
      case 'ruhe': if (S.bauart === 'A') O.umbrechen(true); break;
      case 'fertig': S.bearbeitet = false; if (S.vOffen) {   // mac-modell-skript: erst prüfen (bisheriger Weg), dann die Orte probieren
          var vl = Object.keys(S.vOffen).map(function (k) { return S.vOffen[k]; }).filter(function (x) { return x.nachher !== x.wert0; }), prv = S.erwartet && S.erwartet.length ? { texte: S.erwartet, q: S.bearbQ, eintrag: S.anhang, hinweis: S.erzHinweis || '' } : null;
          S.vOffen = null; S.erwartet = null; S.erzHinweis = null;
          if (vl.length || prv) { S.vLaeuft = true; setTimeout(function () { vLauf(vl, prv); }, 0); }
        }
        else if (S.erwartet && S.erwartet.length) { var pr = { texte: S.erwartet, q: S.bearbQ, eintrag: S.anhang, hinweis: S.erzHinweis || '' }; S.erwartet = null; S.erzHinweis = null; setTimeout(function () { erzeugtPruefen(pr); }, 0); }
        else if (m.neuladen) { var qn = S.bearbQ, sn = S; setTimeout(function () { if (S === sn) ladeAnsicht(qn); }, 0); }   // nacht-artb: Kopien des geänderten Textes neu bilden lassen
        if ((S.bauart === 'A' && S.anhang) || S.bauart === 'A-L' || S.bauart === 'C') O.umbrechen(true); LW.melde('ho-fertig', m); break;   // nacht-par-b: ho-fertig (Textfluss); zusammengeführt mit nacht-artb
      case 'taste': taste(m); break;
      case 'drucke': hinweis('drucke', 'Die Datei möchte drucken. In der Ansicht geht das nicht: Lade das HTML herunter und drucke es im Browser.'); break;
      case 'link': hinweis('link', 'Links öffnen sich in der Ansicht nicht: ' + m.href); break;
      case 'rolle': S.rolle = m.y; break;
      case 'gewendet': {
        var qn = S.wendeOffen[m.nr]; delete S.wendeOffen[m.nr];
        if (!m.ok) ladeAnsicht(qn);
        else if (qn) S.kanal.sende({ art: 'markiere', q: qn });
        break;
      }
      case 'treffer': LW.melde('ho-treffer', m); break;
      case 'auswahl': LW.melde('ho-auswahl', m); break;   // nacht-band (B1): Textauswahl im Rahmen (35o)
      case 'absatz': LW.melde('ho-absatz', m); break;   // nacht-par-f: Enter beim Bearbeiten (35o teilt den Absatz)
      case 'gezogen': LW.melde('ho-gezogen', m); break;   // nacht-band: freies Verschieben (35o schreibt die Quelle)
      case 'gross': LW.melde('ho-gross', m); break;   // nacht-band: Alt+Pfeil
      case 'kontext': LW.melde('ho-kontext', m); break;   // nacht-band: Rechtsklick
      case 'anzeige': LW.melde('ho-anzeige', m); break;   // nacht-band-g: Anzeige über dem Original (35p-g)
      case 'ablage': LW.melde('ho-ablage', m); break;   // nacht-par-i: Datei in den Rahmen gezogen
      default: if (/^(pb|sf|vgl)-/.test(m.art)) LW.melde('ho-' + m.art, m);   // nacht-par-b: Botschaften der Erweiterung 35p-b (von 35c geprüft); sf-: Skriptfehler (35p-j, nacht-cknoepfe2)
    }
    erfuelle(m);
  }
  /* Meldungen, die eine Datei in einer Schleife auslösen kann (print(), Links): je Art höchstens eine alle 5 s */
  var hinweisZeit = {};
  function hinweis(art, text) {
    var jetzt = Date.now();
    if (hinweisZeit[art] && jetzt - hinweisZeit[art] < 5000) return;
    hinweisZeit[art] = jetzt; ui.toast(text, 'hinweis');
  }
  function taste(m) {
    if (m.taste === 'z' && !m.shift) O.rueckgaengig();
    else if (m.taste === 'y' || (m.taste === 'z' && m.shift)) O.wiederholen();
    else if (m.taste === 's') ui.frage('Speichern?', 'Die Ansicht hat «Speichern» gemeldet. Soll das Werkzeug jetzt speichern?', 'Speichern').then(function (ja) { if (ja) O.speichern(); });
    else if (m.taste === 'p') hinweis('drucke', 'Drucken geht in der Ansicht nicht. Lade das HTML herunter und drucke es im Browser.');
    else if (m.taste === 'kz') LW.melde('ho-kz', { kz: m.kz });   // nacht-par-i: übrige Kürzel aus der Ansicht
    else if (/^([biuk]|f6)$/.test(m.taste) && LW.hoBand && LW.hoBand.taste) LW.hoBand.taste(m.taste, m.shift);   // nacht-band: ⌘B/I/U/K aus der Ansicht ans Band (35o)
  }
  /* nacht-band: aktuelle Textauswahl im Rahmen erfragen (35c antwortet mit «auswahl», nach einem offenen Text-Schritt) -> Promise<auswahl|null> */
  O.holeAuswahl = function () {
    if (!S || !S.kanal || !S.kanal.verbunden()) return Promise.resolve(null);
    var p = erwarte('auswahl', 1500);
    S.kanal.sende({ art: 'frageauswahl' });
    return p;
  };
  O.verlaufListe = function () { return S ? { rueck: S.verlauf.map(function (e) { return e.titel; }), vor: S.vor.map(function (e) { return e.titel; }).reverse() } : null; };   // nacht-band (Verlauf-Bereich)
  O.springe = function (n) { return beendeBearbeiten().then(function () { for (var i = 0; i < Math.abs(n); i++) wendeVerlauf(n < 0); }); };   // nacht-band: n < 0 = n Schritte zurück
  O.verlaufStand = function () { return S ? { rueck: S.verlauf.length, vor: S.vor.length, letzter: S.verlauf.length ? S.verlauf[S.verlauf.length - 1].titel : null } : null; };   // nacht-band (Tests, Band)

  /* ---------- Auswahl und Bearbeiten vom Werkzeug aus ---------- */
  O.waehle = function (q, rollen) {
    if (!S) return;
    if (!(q >= 0 && q <= S.a.el.length)) return;
    if (q) meldeWahlNeu(q); else meldeWahlNeu(0);
    O.sende({ art: 'markiere', q: q, rollen: !!rollen });
  };
  /* nacht-artb: Bestand der Stellen mit Text vom Skript der Datei in der offenen Ansicht. Waisen: Stücke eines entfernten Quellknotens (S1);
     erz: Text ohne Quelle, hier mit LW.hoErzeugt zugeordnet (k Kopie, l Zeichenkette im Skript, x nicht änderbar mit Grund). */
  /* nacht-ls107b: Reihenfolge der Fussnoten-Verweise, wie die Ansicht sie zeigt (Position im Dokument wie in Word): { ids[], vor } oder null */
  O.fnOrdnung = function () {
    if (!S || !S.kanal) return Promise.resolve(null);
    var w = erwarte('fnOrdnungListe', 4000);
    S.kanal.sende({ art: 'fnordnung' });
    return w;
  };
  O.artbInventar = function () {
    if (!S || !S.kanal) return Promise.resolve(null);
    var w = erwarte('inventarListe', 15000);
    S.kanal.sende({ art: 'inventar' });
    return w.then(function (m) {
      if (!m || !S) return null;
      var E = LW.hoErzeugt;
      m.erz.forEach(function (x) { var c = E ? E.klassifiziere(S.a, [x.wert], { eltern: x.eltern, ziel: x.ziel })[0] : { art: 'x', grund: 'fehlt' }; x.art = c.art; x.grund = c.grund || null; });
      return m;
    });
  };
  O.bearbeite = function (q, gs, erz, ek, hinweis) {   // hinweis (nacht-artb): { eltern, ziel } für die Zuordnung in 35q
    if (!S || !(q >= 1 && q <= S.a.el.length)) return;
    var n = S.a.el[q - 1];
    if (/^(script|style|template|xmp|noscript|iframe|noembed|noframes|plaintext|textarea|title)$/.test(n.tagName)) { ui.toast(GRUND_TEXT.rohtext, 'hinweis'); return; }
    var m = { art: 'bearbeite', q: q, texte: Q().textknoten(S.a, q).map(function (t) { return t.wert; }) };
    if (Array.isArray(gs) && gs.length) {   // Probe m9: Werte der Quellknoten, die die Brücke im Element erfasst hat
      var alle = Q().alleTexte(S.a);
      m.quellen = gs.filter(function (g) { return alle[g] && alle[g].q && alle[g].s != null; }).map(function (g) { return { g: g, wert: alle[g].wert }; });   // nur Knoten, die sich in der Quelle ändern lassen
    }
    var ev = erzeugtVorbereiten(m, erz, ek, hinweis);
    if (!ev) return;
    if (ev !== true && ev.kl[ek] && ev.kl[ek].art === 'x' && ev.kl[ek].grund === 'mehrfach' && ev.kl[ek].stellen && ev.kl[ek].stellen.length > 1) { mehrfachWaehlen(q, erz[ek], ev.kl[ek], { titel: 'Text ändern' }); return; }   // nacht-ls107b: gleicher Wortlaut mehrfach: wählen lassen
    if (ev !== true && ev.kl[ek] && ev.kl[ek].art === 'l' && ev.kl[ek].dialog) { erzDialog(q, erz[ek], ev.kl[ek], { titel: 'Wert aus den Daten ändern' }); return; }   // nacht-timer: Zahl aus den Daten (Uhr): Eingabe statt Schreiben im Text (die Datei überschreibt die Anzeige laufend)
    O.sende(m);
  };

  /* nacht-par-i: «Text bearbeiten» vom Werkzeug aus: die Ansicht meldet die Herkunft (gs) der Quellknoten und startet wie beim Doppelklick */
  O.bearbeiteVon = function (q) {
    if (!S || !(q >= 1 && q <= S.a.el.length)) return;
    var n = S.a.el[q - 1];
    if (/^(script|style|template|xmp|noscript|iframe|noembed|noframes|plaintext|textarea|title)$/.test(n.tagName)) { ui.toast(GRUND_TEXT.rohtext, 'hinweis'); return; }
    O.sende({ art: 'wunschan', q: q });
  };

  /* ---------- Umbruch (D5, Bauart A) ---------- */
  var umbrichtGerade = false, NICHT_SEITE = /^(style|script|template|link|meta|noscript|base|title)$/;
  function fuer35g(m) {
    var ids = [];
    S.a.el.forEach(function (n) { var i = attr(n, 'id'); if (i) ids.push(i); });
    var ohneQ = false, unplausibel = false;
    var seiten = m.seiten.map(function (s) {
      /* Kinder ohne q: <style>/<script>/<template>/<link>/<meta> und alles Unsichtbare sind keine Seitenteile und blockieren nicht;
         ein sichtbares Kind ohne q hat das Skript der Datei erzeugt (ohneQ). 35g bekommt nur Kinder mit q. */
      var kl = s.kinder.filter(function (k) {
        if (k.q) return true;
        if (!(k.sichtbar === false || NICHT_SEITE.test(k.tag))) ohneQ = true;
        return false;
      });
      var rollen = U().rollen(kl), erste = null, letzterKopf = null, ersterSchluss = null;
      kl.forEach(function (k, i) {
        if (rollen[i] === 'fluss' && !erste) erste = k;
        if (rollen[i] === 'kopf') letzterKopf = k;
        if (rollen[i] === 'schluss' && !ersterSchluss) ersterSchluss = k;
      });
      /* Oberkante des Platzes: erster Fluss-Block; ohne Fluss die Unterkante des letzten Kopf-Blocks, sonst die Oberkante des ersten Schluss-Blocks, sonst die Seite */
      var ab = erste ? erste.top : letzterKopf ? (letzterKopf.unten || letzterKopf.top + letzterKopf.h) : ersterSchluss ? ersterSchluss.top : s.top;
      var o = { q: s.q, id: s.id, klassen: s.klassen, auto: s.auto, faden2: s.faden2, platz: s.faden2 ? s.faden2Top - ab : (typeof s.unten === 'number' ? s.unten - ab : 0),   // nacht/ablehnungen: ohne .faden2 bis zum Seitenende
       
        kinder: kl.map(function (k) { var o = { q: k.q, tag: k.tag, klassen: k.klassen, h: k.h, felder: k.felder }; if (k.teile) o.teile = k.teile; return o; }) };   // nacht/ablehnungen 35g:127: Teile durchreichen
      if (!s.faden2) { var ue = ueberSeite(s); if (ue) o.ueberlauf = ue; }
      if (!s.q) ohneQ = true;
      if (s.faden2 && !(o.platz > 0)) unplausibel = true;   // .faden2 liegt nicht unter dem Inhalt: kein Lernpfad-Aufbau, nicht umbrechen
      return o;
    });
    return { messung: { seiten: seiten, ids: ids, verteilt: !!S.doc.verteilt }, ohneQ: ohneQ, unplausibel: unplausibel };
  }
  O.fuer35g = function (m) { return S ? fuer35g(m) : null; };   // für Tests
  /* EINE Definition von «Überlauf» (Leitung 14:25): Ein sichtbares Kind der Seite im Fluss ragt über die Grenze – bei Seiten mit .faden2 über deren
     Oberkante (dort beginnt die Fusszeile; gleich wie 35g mit platz rechnet), sonst über das Seitenende. Nicht gezählt: absolut/fixed gesetzte Teile
     (Deko, Fusszeile: liegen bewusst über dem Rand, k.lage aus der Messung von 35c) und .faden2 selbst. Nicht scrollHeight > clientHeight der Seite:
     das zählt auch Deko und überstehende Nachfahren mit (LS 1.05: cover 137 px ohne echten Überlauf, gemessen von der Leitung).
     Rückgabe: px über der Grenze, 0 = passt. */
  var FADEN2 = /(^|\s)faden2(\s|$)/;
  function ueberSeite(s) {
    var grenze = s.faden2 && typeof s.faden2Top === 'number' ? s.faden2Top : s.unten, unten = grenze;
    (s.kinder || []).forEach(function (k) {
      if (k.sichtbar === false || k.lage === 'absolute' || k.lage === 'fixed') return;
      if (FADEN2.test(Array.isArray(k.klassen) ? k.klassen.join(' ') : String(k.klassen || ''))) return;
      if (k.unten > unten) unten = k.unten;
    });
    return unten - grenze > 0.5 ? unten - grenze : 0;
  }
  /* Überlauf anzeigen (M11): Lösungsdateien und feste Seiten (Bauart A-L, C) werden nicht umbrochen; das Werkzeug meldet, welche Seite überläuft
     (unterster sichtbarer Block unter dem Seitenende). still: nur melden, wenn etwas überläuft. */
  O.ueberlauf = function (still) {
    if (!S) return Promise.resolve([]);
    var meinS = S;
    O.sende({ art: 'messe' });
    return erwarte('messung', 5000).then(function (m) {
      if (!m || S !== meinS) { if (!still) ui.toast('Die Ansicht hat nicht geantwortet.', 'hinweis'); return []; }
      var ueber = [];
      m.seiten.forEach(function (s, i) {
        var px = ueberSeite(s);
        if (px) ueber.push({ q: s.q, name: s.id ? '«' + s.id + '»' : String(i + 1), px: Math.round(px) });
      });
      if (ueber.length) { ui.toast('Überlauf auf Seite ' + ueber.map(function (x) { return x.name + ' (' + x.px + ' px)'; }).join(', ') + '.', 'hinweis'); if (ueber[0].q) O.waehle(ueber[0].q, true); }
      else if (!still) ui.toast('Keine Seite läuft über.', 'ok');
      S.ueberlaufZuletzt = ueber;
      return ueber;
    });
  };
  /* Abdruck der Seiten (Entscheid David, 03.12.): Quelltext je Seite (section/div.page, Schlüssel Id, sonst «#Nummer») und der Rest der Datei.
     Verglichen mit dem Abdruck nach dem letzten Umbruch (bzw. beim Öffnen, nach Rückgängig/Wiederholen) ergibt das die Seiten, die in diesem Schritt
     geändert wurden. Ist der Rest anders (z. B. <style> im Kopf), gelten alle Seiten als geändert (Annahme, der Leitung gemeldet). */
  function istSeite(n) {
    if (!/^(section|div)$/.test(n.tagName) || !n.sourceCodeLocation) return false;
    var kl = (n.attrs || []).filter(function (x) { return x.name === 'class'; })[0];
    return !!kl && /(^|\s)page(\s|$)/.test(kl.value);
  }
  function abdruck(a) {
    var seiten = {}, schluessel = {}, rest = '', pos = 0, nr = 0;
    a.el.forEach(function (n) {
      if (!istSeite(n)) return;
      var l = n.sourceCodeLocation; if (l.startOffset < pos) return;   // verschachtelte Seite: zählt zur äusseren
      var id = attr(n, 'id'), k = id ? id : '#' + nr; nr++;
      seiten[k] = a.src.slice(l.startOffset, l.endOffset); schluessel[n.lwQ] = k;
      rest += a.src.slice(pos, l.startOffset) + '\u0000'; pos = l.endOffset;
    });
    return { seiten: seiten, schluessel: schluessel, rest: rest + a.src.slice(pos) };
  }
  function merkeAbdruck() { if (S) S.umbruchAbdruck = abdruck(S.a); }
  /* Schlüssel der geänderten Seiten seit dem Abdruck; alle: true, wenn sich ausserhalb der Seiten etwas geändert hat */
  function geaenderteSeiten() {
    var alt = S.umbruchAbdruck, neu = abdruck(S.a), g = {};
    if (!alt || alt.rest !== neu.rest) return { alle: true, seiten: g, neu: neu };
    Object.keys(neu.seiten).forEach(function (k) { if (alt.seiten[k] !== neu.seiten[k]) g[k] = 1; });
    return { alle: false, seiten: g, neu: neu };
  }
  /* auto: nach Text (Fertigstellen, 1 s Ruhe) – hängt an den Text-Schritt an (Text + Umbruch = ein Rückgängig-Schritt) */
  /* SCHALTER (Entscheid David, 03.12.: Standard true): true = der automatische Umbruch fasst nur Seiten an, die in diesem Schritt geändert wurden
     (oder in die der Umbruch Inhalt schiebt); eine unveränderte Seite, die schon im Original überläuft, bleibt wie sie ist und bekommt einmal einen
     Hinweis; «passt nicht auf eine Seite» nur für berührte Seiten. false = alle Seiten wie früher. «Umbruch prüfen» von Hand fasst immer alle an. */
  O.umbruchNurBeruehrte = true;
  /* Unveränderte Seiten einfrieren: Eine Seite mit .faden2, die schon überläuft, bekommt so viel Platz, wie ihr Inhalt braucht (wie 35g rechnet:
     Fluss + Schluss, ohne Kopf und feste Teile wie .faden2). So schiebt 35g nichts von ihr weg und zieht nichts auf sie. Schiebt der Umbruch Inhalt von einer geänderten
     Seite auf sie, ist sie danach berührt und wird in der nächsten Runde regulär umbrochen. Hinweis je Seite einmal je Sitzung. */
  function friere(messung, beruehrt, schluessel) {
    messung.seiten.forEach(function (s) {
      var k = s.id || schluessel[s.q];
      if (!s.faden2 || !k || beruehrt[k]) return;
      var r = U().rollen(s.kinder), h = 0;
      s.kinder.forEach(function (b, i) { if (r[i] === 'fluss' || r[i] === 'schluss') h += +b.h || 0; });
      var ueber = h - s.platz;
      if (ueber > 1) {
        S.hinweisOriginal = S.hinweisOriginal || {};
        if (!S.hinweisOriginal[k]) { S.hinweisOriginal[k] = 1; ui.toast('Seite «' + (s.id || k) + '» läuft schon im Original über (' + Math.round(ueber) + ' px); sie bleibt unverändert.', 'hinweis'); }
        s.platz = h;
      }
    });
  }
  /* Nr. 10: Ist auf der Seite ein einzelner Fluss-Block allein höher als der Platz, nennt die Meldung ihn (Anfang des Texts) und er wird gewählt */
  function zuGrossBlock(messung, seite) {
    var s = messung.seiten.filter(function (x) { return x.id === seite; })[0];
    if (!s) return null;
    var r = U().rollen(s.kinder), b = null;
    s.kinder.forEach(function (k, i) { if (r[i] === 'fluss' && k.h > s.platz + 0.5 && (!b || k.h > b.h)) b = k; });
    if (!b) return null;
    var text = Q().textknoten(S.a, b.q).map(function (t) { return t.wert; }).join('').replace(/\s+/g, ' ').trim();
    if (text.length > 40) text = text.slice(0, 40).replace(/\s+\S*$/, '') + ' …';
    var name = b.tag === 'p' ? 'Ein Absatz' : b.tag === 'table' ? 'Eine Tabelle' : 'Ein Block';
    return { q: b.q, text: name + ' auf Seite «' + seite + '»' + (text ? ' («' + text + '»)' : '') + ' ist allein länger als eine Seite und passt nicht; bitte kürzen oder teilen.' };
  }
  O.umbrechen = function (auto) {
    if (!S || umbrichtGerade) return Promise.resolve(false);
    if (S.bauart === 'A-L' || S.bauart === 'C') return O.ueberlauf(!!auto).then(function () { return false; });
    if (S.bauart !== 'A') { if (!auto) ui.toast('Diese Datei hat keine Seiten; einen Umbruch gibt es hier nicht.', 'hinweis'); return Promise.resolve(false); }
    if (!U()) { ui.toast('Der Umbruch fehlt in dieser Fassung.', 'fehler'); return Promise.resolve(false); }
    umbrichtGerade = true;
    var meinS = S, runde = 0, geaendert = false, gemeldet = {}, gewaehlt = false;
    /* LS 1.05 «k1x»: automatisch (nach Text) meldet «passt nicht auf eine Seite» nur für Seiten, die diese Bearbeitung oder der Umbruch berührt;
       eine unveränderte Seite, die schon vorher zu voll war, meldet «Umbruch prüfen» (von Hand). */
    var nur = !!auto && O.umbruchNurBeruehrte, ga = nur ? geaenderteSeiten() : null, beruehrt = {}, alle = !nur || ga.alle;
    if (ga) Object.keys(ga.seiten).forEach(function (k) { beruehrt[k] = 1; });
    function ende(x) { umbrichtGerade = false; if (S === meinS) { S.umbruchNachBereit = false;   /* nacht-par-h: der Lauf hat den neuesten Stand gemessen; ein übrig gebliebenes Flag liesse O.ruhig 25 s warten */ if (geaendert || !auto) S.anhang = null; if (geaendert) ui.toast('Umbruch angepasst.', 'ok'); else if (!auto) ui.toast('Kein Umbruch nötig.', 'ok'); } return x; }
    function lauf() {
      if (S !== meinS) return ende(false);
      O.sende({ art: 'messe' });
      return erwarte('messung', 5000).then(function (m) {
        if (!m || S !== meinS) { if (!auto) ui.toast('Die Ansicht hat nicht geantwortet; der Umbruch wurde nicht geprüft.', 'hinweis'); return ende(false); }
        if (m.schriftFehlt.length) { ui.toast('Die Schrift «' + m.schriftFehlt[0] + '» fehlt. Ohne sie wird nicht umbrochen.', 'hinweis'); return ende(false); }
        var f = fuer35g(m);
        if (f.unplausibel) { if (!auto) ui.toast('Auf einer Seite liegt die Fusszeile (.faden2) nicht unter dem Inhalt. Der Umbruch wurde nicht angewendet.', 'hinweis'); return ende(false); }
        if (f.ohneQ) { if (!auto) ui.toast('Eine Seite enthält Teile, die das Skript der Datei erzeugt hat. Der Umbruch wurde nicht angewendet.', 'hinweis'); return ende(false); }
        if (!alle) friere(f.messung, beruehrt, abdruck(S.a).schluessel);
        var schritte = U().plane(f.messung), wirk = schritte.filter(function (x) { return x.art !== 'meldung'; });
        wirk.forEach(function (x) { ['id', 'nach', 'von', 'seite'].forEach(function (f) { if (typeof x[f] === 'string') beruehrt[x[f]] = 1; }); });
        schritte.forEach(function (x) {
          if (x.art !== 'meldung' || gemeldet[x.text]) return;
          if (auto && x.typ === 'ueberlauf') return;
          if (!alle && x.typ === 'zuGross' && x.seite && !beruehrt[x.seite]) return;
          gemeldet[x.text] = 1;
          var zg = x.typ === 'zuGross' ? zuGrossBlock(f.messung, x.seite) : null;
          if (zg) { ui.toast(zg.text, 'hinweis'); if (!gewaehlt) { gewaehlt = true; O.waehle(zg.q, true); } }
          else ui.toast(x.text, 'hinweis');
        });
        if (!wirk.length) { merkeAbdruck(); return ende(geaendert); }   // erst ein ruhiger Stand gilt als neuer Abdruck; Abbrüche lassen die Änderungen offen
        if (++runde > 5) { ui.toast('Der Umbruch kam nach 5 Runden nicht zur Ruhe. Bitte die Seiten prüfen.', 'hinweis'); merkeAbdruck(); return ende(geaendert); }
        var neu = U().wende(S.a, U().sicher ? U().sicher(S.a, schritte) : schritte);   // T3.10: nie eine Seite mit Inhalt entfernen
        if (typeof neu !== 'string') { ui.toast(O.fehlerText(neu), 'hinweis'); return ende(geaendert); }
        O.aendere('Umbruch', neu, { anhaengen: !!auto || runde > 1 });
        geaendert = true;
        return erwarte('bereit', 15000).then(lauf);
      });
    }
    if (!auto) S.anhang = null;
    return lauf();
  };

  /* ---------- Speichern, Herunterladen, Schliessen ---------- */
  var laeuft = null;
  O.speichern = function (opt) {   // opt.still: Mac-App schliesst (16-rahmen M-01 a), Originaldatei ohne Rückfrage ersetzen
    var still = !!(opt && opt.still);
    if (!S) return Promise.resolve(false);
    if (laeuft) { ui.toast('Speichert noch …', 'hinweis'); return laeuft; }
    var meinS = S, doc = S.doc;
    return (laeuft = beendeBearbeiten().then(ruhig).then(function () {   // nacht-par-h: erst nach dem Umbruch
      var stand = meinS.stand, quelle = meinS.src, verteilt = !!doc.verteilt;   // gespeichert wird genau dieser Stand
      doc.dateitext = quelle; doc.geaendert = LW.jetzt();
      zeigeStand('Speichert …');
      var kopie = O.persistent(doc);
      return LW.ablage.speichern(kopie).then(function () { doc.v = kopie.v; return amOrt(meinS, quelle, still); }).then(function (ok) { return { ok: ok, stand: stand, verteilt: verteilt, quelle: quelle }; });
    }).then(function (r) {
      var ok = r.ok;
      laeuft = null;
      /* «Gespeichert» nur, wenn sich während des Speicherns nichts geändert hat */
      var unveraendert = S === meinS && meinS.stand === r.stand && !!doc.verteilt === r.verteilt;
      if (S === meinS && ok !== false) { S.gespText = r.quelle; S.gespVerteilt = r.verteilt; S.gespeichertJe = true; abgleich(); }   // gespeichert ist genau der Stand von oben, auch wenn danach weiter geändert wurde
      else if (S === meinS) zeigeStand();
      if (ok !== false) ui.toast(!unveraendert && S === meinS ? 'Gespeichert, aber seither wurde weiter geändert.' : ok === 'datei' || (doc.dateiPfad && LW.app && LW.app.da && LW.app.da()) ? 'Gespeichert, auch in der Originaldatei.' : 'Gespeichert.', !unveraendert && S === meinS ? 'hinweis' : 'ok');   // nacht-par-k: ok === 'datei' meldet die Originaldatei auch im Browser (35n)
      return ok !== false;
    }, function (e) { laeuft = null; if (S === meinS) zeigeStand(); fehl('Die Datei liess sich nicht speichern', e); return false; }));
  };
  LW.an('ablage-fortschritt', function (x) { if (laeuft && S && x && x.von && x.fertig < x.von) zeigeStand('Speichert … ' + Math.round(x.fertig / x.von * 100) + ' %'); });
  /* Mac-App (D4): die Originaldatei ersetzen, je Datei einmal bestätigen; Sicherung und Prüfung macht LW.hoDatei */
  /* Entscheid David 04.12.2026: Schliesst die Mac-App, schreibt das Werkzeug auch beim allerersten Mal direkt in die Originaldatei, ohne Frage */
  O.ersetzenErlaubt = function (doc, still) {
    if (doc.dateiErlaubt) return Promise.resolve(true);
    if (still) { doc.dateiErlaubt = true; return Promise.resolve(true); }
    return ui.frage('Originaldatei ersetzen?', '«Speichern» schreibt ab jetzt direkt in die Datei «' + doc.dateiPfad + '». Vorher legt das Werkzeug eine Sicherung an.', 'Ersetzen');
  };
  function amOrt(meinS, quelle, still) {
    var doc = meinS.doc;
    if (LW.hoWeb && !(LW.app && LW.app.da && LW.app.da())) {
      var zs = doc.zeichensatz;
      return LW.hoWeb.speichere(doc, quelle).then(function (r) {   // Nr. 60: als UTF-8 geschrieben → im Werkzeug mit dem neuen Zeichensatz ablegen
        if (doc.zeichensatz === zs) return r;
        var k2 = O.persistent(doc);
        return LW.ablage.speichern(k2).then(function () { doc.v = k2.v; return r; });
      });
    }   // nacht-par-k: Browser, Datei am Ort über File System Access (35n, Patch aus n5); true, wenn keine Datei verbunden
    if (!doc.dateiPfad || !LW.hoDatei || !(LW.app && LW.app.da && LW.app.da())) return Promise.resolve(true);
    var frage = O.ersetzenErlaubt(doc, still);
    return frage.then(function (ja) {
      if (!ja) { ui.toast('Im Werkzeug gespeichert; die Originaldatei blieb unverändert.', 'hinweis'); return true; }
      doc.dateiErlaubt = true;
      return LW.hoDatei.schreibe(doc, quelle).then(function () { return LW.ablage.speichern(O.persistent(doc)).then(function () { return true; }); });
    });
  }
  O.sichern = function () { return S && S.geaendert ? O.speichern() : Promise.resolve(true); };
  /* nacht-par-h: Nach einer Änderung mit Umbruch (D5) wird die Ansicht neu geladen und dann umbrochen (Schritte im selben Verlaufseintrag).
     Speichern und Herunterladen warten darauf; sonst schreiben sie den Stand davor (Einfügung drin, aber noch nicht auf Seiten verteilt).
     Antwortet die Ansicht nicht (25 s), geht es mit dem jetzigen Stand weiter, mit Hinweis. */
  function ruhig(ms) {
    var meinS = S, t0 = Date.now();
    return new Promise(function (ok) {
      (function warte() {
        if (!S || S !== meinS || (!S.umbruchNachBereit && !umbrichtGerade && !S.vLaeuft)) return ok(true);   // mac-modell-skript: auch auf das Probieren der Orte warten
        if (Date.now() - t0 > (ms || 25000)) { ui.toast('Der Seitenumbruch ist noch nicht fertig. Geschrieben wird der Stand davor; bitte danach noch einmal speichern.', 'hinweis'); return ok(false); }
        setTimeout(warte, 50);
      })();
    });
  }
  O.ruhig = ruhig;
  O.herunterladen = function () {
    if (!S) return;
    var meinS = S;
    return beendeBearbeiten().then(ruhig).then(function () { return S === meinS ? herunterladenJetzt() : false; });
  };
  function herunterladenJetzt() {
    var t = (S.doc.bom ? '﻿' : '') + S.src, name = S.doc.dateiname || (S.doc.titel + '.html');
    /* windows-1252 (Entscheid David 03.12.2026): wieder als windows-1252, <meta charset> bleibt; Zeichen ausserhalb als &#N;.
       Nr. 60/b12: in Skript/Stil/Kommentar fragt LW.hoDatei.kodiereMitFrage wie Word, ob als UTF-8 (mit BOM) heruntergeladen wird; Abbrechen: nichts, Meldung.
       Fehlt 35e (kann im Bau nicht vorkommen), wird als UTF-8 mit BOM heruntergeladen: der BOM geht <meta charset> vor, nichts geht verloren. */
    if (S.doc.zeichensatz === 'windows-1252') {
      if (!(LW.hoDatei && LW.hoDatei.kodiereMitFrage)) { ui.toast('Als UTF-8 heruntergeladen (mit BOM, der vor <meta charset> gilt).', 'hinweis'); return LW.herunterladen(name, new Blob(['\ufeff' + S.src], { type: 'text/html' })); }
      return LW.hoDatei.kodiereMitFrage(S.src, 'windows-1252', !!S.doc.bom).then(function (k) {
        if (!k.bytes) { ui.toast(k.text, 'hinweis'); return false; }
        return LW.herunterladen(name, new Blob([k.bytes], { type: 'text/html' }));
      });
    }
    if (/^utf-16/.test(S.doc.zeichensatz || '') && LW.hoDatei && LW.hoDatei.kodiere) return LW.herunterladen(name, new Blob([LW.hoDatei.kodiere(S.src, S.doc.zeichensatz, !!S.doc.bom).bytes], { type: 'text/html' }));   // Nr. 61: UTF-16 bleibt UTF-16
    return LW.herunterladen(name, new Blob([t], { type: 'text/html' }));
  };
  function abbauen() {
    if (!S) return;
    if (S.geaendert) LW.melde('ho-stand', false);
    if (S.kanal) S.kanal.trenne();
    S.warten.forEach(function (w) { clearTimeout(w.t); w.ok(null); });
    if (S.huelle.parentNode) S.huelle.parentNode.removeChild(S.huelle);
    S = null; document.documentElement.classList.remove('lw-ho-offen');
    LW.melde('ho-zu');
  }
  O.wegnehmen = function () { abbauen(); };
  O.schliessen = function (nichtFragen) {
    if (!S) return Promise.resolve(true);
    var weiter = S.geaendert && !nichtFragen ? O.speichern() : Promise.resolve(true);
    return weiter.then(function (ok) {
      if (ok === false) return false;
      abbauen();
      LW.zeigeAnsicht('bibliothek');
      return true;
    });
  };

  /* ---------- Hülle mit eigener Spalte für das Panel (K4) ---------- */
  function zeigeBauart() {
    if (!S) return;
    var b = S.kopf.querySelector('.lw-ho-bauart');
    if (b) b.textContent = ' · ' + (BAUART_TEXT[S.bauart] || '') + (S.seitenImDom ? ' · ' + S.seitenImDom + (S.seitenImDom === 1 ? ' Seite' : ' Seiten') : '');
    var ku = S.kopf.querySelector('[data-ho="umbruch"]');
    if (ku) { ku.hidden = !/^(A|A-L|C)$/.test(S.bauart); var kt = ku.lastChild; if (kt && kt.nodeType === 3) kt.textContent = S.bauart === 'A' ? 'Umbruch prüfen' : 'Überlauf prüfen'; }
  }
  O.zeige = function (doc) {
    if (S) {
      if (S.doc.id === doc.id) return doc;
      if (S.geaendert) return O.schliessen(false).then(function (ok) { return ok ? O.zeige(doc) : S && S.doc; });
      abbauen();
    }
    if (LW.htmlDossier && LW.htmlDossier.offen && LW.htmlDossier.offen()) LW.htmlDossier.wegnehmen();
    return LW.ladeSkript('lib/parse5.js').then(function () { return baue(doc); }, function (e) { fehl('Die Datei liess sich nicht öffnen', e); return null; });
  };
  /* «PDF mit Feldern» (35m, Befehl ho.pdf-felder): die Hülle liegt über dem Band, darum steht der Befehl auch hier. Nur wenn es den Befehl gibt;
     gesperrt (aria-disabled, Grund als Titel) wenn LW.befehlAktiv einen Satz liefert – ein Klick zeigt dann den Grund (LW.fuehreAus). */
  var PDF = 'ho.pdf-felder';
  LW.an('befehl-neu', function (b) { if (b && b.id === PDF && S && S.kopf && !S.kopf.querySelector('[data-ho="pdf"]')) { var k = pdfKnopf(), z = S.kopf.lastChild; if (k) S.kopf.insertBefore ? S.kopf.insertBefore(k, z) : S.kopf.appendChild(k); } });
  function pdfKnopf() {
    if (!LW.befehle || !LW.befehle[PDF]) return null;
    var k = ui.knopf('PDF mit Feldern', 'ghost', null, 'export');
    k.setAttribute('data-ho', 'pdf');
    k.addEventListener('click', function () { if (LW.fuehreAus) LW.fuehreAus(PDF); });
    pdfStand(k);
    return k;
  }
  function pdfStand(k) {
    k = k || (S && S.kopf && S.kopf.querySelector('[data-ho="pdf"]'));
    if (!k || !LW.befehlAktiv) return;
    var a = LW.befehlAktiv(PDF);
    if (a === true) { k.removeAttribute ? k.removeAttribute('aria-disabled') : k.setAttribute('aria-disabled', 'false'); k.setAttribute('title', 'PDF mit Feldern speichern'); }
    else { k.setAttribute('aria-disabled', 'true'); k.setAttribute('title', typeof a === 'string' ? a : 'Das geht gerade nicht.'); }
  }
  function baue(doc) {
    var src = O.textAus(doc), a;
    try { a = Q().analysiere(src); } catch (e) { fehl('Die Datei liess sich nicht lesen', e); return null; }
    doc.dateitext = src; doc.seiten = [];   // im Speicher nur der Text (M14: Stücke entstehen erst beim Speichern)
    var frame = el('iframe', { class: 'lw-ho-rahmen', title: '«' + doc.titel + '» – Live-Ansicht', sandbox: 'allow-scripts' });
    var kopf = el('div', { class: 'lw-ho-kopf' }, [
      el('div', { class: 'lw-ho-titel' }, [el('strong', { text: doc.titel }), el('span', { class: 'lw-text-leise lw-ho-bauart', text: '' })]),
      el('span', { class: 'lw-ho-stand lw-text-leise', role: 'status', text: 'Unverändert' }),
      ui.symbolknopf('rueckgaengig', 'Rückgängig (⌘Z)', function () { O.rueckgaengig(); }),
      ui.symbolknopf('wiederholen', 'Wiederholen (⌘⇧Z)', function () { O.wiederholen(); }),
      ui.knopf('Umbruch prüfen', 'ghost', function () { O.umbrechen(false); }, 'seite-runter'),
      ui.knopf('Speichern', 'ghost', function () { O.speichern(); }, 'download'),
      ui.knopf('HTML herunterladen', 'ghost', function () { O.herunterladen(); }, 'export'),
      pdfKnopf(),
      ui.knopf('Schliessen', 'haupt', function () { O.schliessen(); }, 'schliessen')
    ].filter(Boolean));
    kopf.children[2].setAttribute('data-ho', 'zurueck');
    kopf.children[3].setAttribute('data-ho', 'vor');
    kopf.children[4].setAttribute('data-ho', 'umbruch');
    var hinweise = el('div', { class: 'lw-ho-hinweise' });
    var spalte = el('aside', { class: 'lw-ho-spalte', 'aria-label': 'Element und Werkzeuge' });
    var koerper = el('div', { class: 'lw-ho-koerper' }, [el('div', { class: 'lw-ho-buehne' }, [frame]), spalte]);
    var huelle = el('div', { class: 'lw-ho', role: 'region', 'aria-label': 'HTML-Original bearbeiten' }, [kopf, hinweise, koerper]);
    S = { doc: doc, src: src, a: a, praefix: 'q' + zufall(7), frame: frame, kanal: null, huelle: huelle, kopf: kopf, spalte: spalte, hinweise: hinweise,
      verlauf: [], vor: [], geaendert: false, wahl: null, rolle: 0, bauart: doc.bauart || O.bauart(a), anhang: null, bearbeitet: false, bearbQ: 0,
      warten: [], wendeNr: 0, wendeOffen: {}, fehlend: [], seitenImDom: 0, gespText: src, gespVerteilt: !!doc.verteilt, neuLadungen: [] };
    merkeAbdruck();   // Ausgangspunkt: welche Seiten der automatische Umbruch anfassen darf (Entscheid David)
    var t = [];
    if (O.netz(a)) t.push('Diese Datei lädt Inhalte aus dem Netz (Schriften, Bilder, Skripte). In der Ansicht ist das erlaubt.');
    if (LW.ablage.art === 'browser' && !LW.ablage.idbDa && src.length > 4e6) t.push('Diese Datei ist sehr gross. Der Speicher des Browsers reicht dafür wahrscheinlich nicht; lade sie nach dem Bearbeiten herunter.');   // nacht-ablage: mit IndexedDB reicht der Speicher, der Hinweis bleibt nur ohne
    if (S.bauart === 'B') t.push('Das Skript dieser Datei baut die Seiten selbst. Ändern lässt sich nur Text, der genau einmal vorkommt; Kopien und Text vom Skript nicht.');
    t.forEach(function (x) { hinweise.appendChild(el('p', { class: 'lw-ho-hinweis lw-text-leise', text: x })); });
    zeigeBauart(); zeigeStand();
    document.body.appendChild(huelle);
    document.documentElement.classList.add('lw-ho-offen');
    LW.melde('ho-offen', { huelle: huelle, spalte: spalte, kopf: kopf, doc: doc });
    pdfStand();
    ladeAnsicht(0);
    return doc;
  }

  /* ---------- Tasten im Werkzeug ---------- */
  function inFeld(t) { return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]')); }
  document.addEventListener('keydown', function (e) {
    if (!S || !(e.metaKey || e.ctrlKey) || e.altKey) return;
    if (ui.dialogOffen && ui.dialogOffen()) return;
    var k = String(e.key || '').toLowerCase();
    if (k === 's') { e.preventDefault(); O.speichern(); return; }
    if (inFeld(e.target)) return;   // Felder im Panel haben ihr eigenes Rückgängig
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); O.rueckgaengig(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); O.wiederholen(); }
  }, true);
})();
