/* Test für src/js/04-ablage.js (nacht-ablage): grosse Einträge (5-MB-HTML-Original) landen in IndexedDB, kleine bleiben im localStorage,
   bestehende localStorage-Daten bleiben lesbar. Aufruf: node material-bau/werkzeug/test-ho-ablage-gross.js
   Kein Browser: localStorage mit Grenze (5 Mio. Zeichen) und eine IndexedDB-Attrappe (asynchron) im Arbeitsspeicher. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
var P = path.resolve(__dirname, '..', '..');
var n = 0;
function ok(b, was) { n++; if (!b) { console.log('FEHLER: ' + was); process.exitCode = 1; throw new Error(was); } }
function gleich(a, b, was) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { console.log('FEHLER: ' + was); process.exitCode = 1; throw new Error(was); } }
var QUELLE = fs.readFileSync(path.join(P, 'src/js/04-ablage.js'), 'utf8');

function neuerLS(grenze) {
  var sp = {};
  function belegt() { return Object.keys(sp).reduce(function (s, k) { return s + k.length + sp[k].length; }, 0); }
  return { sp: sp, belegt: belegt, grenze: grenze,
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(sp, k) ? sp[k] : null; },
    setItem: function (k, v) { var alt = sp[k] ? k.length + sp[k].length : 0; if (belegt() - alt + k.length + String(v).length > this.grenze) throw new Error('QuotaExceededError'); sp[k] = String(v); },
    removeItem: function (k) { delete sp[k]; } };
}
/* IndexedDB-Attrappe: open -> Anfrage; db.transaction(...).objectStore(...).get/put/delete; Ereignisse asynchron. */
function neueIdb(opt) {
  opt = opt || {};
  var daten = {}, db = { z: { lesen: 0, schreiben: 0, loeschen: 0 } };
  var api = {
    daten: daten, z: db.z, kaputt: false,
    open: function () {
      var q = {};
      setTimeout(function () {
        if (opt.oeffnenFehler) { if (q.onerror) q.onerror(); return; }
        q.result = {
          createObjectStore: function () {},
          transaction: function () {
            var tx = {}, offen = 0;
            function anfrage(f) { var r = {}; offen++; setTimeout(function () { if (api.kaputt) { tx.error = new Error('kaputt'); if (tx.onabort) tx.onabort(); return; } f(r); if (--offen === 0 && tx.oncomplete) setTimeout(function () { tx.oncomplete(); }, 0); }, 0); return r; }
            tx.objectStore = function () { return {
              get: function (k) { return anfrage(function (r) { db.z.lesen++; r.result = Object.prototype.hasOwnProperty.call(daten, k) ? daten[k] : undefined; }); },
              put: function (v, k) { return anfrage(function (r) { db.z.schreiben++; daten[k] = v; r.result = k; }); },
              delete: function (k) { return anfrage(function (r) { db.z.loeschen++; delete daten[k]; }); } }; };
            return tx;
          }
        };
        if (q.onupgradeneeded) q.onupgradeneeded();
        if (q.onsuccess) q.onsuccess();
      }, 0);
      return q;
    }
  };
  return api;
}
var idZ = 0;
function umgebung(ls, idb) {
  var LW = { ablage: {}, zustand: { doc: null }, MODELL_V: 2, faehigkeit: function () { return Promise.resolve(null); }, melde: function () {}, migriere: function (d) { return d; }, migrationNoetig: function () { return false; },
    neueId: function (p) { return p + (++idZ).toString(36) + Math.random().toString(36).slice(2, 5); },
    jetzt: function () { return new Date(Date.UTC(2026, 0, 1) + (++idZ) * 1000).toISOString(); },
    ui: { toast: function () {}, fehler: function () {} } };
  var win = { LW: LW }; win.window = win;
  var k = { window: win, console: { warn: function () {}, error: function () {}, log: console.log }, Promise: Promise, setTimeout: setTimeout, clearTimeout: clearTimeout, Blob: Blob, localStorage: ls };
  if (idb) k.indexedDB = idb;
  vm.createContext(k);
  vm.runInContext(QUELLE, k, { filename: '04-ablage.js' });
  return LW.ablage;
}
var seed = 7;
function zufall() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function text(zeichen) { var s = '', a = 'abcdefghijklmnopqrstuvwxyz äöü<>&"\n'; while (s.length < zeichen) { var t = ''; for (var i = 0; i < 4000; i++) t += a.charAt(Math.floor(zufall() * a.length)); s += t; } return s.slice(0, zeichen); }
function hoDokument(id, zeichen) { return { v: 2, id: id, titel: 'Original ' + id, art: 'html-original', geaendert: '2026-01-01T00:00:00.000Z', dateitext: text(zeichen), seitenZahl: 1 }; }
function ids(x) { return JSON.stringify(x); }

async function main() {
  /* 1. Grosses Dokument (5,3 Mio. Zeichen) in einer Umgebung mit IndexedDB: Speichern, Laden, Verteilung */
  var ls = neuerLS(5000000), idb = neueIdb(), A = umgebung(ls, idb);
  await A.bereit;
  ok(A.art === 'browser' && A.idbDa === true, 'Browser-Ablage mit IndexedDB erkannt');
  ok(await A.grosseDateienOk() === true, 'grosseDateienOk: ja');
  var G = hoDokument('d_gross', 5300000);
  await A.speichern(G);
  var teileLs = Object.keys(ls.sp).filter(function (k) { return k.indexOf('lw1:d-d_gross-') === 0; }), teileIdb = Object.keys(idb.daten).filter(function (k) { return k.indexOf('d-d_gross-') === 0; });
  ok(teileIdb.length >= 35, 'die grossen Teile liegen in IndexedDB (' + teileIdb.length + ')');
  ok(teileLs.every(function (k) { return ls.sp[k].length <= 100000; }), 'kein grosser Teil (über 100000 Zeichen) im localStorage; kleine Reste: ' + teileLs.length);
  ok(ls.sp['lw1:d-d_gross'] && ls.sp['lw1:index'], 'Kopf und Verzeichnis (klein) bleiben im localStorage');
  ok(ls.belegt() < 200000, 'localStorage fast leer: ' + ls.belegt());
  var g2 = await A.laden('d_gross');
  ok(g2.dateitext === G.dateitext && ids(g2) === ids(G), 'Laden liefert das Dokument Zeichen für Zeichen');
  var liste = await A.liste(); ok(liste.length === 1 && liste[0].id === 'd_gross', 'Verzeichnis zeigt das Dokument');

  /* 2. Neuer Start (neue Umgebung, gleiche Speicher): Dokument ist noch da */
  var A2 = umgebung(ls, idb); await A2.bereit;
  var g3 = await A2.laden('d_gross'); ok(g3.dateitext === G.dateitext, 'nach «Neuladen» (neue Ablage, gleiche Speicher) unverändert');

  /* 3. Ein Wort ändern und speichern: nur geänderte Teile neu, Laden gleich */
  var s0 = A2.stat.geschrieben;
  g3.dateitext = G.dateitext.slice(0, 2000000) + 'ZQ' + G.dateitext.slice(2000002);
  await A2.speichern(g3);
  var g4 = await A2.laden('d_gross'); ok(g4.dateitext === g3.dateitext, 'nach Änderung: Laden gleich');
  /* 4. Alte Daten: ohne IndexedDB geschriebenes kleines Dokument bleibt lesbar und speicherbar */
  var ls2 = neuerLS(5000000), alt = umgebung(ls2, null); await alt.bereit;
  ok(alt.idbDa === false && await alt.grosseDateienOk() === false, 'ohne IndexedDB: idbDa false');
  var K = hoDokument('d_klein', 50000); await alt.speichern(K);
  ok(Object.keys(ls2.sp).filter(function (k) { return k.indexOf('lw1:d-d_klein-') === 0; }).length >= 1, 'altes Dokument liegt im localStorage');
  var idb2 = neueIdb(), neu = umgebung(ls2, idb2); await neu.bereit;
  var k1 = await neu.laden('d_klein'); ok(k1.dateitext === K.dateitext, 'altes Dokument im neuen Programm lesbar');
  k1.titel = 'geändert'; await neu.speichern(k1);
  var k2 = await neu.laden('d_klein'); ok(k2.titel === 'geändert' && k2.dateitext === K.dateitext, 'kleines Dokument weiter speicherbar');
  ok(Object.keys(idb2.daten).filter(function (k) { return k.indexOf('d-d_klein-') === 0; }).length === 0, 'kleines Dokument bleibt im localStorage (nichts in IndexedDB)');
  ok(Object.keys(ls2.sp).some(function (k) { return k.indexOf('lw1:d-d_klein-') === 0; }), 'Teile des kleinen Dokuments im localStorage');

  /* 5. Ohne IndexedDB scheitert das grosse Dokument wie bisher mit der Meldung «voll» (nichts wird still verschluckt) */
  var ls3 = neuerLS(5000000), ohne = umgebung(ls3, null); await ohne.bereit;
  var fehler = null; try { await ohne.speichern(hoDokument('d_gross2', 5300000)); } catch (e) { fehler = e; }
  ok(fehler && /voll/.test(fehler.message), 'ohne IndexedDB: Fehler «voll» wie bisher');
  ok(Object.keys(ls3.sp).filter(function (k) { return k.indexOf('lw1:d-d_gross2-') === 0; }).length === 0, 'und die halb geschriebenen Teile sind aufgeräumt');

  /* 6. localStorage voll: kleine Einträge weichen nach IndexedDB aus */
  var ls4 = neuerLS(30000), idb4 = neueIdb(), A4 = umgebung(ls4, idb4); await A4.bereit;
  var M = hoDokument('d_mittel', 90000); await A4.speichern(M);
  ok(Object.keys(idb4.daten).some(function (k) { return k.indexOf('d-d_mittel-') === 0; }), 'bei vollem localStorage: Ausweichen nach IndexedDB');
  var m2 = await A4.laden('d_mittel'); ok(m2.dateitext === M.dateitext, 'ausgewichenes Dokument lesbar');

  /* 7. Löschen entfernt aus beiden Fächern */
  var vorher = Object.keys(idb.daten).length;
  await A2.loeschen('d_gross');
  ok(Object.keys(idb.daten).filter(function (k) { return k.indexOf('d-d_gross') === 0; }).length === 0, 'Löschen räumt IndexedDB auf (vorher ' + vorher + ')');
  ok(Object.keys(ls.sp).filter(function (k) { return k.indexOf('lw1:d-d_gross') === 0; }).length === 0, 'und den localStorage');
  var weg = null; try { await A2.laden('d_gross'); } catch (e) { weg = e; } ok(weg, 'gelöschtes Dokument ist weg');

  /* 8. Kopie in beiden Fächern: ein neuer Wert ersetzt den alten (kein veralteter Wert bleibt lesbar) */
  var ls5 = neuerLS(5000000), idb5 = neueIdb(), A5 = umgebung(ls5, idb5); await A5.bereit;
  await A5.wertSetzen('probe', { a: 'x' }); ls5.sp['lw1:w-probe'] = JSON.stringify({ a: 'alt' }); idb5.daten['w-probe'] = JSON.stringify({ a: 'idb-alt' });
  await A5.wertSetzen('probe', { a: 'neu' });
  ok(!('w-probe' in idb5.daten), 'beim Schreiben im localStorage fällt die Kopie in IndexedDB weg');
  gleich(await A5.wert('probe'), { a: 'neu' }, 'neuer Wert gelesen');

  /* 9. IndexedDB, die beim Öffnen scheitert: wie ohne */
  var ls6 = neuerLS(5000000), A6 = umgebung(ls6, neueIdb({ oeffnenFehler: true })); await A6.bereit;
  ok(await A6.grosseDateienOk() === false, 'IndexedDB öffnet nicht: grosseDateienOk false');
  var k6 = hoDokument('d_k6', 40000); await A6.speichern(k6); ok((await A6.laden('d_k6')).dateitext === k6.dateitext, 'kleines Dokument geht auch dann');

  /* 10. IndexedDB schreibt nicht (Transaktion bricht ab): Fehler wird gemeldet, nicht verschluckt */
  var ls7 = neuerLS(5000000), idb7 = neueIdb(), A7 = umgebung(ls7, idb7); await A7.bereit; idb7.kaputt = true;
  var f7 = null; try { await A7.speichern(hoDokument('d_k7', 400000)); } catch (e) { f7 = e; }
  ok(f7 && /voll|gesperrt/.test(f7.message), 'IndexedDB-Fehler beim Schreiben wird gemeldet');
  /* 11. Budget: viele mittlere Dokumente füllen den localStorage nicht über 1,5 Mio. Zeichen, der Rest geht nach IndexedDB, alle bleiben lesbar */
  var ls8 = neuerLS(5000000), idb8 = neueIdb(), A8 = umgebung(ls8, idb8); await A8.bereit;
  var viele = [];
  for (var q = 0; q < 40; q++) { var dq = hoDokument('d_v' + q, 60000); viele.push(dq); await A8.speichern(dq); }
  ok(ls8.belegt() <= 1600000, 'localStorage bleibt unter dem Budget: ' + ls8.belegt());
  ok(Object.keys(idb8.daten).length > 0, 'der Rest liegt in IndexedDB');
  for (var q2 = 0; q2 < 40; q2 += 7) ok((await A8.laden('d_v' + q2)).dateitext === viele[q2].dateitext, 'Dokument ' + q2 + ' lesbar');
  /* 12. Schon gefüllter localStorage (alte Daten, ausserhalb des Budgets) wird mitgezählt */
  var ls9 = neuerLS(5000000); ls9.sp['lw1:alt'] = 'x'.repeat(1490000); ls9.key = function (i) { return Object.keys(ls9.sp)[i]; }; Object.defineProperty(ls9, 'length', { get: function () { return Object.keys(ls9.sp).length; } });
  var idb9 = neueIdb(), A9 = umgebung(ls9, idb9); await A9.bereit;
  await A9.speichern(hoDokument('d_n9', 50000));
  ok(Object.keys(idb9.daten).some(function (k) { return k.indexOf('d-d_n9-') === 0; }), 'alter localStorage-Bestand zählt zum Budget: neues Dokument geht nach IndexedDB');
  ok((await A9.laden('d_n9')).titel === 'Original d_n9', 'und ist lesbar');
  console.log('test-ho-ablage-gross: ' + n + ' Prüfungen bestanden');
}
main().catch(function (e) { console.log('ABBRUCH', e && e.stack || e); process.exitCode = 1; });
