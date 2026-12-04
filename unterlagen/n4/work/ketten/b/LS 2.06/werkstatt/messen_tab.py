#!/usr/bin/env python3
"""Misst alle Elemente mit data-n (natuerliche Hoehe in mm) und schreibt hoehen.json."""
import sys, asyncio, pathlib, json
from playwright.async_api import async_playwright
JS = """() => {
  const out = {};
  document.querySelectorAll('[data-n]').forEach(el => {
    const pg = el.closest('.page');
    const k = 210 / pg.getBoundingClientRect().height;
    out[el.dataset.n] = +(el.getBoundingClientRect().height * k).toFixed(1);
  });
  return out;
}"""
async def main(src, ziel):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={"width": 1123, "height": 794})
        await pg.goto(pathlib.Path(src).resolve().as_uri())
        await pg.wait_for_timeout(300)
        r = await pg.evaluate(JS)
        await b.close()
    json.dump(r, open(ziel, "w"), indent=1, ensure_ascii=False)
    for k, v in r.items():
        print(f"{k}: braucht {v} mm")
if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
