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
    if (!alt && weg === 'duplizieren') {   // dritter Weg: Vorlageseite duplizieren; die Werte stehen als style in jeder Seite der Art, es gibt keine Stilregel und kein Muster zum Nachlesen
      var o = {}; for (k in w) o[k] = w[k]; for (k in (werte || {})) if (werte[k] === null || werte[k] === '') o[k] = null;
      var sd = Object.keys(o).length ? R.stile(a, art.seiten, o) : a.src;
      if (istF(sd) || fuss === undefined) return sd;
      return fussKopien(Q().analysiere(sd), name, fuss === '' ? null : fuss);   // Nr. 68: Platzhaltertext als Element in jeder Seite der Art (wie die Kopie der Vorlageseite in Word)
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
  /* Nr. 68: Platzhaltertext am Seitenende beim Weg «Vorlageseite duplizieren»: style kann kein ::after setzen, darum steht der Text als
     <div class="lw-fuss" data-lw-fuss="<Art>"> am Ende jeder Seite der Art, mit den Werten des ::after der anderen Wege als style. Neue Seiten
     aus der Vorlageseite bringen ihn mit. text null: die Elemente weg. Der Umbruch (35g) hält .lw-fuss unten (Schluss). */
  var FUSS_STIL = 'display:block;text-align:center;font-size:8pt;margin-top:4mm';
  function escHtml(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fussKopien(a, name, text) {
    var art = MR.arten(a).filter(function (x) { return x.name === name; })[0]; if (!art) return fehl('art');
    var ersatz = [];
    art.seiten.forEach(function (q) {
      var n = a.el[q - 1], da = null;
      (n.childNodes || []).forEach(function (k) { if (k.tagName && attr(k, 'data-lw-fuss') === name) da = k; });
      if (da) {
        var L = da.sourceCodeLocation; if (!L || !L.endTag) return;
        if (text === null) { var s0 = L.startOffset, vor = a.src.slice(0, s0), ws = /[\t\n\f\r ]*$/.exec(vor)[0].length; ersatz.push({ s: s0 - ws, e: L.endOffset, neu: '' }); }
        else if (a.src.slice(L.startTag.endOffset, L.endTag.startOffset) !== escHtml(text)) ersatz.push({ s: L.startTag.endOffset, e: L.endTag.startOffset, neu: escHtml(text) });
      } else if (text !== null) {
        var E = n.sourceCodeLocation; if (!E || !E.endTag) return;
        ersatz.push({ s: E.endTag.startOffset, e: E.endTag.startOffset, neu: '<div class="lw-fuss" data-lw-fuss="' + escHtml(name).replace(/"/g, '&quot;') + '" style="' + FUSS_STIL + '">' + escHtml(text) + '</div>' });
      }
    });
    if (!ersatz.length) return a.src;
    var src = a.src;
    ersatz.sort(function (x, y) { return y.s - x.s; }).forEach(function (x) { src = src.slice(0, x.s) + x.neu + src.slice(x.e); });
    return src;
  }
  MR.fussKopien = fussKopien;
  /* Text der Platzhalter-Kopien einer Art (erste Seite, die einen hat), sonst null */
  MR.fussText = function (a, name) {
    var art = MR.arten(a).filter(function (x) { return x.name === name; })[0]; if (!art) return null;
    for (var i = 0; i < art.seiten.length; i++) {
      var n = a.el[art.seiten[i] - 1], t = null;
      (n.childNodes || []).forEach(function (k) { if (t === null && k.tagName && attr(k, 'data-lw-fuss') === name) t = (k.childNodes || []).map(function (x) { return x.value || ''; }).join(''); });
      if (t !== null) return t;
    }
    return null;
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
  /* ---------- Kästen, Nummern, Marken, Schmuck (nacht-par-a, 2. Lauf) ----------
     Ohne feste Klassen in den HTML-Dossiers gilt: gesucht wird in der Datei selbst (Klassen der Elemente), nichts wird erfunden.
     Kästen (stil.kaesten): Klassen mit Kasten-Namen (box, kasten, hilfe, merk, info, tipp, hinweis …); Art «*» = alle, Arten sonst nach Namensähnlichkeit.
     Nummern (stil.bausteine.nummer): Klassen von Elementen, die nur eine Zahl enthalten (z. B. .nr). Marken (stil.bausteine.marken): ::before/::after der Überschriften.
     Schmuck (Blatt-Design): eine Zeichnung (SVG, Masse in mm wie im Werkzeug) als ::before jeder Seite. */
  var VORGABE_FARBEN = { hintergrund: '#FFFFFF', text: '#2C100E', ueberschrift: '#2C100E', akzent: '#9A4A22', flaeche: '#F3E9E1', linie: '#8A6F63' };
  MR.farbeAus = function (p, w, tiefe) {
    tiefe = tiefe || 0; if (typeof w !== 'string' || tiefe > 3) return null;
    if (w.charAt(0) === '~') { var t = p && p.stil && p.stil.toene, k = w.slice(1); return t && typeof t === 'object' && Object.prototype.hasOwnProperty.call(t, k) ? MR.farbeAus(p, t[k], tiefe + 1) : null; }
    if (w.charAt(0) === '@') { var r = w.slice(1), f = (p && p.farben) || {}; return farbe(f[r]) || farbe(VORGABE_FARBEN[r]); }
    return /^#[0-9a-fA-F]{6}$/.test(w) ? w : null;
  };
  function nm(w, min, max) { w = +w; return isFinite(w) ? Math.max(min, Math.min(max, w)) : null; }
  var KASTEN_RE = /(box|kasten|hilfe|merk|info|tipp|hinweis|callout|warn|bridge|beispiel|definition|notiz)/i;
  var KASTEN_NAMEN = { info: ['info', 'box', 'kasten', 'hinweis', 'callout', 'notiz'], merken: ['merk'], hilfe: ['hilfe', 'tipp'], keyline: ['keyline', 'kern'], meta: ['meta'], ankerfall: ['anker', 'praxis'], schneller: ['schnell', 'zusatz'], kq: ['kq'], lzbar: ['lzbar'], tiles: ['tiles', 'kachel'], end: ['end'], scale: ['scale'], refl: ['refl'], notes: ['notes', 'notiz'], band: ['band'], agenda: ['agenda'] };
  function sauberKlasse(c) { return /^[A-Za-z_][A-Za-z0-9_-]*$/.test(c); }
  /* Klassen der Datei mit Kasten-Namen: { klasse: Anzahl } */
  MR.kastenKlassen = function (a) {
    var m = {};
    a.el.forEach(function (n) { klassen(n).forEach(function (c) { if (c !== 'page' && sauberKlasse(c) && KASTEN_RE.test(c)) m[c] = (m[c] || 0) + 1; }); });
    return m;
  };
  /* Klassen von Elementen, die nur eine Zahl enthalten (Nummernmarken wie .nr), ohne Seitenzahlen und Verzeichnisse: { klasse: Anzahl } */
  MR.nummerKlassen = function (a) {
    var m = {};
    a.el.forEach(function (n) {
      var k = n.childNodes || [], t = k.length === 1 && k[0].nodeName === '#text' ? String(k[0].value) : null;
      if (t === null || !/^\s*\d{1,3}[.)]?\s*$/.test(t)) return;
      klassen(n).forEach(function (c) { if (c !== 'page' && sauberKlasse(c) && !/(page|seite|toc|foot|fuss|cover|^f-)/i.test(c)) m[c] = (m[c] || 0) + 1; });
    });
    Object.keys(m).forEach(function (c) { if (m[c] < 2) delete m[c]; });   // eine Nummernmarke kommt mehrfach vor; ein einzelnes Element mit Zahl ist keine
    return m;
  };
  function hatNachfahr(n, tags) { var k = (n && n.childNodes) || []; for (var i = 0; i < k.length; i++) if ((k[i].tagName && tags[k[i].tagName]) || hatNachfahr(k[i], tags)) return true; return false; }
  function kastenDekl(p, k, art) {
    var f = function (w) { return MR.farbeAus(p, w); }, d = {}, rb = nm(k.randBreite, 0, 8); rb = rb == null ? 1 : rb;
    if (f(k.flaeche)) d['background-color'] = f(k.flaeche);
    if (f(k.text)) d.color = f(k.text);
    if (f(k.rand) || k.randStil === 'keiner') {
      if (k.randStil === 'links') { d['border-style'] = 'solid'; d['border-width'] = '0 0 0 ' + rb + 'pt'; d['border-color'] = f(k.rand); d['border-radius'] = '0'; }
      else if (k.randStil === 'gestrichelt') d.border = rb + 'pt dashed ' + f(k.rand);
      else if (k.randStil === 'voll') d.border = rb + 'pt solid ' + f(k.rand);
      else if (k.randStil === 'keiner') d.border = '0';
    }
    [['linieOben', 'border-top'], ['linieUnten', 'border-bottom']].forEach(function (x) {
      var l = k[x[0]]; if (!l || typeof l !== 'object') return; var b = nm(l.breite, 0, 8), c = f(l.farbe); if (b && c) d[x[1]] = b + 'pt solid ' + c;
    });
    var bo = k.balkenOben && typeof k.balkenOben === 'object' ? k.balkenOben : null, bh = bo ? nm(bo.hoehe, 0, 12) : 0;
    if (bh && bo && f(bo.farbe)) d['border-top'] = bh + 'pt solid ' + f(bo.farbe);
    var ek = nm(k.rundung, 0, 20); if (ek != null) d['border-radius'] = ek + 'mm';
    var sc = k.schatten && typeof k.schatten === 'object' ? k.schatten : null, sx = sc ? nm(sc.x, -12, 12) : null, sy = sc ? nm(sc.y, -12, 12) : null;
    if (sc && f(sc.farbe) && sx != null && sy != null && (sx || sy)) d['box-shadow'] = sx + 'pt ' + sy + 'pt 0 0 ' + f(sc.farbe);
    return d;
  }
  MR.kastenRegeln = function (a, p, P) {   // -> { z: [Regeln], klassen: [Klassen, die etwas bekommen], ohne: [Arten ohne Gegenstück] }
    var ka = p.stil && p.stil.kaesten, kl = MR.kastenKlassen(a), alle = Object.keys(kl).sort(), z = [], ben = {}, ohne = [], spaltenOhne = [];
    if (!ka || typeof ka !== 'object') return { z: z, klassen: [], ohne: [], spaltenOhne: [] };
    var arten = Object.keys(ka).sort(function (x, y) { return (x === '*' ? 0 : 1) - (y === '*' ? 0 : 1); });
    arten.forEach(function (art) {
      var k = ka[art]; if (!k || typeof k !== 'object') return;
      var ziel = art === '*' ? alle : alle.filter(function (c) { var l = c.toLowerCase(); return (KASTEN_NAMEN[art] || [String(art).toLowerCase()]).some(function (n) { return l.indexOf(n) >= 0; }); });
      var d = kastenDekl(p, k, art); if (!Object.keys(d).length) return;
      if (!ziel.length) { ohne.push(art); return; }
      ziel.forEach(function (c) { ben[c] = 1; });
      z.push(regelText(ziel.map(function (c) { return P + '.' + c; }).join(', '), d));
      var sel = function (suffix) { return ziel.map(function (c) { return P + '.' + c + suffix; }).join(', '); };
      var tf = MR.farbeAus(p, k.titel);   // Titel des Kastens: erste Zeile in b/strong, Überschrift oder Klasse titel/kopf
      if (tf) z.push(regelText(sel(' > b:first-child') + ', ' + sel(' > strong:first-child') + ', ' + sel(' > h3') + ', ' + sel(' > h4') + ', ' + sel(' > h5') + ', ' + sel(' > .titel') + ', ' + sel(' > .kopf'), { color: tf }));
      if (+k.spalten === 2) {   // zwei Spalten gelten für Listen im Kasten (wie .lw-kasten-liste im Editor)
        var mitListe = ziel.filter(function (c) { return a.el.some(function (n) { return klassen(n).indexOf(c) >= 0 && hatNachfahr(n, { ul: 1, ol: 1 }); }); });
        if (mitListe.length) z.push(regelText(mitListe.map(function (c) { return P + '.' + c + ' > ul, ' + P + '.' + c + ' > ol'; }).join(', '), { 'column-count': '2', 'column-gap': '7mm' }));
        else spaltenOhne.push(art);
      }
    });
    return { z: z, klassen: Object.keys(ben).sort(), ohne: ohne, spaltenOhne: spaltenOhne };
  };
  function svgBild(t) {   // Zeichnung (SVG-Text, nur ASCII, ohne Skript, Ereignisse oder Verweise) als CSS-Bild, sonst ''
    if (typeof t !== 'string' || !/^<svg[\s>]/.test(t) || !/<\/svg>$/.test(t) || /[^\x20-\x7e]/.test(t) ||
      /<\s*\/?\s*(script|foreignobject|image|img|iframe|object|embed|use|a|style|animate|set)\b|\son\w+\s*=|href\s*=|javascript:|url\s*\(\s*['"]?(?!#)/i.test(t)) return '';
    return 'url("data:image/svg+xml;base64,' + (typeof btoa === 'function' ? btoa(t) : Buffer.from(t).toString('base64')) + '")';
  }
  /* Tabellen, Listen, Kopf-/Fusszeile und Folien des Pakets (stil.tabelle, stil.liste, stil.kopfFuss, stil.folie) -> { z: [Regeln], ok: [Texte], ohne: [Texte mit Grund] } */
  function elemKlassen(a, re, tags) {
    var m = {}; a.el.forEach(function (n) { if (tags && tags.indexOf(n.tagName) >= 0) m['<' + n.tagName + '>'] = 1; klassen(n).forEach(function (c) { if (c !== 'page' && sauberKlasse(c) && re.test(c)) m[c] = 1; }); });
    return Object.keys(m).sort();
  }
  function selListe(P, liste, suffix) { return liste.map(function (c) { return P + (c.charAt(0) === '<' ? c.slice(1, -1) : '.' + c) + (suffix || ''); }).join(', '); }
  MR.stilRegeln = function (a, p, P) {
    var st = p.stil && typeof p.stil === 'object' ? p.stil : {}, z = [], ok = [], ohne = [], f = function (w) { return MR.farbeAus(p, w); }, seiten = R.seiten(a).length > 0, tags = {};
    a.el.forEach(function (n) { tags[n.tagName] = (tags[n.tagName] || 0) + 1; });
    var t = st.tabelle && typeof st.tabelle === 'object' ? st.tabelle : null;
    if (t) {
      if (!tags.table) ohne.push('Tabellen: die Datei hat keine <table>');
      else {
        if (f(t.kopf) || f(t.kopfText)) z.push(regelText(P + 'th', { 'background-color': f(t.kopf), color: f(t.kopfText) }));
        if (f(t.band)) z.push(regelText(P + 'tr:nth-child(even) > td', { 'background-color': f(t.band) }));
        var lb = nm(t.linienbreite, 0, 6); if (f(t.linie) || lb != null) z.push(regelText(P + 'th, ' + P + 'td', { 'border-color': f(t.linie), 'border-width': lb != null ? lb + 'pt' : null }));
        if (t.nurWaagrecht === true) z.push(regelText(P + 'th, ' + P + 'td', { 'border-left-style': 'none', 'border-right-style': 'none' }));
        ok.push('Tabellen (' + tags.table + ')');
        if (t.glossar) ohne.push('Glossartabelle: kein festes Gegenstück in der HTML');
      }
    }
    var li = st.liste && typeof st.liste === 'object' ? st.liste : null;
    if (li) {
      if (!tags.ul && !tags.ol) ohne.push('Listen: die Datei hat keine <ul>/<ol> (ihre Listen sind eigene Elemente)');
      else {
        var zz = Array.isArray(li.zeichen) ? li.zeichen.filter(function (x) { return typeof x === 'string' && /^[^"\\<>{};]{1,2}$/.test(x); }) : [];
        zz.forEach(function (x, i) { var pre = new Array(i + 1).join(' ul').trim(); z.push(regelText(P + (i ? new Array(i + 1).join('ul ') : '') + 'ul', { 'list-style-type': '"' + x + '  "' })); });
        if (f(li.farbe)) z.push(regelText(P + 'li::marker', { color: f(li.farbe) }));
        if (li.nummerFett === true) z.push(regelText(P + 'ol > li::marker', { 'font-weight': '700' }));
        ok.push('Listen (' + ((tags.ul || 0) + (tags.ol || 0)) + ')');
      }
    }
    var kf = st.kopfFuss && typeof st.kopfFuss === 'object' ? st.kopfFuss : null;
    if (kf) {
      var fuss = elemKlassen(a, /^(foot|footer|fuss|fusszeile|page-foot|lsgfoot)$/i, ['footer']), kopf = elemKlassen(a, /^(kopf|header|kopfzeile|page-head|topbar)$/i, ['header']), nr = elemKlassen(a, /^(f-nr|seitenzahl|pagenr|page-?num|pg-nr)$/i);
      var both = kopf.concat(fuss), g = nm(kf.groesse, 5, 14);
      if (!both.length) ohne.push('Kopf-/Fusszeile: die Datei hat weder header/footer noch Klassen wie foot, fuss, kopf');
      else {
        if (g || f(kf.farbe)) z.push(regelText(selListe(P, both), { 'font-size': g ? g + 'pt' : null, color: f(kf.farbe) }));
        var l = kf.linie && typeof kf.linie === 'object' ? kf.linie : null, lbr = l ? nm(l.breite, 0, 6) : 0;
        if (l && lbr && f(l.farbe)) { var wo = l.wo === 'unten' ? kopf : fuss; if (wo.length) z.push(regelText(selListe(P, wo), l.wo === 'unten' ? { 'border-bottom': lbr + 'pt solid ' + f(l.farbe) } : { 'border-top': lbr + 'pt solid ' + f(l.farbe) })); else ohne.push('Linie der ' + (l.wo === 'unten' ? 'Kopf' : 'Fuss') + 'zeile: keine passende Zeile in der Datei'); }
        ok.push('Kopf-/Fusszeile (' + both.join(', ').replace(/[<>]/g, '') + ')');
      }
      var sz = kf.seitenzahl && typeof kf.seitenzahl === 'object' ? kf.seitenzahl : null;
      if (sz) {
        if (!nr.length) ohne.push('Seitenzahl: kein Element mit Klasse f-nr, seitenzahl, pagenr');
        else { z.push(regelText(selListe(P, nr), { 'background-color': f(sz.kasten), color: f(sz.text), 'font-weight': sz.fett === true ? '700' : null, display: f(sz.kasten) ? 'inline-block' : null, padding: f(sz.kasten) ? '0 1.2mm' : null })); ok.push('Seitenzahl (' + nr.join(', ') + ')'); }
      }
    }
    var fo = st.folie && typeof st.folie === 'object' ? st.folie : null;
    if (fo) {
      var zielS = seiten ? '.page' : 'body';
      if (f(fo.hintergrund)) { z.push(regelText(P + zielS, { 'background-color': f(fo.hintergrund) })); ok.push('Folienhintergrund auf ' + (seiten ? 'den Seiten' : 'dem Text')); }
      var ls = fo.layouts && typeof fo.layouts === 'object' ? fo.layouts : {}, lid = Object.keys(ls).filter(function (k) { return ls[k] && (ls[k].titelFarbe || ls[k].textFarbe); })[0], el0 = lid ? ls[lid] : null, nEl = 0;
      Object.keys(ls).forEach(function (k) { nEl += (ls[k] && Array.isArray(ls[k].elemente)) ? ls[k].elemente.length : 0; });
      if (el0) { z.push(regelText(P + 'h1, ' + P + 'h2', { color: f(el0.titelFarbe) })); z.push(regelText(P + 'p, ' + P + 'li', { color: f(el0.textFarbe) })); ok.push('Titel- und Textfarbe aus Layout «' + lid + '»'); }
      if (nEl) ohne.push('Folienlayouts: ' + nEl + ' feste Elemente (Formen, Linien) und die Platzhalter-Lagen haben in der HTML kein Gegenstück');
    }
    return { z: z, ok: ok, ohne: ohne };
  };

  /* Nummern und Marken des Blatt-Designs (nach 68d: nummerCss, markenCss; hier auf Elemente der HTML statt auf Editor-Absätze) */
  MR.bausteinRegeln = function (a, p, P) {   // -> { z, nummerKlassen: [], ohne: [] }
    var bs = p.stil && p.stil.bausteine && typeof p.stil.bausteine === 'object' ? p.stil.bausteine : null, z = [], ohne = [], nk = [];
    if (!bs) return { z: z, nummerKlassen: nk, ohne: ohne };
    var f = function (w) { return MR.farbeAus(p, w); };
    var n = bs.nummer && typeof bs.nummer === 'object' ? bs.nummer : null;
    if (n) {
      nk = Object.keys(MR.nummerKlassen(a)).sort();
      if (!nk.length) ohne.push('Nummer');
      else {
        var fl = f(n.flaeche), tx = f(n.text), rund = n.form === 'kreis' ? '50%' : n.form === 'bogen' ? '50% 50% 0 0' : n.form === 'abgerundet' ? '1.6mm' : '0', gr = nm(n.groesse, 1.2, 3) || 1.75, bild = svgBild(n.svg), c = {};
        c.display = 'inline-flex'; c['align-items'] = 'center'; c['justify-content'] = 'center'; c['box-sizing'] = 'border-box'; c['min-width'] = gr + 'em'; c.height = gr + 'em'; c.padding = bild ? '0' : '0 .35em';
        c['border-radius'] = bild ? '0' : rund; c['font-style'] = 'normal'; c['line-height'] = '1';
        if (bild) c.background = bild + ' center/100% 100% no-repeat'; else if (fl) c['background-color'] = fl;
        if (tx) c.color = tx;
        var r = n.rand && typeof n.rand === 'object' ? n.rand : null, rb = r ? nm(r.breite, 0, 4) : 0;
        if (r && rb && f(r.farbe)) c.border = rb + 'pt solid ' + f(r.farbe);
        var g = n.ring && typeof n.ring === 'object' ? n.ring : null, gb = g ? nm(g.breite, 0, 4) : 0, ga = g ? nm(g.abstand, 0, 4) : 0, sch = [];
        var sc = !bild && n.schatten && typeof n.schatten === 'object' ? n.schatten : null, sx = sc ? nm(sc.x, -12, 12) : null, sy = sc ? nm(sc.y, -12, 12) : null;
        if (g && gb && f(g.farbe)) { sch.push('0 0 0 ' + (ga || 0) + 'pt #FFFFFF', '0 0 0 ' + ((ga || 0) + gb) + 'pt ' + f(g.farbe)); c['margin-left'] = ((ga || 0) + gb) + 'pt'; }
        if (sc && f(sc.farbe) && sx != null && sy != null && (sx || sy)) sch.push(sx + 'pt ' + sy + 'pt 0 0 ' + f(sc.farbe));
        if (sch.length) c['box-shadow'] = sch.join(',');
        z.push(regelText(nk.map(function (k) { return P + '.' + k; }).join(', '), c));
      }
    }
    var marken = bs.marken && typeof bs.marken === 'object' ? bs.marken : {};
    Object.keys(marken).forEach(function (id) {
      var m = marken[id]; if (!m || typeof m !== 'object') return;
      var els = VORLAGE_EL[id]; if (!els) { ohne.push('Marke ' + id); return; }
      var S = function (ps) { return els.map(function (e) { return P + e + ps; }).join(', '); };
      var fl = f(m.farbe), voll = m.breite === 'voll', b = voll ? 0 : (nm(m.breite, 0.5, 200) || 4), h = nm(m.hoehe, 0.3, 30) || 1.5, bild = m.form === 'bild' ? svgBild(m.svg) : '';
      if (m.form === 'bild' && !bild) { ohne.push('Marke ' + id); return; }
      var rund = m.form === 'kreis' ? 'border-radius:50%;' : '', rd = m.rand && f(m.rand.farbe) && nm(m.rand.breite, 0, 4) ? 'border:' + nm(m.rand.breite, 0, 4) + 'pt solid ' + f(m.rand.farbe) + ';' : '';
      var grund = bild ? 'background:' + bild + ' center/100% 100% no-repeat;' : (fl ? 'background:' + fl + ';' : '');
      var box = 'content:"";box-sizing:border-box;width:' + (voll ? '100%' : b + 'mm') + ';height:' + h + 'mm;' + grund + rund + rd;
      var l = m.linie && typeof m.linie === 'object' ? m.linie : null, lb = l ? nm(l.breite, 0, 4) : 0, lf = l ? f(l.farbe) : null;
      var lin = lb && lf ? 'border-bottom:' + lb + 'pt solid ' + lf + ';' + (l.doppelt ? 'border-top:' + lb + 'pt solid ' + lf + ';' : '') : '';
      var rg = function (sel, dekl) { return sel + ' {' + dekl + '}'; };
      if (m.lage === 'unten') z.push(rg(S('::after'), box + 'display:block;margin-top:' + (bild ? '1mm' : '2mm') + ';'));
      else if (m.lage === 'oben') z.push(rg(S('::before'), box + 'display:block;margin:0 auto 1.5mm;'));
      else if (m.lage === 'links') z.push(rg(S('::before'), box + 'display:inline-block;vertical-align:-.1em;margin-right:2.5mm;'));
      else if (m.lage === 'beide') {
        if (bild) z.push(rg(S('::before') + ', ' + S('::after'), box + 'display:inline-block;vertical-align:middle;margin:0 4mm;'));
        else if (lin) { z.push(rg(S(''), 'display:flex;align-items:center;justify-content:center;gap:4mm;')); z.push(rg(S('::before') + ', ' + S('::after'), 'content:"";box-sizing:border-box;flex:1 1 0;min-width:6mm;height:' + h + 'mm;' + lin)); }
        else ohne.push('Marke ' + id);
      } else {
        z.push(rg(S(''), 'display:flex;align-items:' + (l && l.doppelt ? 'center' : 'flex-end') + ';gap:4mm;'));
        if (lin) z.push(rg(S('::after'), 'content:"";box-sizing:border-box;flex:1 1 auto;min-width:' + (b + 4) + 'mm;height:' + h + 'mm;' + (l.doppelt ? '' : 'margin-bottom:.3em;') + (fl ? 'border-left:' + b + 'mm solid ' + fl + ';' : '') + lin));
        else z.push(rg(S('::after'), box + 'flex:none;margin-bottom:.3em;'));
      }
    });
    return { z: z, nummerKlassen: nk, ohne: ohne };
  };

  /* Schmuck: je Seite eine SVG-Zeichnung (Masse in mm auf A4 hoch, an Ecke/Kante verankert wie in 67b-muster.js), als ::before der Seite hinter dem Inhalt */
  function mm(x) { return (Math.round(x * 100) / 100) + 'mm'; }
  function plus(basis, v) { v = Math.round(v * 100) / 100; return v === 0 ? basis : 'calc(' + basis + (v < 0 ? ' - ' + (-v) : ' + ' + v) + 'mm)'; }
  var PX = 96 / 25.4;   // Pixel je mm (SVG ohne viewBox rechnet in px)
  function px(v) { return Math.round(v * PX * 100) / 100; }
  function schmuckEl(r) {   // -> SVG-Text eines Schmuckobjekts oder ''
    var x = +r.x, y = +r.y, b = +r.b, h = +r.h; if (![x, y, b, h].every(isFinite) || b <= 0 || h <= 0) return '';
    var an = r.anker || 'ol', rechts = an === 'or' || an === 'ur' || an === 'r', mitteX = an === 'o' || an === 'u', untenY = an === 'ul' || an === 'ur' || an === 'u', mitteY = an === 'l' || an === 'r';
    var fu = farbe(r.fuellung), li = farbe(r.linie), lb = nm(r.linienbreite, 0, 8), strich = li && lb ? ' stroke="' + li + '" stroke-width="' + (Math.round(lb * 4 / 3 * 100) / 100) + '"' : '';
    if (r.typ === 'bild' || r.form === 'rechteck' || r.form === 'kreis') {   // Rechteck, Ellipse und Bild: Lage und Mass als CSS (calc mit Prozent und mm)
      var links = rechts ? plus('100%', x - 210) : mitteX ? plus('50%', x - 105) : mm(x), oben = untenY ? plus('100%', y - 297) : mitteY ? plus('50%', y - 148.5) : mm(y);
      var br = r.vollBreite || r.vollSeite ? plus('100%', b - 210) : mm(b), ho = r.vollSeite ? plus('100%', h - 297) : mm(h);
      if (r.vollBreite || r.vollSeite) links = mm(x);
      var st = 'x:' + links + ';y:' + oben + ';width:' + br + ';height:' + ho;
      if (r.typ === 'bild') {
        var u = String(r.datenUrl || ''); if (!/^data:image\/svg\+xml;base64,[A-Za-z0-9+\/=]+$/.test(u)) return '';
        return '<image href="' + u + '" style="' + st + '" preserveAspectRatio="none"/>';
      }
      return '<rect style="' + st + (r.form === 'kreis' ? ';rx:50%;ry:50%' : '') + '" fill="' + (fu || 'none') + '"' + (strich ? strich + ' vector-effect="non-scaling-stroke"' : '') + '/>';
    }
    /* Dreieck und Raute: feste Grösse; die Ecke der Seite ist der Ursprung eines inneren SVG (x/y in Prozent), die Punkte stehen in px davon aus */
    var ox = px(rechts ? x - 210 : mitteX ? x - 105 : x), oy = px(untenY ? y - 297 : mitteY ? y - 148.5 : y), W = px(b), H = px(h), pt;
    if (r.form === 'raute') pt = [[W / 2, 0], [W, H / 2], [W / 2, H], [0, H / 2]];
    else if (r.form === 'dreieck-rechtwinklig') pt = r.spiegelV ? [[0, H], [0, 0], [W, 0]] : [[0, 0], [0, H], [W, H]];
    else return '';
    return '<svg x="' + (rechts ? '100%' : mitteX ? '50%' : '0') + '" y="' + (untenY ? '100%' : mitteY ? '50%' : '0') + '" overflow="visible"><polygon points="' + pt.map(function (q) { return Math.round((q[0] + ox) * 100) / 100 + ',' + Math.round((q[1] + oy) * 100) / 100; }).join(' ') + '" fill="' + (fu || 'none') + '"' + strich + '/></svg>';
  }
  function schmuckBild(liste) {
    var t = liste.map(schmuckEl).filter(Boolean).join('');
    return t ? 'url("data:image/svg+xml;base64,' + (typeof btoa === 'function' ? btoa('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' + t + '</svg>') : Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' + t + '</svg>').toString('base64')) + '")' : '';
  }
  /* -> { z: [Regeln], n: Anzahl gezeichneter Formen, hinweis: Text|null } */
  MR.schmuckRegeln = function (a, p, P) {
    var s = (p.schmuck || []).filter(function (r) { return r && (r.typ === 'form' || r.typ === 'bild'); });
    if (!s.length) return { z: [], n: 0, hinweis: null };
    var seiten = R.seiten(a), ziel = seiten.length ? '.page' : 'body', hinweis = [];
    var belegt = C().regeln(a).some(function (r) { return String(r.selektor).split(',').some(function (x) { return new RegExp('(^|[\\s>+~])' + (seiten.length ? '\\.page' : 'body') + '[^\\s,>+~]*::?(before)').test(x.trim()); }); });
    if (belegt) return { z: [], n: 0, hinweis: 'Schmuck nicht gesetzt: ' + (seiten.length ? 'die Seiten' : 'der Text') + ' haben in der Datei schon ein ::before' };
    var erste = s.filter(function (r) { return r.schmuckSeite === 'erste'; }), folge = s.filter(function (r) { return r.schmuckSeite === 'folge'; }), alle = s.filter(function (r) { return r.schmuckSeite !== 'erste' && r.schmuckSeite !== 'folge'; });
    var teilen = seiten.length > 1 && seiten.every(function (q) { return a.el[q - 1].parentNode === a.el[seiten[0] - 1].parentNode; });
    if (!teilen && (erste.length || folge.length) && seiten.length > 1) hinweis.push('Die Seiten liegen nicht nebeneinander: «nur Seite 1» und «ab Seite 2» gelten für alle Seiten');
    var ersteListe = alle.concat(erste, teilen ? [] : folge), folgeListe = alle.concat(folge), z = [];
    var vorhandenPos = C().regeln(a).some(function (r) { return String(r.selektor).split(',').some(function (x) { return new RegExp('(^|[\\s>+~])' + (seiten.length ? '\\.page' : 'body') + '(?![A-Za-z0-9_-])').test(x.trim()) && r.eigenschaften.some(function (e) { return e.name === 'position' && e.wert !== 'static'; }); }); });
    var pos = {}; if (!vorhandenPos) pos.position = 'relative'; pos.isolation = 'isolate';
    z.push(regelText(P + ziel, pos));
    var tail = ' no-repeat 0 0 / 100% 100%', grund = { content: '""', position: 'absolute', inset: '0', 'z-index': '-1', 'pointer-events': 'none' };
    var g1 = schmuckBild(ersteListe), n = 0;
    if (g1) { var d1 = Object.assign({}, grund, { background: g1 + tail }); z.push(regelText(P + ziel + '::before', d1)); }
    if (teilen) { var g2 = schmuckBild(folgeListe); if (g2 || g1) z.push(regelText(P + '.page ~ .page::before', g2 ? Object.assign({}, grund, { background: g2 + tail }) : { background: 'none' })); }
    n = s.filter(function (r) { return !!schmuckEl(r); }).length;
    return { z: z, n: n, hinweis: hinweis.join('; ') || null };
  };

  /* Paket (Vorlagenpaket oder Blatt-Design) -> { text, uebernommen: [Ids], ohne: [Ids ohne Gegenstück in HTML], kaesten, nummern, schmuck, hinweise } */
  var VORLAGE_EL2 = { u4: ['h5'], beschriftung: ['figcaption', 'caption'], code: ['pre', 'code'], aufzaehlung: ['ul > li'], nummerierung: ['ol > li'], listenabsatz: ['li'], tabellentext: ['td', 'th'], 'zitat-intensiv': ['blockquote'] };
  Object.keys(VORLAGE_EL2).forEach(function (k) { VORLAGE_EL[k] = VORLAGE_EL2[k]; });
  MR.paketText = function (a, p, art, opt) {
    var z = farbRegeln(a, p.farben || {}, art), P = PRAEFIX[art], ueb = [], ohne = [];
    Object.keys(p.vorlagen || {}).forEach(function (id) {
      var v = p.vorlagen[id], els = VORLAGE_EL[id];
      if (!els || !v || v.art === 'zeichen') { ohne.push(id); return; }
      z.push(regelText(els.map(function (e) { return P + e; }).join(', '), vorlageWerte(v))); ueb.push(id);
    });
    var r = p.raender;
    if (opt && opt.raender && r && [r.o, r.r, r.u, r.l].every(function (x) { return zahl(x); })) z.push(regelText(P + (R.seiten(a).length ? '.page' : 'body'), { padding: [r.o, r.r, r.u, r.l].map(function (x) { return zahl(x) + 'mm'; }).join(' ') }));
    var kk = MR.kastenRegeln(a, p, P), bb = MR.bausteinRegeln(a, p, P), sm = MR.schmuckRegeln(a, p, P), sr = MR.stilRegeln(a, p, P);
    z = z.concat(sr.z, kk.z, bb.z, sm.z);
    return { text: zeilen(z, a.zeilenende), uebernommen: ueb, ohne: ohne, kaestenKlassen: kk.klassen, kaestenOhne: kk.ohne, nummerKlassen: bb.nummerKlassen, bausteinOhne: bb.ohne, schmuck: sm.n, schmuckHinweis: sm.hinweis, stilOk: sr.ok, stilOhne: sr.ohne, spaltenOhne: kk.spaltenOhne };
  };

  /* ---------- Seitenvorlage: neue leere Seite einer Art ---------- */
  MR.neueSeite = function (a, name, nachQ, mitStil) {
    var art = MR.arten(a).filter(function (x) { return x.name === name && !x.body; })[0]; if (!art) return fehl('seite');
    var t = a.el[art.seiten[0] - 1], L = ort(t), st = a.src.slice(L.startTag.startOffset, L.startTag.endOffset);
    st = st.replace(new RegExp('\\s+(' + (mitStil ? 'id|data-lw-muster' : 'id|style|data-lw-muster') + ')\\s*=\\s*("[^"]*"|\'[^\']*\'|[^\\s>]+)', 'gi'), '').replace(/\s+data-lw-muster(?=[\s>])/gi, '');
    var seiten = R.seiten(a), ziel = nachQ && seiten.indexOf(nachQ) >= 0 ? nachQ : seiten[seiten.length - 1], nl = a.zeilenende;
    var fuss = mitStil ? (t.childNodes || []).filter(function (k) { return k.tagName && attr(k, 'data-lw-fuss') !== null && ort(k); }).map(function (k) { return a.src.slice(ort(k).startOffset, ort(k).endOffset); }).join('') : '';   // Nr. 68: Platzhalter der Vorlageseite mit
    return Q().fuegeEin(a, ziel, nl + st + nl + fuss + '</' + t.tagName + '>', 'nach');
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
  function weg() { var m = B.vorschlag && B.vorschlag.master; return m === 'attribut' || m === 'duplizieren' ? m : 'stilregel'; }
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
      fuss.input.value = m && m.fuss ? m.fuss : (!m && MR.fussText(a0(), sel.value)) || '';
      hinweis.textContent = m ? 'Bestehendes Muster (' + (m.weg === 'attribut' ? 'Attribut data-lw-muster an jeder Seite' : 'Stilregel je Seitenart') + ').' : 'Neues Muster: wird als ' + (weg() === 'attribut' ? 'Attribut data-lw-muster an jeder Seite' : weg() === 'duplizieren' ? 'style in jeder Seite dieser Art (Vorlageseite duplizieren)' : 'Stilregel für alle Seiten dieser Art') + ' geschrieben (Einstellungen › Original bearbeiten).';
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
    if (ok !== false) {
      var tx = (art === 'blatt' ? 'Blatt-Design' : 'Vorlage') + ' «' + p.name + '»: Farben und ' + t.uebernommen.length + ' Formatvorlagen als Stilregeln geschrieben';
      if (t.ohne.length) tx += '; ohne Gegenstück in der HTML: ' + t.ohne.join(', ');
      if (t.kaestenKlassen.length) tx += '; Kästen: ' + t.kaestenKlassen.map(function (c) { return '.' + c; }).join(', ');
      if (t.kaestenOhne.length) tx += '; Kastenarten ohne Gegenstück: ' + t.kaestenOhne.join(', ');
      if (t.nummerKlassen.length) tx += '; Nummern: ' + t.nummerKlassen.map(function (c) { return '.' + c; }).join(', ');
      if (t.bausteinOhne.length) tx += '; ohne Gegenstück: ' + t.bausteinOhne.join(', ');
      if (t.schmuck) tx += '; ' + t.schmuck + (t.schmuck === 1 ? ' Schmuckform' : ' Schmuckformen') + ' als Zeichnung hinter jeder Seite';
      if (t.schmuckHinweis) tx += '; ' + t.schmuckHinweis;
      if (t.stilOk.length) tx += '; auch: ' + t.stilOk.join(', ');
      if (t.spaltenOhne.length) tx += '; Kasten-Spalten: kein Kasten der Datei enthält eine Liste';
      if (t.stilOhne.length) tx += '; ohne Gegenstück: ' + t.stilOhne.join('; ');
      toast(tx + '.', 'ok');
    }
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
    var go = function (name) { var a1 = a0(); return schreibe('Neue Seite «' + name + '»', MR.neueSeite(a1, name, nach, weg() === 'duplizieren'), { umbruch: true }); };
    if (typeof arg === 'string') return go(arg);
    return menu('Seitenvorlage', MR.arten(a).filter(function (x) { return !x.body; }).map(function (x) { return { text: x.name + (MR.muster(a, x.name) ? ' (mit Muster)' : '') + ' · ' + x.seiten.length, aktion: function () { go(x.name); } }; }));
  });
})();
