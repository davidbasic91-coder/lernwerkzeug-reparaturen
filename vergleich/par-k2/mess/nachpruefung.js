var fs = require('fs'), crypto = require('crypto'), path = require('path'), K = '/tmp/claude-0/s/181839736426/scratchpad/k2';
var sha = function (b) { return crypto.createHash('sha256').update(b).digest('hex'); };
var namen = ['lzk216-lernende','lzk216-planung','lzk210-lernende','lzk210-planung','modell','modell-original','wissen-ls206','zf-ls105','zf-ls204-lp','ls208-loesungen','ls208','ls105'];
var aus = {};
namen.forEach(function (n) {
  var o = fs.readFileSync(K + '/orig/' + n + '.html'), d = function (m, u) { var dir = K + '/dl/' + n + '/' + m + '/' + u; return fs.readFileSync(dir + '/' + fs.readdirSync(dir)[0]); };
  var a = d('neu', 'nach-aenderung'), a2 = d('vorher', 'nach-aenderung'), u = d('vorher', 'nach-rueckgaengig');
  var p = 0, m = Math.min(o.length, a.length); while (p < m && o[p] === a[p]) p++;
  var s = 0; while (s < m - p && o[o.length - 1 - s] === a[a.length - 1 - s]) s++;
  var j = JSON.parse(fs.readFileSync(K + '/ergebnis/' + n + '.json', 'utf8')), alt = j.schritte.aendern.altWort;
  var ent = o.slice(p, o.length - s).toString('utf8'), ein = a.slice(p, a.length - s).toString('utf8');
  // Wort in der Quelle: Bereich um die Abweichung herum, der mit «ZQprobe» endet bzw. beginnt (gemeinsame Buchstaben am Rand)
  var i0 = p; while (i0 > 0 && /[A-Za-zÄÖÜäöüéèàç]/.test(String.fromCharCode(o[i0 - 1]))) i0--;
  var i1 = o.length - s; while (i1 < o.length && /[A-Za-zÄÖÜäöüéèàç]/.test(String.fromCharCode(o[i1]))) i1++;
  var altQuelle = o.slice(i0, i1).toString('utf8'), neuQuelle = a.slice(i0, a.length - (o.length - i1)).toString('utf8');
  var rekon = Buffer.concat([o.slice(0, i0), Buffer.from('ZQprobe'), o.slice(i1)]);
  aus[n] = { wortInQuelle: altQuelle, wortAngezeigt: alt, ersetztDurch: neuQuelle, nurDiesesWortGeaendert: rekon.equals(a), laengeDiff: a.length - o.length, nachAenderungNeuGleichVorher: sha(a) === sha(a2), nachRueckgaengigGleichOriginal: sha(u) === sha(o), geaendertesWortBytePosition: i0 };
  var jj = j; jj.nachpruefung = aus[n]; fs.writeFileSync(K + '/ergebnis/' + n + '.json', JSON.stringify(jj, null, 1));
});
console.log(JSON.stringify(aus, null, 1));
