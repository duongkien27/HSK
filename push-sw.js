/* Service worker chỉ để nhận nhắc học (reminder.js). Cố ý KHÔNG có sự kiện "fetch":
   không lưu trang nào trong máy, nên web luôn tải bản mới nhất. */
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data.json().data || {}; } catch (e) { /* tin trống: vẫn phải hiện gì đó, iPhone bắt buộc */ }
  event.waitUntil(self.registration.showNotification(d.title || "Đến giờ học rồi", {
    body: d.body || "Khoảng 10 phút cho bài hôm nay.",
    icon: "assets/icons/app-192.png?v=3",
    badge: "assets/icons/badge-96.png",
    tag: "nhac-hoc", // tin mới thay tin cũ, không xếp chồng
    data: { url: d.url || "" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Chỉ mở trang trong web này.
  const url = new URL(event.notification.data.url || "", self.registration.scope);
  event.waitUntil(self.clients.openWindow(url.href.startsWith(self.registration.scope) ? url.href : self.registration.scope));
});
