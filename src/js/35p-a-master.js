/* == 35p-a-master.js: Master/Muster, Design, Blatt-Design, Vorlagenpaket und Seitenvorlage im Modus «Original bearbeiten» (nacht-par-a, Agent A) ==
   Grundidee: Alles, was diese Befehle schreiben, steht in EINEM markierten Block <style data-lw-master> vor </head>. Der Block besteht aus
   Abschnitten mit Kommentar-Marken:
       /* lw-paket: <id> * /  …Regeln…  /* /lw-paket * /       Vorlagenpaket (Farben, Formatvorlagen als Element-Regeln, Ränder auf Wunsch)
       /* lw-blatt: <id> * /  …          /* /lw-blatt * /       Blatt-Design (ebenso)
       /* lw-design: <Name> * / …        /* /lw-design * /      Design (6 Farbrollen; dazu die :root-Variablen der Datei, deren Rolle bekannt ist)
       /* lw-muster: <Art> * / …         /* /lw-muster * /      Muster (Master) einer Seitenart: eine Stilregel für alle Seiten dieser Art
   Reihenfolge im Block: paket, blatt, design, muster (das Muster gewinnt bei gleicher Eigenschaft, weil es spezifischer ist).
   Seitenart = die Klassen einer Seite (.page) ausser «page» («seite», wenn sie keine weitere hat); ohne .page-Seiten ist die ganze Datei eine Seite
   (Art «dokument», Ziel body).
   Muster: Regel «html:not(#lw-muster) <Seiten der Art>:not([data-lw-muster]), html:not(#lw-muster) [data-lw-muster="<Art>"]» (Vorschlag
   master = 'stilregel', gilt automatisch für jede Seite der Art) oder «html:not(#lw-muster) [data-lw-muster="<Art>"]» (master = 'attribut': jede Seite
   trägt data-lw-muster="<Art>" ausdrücklich). Seite überschreiben = style-Attribut der Seite (gewinnt immer); lösen = data-lw-muster=""
   (stilregel) bzw. Attribut weg (attribut); zurücksetzen = Überschreibungen weg und wieder dem Muster der Art folgen.
   «html:not(#lw-…)» hebt die Spezifität um eine Id-Stufe (kein Element hat diese Id), damit die Regeln die Klassenregeln der Datei schlagen.
   Ist der Block leer, wird er mit seiner Zeile entfernt: Datei Byte für Byte wie vorher. Rückgängig über den Verlauf (35d).
   Reine Logik: LW.hoBand.master.rein (Tests: material-bau/werkzeug/test-ho-p-a.js). */
(function () {
  'use strict';
  var LW = window.LW, B = LW && LW.hoBand; if (!B || !B.def) return;
  var R = B.rein, def = B.def;
  function Q() { return LW.hoQuelle; }
  function C() { return LW.hoCss; }
  function O() { return LW.hoOriginal; }
  var M = B.master = {}, MR = M.rein = {};

  var MARKE = 'data-lw-master', ATTR = 'data-lw-muster';
  var ARTEN = ['paket', 'blatt', 'design', 'muster'];
  var PRAEFIX = { paket: 'html:not(#lw-paket) ', blatt: 'html:not(#lw-blatt) ', design: 'html:not(#lw-design) ', muster: 'html:not(#lw-muster) ' };
  MR.MARKE = MARKE; MR.ATTR = ATTR;
  function fehl(f) { return { fehler: f }; }
  function istF(x) { return !!x && typeof x === 'object' && !!x.fehler; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function klassen(n) { return String(attr(n, 'class') || '').split(/[\t\n\f\r ]+/).filter(Boolean); }
  /* Werte, die nicht aus einer Deklaration ausbrechen: kein ; { } < > \ und keine Kommentarzeichen */
  function sauber(w) { w = String(w == null ? '' : w).trim(); return w && !/[;{}<>\\]|\/\*|\*\//.test(w) ? w : null; }
  MR.sauber = sauber;
  function cssText(t) { return '"' + String(t).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/</g, '\\3C ').replace(/\r?\n/g, '\\A ') + '"'; }
  function ausCssText(w) {
    var m = /^\s*"((?:[^"\\]|\\[\s\S])*)"\s*$/.exec(w || ''); if (!m) return null;
    return m[1].replace(/\\3C /gi, '<').replace(/\\A /g, '\n').replace(/\\(.)/g, '$1');
  }

  /* ---------- Block finden ---------- */
  MR.block = function (a) {
    for (var i = 0; i < a.el.length; i++) {
      var n = a.el[i];
      if (n.tagName === 'style' && attr(n, MARKE) !== null && ort(n) && ort(n).startTag && ort(n).endTag) {
        var L = ort(n); return { q: i + 1, s: L.startTag.startOffset, e: L.endTag.endOffset, innenS: L.startTag.endOffset, innenE: L.endTag.startOffset };
      }
    }
    return null;
  };
  /* Abschnitte im Block: [{ art, name, s, e (inkl. Zeilenende), innenS, innenE }] */
  MR.abschnitte = function (a) {
    var b = MR.block(a); if (!b) return [];
    var t = a.src.slice(b.innenS, b.innenE), re = /\/\* lw-(paket|blatt|design|muster): (.*?) \*\//g, m, out = [];
    while ((m = re.exec(t))) {
      var endM = '/* /lw-' + m[1] + ' */', j = t.indexOf(endM, re.lastIndex); if (j < 0) continue;
      var e = j + endM.length; if (t.slice(e, e + 2) === '\r\n') e += 2; else if (t[e] === '\n') e++;
      out.push({ art: m[1], name: m[2], s: b.innenS + m.index, e: b.innenS + e, innenS: b.innenS + re.lastIndex, innenE: b.innenS + j });
      re.lastIndex = e;
    }
    return out;
  };
  MR.abschnitt = function (a, art, name) { return MR.abschnitte(a).filter(function (x) { return x.art === art && (name === undefined || x.name === name); })[0] || null; };
  /* Regeln eines Abschnitts über den CSS-Leser (35j): auch nach Änderungen von Hand rechts unter «Stilregeln» */
  MR.regeln = function (a, ab) { return C().regeln(a).filter(function (r) { return r.s >= ab.innenS && r.e <= ab.innenE; }); };

  /* ---------- Abschnitt setzen / entfernen (eine neue Quelle) ---------- */
  function kopfEinzug(a) {   // Einzug der Kinder von <head>, wie 35j neuesStyle
    var src = a.src, head = null, i;
    for (i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'head') { head = a.el[i]; break; }
    var L = head && ort(head); if (!L || !L.endTag || !L.startTag) return null;
    var at = L.endTag.startOffset, ls = src.lastIndexOf('\n', at - 1) + 1, allein = /^[ \t]*$/.test(src.slice(ls, at));
    var ind = src.slice(ls, at) + '  ';
    for (i = 0; i < a.el.length; i++) {
      var n = a.el[i], l = ort(n);
      if (n.parentNode === head && l && l.startTag && l.startTag.startOffset > L.startTag.endOffset) { var z = src.lastIndexOf('\n', l.startTag.startOffset - 1) + 1, e1 = src.slice(z, l.startTag.startOffset); if (/^[ \t]+$/.test(e1)) ind = e1; break; }
    }
    return { at: at, ls: ls, allein: allein, ind: ind };
  }
  MR.setzeAbschnitt = function (a, art, name, regeln) {   // regeln: Text der Regeln (Zeilen mit Zeilenende) oder null = Abschnitt weg
    if (ARTEN.indexOf(art) < 0) return fehl('art');
    var eol = a.zeilenende, src = a.src, b = MR.block(a), alle = MR.abschnitte(a);
    var alt = art === 'muster' ? MR.abschnitt(a, art, name) : MR.abschnitt(a, art);
    var text = regeln == null ? null : '/* lw-' + art + ': ' + name + ' */' + eol + regeln + '/* /lw-' + art + ' */' + eol;
    if (text !== null && !/^[^*\r\n]+$/.test(String(name))) return fehl('name');
    if (!b) {
      if (text === null) return src;
      var k = kopfEinzug(a); if (!k) return fehl('ort');
      if (k.allein) return Q().ersetzeBereich(a, k.ls, k.ls, k.ind + '<style ' + MARKE + '>' + eol + text + k.ind + '</style>' + eol);
      return Q().ersetzeBereich(a, k.at, k.at, '<style ' + MARKE + '>' + eol + text + '</style>');
    }
    if (alt) {
      if (text !== null) return Q().ersetzeBereich(a, alt.s, alt.e, text);
      if (alle.length === 1) return MR.blockWeg(a, b, alt);
      return Q().ersetzeBereich(a, alt.s, alt.e, '');
    }
    if (text === null) return src;
    var rang = ARTEN.indexOf(art), vor = alle.filter(function (x) { return ARTEN.indexOf(x.art) > rang; })[0];
    if (vor) return Q().ersetzeBereich(a, vor.s, vor.s, text);
    if (alle.length) return Q().ersetzeBereich(a, alle[alle.length - 1].e, alle[alle.length - 1].e, text);
    var innen = src.slice(b.innenS, b.innenE), p = b.innenS + (/^\r?\n/.exec(innen) || [''])[0].length;
    return Q().ersetzeBereich(a, p, p, text);
  };
  /* Block samt Zeile weg, wenn nur noch der letzte Abschnitt drin stand und sonst nur Leerraum */
  MR.blockWeg = function (a, b, ab) {
    var src = a.src, rest = src.slice(b.innenS, ab.s) + src.slice(ab.e, b.innenE);
    if (rest.trim() !== '') return Q().ersetzeBereich(a, ab.s, ab.e, '');
    var ls = src.lastIndexOf('\n', b.s - 1) + 1, eol = a.zeilenende;
    if (/^[ \t]*$/.test(src.slice(ls, b.s)) && src.slice(b.e, b.e + eol.length) === eol) return Q().ersetzeBereich(a, ls, b.e + eol.length, '');
    return Q().ersetzeBereich(a, b.s, b.e, '');
  };
  function regelText(sel, werte) {
    var d = Object.keys(werte).filter(function (k) { return werte[k] != null && werte[k] !== ''; }).map(function (k) { return k + ': ' + werte[k] + ';'; });
    return d.length ? sel + ' { ' + d.join(' ') + ' }' : '';
  }
  function zeilen(liste, eol) { return liste.filter(Boolean).map(function (z) { return z + eol; }).join(''); }

  /* ---------- Seiten und Seitenarten ---------- */
  function bodyQ(a) { for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') return i + 1; return 0; }
  MR.arten = function (a) {
    var seiten = R.seiten(a);
    if (!seiten.length) { var bq = bodyQ(a); return bq ? [{ name: 'dokument', body: true, gueltig: true, klassen: [], seiten: [bq] }] : []; }
    var map = {}, liste = [];
    seiten.forEach(function (q) {
      var k = klassen(a.el[q - 1]).filter(function (c) { return c !== 'page'; }).sort(), key = k.join(' ');
      if (!map[key]) { map[key] = { name: key || 'seite', klassen: k, seiten: [] }; liste.push(map[key]); }
      map[key].seiten.push(q);
    });
    if (map.seite && map['']) map[''].name = 'seite-standard';
    liste.forEach(function (x) { x.gueltig = /^[A-Za-z0-9_\- ]+$/.test(x.name); });
    return liste;
  };
  MR.artVon = function (a, q) {
    var l = MR.arten(a); for (var i = 0; i < l.length; i++) if (l[i].seiten.indexOf(q) >= 0) return l[i];
    return null;
  };
  /* Seite zu einer Stelle: die .page darum, sonst (Datei ohne Seiten) body */
  MR.seiteZu = function (a, q) {
    if (!R.seiten(a).length) return bodyQ(a);
    return q ? R.seiteVon(a, q) : 0;
  };
  function basisSel(a, art) {
    if (art.body) return 'body';
    var s = '.page' + art.klassen.map(function (c) { return '.' + c; }).join(''), mehr = {};
    MR.arten(a).forEach(function (o) {
      if (o === art || !art.klassen.every(function (c) { return o.klassen.indexOf(c) >= 0; })) return;
      o.klassen.forEach(function (c) { if (art.klassen.indexOf(c) < 0) mehr[c] = 1; });
    });
    return s + Object.keys(mehr).sort().map(function (c) { return ':not(.' + c + ')'; }).join('');
  }
  MR.selektor = function (a, art, weg) {
    var P = PRAEFIX.muster, zu = P + '[' + ATTR + '="' + art.name + '"]';
    return weg === 'attribut' ? zu : P + basisSel(a, art) + ':not([' + ATTR + ']), ' + zu;
  };
  function nachAussen(sel) { return sel.split(', ').map(function (s) { return s + '::after'; }).join(', '); }

  /* ---------- Muster lesen ---------- */
  /* -> { name, weg, werte {Eigenschaft: Wert}, fuss (Text oder null), abschnitt } | null */
  MR.muster = function (a, name) {
    var ab = MR.abschnitt(a, 'muster', name); if (!ab) return null;
    var w = {}, fuss = null, weg = 'attribut';
    MR.regeln(a, ab).forEach(function (r) {
      if (/::after/.test(r.selektor)) { r.eigenschaften.forEach(function (p) { if (p.name === 'content') fuss = ausCssText(p.wert); }); return; }
      if (r.selektor.indexOf(':not([' + ATTR + '])') >= 0) weg = 'stilregel';
      r.eigenschaften.forEach(function (p) { w[p.name] = p.wert + (p.wichtig ? ' !important' : ''); });
    });
    return { name: name, weg: weg, werte: w, fuss: fuss, abschnitt: ab };
  };
  MR.alleMuster = function (a) { return MR.abschnitte(a).filter(function (x) { return x.art === 'muster'; }).map(function (x) { return MR.muster(a, x.name); }); };
  /* Welches Muster gilt für die Seite q? -> { name|null, wie: 'art'|'zugeordnet'|'geloest'|'keins', art, ueber: [Eigenschaften im style der Seite, die das Muster auch setzt] } */
  MR.musterVon = function (a, q) {
    var n = a.el[q - 1], av = attr(n, ATTR), art = MR.artVon(a, q), m = null, wie = 'keins';
    if (av === '') wie = 'geloest';
    else if (av !== null) { m = MR.muster(a, av); wie = m ? 'zugeordnet' : 'keins'; }
    else if (art) { m = MR.muster(a, art.name); if (m && m.weg === 'stilregel') wie = 'art'; else m = null; }
    var stil = R.stilDekl(attr(n, 'style')), ueber = m ? Object.keys(m.werte).filter(function (k) { return stil[k] != null; }) : [];
    return { name: m ? m.name : null, wie: wie, art: art ? art.name : null, ueber: ueber, muster: m };
  };

  /* ---------- Muster schreiben ---------- */
  var EIGENSCHAFTEN = [['background-color', 'Hintergrund (Farbe)'], ['color', 'Schriftfarbe'], ['font-family', 'Schrift'], ['font-size', 'Schriftgrösse (z. B. 11pt)'], ['padding', 'Innenabstand (z. B. 15mm 16mm)'], ['border', 'Rahmen (z. B. 1px solid #8C6542)']];
  MR.EIGENSCHAFTEN = EIGENSCHAFTEN;
  /* werte: {Eigenschaft: Wert|null}; fuss: Text|null (Platzhalter: Text am Ende jeder Seite der Art); weg: 'stilregel'|'attribut' (nur für ein neues Muster) */
  MR.musterSetzen = function (a, name, werte, fuss, weg) {
    var art = MR.arten(a).filter(function (x) { return x.name === name; })[0], alt = MR.muster(a, name);
    if (!art && !alt) return fehl('art');
    if (art && !art.gueltig) return fehl('name');
    var w = {}, k;
    if (alt) for (k in alt.werte) w[k] = alt.werte[k];
    for (k in (werte || {})) {
      if (!/^-{0,2}[a-zA-Z][a-zA-Z0-9-]*$/.test(k)) return fehl('eigenschaft');
      if (werte[k] === null || werte[k] === '') { delete w[k]; continue; }
      var s = sauber(werte[k]); if (!s) return fehl('wert'); w[k] = s;
    }
    var f = fuss === undefined ? (alt ? alt.fuss : null) : (fuss === '' ? null : fuss);
    var wg = alt ? alt.weg : (weg === 'attribut' ? 'attribut' : 'stilregel');
    var sel = art ? MR.selektor(a, art, wg) : (alt ? MR.regeln(a, alt.abschnitt)[0] && MR.regeln(a, alt.abschnitt)[0].selektor : null);
    if (!sel) return fehl('art');
    var eol = a.zeilenende, teile = [regelText(sel, w)];
    if (f) teile.push(regelText(nachAussen(sel), { content: cssText(f), display: 'block', 'text-align': 'center', 'font-size': '8pt', 'margin-top': '4mm' }));
    var leer = !Object.keys(w).length && !f;
    var src = MR.setzeAbschnitt(a, 'muster', name, leer ? null : zeilen(teile, eol));
    if (istF(src) || leer || alt || wg !== 'attribut') return src;
    var a2 = Q().analysiere(src); return R.attrs(a2, MR.arten(a2).filter(function (x) { return x.name === name; })[0].seiten.filter(function (q) { return attr(a2.el[q - 1], ATTR) === null; }), ATTR, name);   // neues Muster «attribut»: jede Seite der Art ausdrücklich zuordnen
  };
  /* Muster ganz weg: Abschnitt, Zuordnungen data-lw-muster="<Art>" und die Lösungen ("") der Seiten dieser Art */
  MR.musterEntfernen = function (a, name) {
    if (!MR.muster(a, name)) return fehl('leer');
    var src = MR.setzeAbschnitt(a, 'muster', name, null); if (istF(src)) return src;
    var a2 = Q().analysiere(src), art = MR.arten(a2).filter(function (x) { return x.name === name; })[0];
    var qs = []; a2.el.forEach(function (n, i) { var v = attr(n, ATTR); if (v === name || (v === '' && art && art.seiten.indexOf(i + 1) >= 0)) qs.push(i + 1); });
    return qs.length ? R.attrs(a2, qs, ATTR, null) : src;
  };
  MR.ueberschreiben = function (a, q, werte) {
    var mv = MR.musterVon(a, q); if (!mv.name) return fehl('kein-muster');
    var o = {}; for (var k in werte) { if (werte[k] === null) { o[k] = null; continue; } var s = sauber(werte[k]); if (!s) return fehl('wert'); o[k] = s; }
    return R.stile(a, [q], o);
  };
  MR.loesen = function (a, qs) {
    var src = a.src, liste = qs.slice().sort(function (x, y) { return y - x; }), n = 0;
    for (var i = 0; i < liste.length; i++) {
      var ak = Q().analysiere(src), mv = MR.musterVon(ak, liste[i]); if (!mv.name) continue;
      src = Q().setzeAttribut(ak, liste[i], ATTR, mv.muster.weg === 'attribut' ? null : ''); n++;
    }
    return n ? src : fehl(qs.length === 1 && MR.musterVon(a, qs[0]).wie === 'geloest' ? 'schon-geloest' : 'kein-muster');
  };
  MR.zuruecksetzen = function (a, qs) {
    var src = a.src, liste = qs.slice().sort(function (x, y) { return y - x; });
    for (var i = 0; i < liste.length; i++) {
      var q = liste[i], ak = Q().analysiere(src), art = MR.artVon(ak, q), m = art && MR.muster(ak, art.name);
      var av = attr(ak.el[q - 1], ATTR); if (!m && av) m = MR.muster(ak, av);
      if (!m) continue;
      var weg = {}; Object.keys(m.werte).forEach(function (k) { weg[k] = null; });
      src = R.stile(ak, [q], weg); ak = Q().analysiere(src);
      var soll = m.name === (art && art.name) && m.weg === 'stilregel' ? null : m.name;
      if (attr(ak.el[q - 1], ATTR) !== soll) src = Q().setzeAttribut(ak, q, ATTR, soll);
    }
    return src === a.src ? fehl('nichts') : src;
  };
  MR.anwenden = function (a, qs, name) {
    var m = MR.muster(a, name); if (!m) return fehl('leer');
    var src = a.src, liste = qs.slice().sort(function (x, y) { return y - x; });
    for (var i = 0; i < liste.length; i++) {
      var ak = Q().analysiere(src), art = MR.artVon(ak, liste[i]);
      var soll = m.weg === 'stilregel' && art && art.name === name ? null : name;
      if (attr(ak.el[liste[i] - 1], ATTR) !== soll) src = Q().setzeAttribut(ak, liste[i], ATTR, soll);
    }
    return src === a.src ? fehl('nichts') : src;
  };

  /* ---------- Design, Blatt-Design, Vorlagenpaket ---------- */
  var ROLLEN = ['hintergrund', 'text', 'ueberschrift', 'akzent', 'flaeche', 'linie'];
  /* :root-Variablen der Dossiers, deren Rolle bekannt ist (gelesen in den 13 Kopien, m1b/dateien): nur gesetzt, wenn die Datei sie hat */
  var VAR_ROLLE = { '--t': 'text', '--d': 'ueberschrift', '--l': 'linie', '--b': 'flaeche', '--o': 'akzent', '--b2': 'hintergrund',
    '--pt': 'text', '--aa': 'ueberschrift', '--e': 'linie', '--wc': 'flaeche', '--w': 'akzent', '--ol': 'hintergrund',
    '--ink': 'text', '--line': 'linie', '--bg': 'hintergrund', '--accent': 'akzent', '--accent-soft': 'flaeche',
    '--dunkelbraun': 'text', '--braun': 'ueberschrift', '--gold': 'akzent', '--sand': 'linie', '--hell': 'flaeche' };
  MR.VAR_ROLLE = VAR_ROLLE;
  function rootVars(a) {
    var v = {};
    C().regeln(a).forEach(function (r) { if (r.selektor === ':root' && !r.media && !MR.abschnitte(a).some(function (x) { return r.s >= x.s && r.e <= x.e; })) r.eigenschaften.forEach(function (p) { v[p.name] = 1; }); });
    return v;
  }
  function farbe(f) { return /^#[0-9a-fA-F]{3,8}$/.test(String(f || '')) ? String(f) : null; }
  function farbRegeln(a, f, art) {
    var P = PRAEFIX[art], seiten = R.seiten(a).length > 0, z = [], vars = rootVars(a), vv = {};
    Object.keys(VAR_ROLLE).forEach(function (k) { if (vars[k] && farbe(f[VAR_ROLLE[k]])) vv[k] = f[VAR_ROLLE[k]]; });
    z.push(regelText(P.trim(), vv));
    z.push(regelText(P + 'body', { 'background-color': farbe(f.hintergrund), color: farbe(f.text) }));
    if (seiten) z.push(regelText(P + '.page', { 'background-color': farbe(f.hintergrund), color: farbe(f.text) }));
    z.push(regelText(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map(function (h) { return P + h; }).join(', '), { color: farbe(f.ueberschrift) }));
    z.push(regelText(P + 'a', { color: farbe(f.akzent) }));
    z.push(regelText(P + 'th', { 'background-color': farbe(f.flaeche) }));
    z.push(regelText(['hr', 'table', 'th', 'td'].map(function (h) { return P + h; }).join(', '), { 'border-color': farbe(f.linie) }));
    return z;
  }
  MR.designText = function (a, d) { return zeilen(farbRegeln(a, (d && d.farben) || {}, 'design'), a.zeilenende); };
  var VORLAGE_EL = { standard: ['p', 'li'], titel: ['h1'], folientitel: ['h1'], u1: ['h2'], u2: ['h3'], u3: ['h4'], zitat: ['blockquote'] };
  var AUSR = { links: 'left', mitte: 'center', rechts: 'right', block: 'justify' };
  function zahl(x) { return typeof x === 'number' && isFinite(x) ? String(Math.round(x * 100) / 100) : null; }
  function schrift(s) { return s && /^[A-Za-z0-9 \-]+$/.test(s) ? '"' + s + '", "Century Gothic", sans-serif' : null; }
  function vorlageWerte(v) {
    return { 'font-family': schrift(v.schrift), 'font-size': zahl(v.groesse) && zahl(v.groesse) + 'pt', 'font-weight': v.fett === true ? '700' : v.fett === false ? '400' : null,
      'font-style': v.kursiv === true ? 'italic' : v.kursiv === false ? 'normal' : null, color: farbe(v.farbe), 'line-height': zahl(v.zeilenhoehe),
      'margin-top': zahl(v.davor) && zahl(v.davor) + 'pt', 'margin-bottom': zahl(v.danach) && zahl(v.danach) + 'pt', 'text-align': AUSR[v.ausrichtung] || null, 'background-color': farbe(v.flaeche) };
  }
  /* Paket (Vorlagenpaket oder Blatt-Design) -> { text, uebernommen: [Ids], ohne: [Ids ohne Gegenstück in HTML] } */
  MR.paketText = function (a, p, art, opt) {
    var z = farbRegeln(a, p.farben || {}, art), P = PRAEFIX[art], ueb = [], ohne = [];
    Object.keys(p.vorlagen || {}).forEach(function (id) {
      var v = p.vorlagen[id], els = VORLAGE_EL[id];
      if (!els || !v || v.art === 'zeichen') { ohne.push(id); return; }
      z.push(regelText(els.map(function (e) { return P + e; }).join(', '), vorlageWerte(v))); ueb.push(id);
    });
    var r = p.raender;
    if (opt && opt.raender && r && [r.o, r.r, r.u, r.l].every(function (x) { return zahl(x); })) z.push(regelText(P + (R.seiten(a).length ? '.page' : 'body'), { padding: [r.o, r.r, r.u, r.l].map(function (x) { return zahl(x) + 'mm'; }).join(' ') }));
    return { text: zeilen(z, a.zeilenende), uebernommen: ueb, ohne: ohne };
  };

  /* ---------- Seitenvorlage: neue leere Seite einer Art ---------- */
  MR.neueSeite = function (a, name, nachQ) {
    var art = MR.arten(a).filter(function (x) { return x.name === name && !x.body; })[0]; if (!art) return fehl('seite');
    var t = a.el[art.seiten[0] - 1], L = ort(t), st = a.src.slice(L.startTag.startOffset, L.startTag.endOffset);
    st = st.replace(/\s+(id|style|data-lw-muster)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/\s+data-lw-muster(?=[\s>])/gi, '');
    var seiten = R.seiten(a), ziel = nachQ && seiten.indexOf(nachQ) >= 0 ? nachQ : seiten[seiten.length - 1], nl = a.zeilenende;
    return Q().fuegeEin(a, ziel, nl + st + nl + '</' + t.tagName + '>', 'nach');
  };

  /* =====================================================================================
     Befehle (DOM)
     ===================================================================================== */
  var ui = LW.ui;
  var TEXT = { 'kein-muster': 'Für diese Seite gilt kein Muster. Zuerst «Muster bearbeiten» oder «Muster anwenden».', 'schon-geloest': 'Diese Seite ist schon vom Muster gelöst.',
    nichts: 'Die Seite folgt schon dem Muster.', leer: 'Dieses Muster gibt es nicht (mehr).', art: 'Diese Seitenart gibt es in der Datei nicht.', name: 'Der Name der Seitenart enthält Zeichen, die als Muster-Name nicht gehen.',
    wert: 'Dieser Wert geht in CSS nicht (keine ; { } < > \\ oder Kommentarzeichen).', eigenschaft: 'Unbekannte Eigenschaft.', ort: 'Die Datei hat kein <head> mit End-Tag; der Block lässt sich nicht einsetzen.',
    seite: 'Die Datei hat keine Seiten (section/div mit Klasse «page»); neue Seiten aus einer Vorlage gehen nur dort.' };
  function toast(t, art) { if (ui && ui.toast) ui.toast(t, art || 'hinweis'); }
  function schreibe(titel, neu, opt) {
    if (istF(neu) && TEXT[neu.fehler]) { toast(TEXT[neu.fehler]); return false; }
    return B.schreibe(titel, neu, opt);
  }
  function a0() { return O().analyse(); }
  function weg() { return B.vorschlag && B.vorschlag.master === 'attribut' ? 'attribut' : 'stilregel'; }
  /* Gewählte Seiten (Shift-Klick: mehrere), sonst die Seite der Wahl; Datei ohne Seiten: body */
  function gewaehlteSeiten() {
    var a = a0(), w = O().wahl(), qs = (B.mehr && B.mehr.length ? B.mehr : (w && w.q ? [w.q] : [])), out = [];
    if (!R.seiten(a).length) { var bq = MR.seiteZu(a, 0); return bq ? [bq] : []; }
    qs.forEach(function (q) { var p = MR.seiteZu(a, q); if (p && out.indexOf(p) < 0) out.push(p); });
    return out;
  }
  function seitenGrund() { return gewaehlteSeiten().length ? true : 'Zuerst etwas auf der Seite anklicken.'; }
  function mitMusterGrund() { var g = seitenGrund(); if (g !== true) return g; var a = a0(); return gewaehlteSeiten().some(function (q) { return MR.musterVon(a, q).name; }) ? true : TEXT['kein-muster']; }
  function musterGrund() { return MR.alleMuster(a0()).length ? true : 'Die Datei hat noch kein Muster. Zuerst «Muster bearbeiten».'; }
  function artGrund() { return MR.arten(a0()).length ? true : 'Die Datei hat kein <body>.'; }
  function anker() { var e = document.activeElement; var r = e && e.getBoundingClientRect ? e.getBoundingClientRect() : null; return r && r.width ? { x: r.left, y: r.bottom + 6 } : { x: 220, y: 160 }; }
  function menu(titel, eintraege) { var p = anker(); ui.menu(p.x, p.y, eintraege, { titel: titel }); return true; }
  var el = function () { return ui.el.apply(ui, arguments); };
  function feld(label, wert, attrs) { var i = el('input', Object.assign({ class: 'lw-eingabe', type: 'text', value: wert || '' }, attrs || {})); return { input: i, zeile: el('label', { class: 'lw-feld' }, [el('span', { text: label }), i]) }; }

  /* Muster bearbeiten (Hintergrund, Schrift, Ränder, Rahmen, Platzhaltertext) */
  function musterDialog(start) {
    var a = a0(), arten = MR.arten(a).filter(function (x) { return x.gueltig; }); if (!arten.length) { toast('Keine Seitenart mit gültigem Namen.'); return false; }
    var sel = el('select', { class: 'lw-auswahl', 'data-mu': 'art', 'aria-label': 'Seitenart' }, arten.map(function (x) { var o = el('option', { value: x.name, text: x.name + ' (' + x.seiten.length + (x.seiten.length === 1 ? ' Seite' : ' Seiten') + ')' }); if (x.name === start) o.selected = true; return o; }));
    var felder = {}, box = el('div', { class: 'lw-feldgruppe' }), fuss = feld('Platzhalter: Text am Ende jeder Seite', '', { 'data-mu': 'fuss' }), hinweis = el('p', { class: 'lw-text-leise' });
    EIGENSCHAFTEN.forEach(function (e) { var f = feld(e[1], '', { 'data-mu': e[0] }); felder[e[0]] = f.input; box.appendChild(f.zeile); });
    function fuelle() {
      var m = MR.muster(a0(), sel.value);
      EIGENSCHAFTEN.forEach(function (e) { felder[e[0]].value = m && m.werte[e[0]] ? m.werte[e[0]] : ''; });
      fuss.input.value = m && m.fuss ? m.fuss : '';
      hinweis.textContent = m ? 'Bestehendes Muster (' + (m.weg === 'attribut' ? 'Attribut data-lw-muster an jeder Seite' : 'Stilregel je Seitenart') + ').' : 'Neues Muster: wird als ' + (weg() === 'attribut' ? 'Attribut data-lw-muster an jeder Seite' : 'Stilregel für alle Seiten dieser Art') + ' geschrieben (Einstellungen › Original bearbeiten).';
    }
    sel.addEventListener('change', fuelle); fuelle();
    var inhalt = el('div', {}, [el('label', { class: 'lw-feld' }, [el('span', { text: 'Seitenart' }), sel]), box, fuss.zeile, hinweis]);
    ui.dialog({ titel: 'Muster bearbeiten', klasse: 'lw-dialog--ho-muster', inhalt: inhalt, knoepfe: [
      { text: 'Muster entfernen', art: 'ghost', id: 'entfernen', aktion: function () { var n = sel.value; if (!MR.muster(a0(), n)) { toast(TEXT.leer); return false; } return schreibe('Muster «' + n + '» entfernen', MR.musterEntfernen(a0(), n), { umbruch: true }) !== false; } },
      { text: 'Abbrechen', art: 'ghost', id: 'zu' },
      { text: 'Übernehmen', art: 'haupt', id: 'ok', aktion: function () {
        var w = {}; EIGENSCHAFTEN.forEach(function (e) { w[e[0]] = felder[e[0]].value.trim() || null; });
        return tunMuster({ art: sel.value, werte: w, fuss: fuss.input.value.trim() }) !== false;
      } }] });
    return true;
  }
  function tunMuster(arg) {
    var a = a0(), name = arg.art || (MR.artVon(a, gewaehlteSeiten()[0]) || MR.arten(a)[0] || {}).name;
    return schreibe('Muster «' + name + '»', MR.musterSetzen(a, name, arg.werte || {}, arg.fuss, arg.weg || weg()), { umbruch: true });
  }
  def('master.dialog', artGrund, function (arg) {
    if (arg && typeof arg === 'object') return tunMuster(arg);
    var a = a0(), s = gewaehlteSeiten()[0], art = s ? MR.artVon(a, s) : null;
    return musterDialog(typeof arg === 'string' ? arg : art ? art.name : (MR.arten(a)[0] || {}).name);
  });

  /* Musteransicht: welche Seite folgt welchem Muster */
  M.ansicht = function () {
    var a = a0(), arten = MR.arten(a), alle = MR.alleMuster(a), zeilenL = [];
    var WIE = { art: 'folgt dem Muster ihrer Art', zugeordnet: 'Muster zugeordnet', geloest: 'vom Muster gelöst', keins: 'ohne Muster' };
    var inhalt = el('div', { class: 'lw-ho-musteransicht', 'data-mu': 'ansicht' });
    inhalt.appendChild(el('p', { class: 'lw-text-leise', text: alle.length ? alle.length + (alle.length === 1 ? ' Muster' : ' Muster') + ' im Block <style data-lw-master>.' : 'Noch kein Muster. «Muster bearbeiten» legt eins je Seitenart an.' }));
    arten.forEach(function (art) {
      var m = MR.muster(a, art.name), kopf = el('div', { class: 'lw-ho-mu-art', 'data-mu-art': art.name }, [
        el('strong', { text: art.name }), el('span', { text: ' · ' + art.seiten.length + (art.seiten.length === 1 ? ' Seite' : ' Seiten') + (m ? ' · ' + Object.keys(m.werte).map(function (k) { return k + ': ' + m.werte[k]; }).join('; ') + (m.fuss ? ' · Platzhalter «' + m.fuss + '»' : '') : ' · kein Muster') }),
        ui.knopf('Bearbeiten', 'klein', function () { dlg.schliessen(); musterDialog(art.name); })]);
      inhalt.appendChild(kopf);
      art.seiten.forEach(function (q, i) {
        var mv = MR.musterVon(a, q), t = 'Seite ' + (R.seiten(a).indexOf(q) + 1 || i + 1) + ': ' + WIE[mv.wie] + (mv.name && mv.wie !== 'art' ? ' «' + mv.name + '»' : '') + (mv.ueber.length ? ' · überschrieben: ' + mv.ueber.join(', ') : '');
        var b = el('button', { type: 'button', class: 'lw-ho-mu-seite lw-knopf lw-knopf--ghost lw-knopf--klein', text: t, 'data-mu-seite': String(q) });
        b.addEventListener('click', function () { dlg.schliessen(); O().waehle(q); });
        inhalt.appendChild(b); zeilenL.push(t);
      });
    });
    var dlg = ui.dialog({ titel: 'Musteransicht', klasse: 'lw-dialog--ho-musteransicht', inhalt: inhalt, knoepfe: [{ text: 'Schliessen', art: 'haupt', id: 'zu' }] });
    M.letzteAnsicht = zeilenL;
    return true;
  };
  def('master.zeigen', artGrund, function () { return M.ansicht(); });

  /* Seite überschreiben (Abweichung im style der Seite) */
  def('muster.ueberschreiben', mitMusterGrund, function (arg) {
    var a = a0(), q = gewaehlteSeiten().filter(function (s) { return MR.musterVon(a, s).name; })[0];
    if (arg && typeof arg === 'object') return schreibe('Muster überschreiben', MR.ueberschreiben(a, q, arg), { umbruch: true });
    var mv = MR.musterVon(a, q), stil = R.stilDekl(R.attr(a, q, 'style')), felder = {}, box = el('div', { class: 'lw-feldgruppe' });
    var namen = Object.keys(mv.muster.werte); EIGENSCHAFTEN.forEach(function (e) { if (namen.indexOf(e[0]) < 0) namen.push(e[0]); });
    namen.forEach(function (k) { var f = feld(k + ' (Muster: ' + (mv.muster.werte[k] || '–') + ')', stil[k] || '', { 'data-mu': k }); felder[k] = f.input; box.appendChild(f.zeile); });
    ui.dialog({ titel: 'Muster überschreiben (diese Seite)', klasse: 'lw-dialog--ho-ueberschreiben', inhalt: el('div', {}, [el('p', { class: 'lw-text-leise', text: 'Leer = wie das Muster «' + mv.name + '». Ein Wert gilt nur für diese Seite (style der Seite).' }), box]), knoepfe: [
      { text: 'Abbrechen', art: 'ghost', id: 'zu' },
      { text: 'Übernehmen', art: 'haupt', id: 'ok', aktion: function () { var w = {}; namen.forEach(function (k) { var v = felder[k].value.trim(); if (v !== (stil[k] || '')) w[k] = v || null; }); if (!Object.keys(w).length) return true; return schreibe('Muster überschreiben', MR.ueberschreiben(a0(), q, w), { umbruch: true }) !== false; } }] });
    return true;
  });
  def('muster.loesen', mitMusterGrund, function () { return schreibe('Vom Muster lösen', MR.loesen(a0(), gewaehlteSeiten()), { umbruch: true }); });
  def('muster.zuruecksetzen', seitenGrund, function () { return schreibe('Auf Muster zurücksetzen', MR.zuruecksetzen(a0(), gewaehlteSeiten()), { umbruch: true }); });
  def('muster.anwenden', function () { var g = musterGrund(); return g === true ? seitenGrund() : g; }, function (arg) {
    if (typeof arg === 'string') return schreibe('Muster «' + arg + '» anwenden', MR.anwenden(a0(), gewaehlteSeiten(), arg), { umbruch: true });
    return menu('Muster anwenden', MR.alleMuster(a0()).map(function (m) { return { text: m.name, aktion: function () { B.fuehre('muster.anwenden', m.name); } }; }));
  });

  /* Design (6 Farbrollen) */
  function designs() { return (LW.vorrat && LW.vorrat.designs) || []; }
  function design(name) { var n = String(name || '').toLowerCase(); return designs().filter(function (d) { return d.name.toLowerCase() === n; })[0] || null; }
  M.aktuell = function (art) { var ab = MR.abschnitt(a0(), art); return ab ? ab.name : null; };
  function karten(titel, liste, akt, wahl, mehr, klasse) {
    var inhalt = el('div', { class: 'lw-ho-karten', 'data-mu': 'karten' });
    liste.forEach(function (x) {
      var f = x.farben || {}, b = el('button', { type: 'button', class: 'lw-knopf lw-knopf--ghost lw-ho-karte', 'data-karte': x.id || x.name, 'aria-pressed': (x.id || x.name) === akt ? 'true' : 'false' }, [
        el('span', { class: 'lw-ho-karte-farben', 'aria-hidden': 'true' }, ROLLEN.map(function (r) { return el('span', { style: { display: 'inline-block', width: '12px', height: '12px', marginRight: '2px', border: '1px solid #0003', backgroundColor: f[r] || 'transparent' } }); })),
        el('span', { text: ' ' + x.name + ((x.id || x.name) === akt ? ' (gesetzt)' : '') })]);
      b.addEventListener('click', function () { dlg.schliessen(); wahl(x); });
      inhalt.appendChild(b);
    });
    if (mehr) inhalt.appendChild(mehr);
    var dlg = ui.dialog({ titel: titel, klasse: klasse, inhalt: inhalt, knoepfe: [{ text: 'Schliessen', art: 'ghost', id: 'zu' }].concat(akt ? [{ text: 'Entfernen', art: 'ghost', id: 'entfernen', aktion: function () { return wahl(null) !== false; } }] : []) });
    return true;
  }
  function designAnwenden(name) {
    var d = design(name); if (!d) { toast('Ein Design «' + name + '» gibt es nicht.'); return false; }
    var a = a0(); return schreibe('Design «' + d.name + '»', MR.setzeAbschnitt(a, 'design', d.name, MR.designText(a, d)));
  }
  function designWeg() { var a = a0(); return schreibe('Design entfernen', MR.setzeAbschnitt(a, 'design', null, null)); }
  function designZeigen() { return karten('Designs (Original)', designs(), M.aktuell('design'), function (d) { return d ? designAnwenden(d.name) : designWeg(); }, null, 'lw-dialog--ho-designs'); }
  function hatAbschnitt(art, text) { return function () { return MR.abschnitt(a0(), art) ? true : text; }; }
  function designGrund() { return designs().length ? true : 'Die Designs des Werkzeugs sind nicht geladen.'; }
  def('design.zeigen', designGrund, designZeigen);
  def('design.anwenden', designGrund, function (name) { return name ? designAnwenden(name) : designZeigen(); });
  def('design.entfernen', hatAbschnitt('design', 'Es ist kein Design gesetzt.'), designWeg);
  def('band:katalog:designs', designGrund, function (name) { return typeof name === 'string' && name ? designAnwenden(name) : designZeigen(); });

  /* Vorlagenpaket und Blatt-Design (Farben, Formatvorlagen als Element-Regeln, Ränder auf Wunsch) */
  function pakete() { return LW.vorlagenpakete && LW.vorlagenpakete.liste ? LW.vorlagenpakete.liste() : []; }
  function blaetter() { return LW.blattDesign && LW.blattDesign.liste ? LW.blattDesign.liste() : []; }
  function paketAnwenden(art, liste, id, opt) {
    var p = liste.filter(function (x) { return x.id === id; })[0]; if (!p) { toast('Diese Vorlage gibt es nicht.'); return false; }
    var a = a0(), t = MR.paketText(a, p, art, opt || {});
    var ok = schreibe((art === 'blatt' ? 'Blatt-Design «' : 'Vorlage «') + p.name + '»', MR.setzeAbschnitt(a, art, p.id, t.text), { umbruch: true });
    if (ok !== false) toast((art === 'blatt' ? 'Blatt-Design' : 'Vorlage') + ' «' + p.name + '»: Farben und ' + t.uebernommen.length + ' Formatvorlagen als Stilregeln geschrieben' + (t.ohne.length ? '; ohne Gegenstück in der HTML: ' + t.ohne.join(', ') : '') + (p.schmuck && p.schmuck.length ? '; Schmuckformen noch nicht übertragen' : '') + '.', 'ok');
    return ok;
  }
  function paketZeigen(art, liste, titel) {
    var r = el('input', { type: 'checkbox', 'data-mu': 'raender' });
    var mehr = el('label', { class: 'lw-feld lw-feld--zeile' }, [r, el('span', { text: ' Seitenränder der Vorlage übernehmen (Innenabstand der Seiten)' })]);
    return karten(titel, liste, M.aktuell(art), function (p) { return p ? paketAnwenden(art, liste, p.id, { raender: r.checked }) : schreibe('Entfernen', MR.setzeAbschnitt(a0(), art, null, null)); }, mehr, 'lw-dialog--ho-' + art);
  }
  function paketGrund() { return pakete().length ? true : 'Die Vorlagenpakete des Werkzeugs sind nicht geladen.'; }
  function blattGrund() { return blaetter().length ? true : 'Die Blatt-Designs des Werkzeugs sind nicht geladen.'; }
  def('vorlagenpaket.zeigen', paketGrund, function () { return paketZeigen('paket', pakete(), 'Vorlagen und Designsysteme (Original)'); });
  def('vorlagenpaket.anwenden', paketGrund, function (id, opt) { return id ? paketAnwenden('paket', pakete(), id, opt) : paketZeigen('paket', pakete(), 'Vorlagen und Designsysteme (Original)'); });
  def('blattdesign.zeigen', blattGrund, function () { return paketZeigen('blatt', blaetter(), 'Blatt-Design (Original)'); });
  def('blattdesign.anwenden', blattGrund, function (id, opt) { return id ? paketAnwenden('blatt', blaetter(), id, opt) : paketZeigen('blatt', blaetter(), 'Blatt-Design (Original)'); });
  def('blattdesign.entfernen', hatAbschnitt('blatt', 'Es ist kein Blatt-Design gesetzt.'), function () { return schreibe('Kein Blatt-Design', MR.setzeAbschnitt(a0(), 'blatt', null, null)); });

  /* Seitenvorlage: neue leere Seite einer Seitenart (ihr Muster gilt sofort) */
  def('seitenvorlage.zeigen', function () { return R.seiten(a0()).length ? true : TEXT.seite; }, function (arg) {
    var a = a0(), nach = gewaehlteSeiten()[0] || 0;
    var go = function (name) { var a1 = a0(); return schreibe('Neue Seite «' + name + '»', MR.neueSeite(a1, name, nach), { umbruch: true }); };
    if (typeof arg === 'string') return go(arg);
    return menu('Seitenvorlage', MR.arten(a).filter(function (x) { return !x.body; }).map(function (x) { return { text: x.name + (MR.muster(a, x.name) ? ' (mit Muster)' : '') + ' · ' + x.seiten.length, aktion: function () { go(x.name); } }; }));
  });
})();
