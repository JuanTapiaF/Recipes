/**
 * Recipes PWA service worker (hand-written, no Workbox).
 *
 * Caching strategy summary:
 *  - App shell + static assets: precached on install, served cache-first.
 *  - Images (meal thumbnails, category thumbnails): stale-while-revalidate.
 *  - /api/categories: stale-while-revalidate (changes rarely, but refresh in background).
 *  - /api/search, /api/meal/:id, /api/filter: network-first with cache fallback.
 *  - Navigations: network-first, falling back to a cached copy, then /offline.html.
 *
 * Bump CACHE_VERSION whenever precached assets change so old caches are cleaned up.
 */

const CACHE_VERSION = "v1";
const STATIC_CACHE = `recipes-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `recipes-runtime-${CACHE_VERSION}`;
const IMAGE_CACHE = `recipes-images-${CACHE_VERSION}`;
const API_CACHE = `recipes-api-${CACHE_VERSION}`;

const ALL_CACHES = [STATIC_CACHE, RUNTIME_CACHE, IMAGE_CACHE, API_CACHE];

// Core app shell - enough to render the offline fallback and basic chrome.
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/icon.svg",
  "/icons/icon-192.svg",
  "/icons/icon-512.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !ALL_CACHES.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Cache-first: serve from cache, populate cache on first network fetch. */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

/** Stale-while-revalidate: return cached copy immediately, refresh cache in the background. */
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkFetch = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);

  return cached ?? (await networkFetch) ?? Response.error();
}

/** Network-first: try the network, fall back to cache, then to an optional offline page. */
async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Page navigations: network-first with offline.html fallback.
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, RUNTIME_CACHE, "/offline.html"));
    return;
  }

  // Images (meal/category thumbnails from TheMealDB, and local icons): stale-while-revalidate.
  if (request.destination === "image") {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE));
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    // Category lists change rarely - serve cached copy instantly, refresh in background.
    if (url.pathname === "/api/categories") {
      event.respondWith(staleWhileRevalidate(request, API_CACHE));
      return;
    }

    // Search/meal lookups should be fresh when possible, but remain usable offline.
    if (url.pathname.startsWith("/api/meal/") || url.pathname === "/api/search" || url.pathname === "/api/filter") {
      event.respondWith(networkFirst(request, API_CACHE));
      return;
    }

    // Other API calls (e.g. /api/random): always go to the network.
    return;
  }

  // Same-origin static assets (JS/CSS bundles): cache-first for speed, falling back to network.
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
  }
});
