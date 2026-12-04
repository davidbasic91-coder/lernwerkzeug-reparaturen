#!/bin/sh
# Test Modelllektion Merkmal 9 (bauen.py, wie bau.sh: python3.11 -I). Aufruf: sh test-modell.sh a|b
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")"; P=$(pwd); V=$1; T=$P/lauf/modell-$V; rm -rf "$T"; mkdir -p "$T"; cp -R work/modell/$V/. "$T/"
F=$T/Modelllektion_Merkmal9_Planung.html
S(){ shasum -a 256 "$1" | cut -c1-16; }
kopien(){ ls $T | grep -c "lernwerkzeug-\|vor-neubau-"; }
bau(){ (cd $T/bau && python3.11 -I bauen.py 2>&1 | tail -3; echo "exit=$?"); }
aendern(){ python3 - "$1" <<'PY'
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read(); i=s.index('<body'); j=s.index('Merkmal',i); open(p,'w',encoding='utf-8').write(s[:j]+'MerkmalX'+s[j+7:])
PY
}
echo "### Bau 1"; bau; B1=$(S $F); echo "sha $B1 Kopien $(kopien)"
echo "### Gegenprobe: Bau ohne Änderung"; bau >/dev/null; echo "sha gleich: $([ "$(S $F)" = "$B1" ] && echo ja || echo nein); Kopien $(kopien)"
echo "### bearbeiten + Neubau"; aendern $F; cp $F $T/bearb.html; bau
echo "sha nach Neubau gleich Bau 1: $([ "$(S $F)" = "$B1" ] && echo ja || echo nein); Kopien $(kopien)"
K=$(ls $T | grep "lernwerkzeug-" | head -1); if [ -n "$K" ]; then echo "Kopie $K byte-gleich mit bearbeiteter Fassung: $(cmp -s $T/$K $T/bearb.html && echo JA || echo NEIN)"; else echo "Kopie: FEHLT"; fi
echo "### bestehende, schon bearbeitete HTML ohne Kennzeichen (so liegt sie bei David)"; python3 - $F <<'PY'
import sys,re
p=sys.argv[1]; b=open(p,'rb').read(); b=re.sub(rb'<meta name="lw-gebaut"[^>]*>',b'',b,count=1); b=b.replace(b'Merkmal',b'MerkmalY',1); open(p,'wb').write(b)
PY
cp $F $T/ohne.html; n0=$(kopien); bau >/dev/null; echo "Kopien $n0 -> $(kopien); Kopie byte-gleich mit alter Datei: $(for f in $T/*vor-neubau-*.html; do cmp -s $f $T/ohne.html && echo JA; done | head -1)"
echo "### bau.sh: Neubau über bearbeitete Datei (set -e, Chrome-Teil im Test ersetzt)"; aendern $F; cp $F $T/bearb3.html
sed 's#^CH=.*#CH=/nicht/vorhanden#' $T/bau/bau.sh > $T/bau/bau_test.sh; (cd $T/bau && zsh bau_test.sh 2>&1 | grep -i "hinweis\|ok " | cut -c1-200)
echo "Kopien $(kopien); neueste Kopie byte-gleich mit bearb3: $(for f in $T/*lernwerkzeug-*.html; do cmp -s $f $T/bearb3.html && echo JA; done | head -1)"
