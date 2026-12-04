#!/bin/sh
# Test Lernpfad LS 2.06 (älteres Gerüst, nur build_lernpfad.py). Aufruf: sh test-ls206.sh a|b
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")"; P=$(pwd); V=$1; T=$P/lauf/ls206-$V; rm -rf "$T"; mkdir -p "$T"; cp -R data-ls206 "$T/src"; cp work/ls206/$V/*.py "$T/src/"; O=$T/out; mkdir -p $O
S(){ shasum -a 256 "$1" | cut -c1-16; }
kopien(){ ls $O | grep -c "lernwerkzeug-\|vor-neubau-"; }
bau(){ (cd $T/src && python3 build_lernpfad.py bau $O/d.html 2>&1 | tail -3; echo "exit=$?"); }
aendern(){ python3 - "$1" <<'PY'
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read(); i=s.index('<body'); j=s.index('Seite',i); open(p,'w',encoding='utf-8').write(s[:j]+'SEITEX'+s[j+5:])
PY
}
echo "### Bau 1"; bau; B1=$(S $O/d.html); echo "sha $B1 Kopien $(kopien)"
echo "### Gegenprobe: Bau ohne Änderung"; bau >/dev/null; echo "sha gleich: $([ "$(S $O/d.html)" = "$B1" ] && echo ja || echo nein); Kopien $(kopien)"
echo "### bearbeiten + Neubau"; aendern $O/d.html; cp $O/d.html $T/bearb.html; bau
echo "sha nach Neubau gleich Bau 1: $([ "$(S $O/d.html)" = "$B1" ] && echo ja || echo nein); Kopien $(kopien)"
K=$(ls $O | grep "^d\.lernwerkzeug-" | head -1); if [ -n "$K" ]; then echo "Kopie $K byte-gleich mit bearbeiteter Fassung: $(cmp -s $O/$K $T/bearb.html && echo JA || echo NEIN)"; else echo "Kopie: FEHLT"; fi
echo "### neue Datei"; rm -f $O/d.html; bau >/dev/null; echo "Kopien $(kopien)"
