/* Popup thông báo dùng chung cho mọi trang: bản quyền sách (mọi người, 1 lần
   trên mỗi trình duyệt) kèm nhắc đăng nhập nếu chưa đăng nhập.
   Nút tải PDF đã khóa cũng mở popup này qua showCopyrightNotice(). */
(function () {
  var STORAGE_KEY = "copyrightNoticeShown";
  var COPYRIGHT =
    "<h3 id=\"domainNoticeTitle\">Thông báo bản quyền</h3>" +
    "<p>Trang web này được xây dựng với mục đích ôn tập cá nhân, phi thương mại.</p>" +
    "<p>Bản quyền sách thuộc về CTI. Hãy mua sách từ nhà xuất bản chính thức để có trải nghiệm tốt nhất.</p>";
  var LOGIN =
    '<div class="domain-notice-login"><h4>Đăng nhập để giữ tiến độ</h4>' +
    "<p>Từ đã thuộc và streak hiện chỉ lưu trên trình duyệt này. Đăng nhập Google để đồng bộ lên tài khoản, không lo mất khi đổi máy.</p></div>";

  function showNotice(opts) {
    if (document.getElementById("domainNoticeModal")) return;
    var back = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay show";
    overlay.id = "domainNoticeModal";
    overlay.innerHTML =
      '<div class="modal domain-notice-modal" role="dialog" aria-modal="true" aria-labelledby="domainNoticeTitle">' +
      COPYRIGHT +
      (opts.pdf ? "<p>Vì vậy trang không còn cung cấp bản PDF của giáo trình.</p>" : "") +
      (opts.login ? LOGIN : "") +
      '<div class="domain-notice-actions">' +
      '<button type="button" class="btn ' + (opts.login ? "btn-ghost" : "btn-primary") + '" id="domainNoticeClose">Đã hiểu</button>' +
      (opts.login ? '<button type="button" class="btn btn-primary" id="domainNoticeLogin">Đăng nhập</button>' : "") +
      "</div>" +
      "</div>";
    document.body.appendChild(overlay);

    function onKey(e) { if (e.key === "Escape") close(); }
    function close() {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", onKey);
    document.getElementById("domainNoticeClose").addEventListener("click", close);
    if (opts.login) document.getElementById("domainNoticeLogin").addEventListener("click", function () {
      close();
      var loginBtn = document.querySelector(".auth-login");
      if (loginBtn) loginBtn.click();
    });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    document.getElementById("domainNoticeClose").focus({ preventScroll: true });
  }

  window.showCopyrightNotice = function () { showNotice({ pdf: true }); };

  // firebase-sync.js phát sự kiện này khi đã biết chắc có đăng nhập hay không.
  window.addEventListener("hsk:auth-changed", function (e) {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return;
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (err) { /* storage unavailable: hiện mỗi lần tải trang */ }
    showNotice({ login: !e.detail.user });
  });
})();
