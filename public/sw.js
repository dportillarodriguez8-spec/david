/* STUDYVERSE service worker
 * - Recursos estáticos de Next (/_next/static) → caché primero (son inmutables).
 * - Páginas → red primero; si no hay conexión, la última versión guardada o /offline.html.
 * - La API (/api) nunca se guarda en caché.
 */
const VERSION = "sv-v1";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
// Funciona tanto en la raíz como en una subcarpeta (GitHub Pages): las rutas se calculan desde el scope.
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const PRECACHE = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png", "/icon.svg"].map((p) => BASE + p);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith(BASE + "/api/")) return;

  if (url.pathname.startsWith(BASE + "/_next/static/") || /\.(png|svg|ico|woff2?|mjs)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(BASE + "/offline.html"))),
    );
  }
});

/* Al tocar una notificación, abre (o enfoca) la app en la página indicada. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || BASE + "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) { c.navigate(target); return c.focus(); }
      return self.clients.openWindow(target);
    }),
  );
});
