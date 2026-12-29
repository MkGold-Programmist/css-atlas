// Страница открывается и без интернета. Файлы сборки имеют уникальные имена, поэтому их берём из кеша,
// всё остальное сначала запрашиваем в сети.
// Список файлов и номер версии подставляет сборка, см. vite.config.js.
const FILES = [];
const NAME = "atlas-dev";
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(NAME).then((c) => c.addAll(["./", "./logo.svg", ...FILES])),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("atlas-") && k !== NAME)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
const keep = (request, response) => {
  if (response.ok) {
    const copy = response.clone();
    caches.open(NAME).then((c) => c.put(request, copy));
  }
  return response;
};
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (
    request.method !== "GET" ||
    new URL(request.url).origin !== location.origin
  )
    return;
  if (/\/assets\/|\.woff2$/.test(request.url))
    e.respondWith(
      caches
        .match(request, { ignoreVary: true })
        .then((hit) => hit || fetch(request).then((r) => keep(request, r))),
    );
  else
    e.respondWith(
      fetch(request)
        .then((r) => keep(request, r))
        .catch(() =>
          caches
            .match(request, { ignoreVary: true })
            .then(
              (hit) =>
                hit ||
                (request.mode === "navigate"
                  ? caches.match("./")
                  : Response.error()),
            ),
        ),
    );
});
