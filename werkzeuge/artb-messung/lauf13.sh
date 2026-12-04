#!/bin/sh
# nacht-artb: alle 13 Dateien nacheinander (alle Stellen abklopfen, Rundlauf je Gruppe, Gegenprobe Art a mit dem n1b-Wort)
cd "$(dirname "$0")"
while pgrep -f "artb13.js zf-ls105 nr:" >/dev/null; do sleep 5; done
gp() { case "$1" in
 lernbegleiter-ls107) echo "q|Übersicht";; ls208-loesungen) echo "q|Lösungen zum ";; ls208) echo "q|Ethische Prinzipien";;
 lzk210-lernende|lzk216-lernende|lzk216-planung) echo "q|weiter auf Blatt 2";; lzk210-planung) echo "q|vier Medienarten";;
 modell-original) echo "q|Merkmal 9 nach Hilbert Meyer";; wissen-ls206) echo "q| Soziale Kontakte und Beziehungen";;
 zf-ls105) echo "q|c2: Die betreuten Personen";; zf-ls204-lp) echo "q|LS 2.04 — Menschenrechte";; *) echo "";; esac; }
for f in zf-ls105 lernbegleiter-ls107 ls105 zf-ls204-lp ls208-loesungen ls208 lzk210-lernende lzk210-planung lzk216-lernende lzk216-planung modell-folien modell-original wissen-ls206; do
  echo "== $f alle $(date +%T)"; timeout 3000 node alle13.js $f > logs/alle-$f.log 2>&1; echo "rc=$? $(grep ZUSAMMEN logs/alle-$f.log | cut -c1-300)"
  if [ "$f" != zf-ls105 ]; then echo "== $f rundlauf $(date +%T)"; timeout 1500 node artb13.js $f > logs/artb13-$f.log 2>&1; echo "rc=$?"; fi
  g=$(gp $f); if [ -n "$g" ]; then echo "== $f gegenprobe $(date +%T)"; timeout 600 node artb13.js $f "$g" > logs/gegen-$f.log 2>&1; echo "rc=$?"; fi
done
echo FERTIG $(date +%T)
