// wirkung.js: Sollwirkung je Befehl. pruefe(id, label, ctx) -> true (Wirkung wie beschriftet), false (falsche Wirkung) oder null (keine Regel / nicht prüfbar).
// ctx: { alt, neu, umfeld, ziel:{art,tag,text,wort}, diff:{alt,neu,altLen,neuLen,umfeld,ab},
//        elter (Beschriftung des Menüs/der Galerie, falls Eintrag), art (Knopfart), eingabe ({wert}|{alt,neu}), dialogEingabe ([Feldwerte]),
//        vorfeld (Beschriftung des Zahlenfelds vor einem «Erhöhen»-Schritt), z ({name: Zunahme} Zählungen Quelle neu - alt, nur im Lauf), toasts ([Text]) }
// Zwei Schichten: (1) STRENG: Regeln nach (Id | Beschriftung | Elternmenü | Art) mit genauer Sollwirkung (Wert, Eigenschaft, Zahl der Änderungen);
//                 (2) ALT: die ältere, bewusst lockere Liste nach Befehls-Id (nur wo keine strenge Regel greift).
// Regel: false nur bei klar falscher Wirkung, null wenn die Soll-Angabe fehlt (z. B. Dialogeingabe unbekannt). «Irgendwas geändert» zählt nie.
const tags = s => (s.match(/<[a-zA-Z][^>]*>/g) || []);
const D = c => c.diff || { alt: c.alt || '', neu: c.neu || '', altLen: (c.alt || '').length, neuLen: (c.neu || '').length, umfeld: c.umfeld || c.neu || '' };
const NUM = s => parseFloat(String(s).replace(',', '.'));
const voll = d => d.altLen <= d.alt.length && d.neuLen <= d.neu.length;      // Mittelstück ungekürzt gespeichert?
const norm = v => String(v).toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').trim();
const eqVal = (a, b) => { a = norm(a); b = norm(b); if (a === b) return true; const x = /^(-?[\d.]+)([a-z%]*)$/.exec(a), y = /^(-?[\d.]+)([a-z%]*)$/.exec(b); return !!(x && y && x[2] === y[2] && NUM(x[1]) === NUM(y[1])); };

// reine style-Einfügung: ' style="a:b;c:d"' (altLen 0) oder Eigenschaften in ein vorhandenes style-Attribut -> {eig}; sonst null
function eig(d) {
  if (d.altLen !== 0) return null;
  let s = null, m = /^ style="([^"]*)"$/.exec(d.neu);
  if (m) s = m[1]; else if (/^[;\s]*[a-z-]+\s*:[^<>"]*$/i.test(d.neu)) s = d.neu; if (s === null) return null;
  const p = {}; s.split(';').forEach(x => { const i = x.indexOf(':'); if (i > 0) p[x.slice(0, i).trim().toLowerCase()] = x.slice(i + 1).trim(); }); return p;
}
// Eigenschaftenmenge muss GENAU stimmen (nichts Fremdes dabei): soll {prop: Wert | RegExp | fn}
function genau(p, soll) {
  if (!p) return false; const k = Object.keys(p).sort(), s = Object.keys(soll).sort(); if (k.join() !== s.join()) return false;
  return s.every(n => { const w = soll[n]; return w instanceof RegExp ? w.test(p[n]) : typeof w === 'function' ? !!w(p[n]) : eqVal(p[n], w); });
}
// <span style="..">ALT</span> um das gewählte Wort -> Eigenschaften; sonst null
function huelle(c, tag) {
  const d = D(c); tag = tag || 'span'; if (!d.alt || d.altLen > d.alt.length) return null;
  const m = new RegExp('^<' + tag + '((?:\\s[^>]*)?)>([\\s\\S]*)</' + tag + '>$').exec(d.neu); if (!m || m[2] !== d.alt) return null;
  if (c.ziel && c.ziel.wort && d.alt !== c.ziel.wort) return null;            // nicht um das gewählte Wort
  const a = m[1], s = /^\s+style="([^"]*)"$/.exec(a), kl = /^\s+class="([^"]*)"$/.exec(a);
  if (!s && !kl) return { rest: a };
  const p = {}; if (s) s[1].split(';').forEach(x => { const i = x.indexOf(':'); if (i > 0) p[x.slice(0, i).trim().toLowerCase()] = x.slice(i + 1).trim(); });
  return { eig: s ? p : null, klasse: kl ? kl[1] : null };
}
const spanGenau = (c, soll) => { const h = huelle(c); return !!(h && h.eig && genau(h.eig, soll)); };
const hsl = hex => { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
  let h = 0, s = dl === 0 ? 0 : dl / (1 - Math.abs(2 * l - 1)); if (dl) { h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h *= 60; if (h < 0) h += 360; } return { h, s, l }; };
const einStr = c => (c.dialogEingabe && c.dialogEingabe.length ? c.dialogEingabe : null);
const delta = (c, n) => (c.z ? (c.z[n] || 0) : null);

const STIL_WZ = '<style data-lw-stil="wasserzeichen">[data-lw-wasserzeichen]{position:relative}[data-lw-wasserzeichen]::after{content:attr(data-lw-wasserzeichen);position:absolute;left:50%;top:50%;translate:-50% -50%;rotate:-35deg;font-size:72pt;font-weight:700;color:rgba(0,0,0,.08);white-space:nowrap;pointer-events:none}</style>';
const STIL_QUER = '<style data-lw-stil="quer">:is(section,div,article).page[data-lw-seite="quer"]{width:297mm!important;height:210mm!important;min-height:210mm!important;page:lw-quer}@page lw-quer{size:A4 landscape}</style>';
const DESIGNS = { 'Kupfer hell': 'Kupfer hell', 'Sand': 'Sand', 'Weiss': 'Weiss klassisch', 'Weiss klassisch': 'Weiss klassisch', 'Lehmbraun': 'Lehmbraun', 'Walnuss': 'Walnuss', 'Dunkel': 'Rahmen dunkel', 'Rahmen dunkel': 'Rahmen dunkel', 'Nacht': 'Nacht' };
const FARB_VORGABE = { 'Akzent': '#9A4A22', 'Fläche': '#F3E9E1', 'Linie': '#8A6F63', 'Text / Überschrift': '#2C100E', 'Hintergrund': '#FFFFFF' };   // LW.FARBEN_VORGABE (06-modell.js); die Datei kann eigene Rollenfarben haben
const MARKER = { 'Gelb': [40, 70], 'Grün': [80, 160], 'Blau': [185, 255], 'Rosa': [300, 355], 'Orange': [15, 40] };           // Farbton-Bereich (Grad) je Markerfarbe
const SPALTE = { 'Links (cm)': ['margin-left', 'cm'], 'Rechts (cm)': ['margin-right', 'cm'], 'Davor (Pt.)': ['margin-top', 'pt'], 'Danach (Pt.)': ['margin-bottom', 'pt'],
  'Breite (px)': ['width', 'px'], 'Höhe (px)': ['height', 'px'], 'Innen (Pt.)': ['padding', 'pt'], 'Aussen (Pt.)': ['margin', 'pt'] };
const SVGFORM = { 'Linie': c => /aria-label="Linie"/.test(c) && /<line /.test(c), 'Linie mit Pfeil': c => /aria-label="Pfeil"/.test(c) && /<line /.test(c) && /<path /.test(c),
  'Rechteck': c => /aria-label="Rechteck"/.test(c) && /<rect /.test(c) && !/ rx=/.test(c), 'Abgerundetes Rechteck': c => /aria-label="Abgerundetes Rechteck"/.test(c) && /<rect [^>]*rx="[1-9]/.test(c),
  'Ellipse': c => /aria-label="Ellipse"/.test(c) && /<ellipse /.test(c), 'Dreieck': c => /aria-label="Dreieck"/.test(c) && /<path /.test(c) };
const neuePage = d => d.altLen === 0 && /^\s*<(div|section|article)\b[^>]*class="[^"]*\bpage\b[^"]*"/.test(d.neu) && (!voll(d) || /<\/(div|section|article)>\s*$/.test(d.neu));
const tabelle = (d, z, s) => { const n = d.neu; return d.altLen === 0 && /^\s*<table[\s>]/.test(n) && (!voll(d) || (/<\/table>\s*$/.test(n) && (n.match(/<tr[\s>]/g) || []).length === z && (n.match(/<td[\s>]/g) || []).length === z * s)); };
const listeUm = (c, t) => { const d = D(c); if (!d.alt || d.altLen > d.alt.length) return null; return d.neu === t + '><li><' + d.alt + '></li></' + t || d.neu === '<' + t + '><li>' + d.alt + '</li></' + t + '>'; };
const tagTausch = (c, t) => { const d = D(c); const m = /^([a-z0-9]+)([^>]*>[\s\S]*<\/)([a-z0-9]+)$/.exec(d.alt); if (m) return d.neu === t + m[2] + t && m[1] !== t; return new RegExp('^' + t + '[\\s>]').test(d.neu) && new RegExp('</' + t + '$').test(d.neu); };
const klasseGalerie = (c, k) => { const d = D(c); if (d.altLen > 0 && d.alt.indexOf(k) >= 0 && d.neu.indexOf(k) < 0) return false; return d.altLen === 0 && d.neu === ' ' + k; };
const zeichenKlasse = (c, k) => { const h = huelle(c); return !!(h && h.klasse === k); };
const designName = c => { const m = /\/\* lw-design: ([^*]+?) \*\//.exec(D(c).neu); return m ? m[1] : null; };
const nameAus = l => String(l).replace(/^AaBbCc/, '').replace(/\s*\([^()]*Pt\.\)\s*$/, '');

// ---- STRENGE Regeln: [Prüfung auf {id,label,elter,art}, Funktion(ctx)] ----
const S = [];
const R = (t, f) => S.push([t, f]);
const ID = id => m => m.id === id;
const LB = (l, art) => m => m.label === l && (!art || m.art === art);
const EL = (e, l) => m => m.elter === e && (l == null || m.label === l);

R(ID('bearbeiten.ausschneiden'), c => { const d = D(c), t = c.ziel && c.ziel.text; if (!t) return null; return d.neuLen === 0 && d.altLen > 0 && d.alt.indexOf(t) >= 0; });   // das gewählte Element samt Text ist weg
// --- Schrift ---
R(LB('Schriftart', 'Auswahl'), c => { const w = c.eingabe && c.eingabe.wert; if (!w) return null; const f = w.replace(/\s*\(.*\)\s*$/, '').toLowerCase(); const h = huelle(c); if (!h || !h.eig) return false;
  return Object.keys(h.eig).join() === 'font-family' && h.eig['font-family'].replace(/["']/g, '').toLowerCase().indexOf(f) === 0; });
R(LB('Schriftgrösse in Punkt eintippen'), c => { const v = c.eingabe && c.eingabe.neu; if (v == null) return null; return spanGenau(c, { 'font-size': NUM(v) + 'pt' }); });
R(EL('Schriftgrösse aus Liste wählen'), (c, m) => { const n = /^([\d,]+) Pt\.$/.exec(m.label); return n ? spanGenau(c, { 'font-size': NUM(n[1]) + 'pt' }) : null; });
R(EL('Gross-/Kleinschreibung'), (c, m) => { const d = D(c), a = d.alt, n = d.neu; if (!a || a === n || d.altLen > a.length) return null;
  const sw = s => s.split('').map(x => x === x.toUpperCase() ? x.toLowerCase() : x.toUpperCase()).join(''), tit = s => s.replace(/(^|\s)(\S)/g, (q, w, x) => w + x.toUpperCase());
  const l = m.label; if (l === 'GROSSBUCHSTABEN') return n === a.toUpperCase(); if (l === 'kleinbuchstaben') return n === a.toLowerCase(); if (l === 'Jedes Wort Gross') return n === tit(a);
  if (l === 'Satzanfang gross') return n === a.charAt(0).toUpperCase() + a.slice(1); if (/^gROSS/.test(l)) return n === sw(a); return null; });
R(EL('Textmarker'), (c, m) => { const r = MARKER[m.label]; if (!r) return null; const h = huelle(c); if (!h || !h.eig || Object.keys(h.eig).join() !== 'background-color') return false; const v = h.eig['background-color'];
  if (!/^#[0-9a-f]{6}$/i.test(v)) return false; const k = hsl(v); return k.s > 0.25 && k.h >= r[0] && k.h <= r[1]; });
R(EL('Schriftfarbe'), (c, m) => { const h = huelle(c); if (!h || !h.eig || Object.keys(h.eig).join() !== 'color') return false; const v = (h.eig.color || '').toUpperCase(); if (!/^#[0-9A-F]{6}$/.test(v)) return false;
  if (m.label === 'Andere Farbe …') { const e = einStr(c); return e ? v === String(e[0]).toUpperCase() : null; }
  const soll = FARB_VORGABE[m.label]; if (!soll) return null; if (v === soll) return true;
  return Object.keys(FARB_VORGABE).some(k => k !== m.label && FARB_VORGABE[k] === v && FARB_VORGABE[k] !== soll) ? false : null; });   // andere Rollenfarbe = falsch; unbekannte Dateifarbe = nicht prüfbar
R(EL('Füllfarbe (Optionen)'), (c, m) => { const hx = /#([0-9A-F]{6})$/.exec(m.label); const p = eig(D(c)); if (hx) return genau(p, { 'background-color': '#' + hx[1] });
  if (m.label === 'Eigene Farbe …') { const e = einStr(c); return e ? genau(p, { 'background-color': String(e[0]) }) : null; } return null; });
R(EL('Zeilenabstand'), (c, m) => { const v = NUM(m.label); return isNaN(v) ? null : genau(eig(D(c)), { 'line-height': String(v) }); });
// --- Absatz / Liste ---
R(m => m.id === 'absatz.rahmen-unten', c => genau(eig(D(c)), { 'border-bottom': /^[1-9]\d*(\.\d+)?px solid\b/ }));
R(EL('Rahmenlinien (Optionen)'), (c, m) => { const p = eig(D(c)), B = /^[1-9]\d*(\.\d+)?px solid\b/, l = m.label;
  if (l === 'Rahmen unten') return genau(p, { 'border-bottom': B }); if (l === 'Rahmen oben') return genau(p, { 'border-top': B }); if (l === 'Oben und unten') return genau(p, { 'border-top': B, 'border-bottom': B }); if (l === 'Rahmen aussen') return genau(p, { 'border': B }); return null; });
R(m => (m.elter === 'Listen' || m.elter === 'Nummerierung (Optionen)') && /^(Aufzählung|Nummerierung)$/.test(m.label), (c, m) => listeUm(c, m.label === 'Aufzählung' ? 'ul' : 'ol'));
R(EL('Listen', 'Einrücken'), c => { const p = eig(D(c)); return genau(p, { 'margin-left': v => NUM(v) > 0 }); });
R(ID('absatz.abschnitt'), c => genau(eig(D(c)), { 'break-before': /^(page|always)$/ }));
R(ID('absatz.zusammenhalten'), c => genau(eig(D(c)), { 'break-after': /^avoid(-page)?$/ }));   // «Nicht vom nächsten Absatz trennen» = mit dem nächsten Absatz zusammenhalten (break-after:avoid), nicht break-inside
R(ID('tabs.dialog'), c => { const d = D(c); return /^ style="[^"]*display:grid[^"]*grid-template-columns:[^"]+" data-lw-tabs="[^"]+"><span data-lw-tabzelle=/.test(d.neu) && d.neuLen > d.altLen + 100; });
R(LB('Silbentrennung'), c => genau(eig(D(c)), { hyphens: 'auto' }));
R(ID('absatz.rahmen-unten'), c => genau(eig(D(c)), { 'border-bottom': /^[1-9]\d*(\.\d+)?px solid\b/ }));
R(LB('Sprache'), c => { const d = D(c), e = einStr(c); const m = /^ lang="([a-z]{2,3}(?:-[A-Za-z0-9]{2,4})?)"$/.exec(d.neu); if (d.altLen !== 0 || !m) return false; return e ? m[1].toLowerCase() === String(e[0]).toLowerCase() : true; });
// --- Zahlenfelder ---
Object.keys(SPALTE).forEach(l => R(LB(l, 'Zahlenfeld'), c => { const v = c.eingabe && c.eingabe.neu; if (v == null) return null; return genau(eig(D(c)), { [SPALTE[l][0]]: NUM(v) + SPALTE[l][1] }); }));
R(m => m.art === 'Zahlenfeld-Schritt' && /^Erhöhen/.test(m.label), (c, m) => { const s = SPALTE[c.vorfeld]; if (!s) return null; const p = eig(D(c)); return genau(p, { [s[0]]: v => { const x = /^([\d.]+)([a-z]+)$/.exec(v || ''); return !!x && NUM(x[1]) > 0 && x[2] === s[1]; } }); });
// --- Anordnen / Ausrichten / Drehen ---
const vorn = c => genau(eig(D(c)), { 'z-index': v => NUM(v) >= 1, position: 'relative' }), hinten = c => genau(eig(D(c)), { 'z-index': v => NUM(v) <= -1, position: 'relative' });
R(m => m.id === 'objekt.vorn', vorn); R(m => m.id === 'objekt.hinten', hinten);
R(EL('Ganz nach vorn (Optionen)'), vorn); R(EL('Ganz nach hinten (Optionen)'), hinten);
R(m => m.id === 'P8' || m.id === 'ausrichten.zeigen', c => genau(eig(D(c)), { 'margin-left': 'auto', 'margin-right': 'auto' }));   // Vorgabe des Dialogs: waagrecht zentrieren
R(EL('Drehen (Optionen)'), (c, m) => { const p = eig(D(c)), l = m.label;
  if (l === 'Rechts drehen 90°') return genau(p, { rotate: v => /^(90deg|-270deg)$/.test(norm(v)) }); if (l === 'Links drehen 90°') return genau(p, { rotate: v => /^(270deg|-90deg)$/.test(norm(v)) });
  if (l === 'Horizontal spiegeln') return genau(p, { scale: '-1 1' }); if (l === 'Vertikal spiegeln') return genau(p, { scale: '1 -1' }); return null; });
// --- Formatvorlagen / Zeichenvorlagen ---
R(m => m.art && /^Galerie-Eintrag/.test(m.art) && /^(AaBbCc)?(Standard \(p\)|Überschrift \d|\.[A-Za-z0-9_-]+)/.test(m.label), (c, m) => {
  const n = nameAus(m.label); if (n === 'Standard (p)') return tagTausch(c, 'p'); let h = /^Überschrift (\d)$/.exec(n); if (h) return tagTausch(c, 'h' + h[1]);
  const k = /^\.([A-Za-z0-9_-]+)/.exec(n); return k ? klasseGalerie(c, k[1]) : null; });
R(EL('Zeichenvorlage'), (c, m) => { const k = /^\.([A-Za-z0-9_-]+)/.exec(m.label); return k ? zeichenKlasse(c, k[1]) : null; });
// --- Einfügen ---
R(ID('seite.neu'), c => neuePage(D(c)));
R(EL('Neue Seite einfügen (Optionen)', 'Titel- und Trennseiten …'), c => neuePage(D(c)));
R(EL('Neue Seite einfügen (Optionen)', 'Seite duplizieren'), c => { const d = D(c), z = delta(c, 'page'); if (z != null) return z === 1 && d.altLen === 0; return d.altLen === 0 && d.neuLen > 1000 && /class="page"/.test(d.umfeld); });
R(ID('lp.seite.neu'), c => { const d = D(c); return neuePage(d) && /<h2>Neue Seite<\/h2>/.test(d.neu); });
R(m => m.id === 'W20' || (m.elter === 'Tabelle (Optionen)' && m.label === 'Tabelle einfügen …'), c => tabelle(D(c), 3, 3));   // Vorgabe 3 x 3
R(EL('Tabelle (Optionen)', 'Fertige Tabellen …'), c => tabelle(D(c), 2, 2));                                                     // erste fertige Tabelle (2 x 2)
R(EL('Link (Optionen)', 'Link …'), c => { const d = D(c), e = einStr(c); const m = /^<a href="([^"]*)">([\s\S]*)<\/a>$/.exec(d.neu); if (!m || m[2] !== d.alt) return false;
  if (e) return m[1] === e[0]; return /^https?:\/\/[^\/\s]+\.[^\/\s]+/.test(m[1]) ? true : null; });                              // «https://» allein ist kein Ziel: nicht prüfbar
R(m => m.id === 'W27' || m.label === 'Bildbeschriftung', (c, m) => { const d = D(c); return d.altLen === 0 && /^\n<p class="beschriftung">(Abbildung|Tabelle) \d+<\/p>$/.test(d.neu) && (m.label !== 'Bildbeschriftung' || /Abbildung/.test(d.neu)); });
R(LB('Textfeld'), c => { const d = D(c); return d.altLen === 0 && /^\n<div style="[^"]*border:[^"]*padding:[^"]*">Text<\/div>$/.test(d.neu); });
R(m => m.id === 'einfuegen.panel' && m.label === 'Bausteine', c => { const d = D(c); return d.altLen === 0 && /^\n<(div|section|table|p|ul|ol|h\d)[\s>]/.test(d.neu); });
R(m => m.id === 'einfuegen.panel' && m.label === 'Formen', c => { const d = D(c); return d.altLen === 0 && /^\n<p><svg [^>]*role="img"/.test(d.neu) && /<(rect|ellipse|line|path)\b/.test(d.neu); });
R(m => m.id === 'einfuegen.panel' && m.label === 'Schaubild', c => { const d = D(c); return d.altLen === 0 && /^\n<img src="data:image\/png;base64,iVBORw0KGgo/.test(d.neu); });
R(EL('Formen (Optionen)'), (c, m) => { const d = D(c), f = SVGFORM[m.label]; const ok = d.altLen === 0 && /^\n<p><svg [^>]*role="img"/.test(d.neu) && (!voll(d) || /<\/svg><\/p>$/.test(d.neu)); if (m.label === 'Alle Formen …') return ok && /<(rect|ellipse|line|path)\b/.test(d.neu); return f ? ok && f(d.neu) : null; });
R(EL('Schaubild (Optionen)', 'Schaubild (bearbeitbar) …'), c => { const d = D(c); return d.altLen === 0 && /^\n<div data-lw-schaubild-dossier="[a-z-]+" role="img"/.test(d.neu); });
R(m => m.id === 'schaubild.dossier', c => { const d = D(c); return d.altLen === 0 && /^\n<div data-lw-schaubild-dossier="[a-z-]+" role="img"/.test(d.neu); });
R(EL('Schaubild (Optionen)', 'Schaubild (als Bild) …'), c => { const d = D(c); return d.altLen === 0 && /^\n<img src="data:image\/png;base64,iVBORw0KGgo/.test(d.neu); });
R(EL('Diagramm (Optionen)', 'Diagramm aus Text …'), c => { const d = D(c); return d.altLen === 0 && /^\n<img src="data:image\/png;base64,iVBORw0KGgo/.test(d.neu); });
R(EL('Nachschlagen (Optionen)', 'Glossar-Tabelle …'), c => { const d = D(c); return d.altLen === 0 && /^<?table data-lw-baustein="glossar"><thead><tr><th>Begriff<\/th><th>Erklärung<\/th><\/tr><\/thead>/.test(d.neu); });
R(EL('Nachschlagen (Optionen)', 'Literaturliste …'), c => { const d = D(c); return d.altLen === 0 && /^<?section data-lw-baustein="literatur"><h2>Literatur<\/h2><ul><li>/.test(d.neu); });
// --- Seite / Design / Format ---
R(m => m.id === 'W22' || (m.elter === 'Kopf- und Fusszeile (Optionen)' && m.label === 'Kopf- und Fusszeile …'), c => { const d = D(c), z = delta(c, 'data-lw-kopffuss');
  const st = /^<?style data-lw-stil="kopffuss" data-lw-kf-format="\d+" data-lw-kf-abstand="\d+">/.test(d.neu); if (!st) return false; if (z != null) return z >= 2; return d.neuLen - d.altLen > 1500; });
R(ID('seite.wasserzeichen'), c => { const d = D(c), e = einStr(c), txt = e ? String(e[0]) : 'ENTWURF', soll = STIL_WZ.length + (' data-lw-wasserzeichen="' + txt + '"').length;
  return /^<?style data-lw-stil="wasserzeichen">/.test(d.neu) && d.neuLen - d.altLen === soll; });
R(ID('seite.quer'), c => { const d = D(c); return /^<?style data-lw-stil="quer">/.test(d.neu) && d.neuLen - d.altLen === STIL_QUER.length + ' data-lw-seite="quer"'.length; });
R(ID('seite.doppelseiten'), c => { const d = D(c); return d.altLen === 0 && /^<?style data-lw-stil="doppelseiten">/.test(d.neu); });
R(ID('objektformat.neu'), (c, m) => { const d = D(c), n = /^<?style data-lw-stil="objektformate">\[data-lw-objektformat="([^"]+)"\]:not\(#lw-0\):not\(#lw-1\)\{([^}]*)\}<\/style>/.exec(d.neu); if (!n) return false;
  if (m.label !== 'Objektformat' && !(c.ziel && /^(table|td|th|tr)$/.test(c.ziel.tag))) return null;                  // Tabellen-/Zellenformat braucht eine Tabelle als Ziel
  const blk = '<style data-lw-stil="objektformate">[data-lw-objektformat="' + n[1] + '"]:not(#lw-0):not(#lw-1){' + n[2] + '}</style>', attr = ' data-lw-objektformat="' + n[1] + '"'; const dl = d.neuLen - d.altLen;
  return dl === blk.length + attr.length ? true : dl === blk.length ? false : null; });
R(m => m.label === 'Neues Format aus Auswahl' && /format \(Optionen\)$/.test(m.elter || ''), (c, m) => S.find(x => x[0]({ id: 'objektformat.neu' }))[1](c, { label: /^Objekt/.test(m.elter) ? 'Objektformat' : m.elter.replace(/ \(Optionen\)$/, '') }));
R(m => m.id === 'vorlagenpaket.zeigen', c => /^<?style data-lw-master>\n\/\* lw-paket: [a-z0-9-]+ \*\//.test(D(c).neu) && D(c).altLen === 0);
R(m => m.id === 'blattdesign.zeigen', c => /^<?style data-lw-master>\n\/\* lw-blatt: [a-z0-9-]+ \*\//.test(D(c).neu) && D(c).altLen === 0);
R(m => /^Design «(.+)» anwenden$/.test(m.label), (c, m) => { const n = DESIGNS[/^Design «(.+)» anwenden$/.exec(m.label)[1]], g = designName(c); return !!n && g === n && D(c).altLen === 0; });
R(m => /^TitelAaBb/.test(m.label), (c, m) => { const n = DESIGNS[m.label.replace(/^TitelAaBb/, '')], g = designName(c); return !!n && g === n && D(c).altLen === 0; });
R(m => m.id === 'P4' || m.label === 'Alle Designs anzeigen' || m.label === 'Alle Designs & eigene Farben …', c => { const g = designName(c); return !!g && !!DESIGNS[g] && D(c).altLen === 0; });   // Dialog «Designs»: das Werkzeug bestätigt die erste Kachel
// --- Fluss, Symbole, Bearbeiten ---
R(m => m.id === 'fluss.umschalten' || m.id === 'fluss.verbinden', c => { const d = D(c), n = /^ data-lw-kette="[a-z]+:\d+"/.exec(d.neu); if (!n) return false; const k = ' data-lw-kette="haupt:1"'.length, dl = d.neuLen - d.altLen; return dl > 0 && dl % k === 0 && dl / k >= 2; });
R(ID('symbol.aendern'), c => { const d = D(c); if (/<\s+data-lw-symbol|"path d=|<\s+[a-z-]+=/.test(d.neu)) return false; return /<(g|svg)\b[^>]*data-lw-symbol="[a-z0-9-]+"/.test(d.neu) && d.neuLen < d.altLen ? true : false; });
R(ID('symbol.farbenNachfuehren'), c => { const d = D(c); return /^#[0-9A-Fa-f]{6}"/.test(d.alt) && /^currentColor"/.test(d.neu) && d.neuLen > d.altLen; });
// --- Dialog-Eingaben (Echo): was eingetragen wurde, muss in der Quelle stehen ---
const ECHO = id => R(ID(id), c => { const e = einStr(c); if (!e) return null; return D(c).neu.indexOf(String(e[0]).replace(/&/g, '&amp;').replace(/</g, '&lt;')) >= 0 || (c.z && c.z.eingabe0 > 0) || (D(c).umfeld || '').indexOf(String(e[0])) >= 0; });
['kommentar.neu', 'notiz.setzen', 'stichwort.setzen'].forEach(ECHO);
R(ID('fassung.setzen'), c => { const e = einStr(c); if (!e) return null; return new RegExp('data-lw-fassung="' + String(e[0]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"').test(D(c).neu + (D(c).umfeld || '')); });


// --- Dialogeingaben aus der Tabelle in messen.js (greifen nur, wenn der Lauf sie eingetragen hat) ---
R(m => m.id === 'einfuegen.panel' && m.label === 'Einfüge-Panel öffnen', c => { const e = einStr(c); if (!e) return null; const d = D(c); return d.altLen === 0 && d.neu.indexOf(String(e[0])) >= 0; });
R(m => m.id === 'einfuegen.panel' && m.label === 'Bilder', c => { const d = D(c), e = einStr(c); if (!(d.altLen === 0 && /<img [^>]*src="data:image\/[a-z+]+;base64,/.test(d.neu))) return false; return e && voll(d) ? d.neu.indexOf('alt="' + e[0] + '"') >= 0 : true; });
R(m => (m.id === 'einfuegen.panel' && m.label === 'Diagramm') || (m.elter === 'Diagramm (Optionen)' && m.label === 'Diagramm aus Zahlen …'), c => { const d = D(c); return d.altLen === 0 && /^\n<img src="data:image\/png;base64,iVBORw0KGgo/.test(d.neu); });
R(m => m.id === 'W29' || (m.elter === 'Ausfüllfelder (Optionen)'), c => { const d = D(c); return d.altLen === 0 && /<input\b|<textarea\b|<select\b|data-feld/.test(d.neu); });
R(ID('pruefregeln.zeit'), c => { const d = D(c), e = einStr(c); if (!e) return null; return d.neu.indexOf('lw-soll-minuten') >= 0 && d.neu.indexOf(String(e[0])) >= 0; });
R(ID('P14'), c => { const d = D(c), e = einStr(c); if (!e) return null; const u = String(e[0]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return d.altLen === 0 && new RegExp('^\\n?<(video|audio)\\b[^>]*\\bsrc="' + u + '"').test(d.neu); });
R(ID('W34'), c => { const d = D(c), e = einStr(c); if (!e || d.altLen !== 0 || !/^\n?<img src="data:image\/png;base64,iVBORw0KGgo/.test(d.neu)) return e ? false : null; return voll(d) ? d.neu.indexOf('data-lw-formel="' + String(e[0]) + '"') >= 0 : (delta(c, 'img') === 1 ? true : null); });
R(ID('P6'), c => { const d = D(c); return d.altLen === d.neuLen && d.alt !== d.neu && (delta(c, 'page') || 0) === 0; });   // Seiten umgestellt: gleich lang, anderer Inhalt, keine Seite mehr oder weniger

// ---- ALT: lockere Regeln nach Befehls-Id (unverändert; greifen nur, wo keine strenge Regel passt) ----
const ALT = {
  'text.fett': c => /<(b|strong)[\s>]|font-weight\s*:\s*(bold|[6-9]00)/i.test(c.neu) || /<\/(b|strong)>/i.test(c.neu),
  'text.kursiv': c => /<(i|em)[\s>]|font-style\s*:\s*italic/i.test(c.neu),
  'text.unterstrichen': c => /<u[\s>]|text-decoration[^;"]*underline/i.test(c.neu),
  'text.durchgestrichen': c => /<(s|del|strike)[\s>]|text-decoration[^;"]*line-through/i.test(c.neu),
  'text.tief': c => /<sub[\s>]|vertical-align\s*:\s*sub/i.test(c.neu),
  'text.hoch': c => /<sup[\s>]|vertical-align\s*:\s*super/i.test(c.neu),
  'text.aus-links': c => /text-align\s*:\s*(left|start)/i.test(c.neu) || /text-align/.test(c.alt) && !/text-align\s*:\s*(center|right|justify)/.test(c.neu),
  'text.aus-mitte': c => /text-align\s*:\s*center/i.test(c.neu),
  'text.aus-rechts': c => /text-align\s*:\s*(right|end)/i.test(c.neu),
  'text.aus-block': c => /text-align\s*:\s*justify/i.test(c.neu),
  'liste.punkt': c => /<ul[\s>]/i.test(c.neu) || /<\/ul>/i.test(c.neu),
  'liste.nummer': c => /<ol[\s>]/i.test(c.neu) || /<\/ol>/i.test(c.neu),
  'text.format-weg': c => tags(c.neu).length < tags(c.alt).length || c.alt.length > c.neu.length,
  'absatz.seitenumbruch': c => /break-before|page-break-before|break-after|page-break-after|lw-umbruch|<div[^>]*page/i.test(c.neu),
  'zeile-oben': c => (c.neu.match(/<tr[\s>]/g) || []).length > (c.alt.match(/<tr[\s>]/g) || []).length,
  'tabelle.zeile-oben': c => (c.neu.match(/<tr[\s>]/g) || []).length > (c.alt.match(/<tr[\s>]/g) || []).length,
  'tabelle.zeile-unten': c => (c.neu.match(/<tr[\s>]/g) || []).length > (c.alt.match(/<tr[\s>]/g) || []).length,
  'tabelle.spalte-links': c => (c.neu.match(/<t[dh][\s>]/g) || []).length > (c.alt.match(/<t[dh][\s>]/g) || []).length,
  'tabelle.spalte-rechts': c => (c.neu.match(/<t[dh][\s>]/g) || []).length > (c.alt.match(/<t[dh][\s>]/g) || []).length,
  'tabelle.zeile-weg': c => (c.neu.match(/<tr[\s>]/g) || []).length < (c.alt.match(/<tr[\s>]/g) || []).length,
  'tabelle.spalte-weg': c => (c.neu.match(/<t[dh][\s>]/g) || []).length < (c.alt.match(/<t[dh][\s>]/g) || []).length,
  'objekt.duplizieren': c => c.neu.length > c.alt.length,
  'objekt.loeschen': c => c.neu.length < c.alt.length,
  'objekt.gruppieren': c => /data-lw-gruppe/i.test(c.neu),
  'objekt.sperren': c => /data-lw-gesperrt/i.test(c.neu),
  'objekt.nicht-drucken': c => /data-lw-nicht-drucken/i.test(c.neu),
  'kommentar.neu': c => /data-lw-kommentar|<!--/i.test(c.neu),
  'notiz.setzen': c => /data-lw-notiz/i.test(c.neu),
  'fassung.setzen': c => /data-lw-fassung/i.test(c.neu),
  'objekt.ebene': c => /data-lw-ebene/i.test(c.neu),
  'objekt.hintergrund': c => /background/i.test(c.neu),
  'objekt.rahmen': c => /border|outline/i.test(c.neu),
  'ausrichten.drehen90': c => /rotate|transform/i.test(c.neu),
  'ausrichten.drehung-null': c => /rotate|transform/i.test(c.alt) && !/rotate\(\s*[1-9]/.test(c.neu),
  'vorlage.farbe': c => /color\s*:/i.test(c.neu),
  'fuellung.setzen': c => /background/i.test(c.neu),
  'text.schrift': c => /font-family/i.test(c.neu),
  'text.groesse': c => /font-size/i.test(c.neu),
  'text.grossklein': c => /text-transform|[A-ZÄÖÜ]{2,}/.test(c.neu) || c.neu !== c.alt,
  'liste.einruecken': c => /margin-left|padding-left|<ul|<ol|<li/i.test(c.neu),
  'liste.ausruecken': c => /margin-left|padding-left|<\/ul|<\/ol|<li|<p/i.test(c.neu) || c.neu !== c.alt,
  'vorlage.zeilenhoehe': c => /line-height/i.test(c.neu),
  'link.einfuegen': c => /<a[\s>]/i.test(c.neu),
  'bild.einfuegen': c => /<img[\s>]/i.test(c.neu),
  'tabelle.einfuegen': c => /<table[\s>]/i.test(c.neu),
  'ho-breite': c => /width/i.test(c.neu), 'ho-hoehe': c => /height/i.test(c.neu), 'ho-innen': c => /padding/i.test(c.neu), 'ho-aussen': c => /margin/i.test(c.neu),
  'einzug-links': c => /margin-left/i.test(c.neu), 'einzug-rechts': c => /margin-right/i.test(c.neu), 'abstand-davor': c => /margin-top/i.test(c.neu), 'abstand-danach': c => /margin-bottom/i.test(c.neu)
};
const LABEL = [
  [/^AaBbCcÜberschrift (\d)/, (m, c) => new RegExp('<h' + m[1] + '[\\s>]', 'i').test(c.neu) || new RegExp('</h' + m[1] + '>', 'i').test(c.neu)],
  [/^AaBbCcStandard \(p\)/, (m, c) => /<p[\s>]/i.test(c.neu)]
];
module.exports.pruefe = function (id, label, ctx) {
  ctx = ctx || {}; const m = { id: id || '', label: label || '', elter: ctx.elter || '', art: ctx.art || '' };
  for (const [t, f] of S) { let ok = false; try { ok = t(m); } catch (e) {} if (!ok) continue; try { const r = f(ctx, m); return r === null || r === undefined ? null : !!r; } catch (e) { return null; } }
  for (const [re, f] of LABEL) { const mm = re.exec(label || ''); if (mm) { try { return !!f(mm, ctx); } catch (e) { return null; } } }
  const r = ALT[id]; if (!r) return null;
  try { return !!r(ctx); } catch (e) { return null; }
};
module.exports.hat = (id, label, elter, art) => !!ALT[id] || S.some(([t]) => { try { return t({ id: id || '', label: label || '', elter: elter || '', art: art || '' }); } catch (e) { return false; } });
