// Prima la rete, così si gioca sempre all'ultima versione; se manca internet si usa la copia tenuta da parte.
const C='panetta-app';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  const k=u.origin+u.pathname;e.respondWith((async()=>{const c=await caches.open(C);
    try{const r=await fetch(k,{cache:'no-cache'});if(r.ok){const v=await c.match(k),t=r.headers.get('etag');if(!v||!t||v.headers.get('etag')!==t)e.waitUntil(c.put(k,r.clone()).catch(()=>{}))}return r}
    catch(x){const v=await c.match(k);if(v)return v;throw x}})())});
