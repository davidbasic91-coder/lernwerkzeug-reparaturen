#!/bin/sh
# Test Lernpfad (Gerüst + LS-2.08-Daten). Aufruf: sh test-lernpfad.sh a|b   (a = ohne Patch = rot erwartet, b = mit Patch = grün erwartet)
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")"; P=$(pwd); V=$1; T=$P/lauf/lernpfad-$V; rm -rf "$T"; mkdir -p "$T/out"
cp -R work/lernpfad/$V "$T/src"; O=$T/out
S(){ shasum -a 256 "$1" | cut -c1-16; }
kopien(){ ls $O | grep -c "lernwerkzeug-\|vor-neubau-"; }
bau(){ (cd $T/src && python3 build_lernpfad.py bau $O/d.html 2>&1 | tail -4; echo "exit=$?"); }
aendern(){ python3 - "$1" "$2" <<'PY'
import sys
p,w=sys.argv[1],sys.argv[2]; s=open(p,encoding='utf-8').read(); i=s.index('<body'); j=s.index('Seite',i); open(p,'w',encoding='utf-8').write(s[:j]+w+s[j+5:])
PY
}
echo "### 1 Bau 1"; bau; B1=$(S $O/d.html); echo "sha d.html $B1; Kopien: $(kopien)"
echo "### 2 Gegenprobe: Bau ohne Änderung (unbearbeitet -> keine Kopie)"; bau; echo "sha d.html $(S $O/d.html) (gleich Bau 1: $([ "$(S $O/d.html)" = "$B1" ] && echo ja || echo nein)); Kopien: $(kopien)"
echo "### 3 im «Lernwerkzeug» bearbeiten (Wort ändern)"; aendern $O/d.html SEITEX; cp $O/d.html $T/bearbeitet.html; aendern $O/d-loesungen.html SEITEZ; cp $O/d-loesungen.html $T/bearbeitet-l.html; echo "sha bearbeitet $(S $O/d.html)"
echo "### 4 Neubau über bearbeitete Datei"; bau; ls $O
echo "sha d.html nach Neubau $(S $O/d.html) (gleich Bau 1: $([ "$(S $O/d.html)" = "$B1" ] && echo ja || echo nein)); Kopien: $(kopien)"
K=$(ls $O | grep "^d\.lernwerkzeug-" | head -1)
if [ -n "$K" ]; then echo "Kopie $K byte-gleich mit bearbeiteter Fassung: $(cmp -s $O/$K $T/bearbeitet.html && echo JA || echo NEIN)"; else echo "Kopie d.lernwerkzeug-*.html: FEHLT"; fi
K2=$(ls $O | grep "^d-loesungen\.lernwerkzeug-" | head -1)
if [ -n "$K2" ]; then echo "Kopie $K2 byte-gleich mit bearbeiteter Lösungsdatei: $(cmp -s $O/$K2 $T/bearbeitet-l.html && echo JA || echo NEIN)"; else echo "Kopie d-loesungen.lernwerkzeug-*.html: FEHLT"; fi
echo "grep SEITEX in d.html neu: $(grep -c SEITEX $O/d.html)"
echo "### 5 nochmals bauen, ohne Änderung: keine weitere Kopie"; bau >/dev/null; echo "Kopien: $(kopien)"
echo "### 6 neue Datei (Zieldatei fehlt) = Neubau, keine Kopie"; rm -f $O/d.html; bau >/dev/null; echo "Kopien: $(kopien) (vorher gleich); d.html vorhanden: $([ -f $O/d.html ] && echo ja)"
echo "### 7 Datei ohne Kennzeichen (alter Bau)"; python3 - $O/d.html <<'PY'
import sys,re
p=sys.argv[1]; b=open(p,'rb').read(); b=re.sub(rb'<meta name="lw-gebaut"[^>]*>',b'',b,count=1); open(p,'wb').write(b)
PY
cp $O/d.html $T/ohne.html; n0=$(kopien); bau >/dev/null; echo "Kopien: $n0 -> $(kopien); Kopie der alten Datei byte-gleich: $(for f in $O/d.vor-neubau-*.html; do cmp -s $f $T/ohne.html && echo JA; done | head -1)"
echo "### 8 Studio-Fassung: bearbeitet, neu erzeugen"
(cd $T/src && python3 studio_fassung.py $O/d.html $O/d-studio.html 2>&1 | tail -1)
cp $O/d-studio.html $T/studio0.html; aendern $O/d-studio.html SEITEY; cp $O/d-studio.html $T/studio-bearb.html
(cd $T/src && python3 studio_fassung.py $O/d.html $O/d-studio.html 2>&1 | tail -2; echo "exit=$?")
K3=$(ls $O | grep "^d-studio\.lernwerkzeug-" | head -1)
if [ -n "$K3" ]; then echo "Studio-Kopie $K3 byte-gleich mit bearbeiteter Studio-Datei: $(cmp -s $O/$K3 $T/studio-bearb.html && echo JA || echo NEIN)"; else echo "Studio-Kopie: FEHLT"; fi
echo "### 9 check.py (Chrome-Pfad im Testexemplar ersetzt): erst bauen, dann Haupt-, Lösungs- und Studio-Datei bearbeiten, dann check.py nochmals"
sed "s#^CHROME = .*#CHROME = '/nicht/vorhanden'#" $T/src/check.py > $T/src/check_test.py
(cd $T/src && python3 check_test.py >/dev/null 2>&1)
H=$(ls $T/src/lernpfad-*-dossier.html | head -1); L=${H%.html}-loesungen.html; ST=${H%.html}-studio.html
echo "Dateien nach check 1: $(ls $T/src | grep -c 'dossier')"
aendern $H SEITEQ; cp $H $T/bearb2.html; aendern $L SEITEW; cp $L $T/bearb2-l.html
[ -f $ST ] && { aendern $ST SEITER; cp $ST $T/studio-bearb2.html; }
(cd $T/src && python3 check_test.py 2>&1 | grep -i "hinweis\|Error" | cut -c1-230)
echo "Kopien im Gerüstordner: $(ls $T/src | grep -c lernwerkzeug)"
echo "Haupt-Kopie byte-gleich: $(for f in $T/src/*dossier.lernwerkzeug-*.html; do cmp -s $f $T/bearb2.html && echo JA; done | head -1)"
echo "Lösungs-Kopie byte-gleich: $(for f in $T/src/*-loesungen.lernwerkzeug-*.html; do cmp -s $f $T/bearb2-l.html && echo JA; done | head -1)"
echo "Studio-Kopie byte-gleich: $(for f in $T/src/*-studio.lernwerkzeug-*.html; do cmp -s $f $T/studio-bearb2.html && echo JA; done | head -1)"
echo "Haupt-Datei nach check ohne SEITEQ: $(grep -c SEITEQ $H)"
