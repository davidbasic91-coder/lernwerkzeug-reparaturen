#!/usr/bin/env node
/* B5 (mit K1): Prüfung für «ein Wort für eine Sache, Klartext in Hinweisen, Warnung zur richtigen Zeit» und die Export-Prüfung.
   Prüft im gebauten Werkzeug (neu/index.html, vorher «sh pruefen.sh»):
     (a) im neuen, leeren Dokument ist die Hinweisliste leer (keine Titel-Warnung «Ohne Titel»)
     (b) der Export-Bereich zeigt die Titel-Warnung unter «Barrierefreiheit» und die Befunde der Prüfregeln unter «Prüfregeln»,
         und eine Funktion in LW.exportVerluste ergibt die Gruppe «Geht verloren» (ohne Funktion bleibt sie weg)
     (c) keine Band-Beschriftung in 14c-band-daten.js und 14e-band-kontext.js enthält «&»
     (d) die Meldungen der Prüfregeln haben keine Kürzel (Dokument und Lernpfad-Dossier)
     (e) der Rückgängig-Schritt beim Tippen im Lernpfad trägt die ersten Wörter («Tippen: «Die Zelle besteht»»)
   Aufruf: Server auf dem Projektordner (python3 -I -m http.server 8874 --directory <Ordner>), dann
           node werkzeuge/test-b5.js [URL] [Bildvorsatz]     z. B. node werkzeuge/test-b5.js http://127.0.0.1:8874/neu/index.html aenderungen/analyse-b/bilder/B5-nachher
   Mit Bildvorsatz entstehen <Vorsatz>.png (leeres Dokument mit Hinweisen), <Vorsatz>-2.png (Export), <Vorsatz>-3.png (Prüfregeln, Lernpfad). Ausgang 1 bei einem Fehler. */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const URL = process.argv[2] || 'http://127.0.0.1:8874/neu/index.html';
const BILD = process.argv[3] || null;
const WURZEL = path.resolve(__dirname, '..');
let schlecht = 0;
function pruefe(name, ok, info) { if (!ok) schlecht++; console.log((ok ? 'OK     ' : 'FEHLER ') + name + (info ? '  ' + info : '')); }
const KUERZEL = /(^|\s)(K6|O2|O|Z|W|S|P|Q|F|G|N|T|E|R|K|L|A|FALL) (Teil|Seite|Auftrag|Glossar|Lernziel|Frage)\b/;

(async () => {
  // (c) braucht keinen Browser
  const bandTexte = [];
  ['14c-band-daten.js', '14e-band-kontext.js'].forEach((f) => {
    const q = fs.readFileSync(path.join(WURZEL, 'src/js', f), 'utf8');
    const re = /\b(kurz|name|tipp):\s*'((?:[^'\\]|\\.)*)'/g; let m;
    while ((m = re.exec(q))) if (/&/.test(m[2].replace(/&&/g, ''))) bandTexte.push(f + ': ' + m[1] + ': ' + m[2]);
  });
  pruefe('(c) keine Band-Beschriftung mit «&» in 14c und 14e', bandTexte.length === 0, bandTexte.join(' | '));

  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push('pageerror ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') fehler.push('console ' + m.text()); });
  await page.goto(URL);
  await page.waitForFunction(() => window.LW && LW.projektPruefen && LW.lernpfad, null, { timeout: 60000 });
  await page.waitForTimeout(800);

  // (a) leeres Dokument
  await page.evaluate(() => LW.neu('Ohne Titel', 'dokument'));
  await page.waitForTimeout(2500);
  const leer = await page.evaluate(() => LW.hinweise.alle().map((h) => h.id + ' | ' + h.text));
  pruefe('(a) leeres Dokument: Hinweisliste leer', leer.length === 0, leer.join(' ; '));
  if (BILD) {
    await page.evaluate(() => { LW.zeigePanel('hinweise'); });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(WURZEL, BILD + '.png') });
  }

  // Dokument mit einem Auftrag ohne Verb am Anfang: Überschrift und nummerierter Schritt
  const eingefuegt = await page.evaluate(() => {
    const doc = LW.zustand.doc, r0 = doc.seiten[0].rahmen[0];
    return !!LW.aendern('Testtext', function (d) {
      const r = d.seiten[0].rahmen[0];
      const a = r.story ? LW.story.bloeckeVon(d, r.story) : r.bloecke;
      a.splice(0, a.length,
        { id: 'b_t1', typ: 'absatz', vorlage: 'u1', html: 'Aufgabe 1' },
        { id: 'b_t2', typ: 'absatz', vorlage: 'standard', html: 'Die Zelle besteht aus dem Kern.', liste: { art: 'nummer' } },
        { id: 'b_t3', typ: 'absatz', vorlage: 'standard', html: 'Zeichne den Kern.', liste: { art: 'nummer' } });
    }, r0.story ? { seiten: [doc.seiten[0].id], stories: [r0.story] } : { seiten: [doc.seiten[0].id] });
  });
  await page.waitForTimeout(1500);

  // (b) Export-Bereich
  await page.evaluate(() => LW.zeigeAnsicht('export'));
  await page.waitForTimeout(1200);
  const ex = await page.evaluate(() => {
    const h = document.querySelector('#ansicht-export .lw-ex-haupt');
    return { text: h ? h.innerText : '', gruppen: [...document.querySelectorAll('#ansicht-export [data-gruppe]')].map((g) => g.getAttribute('data-gruppe')) };
  });
  pruefe('(b) Export: Titel-Warnung steht in der Export-Prüfung', /Ohne Titel/.test(ex.text), ex.text.slice(0, 200).replace(/\n/g, ' / '));
  pruefe('(b) Export: Gruppe «Barrierefreiheit»', ex.gruppen.indexOf('Barrierefreiheit') >= 0, ex.gruppen.join(','));
  pruefe('(b) Export: gewöhnliches Dokument ohne eingeschaltete Regeln: keine Gruppe «Prüfregeln»', ex.gruppen.indexOf('Prüfregeln') < 0 && !/Der Schritt beginnt mit/.test(ex.text), ex.gruppen.join(','));
  pruefe('(b) Export: ohne Funktion keine Gruppe «Geht verloren»', ex.gruppen.indexOf('Geht verloren') < 0);
  await page.evaluate(() => { (LW.exportVerluste = LW.exportVerluste || []).push(function () { return ['Test: Dieses Element geht beim Export verloren.']; }); LW.panelSofort && LW.panelSofort(); LW.zeigeAnsicht('editor'); LW.zeigeAnsicht('export'); });
  await page.waitForTimeout(800);
  const ex2 = await page.evaluate(() => [...document.querySelectorAll('#ansicht-export [data-gruppe]')].map((g) => g.getAttribute('data-gruppe')));
  pruefe('(b) Export: Gruppe «Geht verloren» mit eingetragener Funktion', ex2.indexOf('Geht verloren') >= 0, ex2.join(','));
  await page.evaluate(() => { if (LW.exportVerluste) LW.exportVerluste.length = 0; });

  await page.evaluate(() => LW.ablage.merke('pruefregeln-laufend', true));
  await page.evaluate(() => { LW.zeigeAnsicht('editor'); LW.zeigeAnsicht('export'); });
  await page.waitForTimeout(800);
  const ex3 = await page.evaluate(() => [...document.querySelectorAll('#ansicht-export [data-gruppe]')].map((g) => g.getAttribute('data-gruppe')));
  pruefe('(b) Export: Regeln eingeschaltet: Gruppe «Prüfregeln»', ex3.indexOf('Prüfregeln') >= 0, ex3.join(','));
  await page.evaluate(() => LW.ablage.merke('pruefregeln-laufend', false));
  // (d) Meldungen im Dokument ohne Kürzel
  const dok = await page.evaluate(() => LW.regeln.pruefe(LW.zustand.doc, {}).map((x) => x.text));
  pruefe('(d) Prüfregel-Meldung im Dokument ohne Kürzel', dok.length > 0 && dok.every((t) => !KUERZEL.test(t)), dok.join(' ; '));

  // (d) und (e) Lernpfad-Dossier
  const lpText = fs.readFileSync(path.join(WURZEL, 'werkzeuge/gold/dokumente/gold-lernpfad-probe.lernwerk.json'), 'utf8');
  await page.addScriptTag({ path: path.join(WURZEL, 'werkzeuge/gold/hilfen-browser.js') });
  const lp = await page.evaluate(async (t) => {
    await GOLDH.oeffne(t);
    await new Promise((r) => setTimeout(r, 1500));
    const doc = LW.zustand.doc;
    const mach = (s) => ({ absaetze: [{ laeufe: [{ text: s }] }] });
    doc.seiten.forEach((s) => s.rahmen.forEach((r) => r.bloecke.forEach((b) => {
      if (b.typ === 'lp' && b.art === 'steps') b.props.schritte = [mach('Die Zelle besteht aus einem Kern.'), mach('Zeichne den Kern.')];
    })));
    return LW.regeln.pruefe(doc, {}).map((x) => x.regel + ' | ' + x.text);
  }, lpText);
  pruefe('(d) Lernpfad: Meldung «Auftrag n, Schritt 1: …» in Klartext', lp.some((x) => /^operator-erstes-wort \| Auftrag \d+, Schritt 1: Der Schritt beginnt mit «Die»\./.test(x)), lp.join(' ; ').slice(0, 300));
  pruefe('(d) Lernpfad: keine Meldung mit Kürzel', lp.every((x) => !KUERZEL.test(x.split(' | ')[1])), lp.filter((x) => KUERZEL.test(x.split(' | ')[1])).join(' ; '));
  await page.evaluate(() => { LW.zeigeAnsicht('editor'); LW.zeigeAnsicht('export'); });
  await page.waitForTimeout(1000);
  const exl = await page.evaluate(() => { const h = document.querySelector('#ansicht-export .lw-ex-haupt'); return { t: h ? h.innerText : '', g: [...document.querySelectorAll('#ansicht-export [data-gruppe]')].map((g) => g.getAttribute('data-gruppe')) }; });
  pruefe('(b) Export im Lernpfad-Dossier zeigt Prüfregel-Befunde', exl.g.indexOf('Prüfregeln') >= 0 && /Auftrag \d+, Schritt 1: Der Schritt beginnt mit «Die»/.test(exl.t), exl.g.join(','));
  if (BILD) await page.screenshot({ path: path.join(WURZEL, BILD + '-2.png') });
  if (BILD) {
    await page.evaluate(() => { LW.zeigeAnsicht('editor'); LW.fuehreAus('pruefregeln.zeigen'); });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(WURZEL, BILD + '-3.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // (e) Tippen im Lernpfad (zurück in den Editor, auch ohne Bilder)
  await page.evaluate(() => LW.zeigeAnsicht('editor'));
  await page.waitForTimeout(800);
  const ziel = page.locator('[data-lp-edit]:visible').first();
  const n = await ziel.count();
  if (n) {
    await ziel.click();
    await page.keyboard.type(' Die Zelle besteht aus Teilen.');
    await page.waitForTimeout(2500);
    const t = await page.evaluate(() => { const s = LW.verlaufListe().schritte; return s.length ? s[s.length - 1].titel : ''; });
    pruefe('(e) Lernpfad: Rückgängig-Schritt «Tippen» mit den ersten Wörtern', /^Tippen: «\S+( \S+){0,2}»$/.test(t), t);
  } else pruefe('(e) Lernpfad: Textfeld zum Tippen gefunden', false, 'kein [data-lp-edit]');

  pruefe('Konsole ohne Fehler', fehler.length === 0, fehler.join(' ; '));
  await browser.close();
  console.log(schlecht ? 'ROT: ' + schlecht + ' Prüfungen fehlgeschlagen' : 'GRÜN: alle Prüfungen bestanden');
  process.exit(schlecht ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
