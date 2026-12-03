/* invarianten.js: Prüfer für die Invarianten I1 bis I11 (aenderungen/hybrid-bauplan/e-austausch.md, X-06b): Was beim Umbau eines Dokuments
   (Migration, Speichern, Laden) gleich bleiben muss. Eine Funktion für Node und Browser.
     pruefe(vorher, nachher, opt) -> [{ regel: 'I1', ok: true | false | null, erste_abweichung: null | 'Text' [, hinweis] }, ...]   (11 Einträge)
   vorher/nachher: ein Dokument (doc), eine ganze Projektdatei { format, doc, medien } oder { doc, render } (render aus GOLDH.messeRender()).
   ok === null heisst «nicht prüfbar» (Grund in erste_abweichung), nie stillschweigend bestanden.
   opt: { ignoriere: ['id', ...] weitere Dokumentfelder für I5, medienNurAnzahl: true (I7 vergleicht nur die Anzahl; nach dem Öffnen einer Projektdatei
         bekommen die Medien neue Ids), LW: Objekt mit migriere/MODELL_V (sonst window.LW, in Node das aus src/js/06-modell.js geladene) }.
   I1 Seiten-, Rahmen-, Block-Ids als Menge gleich          I2 Anzahl Blöcke je Typ gleich            I3 Text je Absatz (und Tabellenzelle) gleich
   I4 Rahmengeometrie x y b h drehung, rolle, platzhalter, link gleich                               I5 alle Dokumentfelder ausser seiten, stories, v, migration gleich
   I6 gezeichnete Textlänge und Seitenzahl gleich (nur Browser, braucht .render)                      I7 Medien-Ids gleich
   I8 Lernpfad: zuStudio kanonisch gleich                    I9 zweimal migrieren = einmal (LW.migriere)    I10 v > MODELL_V bleibt nurLesen (LW.migriere)
   I11 übrige Felder je Rahmen und Block gleich (z. B. anker, objektformat, liste.def; ohne die Felder aus I1 bis I4, ohne story; Ergänzen erlaubt wie I5)
   Befehlszeile:  node werkzeuge/gold/invarianten.js selbsttest [--browser] [--url=...]
                  node werkzeuge/gold/invarianten.js vergleiche vorher.lernwerk.json nachher.lernwerk.json */
(function (wurzel, fabrik) {
  if (typeof module === 'object' && module.exports) module.exports = fabrik(require('./kennzahlen.js')); else wurzel.GoldInvarianten = fabrik(wurzel.GoldKennzahlen);
})(typeof self !== 'undefined' ? self : this, function (KZ) {
  'use strict';
  var klon = KZ.klon, kanon = KZ.kanon;
  var GEO = ['x', 'y', 'b', 'h', 'drehung', 'rolle', 'platzhalter', 'link'];
  var NICHT_I11_R = { id: 1, bloecke: 1, story: 1, x: 1, y: 1, b: 1, h: 1, drehung: 1, rolle: 1, platzhalter: 1, link: 1 }, NICHT_I11_B = { id: 1, typ: 1, html: 1 };
  function uebrige(x, ohne) { var f = {}; Object.keys(x || {}).forEach(function (k) { if (!ohne[k]) f[k] = x[k]; }); return f; }

  function norm(x) {
    var datei = x && x.format === 'lernwerkzeug' ? x : null, doc = datei ? datei.doc : (x && x.doc && x.doc.seiten ? x.doc : x);
    if (!doc || !Array.isArray(doc.seiten)) throw new Error('pruefe: kein Dokument');
    return { doc: doc, render: x && x.render || null };
  }
  function lw(opt) {
    if (opt && opt.LW) return opt.LW;
    if (typeof window !== 'undefined' && window.LW && window.LW.migriere) return window.LW;
    return ladeModell();
  }
  /* Node: die echte LW.migriere aus dem Quelltext laden (06-modell.js, danach 06d-migrationen.js (X-06a, Migrationstabelle)) */
  var modellMerk = null;
  function ladeModell() {
    if (modellMerk !== null) return modellMerk || null;
    try {
      var vm = require('vm'), fs = require('fs'), path = require('path'), ordner = path.join(__dirname, '..', '..', 'src', 'js');
      var win = { LW: { zustand: {}, neueId: function (p) { return (p || 'x') + '_n'; }, jetzt: function () { return '2026-01-01T00:00:00.000Z'; } } }; win.window = win;
      var ctx = vm.createContext(Object.assign(win, { console: console }));
      ['06-modell.js', '06d-migrationen.js'].forEach(function (n) { var p = path.join(ordner, n); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: n }); });
      modellMerk = typeof win.LW.migriere === 'function' ? win.LW : false;
    } catch (e) { modellMerk = false; }
    return modellMerk || null;
  }

  /* ---------- Einsammeln ---------- */
  function sammle(doc) {
    var o = { seiten: [], rahmen: [], bloecke: [], typ: {}, text: {}, geo: {}, geoRahmenTyp: {}, felder: {} };
    function rahmenEin(r) {
      o.rahmen.push(r.id); var g = {}; GEO.forEach(function (k) { g[k] = r[k] === undefined ? null : r[k]; }); o.geo[r.id] = g;
      o.felder['Rahmen ' + r.id] = uebrige(r, NICHT_I11_R);
      KZ.bloeckeVon(doc, r).forEach(function (b) {
        o.bloecke.push(b.id); o.typ[b.id] = b.typ || 'absatz';
        o.felder['Block ' + b.id] = uebrige(b, NICHT_I11_B);
        if (b.typ === 'absatz' || !b.typ) o.text[b.id] = b.html || '';
        if (b.typ === 'tabelle') (b.zeilen || []).forEach(function (z, zi) { (z || []).forEach(function (c, ci) { if (c && !c.weg) o.text[b.id + '#' + zi + ',' + ci] = c.html || ''; }); });
      });
    }
    doc.seiten.forEach(function (s) { o.seiten.push(s.id); (s.rahmen || []).forEach(rahmenEin); });
    if (doc.master) (doc.master.elemente || []).forEach(rahmenEin);
    return o;
  }
  function mengeUnterschied(a, b, was) {
    var sb = {}, sa = {}; b.forEach(function (x) { sb[x] = 1; }); a.forEach(function (x) { sa[x] = 1; });
    for (var i = 0; i < a.length; i++) if (!sb[a[i]]) return was + '-Id ' + a[i] + ' fehlt nachher';
    for (i = 0; i < b.length; i++) if (!sa[b[i]]) return was + '-Id ' + b[i] + ' ist nachher neu';
    if (a.length !== b.length) return was + '-Ids kommen doppelt vor (vorher ' + a.length + ', nachher ' + b.length + ')';
    return null;
  }
  function kurz(t) { t = String(t); return t.length > 70 ? t.slice(0, 67) + '…' : t; }
  function r(regel, ok, abw, hinweis) { var o = { regel: regel, ok: ok, erste_abweichung: abw === undefined ? null : abw }; if (hinweis) o.hinweis = hinweis; return o; }

  /* ---------- Die Funktion ---------- */
  function pruefe(vorher, nachher, opt) {
    opt = opt || {};
    var V = norm(vorher), N = norm(nachher), a = sammle(V.doc), b = sammle(N.doc), L = lw(opt), erg = [], abw, i, k;
    var saeubern = (typeof window !== 'undefined' && window.LW && window.LW.saeubern) ? window.LW.saeubern : function (h) { return h; };

    // I1
    abw = mengeUnterschied(a.seiten, b.seiten, 'Seiten') || mengeUnterschied(a.rahmen, b.rahmen, 'Rahmen') || mengeUnterschied(a.bloecke, b.bloecke, 'Block');
    erg.push(r('I1', !abw, abw));
    // I2
    var za = {}, zb = {}; a.bloecke.forEach(function (id) { za[a.typ[id]] = (za[a.typ[id]] || 0) + 1; }); b.bloecke.forEach(function (id) { zb[b.typ[id]] = (zb[b.typ[id]] || 0) + 1; });
    abw = null; Object.keys(za).concat(Object.keys(zb)).sort().some(function (t) { if ((za[t] || 0) !== (zb[t] || 0)) { abw = 'Blocktyp «' + t + '»: vorher ' + (za[t] || 0) + ', nachher ' + (zb[t] || 0); return true; } return false; });
    erg.push(r('I2', !abw, abw));
    // I3 (nur Absätze und Zellen, die in beiden vorkommen; Fehlendes meldet I1)
    abw = null;
    Object.keys(a.text).some(function (id) {
      if (!(id in b.text)) return false;
      if (saeubern(a.text[id]) !== saeubern(b.text[id])) { abw = 'Text von ' + id + ': «' + kurz(a.text[id]) + '» wurde «' + kurz(b.text[id]) + '»'; return true; }
      return false;
    });
    erg.push(r('I3', !abw, abw));
    // I4
    abw = null;
    Object.keys(a.geo).some(function (id) {
      if (!(id in b.geo)) return false;
      return GEO.some(function (f) { if (JSON.stringify(a.geo[id][f]) !== JSON.stringify(b.geo[id][f])) { abw = 'Rahmen ' + id + ', Feld ' + f + ': ' + JSON.stringify(a.geo[id][f]) + ' wurde ' + JSON.stringify(b.geo[id][f]); return true; } return false; });
    });
    erg.push(r('I4', !abw, abw));
    // I5
    var frei = { seiten: 1, stories: 1, v: 1, migration: 1 }; (opt.ignoriere || []).forEach(function (f) { frei[f] = 1; });
    abw = null;
    Object.keys(V.doc).concat(Object.keys(N.doc)).filter(function (f, j, l) { return l.indexOf(f) === j && !frei[f]; }).sort().some(function (f) {
      if (kanon(V.doc[f]) !== kanon(N.doc[f])) { abw = 'Dokumentfeld «' + f + '»: ' + kurz(kanon(V.doc[f])) + ' wurde ' + kurz(kanon(N.doc[f])); return true; } return false; });
    erg.push(r('I5', !abw, abw));
    // I6
    if (!V.render || !N.render) erg.push(r('I6', null, 'nicht geprüft: nur im Browser, braucht .render aus GOLDH.messeRender() auf beiden Seiten'));
    else {
      abw = null;
      if (V.render.seiten !== N.render.seiten) abw = 'Seitenzahl: vorher ' + V.render.seiten + ', nachher ' + N.render.seiten;
      else if (V.render.gezeichnet !== N.render.gezeichnet) abw = 'gezeichnete Seiten: vorher ' + V.render.gezeichnet + ', nachher ' + N.render.gezeichnet;
      else Object.keys(V.render.rahmen).some(function (id) {
        if (!(id in N.render.rahmen)) return false;
        if (JSON.stringify(V.render.rahmen[id]) !== JSON.stringify(N.render.rahmen[id])) { abw = 'Zeichnung von Rahmen ' + id + ' (Textlänge, Höhe, scrollHeight): ' + JSON.stringify(V.render.rahmen[id]) + ' wurde ' + JSON.stringify(N.render.rahmen[id]); return true; } return false; });
      erg.push(r('I6', !abw, abw));
    }
    // I7
    var ma = (L && L.medienIds ? L.medienIds(V.doc) : KZ.medienIdsKopie(V.doc)).slice().sort(), mb = (L && L.medienIds ? L.medienIds(N.doc) : KZ.medienIdsKopie(N.doc)).slice().sort();
    abw = opt.medienNurAnzahl ? (ma.length !== mb.length ? 'Anzahl Medien: vorher ' + ma.length + ', nachher ' + mb.length : null) : mengeUnterschied(ma, mb, 'Medien');
    erg.push(r('I7', !abw, abw));
    // I8
    var lpV = !!(V.doc.lernpfad && V.doc.lernpfad.studio), lpN = !!(N.doc.lernpfad && N.doc.lernpfad.studio);
    if (!lpV && !lpN) erg.push(r('I8', true, null, 'kein Lernpfad-Dokument, nicht zutreffend'));
    else if (lpV !== lpN) erg.push(r('I8', false, 'Lernpfad-Eigenschaft: vorher ' + lpV + ', nachher ' + lpN));
    else {
      var zs = L && L.lernpfad && L.lernpfad.zuStudio ? L.lernpfad.zuStudio : KZ.zuStudioKopie, sv = zs(V.doc), sn = zs(N.doc);
      abw = null;
      if (kanon(sv) !== kanon(sn)) {
        abw = 'zuStudio ungleich (Hash ' + KZ.sha256(kanon(sv)).slice(0, 10) + ' / ' + KZ.sha256(kanon(sn)).slice(0, 10) + ')';
        var ps = sv.seiten || [], pn = sn.seiten || [];
        for (i = 0; i < Math.max(ps.length, pn.length); i++) if (kanon(ps[i]) !== kanon(pn[i])) { abw = 'zuStudio: Seite ' + (i + 1) + ' (' + (ps[i] && ps[i].id) + ') ist ungleich'; break; }
        if (abw.indexOf('Seite') < 0) for (k in sv) if (k !== 'seiten' && kanon(sv[k]) !== kanon(sn[k])) { abw = 'zuStudio: Feld «' + k + '» ist ungleich'; break; }
      }
      erg.push(r('I8', !abw, abw));
    }
    // I9, I10
    if (!L || typeof L.migriere !== 'function') {
      erg.push(r('I9', null, 'nicht geprüft: LW.migriere nicht verfügbar'));
      erg.push(r('I10', null, 'nicht geprüft: LW.migriere nicht verfügbar'));
    } else {
      var einmal, zweimal;
      try { einmal = L.migriere(klon(N.doc)); zweimal = L.migriere(klon(einmal)); abw = kanon(einmal) === kanon(zweimal) ? null : 'zweites Migrieren ändert das Dokument'; if (abw) Object.keys(einmal).concat(Object.keys(zweimal)).some(function (f) { if (kanon(einmal[f]) !== kanon(zweimal[f])) { abw = 'zweites Migrieren ändert Feld «' + f + '»'; return true; } return false; }); }
      catch (e) { abw = 'LW.migriere wirft: ' + e.message; }
      erg.push(r('I9', !abw, abw));
      try {
        var neu = klon(N.doc); neu.v = (L.MODELL_V || 2) + 1;
        var m = L.migriere(neu);
        abw = m.nurLesen === true ? null : 'Dokument mit v ' + neu.v + ' wurde nicht auf nurLesen gesetzt';
        if (!abw && m.v !== (L.MODELL_V || 2) + 1) abw = 'Dokument mit höherem v wurde verändert (v ' + m.v + ')';
      } catch (e2) { abw = 'LW.migriere wirft bei v > MODELL_V: ' + e2.message; }
      erg.push(r('I10', !abw, abw));
    }
    // I11
    abw = null;
    Object.keys(a.felder).sort().some(function (k) {
      if (!(k in b.felder)) return false;
      return Object.keys(a.felder[k]).sort().some(function (f) { if (kanon(a.felder[k][f]) !== kanon(b.felder[k][f])) { abw = k + ', Feld «' + f + '»: ' + kurz(kanon(a.felder[k][f])) + ' wurde ' + kurz(kanon(b.felder[k][f])); return true; } return false; });
    });
    erg.push(r('I11', !abw, abw));
    return erg;
  }

  function ausgabe(titel, erg) {
    var z = [titel]; erg.forEach(function (e) { z.push('  ' + e.regel + (e.regel.length < 3 ? ' ' : '') + '  ' + (e.ok === true ? 'ok     ' : e.ok === false ? 'FEHLT  ' : 'offen  ') + (e.erste_abweichung ? e.erste_abweichung : e.hinweis || '')); }); return z.join('\n');
  }

  /* ---------- Selbsttest (Node) ---------- */
  function selbsttestNode() {
    var fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'dokumente'), fehler = 0;
    var namen = fs.readdirSync(dir).filter(function (n) { return /\.lernwerk\.json$/.test(n); }).sort();
    var dateien = {}; namen.forEach(function (n) { dateien[n.replace('.lernwerk.json', '')] = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); });
    function erwarte(titel, erg, soll) {   // soll: Liste der Regeln, die fehlschlagen müssen; alle anderen dürfen nicht fehlschlagen (null = offen ist erlaubt)
      var ist = erg.filter(function (e) { return e.ok === false; }).map(function (e) { return e.regel; }), gut = ist.join() === soll.join();
      console.log((gut ? 'OK     ' : 'FALSCH ') + titel + ': schlägt fehl ' + (ist.length ? ist.join(',') : '-') + (gut ? '' : '   erwartet ' + (soll.length ? soll.join(',') : '-')));
      if (!gut) { fehler++; console.log(ausgabe('  Einzelheiten', erg)); }
      else erg.filter(function (e) { return e.ok === false; }).forEach(function (e) { console.log('         ' + e.regel + ': ' + e.erste_abweichung); });
      return gut;
    }
    console.log('Teil 1: jedes goldene Dokument gegen sich selbst (alle Regeln ok; I6 ist im Browser, hier offen)');
    namen.forEach(function (n) { var k = n.replace('.lernwerk.json', ''), erg = pruefe(dateien[k], klon(dateien[k])); erwarte(k, erg, []); console.log('         offen: ' + (erg.filter(function (e) { return e.ok === null; }).map(function (e) { return e.regel; }).join(',') || '-')); });
    if (process.argv.indexOf('--einzeln') >= 0) namen.forEach(function (n) { console.log(ausgabe(n, pruefe(dateien[n.replace('.lernwerk.json', '')], dateien[n.replace('.lernwerk.json', '')]))); });

    console.log('Teil 2: absichtlich verändert (genau die betroffenen Regeln müssen fehlschlagen)');
    function mut(name, fn, soll, titelDok) {
      var d = klon(dateien[titelDok || 'gold-alles']); fn(d.doc); erwarte(name + ' [' + (titelDok || 'gold-alles') + ']', pruefe(dateien[titelDok || 'gold-alles'], d), soll);
    }
    function ersterBlock(doc, typ) { var f = null; doc.seiten.some(function (s) { return s.rahmen.some(function (r) { return (r.bloecke || []).some(function (b) { if (b.typ === typ) { f = { b: b, r: r, s: s }; return true; } return false; }); }); }); return f; }
    mut('Block entfernt (Absatz)', function (doc) { var f = ersterBlock(doc, 'absatz'); f.r.bloecke.splice(f.r.bloecke.indexOf(f.b), 1); }, ['I1', 'I2']);
    mut('Text geändert (ein Absatz)', function (doc) { var f = ersterBlock(doc, 'absatz'); f.b.html = f.b.html + ' Mehr'; }, ['I3']);
    mut('Rahmen verschoben (x + 5)', function (doc) { doc.seiten[0].rahmen[0].x += 5; }, ['I4']);
    mut('Dokumentfeld geändert (titel)', function (doc) { doc.titel = doc.titel + ' (geändert)'; }, ['I5']);
    mut('Formatvorlage eines Absatzes geändert', function (doc) { var f = ersterBlock(doc, 'absatz'); f.b.vorlage = f.b.vorlage === 'zitat' ? 'standard' : 'zitat'; }, ['I11']);
    mut('Bild ausgetauscht (medienId)', function (doc) { ersterBlock(doc, 'bild').b.medienId = 'm_anders'; }, ['I7', 'I11']);   // I11 sieht das Blockfeld medienId ebenfalls
    mut('Seite entfernt', function (doc) { doc.seiten.pop(); }, ['I1', 'I2'], 'gold-60-seiten');
    mut('Lernpfad-Baustein geändert', function (doc) { var f = ersterBlock(doc, 'lp'); f.b.props = f.b.props || {}; f.b.props.gold = 'x'; }, ['I8', 'I11'], 'gold-lernpfad-probe');   // I11 sieht die Baustein-Felder ebenfalls
    mut('Rahmen mit Animationsziel entfernt', function (doc) { var s = doc.seiten.filter(function (q) { return q.animationen; })[0]; s.rahmen.pop(); }, ['I1', 'I2'], 'gold-praesentation');   // sein Absatz verschwindet mit: I2 schlägt zu Recht mit an
    // I9 und I10 mit absichtlich falschen Migrationen
    var Lecht = ladeModell();
    if (Lecht) {
      var Lunruhig = { MODELL_V: 2, migriere: function (d) { d.migration = (d.migration || []).concat([{}]); d.v = 2; return d; }, lernpfad: Lecht.lernpfad };   // ändert bei jedem Aufruf etwas
      var Lblind = { MODELL_V: 2, migriere: function (d) { return d; } };                                                                          // ignoriert v > MODELL_V
      var G = dateien['gold-alles'];
      erwarte('Migration nicht wiederholbar (I9)', pruefe(G, G, { LW: Lunruhig }), ['I9', 'I10']);
      erwarte('Migration ignoriert neuere Version (I10)', pruefe(G, G, { LW: Lblind }), ['I10']);
      console.log('         echte LW.migriere (aus src/js/06-modell.js): ' + pruefe(G, G).filter(function (e) { return e.regel === 'I9' || e.regel === 'I10'; }).map(function (e) { return e.regel + ' ' + e.ok; }).join(', '));
    } else { console.log('OFFEN  I9/I10-Gegenprobe: LW.migriere liess sich in Node nicht laden'); fehler++; }
    console.log(fehler ? 'SELBSTTEST: ' + fehler + ' Abweichung(en)' : 'SELBSTTEST: bestanden');
    return fehler;
  }

  /* ---------- Selbsttest im Browser: Zeichnung (I6), Laden aus der Datei ---------- */
  async function selbsttestBrowser() {
    var fs = require('fs'), path = require('path'), { chromium } = require('playwright');
    var url = (process.argv.filter(function (a) { return a.indexOf('--url=') === 0; })[0] || '--url=http://127.0.0.1:8795/neu/index.html').slice(6);
    var dir = path.join(__dirname, 'dokumente'), namen = fs.readdirSync(dir).filter(function (n) { return /\.lernwerk\.json$/.test(n); }).sort(), fehler = 0;
    var browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), p = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 }), meldungen = [];
    p.on('pageerror', function (e) { meldungen.push(String(e)); });
    await p.goto(url); await p.waitForFunction(function () { return window.LW && LW.ablage && LW.projektPruefen; }, null, { timeout: 30000 }); await p.waitForTimeout(1500);
    await p.addScriptTag({ path: path.join(__dirname, 'kennzahlen.js') }); await p.addScriptTag({ path: path.join(__dirname, 'invarianten.js') }); await p.addScriptTag({ path: path.join(__dirname, 'hilfen-browser.js') });
    function zeige(titel, erg, soll, offenOk) {
      var ist = erg.filter(function (e) { return e.ok === false; }).map(function (e) { return e.regel; }), offen = erg.filter(function (e) { return e.ok === null; }).map(function (e) { return e.regel; }), gut = ist.join() === soll.join() && offen.join() === (offenOk || []).join();
      console.log((gut ? 'OK     ' : 'FALSCH ') + titel + ': schlägt fehl ' + (ist.length ? ist.join(',') : '-') + (offen.length ? ', offen ' + offen.join(',') : '') + (gut ? '' : '   erwartet ' + (soll.length ? soll.join(',') : '-')));
      erg.filter(function (e) { return e.ok === false; }).forEach(function (e) { console.log('         ' + e.regel + ': ' + e.erste_abweichung); });
      if (!gut) fehler++;
    }
    for (var n of namen) {
      var text = fs.readFileSync(path.join(dir, n), 'utf8'), k = n.replace('.lernwerk.json', '');
      var erg = await p.evaluate(async function (text) {
        var I = GoldInvarianten, datei = JSON.parse(text);
        await GOLDH.oeffne(text); var r1 = await GOLDH.messeRender(), doc1 = JSON.parse(JSON.stringify(LW.zustand.doc));
        await GOLDH.oeffne(text); var r2 = await GOLDH.messeRender(), doc2 = JSON.parse(JSON.stringify(LW.zustand.doc));
        var o = { opt: { ignoriere: ['id', 'geaendert', 'erstellt'], medienNurAnzahl: true } };
        var gegenSich = I.pruefe({ doc: doc1, render: r1 }, { doc: doc2, render: r2 }, o.opt);          // zweimal geöffnet: alles gleich, auch die Zeichnung
        var kzLive = GoldKennzahlen.kennzahlen(doc2);   // dieselbe Funktion im Browser auf dem geöffneten Dokument
        var dateiGegenLive = I.pruefe(datei, { doc: doc2, render: r2 }, o.opt);                           // Datei gegen das geöffnete Dokument (Laden säubert Text)
        // absichtlich verändert: Rahmen im geöffneten Dokument um 5 mm verschieben, neu messen
        if (!LW.aendern('Selbsttest: Rahmen verschieben', function (d) { d.seiten[0].rahmen[0].x += 5; }, { schutz: true })) throw new Error('Verschieben abgelehnt');
        var r3 = await GOLDH.messeRender(), doc3 = JSON.parse(JSON.stringify(LW.zustand.doc));
        var verschoben = I.pruefe({ doc: doc2, render: r2 }, { doc: doc3, render: r3 }, o.opt);
        // Text verlängert: ändert die Zeichnung (Textlänge), also I3 und I6
        var hatAbsatz = LW.zustand.doc.seiten.some(function (s) { return s.rahmen.some(function (r) { return (r.bloecke || []).some(function (x) { return x.typ === 'absatz' && x.html; }); }); });
        if (!hatAbsatz) return { kzLive: kzLive, gegenSich: gegenSich, dateiGegenLive: dateiGegenLive, verschoben: verschoben, laenger: null, zuVoll: r2.zuVoll, gezeichnet: r2.gezeichnet, seiten: r2.seiten };
        if (!LW.aendern('Selbsttest: Text verlängern', function (d) { var b = null; d.seiten.some(function (s) { return s.rahmen.some(function (r) { return (r.bloecke || []).some(function (x) { if (x.typ === 'absatz' && x.html) { b = x; return true; } return false; }); }); }); b.html += ' Dieser Satz ist neu und macht den Absatz länger.'; }, { schutz: true })) throw new Error('Text ändern abgelehnt');
        var r4 = await GOLDH.messeRender(), doc4 = JSON.parse(JSON.stringify(LW.zustand.doc));
        var laenger = I.pruefe({ doc: doc3, render: r3 }, { doc: doc4, render: r4 }, o.opt);
        return { kzLive: kzLive, gegenSich: gegenSich, dateiGegenLive: dateiGegenLive, verschoben: verschoben, laenger: laenger, zuVoll: r2.zuVoll, gezeichnet: r2.gezeichnet, seiten: r2.seiten };
      }, text);
      console.log(k + ' (' + erg.seiten + ' Seiten, davon gezeichnet ' + erg.gezeichnet + ', zu voll: [' + erg.zuVoll + '])');
      var kn = KZ.kennzahlen(JSON.parse(text)), kb = erg.kzLive, abwK = null;   // Browser-Weg gegen Node-Weg (ohne Medien-Ids: die ändern sich beim Öffnen)
      ['medienIds', 'medienInDatei'].forEach(function (f) { delete kn[f]; delete kb[f]; });
      Object.keys(kn).some(function (f) { if (KZ.kanon(kn[f]) !== KZ.kanon(kb[f])) { abwK = f; return true; } return false; });
      console.log((abwK ? 'FALSCH ' : 'OK     ') + '  kennzahlen: Browser-Weg = Node-Weg' + (abwK ? ' (Abweichung bei «' + abwK + '»)' : ' (' + kn.seiten + ' Seiten, ' + kn.bloecke + ' Blöcke' + (kn.lernpfad ? ', Lernpfad-Hash ' + kn.lernpfad.studioHash.slice(0, 10) : '') + ')')); if (abwK) fehler++;
      zeige('  zweimal geöffnet, I1 bis I10', erg.gegenSich, []);
      zeige('  Datei gegen geöffnetes Dokument (I6 offen: die Datei hat keine Zeichnung)', erg.dateiGegenLive, [], ['I6']);
      zeige('  Rahmen um 5 mm verschoben (nur I4; die Zeichnung misst Text und Höhe, nicht die Lage)', erg.verschoben, ['I4']);
      if (erg.laenger) zeige('  Absatz verlängert (I3 und I6)', erg.laenger, ['I3', 'I6']); else console.log('  (kein Absatz im Dokument: Textprobe entfällt)');
    }
    await browser.close();
    if (meldungen.length) console.log('Seitenfehler: ' + meldungen.slice(0, 3).join(' | '));
    console.log(fehler ? 'SELBSTTEST BROWSER: ' + fehler + ' Abweichung(en)' : 'SELBSTTEST BROWSER: bestanden');
    return fehler;
  }

  var api = { pruefe: pruefe, ausgabe: ausgabe, ladeModell: ladeModell };
  if (typeof module === 'object' && module.exports && require.main === module) {
    var cmd = process.argv[2];
    if (cmd === 'selbsttest') {
      var z = process.argv.indexOf('--browser') >= 0 ? selbsttestBrowser() : Promise.resolve(selbsttestNode());
      z.then(function (f) { process.exit(f ? 1 : 0); }, function (e) { console.error(e); process.exit(2); });
    } else if (cmd === 'vergleiche' && process.argv[4]) {
      var fs2 = require('fs'), erg2 = pruefe(JSON.parse(fs2.readFileSync(process.argv[3], 'utf8')), JSON.parse(fs2.readFileSync(process.argv[4], 'utf8')), { ignoriere: [] });
      console.log(ausgabe(process.argv[3] + ' -> ' + process.argv[4], erg2)); process.exit(erg2.some(function (e) { return e.ok === false; }) ? 1 : 0);
    } else console.log('Aufruf: node invarianten.js selbsttest [--browser] [--url=...]   |   node invarianten.js vergleiche vorher.lernwerk.json nachher.lernwerk.json');
  }
  return api;
});
