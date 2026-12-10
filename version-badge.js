/* Hiện số phiên bản. Trang chủ không còn thanh công cụ trên cùng — hiện số
   phiên bản trong popup "Các chức năng chính" thay vào đó (#featuresVersionSlot).
   Các trang khác (từng trang HSK1-4, trang cá nhân) vẫn còn thanh công cụ nên
   giữ cách cũ: hiện cạnh streak badge. */
(function () {
  var APP_VERSION = "v1.1.18";

  function init() {
    var featuresSlot = document.getElementById("featuresVersionSlot");
    if (featuresSlot) {
      featuresSlot.textContent = APP_VERSION;
      return;
    }

    var streakBadge = document.getElementById("streakBadge");
    if (!streakBadge) return;

    var badge = document.createElement("span");
    badge.className = "app-version-badge";
    badge.id = "appVersionBadge";
    badge.textContent = APP_VERSION;
    streakBadge.insertAdjacentElement("afterend", badge);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
