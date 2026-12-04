#!/usr/bin/env python3
"""Prueft eine Inhaltsdatei auf Textueberlauf, Seitenrand und Ueberlappung.

Aufruf:  python3 pruefen.py <datei.html>
Keine Ausgabe ausser der Schlusszeile heisst: alles sitzt im Kasten, auf der Seite,
und kein Element liegt ueber einem anderen.

Diese Pruefung MUSS vor dem Rendern fehlerfrei durchlaufen.

Die drei Pruefungen:
  UEBERLAUF   Inhalt ist hoeher als der Kasten, der Rest wird abgeschnitten.
  RAND        Element ragt ueber den Blattrand hinaus.
  UEBERDECKT  Zwei Elemente liegen uebereinander. Der gefaehrlichste Fall, weil
              das untere Element im PDF einfach verschwindet, ohne Fehlermeldung.
              Typische Ursachen: ein Kasten ohne gesetzte Hoehe (h=None) waechst
              in den naechsten hinein, oder eine Anschlusszunge liegt auf einem
              Kasten, der bis x=288 statt bis x=280 reicht.
"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright

JS = """() => {
  const bad = [];
  const pages = [...document.querySelectorAll('.page')];
  const label = el => (el.querySelector('.h')?.textContent || el.textContent)
                        .trim().replace(/\\s+/g,' ').slice(0,42) || el.className;

  pages.forEach((pg, i) => {
    const n = i + 1;
    const pr = pg.getBoundingClientRect();
    const k = 210 / pr.height;                 // Pixel zu Millimeter
    const els = [...pg.querySelectorAll('.el')];

    els.forEach(el => {
      if (el.scrollHeight > el.clientHeight + 2) {
        bad.push(`S${n} UEBERLAUF ${el.scrollHeight - el.clientHeight}px :: ${label(el)}`);
      }
      const r = el.getBoundingClientRect();
      if (r.bottom > pr.bottom - 1 || r.right > pr.right + 1) {
        bad.push(`S${n} RAND ueberschritten :: ${label(el)}`);
      }
    });

    // Ueberlappung: jedes Paar auf der Seite. Kopfzeile, Band und Fusszeile haben
    // ihre eigenen Zonen und werden nicht gegen den Rest geprueft. Gemeldet wird nur,
    // wenn BEIDE Elemente wirklich decken, also Flaeche oder Rahmen haben. Ein blosses
    // Textlabel (Reihenbeschriftung, Pfeilbeschriftung) ist transparent und verdeckt
    // nichts, auch wenn sein Kasten rechnerisch ueber einem anderen liegt.
    const zone = el => el.classList.contains('hdr') || el.classList.contains('band')
                    || el.classList.contains('foot');
    const deckend = el => {
      const c = getComputedStyle(el);
      const bg = c.backgroundColor || '';
      const opak = bg && bg !== 'transparent'
                   && !/rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0\s*\)/.test(bg);
      const rahmen = ['Top','Right','Bottom','Left']
        .some(k => parseFloat(c['border' + k + 'Width']) > 0.2);
      return opak || rahmen;
    };
    const box = els.filter(e => !zone(e) && deckend(e))
                   .map(e => ({el: e, r: e.getBoundingClientRect()}));
    for (let a = 0; a < box.length; a++) {
      for (let b = a + 1; b < box.length; b++) {
        const A = box[a].r, B = box[b].r;
        const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
        const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
        if (ox * k > 0.8 && oy * k > 0.8) {
          // verschachtelte Elemente sind kein Befund
          if (box[a].el.contains(box[b].el) || box[b].el.contains(box[a].el)) continue;
          bad.push(`S${n} UEBERDECKT ${(ox*k).toFixed(1)}x${(oy*k).toFixed(1)}mm :: `
                 + `"${label(box[a].el)}" liegt auf "${label(box[b].el)}"`);
        }
      }
    }
  });
  return bad;
}"""


async def befunde(src):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={"width": 1123, "height": 794})
        await pg.goto(pathlib.Path(src).resolve().as_uri())
        await pg.wait_for_timeout(300)
        bad = await pg.evaluate(JS)
        await b.close()
    return bad


if __name__ == "__main__":
    bad = asyncio.run(befunde(sys.argv[1]))
    for line in bad:
        print(line)
    print(f"--- Pruefung fertig, {len(bad)} Befunde ---")
    sys.exit(1 if bad else 0)
