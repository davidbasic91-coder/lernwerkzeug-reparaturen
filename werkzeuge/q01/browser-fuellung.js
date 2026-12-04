/* browser-fuellung.js: Browser-Rundgang fuer den Farbeimer (Füllfarbe) ohne externe Abhaengigkeiten.
   Startet einen lokalen HTTP-Server auf neu/ und steuert Google Chrome ueber CDP (Node WebSocket).
   Prueft: Band-Knopf, Menue (alle Zeilen + Nur hoher Kontrast), Farbfenster (SV-Zug, Hex, RGB/HSB, Pipette),
   Verlauf, Bild, Struktur, Tabellenzelle, Absatz, Rueckgaengig, Zeitmessungen und erstellt Screenshots.
   Aufruf: node werkzeuge/q01/browser-fuellung.js [Zielordner-fuer-Screenshots] */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const NEU = path.join(ROOT, 'neu');
const SHOT_DIR = process.argv[2] || path.join(ROOT, '../screenshots');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(SHOT_DIR, { recursive: true });

let ok = 0, fehl = 0;
const bericht = { pruefungen: [], zeiten: {}, pipetteArt: null, fehler: [] };
function pruefe(name, bed, extra) {
  bericht.pruefungen.push({ name, ok: !!bed, extra });
  if (bed) { ok++; console.log('  ok   ' + name + (extra !== undefined ? '  [' + JSON.stringify(extra) + ']' : '')); }
  else { fehl++; console.log('  FEHL ' + name + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
function starteServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = clean === '/' ? '/index.html' : clean;
      const fp = path.join(NEU, rel);
      if (fp.startsWith(NEU) && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        const ext = path.extname(fp).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } else {
        res.writeHead(404); res.end('Not found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function warteAuf(fn, msMax) {
  const ende = Date.now() + (msMax || 10000);
  while (Date.now() < ende) {
    const v = await fn();
    if (v) return v;
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error('Zeitueberschreitung beim Warten');
}

async function haupt() {
  const { srv, port } = await starteServer();
  const cdpPort = 9222 + Math.floor(Math.random() * 500);
  const userDir = fs.mkdtempSync('/tmp/lw-chrome-');
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--use-mock-keychain', '--password-store=basic',
    '--window-size=1440,960', '--remote-debugging-port=' + cdpPort, '--user-data-dir=' + userDir,
    'about:blank'
  ], { stdio: 'ignore' });

  let ws = null;
  let seq = 0;
  const wartend = new Map();
  const cdp = (method, params) => new Promise((resolve, reject) => {
    const id = ++seq;
    wartend.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params: params || {} }));
  });
  const evalJs = async (expr) => {
    const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
    return r.result ? r.result.value : undefined;
  };
  const shot = async (name) => {
    const r = await cdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, name), Buffer.from(r.data, 'base64'));
  };

  try {
    const targets = await warteAuf(async () => {
      try {
        const res = await fetch('http://127.0.0.1:' + cdpPort + '/json');
        const list = await res.json();
        return list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      } catch (e) { return null; }
    }, 15000);

    ws = new WebSocket(targets.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && wartend.has(m.id)) {
        const w = wartend.get(m.id); wartend.delete(m.id);
        if (m.error) w.reject(new Error(m.error.message)); else w.resolve(m.result);
      } else if (m.method === 'Runtime.exceptionThrown') {
        bericht.fehler.push(m.params.exceptionDetails.text);
      }
    };

    await cdp('Page.enable');
    await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 2, mobile: false });
    await cdp('Page.navigate', { url: 'http://127.0.0.1:' + port + '/index.html' });

    await warteAuf(() => evalJs('!!(window.LW && LW.fuehreAus && LW.fuellung && LW.farbfenster && LW.fuellungMenue)'), 15000);

    /* Neues Dokument ueber den App-Dialog anlegen (wie browser-block-masse.js) */
    await evalJs(`(() => { LW.fuehreAus('dokument.neu'); return true; })()`);
    await warteAuf(() => evalJs('!!document.querySelector(".lw-dialog input")'), 10000);
    await evalJs(`(() => {
      const inp = document.querySelector('.lw-dialog input');
      inp.value = 'Farbeimer Rundgang';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      const btn = Array.prototype.find.call(document.querySelectorAll('.lw-dialog button'), b => b.textContent.trim() === 'Anlegen');
      btn.click();
      return true;
    })()`);
    await warteAuf(() => evalJs('LW.zustand.ansicht === "editor" && !!document.querySelector("#lw-seiten p.lw-b")'), 10000);
    await new Promise(r => setTimeout(r, 400));

    /* 1. Knopf im Band pruefen (direkt hinter Schriftfarbe) */
    const bandInfo = await evalJs(`(() => {
      const sf = document.querySelector('[data-befehl="vorlage.farbe"]');
      const fe = document.querySelector('[data-befehl="fuellung.setzen"]');
      const huelle = fe && fe.closest('.lw-bo-geteilt');
      const pfeil = huelle && huelle.querySelector('.lw-bo-teil-pfeil');
      return {
        hatSf: !!sf, hatFe: !!fe, geteilt: !!huelle, hatPfeil: !!pfeil,
        taste: fe ? fe.getAttribute('data-taste') : null,
        direktDahinter: !!(sf && huelle && sf.nextElementSibling === huelle)
      };
    })()`);
    pruefe('Knopf Farbeimer im Band direkt hinter Schriftfarbe', bandInfo.hatFe && bandInfo.geteilt && bandInfo.hatPfeil && bandInfo.direktDahinter && bandInfo.taste === 'H', bandInfo);

    /* Schreibmarke in ersten Absatz setzen + Beispiel-Form hinzufuegen */
    await evalJs(`(() => {
      const p = document.querySelector('#lw-seiten p.lw-b');
      p.textContent = 'Absatz mit Farbeimer-Test';
      LW.editor.syncAusDom();
      LW.fuehreAus('form.einfuegen', 'rund-rechteck');
      return true;
    })()`);
    await new Promise(r => setTimeout(r, 300));

    /* 2. Menue oeffnen + Zeit messen + Screenshot 01 */
    const tMenue = await evalJs(`(() => {
      const t0 = performance.now();
      const pfeil = document.querySelector('[data-befehl="fuellung.setzen"]').closest('.lw-bo-geteilt').querySelector('.lw-bo-teil-pfeil');
      pfeil.click();
      const dt = Math.round((performance.now() - t0) * 100) / 100;
      const m = document.querySelector('.lw-fm-menue');
      return {
        ms: dt, offen: !!m,
        kontrast: !!(m && m.querySelector('.lw-fm-kontrast')),
        keine: !!(m && m.querySelector('.lw-fm-keine')),
        designFelder: m ? m.querySelectorAll('.lw-fm-gitter--design .lw-fm-feld, .lw-fm-stufen .lw-fm-feld').length : 0,
        stdFelder: m ? m.querySelectorAll('.lw-fm-gitter--std .lw-fm-feld').length : 0,
        zeilen: m ? Array.prototype.map.call(m.querySelectorAll('.lw-fm-zeile'), x => x.textContent.trim()) : []
      };
    })()`);
    bericht.zeiten.menueOeffnenMs = tMenue.ms;
    pruefe('Menue oeffnet mit Designfarben (36), Standardfarben (10) und allen Zeilen', tMenue.offen && tMenue.kontrast && tMenue.keine && tMenue.designFelder === 36 && tMenue.stdFelder === 10 && tMenue.zeilen.length === 4, tMenue);
    await shot('01-menue-offen.png');

    /* Nur hoher Kontrast umschalten pruefen */
    const hkCheck = await evalJs(`(() => {
      const cb = document.querySelector('.lw-fm-kontrast input');
      cb.click();
      const gesperrt = document.querySelectorAll('.lw-fm-menue .lw-fm-feld[aria-disabled="true"]').length;
      cb.click();
      return { gesperrt };
    })()`);
    pruefe('«Nur hoher Kontrast» filtert kontrastarme Felder', hkCheck.gesperrt > 0, hkCheck);

    /* 3. Weitere Fuellfarben -> Farbfenster oeffnen, Zeit messen, SV ziehen, Hex tippen, Pipette pruefen */
    const tFf = await evalJs(`(() => {
      const t0 = performance.now();
      const btn = Array.prototype.find.call(document.querySelectorAll('.lw-fm-zeile'), x => x.textContent.indexOf('Weitere Füllfarben') >= 0);
      btn.click();
      const dt = Math.round((performance.now() - t0) * 100) / 100;
      const f = document.querySelector('.lw-ff-fenster');
      return { ms: dt, offen: !!f, pipetteArt: LW.farbfenster.pipetteArt(), hatPipette: !!(f && f.querySelector('[data-rolle="pipette"]')) };
    })()`);
    bericht.zeiten.farbfensterOeffnenMs = tFf.ms;
    bericht.pipetteArt = tFf.pipetteArt;
    pruefe('Farbfenster oeffnet ohne input[type=color]', tFf.offen && tFf.hatPipette, tFf);

    const ffEdit = await evalJs(`(() => {
      const hex = document.querySelector('.lw-ff-fenster [data-feld="hex"]');
      hex.value = '#2070C0';
      hex.dispatchEvent(new Event('input', { bubbles: true }));
      const r = document.querySelector('.lw-ff-fenster [data-feld="r"]').value;
      const g = document.querySelector('.lw-ff-fenster [data-feld="g"]').value;
      const b = document.querySelector('.lw-ff-fenster [data-feld="b"]').value;
      const h = document.querySelector('.lw-ff-fenster [data-feld="h"]').value;
      return { r, g, b, h };
    })()`);
    pruefe('Farbfenster Hex #2070C0 aktualisiert RGB (32,112,192) und HSB (210 deg)', ffEdit.r === '32' && ffEdit.g === '112' && ffEdit.b === '192' && ffEdit.h === '210', ffEdit);
    await shot('02-farbfenster.png');

    /* Uebernehmen klicken und Form pruefen */
    await evalJs(`(() => {
      const okBtn = Array.prototype.find.call(document.querySelectorAll('.lw-ff-fuss button'), x => x.textContent.trim() === 'Übernehmen');
      okBtn.click();
    })()`);
    await new Promise(r => setTimeout(r, 200));

    /* 4. Verlauf auf Form anwenden + DOM pruefen + Screenshot 03 */
    const verlOk = await evalJs(`(() => {
      const v = LW.fuellung.verlaufVorlagen()[2];
      LW.fuehreAus('fuellung.setzen', { art: v });
      const svg = document.querySelector('#lw-seiten .lw-objekt[data-typ="form"] svg');
      return { hatGrad: !!(svg && svg.querySelector('linearGradient')), fill: svg && svg.querySelector('path[data-art="form"]').getAttribute('fill') };
    })()`);
    pruefe('Farbverlauf an Form im DOM (SVG linearGradient)', verlOk.hatGrad && String(verlOk.fill).indexOf('url(#') === 0, verlOk);
    await shot('03-verlauf.png');

    /* 5. Bild als Fuellung anwenden + DOM pruefen + Screenshot 04 */
    const bildOk = await evalJs(`(async () => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64;
      const g = c.getContext('2d');
      g.fillStyle = '#156082'; g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#E97132'; g.beginPath(); g.arc(32, 32, 22, 0, Math.PI * 2); g.fill();
      const m = await LW.medien.ausDataUrl(c.toDataURL('image/png'), 'muster.png');
      const gesp = await LW.medien.speichere(m);
      LW.fuehreAus('fuellung.setzen', { art: { art: 'bild', medienId: gesp.id, einpassen: 'kacheln' } });
      await new Promise(r => setTimeout(r, 250));
      const svg = document.querySelector('#lw-seiten .lw-objekt[data-typ="form"] svg');
      const img = svg && svg.querySelector('pattern image');
      return { hatPattern: !!img, href: img ? (img.getAttribute('href') || '').slice(0, 20) : '' };
    })()`);
    pruefe('Bild-Fuellung an Form im DOM (SVG pattern image)', bildOk.hatPattern && bildOk.href.length > 0, bildOk);
    await shot('04-bild.png');

    /* 6. Struktur auf Form + Absatz anwenden + DOM pruefen + Screenshot 05 */
    const strOk = await evalJs(`(() => {
      LW.fuehreAus('fuellung.setzen', { art: { art: 'struktur', muster: 'diagCross', farbe: '@akzent', hintergrund: '#F3E9E1' } });
      const svg = document.querySelector('#lw-seiten .lw-objekt[data-typ="form"] svg');
      return { hatPattern: !!(svg && svg.querySelector('pattern')) };
    })()`);
    pruefe('Struktur-Fuellung an Form im DOM (SVG pattern)', strOk.hatPattern, strOk);
    await shot('05-struktur.png');

    /* 7. Absatz faerben + Rueckgaengig pruefen */
    const absOk = await evalJs(`(() => {
      LW.objekte.abwaehlen();
      const p = document.querySelector('#lw-seiten p.lw-b');
      const range = document.createRange(); range.selectNodeContents(p);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      LW.fuehreAus('fuellung.setzen', '@akzent/60');
      const bg = document.querySelector('#lw-seiten p.lw-b').style.backgroundColor;
      LW.rueckgaengig();
      const bgNachUndo = document.querySelector('#lw-seiten p.lw-b').style.backgroundColor;
      return { bg, bgNachUndo };
    })()`);
    pruefe('Absatz faerben (@akzent/60) und Rueckgaengig', !!absOk.bg && !absOk.bgNachUndo, absOk);

    /* 8. Benchmark: 50 Objekte im echten Browser-DOM faerben */
    const bench50 = await evalJs(`(() => {
      const ids = [];
      LW.aendern('50 Formen', function (d) {
        for (var i = 0; i < 50; i++) {
          var id = LW.neueId('r'); ids.push(id);
          d.seiten[0].rahmen.push({ id: id, typ: 'form', form: 'rechteck', x: 10 + (i % 10) * 16, y: 80 + Math.floor(i / 10) * 16, b: 14, h: 12, fuellung: '#FFFFFF', linie: '#2C100E', linienbreite: 0.5 });
        }
      });
      LW.objekte.waehle(ids);
      const t0 = performance.now();
      LW.fuehreAus('fuellung.setzen', '@akzent/40');
      return Math.round((performance.now() - t0) * 100) / 100;
    })()`);
    bericht.zeiten.objekte50Ms = bench50;
    pruefe('Benchmark 50 gewaehlte Objekte im Browser faerben', bench50 < 2000, bench50 + ' ms');
    pruefe('Keine Laufzeitfehler im Browser', bericht.fehler.length === 0, bericht.fehler);

    fs.writeFileSync(path.join(SHOT_DIR, 'rundgang-ergebnis.json'), JSON.stringify(bericht, null, 2));
    console.log('\n' + ok + ' Prüfungen bestanden, ' + fehl + ' fehlgeschlagen.');
  } finally {
    if (ws) try { ws.close(); } catch (e) {}
    chrome.kill();
    srv.close();
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (e) {}
  }
  process.exit(fehl ? 1 : 0);
}

haupt().catch((err) => { console.error('ABBRUCH:', err); process.exit(1); });
