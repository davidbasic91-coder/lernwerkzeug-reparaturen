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
        var m = /^([a-z][a-z0-9]*)?(?:\.([A-Za-z_][\w-]*))?$/.exec(String(r.selektor).trim());
        if (!m || (!m[1] && !m[2]) || /^(html|body|head|style|script|svg|img)$/.test(m[1] || '')) return;
        dazu(String(r.selektor).trim(), m[1] || '', m[2] || '');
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
  FV.neu = function (a, q, name, eingabe) {
    name = String(name || '').trim();
    if (!/^[A-Za-z_][\w-]*$/.test(name)) return { fehler: 'name' };
    if (!a.el[q - 1]) return { fehler: 'wahl' };
    if (regelnVon(a, '.' + name).length || zaehle(a, '', name)) return { fehler: 'gibt-es' };
    var d = R.stilDekl(attr(a, q, 'style')), werte = {};
    Object.keys(d).forEach(function (k) { if (d[k] !== '') werte[k] = d[k]; });
    FELDER().forEach(function (f) { if (!eingabe || !(f.name in eingabe)) return; var v = String(eingabe[f.name] == null ? '' : eingabe[f.name]).trim(); if (v) werte[f.name] = v; else delete werte[f.name]; });
    var src = C().neueRegel(a, '.' + name); if (R.istFehler(src)) return src;
    var b = Q().analysiere(src), q2 = q + (b.el.length - a.el.length);
    if (Object.keys(werte).length) { src = setzeAlle(b, '.' + name, werte); if (R.istFehler(src)) return src; b = Q().analysiere(src); q2 = q + (b.el.length - a.el.length); }
    src = R.klasseUm(b, [q2], name); if (R.istFehler(src)) return src;
    b = Q().analysiere(src);
    if (attr(b, q2, 'style') != null) src = R.attrs(b, [q2], 'style', null);
    return src;
  };
  /* Löschen: Regeln mit genau diesem Selektor (auch in @media) weg, je mit dem Leerraum ihrer Zeile; bei Klasse: Klasse an allen Elementen weg */
  FV.loeschen = function (a, sel) {
    var rs = C().regeln(a).filter(function (r) { return r.bearbeitbar && String(r.selektor).trim() === sel; });
    var m = /^([a-z][a-z0-9]*)?(?:\.([A-Za-z_][\w-]*))?$/.exec(sel), kl = m && m[2];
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
      if (ok) toast('Neue Formatvorlage «.' + String(e.name).trim() + '»: Regel in der Datei, am gewählten Element angewendet.');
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
