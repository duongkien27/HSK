/* Popup thông báo dùng chung cho mọi trang, có hai loại:
   - Có thông báo mới (chuông, xem notices.js): báo số lượng, mỗi ngày một lần và thêm một lần khi admin gửi tin mới.
   - Bản quyền sách: chỉ hiện khi bấm nút tải PDF đã khóa, qua showCopyrightNotice(). Thông báo thường trực nằm ở footer. */
(function () {
  var COPYRIGHT =
    "<h3 id=\"domainNoticeTitle\">Thông báo bản quyền</h3>" +
    "<p>Trang web này được xây dựng với mục đích ôn tập cá nhân, phi thương mại.</p>" +
    "<p>Bản quyền sách thuộc về CTI. Hãy mua sách từ nhà xuất bản chính thức để có trải nghiệm tốt nhất.</p>" +
    "<p>Vì vậy trang không còn cung cấp bản PDF của giáo trình.</p>";
  var EVENTS = ["hsk:notices", "hsk:cloud-synced"], NEWS_WAIT_MS = 15000;
  var settled = false; // đã biết chắc người dùng xem tới đâu: đã đọc xong database (khách không xem được thông báo)
  var shown = false, startedAt = Date.now();

  // Chỉ hiện lúc vừa mở web; đang học dở mà có tin thì để chuông báo.
  function maybeNews() {
    if (shown || !settled || !window.__hskAuthUser || Date.now() - startedAt > NEWS_WAIT_MS || !window.HSKNotices || !(window.__hskNotices || {}).loaded || !window.HSKNotices.due()) return;
    if (window.__hskNick && window.__hskNick.value() === undefined) return; // đang hỏi nickname (nickname.js), tin để lần mở web sau
    if (/^#\/mock-exam\/live/.test(location.hash) || document.querySelector(".modal-overlay.show, .notice-panel, .g3")) return; // đang thi, đang chơi
    shown = true;
    showNotice(true);
  }

  function showNotice(news) {
    if (document.getElementById("domainNoticeModal")) return;
    var back = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay show";
    overlay.id = "domainNoticeModal";
    overlay.innerHTML =
      '<div class="modal domain-notice-modal' + (news ? " news-only" : "") + '" role="dialog" aria-modal="true" aria-labelledby="domainNoticeTitle">' +
      (news ? '<div class="domain-notice-news"><h3 id="domainNoticeTitle"></h3></div>' : COPYRIGHT) +
      '<div class="domain-notice-actions">' +
      '<button type="button" class="btn ' + (news ? "btn-ghost" : "btn-primary") + '" id="domainNoticeClose">' + (news ? "Để sau" : "Đã hiểu") + "</button>" +
      (news ? '<button type="button" class="btn btn-primary" data-news>Xem thông báo</button>' : "") +
      "</div>" +
      "</div>";
    document.body.appendChild(overlay);

    function onKey(e) { if (e.key === "Escape") close(); }
    function close() {
      document.removeEventListener("keydown", onKey);
      EVENTS.forEach(function (n) { window.removeEventListener(n, paintNews); });
      overlay.remove();
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", onKey);

    // Tin về thêm trong lúc popup đang mở thì cập nhật số.
    function paintNews() {
      var n = window.HSKNotices.count();
      if (n) document.getElementById("domainNoticeTitle").textContent = "Bạn có " + n + " thông báo mới";
      window.HSKNotices.announced();
    }
    if (news) {
      paintNews();
      EVENTS.forEach(function (n) { window.addEventListener(n, paintNews); });
    }
    document.getElementById("domainNoticeClose").addEventListener("click", close);
    overlay.addEventListener("click", function (e) {
      if (e.target.closest("[data-news]")) { close(); window.HSKNotices.open(); return; }
      if (e.target === overlay) close();
    });
    document.getElementById("domainNoticeClose").focus({ preventScroll: true });
  }

  window.showCopyrightNotice = function () { showNotice(false); };

  window.addEventListener("hsk:auth-changed", function () { settled = false; });
  window.addEventListener("hsk:cloud-synced", function () { settled = true; maybeNews(); });
  window.addEventListener("hsk:notices", maybeNews);
})();
