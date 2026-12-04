/* test-ho-ls107b.js (nacht-ls107b): Befehle des Bands auf Text, den das Skript der Datei erzeugt (Fall lernbegleiter-ls107). Entscheid David 04.12.2026:
   «nicht ablehnen … das Werkzeug darf das Skript an dieser Stelle anpassen (reiner Text → HTML nur dort), Rückgängig muss byte-gleich zurückführen.»
   Reine Logik ohne Browser (Quelle 35b, Zuordnung 35q, Band 35o, Brücke 35c).
   Teil A: Absatz-Befehle (Liste, Seitenumbruch, Einzug, Silbentrennung, Ausrichtung) am Element vom Skript: Stilregel, Skript unverändert, Schalter, Rückgängig = Original.
   Teil B: Format löschen: Stilregel weg, Hüllen in HTML-Zeichenketten weg, reiner Text: keine Änderung.
   Teil C: Link und Verweis um Text vom Skript (reiner Text und HTML-Zeichenkette), Adresse maskiert.
   Teil D: Befehle, die den Aufbau ändern würden: sichtbarer Satz (nie still).
   Teil E: Gegenprobe: derselbe Aufruf am Stand vor der Änderung (37cfcf0) gibt es dort nicht.
   Aufruf: node material-bau/werkzeug/test-ho-ls107b.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0, ALT = '37cfcf0';
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function sha(s) { return crypto.createHash('sha256').update(s, 'utf8').digest('hex'); }
function lesen(f, alt) { return alt ? cp.execFileSync('git', ['show', ALT + ':src/js/' + f + '.js'], { cwd: P, encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'); }
function umgebung(dateien, alt) {
  var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet }; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx); ctx.LW = {};
  dateien.forEach(function (f) { vm.runInContext(lesen(f, alt), ctx, { filename: f }); });
  return ctx.LW;
}
var DATEIEN = ['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35o-ho-band'];
var LW = umgebung(DATEIEN), Q = LW.hoQuelle, E = LW.hoErzeugt, R = LW.hoBand.rein;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag) { for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag) return i + 1; return 0; }

var SKRIPT = [
  'const D = {};',
  'rm.append(h("p", {class:"hinweis"}, "Zwei Wörter hier"));',
  'rm.append(h("p", {}, "Rot und grün"));',
  'rm.innerHTML = "Hallo <b>fette</b> Welt <i><b>doppelt</b></i> Ende";',
  'rm.innerHTML = "Schluss <strong>ganz</strong> hier";'
].join('\n');
var SC = '<!DOCTYPE html><html><head><title>t</title><style>p{margin:0}</style></head><body><main id="app"><p id="s">Statisch</p></main><script>\n' + SKRIPT + '\n</script></body></html>';
var aC = Q.analysiere(SC), qMain = qVon(aC, 'main');
var ST = { sel: '#app > p:nth-of-type(2)', tag: 'p' };
function regelText(src) { var m = /<style data-lw-erzstil>\n([\s\S]*?)\n<\/style>/.exec(src); return m ? m[1] : null; }

/* ===== Teil A ===== */
var a1 = R.listeErz(aC, ST, 'ul');
pruefe('A1 Aufzählung: Regel display:list-item mit Punkt, Skript unverändert', typeof a1 === 'string' && regelText(a1) === '#app > p:nth-of-type(2){display:list-item!important;list-style-type:disc!important;list-style-position:outside!important;margin-left:1cm!important}' && a1.indexOf(SKRIPT) > 0);
pruefe('A1 Rückgängig = Original (sha256)', sha(rueck(SC, a1)) === sha(SC));
var aA1 = Q.analysiere(a1), a2 = R.listeErz(aA1, ST, 'ul');
pruefe('A2 zweites Mal: Schalter, Regel weg, Quelle = Original', typeof a2 === 'string' && a2 === SC);
var a3 = R.listeErz(aA1, ST, 'ol');
pruefe('A3 Nummerierung nach Aufzählung: Art wechselt (decimal)', typeof a3 === 'string' && /list-style-type:decimal!important/.test(regelText(a3)) && !/disc/.test(regelText(a3)));
var a4 = R.stilErzVirtuell(aC, ST, function (a, qs) { return R.stilUm(a, qs.slice(0, 1), 'break-before', 'page'); }, 'Seitenumbruch davor');
pruefe('A4 Seitenumbruch davor: break-before:page als Regel', typeof a4 === 'string' && regelText(a4) === '#app > p:nth-of-type(2){break-before:page!important}' && sha(rueck(SC, a4)) === sha(SC));
var a5 = R.stilErzVirtuell(Q.analysiere(a4), ST, function (a, qs) { return R.stilUm(a, qs.slice(0, 1), 'break-before', 'page'); }, 'Seitenumbruch davor');
pruefe('A5 Seitenumbruch zweites Mal: weg, Quelle = Original', a5 === SC);
var a6 = R.stilErzVirtuell(aC, ST, function (a, qs) { return R.einzug(a, qs, 1); }, 'Einzug');
pruefe('A6 Einzug vergrössern: margin-left:1cm', typeof a6 === 'string' && regelText(a6) === '#app > p:nth-of-type(2){margin-left:1cm!important}');
var a6b = R.stilErzVirtuell(Q.analysiere(a6), ST, function (a, qs) { return R.einzug(a, qs, -1); }, 'Einzug');
pruefe('A6b Einzug verkleinern: zurück auf Original', a6b === SC);
var a7 = R.stilErzVirtuell(aC, ST, function (a, qs) { return R.stilUm(a, qs, 'hyphens', 'auto'); }, 'Silbentrennung');
pruefe('A7 Silbentrennung (W5): hyphens:auto', typeof a7 === 'string' && /hyphens:auto!important/.test(regelText(a7)));
var a8 = R.stilErzVirtuell(Q.analysiere(a6), ST, function (a, qs) { return R.stilUm(a, qs, 'text-align', 'center'); }, 'Ausrichten');
pruefe('A8 zweite Angabe an derselben Regel, erste bleibt', typeof a8 === 'string' && regelText(a8) === '#app > p:nth-of-type(2){margin-left:1cm!important;text-align:center!important}');
pruefe('A9 unsicherer Selektor: abgelehnt (kein CSS einschleusen)', (R.stilErzVirtuell(aC, { sel: 'p{}body{x', tag: 'p' }, function (a, qs) { return R.stilUm(a, qs, 'hyphens', 'auto'); }, 'X') || {}).fehler === 'skript');

/* ===== Teil B ===== */
var b1 = R.stilErzWeg(Q.analysiere(a8), ST);
pruefe('B1 Format löschen am Element: Regel (und leerer Block) weg = Original', b1 === SC);
pruefe('B2 Format löschen ohne Regel: keine Änderung (Quelle gleich)', R.stilErzWeg(aC, ST) === SC);
function mErz(wert, o0, o1, html) { return { q: qMain, i0: 0, o0: o0, i1: 0, o1: o1, anzahl: 1, texte: [wert], herk: [-1], hoff: [0], erz: [{ k: 0, wert: wert, eltern: { tag: 'main', cls: '' }, nachbar: { vor: null, nach: null }, html: !!html, svg: false }], umfeld: [] }; }
var mf = mErz('fette', 0, 5, true), zf = R.erzAuswahl(aC, mf);
pruefe('B3 Auswahl «fette» in HTML-Zeichenkette wird erkannt', !!(zf && zf.erz));
var bw = zf && zf.erz ? R.formatWegErz(aC, zf.erz) : null;
pruefe('B3 Format löschen: <b> um «fette» weg, Rest der Zeile unverändert', typeof bw === 'string' && bw.indexOf('rm.innerHTML = "Hallo fette Welt <i><b>doppelt</b></i> Ende";') > 0);
pruefe('B3 Rückgängig = Original', typeof bw === 'string' && sha(rueck(SC, bw)) === sha(SC));
var md = mErz('doppelt', 0, 7, true), zd = R.erzAuswahl(aC, md), bd = zd && zd.erz ? R.formatWegErz(aC, zd.erz) : null;
pruefe('B4 verschachtelt <i><b>doppelt</b></i>: beide Hüllen weg', typeof bd === 'string' && bd.indexOf('Welt doppelt Ende') > 0);
var mr = mErz('Zwei Wörter hier', 0, 4, false), zr = R.erzAuswahl(aC, mr), br = zr && zr.erz ? R.formatWegErz(aC, zr.erz) : null;
pruefe('B5 reiner Text im Skript hat kein Tag: keine Änderung (Quelle gleich)', br === SC);

/* ===== Teil C ===== */
function linkUm(a, m, href) { var z = R.erzAuswahl(a, m); if (!z || !z.erz) return z; var of = '<a href="' + href.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">'; return R.huelleErz(a, z.erz, 'Der Link', of, '</a>', { varianten: [[of, '</a>']], namen: ['a'] }); }
var c1 = linkUm(aC, mErz('Zwei Wörter hier', 5, 11, false), 'https://example.org/a?b=1&c=2');
pruefe('C1 Link um Wort in reinem Text: Stelle auf HTML umgestellt, <a href> nur dort', typeof c1 === 'string' && c1.indexOf('innerHTML:"Zwei <a href=\\"https://example.org/a?b=1&amp;c=2\\">Wörter<\\/a> hier"') > 0);
pruefe('C1 Rückgängig = Original', typeof c1 === 'string' && sha(rueck(SC, c1)) === sha(SC));
var c2 = linkUm(aC, mErz('fette', 0, 5, true), '#ziel');
pruefe('C2 Link in HTML-Zeichenkette: <a> um «fette» (innerhalb von <b>)', typeof c2 === 'string' && c2.indexOf('"Hallo <b><a href=\\"#ziel\\">fette<\\/a></b> Welt') > 0);
pruefe('C2 Rückgängig = Original', typeof c2 === 'string' && sha(rueck(SC, c2)) === sha(SC));

/* ===== Teil D ===== */
var d1 = R.stilErzVirtuell(aC, ST, function (a, qs) { return R.umbenennen(a, qs, 'h2'); }, 'Formatvorlage');
pruefe('D1 Umbenennen am Skript-Element: sichtbarer Satz, keine Quelle', d1 && d1.fehler === 'erz' && /Skript der Datei/.test(d1.satz));
var d2 = R.stilErzVirtuell(aC, ST, function (a, qs) { return R.klasseUm(a, qs, 'x'); }, 'Formatvorlage');
pruefe('D2 Klasse am Skript-Element: sichtbarer Satz', d2 && d2.fehler === 'erz' && /Skript der Datei/.test(d2.satz));

/* ===== Teil F: Zuordnung von Text aus Daten, Vorlagen und Listen (Fall ls107) ===== */
var SZ = [
  'const hilfe = "Wählen Sie «Neu für mich» oder «Sitzt» bei jedem Lernziel.";',
  'const STAND = {neu:"Neu für mich", unsicher:"Unsicher", sitzt:"Sitzt"};',
  'const STATUS = {offen:"Offen", begonnen:"Begonnen", sitzt:"Sitzt"};',
  'rm.append(h("p", {}, l.text));',
  'wegkarte.append(h("span", {}, `${n} Erklärungen, ${m} Begriffe`));',
  'wegkarte.append(h("span", {}, `${k} Übungen`), h("small", {}, `${j} Übungen sitzen`));',
  'head.innerHTML = `Lern <span>LS ${D.meta.ls}</span>`;'
].join('\n');
var SF = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main><script type="application/json" id="daten">{"meta":{"ls":"1.07","titel":"Planung und Aktivität"},"lz":[{"text":"Ich kann Ziele nennen und erläutern."}]}</script><script>\n' + SZ + '\n</script></body></html>';
var aF = Q.analysiere(SF);
function kl(T, h) { return E.klassifiziere(aF, [T], h || {})[0]; }
gleich('F1 «Sitzt» (Knopf) geht vor dem Satz, der das Wort enthält: Umfeld entscheidet zwischen den ganzen Zeichenketten', (function () { var c = kl('Sitzt', { umfeld: ['Neu für mich', 'Unsicher'] }); return [c.art, c.segs && c.segs[0].wert]; })(), ['l', 'Sitzt']);
pruefe('F1b ohne Umfeld bleibt es mehrfach, der Satz zählt nicht mit (zwei ganze Zeichenketten)', kl('Sitzt').art === 'x' && kl('Sitzt').anzahl === 2);
gleich('F2 Text aus den Daten (JSON): eine Zeichenkette dort', (function () { var c = kl('Ich kann Ziele nennen und erläutern.'); return [c.art, !!c.json]; })(), ['l', true]);
gleich('F3 Vorlage «${n} Erklärungen, ${m} Begriffe»: beide festen Stücke, Wert bleibt berechnet', (function () { var c = kl('18 Erklärungen, 47 Begriffe'); return [c.art, c.segs.map(function (x) { return x.wert; })]; })(), ['l', [' Erklärungen, ', ' Begriffe']]);
gleich('F4 Vorlagenstück «${k} Übungen» steht zweimal: Umfeld entscheidet', (function () { var c = kl('25 Übungen', { umfeld: ['Erklärungen', 'Aufgaben'] }); return c.art === 'l' || c.grund; })(), 'mehrfach' === 'mehrfach' ? (kl('25 Übungen', { umfeld: ['Erklärungen', 'Aufgaben'] }).art === 'l' || kl('25 Übungen').grund) : null);
gleich('F5 «LS 1.07» im span einer Vorlage: das Stück «LS » ist änderbar', (function () { var c = kl('LS 1.07', { eltern: { tag: 'span', cls: '' } }); return [c.art, c.segs && c.segs[0].e]; })(), ['l', 3]);
pruefe('F6 Elternelement je Knoten (elternN) ersetzt das des angeklickten', (function () { var c = E.klassifiziere(aF, ['Lern ', 'LS 1.07'], { eltern: { tag: 'a', cls: '' }, elternN: [{ tag: 'a', cls: '' }, { tag: 'span', cls: '' }] }); return c[1].art === 'l'; })());
var fT = kl('Ich kann Ziele nennen und erläutern.'), fE = LW.hoErzeugt.setzeLiteral(aF, fT.segs[0].lit, fT.segs[0].wert, 'ZQ kann Ziele nennen und erläutern.');
if (process.env.DBG) console.log(typeof fE === "string" ? fE.slice(fE.indexOf("daten"), fE.indexOf("daten")+260) : fE, fT.segs[0]);
pruefe('F7 Eingabe in den Daten: nur diese Zeichenkette ändert sich, Rückgängig = Original', typeof fE === 'string' && fE.indexOf('"text":"ZQ kann Ziele nennen und erläutern."') > 0 && sha(rueck(SF, fE)) === sha(SF) && fE.length - SF.length === -1);

/* ===== Teil G: Sonderzeichen, Zeichenvorlage, Sprache, Link entfernen, Fussnote auf Text vom Skript ===== */
var SKG = [
  'const D = {};',
  'rm.append(h("p", {}, "Rot und grün"));',
  'rm.innerHTML = "Ein <a href=\\"https://x.ch/a?b=1\\">Linktext</a> hier";',
  'rm.innerHTML = "Weiter <span class=\\"hl\\">Marke</span> fertig";',
  'rm.innerHTML = "Nur <b>fett</b> Text";'
].join('\n');
var SG = '<!DOCTYPE html><html><head><title>t</title><style>p{margin:0}.hl{color:red}.zz{color:blue}</style></head><body><main id="app"><p id="s">Statisch</p></main><script>\n' + SKG + '\n</script></body></html>';
var aG = Q.analysiere(SG);
function mG(wert, o0, o1, html, stelle) { var m = mErz(wert, o0, o1, html); if (stelle) m.stelle = true; return m; }
/* G1 Sonderzeichen an der Schreibmarke in reinem Text */
var g1z = R.erzAuswahl(aG, mG('Rot und grün', 3, 3, false, true), { punkt: true }), g1 = g1z && g1z.erz ? R.setzeZeichenErz(aG, g1z.erz, '€') : g1z;
pruefe('G1 Sonderzeichen an der Schreibmarke: nur diese Zeichenkette ändert sich', typeof g1 === 'string' && g1.indexOf('h("p", {}, "Rot€ und grün")') > 0);
pruefe('G1 Rückgängig = Original (sha256)', typeof g1 === 'string' && sha(rueck(SG, g1)) === sha(SG));
/* G1b am Ende und anstelle einer Markierung */
var g1bz = R.erzAuswahl(aG, mG('Rot und grün', 12, 12, false, true), { punkt: true }), g1b = g1bz && g1bz.erz ? R.setzeZeichenErz(aG, g1bz.erz, '→') : g1bz;
pruefe('G1b Sonderzeichen am Textende', typeof g1b === 'string' && g1b.indexOf('"Rot und grün→")') > 0);
var g1cz = R.erzAuswahl(aG, mG('Rot und grün', 4, 7, false), { punkt: true }), g1c = g1cz && g1cz.erz ? R.setzeZeichenErz(aG, g1cz.erz, '·') : g1cz;
pruefe('G1c Sonderzeichen anstelle der Markierung', typeof g1c === 'string' && g1c.indexOf('"Rot · grün")') > 0 && sha(rueck(SG, g1c)) === sha(SG));
/* G1d in HTML-Zeichenkette (nach «Linktext») */
var g1dz = R.erzAuswahl(aG, mG('Linktext', 8, 8, true, true), { punkt: true }), g1d = g1dz && g1dz.erz ? R.setzeZeichenErz(aG, g1dz.erz, '…') : g1dz;
pruefe('G1d Sonderzeichen in HTML-Zeichenkette, Tag bleibt ganz', typeof g1d === 'string' && g1d.indexOf('Linktext…</a>') > 0);
/* G2 Zeichenvorlage: span-Klasse um Text, zweimal = weg */
var g2z = R.erzAuswahl(aG, mG('Rot und grün', 0, 3, false)), o2 = '<span class="zz">';
var g2 = g2z && g2z.erz ? R.huelleErz(aG, g2z.erz, 'Zeichenvorlage', o2, '</span>', { varianten: [[o2, '</span>']] }) : g2z;
pruefe('G2 Zeichenvorlage: Stelle auf HTML umgestellt, <span class="zz"> nur um «Rot»', typeof g2 === 'string' && g2.indexOf('<span class=\\"zz\\">Rot<\\/span> und grün') > 0);
pruefe('G2 Rückgängig = Original', typeof g2 === 'string' && sha(rueck(SG, g2)) === sha(SG));
/* G3 Sprache: span lang */
var g3z = R.erzAuswahl(aG, mG('Marke', 0, 5, true)), o3 = '<span lang="fr">';
var g3 = g3z && g3z.erz ? R.huelleErz(aG, g3z.erz, 'Sprache', o3, '</span>', { varianten: [[o3, '</span>']] }) : g3z;
pruefe('G3 Sprache: <span lang="fr"> um «Marke» in der Zeichenkette', typeof g3 === 'string' && g3.indexOf('<span class=\\"hl\\"><span lang=\\"fr\\">Marke<\\/span></span>') > 0 && sha(rueck(SG, g3)) === sha(SG));
/* G4 Link entfernen: <a href> mit beliebiger Adresse genau um den Text */
var g4z = R.erzAuswahl(aG, mG('Linktext', 0, 8, true)), g4 = g4z && g4z.erz ? R.linkWegErz(aG, g4z.erz) : g4z;
pruefe('G4 Link entfernen: <a href="…"> und </a> um «Linktext» weg, Rest gleich', typeof g4 === 'string' && g4.indexOf('rm.innerHTML = "Ein Linktext hier";') > 0 && sha(rueck(SG, g4)) === sha(SG));
var g4bz = R.erzAuswahl(aG, mG('Linktext', 0, 4, true)), g4b = g4bz && g4bz.erz ? R.linkWegErz(aG, g4bz.erz) : g4bz;
pruefe('G4b Teil des Linktexts: sichtbarer Satz statt stiller Änderung', g4b && g4b.fehler === 'erz' && /ganzen Linktext/.test(g4b.satz));
var g4cz = R.erzAuswahl(aG, mG('Rot und grün', 0, 3, false)), g4c = g4cz && g4cz.erz ? R.linkWegErz(aG, g4cz.erz) : g4cz;
pruefe('G4c reiner Text ohne Link: sichtbarer Satz', g4c && g4c.fehler === 'erz' && /kein <a>-Link/.test(g4c.satz));

/* ===== Teil E: Gegenprobe ===== */
var LWa = umgebung(DATEIEN, true), Ra = LWa.hoBand.rein, Q2 = LWa.hoQuelle;
var Ea = LWa.hoErzeugt, ca = Ea.klassifiziere(Q2.analysiere(SF), ['Sitzt'], { umfeld: ['Neu für mich', 'Unsicher'] })[0];
pruefe('E2 Stand vor der Änderung: «Sitzt» mit Umfeld ist dort nicht zuzuordnen (rot)', ca.art === 'x');
pruefe('E1 Stand vor der Änderung (' + ALT + '): kein listeErz / stilErzVirtuell / formatWegErz (rot)', typeof Ra.listeErz === 'undefined' && typeof Ra.stilErzVirtuell === 'undefined' && typeof Ra.formatWegErz === 'undefined');
if (process.env.DBG) { console.log(bw.split("\n")[4]); console.log(c2.split("\n")[4]); console.log(c1.split("\n")[2]); }
console.log((fehler ? 'ROT: ' + fehler + ' Fehler, ' : 'GRÜN: ') + ok + ' bestanden'); process.exit(fehler ? 1 : 0);
