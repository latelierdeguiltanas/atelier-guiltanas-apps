// Cache exclusivement les ressources publiques statiques de Budget Guiltanas.
const CACHE = 'guiltanas-budget-pwa-v2';
const PREFIX = 'guiltanas-budget-pwa-';
const root = self.registration.scope;
const urls = paths => paths.map(path => new URL(path, root).href);
const SHELL = urls([
  './', './index.html', './styles.css?v=2', './app-core.js?v=2', './accounts.js',
  './reconciliation.js', './excel-import.js', './sync-engine.js?v=1', './sync.js?v=2', './app-init.js?v=2',
  './pwa-install.js?v=1', './index.install.webmanifest',
  '../guiltanas-install/install.css?v=1', '../guiltanas-install/budget.svg?v=1',
  '../guiltanas-install/budget-192.png', '../guiltanas-install/budget-192.png?v=1',
  '../guiltanas-install/budget-512.png', '../guiltanas-install/budget-180.png?v=1'
]);
const ENTRY = new Set(urls(['./','./index.html']));
const STATIC = new Set(SHELL);
const OPTIONAL = new Set([
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.1/dist/umd/supabase.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
]);
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(SHELL.map(url => new Request(url, {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const address = new URL(request.url);
  const normalized = address.origin + address.pathname;
  const navigation = request.mode === 'navigate' && ENTRY.has(normalized);
  const key = navigation ? normalized : request.url;
  if (!navigation && !STATIC.has(key) && !OPTIONAL.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok || (OPTIONAL.has(key) && response.type === 'opaque')) {
        await cache.put(key,response.clone()).catch(() => {});
        return response;
      }
      return await cache.match(key) || response;
    } catch (error) {
      const saved = await cache.match(key);
      if (saved) return saved;
      if (navigation) return await cache.match(new URL('./', root).href) || Response.error();
      return Response.error();
    }
  })());
});
