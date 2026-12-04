var C = require('./cdp.js');
(async function () {
  var b = await C.starte('/tmp/claude-0/s/181839736426/scratchpad/k2/profil/erkunde', 9611, '');
  await b.cdp('Page.enable'); await b.cdp('Runtime.enable');
  await b.cdp('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
  await b.cdp('Page.navigate', { url: 'http://localhost:9311/neu/index.html' });
  await C.schlafe(6000);
  async function ev(e) { var r = await b.cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'FEHLER ' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description) : r.result.value; }
  console.log(await ev('JSON.stringify({sec: isSecureContext, top: window.self===window.top, howeb: !!(LW.hoWeb), moeglich: LW.hoWeb && LW.hoWeb.moeglich(), pick: typeof showOpenFilePicker, befehl: !!LW.befehle["import.html"]})'));
  console.log(await ev('JSON.stringify(Array.from(document.querySelectorAll("button,[role=button],input")).slice(0,40).map(function(b){var r=b.getBoundingClientRect();return [b.tagName,b.textContent.trim().slice(0,30),b.getAttribute("aria-label"),b.getAttribute("data-knopf"),b.className.slice(0,40),Math.round(r.x),Math.round(r.y)]}))'));
  b.ende();
})();
