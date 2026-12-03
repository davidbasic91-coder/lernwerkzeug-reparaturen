/* test-ho-import.js: LW.importHtml.dekodiere (48-import-html.js): Zeichensatzerkennung. Nur H.dekodiere, ohne DOM.
   Aufruf: node material-bau/werkzeug/test-ho-import.js */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = path.resolve(__dirname, '..', '..');
var fehler = 0, ok = 0;
function gleich(name, a, b) { if (a === b) ok++; else { fehler++; console.log('FEHLER: ' + name + '\n   ist:  ' + JSON.stringify(a) + '\n   soll: ' + JSON.stringify(b)); } }

var ctx = { console: console, TextDecoder: TextDecoder, TextEncoder: TextEncoder, Error: Error };
ctx.window = ctx; ctx.LW = { ui: { el: function () {} }, befehl: function () {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', '48-import-html.js'), 'utf8'), ctx, { filename: '48-import-html.js' });
var H = ctx.LW.importHtml;
function dek(buf) { var info = {}; var t = H.dekodiere(new Uint8Array(buf), info); return { t: t, bom: info.bom, z: info.zeichensatz }; }
var BOM = [0xEF, 0xBB, 0xBF];

var r = dek(Buffer.from('<p>Grüsse ä ö</p>', 'utf8'));
gleich('UTF-8 ohne BOM: Text', r.t, '<p>Grüsse ä ö</p>'); gleich('UTF-8 ohne BOM: Zeichensatz', r.z, 'utf-8'); gleich('UTF-8 ohne BOM: bom', r.bom, false);

r = dek(Buffer.concat([Buffer.from(BOM), Buffer.from('<p>ä</p>', 'utf8')]));
gleich('UTF-8 mit BOM: Text ohne BOM', r.t, '<p>ä</p>'); gleich('UTF-8 mit BOM: bom', r.bom, true); gleich('UTF-8 mit BOM: Zeichensatz', r.z, 'utf-8');

/* Befund 5: gültiges UTF-8 mit echtem U+FFFD */
r = dek(Buffer.from('<p>Ersatz � und ä</p>', 'utf8'));
gleich('gültiges UTF-8 mit U+FFFD: Text', r.t, '<p>Ersatz � und ä</p>'); gleich('gültiges UTF-8 mit U+FFFD: Zeichensatz', r.z, 'utf-8');
r = dek(Buffer.concat([Buffer.from(BOM), Buffer.from('<p>� ä</p>', 'utf8')]));
gleich('BOM + U+FFFD: Text', r.t, '<p>� ä</p>'); gleich('BOM + U+FFFD: Zeichensatz', r.z, 'utf-8'); gleich('BOM + U+FFFD: bom', r.bom, true);

/* echt ungültiges UTF-8 -> windows-1252 */
r = dek(Buffer.from([0x3C, 0x70, 0x3E, 0xE4, 0x20, 0x80, 0x3C, 0x2F, 0x70, 0x3E]));
gleich('windows-1252: Text', r.t, '<p>ä €</p>'); gleich('windows-1252: Zeichensatz', r.z, 'windows-1252');
r = dek(Buffer.concat([Buffer.from(BOM), Buffer.from([0x3C, 0x70, 0x3E, 0xE4, 0x3C, 0x2F, 0x70, 0x3E])]));
gleich('BOM + ungültig: kein «ï»¿» (Prüfliste Nr. 18)', r.t, '<p>ä</p>'); gleich('BOM + ungültig: Zeichensatz', r.z, 'windows-1252'); gleich('BOM + ungültig: bom', r.bom, true);

console.log((fehler ? 'ROT: ' : 'GRÜN: ') + fehler + ' Fehler, ' + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
