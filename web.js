// After sign-in, before the app opens: fetch the app's files from the locked server when this browser doesn't have the newest ones. Checked by fingerprint.
(()=>{const base=new URL('./',location.href).href,TY={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',wasm:'application/wasm',pdf:'application/pdf',glb:'model/gltf-binary',txt:'text/plain'};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
// Tells sw.js that this browser was just checked, so the next opening of the app itself may go ahead. Any other way in (a refresh, a saved tab) comes through this page first.
const go=async()=>(await caches.open('hm-pub')).put(base+'__go',new Response(String(Date.now())));
window.hmBefore=async(...a)=>{await get1(...a);await go()};
const get1=async(api,key,token,say)=>{
 if(!('serviceWorker'in navigator)||!window.DecompressionStream)throw new Error('This browser is too old. Open Shamrocket in the newest Edge or Chrome.');
 await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await Promise.race([new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true})),new Promise(r=>setTimeout(r,4000))]);
 const get=f=>fetch(api+'/storage/v1/object/authenticated/web/'+f,{cache:'no-store',headers:{apikey:key,authorization:'Bearer '+token}}).then(r=>{if(!r.ok)throw new Error('files '+r.status);return r}),C=await caches.open('hm-app'),H=base+'__have',have=await C.match(H).then(r=>r?r.json():{});
 let cur;try{cur=await(await get('current.json?t='+Date.now())).json()}catch(e){if(Object.keys(have).length)return;throw e}
 const need=cur.packs.filter(p=>!have[p.name]||have[p.name].sha!==p.sha),all=need.reduce((a,p)=>a+p.size,0);let got=0;
 for(const p of need){const r=(await get(p.file)).body.getReader(),B=[];for(;;){const{done,value}=await r.read();if(done)break;B.push(value);got+=value.length;say((Object.keys(have).length?'Updating Shamrocket… ':'Getting Shamrocket ready, the first time only… ')+Math.min(99,Math.round(got/all*100))+'%')}
  const b=new Blob(B),raw=await b.arrayBuffer();if(hex(await crypto.subtle.digest('SHA-256',raw))!==p.sha)throw new Error('A file did not arrive whole.');
  const u=await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(u).getUint32(0),L=JSON.parse(new TextDecoder().decode(new Uint8Array(u,4,n)));let at=4+n;const now=new Set();
  for(const[f,size]of L){await C.put(base+f,new Response(new Uint8Array(u,at,size),{headers:{'content-type':TY[f.split('.').pop().toLowerCase()]||'application/octet-stream'}}));at+=size;now.add(f)}
  for(const f of(have[p.name]||{}).files||[])if(!now.has(f))await C.delete(base+f);
  have[p.name]={sha:p.sha,files:[...now]};await C.put(H,new Response(JSON.stringify(have)))}
}})();
