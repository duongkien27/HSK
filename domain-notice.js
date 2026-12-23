/* Thông báo "Có gì mới" - hiện 1 lần cho mỗi phiên bản (lưu localStorage theo
   WHATS_NEW_VERSION, không phải mỗi phiên truy cập), dùng chung cho mọi trang
   (trang chọn cấp độ + từng trang HSK1-4). Khi phát hành bản mới có tính năng
   đáng thông báo, cập nhật WHATS_NEW_VERSION + nội dung FEATURES bên dưới để
   popup hiện lại đúng 1 lần cho người dùng cũ. */
(function () {
  var WHATS_NEW_VERSION = "1.4.32";
  var STORAGE_KEY = "whatsNewShown_" + WHATS_NEW_VERSION;
  var FEATURES = [
    "<strong>Hội thoại 3D</strong> – mọi bài hội thoại từ HSK1 đến HSK4 nay có nhân vật 3D nói chuyện theo băng nghe, có phụ đề chạy theo từng chữ. Mở tab Bài khóa để xem.",
    "<strong>Luyện phát âm</strong> – bấm biểu tượng micro cạnh từ vựng, đọc to và xem thanh điệu của mình đúng chưa.",
    "<strong>Trò chơi từ vựng 3D</strong> – Rơi chữ, Đường đua và Bắn chữ: vừa chơi vừa ôn từ của từng cấp độ, mở ở mục Trò chơi từ vựng trong menu.",
    "<strong>Luyện ngữ pháp với AI</strong> – đặt câu áp dụng từng điểm ngữ pháp, được AI chấm đúng/sai và gợi ý sửa ngay trong tab Ngữ pháp.",
    "<strong>Tải giáo trình PDF</strong> – thêm nút tải file PDF giáo trình ngay tại mỗi cấp độ (cần đăng nhập).",
    "<strong>Hỏi AI</strong> – trợ lý chat trả lời câu hỏi về từ vựng, ngữ pháp và cách học tiếng Trung, nút nổi ở góc dưới bên trái.",
    "<strong>Chép chính tả</strong> – nghe lại từng câu trong bài khóa rồi gõ lại, kiểm tra đúng/sai theo từng chữ, ngay trong tab Bài khóa.",
    "<strong>Đề thi thử</strong> – đề thi mẫu chính thức của CTI theo từng cấp độ, có file nghe và làm bài trực tiếp trên web.",
    "<strong>Mua trà đá</strong> – nút nổi ngay trên Góp ý, bấm vào để ủng hộ mình một cốc trà đá qua mã QR nếu thấy web hữu ích 🧋."
  ];

  function showNotice() {
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay show";
    overlay.id = "domainNoticeModal";
    overlay.innerHTML =
      '<div class="modal domain-notice-modal">' +
      '<svg class="domain-notice-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 10v4h3l5 4V6l-5 4Z"/><path d="M14.5 8.3a4 4 0 0 1 0 7.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17 6a7 7 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/></svg>' +
      "<h3>Có gì mới?</h3>" +
      '<ul class="features-list">' + FEATURES.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
      '<p class="domain-notice-tip"><svg class="icon-ui" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a6.5 6.5 0 0 0-3.5 11.95c.32.21.5.57.5.95v1.1h6v-1.1c0-.38.18-.74.5-.95A6.5 6.5 0 0 0 12 2Z" opacity="0.4"/><rect x="9" y="18" width="6" height="2" rx="0.6"/><rect x="9.6" y="20.3" width="4.8" height="1.6" rx="0.6"/></svg> Từ đã thuộc và streak hiện chỉ lưu trên trình duyệt này. ' +
      "<strong>Đăng nhập Google</strong> để đồng bộ lên tài khoản, tránh mất tiến độ.</p>" +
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
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (e) {
      /* localStorage unavailable (private mode, etc.) - just show once per page load */
    }
  }

  function init() {
    var alreadyShown = false;
    try {
      alreadyShown = localStorage.getItem(STORAGE_KEY) === "1";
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
