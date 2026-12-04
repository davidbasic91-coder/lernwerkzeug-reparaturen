#!/usr/bin/env python3
"""Misst alle .el (ausser Kopf, Band, Fuss, Zungen) mit Inhaltshoehe: braucht (scrollHeight) und hat."""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
JS = """() => {
  const out = [];
  const pages = [...document.querySelectorAll('.page')];
  pages.forEach((pg, i) => {
    const k = 210 / pg.getBoundingClientRect().height;
    pg.querySelectorAll('.el').forEach(el => {
      const c = el.classList;
      if (c.contains('hdr')||c.contains('band')||c.contains('foot')||c.contains('strip')||c.contains('alab')) return;
      const has = el.getBoundingClientRect().height * k;
      const was = el.style.height; el.style.height = 'auto';
      const need = el.getBoundingClientRect().height * k; el.style.height = was;
      const t = (el.querySelector('.h')?.textContent || el.textContent).trim().replace(/\\s+/g,' ').slice(0,30);
      out.push(`S${i+1} | ${c.value.replace('el ','').padEnd(8)} | braucht ${need.toFixed(1)} | hat ${has.toFixed(1)} | ${t}`);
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
