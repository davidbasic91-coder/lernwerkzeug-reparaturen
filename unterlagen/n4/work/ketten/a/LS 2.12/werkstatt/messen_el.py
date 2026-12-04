import sys, asyncio, pathlib
from playwright.async_api import async_playwright
JS = """() => {
  const out = [];
  [...document.querySelectorAll('.page')].forEach((pg, i) => {
    const k = 210 / pg.getBoundingClientRect().height;
    pg.querySelectorAll('.el').forEach(el => {
      const t = el.querySelector('table.tbl');
      const inner = t ? t.getBoundingClientRect().height : (el.classList.contains('note') ? el.scrollHeight : 0);
      if (!inner) return;
      out.push(`S${i+1} | braucht ${(inner*k).toFixed(1)}mm | hat ${(el.getBoundingClientRect().height*k).toFixed(1)}mm | ${el.textContent.trim().slice(0,30)}`);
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
