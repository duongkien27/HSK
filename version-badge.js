/* Hiện số phiên bản trong thanh công cụ (cạnh streak badge).
   Dùng chung cho mọi trang (trang chọn cấp độ + từng trang HSK1-4). */
(function () {
  var APP_VERSION = "v1.4.12";

  function init() {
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
