/* Test Fenster «Einstellungen» (17f). Aufruf: LW_URL=http://127.0.0.1:8876/neu/index.html node werkzeuge/test-einstellungen.js [bilder]
   Mit Argument «bilder»: legt E1-fenster-*.png in aenderungen/analyse-b/bilder/ ab (1440x900, ?glas=voll). */
const { chromium } = require('playwright');
const path = require('path');
const URL_ = process.env.LW_URL || 'http://127.0.0.1:8876/neu/index.html';
const BILDER = process.argv[2] === 'bilder';
let fehler = 0;
function ok(b, t) { console.log((b ? 'OK   ' : 'FAIL ') + t); if (!b) fehler++; }

(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const konsole = [];
  page.on('pageerror', e => konsole.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') konsole.push('console: ' + m.text()); });
  await page.goto(URL_ + (BILDER ? '?glas=voll' : ''));
  await page.waitForFunction(() => window.LW && LW.projektPruefen && LW.einstellungen, null, { timeout: 30000 });
  await page.evaluate(() => LW.neu('Test', 'dokument'));
  await page.waitForTimeout(500);

  const gruppenSoll = ['Farbe der Oberfläche', 'Bewegung und Barrierefreiheit', 'Schreiben', 'Speichern und Sicherung'];
  ok(await page.evaluate(() => !!LW.befehle['einstellungen.zeigen']), 'Befehl einstellungen.zeigen vorhanden');

  /* Öffnen mit Fokus auf einem echten Knopf */
  await page.focus('#lw-schnell button');
  const opener = await page.evaluate(() => { const a = document.activeElement; a.setAttribute('data-test-opener', '1'); return a.tagName; });
  await page.evaluate(() => LW.fuehreAus('einstellungen.zeigen'));
  await page.waitForSelector('.lw-dialog--einstellungen');
  await page.waitForTimeout(900);   // Einblend-Bewegung abwarten
  const titel = await page.$$eval('.lw-einst-gruppe', b => b.map(x => x.textContent));
  ok(JSON.stringify(titel.slice(0, gruppenSoll.length)) === JSON.stringify(gruppenSoll), 'eigene Gruppen da, in dieser Reihenfolge vorne (weitere von Opus A erlaubt): ' + titel.join(' | '));
  ok(await page.evaluate(() => document.querySelector('.lw-dialog--einstellungen').getBoundingClientRect().width >= 860), 'Breite ca. 880');
  ok(await page.$eval('.lw-einst-gruppe[aria-pressed="true"]', b => b.getAttribute('aria-current') === 'true' && b.textContent === 'Farbe der Oberfläche'), 'erste Gruppe gewählt (aria-pressed und aria-current)');
  ok(await page.evaluate(() => document.activeElement.classList.contains('lw-einst-gruppe')), 'Fokus auf der Gruppenliste');
  if (BILDER) await page.screenshot({ path: path.join(__dirname, '..', 'aenderungen/analyse-b/bilder/E1-fenster-farbe.png') });

  /* Farbe */
  const hatFarben = await page.evaluate(() => !!(LW.farben && LW.farben.auswahl));
  if (hatFarben) {
    const vorher = await page.evaluate(() => document.body.getAttribute('data-farbe'));
    const ziel = await page.evaluate(v => LW.farben.liste().map(f => f.id).find(i => i !== v), vorher);
    await page.click('.lw-farbe-kachel[data-farbe="' + ziel + '"]');
    ok(await page.evaluate(z => document.body.getAttribute('data-farbe') === z, ziel), 'Farbe gewählt: body[data-farbe]=' + ziel);
    ok(await page.$eval('.lw-farbe-kachel[data-farbe="' + ziel + '"]', k => k.getAttribute('aria-checked') === 'true'), 'gewählte Kachel aria-checked');
    await page.click('.lw-farbe-kachel[data-farbe="' + vorher + '"]');
  } else console.log('INFO LW.farben fehlt, Farbtest übersprungen');

  /* Gruppe wechseln: Klick */
  await page.click('.lw-einst-gruppe[data-gruppe="anzeige"]');
  ok(await page.$eval('.lw-einst-gruppe[data-gruppe="anzeige"]', b => b.getAttribute('aria-pressed') === 'true') && await page.$eval('.lw-einst-gruppentitel', h => h.textContent === 'Bewegung und Barrierefreiheit'), 'Klick wechselt zu «Bewegung und Barrierefreiheit»');
  /* Pfeiltaste */
  await page.keyboard.press('ArrowDown');
  ok(await page.$eval('.lw-einst-gruppentitel', h => h.textContent === 'Schreiben') && await page.evaluate(() => document.activeElement.getAttribute('data-gruppe') === 'schreiben'), 'Pfeil runter: «Schreiben», Fokus mit');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
  ok(await page.$eval('.lw-einst-gruppentitel', h => h.textContent === 'Farbe der Oberfläche'), 'Pfeil hoch zweimal: «Farbe der Oberfläche»');
  /* jede Gruppe zeichnet etwas */
  for (const id of ['anzeige', 'schreiben', 'speichern']) {
    await page.click('.lw-einst-gruppe[data-gruppe="' + id + '"]');
    const n = await page.$eval('.lw-einst-kasten', k => k.children.length);
    ok(n > 0, 'Gruppe ' + id + ' hat Inhalt (' + n + ' Elemente)');
    if (BILDER && id === 'anzeige') await page.screenshot({ path: path.join(__dirname, '..', 'aenderungen/analyse-b/bilder/E1-fenster-anzeige.png') });
  }

  /* Schalter Ruhiger Modus */
  await page.click('.lw-einst-gruppe[data-gruppe="anzeige"]');
  const sw = '[data-einst="ruhig"]';
  ok(await page.$eval(sw, c => c.getAttribute('role') === 'switch'), 'Schalter hat role=switch');
  const s0 = await page.$eval(sw, c => c.checked);
  await page.click(sw);
  const s1 = await page.$eval(sw, c => c.checked + '|' + c.getAttribute('aria-checked'));
  ok(s1 === String(!s0) + '|' + String(!s0), 'Schalter schaltet (' + s0 + ' -> ' + s1 + ')');
  ok(await page.evaluate(w => LW.glas.ruhigGewaehlt() === w, !s0), 'LW.glas.ruhigGewaehlt folgt sofort');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.lw-dialog--einstellungen', { state: 'detached' });
  ok(true, 'Esc schliesst');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-test-opener') === '1'), 'Fokus zurück auf den Auslöser (' + opener + ')');
  await page.evaluate(() => LW.fuehreAus('einstellungen.zeigen', { gruppe: 'anzeige' }));
  await page.waitForSelector('.lw-dialog--einstellungen');
  ok(await page.$eval(sw, c => c.checked) === !s0, 'nach erneutem Öffnen gleicher Zustand');
  /* Befehl anzeige.ruhig und zurück */
  await page.evaluate(() => LW.fuehreAus('anzeige.ruhig'));
  ok(await page.evaluate(w => LW.glas.ruhigGewaehlt() === w, s0), 'Befehl anzeige.ruhig schaltet zurück');
  await page.click('.lw-dialog--einstellungen .lw-knopf--haupt');
  await page.waitForSelector('.lw-dialog--einstellungen', { state: 'detached' });
  ok(true, 'Knopf «Fertig» schliesst');

  /* Autokorrektur-Schalter */
  await page.evaluate(() => LW.fuehreAus('einstellungen.zeigen', { gruppe: 'schreiben' }));
  const a0 = await page.evaluate(() => LW.sprache.autokorrekturAn);
  await page.click('[data-einst="autokorrektur"]');
  ok(await page.evaluate(() => LW.sprache.autokorrekturAn) === !a0, 'Autokorrektur wirkt sofort');
  await page.click('[data-einst="autokorrektur"]');
  ok(await page.evaluate(() => LW.sprache.autokorrekturAn) === a0, 'Autokorrektur zurück');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.lw-dialog--einstellungen', { state: 'detached' });

  /* Gruppe von aussen, auch bei offenem Fenster */
  await page.evaluate(() => LW.fuehreAus('einstellungen.zeigen'));
  await page.evaluate(() => LW.einstellungen.gruppe('probe', { titel: 'Probe', prio: 5, zeichne: z => { const p = document.createElement('p'); p.id = 'probe-inhalt'; p.textContent = 'Hallo'; z.appendChild(p); } }));
  const t2 = await page.$$eval('.lw-einst-gruppe', b => b.map(x => x.textContent));
  ok(t2[0] === 'Probe', 'Probe-Gruppe erscheint bei offenem Fenster, oben (prio 5)');
  await page.click('.lw-einst-gruppe[data-gruppe="probe"]');
  ok(await page.$('#probe-inhalt') !== null, 'Probe-Inhalt gezeichnet');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.lw-dialog--einstellungen', { state: 'detached' });

  ok(konsole.length === 0, 'Konsole leer' + (konsole.length ? ': ' + konsole.join(' / ') : ''));
  await browser.close();
  console.log(fehler ? fehler + ' FEHLER' : 'ALLES OK');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
