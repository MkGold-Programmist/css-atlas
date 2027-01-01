// Сайт скачивается один раз. Дальше он открывается из кеша браузера, даже без интернета.
// Имена файлов сборки уникальны: если имя прежнее, то и содержимое прежнее.
// Поэтому после обновления сайта докачиваются только изменившиеся файлы.
// Список файлов и номер версии подставляет сборка, см. vite.config.js.
const FILES = [];
const NAME = "atlas-dev";
const FRESH = ["./", "./logo.svg", "./manifest.webmanifest"];
async function install() {
  const cache = await caches.open(NAME);
  await Promise.all(
    FILES.map(async (url) => {
      const old = await caches.match(url, { ignoreVary: true });
      return old ? cache.put(url, old) : cache.add(url);
    }),
  );
  // Страницу берём мимо обычного кеша, иначе она может оказаться от прошлой версии.
  await cache.addAll(FRESH.map((url) => new Request(url, { cache: "reload" })));
  await self.skipWaiting();
}
async function activate() {
  const keys = (await caches.keys()).filter((k) => k.startsWith("atlas-"));
  // Одну прошлую версию оставляем: её файлы нужны вкладкам, открытым до обновления.
  const past = keys.filter((k) => k !== NAME);
  await Promise.all(past.slice(0, -1).map((k) => caches.delete(k)));
  await self.clients.claim();
}
self.addEventListener("install", (e) => e.waitUntil(install()));
self.addEventListener("activate", (e) => e.waitUntil(activate()));
const find = (request) => caches.match(request, { ignoreVary: true });
async function answer(request, url) {
  const cache = await caches.open(NAME);
  const home = new URL("./", self.registration.scope).pathname;
  if (
    request.mode === "navigate" &&
    [home, home + "index.html"].includes(url.pathname)
  )
    return (await cache.match("./")) || fetch(request);
  const hit =
    (await cache.match(request, { ignoreVary: true })) || (await find(request));
  if (hit) return hit;
  try {
    const response = await fetch(request);
    if (response.ok && request.mode !== "navigate")
      cache.put(request, response.clone());
    return response;
  } catch (e) {
    if (request.mode === "navigate") {
      const page = await cache.match("./");
      if (page) return page;
    }
    return Response.error();
  }
}
self.addEventListener("fetch", (e) => {
  const { request } = e,
    url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== location.origin ||
    request.headers.has("range") ||
    url.pathname.endsWith("/sw.js")
  )
    return;
  e.respondWith(answer(request, url));
});
