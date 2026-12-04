/* == 43-pdfwerkstatt-kern.js: PDF-Werkstatt, Rechenteil (nur pdf-lib, ohne Oberfläche). Besitzer: Paket «pdfwerkstatt» ==
   Fremde PDFs bearbeiten im Browser. Jede Funktion bekommt die Bytes einer PDF-Datei und gibt NEUE Bytes zurück (Studio-Prinzip:
   neue Datei, nie überschreiben; das Original bleibt unverändert). Seitennummern sind 1-basiert.
   LW.pdfwerkstatt.kern: bereit, info, drehen, loeschen, neuordnen, herausziehen, zusammenfuegen, teilen, eigenschaften, lesezeichen,
   felderFuellen, feldErstellen, feldEntfernen, text, verlustBei.
   Dieses Modul braucht beim Laden nichts anderes aus LW ausser LW.ladeSkript (erst beim ersten Gebrauch). */
(function () {
  'use strict';
  var LW = window.LW, W = LW.pdfwerkstatt = LW.pdfwerkstatt || {}, K = W.kern = {};
  var URL_PDFLIB = 'lib/pdf-lib.min.js';
  function fehler(satz, code) { var e = new Error(satz); e.satz = satz; e.code = code || 'fehler'; return e; }
  K.fehler = fehler;
  K.bereit = function () {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return LW.ladeSkript(URL_PDFLIB).then(function () {
      if (!window.PDFLib) throw new Error('leer');
      return window.PDFLib;
    }, function () { throw fehler('Die Bibliothek für PDF-Dateien (pdf-lib) konnte nicht geladen werden. Lade die Seite neu und versuche es noch einmal.', 'bibliothek'); });
  };
  function L() { return window.PDFLib; }
  function name(s) { return L().PDFName.of(s); }

  /* ---------- Laden und Speichern ---------- */
  function lade(bytes) {
    return K.bereit().then(function () {
      var kopf = ''; for (var i = 0; i < Math.min(1024, bytes.length); i++) kopf += String.fromCharCode(bytes[i]);
      if (kopf.indexOf('%PDF-') < 0) throw fehler('Das ist keine PDF-Datei.', 'keine_pdf');
      return L().PDFDocument.load(bytes, { updateMetadata: false }).then(function (d) {
        var n = 0; try { n = d.getPageCount(); } catch (e) { throw fehler('Diese PDF-Datei lässt sich nicht lesen. Vielleicht ist sie beschädigt.', 'nicht_lesbar'); }
        if (!n) throw fehler('Diese PDF-Datei hat keine Seiten.', 'leer');
        return d;
      }, function (e) {
        if (e && /encrypt/i.test(String(e.name) + String(e.message))) {   // nacht/ablehnungen: öffnen mit Passwort (vorher: «Das geht hier nicht.»)
          return ladeVerschluesselt(bytes).then(function (d) {
            var n = 0; try { n = d.getPageCount(); } catch (x) { throw fehler('Diese PDF-Datei lässt sich nicht lesen. Vielleicht ist sie beschädigt.', 'nicht_lesbar'); }
            if (!n) throw fehler('Diese PDF-Datei hat keine Seiten.', 'leer');
            return d;
          }, function (x) { if (x && x.satz) throw x; throw fehler('Diese verschlüsselte PDF-Datei lässt sich nicht lesen. Vielleicht ist sie beschädigt.', 'nicht_lesbar'); });
        }
        throw fehler('Diese PDF-Datei lässt sich nicht lesen. Vielleicht ist sie beschädigt.', 'nicht_lesbar');
      });
    });
  }
  K.lade = lade;
  /* ---------- Passwortschutz (nacht/ablehnungen): verschlüsselte PDF öffnen, bearbeiten und wieder verschlüsselt speichern, wie Acrobat/Word ----------
     pdf-lib kann nicht entschlüsseln. Hier: Standard-Sicherheit der PDF-Norm (ISO 32000) für RC4 40/128 Bit (R2–R4), AES-128 (V4/AESV2) und
     AES-256 (R5/R6, AESV3). Ablauf: (1) Verschlüsselungs-Wörterbuch und /ID lesen (Objektströme übersprungen), (2) Schlüssel aus dem Passwort
     ('' zuerst: Dateien nur mit Rechte-Passwort öffnen ohne Frage; sonst die in dieser Sitzung eingegebenen Passwörter, als Benutzer- oder Besitzerpasswort),
     (3) neu laden, dabei Objektströme vor dem Lesen entschlüsseln, danach alle Zeichenketten und Ströme der Objekte entschlüsseln.
     Beim Speichern wird mit demselben Schlüssel wieder verschlüsselt (gleiches /Encrypt, gleiche /ID); danach steht im Speicher wieder der Klartext. */
  var S_PAD = [0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41, 0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08, 0x2E, 0x2E, 0x00, 0xB6, 0xD0, 0x68, 0x3E, 0x80, 0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A];
  K.passwoerter = [];   // in dieser Sitzung eingegeben (nur im Speicher)
  K.passwortMerken = function (pw) { pw = String(pw == null ? '' : pw); if (K.passwoerter.indexOf(pw) < 0) K.passwoerter.push(pw); };
  function md5(d) {   // RFC 1321, d: Uint8Array -> Uint8Array(16)
    var n = d.length, l = ((n + 8) >> 6) + 1, w = new Int32Array(l * 16), i;
    for (i = 0; i < n; i++) w[i >> 2] |= d[i] << ((i % 4) * 8);
    w[n >> 2] |= 0x80 << ((n % 4) * 8); w[l * 16 - 2] = n * 8; w[l * 16 - 1] = Math.floor(n / 0x20000000);
    var S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], T = [], a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    for (i = 0; i < 64; i++) T[i] = (Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
    for (var k = 0; k < l * 16; k += 16) {
      var A = a0, B = b0, C = c0, D = d0;
      for (i = 0; i < 64; i++) {
        var f, g, r = i >> 4;
        if (r === 0) { f = (B & C) | (~B & D); g = i; } else if (r === 1) { f = (D & B) | (~D & C); g = (5 * i + 1) % 16; } else if (r === 2) { f = B ^ C ^ D; g = (3 * i + 5) % 16; } else { f = C ^ (B | ~D); g = (7 * i) % 16; }
        var t = D; D = C; C = B; var x = (A + f + T[i] + w[k + g]) | 0, s = S[r * 4 + (i % 4)]; B = (B + ((x << s) | (x >>> (32 - s)))) | 0; A = t;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    var o = new Uint8Array(16);[a0, b0, c0, d0].forEach(function (v, j) { for (var b = 0; b < 4; b++) o[j * 4 + b] = (v >>> (8 * b)) & 255; });
    return o;
  }
  K.md5 = md5;
  function rc4(key, d) { var s = [], i, j = 0, t, o = new Uint8Array(d.length); for (i = 0; i < 256; i++) s[i] = i; for (i = 0; i < 256; i++) { j = (j + s[i] + key[i % key.length]) & 255; t = s[i]; s[i] = s[j]; s[j] = t; } i = j = 0; for (var k = 0; k < d.length; k++) { i = (i + 1) & 255; j = (j + s[i]) & 255; t = s[i]; s[i] = s[j]; s[j] = t; o[k] = d[k] ^ s[(s[i] + s[j]) & 255]; } return o; }
  function cat() { var l = 0, i; for (i = 0; i < arguments.length; i++) l += arguments[i].length; var o = new Uint8Array(l), p = 0; for (i = 0; i < arguments.length; i++) { o.set(arguments[i], p); p += arguments[i].length; } return o; }
  function gleichB(a, b, n) { for (var i = 0; i < n; i++) if (a[i] !== b[i]) return false; return true; }
  function sub() { if (!(window.crypto && window.crypto.subtle)) throw fehler('Diese PDF-Datei ist mit AES verschlüsselt; dem Browser fehlt hier die Verschlüsselung (nur über https oder in der App).', 'krypto'); return window.crypto.subtle; }
  function sha(n, d) { return sub().digest('SHA-' + n, d).then(function (x) { return new Uint8Array(x); }); }
  function aesKey(k, art) { return sub().importKey('raw', k, { name: 'AES-CBC' }, false, [art]); }
  function aesEnc(k, iv, d) { return aesKey(k, 'encrypt').then(function (ck) { return sub().encrypt({ name: 'AES-CBC', iv: iv }, ck, d); }).then(function (x) { return new Uint8Array(x); }); }
  function aesEncRoh(k, iv, d) { return aesEnc(k, iv, d).then(function (x) { return x.slice(0, d.length); }); }   // ohne Auffüllen (d ist ein Vielfaches von 16)
  function aesDec(k, iv, d) { return aesKey(k, 'decrypt').then(function (ck) { return sub().decrypt({ name: 'AES-CBC', iv: iv }, ck, d); }).then(function (x) { return new Uint8Array(x); }); }
  function aesDecRoh(k, iv, d) {   // ohne Auffüllen: einen gültigen Auffüll-Block anhängen (seine Verschlüsselung mit dem letzten Block als IV)
    var letzt = d.length >= 16 ? d.slice(d.length - 16) : iv, pad = new Uint8Array(16).fill(16);
    return aesEnc(k, letzt, pad).then(function (c) { return aesDec(k, iv, cat(d, c.slice(0, 16))); });
  }
  function bytesVon(o) { var L_ = L(); if (o instanceof L_.PDFString || o instanceof L_.PDFHexString) return o.asBytes(); return null; }
  function zahlVon(o, std) { var v = o && o.asNumber ? o.asNumber() : NaN; return isNaN(v) ? std : v; }
  function nameVon(o) { return o && o.asString ? o.asString().replace(/^\//, '') : o && o.toString ? String(o.toString()).replace(/^\//, '') : ''; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function latin(s) { var o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i) & 255; return o; }
  function pad32(pw) { var p = latin(pw).slice(0, 32); return cat(p, new Uint8Array(S_PAD).slice(0, 32 - p.length)); }
  /* Schutzangaben aus dem Verschlüsselungs-Wörterbuch */
  function schutzLies(pdf) {
    var ctx = pdf.context, enc = ctx.trailerInfo.Encrypt; if (!enc) return null;
    var e = enc instanceof L().PDFRef ? ctx.lookup(enc) : enc, g = function (k) { return e.get(name(k)); };
    var filt = nameVon(g('Filter')); if (filt && filt !== 'Standard') throw fehler('Diese PDF-Datei ist mit einem Zertifikat oder einem fremden Verfahren («' + filt + '») geschützt. Öffnen geht nur mit diesem Verfahren (z. B. in Acrobat mit dem Zertifikat).', 'schutz_fremd');
    var V = zahlVon(g('V'), 0), R = zahlVon(g('R'), 2), Lg = zahlVon(g('Length'), 40), stm = 'V2', str = 'V2', cf = g('CF');
    function cfm(nm) { if (!nm || nm === 'Identity') return 'Identity'; var d = cf && cf.get ? cf.get(name(nm)) : null; var m = d && d.get ? nameVon(d.get(name('CFM'))) : 'V2'; if (d && d.get && d.get(name('Length'))) Lg = Math.max(Lg, zahlVon(d.get(name('Length')), 0) * (zahlVon(d.get(name('Length')), 0) <= 32 ? 8 : 1)); return m || 'V2'; }
    if (V >= 4) { stm = cfm(nameVon(g('StmF')) || 'Identity'); str = cfm(nameVon(g('StrF')) || 'Identity'); }
    var id = ctx.trailerInfo.ID, id0 = new Uint8Array(0); if (id && id.get) { var x = id.get(0); id0 = bytesVon(x) || id0; }
    var em = g('EncryptMetadata'), encMeta = !(em && em.asBoolean && em.asBoolean() === false) && String(em) !== 'false';
    return { ref: enc instanceof L().PDFRef ? enc : null, V: V, R: R, n: V === 1 ? 5 : Math.min(16, Math.max(5, Lg / 8)), stm: stm, str: str, O: bytesVon(g('O')), U: bytesVon(g('U')), OE: bytesVon(g('OE')), UE: bytesVon(g('UE')),
      P: zahlVon(g('P'), 0), id0: id0, encMeta: encMeta };
  }
  function schluesselR4(s, pwPad) {   // Algorithmus 2
    var p = s.P >>> 0, pb = new Uint8Array([p & 255, (p >>> 8) & 255, (p >>> 16) & 255, (p >>> 24) & 255]);
    var h = md5(cat(pwPad, s.O.slice(0, 32), pb, s.id0, s.R >= 4 && !s.encMeta ? new Uint8Array([255, 255, 255, 255]) : new Uint8Array(0)));
    if (s.R >= 3) for (var i = 0; i < 50; i++) h = md5(h.slice(0, s.n));
    return h.slice(0, s.n);
  }
  function benutzerPruefR4(s, k) {   // Algorithmus 4/5
    if (s.R === 2) return gleichB(rc4(k, new Uint8Array(S_PAD)), s.U, 32);
    var x = rc4(k, md5(cat(new Uint8Array(S_PAD), s.id0)));
    for (var i = 1; i <= 19; i++) x = rc4(k.map(function (b) { return b ^ i; }), x);
    return gleichB(x, s.U, 16);
  }
  function besitzerZuBenutzer(s, pw) {   // Algorithmus 7: aus dem Besitzerpasswort das (aufgefüllte) Benutzerpasswort
    var h = md5(pad32(pw)); if (s.R >= 3) for (var i = 0; i < 50; i++) h = md5(h); var k = h.slice(0, s.n), x = s.O.slice(0, 32);
    if (s.R === 2) return rc4(k, x);
    for (var j = 19; j >= 0; j--) x = rc4(k.map(function (b) { return b ^ j; }), x);
    return x;
  }
  function hash2B(pw, salz, udata, R) {   // Algorithmus 2.B (R6), für R5 einfach SHA-256
    var start = cat(pw, salz, udata);
    if (R === 5) return sha(256, start);
    return sha(256, start).then(function (K0) {
      var Kx = K0, i = 0;
      function runde() {
        var eins = cat(pw, Kx, udata), K1 = new Uint8Array(eins.length * 64); for (var r = 0; r < 64; r++) K1.set(eins, r * eins.length);
        return aesEncRoh(Kx.slice(0, 16), Kx.slice(16, 32), K1).then(function (E) {
          var sm = 0; for (var b = 0; b < 16; b++) sm += E[b];
          return sha([256, 384, 512][sm % 3], E).then(function (n) { Kx = n; i++; if (i < 64 || E[E.length - 1] > i - 32) return runde(); return Kx.slice(0, 32); });
        });
      }
      return runde();
    });
  }
  function schluesselR6(s, pw) {   // Algorithmus 2.A: Benutzer- oder Besitzerpasswort -> Dateischlüssel oder null
    var p = utf8(String(pw).normalize ? String(pw).normalize('NFKC') : String(pw)).slice(0, 127), U = s.U.slice(0, 48), O = s.O.slice(0, 48), null16 = new Uint8Array(16);
    return hash2B(p, O.slice(32, 40), U, s.R).then(function (h) {
      if (gleichB(h, O, 32)) return hash2B(p, O.slice(40, 48), U, s.R).then(function (z) { return aesDecRoh(z, null16, s.OE.slice(0, 32)); });
      return hash2B(p, U.slice(32, 40), new Uint8Array(0), s.R).then(function (h2) {
        if (!gleichB(h2, U, 32)) return null;
        return hash2B(p, U.slice(40, 48), new Uint8Array(0), s.R).then(function (z) { return aesDecRoh(z, null16, s.UE.slice(0, 32)); });
      });
    });
  }
  function schluesselMit(s, pw) {   // -> Promise<Uint8Array|null>
    if (s.R >= 5) return schluesselR6(s, pw);
    var k = schluesselR4(s, pad32(pw)); if (benutzerPruefR4(s, k)) return Promise.resolve(k);
    var k2 = schluesselR4(s, besitzerZuBenutzer(s, pw)); return Promise.resolve(benutzerPruefR4(s, k2) ? k2 : null);
  }
  function objSchluessel(s, ref, aes) {   // Algorithmus 1
    if (s.R >= 5) return s.key;
    var nr = ref.objectNumber, gen = ref.generationNumber;
    var h = md5(cat(s.key, new Uint8Array([nr & 255, (nr >> 8) & 255, (nr >> 16) & 255, gen & 255, (gen >> 8) & 255]), aes ? new Uint8Array([0x73, 0x41, 0x6C, 0x54]) : new Uint8Array(0)));
    return h.slice(0, Math.min(s.n + 5, 16));
  }
  function ent(s, ref, d, art) {   // art 'stm' | 'str' -> Promise<Uint8Array>
    var m = s[art]; if (m === 'Identity') return Promise.resolve(d);
    var aes = m === 'AESV2' || m === 'AESV3', k = objSchluessel(s, ref, aes);
    if (!aes) return Promise.resolve(rc4(k, d));
    if (d.length < 32 || d.length % 16) return Promise.resolve(d.length < 16 ? new Uint8Array(0) : d.slice(16));
    return aesDec(k, d.slice(0, 16), d.slice(16)).then(null, function () { return aesDecRoh(k, d.slice(0, 16), d.slice(16)); });
  }
  function ver(s, ref, d, art) {
    var m = s[art]; if (m === 'Identity') return Promise.resolve(d);
    var aes = m === 'AESV2' || m === 'AESV3', k = objSchluessel(s, ref, aes);
    if (!aes) return Promise.resolve(rc4(k, d));
    var iv = window.crypto.getRandomValues(new Uint8Array(16));
    return aesEnc(k, iv, d).then(function (c) { return cat(iv, c); });
  }
  /* alle Zeichenketten und Ströme eines Objekts umrechnen (f: ent oder ver); merke = [] sammelt Rückgängig-Schritte */
  function wandle(s, ref, obj, f, merke) {
    var L_ = L(), auftraege = [];
    function str(parent, key, o) {
      auftraege.push(f(s, ref, o.asBytes(), 'str').then(function (b) {
        var hex = ''; for (var i = 0; i < b.length; i++) hex += (b[i] < 16 ? '0' : '') + b[i].toString(16);
        var neu = L_.PDFHexString.of(hex); if (merke) merke.push([parent, key, o]);
        if (parent instanceof L_.PDFArray) parent.set(key, neu); else parent.set(key, neu);
      }));
    }
    function geh(o, parent, key) {
      if (o instanceof L_.PDFString || o instanceof L_.PDFHexString) { if (parent) str(parent, key, o); return; }
      if (o instanceof L_.PDFDict) { o.entries().forEach(function (p) { geh(p[1], o, p[0]); }); return; }
      if (o instanceof L_.PDFArray) { for (var i = 0; i < o.size(); i++) geh(o.get(i), o, i); return; }
      if (o instanceof L_.PDFRawStream) {
        geh(o.dict, null, null);
        var typ = nameVon(o.dict.get(name('Type'))); if (typ === 'XRef' || (typ === 'Metadata' && !s.encMeta)) return;
        auftraege.push(f(s, ref, o.contents, 'stm').then(function (b) { if (merke) merke.push([o, 'contents', o.contents]); o.contents = b; o.dict.set(name('Length'), L_.PDFNumber.of(b.length)); }));
        return;
      }
      if (o instanceof L_.PDFStream && o.dict) geh(o.dict, null, null);
    }
    geh(obj, null, null);
    return Promise.all(auftraege);
  }
  /* pdf-lib für die Dauer eines Ladens anpassen: oben gelesene Objekte merken; Objektströme entschlüsseln (s gesetzt) oder überspringen (s null) */
  var schutzKette = Promise.resolve();
  function ladeMitSchutz(bytes, s) {
    var L_ = L(), P = L_.PDFParser.prototype, OS = L_.PDFObjectStreamParser, kopfAlt = P.parseIndirectObjectHeader, osAlt = OS.forStream, oben = [], letzte = null;
    P.parseIndirectObjectHeader = function () { var r = kopfAlt.apply(this, arguments); letzte = r; oben.push(r); return r; };
    OS.forStream = function (st) {
      var ref = letzte, args = arguments;
      return { parseIntoContext: function () {
        if (!s) return Promise.resolve();
        return ent(s, ref, st.contents, 'stm').then(function (b) { st.contents = b; return osAlt.apply(OS, args).parseIntoContext(); });
      } };
    };
    function zurueck() { P.parseIndirectObjectHeader = kopfAlt; OS.forStream = osAlt; }
    var p = L_.PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true });
    return p.then(function (d) { zurueck(); d.lwOben = oben; return d; }, function (e) { zurueck(); throw e; });
  }
  function ladeVerschluesselt(bytes) {
    var lauf = schutzKette.then(function () {
      return ladeMitSchutz(bytes, null).then(function (d0) {
        var s = schutzLies(d0); if (!s) return d0;
        if (!s.O || !s.U || (s.R >= 5 && (!s.OE || !s.UE))) throw fehler('Das Verschlüsselungs-Wörterbuch der PDF-Datei ist unvollständig. Sie lässt sich nicht öffnen.', 'nicht_lesbar');
        var liste = [''].concat(K.passwoerter.filter(function (x) { return x !== ''; })), i = 0;
        function versuch() {
          if (i >= liste.length) throw fehler('Diese PDF-Datei ist mit einem Passwort geschützt. Bitte das Passwort eingeben.', 'passwort');
          return schluesselMit(s, liste[i++]).then(function (k) { return k ? k : versuch(); });
        }
        return versuch().then(function (k) {
          s.key = k;
          return ladeMitSchutz(bytes, s).then(function (d) {
            var encRef = s.ref ? s.ref.toString() : '', gesehen = {}, alle = [];
            d.lwOben.forEach(function (r) { var t = r.toString(); if (t === encRef || gesehen[t]) return; gesehen[t] = 1; var o = d.context.lookup(r); if (o) alle.push(wandle(s, r, o, ent, null)); });
            return Promise.all(alle).then(function () { d.lwSchutz = s; return d; });
          });
        });
      });
    });
    schutzKette = lauf.then(null, function () {});
    return lauf;
  }
  /* vor dem Speichern verschlüsseln, nach dem Speichern den Klartext zurück */
  function speichereGeschuetzt(pdf, speichern) {
    var s = pdf.lwSchutz; if (!s) return speichern();
    var merke = [], encRef = s.ref ? s.ref.toString() : '', alle = [];
    pdf.context.enumerateIndirectObjects().forEach(function (p) { if (p[0].toString() !== encRef) alle.push(wandle(s, p[0], p[1], ver, merke)); });
    function zurueck() { for (var i = merke.length - 1; i >= 0; i--) { var m = merke[i]; if (m[1] === 'contents') { m[0].contents = m[2]; m[0].dict.set(name('Length'), L().PDFNumber.of(m[2].length)); } else m[0].set(m[1], m[2]); } }
    return Promise.all(alle).then(function () { return speichern(); }).then(function (b) { zurueck(); return b; }, function (e) { zurueck(); throw e; });
  }
  /* Alles, was von der Katalogwurzel und der Info aus nicht mehr erreichbar ist, fliegt raus (sonst bliebe der Inhalt gelöschter Seiten in der Datei).
     «gesperrt»: Verweise auf entfernte Seiten werden nicht verfolgt (ein Verweis ins Leere gilt in PDF als null). */
  function aufraeumen(pdf, gesperrt) {
    var ctx = pdf.context, L_ = L(), erreicht = {}, stapel = [], sperr = {};
    (gesperrt || []).forEach(function (r) { sperr[r.toString()] = true; });
    function nimm(o) {
      if (o instanceof L_.PDFRef) {
        var k = o.toString(); if (erreicht[k] || sperr[k]) return;
        erreicht[k] = true; stapel.push(ctx.lookup(o)); return;
      }
      stapel.push(o);
    }
    nimm(ctx.trailerInfo.Root); if (ctx.trailerInfo.Info) nimm(ctx.trailerInfo.Info); if (ctx.trailerInfo.Encrypt) nimm(ctx.trailerInfo.Encrypt);   // Encrypt: nacht/ablehnungen
    while (stapel.length) {
      var o = stapel.pop();
      if (o instanceof L_.PDFDict) { o.entries().forEach(function (p) { nimm(p[1]); }); }
      else if (o instanceof L_.PDFArray) { for (var i = 0; i < o.size(); i++) nimm(o.get(i)); }
      else if (o && o.dict instanceof L_.PDFDict) { o.dict.entries().forEach(function (p) { nimm(p[1]); }); }
    }
    ctx.enumerateIndirectObjects().forEach(function (p) { if (!erreicht[p[0].toString()]) ctx.delete(p[0]); });
  }
  function speichere(pdf, gesperrt) {
    try { pdf.setModificationDate(new Date()); } catch (e) { /* egal */ }
    aufraeumen(pdf, gesperrt);
    return speichereGeschuetzt(pdf, function () { return pdf.save({ useObjectStreams: false }); });   // nacht/ablehnungen: Schutz bleibt
  }
  /* Vorlesestruktur (getaggtes PDF): bleibt bei Drehen und Verschieben, geht bei Löschen, Herausziehen, Zusammenfügen und Teilen verloren
     und wird dann GANZ entfernt, damit kein Baum mit Verweisen auf fehlende Seiten bleibt (wie im Studio). */
  K.verlustBei = { loeschen: 1, herausziehen: 1, zusammenfuegen: 1, teilen: 1 };
  function strukturEntfernen(pdf) {
    pdf.catalog.delete(name('StructTreeRoot')); pdf.catalog.delete(name('MarkInfo'));
    pdf.context.enumerateIndirectObjects().forEach(function (p) {
      var o = p[1]; if (!(o instanceof L().PDFDict)) return;
      o.delete(name('StructParents')); o.delete(name('StructParent'));
    });
  }
  function hatStruktur(pdf) { return !!pdf.catalog.get(name('StructTreeRoot')); }
  function seitenListe(pdf, nummern, ok) {
    var n = pdf.getPageCount();
    if (!Array.isArray(nummern) || !nummern.length) throw fehler('Wähle zuerst mindestens eine Seite.', 'ungueltig');
    var s = {}; nummern.forEach(function (x) {
      if (typeof x !== 'number' || x % 1 || x < 1 || x > n) throw fehler('Diese Seite gibt es nicht.', 'ungueltig');
      s[x] = true;
    });
    return Object.keys(s).map(Number).sort(function (a, b) { return a - b; });
  }

  /* ---------- Lesezeichen (Gliederung) ---------- */
  function seitenRefs(pdf) { var m = {}; pdf.getPages().forEach(function (p, i) { m[p.ref.toString()] = i + 1; }); return m; }
  function benannt(pdf, schluessel) {
    var L_ = L(), kat = pdf.catalog, s = schluessel instanceof L_.PDFString || schluessel instanceof L_.PDFHexString ? schluessel.decodeText() : (schluessel instanceof L_.PDFName ? schluessel.decodeText() : null);
    if (s == null) return null;
    var d = kat.lookupMaybe(name('Dests'), L_.PDFDict);
    if (d) { var v = d.lookup(name(s)); if (v) return v; }
    var names = kat.lookupMaybe(name('Names'), L_.PDFDict), baum = names && names.lookupMaybe(name('Dests'), L_.PDFDict);
    function suche(k, tiefe) {
      if (!k || tiefe > 12) return null;
      var arr = k.lookupMaybe(name('Names'), L_.PDFArray);
      if (arr) for (var i = 0; i + 1 < arr.size(); i += 2) { var kk = arr.lookup(i); if ((kk instanceof L_.PDFString || kk instanceof L_.PDFHexString) && kk.decodeText() === s) return arr.lookup(i + 1); }
      var kids = k.lookupMaybe(name('Kids'), L_.PDFArray);
      if (kids) for (var j = 0; j < kids.size(); j++) { var r = suche(kids.lookup(j, L_.PDFDict), tiefe + 1); if (r) return r; }
      return null;
    }
    return suche(baum, 0);
  }
  function zielSeite(pdf, ziel, refs) {
    var L_ = L();
    if (ziel instanceof L_.PDFDict) ziel = ziel.lookup(name('D'));
    if (ziel instanceof L_.PDFName || ziel instanceof L_.PDFString || ziel instanceof L_.PDFHexString) { ziel = benannt(pdf, ziel); if (ziel instanceof L_.PDFDict) ziel = ziel.lookup(name('D')); }
    if (ziel instanceof L_.PDFArray && ziel.size()) { var r = ziel.get(0); if (r instanceof L_.PDFRef) return refs[r.toString()] || null; }
    return null;
  }
  /* -> [{ ebene, titel, seite }]; seite null, wenn das Ziel keine Seite dieser Datei ist (Link nach aussen u. a.) */
  function lesezeichenLesen(pdf) {
    var L_ = L(), o = pdf.catalog.lookupMaybe(name('Outlines'), L_.PDFDict), aus = [], refs = seitenRefs(pdf), besucht = {}, n = 0;
    if (!o) return aus;
    function geh(ref, ebene) {
      while (ref && n < 5000) {
        var k = ref instanceof L_.PDFRef ? ref.toString() : null; if (k) { if (besucht[k]) return; besucht[k] = 1; }
        var it = pdf.context.lookup(ref, L_.PDFDict); if (!it) return; n++;
        var t = it.lookup(name('Title')), titel = t && t.decodeText ? t.decodeText() : '';
        var ziel = it.lookup(name('Dest')); if (!ziel) { var a = it.lookupMaybe(name('A'), L_.PDFDict); if (a) ziel = a.lookup(name('D')); }
        var seite = null; try { seite = zielSeite(pdf, ziel, refs); } catch (e) { seite = null; }
        aus.push({ ebene: ebene, titel: titel, seite: seite });
        var kind = it.get(name('First')); if (kind && ebene < 12) geh(kind, ebene + 1);
        ref = it.get(name('Next'));
      }
    }
    geh(o.get(name('First')), 1);
    return aus;
  }
  /* schreibt die ganze Liste neu (ebene 1 bis 12, seite 1-basiert). Ziele ausserhalb der Datei werden dabei nicht mitgeschrieben. */
  function lesezeichenSchreiben(pdf, liste) {
    var L_ = L(), ctx = pdf.context, seiten = pdf.getPages();
    pdf.catalog.delete(name('Outlines'));
    liste = (liste || []).filter(function (z) { return z.seite >= 1 && z.seite <= seiten.length; });
    if (!liste.length) return;
    var knoten = liste.map(function (z) {
      var d = ctx.obj({ Title: L_.PDFHexString.fromText(String(z.titel || '')), Dest: [seiten[z.seite - 1].ref, name('XYZ'), null, null, null] });
      return { z: z, dict: d, ref: ctx.register(d), kinder: [], eltern: null };
    });
    var wurzel = { kinder: [] }, stapel = [{ ebene: 0, k: wurzel }];
    knoten.forEach(function (kn) {
      var e = Math.max(1, Math.min(12, kn.z.ebene | 0 || 1));
      while (stapel.length > 1 && stapel[stapel.length - 1].ebene >= e) stapel.pop();
      if (e > stapel[stapel.length - 1].ebene + 1) e = stapel[stapel.length - 1].ebene + 1;   // keine Sprünge in der Tiefe
      var el = stapel[stapel.length - 1].k; kn.eltern = el; el.kinder.push(kn); stapel.push({ ebene: e, k: kn });
    });
    var outRef = ctx.nextRef(); ctx.assign(outRef, ctx.obj({}));
    function nachkommen(k) { return k.kinder.reduce(function (s, c) { return s + 1 + nachkommen(c); }, 0); }
    function verbinde(k, elternRef) {
      k.kinder.forEach(function (c, i) {
        c.dict.set(name('Parent'), elternRef);
        if (i > 0) c.dict.set(name('Prev'), k.kinder[i - 1].ref);
        if (i < k.kinder.length - 1) c.dict.set(name('Next'), k.kinder[i + 1].ref);
        if (c.kinder.length) { c.dict.set(name('First'), c.kinder[0].ref); c.dict.set(name('Last'), c.kinder[c.kinder.length - 1].ref); c.dict.set(name('Count'), ctx.obj(nachkommen(c))); }
        verbinde(c, c.ref);
      });
    }
    verbinde(wurzel, outRef);
    var od = ctx.lookup(outRef);
    od.set(name('Type'), name('Outlines')); od.set(name('First'), wurzel.kinder[0].ref); od.set(name('Last'), wurzel.kinder[wurzel.kinder.length - 1].ref);
    od.set(name('Count'), ctx.obj(nachkommen(wurzel)));
    pdf.catalog.set(name('Outlines'), outRef);
  }
  function lesezeichenBereinigen(pdf, entfernt) {   // entfernt: Menge der Seitenrefs, die wegfallen
    var L_ = L(), refs = seitenRefs(pdf), liste = lesezeichenLesen(pdf), weg = false;
    // Ziele, die auf entfernte Seiten zeigten, lesen sich als null (die Refs sind schon aus dem Seitenbaum): dann entfallen sie
    var neu = [], tot = [];
    liste.forEach(function (z) {
      while (tot.length && tot[tot.length - 1] >= z.ebene) tot.pop();
      if (z.seite == null) { tot.push(z.ebene); weg = true; return; }
      neu.push({ ebene: z.ebene - tot.length, titel: z.titel, seite: z.seite });
    });
    if (weg) lesezeichenSchreiben(pdf, neu);
  }

  /* ---------- Formularfelder ---------- */
  function feldArt(f) {
    var C = L();
    if (f instanceof C.PDFTextField) return 'text'; if (f instanceof C.PDFCheckBox) return 'kaestchen'; if (f instanceof C.PDFDropdown) return 'auswahl';
    if (f instanceof C.PDFOptionList) return 'liste'; if (f instanceof C.PDFRadioGroup) return 'option'; if (f instanceof C.PDFButton) return 'knopf';
    if (f instanceof C.PDFSignature) return 'unterschrift'; return 'andere';
  }
  /* Felder seitenweise, in Reihenfolge der Anmerkungen: [{ feld, seite, widget }] */
  function felderListe(pdf) {
    var form; try { form = pdf.getForm(); } catch (e) { return []; }
    var karte = new Map(), aus = [], gesehen = new Set();
    var alle = form.getFields();
    alle.forEach(function (f) { f.acroField.getWidgets().forEach(function (w) { karte.set(w.dict, f); }); });
    pdf.getPages().forEach(function (p, i) {
      var an = p.node.Annots(); if (!an) return;
      for (var j = 0; j < an.size(); j++) {
        var d = an.lookup(j, L().PDFDict); var f = d && karte.get(d);
        if (f && !gesehen.has(f)) { gesehen.add(f); aus.push({ feld: f, seite: i + 1, dict: d }); }
      }
    });
    alle.forEach(function (f) { if (!gesehen.has(f)) aus.push({ feld: f, seite: null }); });
    return aus;
  }
  function feldWert(f, art) {
    try {
      if (art === 'text') return f.getText() || '';
      if (art === 'kaestchen') return f.isChecked();
      if (art === 'auswahl' || art === 'liste') return (f.getSelected() || [])[0] || '';
      if (art === 'option') return f.getSelected() || '';
    } catch (e) { /* ein Feld mit kaputtem Wert bleibt leer */ }
    return art === 'kaestchen' ? false : '';
  }
  function feldInfos(pdf) {
    return felderListe(pdf).map(function (e, i) {
      var art = feldArt(e.feld), z = { index: i, name: e.feld.getName(), art: art, seite: e.seite, wert: feldWert(e.feld, art) };
      try { if (art === 'auswahl' || art === 'liste' || art === 'option') z.optionen = e.feld.getOptions(); } catch (x) { z.optionen = []; }
      z.fuellbar = art === 'text' || art === 'kaestchen' || art === 'auswahl' || art === 'liste' || art === 'option';
      return z;
    });
  }
  function formatName(w, h) {
    var a = Math.min(w, h), b = Math.max(w, h), liste = [['A3', 842, 1191], ['A4', 595, 842], ['A5', 420, 595], ['A6', 298, 420], ['Letter', 612, 792], ['Legal', 612, 1008]], r = null;
    liste.forEach(function (f) { if (!r && Math.abs(a - f[1]) <= 3 && Math.abs(b - f[2]) <= 3) r = f[0]; });
    return r ? r + (w > h + 3 ? ' quer' : '') : Math.round(w / 72 * 25.4) + ' × ' + Math.round(h / 72 * 25.4) + ' mm';
  }
  K.formatName = formatName;

  /* ---------- Öffentliche Funktionen ---------- */
  /* -> { seiten, masse: [[b, h] in Punkt, mit Drehung], drehung: [0|90|180|270], formate, titel, autor, vorlesestruktur, lesezeichen, felder } */
  K.info = function (bytes) {
    return lade(bytes).then(function (pdf) {
      var masse = [], drehung = [];
      pdf.getPages().forEach(function (p) {
        var s = p.getSize(), r = ((p.getRotation().angle % 360) + 360) % 360;
        masse.push(r === 90 || r === 270 ? [s.height, s.width] : [s.width, s.height]); drehung.push(r);
      });
      return { seiten: pdf.getPageCount(), masse: masse, drehung: drehung, formate: masse.map(function (m) { return formatName(m[0], m[1]); }),
        titel: pdf.getTitle() || '', autor: pdf.getAuthor() || '', vorlesestruktur: hatStruktur(pdf),
        verschluesselt: pdf.isEncrypted, lesezeichen: lesezeichenLesen(pdf), felder: feldInfos(pdf) };
    });
  };
  /* grad: 90 (rechts herum) oder -90 (links herum) */
  K.drehen = function (bytes, seiten, grad) {
    return lade(bytes).then(function (pdf) {
      var G = L().degrees; grad = grad === -90 ? 270 : grad === 180 ? 180 : 90;
      seitenListe(pdf, seiten).forEach(function (n) { var p = pdf.getPage(n - 1); p.setRotation(G((((p.getRotation().angle + grad) % 360) + 360) % 360)); });
      return speichere(pdf);
    });
  };
  function behalte(pdf, behalten) {   // behalten: Seitennummern (1-basiert) in Seitenreihenfolge; der Rest wird entfernt
    var weg = [], refs = [], n = pdf.getPageCount(), set = {};
    behalten.forEach(function (x) { set[x] = true; });
    var felder = felderListe(pdf);
    for (var i = n; i >= 1; i--) if (!set[i]) {
      refs.push(pdf.getPage(i - 1).ref);
      weg.push(i);
    }
    // Felder der wegfallenden Seiten auch aus dem Formular (sonst bleiben Waisen in /AcroForm)
    var form = null; try { form = pdf.getForm(); } catch (e) { form = null; }
    if (form) felder.forEach(function (e) { if (e.seite && !set[e.seite]) { try { form.removeField(e.feld); } catch (x) { /* schon weg */ } } });
    weg.forEach(function (i) { pdf.removePage(i - 1); });
    pdf.pageCache.invalidate();   // pdf-lib behält sonst die alte Seitenliste
    strukturEntfernen(pdf);
    lesezeichenBereinigen(pdf, refs);
    return refs;
  }
  K.loeschen = function (bytes, seiten) {
    return lade(bytes).then(function (pdf) {
      var weg = seitenListe(pdf, seiten);
      if (weg.length >= pdf.getPageCount()) throw fehler('Es muss mindestens eine Seite bleiben.', 'alle_seiten');
      var beh = []; for (var i = 1; i <= pdf.getPageCount(); i++) if (weg.indexOf(i) < 0) beh.push(i);
      return speichere(pdf, behalte(pdf, beh));
    });
  };
  K.herausziehen = function (bytes, seiten) {
    return lade(bytes).then(function (pdf) { var beh = seitenListe(pdf, seiten); return speichere(pdf, behalte(pdf, beh)); });
  };
  /* reihenfolge: alle Seitennummern, einmal je, in der neuen Reihenfolge. Seiten, Lesezeichen und Vorlesestruktur bleiben. */
  K.neuordnen = function (bytes, reihenfolge) {
    return lade(bytes).then(function (pdf) {
      var n = pdf.getPageCount(), seen = {};
      if (!Array.isArray(reihenfolge) || reihenfolge.length !== n) throw fehler('Die Reihenfolge stimmt nicht.', 'ungueltig');
      reihenfolge.forEach(function (x) { if (x < 1 || x > n || seen[x]) throw fehler('Die Reihenfolge stimmt nicht.', 'ungueltig'); seen[x] = 1; });
      var seiten = pdf.getPages(), kids = pdf.catalog.Pages().Kids();
      // flacher Seitenbaum: wenn die Datei einen tiefen Baum hat, hängen wir die Seiten der Reihe nach unter die Wurzel
      var wurzel = pdf.catalog.Pages(), liste = reihenfolge.map(function (x) { return seiten[x - 1]; });
      for (var i = n - 1; i >= 0; i--) pdf.removePage(i);
      liste.forEach(function (p) { pdf.addPage(p); });
      return speichere(pdf);
    });
  };
  K.verschieben = function (bytes, seite, richtung) {
    return lade(bytes).then(function (pdf) {
      var n = pdf.getPageCount(), ziel = seite + richtung;
      if (ziel < 1 || ziel > n) throw fehler('Dort ist kein Platz mehr.', 'kein_platz');
      var r = []; for (var i = 1; i <= n; i++) r.push(i);
      r[seite - 1] = ziel; r[ziel - 1] = seite;
      return K.neuordnen(bytes, r);
    });
  };
  K.zusammenfuegen = function (bytesA, bytesB) {
    return Promise.all([lade(bytesA), lade(bytesB)]).then(function (z) {
      var a = z[0], b = z[1], L_ = L();
      return a.copyPages(b, b.getPageIndices()).then(function (kopien) {
        kopien.forEach(function (p) { a.addPage(p); });
        // die Felder aus der zweiten Datei kommen als Anmerkungen mit; sie gehören noch ins Formular der ersten
        var form = null, neu = 0;
        kopien.forEach(function (p) {
          var an = p.node.Annots(); if (!an) return;
          for (var j = 0; j < an.size(); j++) {
            var d = an.lookup(j, L_.PDFDict); if (!d || String(d.get(name('Subtype'))) !== '/Widget') continue;
            var wurzel = d, wRef = an.get(j);
            while (wurzel.get(name('Parent'))) { wRef = wurzel.get(name('Parent')); wurzel = a.context.lookup(wRef, L_.PDFDict); }
            if (!form) form = a.getForm();
            if (wRef instanceof L_.PDFRef) { var fl = form.acroForm.dict.lookupMaybe(name('Fields'), L_.PDFArray), da = false;
              if (fl) for (var q = 0; q < fl.size(); q++) if (fl.get(q) === wRef || String(fl.get(q)) === String(wRef)) da = true;
              if (!da) { form.acroForm.addField(wRef); neu++; } }
          }
        });
        strukturEntfernen(a);
        return speichere(a);
      });
    });
  };
  /* -> [bytesErsterTeil, bytesZweiterTeil]; «seite» ist die erste Seite des zweiten Teils (mindestens 2) */
  K.teilen = function (bytes, seite) {
    return lade(bytes).then(function (pdf) {
      var n = pdf.getPageCount(); if (seite < 2 || seite > n) throw fehler('Dort lässt sich nicht teilen.', 'kein_platz');
      var a = [], b = []; for (var i = 1; i <= n; i++) (i < seite ? a : b).push(i);
      return Promise.all([K.herausziehen(bytes, a), K.herausziehen(bytes, b)]);
    });
  };
  K.eigenschaften = function (bytes, w) {
    return lade(bytes).then(function (pdf) {
      var t = String(w.titel == null ? '' : w.titel).trim(), a = String(w.autor == null ? '' : w.autor).trim();
      if (t.length > 500 || a.length > 500) throw fehler('Der Text ist zu lang (höchstens 500 Zeichen).', 'zu_lang');
      var info = pdf.getInfoDict();
      if (t) pdf.setTitle(t); else info.delete(name('Title'));
      if (a) pdf.setAuthor(a); else info.delete(name('Author'));
      return speichere(pdf);
    });
  };
  K.lesezeichen = function (bytes, liste) {
    return lade(bytes).then(function (pdf) { lesezeichenSchreiben(pdf, liste); return speichere(pdf); });
  };
  /* werte: [{ index, wert }] (Text: Zeichenkette; Kästchen: true/false; Auswahl und Option: eine der Möglichkeiten oder '') */
  K.felderFuellen = function (bytes, werte) {
    return lade(bytes).then(function (pdf) {
      var liste = felderListe(pdf);
      werte.forEach(function (w) {
        var e = liste[w.index]; if (!e) throw fehler('Dieses Feld gibt es nicht.', 'ungueltig');
        var f = e.feld, art = feldArt(f);
        try {
          if (art === 'text') { var t = String(w.wert == null ? '' : w.wert); if (t) f.setText(t); else f.setText(undefined); }
          else if (art === 'kaestchen') { if (w.wert) f.check(); else f.uncheck(); }
          else if (art === 'auswahl' || art === 'liste') { if (w.wert) f.select(w.wert); else f.clear(); }
          else if (art === 'option') { if (w.wert) f.select(w.wert); else f.clear(); }
          else throw fehler('Dieses Feld lässt sich nur ansehen.', 'nur_ansehen');
        } catch (x) {
          if (x.satz) throw x;
          throw fehler('Im Feld «' + f.getName() + '» steht ein Zeichen, das die Standardschrift des PDFs nicht kann. Nimm nur Zeichen aus dem Westeuropäischen.', 'zeichen');
        }
      });
      return speichere(pdf).catch(function (x) {
        if (/encode/i.test(String(x && x.message))) throw fehler('In einem Feld steht ein Zeichen, das die Standardschrift des PDFs nicht kann. Nimm nur Zeichen aus dem Westeuropäischen.', 'zeichen');
        throw x;
      });
    });
  };
  /* w: { art: 'text' | 'kaestchen', seite, x, y } (x, y = linke obere Ecke in Punkt von links oben) */
  K.feldErstellen = function (bytes, w) {
    return lade(bytes).then(function (pdf) {
      var n = pdf.getPageCount(); if (!(w.seite >= 1 && w.seite <= n)) throw fehler('Diese Seite gibt es nicht.', 'ungueltig');
      var seite = pdf.getPage(w.seite - 1), s = seite.getSize(), form = pdf.getForm(), namen = {};
      form.getFields().forEach(function (f) { namen[f.getName()] = 1; });
      var art = w.art === 'kaestchen' ? 'kaestchen' : 'text', basis = art === 'text' ? 'Textfeld' : 'Kästchen', i = 1;
      while (namen[basis + ' ' + i]) i++;
      var br = art === 'text' ? 180 : 16, ho = art === 'text' ? 22 : 16;
      var x = Math.max(0, Math.min(s.width - br, w.x || 36)), y = Math.max(0, Math.min(s.height - ho, w.y || 36));
      var f = art === 'text' ? form.createTextField(basis + ' ' + i) : form.createCheckBox(basis + ' ' + i);
      f.addToPage(seite, { x: x, y: s.height - y - ho, width: br, height: ho });
      return speichere(pdf);
    });
  };
  K.feldEntfernen = function (bytes, index) {
    return lade(bytes).then(function (pdf) {
      var e = felderListe(pdf)[index]; if (!e) throw fehler('Dieses Feld gibt es nicht.', 'ungueltig');
      pdf.getForm().removeField(e.feld); return speichere(pdf);
    });
  };
  K.seitenZahl = function (bytes) { return lade(bytes).then(function (p) { return p.getPageCount(); }); };
})();
