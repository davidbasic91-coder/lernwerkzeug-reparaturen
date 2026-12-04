/* test-ho-felder.js: LW.hoFelder (35h-ho-felder.js): PDF-Formularfelder für «HTML-Original bearbeiten», Port von schreiben.py / auswahl.py / pruefungen.py
   (Studio). Läuft in Node mit pdf-lib aus original/lib (vm), ohne Browser. Erzeugt kleine PDFs (A4 hoch, A4 quer, gemischt), setzt Felder, liest
   das Ergebnis UNABHÄNGIG vom Modul mit pdf-lib zurück und prüft Anzahl, Namen, Rechtecke (0,01 pt), Typen, DA/DR, NeedAppearances, /Tabs, MK/CA,
   kein /D, Reihenfolge, radio → Kästchen, Seitenzahl-Abweichung, pruefe() grün/rot. NICHT geprüft: wie Viewer die Felder darstellen (Gate 6).
   Aufruf: node material-bau/werkzeug/test-ho-felder.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(name + (x === y ? '' : '\n   ist:  ' + x + '\n   soll: ' + y), x === y); }
function nah(name, a, b, tol) { pruefe(name + ' (ist ' + a + ', soll ' + b + ')', Math.abs(a - b) <= (tol || 0.01) + 1e-9); }

/* ---------- Umgebung: pdf-lib und Modul in einem gemeinsamen Kontext ---------- */
var ctx = { console: console, TextEncoder: TextEncoder, TextDecoder: TextDecoder, setTimeout: setTimeout, clearTimeout: clearTimeout };
ctx.window = ctx; ctx.self = ctx; ctx.LW = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'original', 'lib', 'pdf-lib.min.js'), 'utf8'), ctx, { filename: 'pdf-lib.min.js' });
var L = ctx.PDFLib;
pruefe('pdf-lib geladen', !!(L && L.PDFDocument));
var modulPfad = path.join(P, 'src', 'js', '35h-ho-felder.js');
var modulDa = fs.existsSync(modulPfad);
pruefe('Modul src/js/35h-ho-felder.js vorhanden', modulDa);
if (modulDa) vm.runInContext(fs.readFileSync(modulPfad, 'utf8'), ctx, { filename: '35h-ho-felder.js' });
var F = ctx.LW.hoFelder;
pruefe('Schnittstelle LW.hoFelder.setze / pruefe', !!(F && F.setze && F.pruefe));
if (!F) { console.log('ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden'); process.exit(1); }

var U8 = vm.runInContext('Uint8Array', ctx);
var paar = vm.runInContext('(function (b, h) { return [b, h]; })', ctx);   // Array aus dem Kontext (pdf-lib prüft instanceof)
var A4B = 595.28, A4H = 841.89, PX_B = A4B / 0.75, PX_H = A4H / 0.75;

async function pdfBauen(seiten) {   // seiten: [[b, h] in pt, …]
  var d = await L.PDFDocument.create();
  seiten.forEach(function (s) { d.addPage(paar(s[0], s[1])); });
  return await d.save();
}
function seitePx(i, id, quer) { return { i: i, id: id, b: quer ? PX_H : PX_B, h: quer ? PX_B : PX_H }; }

/* ---------- unabhängiges Zurücklesen ---------- */
var N = function (s) { return L.PDFName.of(s); };
function wert(o) {
  if (o === undefined) return undefined;
  if (o instanceof L.PDFName) return o.toString();
  if (o instanceof L.PDFNumber) return o.asNumber();
  if (o instanceof L.PDFBool) return o.asBoolean();
  if (o.decodeText) return o.decodeText();
  return o;
}
async function lies(bytes) {
  var d = await L.PDFDocument.load(bytes), ct = d.context;
  var af = ct.lookup(d.catalog.get(N('AcroForm')), L.PDFDict);
  var res = { doc: d, af: af, seiten: [] };
  d.getPages().forEach(function (pg) {
    var s = { tabs: wert(pg.node.get(N('Tabs'))), mb: pg.getMediaBox(), widgets: [] };
    var an = pg.node.Annots();
    if (an) for (var i = 0; i < an.size(); i++) {
      var a = ct.lookup(an.get(i), L.PDFDict);
      if (wert(a.get(N('Subtype'))) !== '/Widget') continue;
      var r = ct.lookup(a.get(N('Rect')), L.PDFArray).asArray().map(function (n) { return n.asNumber(); });
      s.widgets.push({ d: a, ref: an.get(i), name: wert(a.get(N('T'))), ft: wert(a.get(N('FT'))), ff: wert(a.get(N('Ff'))), rect: r, da: wert(a.get(N('DA'))),
        f: wert(a.get(N('F'))), as: wert(a.get(N('AS'))), v: wert(a.get(N('V'))) });
    }
    res.seiten.push(s);
  });
  return res;
}
function namen(s) { return s.widgets.map(function (w) { return w.name; }); }
function inhalt(ct, strm) { return Buffer.from(L.decodePDFRawStream ? L.decodePDFRawStream(strm).decode() : strm.contents).toString('latin1'); }

async function aendere(bytes, fn) {
  var d = await L.PDFDocument.load(bytes); await fn(d, d.context); return await d.save();
}
function rejects(p) { return p.then(function () { return null; }, function (e) { return e; }); }

(async function () {
  var rueck = {}; var seitenVorher;

  /* ============ 1. A4 hoch + A4 quer gemischt: Hauptprobe ============ */
  var pdf = await pdfBauen([[A4B, A4H], [A4H, A4B], [A4B, A4H]]);
  var messung = {
    seiten: [seitePx(1, 'ls1.01'), seitePx(2, 'ls1.02', true), seitePx(3, 'ls1.03')],
    felder: [
      /* Seite 1: bewusst NICHT in Lesereihenfolge angegeben */
      { seite: 1, typ: 'kaestchen', x: 100, y: 400, b: 20, h: 20 },                         // unten links
      { seite: 1, typ: 'text', x: 100, y: 200, b: 400, h: 60 },                              // oben (Reihe 1)
      { seite: 1, typ: 'text', name: 'mein-feld', x: 520, y: 205, b: 100, h: 50 },           // Reihe 1, rechts
      { seite: 1, typ: 'kaestchen', x: 520, y: 400, b: 20, h: 20 },                          // unten rechts, gleiche Reihe wie unten links
      /* Seite 2 (quer): ein Textfeld, ein Kästchen */
      { seite: 2, typ: 'text', x: 50, y: 60, b: 300, h: 40 },
      { seite: 2, typ: 'kaestchen', x: 60, y: 500, b: 18, h: 18 },
      /* Seite 3: radio → Kästchen je Option (D7); id mit Punkt */
      { seite: 3, typ: 'radio', gruppe: 'Wahl Ä', option: 'ja', x: 100, y: 100, b: 16, h: 16 },
      { seite: 3, typ: 'radio', gruppe: 'Wahl Ä', option: 'nein', x: 160, y: 100, b: 16, h: 16 },
      { seite: 3, typ: 'radio', gruppe: 'Wahl Ä', option: 'ja', x: 220, y: 100, b: 16, h: 16 }   // gleiche Option nochmal: Name wird eindeutig
    ]
  };
  var out = await F.setze(pdf, messung);
  pruefe('setze liefert Uint8Array (ctx)', out instanceof U8);
  var r = await lies(out);
  gleich('Seitenzahl bleibt 3', r.seiten.length, 3);
  gleich('Felder je Seite 4/2/3', r.seiten.map(function (s) { return s.widgets.length; }), [4, 2, 3]);

  /* Namen: data-feld oder <seiten-id>-fNN (NN je Seite, '.' → '_'), Reihenfolge = Lesereihenfolge */
  gleich('Seite 1 Namen in Lesereihenfolge', namen(r.seiten[0]), ['ls1_01-f02', 'mein-feld', 'ls1_01-f01', 'ls1_01-f04']);
  gleich('Seite 2 Namen', namen(r.seiten[1]), ['ls1_02-f01', 'ls1_02-f02']);
  gleich('Seite 3 Namen (radio → Kästchen, ASCII, eindeutig)', namen(r.seiten[2]), ['Wahl_A_ja', 'Wahl_A_nein', 'Wahl_A_ja_2']);

  /* Rechtecke: px × 0,75, DANN Einzug 3/2 pt nur bei Text; y_pdf = Höhe − …; 2 Stellen */
  var w = r.seiten[0].widgets;            // [text 100,200,400,60] [mein-feld] [kaest 100,400] [kaest 520,400]
  var hh = A4H;
  var t1 = [100 * .75 + 3, hh - (200 + 60) * .75 + 2, (100 + 400) * .75 - 3, hh - 200 * .75 - 2];
  w[0].rect.forEach(function (v, i) { nah('Text-Rechteck S1 [' + i + ']', v, t1[i]); });
  var t2 = [520 * .75 + 3, hh - (205 + 50) * .75 + 2, (520 + 100) * .75 - 3, hh - 205 * .75 - 2];
  w[1].rect.forEach(function (v, i) { nah('Text mein-feld [' + i + ']', v, t2[i]); });
  var k1 = [100 * .75, hh - (400 + 20) * .75, (100 + 20) * .75, hh - 400 * .75];
  w[2].rect.forEach(function (v, i) { nah('Kästchen-Rechteck (ohne Einzug) [' + i + ']', v, k1[i]); });
  w.forEach(function (x) { x.rect.forEach(function (v) { pruefe('auf 2 Stellen gerundet ' + v, Math.abs(v * 100 - Math.round(v * 100)) < 1e-6); }); });
  var wq = r.seiten[1].widgets;           // Querseite: Höhe 595.28
  var q1 = [50 * .75 + 3, A4B - (60 + 40) * .75 + 2, (50 + 300) * .75 - 3, A4B - 60 * .75 - 2];
  wq[0].rect.forEach(function (v, i) { nah('Querseite Text-Rechteck [' + i + ']', v, q1[i]); });
  var q2 = [60 * .75, A4B - (500 + 18) * .75, (60 + 18) * .75, A4B - 500 * .75];
  wq[1].rect.forEach(function (v, i) { nah('Querseite Kästchen-Rechteck [' + i + ']', v, q2[i]); });
  gleich('MediaBox Querseite unverändert', [Math.round(r.seiten[1].mb.width * 100), Math.round(r.seiten[1].mb.height * 100)], [Math.round(A4H * 100), Math.round(A4B * 100)]);

  /* Typen und Eigenschaften je Textfeld */
  var ct = r.doc.context;
  var tx = w[0];
  gleich('Text: FT /Tx', tx.ft, '/Tx');
  pruefe('Text: mehrzeilig (Ff Bit 13 = 4096)', (tx.ff & 4096) === 4096);
  gleich('Text: DA', tx.da, '/Helv 10 Tf 0 g');
  gleich('Text: F 4', tx.f, 4);
  gleich('Text: Border [0 0 0]', ct.lookup(tx.d.get(N('Border')), L.PDFArray).asArray().map(function (n) { return n.asNumber(); }), [0, 0, 0]);
  var mkT = ct.lookup(tx.d.get(N('MK')), L.PDFDict);
  gleich('Text: MK leer', mkT.keys().length, 0);
  var apT = ct.lookup(tx.d.get(N('AP')), L.PDFDict);
  var apTn = ct.lookup(apT.get(N('N')));
  gleich('Text: leeres AP /Tx BMC EMC', inhalt(ct, apTn).trim(), '/Tx BMC EMC');
  var bb = ct.lookup(apTn.dict.get(N('BBox')), L.PDFArray).asArray().map(function (n) { return n.asNumber(); });
  nah('Text: AP-BBox Breite = Rechteckbreite', bb[2], tx.rect[2] - tx.rect[0], 0.011);
  nah('Text: AP-BBox Höhe = Rechteckhöhe', bb[3], tx.rect[3] - tx.rect[1], 0.011);
  gleich('Text: Subtype Widget + Typ Annot', [wert(tx.d.get(N('Subtype'))), wert(tx.d.get(N('Type')))], ['/Widget', '/Annot']);
  pruefe('Text: /P zeigt auf die Seite', ct.lookup(tx.d.get(N('P'))) === r.doc.getPages()[0].node);

  /* Kästchen */
  var kx = w[2];
  gleich('Kästchen: FT /Btn, kein Radio-/Push-Flag', [kx.ft, (kx.ff || 0) & ((1 << 15) | (1 << 16))], ['/Btn', 0]);
  gleich('Kästchen: DA', kx.da, '/ZaDb 0 Tf 0 g');
  gleich('Kästchen: V /Off, AS /Off, F 4', [kx.v, kx.as, kx.f], ['/Off', '/Off', 4]);
  var mkK = ct.lookup(kx.d.get(N('MK')), L.PDFDict);
  gleich('Kästchen: MK/CA = (8)', wert(mkK.get(N('CA'))), '8');
  gleich('Kästchen: Border [0 0 0]', ct.lookup(kx.d.get(N('Border')), L.PDFArray).asArray().map(function (n) { return n.asNumber(); }), [0, 0, 0]);
  var apK = ct.lookup(kx.d.get(N('AP')), L.PDFDict), apKn = ct.lookup(apK.get(N('N')), L.PDFDict);
  gleich('Kästchen: AP N hat genau /Yes und /Off', apKn.keys().map(String).sort(), ['/Off', '/Yes']);
  pruefe('Kästchen: kein /D im AP', !apK.has(N('D')));
  var yes = ct.lookup(apKn.get(N('Yes'))), off = ct.lookup(apKn.get(N('Off')));
  var b = kx.rect[2] - kx.rect[0], h = kx.rect[3] - kx.rect[1], f2 = function (v) { return v.toFixed(2); };
  var soll = 'q 0 0 0 RG 1.3 w ' + f2(b * .2) + ' ' + f2(h * .2) + ' m ' + f2(b * .8) + ' ' + f2(h * .8) + ' l S ' + f2(b * .2) + ' ' + f2(h * .8) + ' m ' + f2(b * .8) + ' ' + f2(h * .2) + ' l S Q';
  gleich('Kästchen: /Yes = zwei Linien 0,2–0,8, 1,3 pt', inhalt(ct, yes).trim(), soll);
  gleich('Kästchen: /Off leer', inhalt(ct, off).trim(), '');
  var bbk = ct.lookup(yes.dict.get(N('BBox')), L.PDFArray).asArray().map(function (n) { return n.asNumber(); });
  nah('Kästchen: BBox Breite', bbk[2], b, 0.011); nah('Kästchen: BBox Höhe', bbk[3], h, 0.011);

  /* radio → Kästchen (D7): kein Radio-Flag, keine Gruppe, keine Kids */
  r.seiten[2].widgets.forEach(function (x, i) {
    gleich('radio ' + i + ' → Kästchen (/Btn, kein Radio-Flag)', [x.ft, (x.ff || 0) & (1 << 15)], ['/Btn', 0]);
    pruefe('radio ' + i + ' hat keinen /Parent und keine /Kids', !x.d.has(N('Parent')) && !x.d.has(N('Kids')));
    pruefe('radio ' + i + ' hat On-AP (/Yes)', ct.lookup(ct.lookup(x.d.get(N('AP')), L.PDFDict).get(N('N')), L.PDFDict).has(N('Yes')));
  });

  /* AcroForm */
  gleich('AcroForm: NeedAppearances true', wert(r.af.get(N('NeedAppearances'))), true);
  gleich('AcroForm: DA', wert(r.af.get(N('DA'))), '/Helv 10 Tf 0 g');
  var dr = ct.lookup(r.af.get(N('DR')), L.PDFDict), fonts = ct.lookup(dr.get(N('Font')), L.PDFDict);
  var helv = ct.lookup(fonts.get(N('Helv')), L.PDFDict), zadb = ct.lookup(fonts.get(N('ZaDb')), L.PDFDict);
  gleich('DR: Helv = Helvetica, WinAnsi', [wert(helv.get(N('BaseFont'))), wert(helv.get(N('Encoding'))), wert(helv.get(N('Subtype')))], ['/Helvetica', '/WinAnsiEncoding', '/Type1']);
  gleich('DR: ZaDb = ZapfDingbats', wert(zadb.get(N('BaseFont'))), '/ZapfDingbats');
  var fields = ct.lookup(r.af.get(N('Fields')), L.PDFArray);
  gleich('AcroForm /Fields: 9 Einträge, flach (alle Widgets)', fields.size(), 9);
  /* Fields-Reihenfolge = Seite für Seite, je Seite Lesereihenfolge */
  var feldNamen = []; for (var fi = 0; fi < fields.size(); fi++) feldNamen.push(wert(ct.lookup(fields.get(fi), L.PDFDict).get(N('T'))));
  gleich('AcroForm /Fields in Seiten- und Lesereihenfolge', feldNamen, namen(r.seiten[0]).concat(namen(r.seiten[1]), namen(r.seiten[2])));
  gleich('/Tabs /R auf allen Seiten mit Feldern', r.seiten.map(function (s) { return s.tabs; }), ['/R', '/R', '/R']);

  /* ============ 2. Seite ohne Felder: nichts angefasst; Links bleiben; Reihenfolge-Slots ============ */
  var pdf2 = await aendere(await pdfBauen([[A4B, A4H], [A4B, A4H]]), function (d, ct2) {
    var pg = d.getPages()[0];
    var link = ct2.obj({ Type: 'Annot', Subtype: 'Link', Rect: [10, 10, 50, 50], Border: [0, 0, 0], Dest: [d.getPages()[1].ref, 'Fit'] });
    pg.node.set(N('Annots'), ct2.obj([ct2.register(link)]));
  });
  var out2 = await F.setze(pdf2, { seiten: [seitePx(1, 'a'), seitePx(2, 'b')], felder: [
    { seite: 1, typ: 'kaestchen', x: 100, y: 500, b: 20, h: 20 }, { seite: 1, typ: 'kaestchen', x: 100, y: 100, b: 20, h: 20 }] });
  var r2 = await lies(out2);
  gleich('Seite ohne Felder: kein /Tabs', r2.seiten[1].tabs, undefined);
  var an2 = r2.doc.getPages()[0].node.Annots(), sub = [];
  for (var ai = 0; ai < an2.size(); ai++) sub.push(wert(r2.doc.context.lookup(an2.get(ai), L.PDFDict).get(N('Subtype'))));
  gleich('Link bleibt an seinem Platz, Widgets füllen die Widget-Plätze in Lesereihenfolge', sub, ['/Link', '/Widget', '/Widget']);
  gleich('Namen Seite 1 (oben zuerst), NN je Seite nach Messreihenfolge', namen(r2.seiten[0]), ['a-f02', 'a-f01']);

  /* ============ 3. Mindesthöhe 4 pt; Einzug nur bei Text ============ */
  var out3 = await F.setze(await pdfBauen([[A4B, A4H]]), { seiten: [seitePx(1, 's')], felder: [
    { seite: 1, typ: 'text', x: 100, y: 100, b: 200, h: 3 },        // 2,25 pt hoch, Einzug 2+2 → unter 4 pt → 4 pt
    { seite: 1, typ: 'kaestchen', x: 100, y: 300, b: 20, h: 3 }] });   // Kästchen: kein Einzug, keine Mindesthöhe
  var r3 = await lies(out3);
  var tmin = r3.seiten[0].widgets[0].rect;
  nah('Text unter Mindesthöhe: 4 pt hoch', tmin[3] - tmin[1], 4);
  nah('Text unter Mindesthöhe: Mitte bleibt', (tmin[1] + tmin[3]) / 2, A4H - (100 + 1.5) * .75);
  var kmin = r3.seiten[0].widgets[1].rect;
  nah('Kästchen: keine Mindesthöhe (2,25 pt)', kmin[3] - kmin[1], 2.25);

  /* ============ 3b. Zeilenbildung: leicht versetzte Mitten = eine Zeile (links vor rechts); grosser Abstand = neue Zeile ============ */
  var out3b = await F.setze(await pdfBauen([[A4B, A4H]]), { seiten: [seitePx(1, 'z')], felder: [
    { seite: 1, typ: 'kaestchen', name: 'rechts', x: 300, y: 100, b: 20, h: 20 },
    { seite: 1, typ: 'kaestchen', name: 'links', x: 100, y: 102, b: 20, h: 20 },        // Mitte 1,5 pt tiefer: gleiche Zeile
    { seite: 1, typ: 'kaestchen', name: 'darunter', x: 100, y: 140, b: 20, h: 20 }] });   // 30 pt tiefer: neue Zeile
  gleich('Zeilenbildung wie pruefungen.py:lesereihenfolge', namen((await lies(out3b)).seiten[0]), ['links', 'rechts', 'darunter']);

  /* ============ 4. Fehlerfälle ============ */
  var e1 = await rejects(F.setze(pdf, { seiten: [seitePx(1, 'a'), seitePx(2, 'b')], felder: [{ seite: 1, typ: 'text', x: 0, y: 0, b: 100, h: 30 }] }));
  pruefe('Seitenzahl Messung ≠ PDF → Fehler', !!e1);
  pruefe('Fehlermeldung nennt beide Zahlen', !!e1 && /2/.test(e1.message) && /3/.test(e1.message));
  var e1b = await rejects(F.setze(await pdfBauen([[A4B, A4H]]), { seiten: [seitePx(1, 'a'), seitePx(2, 'b')], felder: [] }));
  pruefe('Seitenzahl zu gross: ebenfalls Fehler', !!e1b);
  // nacht/ablehnungen: doppelte Namen lehnen nicht mehr ab; das zweite Feld heisst name_2, dazu ein Hinweis
  var namenVon = async function (b) { return (await L.PDFDocument.load(b)).getForm().getFields().map(function (f) { return f.getName(); }).sort(); };
  var e2 = await F.setze(pdf, { seiten: [seitePx(1, 'a'), seitePx(2, 'b'), seitePx(3, 'c')], felder: [
    { seite: 1, typ: 'text', name: 'x', x: 0, y: 0, b: 100, h: 30 }, { seite: 2, typ: 'kaestchen', name: 'x', x: 0, y: 0, b: 20, h: 20 }] });
  gleich('Doppelter Name: x und x_2', await namenVon(e2), ['x', 'x_2']);
  pruefe('Doppelter Name: Hinweis', (F.hinweise || []).some(function (h) { return /x/.test(h) && /_2/.test(h); }));
  var e2b = await F.setze(pdf, { seiten: [seitePx(1, 'a'), seitePx(2, 'b'), seitePx(3, 'c')], felder: [
    { seite: 1, typ: 'text', name: 'a-f02', x: 0, y: 0, b: 100, h: 30 }, { seite: 1, typ: 'kaestchen', x: 0, y: 100, b: 20, h: 20 }] });
  gleich('Name aus data-feld trifft automatischen Namen: a-f02 und a-f02_2', await namenVon(e2b), ['a-f02', 'a-f02_2']);
  var e3 = await rejects(F.setze(pdf, { seiten: [seitePx(1, 'a'), seitePx(2, 'b'), seitePx(3, 'c')], felder: [{ seite: 9, typ: 'text', x: 0, y: 0, b: 100, h: 30 }] }));
  pruefe('Feld auf unbekannter Seite → Fehler', !!e3);
  var e4 = await rejects(F.setze(pdf, { seiten: [seitePx(1, 'a'), seitePx(2, 'b'), seitePx(3, 'c')], felder: [{ seite: 1, typ: 'foo', x: 0, y: 0, b: 100, h: 30 }] }));
  pruefe('Unbekannter Feldtyp → Fehler', !!e4);
  /* bei Fehler wird nichts geliefert: das Original-PDF bleibt unverändert (setze schreibt nie in die Eingabe) */
  var gleichDavor = Buffer.from(pdf).toString('base64');
  await rejects(F.setze(pdf, { seiten: [seitePx(1, 'a')], felder: [] }));
  gleich('Eingabe-Bytes bleiben unverändert', Buffer.from(pdf).toString('base64'), gleichDavor);

  /* ============ 5. pruefe(): grün auf eigenem Ergebnis ============ */
  var pr = await F.pruefe(out, messung);
  pruefe('pruefe() grün auf eigenem Ergebnis' + (pr.ok ? '' : ': ' + JSON.stringify(pr.befunde.filter(function (b) { return !b.bestanden; }))), pr.ok === true);
  var arten = pr.befunde.map(function (b) { return b.pruefung; });
  ['seitenzahl', 'feldzahl', 'feldnamen', 'textfelder', 'kaestchen', 'tabfolge', 'lage', 'a4', 'keine_type3', 'links'].forEach(function (n) {
    pruefe('Prüfung «' + n + '» läuft', arten.indexOf(n) >= 0);
  });
  var pr2 = await F.pruefe(out2, { seiten: [seitePx(1, 'a'), seitePx(2, 'b')], felder: [
    { seite: 1, typ: 'kaestchen', x: 100, y: 500, b: 20, h: 20 }, { seite: 1, typ: 'kaestchen', x: 100, y: 100, b: 20, h: 20 }] });
  pruefe('pruefe() grün mit Link auf Seite 2' + (pr2.ok ? '' : ': ' + JSON.stringify(pr2.befunde.filter(function (b) { return !b.bestanden; }))), pr2.ok);
  var prLinks = pr2.befunde.filter(function (b) { return b.pruefung === 'links'; })[0];
  pruefe('Links-Befund nennt 1 internen Verweis', !!prLinks && /1 interne/.test(prLinks.text));

  /* ============ 6. pruefe(): rot auf manipuliertem PDF (je eine Manipulation, genau diese Prüfung rot) ============ */
  async function rot(titel, pruefung, fn, mess) {
    var kaputt = await aendere(out, fn);
    var p = await F.pruefe(kaputt, mess || messung);
    var b = p.befunde.filter(function (x) { return x.pruefung === pruefung; })[0];
    pruefe('rot: ' + titel + ' → ok=false', p.ok === false);
    pruefe('rot: ' + titel + ' → Prüfung «' + pruefung + '» schlägt an', !!b && b.bestanden === false);
  }
  function widgetsVon(d, ct2, nr) { var an = d.getPages()[nr].node.Annots(), a = []; for (var i = 0; i < an.size(); i++) a.push(ct2.lookup(an.get(i), L.PDFDict)); return a; }
  await rot('Textfeld 12 pt', 'textfelder', function (d, c) { widgetsVon(d, c, 0)[0].set(N('DA'), L.PDFString.of('/Helv 12 Tf 0 g')); });
  await rot('Textfeld einzeilig', 'textfelder', function (d, c) { widgetsVon(d, c, 0)[0].set(N('Ff'), L.PDFNumber.of(0)); });
  await rot('Kästchen ohne On-AP', 'kaestchen', function (d, c) {
    var ap = c.lookup(widgetsVon(d, c, 0)[2].get(N('AP')), L.PDFDict); var n = c.lookup(ap.get(N('N')), L.PDFDict); n.delete(N('Yes')); });
  await rot('/Tabs fehlt', 'tabfolge', function (d) { d.getPages()[0].node.delete(N('Tabs')); });
  await rot('Reihenfolge vertauscht', 'tabfolge', function (d, c) {
    var an = d.getPages()[0].node.Annots(), a0 = an.get(0); an.set(0, an.get(2)); an.set(2, a0); });
  await rot('Feld ausserhalb der Seite', 'lage', function (d, c) {
    widgetsVon(d, c, 0)[2].set(N('Rect'), c.obj([100, -30, 120, -10])); });
  await rot('Seite nicht A4', 'a4', function (d) { d.getPages()[0].setSize(500, 700); });
  await rot('Feld fehlt', 'feldzahl', function (d, c) {
    var an = d.getPages()[1].node.Annots(); an.remove(1); });
  await rot('Feldname falsch', 'feldnamen', function (d, c) { widgetsVon(d, c, 0)[0].set(N('T'), L.PDFString.of('anders')); });
  await rot('Seitenzahl im PDF ≠ Messung', 'seitenzahl', function (d) { d.addPage(paar(A4B, A4H)); });
  await rot('Type3-Schrift auf der Seite', 'keine_type3', function (d, c) {
    var f3 = c.register(c.obj({ Type: 'Font', Subtype: 'Type3', Name: 'T3x' }));
    var pg = d.getPages()[0]; var res = pg.node.Resources() || c.obj({}); if (!pg.node.Resources()) pg.node.set(N('Resources'), res);
    res.set(N('Font'), c.obj({ T3: f3 })); });
  await rot('Link ohne Ziel', 'links', function (d, c) {
    var pg = d.getPages()[0], an = pg.node.Annots();
    an.push(c.register(c.obj({ Type: 'Annot', Subtype: 'Link', Rect: [1, 1, 20, 20], Dest: L.PDFName.of('gibtsnicht') }))); });

  /* Radio-Flag im PDF zählt nicht als Kästchen → Feldzahl rot (Gruppen sind nicht mehr vorgesehen, D7) */
  await rot('Kästchen als Radio markiert', 'feldzahl', function (d, c) { widgetsVon(d, c, 0)[2].set(N('Ff'), L.PDFNumber.of((1 << 15) | (1 << 14))); });

  /* optionales tu je Feld: /TU (auch mit Umlauten); Felder ohne tu bleiben ohne /TU */
  var bt = await F.setze(await pdfBauen([[A4B, A4H]]), { seiten: [seitePx(1, 'x')], felder: [
    { seite: 1, typ: 'text', name: 'a', x: 10, y: 10, b: 200, h: 50, tu: 'Frage 1: Antwort äöü' },
    { seite: 1, typ: 'kaestchen', name: 'b', x: 10, y: 100, b: 14, h: 14, tu: 'Fertig, wenn' },
    { seite: 1, typ: 'text', name: 'c', x: 10, y: 200, b: 200, h: 50 }] });
  var rt = await lies(bt), tw = rt.seiten[0].widgets.map(function (w) { var t = w.d.get(N('TU')); return [w.name, t ? rt.doc.context.lookup(t).decodeText() : null]; });
  gleich('tu je Feld als /TU', tw.sort(), [['a', 'Frage 1: Antwort äöü'], ['b', 'Fertig, wenn'], ['c', null]]);

  /* radio mit data-feld (feld.name): Name bleibt als Präfix im Kästchen-Namen (AUFTRAG-OPUS-A-2 A1c); ohne data-feld wie bisher Gruppe + Option */
  var br = await F.setze(await pdfBauen([[A4B, A4H]]), { seiten: [seitePx(1, 'r')], felder: [
    { seite: 1, typ: 'radio', name: 'frage3', gruppe: 'q3', option: 'ja', x: 100, y: 100, b: 16, h: 16 },
    { seite: 1, typ: 'radio', name: 'frage3', gruppe: 'q3', option: 'nein Ä', x: 160, y: 100, b: 16, h: 16 },
    { seite: 1, typ: 'radio', name: 'frage3', gruppe: 'q3', option: 'ja', x: 220, y: 100, b: 16, h: 16 },   // gleiche Option: eindeutig
    { seite: 1, typ: 'text', name: 'frage4-ja', x: 100, y: 300, b: 200, h: 40 },                            // fester Name belegt …
    { seite: 1, typ: 'radio', name: 'frage4', gruppe: 'q4', option: 'ja', x: 100, y: 400, b: 16, h: 16 },    // … darum _2
    { seite: 1, typ: 'radio', gruppe: 'q5', option: 'ja', x: 100, y: 500, b: 16, h: 16 }] });              // ohne data-feld: wie bisher
  var rr = await lies(br), rctx = rr.doc.context;
  gleich('radio mit data-feld: Präfix bleibt', namen(rr.seiten[0]), ['frage3-ja', 'frage3-nein_A', 'frage3-ja_2', 'frage4-ja', 'frage4-ja_2', 'q5_ja']);
  /* A3-4c: Präfix auch über ascii(); ohne Option/Wert kein «name-name» */
  var br2 = await F.setze(await pdfBauen([[A4B, A4H]]), { seiten: [seitePx(1, 'r')], felder: [
    { seite: 1, typ: 'radio', name: 'Frage 6 ä', gruppe: 'q6', option: 'ja', x: 100, y: 100, b: 16, h: 16 },
    { seite: 1, typ: 'radio', name: 'frage7', gruppe: 'q7', x: 100, y: 200, b: 16, h: 16 },
    { seite: 1, typ: 'radio', name: 'frage7', gruppe: 'q7', x: 160, y: 200, b: 16, h: 16 }] });
  gleich('radio: Präfix über ascii(), ohne Option nur der Name (eindeutig)', namen((await lies(br2)).seiten[0]), ['Frage_6_a-ja', 'frage7', 'frage7_2']);
  rr.seiten[0].widgets.filter(function (x) { return x.ft === '/Btn'; }).forEach(function (x) {
    var mk = rctx.lookup(x.d.get(N('MK')), L.PDFDict);
    gleich('radio mit Namen ' + x.name + ': Kästchen-Regeln (/Btn ohne Radio-Flag, /MK /CA (8), /DA /ZaDb)', [x.ft, (x.ff || 0) & (1 << 15), wert(mk.get(N('CA'))), x.da], ['/Btn', 0, '8', '/ZaDb 0 Tf 0 g']);
  });

  console.log((fehler ? 'ROT: ' : 'GRÜN: ') + fehler + ' Fehler, ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(1); });
