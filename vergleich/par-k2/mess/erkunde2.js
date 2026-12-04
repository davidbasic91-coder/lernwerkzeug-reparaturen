var C = require('./cdp.js'), fs = require('fs');
(async function () {
  var b = await C.starte('/tmp/claude-0/s/181839736426/scratchpad/k2/profil/erkunde', 9611);
  var p = b.seite; console.log(b.version);
  await p.cdp('Page.enable'); await p.cdp('Runtime.enable');
  await p.cdp('Page.navigate', { url: 'http://localhost:9311/neu/index.html' });
  await C.schlafe(5000);
  var r = await p.cdp('Runtime.evaluate', { expression: '(async function(){var w=await navigator.storage.getDirectory(); var h=await w.getFileHandle("probe.txt",{create:true}); var s=await h.createWritable(); await s.write("hallo-opfs-probe"); await s.close(); return "ok"})()', awaitPromise: true, returnByValue: true });
  console.log(JSON.stringify(r.result));
  b.ende();
})();
