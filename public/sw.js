const CACHE_VERSION = "v3";
const CACHE = `gardenfood-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE = ["/", OFFLINE_URL];

function cacheable(response) {
  return response && response.ok && response.type === "basic";
}

// El clon se saca antes de devolver la respuesta: si se clona dentro del
// then de caches.open, el navegador ya leyó el cuerpo y clone() revienta
// («Response body is already used»).
function putInCache(request, response) {
  if (!cacheable(response)) return;
  const copia = response.clone();
  caches
    .open(CACHE)
    .then((cache) => cache.put(request, copia))
    .catch(() => {});
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          putInCache(request, response);
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match(OFFLINE_URL)),
        ),
    );
    return;
  }

  if (
    url.pathname.startsWith("/_next/static") ||
    url.pathname.startsWith("/icons") ||
    url.pathname.startsWith("/icon")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            putInCache(request, response);
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
});
