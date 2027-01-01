// Cache only the public launcher and icon. All other requests use the network as usual.
// Never use a request containing a query string or fragment as a cache key.
const NAME='opal-static-start-v1',home=new URL('./',self.registration.scope),icon=new URL('icon180.png',home);
async function staticFile(file){
 const dest=file.href,cache=await caches.open(NAME),ctrl=new AbortController();
 const timer=setTimeout(()=>ctrl.abort(),8000);
 try{
  const r=await fetch(dest,{cache:'no-store',redirect:'error',signal:ctrl.signal});
  if(!r.ok)throw Error();
  const b=await r.arrayBuffer();
  if(file===home&&!new TextDecoder().decode(b).includes('opal-locked-start-v1'))throw Error();
  const copy=new Response(b,{headers:{'Content-Type':file===home?'text/html; charset=utf-8':'image/png','Referrer-Policy':'no-referrer','Cache-Control':'no-store'}});
  try{await cache.put(dest,copy.clone())}catch{}
  return copy
 }catch{
  return (await cache.match(dest))||new Response('Reconnect to load Opal Weather.',{status:503,headers:{'Content-Type':'text/plain'}})
 }finally{clearTimeout(timer)}
}
self.addEventListener('install',e=>e.waitUntil(Promise.all([staticFile(home),staticFile(icon)]).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==home.origin)return;
 if(r.mode==='navigate'&&(u.pathname===home.pathname||u.pathname===home.pathname+'index.html'))e.respondWith(staticFile(home));
 else if(u.pathname===icon.pathname)e.respondWith(staticFile(icon))
});
