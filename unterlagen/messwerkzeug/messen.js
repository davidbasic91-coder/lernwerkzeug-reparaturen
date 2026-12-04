// messen.js: Misst jeden Bandknopf im Modus «Original bearbeiten» je Testdatei (A wirkt / B lehnt mit Grund ab / C versagt / ? unsicher).
// AUFRUF
//   node messen.js <wt> <ausgabe> --datei a,b [--port P] [--server S] [--knopf id,id|nummer] [--von n --bis m] [--knoepfe <knoepfe.json>] [--test-dir <ordner>] [--neu] [--pruefen-alle 25]
//   node messen.js --tabelle <ausgabe>      baut <ausgabe>/matrix.md und <ausgabe>/zaehlung.md aus <ausgabe>/<datei>.json
// <wt>: Repo mit neu/index.html (http-Server auf --server wird bei Bedarf gestartet). Datei = Kurzname ohne .html im Testordner.
// ABLAUF je Datei: einmal importieren, «Original bearbeiten». Vor jedem Knopf: Rückgängig bis zum Anfang UND sha des Quelltexts = Original (sonst Neuimport).
//   Ziel anwählen (echte Mausklicks im Dokument), Knopf klicken (echter Klick über CDP; Auswahlfeld per Wert+change-Ereignis, Zahlenfeld per Tippen), Dialog mit Vorgabe bestätigen,
//   festhalten: Quelle/DOM/Oberfläche vorher-nachher, Toasts, Dialoge, Menüs, Konsolenfehler; Bildschirmfoto bei B/C/?. Nach je 25 Knöpfen und am Ende: Speichern -> Download -> sha = Original;
//   am Ende zusätzlich Seite neu laden -> Dokument aus der Bibliothek öffnen -> Download -> sha. Abweichung: «Datei beschädigt», Eingrenzung durch Halbieren.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const A = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < A.length; i++) { if (A[i].startsWith('--')) { const n = A[i].slice(2); if (['neu'].includes(n)) opt[n] = true; else opt[n] = A[++i]; } else pos.push(A[i]); }
const SCR = '/private/tmp/claude-501/s/640766300554/scratchpad/abc';
const fsx = fs;
const ZIELE = ['keins', 'wort', 'absatz', 'liste', 'ueberschrift', 'tabelle', 'link', 'bild', 'objekt'];

// ====================== Tabelle (Matrix, Zählung) ======================
if (opt.tabelle) {
  const dir = path.resolve(opt.tabelle);
  const kj = opt.knoepfe || (fs.existsSync(dir + '/knoepfe.json') ? dir + '/knoepfe.json' : SCR + '/knoepfe.json');
  const kn = JSON.parse(fs.readFileSync(kj, 'utf8')).knoepfe;
  const dateien = fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'knoepfe.json' && f !== 'laufzeit.json').map(f => ({ n: f.replace(/\.json$/, ''), j: JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')) })).filter(x => x.j && x.j.ergebnisse);
  const slugs = {}; kn.forEach((k, i) => { slugs[i] = slugKnopf(k, i); });
  const zeilen = ['| Nr | Reiter | Gruppe | Knopf (id / Beschriftung) | Art | ' + dateien.map(d => d.n).join(' | ') + ' |', '|---|---|---|---|---|' + dateien.map(() => '---').join('|') + '|'];
  const zaehl = {}; dateien.forEach(d => zaehl[d.n] = { A: 0, B: 0, C: 0, '?': 0, '–': 0 });
  const cListe = {}; dateien.forEach(d => cListe[d.n] = []);
  const qListe = {}; dateien.forEach(d => qListe[d.n] = []);
  kn.forEach((k, i) => {
    const zellen = dateien.map(d => { const e = d.j.ergebnisse[slugs[i]]; const u = e ? e.urteil : '–'; zaehl[d.n][u] = (zaehl[d.n][u] || 0) + 1; if (u === 'C') cListe[d.n].push([k, e]); if (u === '?') qListe[d.n].push([k, e]); return u + (e && e.unterart === 'nicht erreichbar' ? ' (nicht erreichbar)' : ''); });
    zeilen.push(`| ${i} | ${k.reiter} | ${k.gruppe || ''} | ${(k.elterLabel ? k.elterLabel + ' > ' : '') + (k.id ? k.id + ' / ' : '') + k.label} | ${k.art} | ${zellen.join(' | ')} |`);
  });
  fs.writeFileSync(dir + '/matrix.md', zeilen.join('\n') + '\n');
  const z = ['# Zählung', '', '| Datei | A | B | C | ? | – (nicht gemessen / nicht im Band) | Datei beschädigt |', '|---|---|---|---|---|---|---|'];
  dateien.forEach(d => z.push(`| ${d.n} | ${zaehl[d.n].A} | ${zaehl[d.n].B} | ${zaehl[d.n].C} | ${zaehl[d.n]['?']} | ${zaehl[d.n]['–']} | ${d.j.beschaedigt ? 'JA (' + d.j.beschaedigt.length + ' Hinweise)' : 'nein'} |`));
  dateien.forEach(d => {
    z.push('', `## ${d.n}: C-Liste (${cListe[d.n].length})`);
    cListe[d.n].forEach(([k, e]) => z.push(`- [${k.reiter}/${k.gruppe || ''}] ${(k.elterLabel ? k.elterLabel + ' > ' : '') + (k.id || '')} «${k.label}»: ${e.unterart || ''}${e.begruendung ? ' – ' + String(e.begruendung).slice(0, 160) : ''}`));
    z.push('', `## ${d.n}: ?-Liste (${qListe[d.n].length})`);
    qListe[d.n].forEach(([k, e]) => z.push(`- [${k.reiter}/${k.gruppe || ''}] ${(k.elterLabel ? k.elterLabel + ' > ' : '') + (k.id || '')} «${k.label}»: ${e.unterart || ''}`));
    if (d.j.dateipruefungen) { z.push('', `## ${d.n}: Dateiprüfungen`); d.j.dateipruefungen.forEach(p => z.push(`- ${p.name}: ${p.r && p.r.downloadOk ? 'sha = Original' : 'ABWEICHUNG/Fehler'}${p.r && p.r.neuDownloadSha ? '; nach Neuladen ' + (p.r.neuDownloadOk ? 'sha = Original' : 'ABWEICHUNG') : ''}${p.r && p.r.fehler ? ' (' + p.r.fehler + ')' : ''}`)); }
  });
  fs.writeFileSync(dir + '/zaehlung.md', z.join('\n') + '\n');
  console.log(z.slice(0, 4 + dateien.length).join('\n'));
  process.exit(0);
}
if (opt.nachwerten) {   // gespeicherte Ergebnisse mit den aktuellen Regeln (wirkung.js) neu beurteilen; Messdaten bleiben unberührt
  const dir = path.resolve(opt.nachwerten);
  const kn = JSON.parse(fs.readFileSync(dir + '/knoepfe.json', 'utf8')).knoepfe;
  const wk = require('./wirkung.js'); let n = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'knoepfe.json')) {
    const j = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')); if (!j.ergebnisse) continue;
    kn.forEach((k, i) => { const e = j.ergebnisse[slugKnopf(k, i)]; if (!e) return;
      if (e.urteil === '?' && /^Eintrag «.*» nicht an Stelle/.test(e.unterart) && e.elter) { e.urteilVorher = e.urteil; e.urteil = '–'; e.unterart = 'Eintrag gibt es in dieser Datei nicht (dateiabhängige Liste; nachträglich umgestuft)'; n++; }
      else if (e.urteil === '?' && /^Knopf nicht erreichbar: Knopf nicht im Reiter/.test(e.unterart) && e.art === 'Galerie-Eintrag') { e.urteilVorher = '?'; e.urteil = '–'; e.unterart = 'Eintrag gibt es in dieser Datei nicht (dateiabhängige Galerie; nachträglich umgestuft)'; n++; }
      else if ((e.urteil === '?' && /^Änderung erfolgt/.test(e.unterart) || /^falsche Wirkung/.test(e.unterart)) && e.diff) { const w = wk.pruefe(k.id, k.label, ctxVon(e, k, kn, i)); if (w === true) { e.urteilVorher = e.urteilVorher || e.urteil; e.urteil = 'A'; e.unterart = 'Quelle geändert, Sollwirkung geprüft (nachträglich)'; n++; } else if (w === false) { e.urteilVorher = e.urteilVorher || '?'; e.urteil = 'C'; e.unterart = 'falsche Wirkung (nachträglich)'; e.begruendung = 'Sollwirkung für «' + (k.elterLabel ? k.elterLabel + ' > ' : '') + (k.id || k.label) + '» nicht erfüllt: ' + String(e.diff.neu || '').slice(0, 160); n++; } } });
    fs.writeFileSync(dir + '/' + f, JSON.stringify(j, null, 1));
  }
  console.log('nachgewertet:', n); process.exit(0);
}

// Zahlenfeld vor einem «Erhöhen»-Schritt (gleiche Gruppe, nächstes Zahlenfeld davor)
function vorfeld(kn, i) {
  const k = kn[i]; if (!k || k.art !== 'Zahlenfeld-Schritt') return null;
  for (let j = i - 1; j >= 0; j--) { const x = kn[j]; if (x.reiter !== k.reiter || x.gruppe !== k.gruppe) break; if (x.art === 'Zahlenfeld') return x.label; }
  return null;
}
// Beurteilungs-Zusammenhang für wirkung.js (live und beim Nachwerten gleich aufgebaut)
function ctxVon(e, k, kn, i) {
  const d = e.diff || {};
  return { alt: d.alt || '', neu: d.umfeld || d.neu || '', umfeld: d.umfeld || '', diff: d, ziel: e.zielInfo, elter: e.elter || k.elterLabel || '', art: e.art || k.art, eingabe: e.eingabe,
    dialogEingabe: e.dialogEingabe, vorfeld: e.vorfeld || vorfeld(kn, i), z: e.zaehl, toasts: (e.toasts || []).map(t => t.text) };
}
// Dialogeingaben je Befehl: Schlüssel «id|Beschriftung», «id», «Elternmenü>Beschriftung» oder «Beschriftung» (in dieser Reihenfolge gesucht).
// schritte: je ein Dialog (der Reihe nach): felder (Array in Feldreihenfolge, null = auslassen; oder Objekt {aria-label-Teil: Wert}), fuelleLeere (leere Felder mit diesem Wert),
//   datei ('png'|'html': Dateifeld im Dialog anklicken und Testdatei wählen), klicke ([Regex-Texte von Knöpfen, vor dem Bestätigen angeklickt]), bestaetigen (Regex-Text des Knopfs, der den Dialog abschliesst).
// ziel: gewünschte Zielart statt der des Inventars. erwartet: {toast, dialog} (Regex-Texte): Wirkung zeigt sich nicht in der Quelle, sondern in Meldung/Folgedialog.
const DIALOGEINGABEN = {
  'einfuegen.panel|Einfüge-Panel öffnen': { schritte: [{ felder: ['<p>Messprobe</p>'], bestaetigen: '^Prüfen und einfügen$' }] },
  'einfuegen.panel|Bilder': { schritte: [{ datei: 'png', felder: ['Messbild'], bestaetigen: '^Bild einfügen$' }] },
  'einfuegen.panel|Diagramm': { schritte: [{ fuelleLeere: '5', bestaetigen: '^Einfügen$' }] },
  'Diagramm (Optionen)>Diagramm aus Zahlen …': { schritte: [{ fuelleLeere: '5', bestaetigen: '^Einfügen$' }] },
  'W29|Ausfüllfelder': { ziel: 'absatz', schritte: [{ bestaetigen: '^Textfeld$' }] },
  'Ausfüllfelder (Optionen)>Lerncheck-Bausteine …': { ziel: 'absatz', schritte: [{ bestaetigen: '^Textfeld$' }] },
  'Ausfüllfelder (Optionen)>Alle Ausfüllfelder …': { ziel: 'absatz', schritte: [{ bestaetigen: '^Textfeld$' }] },
  'W31|Seriendruck': { schritte: [{ felder: ['Wofür\tWie\nTest1\tTest2'], bestaetigen: '^Als neues Dokument$' }], erwartet: { toast: 'Serie: \\d+ Fassungen' } },
  'kommentar.neu': { schritte: [{ felder: ['Messprobe-Kommentar'], bestaetigen: '^Speichern$' }] },
  'P14|Video und Ton': { schritte: [{ bestaetigen: '^Adresse' }, { felder: ['https://example.org/messprobe.mp4'] }] },
  'W34|Formel': { schritte: [{ felder: ['a^2 + b^2 = c^2'], bestaetigen: '^Übernehmen$' }] },
  'Bausteine (Optionen)>Auswahl als Baustein sichern': { schritte: [{ felder: ['Messbaustein'], bestaetigen: '^Sichern$' }], erwartet: { toast: 'Baustein «Messbaustein» gesichert' } },
  'stichwort.setzen': { schritte: [{ felder: ['Messstichwort'], bestaetigen: '^Setzen$' }] },
  'pruefregeln.zeit': { schritte: [{ felder: ['45'], bestaetigen: '^Sollzeit setzen$' }] },
  'pruefregeln.lernziele': { schritte: [{ felder: ['1.1 K2 Ich kann eine Messprobe erklären.'], bestaetigen: '^Prüfen$' }], erwartet: { dialog: 'Lernziel|Abdeckung|abgedeckt|Treffer' } },
  'P6|Seiten sortieren': { schritte: [{ klicke: ['^↓$'], bestaetigen: '^Übernehmen$' }] },
  'Füllfarbe (Optionen)>Eigene Farbe …': { schritte: [{ felder: ['#1F5FAD'], bestaetigen: '^Übernehmen$' }] },
  'Schriftfarbe>Andere Farbe …': { schritte: [{ felder: { 'Hex-Farbwert': '#1F5FAD' }, bestaetigen: '^Übernehmen$' }] },
  'fassung.setzen': { schritte: [{ felder: ['lehrperson'], bestaetigen: '^Setzen$' }] },
  'seite.wasserzeichen': { schritte: [{ felder: ['Messprobe'], bestaetigen: '^Setzen$' }] },
  'Link (Optionen)>Link …': { schritte: [{ felder: ['https://example.org/messprobe'], bestaetigen: '^(Einfügen|Übernehmen|Setzen|OK|Link)' }] },
  'objektformat.neu|Tabellenformat': { ziel: 'tabelle' }, 'objektformat.neu|Zellenformat': { ziel: 'tabelle' },
  'Tabellenformat (Optionen)>Neues Format aus Auswahl': { ziel: 'tabelle' }, 'Zellenformat (Optionen)>Neues Format aus Auswahl': { ziel: 'tabelle' },
  'W22': { schritte: [{ felder: [null, 'Messprobe {titel}', null, null, 'Seite {seite} von {seiten}'] }] }
};
function dialogTabelle(k) { return DIALOGEINGABEN[(k.id || '') + '|' + k.label] || (k.id && DIALOGEINGABEN[k.id]) || DIALOGEINGABEN[(k.elterLabel || '') + '>' + k.label] || DIALOGEINGABEN[k.label] || null; }
const FELDER_JS = (felder, leer) => `(()=>{const vis=e=>e.offsetParent||getComputedStyle(e).position==='fixed';const ds=[...document.querySelectorAll('[role=dialog],.lw-dialog')].filter(vis);const d=ds[ds.length-1];if(!d)return -1;
 const fs=[...d.querySelectorAll('input,textarea,select')].filter(e=>vis(e)&&!/^(checkbox|radio|hidden|button|file|submit)$/.test(e.type));let n=0;
 const setze=(f,w)=>{if(f.tagName==='SELECT'){const o=[...f.options].find(o=>o.value===w||o.textContent.trim()===w);if(!o)return false;f.value=o.value}else{const p=Object.getOwnPropertyDescriptor((f.tagName==='TEXTAREA'?HTMLTextAreaElement:HTMLInputElement).prototype,'value');p.set.call(f,w)}
  f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));return true};
 const F=${JSON.stringify(felder === undefined ? null : felder)}, L=${JSON.stringify(leer === undefined ? null : leer)};
 if(Array.isArray(F))F.forEach((w,i)=>{if(w==null||!fs[i])return;if(setze(fs[i],w))n++});
 else if(F)Object.keys(F).forEach(k=>{const f=fs.find(e=>new RegExp(k,'i').test((e.getAttribute('aria-label')||'')+' '+(e.placeholder||'')));if(f&&setze(f,F[k]))n++});
 if(L!=null)fs.filter(e=>e.tagName!=='SELECT'&&String(e.value).trim()==='').forEach(e=>{if(setze(e,L))n++});
 return n})()`;
function slugKnopf(k, i) { return String(i).padStart(3, '0') + '-' + [k.reiter, k.gruppe || 'x', k.elterLabel ? 'm' : '', k.id || k.label, k.laufNr != null ? k.laufNr : k.idx].filter(x => x !== '' && x != null).join('.').replace(/[^A-Za-z0-9äöüÄÖÜß._-]+/g, '_').slice(0, 90); }

const oeffnen = require('./gemeinsam.js');
const wirkung = require('./wirkung.js');
const { sleep, sha } = oeffnen;
const WT = path.resolve(pos[0] || '.'), OUT = path.resolve(pos[1] || SCR + '/messung');
const PORT = +(opt.port || 9811), SERVER = +(opt.server || 9812);
const TESTDIR = opt['test-dir'] || SCR + '/testdateien';
const KNOEPFE = opt.knoepfe || SCR + '/knoepfe.json';
const DATEIEN = (opt.datei || 'lzk216-lernende').split(',');
const PRUEF_N = +(opt['pruefen-alle'] || 25);
fs.mkdirSync(OUT, { recursive: true });
const MESSBAR = ['Knopf', 'Umschalter', 'Menü-Knopf', 'Pfeil (Menü)', 'Galerie-Eintrag', 'Galerie-Öffner', 'Zahlenfeld', 'Zahlenfeld-Schritt', 'Auswahl', 'Überlauf-Knopf', 'Menüeintrag', 'Galerie-Eintrag (geöffnet)'];

const SNAP_JS = `(()=>{const hull=document.querySelector('.lw-ho');let h='';if(hull){const c=hull.cloneNode(true);c.querySelectorAll('iframe,.lw-ho-stand,.lw-ho-titel').forEach(e=>e.remove());c.querySelectorAll('[style*="--"]').forEach(e=>{[...e.style].filter(n=>n.startsWith('--')).forEach(n=>e.style.removeProperty(n));if(!e.getAttribute('style'))e.removeAttribute('style')});h=c.outerHTML}
 let x=2166136261;for(let i=0;i<h.length;i++){x^=h.charCodeAt(i);x=Math.imul(x,16777619)}
 const f=document.querySelector('.lw-ho-rahmen');
 return {ui:x>>>0,uiLen:h.length,html:h.length<400000?h:'',stand:(document.querySelector('.lw-ho-stand')||{}).textContent||'',
  pressed:[...document.querySelectorAll('#lw-band-o-inhalt [aria-pressed],#lw-band-o-inhalt [aria-checked]')].map(e=>e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')).join(''),
  rahmen:f?(f.style.cssText+'|'+Math.round(f.getBoundingClientRect().width)):'',
  toasts:[...document.querySelectorAll('.lw-toast')].map(t=>({text:(t.querySelector('.lw-toast-text')||t).textContent.trim(),art:/lw-toast--fehler/.test(t.className)?'fehler':/lw-toast--hinweis/.test(t.className)?'hinweis':'ok'}))}})()`;
const FRAMEHASH_JS = `(()=>{const s=document.documentElement.outerHTML;let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return [s.length,x>>>0]})()`;

function pngDatei() {   // winziges gültiges PNG (1x1, rot) für Dateidialoge
  const p = OUT + '/test.png';
  if (!fs.existsSync(p)) fs.writeFileSync(p, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
  return p;
}
async function serverSicher() {
  try { const r = await fetch(`http://127.0.0.1:${SERVER}/neu/index.html`, { method: 'HEAD' }); if (r.ok) return null; } catch (e) {}
  const lg = fs.openSync(OUT + '/server-' + SERVER + '.log', 'a');
  const p = spawn('python3', ['-m', 'http.server', String(SERVER), '--bind', '127.0.0.1'], { cwd: WT, stdio: ['ignore', lg, lg] });
  await sleep(1200); return p;
}
function diffTexte(a, b) {
  if (a === b) return { gleich: true };
  let p = 0; const m = Math.min(a.length, b.length); while (p < m && a.charCodeAt(p) === b.charCodeAt(p)) p++;
  let s = 0; while (s < m - p && a.charCodeAt(a.length - 1 - s) === b.charCodeAt(b.length - 1 - s)) s++;
  return { gleich: false, ab: p, ende: s, alt: a.slice(p, a.length - s), neu: b.slice(p, b.length - s), altLen: a.length - s - p, neuLen: b.length - s - p, umfeld: b.slice(Math.max(0, p - 60), Math.min(b.length, b.length - s + 60)) };
}

async function frisch(datei, name) {   // Werkzeug neu laden und Datei importieren
  const W = await oeffnen({ datei: TESTDIR + '/' + datei + '.html', name, port: PORT, server: SERVER, out: OUT, pfad: opt.pfad });
  if (W.setupFehler) return W;
  W.basisFehler = W.fehler().length; W.fehlerAb = W.basisFehler;
  W.neustartNoetig = false;
  return W;
}

// ---------- Ziel sichern ----------
async function verfuegbar(W, z) { if (z === 'keins') return true; if (W._anz && W._anz[z] !== undefined) return W._anz[z]; W._anz = W._anz || {}; W._anz[z] = (await W.zielAnzahl(z)) > 0; return W._anz[z]; }
async function sichereZiel(W, z) {
  // z: gewünschte Zielart; Rückgabe {art, ok, info}
  const wahl = await W.evalJs('(()=>{const w=LW.hoOriginal.wahl();return w&&w.q?{q:w.q,tag:w.tag}:null})()');
  if (z === 'keins') { const ok = await W.keinZiel(); return { art: 'keins', ok: true, geleert: ok, wahl: wahl && !ok ? wahl : null }; }
  let r = await W.zielWaehlen(z, 0);
  if (!r.ok) r = await W.zielWaehlen(z, 4);
  if (!r.ok) r = await W.zielWaehlen(z, 9);
  return { art: z, ok: r.ok, info: r };
}

// ---------- Knopf finden / bedienen ----------
async function reiterBereit(W, k) {
  await W.reiter('start'); await W.reiter('ansicht');
  const ok = await W.reiter(k.reiter);
  return ok;
}
async function findeKnopf(W, k) {
  if (!(await reiterBereit(W, k))) return { fehlt: 'Reiter «' + k.reiter + '» nicht da' };
  const l = await W.scanTab(); if (!l) return { fehlt: 'Band nicht lesbar' };
  const c = l.find(x => x.schluessel === k.schluessel && !x.imUeberlauf) || l.find(x => x.schluessel === k.schluessel);
  if (!c) return { fehlt: 'Knopf nicht im Reiter «' + k.reiter + '» (Ziel/Datei)' };
  return { c };
}
async function oeffneElter(W, k, kn) {
  const e = kn.find(x => x.schluessel === k.elter);
  if (!e) return { fehlt: 'Elternknopf fehlt im Inventar' };
  const f = await findeKnopf(W, e); if (f.fehlt) return f;
  if (f.c.gesperrt) return { fehlt: 'Elternknopf gesperrt', gesperrt: true, c: f.c };
  await W.mouse(f.c.rect[0] + f.c.rect[2] / 2, f.c.rect[1] + f.c.rect[3] / 2); await sleep(700);
  return { ok: true };
}
async function shot(W, pfad) {
  try { const r = await W.send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(path.dirname(pfad), { recursive: true }); fs.writeFileSync(pfad, Buffer.from(r.data, 'base64')); return path.basename(pfad); } catch (e) { return null; }
}
async function dialogBehandeln(W, rec, dir, slug, tab) {
  for (let n = 0; n < 3; n++) {
    const ov = await W.overlays(); if (!ov.dialoge.length) break;
    const d = ov.dialoge[ov.dialoge.length - 1];
    rec.dialoge.push(d);
    if (n === 0 && !rec.fotoDialog) rec.fotoDialog = await shot(W, dir + '/' + slug + '-dialog.png');
    const st = tab && tab.schritte && tab.schritte[n];
    if (st) {   // Eingaben aus der Tabelle «Dialogeingaben je Befehls-Id»
      if (st.felder !== undefined || st.fuelleLeere !== undefined) {
        const nf = await W.evalJs(FELDER_JS(st.felder, st.fuelleLeere)); rec.dialogFelderGesetzt = (rec.dialogFelderGesetzt || 0) + (nf > 0 ? nf : 0);
        if (Array.isArray(st.felder) && st.felder.some(x => x != null) && !rec.dialogEingabe) rec.dialogEingabe = st.felder.filter(x => x != null);
        else if (st.felder && !Array.isArray(st.felder) && !rec.dialogEingabe) rec.dialogEingabe = Object.values(st.felder);
        await sleep(200);
      }
      if (st.datei) {
        const fp = await W.mitte(`(()=>{const ds=[...document.querySelectorAll('[role=dialog],.lw-dialog')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed');const d=ds[ds.length-1];return d&&d.querySelector('input[type=file]')})()`);
        if (fp) { await W.mouse(fp.x, fp.y); await sleep(700); await dateiDialog(W, rec); }
      }
      for (const re of st.klicke || []) {
        const bp = await W.mitte(`(()=>{const ds=[...document.querySelectorAll('[role=dialog],.lw-dialog')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed');const d=ds[ds.length-1];return d&&[...d.querySelectorAll('button')].find(b=>b.offsetParent&&new RegExp(${JSON.stringify(re)}).test(b.textContent.trim()))})()`);
        if (bp) { await W.mouse(bp.x, bp.y); await sleep(400); }
      }
      if (st.bestaetigen) {
        const bp = await W.mitte(`(()=>{const ds=[...document.querySelectorAll('[role=dialog],.lw-dialog')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed');const d=ds[ds.length-1];return d&&[...d.querySelectorAll('button')].find(b=>b.offsetParent&&b.getAttribute('aria-disabled')!=='true'&&!b.disabled&&new RegExp(${JSON.stringify(st.bestaetigen)}).test(b.textContent.trim()))})()`);
        if (bp) { rec.dialogBestaetigt = true; rec.dialogMitTabelle = true; await W.mouse(bp.x, bp.y); await sleep(900); await W.ruhig(500, 8000); await dateiDialog(W, rec); continue; }
      }   // ohne passenden Bestätigungsknopf: Standardbestätigung unten
    }
    const info = /noch nicht verfügbar|nicht gebaut|nicht übertragbar|nicht geplant|gilt nur/i.test(d.text);
    if (info) { rec.dialogGrund = d.text; await W.key('Escape'); await sleep(400); break; }
    // bestätigen: «haupt»-Knopf oder erster Knopf, der nicht abbricht
    const b = await W.mitte(`(()=>{const ds=[...document.querySelectorAll('[role=dialog],.lw-dialog')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed');const d=ds[ds.length-1];if(!d)return null;const bs=[...d.querySelectorAll('.lw-dialog-fuss button,.lw-knopf')].filter(b=>b.offsetParent&&b.getAttribute('aria-disabled')!=='true'&&!b.disabled);return bs.find(b=>/lw-knopf--haupt/.test(b.className))||bs.find(b=>!/Abbrechen|Schliessen|Nein|Zurück|Später/i.test(b.textContent))||null})()`);
    if (!b) { rec.dialogNurInfo = true; await W.key('Escape'); await sleep(400); break; }
    rec.dialogBestaetigt = true;
    await W.mouse(b.x, b.y); await sleep(900); await W.ruhig(500, 8000);
    await dateiDialog(W, rec);
  }
}
async function dateiDialog(W, rec) {   // Dateidialog des Browsers (Bild/HTML wählen)
  const fc = W.ev.filter(e => e.method === 'Page.fileChooserOpened');
  const n = rec._fc || 0;
  if (fc.length > n) {
    rec._fc = fc.length; rec.dateidialog = true;
    try {
      const acc = await W.evalJs(`(window.__fi&&window.__fi.accept)||''`);
      const f = /image/.test(acc) ? pngDatei() : TESTDIR + '/lzk216-lernende.html';
      await W.waehleDatei(f, fc[fc.length - 1]); rec.dateiGewaehlt = path.basename(f); await sleep(1500); await W.ruhig(600, 10000);
    } catch (e) { rec.dateidialogFehler = e.message.slice(0, 120); }
  }
}
async function bedienen(W, k, c, rec) {
  const mitte = [c.rect[0] + c.rect[2] / 2, c.rect[1] + c.rect[3] / 2];
  if (k.art === 'Auswahl') {
    const r = await W.evalJs(`(()=>{const s=[...document.querySelectorAll('#lw-band-o-inhalt select')].find(x=>(x.getAttribute('aria-label')||'')===${JSON.stringify(k.label)});if(!s)return null;const o=[...s.options].find(o=>o.value!==s.value);if(!o)return {keine:1};s.value=o.value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));return {wert:o.textContent.trim()}})()`);
    rec.eingabe = r; return;
  }
  if (k.art === 'Zahlenfeld') {
    await W.mouse(mitte[0], mitte[1]); await sleep(200);
    const v = await W.evalJs(`(()=>{const i=document.activeElement;if(!i||i.tagName!=='INPUT')return null;const a=parseFloat(String(i.value).replace(',','.'));i.select();return {alt:i.value,neu:String(isNaN(a)?12:a+2)}})()`);
    if (!v) { rec.eingabe = { fehler: 'Feld nicht im Fokus' }; return; }
    await W.tippe(v.neu); await sleep(150); await W.key('Enter'); rec.eingabe = v; return;
  }
  await W.mouse(mitte[0], mitte[1]);
}

// ---------- Einen Knopf messen ----------

// Galeriekachel im Band verdeckt (Streifen kürzer als die Liste): erst in Sicht scrollen, sonst die Galerie aufklappen («Alle … anzeigen») und die gleichnamige Kachel dort anklicken.
async function galerieZugang(W, k) {
  const el = `[...document.querySelectorAll('#lw-band-o-inhalt .lw-katalog-kachel')].find(b=>((b.getAttribute('aria-label')||b.getAttribute('data-tipp')||b.textContent||'').replace(/\\s+/g,' ').trim().slice(0,80))===${JSON.stringify(k.label)})`;
  await W.evalJs(`(()=>{const b=${el};if(b)b.scrollIntoView({block:'nearest',inline:'center'});return !!b})()`); await sleep(350);
  const p = await W.mitte(`(()=>{const b=${el};return b&&b.getClientRects().length&&b.getBoundingClientRect().width>0?b:null})()`);
  if (p) return { via: 'in Sicht gescrollt', x: p.x, y: p.y };
  const auf = await W.mitte(`(()=>{const b=${el};const r=b&&b.closest('.lw-katalog');return r?r.querySelector('.lw-katalog-auf'):null})()`);
  if (!auf) return { fehlt: 'Kachel verdeckt, kein Galerie-Öffner gefunden' };
  await W.mouse(auf.x, auf.y); await sleep(800);
  const name = k.label.replace(/\s*\([^()]*Pt\.\)\s*$/, '');
  const t = await W.mitte(`[...document.querySelectorAll('.lw-katalog-galerie .lw-katalog-kachel, .lw-katalog-galerie button')].filter(b=>b.getClientRects().length).find(b=>{const n=((b.querySelector('.lw-katalog-name')||b).textContent||'').replace(/\\s+/g,' ').trim();return n===${JSON.stringify(name)}||n==='AaBbCc'+${JSON.stringify(name)}})`);
  if (!t) { await W.zu(); return { fehlt: 'Galerie aufgeklappt, Kachel «' + name + '» dort nicht gefunden' }; }
  return { via: 'Galerie aufgeklappt', x: t.x, y: t.y };
}
async function messe(W, k, kn, nr, ordner, datei) {
  const slug = slugKnopf(k, nr); const t0 = Date.now();
  const rec = { nr, slug, datei, id: k.id, reiter: k.reiter, gruppe: k.gruppe, label: k.label, art: k.art, elter: k.elterLabel || null, dialoge: [], toasts: [], fehler: [], urteil: '?', unterart: '', begruendung: '' };
  try {
    // 1 am Anfang?
    if (!(await W.beginnPruefen())) { rec.neuImport = true; return { rec, neustart: true, grund: 'nicht am Anfang' }; }
    await W.toastsLeeren(); await W.zu();
    // 2 Ziel wählen: gewünschtes zuerst, dann die übrigen vorhandenen, bis der Knopf frei ist
    const dt0 = dialogTabelle(k), wunsch = dt0 && dt0.ziel && ZIELE.includes(dt0.ziel) ? dt0.ziel : ZIELE.includes(k.ziel) ? k.ziel : 'wort';
    const reihe = [wunsch, ...['wort', 'absatz', 'liste', 'tabelle', 'bild', 'objekt'].filter(z => z !== wunsch)];
    let ziel = null, f = null, versucht = [];
    for (const z of reihe) {
      if (!(await verfuegbar(W, z))) continue;
      const s = await sichereZiel(W, z); versucht.push(z + (s.ok ? '' : '(nicht gewählt)'));
      if (!s.ok) continue; ziel = s;
      if (k.elter) { rec.elterZiel = z; break; }   // Menüeinträge: Ziel des Elternknopfs
      f = await findeKnopf(W, k);
      if (f.c && !f.c.gesperrt) break;
      if (k.ziel === 'nie frei in den geprüften Zielen' || !(f.c)) { if (z === wunsch) { /* weiter probieren */ } }
    }
    rec.vorfeld = vorfeld(kn, nr); rec.zielVersuche = versucht; rec.ziel = ziel ? ziel.art : null; rec.zielInfo = ziel && ziel.info ? { tag: ziel.info.tag, text: ziel.info.text, wort: ziel.info.wort } : null;
    if (!ziel) { rec.urteil = '?'; rec.unterart = 'kein Ziel wählbar'; rec.begruendung = 'In dieser Datei liess sich kein Ziel (' + versucht.join(',') + ') anwählen.'; return { rec }; }
    if (!k.elter) { f = await findeKnopf(W, k); }
    // 3 Zustand vorher
    const quelleV = await W.quelle(), hv = await W.fev(FRAMEHASH_JS), sv = await W.evalJs(SNAP_JS);
    const selV = await W.evalJs(`(()=>{const w=LW.hoOriginal.wahl();return w&&w.q?{q:w.q,tag:w.tag}:null})()`);
    rec.zielWahl = selV;
    W.fehlerMark(); const jsV = (W.jsDialoge || []).length; rec._fc = W.ev.filter(e => e.method === 'Page.fileChooserOpened').length;
    let c = f && f.c;
    // Menüeintrag: Eltern öffnen und Eintrag finden
    if (k.elter) {
      const o = await oeffneElter(W, k, kn);
      if (o.fehlt) { rec.urteil = o.gesperrt ? 'B' : '?'; rec.unterart = 'Elternknopf: ' + o.fehlt; rec.begruendung = o.gesperrt ? (o.c.grund || o.c.tipp || '') : o.fehlt; rec.foto = await shot(W, ordner + '/' + slug + '.png'); await W.zu(); return { rec }; }
      const ov = await W.overlays(); const m = ov.menues[ov.menues.length - 1];
      const g = !m ? ov.galerien[ov.galerien.length - 1] : null;
      const liste = m ? m.eintraege : g ? g.eintraege : null;
      if (!liste) { rec.urteil = '?'; rec.unterart = 'Menü öffnet sich nicht (mehr)'; rec.foto = await shot(W, ordner + '/' + slug + '.png'); await W.zu(); return { rec }; }
      const e = liste[k.laufNr];
      if (!e && !liste.some(x => x.text === k.label) || (e && e.text !== k.label && !liste.some(x => x.text === k.label))) { rec.urteil = '–'; rec.unterart = 'Eintrag «' + k.label + '» gibt es in dieser Datei nicht (dateiabhängige Liste)'; await W.zu(); return { rec }; }
      if (!e || e.text !== k.label) { rec.urteil = '?'; rec.unterart = 'Eintrag «' + k.label + '» nicht an Stelle ' + k.laufNr + ' (Menü ist zustandsabhängig)'; rec.foto = await shot(W, ordner + '/' + slug + '.png'); await W.zu(); return { rec }; }
      rec.gesperrtVorher = !!e.gesperrt; rec.grundAttr = e.grund || '';
      const p = await W.mitte(m ? `[...document.querySelectorAll('.lw-menu')].filter(x=>x.offsetParent||getComputedStyle(x).position==='fixed').pop().querySelectorAll('.lw-menu-eintrag')[${k.laufNr}]` : `[...[...document.querySelectorAll('.lw-katalog-galerie')].filter(x=>x.getClientRects().length).pop().querySelectorAll('button')].filter(b=>b.getClientRects().length)[${k.laufNr}]`);
      if (!p) { rec.urteil = '?'; rec.unterart = 'Eintrag nicht anklickbar'; await W.zu(); return { rec }; }
      await W.mouse(p.x, p.y);
    } else {
      if ((f.fehlt || !c) && k.art === 'Galerie-Eintrag' && /nicht im Reiter/.test(f.fehlt || '')) { rec.urteil = '–'; rec.unterart = 'Eintrag gibt es in dieser Datei nicht (dateiabhängige Galerie)'; return { rec }; }
      if (f.fehlt || !c) { rec.urteil = '?'; rec.unterart = 'Knopf nicht erreichbar: ' + (f.fehlt || ''); rec.foto = await shot(W, ordner + '/' + slug + '.png'); return { rec }; }
      let gz = null;
      if (!c.sichtbar && k.art === 'Galerie-Eintrag') { gz = await galerieZugang(W, k); if (gz.fehlt) { rec.galerieZugang = gz.fehlt; gz = null; } }
      if (!c.sichtbar && !gz) { rec.urteil = '?'; rec.unterart = 'Knopf im Band nicht sichtbar'; rec.foto = await shot(W, ordner + '/' + slug + '.png'); await W.zu(); return { rec }; }
      rec.gesperrtVorher = !!c.gesperrt; rec.grundAttr = c.grund || ''; rec.tipp = c.tipp || ''; rec.hoGrund = !!c.hoGrund;
      if (gz) { rec.viaGalerie = gz.via; await W.mouse(gz.x, gz.y); } else await bedienen(W, k, c, rec);
    }
    // 4 abwarten, Dialoge, Dateidialog
    await sleep(800); await W.ruhig(450, 10000);
    await dateiDialog(W, rec);
    const ovN = await W.overlays();
    rec.menue = ovN.menues.map(m => m.eintraege.map(x => x.text)); rec.galerie = ovN.galerien.map(g => g.eintraege.length); rec.popups = ovN.pops;
    rec.toasts = (await W.evalJs(SNAP_JS)).toasts;
    { const dt = dialogTabelle(k); if (dt && dt.erwartet) rec.erwartet = dt.erwartet; }
    const hatDialog = ovN.dialoge.length > 0;
    if (hatDialog) await dialogBehandeln(W, rec, ordner, slug, dialogTabelle(k));
    await sleep(300); await W.ruhig(400, 10000);
    // 5 nachher
    const quelleN = await W.quelle(), hn = await W.fev(FRAMEHASH_JS).catch(() => null), sn = await W.evalJs(SNAP_JS);
    rec.toasts = [...new Map([...rec.toasts, ...sn.toasts].map(t => [t.text, t])).values()];
    rec.quelleGeaendert = quelleN !== quelleV;
    rec.domGeaendert = !!(hv && hn && (hv[0] !== hn[0] || hv[1] !== hn[1]));
    rec.uiGeaendert = sv.ui !== sn.ui || sv.pressed !== sn.pressed || sv.rahmen !== sn.rahmen;
    rec.standNachher = sn.stand;
    if (rec.uiGeaendert && sv.html && sn.html) { const ud = diffTexte(sv.html, sn.html); if (!ud.gleich) rec.uiDiff = { alt: ud.alt.slice(0, 200), neu: ud.neu.slice(0, 200), umfeld: ud.umfeld.slice(0, 200) }; }
    rec.fehler = W.neueFehler().map(x => x.slice(0, 300));
    rec.jsDialoge = (W.jsDialoge || []).slice(jsV);
    const d = diffTexte(quelleV, quelleN);
    if (!d.gleich) rec.diff = { ab: d.ab, altLen: d.altLen, neuLen: d.neuLen, alt: d.alt.slice(0, 1500), neu: d.neu.slice(0, 1500), umfeld: d.umfeld.slice(0, 1600) };
    {   // Zählungen (Quelle neu minus alt) für Regeln in wirkung.js: Seiten, Tabellen, Kopf-/Fusszeilen-Elemente, Eingabetexte
      const ZN = { page: 'class="page"', table: '<table', tr: '<tr', td: '<td', img: '<img', svg: '<svg', ul: '<ul', ol: '<ol', li: '<li', a: '<a ', 'data-lw-kopffuss': 'data-lw-kopffuss', 'data-lw-kette': 'data-lw-kette', 'data-lw-seite': 'data-lw-seite', 'data-lw-objektformat': 'data-lw-objektformat' };
      const cnt = (t, n) => t.split(n).length - 1; rec.zaehl = {};
      for (const [nm, sub] of Object.entries(ZN)) { const z = cnt(quelleN, sub) - cnt(quelleV, sub); if (z) rec.zaehl[nm] = z; }
      if (rec.dialogEingabe && rec.dialogEingabe[0]) { const t = String(rec.dialogEingabe[0]); rec.zaehl.eingabe0 = cnt(quelleN, t) - cnt(quelleV, t); }
    }
    // 6 Urteil
    const u = urteil(rec, d, k, selV);
    Object.assign(rec, u);
    if (rec.urteil !== 'A') rec.foto = await shot(W, ordner + '/' + slug + '.png');
    // 7 aufräumen: Menüs/Dialoge zu, Oberfläche zurück, Rückgängig bis Anfang
    await W.zu(); await W.toastsLeeren();
    if (rec.uiGeaendert && !rec.quelleGeaendert && (k.art === 'Umschalter' || /ansicht/.test(k.reiter))) {   // Anzeige-Schalter: zurückschalten
      const f2 = await findeKnopf(W, k);
      if (f2.c && !f2.c.gesperrt) { await W.mouse(f2.c.rect[0] + f2.c.rect[2] / 2, f2.c.rect[1] + f2.c.rect[3] / 2); await sleep(800); await W.ruhig(400, 6000); await W.zu(); }
      const s3 = await W.evalJs(SNAP_JS); if (s3.pressed !== sv.pressed || s3.rahmen !== sv.rahmen) { rec.ansichtNichtZurueck = true; W.neustartNoetig = true; }
    } else if (rec.uiGeaendert && !rec.quelleGeaendert) { await W.key('Escape'); await sleep(300); const s3 = await W.evalJs(SNAP_JS); if (s3.rahmen !== sv.rahmen || s3.pressed !== sv.pressed) { rec.ansichtNichtZurueck = true; W.neustartNoetig = true; } }
    const z = await W.zurueckBisAnfang(40);
    rec.rueckgaengig = { klicks: z.klicks, amAnfang: z.amAnfang, shaOk: z.sha === W.S0 };
    if (!z.amAnfang || z.sha !== W.S0) { rec.beschaedigtRueckgaengig = true; rec.urteil = 'C'; rec.unterart = 'Datei beschädigt: Rückgängig stellt das Original nicht her'; rec.begruendung = (rec.begruendung ? rec.begruendung + ' | ' : '') + 'nach ' + z.klicks + ' Rückgängig sha ≠ Original'; W.neustartNoetig = true; }
  } catch (e) {
    rec.urteil = '?'; rec.unterart = 'Messfehler: ' + e.message.slice(0, 200); rec.messfehler = true;
    try { rec.foto = await shot(W, ordner + '/' + slug + '.png'); await W.zu(); } catch (x) {}
    W.neustartNoetig = true;
  }
  rec.ms = Date.now() - t0;
  return { rec };
}

const FEHLTEXT = /ging nicht|geht gerade nicht|TypeError|ReferenceError|undefined|\[object|Ausnahme|unerwartet|Fehler beim|nicht lesbar/i;
function urteil(r, d, k, sel) {
  const ts = r.toasts.map(t => t.text);
  if (r.fehler.length) return { urteil: 'C', unterart: 'Konsolenfehler/Ausnahme', begruendung: r.fehler[0] };
  if (ts.some(t => FEHLTEXT.test(t))) return { urteil: 'C', unterart: 'allgemeine Fehlermeldung statt Grund', begruendung: ts.find(t => FEHLTEXT.test(t)) };
  if (r.jsDialoge && r.jsDialoge.length && !r.quelleGeaendert) return { urteil: '?', unterart: 'Browser-Dialog (' + r.jsDialoge[0].typ + ')', begruendung: r.jsDialoge[0].text };
  if (r.gesperrtVorher) {
    if (r.quelleGeaendert) return { urteil: '?', unterart: 'gesperrter Knopf hat trotzdem geändert', begruendung: '' };
    const grund = [r.grundAttr, ...ts, r.dialogGrund].filter(Boolean).join(' | ') || r.tipp;
    const hatGrund = !!(r.grundAttr || ts.length || r.dialogGrund || (r.hoGrund && r.tipp));
    if (hatGrund) return { urteil: 'B', unterart: r.grundAttr ? 'gesperrt mit Grund' + (ts.length ? ' + Meldung' : '') : 'Meldung mit Grund', begruendung: grund };
    return { urteil: 'C', unterart: 'gesperrt ohne sichtbaren Grund', begruendung: 'aria-disabled ohne aria-description/data-lw-ho-grund, keine Meldung beim Klick' };
  }
  if (r.quelleGeaendert) {
    const ctx = { alt: d.alt || '', neu: (d.umfeld || d.neu || ''), umfeld: d.umfeld || '', ziel: r.zielInfo, diff: d, elter: r.elter || '', art: r.art, eingabe: r.eingabe, dialogEingabe: r.dialogEingabe, vorfeld: r.vorfeld, z: r.zaehl, toasts: ts };
    const w = wirkung.pruefe(k.id, k.label, ctx);
    if (w === true) return { urteil: 'A', unterart: 'Quelle geändert, Sollwirkung geprüft', begruendung: '' };
    if (w === false) return { urteil: 'C', unterart: 'falsche Wirkung', begruendung: 'Sollwirkung für «' + k.id + '» nicht im geänderten Stück: ' + (d.neu || '').slice(0, 160) };
    return { urteil: '?', unterart: 'Änderung erfolgt, Sollwirkung nicht automatisch prüfbar', begruendung: (d.neu || '').slice(0, 160) };
  }
  if (r.dialoge.length) {
    if (r.dialogGrund) return { urteil: 'B', unterart: 'Dialog mit Grund', begruendung: r.dialogGrund };
    const ew = r.erwartet;   // Wirkung zeigt sich in Meldung/Folgedialog (Tabelle «Dialogeingaben»)
    if (ew && r.dialogBestaetigt) {
      if (ew.toast && ts.some(t => new RegExp(ew.toast).test(t))) return { urteil: 'A', unterart: 'Dialog mit Eingabe bestätigt, erwartete Meldung da', begruendung: ts.join(' | ') };
      if (ew.dialog && r.dialoge.slice(1).some(x => new RegExp(ew.dialog, 'i').test(x.text || ''))) return { urteil: 'A', unterart: 'Dialog mit Eingabe bestätigt, erwarteter Folgedialog da', begruendung: r.dialoge.map(x => x.titel).join(' / ') };
    }
    if (r.dialogBestaetigt && !r.uiGeaendert && !r.domGeaendert) return { urteil: '?', unterart: 'Dialog bestätigt, aber keine Änderung', begruendung: r.dialoge.map(x => x.titel).join(' / ') + (r.dialogMitTabelle ? ' [mit Eingabe aus Tabelle]' : '') };
    return { urteil: 'A', unterart: r.dialogBestaetigt ? 'Dialog bestätigt, Anzeige ändert sich' : 'Dialog zeigt Inhalt', begruendung: r.dialoge.map(x => x.titel).join(' / ') };
  }
  if (r.menue && r.menue.length && r.menue[0].length) return { urteil: 'A', unterart: 'öffnet Menü (' + r.menue[0].length + ' Einträge)', begruendung: '' };
  if (r.galerie && r.galerie.length && r.galerie[0]) return { urteil: 'A', unterart: 'öffnet Galerie (' + r.galerie[0] + ' Einträge)', begruendung: '' };
  if (r.menue && r.menue.length) return { urteil: 'C', unterart: 'leeres Menü', begruendung: '' };
  if (r.uiGeaendert || r.domGeaendert) return { urteil: 'A', unterart: r.domGeaendert ? 'Anzeige im Dokument ändert sich' : 'Oberfläche/Panel ändert sich', begruendung: ts.join(' | ') };
  if (ts.length) {
    const art = (r.toasts[0] || {}).art;
    return { urteil: art === 'ok' ? '?' : 'B', unterart: art === 'ok' ? 'Erfolgsmeldung ohne erkennbare Änderung' : 'Meldung mit Grund', begruendung: ts.join(' | ') };
  }
  return { urteil: 'C', unterart: 'keine Wirkung ohne Meldung', begruendung: '' };
}

// ====================== Lauf je Datei ======================
async function eineDatei(datei, kn, liste) {
  const ordner = OUT + '/' + datei; fs.mkdirSync(ordner, { recursive: true });
  const J = OUT + '/' + datei + '.json';
  let out = fs.existsSync(J) && !opt.neu ? JSON.parse(fs.readFileSync(J, 'utf8')) : null;
  if (!out) out = { datei, start: new Date().toISOString(), ergebnisse: {}, dateipruefungen: [], laufzeitMs: {}, imports: 0 };
  const save = () => fs.writeFileSync(J, JSON.stringify(out, null, 1));
  const log = s => { const t = new Date().toISOString().slice(11, 19) + ' ' + datei + ' ' + s; console.log(t); fs.appendFileSync(OUT + '/lauf.log', t + '\n'); };
  const todo = liste.filter(([k, nr]) => opt.neu || !out.ergebnisse[slugKnopf(k, nr)] || out.ergebnisse[slugKnopf(k, nr)].messfehler);
  log(`${liste.length} Knöpfe in der Auswahl, ${todo.length} zu messen`);
  let W = null, seitPruefung = [], imports = 0;
  const start = async () => { if (W) { try { await W.stop(); } catch (e) {} await sleep(2000); } W = await frisch(datei, 'm-' + datei); imports++; out.imports = (out.imports || 0) + 1; if (W.setupFehler) throw new Error('Import: ' + W.setupFehler); seitPruefung = []; };
  const pruefung = async (name, neuLaden) => {
    const r = await W.dateiPruefung(name, neuLaden); out.dateipruefungen.push({ name, nach: seitPruefung.map(x => x.nr), r }); save();
    log(`Dateiprüfung ${name}: ${r.downloadOk ? 'sha = Original' : 'ABWEICHUNG ' + (r.fehler || '')}${r.neuDownloadSha ? ', nach Neuladen ' + (r.neuDownloadOk ? 'sha = Original' : 'ABWEICHUNG') : ''}`);
    return r;
  };
  try {
    await start();
    out.quelleGleichDatei = W.quelleGleichDatei; out.shaOriginal = W.S0; out.bytes = W.ORIG.length;
    // Erreichbarkeit der nur im Code vorhandenen Teile: je Ziel alle Reiter lesen (gemessen, nicht angenommen)
    if (!out.erreichbar || opt.neu) {
      const ids = new Set(), reiter = new Set(), zust = {};
      for (const z of ['keins', 'wort', 'absatz', 'liste', 'tabelle', 'bild', 'objekt']) {
        if (!(await verfuegbar(W, z))) continue;
        const sz = await sichereZiel(W, z); if (!sz.ok) continue; zust[z] = true;
        await W.reiter('start'); await W.reiter('ansicht');
        for (const t of await W.reiterListe()) { reiter.add(t.id); if (!(await W.reiter(t.id))) continue; for (const c of (await W.scanTab()) || []) if (c.id) ids.add(c.id); }
      }
      out.erreichbar = { ids: [...ids], reiter: [...reiter], ziele: Object.keys(zust) };
      if (!(await W.beginnPruefen())) await start();
    }
    for (const [k, nr] of kn.map((k, nr) => [k, nr]).filter(([k]) => k.sichtbarImBand === false)) {
      const sl = slugKnopf(k, nr), idDa = k.id && (k.idArt === 'befehl' || k.idArt === 'funktion') && out.erreichbar.ids.includes(k.id);
      out.ergebnisse[sl] = { nr, slug: sl, datei, id: k.id, reiter: k.reiter, gruppe: k.gruppe, label: k.label, art: k.art,
        urteil: idDa ? '?' : 'C', unterart: idDa ? 'im Code ausserhalb des Inventars, erscheint aber in dieser Datei' : 'nicht erreichbar',
        begruendung: idDa ? '' : (k.grundUnsichtbar || '') + ' | Reiter in dieser Datei: ' + out.erreichbar.reiter.join(',') };
    }
    save();
    let n = 0;
    for (const [k, nr] of todo) {
      if (W.neustartNoetig) { log('Neuimport (Zustand nicht sauber)'); await start(); }
      const ts = Date.now();
      let res;
      try { res = await Promise.race([messe(W, k, kn, nr, ordner, datei), new Promise((_, rej) => setTimeout(() => rej(new Error('HAENGT')), 150000))]); }
      catch (e) {
        if (e.message !== 'HAENGT') throw e;
        res = { rec: { nr, slug: slugKnopf(k, nr), datei, id: k.id, reiter: k.reiter, gruppe: k.gruppe, label: k.label, art: k.art, elter: k.elterLabel || null, dialoge: [], toasts: [], fehler: [], urteil: 'C', unterart: 'hängt: Werkzeug antwortet nach 150 s nicht mehr', begruendung: 'kein Ergebnis, Chrome musste neu gestartet werden', haengt: true } };
        W.neustartNoetig = true; log('HÄNGT bei ' + nr + ' ' + k.label);
      }
      if (res.neustart) { log(`Neuimport vor ${nr} (${res.grund})`); await start(); res = await messe(W, k, kn, nr, ordner, datei); }
      const rec = res.rec; out.ergebnisse[rec.slug] = rec; fs.writeFileSync(ordner + '/' + rec.slug + '.json', JSON.stringify(rec, null, 1));
      seitPruefung.push({ nr, slug: rec.slug }); n++;
      log(`${String(nr).padStart(3)} ${rec.urteil} ${(k.elterLabel ? k.elterLabel + ' > ' : '') + (k.id || '') + ' «' + k.label + '»'} [${rec.ziel || '-'}] ${rec.unterart} (${Math.round((Date.now() - ts) / 100) / 10}s)`);
      out.laufzeitMs[rec.slug] = rec.ms;
      if (n % 5 === 0) save();
      if (seitPruefung.length >= PRUEF_N) {
        const r = await pruefung('zw-' + nr, false);
        if (!r.downloadOk) { await beschaedigtEingrenzen(datei, kn, seitPruefung.slice(), out, log, ordner); await start(); }
        seitPruefung = [];
      }
    }
    if (seitPruefung.length || !out.dateipruefungen.length) {
      const r = await pruefung('ende', true);
      if (!r.downloadOk || (r.neuDownloadSha && !r.neuDownloadOk)) { await beschaedigtEingrenzen(datei, kn, seitPruefung.slice(), out, log, ordner); }
    } else { await pruefung('ende', true); }
    out.ende = new Date().toISOString(); save();
  } catch (e) { log('FEHLER ' + e.message); out.abbruch = e.message; save(); }
  finally { if (W) { try { await W.stop(); } catch (e) {} } }
  save();
}

// Eingrenzen: welche Knöpfe seit der letzten guten Prüfung sind schuld (Halbieren mit frischem Import)
async function beschaedigtEingrenzen(datei, kn, gruppe, out, log, ordner) {
  out.beschaedigt = out.beschaedigt || [];
  log(`DATEI BESCHÄDIGT nach ${gruppe.length} Knöpfen (${gruppe.map(x => x.nr).join(',')}); grenze ein`);
  const testen = async (nrs) => {
    const W = await frisch(datei, 'bs-' + datei);
    try {
      if (W.setupFehler) return null;
      for (const nr of nrs) { const k = kn[nr]; if (W.neustartNoetig) break; await messe(W, k, kn, nr, ordner + '/_eingrenzen', datei); }
      const r = await W.dateiPruefung('eingrenzen', false); if (r.fehler) { log('  Eingrenzen-Prüfung Fehler: ' + r.fehler); return null; } return !r.downloadOk;
    } finally { try { await W.stop(); } catch (e) {} }
  };
  let kand = gruppe.map(x => x.nr), schritte = 0;
  while (kand.length > 1 && schritte++ < 8) {
    const h = kand.slice(0, Math.ceil(kand.length / 2));
    const bad = await testen(h);
    log(`  Eingrenzen: ${h.join(',')} -> ${bad === null ? 'Messfehler' : bad ? 'beschädigt' : 'sauber'}`);
    if (bad) kand = h; else kand = kand.slice(h.length);
  }
  const schuld = kand.length === 1 ? kand[0] : null;
  out.beschaedigt.push({ kandidaten: gruppe.map(x => x.nr), schuldiger: schuld, text: schuld != null ? kn[schuld].label : 'nicht eindeutig' });
  gruppe.forEach(x => { const e = out.ergebnisse[x.slug]; if (e && (schuld == null || x.nr === schuld)) { e.urteil = 'C'; e.unterart = 'Datei beschädigt (Download ≠ Original nach Rückgängig bis Anfang)' + (schuld == null ? ' – Verdacht, nicht eindeutig eingegrenzt' : ''); } });
  fs.writeFileSync(OUT + '/' + datei + '.json', JSON.stringify(out, null, 1));
}

(async () => {
  const sp = await serverSicher();
  const kd = JSON.parse(fs.readFileSync(KNOEPFE, 'utf8')); fs.copyFileSync(KNOEPFE, OUT + '/knoepfe.json');
  const kn = kd.knoepfe;
  let liste = kn.map((k, nr) => [k, nr]).filter(([k]) => k.sichtbarImBand !== false && MESSBAR.includes(k.art));
  // Reihenfolge: nach Ziel (keins zuerst), dann Reiter wie im Inventar
  const rang = k => { const i = ZIELE.indexOf(k.ziel); return i < 0 ? 99 : i; };
  liste = liste.map((x, i) => [x[0], x[1], i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[2] - b[2]).map(x => [x[0], x[1]]);
  if (opt.knopf) { const f = opt.knopf.split(','); liste = liste.filter(([k, nr]) => f.some(x => x === String(nr) || x === k.id || x === k.label || (x.length > 3 && slugKnopf(k, nr).includes(x)))); }
  if (opt.von || opt.bis) liste = liste.slice(+(opt.von || 0), opt.bis != null ? +opt.bis : undefined);
  for (const d of DATEIEN) await eineDatei(d, kn, liste);
  // Nicht messbare (nur im Code) bleiben «–» in der Matrix
  if (sp) sp.kill();
  const { execFileSync } = require('child_process');
  try { execFileSync('node', [__filename, '--tabelle', OUT], { stdio: 'inherit' }); } catch (e) {}
})().catch(e => { console.error(e); process.exit(1); });
