/* 앱 설치 · 오프라인용. 시세와 매물은 옛 자료가 보이면 안 되므로 늘 인터넷에서 먼저 받고,
 * 연결이 안 될 때만 마지막으로 받은 것을 준다. 자료(data/brief.enc)는 암호화된 그대로 저장된다. */
const CACHE = "nlb-pwa";
const DATA = "data/brief.enc";
const FILES = ["./", "style.css", "app.js", "pwa.js", "qrcode.js", "manifest.webmanifest", "icon.svg", "icon-192.png", DATA];
const keyOf = (url) => url.origin + url.pathname;      // ?v= · ?t= 는 떼고 저장 (파일마다 하나만)

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(FILES.map(async (f) => {
      const url = new URL(f, self.registration.scope);
      const r = await fetch(url, { cache: "no-cache" });
      if (r.ok) await cache.put(keyOf(url), r);
    }));
  })());
});
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(req);
      if (r.ok && r.status === 200) event.waitUntil(cache.put(keyOf(url), r.clone()));
      return r;
    } catch (e) {
      const hit = await cache.match(keyOf(url));
      if (!hit) throw e;
      if (url.pathname.endsWith("/" + DATA)) {
        const page = await self.clients.get(event.clientId);
        if (page) page.postMessage("offline-data");
      }
      return hit;
    }
  })());
});
