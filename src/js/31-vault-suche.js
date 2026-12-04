/* == 31-vault-suche.js: Vault-Suche. Volltextsuche in drei Obsidian-Vaults (Markdown) auf dem Mac, nur lesend. ==
   Zwei Teile in einer Datei:
   1. LW.vault   schmaler Datei-Adapter (nur lesen): drei benannte Vaults (BFS, Didaktik, Aufgaben), je Ordner (gemerkt) und eigener Index im Speicher,
                 rekursiv einlesen, suche() in einem oder allen, lese(), Markdown zu einfachem Text (mdZuHtml).
                 Einziger Ort dieses Moduls, der claude.use('desktop').fs anfasst (über LW.faehigkeit, wie 20-app.js). Begründung: EINBAU-vault.md.
   2. Oberfläche: vierter Reiter «Vaults» in der rechten Leiste (17-panel.js ruft LW.vaultPanel). Der Befehl «Im Vault suchen» öffnet ihn.
   Nie schreiben im Vault. Geschrieben wird höchstens die eigene Index-Datei je Vault (speichereIndex) im Ordner «Daten» des Werkzeugs.
   Nichts hier ist in der echten App geprüft; getestet ist nur die Logik gegen einen Nachbau von desktop.fs (material-bau/werkzeug/test-vaults.js). */
(function () {
  'use strict';
  var LW = window.LW, ui = LW.ui, el = ui.el;

  /* ---------- Einstellungen ---------- */
  /* Die drei Vaults. «bfs» behält den alten Merkschlüssel und die alte Index-Datei, damit Bestehendes weiterläuft. */
  var VAULTS = [
    { id: 'bfs', name: 'BFS', standard: '~/Desktop/BFS/BFS', merke: 'vault-ordner', datei: 'vault-index.json' },
    { id: 'didaktik', name: 'Didaktik', standard: '~/Desktop/BFS/Didaktik', merke: 'vault-ordner-didaktik', datei: 'vault-index-didaktik.json' },
    { id: 'aufgaben', name: 'Aufgaben', standard: '~/Desktop/BFS/BKU1', merke: 'vault-ordner-aufgaben', datei: 'vault-index-aufgaben.json' }
  ];
  var MERKE_WAHL = 'vault-wahl';
  var INDEX_ORDNER = '~/Bau/Lernwerkzeug-Artefakt/Daten';   // Zwischenspeicher, nur diese Dateien werden je geschrieben
  var INDEX_VERSION = 2;   // 2: Lesetext ohne Callout- und Kursiv-Zeichen (alte Indexe werden einmal neu eingelesen)
  var PARALLEL = 8;               // Dateien gleichzeitig lesen
  var MAX_BYTES = 2 * 1024 * 1024;  // grössere .md-Dateien werden nur mit Titel erfasst
  var MAX_TIEFE = 30, MAX_ORDNER = 20000, MAX_DATEIEN = 100000;

  var V = LW.vault = {};
  function def(id) { for (var i = 0; i < VAULTS.length; i++) if (VAULTS[i].id === id) return VAULTS[i]; return null; }
  function ids() { return VAULTS.map(function (d) { return d.id; }); }
  function einer(id) { id = id || 'bfs'; if (!def(id)) throw fehler('VAULT', 'Diesen Vault gibt es nicht.'); return id; }
  V.vaults = function () { return VAULTS.map(function (d) { return { id: d.id, name: d.name, standard: d.standard, ordner: V.ordner(d.id) }; }); };
  V.name = function (id) { var d = def(id); return d ? d.name : ''; };

  /* ---------- Zugang zum Mac ---------- */
  var D = null, geprueft = false;
  var pruefung = LW.faehigkeit('desktop').then(function (ns) { D = ns || null; geprueft = true; return !!(D && D.fs); }, function () { geprueft = true; return false; });
  V.bereit = function () { return pruefung; };   // Promise<bool>: gibt es Dateizugriff (nur in der installierten App)?
  V.grund = function () {                        // '' wenn alles geht, sonst ein Satz, warum nicht
    if (D && D.fs) return '';
    if (!geprueft) return 'Der Zugang zu deinem Mac wird noch geprüft. Versuch es in einem Augenblick nochmals.';
    return 'Die Vault-Suche gibt es nur in der installierten App auf dem Mac. Im Browser darf das Werkzeug deine Ordner nicht lesen.';
  };
  V.aktiv = function () { return V.grund() || true; };
  function code(e) { var m = e && e.message ? String(e.message) : String(e || ''); var i = m.indexOf(':'); return e && e.code ? e.code : (i > 0 && /^[A-Z]{3,}/.test(m) ? m.slice(0, i) : ''); }
  function msg(e) { return e && e.message ? e.message : String(e); }
  function warte(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  /* Ein Aufruf an fs, bei vorübergehender Belegung (EAGAIN, EBUSY) bis zu dreimal wiederholt */
  function fs(name, a, b) {
    var versuch = 0;
    function los() {
      return Promise.resolve().then(function () { return D.fs[name](a, b); }).catch(function (e) {
        var c = code(e);
        if ((c === 'EAGAIN' || c === 'EBUSY') && versuch < 3) { versuch++; return warte(40 * versuch).then(los); }
        throw e;
      });
    }
    return los();
  }
  function brauchtZugang() {
    return pruefung.then(function (ok) { if (!ok) throw fehler('KEIN_ZUGANG', V.grund()); });
  }
  function fehler(c, text) { var e = new Error(text); e.code = c; e.satz = true; return e; }
  /* Meldung ohne Rohtext: eigene Sätze (e.satz) zeigen wir, alles andere über ui.fehler. */
  function fehl(was, e, art) {
    if (e && e.satz) { ui.toast(e.message, art || 'fehler'); return; }
    if (ui.fehler) ui.fehler(was, e); else ui.toast(was + '.', 'fehler');
  }
  /* Recht «Dateien» (full-access): erst im Klick fragen, so wie 20-app.js es tut (LW.app.recht). Ohne LW.app wird es einfach versucht. */
  function rechtFrage(mitFrage) {
    if (LW.app && typeof LW.app.recht === 'function') return LW.app.recht('full-access', !!mitFrage);
    return Promise.resolve(true);
  }

  /* ---------- Pfade: der Vault-Ordner ist die einzige Wurzel ---------- */
  function normiere(p, alsOrdner) {
    p = String(p == null ? '' : p).trim();
    if (!p) throw fehler('PFAD', 'Es ist kein Pfad angegeben.');
    if (/[\u0000-\u001f\\]/.test(p)) throw fehler('PFAD', 'Der Pfad enthält ein nicht erlaubtes Zeichen.');
    if (p.charAt(0) !== '/' && p.slice(0, 2) !== '~/') p = '~/' + p;
    var kopf = p.charAt(0) === '/' ? '/' : '~/';
    var teile = p.slice(kopf.length).split('/'), aus = [];
    for (var i = 0; i < teile.length; i++) {
      if (teile[i] === '..') throw fehler('PFAD', '«..» ist in Pfaden nicht erlaubt.');
      if (teile[i] === '' || teile[i] === '.') continue;
      aus.push(teile[i]);
    }
    if (!aus.length) throw fehler('PFAD', alsOrdner ? 'Bitte einen Unterordner angeben, nicht den ganzen Home-Ordner.' : 'Der Pfad ist leer.');
    return kopf + aus.join('/');
  }
  V.ordner = function (id) {
    var d = def(einer(id));
    var w = LW.ablage && LW.ablage.gemerkt ? LW.ablage.gemerkt(d.merke, d.standard) : d.standard;
    try { return normiere(w || d.standard, true); } catch (e) { return d.standard; }
  };
  /* Setzt den Ordner eines Vaults (wird in der Ablage gemerkt). Wirft bei «..» oder zu weitem Ordner. Leert den Index dieses Vaults, wenn der Ordner wechselt. */
  V.setzeOrdner = function (pfad, id) {
    id = einer(id);
    var n = normiere(pfad, true);
    if (LW.ablage && LW.ablage.merke) LW.ablage.merke(def(id).merke, n);
    if (ixv(id).wurzel && ixv(id).wurzel !== n) V.leeren(id);
    return n;
  };
  /* Prüft, ob der Ordner da ist. -> Promise<true>, sonst Fehler mit Satz */
  V.ordnerPruefen = function (id) {
    var name;
    try { id = einer(id); name = def(id).name; } catch (e) { return Promise.reject(e); }
    return brauchtZugang().then(function () { return fs('stat', V.ordner(id)); }).then(function (st) {
      if (!st.isDirectory) throw fehler('KEIN_ORDNER', 'Das ist kein Ordner: ' + V.ordner(id));
      return true;
    }, function (e) {
      if (e.code === 'KEIN_ZUGANG' || e.code === 'KEIN_ORDNER') throw e;
      if (code(e) === 'ENOENT') throw fehler('ENOENT', 'Den Ordner ' + V.ordner(id) + ' (' + name + ') gibt es nicht. Ändere ihn mit «Ordner ändern».');
      if (code(e) === 'EPERM') throw fehler('EPERM', 'Die App darf den Ordner ' + V.ordner(id) + ' (' + name + ') nicht lesen. Unter «App und Dateien» kannst du das Recht erteilen.');
      throw e;
    });
  };
  /* Liegt der Pfad im Ordner eines Vaults (bei id: genau dieses), ist eine .md-Datei und hat keinen versteckten Teil? -> { id, p } oder null */
  function imVault(pfad, id) {
    var n, best = null;
    try { n = normiere(pfad, false); } catch (e) { return null; }
    if (!/\.md$/i.test(n)) return null;
    (id ? [id] : ids()).forEach(function (i) {
      if (!def(i)) return;
      var wurzel = V.ordner(i);
      if (n.indexOf(wurzel + '/') !== 0) return;
      var rel = n.slice(wurzel.length + 1).split('/');
      for (var k = 0; k < rel.length; k++) if (rel[k].charAt(0) === '.') return;
      if (!best || wurzel.length > best.w.length) best = { id: i, p: n, w: wurzel };
    });
    return best ? { id: best.id, p: best.p } : null;
  }
  V.imVault = function (pfad, id) { return !!imVault(pfad, id); };

  /* ---------- Text vorbereiten ---------- */
  var FALT = { 'ä': 'a', 'ö': 'o', 'ü': 'u', 'ß': 's', 'à': 'a', 'á': 'a', 'â': 'a', 'ã': 'a', 'å': 'a', 'æ': 'a', 'ç': 'c', 'è': 'e', 'é': 'e', 'ê': 'e', 'ë': 'e',
    'ì': 'i', 'í': 'i', 'î': 'i', 'ï': 'i', 'ñ': 'n', 'ò': 'o', 'ó': 'o', 'ô': 'o', 'õ': 'o', 'ø': 'o', 'œ': 'o', 'ù': 'u', 'ú': 'u', 'û': 'u', 'ý': 'y', 'ÿ': 'y' };
  /* Kleinschreibung ohne Akzente, Umlaute auf den Grundbuchstaben, Zeilenwechsel zu Leerzeichen. Genau gleich lang wie der Eingang
     (so passen Fundstellen auf den Originaltext). */
  function falte(s) {
    s = String(s == null ? '' : s);
    var k = s.toLowerCase();
    if (k.length !== s.length) k = s.replace(/[^]/g, function (c) { var l = c.toLowerCase(); return l.length === c.length ? l : c; });
    return k.replace(/[^\u0000-\u007f]/g, function (c) { return FALT[c] || c; }).replace(/[\r\n\t ]/g, ' ');
  }
  V.falte = falte;

  function putze(s, behalteFett) {   // Markdown-Zeichen, die beim Lesen stören (behalteFett: **fett** bleibt stehen, für das Einfügen)
    s = s.replace(/!\[\[[^\]]*\]\]/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/%%[\s\S]*?%%/g, '')
      .replace(/\[\[([^\]|\n]*)\|([^\]\n]*)\]\]/g, '$2').replace(/\[\[([^\]|\n]*)\]\]/g, function (m, t) { return t.replace(/#.*/, '') || t; })
      .replace(/\[([^\]\n]*)\]\((?:[^)\n]*)\)/g, '$1');
    if (!behalteFett) s = s.replace(/(\*\*|__)(.+?)\1/g, '$2')
      /* Lesetext im Index (Trefferliste, Suche): Zitat- und Callout-Zeichen und *kursiv* weg; das Einfügen (behalteFett) wertet sie selbst aus */
      .replace(/^[ \t]*(?:>[ \t]?)+/gm, '').replace(/^\[![a-zA-Z-]+\][+-]?[ \t]*/gm, '')
      .replace(/(^|[\s(«"])\*(?!\s)([^*\n]+?)\*(?=[\s).,;:!?»"]|$)/gm, '$1$2').replace(/(^|[\s(«"])_(?!\s)([^_\n]+?)_(?=[\s).,;:!?»"]|$)/gm, '$1$2');
    return s.replace(/==(.+?)==/g, '$1');
  }
  function entferneAnfuehrung(w) { w = w.trim(); var a = w.charAt(0); if ((a === '"' || a === "'") && w.charAt(w.length - 1) === a) w = w.slice(1, -1); return w; }

  /* Eine Datei zerlegen. text = Inhalt, name = Dateiname ohne Ordner. -> Eintrag ohne pfad/mtime */
  function parse(text, name, roh) {   // roh: jeder Abschnitt behält auch seinen Rohtext (.r), nur zum Einfügen; nie im Index
    text = String(text == null ? '' : text).replace(/^﻿/, '').replace(/\r\n?/g, '\n').normalize('NFC');
    var zeilen = text.split('\n'), fm = {}, tags = [], links = [], i = 0;
    if (zeilen[0] && zeilen[0].trim() === '---') {
      var ende = -1;
      for (var j = 1; j < zeilen.length && j < 400; j++) if (/^(---|\.\.\.)\s*$/.test(zeilen[j])) { ende = j; break; }
      if (ende > 0) {
        var schluessel = null;
        for (var k = 1; k < ende; k++) {
          var z = zeilen[k], m = /^([^\s:#-][^:]*?):\s*(.*)$/.exec(z), l = /^\s+-\s+(.*)$/.exec(z) || (schluessel && /^-\s+(.*)$/.exec(z));
          if (m) {
            schluessel = m[1].trim().toLowerCase();
            var w = m[2].trim();
            if (/^\[.*\]$/.test(w)) fm[schluessel] = w.slice(1, -1).split(',').map(entferneAnfuehrung).filter(Boolean).join(', ');
            else fm[schluessel] = entferneAnfuehrung(w);
          } else if (l && schluessel) {
            var alt = fm[schluessel] ? fm[schluessel] + ', ' : '';
            fm[schluessel] = alt + entferneAnfuehrung(l[1]);
          }
        }
        ['tags', 'tag'].forEach(function (s) {
          if (fm[s]) fm[s].split(/[,\s]+/).forEach(function (t) { t = t.replace(/^#/, ''); if (t && tags.indexOf(t) < 0) tags.push(t); });
        });
        i = ende + 1;
      }
    }
    var ab = [], akt = { h: '', l: 0, z: [] }, zaun = null;
    function zu() { var t = putze(akt.z.join('\n')).replace(/\n{3,}/g, '\n\n').trim(); if (akt.h || t) { var a = { h: akt.h, l: akt.l, t: t }; if (roh) a.r = akt.z.join('\n'); ab.push(a); } }
    var tagRe = /(?:^|[\s(,;])#([\p{L}\p{N}_\/-]+)/gu, linkRe = /(?<!!)\[\[([^\]|#\n]+?)(?:#[^\]|\n]*)?(?:\|[^\]\n]*)?\]\]/g;
    for (; i < zeilen.length; i++) {
      var s = zeilen[i], f = /^\s*(```|~~~)/.exec(s);
      if (f) { if (!zaun) zaun = f[1]; else if (zaun === f[1]) zaun = null; akt.z.push(s); continue; }
      if (zaun) { akt.z.push(s); continue; }
      var h = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(s);
      if (h) { zu(); akt = { h: putze(h[2]).trim(), l: h[1].length, z: [] }; (function (roh) { var lm; linkRe.lastIndex = 0; while ((lm = linkRe.exec(roh))) addLink(lm[1]); })(h[2]); continue; }
      var tm; tagRe.lastIndex = 0;
      while ((tm = tagRe.exec(s))) if (/\p{L}/u.test(tm[1]) && tags.indexOf(tm[1]) < 0) tags.push(tm[1]);
      var lk; linkRe.lastIndex = 0;
      while ((lk = linkRe.exec(s))) addLink(lk[1]);
      akt.z.push(s);
    }
    zu();
    function addLink(t) { t = t.trim().replace(/^.*\//, ''); if (t && links.indexOf(t) < 0) links.push(t); }
    var titel = String(name || '').replace(/\.md$/i, '').normalize('NFC');
    var e = { titel: titel, tags: tags, links: links, fm: fm, ab: ab, voll: true };
    return faltEintrag(e);
  }
  V.parse = parse;
  /* gefaltete Felder (Suchtexte) neu rechnen; nach dem Laden aus der Datei nötig */
  function faltEintrag(e) {
    e.tn = falte(e.titel);
    e.tgN = falte(e.tags.join('\n'));
    e.lkN = falte(e.links.join('\n'));
    var fw = []; Object.keys(e.fm).forEach(function (k) { if (k !== 'tags' && k !== 'tag') fw.push(k + ' ' + e.fm[k]); });
    e.fmN = falte(fw.join('\n'));
    e.ab.forEach(function (a) { a.hn = falte(a.h); a.n = falte(a.t); });
    return e;
  }

  /* ---------- Index: je Vault einer ---------- */
  var IXS = {};                  // id -> { wurzel, d: Map(pfad -> Eintrag), stand }
  function ixv(id) { return IXS[id] || (IXS[id] = { wurzel: '', d: new Map(), stand: 0 }); }
  var LETZTE = {};               // id oder 'alle' -> Ergebnis des letzten Laufs (für die Statuszeile)
  var lauf = null;   // laufende Einlesung: { abbruch: bool, versprechen }
  V.leeren = function (id) { if (id && id !== 'alle') delete IXS[einer(id)]; else IXS = {}; };
  V.stand = function (voll, id) {   // voll: auch Abschnitte und Zeichen zählen (kostet etwas); id: ein Vault, sonst alle zusammen
    var wahl = id && id !== 'alle' ? [einer(id)] : ids(), n = 0, ab = 0, z = 0, st = 0, w = '';
    wahl.forEach(function (i) {
      var x = ixv(i); n += x.d.size; if (x.stand > st) st = x.stand; if (wahl.length === 1) w = x.wurzel;
      if (voll) x.d.forEach(function (e) { ab += e.ab.length; e.ab.forEach(function (a) { z += a.t.length; }); });
    });
    return { dateien: n, abschnitte: ab, zeichen: z, stand: st, wurzel: w, laeuft: !!lauf };
  };
  V.letzter = function (id) { return LETZTE[id || 'alle'] || null; };
  V.abbrechen = function () { if (lauf) lauf.abbruch = true; return !!lauf; };

  function relVon(wurzel, pfad) { return pfad.slice(wurzel.length + 1).normalize('NFC'); }

  /* Ordner durchlaufen: nur .md, keine Namen mit «.», keine Verknüpfungen. -> { dateien: [{pfad, rel}], ... } */
  function durchlaufe(wurzel, l, bericht) {
    var warteschlange = [{ pfad: wurzel, tiefe: 0 }], aktiv = 0, dateien = [], ordnerZahl = 0;
    return new Promise(function (fertig) {
      function weiter() {
        while (aktiv < PARALLEL && warteschlange.length && !l.abbruch) {
          if (ordnerZahl >= MAX_ORDNER || dateien.length >= MAX_DATEIEN) { bericht.gekappt = true; warteschlange.length = 0; break; }
          ordnerZahl++; aktiv++;
          (function (o) {
            fs('readdir', o.pfad).then(function (eintraege) {
              eintraege.forEach(function (e) {
                var n = e.name;
                if (n.charAt(0) === '.') { bericht.versteckt++; return; }
                if (e.isSymbolicLink) { bericht.verknuepfung++; return; }
                if (e.isDirectory) {
                  if (o.tiefe + 1 > MAX_TIEFE) { bericht.gekappt = true; return; }
                  warteschlange.push({ pfad: o.pfad + '/' + n, tiefe: o.tiefe + 1 });
                } else if (e.isFile) {
                  if (/\.md$/i.test(n)) dateien.push({ pfad: o.pfad + '/' + n });
                  else bericht.andere++;
                }
              });
            }, function (err) {
              bericht.fehlerOrdner.push({ pfad: o.pfad, code: code(err) || 'FEHLER', text: msg(err) });
            }).then(function () { aktiv--; weiter(); });
          })(warteschlange.shift());
        }
        if (!aktiv && (!warteschlange.length || l.abbruch)) fertig(dateien);
      }
      weiter();
    });
  }

  /* Liest einen Vault in kleinen Gruppen. Ruft fortschritt({vault, phase, gesamt, geprueft, gelesen, fehler, abgebrochen}) auf (höchstens alle 100 ms).
     opt: { vault: 'bfs' | 'didaktik' | 'aufgaben' | 'alle' (Standard: alle, nacheinander), signal (AbortSignal), speichern: true (Index danach in Daten/), parallel }
     -> Promise<{ dateien, neu, geaendert, unveraendert, entfernt, uebersprungen:{versteckt,verknuepfung,andere}, fehler:[{pfad,code}], fehlerOrdner, abgebrochen, gekappt, ms, vaults:{id: Ergebnis}, fehlerVaults:[{id,text}] }>
     Bei «alle» bleibt ein fehlender Ordner ein Eintrag in fehlerVaults; die anderen Vaults werden trotzdem gelesen. Bei einem einzelnen Vault wirft ein fehlender Ordner. */
  function indexiereEins(id, l, fortschritt, opt) {
    var t0 = Date.now(), parallel = opt.parallel || PARALLEL, X, wurzel;
    var bericht = { versteckt: 0, verknuepfung: 0, andere: 0, fehlerOrdner: [], gekappt: false };
    var ergebnis = { vault: id, dateien: 0, neu: 0, geaendert: 0, unveraendert: 0, entfernt: 0, uebersprungen: bericht, fehler: [], fehlerOrdner: bericht.fehlerOrdner, abgebrochen: false, gekappt: false, ms: 0 };
    var letzterRuf = 0, gelesen = 0, geprueft = 0, gesamt = 0;
    function melde(phase, erzwingen) {
      if (!fortschritt) return;
      var jetzt = Date.now();
      if (!erzwingen && jetzt - letzterRuf < 100) return;
      letzterRuf = jetzt;
      try { fortschritt({ vault: id, phase: phase, gesamt: gesamt, geprueft: geprueft, gelesen: gelesen, fehler: ergebnis.fehler.length, abgebrochen: l.abbruch }); } catch (e) { console.warn('Vault-Fortschritt:', msg(e)); }
    }
    return V.ordnerPruefen(id).then(function () {
      wurzel = V.ordner(id);
      X = ixv(id);
      if (X.wurzel !== wurzel) { X = IXS[id] = { wurzel: wurzel, d: new Map(), stand: 0 }; }
      melde('ordner', true);
      return durchlaufe(wurzel, l, bericht).then(function (dateien) {
        gesamt = dateien.length;
        melde('dateien', true);
        var gesehen = new Set(), naechste = 0, aktiv = 0;
        return new Promise(function (fertig) {
          function los() {
            while (aktiv < parallel && naechste < dateien.length && !l.abbruch) {
              aktiv++;
              (function (d) {
                einlesen(d).catch(function (e) {
                  ergebnis.fehler.push({ pfad: d.pfad, code: code(e) || 'FEHLER', text: msg(e) });
                  X.d.delete(d.pfad);
                }).then(function () { aktiv--; geprueft++; melde('dateien'); los(); });
              })(dateien[naechste++]);
            }
            if (!aktiv && (naechste >= dateien.length || l.abbruch)) fertig();
          }
          function einlesen(d) {
            gesehen.add(d.pfad);
            return fs('stat', d.pfad).then(function (st) {
              if (!st.isFile) return;   // Verknüpfung oder etwas anderes: nicht lesen
              var alt = X.d.get(d.pfad);
              if (alt && alt.mtime === st.mtimeMs && alt.size === st.size) { ergebnis.unveraendert++; return; }
              var name = d.pfad.slice(d.pfad.lastIndexOf('/') + 1);
              var neu;
              if (st.size > MAX_BYTES) { neu = parse('', name); neu.voll = false; return fertigEintrag(neu); }
              return fs('readFile', d.pfad, 'utf8').then(function (text) { gelesen++; return fertigEintrag(parse(text, name)); });
              function fertigEintrag(e) {
                e.pfad = d.pfad; e.rel = relVon(wurzel, d.pfad); e.mtime = st.mtimeMs; e.size = st.size;
                if (alt) ergebnis.geaendert++; else ergebnis.neu++;
                X.d.set(d.pfad, e);
              }
            });
          }
          los();
        }).then(function () {
          ergebnis.abgebrochen = l.abbruch;
          if (!l.abbruch) {   // Gelöschtes entfernen, ausser unter Ordnern, die sich nicht lesen liessen
            var gesperrt = bericht.fehlerOrdner.map(function (f) { return f.pfad + '/'; });
            Array.from(X.d.keys()).forEach(function (p) {
              if (gesehen.has(p)) return;
              for (var i = 0; i < gesperrt.length; i++) if (p.indexOf(gesperrt[i]) === 0) return;
              X.d.delete(p); ergebnis.entfernt++;
            });
          }
          X.stand = Date.now();
          ergebnis.dateien = X.d.size; ergebnis.gekappt = bericht.gekappt;
          melde('fertig', true);
          if (opt.speichern && (ergebnis.neu || ergebnis.geaendert || ergebnis.entfernt) && !ergebnis.abgebrochen) {
            return V.speichereIndex(id).then(function () { ergebnis.gespeichert = true; }, function (e) { ergebnis.speicherfehler = msg(e); });
          }
        });
      });
    }).then(function () { ergebnis.ms = Date.now() - t0; LETZTE[id] = ergebnis; return ergebnis; });
  }
  V.indexieren = function (fortschritt, opt) {
    if (lauf) return lauf.versprechen;
    opt = opt || {};
    var wahl = opt.vault && opt.vault !== 'alle' ? opt.vault : 'alle', liste;
    try { liste = wahl === 'alle' ? ids() : [einer(wahl)]; } catch (e) { return Promise.reject(e); }
    var l = lauf = { abbruch: false }, t0 = Date.now();
    if (opt.signal) { if (opt.signal.aborted) l.abbruch = true; else if (opt.signal.addEventListener) opt.signal.addEventListener('abort', function () { l.abbruch = true; }); }
    l.versprechen = brauchtZugang().then(function () {
      var ergs = {}, fehlerVaults = [], erster = null, reihe = Promise.resolve();
      liste.forEach(function (id) {
        reihe = reihe.then(function () {
          if (l.abbruch && liste.length > 1) return;
          return indexiereEins(id, l, fortschritt, opt).then(function (r) { ergs[id] = r; }, function (e) {
            if (liste.length === 1) throw e;
            if (!erster) erster = e;
            fehlerVaults.push({ id: id, text: msg(e) });
          });
        });
      });
      return reihe.then(function () {
        var got = Object.keys(ergs);
        if (!got.length && erster) throw erster;
        var summe;
        if (liste.length === 1) summe = ergs[liste[0]];
        else {
          summe = { dateien: 0, neu: 0, geaendert: 0, unveraendert: 0, entfernt: 0, uebersprungen: { versteckt: 0, verknuepfung: 0, andere: 0 }, fehler: [], fehlerOrdner: [], abgebrochen: l.abbruch, gekappt: false, ms: 0 };
          got.forEach(function (i) {
            var r = ergs[i];
            ['dateien', 'neu', 'geaendert', 'unveraendert', 'entfernt'].forEach(function (k) { summe[k] += r[k]; });
            ['versteckt', 'verknuepfung', 'andere'].forEach(function (k) { summe.uebersprungen[k] += r.uebersprungen[k]; });
            summe.fehler = summe.fehler.concat(r.fehler); summe.fehlerOrdner = summe.fehlerOrdner.concat(r.fehlerOrdner);
            if (r.gekappt) summe.gekappt = true;
            if (r.abgebrochen) summe.abgebrochen = true;
          });
        }
        summe.vaults = ergs; summe.fehlerVaults = fehlerVaults; summe.ms = Date.now() - t0;
        LETZTE.alle = summe;
        return summe;
      });
    }).then(function (r) { lauf = null; return r; }, function (e) { lauf = null; throw e; });
    return l.versprechen;
  };

  /* ---------- Index je Vault in einer Datei zwischenspeichern (abgetrennt, darf fehlen) ---------- */
  function indexPfad(id) {
    var b = LW.app && LW.app.ordner && LW.app.ordner.basis;
    return (b ? b + '/Daten' : INDEX_ORDNER) + '/' + def(einer(id)).datei;
  }
  V.indexPfad = indexPfad;
  V.speichereIndex = function (id) {
    var pfad, dir, X;
    try { id = einer(id); pfad = indexPfad(id); dir = pfad.slice(0, pfad.lastIndexOf('/')); X = ixv(id); } catch (e) { return Promise.reject(e); }
    return brauchtZugang().then(function () {
      var liste = [];
      X.d.forEach(function (e) {
        liste.push({ pfad: e.pfad, rel: e.rel, titel: e.titel, mtime: e.mtime, size: e.size, voll: e.voll, tags: e.tags, links: e.links, fm: e.fm,
          ab: e.ab.map(function (a) { return { h: a.h, l: a.l, t: a.t }; }) });
      });
      var text = JSON.stringify({ v: INDEX_VERSION, wurzel: X.wurzel, stand: X.stand, dateien: liste });
      return fs('mkdir', dir, { recursive: true }).then(function () { return D.fs.writeFile(pfad + '.tmp', text, 'utf8'); }).then(function () { return D.fs.rename(pfad + '.tmp', pfad); }).then(function () { return text.length; });
    });
  };
  /* -> Promise<bool>: true, wenn ein passender Index geladen wurde (gleicher Ordner, gleiche Version). Ohne id: alle drei, true wenn mindestens einer. */
  V.ladeIndex = function (id) {
    if (!id || id === 'alle') return Promise.all(ids().map(function (i) { return V.ladeIndex(i); })).then(function (r) { return r.some(Boolean); });
    var pfad;
    try { pfad = indexPfad(einer(id)); } catch (e) { return Promise.resolve(false); }
    return brauchtZugang().then(function () { return fs('readFile', pfad, 'utf8'); }).then(function (text) {
      var d = JSON.parse(text);
      if (!d || d.v !== INDEX_VERSION || d.wurzel !== V.ordner(id) || !Array.isArray(d.dateien)) return false;
      var neu = new Map();
      d.dateien.forEach(function (e) { e.ab = e.ab || []; e.tags = e.tags || []; e.links = e.links || []; e.fm = e.fm || {}; neu.set(e.pfad, faltEintrag(e)); });
      IXS[id] = { wurzel: d.wurzel, d: neu, stand: d.stand || 0 };
      return true;
    }).catch(function () { return false; });
  };
  /* ---------- Suche ---------- */
  function maskiere(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function varianten(w) {
    var s = falte(w).replace(/\s+/g, ' ').trim(), aus = [s];
    if (s.length >= 4) {   // «ue» = «ü», «ss» = «ß»: die Kurzformen finden auch die Umlaut-Schreibweise im Text
      var a = s.replace(/ae|oe|ue/g, function (m) { return m.charAt(0); }), b = s.replace(/ss/g, 's'), c = a.replace(/ss/g, 's');
      [a, b, c].forEach(function (x) { if (x.length >= 2 && aus.indexOf(x) < 0) aus.push(x); });
    }
    return aus;
  }
  /* Anfrage in Wörter und Phrasen zerlegen. Phrase: «…», "…", „…“. */
  function zerlege(q) {
    var re = /«([^»]*)»|"([^"]*)"|„([^“”"]*)[“”"]|“([^”]*)”|(\S+)/g, m, aus = [];
    q = String(q == null ? '' : q).normalize('NFC');
    while ((m = re.exec(q))) {
      var phrase = m[1] != null ? m[1] : m[2] != null ? m[2] : m[3] != null ? m[3] : m[4];
      var wort = phrase != null ? phrase : m[5].replace(/["«»„“”]/g, '');
      var v = varianten(wort);
      if (!v[0]) continue;
      var tok = { roh: wort.trim(), phrase: phrase != null && /\s/.test(phrase.trim()), v: v, v0: v[0] };
      if (tok.phrase) tok.re = new RegExp(v.map(function (x) { return x.split(' ').map(maskiere).join('\\s+'); }).join('|'), 'g');
      aus.push(tok);
    }
    return aus;
  }
  function finde(n, tok, von) {
    if (tok.re) { tok.re.lastIndex = von; var m = tok.re.exec(n); return m ? { i: m.index, len: m[0].length } : null; }
    var best = null;
    for (var k = 0; k < tok.v.length; k++) {
      var i = n.indexOf(tok.v[k], von);
      if (i >= 0 && (!best || i < best.i)) best = { i: i, len: tok.v[k].length };
    }
    return best;
  }
  function hat(n, tok) { return !!n && !!finde(n, tok, 0); }
  function zaehle(n, tok, deckel) {
    var c = 0, p = 0, m;
    while (c < deckel && (m = finde(n, tok, p))) { c++; p = m.i + Math.max(1, m.len); }
    return c;
  }
  /* Bereiche [von, bis) aller Fundstellen im Text (für die Hervorhebung) */
  function bereiche(text, toks, max) {
    var n = falte(text);
    if (n.length !== text.length) return [];
    var r = [];
    toks.forEach(function (tok) {
      var p = 0, m, z = 0;
      while (z < (max || 40) && (m = finde(n, tok, p))) { r.push([m.i, m.i + Math.max(1, m.len)]); p = m.i + Math.max(1, m.len); z++; }
    });
    r.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var aus = [];
    r.forEach(function (x) { var l = aus[aus.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else aus.push([x[0], x[1]]); });
    return aus;
  }
  V.bereiche = function (text, q) { return bereiche(text, zerlege(q)); };

  function ausschnittAus(a, toks, laenge) {
    var best = -1;
    toks.forEach(function (tok) { var m = finde(a.n, tok, 0); if (m && (best < 0 || m.i < best)) best = m.i; });
    var t = a.t, von = best < 0 ? 0 : Math.max(0, best - 60);
    if (von > 0) { var sp = t.indexOf(' ', von); if (sp >= 0 && sp - von < 20) von = sp + 1; }
    var bis = Math.min(t.length, von + laenge);
    var s = t.slice(von, bis).replace(/\s+/g, ' ').trim();
    var vor = von > 0 ? '… ' : '', nach = bis < t.length ? ' …' : '';
    var text = vor + s + nach;
    return { ausschnitt: text, markiert: bereiche(text, toks, 10) };
  }

  /* Eine Datei bewerten. -> Treffer oder null (nicht alle Wörter vorhanden) */
  function bewerte(e, toks) {
    var datei = 0, sec = e.ab.map(function () { return { s: 0, alle: 0, kopf: false, text: false }; }), fundort = {};
    for (var t = 0; t < toks.length; t++) {
      var tok = toks[t], da = false;
      if (hat(e.tn, tok)) {
        datei += 40; da = true; fundort.titel = true;
        if (e.tn === tok.v0) datei += 40; else if (e.tn.indexOf(tok.v0) === 0) datei += 10;
      }
      if (hat(e.tgN, tok)) { datei += 12; da = true; fundort.tag = true; }
      if (hat(e.fmN, tok)) { datei += 8; da = true; fundort.feld = true; }
      if (hat(e.lkN, tok)) { datei += 6; da = true; fundort.link = true; }
      for (var i = 0; i < e.ab.length; i++) {
        var a = e.ab[i], s = 0, treffer = false;
        if (a.hn && hat(a.hn, tok)) { s += 20; treffer = true; sec[i].kopf = true; }
        var c = zaehle(a.n, tok, 5);
        if (c) { s += 2 * c; treffer = true; sec[i].text = true; }
        if (treffer) { sec[i].s += s; sec[i].alle++; da = true; }
      }
      if (!da) return null;
    }
    if (toks.length > 1 && e.tn === toks.map(function (x) { return x.v0; }).join(' ')) datei += 40;
    var beste = 0, bestPunkte = -1, andere = 0;
    for (var j = 0; j < sec.length; j++) {
      var p = sec[j].s + (sec[j].alle === toks.length ? 10 : 0);
      if (sec[j].alle) andere++;
      if (p > bestPunkte) { bestPunkte = p; beste = j; }
    }
    if (!sec.length) return { pfad: e.pfad, rel: e.rel, titel: e.titel, abschnitt: '', abschnittMarkiert: [], abschnittNr: -1, ausschnitt: '', markiert: [], punkte: datei, fundort: Object.keys(fundort), tags: e.tags };
    var ab = e.ab[beste], aus = ausschnittAus(ab, toks, 170);
    var ort = sec[beste].text ? 'text' : sec[beste].kopf ? 'ueberschrift' : fundort.titel ? 'titel' : fundort.tag ? 'tag' : fundort.feld ? 'feld' : 'link';
    return { pfad: e.pfad, rel: e.rel, titel: e.titel, abschnitt: ab.h, abschnittMarkiert: ab.h ? bereiche(ab.h, toks, 10) : [], abschnittNr: beste, ausschnitt: aus.ausschnitt, markiert: aus.markiert,
      punkte: datei + Math.max(0, bestPunkte) + Math.min(5, Math.max(0, andere - 1)), fundort: ort, tags: e.tags };
  }
  /* suche(q, opt) -> Treffer-Liste (nach Punkten, höchste zuerst), mit Eigenschaft .gesamt (alle Treffer, auch wenn nur opt.max gezeigt werden)
     Wörter UND, Teilwörter, Gross/klein und Umlaute egal, «Phrase» in Anführungszeichen. opt.max (50). opt.vault: ein Vault oder 'alle' (Standard).
     Jeder Treffer trägt vault (id), vaultName und ordner (Ordner der Notiz im Vault, '' im Hauptordner). */
  V.suche = function (q, opt) {
    opt = opt || {};
    var toks = zerlege(q), out = [], wahl;
    try { wahl = opt.vault && opt.vault !== 'alle' ? [einer(opt.vault)] : ids(); } catch (e) { wahl = []; }
    if (!toks.length) { out.gesamt = 0; return out; }
    wahl.forEach(function (id) {
      var name = def(id).name;
      ixv(id).d.forEach(function (e) {
        var r = bewerte(e, toks);
        if (!r) return;
        r.vault = id; r.vaultName = name;
        var i = e.rel.lastIndexOf('/'); r.ordner = i > 0 ? e.rel.slice(0, i) : '';
        out.push(r);
      });
    });
    out.sort(function (a, b) { return b.punkte - a.punkte || (a.titel < b.titel ? -1 : a.titel > b.titel ? 1 : 0); });
    var gesamt = out.length;
    out = out.slice(0, opt.max || 50);
    out.gesamt = gesamt;
    return out;
  };
  function eintragVon(pfad) {
    var l = ids();
    for (var i = 0; i < l.length; i++) { var e = ixv(l[i]).d.get(pfad); if (e) return { e: e, id: l[i] }; }
    return null;
  }
  /* Abschnitt aus dem Index (ohne Dateizugriff): -> { pfad, rel, titel, abschnitt, text, tags, vault, vaultName } oder null */
  V.abschnitt = function (pfad, nr) {
    var f = eintragVon(pfad);
    if (!f) return null;
    var e = f.e, k = { pfad: e.pfad, rel: e.rel, titel: e.titel, tags: e.tags, vault: f.id, vaultName: def(f.id).name };
    if (!e.ab.length) { k.abschnitt = ''; k.text = ''; return k; }
    var a = e.ab[Math.max(0, Math.min(nr | 0, e.ab.length - 1))];
    k.abschnitt = a.h; k.text = a.t;
    return k;
  };
  /* Die ganze Notiz aus dem Index: Überschriften als Markdown-Zeilen, dazwischen der Text -> { …wie abschnitt(), text } oder null */
  V.notiz = function (pfad) {
    var f = eintragVon(pfad);
    if (!f) return null;
    var e = f.e;
    return { pfad: e.pfad, rel: e.rel, titel: e.titel, tags: e.tags, vault: f.id, vaultName: def(f.id).name, abschnitt: '',
      text: e.ab.map(function (a) { return (a.h ? new Array((a.l || 1) + 1).join('#') + ' ' + a.h + (a.t ? '\n\n' : '') : '') + a.t; }).join('\n\n') };
  };

  /* ---------- Datei lesen, nur in einem Vault ---------- */
  /* lese(pfad) -> Promise<{ pfad, rel, titel, text, vault }>. Lehnt ab, was ausserhalb der drei Vault-Ordner liegt («..», fremder Ordner, versteckte Teile,
     keine .md-Datei) oder eine Verknüpfung ist. */
  V.lese = function (pfad) {
    var w = imVault(pfad);
    if (!w) return Promise.reject(fehler('AUSSERHALB', 'Diese Datei liegt in keinem der drei Vault-Ordner oder ist keine Markdown-Datei und wird nicht gelesen.'));
    var p = w.p, id = w.id;
    return brauchtZugang().then(function () { return fs('lstat', p); }).then(function (st) {
      if (st.isSymbolicLink) throw fehler('AUSSERHALB', 'Verknüpfungen werden nicht gelesen.');
      if (!st.isFile) throw fehler('KEINE_DATEI', 'Das ist keine Datei.');
      if (typeof D.fs.realpath !== 'function') return null;
      return Promise.all([fs('realpath', p), fs('realpath', V.ordner(id))]).then(function (r) {
        if (r[0].indexOf(r[1] + '/') !== 0) throw fehler('AUSSERHALB', 'Diese Datei liegt nicht im Vault-Ordner.');
      });
    }).then(function () { return fs('readFile', p, 'utf8'); }).then(function (text) {
      return { pfad: p, vault: id, rel: relVon(V.ordner(id), p), titel: p.slice(p.lastIndexOf('/') + 1).replace(/\.md$/i, '').normalize('NFC'), text: String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n') };
    });
  };

  /* ---------- Markdown zu einfachem Text ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function inline(s) {   // s ist schon maskiert
    return s.replace(/\*\*(.+?)\*\*|__(.+?)__/g, function (m, a, b) { return '<strong>' + (a || b) + '</strong>'; })
      .replace(/(^|[\s(])\*([^*\s](?:[^*]*[^*\s])?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
      .replace(/(^|[\s(])_([^_\s](?:[^_]*[^_\s])?)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
      .replace(/`([^`]+)`/g, '$1').replace(/~~(.+?)~~/g, '$1');
  }
  /* mdZuHtml(md) -> { html, text }. Nur Absätze, fett (<strong>) und kursiv (<em>): Überschriften werden fette Absätze, Aufzählungen Absätze mit «• »
     (nummerierte mit «1. »), Tabellenzeilen Absätze mit « · », Zitat- und Callout-Zeichen fallen weg, Links, Einbettungen und Kommentare ebenso. */
  V.mdZuHtml = function (md) {
    var zeilen = putze(String(md == null ? '' : md).replace(/\r\n?/g, '\n'), true).split('\n'), aus = [], buf = [], zaun = null;
    function fluss() { if (buf.length) { aus.push({ s: buf.join(' ') }); buf = []; } }
    zeilen.forEach(function (roh) {
      var z = roh, f = /^\s*(```|~~~)/.exec(z), m;
      if (f) { fluss(); zaun = zaun ? null : f[1]; return; }
      if (zaun) { if (z.trim()) aus.push({ s: z.replace(/\s+$/, '') }); return; }
      if (/^\s*>/.test(z)) z = z.replace(/^(\s*>\s?)+/, '').replace(/^\[![^\]]*\][+-]?\s*/, '');
      if (!z.trim()) { fluss(); return; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(z)) { fluss(); return; }
      if ((m = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(z))) { fluss(); aus.push({ s: m[2], fett: true }); return; }
      if (/^\s*\|.*\|\s*$/.test(z)) {
        fluss();
        if (/^[\s|:-]+$/.test(z)) return;
        aus.push({ s: z.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }).filter(Boolean).join(' · ') });
        return;
      }
      if ((m = /^(\s*)[-*+]\s+(.*)$/.exec(z))) {
        fluss();
        var r = m[2], k = /^\[( |x|X)\]\s+(.*)$/.exec(r);
        aus.push({ s: (k ? (k[1] === ' ' ? '☐ ' : '☑ ') + k[2] : (m[1].length >= 2 ? '– ' : '• ') + r) });
        return;
      }
      if ((m = /^\s*(\d+)[.)]\s+(.*)$/.exec(z))) { fluss(); aus.push({ s: m[1] + '. ' + m[2] }); return; }
      buf.push(z.trim());
    });
    fluss();
    var teile = aus.filter(function (a) { return a.s.trim(); }).map(function (a) { var h = inline(esc(a.s.trim())); return a.fett ? '<strong>' + h + '</strong>' : h; });
    var html = teile.map(function (h) { return '<p>' + h + '</p>'; }).join('');
    var text = teile.map(function (h) { return h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }).join('\n\n');
    return { html: html, text: text };
  };

  /* ---------- Leseansicht: Markdown zu sicherem HTML ---------- */
  /* V.mdLesen(md, opt) -> { html, abschnitte: [{ id, h, l, art }], arten, fm }. Rein: kein DOM, kein Zugriff. Aller Text wird maskiert, Roh-HTML erscheint als Text,
     es gibt weder href/src noch Ereignis-Attribute. opt.idPraefix (Standard «vl»). Frontmatter-Werte in fm sind Rohtext (beim Anzeigen maskieren). */
  var VL_MAX = 300000, VL_TIEFE = 8, VL_ZEILE = 10000;
  function vlFold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/ae|oe|ue/g, function (m) { return m.charAt(0); }); }
  var VL_ARTEN = [
    ['lernziele', ['Lernziel', 'Ziele', 'Kompetenz']],
    ['zusammenfassung', ['Zusammenfassung', 'Fazit', 'Überblick', 'Kurzfassung', 'Das Wichtigste', 'Summary']],
    ['aufgaben', ['Aufgabe', 'Auftrag', 'Übung', 'Arbeitsauftrag']],
    ['loesung', ['Lösung', 'Erwartungshorizont', 'Musterlösung', 'Bewertung']],
    ['merke', ['Merke', 'Merksatz', 'Wichtig', 'Kernaussage']],
    ['begriffe', ['Begriff', 'Glossar', 'Definition']],
    ['ablauf', ['Ablauf', 'Vorgehen', 'Schritte']],
    ['reflexion', ['Reflexion']],
    ['quellen', ['Quelle', 'Literatur']]
  ].map(function (a) { return [a[0], new RegExp('^(?:' + a[1].map(vlFold).join('|') + ')')]; });
  V.abschnittArt = function (text) {
    if (typeof text !== 'string') return '';
    var t = vlFold(text).replace(/^[^a-z]+/, '');
    for (var i = 0; i < VL_ARTEN.length; i++) if (VL_ARTEN[i][1].test(t)) return VL_ARTEN[i][0];
    return '';
  };
  var VL_TITEL = { note: 'Notiz', info: 'Info', tip: 'Tipp', hint: 'Tipp', important: 'Wichtig', warning: 'Achtung', caution: 'Achtung', attention: 'Achtung', danger: 'Achtung', error: 'Achtung',
    question: 'Frage', help: 'Frage', faq: 'Frage', example: 'Beispiel', abstract: 'Zusammenfassung', summary: 'Zusammenfassung', tldr: 'Zusammenfassung', todo: 'Aufgabe',
    success: 'Erledigt', check: 'Erledigt', done: 'Erledigt', failure: 'Fehler', fail: 'Fehler', missing: 'Fehler', bug: 'Fehler', quote: 'Zitat', cite: 'Zitat' };
  var VL_TAGZ = '0-9A-Za-z\\u00c0-\\u024f_\\/-';
  var VL_TAG = new RegExp('(^|[\\s(*_~=])#([' + VL_TAGZ + ']*[A-Za-z\\u00c0-\\u024f_\\/-][' + VL_TAGZ + ']*)', 'g');
  function vlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function vlPlain(h) { return h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
  function vlFmt(e) {   // e ist maskiert
    return e.replace(VL_TAG, function (m, v, t) { return v + '<span class="lw-vl-tag">#' + t + '</span>'; })
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*|__(.+?)__/g, function (m, a, b) { return '<strong>' + (a || b) + '</strong>'; })
      .replace(/(^|[\s(>])\*([^*\s](?:[^*]*[^*\s])?)\*(?=[\s).,;:!?<]|$)/g, '$1<em>$2</em>')
      .replace(/(^|[\s(>])_([^_\s](?:[^_]*[^_\s])?)_(?=[\s).,;:!?<]|$)/g, '$1<em>$2</em>')
      .replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/==(.+?)==/g, '<mark class="lw-vl-hl">$1</mark>');
  }
  function vlEinb(name, ziel, bild) {
    var pfad = String(ziel == null ? name : ziel).split(/[?#|]/)[0], e = /\.([A-Za-z0-9]+)$/.exec(pfad), md = e ? e[1].toLowerCase() === 'md' : !bild;
    var n = String(name).replace(/\\/g, '/').split('/').pop();
    if (md) n = n.replace(/\.md$/i, '');
    return '<span class="lw-vl-einbettung">' + (md ? 'Eingebettet' : 'Bild') + ': ' + vlEsc(n) + '</span>';
  }
  function vlProc(s, st) {
    function sp(h) { st.push(h); return '\u0001' + (st.length - 1) + '\u0002'; }
    s = s.replace(/`([^`\n]+)`/g, function (m, c) { return sp('<code>' + vlEsc(c) + '</code>'); })
      .replace(/!\[\[([^\]\n]*)\]\]/g, function (m, t) { var z = t.split('|')[0].split('#')[0]; return sp(vlEinb(z, z, false)); })
      .replace(/!\[([^\]\n]*)\]\(((?:[^()\n]|\([^()\n]*\))*)\)/g, function (m, a, u) { return sp(vlEinb(a.trim() || u, u, true)); })
      .replace(/\[\^([^\]\s]+)\]/g, function (m, t) { return sp('<sup>' + vlEsc(t) + '</sup>'); })
      .replace(/\[\[([^\]\n]*)\]\]/g, function (m, t) {
        var p = t.split('|'), ziel = p[0], alias = p.slice(1).join('|').trim(), x = alias || ziel.split('#')[0].trim() || ziel.replace(/^#+/, '').trim();
        return sp('<span class="lw-vl-link">' + vlEsc(x) + '</span>');
      })
      .replace(/\[([^\]\n]*)\]\(((?:[^()\n]|\([^()\n]*\))*)\)/g, function (m, t) { return sp('<span class="lw-vl-link">' + vlFmt(vlEsc(t)) + '</span>'); });
    return vlFmt(vlEsc(s));
  }
  function vlInline(roh) {
    var s = String(roh);
    if (s.length > VL_ZEILE) return vlEsc(s);
    var st = [];
    s = vlProc(s.replace(/[\u0001\u0002]/g, ''), st);
    for (var n = 0; n < 6 && s.indexOf('\u0001') >= 0; n++) s = s.replace(/\u0001(\d+)\u0002/g, function (m, i) { return st[+i]; });
    return s;
  }
  function vlHr(l) { return /^ {0,3}([-*_])(\s*\1){2,}\s*$/.test(l); }
  function vlListe(l) { return /^(\s*)([-*+]|\d{1,9}[.)])(?:\s+(.*))?$/.exec(l); }
  function vlTab(l) { return /^\s*\|[^\n]*\|\s*$/.test(l); }
  function vlBreite(w) { return w.replace(/\t/g, '    ').length; }
  function vlStart(l) { return /^\s*(```|~~~)/.test(l) || /^ {0,3}#{1,6}(\s|$)/.test(l) || /^\s{0,3}>/.test(l) || vlHr(l) || !!vlListe(l) || vlTab(l); }
  function vlZellen(l) {
    var t = l.trim().replace(/^\|/, ''), z = [], c = '', ende = false;
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i); ende = false;
      if (ch === '\\' && t.charAt(i + 1) === '|') { c += '|'; i++; } else if (ch === '|') { z.push(c); c = ''; ende = true; } else c += ch;
    }
    if (c !== '' || !ende) z.push(c);
    return z.map(function (x) { return x.trim(); });
  }
  function vlListeHtml(L) {
    var tag = L.ord ? 'ol' : 'ul', a = (L.ord && L.start !== 1) ? ' start="' + L.start + '"' : '';
    return '<' + tag + a + '>' + L.items.map(function (it) {
      var t = it.t.slice(), k = /^\[( |x|X)\](?:\s+(.*))?$/.exec(t[0]), kids = it.kids.map(vlListeHtml).join('');
      if (k) { t[0] = k[2] || ''; return '<li class="lw-vl-task" data-erledigt="' + (k[1] === ' ' ? '0' : '1') + '"><span class="lw-vl-box" aria-hidden="true">' + (k[1] === ' ' ? '☐' : '☑') + '</span> ' + t.map(vlInline).join('<br>') + kids + '</li>'; }
      return '<li>' + t.map(vlInline).join('<br>') + kids + '</li>';
    }).join('') + '</' + tag + '>';
  }
  function vlBaue(zeilen, tiefe, top) {   // -> Liste aus HTML-Texten und (nur oben) Überschriften { kopf, l, html }
    var aus = [], i = 0, n = zeilen.length, z, m;
    while (i < n) {
      z = zeilen[i];
      if (!z.trim()) { i++; continue; }
      if ((m = /^\s*(```|~~~)/.exec(z))) {
        var code = []; i++;
        while (i < n && zeilen[i].replace(/^\s+/, '').indexOf(m[1]) !== 0) code.push(zeilen[i++]);
        i++;
        aus.push('<pre class="lw-vl-code"><code>' + vlEsc(code.join('\n')) + '</code></pre>');
        continue;
      }
      if ((m = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/.exec(z))) {
        var ht = vlInline((m[2] || '').replace(/\s+#+\s*$/, '').replace(/^#+$/, ''));
        aus.push(top ? { kopf: true, l: m[1].length, html: ht } : '<p><strong>' + ht + '</strong></p>');
        i++; continue;
      }
      if (vlHr(z)) { aus.push('<hr>'); i++; continue; }
      if (/^\s{0,3}>/.test(z) && tiefe < VL_TIEFE) {
        var q = [];
        while (i < n && /^\s{0,3}>/.test(zeilen[i])) { q.push(zeilen[i].replace(/^\s{0,3}>[ \t]?/, '')); i++; }
        var c = /^\[!([^\]\s]*)\][+-]?[ \t]*(.*)$/.exec(q[0]);
        if (c) {
          var typ = c[1].toLowerCase(), titel = c[2].trim();
          if (!/^[a-z-]+$/.test(typ)) typ = 'note';
          aus.push('<aside class="lw-vl-callout" data-callout="' + typ + '"><div class="lw-vl-callout-t">' + (titel ? vlInline(titel) : vlEsc(VL_TITEL[typ] || typ)) + '</div>' +
            vlBaue(q.slice(1), tiefe + 1, false).join('') + '</aside>');
        } else aus.push('<blockquote>' + vlBaue(q, tiefe + 1, false).join('') + '</blockquote>');
        continue;
      }
      if (vlTab(z)) {
        var rows = [];
        while (i < n && vlTab(zeilen[i])) rows.push(vlZellen(zeilen[i++]));
        var kopf = rows.length > 1 && rows[1].length > 0 && rows[1].every(function (x) { return /^:?-+:?$/.test(x); });
        var zeile = function (r, t) { return '<tr>' + r.map(function (x) { return '<' + t + '>' + vlInline(x) + '</' + t + '>'; }).join('') + '</tr>'; };
        aus.push('<div class="lw-vl-tabelle"><table>' + (kopf ? '<thead>' + zeile(rows[0], 'th') + '</thead>' : '') +
          '<tbody>' + rows.slice(kopf ? 2 : 0).map(function (r) { return zeile(r, 'td'); }).join('') + '</tbody></table></div>');
        continue;
      }
      if ((m = vlListe(z))) {
        var items = [], l, m2, j;
        while (i < n) {
          l = zeilen[i];
          if (!l.trim()) {
            j = i + 1; while (j < n && !zeilen[j].trim()) j++;
            if (j < n && !vlHr(zeilen[j]) && (m2 = vlListe(zeilen[j])) && vlBreite(m2[1]) > 0) { i = j; continue; }
            break;
          }
          if (vlHr(l)) break;
          if ((m2 = vlListe(l))) { items.push({ w: vlBreite(m2[1]), ord: /\d/.test(m2[2].charAt(0)), nr: m2[2], t: [m2[3] || ''] }); i++; continue; }
          if (!items.length || vlStart(l)) break;
          items[items.length - 1].t.push(l.trim()); i++;
        }
        var wurzel = [], stapel = [];
        var neu = function (besitzer, it) { var L = { ord: it.ord, start: it.ord ? parseInt(it.nr, 10) : 1, items: [] }; besitzer.push(L); stapel.push({ w: it.w, L: L, besitzer: besitzer }); };
        items.forEach(function (it) {
          var o = stapel[stapel.length - 1];
          while (stapel.length > 1 && o.w - it.w >= 2) { stapel.pop(); o = stapel[stapel.length - 1]; }
          if (!o) neu(wurzel, it);
          else if (it.w - o.w >= 2) neu(o.L.items[o.L.items.length - 1].kids, it);
          else if (o.L.ord !== it.ord) { stapel.pop(); neu(o.besitzer, it); }
          stapel[stapel.length - 1].L.items.push({ t: it.t, kids: [] });
        });
        aus.push(wurzel.map(vlListeHtml).join(''));
        continue;
      }
      var p = [z.trim()]; i++;
      while (i < n && zeilen[i].trim() && !vlStart(zeilen[i])) p.push(zeilen[i++].trim());
      aus.push('<p>' + p.map(vlInline).join('<br>') + '</p>');
    }
    return aus;
  }
  function vlKomm(s) {   // %%Kommentar%% und <!-- -->, ausser in Codeblöcken
    var z = s.split('\n'), aus = [], buf = [], zaun = null;
    function leere() { if (buf.length) { aus.push(buf.join('\n').replace(/%%[\s\S]*?%%/g, '').replace(/<!--[\s\S]*?-->/g, '')); buf = []; } }
    z.forEach(function (l) {
      var f = /^\s*(```|~~~)/.exec(l);
      if (zaun) { aus.push(l); if (f && f[1] === zaun) zaun = null; return; }
      if (f) { leere(); zaun = f[1]; aus.push(l); return; }
      buf.push(l);
    });
    leere();
    return aus.join('\n');
  }
  function vlFront(s) {
    var fm = {};
    if (!/^---[ \t]*\n/.test(s)) return { fm: fm, rest: s };
    var z = s.split('\n'), e = -1, k, m, cur = null, liste = [];
    for (k = 1; k < z.length; k++) if (/^(---|\.\.\.)[ \t]*$/.test(z[k])) { e = k; break; }
    if (e < 0) return { fm: fm, rest: s };
    for (k = 1; k < e; k++) {
      var l = z[k];
      if (/^[^\s:#-][^:]*?\s*:/.test(l) && (m = /^([^:]*?)\s*:\s*(.*)$/.exec(l))) {
        var v = m[2].trim(); cur = null;
        if (m[1] === '__proto__') continue;
        if (v === '') { cur = m[1]; liste = []; fm[cur] = ''; }
        else if (/^\[.*\]$/.test(v)) fm[m[1]] = v.slice(1, -1).split(',').map(entferneAnfuehrung).filter(Boolean).join(', ');
        else fm[m[1]] = entferneAnfuehrung(v);
      } else if (cur && (m = /^\s*-\s+(.*)$/.exec(l))) { liste.push(entferneAnfuehrung(m[1])); fm[cur] = liste.join(', '); }
    }
    return { fm: fm, rest: z.slice(e + 1).join('\n') };
  }
  V.mdLesen = function (md, opt) {
    opt = opt || {};
    if (md == null) return { html: '', abschnitte: [], arten: [], fm: {} };
    var s = String(md).replace(/^﻿/, '').replace(/\r\n?/g, '\n'), zu = false;
    if (s.length > VL_MAX) { s = s.slice(0, VL_MAX); zu = true; }
    try {
      var pre = /^[A-Za-z0-9_-]+$/.test(opt.idPraefix || '') ? opt.idPraefix : 'vl', fr = vlFront(s);
      var teile = vlBaue(vlKomm(fr.rest).split('\n'), 0, true), html = '', abs = [], arten = [], cur = null, buf = '', nr = 0;
      var zu_ = function () {
        if (cur) html += '<section class="lw-vl-ab" data-art="' + cur.art + '">' + cur.kopf + buf + '</section>';
        else if (buf) html += '<section class="lw-vl-ab">' + buf + '</section>';
        buf = ''; cur = null;
      };
      teile.forEach(function (t) {
        if (typeof t === 'string') { buf += t; return; }
        zu_();
        var id = pre + '-' + (++nr), h = vlPlain(t.html), art = V.abschnittArt(h), tag = 'h' + Math.min(t.l + 1, 6);
        abs.push({ id: id, h: h, l: t.l, art: art });
        if (art && arten.indexOf(art) < 0) arten.push(art);
        cur = { art: art, kopf: '<' + tag + ' class="lw-vl-h" id="' + id + '">' + t.html + '</' + tag + '>' };
      });
      zu_();
      if (zu) html += '<p class="lw-vl-hinweis">Der Rest ist zu lang für die Ansicht.</p>';
      return { html: html, abschnitte: abs, arten: arten, fm: fr.fm };
    } catch (e) {
      return { html: '<p>' + vlEsc(s) + '</p>', abschnitte: [], arten: [], fm: {} };
    }
  };

  /* V.inhalt(treffer, umfang) -> Promise<{ md, titel, abschnitt, rel, vault, vaultName, ausDatei }>. umfang: 'abschnitt' (Standard) oder 'notiz'.
     Liest wenn möglich die Datei selbst (dort steht fett noch drin) und fällt sonst auf den Index zurück. Schreibt nichts. */
  V.inhalt = function (t, umfang) {
    var ganz = umfang === 'notiz', idx = ganz ? V.notiz(t.pfad) : V.abschnitt(t.pfad, t.abschnittNr);
    if (!idx) return Promise.resolve(null);
    var aus = { titel: idx.titel, rel: idx.rel, vault: idx.vault, vaultName: idx.vaultName, abschnitt: idx.abschnitt };
    function ausIndex() {
      aus.md = ganz ? '# ' + idx.titel + '\n\n' + idx.text : (idx.abschnitt ? '# ' + idx.abschnitt + '\n\n' : '') + idx.text; aus.ausDatei = false; return aus;
    }
    var ix0 = eintragVon(t.pfad), a0 = !ganz && ix0 && ix0.e.ab.length ? ix0.e.ab[Math.max(0, Math.min(t.abschnittNr | 0, ix0.e.ab.length - 1))] : null;
    return V.lese(t.pfad).then(function (f) {
      var e = parse(f.text, t.pfad.slice(t.pfad.lastIndexOf('/') + 1), true), kopf = function (a) { return a.h ? new Array((a.l || 1) + 1).join('#') + ' ' + a.h + '\n\n' : ''; };
      if (ganz) { aus.md = '# ' + idx.titel + '\n\n' + e.ab.map(function (a) { return kopf(a) + a.r; }).join('\n\n'); aus.ausDatei = true; return aus; }
      var a = null, i;
      if (a0 && e.ab[t.abschnittNr | 0] && e.ab[t.abschnittNr | 0].h === a0.h) a = e.ab[t.abschnittNr | 0];
      else if (a0) for (i = 0; i < e.ab.length; i++) if (e.ab[i].h === a0.h) { a = e.ab[i]; break; }
      if (!a) return ausIndex();
      aus.md = kopf(a) + a.r; aus.ausDatei = true; return aus;
    }, ausIndex);
  };

  /* ---------- Zitat und Text einfügen ---------- */
  /* zitat(treffer) -> { html, text, quelle }. Der Text kommt aus dem Index; HTML ist maskiert (LW.esc). */
  V.zitat = function (t) {
    var a = V.abschnitt(t.pfad, t.abschnittNr);
    if (!a) return null;
    var quelle = 'Vault: ' + a.titel + (a.abschnitt ? ' › ' + a.abschnitt : '') + ' (' + a.vaultName + ': ' + a.rel + ')';
    var absaetze = (a.text || a.abschnitt || a.titel).split(/\n{2,}/).map(function (s) { return s.replace(/\n/g, ' ').trim(); }).filter(Boolean);
    var html = '<blockquote>' + absaetze.map(function (s) { return '<p>' + LW.esc(s) + '</p>'; }).join('') + '</blockquote><p><em>' + LW.esc(quelle) + '</em></p>';
    return { html: html, text: absaetze.join('\n\n') + '\n\n' + quelle, quelle: quelle };
  };
  function inZwischenablage(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return kopierAlt(text); });
    return Promise.resolve(kopierAlt(text));
  }
  function kopierAlt(text) {
    try {
      var ta = el('textarea', { style: { position: 'fixed', left: '-9999px' } }); ta.value = text; document.body.appendChild(ta); ta.select();
      var ok = document.execCommand && document.execCommand('copy'); ta.remove(); return !!ok;
    } catch (e) { return false; }
  }
  /* Schnittstelle zum Kern: LW.einfuegenHtml(html, opt) -> true/false, falls es sie gibt (siehe EINBAU-vault.md). Gibt es sie nicht, geht der Text in die Zwischenablage.
     -> Promise<'eingefuegt'|'kopiert'|'nichts'> */
  function ablegen(html, text, opt, was) {
    if (typeof LW.einfuegenHtml === 'function') {
      var r;
      try { r = LW.einfuegenHtml(html, opt); }
      catch (e) { fehl(was + ' liess sich nicht einfügen', e); return Promise.resolve('nichts'); }
      return Promise.resolve(r).then(function (ok) {
        if (ok === false) { ui.toast(was + ' liess sich nicht einfügen. Setz den Cursor in einen Text und versuch es nochmals.', 'hinweis'); return 'nichts'; }
        return 'eingefuegt';
      });
    }
    return inZwischenablage(text).then(function (ok) {
      if (ok) { ui.toast(was + ' ist in der Zwischenablage (Einfügen mit ⌘V). Direktes Einfügen ist noch nicht verfügbar.', 'hinweis'); return 'kopiert'; }
      ui.toast(was + ' liess sich weder einfügen noch kopieren.', 'fehler'); return 'nichts';
    });
  }
  V.zitatEinfuegen = function (t) {
    var z = V.zitat(t);
    if (!z) return Promise.resolve('nichts');
    return ablegen(z.html, z.text, { vorlage: 'zitat', text: z.text, quelle: z.quelle }, 'Das Zitat');
  };
  /* Fügt den Abschnitt (umfang 'abschnitt') oder die ganze Notiz (umfang 'notiz') als normalen Text an der Schreibmarke ein: Absätze, Aufzählungspunkte, fett. */
  V.einfuegen = function (t, umfang) {
    return V.inhalt(t, umfang).then(function (r) {
      if (!r) { ui.toast('Diese Notiz ist nicht mehr im Index. Lies den Vault neu ein.', 'hinweis'); return 'nichts'; }
      var m = V.mdZuHtml(r.md);
      if (!m.html) { ui.toast('Hier ist kein Text zum Einfügen.', 'hinweis'); return 'nichts'; }
      return ablegen(m.html, m.text, { vorlage: 'standard', text: m.text }, 'Der Text');
    }, function (e) { fehl('Die Notiz liess sich nicht lesen', e); return 'nichts'; });
  };

  /* ================= Oberfläche: Reiter «Vaults» in der rechten Leiste ================= */
  /* Text mit hervorgehobenen Bereichen als DOM (nie als HTML) */
  function markiertAls(huelle, text, bereich) {
    var p = 0;
    bereich.forEach(function (b) {
      if (b[0] > p) huelle.appendChild(document.createTextNode(text.slice(p, b[0])));
      huelle.appendChild(el('mark', { text: text.slice(b[0], b[1]) }));
      p = b[1];
    });
    if (p < text.length) huelle.appendChild(document.createTextNode(text.slice(p)));
    return huelle;
  }
  /* Suchtreffer in schon gesetztem DOM markieren (nur Textknoten, nie HTML). klasse '' = einfaches <mark>. */
  function markiereIn(wurzel, q, klasse) {
    if (!q || !String(q).trim() || !document.createTreeWalker) return;
    var tw = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, null, false), liste = [], n, summe = 0;
    while ((n = tw.nextNode())) if (n.nodeValue && n.nodeValue.trim()) liste.push(n);
    liste.forEach(function (k) {
      if (summe > 500) return;
      var s = k.nodeValue, b = V.bereiche(s, q);
      if (!b || !b.length) return;
      var f = document.createDocumentFragment(), p = 0;
      b.forEach(function (x) {
        if (x[0] > p) f.appendChild(document.createTextNode(s.slice(p, x[0])));
        f.appendChild(el('mark', { class: klasse || null, text: s.slice(x[0], x[1]) }));
        p = x[1]; summe++;
      });
      if (p < s.length) f.appendChild(document.createTextNode(s.slice(p)));
      k.parentNode.replaceChild(f, k);
    });
  }
  function zeit(ms) { var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function zahl(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }
  var FUND = { titel: 'Titel', ueberschrift: 'Überschrift', text: 'Text', tag: 'Tag', feld: 'Angabe', link: 'Link' };
  var WAHLEN = VAULTS.map(function (d) { return [d.id, d.name]; }).concat([['alle', 'Alle']]);

  /* Der Zustand liegt im Modul, nicht im Blatt: Die Leiste zeichnet ihr Blatt oft neu (bei jeder Auswahl im Text), Suche und Treffer bleiben. */
  var P = { wahl: 'alle', geladen: false, q: '', umfang: 'abschnitt', treffer: [], gewaehlt: -1, pfad: '', fortschritt: '', gestartet: false, ohneRecht: false, timer: null, r: null };
  function ladeWahl() {
    if (P.geladen) return;
    P.geladen = true;
    var w = LW.ablage && LW.ablage.gemerkt ? LW.ablage.gemerkt(MERKE_WAHL, 'alle') : 'alle';
    P.wahl = w === 'alle' || def(w) ? w : 'alle';
  }
  function lebt() { return !!(P.r && P.r.liste && P.r.liste.isConnected); }

  function zeigeStatus() {
    lvStatus();
    if (!lebt()) return;
    var r = P.r, s = V.stand(false, P.wahl), l = V.letzter(P.wahl), nl = l ? l.fehler.length + l.fehlerOrdner.length : 0, t;
    if (s.laeuft) t = P.fortschritt || 'Liest …';
    else if (s.dateien) t = zahl(s.dateien) + ' Seiten' + (s.stand ? ' · Stand ' + zeit(s.stand) : '') + (nl ? ' · ' + nl + ' nicht lesbar' : '');
    else if (P.ohneRecht) t = 'Die App darf deine Dateien noch nicht lesen. «Einlesen» fragt danach.';
    else t = 'Noch nichts eingelesen.';
    r.status.textContent = t;
    r.pfad.textContent = P.wahl === 'alle' ? '' : V.ordner(P.wahl);
    r.knStopp.hidden = !s.laeuft;
    r.knEinlesen.disabled = s.laeuft;
    r.knEinlesen.lastChild.textContent = s.dateien ? 'Neu einlesen' : 'Einlesen';
    r.knOrdner.hidden = P.wahl === 'alle';
  }
  function setzeAktionen() {
    if (!lebt()) return;
    [P.r.knEinfuegen, P.r.knZitat].forEach(function (b) { if (P.gewaehlt < 0) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
  }
  var vorNr = 0;
  function zeigeVorschau() {
    if (!lebt()) return;
    var v = P.r.vorschau, t = P.treffer[P.gewaehlt];
    v.textContent = '';
    setzeAktionen();
    if (!t) { v.appendChild(el('p', { class: 'lw-vp-leer', text: P.treffer.length ? 'Wähle oben einen Treffer.' : 'Die Vorschau erscheint hier.' })); return; }
    var ganz = P.umfang === 'notiz', a = ganz ? V.notiz(t.pfad) : V.abschnitt(t.pfad, t.abschnittNr);
    if (!a) { v.appendChild(el('p', { class: 'lw-vp-leer', text: 'Diese Seite ist nicht mehr im Index. Lies den Vault neu ein.' })); return; }
    v.appendChild(el('h3', { class: 'lw-vp-titel', text: a.titel + (!ganz && a.abschnitt ? ' › ' + a.abschnitt : '') }));
    v.appendChild(el('div', { class: 'lw-vp-ort', text: a.vaultName + ' · ' + a.rel + (a.tags.length ? ' · ' + a.tags.map(function (x) { return '#' + x; }).join(' ') : '') }));
    v.appendChild(el('div', { class: 'lw-vp-pillen lw-vp-pillen--klein', role: 'group', 'aria-label': 'Umfang' }, [['abschnitt', 'Abschnitt'], ['notiz', 'Ganze Notiz']].map(function (x) {
      return el('button', { type: 'button', class: 'lw-vp-pille', 'aria-pressed': P.umfang === x[0] ? 'true' : 'false', data: { umfang: x[0] }, text: x[1], on: { click: function () { P.umfang = x[0]; zeigeVorschau(); } } });
    })));
    var tx = a.text || '(Hier ist kein Text.)', nr = ++vorNr;
    if (tx.length > 8000) tx = tx.slice(0, 8000) + ' …';
    var box = el('div', { class: 'lw-vp-text lw-vp-formatiert', text: tx });
    v.appendChild(box);
    function setze(md) {   // sicher: V.mdLesen maskiert alles
      box.innerHTML = V.mdLesen(md, { idPraefix: 'vp' }).html;
      markiereIn(box, P.q, '');
    }
    if (a.text) setze(tx);   // sofort aus dem Index, danach (wenn möglich) aus der Datei mit allen Auszeichnungen
    V.inhalt(t, P.umfang).then(function (r) {
      if (nr !== vorNr || !box.isConnected || !r) return;
      var md = String(r.md).replace(/^#[^\n]*\n+/, '');
      if (md.length > 8000) md = md.slice(0, 8000) + ' …';
      if (md.trim()) setze(md);
    }, function () { /* Index-Fassung bleibt */ });
  }
  function waehle(i, fokus) {
    if (!lebt()) return;
    P.gewaehlt = i; P.pfad = P.treffer[i] ? P.treffer[i].pfad : '';
    Array.prototype.forEach.call(P.r.liste.children, function (k, n) {
      k.setAttribute('aria-selected', n === i ? 'true' : 'false');
      if (n === i) { if (k.scrollIntoView) k.scrollIntoView({ block: 'nearest' }); if (fokus) k.focus(); }
    });
    zeigeVorschau();
  }
  function zeichneListe() {
    if (!lebt()) return;
    var r = P.r, q = P.q.trim();
    r.liste.textContent = '';
    P.treffer = q ? V.suche(q, { max: 30, vault: P.wahl }) : [];
    r.zaehler.textContent = q ? (P.treffer.gesamt > P.treffer.length ? P.treffer.length + ' von ' + P.treffer.gesamt + ' Treffern' : P.treffer.gesamt + (P.treffer.gesamt === 1 ? ' Treffer' : ' Treffer')) : '';
    if (!P.treffer.length) {
      var s = V.stand(false, P.wahl);
      var lt = !q ? (s.dateien ? 'Gib ein Wort ein.' : s.laeuft ? 'Der Vault wird gerade gelesen …' : 'Noch nichts eingelesen.') : (s.laeuft ? 'Noch nichts gefunden, der Vault wird noch gelesen …' : 'Nichts gefunden.');
      r.liste.appendChild(ui.leer ? ui.leer({ text: lt, klein: true }) : el('div', { class: 'lw-vp-leer', text: lt }));
      P.gewaehlt = -1; zeigeVorschau(); return;
    }
    P.treffer.forEach(function (t, i) {
      var fund = [].concat(t.fundort || []).map(function (x) { return FUND[x] || x; }).join(', ');
      var ort = (P.wahl === 'alle' ? t.vaultName + (t.ordner ? ' · ' : '') : '') + t.ordner;
      var b = el('button', { type: 'button', class: 'lw-vp-eintrag', role: 'option', 'aria-selected': 'false', data: { pfad: t.pfad }, on: { click: function () { waehle(i); } } }, [
        el('span', { class: 'lw-vp-t', text: t.titel }),
        ort ? el('span', { class: 'lw-vp-ordner', text: ort }) : null,
        t.abschnitt ? markiertAls(el('span', { class: 'lw-vp-abschn' }), '› ' + t.abschnitt, (t.abschnittMarkiert || []).map(function (x) { return [x[0] + 2, x[1] + 2]; })) : null,
        t.ausschnitt ? markiertAls(el('span', { class: 'lw-vp-aus' }), t.ausschnitt, t.markiert) : null,
        fund ? el('span', { class: 'lw-vp-fund', text: 'Fundstelle: ' + fund }) : null
      ]);
      b.addEventListener('dblclick', function () { waehle(i); V.leseansicht(); });
      b.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); waehle(i); V.leseansicht(); }
        else if (ev.key === 'ArrowDown' && i < P.treffer.length - 1) { ev.preventDefault(); waehle(i + 1, true); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); if (i > 0) waehle(i - 1, true); else r.feld.focus(); }
      });
      r.liste.appendChild(b);
    });
    var alt = -1;
    P.treffer.forEach(function (t, i) { if (t.pfad === P.pfad) alt = i; });
    waehle(alt >= 0 ? alt : 0);
  }
  function aktualisiere() { zeigeStatus(); zeichneListe(); if (lvOffen()) lvSuche(); }

  function einlesen(neu, wahl) {
    if (V.stand().laeuft) return Promise.resolve();
    P.fortschritt = 'Liest …'; zeigeStatus();
    return rechtFrage(true).then(function (darf) {
      if (!darf) { P.ohneRecht = true; throw fehler('EPERM', 'Die App darf deine Dateien nicht lesen. Unter «App und Dateien» kannst du das Recht erteilen.'); }
      P.ohneRecht = false;
      return V.indexieren(function (f) {
        P.fortschritt = f.phase === 'ordner' ? 'Sucht in ' + V.name(f.vault) + ' …' : V.name(f.vault) + ': ' + zahl(f.geprueft) + ' von ' + zahl(f.gesamt) + (f.fehler ? ' · ' + f.fehler + ' nicht lesbar' : '');
        zeigeStatus();
      }, { speichern: true, vault: wahl || 'alle' });
    }).then(function (r) {
      var nl = r.fehler.length + r.fehlerOrdner.length;
      if (r.abgebrochen) ui.toast('Das Einlesen wurde abgebrochen. Der bisherige Stand bleibt durchsuchbar.', 'hinweis');
      else if (r.fehlerVaults && r.fehlerVaults.length) ui.toast(r.fehlerVaults.map(function (f) { return f.text; }).join(' '), 'hinweis');
      else if (neu && nl) ui.toast(nl + ' Datei(en) oder Ordner liessen sich nicht lesen. Der Rest ist durchsuchbar.', 'hinweis');
      else if (neu) ui.toast('Eingelesen: ' + zahl(r.dateien) + ' Seiten (' + r.neu + ' neu, ' + r.geaendert + ' geändert, ' + r.entfernt + ' entfernt).', 'ok');
    }, function (e) {
      fehl('Der Vault liess sich nicht einlesen', e);
    }).then(function () { P.fortschritt = ''; aktualisiere(); });
  }
  function ordnerAendern(id) {
    id = id || (P.wahl === 'alle' ? null : P.wahl);
    if (!id) { ui.toast('Wähle zuerst BFS, Didaktik oder Aufgaben.', 'hinweis'); return Promise.resolve(); }
    return ui.eingabe('Ordner für ' + V.name(id), 'Ordner auf deinem Mac (zum Beispiel ' + def(id).standard + ')', V.ordner(id), 'Übernehmen').then(function (p) {
      if (!p) return;
      var n;
      try { n = V.setzeOrdner(p, id); } catch (e) { fehl('Der Ordner liess sich nicht ändern', e); return; }
      return V.ordnerPruefen(id).then(function () { ui.toast(V.name(id) + ' liegt jetzt in ' + n + '.', 'ok'); }, function (e) { fehl('Der Ordner liess sich nicht prüfen', e, 'hinweis'); })
        .then(function () { aktualisiere(); return einlesen(true, id); });
    });
  }
  /* Beim ersten Zeigen: gespeicherten Index laden (schnell), dann nur Geändertes nachladen. Fragt nicht nach dem Recht; das tut erst «Einlesen». */
  function starte() {
    if (P.gestartet || V.grund()) return;
    P.gestartet = true;
    rechtFrage(false).then(function (darf) {
      if (!darf) { P.ohneRecht = true; aktualisiere(); return; }
      return (V.stand().dateien ? Promise.resolve() : V.ladeIndex()).then(function () { aktualisiere(); return einlesen(false, 'alle'); });
    });
  }
  function nimm(art) {
    var t = P.treffer[P.gewaehlt];
    if (!t) { ui.toast('Wähle zuerst einen Treffer.', 'hinweis'); return; }
    var imOriginal = !!(LW.hoBand && LW.hoBand.an && LW.hoBand.an());   // nacht-band: im Original-Modus fügt 35o ins Original ein
    if (!imOriginal && (!LW.zustand || !LW.zustand.doc)) { ui.toast('Öffne zuerst ein Dokument.', 'hinweis'); return; }
    if (!imOriginal && typeof LW.einfuegenHtml === 'function' && LW.gesperrt && LW.gesperrt()) { ui.toast(LW.gesperrt(), 'hinweis'); return; }
    if (art === 'zitat') V.zitatEinfuegen(t); else V.einfuegen(t, P.umfang);
  }

  /* Zeichnet den Reiter in das Blatt der Leiste (17-panel.js). Ohne Dateizugriff steht nur der Grund da. */
  LW.vaultPanel = function (ziel) {
    ladeWahl();
    var g = V.grund();
    if (g) {
      P.r = null;
      if (!geprueft) pruefung.then(function () { if (LW.panelNeu) LW.panelNeu(); });
      ziel.appendChild(el('p', { class: 'lw-kachel lw-vp-grund', data: { vault: 'grund' } }, [ui.sym('bibliothek'), el('span', { text: g })]));
      return;
    }
    var feld = el('input', { class: 'lw-eingabe', type: 'search', id: 'lw-vp-suche', placeholder: 'Suchen …', 'aria-label': 'Im Vault suchen, «Phrase» in Anführungszeichen', autocomplete: 'off', spellcheck: 'false', value: P.q });
    var pillen = el('div', { class: 'lw-vp-pillen', role: 'group', 'aria-label': 'Vault wählen' }, WAHLEN.map(function (x) {
      return el('button', { type: 'button', class: 'lw-vp-pille', 'aria-pressed': P.wahl === x[0] ? 'true' : 'false', data: { vault: x[0] }, text: x[1], on: { click: function () {
        P.wahl = x[0]; P.pfad = '';
        if (LW.ablage && LW.ablage.merke) LW.ablage.merke(MERKE_WAHL, P.wahl);
        Array.prototype.forEach.call(pillen.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-vault') === P.wahl ? 'true' : 'false'); });
        aktualisiere();
      } } });
    }));
    var kn = function (text, aktion, klasse) {
      var b = ui.knopf(text, klasse || 'ghost', aktion); b.classList.add('lw-knopf--klein', 'lw-vp-knopf');
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      return b;
    };
    var status = el('div', { class: 'lw-vp-stand', role: 'status' }), pfad = el('div', { class: 'lw-vp-ort' });
    var knEinlesen = kn('Einlesen', function () { einlesen(true, P.wahl); }), knOrdner = kn('Ordner ändern', function () { ordnerAendern(); }), knStopp = kn('Abbrechen', function () { V.abbrechen(); });
    knStopp.hidden = true;
    var zaehler = el('div', { class: 'lw-vp-zaehler', role: 'status' });
    var liste = el('div', { class: 'lw-vp-liste', role: 'listbox', 'aria-label': 'Treffer' });
    var vorschau = el('div', { class: 'lw-vp-vorschau', 'aria-live': 'polite' });
    var knEinfuegen = kn('An der Schreibmarke einfügen', function () { nimm('text'); }, 'haupt'), knZitat = kn('Als Zitat einfügen', function () { nimm('zitat'); });
    P.r = { feld: feld, status: status, pfad: pfad, zaehler: zaehler, liste: liste, vorschau: vorschau, knEinlesen: knEinlesen, knOrdner: knOrdner, knStopp: knStopp, knEinfuegen: knEinfuegen, knZitat: knZitat };
    ziel.appendChild(el('div', { class: 'lw-kachel lw-vp-kopf' }, [pillen, feld, zaehler]));
    ziel.appendChild(el('div', { class: 'lw-kachel lw-vp-statuskachel' }, [status, pfad, el('div', { class: 'lw-vp-knoepfe' }, [knEinlesen, knOrdner, knStopp])]));
    ziel.appendChild(liste);
    var knLesen = ui.knopf('Gross lesen', 'haupt', function () { V.leseansicht(); });
    knLesen.classList.add('lw-vp-knopf', 'lw-vp-gross'); knLesen.setAttribute('data-vault-lesen', '1');
    knLesen.addEventListener('mousedown', function (e) { e.preventDefault(); });
    ziel.appendChild(knLesen);
    ziel.appendChild(el('div', { class: 'lw-kachel lw-vp-vorschaukachel' }, [vorschau]));
    ziel.appendChild(el('div', { class: 'lw-vp-aktionen' }, [knEinfuegen, knZitat]));
    var timer = null;
    feld.addEventListener('input', function () { P.q = feld.value; clearTimeout(timer); timer = setTimeout(zeichneListe, 120); });
    feld.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' && P.treffer.length) { ev.preventDefault(); waehle(Math.max(0, Math.min(P.treffer.length - 1, P.gewaehlt)), true); }
      else if (ev.key === 'Enter') { ev.preventDefault(); clearTimeout(timer); P.q = feld.value; zeichneListe(); }
    });
    aktualisiere();
    starte();
  };

  /* Öffnet den Reiter «Vaults» und setzt die Schreibmarke ins Suchfeld. anfrage: Suchtext (optional). */
  V.oeffne = function (anfrage) {
    if (typeof anfrage === 'string') P.q = anfrage;
    if (LW.zustand && LW.zustand.ansicht !== 'editor' && LW.zeigeAnsicht) LW.zeigeAnsicht('editor');
    if (LW.zeigePanel) LW.zeigePanel('vaults');
    setTimeout(function () { var f = document.getElementById('lw-vp-suche'); if (f && f.focus) f.focus(); }, 0);
    return true;
  };

  /* ================= Leseansicht «Vault lesen»: grosses Fenster zum Lesen ================= */
  var LART = [['lernziele', 'Lernziele'], ['zusammenfassung', 'Zusammenfassung'], ['aufgaben', 'Aufgaben'], ['loesung', 'Lösung'], ['merke', 'Merke'], ['begriffe', 'Begriffe'], ['ablauf', 'Ablauf'], ['reflexion', 'Reflexion'], ['quellen', 'Quellen']];
  var MERKE_GROESSE = 'vault-lesegroesse', G_MIN = 14, G_MAX = 22;
  /* Fensterbreite: an den Rändern ziehen (oder Pfeiltasten auf dem Griff), Doppelklick = Standard. Gemerkt in Pixeln; 0 = Standard (min(1320px, 96vw)). */
  var MERKE_BREITE = 'vault-lesebreite', B_MIN = 560, B_SCHMAL = 1000, B_SEHR_SCHMAL = 760;
  function lvBreiteMax() { return Math.round(window.innerWidth * 0.98); }
  function lvSetzeBreite(px, merken) {
    if (!L.fenster) return;
    var b = px ? Math.max(B_MIN, Math.min(lvBreiteMax(), Math.round(px))) : 0;
    L.breite = b;
    L.fenster.style.width = b ? b + 'px' : '';
    var ist = b || L.fenster.getBoundingClientRect().width;
    L.fenster.classList.toggle('lw-vl-fenster--schmal', ist < B_SCHMAL);
    L.fenster.classList.toggle('lw-vl-fenster--sehr-schmal', ist < B_SEHR_SCHMAL);
    L.griffe.forEach(function (g) { g.setAttribute('aria-valuenow', String(Math.round(ist))); g.setAttribute('aria-valuetext', Math.round(ist) + ' Pixel breit'); });
    if (merken && LW.ablage && LW.ablage.merke) LW.ablage.merke(MERKE_BREITE, b);
  }
  function lvFensterGeaendert() { if (lvOffen()) lvSetzeBreite(L.breite, false); }
  function lvGriff(seite) {
    var g = el('div', { class: 'lw-vl-griff lw-vl-griff--' + seite, role: 'separator', tabindex: '0', 'aria-orientation': 'vertical', 'aria-label': 'Fensterbreite ändern (ziehen oder Pfeiltasten, Doppelklick: Standard)', 'aria-valuemin': String(B_MIN), title: 'Ziehen: schmaler oder breiter. Doppelklick: Standardbreite' });
    var start = null;
    g.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      start = { x: e.clientX, b: L.fenster.getBoundingClientRect().width };
      try { g.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      L.fenster.classList.add('lw-vl-fenster--zieht');
    });
    g.addEventListener('pointermove', function (e) {
      if (!start) return;
      var dx = (e.clientX - start.x) * (seite === 'rechts' ? 1 : -1);
      lvSetzeBreite(start.b + 2 * dx, false);   // das Fenster bleibt mittig: beide Seiten bewegen sich
    });
    function ende(e) { if (!start) return; start = null; L.fenster.classList.remove('lw-vl-fenster--zieht'); lvSetzeBreite(L.breite || L.fenster.getBoundingClientRect().width, true); try { g.releasePointerCapture(e.pointerId); } catch (x) { /* egal */ } }
    g.addEventListener('pointerup', ende); g.addEventListener('pointercancel', ende);
    g.addEventListener('dblclick', function () { lvSetzeBreite(0, true); });
    g.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      var breiter = (e.key === 'ArrowRight') === (seite === 'rechts');
      lvSetzeBreite(L.fenster.getBoundingClientRect().width + (breiter ? 80 : -80), true);
    });
    return g;
  }
  var L = { w: null, ladeNr: 0, groesse: 0, abschnitte: [], aktiv: -1, sprung: 0, vorher: null, timer: null, hervor: null, taste: null, ab: null };
  function lvOffen() { return !!(L.w && L.w.isConnected); }
  function lvGroesse() {
    if (!L.groesse) {
      var g = LW.ablage && LW.ablage.gemerkt ? parseInt(LW.ablage.gemerkt(MERKE_GROESSE, 16), 10) : 16;
      L.groesse = isNaN(g) ? 16 : Math.max(G_MIN, Math.min(G_MAX, g));
    }
    return L.groesse;
  }
  function lvSetzeGroesse(g) {
    L.groesse = Math.max(G_MIN, Math.min(G_MAX, g));
    if (LW.ablage && LW.ablage.merke) LW.ablage.merke(MERKE_GROESSE, L.groesse);
    if (!lvOffen()) return;
    L.papier.style.fontSize = L.groesse + 'px';
    L.knKlein.disabled = L.groesse <= G_MIN; L.knGross.disabled = L.groesse >= G_MAX;
  }
  function lvStatus() {
    if (!lvOffen()) return;
    var s = V.stand(false, P.wahl), t = '';
    if (s.laeuft) t = P.fortschritt || 'Liest …';
    else if (!s.dateien) t = P.ohneRecht ? 'Die App darf deine Dateien noch nicht lesen. «Einlesen» fragt danach.' : 'Noch nichts eingelesen.';
    L.hinweis.textContent = '';
    L.hinweis.hidden = !t;
    if (t) {
      L.hinweis.appendChild(el('span', { text: t }));
      if (!s.laeuft) L.hinweis.appendChild(ui.knopf('Einlesen', 'haupt', function () { einlesen(true, P.wahl); }));
    }
  }
  function lvHilfeEnde(nr) { return nr === L.ladeNr && lvOffen(); }

  function lvSuche() {
    if (!lvOffen()) return;
    var q = P.q.trim(), alt = P.pfad;
    L.liste.textContent = '';
    P.treffer = q ? V.suche(q, { max: 30, vault: P.wahl }) : [];
    L.zaehler.textContent = q ? (P.treffer.gesamt > P.treffer.length ? P.treffer.length + ' von ' + P.treffer.gesamt + ' Treffern' : P.treffer.gesamt + ' Treffer') : '';
    lvStatus();
    if (!P.treffer.length) {
      var s = V.stand(false, P.wahl);
      var lt = !q ? (s.dateien ? 'Gib oben ein Wort ein.' : s.laeuft ? 'Der Vault wird gerade gelesen …' : 'Noch nichts eingelesen.') : (s.laeuft ? 'Noch nichts gefunden, der Vault wird noch gelesen …' : 'Nichts gefunden.');
      L.liste.appendChild(el('p', { class: 'lw-vp-leer', text: lt }));
      P.gewaehlt = -1; P.pfad = '';
      lvZeigeLeer(q ? 'Kein Treffer ausgewählt.' : 'Suche links einen Begriff, dann erscheint hier die Notiz zum Lesen.');
      lvAktionen();
      return;
    }
    P.treffer.forEach(function (t, i) {
      var ort = (P.wahl === 'alle' ? t.vaultName + (t.ordner ? ' · ' : '') : '') + t.ordner;
      var b = el('button', { type: 'button', class: 'lw-vp-eintrag', role: 'option', 'aria-selected': 'false', data: { pfad: t.pfad }, on: { click: function () { lvWaehle(i); } } }, [
        el('span', { class: 'lw-vp-t', text: t.titel }),
        ort ? el('span', { class: 'lw-vp-ordner', text: ort }) : null,
        t.abschnitt ? markiertAls(el('span', { class: 'lw-vp-abschn' }), '› ' + t.abschnitt, (t.abschnittMarkiert || []).map(function (x) { return [x[0] + 2, x[1] + 2]; })) : null,
        t.ausschnitt ? markiertAls(el('span', { class: 'lw-vp-aus' }), t.ausschnitt, t.markiert) : null
      ]);
      b.addEventListener('keydown', function (ev) {
        if (ev.altKey) return;
        if (ev.key === 'ArrowDown' && i < P.treffer.length - 1) { ev.preventDefault(); lvWaehle(i + 1, true); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); if (i > 0) lvWaehle(i - 1, true); else L.feld.focus(); }
      });
      L.liste.appendChild(b);
    });
    var idx = -1;
    P.treffer.forEach(function (t, i) { if (t.pfad === alt) idx = i; });
    lvWaehle(idx >= 0 ? idx : 0);
  }
  function lvZeigeLeer(text) {
    L.papier.textContent = '';
    L.papier.appendChild(el('p', { class: 'lw-vl-leer', text: text }));
    L.gl.textContent = ''; L.abschnitte = []; L.aktiv = -1;
  }
  function lvAktionen() {
    if (!lvOffen()) return;
    var aus = P.gewaehlt < 0;
    [L.knEin, L.knNotiz, L.knZitat, L.knVor, L.knNach].forEach(function (b) { if (aus) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
    if (!aus) {
      if (P.gewaehlt <= 0) L.knVor.setAttribute('aria-disabled', 'true');
      if (P.gewaehlt >= P.treffer.length - 1) L.knNach.setAttribute('aria-disabled', 'true');
    }
  }
  function lvWaehle(i, fokus) {
    if (!lvOffen() || !P.treffer[i]) return;
    P.gewaehlt = i; P.pfad = P.treffer[i].pfad;
    Array.prototype.forEach.call(L.liste.children, function (k, n) {
      k.setAttribute('aria-selected', n === i ? 'true' : 'false');
      if (n === i) { if (k.scrollIntoView) k.scrollIntoView({ block: 'nearest' }); if (fokus) k.focus(); }
    });
    lvAktionen();
    lvLade();
  }
  function lvNachbar(d) {
    var i = P.gewaehlt + d;
    if (P.gewaehlt < 0 || i < 0 || i >= P.treffer.length) return;
    lvWaehle(i, document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('lw-vp-eintrag'));
  }
  function lvLade() {
    var t = P.treffer[P.gewaehlt], nr = ++L.ladeNr;
    if (!t) { lvZeigeLeer('Kein Treffer ausgewählt.'); return; }
    L.papier.textContent = '';
    L.papier.appendChild(el('p', { class: 'lw-vl-leer', text: 'Liest …' }));
    L.gl.textContent = '';
    V.lese(t.pfad).then(function (f) { return f.text; }, function () { var n = V.notiz(t.pfad); return n ? n.text : null; }).then(function (md) {
      if (!lvHilfeEnde(nr)) return;
      lvZeigeNotiz(t, md);
    });
  }
  function lvFeldname(k) { return String(k).slice(0, 40); }
  function lvZeigeNotiz(t, md) {
    var n = V.notiz(t.pfad);
    if (md == null) { lvZeigeLeer('Diese Notiz ist nicht mehr im Index. Lies den Vault neu ein.'); return; }
    var r = V.mdLesen(md, { idPraefix: 'vl' }), p = L.papier;
    L.abschnitte = r.abschnitte; L.aktiv = -1;
    p.textContent = '';
    var titel = n ? n.titel : t.titel, ort = (n ? n.vaultName + ' · ' + n.rel : t.vaultName);
    var tags = n && n.tags ? n.tags : [];
    var kopf = el('header', { class: 'lw-vl-kopf' }, [
      el('h1', { class: 'lw-vl-titel', text: titel }),
      el('div', { class: 'lw-vl-ort', text: ort })
    ]);
    if (tags.length) kopf.appendChild(el('div', { class: 'lw-vl-tags' }, tags.map(function (x) { return el('span', { class: 'lw-vl-pille', text: '#' + x }); })));
    var fk = Object.keys(r.fm).filter(function (k) { return !/^tags?$/i.test(k) && String(r.fm[k]).trim(); }).slice(0, 12);
    if (fk.length) kopf.appendChild(el('div', { class: 'lw-vl-felder' }, fk.map(function (k) {
      var w = String(r.fm[k]); if (w.length > 200) w = w.slice(0, 200) + ' …';
      return el('span', { class: 'lw-vl-feld' }, [el('b', { text: lvFeldname(k) + ': ' }), el('span', { text: w })]);
    })));
    p.appendChild(kopf);
    var chips = LART.filter(function (a) { return r.arten.indexOf(a[0]) >= 0; });
    if (chips.length) p.appendChild(el('nav', { class: 'lw-vl-chips', 'aria-label': 'Inhalt dieser Notiz' }, [el('span', { class: 'lw-vl-chips-t', text: 'Inhalt dieser Notiz' })].concat(chips.map(function (a) {
      return el('button', { type: 'button', class: 'lw-vl-chip', data: { art: a[0] }, text: a[1], on: { click: function () {
        for (var k = 0; k < L.abschnitte.length; k++) if (L.abschnitte[k].art === a[0]) { lvSpringe(k, true); return; }
      } } });
    }))));
    var inh = el('div', { class: 'lw-vl-inhalt' });
    if (r.html) inh.innerHTML = r.html;   // sicher: V.mdLesen maskiert alles
    else inh.appendChild(el('p', { class: 'lw-vl-leer', text: '(Hier ist kein Text.)' }));
    p.appendChild(inh);
    L.inhalt = inh;
    markiereIn(inh, P.q, 'lw-vl-treffer');
    // Gliederung
    L.gl.textContent = '';
    if (!r.abschnitte.length) L.gl.appendChild(el('p', { class: 'lw-vp-leer', text: 'Keine Überschriften.' }));
    r.abschnitte.forEach(function (a, k) {
      L.gl.appendChild(el('button', { type: 'button', class: 'lw-vl-gl-e', data: { stufe: Math.min(a.l, 6), art: a.art || null, nr: k }, style: { paddingLeft: (8 + (Math.min(a.l, 6) - 1) * 12) + 'px' }, on: { click: function () { lvSpringe(k, true); } } },
        [el('span', { class: 'lw-vl-gl-m', 'aria-hidden': 'true' }), el('span', { class: 'lw-vl-gl-t', text: a.h || '(ohne Titel)' })]));
    });
    // zum Abschnitt des Treffers
    var ziel = -1;
    if (t.abschnitt) {
      var w = String(t.abschnitt).trim().toLowerCase();
      for (var k = 0; k < r.abschnitte.length; k++) if (r.abschnitte[k].h.trim().toLowerCase() === w) { ziel = k; break; }
    }
    L.lese.scrollTop = 0;
    if (ziel >= 0) lvSpringe(ziel, true); else { L.sprung = 0; lvScroll(); }
  }
  function lvSpringe(k, hervor) {
    var a = L.abschnitte[k], h = a && document.getElementById(a.id);
    if (!h) return;
    var top = h.getBoundingClientRect().top - L.lese.getBoundingClientRect().top + L.lese.scrollTop - 14;
    L.lese.scrollTop = Math.max(0, top);
    L.sprung = Date.now(); L.aktiv = k; lvMarkiereGl();
    if (hervor && h.parentNode) {
      if (L.hervor) L.hervor.classList.remove('lw-vl-ab--fokus');
      clearTimeout(L.timer);
      var sec = h.parentNode; L.hervor = sec;
      void sec.offsetWidth;
      sec.classList.add('lw-vl-ab--fokus');
      L.timer = setTimeout(function () { sec.classList.remove('lw-vl-ab--fokus'); }, 1500);
    }
  }
  function lvMarkiereGl() {
    Array.prototype.forEach.call(L.gl.children, function (b, n) {
      if (n === L.aktiv) { b.setAttribute('aria-current', 'true'); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); } else b.removeAttribute('aria-current');
    });
  }
  function lvScroll() {
    if (!lvOffen() || !L.abschnitte.length || Date.now() - L.sprung < 250) return;
    var top = L.lese.getBoundingClientRect().top, k = 0, i, h;
    for (i = 0; i < L.abschnitte.length; i++) {
      h = document.getElementById(L.abschnitte[i].id);
      if (h && h.getBoundingClientRect().top <= top + 28) k = i; else if (h) break;
    }
    var unten = L.lese.scrollTop + L.lese.clientHeight >= L.lese.scrollHeight - 2;
    if (unten && L.aktiv > k && L.aktiv < L.abschnitte.length) {
      var ha = document.getElementById(L.abschnitte[L.aktiv].id);
      if (ha && ha.getBoundingClientRect().top < top + L.lese.clientHeight) k = L.aktiv;
    }
    if (k !== L.aktiv) { L.aktiv = k; lvMarkiereGl(); }
  }
  function lvIndexVon(pfad, k) {
    var f = eintragVon(pfad), a = L.abschnitte[k];
    if (!f || !a) return -1;
    var mal = 0, i;
    for (i = 0; i < k; i++) if (L.abschnitte[i].h === a.h) mal++;
    for (i = 0; i < f.e.ab.length; i++) if (f.e.ab[i].h === a.h) { if (mal === 0) return i; mal--; }
    return -1;
  }
  function lvNimm(art) {
    var t = P.treffer[P.gewaehlt];
    if (!t) { ui.toast('Wähle zuerst einen Treffer.', 'hinweis'); return; }
    var imOriginal = !!(LW.hoBand && LW.hoBand.an && LW.hoBand.an());   // nacht-band: im Original-Modus fügt 35o ins Original ein
    if (!imOriginal && (!LW.zustand || !LW.zustand.doc)) { ui.toast('Öffne zuerst ein Dokument.', 'hinweis'); return; }
    if (!imOriginal && typeof LW.einfuegenHtml === 'function' && LW.gesperrt && LW.gesperrt()) { ui.toast(LW.gesperrt(), 'hinweis'); return; }
    var t2 = {};
    Object.keys(t).forEach(function (x) { t2[x] = t[x]; });
    if (art !== 'notiz' && L.aktiv >= 0) { var i = lvIndexVon(t.pfad, L.aktiv); if (i >= 0) t2.abschnittNr = i; }
    if (art === 'zitat') V.zitatEinfuegen(t2); else V.einfuegen(t2, art === 'notiz' ? 'notiz' : 'abschnitt');
  }

  function lvBaue() {
    var feld = el('input', { class: 'lw-eingabe lw-vl-suche', type: 'search', id: 'lw-vl-suche', placeholder: 'Suchen …', 'aria-label': 'Im Vault suchen, «Phrase» in Anführungszeichen', autocomplete: 'off', spellcheck: 'false', value: P.q });
    var pillen = el('div', { class: 'lw-vp-pillen lw-vl-pillen', role: 'group', 'aria-label': 'Vault wählen' }, WAHLEN.map(function (x) {
      return el('button', { type: 'button', class: 'lw-vp-pille', 'aria-pressed': P.wahl === x[0] ? 'true' : 'false', data: { vault: x[0] }, text: x[1], on: { click: function () {
        P.wahl = x[0]; P.pfad = '';
        if (LW.ablage && LW.ablage.merke) LW.ablage.merke(MERKE_WAHL, P.wahl);
        Array.prototype.forEach.call(pillen.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-vault') === P.wahl ? 'true' : 'false'); });
        lvSuche();
      } } });
    }));
    var zaehler = el('div', { class: 'lw-vp-zaehler lw-vl-zaehler', role: 'status' });
    var klein = el('button', { type: 'button', class: 'lw-knopf lw-knopf--ghost lw-knopf--klein lw-vl-kn', 'aria-label': 'Schrift kleiner', text: 'A−', on: { click: function () { lvSetzeGroesse(lvGroesse() - 2); } } });
    var gross = el('button', { type: 'button', class: 'lw-knopf lw-knopf--ghost lw-knopf--klein lw-vl-kn', 'aria-label': 'Schrift grösser', text: 'A+', on: { click: function () { lvSetzeGroesse(lvGroesse() + 2); } } });
    var zu = el('button', { type: 'button', class: 'lw-knopf lw-knopf--ghost lw-knopf--klein lw-vl-kn lw-vl-zu', 'aria-label': 'Schliessen', text: '×', on: { click: function () { lvZu(); } } });
    var hinweis = el('div', { class: 'lw-vl-hinweisbox', role: 'status' });
    var liste = el('div', { class: 'lw-vl-liste', role: 'listbox', 'aria-label': 'Treffer' });
    var gl = el('nav', { class: 'lw-vl-gl-liste', 'aria-label': 'Gliederung' });
    var papier = el('div', { class: 'lw-vl-papier' });
    var lese = el('div', { class: 'lw-vl-lese lw-hell', tabindex: '0', 'aria-label': 'Notiz' }, [papier]);
    function fk(text, art, f) { var b = ui.knopf(text, art || 'ghost', function () { if (b.getAttribute('aria-disabled') !== 'true') f(); }); b.classList.add('lw-knopf--klein', 'lw-vl-fkn'); b.addEventListener('mousedown', function (e) { e.preventDefault(); }); return b; }
    var knVor = fk('‹ Vorheriger', '', function () { lvNachbar(-1); }), knNach = fk('Nächster ›', '', function () { lvNachbar(1); });
    var knEin = fk('Abschnitt einfügen', 'haupt', function () { lvNimm('abschnitt'); }), knNotiz = fk('Ganze Notiz einfügen', '', function () { lvNimm('notiz'); }), knZitat = fk('Als Zitat einfügen', '', function () { lvNimm('zitat'); });
    var griffL = lvGriff('links'), griffR = lvGriff('rechts'), fenster;
    var w = el('div', { id: 'lw-vl', class: 'lw-vl', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Vault lesen' }, [
      fenster = el('div', { class: 'lw-vl-fenster' }, [
        griffL, griffR,
        el('div', { class: 'lw-vl-kopfzeile' }, [
          el('h2', { class: 'lw-vl-fenstertitel', text: 'Vault lesen' }), pillen, feld, zaehler,
          el('div', { class: 'lw-vl-kns' }, [klein, gross, zu])
        ]),
        el('aside', { class: 'lw-vl-links' }, [hinweis, liste]),
        lese,
        el('aside', { class: 'lw-vl-rechts' }, [el('div', { class: 'lw-vl-gl-kopf', text: 'Gliederung' }), gl]),
        el('div', { class: 'lw-vl-fuss' }, [el('div', { class: 'lw-vl-fuss-nav' }, [knVor, knNach]), el('div', { class: 'lw-vl-fuss-ein' }, [knEin, knNotiz, knZitat])])
      ])
    ]);
    L.w = w; L.feld = feld; L.zaehler = zaehler; L.liste = liste; L.hinweis = hinweis; L.gl = gl; L.papier = papier; L.lese = lese; L.inhalt = null;
    L.knKlein = klein; L.knGross = gross; L.knVor = knVor; L.knNach = knNach; L.knEin = knEin; L.knNotiz = knNotiz; L.knZitat = knZitat; L.pillen = pillen;
    L.fenster = fenster; L.griffe = [griffL, griffR];
    papier.style.fontSize = lvGroesse() + 'px';
    klein.disabled = L.groesse <= G_MIN; gross.disabled = L.groesse >= G_MAX;
    w.addEventListener('mousedown', function (e) { if (e.target === w) lvZu(); });
    lese.addEventListener('scroll', lvScroll);
    var timer = null;
    feld.addEventListener('input', function () { P.q = feld.value; clearTimeout(timer); timer = setTimeout(lvSuche, 120); });
    feld.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' && P.treffer.length && !ev.altKey) { ev.preventDefault(); lvWaehle(Math.max(0, Math.min(P.treffer.length - 1, P.gewaehlt)), true); }
      else if (ev.key === 'Enter') { ev.preventDefault(); clearTimeout(timer); P.q = feld.value; lvSuche(); }
    });
    w.addEventListener('keydown', function (ev) {
      if (ev.altKey && ev.key === 'ArrowDown') { ev.preventDefault(); lvNachbar(1); }
      else if (ev.altKey && ev.key === 'ArrowUp') { ev.preventDefault(); lvNachbar(-1); }
      else if (ev.key === 'Tab') {
        var f = Array.prototype.filter.call(w.querySelectorAll('button,input,[tabindex="0"]'), function (x) { return !x.disabled && !x.hidden && x.offsetParent !== null; });
        if (!f.length) return;
        var a = document.activeElement, i = f.indexOf(a);
        if (ev.shiftKey && (i <= 0)) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && (i === f.length - 1 || i < 0)) { ev.preventDefault(); f[0].focus(); }
      }
    });
    return w;
  }
  function lvEsc(ev) {
    if (ev.key !== 'Escape' || !lvOffen()) return;
    if (ui.dialogOffen && ui.dialogOffen()) return;
    ev.preventDefault(); ev.stopPropagation(); lvZu();
  }
  function lvZu() {
    if (!lvOffen()) return;
    L.ladeNr++; clearTimeout(L.timer);
    document.removeEventListener('keydown', lvEsc, true);
    window.removeEventListener('resize', lvFensterGeaendert);
    L.w.remove(); L.w = null;
    var vorher = L.vorher; L.vorher = null;
    if (lebt()) {
      P.r.feld.value = P.q;
      Array.prototype.forEach.call(P.r.feld.parentNode.querySelectorAll('.lw-vp-pille'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-vault') === P.wahl ? 'true' : 'false'); });
      zeichneListe();
    }
    try {
      if (vorher && vorher.isConnected && vorher.focus) vorher.focus();
      else if (lebt() && vorher && P.r.liste.children[P.gewaehlt] && P.r.liste.children[P.gewaehlt].focus) P.r.liste.children[P.gewaehlt].focus();
    } catch (e) { /* egal */ }
  }
  /* Öffnet die Leseansicht, optional mit Suchtext. Ohne Dateizugriff: false (Grund bei vault.lesen als Hinweis). */
  V.leseansicht = function (anfrage) {
    if (V.grund()) return false;
    ladeWahl();
    if (typeof anfrage === 'string') P.q = anfrage;
    if (lvOffen()) { L.feld.value = P.q; lvSuche(); L.feld.focus(); return true; }
    L.vorher = document.activeElement;
    var w = lvBaue();
    document.body.appendChild(w);
    var gb = LW.ablage && LW.ablage.gemerkt ? parseInt(LW.ablage.gemerkt(MERKE_BREITE, 0), 10) : 0;
    lvSetzeBreite(isNaN(gb) ? 0 : gb, false);
    window.addEventListener('resize', lvFensterGeaendert);
    document.addEventListener('keydown', lvEsc, true);
    lvStatus();
    lvSuche();
    starte();
    L.feld.focus();
    return true;
  };
  LW.vaultLesen = V.leseansicht;

  LW.befehl('vault.suche', {
    titel: 'Im Vault suchen', auchGeschuetzt: true,
    ausfuehren: function (anfrage) {
      if (!LW.zustand.doc) { ui.toast('Öffne zuerst ein Dokument. Die Vault-Suche steht dann rechts in der Leiste.', 'hinweis'); return true; }
      return V.oeffne(anfrage);
    }
  });
  LW.befehl('vault.neu-einlesen', {
    titel: 'Vault neu einlesen', auchGeschuetzt: true,
    aktiv: function () { return V.aktiv(); },
    ausfuehren: function () {
      return rechtFrage(true).then(function (darf) {
        if (!darf) { ui.toast('Die App darf deine Dateien nicht lesen. Unter «App und Dateien» kannst du das Recht erteilen.', 'hinweis'); return; }
        var fs = ui.fortschritt ? ui.fortschritt('Die Vaults werden gelesen …') : null;
        if (!fs) ui.toast('Liest die Vaults …', 'hinweis');
        return V.indexieren(null, { speichern: true }).then(function (r) {
          var t = 'Eingelesen: ' + zahl(r.dateien) + ' Seiten.';
          if (fs) fs.fertig(t, 'ok'); else ui.toast(t, 'ok');
          aktualisiere();
        }, function (e) { if (fs) fs.weg(); fehl('Die Vaults liessen sich nicht einlesen', e); });
      });
    }
  });
  LW.befehl('vault.ordner', {
    titel: 'Vault-Ordner ändern', auchGeschuetzt: true,
    aktiv: function () { return V.aktiv(); },
    ausfuehren: function () {
      ladeWahl();
      if (P.wahl === 'alle') { ui.toast('Wähle im Reiter «Vaults» zuerst BFS, Didaktik oder Aufgaben.', 'hinweis'); return V.oeffne(); }
      return ordnerAendern(P.wahl);
    }
  });
  LW.befehl('vault.lesen', {
    titel: 'Vault lesen (grosse Ansicht)', auchGeschuetzt: true,
    ausfuehren: function (anfrage) {
      var g = V.grund();
      if (g) { ui.toast(g, 'hinweis'); return true; }
      return V.leseansicht(typeof anfrage === 'string' ? anfrage : undefined);
    }
  });
})();
