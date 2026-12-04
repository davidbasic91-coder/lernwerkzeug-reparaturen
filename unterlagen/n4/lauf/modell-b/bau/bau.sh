#!/bin/zsh
# build HTML, check pagination, print PDF, render page images
set -e
DIR="${0:A:h}"; cd "$DIR"
python3.11 -I bauen.py "$@"   # bearbeitete HTML wird vor dem Überschreiben als *.lernwerkzeug-<zeit>.html gesichert
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
F="${DIR:h}/Modelllektion_Merkmal9_Planung.html"
"$CH" --headless=new --disable-gpu --virtual-time-budget=8000 --dump-dom "file://$F" 2>/dev/null > dom.html
grep -o '<body[^>]*>' dom.html
"$CH" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="${F:r}.pdf" "file://$F" 2>/dev/null
pdfinfo "${F:r}.pdf" | grep -E "Pages|Page size"
rm -rf png && mkdir png && pdftoppm -r 60 -png "${F:r}.pdf" png/s
