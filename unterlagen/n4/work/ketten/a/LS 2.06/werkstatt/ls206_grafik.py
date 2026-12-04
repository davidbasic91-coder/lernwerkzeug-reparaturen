# -*- coding: utf-8 -*-
"""Diagramme nur fuer LS 2.06 (eigene Ergaenzung, im Stil von kette_grafik.py)."""
from kette_grafik import _svg


def _t(x, y, s, size=2.6, bold=False, fill="#333", anchor="start"):
    wt = ' font-weight="700"' if bold else ""
    return (f'<text x="{x}" y="{y}" font-size="{size}"{wt} fill="{fill}" '
            f'text-anchor="{anchor}">{s}</text>')


def dia_kind_erw(w, c):
    """Zwei Haelften: kindliche Sexualitaet gegen Erwachsenensexualitaet."""
    h = 33
    hw = w / 2 - 1.5
    b = (f'<rect x="0" y="0" width="{hw}" height="28" rx="1.5" fill="#F4F4F4"/>'
         f'<rect x="{w/2+1.5}" y="0" width="{hw}" height="28" rx="1.5" fill="{c}" fill-opacity="0.12"/>')
    b += _t(w/4, 5.2, "Kinder", 3, True, "#555", "middle")
    b += _t(w*0.75+0.7, 5.2, "Erwachsene", 3, True, c, "middle")
    b += _t(w/4, 12.4, "unbefangene Neugier,", 2.6, False, "#444", "middle")
    b += _t(w/4, 16.0, "Experimentierfreude,", 2.6, False, "#444", "middle")
    b += _t(w/4, 19.6, "Sich-Wohlfühlen im Körper", 2.6, False, "#444", "middle")
    b += _t(w/4, 25.0, "nicht ziel- und beziehungsorientiert", 2.45, False, "#666", "middle")
    b += _t(w*0.75+0.7, 12.4, "Sexualität ist auf ein Ziel", 2.6, False, "#444", "middle")
    b += _t(w*0.75+0.7, 16.0, "und auf eine Beziehung", 2.6, False, "#444", "middle")
    b += _t(w*0.75+0.7, 19.6, "ausgerichtet", 2.6, False, "#444", "middle")
    b += _t(0, 32, "Kein Kleinformat der Erwachsenensexualität", 2.6, True, c)
    return _svg(w, h, b)


def dia_phasen(w, c):
    """Treppe aufwaerts: fuenf Phasen nach Freud mit Krise nach Erikson."""
    rows = [("1. Lebensjahr", "orale Phase", "Urvertrauen versus Urmisstrauen"),
            ("2. Lebensjahr", "anale Phase", "Autonomie versus Scham und Zweifel"),
            ("3. bis 5. Lebensjahr", "phallische Phase («kleine Pubertät»)", "Initiative versus Schuldgefühle"),
            ("6. bis 12. Lebensjahr", "Latenzphase", "Werksinn versus Minderwertigkeitsgefühl"),
            ("Jugendalter", "genitale Phase", "Identität versus Identitätsdiffusion")]
    rh, ind = 7.6, 3.6
    h = 5 * rh + 9
    b = ""
    for i, (alt, ph, kr) in enumerate(rows):
        x = i * ind
        y = (4 - i) * rh + 0.2
        b += (f'<rect x="{x}" y="{y}" width="{w-x}" height="{rh-0.9}" rx="0.8" fill="{c}" '
              f'fill-opacity="{0.07+i*0.05}" stroke="{c}" stroke-width="0.3"/>')
        b += _t(x+1.6, y+3.2, f'{alt} · {ph}', 2.7, True, c)
        b += _t(x+1.6, y+5.9, f'Krise nach Erikson: {kr}', 2.55, False, "#333")
    b += _t(0, h-4.2, "«Phase» gehört zu Freud, «Krise» zu Erikson.", 2.6, True, c)
    b += _t(0, h-0.8, "Erwachsenenalter: Freuds Modell endet, nur die Krisen nach Erikson laufen weiter.", 2.5, False, "#444")
    return _svg(w, h, b)


def dia_pubertaet(w, c):
    """Zwei Haelften Maedchen/Jungen, Altersangaben je Quelle nebeneinander."""
    lw = w * 0.27
    cw = (w - lw - 2) / 2
    xm, xj = lw + 1, lw + 1 + cw
    rh = 9.6
    h = 5.4 + 2 * rh + 6.4 + 7
    b = ""
    b += (f'<rect x="{xm}" y="0" width="{cw-0.8}" height="4.8" rx="0.8" fill="{c}" fill-opacity="0.30"/>'
          f'<rect x="{xj}" y="0" width="{cw-0.8}" height="4.8" rx="0.8" fill="{c}" fill-opacity="0.18"/>')
    b += _t(xm + (cw-0.8)/2, 3.4, "Mädchen", 2.9, True, c, "middle")
    b += _t(xj + (cw-0.8)/2, 3.4, "Jungen", 2.9, True, c, "middle")
    data = [(("Pädagogik/Psychologie", "S. 250, deutsch"),
             ("Beginn ca. 10 Jahre,", "erste Menstruation knapp 13,", "Reife ca. 14½"),
             ("Beginn ca. 11½ Jahre,", "über ein Jahr später")),
            (("HEP 2", "S. 41, deutsch"),
             ("Beginn 10 bis 11 Jahre,", "erste Menstruation 11 bis 13"),
             ("Beginn 12 bis 13 Jahre,", "erste Ejakulation 9 bis 15"))]
    rh = 11.4
    h = 5.4 + 2 * rh + 6.6 + 8.6
    for i, (lab, m, j) in enumerate(data):
        y = 5.4 + i * rh
        b += f'<rect x="0" y="{y}" width="{w}" height="{rh-0.8}" rx="0.8" fill="#F6F6F6"/>'
        b += _t(1.2, y+3.6, lab[0], 2.5, True, "#333")
        b += _t(1.2, y+6.8, lab[1], 2.5, False, "#666")
        for k, s in enumerate(m):
            b += _t(xm+1, y+3.4+k*3.0, s, 2.5, False, "#222")
        for k, s in enumerate(j):
            b += _t(xj+1, y+3.4+k*3.0, s, 2.5, False, "#222")
    y = 5.4 + 2 * rh
    b += f'<rect x="0" y="{y}" width="{w}" height="7.8" rx="0.8" fill="#F6F6F6"/>'
    b += _t(1.2, y+3.4, "Careum Tab. 35", 2.5, True, "#333")
    b += _t(xm+1, y+3.4, "Beginn «ca. ab dem 12. Lebensjahr»", 2.5, False, "#222")
    b += _t(xm+1, y+6.4, "gilt für beide Spalten, die Quelle unterscheidet nicht nach Geschlecht", 2.5, False, "#222")
    b += _t(0, h-0.6, "Quellen weichen ab. Alle Angaben sind Durchschnittswerte.", 2.6, True, "#A8402F")
    return _svg(w, h, b)


def dia_bausteine(w, c):
    """Ebenenstapel: vier Bausteine der sexuellen Identitaet."""
    rows = [("Biologisches Geschlecht", "(Sex)", "männliche oder weibliche Körpermerkmale,", "durch die Chromosomen vorgegeben"),
            ("Psychisches Geschlecht", "", "wie man sich fühlt:", "weiblich, männlich oder beides zugleich"),
            ("Soziales Geschlecht", "(Gender)", "gesellschaftliche Erwartungen, was als", "typisch männlich oder weiblich gilt"),
            ("Sexuelle Orientierung", "", "auf wen sich das Begehren richtet", "wird in Schritt 5 aufgefächert")]
    rh = 8.6
    h = 4 * rh + 5.4
    b = ""
    for i, (n, sub, d1, d2) in enumerate(rows):
        y = i * rh
        st = f' stroke="{c}" stroke-width="0.6"' if i == 3 else ""
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.9}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.08+i*0.06}"{st}/>')
        b += _t(2.4, y+3.6, f'{i+1}  {n}', 2.8, True, c)
        if sub:
            b += _t(2.4+4.2, y+6.6, sub, 2.5, False, "#555")
        b += _t(w*0.44, y+3.6, d1, 2.55, False, "#333")
        b += _t(w*0.44, y+6.6, d2, 2.55, False, "#333")
    b += _t(0, h-0.9, "Die Bausteine müssen nicht in einer Person übereinstimmen.", 2.7, True, c)
    return _svg(w, h, b)


def dia_formen(w, c):
    """Nummerierte Zeilen: fuenf Formen sexueller Orientierung."""
    rows = [("Heterosexualität", ["am anderen biologischen", "Geschlecht ausgerichtet"]),
            ("Homosexualität", ["auf eine Person desselben", "Geschlechts gerichtet"]),
            ("Bisexualität", ["zu Männern und zu Frauen", "hingezogen"]),
            ("Poly- und Multisexualität", ["Geschlecht des Gegenübers nicht bedeutsam,", "nicht zu allen Identitäten hingezogen"]),
            ("Pansexualität", ["Begehren richtet sich auf Menschen", "aller Geschlechtsidentitäten"])]
    rh = 7.4
    h = 5 * rh + 0.5
    b = ""
    for i, (n, ds) in enumerate(rows):
        y = i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.9}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.07+i*0.04}"/>'
              f'<circle cx="3.6" cy="{y+3.0}" r="2.4" fill="{c}"/>'
              f'<text x="3.6" y="{y+3.9}" font-size="2.8" font-weight="700" text-anchor="middle" fill="#fff">{i+1}</text>')
        b += _t(8, y+3.9, n, 2.8, True, "#222")
        for k, s in enumerate(ds):
            b += _t(w*0.42, y+2.9+k*2.9, s, 2.5, False, "#444")
    return _svg(w, h, b)


def dia_kreise(w, c):
    """Drei ineinanderliegende Kreise nach Sporken."""
    h = 52
    cx, ph = 21, 0.0
    b = ""
    b += f'<circle cx="{cx}" cy="22" r="20" fill="{c}" fill-opacity="0.10" stroke="{c}" stroke-width="0.6"/>'
    b += f'<circle cx="{cx}" cy="28" r="14" fill="{c}" fill-opacity="0.20" stroke="{c}" stroke-width="0.6"/>'
    b += f'<circle cx="{cx}" cy="34" r="8" fill="{c}" fill-opacity="0.38" stroke="{c}" stroke-width="0.6"/>'
    for (x1, y1, x2, y2) in [(38, 17, 47, 9), (32, 22, 47, 26), (cx, 34, 47, 42)]:
        b += (f'<circle cx="{x1}" cy="{y1}" r="0.8" fill="#222"/>'
              f'<path d="M {x1} {y1} L {x2} {y2}" stroke="#222" stroke-width="0.35"/>')
    x = 48.5
    b += _t(x, 4.6, "Umfassende Ebene (äusserer Bereich)", 2.8, True, c)
    b += _t(x, 8.0, "die Tatsache der Geschlechtlichkeit: sich als", 2.5)
    b += _t(x, 11.0, "Mann oder Frau fühlen, geschlechtsbezogenes", 2.5)
    b += _t(x, 14.0, "Alltagsverhalten", 2.5)
    b += _t(x, 21.6, "Mittlerer Bereich", 2.8, True, c)
    b += _t(x, 25.0, "Beziehungen emotional ausgestalten: alle Formen", 2.5)
    b += _t(x, 28.0, "von Nähe, Zärtlichkeit, körperliche Lust erleben", 2.5)
    b += _t(x, 37.6, "Kernbereich (innerer Bereich)", 2.8, True, c)
    b += _t(x, 41.0, "zwischenmenschliche Intimität, genitale Lust,", 2.5)
    b += _t(x, 44.0, "Geschlechtsakt", 2.5)
    b += _t(0, h-0.8, "Sporken (1974), nachgezeichnet nach Careum S. 140, Abb. 12", 2.45, False, "#666")
    return _svg(w, h, b)


def dia_zielgruppen(w, c):
    """Themen je Zielgruppe (Tab. 36 bis 38)."""
    rows = [("Kinder und", "Jugendliche", "Tab. 36", ["Vielfalt · sexuelle Identitäten und Lust ·", "Körperlichkeit · Beziehungen · Prävention"]),
            ("Menschen mit", "Beeinträchtigung", "Tab. 37", ["Sexualaufklärung · Beziehung und Partnerschaft ·", "Kinderwunsch · Verhütung · sexualisierte Gewalt ·", "Sexualassistenz"]),
            ("Menschen", "im Alter", "Tab. 38", ["Sexualassistenz · Selbstbefriedigung ·", "sexuelle Belästigung"])]
    hs = [11.2, 13.6, 11.2]
    h = sum(hs) + 1
    b = ""
    y = 0
    for i, ((l1, l2, tab, ds), rh) in enumerate(zip(rows, hs)):
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.9}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.07+i*0.05}"/>'
              f'<rect x="0" y="{y}" width="1.4" height="{rh-0.9}" fill="{c}"/>')
        b += _t(3.2, y+3.6, l1, 2.7, True, c)
        b += _t(3.2, y+6.5, l2, 2.7, True, c)
        b += _t(3.2, y+9.4, tab, 2.45, False, "#666")
        for k, s in enumerate(ds):
            b += _t(w*0.33, y+3.6+k*3.1, s, 2.5)
        y += rh
    return _svg(w, h, b)


def dia_antworten(w, c):
    """Erste und zweite Antwort, darunter neu und geblieben."""
    h = 34
    hw = w / 2 - 1.5
    b = ""
    for k, (x, t, op) in enumerate([(0, "Erste Antwort", 0.08), (w/2+1.5, "Zweite Antwort, jetzt", 0.16)]):
        b += f'<rect x="{x}" y="0" width="{hw}" height="19" rx="1.5" fill="{c}" fill-opacity="{op}"/>'
        b += _t(x+hw/2, 4.6, t, 2.9, True, c, "middle")
        for yy in (9.6, 13.6, 17.4):
            b += f'<path d="M {x+2} {yy} H {x+hw-2}" stroke="#aaa" stroke-width="0.3" stroke-dasharray="1 1"/>'
    b += f'<rect x="0" y="21" width="{hw}" height="12" rx="1.5" fill="none" stroke="{c}" stroke-width="0.4" stroke-dasharray="1.2 1"/>'
    b += f'<rect x="{w/2+1.5}" y="21" width="{hw}" height="12" rx="1.5" fill="none" stroke="{c}" stroke-width="0.4" stroke-dasharray="1.2 1"/>'
    b += _t(hw/2, 25.4, "Was ist neu?", 2.8, True, c, "middle")
    b += _t(w/2+1.5+hw/2, 25.4, "Was ist geblieben?", 2.8, True, c, "middle")
    return _svg(w, h, b)
