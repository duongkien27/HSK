/* Cổng đăng nhập: chưa đăng nhập thì chỉ xem được trang chọn cấp độ và trang chủ của từng cấp.
   Mọi nút và liên kết khác đều bị chặn, trừ danh sách OPEN bên dưới, nên tính năng thêm sau này tự khóa.
   Mở thẳng địa chỉ của một tính năng thì route() trong app.js hỏi HSKGate.allowed().
   Phải nạp trước các script khác để bắt được cú bấm đầu tiên.

   Trạng thái: "wait" (Firebase chưa trả lời), "in", "out". Máy đã đồng bộ một tài khoản (UID_KEY, bị xóa
   khi đăng xuất) thì trong lúc chờ coi như đã đăng nhập để người học không phải đợi. */
(function () {
  var UID_KEY = "hsk_synced_for_uid_v1", WAIT_MS = 8000, SYNC_MS = 5000;
  var OPEN = [
    ".auth-login", "#menuToggle", ".tabbar button", "#levelPick", "#levelMenu", "#introBtn", "#introModal", "#featuresModal", "#loginGate", "#domainNoticeModal",
    ".promo-arrow", ".promo-dots", ".pdf-off", "summary", "[data-install]", ".install-item", "#installModal", "#tipFab", "#tipModalOverlay",
    "[data-sf]:not([data-sf=feedback])", "#backToTopBtn",
  ].join(",");
  var state = "wait", pending = null; // pending: việc làm tiếp sau khi đăng nhập

  function synced() { try { return !!localStorage.getItem(UID_KEY); } catch (e) { return false; } }
  function allowed() { return state === "in" || (state === "wait" && synced()); }

  // Trang xem tự do: trang khác miền, hoặc trang chọn cấp độ / trang chủ cấp độ (không kèm đường dẫn tính năng).
  function openLink(a) {
    var u = new URL(a.href, location.href);
    return u.origin !== location.origin || (!/\/(profile|giai-tu|bo-thu|ke-hoach)\.html$/.test(u.pathname) && /^(#\/?(home)?)?$/.test(u.hash));
  }

  window.addEventListener("click", function (e) {
    if (allowed() || !e.target.closest) return;
    var el = e.target.closest("a, button, input, textarea, select, summary, [role=button]");
    if (!el || el.closest(OPEN) || (el.matches("a[href]") && openLink(el))) return;
    e.preventDefault(); e.stopImmediatePropagation();
    ask(el.matches("a[href]") ? function () { location.href = el.href; } : function () { if (el.isConnected) el.click(); });
  }, true);

  // Chưa biết đã đăng nhập hay chưa thì đợi Firebase trả lời rồi mới làm tiếp hoặc hiện popup.
  function ask(then) {
    pending = then;
    if (state === "out") show();
  }

  function resolve(next) {
    var was = state;
    state = next;
    document.documentElement.classList.toggle("is-guest", next === "out");
    if (was === "in" && next === "out") { // vừa đăng xuất: đóng mọi thứ đang mở
      if (/^#\/./.test(location.hash)) history.replaceState(null, "", "#/home");
      location.reload();
      return;
    }
    window.dispatchEvent(new CustomEvent("hsk:gate"));
    if (next === "out") { lockProfile(); if (pending) show(); return; }
    close(true);
    var lock = document.getElementById("profileLock");
    if (lock) lock.remove();
    var go = pending;
    pending = null;
    if (!go) return;
    if (was === "wait") { go(); return; }
    // Vừa đăng nhập: đợi dữ liệu của tài khoản về rồi mới vào.
    var done = false, run = function () { if (!done) { done = true; go(); } };
    window.addEventListener("hsk:cloud-synced", run, { once: true });
    setTimeout(run, SYNC_MS);
  }
  window.addEventListener("hsk:auth-changed", function (e) {
    var next = e.detail.user ? "in" : "out";
    if (next !== state) resolve(next);
  });
  setTimeout(function () { if (state === "wait" && !synced()) resolve("out"); }, WAIT_MS);

  function login() {
    var note = document.getElementById("loginGateNote");
    if (window.__hskLogin) { window.__hskLogin(); return; } // firebase-sync.js
    note.textContent = "Chưa kết nối được máy chủ đăng nhập. Kiểm tra mạng rồi tải lại trang.";
    note.hidden = false;
  }

  var back = null;
  function key(e) { if (e.key === "Escape") close(); }
  function close(keep) {
    var m = document.getElementById("loginGate");
    if (!m) return;
    if (!keep) pending = null;
    document.removeEventListener("keydown", key);
    m.remove();
    if (back && back.isConnected) back.focus({ preventScroll: true });
  }
  function show() {
    setTimeout(function () {
      if (state !== "out" || document.getElementById("loginGate") || document.getElementById("domainNoticeModal")) return;
      var root = /\/hsk[^/]*\//.test(location.pathname) ? "../" : "", inApp = /FBAN|FBAV|Instagram|Zalo|Line\/|MicroMessenger|TikTok/i.test(navigator.userAgent);
      var m = document.createElement("div");
      back = document.activeElement;
      m.className = "modal-overlay show"; m.id = "loginGate";
      m.innerHTML =
        '<div class="modal login-gate" role="dialog" aria-modal="true" aria-labelledby="loginGateTitle">' +
          '<div class="login-gate-art" aria-hidden="true"><img src="' + root + 'assets/home/thu-sinh.webp" alt=""></div>' +
          '<h3 id="loginGateTitle">Đăng nhập để bắt đầu học</h3>' +
          "<p>Bạn cần đăng nhập để dùng các tính năng của trang. Hoàn toàn miễn phí, và tiến độ học được lưu vào tài khoản của bạn.</p>" +
          '<p class="login-gate-note" id="loginGateNote"' + (inApp ? "" : " hidden") + ">Google không cho đăng nhập trong ứng dụng này. Hãy mở trang bằng Chrome hoặc Safari.</p>" +
          '<button type="button" class="btn btn-primary" data-login>Đăng nhập với Google</button>' +
          '<button type="button" class="btn btn-ghost" data-close>Để sau</button>' +
          '<p class="login-gate-legal">Bằng cách tiếp tục, bạn đồng ý với <a href="' + root + 'dieu-khoan.html" target="_blank" rel="noopener">Điều khoản sử dụng</a> và <a href="' + root + 'rieng-tu.html" target="_blank" rel="noopener">Chính sách quyền riêng tư</a>.</p>' +
          '<p class="login-gate-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Thông tin đăng nhập được mã hóa khi truyền</p>' +
        "</div>";
      m.addEventListener("click", function (e) {
        if (e.target.closest("[data-login]")) login();
        else if (e.target === m || e.target.closest("[data-close]")) close();
      });
      document.addEventListener("keydown", key);
      document.body.appendChild(m);
      m.querySelector("[data-login]").focus({ preventScroll: true });
    }, 0);
  }

  // Trang thống kê cá nhân: khách chỉ thấy lời mời đăng nhập.
  function lockProfile() {
    var host = document.querySelector(".profile-main:not([data-open])"); // data-open: trang ai cũng xem được
    if (!host || document.getElementById("profileLock")) return;
    var box = document.createElement("section");
    box.className = "profile-card profile-lock"; box.id = "profileLock";
    box.innerHTML = (document.getElementById("giaiTu") ? "<h2>Giải tự</h2><p>Đăng nhập để đọc chuyện đằng sau từng chữ Hán.</p>" : document.getElementById("boThu") ? "<h2>214 bộ thủ</h2><p>Đăng nhập để xem tranh và cách nhớ từng bộ thủ.</p>" : document.getElementById("rank") ? "<h2>Xếp hạng giờ học</h2><p>Đăng nhập để xem tuần này bạn đứng thứ mấy.</p>" : "<h2>Thống kê của bạn</h2><p>Đăng nhập để xem thời gian học, từ đã thuộc và kết quả thi thử.</p>") +
      '<button type="button" class="btn btn-primary">Đăng nhập</button>';
    host.prepend(box); // nút trong thẻ này không có trong OPEN nên bấm vào là hiện popup
    show();
  }

  window.HSKGate = {
    allowed: allowed,
    waiting: function () { return state === "wait"; },
    ask: ask,
    open: function () { pending = null; show(); }, // nút Đăng nhập: qua popup để thấy điều khoản trước
  };
})();
