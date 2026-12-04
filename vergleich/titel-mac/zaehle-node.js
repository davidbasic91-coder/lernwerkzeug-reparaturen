'use strict';
var fs = require('fs'), vm = require('vm'), path = require('path');
var P = process.argv[2], DATEI = process.argv[3];
var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(P, 'lib-neu', 'parse5.js'), 'utf8'), ctx);
ctx.LW = {};
['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(P, 'src', 'js', f + '.js'), 'utf8'), ctx); });
var Q = ctx.LW.hoQuelle, E = ctx.LW.hoErzeugt;
var src = fs.readFileSync(DATEI, 'utf8'), a = Q.analysiere(src);
var j = JSON.parse(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/.exec(src)[1]);
var UE = j.uebungen; console.log('uebungen', UE.length, 'keys', Object.keys(j).join(','));
var ok = 0, bad = [];
UE.forEach(function (u, i) {
  var nr = String(u.lz).replace(/^L/, ''), ti = u.titel.replace(/<[^>]+>/g, ''), T = 'Lernziel ' + nr + ', ' + ti + ': Offen';
  var k = E.klassifiziere(a, [T])[0], L = E.literale(a);
  var sg = k && k.segs ? k.segs.filter(function (s) { return s.daten && L[s.lit].d && L[s.lit].d.key === 'titel'; }) : [];
  var richtig = sg.length === 1 && L[sg[0].lit].d.pfad === 'uebungen[' + i + '].titel' && sg[0].s === T.indexOf(ti) && sg[0].e === T.indexOf(ti) + ti.length;
  if (richtig) ok++; else bad.push({ i: i, T: T, art: k && k.art, grund: k && (k.grund || k.satz), segs: k && k.segs && k.segs.map(function (s) { return [s.s, s.e, L[s.lit].d ? L[s.lit].d.pfad : 'fest:' + L[s.lit].wert]; }) });
});
console.log('Titel-Stueck richtig zugeordnet:', ok, 'von', UE.length);
console.log(JSON.stringify(bad, null, 1));
// Block und Felder für die Vorlage
var v = E.vorlagen(a).filter(function (v) { return v.teile.some(function (t) { return t.t === 'e' && /u\.titel/.test(t.src); }) && v.teile.some(function(t){return t.t==='e'&&/STATUS_WORT\[st\]/.test(t.src);}); });
console.log('Vorlagen mit u.titel+STATUS_WORT[st]:', v.length);
v.forEach(function (x) { var b = E.blockUm(a, x); var f = {}; var re=/(?:^|[^\w$.])u\s*\??\.\s*([A-Za-z_$][\w$]*)/g, m; while((m=re.exec(b))) f[m[1]]=1; console.log('Block', b.length, 'Zeichen, Felder an u:', Object.keys(f).join(',')); });
var okS = 0, okW = 0, W = ['Offen', 'Begonnen', 'Sitzt'];
UE.forEach(function (u, i) {
  var nr = String(u.lz).replace(/^L/, ''), ti = u.titel.replace(/<[^>]+>/g, ''), L = E.literale(a);
  W.forEach(function (w) {
    var T = 'Lernziel ' + nr + ', ' + ti + ': ' + w, k = E.klassifiziere(a, [T])[0];
    var sg = k && k.segs ? k.segs.filter(function (s) { return s.daten && L[s.lit].d.key === 'titel'; }) : [];
    if (sg.length === 1 && L[sg[0].lit].d.pfad === 'uebungen[' + i + '].titel') okW++;
    if (w !== 'Offen') return;
    var neu = E.setzeLiteral(a, sg[0].lit, ti, 'ZQ ' + ti), e = L[sg[0].lit];
    if (typeof neu === 'string' && neu === a.src.slice(0, e.s + 1) + 'ZQ ' + a.src.slice(e.s + 1)) okS++;
    else console.log('setze FEHLER', i, neu && neu.fehler);
  });
});
console.log('alle drei Status-Woerter richtig:', okW, 'von', UE.length * 3, '| setzeLiteral nur die Stelle:', okS, 'von', UE.length);
