#!/usr/bin/env python3
"""Rendert eine Inhaltsdatei (HTML) zu einem druckfertigen A4-quer-PDF.

Aufruf:  python3 bauen.py <datei.html> <ziel.pdf>
Voraussetzung: playwright mit Chromium.
"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright


async def main(src, out):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page()
        await pg.goto(pathlib.Path(src).resolve().as_uri())
        await pg.wait_for_timeout(400)
        await pg.pdf(path=out, width="297mm", height="210mm", print_background=True,
                     margin={"top": "0", "bottom": "0", "left": "0", "right": "0"})
        await b.close()
    print(f"geschrieben: {out}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Aufruf: python3 bauen.py <datei.html> <ziel.pdf>")
    asyncio.run(main(sys.argv[1], sys.argv[2]))
