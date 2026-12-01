// Offline support: page = network first (fresh when online), CDN (KaTeX) = cache first.
const CACHE = "analiza-v2";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html", "./manifest.json"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const same = new URL(req.url).origin === location.origin;
  e.respondWith(caches.open(CACHE).then(async c => {
    if (same) {
      try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
      catch (err) { return (await c.match(req, {ignoreSearch: true})) || (await c.match("./")); }
    }
    const hit = await c.match(req);
    if (hit) return hit;
    const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r;
  }));
});
