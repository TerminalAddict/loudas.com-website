---
layout: blank
---

importScripts("/assets/js/workbox-v7.0.0/workbox-sw.js");

workbox.setConfig({
  debug: false,
  modulePathPrefix: "/assets/js/workbox-v7.0.0/",
});

const cachePrefix = "{{ site.site_name | slugify }}-cache";
const revision = '{{ "now" | date: "%s" }}';
const maxAgeSeconds = 10 * 24 * 60 * 60;

// Use the precache only as an offline fallback for these three URLs.
workbox.precaching.precache([
  {url: "/", revision},
  {url: "/assets/css/style.css", revision},
  {url: "/assets/js/bundle.js", revision},
]);

function networkFirst(cacheSuffix, maxEntries, fetchOptions) {
  return new workbox.strategies.NetworkFirst({
    cacheName: `${cachePrefix}-${cacheSuffix}`,
    fetchOptions,
    plugins: [
      new workbox.cacheableResponse.CacheableResponsePlugin({statuses: [200]}),
      new workbox.expiration.ExpirationPlugin({maxEntries, maxAgeSeconds}),
    ],
  });
}

workbox.routing.registerRoute(
  ({sameOrigin, request, url}) =>
    sameOrigin && request.mode === "navigate" && !url.pathname.startsWith("/assets/"),
  networkFirst("pages", 30)
);

workbox.routing.registerRoute(
  ({sameOrigin, request, url}) => sameOrigin && (
    request.destination === "style" ||
    request.destination === "script" ||
    url.pathname === "/assets/search.json"
  ),
  networkFirst("assets", 60, {cache: "no-cache"})
);

workbox.routing.registerRoute(
  ({sameOrigin, request}) => sameOrigin && request.destination === "image",
  networkFirst("images", 120)
);

workbox.routing.setCatchHandler(async ({request}) => {
  const response = await workbox.precaching.matchPrecache(request.url);
  return response || Response.error();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.delete(cachePrefix));
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});
