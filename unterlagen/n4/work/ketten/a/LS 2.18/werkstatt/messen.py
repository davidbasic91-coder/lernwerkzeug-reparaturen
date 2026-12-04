#!/usr/bin/env python3
"""Misst je Kasten die benoetigte Hoehe in Millimetern.

Aufruf:  python3 messen.py <datei.html>
Ausgabe: eine Zeile je Kasten mit "braucht" (Inhalt) und "hat" (gesetzte Hoehe).
Damit werden die Hoehen in der Inhaltsdatei justiert: setze h = braucht + 1 bis 2 mm,
und gib allen Kaesten einer Reihe dieselbe Hoehe (das Maximum der Reihe).
"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright

JS = """() => {
  const out = [];
  const pages = [...document.querySelectorAll('.page')];
  document.querySelectorAll('.box,.gate,.stop').forEach(el => {
    const n = pages.indexOf(el.closest('.page')) + 1;
    const was = el.style.height; el.style.height = 'auto';
    const need = el.getBoundingClientRect().height; el.style.height = was;
    const t = (el.querySelector('.h')?.textContent || el.textContent).trim().slice(0,34);
    const px2mm = 210 / el.closest('.page').getBoundingClientRect().height;
    out.push(`S${n} | braucht ${(need*px2mm).toFixed(1)}mm | hat ${(el.getBoundingClientRect().height*px2mm).toFixed(1)}mm | ${t}`);
  });
  return out;
}"""


async def main(src):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={"width": 1123, "height": 794})
        await pg.goto(pathlib.Path(src).resolve().as_uri())
        await pg.wait_for_timeout(300)
        print("\n".join(await pg.evaluate(JS)))
        await b.close()


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
