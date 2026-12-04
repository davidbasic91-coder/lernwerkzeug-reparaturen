/* nacht-cknoepfe2: W14 «Vergleichen» wie in Word (Auftrag 3 der Leitung 04.12.): die offene Original-HTML mit einer zweiten Fassung vergleichen
   (Fassung beim Öffnen oder eine gewählte HTML-Datei). Unterschiede stehen rechts in der Spalte, sichtbar markiert (eingefügt grün unterstrichen,
   gelöscht rot durchgestrichen), und lassen sich einzeln oder alle annehmen oder ablehnen. Annehmen = Text der anderen Fassung an dieser Stelle
   in die Original-HTML (LW.hoQuelle.ersetzeText, ein Schritt; Rückgängig byte-gleich). Ablehnen = die offene Fassung bleibt.
   Verglichen wird der Text aus der Datei (Textknoten ohne script/style/template, Leerraum-Knoten zählen nicht). Text, den ein Skript erst baut,
   steht nicht in der Datei und wird nicht verglichen. Ein Textstück, das in der anderen Fassung in einem eigenen, neuen Element steht, wird beim
   Annehmen an den Nachbartext gehängt (ohne das neue Element); der Eintrag sagt das.
   Reine Hilfen (Tests): LW.hoVergleich.{ unterschiede(aktSrc, andereSrc) -> { liste, zuViele }, annehmen(src, u) -> src | { fehler }, alleAnnehmen(src, liste) -> src, status(a, u) } */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var V = LW.hoVergleich = {};
  function Q() { return LW.hoQuelle; }

  /* ---------- reine Logik ---------- */
  function knotenListe(a) {   // Textknoten aus der Quelle mit eigener Stelle (q, i), ohne reinen Leerraum
    var aus = [];
    Q().alleTexte(a).forEach(function (t) { if (t.q && t.i >= 0 && t.s != null && /\S/.test(t.wert)) aus.push(t); });
    return aus;
  }
  /* Myers über Zeichenketten-Folgen: -> Schritte 'g'|'w'|'n' oder null (mehr als maxD Unterschiede) */
  function myers(A, B, maxD) {
    var n = A.length, m = B.length, max = Math.min(n + m, maxD), off = max + 1, v = new Int32Array(2 * max + 3), spur = [], d, k, x, y, fertig = false;
    for (d = 0; d <= max && !fertig; d++) {
      spur.push(v.slice());
      for (k = -d; k <= d; k += 2) {
        if (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) x = v[off + k + 1]; else x = v[off + k - 1] + 1;
        y = x - k;
        while (x < n && y < m && A[x] === B[y]) { x++; y++; }
        v[off + k] = x;
        if (x >= n && y >= m) { fertig = true; break; }
      }
    }
    if (!fertig) return null;
    var aus = [], x2 = n, y2 = m;
    for (var dd = spur.length - 1; dd >= 0 && (x2 > 0 || y2 > 0); dd--) {
      var vv = spur[dd], kk = x2 - y2, pk;
      if (dd === 0) { while (x2 > 0 && y2 > 0) { aus.push('g'); x2--; y2--; } break; }
      if (kk === -dd || (kk !== dd && vv[off + kk - 1] < vv[off + kk + 1])) pk = kk + 1; else pk = kk - 1;
      var px = vv[off + pk], py = px - pk;
      while (x2 > px && y2 > py) { aus.push('g'); x2--; y2--; }
      if (x2 === px) { aus.push('n'); y2--; } else { aus.push('w'); x2--; }
    }
    return aus.reverse().join('');
  }
  function teile(vorher, nachher) {
    var W = LW.vergleich && LW.vergleich.woerter;
    if (W) { try { return W(vorher, nachher); } catch (e) { /* unten */ } }
    return [{ art: 'weg', text: vorher }, { art: 'neu', text: nachher }].filter(function (t) { return t.text; });
  }
  V.unterschiede = function (aktSrc, andereSrc) {
    var a = Q().analysiere(aktSrc), b = Q().analysiere(andereSrc), KA = knotenListe(a), KB = knotenListe(b);
    var A = KA.map(function (t) { return t.wert; }), Bv = KB.map(function (t) { return t.wert; });
    var vorn = 0, hinten = 0;
    while (vorn < A.length && vorn < Bv.length && A[vorn] === Bv[vorn]) vorn++;
    while (hinten < A.length - vorn && hinten < Bv.length - vorn && A[A.length - 1 - hinten] === Bv[Bv.length - 1 - hinten]) hinten++;
    var mA = A.slice(vorn, A.length - hinten), mB = Bv.slice(vorn, Bv.length - hinten), sch = myers(mA, mB, 4000), zuViele = false;
    if (sch == null) { zuViele = true; sch = ''; for (var z = 0; z < Math.max(mA.length, mB.length); z++) sch += z < mA.length && z < mB.length ? 'x' : z < mA.length ? 'w' : 'n'; }
    /* Läufe aus w/n/x zu Blöcken; im Block paarweise (geändert), Rest gelöscht bzw. eingefügt */
    var liste = [], ia = vorn, ib = vorn, p = 0;
    function eintrag(o) { o.nr = liste.length + 1; liste.push(o); }
    while (p < sch.length) {
      if (sch[p] === 'g') { ia++; ib++; p++; continue; }
      var wA = [], wB = [];
      while (p < sch.length && sch[p] !== 'g') { if (sch[p] === 'w' || sch[p] === 'x') wA.push(ia++); if (sch[p] === 'n' || sch[p] === 'x') wB.push(ib++); p++; }
      var paar = Math.min(wA.length, wB.length), k;
      for (k = 0; k < paar; k++) { var ta = KA[wA[k]], tb = KB[wB[k]]; eintrag({ art: 'geaendert', q: ta.q, i: ta.i, vorher: ta.wert, nachher: tb.wert, teile: teile(ta.wert, tb.wert) }); }
      for (k = paar; k < wA.length; k++) { var tw = KA[wA[k]]; eintrag({ art: 'weg', q: tw.q, i: tw.i, vorher: tw.wert, nachher: '', teile: [{ art: 'weg', text: tw.wert }] }); }
      for (k = paar; k < wB.length; k++) {   // nur in der anderen Fassung: an den Nachbartext der offenen Fassung hängen
        var tn = KB[wB[k]], vorIdx = wA.length ? wA[wA.length - 1] : ia - 1, nach = vorIdx >= 0 ? KA[vorIdx] : KA[ia], hinten2 = vorIdx < 0;
        if (!nach) continue;
        var trenn = /\s$/.test(nach.wert) || /^\s/.test(tn.wert) ? '' : ' ';
        var neu = hinten2 ? tn.wert + trenn + nach.wert : nach.wert + trenn + tn.wert;
        eintrag({ art: 'neu', q: nach.q, i: nach.i, vorher: nach.wert, nachher: neu, teile: hinten2 ? [{ art: 'neu', text: tn.wert + trenn }, { art: 'gleich', text: nach.wert }] : [{ art: 'gleich', text: nach.wert }, { art: 'neu', text: trenn + tn.wert }], eigenesElement: true });
      }
    }
    return { liste: liste, zuViele: zuViele, knotenA: KA.length, knotenB: KB.length };
  };
  function finde(a, u) {   // Index des Textknotens mit dem Text «vorher» in q (bevorzugt u.i); -1 = nicht mehr da
    var tk; try { tk = Q().textknoten(a, u.q); } catch (e) { return -1; }
    if (tk[u.i] && tk[u.i].wert === u.vorher) return u.i;
    for (var k = 0; k < tk.length; k++) if (tk[k].wert === u.vorher) return k;
    return -1;
  }
  V.status = function (a, u) { return u.abgelehnt ? 'abgelehnt' : finde(a, u) >= 0 ? 'offen' : 'angenommen'; };
  V.annehmen = function (src, u) {
    var a = typeof src === 'string' ? Q().analysiere(src) : src, i = finde(a, u);
    if (i < 0) return { fehler: 'veraltet' };
    return Q().ersetzeText(a, u.q, i, u.vorher, u.nachher);
  };
  V.alleAnnehmen = function (src, liste) {   // einzeln nacheinander (jede Stelle neu gesucht), ein Ergebnis
    var aus = src, n = 0, fehler = 0;
    liste.forEach(function (u) { var r = V.annehmen(aus, u); if (typeof r === 'string') { if (r !== aus) n++; aus = r; } else fehler++; });
    return { src: aus, angenommen: n, fehler: fehler };
  };

  /* ---------- Oberfläche ---------- */
  var B = LW.hoBand; if (!B || !B.def || !LW.ui) return;
  var ui = LW.ui, el = ui.el;
  function O() { return LW.hoOriginal; }
  function toast(t, art) { ui.toast(t, art || 'hinweis'); }
  var lauf = null;   // { name, liste, zuViele }
  V.lauf = function () { return lauf; };
  function neu() { if (LW.hoPanel && LW.hoPanel.neu) LW.hoPanel.neu(); }
  V.starte = function (text, name) {
    var r;
    try { r = V.unterschiede(O().quelle(), String(text)); } catch (e) { toast('Die andere Fassung liess sich nicht lesen (' + e.message + ').'); return false; }
    lauf = { name: name, liste: r.liste, zuViele: r.zuViele };
    if (!r.liste.length) { toast('Kein Unterschied im Text der Datei (' + name + ').', 'erfolg'); lauf = null; neu(); return true; }
    toast(r.liste.length + (r.liste.length === 1 ? ' Unterschied' : ' Unterschiede') + ' mit ' + name + ': rechts in der Spalte, einzeln annehmen oder ablehnen.', 'hinweis');
    neu();
    setTimeout(function () { var s = document.querySelector('[data-ho=vgl-bereich]'); if (s) try { s.scrollIntoView({ block: 'start' }); } catch (e) { /* egal */ } }, 300);
    return true;
  };
  function annehmen(u) {
    var neuSrc = V.annehmen(O().quelle(), u);
    if (neuSrc && neuSrc.fehler) { toast(neuSrc.fehler === 'veraltet' ? 'Diese Stelle hat sich inzwischen geändert. Bitte neu vergleichen.' : O().fehlerText(neuSrc)); return false; }
    u.abgelehnt = false;
    return B.schreibe('Vergleich: Unterschied ' + u.nr + ' annehmen', neuSrc);
  }
  function zeige(u) { try { O().waehle(u.q, true); } catch (e) { /* egal */ } }
  function darstellung(u) {
    var kinder = [];
    u.teile.forEach(function (t, k) {
      var tx = t.text;
      if (t.art === 'gleich') { if (tx.length > 60) tx = (k ? tx.slice(0, 28) + ' … ' : '') + (k < u.teile.length - 1 ? ' … ' + tx.slice(-28) : tx.slice(-28)); kinder.push(el('span', { text: tx })); }
      else kinder.push(el(t.art === 'neu' ? 'ins' : 'del', { text: tx.length > 400 ? tx.slice(0, 400) + ' …' : tx, style: t.art === 'neu' ? 'color:#1d6b2a;text-decoration:underline;background:#e3f4e6' : 'color:#a3201b;text-decoration:line-through;background:#fbe4e2' }));
    });
    return el('div', { class: 'lw-vgl-text', 'data-ho': 'vgl-text' }, kinder);
  }
  function bereich(a) {
    if (!lauf) return null;
    var st = lauf.liste.map(function (u) { return V.status(a, u); }), off = st.filter(function (s) { return s === 'offen'; }).length;
    var liste = el('ol', { class: 'lw-ho-liste', 'data-ho': 'vgl-liste', 'aria-label': 'Unterschiede' });
    lauf.liste.forEach(function (u, k) {
      var s = st[k];
      var kA = ui.knopf('Annehmen', 'klein', function () { annehmen(u); }); kA.setAttribute('data-ho', 'vgl-annehmen');
      var kB = ui.knopf('Ablehnen', 'klein', function () { u.abgelehnt = true; neu(); }); kB.setAttribute('data-ho', 'vgl-ablehnen');
      var kZ = ui.knopf('Zeigen', 'klein', function () { zeige(u); });
      if (s !== 'offen') { kA.setAttribute('aria-disabled', 'true'); kA.disabled = s === 'angenommen'; }
      var art = u.art === 'geaendert' ? 'Geändert' : u.art === 'weg' ? 'Gelöscht (nur in der offenen Fassung)' : 'Eingefügt (nur in ' + lauf.name + (u.eigenesElement ? '; wird an den Nachbartext gehängt' : '') + ')';
      liste.appendChild(el('li', { 'data-nr': String(u.nr), 'data-status': s, 'data-ho': 'vgl-eintrag' }, [
        el('div', { class: 'lw-text-leise', text: u.nr + '. ' + art + ' · ' + (s === 'offen' ? 'offen' : s === 'angenommen' ? '✓ angenommen' : '✗ abgelehnt') }),
        darstellung(u), el('div', { class: 'lw-ho-knoepfe' }, s === 'offen' ? [kA, kB, kZ] : s === 'abgelehnt' ? [kA, kZ] : [kZ])]));
    });
    var alleA = ui.knopf('Alle annehmen', 'ghost', function () {
      var b = O().analyse(), off2 = lauf.liste.filter(function (u) { return V.status(b, u) === 'offen'; });   // wie Word: Abgelehnte bleiben abgelehnt
      var r = V.alleAnnehmen(O().quelle(), off2);
      if (!r.angenommen) { toast('Nichts anzunehmen.'); return; }
      if (B.schreibe('Vergleich: ' + r.angenommen + ' Unterschiede annehmen', r.src)) toast(r.angenommen + ' angenommen' + (r.fehler ? ', ' + r.fehler + ' gingen nicht (Stelle geändert)' : '') + '. Ein Schritt (Rückgängig).', 'erfolg');
    }); alleA.setAttribute('data-ho', 'vgl-alle-annehmen');
    var alleB = ui.knopf('Alle ablehnen', 'ghost', function () { lauf.liste.forEach(function (u) { if (V.status(O().analyse(), u) === 'offen') u.abgelehnt = true; }); neu(); });
    var ende = ui.knopf('Vergleich beenden', 'ghost', function () { lauf = null; neu(); }); ende.setAttribute('data-ho', 'vgl-ende');
    return el('section', { class: 'lw-ho-abschnitt', 'data-ho': 'vgl-bereich', 'aria-label': 'Vergleich' }, [
      el('h3', { text: 'Vergleich mit ' + lauf.name }),
      el('p', { class: 'lw-ho-leer', text: lauf.liste.length + ' Unterschiede, ' + off + ' offen. Grün unterstrichen = steht in ' + lauf.name + ', rot durchgestrichen = steht nur in der offenen Datei. Annehmen übernimmt ' + lauf.name + ' an dieser Stelle in die Datei (ein Schritt).' + (lauf.zuViele ? ' Sehr viele Unterschiede: Textstücke wurden der Reihe nach gepaart.' : '') }),
      el('div', { class: 'lw-ho-knoepfe' }, [alleA, alleB, ende]), liste]);
  }
  if (LW.hoPanel && LW.hoPanel.abschnitt) LW.hoPanel.abschnitt('vergleich', function (a) { return bereich(a); }, true);
  LW.an('ho-zu', function () { lauf = null; });

  /* W14: Dialog wie vorher (Fassung beim Öffnen oder HTML-Datei), Ergebnis jetzt mit Annehmen/Ablehnen */
  function dialog() {
    var d = null, datei = el('input', { type: 'file', accept: 'text/html,.html,.htm', 'data-ho': 'vergleich-datei', 'aria-label': 'HTML-Datei zum Vergleichen wählen' });
    var meldung = el('p', { class: 'lw-text-leise', role: 'status' });
    function los(text, name) { if (d && d.schliessen) d.schliessen(); V.starte(text, name); }
    var feld = el('div', { class: 'lw-feldgruppe' }, [
      el('p', { text: 'Vergleicht den Text des offenen Originals mit einer zweiten Fassung. Die Unterschiede erscheinen rechts in der Spalte; jeden kannst du annehmen (Text der anderen Fassung kommt in die Datei) oder ablehnen.' }),
      el('p', null, [ui.knopf('Mit der Fassung beim Öffnen vergleichen', 'ghost', function () {
        if (typeof B.ursprung !== 'string') { meldung.textContent = 'Die Fassung beim Öffnen ist nicht mehr da.'; return; }
        los(B.ursprung, 'der Fassung beim Öffnen');
      })]),
      el('p', { text: 'Oder mit einer HTML-Datei, zum Beispiel einer anderen Fassung:' }), datei, meldung]);
    datei.addEventListener('change', function () {
      var f = datei.files && datei.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { los(String(r.result), '«' + f.name + '»'); };
      r.onerror = function () { meldung.textContent = 'Die Datei liess sich nicht lesen.'; };
      r.readAsText(f, 'utf-8');
    });
    d = ui.dialog({ titel: 'Vergleichen', breite: 520, inhalt: feld, knoepfe: [{ text: 'Schliessen', art: 'ghost' }] });
    return true;
  }
  B.vergleichDialog = dialog;
  B.def('vergleich.zeigen', function () { return LW.hoQuelle ? true : 'Quelle (35b) fehlt.'; }, dialog);
})();
