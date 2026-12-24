/* Thành ngữ mỗi ngày: một dải mỏng dưới thanh đầu trang (trang chủ: dưới ảnh lớn),
   bấm vào để xem nghĩa đầy đủ. Danh sách nằm ở idioms.js.
   Chọn theo số thứ tự ngày nên mọi máy thấy cùng một câu, không cần lưu gì. */
(function () {
  var LIST = window.IDIOMS || [];
  if (!LIST.length) return;
  var SOUND = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="M15 8.2a5 5 0 0 1 0 7.6M17.6 5.6a8.6 8.6 0 0 1 0 12.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var bar, shown = -1;

  function today() {
    var d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  }
  function at(day) { return LIST[((day % LIST.length) + LIST.length) % LIST.length]; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function say(text) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN"; u.rate = 0.8;
    var v = speechSynthesis.getVoices().filter(function (x) { return /^zh[-_]CN/i.test(x.lang); })[0];
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  function paint() {
    var day = today();
    if (day === shown) return;
    shown = day;
    var it = at(day);
    bar.textContent = "";
    var tag = el("span", "idiom-tag", "Thành ngữ");
    tag.appendChild(el("span", "", " hôm nay"));
    bar.append(tag, el("span", "idiom-cn hanzi", it.cn), el("span", "idiom-py", it.py), el("span", "idiom-vn", it.vn));
  }

  function open() {
    if (document.getElementById("idiomModal")) return;
    var back = 0, overlay = el("div", "modal-overlay show"), box = el("div", "modal idiom-modal");
    overlay.id = "idiomModal";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "idiomTitle");
    overlay.appendChild(box);

    function draw(focus) {
      var it = at(shown - back);
      box.textContent = "";
      var cn = el("div", "idiom-big hanzi", it.cn);
      cn.id = "idiomTitle"; cn.lang = "zh-CN";
      var play = el("button", "btn btn-ghost idiom-play");
      play.type = "button"; play.innerHTML = SOUND + " Nghe";
      play.onclick = function () { say(it.cn); };
      var nav = el("div", "idiom-nav");
      var prev = el("button", "btn btn-ghost", "Hôm trước"), next = el("button", "btn btn-ghost", "Hôm sau"), close = el("button", "btn btn-primary", "Đóng");
      prev.type = next.type = close.type = "button";
      prev.disabled = back >= LIST.length - 1; next.disabled = back === 0;
      prev.onclick = function () { back++; draw("prev"); };
      next.onclick = function () { back--; draw(back ? "next" : "prev"); };
      close.onclick = shut;
      nav.append(prev, next, close);
      box.append(el("p", "idiom-when", back === 0 ? "Thành ngữ hôm nay" : back === 1 ? "Hôm qua" : back + " ngày trước"), cn, el("p", "idiom-big-py", it.py), el("p", "idiom-mean", it.vn), el("p", "idiom-note", it.note), play, nav);
      (focus === "prev" ? prev : focus === "next" ? next : close).focus({ preventScroll: true });
    }
    function key(e) { if (e.key === "Escape") { e.stopPropagation(); shut(); } }
    function shut() { document.removeEventListener("keydown", key, true); overlay.remove(); bar.focus({ preventScroll: true }); }
    document.addEventListener("keydown", key, true);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) shut(); });
    document.body.appendChild(overlay);
    draw();
  }

  bar = el("button", "idiom-bar");
  bar.type = "button"; bar.setAttribute("aria-haspopup", "dialog");
  bar.addEventListener("click", open);
  paint();
  // Trang cấp độ chỉ cuộn bên trong #main: đặt dải vào đó để nó trôi đi khi cuộn. Mỗi lần đổi trang app.js
  // vẽ lại cả #main nên phải đặt lại (observer chạy trước khi màn hình vẽ, không bị nháy).
  var main = document.getElementById("main");
  if (main) {
    var put = function () { if (main.firstChild !== bar) main.prepend(bar); };
    put();
    new MutationObserver(put).observe(main, { childList: true });
  } else document.querySelector(".home-hero, .topbar").after(bar);
  // Để tab mở qua đêm thì khi quay lại vẫn đúng câu của ngày mới.
  document.addEventListener("visibilitychange", function () { if (!document.hidden) paint(); });
})();
