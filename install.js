/* Cài web như ứng dụng (manifest.webmanifest). Không dùng service worker, nên app luôn tải bản mới nhất như web.
   - Chrome, Edge: trình duyệt báo cài được (beforeinstallprompt) thì mở hộp cài của trình duyệt.
   - iPhone, iPad và Android không có hộp cài: hiện hướng dẫn từng bước.
   Nút nằm ở đầu trang chủ (#homeInstall), trong menu của trang cấp độ và ở chân trang cá nhân.
   Lời mời (HSKInstall.invite) chỉ hiện khi xong bài hôm nay. Tắt rồi thì máy này không mời nữa; ghi theo máy, không đồng bộ,
   vì máy khác của cùng tài khoản vẫn có thể chưa cài. */
(function () {
  var OFF_KEY = "hsk_install_off_v1";
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  // Trình duyệt bên trong Facebook, Zalo... không thêm được vào màn hình chính.
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|MicroMessenger|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(ua);
  var installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  var promptEvent = null;

  function can() { return !installed && !!(promptEvent || ios || android); }
  function off() { try { return !!localStorage.getItem(OFF_KEY); } catch (e) { return false; } }
  function setOff() { try { localStorage.setItem(OFF_KEY, "1"); } catch (e) { /* không lưu được thì thôi */ } }
  function paint() { document.querySelectorAll("[data-install]").forEach(function (el) { el.hidden = !can(); }); }

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); promptEvent = e; paint(); });
  window.addEventListener("appinstalled", function () { installed = true; promptEvent = null; paint(); });

  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>';
  var PHONE = '<svg class="icon-nav" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" opacity=".4" d="M6 4.5A2.5 2.5 0 0 1 8.5 2h7A2.5 2.5 0 0 1 18 4.5V17H6Z"/><path fill="currentColor" d="M6 17h12v2.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 19.5ZM12 5a1 1 0 0 1 1 1v4.200l1.300-1.300a1 1 0 0 1 1.400 1.400l-3 3a1 1 0 0 1-1.400 0l-3-3a1 1 0 0 1 1.400-1.400L11 10.200V6a1 1 0 0 1 1-1Z"/></svg>';
  function guide() {
    if (document.getElementById("installModal")) return;
    var steps = inApp
      ? ["Bấm nút <b>⋯</b> hoặc <b>⋮</b> ở góc màn hình", "Chọn <b>Mở bằng " + (ios ? "Safari" : "Chrome") + "</b> hoặc <b>Mở bằng trình duyệt</b>", "Vào lại mục <b>Cài ứng dụng</b> ở đó"]
      : ios
        ? ["Bấm nút <b>Chia sẻ</b> " + SHARE + " của trình duyệt (có máy nằm trong nút <b>⋯</b>)", "Kéo xuống, chọn <b>Thêm vào MH chính</b>", "Bấm <b>Thêm</b>"]
        : ["Bấm nút <b>⋮</b> hoặc <b>☰</b> của trình duyệt", "Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>", "Bấm <b>Cài đặt</b>"];
    var note = inApp ? "Bạn đang mở web bên trong một ứng dụng khác nên chưa cài được."
      // iPhone tách riêng dữ liệu của app khỏi Safari.
      : ios ? (window.__hskAuthUser ? "Mở app lần đầu, bạn đăng nhập lại để thấy tiến độ." : "App trên iPhone lưu dữ liệu riêng với trình duyệt. Hãy đăng nhập ở đây trước, rồi đăng nhập trong app để giữ tiến độ.") : "";
    var back = document.activeElement, m = document.createElement("div");
    m.className = "modal-overlay show"; m.id = "installModal";
    m.innerHTML = '<div class="modal domain-notice-modal install-modal" role="dialog" aria-modal="true" aria-labelledby="installTitle">' +
      '<h3 id="installTitle">Cài qiuhonghsk lên điện thoại</h3>' +
      "<ol>" + steps.map(function (s) { return "<li><span>" + s + "</span></li>"; }).join("") + "</ol>" +
      (note ? "<p>" + note + "</p>" : "") +
      '<div class="domain-notice-actions"><button type="button" class="btn btn-primary">Đã hiểu</button></div></div>';
    function key(e) { if (e.key === "Escape") close(); }
    function close() { document.removeEventListener("keydown", key); m.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".btn")) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(m);
    m.querySelector(".btn").focus({ preventScroll: true });
  }

  function open() {
    if (!promptEvent) { guide(); return; }
    var e = promptEvent; promptEvent = null; // mỗi sự kiện chỉ mở được một lần, trình duyệt sẽ báo lại nếu còn cài được
    e.prompt();
    e.userChoice.then(function (r) { if (r.outcome === "accepted") installed = true; paint(); });
  }

  function invite(host) {
    if (!can() || off()) return;
    var d = document.createElement("div");
    d.className = "install-card"; d.dataset.install = "";
    d.innerHTML = '<img src="' + root + 'assets/icons/app-192.png?v=3" alt="" width="52" height="52"><div><b>Mở nhanh hơn vào ngày mai</b><span>Đưa qiuhonghsk ra màn hình chính như một ứng dụng.</span>' +
      '<div class="install-acts"><button type="button" class="btn btn-primary" data-yes>Cài ứng dụng</button><button type="button" class="btn btn-ghost" data-no>Không cần</button></div></div>';
    d.querySelector("[data-yes]").addEventListener("click", open);
    d.querySelector("[data-no]").addEventListener("click", function () { setOff(); d.remove(); });
    host.appendChild(d);
  }

  var root = /\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//.test(location.pathname) ? "../" : "";
  function button(cls) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.dataset.install = ""; b.textContent = "Cài ứng dụng";
    b.addEventListener("click", open);
    return b;
  }
  function init() {
    var menu = document.querySelector("#sidebar .sidebar-section"), hero = document.getElementById("homeInstall");
    if (hero) hero.addEventListener("click", open);
    else if (menu) {
      var item = button("nav-item install-item");
      item.innerHTML = PHONE + " Cài ứng dụng";
      menu.appendChild(item);
    }
    else { var links = document.querySelector(".site-footer .sf-links"); if (links) links.appendChild(button("")); }
    paint();
  }
  window.HSKInstall = { can: can, open: open, invite: invite };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
