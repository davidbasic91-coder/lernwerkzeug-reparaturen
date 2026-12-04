#!/usr/bin/env python3
"""Misst je Tabelle (.tbl) die benoetigte Hoehe in mm und die kleinste Schriftgroesse."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
JS = """() => {
  const out = [];
  const pages = [...document.querySelectorAll('.page')];
  document.querySelectorAll('.tbl').forEach(t => {
    const pg = t.closest('.page'); const n = pages.indexOf(pg) + 1;
    const k = 210 / pg.getBoundingClientRect().height;
    const host = t.closest('.el');
    const fs = Math.min(...[...t.querySelectorAll('th,td')].map(c => parseFloat(getComputedStyle(c).fontSize)));
    out.push(`S${n} | Tabelle braucht ${(t.getBoundingClientRect().height*k).toFixed(1)}mm | Element hat ${(host.getBoundingClientRect().height*k).toFixed(1)}mm | kleinste Schrift ${(fs*0.75).toFixed(1)}pt | y ${(host.getBoundingClientRect().top - pg.getBoundingClientRect().top)*k}`);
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
