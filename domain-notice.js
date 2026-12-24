/* Popup thông báo dùng chung cho mọi trang: bản quyền sách (mọi người, 1 lần
   trên mỗi trình duyệt) kèm nhắc đăng nhập nếu chưa đăng nhập.
   Có thông báo mới (chuông, xem notices.js) thì popup này báo số lượng; người đã xem bản quyền rồi
   chỉ thấy lại popup khi admin gửi tin mới, mỗi tin một lần.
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

  var EVENTS = ["hsk:notices", "hsk:cloud-synced"], NEWS_WAIT_MS = 6000;
  var settled = false; // đã biết chắc người dùng xem tới đâu: khách, hoặc đã đọc xong database
  var shown = false, startedAt = Date.now();

  // Chỉ hiện lúc vừa mở web; đang học dở mà có tin thì để chuông báo.
  function maybeNews() {
    if (shown || !settled || Date.now() - startedAt > NEWS_WAIT_MS || !window.HSKNotices || !window.HSKNotices.unannounced().length) return;
    if (/^#\/mock-exam\/live/.test(location.hash) || document.querySelector(".modal-overlay.show, .notice-panel, .g3")) return; // đang thi, đang chơi
    shown = true;
    showNotice({ newsOnly: true });
  }

  function showNotice(opts) {
    if (document.getElementById("domainNoticeModal")) return;
    var back = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay show";
    overlay.id = "domainNoticeModal";
    overlay.innerHTML =
      '<div class="modal domain-notice-modal' + (opts.newsOnly ? ' news-only' : '') + '" role="dialog" aria-modal="true" aria-labelledby="domainNoticeTitle">' +
      (opts.newsOnly ? "" : COPYRIGHT) +
      '<div class="domain-notice-news" id="domainNoticeNews" hidden></div>' +
      (opts.pdf ? "<p>Vì vậy trang không còn cung cấp bản PDF của giáo trình.</p>" : "") +
      (opts.login ? LOGIN : "") +
      '<div class="domain-notice-actions">' +
      '<button type="button" class="btn ' + (opts.login || opts.newsOnly ? "btn-ghost" : "btn-primary") + '" id="domainNoticeClose">' + (opts.newsOnly ? "Để sau" : "Đã hiểu") + "</button>" +
      (opts.newsOnly ? '<button type="button" class="btn btn-primary" data-news>Xem thông báo</button>' : "") +
      (opts.login ? '<button type="button" class="btn btn-primary" id="domainNoticeLogin">Đăng nhập</button>' : "") +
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

    // Tin từ database về sau khi popup đã hiện thì điền thêm vào.
    function paintNews() {
      var api = window.HSKNotices, box = document.getElementById("domainNoticeNews"), n = !opts.pdf && settled && api ? api.count() : 0;
      box.hidden = !n;
      box.textContent = "";
      if (!n) return;
      var title = document.createElement(opts.newsOnly ? "h3" : "h4"), latest = api.unannounced().sort(function (a, b) { return b.at - a.at; })[0];
      title.textContent = "Bạn có " + n + " thông báo mới";
      if (opts.newsOnly) title.id = "domainNoticeTitle";
      box.appendChild(title);
      if (latest || lastTitle) {
        lastTitle = latest ? latest.title : lastTitle;
        var p = document.createElement("p"); p.textContent = lastTitle; box.appendChild(p);
      }
      if (!opts.newsOnly) {
        var link = document.createElement("button");
        link.type = "button"; link.className = "domain-notice-link"; link.dataset.news = ""; link.textContent = "Xem thông báo";
        box.appendChild(link);
      }
      if (latest) api.announced();
    }
    var lastTitle = "";
    paintNews();
    EVENTS.forEach(function (n) { window.addEventListener(n, paintNews); });
    document.getElementById("domainNoticeClose").addEventListener("click", close);
    if (opts.login) document.getElementById("domainNoticeLogin").addEventListener("click", function () {
      close();
      var loginBtn = document.querySelector(".auth-login");
      if (loginBtn) loginBtn.click();
    });
    overlay.addEventListener("click", function (e) {
      if (e.target.closest("[data-news]")) { close(); window.HSKNotices.open(); return; }
      if (e.target === overlay) close();
    });
    document.getElementById("domainNoticeClose").focus({ preventScroll: true });
  }

  window.showCopyrightNotice = function () { showNotice({ pdf: true }); };

  // firebase-sync.js phát sự kiện này khi đã biết chắc có đăng nhập hay không.
  window.addEventListener("hsk:auth-changed", function (e) {
    settled = !e.detail.user;
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") { maybeNews(); return; }
      localStorage.setItem(STORAGE_KEY, "1");
    } catch (err) { /* storage unavailable: hiện mỗi lần tải trang */ }
    shown = true;
    showNotice({ login: !e.detail.user });
  });
  window.addEventListener("hsk:cloud-synced", function () { settled = true; maybeNews(); });
  window.addEventListener("hsk:notices", maybeNews);
})();
