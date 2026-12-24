/* Trang chọn cấp độ: hiện số từ đã thuộc ở từng cấp và trỏ các lối tắt (học
   tiếp, trò chơi, thi thử…) vào cấp độ người dùng đang học. "Đang học" suy ra
   từ dữ liệu từ đã thuộc (đã đồng bộ Firestore), không lưu thêm gì trên máy. */
(function () {
  var totals = {}; // dir -> số từ của cấp độ, đọc từ manifest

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
    var current = null;
    document.querySelectorAll(".level-card").forEach(function (card) {
      var known = readKnown(card.dataset.key), due = readDue(card.dataset.key), total = totals[card.dataset.dir];
      card.classList.remove("current");
      if (known) current = card; // cấp cao nhất đã có từ thuộc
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
    start.href = target.getAttribute("href");
    start.textContent = (current ? "Học tiếp " : "Bắt đầu từ ") + target.dataset.name;
    document.querySelectorAll(".home-level-name").forEach(function (el) { el.textContent = target.dataset.name; });
    document.querySelectorAll("[data-route]").forEach(function (a) { a.href = target.getAttribute("href") + a.dataset.route; });
  }

  function init() {
    render();
    document.querySelectorAll(".level-card").forEach(function (card) {
      fetch(card.dataset.dir + "/data/manifest.json")
        .then(function (r) { return r.json(); })
        .then(function (m) {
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
