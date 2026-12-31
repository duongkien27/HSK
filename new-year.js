/* Thiệp chúc năm mới: tự hiện một lần cho mỗi người từ 31/12 đến hết 3/1 khi mở web.
   Thiệp đóng bay vào, chạm hoặc đợi một chút thì mở ra: pháo hoa, chữ 新年快乐 viết từng nét, nhân vật và lời chúc.
   Đã xem lưu ở y của "hsk_notice_seen_v1" (năm mới nhất đã xem), đồng bộ theo tài khoản như chuông thông báo.
   Xem thử lúc nào cũng được: index.html?thiep. */
(function () {
  var KEY = "hsk_notice_seen_v1", GUEST = "hsk_new_year_v1"; // khách chưa có tài khoản thì chỉ nhớ trên máy
  var now = new Date(), m = now.getMonth(), d = now.getDate(), preview = /[?&]thiep\b/.test(location.search);
  var year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
  if (!preview && !(m === 11 && d === 31) && !(m === 0 && d <= 3)) return;

  var base = document.currentScript.src.replace(/new-year\.js.*$/, ""), startedAt = Date.now(), done = false;
  var CHARS = [["新", "xīn"], ["年", "nián"], ["快", "kuài"], ["乐", "lè"]];
  var WISH = "祝你学习进步，万事如意！";
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function seen() { return Math.max((read(KEY) || {}).y || 0, Number(read(GUEST)) || 0) >= year; }
  function remember() {
    try {
      if (window.__hskAuthUser) localStorage.setItem(KEY, JSON.stringify(Object.assign({}, read(KEY), { y: year })));
      else localStorage.setItem(GUEST, year);
    } catch (e) { /* máy chặn lưu thì lần sau hiện lại */ }
  }
  function busy() { return document.querySelector(".modal-overlay.show, .notice-panel, .g3") || /^#\/mock-exam\/live/.test(location.hash); }

  // Chỉ hiện lúc vừa mở web, không chen ngang khi đang học.
  function maybe() {
    if (done || (!preview && seen())) return;
    if (Date.now() - startedAt > 20000) return;
    if (busy()) { setTimeout(maybe, 600); return; }
    done = true;
    var pics = ["assets/home/thu-sinh-tet.webp", "assets/home/scene-tet-mobile.webp"].map(function (p) {
      return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = base + p; });
    });
    var font = window.FontFace ? new FontFace("Thiep", "url(" + base + "assets/new-year/chu.woff2)").load().then(function (f) { document.fonts.add(f); }) : Promise.resolve();
    Promise.all(pics.concat([fetch(base + "assets/new-year/net-chu.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }), font.catch(function () { /* dùng phông của máy */ })]))
      .then(function (r) { if (busy()) { done = false; setTimeout(maybe, 600); } else show(r[2]); }, function (e) { console.warn("Không tải được thiệp năm mới:", e); });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Mỗi nét là một đường giữa to bản chạy dần, cắt theo viền của nét đó nên trông như bút viết.
  function glyphs(strokes) {
    var at = 1.1, k = 0;
    return CHARS.map(function (c) {
      var clips = "", ink = "";
      strokes[c[0]].forEach(function (s) {
        var t = 0.13 + Math.min(0.14, s[1].length / 900); k++;
        clips += '<clipPath id="nyc' + k + '"><path d="' + s[0] + '"/></clipPath>';
        ink += '<path clip-path="url(#nyc' + k + ')" d="' + s[1] + '" pathLength="100" style="animation-delay:' + at.toFixed(2) + "s;animation-duration:" + t.toFixed(2) + 's"/>';
        at += t * 0.82;
      });
      at += 0.08;
      return '<span><svg viewBox="0 0 1024 1024" aria-hidden="true"><defs>' + clips + '</defs><g transform="matrix(1 0 0 -1 0 900)">' + ink + "</g></svg><small>" + c[1] + "</small></span>";
    }).join("");
  }

  function show(strokes) {
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, back = document.activeElement, o = document.createElement("div"), nick = window.__hskNick;
    var name = window.__hskAuthUser && nick ? nick.value() || nick.real() : "";
    o.className = "modal-overlay show ny"; o.id = "newYearCard";
    o.innerHTML =
      '<div class="ny-card" tabindex="-1" role="dialog" aria-modal="true" aria-label="Thiệp chúc mừng năm mới ' + year + '">' +
        '<div class="ny-in"><i class="ny-ground"></i><canvas class="ny-sky" aria-hidden="true"></canvas>' +
          '<button type="button" class="ny-x" aria-label="Đóng thiệp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<p class="ny-year">' + year + '</p><h2 class="ny-title" lang="zh-CN" aria-label="新年快乐">' + glyphs(strokes) + "</h2>" +
          '<div class="ny-wish"><p class="ny-to" lang="zh-CN">' + (name ? "<b>" + esc(name) + "</b> 同学：" : "亲爱的同学：") + '</p><p class="ny-cn" lang="zh-CN">' + WISH + "</p><p>Chúc bạn học tập tiến bộ, vạn sự như ý!</p></div>" +
          '<div class="ny-char" aria-hidden="true"><img src="' + base + 'assets/home/thu-sinh-tet.webp" alt=""><img class="home-blink" src="' + base + 'assets/home/thu-sinh-tet-blink.webp" alt=""></div>' +
          '<div class="ny-btns"><button type="button" class="ny-say"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Nghe đọc</button><button type="button" class="ny-go">Vào học</button></div></div>' +
        '<button type="button" class="ny-cover" aria-label="Mở thiệp chúc mừng năm mới"><span class="ny-front"><i></i><b lang="zh-CN"><em>贺</em><em>新</em><em>年</em></b><strong>' + year + '</strong><u lang="zh-CN">开</u><small>Chạm để mở</small></span></button>' +
      "</div>";
    var card = o.firstChild, stopSky = null, timer = 0, opened = false;

    function open() {
      if (opened) return;
      opened = true; clearTimeout(timer);
      card.classList.add("open");
      card.querySelector(".ny-cover").tabIndex = -1;
      card.focus({ preventScroll: true });
      if (!still) stopSky = fireworks(card.querySelector(".ny-sky"));
      remember();
    }
    function close() {
      clearTimeout(timer); if (stopSky) stopSky();
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      document.removeEventListener("keydown", key);
      remember(); o.remove();
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }
    function key(e) {
      if (e.key === "Escape") { close(); return; }
      if (!opened && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); return; }
      if (e.key !== "Tab" || !opened) return;
      var b = card.querySelectorAll(".ny-in button"), first = b[0], last = b[b.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    o.addEventListener("click", function (e) {
      if (e.target.closest(".ny-cover")) open();
      else if (e.target.closest(".ny-say")) speak("新年快乐！" + WISH);
      else if (e.target === o || e.target.closest(".ny-x, .ny-go")) close();
    });
    document.addEventListener("keydown", key);
    document.body.appendChild(o);
    if (still) { card.classList.add("still"); open(); return; }
    card.focus({ preventScroll: true });
    timer = setTimeout(open, 2600);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^(zh|cmn)/i.test(x.lang); })[0];
    u.lang = "zh-CN"; u.rate = 0.85; if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  /* Pháo hoa: quả bay lên, nổ thành chùm tia có đuôi, rơi dần và nhấp nháy. */
  function fireworks(cv) {
    var g = cv.getContext("2d"), r = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, raf = 0, last = 0, next = 0.35, count = 0, rockets = [], sparks = [];
    if (!g || !W) return null;
    cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); g.lineCap = "round";
    var HUES = [[46, 95], [8, 90], [340, 85], [36, 100], [190, 70]];
    function rand(a, b) { return a + Math.random() * (b - a); }
    function burst(x, y) {
      var c = HUES[count++ % HUES.length], n = Math.random() < 0.35 ? 34 : 52, big = rand(W * 0.24, W * 0.4), ring = n === 34;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * 6.283 + rand(-0.05, 0.05), v = big * (ring ? 1 : Math.sqrt(rand(0.12, 1))) * 2.1;
        sparks.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(1.1, 1.9), h: c[0] + rand(-8, 8), s: c[1], w: rand(1, 2.1) });
      }
    }
    function step(ts) {
      raf = requestAnimationFrame(step);
      if (!cv.isConnected) { cancelAnimationFrame(raf); return; }
      var dt = Math.min(0.04, (ts - last) / 1000 || 0); last = ts;
      next -= dt;
      if (next < 0) { next = rand(0.55, 1.25); var tx = rand(0.12, 0.88) * W; rockets.push({ x: W / 2 + (tx - W / 2) * 0.6, y: H * 0.8, tx: tx, ty: rand(0.07, 0.46) * H, t: 0 }); }
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0," + (1 - Math.pow(0.02, dt * 1.6)).toFixed(3) + ")"; g.fillRect(0, 0, W, H); // mờ dần để có đuôi
      g.globalCompositeOperation = "lighter";
      rockets = rockets.filter(function (o) {
        var sx = o.x + (o.tx - o.x) * o.t, k = 1 - (1 - o.t) * (1 - o.t), sy = o.y + (o.ty - o.y) * k;
        o.t += dt / 0.75;
        g.fillStyle = "rgba(255,226,160,.9)"; g.beginPath(); g.arc(sx, sy, 1.6, 0, 6.3); g.fill();
        if (o.t < 1) return true;
        burst(o.tx, o.ty); return false;
      });
      sparks = sparks.filter(function (o) {
        o.t += dt; if (o.t > o.life) return false;
        var drag = Math.pow(0.075, dt); o.vx *= drag; o.vy = o.vy * drag + 62 * dt; o.px = o.x; o.py = o.y; o.x += o.vx * dt; o.y += o.vy * dt;
        var left = 1 - o.t / o.life, a = left * (left < 0.45 ? 0.45 + 0.55 * Math.random() : 1);
        g.strokeStyle = "hsla(" + o.h + "," + o.s + "%," + (58 + 30 * left) + "%," + a.toFixed(2) + ")"; g.lineWidth = o.w;
        g.beginPath(); g.moveTo(o.px, o.py); g.lineTo(o.x + 0.1, o.y); g.stroke();
        return true;
      });
    }
    raf = requestAnimationFrame(step);
    return function () { cancelAnimationFrame(raf); };
  }

  if (preview) { window.addEventListener("load", maybe); return; }
  // Khách: biết chắc chưa đăng nhập là hiện. Có tài khoản: đợi đọc xong database mới biết đã xem ở máy khác chưa.
  window.addEventListener("hsk:auth-changed", function (e) { if (!e.detail.user) maybe(); });
  window.addEventListener("hsk:cloud-synced", function () { if (window.__hskAuthUser) maybe(); });
})();
