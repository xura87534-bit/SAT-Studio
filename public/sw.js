// Offline support: the app shell is cached; pages load network-first so updates arrive right away.
// The HTML page itself (index.html / "/") is never served from cache: a visitor must always get
// the live page, never a stale copy from before today's changes. Only the smaller helper scripts
// are cached as a fallback for returning visitors who go offline.
const CACHE = "sat-studio-v15";
const SHELL = ["/platform.js", "/course.js", "/plans.js", "/billing.js", "/account.js", "/track.js", "/uz.js", "/ru.js", "/config.js", "/vendor/supabase.js", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  if (sameOrigin && url.pathname.startsWith("/api/")) return;
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !isFont) return; // Supabase and other APIs go straight to the network
  // A navigation (the HTML document itself) always goes to the network, full stop. No cache
  // fallback: a visitor who opens the site should never land on an old, pre-deploy copy of
  // the page just because their connection stumbled once.
  if (req.mode === "navigate") { e.respondWith(fetch(req)); return; }
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || Response.error())),
  );
});
