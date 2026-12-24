---
---
// GitHub Pages thay mã này sau mỗi lần xuất bản để trình duyệt nhận ra bản mới.
// Phiên bản {{ site.github.build_revision }}
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

// Kiểm tra lại các tệp của thiệp trước khi dùng bản lưu trên máy.
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request, { cache: "no-cache" }).catch(() => fetch(request)));
});
