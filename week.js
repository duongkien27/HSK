/* Báo cáo tuần (thứ Hai tới Chủ nhật): thẻ ở profile.html và lời nhắc trong chuông.
   Mọi số tính từ dữ liệu học sẵn có. Riêng "từ mới nhớ" cần biết đầu tuần đã thuộc bao nhiêu từ,
   nên lần mở web đầu tiên của tuần ghi một mốc vào hsk_week_v1 (đồng bộ theo tài khoản):
   { "ngày thứ Hai": [tổng từ đã thuộc, "ngày ghi"] }. */
(function () {
  var KEY = "hsk_week_v1", TIME_KEY = "hsk_study_time_v1", MAX_WORDS = 8, MAX_BACK = 26;
  var LEVELS = [["hsk1", "hsk1", "HSK 1"], ["hsk2", "hsk2", "HSK 2"], ["hsk3", "hsk3", "HSK 3"], ["hsk4", "hsk4", "HSK 4 上"], ["hsk4-2", "hsk4b", "HSK 4 下"]];
  var DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function monday(back) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 - 7 * back); }
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function short(d) { return d.getDate() + "/" + (d.getMonth() + 1); }
  function total() { return LEVELS.reduce(function (s, l) { return s + Object.keys(read(l[1] + "_known_v1") || {}).length; }, 0); }

  function mark() {
    var map = read(KEY) || {}, w = iso(monday(0));
    if (map[w]) return;
    map[w] = [total(), iso(new Date())];
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) { /* hết chỗ lưu */ }
  }
  // Có tài khoản thì chỉ ghi sau khi đọc xong cloud, kẻo ghi nhầm số cũ của máy này.
  window.addEventListener("hsk:cloud-synced", mark);
  function markGuest() { if (!window.__hskAuthUser && !localStorage.getItem("hsk_synced_for_uid_v1")) mark(); }
  if (window.__hskReady) markGuest(); else window.addEventListener("hsk:ready", markGuest, { once: true });

  /* Số từ mới nhớ trong tuần: mốc tuần này so với mốc kế sau. null: chưa có mốc để tính. */
  function newWords(start) {
    var map = read(KEY) || {}, w = iso(start), weeks = Object.keys(map).sort();
    if (!map[w]) return weeks.length && weeks[0] < w ? { n: 0 } : null;
    var next = weeks.filter(function (k) { return k > w; })[0];
    // Tuần đầu tiên có báo cáo thường bắt đầu giữa chừng.
    return { n: Math.max(0, (next ? map[next][0] : total()) - map[w][0]), since: weeks[0] === w && map[w][1] > w ? map[w][1] : null };
  }
  function report(back) {
    var start = monday(back), time = read(TIME_KEY) || {}, days = [], sum = 0, active = 0;
    // Ngày mở ra rồi tắt ngay thì không tính.
    for (var i = 0; i < 7; i++) { var s = time[iso(plus(start, i))] || 0; if (s < 60) s = 0; days.push(s); sum += s; if (s) active++; }
    var end = plus(start, 7);
    var mock = (read("hsk_mock_exam_results_v1") || []).filter(function (r) { var d = new Date(r.date); return d >= start && d < end; });
    return { start: start, days: days, sum: sum, active: active, words: newWords(start), mock: mock };
  }
  function hardest() {
    var out = [];
    LEVELS.forEach(function (l) {
      var srs = read(l[1] + "_srs_v1") || {};
      Object.keys(srs).forEach(function (k) {
        var r = String(srs[k]).split(",").map(Number); // "bậc,ngày,lúc,sai", xem srs.js
        if (r[1] >= 0 && r[3] > 0) out.push({ hanzi: k.split("__")[2], level: l, w: r[3], t: r[2] });
      });
    });
    return out.sort(function (a, b) { return b.w - a.w || b.t - a.t; });
  }
  function weakGrammar() {
    return LEVELS.map(function (l) {
      var map = read(l[1] + "_gram_v1") || {};
      return { level: l, n: Object.keys(map).filter(function (k) { return Number(map[k].split(",")[3]) > 0; }).length };
    }).filter(function (x) { return x.n; });
  }

  function hours(sec) {
    var m = Math.round(sec / 60);
    return m < 60 ? m + " phút" : Math.floor(m / 60) + " giờ" + (m % 60 ? " " + m % 60 + " phút" : "");
  }

  /* Chuông: Chủ nhật tóm tắt tuần này, thứ Hai và thứ Ba nhắc lại cho ai chưa xem. */
  function defaultBack() { var d = new Date().getDay(); return d === 1 || d === 2 ? 1 : 0; }
  function notice() {
    var d = new Date().getDay();
    if (d > 2) return null;
    var r = report(defaultBack());
    if (!r.sum) return null;
    return {
      title: d === 0 ? "Báo cáo tuần này" : "Báo cáo tuần trước",
      text: "Bạn đã học " + hours(r.sum) + " trong " + r.active + " ngày" + (r.words && r.words.n ? ", nhớ thêm " + r.words.n + " từ" : "") + ".",
    };
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function stat(label, value, note) {
    var d = el("div", "wk-stat");
    d.appendChild(el("span", "", label)); d.appendChild(el("b", "", value));
    if (note) d.appendChild(el("small", "", note));
    return d;
  }
  function diff(now, before, show) {
    if (!before) return "";
    return now === before ? "Bằng tuần trước" : (now > before ? "Hơn" : "Kém") + " tuần trước " + show(Math.abs(now - before));
  }
  function render(host, back, go) {
    var r = report(back), prev = report(back + 1), end = plus(r.start, 6);
    host.textContent = "";
    var nav = el("div", "wk-nav");
    [["‹", back + 1, "Tuần trước đó", back >= MAX_BACK], null, ["›", back - 1, "Tuần sau đó", back <= 0]].forEach(function (x) {
      if (!x) { nav.appendChild(el("strong", "", (back === 0 ? "Tuần này" : back === 1 ? "Tuần trước" : "Tuần") + " " + short(r.start) + " đến " + short(end))); return; }
      var b = el("button", "", x[0]); b.type = "button"; b.disabled = x[3]; b.setAttribute("aria-label", x[2]);
      b.addEventListener("click", function () { go(x[1]); }); nav.appendChild(b);
    });
    host.appendChild(nav);

    var stats = el("div", "wk-stats"), w = r.words, pw = prev.words;
    // Tuần chưa hết thì chưa so được với cả tuần trước, chỉ nói số của tuần trước.
    var open = back === 0 && new Date().getDay() !== 0;
    stats.appendChild(stat("Thời gian học", hours(r.sum), open ? (prev.sum ? "Cả tuần trước " + hours(prev.sum) : "") : diff(Math.round(r.sum / 60), Math.round(prev.sum / 60), function (m) { return hours(m * 60); })));
    stats.appendChild(stat("Số ngày học", r.active + "/7", open ? "" : diff(r.active, prev.active, function (n) { return n + " ngày"; })));
    var sinceDay = w && w.since ? w.since.split("-") : null;
    stats.appendChild(stat("Từ mới nhớ", w ? w.n + " từ" : "Chưa có", !w ? "Web bắt đầu đếm sau tuần này" : sinceDay ? "Tính từ " + Number(sinceDay[2]) + "/" + Number(sinceDay[1]) : open || !pw || pw.since ? "" : diff(w.n, pw.n, function (n) { return n + " từ"; })));
    host.appendChild(stats);

    var top = Math.max.apply(null, r.days.concat(1)), ol = el("ol", "wk-days"), today = iso(new Date());
    r.days.forEach(function (s, i) {
      var li = el("li", iso(plus(r.start, i)) === today ? "now" : ""), bar = el("i");
      bar.style.height = (s ? Math.max(6, s / top * 84) : 2) + "px";
      li.appendChild(el("b", "", s ? Math.max(1, Math.round(s / 60)) : "")); li.appendChild(bar); li.appendChild(el("span", "", DAYS[i]));
      ol.appendChild(li);
    });
    ol.setAttribute("aria-label", "Số phút học mỗi ngày");
    host.appendChild(ol); host.appendChild(el("p", "wk-note", "Số phút học mỗi ngày"));

    if (r.mock.length) {
      host.appendChild(el("h3", "", "Thi thử trong tuần"));
      host.appendChild(el("p", "", r.mock.length + " đề, cao nhất " + Math.max.apply(null, r.mock.map(function (m) { return m.pct; })) + "%."));
    }
    if (back > 1) return; // sổ từ sai chỉ có số hiện tại, không hợp với tuần đã xa
    var hard = hardest(), weak = weakGrammar();
    if (hard.length) {
      host.appendChild(el("h3", "", "Từ đang quên nhiều nhất"));
      var ul = el("ul", "wk-words");
      hard.slice(0, MAX_WORDS).forEach(function (x) {
        var li = el("li"), a = el("a", "hanzi", x.hanzi); a.href = x.level[0] + "/index.html#/mistakes"; a.title = "Mở sổ từ hay sai " + x.level[2];
        li.appendChild(a); ul.appendChild(li);
      });
      host.appendChild(ul);
    }
    if (weak.length) {
      host.appendChild(el("h3", "", "Ngữ pháp còn sai"));
      host.appendChild(el("p", "", weak.map(function (x) { return x.level[2] + ": " + x.n + " điểm"; }).join(", ") + ". Web sẽ hỏi lại trong Bài hôm nay."));
    }
  }

  window.HSKWeek = { notice: notice, render: render, defaultBack: defaultBack };
})();
