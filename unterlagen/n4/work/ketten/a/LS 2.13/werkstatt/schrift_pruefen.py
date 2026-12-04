#!/usr/bin/env python3
"""Prueft, ob Chromium die Schrift Carlito wirklich sieht.

Das Blattraster ist auf die Metrik von Carlito kalibriert. Fehlt die Schrift, faellt
Chromium wortlos auf eine breitere zurueck und die Kaesten laufen ueber, ohne dass die
Ursache sichtbar wird. Darum vor Etappe 4 einmal aufrufen:

    python3 schrift_pruefen.py

Exitcode 0 = Carlito aktiv, 1 = fehlt (oder playwright/Chromium fehlt).
"""
import sys, asyncio

async def main():
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        print("playwright fehlt - Etappe 4 ist hier nicht baubar.")
        return 1
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        breiten = await page.evaluate("""() => {
            const s = document.createElement('span');
            document.body.appendChild(s);
            s.textContent = 'Handlungskompetenz';
            const messen = (f) => { s.style.font = '40px ' + f; return s.offsetWidth; };
            const r = { carlito: messen('Carlito'), calibri: messen('Calibri'),
                        fallback: messen('nicht-vorhanden-xyz') };
            s.remove();
            return r;
        }""")
        await browser.close()
    if breiten["carlito"] != breiten["fallback"]:
        print("Carlito aktiv - Blattraster passt.")
        return 0
    if breiten["calibri"] != breiten["fallback"]:
        print("Carlito FEHLT, aber Calibri ist da - Raster passt weitgehend, Restueberlaeufe moeglich.")
        return 1
    print("Carlito FEHLT und Calibri auch. Chromium rendert eine breitere Ersatzschrift,")
    print("die Kaesten laufen ueber. Die vier TTF aus github.com/google/fonts/tree/main/ofl/carlito")
    print("nach ~/Library/Fonts (macOS) bzw. ~/.local/share/fonts (Linux) legen.")
    return 1

sys.exit(asyncio.run(main()))
