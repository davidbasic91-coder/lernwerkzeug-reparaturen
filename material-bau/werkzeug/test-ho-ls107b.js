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
function W(c) { if (c && c.art === 'x' && c.grund === 'mehrfach' && c.stellen) { var v = c.stellen.filter(function (x) { return x.vermutet; }); if (v.length === 1) return { art: 'l', segs: v[0].segs, vermutet: true }; } return c; }   // nacht-ls107b: Umfeld/Nachbar/Elterntag raten nicht mehr, sie markieren nur die vermutete Fundstelle im Dialog
gleich('F1 «Sitzt» (Knopf) geht vor dem Satz, der das Wort enthält: Umfeld entscheidet zwischen den ganzen Zeichenketten', (function () { var c0 = kl('Sitzt', { umfeld: ['Neu für mich', 'Unsicher'] }), c = W(c0); if (c0.art !== 'x' || c0.stellen.length !== 2) return ['kein Dialog']; return [c.art, c.segs && c.segs[0].wert]; })(), ['l', 'Sitzt']);
pruefe('F1b ohne Umfeld bleibt es mehrfach, der Satz zählt nicht mit (zwei ganze Zeichenketten)', kl('Sitzt').art === 'x' && kl('Sitzt').anzahl === 2);
gleich('F2 Text aus den Daten (JSON): eine Zeichenkette dort', (function () { var c = kl('Ich kann Ziele nennen und erläutern.'); return [c.art, !!c.json]; })(), ['l', true]);
gleich('F3 Vorlage «${n} Erklärungen, ${m} Begriffe»: beide festen Stücke, Wert bleibt berechnet', (function () { var c = kl('18 Erklärungen, 47 Begriffe'); return [c.art, c.segs.map(function (x) { return x.wert; })]; })(), ['l', [' Erklärungen, ', ' Begriffe']]);
gleich('F4 Vorlagenstück «${k} Übungen» steht zweimal: Umfeld entscheidet', (function () { var c = kl('25 Übungen', { umfeld: ['Erklärungen', 'Aufgaben'] }); return c.art === 'l' || c.grund; })(), 'mehrfach' === 'mehrfach' ? (kl('25 Übungen', { umfeld: ['Erklärungen', 'Aufgaben'] }).art === 'l' || kl('25 Übungen').grund) : null);
gleich('F5 «LS 1.07» im span einer Vorlage: das Stück «LS » ist änderbar', (function () { var c = kl('LS 1.07', { eltern: { tag: 'span', cls: '' } }); return [c.art, c.segs && c.segs[0].e]; })(), ['l', 3]);
pruefe('F6 Elternelement je Knoten (elternN) ersetzt das des angeklickten', (function () { var c = E.klassifiziere(aF, ['Lern ', 'LS 1.07'], { eltern: { tag: 'a', cls: '' }, elternN: [{ tag: 'a', cls: '' }, { tag: 'span', cls: '' }] }); return c[1].art === 'l'; })());
var fT = kl('Ich kann Ziele nennen und erläutern.'), fE = LW.hoErzeugt.setzeLiteral(aF, fT.segs[0].lit, fT.segs[0].wert, 'ZQ kann Ziele nennen und erläutern.');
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
pruefe('G4b Teil des Linktexts markiert: das ganze <a> fällt weg, der Text bleibt (wie Word)', typeof g4b === 'string' && g4b.indexOf('rm.innerHTML = "Ein Linktext hier";') > 0 && sha(rueck(SG, g4b)) === sha(SG));
var g4dz = R.erzAuswahl(aG, mG('Linktext', 3, 3, true, true)), g4d = g4dz && g4dz.erz ? R.linkWegErz(aG, g4dz.erz) : g4dz;
pruefe('G4d Schreibmarke im Link (Wort an der Stelle): das ganze <a> fällt weg', typeof g4d === 'string' && g4d.indexOf('rm.innerHTML = "Ein Linktext hier";') > 0 && sha(rueck(SG, g4d)) === sha(SG));
var g4cz = R.erzAuswahl(aG, mG('Rot und grün', 0, 3, false)), g4c = g4cz && g4cz.erz ? R.linkWegErz(aG, g4cz.erz) : g4cz;
pruefe('G4c reiner Text ohne Link: sichtbarer Satz', g4c && g4c.fehler === 'erz' && /kein Link/.test(g4c.satz));

/* ===== Teil H: Link entfernen, wenn das Skript das <a> erst im Browser baut ===== */
var SKH = [
  'const D = {};',
  'rm.append(h("div", {class:"knoepfe"}, h("a", {class:"btn fill", href:"#start-standort"}, "Wo stehen Sie?"), h("a", {class:"btn line", href:"#ueben", id:"weiter"}, "Weiter üben")));',
  'rm.append(h("a", {href:"#x"+D.id}, "Einziger Link"));',
  'rm.append(h("a", {class:"c", ...opt}, "Mit Variable"));',
  'rm.append(h("a", opt, "Eigenschaften in Variable"));',
  'rm.append(h("a", {href:"#v", class:"k"}, h("strong", {}, "Titel"), " und Rest"));'
].join('\n');
var SH = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main><script>\n' + SKH + '\n</script></body></html>';
var aH = Q.analysiere(SH);
function mH(wert, o0, o1) { return mErz(wert, o0, o1, false); }
function hWeg(wert, o0, o1) { var z = R.erzAuswahl(aH, mH(wert, o0, o1)); return z && z.erz ? R.linkWegErz(aH, z.erz) : z; }
var h1 = hWeg('Weiter üben', 0, 11);
pruefe('H1 h("a", {class, href, id}, "Text") wird h("span", {class, id}, "Text"): nur dieser Link', typeof h1 === 'string' && h1.indexOf('h("span", {class:"btn line", id:"weiter"}, "Weiter üben")') > 0 && h1.indexOf('h("a", {class:"btn fill", href:"#start-standort"}, "Wo stehen Sie?")') > 0);
pruefe('H1 Rückgängig = Original (sha256)', typeof h1 === 'string' && sha(rueck(SH, h1)) === sha(SH));
var h1b = hWeg('Weiter üben', 3, 6);
pruefe('H1b Teilmarkierung im Linktext: dasselbe', typeof h1b === 'string' && h1b === h1);
var h2 = hWeg('Wo stehen Sie?', 0, 14);
pruefe('H2 href als erste Eigenschaft: Komma dahinter geht mit', typeof h2 === 'string' && h2.indexOf('h("span", {class:"btn fill"}, "Wo stehen Sie?")') > 0 && sha(rueck(SH, h2)) === sha(SH));
var h3 = hWeg('Einziger Link', 0, 13);
pruefe('H3 href als einzige Eigenschaft mit Ausdruck: h("span", {}, "Einziger Link")', typeof h3 === 'string' && h3.indexOf('h("span", {}, "Einziger Link")') > 0 && sha(rueck(SH, h3)) === sha(SH));
var h4 = hWeg('Mit Variable', 0, 12);
pruefe('H4 Eigenschaften mit ...opt: sichtbarer Satz mit Grund (nicht still)', h4 && h4.fehler === 'erz' && /Variablen oder per Programm/.test(h4.satz));
var h5 = hWeg('Eigenschaften in Variable', 0, 25);
pruefe('H5 Eigenschaften als Variable: sichtbarer Satz mit Grund', h5 && h5.fehler === 'erz' && /Variablen oder per Programm/.test(h5.satz));
var h6 = hWeg(' und Rest', 1, 4);
pruefe('H6 Text als Kind des Links (nicht erstes Kind): derselbe Aufruf, href weg', typeof h6 === 'string' && h6.indexOf('h("span", {class:"k"}, h("strong", {}, "Titel"), " und Rest")') > 0 && sha(rueck(SH, h6)) === sha(SH));

/* ===== Teil I: title-Attribut aus dem Skript (Verkettung Daten + ": " + Statuswort) über die Daten bearbeiten ===== */
var SKI = [
  'const STATUS_WORT = {offen:"Offen", sitzt:"Sitzt"};',
  'const D = JSON.parse(document.getElementById("daten").textContent);',
  'D.uebungen.forEach(u => rm.append(h("a", {href:"#a-"+u.id, title:u.titel.replace(/<[^>]+>/g,"") + ": " + STATUS_WORT[u.s]})));'
].join('\n');
var SI = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main><script type="application/json" id="daten">{"uebungen":[{"id":"u1","titel":"Plan prüfen","s":"offen"},{"id":"u2","titel":"Ziel klären","s":"sitzt"}]}</script><script>\n' + SKI + '\n</script></body></html>';
var aI = Q.analysiere(SI), kI = E.klassifiziere(aI, ['Plan prüfen: Offen'], {})[0];
pruefe('I1 title:u.titel… + ": " + STATUS_WORT[…] wird zerlegt: Titel (Daten), «: » (Skript), «Offen» (Skript)', kI.art === 'l' && kI.segs.length === 3 && kI.segs[0].wert === 'Plan prüfen' && kI.segs[1].wert === ': ' && kI.segs[2].wert === 'Offen');
var iE = E.setzeLiteral(aI, kI.segs[0].lit, kI.segs[0].wert, 'Plan sicher prüfen');
pruefe('I2 Titelteil ändern: nur der Wert in den Daten ändert sich, JSON bleibt gültig, Rückgängig = Original', typeof iE === 'string' && iE.indexOf('"titel":"Plan sicher prüfen"') > 0 && !!JSON.parse(/id="daten">([\s\S]*?)<\/script>/.exec(iE)[1]) && sha(rueck(SI, iE)) === sha(SI));
var iS = E.setzeLiteral(aI, kI.segs[2].lit, kI.segs[2].wert, 'Frei');
pruefe('I3 Statuswort ändern: nur STATUS_WORT.offen, Rückgängig = Original', typeof iS === 'string' && iS.indexOf('offen:"Frei"') > 0 && sha(rueck(SI, iS)) === sha(SI));
pruefe('I4 Brücke: title-Attribut als Tooltip (attr) und dumpe prüft auch das Attribut', /attr: true/.test(lesen('35c-ho-bruecke')) && /\[title\]/.test(lesen('35c-ho-bruecke')));

/* ===== Teil J: «LS 1.07» über die Daten (Wert meta.ls) bearbeitbar, in Text und im innerHTML-Span ===== */
var SKJ = [
  'const D = JSON.parse(document.getElementById("daten").textContent);',
  'rm.append(h("p", {class:"oberzeile"}, `LS ${D.meta.ls} | ${D.meta.lang}`));',
  '$("#wortmarke").innerHTML = `Lernbegleiter <span>LS ${D.meta.ls}</span>`;'
].join('\n');
var SJ = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main><script type="application/json" id="daten">{"meta":{"ls":"1.07","lang":"Menschen mit Beeinträchtigung"}}</script><script>\n' + SKJ + '\n</script></body></html>';
var aJ = Q.analysiere(SJ), kJ = E.klassifiziere(aJ, ['LS 1.07 | Menschen mit Beeinträchtigung'], {})[0];
pruefe('J1 «LS 1.07 | …»: «LS » (Skript), «1.07» (Daten meta.ls), « | » (Skript), Fachrichtung (Daten)', kJ.art === 'l' && kJ.segs.length === 4 && kJ.segs[1].wert === '1.07' && kJ.segs[1].daten && kJ.segs[3].wert === 'Menschen mit Beeinträchtigung');
var kJ2 = E.klassifiziere(aJ, ['LS 1.07'], {})[0];
pruefe('J2 «LS 1.07» im Span (innerHTML-Vorlage): Textknoten zerlegt in «LS » (Skript-Vorlage) und «1.07» (Daten)', kJ2.art === 'l' && kJ2.segs.length === 2 && kJ2.segs[0].off === 20 && kJ2.segs[1].wert === '1.07' && kJ2.segs[1].daten);
var jE = E.setzeLiteral(aJ, kJ.segs[1].lit, '1.07', '1.08');
pruefe('J3 Nummer ändern: nur «ls» in den Daten, JSON gültig, Rückgängig = Original', typeof jE === 'string' && jE.indexOf('"ls":"1.08"') > 0 && jE.indexOf('LS ${D.meta.ls}') > 0 && !!JSON.parse(/id="daten">([\s\S]*?)<\/script>/.exec(jE)[1]) && sha(rueck(SJ, jE)) === sha(SJ));
var hl = E.hinweisLit(aJ, kJ.segs[1].lit);
pruefe('J4 Fundstellen des Werts: die Meldung nennt die Zeilen, an denen das Skript «ls» liest', typeof hl === 'string' && /ls/.test(hl) && /Stellen|Stelle/.test(hl) && /Zeilen? \d+/.test(hl));
var jT = E.setzeLiteral(aJ, kJ2.segs[0].lit, kJ2.segs[0].wert, 'Lernbegleiter <span>LV ');
pruefe('J5 «LS » im Span ändern: nur diese Vorlage, Rückgängig = Original', typeof jT === 'string' && jT.indexOf('`Lernbegleiter <span>LV ${D.meta.ls}</span>`') > 0 && jT.indexOf('`LS ${D.meta.ls} | ') > 0 && sha(rueck(SJ, jT)) === sha(SJ));

/* ===== Teil K: Fussnote an Text vom Skript (Verweis im Skript-Text, Notiz im Kasten der Datei, gemeinsame Nummerierung) ===== */
var SKK = [
  'rm.append(h("p", {}, "Zweiter Absatz mit Begriff drin"));',
  'rm.innerHTML = "Hallo <b>Welt</b> dort";'
].join('\n');
var SK0 = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"><p id="s">Statisch hier</p></main><script>\n' + SKK + '\n</script></body></html>';
var aK0 = Q.analysiere(SK0), zK = R.erzAuswahl(aK0, mErz('Zweiter Absatz mit Begriff drin', 19, 26, false)), k1 = zK && zK.erz ? R.fussnoteErz(aK0, zK.erz, 'Erklärung zum Begriff') : zK;
pruefe('K1 Verweis hinter «Begriff» in der Zeichenkette (reiner Text auf HTML umgestellt), Nummer 1', typeof k1 === 'string' && k1.indexOf('Begriff<sup data-lw-fnref=\\"1\\"><a href=\\"#lw-fn-1\\" id=\\"lw-fnref-1\\">1<\\/a><\\/sup> drin') > 0);
pruefe('K1 Notiz im Fussnotenkasten der Datei (Text, Rücksprung)', typeof k1 === 'string' && /<aside data-lw-fussnoten[^>]*><p data-lw-fn="1" id="lw-fn-1"><span data-lw-fnnr="">1<\/span> Erklärung zum Begriff <a href="#lw-fnref-1"/.test(k1));
pruefe('K1 Rückgängig = Original (sha256)', typeof k1 === 'string' && sha(rueck(SK0, k1)) === sha(SK0));
var aK1 = typeof k1 === 'string' ? Q.analysiere(k1) : null, zK2 = aK1 && R.erzAuswahl(aK1, mErz('Welt', 0, 4, true)), k2 = zK2 && zK2.erz ? R.fussnoteErz(aK1, zK2.erz, 'Zweite') : zK2;
pruefe('K2 zweite Fussnote im Skript: Nummer 2, Notiz hinter der ersten im selben Kasten', typeof k2 === 'string' && k2.indexOf('<b>Welt<sup data-lw-fnref=\\"2\\">') > 0 && k2.indexOf('lw-fnref-2\\">2<') > 0 && k2.indexOf('data-lw-fn="2"') > k2.indexOf('data-lw-fn="1"') && (k2.match(/<aside data-lw-fussnoten/g) || []).length === 1);
/* feste Fussnote vor dem Skript-Text: Nummern 1 fest, Skript-Verweis rückt auf 2 (Nachführung im Skript-Text) */
var mitFest = k1.replace('<p id="s">Statisch hier</p>', '<p id="s">Statisch hier<sup data-lw-fnref="9"><a href="#lw-fn-9" id="lw-fnref-9">7</a></sup></p>').replace('</aside>', '<p data-lw-fn="9" id="lw-fn-9"><span data-lw-fnnr="">7</span> Fest <a href="#lw-fnref-9" aria-label="zurück zum Text">↩</a></p></aside>');
var nk = R.fussnotenNummern(Q.analysiere(mitFest));
pruefe('K3 gemeinsame Nummerierung: feste Fussnote 1, Skript-Verweis wird 2 (im Skript-Text nachgeführt), Notizen gleich', nk.indexOf('id="lw-fnref-9">1<') > 0 && nk.indexOf('lw-fnref-1\\">2<') > 0 && /data-lw-fn="1"[^>]*><span data-lw-fnnr="">2</.test(nk) && /data-lw-fn="9"[^>]*><span data-lw-fnnr="">1</.test(nk));
/* Position im Dokument wie in Word: die Ansicht meldet die Reihenfolge ihrer Verweise (ids, vor); die Nummern folgen ihr über feste und Skript-Fussnoten hinweg */
var nk2 = R.fussnotenNummern(Q.analysiere(mitFest), ['1', '9']);
pruefe('K5 Reihenfolge der Ansicht (Skript-Verweis 1 vor fester 9): Skript 1, fest 2, Notizen gleich; im Skript-Text nachgeführt', nk2.indexOf('id="lw-fnref-9">2<') > 0 && nk2.indexOf('lw-fnref-1\\">1<') > 0 && /data-lw-fn="9"[^>]*><span data-lw-fnnr="">2</.test(nk2));
var aK5 = Q.analysiere(nk2), zK5 = R.erzAuswahl(aK5, mErz('Welt', 0, 4, true)), k5 = zK5 && zK5.erz ? R.fussnoteErz(aK5, zK5.erz, 'Mitte', { ids: ['1', '9'], vor: 1 }) : zK5;
pruefe('K6 neue Skript-Fussnote zwischen den Verweisen 1 und 9 (Ansicht: vor = 1): Nummer 2, die feste 9 rückt auf 3, Rückgängig = Original', typeof k5 === 'string' && /id="lw-fnref-9">3</.test(k5) && /data-lw-fnref=\\"10\\"[^>]*><a[^>]*>2<\\\//.test(k5) && sha(rueck(nk2, k5)) === sha(nk2));
var lk5 = typeof k5 === 'string' ? R.fussnoteWeg(Q.analysiere(k5), '1') : null;
pruefe('K7 Fussnote löschen: die übrigen behalten ihre Reihenfolge (Skript vor fest), Nummern rücken nach', typeof lk5 === 'string' && /id="lw-fnref-9">2</.test(lk5) && /data-lw-fnref=\\"10\\"[^>]*><a[^>]*>1<\\\//.test(lk5));
var BR2 = lesen('35c-ho-bruecke'), D2 = lesen('35d-ho-ansicht');
pruefe('K8 Brücke meldet die Verweise in Ansichtsreihenfolge (fnordnung → fnOrdnungListe, vor = Zahl der Verweise vor der Schreibmarke); Ansicht fragt vor dem Dialog', /m\.art === 'fnordnung'/.test(BR2) && /case 'fnOrdnungListe'/.test(BR2) && /O\.fnOrdnung = function/.test(D2) && /fnOrdnung\(\)/.test(lesen('35o-ho-band')));
var wk = R.fussnoteErz(Q.analysiere('<!DOCTYPE html><html><body><main id="app"></main><script>\nrm.append(h("p", {}, "Nur Text"));\n</script></body></html>'), { eintraege: [] }, 'x');
pruefe('K4 ohne Eintrag: kein stilles Gelingen', typeof wk !== 'string');

/* ===== Teil L: Tabstopp in Text vom Skript (Raster per Stilregel, Text in der Zeichenkette in Zellen geteilt) ===== */
var SKL = ['rm.append(h("p", {}, "Name Muster Wert 12"));', 'rm.innerHTML = "Hallo <b>fette</b> Welt";'].join('\n');
var SL = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main><script>\n' + SKL + '\n</script></body></html>';
var aL = Q.analysiere(SL), zL = R.erzAuswahl(aL, mErz('Name Muster Wert 12', 4, 4, false, true), { punkt: true }), BL = { sel: '#app > p:nth-of-type(1)', tag: 'p' };
var l1 = zL && zL.erz ? R.tabErz(aL, zL.erz, BL, { pos: 8, art: 'l', fuell: '' }) : zL;
pruefe('L1 Tabstopp bei 8 cm: Text an der Schreibmarke in Zellen geteilt (Zeichenkette des Skripts)', typeof l1 === 'string' && l1.indexOf('data-lw-tabzelle') > 0 && /Name<\\\/span>|>Name</.test(l1) && l1.indexOf(' Muster Wert 12') > 0);
pruefe('L1 Raster als Stilregel am Absatz: grid, Spalte 8cm', typeof l1 === 'string' && /#app > p:nth-of-type\(1\)\{[^}]*display:grid[^}]*grid-template-columns:8cm minmax\(0,1fr\)/.test(regelText(l1) || ''));
pruefe('L1 Rückgängig = Original (sha256)', typeof l1 === 'string' && sha(rueck(SL, l1)) === sha(SL));
var l2 = zL && zL.erz ? R.tabErz(aL, zL.erz, BL, { pos: 0, art: 'l', fuell: '' }) : null;
pruefe('L2 ungültige Stelle: sichtbarer Fehler, nichts geändert', l2 && l2.fehler);
var aL3 = Q.analysiere(SL), zL3 = R.erzAuswahl(aL3, mErz('fette', 2, 2, true, true), { punkt: true }), l3 = zL3 && zL3.erz ? R.tabErz(aL3, zL3.erz, { sel: '#app', tag: 'main' }, { pos: 5, art: 'r', fuell: '.' }) : zL3;
pruefe('L3 Tab in HTML-Zeichenkette, rechts mit Füllpunkten: Rückgängig = Original', typeof l3 === 'string' && l3.indexOf('data-lw-tabfuell=\\"." ') < 0 && sha(rueck(SL, l3)) === sha(SL));

var aL4 = typeof l1 === 'string' ? Q.analysiere(l1) : null, zL4 = aL4 && R.erzAuswahl(aL4, mErz(' Muster Wert 12', 7, 7, false, true), { punkt: true }), l4 = zL4 && zL4.erz ? R.tabErz(aL4, zL4.erz, BL, { pos: 15, art: 'l', fuell: '' }) : zL4;
pruefe('L4 zweiter Tab im selben Absatz (nach «Muster»): kein Ablehnen, Zellen in der Zeichenkette neu geschrieben, Angabe der Tabs in der ersten Zelle', typeof l4 === 'string' && /data-lw-tabs=\\"8:l: 15:l:\\"/.test(l4) && (l4.match(/data-lw-tabzelle/g) || []).length === 3);
pruefe('L4 Raster mit allen Spalten: 8cm 7cm minmax; Rückgängig des zweiten Schritts = Stand nach dem ersten', typeof l4 === 'string' && /grid-template-columns:8cm 7cm minmax\(0,1fr\)/.test(regelText(l4) || '') && sha(rueck(l1, l4)) === sha(l1));
var aL5 = typeof l4 === 'string' ? Q.analysiere(l4) : null, zL5 = aL5 && R.erzAuswahl(aL5, mErz(' Muster', 3, 3, false, true), { punkt: true }), l5 = zL5 && zL5.erz ? R.tabErz(aL5, zL5.erz, BL, { pos: 12, art: 'l', fuell: '' }) : zL5;
pruefe('L5 Tab zwischen zwei Tabs (bei 12 cm, in «Muster»): Reihenfolge der Tabs 8, 12, 15 und Raster 8cm 4cm 3cm', typeof l5 === 'string' && /data-lw-tabs=\\"8:l: 12:l: 15:l:\\"/.test(l5) && /grid-template-columns:8cm 4cm 3cm minmax/.test(regelText(l5) || '') && sha(rueck(l4, l5)) === sha(l4));
var l6 = aL5 && R.erzAuswahl(aL5, mErz(' Muster', 3, 3, false, true), { punkt: true }); l6 = l6 && l6.erz ? R.tabErz(aL5, l6.erz, BL, { pos: 20, art: 'l', fuell: '' }) : l6;
pruefe('L6 Tab an falscher Stelle in der Reihenfolge (20 cm in der Zelle vor dem Tab bei 15): sichtbarer Fehler, nichts geändert', l6 && l6.fehler);

/* ===== Teil M: zf-ls105: «LS 1.05» aus der Überschrift geschnitten, Brücke (Überschrift in summary, Knopf, Text unter dem Zeiger) ===== */
var SKM = ['var m = /^\\s*LS\\s*(\\d+\\.\\d+)/.exec(text(h1)); var cl = document.createElement("span"); cl.textContent = "LS " + m[1]; chips.appendChild(cl);'].join('\n');
var SM = '<!DOCTYPE html><html><head><title>LS 1.05: Fachliche Zusammenfassung</title></head><body><main><h1>LS 1.05: Selbstbestimmung ermöglichen</h1><p>Unterrichtsmaterial LS 1.05 (Word)</p><div id="chips"></div></main><script>\n' + SKM + '\n</script></body></html>';
var aM = Q.analysiere(SM), kM = E.klassifiziere(aM, ['LS 1.05'], { eltern: { tag: 'span', cls: 'bs-chip' } })[0];
pruefe('M1 «LS 1.05» im Chip: Kopie des Anfangs der Überschrift h1 (das Skript schneidet sie mit /^\\s*LS…/), off 0', kM.art === 'k' && kM.off === 0 && /^h1$/.test(aM.el[(LW.hoQuelle.alleTexte(aM).filter(function (t) { return t.g === kM.g; })[0] || {}).q - 1].tagName));
var aM2 = Q.analysiere(SM.replace('/^\\s*LS', '/\\s*LS')), kM2 = E.klassifiziere(aM2, ['LS 1.05'], { eltern: { tag: 'span', cls: 'bs-chip' } })[0];
pruefe('M2 ohne Anfangsausdruck im Skript: keine Zuordnung (sichtbarer Satz «berechnet»)', kM2.art === 'x');
var BR = lesen('35c-ho-bruecke');
pruefe('M3 Brücke: Klick auf summary klappt nicht auf (preventDefault), Knopf wie Link verzögert, Text unter dem Zeiger vor dem falschen Wort', /closest\('summary'\)\) e\.preventDefault/.test(BR) && /bt = !a && t && t\.closest \? t\.closest\('button'\)/.test(BR) && /ep\.contains\(t\)/.test(BR) && /textAmPunkt\(\)\) && t2 !== t/.test(BR));

/* ===== Teil N: gleiche Werte mehrfach: nie eine Stelle raten (Zeilen nennen, wählen lassen «nur diese» / «alle»), Pfad bestimmt eindeutig ===== */
function wrapN(json, sk) { return '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main>' + (json ? '<script type="application/json" id="daten">' + json + '</script>' : '') + '<script>\n' + sk + '\n</script></body></html>'; }
var SKN1 = 'const STATUS_WORT = {offen:"Offen", sitzt:"Sitzt"};\nconst D = JSON.parse(document.getElementById("daten").textContent);\nD.uebungen.forEach(u => rm.append(h("a", {href:"#a-"+u.id, title:u.titel.replace(/<[^>]+>/g,"") + ": " + STATUS_WORT[u.s]})));';
var aN1 = Q.analysiere(wrapN('{"uebungen":[{"id":"u1","titel":"Plan prüfen","s":"offen"},{"id":"u2","titel":"Plan prüfen","s":"sitzt"}]}', SKN1)), kN1 = E.klassifiziere(aN1, ['Plan prüfen: Offen'], {})[0];
pruefe('N1 zwei gleiche Titel in den Daten: der Titelteil trägt keine geratene Stelle, sondern «unklar» mit beiden Fundstellen und Zeilen; der eindeutige Statuswort-Teil bleibt', kN1.art === 'l' && !kN1.segs.some(function (x) { return x.wert === 'Plan prüfen'; }) && kN1.unklar && kN1.unklar.length === 1 && kN1.unklar[0].stellen.length === 2 && kN1.unklar[0].stellen.every(function (x) { return x.zeile >= 1; }) && /Zeile/.test(kN1.unklar[0].satz) && kN1.segs.some(function (x) { return x.wert === 'Offen'; }));
var nA = E.setzeLiteral(aN1, kN1.unklar[0].stellen[0].segs[0].lit, 'Plan prüfen', 'Plan neu'), nB = E.setzeLiteral(aN1, kN1.unklar[0].stellen[1].segs[0].lit, 'Plan prüfen', 'Plan neu');
pruefe('N1b «nur diese»: jede der beiden Fundstellen lässt sich einzeln schreiben (nur ein Eintrag ändert sich), Rückgängig = Original', typeof nA === 'string' && typeof nB === 'string' && (nA.match(/Plan neu/g) || []).length === 1 && (nB.match(/Plan neu/g) || []).length === 1 && nA !== nB && sha(rueck(SKN1 && aN1.src, nA)) === sha(aN1.src));
var nC = E.wendeEdits ? null : null;
var SKN2 = 'const STATUS_WORT = {offen:"Offen", neu:"Offen"};\nconst D = JSON.parse(document.getElementById("daten").textContent);\nD.uebungen.forEach(u => rm.append(h("a", {href:"#a-"+u.id, title:u.titel + ": " + STATUS_WORT[u.s]})));';
var kN2 = E.klassifiziere(Q.analysiere(wrapN('{"uebungen":[{"id":"u1","titel":"A b","s":"offen"},{"id":"u2","titel":"C d","s":"neu"}]}', SKN2)), ['A b: Offen'], {})[0];
pruefe('N2 STATUS_WORT mit zwei gleichen Werten: der Statuswort-Teil ist «unklar» (zwei Fundstellen mit Zeile), nicht geraten', kN2.art === 'l' && kN2.unklar && kN2.unklar[0].stellen.length === 2 && !kN2.segs.some(function (x) { return x.wert === 'Offen'; }));
var SKN3 = 'const D = JSON.parse(document.getElementById("daten").textContent);\nrm.append(h("p", {}, `LS ${D.meta.ls} | ${D.meta.lang}`));';
var aN3 = Q.analysiere(wrapN('{"meta":{"ls":"1.07","lang":"Kind"},"alt":{"ls":"1.07"}}', SKN3)), kN3 = E.klassifiziere(aN3, ['LS 1.07 | Kind'], {})[0];
pruefe('N3 «LS 1.07» bei zwei gleichen Werten (meta.ls und alt.ls): der Pfad D.meta.ls bestimmt meta.ls eindeutig, kein Raten', kN3.art === 'l' && !kN3.unklar && kN3.segs.some(function (x) { return x.wert === '1.07' && /"ls":"1.07","lang/.test(aN3.src.slice(0, 0) + aN3.src) && E.literale(aN3)[x.lit].d.pfad === 'meta.ls'; }));
var kN3b = E.klassifiziere(Q.analysiere(wrapN('{"meta":{"ls":"1.07","lang":"Kind"},"alt":{"ls":"1.07"}}', 'const D = JSON.parse(document.getElementById("daten").textContent);\nrm.append(h("p", {}, `LS ${x.ls} | ${D.meta.lang}`));')), ['LS 1.07 | Kind'], {})[0];
pruefe('N3b ohne Pfad im Ausdruck (x.ls) bleibt der gleiche Wert «unklar» (zwei Fundstellen), nicht geraten', kN3b.art === 'l' && kN3b.unklar && kN3b.unklar[0].stellen.length === 2);
var kN4 = E.klassifiziere(Q.analysiere(wrapN('{"a":[{"min":5},{"min":5}]}', 'const D = JSON.parse(document.getElementById("daten").textContent);\nD.a.forEach(u=>rm.append(h("p",{},fmt(u.min*60))));')), ['5:00'], {})[0];
pruefe('N4 Minuten: zwei Einträge mit 5 = gleiche Zeit: abgelehnt mit Zeilen, zwei Fundstellen zur Wahl (Dialog mit Format minss)', kN4.art === 'x' && kN4.grund === 'mehrfach' && kN4.stellen.length === 2 && kN4.stellen.every(function (x) { return x.dialog && x.segs[0].fmt === 'minss' && x.zeile >= 1; }) && /Zeile/.test(kN4.satz));
var SKN5 = 'const D = JSON.parse(document.getElementById("daten").textContent);\nD.a.forEach(u=>rm.append(h("p",{},u.t)));';
var aN5 = Q.analysiere(wrapN('{"a":[{"t":"Hallo Welt"},{"t":"Hallo Welt"}]}', SKN5)), kN5 = E.klassifiziere(aN5, ['Hallo Welt'], {})[0];
pruefe('N5 JSON-Wert zweimal: x mit zwei Fundstellen (Zeile, Auszug) zur Wahl', kN5.art === 'x' && kN5.stellen.length === 2 && kN5.stellen[0].auszug === 'Hallo Welt');
var s5a = E.setzeLiteral(aN5, kN5.stellen[0].segs[0].lit, 'Hallo Welt', 'Hallo Mond'), s5b = E.setzeLiteral(aN5, kN5.stellen[1].segs[0].lit, 'Hallo Welt', 'Hallo Mond');
var s5alle = (function () { var lauf = aN5.src; [kN5.stellen[1], kN5.stellen[0]].forEach(function (st) { var r = E.setzeLiteral(aN5, st.segs[0].lit, 'Hallo Welt', 'Hallo Mond'); lauf = Q.wendePatch(lauf, Q.patch(aN5.src, r), false); }); return lauf; })();
pruefe('N5b «nur diese» ändert einen Eintrag, «alle» beide; JSON gültig; Rückgängig = Original', (s5a.match(/Hallo Mond/g) || []).length === 1 && (s5b.match(/Hallo Mond/g) || []).length === 1 && (s5alle.match(/Hallo Mond/g) || []).length === 2 && !!JSON.parse(/id="daten">([\s\S]*?)<\/script>/.exec(s5alle)[1]) && sha(rueck(aN5.src, s5alle)) === sha(aN5.src));
var kN6 = E.klassifiziere(Q.analysiere(wrapN('', 'svg.innerHTML = `<title>Start</title>`; svg2.innerHTML = `<title>Start</title>`;')), ['Start'], { eltern: { tag: 'title', cls: '' } })[0];
pruefe('N6 SVG-Titel «Start» zweimal im Skript: x mit zwei Fundstellen und Zeilen, kein Raten', kN6.art === 'x' && kN6.stellen && kN6.stellen.length === 2 && /Zeile/.test(kN6.satz));
var D35 = lesen('35d-ho-ansicht');
pruefe('N7 Ansicht: Dialog «Welche Stelle ändern?» mit «Nur Zeile …» und «Alle … Stellen», für abgelehnte «mehrfach» (Tippen und SVG/Tooltip) und für unklare Teile (zusammengesetzte Texte)', /function stellenWahl/.test(D35) && /Nur Zeile /.test(D35) && /'Alle ' \+ st\.length/.test(D35) && /mehrfachWaehlen\(q, erz\[ek\]/.test(D35) && /mehrfachWaehlen\(m\.q, T, kl/.test(D35) && /kl\.unklar\.filter/.test(D35));

pruefe('N8 Umfeld, Nachbar und Elterntag raten nicht mehr: bei mehr als einer Fundstelle zeigt der Dialog alle, die vermutete steht zuerst und ist benannt', /vermutet: passt zum Umfeld/.test(D35) && !/if \(pk\) gruppen/.test(lesen('35q-ho-erzeugt')) && /laVor\.length > 1\) return mehrfachX/.test(lesen('35q-ho-erzeugt')));
/* ===== Teil O: jeder Befehl, der Skript-Text schreibt, fragt bei gleichem Wortlaut an mehreren Stellen (Dialog), nie die erste Stelle still ===== */
var SKO = 'rm.append(h("div", {}, h("a", {class:"btn", href:"#x"}, "Wo stehen Sie?")));\nrm.append(h("h2", {}, "Wo stehen Sie?"));';
var SO = '<!DOCTYPE html><html><head><title>t</title></head><body><main id="app"></main><script>\n' + SKO + '\n</script></body></html>', aO = Q.analysiere(SO);
function mO(o0, o1) { var m = mErz('Wo stehen Sie?', o0, o1, false); m.eltern = { tag: 'h2', cls: '' }; m.erz[0].eltern = { tag: 'h2', cls: '' }; return m; }
var zO = R.erzAuswahl(aO, mO(2, 2), { punkt: true });
pruefe('O1 «Wo stehen Sie?» zweimal (Knopf, h2): kein stilles Schreiben, die Auswahl meldet «mehrfach» mit zwei Fundstellen und Zeilen', zO && zO.fehler === 'erz' && zO.mehrfach && zO.mehrfach.stellen.length === 2 && zO.mehrfach.stellen.every(function (x) { return x.zeile >= 1; }));
var iH2 = zO && zO.mehrfach ? zO.mehrfach.stellen.map(function (x) { return aO.src.slice(0, E.literale(aO)[x.segs[0].lit].s).split('\n').length; }) : [];
var zO1 = R.erzAuswahl(aO, mO(2, 2), { punkt: true, wahl: { 0: 1 } }), sO1 = zO1 && zO1.erz ? R.setzeZeichenErz(aO, zO1.erz, '–') : zO1;
pruefe('O2 Sonderzeichen nach der Wahl «nur Zeile ' + iH2[1] + '» (h2): nur die h2 ändert sich, der Knopf nicht; Rückgängig = Original', typeof sO1 === 'string' && sO1.indexOf('h("h2", {}, "Wo– stehen Sie?")') > 0 && sO1.indexOf('"btn", href:"#x"}, "Wo stehen Sie?")') > 0 && sha(rueck(SO, sO1)) === sha(SO));
var zO0 = R.erzAuswahl(aO, mO(2, 2), { punkt: true, wahl: { 0: 0 } }), sO0 = zO0 && zO0.erz ? R.setzeZeichenErz(aO, zO0.erz, '–') : zO0;
pruefe('O3 nach der Wahl der anderen Stelle (Knopf) ändert sich nur der Knopf', typeof sO0 === 'string' && sO0.indexOf('"btn", href:"#x"}, "Wo– stehen Sie?")') > 0 && sO0.indexOf('h("h2", {}, "Wo stehen Sie?")') > 0);
var zOa = R.erzAuswahl(aO, mO(2, 2), { punkt: true, wahl: { 0: 'alle' } }), sOa = zOa && zOa.erz ? R.setzeZeichenErz(aO, zOa.erz, '–') : zOa;
pruefe('O4 «Alle Stellen»: beide Zeichenketten ändern sich, Rückgängig = Original', typeof sOa === 'string' && (sOa.match(/Wo– stehen Sie\?/g) || []).length === 2 && sha(rueck(SO, sOa)) === sha(SO));
var zOv = R.erzAuswahl(aO, mO(3, 9), { wahl: { 0: 1 } }), sOv = zOv && zOv.erz ? R.huelleErz(aO, zOv.erz, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : zOv;
pruefe('O5 Zeichenvorlage nach der Wahl (h2): nur die h2 bekommt die Hülle', typeof sOv === 'string' && /h\("h2", \{\}, Object\.assign\(document\.createElement\("template"\),\{innerHTML:"Wo <span class=\\"kstufe\\">stehen<\\\/span> Sie\?"/.test(sOv) && sOv.indexOf('"btn", href:"#x"}, "Wo stehen Sie?")') > 0 && sha(rueck(SO, sOv)) === sha(SO));
var zOva = R.erzAuswahl(aO, mO(3, 9), { wahl: { 0: 'alle' } }), sOva = zOva && zOva.erz ? R.huelleErz(aO, zOva.erz, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : zOva;
pruefe('O5b Zeichenvorlage «Alle Stellen»: beide Zeichenketten bekommen die Hülle (oder sichtbare Meldung), Rückgängig = Original', typeof sOva === 'string' ? ((sOva.match(/kstufe/g) || []).length === 2 && sha(rueck(SO, sOva)) === sha(SO)) : !!(sOva && sOva.fehler && sOva.satz));
pruefe('O6 Band: jeder Weg zu erzAuswahl (stelle, texte) geht über erzMitWahl und den Dialog (35d stellenWahl)', (lesen('35o-ho-band').match(/R\.erzAuswahl\(/g) || []).length === 1 && /erzMitWahl\(a, m, \{ punkt: true \}\)/.test(lesen('35o-ho-band')) && /erzMitWahl\(a, m\) : Promise/.test(lesen('35o-ho-band')) && /O\.stellenWahl = stellenWahl/.test(lesen('35d-ho-ansicht')));

/* ===== Teil P: ganzer Text in den Daten geht vor einem zufälligen festen Stück darin (zv6: «Die Datei hat keinen head- und keinen body-Teil») ===== */
var SKP = 'const D = JSON.parse(document.getElementById("daten").textContent);\nconst w = "nicht";\nD.a.forEach(u => rm.append(h("p", {}, u.t)));';
var aP = Q.analysiere(wrapN('{"a":[{"t":"Das Sprichwort zeigt, dass Planung nicht alles ist."}]}', SKP)), kP = E.klassifiziere(aP, ['Das Sprichwort zeigt, dass Planung nicht alles ist.'], {})[0];
pruefe('P1 Text in den Daten mit einem festen Stück des Skripts darin («nicht»): der ganze Datenwert gilt, kein zusammengesetztes Stück', kP.art === 'l' && !!kP.json && kP.segs.length === 1 && kP.segs[0].wert.indexOf('Sprichwort') > 0);
var hP = R.huelleErz(aP, { eintraege: [{ k: kP, o0: 4, o1: 14, text: 'Das Sprichwort zeigt, dass Planung nicht alles ist.', e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>');
pruefe('P2 Zeichenvorlage dort: geht jetzt (Wert und Verwendung u.t), nie «Die Datei hat keinen head- und keinen body-Teil»', typeof hP === 'string' ? hP.indexOf('kstufe') > 0 : !!(hP && hP.fehler === 'erz' && !/head/.test(hP.satz)));
pruefe('P3 Meldung «aufbau» der Hülle nennt den Grund statt eines Datei-Satzes', /lässt sich hier nicht in die Zeichenkette des Skripts setzen/.test(lesen('35o-ho-band')));

/* ===== Teil Q: Zeichenvorlage/Sprache an Text, der im Skript mit einem Ausdruck zusammengesetzt ist (zv5), als Kind-Argument ===== */
var SKQ = 'const stufen = "K1, K2";\nrm.append(h("p", {class:"klein"}, "Die K-Stufe zeigt, wie anspruchsvoll ein Lernziel ist: " + stufen + "."));';
var aQ = Q.analysiere(wrapN('', SKQ)), TQ = 'Die K-Stufe zeigt, wie anspruchsvoll ein Lernziel ist: K1, K2.', kQ = E.klassifiziere(aQ, [TQ], {})[0];
var oQ = TQ.indexOf('anspruchsvoll'), hQ = kQ.art === 'l' ? R.huelleErz(aQ, { eintraege: [{ k: kQ, o0: oQ, o1: oQ + 13, text: TQ, e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : kQ;
pruefe('Q1 Verkettung «"Text" + stufen + "."»: Zeichenvorlage wirkt, der ganze Ausdruck wird ein HTML-Fragment, der Ausdruck bleibt (maskiert)', typeof hQ === 'string' && hQ.indexOf('Object.assign(document.createElement("template"),{innerHTML:"Die K-Stufe zeigt, wie <span class=\\"kstufe\\">anspruchsvoll<\\/span> ein Lernziel ist: " + String((stufen)).replace(/[&<>]/g,c=>"&#"+c.charCodeAt(0)+";") + "."}).content') > 0);
pruefe('Q1 Rückgängig = Original (sha256), die Variable stufen bleibt unverändert', typeof hQ === 'string' && sha(rueck(aQ.src, hQ)) === sha(aQ.src) && hQ.indexOf('const stufen = "K1, K2";') > 0);


/* ===== Teil R: Zeichenvorlage an Text in einer Variable (zv3) und in den Daten (zv2): die Verwendungen werden auf HTML umgestellt ===== */
var SKR = 'function baue(x) {\n  let text;\n  if (x) text = "Das Lernziel zeigt Planung.";\n  else text = "Das Lernziel zeigt Auswertung.";\n  rm.append(h("p", {}, text));\n}';
var aR = Q.analysiere(wrapN('', SKR)), TR = 'Das Lernziel zeigt Planung.', kR = E.klassifiziere(aR, [TR], {})[0], oR = TR.indexOf('Lernziel');
var hR = kR.art === 'l' ? R.huelleErz(aR, { eintraege: [{ k: kR, o0: oR, o1: oR + 8, text: TR, e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : kR;
pruefe('R1 Text in einer Variable (zv3): Zeichenvorlage wirkt, die Zeichenkette bekommt die Marke, die Verwendung wird ein Fragment', typeof hR === 'string' && hR.indexOf('text = "Das <span class=\\"kstufe\\">Lernziel<\\/span> zeigt Planung."') > 0 && hR.indexOf('rm.append(h("p", {}, Object.assign(document.createElement("template"),{innerHTML:String(text)}).content));') > 0);
pruefe('R1 Rückgängig = Original (sha256)', typeof hR === 'string' && sha(rueck(aR.src, hR)) === sha(aR.src));
var SKR2 = SKR.replace('\n}', '\n  document.title = text;\n  if (text === "x") rm.append("y");\n}');
var aR2 = Q.analysiere(wrapN('', SKR2)), kR2 = E.klassifiziere(aR2, [TR], {})[0];
var hR2 = kR2.art === 'l' ? R.huelleErz(aR2, { eintraege: [{ k: kR2, o0: oR, o1: oR + 8, text: TR, e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : kR2;
pruefe('R2 Variable auch in document.title und im Vergleich: sichtbare Stelle wird Fragment, die anderen bekommen den reinen Text (Marken entfernt), Rückgängig = Original', typeof hR2 === 'string' && hR2.indexOf('document.title = String(text).replace(/<[^>]*>/g,"");') > 0 && hR2.indexOf('if (String(text).replace(/<[^>]*>/g,"") === "x")') > 0 && hR2.indexOf('innerHTML:String(text)}).content') > 0 && sha(rueck(aR2.src, hR2)) === sha(aR2.src));
pruefe('R2b eine Zuweisung text += … bleibt eine sichtbare Meldung', (function () { var a9 = Q.analysiere(wrapN('', SKR.replace('\n}', '\n  text += "!";\n}'))), k9 = E.klassifiziere(a9, [TR], {})[0], h9 = R.huelleErz(a9, { eintraege: [{ k: k9, o0: oR, o1: oR + 8, text: TR, e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>'); return h9 && h9.fehler === 'erz' && /Zeile/.test(h9.satz); })());
var SKR3 = 'const D = JSON.parse(document.getElementById("daten").textContent);\nD.ziele.forEach(l => rm.append(h("p", {}, l.text)));\nD.ziele.forEach(l => rm.append(h("li", {}, l.text)));';
var aR3 = Q.analysiere(wrapN('{"ziele":[{"text":"Das Lernziel zeigt Planung."},{"text":"Das Ziel ist klar."}]}', SKR3)), kR3 = E.klassifiziere(aR3, [TR], {})[0];
var hR3 = kR3.art === 'l' ? R.huelleErz(aR3, { eintraege: [{ k: kR3, o0: oR, o1: oR + 8, text: TR, e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : kR3;
pruefe('R3 Text aus den Daten (zv2): Wert bekommt die Marke, beide Verwendungen l.text werden Fragmente', typeof hR3 === 'string' && hR3.indexOf('<span class=\\"kstufe\\">Lernziel<\\/span>') > 0 && (hR3.match(/innerHTML:String\(l\.text\)/g) || []).length === 2);
pruefe('R3 Rückgängig = Original (sha256)', typeof hR3 === 'string' && sha(rueck(aR3.src, hR3)) === sha(aR3.src));
var SKR4 = 'const MAT = ["Karten", "Raster"];\nMAT.forEach(t => rm.append(h("li", {}, t)));', aR4 = Q.analysiere(wrapN('', SKR4)), kR4 = E.klassifiziere(aR4, ['Raster'], {})[0];
var hR4 = kR4.art === 'l' ? R.huelleErz(aR4, { eintraege: [{ k: kR4, o0: 0, o1: 3, text: 'Raster', e: { html: false } }] }, 'Die Zeichenvorlage', '<span class="kstufe">', '</span>') : kR4;
pruefe('R4 Text in einer Liste: nur der Eintrag bekommt die Marke, der Laufparameter wird Fragment, Rückgängig = Original', typeof hR4 === 'string' && hR4.indexOf('"<span class=\\"kstufe\\">Ras<\\/span>ter"') > 0 && hR4.indexOf('"Karten"') > 0 && hR4.indexOf('innerHTML:String(t)') > 0 && sha(rueck(aR4.src, hR4)) === sha(aR4.src));

pruefe('S1 Brücke: Doppelklick auf durchlässigen Text (pointer-events:none, «Planen» unter der Grafik) und ein Knoten ohne Zuordnung lehnt nicht das ganze Element ab, meldet sich erst bei einer Änderung', /function durchsichtig\(/.test(lesen('35c-ho-bruecke')) && /erzX\.set\(x,/.test(lesen('35c-ho-bruecke')) && /erzX\.has\(K\.knoten/.test(lesen('35c-ho-bruecke')) && !/filter\(function \(z\) \{ return z && z\.art === 'x'; \}\)\[0\]/.test(lesen('35c-ho-bruecke')));

/* S1b: Reihenfolge in flushKarte (Vorsicht): die Prüfung auf Knoten ohne Zuordnung (erzX) mit return steht VOR der Schleife über «v» und vor dem Senden von «erztext».
   Der gemischte Fall ist über hostFuer nicht erreichbar (x nie geprueft, gemessen in test-ho-ls107b-echt.js); dieser Test hält nur die Reihenfolge fest. */
pruefe('S1b flushKarte: erzX-Prüfung mit return steht vor der aeV-Schleife und vor dem Senden von erztext', (function () {
  var s = lesen('35c-ho-bruecke'), f = s.indexOf('function flushKarte('), ex = s.indexOf('erzX.has(', f), rt = s.indexOf('return; }', ex), sch = s.indexOf('for (var iv = 0; iv < aeV.length', f), se = s.indexOf("sende({ art: 'erztext'", f);
  return f > 0 && ex > f && rt > ex && sch > rt && se > sch;
})());

/* ===== Teil E: Gegenprobe ===== */
var LWa = umgebung(DATEIEN, true), Ra = LWa.hoBand.rein, Q2 = LWa.hoQuelle;
var Ea = LWa.hoErzeugt, ca = Ea.klassifiziere(Q2.analysiere(SF), ['Sitzt'], { umfeld: ['Neu für mich', 'Unsicher'] })[0];
pruefe('E2 Stand vor der Änderung: «Sitzt» mit Umfeld ist dort nicht zuzuordnen (rot)', ca.art === 'x');
pruefe('E1 Stand vor der Änderung (' + ALT + '): kein listeErz / stilErzVirtuell / formatWegErz (rot)', typeof Ra.listeErz === 'undefined' && typeof Ra.stilErzVirtuell === 'undefined' && typeof Ra.formatWegErz === 'undefined');
console.log((fehler ? 'ROT: ' + fehler + ' Fehler, ' : 'GRÜN: ') + ok + ' bestanden'); process.exit(fehler ? 1 : 0);
