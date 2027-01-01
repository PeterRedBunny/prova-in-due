// Prima la rete, così si gioca sempre all'ultima versione; se internet manca o non fa in fretta si parte dalla copia tenuta da parte
// e quella nuova, che intanto finisce di scaricarsi, si usa alla prossima apertura.
// I suoni non passano di qui: li tiene il gioco, nel cassetto panetta-suoni.
const C='panetta-app',PAZIENZA=1500;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  // le copie vecchie aspettano i caratteri da Google: se non arrivano si va avanti senza
  if(u.hostname==='fonts.googleapis.com')return e.respondWith(Promise.race([fetch(q),new Promise(f=>setTimeout(f,PAZIENZA))]).catch(()=>0).then(r=>r||new Response('',{headers:{'content-type':'text/css'}})));
  if(q.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/suoni/'))return;
  const k=u.origin+u.pathname;let finito;e.waitUntil(new Promise(f=>finito=f));
  e.respondWith((async()=>{const c=await caches.open(C).catch(()=>null),v=await c?.match(k).catch(()=>null);
    const rete=fetch(k,{cache:'no-cache'}).then(r=>{const t=r.headers.get('etag'),nuova=r.ok&&c&&(!v||!t||v.headers.get('etag')!==t),messa=nuova?c.put(k,r.clone()).catch(()=>{}):Promise.resolve();messa.then(finito);return{r,messa,nuova}});rete.catch(finito);
    if(!v)return(await rete).r; // prima volta: si mostra man mano che arriva
    return Promise.race([rete.then(async q=>{if(!q.nuova){q.r.body?.cancel().catch(()=>{});return v}await q.messa;return q.r}).catch(()=>v),new Promise(f=>setTimeout(()=>f(v.clone()),PAZIENZA))])})())});
