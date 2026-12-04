#!/bin/sh
# Fährt alle 14 verschiedenen Dateien, je Modus «neu» und «vorher». zf-ls105-downloads.html ist byte-gleich zu zf-ls105.html (Duplikat, übersprungen).
K=/tmp/claude-0/s/181839736426/scratchpad/k2
for n in lzk216-lernende lzk216-planung lzk210-lernende lzk210-planung modell modell-original modell-folien lernbegleiter-ls107 wissen-ls206 zf-ls105 zf-ls204-lp ls208-loesungen ls208 ls105; do
  for m in neu vorher; do
    echo "== $n $m $(date +%T)" >> $K/alle.log
    timeout 900 node $K/mess/lauf.js $n $m > $K/log-run-$n-$m.out 2>&1; echo "   exit $?" >> $K/alle.log
    pkill -9 -f "remote-debugging-port=9611" 2>/dev/null; sleep 1
  done
done
echo "ALLE FERTIG $(date +%T)" >> $K/alle.log
