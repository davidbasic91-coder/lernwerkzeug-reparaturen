// Minimaler CDP-Client (Node, ohne Pakete), nach nacht/m1b/mess/cdp.js (endmessung). Eigener Port und Profil, mock-keychain, Downloads in den Scratchpad.
// opts.onEvent(d, send): jedes Ereignis ohne id (z. B. Runtime.bindingCalled für den Desktop-Nachbau).
const {spawn}=require('child_process');
const CHROME=process.env.EM_CHROME||'/usr/bin/google-chrome';
async function start(profil,port,dl,opts={}){
  const p=spawn(CHROME,['--headless=new','--no-sandbox','--disable-gpu','--user-data-dir='+profil,'--remote-debugging-port='+port,'--no-first-run','--no-default-browser-check','--use-mock-keychain','--password-store=basic','about:blank'],{stdio:'ignore'});
  let ws,tries=0,list;
  while(tries++<80){try{list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();if(list.find(x=>x.type==='page'))break;}catch(e){}await new Promise(r=>setTimeout(r,250));}
  const pg=list&&list.find(x=>x.type==='page');if(!pg)throw new Error('Chrome auf Port '+port+' antwortet nicht (Port belegt?)');
  ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={},ev=[];
  const send=(method,params={},sid)=>new Promise((res,rej)=>{const i=++id;pend[i]=d=>d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);const m={id:i,method,params};if(sid)m.sessionId=sid;ws.send(JSON.stringify(m));});
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}else{
    if(d.method==='Target.attachedToTarget'){const s=d.params.sessionId;(async()=>{try{await send('Runtime.enable',{},s);await send('Log.enable',{},s);}catch(e){}if(d.params.waitingForDebugger){try{await send('Runtime.runIfWaitingForDebugger',{},s);}catch(e){}}})();}
    if(opts.onEvent)try{opts.onEvent(d,send);}catch(e){}
    ev.push(d);}};
  const evalJs=async(expr,await_=true)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:await_,returnByValue:true,timeout:600000});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,800));return r.result.value;};
  const stop=async()=>{try{await Promise.race([send('Browser.close'),new Promise(r=>setTimeout(r,8000))]);}catch(e){}try{ws.close();}catch(e){}p.kill();};
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dl});
  await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
  return {send,evalJs,stop,ev,proc:p};
}
module.exports={start};
