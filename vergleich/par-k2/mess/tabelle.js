var fs = require('fs'), K = '/tmp/claude-0/s/181839736426/scratchpad/k2';
var namen = ['lzk216-lernende','lzk216-planung','lzk210-lernende','lzk210-planung','modell','modell-original','modell-folien','lernbegleiter-ls107','wissen-ls206','zf-ls105','zf-ls204-lp','ls208-loesungen','ls208','ls105'];
function lade(t) { try { return JSON.parse(fs.readFileSync(K + '/ergebnis/' + t + '.json', 'utf8')); } catch (e) { return null; } }
var z = ['| Datei | Bytes | sha vorher | sha nach Änderung (Datei) | = Download | Wort alt→neu | Meldung | neu geöffnet: ZQprobe sichtbar | Rückgängig-Klicks | sha nach Rückgängig (Datei) | Download nach Rückgängig | = Original | Konsolenfehler | bestanden |', '|' + new Array(15).join('---|')];
var zusammen = {};
namen.forEach(function (n) {
  var a = lade(n), v = lade(n + '-vorher'); if (!a) { z.push('| ' + n + ' | (kein Ergebnis) |'); return; }
  var S = a.schritte, sp = S.speichern1, no = S.neuOeffnen, r = v && v.schritte.rueckgaengig, sv = v && v.schritte.speichern1;
  var wort = S.aendern && S.aendern.gelungen ? '«' + (a.nachpruefung ? a.nachpruefung.wortInQuelle : S.aendern.altWort) + '»' + (a.nachpruefung && a.nachpruefung.wortInQuelle !== S.aendern.altWort ? ' (angezeigt «' + S.aendern.altWort + '», CSS-Grossschrift)' : '') + '→«ZQprobe»' : 'keine Änderung möglich (' + S.aendern.versuche + ' Versuche)';
  var meld = sp ? sp.meldung.join(' / ') : (S.aendern.meldungenAbgelehnt || []).slice(0, 1).join('');
  var neuSicht = no ? (no.ZQprobeSichtbar.sichtbar > 0 ? 'ja (' + no.ZQprobeSichtbar.sichtbar + 'x)' : 'NEIN') : '-';
  var undoNeu = S.undoNachNeuOeffnen ? (S.undoNachNeuOeffnen.moeglich ? 'möglich' : 'nach Neu-Öffnen: 0 möglich (Knopf gesperrt)') : '';
  var klicks = r ? r.klicks + ' (vorher-Lauf)' + (undoNeu ? '; ' + undoNeu : '') : '-';
  var konsole = (a.konsolenfehler || 0) + ' + ' + (v ? v.konsolenfehler || 0 : '?');
  var ok = !!(a.schritte.oeffnen && a.schritte.oeffnen.verbunden && a.schritte.oeffnen.dateiShaGleichOriginal && sp && a.nachpruefung && a.nachpruefung.nurDiesesWortGeaendert && S.download1 && S.download1.gleichDatei
    && /Originaldatei/.test(meld) && no && no.ZQprobeSichtbar.sichtbar > 0 && no.quelleGleichPlatte && no.gleichGespeichert && r && r.gleichOriginal && r.download && r.download.gleichOriginal && !a.konsolenfehler && !(v && v.konsolenfehler) && !a.abbruch && !(v && v.abbruch));
  zusammen[n] = ok;
  z.push('| ' + [n + '.html', a.bytes, '`' + a.shaOrig + '`', sp ? '`' + sp.datei.plattenSha + '`' : '-', S.download1 ? (S.download1.gleichDatei ? 'ja' : 'NEIN') : '-', wort, meld || '-', neuSicht, klicks, r ? '`' + r.plattenSha + '`' : '-', r && r.download ? '`' + (r.download.sha || '-') + '`' : '-', r ? (r.gleichOriginal && r.download && r.download.gleichOriginal ? 'ja (Datei und Download)' : 'NEIN') : '-', konsole, ok ? 'ja' : 'NEIN'].join(' | ') + ' |');
});
fs.writeFileSync(K + '/tabelle.md', '# Prüflauf «Direkt speichern» (Zweig nacht/par-k2)\n\n' + z.join('\n') + '\n\nHinweis: zf-ls105-downloads.html ist byte-gleich zu zf-ls105.html (gleiche sha), als Duplikat übersprungen.\n');
console.log(z.join('\n')); console.log(JSON.stringify(zusammen));
