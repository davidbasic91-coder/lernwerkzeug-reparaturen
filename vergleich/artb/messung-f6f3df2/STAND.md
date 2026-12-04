# Messung «Original bearbeiten», Art b, Stand f6f3df2 (Lauf 04.12.2026)

Kennzeichen: [gemessen] = im Browser (headless Chrome, echte Eingaben über CDP Input.*) oder per Befehl gesehen; [gelesen] = im Code gesehen; [vermutet].

## Aufbau [gemessen]
- Worktree /tmp/claude-0/s/181839736426/scratchpad/wt-mess auf f6f3df2 (detached, Code unverändert). Bau: `/usr/bin/python3 -I bauen.py` -> neu/index.html, sha256 2bb832f62b38bf5d3eb2f091ff6ff6ca0f8c25905cdfdce949ee70fd33605559 (14222713 Bytes).
- neu/ per `cp -a` nach werkzeuge/site/neu, einspielen.html + profil.js nach werkzeuge/site/ (rsync fehlt). Server `/usr/bin/python3 -I werkzeuge/testserver.py 9731`.
- Testdateien: Arbeitskopie /tmp/claude-0/s/181839736426/scratchpad/artb-mess2/dateien/ (14 Dateien; zf-ls105-downloads = zf-ls105), `sha256sum -c` OK.
- Chrome 158 headless=new, Port 9631, Profile unter artb-mess2/profil/<name>. Skripte (Kopien, Ports angepasst): artb-mess2/mess/ (alle14.js Klopfen, lauf5.js Regel-5-Rundlauf mit OPFS-Handle, lib.js, cdp.js, cdp2.js).
- Zwischenfall: Beim Kopieren habe ich versehentlich /dev/null überschrieben (mv ... /dev/null) und sofort mit `mknod -m 666 /dev/null c 1 3` wiederhergestellt (ls -la: crw-rw-rw- 1,3). Kein Einfluss auf die Messung.

## Vorgaben der Leitung (Ergänzung zu Aufgabe 2)
- modell-folien: Folie 16 vollständig klopfen; am Ende «HTML herunterladen», sha gegen 899e8849a939fa17e8a45fbe9951c405e09a72519f7012f90bd9dccb5845d607, Datei nach messung-f6f3df2/modell-folien/dl-gesamt/.
- Zeitlimit: für den Klopf-Lauf modell-folien setze ich `timeout 14400` (4 h, mehr als das 3-fache von 3600 s); die Einzelschritte (Aufbau 4 Versuche, Warten auf Rahmen 10 s, Download 30 s) sind in alle14.js/lib.js nicht verkürzt.
