#!/usr/bin/env node
/* erzeuge.js: legt die goldenen Testdokumente im Werkzeug an und schreibt sie als .lernwerk.json nach werkzeuge/gold/dokumente/.
   Aufruf (Werkzeug muss gebaut sein und über einen Testserver laufen):
     flock <playwright.lock> node werkzeuge/gold/erzeuge.js [--url=http://127.0.0.1:8795/neu/index.html] [--nur=60|alles|praesentation|lernpfad]
   Jedes Dokument bekommt einen frischen Browser-Kontext (eigener Speicher). Die Dateien entstehen über den Befehl «projekt.speichern»
   (34-fassungen.js), nicht über eine Nachbildung des Formats. Ids und Zeit sind fest (bauer-browser.js: G.fest), die Dateien sind
   bei jedem Lauf gleich, sofern sich das Werkzeug nicht ändert. Danach: node werkzeug/gold/kennzahlen.js (Kennzahlen und SHA256SUMS). */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { chromium } = require('playwright');

const HIER = __dirname, AUS = path.join(HIER, 'dokumente');
const arg = (n, v) => { const a = process.argv.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : v; };
const URL = arg('url', 'http://127.0.0.1:8795/neu/index.html'), NUR = arg('nur', '');

/* Kleines PNG (240 x 160, Farbverlauf), ohne Fremdpaket gebaut: immer dieselben Bytes */
function png() {
  const B = 240, H = 160, roh = Buffer.alloc((B * 3 + 1) * H);
  for (let y = 0; y < H; y++) { roh[y * (B * 3 + 1)] = 0; for (let x = 0; x < B; x++) { const o = y * (B * 3 + 1) + 1 + x * 3; roh[o] = Math.round(x * 255 / (B - 1)); roh[o + 1] = Math.round(y * 255 / (H - 1)); roh[o + 2] = 160; } }
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(B, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(roh, { level: 9 })), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}

const DOKUMENTE = [
  { kurz: '60', fn: 'baue60', datei: 'gold-60-seiten' },
  { kurz: 'alles', fn: 'baueAlles', datei: 'gold-alles' },
  { kurz: 'praesentation', fn: 'bauePraesentation', datei: 'gold-praesentation' },
  { kurz: 'lernpfad', fn: 'baueLernpfad', datei: 'gold-lernpfad-probe' }
];

(async () => {
  fs.mkdirSync(AUS, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  let fehler = 0;
  for (const d of DOKUMENTE) {
    if (NUR && NUR !== d.kurz) continue;
    const t0 = Date.now();
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true });
    const p = await ctx.newPage(), meldungen = [];
    p.on('pageerror', e => meldungen.push('pageerror: ' + e)); p.on('console', m => { if (m.type() === 'error') meldungen.push('console: ' + m.text()); });
    try {
      await p.goto(URL); await p.waitForFunction(() => window.LW && LW.ablage && LW.seitenvorlagen && LW.kommentare, null, { timeout: 30000 });
      await p.waitForTimeout(1500);
      await p.addScriptTag({ path: path.join(HIER, 'bauer-browser.js') });
      await p.evaluate(b64 => { GOLD.PNG = b64; GOLD.fest(); }, png());
      const r = await p.evaluate(fn => GOLD[fn](), d.fn);
      const zuVoll = await p.evaluate(() => GOLD.messeZuVoll());
      await p.evaluate(() => GOLD.speichern());
      const f = await p.evaluate(() => GOLD.projektText());
      JSON.parse(f.text);
      fs.writeFileSync(path.join(AUS, d.datei + '.lernwerk.json'), f.text);
      const befund = Object.assign({ dokument: d.datei + '.lernwerk.json', gemessenImBrowser: { seitenZuVoll: zuVoll, konsolenfehler: meldungen } }, r.befund);
      fs.writeFileSync(path.join(AUS, d.datei + '.befund.json'), JSON.stringify(befund, null, 1) + '\n');
      console.log('OK  ' + d.datei + '  ' + (f.text.length / 1024).toFixed(0) + ' KiB  zu voll: [' + zuVoll + ']  ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s' + (meldungen.length ? '  Meldungen: ' + meldungen.length : ''));
    } catch (e) {
      fehler++; console.log('FEHLER ' + d.datei + ': ' + (e && e.message || e)); meldungen.slice(0, 5).forEach(m => console.log('   ' + m));
    }
    await ctx.close();
  }
  await browser.close();
  process.exit(fehler ? 1 : 0);
})();
