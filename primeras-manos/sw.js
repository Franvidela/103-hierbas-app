/* Primeras Manos · service worker
   Precachea la app y las 103 imágenes para usarla sin conexión. */
const VERSION = "primerasmanos-v1.0.4";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./data.js",
  "./manifest.webmanifest",
  "./img-list.json",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(SHELL.map(async (url) => {
      try {
        const res = await fetch(url, { cache: "reload" });
        if (res.ok) await cache.put(url, res);
      } catch (e) { /* seguimos: la app funciona aunque falte un archivo */ }
    }));
    try {
      const res = await fetch("./img-list.json", { cache: "reload" });
      if (res.ok) {
        const list = await res.clone().json();
        await cache.put("./img-list.json", res);
        await Promise.all(list.map(async (src) => {
          try {
            const r = await fetch(src, { cache: "reload" });
            if (r.ok) await cache.put(src, r);
          } catch (e) { /* imagen individual: se reintenta al usarla */ }
        }));
      }
    } catch (e) { /* sin lista de imágenes */ }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegación: red primero, índice en caché como respaldo.
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const index = (await caches.match("./index.html")) || (await caches.match("./"));
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          const cache = await caches.open(VERSION);
          cache.put("./index.html", fresh.clone());
          return fresh;
        }
        return index || fresh || Response.error();
      } catch (e) {
        return index || Response.error();
      }
    })());
    return;
  }

  // Resto: caché primero, luego red y se guarda.
  event.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const fresh = await fetch(req);
      if (fresh.ok) {
        const cache = await caches.open(VERSION);
        cache.put(req, fresh.clone());
      }
      return fresh;
    } catch (e) {
      return new Response("", { status: 504, statusText: "Sin conexión" });
    }
  })());
});
