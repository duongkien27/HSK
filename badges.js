/* Huy hiệu ở trang cá nhân (#profileBadges). Chuỗi ngày tính lại từ lịch sử giờ học nên không cần lưu thêm.
   Hạng tuần chốt khi tuần kết thúc và nằm trong users/{uid}.tops, xem settleWeek() trong firebase-sync.js. */
(function () {
  var STREAKS = [7, 10, 30, 50, 100, 365];
  // Huy chương: dải ruy băng, vành kim loại (đồng, bạc, vàng) và mặt huy chương có con số, cúp hoặc vương miện.
  var CUP = '<path d="M39 60h22v11a11 11 0 0 1-22 0Z"/><path d="M39 63.5h-6.5c0 7.5 3 11 8 11.700M61 63.5h6.5c0 7.5-3 11-8 11.700" fill="none" stroke="currentColor" stroke-width="3"/><path d="M48 80h4v6h6.5v4.5h-17V86H48Z"/>';
  var CROWN = '<path d="M34.5 84.5 31 65l10 6.5L50 59l9 12.5L69 65l-3.5 19.5Z"/><rect x="34.5" y="87" width="31" height="4" rx="1.5"/>';
  // Vành răng cưa 28 cánh quanh tâm (50, 76).
  var EDGE = (function () {
    var d = "", n = 56;
    for (var i = 0; i < n; i++) { var r = i % 2 ? 36.5 : 40, t = i / n * 2 * Math.PI; d += (i ? "L" : "M") + (50 + r * Math.sin(t)).toFixed(2) + " " + (76 - r * Math.cos(t)).toFixed(2); }
    return d + "Z";
  })();
  function art(mark, id) {
    var num = typeof mark === "number", big = num && mark > 99;
    return '<svg viewBox="0 0 100 118" aria-hidden="true"><defs>' +
      '<linearGradient id="bdA' + id + '" x1="0" y1="0" x2="1" y2="1"><stop class="m1"/><stop class="m2" offset=".5"/><stop class="m3" offset="1"/></linearGradient>' +
      '<linearGradient id="bdB' + id + '" x1="1" y1="1" x2="0" y2="0"><stop class="m1"/><stop class="m2" offset=".5"/><stop class="m3" offset="1"/></linearGradient></defs>' +
      '<path class="r2" d="M80 0H58L36 46h22Z"/><path class="rs" d="M72.5 0h-7L43.5 46h7Z"/><path class="r1" d="M20 0h22l22 46H42Z"/><path class="rs" d="M27.5 0h7l22 46h-7Z"/>' +
      '<path d="' + EDGE + '" fill="url(#bdA' + id + ')" class="edge"/><circle cx="50" cy="76" r="31.5" fill="url(#bdB' + id + ')"/><circle class="face" cx="50" cy="76" r="28"/><path class="shine" d="M50 48a28 28 0 0 0-19.800 47.800L69.800 56.200A28 28 0 0 0 50 48Z"/>' +
      '<g class="mark" fill="currentColor">' + (num ? '<text x="50" y="' + (big ? 84.5 : 86.5) + '" font-size="' + (big ? 24 : 30) + '">' + mark + "</text>" : mark) + "</g></svg>";
  }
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
    function week(mark, name, won, todo) { return { mark: mark, tier: "gold top", name: name, on: won.length > 0, n: won.length, note: won.length ? "Tuần " + vn(won[won.length - 1]).slice(0, 5) : todo }; }
    return STREAKS.map(function (d) {
      return { mark: d, tier: d < 30 ? "bronze" : d < 100 ? "silver" : "gold", name: d + " ngày liên tiếp", on: s.best >= d, note: s.best >= d ? (s.at[d] ? vn(s.at[d]).replace(/20(\d\d)$/, "$1") : "Đã đạt") : "Còn " + (d - s.best) + " ngày" };
    }).concat(week(CUP, "Top 3 tuần", top3, "Cuối tuần đứng thứ 1 đến 3"), week(CROWN, "Nhất tuần", first, "Cuối tuần đứng đầu"));
  }

  function draw() {
    var box = document.getElementById("profileBadges");
    if (!box) return;
    if (!window.__hskAuthUser) { box.parentNode.hidden = true; return; }
    var all = list(), grid = el("ul", "badge-grid");
    all.forEach(function (b, i) {
      var li = el("li", b.on ? b.tier : "off"), pic = el("div", "badge-pic");
      pic.innerHTML = art(b.mark, i);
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
