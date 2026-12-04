#!/usr/bin/env node
/* NM-01: Prüfskript für alle Lernpfad-Seitenvorlagen (59-lp-einfuegen.js, VORLAGEN).
   Legt im gebauten Werkzeug zwei Lernpfad-Dossiers an (A: mit Kopfzeile, Kernfrage und Symbolen; B: leer, ohne Symbole) und fügt in jedes
   jede Seitenvorlage über den Befehl lp.seite.neu ein. Je Vorlage wird gemessen:
     - Anzahl Bausteine .lp-defekt auf der neuen Seite (soll 0) und deren Grund (title)
     - ob man in das erste Schreibfeld der Seite tippen kann und der Text im Modell ankommt
     - ob ⌘Z (LW.rueckgaengig) die Seite wieder entfernt
     - nach Speichern und Neuladen: Seitenzahl gleich und weiterhin 0 Defekte
   Ausgabe: Tabelle auf der Konsole, Ausgang 1 bei einem Fehler.
   Aufruf: Testserver starten (sh werkzeuge/testserver.sh 8791 oder python3 -I -m http.server 8791 --directory <Projektordner>),
           dann: node werkzeuge/lp-vorlagen-pruefen.js [URL]   (Standard http://127.0.0.1:8791/neu/index.html)
   Hinweis: Das echte Dossier LS 1.05 liegt nicht im Repository; geprüft wird an selbst angelegten Dossiers ohne Design-CSS. */
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:8791/neu/index.html';

const SYM = { quelle: 'dossier', name: 'pencil' };
const t = (s) => ({ absaetze: [{ laeufe: s ? [{ text: s }] : [] }] });
const DOSSIERS = {
  'A mit Symbolen': {
    meta: { titel: 'Vorlagenprobe A' }, zonen: [{ id: 'z_teila', titel: 'Teil A' }],
    seiten: [{ id: 'p_start', vorlage: 'kapitel', modus: 'auto', zone: 'z_teila', label: 'Start', bausteine: [
      { id: 'b_kopf', art: 'kopf', props: { text: t('BKU1 | LS 9.99 Probe') } },
      { id: 'b_kq', art: 'kq', props: { text: t('Frage?'), beschriftungen: { kernfrage: t('Kernfrage') }, symbole: { symbol: SYM } } },
      { id: 'b_p', art: 'paragraph', props: { text: t('Text') } }] }]
  },
  'B leer': { meta: { titel: 'Vorlagenprobe B' }, zonen: [{ id: 'z_teila', titel: 'Teil A' }],
    seiten: [{ id: 'p_start', vorlage: 'kapitel', modus: 'auto', zone: 'z_teila', label: 'Start', bausteine: [{ id: 'b_p', art: 'paragraph', props: { text: t('Text') } }] }] }
};

(async () => {
  const browser = await chromium.launch({ args: ['--use-mock-keychain', '--password-store=basic'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.goto(URL);
  await page.waitForFunction(() => window.LW && LW.lernpfad && LW.lpEinfuegen && LW.ablage, null, { timeout: 60000 });
  await page.waitForTimeout(1000);
  const vorlagen = await page.evaluate(() => LW.lpEinfuegen.vorlagen().map((v) => v.id));
  let schlecht = 0;
  console.log('Vorlagen im Code:', vorlagen.length);
  for (const [name, studio] of Object.entries(DOSSIERS)) {
    const docId = await page.evaluate(async (studio) => {
      const d = await LW.lernpfad.ausStudio(studio, {}, studio.meta.titel);
      await LW.ablage.speichern(d); await LW.oeffne(d.id); return d.id;
    }, studio);
    await page.waitForTimeout(800);
    const zeilen = [];
    for (const vid of vorlagen) {
      const r = await page.evaluate(async (vid) => {
        const warte = (ms) => new Promise((res) => setTimeout(res, ms));
        LW.zustand.seitenId = LW.zustand.doc.seiten[0].id;
        const n0 = LW.zustand.doc.seiten.length;
        let sid; try { sid = LW.fuehreAus('lp.seite.neu', vid); } catch (e) { return { vid, fehler: 'WURF ' + e.message }; }
        await warte(400);
        if (!sid) return { vid, fehler: 'keine Seite' };
        const seiteEl = document.querySelector('#lw-seiten [data-seite="' + sid + '"]') || document.querySelector('#lw-seiten .lw-seite[data-id="' + sid + '"]');
        const wurzel = seiteEl || document;
        const def = [...wurzel.querySelectorAll('.lp-defekt')].map((d) => d.getAttribute('data-art') + ': ' + d.title);
        // Tippen im ersten Schreibfeld
        let getippt = seiteEl ? 'kein Feld' : 'Seite nicht gezeichnet';
        const feld = seiteEl && seiteEl.querySelector('[data-lp-edit]');
        const n1 = LW.zustand.doc.seiten.length;
        if (feld && !feld.getBoundingClientRect().width) getippt = '0px';   // leeres Feld ohne Design-CSS hat keine Breite: der Browser nimmt dort keine Eingabe an
        else if (feld) {
          const v0 = LW.verlaufStand().rueck;
          feld.focus();
          const abs = feld.querySelectorAll(':scope > bs-a'), ziel = abs[abs.length - 1] || feld, rg = document.createRange();   // Schreibmarke im letzten Absatz
          if (ziel.querySelector('br[data-platzhalter]') && !ziel.textContent) rg.setStart(ziel, 0); else { rg.selectNodeContents(ziel); rg.collapse(false); }
          const s = getSelection(); s.removeAllRanges(); s.addRange(rg);
          document.execCommand('insertText', false, 'Probe');
          LW.editor.syncAusDom('Tippen'); await warte(300);
          getippt = JSON.stringify(LW.zustand.doc.seiten.find((x) => x.id === sid)).indexOf('Probe') >= 0 ? 'ja' : 'NEIN';
          if (LW.verlaufStand().rueck > v0) { LW.rueckgaengig(); await warte(200); }   // nur das Tippen zurücknehmen
        }
        LW.rueckgaengig(); await warte(300);
        const n2 = LW.zustand.doc.seiten.length;
        LW.wiederholen ? LW.wiederholen() : LW.fuehreAus('bearbeiten.wiederholen'); await warte(300);
        return { vid, sid, defekt: def, getippt, neu: n1 - n0, weg: n1 - n2, gefunden: !!seiteEl };
      }, vid);
      zeilen.push(r);
    }
    // Speichern, neu laden, Defekte zählen
    await page.evaluate(() => LW.jetztSpeichern(true)); await page.waitForTimeout(1500);
    const vorher = await page.evaluate(() => LW.zustand.doc.seiten.length);
    await page.reload(); await page.waitForFunction(() => window.LW && LW.lernpfad); await page.waitForTimeout(1000);
    await page.evaluate((id) => LW.oeffne(id), docId); await page.waitForTimeout(1500);
    const nach = await page.evaluate(async () => {
      const seiten = LW.zustand.doc.seiten.length, def = [];
      for (const s of LW.zustand.doc.seiten) { LW.editor.zeige && LW.editor.zeige(s.id); await new Promise((r) => setTimeout(r, 60)); }
      document.querySelectorAll('#lw-seiten .lp-defekt').forEach((d) => def.push(d.getAttribute('data-art')));
      return { seiten, def };
    });
    console.log('\n== Dossier ' + name + ' ==');
    console.log('Vorlage              Defekte  Tippen  neu/⌘Z  Grund   (Tippen «0px»: erstes Feld leer und ohne Design-CSS 0 px breit, nicht messbar)');
    for (const z of zeilen) {
      const ok = !z.fehler && z.defekt.length === 0 && z.getippt !== 'NEIN' && z.neu === 1 && z.weg === 1;
      if (!ok) schlecht++;
      console.log((ok ? '  ' : '✗ ') + z.vid.padEnd(20) + String(z.fehler ? '-' : z.defekt.length).padEnd(9) + String(z.getippt || '-').padEnd(8) +
        (z.fehler ? '' : z.neu + '/' + z.weg).padEnd(8) + (z.fehler || z.defekt.join(' | ')));
    }
    const nachOk = nach.seiten === vorher && nach.def.length === 0;
    if (!nachOk) schlecht++;
    console.log((nachOk ? '  ' : '✗ ') + 'Neu geladen: ' + nach.seiten + ' Seiten (vorher ' + vorher + '), Defekte: ' + nach.def.length + (nach.def.length ? ' (' + nach.def.join(', ') + ')' : ''));
  }
  console.log('\nSeitenfehler (pageerror):', fehler.length ? fehler : 'keine');
  console.log(schlecht ? '\nERGEBNIS: ' + schlecht + ' Fehler' : '\nERGEBNIS: alles in Ordnung');
  await browser.close();
  process.exit(schlecht || fehler.length ? 1 : 0);
})();
