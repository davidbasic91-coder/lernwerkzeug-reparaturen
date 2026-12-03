/* gross-zeiten.js: Laufzeit des Umbruchs (35g) an gross-155.html (155 Seiten, ca. 5 MB). Auftrag B1a.
   Aufruf: node material-bau/werkzeug/ho-proben/gross-zeiten.js [--json] [--lauefe=3] [--nur=analysiere,plane,w1,w10,w40,kaskade]
   Vorher: node material-bau/werkzeug/ho-proben/gross-bauen.js
   Misst je 3 Läufe (Median): analysiere, Messer (miss), plane ohne Überlauf, wende mit ca. 1/10/40 Schritten und Kaskade über 5 Seiten.
   Überlauf wird erzeugt, indem data-raum einzelner Seiten in der Quelle verkleinert wird (der Test-Messer liest nur data-h/data-raum).
   Prüfung nach jedem wende: Ergebnis ist String; Wiederholung (analysiere + Messer + plane) liefert keine Struktur-Schritte mehr
   (und [] insgesamt: wird getrennt gemeldet); Bytes vor der frühesten geplanten Änderungsstelle sind unverändert. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var P = path.resolve(__dirname, '..', '..', '..');
var ARGS = process.argv.slice(2), JSON_AUS = ARGS.indexOf('--json') >= 0;
function opt(n, d) { var a = ARGS.filter(function (x) { return x.indexOf('--' + n + '=') === 0; })[0]; return a ? a.split('=')[1] : d; }
var LAEUFE = +opt('lauefe', 3), NUR = opt('nur', '') ? opt('nur', '').split(',') : null;
function log() { if (!JSON_AUS) console.log.apply(console, arguments); }

/* --- Umgebung wie test-ho-umbruch.js --- */
var kontext = { console: console, Date: Date, Math: Math, JSON: JSON, Object: Object, Array: Array, TextEncoder: TextEncoder,
  document: {}, navigator: {}, setTimeout: setTimeout, clearTimeout: clearTimeout };
kontext.window = kontext; vm.createContext(kontext);
['lib-neu/parse5.js', 'src/js/35b-ho-quelle.js', 'src/js/35g-ho-umbruch.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), kontext, { filename: path.basename(f) });
});
var LW = kontext.LW, Q = LW.hoQuelle, U = LW.hoUmbruch;
var DATEI = path.join(__dirname, 'gross-155.html');
if (!fs.existsSync(DATEI)) { console.error('gross-155.html fehlt: erst gross-bauen.js ausführen'); process.exit(2); }
var SRC = fs.readFileSync(DATEI, 'utf8');

/* --- Test-Messer (kopiert aus test-ho-umbruch.js) --- */
function attr(n, name) { var a = (n.attrs || []).filter(function (x) { return x.name === name; })[0]; return a ? a.value : null; }
function klassen(n) { return (attr(n, 'class') || '').split(/\s+/).filter(Boolean); }
function elKinder(n) { return (n.childNodes || []).filter(function (k) { return k.tagName; }); }
function missA(a, opt2) {   // wie miss(), aber auf fertiger Analyse; qOf statt a.el.indexOf (indexOf ist O(n) je Element)
  var seiten = [], ids = [], qOf = new Map();
  a.el.forEach(function (n, i) { qOf.set(n, i + 1); });
  a.el.forEach(function (n, i) {
    if (n.tagName !== 'section' || klassen(n).indexOf('page') < 0) return;
    var bl = elKinder(n).map(function (k) {
      return { q: qOf.get(k), tag: k.tagName, klassen: klassen(k), h: +(attr(k, 'data-h') || 0), felder: +(attr(k, 'data-felder') || 0) };
    });
    var r = U.rollen(bl), kopf = 0;
    bl.forEach(function (x, j) { if (r[j] === 'kopf') kopf += x.h; });
    var s = { q: i + 1, id: attr(n, 'id'), klassen: klassen(n), auto: attr(n, 'data-lw-auto') === '1',
      faden2: bl.some(function (x) { return x.klassen.indexOf('faden2') >= 0; }),
      platz: +(attr(n, 'data-raum') || 0) - kopf, kinder: bl };
    if (attr(n, 'data-ueber') === '1') s.ueberlauf = true;
    seiten.push(s); if (s.id) ids.push(s.id);
  });
  return { seiten: seiten, ids: ids, verteilt: !!(opt2 && opt2.verteilt) };
}
function miss(src) { return missA(Q.analysiere(src)); }

/* --- Zeitmessung --- */
function ms() { var t = process.hrtime.bigint(); return Number(t) / 1e6; }
function median(l) { var s = l.slice().sort(function (a, b) { return a - b; }); return s[Math.floor(s.length / 2)]; }
function zeit(fn) { var w = [], r; for (var i = 0; i < LAEUFE; i++) { var t = ms(); r = fn(i); w.push(ms() - t); } return { werte: w, median: median(w), letzter: r }; }

/* --- Überlauf erzeugen: data-raum einzelner Seiten verkleinern (Offsets aus der Analyse, von hinten nach vorn) --- */
function setzeRaum(src, a, aenderungen) {   // aenderungen: { seitenIndex: neuerRaum } ; Index in Reihenfolge der section.page
    var secs = a.el.filter(function (n) { return n.tagName === 'section' && klassen(n).indexOf('page') >= 0; });
    var t = Object.keys(aenderungen).map(function (k) {
      var at = secs[+k].sourceCodeLocation.startTag.attrs['data-raum'];
      return { s: at.startOffset, e: at.endOffset, neu: 'data-raum="' + Math.round(aenderungen[k]) + '"' };
    }).sort(function (x, y) { return y.s - x.s; });
    t.forEach(function (x) { src = src.slice(0, x.s) + x.neu + src.slice(x.e); });
    return src;
}
var basisA = Q.analysiere(SRC), basisM = missA(basisA), M0 = basisM.seiten;
var kettenB = U.ketten(M0);
function benutztSeite(s) {   // wie 35g benutzt(): Schluss + Gruppen
  var r = U.rollen(s.kinder), h = 0; s.kinder.forEach(function (b, i) { if (r[i] === 'schluss') h += b.h; });
  U.gruppen(s.kinder, r).forEach(function (g) { h += g.h; }); return h;
}
function kopfH(s) { var r = U.rollen(s.kinder), h = 0; s.kinder.forEach(function (b, i) { if (r[i] === 'kopf') h += b.h; }); return h; }
function rawRaum(s) { return s.platz + kopfH(s); }
function strukturell(sch) { return sch.filter(function (x) { return x.art === 'verschiebe' || x.art === 'neueSeite' || x.art === 'entferneSeite'; }); }
function arten(sch) { var o = {}; sch.forEach(function (x) { o[x.art] = (o[x.art] || 0) + 1; }); return o; }

/* Kandidaten für Einzelschritte: Seite i, Nachfolger j in derselben Kette, Nachfolger hat genug Luft für die letzte Gruppe von i.
   Überlauf von 1 px → genau die letzte Gruppe wandert von i nach j (ein «verschiebe»-Schritt). */
var paare = [];
kettenB.forEach(function (k) {
  for (var x = 0; x + 1 < k.seiten.length; x += 2) {   // nicht überlappend
    var i = k.seiten[x], j = k.seiten[x + 1], si = M0[i], sj = M0[j], gi = U.gruppen(si.kinder), g = gi[gi.length - 1];
    if (g && gi.length > 1 && sj.platz - benutztSeite(sj) >= g.h) paare.push({ i: i, j: j, neu: rawRaum(si) - (si.platz - benutztSeite(si)) - 1 });
  }
});
/* Einzelseiten (keine Kette): Überlauf erzeugt neueSeite + verschiebe */
var einzel = [];
kettenB.forEach(function (k) {
  if (k.seiten.length !== 1) return;
  var i = k.seiten[0], si = M0[i], gi = U.gruppen(si.kinder);
  if (gi.length > 1) einzel.push({ i: i, neu: rawRaum(si) - (si.platz - benutztSeite(si)) - 1 });
});

function ueberlauf(src, liste) { var o = {}; liste.forEach(function (p) { o[p.i] = p.neu; }); return setzeRaum(src, basisA, o); }
function planeAus(src) { return U.plane(miss(src)); }

/* Suche: wähle Paare (und Einzelseiten), bis die Zahl struktureller Schritte das Ziel trifft */
function suche(ziel) {
  var gewaehlt = [], p = 0, e = 0, st = 0, plan = [];
  if (ziel === 1) { gewaehlt = [paare[0]]; }
  else {
    var nPaare = Math.min(paare.length, ziel);
    gewaehlt = paare.slice(0, nPaare);
  }
  function stand(g) { var s = ueberlauf(SRC, g), pl = planeAus(s); return { src: s, plan: pl, n: strukturell(pl).length }; }
  var z = stand(gewaehlt);
  /* zu viele: Paare abziehen; zu wenige: Einzelseiten (je 2 Schritte) und Paare ergänzen */
  while (z.n > ziel && gewaehlt.length > 1) { gewaehlt.pop(); z = stand(gewaehlt); }
  var ei = 0, versuche = 0;
  while (z.n < ziel && versuche++ < 80) {
    var rest = ziel - z.n, cand;
    var belegt = {}; gewaehlt.forEach(function (g) { belegt[g.i] = 1; if (g.j !== undefined) belegt[g.j] = 1; });
    if (rest >= 2 && ei < einzel.length) { cand = einzel[ei++]; if (belegt[cand.i]) continue; }
    else { cand = paare.filter(function (q) { return !belegt[q.i] && !belegt[q.j] && gewaehlt.indexOf(q) < 0; })[0]; if (!cand) break; }
    var probe = stand(gewaehlt.concat([cand]));
    if (probe.n <= ziel) { gewaehlt.push(cand); z = probe; }
  }
  z.gewaehlt = gewaehlt; return z;
}

/* Kaskade über 5 Seiten: eine Seite läuft so stark über, dass 5 Folgeseiten betroffen sind.
   Variante «neue»: Einzelseite, 5 neue Seiten entstehen. Variante «kette»: Kette k1…k1d (4 Seiten) + 5-4... siehe unten: betroffen = Ziele der Schritte. */
function betroffen(plan) { var o = {}; plan.forEach(function (x) { if (x.art === 'neueSeite') o[x.id] = 1; if (x.art === 'verschiebe') o[x.nach] = 1; }); return Object.keys(o); }
function kaskade(ziel, art) {
  var kand = art === 'neue' ? einzel.map(function (e) { return e.i; }) : kettenB.filter(function (k) { return k.seiten.length > 1; }).map(function (k) { return k.seiten[0]; });
  var best = null;
  /* Suche am Modell (plane kostet ~2 ms): platz der Seite i im Modell verkleinern; data-raum ändert platz um denselben Betrag.
     Erst der gefundene Fall wird als Quelle gebaut und dort nachgeprüft (betroffen === ziel), sonst nächster Kandidat. */
  function planeMit(i, platz) {
    var m = { seiten: M0.map(function (s, k) { if (k !== i) return s; var c = {}; for (var x in s) c[x] = s[x]; c.platz = platz; c.ueberlauf = true; return c; }), ids: basisM.ids, verteilt: basisM.verteilt };
    return U.plane(m);
  }
  kand.some(function (i) {
    var s = M0[i], raw0 = rawRaum(s), voll = benutztSeite(s);
    for (var teil = Math.round(voll * 0.9); teil > 20; teil = Math.round(teil * 0.9)) {
      var pm = planeMit(i, teil), b = betroffen(pm).length;
      if (b > ziel) break;
      if (b !== ziel) continue;
      var src = setzeRaum(SRC, basisA, (function () { var o = {}; o[i] = raw0 - s.platz + teil; return o; })());
      var pl = planeAus(src);
      if (betroffen(pl).length === ziel) { best = { src: src, plan: pl, n: strukturell(pl).length, seite: s.id, betroffen: betroffen(pl) }; return true; }
    }
    return false;
  });
  return best;
}

/* --- Prüfungen nach wende --- */
function fruehestePosition(a, plan) {
  var pos = Infinity, q = Q;
  function start(qq) { return a.el[qq - 1].sourceCodeLocation.startOffset; }
  plan.forEach(function (x) {
    if (x.art === 'verschiebe') x.kinder.forEach(function (c) { pos = Math.min(pos, start(c)); });
    if (x.art === 'entferneSeite') pos = Math.min(pos, start(x.q));
  });
  /* Einfüge- und Anhängeorte: Zielseiten und «nach»-Seiten beginnen mindestens an ihrem Starttag (Gesamtumfang früher geht nie) */
  var sect = {}; a.el.forEach(function (n) { if (n.tagName === 'section') { var id = attr(n, 'id'); if (id) sect[id] = n.sourceCodeLocation.startOffset; } });
  plan.forEach(function (x) {
    if (x.art === 'verschiebe' && sect[x.nach] !== undefined) pos = Math.min(pos, sect[x.nach]);
    if (x.art === 'neueSeite' && sect[x.nach] !== undefined) pos = Math.min(pos, sect[x.nach]);
  });
  /* Nummern: frühester Treffer der Muster «S. n»/«Seite n» mit n in der Karte (Obergrenze der Änderungsstelle: nie später) */
  var num = plan.filter(function (x) { return x.art === 'nummern'; })[0];
  if (num) {
    var re = /(S\.|Seite)(?:\s|&nbsp;| )+(\d+)/g, m, a0 = a.src;
    var karte = num.karte || {};
    while ((m = re.exec(a0))) { if (Object.prototype.hasOwnProperty.call(karte, m[2])) { pos = Math.min(pos, m.index); break; } }
    (num.familien || []).forEach(function (ids) { ids.forEach(function (id) { if (sect[id] !== undefined) pos = Math.min(pos, sect[id]); }); });
  }
  return pos;
}
function pruefeWende(src, plan, neu) {
  var a = Q.analysiere(src), p = fruehestePosition(a, plan), res = { string: typeof neu === 'string' };
  var erste = 0, lim = Math.min(src.length, neu.length); while (erste < lim && src.charCodeAt(erste) === neu.charCodeAt(erste)) erste++;
  res.ersteAenderung = erste; res.fruehesterPlan = p === Infinity ? null : p;
  res.praefixGleich = p === Infinity ? neu === src : (erste >= p);
  var t = ms(), wdh = planeAus(neu); res.wiederholungMs = ms() - t;
  res.wiederholungSchritte = wdh.length; res.wiederholungStruktur = strukturell(wdh).length;
  res.wiederholungLeer = wdh.length === 0;
  res.wiederholungArten = arten(wdh);
  var a2 = Q.analysiere(neu), ids = {}, dopp = 0;
  a2.el.forEach(function (n) { if (n.tagName === 'section' && attr(n, 'id')) { if (ids[attr(n, 'id')]) dopp++; ids[attr(n, 'id')] = 1; } });
  res.seitenNachher = Object.keys(ids).length; res.doppelteIds = dopp;
  res.ok = res.string && res.praefixGleich && res.wiederholungStruktur === 0 && dopp === 0;
  return res;
}

/* --- Läufe --- */
var erg = { datei: path.relative(P, DATEI), bytes: Buffer.byteLength(SRC, 'utf8'), seiten: M0.length, laeufe: LAEUFE, felder: (SRC.match(/data-feld=/g) || []).length, tabellen: (SRC.match(/<table/g) || []).length,
  kandidatenPaare: paare.length, kandidatenEinzel: einzel.length, zeilen: [] };
function will(n) { return !NUR || NUR.indexOf(n) >= 0; }
function zeile(name, z, extra) { var r = { name: name, medianMs: +z.median.toFixed(1), werteMs: z.werte.map(function (x) { return +x.toFixed(1); }) }; for (var k in extra) r[k] = extra[k]; erg.zeilen.push(r); return r; }

if (will('analysiere')) {
  var z1 = zeit(function () { return Q.analysiere(SRC); });
  zeile('analysiere (5 MB)', z1, { elemente: z1.letzter.el.length });
}
if (will('messer')) zeile('Messer (Zahlen aus data-h/-raum, ohne analysiere)', zeit(function () { return missA(basisA); }), {});
if (will('plane')) {
  var zp = zeit(function () { return U.plane(basisM); });
  zeile('plane ohne Überlauf', zp, { schritte: zp.letzter.length, ok: zp.letzter.length === 0 });
}
function wendeLauf(name, fall, beschr) {
  if (!fall) { erg.zeilen.push({ name: name, fehler: 'kein Fall gefunden' }); return; }
  var a = Q.analysiere(fall.src), plan = U.plane(missA(a));
  var neu, w = [];   // Zeit nur für wende; analysiere liegt ausserhalb (eigene Zeile)
  for (var l = 0; l < LAEUFE; l++) { var aa = Q.analysiere(fall.src), t0 = ms(); neu = U.wende(aa, plan); w.push(ms() - t0); }
  var zr = { werte: w, median: median(w) }, pr = pruefeWende(fall.src, plan, neu);
  var st = strukturell(plan), z = zeile(name, { werte: zr.werte, median: zr.median }, {
    schritteStruktur: st.length, schritteGesamt: plan.length, arten: arten(plan), meldungen: plan.filter(function (x) { return x.art === 'meldung'; }).map(function (x) { return x.typ; }),
    betroffeneSeiten: betroffen(plan).length, beschreibung: beschr, pruefung: pr, ok: pr.ok });
  return z;
}
[1, 10, 40].forEach(function (n) {
  var nm = 'w' + n; if (!will(nm)) return;
  var f = suche(n);
  wendeLauf('wende ~' + n + ' Schritt(e)', f, 'Ziel ' + n + ', Seiten: ' + f.gewaehlt.map(function (g) { return M0[g.i].id; }).join(','));
});
if (will('kaskade')) {
  wendeLauf('wende Kaskade, 5 neue Seiten (Einzelseite)', kaskade(5, 'neue'), 'Einzelseite überläuft so, dass 5 Folgeseiten entstehen');
  /* Kette: längste Kette in gross-155 hat 4 Seiten; mehr als 4 betroffene Seiten sind dort nicht erreichbar (gemessen, Suche am Modell). */
  var k5 = kaskade(5, 'kette');
  if (k5) wendeLauf('wende Kaskade, 5 Folgeseiten (Kette)', k5, 'erste Seite einer Kette überläuft, 5 Folgeseiten betroffen');
  else wendeLauf('wende Kaskade, 4 Folgeseiten (Kette, längste im Dossier)', kaskade(4, 'kette'), 'erste Seite einer 4er-Kette überläuft, 4 Seiten betroffen');
}

if (JSON_AUS) console.log(JSON.stringify(erg, null, 1));
else {
  console.log('Datei ' + erg.datei + ': ' + erg.bytes + ' Bytes, ' + erg.seiten + ' Seiten, ' + erg.felder + ' Felder, ' + erg.tabellen + ' Tabellen; ' + LAEUFE + ' Läufe, Median');
  console.log(['Messung', 'Median ms', 'Werte ms', 'Schritte (Struktur/gesamt)', 'betroffen', 'Probe'].join(' | '));
  erg.zeilen.forEach(function (z) {
    if (z.fehler) { console.log(z.name + ' | ' + z.fehler); return; }
    console.log([z.name, z.medianMs, z.werteMs.join(' / '), z.schritteStruktur !== undefined ? z.schritteStruktur + '/' + z.schritteGesamt + ' ' + JSON.stringify(z.arten) : (z.schritte !== undefined ? z.schritte : '-'),
      z.betroffeneSeiten !== undefined ? z.betroffeneSeiten : '-', z.ok === undefined ? '-' : (z.ok ? 'grün' : 'ROT')].join(' | '));
    if (z.pruefung) console.log('   Wiederholung: ' + z.pruefung.wiederholungSchritte + ' Schritte, ' + z.pruefung.wiederholungMs.toFixed(0) +
      ' ms; Präfix gleich: ' + z.pruefung.praefixGleich + ' (erste Änderung ' + z.pruefung.ersteAenderung + ', früheste geplante ' + z.pruefung.fruehesterPlan + '); Seiten nachher ' + z.pruefung.seitenNachher + ', doppelte Ids ' + z.pruefung.doppelteIds);
  });
}
var rot = erg.zeilen.some(function (z) { return z.ok === false || z.fehler; });
process.exit(rot ? 1 : 0);
