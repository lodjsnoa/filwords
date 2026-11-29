const CACHE_NAME = "filwords-offline-v1";
const APP_SHELL_URL = new URL("./", self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellResponse = await fetch(APP_SHELL_URL, { cache: "reload" });
    if (!shellResponse.ok) {
      throw new Error(`Unable to cache Filwords app shell: ${shellResponse.status}`);
    }

    const html = await shellResponse.clone().text();
    await cache.put(APP_SHELL_URL, shellResponse);

    const assetUrls = [];
    const assetPattern = /(?:src|href)=["']([^"']+)["']/g;
    for (const match of html.matchAll(assetPattern)) {
      const assetUrl = new URL(match[1], APP_SHELL_URL);
      if (assetUrl.origin === self.location.origin
        && assetUrl.href.startsWith(self.registration.scope)
        && /\.(?:js|css)$/.test(assetUrl.pathname)) {
        assetUrls.push(assetUrl.href);
      }
    }

    await Promise.all(assetUrls.map(async (assetUrl) => {
      const response = await fetch(assetUrl, { cache: "reload" });
      if (!response.ok) {
        throw new Error(`Unable to cache Filwords asset: ${assetUrl}`);
      }
      await cache.put(assetUrl, response);
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith("filwords-offline-") && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin
    || !requestUrl.href.startsWith(self.registration.scope)) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(APP_SHELL_URL, response.clone());
        }
        return response;
      } catch (error) {
        console.warn("Filwords navigation failed; trying the cached app shell.", error);
        const cachedShell = await caches.match(APP_SHELL_URL);
        return cachedShell ?? new Response("Filwords is not available offline yet.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
