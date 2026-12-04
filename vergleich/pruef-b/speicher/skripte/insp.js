const verbinde=require('./lib.js');
(async()=>{const W=await verbinde(9602,'/tmp/claude-0/s/038072112491/scratchpad/sp/dl','x',true);
 console.log(W.fsid());
 const r=await W.fev(process.argv[2]);console.log(JSON.stringify(r,null,1).slice(0,3000));process.exit(0)})();
