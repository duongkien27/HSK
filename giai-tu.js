/* Trang giải tự (giai-tu.html): danh sách chữ theo chương và trang từng chữ (#人).
   Danh sách ở assets/giai-tu/data.json, lời giải ở loi/<chương>.json (tải khi mở chữ), chữ cổ là phông riêng, nguồn ghi trong assets/giai-tu/NGUON.txt. */
(function () {
  var host = document.getElementById("giaiTu"), groups = null, all = [], listAt = 0, tab = 0, query = "", loaded = {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Chữ Hán lẫn trong câu tiếng Việt dùng phông chữ Hán cho đều nét.
  function mix(s) { return esc(s).replace(/[\u3400-\u9fff]+/g, '<span class="hanzi">$&</span>'); }
  function plain(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase(); }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^(zh|cmn)/i.test(x.lang); })[0];
    u.lang = "zh-CN"; u.rate = .8; if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  function cell(i) {
    var old = i.o ? '<span class="gt-old" aria-hidden="true">' + i.o : i.s ? '<span class="gt-old gt-seal" aria-hidden="true">' + i.s : '<span class="gt-old gt-kai" aria-hidden="true">' + i.c;
    return '<li data-c="' + i.c + '"><a href="#' + i.c + '">' + old + '</span><span class="hanzi">' + i.c + "</span><small><b>" + esc(i.py) + "</b>" + esc(i.vn) + "</small></a></li>";
  }
  function match(i, q) {
    return i.c === q || i.t === q || [i.py, i.hv, i.vn].some(function (x) { return plain(x).split(/[\s,;()]+/).some(function (w) { return w.indexOf(q) === 0; }) || plain(x).indexOf(q) === 0; });
  }

  // Hơn một nghìn chữ: mỗi lần chỉ vẽ một chương, còn tìm kiếm thì soi tất cả.
  function drawGroup() {
    var q = plain(query.trim()), items = q ? all.filter(function (i) { return match(i, q); }) : groups[tab].items;
    document.getElementById("gtBody").innerHTML = items.length ? '<section class="gt-group"><h2>' + (q ? "Kết quả" : esc(groups[tab].name)) + " <small>" + items.length + ' chữ</small></h2><ul class="gt-grid">' + items.map(cell).join("") + "</ul></section>" : '<p class="rank-msg" id="gtNone">Chưa có chữ này.</p>';
    host.querySelectorAll(".gt-jump button").forEach(function (b, k) { b.setAttribute("aria-pressed", String(!q && k === tab)); });
  }

  function drawList() {
    document.title = "qiuhonghsk - Giải tự";
    host.innerHTML = '<header class="gt-head"><h1>Giải tự</h1><p>Chữ Hán khởi đầu từ hình vẽ. ' + all.length.toLocaleString("vi-VN") + ' chữ dưới đây được vẽ lại và kể chuyện, bấm vào một ô để đọc.</p>' +
      '<input type="search" id="gtFind" placeholder="Tìm: 家, jia, gia, nhà" aria-label="Tìm chữ"><div class="gt-jump" role="group" aria-label="Chọn chương">' + groups.map(function (g, k) { return '<button type="button" data-k="' + k + '">' + esc(g.name) + "</button>"; }).join("") + '</div></header><div id="gtBody" aria-live="polite"></div>' +
      '<p class="gt-src">Lời giải và tranh do qiuhonghsk thực hiện. Giáp cốt văn: Wikimedia Commons, zdic.net, JGW. Tiểu triện: 全字庫說文解字. Lệ thư: 教育部隸書, 中華民國教育部 (CC BY-ND 3.0 TW). Khải thư: Ma Shan Zheng.</p>';
    var input = document.getElementById("gtFind"), jump = host.querySelector(".gt-jump");
    input.value = query; drawGroup();
    input.addEventListener("input", function () { query = input.value; drawGroup(); });
    jump.addEventListener("click", function (e) {
      if (!e.target.dataset.k) return;
      tab = +e.target.dataset.k; query = input.value = ""; drawGroup();
    });
    var on = jump.children[tab]; jump.scrollLeft = on.offsetLeft - jump.offsetLeft - 20;
    window.scrollTo(0, listAt);
  }

  function drawChar(i) {
    var d = loaded[i.g.id];
    if (!d) {
      host.innerHTML = '<p class="rank-msg">Đang tải…</p>';
      fetch("assets/giai-tu/loi/" + i.g.id + ".json?v=" + i.g.v).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (x) { loaded[i.g.id] = x; if (shown === i) drawChar(i); }).catch(function (e) { if (shown === i) fail(e); });
      return;
    }
    d = d[i.c];
    var at = all.indexOf(i), prev = all[at - 1], next = all[at + 1];
    document.title = i.c + " " + i.hv + " - Giải tự";
    var hex = i.c.codePointAt(0).toString(16), seal = '<span class="gt-seal">' + i.s + "</span>", oracle = '<span class="gt-old">' + i.o + "</span>",
      kai = '<span class="gt-kai">' + i.c + "</span>", li = '<img class="gt-li" src="assets/giai-tu/le/' + hex + ".svg?v=" + d.le + '" width="100" height="100" alt="">';
    var old = i.o ? oracle : i.s ? seal : d.le ? li : kai, forms = [];
    if (i.o) forms.push([oracle, "Giáp cốt văn"]);
    if (i.s) forms.push([seal, "Tiểu triện"]);
    if (d.le) forms.push([li, "Lệ thư"]);
    forms.push([kai, "Khải thư"]);
    if (i.t) forms.push(['<span class="hanzi">' + i.t + "</span>", "Phồn thể"]);
    host.innerHTML = '<nav class="gt-back"><a href="#">← Tất cả các chữ</a></nav>' +
      '<article class="gt-char">' +
        '<div class="gt-draw" aria-hidden="true"><img src="assets/giai-tu/tranh/' + hex + ".svg?v=" + d.pic + '" alt=""><svg class="gt-arrow" width="44" height="29" viewBox="0 0 48 32"><path d="M2 11h26V2l18 14-18 14v-9H2z"/></svg>' + old + "</div>" +
        '<header><h1 class="gt-kai">' + i.c + '</h1><div class="gt-id"><p class="gt-py"><b>' + i.py + '</b><button type="button" class="gt-say" aria-label="Nghe đọc chữ ' + i.c + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg></button></p>' +
          '<p>Hán Việt: <b>' + esc(i.hv) + "</b></p><p>" + esc(i.vn) + '</p><small>Chữ ' + esc(d.kind.toLowerCase()) + "</small></div></header>" +
        '<p class="gt-hook">' + mix(d.hook) + "</p>" +
        '<div class="gt-text"><p>' + mix(d.text) + "</p>" +
        (d.w.length ? '<h2>Từ có chữ này</h2><ul class="gt-words">' + d.w.map(function (w) {
          return '<li><a href="' + w[4] + "/index.html#/lesson/" + w[5] + '/vocab"><span class="hanzi">' + w[0].replace(new RegExp(i.c, "g"), "<mark>" + i.c + "</mark>") + "</span><span><b>" + esc(w[1]) + "</b> " + esc(w[2]) + "</span><small>" + w[3] + ", bài " + w[5] + "</small></a></li>";
        }).join("") + "</ul>" : "") + "</div>" +
        '<aside aria-label="Các thể chữ"><b class="hanzi" aria-hidden="true">' + i.c + "</b><ol>" + forms.map(function (f) { return "<li>" + f[0] + "<small>" + f[1] + "</small></li>"; }).join("") + "</ol></aside>" +
      "</article>" +
      '<nav class="gt-turn" aria-label="Chữ trước, chữ sau">' + (prev ? '<a href="#' + prev.c + '">← <span class="hanzi">' + prev.c + "</span> " + esc(prev.vn) + "</a>" : "<span></span>") + (next ? '<a href="#' + next.c + '"><span class="hanzi">' + next.c + "</span> " + esc(next.vn) + " →</a>" : "") + "</nav>";
    host.querySelector(".gt-say").onclick = function () { speak(i.c); };
    window.scrollTo(0, 0);
  }

  function fail(e) { console.warn("Không tải được giải tự:", e); host.innerHTML = '<p class="rank-msg">Chưa tải được. Kiểm tra mạng rồi tải lại trang.</p>'; }

  var shown = null;
  function route() {
    if (!groups) return;
    var c = "";
    try { c = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* địa chỉ hỏng thì về danh sách */ }
    shown = all.filter(function (i) { return i.c === c; })[0] || null;
    if (!shown) return drawList();
    if (!query) { var k = groups.indexOf(shown.g); if (k !== tab) { tab = k; listAt = 0; } } // mở thẳng một chữ rồi quay ra thì về đúng chương
    drawChar(shown);
  }
  host.addEventListener("click", function (e) { if (!shown && e.target.closest(".gt-grid a")) listAt = window.scrollY; });
  window.addEventListener("hashchange", route);
  fetch("assets/giai-tu/data.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    groups = d; d.forEach(function (g) { g.items.forEach(function (i) { i.g = g; all.push(i); }); }); route();
  }).catch(fail);
})();
