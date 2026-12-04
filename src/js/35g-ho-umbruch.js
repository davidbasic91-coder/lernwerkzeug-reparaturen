/* == 35g-ho-umbruch.js: Umbruch für Lernpfad-Seiten im HTML-Original (Etappe 5, BAUPLAN Task 5.1). Reine Logik, kein DOM.
   plane(messung) -> Schritt[]          aus Zahlen (Messung im Rahmen, macht die Leitung)
   wende(analyse, schritte) -> string   ändert die Quelle über LW.hoQuelle (ausschnitt, fuegeEin, entferne, setzeAttribut, ersetzeInnen, ersetzeBereich)

   Messung (Form):
   { seiten: [{ q, id, klassen, auto (data-lw-auto="1"), faden2 (direktes Kind .faden2), platz (px: Oberkante .faden2 − Oberkante erster Fluss-Block),
                ueberlauf? (nur Seiten ohne .faden2; dort ist platz = Seitenende − Oberkante erster Fluss-Block, nacht/ablehnungen), nr? (gedruckte Seitenzahl, sonst Index + 1),
                kinder: [{ q, tag, klassen, h (px inkl. margin-bottom), felder? (Anzahl Eingabefelder) }] }],   // kinder = alle direkten Element-Kinder der section, in Reihenfolge
     ids?: [alle Ids der Datei], verteilt?: true wenn die Datei schon an Lernende ging }
   q = Stelle in der Analyse (LW.hoQuelle.analysiere), mit der gemessen wurde.

   Schritte: { art: 'neueSeite', id, vorlage (q), nach (Id), platz }
             { art: 'verschiebe', kinder: [q], von (Id), nach (Id), wo: 'anfang'|'ende' }
             { art: 'entferneSeite', q, id }
             { art: 'nummern', karte: { alt: neu }, familien: [[Id, …]] }
             { art: 'meldung', typ: 'ueberlauf'|'zuGross'|'keineId'|'felder'|'loesung', seite?, text } */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var U = LW.hoUmbruch = {};
  var FEST = ['thumbs', 'faden2'], KOPF = ['band', 'lzbar', 'kopf', 'ww-top', 'opener'], SCHLUSS = ['thsrc', 'thfoot', 'goto', 'key', 'back', 'end'];   // .end: Entscheid David 03.12.2026, bleibt unten
  var TOL = 0.5;                       // px Spielraum beim Vergleich mit dem Platz
  var LEER = '(?:\\s|&nbsp;|&#160;|&#xa0;|&#xA0;|\\u00a0)+';

  function kl(x) { return Array.isArray(x) ? x : String(x || '').split(/\s+/).filter(Boolean); }
  function hat(b, liste) { var k = kl(b.klassen); for (var i = 0; i < liste.length; i++) if (k.indexOf(liste[i]) >= 0) return true; return false; }
  function kopiere(o, mehr) { var x = {}, k; for (k in o) x[k] = o[k]; for (k in mehr) x[k] = mehr[k]; return x; }
  function summe(liste) { var s = 0; liste.forEach(function (b) { s += +b.h || 0; }); return s; }

  /* Rollen: fest überall; Kopf nur als Folge oben, Schluss nur als Folge am Ende (vor .faden2); dazwischen Fluss */
  U.rollen = function (bloecke) {
    var r = bloecke.map(function (b) { return hat(b, FEST) ? 'fest' : null; }), i;
    for (i = 0; i < bloecke.length; i++) {
      if (r[i]) continue;
      if (hat(bloecke[i], KOPF) || bloecke[i].tag === 'h1') r[i] = 'kopf'; else break;
    }
    for (i = bloecke.length - 1; i >= 0; i--) {
      if (r[i] === 'fest') continue;
      if (r[i]) break;
      if (hat(bloecke[i], SCHLUSS)) r[i] = 'schluss'; else break;
    }
    return r.map(function (x) { return x || 'fluss'; });
  };

  /* Gruppen im Fluss: Überschrift h2–h6 bleibt beim folgenden Block, p.ww-cap bei der Tabelle unmittelbar davor */
  U.gruppen = function (bloecke, rollen) {
    rollen = rollen || U.rollen(bloecke);
    var gs = [], offen = [], vorherIdx = -2;          // vorherIdx: Index des letzten Blocks der letzten Gruppe
    bloecke.forEach(function (b, i) {
      if (rollen[i] !== 'fluss') return;
      if (/^h[2-6]$/.test(b.tag)) { offen.push(b); return; }
      var letzte = gs[gs.length - 1];
      if (!offen.length && letzte && b.tag === 'p' && hat(b, ['ww-cap']) && vorherIdx === i - 1 && bloecke[vorherIdx].tag === 'table') {
        letzte.kinder.push(b); letzte.h += +b.h || 0; vorherIdx = i; return;
      }
      var g = offen.concat([b]); offen = [];
      gs.push({ kinder: g, h: summe(g) }); vorherIdx = i;
    });
    if (offen.length) gs.push({ kinder: offen, h: summe(offen) });
    return gs;
  };

  /* Ketten: Grundseite mit .faden2, danach angrenzende Seiten mit Id = Grundname + genau ein Buchstabe b–z (t2w4w gehört zu t2w4) */
  function fortsetzung(grund, id) {
    return !!grund && typeof id === 'string' && id.length === grund.length + 1 && id.indexOf(grund) === 0 && /[b-z]/.test(id.charAt(grund.length));
  }
  function ohneFadenTeilbar(s) { return !s.faden2 && !!s.ueberlauf && !!s.id && +s.platz > 0; }
  U.ketten = function (seiten) {
    var ketten = [], akt = null;
    seiten.forEach(function (s, i) {
      if (!s.faden2) {   // nacht/ablehnungen: Seite ohne .faden2, die überläuft, bricht um wie Word (Platz bis zum Seitenende); Fortsetzungen des Werkzeugs gehören dazu
        if (akt && akt.ohne && s.auto && fortsetzung(akt.grund, s.id)) { akt.seiten.push(i); return; }
        if (ohneFadenTeilbar(s)) { akt = { grund: s.id, seiten: [i], ohne: true }; ketten.push(akt); return; }
        akt = null; return;
      }
      if (akt && fortsetzung(akt.grund, s.id)) akt.seiten.push(i);
      else { akt = { grund: s.id || '', seiten: [i] }; ketten.push(akt); }
    });
    return ketten;
  };
  /* Neue Id = Grundname + nächster freier Buchstabe nach dem höchsten der Kette (k1, k1b–k1d → k1e) */
  U.neueId = function (grund, kettenIds, alleIds) {
    if (!grund) return null;
    var hoch = 'a', belegt = {};
    (alleIds || []).concat(kettenIds || []).forEach(function (id) { belegt[id] = true; });
    (kettenIds || []).forEach(function (id) { if (fortsetzung(grund, id) && id.charAt(grund.length) > hoch) hoch = id.charAt(grund.length); });
    for (var c = hoch.charCodeAt(0) + 1; c <= 122; c++) { var id = grund + String.fromCharCode(c); if (!belegt[id]) return id; }
    return null;
  };

  function meldung(typ, text, seite) { var m = { art: 'meldung', typ: typ, text: text }; if (seite) m.seite = seite; return m; }
  function kopfWahl(bloecke, rollen) {   // der Kopf-Block, den neueSeite kopiert (bei neueSeiteHtml gleich gewählt): .band, sonst .kopf
    var kopf = bloecke.filter(function (b, i) { return rollen[i] === 'kopf'; });
    return kopf.filter(function (b) { return hat(b, ['band']); })[0] || kopf.filter(function (b) { return hat(b, ['kopf']); })[0] || null;
  }
  function zustand(s) {
    var r = U.rollen(s.kinder), kopf = [], schluss = [], wahl = kopfWahl(s.kinder, r), fremd = 0;
    s.kinder.forEach(function (b, i) {
      if (r[i] === 'kopf') { kopf.push(b); if (b !== wahl) fremd++; }   // fremd: Kopf-Block, den neueSeite nicht kopiert hätte (z. B. gewanderter lzbar): ist Inhalt, nie entfernen
      if (r[i] === 'schluss') schluss.push(b);
    });
    return { s: s, id: s.id, q: s.q, auto: !!s.auto, neu: false, platz: +s.platz || 0, rollen: r,
      kopfH: summe(kopf), schlussH: summe(schluss), schlussN: schluss.length, fremdN: fremd, gruppen: U.gruppen(s.kinder, r) };
  }
  function benutzt(z) { var h = z.schlussH; z.gruppen.forEach(function (g) { h += g.h; }); return h; }
  function kopfVorlage(s) { return kopfWahl(s.kinder, U.rollen(s.kinder)); }   // was die neue Seite vom Kopf übernimmt

  /* simuliere: wie plane, liefert zusätzlich die Messung nach dem Umbruch (gleiche Höhen, neue Seiten geschätzt) */
  U.simuliere = function (m) {
    var seiten = m.seiten || [], meld = [], neueSeiten = [], weg = [], aenderung = false;
    var alle = (m.ids || seiten.map(function (s) { return s.id; })).filter(Boolean);
    seiten.forEach(function (s) {
      if (!s.faden2 && s.ueberlauf && !ohneFadenTeilbar(s)) meld.push(meldung('ueberlauf', 'Seite «' + (s.id || '?') + '» läuft über. ' + (!s.id ? 'Sie hat keine Id; ohne Id lässt sich keine Fortsetzungsseite benennen.' : 'Ihr Seitenende liess sich nicht messen.'), s.id));
    });
    var ergebnis = U.ketten(seiten).map(function (k) {
      var Z = k.seiten.map(function (i) { return zustand(seiten[i]); }), vorher = Z.length;
      for (var j = 0; j < Z.length; j++) {
        var z = Z[j];
        while (benutzt(z) > z.platz + TOL && z.gruppen.length > 1) {
          var ziel = Z[j + 1];
          if (!ziel) {
            var vl = Z.filter(function (x) { return !x.neu; }).pop(), kb = kopfVorlage(vl.s);
            var id = U.neueId(k.grund, Z.map(function (x) { return x.id; }), alle);
            if (!id) { meld.push(meldung('keineId', 'Für die Fortsetzung von «' + k.grund + '» ist kein Buchstabe mehr frei.', k.grund)); break; }
            alle.push(id);
            ziel = { id: id, neu: true, auto: true, vorlage: vl, kopfBlock: kb, platz: vl.platz + vl.kopfH - (kb ? +kb.h || 0 : 0),
              kopfH: kb ? +kb.h || 0 : 0, schlussH: 0, schlussN: 0, gruppen: [] };
            Z.push(ziel);
          }
          ziel.gruppen.unshift(z.gruppen.pop());
        }
        if (benutzt(z) > z.platz + TOL) meld.push(meldung('zuGross', 'Seite «' + z.id + '»: Der Inhalt passt nicht auf eine Seite und lässt sich nicht weiter teilen.', z.id));
        /* zurückziehen (D9): nur aus Werkzeug-Seiten, leere Werkzeug-Seiten überspringen, nie über Davids Seiten hinweg */
        for (var n = j + 1; n < Z.length && Z[n].auto; ) {
          if (!Z[n].gruppen.length) { n++; continue; }
          if (benutzt(z) + Z[n].gruppen[0].h <= z.platz + TOL) z.gruppen.push(Z[n].gruppen.shift()); else break;
        }
      }
      var bleibt = Z.filter(function (z) { return !(z.auto && !z.gruppen.length && !z.schlussN && !z.fremdN); });
      Z.forEach(function (z) { if (bleibt.indexOf(z) < 0 && !z.neu) weg.push(z); });
      return { kette: k, Z: bleibt, alt: Z, geaendert: bleibt.length !== vorher };
    });

    /* Schritte aus dem Endstand: je Seite Segmente fremder Blöcke */
    var schritte = [], verschiebe = [], felder = false, herkunft = {};
    ergebnis.forEach(function (e) {
      e.alt.forEach(function (z) { if (!z.neu) z.s.kinder.forEach(function (b) { herkunft[b.q] = z.id; }); });
      var vorgaenger = e.Z.filter(function (z) { return !z.neu; }).pop();
      e.Z.forEach(function (z) {
        if (z.neu) {
          schritte.push({ art: 'neueSeite', id: z.id, vorlage: z.vorlage.q, nach: vorgaenger.id, platz: z.platz });
          vorgaenger = z; neueSeiten.push(z);
        }
        var eigene = false, seg = null;
        z.gruppen.forEach(function (g) {
          g.kinder.forEach(function (b) {
            var von = herkunft[b.q];
            if (von === z.id) { eigene = true; seg = null; return; }
            if (m.verteilt && b.felder > 0) felder = true;
            if (!seg || seg.von !== von) { seg = { art: 'verschiebe', kinder: [], von: von, nach: z.id, wo: eigene ? 'ende' : 'anfang' }; verschiebe.push(seg); }
            seg.kinder.push(b.q);
          });
        });
      });
    });
    schritte = schritte.concat(verschiebe);
    weg.forEach(function (z) { schritte.push({ art: 'entferneSeite', q: z.q, id: z.id }); });
    aenderung = schritte.length > 0;

    /* Seitenreihenfolge danach, Nummernkarte (ein Durchgang) und Familien */
    var reihe = [], wegIds = {};
    weg.forEach(function (z) { wegIds[z.id] = true; });
    schritte.forEach(function (x) { if (x.art === 'neueSeite') neueSeiten.forEach(function (z) { if (z.id === x.id) z.nachId = x.nach; }); });
    seiten.forEach(function (s) {
      if (!wegIds[s.id] || !(s.faden2 || s.auto)) reihe.push({ s: s });
      var kette = [s.id], weiter = true;
      while (weiter) {
        weiter = false;
        neueSeiten.forEach(function (z) { if (z.nachId === kette[kette.length - 1]) { reihe.push({ neu: z }); kette.push(z.id); weiter = true; } });
      }
    });
    var nr0 = seiten.length ? (seiten[0].nr || 1) : 1, karte = {}, neuNr = {}, letzte = nr0;
    reihe.forEach(function (x, i) { if (x.s) neuNr[x.s.id] = nr0 + i; });
    seiten.forEach(function (s, i) {
      var alt = s.nr || i + 1;
      if (neuNr[s.id] !== undefined) { letzte = neuNr[s.id]; if (letzte !== alt) karte[alt] = letzte; }
      else if (letzte !== alt) karte[alt] = letzte;     // entfernte Seite: auf die Seite davor
    });
    var familien = ergebnis.filter(function (e) { return e.geaendert; }).map(function (e) { return e.Z.map(function (z) { return z.id; }); });
    if (Object.keys(karte).length || familien.length) schritte.push({ art: 'nummern', karte: karte, familien: familien });
    if (felder) meld.push(meldung('felder', 'Die Datei ist schon verteilt: Verschobene Eingabefelder hängen an Seite und Reihenfolge. Gespeicherte Eingaben der Lernenden können danach an falscher Stelle stehen.'));
    if (aenderung) meld.push(meldung('loesung', 'Seiten wurden umbrochen: Seitenzahlen in der Lösungsdatei prüfen.'));

    /* Messung danach (für die Wiederholungsprobe) */
    var nachher = [], zuAlt = {};
    ergebnis.forEach(function (e) { e.Z.forEach(function (z) { if (!z.neu) zuAlt[z.id] = z; }); });
    reihe.forEach(function (x) {
      if (x.s) {
        var z = zuAlt[x.s.id];
        if (!z) { nachher.push(x.s); return; }
        var bl = x.s.kinder, r = z.rollen, vorne = [], i = 0;
        while (i < bl.length && (r[i] === 'fest' || r[i] === 'kopf')) vorne.push(bl[i++]);
        var hinten = bl.slice(i).filter(function (b, j) { return r[i + j] !== 'fluss'; }), mitte = [];
        z.gruppen.forEach(function (g) { mitte = mitte.concat(g.kinder); });
        nachher.push(kopiere(x.s, { kinder: vorne.concat(mitte, hinten) }));
      } else {
        var n = x.neu, vs = n.vorlage.s, fest = vs.kinder.filter(function (b) { return hat(b, FEST); }), mitte2 = [];
        n.gruppen.forEach(function (g) { mitte2 = mitte2.concat(g.kinder); });
        nachher.push({ q: null, id: n.id, klassen: vs.klassen, auto: true, faden2: !!vs.faden2, platz: n.platz,
          kinder: fest.filter(function (b) { return hat(b, ['thumbs']); }).concat(n.kopfBlock ? [n.kopfBlock] : [], mitte2, fest.filter(function (b) { return hat(b, ['faden2']); })) });
      }
    });
    nachher.forEach(function (s, i) { if (s.nr !== undefined || seiten.some(function (x) { return x.nr !== undefined; })) s.nr = nr0 + i; });
    return { schritte: schritte.concat(meld), messung: { seiten: nachher, ids: alle, verteilt: m.verteilt } };
  };

  U.plane = function (messung) { return U.simuliere(messung).schritte; };

  /* ---------- wende: Schritte auf die Quelle ---------- */
  function Q() { if (!LW.hoQuelle) throw new Error('LW.hoQuelle fehlt'); return LW.hoQuelle; }
  function ort(n) { return n.sourceCodeLocation; }
  function attr(n, name) { var a = (n.attrs || []).filter(function (x) { return x.name === name; })[0]; return a ? a.value : null; }
  function klassen(n) { return kl(attr(n, 'class')); }
  function kinderEl(n) { return (n.childNodes || []).filter(function (k) { return k.tagName && ort(k); }); }
  function alsBlock(n) { return { tag: n.tagName, klassen: klassen(n), knoten: n }; }
  function qVon(a, n) { var i = a.el.indexOf(n); if (i < 0) throw new Error('Element nicht in der Analyse'); return i + 1; }
  function qBeiStart(a, s) {
    for (var i = 0; i < a.el.length; i++) if (ort(a.el[i]).startOffset === s) return i + 1;
    throw new Error('Stelle bei ' + s + ' nicht gefunden');
  }
  function text(x) { if (typeof x !== 'string') throw new Error('hoQuelle: ' + (x && x.fehler || 'kein Text')); return x; }

  /* neue Seite aus der Vorlage: section-Starttag, .thumbs, .band (sonst .kopf, .ref → «Fortsetzung»), Blöcke, .faden2 */
  function neueSeiteHtml(a, vorlageQ, id, inhalt) {
    var q = Q(), b = q.analysiere(text(q.ausschnitt(a, vorlageQ)));
    function sec(b) { return b.el.filter(function (n) { return ort(n).startOffset === 0; })[0]; }
    var kinder = kinderEl(sec(b)), r = U.rollen(kinder.map(alsBlock));
    var kopf = kinder.filter(function (n, i) { return r[i] === 'kopf'; });
    var behalte = [kinder.filter(function (n) { return klassen(n).indexOf('thumbs') >= 0; })[0],
      kopf.filter(function (n) { return klassen(n).indexOf('band') >= 0; })[0] || kopf.filter(function (n) { return klassen(n).indexOf('kopf') >= 0; })[0]]
      .concat(kinder.filter(function (n) { return klassen(n).indexOf('faden2') >= 0; })).filter(Boolean);
    var starts = kinder.filter(function (n) { return behalte.indexOf(n) < 0; }).map(function (n) { return ort(n).startOffset; }).sort(function (x, y) { return y - x; });
    starts.forEach(function (s) { b = q.analysiere(text(q.entferne(b, qBeiStart(b, s)))); });
    var kopfN = kinderEl(sec(b)).filter(function (n) { var k = klassen(n); return k.indexOf('band') >= 0 || k.indexOf('kopf') >= 0; })[0];
    if (kopfN) {
      var L = ort(kopfN), ref = b.el.filter(function (n) { return klassen(n).indexOf('ref') >= 0 && ort(n).startOffset > L.startOffset && ort(n).endOffset <= L.endOffset; })[0];
      if (ref) b = q.analysiere(text(q.ersetzeInnen(b, qVon(b, ref), 'Fortsetzung')));
    }
    var f2 = kinderEl(sec(b)).filter(function (n) { return klassen(n).indexOf('faden2') >= 0; })[0];
    b = q.analysiere(text(f2 ? q.fuegeEin(b, qVon(b, f2), inhalt + '\n  ', 'vor') : q.fuegeEin(b, qVon(b, sec(b)), inhalt, 'ende')));
    b = q.analysiere(text(q.setzeAttribut(b, qVon(b, sec(b)), 'id', id)));
    b = q.analysiere(text(q.setzeAttribut(b, qVon(b, sec(b)), 'data-lz', null)));
    return text(q.setzeAttribut(b, qVon(b, sec(b)), 'data-lw-auto', '1'));
  }

  function phaseStruktur(a, schritte) {
    var q = Q(), seiteQ = {}, weg = {}, auftraege = [];
    a.el.forEach(function (n, i) { if (n.tagName === 'section' && attr(n, 'id')) seiteQ[attr(n, 'id')] = i + 1; });
    function html(qs) { return qs.map(function (x) { return text(q.ausschnitt(a, x)); }).join('\n  '); }
    var vs = schritte.filter(function (s) { return s.art === 'verschiebe'; });
    vs.forEach(function (s) { s.kinder.forEach(function (x) { weg[x] = true; }); });
    var neu = {}, neuReihe = [];
    schritte.forEach(function (s) { if (s.art === 'neueSeite') { neu[s.id] = { s: s, kinder: [] }; neuReihe.push(s); } });
    var ziele = {};
    vs.forEach(function (s) {
      if (neu[s.nach]) { neu[s.nach].kinder = neu[s.nach].kinder.concat(s.kinder); return; }
      var z = ziele[s.nach] = ziele[s.nach] || { anfang: [], ende: [] };
      z[s.wo === 'ende' ? 'ende' : 'anfang'] = z[s.wo === 'ende' ? 'ende' : 'anfang'].concat(s.kinder);
    });
    /* Einfügen in bestehende Seiten */
    Object.keys(ziele).forEach(function (id) {
      var tq = seiteQ[id]; if (!tq) throw new Error('Seite ' + id + ' fehlt');
      var sn = a.el[tq - 1], kinder = kinderEl(sn), r = U.rollen(kinder.map(alsBlock)), z = ziele[id];
      var bleibt = kinder.filter(function (n, i) { return r[i] === 'fluss' && !weg[qVon(a, n)]; });
      if (bleibt.length) {
        if (z.anfang.length) auftraege.push({ pos: ort(bleibt[0]).startOffset, art: 'ein', start: ort(bleibt[0]).startOffset, wo: 'vor', html: html(z.anfang) + '\n  ' });
        if (z.ende.length) { var l = bleibt[bleibt.length - 1]; auftraege.push({ pos: ort(l).endOffset, art: 'ein', start: ort(l).startOffset, wo: 'nach', html: '\n  ' + html(z.ende) }); }
      } else {
        var lead = 0; while (lead < kinder.length && (r[lead] === 'kopf' || (r[lead] === 'fest' && klassen(kinder[lead]).indexOf('faden2') < 0))) lead++;   // nicht über .faden2 hinweg (Befund B1b, 8d)
        var anker = kinder.slice(lead).filter(function (n, i) { return r[lead + i] !== 'fluss'; })[0];
        var alle = html(z.anfang.concat(z.ende));
        if (anker) auftraege.push({ pos: ort(anker).startOffset, art: 'ein', start: ort(anker).startOffset, wo: 'vor', html: alle + '\n  ' });
        else auftraege.push({ pos: ort(sn).endTag ? ort(sn).endTag.startOffset : ort(sn).endOffset, art: 'ein', start: ort(sn).startOffset, wo: 'ende', html: alle + '\n' });
      }
    });
    /* neue Seiten: zusammenhängend nach der letzten bestehenden Seite der Kette */
    neuReihe.forEach(function (s) {
      if (neu[s.nach]) return;
      var kette = [s], weiter = true;
      while (weiter) { weiter = false; neuReihe.forEach(function (x) { if (x.nach === kette[kette.length - 1].id) { kette.push(x); weiter = true; } }); }
      var hq = seiteQ[s.nach]; if (!hq) throw new Error('Seite ' + s.nach + ' fehlt');
      var teile = kette.map(function (x) { return neueSeiteHtml(a, x.vorlage, x.id, html(neu[x.id].kinder)); });
      auftraege.push({ pos: ort(a.el[hq - 1]).endOffset, art: 'ein', start: ort(a.el[hq - 1]).startOffset, wo: 'nach', html: '\n' + teile.join('\n') });
    });
    /* Entfernen: verschobene Blöcke, leere Werkzeug-Seiten */
    Object.keys(weg).forEach(function (x) { var s = ort(a.el[x - 1]).startOffset; auftraege.push({ pos: s, art: 'weg', start: s }); });
    schritte.forEach(function (s) { if (s.art === 'entferneSeite') { var st = ort(a.el[s.q - 1]).startOffset; auftraege.push({ pos: st, art: 'weg', start: st }); } });
    /* absteigend nach Position; bei gleicher Position zuerst entfernen. Nach jedem Schritt neu analysieren:
       alles vor der Position bleibt, Elemente werden über ihren Start-Offset wiedergefunden. */
    auftraege.sort(function (x, y) { return y.pos - x.pos || (x.art === 'weg' ? -1 : 0) - (y.art === 'weg' ? -1 : 0); });
    var schnell = inEinemZug(a, auftraege);
    if (schnell !== null) return schnell;
    var cur = a;   // Rückfall (verschachtelte Aufträge, die sich nicht sauber trennen lassen): Schritt für Schritt mit Neu-Analyse
    auftraege.forEach(function (t) {
      var qq = qBeiStart(cur, t.start);
      cur = q.analysiere(text(t.art === 'weg' ? q.entferne(cur, qq) : q.fuegeEin(cur, qq, t.html, t.wo)));
    });
    return cur.src;
  }

  /* Alle Aufträge in einem Zug auf die Bytes der ursprünglichen Analyse (B1a, Laufzeit): gleiche Reihenfolge wie Schritt für Schritt
     (absteigend, bei gleicher Stelle zuerst entfernen), Bereiche aus der Analyse vor der Änderung. Was innerhalb eines entfernten
     Bereichs liegt, fällt mit ihm weg (wie beim schrittweisen Weg). Passt etwas nicht sauber (Überlappung), null = Rückfall. */
  function inEinemZug(a, auftraege) {
    var q = Q(), st = {}, i;
    for (i = 0; i < a.el.length; i++) if (!(ort(a.el[i]).startOffset in st)) st[ort(a.el[i]).startOffset] = i + 1;
    var entfernt = [], eingefuegt = [], unklar = false;   // schon abgearbeitete Aufträge (Reihenfolge wie beim schrittweisen Weg), für die Prüfung der Stelle
    var teile = auftraege.map(function (t) {
      var qq = st[t.start]; if (!qq) throw new Error('Stelle bei ' + t.start + ' nicht gefunden');
      var n = a.el[qq - 1], L = ort(n), s0 = L.startOffset, e0 = s0 + text(q.ausschnitt(a, qq)).length;
      /* Der schrittweise Weg fand die Stelle nur, solange dort noch ein Element beginnt. Ist sie schon entfernt oder verdrängt
         (Block doppelt entfernt, Einfügen an eine entfernte Stelle), ist der Plan inkonsistent: dann nicht still weiterbauen, sondern
         zum schrittweisen Weg zurück (null), der genau wie früher abbricht (oder, wenn dort zufällig ein Nachbar an die Stelle rückt, gleich baut). */
      if (entfernt.some(function (w) { return w.s <= t.start && t.start < w.e; }) ||
          eingefuegt.some(function (x) { return x.at === t.start && x.html.charAt(0) !== '<'; })) unklar = true;
      if (t.art === 'weg') { entfernt.push({ s: s0, e: e0 }); return { s: s0, e: e0, html: '' }; }
      var at;
      if (t.wo === 'vor') at = s0;
      else if (t.wo === 'nach') at = e0;
      else {   // 'ende': wie LW.hoQuelle.fuegeEin (vor dem End-Tag; ohne End-Tag vor dem Leerraum am Schluss)
        if (L.endTag) at = L.endTag.startOffset;
        else { var r0 = L.startTag.endOffset; at = e0 - ((/[\t\n\f\r ]*$/.exec(a.src.slice(r0, e0)) || [''])[0].length); }
      }
      eingefuegt.push({ at: at, html: t.html });
      return { s: at, e: at, html: t.html };
    });
    if (unklar) return null;
    var wegB = teile.filter(function (x) { return x.e > x.s; });
    teile = teile.filter(function (x) {
      return !wegB.some(function (w) {
        if (w === x) return false;
        return x.e > x.s ? x.s >= w.s && x.e <= w.e : x.s > w.s && x.s < w.e;   // Bereich darin bzw. Einfügestelle echt darin
      });
    });
    var stuecke = [], cursor = a.src.length;
    for (i = 0; i < teile.length; i++) {
      var t = teile[i];
      if (t.e > cursor) return null;
      stuecke.push(a.src.slice(t.e, cursor), t.html);
      cursor = t.s;
    }
    stuecke.push(a.src.slice(0, cursor));
    return stuecke.reverse().join('');
  }

  /* Nummern in einem Durchgang: Zahl nach «S. »/«Seite » (nicht «Seite n von m»), rein numerische a.pl; Familien «Seite n von m» je Kette.
     Nicht in script/style/template und nicht in .lit/.thsrc (Seitenzahlen der Literatur). */
  function phaseNummern(a, num) {
    var karte = num.karte || {}, fam = {}, aend = [];
    (num.familien || []).forEach(function (ids) { ids.forEach(function (id, i) { fam[id] = { i: i + 1, n: ids.length }; }); });
    function neuZahl(z) { return Object.prototype.hasOwnProperty.call(karte, z) ? String(karte[z]) : null; }
    var RE = new RegExp('(S\\.|Seite)(' + LEER + ')(\\d+)(?!\\d)(' + LEER + 'von' + LEER + '(\\d+)(?!\\d))?', 'g');
    function lauf(n, seite) {
      var tag = n.tagName;
      if (tag === 'script' || tag === 'style' || tag === 'template') return;
      if (tag) {
        var k = klassen(n);
        if (k.indexOf('lit') >= 0 || k.indexOf('thsrc') >= 0) return;
        if (tag === 'section' && attr(n, 'id')) seite = attr(n, 'id');
      }
      var apl = tag === 'a' && klassen(n).indexOf('pl') >= 0;
      (n.childNodes || []).forEach(function (c) {
        if (c.nodeName === '#text') {
          var L = ort(c); if (!L) return;
          var roh = a.src.slice(L.startOffset, L.endOffset), m;
          if (apl && /^\s*\d+\s*$/.test(roh)) {
            var d = /\d+/.exec(roh), z = neuZahl(d[0]);
            if (z !== null) aend.push({ s: L.startOffset + d.index, e: L.startOffset + d.index + d[0].length, neu: z });
            return;
          }
          RE.lastIndex = 0;
          while ((m = RE.exec(roh))) {
            if (m.index > 0 && /[A-Za-zÄÖÜäöüß]/.test(roh.charAt(m.index - 1))) continue;
            var s0 = L.startOffset + m.index + m[1].length + m[2].length;
            if (m[4]) {
              var f = fam[seite]; if (!f) continue;
              if (+m[3] !== f.i) aend.push({ s: s0, e: s0 + m[3].length, neu: String(f.i) });
              var s5 = L.startOffset + m.index + m[0].length - m[5].length;
              if (+m[5] !== f.n) aend.push({ s: s5, e: s5 + m[5].length, neu: String(f.n) });
            } else {
              var z2 = neuZahl(m[3]);
              if (z2 !== null) aend.push({ s: s0, e: s0 + m[3].length, neu: z2 });
            }
          }
        } else if (c.tagName) lauf(c, seite);
        else if (c.content) lauf(c, seite);
      });
    }
    lauf(a.doc, null);
    aend.sort(function (x, y) { return y.s - x.s; });
    var stuecke = [], cursor = a.src.length;   // in einem Zug (Bereiche überlappen nicht, absteigend)
    aend.forEach(function (t) { stuecke.push(a.src.slice(t.e, cursor), t.neu); cursor = t.s; });
    stuecke.push(a.src.slice(0, cursor));
    return stuecke.reverse().join('');
  }

  /* Alle Stellen q der Schritte prüfen, bevor etwas gebaut wird: ganze Zahl in 1..Anzahl Elemente, sonst { fehler: 'stelle' } */
  function pruefeStellen(analyse, schritte) {
    var n = (analyse.el || []).length, schlecht = null;
    function ok(q) { return typeof q === 'number' && isFinite(q) && Math.floor(q) === q && q >= 1 && q <= n; }
    schritte.forEach(function (x) {
      var qs = x.art === 'verschiebe' ? (x.kinder || []) : x.art === 'entferneSeite' ? [x.q] : x.art === 'neueSeite' ? [x.vorlage] : [];
      qs.forEach(function (q) { if (!schlecht && !ok(q)) schlecht = { fehler: 'stelle', art: x.art, q: q, text: 'Stelle ' + q + ' gibt es in der Datei nicht (1 bis ' + n + ').' }; });
    });
    return schlecht;
  }

  U.wende = function (analyse, schritte) {
    var s = (schritte || []).filter(function (x) { return x.art === 'verschiebe' || x.art === 'neueSeite' || x.art === 'entferneSeite'; });
    var num = (schritte || []).filter(function (x) { return x.art === 'nummern'; })[0];
    if (!s.length && !num) return analyse.src;
    var schlecht = pruefeStellen(analyse, s); if (schlecht) return schlecht;
    var src = s.length ? phaseStruktur(analyse, s) : analyse.src;   // phaseStruktur liefert den neuen Quelltext
    if (!num) return src;
    return phaseNummern(src === analyse.src ? analyse : Q().analysiere(src), num);
  };
})();
