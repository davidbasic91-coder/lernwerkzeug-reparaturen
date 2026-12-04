    /* ---------- nacht-artb: Stücke eines vom Skript entfernten Quellknotens (S1) ----------
       Setzt das Skript ein Element per Zeichenkette neu (z. B. textContent='' und neue Knoten aus Teilen des alten Textes), ist der Quellknoten
       nicht mehr im Dokument (Waise), sein Wert aber bekannt. Neue Textknoten unter dem früheren Elternelement der Waise, deren Wortlaut der Reihe
       nach im Wert der Waise steht, werden Stücke davon (g, u, Offset). Leerraum zählt nur genau an der laufenden Stelle. */
    var waiseK = new WeakSet();
    function ohneQuelle(x) { return !herkunft.get(x) && !erzL.get(x); }
    function waisenIndex() {
      var m = new Map();
      Object.keys(stuecke).forEach(function (k) {
        var l = stuecke[k], i, e, p;
        if (!l || !l.length) return;
        for (i = 0; i < l.length; i++) if (l[i].isConnected) return;
        e = herkunft.get(l[0]); if (!e) return;
        p = urPar[e.u]; if (!p || p.nodeType !== 1 || !p.isConnected) return;
        if (!m.has(p)) m.set(p, []);
        m.get(p).push(+k);
      });
      return m;
    }
    function waisenZuordnen(P, gs) {
      var neu = texte(P, []).filter(ohneQuelle), j0 = 0, pos = 0, zahl = 0, belegt = Object.create(null);
      gs = gs.slice().sort(function (a, b) { return a - b; });
      neu.forEach(function (x) {
        if (!x.data) return;
        var leer = !/\S/.test(x.data);
        for (var j = j0; j < gs.length; j++) {
          var v = urwert[gs[j]], ab = j === j0 ? pos : 0, o = leer ? (v.substr(ab, x.data.length) === x.data ? ab : -1) : v.indexOf(x.data, ab);
          if (o >= 0) {
            var g = gs[j], e0 = herkunft.get(stuecke[g][0]);
            if (!belegt[g]) { belegt[g] = 1; stuecke[g].forEach(function (alt) { herkunft.delete(alt); }); stuecke[g] = []; }   // der entfernte Knoten zählt nicht mehr als Stück
            herkunft.set(x, { g: g, u: e0.u, off: o, soll: x.data }); stuecke[g].push(x); waiseK.add(x);
            j0 = j; pos = o + x.data.length; zahl++;
            return;
          }
          if (leer) return;
        }
      });
      return zahl;
    }
    function waisenFuer(t) {   // vor dem Bearbeiten: hat t keine Herkunft, die Waisen seiner Vorfahren zuordnen
      if (!t || t.nodeType !== 3 || !ohneQuelle(t)) return;
      var idx = waisenIndex();
      if (!idx.size) return;
      for (var P = t.parentNode; P && P.nodeType === 1; P = P.parentNode) if (idx.has(P)) { waisenZuordnen(P, idx.get(P)); if (herkunft.get(t)) return; }
    }
    /* nacht-artb: Steht der Text, der sich gerade ändert, noch woanders als Kopie des Skripts (Textknoten ohne Herkunft oder Attribut data-*,
       aria-label, title, alt), soll das Skript die Kopien neu bilden: das Werkzeug lädt die Ansicht nach dem Bearbeiten neu (fertig.neuladen). */
    var KOPIE_ATTR = /^(data-|aria-label$|title$|alt$|placeholder$)/;
    function hatKopien(alt) {
      alt = alt.map(function (v) { return String(v).trim(); }).filter(function (v) { return v.length >= 3; });
      if (!alt.length) return false;
      function trifft(w) { w = String(w).trim(); return w.length >= 3 && alt.some(function (v) { return w.indexOf(v) >= 0 || (w.length >= 4 && v.indexOf(w) >= 0); }); }
      var l = texte(D, []), k, el, i;
      for (k = 0; k < l.length; k++) if (!herkunft.get(l[k]) && (!bearb || !bearb.n.contains(l[k])) && trifft(l[k].data)) return true;
      el = qsa('*');
      for (k = 0; k < el.length; k++) for (i = 0; i < el[k].attributes.length; i++) { var a = el[k].attributes[i]; if (KOPIE_ATTR.test(a.name) && a.name.indexOf(ATTR) !== 0 && trifft(a.value)) return true; }
      return false;
    }
    /* nacht-artb: Angaben für die Zuordnung im Werkzeug (35n): Elternelement (Name, Klassen) und, für Text in einem Sprung-Link, die Quellknoten des Ziels */
    function linkZiel(t) {
      var p = t.parentNode, a = p && p.closest ? p.closest('a[href^="#"]') : null, id, z;
      if (!a) return null;
      try { id = decodeURIComponent(a.getAttribute('href').slice(1)); } catch (e) { id = a.getAttribute('href').slice(1); }
      z = id ? D.getElementById(id) : null;
      return z && !z.contains(a) && !a.contains(z) ? gsVon(z).slice(0, 2000) : null;
    }
    function elternVon(t) { var p = t.parentNode; return { tag: name(p), cls: String(p.getAttribute('class') || '').slice(0, 300) }; }
    /* nacht-artb: Bestand der Stellen mit Text vom Skript (für Zählung und Bericht). Ordnet zuerst alle Waisen zu wie beim Doppelklick. */
    function sichtbar(t) { return !unsichtbar(t); }
    function inventar() {
      waisenIndex().forEach(function (gs, P) { waisenZuordnen(P, gs); });
      var aus = { waisen: [], erz: [], quelle: 0 };
      texte(D, []).forEach(function (t) {
        if (!/\S/.test(t.data) || (marke && marke.contains(t))) return;
        var w = t.data.trim().split(/\s+/).length, n = gestempelt(t), qu = urwert, h = null;
        if (waiseK.has(t)) { h = n ? hostFuer(t, n, qu) : null; aus.waisen.push({ wert: t.data.slice(0, 300), woerter: w, sichtbar: sichtbar(t), host: !!h, einzeln: !!(h && h.einzeln) }); }
        else if (!herkunft.get(t)) { if (aus.erz.length < 5000) aus.erz.push({ wert: t.data.slice(0, 2000), woerter: w, sichtbar: sichtbar(t), eltern: elternVon(t), ziel: linkZiel(t), gestempelt: !!n }); }
        else aus.quelle++;
      });
      sende({ art: 'inventarListe', waisen: aus.waisen.slice(0, 5000), erz: aus.erz, quelle: aus.quelle });
    }
