const CACHE='33rpm-static-v11-20261221';
const SHELL=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./guide.html'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('33rpm-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 if(u.pathname===new URL('./guide.html',self.registration.scope).pathname){
  event.respondWith(caches.match('./guide.html').then(hit=>hit||fetch(r)));return;
 }
 if(r.mode==='navigate'){
  event.respondWith(fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put('./index.html',res.clone());}return res;}).catch(()=>caches.match('./index.html')));
 }else if(SHELL.some(p=>new URL(p,self.registration.scope).href===u.href)){
  event.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
 }
});
