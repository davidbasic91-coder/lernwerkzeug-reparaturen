#!/usr/bin/env python3
"""Wie messen.py, aber fuer ALLE Elemente mit gesetzter Hoehe (auch Tabellen/raw)."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
JS = """() => {
  const out = [];
  const pages = [...document.querySelectorAll('.page')];
  document.querySelectorAll('.el').forEach(el => {
    if (/\\b(hdr|band|foot|strip)\\b/.test(el.className) || !el.style.height) return;
    const n = pages.indexOf(el.closest('.page')) + 1;
    const k = 210 / el.closest('.page').getBoundingClientRect().height;
    const was = el.style.height; el.style.height = 'auto';
    const need = el.getBoundingClientRect().height * k; el.style.height = was;
    const hat = el.getBoundingClientRect().height * k;
    const t = (el.querySelector('.h')?.textContent || el.textContent).trim().replace(/\\s+/g,' ').slice(0,34);
    out.push(`S${n} | braucht ${need.toFixed(1)}mm | hat ${hat.toFixed(1)}mm | ${need>hat+0.2?'ZU KLEIN':''} | ${t}`);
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
