/* test-ho-ausgabe.js: LW.hoAusgabe und der Befehl «ho.pdf-felder» (35m-ho-ausgabe.js). Mit Attrappen für LW.app, LW.hoPdf, LW.ui und das Dokument
   (kein Chrome, kein DOM). NICHT geprüft: Aussehen von Toast und Dialog im Browser, echter Lauf in der Mac-App.
   Aufruf: node material-bau/werkzeug/test-ho-ausgabe.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(name + (x === y ? '' : '\n   ist:  ' + x + '\n   soll: ' + y), x === y); }

var QUELLE = fs.readFileSync(path.join(P, 'src', 'js', '35m-ho-ausgabe.js'), 'utf8');

/* Attrappe eines Elements: ui.el(tag, attrs, kinder) */
function textVon(n) {
  if (n == null) return '';
  if (typeof n === 'string') return n;
  if (Array.isArray(n)) return n.map(textVon).join(' ');
  return (n.text || '') + ' ' + textVon(n.kinder);
}

function welt(opt) {
  opt = opt || {};
  var w = { toasts: [], dialoge: [], fortschritte: [], finder: [], downloads: [], aufrufe: [], speicherOpt: null };
  var ctx = { console: { log: console.log, error: function () {}, warn: function () {} }, setTimeout: setTimeout, Promise: Promise, Error: Error };
  ctx.window = ctx;
  var LW = ctx.LW = { befehle: {}, zustand: { doc: opt.doc === undefined ? { art: 'htmloriginal', titel: 'LS 2.08', dateitext: '<html></html>', dateiPfad: '/x/LS.html', bauart: 'A' } : opt.doc } };
  LW.befehl = function (id, def) { def.id = id; LW.befehle[id] = def; return def; };
  LW.fehlerText = function (e, was) { return was + '. (allgemein) ' + (e && e.message); };
  LW.app = {
    da: function () { return opt.app !== false; },
    roh: function () { return { shell: { showItemInFolder: function (p) { w.finder.push(p); return Promise.resolve(); } } }; },
    letzteDatei: '/Users/x/Ausgabe/LS 2.08.pdf'
  };
  LW.herunterladen = function (n, d) { w.downloads.push(n); return Promise.resolve(true); };
  LW.ui = {
    el: function (tag, attrs, kinder) { return { tag: tag, text: attrs && attrs.text, kinder: kinder }; },
    toast: function (text, art, o) { w.toasts.push({ text: text, art: art, opt: o }); return {}; },
    fortschritt: function (t) {
      var f = { texte: [t], weg: 0, fertig: 0 };
      f.text = function (x) { f.texte.push(x); return f; };
      f.weg = function () { f.weggenommen = true; };
      f.fertig = function () { f.weggenommen = true; };
      f.fehler = function () { f.weggenommen = true; };
      w.fortschritte.push(f); return f;
    },
    dialog: function (def) { w.dialoge.push(def); return { schliessen: function () {} }; }
  };
  LW.hoPdf = {
    speichere: function (doc, o) {
      w.aufrufe.push(doc); w.speicherOpt = o;
      if (opt.fehler) return Promise.reject(opt.fehler);
      if (o && o.fortschritt) { o.fortschritt('Messen …'); o.fortschritt('Drucken …'); o.fortschritt('Felder einsetzen …'); }
      return Promise.resolve(opt.ergebnis || {});
    }
  };
  if (opt.hoOffen) LW.hoOriginal = { offen: function () { return opt.hoOffen; } };
  vm.createContext(ctx);
  vm.runInContext(QUELLE, ctx, { filename: '35m-ho-ausgabe.js' });
  w.LW = LW; w.A = LW.hoAusgabe; w.b = LW.befehle['ho.pdf-felder'];
  return w;
}
function erfolg(extra) {
  var r = { pdf: new Uint8Array(5), mitFelder: true, anzahl: { text: 60, kaestchen: 12 }, seiten: 37, meldungen: [], pruefung: { ok: true, befunde: [] }, gespeichert: true, ohneSeiten: false };
  for (var k in extra) r[k] = extra[k];
  return r;
}
function fehlerMit(code, text) { var e = new Error(text || code); e.code = code; return e; }
function dialogText(w) { var d = w.dialoge[0]; return d ? textVon(d.titel) + ' ' + textVon(d.inhalt) : ''; }

(async function () {
  /* ---- Befehl und aktiv-Logik ---- */
  var w = welt();
  pruefe('Befehl «ho.pdf-felder» ist angemeldet', !!w.b);
  gleich('Titel', w.b && w.b.titel, 'PDF mit Feldern');
  gleich('aktiv: htmloriginal in der App', w.b.aktiv(), true);
  w = welt({ doc: null });
  pruefe('aktiv: kein Dokument -> Satz', typeof w.b.aktiv() === 'string' && /Dokument/.test(w.b.aktiv()));
  w = welt({ doc: { art: 'dokument', titel: 'x' } });
  pruefe('aktiv: andere Art -> Satz, nicht true', typeof w.b.aktiv() === 'string' && /HTML-Original/.test(w.b.aktiv()));
  w = welt({ doc: { art: 'htmldossier', titel: 'x' } });
  pruefe('aktiv: htmldossier -> nicht aktiv', w.b.aktiv() !== true);
  w = welt({ app: false });
  gleich('aktiv: Browser ohne App -> Hinweis', w.b.aktiv(), 'PDF mit Feldern gibt es in der installierten App.');
  w = welt({ app: false, doc: { art: 'dokument' } });
  pruefe('aktiv: Browser + andere Art -> nicht true', w.b.aktiv() !== true);
  pruefe('kein Druck-Ausweichweg im Browser versprochen', !/Druck/.test(String(w.b.aktiv())));

  /* ---- F4: offene HTML-Original-Hülle (LW.zustand.doc ist dann null) zählt als Dokument ---- */
  var hoDoc = { art: 'htmloriginal', titel: 'LS 9', dateitext: '<html></html>', bauart: 'A' };
  w = welt({ doc: null, hoOffen: hoDoc, app: false });
  gleich('F4 Hülle offen, Browser: App-Satz statt «Öffne zuerst ein Dokument»', w.b.aktiv(), 'PDF mit Feldern gibt es in der installierten App.');
  w = welt({ doc: null, hoOffen: hoDoc });
  gleich('F4 Hülle offen, App: aktiv', w.b.aktiv(), true);
  pruefe('F4 Befehl führt mit dem offenen Dokument aus', w.b.ausfuehren() === true);
  await w.A.warteAuf();
  gleich('F4 speichere bekam das Dokument der Hülle', w.aufrufe[0] && w.aufrufe[0].titel, 'LS 9');
  w = welt({ doc: null, hoOffen: null });
  pruefe('F4 Hülle nicht offen, kein Dokument: weiter «Öffne zuerst …»', /Dokument/.test(String(w.b.aktiv())));

  /* ---- Erfolg mit Feldern ---- */
  w = welt({ ergebnis: erfolg() });
  var r = await w.A.starte(w.LW.zustand.doc);
  gleich('speichere bekommt das Dokument', w.aufrufe[0] && w.aufrufe[0].titel, 'LS 2.08');
  pruefe('speichere bekommt fortschritt-Funktion', typeof w.speicherOpt.fortschritt === 'function');
  gleich('Fortschritt zeigt alle drei Schritte', w.fortschritte[0].texte.slice(0), ['Vorbereiten …', 'Messen …', 'Drucken …', 'Felder einsetzen …']);
  pruefe('Fortschritt am Ende weg', w.fortschritte[0].weggenommen === true);
  var t = dialogText(w);
  pruefe('Zusammenfassung: Seiten', /37 Seiten/.test(t));
  pruefe('Zusammenfassung: Textfelder', /60 Textfelder/.test(t));
  pruefe('Zusammenfassung: Kästchen', /12 Kästchen/.test(t));
  pruefe('Zusammenfassung: Speicherort Ausgabe + Dateiname', /Ausgabe/.test(t) && /LS 2\.08\.pdf/.test(t));
  pruefe('Zusammenfassung: keine Meldungen -> kein «Hinweis»', !/Hinweis/.test(t));
  gleich('Rückgabe: ok', r && r.ok, true);
  var knoepfe = w.dialoge[0].knoepfe.map(function (k) { return k.text; });
  pruefe('Dialog: Knopf «Im Finder zeigen»', knoepfe.indexOf('Im Finder zeigen') >= 0);
  w.dialoge[0].knoepfe.filter(function (k) { return k.text === 'Im Finder zeigen'; })[0].aktion();
  gleich('Finder bekommt den Pfad', w.finder, ['/Users/x/Ausgabe/LS 2.08.pdf']);

  /* Einzahl */
  w = welt({ ergebnis: erfolg({ seiten: 1, anzahl: { text: 1, kaestchen: 1 } }) });
  await w.A.starte(w.LW.zustand.doc); t = dialogText(w);
  pruefe('Einzahl: 1 Seite, 1 Textfeld, 1 Kästchen', /1 Seite\b/.test(t) && /1 Textfeld\b/.test(t) && /1 Kästchen/.test(t) && !/1 Seiten/.test(t));

  /* ---- Type-3-Warnung bleibt, ruhig ---- */
  w = welt({ ergebnis: erfolg({ meldungen: ['Warnung: 54 Schriften sind Type 3 (meist ein Zeichen ohne Glyphe in der Schrift, zum Beispiel ✓). Das PDF bleibt gültig.'] }) });
  await w.A.starte(w.LW.zustand.doc); t = dialogText(w);
  pruefe('Type-3: Meldung steht im Dialog', /Type 3/.test(t) && /Das PDF bleibt gültig/.test(t));
  pruefe('Type-3: ruhig als «Hinweis», nicht als Fehler', /Hinweis/.test(t) && !/Warnung/.test(t));
  pruefe('Type-3: kein Fehler-Toast', !w.toasts.some(function (x) { return x.art === 'fehler'; }));

  /* ---- ohne Felder ---- */
  w = welt({ ergebnis: erfolg({ mitFelder: false, anzahl: { text: 0, kaestchen: 0 }, seiten: 0, ohneSeiten: true, meldungen: ['Dieses Dossier hat keine festen Seiten. Das PDF entsteht ohne Felder.'] }) });
  await w.A.starte(w.LW.zustand.doc); t = dialogText(w);
  pruefe('ohne Felder: Titel sagt es', /ohne Felder/.test(w.dialoge[0].titel));
  pruefe('ohne Felder: Meldung sichtbar', /keine festen Seiten/.test(t));
  pruefe('ohne Felder: keine Zahl «0 Textfelder»', !/0 Textfelder/.test(t));

  /* ---- Speichern abgebrochen (Nutzer sagt Nein): keine Zusammenfassung, kein Fehler ---- */
  w = welt({ ergebnis: erfolg({ gespeichert: false }) });
  r = await w.A.starte(w.LW.zustand.doc);
  pruefe('abgebrochen: kein Dialog', w.dialoge.length === 0);
  pruefe('abgebrochen: kein Fehler-Toast', !w.toasts.some(function (x) { return x.art === 'fehler'; }));
  gleich('abgebrochen: Rückgabe', r && r.ok, false);
  pruefe('abgebrochen: Fortschritt weg', w.fortschritte[0].weggenommen === true);

  /* ---- Speichern in der App nicht erlaubt ('weiter'): Weg über den Browser ---- */
  w = welt({ ergebnis: erfolg({ gespeichert: 'weiter' }) });
  await w.A.starte(w.LW.zustand.doc);
  gleich('weiter: Datei geht über LW.herunterladen', w.downloads, ['LS 2.08.pdf']);

  /* ---- Fehlerarten ---- */
  var faelle = [
    ['keine-app', 'PDF mit Feldern gibt es in der installierten App.', 'hinweis'],
    ['kein-chrome', 'Google Chrome', 'fehler'],
    ['auszeit', 'zu lange', 'fehler'],
    ['laeuft', 'schon', 'hinweis'],
    ['chrome', 'Chrome', 'fehler'],
    ['kein-pdf', 'kein PDF', 'fehler'],
    ['kein-quelltext', 'Quelltext', 'fehler']
  ];
  for (var i = 0; i < faelle.length; i++) {
    var f = faelle[i];
    w = welt({ fehler: fehlerMit(f[0], 'Rohtext ' + f[0]) });
    r = await w.A.starte(w.LW.zustand.doc);
    var tt = w.toasts[w.toasts.length - 1] || { text: '', art: '' };
    pruefe('Fehler ' + f[0] + ': genau eine Meldung', w.toasts.length === 1);
    pruefe('Fehler ' + f[0] + ': Satz enthält «' + f[1] + '» (ist: ' + tt.text + ')', tt.text.indexOf(f[1]) >= 0);
    pruefe('Fehler ' + f[0] + ': Art ' + f[2], tt.art === f[2]);
    pruefe('Fehler ' + f[0] + ': Fortschritt weg', w.fortschritte.length === 0 || w.fortschritte[0].weggenommen === true);
    pruefe('Fehler ' + f[0] + ': kein Dialog', w.dialoge.length === 0);
    pruefe('Fehler ' + f[0] + ': Rückgabe ok=false', r && r.ok === false && r.code === f[0]);
    pruefe('Fehler ' + f[0] + ': Rohtext nicht durchgereicht (nur bei unbekannt)', tt.text.indexOf('Rohtext') < 0);
  }
  w = welt({ fehler: fehlerMit('seltsam', 'etwas anderes') });
  await w.A.starte(w.LW.zustand.doc);
  pruefe('unbekannter Code: allgemeiner Satz über LW.fehlerText', /Das PDF mit Feldern ging nicht/.test(w.toasts[0].text) && w.toasts[0].art === 'fehler');
  w = welt({ fehler: 'kein Error-Objekt' });
  await w.A.starte(w.LW.zustand.doc);
  pruefe('Fehler ohne Objekt stürzt nicht ab', w.toasts.length === 1 && w.toasts[0].art === 'fehler');

  /* ---- Befehl ausführen ---- */
  w = welt({ ergebnis: erfolg() });
  gleich('ausfuehren gibt sofort true zurück', w.b.ausfuehren(), true);
  await w.A.warteAuf();
  pruefe('ausfuehren: speichere aufgerufen mit aktuellem Dokument', w.aufrufe.length === 1 && w.aufrufe[0] === w.LW.zustand.doc);
  w = welt({ ergebnis: erfolg() });
  w.LW.zustand.doc = { art: 'dokument', titel: 'x' };
  w.b.ausfuehren(); await w.A.warteAuf();
  pruefe('ausfuehren bei falscher Art: nichts gestartet', w.aufrufe.length === 0);

  /* ---- Doppelstart ---- */
  var offen; w = welt({ ergebnis: erfolg() });
  w.LW.hoPdf.speichere = function (d, o) { w.aufrufe.push(d); return new Promise(function (ok2) { offen = ok2; }); };
  var p1 = w.A.starte(w.LW.zustand.doc);
  var p2 = await w.A.starte(w.LW.zustand.doc);
  gleich('Doppelstart: zweiter lehnt ab', p2 && p2.code, 'laeuft');
  gleich('Doppelstart: nur ein Aufruf', w.aufrufe.length, 1);
  offen(erfolg()); await p1;
  var p3 = w.A.starte(w.LW.zustand.doc); await new Promise(function (f) { setTimeout(f, 5); }); offen(erfolg()); await p3;
  gleich('nach dem Ende wieder möglich', w.aufrufe.length, 2);

  /* ---- Quelltext: keine Farben, Symbole, Lizenz ---- */
  pruefe('keine Farbwerte im Modul', !/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/.test(QUELLE));
  pruefe('keine Lizenz-/Quellenangabe', !/Lizenz|lizenz|licen[cs]e/i.test(QUELLE.replace(/\/\*[\s\S]*?\*\//, '')));
  pruefe('keine eigenen Symbole erfunden (nur ui.sym mit bekannten Namen, falls benutzt)', (QUELLE.match(/ui\.sym\('([^']+)'/g) || []).every(function (s) { return /'(drucker|haken|sanduhr|ordner)'/.test(s); }));

  console.log((fehler ? 'ROT: ' : 'GRÜN: ') + fehler + ' Fehler, ' + ok + ' bestanden');
  process.exitCode = fehler ? 1 : 0;
})().catch(function (e) { console.log('ABSTURZ: ' + (e && e.stack || e)); process.exitCode = 1; });
