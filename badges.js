/* Huy hiệu ở trang cá nhân (#profileBadges). Chuỗi ngày tính lại từ lịch sử giờ học nên không cần lưu thêm.
   Hạng tuần chốt khi tuần kết thúc và nằm trong users/{uid}.tops, xem settleWeek() trong firebase-sync.js. */
(function () {
  var STREAKS = [7, 10, 30, 50, 100, 365];
  // Hình phẳng một màu: chuỗi ngày hiện con số, hạng tuần hiện cúp hoặc vương miện.
  var CUP = '<path d="M34 28h32v16a16 16 0 0 1-32 0Z"/><path d="M34 33H24c0 11 4 17 12 18M66 33h10c0 11-4 17-12 18" fill="none" stroke="currentColor" stroke-width="5"/><path d="M47 58h6v9h9v6H38v-6h9Z"/>';
  var CROWN = '<path d="M27 64 22 36l15 10 13-19 13 19 15-10-5 28Z"/><rect x="27" y="68" width="46" height="6" rx="2"/>';
  function art(mark) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="disc" cx="50" cy="50" r="48"/><g fill="currentColor">' + (typeof mark === "number" ? '<text x="50" y="' + (mark > 99 ? 62 : 64) + '" font-size="' + (mark > 99 ? 34 : 42) + '">' + mark + "</text>" : mark) + "</g></svg>"; }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function vn(day) { return day.split("-").reverse().join("/"); }

  // Chuỗi dài nhất và ngày lần đầu chạm từng mốc.
  function streaks() {
    var map = read("hsk_study_time_v1") || {}, best = 0, run = 0, before = 0, at = {};
    Object.keys(map).filter(function (d) { return map[d] > 0; }).sort().forEach(function (d) {
      var n = Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
      run = n - before === 1 ? run + 1 : 1; before = n;
      if (run > best) { best = run; at[run] = d; }
    });
    return { best: Math.max(best, Number((read("hsk_streak_v1") || {}).count) || 0), at: at };
  }

  function list() {
    var s = streaks(), tops = (window.__hskRank && window.__hskRank.tops()) || {}, weeks = Object.keys(tops).sort();
    var top3 = weeks.filter(function (w) { return tops[w] >= 1 && tops[w] <= 3; }), first = weeks.filter(function (w) { return tops[w] === 1; });
    function week(mark, name, won, todo) { return { mark: mark, gold: true, name: name, on: won.length > 0, n: won.length, note: won.length ? "Tuần " + vn(won[won.length - 1]).slice(0, 5) : todo }; }
    return STREAKS.map(function (d) {
      return { mark: d, name: d + " ngày liên tiếp", on: s.best >= d, note: s.best >= d ? (s.at[d] ? vn(s.at[d]).replace(/20(\d\d)$/, "$1") : "Đã đạt") : "Còn " + (d - s.best) + " ngày" };
    }).concat(week(CUP, "Top 3 tuần", top3, "Cuối tuần đứng thứ 1 đến 3"), week(CROWN, "Nhất tuần", first, "Cuối tuần đứng đầu"));
  }

  function draw() {
    var box = document.getElementById("profileBadges");
    if (!box) return;
    if (!window.__hskAuthUser) { box.parentNode.hidden = true; return; }
    var all = list(), grid = el("ul", "badge-grid");
    all.forEach(function (b) {
      var li = el("li", (b.on ? "on" : "off") + (b.gold ? " gold" : "")), pic = el("div", "badge-pic");
      pic.innerHTML = art(b.mark);
      if (b.n > 1) { var x = el("b", "", "×" + b.n); x.setAttribute("aria-label", b.n + " lần"); pic.appendChild(x); }
      li.append(pic, el("strong", "", b.name), el("span", "", b.note));
      grid.appendChild(li);
    });
    document.getElementById("badgeCount").textContent = "Đã có " + all.filter(function (b) { return b.on; }).length + "/" + all.length;
    box.replaceChildren(grid);
    box.parentNode.hidden = false;
  }
  window.addEventListener("hsk:cloud-synced", draw);
  window.addEventListener("hsk:tops", draw);
  window.addEventListener("hsk:auth-changed", function (e) { if (!e.detail || !e.detail.user) draw(); });
})();
