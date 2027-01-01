// FİRİ GAMES: önce internetten en güncel hali alınır, internet yoksa son kaydedilen açılır
const C="firi-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/api/"))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("/"))));
});
// telefon bildirimi
self.addEventListener("push",e=>{let m={};try{m=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(m.t||"FİRİ GAMES",{body:m.b||"Yeni bir mesajın var.",icon:"/icon-192.png",badge:"/icon-192.png",tag:m.g||"firi",lang:"tr"}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const w=l[0];return w?w.focus():self.clients.openWindow("/?k=bildirim")}))});
