#!/bin/sh
# Q-01: Baut und lässt alle Testreihen laufen. Eine Zeile je Reihe, am Schluss GRÜN oder ROT. Exitcode ≠ 0 bei Fehler.
# Aufruf: sh werkzeuge/q01/alle-tests.sh [--ohne-bau]     (aus dem Projektordner oder mit absolutem Pfad)
# Nichts wird installiert, kein npx. Detailausgabe jeder Reihe: Ordner $LOG (Vorgabe: Scratch unter /tmp, wird überschrieben).
W="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$W" || exit 1
LOG="${LW_Q01_LOG:-${TMPDIR:-/tmp}/lw-q01-log}"; mkdir -p "$LOG" || exit 1
FEHLER=0; N=0

zeile() { # name status detail
  printf '%-44s %-5s %s\n' "$1" "$2" "$3"
}
lauf() { # name befehl...
  name="$1"; shift
  N=$((N+1))
  if "$@" >"$LOG/$name.log" 2>&1; then
    z=$(grep -Eo '[0-9]+ ?(Prüfungen|Pruefungen|bestanden|ok|Vergleiche)' "$LOG/$name.log" | tail -1)
    [ -z "$z" ] && z=$(tail -1 "$LOG/$name.log" | cut -c1-70)
    zeile "$name" "OK" "$z"
  else
    FEHLER=$((FEHLER+1))
    zeile "$name" "FEHLER" "siehe $LOG/$name.log: $(tail -1 "$LOG/$name.log" | cut -c1-70)"
  fi
}

if [ "$1" != "--ohne-bau" ]; then lauf "bau (sh pruefen.sh)" sh pruefen.sh; fi
for t in material-bau/werkzeug/test-*.js; do
  lauf "$(basename "$t" .js)" node "$t"
done
# Task 7.1: Dialog beim Öffnen einer HTML-Datei im echten Chrome (CDP, kein playwright); test-ho-umbruch-echt.js läuft schon über die Schleife oben
lauf "browser-ho (Dialog HTML-Datei)" node werkzeuge/q01/browser-ho.js
lauf "invarianten selbsttest" node werkzeuge/gold/invarianten.js selbsttest
lauf "gold SHA256SUMS" sh -c 'cd werkzeuge/gold && if command -v sha256sum >/dev/null 2>&1; then sha256sum -c SHA256SUMS; else shasum -a 256 -c SHA256SUMS; fi'
lauf "rundgang-liste = REIHENFOLGE.json" node werkzeuge/q01/liste-pruefen.js

echo "----"
if [ "$FEHLER" -eq 0 ]; then echo "GRÜN: $N Reihen, 0 Fehler"; exit 0; fi
echo "ROT: $FEHLER von $N Reihen fehlgeschlagen"; exit 1
