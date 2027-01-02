// Prima la rete, così si gioca sempre all'ultima versione; se internet manca o non fa in fretta si parte dalla copia tenuta da parte
// e quella nuova, che intanto finisce di scaricarsi, si usa alla prossima apertura.
// I suoni non passano di qui: li tiene il gioco, nel cassetto panetta-suoni.
const C='panettabeta-app',PAZIENZA=1500,dopo=(ms,v)=>new Promise(f=>setTimeout(()=>f(v),ms));
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  // le copie vecchie aspettano i caratteri da Google: se non arrivano si va avanti senza
  if(u.hostname==='fonts.googleapis.com')return e.respondWith(Promise.race([fetch(q),dopo(PAZIENZA)]).catch(()=>0).then(r=>r||new Response('',{headers:{'content-type':'text/css'}})));
  if(q.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/suoni/'))return;
  const k=u.origin+u.pathname,cass=caches.open(C).catch(()=>null),copia=cass.then(c=>c?.match(k)).catch(()=>null);let finito;e.waitUntil(new Promise(f=>finito=f));
  const risp=fetch(k,{cache:'no-cache'});risp.catch(finito);
  e.respondWith((async()=>{
    // anche il cassetto del telefono a volte si incanta: dopo un po' si va avanti senza
    const v=await Promise.race([copia,dopo(PAZIENZA,null)]);
    const rete=risp.then(r=>{const t=r.headers.get('etag'),nuova=r.ok&&(!v||!t||v.headers.get('etag')!==t),d=nuova?r.clone():null,messa=d?cass.then(c=>c?.put(k,d)).catch(()=>{}):Promise.resolve();messa.then(finito);return{r,messa,nuova}});rete.catch(()=>{});
    if(!v)return rete.then(q=>q.r).catch(async x=>{const w=await copia;if(w)return w;throw x}); // prima volta: si mostra man mano che arriva
    return Promise.race([rete.then(async q=>{if(!q.r.ok)return v;if(!q.nuova){q.r.body?.cancel().catch(()=>{});return v}await q.messa;return q.r}).catch(()=>v),dopo(PAZIENZA).then(()=>v.clone())])})())});
