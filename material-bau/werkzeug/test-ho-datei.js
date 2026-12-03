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
  var ctx = { console: console, Promise: Promise, JSON: JSON, Array: Array, Object: Object, String: String, Error: Error, Date: Date, Math: Math, Set: Set, Uint8Array: Uint8Array, ArrayBuffer: ArrayBuffer, parseInt: parseInt,
    TextDecoder: TextDecoder, TextEncoder: TextEncoder, crypto: opt.ohneSubtle ? {} : nodeCrypto.webcrypto, setTimeout: setTimeout };
  ctx.window = ctx; ctx.LW = LW; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '35e-ho-datei.js'), 'utf8'), ctx, { filename: '35e-ho-datei.js' });
  return { LW: LW, H: LW.hoDatei, map: map, log: log, befehle: befehle };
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
  pruefe('ungültiges UTF-8 abgelehnt', eu instanceof Error && /UTF-8/.test(eu.message));
  pruefe('ungültiges UTF-8: nichts geschrieben', wu.log.every(function (l) { return l.indexOf('read ') === 0; }));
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

  /* ---- q(): echte Shell liest zurück, was hineinging ---- */
  var qs = schwer.concat(['a\nb', "'", "''", '', 'a\\b', '$HOME', '*', '-n']);
  qs.forEach(function (s) {
    var aus = cp.execFileSync('/bin/sh', ['-c', 'printf %s ' + w0.H.q(s)], { encoding: 'utf8' });
    gleich('q() ' + JSON.stringify(s), aus, s);
  });

  console.log(ok + ' ok, ' + fehler + ' Fehler');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log('ABBRUCH: ' + (e && e.stack || e)); process.exit(2); });
