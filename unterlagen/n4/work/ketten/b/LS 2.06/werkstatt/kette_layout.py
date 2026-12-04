# -*- coding: utf-8 -*-
"""Gemeinsames Layout-Gerüst für die Poster einer Lernsituation."""
import re

from kette_grafik import ico

PAL = {
    "praev": ("#8A7645", "#F4EEDF", "#6B5B33"),
    "a":     ("#2E6F9E", "#E6F0F8", "#1C4A6B"),
    "b":     ("#1F7A70", "#E1F0EE", "#12554E"),
    "c":     ("#4C8B3F", "#E9F3E5", "#2F5B26"),
    "d":     ("#C0761E", "#FBEFDF", "#8A5312"),
    "e":     ("#A8402F", "#F9E8E4", "#78281B"),
    "f":     ("#6B4E9E", "#EDE7F7", "#48336C"),
    "grau":  ("#767676", "#F0F0F0", "#4A4A4A"),
}

CSS = """
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; }
html, body { margin:0; padding:0; }
body { font-family: Carlito, Calibri, "DejaVu Sans", sans-serif; color:#1c1c1c;
       -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { position:relative; width:297mm; height:210mm; overflow:hidden;
        page-break-after: always; background:#fff; }
.page:last-child { page-break-after: auto; }
svg.wires { position:absolute; left:0; top:0; width:297mm; height:210mm; }
.el { position:absolute; }

.hdr { left:0; top:0; width:297mm; height:12mm; background:var(--bg);
       border-bottom:0.8mm solid var(--ln); }
.hdr .t { position:absolute; left:9mm; top:2.4mm; font-size:14pt; font-weight:700; color:var(--dk); }
.hdr .s { position:absolute; left:9mm; top:7.8mm; font-size:8pt; color:var(--dk); opacity:.85; }
.hdr .n { position:absolute; right:9mm; top:3.4mm; font-size:9pt; font-weight:700; color:var(--dk); }

.band { left:9mm; top:14.5mm; width:279mm; height:9mm; background:#F4EEDF;
        border:0.35mm solid #C9B98E; border-radius:1.5mm; padding:1.6mm 3mm;
        font-size:8.4pt; color:#6B5B33; }
.band b { color:#5A4A26; }

.foot { left:9mm; top:200mm; width:279mm; font-size:6.8pt; color:#8a8a8a; }
.foot .r { position:absolute; right:0; top:0; }

.box, .gate { border-radius:2mm; background:#fff; overflow:hidden; }
.box { border:0.5mm solid var(--ln); }
.gate { border:0.9mm solid #1c1c1c; }
.box > .cap, .gate > .cap { color:#fff; padding:1.4mm 2.4mm 1.6mm 2.4mm;
              display:flex; gap:2.2mm; align-items:center; }
.box > .cap { background:var(--ln); }
.gate > .cap { background:#1c1c1c; }
.box > .cap .k, .gate > .cap .k { font-size:7.2pt; text-transform:uppercase;
              letter-spacing:.35pt; opacity:.9; }
.gate > .cap .k { opacity:.85; }
.box > .cap .h, .gate > .cap .h { font-size:12pt; font-weight:700; line-height:1.15;
              margin-top:.3mm; }
.box > .bd, .gate > .bd { padding:2.4mm 2.8mm; font-size:10pt; line-height:1.33; }
.box > .bd p { margin:0 0 1.6mm 0; }
.box > .bd p:last-child { margin-bottom:0; }
.box > .bd ul { margin:0 0 1.6mm 0; padding-left:3.8mm; }
.box > .bd li { margin-bottom:.5mm; }
.lbl { font-weight:700; color:var(--dk); }
.dia { margin:0 2.8mm 2.4mm 2.8mm; }
.take { margin:2.4mm 2.8mm 2.6mm 2.8mm; background:var(--bg); border-left:1mm solid var(--ln);
        padding:1.8mm 2.5mm; font-size:9.4pt; line-height:1.3; }
.take b { color:var(--dk); }

.oval { border:0.7mm solid var(--ln); border-radius:9mm; background:var(--bg);
        display:flex; align-items:center; justify-content:center; text-align:center;
        font-size:11.5pt; font-weight:700; color:var(--dk); padding:2mm 3mm; line-height:1.2; }

.stop { border:0.5mm dashed var(--ln); border-radius:2mm; background:var(--bg);
        padding:2.4mm 2.8mm; font-size:9.4pt; line-height:1.3; color:var(--dk); }
.stop > b:first-child { display:block; font-size:10.2pt; margin-bottom:.8mm; }

.tag { font-size:9pt; line-height:1.2; color:#333; background:#fff;
       border:0.35mm solid #999; border-radius:1.2mm; padding:.9mm 1.6mm; }
.tag b { color:#000; }

.jump { font-size:9.2pt; line-height:1.28; background:#fff; border:0.4mm dashed var(--ln);
        border-radius:1.2mm; padding:1.2mm 1.8mm; color:var(--dk); }
.jump b { display:block; }

.alab { font-size:8.6pt; font-weight:700; color:#1c1c1c; line-height:1.15; }
.strip { display:flex; align-items:center; justify-content:center; text-align:center;
         writing-mode:vertical-rl; background:var(--bg); border:0.4mm solid var(--ln);
         color:var(--dk); font-size:9.4pt; font-weight:700; letter-spacing:.2pt; }
.strip.l { border-radius:0 2mm 2mm 0; transform:rotate(180deg); }
.strip.r { border-radius:2mm 0 0 2mm; }
.tbl { width:100%; border-collapse:collapse; font-size:7.4pt; }
.tbl th { background:var(--ln); color:#fff; text-align:left; padding:1.1mm 1.6mm; font-weight:700; }
.tbl td { border-bottom:0.25mm solid #d5d5d5; padding:1.1mm 1.6mm; vertical-align:top; }
.tbl tr:nth-child(even) td { background:#fafafa; }
"""

ARROW_DEFS = """
<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.2" markerHeight="4.2"
          orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#1c1c1c"/></marker>
  <marker id="ahg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.2" markerHeight="4.2"
          orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#8a8a8a"/></marker>
  <!-- ahs: kleine Spitze fuer die Minidiagramme. Der grosse Marker (#ah) ist auf die
       Seitenpfeile ausgelegt und wird in einer Diagramm-viewBox so gross, dass er den
       Text ueberdeckt. In kette_grafik.py wird darum immer #ahs verwendet. -->
  <marker id="ahs" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="1.8" markerHeight="1.8"
          orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke"/></marker>
</defs>
"""


class Page:
    """Ein Blatt. Band- und Fusszeilentext werden EINMAL je Inhaltsdatei gesetzt:

        Page.BAND = "<b>Rahmen um alles: ...</b> ..."   # HTML, ohne den Rahmen-Div
        Page.FOOT_L = "LS 1.01 · Titel · HK a1"
        Page.FOOT_R = "BFS Basel · FaBe EFZ"

    Die Vorgabewerte gehoeren zur Referenz-Lernsituation 2.01. Wer sie nicht setzt,
    baut jede andere Lernsituation mit dem Praeventionsband der LS 2.01 aus. Einzelne
    Blaetter koennen mit band_text=... ein abweichendes Band tragen.
    """

    BAND = ("<b>Rahmen um alles: Prävention.</b> "
            "Informieren, einbeziehen, Schwierigkeiten früh ansprechen, einander zuhören. "
            "In einem angstfreien Klima lassen sich Konflikte früh und ohne Gesichtsverlust "
            "klären.")
    FOOT_L = ("LS 2.01 · Konflikte erkennen und konstruktive Konfliktlösungsstrategien "
              "anwenden · HK a5")
    FOOT_R = "BFS Basel · FaBe EFZ"

    # Kastentitel im Klartext -> (Iconname, Diagrammfunktion oder None)
    REG = {}

    def __init__(self, key, title, subtitle, num, total, band=True, band_text=None):
        ln, bg, dk = PAL[key]
        self.vars = f"--ln:{ln};--bg:{bg};--dk:{dk};"
        self.key, self.title, self.subtitle = key, title, subtitle
        self.num, self.total, self.band = num, total, band
        self.band_text = band_text
        self.els, self.wires = [], []

    # ---------- Elemente ----------
    def el(self, cls, x, y, w, h, inner, key=None, extra=""):
        ln, bg, dk = PAL[key or self.key]
        v = f"--ln:{ln};--bg:{bg};--dk:{dk};"
        hh = f"height:{h}mm;" if h else ""
        self.els.append(
            f'<div class="el {cls}" style="left:{x}mm;top:{y}mm;width:{w}mm;{hh}{v}{extra}">{inner}</div>')

    @staticmethod
    def _cap(kicker, head, icon):
        ic = ico(icon) if icon else ""
        return (f'<div class="cap">{ic}<div><div class="k">{kicker}</div>'
                f'<div class="h">{head}</div></div></div>')

    def _inner(self, kicker, head, body, w, icon, dia, ln, dk):
        """Kopf und Rumpf eines Kastens, Icon und Diagramm aus REG ergaenzt."""
        ri, rd = self.REG.get(re.sub(r"<[^>]+>|&shy;", "", head), (None, None))
        if dia is None and rd is not None:
            dia = rd(w - 5.6, ln, dk)
        inner = self._cap(kicker, head, icon or ri) + f'<div class="bd">{body}</div>'
        return inner + (f'<div class="dia">{dia}</div>' if dia else "")

    def box(self, x, y, w, h, kicker, head, body, take=None, key=None, icon=None, dia=None):
        ln, bg, dk = PAL[key or self.key]
        inner = self._inner(kicker, head, body, w, icon, dia, ln, dk)
        if take:
            inner += f'<div class="take"><b>Sie nehmen mit:</b> {take}</div>'
        self.el("box", x, y, w, h, inner, key)

    def gate(self, x, y, w, h, kicker, head, body, icon="weiche", dia=None, take=None):
        inner = self._inner(kicker, head, body, w, icon, dia, "#1c1c1c", "#1c1c1c")
        if take:
            inner += (f'<div class="take" style="border-left-color:#1c1c1c;background:#EEE;">'
                      f'<b style="color:#1c1c1c;">Sie nehmen mit:</b> {take}</div>')
        self.el("gate", x, y, w, h, inner)

    def oval(self, x, y, w, h, text, key=None):
        self.el("oval", x, y, w, h, text, key)

    def stop(self, x, y, w, h, head, body, key="grau"):
        self.el("stop", x, y, w, h, f"<b>{head}</b>{body}", key)

    def jump(self, x, y, w, text, key=None):
        self.el("jump", x, y, w, None, text, key)

    def tag(self, x, y, w, text):
        self.el("tag", x, y, w, None, text)

    def raw(self, x, y, w, h, html, key=None, extra=""):
        self.el("", x, y, w, h, html, key, extra)

    def strips(self, prev=None, nxt=None, prev_key=None, nxt_key=None):
        """Anschlusszungen links und rechts."""
        if prev:
            self.el("strip", 0, 26, 13, 170, prev, prev_key,
                    "border-radius:0 2mm 2mm 0;border-left:none;")
        if nxt:
            self.el("strip r", 284, 26, 13, 170, nxt, nxt_key, "border-right:none;")

    # ---------- Linien ----------
    def line(self, pts, label=None, lx=None, ly=None, lw=20, dashed=False, grey=False,
             start_arrow=False, end_arrow=True):
        d = " ".join(("M" if i == 0 else "L") + f" {p[0]} {p[1]}" for i, p in enumerate(pts))
        col = "#8a8a8a" if grey else "#1c1c1c"
        mk = "ahg" if grey else "ah"
        a = f' marker-end="url(#{mk})"' if end_arrow else ""
        a += f' marker-start="url(#{mk})"' if start_arrow else ""
        da = ' stroke-dasharray="2 1.4"' if dashed else ""
        self.wires.append(
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="0.7"{da}{a}/>')
        if label:
            self.els.append(
                f'<div class="el alab" style="left:{lx}mm;top:{ly}mm;width:{lw}mm;'
                f'text-align:center;">{label}</div>')

    def html(self):
        hdr = (f'<div class="el hdr" style="{self.vars}"><div class="t">{self.title}</div>'
               f'<div class="s">{self.subtitle}</div>'
               f'<div class="n">Blatt {self.num} von {self.total}</div></div>')
        band = (f'<div class="el band">{self.band_text or self.BAND}</div>'
                ) if self.band else ""
        foot = (f'<div class="el foot">{self.FOOT_L}'
                f'<span class="r">{self.FOOT_R}</span></div>')
        svg = (f'<svg class="wires" viewBox="0 0 297 210" preserveAspectRatio="none">'
               f'{ARROW_DEFS}{"".join(self.wires)}</svg>')
        return (f'<div class="page" style="{self.vars}">{svg}{hdr}{band}'
                f'{"".join(self.els)}{foot}</div>')


def document(pages, css_extra=""):
    body = "".join(p.html() for p in pages)
    return ("<!doctype html><html lang='de'><head><meta charset='utf-8'>"
            f"<style>{CSS}{css_extra}</style></head><body>{body}</body></html>")


def schreibe(pfad, html, werkzeug="lernzielkette-bauen"):
    """Schreibt html mit Kennzeichen «lw-gebaut». Wurde die Zieldatei seit dem letzten Bau im Lernwerkzeug bearbeitet,
    wird sie vorher als *.lernwerkzeug-<zeit>.html daneben gesichert (Meldung im Log), dann überschrieben."""
    import lw_gebaut
    lw_gebaut.schreibe(pfad, html, werkzeug)
