/* Bảng xếp hạng giờ học: khung nhỏ trên trang chủ từng cấp (#rankHome) và trang đầy đủ xep-hang.html (#rank).
   Dữ liệu và quyền: xem phần "Bảng xếp hạng giờ học" trong firebase-sync.js và boards/study trong firestore.rules. */
(function () {
  var PERIODS = [["w", "Tuần này"], ["m", "Tháng này"]], MAX_ROWS = 100, HOME_MIN = 3, HOME_TTL = 60000;
  var CROWN = '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 20 1 6l8 5 7-10 7 10 8-5-2 14Z" fill="#ffc53d" stroke="#b87a00" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var host = document.getElementById("rank"), all = null, readAt = 0, period = "w", filled = false, busy = false, failed = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function api() { return window.__hskRank; }
  function duration(s) {
    var m = Math.round(s / 60), h = Math.floor(m / 60);
    return m < 1 ? "<1 phút" : h ? h + " giờ" + (m % 60 ? " " + m % 60 + " phút" : "") : m + " phút";
  }
  function ranked(p) {
    var now = api().period()[p];
    return Object.keys(all || {}).map(function (id) { var v = all[id]; return { id: id, name: v.n || "Người học " + id.slice(0, 4), photo: v.p || "", secs: v[p] === now ? v[p + "s"] || 0 : 0, days: v[p + "d"] || 0, x: v.x }; })
      .filter(function (r) { return r.secs > 0 && !r.x; }).sort(function (a, b) { return b.secs - a.secs || b.days - a.days || (a.id < b.id ? -1 : 1); });
  }
  function isMe(r) { return (window.__hskAuthUser || {}).uid === r.id; }
  function label(r) { return r.name + (isMe(r) ? " (bạn)" : ""); }
  // Ảnh do từng tài khoản tự ghi nên chỉ nhận ảnh từ máy chủ của Google.
  function avatar(r) {
    var box = el("span", "rank-ava", Array.from(r.name)[0].toUpperCase());
    if (/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(r.photo)) {
      var img = el("img"); img.alt = ""; img.referrerPolicy = "no-referrer"; img.src = r.photo;
      img.onerror = function () { img.remove(); };
      box.appendChild(img);
    }
    return box;
  }
  function link(text, run) {
    var b = el("button", "rank-link", text); b.type = "button";
    b.onclick = function () { b.disabled = true; run().then(function () { return load(); }).catch(function (e) { console.warn(e); b.disabled = false; b.textContent = "Chưa lưu được, thử lại"; }); };
    return b;
  }

  // ---------- Khung trên trang chủ ----------
  function drawHome() {
    var box = document.getElementById("rankHome");
    if (!box) return;
    var list = all && api() ? ranked("w") : [], at = list.findIndex(isMe);
    box.textContent = "";
    if (list.length < HOME_MIN) return; // mới vài người thì chưa thành bảng
    var card = el("section", "rank-home"), left = el("div"), h = el("h2"), me = list[at], above = list[at - 1], text;
    card.setAttribute("aria-label", "Xếp hạng giờ học");
    if (me) {
      h.append("Tuần này bạn đứng ", el("b", "", "thứ " + (at + 1)));
      text = "Bạn đã học " + duration(me.secs) + ". " + (above ? "Thêm " + duration(Math.max(60, Math.ceil((above.secs - me.secs + 1) / 60) * 60)) + " nữa là vượt " + above.name + "." : "Bạn đang dẫn đầu.");
    } else {
      h.append("Tuần này có " + list.length + " người đang đua giờ học");
      text = api().isOff() ? "Bạn đang ẩn tên khỏi bảng." : "Học hôm nay là bạn có tên trong bảng.";
    }
    var a = el("a", "td-link", "Xem bảng xếp hạng"), m = location.pathname.match(/\/(hsk[^/]+)\//);
    a.href = "../xep-hang.html" + (m ? "?from=" + m[1] : "");
    left.append(h, el("p", "", text), a);
    var ol = el("ol", "rank-near"), first = Math.max(0, Math.min(at - 1, list.length - 3));
    list.slice(first, first + 3).forEach(function (r, i) {
      var li = el("li", isMe(r) ? "me" : "");
      li.append(el("span", "rank-no", first + i + 1), avatar(r), el("span", "rank-name", label(r)), el("span", "rank-time", duration(r.secs)));
      ol.appendChild(li);
    });
    card.append(left, ol);
    box.appendChild(card);
  }

  // ---------- Trang đầy đủ ----------
  function hideLink(r) { return link("Ẩn", function () { return api().admin.hide(r.id, true); }); }
  function podium(top) {
    var box = el("ol", "rank-podium");
    top.forEach(function (r, i) {
      var li = el("li", "p" + (i + 1)), ava = avatar(r);
      if (!i) ava.insertAdjacentHTML("beforeend", CROWN);
      li.append(ava, el("strong", "", label(r)), el("span", "rank-time", duration(r.secs)));
      if (api().admin && !isMe(r)) li.append(hideLink(r));
      li.append(el("b", "rank-step", i + 1));
      box.appendChild(li);
    });
    return box;
  }
  function row(r, i, best) {
    var li = el("li", isMe(r) ? "me" : ""), who = el("div", "rank-who"), bar = el("i", "rank-bar"), num = el("div", "rank-num"), small = el("small", "", r.days + " ngày học");
    bar.style.setProperty("--w", Math.max(2, r.secs / best * 100) + "%");
    who.append(el("strong", "", label(r)), bar);
    if (api().admin && !isMe(r)) small.append(" · ", hideLink(r));
    num.append(el("span", "rank-time", duration(r.secs)), small);
    li.append(el("span", "rank-no", i + 1), avatar(r), who, num);
    return li;
  }
  function draw(focus) {
    var list = ranked(period), left = 6 - (new Date().getDay() + 6) % 7, at = list.findIndex(isMe);
    host.textContent = "";
    host.append(el("h1", "rank-title", "Xếp hạng giờ học"), el("p", "rank-sub", period === "m" ? "Đầu tháng sau tính lại từ đầu." : left ? "Tuần này còn " + left + " ngày. Thứ Hai tính lại từ đầu." : "Hôm nay là ngày cuối của tuần. Ngày mai tính lại từ đầu."));
    var tabs = el("div", "rank-tabs");
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Khoảng thời gian");
    PERIODS.forEach(function (p) {
      var b = el("button", "", p[1]); b.type = "button"; b.setAttribute("aria-pressed", p[0] === period);
      b.onclick = function () { period = p[0]; draw(true); };
      tabs.appendChild(b);
      if (focus && p[0] === period) setTimeout(function () { b.focus({ preventScroll: true }); });
    });
    var card = el("section", "profile-card rank-card");
    host.append(tabs, card);
    if (!list.length) card.appendChild(el("p", "rank-msg", "Chưa ai học trong khoảng thời gian này. Học vài phút là bạn đứng đầu."));
    else {
      card.appendChild(podium(list.slice(0, 3)));
      var ol = el("ol", "rank-list"); // người thứ 4 trở đi
      list.slice(3, MAX_ROWS).forEach(function (r, i) { ol.appendChild(row(r, i + 3, list[0].secs)); });
      if (at >= MAX_ROWS) ol.appendChild(row(list[at], at, list[0].secs));
      if (ol.children.length) card.appendChild(ol);
    }
    var note = el("p", "rank-note", list.length + " người có học. Người đã đăng nhập nhìn thấy nickname (hoặc tên thật), ảnh Google và giờ học của nhau. Đổi nickname ở Trang cá nhân. "), off = api().isOff();
    note.append(link(off ? "Hiện lại tên tôi" : "Ẩn tôi khỏi bảng", function () { return api().setOff(!off); }));
    host.appendChild(note);
    if (api().admin) Object.keys(all).filter(function (id) { return all[id].x; }).forEach(function (id) {
      var p = el("p", "rank-note", "Admin đã ẩn: " + (all[id].n || id.slice(0, 4)) + ". ");
      p.append(link("Hiện lại", function () { return api().admin.hide(id, false); }));
      host.appendChild(p);
    });
  }
  function message(text) { host.textContent = ""; host.appendChild(el("p", "rank-msg", text)); }

  function load() {
    var a = api();
    if (!a) return Promise.resolve();
    busy = true;
    return a.load().then(function (data) {
      if (!host || !a.admin || filled) return data;
      filled = true;
      return a.admin.fill(data).catch(function (e) { console.warn("Không bổ sung được bảng xếp hạng:", e); return data; });
    }).then(function (data) {
      all = data; readAt = Date.now(); failed = false;
      if (host) draw(); else drawHome();
    }).catch(function (e) {
      failed = true;
      console.warn("Không đọc được bảng xếp hạng:", e);
      if (host && !all) message(e && e.code === "permission-denied" ? "Bảng xếp hạng chưa mở." + (a.admin ? " Hãy publish firestore.rules mới rồi tải lại trang." : "") : "Chưa tải được bảng xếp hạng. Kiểm tra mạng rồi tải lại trang.");
    }).then(function () { busy = false; });
  }

  // Trang chủ vẽ lại nhiều lần: dùng lại bảng vừa đọc, quá một phút mới đọc lại.
  function home() {
    drawHome();
    if (window.__hskAuthUser && !busy && (!all || Date.now() - readAt > HOME_TTL) && !failed) load();
  }
  window.HSKRank = { home: home };
  window.addEventListener("hsk:cloud-synced", function () { if (host || document.getElementById("rankHome")) load(); });
  window.addEventListener("hsk:nick", function () { if (host || document.getElementById("rankHome")) load(); });
  window.addEventListener("hsk:auth-changed", function () { if (!api()) { all = null; drawHome(); } });
  if (host) {
    var from = (location.search.match(/[?&]from=(hsk[1-4](?:-2)?)(?:&|$)/) || [])[1], back = document.getElementById("profileBackLink");
    if (from && back) back.href = from + "/index.html";
  }
})();
