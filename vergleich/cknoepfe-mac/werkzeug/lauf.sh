#!/bin/bash
# lauf.sh <muster>: alle Gruppenpläne nacheinander, je ein Chrome, nur bei load1 < 16
T=/private/tmp/claude-501/s/383309756187/scratchpad/mac/b-ckbeleg-tmp
cd $T/sonde
for p in $T/plaene/g/$1*.json; do n=$(basename $p .json)
  [ -s $T/erg/g/$n.json ] && grep -q '"ende"' $T/erg/g/$n.json && continue
  while [ $(sysctl -n vm.loadavg | awk '{print int($2)}') -ge 16 ]; do echo "last hoch, warte"; sleep 60; done
  EM_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" timeout 600 node sonde2.js $p $T/erg/g/$n.json > $T/erg/g/$n.log 2>&1
  echo "$n exit $?"
done
echo FERTIG
