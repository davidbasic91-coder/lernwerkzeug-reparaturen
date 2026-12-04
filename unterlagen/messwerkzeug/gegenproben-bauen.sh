#!/bin/sh
# Baut die Gegenprobe-Kopie von neu/index.html nach skripte/band-abc/neu-gegenprobe/ (neu/ bleibt unverändert; sha vorher/nachher wird ausgegeben).
# Vier absichtliche Fehler (jeweils eine Zeile in der Kopie, kommentiert mit GEGENPROBE):
#  a) text.tief   : Aktion wirft einen Fehler                       -> Soll C
#  b) text.hoch   : Aktion tut nichts und meldet nichts             -> Soll C
#  c) text.durchgestrichen : gesperrt mit Grundtext (aktiv() liefert Text) -> Soll B
#  d1) text.unterstrichen : Rückgängig dieses Schritts verliert das letzte Zeichen der Quelle -> Soll «Datei beschädigt»
#  d2) text.kursiv : tut das Richtige, aber jeder spätere Download weicht ab (Leerzeichen am Ende der Quelle) -> Soll «Datei beschädigt» (Eingrenzung findet text.kursiv)
set -e
WT="$(cd "$(dirname "$0")/../.." && pwd)"
ZIEL="$WT/skripte/band-abc/neu-gegenprobe"
echo "neu/index.html sha VORHER:  $(shasum -a 256 "$WT/neu/index.html" | cut -d' ' -f1)"
rm -rf "$ZIEL"; mkdir -p "$ZIEL"
for d in lib material schriften; do ln -s "$WT/neu/$d" "$ZIEL/$d"; done
python3 -I - "$WT/neu/index.html" "$ZIEL/index.html" <<'PY'
import sys
s=open(sys.argv[1],encoding='utf8').read()
def ers(a,b):
    global s
    assert s.count(a)==1,('Anker nicht genau einmal',a[:60],s.count(a))
    s=s.replace(a,b)
ers("function def(id, aktiv, tun, mehr) { BEF[id] = { aktiv: aktiv, tun: tun };",
 "function def(id, aktiv, tun, mehr) {\n"
 "    /* GEGENPROBE a */ if (id === 'text.tief') tun = function () { throw new Error('GEGENPROBE a: absichtlicher Fehler'); };\n"
 "    /* GEGENPROBE b */ if (id === 'text.hoch') tun = function () { return true; };\n"
 "    /* GEGENPROBE c */ if (id === 'text.durchgestrichen') aktiv = function () { return 'GEGENPROBE c: Dieser Knopf ist absichtlich gesperrt, weil er ein Test ist.'; };\n"
 "    /* GEGENPROBE d2 */ if (id === 'text.kursiv') { var tun0 = tun; tun = function (a) { window.__gpD = true; return tun0(a); }; }\n"
 "    BEF[id] = { aktiv: aktiv, tun: tun };")
ers("    nach.push(e); S.anhang = null;\n    var qAlt = S.wahl ? S.wahl.q : 0;\n    var altA = S.a;\n    neueQuelle(src);",
 "    nach.push(e); S.anhang = null;\n    var qAlt = S.wahl ? S.wahl.q : 0;\n    var altA = S.a;\n    /* GEGENPROBE d1 */ if (rueck && e.titel === 'Unterstrichen') src = src.slice(0, -1);\n    neueQuelle(src);")
ers("  function herunterladenJetzt() {\n    var t =",
 "  function herunterladenJetzt() {\n    /* GEGENPROBE d2 */ if (window.__gpD && S.src.slice(-1) !== ' ') S.src += ' ';\n    var t =")
open(sys.argv[2],'w',encoding='utf8').write(s)
PY
echo "neu/index.html sha NACHHER: $(shasum -a 256 "$WT/neu/index.html" | cut -d' ' -f1)"
echo "Kopie: $ZIEL/index.html sha $(shasum -a 256 "$ZIEL/index.html" | cut -d' ' -f1)"
echo "Zeilen neu in der Kopie: $(diff "$WT/neu/index.html" "$ZIEL/index.html" | grep -c '^>' || true)"
