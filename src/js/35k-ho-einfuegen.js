/* == 35k-ho-einfuegen.js: Neue Elemente ins HTML-Original einfügen (BAUPLAN Task 4.3, D13) ==
   Besitzer: Craft (Zweig craft-ho-ansicht). Abschnitt «Einfügen» im Element-Panel (35f): Absatz, Überschrift h2–h4, Liste, Tabelle (Zeilen × Spalten),
   Bild (Datei -> data:), Trennlinie, HTML aus der Zwischenablage (geprüft mit parse5). Ort: nach / vor dem gewählten Element, am Anfang / am Ende darin
   (Void- und Rohtext-Elemente wie script, style, textarea, title, noscript, select nur vor/nach). Klasse: Vorschlag vom nächsten Element gleicher Art (z. B. p.ww-p im Lernpfad), damit das Design der Datei greift.
   Die Quelle ändert sich nur über LW.hoQuelle.fuegeEin; bei Bauart A folgt der Umbruch (D5) im selben Rückgängig-Schritt.
   Reine Hilfen (Tests): LW.hoEinfuegen.{ html(art, { klasse, zeilen, spalten, src, alt }), vorschlag(a, q, tag, wo), pruefeHtml(text) -> { ok, fehler[] },
   setze(a, q, html, wo) -> { src, stelle } | { fehler } }. */
(function () {
  'use strict';
  var ui = LW.ui, el = ui.el;
  var K = LW.hoEinfuegen = {};
  function O() { return LW.hoOriginal; }
  function Q() { return LW.hoQuelle; }

  var ARTEN = [
    { art: 'p', titel: 'Absatz', tag: 'p' }, { art: 'h2', titel: 'Überschrift 2', tag: 'h2' }, { art: 'h3', titel: 'Überschrift 3', tag: 'h3' },
    { art: 'h4', titel: 'Überschrift 4', tag: 'h4' }, { art: 'ul', titel: 'Liste', tag: 'ul' }, { art: 'table', titel: 'Tabelle', tag: 'table' },
    { art: 'img', titel: 'Bild', tag: 'img' }, { art: 'hr', titel: 'Trennlinie', tag: 'hr' }, { art: 'html', titel: 'HTML aus der Zwischenablage', tag: null }
  ];
  K.arten = ARTEN;
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1, param: 1 };
  var ROHTEXT = { textarea: 1, title: 1, noscript: 1, xmp: 1, iframe: 1, noembed: 1, noframes: 1, plaintext: 1, select: 1, option: 1, optgroup: 1 };
  /* Elemente, in die man nichts hineinsetzt (nur vor/nach): Void und Rohtext. Gibt '' oder den Fehlernamen zurück. */
  function nurAussen(n) {
    if (!n) return '';
    if (VOID[n.tagName]) return 'void';
    if (n.tagName === 'script' || n.tagName === 'style' || (ROHTEXT[n.tagName] && n.namespaceURI === 'http://www.w3.org/1999/xhtml')) return 'rohtext';
    return '';
  }
  K.nurAussen = nurAussen;
  function escA(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  function escT(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function kl(k) { k = String(k || '').replace(/\s+/g, ' ').trim(); return k ? ' class="' + escA(k) + '"' : ''; }

  K.html = function (art, o) {
    o = o || {};
    var c = kl(o.klasse);
    switch (art) {
      case 'p': return '<p' + c + '>Neuer Absatz</p>';
      case 'h2': case 'h3': case 'h4': return '<' + art + c + '>Neue Überschrift</' + art + '>';
      case 'ul': return '<ul' + c + '><li>Punkt</li></ul>';
      case 'hr': return '<hr' + c + '>';
      case 'img': return '<img' + c + ' src="' + escA(o.src || '') + '" alt="' + escA(o.alt || '') + '">';
      case 'table': {
        var z = Math.max(1, Math.min(50, o.zeilen | 0 || 2)), s = Math.max(1, Math.min(20, o.spalten | 0 || 2)), h = '<table' + c + '>';
        for (var i = 0; i < z; i++) { h += '<tr>'; for (var j = 0; j < s; j++) h += '<td>&nbsp;</td>'; h += '</tr>'; }
        return h + '</table>';
      }
    }
    return '';
  };

  /* Klasse vom nächsten Element gleicher Art: zuerst unter den Geschwistern am Ort (nächstes zuerst), dann in der ganzen Datei */
  function attr(n, name) { var l = (n && n.attrs) || []; for (var i = 0; i < l.length; i++) if (l[i].name === name) return l[i].value; return null; }
  K.vorschlag = function (a, q, tag, wo) {
    if (!tag) return '';
    var n = q ? a.el[q - 1] : null, ort = !n ? null : (wo === 'anfang' || wo === 'ende') ? n : n.parentNode;
    var kinder = ort ? ((ort.content && ort.content.childNodes) || ort.childNodes || []).filter(function (k) { return !!k.tagName; }) : [];
    var mitte = n ? kinder.indexOf(n) : -1, best = null, abst = 1e9;
    kinder.forEach(function (k, i) {
      if (k.tagName !== tag || attr(k, 'class') == null) return;
      var d = mitte < 0 ? (wo === 'anfang' ? i : kinder.length - i) : Math.abs(i - mitte);
      if (d < abst) { abst = d; best = k; }
    });
    if (best) return attr(best, 'class').replace(/\s+/g, ' ').trim();
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === tag && attr(a.el[i], 'class')) return attr(a.el[i], 'class').replace(/\s+/g, ' ').trim();
    return '';
  };

  /* HTML aus der Zwischenablage: muss ohne Fehler als Ausschnitt lesbar sein; nichts Ausführbares */
  /* nacht/ablehnungen, Nr. 56 (David, Weg A): Ausführbares (script, iframe, object, embed, frame, base, meta, link, on*-Attribute, javascript:, data:text/html)
     ist kein Fehler mehr, sondern eine Warnung: { ok:false, nurAktiv:true, aktiv:[…] }. Wer einfügt, fragt mit K.freigabe() «trotzdem einfügen?»;
     Ja fügt alles unverändert ein, Abbrechen fügt nichts ein. Es wird nie still etwas entfernt. */
  K.pruefeHtml = function (text) {
    var fehler = [], aktiv = [], f;
    text = String(text || '');
    if (!text.trim()) return { ok: false, fehler: ['Der Text ist leer.'] };
    try { f = window.parse5.parseFragment(text, { sourceCodeLocationInfo: true }); }
    catch (e) { return { ok: false, fehler: ['Der Text lässt sich nicht als HTML lesen.'] }; }
    /* Aufbau prüfen mit den Positionen von parse5 (das gebündelte parse5 meldet Fehler nicht über onParseError, gemessen):
       jedes Endtag im Text gehört zu einem Element; jedes Element ohne Endtag darf es weglassen (Void oder optionales Endtag). */
    var elemente = 0, endtags = {}, OPTIONAL = { p: 1, li: 1, dt: 1, dd: 1, tr: 1, td: 1, th: 1, option: 1, optgroup: 1, tbody: 1, thead: 1, tfoot: 1, colgroup: 1, caption: 1, rt: 1, rp: 1, html: 1, head: 1, body: 1 };
    (function lauf(n) {
      ((n.content && n.content.childNodes) || n.childNodes || []).forEach(function (k) {
        if (!k.tagName) return;
        var L = k.sourceCodeLocation;
        if (L && L.endTag) endtags[L.endTag.startOffset] = 1;
        if (L && L.startTag && !L.endTag && !VOID[k.tagName] && !OPTIONAL[k.tagName] && text.charAt(L.startTag.endOffset - 2) !== '/' && fehler.length < 5) fehler.push('HTML-Fehler: «<' + k.tagName + '>» wird nicht geschlossen.');
        lauf(k);
      });
    })(f);
    var roh = /<(script|style|textarea|title)\b[\s\S]*?<\/\1\s*>/gi, ohneRoh = text.replace(roh, function (m) { return new Array(m.length + 1).join(' '); }), re = /<\/([A-Za-z][^\t\n\f\r \/>]*)/g, m;
    while ((m = re.exec(ohneRoh))) if (!endtags[m.index] && fehler.length < 5) fehler.push('HTML-Fehler: «</' + m[1] + '>» ohne passenden Anfang (Zeichen ' + m.index + ').');
    (function lauf(n) {
      ((n.content && n.content.childNodes) || n.childNodes || []).forEach(function (k) {
        if (!k.tagName) return;
        elemente++;
        if (/^(script|iframe|object|embed|frame|frameset|base|meta|link)$/.test(k.tagName)) aktiv.push('«<' + k.tagName + '>»');
        (k.attrs || []).forEach(function (x) {
          if (/^on/i.test(x.name)) aktiv.push('das Attribut «' + x.name + '» (Skript)');
          var wert = String(x.value).replace(/[\u0000-\u001f\ufffd]/g, '').replace(/^\s+/, '');   // parse5 hat Entitäten schon aufgelöst; Tab/LF/CR/Steuerzeichen ignoriert der Browser im Schema
          if (/^(javascript|vbscript):/i.test(wert)) aktiv.push('ein Link mit «' + wert.split(':')[0].toLowerCase() + ':»');
          else if (/^data:\s*text\/html/i.test(wert)) aktiv.push('ein Wert mit «data:text/html»');
        });
        lauf(k);
      });
    })(f);
    if (!elemente) fehler.push('Der Text enthält kein Element.');
    aktiv = aktiv.filter(function (v, i) { return aktiv.indexOf(v) === i; });
    if (fehler.length || !aktiv.length) return { ok: !fehler.length, fehler: fehler, aktiv: aktiv };
    return { ok: false, nurAktiv: true, aktiv: aktiv, fehler: ['Enthält ' + aktiv.join(', ') + '.'] };
  };
  K.FRAGE = 'Enthält Skript/iframe, trotzdem einfügen?';
  /* Promise<true|false>: true = einfügen. Mit echten Fehlern (HTML-Fehler, leer) false; nur Ausführbares → Rückfrage. */
  K.freigabe = function (p) {
    if (!p || p.ok !== false) return Promise.resolve(true);
    if (!p.nurAktiv) return Promise.resolve(false);
    var fr = LW.ui && LW.ui.frage;
    if (!fr) return Promise.resolve(false);
    return Promise.resolve(fr(K.FRAGE, 'Der Ausschnitt enthält ' + p.aktiv.join(', ') + '. Das wird unverändert eingefügt und kann in der Datei ausgeführt werden. «Abbrechen» fügt nichts ein.', 'Trotzdem einfügen', 'sperre')).then(function (ja) { return ja === true; });
  };

  var AUSWAHL = { select: { option: 1, optgroup: 1 }, optgroup: { option: 1 } };
  function nurErlaubt(html, erlaubt) {   // oberste Ebene: nur erlaubte Elemente, Leerraum und Kommentare
    var f; try { f = window.parse5.parseFragment(String(html)); } catch (e) { return false; }
    return f.childNodes.every(function (k) { return k.nodeName === '#comment' || (k.nodeName === '#text' ? !/[^\t\n\f\r ]/.test(k.value) : !!erlaubt[k.tagName]); });
  }
  /* Einfügen in die Quelle: { src, stelle } (stelle = Beginn des neuen Elements in src) oder { fehler } */
  K.setze = function (a, q, html, wo) {
    var n = a.el[q - 1];
    if (!n) return { fehler: 'ort' };
    /* Void und Rohtext (Inhalt ist Text, kein HTML: ein <p> darin landete im CSS/Skript): nur vor/nach */
    if ((wo === 'anfang' || wo === 'ende') && nurAussen(n)) return { fehler: nurAussen(n) };
    /* A3-4b: neben <option>/<optgroup> (Eltern <select>/<optgroup>) nur, was dort gültig ist; sonst schiebt der Parser es weg oder verwirft es */
    var eltern = (wo === 'vor' || wo === 'nach') && n.parentNode, erlaubt = eltern && eltern.namespaceURI === 'http://www.w3.org/1999/xhtml' && AUSWAHL[eltern.tagName];
    if (erlaubt && !nurErlaubt(html, erlaubt)) return { fehler: 'auswahl' };
    var nl = a.zeilenende || '\n', vorne = wo === 'nach' ? nl : '', hinten = wo === 'vor' ? nl : '';
    var r = Q().fuegeEin(a, q, vorne + html + hinten, wo);
    if (typeof r !== 'string') return r;
    /* Lage aus der Einfügestelle selbst (Probe mit einer Marke, die in der Quelle nicht vorkommt), nicht per Textvergleich: bei gleichem Nachbarelement ist der Unterschied zweideutig */
    var marke = '\uE000', k = 0;
    while (a.src.indexOf(marke) >= 0 && k++ < 50) marke += '\uE001';
    var pr = Q().fuegeEin(a, q, marke, wo);
    if (typeof pr !== 'string') return pr;
    return { src: r, stelle: pr.indexOf(marke) + vorne.length };
  };

  function einfuegen(art, wo, klasse, extra) {
    extra = extra || {};   // nacht/gesamt (Leitung): Bandknopf «Tabelle» rief ohne extra auf -> TypeError 'zeilen'
    var a = O().analyse(), w = O().wahl(), q = w && w.q;
    if (!q) { ui.toast('Wähle zuerst ein Element, neben oder in dem eingefügt werden soll.', 'hinweis'); return; }
    var html = art === 'html' ? extra.html : K.html(art, { klasse: klasse, zeilen: extra.zeilen, spalten: extra.spalten, src: extra.src, alt: extra.alt });
    var r = K.setze(a, q, html, wo);
    if (r.fehler) { ui.toast(r.fehler === 'rohtext' ? 'In diesem Element (Skript, Stil, Textfeld, Auswahl) steht kein HTML. Wähle «vor» oder «nach dem Element».' : r.fehler === 'auswahl' ? 'Neben einer Option einer Auswahlliste stehen nur weitere Optionen (oder Gruppen). Wähle die Auswahlliste selbst und füge davor oder danach ein.' : O().fehlerText(r), 'hinweis'); return; }
    var titel = 'Einfügen: ' + (ARTEN.filter(function (x) { return x.art === art; })[0] || {}).titel;
    O().aendere(titel, r.src, { waehle: r.stelle, umbruch: true });
  }
  /* nacht-cknoepfe: «Bilder» (Band, Panel) öffnet einen sichtbaren Dialog statt nur den Dateidialog des Geräts: Bilddatei wählen (sichtbares Dateifeld),
     per Ziehen oder aus der Zwischenablage, Vorschau, Alternativtext, Ort. Ohne gewähltes Element kommt das Bild ans Ende der letzten Seite. */
  var BILD_MAX = 8 * 1024 * 1024, BILD_ART = /^image\/(png|jpeg|gif|webp|svg\+xml)$/;
  K.bildOrt = function (a, q, wo) {   // -> { q, wo } oder null; ohne Wahl: Ende der letzten Seite, sonst Ende des body
    if (q) return { q: q, wo: wo };
    var R = LW.hoBand && LW.hoBand.rein, s = R && R.seiten ? R.seiten(a) : [];
    if (s.length) return { q: s[s.length - 1], wo: 'ende' };
    for (var i = 0; i < a.el.length; i++) if (a.el[i].tagName === 'body') return { q: i + 1, wo: 'ende' };
    return null;
  };
  K.bildEinsetzen = function (src, alt, wo, klasse) {   // schreibt; true, wenn die Quelle geändert wurde
    var a = O().analyse(), w = O().wahl(), o = K.bildOrt(a, w && w.q, wo);
    if (!o) { ui.toast('In dieser Datei gibt es keine Stelle für ein Bild.', 'hinweis'); return false; }
    var r = K.setze(a, o.q, K.html('img', { klasse: klasse, src: src, alt: alt }), o.wo);
    if (r.fehler) { ui.toast(r.fehler === 'rohtext' ? 'In diesem Element (Skript, Stil, Textfeld, Auswahl) steht kein HTML. Wähle «vor» oder «nach dem Element».' : r.fehler === 'auswahl' ? 'Neben einer Option einer Auswahlliste stehen nur weitere Optionen.' : O().fehlerText(r), 'hinweis'); return false; }
    return O().aendere('Einfügen: Bild', r.src, { waehle: r.stelle, umbruch: true });
  };
  function bild(wo, klasse) {
    var a0 = O().analyse(), w0 = O().wahl(), hatWahl = !!(w0 && w0.q), gewaehlt = null;
    var datei = el('input', { type: 'file', accept: 'image/*', 'data-ho': 'bild-datei', 'aria-label': 'Bilddatei wählen' });
    var alt = el('input', { type: 'text', 'aria-label': 'Alternativtext', autocomplete: 'off', placeholder: 'Beschreibung für Screenreader' });
    var ort = el('select', { 'aria-label': 'Ort' }, (hatWahl ? [['nach', 'nach dem gewählten Element'], ['vor', 'vor dem gewählten Element'], ['anfang', 'am Anfang darin'], ['ende', 'am Ende darin']] : [['ende', 'am Ende der letzten Seite']]).map(function (x) { return el('option', { value: x[0], text: x[1] }); }));
    if (hatWahl) ort.value = wo || 'nach';
    var vorschau = el('img', { alt: '', style: 'max-width:100%;max-height:180px;display:none;margin-top:8px' });
    var meldung = el('p', { class: 'lw-text-leise', role: 'status', text: 'Wähle eine Bilddatei (jedes Format, das der Browser anzeigt, ohne Grössengrenze), ziehe sie hierher oder füge ein kopiertes Bild ein (⌘V).' });
    var zone = el('div', { class: 'lw-ho-bildzone', 'data-ho': 'bild-zone', style: 'border:2px dashed currentColor;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:6px' }, [datei, vorschau]);
    function nimm(f) {   // nacht/ablehnungen: jedes Bild, ohne 8-MB-Grenze (LW.hoBildLesen, 35f); was der Browser nicht zeigt, mit Grund
      if (!f) return;
      if (!/^image\//.test(f.type || '') && !/\.(png|jpe?g|gif|webp|svg|bmp|ico|avif|tiff?|heic)$/i.test(f.name || '')) { meldung.textContent = 'Diese Datei ist kein Bild.'; return; }
      meldung.textContent = 'Lese «' + (f.name || 'Bild') + '» …';
      LW.hoBildLesen(f).then(function (rb) {
        if (rb.fehler) { meldung.textContent = rb.fehler; return; }
        gewaehlt = { src: rb.url, name: f.name || 'Bild' }; vorschau.src = gewaehlt.src; vorschau.style.display = 'block'; if (!alt.value) alt.value = gewaehlt.name.replace(/\.[^.]*$/, ''); meldung.textContent = '«' + gewaehlt.name + '» ist bereit (' + Math.max(1, Math.round(f.size / 1024)) + ' KB).';
      });
    }
    datei.addEventListener('change', function () { nimm(datei.files && datei.files[0]); });
    zone.addEventListener('dragover', function (e) { e.preventDefault(); });
    zone.addEventListener('drop', function (e) { e.preventDefault(); nimm(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
    function einfuegenAus(e) { var l = (e.clipboardData && e.clipboardData.files) || []; if (l.length) { e.preventDefault(); nimm(l[0]); } }
    zone.addEventListener('paste', einfuegenAus);
    var feld = el('div', { class: 'lw-feldgruppe' }, [meldung, zone, el('label', null, ['Alternativtext ', alt]), el('label', null, ['Ort ', ort])]);
    feld.addEventListener('paste', einfuegenAus);
    ui.dialog({ titel: 'Bild einfügen', breite: 520, inhalt: feld, knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Bild einfügen', art: 'haupt', aktion: function () {
      if (!gewaehlt) { meldung.textContent = 'Bitte zuerst eine Bilddatei wählen.'; return false; }
      return K.bildEinsetzen(gewaehlt.src, alt.value.trim() || gewaehlt.name.replace(/\.[^.]*$/, ''), ort.value, klasse) ? true : false;
    } }] });
    setTimeout(function () { datei.focus(); }, 50);
  }
  function ausZwischenablage(wo) {
    var feld = el('textarea', { class: 'lw-ho-code', rows: '8', spellcheck: 'false', 'aria-label': 'HTML zum Einfügen' });
    var meldung = el('p', { class: 'lw-text-leise', role: 'status' });
    ui.dialog({ titel: 'HTML einfügen', breite: 560, inhalt: el('div', { class: 'lw-feldgruppe' }, [
      el('p', { text: 'Füge den HTML-Text hier ein (⌘V). Er wird geprüft und dann ' + ({ nach: 'nach dem', vor: 'vor dem', anfang: 'am Anfang im', ende: 'am Ende im' }[wo]) + ' gewählten Element eingefügt.' }), feld, meldung]),
      knoepfe: [{ text: 'Abbrechen', art: 'ghost' }, { text: 'Prüfen und einfügen', art: 'haupt', aktion: function () {
        var p = K.pruefeHtml(feld.value), html = feld.value;
        if (!p.ok && !p.nurAktiv) { meldung.textContent = p.fehler.join(' '); return false; }
        if (p.nurAktiv) return K.freigabe(p).then(function (ja) { if (ja) einfuegen('html', wo, '', { html: html }); return ja ? true : false; });   // Nr. 56: Rückfrage; Abbrechen fügt nichts ein
        einfuegen('html', wo, '', { html: html });
        return true;
      } }] });
    setTimeout(function () { feld.focus(); }, 50);
  }

  K.einfuegenArt = einfuegen; K.bildWaehlen = bild; K.htmlDialog = ausZwischenablage;   // nacht-band: dieselben Wege für das Band (35o)

  /* ---------- Abschnitt im Panel ---------- */
  var zustand = { wo: 'nach', art: 'p', zeilen: 3, spalten: 2 };
  function abschnitt(a, q) {
    if (!q) return null;
    var n = a.el[q - 1], istVoid = !!nurAussen(n);
    if (istVoid && (zustand.wo === 'anfang' || zustand.wo === 'ende')) zustand.wo = 'nach';
    var woId = LW.neueId('hok'), klId = LW.neueId('hok');
    var wo = el('select', { id: woId }, [['nach', 'nach dem Element'], ['vor', 'vor dem Element'], ['anfang', 'am Anfang darin'], ['ende', 'am Ende darin']].map(function (x) {
      var o = el('option', { value: x[0], text: x[1] }); if (istVoid && (x[0] === 'anfang' || x[0] === 'ende')) o.disabled = true; return o;
    }));
    wo.value = zustand.wo;
    var klasse = el('input', { id: klId, type: 'text', spellcheck: 'false', autocomplete: 'off' });
    var zeilen = el('input', { type: 'number', min: '1', max: '50', 'aria-label': 'Zeilen der Tabelle' }), spalten = el('input', { type: 'number', min: '1', max: '20', 'aria-label': 'Spalten der Tabelle' });
    zeilen.value = String(zustand.zeilen); spalten.value = String(zustand.spalten);
    function tagVon(art) { return (ARTEN.filter(function (x) { return x.art === art; })[0] || {}).tag; }
    function vorschlagNeu() { klasse.value = K.vorschlag(O().analyse(), q, tagVon(zustand.art), zustand.wo); }
    vorschlagNeu();
    wo.addEventListener('change', function () { zustand.wo = wo.value; vorschlagNeu(); });
    var knoepfe = ARTEN.map(function (x) {
      var k = ui.knopf(x.titel, 'ghost', function () {
        zustand.zeilen = +zeilen.value || 3; zustand.spalten = +spalten.value || 2;
        if (x.art === 'img') bild(zustand.wo, klasse.value);
        else if (x.art === 'html') ausZwischenablage(zustand.wo);
        else einfuegen(x.art, zustand.wo, klasse.value, { zeilen: zustand.zeilen, spalten: zustand.spalten });
      });
      /* Klassenvorschlag folgt der Art, auf die man zeigt oder fokussiert */
      function zeige() { if (zustand.art !== x.art) { zustand.art = x.art; vorschlagNeu(); } }
      k.addEventListener('mouseenter', zeige); k.addEventListener('focus', zeige);
      return k;
    });
    return el('section', { class: 'lw-ho-abschnitt', 'aria-label': 'Neues Element einfügen' }, [
      el('h3', { text: 'Einfügen' }),
      el('div', { class: 'lw-ho-zeile' }, [el('label', { for: woId, text: 'Wo' }), wo]),
      el('div', { class: 'lw-ho-zeile' }, [el('label', { for: klId, text: 'Klasse' }), klasse]),
      el('div', { class: 'lw-ho-zeile' }, [el('label', { text: 'Tabelle' }), zeilen, el('span', { text: '×' }), spalten]),
      el('div', { class: 'lw-ho-knoepfe', role: 'group', 'aria-label': 'Was einfügen' }, knoepfe)
    ]);
  }
  if (LW.hoPanel && LW.hoPanel.abschnitt) LW.hoPanel.abschnitt('einfuegen', abschnitt);
})();
