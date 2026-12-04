/* nacht-cknoepfe2: W17 «Formatvorlagen» wie in Word (Auftrag Leitung 04.12., «alle Funktionen, wie Word, nie verkürzen»).
   Vorher (gemessen ls208): Der Knopf zeigte nur die Meldung «Die Stilregeln der Datei stehen in der Spalte rechts …», kein Bereich, keine Liste.
   Jetzt öffnet W17 den Bereich «Formatvorlagen» rechts in der Spalte der Hülle (nicht modal, wie der Aufgabenbereich in Word: Text wählen, Vorlage klicken):
     · Liste aller Vorlagen der Datei: Tags p, h1–h6 und jede CSS-Regel der Form «tag», «.klasse», «tag.klasse» (ohne @media), mit Vorschau und Zahl der Verwendungen;
       Filter «Benutzt» / «Alle».
     · Anwenden auf die Auswahl: Absatzvorlage (Tag oder Klasse) auf den Absatz, Zeichenvorlage (Klasse für span/a/b/…) auf die Markierung.
     · Ändern … : Schrift, Grösse, Schnitt, Stil, Farbe, Zeilenabstand, Abstand vor/nach, Einzug, Ausrichtung -> in die CSS-Regel der Datei (fehlt sie: neue Regel).
     · Neue Formatvorlage … aus der Auswahl: neue Regel «.name» mit der direkten Formatierung (style) des gewählten Elements, Klasse ans Element, style weg.
     · Löschen … : alle Regeln mit diesem Selektor; bei einer Klasse auch die Klasse an den Elementen (sie fallen auf ihre Grundvorlage zurück, wie in Word auf «Standard»).
   Jede Änderung ist ein Schritt (LW.hoOriginal.aendere), Rückgängig stellt die Datei Byte für Byte her. Braucht ein Skript der Datei eine Klasse, warnt 35p-j.
   Reine Hilfen (Tests): LW.hoFV.{ liste(a), werte(a, sel), aendern(a, sel, eingabe), neu(a, q, name, eingabe), loeschen(a, sel) } */
(function () {
  'use strict';
  var LW = window.LW, B = LW && LW.hoBand; if (!B || !B.rein) return;
  var R = B.rein, FV = LW.hoFV = {};
  function C() { return LW.hoCss; }
  function Q() { return LW.hoQuelle; }
  var ABSATZ_TAGS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'], ZEICHEN_TAGS = ['span', 'a', 'b', 'strong', 'i', 'em', 'mark', 'code', 'small', 'sub', 'sup', 'u', 's'];
  var NAMEN = { p: 'Standard', h1: 'Überschrift 1', h2: 'Überschrift 2', h3: 'Überschrift 3', h4: 'Überschrift 4', h5: 'Überschrift 5', h6: 'Überschrift 6' };
  function FELDER() { return R.VORLAGE_FELDER || []; }
  function attr(a, i, n) { return R.attr(a, i, n); }

  /* ---------- reine Logik ---------- */
  function regelnVon(a, sel) { return C().regeln(a).filter(function (r) { return !r.media && r.bearbeitbar && String(r.selektor).trim() === sel; }); }
  function zaehle(a, tag, kl) {
    var n = 0;
    a.el.forEach(function (e, i) {
      if (tag && e.tagName !== tag) return;
      if (kl && (' ' + String(attr(a, i + 1, 'class') || '').replace(/[\t\n\f\r]/g, ' ') + ' ').indexOf(' ' + kl + ' ') < 0) return;
      if (!tag && !kl) return;
      n++;
    });
    return n;
  }
  /* nacht-cknoepfe2 (Entscheid David über die Leitung): Eine neue Formatvorlage soll gegen eine spezifischere Regel der Datei wirken.
     Dazu wird ihr Selektor erhöht, nie !important (direkte Formatierung, style="…", muss wie in Word die Vorlage schlagen).
     Form: .name, wiederholt (.name.name…), und für ID-Gewicht :not(#lw-vorrang) je ID. Die Liste erkennt diese Form als Vorlage «.name». */
  var VORRANG = ':not(#lw-vorrang)';
  FV.zerlege = function (sel) {
    sel = String(sel || '').trim();
    var m = /^([a-z][a-z0-9]*)?(?:\.([A-Za-z_][\w-]*))?$/.exec(sel);
    if (m) return { tag: m[1] || '', klasse: m[2] || '', vorrang: false };
    m = /^\.([A-Za-z_][\w-]*)((?:\.[A-Za-z_][\w-]*)*)((?::not\(#lw-vorrang\))*)$/.exec(sel);
    if (m && (m[2] === '' || m[2].split('.').slice(1).every(function (x) { return x === m[1]; }))) return { tag: '', klasse: m[1], vorrang: true };
    return null;
  };
  function teile(liste) {   // Selektorliste an Kommas der obersten Ebene teilen
    var aus = [], t = '', tief = 0, qu = '';
    for (var i = 0; i < liste.length; i++) {
      var c = liste[i];
      if (qu) { t += c; if (c === '\\') { t += liste[++i] || ''; } else if (c === qu) qu = ''; continue; }
      if (c === '"' || c === "'") { qu = c; t += c; continue; }
      if (c === '(' || c === '[') tief++; else if (c === ')' || c === ']') tief--;
      if (c === ',' && tief === 0) { aus.push(t.trim()); t = ''; } else t += c;
    }
    if (t.trim()) aus.push(t.trim());
    return aus;
  }
  FV.teile = teile;
  /* Spezifität [a, b, c] eines Selektors (ohne Komma); :is/:not/:has = grösstes Argument, :where = 0 */
  FV.spezifitaet = function (sel) {
    var a = 0, b = 0, c = 0, s = String(sel || ''), i = 0;
    function plus(x) { a += x[0]; b += x[1]; c += x[2]; }
    function groesser(x, y) { return x[0] !== y[0] ? x[0] > y[0] : x[1] !== y[1] ? x[1] > y[1] : x[2] > y[2]; }
    function klammer(j) { var t = 1, k = j; while (k < s.length && t) { if (s[k] === '(') t++; else if (s[k] === ')') t--; k++; } return k; }
    while (i < s.length) {
      var ch = s[i];
      if (ch === '#') { a++; i++; while (i < s.length && /[\w-]/.test(s[i])) i++; continue; }
      if (ch === '.') { b++; i++; while (i < s.length && /[\w-]/.test(s[i])) i++; continue; }
      if (ch === '[') { b++; while (i < s.length && s[i] !== ']') i++; i++; continue; }
      if (ch === ':') {
        var el = s[i + 1] === ':'; i += el ? 2 : 1;
        var n0 = i; while (i < s.length && /[\w-]/.test(s[i])) i++;
        var nm = s.slice(n0, i).toLowerCase();
        if (el || /^(before|after|first-line|first-letter)$/.test(nm)) { c++; if (s[i] === '(') i = klammer(i + 1); continue; }
        if (s[i] === '(') {
          var e = klammer(i + 1), inn = s.slice(i + 1, e - 1); i = e;
          if (nm === 'where') continue;
          if (/^(is|not|has|matches|-webkit-any)$/.test(nm)) { var best = [0, 0, 0]; teile(inn).forEach(function (t) { var x = FV.spezifitaet(t); if (groesser(x, best)) best = x; }); plus(best); continue; }
          b++; continue;   // :nth-child(…) u. a.
        }
        b++; continue;
      }
      if (/[A-Za-z_]/.test(ch)) { c++; while (i < s.length && /[\w-]/.test(s[i])) i++; continue; }
      i++;   // *, Leerraum, Kombinatoren
    }
    return [a, b, c];
  };
  /* Für die Prüfung, ob eine Regel das Element (auch) treffen kann: Attribut- und Zustandsbedingungen weglassen (das Skript setzt z. B.
     aria-current erst zur Laufzeit). Das trifft eher zu viel als zu wenig: der Selektor wird dann höher als nötig, nie zu niedrig. */
  FV.lose = function (sel) {
    var s = String(sel || ''), aus = '', i = 0;
    if (/::|:(before|after|first-line|first-letter)\b/i.test(s)) return null;   // Pseudo-Elemente gestalten ein anderes Kästchen
    while (i < s.length) {
      var ch = s[i];
      if (ch === '[') { var t = 0; while (i < s.length) { if (s[i] === '[') t++; else if (s[i] === ']') { t--; if (!t) { i++; break; } } i++; } continue; }
      if (ch === ':') { i++; while (i < s.length && /[\w-]/.test(s[i])) i++; if (s[i] === '(') { var k = 1; i++; while (i < s.length && k) { if (s[i] === '(') k++; else if (s[i] === ')') k--; i++; } } continue; }
      aus += ch; i++;
    }
    var t = aus.trim().split(/(\s*[>+~]\s*|\s+)/);
    for (var j = 0; j < t.length; j += 2) if (!t[j]) t[j] = '*';   // Teil nur aus Bedingungen: jedes Element
    return t.join('') || '*';
  };
  function gleicheEig(x, y) { x = String(x).toLowerCase(); y = String(y).toLowerCase(); return x === y || x.indexOf(y + '-') === 0 || y.indexOf(x + '-') === 0; }
  /* Regeln der Datei, die das Element treffen und eine der Eigenschaften setzen: [{ selektor, spez, wichtig:[namen] }].
     passt(selektor) prüft am Element (im Browser über DOMParser der Quelle, siehe passtFuer). */
  FV.konkurrenz = function (a, props, passt) {
    var aus = [];
    try {
      C().regeln(a).forEach(function (r) {
        var eig = (r.eigenschaften || []).filter(function (p) { return props.some(function (k) { return gleicheEig(p.name, k); }); });
        if (!eig.length) return;
        teile(String(r.selektor || '')).forEach(function (t) {
          var l = FV.lose(t); if (!l) return;
          var ok = false; try { ok = passt(l); } catch (e) { ok = false; }
          if (ok) aus.push({ selektor: t, spez: FV.spezifitaet(t), wichtig: eig.filter(function (p) { return p.wichtig; }).map(function (p) { return p.name; }) });
        });
      });
    } catch (e) { /* keine Regeln */ }
    return aus;
  };
  FV.vorrangSel = function (name, konk) {
    var m = [0, 0, 0];
    (konk || []).forEach(function (k) { var x = k.spez; if (x[0] > m[0] || (x[0] === m[0] && (x[1] > m[1] || (x[1] === m[1] && x[2] > m[2])))) m = x; });
    if (!m[0] && !m[1]) return '.' + name;   // nur Tags: eine Klasse genügt
    var sel = '', k;
    for (k = 0; k < m[1] + 1; k++) sel += '.' + name;
    for (k = 0; k < m[0]; k++) sel += VORRANG;
    return sel;
  };
  /* Im Browser: Element q der Quelle über DOMParser finden (Kennzeichen-Attribut in einer Kopie) und Selektoren daran prüfen */
  FV.passtFuer = function (a, q) {
    if (typeof DOMParser === 'undefined') return null;
    var src = Q().setzeAttribut(a, q, 'data-lw-fv-ziel', '1'); if (typeof src !== 'string') return null;
    var d = new DOMParser().parseFromString(src, 'text/html'), e = d.querySelector('[data-lw-fv-ziel]');
    if (!e) return null;
    return function (sel) { return e.matches(sel); };
  };
  FV.liste = function (a) {
    var g = {}, aus = [];
    function dazu(sel, tag, kl) {
      if (g[sel]) return; g[sel] = 1;
      var art = !kl ? (ABSATZ_TAGS.indexOf(tag) >= 0 ? 'absatz' : 'element') : (ZEICHEN_TAGS.indexOf(tag) >= 0 ? 'zeichen' : 'absatz');
      var w = FV.werte(a, sel);
      aus.push({ sel: sel, tag: tag || '', klasse: kl || '', art: art, name: kl ? '.' + kl + (tag ? ' (' + tag + ')' : '') : (NAMEN[tag] ? NAMEN[tag] + ' (' + tag + ')' : tag),
        benutzt: zaehle(a, tag, kl), regel: w.regel, werte: w.werte });
    }
    ABSATZ_TAGS.forEach(function (t) { dazu(t, t, ''); });
    try {
      C().regeln(a).forEach(function (r) {
        if (r.media || !r.bearbeitbar) return;
        var z = FV.zerlege(r.selektor);   // nacht-cknoepfe2: auch die erhöhte Form .name.name:not(#lw-vorrang)
        if (!z || (!z.tag && !z.klasse) || /^(html|body|head|style|script|svg|img)$/.test(z.tag)) return;
        dazu(String(r.selektor).trim(), z.tag, z.klasse);
      });
    } catch (e) { /* keine Regeln */ }
    return aus;
  };
  FV.werte = function (a, sel) {
    var w = {}, rs = regelnVon(a, sel);
    FELDER().forEach(function (f) { w[f.name] = ''; });
    rs.forEach(function (r) { (r.eigenschaften || []).forEach(function (p) { var k = String(p.name).toLowerCase(); if (k in w) w[k] = p.wert + (p.wichtig ? ' !important' : ''); }); });
    return { regel: rs.length ? rs[rs.length - 1].nr : 0, werte: w };
  };
  function setzeAlle(a, sel, werte) {   // werte {name: wert|null} in die (letzte) Regel mit sel; fehlt sie, neue Regel
    var src = a.src, b = a, rs = regelnVon(a, sel);
    if (!rs.length) { src = C().neueRegel(a, sel); if (R.istFehler(src)) return src; b = Q().analysiere(src); rs = regelnVon(b, sel); if (!rs.length) return { fehler: 'art' }; }
    var nr = rs[rs.length - 1].nr, namen = Object.keys(werte);
    for (var i = 0; i < namen.length; i++) {
      var r = C().setze(b, nr, namen[i], werte[namen[i]]); if (R.istFehler(r)) return r;
      if (r !== src) { src = r; b = Q().analysiere(src); }
    }
    return src;
  }
  FV.aendern = function (a, sel, eingabe) {
    var alt = FV.werte(a, sel).werte, werte = {}, n = 0;
    FELDER().forEach(function (f) {
      if (!eingabe || !(f.name in eingabe)) return;
      var neu = String(eingabe[f.name] == null ? '' : eingabe[f.name]).trim(), vor = String(alt[f.name] || '').trim();
      if (neu === vor) return;
      if (neu === '') { if (vor !== '') { werte[f.name] = null; n++; } return; }
      werte[f.name] = neu; n++;
    });
    if (!n) return a.src;
    return setzeAlle(a, sel, werte);
  };
  /* Neue Vorlage aus dem Element q: Regel «.name» mit eingabe (Formularwerte) und den übrigen Deklarationen des style-Attributs; Klasse ans Element; style weg */
  FV.neu = function (a, q, name, eingabe, passt) {   // passt: Prüfer für Selektoren am Element (nacht-cknoepfe2); fehlt er, im Browser über DOMParser
    name = String(name || '').trim();
    if (!/^[A-Za-z_][\w-]*$/.test(name)) return { fehler: 'name' };
    if (!a.el[q - 1]) return { fehler: 'wahl' };
    if (regelnVon(a, '.' + name).length || zaehle(a, '', name) || FV.liste(a).some(function (v) { return v.klasse === name; })) return { fehler: 'gibt-es' };
    var d = R.stilDekl(attr(a, q, 'style')), werte = {};
    Object.keys(d).forEach(function (k) { if (d[k] !== '') werte[k] = d[k]; });
    FELDER().forEach(function (f) { if (!eingabe || !(f.name in eingabe)) return; var v = String(eingabe[f.name] == null ? '' : eingabe[f.name]).trim(); if (v) werte[f.name] = v; else delete werte[f.name]; });
    /* nacht-cknoepfe2: Selektor so hoch, dass er spezifischere Regeln der Datei für dieselben Eigenschaften schlägt (kein !important) */
    var pr = passt || FV.passtFuer(a, q), konk = pr ? FV.konkurrenz(a, Object.keys(werte), pr) : [], sel = FV.vorrangSel(name, konk);
    FV.zuletzt = { selektor: sel, konkurrenz: konk };
    var src = C().neueRegel(a, sel); if (R.istFehler(src)) return src;
    var b = Q().analysiere(src), q2 = q + (b.el.length - a.el.length);
    if (Object.keys(werte).length) { src = setzeAlle(b, sel, werte); if (R.istFehler(src)) return src; b = Q().analysiere(src); q2 = q + (b.el.length - a.el.length); }
    src = R.klasseUm(b, [q2], name); if (R.istFehler(src)) return src;
    b = Q().analysiere(src);
    if (attr(b, q2, 'style') != null) src = R.attrs(b, [q2], 'style', null);
    return src;
  };
  /* Löschen: Regeln mit genau diesem Selektor (auch in @media) weg, je mit dem Leerraum ihrer Zeile; bei Klasse: Klasse an allen Elementen weg */
  FV.loeschen = function (a, sel) {
    var rs = C().regeln(a).filter(function (r) { return r.bearbeitbar && String(r.selektor).trim() === sel; });
    var z = FV.zerlege(sel), m = z ? [sel, z.tag, z.klasse] : null, kl = m && m[2];   // nacht-cknoepfe2: auch .name.name:not(#lw-vorrang)
    if (!rs.length && !kl) return { fehler: 'leer' };
    var src = a.src;
    rs.slice().sort(function (x, y) { return y.s - x.s; }).forEach(function (r) {
      var s = r.s, e = r.e, ls = src.lastIndexOf('\n', s - 1) + 1, le = src.indexOf('\n', e);
      if (/^[ \t]*$/.test(src.slice(ls, s)) && (le < 0 ? /^[ \t]*$/.test(src.slice(e)) : /^[ \t\r]*$/.test(src.slice(e, le)))) { s = ls; e = le < 0 ? src.length : le + 1; }
      src = src.slice(0, s) + src.slice(e);
    });
    if (kl) {
      var b = Q().analysiere(src), qs = [];
      b.el.forEach(function (n, i) { if ((!m[1] || n.tagName === m[1]) && (' ' + String(attr(b, i + 1, 'class') || '').replace(/[\t\n\f\r]/g, ' ') + ' ').indexOf(' ' + kl + ' ') >= 0) qs.push(i + 1); });
      if (qs.length) src = R.klasseUm(b, qs, kl);
    }
    return src;
  };

  /* ---------- Oberfläche ---------- */
  if (!B.def || !LW.ui) return;
  var ui = LW.ui, el = ui.el;
  function O() { return LW.hoOriginal; }
  function wq() { return B.wq ? B.wq() : 0; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  var FEHLER = { name: 'Der Name taugt nicht: Buchstaben, Ziffern, - und _, am Anfang ein Buchstabe.', 'gibt-es': 'Eine Vorlage mit diesem Namen gibt es schon.', wahl: 'Zuerst einen Absatz oder ein Element anklicken.',
    leer: 'Diese Vorlage hat keine Regel in der Datei; es gibt nichts zu löschen.', wert: 'Ein Wert ist ungültig (keine Klammern { } ; und keine Kommentare).', selektor: 'Der Name taugt nicht als CSS-Selektor.', art: 'Das ging bei dieser Vorlage nicht.' };
  function fehlerText(f) { return FEHLER[f.fehler] || (O().fehlerText ? O().fehlerText(f) : 'Das ging nicht.'); }
  function schreibe(titel, neu) {
    if (neu && neu.fehler) { toast(fehlerText(neu)); return false; }
    if (neu === O().quelle()) { toast('Nichts geändert.'); return false; }
    var a = O().analyse();
    return B.schreibe(titel, neu, B.wahlVerschoben ? B.wahlVerschoben(a, neu) : undefined);
  }
  function jetzt(v) {
    var j = B.vorlageJetzt ? B.vorlageJetzt() : null; if (!j) return false;
    if (v.klasse) return j.klassen.indexOf(v.klasse) >= 0 && (!v.tag || v.tag === j.tag);
    return v.tag === j.tag;
  }
  FV.anwenden = function (v) {
    if (v.art === 'element') { toast('«' + v.sel + '» ist die Vorlage aller <' + v.tag + '>-Elemente. Anwenden ginge nur durch Umbauen; «Ändern …» wirkt auf alle.'); return false; }
    if (v.art === 'zeichen') return B.fuehre('zeichenvorlage.setzen', 'klasse:' + v.klasse);
    if (!wq() && !(B.sel && B.sel.q)) { toast(FEHLER.wahl); return false; }
    if (jetzt(v)) { toast('Das Element hat diese Vorlage schon.'); return false; }
    if (v.klasse && v.tag && ABSATZ_TAGS.indexOf(v.tag) >= 0) {   // «p.merk»: Tag und Klasse
      var r = B.fuehre('vorlage.setzen', 'tag:' + v.tag);
      return Promise.resolve(r).then(function () { return B.fuehre('vorlage.setzen', 'klasse:' + v.klasse); });
    }
    return B.fuehre('vorlage.setzen', v.klasse ? 'klasse:' + v.klasse : 'tag:' + v.tag);
  };
  function felder(werte) { return FELDER().map(function (f) { return { name: f.name, label: f.label, art: 'text', wert: werte[f.name] || '' }; }); }
  FV.aendernDialog = function (sel) {
    var a = O().analyse(), w = FV.werte(a, sel);
    return B.formular('Formatvorlage ändern: ' + sel + (w.regel ? '' : ' (neue Regel)'), felder(w.werte), 'Vorlage ändern').then(function (e) {
      if (!e) return false;
      var b = O().analyse(), neu = FV.aendern(b, sel, e);
      if (neu === b.src) { toast('Nichts geändert.'); return true; }
      var ok = schreibe('Formatvorlage ändern: ' + sel, neu);
      if (ok) toast('Die Regel «' + sel + '» ist geändert; sie gilt für alle Elemente mit dieser Vorlage.');
      return ok;
    });
  };
  FV.neuDialog = function () {
    var q = wq(); if (!q) { toast(FEHLER.wahl); return Promise.resolve(false); }
    var a = O().analyse(), d = R.stilDekl(attr(a, q, 'style')), w = {}; FELDER().forEach(function (f) { w[f.name] = d[f.name] || ''; });
    var f = [{ name: 'name', label: 'Name der neuen Vorlage (wird Klasse, z. B. merksatz)', art: 'text', wert: '' }].concat(felder(w));
    return B.formular('Neue Formatvorlage aus der Auswahl (' + a.el[q - 1].tagName + ')', f, 'Vorlage anlegen').then(function (e) {
      if (!e) return false;
      var b = O().analyse(), q2 = wq() || q, neu = FV.neu(b, q2, e.name, e);
      var ok = schreibe('Neue Formatvorlage .' + String(e.name).trim(), neu);
      if (ok) {   // nacht-cknoepfe2: erhöhter Selektor und Eigenschaften, die die Datei mit !important festhält, benennen
        var z = FV.zuletzt || {}, hoch = z.selektor && z.selektor !== '.' + String(e.name).trim(), w = [];
        (z.konkurrenz || []).forEach(function (k) { k.wichtig.forEach(function (n) { if (w.indexOf(n) < 0) w.push(n); }); });
        toast('Neue Formatvorlage «.' + String(e.name).trim() + '»: Regel in der Datei, am gewählten Element angewendet.' +
          (hoch ? ' Der Selektor ist «' + z.selektor + '», damit er gegen die spezifischere Regel der Datei wirkt.' : '') +
          (w.length ? ' Die Datei hält ' + w.join(', ') + ' mit !important fest; dagegen wirkt die Vorlage nicht.' : ''));
      }
      return ok;
    });
  };
  FV.loeschenDialog = function (sel) {
    var a = O().analyse(), v = FV.liste(a).filter(function (x) { return x.sel === sel; })[0];
    var text = 'Die Formatvorlage «' + sel + '» wird gelöscht: ' + (v && v.regel ? 'ihre Regel in der Datei' : 'keine Regel vorhanden') +
      (v && v.klasse ? ' und die Klasse an ' + v.benutzt + (v.benutzt === 1 ? ' Element' : ' Elementen') + ' (sie fallen auf ihre Grundvorlage zurück)' : v && v.benutzt ? '; die ' + v.benutzt + ' <' + v.tag + '>-Elemente bleiben und nehmen die Gestaltung des Browsers' : '') + '. Rückgängig holt alles zurück.';
    return ui.frage('Formatvorlage löschen', text, 'Löschen', 'gefahr').then(function (ja) {
      if (!ja) return false;
      var ok = schreibe('Formatvorlage löschen: ' + sel, FV.loeschen(O().analyse(), sel));
      if (ok) toast('Formatvorlage «' + sel + '» gelöscht.');
      return ok;
    });
  };

  /* Bereich rechts (ersetzt den Abschnitt «Formatvorlagen» aus 35p-i) */
  var nurBenutzt = false;
  function vorschau(v) {
    var w = v.werte || {}, s = [];
    if (w.color && !/var\(/.test(w.color)) s.push('color:' + w.color.replace(/!important/, ''));
    if (/bold|[6-9]00/.test(w['font-weight'] || '') || /^h[1-6]$/.test(v.tag)) s.push('font-weight:700');
    if (/italic/.test(w['font-style'] || '')) s.push('font-style:italic');
    return s.join(';');
  }
  function bereich(a, q) {
    var PI = LW.hoPI; if (PI && PI.aktuell && PI.aktuell() !== 'formate') return null;
    var l = FV.liste(a), gezeigt = l.filter(function (v) { return !nurBenutzt || v.benutzt || jetzt(v); });
    var liste = el('ul', { class: 'lw-ho-liste', 'aria-label': 'Formatvorlagen', 'data-ho': 'fv-liste' });
    gezeigt.forEach(function (v) {
      var k = ui.knopf((jetzt(v) ? '✓ ' : '') + v.name, 'ghost', function () { FV.anwenden(v); });
      k.setAttribute('data-ho', 'fv-anwenden'); k.setAttribute('title', (v.art === 'zeichen' ? 'Zeichenvorlage: auf die Markierung' : v.art === 'element' ? 'Vorlage aller <' + v.tag + '>' : 'Absatzvorlage: auf den Absatz') + ' · ' + v.benutzt + '× benutzt');
      var st = vorschau(v); if (st) k.setAttribute('style', st);
      var kA = ui.knopf('Ändern …', 'klein', function () { FV.aendernDialog(v.sel); }); kA.setAttribute('data-ho', 'fv-aendern');
      var kL = ui.knopf('Löschen …', 'klein', function () { FV.loeschenDialog(v.sel); }); kL.setAttribute('data-ho', 'fv-loeschen');
      liste.appendChild(el('li', { 'data-sel': v.sel, 'data-art': v.art }, [k, el('span', { class: 'lw-text-leise', text: v.benutzt + '×' }), kA, kL]));
    });
    var filter = el('div', { class: 'lw-ho-knoepfe' }, [
      ui.knopf((nurBenutzt ? '✓ ' : '') + 'Benutzt', 'klein', function () { nurBenutzt = true; LW.hoPanel.neu(); }),
      ui.knopf((nurBenutzt ? '' : '✓ ') + 'Alle (' + l.length + ')', 'klein', function () { nurBenutzt = false; LW.hoPanel.neu(); })]);
    var kNeu = ui.knopf('Neue Formatvorlage …', 'ghost', function () { FV.neuDialog(); }); kNeu.setAttribute('data-ho', 'fv-neu');
    var j = B.vorlageJetzt ? B.vorlageJetzt() : null;
    return el('section', { class: 'lw-ho-abschnitt', 'data-b': 'formate', 'aria-label': 'Formatvorlagen', 'data-ho': 'fv-bereich' }, [
      el('h3', { text: 'Formatvorlagen' }),
      el('p', { class: 'lw-ho-leer', text: q ? 'Klick auf einen Namen wendet die Vorlage an (Absatzvorlage auf den Absatz, Zeichenvorlage auf die Markierung). Jetzt: ' + (j ? j.tag + (j.klassen.length ? '.' + j.klassen.join('.') : '') + (j.stil ? ' + direkte Formatierung' : '') : '–') : 'Zuerst Text oder ein Element anklicken; dann wendet ein Klick die Vorlage an.' }),
      el('div', { class: 'lw-ho-knoepfe' }, [kNeu, ui.knopf('Abweichung entfernen', 'ghost', function () { B.fuehre('vorlage.abweichungen-loeschen'); }),
        ui.knopf('Vorlage aus Element neu definieren', 'ghost', function () { B.fuehre('vorlage.neu-definieren'); })]),
      filter, liste]);   // Knöpfe über der Liste: die Liste ist lang (ls208: 266 Vorlagen)
  }
  if (LW.hoPanel && LW.hoPanel.abschnitt) LW.hoPanel.abschnitt('pi-formate', function (a, q) { return bereich(a, q || 0); });

  /* W17 und «Zeichenvorlagen verwalten»: Bereich öffnen */
  function oeffne() {
    var PI = LW.hoPI; if (!PI || !PI.zeige) { toast('Der Bereich rechts fehlt in dieser Fassung.'); return false; }
    PI.zeige('formate');
    setTimeout(function () {
      var s = document.querySelector('[data-ho=fv-bereich]');
      if (s) { try { s.scrollIntoView({ block: 'start' }); } catch (e) { /* egal */ } var k = s.querySelector('button'); if (k) k.focus(); }
    }, 300);
    return true;
  }
  B.def('vorlagen.verwalten', function () { return LW.hoCss ? true : 'Stilregeln (35j) fehlen.'; }, oeffne);
  B.def('zeichenvorlagen.verwalten', function () { return LW.hoCss ? true : 'Stilregeln (35j) fehlen.'; }, oeffne);
  B.def('vorlage.neu', function () { return wq() ? true : FEHLER.wahl; }, function () { return FV.neuDialog(); });
  B.def('vorlage.loeschen', function () { return true; }, function (sel) { return sel ? FV.loeschenDialog(String(sel)) : (oeffne(), true); });
})();
