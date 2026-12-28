/* Trang chọn cấp độ: hiện số từ đã thuộc ở từng cấp và trỏ các lối tắt (học
   tiếp, trò chơi, thi thử…) vào cấp độ người dùng đang học. "Đang học" suy ra
   từ dữ liệu từ đã thuộc (đã đồng bộ Firestore), không lưu thêm gì trên máy. */
(function () {
  var totals = {}, lessons = {}; // dir -> số từ và danh sách bài của cấp độ, đọc từ manifest

  function readKnown(key) {
    try { return Object.keys(JSON.parse(localStorage.getItem(key)) || {}).length; } catch (e) { return 0; }
  }

  // Số từ đến hạn ôn hôm nay (xem srs.js: "bậc,ngày,lúc,sai").
  function readDue(key) {
    var now = new Date(), today = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 864e5);
    try {
      var map = JSON.parse(localStorage.getItem(key.replace("known", "srs"))) || {};
      return Object.keys(map).filter(function (k) { var d = Number(map[k].split(",")[1]); return d > 0 && d <= today; }).length;
    } catch (e) { return 0; }
  }

  function render() {
    var dir = window.HSKLevel.current(), current = dir && document.querySelector('.level-card[data-dir="' + dir + '"]');
    document.querySelectorAll(".level-card").forEach(function (card) {
      var known = readKnown(card.dataset.key), due = readDue(card.dataset.key), total = totals[card.dataset.dir];
      card.classList.remove("current");
      if (!total) return;
      var box = card.querySelector(".level-progress");
      if (!box) {
        box = document.createElement("div");
        box.className = "level-progress";
        box.innerHTML = "<i><b></b></i><span></span>";
        card.querySelector(".level-info").appendChild(box);
      }
      known = Math.min(known, total);
      box.querySelector("b").style.width = (known / total) * 100 + "%";
      box.querySelector("span").textContent = known ? "Thuộc " + known + "/" + total + " từ" + (due ? ", " + due + " từ cần ôn" : "") : total + " từ vựng";
    });

    var target = current || document.querySelector(".level-card");
    if (current) current.classList.add("current");
    var start = document.getElementById("homeStart");
    var next = current && nextLesson(target);
    start.href = target.getAttribute("href") + (next ? "#/lesson/" + next.id + "/vocab" : "");
    start.textContent = (current ? "Học tiếp " : "Bắt đầu từ ") + target.dataset.name + (next ? ", bài " + next.id : "");
    document.querySelectorAll(".home-level-name").forEach(function (el) { el.textContent = target.dataset.name; });
    document.querySelectorAll("[data-route]").forEach(function (a) { a.href = target.getAttribute("href") + a.dataset.route; });
  }

  // Bài nên học tiếp, tính như nextLesson() trong app.js.
  function nextLesson(card) {
    var list = lessons[card.dataset.dir], n = {}, at = 0, picked = 0;
    if (!list) return null;
    try { Object.keys(JSON.parse(localStorage.getItem(card.dataset.key)) || {}).forEach(function (k) { var id = parseInt(k, 10); n[id] = (n[id] || 0) + 1; }); } catch (e) { /* coi như chưa thuộc từ nào */ }
    try { picked = (JSON.parse(localStorage.getItem(card.dataset.key.replace("known", "today"))) || {}).l; } catch (e) { /* chưa chọn bài */ }
    var half = function (l) { return !!l && (n[l.id] || 0) * 2 >= l.vocabCount; };
    list.forEach(function (l, i) { if (half(l)) at = i; });
    list.forEach(function (l, i) { if (l.id === picked) at = i; });
    while (half(list[at + 1])) at++;
    return n[list[at].id] >= list[at].vocabCount ? list[at + 1] || list[at] : list[at];
  }

  function init() {
    render();
    document.querySelectorAll(".level-card").forEach(function (card) {
      fetch(card.dataset.dir + "/data/manifest.json")
        .then(function (r) { return r.json(); })
        .then(function (m) {
          lessons[card.dataset.dir] = m.lessons;
          totals[card.dataset.dir] = m.lessons.reduce(function (n, l) { return n + l.vocabCount; }, 0);
          render();
        })
        .catch(function () { /* thiếu manifest thì chỉ hiện số bài */ });
    });
    window.addEventListener("hsk:cloud-synced", render);
    window.addEventListener("pageshow", render); // quay lại bằng nút Back
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* Nút "Xem các chức năng": chạy video giới thiệu. Video chỉ tải khi bấm. Danh sách bằng chữ vẫn mở được ở chân trang. */
(function () {
  function play() {
    if (document.getElementById("introModal")) return;
    var back = document.activeElement, m = document.createElement("div");
    m.className = "modal-overlay show intro-overlay"; m.id = "introModal";
    m.innerHTML = '<div class="intro-box" role="dialog" aria-modal="true" aria-label="Video giới thiệu các chức năng">' +
      '<video src="assets/video/gioi-thieu.mp4?v=6" poster="assets/video/gioi-thieu.webp?v=4" width="720" height="1280" controls autoplay playsinline></video>' +
      '<button type="button" class="intro-close" aria-label="Đóng video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>';
    var video = m.querySelector("video");
    function key(e) { if (e.key === "Escape") close(); }
    function close() {
      document.removeEventListener("keydown", key);
      video.pause(); video.removeAttribute("src"); video.load(); // ngừng tải phần còn lại
      m.remove();
      if (back && back.isConnected) back.focus({ preventScroll: true });
    }
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".intro-close")) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(m);
    m.querySelector(".intro-close").focus({ preventScroll: true });
  }
  function init() { document.getElementById("introBtn").addEventListener("click", play); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
