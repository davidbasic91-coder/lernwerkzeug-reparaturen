// nacht-artb: Formatieren (Fett) auf Text aus Skript-Quellen. Aufruf: node fett.js <kurz> "<Text im Knoten>" [wort]
const setup=require('./lib.js');const fs=require('fs');const path=require('path');const crypto=require('crypto');
const D=__dirname, A=path.join(D,'../dateien');
const [kurz,suche,wortArg]=process.argv.slice(2);const FILE=path.join(A,kurz+'.html');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
(async()=>{
 const W=await setup(FILE,'p-fett-'+kurz+'-'+Date.now());
 const q0=await W.evalJs('LW.hoOriginal.quelle()');
 const R=await W.rf();
 const FIND=`(()=>{const OHNE={SCRIPT:1,STYLE:1,TEMPLATE:1};const l=[];(function t(n){if(n.nodeType===1&&OHNE[n.tagName.toUpperCase()])return;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)l.push(k);else if(k.nodeType===1&&!OHNE[k.tagName.toUpperCase()])t(k);}})(document);
  const x=l.find(n=>n.data.includes(${JSON.stringify(suche)}));if(!x)return null;const w=${JSON.stringify(wortArg||'')}||(/[A-Za-zÄÖÜäöüß]{3,}/.exec(x.data)||[''])[0];const i=x.data.indexOf(w);const r=document.createRange();r.setStart(x,i);r.setEnd(x,i+w.length);const b=r.getBoundingClientRect();
  const det=[];for(let p=x.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)det.push(p);const d=det[det.length-1];const sm=d?d.querySelector(':scope>summary').getBoundingClientRect():null;
  return {wert:x.data.slice(0,80),wort:w,rect:{x:b.x+b.width/2,y:b.y+b.height/2,w:b.width},innerH:innerHeight,zu:!!d,summary:sm&&{x:sm.x+20,y:sm.y+sm.height/2}};})()`;
 let f=await W.fev(FIND);console.log('ziel',JSON.stringify(f));if(!f)throw new Error('nicht gefunden');
 const rollen=async()=>{for(let i=0;i<60;i++){f=await W.fev(FIND);const y=f.zu?f.summary.y:f.rect.y;if(y>60&&y<f.innerH-150&&(f.zu||f.rect.w>0))return;await W.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:R.x+R.w/2,y:R.y+R.h/2,deltaX:0,deltaY:Math.max(-600,Math.min(600,y-f.innerH/2))});await W.sleep(300);}};
 await rollen();for(let i=0;i<3&&f.zu;i++){await W.mouse(R.x+f.summary.x,R.y+f.summary.y);await W.sleep(800);await rollen();}
 await W.sleep(400);f=await W.fev(FIND);
 await W.mouse(R.x+f.rect.x,R.y+f.rect.y,2);await W.sleep(1200);
 console.log('auswahl im Rahmen',JSON.stringify(await W.fev(`(()=>{const ce=document.querySelector('[contenteditable]');return {ce:ce&&ce.tagName+'.'+ce.className,sel:String(getSelection())}})()`)));
 console.log('holeAuswahl',JSON.stringify(await W.evalJs(`LW.hoOriginal.holeAuswahl().then(m=>JSON.stringify(m))`)));
 const kp=await W.mitte(`document.querySelector('[data-befehl="text.fett"]')`);console.log('knopf',JSON.stringify(kp));
 if(kp){const t0=await W.toasts();await W.mouse(kp.x,kp.y);await W.sleep(2500);console.log('toasts',JSON.stringify((await W.toasts()).filter(x=>!t0.includes(x))));}
 console.log('quelle geändert',(await W.evalJs('LW.hoOriginal.quelle()'))!==q0);
 await W.shot('fett-'+kurz);
 await W.stop();
})().catch(e=>{console.error('FEHLER',e.stack);process.exit(1)});
