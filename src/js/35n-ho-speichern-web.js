/* == 35n-ho-speichern-web.js: HTML-Original bearbeiten, «Speichern» schreibt in die geöffnete Datei, auch im Browser (File System Access API). LW.hoWeb ==
   Ergänzt 35e-ho-datei.js (Mac-App, desktop.fs). Gilt nur dort, wo die App-Schnittstelle fehlt UND der Browser die API hat:
   Chrome/Edge, Seite oberste Ebene (kein iframe, kein sandbox), sicherer Kontext (https oder 127.0.0.1/localhost), Dateiwahl nur nach Klick/Taste.
   Sonst bleibt alles wie bisher: Speichern im Werkzeug, «Herunterladen» für die Datei. Die Datei wird nie ohne Rückfrage ersetzt (einmal je Datei).
   Handle, Prüfsumme und Erlaubnis liegen in IndexedDB «lw-ho-web» (Handles lassen sich dort ablegen), nie im Dokument.
   Schreiben: Prüfsumme der Datei prüfen (Konflikt), Sicherung der alten Bytes in OPFS (einmal je Sitzung und Datei), createWritable (das System tauscht
   erst beim close() aus), zurücklesen und Prüfsumme vergleichen. Die Bytes sind dieselben wie bei «Herunterladen» (bytesVon, gleicher Weg wie 35d O.herunterladen). */
(function () {
  'use strict';
  var LW = window.LW, ui = LW.ui;
  var DB = 'lw-ho-web', STORE = 'dateien', gesichert = {}, speicher = {};   // speicher: Ersatz, wenn IndexedDB fehlt

  function fehler(code, text) { var e = new Error(text); e.code = code; return e; }
  function inApp() { return !!(LW.app && LW.app.da && LW.app.da()); }
  function moeglich() {
    try { return !inApp() && !!window.isSecureContext && window.self === window.top && typeof window.showOpenFilePicker === 'function' && !!window.FileSystemFileHandle && 'createWritable' in FileSystemFileHandle.prototype; }
    catch (e) { return false; }
  }

  /* ---------- IndexedDB ---------- */
  function db() {
    return new Promise(function (ok, nein) {
      if (typeof indexedDB === 'undefined') return nein(new Error('kein indexedDB'));
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { nein(r.error); };
    });
  }
  function hole(id) {
    return db().then(function (d) { return new Promise(function (ok, nein) { var q = d.transaction(STORE).objectStore(STORE).get(id); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { nein(q.error); }; }); })
      .catch(function () { return speicher[id] || null; });
  }
  function lege(id, wert) {
    speicher[id] = wert;
    return db().then(function (d) { return new Promise(function (ok, nein) { var t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(wert, id); t.oncomplete = ok; t.onerror = function () { nein(t.error); }; }); })
      .catch(function (e) { console.warn('LW hoWeb: Handle nicht in IndexedDB abgelegt (gilt nur bis zum Neuladen)', e); });
  }
  function weg(id) {
    delete speicher[id];
    return db().then(function (d) { return new Promise(function (ok) { var t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(id); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {});
  }

  /* ---------- Bytes: genau wie 35d O.herunterladen ---------- */
  /* Nr. 60/b12: Promise. windows-1252 mit Zeichen in Skript/Stil/Kommentar: Rückfrage (LW.hoDatei.kodiereMitFrage), ja → UTF-8 mit BOM, Ergebnis.utf8;
     Abbrechen → Fehler 'zeichen', nichts geschrieben. Fehlt 35e: UTF-8 mit BOM (BOM gilt vor <meta charset>). Rückgabe { bytes, utf8 } */
  function bytesVon(doc, src) {
    if (doc.zeichensatz === 'windows-1252') {
      if (!(LW.hoDatei && LW.hoDatei.kodiereMitFrage)) return Promise.resolve({ bytes: new TextEncoder().encode('﻿' + src), utf8: true });
      return LW.hoDatei.kodiereMitFrage(src, 'windows-1252', !!doc.bom).then(function (k) {
        if (!k.bytes) { var fz = fehler('zeichen', k.text); fz.stellen = k.stellen; throw fz; }
        return { bytes: k.bytes, utf8: !!k.utf8 };
      });
    }
    if (/^utf-16/.test(doc.zeichensatz || '') && LW.hoDatei && LW.hoDatei.kodiere) return Promise.resolve({ bytes: LW.hoDatei.kodiere(src, doc.zeichensatz, !!doc.bom).bytes, utf8: false });   // Nr. 61
    return Promise.resolve({ bytes: new TextEncoder().encode((doc.bom ? '﻿' : '') + src), utf8: false });
  }
  function sha(bytes) { return LW.hoDatei.sha256(bytes); }

  /* ---------- Datei wählen (nur aus Klick/Taste aufrufen); Abbruch: null; geht die API hier nicht: {unmoeglich:true} ---------- */
  function waehle() {
    if (!moeglich()) return Promise.resolve({ unmoeglich: true });
    var p;
    try { p = window.showOpenFilePicker({ multiple: false, types: [{ description: 'HTML-Datei', accept: { 'text/html': ['.html', '.htm'] } }] }); }
    catch (e) { return Promise.resolve({ unmoeglich: true }); }
    return p.then(function (l) { var h = l[0]; return h.getFile().then(function (f) { return { handle: h, file: f }; }); },
      function (e) { if (e && e.name === 'AbortError') return null; return { unmoeglich: true, grund: e && e.name }; });
  }

  /* Dokument mit Handle verbinden. bytes: die gelesenen Bytes der Datei (für die Prüfsumme). */
  function verbinde(doc, handle, bytes) {
    return sha(bytes).then(function (s) { return lege(doc.id, { handle: handle, sha: s, erlaubt: false, name: handle.name }).then(function () { return s; }); });
  }
  function verbunden(doc) { return hole(doc.id).then(function (r) { return !!(r && r.handle); }); }
  function trenne(doc) { return weg(doc.id); }

  function erlaubnis(handle) {
    var opt = { mode: 'readwrite' };
    return Promise.resolve(handle.queryPermission(opt)).then(function (s) {
      if (s === 'granted') return true;
      return Promise.resolve(handle.requestPermission(opt)).then(function (s2) { return s2 === 'granted'; });
    });
  }
  function opfsSicherung(name, bytes, s) {
    var key = name + ':' + s;
    if (gesichert[key] || !(navigator.storage && navigator.storage.getDirectory)) return Promise.resolve();
    return navigator.storage.getDirectory().then(function (w) { return w.getDirectoryHandle('lw-sicherung', { create: true }); }).then(function (o) {
      var nm = name.replace(/\.[^.]*$/, '').replace(/[^\w.\- äöüÄÖÜ]/g, '_') + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + s.slice(0, 8) + '.html';
      return o.getFileHandle(nm, { create: true }).then(function (h) { return h.createWritable(); }).then(function (w) { return w.write(bytes).then(function () { return w.close(); }); });
    }).then(function () { gesichert[key] = true; }, function (e) { console.warn('LW hoWeb: Sicherung in OPFS nicht möglich', e); });
  }

  /* Schreiben. Rückgabe {sha, bytes} oder Fehler mit code. rec: Eintrag aus IndexedDB. */
  function schreibe(doc, src, rec) {
    var h = rec.handle, neu, utf8 = false;
    return bytesVon(doc, src).then(function (b) { neu = b.bytes; utf8 = b.utf8; return erlaubnis(h); }).then(function (ok) {
      if (!ok) throw fehler('keine-erlaubnis', 'Der Browser darf die Datei nicht ändern. Gespeichert wurde nur im Werkzeug.');
      return h.getFile();
    }).then(function (f) { return f.arrayBuffer(); }).then(function (ab) {
      var alt = new Uint8Array(ab);
      return sha(alt).then(function (s) {
        var weiter = s === rec.sha ? Promise.resolve(true)
          : ui.frage('Datei wurde verändert', 'Die Datei «' + (rec.name || h.name) + '» wurde ausserhalb des Werkzeugs verändert. Trotzdem ersetzen? Die jetzige Datei wird vorher gesichert; ihre Änderungen gehen im Original verloren.', 'Trotzdem ersetzen');
        return weiter.then(function (ja) {
          if (!ja) throw fehler('konflikt', 'Die Datei wurde ausserhalb des Werkzeugs verändert. In die Datei wurde nichts geschrieben.');
          return opfsSicherung(rec.name || h.name, alt, s);
        });
      });
    }).then(function () { return sha(neu); }).then(function (ns) {
      return h.createWritable().then(function (w) {
        return w.write(neu).then(function () { return w.close(); }, function (e) { return Promise.resolve(w.abort && w.abort()).catch(function () {}).then(function () { throw e; }); });
      }).then(function () { return h.getFile(); }).then(function (f) { return f.arrayBuffer(); }).then(function (z) { return sha(new Uint8Array(z)); }).then(function (zs) {
        if (zs !== ns) throw fehler('zurueckgelesen', 'Die geschriebene Datei stimmt nicht mit dem Inhalt überein. Prüfe die Datei, bevor du weiterarbeitest.');
        rec.sha = ns;
        if (utf8) LW.hoDatei.wirdUtf8 ? LW.hoDatei.wirdUtf8(doc) : (doc.zeichensatz = 'utf-8', doc.bom = true);   // Nr. 60: die Datei ist jetzt UTF-8 mit BOM
        return lege(doc.id, rec).then(function () { return { sha: ns, bytes: neu, utf8: utf8 }; });
      });
    });
  }

  /* Anschluss für 35d amOrt: gibt true (nichts verbunden oder bewusst nicht ersetzt) oder 'datei' (Originaldatei geschrieben) zurück. */
  function speichere(doc, src) {
    return hole(doc.id).then(function (rec) {
      if (!rec || !rec.handle) return true;
      var frage = rec.erlaubt ? Promise.resolve(true)
        : ui.frage('Originaldatei ersetzen?', '«Speichern» schreibt ab jetzt direkt in die Datei «' + (rec.name || rec.handle.name) + '», die du geöffnet hast. Der Browser fragt dazu einmal nach der Erlaubnis. Vorher legt das Werkzeug eine Sicherung der alten Datei an.', 'Ersetzen');
      return frage.then(function (ja) {
        if (!ja) { ui.toast('Im Werkzeug gespeichert; die Originaldatei blieb unverändert.', 'hinweis'); return true; }
        rec.erlaubt = true;
        return schreibe(doc, src, rec).then(function () { return 'datei'; });
      });
    });
  }

  LW.hoWeb = { moeglich: moeglich, waehle: waehle, verbinde: verbinde, verbunden: verbunden, trenne: trenne, speichere: speichere, bytesVon: bytesVon,
    zuruecksetzen: function () { gesichert = {}; } };
})();
