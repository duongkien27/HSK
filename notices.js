/* Chuông thông báo cạnh streak và avatar, dùng chung cho mọi trang.
   - Nhắc việc hôm nay (từ cần ôn, bài hôm nay, từ hay sai, ngày thi): tính tại chỗ từ dữ liệu học.
   - Thông báo của admin: firebase-sync.js đọc từ Firestore rồi đưa qua window.__hskNotices.
   - Bình luận ở Góc giao lưu: chỉ tài khoản admin nhận, đi cùng đường với thông báo của admin (n.feedback).
   Người dùng xoá thông báo nào thì chỉ ẩn ở tài khoản của họ (h trong hsk_notice_seen_v1: { mã: ngày });
   nhắc việc bị xoá chỉ ẩn hết hôm đó. "Đã xem tới đâu" lưu ở hsk_notice_seen_v1 và được đồng bộ theo tài khoản. */
(function () {
  var SEEN_KEY = "hsk_notice_seen_v1", OLD_DAYS = 7, MAX_TITLE = 80, MAX_TEXT = 500;
  var LEVELS = [["hsk1", "hsk1", "HSK 1"], ["hsk2", "hsk2", "HSK 2"], ["hsk3", "hsk3", "HSK 3"], ["hsk4", "hsk4", "HSK 4 上"], ["hsk4-2", "hsk4b", "HSK 4 下"]];
  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>';
  var here = (location.pathname.match(/\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//) || [])[1];
  var bell, count, panel = null, mode = "list", since = null;

  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function dayOf(ms) { var d = new Date(ms); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
  function today() { return dayOf(Date.now()); }
  function seen() { return Object.assign({ t: 0, d: 0, p: 0, q: 0, h: {} }, read(SEEN_KEY)); }
  function href(dir, route) { return dir === here ? route : (here ? "../" : "") + dir + "/index.html" + route; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(cls, text, onClick) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", onClick); return b; }

  /* ----- Nhắc việc hôm nay ----- */
  function reminders() {
    var out = [], day = today(), current = LEVELS[0], active = false;
    LEVELS.forEach(function (l) {
      var srs = read(l[1] + "_srs_v1") || {}, due = 0, wrong = 0;
      Object.keys(srs).forEach(function (k) {
        var r = String(srs[k]).split(",").map(Number); // "bậc,ngày,lúc,sai", xem srs.js
        if (r[1] < 0) return;
        if (r[1] > 0 && r[1] <= day) due++;
        if (r[3] > 0) wrong++;
      });
      if (Object.keys(read(l[1] + "_known_v1") || {}).length) { current = l; active = true; }
      if (due) out.push({ key: "due-" + l[0], title: l[2] + " có " + due + " từ cần ôn", text: "Ôn đúng ngày thì nhớ lâu hơn.", href: href(l[0], "#/review") });
      if (wrong >= 3) out.push({ key: "wrong-" + l[0], title: wrong + " từ hay sai ở " + l[2], text: "Ôn bằng thẻ hoặc chơi một ván với đúng những từ này.", href: href(l[0], "#/mistakes") });
    });
    var begun = LEVELS.map(function (l) { return [l, read(l[1] + "_today_v1")]; }).filter(function (x) { return x[1] && x[1].d === day && Object.keys(x[1].done || {}).length; });
    var open = begun.filter(function (x) { return !x[1].done.g; })[0]; // chơi một ván là phần cuối
    if (open) out.unshift({ key: "today", title: "Bài hôm nay " + open[0][2] + " còn dở", text: "Làm nốt các phần còn lại.", href: href(open[0][0], "#/today") });
    else if (!begun.length) out.unshift({ key: "today", title: active ? "Bài hôm nay " + current[2] + " đang chờ bạn" : "Bắt đầu bài học đầu tiên", text: "Khoảng 10 phút: từ vựng, ngữ pháp, nghe chép và một ván game.", href: href(current[0], "#/today") });
    var week = window.HSKWeek && window.HSKWeek.notice();
    if (week) out.push({ key: "week", title: week.title, text: week.text, href: (here ? "../" : "") + "profile.html#week" });
    var goal = read("hsk_exam_goal_v1");
    if (goal && goal.examDate) {
      var p = goal.examDate.split("-").map(Number), left = Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5) - day;
      if (left >= 0 && left <= 30) out.push({ key: "exam", title: left ? "Còn " + left + " ngày nữa là thi" : "Hôm nay là ngày thi", text: left ? "Làm một đề thi thử để kiểm tra lại." : "Chúc bạn thi tốt!", href: left ? href(current[0], "#/mock-exam") : null });
    }
    var h = seen().h;
    return out.filter(function (x) { return !(h[x.key] >= day); });
  }
  function fromAdmin() {
    var oldest = today() - OLD_DAYS, h = seen().h;
    return ((window.__hskNotices || {}).items || []).filter(function (n) { return dayOf(n.at) > oldest && !h[n.id]; }).sort(function (a, b) { return b.at - a.at; });
  }

  function countNew() { var s = seen(); return fromAdmin().filter(function (x) { return x.at > s.t; }).length + (s.d < today() ? reminders().length : 0); }
  function paintCount() {
    var n = countNew();
    count.textContent = n > 9 ? "9+" : n || "";
    count.hidden = !n;
    bell.setAttribute("aria-label", n ? "Thông báo, " + n + " mục mới" : "Thông báo");
  }
  function newest(from) { return fromAdmin().reduce(function (m, x) { return Math.max(m, x.at); }, from); }
  function markSeen() { save({ t: newest(seen().t), d: today() }); }
  function save(change) {
    var s = seen(), next = Object.assign({}, s, { t: Math.max(s.t, change.t || 0), d: Math.max(s.d, change.d || 0), p: Math.max(s.p, change.p || 0), q: Math.max(s.q, change.q || 0) }), hide = Object.assign({}, s.h, change.h);
    if (Object.keys(hide).length) next.h = hide; else delete next.h;
    if (next.t !== s.t || next.d !== s.d || next.p !== s.p || next.q !== s.q || change.h) try { localStorage.setItem(SEEN_KEY, JSON.stringify(next)); } catch (e) { /* hết chỗ lưu */ }
    paintCount();
  }

  // Nhắc việc không có at: ghi ngày hôm nay, mai việc còn thì nhắc lại.
  function remove(list) {
    var h = {};
    list.forEach(function (n) { h[n.id || n.key] = n.at ? dayOf(n.at) : today(); });
    save({ h: h });
  }

  /* ----- Bảng thông báo ----- */
  // Chữ do admin gõ: chỉ chèn dạng text, link https thì cho bấm được.
  function richText(text) {
    var p = el("p");
    String(text).split(/(https:\/\/[^\s<>"]+)/).forEach(function (part, i) {
      if (i % 2) { var a = el("a", "", part); a.href = part; a.target = "_blank"; a.rel = "noopener"; p.appendChild(a); }
      else p.appendChild(document.createTextNode(part));
    });
    return p;
  }
  function when(ms) {
    var d = new Date(ms), hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"), ago = today() - dayOf(ms);
    return ago <= 0 ? hm : ago === 1 ? "Hôm qua " + hm : d.getDate() + "/" + (d.getMonth() + 1) + " " + hm;
  }
  function row(n, isNew) {
    var li = el("li", "notice" + (isNew ? " new" : "") + (n.at ? " from-admin" : "")), box = el(n.href ? "a" : "div", "notice-body");
    if (n.href) { box.href = n.href; box.addEventListener("click", close); }
    box.appendChild(el("strong", "", n.title));
    if (n.feedback) box.appendChild(el("p", "", n.text.length > 200 ? n.text.slice(0, 200) + "…" : n.text)); // chữ người dùng gõ: không biến thành link
    else if (n.text) box.appendChild(n.at ? richText(n.text) : el("p", "", n.text));
    if (n.at) box.appendChild(el("small", "", (n.mine ? "Gửi riêng cho bạn, " : "") + when(n.at) + (n.page ? ", trang " + n.page.replace(/index\.html$/, "") : "")));
    if (n.feedback) box.appendChild(button("notice-link", "Mở Góc giao lưu", function () {
      close();
      if (!document.querySelector(".feedback-panel.show")) document.getElementById("feedbackFab").click();
    }));
    li.appendChild(box);
    return li;
  }
  // Dòng trong bảng của người dùng: thêm nút xoá. Xoá xong đưa tiêu điểm sang dòng kế để bấm tiếp được.
  function ownRow(n, isNew) {
    var li = row(n, isNew), del = button("notice-del", "✕", function () {
      var i = Array.prototype.indexOf.call(panel.querySelectorAll(".notice-del"), del);
      remove([n]); draw(); place();
      var left = panel.querySelectorAll(".notice-del");
      (left[Math.min(i, left.length - 1)] || panel).focus({ preventScroll: true });
    });
    del.title = "Xoá"; del.setAttribute("aria-label", "Xoá thông báo: " + n.title);
    li.appendChild(del);
    return li;
  }
  function section(title, rows) {
    if (!rows.length) return;
    panel.body.appendChild(el("h3", "", title));
    var ul = el("ul"); rows.forEach(function (r) { ul.appendChild(r); }); panel.body.appendChild(ul);
  }
  function draw() {
    var admin = (window.__hskNotices || {}).admin, body = panel.body, head = panel.head;
    if (mode !== "list" && !admin) mode = "list";
    head.textContent = ""; body.textContent = "";
    if (mode === "list") {
      head.appendChild(el("h2", "", "Thông báo"));
      if (admin) head.appendChild(button("notice-link", "Gửi thông báo", function () { mode = "send"; draw(); }));
    } else {
      head.appendChild(el("h2", "", "Gửi thông báo"));
      head.appendChild(button("notice-link", "Quay lại", function () { mode = "list"; draw(); }));
    }
    head.appendChild(button("notice-close", "✕", close));
    head.lastChild.setAttribute("aria-label", "Đóng");
    if (mode === "send") { drawSend(admin); return; }

    if (window.HSKReminder) body.appendChild(window.HSKReminder.section());
    var all = fromAdmin(), todo = reminders(), day = today(), isToday = function (n) { return dayOf(n.at) >= day; };
    var fresh = all.filter(isToday).map(function (n) { return ownRow(n, n.at > since.t); }).concat(todo.map(function (n) { return ownRow(n, since.d < day); }));
    section("Hôm nay", fresh);
    if (!fresh.length) body.appendChild(el("p", "notice-empty", "Hôm nay không còn thông báo nào."));
    section("Những ngày trước", all.filter(function (n) { return !isToday(n); }).map(function (n) { return ownRow(n, n.at > since.t); }));
    var every = all.concat(todo);
    if (every.length > 1) {
      var clear = button("notice-link notice-clear", "Xoá tất cả", function () {
        if (clear.dataset.sure !== "1") { clear.dataset.sure = "1"; clear.textContent = "Bấm lần nữa để xoá tất cả"; return; }
        remove(every); draw(); place(); panel.focus({ preventScroll: true });
      });
      body.appendChild(clear);
    }
    markSeen();
  }

  /* ----- Admin gửi thông báo ----- */
  function drawSend(admin) {
    var form = el("form", "notice-form");
    form.innerHTML =
      '<fieldset><legend>Gửi cho</legend><label><input type="radio" name="to" value="all" checked> Mọi người</label><label><input type="radio" name="to" value="some"> Một số tài khoản</label></fieldset>' +
      '<label class="notice-emails" hidden>Email người nhận<textarea name="emails" rows="2" placeholder="an@gmail.com, binh@gmail.com" autocapitalize="off" spellcheck="false"></textarea><small>Đúng email Google người đó dùng để đăng nhập, cách nhau bằng dấu phẩy.</small></label>' +
      '<label>Tiêu đề<input name="title" maxlength="' + MAX_TITLE + '" autocomplete="off"></label>' +
      '<label>Nội dung<textarea name="text" rows="4" maxlength="' + MAX_TEXT + '"></textarea></label>' +
      '<p class="notice-msg" role="status"></p><button type="submit" class="btn btn-primary">Gửi cho mọi người</button>';
    var f = form.elements, msg = form.querySelector(".notice-msg"), send = form.querySelector("[type=submit]"), emails = form.querySelector(".notice-emails");
    function say(text, bad) { msg.textContent = text; msg.classList.toggle("bad", !!bad); }
    function label() { emails.hidden = f.to.value === "all"; send.textContent = f.to.value === "all" ? "Gửi cho mọi người" : "Gửi cho những người này"; }
    form.addEventListener("change", label);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var title = f.title.value.trim(), text = f.text.value.trim(), boxes = ["all"];
      if (f.to.value !== "all") {
        boxes = f.emails.value.toLowerCase().split(/[\s,;]+/).filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; });
        var wrong = boxes.filter(function (x) { return !/^[^@\/]+@[^@\/]+\.[^@\/.]+$/.test(x); });
        if (!boxes.length) { say("Nhập ít nhất một email.", true); f.emails.focus(); return; }
        if (wrong.length) { say("Email chưa đúng: " + wrong.join(", "), true); f.emails.focus(); return; }
      }
      if (!title) { say("Nhập tiêu đề trước khi gửi.", true); f.title.focus(); return; }
      send.disabled = true; say("Đang gửi…");
      admin.send(boxes, title, text).then(function (failed) {
        send.disabled = false;
        if (failed.length) {
          if (failed.length < boxes.length) f.emails.value = failed.join(", "); // chỉ gửi lại cho người chưa nhận
          say("Chưa gửi được" + (boxes[0] === "all" ? "" : " cho " + failed.join(", ")) + ". Kiểm tra mạng và quyền ghi trong Firestore Rules.", true);
        } else { say(boxes[0] === "all" ? "Đã gửi cho mọi người." : "Đã gửi cho " + boxes.length + " tài khoản."); f.title.value = f.text.value = ""; }
        drawSent(admin, sentBox);
      });
    });
    panel.body.appendChild(form);
    var sentBox = el("div", "notice-sent");
    panel.body.appendChild(sentBox);
    drawSent(admin, sentBox);
  }
  function drawSent(admin, box) {
    admin.sent().then(function (list) {
      box.textContent = "";
      box.appendChild(el("h3", "", "Đã gửi"));
      if (!list.length) { box.appendChild(el("p", "notice-empty", "Chưa gửi thông báo nào.")); return; }
      var ul = el("ul");
      list.forEach(function (n) {
        var li = row({ title: n.title, text: n.text }), del = button("notice-link", "Xoá", function () {
          if (del.dataset.sure !== "1") { del.dataset.sure = "1"; del.textContent = "Bấm lần nữa để xoá"; return; }
          del.disabled = true;
          admin.remove(n).then(function () { drawSent(admin, box); }, function (e) { console.warn(e); del.disabled = false; del.textContent = "Chưa xoá được, thử lại"; });
        });
        li.firstChild.appendChild(el("small", "", when(n.at) + ", " + (n.boxes[0] === "all" ? "mọi người" : n.boxes.join(", "))));
        li.appendChild(del); ul.appendChild(li);
      });
      box.appendChild(ul);
    }, function (e) { console.warn("Không đọc được thông báo đã gửi:", e); box.textContent = "Chưa đọc được danh sách đã gửi."; });
  }

  /* ----- Mở, đóng ----- */
  function place() {
    if (!panel) return;
    var r = bell.getBoundingClientRect(), w = panel.offsetWidth, top = Math.max(8, Math.min(r.bottom + 8, innerHeight - 260));
    panel.style.top = top + "px";
    panel.style.left = Math.max(12, Math.min(r.right - w, innerWidth - w - 12)) + "px";
    panel.style.maxHeight = innerHeight - top - 12 + "px";
  }
  function open() {
    since = seen(); mode = "list";
    panel = el("div", "notice-panel");
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Thông báo"); panel.tabIndex = -1;
    panel.append(panel.head = el("div", "notice-head"), panel.body = el("div", "notice-list"));
    document.body.appendChild(panel);
    bell.setAttribute("aria-expanded", "true");
    draw(); place(); panel.focus({ preventScroll: true });
  }
  function close() {
    if (!panel) return;
    var inside = panel.contains(document.activeElement);
    panel.remove(); panel = null;
    bell.setAttribute("aria-expanded", "false");
    if (inside) bell.focus({ preventScroll: true });
  }
  function refresh() {
    if (panel && mode === "list") { draw(); place(); } else paintCount();
  }

  function init() {
    var streak = document.getElementById("streakBadge");
    if (!streak) return;
    bell = button("notice-btn", "", function () { if (panel) close(); else open(); });
    bell.innerHTML = BELL; bell.title = "Thông báo";
    bell.setAttribute("aria-haspopup", "dialog"); bell.setAttribute("aria-expanded", "false");
    bell.appendChild(count = el("span", "notice-count"));
    streak.after(bell);
    paintCount();
    // Dùng pha capture vì nút avatar chặn sự kiện nổi lên.
    document.addEventListener("click", function (e) { if (panel && !panel.contains(e.target) && !bell.contains(e.target) && e.target.isConnected) close(); }, true);
    document.addEventListener("keydown", function (e) { if (panel && e.key === "Escape") { e.stopPropagation(); close(); } }, true);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", function () { place(); }, { passive: true });
    ["hsk:notices", "hsk:cloud-synced", "hashchange", "pageshow"].forEach(function (n) { window.addEventListener(n, refresh); });
    window.addEventListener("storage", function (e) { if (e.key === SEEN_KEY) paintCount(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  }
  // Cho popup lúc mở web (domain-notice.js): số như trên chuông. Mỗi ngày báo một lần, có tin mới của admin thì báo thêm.
  window.HSKNotices = {
    count: function () { return bell ? countNew() : 0; },
    due: function () { var s = seen(); return !!bell && countNew() > 0 && (s.q < today() || newest(0) > Math.max(s.t, s.p)); },
    announced: function () { save({ p: newest(0), q: today() }); },
    open: function () { if (!panel) { window.scrollTo(0, 0); open(); } },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
