'use strict';
var fs = require('fs'), vm = require('vm');
var P = '/tmp/claude-0/s/114070685768/scratchpad/wt/skriptfett';
var ctx = { console: console, TextEncoder: TextEncoder, Date: Date, Math: Math, JSON: JSON, WeakMap: WeakMap, WeakSet: WeakSet }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(P + '/lib-neu/parse5.js', 'utf8'), ctx); ctx.LW = {};
['35b-ho-quelle', '35c-ho-bruecke', '35q-ho-erzeugt', '35o-ho-band'].forEach(function (f) { vm.runInContext(fs.readFileSync(P + '/src/js/' + f + '.js', 'utf8'), ctx, { filename: f }); });
var Q = ctx.LW.hoQuelle, E = ctx.LW.hoErzeugt;
var src = fs.readFileSync(process.argv[2], 'utf8'), a = Q.analysiere(src), L = E.literale(a);
var z = {}, liste = [], seen = {};
function sicht(l) { var w = l.wert.trim(); return /[A-Za-zÄÖÜäöüß]{3,}/.test(w) && (/\s/.test(w) || /^[A-ZÄÖÜ]/.test(w)) && !/^[a-z-]+(\s[a-z-]+)*$/.test(w) && !/[{};=]|^#|^\.|^var\(|px|^<svg|^http|^M\d/.test(w); }
L.forEach(function (l) {
  if (!sicht(l)) return;
  var st = E.stelle(src, l), key = st.art ? st.art + (st.vl ? ' (Vorlage)' : '') + (st.aufruf ? ' ' + st.aufruf : '') : 'nein: ' + st.grund + (st.aufruf ? ' ' + st.aufruf : '');
  var id = (l.teil && l.vl) ? 'v' + l.vl.s : 'l' + l.i; if (seen[id]) return; seen[id] = 1;
  z[key] = (z[key] || 0) + 1; liste.push(key + ' | ' + l.wert.slice(0, 50).replace(/\n/g, ' '));
});
console.log('Zeichenketten gesamt:', L.length, '; Text-artige (ganze Vorlagen einmal):', liste.length);
Object.keys(z).sort(function (x, y) { return z[y] - z[x]; }).forEach(function (k) { console.log(String(z[k]).padStart(5), k); });
if (process.argv[3]) liste.filter(function (x) { return x.indexOf(process.argv[3]) === 0; }).forEach(function (x) { console.log(x); });
if (process.argv[4]) L.filter(function (l) { return l.wert.indexOf(process.argv[4]) >= 0; }).forEach(function (l) { console.log(JSON.stringify({ wert: l.wert.slice(0, 40), ctx: l.ctx, stelle: E.stelle(src, l), vor: src.slice(l.s - 50, l.s) })); });
if (process.argv[5]) L.filter(function (l) { var st = E.stelle(src, l); return !l.json && !st.art && st.grund === process.argv[5] && sicht(l); }).slice(0, 12).forEach(function (l) { console.log(JSON.stringify(l.wert.slice(0, 40)), '|', src.slice(l.s - 30, l.s).replace(/\n/g, '⏎'), '<<>>', src.slice(l.e, l.e + 14).replace(/\n/g, '⏎')); });
