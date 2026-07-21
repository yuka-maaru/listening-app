// バージョンを上げるたびに古いキャッシュが自動削除される
const VERSION = "seichou-v3";
const STATIC = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(VERSION).then(c => c.addAll(STATIC))
  );
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ネットワーク優先、失敗時のみキャッシュ
// → コードを更新したら必ず最新版が読まれる
self.addEventListener("fetch", e => {
  // API通信はキャッシュしない
  if (e.request.url.includes("api.anthropic.com") ||
      e.request.url.includes("googleapis.com") ||
      e.request.url.includes("openai.com") ||
      e.request.url.includes("youtube.com")) {
    e.respondWith(fetch(e.request));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const clone = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
