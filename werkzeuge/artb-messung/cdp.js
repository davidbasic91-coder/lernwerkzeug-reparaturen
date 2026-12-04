// Minimaler CDP-Client (Node, ohne Pakete). Nutzung: const {start}=require('./cdp.js')
const {spawn}=require('child_process');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
async function start(profil,port=9471){
  const p=spawn(CHROME,['--headless=new','--user-data-dir='+profil,'--remote-debugging-port='+port,'--no-first-run','--use-mock-keychain','--password-store=basic','--allow-file-access-from-files','about:blank'],{stdio:'ignore'});
  let ws,tries=0,list;
  while(tries++<60){try{list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();if(list.find(x=>x.type==='page'))break;}catch(e){}await new Promise(r=>setTimeout(r,250));}
  const pg=list.find(x=>x.type==='page');
  ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={},ev=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}else ev.push(d);};
  const send=(method,params={},sid)=>new Promise((res,rej)=>{const i=++id;pend[i]=d=>d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);const m={id:i,method,params};if(sid)m.sessionId=sid;ws.send(JSON.stringify(m));});
  const evalJs=async(expr,await_=true)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:await_,returnByValue:true,timeout:600000});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,800));return r.result.value;};
  const stop=async()=>{try{await send('Browser.close');}catch(e){}try{ws.close();}catch(e){}p.kill();};
  await send('Page.enable');await send('Runtime.enable');
  return {send,evalJs,stop,ev};
}
module.exports={start};
