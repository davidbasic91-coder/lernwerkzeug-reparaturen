/* == 35p-c-vorfuehrung.js (nacht-par-c): Bausteine als HTML, Sprachaufnahme je Seite, Video der Vorführung, Schwebefenster ==
   Befehle über LW.hoBand.def (35o). Jede Änderung der Datei ist genau ein Schritt (LW.hoOriginal.aendere); Rückgängig stellt sie Byte für Byte her.
   · varianten.zeigen / varianten.einfuegen / bereich:bausteine-galerie: der Baustein wird im Werkzeug wirklich gebaut (17g V.inDokument in ein
     unsichtbares Dokument), in voller Grösse gezeichnet (10-editor rendereSeite) und mit den berechneten Stilen als eigenständiges HTML
     ausgeschrieben (Inline-Stile, Objekte als echtes SVG). Ganzseitige Bausteine (Titel-, Trennseiten) kommen als neue Seite nach der aktuellen.
   · aufnahme.zeigen: Sprachaufnahme je Seite während der Vorführung; «In die HTML einbetten» = <audio data-lw-ton> mit data:-URI am Ende der Seite.
   · aufnahme.video: Bildschirmaufnahme der Vorführung (getDisplayMedia + MediaRecorder) als Download; die HTML bleibt unverändert.
   · schwebe.fenster: Notizen (data-lw-notiz) und Uhr im schwebenden Fenster: Mac-App (78-schwebe) und Browser (Document Picture-in-Picture).
   Teil 1 ist reine Logik (Test: material-bau/werkzeug/test-ho-p-c.js), Teil 2 läuft nur im Browser. */
(function () {
  'use strict';
  var LW = window.LW;
  var B = LW && LW.hoBand; if (!B || !B.rein) return;   // Teil 1 braucht nur die reine Schicht (Test ohne Browser)
  var R = B.rein, T = B.vorfuehrung = {};
  function Q() { return LW.hoQuelle; }
  function kinder(n) { return (n.content && n.content.childNodes) || n.childNodes || []; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function ende(n) { var L = ort(n); return Math.max(L.endOffset, L.startTag ? L.startTag.endOffset : 0, L.endTag ? L.endTag.endOffset : 0); }
  function textVon(n) { var t = ''; (function geh(k) { kinder(k).forEach(function (c) { if (c.nodeName === '#text') t += c.value; else if (c.tagName && !/^(script|style|template)$/.test(c.tagName)) geh(c); }); })(n); return t.replace(/\s+/g, ' ').trim(); }
  T.TON = 'data-lw-ton';

  /* ---------- Ton: welche Seiten haben eine eingebettete Aufnahme ---------- */
  T.tonListe = function (a) {
    return R.seiten(a).map(function (q, i) {
      var tn = null;
      (function geh(k) { kinder(k).forEach(function (c) { if (!c.tagName || tn) return; if (c.tagName === 'audio' && attr(c, T.TON) !== null) tn = c; else geh(c); }); })(knoten(a, q));
      if (!tn) return null;
      var src = attr(tn, 'src') || '', m = /^data:([^;,]*)(;[^,]*)?,/.exec(src);
      return { nr: i + 1, seite: q, q: tn.lwQ, dauer: Number(attr(tn, 'data-lw-dauer')) || 0, typ: m ? m[1] : '', bytes: m ? Math.floor((src.length - m[0].length) * 3 / 4) : 0, src: src };
    });
  };
  /* Aufnahmen setzen: stuecke = { <Seitenindex ab 0>: { uri, dauer } }; vorhandene Aufnahme derselben Seite wird ersetzt. weg = [Seitenindex] oder 'alle' entfernt.
     Alle Stellen aus einer Analyse, von hinten nach vorn (die vorderen Offsets bleiben gültig). -> neue Quelle | { fehler } */
  T.tonSetzen = function (a, stuecke, weg) {
    var seiten = R.seiten(a); if (!seiten.length) return { fehler: 'seite' };
    var liste = T.tonListe(a), ops = [], nl = a.zeilenende || '\n';
    seiten.forEach(function (q, i) {
      var st = stuecke && stuecke[i], raus = weg === 'alle' || (weg && weg.indexOf && weg.indexOf(i) >= 0) || !!st, alt = liste[i];
      if (raus && alt) {
        var n = knoten(a, alt.q), L = ort(n), s = L.startOffset, e = ende(n);
        var vor = a.src.slice(0, s), m = /(\r?\n)[\t ]*$/.exec(vor); if (m) s -= m[0].length;   // die Zeile, die das Einbetten angelegt hat
        ops.push({ s: s, e: e, t: '' });
      }
      if (st) {
        var p = knoten(a, q), Lp = ort(p); if (!Lp.endTag) return;
        var html = nl + '<audio ' + T.TON + '="" data-lw-dauer="' + (Math.round((+st.dauer || 0) * 10) / 10) + '" preload="metadata" hidden src="' + String(st.uri).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"></audio>';
        var at = Lp.endTag.startOffset, vorher = a.src.slice(0, at), m2 = /(\r?\n)[\t ]*$/.exec(vorher); if (m2) at -= m2[0].length;
        ops.push({ s: at, e: at, t: html });
      }
    });
    if (!ops.length) return a.src;
    ops.sort(function (x, y) { return y.s - x.s || y.e - x.e; });
    var src = a.src; ops.forEach(function (o) { src = src.slice(0, o.s) + o.t + src.slice(o.e); });
    return src;
  };

  /* ---------- Bausteine: ganzseitiger Baustein als neue Seite nach der Seite p (Start-Tag der Seite ohne id, Innenabstand 0, Bezug für die Lage) ---------- */
  T.seiteMit = function (a, p, html) {
    var n = knoten(a, p); if (!n || !ort(n).startTag) return { fehler: 'seite' };
    var st = a.src.slice(ort(n).startTag.startOffset, ort(n).startTag.endOffset).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '');
    var zusatz = 'padding:0;position:relative;overflow:hidden';
    var m = /(\sstyle\s*=\s*)("([^"]*)"|'([^']*)')/i.exec(st);
    if (m) { var alt = m[3] != null ? m[3] : m[4]; st = st.slice(0, m.index) + m[1] + '"' + (alt.replace(/;\s*$/, '') + (alt.trim() ? ';' : '') + zusatz).replace(/"/g, '&quot;') + '"' + st.slice(m.index + m[0].length); }
    else st = st.replace(/\s*\/?>$/, ' style="' + zusatz + '">');
    var nl = a.zeilenende || '\n';
    return Q().fuegeEin(a, p, nl + st + nl + html + nl + '</' + n.tagName + '>', 'nach');
  };

  /* ---------- Schwebefenster: Daten je Seite aus der Datei (Titel = erste Überschrift, Notizen = data-lw-notiz) ---------- */
  T.fensterDaten = function (a, titel) {
    var seiten = R.schauSeiten(a);
    return {
      titel: titel || '', art: 'dokument', ho: true,
      seiten: seiten.map(function (s, i) {
        var h = null; (function geh(k) { kinder(k).forEach(function (c) { if (!c.tagName || h) return; if (/^h[1-3]$/.test(c.tagName)) h = c; else geh(c); }); })(knoten(a, s.q));
        var t = h ? textVon(h) : '';
        return { id: 'ho-' + (i + 1), titel: t, notizen: s.notizen.join('\n\n'), rahmen: t ? [{ typ: 'text', rolle: 'titel', bloecke: [{ html: t.replace(/&/g, '&amp;').replace(/</g, '&lt;') }] }] : [] };
      })
    };
  };
})();

/* =====================================================================================
   Teil 2: Browser
   ===================================================================================== */
(function () {
  'use strict';
  var LW = window.LW;
  if (!LW || !LW.hoBand || !LW.hoBand.vorfuehrung || typeof document === 'undefined') return;
  var B = LW.hoBand, R = B.rein, T = B.vorfuehrung, def = B.def, ui = LW.ui;
  function O() { return LW.hoOriginal; }
  function K() { return LW.hoEinfuegen; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  function V() { return LW.varianten; }

  /* =========================== Bausteine -> HTML =========================== */
  var X = LW.hoBausteinExport = {};
  var PT = 0.75;   // 1 CSS-px = 0,75 pt
  function inPt(v) { return String(v).replace(/(-?\d*\.?\d+(?:e-?\d+)?)px/g, function (m, z) { var x = Math.round(parseFloat(z) * PT * 100) / 100; return (x === 0 ? '0' : x + 'pt'); }); }
  function escT(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;'); }
  function escA(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  /* Leerer Vergleichsrahmen (gleicher Ursprung): Grundwerte je Tag ohne Stilregeln */
  var rein = null, grundCache = {};
  function grund(tag, ns, pseudo) {
    var k = (ns ? 's:' : '') + tag + (pseudo || '');
    if (grundCache[k]) return grundCache[k];
    if (!rein || !rein.contentDocument) {
      rein = document.createElement('iframe'); rein.setAttribute('aria-hidden', 'true'); rein.tabIndex = -1;
      rein.style.cssText = 'position:fixed;left:-30000px;top:0;width:800px;height:600px;visibility:hidden;border:0';
      document.body.appendChild(rein); var d = rein.contentDocument; d.open(); d.write('<!DOCTYPE html><html><head></head><body></body></html>'); d.close();
    }
    var doc = rein.contentDocument, e = ns ? doc.createElementNS('http://www.w3.org/2000/svg', tag) : doc.createElement(tag);
    if (ns) { var s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); if (tag !== 'svg') s.appendChild(e); else e = s; doc.body.appendChild(s.parentNode ? s : s); if (tag === 'svg') doc.body.appendChild(e); }
    else doc.body.appendChild(/^(td|th)$/.test(tag) ? tabelleUm(doc, e) : /^(tr|tbody|thead|tfoot|col|colgroup|caption)$/.test(tag) ? tabelleUm(doc, e) : /^li$/.test(tag) ? umhuelle(doc, 'ul', e) : e);
    var cs = rein.contentWindow.getComputedStyle(e, pseudo || null), o = {};
    for (var i = 0; i < cs.length; i++) o[cs[i]] = cs.getPropertyValue(cs[i]);
    var w = e; while (w.parentNode && w.parentNode !== doc.body) w = w.parentNode; doc.body.removeChild(w);
    grundCache[k] = o; return o;
  }
  function umhuelle(doc, tag, e) { var u = doc.createElement(tag); u.appendChild(e); return u; }
  function tabelleUm(doc, e) {
    var t = doc.createElement('table'), tag = e.tagName.toLowerCase();
    if (tag === 'td' || tag === 'th') { var tb = doc.createElement('tbody'), tr = doc.createElement('tr'); tr.appendChild(e); tb.appendChild(tr); t.appendChild(tb); }
    else if (tag === 'tr') { var tb2 = doc.createElement('tbody'); tb2.appendChild(e); t.appendChild(tb2); }
    else if (tag === 'col') { var cg = doc.createElement('colgroup'); cg.appendChild(e); t.appendChild(cg); }
    else t.appendChild(e);
    return t;
  }
  /* Eigenschaften: geerbte (gegen die Eltern) und eigene (gegen den Grundwert des Tags) */
  var ERBT_KERN = ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'color', 'text-align', 'letter-spacing', 'text-transform', 'text-indent', 'white-space', 'hyphens', 'overflow-wrap'];
  var ERBT_REST = ['word-spacing', 'word-break', 'text-shadow', 'font-variant-caps', 'font-stretch', 'border-collapse', 'border-spacing', 'list-style-type', 'list-style-position', 'caption-side', 'empty-cells', 'visibility', 'text-align-last', 'tab-size'];
  var EIGEN = ['display', 'box-sizing', 'vertical-align', 'float', 'clear', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow-x', 'overflow-y', 'opacity', 'box-shadow', 'transform', 'transform-origin',
    'text-decoration-line', 'text-decoration-style', 'text-decoration-color', 'text-decoration-thickness', 'text-underline-offset',
    'background-color', 'background-image', 'background-position', 'background-size', 'background-repeat', 'background-clip', 'background-origin',
    'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-content', 'align-self', 'flex-grow', 'flex-shrink', 'flex-basis', 'row-gap', 'column-gap', 'order',
    'grid-template-columns', 'grid-template-rows', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end',
    'table-layout', 'min-height', 'min-width', 'max-width', 'max-height', 'object-fit', 'object-position', 'clip-path', 'filter', 'mix-blend-mode', 'outline-style', 'outline-width', 'outline-color', 'outline-offset', 'columns', 'column-count', 'column-gap', 'break-inside', 'page-break-inside', 'text-overflow', 'writing-mode', 'rotate', 'scale', 'translate', 'aspect-ratio'];
  var IMMER = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left'];   // bei Blöcken immer (Stilregeln der Datei dürfen nicht hineinwirken)
  var SEITEN = ['top', 'right', 'bottom', 'left'], ECKEN = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
  var BLOCKTAG = /^(p|h[1-6]|div|table|thead|tbody|tfoot|tr|td|th|ul|ol|li|dl|dt|dd|blockquote|figure|figcaption|section|article|aside|header|footer|caption|pre|hr|img|span|b|strong|i|em|u|s|a|sup|sub|mark|small|label)$/;
  var SVG_STIL = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'visibility', 'display', 'transform'];
  var ATTR_HTML = { a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'title'], td: ['colspan', 'rowspan', 'headers', 'scope'], th: ['colspan', 'rowspan', 'headers', 'scope'], col: ['span'], colgroup: ['span'], ol: ['start', 'reversed', 'type'], li: ['value'],
    input: ['type', 'name', 'value', 'checked', 'placeholder', 'size', 'maxlength', 'min', 'max', 'step'], textarea: ['name', 'rows', 'cols', 'placeholder'], select: ['name', 'multiple', 'size'], option: ['value', 'selected'], label: ['for'], '*': ['title', 'role', 'aria-label', 'aria-hidden', 'lang', 'dir'] };
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };

  function stilVon(e, cs, eltern, opt) {
    var tag = e.tagName.toLowerCase(), g = grund(tag), aus = [], gesetzt = {}, wurzel = !eltern, block = BLOCKTAG.test(tag) && !/^(span|b|strong|i|em|u|s|a|sup|sub|mark|small|label)$/.test(tag);
    function setz(n, v) { if (v == null || v === '' || gesetzt[n]) return; gesetzt[n] = 1; aus.push(n + ':' + inPt(v)); }
    ERBT_KERN.forEach(function (n) { var v = cs.getPropertyValue(n); if (wurzel || block || v !== eltern.getPropertyValue(n)) setz(n, v); });
    ERBT_REST.forEach(function (n) { var v = cs.getPropertyValue(n); if (wurzel ? v !== g[n] : v !== eltern.getPropertyValue(n)) setz(n, v); });
    if (block || wurzel) IMMER.forEach(function (n) { setz(n, cs.getPropertyValue(n)); });
    else IMMER.forEach(function (n) { var v = cs.getPropertyValue(n); if (v !== g[n]) setz(n, v); });
    SEITEN.forEach(function (s) {   // Rahmenlinien je Seite: nur wenn sichtbar; bei Blöcken sonst ausdrücklich «none»
      var st = cs.getPropertyValue('border-' + s + '-style'), w = cs.getPropertyValue('border-' + s + '-width');
      if (st !== 'none' && st !== 'hidden' && parseFloat(w) > 0) setz('border-' + s, w + ' ' + st + ' ' + cs.getPropertyValue('border-' + s + '-color'));
      else if (block || wurzel) setz('border-' + s, 'none');
    });
    ECKEN.forEach(function (c) { var v = cs.getPropertyValue('border-' + c + '-radius'); if (v !== g['border-' + c + '-radius'] || ((block || wurzel) && v !== '0px')) setz('border-' + c + '-radius', v); });
    EIGEN.forEach(function (n) {
      var v = cs.getPropertyValue(n);
      if (/^(top|right|bottom|left)$/.test(n) && cs.getPropertyValue('position') === 'static') return;
      if (/^background-(position|size|repeat|clip|origin)$/.test(n) && cs.getPropertyValue('background-image') === 'none') return;
      if (/^outline-(width|color|offset)$/.test(n) && cs.getPropertyValue('outline-style') === 'none') return;
      if (n === 'text-decoration-color' && cs.getPropertyValue('text-decoration-line') === 'none') return;
      if (n === 'background-color' && (block || wurzel)) { setz(n, v); return; }   // auch «transparent»: Stilregeln der Datei sollen keinen Hintergrund geben
      if (n === 'display' && (block || wurzel)) { setz(n, v); return; }
      if (v !== g[n]) setz(n, v);
    });
    (opt && opt.extra || []).forEach(function (x) { setz(x[0], x[1]); });
    return aus;
  }
  /* Grösse: nur wo sie zum Aussehen gehört (Tabellen, Bilder, SVG, Elemente mit eigener Breite/Höhe im Werkzeug) */
  function groesse(e, cs, el) {
    var tag = e.tagName.toLowerCase(), r = [], st = e.getAttribute('style') || '';
    var pw = el && el.parentElement ? el.parentElement.getBoundingClientRect().width : 0, bw = e.getBoundingClientRect().width, bh = e.getBoundingClientRect().height;
    if (tag === 'table') { r.push(['width', Math.abs(bw - innenBreite(e.parentElement)) < 1.5 ? '100%' : cs.getPropertyValue('width')]); return r; }
    if (tag === 'col') { if (e.style.width) r.push(['width', e.style.width]); return r; }
    if (tag === 'img' || tag === 'canvas' || tag === 'input' || tag === 'textarea' || tag === 'select') { r.push(['width', cs.getPropertyValue('width')], ['height', cs.getPropertyValue('height')]); return r; }
    if (/(^|;)\s*width\s*:/.test(st) || cs.getPropertyValue('display') === 'inline-block' && /(^|;)\s*(min-)?width\s*:/.test(st)) r.push(['width', Math.abs(bw - innenBreite(e.parentElement)) < 1.5 ? '100%' : cs.getPropertyValue('width')]);
    if (/(^|;)\s*height\s*:/.test(st)) r.push(['height', cs.getPropertyValue('height')]);
    else if (/^(inline-block|flex|inline-flex|grid)$/.test(cs.getPropertyValue('display')) && cs.getPropertyValue('position') === 'absolute') r.push(['height', cs.getPropertyValue('height')]);
    void pw; void bh;
    return r;
  }
  function innenBreite(p) {
    if (!p) return 0; var c = getComputedStyle(p);
    return p.getBoundingClientRect().width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth);
  }
  /* ::before / ::after als <span> (Inhalt aufgelöst: Text, attr(); Bild-Inhalte über background) */
  function pseudo(e, art, eltern, notiz) {
    var cs = getComputedStyle(e, art), c = cs.getPropertyValue('content');
    if (!c || c === 'none' || c === 'normal') return '';
    var text = '', rest = c.trim(), ok = true, bild = '';
    while (rest) {
      var m;
      if ((m = /^"((?:[^"\\]|\\.)*)"\s*/.exec(rest))) { text += m[1].replace(/\\([0-9a-fA-F]{1,6})\s?/g, function (x, h) { return String.fromCodePoint(parseInt(h, 16)); }).replace(/\\(.)/g, '$1'); }
      else if ((m = /^attr\(\s*([\w-]+)\s*\)\s*/.exec(rest))) { text += e.getAttribute(m[1]) || ''; }
      else if ((m = /^url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)\s*/.exec(rest))) { bild = m[1] || m[2] || m[3]; }
      else if ((m = /^(open-quote|close-quote|no-open-quote|no-close-quote)\s*/.exec(rest))) { text += /^open/.test(m[1]) ? '«' : /^close/.test(m[1]) ? '»' : ''; }
      else { ok = false; notiz.push('Inhalt von ' + art + ' nicht aufgelöst: ' + rest.slice(0, 60)); break; }
      rest = rest.slice(m[0].length);
    }
    if (!ok && !text && !bild) return '';
    var g = grund('span', false), aus = [], st = cs;
    ERBT_KERN.concat(ERBT_REST).forEach(function (n) { var v = st.getPropertyValue(n); if (v !== eltern.getPropertyValue(n)) aus.push(n + ':' + inPt(v)); });
    var disp = st.getPropertyValue('display'); aus.push('display:' + disp);
    IMMER.forEach(function (n) { var v = st.getPropertyValue(n); if (v !== g[n]) aus.push(n + ':' + inPt(v)); });
    SEITEN.forEach(function (s) { var sty = st.getPropertyValue('border-' + s + '-style'), w = st.getPropertyValue('border-' + s + '-width'); if (sty !== 'none' && parseFloat(w) > 0) aus.push('border-' + s + ':' + inPt(w) + ' ' + sty + ' ' + st.getPropertyValue('border-' + s + '-color')); });
    ECKEN.forEach(function (k) { var v = st.getPropertyValue('border-' + k + '-radius'); if (v !== '0px') aus.push('border-' + k + '-radius:' + inPt(v)); });
    EIGEN.forEach(function (n) {
      if (n === 'display') return; var v = st.getPropertyValue(n);
      if (/^(top|right|bottom|left)$/.test(n) && st.getPropertyValue('position') === 'static') return;
      if (/^background-(position|size|repeat|clip|origin)$/.test(n) && st.getPropertyValue('background-image') === 'none') return;
      if (v !== g[n]) aus.push(n + ':' + inPt(v));
    });
    if (disp !== 'inline' || st.getPropertyValue('position') === 'absolute') { aus.push('width:' + inPt(st.getPropertyValue('width')), 'height:' + inPt(st.getPropertyValue('height'))); }
    if (bild) aus.push('background:url("' + bild.replace(/"/g, '%22') + '") center/contain no-repeat');
    return '<span data-lw-pseudo="' + art.replace(/:/g, '') + '" aria-hidden="true" style="' + escA(aus.join(';')) + '">' + escT(text) + '</span>';
  }
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function svgAus(e, elternCs, notiz, wurzel) {
    var tag = e.tagName, at = [], cs = getComputedStyle(e);
    Array.prototype.forEach.call(e.attributes, function (x) { if (x.name === 'class' || /^data-/.test(x.name) || x.name === 'style' || /^on/i.test(x.name)) return; at.push(x.name + '="' + escA(x.value) + '"'); });
    var st = [];
    if (wurzel) {
      if (!e.hasAttribute('xmlns')) at.push('xmlns="' + SVG_NS + '"');
      st.push('display:block', 'width:100%', 'height:100%', 'overflow:' + cs.getPropertyValue('overflow'));
    } else SVG_STIL.forEach(function (n) {
      var v = cs.getPropertyValue(n), vAttr = e.getAttribute(n);
      if (v && elternCs && v !== elternCs.getPropertyValue(n) && !(vAttr && vAttr === v)) st.push(n + ':' + v);
    });
    if (tag === 'use') notiz.push('SVG <use> gefunden (Verweis bleibt stehen).');
    var innen = '';
    Array.prototype.forEach.call(e.childNodes, function (k) { if (k.nodeType === 3) innen += escT(k.nodeValue); else if (k.nodeType === 1) innen += svgAus(k, cs, notiz, false); });
    return '<' + tag + (at.length ? ' ' + at.join(' ') : '') + (st.length ? ' style="' + escA(st.join(';')) + '"' : '') + '>' + innen + '</' + tag + '>';
  }
  function bildDaten(img) {   // blob:/http(s):-Bild -> data: (Canvas); data: bleibt
    var s = img.getAttribute('src') || ''; if (!s || /^data:/i.test(s)) return s;
    try { var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/png'); } catch (e) { return s; }
  }
  function htmlAus(e, elternCs, notiz, opt) {
    if (e.namespaceURI === SVG_NS) return svgAus(e, elternCs, notiz, true);
    var tag = e.tagName.toLowerCase();
    if (/^(script|style|template|iframe|object|embed)$/.test(tag)) return '';
    var cs = getComputedStyle(e);
    if (cs.getPropertyValue('display') === 'none') return '';
    if (tag === 'img' && !e.getAttribute('src')) { notiz.push('Leerer Bildrahmen: als Fläche ausgegeben.'); tag = 'div'; }
    var stil = stilVon(e, cs, elternCs, { extra: groesse(e, cs, e).concat(opt && opt.extra || []) });
    var at = [];
    (ATTR_HTML[tag] || []).concat(ATTR_HTML['*']).forEach(function (n) {
      if (!e.hasAttribute(n)) return; var v = e.getAttribute(n);
      if (tag === 'img' && n === 'src') v = bildDaten(e);
      if (n === 'href' && /^\s*(javascript|vbscript):/i.test(v)) return;
      at.push(n + '="' + escA(v) + '"');
    });
    if (opt && opt.attr) at = opt.attr.concat(at);
    var s = '<' + tag + (at.length ? ' ' + at.join(' ') : '') + ' style="' + escA(stil.join(';')) + '">';
    if (VOID[tag]) return s;
    var innen = pseudo(e, '::before', cs, notiz);
    Array.prototype.forEach.call(e.childNodes, function (k) {
      if (k.nodeType === 3) innen += escT(k.nodeValue);
      else if (k.nodeType === 1) innen += htmlAus(k, cs, notiz);
    });
    innen += pseudo(e, '::after', cs, notiz);
    if (tag === 'textarea') innen = escT(e.value || '');
    return s + innen + '</' + tag + '>';
  }
  function mm(x) { return (Math.round(x * 100) / 100) + 'mm'; }
  /* Baustein -> { html, ganzeSeite, name, art, masse:{b,h} (mm), notiz[] }. Gerendert unsichtbar in voller Grösse (A4, Massstab 1). */
  X.html = function (artId, sTeil) {
    var Vv = V(); if (!Vv || !Vv.art || !Vv.art(artId)) return Promise.reject(new Error('Baustein «' + artId + '» gibt es nicht.'));
    var defA = Vv.art(artId), d = LW.neuesDokument(defA.name || 'Baustein', 'dokument'), gid = Vv.inDokument(artId, sTeil || {}, d);
    var css = document.createElement('style'); css.setAttribute('data-lw-export', ''); css.textContent = Vv.css(d) + '\n' + LW.vorlagenCss(d, '.lw-np-export .lw-seite') + (d.lernpfad && LW.lernpfad && LW.lernpfad.css ? LW.lernpfad.css(d) : ''); document.head.appendChild(css);   // dieselben Regeln wie der Editor (10-editor setzeVorlagenCss), eingegrenzt
    var huelle = document.createElement('div'); huelle.setAttribute('aria-hidden', 'true'); huelle.className = 'lw-np-export';
    huelle.style.cssText = 'position:fixed;left:-30000px;top:0;width:220mm;height:310mm;overflow:hidden;pointer-events:none;contain:layout';
    document.body.appendChild(huelle);
    var seiten = d.seiten.map(function (s) { var el = LW.editor.rendereSeite(s, { doc: d, bearbeitbar: false }); el.style.position = 'relative'; el.style.left = '0'; el.style.top = '0'; huelle.appendChild(el); return { s: s, el: el }; });
    function weg() { if (huelle.parentNode) huelle.parentNode.removeChild(huelle); if (css.parentNode) css.parentNode.removeChild(css); }
    /* Hinweise des Editors (Platzhalter, leer) gehören nicht in die Datei */
    seiten.forEach(function (x) { Array.prototype.forEach.call(x.el.querySelectorAll('[data-leer],[data-platzhalter]'), function (n) { n.removeAttribute('data-leer'); n.removeAttribute('data-platzhalter'); }); });
    var bilder = [].slice.call(huelle.querySelectorAll('img')).map(function (i) { return i.decode ? i.decode().then(null, function () {}) : null; });
    return Promise.all([document.fonts ? document.fonts.ready : null].concat(bilder)).then(function () {
      return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
    }).then(function () {
      var notiz = [], teile = [], rahmen = [], fmt = d.format || {}, sb = 210, sh = 297;
      seiten.forEach(function (x) {
        var sEl = x.el; sb = sEl.getBoundingClientRect().width / (96 / 25.4); sh = sEl.getBoundingClientRect().height / (96 / 25.4);
        (x.s.rahmen || []).forEach(function (r) {
          var rEl = sEl.querySelector('[data-rahmen="' + r.id + '"]'); if (!rEl) return;
          var bloecke = [].slice.call(rEl.querySelectorAll('[data-block]')).filter(function (bEl) { var b = LW.block ? LW.block(bEl.getAttribute('data-block')) : null; return blockVon(r, bEl.getAttribute('data-block'), gid); });
          if (r.bs && r.bs.g === gid) rahmen.push({ r: r, el: rEl, alle: true });
          else if (bloecke.length) { teile.push({ r: r, el: rEl, els: bloecke }); }
        });
      });
      void fmt;
      var objekte = rahmen.length ? rahmen.reduce(function (m, x) { return { x0: Math.min(m.x0, x.r.x), y0: Math.min(m.y0, x.r.y), x1: Math.max(m.x1, x.r.x + x.r.b), y1: Math.max(m.y1, x.r.y + x.r.h) }; }, { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }) : null;
      var gruppe = defA.gruppe || '', ganz = /^(Titelseiten|Trennseiten)$/.test(gruppe) || !!(objekte && (objekte.x1 - objekte.x0) >= sb * 0.9 && (objekte.y1 - objekte.y0) >= sh * 0.6);
      var wurzelCs = getComputedStyle(teile[0] ? teile[0].el : (rahmen[0] ? rahmen[0].el.parentElement : seiten[0].el));
      var wurzelStil = stilVon(document.createElement('div') && (teile[0] ? teile[0].el : seiten[0].el), wurzelCs, null, {});
      wurzelStil = wurzelStil.filter(function (s) { return /^(font-|line-height|color|text-|letter-spacing|white-space|hyphens|overflow-wrap|word-)/.test(s); });
      function rahmenHtml(x, ursprung, nurBloecke) {
        var cs = getComputedStyle(x.el), r = x.r;
        var lage = [['position', 'absolute'], ['left', mm(r.x - ursprung.x)], ['top', mm(r.y - ursprung.y)], ['width', mm(r.b)], ['height', mm(r.h)], ['margin', '0']];
        var at = ['data-lw-objekt="' + escA(r.typ || 'text') + '"'];
        if (!nurBloecke) return htmlAus(x.el, wurzelCs, notiz, { extra: lage, attr: at });
        var innen = nurBloecke.map(function (bEl) { return htmlAus(bEl, cs, notiz); }).join('');
        var st = stilVon(x.el, cs, wurzelCs, { extra: lage });
        return '<div ' + at.join(' ') + ' style="' + escA(st.join(';')) + '">' + innen + '</div>';
      }
      var html = '', masse = null, kopf = 'data-lw-baustein="' + escA(artId) + '"';
      if (ganz) {
        var alle = [];
        seiten[0].s.rahmen.forEach(function (r) { rahmen.concat(teile).forEach(function (x) { if (x.r === r) alle.push(x); }); });
        html = '<div ' + kopf + ' style="' + escA(wurzelStil.concat(['position:relative', 'width:' + mm(sb), 'height:' + mm(sh), 'margin:0', 'padding:0', 'overflow:hidden', 'box-sizing:border-box']).join(';')) + '">' +
          alle.map(function (x) { return rahmenHtml(x, { x: 0, y: 0 }, x.els || null); }).join('') + '</div>';
        masse = { b: sb, h: sh };
      } else {
        var fluss = teile.map(function (x) { var cs = getComputedStyle(x.el); return x.els.map(function (bEl) { return htmlAus(bEl, cs, notiz); }).join(''); }).join('');
        var obj = '';
        if (rahmen.length) {
          var u = { x: objekte.x0, y: objekte.y0 };
          obj = '<div data-lw-objekte="" style="position:relative;display:block;width:' + mm(objekte.x1 - objekte.x0) + ';height:' + mm(objekte.y1 - objekte.y0) + ';margin:0;padding:0;border:none;background-color:transparent">' +
            rahmen.map(function (x) { return rahmenHtml(x, u, null); }).join('') + '</div>';
          masse = { b: objekte.x1 - objekte.x0, h: objekte.y1 - objekte.y0 };
        }
        html = '<div ' + kopf + ' style="' + escA(wurzelStil.concat(['display:block', 'margin:0', 'padding:0', 'border:none', 'background-color:transparent']).join(';')) + '">' + fluss + obj + '</div>';
      }
      weg();
      return { html: html, ganzeSeite: ganz, name: defA.name, art: artId, gruppe: gruppe, masse: masse, blockzahl: teile.reduce(function (n, x) { return n + x.els.length; }, 0), objekte: rahmen.length, notiz: notiz };
    }, function (e) { weg(); throw e; });
  };
  function blockVon(r, id, gid) {
    var b = null; (function such(l) { (l || []).forEach(function (x) { if (b) return; if (x.id === id) b = x; else if (x.zeilen) x.zeilen.forEach(function (z) { z.forEach(function (c) { if (c && LW.rahmenBloecke(c).length) such(LW.rahmenBloecke(c)); }); }); }); })(LW.rahmenBloecke(r));
    return !!(b && b.bs && b.bs.g === gid);
  }

  /* Einsetzen ins Original: Fluss-Bausteine nach dem gewählten Element bzw. dem Block der Schreibmarke; ganzseitige als neue Seite nach der aktuellen */
  function seiteFuer() {
    var a = O().analyse(), w = O().wahl();
    var p = w && w.q ? R.seiteVon(a, w.q) : 0;
    if (p) return Promise.resolve(p);
    return O().holeAuswahl().then(function (m) { var a2 = O().analyse(), s = R.seiten(a2); return (m && m.q && R.seiteVon(a2, m.q)) || s[s.length - 1] || 0; });
  }
  X.einsetzen = function (artId, sTeil) {
    return X.html(artId, sTeil).then(function (r) {
      var titel = '«' + r.name + '» einfügen';
      var p = K() && K().pruefeHtml ? K().pruefeHtml(r.html) : { ok: true };
      if (p && p.ok === false && !p.nurAktiv) { toast('Der Baustein liess sich nicht als HTML einfügen: ' + (p.fehler || []).join(' ')); return false; }
      return (p && p.nurAktiv ? K().freigabe(p) : Promise.resolve(true)).then(function (ja) { if (!ja) return false; return weiter(); });   // Nr. 56 (Weg A)
      function weiter() {
      X.letzter = { art: artId, bytes: r.html.length, ganzeSeite: r.ganzeSeite, blockzahl: r.blockzahl, objekte: r.objekte, notiz: r.notiz };
      if (!r.ganzeSeite) return B.einsetzen(titel, r.html, 'nach');
      return seiteFuer().then(function (sp) {
        if (!sp) { toast('Die Datei hat keine Seiten (section/div mit Klasse «page»). Ganzseitige Bausteine brauchen eine Seite.'); return false; }
        return B.schreibe(titel, T.seiteMit(O().analyse(), sp, r.html), { umbruch: true });
      });
      }
    });
  };
  function galerie(arg) {
    var Vv = V(); if (!Vv || !Vv.zeigen) { toast('Die Bausteine (17g) fehlen in dieser Fassung.'); return false; }
    return Vv.zeigen(typeof arg === 'string' ? arg : null, function (artId, s) { X.einsetzen(artId, s); },
      'Klick auf ein Muster fügt es als HTML in voller Grösse nach dem gewählten Element ein (Titel- und Trennseiten als neue Seite). Danach ist es Teil der Datei und wie alles andere bearbeitbar.');
  }
  function bausteinGrund() { var Vv = V(); if (!Vv || !Vv.inDokument || !LW.editor || !LW.editor.rendereSeite) return 'Die Bausteine (17g) fehlen in dieser Fassung.'; return true; }
  def('varianten.zeigen', bausteinGrund, galerie);
  def('bereich:bausteine-galerie', bausteinGrund, galerie);
  def('varianten.einfuegen', bausteinGrund, function (arg) { if (!arg || !arg.art) return galerie(); return X.einsetzen(arg.art, arg.s); });

  /* =========================== Sprachaufnahme je Seite =========================== */
  var TON_TYPEN = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];   // audio/mp4 zuerst: Chrome gibt dort die Dauer an (webm: duration Infinity, gemessen)
  function tonTyp() { if (!window.MediaRecorder) return null; for (var i = 0; i < TON_TYPEN.length; i++) if (MediaRecorder.isTypeSupported(TON_TYPEN[i])) return TON_TYPEN[i]; return ''; }
  var AUF = null;   // laufende Aufnahme { strom, typ, i, rec, t0, stuecke{i:{blob,dauer}}, timer, anzeige }
  var spiel = { an: true, audio: null, i: -1, src: null, liste: null };
  T.spiel = spiel;
  function seitenGrund() { var a = O().analyse(); return R.seiten(a).length ? true : 'Die Datei hat keine Seiten (section/div mit Klasse «page»).'; }
  function tonGrund() {
    var g = seitenGrund(); if (g !== true) return g;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return 'Dieser Browser kann keinen Ton aufnehmen (MediaRecorder fehlt).';
    return true;
  }
  function anzeige(text) {
    var box = document.querySelector('[data-lw-ho-schau]'); if (!box) return;
    var z = box.querySelector('[data-lw-aufnahme-anzeige]');
    if (!z) { z = document.createElement('div'); z.setAttribute('data-lw-aufnahme-anzeige', ''); z.setAttribute('role', 'status'); z.style.cssText = 'position:absolute;top:10px;left:16px;z-index:5;background:rgba(160,0,0,.85);color:#fff;border-radius:6px;padding:3px 10px;font:600 13px/1.4 system-ui,sans-serif;pointer-events:none'; box.appendChild(z); }
    z.textContent = text;
  }
  function stueckStart(i) {
    var rec = new MediaRecorder(AUF.strom, AUF.typ ? { mimeType: AUF.typ } : undefined), teile = [], t0 = Date.now(), auf = AUF;
    rec.ondataavailable = function (e) { if (e.data && e.data.size) teile.push(e.data); };
    rec.onstop = function () {
      var dauer = (Date.now() - t0) / 1000;
      if (dauer >= 1 && teile.length) auf.stuecke[i] = { blob: new Blob(teile, { type: rec.mimeType || auf.typ }), dauer: dauer };   // neuere Aufnahme derselben Seite ersetzt die ältere; unter 1 s zählt nicht
      auf.offen--; if (auf.offen === 0 && auf.fertig) auf.fertig();
    };
    AUF.offen++; rec.start(); AUF.rec = rec; AUF.i = i; AUF.typGeliefert = rec.mimeType;
    anzeige('● Aufnahme · Seite ' + (i + 1));
  }
  function aufnahmeTick() {
    if (!AUF) return;
    var L = B.schauLaeuft();
    if (!L) { aufnahmeEnde(); return; }
    if (L.i !== AUF.i) { if (AUF.rec && AUF.rec.state !== 'inactive') AUF.rec.stop(); stueckStart(L.i); }
  }
  function aufnahmeEnde() {
    var auf = AUF; if (!auf) return; AUF = null; clearInterval(auf.timer);
    var fertig = new Promise(function (r) { auf.fertig = r; });
    if (auf.rec && auf.rec.state !== 'inactive') auf.rec.stop(); else if (auf.offen === 0) auf.fertig();
    fertig.then(function () { auf.strom.getTracks().forEach(function (t) { t.stop(); }); T.letzteAufnahme = auf; behalten(auf); });
  }
  function alsUri(blob) { return new Promise(function (r, f) { var fr = new FileReader(); fr.onload = function () { r(fr.result); }; fr.onerror = function () { f(fr.error); }; fr.readAsDataURL(blob); }); }
  function kb(n) { return n > 1048576 ? (Math.round(n / 104857.6) / 10) + ' MB' : Math.round(n / 1024) + ' KB'; }
  function behalten(auf) {
    var ix = Object.keys(auf.stuecke).map(Number).sort(function (x, y) { return x - y; });
    if (!ix.length) { toast('Keine Aufnahme behalten (jede Seite unter 1 Sekunde).'); return; }
    var roh = ix.reduce(function (n, i) { return n + auf.stuecke[i].blob.size; }, 0);
    var zeilen = ix.map(function (i) { return ui.el('li', { text: 'Seite ' + (i + 1) + ': ' + (Math.round(auf.stuecke[i].dauer * 10) / 10) + ' s, ' + kb(auf.stuecke[i].blob.size) }); });
    T.dialog = ui.dialog({ titel: 'Aufnahme in die HTML einbetten?', breite: 520,
      inhalt: [ui.el('p', { text: 'Format: ' + (auf.typGeliefert || auf.typ || '?') + '. Eingebettet als <audio> mit data:-URI am Ende jeder Seite; die Datei wächst um etwa ' + kb(Math.ceil(roh / 3) * 4) + ' (base64). Eine vorhandene Aufnahme derselben Seite wird ersetzt.' }), ui.el('ul', {}, zeilen)],
      knoepfe: [{ text: 'Verwerfen', art: 'ghost' }, { text: 'In die HTML einbetten', art: 'haupt', id: 'einbetten', aktion: function () { return einbetten(auf.stuecke); } }] });
  }
  function einbetten(stuecke) {
    var ix = Object.keys(stuecke);
    return Promise.all(ix.map(function (i) { return alsUri(stuecke[i].blob).then(function (u) { return { i: +i, uri: u, dauer: stuecke[i].dauer }; }); })).then(function (l) {
      var st = {}; l.forEach(function (x) { st[x.i] = { uri: x.uri, dauer: x.dauer }; });
      return B.schreibe(l.length === 1 ? 'Sprachaufnahme einbetten' : 'Sprachaufnahmen einbetten (' + l.length + ' Seiten)', T.tonSetzen(O().analyse(), st, null));
    });
  }
  T.einbetten = einbetten;
  T.aufnahmeStart = function (ab) {
    if (AUF) return Promise.resolve(false);
    var typ = tonTyp();
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (strom) {
      var bef = B.BEF[ab === 'aktuell' ? 'schau.start-aktuell' : 'schau.start'];
      if (!bef || !bef.tun()) { strom.getTracks().forEach(function (t) { t.stop(); }); return false; }
      spiel.stopp();
      AUF = { strom: strom, typ: typ, i: -1, rec: null, stuecke: {}, offen: 0 };
      aufnahmeTick(); AUF.timer = setInterval(aufnahmeTick, 120);
      return true;
    }, function (e) { toast('Kein Mikrofon: ' + (e && e.message || e) + '. Erlaube dem Browser das Mikrofon.', 'fehler'); return false; });
  };
  T.aufnahmeLaeuft = function () { return AUF ? { i: AUF.i, typ: AUF.typ, stuecke: Object.keys(AUF.stuecke).length } : null; };
  T.aufnahmeEnde = aufnahmeEnde;
  def('aufnahme.zeigen', tonGrund, function () {
    var a = O().analyse(), liste = T.tonListe(a), da = liste.filter(Boolean);
    var info = da.length ? da.map(function (x) { return ui.el('li', { text: 'Seite ' + x.nr + ': ' + x.dauer + ' s, ' + kb(x.bytes) + ' (' + x.typ + ')' }); }) : [ui.el('li', { text: 'Noch keine Aufnahme in der Datei.' })];
    var spielen = ui.el('input', { type: 'checkbox', id: 'lw-ton-spielen' }); spielen.checked = spiel.an;
    spielen.addEventListener('change', function () { spiel.an = spielen.checked; });
    var knoepfe = [{ text: 'Schliessen', art: 'ghost' }];
    if (da.length) knoepfe.push({ text: 'Alle Aufnahmen entfernen', art: 'ghost', id: 'entfernen', aktion: function () { return B.schreibe('Sprachaufnahmen entfernen', T.tonSetzen(O().analyse(), null, 'alle')); } });
    knoepfe.push({ text: 'Ab dieser Seite aufnehmen', art: 'ghost', id: 'ab-hier', aktion: function () { T.aufnahmeStart('aktuell'); } });
    knoepfe.push({ text: 'Aufnahme starten', art: 'haupt', id: 'start', aktion: function () { T.aufnahmeStart('anfang'); } });
    T.dialog = ui.dialog({ titel: 'Sprachaufnahme je Seite', breite: 560,
      inhalt: [ui.el('p', { text: 'Die Vorführung startet. Was du sprichst, gilt für die Seite, die gerade zu sehen ist; beim Blättern beginnt die nächste Aufnahme. Esc beendet. Danach entscheidest du, ob die Aufnahmen in die HTML kommen.' }),
        ui.el('ul', {}, info), ui.el('label', { for: 'lw-ton-spielen' }, [spielen, ui.el('span', { text: ' Aufnahmen beim Vorführen abspielen' })])],
      knoepfe: knoepfe });
    return true;
  });
  /* Abspielen während der Vorführung: Seitenwechsel -> Aufnahme dieser Seite (aus der Datei) */
  spiel.stopp = function () { if (spiel.audio) { try { spiel.audio.pause(); } catch (e) { /* egal */ } } spiel.audio = null; spiel.i = -1; };
  setInterval(function () {
    if (!B.an || !B.an() || AUF) { if (spiel.audio && !B.schauLaeuft()) spiel.stopp(); return; }
    var L = B.schauLaeuft();
    if (!L || L.modus === 'alle') { if (spiel.audio || spiel.i >= 0) spiel.stopp(); return; }
    if (L.i === spiel.i) return;
    spiel.stopp(); spiel.i = L.i;
    if (!spiel.an) return;
    var src = O().quelle(); if (src !== spiel.src) { spiel.src = src; spiel.liste = T.tonListe(O().analyse()); }
    var t = spiel.liste && spiel.liste[L.i]; if (!t || !t.src) return;
    spiel.audio = new Audio(t.src); spiel.gespielt = (spiel.gespielt || 0) + 1;
    var p = spiel.audio.play(); if (p && p.catch) p.catch(function (e) { spiel.fehler = String(e && e.message || e); });
  }, 200);

  /* =========================== Video der Vorführung =========================== */
  var VID_TYPEN = ['video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  function vidTyp() { if (!window.MediaRecorder) return null; for (var i = 0; i < VID_TYPEN.length; i++) if (MediaRecorder.isTypeSupported(VID_TYPEN[i])) return VID_TYPEN[i]; return ''; }
  var VID = null;
  function vidGrund() {
    var g = seitenGrund(); if (g !== true) return g;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder) return 'Dieser Browser kann den Bildschirm nicht aufnehmen (getDisplayMedia fehlt).';
    return true;
  }
  function zwei(n) { return ('0' + n).slice(-2); }
  T.videoName = function (titel, jetzt, endung) { var j = jetzt || new Date(); return (titel || 'Vorführung') + ' – Vorführung ' + j.getFullYear() + '-' + zwei(j.getMonth() + 1) + '-' + zwei(j.getDate()) + ' ' + zwei(j.getHours()) + '-' + zwei(j.getMinutes()) + '.' + (endung || 'mp4'); };
  T.videoStart = function (mitTon, ab) {
    if (VID) return Promise.resolve(false);
    var typ = vidTyp();
    return navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude' }).then(function (bild) {
      var ton = mitTon ? navigator.mediaDevices.getUserMedia({ audio: true }).then(null, function () { toast('Kein Mikrofon: das Video wird ohne Ton aufgenommen.'); return null; }) : Promise.resolve(null);
      return ton.then(function (mik) {
        var spuren = bild.getVideoTracks().concat(mik ? mik.getAudioTracks() : []), strom = new MediaStream(spuren);
        var rec = new MediaRecorder(strom, typ ? { mimeType: typ } : undefined), teile = [];
        rec.ondataavailable = function (e) { if (e.data && e.data.size) teile.push(e.data); };
        VID = { rec: rec, bild: bild, mik: mik, t0: Date.now(), typ: typ, label: (bild.getVideoTracks()[0] || {}).label || '' };
        var v = VID;
        rec.onstop = function () {
          clearInterval(v.timer); bild.getTracks().forEach(function (t) { t.stop(); }); if (mik) mik.getTracks().forEach(function (t) { t.stop(); });
          var mime = rec.mimeType || typ || 'video/webm', blob = new Blob(teile, { type: mime }), name = T.videoName((O().offen() && O().offen().titel) || 'Vorführung', new Date(), /mp4/.test(mime) ? 'mp4' : 'webm');
          T.letztesVideo = { bytes: blob.size, typ: mime, dauer: (Date.now() - v.t0) / 1000, name: name, label: v.label };
          VID = null;
          if (!blob.size) { toast('Das Video ist leer geblieben.', 'fehler'); return; }
          LW.herunterladen(name, blob);
        };
        bild.getVideoTracks()[0].addEventListener('ended', function () { if (rec.state !== 'inactive') rec.stop(); if (B.schauLaeuft()) B.schauEnde(true); });
        var bef = B.BEF[ab === 'aktuell' ? 'schau.start-aktuell' : 'schau.start'];
        rec.start(1000);
        if (!bef || !bef.tun()) { rec.stop(); return false; }
        anzeige('● Video');
        v.timer = setInterval(function () { if (!B.schauLaeuft() && rec.state !== 'inactive') rec.stop(); }, 200);
        return true;
      });
    }, function (e) { toast('Die Bildschirmaufnahme wurde nicht erlaubt: ' + (e && e.message || e), 'fehler'); return false; });
  };
  T.videoLaeuft = function () { return VID ? { typ: VID.typ, label: VID.label, sekunden: (Date.now() - VID.t0) / 1000 } : null; };
  def('aufnahme.video', vidGrund, function () {
    var ton = ui.el('input', { type: 'checkbox', id: 'lw-video-ton' }); ton.checked = true;
    T.dialog = ui.dialog({ titel: 'Video der Vorführung', breite: 540,
      inhalt: [ui.el('p', { text: 'Die Vorführung startet und wird als Video aufgenommen. Der Browser fragt, was aufgenommen werden soll: diesen Tab wählen. Mit Esc (Ende der Vorführung) endet die Aufnahme; das Video wird heruntergeladen. Die HTML bleibt unverändert.' }),
        ui.el('label', { for: 'lw-video-ton' }, [ton, ui.el('span', { text: ' Mikrofon mit aufnehmen' })])],
      knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Aufnahme starten', art: 'haupt', id: 'start', aktion: function () { T.videoStart(ton.checked, 'anfang'); } }] });
    return true;
  });

  /* =========================== Schwebefenster ===========================
     App: 78-schwebe (Fensteroptionen der Mac-App). Browser: Document Picture-in-Picture (documentPictureInPicture.requestWindow, Chrome/Edge ab 116):
     ein kleines Fenster, das über allen anderen bleibt, mit Uhr, Stoppuhr, Seitenwahl und den Notizen (data-lw-notiz) der gewählten Seite. */
  var PIP = null;
  function pipMoeglich() { return !!(window.documentPictureInPicture && window.documentPictureInPicture.requestWindow); }
  function appFenster() { return !!(LW.app && LW.app.roh && LW.app.roh()) && !!(LW.schwebe && LW.schwebe.wechsle); }
  function fensterGrund() {
    if (PIP) return true;
    if (appFenster()) {
      var F = LW.schwebe;
      if (F.modus && F.modus() === 'fenster') return true;
      if (F.modus && F.modus() !== 'normal') return 'Gehe zuerst zurück zum normalen Fenster.';
    } else if (!pipMoeglich()) return 'Dieser Browser hat keine schwebenden Fenster (Document Picture-in-Picture, Chrome oder Edge ab Version 116). Dort gehen sie auch in der Mac-App. Sonst: «Referentenansicht» (Notizen, Uhr) in der Vorführung.';
    if (B.schauLaeuft()) return 'Beende zuerst die Vorführung.';
    return seitenGrund();
  }
  T.pip = function () { return PIP ? { index: PIP.i, seiten: PIP.daten.seiten.length, titel: PIP.daten.titel, stoppuhr: PIP.ms(), offen: !PIP.w.closed } : null; };
  function pipSchliessen() { if (PIP && PIP.w && !PIP.w.closed) PIP.w.close(); }
  T.pipSchliessen = pipSchliessen;
  function pipOeffnen() {
    return window.documentPictureInPicture.requestWindow({ width: 380, height: 560 }).then(function (w) {
      var d = w.document, a = O().analyse(), of = O().offen(), daten = T.fensterDaten(a, of && of.titel);
      var wa = O().wahl(), p = wa && wa.q ? R.seiteVon(a, wa.q) : 0, ix = Math.max(0, R.seiten(a).indexOf(p));
      var st = { w: w, daten: daten, i: ix, basis: 0, seit: null, quelle: O().quelle(), letzteWahl: p, timer: null };
      st.ms = function () { return st.basis + (st.seit ? Date.now() - st.seit : 0); };
      PIP = st;
      var css = d.createElement('style');
      css.textContent = 'html,body{margin:0;height:100%}body{font:14px/1.4 "Century Gothic",system-ui,sans-serif;background:#fff;color:#1b1b1b;display:flex;flex-direction:column;padding:12px;box-sizing:border-box;gap:10px}' +
        'header{display:flex;justify-content:space-between;align-items:baseline;gap:8px}h1{font-size:14px;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '.uhr{font-variant-numeric:tabular-nums;font-weight:700}.reihe{display:flex;align-items:center;gap:8px}.zeit{font-size:22px;font-variant-numeric:tabular-nums;font-weight:700;flex:1}' +
        'button{font:inherit;padding:4px 10px;border:1px solid #888;border-radius:6px;background:#f4f4f4;cursor:pointer}button:hover{background:#e6e6e6}' +
        '.stelle{flex:1;text-align:center}h2{font-size:15px;margin:0}.notizen{flex:1;overflow:auto;border-top:1px solid #ccc;padding-top:8px}.notizen p{margin:0 0 8px}.leise{color:#666}';
      d.head.appendChild(css); d.title = 'Notizen und Uhr';
      function e(tag, attrs, text) { var n = d.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); if (text != null) n.textContent = text; return n; }
      var uhr = e('span', { class: 'uhr', 'aria-label': 'Uhrzeit' }), kopf = e('header'), h1 = e('h1', {}, of && of.titel ? of.titel : 'Dokument');
      kopf.appendChild(h1); kopf.appendChild(uhr);
      var zeit = e('span', { class: 'zeit', role: 'timer', 'aria-label': 'Stoppuhr' }), bsp = e('button', { type: 'button', 'data-fm': 'stoppuhr' }, 'Start'), bnull = e('button', { type: 'button', 'data-fm': 'zuruecksetzen' }, 'Zurücksetzen');
      var r1 = e('div', { class: 'reihe' }); r1.appendChild(zeit); r1.appendChild(bsp); r1.appendChild(bnull);
      var bz = e('button', { type: 'button', 'data-fm': 'zurueck', 'aria-label': 'Vorherige Seite' }, '‹'), bv = e('button', { type: 'button', 'data-fm': 'vor', 'aria-label': 'Nächste Seite' }, '›'), stelle = e('span', { class: 'stelle', 'aria-live': 'polite' });
      var r2 = e('div', { class: 'reihe' }); r2.appendChild(bz); r2.appendChild(stelle); r2.appendChild(bv);
      var titel = e('h2'), notizen = e('div', { class: 'notizen', 'aria-label': 'Notizen' }), zu = e('button', { type: 'button', 'data-fm': 'normal' }, 'Fenster schliessen');
      [kopf, r1, r2, titel, notizen, zu].forEach(function (n) { d.body.appendChild(n); });
      function zwei2(n) { return ('0' + n).slice(-2); }
      function zeigeNotizen() {
        var l = st.daten.seiten, s = l[st.i]; notizen.textContent = '';
        if (!s) { stelle.textContent = ''; titel.textContent = ''; notizen.appendChild(e('p', { class: 'leise' }, 'Die Datei hat keine Seiten.')); return; }
        stelle.textContent = 'Seite ' + (st.i + 1) + ' von ' + l.length;
        var t = s.titel || '';
        titel.textContent = t || 'Seite ' + (st.i + 1);
        var tx = (s.notizen || '').trim();
        if (!tx) notizen.appendChild(e('p', { class: 'leise' }, 'Keine Notizen zu dieser Seite.'));
        else tx.split(/\n+/).forEach(function (x) { if (x.trim()) notizen.appendChild(e('p', {}, x)); });
        bz.disabled = st.i === 0; bv.disabled = st.i >= l.length - 1;
      }
      function tick() {
        var j = new Date(); uhr.textContent = zwei2(j.getHours()) + ':' + zwei2(j.getMinutes());
        var s = Math.floor(st.ms() / 1000); zeit.textContent = Math.floor(s / 3600) + ':' + zwei2(Math.floor(s / 60) % 60) + ':' + zwei2(s % 60);
        bsp.textContent = st.seit ? 'Pause' : 'Start';
      }
      function blaettere(dl) { var n = Math.max(0, Math.min(st.daten.seiten.length - 1, st.i + dl)); if (n !== st.i) { st.i = n; zeigeNotizen(); } }
      bz.addEventListener('click', function () { blaettere(-1); }); bv.addEventListener('click', function () { blaettere(1); });
      bsp.addEventListener('click', function () { if (st.seit) { st.basis += Date.now() - st.seit; st.seit = null; } else st.seit = Date.now(); tick(); });
      bnull.addEventListener('click', function () { st.basis = 0; st.seit = null; tick(); });
      zu.addEventListener('click', function () { w.close(); });
      d.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); blaettere(1); } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); blaettere(-1); } });
      /* Die Notizen folgen der Wahl im Werkzeug und den Änderungen an der Datei */
      st.timer = setInterval(function () {
        tick();
        try {
          var q = O().quelle(), an = O().analyse(); if (!an) return;
          if (q !== st.quelle) { st.quelle = q; var nd = T.fensterDaten(an, O().offen() && O().offen().titel); st.daten = nd; if (st.i >= nd.seiten.length) st.i = Math.max(0, nd.seiten.length - 1); zeigeNotizen(); }
          var wh = O().wahl(), pp = wh && wh.q ? R.seiteVon(an, wh.q) : 0;
          if (pp && pp !== st.letzteWahl) { st.letzteWahl = pp; var k = R.seiten(an).indexOf(pp); if (k >= 0 && k !== st.i) { st.i = k; zeigeNotizen(); } }
        } catch (x) { /* Datei gerade zu */ }
      }, 400);
      w.addEventListener('pagehide', function () { clearInterval(st.timer); if (PIP === st) PIP = null; });
      zeigeNotizen(); tick(); T.letztesFenster = daten;
      return true;
    }, function (e) { toast('Das schwebende Fenster liess sich nicht öffnen: ' + (e && e.message || e), 'fehler'); return false; });
  }
  def('schwebe.fenster', fensterGrund, function () {
    if (PIP) { pipSchliessen(); return true; }
    if (!appFenster()) return pipOeffnen();
    var F = LW.schwebe;
    if (F.modus && F.modus() === 'fenster') return F.zurueck();
    var a = O().analyse(), d = O().offen(), daten = T.fensterDaten(a, d && d.titel);
    var w = O().wahl(), p = w && w.q ? R.seiteVon(a, w.q) : 0, ix = Math.max(0, R.seiten(a).indexOf(p));
    T.letztesFenster = daten;
    return O().sichern().then(function (ok) {
      if (ok === false) { toast('Das Original ist noch nicht gespeichert. Das Fenster wird erst umgebaut, wenn alles gespeichert ist.'); return false; }
      return F.wechsle('fenster', { ho: daten, docId: d && d.id, seitenId: daten.seiten[ix] ? daten.seiten[ix].id : null });
    });
  });
})();
