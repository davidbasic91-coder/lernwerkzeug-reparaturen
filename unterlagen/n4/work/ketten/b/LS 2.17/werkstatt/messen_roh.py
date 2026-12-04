#!/usr/bin/env python3
"""Misst die benoetigte Hoehe aller Elemente mit Klasse 'raw' (Tabellen, Notizen) in mm.
Aufruf: python3 messen_roh.py <datei.html>"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright

JS = """() => {
  const out = [];
  const pages = [...document.querySelectorAll('.page')];
  document.querySelectorAll('.el.raw').forEach(el => {
    const n = pages.indexOf(el.closest('.page')) + 1;
    const was = el.style.height; el.style.height = 'auto';
    const need = el.getBoundingClientRect().height; el.style.height = was;
    const k = 210 / el.closest('.page').getBoundingClientRect().height;
    const t = el.textContent.trim().replace(/\\s+/g,' ').slice(0,30);
    out.push(`S${n} | braucht ${(need*k).toFixed(0)}mm | hat ${(el.getBoundingClientRect().height*k).toFixed(0)}mm | ${t}`);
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

asyncio.run(main(sys.argv[1]))
