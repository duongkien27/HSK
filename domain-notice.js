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
      '<svg class="domain-notice-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 10v4h3l5 4V6l-5 4Z"/><path d="M14.5 8.3a4 4 0 0 1 0 7.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17 6a7 7 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/></svg>' +
      "<h3>Thông báo chuyển tên miền</h3>" +
      "<p>Kể từ ngày <strong>" + MOVE_DATE + "</strong>, trang web sẽ chuyển sang tên miền mới:</p>" +
      '<a class="domain-notice-link" href="https://' + NEW_DOMAIN + '" target="_blank" rel="noopener">' + NEW_DOMAIN + "</a>" +
      "<p>Vui lòng lưu lại địa chỉ mới để tiếp tục truy cập sau thời điểm trên.</p>" +
      '<p class="domain-notice-tip"><svg class="icon-ui" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a6.5 6.5 0 0 0-3.5 11.95c.32.21.5.57.5.95v1.1h6v-1.1c0-.38.18-.74.5-.95A6.5 6.5 0 0 0 12 2Z" opacity="0.4"/><rect x="9" y="18" width="6" height="2" rx="0.6"/><rect x="9.6" y="20.3" width="4.8" height="1.6" rx="0.6"/></svg> Từ đã thuộc và streak hiện chỉ lưu trên trình duyệt này. ' +
      "<strong>Đăng nhập Google</strong> để đồng bộ lên tài khoản, tránh mất tiến độ khi chuyển sang tên miền mới.</p>" +
      '<div class="domain-notice-actions">' +
      '<button type="button" class="btn btn-ghost" id="domainNoticeLogin">Đăng nhập</button>' +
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
