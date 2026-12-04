#!/usr/bin/env python3
"""Wie messen.py, misst aber ALLE gesetzten Elemente (auch raw/Tabellen/Leisten).
Ausgabe je Element: Blatt | braucht | hat | Beginn."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright

JS = """() => {
  const out = [];
  const pages = [...document.querySelectorAll('.page')];
  pages.forEach((pg, i) => {
    const k = 210 / pg.getBoundingClientRect().height;
    pg.querySelectorAll('.el').forEach(el => {
      if (/\\b(hdr|band|foot|strip|alab)\\b/.test(el.className)) return;
      const was = el.style.height; el.style.height = 'auto';
      const need = el.getBoundingClientRect().height * k; el.style.height = was;
      const has = el.getBoundingClientRect().height * k;
      const t = (el.querySelector('.h')?.textContent || el.textContent).trim().replace(/\\s+/g,' ').slice(0,38);
      const top = (el.getBoundingClientRect().top - pg.getBoundingClientRect().top) * k;
      const flag = need > has + 0.3 ? 'ZU KLEIN' : (has - need > 4 ? 'luftig' : 'ok');
      out.push(`S${i+1} | braucht ${need.toFixed(1)} | hat ${has.toFixed(1)} | y ${top.toFixed(1)} | ${flag} | ${t}`);
    });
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
