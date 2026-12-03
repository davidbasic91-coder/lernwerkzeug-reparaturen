/* browser-rueckgaengig-bereich.js: Browser-Test (Playwright) zu «⌘Z schliesst den rechten Bereich» (Opus A, aenderungen/offene-punkte/AUFTRAG-OPUS-A.md).
   Nachgestellt (30.11.2026): Rechter Bereich nicht fixiert und herausgeklappt, Fokus per Tastatur auf einem Reiter, Maus ausserhalb. ⌘Z setzte die
   Schreibmarke in den Text und holte dabei den Fokus aus dem Bereich; der Bereich schloss sich (03-glas.js, focusout). Fixiert blieb er offen.
   Geprüft je Lage (fixiert / herausgeklappt mit Fokus auf dem Reiter / herausgeklappt mit Fokus auf einem Knopf im Reiterinhalt), je Reiter
   (Eigenschaften, Claude-Hilfen, Hinweise) und je Änderung (Text tippen, Rahmen verschieben, Seitenfarbe, Blatt-Design wechseln):
   nach ⌘Z und nach ⇧⌘Z ist der Bereich so offen wie vorher, der Reiter derselbe, und das Dokument ist wirklich zurück bzw. wieder vorwärts.
   Gegenprobe: ⌘Z mit der Schreibmarke im Text lässt sie im Text (Fokus im Rahmen).
   Aufruf (Testserver auf das Projekt, z. B. sh werkzeuge/testserver.sh 8902): node werkzeuge/q01/browser-rueckgaengig-bereich.js [port]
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
  await p.waitForFunction(() => window.LW && LW.blattDesign && LW.glas && LW.glas.bereiche && LW.glas.bereiche.rechts, null, { timeout: 90000 });
  await p.evaluate(() => LW.neu('Rückgängig und Bereich', 'dokument', null, { blatt: { id: 'blatt-vektor', muster: true } }));
  await p.waitForFunction(() => LW.zustand.doc && LW.zustand.doc.titel === 'Rückgängig und Bereich' && LW.zustand.ansicht === 'editor', null, { timeout: 20000 });
  await p.waitForTimeout(1200);

  const zustand = () => p.evaluate(() => {
    const r = LW.glas.bereiche.rechts, a = document.activeElement;
    return { offen: r.istOffen(), fix: r.istFix(), reiter: LW.panelAktuell(), imBereich: !!(a && a.closest && a.closest('#lw-panel')), imText: !!(a && a.closest && a.closest('#lw-seiten .lw-rahmen')), fokus: a ? (a.id || a.tagName + '.' + String(a.className).slice(0, 30)) : null,
      stand: LW.verlaufStand().rueck, doc: JSON.stringify(LW.zustand.doc, (k, v) => k === 'geaendert' ? undefined : v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, x) => { o[x] = v[x]; return o; }, {}) : v) };   // Schlüssel sortiert: der Verlauf stellt sie in anderer Reihenfolge her
  });
  const AENDERUNGEN = {
    text: async () => { await p.click('#lw-seiten .lw-rahmen[contenteditable="true"] p'); await p.keyboard.press('End'); await p.keyboard.type(' xyz'); await p.waitForTimeout(1700); },
    rahmen: () => p.evaluate(() => LW.aendern('Rahmen verschieben', d => { const r = d.seiten[0].rahmen.find(x => x.id) || d.seiten[0].rahmen[0]; r.x = (r.x || 0) + 5; })),
    farbe: () => p.evaluate(() => LW.aendern('Seitenfarbe', d => { d.seiten[0].farbe = d.seiten[0].farbe === '#FFEECC' ? '#EEFFCC' : '#FFEECC'; })),
    design: async () => { const ziel = await p.evaluate(() => JSON.stringify(LW.zustand.doc).indexOf('blatt-80er') >= 0 ? 'blatt-90er' : 'blatt-80er');
      await p.evaluate(id => LW.blattDesign.anwenden(id, { ohneFrage: true }), ziel); await p.waitForTimeout(1500); }
  };
  /* Lage herstellen: fixiert, oder herausgeklappt (nicht fixiert, offen) mit Tastaturfokus im Bereich und der Maus über der Seite */
  async function lage(art, reiter) {
    await p.evaluate(async fix => { const r = LW.glas.bereiche.rechts; if (fix && !r.istFix()) await r.fixiere(true); if (!fix && r.istFix()) await r.klappeZu(); }, art === 'fix');
    if (art !== 'fix') { await p.waitForTimeout(1500); await p.evaluate(() => LW.glas.bereiche.rechts.oeffne()); await p.waitForTimeout(400); }
    await p.click('#lw-panel-reiter [data-panel="' + reiter + '"]');
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowLeft');   // Tastaturfokus auf dem Reiter (sichtbarer Fokusring)
    if (art === 'knopf') {   // Fokus auf den ersten Knopf im Reiterinhalt (Tab vom Reiter aus)
      const hat = await p.evaluate(() => !!document.querySelector('#lw-panel-inhalt button:not([disabled])'));
      if (hat) await p.evaluate(() => document.querySelector('#lw-panel-inhalt button:not([disabled])').focus({ focusVisible: true }));
    }
    await p.mouse.move(700, 500); await p.waitForTimeout(1500);
  }

  for (const art of ['fix', 'reiter', 'knopf']) {
    for (const reiter of ['eigenschaften', 'claude', 'hinweise']) {
      for (const was of Object.keys(AENDERUNGEN)) {
        await p.evaluate(() => LW.glas.bereiche.rechts.fixiere(true)); await p.waitForTimeout(300);
        await AENDERUNGEN[was]();
        await p.waitForTimeout(300);
        const geaendert = await zustand();
        await lage(art, reiter);
        const vor = await zustand();
        const name = art + ' / ' + reiter + ' / ' + was;
        if (!vor.offen || vor.reiter !== reiter) { pruefe(name + ': Ausgangslage offen', false, vor); continue; }
        await p.keyboard.press('ControlOrMeta+z'); await p.waitForTimeout(1200);
        const z = await zustand();
        await p.keyboard.press('ControlOrMeta+Shift+z'); await p.waitForTimeout(1200);
        const y = await zustand();
        pruefe(name + ': ⌘Z macht rückgängig', z.stand === vor.stand - 1 && z.doc !== geaendert.doc, { vor: vor.stand, z: z.stand });
        pruefe(name + ': nach ⌘Z offen, gleicher Reiter', z.offen && z.reiter === reiter, z);
        const unt = (x, y2) => { let i = 0; while (i < x.length && x[i] === y2[i]) i++; return i < Math.max(x.length, y2.length) ? x.slice(Math.max(0, i - 80), i + 80) + ' ||| ' + y2.slice(Math.max(0, i - 80), i + 80) : null; };
        pruefe(name + ': ⇧⌘Z wiederholt', y.stand === vor.stand && y.doc === geaendert.doc, { vor: vor.stand, y: y.stand, unterschied: unt(geaendert.doc, y.doc) });
        pruefe(name + ': nach ⇧⌘Z offen, gleicher Reiter', y.offen && y.reiter === reiter, y);
      }
    }
  }
  /* Gegenprobe: Schreibmarke im Text, ⌘Z: der Fokus bleibt im Text (wie bisher) */
  await p.evaluate(() => LW.glas.bereiche.rechts.fixiere(true)); await p.waitForTimeout(1200);
  await p.evaluate(() => LW.neu('Gegenprobe', 'dokument', null, { blatt: { id: 'blatt-vektor', muster: true } }));   // frisch: der Schritt ist sicher «Tippen»
  await p.waitForFunction(() => LW.zustand.doc && LW.zustand.doc.titel === 'Gegenprobe' && LW.zustand.ansicht === 'editor', null, { timeout: 20000 }); await p.waitForTimeout(1200);
  await AENDERUNGEN.text();
  const t0 = await zustand();
  pruefe('Gegenprobe: vor ⌘Z Fokus im Text', t0.imText, t0);
  await p.evaluate(() => { window.__spur = [LW.verlaufStand().letzter]; ['focusin', 'focusout'].forEach(typ => document.addEventListener(typ, e => window.__spur.push(typ + ' ' + (e.target.id || e.target.tagName + '.' + String(e.target.className).slice(0, 25)) + ' ' + new Error().stack.split('\n').slice(2, 4).join(' | ').replace(/http[^ ]*index.html/g, '')), true)); });
  await p.keyboard.press('ControlOrMeta+z'); await p.waitForTimeout(1000);
  const t = await zustand();
  pruefe('Gegenprobe: ⌘Z im Text lässt den Fokus im Text', t.imText && !t.imBereich, { fokus: t.fokus, spur: await p.evaluate(() => window.__spur) });
  pruefe('Konsole leer', f.length === 0, f);
  await b.close();
  console.log((fehl ? 'ROT ' : 'GRÜN ') + ok + (fehl ? ' / ' + fehl + ' Fehler' : ''));
  process.exit(fehl ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
