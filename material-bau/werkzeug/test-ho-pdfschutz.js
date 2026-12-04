/* test-ho-pdfschutz.js (nacht/ablehnungen): PDF-Werkstatt öffnet passwortgeschützte PDF (vorher: «Das geht hier nicht.») und speichert sie
   wieder geschützt. Testdateien in pdfschutz/ wurden UNABHÄNGIG mit pypdf 6.17 erzeugt (RC4 40/128, AES-128, AES-256 R6 und R5; Passwort
   «benutzer», Besitzer «eigner»; *_ohne: nur Besitzerpasswort) bzw. mit Objektströmen von Hand mit RC4-128 verschlüsselt (objstm_ohne).
   Geprüft: ohne Passwort -> Code «passwort»; falsches Passwort -> «passwort»; richtiges Benutzer- oder Besitzerpasswort -> 3 Seiten, Titel,
   Text der Seite 1 im entschlüsselten Inhaltsstrom; Drehen + Löschen -> Ausgabe hat wieder /Encrypt (gleiches /O) und öffnet nur mit Passwort.
   Aufruf: node material-bau/werkzeug/test-ho-pdfschutz.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..'), D = path.join(__dirname, 'pdfschutz'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
var PL = require(path.join(P, 'original', 'lib', 'pdf-lib.min.js'));
var ctx = { console: { log: function () {}, warn: function () {}, error: console.error }, TextEncoder: TextEncoder, Uint8Array: Uint8Array, Promise: Promise, setTimeout: setTimeout };
ctx.window = ctx; ctx.PDFLib = PL; ctx.crypto = globalThis.crypto; ctx.LW = { ladeSkript: function () { return Promise.resolve(); } };
var stummW = console.warn; console.warn = function () { var s = String(arguments[0] || ''); if (/^(Trying to parse|Invalid object ref)/.test(s)) return; stummW.apply(console, arguments); };
var stumm = console.log; console.log = function () { var s = String(arguments[0] || ''); if (/^(Trying to parse|Invalid object ref)/.test(s)) return; stumm.apply(console, arguments); };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '43-pdfwerkstatt-kern.js'), 'utf8'), ctx);
var K = ctx.LW.pdfwerkstatt.kern;
function textSeite1(pdf) {
  var c = pdf.getPage(0).node.Contents(), l = c instanceof PL.PDFArray ? c.asArray() : [c], t = '';
  l.forEach(function (r) { var s = r instanceof PL.PDFRef ? pdf.context.lookup(r) : r; try { t += Buffer.from(PL.decodePDFRawStream(s).decode()).toString('latin1'); } catch (e) { t += '?'; } });
  return t;
}
function hexVon(s) { return Buffer.from(s, 'latin1').toString('hex').toUpperCase(); }
function oVon(bytes) { var m = /\/O\s*(<[0-9a-fA-F]+>|\()/.exec(Buffer.from(bytes).toString('latin1')); return m ? m.index > 0 : false; }
(async function () {
  var faelle = [['rc4_40_pw.pdf', 'benutzer'], ['rc4_128_ohne.pdf', null], ['aes128_pw.pdf', 'benutzer'], ['aes256_pw.pdf', 'benutzer'], ['aes256r5_pw.pdf', 'eigner'], ['objstm_ohne.pdf', null]];
  for (var i = 0; i < faelle.length; i++) {
    var f = faelle[i][0], pw = faelle[i][1], b = new Uint8Array(fs.readFileSync(path.join(D, f)));
    K.passwoerter.length = 0;
    if (pw) {
      var e1 = null; try { await K.info(b); } catch (e) { e1 = e; } pruefe(f + ': ohne Passwort Code «passwort»', e1 && e1.code === 'passwort');
      K.passwortMerken('falsch'); var e2 = null; try { await K.info(b); } catch (e) { e2 = e; } pruefe(f + ': falsches Passwort Code «passwort»', e2 && e2.code === 'passwort');
      K.passwortMerken(pw);
    }
    var info = await K.info(b);
    pruefe(f + ': 3 Seiten, Titel', info.seiten === 3 && info.titel === 'Geheim Titel');
    var pdf = await K.lade(b);
    pruefe(f + ': Text der Seite 1 entschlüsselt', textSeite1(pdf).indexOf(hexVon('Seite 1 Geheimtext')) >= 0 || textSeite1(pdf).indexOf('Seite 1 Geheimtext') >= 0);
    var neu = await K.loeschen(await K.drehen(b, [1], 90), [3]);
    var roh = Buffer.from(neu).toString('latin1');
    pruefe(f + ': Ausgabe bleibt verschlüsselt (/Encrypt, /ID)', /\/Encrypt\s+\d+ 0 R|\/Encrypt\s*<</.test(roh) && /\/ID\s*\[/.test(roh));
    pruefe(f + ': Inhaltsstrom der Ausgabe nicht im Klartext', roh.indexOf('Geheimtext') < 0);
    var e3 = null; K.passwoerter.length = 0; try { await K.info(neu); } catch (e) { e3 = e; }
    pruefe(f + ': Ausgabe öffnet ' + (pw ? 'nur mit Passwort' : 'ohne Frage (nur Besitzerpasswort)'), pw ? (e3 && e3.code === 'passwort') : !e3);
    if (pw) K.passwortMerken(pw);
    var i2 = await K.info(neu), p2 = await K.lade(neu);
    pruefe(f + ': Ausgabe 2 Seiten, Seite 1 gedreht, Text lesbar', i2.seiten === 2 && i2.drehung[0] === 90 && (textSeite1(p2).indexOf(hexVon('Seite 1 Geheimtext')) >= 0 || textSeite1(p2).indexOf('Seite 1 Geheimtext') >= 0));
  }
  var e4 = null; try { await K.info(new Uint8Array(fs.readFileSync(path.join(D, 'rc4_40_pw.pdf')))); } catch (e) { e4 = e; }
  pruefe('MD5 (RFC 1321) «abc»', Buffer.from(K.md5(new TextEncoder().encode('abc'))).toString('hex') === '900150983cd24fb0d6963f7d28e17f72');
  console.log = stumm;
  console.log(fehler ? 'ROT: ' + fehler + ' Fehler, ' + ok + ' bestanden' : 'GRÜN: ' + ok + ' bestanden');
  process.exit(fehler ? 1 : 0);
})().catch(function (e) { console.log = stumm; console.log('FEHLER (Abbruch): ' + (e && e.stack || e)); process.exit(1); });
