/* nacht-cknoepfe2: Elemente, die das Skript der Datei braucht (Entscheid David 04.12.: «navliste aufheben: erlaubt, mit Warn-Dialog, Rückgängig byte-gleich»).
   Jede Änderung im Modus «Original bearbeiten» läuft über LW.hoOriginal.aendere. Fällt dabei ein Element weg, das ein Skript der Datei mit Namen sucht
   (id: getElementById("x") oder «#x» in einer Zeichenkette; Klasse: querySelector(".x") bzw. $(".x") ohne «All»), kommt zuerst ein Warn-Dialog mit Grund
   und den Knöpfen «Trotzdem …» und «Abbrechen». «Trotzdem» schreibt die Änderung wie sonst (ein Schritt, Rückgängig stellt die Datei Byte für Byte her).
   Fehler des Datei-Skripts danach fängt die Brücke im Rahmen ab (Erweiterung unten, Botschaft «sf-fehler»): keine Konsolenfehler, eine Meldung im Werkzeug.
   Reine Hilfen (Tests): LW.hoSkriptSchutz.{ bezuege(src), verloren(alt, neu), text(weg, titel) } */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var S = LW.hoSkriptSchutz = {};

  /* ---------- reine Logik ---------- */
  function skripte(src) {   // Inhalt der Skripte (nur JavaScript: ohne type, type=…javascript…, module)
    var aus = [], re = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, m;
    while ((m = re.exec(src))) {
      var t = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(m[1]);
      if (t && !/javascript|ecmascript|^module$/i.test(t[1])) continue;
      aus.push(m[2]);
    }
    return aus;
  }
  var merk = { text: null, b: null };
  S.bezuege = function (src) {
    var t = skripte(String(src || '')).join('\n');
    if (merk.text === t) return merk.b;
    var ids = {}, kl = {}, m, re;
    re = /getElementById\(\s*(['"`])([^'"`\s]+)\1\s*\)/g; while ((m = re.exec(t))) ids[m[2]] = 1;
    re = /(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g;
    while ((m = re.exec(t))) { var s = m[2], r2 = /(^|[\s>+~,(])#([A-Za-z_][\w-]*)/g, x; while ((x = r2.exec(s))) ids[x[2]] = 1; }
    re = /(?:querySelector|\$)\(\s*(['"`])\s*([a-z0-9]*)\.([A-Za-z_][\w-]*)\s*\1\s*\)/g; while ((m = re.exec(t))) kl[m[3]] = m[2] || '';
    merk = { text: t, b: { ids: Object.keys(ids), klassen: Object.keys(kl).map(function (k) { return { name: k, tag: kl[k] }; }) } };
    return merk.b;
  };
  function esc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function idTag(src, id) {   // Tag des Elements mit dieser id (ausserhalb von Skripten) oder ''
    var re = new RegExp('<([a-zA-Z][\\w-]*)\\b[^<>]*?\\sid\\s*=\\s*(["\']?)' + esc(id) + '\\2(?=[\\s/>])', 'g'), m;
    var ohne = src.replace(/<script\b[\s\S]*?<\/script\s*>/gi, function (x) { return x.replace(/</g, ' '); });
    m = re.exec(ohne); return m ? m[1].toLowerCase() : '';
  }
  function hatKlasse(src, k, tag) {
    var ohne = src.replace(/<script\b[\s\S]*?<\/script\s*>/gi, function (x) { return x.replace(/</g, ' '); });
    var re = new RegExp('<' + (tag ? esc(tag) : '[a-zA-Z][\\w-]*') + '\\b[^<>]*?\\sclass\\s*=\\s*(["\'])(?:[^"\']*\\s)?' + esc(k) + '(?=[\\s"\'])', tag ? 'gi' : 'g');
    return re.test(ohne);
  }
  /* -> [{ art: 'id'|'klasse', name, tag }] : was das Skript sucht, in alt da ist und in neu fehlt */
  S.verloren = function (alt, neu) {
    alt = String(alt || ''); neu = String(neu || '');
    var b = S.bezuege(alt), aus = [];
    b.ids.forEach(function (id) { var t = idTag(alt, id); if (t && !idTag(neu, id)) aus.push({ art: 'id', name: id, tag: t }); });
    b.klassen.forEach(function (k) { if (hatKlasse(alt, k.name, k.tag) && !hatKlasse(neu, k.name, k.tag)) aus.push({ art: 'klasse', name: k.name, tag: k.tag }); });
    return aus;
  };
  function istListe(w) { return w.tag === 'ul' || w.tag === 'ol'; }
  S.text = function (weg, titel) {
    var w = weg[0] || {}, was = istListe(w) ? 'diese Liste' : w.tag === 'nav' ? 'diese Navigation' : w.tag === 'table' ? 'diese Tabelle' : 'dieses Element';
    var folge = /nav|menu|menue|toc|inhalt/i.test(w.name || '') ? 'die Navigation' : 'die Seite (Teile, die das Skript steuert)';
    var namen = weg.map(function (x) { return x.art === 'id' ? '«' + x.name + '» (' + x.tag + ')' : 'Klasse «' + x.name + '»'; }).join(', ');
    return { satz: 'Das Skript dieser Datei braucht ' + was + ', ' + folge + ' kann danach nicht mehr funktionieren.',
      detail: '«' + (titel || 'Änderung') + '» entfernt, was das Skript mit Namen sucht: ' + namen + '. Rückgängig stellt die Datei Byte für Byte wieder her.',
      knopf: /Aufzählung|Nummerierung|Liste|aufheben/i.test(titel || '') ? 'Trotzdem aufheben' : /lösch|entfern|ausschneid/i.test(titel || '') ? 'Trotzdem löschen' : 'Trotzdem ändern' };
  };

  /* ---------- Erweiterung im Rahmen: Fehler des Datei-Skripts abfangen (läuft vor den Skripten der Datei) ---------- */
  function sfRahmen(api) {
    var W = api.W, n = 0;
    function melde(text, zeile) { if (++n > 5) return; try { api.sende({ art: 'sf-fehler', text: String(text || 'Fehler').slice(0, 300), zeile: zeile | 0 }); } catch (e) { /* Werkzeug weg */ } }
    W.addEventListener('error', function (e) {
      if (!e || typeof e.message !== 'string' || !e.message) return;   // Ladefehler von Bildern usw. bleiben unberührt
      e.preventDefault();
      melde(e.message, e.lineno);
    });
    W.addEventListener('unhandledrejection', function (e) {
      e.preventDefault();
      var r = e.reason; melde(r && r.message ? (r.name ? r.name + ': ' : '') + r.message : String(r), 0);
    });
  }
  var BR = LW.hoBruecke;
  if (BR && BR.zusatz) BR.zusatz.push(sfRahmen);
  if (BR && BR.pruefeZusatz) BR.pruefeZusatz['sf-fehler'] = function (m, n, h) { return typeof m.text === 'string' && h.ganz(m.zeile, 0, 1e9) ? { text: h.kurz(m.text, 300), zeile: m.zeile } : null; };

  /* ---------- Werkzeug: Warn-Dialog vor aendere, Meldung bei Skriptfehlern ---------- */
  var O = LW.hoOriginal, ui = LW.ui;
  if (!O || !O.aendere || !ui || !ui.dialog) return;
  var aendere0 = O.aendere;
  S.warne = function (titel, neu, opt, weg) {
    var t = S.text(weg, titel), el = ui.el, entschieden = false;
    return new Promise(function (ok) {
      ui.dialog({
        titel: 'Achtung: Das Skript der Datei braucht das', breite: 480,
        inhalt: el('div', { class: 'lw-feldgruppe', 'data-ho': 'skriptschutz' }, [el('p', { text: t.satz }), el('p', { class: 'lw-text-leise', text: t.detail })]),
        knoepfe: [
          { text: 'Abbrechen', art: 'ghost' },
          { text: t.knopf, art: 'gefahr', aktion: function () {
            entschieden = true;
            var o2 = {}; Object.keys(opt || {}).forEach(function (k) { o2[k] = opt[k]; }); o2.skriptOk = true;
            var r = aendere0.call(O, titel, neu, o2);
            if (r) ui.toast('Geändert. Das Skript der Datei kann jetzt Fehler melden; Rückgängig stellt die Datei wieder her.', 'hinweis');
            ok(r);
          } }
        ],
        beimSchliessen: function () { if (!entschieden) { ui.toast('Abgebrochen: Die Datei ist unverändert.', 'hinweis'); ok(false); } }
      });
    });
  };
  O.aendere = function (titel, neu, opt) {
    if (typeof neu === 'string' && !(opt && opt.skriptOk) && O.offen && O.offen()) {
      var alt = O.quelle();
      if (typeof alt === 'string' && neu !== alt) {
        var weg = [];
        try { weg = S.verloren(alt, neu); } catch (e) { weg = []; }
        if (weg.length) { S.warne(titel, neu, opt, weg); return false; }
      }
    }
    return aendere0.apply(this, arguments);
  };
  function kannZurueck() { try { var v = O.verlaufListe && O.verlaufListe(); return !!(v && v.rueck && v.rueck.length); } catch (e) { return false; } }
  var zuletzt = { text: '', zeit: 0 };
  LW.an('ho-sf-fehler', function (m) {
    if (!m || (m.text === zuletzt.text && Date.now() - zuletzt.zeit < 4000)) return;
    zuletzt = { text: m.text, zeit: Date.now() };
    ui.toast('Das Skript der Datei meldet einen Fehler: ' + m.text + (m.zeile ? ' (Zeile ' + m.zeile + ')' : '') + '. Das Werkzeug läuft weiter' + (kannZurueck() ? '; Rückgängig stellt die Datei wieder her.' : '.'), 'hinweis');
  });
})();
