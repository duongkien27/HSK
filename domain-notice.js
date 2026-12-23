/* Nhắc đăng nhập để đồng bộ tiến độ: hiện 1 lần trên mỗi trình duyệt, chỉ khi
   người dùng chưa đăng nhập. Dùng chung cho mọi trang. */
(function () {
  var STORAGE_KEY = "loginTipShown";

  function showNotice() {
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay show";
    overlay.id = "domainNoticeModal";
    overlay.innerHTML =
      '<div class="modal domain-notice-modal">' +
      "<h3>Đăng nhập để giữ tiến độ</h3>" +
      "<p>Từ đã thuộc và streak hiện chỉ lưu trên trình duyệt này. Đăng nhập Google để đồng bộ lên tài khoản, không lo mất khi đổi máy.</p>" +
      '<div class="domain-notice-actions">' +
      '<button type="button" class="btn btn-ghost" id="domainNoticeClose">Để sau</button>' +
      '<button type="button" class="btn btn-primary" id="domainNoticeLogin">Đăng nhập</button>' +
      "</div>" +
      "</div>";
    document.body.appendChild(overlay);

    function close() {
      overlay.classList.remove("show");
      overlay.remove();
    }
    document.getElementById("domainNoticeClose").addEventListener("click", close);
    document.getElementById("domainNoticeLogin").addEventListener("click", function () {
      close();
      var loginBtn = document.querySelector(".auth-login");
      if (loginBtn) loginBtn.click();
    });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });

    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (e) {
      /* localStorage unavailable (private mode, etc.) - just show once per page load */
    }
  }

  // firebase-sync.js phát sự kiện này khi đã biết chắc có đăng nhập hay không.
  window.addEventListener("hsk:auth-changed", function (e) {
    if (e.detail.user) return;
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch (err) { /* storage unavailable */ }
    if (!document.getElementById("domainNoticeModal")) showNotice();
  });
})();
