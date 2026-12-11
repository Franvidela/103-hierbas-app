/* Generado por scripts/build_pwa.py. No editar a mano. */
const VERSION = "origami-shell-efb95e9d60";
const SHELL = [
  "index.html",
  "styles.css",
  "icon.svg",
  "data/modelos.js",
  "data/diagramas.js",
  "data/fotos.js",
  "js/diagrama.js",
  "js/core.js",
  "js/arte.js",
  "js/views.js",
  "js/guide.js",
  "js/app.js",
  "img/modelos/arbol.webp",
  "img/modelos/avion-dardo.webp",
  "img/modelos/avion-planeador.webp",
  "img/modelos/ballena.webp",
  "img/modelos/barco.webp",
  "img/modelos/bomba.webp",
  "img/modelos/caja-estrella.webp",
  "img/modelos/caja-masu.webp",
  "img/modelos/cisne.webp",
  "img/modelos/comecocos.webp",
  "img/modelos/conejo.webp",
  "img/modelos/corazon-alas.webp",
  "img/modelos/corazon.webp",
  "img/modelos/corona.webp",
  "img/modelos/estrella.webp",
  "img/modelos/flor-8.webp",
  "img/modelos/flor-simple.webp",
  "img/modelos/gato.webp",
  "img/modelos/grulla.webp",
  "img/modelos/lirio.webp",
  "img/modelos/loto.webp",
  "img/modelos/marcapaginas.webp",
  "img/modelos/mariposa.webp",
  "img/modelos/molinete.webp",
  "img/modelos/paloma.webp",
  "img/modelos/perro.webp",
  "img/modelos/pez.webp",
  "img/modelos/rana.webp",
  "img/modelos/samurai.webp",
  "img/modelos/sobre.webp",
  "img/modelos/sombrero.webp",
  "img/modelos/tortuga.webp",
  "img/modelos/tulipan.webp",
  "img/modelos/velero.webp",
  "img/modelos/yate.webp",
  "img/modelos/zorro.webp",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/icon-1024.png"
];
const IMG_CACHE = "origami-img-v1";
const PREFIX = "origami-";
const IMAGE_RE = /\.(?:png|jpe?g|webp|gif|svg|avif|ico|woff2?|ttf|otf|mp3|m4a|ogg|wav)$/i;

const scope = self.registration.scope;
const absolute = (path) => new URL(path, scope).href;
const SHELL_URLS = SHELL.map(absolute);
const INDEX_URL = absolute("index.html");

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      // Se piden sin caché HTTP para no precargar una versión vieja si el
      // navegador aún conserva la respuesta anterior.
      await Promise.all(
        SHELL_URLS.map(async (url) => {
          const res = await fetch(url, { cache: "reload" });
          if (!res.ok) throw new Error(`No se pudo precargar ${url}`);
          await cache.put(url, res);
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([VERSION, IMG_CACHE]);
      for (const key of await caches.keys()) {
        // Solo se limpian las cachés de esta app: otras apps pueden vivir en
        // el mismo origen (por ejemplo /braille/ y /morse/).
        if (key.startsWith(PREFIX) && !keep.has(key)) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegación: red primero para recibir actualizaciones; sin conexión, la
  // copia guardada de index.html (las rutas #/ficha siguen funcionando).
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            const cache = await caches.open(VERSION);
            cache.put(INDEX_URL, res.clone());
            return res;
          }
        } catch (err) {
          /* sin red: se usa la copia guardada */
        }
        const hit = await caches.match(INDEX_URL);
        return hit || Response.error();
      })()
    );
    return;
  }

  // Imágenes, tipografías y audio: caché primero y se guardan al usarlas.
  if (IMAGE_RE.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(IMG_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res.ok || res.type === "opaque") cache.put(req, res.clone());
          return res;
        } catch (err) {
          return Response.error();
        }
      })()
    );
    return;
  }

  // Resto de archivos: caché primero, luego red (y se guarda).
  event.respondWith(
    (async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        const cache = await caches.open(VERSION);
        cache.put(req, res.clone());
      }
      return res;
    })()
  );
});
