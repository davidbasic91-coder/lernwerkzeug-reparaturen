# -*- coding: utf-8 -*-
"""Neue Icons und Minidiagramme fuer LS 2.10 (Inhaltsdatei-Erweiterung, Skriptkopie)."""
import kette_grafik as I

I._P["handy"] = ("M8 2.6h8a1.6 1.6 0 0 1 1.6 1.6v15.6a1.6 1.6 0 0 1-1.6 1.6H8a1.6 1.6 0 0 1-1.6-1.6"
                 "V4.2A1.6 1.6 0 0 1 8 2.6M10.4 18.6h3.2")
_svg = I._svg


def dia_medienarten(w, c):
    h = 33
    cw = (w - 1.6) / 2
    cells = [("Interaktive / multimediale", "PC, Handy, Internet", "dazu: soziale Netzwerke"),
             ("Audiovisuelle", "Kino, TV, Video, DVD", ""),
             ("Auditive", "Radio, CD", ""),
             ("Printmedien", "Zeitung, Plakat, Bücher", "")]
    b = ""
    for i, (t, e, x) in enumerate(cells):
        cx = (i % 2) * (cw + 1.6)
        cy = (i // 2) * 16.8
        fo = 0.22 if i == 0 else 0.10
        b += (f'<rect x="{cx}" y="{cy}" width="{cw}" height="16" rx="1.4" fill="{c}" fill-opacity="{fo}" '
              f'stroke="{c}" stroke-width="0.3"/>'
              f'<text x="{cx+2}" y="{cy+5.2}" font-size="3" font-weight="700" fill="{c}">{t}</text>'
              f'<text x="{cx+2}" y="{cy+9.6}" font-size="2.8" fill="#333">{e}</text>')
        if x:
            b += f'<text x="{cx+2}" y="{cy+13.4}" font-size="2.6" font-weight="700" fill="#333">{x}</text>'
    return _svg(w, h, b)


def dia_nutzer(w, c):
    h = 38
    sw = (w - 4) / 3
    segs = [("Silver Surfers", "bis ca. 1963", "über 55, nutzen aktiv"),
            ("Digital Immigrants", "1964 bis 1988", "lernten es als Erwachsene"),
            ("Digital Natives", "1989 bis 2004", "von früh an vertraut")]
    b = ""
    for i, (t, j, s) in enumerate(segs):
        x = i * (sw + 2)
        b += (f'<rect x="{x}" y="0" width="{sw}" height="17" rx="1.4" fill="{c}" fill-opacity="{0.10+0.08*i}" '
              f'stroke="{c}" stroke-width="0.3"/>'
              f'<text x="{x+sw/2}" y="5.2" font-size="3" font-weight="700" text-anchor="middle" fill="{c}">{t}</text>'
              f'<text x="{x+sw/2}" y="9.6" font-size="2.8" font-weight="700" text-anchor="middle" fill="#333">{j}</text>'
              f'<text x="{x+sw/2}" y="13.6" font-size="2.6" text-anchor="middle" fill="#333">{s}</text>')
    b += (f'<path d="M 1 20.2 H {w-1}" stroke="#888" stroke-width="0.5" marker-end="url(#ahs)"/>'
          f'<text x="1" y="23.6" font-size="2.5" fill="#555">älter</text>'
          f'<text x="{w-1}" y="23.6" font-size="2.5" text-anchor="end" fill="#555">jünger</text>')
    b += (f'<rect x="0" y="26" width="{w}" height="11.4" rx="1.4" fill="#fff" stroke="{c}" '
          f'stroke-width="0.4" stroke-dasharray="1.4 1"/>'
          f'<text x="2" y="30.6" font-size="3" font-weight="700" fill="{c}">Digital Outsiders, ohne Jahrgang</text>'
          f'<text x="2" y="34.6" font-size="2.6" fill="#333">nutzen digitale Medien nicht; überwiegend ältere Menschen '
          f'oder Menschen mit kognitiver Beeinträchtigung</text>')
    return _svg(w, h, b)


def dia_altersstufen(w, c):
    rows = [("14 bis 18", "Smartphone wichtigstes Medium", False),
            ("10 bis 14", "lädt eigene Inhalte hoch", False),
            ("6 bis 10", "ergänzen: Careum führt keine Stufe", True),
            ("3 bis 6", "braucht Schutz vor belastenden Inhalten", False),
            ("bis 3", "beobachtet, imitiert Eltern und Geschwister", False)]
    rh = 6.4
    ind = 3.2
    h = rh * 5 + 4.4
    b = ""
    for i, (a, t, gap) in enumerate(rows):
        x = (4 - i) * ind
        y = i * rh
        if gap:
            b += (f'<rect x="{x}" y="{y}" width="{w-x}" height="{rh-0.9}" rx="0.8" fill="#fff" '
                  f'stroke="{c}" stroke-width="0.4" stroke-dasharray="1.2 0.9"/>'
                  f'<text x="{x+1.6}" y="{y+4}" font-size="2.7" font-weight="700" fill="{c}">{a}</text>'
                  f'<text x="{x+13.2}" y="{y+4}" font-size="2.6" font-weight="700" fill="#333">{t}</text>')
        else:
            b += (f'<rect x="{x}" y="{y}" width="{w-x}" height="{rh-0.9}" rx="0.8" fill="{c}" '
                  f'fill-opacity="0.13" stroke="{c}" stroke-width="0.3"/>'
                  f'<text x="{x+1.6}" y="{y+4}" font-size="2.7" font-weight="700" fill="{c}">{a}</text>'
                  f'<text x="{x+13.2}" y="{y+4}" font-size="2.6" fill="#333">{t}</text>')
    b += (f'<text x="0.5" y="{rh*5+3}" font-size="2.5" fill="#555">Alter in Jahren, '
          f'Treppe von unten (jung) nach oben (älter)</text>')
    return _svg(w, h, b)


def dia_anschluss(w, c):
    h = 21
    hw = (w - 2) / 2
    b = (f'<rect x="0" y="0" width="{hw}" height="{h}" rx="1.4" fill="#4C8B3F" fill-opacity="0.12"/>'
         f'<rect x="{hw+2}" y="0" width="{hw}" height="{h}" rx="1.4" fill="#A8402F" fill-opacity="0.10"/>'
         f'<text x="{hw/2}" y="5" font-size="3.1" font-weight="700" text-anchor="middle" fill="#2F5B26">Anschluss</text>'
         f'<text x="{hw/2}" y="10" font-size="2.6" text-anchor="middle" fill="#333">Kommunikation</text>'
         f'<text x="{hw/2}" y="13.6" font-size="2.6" text-anchor="middle" fill="#333">unabhängig von Ort</text>'
         f'<text x="{hw/2}" y="17.2" font-size="2.6" text-anchor="middle" fill="#333">und Mobilität</text>'
         f'<text x="{hw*1.5+2}" y="5" font-size="3.1" font-weight="700" text-anchor="middle" fill="#78281B">Barriere</text>'
         f'<text x="{hw*1.5+2}" y="10" font-size="2.6" text-anchor="middle" fill="#333">Zugang bei kognitiver</text>'
         f'<text x="{hw*1.5+2}" y="13.6" font-size="2.6" text-anchor="middle" fill="#333">Beeinträchtigung</text>'
         f'<text x="{hw*1.5+2}" y="17.2" font-size="2.6" text-anchor="middle" fill="#333">oft erschwert</text>')
    return _svg(w, h, b)


def dia_zeilen(w, c, items, rh=5.6, head=None, fs=2.8, src=None):
    """Nummerierte Zeilen. items = [(nr, text)], head = Titelzeile."""
    y0 = 0
    b = ""
    if head:
        b += f'<text x="0.5" y="3.4" font-size="2.9" font-weight="700" fill="{c}">{head}</text>'
        y0 = 5
    for i, (n, t) in enumerate(items):
        y = y0 + i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.8}" rx="0.8" fill="{c}" fill-opacity="0.12" '
              f'stroke="{c}" stroke-width="0.3"/>'
              f'<text x="1.8" y="{y+rh-2.0}" font-size="{fs}" font-weight="700" fill="{c}">{n}</text>'
              f'<text x="6" y="{y+rh-2.0}" font-size="{fs}" fill="#333">{t}</text>')
    h = y0 + len(items) * rh
    if src:
        b += f'<text x="{w-0.5}" y="{h+2.4}" font-size="2.3" text-anchor="end" fill="#555">{src}</text>'
        h += 3
    return _svg(w, h, b)


def dia_medienkompetenz(w, c):
    return dia_zeilen(w, c, [("1", "Medienkritik: kritischer Umgang"), ("2", "Medienkunde: Technik und Bedienung"),
                             ("3", "Mediennutzung: interaktive Nutzung"),
                             ("4", "Mediengestaltung: Medienproduktion")],
                      rh=5.2, head="Medienkompetenz hat vier Bereiche", src="HEP Band 2 S. 361, DE", fs=2.7)


def dia_chance_risiko(w, c):
    h = 27
    cw = (w - 4) / 3
    cols = [("Chance", "was die Szene der", "Beziehung bringt", "#4C8B3F"),
            ("beides", "was auf beide gehört,", "legen Sie dazwischen", "#767676"),
            ("Risiko", "was die Szene die", "Beziehung kostet", "#A8402F")]
    b = ""
    for i, (t, l1, l2, col) in enumerate(cols):
        x = i * (cw + 2)
        b += (f'<rect x="{x}" y="0" width="{cw}" height="{h}" rx="1.4" fill="{col}" fill-opacity="0.12" '
              f'stroke="{col}" stroke-width="0.3"/>'
              f'<text x="{x+cw/2}" y="7.4" font-size="3.8" font-weight="700" text-anchor="middle" fill="{col}">{t}</text>'
              f'<text x="{x+cw/2}" y="14" font-size="2.9" text-anchor="middle" fill="#333">{l1}</text>'
              f'<text x="{x+cw/2}" y="18.4" font-size="2.9" text-anchor="middle" fill="#333">{l2}</text>')
    return _svg(w, h, b)


def dia_mobbing(w, c):
    h = 44
    lw = w * 0.34
    rw = w - lw - 2
    b = (f'<rect x="0" y="0" width="{lw}" height="37" rx="1.4" fill="#F0F0F0"/>'
         f'<rect x="{lw+2}" y="0" width="{rw}" height="37" rx="1.4" fill="{c}" fill-opacity="0.12"/>'
         f'<text x="{lw/2}" y="5" font-size="3.1" font-weight="700" text-anchor="middle" fill="#555">Mobbing</text>'
         f'<text x="{lw/2}" y="10" font-size="2.6" text-anchor="middle" fill="#333">tritt in einer Gruppe auf,</text>'
         f'<text x="{lw/2}" y="13.6" font-size="2.6" text-anchor="middle" fill="#333">meist ist ein einzelnes</text>'
         f'<text x="{lw/2}" y="17.2" font-size="2.6" text-anchor="middle" fill="#333">Mitglied betroffen</text>'
         f'<text x="{lw/2}" y="20.6" font-size="2.2" text-anchor="middle" fill="#555">HEP Band 1 S. 632, DE</text>'
         f'<text x="{lw/2}" y="26" font-size="2.6" text-anchor="middle" fill="#333">Täter und Betroffene</text>'
         f'<text x="{lw/2}" y="29.6" font-size="2.6" text-anchor="middle" fill="#333">stehen sich gegenüber</text>'
         f'<text x="{lw/2}" y="33" font-size="2.1" text-anchor="middle" fill="#555">Umkehrschluss aus Jugend und</text>'
         f'<text x="{lw/2}" y="35.7" font-size="2.1" text-anchor="middle" fill="#555">Medien S. 30-31, CH</text>'
         f'<text x="{lw+2+rw/2}" y="5" font-size="3.1" font-weight="700" text-anchor="middle" fill="{c}">Cybermobbing: vier Unterschiede</text>')
    li = ["Täter und Betroffene stehen sich nicht gegenüber",
          "Beleidigungen bleiben online sichtbar",
          "sie verbreiten sich rasch und sind schwer zu entfernen",
          "Anonymität senkt die Hemmschwelle"]
    for i, t in enumerate(li):
        y = 9 + i * 6.6
        b += (f'<text x="{lw+4}" y="{y+3.2}" font-size="2.8" font-weight="700" fill="{c}">{i+1}</text>'
              f'<text x="{lw+8.4}" y="{y+3.2}" font-size="2.7" fill="#333">{t}</text>')
    b += (f'<rect x="0" y="38.4" width="{w}" height="5.6" rx="1.2" fill="#fff" stroke="{c}" stroke-width="0.4"/>'
          f'<text x="{w/2}" y="42.2" font-size="2.7" font-weight="700" text-anchor="middle" fill="#333">'
          f'Beginn: wo sich eine Person bedrängt, belästigt oder beleidigt fühlt</text>')
    return _svg(w, h, b)


def dia_schutz(w, c):
    a = [("1", "vertrauensvolle Beziehung, offene Kommunikation"),
         ("2", "gemeinsam vereinbarte Regeln"),
         ("3", "Bereitschaft, sich technisch weiterzubilden"),
         ("4", "Klima der Offenheit und Sicherheit")]
    u = [("A", "Privatsphäre"), ("B", "nicht altersgerechte Inhalte"),
         ("C", "digitaler Stress: immer erreichbar sein")]
    rh = 5.2
    b = f'<text x="0.5" y="3.4" font-size="2.9" font-weight="700" fill="{c}">Vier Schutzfaktoren</text>'
    for i, (n, t) in enumerate(a):
        y = 5 + i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.8}" rx="0.8" fill="{c}" fill-opacity="0.12" '
              f'stroke="{c}" stroke-width="0.3"/>'
              f'<text x="1.8" y="{y+3.2}" font-size="2.8" font-weight="700" fill="{c}">{n}</text>'
              f'<text x="6" y="{y+3.2}" font-size="2.8" fill="#333">{t}</text>')
    y1 = 5 + 4 * rh + 2.4
    d = "#C0761E"
    b += f'<text x="0.5" y="{y1+1}" font-size="2.9" font-weight="700" fill="{d}">Besondere Unterstützung brauchen die Personen bei</text>'
    for i, (n, t) in enumerate(u):
        y = y1 + 3 + i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.8}" rx="0.8" fill="{d}" fill-opacity="0.12" '
              f'stroke="{d}" stroke-width="0.3"/>'
              f'<text x="1.8" y="{y+3.2}" font-size="2.8" font-weight="700" fill="{d}">{n}</text>'
              f'<text x="6" y="{y+3.2}" font-size="2.8" fill="#333">{t}</text>')
    h = y1 + 3 + 3 * rh
    return _svg(w, h, b)


def dia_ernstfall(w, c):
    return dia_zeilen(w, c, [("1", "Nicht online antworten"),
                             ("2", "Bei einer Vertrauensperson Unterstützung holen"),
                             ("3", "Belästigende Personen sperren und melden"),
                             ("4", "Beweise sichern, zum Beispiel Screenshots")],
                      rh=5.4, head="Im Ernstfall, in dieser Reihenfolge", fs=2.8)


def dia_abzweig(w, c):
    h = 27
    bw = (w - 6) / 3
    items = [("Schritt 3", "Selbstdarstellung,", "Rückmeldungen", True),
             ("Schritt 4", "Verletzung der", "Privatsphäre", True),
             ("Schritt 5", "Cybermobbing", "(belegt)", False)]
    b = ""
    for i, (t, l1, l2, dash) in enumerate(items):
        x = i * (bw + 3)
        da = ' stroke-dasharray="1.2 0.9"' if dash else ""
        b += (f'<rect x="{x}" y="0" width="{bw}" height="11" rx="1.2" fill="{c}" fill-opacity="{0.06 if dash else 0.2}" '
              f'stroke="{c}" stroke-width="0.4"{da}/>'
              f'<text x="{x+bw/2}" y="4" font-size="2.8" font-weight="700" text-anchor="middle" fill="{c}">{t}</text>'
              f'<text x="{x+bw/2}" y="7.2" font-size="2.5" text-anchor="middle" fill="#333">{l1}</text>'
              f'<text x="{x+bw/2}" y="10" font-size="2.5" text-anchor="middle" fill="#333">{l2}</text>')
        da2 = ' stroke-dasharray="1.2 0.9"' if dash else ""
        b += (f'<path d="M {x+bw/2} 11.2 V 15.4" stroke="{c}" stroke-width="0.6"{da2} marker-end="url(#ahs)"/>')
    b += (f'<rect x="0" y="16" width="{w}" height="6.6" rx="1.2" fill="{c}" fill-opacity="0.85"/>'
          f'<text x="{w/2}" y="20.5" font-size="3" font-weight="700" text-anchor="middle" fill="#fff">'
          f'Abzweig A1: Folgen und Ernstfall</text>'
          f'<text x="0.5" y="25.8" font-size="2.5" fill="#555">gestrichelt: möglich, im Material nicht ausdrücklich belegt</text>')
    return _svg(w, h, b)


def dia_zweispalten(w, c):
    h = 40
    hw = (w - 2) / 2
    b = (f'<rect x="0" y="0" width="{hw}" height="{h}" rx="1.4" fill="{c}" fill-opacity="0.12" stroke="{c}" stroke-width="0.3"/>'
         f'<rect x="{hw+2}" y="0" width="{hw}" height="{h}" rx="1.4" fill="#fff" stroke="{c}" stroke-width="0.4" '
         f'stroke-dasharray="1.4 1"/>'
         f'<text x="{hw/2}" y="5.4" font-size="3.1" font-weight="700" text-anchor="middle" fill="{c}">Aufgabe als Berufsperson</text>'
         f'<text x="{hw*1.5+2}" y="5.4" font-size="3.1" font-weight="700" text-anchor="middle" fill="{c}">private Nutzung</text>')
    L = ["Kind: die betreute Person in der", "kompetenten und altersgerechten",
         "Nutzung begleiten und unterstützen", "(Careum S. 129, Volltext)",
         "MmB: passive Mediennutzung", "unterstützen, Hilfsfunktionen", "einrichten (HEP Band 2 S. 361, DE)"]
    for i, t in enumerate(L):
        wt = "700" if t.startswith(("Kind", "MmB")) else "400"
        b += f'<text x="1.8" y="{10.8+i*3.8}" font-size="2.6" font-weight="{wt}" fill="#333">{t}</text>'
    R = ["ergänzen: Abgrenzung der privaten", "Nutzung von der Berufsrolle", "(Berufskodex, Vorgaben des Betriebs)"]
    for i, t in enumerate(R):
        b += f'<text x="{hw+3.8}" y="{10.8+i*3.8}" font-size="2.6" font-weight="700" fill="#555">{t}</text>'
    return _svg(w, h, b)
