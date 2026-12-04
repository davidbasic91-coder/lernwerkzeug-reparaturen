"""Einheitliche Gestaltung (David, 23.11.2026): Farbpalette aus 10 Brauntönen und eine kleine Reihe Schriftgrössen.
Wird beim Bau auf das fertige HTML angewendet (CSS und Inline-Stile)."""
import re

PAL = {  # Name: Hex
    'pine': '2C261E', 'beaver': '9A8670', 'whitecoffee': 'E8DED6', 'coffee': '795434', 'vandyke': '5A3D29',
    'bronze': '391809', 'russet': '774723', 'milkchoc': '89572D', 'taupe': 'B99268', 'oldlace': 'FBF5E9'}
# Feste Zuordnung der bisherigen Hausfarben
FIX = {  # Farbkonzept «Ein Grund, vier Seitenarten, ein Licht» (David, 23.11.2026)
    '5b3726': PAL['bronze'],    # bisher Dunkelbraun: Aufträge, Titel → American Bronze
    '4a2c1e': PAL['bronze'], '6b4330': PAL['bronze'],
    '3a2418': PAL['pine'], '2f2520': PAL['pine'], '2c2420': PAL['pine'],
    '7d4b33': PAL['vandyke'],   # Mittelbraun
    '94643f': PAL['beaver'],    # Ergebnissicherung
    'b98a5e': PAL['taupe'],     # Hellbraun, Linien
    'c8673f': PAL['vandyke'],   # Akzent auf hellem Grund
    'a4502c': '8B4303',         # Links und Seitenzahlen: Dark Bronze
    '6e7347': '8B4303',         # Wissen: Dark Bronze
    '3f4228': '8B4303', '8a8f5f': '8B4303',
    'f6ece3': PAL['whitecoffee'], 'fbf6f1': PAL['oldlace'],
    'ffcfae': PAL['whitecoffee'],  # Hervorhebung auf dunklem Grund
}
# Ampel- und Ja/Nein-Farben bleiben (sie tragen Bedeutung)
KEEP = {'8b4303', '70330d', 'fdd194', 'eca204',  # Wissen; Lernzielboxen Philippine Bronze, Operatoren Honey
        '5e9c4b', '5f9b4b', 'e3c241', 'e2c043', 'e08a2e', 'e08a3a', 'c5402f', 'c7473b', 'e3efdc', '3d6a2e', 'f4d3cf',
        '9a3329', 'eaf3e5', 'fbf5dc', 'fbeadb', 'f8e0dd', '2f5424', '8a2e25', 'ffffff', '000000'}
RGBA = {(200, 103, 63): (90, 61, 41), (91, 55, 38): (90, 61, 41), (74, 44, 30): (44, 38, 30), (60, 40, 30): (44, 38, 30),
        (110, 115, 71): (139, 67, 3), (164, 80, 44): (139, 67, 3), (122, 106, 96): (154, 134, 112)}

def _lab(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: ((c + .055) / 1.055) ** 2.4 if c > .04045 else c / 12.92
    r, g, b = f(r), f(g), f(b)
    x, y, z = (r * .4124 + g * .3576 + b * .1805) / .95047, r * .2126 + g * .7152 + b * .0722, (r * .0193 + g * .1192 + b * .9505) / 1.08883
    t = lambda v: v ** (1 / 3) if v > .008856 else 7.787 * v + 16 / 116
    return 116 * t(y) - 16, 500 * (t(x) - t(y)), 200 * (t(y) - t(z))
_USE = ['pine', 'beaver', 'whitecoffee', 'vandyke', 'bronze', 'taupe', 'oldlace']  # Coffee, Russet, Milk Chocolate nicht mehr
_PL = [(PAL[k], _lab(PAL[k])) for k in _USE] + [('8B4303', _lab('8B4303')), ('FFFFFF', _lab('FFFFFF'))]

def nearest(h):
    L = _lab(h)
    return min(_PL, key=lambda p: sum((a - b) ** 2 for a, b in zip(L, p[1])))[0]

def _hex(m):
    h = m.group(1).lower()
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    if h in KEEP: return m.group(0)
    return '#' + (FIX.get(h) or nearest(h)).lower()

def _rgba(m):
    c = tuple(int(x) for x in m.group(1).split(','))
    if c in RGBA: return f'rgba({",".join(map(str, RGBA[c]))},{m.group(2)})'
    return m.group(0)

# Schriftgrössen: auf eine kleine Reihe bringen (pt)
SIZES = {7: 7.5, 7.5: 7.5, 9: 9, 9.5: 9, 10: 10, 10.5: 10, 11: 11, 11.2: 11, 11.5: 11, 12: 12.5, 12.5: 12.5, 13: 12.5,
         14: 15, 15: 15, 16: 15, 18: 18, 20: 24, 21: 24, 22: 24, 23: 24, 24: 24, 25: 24, 26: 26, 27: 24, 30: 30}
def _fs(m):
    v = float(m.group(1))
    n = SIZES.get(v, v)
    return f'font-size:{n:g}pt'

def gestalte(html):
    keep = {}
    def hold(m):
        keep[len(keep)] = m.group(0); return f'\x00{len(keep) - 1}\x00'
    html = re.sub(r'<linearGradient id="wcg".*?</linearGradient>', hold, html, flags=re.S)  # Ampelverlauf
    html = re.sub(r'(?<![\w&])#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])', _hex, html)
    html = re.sub(r'rgba\((\d+,\s*\d+,\s*\d+),\s*([\d.]+)\)', _rgba, html)
    html = re.sub(r'font-size:\s*(\d+(?:\.\d+)?)pt', _fs, html)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m.group(1))], html)
