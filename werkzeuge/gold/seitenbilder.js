#!/usr/bin/env node
/* seitenbilder.js: NK-04 Seitenbild-Vergleich. Öffnet ein goldenes Dokument im Werkzeug, macht je Seite ein Bildschirmfoto (Zoom 100 %,
   deviceScaleFactor 1) und vergleicht zwei Stände pixelweise (Anzahl abweichender Pixel je Seite), ohne neue Pakete: der Vergleich läuft im Browser per Canvas.
   Aufruf (jeder Lauf mit flock auf die Playwright-Sperre, siehe LIESMICH.md):
     node werkzeuge/gold/seitenbilder.js aufnahme <dokument> <stand> [--url=...] [--seiten=1,5,40-42] [--breite=1400]
         <dokument>: Name ohne Endung (gold-alles) oder Pfad einer .lernwerk.json;  <stand>: frei gewählter Name, z. B. vor oder nach
         -> werkzeuge/gold/bilder/<name>/<stand>/sNNN.png  (NNN = Seitennummer, dreistellig) und bilder/<name>/<stand>/stand.json (Seitenzahl, Werkzeug-Version)
     node werkzeuge/gold/seitenbilder.js vergleiche <dokument> <standA> <standB> [--schwelle=0] [--url=...]
         -> Tabelle je Seite: abweichende Pixel; Bilder mit anderer Grösse zählen als ganz verschieden; Exit-Code 1, wenn eine Seite über der Schwelle liegt.
            Zusätzlich je abweichende Seite ein Unterschiedsbild sNNN.diff.png in bilder/<name>/<standA>-gegen-<standB>/
   Eine Abweichung zählt, wenn ein Farbkanal (R, G, B, A) um mehr als <schwelle> (Vorgabe 0 = jede Abweichung) differiert.
   Die Aufnahme ändert nichts am Dokument (kein Tippen, kein Speichern ausser dem Ablegen der Kopie im Testspeicher). */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const HIER = __dirname;
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--'));
const opt = (n, v) => { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : v; };
const URL = opt('url', 'http://127.0.0.1:8795/neu/index.html');

function dateiVon(d) { return fs.existsSync(d) ? d : path.join(HIER, 'dokumente', d.replace(/\.lernwerk\.json$/, '') + '.lernwerk.json'); }
function nameVon(d) { return path.basename(d).replace(/\.lernwerk\.json$/, ''); }
function seitenListe(spec, n) {
  if (!spec) return Array.from({ length: n }, (_, i) => i + 1);
  const out = []; spec.split(',').forEach(t => { const m = t.split('-').map(Number); for (let i = m[0]; i <= (m[1] || m[0]); i++) if (i >= 1 && i <= n) out.push(i); });
  return out;
}
const nnn = n => String(n).padStart(3, '0');

async function start() {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await browser.newPage({ viewport: { width: +opt('breite', 1400), height: 1300 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', e => fehler.push(String(e)));
  await page.goto(URL); await page.waitForFunction(() => window.LW && LW.ablage && LW.projektPruefen, null, { timeout: 30000 }); await page.waitForTimeout(1500);
  await page.addScriptTag({ path: path.join(HIER, 'hilfen-browser.js') });
  return { browser, page, fehler };
}

async function aufnahme(dok, stand) {
  const datei = dateiVon(dok), name = nameVon(datei), text = fs.readFileSync(datei, 'utf8');
  const ziel = path.join(HIER, 'bilder', name, stand); fs.mkdirSync(ziel, { recursive: true });
  Array.from(fs.readdirSync(ziel)).filter(f => /^s\d+\.png$/.test(f)).forEach(f => fs.unlinkSync(path.join(ziel, f)));
  const { browser, page, fehler } = await start();
  const info = await page.evaluate(async t => {
    const doc = await GOLDH.oeffne(t); LW.editor.setzeZoom(1); await GOLDH.ruhe();
    // Die Seiten aus dem Editor-Rahmen lösen: eigener Vollbild-Behälter ganz oben, damit keine Leiste, Spalte oder Zoomanzeige ins Foto ragt
    const beh = document.getElementById('lw-seiten');
    document.body.appendChild(beh);
    Object.assign(beh.style, { position: 'fixed', left: '0', top: '0', right: '0', bottom: '0', zIndex: '2147483000', overflow: 'auto', background: '#8a8a8a', margin: '0', padding: '0' });
    await GOLDH.ruhe();
    return { seiten: doc.seiten.map(s => s.id), modellV: LW.MODELL_V, zoom: LW.zustand.zoom, titel: doc.titel };
  }, text);
  // Blenden, die über der Seite liegen könnten (Kommentarspalte, Meldungen), stören das Foto nicht: es wird nur das Seitenelement aufgenommen.
  const nummern = seitenListe(opt('seiten', ''), info.seiten.length);
  let n = 0;
  for (const nr of nummern) {
    const id = info.seiten[nr - 1];
    await page.evaluate(i => { LW.editor.zeige(i); }, id); await page.waitForTimeout(120);
    const el = page.locator('#lw-seiten .lw-seite[data-seite="' + id + '"]');
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(60);
    await el.screenshot({ path: path.join(ziel, 's' + nnn(nr) + '.png'), animations: 'disabled', caret: 'hide' }); n++;
  }
  fs.writeFileSync(path.join(ziel, 'stand.json'), JSON.stringify({ dokument: name + '.lernwerk.json', stand, seitenImDokument: info.seiten.length, aufgenommen: nummern, modellV: info.modellV, zoom: info.zoom, deviceScaleFactor: 1 }, null, 1) + '\n');
  await browser.close();
  console.log('Aufnahme ' + name + '/' + stand + ': ' + n + ' von ' + info.seiten.length + ' Seiten nach ' + path.relative(process.cwd(), ziel) + (fehler.length ? '   Seitenfehler: ' + fehler.length : ''));
}

/* Vergleich im Browser (Canvas): getImageData beider Bilder, Pixel zählen, Unterschiedsbild als PNG zurück */
async function vergleiche(dok, a, b) {
  const name = nameVon(dateiVon(dok)), da = path.join(HIER, 'bilder', name, a), db = path.join(HIER, 'bilder', name, b);
  for (const d of [da, db]) if (!fs.existsSync(d)) throw new Error('Kein Stand ' + path.relative(HIER, d) + ' (zuerst aufnehmen)');
  const nummer = d => fs.readdirSync(d).filter(f => /^s\d+\.png$/.test(f)).map(f => +f.slice(1, 4)).sort((x, y) => x - y);
  const la = nummer(da), lb = nummer(db), alle = Array.from(new Set(la.concat(lb))).sort((x, y) => x - y);
  const schwelle = +opt('schwelle', 0), ziel = path.join(HIER, 'bilder', name, a + '-gegen-' + b); fs.mkdirSync(ziel, { recursive: true });
  Array.from(fs.readdirSync(ziel)).forEach(f => fs.unlinkSync(path.join(ziel, f)));
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }), page = await browser.newPage();
  await page.setContent('<canvas id="a"></canvas><canvas id="b"></canvas><canvas id="d"></canvas>');
  const zeilen = []; let ueber = 0;
  for (const nr of alle) {
    const fa = path.join(da, 's' + nnn(nr) + '.png'), fb = path.join(db, 's' + nnn(nr) + '.png');
    if (!fs.existsSync(fa) || !fs.existsSync(fb)) { zeilen.push({ seite: nr, abweichend: null, von: null, hinweis: 'nur in ' + (fs.existsSync(fa) ? a : b) }); ueber++; continue; }
    const r = await page.evaluate(async ([ba, bb, s]) => {
      const lade = b64 => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => nein(new Error('Bild nicht lesbar')); i.src = 'data:image/png;base64,' + b64; });
      const A = await lade(ba), B = await lade(bb);
      if (A.width !== B.width || A.height !== B.height) return { abweichend: Math.max(A.width * A.height, B.width * B.height), von: A.width * A.height, hinweis: 'Grösse ' + A.width + 'x' + A.height + ' gegen ' + B.width + 'x' + B.height, diff: null };
      const w = A.width, h = A.height, c = (id) => { const k = document.getElementById(id); k.width = w; k.height = h; return k.getContext('2d', { willReadFrequently: true }); };
      const ca = c('a'), cb = c('b'), cd = c('d'); ca.drawImage(A, 0, 0); cb.drawImage(B, 0, 0);
      const pa = ca.getImageData(0, 0, w, h).data, pb = cb.getImageData(0, 0, w, h).data, out = cd.createImageData(w, h); let n = 0;
      for (let i = 0; i < pa.length; i += 4) {
        const d = Math.max(Math.abs(pa[i] - pb[i]), Math.abs(pa[i + 1] - pb[i + 1]), Math.abs(pa[i + 2] - pb[i + 2]), Math.abs(pa[i + 3] - pb[i + 3]));
        if (d > s) { n++; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 0; out.data[i + 3] = 255; } else { out.data[i] = pa[i]; out.data[i + 1] = pa[i + 1]; out.data[i + 2] = pa[i + 2]; out.data[i + 3] = 70; }
      }
      cd.putImageData(out, 0, 0);
      return { abweichend: n, von: w * h, hinweis: '', diff: n ? document.getElementById('d').toDataURL('image/png').split(',')[1] : null };
    }, [fs.readFileSync(fa).toString('base64'), fs.readFileSync(fb).toString('base64'), schwelle]);
    if (r.abweichend > 0) ueber++;
    if (r.diff) fs.writeFileSync(path.join(ziel, 's' + nnn(nr) + '.diff.png'), Buffer.from(r.diff, 'base64'));
    zeilen.push({ seite: nr, abweichend: r.abweichend, von: r.von, hinweis: r.hinweis });
  }
  await browser.close();
  console.log('Vergleich ' + name + ': ' + a + ' gegen ' + b + '  (Schwelle ' + schwelle + ')');
  console.log('Seite  abweichende Pixel  von');
  zeilen.forEach(z => console.log(String(z.seite).padStart(5) + '  ' + String(z.abweichend == null ? '-' : z.abweichend).padStart(16) + '  ' + (z.von == null ? '' : z.von) + (z.hinweis ? '   ' + z.hinweis : '')));
  const sum = zeilen.reduce((s, z) => s + (z.abweichend || 0), 0);
  console.log(ueber ? ueber + ' von ' + zeilen.length + ' Seiten weichen ab (zusammen ' + sum + ' Pixel). Unterschiedsbilder: ' + path.relative(process.cwd(), ziel) : 'Alle ' + zeilen.length + ' Seiten sind pixelgleich.');
  fs.writeFileSync(path.join(ziel, 'ergebnis.json'), JSON.stringify({ dokument: name, a, b, schwelle, seiten: zeilen, abweichendeSeiten: ueber, pixelSumme: sum }, null, 1) + '\n');
  return ueber ? 1 : 0;
}

(async () => {
  const [cmd, dok, x, y] = pos;
  try {
    if (cmd === 'aufnahme' && dok && x) await aufnahme(dok, x);
    else if (cmd === 'vergleiche' && dok && x && y) process.exitCode = await vergleiche(dok, x, y);
    else console.log('Aufruf: node seitenbilder.js aufnahme <dokument> <stand>   |   node seitenbilder.js vergleiche <dokument> <standA> <standB> [--schwelle=0]');
  } catch (e) { console.error('FEHLER: ' + (e && e.message || e)); process.exitCode = 2; }
})();
