const C = "estilingue-v2",
  F = [
    "./",
    "index.html",
    "css/style.css",
    "js/game.js",
    "manifest.webmanifest",
    "assets/logo/icon-192.png",
    "assets/logo/icon-512.png",
  ];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(F)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x))),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith("http")) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const cp = r.clone();
        caches.open(C).then((c) => c.put(e.request, cp));
        return r;
      })
      .catch(() =>
        caches.match(e.request).then((m) => m || caches.match("index.html")),
      ),
  );
});
