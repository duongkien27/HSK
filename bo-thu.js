/* Trang 214 bộ thủ (bo-thu.html): danh sách theo số nét và trang từng bộ (#水). Dùng chung kiểu dáng với trang Giải tự.
   Dữ liệu assets/bo-thu/data.json do scripts/giai-tu/bo_thu.py tạo: c bộ, var biến thể, s giản thể, net số nét, hot hay gặp,
   o chữ giáp cốt, t chữ triện, gt chữ tương ứng ở trang Giải tự, n số chữ trong bài học, ex ví dụ [chữ, từ, pinyin, nghĩa, cấp, thư mục, bài]. */
(function () {
  var host = document.getElementById("boThu"), all = null, tab = "hot", query = "", listAt = 0, shown = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Bộ thủ và chữ Hán lẫn trong câu tiếng Việt dùng phông riêng, vì nhiều máy không có đủ các bộ hiếm.
  function mix(s) { return esc(s).replace(/[\u2e80-\u2fdf\u3400-\u9fff\uf900-\ufaff]+/g, '<span class="bt-kai">$&</span>'); }
  function plain(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase(); }
  function names(d) { return [d.var, d.s && "giản thể " + d.s].filter(Boolean).join(", "); }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^(zh|cmn)/i.test(x.lang); })[0];
    u.lang = "zh-CN"; u.rate = .8; if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  var TABS = [["hot", "Hay gặp"]].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return [String(n), n + " nét"]; }), [["11", "Từ 11 nét"], ["all", "Tất cả"]]);
  function inTab(d) { return tab === "all" || (tab === "hot" ? d.hot : tab === "11" ? d.net >= 11 : d.net === +tab); }
  function match(d, q) {
    if (String(d.i) === q) return true;
    if (/[\u2e80-\u9fff\uf900-\ufaff]/.test(q)) return (d.c + d.s + d.var).indexOf(q) >= 0 || d.ex.some(function (w) { return w[0] === q; });
    return [d.py, d.hv, d.vn].some(function (x) { return plain(x).indexOf(q) === 0 || plain(x).split(/[\s,;()]+/).some(function (w) { return w.indexOf(q) === 0; }); });
  }
  function cell(d) {
    return '<li><a href="#' + d.c + '"><img src="assets/' + d.pic + '" alt="" width="100" height="84" loading="lazy"><span class="bt-kai">' + d.c + (d.var || d.s ? "<i>" + esc([d.s].concat(d.var.replace(/\(.*?\)/g, "").split(/,\s*/)).filter(Boolean)[0]) + "</i>" : "") + "</span><small><b>" + esc(d.py) + "</b>" + esc(d.hv) + "</small><em>" + esc(d.vn) + "</em></a></li>";
  }
  function drawGroup() {
    var q = plain(query.trim()), items = all.filter(q ? function (d) { return match(d, q); } : inTab);
    document.getElementById("btBody").innerHTML = items.length ? '<section class="gt-group"><h2>' + (q ? "Kết quả" : TABS.filter(function (t) { return t[0] === tab; })[0][1]) + " <small>" + items.length + ' bộ</small></h2><ul class="gt-grid bt-grid">' + items.map(cell).join("") + "</ul></section>" : '<p class="rank-msg">Không có bộ này.</p>';
    host.querySelectorAll(".gt-jump button").forEach(function (b) { b.setAttribute("aria-pressed", String(!q && b.dataset.k === tab)); });
  }
  function drawList() {
    document.title = "qiuhonghsk - 214 bộ thủ";
    host.innerHTML = '<header class="gt-head"><h1>214 bộ thủ</h1><p>Biết bộ thủ là đoán được chữ nói về cái gì. Nên học 50 bộ hay gặp trong bài học trước, các bộ còn lại để tra khi cần.</p>' +
      '<input type="search" id="btFind" placeholder="Tìm: 氵, shui, thủy, nước" aria-label="Tìm bộ thủ"><div class="gt-jump" role="group" aria-label="Chọn nhóm">' + TABS.map(function (t) { return '<button type="button" data-k="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '</div></header><div id="btBody" aria-live="polite"></div>' +
      '<p class="gt-src">Tranh và lời giải do qiuhonghsk thực hiện. Giáp cốt văn: Wikimedia Commons, zdic.net, JGW. Tiểu triện: 全字庫說文解字. Khải thư: LXGW WenKai TC.</p>';
    var input = document.getElementById("btFind"), jump = host.querySelector(".gt-jump");
    input.value = query; drawGroup();
    input.addEventListener("input", function () { query = input.value; drawGroup(); });
    jump.addEventListener("click", function (e) { if (e.target.dataset.k) { tab = e.target.dataset.k; query = input.value = ""; drawGroup(); } });
    var on = jump.querySelector('[data-k="' + tab + '"]'); jump.scrollLeft = on.offsetLeft - jump.offsetLeft - 20;
    window.scrollTo(0, listAt);
  }

  function drawOne(d) {
    var prev = all[d.i - 2], next = all[d.i], kai = '<span class="bt-kai">' + d.c + "</span>", o = d.o && '<span class="bt-giap">' + d.o + "</span>", t = d.t && '<span class="bt-trien">' + d.t + "</span>";
    var forms = [[o, "Giáp cốt văn"], [t, "Tiểu triện"], [kai, d.s ? "Phồn thể" : "Khải thư"], [d.s && '<span class="bt-kai">' + d.s + "</span>", "Giản thể"]].filter(function (f) { return f[0]; });
    document.title = d.c + " " + d.hv + " - 214 bộ thủ";
    host.innerHTML = '<nav class="gt-back"><a href="#">← Tất cả các bộ</a></nav>' +
      '<article class="gt-char bt-char">' +
        '<div class="gt-draw" aria-hidden="true"><img src="assets/' + d.pic + '" alt=""><svg class="gt-arrow" width="44" height="29" viewBox="0 0 48 32"><path d="M2 11h26V2l18 14-18 14v-9H2z"/></svg>' + (o || t || kai) + "</div>" +
        '<header><h1 class="bt-kai">' + d.c + '</h1><div class="gt-id"><p class="gt-py"><b>' + esc(d.py) + '</b><button type="button" class="gt-say" aria-label="Nghe đọc bộ ' + d.c + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg></button></p>' +
          "<p>Hán Việt: <b>" + esc(d.hv) + "</b></p><p>" + esc(d.vn) + "</p><small>Bộ số " + d.i + ", " + d.net + " nét</small></div></header>" +
        '<p class="gt-hook">' + mix(d.hook) + "</p>" +
        '<div class="gt-text">' + (names(d) ? '<p class="bt-var">Còn viết: ' + mix(names(d)) + "</p>" : "") + "<p>" + mix(d.note) + "</p>" +
        (d.gt ? '<p class="bt-more"><a href="giai-tu.html#' + d.gt + '">Đọc chuyện chữ <span class="bt-kai">' + d.gt + "</span> ở Giải tự</a></p>" : "") +
        (d.ex.length ? "<h2>Chữ có bộ này trong bài học <small>" + d.n + ' chữ</small></h2><ul class="gt-words">' + d.ex.map(function (w) {
          return '<li><a href="' + w[5] + "/index.html#/lesson/" + w[6] + '/vocab"><span class="hanzi">' + w[1].split(w[0]).join("<mark>" + w[0] + "</mark>") + "</span><span><b>" + esc(w[2]) + "</b> " + esc(w[3]) + "</span><small>" + w[4] + ", bài " + w[6] + "</small></a></li>";
        }).join("") + "</ul>" : '<p class="bt-var">Từ vựng HSK 1 đến 4 trên web chưa có chữ nào thuộc bộ này.</p>') + "</div>" +
        '<aside aria-label="Các thể chữ"><b class="bt-kai" aria-hidden="true">' + d.c + "</b><ol>" + forms.map(function (f) { return "<li>" + f[0] + "<small>" + f[1] + "</small></li>"; }).join("") + "</ol></aside>" +
      "</article>" +
      '<nav class="gt-turn" aria-label="Bộ trước, bộ sau">' + (prev ? '<a href="#' + prev.c + '">← <span class="bt-kai">' + prev.c + "</span> " + esc(prev.hv) + "</a>" : "<span></span>") + (next ? '<a href="#' + next.c + '"><span class="bt-kai">' + next.c + "</span> " + esc(next.hv) + " →</a>" : "") + "</nav>";
    host.querySelector(".gt-say").onclick = function () { speak(d.s || d.c); };
    window.scrollTo(0, 0);
  }

  function route() {
    if (!all) return;
    var c = "";
    try { c = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* địa chỉ hỏng thì về danh sách */ }
    shown = all.filter(function (d) { return d.c === c || (c && d.s === c); })[0] || null;
    if (shown) drawOne(shown); else drawList();
  }
  host.addEventListener("click", function (e) { if (!shown && e.target.closest(".gt-grid a")) listAt = window.scrollY; });
  window.addEventListener("hashchange", route);
  fetch("assets/bo-thu/data.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { d.forEach(function (x, k) { x.i = k + 1; }); all = d; route(); })
    .catch(function (e) { console.warn("Không tải được bộ thủ:", e); host.innerHTML = '<p class="rank-msg">Chưa tải được. Kiểm tra mạng rồi tải lại trang.</p>'; });
})();
