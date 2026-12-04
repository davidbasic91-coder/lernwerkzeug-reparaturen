/* == 35e-ho-datei.js: HTML-Original bearbeiten, Datei am Ort (nur in der Mac-App): wählen, lesen, sicher zurückschreiben. LW.hoDatei ==
   Besitzer: Task 3.1 «HTML-Original bearbeiten». Im Browser (LW.app.da() ist falsch) lehnt jede Funktion ab und ändert nichts.
   Schreiben: sha auf der Platte prüfen (Konflikt), Sicherung aus den Bytes der Platte (einmal je Sitzung und Datei), Temp-Datei im selben Ordner,
   zurücklesen und prüfen, dann rename auf das Original. Dateien nur über desktop.fs; Shell nur für osascript (feste Zeichenkette, q() für den Rest). */
(function () {
  'use strict';
  var LW = window.LW;
  var gesichert = {};   // Pfad -> true, sobald die Sicherung angelegt, zurückgelesen UND das Speichern gelungen ist

  function fehler(code, text) { var e = new Error(text); e.code = code; return e; }
  function roh() { var a = LW.app; var d = a && a.da && a.da() && a.roh ? a.roh() : null; return d && d.fs ? d : null; }
  function mussApp() { var d = roh(); if (!d) throw fehler('keine-app', 'Dateien am Ort bearbeiten geht nur in der installierten App.'); return d; }

  /* POSIX-Einfachquote (wie q() in der Probe 0.3): ' wird zu '\'' */
  function q(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }

  /* ---------- sha256: crypto.subtle, sonst reines JS ---------- */
  var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function sha256Js(bytes) {
    var n = bytes.length, voll = ((n + 9 + 63) >> 6) << 6, m = new Uint8Array(voll), i, j;
    m.set(bytes); m[n] = 0x80;
    var bits = n * 8, hi = Math.floor(bits / 4294967296), lo = bits >>> 0;
    m[voll - 8] = hi >>> 24; m[voll - 7] = hi >>> 16; m[voll - 6] = hi >>> 8; m[voll - 5] = hi;
    m[voll - 4] = lo >>> 24; m[voll - 3] = lo >>> 16; m[voll - 2] = lo >>> 8; m[voll - 1] = lo;
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Array(64);
    function rr(x, k) { return (x >>> k) | (x << (32 - k)); }
    for (i = 0; i < voll; i += 64) {
      for (j = 0; j < 16; j++) w[j] = ((m[i + 4 * j] << 24) | (m[i + 4 * j + 1] << 16) | (m[i + 4 * j + 2] << 8) | m[i + 4 * j + 3]) | 0;
      for (j = 16; j < 64; j++) {
        var s0 = rr(w[j - 15], 7) ^ rr(w[j - 15], 18) ^ (w[j - 15] >>> 3), s1 = rr(w[j - 2], 17) ^ rr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (j = 0; j < 64; j++) {
        var t1 = (hh + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
        var t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0; h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    return h.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  function sha256(bytes) {
    var b = new Uint8Array(bytes);
    try {
      if (typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest) {
        return Promise.resolve(crypto.subtle.digest('SHA-256', b)).then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        }, function () { return sha256Js(b); });
      }
    } catch (e) { /* weiter mit reinem JS */ }
    return Promise.resolve(sha256Js(b));
  }

  function gleichBytes(a, b) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  function bytesVon(x) { return new Uint8Array(x); }
  function hatBom(b) { return b.length >= 3 && b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF; }
  function teile(pfad) { var i = pfad.lastIndexOf('/'); return { ordner: i >= 0 ? pfad.slice(0, i) : '.', name: pfad.slice(i + 1) }; }

  /* ---------- Zeichensatz (Entscheid David 03.12.2026): windows-1252 wird wieder als windows-1252 geschrieben, <meta charset> bleibt ----------
     Gelesen wird wie im Browser (TextDecoder 'windows-1252' = WHATWG-Tabelle: 0x80–0x9F nach CP1252, 0x81/8D/8F/90/9D bleiben U+0081 …).
     Zurück: genau die Umkehrung, also unverändert = Original-Bytes. Zeichen, die es dort nicht gibt: in Text und Attributwerten als &#N;
     (dort dekodiert der Parser Entitäten); in <script>, <style>, Kommentaren und anderem Rohtext gibt es keine Entitäten → nicht speichern, melden.
     kodiere(text, zeichensatz, bom) -> { bytes } | { fehler: 'zeichen', stellen: [{ pos, zeile, zeichen, ort }], text } */
  var CP1252 = [0x20AC, 0x81, 0x201A, 0x192, 0x201E, 0x2026, 0x2020, 0x2021, 0x2C6, 0x2030, 0x160, 0x2039, 0x152, 0x8D, 0x17D, 0x8F,
    0x90, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2013, 0x2014, 0x2DC, 0x2122, 0x161, 0x203A, 0x153, 0x9D, 0x17E, 0x178];
  var ZU1252 = {}; CP1252.forEach(function (c, i) { ZU1252[c] = 0x80 + i; });
  function byte1252(c) { if (c < 0x80 || (c >= 0xA0 && c <= 0xFF)) return c; var b = ZU1252[c]; return b === undefined ? -1 : b; }
  var ORT_TEXT = { skript: 'einem Skript', stil: 'einem Stil (<style>)', kommentar: 'einem Kommentar', cdata: 'einem CDATA-Abschnitt (SVG/MathML)', rohtext: 'einem Rohtext-Element', aufbau: 'einem Tag (nicht im Text)' };
  /* Ort jeder Stelle bestimmen: 'text' und 'attr' erlauben &#N;, alles andere nicht */
  function orte(text, stellen) {
    var Q = LW.hoQuelle, a = null, bereiche = [];
    try { a = Q && Q.analysiere ? Q.analysiere(text) : null; } catch (e) { a = null; }
    if (!a) { stellen.forEach(function (x) { x.ort = 'aufbau'; }); return; }
    var ROH = { xmp: 1, iframe: 1, noembed: 1, noframes: 1, noscript: 1, plaintext: 1 };
    (function lauf(n) {
      var l = n.sourceCodeLocation;
      if (n.nodeName === '#comment' && l) bereiche.push([l.startOffset, l.endOffset, 'kommentar']);
      else if (n.nodeName === '#text' && l) {
        var el = n.parentNode, t = el && el.tagName, ns = el && el.namespaceURI, html = !ns || /xhtml/.test(ns);
        bereiche.push([l.startOffset, l.endOffset, t === 'script' ? 'skript' : t === 'style' ? 'stil' : html && ROH[t] ? 'rohtext' : 'text', !html]);
      }
      if (n.tagName && l && l.startTag && l.startTag.attrs) {
        Object.keys(l.startTag.attrs).forEach(function (k) {
          var o = l.startTag.attrs[k], gl = text.slice(o.startOffset, o.endOffset).indexOf('=');
          if (gl >= 0) bereiche.push([o.startOffset + gl + 1, o.endOffset, 'attr']);
        });
      }
      ((n.content && n.content.childNodes) || []).concat(n.childNodes || []).forEach(lauf);
    })(a.doc);
    stellen.forEach(function (x) {
      x.ort = 'aufbau';
      for (var i = 0; i < bereiche.length; i++) if (x.pos >= bereiche[i][0] && x.pos < bereiche[i][1]) {
        x.ort = bereiche[i][2];
        /* CDATA in svg/math (Zusatz 12): der Textknoten umfasst «<![CDATA[ … ]]>»; darin gibt es keine Entitäten */
        if (x.ort === 'text' && bereiche[i][3]) { var vor = text.slice(bereiche[i][0], x.pos), c0 = vor.lastIndexOf('<![CDATA['); if (c0 >= 0 && vor.indexOf(']]>', c0) < 0) x.ort = 'cdata'; }
        if (x.ort === 'text' || x.ort === 'attr') break;
      }
    });
  }
  /* Nr. 61 (wie Word und Browser): UTF-16 erkennen. Mit BOM (FF FE / FE FF) immer, ohne BOM nur am Muster (in den ersten 1024 Bytes ist
     mindestens jedes zweite Paar halb 0, die andere Hälfte nie). Gelesen streng (fatal); ungültig → wie bisher weiter (UTF-8, dann windows-1252). Rückweg: utf16() trifft die Bytes genau. */
  function utf16(s, le, bom) {
    var o = bom ? 2 : 0, r = new Uint8Array(o + 2 * s.length), i, c;
    if (bom) { r[0] = le ? 0xFF : 0xFE; r[1] = le ? 0xFE : 0xFF; }
    for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); r[o++] = le ? c & 255 : c >> 8; r[o++] = le ? c >> 8 : c & 255; }
    return r;
  }
  function utf16Art(b) {
    if (b.length >= 2 && b[0] === 0xFF && b[1] === 0xFE) return { zs: 'utf-16le', bom: true };
    if (b.length >= 2 && b[0] === 0xFE && b[1] === 0xFF) return { zs: 'utf-16be', bom: true };
    if (b.length < 4 || b.length % 2) return null;
    var n = Math.min(b.length, 1024), nullG = 0, nullU = 0;
    for (var i = 0; i < n; i += 2) { if (b[i] === 0) nullG++; if (b[i + 1] === 0) nullU++; }
    var paare = n / 2;
    if (nullG === 0 && nullU >= paare / 2) return { zs: 'utf-16le', bom: false };   // HTML ohne Nullbytes in UTF-8; in UTF-16 ist ASCII jedes zweite Byte 0
    if (nullU === 0 && nullG >= paare / 2) return { zs: 'utf-16be', bom: false };
    return null;
  }
  function liesUtf16(b) {
    var a = utf16Art(b);
    if (!a) return null;
    try { var t = new TextDecoder(a.zs, { fatal: true, ignoreBOM: true }).decode(a.bom ? b.subarray(2) : b); return { text: t, bom: a.bom, zeichensatz: a.zs }; } catch (e) { return null; }
  }
  function kodiere(text, zeichensatz, bom) {
    var s = String(text == null ? '' : text);   // text kommt ohne den BOM der Datei; ein zweiter BOM (Zusatz 8: EF BB BF EF BB BF) gehört zum Text und bleibt
    if (zeichensatz === 'utf-16le' || zeichensatz === 'utf-16be') return { bytes: utf16(s, zeichensatz === 'utf-16le', bom) };   // Nr. 61: jedes Zeichen darstellbar
    var kopf = bom ? [0xEF, 0xBB, 0xBF] : [];
    if (zeichensatz !== 'windows-1252') {
      var u = new TextEncoder().encode(s), r = new Uint8Array(kopf.length + u.length); r.set(kopf, 0); r.set(u, kopf.length);
      return { bytes: r };
    }
    var stellen = [], i, c;
    for (i = 0; i < s.length; i++) {
      c = s.codePointAt(i);
      if (byte1252(c) < 0) stellen.push({ pos: i, cp: c });
      if (c > 0xFFFF) i++;
    }
    if (stellen.length) {
      orte(s, stellen);
      var schlecht = stellen.filter(function (x) { return x.ort !== 'text' && x.ort !== 'attr'; });
      if (schlecht.length) {
        schlecht.forEach(function (x) { x.zeile = s.slice(0, x.pos).split('\n').length; x.zeichen = String.fromCodePoint(x.cp); });
        var e = schlecht[0];
        return { fehler: 'zeichen', stellen: schlecht,
          text: 'Nicht gespeichert: Das Zeichen «' + e.zeichen + '» (Zeile ' + e.zeile + ') steht in ' + (ORT_TEXT[e.ort] || 'der Datei') +
            '. Die Datei ist windows-1252, dort gibt es dieses Zeichen nicht, und an dieser Stelle hilft auch kein &#' + e.cp + ';.' +
            (schlecht.length > 1 ? ' (' + schlecht.length + ' solche Stellen.)' : '') + ' Ersetze das Zeichen dort, dann speichern.' };
      }
    }
    var out = kopf.slice(), k = 0;
    for (i = 0; i < s.length; i++) {
      c = s.codePointAt(i);
      if (k < stellen.length && stellen[k].pos === i) { var ent = '&#' + c + ';'; for (var j = 0; j < ent.length; j++) out.push(ent.charCodeAt(j)); k++; }
      else out.push(byte1252(c));
      if (c > 0xFFFF) i++;
    }
    return { bytes: new Uint8Array(out) };
  }
  /* Nr. 60/b12 (wie Word: kennt die Kodierung ein Zeichen nicht, fragt Word, in welcher Kodierung gespeichert wird): steht ein Zeichen ausserhalb
     windows-1252 in Skript/Stil/Kommentar, wird gefragt, ob die Datei als UTF-8 gespeichert wird. Dann beginnt sie mit dem UTF-8-BOM; der BOM
     geht im Browser jedem <meta charset> vor (HTML: Kodierung ermitteln, BOM zuerst), darum bleibt die Quelle unverändert, auch das meta.
     Abbrechen: nichts wird gespeichert (Rückgabe wie kodiere mit fehler 'zeichen'). Ohne LW.ui.frage: wie kodiere.
     kodiereMitFrage(text, zeichensatz, bom) -> Promise<{ bytes, utf8?: true } | { fehler: 'zeichen', … }> */
  var FRAGE_UTF8 = 'Als UTF-8 speichern?';
  function kodiereMitFrage(text, zeichensatz, bom) {
    var k = kodiere(text, zeichensatz, bom);
    if (k.bytes || !(LW.ui && LW.ui.frage)) return Promise.resolve(k);
    var e = k.stellen[0];
    return Promise.resolve(LW.ui.frage(FRAGE_UTF8, 'Das Zeichen «' + e.zeichen + '» (Zeile ' + e.zeile + ') steht in ' + (ORT_TEXT[e.ort] || 'der Datei') +
      '. Die Datei ist windows-1252; dort gibt es dieses Zeichen nicht, und an dieser Stelle hilft auch kein &#' + e.cp + ';.' +
      (k.stellen.length > 1 ? ' (' + k.stellen.length + ' solche Stellen.)' : '') +
      ' Als UTF-8 gespeichert bleibt alles erhalten: Die Datei beginnt dann mit der UTF-8-Kennung (BOM), die Browser vor <meta charset> lesen. Abbrechen speichert nichts.',
      'Als UTF-8 speichern', 'haupt')).then(function (ja) {
      if (!ja) return k;
      var u = kodiere(text, 'utf-8', true); u.utf8 = true; return u;
    });
  }
  /* nach gelungenem Schreiben in die Datei: das Dokument ist jetzt UTF-8 mit BOM */
  function wirdUtf8(doc) { doc.zeichensatz = 'utf-8'; doc.bom = true; if (doc.dateiPfad) doc.dateiBom = true; }

  /* ---------- Datei wählen (osascript); Abbruch -> null ---------- */
  function waehle() {
    var d;
    try { d = mussApp(); } catch (e) { return Promise.reject(e); }
    if (!d.childProcess || !d.childProcess.exec) return Promise.reject(fehler('keine-shell', 'Die App bietet keinen Befehlsaufruf.'));
    /* spawn wäre sauberer (Argumentliste), seine Rückgabe ist aber nicht gemessen; exec mit q() und fester Zeichenkette. */
    var skript = 'POSIX path of (choose file of type {"public.html"} with prompt "HTML-Datei wählen")';
    return Promise.resolve(d.childProcess.exec('osascript -e ' + q(skript), { timeout: 600000 })).then(function (r) {
      var out = String((r && r.stdout) || ''), err = String((r && r.stderr) || ''), code = r ? r.code : null;
      if (code !== 0 && code != null) {
        if (/-128/.test(err)) return null;   // Abbruch durch den Benutzer (gemessen: Exit 1 und «-128»)
        throw fehler('osascript', 'Die Dateiwahl ist fehlgeschlagen' + (err ? ': ' + err.trim() : '.'));
      }
      var pfad = out.replace(/\r?\n$/, '');   // osascript hängt ein Zeilenende an; sonst nichts abschneiden (Pfade dürfen auf Leerzeichen enden)
      return pfad ? pfad : null;
    });
  }

  function zeichensatzVon(b) { var u16 = liesUtf16(b); if (u16) return u16.zeichensatz; try { new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(b); return 'utf-8'; } catch (e) { return 'windows-1252'; } }
  /* ---------- lesen: {text, sha, bom, zeichensatz}; kein gültiges UTF-8 → windows-1252 (wie 48-import-html) ---------- */
  function lese(pfad) {
    var d;
    try { d = mussApp(); } catch (e) { return Promise.reject(e); }
    return d.fs.readFile(pfad).then(function (roh) {
      var b = bytesVon(roh), text, bom = hatBom(b), zs = 'utf-8', u16 = liesUtf16(b);
      if (u16) { text = u16.text; bom = u16.bom; zs = u16.zeichensatz; }
      else try { text = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(b); if (bom && text.charCodeAt(0) === 0xFEFF) text = text.slice(1); }
      catch (e) {
        zs = 'windows-1252'; text = new TextDecoder('windows-1252').decode(bom ? b.subarray(3) : b);
        /* Rückweg muss die Bytes genau treffen, sonst nicht öffnen (sollte nie eintreten; Schutz gegen eine andere Decoder-Tabelle) */
        var zurueck = kodiere(text, zs, bom);
        if (!zurueck.bytes || !gleichBytes(zurueck.bytes, b)) throw fehler('kein-utf8', 'Die Datei ist nicht UTF-8 und lässt sich nicht verlustfrei als windows-1252 lesen. Sie wird nicht geöffnet, damit nichts verfälscht wird.');
      }
      return sha256(b).then(function (s) { return { text: text, sha: s, bom: bom, zeichensatz: zs }; });
    });
  }

  /* ---------- schreiben ----------
     doc: { dateiPfad, dateiSha, dateiBom, zeichensatz } aus lese(); text: neuer Dateiinhalt (ohne BOM). Rückgabe {pfad, sha}; doc.dateiSha wird nachgeführt.
     windows-1252: Bytes über kodiere(); geht das nicht (Zeichen in Skript/Stil/Kommentar), fragt kodiereMitFrage, ob als UTF-8 (mit BOM) gespeichert wird;
     ja: geschrieben wird UTF-8, danach gilt doc.zeichensatz 'utf-8' und doc.dateiBom; abgebrochen: nichts geschrieben (Fehler 'zeichen'). */
  function stempel() { return new Date().toISOString().replace(/[:.]/g, '-'); }
  /* Rückgabe: Pfad der in diesem Aufruf neu angelegten Sicherung, sonst null. Gemerkt (gesichert) wird erst nach gelungenem Speichern. */
  function sicherungWeg(d, ziel) {
    var ordner = LW.app.ordner.sicherung;
    /* nur die eigene Datei: direkt im Sicherungsordner, Name <name>-<zeitstempel>-<sha8>.html */
    if (!ziel || ziel.indexOf(ordner + '/') !== 0 || ziel.slice(ordner.length + 1).indexOf('/') >= 0 || !/-[0-9a-f]{8}\.html$/.test(ziel) || !d.fs.rm) return Promise.resolve();
    return Promise.resolve().then(function () { return d.fs.rm(ziel); }).catch(function () {});
  }
  function sichern(d, pfad, plattenBytes, shaPlatte) {
    if (gesichert[pfad]) return Promise.resolve(null);
    var t = teile(pfad), nm = t.name.replace(/\.[^.]*$/, '') || 'Datei';
    var ordner = LW.app.ordner.sicherung, ziel = ordner + '/' + nm + '-' + stempel() + '-' + shaPlatte.slice(0, 8) + '.html';
    return d.fs.mkdir(ordner, { recursive: true }).then(function () { return d.fs.writeFile(ziel, plattenBytes); })
      .then(function () { return d.fs.readFile(ziel); })
      .then(function (z) {
        if (!gleichBytes(bytesVon(z), plattenBytes)) throw fehler('sicherung', 'Die Sicherung der Originaldatei liess sich nicht prüfen. Gespeichert wurde nichts.');
        return ziel;
      }).catch(function (e) { return sicherungWeg(d, ziel).then(function () { throw e; }); });
  }
  /* Schreibschutz: stat vor allem anderen; ohne stat oder ohne mode weiter wie bisher (vermutet: die echte API liefert mode). */
  function pruefeSchreibschutz(d, pfad) {
    if (!d.fs.stat) return Promise.resolve();
    return Promise.resolve().then(function () { return d.fs.stat(pfad); }).then(function (st) {
      if (st && typeof st.mode === 'number' && (st.mode & 0o200) === 0)
        throw fehler('schreibgeschuetzt', 'Die Datei ist schreibgeschützt. Gespeichert wurde nichts. Hebe den Schutz im Finder auf (Informationen → Freigabe & Zugriffsrechte) oder speichere eine Kopie.');
    }, function () { /* stat selbst gescheitert: weiter wie bisher, readFile meldet ein echtes Problem */ });
  }
  function schreibe(doc, text) {
    var d, pfad = doc && doc.dateiPfad;
    try { d = mussApp(); } catch (e) { return Promise.reject(e); }
    if (!pfad) return Promise.reject(fehler('kein-pfad', 'Zu diesem Dokument gehört keine Datei.'));
    var t = teile(pfad), temp = t.ordner + '/.' + t.name + '.lw-tmp', neu, neuSha, angelegt = null;
    var platte, shaPlatte, utf8 = false;
    return pruefeSchreibschutz(d, pfad).then(function () { return d.fs.readFile(pfad); }).then(function (r) {
      platte = bytesVon(r);
      return sha256(platte);
    }).then(function (sp) {
      shaPlatte = sp;
      if (!doc.dateiSha || sp !== doc.dateiSha) throw fehler('konflikt', 'Die Datei wurde ausserhalb des Werkzeugs verändert. Gespeichert wurde nichts.');
      /* Zusatz 13: ältere Dokumente ohne Feld zeichensatz – aus der (unveränderten, sha geprüft) Datei auf der Platte bestimmen, wie lese() */
      if (!doc.zeichensatz) doc.zeichensatz = zeichensatzVon(platte);
      return kodiereMitFrage(text, doc.zeichensatz, !!doc.dateiBom);
    }).then(function (k) {
      if (!k.bytes) { var fz = fehler('zeichen', k.text); fz.stellen = k.stellen; throw fz; }
      neu = k.bytes; utf8 = !!k.utf8;
      if (!utf8) return sichern(d, pfad, platte, shaPlatte);
      /* während der Rückfrage kann die Datei geändert worden sein: noch einmal prüfen */
      return d.fs.readFile(pfad).then(function (r) { return sha256(bytesVon(r)); }).then(function (s2) {
        if (s2 !== shaPlatte) throw fehler('konflikt', 'Die Datei wurde ausserhalb des Werkzeugs verändert. Gespeichert wurde nichts.');
        return sichern(d, pfad, platte, shaPlatte);
      });
    }).then(function (z) { angelegt = z; return sha256(neu); }).then(function (ns) {
      neuSha = ns;
      var ordnerName = t.ordner.slice(t.ordner.lastIndexOf('/') + 1) || t.ordner;
      return d.fs.writeFile(temp, neu).then(null, function (e) {
        var f = fehler('ordner-gesperrt', 'In diesem Ordner darf das Werkzeug nicht schreiben (' + ordnerName + '). Gespeichert wurde nichts.');
        f.detail = String((e && e.message) || e);
        throw f;
      }).then(function () { return d.fs.readFile(temp); }).then(function (z) { return sha256(bytesVon(z)); }).then(function (zs) {
        if (zs !== neuSha) throw fehler('zurueckgelesen', 'Die zwischengespeicherte Datei stimmt nicht mit dem Inhalt überein. Das Original blieb unberührt.');
        return d.fs.rename(temp, pfad);
      }).catch(function (e) {
        var weg = d.fs.rm ? Promise.resolve(d.fs.rm(temp)).catch(function () {}) : Promise.resolve();
        return weg.then(function () { throw e; });
      });
    }).then(function () { gesichert[pfad] = true; doc.dateiSha = neuSha; if (utf8) wirdUtf8(doc); return { pfad: pfad, sha: neuSha, utf8: utf8 }; },
      function (e) { return sicherungWeg(d, angelegt).then(function () { throw e; }); });
  }

  LW.hoDatei = { waehle: waehle, lese: lese, schreibe: schreibe, sha256: sha256, q: q, kodiere: kodiere, liesUtf16: liesUtf16, kodiereMitFrage: kodiereMitFrage, wirdUtf8: wirdUtf8, FRAGE_UTF8: FRAGE_UTF8,
    zuruecksetzen: function () { gesichert = {}; } };
})();
