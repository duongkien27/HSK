/* Thông báo chuyển tên miền - hiện 1 lần mỗi phiên truy cập (tab/trình duyệt mới),
   không hiện lại khi chuyển trang trong cùng phiên. Dùng chung cho mọi trang
   (trang chọn cấp độ + từng trang HSK1-4). */
(function () {
  var SESSION_KEY = "domainNoticeShown_2027";
  var NEW_DOMAIN = "qiuhonghsk.web.app";
  var MOVE_DATE = "01/01/2027";

  function showNotice() {
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay show";
    overlay.id = "domainNoticeModal";
    overlay.innerHTML =
      '<div class="modal domain-notice-modal">' +
      '<div class="domain-notice-icon">📢</div>' +
      "<h3>Thông báo chuyển tên miền</h3>" +
      "<p>Kể từ ngày <strong>" + MOVE_DATE + "</strong>, trang web sẽ chuyển sang tên miền mới:</p>" +
      '<a class="domain-notice-link" href="https://' + NEW_DOMAIN + '" target="_blank" rel="noopener">' + NEW_DOMAIN + "</a>" +
      "<p>Vui lòng lưu lại địa chỉ mới để tiếp tục truy cập sau thời điểm trên.</p>" +
      '<p class="domain-notice-tip">💡 Từ đã thuộc và streak hiện chỉ lưu trên trình duyệt này. ' +
      "<strong>Đăng nhập Google</strong> để đồng bộ lên tài khoản, tránh mất tiến độ khi chuyển sang tên miền mới.</p>" +
      '<div class="domain-notice-actions">' +
      '<button type="button" class="btn btn-ghost" id="domainNoticeLogin">Đăng nhập Google</button>' +
      '<button type="button" class="btn btn-primary" id="domainNoticeClose">Đã hiểu</button>' +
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
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (e) {
      /* sessionStorage unavailable (private mode, etc.) - just show once per page load */
    }
  }

  function init() {
    var alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (e) {
      alreadyShown = false;
    }
    if (!alreadyShown) showNotice();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
