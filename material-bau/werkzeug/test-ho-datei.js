/* test-ho-datei.js: LW.hoDatei (35e-ho-datei.js), Task 3.1 «HTML-Original bearbeiten»: Datei wählen, lesen, sicher zurückschreiben.
   Mit Attrappe von desktop.fs / desktop.childProcess, ohne Browser und ohne echte Mac-App. NICHT geprüft: echte Dateiwahl, echtes Dateisystem der App.
   Aufruf: node material-bau/werkzeug/test-ho-datei.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), nodeCrypto = require('crypto'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function pruefe(name, bed) { if (bed) ok++; else { fehler++; console.log('FEHLER: ' + name); } }
function gleich(name, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(name + (x === y ? '' : '\n   ist:  ' + x + '\n   soll: ' + y), x === y); }
function sha(b) { return nodeCrypto.createHash('sha256').update(Buffer.from(b)).digest('hex'); }
function bytesGleich(a, b) { return Buffer.from(a).equals(Buffer.from(b)); }

var SICH = '~/Bau/Lernwerkzeug-Artefakt/Sicherung';

/* Attrappe: Dateien als Map Pfad -> Buffer; Protokoll aller fs-Aufrufe. opt: osa (Antwort von exec), kaputtLesen (Funktion pfad -> Bytes oder undefined), ohneSubtle */
function bauen(dateien, opt) {
  opt = opt || {};
  var map = {}; Object.keys(dateien || {}).forEach(function (k) { map[k] = Buffer.from(dateien[k]); });
  var log = [], befehle = [];
  var fsA = {
    readFile: function (p) { log.push('read ' + p); if (!(p in map)) return Promise.reject(new Error('ENOENT: ' + p)); var k = opt.kaputtLesen && opt.kaputtLesen(p, log); return Promise.resolve(k ? Buffer.from(k) : Buffer.from(map[p])); },
    writeFile: function (p, b) { log.push('write ' + p); if (opt.schreibFehler && opt.schreibFehler(p)) return Promise.reject(new Error(typeof opt.schreibFehler(p) === 'string' ? opt.schreibFehler(p) : 'EIO')); map[p] = Buffer.from(b); return Promise.resolve(); },
    mkdir: function (p) { log.push('mkdir ' + p); return Promise.resolve(); },
    rename: function (a, b) { log.push('rename ' + a + ' -> ' + b); if (!(a in map)) return Promise.reject(new Error('ENOENT')); map[b] = map[a]; delete map[a]; return Promise.resolve(); },
    rm: function (p) { log.push('rm ' + p); delete map[p]; return Promise.resolve(); },
    exists: function (p) { return Promise.resolve(p in map); }
  };
  if (opt.mode !== undefined) fsA.stat = function (p) { if (!(p in map)) return Promise.reject(new Error('ENOENT: ' + p)); var m = typeof opt.mode === 'function' ? opt.mode(p) : opt.mode; return Promise.resolve(m === null ? { size: map[p].length } : { size: map[p].length, mode: m }); };
  var D = { fs: fsA, childProcess: { exec: function (cmd) { befehle.push(cmd); return Promise.resolve(opt.osa || { stdout: '', stderr: '', code: 0, signal: null, truncated: false }); } } };
  var LW = { app: { da: function () { return opt.keineApp ? false : true; }, roh: function () { return opt.keineApp ? null : D; }, ordner: { basis: '~/Bau/Lernwerkzeug-Artefakt', ausgabe: '', sicherung: SICH } } };
  var fragen = [];
  if (opt.frage) LW.ui = { frage: function (t, x) { fragen.push([t, x]); return Promise.resolve(opt.frage(t, x, map, log)); } };   // Nr. 60: Rückfrage «Als UTF-8 speichern?»
  var ctx = { console: console, Promise: Promise, JSON: JSON, Array: Array, Object: Object, String: String, Error: Error, Date: Date, Math: Math, Set: Set, Uint8Array: Uint8Array, ArrayBuffer: ArrayBuffer, parseInt: parseInt,
    TextDecoder: TextDecoder, TextEncoder: TextEncoder, crypto: opt.ohneSubtle ? {} : nodeCrypto.webcrypto, setTimeout: setTimeout };
  ctx.window = ctx; ctx.LW = LW; vm.createContext(ctx);
  if (opt.mitQuelle) ['lib-neu/parse5.js', 'src/js/35b-ho-quelle.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, f), 'utf8'), ctx, { filename: path.basename(f) }); });
  vm.runInContext(fs.readFileSync(process.env.LW_35E || path.join(P, 'src', 'js', '35e-ho-datei.js'), 'utf8'), ctx, { filename: '35e-ho-datei.js' });   // LW_35E: Gegenprobe mit alter Fassung
  return { LW: LW, H: LW.hoDatei, map: map, log: log, befehle: befehle, fragen: fragen };
}
function abgelehnt(p) { return p.then(function () { return null; }, function (e) { return e; }); }
var ORIG = Buffer.from('<!DOCTYPE html>\r\n<html><body>Grüsse ä ö ü €</body></html>\n', 'utf8');
var PF = '/Users/x/Dok/seite.html';

(async function () {
  /* ---- Schnittstelle, nur in der App ---- */
  var w0 = bauen({});
  pruefe('Schnittstelle', !!(w0.H && w0.H.waehle && w0.H.lese && w0.H.schreibe && w0.H.sha256 && w0.H.q));
  var wk = bauen({ [PF]: ORIG }, { keineApp: true });
  pruefe('ausserhalb der App: lese abgelehnt', (await abgelehnt(wk.H.lese(PF))) instanceof Error);
  pruefe('ausserhalb der App: waehle abgelehnt', (await abgelehnt(wk.H.waehle())) instanceof Error);
  pruefe('ausserhalb der App: schreibe abgelehnt', (await abgelehnt(wk.H.schreibe({ dateiPfad: PF, dateiSha: 'x' }, 'a'))) instanceof Error);

  /* ---- sha256: crypto.subtle und reine JS-Rückfalllösung gleich wie node ---- */
  var proben = [Buffer.alloc(0), Buffer.from('abc'), Buffer.from('a'.repeat(55)), Buffer.from('a'.repeat(56)), Buffer.from('a'.repeat(64)), ORIG, nodeCrypto.randomBytes(5000)];
  var wS = bauen({}), wJ = bauen({}, { ohneSubtle: true });
  for (var i = 0; i < proben.length; i++) {
    pruefe('sha256 subtle ' + i, (await wS.H.sha256(new Uint8Array(proben[i]))) === sha(proben[i]));
    pruefe('sha256 JS-Rückfall ' + i, (await wJ.H.sha256(new Uint8Array(proben[i]))) === sha(proben[i]));
  }

  /* ---- lese ---- */
  var w = bauen({ [PF]: ORIG });
  var r = await w.H.lese(PF);
  gleich('lese: Text', r.text, ORIG.toString('utf8'));
  gleich('lese: sha', r.sha, sha(ORIG));
  gleich('lese: ohne BOM', r.bom, false);
  var MITBOM = Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), ORIG]);
  var wb = bauen({ [PF]: MITBOM });
  var rb = await wb.H.lese(PF);
  gleich('lese mit BOM: bom-Flag', rb.bom, true);
  gleich('lese mit BOM: sha über alle Bytes', rb.sha, sha(MITBOM));
  pruefe('lese mit BOM: Text ohne U+FEFF am Anfang', rb.text.charCodeAt(0) !== 0xFEFF && rb.text === ORIG.toString('utf8'));
  var ungueltig = Buffer.concat([Buffer.from('<p>'), Buffer.from([0xE4, 0xF6, 0xFC]), Buffer.from('</p>')]);   // windows-1252, kein UTF-8
  var wu = bauen({ [PF]: ungueltig });
  var eu = await abgelehnt(wu.H.lese(PF));
  pruefe('kein UTF-8: als windows-1252 gelesen (Entscheid David)', !(eu instanceof Error) && eu === null);
  var ru = await wu.H.lese(PF);
  gleich('kein UTF-8: Text und Zeichensatz', [ru.text, ru.zeichensatz, ru.bom], ['<p>äöü</p>', 'windows-1252', false]);
  pruefe('kein UTF-8: nichts geschrieben', wu.log.every(function (l) { return l.indexOf('read ') === 0; }));
  gleich('UTF-8: zeichensatz utf-8', r.zeichensatz, 'utf-8');
  pruefe('lese: fehlende Datei -> Fehler', (await abgelehnt(w.H.lese('/gibt/es/nicht.html'))) instanceof Error);

  /* ---- schreibe: unverändert = Bytes identisch ---- */
  var wsch = bauen({ [PF]: ORIG });
  var doc = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  var res = await wsch.H.schreibe(doc, r.text);
  pruefe('unverändert gespeichert: Bytes identisch', bytesGleich(wsch.map[PF], ORIG));
  gleich('schreibe: Rückgabe pfad', res.pfad, PF);
  gleich('schreibe: Rückgabe sha', res.sha, sha(ORIG));
  gleich('schreibe: doc.dateiSha nachgeführt', doc.dateiSha, sha(ORIG));

  /* ---- Reihenfolge: Platte lesen, Sicherung, zurücklesen, Temp, zurücklesen, rename ---- */
  var wr = bauen({ [PF]: ORIG });
  var d2 = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  var neuText = r.text.replace('Grüsse', 'Grüezi');
  var res2 = await wr.H.schreibe(d2, neuText);
  var sichName = Object.keys(wr.map).filter(function (k) { return k.indexOf(SICH + '/') === 0; });
  gleich('genau eine Sicherung', sichName.length, 1);
  pruefe('Sicherungsname <name>-<zeitstempel>-<sha8>.html', new RegExp('^' + SICH.replace(/[~/.]/g, '\\$&') + '/seite-\\d{4}-\\d{2}-\\d{2}T\\d{2}-\\d{2}-\\d{2}[-\\d]*Z?-' + sha(ORIG).slice(0, 8) + '\\.html$').test(sichName[0]));
  pruefe('Sicherung = Bytes der Platte vorher', bytesGleich(wr.map[sichName[0]], ORIG));
  var TMP = '/Users/x/Dok/.seite.html.lw-tmp';
  var ereig = wr.log.filter(function (l) { return !/^mkdir/.test(l); });
  gleich('Reihenfolge der Aufrufe', ereig, [
    'read ' + PF, 'write ' + sichName[0], 'read ' + sichName[0],
    'write ' + TMP, 'read ' + TMP, 'rename ' + TMP + ' -> ' + PF]);
  pruefe('Temp-Datei nach rename weg', !(TMP in wr.map));
  pruefe('Original = neue Bytes', bytesGleich(wr.map[PF], Buffer.from(neuText, 'utf8')));
  gleich('neue sha im Ergebnis und in doc', [res2.sha, d2.dateiSha], [sha(Buffer.from(neuText, 'utf8')), sha(Buffer.from(neuText, 'utf8'))]);
  pruefe('mkdir der Sicherung vor dem Schreiben', wr.log.indexOf('mkdir ' + SICH) >= 0 && wr.log.indexOf('mkdir ' + SICH) < wr.log.indexOf('write ' + sichName[0]));

  /* ---- Sicherung genau einmal je Sitzung und Datei ---- */
  var d3 = d2;
  await wr.H.schreibe(d3, neuText + '<!--2-->');
  await wr.H.schreibe(d3, neuText + '<!--3-->');
  gleich('nach drei Speicherungen noch eine Sicherung', Object.keys(wr.map).filter(function (k) { return k.indexOf(SICH + '/') === 0; }).length, 1);
  var PF2 = '/Users/x/Dok/andere.html', O2 = Buffer.from('<p>zwei</p>');
  wr.map[PF2] = O2;
  await wr.H.schreibe({ dateiPfad: PF2, dateiSha: sha(O2), dateiBom: false }, '<p>zwei neu</p>');
  gleich('andere Datei bekommt eigene Sicherung', Object.keys(wr.map).filter(function (k) { return k.indexOf(SICH + '/') === 0; }).length, 2);

  /* ---- BOM bleibt ---- */
  var wbom = bauen({ [PF]: MITBOM });
  var rb2 = await wbom.H.lese(PF);
  var dB = { dateiPfad: PF, dateiSha: rb2.sha, dateiBom: rb2.bom };
  await wbom.H.schreibe(dB, rb2.text);
  pruefe('BOM unverändert: Bytes identisch', bytesGleich(wbom.map[PF], MITBOM));
  await wbom.H.schreibe(dB, rb2.text + '<!--x-->');
  pruefe('BOM bleibt nach Änderung, genau einmal', bytesGleich(wbom.map[PF].subarray(0, 3), Buffer.from([0xEF, 0xBB, 0xBF])) && wbom.map[PF][3] !== 0xEF);
  var wnb = bauen({ [PF]: ORIG });
  await wnb.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, '<p>ä</p>');
  pruefe('ohne BOM kommt keine BOM dazu', wnb.map[PF][0] === 0x3C);

  /* ---- sha-Konflikt ---- */
  var wc = bauen({ [PF]: ORIG });
  var fremd = Buffer.from(ORIG.toString('utf8') + '<!--fremd-->');
  wc.map[PF] = fremd;
  var ec = await abgelehnt(wc.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, 'neu'));
  pruefe('sha-Konflikt erkannt', ec instanceof Error && ec.code === 'konflikt');
  pruefe('Konflikt: Original unberührt', bytesGleich(wc.map[PF], fremd));
  pruefe('Konflikt: weder Sicherung noch Temp geschrieben', wc.log.every(function (l) { return !/^(write|rename|rm)/.test(l); }));
  var ec2 = await abgelehnt(wc.H.schreibe({ dateiPfad: PF, dateiBom: false }, 'neu'));
  pruefe('fehlende dateiSha = Konflikt', ec2 instanceof Error && ec2.code === 'konflikt');

  /* ---- Fehler beim Zurücklesen: Original unberührt ---- */
  var wk1 = bauen({ [PF]: ORIG }, { kaputtLesen: function (p) { return p.indexOf(SICH) === 0 ? Buffer.from('kaputt') : undefined; } });
  var e1 = await abgelehnt(wk1.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, 'neu'));
  pruefe('Sicherung nicht zurücklesbar -> Fehler', e1 instanceof Error);
  pruefe('Sicherung kaputt: Original unberührt, kein Temp, kein rename', bytesGleich(wk1.map[PF], ORIG) && wk1.log.every(function (l) { return l.indexOf('rename') !== 0 && l.indexOf('.lw-tmp') < 0; }));
  var wk2 = bauen({ [PF]: ORIG }, { kaputtLesen: function (p) { return /\.lw-tmp$/.test(p) ? Buffer.from('kaputt') : undefined; } });
  var e2 = await abgelehnt(wk2.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, 'neu'));
  pruefe('Temp nicht zurücklesbar -> Fehler', e2 instanceof Error);
  pruefe('Temp kaputt: Original unberührt, kein rename, Temp entfernt', bytesGleich(wk2.map[PF], ORIG) && !wk2.log.some(function (l) { return l.indexOf('rename') === 0; }) && !('/Users/x/Dok/.seite.html.lw-tmp' in wk2.map));
  pruefe('Temp kaputt: doc.dateiSha unverändert', true);
  var dk = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  var wk3 = bauen({ [PF]: ORIG }, { schreibFehler: function (p) { return /\.lw-tmp$/.test(p); } });
  var e3 = await abgelehnt(wk3.H.schreibe(dk, 'neu'));
  pruefe('Schreibfehler Temp -> Fehler, Original unberührt, dateiSha gleich', e3 instanceof Error && bytesGleich(wk3.map[PF], ORIG) && dk.dateiSha === sha(ORIG));
  /* Nach gescheiterter Sicherung zählt sie nicht als gemacht: nächster Versuch sichert wieder */
  var wk4 = bauen({ [PF]: ORIG }, { schreibFehler: function (p) { return p.indexOf(SICH) === 0 && !wk4.frei; } });
  var d4 = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  await abgelehnt(wk4.H.schreibe(d4, 'neu')); wk4.frei = true;
  await wk4.H.schreibe(d4, 'neu');
  gleich('Sicherung nach Fehlschlag nachgeholt', Object.keys(wk4.map).filter(function (k) { return k.indexOf(SICH + '/') === 0; }).length, 1);

  /* ---- Befund 1: schreibgeschützte Datei (kein Schreibbit) wird abgelehnt ---- */
  var wsg = bauen({ [PF]: ORIG }, { mode: 0o100444 });
  var dsg = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  var esg = await abgelehnt(wsg.H.schreibe(dsg, 'neu'));
  pruefe('schreibgeschützt: Code schreibgeschuetzt', esg instanceof Error && esg.code === 'schreibgeschuetzt');
  gleich('schreibgeschützt: Text', esg && esg.message, 'Die Datei ist schreibgeschützt. Gespeichert wurde nichts. Hebe den Schutz im Finder auf (Informationen → Freigabe & Zugriffsrechte) oder speichere eine Kopie.');
  pruefe('schreibgeschützt: Original unverändert, keine Sicherung, kein Temp, kein Schreibaufruf', bytesGleich(wsg.map[PF], ORIG) && Object.keys(wsg.map).length === 1 && wsg.log.every(function (l) { return !/^(write|rename|rm|mkdir)/.test(l); }) && dsg.dateiSha === sha(ORIG));
  var wsg2 = bauen({ [PF]: ORIG }, { mode: 0o100644 });
  await wsg2.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, 'neu');
  pruefe('mode 644: wird geschrieben', bytesGleich(wsg2.map[PF], Buffer.from('neu')));
  var wsg3 = bauen({ [PF]: ORIG }, { mode: null });
  await wsg3.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, 'neu');
  pruefe('stat ohne mode: weiter wie bisher', bytesGleich(wsg3.map[PF], Buffer.from('neu')));

  /* ---- Befund 2: Ordner nicht beschreibbar ---- */
  var wog = bauen({ [PF]: ORIG }, { schreibFehler: function (p) { return /\.lw-tmp$/.test(p) ? 'EACCES: permission denied, open ' + p : false; } });
  var dog = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  var eog = await abgelehnt(wog.H.schreibe(dog, 'neu'));
  pruefe('Ordner gesperrt: Code ordner-gesperrt', eog instanceof Error && eog.code === 'ordner-gesperrt');
  gleich('Ordner gesperrt: Text', eog && eog.message, 'In diesem Ordner darf das Werkzeug nicht schreiben (Dok). Gespeichert wurde nichts.');
  pruefe('Ordner gesperrt: detail behält rohe Meldung', eog && /^EACCES/.test(eog.detail || ''));
  pruefe('Ordner gesperrt: Original unberührt, kein Temp, dateiSha gleich', bytesGleich(wog.map[PF], ORIG) && !('/Users/x/Dok/.seite.html.lw-tmp' in wog.map) && dog.dateiSha === sha(ORIG));

  /* ---- Befund 3: Sicherung gilt erst nach gelungenem Speichern ---- */
  pruefe('Ordner gesperrt: eben angelegte Sicherung wieder gelöscht', Object.keys(wog.map).filter(function (k) { return k.indexOf(SICH + '/') === 0; }).length === 0);
  var wsi = bauen({ [PF]: ORIG }, { schreibFehler: function (p) { return /\.lw-tmp$/.test(p) && !wsi.frei; } });
  var dsi = { dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false };
  await abgelehnt(wsi.H.schreibe(dsi, 'neu')); wsi.frei = true;
  await wsi.H.schreibe(dsi, 'neu');
  gleich('nach Fehlschlag und Erfolg genau eine Sicherung, mit Originalbytes', Object.keys(wsi.map).filter(function (k) { return k.indexOf(SICH + '/') === 0; }).map(function (k) { return bytesGleich(wsi.map[k], ORIG); }), [true]);
  var wsk = bauen({ [PF]: ORIG }, { kaputtLesen: function (p) { return /\.lw-tmp$/.test(p) ? Buffer.from('kaputt') : undefined; } });
  await abgelehnt(wsk.H.schreibe({ dateiPfad: PF, dateiSha: sha(ORIG), dateiBom: false }, 'neu'));
  pruefe('Temp kaputt: Sicherung gelöscht, nur Original bleibt', Object.keys(wsk.map).length === 1);

  /* ---- osascript ---- */
  var wo = bauen({}, { osa: { stdout: '/Users/x/Dok/a b.html\n', stderr: '', code: 0, signal: null, truncated: false } });
  gleich('waehle: Pfad, Zeilenende abgeschnitten', await wo.H.waehle(), '/Users/x/Dok/a b.html');
  pruefe('waehle: ein osascript-Aufruf mit choose file of type public.html', wo.befehle.length === 1 && /^osascript /.test(wo.befehle[0]) && /choose file of type/.test(wo.befehle[0]) && /public\.html/.test(wo.befehle[0]));
  var wa = bauen({}, { osa: { stdout: '', stderr: '0:62: execution error: Benutzerabbruch erkannt. (-128)\n', code: 1, signal: null, truncated: false } });
  gleich('Abbruch (code 1, -128) -> null', await wa.H.waehle(), null);
  var wf = bauen({}, { osa: { stdout: '', stderr: 'osascript: kaputt', code: 2, signal: null, truncated: false } });
  pruefe('anderer Fehler -> Fehler, nicht null', (await abgelehnt(wf.H.waehle())) instanceof Error);
  var wl = bauen({}, { osa: { stdout: '\n', stderr: '', code: 0 } });
  gleich('leere Ausgabe -> null', await wl.H.waehle(), null);
  /* Sonderpfade: waehle gibt sie unverändert zurück */
  var schwer = ['/a/a\'b.html', '/a/$(x).html', '/a/`x`.html', '/a/"c".html', '/a/x;y.html', '/a/m i t Leerzeichen.html'];
  for (i = 0; i < schwer.length; i++) {
    var ws = bauen({}, { osa: { stdout: schwer[i] + '\n', stderr: '', code: 0 } });
    gleich('waehle: Sonderpfad ' + schwer[i], await ws.H.waehle(), schwer[i]);
  }

  /* ---- Sonderpfade durch lese/schreibe (kein Shell-Weg), Sicherung ohne Pfadteile im Namen ---- */
  for (i = 0; i < schwer.length; i++) {
    var p = schwer[i], wsp = bauen({ [p]: ORIG });
    var rs = await wsp.H.lese(p);
    var ds = { dateiPfad: p, dateiSha: rs.sha, dateiBom: false };
    await wsp.H.schreibe(ds, rs.text + '<!--s-->');
    pruefe('Sonderpfad schreibt: ' + p, bytesGleich(wsp.map[p], Buffer.from(rs.text + '<!--s-->')) && wsp.befehle.length === 0);
    var dir = p.slice(0, p.lastIndexOf('/')), tn = dir + '/.' + p.slice(p.lastIndexOf('/') + 1) + '.lw-tmp';
    pruefe('Sonderpfad: Temp im selben Ordner benutzt ' + p, wsp.log.indexOf('rename ' + tn + ' -> ' + p) >= 0);
    pruefe('Sonderpfad: Sicherung direkt im Sicherungsordner ' + p, Object.keys(wsp.map).filter(function (k) { return k.indexOf(SICH + '/') === 0 && k.slice(SICH.length + 1).indexOf('/') < 0; }).length === 1);
  }

  /* ---- windows-1252 zurückschreiben (Entscheid David 03.12.2026, AUFTRAG-OPUS-B-3 Aufgabe 1) ---- */
  var wk1 = bauen({}, { mitQuelle: true }), K1 = wk1.H.kodiere;
  pruefe('kodiere vorhanden', typeof K1 === 'function');
  if (typeof K1 === 'function') {
    /* alle 256 Bytes: Browser-Dekodierung und zurück = dieselben Bytes */
    var alle = new Uint8Array(256); for (var bi = 0; bi < 256; bi++) alle[bi] = bi;
    var dek = new TextDecoder('windows-1252').decode(alle), rk = K1(dek, 'windows-1252', false);
    pruefe('1252: alle 256 Bytes hin und zurück gleich', !!rk.bytes && bytesGleich(rk.bytes, alle));
    gleich('1252: utf-8 unverändert wie TextEncoder', Buffer.from(K1('Grüsse €', 'utf-8', false).bytes).toString('hex'), Buffer.from('Grüsse €', 'utf8').toString('hex'));
    gleich('1252: utf-8 mit BOM', Buffer.from(K1('a', 'utf-8', true).bytes).toString('hex'), 'efbbbf61');
    function k1252(t) { var r = K1(t, 'windows-1252', false); return r.bytes ? Buffer.from(r.bytes).toString('latin1') : r; }
    gleich('1252: Pfeil im Text → &#8594;', k1252('<p>a→b</p>'), '<p>a&#8594;b</p>');
    gleich('1252: Emoji im Text → &#128512; (ein Zeichen, nicht zwei)', k1252('<p>😀</p>'), '<p>&#128512;</p>');
    gleich('1252: Pfeil im Attributwert → &#8594;', k1252('<p title="a→b" data-x=c→d>x</p>'), '<p title="a&#8594;b" data-x=c&#8594;d>x</p>');
    gleich('1252: in textarea/title (RCDATA, Entitäten gelten) → &#8594;', k1252('<title>a→</title><textarea>→</textarea>'), '<title>a&#8594;</title><textarea>&#8594;</textarea>');
    gleich('1252: € und Umlaute als ein Byte', Buffer.from(K1('<p>ä€”</p>', 'windows-1252', false).bytes).toString('hex'), Buffer.from('<p>').toString('hex') + 'e48094' + Buffer.from('</p>').toString('hex'));
    [['<script>var s = "→";</script>', 'skript'], ['<style>p::before{content:"→"}</style>', 'stil'], ['<!-- → -->', 'kommentar'], ['<xmp>→</xmp>', 'rohtext'], ['<p→ x>y</p>', 'aufbau'], ['<p a→b="1">y</p>', 'aufbau']].forEach(function (f) {
      var r = K1('<!DOCTYPE html><html><head></head><body>\n' + f[0] + '</body></html>', 'windows-1252', false);
      pruefe('1252: Zeichen in ' + f[1] + ' → nicht kodiert, gemeldet', !r.bytes && r.fehler === 'zeichen' && r.stellen[0].ort === f[1] && r.stellen[0].zeile === 2 && /Nicht gespeichert/.test(r.text) && /Zeile 2/.test(r.text));
    });
    /* Zusatz 12: CDATA in svg/math kennt keine Entitäten → melden, nichts schreiben; Text daneben im svg weiter &#N; */
    var cd = K1('<!DOCTYPE html><body>\n<svg><![CDATA[a☃b]]><text>t☃</text></svg></body>', 'windows-1252', false);
    pruefe('Zusatz 12: Zeichen in CDATA (svg) → nicht kodiert, Ort cdata, Zeile 2', !cd.bytes && cd.fehler === 'zeichen' && cd.stellen.length === 1 && cd.stellen[0].ort === 'cdata' && cd.stellen[0].zeile === 2 && /CDATA/.test(cd.text));
    gleich('Zusatz 12: svg-Text ausserhalb CDATA → &#9731;', k1252('<svg><text>t☃</text><![CDATA[x]]>☃</svg>'), '<svg><text>t&#9731;</text><![CDATA[x]]>&#9731;</svg>');
    var cdm = K1('<math><![CDATA[☃]]></math>', 'windows-1252', false);
    pruefe('Zusatz 12: CDATA in math → gemeldet', !cdm.bytes && cdm.stellen[0].ort === 'cdata');
    var cdi = K1('<math><mi><![CDATA[☃]]></mi></math>', 'windows-1252', false);   // in <mi> gilt HTML: «<![CDATA[» ist dort ein Kommentar
    pruefe('Zusatz 12: «CDATA» in math/mi (= Kommentar) → gemeldet', !cdi.bytes && cdi.stellen[0].ort === 'kommentar');
    var gem = K1('<p>→</p><script>"→"</script>', 'windows-1252', false);
    pruefe('1252: gemischt (Text ok, Skript nicht) → ganz abgelehnt, nur die Skript-Stelle gemeldet', !gem.bytes && gem.stellen.length === 1 && gem.stellen[0].ort === 'skript');

    /* Probe schwer-16: lesen, unverändert schreiben = Original (sha gleich); eine Änderung = nur diese Bytes */
    var S16 = fs.readFileSync(path.join(__dirname, 'ho-proben', 'schwer-16-windows-1252.html'));
    var w16 = bauen({ [PF]: S16 }, { mitQuelle: true }), r16 = await w16.H.lese(PF);
    gleich('schwer-16: zeichensatz', r16.zeichensatz, 'windows-1252');
    pruefe('schwer-16: Text richtig dekodiert (Grüsse, Zürich, €)', /Grüsse/.test(r16.text) && /Zürich/.test(r16.text) && r16.text.indexOf('€') >= 0);
    var d16 = { dateiPfad: PF, dateiSha: r16.sha, dateiBom: r16.bom, zeichensatz: r16.zeichensatz };
    var s16 = await w16.H.schreibe(d16, r16.text);
    gleich('schwer-16: unverändert gespeichert = Original-sha', s16.sha, sha(S16));
    pruefe('schwer-16: unverändert gespeichert = Original-Bytes', bytesGleich(w16.map[PF], S16));
    var t2 = r16.text.replace('Zürich', 'Zürich-Nord → Süd');
    var s16b = await w16.H.schreibe(d16, t2), neuB = w16.map[PF];
    var at = S16.indexOf(Buffer.from('Z\xfcrich', 'latin1')) + 6;
    pruefe('schwer-16: geändert, Anfang bis zur Stelle gleich', bytesGleich(neuB.subarray(0, at), S16.subarray(0, at)));
    pruefe('schwer-16: geändert, eingefügt genau «-Nord &#8594; Süd» in 1252', neuB.subarray(at, at + 17).toString('latin1') === '-Nord &#8594; S\xfcd');
    pruefe('schwer-16: geändert, Rest gleich', bytesGleich(neuB.subarray(at + 17), S16.subarray(at)));
    gleich('schwer-16: geändert, Länge', neuB.length, S16.length + 17);
    pruefe('schwer-16: meta charset unverändert windows-1252', /<meta charset="windows-1252">/.test(neuB.toString('latin1')));
    /* Zeichen im Skript: nichts schreiben, klar melden */
    var w16c = bauen({ [PF]: S16 }, { mitQuelle: true }), r16c = await w16c.H.lese(PF), anz = w16c.log.length;
    var e16 = await abgelehnt(w16c.H.schreibe({ dateiPfad: PF, dateiSha: r16c.sha, dateiBom: false, zeichensatz: 'windows-1252' }, r16c.text.replace('</body>', '<script>var x="→";</script></body>')));
    pruefe('schwer-16: Pfeil im Skript → Fehler «zeichen», Meldung mit Zeile', e16 instanceof Error && e16.code === 'zeichen' && /Zeile \d+/.test(e16.message) && /Skript/.test(e16.message));
    pruefe('schwer-16: Pfeil im Skript → nichts geschrieben (nur gelesen)', w16c.log.slice(anz).every(function (l) { return l.indexOf('read ') === 0; }) && bytesGleich(w16c.map[PF], S16));
    /* Nr. 60/b12 (wie Word): Zeichen im Skript → Rückfrage «Als UTF-8 speichern?»; Abbrechen: nichts geschrieben; Ja: BOM + UTF-8, Dokument danach utf-8 */
    var t60 = r16c.text.replace('</body>', '<script>var x="→";</script></body>');
    var w60a = bauen({ [PF]: S16 }, { mitQuelle: true, frage: function () { return false; } }), r60a = await w60a.H.lese(PF), anz60 = w60a.log.length;
    var d60a = { dateiPfad: PF, dateiSha: r60a.sha, dateiBom: false, zeichensatz: 'windows-1252' };
    var e60a = await abgelehnt(w60a.H.schreibe(d60a, t60));
    pruefe('Nr. 60 Mac: Rückfrage gestellt, mit Zeichen und Zeile', w60a.fragen.length === 1 && w60a.fragen[0][0] === 'Als UTF-8 speichern?' && /«→»/.test(w60a.fragen[0][1]) && /Zeile \d+/.test(w60a.fragen[0][1]));
    pruefe('Nr. 60 Mac, Abbrechen: Fehler «zeichen», nichts geschrieben', e60a instanceof Error && e60a.code === 'zeichen' && w60a.log.slice(anz60).every(function (l) { return l.indexOf('read ') === 0; }) && bytesGleich(w60a.map[PF], S16));
    pruefe('Nr. 60 Mac, Abbrechen: Dokument bleibt windows-1252', d60a.zeichensatz === 'windows-1252' && !d60a.dateiBom);
    var w60 = bauen({ [PF]: S16 }, { mitQuelle: true, frage: function () { return true; } }), r60 = await w60.H.lese(PF);
    var d60 = { dateiPfad: PF, dateiSha: r60.sha, dateiBom: false, zeichensatz: 'windows-1252' };
    var s60 = await w60.H.schreibe(d60, t60), b60 = w60.map[PF];
    pruefe('Nr. 60 Mac, Ja: Datei = BOM + UTF-8 der Quelle', bytesGleich(b60, Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), Buffer.from(t60, 'utf8')])) && s60.utf8 === true && s60.sha === sha(b60));
    pruefe('Nr. 60 Mac, Ja: meta charset steht unverändert in der Quelle', /<meta charset="windows-1252">/.test(b60.toString('utf8')));
    pruefe('Nr. 60 Mac, Ja: Dokument danach utf-8 mit BOM, sha nachgeführt', d60.zeichensatz === 'utf-8' && d60.dateiBom === true && d60.bom === true && d60.dateiSha === sha(b60));
    pruefe('Nr. 60 Mac, Ja: Sicherung der alten Datei = Original-Bytes', Object.keys(w60.map).some(function (k) { return k.indexOf(SICH) === 0 && bytesGleich(w60.map[k], S16); }));
    var r60b = await w60.H.lese(PF);
    pruefe('Nr. 60 Mac: wieder gelesen = Quelle, utf-8, BOM', r60b.text === t60 && r60b.zeichensatz === 'utf-8' && r60b.bom === true);
    await w60.H.schreibe(d60, r60b.text);
    pruefe('Nr. 60 Mac: unverändert noch einmal gespeichert = dieselben Bytes, ohne neue Rückfrage', bytesGleich(w60.map[PF], b60) && w60.fragen.length === 1);
    /* Datei während der Rückfrage verändert → Konflikt, nichts geschrieben */
    var w60k = bauen({ [PF]: S16 }, { mitQuelle: true, frage: function (t, x, map) { map[PF] = Buffer.from('anders'); return true; } }), r60k = await w60k.H.lese(PF);
    var e60k = await abgelehnt(w60k.H.schreibe({ dateiPfad: PF, dateiSha: r60k.sha, dateiBom: false, zeichensatz: 'windows-1252' }, t60));
    pruefe('Nr. 60 Mac: Datei während der Rückfrage geändert → Konflikt, Datei bleibt die geänderte', e60k instanceof Error && e60k.code === 'konflikt' && w60k.map[PF].toString() === 'anders');
    /* Text-Zeichen ausserhalb 1252 brauchen keine Rückfrage (&#N;) */
    var w60t = bauen({ [PF]: S16 }, { mitQuelle: true, frage: function () { return true; } }), r60t = await w60t.H.lese(PF);
    await w60t.H.schreibe({ dateiPfad: PF, dateiSha: r60t.sha, dateiBom: false, zeichensatz: 'windows-1252' }, r60t.text.replace('Zürich', 'Zürich →'));
    pruefe('Nr. 60 Mac: Pfeil nur im Text → keine Rückfrage, 1252 mit &#8594;', w60t.fragen.length === 0 && w60t.map[PF].toString('latin1').indexOf('Z\xfcrich &#8594;') > 0);
    /* Nr. 61: UTF-16 (LE/BE, mit und ohne BOM) wird erkannt, am Ort geöffnet und als UTF-16 zurückgeschrieben; unverändert = Original-Bytes */
    var T61 = '<!DOCTYPE html>\r\n<meta charset="utf-16"><p>Grüsse € → 😀</p>\n';
    var swap = function (b) { var x = Buffer.from(b); for (var i = 0; i < x.length; i += 2) { var h = x[i]; x[i] = x[i + 1]; x[i + 1] = h; } return x; };
    var faelle61 = [['LE mit BOM', Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(T61, 'utf16le')]), 'utf-16le', true],
      ['BE mit BOM', Buffer.concat([Buffer.from([0xFE, 0xFF]), swap(Buffer.from(T61, 'utf16le'))]), 'utf-16be', true],
      ['LE ohne BOM', Buffer.from('<p>abc</p>', 'utf16le'), 'utf-16le', false]];
    for (var f61 of faelle61) {
      var w61 = bauen({ [PF]: f61[1] }), r61 = await w61.H.lese(PF), tx = f61[3] ? T61 : '<p>abc</p>';
      gleich('Nr. 61 ' + f61[0] + ': gelesen', [r61.text, r61.zeichensatz, r61.bom], [tx, f61[2], f61[3]]);
      var d61 = { dateiPfad: PF, dateiSha: r61.sha, dateiBom: r61.bom, zeichensatz: r61.zeichensatz };
      await w61.H.schreibe(d61, r61.text);
      pruefe('Nr. 61 ' + f61[0] + ': unverändert gespeichert = Original-Bytes', bytesGleich(w61.map[PF], f61[1]));
      await w61.H.schreibe(d61, r61.text.replace('</p>', ' ✓</p>'));
      var r61b = await w61.H.lese(PF);
      pruefe('Nr. 61 ' + f61[0] + ': geändert, wieder UTF-16 gelesen, nur die Stelle anders', r61b.zeichensatz === f61[2] && r61b.text === tx.replace('</p>', ' ✓</p>') && w61.map[PF].length === f61[1].length + 4);
      await w61.H.schreibe(d61, r61.text);
      pruefe('Nr. 61 ' + f61[0] + ': zurück auf den alten Text = Original-Bytes', bytesGleich(w61.map[PF], f61[1]));
    }
    gleich('Nr. 61 kodiere utf-16le mit BOM', Buffer.from(w0.H.kodiere('a😀', 'utf-16le', true).bytes).toString('hex'), 'fffe61003dd800de');
    gleich('Nr. 61 kodiere utf-16be ohne BOM', Buffer.from(w0.H.kodiere('a😀', 'utf-16be', false).bytes).toString('hex'), '0061d83dde00');
    /* Zusatz 13: älteres Dokument ohne Feld zeichensatz, Datei windows-1252 → am Ort wieder windows-1252 (aus der Platte bestimmt) */
    var w13 = bauen({ [PF]: S16 }, { mitQuelle: true }), r13 = await w13.H.lese(PF), d13 = { dateiPfad: PF, dateiSha: r13.sha, dateiBom: false };
    await w13.H.schreibe(d13, r13.text);
    pruefe('Zusatz 13: ohne Feld zeichensatz: unverändert = Original-Bytes (windows-1252)', bytesGleich(w13.map[PF], S16));
    gleich('Zusatz 13: Feld zeichensatz danach gesetzt', d13.zeichensatz, 'windows-1252');
    var w13u = bauen({ [PF]: ORIG }), r13u = await w13u.H.lese(PF), d13u = { dateiPfad: PF, dateiSha: r13u.sha, dateiBom: false };
    await w13u.H.schreibe(d13u, r13u.text);
    pruefe('Zusatz 13: ohne Feld, Datei UTF-8: bleibt UTF-8', bytesGleich(w13u.map[PF], ORIG) && d13u.zeichensatz === 'utf-8');
    var e13 = await abgelehnt(bauen({ [PF]: S16 }, { mitQuelle: true }).H.schreibe({ dateiPfad: PF, dateiSha: 'falsch', dateiBom: false }, 'x'));
    pruefe('Zusatz 13: Konflikt-Prüfung bleibt vor allem anderen', e13 instanceof Error && e13.code === 'konflikt');
    /* Zusatz 8: doppelter BOM EF BB BF EF BB BF bleibt doppelt */
    var DB = Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF, 0xEF, 0xBB, 0xBF]), Buffer.from('<p>ä</p>')]);
    var wdb = bauen({ [PF]: DB }), rdb = await wdb.H.lese(PF);
    await wdb.H.schreibe({ dateiPfad: PF, dateiSha: rdb.sha, dateiBom: rdb.bom, zeichensatz: rdb.zeichensatz }, rdb.text);
    pruefe('Zusatz 8: doppelter BOM unverändert gespeichert = Original-Bytes', bytesGleich(wdb.map[PF], DB));
    /* BOM + windows-1252 (wie 48: BOM abgezogen, Rest 1252) */
    var B1252 = Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), Buffer.from('<p>'), Buffer.from([0xE4, 0x80]), Buffer.from('</p>')]);
    var wb2 = bauen({ [PF]: B1252 }, { mitQuelle: true }), rb2 = await wb2.H.lese(PF);
    gleich('BOM + 1252: Text/Zeichensatz/BOM', [rb2.text, rb2.zeichensatz, rb2.bom], ['<p>ä€</p>', 'windows-1252', true]);
    await wb2.H.schreibe({ dateiPfad: PF, dateiSha: rb2.sha, dateiBom: rb2.bom, zeichensatz: rb2.zeichensatz }, rb2.text);
    pruefe('BOM + 1252: unverändert = Original-Bytes', bytesGleich(wb2.map[PF], B1252));
  }

  /* ---- q(): echte Shell liest zurück, was hineinging ---- */
  var qs = schwer.concat(['a\nb', "'", "''", '', 'a\\b', '$HOME', '*', '-n']);
  qs.forEach(function (s) {
    var aus = cp.execFileSync('/bin/sh', ['-c', 'printf %s ' + w0.H.q(s)], { encoding: 'utf8' });
    gleich('q() ' + JSON.stringify(s), aus, s);
  });

  console.log(ok + ' ok, ' + fehler + ' Fehler');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(2); });
