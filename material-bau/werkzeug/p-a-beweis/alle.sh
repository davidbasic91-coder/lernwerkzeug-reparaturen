#!/bin/bash
# nacht-par-a: alle Browserbelege nacheinander
cd /private/tmp/claude-501/s/158647620193/scratchpad/nacht/pa-lauf
O=/private/tmp/claude-501/s/158647620193/scratchpad/nacht/m1b/dateien/modell.html
D=$PWD/dateien
run(){ timeout 400 node beweis.js "$@" >> alle.log 2>&1 || echo "ABBRUCH $*" >> alle.log; }
d1(){ node -e 'console.log(require("./erg/'$1'.json").d1)'; }
: > alle.log
run master.dialog $O;            cp "$(d1 master-dialog)" $D/M1.html
run master.dialog $D/M1.html B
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
echo FERTIG >> alle.log
