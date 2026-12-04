#!/bin/bash
# nacht-par-a: fehlende Fälle des Laufs nachholen (je bis 4 Versuche; Lastprobleme)
L=/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-a/pa-lauf; cd "$(dirname "$0")"; D=$L/dateien; O=$D/modell.html
d1(){ node -e 'console.log(require("'$L'/erg/'$1'.json").d1)'; }
run(){ for v in 1 2 3 4; do timeout 1200 node beweis.js "$@" > $L/lauf.tmp 2>&1; if [ $? -eq 0 ] && grep -q '"fehler":null' $L/lauf.tmp; then break; fi; echo "WIEDERHOLUNG2 $v $*" >> $L/rest.log; done; cat $L/lauf.tmp >> $L/rest.log; }
: > $L/rest.log
run muster.anwenden $D/M1.html; cp "$(d1 muster-anwenden)" $D/A1.html
cp "$(d1 design-zeigen)" $D/DZ1.html; run design.zeigen $D/DZ1.html B
cp "$(d1 design-anwenden)" $D/D1.html; run design.entfernen $D/D1.html; cp "$(d1 design-entfernen)" $D/E1.html; run design.entfernen $D/E1.html B
cp "$(d1 blattdesign-zeigen)" $D/BZ1.html; run blattdesign.zeigen $D/BZ1.html B
cp "$(d1 blattdesign-anwenden)" $D/B1.html; run blattdesign.entfernen $D/B1.html; cp "$(d1 blattdesign-entfernen)" $D/BE1.html; run blattdesign.entfernen $D/BE1.html B
run seitenvorlage.zeigen $O
run vorlagenpaket.kaesten $D/w206.html; cp "$(d1 vorlagenpaket-kaesten)" $D/LK1.html; run vorlagenpaket.kaesten $D/LK1.html B
echo FERTIG >> $L/rest.log
