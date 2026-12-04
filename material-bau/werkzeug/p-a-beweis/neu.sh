#!/bin/bash
# nacht-par-a: Belege für stil.tabelle/liste/kopfFuss/folie/Kasten (Regel 6), je bis 4 Versuche
L=/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-a/pa-lauf; cd "$(dirname "$0")"; D=$L/dateien; O=$D/modell.html
d1(){ node -e 'console.log(require("'$L'/erg/'$1'.json").d1)'; }
run(){ for v in 1 2 3 4; do rm -rf $L/profil/$(echo "$1" | sed 's/[^a-z0-9]\+/-/gi')*; timeout 1200 node beweis.js "$@" > $L/lauf.tmp 2>&1; if [ $? -eq 0 ] && grep -q '"fehler":null' $L/lauf.tmp; then break; fi; echo "WIEDERHOLUNG3 $v $*" >> $L/neu.log; done; cat $L/lauf.tmp >> $L/neu.log; }
: > $L/neu.log
run vorlagenpaket.stil $O; cp "$(d1 vorlagenpaket-stil)" $D/PS1.html; run vorlagenpaket.stil $D/PS1.html B
run vorlagenpaket.anwenden $O; cp "$(d1 vorlagenpaket-anwenden)" $D/P2.html; run vorlagenpaket.anwenden $D/P2.html B
run blattdesign.kaesten $D/w206.html; cp "$(d1 blattdesign-kaesten)" $D/BK1.html; run blattdesign.kaesten $D/BK1.html B
run vorlagenpaket.kaesten $D/w206.html; cp "$(d1 vorlagenpaket-kaesten)" $D/LK1.html; run vorlagenpaket.kaesten $D/LK1.html B
echo FERTIG >> $L/neu.log
