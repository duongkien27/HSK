/* Bảng xếp hạng giờ học (xep-hang.html), bản thử: chỉ tài khoản admin xem được.
   Quyền do firestore.rules giữ; trang này chỉ hiện dữ liệu mà noticeAdmin.studyDays() trong firebase-sync.js đọc được. */
(function () {
  var PERIODS = [["day", "Hôm nay"], ["week", "Tuần này"], ["month", "Tháng này"], ["all", "Tất cả"]], MAX_ROWS = 100, MAX_DAY = 86400;
  var CROWN = '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 20 1 6l8 5 7-10 7 10 8-5-2 14Z" fill="#ffc53d" stroke="#b87a00" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var host = document.getElementById("rank"), users = null, period = "week", loading = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function from(p) {
    var d = new Date();
    if (p === "all") return "";
    if (p === "week") d.setDate(d.getDate() - (d.getDay() + 6) % 7); // từ thứ Hai
    if (p === "month") d.setDate(1);
    return iso(d);
  }
  function duration(s) {
    var m = Math.round(s / 60), h = Math.floor(m / 60);
    return m < 1 ? "<1 phút" : h ? h + " giờ" + (m % 60 ? " " + m % 60 + " phút" : "") : m + " phút";
  }
  function ranked() {
    var start = from(period), end = iso(new Date(Date.now() + 864e5)); // máy ở múi giờ khác có thể đã sang ngày mai
    return users.map(function (u) {
      var secs = 0, days = 0;
      Object.keys(u.days).forEach(function (d) {
        var s = Math.min(MAX_DAY, Number(u.days[d]) || 0);
        if (d < start || d > end || s <= 0) return;
        secs += s; days++;
      });
      return { u: u, secs: secs, days: days };
    }).filter(function (r) { return r.secs > 0; }).sort(function (a, b) { return b.secs - a.secs || b.days - a.days; });
  }

  function name(u) { return u.name || "Người học " + u.id.slice(0, 4); }
  // Ảnh do từng tài khoản tự ghi nên chỉ nhận ảnh từ máy chủ của Google.
  function avatar(u) {
    var box = el("span", "rank-ava", name(u).charAt(0).toUpperCase());
    if (/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(u.photo)) {
      var img = el("img"); img.alt = ""; img.referrerPolicy = "no-referrer"; img.loading = "lazy"; img.src = u.photo;
      img.onerror = function () { img.remove(); };
      box.appendChild(img);
    }
    return box;
  }
  function isMe(u) { return (window.__hskAuthUser || {}).uid === u.id; }

  function podium(top) {
    var box = el("ol", "rank-podium");
    top.forEach(function (r, i) {
      var li = el("li", "p" + (i + 1)), ava = avatar(r.u);
      if (!i) ava.insertAdjacentHTML("beforeend", CROWN);
      li.append(ava, el("strong", "", name(r.u) + (isMe(r.u) ? " (bạn)" : "")), el("span", "rank-time", duration(r.secs)), el("b", "rank-step", i + 1));
      box.appendChild(li);
    });
    return box;
  }
  function row(r, i, best) {
    var li = el("li", isMe(r.u) ? "me" : ""), who = el("div", "rank-who"), bar = el("i", "rank-bar");
    bar.style.setProperty("--w", Math.max(2, r.secs / best * 100) + "%");
    who.append(el("strong", "", name(r.u) + (isMe(r.u) ? " (bạn)" : "")), bar);
    var num = el("div", "rank-num");
    num.append(el("span", "rank-time", duration(r.secs)), el("small", "", r.days + " ngày học"));
    li.append(el("span", "rank-no", i + 1), avatar(r.u), who, num);
    return li;
  }

  function draw(focus) {
    host.textContent = "";
    var head = el("div", "rank-head"), reload = el("button", "btn btn-ghost", loading ? "Đang tải…" : "Tải lại");
    reload.type = "button"; reload.disabled = loading; reload.onclick = load;
    head.append(el("h1", "", "Xếp hạng giờ học"), reload);
    var tabs = el("div", "rank-tabs");
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Khoảng thời gian");
    PERIODS.forEach(function (p) {
      var b = el("button", "", p[1]); b.type = "button"; b.setAttribute("aria-pressed", p[0] === period);
      b.onclick = function () { period = p[0]; draw(true); };
      tabs.appendChild(b);
      if (focus && p[0] === period) setTimeout(function () { b.focus({ preventScroll: true }); });
    });
    var list = ranked(), card = el("section", "profile-card rank-card");
    host.append(head, tabs, card);
    if (!list.length) { card.appendChild(el("p", "rank-msg", "Chưa ai học trong khoảng thời gian này.")); return; }
    card.appendChild(podium(list.slice(0, 3)));
    var ol = el("ol", "rank-list"); // người thứ 4 trở đi
    list.slice(3, MAX_ROWS).forEach(function (r, i) { ol.appendChild(row(r, i + 3, list[0].secs)); });
    if (ol.children.length) card.appendChild(ol);
    var total = list.reduce(function (n, r) { return n + r.secs; }, 0);
    host.appendChild(el("p", "rank-note", list.length + " người có học, tổng " + duration(total) + ". Bản thử, chỉ tài khoản admin xem được. Ai chưa mở web từ bản này thì chưa có tên."));
  }
  function message(text) { host.textContent = ""; host.appendChild(el("p", "rank-msg", text)); }

  function load() {
    var admin = (window.__hskNotices || {}).admin;
    if (!admin || loading) return;
    loading = true;
    if (users) draw();
    admin.studyDays().then(function (list) { loading = false; users = list; draw(); }, function (e) {
      loading = false; users = null;
      console.warn("Không đọc được giờ học:", e);
      message(e && e.code === "permission-denied" ? "Firestore chưa cho admin đọc dữ liệu này. Hãy publish firestore.rules mới rồi tải lại trang." : "Chưa tải được bảng xếp hạng. Kiểm tra mạng rồi tải lại trang.");
    });
  }
  // hsk:notices đến ngay sau khi biết tài khoản, kèm quyền admin nếu có.
  window.addEventListener("hsk:notices", function () {
    if ((window.__hskNotices || {}).admin) { if (!users) load(); }
    else if (window.__hskAuthUser) message("Trang này chỉ dành cho quản trị viên.");
  });
})();
