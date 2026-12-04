# -*- coding: utf-8 -*-
"""Neue Icons und Minidiagramme fuer LS 2.17 (Kopie, Skill-Dateien bleiben unveraendert).

Icons: 24x24, nur Striche. Diagramme: viewBox-Einheit = 1 mm, Beschriftung 2,5 bis 3,1.
Hilfsfunktionen fuer HTML-Zeilen (nummerierte Zeilen) und Tabellen.
"""
import kette_grafik as I
from kette_grafik import _svg

I._P.update({
    "saeulen": "M3 7.2 12 3l9 4.2zM5.6 10v8M12 10v8M18.4 10v8M3 20.6h18",
    "netz":    "M3 4h18v16H3zM3 9.3h18M3 14.6h18M9 4v16M15 4v16",
    "franken": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.6 16.4V7.8h5M9.6 12h3.6",
    "haus":    "M3 11 12 3l9 8M5.4 9.6V20h13.2V9.6M10 20v-6h4v6",
    "auffang": "M3 5h18M3 5c0 8 4 13 9 13s9-5 9-13M7.4 5c0 5 2 9 4.6 9s4.6-4 4.6-9",
})


def _t(x, y, s, size=2.6, bold=False, fill="#333", anchor="start"):
    fw = ' font-weight="700"' if bold else ""
    return (f'<text x="{x}" y="{y}" font-size="{size}"{fw} fill="{fill}" '
            f'text-anchor="{anchor}">{s}</text>')


def _r(x, y, w, h, c, op=0.14, sw=0.3, dash=False, rx=1.2, fill=None):
    d = ' stroke-dasharray="1.2 0.9"' if dash else ""
    f = fill or c
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" '
            f'fill-opacity="{op}" stroke="{c}" stroke-width="{sw}"{d}/>')


# ---------------------------------------------------------------- Diagramme
def dia_stufen_artikel(w, c):
    """Schritt 1: Stufen des Rechtssystems und Art. 12 gegen Art. 41."""
    h = 37
    wl = w * 0.44
    b = _t(0, 3.4, "Stufen des Rechtssystems", 2.8, True, c)
    lab = ["Bundesverfassung", "Gesetze auf Bundesebene", "Gesetze auf Kantons- und Gemeindeebene"]
    for i, s in enumerate(lab):
        y = 5.6 + i * 8.4
        ind = i * 3.0
        b += _r(ind, y, wl - ind, 7.4, c, 0.30 - i * 0.08, 0.4)
        b += _t(ind + 1.6, y + 4.7, s, 2.6, i == 0, "#222")
    b += _t(0, 33.6, "Die unteren Stufen dürfen der", 2.5, False, "#444")
    b += _t(0, 36.6, "Bundesverfassung nicht widersprechen.", 2.5, False, "#444")
    x0 = w * 0.50
    ww = w - x0
    b += _r(x0, 0.6, ww, 16.4, c, 0.30, 0.5)
    b += _t(x0 + 2, 5.2, "Art. 12 · Grundrecht", 2.9, True, c)
    b += _t(x0 + 2, 9.6, "Anspruch auf Hilfe und Betreuung", 2.7, True, "#222")
    b += _t(x0 + 2, 13.4, "und auf die Mittel für ein", 2.5, False, "#333")
    b += _t(x0 + 2, 16.0, "menschenwürdiges Dasein", 2.5, False, "#333")
    b += _r(x0, 19.4, ww, 17.0, c, 0.10, 0.5, dash=True)
    b += _t(x0 + 2, 24.0, "Art. 41 · Sozialziele", 2.9, True, c)
    b += _t(x0 + 2, 28.4, "Auftrag an Bund und Kantone", 2.7, True, "#222")
    b += _t(x0 + 2, 32.2, "keine unmittelbaren Ansprüche", 2.5, False, "#333")
    b += _t(x0 + 2, 34.8, "auf staatliche Leistungen (Abs. 4)", 2.5, False, "#333")
    return _svg(w, h, b)


def dia_haelften(w, c, links, rechts, h=34, c2=None, fuss=None):
    """Zwei Haelften. links/rechts = (Titel, [Zeilen], fett_letzte_zeile bool)."""
    c2 = c2 or c
    hw = w / 2 - 1.5
    b = ""
    for i, (t, zl, col, op) in enumerate([(links[0], links[1], c, 0.14), (rechts[0], rechts[1], c2, 0.14)]):
        x = i * (hw + 3)
        b += f'<rect x="{x}" y="0" width="{hw}" height="{h}" rx="1.5" fill="{col}" fill-opacity="{op}"/>'
        b += _t(x + hw / 2, 5, t, 2.9, True, col, "middle")
        for j, z in enumerate(zl):
            b += _t(x + hw / 2, 9.6 + j * 3.7, z, 2.6, False, "#333", "middle")
    if fuss:
        b += _t(w / 2, h - 0.2, fuss, 2.5, False, "#555", "middle")
    return _svg(w, h, b)


def dia_massnahmen(w, c):
    """Schritt 2: Grundwerte, Sozialpolitik, zwei Massnahmen."""
    h = 47
    b = _r(0, 0, w, 7.2, c, 0.30, 0.4)
    b += _t(w / 2, 4.7, "Grundwerte in der Bundesverfassung (Art. 12 und 41, Blatt 2)", 2.8, True, "#222", "middle")
    b += f'<path d="M {w/2} 7.4 v 3.4" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    b += _r(0, 11.2, w, 9.6, c, 0.14, 0.4)
    b += _t(w / 2, 15.4, "Sozialpolitik: zwei Ziele", 2.8, True, c, "middle")
    b += _t(w / 2, 19.0, "soziale Sicherheit gewähren · allgemeinen Wohlstand heben", 2.6, False, "#333", "middle")
    hw = w / 2 - 1.5
    b += f'<path d="M {hw/2} 21 v 3.4 M {hw+3+hw/2} 21 v 3.4" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    for i, (t, l1, l2, l3) in enumerate([
            ("Massnahme 1: Leistungen an die Person", "Sozialleistungen an das", "anspruchsberechtigte Individuum", "Schritte 3 bis 6, Blatt 3 bis 7"),
            ("Massnahme 2: Angebote vor Ort", "Auftrag an Kantone und Gemeinden,", "bedürfnisgerechte Angebote bereitzustellen", "Schritt 7, Blatt 7")]):
        x = i * (hw + 3)
        b += f'<rect x="{x}" y="24.8" width="{hw}" height="22" rx="1.5" fill="{c}" fill-opacity="0.10" stroke="{c}" stroke-width="0.4"/>'
        b += _t(x + hw / 2, 29.6, t, 2.7, True, c, "middle")
        b += _t(x + hw / 2, 34.2, l1, 2.5, False, "#333", "middle")
        b += _t(x + hw / 2, 37.6, l2, 2.5, False, "#333", "middle")
        b += _t(x + hw / 2, 43.4, l3, 2.5, True, "#555", "middle")
    return _svg(w, h, b)


def dia_netzstapel(w, c):
    """Schritt 3: Sozialversicherungen (fuenf Grundbereiche, 3-Saeulensystem darin), darunter Sozialhilfe."""
    h = 56
    b = _r(0, 0, w, 40, c, 0.08, 0.6)
    b += _t(2, 4.4, "Sozialversicherungen: das engmaschige Netz, fünf Grundbereiche", 2.8, True, c)
    b += _r(2, 6.6, w - 4, 9.6, c, 0.30, 0.5)
    b += _t(4, 10.4, "1  Alters-, Hinterlassenen- und Invalidenvorsorge", 2.7, True, "#222")
    b += _t(4, 13.8, "= das 3-Säulensystem: staatliche, berufliche und individuelle Vorsorge", 2.5, False, "#222")
    rest = ["2  Schutz vor Folgen von Krankheit und Unfall",
            "3  Erwerbsersatz (Dienst, Mutterschaft, Vaterschaft, Betreuung, Adoption)",
            "4  Arbeitslosenversicherung",
            "5  Familienzulagen"]
    for i, s in enumerate(rest):
        y = 17.4 + i * 5.6
        b += _r(2, y, w - 4, 4.8, c, 0.12, 0.3)
        b += _t(4, y + 3.3, s, 2.5, False, "#222")
    b += f'<path d="M {w/2} 40.2 v 3.8" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    b += _t(w / 2 + 2, 43.4, "greift nicht", 2.5, False, "#555")
    b += _r(0, 44.6, w, 9.8, "#1c1c1c", 0.10, 0.7)
    b += _t(w / 2, 48.8, "Sozialhilfe: das letzte Auffangnetz", 2.8, True, "#1c1c1c", "middle")
    b += _t(w / 2, 52.2, "kommt erst, wenn die übrigen Massnahmen nicht greifen", 2.5, False, "#333", "middle")
    return _svg(w, h, b)


def dia_treppe_ab(w, c):
    """Weiche 1: Reihenfolge, in der das System greift."""
    h = 33
    st = [("1", "Sozialversicherung", "man ist versichert und hat einen Anspruch"),
          ("2", "Unterstützung durch Angehörige", "Umfang im Material nicht erklärt: ergänzen"),
          ("3", "Sozialhilfe", "erst wenn beides nicht greift")]
    ind = (w - 52) / 3.0
    b = ""
    for i, (n, t, s) in enumerate(st):
        x, y = i * ind, i * 10.6
        b += _r(x, y, w - x, 9.6, c if i < 2 else "#1c1c1c", 0.14, 0.4, dash=(i == 1))
        b += _t(x + 1.8, y + 6.4, n, 3.0, True, c if i < 2 else "#1c1c1c")
        b += _t(x + 5, y + 4.1, t, 2.7, True, "#222")
        b += _t(x + 5, y + 7.5, s, 2.4, False, "#444")
    return _svg(w, h, b)


def dia_treppe_auf(w, c):
    """Schritt 5b: IV, Eingliederung vor Rente (aufwaerts)."""
    h = 38
    st = [("Früherfassung", "Gesundheitsprobleme früh erfassen"),
          ("Frühintervention", "z. B. Arbeitsplatzanpassung, Beratung"),
          ("Eingliederungsmassnahmen", "Erwerbsfähigkeit erhalten oder verbessern"),
          ("Invalidenrente", "nur wenn Eingliederung nicht oder nicht genug wirkt")]
    ind = (w - 66) / 3.0
    b = ""
    for i, (t, s) in enumerate(st):
        x = i * ind
        y = (3 - i) * 8.6
        last = (i == 3)
        col = "#A8402F" if last else c
        b += _r(x, y, w - x, 8.0, col, 0.16, 0.4)
        b += _t(x + 1.8, y + 3.3, f"{i+1}  {t}", 2.7, True, "#222")
        b += _t(x + 5, y + 6.5, s, 2.4, False, "#444")
    b += _t(0, 36.6, "Eingliederung vor Rente: erst die Massnahmen, dann (wenn nötig) die Rente", 2.5, True, c)
    return _svg(w, h, b)


def dia_umlage(w, c):
    """Schritt 4: Umlageverfahren gegen Kapitaldeckungsverfahren."""
    h = 40
    hw = w / 2 - 1.5
    c2 = "#C0761E"
    b = f'<rect x="0" y="0" width="{hw}" height="{h}" rx="1.5" fill="{c}" fill-opacity="0.12"/>'
    b += _t(hw / 2, 4.6, "Umlageverfahren (AHV)", 2.9, True, c, "middle")
    bw = hw * 0.36
    b += _r(2, 8, bw, 8.4, c, 0.22, 0.4)
    b += _t(2 + bw / 2, 11.4, "Erwerbstätige", 2.5, True, "#222", "middle")
    b += _t(2 + bw / 2, 14.4, "heute", 2.4, False, "#444", "middle")
    b += _r(hw - 2 - bw, 8, bw, 8.4, c, 0.22, 0.4)
    b += _t(hw - 2 - bw / 2, 11.4, "Pensionierte", 2.5, True, "#222", "middle")
    b += _t(hw - 2 - bw / 2, 14.4, "heute", 2.4, False, "#444", "middle")
    b += f'<path d="M {2+bw+0.6} 12.2 H {hw-2-bw-0.6}" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    b += _t(hw / 2, 21.6, "Das Geld wird nicht auf die Seite", 2.5, False, "#333", "middle")
    b += _t(hw / 2, 24.8, "gelegt, es fliesst direkt weiter.", 2.5, False, "#333", "middle")
    b += _t(hw / 2, 31.6, "Solidarität zwischen", 2.6, True, c, "middle")
    b += _t(hw / 2, 34.8, "den Generationen", 2.6, True, c, "middle")
    x1 = hw + 3
    b += f'<rect x="{x1}" y="0" width="{hw}" height="{h}" rx="1.5" fill="{c2}" fill-opacity="0.12"/>'
    b += _t(x1 + hw / 2, 4.6, "Kapitaldeckungsverfahren (2./3. Säule)", 2.9, True, c2, "middle")
    b += _r(x1 + 2, 8, bw, 8.4, c2, 0.22, 0.4)
    b += _t(x1 + 2 + bw / 2, 11.4, "dieselbe Person", 2.5, True, "#222", "middle")
    b += _t(x1 + 2 + bw / 2, 14.4, "heute", 2.4, False, "#444", "middle")
    b += _r(x1 + hw - 2 - bw, 8, bw, 8.4, c2, 0.22, 0.4)
    b += _t(x1 + hw - 2 - bw / 2, 11.4, "dieselbe Person", 2.5, True, "#222", "middle")
    b += _t(x1 + hw - 2 - bw / 2, 14.4, "später", 2.4, False, "#444", "middle")
    b += f'<path d="M {x1+2+bw+0.6} 12.2 H {x1+hw-2-bw-0.6}" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    b += _t(x1 + hw / 2, 21.6, "Die Beiträge werden angelegt; die", 2.5, False, "#333", "middle")
    b += _t(x1 + hw / 2, 24.8, "Leistung kommt aus Kapital und Zinsen.", 2.5, False, "#333", "middle")
    b += _t(x1 + hw / 2, 31.6, "Sparen für die eigenen", 2.6, True, c2, "middle")
    b += _t(x1 + hw / 2, 34.8, "späteren Leistungen", 2.6, True, c2, "middle")
    return _svg(w, h, b)


def dia_auffang(w, c):
    """Schritt 6: Auffangnetz."""
    h = 29
    d = "#1c1c1c"
    b = _r(0, 0, w, 6.2, c, 0.10, 0.4)
    b += _t(w / 2, 4.1, "Sozialversicherungen und Unterstützung durch Angehörige", 2.5, False, "#333", "middle")
    b += f'<path d="M {w/2} 6.4 v 3" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    b += _t(w / 2 + 2, 9.0, "greifen nicht", 2.4, False, "#555")
    b += _r(0, 10, w, 18.6, d, 0.08, 0.7)
    b += _t(w / 2, 14.0, "Sozialhilfe: Ziel Existenzminimum", 2.8, True, d, "middle")
    hw = w / 2 - 3
    for i, (t, s) in enumerate([("persönliche Hilfe", "Beratungs- und Betreuungsstellen"),
                               ("wirtschaftliche Hilfe", "Existenzminimum gewährleisten")]):
        x = 2 + i * (hw + 2)
        b += _r(x, 16.2, hw, 10.8, c, 0.22, 0.4)
        b += _t(x + hw / 2, 20.4, t, 2.7, True, "#222", "middle")
        b += _t(x + hw / 2, 24.0, s, 2.3, False, "#333", "middle")
    return _svg(w, h, b)


def dia_skala(w, c):
    """Schritt 7: Bund gibt Rahmen und Geld, Kanton und Gemeinde regeln vor Ort."""
    h = 25
    hw = w / 2 - 1.5
    b = _r(0, 0, hw, 15.4, c, 0.26, 0.4)
    b += _t(hw / 2, 4.6, "Bund", 2.9, True, c, "middle")
    b += _t(hw / 2, 9.2, "gibt den Rahmen und", 2.6, False, "#222", "middle")
    b += _t(hw / 2, 12.6, "Geld (Finanzhilfen)", 2.6, False, "#222", "middle")
    b += _r(hw + 3, 0, hw, 15.4, c, 0.10, 0.4, dash=True)
    b += _t(hw + 3 + hw / 2, 4.6, "Kanton und Gemeinde", 2.9, True, c, "middle")
    b += _t(hw + 3 + hw / 2, 9.2, "regeln und setzen um:", 2.6, False, "#222", "middle")
    b += _t(hw + 3 + hw / 2, 12.6, "Angebot und Regulierung", 2.6, False, "#222", "middle")
    b += f'<path d="M {hw-0.2} 7.7 H {hw+3.2}" stroke="#1c1c1c" stroke-width="0.5" marker-end="url(#ahs)"/>'
    b += _t(w / 2, 20.6, "Darum: «Das kommt auf den Kanton an», dazu die zuständige Stelle nennen.", 2.6, True, c, "middle")
    b += _t(w / 2, 24.2, "Zwischen den Kantonen bestehen Unterschiede im Angebot und in der Regulierung.", 2.4, False, "#444", "middle")
    return _svg(w, h, b)


# ---------------------------------------------------------------- HTML-Hilfen
def zeilen(rows, ln, bg, dk, fs="9.2pt", lab_w=34):
    """Nummerierte Zeilen: rows = [(Label, Text)]."""
    out = ['<div style="display:flex;flex-direction:column;gap:1mm;">']
    for i, (lab, txt) in enumerate(rows, 1):
        out.append(
            f'<div style="display:flex;gap:1.6mm;align-items:flex-start;background:{bg};'
            f'border-left:0.9mm solid {ln};border-radius:0.8mm;padding:1mm 1.8mm;'
            f'font-size:{fs};line-height:1.25;">'
            f'<div style="flex:0 0 4mm;font-weight:700;color:{ln};">{i}</div>'
            f'<div style="flex:0 0 {lab_w}mm;font-weight:700;color:{dk};">{lab}</div>'
            f'<div style="flex:1;">{txt}</div></div>')
    out.append('</div>')
    return "".join(out)
