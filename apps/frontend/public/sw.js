/* StoreHub service worker.
 *
 * Cache "storehub-v2": cache-first for the app shell (index, manifest,
 * icons) and same-origin static assets; navigations fall back to the
 * cached shell when offline. Runtime-cached entries are only ever
 * same-origin GETs.
 *
 * Base-path aware: the app may be served from a sub-path (GitHub Pages
 * project site, e.g. /storehub/). The base is derived from the service
 * worker's own URL, so no build-time value is baked in.
 *
 * NEVER cached (network-only): Firebase traffic — Firestore, Auth
 * (identitytoolkit / securetoken), the Firebase auth handler — and any
 * request carrying an RSC payload (`?_rsc`). Product images are data URIs
 * inside the app itself, so there is nothing image-related to cache.
 */

const CACHE_NAME = "storehub-v2";

// The worker lives at <base>/sw.js, so its own path gives us the base.
const BASE_PATH = self.location.pathname.replace(/sw\.js$/, "");

const APP_SHELL = [
  BASE_PATH,
  `${BASE_PATH}manifest.json`,
  `${BASE_PATH}icons/logo.svg`,
  `${BASE_PATH}icons/icon-192.png`,
  `${BASE_PATH}icons/icon-512.png`,
];

const FIREBASE_HOSTS = new Set([
  "firestore.googleapis.com",
  "firebase.googleapis.com",
  "identitytoolkit.googleapis.com",
  "securetoken.googleapis.com",
  "firebaseinstallations.googleapis.com",
]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Firebase traffic is always network-only.
  if (
    FIREBASE_HOSTS.has(url.hostname) ||
    url.pathname.startsWith("/__/auth")
  )
    return;
  // Next.js RSC payloads are always network-only.
  if (url.searchParams.has("_rsc")) return;
  // Only same-origin requests are cached.
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      caches.match(BASE_PATH).then((cached) => {
        const network = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(BASE_PATH, copy))
                .catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
        }
        return res;
      });
    }),
  );
});
