'use strict';
/* Prüflauf «Direkt speichern» für EINE Datei.  node lauf.js <name> <neu|vorher>
   neu:    öffnen, ändern, speichern, herunterladen, Schliessen, neu öffnen (Messung), Rückgängig-Versuch, ggf. speichern
   vorher: öffnen, ändern, speichern, herunterladen, Rückgängig (gleiche Sitzung), speichern, herunterladen */
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var C = require('./cdp.js');
var K = '/tmp/claude-0/s/181839736426/scratchpad/k2';
var NAME = process.argv[2], MODUS = process.argv[3] || 'neu';
var ORIG = path.join(K, 'orig', NAME + '.html');
var NUR = process.env.NUR_WOERTER ? process.env.NUR_WOERTER.split(',') : null;
var TAG = NAME + (MODUS === 'neu' ? '' : '-' + MODUS) + (NUR ? '-zusatz' : '') + (process.env.ERST_SEL ? '-uebersicht' : '');
var PROFIL = path.join(K, 'profil', TAG), DL = path.join(K, 'dl', NAME, MODUS);
var LOG = path.join(K, 'log-' + TAG + '.txt'); fs.writeFileSync(LOG, '');
var WORT = 'ZQprobe', PORT = 9611, URL = 'http://localhost:' + (process.env.SRVPORT || 9311) + '/' + (process.env.APPPFAD || 'neu/index.html');
function log(t) { var z = new Date().toISOString().slice(11, 23) + ' ' + t; fs.appendFileSync(LOG, z + '\n'); }
function sha(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
var ergebnis = { datei: NAME, modus: MODUS, chrome: null, schritte: {}, meldungen: [], fehler: [], konsole: [], versuche: [] };

(async function () {
  var orig = fs.readFileSync(ORIG), shaOrig = sha(orig);
  ergebnis.bytes = orig.length; ergebnis.shaOrig = shaOrig;
  fs.rmSync(PROFIL, { recursive: true, force: true }); fs.rmSync(DL, { recursive: true, force: true }); fs.mkdirSync(DL, { recursive: true });
  var b = await C.starte(PROFIL, PORT); ergebnis.chrome = b.version;
  var P = b.seite, B = b.browser;
  var sitzungen = {}, ctxs = {}, hauptFrame = null;
  /* ---- Konsolenfehler ---- */
  function fehlerEreignis(m) {
    var s = m.sessionId ? 'ziel:' + m.sessionId.slice(0, 6) : 'seite';
    if (m.method === 'Runtime.exceptionThrown') { var d = m.params.exceptionDetails; ergebnis.konsole.push({ art: 'exception', wo: s, text: (d.exception && d.exception.description || d.text || '').slice(0, 300), url: d.url }); }
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') ergebnis.konsole.push({ art: 'console.error', wo: s, text: m.params.args.map(function (a) { return a.value !== undefined ? String(a.value) : (a.description || a.type); }).join(' ').slice(0, 300) });
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') ergebnis.konsole.push({ art: 'log.error', wo: s, text: (m.params.entry.text || '').slice(0, 300), url: m.params.entry.url, quelle: m.params.entry.source });
  }
  P.hoere(function (m) {
    fehlerEreignis(m);
    if (m.method === 'Runtime.executionContextCreated') { var c = m.params.context; ctxs[c.id] = { id: c.id, frameId: c.auxData && c.auxData.frameId, istStandard: c.auxData && c.auxData.isDefault, origin: c.origin, name: c.name, sid: m.sessionId || null }; }
    if (m.method === 'Runtime.executionContextDestroyed') delete ctxs[m.params.executionContextId];
    if (m.method === 'Runtime.executionContextsCleared') ctxs = {};
    if (m.method === 'Target.attachedToTarget') {
      var ti = m.params.targetInfo; sitzungen[m.params.sessionId] = ti; log('Ziel angehängt: ' + ti.type + ' ' + ti.url);
      P.cdp('Runtime.enable', {}, m.params.sessionId).catch(function () {}); P.cdp('Log.enable', {}, m.params.sessionId).catch(function () {});
      P.cdp('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, m.params.sessionId).catch(function () {});
    }
    if (m.method === 'Target.detachedFromTarget') delete sitzungen[m.params.sessionId];
  });
  await P.cdp('Page.enable'); await P.cdp('Runtime.enable'); await P.cdp('Log.enable');
  await P.cdp('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
  await P.cdp('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
  /* Toast-Mitschrift im Werkzeug (nur Lesen) */
  await P.cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(function(){window.__toasts=[];var t0=Date.now();function sieh(n){if(n.nodeType===1){var l=n.classList&&n.classList.contains("lw-toast")?[n]:Array.prototype.slice.call(n.querySelectorAll?n.querySelectorAll(".lw-toast"):[]);l.forEach(function(x){window.__toasts.push({t:Date.now()-t0,text:x.textContent.trim(),art:/lw-toast--(\\w+)/.exec(x.className)&&/lw-toast--(\\w+)/.exec(x.className)[1]});});}}' +
    'document.addEventListener("DOMContentLoaded",function(){new MutationObserver(function(ms){ms.forEach(function(m){Array.prototype.forEach.call(m.addedNodes,sieh);});}).observe(document.documentElement,{childList:true,subtree:true});});})();' });
  await B.cdp('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true });

  /* ---- Hilfen ---- */
  async function ev(expr, ctxId, sid) {
    var o = { expression: expr, awaitPromise: true, returnByValue: true }; if (ctxId) o.contextId = ctxId;
    var r = await P.cdp('Runtime.evaluate', o, sid);
    if (r.exceptionDetails) throw new Error('Auswertung: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text).slice(0, 300));
    return r.result.value;
  }
  var warte = async function (f, ms, schritt) { var t0 = Date.now(), v; while (Date.now() - t0 < (ms || 10000)) { try { v = await f(); } catch (e) { v = null; } if (v) return v; await C.schlafe(schritt || 100); } return null; };
  /* Rahmen (about:srcdoc): erst angehängtes Ziel, sonst Kontext der gleichen Seite */
  async function frameZiele() {
    var l = [];
    Object.keys(sitzungen).forEach(function (s) { if (/srcdoc/.test(sitzungen[s].url) || sitzungen[s].type === 'iframe') l.push({ sid: s, ctx: null }); });
    var ids = Object.keys(ctxs).map(Number).sort(function (a, c) { return c - a; });
    ids.forEach(function (i) { var c = ctxs[i]; if (c.istStandard && !c.sid && c.frameId && c.frameId !== hauptFrame) l.push({ sid: null, ctx: c.id }); });
    return l;
  }
  async function fev(expr) {
    var l = await frameZiele();
    for (var i = 0; i < l.length; i++) {
      try { var url = await ev('location.href', l[i].ctx, l[i].sid); if (/about:srcdoc/.test(url)) return await ev(expr, l[i].ctx, l[i].sid); } catch (e) { /* nächster */ }
    }
    throw new Error('kein Rahmen about:srcdoc erreichbar');
  }
  async function maus(typ, x, y, extra) { return P.cdp('Input.dispatchMouseEvent', Object.assign({ type: typ, x: x, y: y, button: 'left', clickCount: 0, modifiers: 0 }, extra || {})); }
  async function klickXY(x, y, n) {
    await maus('mouseMoved', x, y, { button: 'none' });
    for (var i = 1; i <= (n || 1); i++) { await maus('mousePressed', x, y, { clickCount: i, buttons: 1 }); await maus('mouseReleased', x, y, { clickCount: i, buttons: 0 }); }
  }
  async function mitte(sel, text) {
    return ev('(function(){var l=Array.prototype.slice.call(document.querySelectorAll(' + JSON.stringify(sel) + '));' + (text ? 'l=l.filter(function(x){return x.textContent.trim()===' + JSON.stringify(text) + '});' : '') +
      'l=l.filter(function(x){var r=x.getBoundingClientRect();return r.width>0&&r.height>0;});if(!l.length)return null;var r=l[0].getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),t:l[0].textContent.trim()};})()');
  }
  async function klickKnopf(sel, text, was) {
    var p = await warte(function () { return mitte(sel, text); }, 8000);
    if (!p) throw new Error('Knopf nicht gefunden: ' + (was || sel + ' ' + (text || '')));
    await klickXY(p.x, p.y, 1); log('Klick: ' + (was || text || sel) + ' @' + p.x + ',' + p.y);
  }
  async function taste(key, code, vk, mod) { await P.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: key, code: code, windowsVirtualKeyCode: vk, modifiers: mod || 0 }); await P.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: key, code: code, windowsVirtualKeyCode: vk, modifiers: mod || 0 }); }
  async function tippe(text) {
    for (var i = 0; i < text.length; i++) {
      var ch = text[i], up = ch.toUpperCase(), vk = up.charCodeAt(0), code = /[a-z]/i.test(ch) ? 'Key' + up : 'Digit' + ch, mod = ch !== ch.toLowerCase() ? 8 : 0;
      await P.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch, code: code, windowsVirtualKeyCode: vk, modifiers: mod });
      await P.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code: code, windowsVirtualKeyCode: vk, modifiers: mod });
      await C.schlafe(40);
    }
  }
  /* Platte: OPFS-Dateien im Profil; zuletzt geschriebene Datei, deren Bytes == Bytes des Handles */
  function dateienUnter(d, aus) {
    var es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return aus; }
    es.forEach(function (e) { if (/^(Cache|Code Cache|GPUCache|Service Worker|DawnCache|GrShaderCache|ShaderCache)$/.test(e.name)) return; var p = path.join(d, e.name); if (e.isDirectory()) dateienUnter(p, aus); else aus.push(p); });
    return aus;
  }
  function platte(sollSha, groesse) {
    var l = dateienUnter(path.join(PROFIL, 'Default', 'File System'), []).map(function (p) { var s = fs.statSync(p); return { p: p, size: s.size, mtime: s.mtimeMs }; })
      .filter(function (x) { return x.size === groesse; }).sort(function (a, c) { return c.mtime - a.mtime; });
    var treffer = l.filter(function (x) { return sha(fs.readFileSync(x.p)) === sollSha; });
    return { gleicheGroesse: l.length, treffer: treffer.length, datei: treffer[0] ? treffer[0].p.replace(PROFIL, '<profil>') : null, bytes: treffer[0] ? fs.readFileSync(treffer[0].p) : null };
  }
  async function handleStand() {   // Bytes-Stand des Handles im Browser: sha + Länge (Messung)
    return ev('(async function(){var f=await window.__h.getFile();var ab=await f.arrayBuffer();var d=await crypto.subtle.digest("SHA-256",ab);return {size:ab.byteLength,sha:Array.prototype.map.call(new Uint8Array(d),function(x){return x.toString(16).padStart(2,"0")}).join("")};})()');
  }
  async function messeDatei(marke) {
    var h = await handleStand(), d = platte(h.sha, h.size);
    var r = { handleSha: h.sha, handleBytes: h.size, plattenSha: d.bytes ? sha(d.bytes) : null, plattenDatei: d.datei, plattenTreffer: d.treffer, gleich: !!d.bytes && sha(d.bytes) === h.sha };
    log(marke + ': handle ' + h.sha.slice(0, 12) + ' (' + h.size + ' B), Platte ' + (r.plattenSha ? r.plattenSha.slice(0, 12) : 'NICHT GEFUNDEN') + ' ' + r.plattenDatei + ' Treffer ' + d.treffer);
    r.__bytes = d.bytes; return r;
  }
  async function toastsSeit(t) { return ev('window.__toasts.filter(function(x){return x.t>' + t + '}).map(function(x){return x.text})'); }
  async function jetzt() { return ev('Date.now()-0'); }
  async function toastZeit() { return ev('window.__toasts.length?window.__toasts[window.__toasts.length-1].t:0'); }
  async function dialogText() { return ev('(function(){var d=document.querySelector("#lw-dialoge .lw-dialog");if(!d)return null;var h=d.querySelector("h2");return {titel:h?h.textContent.trim():"",knoepfe:Array.prototype.map.call(d.querySelectorAll(".lw-dialog-fuss button"),function(b){return b.textContent.trim()})};})()'); }

  /* ---- Werkzeug laden ---- */
  await P.cdp('Page.navigate', { url: URL });
  var ft = await P.cdp('Page.getFrameTree'); hauptFrame = ft.frameTree.frame.id;
  if (!await warte(function () { return ev('!!(window.LW&&LW.befehle&&LW.befehle["import.html"]&&LW.hoOriginal&&LW.hoWeb)'); }, 30000)) throw new Error('Werkzeug nicht bereit');
  ergebnis.umgebung = await ev('JSON.stringify({sicher:isSecureContext,oben:window.self===window.top,moeglich:LW.hoWeb.moeglich(),ua:navigator.userAgent,url:location.href})');
  log('Umgebung ' + ergebnis.umgebung);
  /* OPFS-Kopie der Testdatei + Picker-Ersatz (liefert dieses echte FileSystemFileHandle) */
  await ev('(async function(){var inh=Uint8Array.from(atob(' + JSON.stringify(orig.toString('base64')) + '),function(c){return c.charCodeAt(0)});' +
    'var w=await navigator.storage.getDirectory();var fh=await w.getFileHandle(' + JSON.stringify(NAME + '.html') + ',{create:true});var s=await fh.createWritable();await s.write(inh);await s.close();window.__h=fh;window.__pickerAufrufe=0;' +
    'window.showOpenFilePicker=function(){window.__pickerAufrufe++;return Promise.resolve([window.__h]);};return 1;})()');
  var s0 = await messeDatei('OPFS-Kopie angelegt');
  ergebnis.schritte.kopie = { sha: s0.handleSha, gleichOriginal: s0.handleSha === shaOrig, platte: s0.plattenSha === shaOrig };

  async function oeffnen(marke) {
    var t0 = await toastZeit();
    await klickKnopf('button', 'Befehle suchenStrg+K', 'Befehle suchen');
    await C.schlafe(500);
    await tippe('HTML-Dossier'); await C.schlafe(300);
    var sicht = await ev('JSON.stringify(Array.prototype.map.call(document.querySelectorAll("[role=option],[role=listbox] *,.lw-bs-treffer,li"),function(x){return x.textContent.trim().slice(0,50)}).filter(function(t){return /HTML/.test(t)}).slice(0,5))');
    log(marke + ' Suchtreffer: ' + sicht);
    await taste('Enter', 'Enter', 13);
    var d = await warte(function () { return dialogText(); }, 20000);
    if (!d) throw new Error('Dialog «HTML-Datei übernehmen» erscheint nicht');
    log(marke + ' Dialog: ' + JSON.stringify(d));
    await klickKnopf('#lw-dialoge .lw-dialog-fuss button', 'Original bearbeiten', 'Original bearbeiten');
    var offen = await warte(function () { return ev('!!(LW.hoOriginal.offen()&&LW.hoOriginal.huelle())'); }, 60000);
    if (!offen) throw new Error('Hülle öffnet nicht');
    var bereit = await warte(function () { return fev('document.readyState==="complete"&&document.body&&document.body.textContent.length>20'); }, 60000);
    await C.schlafe(1500);
    var ts = await toastsSeit(t0); log(marke + ' Meldungen: ' + JSON.stringify(ts));
    var verbunden = await ev('LW.hoWeb.verbunden(LW.hoOriginal.offen())');
    var q = await ev('LW.hoOriginal.quelle()'), doc = await ev('(function(){var d=LW.hoOriginal.offen();return {id:d.id,zs:d.zeichensatz||"utf-8",bom:!!d.bom,bauart:d.bauart||null,dateiname:d.dateiname||null}})()');
    return { dialog: d, verbunden: verbunden, rahmenBereit: !!bereit, quelle: q, doc: doc, meldungen: ts, picker: await ev('window.__pickerAufrufe') };
  }
  function dekodiere(bytes, zs) { var t = new TextDecoder(zs === 'windows-1252' ? 'windows-1252' : 'utf-8', { ignoreBOM: true }).decode(bytes); return t.charCodeAt(0) === 0xFEFF ? t.slice(1) : t; }

  var o1 = await oeffnen('Öffnen 1');
  var sha1 = await messeDatei('nach Öffnen');
  var origText = dekodiere(orig, o1.doc.zs);
  ergebnis.schritte.oeffnen = { verbunden: o1.verbunden, rahmenBereit: o1.rahmenBereit, doc: o1.doc, pickerAufrufe: o1.picker, dialogKnoepfe: o1.dialog.knoepfe, meldungen: o1.meldungen,
    dateiShaGleichOriginal: sha1.handleSha === shaOrig, plattenShaGleichOriginal: sha1.plattenSha === shaOrig, quelleGleichOriginal: o1.quelle === origText, quelleLaenge: o1.quelle.length };
  log('verbunden=' + o1.verbunden + ' quelle==Original: ' + (o1.quelle === origText));

  /* ---- Änderung: Wort suchen, Doppelklick, tippen ---- */
  var JS_KAND = '(function(){var out=[],W=window.innerWidth,H=window.innerHeight;var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;' +
    'var gut=/^(P|LI|TD|TH|H[1-6]|SPAN|DIV|B|STRONG|EM|I|FIGCAPTION|LABEL|DT|DD|SMALL)$/;' +
    'while((n=tw.nextNode())){var e=n.parentElement;if(!e)continue;if(e.closest("script,style,noscript,textarea,template,svg,a,button,select,input,option,[contenteditable],[hidden]"))continue;' +
    'var re=/[A-Za-zÄÖÜäöüéèàç]{6,}/g,m;var t=n.nodeValue;while((m=re.exec(t))){var r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);var rs=r.getClientRects();if(!rs.length)continue;var q=rs[0];' +
    'if(q.width<14||q.height<7)continue;var x=q.left+q.width/2,y=q.top+q.height/2;if(x<4||y<4||x>W-4||y>H-4)continue;var hit=document.elementFromPoint(x,y);if(!hit||!(hit===e||e.contains(hit)||hit.contains(e)))continue;' +
    'var cs=getComputedStyle(e);if(cs.visibility!=="visible"||cs.display==="none"||+cs.opacity===0||cs.pointerEvents==="none")continue;out.push({w:m[0],x:Math.round(x),y:Math.round(y),tag:e.tagName,gut:gut.test(e.tagName)?1:0,idx:out.length});if(out.length>400)break;}if(out.length>400)break;}' +
    'return out;})()';
  async function kandidaten(schon) {
    if (process.env.ERST_SEL && !schon.length) {
      var JSR = '(function(){var e=document.querySelector(' + JSON.stringify(process.env.ERST_SEL) + ');if(!e)return {da:false};var r=e.getBoundingClientRect();return {da:true,w:r.width,h:r.height,x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),txt:e.textContent.trim(),tag:e.tagName};})()';
      var g = await fev(JSR); log('Erstes Element ' + process.env.ERST_SEL + ': ' + JSON.stringify(g));
      if (g.da && g.w === 0 && process.env.MENUE_SEL) {
        var m = await fev('(function(){var e=document.querySelector(' + JSON.stringify(process.env.MENUE_SEL) + ');var r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:r.width};})()');
        var rr = await rahmenXY(); await klickXY(Math.round(rr.x + m.x), Math.round(rr.y + m.y), 1); log('Menü-Knopf geklickt'); await C.schlafe(800);
        g = await fev(JSR); log('Danach: ' + JSON.stringify(g));
      }
      if (g.da && g.w > 0) return [{ w: g.txt, x: g.x, y: g.y, tag: g.tag, gut: 1 }];
    }
    var l = await fev(JS_KAND);
    var gesehen = {}; schon.forEach(function (s) { gesehen[s] = 1; });
    l = l.filter(function (c) { return !gesehen[c.w + '@' + c.x + ',' + c.y]; });
    if (NUR) l = l.filter(function (c) { return NUR.indexOf(c.w) >= 0; });
    var best = l.filter(function (c) { return c.gut; }), rest = l.filter(function (c) { return !c.gut; });
    // Streuung: jeden 7. Treffer zuerst, damit nicht nur Kopfzeilen versucht werden
    var streu = best.concat(rest); return streu;
  }
  var rahmenXY = async function () { return ev('(function(){var r=document.querySelector(".lw-ho-rahmen").getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})()'); };
  var altWort = null, schon = [], versuche = 0, erfolg = false, scrolls = 0;
  async function aendern() {
    while (versuche < 30 && !erfolg) {
      var kl = await kandidaten(schon);
      if (!kl.length) {
        if (scrolls >= 12) break;
        var rx = await rahmenXY(); scrolls++;
        await P.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: Math.round(rx.x + rx.w / 2), y: Math.round(rx.y + rx.h / 2), deltaX: 0, deltaY: 600 });
        await C.schlafe(600); log('Rahmen gescrollt (Mausrad) ' + scrolls); continue;
      }
      // nimm den Treffer mit grösstem Abstand zum vorherigen (Streuung über die Seite), sonst den ersten
      var c = kl[Math.min(kl.length - 1, Math.floor(kl.length / 3))];
      schon.push(c.w + '@' + c.x + ',' + c.y); versuche++;
      var rx2 = await rahmenXY(), px = Math.round(rx2.x + c.x), py = Math.round(rx2.y + c.y);
      var tz = await toastZeit();
      await klickXY(px, py, 2);
      var res = await warte(async function () {
        var fb = await fev('(function(){var a=document.activeElement;var ce=document.querySelector("[contenteditable]");return {ce:!!ce,sel:getSelection().toString()};})()');
        if (fb.ce) return { ok: true, sel: fb.sel };
        var ts = await toastsSeit(tz); if (ts.length) return { ok: false, ts: ts };
        return null;
      }, 4000, 120);
      var vz = { nr: versuche, wort: c.w, tag: c.tag, seite: [px, py], ergebnis: res ? (res.ok ? 'Bearbeiten gestartet' : 'abgelehnt') : 'keine Reaktion', meldung: res && res.ts || null, auswahl: res && res.sel };
      ergebnis.versuche.push(vz); log('Versuch ' + versuche + ': ' + JSON.stringify(vz));
      if (res && res.ok) {
        altWort = (res.sel || '').trim();
        await C.schlafe(200);
        await tippe(WORT);
        await C.schlafe(1600);
        var chk = await fev('(function(){var ce=document.querySelector("[contenteditable]");return {text:ce?ce.textContent.slice(0,200):null}})()');
        var q = await ev('LW.hoOriginal.quelle()'), ung = await ev('LW.hoOriginal.ungespeichert()');
        vz.imRahmen = chk.text; vz.quelleEnthaeltWort = q.indexOf(WORT) >= 0; vz.ungespeichert = ung;
        log('nach Tippen: Rahmen «' + (chk.text || '').slice(0, 80) + '», Quelle enthält ' + WORT + ': ' + vz.quelleEnthaeltWort + ', ungespeichert=' + ung);
        if (vz.quelleEnthaeltWort) { erfolg = true; vz.altWortAuswahl = altWort; }
        else { await taste('Escape', 'Escape', 27); await C.schlafe(500); }   // Änderung kam nicht an: Versuch aufgeben
      } else { await taste('Escape', 'Escape', 27); await C.schlafe(300); }
    }
    return erfolg;
  }
  var geaendert = await aendern();
  ergebnis.schritte.aendern = { gelungen: geaendert, versuche: versuche, altWort: altWort, meldungenAbgelehnt: ergebnis.versuche.filter(function (v) { return v.meldung; }).map(function (v) { return v.meldung; }) };
  var quelleNachTippen = geaendert ? await ev('LW.hoOriginal.quelle()') : null;

  async function speichernKlicken(marke) {
    var tz = await toastZeit(), fragen = [], fertig = null, t0 = Date.now();
    await klickKnopf('.lw-ho-kopf button', 'Speichern', 'Speichern');
    while (Date.now() - t0 < 60000 && !fertig) {
      var d = await dialogText();
      if (d) {
        fragen.push(d.titel); log(marke + ' Dialog: ' + JSON.stringify(d));
        var ja = d.knoepfe.indexOf('Ersetzen') >= 0 ? 'Ersetzen' : null;
        if (ja) { await klickKnopf('#lw-dialoge .lw-dialog-fuss button', 'Ersetzen', 'Ersetzen'); var weg = await warte(async function () { return !(await dialogText()); }, 5000, 50); log(marke + ' Dialog nach Klick weg: ' + !!weg); continue; }
        fertig = { dialogUnerwartet: d }; break;
      }
      var ts = await toastsSeit(tz);
      var e = ts.filter(function (t) { return /^Gespeichert|Speichern|speichern|Originaldatei|Fehler|konnte|nicht/.test(t); });
      if (e.length) { await C.schlafe(500); fertig = { toasts: await toastsSeit(tz) }; break; }
      await C.schlafe(150);
    }
    if (!fertig) fertig = { zeitueberschreitung: true, toasts: await toastsSeit(tz) };
    fertig.fragen = fragen; fertig.dauerMs = Date.now() - t0; log(marke + ' Ergebnis: ' + JSON.stringify(fertig));
    return fertig;
  }
  async function herunterladen(marke, unter) {
    var dir = path.join(DL, unter); fs.mkdirSync(dir, { recursive: true });
    await B.cdp('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir, eventsEnabled: true });
    var tz = await toastZeit();
    await klickKnopf('.lw-ho-kopf button', 'HTML herunterladen', 'HTML herunterladen');
    var f = await warte(async function () { var l = fs.readdirSync(dir).filter(function (x) { return !/\.crdownload$|^\./.test(x); }); return l.length ? l : null; }, 40000, 250);
    if (!f) return { ok: false, toasts: await toastsSeit(tz) };
    await C.schlafe(500);
    var pf = path.join(dir, f[0]), by = fs.readFileSync(pf);
    log(marke + ': ' + f[0] + ' ' + by.length + ' B sha ' + sha(by).slice(0, 12)); return { ok: true, name: f[0], bytes: by.length, sha: sha(by), pfad: pf, data: by, toasts: await toastsSeit(tz) };
  }
  function diff(a, bb, alt, zs) {
    var p = 0, n = Math.min(a.length, bb.length); while (p < n && a[p] === bb[p]) p++;
    var s = 0; while (s < n - p && a[a.length - 1 - s] === bb[bb.length - 1 - s]) s++;
    var enc = function (t) { return zs === 'windows-1252' ? Buffer.from(t, 'latin1') : Buffer.from(t, 'utf8'); };
    var res = { laengeAlt: a.length, laengeNeu: bb.length, praefix: p, suffix: s, entfernt: a.slice(p, a.length - s).toString('latin1'), eingefuegt: bb.slice(p, bb.length - s).toString('latin1') };
    if (alt) {
      var ab = enc(alt), nb = enc(WORT), treffer = [];
      for (var i = Math.max(0, p - ab.length); i <= Math.min(a.length - ab.length, p + ab.length); i++) {
        if (a.slice(i, i + ab.length).equals(ab) && Buffer.concat([a.slice(0, i), nb, a.slice(i + ab.length)]).equals(bb)) treffer.push(i);
      }
      res.exaktOriginalMitErsetztemWort = treffer.length > 0; res.stelle = treffer[0] !== undefined ? treffer[0] : null; res.ersetzungenMoeglich = treffer.length;
    }
    res.nurEinKleinerBereich = (a.length - s - p) < 400 && (bb.length - s - p) < 400;
    return res;
  }

  var stand2 = null, dl1 = null;
  if (geaendert) {
    var sp1 = await speichernKlicken('Speichern 1');
    var d2 = await messeDatei('nach Speichern 1');
    var df = d2.__bytes ? diff(orig, d2.__bytes, altWort, o1.doc.zs) : null;
    var d2n = d2.__bytes; delete d2.__bytes;
    ergebnis.meldungen.push({ schritt: 'Speichern 1', toasts: sp1.toasts, fragen: sp1.fragen });
    ergebnis.schritte.speichern1 = { meldung: sp1.toasts, fragen: sp1.fragen, dauerMs: sp1.dauerMs, zeitueberschreitung: !!sp1.zeitueberschreitung, datei: d2, shaGleichOriginal: d2.handleSha === shaOrig, diff: df };
    dl1 = await herunterladen('Download 1', 'nach-aenderung');
    var dlInfo = dl1.ok ? { name: dl1.name, bytes: dl1.bytes, sha: dl1.sha, gleichDatei: dl1.sha === d2.plattenSha, gleichHandle: dl1.sha === d2.handleSha } : { fehler: true, toasts: dl1.toasts };
    ergebnis.schritte.download1 = dlInfo;
    stand2 = { sha: d2.plattenSha, bytes: d2n };
    // Quelle im Werkzeug == Platte?
    var qn = await ev('LW.hoOriginal.quelle()'); ergebnis.schritte.speichern1.quelleGleichPlatte = d2n ? dekodiere(d2n, o1.doc.zs) === qn : null;
  }

  var schluss = { modus: MODUS };
  if (geaendert && MODUS === 'neu') {
    await klickKnopf('.lw-ho-kopf button', 'Schliessen', 'Schliessen');
    var zu = await warte(function () { return ev('!LW.hoOriginal.offen()'); }, 15000);
    log('geschlossen: ' + zu); await C.schlafe(800);
    var o2 = await oeffnen('Öffnen 2');
    var s3 = await messeDatei('nach Neu-Öffnen'); var d3n = s3.__bytes; delete s3.__bytes;
    var imRahmen = await fev('JSON.stringify({vorkommen:(document.body.textContent.match(/ZQprobe/g)||[]).length})');
    var sichtbar = await fev('(function(){var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,s=0,u=0,imText="";while((n=tw.nextNode())){if(n.nodeValue.indexOf("ZQprobe")>=0){var e=n.parentElement;var r=e.getBoundingClientRect();var cs=getComputedStyle(e);if(r.width>0&&r.height>0&&cs.visibility==="visible"&&cs.display!=="none")s++;else u++;if(!imText)imText=n.nodeValue.slice(0,100);}}return {sichtbar:s,unsichtbar:u,beispiel:imText};})()');
    ergebnis.schritte.neuOeffnen = { verbunden: o2.verbunden, rahmenBereit: o2.rahmenBereit, doc: o2.doc, dateiSha: s3.handleSha, plattenSha: s3.plattenSha, gleichGespeichert: s3.handleSha === stand2.sha,
      ZQprobeImRahmen: JSON.parse(imRahmen), ZQprobeSichtbar: sichtbar, quelleGleichPlatte: d3n ? dekodiere(d3n, o2.doc.zs) === o2.quelle : null, quelleEnthaeltWort: o2.quelle.indexOf(WORT) >= 0, meldungen: o2.meldungen, dialogKnoepfe: o2.dialog.knoepfe };
    // Rückgängig nach Neu-Öffnen
    var vorUndo = await ev('JSON.stringify({u:LW.hoOriginal.ungespeichert(), q:LW.hoOriginal.quelle().length})');
    var zst = await ev('(function(){var b=document.querySelector("[data-ho=zurueck]");return {da:!!b,aria:b&&b.getAttribute("aria-disabled"),dis:b&&b.disabled}})()');
    var qv = o2.quelle;
    await klickKnopf('[data-ho=zurueck]', null, 'Rückgängig (data-ho=zurueck) nach Neu-Öffnen'); await C.schlafe(1200);
    var qn2 = await ev('LW.hoOriginal.quelle()'), ung2 = await ev('LW.hoOriginal.ungespeichert()');
    var tU = await ev('JSON.stringify(window.__toasts.slice(-3).map(function(x){return x.text}))');
    ergebnis.schritte.undoNachNeuOeffnen = { knopfZustand: zst, quelleVeraendert: qn2 !== qv, quelleEnthaeltWortDanach: qn2.indexOf(WORT) >= 0, ungespeichertDanach: ung2, letzteMeldungen: tU, moeglich: qn2 !== qv };
    log('Rückgängig nach Neu-Öffnen: ' + JSON.stringify(ergebnis.schritte.undoNachNeuOeffnen));
    if (qn2 !== qv) {   // doch möglich: bis Original zurück
      var kl = 1, qq = qn2; while (qq !== origText && kl < 20) { await klickKnopf('[data-ho=zurueck]', null, 'Rückgängig'); await C.schlafe(800); qq = await ev('LW.hoOriginal.quelle()'); kl++; }
      var sp2 = await speichernKlicken('Speichern 2'); var d4 = await messeDatei('nach Rückgängig+Speichern'); var d4n = d4.__bytes; delete d4.__bytes;
      var dl2 = await herunterladen('Download 2', 'nach-rueckgaengig');
      ergebnis.schritte.rueckgaengig = { klicks: kl, quelleGleichOriginal: qq === origText, meldung: sp2.toasts, fragen: sp2.fragen, dateiSha: d4.handleSha, plattenSha: d4.plattenSha, gleichOriginal: d4.plattenSha === shaOrig, download: dl2.ok ? { sha: dl2.sha, gleichOriginal: dl2.sha === shaOrig, bytes: dl2.bytes } : { fehler: true } };
    }
  } else if (geaendert && MODUS === 'vorher') {
    var kl2 = 0, qq2 = await ev('LW.hoOriginal.quelle()');
    while (qq2 !== origText && kl2 < 25) { await klickKnopf('[data-ho=zurueck]', null, 'Rückgängig'); kl2++; await C.schlafe(900); qq2 = await ev('LW.hoOriginal.quelle()'); log('Rückgängig-Klick ' + kl2 + ': Quelle==Original ' + (qq2 === origText)); }
    var ung3 = await ev('LW.hoOriginal.ungespeichert()');
    var sp3 = await speichernKlicken('Speichern 2'); var d5 = await messeDatei('nach Rückgängig+Speichern'); var d5n = d5.__bytes; delete d5.__bytes;
    var dl3 = await herunterladen('Download 2', 'nach-rueckgaengig');
    ergebnis.schritte.rueckgaengig = { klicks: kl2, quelleGleichOriginal: qq2 === origText, ungespeichertVorSpeichern: ung3, meldung: sp3.toasts, fragen: sp3.fragen, dateiSha: d5.handleSha, plattenSha: d5.plattenSha, plattenDatei: d5.plattenDatei, gleichOriginal: d5.plattenSha === shaOrig, handleGleichOriginal: d5.handleSha === shaOrig,
      download: dl3.ok ? { name: dl3.name, sha: dl3.sha, gleichOriginal: dl3.sha === shaOrig, bytes: dl3.bytes } : { fehler: true, toasts: dl3.toasts } };
  }
  await C.schlafe(500);
  ergebnis.konsolenfehler = ergebnis.konsole.length;
  ergebnis.sitzungen = Object.keys(sitzungen).map(function (s) { return sitzungen[s].type + ' ' + sitzungen[s].url; });
  b.ende();
  fs.writeFileSync(path.join(K, 'ergebnis', TAG + '.json'), JSON.stringify(ergebnis, null, 1));
  log('FERTIG, Konsolenfehler: ' + ergebnis.konsolenfehler);
  process.exit(0);
})().catch(function (e) {
  ergebnis.abbruch = String(e && e.stack || e); log('ABBRUCH ' + ergebnis.abbruch);
  try { fs.writeFileSync(path.join(K, 'ergebnis', TAG + '.json'), JSON.stringify(ergebnis, null, 1)); } catch (x) {}
  try { require('child_process').execSync('pkill -9 -f "remote-debugging-port=9611"'); } catch (x) {}
  process.exit(2);
});
