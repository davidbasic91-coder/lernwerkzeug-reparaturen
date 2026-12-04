/* test-ho-skriptfett.js (nacht-skriptfett): Fett/Kursiv/Unterstrichen auf Text, den das Skript der Datei als REINEN Text einsetzt (Fall lernbegleiter-ls107). Entscheid David 04.12.2026:
   «nicht ablehnen. Ganzes Element über Stil ohne Skriptänderung; einzelne Wörter: das Werkzeug darf das Skript an dieser Stelle anpassen (reiner Text → HTML nur dort),
   Rückgängig muss byte-gleich zurückführen.»
   Reine Logik ohne Browser (Quelle 35b, Zuordnung 35q, Band 35o, Brücke 35c).
   Teil A: Aufruf-Kontext jeder Zeichenkette (skanne): Aufruf-Name, Nummer des Arguments, ganzes Argument, Rahmen.
   Teil B: E.stelle: welche Stelle lässt sich umstellen (textContent, Kindtext von h/append, Vorlage), welche nicht (Bedingung, Verkettung, Liste, Hilfsfunktion).
   Teil C: Wort in reinem Text: Fett wirkt nur an der Stelle (Byte-Vergleich: alles ausserhalb der Zeile bleibt), maskiert (& < >), Vorlage mit ${…} maskiert die Ausdrücke,
           Rückgängig = Original (sha256), ein zweites Wort in derselben Zeichenkette, Kursiv und Unterstrichen.
   Teil D: Ehrliche Ablehnung mit Grund (Bedingung, Verkettung, Liste, Hilfsfunktion), Quelle bleibt unverändert.
   Teil E: Ganzes Element vom Skript: Stilregel im <style data-lw-erzstil>, Skript unverändert, Schalter (zweites Mal entfernt), Kursiv dazu, Rückgängig = Original, unsicherer Selektor abgelehnt.
   Teil F: Brücke: Botschaften wahl (sel) und auswahl (ganz) werden geprüft, ein Selektor mit { } oder Anführungszeichen fällt weg.
   Teil G: Gegenprobe: dieselben Fälle mit dem Stand vor der Änderung (Commit 92a28de) müssen rot sein.
   Teil H (optional, ARTB_DATEIEN = Ordner mit den Testdateien): echte Datei lernbegleiter-ls107.html: Fett an Stellen verschiedener Art, Rückgängig = Original, jede andere Zeile des Skripts unverändert.
   Aufruf: node material-bau/werkzeug/test-ho-skriptfett.js  (Exit 1 bei Fehler) */
'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0, ALT = '92a28de';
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
var LW = umgebung(DATEIEN), Q = LW.hoQuelle, E = LW.hoErzeugt, R = LW.hoBand.rein, B = LW.hoBruecke;
function rueck(alt, neu) { return Q.wendePatch(neu, Q.patch(alt, neu), true); }
function qVon(a, tag, nr) { var k = 0; for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && k++ === (nr || 0)) return i + 1; return 0; }

/* ---- Datei wie lernbegleiter-ls107: Seite aus h()-Aufrufen, ein Skript ---- */
var Z = [
  /* 0 */ 'const a1 = h("button", {type:"button", class:"btn"}, "Antwort prüfen");',
  /* 1 */ 'bT.textContent = "Alle Schritte gezeigt";',
  /* 2 */ 'rm.append(h("p", {class:"titel"}, `Fast. ${e.r} von ${e.m} stimmen.`));',
  /* 3 */ 'box.append("Schreiben Sie zuerst Ihre eigene Antwort. ", h("em", {}, "Aus dem Vergleich"));',
  /* 4 */ 'const wort = ok ? "Richtig." : "Noch nicht.";',
  /* 5 */ 'h("span", {}, "Nachlesen: " + u.quelle);',
  /* 6 */ 'const LISTE = ["Karten", "Raster"];',
  /* 7 */ 'const b9 = knopf("Zurücksetzen", "btn klein line", fn);',
  /* 8 */ 'h("p", {class:"hinweis"}, "Rot & grün <3 und >4 Stellen");',
  /* 9 */ 'x.textContent = "Lösung" + zusatz;',
  /* 10 */ 'h("p", {}, "Zwei Wörter hier");',
  /* 11 */ 'function knopf(text, klasse, onclick){ return h("button", {type:"button", class:klasse, onclick}, text); }',
  /* 12 */ 'function warne(text, titel){ alert(text); document.title = "Warnung: " + titel; }',
  /* 13 */ 'warne("Achtung Eingabe prüfen", "Kopf");'
];
var SKRIPT = Z.join('\n');
var SC = '<!DOCTYPE html><html><head><title>t</title><style>p{margin:0}</style></head><body><main id="app"><p id="s">Statisch</p></main><script>\n' + SKRIPT + '\n</script></body></html>';
var aC = Q.analysiere(SC), qMain = qVon(aC, 'main');
function mErz(wert, o0, o1, tag) {
  return { q: qMain, i0: 1, o0: o0, i1: 1, o1: o1, anzahl: 5, texte: [wert], herk: [-1], hoff: [0], erz: [{ k: 0, wert: wert, eltern: { tag: tag || 'p', cls: '' }, nachbar: { vor: null, nach: null }, html: false, svg: false }], umfeld: [] };
}
function huelle(a, m, art) { var z = R.erzAuswahl(a, m); return z && z.erz ? R.formatiereErz(a, z.erz, art || 'fett', 'mehrheit', art === 'kursiv' ? 'Kursiv' : art === 'unterstrichen' ? 'Unterstrichen' : 'Fett') : z; }
function zeile(src, nr) { return src.split('\n').filter(function (z) { return z.length; })[nr]; }
function ausserhalbGleich(alt, neu, nr) {   // alle Zeilen ausser der Zeile nr bleiben Byte für Byte gleich
  var a1 = alt.split('\n'), b1 = neu.split('\n'); if (a1.length !== b1.length) return false;
  var start = alt.split('\n').findIndex(function (z) { return z === Z[0]; });
  for (var i = 0; i < a1.length; i++) if (i !== start + nr && a1[i] !== b1[i]) return false;
  return true;
}

/* ================= Teil A: Aufruf-Kontext ================= */
var LA = E.literale(aC);
function litVon(wert) { return LA.filter(function (l) { return l.wert === wert; })[0]; }
gleich('A1 h("button", {…}, "Antwort prüfen"): Aufruf h, Argument 2, ganzes Argument', (function () { var c = litVon('Antwort prüfen').ctx; return [c.aufruf, c.arg, c.ganz]; })(), ['h', 2, true]);
gleich('A2 textContent = "…": kein Aufruf', (function () { var c = litVon('Alle Schritte gezeigt').ctx; return [c.aufruf, c.ganz]; })(), [null, false]);
gleich('A3 append("…", h(…)): Aufruf append, Argument 0', (function () { var c = litVon('Schreiben Sie zuerst Ihre eigene Antwort. ').ctx; return [c.aufruf, c.arg, c.ganz]; })(), ['append', 0, true]);
gleich('A4 Vorlage: Stücke kennen die ganze Vorlage und die Ausdrücke', (function () { var l = litVon('Fast. '); return [l.teil, !!l.vl, l.vl.ausdr.length, SC.slice(l.vl.s, l.vl.e)]; })(), [true, true, 2, '`Fast. ${e.r} von ${e.m} stimmen.`']);
gleich('A5 "Nachlesen: " + x: nicht ganzes Argument', litVon('Nachlesen: ').ctx.ganz, false);
gleich('A6 Liste: Rahmen [', litVon('Karten').ctx.rahmen, '[');

/* ================= Teil B: E.stelle ================= */
function stelleVon(wert) { return E.stelle(aC.src, litVon(wert)); }
gleich('B1 h()-Kindtext -> kind', stelleVon('Antwort prüfen').art, 'kind');
gleich('B2 textContent = -> inhalt', stelleVon('Alle Schritte gezeigt').art, 'inhalt');
gleich('B3 Vorlage als Kindtext -> kind (ganze Vorlage)', (function () { var s = stelleVon('Fast. '); return [s.art, !!s.vl]; })(), ['kind', true]);
gleich('B4 append(Text) -> kind', stelleVon('Schreiben Sie zuerst Ihre eigene Antwort. ').art, 'kind');
gleich('B5 Bedingung (? :) -> nein, Grund', [stelleVon('Richtig.').art, stelleVon('Richtig.').grund], [null, 'bedingung']);
gleich('B6 Verkettung (+) als ganzes Kind-Argument -> kind (nacht-ls107b: wird gebaut, Ausdruck maskiert)', [stelleVon('Nachlesen: ').art, !!stelleVon('Nachlesen: ').vk], ['kind', true]);
gleich('B7 Liste -> nein (wert)', [stelleVon('Karten').art, stelleVon('Karten').grund], [null, 'wert']);
gleich('B8 Hilfsfunktion knopf("…", …), die den Text als Kindtext an h() weitergibt -> kind (via)', [stelleVon('Zurücksetzen').art, stelleVon('Zurücksetzen').via, stelleVon('Zurücksetzen').aufruf], ['kind', true, 'knopf']);
gleich('B8b Hilfsfunktion warne("…"), die den Text anders verwendet -> nein (aufruf)', [stelleVon('Achtung Eingabe prüfen').art, stelleVon('Achtung Eingabe prüfen').grund, stelleVon('Achtung Eingabe prüfen').aufruf], [null, 'aufruf', 'warne']);
gleich('B9 textContent = "…" + x -> nein', stelleVon('Lösung').art, null);

/* ================= Teil C: Wort in reinem Text ================= */
var s1 = huelle(aC, mErz('Antwort prüfen', 0, 7));
pruefe('C1 h()-Kindtext: Fett um «Antwort», Ausgabe als Fragment mit HTML nur dort', typeof s1 === 'string' && s1.indexOf('h("button", {type:"button", class:"btn"}, Object.assign(document.createElement("template"),{innerHTML:"<b>Antwort<\\/b> prüfen"}).content);') > 0);
pruefe('C1 jede andere Zeile des Skripts unverändert (Byte-Vergleich)', ausserhalbGleich(SC, s1, 0));
pruefe('C1 Rückgängig = Original (sha256)', sha(rueck(SC, s1)) === sha(SC));
gleich('C1 ein Patch: nur die eine Stelle', (function () { var p = Q.patch(SC, s1); return [p.alt.indexOf('Object.assign') < 0, p.neu.indexOf('Object.assign') >= 0, p.alt.length < 40]; })(), [true, true, true]);
var s2 = huelle(aC, mErz('Alle Schritte gezeigt', 5, 13));
pruefe('C2 textContent = "…" wird innerHTML = "…<b>Schritte</b>…"', typeof s2 === 'string' && s2.indexOf('bT.innerHTML = "Alle <b>Schritte<\\/b> gezeigt";') > 0 && s2.indexOf('bT.textContent') < 0);
pruefe('C2 übrige Zeilen unverändert, Rückgängig = Original', ausserhalbGleich(SC, s2, 1) && sha(rueck(SC, s2)) === sha(SC));
var s3 = huelle(aC, mErz('Fast. ', 0, 4));
pruefe('C3 Vorlage mit ${…}: Fragment, Ausdrücke maskiert', typeof s3 === 'string' && s3.indexOf('innerHTML:`<b>Fast<\\/b>. ${String((e.r)).replace(/[&<>]/g,c=>"&#"+c.charCodeAt(0)+";")} von ${String((e.m)).replace(') > 0);
pruefe('C3 übrige Zeilen unverändert, Rückgängig = Original', ausserhalbGleich(SC, s3, 2) && sha(rueck(SC, s3)) === sha(SC));
var s3b = huelle(aC, mErz(' stimmen.', 1, 5));
pruefe('C3b Wort im letzten Stück der Vorlage', typeof s3b === 'string' && s3b.indexOf(' <b>stim<\\/b>men.`}).content') > 0);
var s4 = huelle(aC, mErz('Schreiben Sie zuerst Ihre eigene Antwort. ', 0, 9));
pruefe('C4 append("…", …): Fragment als erstes Argument', typeof s4 === 'string' && s4.indexOf('box.append(Object.assign(document.createElement("template"),{innerHTML:"<b>Schreiben<\\/b> Sie zuerst Ihre eigene Antwort. "}).content, h("em"') > 0 && ausserhalbGleich(SC, s4, 3));
var s5 = huelle(aC, mErz('Rot & grün <3 und >4 Stellen', 4, 5));
pruefe('C5 & < > im übrigen Text als Verweise, Fett um «&»', typeof s5 === 'string' && s5.indexOf('innerHTML:"Rot <b>&amp;<\\/b> grün &lt;3 und &gt;4 Stellen"') > 0 && sha(rueck(SC, s5)) === sha(SC));
var s6 = huelle(aC, mErz('Zwei Wörter hier', 0, 4), 'kursiv');
pruefe('C6 Kursiv: <i>', typeof s6 === 'string' && s6.indexOf('innerHTML:"<i>Zwei<\\/i> Wörter hier"') > 0 && ausserhalbGleich(SC, s6, 10));
var s7 = huelle(aC, mErz('Zurücksetzen', 0, 6));
pruefe('C8 über knopf("…", …): Fragment als Text-Argument, Rückgängig = Original', typeof s7 === 'string' && s7.indexOf('const b9 = knopf(Object.assign(document.createElement("template"),{innerHTML:"<b>Zurück<\\/b>setzen"}).content, "btn klein line", fn);') > 0 && sha(rueck(SC, s7)) === sha(SC));
var s6u = huelle(aC, mErz('Zwei Wörter hier', 5, 11), 'unterstrichen');
pruefe('C6 Unterstrichen: <u>', typeof s6u === 'string' && s6u.indexOf('"Zwei <u>Wörter<\\/u> hier"') > 0);
/* nach dem Umstellen ist der Text HTML: ein zweites Wort in derselben Stelle geht über den bekannten Weg (Hülle in HTML-Zeichenkette), Schalter entfernt die Tags */
var aC6 = Q.analysiere(s6);
var mH = mErz('Wörter hier', 0, 6); mH.erz[0].html = true;
var z6 = R.erzAuswahl(aC6, mH), s6b = z6 && z6.erz ? R.formatiereErz(aC6, z6.erz, 'fett', 'mehrheit', 'Fett') : z6;
pruefe('C7 danach ist es HTML (Brücke meldet html): zweites Wort fett geht', typeof s6b === 'string' && s6b.indexOf('<b>Wörter<\\/b>') > 0 && s6b.indexOf('<i>Zwei<\\/i>') > 0);
pruefe('C7 Rückgängig der beiden Schritte = Original', sha(rueck(s6, s6b)) === sha(s6) && sha(rueck(SC, s6)) === sha(SC));

/* ================= Teil D: ehrliche Ablehnung ================= */
function ablehnung(wert, o0, o1) { var r = huelle(aC, mErz(wert, o0, o1)); return r && r.fehler === 'erz' ? r.satz : r; }
var d1 = ablehnung('Richtig.', 0, 4), d2 = ablehnung('Nachlesen: ', 0, 5), d3 = ablehnung('Raster', 0, 3), d4 = ablehnung('Achtung Eingabe prüfen', 0, 7);
pruefe('D1 Bedingung: abgelehnt, sagt «reiner Text» und «Bedingung»', typeof d1 === 'string' && /reiner Text/.test(d1) && /Bedingung/.test(d1));
pruefe('D2 Verkettung: wird gebaut (Fragment mit maskiertem Ausdruck), keine Ablehnung', typeof d2 === 'string' && d2.indexOf('template') > 0 && d2.indexOf('String((u.quelle))') > 0);
pruefe('D3 Liste, die das Skript nirgends durchläuft: sichtbare Meldung mit Grund, nichts geändert', typeof d3 === 'string' && /Liste/.test(d3));
pruefe('D4 Hilfsfunktion warne(), die den Text nicht als Kindtext weitergibt: abgelehnt mit Grund', typeof d4 === 'string' && /Hilfsfunktion/.test(d4));
pruefe('D5 jede Ablehnung nennt, dass nichts geändert wird', [d1, d3, d4].every(function (x) { return /lässt den Text, wie er ist/.test(x); }));
gleich('D6 Text mit versteckter Escape-Folge für & (\\u0026): abgelehnt, nicht falsch maskiert', (function () {
  var s = '<!DOCTYPE html><html><body><main id="m"></main><script>\nh("p", {}, "Rot \\u0026 grün zusammen");\n</script></body></html>', a = Q.analysiere(s);
  var m = { q: qVon(a, 'main'), i0: 0, o0: 0, i1: 0, o1: 3, anzahl: 1, texte: ['Rot & grün zusammen'], herk: [-1], hoff: [0], erz: [{ k: 0, wert: 'Rot & grün zusammen', eltern: { tag: 'p', cls: '' }, nachbar: { vor: null, nach: null }, html: false, svg: false }], umfeld: [] };
  var r = huelle(a, m); return r && r.fehler;
})(), 'erz');

/* ================= Teil E: ganzes Element vom Skript, Stilregel ================= */
var ST = { sel: '#app > section:nth-of-type(2) > p.auftrag', tag: 'p' };
var e1 = R.stilErz(aC, { sel: '#app > p:nth-of-type(2)', tag: 'p' }, 'fett', 'Fett');
pruefe('E1 Fett am ganzen Element: <style data-lw-erzstil> mit einer Regel, Skript unverändert', typeof e1 === 'string' && e1.indexOf('<style data-lw-erzstil>\n#app > p:nth-of-type(2){font-weight:700!important}\n</style>') > 0 && e1.indexOf(SKRIPT) > 0);
pruefe('E1 nur ein Block eingefügt, sonst Byte für Byte gleich (Rückgängig = Original)', sha(rueck(SC, e1)) === sha(SC) && e1.length - SC.length === ('<style data-lw-erzstil>\n#app > p:nth-of-type(2){font-weight:700!important}\n</style>').length);
var aE1 = Q.analysiere(e1);
var e2 = R.stilErz(aE1, { sel: '#app > p:nth-of-type(2)', tag: 'p' }, 'kursiv', 'Kursiv');
pruefe('E2 Kursiv am selben Element: dieselbe Regel, zweite Angabe', typeof e2 === 'string' && e2.indexOf('{font-weight:700!important;font-style:italic!important}') > 0);
var e3 = R.stilErz(Q.analysiere(e2), { sel: '#app > p:nth-of-type(2)', tag: 'p' }, 'fett', 'Fett');
pruefe('E3 Fett nochmals: nur Fett weg (Schalter), Kursiv bleibt', typeof e3 === 'string' && e3.indexOf('{font-style:italic!important}') > 0 && e3.indexOf('font-weight') < 0);
var e4 = R.stilErz(Q.analysiere(e3), { sel: '#app > p:nth-of-type(2)', tag: 'p' }, 'kursiv', 'Kursiv');
gleich('E4 auch Kursiv weg: Block verschwindet, Datei = Original (byte-gleich)', e4, SC);
var e5 = R.stilErz(aE1, { sel: '#app > p:nth-of-type(3)', tag: 'p' }, 'unterstrichen', 'Unterstrichen');
pruefe('E5 zweites Element: eigene Regel in demselben Block', typeof e5 === 'string' && e5.split('<style data-lw-erzstil>').length === 2 && e5.indexOf('#app > p:nth-of-type(3){text-decoration:underline!important}') > 0);
var e6 = R.stilErz(Q.analysiere(e5), { sel: '#app > p:nth-of-type(3)', tag: 'p' }, 'durchgestrichen', 'Durchgestrichen');
pruefe('E6 Unterstrichen und Durchgestrichen zusammen: text-decoration mit beiden Werten', typeof e6 === 'string' && e6.indexOf('text-decoration:underline line-through!important') > 0);
gleich('E7 Selektor mit { oder Anführungszeichen: abgelehnt', [R.stilErz(aC, { sel: 'p{color:red}', tag: 'p' }, 'fett', 'Fett'), R.stilErz(aC, { sel: 'p"x', tag: 'p' }, 'fett', 'Fett')], [{ fehler: 'skript' }, { fehler: 'skript' }]);
gleich('E8 Tiefgestellt geht am ganzen Element nicht (kein Stil dafür): Hinweis statt Änderung', R.stilErz(aC, ST, 'tief', 'Tiefgestellt'), { fehler: 'art' });

/* ================= Teil F: Brücke prüft die neuen Angaben ================= */
var okQ = 5;
var w1 = B.pruefe({ art: 'wahl', q: 2, tag: 'main', kette: [2], text: 'x', anzahl: 1, rechteck: { x: 0, y: 0, b: 1, h: 1 }, sel: '#app > p:nth-of-type(2)', selTag: 'p' }, okQ);
gleich('F1 wahl mit sel: übernommen', [w1 && w1.sel, w1 && w1.selTag], ['#app > p:nth-of-type(2)', 'p']);
var w2 = B.pruefe({ art: 'wahl', q: 2, tag: 'main', kette: [2], text: 'x', anzahl: 1, rechteck: { x: 0, y: 0, b: 1, h: 1 }, sel: 'p{color:red}', selTag: 'p' }, okQ);
gleich('F2 wahl mit sel aus { }: sel fällt weg, Wahl bleibt', [w2 && w2.q, w2 && w2.sel], [2, undefined]);
var w3 = B.pruefe({ art: 'wahl', q: 2, tag: 'main', kette: [2], text: 'x', anzahl: 1, rechteck: { x: 0, y: 0, b: 1, h: 1 }, sel: 'p"x', selTag: 'p' }, okQ);
gleich('F3 wahl mit Anführungszeichen im sel: sel fällt weg', w3 && w3.sel, undefined);
var au = { art: 'auswahl', q: 2, i0: 0, o0: 0, i1: 0, o1: 3, anzahl: 1, texte: ['abc'], ausrichtung: '', schrift: '', groesse: 12, formate: '', herk: [-1], hoff: [0], ganz: { sel: '#app > p:nth-of-type(2)', tag: 'p' } };
gleich('F4 auswahl mit ganz: übernommen', (function () { var r = B.pruefe(au, okQ); return r && r.ganz; })(), { sel: '#app > p:nth-of-type(2)', tag: 'p' });
gleich('F5 auswahl mit ganz.sel aus { }: ganz fällt weg', (function () { var x = JSON.parse(JSON.stringify(au)); x.ganz.sel = 'p}{'; var r = B.pruefe(x, okQ); return [!!r, r && r.ganz]; })(), [true, undefined]);

/* ================= Teil G: Gegenprobe mit dem Stand vor der Änderung ================= */
var LWa = umgebung(DATEIEN, true), Qa = LWa.hoQuelle, Ra = LWa.hoBand.rein, Ea = LWa.hoErzeugt;
gleich('G1 alt: es gab keine Umstellung und keine Stilregel für Skript-Elemente', [typeof Ea.umstellenErz, typeof Ra.stilErz], ['undefined', 'undefined']);
var aAlt = Qa.analysiere(SC);
var zAlt = Ra.erzAuswahl(aAlt, mErz('Antwort prüfen', 0, 7)), rAlt = zAlt && zAlt.erz ? Ra.formatiereErz(aAlt, zAlt.erz, 'fett', 'mehrheit', 'Fett') : zAlt;
pruefe('G2 alt: Fett auf reinen Text abgelehnt («geht hier nicht … reiner Text»)', rAlt && rAlt.fehler === 'erz' && /geht hier nicht: Dieser Text steht im Skript als reiner Text/.test(rAlt.satz));
pruefe('G3 neu: dieselbe Eingabe ändert die Quelle (rot -> grün)', typeof s1 === 'string' && s1 !== SC);

/* ================= Teil H (optional): echte Datei ls107 ================= */
var ORD = process.env.ARTB_DATEIEN || path.join(P, '..', '..', 'testdateien'), F107 = path.join(ORD, 'lernbegleiter-ls107.html');
if (fs.existsSync(F107)) {
  var T107 = fs.readFileSync(F107, 'utf8'), a107 = Q.analysiere(T107), L107 = E.literale(a107).filter(function (l) { return !l.json; });
  var einmal = function (l) { return L107.filter(function (x) { return x.wert === l.wert; }).length === 1; };
  function sichtbar(l) { return /[A-Za-zÄÖÜäöüß]{4,}/.test(l.wert) && /\s/.test(l.wert.trim()) && !/[{};=<>]|^#|px|http/.test(l.wert); }
  function arten(art) {
    return L107.filter(function (l) { var st = E.stelle(T107, l); return !l.teil && st.art === art && sichtbar(l) && einmal(l); }).slice(0, 3);
  }
  [['kind', 'Kindtext von h()'], ['inhalt', 'textContent =']].forEach(function (x) {
    var ls = arten(x[0]);
    pruefe('H ls107 gibt es Stellen der Art ' + x[1] + ' (mindestens 3 bzw. alle vorhandenen)', ls.length >= (x[0] === 'kind' ? 3 : 1));
    ls.forEach(function (l) {
      var T = l.wert, kl = E.klassifiziere(a107, [T], {})[0];
      if (kl.art !== 'l') { pruefe('H ls107 «' + T.slice(0, 30) + '» wird als Zeichenkette im Skript erkannt (art l), ist aber ' + kl.art + (kl.grund ? '/' + kl.grund : ''), false); return; }
      var r = R.formatiereErz(a107, { eintraege: [{ k: kl, o0: 0, o1: Math.min(4, T.length), text: T, e: { html: false } }] }, 'fett', 'mehrheit', 'Fett');
      pruefe('H ls107 ' + x[1] + ' «' + T.slice(0, 30) + '»: Fett gesetzt, Rückgängig = Original (sha256)', typeof r === 'string' && r !== T107 && sha(rueck(T107, r)) === sha(T107));
      var p = typeof r === 'string' ? Q.patch(T107, r) : null;
      pruefe('H ls107 «' + T.slice(0, 30) + '»: der Unterschied zur Datei bleibt bei der einen Stelle (unter 300 Zeichen alt, 500 neu)', !!p && p.alt.length < 300 && p.neu.length < 500);
    });
  });
  var tv = L107.filter(function (l) { return l.teil && l.vl && E.stelle(T107, l).art === 'kind' && l.wert.trim().length >= 5 && einmal(l); })[0];
  if (tv) {
    var kv = E.klassifiziere(a107, [tv.wert], {})[0];
    var rv = kv.art === 'l' ? R.formatiereErz(a107, { eintraege: [{ k: kv, o0: 0, o1: 4, text: tv.wert, e: { html: false } }] }, 'fett', 'mehrheit', 'Fett') : kv;
    pruefe('H ls107 Vorlage mit ${…} «' + tv.wert.slice(0, 20) + '»: Fett gesetzt, Ausdrücke maskiert, Rückgängig = Original', typeof rv === 'string' && /String\(\(/.test(rv) && sha(rueck(T107, rv)) === sha(T107));
  } else pruefe('H ls107 gibt es eine Vorlage mit ${…} als Kindtext', false);
}

console.log((fehler ? 'ROT: ' + fehler + ' Fehler, ' : 'GRÜN: ') + ok + ' bestanden');
process.exit(fehler ? 1 : 0);
