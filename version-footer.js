/* Hiện số phiên bản ở cuối trang khi người dùng cuộn tới hết nội dung.
   Dùng chung cho mọi trang (trang chọn cấp độ + từng trang HSK1-4). */
(function () {
  var APP_VERSION = "v1.0.0";
  var THRESHOLD = 4; // px dung sai khi tính "đã chạm đáy"

  function getScrollContainer() {
    return document.getElementById("main") || document.scrollingElement || document.documentElement;
  }

  function isWindowScrolled(container) {
    return container === document.scrollingElement || container === document.documentElement;
  }

  function atBottom(container) {
    if (isWindowScrolled(container)) {
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - THRESHOLD;
    }
    return container.scrollTop + container.clientHeight >= container.scrollHeight - THRESHOLD;
  }

  function init() {
    var footer = document.createElement("div");
    footer.className = "app-version-footer";
    footer.id = "appVersionFooter";
    footer.textContent = APP_VERSION;
    document.body.appendChild(footer);

    var container = getScrollContainer();
    var scrollTarget = isWindowScrolled(container) ? window : container;

    function update() {
      footer.classList.toggle("show", atBottom(container));
    }

    scrollTarget.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Nội dung trang (vd. chuyển tab bài học) thay đổi không qua sự kiện scroll
    var observer = new MutationObserver(update);
    observer.observe(container, { childList: true, subtree: true });

    update();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
