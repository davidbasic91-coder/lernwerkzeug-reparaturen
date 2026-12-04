// endmessung.js – Messwerkzeug für Davids Mischkriterium (Zweig nacht-messung, 04.12.2026).
// AUFRUF
//   node endmessung.js <gebautes-repo> <ausgabeordner> [--datei <kurzname>]... [--port <chrome>] [--server <http>] [--skript-max <n>] [--ohne-pdf]
//   node endmessung.js --tabelle <ausgabeordner>        (nur Gesamttabelle aus allen <kurzname>.json bauen)
//   <gebautes-repo>: Ordner mit neu/index.html (vorher /usr/bin/python3 -I bauen.py). Der Skript startet selbst einen http-Server auf --server.
//   --datei: eine Datei (mehrfach oder mit Komma möglich). Ohne --datei: alle 13 aus nacht/m1b/dateien (Liste vergleich/n1b-messung.md).
//   --port: Chrome-Port (Vorgabe 9541), --server: http-Port (Vorgabe port-380, also 9161). Profil und Heimordner je Port und Datei.
//   Parallel: jeder Agent eigener --port und --server, gleicher Ausgabeordner erlaubt (Dateien je Kurzname).
// JE DATEI (echte Eingaben über CDP: Maus, Tastatur, Dateidialog)
//   1 Import (Befehlssuche «HTML-Dossier übernehmen» + Dateidialog), «Original bearbeiten»; Konsolenfehler zählen
//   2 Speichern ohne Änderung, «HTML herunterladen» -> sha = Original?
//   3 Doppelklick auf ein Wort, «ZQprobe» tippen, Enter, Speichern, Download -> nur dieses Wort verschieden?
//   4 Bandknopf «Fett» auf ein zweites Wort, Speichern, Download -> Bytevergleich gegen 3
//   5 Rückgängig (Knopf) bis zum Anfang, Speichern, Download -> sha = Original?
//   7 je Bandgruppe (alle Reiter) ein Befehl per Klick, danach Rückgängig bis zum Anfang, Speichern, Download -> sha = Original?
//   8 Text aus Skripten: sichtbare Stellen, deren Text nicht dem Quelltext ihres Elements entspricht; je Stelle (bis --skript-max) echter Doppelklick: bearbeitbar?
//   6 Seite neu laden: Text aus der Ablage -> sha = Original?; Dokument per Klick in der Bibliothek erneut öffnen, Download -> sha = Original?
//   9 PDF (zweiter Chrome mit Desktop-Nachbau, desktop.js; Öffnen per LW.hoOriginal.ausText wie n4, dann Klick «PDF mit Feldern»):
//     Seiten und Felder im PDF (pypdf, python3 -I pdfzaehl.py), dazu Seiten/Felder im HTML zum Vergleich
// AUSGABE: <ausgabe>/<kurzname>.json, <ausgabe>/<kurzname>.md (Tabelle der Datei), <ausgabe>/tabelle.md (alle JSON im Ordner), Downloads <ausgabe>/dl/<kurzname>/<schritt>/
const setup=require('./lib.js');const {nachbau}=require('./desktop.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');const {spawn,execFileSync}=require('child_process');
const SCR='/private/tmp/claude-501/s/158647620193/scratchpad';
const DREIZEHN=['lernbegleiter-ls107','ls105','zf-ls204-lp','ls208-loesungen','ls208','lzk210-lernende','lzk210-planung','lzk216-lernende','lzk216-planung','modell-folien','modell-original','wissen-ls206','zf-ls105'];
// ---- Parameter ----
const A=process.argv.slice(2);const pos=[],opt={datei:[]};
for(let i=0;i<A.length;i++){const a=A[i];if(a==='--datei')opt.datei.push(...A[++i].split(','));else if(a==='--port')opt.port=+A[++i];else if(a==='--server')opt.server=+A[++i];else if(a==='--skript-max')opt.skriptMax=+A[++i];else if(a==='--ohne-pdf')opt.ohnePdf=true;else if(a==='--tabelle')opt.tabelle=A[++i];else pos.push(a);}
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');const shaF=f=>sha(fs.readFileSync(f));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const J_=x=>x===true?'ja':x===false?'**nein**':x==null?'–':String(x);const k8=s=>s?s.slice(0,8):'–';

function zeile(o){const s=o.schritte||{};const i=s.import||{};const NG='nicht gemessen';
 const p=s.pdf||{};const pdfT=p.pdf?`${p.pdf.seiten} S., ${p.pdf.widgets} Felder (HTML ${p.html?p.html.seiten+' S., '+p.html.felder+' Felder':'?'})`:(p.grund?'**nein**: '+String(p.grund).slice(0,90):NG);
 if(o.abbruch||!i.ok)return `| ${o.datei} | ${o.bytes} | ${k8(o.shaOriginal)} | **nein**: ${String(i.fehlerText||o.abbruch||o.skriptFehler||'').slice(0,140).replace(/\|/g,'/')} | ${i.konsolenFehler??'–'} | ${NG} | ${NG} | ${NG} | ${NG} | ${NG} | ${NG} | ${NG} | ${NG} | ${pdfT} |`;
 const w=s.wort||{},b=s.band||{},r=s.rueckgaengig||{},n=s.neuLaden||{},a=s.ohneAenderung||{},g=s.bandGruppen||{},k=s.skriptText||{};
 const gT=g.gruppen?`${g.mitAenderung}/${g.gruppen.length} Gruppen ändern die Datei; ${g.klicksZurueck} × zurück, ${J_(g.ok)} (${k8(g.sha)})`:(g.grund?'**nein**: '+g.grund:NG);
 const kT=k.stellen!=null?`${k.stellen} Stellen, geprüft ${k.geprueft}, bearbeitbar ${k.bearbeitbar}`:(k.grund?'**nein**: '+k.grund:NG);
 return `| ${o.datei} | ${o.bytes} | ${k8(o.shaOriginal)} | ja (${i.zeiten&&i.zeiten.bereitMs}) | ${o.konsolenFehler??i.konsolenFehler} | ${J_(a.ok)} (${k8(a.sha)}) | ${w.wort?J_(w.ok)+' «'+w.wort+'» ('+k8(w.sha)+')':'**nein**: '+(w.grund||'')} | ${b.wort?J_(b.ok)+' «'+b.wort+'» (nur Markup: '+J_(b.nurMarkupUmWort)+', '+k8(b.sha)+')':'**nein**: '+(b.grund||'')} | ${r.klicks}, ${J_(r.ok)} (${k8(r.sha)}) | ${gT} | ${kT} | ${J_(n.ok)} (${k8(n.ablage&&n.ablage.sha)}) | ${n.wiederGeoeffnet?J_(n.downloadOk)+' ('+k8(n.downloadSha)+')':'**nein**: nicht geöffnet'} | ${pdfT} |`;}
const KOPF='| Datei | Bytes | sha Original | 1 Import (ms bis bereit) | Konsolenfehler | 2 ohne Änderung: sha = Orig.? | 3 Wort: nur dieses Wort? | 4 Fett (Band): Datei geändert? | 5 Rückgängig: Klicks, sha = Orig.? | 7 je Bandgruppe 1 Befehl, alles zurück: sha = Orig.? | 8 Text aus Skripten | 6 Neu laden: Ablage-Text sha = Orig.? | 6b erneut geöffnet: Download sha = Orig.? | 9 PDF: Seiten, Felder |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
function gesamt(dir){const alle=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))).filter(o=>o.datei&&o.schritte);
 alle.sort((a,b)=>DREIZEHN.indexOf(a.datei)-DREIZEHN.indexOf(b.datei));
 const kopf=[...new Set(alle.map(o=>`Repo ${o.repo} (git ${o.git}), neu/index.html ${k8(o.indexSha)}`))].join('; ');
 fs.writeFileSync(dir+'/tabelle.md',kopf+'\n\n'+KOPF+'\n'+alle.map(zeile).join('\n')+'\n');return alle.length;}
if(opt.tabelle){console.log('Dateien in Tabelle:',gesamt(path.resolve(opt.tabelle)));process.exit(0);}

const REPO=path.resolve(pos[0]||'');const OUT=path.resolve(pos[1]||'');
if(!pos[1]||!fs.existsSync(REPO+'/neu/index.html')){console.error('Aufruf: node endmessung.js <gebautes-repo mit neu/index.html> <ausgabeordner> [--datei name] [--port 9541] [--server 9161] [--skript-max 40] [--ohne-pdf]');process.exit(2);}
const NAMEN=opt.datei.length?opt.datei:DREIZEHN;
const CP=opt.port||9541,SP=opt.server||(CP-380);const DAT=process.env.EM_DATEIEN||SCR+'/nacht/m1b/dateien';const SKMAX=opt.skriptMax||40;
const URL_=`http://127.0.0.1:${SP}/neu/index.html`;
const NEU='ZQprobe';
const GIT=(()=>{try{return execFileSync('git',['-C',REPO,'rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()}catch(e){return '?'}})();
const INDEXSHA=shaF(REPO+'/neu/index.html');
// Bytevergleich: gemeinsamer Anfang/Ende, Mittelstück alt/neu
function bv(a,b){if(a.equals(b))return {gleich:true};let p=0;const m=Math.min(a.length,b.length);while(p<m&&a[p]===b[p])p++;let s=0;while(s<m-p&&a[a.length-1-s]===b[b.length-1-s])s++;
 const alt=a.subarray(p,a.length-s).toString('utf8'),neu=b.subarray(p,b.length-s).toString('utf8');return {gleich:false,ab:p,gemeinsamesEnde:s,altBytes:a.length-s-p,neuBytes:b.length-s-p,alt:alt.slice(0,300),neu:neu.slice(0,300),umfeld:b.subarray(Math.max(0,p-80),Math.min(b.length,b.length-s+80)).toString('utf8').slice(0,500)};}
function wortPruef(a,b,wort){const d=bv(a,b);if(d.gleich)return {ok:false,grund:'Download = Original (keine Änderung)',d};
 const A=Buffer.from(wort),N=Buffer.from(NEU);for(let i=Math.max(0,d.ab-A.length);i<=d.ab;i++){if(a.subarray(i,i+A.length).equals(A)){const erw=Buffer.concat([a.subarray(0,i),N,a.subarray(i+A.length)]);if(erw.equals(b))return {ok:true,offset:i,vorkommen:a.toString('utf8').split(wort).length-1,d};}}
 return {ok:false,grund:'Download weicht anders ab als erwartet',d};}
function server(){const lg=fs.openSync(OUT+'/server-'+SP+'.log','a');return spawn('python3',['-m','http.server',String(SP),'--bind','127.0.0.1'],{cwd:REPO,stdio:['ignore',lg,lg]});}
// Befehle, die das Fenster verlassen, die Ansicht schliessen oder Dateien ausserhalb schreiben: werden in Schritt 7 nicht geklickt (im JSON aufgeführt)
const AUSLASSEN=/schliessen|beenden|vorfuehr|schau|beamer|referent|drucken|druck\.|export|pdf|herunterladen|import|oeffnen|dokument\.neu|dokument\.speichern|hilfe|app\./i;

async function eineDatei(dn){
 const FILE=DAT+'/'+dn+'.html';const ORIG=fs.readFileSync(FILE);const S0=sha(ORIG);
 const out={datei:dn,pfad:FILE,bytes:ORIG.length,shaOriginal:S0,repo:REPO,git:GIT,indexSha:INDEXSHA,chromePort:CP,serverPort:SP,start:new Date().toISOString(),schritte:{}};
 const J=OUT+'/'+dn+'.json';const save=()=>{fs.writeFileSync(J,JSON.stringify(out,null,1));fs.writeFileSync(OUT+'/'+dn+'.md',`Repo ${REPO} (git ${GIT}), neu/index.html ${k8(INDEXSHA)}, Chrome ${CP}, Server ${SP}\n\n${KOPF}\n${zeile(out)}\n`);};
 const log=(s,x)=>console.log(dn,s,JSON.stringify(x).slice(0,300));
 const DL=OUT+'/dl/'+dn;fs.rmSync(DL,{recursive:true,force:true});
 const W=await setup({datei:FILE,profil:OUT+'/profil/'+CP+'-'+dn,dl:DL+'/x',chromePort:CP,url:URL_});
 try{
 // ---- 1 Import ----
 out.schritte.import={ok:!W.setupFehler,zeiten:W.T,fehlerText:W.setupFehler||null,toasts:W.setupToasts||null,konsolenFehler:W.fehler().length,konsolenFehlerText:W.fehler().slice(0,5)};
 log('1-import',out.schritte.import);save();
 if(W.setupFehler){out.abbruch='Import/Öffnen gescheitert: '+W.setupFehler;return out;}
 const lade=async(sub)=>{const dir=DL+'/'+sub;fs.mkdirSync(dir,{recursive:true});await W.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir});await W.knopf('HTML herunterladen');const ls=()=>fs.readdirSync(dir).filter(x=>!x.endsWith('.crdownload')&&!x.startsWith('.'));for(let i=0;i<360;i++){await sleep(500);const l=ls();if(l.length===1){await sleep(1000);const l2=ls();if(l2.length===1&&l2[0]===l[0]&&fs.existsSync(path.join(dir,l[0])))return path.join(dir,l[0]);}}throw new Error('kein Download in '+sub+': '+JSON.stringify(fs.readdirSync(dir)));};
 const speichern=async()=>{await W.knopf('Speichern');await sleep(3000);};
 const quelle=()=>W.evalJs('LW.hoOriginal.quelle()');
 const hoOffen=()=>W.evalJs(`!![...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='HTML herunterladen')`);
 const q0=await quelle();out.quelleGleichDatei=Buffer.from(q0,'utf8').equals(ORIG);
 const zurueckBisAnfang=async(max)=>{let k=0,gesperrt=false;for(let i=0;i<max;i++){if((await quelle())===q0)break;const dis=await W.evalJs(`(()=>{const b=document.querySelector('[data-ho=zurueck]');return !b||b.disabled||b.getAttribute('aria-disabled')==='true'})()`);if(dis){gesperrt=true;break;}
   const rk=await W.mitte(`document.querySelector('[data-ho=zurueck]')`);await W.mouse(rk.x,rk.y);k++;await sleep(2000);}return {klicks:k,knopfGesperrt:gesperrt,quelleGleichOriginal:(await quelle())===q0};};
 // ---- 2 Speichern ohne Änderung ----
 {await speichern();const f=await lade('2-ohne-aenderung');const b=fs.readFileSync(f);out.schritte.ohneAenderung={sha:sha(b),bytes:b.length,ok:sha(b)===S0,toasts:await W.toasts(),datei:f};if(!out.schritte.ohneAenderung.ok)out.schritte.ohneAenderung.diff=bv(ORIG,b);log('2-ohne',out.schritte.ohneAenderung);save();}
 // ---- Wortsuche im Rahmen ----
 const fr=await W.rf();
 const FIND=`(()=>{const R=[];let idx=-1;const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while((t=tw.nextNode())&&R.length<60){idx++;if(t.parentElement.closest('script,style,template,[hidden],summary'))continue;const m=/(^|[^\\p{L}\\p{N}])(\\p{L}{5,12})(?![\\p{L}\\p{N}])/u.exec(t.data);if(!m)continue;const w=m[2];if((t.data.match(new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+w+'(?![\\\\p{L}\\\\p{N}])','gu'))||[]).length!==1)continue;if(!t.parentElement.getClientRects().length)continue;if(getComputedStyle(t.parentElement).visibility==='hidden')continue;R.push({idx,w})}return R})()`;
 // Lage eines Worts: erster Textknoten, der das Wort als ganzes Wort enthält (robust gegen Neuaufbau des Rahmens)
 const POSW=(w)=>`(()=>{const re=new RegExp('(^|[^\\\\p{L}\\\\p{N}])'+${JSON.stringify(w)}+'(?![\\\\p{L}\\\\p{N}])','u');const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t,m;while((t=tw.nextNode())){if(t.parentElement.closest('script,style,template'))continue;m=re.exec(t.data);if(m)break}if(!t)return null;t.parentElement.scrollIntoView({block:'center'});const off=m.index+m[1].length;const r=document.createRange();r.setStart(t,off);r.setEnd(t,off+${JSON.stringify(w)}.length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===t.parentElement||t.parentElement.contains(el)||el.contains(t.parentElement))}})()`;
 const ceDa=()=>W.fev(`!!document.querySelector('[contenteditable]:not([contenteditable=false])')`);
 const klickPos=async(js,n)=>{const p=await W.fev(js);if(!p||p.y<5||p.y>p.innerH-5||!p.trifft)return {ok:false,grund:p?(!p.trifft?'verdeckt':'ausserhalb'):'fehlt'};await sleep(300);const p2=await W.fev(js);if(!p2)return {ok:false,grund:'fehlt'};const k=fr.w/p2.innerW;await W.mouse(fr.x+p2.x*k,fr.y+p2.y*k,n);return {ok:true};};
 const doppelW=async(w)=>{const r=await klickPos(POSW(w),2);if(!r.ok)return r;await sleep(900);const ce=await ceDa();return {ok:ce,grund:ce?null:'nicht bearbeitbar',toasts:ce?[]:await W.toasts()};};
 const kand=await W.fev(FIND);out.kandidaten=kand.length;
 // ---- 3 Wortänderung ----
 let gew=null;const versuche=[];
 for(const c of kand){const r=await doppelW(c.w);versuche.push({wort:c.w,ok:r.ok,grund:r.grund});if(r.ok){gew=c;break;}await W.key('Escape');await sleep(300);if(versuche.length>=25)break;}
 out.schritte.wort={versuche:versuche.slice(-6),versucheZahl:versuche.length};
 let d3=null;
 if(gew){await W.tippe(NEU);await sleep(300);await W.key('Enter');await sleep(1500);
  const qn=await quelle();await speichern();const f=await lade('3-wort');const b=fs.readFileSync(f);d3=b;
  const p=wortPruef(ORIG,b,gew.w);Object.assign(out.schritte.wort,{wort:gew.w,neu:NEU,quelleGeaendert:qn!==q0,sha:sha(b),bytes:b.length,ok:p.ok,nurDiesesWort:p.ok,offset:p.offset,vorkommenImOriginal:p.vorkommen,grund:p.grund||null,diff:p.d,datei:f});
  try{out.schritte.wort.bytevergleichPy=execFileSync('python3',['-I',__dirname+'/bytevergleich.py',FILE,f,gew.w,NEU],{encoding:'utf8'}).trim().split('\n').slice(-2);}catch(e){out.schritte.wort.bytevergleichPy='FEHLER '+e.message.slice(0,200);}
 } else {out.schritte.wort.ok=false;out.schritte.wort.grund='kein bearbeitbares Wort gefunden (Doppelklick machte nichts bearbeitbar)';}
 log('3-wort',out.schritte.wort);save();
 // ---- 4 Bandbefehl Fett ----
 let ziel=null;   // Wort für Schritt 4 und 7
 {const s={befehl:'Fett (Band, Reiter Start)'};out.schritte.band=s;
  await W.key('Escape');await sleep(500);
  const vs=[];
  for(const c of kand){if(gew&&c.idx===gew.idx)continue;const r=await doppelW(c.w);vs.push({wort:c.w,ok:r.ok,grund:r.grund});if(r.ok){ziel=c.w;break;}await W.key('Escape');await sleep(300);if(vs.length>=25)break;}
  s.versucheZahl=vs.length;
  if(!ziel){s.ok=false;s.grund='kein Wort markierbar';}
  else{s.wort=ziel;const qv=await quelle();const vorB=d3||ORIG;
   s.markiert=await W.fev(`String(getSelection())`);
   const kp=await W.mitte(`document.querySelector('[data-befehl="text.fett"]')`);
   if(!kp){s.ok=false;s.grund='Knopf Fett nicht gefunden';}
   else{s.knopfAktiv=await W.evalJs(`document.querySelector('[data-befehl="text.fett"]').getAttribute('aria-disabled')!=='true'`);
    await W.mouse(kp.x,kp.y);await sleep(2500);s.toasts=await W.toasts();
    s.quelleGeaendert=(await quelle())!==qv;
    await W.key('Escape');await sleep(500);
    await speichern();const f=await lade('4-band');const b=fs.readFileSync(f);
    const d=bv(vorB,b);const ohneTags=x=>x.replace(/<[^>]*>/g,'');
    Object.assign(s,{sha:sha(b),bytes:b.length,datei:f,diffGegenVorher:d,nurMarkupUmWort:!d.gleich&&ohneTags(d.alt)===ohneTags(d.neu)&&d.umfeld.indexOf(ziel)>=0,ok:!d.gleich});}
  }
  log('4-band',s);save();}
 // ---- 5 Rückgängig bis zum Anfang ----
 {const s=await zurueckBisAnfang(40);out.schritte.rueckgaengig=s;
  await speichern();const f=await lade('5-rueckgaengig');const b=fs.readFileSync(f);Object.assign(s,{sha:sha(b),bytes:b.length,ok:sha(b)===S0,datei:f});if(!s.ok)s.diff=bv(ORIG,b);
  log('5-rueck',s);save();}
 // ---- 7 je Bandgruppe ein Befehl ----
 {const s={gruppen:[],ausgelassenMuster:String(AUSLASSEN)};out.schritte.bandGruppen=s;
  try{
  const OVER=`[...document.querySelectorAll('.lw-menu,.lw-katalog-galerie,.lw-bo-gruppe-pop,.lw-mat-schwebe,.lw-dialog,[role=dialog]')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed'&&e.getClientRects().length)`;
  const zu=async()=>{for(let i=0;i<3;i++){const n=await W.evalJs(OVER+'.length');if(!n)break;await W.key('Escape');await sleep(400);}};
  const vorbereiten=async()=>{await zu();await W.key('Escape');await sleep(300);if(!ziel)return false;const r1=await klickPos(POSW(ziel),1);await sleep(600);const r2=await doppelW(ziel);return r1.ok&&r2.ok;};
  const reiter=await W.evalJs(`[...document.querySelectorAll('.lw-bo-tab')].filter(b=>b.offsetParent).map(b=>({id:b.dataset.reiter,name:b.textContent.trim()}))`);
  for(const rt of reiter){
   const tp=await W.mitte(`document.querySelector('.lw-bo-tab[data-reiter="${rt.id}"]')`);await W.mouse(tp.x,tp.y);await sleep(700);
   const gruppen=await W.evalJs(`[...document.querySelectorAll('.lw-bo-gruppe')].filter(g=>g.offsetParent).map((g,i)=>({nr:i,id:g.dataset.gruppe,name:g.dataset.name,menu:g.classList.contains('lw-bo-gruppe--menu')}))`);
   for(const g of gruppen){
    const e={reiter:rt.name,gruppe:g.name||g.id,versuche:[]};s.gruppen.push(e);
    for(let v=0;v<3;v++){
     const vb=await vorbereiten();
     // Reiter erneut wählen (Doppelklick im Rahmen kann den Reiter wechseln)
     const tp2=await W.mitte(`document.querySelector('.lw-bo-tab[data-reiter="${rt.id}"]')`);await W.mouse(tp2.x,tp2.y);await sleep(500);
     const GSEL=`[...document.querySelectorAll('.lw-bo-gruppe')].filter(g=>g.offsetParent).find(x=>x.dataset.gruppe===${JSON.stringify(g.id)})`;
     let wurzel=GSEL;
     if(await W.evalJs(`(()=>{const g=${GSEL};return !!g&&g.classList.contains('lw-bo-gruppe--menu')})()`)){const op=await W.mitte(`(${GSEL}).querySelector('button')`);if(op){await W.mouse(op.x,op.y);await sleep(600);}wurzel=`document.querySelector('.lw-bo-gruppe-pop')`;}
     const knoepfe=await W.evalJs(`(()=>{const g=${wurzel};if(!g)return [];return [...g.querySelectorAll('[data-befehl],[data-funktion]')].filter(b=>b.offsetParent&&b.getAttribute('aria-disabled')!=='true'&&!b.disabled).map((b,i)=>({i,befehl:b.dataset.befehl||'',funktion:b.dataset.funktion||'',name:b.getAttribute('aria-label')||b.textContent.trim().slice(0,30),pfeil:/mit-pfe|teil-pfeil/.test(b.className)}))})()`);
     const frei=knoepfe.filter(k=>!AUSLASSEN.test(k.befehl+' '+k.name)).sort((a,b)=>(a.pfeil-b.pfeil)||(!!b.befehl-!!a.befehl));
     e.knoepfeAktiv=knoepfe.length;e.ausgelassen=knoepfe.filter(k=>AUSLASSEN.test(k.befehl+' '+k.name)).map(k=>k.befehl||k.name);
     const k=frei.filter(x=>!e.versuche.some(y=>y.name===x.name))[0];
     if(!k){if(!e.versuche.length)e.grund=knoepfe.length?'nur ausgelassene Knöpfe aktiv':'kein Knopf aktiv (Ziel: Wort markiert='+vb+')';break;}
     const qv=await quelle();const tv=await W.toasts();
     const kp=await W.mitte(`[...(${wurzel}).querySelectorAll('[data-befehl],[data-funktion]')].filter(b=>b.offsetParent&&b.getAttribute('aria-disabled')!=='true'&&!b.disabled)[${k.i}]`);
     await W.mouse(kp.x,kp.y);await sleep(1500);
     const x={name:k.name,befehl:k.befehl||k.funktion};
     const ov=await W.evalJs(OVER+`.map(e=>e.className.split(' ')[0]+': '+e.innerText.replace(/\\s+/g,' ').slice(0,60))`);
     if(ov.length){x.oeffnet=ov;const mi=await W.mitte(`(()=>{const m=document.querySelector('.lw-menu');if(!m)return null;return [...m.querySelectorAll('button,[role=menuitem],[role=menuitemradio]')].find(b=>b.offsetParent&&b.getAttribute('aria-disabled')!=='true'&&!b.disabled)})()`);
      if(mi){x.menueintrag=await W.evalJs(`(()=>{const m=document.querySelector('.lw-menu');const b=[...m.querySelectorAll('button,[role=menuitem],[role=menuitemradio]')].find(b=>b.offsetParent&&b.getAttribute('aria-disabled')!=='true'&&!b.disabled);return b.textContent.trim().slice(0,40)})()`);await W.mouse(mi.x,mi.y);await sleep(1500);}}
     await zu();
     x.quelleGeaendert=(await quelle())!==qv;x.toasts=(await W.toasts()).filter(t=>!tv.includes(t)).slice(0,3);
     e.versuche.push(x);
     if(!(await hoOffen())){e.hoGeschlossen=true;break;}
     if(x.quelleGeaendert)break;
    }
    e.aendertDatei=e.versuche.some(v=>v.quelleGeaendert);
    log('7-gruppe',{r:rt.name,g:e.gruppe,v:e.versuche.map(v=>v.befehl+(v.quelleGeaendert?'*':''))});
    if(e.hoGeschlossen)throw new Error('Ansicht nach Befehl geschlossen: '+JSON.stringify(e.versuche.slice(-1)));
   }
   save();
  }
  s.mitAenderung=s.gruppen.filter(g=>g.aendertDatei).length;
  await zu();await W.key('Escape');await sleep(500);
  s.verlauf=await W.evalJs(`LW.hoOriginal.verlaufStand?LW.hoOriginal.verlaufStand():null`).catch(()=>null);
  const z=await zurueckBisAnfang(300);s.klicksZurueck=z.klicks;s.knopfGesperrt=z.knopfGesperrt;s.quelleGleichOriginal=z.quelleGleichOriginal;
  await speichern();const f=await lade('7-bandgruppen');const b=fs.readFileSync(f);Object.assign(s,{sha:sha(b),bytes:b.length,ok:sha(b)===S0,datei:f});if(!s.ok)s.diff=bv(ORIG,b);
  }catch(x){s.ok=false;s.grund=x.message.slice(0,300);try{const z=await zurueckBisAnfang(300);s.nachFehlerZurueck=z;}catch(y){}}
  log('7-band',{gruppen:s.gruppen.length,mitAenderung:s.mitAenderung,klicks:s.klicksZurueck,ok:s.ok,grund:s.grund});save();}
 // ---- 8 Text aus Skripten ----
 {const s={};out.schritte.skriptText=s;
  try{
  const Q=await W.evalJs(`(()=>{const a=LW.hoOriginal.analyse();const o={};a.el.forEach((n,i)=>{o[i+1]=LW.hoQuelle.textknoten(a,i+1).map(t=>t.wert)});return o})()`);
  const SUCHE=`(()=>{const Q=${JSON.stringify(Q)};let ATTR=null;for(const e of document.querySelectorAll('*')){for(const a of e.attributes){if(/^data-lw-q-/.test(a.name)){ATTR=a.name;break}}if(ATTR)break}
   const OHNE={script:1,style:1,template:1};const nm=n=>String(n.localName||'').toLowerCase();
   function texte(n,aus){if(OHNE[nm(n)])return aus;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)aus.push(k);else if(k.nodeType===1&&!OHNE[nm(k)])texte(k,aus)}return aus}
   const stat=new Map();const status=e=>{if(stat.has(e))return stat.get(e);const q=e.getAttribute(ATTR);const ist=texte(e,[]).map(t=>t.data),soll=Q[q]||[];const cn=document.querySelectorAll('['+ATTR+'="'+q+'"]').length;const s=cn!==1?'kopie':(ist.length===soll.length&&ist.every((v,i)=>v===soll[i]))?'ok':'anders';stat.set(e,s);return s};
   const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;const st=new Map();let sichtbar=0;
   while(t=tw.nextNode()){const p=t.parentElement;if(!p||p.closest('script,style,template'))continue;if(!/\\p{L}{2,}/u.test(t.data))continue;if(!p.getClientRects().length||getComputedStyle(p).visibility==='hidden')continue;sichtbar++;
    let e=p;while(e&&!e.hasAttribute(ATTR))e=e.parentElement;const s=e?status(e):'ohneStempel';if(s==='ok')continue;
    if(!st.has(p))st.set(p,{art:s,t});}
   window.__emStellen=[...st.values()].map(x=>x.t);const arten={};st.forEach(v=>arten[v.art]=(arten[v.art]||0)+1);
   return {attr:ATTR,sichtbareTextknoten:sichtbar,stellen:st.size,arten,beispiele:[...st.values()].slice(0,5).map(v=>v.t.data.trim().slice(0,40))}})()`;
  Object.assign(s,await W.fev(SUCHE));
  const n=s.stellen,schritt=Math.max(1,Math.ceil(n/SKMAX));const idx=[];for(let i=0;i<n&&idx.length<SKMAX;i+=schritt)idx.push(i);
  s.geprueft=0;s.bearbeitbar=0;s.abgelehnt=0;s.nichtErreichbar=0;s.meldungen={};s.bearbeitbarBeispiele=[];
  const POSI=i=>`(()=>{if(!window.__emStellen)return null;const t=window.__emStellen[${i}];if(!t||!t.isConnected)return null;t.parentElement.scrollIntoView({block:'center'});const m=/\\p{L}{2,}/u.exec(t.data);const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const b=r.getBoundingClientRect();const el=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x+b.width/2,y:b.y+b.height/2,innerW:innerWidth,innerH:innerHeight,trifft:!!el&&(el===t.parentElement||t.parentElement.contains(el)),wort:m[0]}})()`;
  for(const i of idx){if(!(await W.fev(`!!window.__emStellen&&window.__emStellen[${i}]&&window.__emStellen[${i}].isConnected`)))await W.fev(SUCHE);
   const tv=await W.toasts();const r=await klickPos(POSI(i),2);if(!r.ok){s.nichtErreichbar++;continue;}
   await sleep(900);s.geprueft++;const ce=await ceDa();
   if(ce){s.bearbeitbar++;if(s.bearbeitbarBeispiele.length<5)s.bearbeitbarBeispiele.push(await W.fev(`String(document.querySelector('[contenteditable]:not([contenteditable=false])').textContent).trim().slice(0,40)`));}
   else{s.abgelehnt++;const nt=(await W.toasts()).filter(t=>!tv.includes(t));const m=nt[0]||'(keine Meldung)';s.meldungen[m]=(s.meldungen[m]||0)+1;}
   await W.key('Escape');await sleep(400);}
  s.quelleUnveraendert=(await quelle())===q0;
  }catch(x){s.grund=x.message.slice(0,300);}
  log('8-skript',s);save();}
 out.konsolenFehlerVorNeuladen=W.fehler().length;
 // ---- 6 Neu laden ----
 {const s={};out.schritte.neuLaden=s;
  if((await quelle())!==q0){s.hinweis='Quelle vor dem Neuladen nicht = Original';}
  await W.ladeSeite();
  const e=await W.evalJs(`(async()=>{if(LW.ablage.bereit)await LW.ablage.bereit;const l=await LW.ablage.liste();const r={zahl:l.length,titel:l.map(x=>x.titel)};if(l.length){const d=await LW.ablage.laden(l[0].id);r.id=l[0].id;const tx=typeof d.dateitext==='string'?d.dateitext:(d.seiten||[]).map(s=>s&&typeof s.ho==='string'?s.ho:'').join('');r.textLaenge=tx.length;
   if(tx){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(tx));r.sha=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');}}return r})()`);
  Object.assign(s,{ablage:e,ok:e.sha===S0});
  try{const ti=e.titel&&e.titel[0];const p=await W.mitte(`[...document.querySelectorAll('button.lw-karte-offen')].find(x=>x.offsetParent&&x.querySelector('.lw-karte-titel')&&x.querySelector('.lw-karte-titel').textContent.trim()===${JSON.stringify(ti||'')})`);
   s.bibliothekTreffer=!!p;
   if(p){await W.mouse(p.x,p.y);
    for(let i=0;i<100;i++){await sleep(200);if(await hoOffen())break;
     if(i===15){const ob=await W.mitte(`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Original bearbeiten')`);if(ob){s.originalBearbeitenGeklickt=true;await W.mouse(ob.x,ob.y);}}}
    await sleep(2000);
    const da=await hoOffen();s.wiederGeoeffnet=da;
    if(da){const qq=await quelle();s.quelleSha=sha(Buffer.from(qq,'utf8'));const f=await lade('6-neu-geladen');const b=fs.readFileSync(f);Object.assign(s,{downloadSha:sha(b),downloadOk:sha(b)===S0,datei:f});}}
  }catch(x){s.wiederOeffnenFehler=x.message.slice(0,300);}
  log('6-neu',s);save();}
 out.konsolenFehler=W.fehler().length;out.konsolenFehlerText=W.fehler().slice(0,8);
 }catch(e){out.skriptFehler=e.message.slice(0,500);console.error('FEHLER',dn,e.message);}
 finally{save();try{await W.stop();}catch(e){}}
 if(!opt.ohnePdf){await pdfSchritt(dn,FILE,out);}
 out.ende=new Date().toISOString();save();
 return out;
}

// ---- 9 PDF über Desktop-Nachbau ----
async function pdfSchritt(dn,FILE,out){
 const s={weg:'Desktop-Nachbau (desktop.js), Öffnen per LW.hoOriginal.ausText wie n4, Klick auf Knopf «PDF mit Feldern» (data-ho=pdf)'};out.schritte.pdf=s;
 const ORDNER=OUT+'/pdf/'+dn;fs.rmSync(ORDNER,{recursive:true,force:true});fs.mkdirSync(ORDNER,{recursive:true});
 const KOPIE=ORDNER+'/'+dn+'.html';fs.copyFileSync(FILE,KOPIE);
 const HOME=OUT+'/home/'+CP+'-'+dn;fs.rmSync(HOME,{recursive:true,force:true});
 const D=nachbau(HOME);const DLP=ORDNER+'/dl';
 let W;
 try{
  W=await setup({datei:KOPIE,profil:OUT+'/profil/'+CP+'-'+dn+'-pdf',dl:DLP,chromePort:CP,url:URL_,desktop:D,nurLaden:true});
  if(W.setupFehler)throw new Error(W.setupFehler);
  s.appDa=await W.evalJs(`!!(LW.app&&LW.app.da&&LW.app.da())`);
  const text=fs.readFileSync(KOPIE,'utf8');
  s.geoeffnet=await W.evalJs(`LW.hoOriginal.ausText(${JSON.stringify(text)},${JSON.stringify(dn+'.html')},{dateiPfad:${JSON.stringify(KOPIE)},dateiSha:${JSON.stringify(sha(Buffer.from(text,'utf8')))},dateiBom:false}).then(r=>({bauart:r&&r.stand&&r.stand.bauart,seiten:r&&r.doc&&r.doc.seitenZahl}),e=>({fehler:String(e&&e.message||e)}))`);
  for(let i=0;i<120;i++){await sleep(500);if(await W.evalJs(`!!document.querySelector('.lw-ho-rahmen')`))break;}await sleep(4000);
  s.html=await W.fev(`(()=>{const q=s=>[...document.querySelectorAll(s)];const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};return {seiten:q('section.page,div.page').length,felder:q('[data-feld], textarea, input:not([type=hidden]):not([type=button]):not([type=submit]), select, [contenteditable]:not([contenteditable=false])').filter(v).length}})()`).catch(e=>({fehler:e.message}));
  const kp=await W.mitte(`document.querySelector('[data-ho=pdf]')`);if(!kp)throw new Error('Knopf «PDF mit Feldern» nicht da');
  s.knopfTitel=await W.evalJs(`document.querySelector('[data-ho=pdf]').title||''`);
  const t0=Date.now();await W.mouse(kp.x,kp.y);
  let dialog='';for(let i=0;i<600;i++){await sleep(500);dialog=await W.evalJs(`[...document.querySelectorAll('.lw-dialog,[role=dialog]')].filter(e=>e.getClientRects().length).map(x=>x.innerText.replace(/\\s+/g,' ')).join(' || ')`);if(dialog&&!/läuft|erzeug|wird/i.test(dialog.slice(0,80)))break;if(i>20&&!dialog){const t=await W.toasts();if(t.length){s.toasts=t;break;}}}
  s.dauerMs=Date.now()-t0;s.dialog=dialog.slice(0,600);
  s.chromeBefehle=D.log.length;
  const finde=(d)=>{const r=[];if(!fs.existsSync(d))return r;for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())r.push(...finde(p));else if(/\.pdf$/i.test(e.name))r.push(p);}return r;};
  const pdfs=[...finde(HOME),...finde(DLP)];s.pdfDateien=pdfs;
  if(!pdfs.length){s.grund='kein PDF entstanden'+(s.toasts?': '+s.toasts.join(' / '):dialog?': '+dialog.slice(0,200):'');}
  else{try{s.pdf=JSON.parse(execFileSync('python3',['-I',__dirname+'/pdfzaehl.py',pdfs[0]],{encoding:'utf8'}));}catch(e){s.grund='pdfzaehl: '+e.message.slice(0,200);}}
  s.konsolenFehler=W.fehler().length;
 }catch(e){s.grund=(s.grund||'')+e.message.slice(0,300);}
 finally{if(W)try{await W.stop();}catch(e){}}
 // Kopie unverändert?
 s.kopieUnveraendert=shaF(KOPIE)===out.shaOriginal;s.arbeitsdateiWeg=!fs.readdirSync(ORDNER).some(f=>/lw-druck/.test(f));
 console.log(dn,'9-pdf',JSON.stringify(s).slice(0,300));
}

(async()=>{
 fs.mkdirSync(OUT,{recursive:true});
 const nDl=()=>fs.readdirSync(process.env.HOME+'/Downloads').filter(x=>!x.startsWith('.')).length;
 const vorDl=nDl();
 const srv=server();await sleep(1500);
 try{for(const dn of NAMEN){const o=await eineDatei(dn);o.downloadsVorher=vorDl;o.downloadsNachher=nDl();fs.writeFileSync(OUT+'/'+dn+'.json',JSON.stringify(o,null,1));}}
 finally{srv.kill();}
 gesamt(OUT);
 console.log(`~/Downloads vorher ${vorDl}, nachher ${nDl()}`);
 console.log(fs.readFileSync(OUT+'/tabelle.md','utf8'));
})();
