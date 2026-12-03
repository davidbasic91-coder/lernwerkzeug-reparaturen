/* browser-bibliothek-doppelklick.js: Browser-Test (Playwright) zu «Doppelklick in der Bibliothek öffnet die Kopfzeile» (Opus A, aenderungen/offene-punkte/AUFTRAG-OPUS-A.md).
   Nachgestellt (30.11.2026): Schon der erste Klick auf eine Karte öffnet das Dokument (rund 60 ms). Der zweite Klick landete auf der Seite: im oberen
   Seitenrand startete er die Kopfzeile (51-kopffuss.js), im Text markierte er ein Wort.
   Geprüft: Doppelklick (Pause 80, 150, 300 ms) auf eine Karte, deren Stelle im Editor über dem oberen Seitenrand liegt, und auf eine Karte, deren
   Stelle über dem Text liegt: Das Dokument ist offen, keine Kopf-/Fusszeile in Bearbeitung, nichts markiert, Fokus und Schreibmarke wie beim Öffnen
   über das Menü «Öffnen» der Karte. Gegenproben im offenen Dokument: Doppelklick in den oberen Rand startet die Kopfzeile, Doppelklick im Text
   markiert ein Wort, ein Klick in den Text setzt die Schreibmarke dorthin.
   Aufruf (Testserver auf das Projekt, z. B. sh werkzeuge/testserver.sh 8902): node werkzeuge/q01/browser-bibliothek-doppelklick.js [port]
   Nicht in alle-tests.sh (braucht Browser und Testserver). Exit 1 bei Abweichung. */
'use strict';
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8902';
let ok = 0, fehl = 0;
function pruefe(name, bed, info) { if (bed) ok++; else fehl++; console.log((bed ? '  ok   ' : '  FEHL ') + name + (info !== undefined && !bed ? '  ' + JSON.stringify(info) : '')); }

(async () => {
  const b = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); const f = [];
  p.on('pageerror', e => f.push(String(e))); p.on('console', m => { if (m.type() === 'error') f.push(m.text()); }); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:' + PORT + '/neu/index.html');
  await p.waitForFunction(() => window.LW && LW.blattDesign && LW.oeffne, null, { timeout: 90000 });
  /* Acht Dokumente, damit die Karten über die Breite der Seite im Editor reichen */
  for (let i = 1; i <= 8; i++) {
    await p.evaluate(i => LW.neu('Doppel ' + i, 'dokument', null, { blatt: { id: 'blatt-vektor', muster: true } }), i);
    await p.waitForFunction(i => LW.zustand.doc && LW.zustand.doc.titel === 'Doppel ' + i && LW.zustand.ansicht === 'editor', i, { timeout: 20000 });
    await p.waitForTimeout(250);
  }
  await p.waitForTimeout(1500);
  /* Lage der ersten Seite im Editor: oberer Rand (Kopfbereich) und Textbereich */
  const seite = await p.evaluate(() => {
    const s = document.querySelector('#lw-seiten .lw-seite').getBoundingClientRect(), mm = s.height / 297, rd = (LW.zustand.doc.seiten[0].raender || LW.zustand.doc.raender || { o: 20 });
    return { x0: s.left, x1: s.right, kopf: [s.top + 2 * mm, s.top + (rd.o || 20) * mm - 2 * mm], text: [s.top + 60 * mm, s.top + 120 * mm] };
  });
  const zustand = () => p.evaluate(() => {
    const a = document.activeElement, s = getSelection(), n = s.rangeCount ? s.getRangeAt(0).startContainer : null, e = n && (n.nodeType === 3 ? n.parentNode : n);
    return { ansicht: LW.zustand.ansicht, titel: LW.zustand.doc && LW.zustand.doc.titel, kopfFuss: !!document.querySelector('.lw-kf-edit'),
      fokus: a ? (a.id || a.tagName) : null, marke: e ? (e.closest('.lw-kopfzeile,.lw-fusszeile') ? 'kopf/fuss' : e.closest('#lw-seiten .lw-rahmen') ? 'text' : 'ausserhalb') : null, markiert: s.toString().length };
  });
  async function bibliothek() {
    if (await p.evaluate(() => !!document.querySelector('.lw-kf-edit'))) await p.evaluate(() => LW.fuehreAus('kopffuss.schliessen'));
    await p.evaluate(() => LW.zeigeAnsicht('bibliothek')); await p.waitForTimeout(700);
    return p.evaluate(() => Array.from(document.querySelectorAll('.lw-karte-offen')).map(k => { const r = k.getBoundingClientRect(); return { titel: k.querySelector('.lw-karte-titel').textContent, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }));
  }
  /* Punkt in einer Karte, der im Editor im Band [y0, y1] über der Seite liegt */
  function ziel(karten, band) {
    for (const k of karten) {
      const x = Math.max(k.x0 + 8, Math.min(k.x1 - 8, (seite.x0 + seite.x1) / 2)), y = Math.max(k.y0 + 8, Math.min(k.y1 - 8, (band[0] + band[1]) / 2));
      if (x > seite.x0 + 10 && x < seite.x1 - 10 && y > band[0] && y < band[1]) return { titel: k.titel, x, y };
    }
    return null;
  }
  for (const [wo, band] of [['oberer Rand', seite.kopf], ['Text', seite.text]]) {
    let karten = await bibliothek();
    const z = ziel(karten, band);
    pruefe('Karte über ' + wo + ' gefunden', !!z, { seite, karten: karten.slice(0, 3) });
    if (!z) continue;
    /* Vergleich: Öffnen über das Menü der Karte */
    await p.mouse.click(z.x, z.y, { button: 'right' }); await p.waitForTimeout(300);
    await p.locator('.lw-menu-eintrag', { hasText: 'Öffnen' }).first().click(); await p.waitForTimeout(1500);
    const menu = await zustand();
    pruefe(wo + ': Menü «Öffnen» öffnet «' + z.titel + '»', menu.ansicht === 'editor' && menu.titel === z.titel && !menu.kopfFuss, menu);
    for (const pause of [80, 150, 300]) {
      await bibliothek();
      await p.mouse.dblclick(z.x, z.y, { delay: pause }); await p.waitForTimeout(1500);
      const d = await zustand();
      const name = wo + ', Pause ' + pause + ' ms: ';
      pruefe(name + 'Dokument offen', d.ansicht === 'editor' && d.titel === z.titel, d);
      pruefe(name + 'keine Kopf-/Fusszeile in Bearbeitung', !d.kopfFuss, d);
      pruefe(name + 'nichts markiert', d.markiert === 0, d);
      pruefe(name + 'Fokus und Schreibmarke wie über das Menü', d.fokus === menu.fokus && d.marke === menu.marke, { menu, d });
    }
  }
  /* Gegenproben im offenen Dokument (der Doppelklick davor ist abgeschlossen) */
  await p.waitForTimeout(800);
  const x = (seite.x0 + seite.x1) / 2;
  await p.mouse.dblclick(x, (seite.kopf[0] + seite.kopf[1]) / 2); await p.waitForTimeout(800);
  const k = await zustand();
  pruefe('Gegenprobe: Doppelklick in den oberen Rand startet die Kopfzeile', k.kopfFuss && k.marke === 'kopf/fuss', k);
  await p.evaluate(() => LW.fuehreAus('kopffuss.schliessen')); await p.waitForTimeout(500);
  const wort = await p.evaluate(() => { const el = document.querySelector('#lw-seiten .lw-rahmen[contenteditable="true"] p'); const r = document.createRange(); const t = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : el.querySelector('*').firstChild; r.setStart(t, 1); r.setEnd(t, 2); const q = r.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  await p.mouse.dblclick(wort.x, wort.y); await p.waitForTimeout(500);
  const w = await zustand();
  pruefe('Gegenprobe: Doppelklick im Text markiert ein Wort', w.marke === 'text' && w.markiert > 0 && !w.kopfFuss, w);
  await p.waitForTimeout(800);
  await p.mouse.click(wort.x, wort.y); await p.waitForTimeout(400);
  const c = await zustand();
  pruefe('Gegenprobe: Klick in den Text setzt die Schreibmarke', c.marke === 'text' && c.markiert === 0, c);
  pruefe('Konsole leer', f.length === 0, f);
  await b.close();
  console.log((fehl ? 'ROT ' : 'GRÜN ') + ok + (fehl ? ' / ' + fehl + ' Fehler' : ''));
  process.exit(fehl ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
