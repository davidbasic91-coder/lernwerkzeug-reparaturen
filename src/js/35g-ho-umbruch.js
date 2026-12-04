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
             { art: 'teile', q, seite (Id), wie: 'reihen'|'punkte'|'kinder'|'zeilen', schnitte: [{ q } | { i, o }] }   (nacht/ablehnungen, 35g:127)
             { art: 'meldung', typ: 'ueberlauf'|'zuGross'|'keineId'|'felder'|'loesung', seite?, text }
   nacht/ablehnungen (35g:127, wie Word): Passt ein einzelner Block nicht auf die Seite, wird er geteilt statt gemeldet, wenn die Messung seine Teile kennt:
   kind.teile = { art: 'reihen' (Tabellenzeilen ausser thead/tfoot) | 'punkte' (li einer Liste) | 'kinder' (Kind-Elemente eines Kastens) | 'zeilen' (Textzeilen),
                  liste: [{ q, h } | { i, o, h }] } (i/o = Textknoten und Zeichen wie LW.hoQuelle.textknoten, Beginn der Zeile).
   Ein Schritt «teile» schneidet den Block an den Stellen, wo die Seite voll ist; die Teile sind danach eigene Blöcke, die die nächste Runde wie
   jeden Block auf die Folgeseiten verteilt. Tabelle: Kopf (thead, colgroup) kommt in jeden Teil, tfoot in den letzten. Textzeilen: mindestens zwei
   Zeilen am Ende (Absatzkontrolle wie Word). Inline-Hüllen werden an der Schnittstelle geschlossen und im neuen Absatz ohne id wieder geöffnet. */
(function () {
  'use strict';
  var LW = window.LW = window.LW || {};
  var U = LW.hoUmbruch = {};
  var FEST = ['thumbs', 'faden2'], KOPF = ['band', 'lzbar', 'kopf', 'ww-top', 'opener'], SCHLUSS = ['thsrc', 'thfoot', 'goto', 'key', 'back', 'end', 'lw-fuss'];   // .lw-fuss: Platzhaltertext je Seite (35p-a, Nr. 68)   // .end: Entscheid David 03.12.2026, bleibt unten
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
  /* Kopf einer Werkzeug-Seite in einer Kette: nur der Block, den neueSeite aus der Grundseite kopiert hat (schablone = deren Kopf-Wahl, null = keiner;
     tag und Klassen gleich). Jeder andere Block mit Kopf-Klasse auf so einer Seite wurde vom Umbruch dorthin verschoben: Inhalt, nie Kopf (T3.10).
     schablone undefined: wie bisher (Davids Seiten, Grundseite). */
  function schluessel(b) { return String(b.tag) + '|' + kl(b.klassen).slice().sort().join(' '); }
  function schabloneWahl(bloecke, rollen, schablone) {
    if (!schablone) return null;
    return bloecke.filter(function (b, i) { return rollen[i] === 'kopf' && schluessel(b) === schluessel(schablone); })[0] || null;
  }
  function zustand(s, schablone) {
    var r = U.rollen(s.kinder), kopf = [], schluss = [], wahl = schablone === undefined ? kopfWahl(s.kinder, r) : schabloneWahl(s.kinder, r, schablone), fremd = 0;
    s.kinder.forEach(function (b, i) {
      if (r[i] === 'kopf') { kopf.push(b); if (b !== wahl) fremd++; }   // fremd: Kopf-Block, den neueSeite nicht kopiert hätte (z. B. gewanderter lzbar): ist Inhalt, nie entfernen
      if (r[i] === 'schluss') schluss.push(b);
    });
    return { s: s, id: s.id, q: s.q, auto: !!s.auto, neu: false, platz: +s.platz || 0, rollen: r, wahl: wahl,
      kopfH: summe(kopf), schlussH: summe(schluss), schlussN: schluss.length, fremdN: fremd, gruppen: U.gruppen(s.kinder, r) };
  }
  function benutzt(z) { var h = z.schlussH; z.gruppen.forEach(function (g) { h += g.h; }); return h; }

  /* simuliere: wie plane, liefert zusätzlich die Messung nach dem Umbruch (gleiche Höhen, neue Seiten geschätzt) */
  /* 35g:127: Schnitte für den letzten Block der (einzigen) Gruppe, der nicht passt. frei1 = Platz auf dieser Seite, frei = Platz einer Folgeseite */
  function teilPlan(z, platzNeu) {
    var g = z.gruppen[z.gruppen.length - 1]; if (!g) return null;
    var b = g.kinder[g.kinder.length - 1], t = b && b.teile, l = t && t.liste;
    if (!l || l.length < 2 || !/^(reihen|punkte|kinder|zeilen)$/.test(t.art)) return null;
    var sum = summe(l), rest = Math.max(0, (+b.h || 0) - sum);
    var vorne = 0; z.gruppen.forEach(function (x) { if (x !== g) vorne += x.h; });
    var cap = z.platz - z.schlussH - vorne - (g.h - (+b.h || 0)) - rest, capN = platzNeu - rest;
    var schnitte = [], acc = 0, start = 0;
    for (var i = 0; i < l.length; i++) {
      var h = +l[i].h || 0;
      if (acc + h > cap + TOL && i > start) { schnitte.push(i); start = i; acc = 0; cap = capN; }
      acc += h;
    }
    if (t.art === 'zeilen' && schnitte.length && l.length - schnitte[schnitte.length - 1] < 2) {   // Absatzkontrolle: keine einzelne letzte Zeile
      var vor = schnitte.length > 1 ? schnitte[schnitte.length - 2] : 0;
      if (schnitte[schnitte.length - 1] - vor > 2) schnitte[schnitte.length - 1]--;
    }
    if (!schnitte.length) return null;
    return { art: 'teile', q: b.q, seite: z.id, wie: t.art, schnitte: schnitte.map(function (i) { var x = l[i]; return t.art === 'zeilen' ? { i: x.i, o: x.o } : { q: x.q }; }) };
  }

  U.simuliere = function (m) {
    var seiten = m.seiten || [], meld = [], neueSeiten = [], weg = [], aenderung = false, teilen = [];
    var alle = (m.ids || seiten.map(function (s) { return s.id; })).filter(Boolean);
    seiten.forEach(function (s) {
      if (!s.faden2 && s.ueberlauf && !ohneFadenTeilbar(s)) meld.push(meldung('ueberlauf', 'Seite «' + (s.id || '?') + '» läuft über. ' + (!s.id ? 'Sie hat keine Id; ohne Id lässt sich keine Fortsetzungsseite benennen.' : 'Ihr Seitenende liess sich nicht messen.'), s.id));
    });
    var ergebnis = U.ketten(seiten).map(function (k) {
      var Z = [zustand(seiten[k.seiten[0]])], vorher = k.seiten.length;
      var schablone = Z[0].wahl || null;   // was neueSeite aus der Grundseite als Kopf kopiert
      k.seiten.slice(1).forEach(function (i) { Z.push(zustand(seiten[i], seiten[i].auto ? schablone : undefined)); });
      for (var j = 0; j < Z.length; j++) {
        var z = Z[j];
        while (benutzt(z) > z.platz + TOL && z.gruppen.length > 1) {
          var ziel = Z[j + 1];
          if (!ziel) {
            var vl = Z.filter(function (x) { return !x.neu; }).pop(), kb = vl.wahl;
            var id = U.neueId(k.grund, Z.map(function (x) { return x.id; }), alle);
            if (!id) { meld.push(meldung('keineId', 'Für die Fortsetzung von «' + k.grund + '» ist kein Buchstabe mehr frei.', k.grund)); break; }
            alle.push(id);
            ziel = { id: id, neu: true, auto: true, vorlage: vl, kopfBlock: kb, platz: vl.platz + vl.kopfH - (kb ? +kb.h || 0 : 0), rollen: null,
              kopfH: kb ? +kb.h || 0 : 0, schlussH: 0, schlussN: 0, gruppen: [] };
            Z.push(ziel);
          }
          ziel.gruppen.unshift(z.gruppen.pop());
        }
        if (benutzt(z) > z.platz + TOL) {
          var vt = Z.filter(function (x) { return !x.neu; }).pop(), kbt = vt.wahl;
          var tp = teilPlan(z, vt.platz + vt.kopfH - (kbt ? +kbt.h || 0 : 0));
          if (tp) teilen.push(tp);
          else meld.push(meldung('zuGross', 'Seite «' + z.id + '»: Der Inhalt passt nicht auf eine Seite und lässt sich nicht weiter teilen.', z.id));
        }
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
    /* 35g:127: erst teilen (eigener Schritt), die nächste Runde misst neu und verteilt die Teile */
    if (teilen.length) return { schritte: teilen.concat(meld), messung: m, teilen: true };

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
    var reihe = [], wegS = weg.map(function (z) { return z.s; });   // über das Objekt der Seite, nicht über die Id: Seiten ohne Id (id leer) dürfen nicht kollidieren
    schritte.forEach(function (x) { if (x.art === 'neueSeite') neueSeiten.forEach(function (z) { if (z.id === x.id) z.nachId = x.nach; }); });
    seiten.forEach(function (s, i) {
      if (wegS.indexOf(s) < 0 || !(s.faden2 || s.auto)) reihe.push({ s: s, i: i });
      var kette = [s.id], weiter = true;
      while (weiter) {
        weiter = false;
        neueSeiten.forEach(function (z) { if (z.nachId === kette[kette.length - 1]) { reihe.push({ neu: z }); kette.push(z.id); weiter = true; } });
      }
    });
    var nr0 = seiten.length ? (seiten[0].nr || 1) : 1, karte = {}, neuNr = {}, letzte = nr0;
    reihe.forEach(function (x, i) { if (x.s) neuNr[x.i] = nr0 + i; });
    seiten.forEach(function (s, i) {
      var alt = s.nr || i + 1;
      if (neuNr[i] !== undefined) { letzte = neuNr[i]; if (letzte !== alt) karte[alt] = letzte; }
      else if (letzte !== alt) karte[alt] = letzte;     // entfernte Seite: auf die Seite davor
    });
    var familien = ergebnis.filter(function (e) { return e.geaendert; }).map(function (e) { return e.Z.map(function (z) { return z.id; }); });
    if (Object.keys(karte).length || familien.length) schritte.push({ art: 'nummern', karte: karte, familien: familien });
    if (felder) meld.push(meldung('felder', 'Die Datei ist schon verteilt: Verschobene Eingabefelder hängen an Seite und Reihenfolge. Gespeicherte Eingaben der Lernenden können danach an falscher Stelle stehen.'));
    if (aenderung) meld.push(meldung('loesung', 'Seiten wurden umbrochen: Seitenzahlen in der Lösungsdatei prüfen.'));

    /* Messung danach (für die Wiederholungsprobe) */
    var nachher = [], zuAlt = [];
    ergebnis.forEach(function (e) { e.Z.forEach(function (z) { if (!z.neu) zuAlt.push(z); }); });
    reihe.forEach(function (x) {
      if (x.s) {
        var z = zuAlt.filter(function (y) { return y.s === x.s; })[0];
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
  /* Kopf-Schablone einer Werkzeug-Seite (wie in simuliere): Kopf-Wahl der Grundseite (Id ohne letzten Buchstaben); undefined = normale Seite oder keine Grundseite */
  function schabloneVon(a, sn) {
    var id = attr(sn, 'id'), gid = id && id.slice(0, -1), grund = null;
    if (attr(sn, 'data-lw-auto') !== '1' || !id || !fortsetzung(gid, id)) return undefined;
    a.el.forEach(function (n) { if (!grund && n.tagName === 'section' && attr(n, 'id') === gid) grund = n; });
    if (!grund) return undefined;
    var k = kinderEl(grund).map(alsBlock), w = kopfWahl(k, U.rollen(k));
    return w ? { tag: w.tag, klassen: w.klassen } : null;
  }
  function neueSeiteHtml(a, vorlageQ, id, inhalt) {
    var sch = schabloneVon(a, a.el[vorlageQ - 1]);
    var q = Q(), b = q.analysiere(text(q.ausschnitt(a, vorlageQ)));
    function sec(b) { return b.el.filter(function (n) { return ort(n).startOffset === 0; })[0]; }
    var kinder = kinderEl(sec(b)), r = U.rollen(kinder.map(alsBlock));
    var kopf = kinder.filter(function (n, i) { return r[i] === 'kopf'; });
    var kopfN0 = sch === undefined ? kopf.filter(function (n) { return klassen(n).indexOf('band') >= 0; })[0] || kopf.filter(function (n) { return klassen(n).indexOf('kopf') >= 0; })[0]
      : sch && kopf.filter(function (n) { return schluessel(alsBlock(n)) === schluessel(sch); })[0];   // Werkzeug-Seite: nur die Kopie der Grundseite, nie ein verschobener Block
    var behalte = [kinder.filter(function (n) { return klassen(n).indexOf('thumbs') >= 0; })[0], kopfN0]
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

  /* Schutz (T3.10): U.sicher(a, schritte) lässt kein entferneSeite durch, das Inhalt löschen würde (wende selbst bleibt unverändert). Die Seite darf nur noch enthalten: feste Teile (thumbs, faden2), die Kopf-Kopie der Grundseite
     und Blöcke, die in diesem Zug wegverschoben werden (weg: q -> true). Alles andere (auch ein Block mit Kopf-Klasse) hält die Seite am Leben. */
  function seiteOhneInhalt(a, q, weg) {
    var sn = a.el[q - 1]; if (!sn) return true;
    var kinder = kinderEl(sn), bl = kinder.map(alsBlock), r = U.rollen(bl), sch = schabloneVon(a, sn);
    var wahl = sch === undefined ? kopfWahl(bl, r) : sch && bl.filter(function (b, i) { return r[i] === 'kopf' && schluessel(b) === schluessel(sch); })[0] || null;
    return kinder.every(function (n, i) { return r[i] === 'fest' || bl[i] === wahl || weg[qVon(a, n)]; });
  }

  U.sicher = function (a, schritte) {
    var weg = {};
    (schritte || []).forEach(function (s) { if (s && s.art === 'verschiebe') (s.kinder || []).forEach(function (x) { weg[x] = true; }); });
    return (schritte || []).filter(function (s) { return !(s && s.art === 'entferneSeite' && a.el[s.q - 1] && !seiteOhneInhalt(a, s.q, weg)); });
  };

  /* T2: Ein <p> ohne </p> endet erst am nächsten Block. Wandert dieser Block weg und folgt ihm loser Text (oder ein Inline-Element), gehört der Text danach zum <p>.
     Darum steht an der Stelle des weggewanderten Blocks ein </p> (nur dort; sonst unverändert): Der Text bleibt, was er war, Kind der Seite.
     Nur wenn das <p> selbst bleibt (nicht ebenfalls wegwandert: wegStart = Startpositionen aller wegwandernden Blöcke), sonst entstünde ein leeres <p></p>. */
  var P_ENDET = /^(address|article|aside|blockquote|details|dialog|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|hr|main|menu|nav|ol|p|pre|search|section|table|ul)$/;
  function wegHtml(a, n, wegStart) {
    var par = n.parentNode, sib = par ? kinderEl(par) : [], i = sib.indexOf(n), prev = i > 0 ? sib[i - 1] : null, nx = i >= 0 ? sib[i + 1] : null;
    if (!prev || prev.tagName !== 'p' || ort(prev).endTag || wegStart[ort(prev).startOffset]) return '';
    var dazwischen = '', cursor = ort(n).endOffset;   // Folge hintereinander wegwandernder Blöcke: Text zwischen ihnen und hinter dem letzten zählt
    while (nx && wegStart[ort(nx).startOffset]) { dazwischen += a.src.slice(cursor, ort(nx).startOffset); cursor = ort(nx).endOffset; i++; nx = sib[i + 1]; }
    dazwischen = (dazwischen + a.src.slice(cursor, nx ? ort(nx).startOffset : (ort(par).endTag ? ort(par).endTag.startOffset : ort(par).endOffset))).replace(/<!--[\s\S]*?-->/g, '');
    if (/[^\t\n\f\r ]/.test(dazwischen) || (nx && !P_ENDET.test(nx.tagName))) return '</p>';
    return '';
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
      cur = q.analysiere(text(t.art === 'weg' ? q.ersetzeAussen(cur, qq, wegHtml(cur, cur.el[qq - 1], wegStartVon(cur, auftraege))) : q.fuegeEin(cur, qq, t.html, t.wo)));
    });
    return cur.src;
  }

  function wegStartVon(a, auftraege) { var w = {}; auftraege.forEach(function (t) { if (t.art === 'weg') w[t.start] = true; }); return w; }

  /* Alle Aufträge in einem Zug auf die Bytes der ursprünglichen Analyse (B1a, Laufzeit): gleiche Reihenfolge wie Schritt für Schritt
     (absteigend, bei gleicher Stelle zuerst entfernen), Bereiche aus der Analyse vor der Änderung. Was innerhalb eines entfernten
     Bereichs liegt, fällt mit ihm weg (wie beim schrittweisen Weg). Passt etwas nicht sauber (Überlappung), null = Rückfall. */
  function inEinemZug(a, auftraege) {
    var q = Q(), st = {}, i;
    for (i = 0; i < a.el.length; i++) if (!(ort(a.el[i]).startOffset in st)) st[ort(a.el[i]).startOffset] = i + 1;
    var wegStart = wegStartVon(a, auftraege);
    var entfernt = [], eingefuegt = [], unklar = false;   // schon abgearbeitete Aufträge (Reihenfolge wie beim schrittweisen Weg), für die Prüfung der Stelle
    var teile = auftraege.map(function (t) {
      var qq = st[t.start]; if (!qq) throw new Error('Stelle bei ' + t.start + ' nicht gefunden');
      var n = a.el[qq - 1], L = ort(n), s0 = L.startOffset, e0 = s0 + text(q.ausschnitt(a, qq)).length;
      /* Der schrittweise Weg fand die Stelle nur, solange dort noch ein Element beginnt. Ist sie schon entfernt oder verdrängt
         (Block doppelt entfernt, Einfügen an eine entfernte Stelle), ist der Plan inkonsistent: dann nicht still weiterbauen, sondern
         zum schrittweisen Weg zurück (null), der genau wie früher abbricht (oder, wenn dort zufällig ein Nachbar an die Stelle rückt, gleich baut). */
      if (entfernt.some(function (w) { return w.s <= t.start && t.start < w.e; }) ||
          eingefuegt.some(function (x) { return x.at === t.start && x.html.charAt(0) !== '<'; })) unklar = true;
      if (t.art === 'weg') { entfernt.push({ s: s0, e: e0 }); return { s: s0, e: e0, html: wegHtml(a, n, wegStart) }; }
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

  /* ---------- 35g:127: Block teilen ---------- */
  function ohneId(tag) { return tag.replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, ''); }
  function startTag(a, n) { var L = ort(n); return a.src.slice(L.startOffset, L.startTag.endOffset); }
  function aussen(a, n) { var q = qVon(a, n), s0 = ort(n).startOffset; return { s: s0, e: s0 + text(Q().ausschnitt(a, q)).length }; }
  function html(a, n) { var r = aussen(a, n); return a.src.slice(r.s, r.e); }
  function endTagVon(n) { return '</' + n.tagName + '>'; }
  function mitAttr(tag, name, wert) {   // Attribut im Starttag setzen oder ersetzen
    var re = new RegExp('(\\s)' + name + '\\s*=\\s*("[^"]*"|\'[^\']*\'|[^\\s>]+)', 'i');
    if (re.test(tag)) return tag.replace(re, '$1' + name + '="' + wert + '"');
    return tag.replace(/(\s*\/?>)$/, ' ' + name + '="' + wert + '"$1');
  }
  function teileEin(a, st) {
    var n = a.el[st.q - 1]; if (!n || !ort(n) || !ort(n).startTag || !ort(n).endTag) throw new Error('teile: Block ohne Anfang oder Ende in der Quelle');
    var ed = [], kopf = ohneId(startTag(a, n)), ende = aussen(a, n).e;
    function schnittEl(x) { var e = a.el[x.q - 1]; if (!e) throw new Error('teile: Schnittstelle fehlt'); return e; }
    if (st.wie === 'reihen') {
      var reihen = [], koepfe = [], fuss = null, tb = [];
      kinderEl(n).forEach(function (k) {
        if (k.tagName === 'thead' || k.tagName === 'colgroup') koepfe.push(k);
        else if (k.tagName === 'tfoot') fuss = k;
        else if (k.tagName === 'tbody') { tb.push(k); kinderEl(k).forEach(function (r) { if (r.tagName === 'tr') reihen.push(r); }); }
        else if (k.tagName === 'tr') reihen.push(k);
      });
      (n.childNodes || []).forEach(function (k) { if (k.tagName === 'tbody' && !ort(k)) kinderEl(k).forEach(function (r) { if (r.tagName === 'tr') reihen.push(r); }); });   // tbody ohne Tag in der Quelle
      reihen.sort(function (x, y) { return ort(x).startOffset - ort(y).startOffset; });
      var idx = st.schnitte.map(function (x) { return reihen.indexOf(schnittEl(x)); });
      if (idx.some(function (i) { return i <= 0; })) throw new Error('teile: Schnitt liegt nicht zwischen Tabellenzeilen');
      var kopfHtml = koepfe.map(function (k) { return html(a, k); }).join('');
      var stuecke = idx.map(function (i, j) {
        var bis = j + 1 < idx.length ? idx[j + 1] : reihen.length;
        return kopf + kopfHtml + '<tbody>' + reihen.slice(i, bis).map(function (r) { return html(a, r); }).join('') + '</tbody>' + (j === idx.length - 1 && fuss ? html(a, fuss) : '') + '</table>';
      });
      var weg = reihen.slice(idx[0]), ganzWeg = {};
      tb.forEach(function (t) { var rs = kinderEl(t).filter(function (r) { return r.tagName === 'tr'; }); if (rs.length && rs.every(function (r) { return weg.indexOf(r) >= 0; })) ganzWeg[ort(t).startOffset] = t; });
      Object.keys(ganzWeg).forEach(function (k) { ed.push(aussen(a, ganzWeg[k])); });
      weg.forEach(function (r) { if (!ganzWeg[ort(r.parentNode) && ort(r.parentNode).startOffset]) ed.push(aussen(a, r)); });
      if (fuss) ed.push(aussen(a, fuss));
      ed.forEach(function (x) { x.html = ''; });
      ed.push({ s: ende, e: ende, html: '\n' + stuecke.join('\n') });
    } else if (st.wie === 'punkte' || st.wie === 'kinder') {
      var ks = kinderEl(n), id2 = st.schnitte.map(function (x) { return ks.indexOf(schnittEl(x)); });
      if (id2.some(function (i) { return i <= 0; })) throw new Error('teile: Schnitt liegt nicht zwischen den Teilen');
      var ol = n.tagName === 'ol' && !/\sreversed\b/i.test(kopf), start0 = parseInt(attr(n, 'start'), 10); if (!isFinite(start0)) start0 = 1;
      var st2 = id2.map(function (i, j) {
        var bis = j + 1 < id2.length ? id2[j + 1] : ks.length, tg = kopf;
        if (ol) tg = mitAttr(kopf, 'start', String(start0 + ks.slice(0, i).filter(function (k) { return k.tagName === 'li'; }).length));
        return tg + ks.slice(i, bis).map(function (k) { return html(a, k); }).join('') + endTagVon(n);
      });
      ed.push({ s: ort(ks[id2[0]]).startOffset, e: aussen(a, ks[ks.length - 1]).e, html: '' });
      ed.push({ s: ende, e: ende, html: '\n' + st2.join('\n') });
    } else if (st.wie === 'zeilen') {
      var innenS = ort(n).startTag.endOffset, innenE = ort(n).endTag.startOffset;
      st.schnitte.forEach(function (x) {
        var s0 = Q().quellStelle(a, st.q, x.i, x.o); if (typeof s0 !== 'number') throw new Error('teile: Zeile nicht in der Quelle');
        if (s0 <= innenS || s0 >= innenE) throw new Error('teile: Zeile am Rand');
        var kette = [];
        (function lauf(k) {
          kinderEl(k).forEach(function (c) {
            var L = ort(c); if (!(L.startOffset < s0 && s0 < (L.endTag ? L.endTag.endOffset : L.endOffset))) return;
            if (!L.startTag || !L.endTag || s0 < L.startTag.endOffset || s0 > L.endTag.startOffset) throw new Error('teile: Schnitt in einem Tag');
            kette.push(c); lauf(c);
          });
        })(n);
        var zu = kette.slice().reverse().map(endTagVon).join(''), auf = kette.map(function (c) { return ohneId(startTag(a, c)); }).join('');
        ed.push({ s: s0, e: s0, html: zu + endTagVon(n) + '\n' + kopf + auf });
      });
    } else throw new Error('teile: unbekannte Art');
    return ed;
  }
  function wendeTeile(a, ts) {
    var ed = [];
    ts.forEach(function (st) { ed = ed.concat(teileEin(a, st)); });
    ed.sort(function (x, y) { return y.s - x.s || y.e - x.e; });
    var src = a.src, letzt = Infinity;
    ed.forEach(function (x) { if (x.e > letzt) throw new Error('teile: Stellen überlappen'); src = src.slice(0, x.s) + x.html + src.slice(x.e); letzt = x.s; });
    return src;
  }
  U.wendeTeile = function (a, ts) { return wendeTeile(a, ts); };

  U.wende = function (analyse, schritte) {
    var ts = (schritte || []).filter(function (x) { return x.art === 'teile'; });
    if (ts.length) return wendeTeile(analyse, ts);   // 35g:127: Teilen ist eine Runde für sich
    var s = (schritte || []).filter(function (x) { return x.art === 'verschiebe' || x.art === 'neueSeite' || x.art === 'entferneSeite'; });
    var num = (schritte || []).filter(function (x) { return x.art === 'nummern'; })[0];
    if (!s.length && !num) return analyse.src;
    var schlecht = pruefeStellen(analyse, s); if (schlecht) return schlecht;
    var src = s.length ? phaseStruktur(analyse, s) : analyse.src;   // phaseStruktur liefert den neuen Quelltext
    if (!num) return src;
    return phaseNummern(src === analyse.src ? analyse : Q().analysiere(src), num);
  };
})();
