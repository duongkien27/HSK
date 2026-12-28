/* Thanh điều hướng dưới cùng trên điện thoại và máy tính bảng nhỏ (ẩn hiện bằng CSS, cùng mốc 860px với menu ☰).
   Trang của từng cấp: thanh nằm trong .app nên không che nội dung. Trang cá nhân, xếp hạng: dính đáy màn hình, trỏ vào cấp đang học.
   Cũng cho home.js hỏi HSKLevel.current(). Khách bấm vào mục cần đăng nhập thì auth-gate.js chặn như mọi liên kết khác. */
(function () {
  var LEVELS = [["hsk1", "hsk1"], ["hsk2", "hsk2"], ["hsk3", "hsk3"], ["hsk4", "hsk4"], ["hsk4-2", "hsk4b"]]; // thư mục, tiền tố khóa lưu
  var ICONS = {
    home: '<path d="M4 10.6 12 4l8 6.6V20h-5.2v-5.6H9.2V20H4Z"/>',
    today: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.4"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.8l2.1 2.1 3.9-3.9"/>',
    exam: '<path d="M9 5H6.5A1.5 1.5 0 0 0 5 6.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V6.5A1.5 1.5 0 0 0 17.5 5H15"/><rect x="9" y="3.3" width="6" height="3.6" rx="1.2"/><path d="m8.2 11.4 1 1 1.8-1.9M8.2 16.2l1 1 1.8-1.9M13.5 11.7H16M13.5 16.5H16"/>',
    games: '<path d="M7.4 7h9.200a4.6 4.6 0 0 1 4.5 5.500l-.7 3.500a2.5 2.5 0 0 1-4.4 1.100L14.3 15H9.700L8 17.100a2.5 2.5 0 0 1-4.4-1.100l-.7-3.500A4.6 4.6 0 0 1 7.4 7ZM8.5 9.600v3.200M6.9 11.200h3.200M15.8 11.200h.01M17.8 11.200h.01"/>',
    me: '<circle cx="12" cy="8.2" r="4"/><path d="M4.5 20.200c.7-3.7 3.7-5.7 7.5-5.700s6.8 2 7.5 5.7"/>',
  };
  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }

  // Cấp đang học: nơi có hoạt động gần nhất (từ vựng hoặc Bài hôm nay); chưa có gì thì null.
  function current() {
    var best = null, at = 0, known = null;
    LEVELS.forEach(function (l) {
      var srs = read(l[1] + "_srs_v1"), t = (read(l[1] + "_today_v1").d || 0) * 86400;
      Object.keys(srs).forEach(function (k) { t = Math.max(t, Number(String(srs[k]).split(",")[2]) || 0); });
      if (t > at) { at = t; best = l[0]; }
      if (Object.keys(read(l[1] + "_known_v1")).length) known = l[0];
    });
    return best || known;
  }
  window.HSKLevel = { current: current };

  var here = (location.pathname.match(/\/(hsk1|hsk2|hsk3|hsk4-2|hsk4)\//) || [])[1];
  var page = (location.pathname.match(/([^/]*)$/) || [])[1].replace(/\.html$/, "") || "index";

  if (page === "index" && !here) return; // trang chọn cấp không có thanh này

  /* Điện thoại: lướt xuống thì thanh trên và thanh dưới trượt đi, kéo ngược lên một chút là hiện lại (CSS ở body.bars-off).
     Trang của từng cấp cuộn trong #main, các trang ngoài cuộn cả cửa sổ. */
  function autoHide(app) {
    var box = app && document.getElementById("main"), page = document.scrollingElement, last = 0, turn = 0, hand = 0, off = false;
    ["touchmove", "wheel", "keydown"].forEach(function (e) { window.addEventListener(e, function () { hand = Date.now(); }, { passive: true }); });
    function set(v) { if (v !== off) { off = v; document.body.classList.toggle("bars-off", v); } }
    function top() { // iOS kéo quá đầu hoặc cuối trang rồi nảy lại: không tính là đổi chiều
      var el = box || page;
      return Math.max(0, Math.min(box ? el.scrollTop : window.scrollY, el.scrollHeight - (box ? el.clientHeight : window.innerHeight)));
    }
    function show() { last = turn = top(); set(false); }
    (box || window).addEventListener("scroll", function () {
      if (document.body.style.position === "fixed") return; // đang mở popup, trang bị khóa cuộn
      var y = top();
      if (y > last && Date.now() - hand > 1500) last = turn = y; // trang tự nhảy (tải lại, mở chỗ cũ), không phải tay lướt
      if ((y > last) !== (last > turn)) turn = last; // vừa đổi chiều
      last = y;
      if (y < 64) set(false);
      else if (y - turn > 14) set(true);
      else if (turn - y > 10) set(false);
    }, { passive: true });
    window.addEventListener("hashchange", function () { setTimeout(show, 0); });
    document.addEventListener("focusin", function (e) { if (e.target.closest(".topbar, .tabbar")) set(false); });
  }

  function build() {
    var app = document.querySelector(".app"), bar = document.createElement("nav");
    bar.className = "tabbar" + (app ? "" : " tabbar-fixed");
    bar.setAttribute("aria-label", "Điều hướng chính");
    bar.innerHTML = [["home", "Trang chủ"], ["today", "Hôm nay"], ["exam", "Thi thử"], ["games", "Trò chơi"], ["me", "Tôi"]].map(function (x) {
      return '<a data-tab="' + x[0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[x[0]] + "</svg><span>" + x[1] + "</span></a>";
    }).join("");
    (app || document.body).appendChild(bar);
    if (!app) document.body.classList.add("has-tabbar");
    var tab = function (id) { return bar.querySelector('[data-tab="' + id + '"]'); };

    function links() {
      var from = (location.search.match(/[?&]from=(hsk[1-4](?:-2)?)(?:&|$)/) || [])[1];
      var base = here ? "" : (from || current() || "hsk1") + "/index.html";
      tab("home").setAttribute("href", here ? "#/home" : base);
      tab("today").setAttribute("href", base + "#/today");
      tab("games").setAttribute("href", base + "#/games");
      tab("exam").setAttribute("href", base + "#/mock-exam");
      tab("me").setAttribute("href", here ? "../profile.html?from=" + here : page === "profile" ? "profile.html" + location.search : "profile.html" + (from ? "?from=" + from : ""));
    }
    function mark() {
      var r = (location.hash.match(/^#\/([^/]*)/) || [])[1] || "home";
      var on = here ? { home: "home", lesson: "home", today: "today", review: "today", "mock-exam": "exam", games: "games" }[r] : { profile: "me", "ke-hoach": "me" }[page];
      bar.querySelectorAll("[data-tab]").forEach(function (b) { if (b.dataset.tab === on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    }
    links(); mark(); autoHide(app);
    window.addEventListener("hashchange", mark);
    if (!here) { window.addEventListener("hsk:cloud-synced", links); window.addEventListener("pageshow", links); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
