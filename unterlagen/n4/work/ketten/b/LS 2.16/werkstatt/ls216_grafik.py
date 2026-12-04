# -*- coding: utf-8 -*-
"""Zusatzdiagramme und ein Zusatzicon fuer LS 2.16 (eigene Datei, kette_grafik.py bleibt unveraendert)."""
import kette_grafik as I
from kette_grafik import _svg

# Neues Icon im Stil der anderen (24x24, nur Striche): Kompass fuer das Leitbild
I._P["kompass"] = ("M12 3.2a8.8 8.8 0 1 0 .01 17.6A8.8 8.8 0 0 0 12 3.2M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z")
# Organigramm-Icon: ein Kasten ueber drei Kaesten
I._P["organigramm"] = ("M8.6 3.4h6.8v4.4H8.6zM2.4 16.2h5.8v4.4H2.4zM9.1 16.2h5.8v4.4H9.1zM15.8 16.2h5.8v4.4H15.8z"
                       "M12 7.8v4.2M5.3 16.2V12h13.4v4.2")


def dia_zeilen(w, c, items, subx=36, rh=6.4, foot=None, fs=2.9):
    """Nummerierte Zeilen: items = [(Titel, Untertext), ...]."""
    n = len(items)
    h = n * rh + (4.4 if foot else 0.2)
    b = ""
    for i, (t, s) in enumerate(items):
        y = i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.9}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.08+i*0.04:.3f}"/>'
              f'<circle cx="3.6" cy="{y+(rh-0.9)/2}" r="2.3" fill="{c}"/>'
              f'<text x="3.6" y="{y+(rh-0.9)/2+1}" font-size="2.8" font-weight="700" '
              f'text-anchor="middle" fill="#fff">{i+1}</text>'
              f'<text x="7.6" y="{y+(rh-0.9)/2+1}" font-size="{fs}" font-weight="700" fill="#222">{t}</text>'
              f'<text x="{subx}" y="{y+(rh-0.9)/2+1}" font-size="{fs-0.3}" fill="#444">{s}</text>')
    if foot:
        b += f'<text x="0" y="{h-0.8}" font-size="2.5" fill="#666">{foot}</text>'
    return _svg(w, h, b)


def dia_haelften(w, c, left, right, h=24, mid=None, foot=None):
    """Zwei Haelften. left/right = (Titel, [Zeilen]). mid = Text auf dem Pfeil."""
    hh = h + (4.4 if foot else 0)
    hw = w / 2 - 3
    b = (f'<rect x="0" y="0" width="{hw}" height="{h}" rx="1.5" fill="{c}" fill-opacity="0.09"/>'
         f'<rect x="{w-hw}" y="0" width="{hw}" height="{h}" rx="1.5" fill="{c}" fill-opacity="0.18"/>')
    for x0, (t, ls) in ((0, left), (w - hw, right)):
        b += f'<text x="{x0+hw/2}" y="4.8" font-size="3" font-weight="700" text-anchor="middle" fill="{c}">{t}</text>'
        for k, line in enumerate(ls):
            b += (f'<text x="{x0+hw/2}" y="{10.2+k*3.5}" font-size="2.7" text-anchor="middle" '
                  f'fill="#333">{line}</text>')
    b += (f'<path d="M {hw+0.4} {h/2} L {w-hw-0.4} {h/2}" stroke="{c}" stroke-width="0.7" '
          f'marker-end="url(#ahs)"/>')
    if foot:
        b += f'<text x="0" y="{hh-0.8}" font-size="2.5" fill="#666">{foot}</text>'
    return _svg(w, hh, b)


def dia_leitbild(w, c):
    """Fuenf Punkte, darunter nach aussen und nach innen."""
    pts = [("Auftrag", "welchen Auftrag (Primary Task) die Organisation wahrnehmen will"),
           ("Ziele", "welche Ziele sie verfolgt"),
           ("Wahrnehmung", "wie sie wahrgenommen werden möchte"),
           ("Verhältnis", "zu Angestellten, Kunden, Lieferanten und Partnern"),
           ("Werte", "welche Werte ihr wichtig sind")]
    rh, h1 = 5.6, 5 * 5.6
    b = ""
    for i, (t, s) in enumerate(pts):
        y = i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.8}" rx="1.1" fill="{c}" '
              f'fill-opacity="{0.08+i*0.04:.3f}"/>'
              f'<circle cx="3.4" cy="{y+2.4}" r="2.1" fill="{c}"/>'
              f'<text x="3.4" y="{y+3.3}" font-size="2.6" font-weight="700" text-anchor="middle" fill="#fff">{i+1}</text>'
              f'<text x="7.2" y="{y+3.4}" font-size="2.8" font-weight="700" fill="#222">{t}</text>'
              f'<text x="30" y="{y+3.4}" font-size="2.6" fill="#444">{s}</text>')
    y0 = h1 + 2.2
    hw = w / 2 - 1.5
    b += (f'<rect x="0" y="{y0}" width="{hw}" height="17.5" rx="1.5" fill="#F4F4F4"/>'
          f'<rect x="{w-hw}" y="{y0}" width="{hw}" height="17.5" rx="1.5" fill="{c}" fill-opacity="0.14"/>'
          f'<text x="{hw/2}" y="{y0+4.6}" font-size="2.9" font-weight="700" text-anchor="middle" fill="#555">Wirkung nach aussen</text>'
          f'<text x="{hw/2}" y="{y0+9.6}" font-size="2.6" text-anchor="middle" fill="#333">Auskunft darüber, wer die</text>'
          f'<text x="{hw/2}" y="{y0+13.1}" font-size="2.6" text-anchor="middle" fill="#333">Organisation ist und was sie erreichen will</text>'
          f'<text x="{w-hw/2}" y="{y0+4.6}" font-size="2.9" font-weight="700" text-anchor="middle" fill="{c}">Wirkung nach innen</text>'
          f'<text x="{w-hw/2}" y="{y0+9.6}" font-size="2.6" text-anchor="middle" fill="#333">Orientierung für Mitarbeitende und Gremien:</text>'
          f'<text x="{w-hw/2}" y="{y0+13.1}" font-size="2.6" text-anchor="middle" fill="#333">Zusammenarbeit, Werte, Normen</text>')
    h = y0 + 17.5 + 4.2
    b += f'<text x="0" y="{h-0.8}" font-size="2.5" fill="#666">Fünf Punkte und Wirkung nach Careum HKB D, S. 55</text>'
    return _svg(w, h, b)


THEMEN = [("Einleitung", None), ("Trägerschaft", None), ("betriebliches Angebot", None),
          ("betriebliche Strukturen", ("Organisationsstruktur", "weiter: Schritt 4, Blatt 4")),
          ("Bewohnerinnen/Bewohner", None), ("Organisation", None),
          ("Mitarbeitende", ("Funktionen und Stellenbeschreibungen", "weiter: Schritt 5, Blatt 5")),
          ("Führungsgrundsätze", None), ("Wirtschaftlichkeit", None), ("Umwelt/Ökologie", None),
          ("Arbeitssicherheit/", None), ("Partner", None), ("Qualitätsmanagement", None)]


def dia_themen(w, c, dk):
    """Dreizehn Themen der Tab. 9 in vier Spalten, zwei Zeilen hervorgehoben."""
    cols, gap, ch = 4, 1.2, 10.6
    cw = (w - gap * (cols - 1)) / cols
    b = ""
    for i, (t, hi) in enumerate(THEMEN):
        r, k = divmod(i, cols)
        x, y = k * (cw + gap), r * (ch + gap)
        if t == "Arbeitssicherheit/":
            tl = ('<text x="{x}" y="{y}" font-size="2.6" font-weight="700" fill="#222">{n} Arbeitssicherheit/</text>'
                  '<text x="{x}" y="{y2}" font-size="2.6" font-weight="700" fill="#222">Gesundheitsschutz</text>')
            b += (f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="1.2" fill="#F4F4F4"/>'
                  + tl.format(x=x + 1.6, y=y + 4.2, y2=y + 7.6, n=i + 1))
            continue
        if hi:
            b += (f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="1.2" fill="{c}" fill-opacity="0.2" '
                  f'stroke="{c}" stroke-width="0.5"/>'
                  f'<text x="{x+1.6}" y="{y+3.4}" font-size="2.6" font-weight="700" fill="{dk}">{i+1} {t}</text>')
            sub = hi[0]
            if len(sub) > 24:
                a, bb = sub.split(" und ", 1)
                b += (f'<text x="{x+1.6}" y="{y+6.4}" font-size="2.45" fill="#222">{a} und</text>'
                      f'<text x="{x+1.6}" y="{y+9.2}" font-size="2.45" fill="#222">{bb}</text>')
            else:
                b += f'<text x="{x+1.6}" y="{y+6.4}" font-size="2.45" fill="#222">{sub}</text>'
                b += f'<text x="{x+1.6}" y="{y+9.4}" font-size="2.45" font-weight="700" fill="{dk}">{hi[1]}</text>'
            continue
        b += (f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="1.2" fill="#F4F4F4"/>'
              f'<text x="{x+1.6}" y="{y+4.2}" font-size="2.6" font-weight="700" fill="#222">{i+1} {t}</text>')
    h = 4 * (ch + gap) + 3.4
    b += (f'<text x="0" y="{h-0.6}" font-size="2.5" fill="#666">Tab. 9, Careum HKB D, S. 57, dort nach '
          f'Curaviva 2012 (Original nicht im Ordner). Keine vollständige Liste.</text>')
    return _svg(w, h, b)


def dia_org(w, c):
    """Spitze, Zwischenstufe, Basis (Schema nach der Beschreibung)."""
    h = 41
    lx = 30
    aw = w - lx
    b = ""
    lev = [("Spitze", 1, 0), ("Zwischenstufen", 3, 12.5), ("Basis", 6, 25)]
    boxes = []
    for name, n, y in lev:
        bw = 28 if n == 1 else (24 if n == 3 else 12.5)
        row = []
        for k in range(n):
            cx = lx + aw * (k + 0.5) / n
            row.append(cx)
            b += (f'<rect x="{cx-bw/2}" y="{y}" width="{bw}" height="7.4" rx="1.2" fill="{c}" '
                  f'fill-opacity="{0.30 if n==1 else (0.18 if n==3 else 0.09)}" stroke="{c}" stroke-width="0.4"/>')
        boxes.append(row)
        b += (f'<text x="0" y="{y+4.8}" font-size="2.8" font-weight="700" fill="{c}">{name}</text>')
    # Linien Spitze -> Zwischenstufe -> Basis
    for k, cx in enumerate(boxes[1]):
        b += f'<path d="M {boxes[0][0]} 7.4 V 9.9 H {cx} V 12.5" stroke="{c}" stroke-width="0.5" fill="none"/>'
    for k, cx in enumerate(boxes[2]):
        p = boxes[1][k // 2]
        b += f'<path d="M {p} 19.9 V 22.4 H {cx} V 25" stroke="{c}" stroke-width="0.5" fill="none"/>'
    b += (f'<text x="0" y="{h-0.8}" font-size="2.5" fill="#666">Schema nach der Beschreibung, Careum HKB D, S. 58: '
          f'Aufträge laufen von oben nach unten. Kein Plan eines bestimmten Betriebs.</text>')
    return _svg(w, h, b)


def dia_klammer(w, c, dk):
    """Vier Fragen links, vier Instrumente rechts, Zusammenhang rechts aussen."""
    fr = [("Wofür steht der Betrieb?", "Leitbild", "Schritt 2 · Blatt 2"),
          ("Wie will er das erreichen?", "Betriebskonzept", "Schritt 3 · Blatt 3"),
          ("Wer ist wem unterstellt?", "Organigramm", "Schritt 4 · Blatt 4"),
          ("Was gehört zu meiner Stelle?", "Stellenbeschrieb", "Schritt 5 · Blatt 5")]
    rh, bh = 16, 11
    h = 4 * rh + 3.6
    fx, fw = 0, 84
    ix, iw = 100, 76
    bx = 184
    b = ""
    for i, (q, ins, st) in enumerate(fr):
        y = i * rh
        b += (f'<rect x="{fx}" y="{y}" width="{fw}" height="{bh}" rx="1.4" fill="#fff" stroke="#1c1c1c" stroke-width="0.5"/>'
              f'<text x="{fx+2.4}" y="{y+4}" font-size="2.7" fill="#666">Frage {i+1}</text>'
              f'<text x="{fx+2.4}" y="{y+8.9}" font-size="3.3" font-weight="700" fill="#222">{q}</text>'
              f'<path d="M {fx+fw+0.6} {y+bh/2} L {ix-1} {y+bh/2}" stroke="#1c1c1c" stroke-width="0.6" marker-end="url(#ahs)"/>'
              f'<rect x="{ix}" y="{y}" width="{iw}" height="{bh}" rx="1.4" fill="{c}" fill-opacity="0.16" stroke="{c}" stroke-width="0.5"/>'
              f'<text x="{ix+2.4}" y="{y+4.2}" font-size="2.7" fill="{dk}">{st}</text>'
              f'<text x="{ix+2.4}" y="{y+8.9}" font-size="3.6" font-weight="700" fill="{dk}">{ins}</text>')
    # Pfeil Leitbild -> Betriebskonzept
    b += (f'<path d="M {ix+iw-9} {bh+0.3} V {rh-0.3}" stroke="{dk}" stroke-width="0.6" marker-end="url(#ahs)"/>'
          f'<text x="{bx}" y="{bh+2.9}" font-size="2.9" font-weight="700" fill="{dk}">Das Betriebskonzept orientiert sich am Leitbild.</text>')
    # Klammer um Organigramm und Stellenbeschrieb
    y1, y2 = 2 * rh + 0.5, 3 * rh + bh - 0.5
    b += (f'<path d="M {bx-3} {y1} h 2.4 v {y2-y1} h -2.4" stroke="{dk}" stroke-width="0.7" fill="none"/>'
          f'<text x="{bx}" y="{(y1+y2)/2-1.2}" font-size="2.9" font-weight="700" fill="{dk}">Beide haben ihren Platz</text>'
          f'<text x="{bx}" y="{(y1+y2)/2+2.6}" font-size="2.9" font-weight="700" fill="{dk}">in der Themenliste des</text>'
          f'<text x="{bx}" y="{(y1+y2)/2+6.4}" font-size="2.9" font-weight="700" fill="{dk}">Betriebskonzepts (Tab. 9, S. 57).</text>')
    b += (f'<text x="0" y="{h-0.6}" font-size="2.5" fill="#666">Instrumente und ihre Aufgaben nach Careum HKB D, S. 55 bis 57. '
          f'Die Zuordnung der Fragen zu den Instrumenten ist ein Vorschlag der Lehrperson.</text>')
    return _svg(w, h, b)
