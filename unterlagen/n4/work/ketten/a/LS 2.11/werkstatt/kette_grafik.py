# -*- coding: utf-8 -*-
"""Strichicons (24x24) und Minidiagramme.

Pfeilspitzen in Diagrammen IMMER ueber url(#ahs) setzen, nie ueber url(#ah):
der grosse Seitenmarker skaliert in einer Diagramm-viewBox auf mehrere
Millimeter und legt sich dann ueber die Beschriftung.
"""

# --------------------------------------------------------------- Kopf-Icons
_P = {
"frage":      "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.2 9.3a2.9 2.9 0 0 1 5.6 1c0 2-2.8 2.4-2.8 4.2M12 17.4h.01",
"auge":       "M1.6 12S5.2 5.2 12 5.2 22.4 12 22.4 12 18.8 18.8 12 18.8 1.6 12 1.6 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
"personen":   "M8 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 8 11M2.5 20c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2M17.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2M14.5 20c0-2.4 1.8-4.2 3.6-4.2S21.5 17.6 21.5 20",
"schichten":  "M12 3 2.6 7.6 12 12.2l9.4-4.6zM2.6 12.6 12 17.2l9.4-4.6M2.6 17.2 12 21.8l9.4-4.6",
"thermo":     "M14 13.8V5.2a2 2 0 1 0-4 0v8.6a4.2 4.2 0 1 0 4 0M12 9.4v6.4",
"ursachen":   "M12 3v6M12 9c-3.4 0-5.6 2-5.6 5M12 9c3.4 0 5.6 2 5.6 5M6.4 14v3M12 9v8M17.6 14v3M4.4 21h4M10 21h4M15.6 21h4",
"treppe":     "M3 4.4h5v4h5v4h5v4h3M3 4.4v15.2h18",
"waage":      "M12 4.4v15.2M6 19.6h12M4 8.4h16M4 8.4 1.8 14a3.2 3.2 0 0 0 4.4 0zM20 8.4 17.8 14a3.2 3.2 0 0 0 4.4 0zM12 4.4a1.6 1.6 0 1 0 0 .01",
"sprechen":   "M9.6 3.4h9.8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2.4l-3.4 3v-3H9.6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2M7.6 9.4H4.6a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h1.6v3l3.4-3h3",
"herz":       "M12 20.4S3.6 15.2 3.6 9.6A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8.4 2c0 5.6-8.4 10.8-8.4 10.8",
"vierschritt":"M4 5.6h3M4 11h3M4 16.4h3M11 5.6h9M11 11h9M11 16.4h9",
"ohr":        "M7.4 8.6a4.6 4.6 0 1 1 9.2 0c0 2.6-2.6 3.4-3.6 5-.8 1.2-.4 3.2-2.4 3.2M9.6 20.6h.01",
"hand":       "M4 12.6 8 9l3.2 2.4 3-2.6 5.8 5M4 12.6V17a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3.2M8 9V5.4a1.6 1.6 0 0 1 3.2 0V9",
"mediation":  "M12 3.6a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6M8.6 20.4c0-2 1.6-3.6 3.4-3.6s3.4 1.6 3.4 3.6M4.4 11.4a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4M19.6 11.4a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4M9.4 9.8 6 12.2M14.6 9.8 18 12.2",
"warnung":    "M12 3.6 1.8 20.4h20.4zM12 9.6v5M12 17.6h.01",
"lupe":       "M10.8 3.6a7.2 7.2 0 1 0 0 14.4 7.2 7.2 0 0 0 0-14.4M16 16l4.6 4.6M7.4 10.8h6.8",
"schild":     "M12 2.6 3.6 6v6c0 5 3.6 8.4 8.4 9.4 4.8-1 8.4-4.4 8.4-9.4V6zM8.6 12l2.4 2.4 4.4-4.4",
"weiche":     "M4 20V9a4 4 0 0 1 4-4h4M20 20V9a4 4 0 0 0-4-4h-4M12 5 9 2M12 5 9 8M4 20l-2-3M4 20l2-3M20 20l-2-3M20 20l2-3",
"kalender":   "M4.6 6h14.8a1.6 1.6 0 0 1 1.6 1.6v11.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 18.8V7.6A1.6 1.6 0 0 1 4.6 6M7.6 3.4V8M16.4 3.4V8M3 11.4h18M8 15h3",
"kreis":      "M12 3.2a8.8 8.8 0 1 0 .01 17.6A8.8 8.8 0 0 0 12 3.2M12 7.6v4.4l3 2.2",
}


def ico(name, mm=5.4, color="#fff", sw=1.9):
    d = _P.get(name)
    if d is None:
        raise KeyError(f"Icon '{name}' fehlt")
    return (f'<svg viewBox="0 0 24 24" style="width:{mm}mm;height:{mm}mm;flex:0 0 auto;" '
            f'fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" '
            f'stroke-linejoin="round"><path d="{d}"/></svg>')


# ----------------------------------------------------------- Minidiagramme
def _svg(w, h, body, extra=""):
    return (f'<svg viewBox="0 0 {w} {h}" style="width:100%;height:{h}mm;display:block;" '
            f'font-family="Carlito, Calibri, sans-serif" {extra}>{body}</svg>')


def dia_schwelle(w, c):
    """Meinungsverschiedenheit gegen Konflikt."""
    h = 30
    b = f'''
<rect x="0" y="0" width="{w/2-1.5}" height="{h}" rx="1.5" fill="#F4F4F4"/>
<rect x="{w/2+1.5}" y="0" width="{w/2-1.5}" height="{h}" rx="1.5" fill="{c}" fill-opacity="0.12"/>
<text x="{w/4}" y="5" font-size="2.9" font-weight="700" text-anchor="middle" fill="#555">Meinungsverschiedenheit</text>
<text x="{w*0.75+0.7}" y="5" font-size="2.9" font-weight="700" text-anchor="middle" fill="{c}">Konflikt</text>
<circle cx="{w/4-7}" cy="16" r="4.2" fill="none" stroke="#777" stroke-width="0.7"/>
<circle cx="{w/4+7}" cy="16" r="4.2" fill="none" stroke="#777" stroke-width="0.7"/>
<path d="M {w/4-2.4} 16 h 4.8" stroke="#777" stroke-width="0.7" stroke-dasharray="1 1"/>
<text x="{w/4}" y="27" font-size="2.6" text-anchor="middle" fill="#555">niemand ist eingeschränkt</text>
<circle cx="{w*0.75+0.7-7}" cy="16" r="4.2" fill="none" stroke="{c}" stroke-width="0.9"/>
<circle cx="{w*0.75+0.7+7}" cy="16" r="4.2" fill="none" stroke="{c}" stroke-width="0.9"/>
<path d="M {w*0.75+0.7-4.5} 16 h 3.2 M {w*0.75+0.7+1.3} 16 h 3.2" stroke="{c}" stroke-width="0.9"/>
<path d="M {w*0.75+0.7-1.3} 12.6 l 2.6 6.8 M {w*0.75+0.7+1.3} 12.6 l -2.6 6.8" stroke="{c}" stroke-width="1.1"/>
<text x="{w*0.75+0.7}" y="27" font-size="2.6" text-anchor="middle" fill="{c}">mindestens eine ist beeinträchtigt</text>'''
    return _svg(w, h, b)


def dia_eisberg(w, c):
    h, wl = 42, 14
    ix = w * 0.16
    tx = w * 0.36
    b = f'''
<rect x="0" y="{wl}" width="{w}" height="{h-wl}" fill="{c}" fill-opacity="0.10"/>
<path d="M0 {wl} h {w}" stroke="{c}" stroke-width="0.7"/>
<path d="M {ix} 2.5 l 7.5 {wl-2.5} h -15 z" fill="{c}" fill-opacity="0.40" stroke="{c}" stroke-width="0.5"/>
<path d="M {ix-7.5} {wl} l -3 6 l 2 8 l 6 6 h 8 l 5-7 l -1.5-13 z" fill="{c}" fill-opacity="0.18"
      stroke="{c}" stroke-width="0.5" stroke-dasharray="1.4 1"/>
<text x="{tx}" y="5.4" font-size="3.1" font-weight="700" fill="{c}">Offen sichtbar</text>
<text x="{tx}" y="9.6" font-size="2.7" fill="#333">Schreien, Schlagen, lautes Streiten</text>
<text x="{tx}" y="{wl+5}" font-size="3.1" font-weight="700" fill="{c}">Verdeckt, und darum gefährlich</text>
<text x="{tx}" y="{wl+9.4}" font-size="2.7" fill="#333">Ungeduld, Nichtzuhören, Ideen angreifen,</text>
<text x="{tx}" y="{wl+13.2}" font-size="2.7" fill="#333">Parteinahme, subtile persönliche Angriffe,</text>
<text x="{tx}" y="{wl+17}" font-size="2.7" fill="#333">abfälliges Reden über die Gruppe, verhüllte</text>
<text x="{tx}" y="{wl+20.8}" font-size="2.7" fill="#333">Angriffe auf die Leitung, Missverständnisse,</text>
<text x="{tx}" y="{wl+24.6}" font-size="2.7" fill="#333">Ironie und Sarkasmus</text>'''
    return _svg(w, h, b)


def dia_intrainter(w, c, c2):
    h = 30
    x1, x2 = w * 0.26, w * 0.74
    b = f'''
<text x="{x1}" y="4" font-size="2.9" font-weight="700" text-anchor="middle" fill="{c2}">intrapersonell</text>
<circle cx="{x1}" cy="15" r="5.4" fill="none" stroke="{c2}" stroke-width="0.9"/>
<path d="M {x1-2.4} 12.4 l 4.8 5.2 M {x1+2.4} 12.4 l -4.8 5.2" stroke="{c2}" stroke-width="1"/>
<text x="{x1}" y="26" font-size="2.6" text-anchor="middle" fill="#444">in einer Person</text>
<path d="M {w/2} 3 v 24" stroke="#ccc" stroke-width="0.5"/>
<text x="{x2}" y="4" font-size="2.9" font-weight="700" text-anchor="middle" fill="{c}">interpersonell</text>
<circle cx="{x2-6}" cy="15" r="4.4" fill="none" stroke="{c}" stroke-width="0.9"/>
<circle cx="{x2+6}" cy="15" r="4.4" fill="none" stroke="{c}" stroke-width="0.9"/>
<path d="M {x2-1.2} 15 h -2.4 M {x2+1.2} 15 h 2.4" stroke="{c}" stroke-width="1.1"/>
<path d="M {x2-1.6} 12.6 l 3.2 4.8 M {x2+1.6} 12.6 l -3.2 4.8" stroke="{c}" stroke-width="1.1"/>
<text x="{x2}" y="26" font-size="2.6" text-anchor="middle" fill="#444">zwischen Personen oder Gruppen</text>'''
    return _svg(w, h, b)


def dia_tiefe(w, c):
    h = 34
    st = ["Verteilung", "Ziel", "Beziehung", "Identität"]
    b = f'<text x="0" y="4" font-size="2.9" font-weight="700" fill="{c}">Ordnung nach Konflikttiefe</text>'
    bw = (w - 3) / 4
    for i, s in enumerate(st):
        x = i * (bw + 1)
        y = 8 + i * 5.4
        b += (f'<rect x="{x}" y="{y}" width="{bw}" height="{h-y-4}" rx="1" fill="{c}" '
              f'fill-opacity="{0.12+i*0.16}"/>'
              f'<text x="{x+bw/2}" y="{y+3.9}" font-size="2.7" text-anchor="middle" '
              f'fill="#222" font-weight="700">{s}</text>')
    b += f'<text x="0" y="{h-0.5}" font-size="2.6" fill="#444">je tiefer, desto aufwendiger die Lösung</text>'
    return _svg(w, h, b)


def dia_heisskalt(w, c):
    h = 34
    b = f'''
<rect x="0" y="0" width="{w/2-1.5}" height="{h}" rx="1.5" fill="#C0392B" fill-opacity="0.10"/>
<rect x="{w/2+1.5}" y="0" width="{w/2-1.5}" height="{h}" rx="1.5" fill="#2E6F9E" fill-opacity="0.10"/>
<path d="M {w/4} 6 c 2.6 2.6 2.6 4.4 1 6 -1.6 1.6-3.6 .6-3.6-1.4 0-2 2.6-2.6 2.6-4.6z" fill="#C0392B" fill-opacity="0.8"/>
<text x="{w/4}" y="19" font-size="3.1" font-weight="700" text-anchor="middle" fill="#A8402F">heiss</text>
<text x="{w/4}" y="23.4" font-size="2.6" text-anchor="middle" fill="#444">laut, sichtbar, überaktiv</text>
<text x="{w/4}" y="27.4" font-size="2.6" text-anchor="middle" fill="#444">Angriff und Verteidigung</text>
<text x="{w/4}" y="31.6" font-size="2.6" font-weight="700" text-anchor="middle" fill="#A8402F">sofort an Verhalten arbeiten</text>
<g stroke="#2E6F9E" stroke-width="0.9" stroke-linecap="round">
<path d="M {w*0.75+0.7} 5 v 8 M {w*0.75-2.8} 7 l 7 4 M {w*0.75+4.2} 7 l -7 4"/></g>
<text x="{w*0.75+0.7}" y="19" font-size="3.1" font-weight="700" text-anchor="middle" fill="#2E6F9E">kalt</text>
<text x="{w*0.75+0.7}" y="23.4" font-size="2.6" text-anchor="middle" fill="#444">leise, gelähmt, indirekt</text>
<text x="{w*0.75+0.7}" y="27.4" font-size="2.6" text-anchor="middle" fill="#444">nach aussen wirkt alles ruhig</text>
<text x="{w*0.75+0.7}" y="31.6" font-size="2.6" font-weight="700" text-anchor="middle" fill="#2E6F9E">zuerst stärken, dann reden</text>'''
    return _svg(w, h, b)


def dia_haltung(w, c):
    h = 34
    y = 18
    b = f'''
<path d="M 6 {y} h {w-12}" stroke="#bbb" stroke-width="1"/>
<circle cx="6" cy="{y}" r="3.2" fill="#fff" stroke="{c}" stroke-width="0.9"/>
<circle cx="{w/2}" cy="{y}" r="5" fill="{c}" fill-opacity="0.28" stroke="{c}" stroke-width="1.3"/>
<circle cx="{w-6}" cy="{y}" r="3.2" fill="#fff" stroke="{c}" stroke-width="0.9"/>
<text x="0.5" y="8" font-size="3.2" font-weight="700" fill="#444">konfliktscheu</text>
<text x="{w/2}" y="7" font-size="3.6" font-weight="700" text-anchor="middle" fill="{c}">konfliktfähig</text>
<text x="{w/2}" y="11.4" font-size="2.8" text-anchor="middle" fill="#444">das Ziel, es liegt in der Mitte</text>
<text x="{w-0.5}" y="8" font-size="3.2" font-weight="700" text-anchor="end" fill="#444">streitlustig</text>
<text x="0.5" y="{y+8}" font-size="2.7" fill="#666">weicht aus,</text>
<text x="0.5" y="{y+11.6}" font-size="2.7" fill="#666">schluckt es hinunter</text>
<text x="{w/2}" y="{y+8}" font-size="2.7" text-anchor="middle" fill="#666">spricht an, ohne zu verschlimmern</text>
<text x="{w-0.5}" y="{y+8}" font-size="2.7" text-anchor="end" fill="#666">greift an, nimmt</text>
<text x="{w-0.5}" y="{y+11.6}" font-size="2.7" text-anchor="end" fill="#666">Verletzungen in Kauf</text>'''
    return _svg(w, h, b)


def dia_wolfgiraffe(w, c):
    h = 44
    x1, x2 = w * 0.25, w * 0.75
    b = f'''
<rect x="0" y="0" width="{w/2-1}" height="{h}" rx="1.6" fill="#8a8a8a" fill-opacity="0.10"/>
<rect x="{w/2+1}" y="0" width="{w/2-1}" height="{h}" rx="1.6" fill="{c}" fill-opacity="0.12"/>
<g transform="translate({x1-11},4) scale(0.92)" fill="none" stroke="#555"
   stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">
  <path d="M3 4 L6.5 11 L2.5 13.5 Z" fill="#555" fill-opacity="0.15"/>
  <path d="M21 4 L17.5 11 L21.5 13.5 Z" fill="#555" fill-opacity="0.15"/>
  <path d="M4 10 C4 18 7 25 12 27 C17 25 20 18 20 10 C17 12 7 12 4 10 Z" fill="#fff"/>
  <path d="M8 16 l3 1.6 M16 16 l-3 1.6" stroke-width="1.3"/>
  <path d="M12 20 v2.4 M9.6 24 c1.4 1.2 3.4 1.2 4.8 0" stroke-width="1"/>
</g>
<text x="{x1}" y="36.5" font-size="3.4" font-weight="700" text-anchor="middle" fill="#444">Wolf</text>
<text x="{x1}" y="41" font-size="2.8" text-anchor="middle" fill="#555">bewertet, fordert, greift an</text>
<g transform="translate({x2-10},2) scale(0.98)" fill="none" stroke="{c}"
   stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">
  <path d="M8.4 29 C8.4 21 9 15.5 10.2 12.6 L14.9 13.8 C13.8 17 13.6 22 13.6 29"
        fill="{c}" fill-opacity="0.07"/>
  <path d="M10.2 12.6 C9.2 7.4 12.4 4.6 15.4 5.6 C18 6.4 19.8 8.4 19.2 10.2
           C18.7 11.7 16.6 11.8 15.2 11.4 L14.9 13.8" fill="{c}" fill-opacity="0.07"/>
  <path d="M12.4 5.4 L11.4 2.6 M15.8 5.8 L17.2 3.2" stroke-width="0.9"/>
  <circle cx="11.2" cy="2.2" r="1" fill="{c}" stroke="none"/>
  <circle cx="17.4" cy="2.8" r="1" fill="{c}" stroke="none"/>
  <path d="M17.4 6.6 l3.2 -1 l-1.6 2.6" stroke-width="0.9"/>
  <circle cx="14.6" cy="8.4" r="0.8" fill="{c}" stroke="none"/>
  <path d="M18.4 10.6 h1.6" stroke-width="0.8"/>
  <circle cx="10.6" cy="18.5" r="1.5" fill="{c}" fill-opacity="0.30" stroke="none"/>
  <circle cx="12" cy="23.5" r="1.4" fill="{c}" fill-opacity="0.30" stroke="none"/>
  <circle cx="9.8" cy="26.5" r="1.2" fill="{c}" fill-opacity="0.30" stroke="none"/>
</g>
<text x="{x2}" y="36.5" font-size="3.4" font-weight="700" text-anchor="middle" fill="{c}">Giraffe</text>
<text x="{x2}" y="41" font-size="2.8" text-anchor="middle" fill="#555">beobachtet, fühlt, bittet</text>'''
    return _svg(w, h, b)


def dia_spirale(w, c):
    h = 36
    cx, cy, r = w / 2 - 2, 13, 9.4
    b = f'''
<path d="M {cx} {cy-r} a {r} {r} 0 1 1 -0.1 0" fill="none" stroke="#A8402F" stroke-width="1"
      stroke-dasharray="2.4 1.6" marker-end="url(#ahs)"/>
<text x="{cx}" y="{cy-1}" font-size="2.7" font-weight="700" text-anchor="middle" fill="#A8402F">Vorwurf</text>
<text x="{cx}" y="{cy+3.2}" font-size="2.7" font-weight="700" text-anchor="middle" fill="#A8402F">Gegenvorwurf</text>
<path d="M {cx+r+1} {cy-3} l 6 6 M {cx+r+7} {cy-3} l -6 6" stroke="{c}" stroke-width="1.5" stroke-linecap="round"/>
<text x="{w/2}" y="{h-9.6}" font-size="3" font-weight="700" text-anchor="middle" fill="{c}">Die Giraffe unterbricht die Spirale</text>
<text x="{w/2}" y="{h-5.6}" font-size="2.7" text-anchor="middle" fill="#333">Was Sie hören, ist der Auslöser Ihrer Gefühle,</text>
<text x="{w/2}" y="{h-1.8}" font-size="2.7" text-anchor="middle" fill="#333">nicht die Ursache. Die liegt in Ihnen.</text>'''
    return _svg(w, h, b)


def dia_gfk(w, c):
    items = [("1", "Beobachtung", "Was habe ich gesehen oder gehört?"),
             ("2", "Gefühl", "Was löst das bei mir aus?"),
             ("3", "Bedürfnis", "Was brauche ich?"),
             ("4", "Bitte", "Worum bitte ich konkret?")]
    rh = 7.6
    h = 4 * rh + 4.6
    b = ""
    for i, (n, t, sub) in enumerate(items):
        y = i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-0.9}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.09+i*0.045}"/>'
              f'<circle cx="4" cy="{y+3.4}" r="2.6" fill="{c}"/>'
              f'<text x="4" y="{y+4.4}" font-size="2.9" font-weight="700" text-anchor="middle" '
              f'fill="#fff">{n}</text>'
              f'<text x="8" y="{y+4.4}" font-size="3" font-weight="700" fill="#222">{t}</text>'
              f'<text x="{w*0.40}" y="{y+4.4}" font-size="2.7" fill="#444">{sub}</text>')
        if i < 3:
            b += (f'<path d="M 4 {y+rh-0.8} v 0.6" stroke="{c}" stroke-width="0.8" '
                  f'marker-end="url(#ahs)"/>')
    b += (f'<text x="0" y="{h-0.8}" font-size="2.6" fill="#666">kein Vorwurf &#183; ein echtes '
          f'Gefühl &#183; eine Bitte statt einer Forderung</text>')
    return _svg(w, h, b)


def dia_sechsschritte(w, c):
    st = ["Das Problem benennen", "Standpunkte klären", "gemeinsame Ziele bestimmen",
          "Wünsche formulieren", "Lösungsvorschläge sammeln", "verhandeln und entscheiden"]
    rh = 5.4
    ind = max(3.0, (w - 62) / 6.0)
    h = 6 * rh + 5.4
    b = ""
    for i, t in enumerate(st):
        x = i * ind
        y = (5 - i) * rh
        b += (f'<rect x="{x}" y="{y}" width="{w-x}" height="{rh-0.9}" rx="0.8" fill="{c}" '
              f'fill-opacity="{0.08+i*0.045}" stroke="{c}" stroke-width="0.3"/>'
              f'<text x="{x+1.8}" y="{y+3.3}" font-size="2.8" font-weight="700" fill="{c}">{i+1}</text>'
              f'<text x="{x+5.2}" y="{y+3.3}" font-size="2.7" fill="#333">{t}</text>')
    b += (f'<text x="0" y="{h-1.4}" font-size="2.7" font-weight="700" fill="{c}">'
          f'und dann: wer macht was bis wann, und wann prüfen wir das Ergebnis?</text>')
    return _svg(w, h, b)


def dia_mediation(w, c):
    h = 30
    b = f'''
<circle cx="{w*0.18}" cy="17" r="4.6" fill="none" stroke="#666" stroke-width="0.9"/>
<circle cx="{w*0.82}" cy="17" r="4.6" fill="none" stroke="#666" stroke-width="0.9"/>
<circle cx="{w*0.5}" cy="9" r="5.2" fill="{c}" fill-opacity="0.22" stroke="{c}" stroke-width="1"/>
<path d="M {w*0.24} 15.4 L {w*0.44} 11" stroke="{c}" stroke-width="0.7"/>
<path d="M {w*0.76} 15.4 L {w*0.56} 11" stroke="{c}" stroke-width="0.7"/>
<path d="M {w*0.25} 19 h {w*0.5}" stroke="#bbb" stroke-width="0.7" stroke-dasharray="1.6 1.4"/>
<text x="{w*0.5}" y="10.2" font-size="2.7" font-weight="700" text-anchor="middle" fill="{c}">neutral</text>
<text x="{w*0.18}" y="26" font-size="2.6" text-anchor="middle" fill="#444">Partei A</text>
<text x="{w*0.82}" y="26" font-size="2.6" text-anchor="middle" fill="#444">Partei B</text>
<text x="{w*0.5}" y="26" font-size="2.5" text-anchor="middle" fill="#666">entscheidet nicht, führt das Verfahren</text>'''
    return _svg(w, h, b)


def dia_folgen(w, c):
    h = 30
    b = f'''
<text x="0" y="3.6" font-size="2.9" font-weight="700" fill="{c}">Mobbing</text>
<g stroke="{c}" stroke-width="0.8" fill="none">
<circle cx="5" cy="11" r="2.4"/><circle cx="11.5" cy="11" r="2.4"/><circle cx="18" cy="11" r="2.4"/>
<circle cx="28" cy="11" r="2.4" stroke-dasharray="1.2 1"/></g>
<path d="M 21.4 11 h 3.6" stroke="{c}" stroke-width="0.8" marker-end="url(#ahs)"/>
<text x="0" y="17.4" font-size="2.5" fill="#444">systematisch, wiederholt, gegen eine</text>
<text x="0" y="20.8" font-size="2.5" fill="#444">unterlegene Person: Ausschluss</text>
<path d="M {w*0.52} 1 v {h-3}" stroke="#ddd" stroke-width="0.5"/>
<text x="{w*0.56}" y="3.6" font-size="2.9" font-weight="700" fill="{c}">Burnout</text>
<rect x="{w*0.56}" y="7.4" width="16" height="7" rx="1.2" fill="none" stroke="{c}" stroke-width="0.8"/>
<rect x="{w*0.56+1.2}" y="8.6" width="3" height="4.6" rx="0.4" fill="{c}" fill-opacity="0.55"/>
<rect x="{w*0.56+16}" y="9.4" width="1.6" height="3" rx="0.5" fill="{c}"/>
<text x="{w*0.56}" y="19" font-size="2.5" fill="#444">Erschöpfung, Distanz oder Zynismus,</text>
<text x="{w*0.56}" y="22.4" font-size="2.5" fill="#444">nichts mehr bewirken können</text>
<text x="0" y="{h-1}" font-size="2.5" font-weight="700" fill="{c}">Hilfe holen: Berufsbildnerin, Leitung, oder die Beratungsstelle der Schule.</text>'''
    return _svg(w, h, b)


def dia_analyse(w, c):
    h = 30
    lab = [("Ebene 1", "die Person", "Differenz im Wahrnehmen, Denken, Fühlen, Wollen"),
           ("Ebene 2", "die Gruppe", "Vermeidung, Eliminierung, Unterdrückung, Zustimmung, Allianz, Kompromiss, Integration"),
           ("Ebene 3", "die Haltung", "konfliktscheu, konfliktfähig, streitlustig")]
    b = ""
    for i, (a, t, s) in enumerate(lab):
        y = i * 9.4
        b += (f'<rect x="0" y="{y}" width="{w}" height="8.4" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.20-i*0.05}"/>'
              f'<text x="2.4" y="{y+5.4}" font-size="2.8" font-weight="700" fill="{c}">{a}, {t}</text>'
              f'<text x="{w*0.30}" y="{y+5.4}" font-size="2.5" fill="#333">{s}</text>')
    return _svg(w, h, b)


def dia_glasl_v(w, c):
    """Neun Stufen als absteigende Treppe, drei Phasen farbig."""
    st = ["Verhärtung", "Debatte", "Taten statt Worte", "Koalition, Verbündete suchen",
          "Gesichtsverlust", "Drohstrategien", "begrenzte Vernichtung",
          "Zersplitterung", "gemeinsam in den Abgrund"]
    ph = [("#4C8B3F", "win-win"), ("#C0761E", "win-lose"), ("#A8402F", "lose-lose")]
    rh, ind = 4.6, (w - 42) / 9.0
    h = 9 * rh + 12
    b = ""
    for i in range(3):
        col, name = ph[i]
        y = 0.6 + i * (3 * rh)
        b += (f'<rect x="0" y="{y}" width="6.4" height="{3*rh-0.8}" rx="0.8" fill="{col}" '
              f'fill-opacity="0.28"/>')
        b += (f'<text x="3.2" y="{y+3*rh/2+0.9}" font-size="2.4" font-weight="700" fill="{col}" '
              f'text-anchor="middle" transform="rotate(-90 3.2 {y+3*rh/2+0.9})">{name}</text>')
    for i, s in enumerate(st):
        col = ph[0][0] if i < 3 else (ph[1][0] if i < 6 else ph[2][0])
        x = 8.4 + i * ind
        y = 0.6 + i * rh
        b += (f'<rect x="{x}" y="{y}" width="{w-x-0.5}" height="{rh-0.8}" rx="0.7" fill="{col}" '
              f'fill-opacity="0.14" stroke="{col}" stroke-width="0.3"/>'
              f'<text x="{x+1.6}" y="{y+2.9}" font-size="2.7" font-weight="700" fill="{col}">{i+1}</text>'
              f'<text x="{x+5}" y="{y+2.9}" font-size="2.6" fill="#333">{s}</text>')
    yb = 9 * rh + 3.4
    b += (f'<text x="0.5" y="{yb+2.6}" font-size="2.45" fill="#333">'
          f'<tspan font-weight="700" fill="#4C8B3F">1 bis 3</tspan> selbst lösbar &#183; '
          f'<tspan font-weight="700" fill="#C0761E">ab 4</tspan> Hilfe von aussen &#183; '
          f'<tspan font-weight="700" fill="#A8402F">ab 7</tspan> nur noch Macht</text>')
    return _svg(w, h, b)


def dia_ichbotschaft(w, c):
    """Vier Bausteine einer Ich-Botschaft."""
    h = 34
    teile = [("Verhalten", "«Wenn du meine Sätze abschliesst,»"),
             ("Folgen", "«verliere ich den Faden,»"),
             ("Gefühl", "«das ärgert mich,»"),
             ("Erwartung", "«ich möchte ausreden.»")]
    b = ""
    for i, (t, s) in enumerate(teile):
        y = i * 8.2
        b += (f'<rect x="0" y="{y}" width="{w}" height="7.4" rx="1" fill="{c}" '
              f'fill-opacity="{0.16-i*0.03}"/>'
              f'<text x="2" y="{y+4.9}" font-size="2.8" font-weight="700" fill="{c}">{t}</text>'
              f'<text x="{w*0.30}" y="{y+4.9}" font-size="2.65" fill="#333">{s}</text>')
    b += (f'<text x="0" y="{h-0.6}" font-size="2.5" fill="#666">'
          f'Verhalten beschreiben, nicht die Person &#183; keine Warum-Frage</text>')
    return _svg(w, h, b)


# ======================================================== Ergaenzungen LS 2.11
def _wrap(t, w, fs, bold=False):
    k = fs * (0.55 if bold else 0.50)
    n = max(6, int(w / k))
    out, cur = [], ""
    for wd in t.split():
        if len(cur) + len(wd) + (1 if cur else 0) <= n:
            cur = (cur + " " + wd).strip()
        else:
            out.append(cur)
            cur = wd
    if cur:
        out.append(cur)
    return out


def _tx(x, y, s, fs, fill="#333", bold=False, anchor="start", italic=False):
    wt = ' font-weight="700"' if bold else ""
    it = ' font-style="italic"' if italic else ""
    return (f'<text x="{x:.2f}" y="{y:.2f}" font-size="{fs}"{wt}{it} text-anchor="{anchor}" '
            f'fill="{fill}">{s}</text>')


RED = "#A8402F"


def dia_zeilen(w, c, items, namew=0.30, fs=2.75, cols=1, foot=None, num=True, lh=3.35, stack=False):
    """Nummerierte Zeilen. items: (name, text, marke). marke (z.B. 'ergänzen') erscheint rot."""
    gap = 2.0
    cw = (w - (cols - 1) * gap) / cols
    nm = cw * namew
    pad = 1.7
    tx_x = (7.4 if num else 2.2)
    rows = []
    for (nme, txt, mk) in items:
        nl = _wrap(nme, nm - tx_x + 3.0 if False else nm - 6.0, fs, True) if False else None
        rows.append((nme, txt, mk))
    # Zeilenhoehen
    per = -(-len(items) // cols)
    heights = []
    layout = []
    for r in range(per):
        hmax = 0
        for ci in range(cols):
            i = ci * per + r
            if i >= len(items):
                continue
            nme, txt, mk = items[i]
            if stack:
                nlines = _wrap(nme, cw - tx_x - 1.0, fs, True)
                tlines = _wrap(txt, cw - tx_x - 1.0, fs) if txt else []
                if mk:
                    tlines = tlines + [mk]
                hh = (len(nlines) + len(tlines)) * lh + 2.2
            else:
                nlines = _wrap(nme, nm - tx_x - 0.5, fs, True)
                tlines = _wrap(txt, cw - nm - 1.5, fs)
                if mk:
                    tlines = tlines + [mk]
                hh = max(len(nlines), len(tlines)) * lh + 2.2
            hmax = max(hmax, hh)
        heights.append(hmax)
    b = ""
    y = 0.0
    for r in range(per):
        for ci in range(cols):
            i = ci * per + r
            if i >= len(items):
                continue
            nme, txt, mk = items[i]
            x0 = ci * (cw + gap)
            hh = heights[r]
            b += (f'<rect x="{x0:.2f}" y="{y:.2f}" width="{cw:.2f}" height="{hh-0.9:.2f}" rx="1.1" '
                  f'fill="{c}" fill-opacity="{0.07 + (i % 4) * 0.03:.2f}"/>')
            if num:
                b += (f'<circle cx="{x0+3.2:.2f}" cy="{y+3.0:.2f}" r="2.3" fill="{c}"/>'
                      + _tx(x0 + 3.2, y + 3.95, str(i + 1), 2.7, "#fff", True, "middle"))
            if stack:
                nlines = _wrap(nme, cw - tx_x - 1.0, fs, True)
                for k, ln in enumerate(nlines):
                    b += _tx(x0 + tx_x, y + 3.6 + k * lh, ln, fs, "#222", True)
                y0 = y + 3.6 + len(nlines) * lh
                tlines = _wrap(txt, cw - tx_x - 1.0, fs) if txt else []
                for k, ln in enumerate(tlines):
                    b += _tx(x0 + tx_x, y0 + k * lh, ln, fs, "#333")
                if mk:
                    b += _tx(x0 + tx_x, y0 + len(tlines) * lh, mk, fs, RED, True)
            else:
                nlines = _wrap(nme, nm - tx_x - 0.5, fs, True)
                for k, ln in enumerate(nlines):
                    b += _tx(x0 + tx_x, y + 3.6 + k * lh, ln, fs, "#222", True)
                tlines = _wrap(txt, cw - nm - 1.5, fs)
                for k, ln in enumerate(tlines):
                    b += _tx(x0 + nm + 0.5, y + 3.6 + k * lh, ln, fs, "#333")
                if mk:
                    b += _tx(x0 + nm + 0.5, y + 3.6 + len(tlines) * lh, mk, fs, RED, True)
        y += heights[r]
    h = y
    if foot:
        fl = _wrap(foot, w, 2.65, True)
        for k, ln in enumerate(fl):
            b += _tx(0, h + 2.6 + k * 3.2, ln, 2.65, c, True)
        h += 3.2 * len(fl) + 1.2
    return _svg(w, round(h, 2), b)


def dia_gruppe_team(w, c):
    """Zwei Haelften: Gruppe (fuenf Elemente) und Team (zusaetzlich)."""
    gap = 2.0
    wl = (w - gap) * 0.52
    wr = w - gap - wl
    fs, lh = 2.7, 3.3
    gr = [("Normen", "Regeln für das Verhalten der Mitglieder"),
          ("Sanktionen", "Massnahmen bei Regelverstössen"),
          ("Position", "Platz innerhalb der Gruppe"),
          ("Rolle", "positionsbezogene Erwartung an die Mitglieder"),
          ("Status", "Grad der sozialen Wertschätzung, bezogen auf die Position")]
    tm = [("Dienstleistung", "gemeinsam angeboten, Qualität gemeinsam verantwortet"),
          ("Ziel", "ein gemeinsames Ziel, dazu eigene Aufgaben, für die jedes Mitglied selbst verantwortlich bleibt"),
          ("Wir-Gefühl", "Vertrauen, Respekt, Unterstützung, Loyalität; baut sich über mehrere Entwicklungsschritte auf")]
    b = ""
    hdr = 6.0
    b += (f'<rect x="0" y="0" width="{wl}" height="{hdr}" rx="1.2" fill="#8a8a8a"/>'
          + _tx(2, 4.0, "Gruppe: fünf Elemente der Struktur", 2.9, "#fff", True))
    b += (f'<rect x="{wl+gap}" y="0" width="{wr}" height="{hdr}" rx="1.2" fill="{c}"/>'
          + _tx(wl + gap + 2, 4.0, "Team: zusätzlich", 2.9, "#fff", True))
    y = hdr + 0.8
    nmw = 17.0
    hl = []
    for nme, t in gr:
        tl = _wrap(t, wl - nmw - 2, fs)
        hh = max(1, len(tl)) * lh + 1.8
        b += f'<rect x="0" y="{y:.2f}" width="{wl}" height="{hh-0.8:.2f}" rx="1" fill="#F2F2F2"/>'
        b += _tx(1.8, y + 3.2, nme, fs, "#222", True)
        for k, ln in enumerate(tl):
            b += _tx(nmw + 1, y + 3.2 + k * lh, ln, fs, "#333")
        y += hh
    yl = y
    y = hdr + 0.8
    nmw2 = 19.0
    for nme, t in tm:
        tl = _wrap(t, wr - nmw2 - 2, fs)
        hh = max(1, len(tl)) * lh + 1.8
        b += (f'<rect x="{wl+gap}" y="{y:.2f}" width="{wr}" height="{hh-0.8:.2f}" rx="1" '
              f'fill="{c}" fill-opacity="0.12"/>')
        b += _tx(wl + gap + 1.8, y + 3.2, nme, fs, c, True)
        for k, ln in enumerate(tl):
            b += _tx(wl + gap + nmw2 + 1, y + 3.2 + k * lh, ln, fs, "#333")
        y += hh
    h = max(yl, y)
    q = "«Jedes Team ist eine Gruppe, aber nicht jede Gruppe ist ein Team.» (Krenz 2010, Careum S. 13)"
    ql = _wrap(q, w, 2.7, True)
    for k, ln in enumerate(ql):
        b += _tx(0, h + 3.0 + k * 3.3, ln, 2.7, c, True)
    h += 3.3 * len(ql) + 1.2
    return _svg(w, round(h, 2), b)


def dia_belbin(w, c):
    """Ebenenstapel: drei Kategorien, je drei Teamrollen mit Beitrag (EuE S. 765 f.)."""
    cats = [("Handlungsorientiert", "handeln",
             [("Macher", "liefert Antrieb, damit sich das Team bewegt"),
              ("Umsetzer", "plant praktische Schritte und setzt sie um"),
              ("Perfektionist", "poliert das Ergebnis und prüft es auf Fehler")]),
            ("Kommunikationsorientiert", "kommunizieren",
             [("Wegbereiter", "trägt Ideen nach aussen und knüpft Kontakte"),
              ("Teamarbeiter", "hilft dem Team, harmonisch zu arbeiten"),
              ("Koordinator", "verteilt Aufgaben passend, richtet auf Ziele aus")]),
            ("Wissensorientiert", "wissen",
             [("Neuerer", "löst Probleme kreativ auf unkonventionellem Weg"),
              ("Beobachter", "urteilt unparteiisch und wägt Optionen ab"),
              ("Spezialist", "bringt tiefes Fachwissen ein")])]
    fs, lh = 2.7, 3.3
    gap = 1.6
    labw = 27.0
    cw = (w - labw - 3 * gap) / 3
    rh = 15.6
    b = ""
    for i, (cat, _s, roles) in enumerate(cats):
        y = i * (rh + 1.2)
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh}" rx="1.4" fill="{c}" '
              f'fill-opacity="{0.20 - i*0.05:.2f}"/>')
        cl = cat.replace('orientiert', '|orientiert').replace('Kommunikations', 'Kommunikations-').replace('Handlungs', 'Handlungs-').replace('Wissens', 'Wissens-').split('|')
        cl = [x for x in cl if x]
        for k, ln in enumerate(cl):
            b += _tx(2, y + 5.2 + k * 3.4, ln, 2.8, c, True)
        for j, (nm, bt) in enumerate(roles):
            x = labw + gap + j * (cw + gap)
            b += f'<rect x="{x:.2f}" y="{y+1.2}" width="{cw:.2f}" height="{rh-2.4}" rx="1" fill="#fff"/>'
            b += _tx(x + 1.6, y + 4.8, nm, 2.95, "#222", True)
            for k, ln in enumerate(_wrap(bt, cw - 3, fs)):
                b += _tx(x + 1.6, y + 8.4 + k * lh, ln, fs, "#333")
    h = 3 * (rh + 1.2) - 1.2
    return _svg(w, round(h, 2), b)


def dia_quadrant(w, c):
    """2x2: Engagement (aktiv/passiv) gegen Partizipation (autokratisch/demokratisch), EuE S. 712-713."""
    q = {(0, 0): ("Einengende Führung", "Zwang, Verstärkung, Bestrafung, autokratische Entscheidungen, Vorgaben",
                  "Folgsamkeit, Konformität, Zweifel", "Unterwürfigkeit, Gehorsam"),
         (0, 1): ("Stärkende Führung", "Lenkung, Ermutigung, Delegation, Verstärkung, Kulturentwicklung",
                  "Lernen, Kompetenzentwicklung", "Selbststeuerung"),
         (1, 0): ("Bevormundende Führung", "zeitweilige Vorgaben, Sanktionen, psychologische Distanz zum Team",
                  "Orientierungslosigkeit, Machtkämpfe", "entfremdete Teams, Kampf um die Führung"),
         (1, 1): ("Ermächtigende Führung", "Vorbildverhalten, Hilfestellung",
                  "Selbstführung, Identifikation", "selbstführende Teams, Selbststeuerung bei Was und Wie")}
    fs, lh = 2.6, 3.15
    labw = 10.5
    gap = 1.4
    cw = (w - labw - gap) / 2
    hdr = 8.4
    b = ""
    b += _tx(labw + cw / 2, 3.2, "autokratisch", 2.8, "#444", True, "middle")
    b += _tx(labw + gap + cw * 1.5, 3.2, "demokratisch", 2.8, "#444", True, "middle")
    b += _tx(labw + gap + cw * 1.0 - 0.7, 6.9, "Grad der Partizipation", 2.5, "#666", False, "middle", True)
    # Zellhoehen
    hs = []
    for r in range(2):
        mx = 0
        for col in range(2):
            t, vh, rk, er = q[(r, col)]
            n = (len(_wrap("Verhalten: " + vh, cw - 3, fs)) + len(_wrap("Team: " + rk, cw - 3, fs))
                 + len(_wrap("Ergebnis: " + er, cw - 3, fs)))
            mx = max(mx, n)
        hs.append(mx * lh + 7.4)
    y = hdr
    for r in range(2):
        lab = "aktiv" if r == 0 else "passiv"
        b += (f'<rect x="0" y="{y}" width="{labw-1}" height="{hs[r]-1:.2f}" rx="1.2" fill="{c}" fill-opacity="0.18"/>')
        b += (f'<text transform="translate({labw/2+0.2:.2f},{y+hs[r]/2:.2f}) rotate(-90)" font-size="2.8" '
              f'font-weight="700" text-anchor="middle" fill="{c}">{lab}</text>')
        for col in range(2):
            t, vh, rk, er = q[(r, col)]
            x = labw + col * (cw + gap)
            b += (f'<rect x="{x:.2f}" y="{y}" width="{cw:.2f}" height="{hs[r]-1:.2f}" rx="1.4" fill="{c}" '
                  f'fill-opacity="{0.07 + (r*2+col)*0.035:.2f}" stroke="{c}" stroke-width="0.25"/>')
            b += _tx(x + 1.6, y + 3.9, t, 3.05, c, True)
            yy = y + 7.2
            for lab2, txt, bold in (("Verhalten: ", vh, False), ("Team: ", rk, True), ("Ergebnis: ", er, False)):
                ls = _wrap(lab2 + txt, cw - 3, fs)
                for k, ln in enumerate(ls):
                    b += _tx(x + 1.6, yy + k * lh, ln, fs, "#222" if bold else "#333", bold)
                yy += len(ls) * lh
        y += hs[r]
    h = y
    b += _tx(0, h + 2.6, "Engagement: aktiv oder passiv · Reaktion des Teams fett", 2.5, "#666", False, "start", True)
    return _svg(w, round(h + 3.4, 2), b)


def dia_kohaesion(w, c):
    """Zwei Haelften: Kohaesions- und Lokomotionsfunktion (EuE S. 710, Tab. 1.9)."""
    gap = 2.0
    cw = (w - gap) / 2
    fs, lh = 2.7, 3.3
    L = [("Kohäsionsfunktion", ["Wir-Gefühl im Team entwickeln", "Fokus: die soziale Beziehungsstruktur",
                                "Attraktivität des Arbeitsumfeldes fördern"]),
         ("Lokomotionsfunktion", ["institutionelle Ziele umsetzen", "Fokus: der Leistungsaspekt",
                                  "Ziel- und Aufgabenerfüllung der Mitarbeitenden fördern"])]
    b = ""
    hmax = 0
    for i, (t, pts) in enumerate(L):
        x = i * (cw + gap)
        col = c if i == 0 else "#4A4A4A"
        y = 6.8
        for p in pts:
            ls = _wrap(p, cw - 6, fs)
            y += len(ls) * lh + 1.4
        hmax = max(hmax, y)
    for i, (t, pts) in enumerate(L):
        x = i * (cw + gap)
        col = c if i == 0 else "#4A4A4A"
        b += f'<rect x="{x:.2f}" y="0" width="{cw:.2f}" height="{hmax:.2f}" rx="1.5" fill="{col}" fill-opacity="0.10"/>'
        b += f'<rect x="{x:.2f}" y="0" width="{cw:.2f}" height="5.6" rx="1.5" fill="{col}"/>'
        b += _tx(x + 2, 3.9, t, 2.95, "#fff", True)
        y = 6.8
        for p in pts:
            ls = _wrap(p, cw - 6, fs)
            b += f'<circle cx="{x+2.6:.2f}" cy="{y+1.6:.2f}" r="0.7" fill="{col}"/>'
            for k, ln in enumerate(ls):
                b += _tx(x + 4.4, y + 2.5 + k * lh, ln, fs, "#333")
            y += len(ls) * lh + 1.4
    return _svg(w, round(hmax + 0.4, 2), b)


def dia_vergleich(w, c):
    """Supervision, Intervision, Coaching nach Leitung, Beteiligten, Ziel (Careum S. 19-21)."""
    cols = ["Supervision", "Intervision", "Coaching"]
    rows = [("Leitung", ["externe Supervisorin", "kollektiv oder abwechselnd durch die Gruppe selbst", "ein Coach"]),
            ("Beteiligte", ["Supervisandinnen und Supervisor",
                            "hierarchisch gleichgestellte Fachpersonen derselben Berufsgruppe", "Coachee und Coach"]),
            ("Ziel", ["Arbeitssituation, Arbeitsorganisation und Arbeitsatmosphäre verbessern; Kompetenzen weiterentwickeln",
                      "dieselben Ziele wie Supervision, aber im Kollegenkreis",
                      "Hilfe zur Selbsthilfe: Eigenverantwortung und Selbstvertrauen stärken"])]
    fs, lh = 2.8, 3.4
    labw = 20.0
    gap = 1.2
    cw = (w - labw - 3 * gap) / 3
    b = ""
    for j, t in enumerate(cols):
        x = labw + gap + j * (cw + gap)
        b += f'<rect x="{x:.2f}" y="0" width="{cw:.2f}" height="6.2" rx="1.2" fill="{c}"/>'
        b += _tx(x + cw / 2, 4.2, t, 3.2, "#fff", True, "middle")
    y = 7.2
    for i, (lab, cells) in enumerate(rows):
        hh = max(len(_wrap(t, cw - 3, fs)) for t in cells) * lh + 2.4
        b += f'<rect x="0" y="{y:.2f}" width="{labw}" height="{hh-0.8:.2f}" rx="1.2" fill="{c}" fill-opacity="0.22"/>'
        b += _tx(2, y + hh / 2 + 0.7, lab, 3.0, c, True)
        for j, t in enumerate(cells):
            x = labw + gap + j * (cw + gap)
            b += (f'<rect x="{x:.2f}" y="{y:.2f}" width="{cw:.2f}" height="{hh-0.8:.2f}" rx="1.2" '
                  f'fill="{c}" fill-opacity="0.08"/>')
            for k, ln in enumerate(_wrap(t, cw - 3, fs)):
                b += _tx(x + 1.6, y + 3.6 + k * lh, ln, fs, "#222")
        y += hh
    return _svg(w, round(y, 2), b)


def dia_mindmap(w, c):
    """Mindmap: Nabe 'Fachliche Begleitung', drei Aeste, je Leitung, Beteiligte, Ziel (Muster)."""
    fs, lh = 2.55, 3.1
    branches = [("Supervision", [("Leitung", "externe Supervisorin"),
                                  ("Beteiligte", "Supervisandinnen, Supervisor"),
                                  ("Ziel", "Arbeitssituation verbessern, Kompetenzen entwickeln")]),
                ("Intervision", [("Leitung", "Gruppe selbst, kollektiv oder abwechselnd"),
                                 ("Beteiligte", "hierarchisch gleichgestellte Fachpersonen"),
                                 ("Ziel", "wie Supervision, im Kollegenkreis")]),
                ("Coaching", [("Leitung", "ein Coach"),
                              ("Beteiligte", "Coachee und Coach"),
                              ("Ziel", "Hilfe zur Selbsthilfe")])]
    nabew = 27.0
    brx = nabew + 7
    brw = 25.0
    lfx = brx + brw + 6
    lfw = w - lfx
    heights = []
    for nm, lv in branches:
        hh = sum(len(_wrap(f"{a}: {t}", lfw - 2.4, fs)) * lh + 1.2 for a, t in lv)
        heights.append(max(hh, 9.0) + 1.6)
    h = sum(heights)
    cy = h / 2
    b = f'<ellipse cx="{nabew/2:.2f}" cy="{cy:.2f}" rx="{nabew/2:.2f}" ry="8.6" fill="{c}"/>'
    for k, ln in enumerate(["Fachliche", "Begleitung"]):
        b += _tx(nabew / 2, cy - 0.4 + k * 3.4, ln, 3.0, "#fff", True, "middle")
    y = 0.0
    for (nm, lv), hh in zip(branches, heights):
        my = y + hh / 2
        b += (f'<path d="M {nabew} {cy:.2f} C {nabew+4} {cy:.2f} {brx-4} {my:.2f} {brx} {my:.2f}" '
              f'fill="none" stroke="{c}" stroke-width="0.8"/>')
        b += f'<rect x="{brx}" y="{my-4:.2f}" width="{brw}" height="8" rx="3.5" fill="{c}" fill-opacity="0.22" stroke="{c}" stroke-width="0.5"/>'
        b += _tx(brx + brw / 2, my + 1.1, nm, 3.0, c, True, "middle")
        yy = y + 1.2
        for a, t in lv:
            ls = _wrap(f"{a}: {t}", lfw - 2.4, fs)
            bh = len(ls) * lh + 0.6
            b += (f'<path d="M {brx+brw} {my:.2f} C {brx+brw+3} {my:.2f} {lfx-3} {yy+bh/2:.2f} {lfx} {yy+bh/2:.2f}" '
                  f'fill="none" stroke="{c}" stroke-width="0.4"/>')
            b += f'<rect x="{lfx}" y="{yy:.2f}" width="{lfw:.2f}" height="{bh:.2f}" rx="1" fill="#fff" stroke="{c}" stroke-width="0.3"/>'
            for k, ln in enumerate(ls):
                b += _tx(lfx + 1.2, yy + 2.5 + k * lh, ln, fs, "#222", k == 0 and False)
            yy += bh + 0.6
        y += hh
    return _svg(w, round(h, 2), b)
