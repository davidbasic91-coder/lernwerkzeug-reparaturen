#!/bin/sh
cd "$(dirname "$0")"
while pgrep -f "artb13.js modell-folien" >/dev/null; do sleep 5; done
node fett.js zf-ls105 "Lektionen" > logs/fett-zf-ls105-lektionen.log 2>&1
for f in zf-ls105 lernbegleiter-ls107 ls105 zf-ls204-lp ls208-loesungen ls208 lzk210-lernende lzk210-planung lzk216-lernende lzk216-planung modell-original wissen-ls206; do
  echo "== $f alle $(date +%T)"; timeout 5400 node alle13.js $f > logs/alle-$f.log 2>&1; echo "rc=$?"
  [ "$f" != zf-ls105 ] && { echo "== $f rundlauf $(date +%T)"; timeout 3600 node artb13.js $f > logs/artb13-$f.log 2>&1; echo "rc=$?"; }
done
echo FERTIG $(date +%T)
