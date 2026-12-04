(()=>{const Q=__Q__;let ATTR=null;for(const e of document.querySelectorAll('*')){for(const a of e.attributes){if(/^data-lw-q-/.test(a.name)){ATTR=a.name;break}}if(ATTR)break}
   const OHNE={script:1,style:1,template:1};const nm=n=>String(n.localName||'').toLowerCase();
   function texte(n,aus){if(OHNE[nm(n)])return aus;for(let k=n.firstChild;k;k=k.nextSibling){if(k.nodeType===3)aus.push(k);else if(k.nodeType===1&&!OHNE[nm(k)])texte(k,aus)}return aus}
   const stat=new Map();const status=e=>{if(stat.has(e))return stat.get(e);const q=e.getAttribute(ATTR);const ist=texte(e,[]).map(t=>t.data),soll=Q[q]||[];const cn=document.querySelectorAll('['+ATTR+'="'+q+'"]').length;const s=cn!==1?'kopie':(ist.length===soll.length&&ist.every((v,i)=>v===soll[i]))?'ok':'anders';stat.set(e,s);return s};
   const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;const st=new Map();let sichtbar=0;
   while(t=tw.nextNode()){const p=t.parentElement;if(!p||p.closest('script,style,template'))continue;if(!/\\p{L}{2,}/u.test(t.data))continue;if(!p.getClientRects().length||getComputedStyle(p).visibility==='hidden')continue;sichtbar++;
    let e=p;while(e&&!e.hasAttribute(ATTR))e=e.parentElement;const s=e?status(e):'ohneStempel';if(s==='ok')continue;
    if(!st.has(p))st.set(p,{art:s,t});}
   window.__emStellen=[...st.values()].map(x=>x.t);const arten={};st.forEach(v=>arten[v.art]=(arten[v.art]||0)+1);
   return {attr:ATTR,sichtbareTextknoten:sichtbar,stellen:st.size,arten,beispiele:[...st.values()].slice(0,5).map(v=>v.t.data.trim().slice(0,40))}})()