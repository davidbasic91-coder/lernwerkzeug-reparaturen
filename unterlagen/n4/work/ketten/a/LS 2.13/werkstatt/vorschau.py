#!/usr/bin/env python3
"""Rendert jede PDF-Seite als PNG, damit die Blaetter angesehen werden koennen.

Aufruf:  python3 vorschau.py <datei.pdf> [zielordner]
"""
import sys, os
from pdf2image import convert_from_path

pdf = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "vorschau"
os.makedirs(out, exist_ok=True)
for i, im in enumerate(convert_from_path(pdf, dpi=110), 1):
    ziel = os.path.join(out, f"blatt_{i:02d}.png")
    im.save(ziel)
    print(ziel)
