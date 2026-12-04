/* == 35p-e-felder-lp.js (nacht-par-e, Agent E): Auswahlfelder, Felder-Liste, Lernpfad (Seiten, Zonen), Symbole, Schaubilder, Kopf/Fuss schliessen, Seiten sortieren ==
   Teil 1 (R.pe, ohne DOM, für test-ho-p-e.js): reine Umformungen der Quelle; jede gibt die neue Quelle (String) oder { fehler, text } zurück.
   Teil 2 (nur im Browser): Befehle über LW.hoBand.def(id, aktiv, tun, mehr). Jeder Befehl schreibt genau einen Rückgängig-Schritt (O().aendere).
   Befehle mit eigenem Dialog nehmen auch ein Argument (für Tastatur, Skript und Prüflauf):
     seiten.sortieren { folge: [Seitennummern 1-basiert in neuer Reihenfolge] }
     lp.zonen { zonen: [{ alt: Index|null, text, href, stationen: [{ alt, name, href }] }] }
     felder.zeigen { beschriftungen: { q: Text } }
     symbol.aendern 'name'   symbol.farbenNachfuehren { farbe: '--name'|null, bereich: 'datei'|'seite'|'wahl' }
     schaubild.farbenNachfuehren { akzent, flaeche, text }   schaubild.dossier { art, pal, n, form, fuell } */
(function () {
  'use strict';
  var LW = window.LW;
  if (!LW || !LW.hoBand || !LW.hoBand.rein) return;
  var B = LW.hoBand, R = B.rein, E = R.pe = {};
  function Q() { return LW.hoQuelle; }

  /* =================== Teil 1: reine Logik =================== */
  function kinder(n) { return (n && ((n.content && n.content.childNodes) || n.childNodes)) || []; }
  function ort(n) { return n && n.sourceCodeLocation; }
  function knoten(a, q) { return q >= 1 && q <= a.el.length ? a.el[q - 1] : null; }
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  function hatKlasse(n, k) { return (' ' + (attr(n, 'class') || '') + ' ').replace(/[\t\n\f\r]/g, ' ').indexOf(' ' + k + ' ') >= 0; }
  function kinderEl(n) { return kinder(n).filter(function (k) { return k.tagName && k.lwQ; }); }
  function finde(n, fn) { var g = null; (function lauf(x) { kinder(x).forEach(function (k) { if (g || !k.tagName) return; if (fn(k)) g = k; else lauf(k); }); })(n); return g; }
  function findeAlle(n, fn) { var l = []; (function lauf(x) { kinder(x).forEach(function (k) { if (!k.tagName) return; if (fn(k)) l.push(k); lauf(k); }); })(n); return l; }
  function text(n) { var t = ''; (function lauf(x) { kinder(x).forEach(function (k) { if (k.nodeName === '#text') t += k.value; else if (k.tagName) lauf(k); }); })(n); return t; }
  function fehl(f, t) { return { fehler: f, text: t }; }
  function escT(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function escA(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  function mitSrc(a, src) { return { src: src, doc: a.doc, el: a.el, zeilenende: a.zeilenende }; }
  function aussen(a, n) { var L = ort(n); return [L.startOffset, L.endOffset]; }
  function innen(n) { var L = ort(n); return L.endTag ? [L.startTag.endOffset, L.endTag.startOffset] : null; }
  /* Änderungen [s, e, text] an der Quelle a.src (nicht überlappend), von hinten nach vorn */
  function wende(src, ed) {
    ed = ed.slice().sort(function (x, y) { return y[0] - x[0]; });
    for (var i = 1; i < ed.length; i++) if (ed[i][1] > ed[i - 1][0]) return fehl('ueberlapp', 'Interner Fehler: Änderungen überlappen.');
    ed.forEach(function (x) { src = src.slice(0, x[0]) + x[2] + src.slice(x[1]); });
    return src;
  }
  E.wende = wende;
  function attrsSetzen(a, liste) {   // [[q, name, wert|null]], beliebig viele Attribute an verschiedenen Elementen, ein Ergebnis
    var src = a.src;
    /* Welle 4 F1: von hinten nach vorn auch innerhalb eines Start-Tags (neue Attribute stehen am Ende, vorhandene an ihrer Stelle), sonst verschiebt
       ein ersetztes Attribut anderer Länge die Stelle der folgenden (aus «0 0 297 210» wurde «< data-lw-symbol… path») */
    function stelleIm(x) { var at = ort(knoten(a, x[0])).startTag.attrs || {}, k = String(x[1]).toLowerCase(); return Object.prototype.hasOwnProperty.call(at, k) ? at[k].startOffset : Infinity; }
    liste.slice().sort(function (x, y) { return ort(knoten(a, y[0])).startOffset - ort(knoten(a, x[0])).startOffset || (stelleIm(y) === stelleIm(x) ? (x[1] < y[1] ? 1 : -1) : stelleIm(y) > stelleIm(x) ? 1 : -1); })
      .forEach(function (x) { if (attr(knoten(a, x[0]), x[1]) === (x[2] == null ? null : String(x[2]))) return; src = Q().setzeAttribut(mitSrc(a, src), x[0], x[1], x[2]); });
    return src;
  }
  E.attrsSetzen = attrsSetzen;

  /* ---------- Auswahlfelder ---------- */
  E.auswahlHtml = function (name, optionen, liste, beschriftung) {
    var o = (optionen || []).map(function (t) { return String(t).replace(/[\r\n\t]+/g, ' ').trim(); }).filter(Boolean);
    if (!o.length) return fehl('leer', 'Bitte mindestens eine Option angeben (eine je Zeile).');
    return '<select data-feld="' + escA(name) + '"' + (liste ? ' size="' + Math.min(Math.max(o.length, 2), 8) + '"' : '') + (beschriftung ? ' aria-label="' + escA(beschriftung) + '"' : '') + '>'
      + o.map(function (t) { return '<option>' + escT(t) + '</option>'; }).join('') + '</select>';
  };
  /* Alle Felder der Datei (wie 35i sie fürs PDF misst, dazu weitere Eingaben) */
  E.felder = function (a) {
    var seiten = R.seiten(a), l = [];
    a.el.forEach(function (n, i) {
      if (n.lwImTemplate) return;
      var q = i + 1, t = n.tagName, typ = String(attr(n, 'type') || '').toLowerCase(), art = null;
      if (t === 'select') art = (+attr(n, 'size') > 1 || attr(n, 'multiple') != null) ? 'Auswahlliste' : 'Klappliste';
      else if (t === 'textarea') art = 'Mehrzeilig';
      else if (t === 'input' && typ === 'checkbox') art = 'Ankreuzfeld';
      else if (t === 'input' && typ === 'radio') art = 'Optionsfeld';
      else if (hatKlasse(n, 'ampelpick')) art = 'Ampel';
      else if (attr(n, 'data-feld') != null) art = 'Textfeld';
      else if (t === 'input' && !/^(hidden|button|submit|reset|image)$/.test(typ)) art = 'Eingabe';
      if (!art) return;
      var p = R.seiteVon(a, q);
      l.push({ q: q, seite: p ? seiten.indexOf(p) + 1 : 0, art: art, name: attr(n, 'data-feld') || attr(n, 'name') || '', beschriftung: attr(n, 'aria-label') || '',
        optionen: t === 'select' ? kinderEl(n).filter(function (k) { return k.tagName === 'option'; }).map(text) : null });
    });
    return l;
  };
  E.beschriftungen = function (a, werte) {   // { q: Text } -> aria-label (leer = weg)
    return attrsSetzen(a, Object.keys(werte).map(function (q) { var v = String(werte[q] == null ? '' : werte[q]).replace(/[\r\n]+/g, ' ').trim(); return [+q, 'aria-label', v || null]; }));
  };

  /* ---------- Lernpfad: Seiten mit data-baustein bzw. Zonenleiste .thumbs ---------- */
  function ohneOn(k) { return String(k || '').replace(/^on(?=\s|$)/, ''); }
  E.lp = function (a) {
    var seiten = R.seiten(a); if (!seiten.length) return null;
    var info = seiten.map(function (p, k) {
      var n = knoten(a, p), th = finde(n, function (x) { return hatKlasse(x, 'thumbs'); }), tr = finde(n, function (x) { return hatKlasse(x, 'track2'); });
      var links = th ? kinderEl(th).filter(function (x) { return x.tagName === 'a'; }) : [], on = links.filter(function (x) { return hatKlasse(x, 'on'); })[0];
      var sn = tr ? kinderEl(tr).filter(function (x) { return x.tagName === 'a' && hatKlasse(x, 'sn'); }) : [];
      return { q: p, nr: k + 1, id: attr(n, 'id') || '', baustein: attr(n, 'data-baustein'), lz: attr(n, 'data-lz'), thumbs: th ? th.lwQ : 0, links: links.map(function (x) { return x.lwQ; }),
        zone: on ? attr(on, 'href') || '' : null, track: tr ? tr.lwQ : 0, zoneLabel: tr && hatKlasse(tr, 'zone') ? (finde(tr, function (x) { return x.tagName === 'b'; }) || {}).lwQ || 0 : 0,
        stationen: sn.map(function (x) { var nm = finde(x, function (y) { return hatKlasse(y, 'nm'); }); return { q: x.lwQ, href: attr(x, 'href') || '', name: nm ? text(nm) : text(x) }; }),
        ueberschrift: (finde(n, function (x) { return /^h[1-3]$/.test(x.tagName); }) || {}).lwQ || 0 };
    });
    if (!info.some(function (s) { return s.baustein != null || s.thumbs; })) return null;
    var erste = info.filter(function (s) { return s.thumbs; })[0];
    var zonen = erste ? erste.links.map(function (q) { var n = knoten(a, q); return { href: attr(n, 'href') || '', text: text(n), klasse: ohneOn(attr(n, 'class')) }; }) : [];
    zonen.forEach(function (z) {
      var s = info.filter(function (x) { return x.zone === z.href && x.stationen.length; })[0];
      z.teil = !!s; z.stationen = s ? s.stationen.map(function (st) { return { href: st.href, name: st.name }; }) : [];
      z.seiten = info.filter(function (x) { return x.zone === z.href; }).length;
    });
    return { seiten: info, zonen: zonen };
  };
  function linkZuZone(a, s, zonen) {   // je Link einer Seite: Index der Zone (nach Reihenfolge, sonst nach href)
    var gleich = s.links.length === zonen.length && s.links.every(function (q, i) { return (attr(knoten(a, q), 'href') || '') === zonen[i].href; });
    return s.links.map(function (q, i) { if (gleich) return i; var h = attr(knoten(a, q), 'href') || ''; for (var k = 0; k < zonen.length; k++) if (zonen[k].href === h) return k; return -1; });
  }
  /* Teile und Zonen setzen. neu = [{ alt: Index der bisherigen Zone | null, text, href, stationen?: [{ alt, name, href }] }] */
  E.zonenSetzen = function (a, neu) {
    var lp = E.lp(a); if (!lp || !lp.zonen.length) return fehl('lp', 'Die Datei hat keine Zonenleiste (.thumbs).');
    var alt = lp.zonen, ed = [], bleibt = {};
    for (var i = 0; i < neu.length; i++) {
      var z = neu[i]; if (!String(z.text || '').trim()) return fehl('leer', 'Zone ' + (i + 1) + ' hat keinen Titel.');
      if (z.alt != null) { if (!alt[z.alt] || bleibt[z.alt]) return fehl('zone', 'Zone ' + (i + 1) + ': unbekannte oder doppelte Herkunft.'); bleibt[z.alt] = 1; }
    }
    for (var k = 0; k < alt.length; k++) if (!bleibt[k] && alt[k].seiten) return fehl('seiten', 'Die Zone «' + alt[k].text + '» hat noch ' + alt[k].seiten + ' Seiten. Verschiebe sie zuerst in eine andere Zone (Seite › Eigenschaften).');
    lp.seiten.forEach(function (s) {
      if (s.thumbs) {
        var zu = linkZuZone(a, s, alt), roh = s.links.map(function (q) { var r = aussen(a, knoten(a, q)); return a.src.slice(r[0], r[1]); });
        var html = neu.map(function (z, i) {
          var j = z.alt == null ? -1 : zu.indexOf(z.alt), az = z.alt == null ? null : alt[z.alt], on = s.zone != null && az && az.href === s.zone;
          if (j >= 0 && z.text === az.text && z.href === az.href) return roh[j];
          return '<a href="' + escA(z.href) + '" class="' + (on ? 'on' : '') + escA(az ? az.klasse : ' k' + i) + '">' + escT(z.text) + '</a>';
        }).join('');
        var r = innen(knoten(a, s.thumbs)), vorher = a.src.slice(r[0], r[1]), l0 = s.links.length ? aussen(a, knoten(a, s.links[0])) : [r[0], r[0]], l1 = s.links.length ? aussen(a, knoten(a, s.links[s.links.length - 1])) : [r[1], r[1]];
        if (a.src.slice(l0[0], l1[1]) !== html) ed.push([l0[0], l1[1], html]);
        void vorher;
      }
      var zi = -1; for (var x = 0; x < alt.length; x++) if (alt[x].href === s.zone) zi = x;
      var nz = neu.filter(function (z) { return z.alt === zi; })[0];
      if (!nz) return;
      if (s.zoneLabel && nz.text !== alt[zi].text && text(knoten(a, s.zoneLabel)) === alt[zi].text) { var rb = innen(knoten(a, s.zoneLabel)); ed.push([rb[0], rb[1], escT(nz.text)]); }
      if (s.stationen.length && nz.stationen) {
        var st = nz.stationen.map(function (n) {
          if (n.alt != null && s.stationen[n.alt]) {
            var o = s.stationen[n.alt], ra = aussen(a, knoten(a, o.q)), t = a.src.slice(ra[0], ra[1]);
            if (n.href !== o.href) { var stt = ort(knoten(a, o.q)).startTag, kopf = a.src.slice(stt.startOffset, stt.endOffset); t = (/\shref\s*=/.test(kopf) ? kopf.replace(/(\shref\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/, '$1"' + escA(n.href) + '"') : kopf.replace(/>$/, ' href="' + escA(n.href) + '">')) + t.slice(kopf.length); }
            if (n.name !== o.name) { var nm = finde(knoten(a, o.q), function (y) { return hatKlasse(y, 'nm'); }); if (nm) { var ri = innen(nm); t = t.slice(0, ri[0] - ra[0]) + escT(n.name) + t.slice(ri[1] - ra[0]); } }
            return t;
          }
          return '<a class="sn " href="' + escA(n.href) + '"><span class="d"></span><span class="nm">' + escT(n.name) + '</span><span class="pg"></span></a>';
        }).join('');
        var s0 = aussen(a, knoten(a, s.stationen[0].q))[0], s1 = aussen(a, knoten(a, s.stationen[s.stationen.length - 1].q))[1];
        if (a.src.slice(s0, s1) !== st) ed.push([s0, s1, st]);
      }
    });
    return ed.length ? wende(a.src, ed) : a.src;
  };
  /* Eigenschaften einer Seite: { baustein, lz ('Ebene|Text' oder ''), zone (href oder null = unverändert) } */
  E.seiteEigenschaften = function (a, p, w) {
    var lp = E.lp(a); if (!lp) return fehl('lp', 'Die Datei ist kein Lernpfad (keine Seiten mit data-baustein oder Zonenleiste).');
    var s = lp.seiten.filter(function (x) { return x.q === p; })[0]; if (!s) return fehl('seite', 'Zuerst in eine Seite klicken.');
    var liste = [];
    if (w.baustein !== undefined) liste.push([p, 'data-baustein', String(w.baustein).trim() || null]);
    if (w.lz !== undefined) liste.push([p, 'data-lz', String(w.lz).trim() || null]);
    if (w.zone != null && w.zone !== s.zone) {
      if (!s.thumbs) return fehl('thumbs', 'Diese Seite hat keine Zonenleiste (.thumbs); die Zone lässt sich hier nicht setzen.');
      var ziel = s.links.filter(function (q) { return (attr(knoten(a, q), 'href') || '') === w.zone; })[0]; if (!ziel) return fehl('zone', 'Diese Zone gibt es in der Zonenleiste der Seite nicht.');
      s.links.forEach(function (q) { var k = attr(knoten(a, q), 'class') || '', o = ohneOn(k), soll = q === ziel ? 'on' + o : o; if (soll !== k) liste.push([q, 'class', soll]); });
    }
    return attrsSetzen(a, liste);
  };
  /* Vorlagen für neue Seiten: je data-baustein die erste Seite (ohne Lernpfad: alle Seiten) */
  E.vorlagen = function (a) {
    var lp = E.lp(a), g = {}, l = [];
    (lp ? lp.seiten : R.seiten(a).map(function (q, k) { return { q: q, nr: k + 1, baustein: null }; })).forEach(function (s) {
      var k = s.baustein || ('Seite ' + s.nr); if (g[k]) return; g[k] = 1; l.push({ q: s.q, name: k, nr: s.nr });
    });
    return l;
  };
  var RAHMEN = ['thumbs', 'kopf', 'faden', 'faden2', 'pnr', 'pnr2'];
  /* Neue Seite aus Vorlage: Rahmen (Zonenleiste, Kopf, Faden, Seitenzahl) und erste Überschrift der Vorlage, dahinter nach Seite nach */
  E.seiteNeu = function (a, vq, nach, w) {
    w = w || {};
    var n = knoten(a, vq); if (!n || R.seiten(a).indexOf(vq) < 0 || R.seiten(a).indexOf(nach) < 0) return fehl('seite', 'Seite nicht gefunden.');
    var ids = {}; a.el.forEach(function (x) { var i = attr(x, 'id'); if (i) ids[i] = 1; });
    var basis = String(w.id || attr(n, 'id') || 'seite').replace(/[^\w-]/g, '') || 'seite', nr = 2, id = basis; while (ids[id]) id = basis + '-' + nr++;
    var st = ort(n).startTag, kopf = a.src.slice(st.startOffset, st.endOffset)
      .replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '').replace(/\s+data-lz\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '').replace(/^<([\w-]+)/, '<$1 id="' + id + '"');
    if (w.baustein) kopf = /\sdata-baustein\s*=/.test(kopf) ? kopf.replace(/(\sdata-baustein\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/, '$1"' + escA(w.baustein) + '"') : kopf.replace(/>$/, ' data-baustein="' + escA(w.baustein) + '">');
    var h1 = 0, teile = kinderEl(n).map(function (k) {
      var r = aussen(a, k), t = a.src.slice(r[0], r[1]);
      if (RAHMEN.some(function (c) { return hatKlasse(k, c); })) return t;
      if (!h1 && /^h[1-3]$/.test(k.tagName)) { h1 = 1; var ri = innen(k); return a.src.slice(r[0], ri[0]) + escT(w.titel || 'Neue Seite') + a.src.slice(ri[1], r[1]); }
      return null;
    }).filter(function (t) { return t != null; });
    if (!h1) teile.splice(Math.min(teile.length, 2), 0, '<h2>' + escT(w.titel || 'Neue Seite') + '</h2>');
    var nl = a.zeilenende || '\n', html = nl + kopf + teile.join(nl) + '</' + n.tagName + '>';
    var src = Q().fuegeEin(a, nach, html, 'nach'); if (R.istFehler(src)) return src;
    if (w.zone != null) {
      var a2 = Q().analysiere(src), p2 = 0; a2.el.forEach(function (x, i) { if (attr(x, 'id') === id) p2 = i + 1; });
      var r2 = E.seiteEigenschaften(a2, p2, { zone: w.zone }); if (R.istFehler(r2)) return r2; src = r2;
    }
    return { src: src, id: id };
  };
  /* Seiten in neuer Reihenfolge (folge = Seiten-q in der neuen Ordnung); Text zwischen den Seiten (auch Hüllen um sie) bleibt an seiner Stelle */
  E.sortiere = function (a, folge) {
    var seiten = R.seiten(a);
    if (folge.length !== seiten.length || folge.slice().sort(function (x, y) { return x - y; }).join() !== seiten.slice().sort(function (x, y) { return x - y; }).join()) return fehl('folge', 'Die neue Reihenfolge muss jede Seite genau einmal enthalten.');
    /* Nr. 70: Die Seiten dürfen in verschiedenen Elementen stehen (z. B. je Seite ein Wrapper): jede Seite kommt an den Platz (Stelle in der
       Datei) der Seite, deren Rang sie bekommt; die Hüllen und alles zwischen den Seiten bleiben, wo sie sind. Nur Seiten in Seiten gehen nicht. */
    var r = seiten.map(function (q) { return aussen(a, knoten(a, q)); });
    for (var j = 1; j < r.length; j++) if (r[j][0] < r[j - 1][1]) return fehl('verschachtelt', 'Eine Seite steht in einer anderen Seite; so lassen sich die Seiten nicht umstellen.');
    var aus = a.src.slice(0, r[0][0]);
    seiten.forEach(function (q, k) { var f = r[seiten.indexOf(folge[k])]; aus += a.src.slice(f[0], f[1]) + (k + 1 < seiten.length ? a.src.slice(r[k][1], r[k + 1][0]) : ''); });
    return aus + a.src.slice(r[r.length - 1][1]);
  };

  /* ---------- Symbole (inline SVG der Datei) ---------- */
  function istSymbol(n) { return n.tagName === 'svg' && (attr(n, 'data-lw-symbol') != null || hatKlasse(n, 'ic') || /^\s*0[\s,]+0[\s,]+24[\s,]+24\s*$/.test(attr(n, 'viewBox') || '')); }
  E.istSymbol = istSymbol;
  /* Welle 4 F1: nur Symbole (istSymbol) zählen; eine andere SVG (z. B. Hintergrundgrafik mit Pfeilen) ist kein Symbol */
  E.symbolVon = function (a, q) {
    var n = knoten(a, q); if (!n) return 0;
    for (var x = n; x && x.tagName; x = x.parentNode) if (x.lwQ && istSymbol(x)) return x.lwQ;
    var d = finde(n, function (k) { return k.lwQ && istSymbol(k); }); return d ? d.lwQ : 0;
  };
  /* die gewählte SVG, ob Symbol oder nicht (für den Grund beim Sperren) */
  E.svgVon = function (a, q) {
    var n = knoten(a, q); if (!n) return 0;
    for (var x = n; x && x.tagName; x = x.parentNode) if (x.tagName === 'svg' && x.lwQ) return x.lwQ;
    var d = finde(n, function (k) { return k.tagName === 'svg'; }); return d ? d.lwQ : 0;
  };
  E.KEIN_SYMBOL = 'Das gewählte Bild ist kein Symbol; «Symbol ändern» geht nur bei Symbolen aus Einfügen › Symbol (SVG mit data-lw-symbol, Klasse «ic» oder viewBox 0 0 24 24).';
  E.symbole = function (a, bereich) { return (bereich ? findeAlle(knoten(a, bereich), istSymbol) : a.el.filter(istSymbol)).filter(function (n) { return n.lwQ && !n.lwImTemplate; }).map(function (n) { return n.lwQ; }); };
  /* svg: vollständiges <svg> aus dem Vorrat (Farbe #000000 wird currentColor); Start-Tag bleibt, dazu data-lw-symbol */
  E.symbolSetzen = function (a, q, name, svg) {
    var m = /^<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/.exec(String(svg || '')); if (!m) return fehl('symbol', 'Dieses Symbol gibt es nicht.');
    var n = knoten(a, q); if (!n || n.tagName !== 'svg') return fehl('symbol', 'Zuerst ein Symbol (SVG) in der Seite anklicken.');
    if (!istSymbol(n)) return fehl('kein-symbol', E.KEIN_SYMBOL);
    var inner = m[1].split('#000000').join('currentColor'), src = Q().ersetzeInnen(a, q, inner); if (R.istFehler(src)) return src;
    var a2 = Q().analysiere(src), l = [[q, 'data-lw-symbol', name]];
    if (!/^\s*0[\s,]+0[\s,]+24[\s,]+24\s*$/.test(attr(n, 'viewBox') || '')) l.push([q, 'viewBox', '0 0 24 24']);
    if (attr(n, 'stroke') == null) l.push([q, 'stroke', 'currentColor'], [q, 'stroke-width', '2'], [q, 'stroke-linecap', 'round'], [q, 'stroke-linejoin', 'round']);
    if (attr(n, 'fill') == null || (attr(n, 'fill') !== 'none' && attr(n, 'stroke') == null)) l.push([q, 'fill', 'none']);
    return attrsSetzen(a2, l);
  };
  /* Farbvariablen aus :root der Stilblöcke, var()-Ketten aufgelöst */
  E.farbVariablen = function (a) {
    var roh = {}, reihe = [];
    a.el.forEach(function (n) {
      if (n.tagName !== 'style') return; var t = text(n), m, re = /:root\s*\{([^}]*)\}/g;
      while ((m = re.exec(t))) { var d, r2 = /(--[\w-]+)\s*:\s*([^;]+)/g; while ((d = r2.exec(m[1]))) { if (!(d[1] in roh)) reihe.push(d[1]); roh[d[1]] = d[2].trim(); } }
    });
    function los(v, tiefe) { var m = /^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/.exec(v); if (!m || tiefe > 10) return v; return m[1] in roh ? los(roh[m[1]], tiefe + 1) : (m[2] ? los(m[2].trim(), tiefe + 1) : v); }
    return reihe.map(function (k) { return { name: k, wert: los(roh[k], 0) }; }).filter(function (x) { return /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/.test(x.wert); });
  };
  /* Symbole an eine Farbvariable binden (null = Farbe der Umgebung); feste Hex-Farben in den Symbolen werden currentColor */
  E.symbolFarbe = function (a, qs, variable) {
    if (!qs.length) return fehl('keine', 'Keine Symbole (SVG mit Klasse «ic», viewBox 0 0 24 24 oder data-lw-symbol) gefunden.');
    var l = [];
    qs.forEach(function (q) {
      var n = knoten(a, q), alt = R.stilWert(a, q, 'color'), stil = attr(n, 'style') || '';
      var neu = Q().stilSetze(stil, 'color', variable ? 'var(' + variable + ')' : null); if (neu !== stil || alt) l.push([q, 'style', neu === '' ? null : neu]);
      [n].concat(findeAlle(n, function () { return true; })).forEach(function (k) { ['stroke', 'fill'].forEach(function (x) { if (/^#[0-9a-fA-F]{3,8}$/.test(attr(k, x) || '')) l.push([k.lwQ, x, 'currentColor']); }); });
    });
    var g = {}; l = l.filter(function (x) { var k = x[0] + '|' + x[1]; if (g[k]) return false; g[k] = 1; return true; });
    return attrsSetzen(a, l);
  };

  /* ---------- Schaubild aus Formen (65b S.erzeuge) als bearbeitbares HTML ---------- */
  var PT = 25.4 / 72;
  function r2(v) { return Math.round(v * 100) / 100; }
  E.schaubildHtml = function (geo, pfad, bloeckeVon) {
    if (!geo || !geo.teile) return fehl('schaubild', 'Schaubild nicht erzeugt.');
    var teile = geo.teile.map(function (r) {
      var lage = 'position:absolute;left:' + r2(r.x) + 'mm;top:' + r2(r.y) + 'mm;width:' + r2(r.b) + 'mm;height:' + r2(r.h) + 'mm;box-sizing:border-box' + (r.drehung ? ';transform:rotate(' + r.drehung + 'deg)' : '');
      if (r.typ === 'text') {
        var st = r.stil || {}, k = st.kontur, rad = Array.isArray(st.radius) ? st.radius.map(function (x) { return r2(x) + 'mm'; }).join(' ') : r2(st.radius || 0) + 'mm', ix = st.innen || [0, 0, 0, 0];
        var css = lage + ';display:flex;flex-direction:column;justify-content:' + (st.vertikal === 'oben' ? 'flex-start' : st.vertikal === 'unten' ? 'flex-end' : 'center')
          + (st.fuellung ? ';background:' + st.fuellung : '') + (k ? ';border:' + r2(Math.max(0.25, k.breite * PT)) + 'mm solid ' + k.farbe : '') + ';border-radius:' + rad + ';padding:' + ix.map(function (x) { return r2(x || 0) + 'mm'; }).join(' ');
        var von = bloeckeVon || LW.rahmenBloecke, bl = (von ? von(r) : []).filter(function (b) { return b && b.html; });   // Entscheid C (David 04.12.): nur über LW.rahmenBloecke lesen, kein direkter Zugriff (Cloud par-k2)
        return '<div data-lw-sb-teil="text" style="' + escA(css) + '">' + bl.map(function (b) { return '<p style="margin:0;text-align:' + (b.ausrichtung === 'rechts' ? 'right' : b.ausrichtung === 'mitte' ? 'center' : b.ausrichtung === 'block' ? 'justify' : 'left') + '">' + b.html + '</p>'; }).join('') + '</div>';
      }
      var lw = (r.linienbreite || 0) * PT, g = pfad ? pfad(r.form, r.b, r.h, lw) : null; if (!g || !g.teile) return '';
      var pf = g.teile.map(function (te) {
        var fuell = te.art === 'form' ? r.fuellung : te.art === 'spitze' ? r.linie : null;
        return '<path d="' + escA(te.d) + '" fill="' + escA(fuell || 'none') + '" stroke="' + escA(r.linie && r.linienbreite > 0 ? r.linie : 'none') + '" stroke-width="' + r2(Math.max(0.2, lw)) + '" stroke-linejoin="round"' + (te.regel ? ' fill-rule="' + escA(te.regel) + '"' : '') + '/>';
      }).join('');
      return '<svg data-lw-sb-teil="form" viewBox="0 0 ' + r2(r.b) + ' ' + r2(r.h) + '" preserveAspectRatio="none" style="' + escA(lage + ';overflow:visible') + '" aria-hidden="true"' + (r.spiegelV ? '><g transform="translate(0 ' + r2(r.h) + ') scale(1 -1)">' + pf + '</g></svg>' : '>' + pf + '</svg>');
    }).join('');
    return '<div data-lw-schaubild-dossier="' + escA(geo.art) + '" role="img" aria-label="' + escA(geo.name || 'Schaubild') + '" style="position:relative;width:' + r2(geo.b) + 'mm;height:' + r2(geo.h) + 'mm;margin:4mm auto;break-inside:avoid">' + teile + '</div>';
  };

  /* =================== Teil 2: Befehle (nur im Browser) =================== */
  if (typeof document === 'undefined' || !B.def) return;
  var ui = LW.ui, el = ui.el;
  function O() { return LW.hoOriginal; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  function schreibe(titel, neu, opt) { if (neu && neu.fehler && neu.text) { toast(neu.text); return false; } return B.schreibe(titel, neu, opt); }
  function menu(eintraege, titel) { (B.menuBei || function (an, e, t) { ui.menu(200, 200, e, { titel: t }); })(document.activeElement, eintraege, titel); }
  function seiteGrund() { var a = O() && O().analyse(); return a && R.seiten(a).length ? true : 'Die Datei hat keine Seiten (section/div mit Klasse «page»).'; }
  function lpGrund() { var a = O() && O().analyse(); return a && E.lp(a) ? true : 'Die Datei ist kein Lernpfad (keine Seiten mit data-baustein oder Zonenleiste .thumbs).'; }
  function aktSeite() { var a = O().analyse(), w = O().wahl(), q = w && w.q ? R.seiteVon(a, w.q) : 0; if (!q && B.sel && B.sel.q) q = R.seiteVon(a, B.sel.q); return q; }
  function zielGrund() { var w = O() && O().wahl(); return (w && w.q) || (B.sel && B.sel.q && !B.sel.grund) ? true : 'Zuerst in die Seite klicken (Schreibmarke an die Stelle, an der das Feld stehen soll).'; }
  function kk(z, t, f) { return el('button', { type: 'button', class: 'lw-knopf lw-knopf--klein', title: t, 'aria-label': t, text: z, on: { click: f } }); }
  function eingabe(w, l, bei) { var i = el('input', { class: 'lw-eingabe', type: 'text', value: w || '', 'aria-label': l }); i.addEventListener('input', function () { bei(i.value); }); return i; }

  /* ---------- Auswahlfelder ---------- */
  function auswahlEinfuegen(liste, arg) {
    var titel = liste ? 'Auswahlliste' : 'Klappliste';
    var hol = arg && arg.optionen ? Promise.resolve({ optionen: arg.optionen.join('\n'), beschriftung: arg.beschriftung || '' })
      : B.formular(titel + ' einfügen (wird im PDF ein Auswahlfeld)', [{ name: 'optionen', label: 'Optionen (eine je Zeile)', art: 'lang', wert: 'Ja\nNein\nTeilweise' }, { name: 'beschriftung', label: 'Beschriftung (für Vorlesen und PDF)', wert: '' }], 'Einfügen');
    return hol.then(function (r) {
      if (!r) return false;
      return B.stelle().then(function (z) {
        if (z.fehler) return B.schreibe(titel, z);
        var h = E.auswahlHtml(R.feldName(z.a, liste ? 'liste' : 'auswahl'), String(r.optionen).split(/\r?\n/), liste, String(r.beschriftung || '').trim());
        if (R.istFehler(h)) return schreibe(titel, h);
        return schreibe(titel, R.htmlAnStelle(z.a, z.m, B.mitMarke(h)), { ansicht: 'struktur' });
      });
    });
  }
  B.def('felder.einfuegen.auswahl', zielGrund, function (arg) { return auswahlEinfuegen(false, arg); });
  B.def('felder.einfuegen.liste', zielGrund, function (arg) { return auswahlEinfuegen(true, arg); });

  /* ---------- Felder anzeigen: Liste, Beschriftung, Zeigen, Einfügen, PDF ---------- */
  B.def('felder.zeigen', function () { return true; }, function (arg) {
    if (arg && arg.beschriftungen) return schreibe('Feldbeschriftungen', E.beschriftungen(O().analyse(), arg.beschriftungen));
    var a = O().analyse(), l = E.felder(a), werte = {}, dlg;
    var tab = el('table', { class: 'lw-pe-felder' }, [el('tr', {}, ['Seite', 'Art', 'Name', 'Beschriftung', ''].map(function (t) { return el('th', { text: t }); }))].concat(l.map(function (f) {
      return el('tr', {}, [el('td', { text: f.seite ? String(f.seite) : '–' }), el('td', { text: f.art + (f.optionen ? ' (' + f.optionen.length + ')' : '') }), el('td', { text: f.name }),
        el('td', {}, [eingabe(f.beschriftung, 'Beschriftung von ' + (f.name || f.art), function (v) { werte[f.q] = v; })]),
        el('td', {}, [ui.knopf('Zeigen', 'ghost', function () { O().waehle(f.q); dlg.schliessen(); })])]);
    })));
    var neu = el('div', { class: 'lw-pe-felder-neu' }, [['text', 'Textfeld'], ['mehrzeilig', 'Mehrzeilig'], ['ankreuz', 'Ankreuzfeld'], ['radio', 'Optionsfeld'], ['auswahl', 'Klappliste'], ['liste', 'Auswahlliste']].map(function (x) {
      return ui.knopf(x[1], 'ghost', function () { dlg.schliessen(); B.fuehre('felder.einfuegen.' + x[0]); });
    }).concat([ui.knopf('PDF mit Feldern …', 'ghost', function () { dlg.schliessen(); if (LW.fuehreAus) LW.fuehreAus('ho.pdf-felder'); })]));
    dlg = ui.dialog({ titel: 'Formularfelder (' + l.length + ')', breite: 760, eingabe: true, inhalt: el('div', {}, [el('h4', { text: 'Feld einfügen (an der Schreibmarke)' }), neu, el('h4', { text: 'Felder der Datei' }), l.length ? tab : el('p', { text: 'Die Datei hat noch keine Formularfelder.' })]),
      knoepfe: [{ text: 'Schliessen', art: 'ghost' }, { text: 'Beschriftungen übernehmen', art: 'haupt', aktion: function () { if (!Object.keys(werte).length) return true; return schreibe('Feldbeschriftungen', E.beschriftungen(O().analyse(), werte)); } }] });
    return true;
  });

  /* ---------- Seiten sortieren ---------- */
  B.def('seiten.sortieren', seiteGrund, function (arg) {
    var a = O().analyse(), seiten = R.seiten(a);
    if (arg && arg.folge) return schreibe('Seiten sortieren', E.sortiere(a, arg.folge.map(function (n) { return seiten[n - 1]; })), { umbruch: true });
    var lp = E.lp(a), folge = seiten.map(function (q, k) { return k + 1; }), liste = el('ol', { class: 'lw-pe-sortieren' });
    function name(k) { var n = a.el[seiten[k - 1] - 1], s = lp && lp.seiten[k - 1], h = s && s.ueberschrift ? text(a.el[s.ueberschrift - 1]) : (finde(n, function (x) { return /^h[1-6]$/.test(x.tagName); }) ? text(finde(n, function (x) { return /^h[1-6]$/.test(x.tagName); })) : ''); return 'S. ' + k + (attr(n, 'data-baustein') ? ' · ' + attr(n, 'data-baustein') : '') + (h ? ' · ' + h.replace(/\s+/g, ' ').trim().slice(0, 50) : ''); }
    var zieh = -1;
    function zeichne() {
      liste.textContent = '';
      folge.forEach(function (k, i) {
        var li = el('li', { draggable: 'true', class: 'lw-pe-sort-zeile' }, [el('span', { text: name(k) }),
          kk('↑', 'Nach oben', function () { if (i > 0) { folge.splice(i - 1, 0, folge.splice(i, 1)[0]); zeichne(); } }),
          kk('↓', 'Nach unten', function () { if (i < folge.length - 1) { folge.splice(i + 1, 0, folge.splice(i, 1)[0]); zeichne(); } })]);
        li.addEventListener('dragstart', function () { zieh = i; });
        li.addEventListener('dragover', function (e) { e.preventDefault(); });
        li.addEventListener('drop', function (e) { e.preventDefault(); if (zieh >= 0 && zieh !== i) { folge.splice(i, 0, folge.splice(zieh, 1)[0]); zieh = -1; zeichne(); } });
        liste.appendChild(li);
      });
    }
    zeichne();
    ui.dialog({ titel: 'Seiten sortieren (' + seiten.length + ')', breite: 620, eingabe: true, inhalt: el('div', { style: 'max-height:60vh;overflow:auto' }, [el('p', { text: 'Ziehen oder mit ↑ ↓ verschieben. Die Reihenfolge wird in die HTML geschrieben. Seitenzahlen, die als Text in der Datei stehen, bleiben, wie sie sind.' }), liste]),
      knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Übernehmen', art: 'haupt', aktion: function () { return B.fuehre('seiten.sortieren', { folge: folge.slice() }); } }] });
    return true;
  });

  /* ---------- Lernpfad: Seite neu, Eigenschaften, Teile und Zonen ---------- */
  B.def('lp.seite.neu', seiteGrund, function (arg) {
    var a = O().analyse(), seiten = R.seiten(a), nach = aktSeite() || seiten[seiten.length - 1], vl = E.vorlagen(a), lp = E.lp(a), zonen = lp ? lp.zonen : [];
    var akt = lp && lp.seiten.filter(function (s) { return s.q === nach; })[0];
    function los(r) {
      if (!r) return false;
      var v = vl.filter(function (x) { return String(x.q) === String(r.vorlage) || x.name === r.vorlage; })[0] || vl[0];
      var vs = lp && lp.seiten.filter(function (s) { return s.q === v.q; })[0];   // Vorlage ohne Zonenleiste (Titelseite): keine Zone setzen, statt Fehler
      var e = E.seiteNeu(O().analyse(), v.q, nach, { titel: r.titel, zone: vs && !vs.thumbs ? null : (r.zone || null) }); if (R.istFehler(e)) return schreibe('Neue Seite', e);
      return O().aendere('Neue Seite (' + v.name + ')', e.src, { umbruch: true });
    }
    if (arg && typeof arg === 'object') return los(arg);
    var f = [{ name: 'vorlage', label: 'Vorlage (Seitenart der Datei)', art: 'wahl', optionen: vl.map(function (x) { return [String(x.q), x.name + ' (wie S. ' + x.nr + ')']; }), wert: String(vl[0] && vl[0].q) },
      { name: 'titel', label: 'Überschrift der neuen Seite', wert: 'Neue Seite' }];
    if (zonen.length) f.push({ name: 'zone', label: 'Zone', art: 'wahl', optionen: zonen.map(function (z) { return [z.href, z.text]; }), wert: akt && akt.zone != null ? akt.zone : zonen[0].href });
    return B.formular('Neue Seite aus Vorlage (nach der aktuellen Seite)', f, 'Einfügen').then(los);
  });
  B.def('lp.seite.eigenschaften', function () { var g = lpGrund(); return g !== true ? g : aktSeite() ? true : 'Zuerst in eine Seite klicken.'; }, function (arg) {
    var a = O().analyse(), p = aktSeite(), lp = E.lp(a), s = lp.seiten.filter(function (x) { return x.q === p; })[0];
    function los(r) { if (!r) return false; var lz = r.ebene ? r.ebene + '|' + String(r.lzText || '').trim() : ''; return schreibe('Seite im Lernpfad', E.seiteEigenschaften(O().analyse(), p, { baustein: r.baustein, lz: lz, zone: r.zone || null })); }
    if (arg && typeof arg === 'object') return los(arg);
    var lz = String(s.lz || '').split('|');
    var f = [{ name: 'baustein', label: 'Beschriftung (Seitenart, data-baustein)', wert: s.baustein || '' },
      { name: 'ebene', label: 'Im Inhaltsverzeichnis', art: 'wahl', optionen: [['', 'nicht aufführen'], ['1', 'Ebene 1'], ['2', 'Ebene 2']], wert: s.lz ? lz[0] : '' },
      { name: 'lzText', label: 'Text im Inhaltsverzeichnis', wert: lz.slice(1).join('|') }];
    if (s.thumbs) f.push({ name: 'zone', label: 'Zone', art: 'wahl', optionen: lp.zonen.map(function (z) { return [z.href, z.text]; }), wert: s.zone || '' });
    return B.formular('Seite ' + s.nr + ' im Lernpfad', f, 'Übernehmen').then(los);
  });
  B.def('lp.zonen', function () { var g = lpGrund(); if (g !== true) return g; return E.lp(O().analyse()).zonen.length ? true : 'Die Datei hat keine Zonenleiste (.thumbs).'; }, function (arg) {
    var a = O().analyse(), lp = E.lp(a);
    if (arg && arg.zonen) return schreibe('Teile und Zonen', E.zonenSetzen(a, arg.zonen), { umbruch: true });
    var zonen = lp.zonen.map(function (z, i) { return { alt: i, text: z.text, href: z.href, teil: z.teil, seiten: z.seiten, stationen: z.stationen.map(function (s, k) { return { alt: k, name: s.name, href: s.href }; }) }; });
    var ziele = lp.seiten.filter(function (s) { return s.id; }).map(function (s) { return ['#' + s.id, 'S. ' + s.nr + ' · ' + (s.baustein || s.id)]; }), wurzel = el('div', { class: 'lw-lpz' });
    function wahl(w, l, bei) { var s = el('select', { class: 'lw-eingabe', 'aria-label': l }, [el('option', { value: '', text: '(kein Ziel)' })].concat(ziele.map(function (z) { return el('option', { value: z[0], text: z[1] }); }))); if (w && !ziele.some(function (z) { return z[0] === w; })) s.appendChild(el('option', { value: w, text: w })); s.value = w || ''; s.addEventListener('change', function () { bei(s.value); }); return s; }
    function zeichne() {
      wurzel.textContent = '';
      zonen.forEach(function (z, zi) {
        var box = el('section', { class: 'lw-lpz-zone' }, [el('div', { class: 'lw-lpz-kopf' }, [el('span', { text: (z.teil ? 'Teil' : 'Zone') + (z.seiten ? ' (' + z.seiten + ' S.)' : '') }), eingabe(z.text, 'Titel der Zone ' + (zi + 1), function (v) { z.text = v; }), wahl(z.href, 'Ziel der Zone ' + (zi + 1), function (v) { z.href = v; }),
          kk('↑', 'Zone nach oben', function () { if (zi > 0) { zonen.splice(zi - 1, 0, zonen.splice(zi, 1)[0]); zeichne(); } }),
          kk('↓', 'Zone nach unten', function () { if (zi < zonen.length - 1) { zonen.splice(zi + 1, 0, zonen.splice(zi, 1)[0]); zeichne(); } }),
          kk('✕', 'Zone löschen', function () { if (z.seiten) { toast('Diese Zone hat noch Seiten. Verschiebe sie zuerst in eine andere Zone.'); return; } zonen.splice(zi, 1); zeichne(); })])]);
        if (z.teil) {
          var st = z.stationen, tab = el('div', { class: 'lw-lpz-stationen' }, [el('h4', { text: 'Stationen (Reiter im Fuss)' })]);
          st.forEach(function (s, si) {
            tab.appendChild(el('div', { class: 'lw-lpz-station' }, [eingabe(s.name, 'Name der Station ' + (si + 1), function (v) { s.name = v; }), wahl(s.href, 'Seite der Station ' + (si + 1), function (v) { s.href = v; }),
              kk('↑', 'Station nach oben', function () { if (si > 0) { st.splice(si - 1, 0, st.splice(si, 1)[0]); zeichne(); } }),
              kk('↓', 'Station nach unten', function () { if (si < st.length - 1) { st.splice(si + 1, 0, st.splice(si, 1)[0]); zeichne(); } }),
              kk('✕', 'Station löschen', function () { st.splice(si, 1); zeichne(); })]));
          });
          tab.appendChild(ui.knopf('Station hinzufügen', 'ghost', function () { st.push({ alt: null, name: 'Neue Station', href: '' }); zeichne(); }));
          box.appendChild(tab);
        }
        wurzel.appendChild(box);
      });
      wurzel.appendChild(ui.knopf('Zone hinzufügen', 'ghost', function () { zonen.push({ alt: null, text: 'Neue Zone', href: '', seiten: 0, stationen: [] }); zeichne(); }));
    }
    zeichne();
    ui.dialog({ titel: 'Teile und Zonen', breite: 760, eingabe: true, inhalt: wurzel, knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Übernehmen', art: 'haupt', aktion: function () {
      return B.fuehre('lp.zonen', { zonen: zonen.map(function (z) { return { alt: z.alt, text: z.text, href: z.href, stationen: z.teil ? z.stationen.map(function (s) { return { alt: s.alt, name: s.name, href: s.href }; }) : null }; }) });
    } }] });
    return true;
  });

  /* ---------- Symbole ---------- */
  function symbolWahl() { var a = O() && O().analyse(), w = O() && O().wahl(); return a && w && w.q ? E.symbolVon(a, w.q) : 0; }
  B.def('symbol.aendern', function () { if (!LW.vorrat || !LW.vorrat.symbolSvg) return 'Der Symbol-Vorrat fehlt in dieser Fassung.'; if (symbolWahl()) return true; var a = O().analyse(), w = O().wahl(); return w && w.q && E.svgVon(a, w.q) ? E.KEIN_SYMBOL : 'Zuerst ein Symbol (SVG) in der Seite anklicken.'; }, function (arg) {
    var q = symbolWahl();
    function setze(name) { var svg = LW.vorrat.symbolSvg(name, '#000000', 2); return schreibe('Symbol ändern', E.symbolSetzen(O().analyse(), q, name, svg)); }
    if (typeof arg === 'string' && arg) return setze(arg);
    var such = el('input', { class: 'lw-eingabe', type: 'search', placeholder: 'Suchen (z. B. Herz, Haus, Uhr)', 'aria-label': 'Symbol suchen' }), raster = el('div', { class: 'lw-sy-raster', style: 'display:grid;grid-template-columns:repeat(8,1fr);gap:6px;max-height:50vh;overflow:auto' }), dlg;
    function zeige() {
      raster.textContent = '';
      var l = such.value.trim() && LW.symbole && LW.symbole.suche ? LW.symbole.suche(such.value) : (LW.vorrat.symbole || []);
      l.slice(0, 160).forEach(function (s) {
        var b = el('button', { type: 'button', class: 'lw-knopf', title: s.name, 'aria-label': s.name, style: 'height:44px' }); var w = el('span', { style: 'display:block;width:24px;height:24px;margin:auto' });
        w.innerHTML = String(LW.vorrat.symbolSvg(s.name, '#000000', 2) || '').split('#000000').join('currentColor');   // Vorrat der Seite selbst, keine fremde Eingabe
        b.appendChild(w); b.addEventListener('click', function () { dlg.schliessen(); setze(s.name); }); raster.appendChild(b);
      });
    }
    such.addEventListener('input', zeige); zeige();
    dlg = ui.dialog({ titel: 'Symbol ändern', breite: 560, inhalt: el('div', {}, [such, raster]), knoepfe: [{ text: 'Abbrechen', art: 'ghost' }] });
    return true;
  });
  B.def('symbol.farbenNachfuehren', function () { var a = O() && O().analyse(); return a && E.symbole(a).length ? true : 'Die Datei hat keine Symbole (SVG mit Klasse «ic», viewBox 0 0 24 24 oder data-lw-symbol).'; }, function (arg) {
    var a = O().analyse(), vars = E.farbVariablen(a);
    function los(r) {
      if (!r) return false; a = O().analyse();
      var p = aktSeite(), s = symbolWahl(), qs = r.bereich === 'wahl' ? (s ? [s] : []) : r.bereich === 'seite' ? (p ? E.symbole(a, p) : []) : E.symbole(a);
      return schreibe('Symbolfarben', E.symbolFarbe(a, qs, r.farbe || null));
    }
    if (arg && typeof arg === 'object') return los(arg);
    return B.formular('Symbolfarben an die Farben der Datei binden', [
      { name: 'farbe', label: 'Farbe (Variablen aus :root der Datei)', art: 'wahl', optionen: [['', 'Farbe der Umgebung (Textfarbe)']].concat(vars.map(function (v) { return [v.name, v.name + ' (' + v.wert + ')']; })), wert: vars[0] ? vars[0].name : '' },
      { name: 'bereich', label: 'Welche Symbole', art: 'wahl', optionen: [['datei', 'Alle Symbole der Datei (' + E.symbole(a).length + ')'], ['seite', 'Symbole dieser Seite'], ['wahl', 'Nur das gewählte Symbol']], wert: 'datei' }], 'Übernehmen').then(los);
  });

  /* ---------- Schaubilder ---------- */
  function datenUrl(blob) { return new Promise(function (ok, nein) { var r = new FileReader(); r.onload = function () { ok(String(r.result).replace(/^data:[^;,]*/, 'data:image/png')); }; r.onerror = nein; r.readAsDataURL(blob); }); }
  function schaubildQs(a) { var l = []; for (var i = 1; i <= a.el.length; i++) { var g = R.grafikVon(a, i); if (g && g.feld === 'schaubild') l.push(i); } return l; }
  B.def('schaubild.farbenNachfuehren', function () { if (!LW.schaubild || !LW.schaubild.png) return 'Schaubilder (65) fehlen in dieser Fassung.'; var a = O() && O().analyse(); return a && schaubildQs(a).length ? true : 'Die Datei hat keine Schaubilder (Einfügen › Schaubild).'; }, function (arg) {
    var a = O().analyse(), vars = E.farbVariablen(a), hex = vars.filter(function (v) { return /^#[0-9a-fA-F]{6}$/.test(v.wert); });
    function los(r) {
      if (!r) return false;
      var doc = { farben: { akzent: r.akzent, flaeche: r.flaeche, text: r.text } }, qs = schaubildQs(O().analyse());
      return qs.reduce(function (p, q) {
        return p.then(function (src) {
          var a2 = Q().analysiere(src), g = R.grafikVon(a2, q);
          return LW.schaubild.png(g.daten, doc, g.b).then(function (x) { return datenUrl(x.blob); }).then(function (url) { var neu = R.grafikErsetzen(a2, q, url, 'schaubild', g.daten, g.alt, g.b); if (R.istFehler(neu)) throw new Error(neu.fehler); return neu; });
        });
      }, Promise.resolve(O().quelle())).then(function (src) { var ok = schreibe('Schaubildfarben', src); if (ok) toast(qs.length + (qs.length === 1 ? ' Schaubild' : ' Schaubilder') + ' neu gezeichnet.', 'ok'); return ok; });
    }
    if (arg && typeof arg === 'object') return los(arg);
    var opt = hex.map(function (v) { return [v.wert.toUpperCase(), v.name + ' (' + v.wert + ')']; }); if (!opt.length) { toast('Die Datei hat keine Farbvariablen (#RRGGBB) in :root.'); return false; }
    function w(i) { return opt[Math.min(i, opt.length - 1)][0]; }
    return B.formular('Schaubildfarben aus den Farben der Datei', [{ name: 'akzent', label: 'Akzent', art: 'wahl', optionen: opt, wert: w(0) }, { name: 'flaeche', label: 'Fläche', art: 'wahl', optionen: opt, wert: w(opt.length - 1) }, { name: 'text', label: 'Text', art: 'wahl', optionen: opt, wert: w(1) }], 'Neu zeichnen').then(los);
  });
  B.def('schaubild.dossier', function () { if (!LW.schaubildFormen || !LW.schaubildFormen.erzeuge || !LW.formen || !LW.formen.pfad) return 'Schaubilder aus Formen (65b) fehlen in dieser Fassung.'; return zielGrund(); }, function (arg) {
    var S = LW.schaubildFormen;
    function los(r) {
      if (!r) return false;
      var geo = S.erzeuge(r.art, { pal: r.pal, n: r.n != null && r.n !== '' ? +r.n : undefined, form: r.form, fuell: r.fuell, b: +r.b || 170 });
      var h = E.schaubildHtml(geo, LW.formen.pfad, LW.rahmenBloecke); if (R.istFehler(h)) return schreibe('Schaubild', h);
      return B.einsetzen(geo.name + ' (Schaubild)', h, 'nach');
    }
    if (arg && typeof arg === 'object') return los(arg);
    var V = S.VORLAGEN || [];
    return B.formular('Schaubild aus Formen einfügen (Texte bleiben im Original bearbeitbar)', [
      { name: 'art', label: 'Schaubild', art: 'wahl', optionen: V.map(function (v) { return [v.id, v.name]; }), wert: V[0] && V[0].id },
      { name: 'pal', label: 'Farbwelt', art: 'wahl', optionen: Object.keys(S.PALETTEN || { A: 1 }).map(function (k) { return [k, (S.PALETTEN[k] && S.PALETTEN[k].name) || k]; }), wert: 'A' },
      { name: 'n', label: 'Anzahl (leer = Vorgabe)', wert: '' },
      { name: 'form', label: 'Form', art: 'wahl', optionen: [['', 'wie Farbwelt'], ['eckig', 'eckig'], ['rund', 'rund'], ['pille', 'Pille']], wert: '' },
      { name: 'fuell', label: 'Füllung', art: 'wahl', optionen: [['', 'wie Farbwelt'], ['voll', 'voll'], ['hell', 'hell'], ['rand', 'nur Rand']], wert: '' },
      { name: 'b', label: 'Breite (mm)', wert: '170' }], 'Einfügen').then(los);
  });

  /* ---------- Kopf- und Fusszeile: Bearbeitungsmodus mit Kontextreiter, «Schliessen» beendet ihn ---------- */
  B.kfModus = false;
  function auf() { try { if (LW.bandO && LW.bandO.aktualisiere) LW.bandO.aktualisiere(); } catch (e) { /* weiter */ } }
  ['kopffuss.bearbeiten', 'fusszeile.bearbeiten', 'kopffuss.zeigen'].forEach(function (id) {
    var b = B.BEF[id]; if (!b) return; var tun = b.tun;
    b.tun = function (arg) { B.kfModus = true; auf(); return tun.apply(this, arguments); };
  });
  B.def('kopffuss.schliessen', function () { return B.kfModus ? true : 'Es ist keine Kopf- oder Fusszeile offen.'; }, function () { B.kfModus = false; auf(); toast('Kopf- und Fusszeile geschlossen.', 'ok'); return true; });
  LW.an && LW.an('ho-zu', function () { B.kfModus = false; });
  LW.an && LW.an('ho-offen', function () { B.kfModus = false; });
  /* Kontextreiter «Lernpfad und Symbole»: im Original-Modus gab es für lp.*, symbol.* und schaubild.* keinen Knopf (nur über Strg+K, und symbol.aendern ist dort versteckt) */
  (function reiterLp() {
    var T = LW.bandO_T, G = LW.bandO_G; if (!T || !G || !LW.BAND_O || !LW.BAND_O.kontext || LW.BAND_O.kontext.some(function (r) { return r.id === 'k-ho-lernpfad'; })) return;
    function K(b, kurz, sym, tipp) { return T({ b: b, kurz: kurz, sym: sym, gr: 'k', tipp: tipp }); }
    function da() { var a = B.an() && O() && O().analyse(); return !!(a && (E.lp(a) || E.symbole(a).length || schaubildQs(a).length)); }
    LW.BAND_O.kontext.push({ id: 'k-ho-lernpfad', name: 'Lernpfad und Symbole', kontext: true, wennDa: function () { return da(); }, gruppen: [
      G('ho-lp-seite', [T({ b: 'lp.seite.neu', gr: 'g', kurz: 'Neue Seite', sym: 'seite-plus', tipp: 'Neue Lernpfad-Seite aus Vorlage' }),
        { stapel: [K('lp.seite.eigenschaften', 'Eigenschaften', 'regler', 'Seite im Lernpfad: Zone und Beschriftung'), K('lp.zonen', 'Teile und Zonen', 'gliederung', 'Teile und Zonen bearbeiten')] }], { name: 'Seite', prio: 1 }),
      G('ho-lp-symbol', [{ stapel: [K('symbol.aendern', 'Symbol ändern', 'formen', 'Das gewählte Symbol durch ein anderes ersetzen'), K('symbol.farbenNachfuehren', 'Symbolfarben', 'palette', 'Symbolfarben an die Farben der Datei binden')] }], { name: 'Symbole', prio: 2 }),
      G('ho-lp-schaubild', [{ stapel: [K('schaubild.dossier', 'Schaubild einfügen', 'organigramm', 'Schaubild aus Formen einfügen (bearbeitbar)'), K('schaubild.farbenNachfuehren', 'Schaubildfarben', 'palette', 'Schaubilder in den Farben der Datei neu zeichnen')] }], { name: 'Schaubilder', prio: 3 })] });
  })();
  (function reiter() {
    var T = LW.bandO_T, G = LW.bandO_G; if (!T || !G || !LW.BAND_O || !LW.BAND_O.kontext || LW.BAND_O.kontext.some(function (r) { return r.id === 'k-ho-kopffuss'; })) return;
    function K(b, kurz, sym) { return T({ b: b, kurz: kurz, sym: sym, gr: 'k' }); }
    LW.BAND_O.kontext.push({ id: 'k-ho-kopffuss', name: 'Kopf- und Fusszeile', kontext: true, wennDa: function () { return B.an() && B.kfModus; }, gruppen: [
      G('ho-kf-bearb', [{ stapel: [K('kopffuss.bearbeiten', 'Kopfzeile', 'kopfzeile'), K('fusszeile.bearbeiten', 'Fusszeile', 'fusszeile'), K('kopffuss.seitenzahl', 'Seitenzahl', 'seitenzahl')] }], { name: 'Kopf und Fuss', prio: 1 }),
      G('ho-kf-zu', [T({ b: 'kopffuss.schliessen', gr: 'g', kurz: 'Schliessen', sym: 'schliessen', tipp: 'Kopf- und Fusszeile schliessen' })], { name: 'Schliessen', prio: 2 })] });
  })();
})();
