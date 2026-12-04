/* browser-fuellung-pdf.js: Browser-Test (Playwright) für die Füllungen des Farbeimers im PDF (Opus B, aenderungen/offene-punkte/AUFTRAG-OPUS-B.md).
   Je Art (Verlauf linear, Verlauf radial, Bild gestreckt, Bild gekachelt, zwei Strukturen) ein Dokument mit Textrahmen, Absatz und Tabellenzelle in dieser Füllung,
   dazu eine Vorlage mit Verlauf und eine Tabelle mit allen 16 Strukturen. Verglichen wird die Seite im Editor mit dem PDF (pdftoppm, gleiche Grösse):
   mittlere Abweichung der Farbe je Fläche (0–255) und, als Gegenprobe, die Abweichung der einfarbigen Annäherung (erste Farbe) – die Füllung muss näher sein.
   Text im PDF bleibt Text (pdftotext). Bilder «Editor | PDF» je Fall in den Zielordner.
   Aufruf (Testserver auf neu/, z. B. sh werkzeuge/testserver.sh 8902): node werkzeuge/q01/browser-fuellung-pdf.js [port] [zielordner]
   Braucht pdftoppm und pdftotext (poppler). Nicht in alle-tests.sh (braucht Browser und Testserver). Exit 1 bei Abweichung. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const PORT = process.argv[2] || '8902';
const AUS = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(), 'fuellung-pdf-'));
const GRENZE = 10;   // mittlere Abweichung je Kanal (0–255) der Blockmittel (48 x 48 Bildpunkte), über der eine Fläche als «anders» gilt (Text und Kantenglättung zählen mit)
fs.mkdirSync(AUS, { recursive: true });
const GRENZE_GLATT = 3;   // Verlauf und Bild: keine feinen Muster, darum streng (eine falsche Mischung halbdurchsichtiger Stopps gab 6–7)
let ok = 0, fehl = 0;
function pruefe(name, bed, info) { if (bed) ok++; else fehl++; console.log((bed ? '  ok   ' : '  FEHL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); }

const FAELLE = [
  { id: 'verlauf-linear', art: { art: 'verlauf', form: 'linear', winkel: 135, stopps: [{ pos: 0, farbe: '#F4C542', deckkraft: 1 }, { pos: 60, farbe: '#2E86AB', deckkraft: 0.6 }, { pos: 100, farbe: '#7B2D8E', deckkraft: 1 }] } },
  { id: 'verlauf-radial', art: { art: 'verlauf', form: 'radial', winkel: 0, stopps: [{ pos: 0, farbe: '#FFFFFF', deckkraft: 1 }, { pos: 100, farbe: '#C0392B', deckkraft: 1 }] } },
  { id: 'bild-gestreckt', art: { art: 'bild', medienId: '%PFEIL%', einpassen: 'strecken' } },
  { id: 'bild-gekachelt', art: { art: 'bild', medienId: '%KACHEL%', einpassen: 'kacheln' } },
  { id: 'struktur-diagCross', art: { art: 'struktur', muster: 'diagCross', farbe: '#1F4E79', hintergrund: '#FCE4D6' } },
  { id: 'struktur-horzStripe', art: { art: 'struktur', muster: 'horzStripe', farbe: '#375623', hintergrund: '#FFFFFF' } }
];

(async () => {
  const b = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const p = await (await b.newContext({ viewport: { width: 1300, height: 1500 }, deviceScaleFactor: 2 })).newPage(); const f = [];
  p.on('pageerror', e => f.push(String(e))); p.on('console', m => { if (m.type() === 'error') f.push(m.text()); });
  await p.goto('http://127.0.0.1:' + PORT + '/neu/index.html');
  await p.waitForFunction(() => window.LW && LW.projektPruefen && LW.pdf && LW.fuellung && LW.medien, null, { timeout: 90000 });
  await p.evaluate(() => { try { localStorage.setItem('lw-datei-recht-gefragt', '1'); } catch (e) {} });

  /* Ein Dokument: Haupttext mit Absätzen, gefülltem Absatz und Tabelle (Zelle 1/1 gefüllt), dazu ein freier Textrahmen mit Rand und Rundung */
  async function baue(fall, extra) {
    await p.evaluate(() => LW.neu('Füllung im PDF', 'dokument')); await p.waitForTimeout(600);
    return p.evaluate(async ({ fall, extra }) => {
      if (!window.__medien) {
        const mach = async (w, h, mal, name) => { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d')); const m = await LW.medien.ausDataUrl(c.toDataURL('image/png'), name); return (await LW.medien.speichere(m)).id; };
        window.__medien = {
          PFEIL: await mach(160, 80, g => { const v = g.createLinearGradient(0, 0, 160, 0); v.addColorStop(0, '#0B6E4F'); v.addColorStop(1, '#F2C14E'); g.fillStyle = v; g.fillRect(0, 0, 160, 80); g.fillStyle = '#B23A48'; g.beginPath(); g.moveTo(20, 20); g.lineTo(120, 20); g.lineTo(120, 5); g.lineTo(150, 40); g.lineTo(120, 75); g.lineTo(120, 60); g.lineTo(20, 60); g.closePath(); g.fill(); }, 'pfeil.png'),
          KACHEL: await mach(28, 28, g => { g.fillStyle = '#E8F1F2'; g.fillRect(0, 0, 28, 28); g.fillStyle = '#247BA0'; g.fillRect(0, 0, 14, 14); g.fillStyle = '#F25F5C'; g.beginPath(); g.arc(21, 21, 6, 0, 7); g.fill(); }, 'kachel.png')
        };
      }
      const art = JSON.parse(JSON.stringify(fall.art || null).replace('%PFEIL%', window.__medien.PFEIL).replace('%KACHEL%', window.__medien.KACHEL));
      const d = LW.zustand.doc, s = d.seiten[0];
      const absatz = (t, v) => LW.neuerBlock(v || 'standard', t);
      const zelle = t => ({ html: t });
      const ids = {};
      LW.aendern('Füllung', function () {
        const h = s.rahmen.filter(r => r.rolle === 'haupt')[0];
        const bl = [absatz('Füllungen im PDF: ' + fall.id, 'titel'), absatz('Ein gewöhnlicher Absatz ohne Füllung vor dem gefüllten.')];
        if (!extra) {
          const fa = absatz('Absatz mit Füllung: Dieser Text steht auf der Füllung und bleibt im PDF echter Text. Noch etwas mehr Text, damit der Absatz über drei Zeilen läuft und die Fläche gross genug ist.');
          fa.flaeche = null; fa.flaecheArt = art; ids.absatz = fa.id; bl.push(fa);
          bl.push(absatz('Danach wieder ein gewöhnlicher Absatz.'));
          const tb = { id: LW.neueId('b'), typ: 'tabelle', kopfzeilen: 0, spalten: [1, 1, 1], zeilen: [[zelle('A1'), zelle('B1'), zelle('C1')], [zelle('A2'), zelle('Zelle mit Füllung, zwei Zeilen Text darin'), zelle('C2')], [zelle('A3'), zelle('B3'), zelle('C3')]] };
          tb.zeilen[1][1].abw = { fuellungArt: art }; ids.tabelle = tb.id; bl.push(tb);
          bl.push(absatz('Schluss.'));
        } else if (extra === 'vorlage') {
          d.vorlagen.zitat = Object.assign({}, d.vorlagen.zitat || d.vorlagen.standard, { flaecheArt: art, flaeche: null, innen: 3 });
          const fa = absatz('Absatz der Vorlage «Zitat» mit Verlauf aus der Vorlage. Auch dieser Text bleibt echter Text im PDF und steht über der Füllung.', 'zitat');
          ids.absatz = fa.id; bl.push(fa); bl.push(absatz('Schluss.'));
        } else if (extra === 'strukturen') {
          const L = LW.fuellung.STRUKTUREN.map(x => x.id), z = [];
          for (let r = 0; r < 4; r++) { const zz = []; for (let c = 0; c < 4; c++) { const c0 = zelle(L[r * 4 + c] + '<br>Muster<br>im PDF<br>wie im Editor'); c0.abw = { fuellungArt: { art: 'struktur', muster: L[r * 4 + c], farbe: '#1F4E79', hintergrund: '#FFF2CC' } }; zz.push(c0); } z.push(zz); }
          const tb = { id: LW.neueId('b'), typ: 'tabelle', kopfzeilen: 0, spalten: [1, 1, 1, 1], zeilen: z }; ids.tabelle = tb.id; ids.alle = L; bl.push(tb); bl.push(absatz('Schluss.'));
        }
        h.bloecke = bl;
        if (!extra) {
          const r = LW.neuerRahmen(30, 200, 150, 45, [absatz('Textrahmen mit Füllung. Der Text bleibt Text.'), absatz('Zweite Zeile im Rahmen.')]);
          r.stil = Object.assign({}, r.stil || {}, { fuellungArt: art, kontur: { farbe: '#333333', breite: 1.5 } });
          s.rahmen.push(r); ids.rahmen = r.id;
        }
      });
      return ids;
    }, { fall, extra });
  }
  /* Kästen (relativ zur Seite, in px des Bildschirmbilds) der gefüllten Elemente */
  function kaesten(ids) {
    return p.evaluate((ids) => {
      const s = document.querySelector('#lw-seiten .lw-seite'), sr = s.getBoundingClientRect(), k = {};
      const lage = e => { const r = e.getBoundingClientRect(); return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }; };
      if (ids.rahmen) { const e = s.querySelector('.lw-rahmen[data-rahmen="' + ids.rahmen + '"]'); if (e) k.rahmen = lage(e); }
      if (ids.absatz) { const e = s.querySelector('[data-block="' + ids.absatz + '"]'); if (e) k.absatz = lage(e); }
      if (ids.tabelle) {
        const t = s.querySelector('table[data-block="' + ids.tabelle + '"]');
        if (t && ids.alle) ids.alle.forEach((m, i) => { k['zelle-' + m] = lage(t.rows[Math.floor(i / 4)].cells[i % 4]); });
        else if (t) k.zelle = lage(t.rows[1].cells[1]);
      }
      return { seite: { w: sr.width, h: sr.height }, k: k };
    }, ids);
  }
  async function editorBild(datei) {
    await p.evaluate(() => { if (document.activeElement) document.activeElement.blur(); if (LW.auswahl && LW.auswahl.leeren) LW.auswahl.leeren(); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(900);
    await (await p.$('#lw-seiten .lw-seite')).screenshot({ path: datei });
  }
  async function pdfBild(stamm, w, h) {
    const b64 = await p.evaluate(async () => { const b = await LW.pdf.erzeuge(LW.zustand.doc); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); });
    fs.writeFileSync(stamm + '.pdf', Buffer.from(b64, 'base64'));
    execFileSync('pdftoppm', ['-png', '-f', '1', '-l', '1', '-singlefile', '-scale-to-x', String(Math.round(w)), '-scale-to-y', String(Math.round(h)), stamm + '.pdf', stamm + '-pdf']);
    return { png: stamm + '-pdf.png', text: execFileSync('pdftotext', [stamm + '.pdf', '-']).toString() };
  }
  /* Vergleich im Browser (Canvas): mittlere Abweichung je Fläche; Bild «Editor | PDF» je Fläche */
  async function vergleiche(edPng, pdfPng, k, stamm, ersteFarbe) {
    const ed = fs.readFileSync(edPng).toString('base64'), pd = fs.readFileSync(pdfPng).toString('base64');
    const r = await p.evaluate(async ({ ed, pd, k, ersteFarbe }) => {
      const lade = u => new Promise(j => { const i = new Image(); i.onload = () => j(i); i.src = 'data:image/png;base64,' + u; });
      const A = await lade(ed), B = await lade(pd), aus = {};
      const pix = (im, x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); return c.getContext('2d').getImageData(0, 0, w, h).data; };
      for (const n of Object.keys(k)) {
        const q = k[n], sx = A.width / ersteFarbe.w, x = Math.round((q.x + 3) * sx), y = Math.round((q.y + 3) * sx), w = Math.max(2, Math.round((q.w - 6) * sx)), h = Math.max(2, Math.round((q.h - 6) * sx));
        const bx = Math.round(x * B.width / A.width), by = Math.round(y * B.height / A.height), a = pix(A, x, y, w, h), bb = pix(B, bx, by, w, h);
        /* Mittelwert je Block von 48 x 48 Bildpunkten (24 px am Bildschirm, Vielfaches aller Musterabstände 4/6/8 px): feine Muster dürfen um Bruchteile eines Punkts verschoben sein, Farbe und Dichte nicht */
        let s = 0, s1 = 0, nB = 0, ef = ersteFarbe.c && ersteFarbe.c[n] ? ersteFarbe.c[n] : null; const BL = 48;
        for (let by0 = 0; by0 + BL <= h; by0 += BL) for (let bx0 = 0; bx0 + BL <= w; bx0 += BL) {
          const ma = [0, 0, 0], mb = [0, 0, 0];
          for (let yy = by0; yy < by0 + BL; yy++) for (let xx = bx0; xx < bx0 + BL; xx++) { const i = (yy * w + xx) * 4; for (let j = 0; j < 3; j++) { ma[j] += a[i + j]; mb[j] += bb[i + j]; } }
          for (let j = 0; j < 3; j++) { s += Math.abs(ma[j] - mb[j]) / (BL * BL); if (ef) s1 += Math.abs(ma[j] / (BL * BL) - ef[j]); }
          nB++;
        }
        const pxN = Math.max(1, nB * 3); if (!nB) s = 9999;   // keine Fläche verglichen: als Abweichung zählen
        const c = document.createElement('canvas'); c.width = w * 2 + 12; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, c.width, h);
        g.drawImage(A, x, y, w, h, 0, 0, w, h); g.drawImage(B, bx, by, w, h, w + 12, 0, w, h);
        aus[n] = { abw: Math.round(s / pxN * 10) / 10, ersteFarbe: ef ? Math.round(s1 / pxN * 10) / 10 : null, bild: c.toDataURL('image/png').split(',')[1] };
      }
      return aus;
    }, { ed, pd, k, ersteFarbe });
    for (const n of Object.keys(r)) fs.writeFileSync(stamm + '-' + n + '.png', Buffer.from(r[n].bild, 'base64'));
    return r;
  }
  /* erste Farbe der Annäherung (wie bisher im PDF): Gegenprobe */
  function ersteFarbeVon(fall) {
    return p.evaluate(fall => {
      const a = JSON.parse(JSON.stringify(fall.art)); if (a.art === 'bild') return null;
      const h = LW.fuellung.ersteFarbe(LW.zustand.doc, null, a); const c = LW.fuellung.parseHex255(h); return c;
    }, fall);
  }

  for (const fall of FAELLE) {
    console.log(fall.id);
    const ids = await baue(fall); await p.waitForTimeout(1500);
    const stamm = path.join(AUS, fall.id), edPng = stamm + '-editor.png';
    await editorBild(edPng);
    const kk = await kaesten(ids);
    const pdf = await pdfBild(stamm, (await p.evaluate(() => document.querySelector('#lw-seiten .lw-seite').getBoundingClientRect().width)) * 2, (await p.evaluate(() => document.querySelector('#lw-seiten .lw-seite').getBoundingClientRect().height)) * 2);
    const ef = await ersteFarbeVon(fall), efc = {}; Object.keys(kk.k).forEach(n => { efc[n] = ef; });
    const v = await vergleiche(edPng, pdf.png, kk.k, stamm, { w: kk.seite.w, c: ef ? efc : null });
    for (const n of ['rahmen', 'absatz', 'zelle']) {
      const x = v[n];
      const gr = fall.art.art === 'struktur' ? GRENZE : GRENZE_GLATT;
      pruefe(fall.id + ' ' + n + ': PDF wie Editor (Abweichung ≤ ' + gr + (x && x.ersteFarbe != null ? ', näher als erste Farbe' : '') + ')',
        !!x && x.abw <= gr && (x.ersteFarbe == null || x.abw < x.ersteFarbe), x ? { abw: x.abw, ersteFarbe: x.ersteFarbe } : 'fehlt');
    }
    const t = pdf.text.replace(/\s+/g, ' ');
    pruefe(fall.id + ': Text bleibt Text (Absatz, Zelle, Rahmen)', /Absatz mit Füllung/.test(t) && /Zelle mit Füllung/.test(t) && /Textrahmen mit Füllung/.test(t));
  }
  /* Vorlage mit Verlauf */
  {
    const fall = FAELLE[0]; console.log('vorlage-verlauf');
    const ids = await baue(fall, 'vorlage'); await p.waitForTimeout(1500);
    const stamm = path.join(AUS, 'vorlage-verlauf'), edPng = stamm + '-editor.png'; await editorBild(edPng);
    const kk = await kaesten(ids), sw = kk.seite.w * 2, sh = kk.seite.h * 2, pdf = await pdfBild(stamm, sw, sh);
    const ef = await ersteFarbeVon(fall), v = await vergleiche(edPng, pdf.png, kk.k, stamm, { w: kk.seite.w, c: { absatz: ef } });
    pruefe('Vorlage «Zitat» mit Verlauf: PDF wie Editor', !!v.absatz && v.absatz.abw <= GRENZE_GLATT && v.absatz.abw < v.absatz.ersteFarbe, v.absatz && { abw: v.absatz.abw, ersteFarbe: v.absatz.ersteFarbe });
    pruefe('Vorlage: Text bleibt Text', /Vorlage «Zitat» mit Verlauf/.test(pdf.text.replace(/\s+/g, ' ')));
  }
  /* Alle 16 Strukturen in Tabellenzellen */
  {
    console.log('strukturen');
    const ids = await baue({ id: 'strukturen', art: null }, 'strukturen'); await p.waitForTimeout(1500);
    const stamm = path.join(AUS, 'strukturen'), edPng = stamm + '-editor.png'; await editorBild(edPng);
    const kk = await kaesten(ids), pdf = await pdfBild(stamm, kk.seite.w * 2, kk.seite.h * 2);
    const v = await vergleiche(edPng, pdf.png, kk.k, stamm, { w: kk.seite.w, c: null });
    ids.alle.forEach(m => { const x = v['zelle-' + m]; pruefe('Struktur ' + m + ' in Zelle: PDF wie Editor', !!x && x.abw <= GRENZE, x && x.abw); });
  }
  /* Robustheit: Bild-Füllung mit fehlendem Medium: PDF entsteht trotzdem (Kennung «__proto__» kippt schon den Editor, 08-medien/63f: an die Leitung gemeldet) */
  for (const mid of ['gibt-es-nicht']) {
    await baue({ id: 'fehlt', art: { art: 'bild', medienId: mid, einpassen: 'strecken' } }); await p.waitForTimeout(800);
    const r = await p.evaluate(async () => { try { const x = await LW.pdf.erzeuge(LW.zustand.doc); return x && x.length > 1000 ? 'ok' : 'leer'; } catch (e) { return 'FEHLER ' + e.message; } });
    pruefe('Bild-Füllung mit Medium «' + mid + '»: PDF entsteht trotzdem', r === 'ok', r);
  }
  const fehlerSoll = f.filter(x => !/Failed to load resource|ERR_FILE_NOT_FOUND|404/.test(x));
  f.length = 0; fehlerSoll.forEach(x => f.push(x));
  pruefe('Konsole ohne Fehler', f.length === 0, f.slice(0, 5));
  console.log((fehl ? 'ROT' : 'GRÜN') + ' ' + ok + ' ok, ' + fehl + ' Fehler | Bilder: ' + AUS);
  await b.close();
  process.exit(fehl ? 1 : 0);
})();
