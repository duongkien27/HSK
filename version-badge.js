/* Số phiên bản: trong popup "Các chức năng chính" của trang chủ (#featuresVersionSlot) và ở dòng cuối chân trang (footer.js). */
(function () {
  var APP_VERSION = "v2.25.1";
  function init() {
    var slot = document.getElementById("featuresVersionSlot"), copy = document.querySelector(".sf-copy");
    if (slot) slot.textContent = APP_VERSION;
    if (copy) copy.textContent += ", " + APP_VERSION;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
