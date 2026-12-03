/* == 63h-fuellung-menue.js: Farbeimer-Befehl, Office-Menue, Verlauf-, Bild- und Struktur-Dialoge (Farbeimer). ==
   - Geteilter Band-Knopf «Füllfarbe» (Klick = letzte Fuellung, Pfeil = Office-Menue).
   - Vorrang wie in Office: 1. gewaehlte Objekte (Einzel/Mehrfach), 2. Tabellenzellen, 3. Absaetze.
   - Live-Vorschau beim Darueberfahren ohne Rueckgaengig-Schritt; ein Rueckgaengig-Schritt bei Wahl.
   - Tastaturbedienung (Pfeile, Enter, Esc), Bildschirmleser-Namen, «Nur hoher Kontrast». */
(function () {
  'use strict';
  var LW = window.LW, ui = LW.ui, el = ui.el, F = LW.fuellung;
  var FM = LW.fuellungMenue = {};
  var offen = null;
  var unterOffen = null;
  var nurHoherKontrast = false;

  /* ---------- Ziel-Ermittlung (Vorrang wie in Office: Objekte > Zellen > Absaetze) ---------- */
  function istSchreibgeschuetzt() {
    var d = LW.zustand && LW.zustand.doc;
    if (!d) return 'Öffne zuerst ein Dokument.';
    if (LW.zustand.modus === 'lernende') return 'In der Lernendenansicht kannst du nichts ändern.';
    if (d.art === 'htmldossier' || d.art === 'htmloriginal') return 'Im HTML-Dossier lässt sich die Füllfarbe nicht ändern.';
    if (LW.schutzAktiv && LW.schutzAktiv()) return 'Das Dokument ist geschützt.';
    return null;
  }

  function istFarbbarerRahmen(r) {
    if (!r) return false;
    if (r.typ === 'text' || r.typ === 'bild') return true;
    if (r.typ === 'form') return !(LW.formen && LW.formen.istLinie && LW.formen.istLinie(r.form));
    return false;
  }

  function gewaehlteTabellenzellen() {
    var sel = window.getSelection && window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    var r = sel.getRangeAt(0);
    var n = r.startContainer;
    if (n && n.nodeType === 3) n = n.parentNode;
    var td = n && n.closest ? n.closest('td,th') : null;
    var tbl = td && td.closest ? td.closest('table[data-block]') : null;
    if (!tbl) return null;
    var bid = tbl.getAttribute('data-block');
    var f = LW.block && LW.block(bid);
    if (!f || !f.block || f.block.typ !== 'tabelle') return null;

    var tds = [];
    var alle = tbl.querySelectorAll('td,th');
    for (var i = 0; i < alle.length; i++) {
      var z = alle[i];
      if (z === td || (!r.collapsed && sel.containsNode && sel.containsNode(z, true))) {
        tds.push(z);
      }
    }
    if (!tds.length) tds.push(td);

    var zellen = [];
    tds.forEach(function (cell) {
      var tr = cell.parentNode;
      var ri = tr ? Array.prototype.indexOf.call(tbl.rows, tr) : -1;
      if (ri < 0 || !f.block.zeilen || !f.block.zeilen[ri]) return;
      var zeile = f.block.zeilen[ri], cs = [], ci;
      for (ci = 0; ci < zeile.length; ci++) if (zeile[ci] && !zeile[ci].weg) cs.push(ci);
      var k = Array.prototype.indexOf.call(tr.cells, cell);
      var col = cs[k] === undefined ? k : cs[k];
      if (zeile[col]) zellen.push({ r: ri, c: col, td: cell });
    });
    return zellen.length ? { ok: true, art: 'zellen', blockId: bid, seiteId: f.seite.id, zellen: zellen } : null;
  }

  function ermittleZiel() {
    var sperre = istSchreibgeschuetzt();
    if (sperre) return { ok: false, grund: sperre };
    var O = LW.objekte;
    if (O && O.gewaehlteRahmen) {
      var rahmen = O.gewaehlteRahmen();
      if (rahmen && rahmen.length) {
        if (O.logik && O.logik.irgendGesperrt && O.logik.irgendGesperrt(rahmen)) {
          return { ok: false, grund: 'Das gewählte Objekt ist gesperrt.' };
        }
        var gut = rahmen.filter(istFarbbarerRahmen);
        if (!gut.length) return { ok: false, grund: 'Linien haben keine Füllung.' };
        return { ok: true, art: 'objekte', rahmen: gut, ids: gut.map(function (x) { return x.id; }), seiteId: O.seitenId ? O.seitenId() : null };
      }
    }
    var tz = gewaehlteTabellenzellen();
    if (tz) return tz;

    var E = LW.editor;
    if (E && E.auswahl) {
      var a = E.auswahl();
      if (a && a.blockIds && a.blockIds.length) {
        var ids = a.blockIds.filter(function (id) {
          var f = LW.block && LW.block(id);
          return f && f.block && f.block.typ === 'absatz';
        });
        if (ids.length) {
          var f0 = LW.block(ids[0]);
          return { ok: true, art: 'absaetze', blockIds: ids, seiteId: f0 && f0.seite ? f0.seite.id : null };
        }
      }
    }
    return { ok: false, grund: 'Wähle zuerst ein Objekt, eine Tabellenzelle oder einen Absatz.' };
  }
  FM.ermittleZiel = ermittleZiel;

  /* Referenz-Textfarbe des Ziels fuer «Nur hoher Kontrast» */
  function zielTextFarbe(ziel, doc) {
    var vorgabe = LW.farbe(doc, '@text', '#2C100E');
    if (!ziel || !ziel.ok) return vorgabe;
    if (ziel.art === 'objekte' && ziel.rahmen[0]) {
      var r = ziel.rahmen[0];
      if (r.typ === 'form' && r.textfarbe) return LW.farbe(doc, r.textfarbe, vorgabe);
    }
    if (ziel.art === 'absaetze' && ziel.blockIds[0]) {
      var f = LW.block && LW.block(ziel.blockIds[0]);
      var v = f && doc && doc.vorlagen && doc.vorlagen[f.block.vorlage];
      if (v && v.farbe) return LW.farbe(doc, v.farbe, vorgabe);
    }
    return vorgabe;
  }

  /* Aktuelle Fuellung des Ziels lesen (fuer Farbfenster-Startwert) */
  function aktuelleFuellung(ziel, doc) {
    if (!ziel || !ziel.ok) return { wert: null, art: null };
    if (ziel.art === 'objekte' && ziel.rahmen[0]) {
      var r = ziel.rahmen[0];
      if (r.typ === 'form') return { wert: r.fuellung || null, art: r.fuellungArt || null };
      var s = r.stil || {};
      return { wert: s.fuellung || null, art: s.fuellungArt || null };
    }
    if (ziel.art === 'zellen' && ziel.zellen[0]) {
      var fb = LW.block && LW.block(ziel.blockId);
      var z0 = ziel.zellen[0];
      var z = fb && fb.block && fb.block.zeilen && fb.block.zeilen[z0.r] && fb.block.zeilen[z0.r][z0.c];
      return { wert: z && z.abw && z.abw.fuellung || null, art: z && z.abw && z.abw.fuellungArt || null };
    }
    if (ziel.art === 'absaetze' && ziel.blockIds[0]) {
      var fa = LW.block && LW.block(ziel.blockIds[0]);
      return { wert: fa && fa.block && fa.block.flaeche || null, art: fa && fa.block && fa.block.flaecheArt || null };
    }
    return { wert: null, art: null };
  }

  /* ---------- DOM-Live-Vorschau (ohne Rueckgaengig-Schritt) ---------- */
  function vorschauStart(ziel) {
    var sicherung = [];
    if (!ziel || !ziel.ok) return sicherung;
    if (ziel.art === 'objekte') {
      ziel.ids.forEach(function (id) {
        var nodes = document.querySelectorAll('#lw-seiten .lw-rahmen[data-rahmen="' + id + '"]');
        Array.prototype.forEach.call(nodes, function (n) {
          var svg = n.querySelector('svg');
          sicherung.push({
            el: n,
            typ: n.getAttribute('data-typ') || 'text',
            bgc: n.style.backgroundColor,
            bgi: n.style.backgroundImage,
            bgs: n.style.backgroundSize,
            bgr: n.style.backgroundRepeat,
            bgp: n.style.backgroundPosition,
            svgHtml: svg ? svg.innerHTML : null
          });
        });
      });
    } else if (ziel.art === 'zellen') {
      ziel.zellen.forEach(function (z) {
        var n = z.td;
        if (!n) return;
        sicherung.push({
          el: n, typ: 'zelle',
          bgc: n.style.backgroundColor, bgi: n.style.backgroundImage,
          bgs: n.style.backgroundSize, bgr: n.style.backgroundRepeat, bgp: n.style.backgroundPosition
        });
      });
    } else if (ziel.art === 'absaetze') {
      ziel.blockIds.forEach(function (id) {
        var n = document.querySelector('#lw-seiten p.lw-b[data-block="' + id + '"]');
        if (!n) return;
        sicherung.push({
          el: n, typ: 'absatz',
          bgc: n.style.backgroundColor, bgi: n.style.backgroundImage,
          bgs: n.style.backgroundSize, bgr: n.style.backgroundRepeat, bgp: n.style.backgroundPosition
        });
      });
    }
    return sicherung;
  }

  function vorschauZeigen(sicherung, doc, wert, art) {
    sicherung.forEach(function (s) {
      if (s.typ === 'form') {
        var svg = s.el.querySelector('svg');
        if (!svg) return;
        if (s.svgHtml != null) svg.innerHTML = s.svgHtml;
        var fillWert = (wert === null && !art) ? 'none' : (F.svgDef(svg, doc, wert, art, 50, 32) || 'none');
        Array.prototype.forEach.call(svg.querySelectorAll('path[data-art="form"]'), function (p) {
          p.setAttribute('fill', fillWert);
        });
      } else {
        F.anElement(s.el, doc, wert, art, { transparent: wert === null && !art });
      }
    });
  }

  function vorschauZurueck(sicherung) {
    sicherung.forEach(function (s) {
      if (s.typ === 'form') {
        var svg = s.el.querySelector('svg');
        if (svg && s.svgHtml != null) svg.innerHTML = s.svgHtml;
      } else {
        s.el.style.backgroundColor = s.bgc;
        s.el.style.backgroundImage = s.bgi;
        s.el.style.backgroundSize = s.bgs;
        s.el.style.backgroundRepeat = s.bgr;
        s.el.style.backgroundPosition = s.bgp;
      }
    });
  }

  /* ---------- Fuellung dauerhaft anwenden (ein Rueckgaengig-Schritt) ---------- */
  function bereinigeStil(r) {
    if (r.stil && !Object.keys(r.stil).length) delete r.stil;
  }

  function wendeAn(ziel, wert, art) {
    if (!ziel || !ziel.ok) return false;
    var normA = art ? F.normArt(art) : null;
    var sauberW = normA ? null : (wert && F.istFarbwert(wert) ? (wert.charAt(0) === '#' ? wert.toUpperCase() : wert) : null);
    var seiten = ziel.seiteId ? [ziel.seiteId] : undefined;

    var ok = LW.aendern('Füllfarbe ändern', function (doc) {
      if (ziel.art === 'objekte') {
        ziel.ids.forEach(function (id) {
          var f = LW.objekte && LW.objekte.finde ? LW.objekte.finde(id, doc) : null;
          if (!f || !f.rahmen || !istFarbbarerRahmen(f.rahmen)) return;
          var r = f.rahmen;
          if (r.typ === 'form') {
            if (normA) {
              r.fuellungArt = JSON.parse(JSON.stringify(normA));
              r.fuellung = F.ersteFarbe(doc, null, normA);
            } else if (sauberW) {
              r.fuellung = sauberW;
              delete r.fuellungArt;
            } else {
              r.fuellung = null;
              delete r.fuellungArt;
            }
          } else {
            r.stil = r.stil && typeof r.stil === 'object' ? r.stil : {};
            if (normA) {
              r.stil.fuellungArt = JSON.parse(JSON.stringify(normA));
              var ef = F.ersteFarbe(doc, null, normA);
              if (ef) r.stil.fuellung = ef; else delete r.stil.fuellung;
            } else if (sauberW) {
              r.stil.fuellung = sauberW;
              delete r.stil.fuellungArt;
            } else {
              delete r.stil.fuellung;
              delete r.stil.fuellungArt;
            }
            bereinigeStil(r);
          }
        });
      } else if (ziel.art === 'zellen') {
        var fb = LW.block && LW.block(ziel.blockId, doc);
        if (!fb || !fb.block || !fb.block.zeilen) return;
        ziel.zellen.forEach(function (zc) {
          var z = fb.block.zeilen[zc.r] && fb.block.zeilen[zc.r][zc.c];
          if (!z) return;
          z.abw = z.abw && typeof z.abw === 'object' ? z.abw : {};
          if (normA) {
            z.abw.fuellungArt = JSON.parse(JSON.stringify(normA));
            z.abw.fuellung = F.ersteFarbe(doc, null, normA) || '';
          } else if (sauberW) {
            z.abw.fuellung = sauberW;
            delete z.abw.fuellungArt;
          } else {
            z.abw.fuellung = '';
            delete z.abw.fuellungArt;
          }
        });
      } else if (ziel.art === 'absaetze') {
        ziel.blockIds.forEach(function (id) {
          var fa = LW.block && LW.block(id, doc);
          if (!fa || !fa.block || fa.block.typ !== 'absatz') return;
          var b = fa.block;
          if (normA) {
            b.flaecheArt = JSON.parse(JSON.stringify(normA));
            var ef2 = F.ersteFarbe(doc, null, normA);
            if (ef2) b.flaeche = ef2; else delete b.flaeche;
          } else if (sauberW) {
            b.flaeche = sauberW;
            delete b.flaecheArt;
          } else {
            delete b.flaeche;
            delete b.flaecheArt;
          }
        });
      }
    }, { seiten: seiten });

    if (ok && (sauberW || normA)) {
      F.letzteMerken({ wert: sauberW, art: normA });
    }
    return ok;
  }
  FM.wendeAn = wendeAn;

  /* ---------- Untermenues & Dialoge: Verlauf, Bild, Struktur ---------- */
  function schliesseUnter() {
    if (unterOffen && unterOffen.parentNode) unterOffen.parentNode.removeChild(unterOffen);
    unterOffen = null;
  }
  function schliesseAlles(mitRueck) {
    schliesseUnter();
    if (!offen) return;
    var o = offen;
    offen = null;
    document.removeEventListener('mousedown', o.beiAussen, true);
    document.removeEventListener('keydown', o.beiKey, true);
    if (o.el && o.el.parentNode) o.el.parentNode.removeChild(o.el);
    if (o.anker) o.anker.setAttribute('aria-expanded', 'false');
    if (mitRueck && o.sicherung) vorschauZurueck(o.sicherung);
  }
  FM.schliesse = function () { schliesseAlles(true); };

  /* Dialog: Weitere Farbverlaeufe */
  function oeffneVerlaufDialog(ziel, sicherung, startArt) {
    var doc = LW.zustand && LW.zustand.doc;
    var z = startArt && startArt.art === 'verlauf' ? JSON.parse(JSON.stringify(F.normArt(startArt))) : F.verlaufVorlagen()[0];
    var aktivIdx = 0;

    var vorschauBox = el('div', { class: 'lw-vg-vorschau' });
    var formSel = el('select', { class: 'lw-eingabe', 'aria-label': 'Art des Verlaufs' }, [
      el('option', { value: 'linear', text: 'Linear' }),
      el('option', { value: 'radial', text: 'Radial' })
    ]);
    formSel.value = z.form;
    var winkelInp = el('input', { type: 'number', class: 'lw-eingabe', min: '0', max: '360', value: String(z.winkel), 'aria-label': 'Winkel in Grad' });
    var leiste = el('div', { class: 'lw-vg-leiste', title: 'Klicke auf die Leiste, um einen Farbstopp hinzuzufügen' });

    var stoppFarbeBtn = el('button', { type: 'button', class: 'lw-fm-farbknopf', 'aria-label': 'Farbe dieses Stopps wählen' }, [el('i'), el('span', { text: 'Farbe' })]);
    var stoppPosInp = el('input', { type: 'number', class: 'lw-eingabe', min: '0', max: '100', 'aria-label': 'Position in Prozent' });
    var stoppDkInp = el('input', { type: 'number', class: 'lw-eingabe', min: '0', max: '100', 'aria-label': 'Deckkraft in Prozent' });
    var stoppWegBtn = ui.knopf('Entfernen', 'ghost', function () {
      if (z.stopps.length <= 2) return;
      z.stopps.splice(aktivIdx, 1);
      aktivIdx = Math.max(0, aktivIdx - 1);
      aktualisiere();
    });

    function aktualisiere() {
      z = F.normArt(z);
      if (aktivIdx >= z.stopps.length) aktivIdx = z.stopps.length - 1;
      var cssV = F.verlaufCss(doc, z);
      vorschauBox.style.background = cssV;
      leiste.style.background = F.verlaufCss(doc, { art: 'verlauf', form: 'linear', winkel: 90, stopps: z.stopps });
      leiste.textContent = '';
      z.stopps.forEach(function (st, idx) {
        var hx = LW.farbe(doc, st.farbe, '#9A4A22');
        var k = el('button', {
          type: 'button',
          class: 'lw-vg-stopp' + (idx === aktivIdx ? ' ist-aktiv' : ''),
          style: { left: st.pos + '%', backgroundColor: hx },
          'aria-label': 'Farbstopp ' + (idx + 1) + ' bei ' + st.pos + ' Prozent'
        });
        k.addEventListener('pointerdown', function (ev) {
          ev.stopPropagation();
          aktivIdx = idx;
          aktualisiere();
          if (k.setPointerCapture) k.setPointerCapture(ev.pointerId);
          function move(e2) {
            var r = leiste.getBoundingClientRect();
            st.pos = Math.max(0, Math.min(100, Math.round(((e2.clientX - r.left) / r.width) * 100)));
            aktualisiere();
          }
          function up() { k.removeEventListener('pointermove', move); k.removeEventListener('pointerup', up); }
          k.addEventListener('pointermove', move);
          k.addEventListener('pointerup', up);
        });
        leiste.appendChild(k);
      });
      var akt = z.stopps[aktivIdx];
      stoppFarbeBtn.querySelector('i').style.backgroundColor = LW.farbe(doc, akt.farbe, '#9A4A22');
      stoppPosInp.value = String(Math.round(akt.pos));
      stoppDkInp.value = String(Math.round((akt.deckkraft == null ? 1 : akt.deckkraft) * 100));
      stoppWegBtn.disabled = z.stopps.length <= 2;
      winkelInp.disabled = z.form === 'radial';
      vorschauZeigen(sicherung, doc, null, z);
    }

    leiste.addEventListener('click', function (ev) {
      if (ev.target !== leiste) return;
      var r = leiste.getBoundingClientRect();
      var pos = Math.max(0, Math.min(100, Math.round(((ev.clientX - r.left) / r.width) * 100)));
      z.stopps.push({ pos: pos, farbe: z.stopps[aktivIdx].farbe, deckkraft: 1 });
      z.stopps.sort(function (a, b) { return a.pos - b.pos; });
      for (var i = 0; i < z.stopps.length; i++) if (z.stopps[i].pos === pos) { aktivIdx = i; break; }
      aktualisiere();
    });
    formSel.addEventListener('change', function () { z.form = formSel.value; aktualisiere(); });
    winkelInp.addEventListener('input', function () { var w = parseFloat(winkelInp.value); if (isFinite(w)) { z.winkel = w; aktualisiere(); } });
    stoppPosInp.addEventListener('input', function () { var p = parseFloat(stoppPosInp.value); if (isFinite(p)) { z.stopps[aktivIdx].pos = p; aktualisiere(); } });
    stoppDkInp.addEventListener('input', function () { var d = parseFloat(stoppDkInp.value); if (isFinite(d)) { z.stopps[aktivIdx].deckkraft = Math.max(0, Math.min(100, d)) / 100; aktualisiere(); } });
    stoppFarbeBtn.addEventListener('click', function () {
      var st = z.stopps[aktivIdx], altF = st.farbe, altA = st.deckkraft;
      LW.farbfenster.oeffne({
        wert: st.farbe,
        titel: 'Farbe für Verlaufsstopp',
        mitAlpha: true,
        alpha: st.deckkraft,
        beiVorschau: function (hx, al) { st.farbe = hx; st.deckkraft = al; aktualisiere(); },
        beiWahl: function (hx, al) { st.farbe = hx; st.deckkraft = al; aktualisiere(); },
        beiAbbruch: function () { st.farbe = altF; st.deckkraft = altA; aktualisiere(); }
      });
    });

    var inhalt = el('div', {}, [
      vorschauBox,
      el('div', { class: 'lw-vg-zeile' }, [
        el('label', { class: 'lw-feld' }, [el('span', { text: 'Art' }), formSel]),
        el('label', { class: 'lw-feld' }, [el('span', { text: 'Winkel (°)' }), winkelInp])
      ]),
      el('div', { class: 'lw-fm-titel', text: 'Farbstopps (Klick auf Leiste fügt Stopp hinzu)' }),
      leiste,
      el('div', { class: 'lw-vg-stopp-details' }, [
        stoppFarbeBtn,
        el('label', { class: 'lw-feld' }, [el('span', { text: 'Position (%)' }), stoppPosInp]),
        el('label', { class: 'lw-feld' }, [el('span', { text: 'Deckkraft (%)' }), stoppDkInp]),
        stoppWegBtn
      ])
    ]);
    aktualisiere();
    ui.dialog({
      titel: 'Farbverlauf anpassen',
      breite: 460,
      inhalt: inhalt,
      knoepfe: [
        { text: 'Abbrechen', art: 'ghost', aktion: function () { vorschauZurueck(sicherung); } },
        { text: 'Übernehmen', art: 'haupt', aktion: function () { vorschauZurueck(sicherung); wendeAn(ziel, null, z); } }
      ]
    });
  }

  /* Dialog: Bild als Fuellung (Mediathek der App oder von Festplatte, Strecken / Kacheln) */
  function oeffneBildDialog(ziel, sicherung, startArt) {
    var doc = LW.zustand && LW.zustand.doc;
    var gewaehltId = startArt && startArt.art === 'bild' ? startArt.medienId : null;
    var modus = startArt && startArt.art === 'bild' && startArt.einpassen === 'kacheln' ? 'kacheln' : 'strecken';

    var dateiInp = el('input', { type: 'file', accept: 'image/*', class: 'lw-nur-leser', 'aria-label': 'Bilddatei wählen' });
    var modusSel = el('select', { class: 'lw-eingabe', 'aria-label': 'Bildanpassung' }, [
      el('option', { value: 'strecken', text: 'Strecken (Fläche ausfüllen)' }),
      el('option', { value: 'kacheln', text: 'Kacheln (wiederholen)' })
    ]);
    modusSel.value = modus;
    var medienBox = el('div', { class: 'lw-bf-medien' });
    var status = el('p', { class: 'lw-leise', text: gewaehltId ? 'Gewähltes Bild aus der Mediathek.' : 'Wähle ein Bild aus dem Dokument oder von deinem Computer.' });

    function vorschauBild() {
      if (!gewaehltId) return;
      vorschauZeigen(sicherung, doc, null, { art: 'bild', medienId: gewaehltId, einpassen: modusSel.value });
    }
    modusSel.addEventListener('change', vorschauBild);

    /* Vorhandene Medien im Dokument sammeln (ohne doppelte Speicherung) */
    var ids = {};
    if (doc && doc.seiten) {
      doc.seiten.forEach(function (s) {
        (s.rahmen || []).forEach(function (r) {
          if (r.medienId) ids[r.medienId] = 1;
          if (r.stil && r.stil.fuellungArt && r.stil.fuellungArt.medienId) ids[r.stil.fuellungArt.medienId] = 1;
          if (r.fuellungArt && r.fuellungArt.medienId) ids[r.fuellungArt.medienId] = 1;
        });
      });
    }
    var liste = Object.keys(ids);
    if (liste.length && LW.medien && LW.medien.url) {
      liste.forEach(function (mid) {
        var b = el('button', { type: 'button', class: 'lw-bf-medium' + (mid === gewaehltId ? ' ist-aktiv' : ''), 'aria-label': 'Vorhandenes Bild wählen' });
        LW.medien.url(mid).then(function (u) { b.appendChild(el('img', { src: u, alt: '' })); }).catch(function () {});
        b.addEventListener('click', function () {
          gewaehltId = mid;
          Array.prototype.forEach.call(medienBox.children, function (c) { c.classList.remove('ist-aktiv'); });
          b.classList.add('ist-aktiv');
          status.textContent = 'Bild aus der Mediathek gewählt.';
          vorschauBild();
        });
        medienBox.appendChild(b);
      });
    } else {
      medienBox.appendChild(el('p', { class: 'lw-leise', text: 'In diesem Dokument liegen noch keine Bilder.' }));
    }

    var dateiKnopf = ui.knopf('Bild vom Computer wählen …', 'ghost', function () { dateiInp.click(); });
    dateiInp.addEventListener('change', function () {
      var f = dateiInp.files && dateiInp.files[0];
      if (!f || !LW.medien || !LW.medien.ausBlob) return;
      status.textContent = 'Bild wird geladen …';
      LW.medien.ausBlob(f, f.name).then(function (m) {
        return LW.medien.speichere(m);
      }).then(function (gesp) {
        gewaehltId = gesp.id;
        status.textContent = 'Bild «' + (f.name || 'Datei') + '» übernommen.';
        vorschauBild();
      }).catch(function (err) {
        status.textContent = LW.fehlerText ? LW.fehlerText(err, 'Das Bild liess sich nicht laden') : 'Das Bild liess sich nicht laden.';
      });
    });

    var inhalt = el('div', {}, [
      el('div', { class: 'lw-fm-titel', text: 'Aus der Mediathek dieses Dokuments' }),
      medienBox,
      el('div', { class: 'lw-vg-zeile' }, [dateiKnopf, dateiInp]),
      el('label', { class: 'lw-feld' }, [el('span', { text: 'Darstellung' }), modusSel]),
      status
    ]);

    ui.dialog({
      titel: 'Bild als Füllung',
      breite: 440,
      inhalt: inhalt,
      knoepfe: [
        { text: 'Abbrechen', art: 'ghost', aktion: function () { vorschauZurueck(sicherung); } },
        { text: 'Übernehmen', art: 'haupt', aktion: function () {
          if (!gewaehltId) { ui.toast('Wähle zuerst ein Bild aus.', 'hinweis'); return false; }
          vorschauZurueck(sicherung);
          wendeAn(ziel, null, { art: 'bild', medienId: gewaehltId, einpassen: modusSel.value });
        } }
      ]
    });
  }

  /* Untermenue: Farbverlauf */
  function oeffneVerlaufUnter(zeileEl, ziel, sicherung) {
    schliesseUnter();
    var doc = LW.zustand && LW.zustand.doc;
    var r = zeileEl.getBoundingClientRect();
    var box = el('div', { class: 'lw-fm-unter', role: 'menu', 'aria-label': 'Farbverläufe' });
    box.appendChild(el('div', { class: 'lw-fm-titel', text: 'Design-Farbverläufe' }));
    var kacheln = el('div', { class: 'lw-fm-kacheln' });
    F.verlaufVorlagen().forEach(function (v) {
      var k = el('button', {
        type: 'button', class: 'lw-fm-kachel',
        style: { background: F.verlaufCss(doc, v) },
        'aria-label': 'Farbverlauf: ' + v.name, title: v.name
      });
      k.addEventListener('mouseenter', function () { vorschauZeigen(sicherung, doc, null, v); });
      k.addEventListener('mouseleave', function () { vorschauZurueck(sicherung); });
      k.addEventListener('click', function () {
        schliesseAlles(true);
        wendeAn(ziel, null, v);
      });
      kacheln.appendChild(k);
    });
    box.appendChild(kacheln);
    box.appendChild(el('div', { class: 'lw-fm-trenner' }));
    var mehr = el('button', { type: 'button', class: 'lw-fm-zeile', text: 'Weitere Farbverläufe …' });
    mehr.addEventListener('click', function () {
      var akt = aktuelleFuellung(ziel, doc).art;
      schliesseAlles(false);
      oeffneVerlaufDialog(ziel, sicherung, akt);
    });
    box.appendChild(mehr);
    document.body.appendChild(box);
    unterOffen = box;
    var links = r.right + 4 + 264 <= window.innerWidth ? r.right + 4 : Math.max(8, r.left - 268);
    var oben = Math.min(r.top, Math.max(8, window.innerHeight - box.offsetHeight - 8));
    box.style.left = links + 'px';
    box.style.top = oben + 'px';
  }

  /* Untermenue: Struktur (16 Word w:shd Muster + Vorder-/Hintergrundfarbe) */
  function oeffneStrukturUnter(zeileEl, ziel, sicherung) {
    schliesseUnter();
    var doc = LW.zustand && LW.zustand.doc;
    var akt = aktuelleFuellung(ziel, doc).art;
    var fgWert = (akt && akt.art === 'struktur' && akt.farbe) ? akt.farbe : '@akzent';
    var bgWert = (akt && akt.art === 'struktur' && akt.hintergrund) ? akt.hintergrund : '@hintergrund';

    var r = zeileEl.getBoundingClientRect();
    var box = el('div', { class: 'lw-fm-unter', role: 'menu', 'aria-label': 'Strukturen' });
    box.appendChild(el('div', { class: 'lw-fm-titel', text: 'Strukturmuster' }));
    var kacheln = el('div', { class: 'lw-fm-kacheln' });

    function zeichneMuster() {
      kacheln.textContent = '';
      var fgHex = LW.farbe(doc, fgWert, '#9A4A22'), bgHex = LW.farbe(doc, bgWert, '#FFFFFF');
      F.STRUKTUREN.forEach(function (m) {
        var art = { art: 'struktur', muster: m.id, farbe: fgWert, hintergrund: bgWert };
        var k = el('button', {
          type: 'button', class: 'lw-fm-kachel',
          style: {
            backgroundColor: bgHex,
            backgroundImage: F.strukturDataUrl(m.id, fgHex, bgHex),
            backgroundSize: m.gr + 'px ' + m.gr + 'px'
          },
          'aria-label': 'Struktur: ' + m.name, title: m.name
        });
        k.addEventListener('mouseenter', function () { vorschauZeigen(sicherung, doc, null, art); });
        k.addEventListener('mouseleave', function () { vorschauZurueck(sicherung); });
        k.addEventListener('click', function () {
          schliesseAlles(true);
          wendeAn(ziel, null, art);
        });
        kacheln.appendChild(k);
      });
    }
    zeichneMuster();
    box.appendChild(kacheln);

    var fgBtn = el('button', { type: 'button', class: 'lw-fm-farbknopf', 'aria-label': 'Vordergrundfarbe der Struktur wählen' }, [
      el('i', { style: { backgroundColor: LW.farbe(doc, fgWert, '#9A4A22') } }),
      el('span', { text: 'Vordergrund' })
    ]);
    var bgBtn = el('button', { type: 'button', class: 'lw-fm-farbknopf', 'aria-label': 'Hintergrundfarbe der Struktur wählen' }, [
      el('i', { style: { backgroundColor: LW.farbe(doc, bgWert, '#FFFFFF') } }),
      el('span', { text: 'Hintergrund' })
    ]);
    fgBtn.addEventListener('click', function () {
      LW.farbfenster.oeffne({
        wert: fgWert, titel: 'Vordergrundfarbe der Struktur',
        beiWahl: function (hx) { fgWert = hx; fgBtn.querySelector('i').style.backgroundColor = hx; zeichneMuster(); }
      });
    });
    bgBtn.addEventListener('click', function () {
      LW.farbfenster.oeffne({
        wert: bgWert, titel: 'Hintergrundfarbe der Struktur',
        beiWahl: function (hx) { bgWert = hx; bgBtn.querySelector('i').style.backgroundColor = hx; zeichneMuster(); }
      });
    });
    box.appendChild(el('div', { class: 'lw-fm-farben-zeile' }, [fgBtn, bgBtn]));

    document.body.appendChild(box);
    unterOffen = box;
    var links = r.right + 4 + 264 <= window.innerWidth ? r.right + 4 : Math.max(8, r.left - 268);
    var oben = Math.min(r.top, Math.max(8, window.innerHeight - box.offsetHeight - 8));
    box.style.left = links + 'px';
    box.style.top = oben + 'px';
  }

  /* ---------- Hauptmenue (Vorbild: vorbilder/office-fuellfarbe-menue.png) ---------- */
  FM.oeffne = function (anker) {
    if (offen) { schliesseAlles(true); return; }
    var ziel = ermittleZiel();
    if (!ziel.ok) { ui.toast(ziel.grund, 'hinweis'); return; }
    var doc = LW.zustand && LW.zustand.doc;
    var sicherung = vorschauStart(ziel);
    var refText = zielTextFarbe(ziel, doc);
    var akt = aktuelleFuellung(ziel, doc);

    var menue = el('div', { class: 'lw-fm-menue', role: 'menu', 'aria-label': 'Füllfarbe wählen' });
    var alleFelder = [];

    function wahlFeld(wert, hex, name, extra) {
      var b = el('button', {
        type: 'button',
        class: 'lw-fm-feld' + (akt.wert === wert && !akt.art ? ' ist-gewaehlt' : ''),
        role: 'menuitem',
        style: { backgroundColor: hex },
        'aria-label': name,
        title: name,
        data: { wert: wert, hex: hex }
      });
      if (extra && extra.reihe !== undefined) b.setAttribute('data-reihe', String(extra.reihe));
      b.addEventListener('mouseenter', function () { schliesseUnter(); vorschauZeigen(sicherung, doc, wert, null); });
      b.addEventListener('mouseleave', function () { vorschauZurueck(sicherung); });
      b.addEventListener('focus', function () { vorschauZeigen(sicherung, doc, wert, null); });
      b.addEventListener('click', function () {
        schliesseAlles(true);
        wendeAn(ziel, wert, null);
      });
      alleFelder.push(b);
      return b;
    }

    function filtereKontrast() {
      alleFelder.forEach(function (b) {
        var hx = b.getAttribute('data-hex');
        var gut = !nurHoherKontrast || F.hoherKontrast(hx, refText, 4.5);
        if (gut) b.removeAttribute('aria-disabled');
        else b.setAttribute('aria-disabled', 'true');
      });
    }

    /* 1. Nur hoher Kontrast */
    var hkInp = el('input', { type: 'checkbox' });
    hkInp.checked = nurHoherKontrast;
    hkInp.addEventListener('change', function () {
      nurHoherKontrast = hkInp.checked;
      filtereKontrast();
    });
    menue.appendChild(el('label', { class: 'lw-fm-kontrast' }, [hkInp, el('span', { text: 'Nur hoher Kontrast' })]));

    /* 2. Keine Fuellung */
    var keineBtn = el('button', { type: 'button', class: 'lw-fm-keine', role: 'menuitem', text: 'Keine Füllung' });
    keineBtn.addEventListener('mouseenter', function () { schliesseUnter(); vorschauZeigen(sicherung, doc, null, null); });
    keineBtn.addEventListener('mouseleave', function () { vorschauZurueck(sicherung); });
    keineBtn.addEventListener('click', function () { schliesseAlles(true); wendeAn(ziel, null, null); });
    menue.appendChild(keineBtn);

    /* 3. Designfarben (Grundreihe + 5 Abstufungsreihen) */
    menue.appendChild(el('div', { class: 'lw-fm-titel', text: 'Designfarben' }));
    var design = F.designReihen(doc);
    var gDesign = el('div', { class: 'lw-fm-gitter lw-fm-gitter--design' });
    design.spalten.forEach(function (sp) { gDesign.appendChild(wahlFeld(sp.wert, sp.hex, sp.name)); });
    menue.appendChild(gDesign);

    var gStufen = el('div', { class: 'lw-fm-stufen' });
    design.zeilen.forEach(function (reihe, ri) {
      reihe.forEach(function (z) { gStufen.appendChild(wahlFeld(z.wert, z.hex, z.name, { reihe: ri })); });
    });
    menue.appendChild(gStufen);

    /* 4. Standardfarben (10 Farben wie im Screenshot) */
    menue.appendChild(el('div', { class: 'lw-fm-titel', text: 'Standardfarben' }));
    var gStd = el('div', { class: 'lw-fm-gitter lw-fm-gitter--std' });
    F.STANDARDFARBEN.forEach(function (x) { gStd.appendChild(wahlFeld(x[0], x[0], x[1])); });
    menue.appendChild(gStd);

    /* 5. Zuletzt verwendet (bis zu 10 Farben) */
    var zuletzt = F.zuletztLesen();
    if (zuletzt.length) {
      menue.appendChild(el('div', { class: 'lw-fm-titel', text: 'Zuletzt verwendet' }));
      var gZul = el('div', { class: 'lw-fm-gitter lw-fm-gitter--zuletzt' });
      zuletzt.forEach(function (w) {
        var hx = LW.farbe(doc, w, null);
        if (hx) gZul.appendChild(wahlFeld(w, hx, 'Zuletzt verwendet: ' + (w.charAt(0) === '@' ? w : hx)));
      });
      menue.appendChild(gZul);
    }

    filtereKontrast();
    menue.appendChild(el('div', { class: 'lw-fm-trenner' }));

    /* 6. Weitere Fuellfarben, Bild, Farbverlauf, Struktur */
    function aktionsZeile(symName, text, mitPfeil, beiKlick, beiHover) {
      var links = el('span', { class: 'lw-fm-zeile-links' }, [ui.sym(symName), el('span', { text: text })]);
      var kinder = [links];
      if (mitPfeil) kinder.push(el('span', { class: 'lw-fm-zeile-pfeil', 'aria-hidden': 'true', text: '›' }));
      var b = el('button', { type: 'button', class: 'lw-fm-zeile', role: 'menuitem' }, kinder);
      b.addEventListener('click', beiKlick);
      if (beiHover) b.addEventListener('mouseenter', function () { beiHover(b); });
      else b.addEventListener('mouseenter', schliesseUnter);
      return b;
    }

    menue.appendChild(aktionsZeile('palette', 'Weitere Füllfarben …', false, function () {
      var startW = akt.wert || F.ersteFarbe(doc, akt.wert, akt.art) || '@akzent';
      schliesseAlles(false);
      LW.farbfenster.oeffne({
        wert: startW,
        titel: 'Weitere Füllfarben',
        mitAlpha: false,
        beiVorschau: function (hx) { vorschauZeigen(sicherung, doc, hx, null); },
        beiWahl: function (hx) { vorschauZurueck(sicherung); wendeAn(ziel, hx, null); },
        beiAbbruch: function () { vorschauZurueck(sicherung); }
      });
    }));

    menue.appendChild(aktionsZeile('bild', 'Bild …', false, function () {
      schliesseAlles(false);
      oeffneBildDialog(ziel, sicherung, akt.art);
    }));

    var verlZeile = aktionsZeile('verlauf', 'Farbverlauf', true, function () {
      oeffneVerlaufUnter(verlZeile, ziel, sicherung);
    }, function (b) { oeffneVerlaufUnter(b, ziel, sicherung); });
    menue.appendChild(verlZeile);

    var strZeile = aktionsZeile('raster', 'Struktur', true, function () {
      oeffneStrukturUnter(strZeile, ziel, sicherung);
    }, function (b) { oeffneStrukturUnter(b, ziel, sicherung); });
    menue.appendChild(strZeile);

    document.body.appendChild(menue);
    if (anker) {
      anker.setAttribute('aria-expanded', 'true');
      var ar = anker.getBoundingClientRect();
      var links = Math.max(8, Math.min(ar.left, window.innerWidth - menue.offsetWidth - 8));
      var oben = ar.bottom + 6;
      if (oben + menue.offsetHeight > window.innerHeight - 8) {
        oben = Math.max(8, ar.top - menue.offsetHeight - 6);
      }
      menue.style.left = links + 'px';
      menue.style.top = oben + 'px';
    } else {
      menue.style.left = '24px';
      menue.style.top = '96px';
    }

    function beiAussen(ev) {
      if (menue.contains(ev.target)) return;
      if (unterOffen && unterOffen.contains(ev.target)) return;
      if (anker && anker.contains(ev.target)) return;
      schliesseAlles(true);
    }
    function beiKey(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); schliesseAlles(true); return; }
      var fokusbar = Array.prototype.filter.call(menue.querySelectorAll('button:not([aria-disabled="true"]),input'), function (n) {
        return n.offsetParent !== null;
      });
      var idx = fokusbar.indexOf(document.activeElement);
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        var n1 = fokusbar[(idx + 1) % fokusbar.length];
        if (n1) n1.focus();
      } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        var n2 = fokusbar[(idx - 1 + fokusbar.length) % fokusbar.length];
        if (n2) n2.focus();
      }
    }
    document.addEventListener('mousedown', beiAussen, true);
    document.addEventListener('keydown', beiKey, true);
    offen = { el: menue, anker: anker, sicherung: sicherung, beiAussen: beiAussen, beiKey: beiKey };
    keineBtn.focus();
  };

  /* ---------- Befehl «fuellung.setzen» registrieren ---------- */
  LW.befehl('fuellung.setzen', {
    titel: 'Füllfarbe',
    aktiv: function () {
      var z = ermittleZiel();
      return z.ok ? true : z.grund;
    },
    ausfuehren: function (arg) {
      var z = ermittleZiel();
      if (!z.ok) { ui.toast(z.grund, 'hinweis'); return false; }
      if (arg === undefined || arg === null) {
        var letzte = F.letzteLesen();
        return wendeAn(z, letzte.wert, letzte.art);
      }
      if (arg === 'keine' || arg === '') return wendeAn(z, null, null);
      if (typeof arg === 'string') return wendeAn(z, arg, null);
      if (typeof arg === 'object') return wendeAn(z, arg.wert || null, arg.art || null);
      return false;
    }
  });

  /* Farbbalken unter dem Farbeimer im Band aktuell halten */
  FM.aktualisiereBalken = function () {
    var doc = LW.zustand && LW.zustand.doc;
    var letzte = F.letzteLesen();
    var striche = document.querySelectorAll('.lw-bo-eimer i');
    var hex = F.ersteFarbe(doc, letzte.wert, letzte.art) || LW.farbe(doc, '@akzent', '#9A4A22');
    Array.prototype.forEach.call(striche, function (st) {
      if (letzte.art && letzte.art.art === 'verlauf') {
        st.style.background = F.verlaufCss(doc, letzte.art);
      } else {
        st.style.background = hex;
      }
    });
  };
  if (LW.an) {
    LW.an('fuellung-letzte', FM.aktualisiereBalken);
    LW.an('doc-geaendert', FM.aktualisiereBalken);
  }
})();
