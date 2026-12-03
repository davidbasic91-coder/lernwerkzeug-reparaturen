/* Kontrastmessung im Browser (WCAG 2.2): Text 4,5:1, grosser Text 3:1, Symbole/Ränder/Fokus 3:1.
   Aufruf: node werkzeuge/q01/kontrast.js PORT [voll] [ausgabe.json]
     PORT   Port eines laufenden Testservers, der das Projekt ausliefert (URL: http://127.0.0.1:PORT/neu/index.html)
     voll   mit «?glas=voll» (volles Glas mit Bewegung statt ruhiges Glas unter webdriver)
     ausgabe.json  (optional) schreibt die Zeilen als JSON, damit man zwei Läufe vergleichen kann
   Ausgabe: Tabelle (Zeile | Vordergrund | Hintergrund | Verhältnis Median / 5 %-schlechtester | Soll | Urteil) und am Schluss «NICHT OK: n».
   Gesperrte Elemente sind von WCAG ausgenommen: sie werden gemessen und gekennzeichnet, zählen aber nicht in «NICHT OK».
   Methode: Vordergrund aus getComputedStyle (mit Alpha und opacity der Vorfahren), Hintergrund = Median der Pixel eines
   Bildschirmfotos der Elementfläche, aufgenommen mit unsichtbar geschaltetem Text. So sind Glas, Blur und Papier eingerechnet.
   Läuft mit Playwright (require('playwright')); jeden Lauf über die gemeinsame Sperre (flock) starten. */
'use strict';
var fs = require('fs');
var pw = require('playwright');
var args = process.argv.slice(2);
var PORT = args[0];
if (!/^\d+$/.test(PORT || '')) { console.error('Aufruf: node werkzeuge/q01/kontrast.js PORT [voll] [ausgabe.json]'); process.exit(2); }
var VOLL = args.indexOf('voll') >= 0;
var OUT = args.filter(function (a) { return /\.json$/.test(a); })[0];
var URL = 'http://127.0.0.1:' + PORT + '/neu/index.html' + (VOLL ? '?glas=voll' : '');

var lin = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
var Lum = function (c) { return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); };
var CR = function (a, b) { var x = Lum(a), y = Lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
var parse = function (s) {
  var m = s.match(/rgba?\(([^)]+)\)/);
  if (!m) { var c = s.match(/color\(srgb ([^)]+)\)/); if (c) { var v = c[1].split(/[ /]+/).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] == null ? 1 : v[3]]; } return null; }
  var w = m[1].split(/[ ,\/]+/).map(Number); return [w[0], w[1], w[2], w[3] == null ? 1 : w[3]];
};
var over = function (f, b) { var a = f[3]; return [f[0] * a + b[0] * (1 - a), f[1] * a + b[1] * (1 - a), f[2] * a + b[2] * (1 - a)]; };
var hex = function (c) { return '#' + c.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join('').toUpperCase(); };
var px = function (im, x, y) { x = Math.max(0, Math.min(im.w - 1, Math.round(x))); y = Math.max(0, Math.min(im.h - 1, Math.round(y))); var i = (y * im.w + x) * 4; return [im.d[i], im.d[i + 1], im.d[i + 2]]; };
var med = function (a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; };
var TR = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}svg *{stroke:transparent!important;fill:transparent!important}::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important}';

(async function () {
  var b = await pw.chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  var ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  var p = await ctx.newPage(); var fehler = [];
  p.on('pageerror', function (e) { fehler.push(e.message); });
  p.on('console', function (m) { if (m.type() === 'error') fehler.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(function () { return window.LW && LW.projektPruefen; }, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(async function () { await LW.neu('Kontrastprobe', 'dokument'); }); await p.waitForTimeout(1500);
  var rows = [];

  async function decode(buf) {
    return p.evaluate(async function (b64) { var img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); var c = document.createElement('canvas'); c.width = img.width; c.height = img.height; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return { w: img.width, h: img.height, d: Array.from(x.getImageData(0, 0, img.width, img.height).data) }; }, buf.toString('base64'));
  }
  async function handle(loc) {
    if (typeof loc === 'string') return p.$(loc);
    var l = p.locator(loc.css, loc.text && !loc.exakt ? { hasText: loc.text } : {});
    if (loc.exakt) l = l.filter({ hasText: new RegExp('^\\s*' + loc.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') });
    if (loc.nth != null) { if (await l.count() <= loc.nth) return null; return l.nth(loc.nth).elementHandle({ timeout: 3000 }); }
    if (await l.count() === 0) return null; return l.first().elementHandle();
  }
  var hov = async function (el) { await el.hover(); await p.waitForTimeout(80); };
  var foc = async function (el) { await p.keyboard.press('Shift'); await el.focus(); await p.waitForTimeout(80); };
  var weg = async function () { await p.mouse.move(1436, 455); await p.evaluate(function () { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }); };

  async function M(n, loc, o) {
    o = o || {};
    var el = await handle(loc); if (!el) { rows.push({ n: n, err: 'nicht gefunden' }); return; }
    await el.scrollIntoViewIfNeeded().catch(function () {});
    await weg(); if (o.pre) await o.pre(el);
    var info = await el.evaluate(function (e, o) {
      var t = e; if (o.sub) { var s = e.querySelector(o.sub); if (s) t = s; }
      var cs = getComputedStyle(t); var col = cs.color;
      if (o.icon) { var sv = t.querySelector('svg'); if (sv) { var sc = getComputedStyle(sv).stroke; if (sc && sc !== 'none') col = sc; } }
      if (o.ph) col = getComputedStyle(t, '::placeholder').color;
      var op = 1; for (var a = t; a && a.nodeType == 1; a = a.parentElement) op *= parseFloat(getComputedStyle(a).opacity);
      var r = t.getBoundingClientRect();
      return { col: col, op: op, fs: cs.fontSize, fw: cs.fontWeight, rect: [r.x, r.y, r.width, r.height] };
    }, { sub: o.sub, icon: o.icon, ph: o.ph });
    var x = Math.max(0, Math.floor(info.rect[0])), y = Math.max(0, Math.floor(info.rect[1])), w = Math.min(1440 - x, Math.ceil(info.rect[2])), h = Math.min(900 - y, Math.ceil(info.rect[3]));
    if (w < 2 || h < 2) { rows.push({ n: n, err: 'zu klein' }); return; }
    var st = await p.addStyleTag({ content: TR }); await st.evaluate(function (e) { e.id = 'lw-test-tr'; });
    await p.waitForTimeout(60);
    var buf = await p.screenshot({ clip: { x: x, y: y, width: w, height: h } });
    await p.evaluate(function () { document.getElementById('lw-test-tr').remove(); });
    var im = await decode(buf); var fg0 = parse(info.col) || [0, 0, 0, 1]; fg0[3] *= info.op;
    var ix = Math.round(Math.min(h * 0.3, w * 0.25)), iy = Math.round(h * 0.2), P = [[], [], []];
    for (var yy = iy; yy < im.h - iy; yy++) for (var xx = ix; xx < im.w - ix; xx++) { var q = px(im, xx, yy); for (var k = 0; k < 3; k++) P[k].push(q[k]); }
    var bgm = [med(P[0]), med(P[1]), med(P[2])], fgm = over(fg0, bgm);
    var cr = [], n_ = P[0].length, step = Math.max(1, Math.floor(n_ / 800));
    for (var i = 0; i < n_; i += step) { var bg = [P[0][i], P[1][i], P[2][i]]; cr.push(CR(over(fg0, bg), bg)); }
    cr.sort(function (a, c) { return a - c; }); var worst = cr[Math.floor(cr.length * 0.05)];
    var fsn = parseFloat(info.fs), gross = fsn >= 24 || (fsn >= 18.66 && parseInt(info.fw) >= 700);
    var soll = o.soll || (o.nontext ? 3 : (gross ? 3 : 4.5)), v = CR(fgm, bgm);
    rows.push({ n: n, fg: hex(fgm) + (fg0[3] < 1 ? ' (a' + fg0[3].toFixed(2) + ')' : ''), bg: hex(bgm), v: +v.toFixed(2), worst: +worst.toFixed(2), soll: soll,
      ok: v >= soll && worst >= soll - 0.0001 ? 'ok' : (v >= soll ? 'grenzwertig' : 'NICHT OK'), gesperrt: !!o.gesperrt });
    await p.mouse.move(1436, 455);
  }
  async function R(n, loc) { // Rand eines Bedienelements: stärkster Randpixel gegen aussen, Soll 3
    var el = await handle(loc); if (!el) { rows.push({ n: n, err: 'nicht gefunden' }); return; }
    await el.scrollIntoViewIfNeeded().catch(function () {}); await weg();
    var r = await el.evaluate(function (e) { var r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
    var x = r[0], y = r[1], w = r[2], h = r[3], pad = 12, cx = Math.max(0, Math.floor(x - pad)), cy = Math.max(0, Math.floor(y - pad)), cw = Math.min(1440 - cx, Math.ceil(w + 2 * pad)), ch = Math.min(900 - cy, Math.ceil(h + 2 * pad));
    var im = await decode(await p.screenshot({ clip: { x: cx, y: cy, width: cw, height: ch } }));
    var ox = x - cx, oy = y - cy, mx = ox + w / 2, my = oy + h / 2, best = null;
    ['top', 'bot', 'left'].forEach(function (side) { for (var d = -3; d <= 2; d++) {
      var A, Q;
      if (side === 'top') { A = px(im, mx, oy + d); Q = px(im, mx, oy - 4); } else if (side === 'bot') { A = px(im, mx, oy + h - 1 - d); Q = px(im, mx, oy + h + 4); } else { A = px(im, ox + d, my); Q = px(im, ox - 4, my); }
      var v = CR(A, Q); if (!best || v > best.v) best = { v: v, A: A, Q: Q };
    } });
    rows.push({ n: n, fg: hex(best.A), bg: hex(best.Q), v: +best.v.toFixed(2), worst: +best.v.toFixed(2), soll: 3, ok: best.v >= 3 ? 'ok' : 'NICHT OK' });
  }
  async function F(n, loc) { // Fokusring: geänderte Pixel gegen das Bild ohne Fokus, mittlerer Kontrast, Soll 3
    var el = await handle(loc); if (!el) { rows.push({ n: n, err: 'nicht gefunden' }); return; }
    await el.scrollIntoViewIfNeeded().catch(function () {}); await weg(); await p.waitForTimeout(60);
    var r = await el.evaluate(function (e) { var r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
    var x = r[0], y = r[1], w = r[2], h = r[3], pad = 10, cx = Math.max(0, Math.floor(x - pad)), cy = Math.max(0, Math.floor(y - pad)), cw = Math.min(1440 - cx, Math.ceil(w + 2 * pad)), ch = Math.min(900 - cy, Math.ceil(h + 2 * pad));
    var A = await decode(await p.screenshot({ clip: { x: cx, y: cy, width: cw, height: ch } }));
    await p.keyboard.press('Tab'); await el.focus(); await p.waitForTimeout(120);
    var B = await decode(await p.screenshot({ clip: { x: cx, y: cy, width: cw, height: ch } }));
    var v = [];
    for (var i = 0; i < A.w * A.h; i++) { var d = Math.abs(B.d[i * 4] - A.d[i * 4]) + Math.abs(B.d[i * 4 + 1] - A.d[i * 4 + 1]) + Math.abs(B.d[i * 4 + 2] - A.d[i * 4 + 2]); if (d > 24) v.push(CR([B.d[i * 4], B.d[i * 4 + 1], B.d[i * 4 + 2]], [A.d[i * 4], A.d[i * 4 + 1], A.d[i * 4 + 2]])); }
    v.sort(function (a, c) { return a - c; });
    var m = v.length ? v[Math.floor(v.length / 2)] : 0, mx = v.length ? v[v.length - 1] : 0;
    rows.push({ n: n, fg: v.length + ' Pixel', bg: 'max ' + mx.toFixed(2), v: +m.toFixed(2), worst: +mx.toFixed(2), soll: 3, ok: v.length && m >= 3 ? 'ok' : 'NICHT OK' });
    await weg();
  }
  var zu = async function () {
    if (await p.$('.lw-befehlsfeld')) { await p.evaluate(function () { document.querySelector('.lw-befehlsfeld>input').focus(); }); await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
    await p.evaluate(function () { document.querySelectorAll('.lw-dialog-kopf .lw-symbolknopf').forEach(function (b) { b.click(); }); if (LW.ui.menuZu) LW.ui.menuZu(true); }); await p.waitForTimeout(500);
  };

  // ---- Kopfleiste
  await M('Kopf: Pfad «Bibliothek»', { css: '#lw-pfad button, #lw-pfad a', nth: 0 });
  await M('Kopf: Dokumenttitel', '#lw-pfad-titel', { sub: 'span' });
  await M('Kopf: «Seite 1»', '#lw-pfad-seite');
  await M('Kopf: Modus aktiv «Bearbeiten»', { css: '#lw-modus button', text: 'Bearbeiten' });
  await M('Kopf: Modus inaktiv «Vorschau Lernende»', { css: '#lw-modus button', text: 'Vorschau Lernende' });
  await M('Kopf: Modus inaktiv (hover)', { css: '#lw-modus button', text: 'Vorschau Lernende' }, { pre: hov });
  await M('Kopf: «Befehle suchen»', { css: '#lw-kopf-suche', text: 'Befehle suchen' }, { sub: 'span' });
  await M('Kopf: Kürzel «Strg+K»', { css: '#lw-kopf-suche kbd' });
  await M('Kopf: «Exportieren»', '#lw-kopf-export');
  await M('Kopf: «Exportieren» (hover)', '#lw-kopf-export', { pre: hov });
  await M('Kopf: Hilfe «?» (Symbol)', '#lw-kopf-hilfe', { icon: true, nontext: true });
  await M('Kopf: Speichern (Symbol)', { css: '#lw-schnell button', nth: 0 }, { icon: true, nontext: true });
  await M('Kopf: Rückgängig gesperrt', { css: '#lw-schnell button', nth: 1 }, { icon: true, nontext: true, soll: 3, gesperrt: true });
  // ---- Band
  await M('Band: Reiter aktiv «Start»', '#lw-bo-reiter-start');
  await M('Band: Reiter inaktiv «Einfügen»', '#lw-bo-reiter-einfuegen');
  await M('Band: Reiter inaktiv (hover)', '#lw-bo-reiter-einfuegen', { pre: hov });
  await M('Band: Reiter «Überprüfen»', '#lw-bo-reiter-ueberpruefen');
  await M('Band: Knopf gross «Einfügen»', { css: '.lw-bo-knopf--g', text: 'Einfügen' }, { sub: 'span' });
  await M('Band: Knopf gross «Suchen»', { css: '.lw-bo-knopf--g', text: 'Suchen' }, { sub: 'span' });
  var fett = 'button[aria-label="Fett"]';
  await M('Band: «Fett» normal', fett, { icon: true, nontext: true });
  await M('Band: «Fett» hover', fett, { icon: true, nontext: true, pre: hov });
  await M('Band: «Fett» Fokus', fett, { icon: true, nontext: true, pre: foc });
  await M('Band: «Ausschneiden» gesperrt', 'button[aria-label="Ausschneiden"]', { icon: true, nontext: true, soll: 3, gesperrt: true });
  await M('Band: «Zeichen▾» gesperrt', 'button[aria-label^="Zeichenvorlage"]', { sub: '.lw-bo-wort', soll: 4.5, gesperrt: true });
  await M('Band: Schriftart-Feld', '.lw-bo-select--schrift');
  await M('Band: Formatvorlagen-Kachel «Titel»', { css: '.lw-katalog-name', text: 'Titel' });
  await M('Band: Einklapp-Pfeil', '#lw-band-klappe', { icon: true, nontext: true });
  // ---- Seitenleiste
  await M('SL: Reiter aktiv «Seiten»', '#lw-sl-reiter-seiten', { icon: true, nontext: true });
  await M('SL: Reiter inaktiv «Gliederung»', '#lw-sl-reiter-gliederung', { icon: true, nontext: true });
  await M('SL: Seitenkarte Titel', { css: '.lw-sl-eintrag, .lw-sl-karte, [class*=sl-]', text: 'Ohne Titel' }, { sub: '[class*=titel], span' });
  await M('SL: Seitenkarte Untertitel', { css: '#lw-seitenliste .lw-sl-text *', text: 'Textseite', exakt: true });
  await M('SL: Seitennummer', { css: '#lw-seitenliste .lw-sl-nr, #lw-seitenliste [class*=nr]' });
  await M('SL: Hinweis «Seite verschieben…»', '#lw-sl-tipp');
  await M('SL: «Neue Seite»', { css: '#lw-seitenleiste button', text: 'Neue Seite' });
  await M('SL: «Sortieren»', { css: '#lw-seitenleiste button', text: 'Sortieren' });
  await M('SL: «Aus Vorlage» (hover)', { css: '#lw-seitenleiste button', text: 'Aus Vorlage' }, { pre: hov });
  await M('SL: Fixieren (Symbol)', 'button[aria-label="Seitenbereich fixieren"]', { icon: true, nontext: true });
  // ---- Werkzeugleiste, Panel
  await M('WL: Werkzeug aktiv (Symbol)', { css: '#lw-werkzeugleiste button', nth: 0 }, { icon: true, nontext: true });
  await M('WL: Werkzeug «Text» (Symbol)', { css: '#lw-werkzeugleiste button', nth: 1 }, { icon: true, nontext: true });
  await M('Panel: Reiter aktiv «Eigenschaften»', '#lw-panel-reiter-eigenschaften', { icon: true, nontext: true });
  await M('Panel: Reiter inaktiv «Hinweise»', '#lw-panel-reiter-hinweise', { icon: true, nontext: true });
  await M('Panel: Titel «Eigenschaften»', '.lw-panel-kopfzeile');
  await M('Panel: Abschnitt «Absatz»', { css: '#lw-panel-inhalt h2', text: 'Absatz' });
  await M('Panel: Beschriftung «Formatvorlage»', { css: '#lw-panel-inhalt label', text: 'Formatvorlage' }, { sub: 'span' });
  await M('Panel: Auswahlfeld', '#lw-panel-vorlage');
  await M('Panel: Eingabefeld', '#lw-panel-titel');
  await M('Panel: Segment aktiv «Keine»', { css: '#lw-panel-inhalt button', text: 'Keine' });
  await M('Panel: Segment inaktiv «Mitte»', { css: '#lw-panel-inhalt button', text: 'Mitte' });
  await M('Panel: Hilfetext «Dokument A4…»', { css: '#lw-panel-inhalt *', text: 'Dokument A4' });
  // ---- Statusleiste
  await M('Status: «Gespeichert»', '#lw-status-speicher');
  await M('Status: «Seite 1 von 1»', '#lw-status-auswahl');
  await M('Status: «0 Wörter»', '#lw-status-zaehler button');
  await M('Status: «Deutsch (CH)»', { css: '#lw-status button', text: 'Deutsch' });
  await M('Status: «Barrierefreiheit»', { css: '#lw-status button', text: 'Barrierefreiheit' });
  await M('Status: Zoomwert', '#lw-status-zoom-wert');
  await M('Status: «Nur in diesem Browser gespeichert»', { css: '#lw-status *', text: 'Nur in diesem Browser gespeichert', exakt: true });
  await M('Status: Ansicht «Seiten sortieren» gesperrt', 'button[aria-label="Seiten sortieren"]', { icon: true, nontext: true, soll: 3, gesperrt: true });
  await M('Status: Ansicht «Seitenansicht» aktiv', 'button[aria-label^="Seitenansicht"]', { icon: true, nontext: true });
  await M('Status: Zoom Verkleinern (Symbol)', '#lw-status-zoom button[aria-label="Verkleinern"]', { icon: true, nontext: true });
  // ---- Ränder und Fokusringe
  await R('Rand: Panel-Eingabefeld', '#lw-panel-titel');
  await R('Rand: Panel-Auswahlfeld', '#lw-panel-vorlage');
  await R('Rand: Schriftart-Auswahl im Band', '.lw-bo-select--schrift');
  await R('Rand: «Befehle suchen»', '#lw-kopf-suche');
  await R('Rand: «Neue Seite»', { css: '#lw-seitenleiste button', text: 'Neue Seite' });
  await R('Rand: Statuszeile Zoom-Regler', '#lw-status-zoom input[type=range]');
  await F('Fokus: Band «Fett»', fett);
  await F('Fokus: Band-Reiter «Einfügen»', '#lw-bo-reiter-einfuegen');
  await F('Fokus: Kopf «Exportieren»', '#lw-kopf-export');
  await F('Fokus: «Neue Seite»', { css: '#lw-seitenleiste button', text: 'Neue Seite' });
  await F('Fokus: Panel-Eingabefeld', '#lw-panel-titel');
  await F('Fokus: Statuszeile «0 Wörter»', '#lw-status-zaehler button');
  await F('Fokus: Statuszeile Ansicht aktiv', 'button[aria-label^="Seitenansicht"]');
  // ---- Befehlsfeld
  await p.keyboard.press('Control+k'); await p.waitForSelector('.lw-befehlsfeld', { timeout: 5000 }).catch(function () {}); await p.waitForTimeout(500);
  await M('Befehlsfeld: Platzhalter', '.lw-befehlsfeld>input', { ph: true });
  await M('Befehlsfeld: Eingabefeld', '.lw-befehlsfeld>input');
  await M('Befehlsfeld: Eintrag normal', { css: '.lw-bf-eintrag', nth: 2 }, { sub: 'span' });
  await M('Befehlsfeld: Eintrag gewählt', { css: '.lw-bf-eintrag[aria-selected="true"]', nth: 0 }, { sub: 'span' });
  await p.fill('.lw-befehlsfeld>input', 'Seite nach oben'); await p.waitForTimeout(400);
  await M('Befehlsfeld: Kürzel im Eintrag', { css: '.lw-bf-rechts kbd', nth: 0 });
  await zu();
  // ---- Toasts
  await p.evaluate(function () { LW.ui.toast('Gespeichert in diesem Browser', 'ok'); }); await p.waitForTimeout(500);
  await M('Toast ok: Text', { css: '.lw-toast', text: 'Gespeichert' }, { sub: 'span' });
  await p.evaluate(function () { LW.ui.toast('Das hat nicht geklappt: Datei zu gross', 'fehler'); }); await p.waitForTimeout(500);
  await M('Toast Fehler: Text', { css: '.lw-toast--fehler' }, { sub: 'span' });
  await M('Toast Fehler: Schliessen (Symbol)', { css: '.lw-toast--fehler .lw-toast-zu' }, { icon: true, nontext: true });
  await p.evaluate(function () { LW.ui.toast('Hinweis: Schrift fehlt, Ersatz wird gezeigt', 'hinweis'); }); await p.waitForTimeout(500);
  await M('Toast Hinweis: Text', { css: '.lw-toast--hinweis, .lw-toast:not(.lw-toast--fehler):not(.lw-toast--ok)', nth: 0 }, { sub: 'span' });
  // ---- Dialog
  await p.evaluate(function () { var E = LW.ui.el; LW.ui.dialog({ titel: 'Seite löschen?', inhalt: [E('p', { text: 'Die Seite 1 wird entfernt. Du kannst das mit Rückgängig zurückholen.' })], knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Löschen', art: 'sperre' }, { text: 'Behalten', art: 'haupt' }] }); }); await p.waitForTimeout(600);
  await M('Dialog: Titel', '.lw-dialog-kopf h2');
  await M('Dialog: Text', '.lw-dialog-inhalt p');
  await M('Dialog: Knopf «Behalten»', { css: '.lw-dialog-fuss button', text: 'Behalten' });
  await M('Dialog: Knopf «Abbrechen»', { css: '.lw-dialog-fuss button', text: 'Abbrechen' });
  await M('Dialog: Knopf «Abbrechen» hover', { css: '.lw-dialog-fuss button', text: 'Abbrechen' }, { pre: hov });
  await M('Dialog: Knopf «Löschen»', { css: '.lw-dialog-fuss button', text: 'Löschen' });
  await M('Dialog: Schliessen (Symbol)', '.lw-dialog-kopf .lw-symbolknopf', { icon: true, nontext: true });
  await zu();
  // ---- Rechtsklick-Menü über Papier
  await p.evaluate(function () { LW.ui.menu(700, 300, [{ text: 'Ausschneiden', kuerzel: 'Strg+X' }, { text: 'Kopieren', kuerzel: 'Strg+C' }, { text: 'Einfügen', kuerzel: 'Strg+V', gesperrt: true }, 'trenner', { text: 'Absatz…' }], { titel: 'Probe' }); }); await p.waitForTimeout(500);
  await M('Menü über Papier: Eintrag «Ausschneiden»', { css: '.lw-menu .lw-menu-eintrag', nth: 0 }, { sub: 'span' });
  await M('Menü über Papier: Kürzel «Strg+X»', { css: '.lw-menu .lw-menu-eintrag kbd', nth: 0 });
  await M('Menü über Papier: hover «Kopieren»', { css: '.lw-menu .lw-menu-eintrag', nth: 1 }, { sub: 'span', pre: hov });
  await M('Menü über Papier: gesperrt «Einfügen»', { css: '.lw-menu .lw-menu-eintrag', nth: 2 }, { sub: 'span', gesperrt: true });
  await M('Menü über Papier: Fokus «Absatz…»', { css: '.lw-menu .lw-menu-eintrag', nth: 3 }, { sub: 'span', pre: foc });
  await zu();
  await p.evaluate(function () { LW.ui.menu(60, 300, [{ text: 'Ausschneiden', kuerzel: 'Strg+X' }, { text: 'Einfügen', kuerzel: 'Strg+V', gesperrt: true }], { titel: 'Probe2' }); }); await p.waitForTimeout(500);
  await M('Menü über Seitenleiste: Eintrag', { css: '.lw-menu .lw-menu-eintrag', nth: 0 }, { sub: 'span' });
  await M('Menü über Seitenleiste: gesperrt', { css: '.lw-menu .lw-menu-eintrag', nth: 1 }, { sub: 'span', gesperrt: true });
  await zu();

  // ---- Ausgabe
  var nicht = 0, gesperrtNicht = 0;
  console.log('Zeile | Vordergrund | Hintergrund | Verhältnis (Median / 5 %-schlechtester) | Soll | Urteil');
  rows.forEach(function (r) {
    if (r.err) { console.log('!! ' + r.n + ' | ' + r.err); return; }
    var u = r.ok + (r.gesperrt ? ' (gesperrt, von WCAG ausgenommen)' : '');
    if (r.ok === 'NICHT OK') { if (r.gesperrt) gesperrtNicht++; else nicht++; }
    console.log([r.n, r.fg, r.bg, r.v + ' / ' + r.worst, r.soll, u].join(' | '));
  });
  var nf = rows.filter(function (r) { return r.err; }).length;
  console.log('Zeilen: ' + rows.length + (nf ? ' (davon nicht gefunden: ' + nf + ')' : ''));
  console.log('NICHT OK: ' + nicht + (gesperrtNicht ? ' (dazu gesperrte Elemente unter Soll: ' + gesperrtNicht + ')' : ''));
  console.log('Seitenfehler: ' + (fehler.length ? fehler.join(' ; ') : 'keine'));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
  await b.close();
  process.exit(nicht || nf ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(2); });
