#!/bin/zsh
# mac-titel: Last-Regel (load1 < 16, sonst 60 s warten), dann ein Lauf. Aufruf: lauf.sh <skript> <args>
while :; do l=$(sysctl -n vm.loadavg | awk '{print $2}'); awk "BEGIN{exit !($l<16)}" && break; echo "load $l, warte 60s"; sleep 60; done
echo "=== $* $(date +%H:%M:%S) load $l"
export TITEL_TMP=/private/tmp/claude-501/s/383309756187/scratchpad/mac/b-titel-tmp TITEL_PORT=9880 TITEL_WEB=9881
export TITEL_DATEI=${TITEL_DATEI:-$TITEL_TMP/arbeit/lernbegleiter-ls107.html}
cd "${0:A:h}" && node "$@"
