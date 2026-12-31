/* Thiệp sự kiện: mỗi lần vào web trong dịp đó là hiện (chuyển qua lại giữa các trang trong web thì không).
   Thiệp đóng bay vào, chạm hoặc đợi một chút thì mở ra: pháo hoa, tiêu đề viết từng nét, nhân vật và lời chúc.
   Thêm thiệp mới: thêm một dòng vào CARDS rồi chạy scripts/cards/build.py để tạo chữ cho assets/cards/<id>/.
   Muốn đổi màu, đổi nền thì viết CSS cho .ev-<id>. Xem thử lúc nào cũng được: index.html?thiep hoặc ?thiep=<id>. */
(function () {
  // from, to: "tháng-ngày" lặp lại hằng năm (được vắt qua năm mới), hoặc "năm-tháng-ngày" cho lễ âm lịch.
  // cover: chữ dọc ở bìa; có doors (hai câu đối) thì bìa là hai cánh cửa. wishes: nhiều lời chúc, mỗi lần vào một câu khác.
  // label: dòng trên tiêu đề, không có thì là năm. pal: bạn ngồi cạnh. leap: con vật bay ngang trời lúc vừa mở. top: cành hoa ở mép trên. fx: "petals" là hoa rơi, không có thì là pháo hoa.
  //  title: chữ viết từng nét [chữ, pinyin]. pic: nhân vật, có thêm bản "-blink" để chớp mắt.
  var CARDS = [
    { id: "nam-moi", from: "12-31", to: "01-03", name: "chúc mừng năm mới", cover: "贺新年", title: [["新", "xīn"], ["年", "nián"], ["快", "kuài"], ["乐", "lè"]],
      wish: "祝你学习进步，万事如意！", vn: "Chúc bạn học tập tiến bộ, vạn sự như ý!", pic: "assets/home/thu-sinh-tet", scene: "assets/home/scene-tet-mobile.webp" },
    // Mùng 1 là 6/2/2027. Hiện từ đêm giao thừa đến mùng 5.
    { id: "tet-dinh-mui", from: "2027-02-05", to: "2027-02-10", name: "chúc Tết Đinh Mùi", cover: "福", doors: ["恭贺新春", "羊年大吉"], label: "Tết Đinh Mùi 2027", title: [["春", "chūn"], ["节", "jié"], ["快", "kuài"], ["乐", "lè"]],
      wishes: [["祝你新春快乐，学业有成！", "Chúc bạn năm mới vui vẻ, học hành thành đạt!"], ["祝你考试顺利，金榜题名！", "Chúc bạn thi cử thuận lợi, bảng vàng đề tên!"], ["祝你身体健康，年年有余！", "Chúc bạn dồi dào sức khỏe, năm nào cũng dư dả!"], ["祝你心想事成，大吉大利！", "Chúc bạn muốn gì được nấy, may mắn cả năm!"]],
      pic: "assets/cards/tet-dinh-mui/si-tu", pal: "assets/cards/tet-dinh-mui/de.webp", leap: "assets/cards/tet-dinh-mui/de-bay.webp", top: "assets/home/bough-tet.webp", scene: "assets/home/scene-tet-mobile.webp", fx: "petals" },
  ];
  var TURN = "hsk_card_turn", LAST = "hsk_card_at", AWAY_MS = 30 * 60000; // phiên này đã hiện lúc nào; bỏ đi quá 30 phút rồi mở lại cũng tính là vào mới
  var now = new Date(), ask = location.search.match(/[?&]thiep(?:=([\w-]+))?/);
  function pad(n) { return String(n).padStart(2, "0"); }
  function on(c) {
    var day = pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    if (c.from.length > 5) day = now.getFullYear() + "-" + day;
    return c.from <= c.to ? day >= c.from && day <= c.to : day >= c.from || day <= c.to;
  }
  var card = CARDS.filter(function (c) { return ask ? !ask[1] || c.id === ask[1] : on(c); })[0];
  if (!card) return;
  if (card.wishes) {
    var turn = Math.floor(Math.random() * card.wishes.length);
    try { turn = (Number(localStorage.getItem(TURN)) || 0) % card.wishes.length; } catch (e) { /* máy chặn lưu thì lấy ngẫu nhiên */ }
    card.wish = card.wishes[turn][0]; card.vn = card.wishes[turn][1];
  }
  // Thiệp vắt qua năm mới thì những ngày cuối tháng 12 đã ghi năm sau.
  var year = now.getFullYear() + (card.from > card.to && now.getMonth() > 5 ? 1 : 0);

  var base = document.currentScript.src.replace(/event-card\.js.*$/, ""), startedAt = Date.now(), done = false;
  // Vào mới: chưa hiện trong phiên này, đã bỏ đi lâu, hoặc tự tải lại trang.
  function entering() {
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], at = 0;
    if (nav && nav.type === "reload") return true;
    try { at = Number(sessionStorage.getItem(LAST)) || 0; } catch (e) { /* máy chặn lưu thì coi như mới */ }
    return Date.now() - at > AWAY_MS;
  }
  function touch() { try { if (sessionStorage.getItem(LAST)) sessionStorage.setItem(LAST, Date.now()); } catch (e) { /* bỏ qua */ } }
  function busy() { return document.querySelector(".modal-overlay.show, .notice-panel, .g3") || /^#\/mock-exam\/live/.test(location.hash); }

  // Chỉ hiện lúc vừa mở web, không chen ngang khi đang học.
  function maybe() {
    if (done || (!ask && !fresh)) return;
    if (Date.now() - startedAt > 20000) return;
    if (busy()) { setTimeout(maybe, 600); return; }
    done = true;
    try { sessionStorage.setItem(LAST, Date.now()); if (card.wishes) localStorage.setItem(TURN, turn + 1); } catch (e) { /* bỏ qua */ }
    var pics = [card.pic + ".webp", card.scene, card.pal, card.leap, card.top].filter(Boolean).map(function (p) {
      return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = base + p; });
    });
    var font = window.FontFace ? new FontFace("Thiep", "url(" + base + "assets/cards/" + card.id + "/chu.woff2)").load().then(function (f) { document.fonts.add(f); }) : Promise.resolve();
    Promise.all(pics.concat([fetch(base + "assets/cards/" + card.id + "/net-chu.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }), font.catch(function () { /* dùng phông của máy */ })]))
      .then(function (r) { if (busy()) { done = false; setTimeout(maybe, 600); } else show(r[pics.length]); }, function (e) { console.warn("Không tải được thiệp:", e); });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Mỗi nét là một đường giữa to bản chạy dần, cắt theo viền của nét đó nên trông như bút viết.
  function glyphs(strokes) {
    var at = 1.1, k = 0;
    return card.title.map(function (c) {
      var clips = "", ink = "";
      strokes[c[0]].forEach(function (s) {
        var t = 0.13 + Math.min(0.14, s[1].length / 900); k++;
        clips += '<clipPath id="evc' + k + '"><path d="' + s[0] + '"/></clipPath>';
        ink += '<path clip-path="url(#evc' + k + ')" d="' + s[1] + '" pathLength="100" style="animation-delay:' + at.toFixed(2) + "s;animation-duration:" + t.toFixed(2) + 's"/>';
        at += t * 0.82;
      });
      at += 0.08;
      return '<span><svg viewBox="0 0 1024 1024" aria-hidden="true"><defs>' + clips + '</defs><g transform="matrix(1 0 0 -1 0 900)">' + ink + "</g></svg><small>" + c[1] + "</small></span>";
    }).join("");
  }

  function show(strokes) {
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, back = document.activeElement, o = document.createElement("div"), nick = window.__hskNick;
    var name = window.__hskAuthUser && nick ? nick.value() || nick.real() : "";
    o.className = "modal-overlay show ev ev-" + card.id; o.id = "eventCard";
    o.innerHTML =
      '<div class="ev-card" tabindex="-1" role="dialog" aria-modal="true" aria-label="Thiệp ' + card.name + '">' +
        '<div class="ev-in">' + (card.leap ? '<i class="ev-sun"></i>' : "") + '<i class="ev-ground" style="background-image:url(' + base + card.scene + ')"></i>' + (card.leap ? '<img class="ev-leap" src="' + base + card.leap + '" alt="">' : "") + '<canvas class="ev-sky" aria-hidden="true"></canvas>' + (card.top ? '<img class="ev-top" src="' + base + card.top + '" alt="">' : "") +
          '<button type="button" class="ev-x" aria-label="Đóng thiệp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<p class="ev-year">' + (card.label || year) + '</p><h2 class="ev-title" lang="zh-CN" aria-label="' + card.title.map(function (c) { return c[0]; }).join("") + '">' + glyphs(strokes) + "</h2>" +
          '<div class="ev-wish"><p class="ev-to" lang="zh-CN">' + (name ? "<b>" + esc(name) + "</b> 同学：" : "亲爱的同学：") + '</p><p class="ev-cn" lang="zh-CN">' + card.wish + "</p><p>" + card.vn + "</p></div>" +
          '<div class="ev-char" aria-hidden="true"><img src="' + base + card.pic + '.webp" alt=""><img class="home-blink" src="' + base + card.pic + '-blink.webp" alt="">' + (card.pal ? '<img class="ev-pal" src="' + base + card.pal + '" alt="">' : "") + "</div>" +
          '<div class="ev-btns"><button type="button" class="ev-say"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Nghe đọc</button><button type="button" class="ev-go">Vào học</button></div></div>' +
        '<button type="button" class="ev-cover" aria-label="Mở thiệp ' + card.name + '">' + (card.doors ? card.doors.map(function (d) {
          return '<span class="ev-door"><i></i><b lang="zh-CN">' + d.replace(/./g, "<em>$&</em>") + '</b><u><q lang="zh-CN">' + card.cover + "</q></u></span>";
        }).join("") + '<small class="ev-tap">Chạm để mở</small>' : '<span class="ev-front"><i></i><b lang="zh-CN">' + card.cover.replace(/./g, "<em>$&</em>") + '</b><strong>' + year + '</strong><u lang="zh-CN">开</u><small>Chạm để mở</small></span>') + "</button>" +
      "</div>";
    var box = o.firstChild, stopSky = null, timer = 0, opened = false;

    function open() {
      if (opened) return;
      opened = true; clearTimeout(timer);
      box.classList.add("open");
      box.querySelector(".ev-cover").tabIndex = -1;
      box.focus({ preventScroll: true });
      if (!still) stopSky = (card.fx === "petals" ? petals : fireworks)(box.querySelector(".ev-sky"));
    }
    function close() {
      clearTimeout(timer); if (stopSky) stopSky();
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      document.removeEventListener("keydown", key);
      o.remove();
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }
    function key(e) {
      if (e.key === "Escape") { close(); return; }
      if (!opened && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); return; }
      if (e.key !== "Tab" || !opened) return;
      var b = box.querySelectorAll(".ev-in button"), first = b[0], last = b[b.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    o.addEventListener("click", function (e) {
      if (e.target.closest(".ev-cover")) open();
      else if (e.target.closest(".ev-say")) speak(card.title.map(function (c) { return c[0]; }).join("") + "！" + card.wish);
      else if (e.target === o || e.target.closest(".ev-x, .ev-go")) close();
    });
    document.addEventListener("keydown", key);
    document.body.appendChild(o);
    if (still) { box.classList.add("still"); open(); return; }
    box.focus({ preventScroll: true });
    timer = setTimeout(open, 2600);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^(zh|cmn)/i.test(x.lang); })[0];
    u.lang = "zh-CN"; u.rate = 0.85; if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  /* Hoa rơi: cánh đào chao nghiêng theo gió, xen vụn giấy vàng lấp lánh. */
  function petals(cv) {
    var g = cv.getContext("2d"), r = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, raf = 0, last = 0, list = [], PINK = ["#f7a8b4", "#ee8296", "#fbc6cd"];
    if (!g || !W) return null;
    cv.width = W * r; cv.height = H * r;
    function rand(a, b) { return a + Math.random() * (b - a); }
    function put(o, y) { o.x = rand(-20, W); o.y = y; o.v = rand(26, 54); o.a = rand(0, 6.3); o.w = rand(0.8, 2); o.s = rand(4.5, 8.5); o.gold = Math.random() < 0.3; o.c = o.gold ? "#e2a93c" : PINK[Math.floor(Math.random() * 3)]; return o; }
    for (var i = 0; i < 34; i++) list.push(put({}, rand(-H * 0.9, H * 0.35)));
    function step(ts) {
      raf = requestAnimationFrame(step);
      if (!cv.isConnected) { cancelAnimationFrame(raf); return; }
      var dt = Math.min(0.04, (ts - last) / 1000 || 0); last = ts;
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
      list.forEach(function (o) {
        o.a += o.w * dt; o.y += o.v * dt; o.x += (Math.sin(o.a) * 22 + 8) * dt;
        if (o.y > H + 12) put(o, -12);
        g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(o.a * 1.7))); g.fillStyle = o.c;
        if (o.gold) g.fillRect(-o.s / 3, -o.s / 2, o.s / 1.5, o.s);
        else { g.beginPath(); g.moveTo(0, o.s); g.bezierCurveTo(-o.s * 1.2, o.s * 0.2, -o.s * 0.7, -o.s, 0, -o.s * 0.6); g.bezierCurveTo(o.s * 0.7, -o.s, o.s * 1.2, o.s * 0.2, 0, o.s); g.fill(); }
        g.restore();
      });
    }
    raf = requestAnimationFrame(step);
    return function () { cancelAnimationFrame(raf); };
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

  var fresh = entering();
  window.addEventListener("pagehide", touch); // còn đang dùng web thì chưa tính là bỏ đi
  if (ask) { window.addEventListener("load", maybe); return; }
  // Đợi biết ai đang dùng để lời chúc gọi đúng tên.
  window.addEventListener("hsk:auth-changed", function (e) { if (!e.detail.user) maybe(); });
  window.addEventListener("hsk:cloud-synced", function () { if (window.__hskAuthUser) maybe(); });
})();
