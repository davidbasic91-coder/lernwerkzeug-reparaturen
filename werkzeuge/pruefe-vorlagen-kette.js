// X-05 (K-01-Teil): alle Vorlagenpakete und Seitenvorlagen auf ein Dokument mit verketteten Rahmen anwenden; Kette bleibt, Rückgängig stellt her.
// Aufruf: Testserver starten, dann node werkzeuge/pruefe-vorlagen-kette.js [Port]   (Standard 8791). Dauer ca. 2 Minuten.
const { chromium } = require('playwright');
const port = process.argv[2] || 8791;
(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] }); const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const fehler = []; page.on('pageerror', e => fehler.push(e.message));
  await page.goto('http://127.0.0.1:' + port + '/neu/index.html'); await page.waitForFunction(() => window.LW && LW.vorlagenpakete && LW.story); await page.waitForTimeout(1200);
  const r = await page.evaluate(async () => {
    const warte = ms => new Promise(r => setTimeout(r, ms));
    const kette = async (art) => {
      const d = LW.neuesDokument('Kette', art); d.seiten = [LW.neueSeite(d, art === 'praesentation' ? 'leer' : 'leer'), LW.neueSeite(d, 'leer')];
      const ra = LW.neuerRahmen(20, 20, 80, 40, [LW.neuerBlock('standard', 'ALPHA'), LW.neuerBlock('standard', 'BRAVO')]), rb = LW.neuerRahmen(20, 20, 80, 40, [LW.neuerBlock('standard', 'CHARLIE')]);
      d.seiten[0].rahmen.push(ra); d.seiten[1].rahmen.push(rb); await LW.ablage.speichern(d); await LW.oeffne(d.id); await warte(300);
      LW.aendern('Verketten', doc => { LW.story.verketten(doc, ra.id, rb.id); }, {}); await warte(300);
      return { a: ra.id, b: rb.id };
    };
    const zustand = () => { const d = LW.zustand.doc, st = Object.values(d.stories || {}); return st.length + ' Story, ' + (st[0] ? st[0].bloecke.map(b => (b.html || '').replace(/<[^>]*>/g, '')).join('|') + ' rahmen=' + st[0].rahmen.length : '-'); };
    const out = { pakete: [], vorlagen: null };
    const pakete = LW.vorlagenpakete.liste();
    for (const p of pakete) {
      const k = await kette(p.fuer === 'praesentation' ? 'praesentation' : 'dokument');
      const vorher = zustand(); let ok, fehlerText = null;
      try { ok = await LW.vorlagenpakete.anwenden(p.id, { ohneFrage: true }); } catch (e) { fehlerText = e.message; }
      await warte(200); const nach = zustand();
      LW.rueckgaengig(); await warte(200); const zurueck = zustand();
      out.pakete.push({ id: p.id, fuer: p.fuer, ok, fehler: fehlerText, gleich: vorher === nach, zurueck: vorher === zurueck, nach: vorher === nach ? undefined : nach });
    }
    // Seitenvorlagen in ein Dokument mit Kette
    await kette('dokument');
    const ids = (LW.seitenvorlagen.liste ? LW.seitenvorlagen.liste() : LW.seitenvorlagen.alle()).map(v => v.id); let n = 0, schlecht = [];
    const vorher = zustand();
    for (const id of ids) { try { LW.aendern('Seite', doc => { doc.seiten.push(LW.seitenvorlagen.baue(doc, id)); }, {}); n++; } catch (e) { schlecht.push(id + ': ' + e.message); } }
    out.vorlagen = { n, von: ids.length, schlecht, ketteGleich: vorher === zustand() };
    return out;
  });
  const ungleich = r.pakete.filter(p => !p.ok || p.fehler || !p.gleich || !p.zurueck);
  console.log('Pakete:', r.pakete.length, '| in Ordnung:', r.pakete.length - ungleich.length); ungleich.forEach(p => console.log('  ✗', JSON.stringify(p)));
  console.log('Seitenvorlagen:', JSON.stringify(r.vorlagen)); console.log('Fehler', fehler); await browser.close();
})();
