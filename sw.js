// خدمة العمل دون إنترنت: تحفظ التطبيق والمكتبات بعد أول زيارة
const VERSION = "hilal-v21";
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // لا نخزّن بلاطات الخريطة ولا واجهات البحث والارتفاع: تحتاج بيانات حديثة
  const live = ["tile.openstreetmap.org", "server.arcgisonline.com", "nominatim.openstreetmap.org", "geocoding-api.open-meteo.com", "api.open-meteo.com", "get.geojs.io", "api.bigdatacloud.net"];
  if (live.includes(url.hostname)) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: false });
      const network = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
