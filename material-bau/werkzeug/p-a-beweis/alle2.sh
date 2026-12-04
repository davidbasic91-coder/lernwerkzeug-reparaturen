#!/bin/bash
# nacht-par-a: alle Browserbelege nacheinander
L=/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-a/pa-lauf; cd "$(dirname "$0")"
O=/tmp/claude-0/s/114070685768/scratchpad/arbeit/par-a/pa-lauf/dateien/modell.html
D=$L/dateien
run(){ for v in 1 2; do timeout 1200 node beweis.js "$@" > $L/lauf.tmp 2>&1; if [ $? -eq 0 ] && grep -q '"fehler":null' $L/lauf.tmp; then break; fi; echo "WIEDERHOLUNG $v $*" >> $L/alle2.log; done; cat $L/lauf.tmp >> $L/alle2.log; }
d1(){ node -e 'console.log(require("'$L'/erg/'$1'.json").d1)'; }
: > $L/alle2.log
run master.zeigen $O
run master.zeigen $D/M1.html B
run muster.ueberschreiben $D/M1.html; cp "$(d1 muster-ueberschreiben)" $D/U1.html
run muster.ueberschreiben $D/U1.html B
run muster.loesen $D/M1.html;    cp "$(d1 muster-loesen)" $D/L1.html
run muster.loesen $D/L1.html B
run muster.anwenden $D/M1.html;  cp "$(d1 muster-anwenden)" $D/A1.html
run muster.anwenden $D/A1.html B
run muster.zuruecksetzen $D/U1.html; cp "$(d1 muster-zuruecksetzen)" $D/Z1.html
run muster.zuruecksetzen $D/Z1.html B
run design.zeigen $O;            cp "$(d1 design-zeigen)" $D/DZ1.html
run design.zeigen $D/DZ1.html B
run design.anwenden $O;          cp "$(d1 design-anwenden)" $D/D1.html
run design.anwenden $D/D1.html B
run band:katalog:designs $O;     cp "$(d1 band-katalog-designs)" $D/K1.html
run band:katalog:designs $D/K1.html B
run design.entfernen $D/D1.html; cp "$(d1 design-entfernen)" $D/E1.html
run design.entfernen $D/E1.html B
run vorlagenpaket.zeigen $O;     cp "$(d1 vorlagenpaket-zeigen)" $D/P1.html
run vorlagenpaket.zeigen $D/P1.html B
run vorlagenpaket.anwenden $O;   cp "$(d1 vorlagenpaket-anwenden)" $D/P2.html
run vorlagenpaket.anwenden $D/P2.html B
run blattdesign.zeigen $O;       cp "$(d1 blattdesign-zeigen)" $D/BZ1.html
run blattdesign.zeigen $D/BZ1.html B
run blattdesign.anwenden $O;     cp "$(d1 blattdesign-anwenden)" $D/B1.html
run blattdesign.anwenden $D/B1.html B
run blattdesign.entfernen $D/B1.html; cp "$(d1 blattdesign-entfernen)" $D/BE1.html
run blattdesign.entfernen $D/BE1.html B
run seitenvorlage.zeigen $O;     cp "$(d1 seitenvorlage-zeigen)" $D/S1.html
run seitenvorlage.zeigen $D/S1.html B
run master.attribut $O;          cp "$(d1 master-attribut)" $D/MA1.html
run master.attribut $D/MA1.html B
run master.duplizieren $O;          cp "$(d1 master-duplizieren)" $D/MD1.html
run master.duplizieren $D/MD1.html B
run vorlagenpaket.kaesten $D/ls105.html; cp "$(d1 vorlagenpaket-kaesten)" $D/LK1.html
run vorlagenpaket.kaesten $D/LK1.html B
echo FERTIG >> $L/alle2.log
