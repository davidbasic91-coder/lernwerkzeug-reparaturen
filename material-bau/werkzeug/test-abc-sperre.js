/* test-abc-sperre.js (Reparatur abc): Gesperrte Objekte werden nicht verändert.
   Teil 1: Jeder Knopf der Werkzeug-Kontextreiter (LW.BAND_O.kontext, 14e-band-kontext.js), der ein gesperrtes Objekt ändern würde, trägt «sperrbar»
   und zeigt bei gesperrtem Objekt den Grund (LW.bandHilfen.sperrGrund). Knöpfe, die nichts ändern (Duplizieren, Sperren, Stil kopieren …), bleiben bedienbar.
   Teil 2: Die Befehle selbst (LW.fuehreAus, O.reihenfolge …) verändern ein gesperrtes Objekt nicht und melden den Grund.
   Misst im ECHTEN Chrome mit der gebauten neu/index.html. Aufruf: python3 -I bauen.py && node material-bau/werkzeug/test-abc-sperre.js
   NICHT geprüft: Klick auf den grauen Knopf in der echten Oberfläche; Eingaben in gesperrten Textrahmen (Tippen) und Tabellenknöpfe (kein Objekt gewählt). */
var fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), http = require('http');
var P = path.resolve(__dirname, '..', '..'), fehler = 0, ok = 0;
function pruefe(n, b) { if (b) ok++; else { fehler++; console.log('FEHLER: ' + n); } }
function gleich(n, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); pruefe(n + (x === y ? '' : '\n ist:  ' + x + '\n soll: ' + y), x === y); }
function schlafe(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function httpHol(port, p) { return new Promise(function (res, rej) { var rq = http.request({ host: '127.0.0.1', port: port, path: p, method: 'GET' }, function (a) { var t = ''; a.setEncoding('utf8'); a.on('data', function (c) { t += c; }); a.on('end', function () { res(t); }); }); rq.on('error', rej); rq.end(); }); }
function findeChrome() {
  var l = [process.env.LW_CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'].filter(Boolean);
  for (var i = 0; i < l.length; i++) try { if (fs.statSync(l[i]).isFile()) return l[i]; } catch (e) { /* weiter */ }
  return null;
}
async function lauf() {
  var exe = findeChrome();
  if (!exe) { console.log('ROT: nicht gemessen – kein Chrome gefunden (LW_CHROME setzen)'); process.exit(1); }
  var eigen = !process.env.LW_PROFIL, dir = eigen ? fs.mkdtempSync(path.join(os.tmpdir(), 'lw-m01-')) : process.env.LW_PROFIL, port0 = parseInt(process.env.LW_CDP_PORT || '0', 10) || 0;
  if (!eigen) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  var kind = cp.spawn(exe, ['--headless=new', '--remote-debugging-port=' + port0, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--use-mock-keychain', '--password-store=basic', 'about:blank'], { stdio: 'ignore', detached: true });
  var ws = null;
  function zu() { try { if (ws) ws.close(); } catch (e) { /* egal */ } try { process.kill(-kind.pid, 'SIGKILL'); } catch (e) { try { kind.kill('SIGKILL'); } catch (e2) { /* weg */ } } if (eigen) try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* egal */ } }
  process.on('exit', zu);
  var port = 0, t0 = Date.now();
  while (!port) {
    if (Date.now() - t0 > 20000) throw new Error('DevToolsActivePort nach 20 s nicht da');
    try { port = parseInt(fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0], 10) || 0; } catch (e) { /* noch nicht */ }
    if (!port && port0) { try { await httpHol(port0, '/json/version'); port = port0; } catch (e) { /* noch nicht */ } }
    if (!port) await schlafe(25);
  }
  var info = null;
  for (var v = 0; v < 80 && !info; v++) { try { info = JSON.parse(await httpHol(port, '/json/list')).filter(function (x) { return x.type === 'page'; })[0]; } catch (e) { /* noch nicht */ } if (!info) await schlafe(100); }
  ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.addEventListener('open', res); ws.addEventListener('error', function () { rej(new Error('WebSocket gescheitert')); }); });
  var nr = 0, offen = {};
  ws.addEventListener('message', function (ev) { var m = JSON.parse(String(ev.data)); if (m.id && offen[m.id]) { var o = offen[m.id]; delete offen[m.id]; if (m.error) o.rej(new Error(m.error.message)); else o.res(m.result); } });
  var cdp = function (m, p) { return new Promise(function (res, rej) { var id = ++nr; offen[id] = { res: res, rej: rej }; ws.send(JSON.stringify({ id: id, method: m, params: p || {} })); }); };
  var aus = async function (x) { var r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('Browser: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text)); return r.result.value; };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Page.navigate', { url: 'file://' + path.join(P, 'neu', 'index.html') });
  var bereit = false;
  for (var i = 0; i < 400 && !bereit; i++) { await schlafe(100); try { bereit = await aus('!!(window.LW&&LW.BAND_O&&LW.BAND_O.kontext&&document.readyState==="complete")'); } catch (e) { /* noch nicht */ } }
  if (!bereit) { console.log('ROT: nicht gemessen – Werkzeug lud nicht'); process.exit(1); }
  /* alle Einträge mit Befehl (b) in den Kontextreitern einsammeln, je Reiter */
  var eintraege = await aus('(function(){var out=[];function geh(x,reiter){if(!x||typeof x!=="object")return;if(typeof x.b==="string"&&x.kurz){out.push({b:x.b,kurz:x.kurz,reiter:reiter,sperrbar:x.sperrbar||null});}' +
    'if(Array.isArray(x))x.forEach(function(y){geh(y,reiter)});else Object.keys(x).forEach(function(k){if(typeof x[k]==="object")geh(x[k],reiter)})}' +
    '(LW.BAND_O.kontext||[]).forEach(function(rt){geh(rt,rt.id||rt.name)});return out})()');
  function von(b) { return eintraege.filter(function (e) { return e.b === b; }); }
  /* Teil 1: ändernde Knöpfe -> in JEDEM Reiter, in dem sie vorkommen, sperrbar */
  var aendernd = ['form.eigenschaften', 'rahmen.gestalten', 'rahmen.stil-einfuegen', 'rahmen.stil-entfernen', 'kette.verknuepfen', 'kette.trennen', 'ausrichten.zeigen', 'umfluss.zeigen',
    'rahmen.autofit-text', 'objekt.vorn', 'objekt.vor', 'objekt.zurueck', 'objekt.hinten', 'objekt.gruppieren', 'objekt.gruppe-aufheben', 'objekt.lage', 'ausrichten.drehen90', 'ausrichten.drehung-null',
    'objekt.link', 'objekt.fassung-alle', 'objekt.loeschen', 'bild.ersetzen', 'bild.zuschneiden', 'bild.zuschneiden-prozent', 'bild.drehen', 'bild.verhaeltnis', 'bild.alttext', 'bild.beschriftung',
    'bild.loesen', 'bild.einsetzen', 'bild.werkzeug'];
  aendernd.forEach(function (b) {
    var l = von(b);
    pruefe(b + ': kommt im Band vor', l.length >= 1);
    l.forEach(function (e) { pruefe(b + ' im Reiter «' + e.reiter + '» («' + e.kurz + '»): sperrbar', !!e.sperrbar); });
  });
  ['objekt.duplizieren', 'objekt.sperren', 'objekt.entsperren', 'rahmen.stil-kopieren', 'kette.zeigen'].forEach(function (b) {
    gleich('Gegenprobe: ' + b + ' bleibt bei Sperre bedienbar (nicht sperrbar)', von(b).every(function (e) { return !e.sperrbar; }), true);
  });
  /* Verhalten Teil 1: gesperrtes Objekt -> Grund (Text), sonst keiner; für den Bild-Reiter-Knopf «Lage und Grösse» */
  var g = await aus('(function(){var alt=LW.objekte.gewaehlteRahmen,res={};function T(b,reiter){var gef=null;(function geh(x,rt){if(gef||!x||typeof x!=="object")return;if(x.b===b&&x.kurz&&rt===reiter){gef=x;return}Object.keys(x).forEach(function(k){geh(x[k],rt)})})(LW.BAND_O.kontext.filter(function(r){return (r.id||r.name)===reiter})[0],reiter);return gef}' +
    'var ziele=[["objekt.lage","k-bild"],["objekt.loeschen","k-bild"]];ziele.forEach(function(z){var rt=LW.BAND_O.kontext.filter(function(r){return /bild/i.test(r.id||r.name)})[0];var rid=rt.id||rt.name;var t=T(z[0],rid);' +
    'LW.objekte.gewaehlteRahmen=function(){return [{gesperrt:true}]};var mit=LW.bandHilfen.sperrGrund(t);LW.objekte.gewaehlteRahmen=function(){return [{gesperrt:false}]};var ohne=LW.bandHilfen.sperrGrund(t);res[z[0]]={mit:mit,ohne:ohne}});LW.objekte.gewaehlteRahmen=alt;return res})()');
  ['objekt.lage', 'objekt.loeschen'].forEach(function (b) {
    pruefe('Bild-Reiter, gesperrt: «' + b + '» hat einen Grund', g[b] && typeof g[b].mit === 'string' && /Gesperrt/.test(g[b].mit));
    gleich('Bild-Reiter, nicht gesperrt: «' + b + '» ohne Grund', g[b] && g[b].ohne, null);
  });
  /* Teil 2: die Befehle selbst. Dokument mit gesperrten Objekten (freie Form c, freies Bild bild, Textrahmen t) und einem freien a; echtes Rendern über doc-geladen. */
  var t2 = await aus('(async function(){var LW=window.LW,O=LW.objekte,out={fehler:[],geprueft:0,gegen:{}},toasts=[];' +
    'var toastAlt=LW.ui.toast;LW.ui.toast=function(t){toasts.push(String(t));return toastAlt.apply(this,arguments)};' +
    'function r(id,x,y,extra){var o={id:id,typ:"form",platzhalter:null,rolle:"frei",bloecke:[],x:x,y:y,b:30,h:20};for(var k in extra||{})o[k]=extra[k];return o}' +
    'var d=LW.migriere({v:2,id:"dp",titel:"T",art:"dokument",format:{b:210,h:297},raender:{o:20,r:20,u:20,l:25},vorlagen:{},seiten:[{id:"s1",notizen:"",rahmen:[r("a",10,10),r("c",100,100,{gesperrt:true}),r("e",50,150),' +
    'r("bild",70,70,{typ:"bild",medienId:"m1",gesperrt:true}),r("t",20,200,{typ:"text",gesperrt:true,bloecke:[{id:"b1",typ:"absatz",html:"Hallo"}]})]}]});' +
    'LW.zustand.doc=d;LW.zustand.modus="bearbeiten";LW.zustand.ansicht="editor";LW.zustand.seitenId="s1";LW.verlaufLeeren&&LW.verlaufLeeren();LW.melde("doc-geladen",d);await new Promise(function(r){setTimeout(r,500)});' +
    'var orig=JSON.stringify(d.seiten[0].rahmen);' +
    'function pause(ms){return new Promise(function(r){setTimeout(r,ms)})}' +
    'async function zu(){var n=0;while(LW.ui.dialogOffen&&LW.ui.dialogOffen()&&n++<5){document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));await pause(30)}}' +
    'function frisch(sel){d.seiten[0].rahmen=JSON.parse(orig);LW.zustand.doc=d;O.abwaehlen();O.waehle(sel);toasts.length=0}' +
    'var frei=/^(objekt|ausrichten|rahmen|umfluss|kette|bild|form)\\./,ausnahme=/^(objekt\\.(sperren|entsperren|alle-entsperren|waehlen|zeige|einrasten|kopieren|einfuegen|einfuegen-original|alles-waehlen|duplizieren|anker-.*)|rahmen\\.stil-kopieren|kette\\.zeigen|bild\\.(einfuegen|frei)|form\\.einfuegen)$/;' +
    'var ids=Object.keys(LW.befehle).filter(function(i){return frei.test(i)&&!ausnahme.test(i)});out.anzahl=ids.length;' +
    'var waehlen=[["c"],["bild"],["t"],["a","c"],["c","bild","t"]];' +
    'for(var w=0;w<waehlen.length;w++)for(var i=0;i<ids.length;i++){var id=ids[i];frisch(waehlen[w]);' +
    'var aktiv=LW.befehlAktiv(id);var antw=null,ex=null;try{antw=LW.fuehreAus(id);if(antw&&antw.then)await antw}catch(e){ex=e.message}' +
    'var dlg=!!(LW.ui.dialogOffen&&LW.ui.dialogOffen());await zu();var nach=JSON.stringify(d.seiten[0].rahmen);out.geprueft++;' +
    'var name=waehlen[w].join("+")+" "+id;' +
    'if(nach!==orig)out.fehler.push(name+": Dokument geändert");if(dlg)out.fehler.push(name+": Dialog geöffnet");' +
    'if(aktiv===true&&!toasts.some(function(t){return /^Gesperrt, kann nicht .* werden\\. Entsperren/.test(t)}))out.fehler.push(name+": aktiv, aber kein Sperr-Grund gemeldet ("+toasts.join("|")+")")}' +
    /* Wortlaut gleich wie der Knopf */
    'frisch(["c"]);var soll=LW.bandHilfen.sperrGrund({sperrbar:"umgeordnet"});LW.fuehreAus("objekt.vorn");out.wortlaut=[toasts[toasts.length-1],soll];' +
    /* direkte Wege (Rechtsklick-Menü): O.reihenfolge */
    'out.direkt=[];["vorn","vor","zurueck","hinten"].forEach(function(a){frisch(["c"]);var rr=O.reihenfolge(a);out.direkt.push([a,rr,JSON.stringify(d.seiten[0].rahmen)===orig,toasts.length])});' +
    /* Gegenproben: nicht gesperrt / entsperrt geht es; Duplizieren geht auch gesperrt */
    'frisch(["a"]);LW.fuehreAus("objekt.vorn");out.gegen.freiVorn=d.seiten[0].rahmen[d.seiten[0].rahmen.length-1].id;' +
    'frisch(["c"]);var n0=d.seiten[0].rahmen.length;LW.fuehreAus("objekt.duplizieren");out.gegen.dupliziert=d.seiten[0].rahmen.length===n0+1;' +
    'frisch(["c"]);LW.fuehreAus("objekt.entsperren");LW.fuehreAus("objekt.vorn");out.gegen.entsperrtVorn=d.seiten[0].rahmen[d.seiten[0].rahmen.length-1].id;' +
    'frisch(["e"]);LW.fuehreAus("objekt.loeschen");out.gegen.freiLoeschen=!d.seiten[0].rahmen.some(function(x){return x.id==="e"});' +
    'LW.ui.toast=toastAlt;return out})()');
  pruefe('Teil 2: Befehle wurden geprüft (' + t2.geprueft + ' Läufe, ' + t2.anzahl + ' Befehle)', t2.geprueft > 150);
  gleich('Teil 2: gesperrtes Objekt bleibt unverändert, kein Dialog, Grund gemeldet', t2.fehler.slice(0, 12), []);
  pruefe('Teil 2: Wortlaut des Toasts = Wortlaut des Knopfs (sperrGrund)', t2.wortlaut[0] === t2.wortlaut[1] && /Gesperrt, kann nicht umgeordnet werden/.test(t2.wortlaut[1]));
  t2.direkt.forEach(function (x) { pruefe('Rechtsklick-Weg O.reihenfolge(' + x[0] + ') verweigert, Reihenfolge gleich, Grund gemeldet', x[1] === false && x[2] === true && x[3] === 1); });
  gleich('Gegenprobe: freies Objekt «a» geht ganz nach vorn', t2.gegen.freiVorn, 'a');
  gleich('Gegenprobe: Duplizieren geht auch bei gesperrtem Objekt', t2.gegen.dupliziert, true);
  gleich('Gegenprobe: nach Entsperren geht «ganz nach vorn»', t2.gegen.entsperrtVorn, 'c');
  gleich('Gegenprobe: freies Objekt löschen geht', t2.gegen.freiLoeschen, true);
  console.log((fehler ? 'FEHLER ' : 'OK ') + ok + ' bestanden, ' + fehler + ' Fehler');
  zu(); process.exit(fehler ? 1 : 0);
}
lauf().catch(function (e) { console.log('ROT: ' + e.message); process.exit(1); });
