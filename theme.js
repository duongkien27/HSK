/* Giao diện theo mùa (Noel, Tết) cho toàn site. Theme do admin chọn, lưu ở
   Firestore "config/theme"; firebase-sync.js đọc rồi bắn "hsk:theme-changed".
   Theme lần trước được nhớ lại trên máy để trang không nháy ảnh khi mở.

   Trang chủ: đổi ảnh nền và nhân vật (assets/home), treo quả châu /
   đèn lồng và vẽ tuyết, đèn nháy hoặc cánh đào trên canvas phía sau chữ.
   Các trang khác: chỉ có cành trang trí ở thanh đầu trang (xem style.css). */
(function () {
  var CACHE = "hsk_theme_last_v1";
  var THEMES = { noel: 1, tet: 1 };
  var active = null, hangers = null, stopAir = null;

  // Toạ độ bóng đèn trên cây thông, tính theo tỉ lệ của ảnh nền.
  var BULBS = {
    wide: [[0.788,0.845,"ff9d8a"],[0.802,0.86,"ffd98a"],[0.816,0.864,"9fd8ff"],[0.83,0.86,"ff9d8a"],[0.844,0.845,"ffd98a"],[0.795,0.743,"ffd98a"],[0.809,0.757,"9fd8ff"],[0.823,0.757,"ff9d8a"],[0.837,0.743,"ffd98a"],[0.802,0.648,"9fd8ff"],[0.816,0.659,"ff9d8a"],[0.83,0.648,"ffd98a"],[0.808,0.568,"ff9d8a"],[0.822,0.568,"ffd98a"]],
    tall: [[0.65,0.855,"ff9d8a"],[0.68,0.863,"ffd98a"],[0.709,0.866,"9fd8ff"],[0.738,0.863,"ff9d8a"],[0.768,0.855,"ffd98a"],[0.664,0.793,"ffd98a"],[0.694,0.802,"9fd8ff"],[0.723,0.802,"ff9d8a"],[0.753,0.793,"ffd98a"],[0.678,0.737,"9fd8ff"],[0.708,0.743,"ff9d8a"],[0.738,0.737,"ffd98a"],[0.693,0.688,"ff9d8a"],[0.723,0.688,"ffd98a"]],
  };

  function rand(a, b) { return a + Math.random() * (b - a); }

  function setArt(hero, theme) {
    var img = hero.querySelector(".home-hero-art img"), src = hero.querySelector(".home-hero-art source");
    // Nền và nhân vật là hai lớp riêng để nhân vật cử động được (.home-char).
    var who = theme || "main", name = "assets/home/scene-" + who;
    if (img.getAttribute("src") === name + ".webp") return;
    src.setAttribute("srcset", name + "-mobile.webp");
    img.setAttribute("src", name + ".webp");
    var ch = hero.querySelectorAll(".home-char img");
    ch[0].setAttribute("src", "assets/home/thu-sinh" + (theme ? "-" + theme : "") + ".webp");
    ch[1].setAttribute("src", "assets/home/thu-sinh" + (theme ? "-" + theme : "") + "-blink.webp");
  }

  function setHangers(hero, theme) {
    if (hangers) { hangers.remove(); hangers = null; }
    if (!theme) return;
    hangers = document.createElement("div");
    hangers.className = "home-hang";
    hangers.setAttribute("aria-hidden", "true");
    for (var i = 1; i <= 4; i++) hangers.insertAdjacentHTML("beforeend", '<span><img src="assets/home/hang-' + theme + "-" + i + '.webp" alt=""></span>');
    hero.insertBefore(hangers, hero.querySelector(".home-hero-inner"));
  }

  function sprite(size, draw) {
    var c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    return c;
  }
  function glowSprite(rgb, core) {
    return sprite(64, function (g) {
      var r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, "rgba(" + rgb + ",1)"); r.addColorStop(core, "rgba(" + rgb + ",.75)"); r.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    });
  }
  function petalSprite(edge, mid) {
    return sprite(64, function (g) {
      var r = g.createLinearGradient(0, 60, 0, 4);
      r.addColorStop(0, mid); r.addColorStop(1, edge);
      g.fillStyle = r;
      g.beginPath(); g.moveTo(32, 61);
      g.bezierCurveTo(6, 44, 6, 14, 25, 5); g.quadraticCurveTo(29, 6, 32, 13); g.quadraticCurveTo(35, 6, 39, 5); g.bezierCurveTo(58, 14, 58, 44, 32, 61);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(32, 56); g.lineTo(32, 22); g.stroke();
    });
  }

  // Tuyết / cánh đào có chiều sâu: hạt gần to, nhanh; hạt xa nhỏ, chậm.
  function startAir(hero, theme) {
    var cv = document.createElement("canvas"), g = cv.getContext("2d");
    if (!g) return null;
    cv.className = "home-air"; cv.setAttribute("aria-hidden", "true");
    hero.insertBefore(cv, hero.querySelector(".home-hero-inner"));
    var img = hero.querySelector(".home-hero-art img");
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W = 0, H = 0, items = [], lights = [], raf = 0, last = 0, t = 0, seen = true;
    var flakes = theme === "noel" ? [glowSprite("255,255,255", 0.35), glowSprite("255,255,255", 0.62)] : null;
    var petals = theme === "tet" ? [petalSprite("#ffc4d6", "#f0608c"), petalSprite("#ffdbe6", "#f78fb0"), petalSprite("#ff9dbd", "#e34d7e")] : null;
    var glows = {};

    function make(anywhere) {
      var d = Math.pow(Math.random(), 1.7); // 0 = xa, 1 = gần
      return {
        d: d, x: rand(-0.1, 1.1) * W, y: anywhere ? rand(-0.05, 1) * H : -30,
        s: theme === "noel" ? 2.5 + d * 9 : 7 + d * 13, v: theme === "noel" ? 22 + d * 62 : 24 + d * 40,
        a: rand(0, 6.28), b: rand(0, 6.28), w: rand(0.6, 1.5) * (Math.random() < 0.5 ? -1 : 1), k: Math.floor(rand(0, 3)),
      };
    }
    function size() {
      var r = Math.min(window.devicePixelRatio || 1, 1.5), w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;
      var fresh = !items.length || Math.abs(w - W) > 40;
      W = w; H = h; cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0);
      if (fresh) {
        var n = Math.round(Math.min(150, (W * H) / (theme === "noel" ? 6200 : 19000)));
        items = [];
        for (var i = 0; i < n; i++) items.push(make(true));
      }
      place(); draw();
    }
    // Khớp bóng đèn với ảnh đang hiển thị kiểu object-fit: cover.
    function place() {
      lights = [];
      if (theme !== "noel" || !img.naturalWidth || (img.currentSrc || img.src).indexOf("noel") < 0) return;
      var tall = (img.currentSrc || img.src).indexOf("mobile") > 0, k = Math.max(img.offsetWidth / img.naturalWidth, img.offsetHeight / img.naturalHeight);
      var iw = img.naturalWidth * k, ih = img.naturalHeight * k, pos = getComputedStyle(img).objectPosition.split(" ").map(parseFloat);
      var ox = img.offsetLeft + ((img.offsetWidth - iw) * pos[0]) / 100, oy = img.offsetTop + ((img.offsetHeight - ih) * pos[1]) / 100;
      lights = BULBS[tall ? "tall" : "wide"].map(function (b, i) { return { x: ox + b[0] * iw, y: oy + b[1] * ih, c: b[2], p: i * 2.4, s: ih * 0.045 }; });
    }
    function draw() {
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      lights.forEach(function (l) {
        var a = Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + l.p), 3);
        if (a < 0.03) return;
        var n = parseInt(l.c, 16), sp = glows[l.c] || (glows[l.c] = glowSprite((n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255), 0.12));
        g.globalAlpha = a * 0.95; g.drawImage(sp, l.x - l.s / 2, l.y - l.s / 2, l.s, l.s);
      });
      g.globalCompositeOperation = "source-over";
      items.forEach(function (o) {
        if (flakes) {
          g.globalAlpha = 0.35 + o.d * 0.5;
          g.drawImage(flakes[o.d > 0.75 ? 0 : 1], o.x - o.s / 2, o.y - o.s / 2, o.s, o.s);
          return;
        }
        // Cánh hoa lật quanh hai trục: cos của góc lật làm cánh hẹp lại.
        g.save();
        g.translate(o.x, o.y); g.rotate(o.a);
        g.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(o.b)));
        g.globalAlpha = 0.6 + o.d * 0.4;
        g.drawImage(petals[o.k], -o.s / 2, -o.s / 2, o.s, o.s);
        g.restore();
      });
      g.globalAlpha = 1;
    }
    function step(now) {
      raf = requestAnimationFrame(step);
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now; t += dt;
      var gust = Math.sin(t * 0.35) * 0.6 + Math.sin(t * 0.83 + 1) * 0.4;
      items.forEach(function (o, i) {
        var depth = 0.35 + o.d * 0.65;
        o.a += dt * o.w; o.b += dt * o.w * 1.7;
        o.y += dt * o.v * (petals ? 0.75 + 0.35 * Math.sin(o.b) : 1);
        o.x += dt * depth * ((petals ? 34 : 14) + gust * 26 + Math.sin(t * 0.9 + o.k * 2 + o.w * 9) * 16);
        if (o.y > H + 24) items[i] = make(false);
        else if (o.x > W * 1.1) o.x = -W * 0.08;
        else if (o.x < -W * 0.1) o.x = W * 1.08;
      });
      draw();
    }
    function toggle() {
      var run = seen && !document.hidden && !still;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(step); }
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    var ro = new ResizeObserver(size), io = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; toggle(); });
    ro.observe(hero); io.observe(hero);
    img.addEventListener("load", size); document.addEventListener("visibilitychange", toggle);
    size(); toggle();
    return function () {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      img.removeEventListener("load", size); document.removeEventListener("visibilitychange", toggle);
      cv.remove();
    };
  }

  function decorate() {
    var hero = document.querySelector(".home-hero");
    if (!hero) return;
    if (stopAir) { stopAir(); stopAir = null; }
    setArt(hero, active);
    setHangers(hero, active);
    if (active) stopAir = startAir(hero, active);
  }

  function apply(theme) {
    theme = THEMES[theme] ? theme : null;
    if (theme === active) return;
    active = theme;
    if (theme) document.documentElement.setAttribute("data-theme", theme);
    else document.documentElement.removeAttribute("data-theme");
    if (document.readyState !== "loading") decorate();
  }

  window.addEventListener("hsk:theme-changed", function (e) {
    var theme = e.detail && e.detail.theme;
    try { localStorage.setItem(CACHE, theme || "default"); } catch (err) { /* chế độ riêng tư */ }
    apply(theme);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decorate);
  var last = null;
  try { last = localStorage.getItem(CACHE); } catch (err) { /* chế độ riêng tư */ }
  apply(window.__hskTheme || last);
})();
