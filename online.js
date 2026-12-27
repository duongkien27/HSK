/* Số người dùng và bảng "Đang online" ở trang cá nhân, chỉ tài khoản admin thấy. Dữ liệu: countUsers() và watchOnline() trong firebase-sync.js. */
(function () {
  var card = document.getElementById("onlineCard"), body = document.getElementById("onlineBody"), title = document.getElementById("onlineTitle");
  var RECENT = 10, people = null, limit = 180000, stop = null;
  if (!card) return;

  // Thu nhỏ còn dòng tiêu đề có số người. Nhớ theo từng máy: điện thoại thu, máy tính vẫn mở được.
  var MIN_KEY = "hsk_online_min_v1", toggle = document.getElementById("onlineToggle");
  function fold(min) {
    toggle.setAttribute("aria-expanded", String(!min));
    toggle.title = min ? "Mở bảng" : "Thu nhỏ bảng";
    body.hidden = min;
  }
  toggle.onclick = function () {
    var min = !body.hidden;
    fold(min);
    try { localStorage.setItem(MIN_KEY, min ? "1" : "0"); } catch (e) { /* trình duyệt chặn lưu */ }
  };
  try { fold(localStorage.getItem(MIN_KEY) === "1"); } catch (e) { fold(false); }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ago(at) {
    var m = Math.max(1, Math.round((Date.now() - at) / 60000));
    return m < 60 ? m + " phút trước" : Math.floor(m / 60) + " giờ trước";
  }
  function studied(s) {
    var m = Math.round(s / 60), h = Math.floor(m / 60);
    return m < 1 ? "" : h ? h + " giờ" + (m % 60 ? " " + m % 60 + " phút" : "") : m + " phút";
  }
  // Ảnh do từng tài khoản tự ghi nên chỉ nhận ảnh từ máy chủ của Google.
  function avatar(p) {
    var box = el("span", "rank-ava", Array.from(p.name)[0].toUpperCase());
    if (/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(p.photo)) {
      var img = el("img"); img.alt = ""; img.referrerPolicy = "no-referrer";
      img.onerror = function () { img.remove(); };
      img.src = p.photo; box.appendChild(img);
    }
    return box;
  }
  function table(list, on) {
    var t = el("table", "online-table" + (on ? " is-on" : "")), head = el("tr"), rows = el("tbody"), top = el("thead");
    ["Tên", on ? "Học hôm nay" : "Vào lần cuối"].forEach(function (x) { var th = el("th", "", x); th.scope = "col"; head.append(th); });
    list.forEach(function (p) {
      var tr = el("tr"), who = el("td"), wrap = el("div", "online-who"), name = el("span", "online-name", p.name);
      if (p.nick && p.nick !== p.name) name.append(el("small", "", " (" + p.nick + ")"));
      if (p.id === (window.__hskAuthUser || {}).uid) name.append(el("small", "", " · bạn"));
      wrap.append(avatar(p), name); who.append(wrap);
      tr.append(who, el("td", "", on ? studied(p.secs) || "Chưa học" : ago(p.at)));
      rows.append(tr);
    });
    top.append(head); t.append(top, rows);
    return t;
  }
  function draw() {
    if (!people) return;
    var now = Date.now(), on = people.filter(function (p) { return now - p.at < limit; }), off = people.filter(function (p) { return now - p.at >= limit; }).slice(0, RECENT);
    title.textContent = "Đang online: " + on.length + " người";
    body.replaceChildren(on.length ? table(on, true) : el("p", "rank-note", "Chưa có ai online."));
    if (off.length) body.append(el("h3", "online-sub", "Vừa ghé trong 24 giờ qua"), table(off, false));
  }
  function drawCounts(nums) {
    var host = document.getElementById("userCounts");
    host.replaceChildren.apply(host, ["Tổng số", "Vào hôm nay", "Trong 7 ngày", "Trong 30 ngày"].map(function (label, i) {
      var box = el("div");
      box.append(el("dt", "", label), el("dd", "", nums ? nums[i].toLocaleString("vi-VN") : "–"));
      return box;
    }));
  }
  function counts() {
    var api = window.__hskOnline;
    document.getElementById("usersCard").hidden = !api;
    if (!api) return;
    drawCounts(null);
    api.count().then(drawCounts, function (e) {
      console.warn("Không đếm được người dùng:", e);
      document.getElementById("userCounts").textContent = "Chưa tải được, hãy tải lại trang.";
    });
  }
  function start() {
    end();
    var watch = window.__hskOnline && window.__hskOnline.watch;
    card.hidden = !watch;
    if (!watch || document.hidden) return;
    if (!people) body.textContent = "Đang tải…";
    stop = watch(function (list, ms) { people = list; limit = ms; draw(); }, function (e) {
      console.warn("Không đọc được ai đang online:", e);
      people = null; body.textContent = "Chưa tải được, hãy tải lại trang.";
    });
  }
  function end() { if (stop) stop(); stop = null; }
  window.addEventListener("hsk:auth-changed", function () { people = null; counts(); start(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) end(); else start(); }); // không xem thì không tốn lượt đọc
  setInterval(function () { if (stop) draw(); }, 30000);
  if (window.__hskAuthUser) { counts(); start(); }
})();
