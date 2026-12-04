#!/bin/sh
# Test Lernzielketten LS 2.16 Planung + Lernende. Aufruf: sh test-ketten.sh a|b
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")"; P=$(pwd); V=$1; T=$P/lauf/ketten-$V; rm -rf "$T"; mkdir -p "$T"; cp -R "work/ketten/$V/LS 2.16/werkstatt/." "$T/"; cd "$T"
S(){ shasum -a 256 "$1" | cut -c1-16; }
kopien(){ ls | grep -c "lernwerkzeug-\|vor-neubau-"; }
for f in ls216_planung ls216_lernende; do
 echo "######## $f"
 echo "# Bau 1"; python3 $f.py | tail -1; B1=$(S $f.html); echo "sha $B1; Kopien $(kopien)"
 echo "# Gegenprobe: Bau ohne Änderung"; python3 $f.py >/dev/null; echo "sha gleich: $([ "$(S $f.html)" = "$B1" ] && echo ja || echo nein); Kopien $(kopien)"
 echo "# bearbeiten"; python3 -c "
p='$f.html';s=open(p,encoding='utf-8').read();i=s.index('<body');j=s.index('Blatt',i);open(p,'w',encoding='utf-8').write(s[:j]+'Blatx'+s[j+5:])"; cp $f.html bearb-$f.html
 echo "# Neubau über bearbeitete Datei"; python3 $f.py | cut -c1-260
 echo "sha gleich Bau 1: $([ "$(S $f.html)" = "$B1" ] && echo ja || echo nein); Kopien $(kopien)"
 K=$(ls | grep "^$f\.lernwerkzeug-" | head -1); if [ -n "$K" ]; then echo "Kopie $K byte-gleich mit bearbeiteter Fassung: $(cmp -s $K bearb-$f.html && echo JA || echo NEIN)"; else echo "Kopie: FEHLT"; fi
 echo "# neue Datei"; rm -f $f.html; n0=$(kopien); python3 $f.py >/dev/null; echo "Kopien $n0 -> $(kopien)"
done
