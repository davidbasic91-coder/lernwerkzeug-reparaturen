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


# ================= Ergaenzungen fuer LS 2.14 (nur in dieser Kopie) =================
def dia_disz_prof(w, c):
    """Zwei Haelften: Disziplin gegen Profession (Careum HKB D, S. 27)."""
    h = 44
    hw = w / 2 - 1.5
    x2 = w / 2 + 1.5
    b = f'''
<rect x="0" y="0" width="{hw}" height="{h}" rx="1.5" fill="#F4F4F4"/>
<rect x="{x2}" y="0" width="{hw}" height="{h}" rx="1.5" fill="{c}" fill-opacity="0.12"/>
<text x="{hw/2}" y="5.6" font-size="3.4" font-weight="700" text-anchor="middle" fill="#444">Disziplin</text>
<text x="{hw/2}" y="9.8" font-size="2.7" text-anchor="middle" fill="#555">Fachwissenschaft</text>
<text x="{hw/2}" y="16" font-size="2.8" font-weight="700" text-anchor="middle" fill="#333">setzt auf Wahrheit und Richtigkeit</text>
<text x="{hw/2}" y="21.4" font-size="2.6" text-anchor="middle" fill="#444">Beispiele: Sozial-, Geistes-,</text>
<text x="{hw/2}" y="25" font-size="2.6" text-anchor="middle" fill="#444">Naturwissenschaften</text>
<text x="{hw/2}" y="33" font-size="2.8" font-weight="700" text-anchor="middle" fill="#555">interdisziplinär</text>
<text x="{hw/2}" y="37" font-size="2.6" text-anchor="middle" fill="#444">Zusammenwirken unterschiedlicher</text>
<text x="{hw/2}" y="40.6" font-size="2.6" text-anchor="middle" fill="#444">Fachwissenschaften</text>
<text x="{x2+hw/2}" y="5.6" font-size="3.4" font-weight="700" text-anchor="middle" fill="{c}">Profession</text>
<text x="{x2+hw/2}" y="9.8" font-size="2.7" text-anchor="middle" fill="#555">Beruf</text>
<text x="{x2+hw/2}" y="16" font-size="2.8" font-weight="700" text-anchor="middle" fill="#333">setzt auf Wirksamkeit</text>
<text x="{x2+hw/2}" y="21.4" font-size="2.6" text-anchor="middle" fill="#444">zum Beispiel von (päd)agogischem Handeln;</text>
<text x="{x2+hw/2}" y="25" font-size="2.6" text-anchor="middle" fill="#444">Fachmann Betreuung, Psychologin, Ärztin</text>
<text x="{x2+hw/2}" y="33" font-size="2.8" font-weight="700" text-anchor="middle" fill="{c}">interprofessionell</text>
<text x="{x2+hw/2}" y="37" font-size="2.6" text-anchor="middle" fill="#444">partnerschaftliche, rollenspezifische</text>
<text x="{x2+hw/2}" y="40.6" font-size="2.6" text-anchor="middle" fill="#444">Zusammenarbeit der Berufe</text>'''
    return _svg(w, h, b)


def dia_stern(w, c):
    """Nabe mit Speichen: betreute Person in der Mitte, sechs Berufsgruppen (eigene Darstellung)."""
    import math
    h = 56
    cx, cy = w / 2, 27
    rx, ry = min(w * 0.33, 42), 20
    names = ["Aktivierungsfachfrau/-mann", "Fachperson Betreuung", "Sozialarbeiter/in",
             "Lehrer/in", "Werkstattleiter/in", "Psychologe/in"]
    nw, nh = 34, 7
    pts = []
    for k in range(6):
        a = math.radians(90 - k * 60)
        pts.append((cx + rx * math.cos(a), cy - ry * math.sin(a)))
    b = ""
    for (x, y) in pts:
        dx, dy = x - cx, y - cy
        d = math.hypot(dx, dy)
        ux, uy = dx / d, dy / d
        t_edge = min((nw / 2) / abs(ux) if abs(ux) > 1e-6 else 1e9,
                     (nh / 2) / abs(uy) if abs(uy) > 1e-6 else 1e9)
        sx, sy = cx + ux * 9.0, cy + uy * 9.0
        ex, ey = x - ux * (t_edge + 0.3), y - uy * (t_edge + 0.3)
        b += (f'<path d="M {sx} {sy} L {ex} {ey}" stroke="{c}" stroke-width="0.6" '
              f'marker-start="url(#ahs)" marker-end="url(#ahs)" fill="none"/>')
    for k in range(6):
        x1, y1 = pts[k]
        x2, y2 = pts[(k + 1) % 6]
        b += (f'<path d="M {x1} {y1} L {x2} {y2}" stroke="#bbb" stroke-width="0.4" '
              f'stroke-dasharray="1.2 1" fill="none"/>')
    b += (f'<circle cx="{cx}" cy="{cy}" r="8.6" fill="{c}" fill-opacity="0.22" stroke="{c}" '
          f'stroke-width="0.9"/>'
          f'<text x="{cx}" y="{cy-0.4}" font-size="3" font-weight="700" text-anchor="middle" '
          f'fill="#222">betreute</text>'
          f'<text x="{cx}" y="{cy+3.2}" font-size="3" font-weight="700" text-anchor="middle" '
          f'fill="#222">Person</text>')
    for (x, y), n in zip(pts, names):
        b += (f'<rect x="{x-nw/2}" y="{y-nh/2}" width="{nw}" height="{nh}" rx="1.4" fill="#fff" '
              f'stroke="{c}" stroke-width="0.6"/>'
              f'<text x="{x}" y="{y+1}" font-size="2.6" text-anchor="middle" fill="#222">{n}</text>')
    b += (f'<text x="0" y="{h-0.6}" font-size="2.5" fill="#666">Eigene Darstellung nach der '
          f'Beschreibung: Pfeile in beide Richtungen, alle tauschen sich mit allen aus.</text>')
    return _svg(w, h, b)


def dia_dreifragen(w, c):
    """Drei Leitfragen des Lehrmittels (Careum HKB D, S. 29)."""
    rows = [("Was macht sie interessant?", "unabdingbar bei komplexen Situationen, erweitert Ihre Perspektive"),
            ("Was macht sie spannungsreich?", "verschiedene Interessen und Sichtweisen, Konflikte sind möglich"),
            ("Wann ist sie sinnvoll?", "das Wohl der betreuten Personen im Fokus, Entscheide breiter abgestützt")]
    rh = 11
    h = 3 * rh + 0.5
    b = ""
    for i, (t, s) in enumerate(rows):
        y = i * rh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{rh-1}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.09+i*0.05}"/>'
              f'<circle cx="4.2" cy="{y+4.4}" r="2.8" fill="{c}"/>'
              f'<text x="4.2" y="{y+5.4}" font-size="3" font-weight="700" text-anchor="middle" fill="#fff">{i+1}</text>'
              f'<text x="9" y="{y+4.2}" font-size="3.1" font-weight="700" fill="#222">{t}</text>'
              f'<text x="9" y="{y+8.2}" font-size="2.7" fill="#444">{s}</text>')
        if i < 2:
            b += (f'<path d="M 4.2 {y+rh-0.9} v 0.7" stroke="{c}" stroke-width="0.8" '
                  f'marker-end="url(#ahs)"/>')
    return _svg(w, h, b)


def dia_ebenen3(w, c):
    """Tabelle 3: drei Ebenen mit je vier Bedingungen (Careum HKB D, S. 30 bis 31)."""
    lab = [("strukturell-", "organisatorische", "Ebene",
            ["zeitliche Ressourcen", "definierte Aufgaben und Rollen", "gemeinsame Ziele",
             "Klarheit über die Kompetenzen der Fachpersonen"]),
           ("individuelle Ebene", "der einzelnen", "Fachpersonen",
            ["hohes Fachwissen der eigenen Profession", "Kenntnis der Kernkompetenzen anderer Berufe",
             "offene und wertschätzende Haltung", "Respekt und Offenheit gegenüber anderen"]),
           ("interpersonelle", "Ebene", "",
            ["respektvolle Kommunikation", "gegenseitige Wertschätzung",
             "Vertrauen in die Fähigkeiten aller Mitarbeitenden", "Konfliktfähigkeit"])]
    bh = 19.4
    h = 3 * bh + 4.4
    b = ""
    for i, (l1, l2, l3, items) in enumerate(lab):
        y = i * bh
        b += (f'<rect x="0" y="{y}" width="{w}" height="{bh-1}" rx="1.2" fill="{c}" '
              f'fill-opacity="{0.20-i*0.05}"/>'
              f'<text x="2.4" y="{y+6.2}" font-size="2.9" font-weight="700" fill="{c}">{l1}</text>'
              f'<text x="2.4" y="{y+10}" font-size="2.9" font-weight="700" fill="{c}">{l2}</text>'
              f'<text x="2.4" y="{y+13.8}" font-size="2.9" font-weight="700" fill="{c}">{l3}</text>')
        for j, t in enumerate(items):
            b += (f'<text x="{w*0.31}" y="{y+4.4+j*3.9}" font-size="2.65" fill="#333">&#183; {t}</text>')
    b += (f'<text x="0" y="{h-0.8}" font-size="2.6" fill="#555">Die Tabelle ist nicht abschliessend: '
          f'Sie ergänzen, was in Ihrem Betrieb fehlt oder schon da ist.</text>')
    return _svg(w, h, b)


def dia_fassungen(w, c):
    """Zwei Spalten: erste Fassung, zweite Fassung, Vergleich."""
    h = 52
    hw = w / 2 - 1.5
    x2 = w / 2 + 1.5
    b = (f'<rect x="0" y="0" width="{hw}" height="{h-10}" rx="1.5" fill="#F4F4F4"/>'
         f'<rect x="{x2}" y="0" width="{hw}" height="{h-10}" rx="1.5" fill="{c}" fill-opacity="0.12"/>'
         f'<text x="{hw/2}" y="5.2" font-size="3.1" font-weight="700" text-anchor="middle" fill="#444">1. Fassung am Anfang</text>'
         f'<text x="{hw/2}" y="9" font-size="2.6" text-anchor="middle" fill="#555">spontan, ohne Fachbegriffe</text>'
         f'<text x="{x2+hw/2}" y="5.2" font-size="3.1" font-weight="700" text-anchor="middle" fill="{c}">2. Fassung am Schluss</text>'
         f'<text x="{x2+hw/2}" y="9" font-size="2.6" text-anchor="middle" fill="#555">mit Fachbegriffen</text>')
    for k in range(4):
        y = 16 + k * 6.2
        b += (f'<path d="M 3 {y} h {hw-6}" stroke="#bbb" stroke-width="0.35"/>'
              f'<path d="M {x2+3} {y} h {hw-6}" stroke="#bbb" stroke-width="0.35"/>')
    b += (f'<text x="0" y="{h-5.4}" font-size="3" font-weight="700" fill="{c}">Im Vergleich:</text>'
          f'<text x="0" y="{h-1.6}" font-size="2.7" fill="#333">Was ist neu, und was ist geblieben? '
          f'Zwei Sätze dazu halten Sie selbst fest.</text>')
    return _svg(w, h, b)
