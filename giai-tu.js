/* Trang giải tự (giai-tu.html): danh sách chữ theo chương và trang từng chữ (#人).
   Dữ liệu ở assets/giai-tu/data.json, chữ cổ là phông riêng, nguồn ghi trong assets/giai-tu/NGUON.txt. */
(function () {
  var host = document.getElementById("giaiTu"), groups = null, all = [], listAt = 0;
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

  function drawList() {
    document.title = "qiuhonghsk - Giải tự";
    host.innerHTML = '<header class="gt-head"><h1>Giải tự</h1><p>Chữ Hán khởi đầu từ hình vẽ. Mỗi ô là một chữ như người xưa khắc trên mai rùa hơn ba nghìn năm trước, bấm vào để đọc chuyện của nó.</p>' +
      '<input type="search" id="gtFind" placeholder="Tìm: 家, jia, gia, nhà" aria-label="Tìm chữ"><div class="gt-jump" role="group" aria-label="Tới chương">' + groups.map(function (g, k) { return '<button type="button" data-k="' + k + '">' + esc(g.name) + "</button>"; }).join("") + "</div></header>" +
      groups.map(function (g) {
        return '<section class="gt-group"><h2>' + esc(g.name) + '</h2><ul class="gt-grid">' + g.items.map(function (i) {
          return '<li data-c="' + i.c + '"><a href="#' + i.c + '"><span class="gt-old" aria-hidden="true">' + i.o + '</span><span class="hanzi">' + i.c + "</span><small>" + esc(i.vn) + "</small></a></li>";
        }).join("") + "</ul></section>";
      }).join("") + '<p class="rank-msg" id="gtNone" hidden>Chưa có chữ này.</p>' +
      '<p class="gt-src">Lời giải do qiuhonghsk biên soạn. Giáp cốt văn: Wikimedia Commons, zdic.net, JGW. Tiểu triện: 全字庫說文解字.</p>';
    var input = document.getElementById("gtFind");
    input.addEventListener("input", function () {
      var q = plain(input.value.trim()), hit = 0;
      all.forEach(function (i, k) {
        var ok = !q || i.c === q || i.t === q || [i.py, i.hv, i.vn].some(function (x) { return plain(x).split(/[\s,;()]+/).some(function (w) { return w.indexOf(q) === 0; }) || plain(x).indexOf(q) === 0; });
        host.querySelectorAll(".gt-grid li")[k].hidden = !ok; if (ok) hit++;
      });
      host.querySelectorAll(".gt-group").forEach(function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
      document.getElementById("gtNone").hidden = hit > 0;
    });
    host.querySelector(".gt-jump").addEventListener("click", function (e) {
      if (!e.target.dataset.k) return;
      if (input.value) { input.value = ""; input.dispatchEvent(new Event("input")); }
      host.querySelectorAll(".gt-group")[e.target.dataset.k].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    window.scrollTo(0, listAt);
  }

  function drawChar(i) {
    var at = all.indexOf(i), prev = all[at - 1], next = all[at + 1];
    document.title = i.c + " " + i.hv + " - Giải tự";
    var pic = i.pic ? '<img src="assets/giai-tu/tranh/' + i.c.codePointAt(0).toString(16) + '.webp?v=' + i.pic + '" width="400" height="400" alt="">' : "";
    var steps = [["gt-old", i.o, "Giáp cốt văn", "khoảng 1200 TCN"], ["gt-seal", i.s, "Tiểu triện", "khoảng 200 TCN"]];
    if (i.t) steps.push(["hanzi", i.t, "Phồn thể", ""]);
    steps.push(["hanzi", i.c, i.t ? "Giản thể" : "Ngày nay", ""]);
    host.innerHTML = '<nav class="gt-back"><a href="#">← Tất cả các chữ</a></nav>' +
      '<article class="profile-card gt-char">' +
        '<header><h1 class="hanzi">' + i.c + '</h1><div><p class="gt-py"><b>' + i.py + '</b><button type="button" class="gt-say" aria-label="Nghe đọc chữ ' + i.c + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg></button></p>' +
          '<p>Hán Việt: <b>' + esc(i.hv) + "</b></p><p>" + esc(i.vn) + '</p></div><span class="gt-kind">' + esc(i.kind) + "</span></header>" +
        '<p class="gt-hook">' + mix(i.hook) + "</p>" +
        '<div class="gt-story">' + pic + '<ol class="gt-steps">' + steps.map(function (s) { return '<li><span class="' + s[0] + '">' + s[1] + "</span><b>" + s[2] + "</b><small>" + s[3] + "</small></li>"; }).join("") + "</ol></div>" +
        '<p class="gt-text">' + mix(i.text) + "</p>" +
        (i.w.length ? '<h2>Từ có chữ này</h2><ul class="gt-words">' + i.w.map(function (w) {
          return '<li><a href="' + w[4] + "/index.html#/lesson/" + w[5] + '/vocab"><span class="hanzi">' + w[0].replace(new RegExp(i.c, "g"), "<mark>" + i.c + "</mark>") + "</span><span><b>" + esc(w[1]) + "</b> " + esc(w[2]) + "</span><small>" + w[3] + ", bài " + w[5] + "</small></a></li>";
        }).join("") + "</ul>" : "") +
      "</article>" +
      '<nav class="gt-turn" aria-label="Chữ trước, chữ sau">' + (prev ? '<a href="#' + prev.c + '">← <span class="hanzi">' + prev.c + "</span> " + esc(prev.vn) + "</a>" : "<span></span>") + (next ? '<a href="#' + next.c + '"><span class="hanzi">' + next.c + "</span> " + esc(next.vn) + " →</a>" : "") + "</nav>";
    host.querySelector(".gt-say").onclick = function () { speak(i.c); };
    window.scrollTo(0, 0);
  }

  var shown = null;
  function route() {
    if (!groups) return;
    var c = "";
    try { c = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* địa chỉ hỏng thì về danh sách */ }
    var item = all.filter(function (i) { return i.c === c; })[0] || null;
    if (item) drawChar(item); else drawList();
    shown = item;
  }
  host.addEventListener("click", function (e) { if (!shown && e.target.closest(".gt-grid a")) listAt = window.scrollY; });
  window.addEventListener("hashchange", route);
  fetch("assets/giai-tu/data.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    groups = d; d.forEach(function (g) { all = all.concat(g.items); }); route();
  }).catch(function (e) { console.warn("Không tải được giải tự:", e); host.innerHTML = '<p class="rank-msg">Chưa tải được. Kiểm tra mạng rồi tải lại trang.</p>'; });
})();
