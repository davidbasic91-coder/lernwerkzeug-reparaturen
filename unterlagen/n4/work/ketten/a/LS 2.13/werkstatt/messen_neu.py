#!/usr/bin/env python3
"""Werkstattkopie: misst jedes Element mit data-k (braucht-Hoehe in mm) und schreibt hoehen_*.json.
Aufruf: python3 messen_neu.py <html> <json>"""
import sys, asyncio, pathlib, json, math
from playwright.async_api import async_playwright
JS = """() => {
  const out = {};
  document.querySelectorAll('[data-k]').forEach(el => {
    const was = el.style.height; el.style.height = 'auto';
    const need = el.getBoundingClientRect().height; el.style.height = was;
    const px2mm = 210 / el.closest('.page').getBoundingClientRect().height;
    out[el.dataset.k] = need * px2mm;
  });
  return out;
}"""
async def main(src, js):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={"width": 1123, "height": 794})
        await pg.goto(pathlib.Path(src).resolve().as_uri())
        await pg.wait_for_timeout(300)
        r = await pg.evaluate(JS)
        await b.close()
    old = json.load(open(js)) if pathlib.Path(js).exists() else {}
    new = {k: math.ceil(v * 2) / 2 + 1.5 for k, v in r.items()}
    for k in sorted(new): print(f"{k:8s} braucht {r[k]:6.1f}  -> h {new[k]:6.1f}   (bisher {old.get(k)})")
    json.dump(new, open(js, "w"), indent=0)
if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
