// バージョンを変えるたびに自動でキャッシュが更新される
const CACHE_VERSION = "seichou-v2";
const ASSETS = ["/", "/index.html", "/manifest.json"];

// インストール時：新しいキャッシュを作る
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_VERSION).then(c => c.addAll(ASSETS))
  );
  self.skipWaiting(); // すぐに有効化
});

// 有効化時：古いキャッシュを全部削除
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k)))
    )
  );
  self.clients.claim(); // 開いているページもすぐ更新
});

// fetch時：ネットワーク優先、失敗したらキャッシュ
self.addEventListener("fetch", e => {
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const clone = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
