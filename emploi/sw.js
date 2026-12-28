const CACHE='emploi-static-2026-12-28-ui-03';
const ASSETS=['./','./index.html','./personal.js?v=2026-12-28-ui-03','./personal.css?v=2026-12-28-ui-03','./manifest.webmanifest','./icon.svg','./ui-v4.js?v=2026-12-28-ui-03','./ui-v4.css?v=2026-12-28-ui-03','./formations.json','./competences.json','./metiers.json','./skills-v3.js?v=2026-12-28-ui-03','./offres.json','./vendor/pdf.min.js','./vendor/pdf.worker.min.js','./vendor/mammoth.browser.min.js','./vendor/jspdf.umd.min.js'];
const ALLOWED=new Set(ASSETS.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('emploi-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!ALLOWED.has(e.request.url))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{}))}return r}).catch(()=>caches.match(e.request)))});
