// Wettlauf-Messung: Verknüpfen, nach Verzögerung d den zweiten Rahmen anklicken und «Verknüpfung aufheben»; Zeitstempel in der Seite
const lib=require('/tmp/claude-0/s/114070685768/scratchpad/wt/par-b/material-bau/werkzeug/np-b-lauf/lib.js');
const D=(process.argv[2]||'0,300,450,550,700').split(',').map(Number),N=+process.argv[3]||2;
(async()=>{const h=await lib.start();const {ev,fev,klick,warte}=h;const alle=[];
try{for(const d of D)for(let n=0;n<N;n++){await h.oeffne('lzk210-lernende.html');await h.ruhe();
const A=await fev(`(function(){for(var n=document.body;n;n=n.firstElementChild)for(var i=0;i<n.attributes.length;i++)if(/^data-lw-q/.test(n.attributes[i].name))return n.attributes[i].name;})()`);
const pt=async q=>fev(`(function(){var e=document.querySelector('[${A}="${q}"]');e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();for(var j=1;j<12;j++)for(var i=1;i<12;i++){var x=r.left+r.width*i/12,y=r.top+r.height*j/12;if(document.elementFromPoint(x,y)===e)return {x:x,y:y};}})()`);
let p=await pt(94);await klick(p.x,p.y);await warte(700);
await ev(`(function(){window.__t=[];var t0=performance.now();window.__t0=t0;if(window.__inst)return 1;window.__inst=1;var t0=performance.now();var log=function(s){window.__t.push([Math.round(performance.now()-window.__t0),s]);};window.__log=log;
var O=LW.hoOriginal,oa=O.aendere;O.aendere=function(ti,neu,o){log('aendere «'+ti+'» kette='+/data-lw-kette/.test(neu)+(o&&o.anhaengen?' anhaengen':''));return oa.apply(this,arguments);};
var os=O.sende;var slow=+(${process.env.SLOW||0});O.sende=function(m){if(slow&&m&&m.art==='pb-flussmiss'){log('flussmiss gesendet, verzögert um '+slow);var th=this,ar=arguments;setTimeout(function(){log('flussmiss weitergegeben');os.apply(th,ar);},slow);return;}return os.apply(this,arguments);};var pf=LW.hoPB.fliesse;LW.hoPB.fliesse=function(ti,src,o){log('fliesse START «'+ti+'» still='+!!(o&&o.still)+' kette='+/data-lw-kette/.test(src));var r=pf.apply(this,arguments);r.then(function(x){log('fliesse ENDE «'+ti+'» -> '+x+' veraltet='+!!LW.hoPB.veraltet);});return r;};
LW.an('ho-pb-flussmass',function(m){log('flussmass nr='+m.nr);});LW.an('ho-quelle',function(){log('ho-quelle');});1;})()`);
await ev('Promise.resolve(LW.hoBand.fuehre("kette.verknuepfen"));1');await warte(300);
p=await pt(107).catch(()=>null);
const q2=await fev(`(function(){var e=document.querySelector('[data-lw-kette="k1:2"]');return e?+e.getAttribute('${A}'):0;})()`);
let q=q2||104;p=await pt(q);await ev('window.__log("klick auf Ziel")');await klick(p.x,p.y);
// warten, bis Verknüpfen geschrieben ist
for(let i=0;i<60;i++){await warte(50);if(await ev('window.__t.some(function(x){return /Verknüpfung erstellen/.test(x[1])&&/^\\d+$/.test(String(x[0]))&&/aendere/.test(x[1]);})'))break;}
await warte(d);
const q3=await fev(`(function(){var e=document.querySelector('[data-lw-kette="k1:2"]');return e?+e.getAttribute('${A}'):0;})()`);
p=await pt(q3);await ev('window.__log("klick Wahl 2. Rahmen")');await klick(p.x,p.y);
for(let i=0;i<40;i++){if(await ev('(LW.hoOriginal.wahl()||{}).q')===q3)break;await warte(25);}
await ev('window.__log("trennen")');await ev('Promise.resolve(LW.hoBand.fuehre("kette.trennen")).then(function(x){window.__log("trennen -> "+x);})');
await warte(3500);
const chain=await ev('/data-lw-kette/.test(LW.hoOriginal.quelle())');const st=await ev('JSON.stringify(LW.hoOriginal.verlaufStand())');const t=await ev('window.__t');
alle.push({d,chainDanach:chain,stand:st,t});console.log('d='+d,'Kette danach:',chain,st,'Schritte-Log:',t.filter(x=>/aendere|ENDE|START/.test(x[1])).length);if(chain||process.env.ALLES)console.log(t.map(x=>x.join(' ')).join('\n'));}
}catch(e){console.log(e.stack)}await h.ende();})();
