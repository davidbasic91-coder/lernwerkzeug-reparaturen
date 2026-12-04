#!/usr/bin/env python3
"""Check whether the Studio imports a finished Lernpfad dossier HTML completely.

    python3 import_probe.py <dossier.html> [--arbeitsordner DIR]

Calls the Studio's own tools (read and call only, nothing in the Studio folder is changed):
  - werkzeuge/tor_dossier.py   import + export + page comparison (pass / fail)
  - werkzeuge/probe_dossier.py --json   top-level element count (extra line, never decisive)
Block counts are read from the .bsdoc the real import wrote into the working folder.

Exit code: 0 = imported completely, 1 = not completely, 2 = technical error.

Safety: no Studio service is started, STUDIO_ABLAGE and STUDIO_SICHERUNG point into the working folder, PYTHONDONTWRITEBYTECODE=1 and -B are set,
every output goes below --arbeitsordner (default: ./_test/import_probe). tor_dossier opens a short-lived HTTP server
on 127.0.0.1 with a free port (>= 49152) for the Chrome print and closes it at the end.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

# --- configuration (environment variables win over these defaults) ---------------------------------------------------
BAU = pathlib.Path(os.environ.get("STUDIO_BAU_ORDNER", "/Users/davidbasic/Bau/Basic Skills App"))
WERKZEUGE = pathlib.Path(os.environ.get("STUDIO_WERKZEUGE", str(BAU / "05 App" / "studio" / "werkzeuge")))
PYTHON = pathlib.Path(os.environ.get("STUDIO_PYTHON", str(BAU / ".venv" / "bin" / "python")))
TIMEOUT_S = 900


class Technisch(Exception):
    """Technical error: exit code 2."""


def _umgebung(ablage: pathlib.Path | None = None) -> dict:
    """Minimal environment: the user's STUDIO_* variables are not passed on; both folders point below the working folder."""
    env = {k: os.environ[k] for k in ("PATH", "HOME", "LANG", "LC_ALL", "TMPDIR") if k in os.environ}
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    if ablage is not None:      # second safety net: should any library ask for the document folder, it gets a test folder
        env["STUDIO_ABLAGE"] = str(ablage / "ablage")
        env["STUDIO_SICHERUNG"] = str(ablage / "sicherung")
    return env


def _pruefe_werkzeuge() -> tuple[pathlib.Path, pathlib.Path]:
    tor, probe = WERKZEUGE / "tor_dossier.py", WERKZEUGE / "probe_dossier.py"
    fehlt = [str(p) for p in (tor, probe, PYTHON) if not p.is_file()]
    if fehlt:
        raise Technisch("Studio-Werkzeuge nicht gefunden: " + "; ".join(fehlt)
                        + ". Pfad per Umgebungsvariable STUDIO_WERKZEUGE (Ordner) und STUDIO_PYTHON (Python) setzen.")
    return tor, probe


def _starte(args: list[str], cwd: pathlib.Path) -> subprocess.CompletedProcess:
    try:
        return subprocess.run([str(PYTHON), "-B", *args], cwd=cwd, env=_umgebung(cwd), capture_output=True, text=True,
                              timeout=TIMEOUT_S)
    except subprocess.TimeoutExpired:
        raise Technisch(f"Zeitüberschreitung nach {TIMEOUT_S} s: {pathlib.Path(args[0]).name}")
    except OSError as e:
        raise Technisch(f"Werkzeug nicht startbar: {e}")


def _zaehle_bloecke(bsdoc: pathlib.Path) -> dict:
    doc = json.loads(bsdoc.read_text(encoding="utf-8"))
    gesamt = legacy = 0
    seiten_legacy = 0
    for seite in doc.get("seiten", []):
        l_seite = 0

        def gehe(o):
            nonlocal gesamt, legacy, l_seite
            if isinstance(o, dict):
                if "art" in o and "id" in o and o is not seite:
                    gesamt += 1
                    if o["art"] == "html_legacy":
                        legacy += 1
                        l_seite += 1
                for v in o.values():
                    gehe(v)
            elif isinstance(o, list):
                for v in o:
                    gehe(v)
        gehe(seite)
        seiten_legacy += 1 if l_seite else 0
    return {"seiten": len(doc.get("seiten", [])), "bloecke": gesamt, "legacy": legacy, "seiten_legacy": seiten_legacy}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Prüft, ob das Studio ein Dossier-HTML vollständig importiert.")
    ap.add_argument("html", help="Dossier-HTML (wird nur gelesen)")
    ap.add_argument("--arbeitsordner", help="Ordner für alle Ausgaben (Vorgabe: ./_test/import_probe)")
    a = ap.parse_args(argv)
    t0 = time.monotonic()
    try:
        html = pathlib.Path(a.html).resolve()
        if not html.is_file():
            raise Technisch(f"Dossier nicht gefunden: {html}")
        tor, probe = _pruefe_werkzeuge()
        basis = pathlib.Path(a.arbeitsordner or pathlib.Path.cwd() / "_test" / "import_probe").resolve()
        if BAU.resolve() in (basis, *basis.parents):
            raise Technisch(f"Arbeitsordner liegt im Studio-Ordner, abgelehnt: {basis}")
        lauf = basis / "lauf"
        if lauf.exists():
            shutil.rmtree(lauf)                 # only the subfolder this script owns
        lauf.mkdir(parents=True)

        r = _starte([str(tor), str(html), "--ausgabe", str(lauf / "tor")], cwd=lauf)
        (lauf / "tor.txt").write_text(r.stdout + r.stderr, encoding="utf-8")
        if r.returncode not in (0, 1):
            letzte = (r.stdout + r.stderr).strip().splitlines()[-1:] or ["(keine Ausgabe)"]
            raise Technisch(f"tor_dossier.py endete mit Code {r.returncode}: {letzte[0][:300]}")
        m = re.search(r"Soll aus dem Original-HTML: (\d+) Seiten", r.stdout)
        erwartet = int(m.group(1)) if m else None
        bsdocs = sorted((lauf / "tor" / "import").glob("*.bsdoc"))
        z = _zaehle_bloecke(bsdocs[0]) if bsdocs else None
        importiert = z["seiten"] if z else 0

        probe_zeile = "Probe (oberste Elemente im HTML): nicht verfügbar"
        pj = lauf / "probe.json"
        rp = _starte([str(probe), str(html), "--ziel", str(lauf / "probe"), "--json", str(pj)], cwd=lauf)
        if rp.returncode == 0 and pj.is_file():
            o = json.loads(pj.read_text(encoding="utf-8"))["messung"]["oberste"]
            probe_zeile = (f"Probe (oberste Elemente im HTML): {o['alle']}, davon starr {o['legacy']}, "
                           f"Seiten mit starren Bausteinen {o['seiten_mit_legacy']}")

        vollstaendig = r.returncode == 0 and erwartet is not None and importiert == erwartet
        print(f"Dossier: {html}")
        print(f"Ergebnis: {'bestanden' if vollstaendig else 'nicht bestanden'}")
        print(f"Seiten importiert: {importiert} von {erwartet if erwartet is not None else '?'} erwartet")
        if z:
            anteil = 100 * z["legacy"] / z["bloecke"] if z["bloecke"] else 0
            print(f"Bausteine: {z['bloecke']}")
            print(f"Starre Bausteine (html_legacy): {z['legacy']} ({anteil:.1f} %)")
            print(f"Seiten mit starren Bausteinen: {z['seiten_legacy']}")
        else:
            print("Bausteine: nicht gezählt (Import ergab kein Dokument)")
        print(probe_zeile)
        schluss = [x for x in r.stdout.strip().splitlines() if x.strip()][-1:] or [""]
        print(f"tor_dossier: {schluss[0]}")
        print(f"Protokoll: {lauf / 'tor.txt'}   Dauer: {time.monotonic() - t0:.0f} s")
        return 0 if vollstaendig else 1
    except Technisch as e:
        print(f"Technischer Fehler: {e}")
        return 2


if __name__ == "__main__":
    sys.exit(main())
