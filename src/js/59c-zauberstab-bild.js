/* == 59c-zauberstab-bild.js: Zauberstab für Bilder (Pixel-Auswahl wie in Photoshop). Besitzer: Paket Zauberstab ==
   Werkzeug-Art 'zauberstab-bild' (Taste W, 58-werkzeugleiste.js). Rechnet mit LW.zauberstabPixel (59a).
   Klick: neue Auswahl; ⇧ dazu, ⌥ weg, ⇧⌥ Schnittmenge. Wandernde Striche als SVG-Beigabe auf der Seite.
   Aktionen im rechten Bereich: durchsichtig machen, als neues Bild ausschneiden, umkehren, aufheben.
   Neue Bildfassungen gehen immer als PNG in die Ablage (alte bleibt, darum geht Rückgängig).
   Reine Rechnung (Klickpunkt -> Bildpunkt, Ausschnitt -> Rahmen) steht in LW.zauberstabBildLogik und ist ohne Seite testbar. */
(function () {
  'use strict';
  var LW = window.LW;
  var ART = 'zauberstab-bild';
  var RAD = Math.PI / 180;

  /* ---------- Reine Rechnung (mm, Rahmen-Koordinaten oben links) ---------- */
  function klemme01(v, vorgabe) { v = isFinite(+v) && v != null ? +v : vorgabe; return Math.max(0, Math.min(1, v)); }
  /* Wo liegt das ganze Bild im Rahmen? r: { b, h, einpassen, bildlage } -> { x, y, b, h } in mm (kann bei 'fuellen' über den Rahmen hinausragen) */
  function bildRechteck(r, bpx, hpx) {
    var b = +r.b, h = +r.h, s, w, hh, bl;
    if (r.einpassen === 'einpassen') {
      s = Math.min(b / bpx, h / hpx); w = bpx * s; hh = hpx * s;
      return { x: (b - w) / 2, y: (h - hh) / 2, b: w, h: hh };
    }
    if (r.einpassen === 'fuellen') {
      s = Math.max(b / bpx, h / hpx); w = bpx * s; hh = hpx * s; bl = r.bildlage || {};
      return { x: (b - w) * klemme01(bl.x, 0.5), y: (h - hh) * klemme01(bl.y, 0.5), b: w, h: hh };
    }
    return { x: 0, y: 0, b: b, h: h };   // strecken (Standard)
  }
  /* Punkt der Seite (mm) in den Rahmen drehen (Gegendrehung um die Mitte) -> { x, y } in Rahmen-Koordinaten */
  function insRahmen(r, mx, my) {
    var d = (+r.drehung || 0) * RAD, dx = mx - (r.x + r.b / 2), dy = my - (r.y + r.h / 2), c = Math.cos(-d), s = Math.sin(-d);
    return { x: dx * c - dy * s + r.b / 2, y: dx * s + dy * c + r.h / 2 };
  }
  /* Rahmen-Koordinaten (mm) auf die Seite drehen -> { x, y } */
  function ausRahmen(r, lx, ly) {
    var d = (+r.drehung || 0) * RAD, dx = lx - r.b / 2, dy = ly - r.h / 2, c = Math.cos(d), s = Math.sin(d);
    return { x: r.x + r.b / 2 + dx * c - dy * s, y: r.y + r.h / 2 + dx * s + dy * c };
  }
  /* Klick auf der Seite (mm) -> Bildpunkt { x, y } oder null (neben dem Bild, ausserhalb des Rahmens) */
  function punktZuPixel(r, bpx, hpx, mx, my) {
    if (!(bpx > 0 && hpx > 0 && r.b > 0 && r.h > 0)) return null;
    var p = insRahmen(r, mx, my);
    if (p.x < 0 || p.y < 0 || p.x >= r.b || p.y >= r.h) return null;   // ausserhalb des (zugeschnittenen) Rahmens
    var f = bildRechteck(r, bpx, hpx), u = (p.x - f.x) / f.b, v = (p.y - f.y) / f.h;
    if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) return null;
    return { x: Math.min(bpx - 1, Math.floor(u * bpx)), y: Math.min(hpx - 1, Math.floor(v * hpx)) };
  }
  /* Ausschnitt (Box in Bildpunkten) -> Lage und Grösse eines neuen freien Bildes auf der Seite (mm), gleiche Drehung.
     -> { x, y, b, h, drehung } so, dass das neue Bild genau über dem Ausschnitt liegt */
  function ausschnittRahmen(r, bpx, hpx, box) {
    var f = bildRechteck(r, bpx, hpx);
    var lb = box.breite / bpx * f.b, lh = box.hoehe / hpx * f.h;
    var lx = f.x + box.x / bpx * f.b, ly = f.y + box.y / hpx * f.h;
    var mitte = ausRahmen(r, lx + lb / 2, ly + lh / 2);
    return { x: mitte.x - lb / 2, y: mitte.y - lh / 2, b: lb, h: lh, drehung: +r.drehung || 0 };
  }
  function modusVon(umschalt, alt) { return umschalt && alt ? 'schnittmenge' : umschalt ? 'hinzufuegen' : alt ? 'abziehen' : 'neu'; }
  function zahlText(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }

  var logik = { bildRechteck: bildRechteck, punktZuPixel: punktZuPixel, ausschnittRahmen: ausschnittRahmen, modusVon: modusVon, insRahmen: insRahmen, ausRahmen: ausRahmen, zahlText: zahlText };
  /* nacht/ablehnungen: Arbeitsgrösse für sehr grosse Bilder (höchstens max Pixel, Seitenverhältnis bleibt) */
  logik.arbeitsGroesse = function (w, h, max) {
    if (!(w * h > max)) return { w: w, h: h, verkleinert: null };
    var f = Math.sqrt(max / (w * h)); return { w: Math.max(1, Math.floor(w * f)), h: Math.max(1, Math.floor(h * f)), verkleinert: { w: w, h: h } };
  };
  LW.zauberstabBildLogik = logik;
  if (typeof module !== 'undefined' && module.exports) module.exports = logik;
  if (typeof document === 'undefined' || !LW.ui || !LW.zauberstabPixel) return;   // ohne Seite (Test) endet hier

  /* ---------- Anschluss ---------- */
  var P = LW.zauberstabPixel, B = LW.bilder, O = LW.objekte, ui = LW.ui, el = ui.el;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MAX_PIXEL = 100e6;   // darüber lesen wir ein Bild nicht (Speicher)

  /* ---------- Einstellungen (gemerkt) ---------- */
  var einst = null;
  function ladeEinst() {
    if (einst) return einst;
    var v = P.VORGABEN, g = (LW.ablage && LW.ablage.gemerkt) ? LW.ablage.gemerkt('zauberstab-bild-einst', null) : null;
    einst = { toleranz: v.toleranz, benachbart: v.benachbart, glaetten: v.glaetten, aufnahmebereich: v.aufnahmebereich };
    if (g && typeof g === 'object') {
      if (isFinite(+g.toleranz)) einst.toleranz = P.rundeToleranz(+g.toleranz);
      if (typeof g.benachbart === 'boolean') einst.benachbart = g.benachbart;
      if (typeof g.glaetten === 'boolean') einst.glaetten = g.glaetten;
      if (P.AUFNAHMEBEREICHE.indexOf(+g.aufnahmebereich) >= 0) einst.aufnahmebereich = +g.aufnahmebereich;
    }
    return einst;
  }
  function merkeEinst() { if (LW.ablage && LW.ablage.merke) LW.ablage.merke('zauberstab-bild-einst', einst); }

  /* ---------- Zustand ---------- */
  var sel = null;          // { art, id, seiteId, medienId, maske, w, h, anzahl, pfad }
  var cache = [];          // höchstens zwei Bilder: { id, w, h, pixel }
  var marke = 0;           // laufende Nummer: veraltete Antworten verwerfen
  var ameisen = null;      // Beigabe-Element auf der Seite
  var planUhr = 0;
  var knoepfe = {};        // Panel: Knöpfe zum Ein-/Ausschalten
  var statusEl = null;
  var arbeitet = false;

  function aktiv() { return !!(LW.werkzeug && LW.werkzeug.art && LW.werkzeug.art() === ART); }
  function inEditor() { return !!LW.zustand.doc && (!LW.zustand.ansicht || LW.zustand.ansicht === 'editor'); }
  function fehler(e) { if (ui.fehler) ui.fehler('Das hat nicht geklappt', e); else ui.toast('Das hat nicht geklappt.', 'fehler'); return false; }

  /* ---------- Pixel lesen (einmal je Bild) ---------- */
  function ladeBild(url) {
    return new Promise(function (ok, nein) {
      var img = new Image(); img.onload = function () { ok(img); }; img.onerror = function () { nein(new Error('Das Bild lässt sich nicht lesen.')); }; img.src = url;
    });
  }
  function cacheHole(id) { for (var i = 0; i < cache.length; i++) if (cache[i].id === id) return cache[i]; return null; }
  function cacheSetze(eintrag) {
    cache = cache.filter(function (c) { return c.id !== eintrag.id; });
    cache.push(eintrag);
    while (cache.length > 2) cache.shift();
  }
  function ladePixel(medienId) {
    var c = cacheHole(medienId);
    if (c) return Promise.resolve(c);
    return LW.medien.hole(medienId).then(function (m) {
      if (!m || !m.dataUrl) throw new Error('Das Bild fehlt in der Ablage.');
      return ladeBild(m.dataUrl).then(function (img) {
        var w = m.bpx || img.naturalWidth, h = m.hpx || img.naturalHeight;
        if (!(w > 0 && h > 0)) throw new Error('Das Bild hat keine Grösse.');
        /* nacht/ablehnungen: sehr grosse Bilder (über 100 MP) nicht ablehnen, sondern verkleinert bearbeiten (wie Word, das Bilder beim Bearbeiten
           und Speichern ohnehin herunterrechnet). Auswahl und Ergebnis haben dann die verkleinerte Grösse (höchstens 100 MP). */
        var ag = logik.arbeitsGroesse(w, h, (LW.zauberstabBild && LW.zauberstabBild.maxPixel) || MAX_PIXEL), verkleinert = ag.verkleinert; w = ag.w; h = ag.h;   // maxPixel: Prüfhaken
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var g = cv.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, w, h);
        var d = g.getImageData(0, 0, w, h);
        var eintrag = { id: medienId, w: w, h: h, pixel: d.data, verkleinert: verkleinert };
        if (verkleinert) ui.toast('Das Bild ist sehr gross (' + Math.round(verkleinert.w * verkleinert.h / 1e6) + ' MP). Der Zauberstab arbeitet mit einer verkleinerten Fassung (' + w + ' × ' + h + ' Pixel).', 'hinweis');
        cacheSetze(eintrag);
        return eintrag;
      });
    });
  }

  /* ---------- Bild unter dem Klick finden ---------- */
  /* -> { arg, z, seiteEl, seiteId } oder null */
  function findeBild(ziel) {
    if (!ziel || !ziel.closest) return null;
    var seiteEl = ziel.closest('.lw-seite[data-seite]'); if (!seiteEl) return null;
    var seiteId = seiteEl.getAttribute('data-seite'), bEl = ziel.closest('[data-block]'), arg = null, z;
    if (bEl) arg = { blockId: bEl.getAttribute('data-block') };
    else { var rEl = ziel.closest('.lw-rahmen[data-rahmen]'); if (rEl) arg = { rahmenId: rEl.getAttribute('data-rahmen') }; }
    if (!arg) return null;
    z = B.ziel(arg);
    if (!z) return null;
    return { arg: arg, z: z, seiteEl: seiteEl, seiteId: z.seiteId || seiteId };
  }
  function mediumIdVon(z) { return z.art === 'frei' ? z.rahmen.medienId : z.block.medienId; }
  function pxJeMm() { return (LW.zustand.zoom || 1) * LW.MM; }
  /* Lage der Bildfläche auf der Seite: frei aus dem Modell, im Text aus dem Element (mm) */
  function lageVon(z, seiteEl) {
    if (z.art === 'frei') {
      var r = z.rahmen;
      return { x: r.x, y: r.y, b: r.b, h: r.h, drehung: +r.drehung || 0, einpassen: r.einpassen, bildlage: r.bildlage };
    }
    var img = seiteEl.querySelector('[data-block="' + z.id + '"] img'); if (!img) return null;
    var sr = seiteEl.getBoundingClientRect(), ir = img.getBoundingClientRect(), pp = sr.width / LW.zustand.doc.format.b;
    if (!(pp > 0 && ir.width > 0 && ir.height > 0)) return null;
    return { x: (ir.left - sr.left) / pp, y: (ir.top - sr.top) / pp, b: ir.width / pp, h: ir.height / pp, drehung: 0, einpassen: 'einpassen' };
  }
  /* Ist das Bild als Objekt gewählt, liegen Griffkasten, Griffe und Drehknopf darüber: der Klick geht dann an das Element darunter */
  function bildElementUnter(e) {
    var t = e.target;
    var UEBER = '.lw-griff-kasten,.lw-griff,.lw-dreh,.lw-blockgriffe';   // Griffe frei gesetzter Rahmen (13) und von Bildern im Text (13k)
    if (findeBild(t) || !(t && t.closest && t.closest(UEBER))) return t;
    var stapel = document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [];
    for (var i = 0; i < stapel.length; i++) {
      var s = stapel[i];
      if (s.closest && s.closest(UEBER)) continue;
      if (findeBild(s)) return s;
    }
    return t;
  }
  function rahmenGedreht(arg, ziel) {   // Bild im Text eines gedrehten Rahmens: Lage nicht sicher bestimmbar
    if (!arg.blockId) return false;
    var rEl = ziel.closest('.lw-rahmen[data-rahmen]'), f = rEl ? O.finde(rEl.getAttribute('data-rahmen')) : null;
    return !!(f && +f.rahmen.drehung);
  }

  /* ---------- Auswahl: Zustand, Striche, Panel ---------- */
  function loesche() {
    marke += 1;
    sel = null;
    entferneAmeisen();
    aktualisierePanel();
  }
  function entferneAmeisen() { clearTimeout(planUhr); if (ameisen && ameisen.parentNode) ameisen.parentNode.removeChild(ameisen); ameisen = null; }
  function svgEl(name, attrs) {
    var e = document.createElementNS(SVGNS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function zeichneAmeisen() {
    entferneAmeisen();
    if (!sel || !sel.pfad || !inEditor()) return;
    var seiteEl = LW.editor.seiteEl(sel.seiteId); if (!seiteEl) return;
    var z = B.ziel(sel.art === 'frei' ? { rahmenId: sel.id } : { blockId: sel.id });
    if (!z || mediumIdVon(z) !== sel.medienId) return;
    var lage = lageVon(z, seiteEl); if (!lage) return;
    var f = bildRechteck(lage, sel.w, sel.h);
    var svg = svgEl('svg', { viewBox: '0 0 ' + sel.w + ' ' + sel.h, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    svg.style.left = f.x + 'mm'; svg.style.top = f.y + 'mm'; svg.style.width = f.b + 'mm'; svg.style.height = f.h + 'mm';
    svg.appendChild(svgEl('path', { d: sel.pfad, class: 'lw-zb-strich lw-zb-strich--schwarz' }));
    svg.appendChild(svgEl('path', { d: sel.pfad, class: 'lw-zb-strich lw-zb-strich--weiss' }));
    var box = el('div', { class: 'lw-zauberstab-ameisen lw-beigabe', contenteditable: 'false', 'aria-hidden': 'true',
      style: { left: lage.x + 'mm', top: lage.y + 'mm', width: lage.b + 'mm', height: lage.h + 'mm', transform: lage.drehung ? 'rotate(' + lage.drehung + 'deg)' : '' } }, [svg]);
    if (lage.einpassen === 'fuellen') box.style.overflow = 'hidden';
    seiteEl.appendChild(box);
    ameisen = box;
  }
  function planeAmeisen() { clearTimeout(planUhr); planUhr = setTimeout(zeichneAmeisen, 30); }

  function setzeAuswahl(neu) {
    sel = neu;
    sel.pfad = P.umrissPfad(sel.maske, sel.w, sel.h, 0.5).svgPfad;
    zeichneAmeisen();
    aktualisierePanel();
  }
  function zaehle(maske) { var n = 0; for (var i = 0; i < maske.length; i++) if (maske[i] > 0) n++; return n; }

  /* ---------- Klick ---------- */
  function beiKlick(e) {
    var g = LW.gesperrt();
    if (g) { ui.toast(typeof g === 'string' ? g : 'Das geht gerade nicht.', 'hinweis'); return; }
    var ziel = bildElementUnter(e), info = findeBild(ziel);
    if (!info) { loesche(); return; }
    if (rahmenGedreht(info.arg, ziel)) { ui.toast('Dieses Bild liegt im Text eines gedrehten Rahmens. Dort geht der Zauberstab nicht.', 'hinweis'); return; }
    var z = info.z, mid = mediumIdVon(z), lage = lageVon(z, info.seiteEl);
    if (!mid || !lage) { ui.toast('Das Bild ist gerade nicht zu sehen.', 'hinweis'); return; }
    var rect = info.seiteEl.getBoundingClientRect(), pp = pxJeMm();
    var mx = (e.clientX - rect.left) / pp, my = (e.clientY - rect.top) / pp;
    var modus = modusVon(e.shiftKey, e.altKey), mein = ++marke;
    ladePixel(mid).then(function (px) {
      if (mein !== marke) return;   // inzwischen wurde neu geklickt
      var p = punktZuPixel(lage, px.w, px.h, mx, my);
      if (!p) { loesche(); return; }
      var gleich = !!sel && sel.id === z.id && sel.art === z.art && sel.medienId === mid && sel.w === px.w && sel.h === px.h;
      var e1 = ladeEinst();
      var erg = P.auswaehlen(px.pixel, px.w, px.h, p.x, p.y, {
        toleranz: e1.toleranz, benachbart: e1.benachbart, glaetten: e1.glaetten, aufnahmebereich: e1.aufnahmebereich,
        modus: gleich ? modus : 'neu', maske: gleich ? sel.maske : undefined
      });
      if (!erg || !erg.anzahl) { loesche(); return; }
      setzeAuswahl({ art: z.art, id: z.id, seiteId: info.seiteId, medienId: mid, maske: erg.maske8 || erg.maske, w: px.w, h: px.h, anzahl: erg.anzahl, pfad: '' });
    }, function (err) {
      if (mein !== marke) return;
      ui.toast('Das Bild lässt sich nicht lesen (' + ((err && err.message) || 'unbekannt') + ').', 'hinweis');   // nacht/ablehnungen: «zu gross» gibt es nicht mehr
    });
  }
  function istSeite(ziel) { return !!(ziel && ziel.closest && ziel.closest('.lw-seite')); }
  function beiPointerAb(e) {
    if (!aktiv() || e.button !== 0 || !inEditor()) return;
    if (!istSeite(e.target)) { if (e.target && e.target.closest && e.target.closest('#lw-arbeitsflaeche') && !e.target.closest('button,input,select,a')) loesche(); return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    beiKlick(e);
  }
  function beiKlickSperre(e) {   // der folgende Klick darf nichts auswählen oder bearbeiten
    if (aktiv() && istSeite(e.target)) { e.preventDefault(); e.stopPropagation(); }
  }
  function beiMausAbSperre(e) {
    if (aktiv() && e.button === 0 && istSeite(e.target)) { e.preventDefault(); e.stopPropagation(); }
  }
  function beiTaste(e) {
    if (e.key !== 'Escape' || !aktiv() || !sel) return;
    e.preventDefault(); e.stopImmediatePropagation();
    loesche();
  }

  /* ---------- Bild schreiben ---------- */
  function pngMedium(pixel, w, h, name) {
    var cv = document.createElement('canvas'); cv.width = Math.max(1, w); cv.height = Math.max(1, h);
    cv.getContext('2d').putImageData(new ImageData(pixel, w, h), 0, 0);
    var du = cv.toDataURL('image/png');
    return { typ: 'image/png', b64: du.slice(du.indexOf(',') + 1), bpx: cv.width, hpx: cv.height, name: name || '' };
  }
  /* Prüft Sperren und Zusatzdaten; gibt das aktuelle Ziel zurück oder null (mit Hinweis) */
  function pruefeZiel() {
    if (!sel) return null;
    var g = LW.gesperrt();
    if (g) { ui.toast(typeof g === 'string' ? g : 'Das geht gerade nicht.', 'hinweis'); return null; }
    var z = B.ziel(sel.art === 'frei' ? { rahmenId: sel.id } : { blockId: sel.id });
    if (!z || mediumIdVon(z) !== sel.medienId) { ui.toast('Das Bild hat sich geändert. Wähle neu.', 'hinweis'); loesche(); return null; }
    if (z.art === 'frei' && O.sperreMeldet && O.sperreMeldet([z.rahmen], 'verändert')) return null;
    if (z.fremd) { ui.toast('Dieses Bild trägt Zusatzdaten («' + z.fremd + '»). Ändere es mit dem Werkzeug, mit dem du es gemacht hast; hier gingen die Daten verloren.', 'hinweis'); return null; }
    return z;
  }
  function mitArbeit(fn) {
    if (arbeitet) return;
    arbeitet = true; aktualisierePanel();
    var ende = function () { arbeitet = false; aktualisierePanel(); };
    var p; try { p = fn(); } catch (e) { ende(); fehler(e); return; }
    Promise.resolve(p).then(ende, function (e) { ende(); fehler(e); });
  }
  function durchsichtigMachen() {
    var z = pruefeZiel(); if (!z) return;
    var s = sel;
    mitArbeit(function () {
      return Promise.all([ladePixel(s.medienId), LW.medien.hole(s.medienId)]).then(function (r) {
        var px = r[0], erg = P.durchsichtigMachen(px.pixel, px.w, px.h, s.maske);
        if (!erg) throw new Error('Die Auswahl passt nicht zum Bild.');
        var med = pngMedium(erg.pixel, erg.breite, erg.hoehe, r[1] && r[1].name);
        return LW.medien.speichere(med).then(function (m2) {
          var z2 = pruefeZiel(); if (!z2) return;
          var ok = B.aendere(z2, 'Auswahl durchsichtig machen', function (obj) { obj.medienId = m2.id; });
          if (ok) {
            cacheSetze({ id: m2.id, w: erg.breite, h: erg.hoehe, pixel: erg.pixel });
            loesche();
            ui.toast('Die Auswahl ist jetzt durchsichtig. Mit Rückgängig (⌘Z) ist das Bild wieder wie vorher.', 'ok');
          }
        });
      });
    });
  }
  function ausschneiden() {
    var z = pruefeZiel(); if (!z) return;
    var s = sel, seiteEl = LW.editor.seiteEl(s.seiteId);
    var lage = seiteEl ? lageVon(z, seiteEl) : null;
    if (!lage) { ui.toast('Das Bild ist gerade nicht zu sehen.', 'hinweis'); return; }
    mitArbeit(function () {
      return Promise.all([ladePixel(s.medienId), LW.medien.hole(s.medienId)]).then(function (r) {
        var px = r[0], erg = P.ausschneiden(px.pixel, px.w, px.h, s.maske);
        if (!erg) { ui.toast('Es ist nichts gewählt.', 'hinweis'); return; }
        var pos = ausschnittRahmen(lage, px.w, px.h, { x: erg.x, y: erg.y, breite: erg.breite, hoehe: erg.hoehe });
        var med = pngMedium(erg.pixel, erg.breite, erg.hoehe, r[1] && r[1].name);
        return LW.medien.speichere(med).then(function (m2) {
          if (!pruefeZiel()) return;
          var rahmen = LW.neuerBildrahmen(m2, LW.rund(pos.x), LW.rund(pos.y), Math.max(0.5, LW.rund(pos.b)));
          rahmen.h = Math.max(0.5, LW.rund(pos.h));
          if (pos.drehung) rahmen.drehung = pos.drehung;
          var id = O.einfuegen(rahmen, { titel: 'Auswahl als neues Bild ausschneiden', seitenId: s.seiteId });
          if (id) ui.toast('Neues Bild eingefügt. Es liegt genau über dem Ausschnitt.', 'ok');
        });
      });
    });
  }
  function umkehren() {
    if (!sel) return;
    var m = P.umkehren(sel.maske), n = zaehle(m);
    if (!n) { loesche(); ui.toast('Alles war gewählt, nun ist nichts mehr gewählt.', 'hinweis'); return; }
    sel.maske = m; sel.anzahl = n;
    setzeAuswahl(sel);
  }

  /* ---------- Bereich rechts ---------- */
  function aktualisierePanel() {
    if (statusEl && statusEl.isConnected !== false) statusEl.textContent = sel ? 'Gewählt: ' + zahlText(sel.anzahl) + ' Bildpunkte.' : 'Nichts gewählt. Klicke ein Bild an.';
    ['durchsichtig', 'ausschneiden', 'umkehren', 'aufheben'].forEach(function (k) {
      var b = knoepfe[k]; if (b) b.disabled = !sel || arbeitet;
    });
  }
  function zeichnePanel(blatt) {
    var e1 = ladeEinst();
    knoepfe = {};
    var tol = el('input', { class: 'lw-eingabe lw-eingabe--zahl', type: 'number', min: '0', max: '255', step: '1', inputmode: 'numeric', 'aria-label': 'Toleranz (0 bis 255)', data: { feld: 'zb-toleranz' } });
    tol.value = String(e1.toleranz);
    tol.addEventListener('change', function () {
      var v = parseFloat(String(tol.value).replace(',', '.'));
      if (!isFinite(v)) { tol.value = String(e1.toleranz); return; }
      e1.toleranz = P.rundeToleranz(v); tol.value = String(e1.toleranz); merkeEinst();
    });
    function schalter(text, schluessel, feld) {
      var cb = el('input', { type: 'checkbox', class: 'lw-schalter', data: { feld: feld } });
      cb.checked = !!e1[schluessel];
      cb.addEventListener('change', function () { e1[schluessel] = cb.checked; merkeEinst(); });
      return el('label', { class: 'lw-feld lw-zb-schalter' }, [cb, el('span', { text: text })]);
    }
    var auf = el('select', { class: 'lw-auswahl', 'aria-label': 'Aufnahmebereich', data: { feld: 'zb-aufnahme' } }, P.AUFNAHMEBEREICHE.map(function (n) {
      var o = el('option', { value: String(n), text: n === 1 ? 'Punkt' : n + ' × ' + n }); if (n === e1.aufnahmebereich) o.selected = true; return o;
    }));
    auf.addEventListener('change', function () { var v = +auf.value; if (P.AUFNAHMEBEREICHE.indexOf(v) >= 0) { e1.aufnahmebereich = v; merkeEinst(); } auf.blur(); });
    statusEl = el('p', { class: 'lw-zb-status', 'aria-live': 'polite' });
    function knopf(schluessel, text, art, fn) { var b = ui.knopf(text, art, fn); b.setAttribute('data-feld', 'zb-' + schluessel); knoepfe[schluessel] = b; return b; }
    blatt.appendChild(el('div', { class: 'lw-kachel lw-feldgruppe lw-zb-einstellungen' }, [
      el('h2', { text: 'Zauberstab' }),
      el('p', { class: 'lw-zb-hilfe', text: 'Klick wählt ähnliche Farben. ⇧ fügt dazu, ⌥ nimmt weg, ⇧⌥ behält den Schnitt. Esc hebt auf.' }),
      el('label', { class: 'lw-feld' }, [el('span', { text: 'Toleranz' }), tol]),
      schalter('Benachbart', 'benachbart', 'zb-benachbart'),
      schalter('Glätten', 'glaetten', 'zb-glaetten'),
      el('label', { class: 'lw-feld' }, [el('span', { text: 'Aufnahmebereich' }), auf])
    ]));
    blatt.appendChild(el('div', { class: 'lw-kachel lw-feldgruppe lw-zb-aktionen' }, [
      el('h2', { text: 'Auswahl' }), statusEl,
      knopf('durchsichtig', 'Durchsichtig machen', 'haupt', durchsichtigMachen),
      knopf('ausschneiden', 'Als neues Bild ausschneiden', 'ghost', ausschneiden),
      knopf('umkehren', 'Auswahl umkehren', 'ghost', umkehren),
      knopf('aufheben', 'Auswahl aufheben', 'ghost', loesche)
    ]));
    aktualisierePanel();
  }
  function symbolAnmelden() {   // Zauberstab-Symbol im 24er-Kasten (gleiche Striche wie die Werkzeugleiste)
    if (LW.glas && LW.glas.symbol) LW.glas.symbol('zauberstab-bild', '<path d="M4.5 19.5l10-10"/><path d="M13 8l3 3"/><path d="M17 3.5v3"/><path d="M15.5 5h3"/><path d="M20 9.5v2"/><path d="M19 10.5h2"/><path d="M10 3.5v2"/><path d="M9 4.5h2"/>', 24);
  }
  symbolAnmelden();
  if (LW.bereiche && LW.bereiche.registriere) {
    LW.bereiche.registriere({ id: ART, name: 'Zauberstab', symbol: 'zauberstab-bild', prio: 35, sichtbarWenn: aktiv, zeichne: zeichnePanel });
  }

  /* ---------- Ereignisse ---------- */
  LW.an('start', function () {
    symbolAnmelden();
    var fl = document.getElementById('lw-arbeitsflaeche');
    if (fl) {
      fl.addEventListener('pointerdown', beiPointerAb, true);
      fl.addEventListener('mousedown', beiMausAbSperre, true);
      fl.addEventListener('click', beiKlickSperre, true);
      fl.addEventListener('dblclick', beiKlickSperre, true);
    }
    window.addEventListener('keydown', beiTaste, true);
  });
  LW.an('werkzeug', function (d) {
    var an = !!d && d.art === ART;
    if (!an) { loesche(); cache = []; }
    LW.melde('bereiche-neu', { id: ART });
    if (an && LW.bereiche && LW.bereiche.zeige) { try { LW.bereiche.zeige(ART); } catch (e) { /* egal */ } }
  });
  /* Das Dokument ändert sich (auch Rückgängig, Verschieben): Auswahl prüfen, Striche neu setzen */
  LW.an('doc-geaendert', function () {
    if (!sel) return;
    var z = B.ziel(sel.art === 'frei' ? { rahmenId: sel.id } : { blockId: sel.id });
    if (!z || mediumIdVon(z) !== sel.medienId) { loesche(); return; }
    planeAmeisen();
  });
  LW.an('doc-geladen', function () { loesche(); cache = []; });
  LW.an('modus', function () { if (sel) loesche(); });
  LW.an('ansicht', function (a) { if (a !== 'editor' && sel) loesche(); else if (sel) planeAmeisen(); });

  /* ---------- Öffentlich ---------- */
  LW.zauberstabBild = {
    auswahl: function () { return sel ? { art: sel.art, id: sel.id, medienId: sel.medienId, anzahl: sel.anzahl } : null; },
    aufheben: loesche,
    umkehren: umkehren,
    durchsichtigMachen: durchsichtigMachen,
    ausschneiden: ausschneiden,
    einstellungen: function () { return JSON.parse(JSON.stringify(ladeEinst())); },
    logik: logik
  };
})();
