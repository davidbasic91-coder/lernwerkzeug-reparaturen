/* browser-blattdesign.js: Browser-Test (Playwright) Arbeitsblatt-Designs Etappe 2, Gerüst (Opus A). Vertrag 3, Fassung 3; ENTSCHEIDUNGEN.md.
   Prüft mit den echten Design-Daten (68d) im Editor:
   - Dialog «Neues Dokument»: Kartenreihe nur bei Art «Dokument» (E5 a, E22 a), Miniaturen, «Leeres Blatt / Mit Musterblatt» (E6 c)
   - Anlegen mit Design und Musterblatt: Merker, Schmuck mit Marke (E9 M), Marken an Vorlagen, Tabellenformat, Ränder beim Anlegen
   - Wechsel: Text, Reihenfolge und Eingaben bleiben (Ziel 1), von Hand geänderte Vorlage bleibt (E2 b), Ränder bleiben ohne Schalter (E4 c), ⌘Z
   - Formatvorlagen-Bereich: «Design: …» und Vorlagen des Designs zuerst (Ziel 4)
   - Vorlagenpaket und Farbdesign danach beenden das Blatt-Design (E20 a), ⌘Z holt es zurück
   - Speichern und neu öffnen behält das Design; «Kein Design»; frei geschriebenes mehrseitiges Dokument (Ziel 5)
   Aufruf (Testserver läuft, z. B. sh werkzeuge/testserver.sh 8905): node werkzeuge/q01/browser-blattdesign.js [port]
   Nicht in alle-tests.sh (braucht Browser und Testserver). Ausgabe: je Prüfung «ok»/«FEHL», am Schluss «N Prüfungen bestanden». */
'use strict';
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8905';
let ok = 0, schlecht = 0;
function pruefe(was, bed, extra) { if (bed) { ok++; console.log('  ok   ' + was); } else { schlecht++; console.log('  FEHL ' + was + (extra !== undefined ? '  -> ' + JSON.stringify(extra) : '')); } }
const warte = (p, ms) => p.waitForTimeout(ms);
const inhalt = page => page.evaluate(() => { const d = LW.zustand.doc, t = []; d.seiten.forEach(s => s.rahmen.forEach(r => (LW.rahmenBloecke(r, d) || []).forEach(b => t.push([b.typ, b.html || b.text || '', b.wert || ''].join('|'))))); return t.join('\n'); });
const schmuck = page => page.evaluate(() => { const d = LW.zustand.doc; return ((d.master && d.master.elemente) || []).filter(r => r.schmuck).map(r => r.schmuck); });

(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const fehler = []; page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); }); page.on('pageerror', e => fehler.push('PAGEERR ' + e.message));
  page.on('dialog', d => d.accept());
  await page.goto('http://127.0.0.1:' + PORT + '/index.html'); await page.waitForFunction(() => window.LW && LW.fuehreAus && LW.blattDesign);
  const ids = await page.evaluate(() => LW.blattDesign.liste().map(p => p.id));
  pruefe('Drei Blatt-Designs aus 68d (Vektor, Bauhaus, Retro)', ['blatt-vektor', 'blatt-bauhaus', 'blatt-retro'].every(i => ids.indexOf(i) >= 0), ids);
  pruefe('Blatt-Designs nicht in der Liste «Vorlage» (E5 a)', await page.evaluate(() => !LW.vorlagenpakete.liste().some(p => p.blatt)));

  console.log('Neues Dokument');
  await page.evaluate(() => LW.fuehreAus('dokument.neu')); await page.waitForSelector('.lw-dialog input');
  await page.fill('.lw-dialog input', 'Blatt Test'); await warte(page, 1200);
  /* Miniaturen zeichnen erst, wenn die Karte sichtbar ist (IntersectionObserver); die Reihe scrollt waagrecht: jede Karte einmal ins Bild holen */
  for (const k of await page.$$('.lw-neu-blatt .lw-bd-karte')) { await k.scrollIntoViewIfNeeded(); await warte(page, 250); }
  const karten = await page.$$eval('.lw-bd-karte', l => l.map(k => ({ id: k.getAttribute('data-bd'), mini: k.querySelectorAll('.lw-vp-seite').length, schmuck: k.querySelectorAll('.lw-master').length + k.querySelectorAll('img.lw-bd-mini-bild').length })));
  pruefe('Kartenreihe: «Kein Design» + alle Designs', karten.length === ids.length + 1 && karten[0].id === '', karten);
  const reihe = await page.evaluate(() => { const r = document.querySelector('.lw-neu-blatt .lw-bd-karten').getBoundingClientRect(), d = document.querySelector('.lw-dialog').getBoundingClientRect(); const r0 = document.querySelector('.lw-neu-blatt .lw-bd-karten'), tops = [...r0.querySelectorAll('.lw-bd-karte')].map(k => Math.round(k.getBoundingClientRect().top)); return { rh: Math.round(r.height), dh: Math.round(d.height), vh: innerHeight, dTop: Math.round(d.top), dBot: Math.round(d.bottom), wrap: getComputedStyle(r0).flexWrap, zeilen: new Set(tops).size, scroll: r0.scrollWidth > r0.clientWidth }; });
  pruefe('Kartenreihe mit allen Designs: eine Zeile, waagrecht scrollbar, Dialog passt ins Fenster', reihe.wrap === 'nowrap' && reihe.zeilen === 1 && reihe.scroll && reihe.dTop >= 0 && reihe.dBot <= reihe.vh, reihe);
  pruefe('Miniaturen mit Seite und Schmuck', karten.slice(1).every(k => k.mini === 1 && k.schmuck > 0), karten);
  pruefe('«Leeres Blatt / Mit Musterblatt» erst nach Wahl eines Designs', await page.$eval('.lw-neu-muster', e => e.hidden));
  const css1 = await page.$eval('.lw-bd-karten style.lw-bd-mini-css', e => e.textContent.length);
  const vorschau = page.locator('.lw-dialog [data-knopf="vorlage-vorschau"]');
  if (await vorschau.count()) { await vorschau.click(); await warte(page, 1200); await page.keyboard.press('Escape'); await warte(page, 400); }
  const css2 = await page.$eval('.lw-bd-karten style.lw-bd-mini-css', e => e.textContent.length);
  pruefe('Miniaturen behalten ihr eigenes CSS nach «Mit Vorschau wählen …» (Prüfdurchgang)', css1 > 0 && css2 === css1, { css1, css2 });
  const retroBild = await page.$$eval('.lw-bd-karte[data-bd="blatt-retro"] img.lw-bd-mini-bild', l => l.length);
  pruefe('Retro-Miniatur zeigt den Bild-Schmuck (Sonne)', retroBild >= 1, retroBild);
  await page.click('.lw-dialog button[data-art="praesentation"]'); await warte(page, 200);
  pruefe('Präsentation: keine Kartenreihe (E8 a)', await page.$eval('.lw-neu-blatt', e => e.hidden));
  await page.click('.lw-dialog button[data-art="dokument"]'); await warte(page, 200);
  await page.click('.lw-bd-karte[data-bd="blatt-vektor"]');
  pruefe('Nach Wahl: Zeile «Inhalt» sichtbar, Vorlage auf «Ohne Vorlage»', await page.evaluate(() => !document.querySelector('.lw-neu-muster').hidden && document.getElementById('lw-neu-vorlage').value === ''));
  await page.click('.lw-neu-muster button[data-muster="ja"]');
  await page.click('.lw-dialog button:has-text("Anlegen")');
  await page.waitForFunction(() => LW.zustand.ansicht === 'editor' && LW.zustand.doc && LW.zustand.doc.blattDesign, null, { timeout: 15000 }); await warte(page, 800);
  let r = await page.evaluate(() => { const d = LW.zustand.doc; return { bd: d.blattDesign, aus: Object.keys(d.vorlagen).filter(k => d.vorlagen[k].ausDesign === 'blatt-vektor'), of: Object.keys(d.objektformate || {}).filter(k => d.objektformate[k].ausDesign), dom: document.querySelectorAll('#lw-seiten .lw-seite .lw-master').length, raender: d.raender }; });
  pruefe('Merker doc.blattDesign Vektor mit Fassung', r.bd && r.bd.id === 'blatt-vektor' && r.bd.fassung >= 1, r.bd);
  pruefe('Formatvorlagen des Designs markiert (titel, auftrag, kopf-blatt, zeitangabe)', ['titel', 'auftrag', 'kopf-blatt', 'zeitangabe'].every(k => r.aus.indexOf(k) >= 0), r.aus);
  pruefe('Tabellenformat des Designs im Dokument', r.of.length >= 1, r.of);
  const sm = await schmuck(page);
  pruefe('Schmuck als Musterobjekte mit Marke, auf der Seite gezeichnet (E9 M)', sm.length > 0 && sm.every(x => x === 'blatt-vektor') && r.dom >= sm.length - 2, { sm, dom: r.dom });
  const rd = await page.evaluate(() => LW.blattDesign.finde('blatt-vektor').raender);
  pruefe('Beim Anlegen gelten die Ränder des Designs', !rd || JSON.stringify(r.raender) === JSON.stringify(rd), { r: r.raender, rd });
  const bl = await page.evaluate(() => { const d = LW.zustand.doc, t = []; d.seiten.forEach(s => s.rahmen.forEach(rr => (LW.rahmenBloecke(rr, d) || []).forEach(b => t.push(b.typ)))); return t; });
  pruefe('Musterblatt eingesetzt (Kasten, Feld, Tabelle)', ['kasten', 'feld', 'tabelle'].every(t => bl.indexOf(t) >= 0), bl);

  console.log('Formatvorlagen-Bereich');
  await page.click('#lw-seiten [contenteditable=true]'); await page.evaluate(() => LW.bandO.reiter('start')); await warte(page, 500);
  const ausV = await page.evaluate(() => { const d = LW.zustand.doc; return Object.keys(d.vorlagen).filter(k => d.vorlagen[k].ausDesign === 'blatt-vektor' && d.vorlagen[k].art !== 'zeichen'); });
  const band = await page.$$eval('[data-katalog="formatvorlagen"] .lw-katalog-kachel', l => l.map(k => k.getAttribute('data-vorlage')));
  pruefe('Formatvorlagen im Band: zuerst die Vorlagen des Designs (Ziel 4)', band.length >= ausV.length && band.slice(0, ausV.length).every(k => ausV.indexOf(k) >= 0), { band, ausV });
  const auf = page.locator('[data-katalog="formatvorlagen"] button').last();
  if (await auf.count()) { await auf.click(); await warte(page, 400); }
  const titel = await page.evaluate(() => { const g = document.querySelector('.lw-katalog-galerie'); return g ? g.textContent.slice(0, 80) : ''; });
  pruefe('Aufgeklappte Galerie nennt das Design', /Design Vektor/.test(titel), titel);
  await page.keyboard.press('Escape'); await warte(page, 200);

  console.log('Wechsel');
  await page.evaluate(() => { const d = LW.zustand.doc, f = []; d.seiten.forEach(s => s.rahmen.forEach(rr => (LW.rahmenBloecke(rr, d) || []).forEach(b => { if (b.typ === 'feld') f.push(b); }))); if (f[0]) LW.felder && LW.felder.setzeWert ? LW.felder.setzeWert(f[0].name, 'Meine Antwort') : null; });
  await page.evaluate(() => LW.aendern('Hand', d => { d.vorlagen.hinweis.groesse = 14; }));
  const vor = await inhalt(page), randVor = await page.evaluate(() => JSON.stringify(LW.zustand.doc.raender));
  await page.evaluate(() => LW.blattDesign.anwenden('blatt-bauhaus', { ohneFrage: true })); await warte(page, 800);
  r = await page.evaluate(() => { const d = LW.zustand.doc; return { bd: d.blattDesign.id, hinweis: d.vorlagen.hinweis.groesse, raender: JSON.stringify(d.raender), toast: [...document.querySelectorAll('.lw-toast')].map(t => t.textContent).join(' ') }; });
  pruefe('Wechsel zu Bauhaus', r.bd === 'blatt-bauhaus');
  pruefe('Text, Reihenfolge und Eingaben unverändert (Ziel 1, E19 a)', (await inhalt(page)) === vor);
  pruefe('Von Hand geänderte Vorlage bleibt und die Meldung nennt sie (E2 b)', r.hinweis === 14 && /Hinweis/.test(r.toast), r);
  pruefe('Ränder bleiben ohne Schalter (E4 c)', r.raender === randVor, r);
  pruefe('Schmuck gewechselt', (await schmuck(page)).every(x => x === 'blatt-bauhaus'));
  await page.evaluate(() => LW.rueckgaengig()); await warte(page, 500);
  pruefe('⌘Z: wieder Vektor, Schmuck Vektor, Text gleich', await page.evaluate(() => LW.zustand.doc.blattDesign.id) === 'blatt-vektor' && (await schmuck(page)).every(x => x === 'blatt-vektor') && (await inhalt(page)) === vor);

  console.log('E20 a');
  await page.evaluate(() => LW.vorlagenpakete.anwenden('basix-pro', { ohneFrage: true })); await warte(page, 500);
  pruefe('Vorlagenpaket danach beendet das Blatt-Design und den Schmuck', await page.evaluate(() => !LW.zustand.doc.blattDesign) && (await schmuck(page)).length === 0);
  await page.evaluate(() => LW.rueckgaengig()); await warte(page, 500);
  pruefe('⌘Z holt das Blatt-Design zurück', await page.evaluate(() => LW.zustand.doc.blattDesign && LW.zustand.doc.blattDesign.id) === 'blatt-vektor');
  await page.evaluate(() => { LW.designs.anwenden('Sand'); return null; }); await warte(page, 400);
  const frage = await page.evaluate(() => { const d = document.querySelector('.lw-dialog'); return d ? d.textContent : ''; });
  pruefe('Farbdesign danach fragt zuerst', /Blatt-Design/.test(frage), frage.slice(0, 120));
  const jaKnopf = page.locator('.lw-dialog button:has-text("Design «Sand» anwenden")').last();
  if (await jaKnopf.count()) { await jaKnopf.click(); await warte(page, 500); }
  pruefe('Farbdesign nach Ja: Blatt-Design beendet', await page.evaluate(() => !LW.zustand.doc.blattDesign && LW.zustand.doc.design === 'Sand'));
  const sandAkt = await page.evaluate(() => { const k = document.querySelector('.lw-de-karte[data-design="Sand"]'); return k ? k.getAttribute('aria-pressed') : 'kein Dialog'; });
  pruefe('Dialog «Designs» zeigt danach «Sand» als aktuell', sandAkt === 'true' || sandAkt === 'kein Dialog', sandAkt);
  await page.evaluate(() => LW.rueckgaengig()); await warte(page, 500);
  pruefe('⌘Z nach Farbdesign: Blatt-Design zurück', await page.evaluate(() => !!LW.zustand.doc.blattDesign));

  console.log('Speichern und neu öffnen');
  const id = await page.evaluate(async () => { await LW.ablage.speichern(LW.zustand.doc); return LW.zustand.doc.id; });
  await page.reload(); await page.waitForFunction(() => window.LW && LW.oeffne);
  await page.evaluate(i => LW.oeffne(i), id); await page.waitForFunction(() => LW.zustand.doc && LW.zustand.ansicht === 'editor', null, { timeout: 10000 }); await warte(page, 800);
  r = await page.evaluate(() => ({ bd: LW.zustand.doc.blattDesign && LW.zustand.doc.blattDesign.id, dom: document.querySelectorAll('#lw-seiten .lw-seite .lw-master').length }));
  pruefe('Neu geöffnet: Design und Schmuck da', r.bd === 'blatt-vektor' && r.dom > 0, r);
  pruefe('Neu geöffnet: Inhalt gleich', (await inhalt(page)) === vor);

  console.log('Kein Design');
  await page.evaluate(() => LW.blattDesign.entfernen()); await warte(page, 500);
  r = await page.evaluate(() => { const d = LW.zustand.doc; return { bd: !!d.blattDesign, farben: !!d.farben, aus: Object.keys(d.vorlagen).filter(k => d.vorlagen[k].ausDesign).length, titel: d.vorlagen.titel.groesse, std: d.vorlagen.standard.groesse, zitat: d.vorlagen.zitat && d.vorlagen.zitat.farbe, zitatSchrift: d.vorlagen.zitat && d.vorlagen.zitat.schrift, master: !!d.master }; });
  pruefe('«Kein Design»: Merker, Schmuck, Farben und Marken weg, Titel auf Vorgabe', !r.bd && !r.farben && r.aus === 0 && r.titel === 26 && (await schmuck(page)).length === 0, r);
  pruefe('«Kein Design»: Stand vor dem Design (Standard 12 pt, Zitat in Farbe und Schrift wie vorher, kein leeres Muster)', r.std === 12 && r.zitat === '#2C100E' && r.zitatSchrift === 'Century Gothic' && !r.master, r);
  pruefe('«Kein Design»: Inhalt gleich', (await inhalt(page)) === vor);

  console.log('Frei geschrieben, mehrseitig (Ziel 5)');
  await page.evaluate(() => LW.fuehreAus('dokument.neu')); await page.waitForSelector('.lw-dialog input');
  await page.fill('.lw-dialog input', 'Frei'); await page.click('.lw-bd-karte[data-bd="blatt-retro"]');
  await page.click('.lw-dialog button:has-text("Anlegen")');
  await page.waitForFunction(() => LW.zustand.doc && LW.zustand.doc.titel === 'Frei' && LW.zustand.ansicht === 'editor', null, { timeout: 15000 }); await warte(page, 600);
  await page.click('#lw-seiten [contenteditable=true]');
  for (let i = 0; i < 45; i++) await page.keyboard.type('Ein frei geschriebener Absatz im Design Retro, damit das Dokument über mehrere Seiten läuft. ' + i + '\n', { delay: 0 });
  await warte(page, 1500);
  r = await page.evaluate(() => ({ seiten: LW.zustand.doc.seiten.length, bd: LW.zustand.doc.blattDesign && LW.zustand.doc.blattDesign.id, je: [...document.querySelectorAll('#lw-seiten .lw-seite')].map(s => s.querySelectorAll('.lw-master').length) }));
  pruefe('Frei geschrieben: mehrere Seiten im Design Retro', r.seiten >= 2 && r.bd === 'blatt-retro', r);
  pruefe('Schmuck auf allen Seiten (E21 b), Folgeseiten höchstens so viel wie Seite 1 (E7 b)', r.je.length >= 2 && r.je.every(n => n > 0) && r.je.slice(1).every(n => n <= r.je[0]), r.je);

  console.log('Etappe 3 (Opus A): 80er, 90er, 3D je anlegen mit Musterblatt, Wechsel, ⌘Z, Formatvorlagen-Fenster (E24)');
  for (const id of ['blatt-80er', 'blatt-90er', 'blatt-3d']) {
    if (ids.indexOf(id) < 0) { pruefe(id + ' vorhanden', false, ids); continue; }
    await page.evaluate(() => LW.fuehreAus('dokument.neu')); await page.waitForSelector('.lw-dialog input');
    await page.fill('.lw-dialog input', 'Test ' + id); await page.click('.lw-bd-karte[data-bd="' + id + '"]');
    await page.click('.lw-neu-muster [data-muster="ja"]');
    await page.click('.lw-dialog button:has-text("Anlegen")');
    await page.waitForFunction(t => LW.zustand.doc && LW.zustand.doc.titel === t && LW.zustand.ansicht === 'editor', 'Test ' + id, { timeout: 15000 }); await warte(page, 900);
    r = await page.evaluate(i => { const d = LW.zustand.doc, p = LW.blattDesign.finde(i); return { bd: d.blattDesign && d.blattDesign.id, n: ((d.master && d.master.elemente) || []).filter(e => e.schmuck === i).length, soll: p.schmuck.length,
      dom: document.querySelectorAll('#lw-seiten .lw-seite:first-child .lw-master').length, raender: JSON.stringify(d.raender), rd: JSON.stringify(p.raender),
      nr: (() => { const a = document.querySelector('#lw-seiten p.lw-b[data-vorlage="auftrag"][data-unr]'); if (!a) return null; const c = getComputedStyle(a, '::before'); return { bg: c.backgroundColor, rad: c.borderTopLeftRadius, sh: c.boxShadow }; })(),
      info: (() => { const k = document.querySelector('#lw-seiten .lw-kasten[data-art="info"]'); if (!k) return null; const c = getComputedStyle(k); return { bg: c.backgroundColor, rad: c.borderTopLeftRadius, sh: c.boxShadow }; })(),
      titelFont: (() => { const t = document.querySelector('#lw-seiten p.lw-b[data-vorlage="titel"]'); return t ? getComputedStyle(t).fontFamily + '|' + getComputedStyle(t).fontStyle : null; })() }; }, id);
    pruefe(id + ': angelegt mit Merker, Ränder des Designs (E23)', r.bd === id && r.raender === r.rd, r);
    pruefe(id + ': Schmuck mit Marke im Muster und auf Seite 1 gezeichnet', r.n === r.soll && r.dom >= r.soll, r);
    pruefe(id + ': Musterblatt mit Nummer und Infokasten', !!r.nr && !!r.info, r);
    if (!r.nr || !r.info) continue;
    if (id === 'blatt-80er') pruefe('80er: Titel kursiv, Nummer abgerundet (Radius > 0, nicht rund)', /italic/.test(r.titelFont) && parseFloat(r.nr.rad) > 0 && parseFloat(r.nr.rad) < 10, r);
    if (id === 'blatt-90er') pruefe('90er: harter Schatten an Nummer und Infokasten, Kasten eckig (rundung 0)', /rgb\(46, 196, 182\)/.test(r.nr.sh) && /rgb\(255, 93, 162\)/.test(r.info.sh) && parseFloat(r.info.rad) === 0, r);
    if (id === 'blatt-3d') pruefe('3D: Titel in Nunito, Kasten gerundet mit Unterkante, Nummer rund mit Unterkante', /Nunito/.test(r.titelFont) && parseFloat(r.info.rad) > 0 && /rgb\(170, 169, 207\)/.test(r.info.sh) && r.nr.rad === '50%' && /rgb\(185, 132, 32\)/.test(r.nr.sh), r);
    const vor3 = await inhalt(page), weiter = id === 'blatt-3d' ? 'blatt-80er' : (id === 'blatt-80er' ? 'blatt-90er' : 'blatt-3d');
    await page.evaluate(w => LW.blattDesign.anwenden(w, { ohneFrage: true }), weiter); await warte(page, 800);
    pruefe(id + ' → ' + weiter + ': Inhalt gleich, Schmuck gewechselt', (await inhalt(page)) === vor3 && (await schmuck(page)).length === (await page.evaluate(w => LW.blattDesign.finde(w).schmuck.length, weiter)) && (await schmuck(page)).every(x => x === weiter) && (await page.evaluate(() => LW.zustand.doc.blattDesign && LW.zustand.doc.blattDesign.id)) === weiter);
    await page.keyboard.press('Control+z'); await warte(page, 600);
    pruefe(id + ': ⌘Z zurück', (await page.evaluate(() => LW.zustand.doc.blattDesign && LW.zustand.doc.blattDesign.id)) === id && (await schmuck(page)).length === r.soll && (await schmuck(page)).every(x => x === id) && (await inhalt(page)) === vor3);
  }
  /* E24: Fenster «Formatvorlagen verwalten», Vorlagen des Designs zuerst */
  /* eigene Vorlage ohne Design-Marke ganz vorne in doc.vorlagen: ohne E24 stünde sie im Fenster zuerst */
  await page.evaluate(() => LW.aendern('Testvorlage', d => { const neu = { 'aaa-eigen': { id: 'aaa-eigen', name: 'AAA Eigene', schrift: 'Inter', groesse: 11, farbe: '#000000' } }; Object.keys(d.vorlagen).forEach(k => { neu[k] = d.vorlagen[k]; }); d.vorlagen = neu; }, { seiten: [] }));
  await page.evaluate(() => LW.fuehreAus('vorlagen.verwalten')); await warte(page, 500);
  r = await page.evaluate(() => { const d = LW.zustand.doc, b = d.blattDesign && d.blattDesign.id; const l = [...document.querySelectorAll('.lw-vorlagen-liste [data-vorlage]')].map(e => e.getAttribute('data-vorlage'));
    const aus = Object.keys(d.vorlagen).filter(k => d.vorlagen[k].art !== 'zeichen' && d.vorlagen[k].ausDesign === b);
    return { l, aus, b, ersteNicht: l.findIndex(x => aus.indexOf(x) < 0), eigen: l.indexOf('aaa-eigen') }; });
  pruefe('E24: «Formatvorlagen verwalten» zeigt die Vorlagen des Designs zuerst, eine eigene Vorlage danach', !!r.b && r.aus.length >= 5 && r.ersteNicht === r.aus.length && r.eigen >= r.aus.length, r);
  await page.keyboard.press('Escape'); await warte(page, 300);

  pruefe('Keine Konsolenfehler', fehler.length === 0, fehler);
  console.log(ok + ' Prüfungen bestanden' + (schlecht ? ', ' + schlecht + ' FEHLER' : ''));
  await browser.close();
  process.exit(schlecht ? 1 : 0);
})();
