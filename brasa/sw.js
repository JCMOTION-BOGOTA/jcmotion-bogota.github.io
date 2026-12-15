/* Brasa Mayor · avisos con la app cerrada */
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
 let m={};try{m=e.data?e.data.json():{}}catch(_){m={body:e.data?e.data.text():''}}
 e.waitUntil((async()=>{
  await self.registration.showNotification(m.title||'Brasa Mayor',{body:m.body||'',tag:m.tag||undefined,renotify:!!m.tag,icon:'icon-192.png',badge:'icon-192.png',data:{tab:m.tab||''},vibrate:[120,60,120]});
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});cs.forEach(c=>c.postMessage({push:m}));
 })());
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const tab=(e.notification.data||{}).tab||'';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
  const c=l.find(x=>/app\.html/.test(x.url));
  if(c){c.postMessage({tab});return c.focus()}
  return self.clients.openWindow('app.html'+(tab?'#'+tab:''));
 }));
});
