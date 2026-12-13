/* Áp theme toàn site (mặc định/Noel/Tết) + hiệu ứng động tương ứng. Đọc
   theme qua sự kiện "hsk:theme-changed" do firebase-sync.js bắn ra (đã
   onSnapshot Firestore collection "config/theme", public read, chỉ admin
   được ghi — xem firestore.rules). File này KHÔNG phụ thuộc Firebase,
   chỉ phản ứng với sự kiện, nên dùng được trên mọi trang (kể cả nếu
   firebase-sync.js tải chậm/lỗi mạng — khi đó theme đơn giản là giữ mặc
   định, trang vẫn hoạt động bình thường). */
(function () {
  var PARTICLE_CONFIG = {
    noel: { emoji: ["❄️"], count: 26, durationRange: [9, 16], sizeRange: [14, 24] },
    tet: { emoji: ["🌸", "🌼"], count: 18, durationRange: [10, 18], sizeRange: [16, 26] },
  };

  var activeTheme = null;
  var particleContainer = null;

  function clearParticles() {
    if (particleContainer) {
      particleContainer.remove();
      particleContainer = null;
    }
  }

  function spawnParticles(theme) {
    clearParticles();
    var cfg = PARTICLE_CONFIG[theme];
    if (!cfg) return;
    // Chỉ rơi trong khu vực hero (nền cam/theo theme) ở TRANG CHỦ — không
    // phải toàn trang — nên gắn vào chính .home-hero (position:relative,
    // overflow:hidden sẵn có) thay vì document.body. Các trang khác (HSK1-4,
    // trang cá nhân) không có .home-hero nên tự nhiên không có hiệu ứng rơi,
    // đúng yêu cầu "tuyết/hoa chỉ rơi ở trang chọn cấp độ".
    var hero = document.querySelector(".home-hero");
    if (!hero) return;
    particleContainer = document.createElement("div");
    particleContainer.className = "theme-particles";
    particleContainer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < cfg.count; i++) {
      var el = document.createElement("span");
      el.className = "theme-particle";
      el.textContent = cfg.emoji[Math.floor(Math.random() * cfg.emoji.length)];
      var size = cfg.sizeRange[0] + Math.random() * (cfg.sizeRange[1] - cfg.sizeRange[0]);
      var duration = cfg.durationRange[0] + Math.random() * (cfg.durationRange[1] - cfg.durationRange[0]);
      var delay = Math.random() * duration;
      var leftPercent = Math.random() * 100;
      var driftPx = Math.round(Math.random() * 80 - 40);
      el.style.cssText =
        "left:" + leftPercent.toFixed(1) + "%;" +
        "font-size:" + size.toFixed(0) + "px;" +
        "animation-duration:" + duration.toFixed(1) + "s;" +
        "animation-delay:-" + delay.toFixed(1) + "s;" +
        "--drift:" + driftPx + "px;";
      particleContainer.appendChild(el);
    }
    hero.appendChild(particleContainer);
  }

  function applyTheme(theme) {
    if (theme === activeTheme) return;
    activeTheme = theme;
    if (theme && theme !== "default") {
      document.documentElement.setAttribute("data-theme", theme);
      spawnParticles(theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
      clearParticles();
    }
  }

  window.addEventListener("hsk:theme-changed", function (e) {
    applyTheme(e.detail && e.detail.theme);
  });
  // Phòng trường hợp firebase-sync.js (module) đã nhận theme và set
  // window.__hskTheme TRƯỚC KHI script này (thường, không phải module, nên
  // chạy sớm hơn) kịp gắn listener ở trên — kiểm tra luôn giá trị có sẵn.
  if (window.__hskTheme) applyTheme(window.__hskTheme);
})();
