// Prima la rete, così si gioca sempre all'ultima versione; se internet manca o ci mette troppo si usa la copia tenuta da parte.
// I suoni non passano di qui: li tiene il gioco, nel cassetto panetta-suoni.
const C='panetta-app',PAZIENZA=4000;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/suoni/'))return;
  const k=u.origin+u.pathname,rete=(async()=>{const c=await caches.open(C),r=await fetch(k,{cache:'no-cache'});if(r.ok){const v=await c.match(k),t=r.headers.get('etag');if(!v||!t||v.headers.get('etag')!==t)await c.put(k,r.clone()).catch(()=>{})}return r})();
  e.waitUntil(rete.catch(()=>{}));
  e.respondWith((async()=>{const v=await(await caches.open(C)).match(k);if(!v)return rete;
    return Promise.race([rete.catch(()=>v),new Promise(f=>setTimeout(()=>f(v.clone()),PAZIENZA))])})())});
