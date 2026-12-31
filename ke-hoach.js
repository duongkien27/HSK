/* Kế hoạch thi HSK4 ngày 14/3/2027: trang ke-hoach.html (#plan) và thẻ tóm tắt ở trang cá nhân (#planCard). Chỉ tài khoản admin mở được.

   Việc của từng ngày sinh ra từ buildDays(). Dữ liệu theo dõi nằm ở users/{uid}.plan, đọc và ghi qua window.__hskPlan (firebase-sync.js):
     t { mã việc: lúc xong, 0 là bỏ qua }   a { "2026-12-28": lúc làm xong Bài hôm nay }   q { số bài: "đúng,tổng,lúc" } của Quiz
     m { lần thi thử: { n, nt, d, dt: số câu đúng và tổng của Nghe, Đọc, g: ghi chú } }   w { số đề văn: { x: bài viết, s: số giây, ok: lúc xong } }
     r { số đề văn: lúc đọc xong bài mẫu (essays.js) }
   Việc nào web đã có số liệu (từ đã thuộc, Quiz, điền câu, Bài hôm nay, thi thử trên web) thì tự tính là xong. */
(function () {
  var page = document.getElementById("plan"), card = document.getElementById("planCard");
  if (!page && !card) return;

  /* ---------- Nội dung kế hoạch ---------- */
  var START = [2026, 11, 28], EXAM = "2027-03-14", TOTAL_WEEKS = 11, TET = 5; // TET: tuần 6, tính từ 0
  var WORDS = { 1: 40, 2: 37, 3: 42, 4: 39, 5: 44, 6: 39, 7: 39, 8: 40, 9: 40, 10: 43, 11: 41, 12: 43, 13: 43, 14: 41, 15: 37, 16: 41, 17: 41, 18: 39, 19: 40, 20: 41 };
  var WEEKS = ["Quyển 2: bài 11, 12", "Quyển 2: bài 13, 14", "Quyển 2: bài 15, 16", "Quyển 2: bài 17, 18", "Quyển 2: bài 19, 20 và thi thử lần 1", "Tết: ôn quyển 1 bài 1 đến 5",
    "Tết: ôn quyển 1 bài 6 đến 10 và thi thử lần 2", "Tập trung Đọc", "Tập trung Nghe và thi thử lần 3", "Phần yếu nhất và thi thử lần 4", "Ôn nhẹ rồi đi thi"];
  // Số đề trùng với assets/essays.json. [đề, tuần, số phút nên đạt]
  var ESSAYS = [[3, 0, "Người bạn thân nhất"], [9, 1, "Sinh nhật đáng nhớ"], [15, 2, "Dự định tương lai"], [17, 3, "Cách giảm áp lực"], [13, 4, "Chuyến du lịch nhớ mãi", 12], [4, 5, "Thời gian bên gia đình", 12],
    [12, 5, "Giới thiệu quê hương", 12], [14, 6, "Vì sao học tiếng Trung", 10], [7, 6, "Một việc khiến bạn rất vui", 10], [18, 7, "Mua hàng trên mạng", 10], [19, 8, "Viết đơn xin nghỉ", 10], [6, 9, "Một lần gặp khó khăn", 15], [16, 9, "Điện thoại lợi hay hại", 15]];
  // Mỗi ngày đọc một bài văn mẫu, theo thứ tự này. Đề phải tự viết (ESSAYS) thì đọc bài mẫu sau hôm viết. [đề, tên]
  var READS = [[41, "Bảo vệ môi trường"], [21, "Thói quen sống lành mạnh"], [42, "Tiết kiệm điện nước"], [31, "Lần phỏng vấn"], [43, "Ô tô hay tàu điện ngầm"], [22, "Mùa bạn thích nhất"], [1, "Việc khiến bạn cảm động"], [44, "Ngủ sớm dậy sớm"], [32, "Lần đầu nấu ăn"], [45, "Học trên mạng hay ở lớp"], [23, "Ngày lễ bạn thích nhất"], [46, "Thành phố lớn hay nhỏ"], [33, "Lần đến muộn"], [11, "Sở thích"], [47, "Du lịch một mình hay cùng bạn"], [24, "Một cuốn sách"], [48, "Cách học tốt tiếng Trung"], [34, "Hiểu lầm với bạn"], [49, "Cách kết bạn"], [25, "Một bộ phim"], [2, "Thầy cô kính trọng nhất"], [50, "Tiền và hạnh phúc"], [35, "Chuyển nhà"], [51, "Thư cảm ơn"], [26, "Môn thể thao"], [52, "Email xin lỗi"], [36, "Con vật nuôi"], [20, "Thư mời bạn đến nhà"], [53, "Thông báo"], [27, "Món Trung Quốc"], [54, "Tin cho thuê nhà"], [37, "Hàng xóm"], [55, "Giới thiệu nơi du lịch"], [28, "Căn phòng của bạn"], [5, "Người ảnh hưởng lớn nhất"], [56, "Nạn tắc đường"], [38, "Đồng nghiệp"], [57, "Sắp xếp thời gian"], [29, "Cuối tuần"], [58, "Hút thuốc"], [39, "Lần thất bại"], [8, "Lần giúp người khác"], [59, "Trẻ con và điện thoại"], [30, "Công việc lý tưởng"], [60, "Cha mẹ và con cái"], [40, "Lạc đường"], [10, "Trải nghiệm sâu sắc nhất"]], READ_FROM = 3; // bắt đầu 31/12
  var MOCKS = [[1, "2027-01-31", 20, "Dịp Tết thêm 30 phút mỗi ngày cho phần yếu"], [2, "2027-02-14", 23, "Tuần 8 và 9 dồn cho phần yếu"], [3, "2027-02-28", 25, "Tuần 10 chỉ luyện dạng câu hay sai"], [4, "2027-03-07", 26, "Giữ nhịp, không học thêm từ mới"]];
  var CHECKS = [["c-goal", "Đặt mục tiêu ôn thi: ngày 14/3, 240 điểm", "2026-12-28", "profile.html"], ["c-ime", "Cài bộ gõ pinyin giản thể trên máy tính", "2027-01-03"],
    ["c-ask", "Hỏi điểm thi: có thi máy HSK4 ngày 14/3 không, đề chuẩn mới hay bản cũ, dùng bộ gõ nào, có được quay lại sửa câu không", "2027-01-03"],
    ["c-reg", "Đăng ký thi máy", "2027-01-31"], ["c-tests", "Tìm thêm 3 đề HSK4 cho các lần thi thử 2, 3, 4", "2027-01-31"]];

  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dateOf(i) { return new Date(START[0], START[1], START[2] + i); }
  function short(s) { return Number(s.slice(8)) + "/" + Number(s.slice(5, 7)); }
  function stamp(s) { return new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8))).getTime(); }
  function book(l) { return (l > 10 ? "hsk4-2" : "hsk4") + "/index.html#/"; }
  function lesson(l, tab) { return book(l) + "lesson/" + l + "/" + tab; }

  function buildDays() {
    var days = [];
    for (var w = 0; w < TOTAL_WEEKS; w++) for (var k = 0; k < 7; k++) days.push({ i: w * 7 + k, w: w, k: k, date: iso(dateOf(w * 7 + k)), min: w === 5 || w === 6 ? 180 : w === 10 ? (k === 5 ? 30 : 60) : 90, tasks: [] });
    days.forEach(function (d) {
      var w = d.w, k = d.k, L;
      function add(slug, text, href, auto) { d.tasks.push({ id: d.i + "-" + slug, day: d, text: text, href: href, auto: auto }); }
      function essays() { ESSAYS.forEach(function (e) { if (e[1] === w) essay(e); }); }
      function essay(e) { add("w" + e[0], "Viết bài 80 chữ: " + e[2], "#viet-" + e[0], ["essay", e[0]]); }
      function mock(n) { add("m" + n, "Thi thử lần " + n + ", làm trên máy tính và bấm giờ", n === 1 ? "hsk4-2/index.html#/mock-exam/live" : "#thi-thu", ["mock", n]); }
      function five() { add("five", "Gõ 5 câu với 5 từ mới, có đủ ai, ở đâu, làm gì"); }
      if (w === 10 && k === 6) { d.min = 0; add("exam", "Đi thi HSK4. Chúc bạn thi tốt!"); return; }
      add("today", "Bài hôm nay", (w === 5 || w === 6 ? "hsk4" : "hsk4-2") + "/index.html#/today", ["today"]);
      if (w < 5) {
        L = 11 + w * 2 + (k > 2 ? 1 : 0);
        if (k === 6) {
          add("wrong", "Ôn từ hay sai", "hsk4-2/index.html#/mistakes");
          if (w === 4) mock(1); else essays();
          return;
        }
        if (k % 3 === 0) {
          add("vocab", "Flashcard từ mới bài " + L, lesson(L, "vocab"), ["vocab", L]);
          add("t1", "Bài khóa 1: nghe rồi gõ, không nhìn chữ", lesson(L, "texts"));
        } else if (k % 3 === 1) {
          add("gram", "4 ngữ pháp bài " + L + ", tự đặt câu cho AI chấm", lesson(L, "grammar"));
          add("t2", "Bài khóa 2: nhìn nghĩa tiếng Việt, gõ lại tiếng Trung", lesson(L, "texts"));
          add("t3", "Bài khóa 3: nghe 2 lần, gõ tóm tắt 3 đến 4 câu", lesson(L, "texts"));
        } else {
          add("t4", "Bài khóa 4: gõ 3 đến 5 câu chuyện của bạn, dùng ít nhất 2 ngữ pháp của bài", lesson(L, "texts"));
          add("quiz", "Quiz bài " + L, lesson(L, "quiz"), ["quiz", L]);
          add("fill", "Điền câu vào đoạn văn bài " + L, book(L) + "mock-exam/fill/" + L, ["fill", L]);
        }
        five();
        if (w === 4 && k === 5) essays();
      } else if (w < 7) {
        L = 1 + (w - TET) * 5 + k;
        if (k < 5) {
          add("vocab", "Sáng: Flashcard ôn bài " + L, lesson(L, "vocab"));
          add("gram", "Chiều: 4 ngữ pháp bài " + L, lesson(L, "grammar"));
          add("quiz", "Chiều: Quiz bài " + L, lesson(L, "quiz"), ["quiz", L]);
          add("fill", "Chiều: điền câu vào đoạn văn bài " + L, book(L) + "mock-exam/fill/" + L, ["fill", L]);
          add("listen", "Tối: nghe 4 bài khóa không nhìn chữ, chép chính tả 1 bài", lesson(L, "texts"));
          add("story", "Tối: gõ 3 đến 5 câu chuyện của bạn");
        } else if (w === 5) {
          add("old", "Ôn từ quyển 2 bài " + (k === 5 ? "11 đến 15" : "16 đến 20"), "hsk4-2/index.html#/flashcard");
          add("catch", "Học bù phần còn thiếu trong tuần");
          essay(ESSAYS[k]); // thứ Bảy đề 4, Chủ nhật đề 12
        } else if (k === 5) { add("catch", "Học bù phần còn thiếu trong tuần"); essays(); } else mock(2);
      } else if (w < 10) {
        if (k === 6) { add("wrong", "Ôn từ hay sai", "hsk4-2/index.html#/mistakes"); if (w === 7) add("rest", "Học bù phần còn thiếu trong tuần"); else mock(w === 8 ? 3 : 4); return; }
        if (w !== 8 && k === 0) add("redo", "Làm lại những câu sai của lần thi thử vừa rồi", "#thi-thu");
        add("read", w === 7 ? "Đọc 20 câu, mỗi câu dưới 1 phút" : "Đọc 15 câu, mỗi câu dưới 1 phút");
        add("hear", w === 8 ? "Nghe 30 phút, chọn đáp án ngay khi nghe" : "Nghe 20 phút, chọn đáp án ngay khi nghe");
        if (w === 9) add("weak", "Phần yếu nhất, 30 phút", "#thi-thu");
        five();
        if (w === 9 && k === 2) essay(ESSAYS[11]);
        if (k === 5) { if (w === 9) essay(ESSAYS[12]); else essays(); }
      } else {
        if (k === 0) add("redo", "Làm lại những câu sai của lần thi thử vừa rồi", "#thi-thu");
        if (k === 5) { add("bag", "Chuẩn bị giấy tờ, xem lại đường tới điểm thi, ngủ sớm"); return; }
        add("wrong", "Ôn từ hay sai", "hsk4-2/index.html#/mistakes");
        add("hear", "Nghe 20 phút");
        add("reread", "Đọc lại 2 đến 3 bài văn đã viết", "#bai-van");
      }
    });
    addDaily(days);
    return days;
  }
  // Mỗi ngày thêm một bài văn mẫu để đọc và một bài điền đoạn văn, tới hôm trước ngày thi.
  // Điền đoạn văn: ngày nào đã có bài theo giáo trình thì thôi; còn lại làm 10 đoạn quyển 1 trước, rồi đoạn lấy từ bài văn mẫu đã đọc ít nhất 3 ngày trước.
  function addDaily(days) {
    var name = {}, fresh = READS.map(function (r) { name[r[0]] = r[1]; return r[0]; }), seen = [], wrote = [], cloze = [], book1 = 0;
    ESSAYS.forEach(function (e) { name[e[0]] = e[2]; });
    days.forEach(function (d) {
      if (d.i < READ_FROM || d.date >= EXAM) return;
      var id = wrote.length ? wrote.shift() : fresh.length ? fresh.shift() : 0, again = !id;
      if (again) id = seen.shift();
      seen.push(id);
      var add = [{ id: d.i + "-rd", day: d, text: (again ? "Đọc lại" : "Đọc") + " bài văn mẫu: " + name[id], href: "hsk4-2/index.html#/mock-exam/essay/" + id, auto: ["read", id, again ? stamp(d.date) : stamp(days[0].date)] }];
      if (!d.tasks.some(function (t) { return t.auto && t.auto[0] === "fill"; })) {
        if (book1 < 10) { book1++; add.push({ id: d.i + "-fp", day: d, text: "Điền câu vào đoạn văn bài " + book1, href: book(book1) + "mock-exam/fill/" + book1, auto: ["fill", book1, stamp(days[0].date)] }); }
        else {
          var c = cloze.filter(function (x) { return x.at <= d.i - 3; }).sort(function (x, y) { return x.used - y.used || x.at - y.at; })[0], from = c.used ? stamp(d.date) : stamp(days[0].date);
          add.push({ id: d.i + "-fp", day: d, text: (c.used ? "Làm lại đoạn văn: " : "Điền câu vào đoạn văn: ") + name[c.id], href: "hsk4-2/index.html#/mock-exam/fill/e" + c.id, auto: ["fill", "e" + c.id, from] });
          c.used++; c.at = d.i;
        }
      }
      if (id > 20 && !again) cloze.push({ id: id, at: d.i, used: 0 });
      d.tasks.splice.apply(d.tasks, [1, 0].concat(add)); // ngay sau Bài hôm nay
      d.min += 10;
      d.tasks.forEach(function (t) { if (t.auto && t.auto[0] === "essay") wrote.push(t.auto[1]); });
    });
  }
  var DAYS = buildDays(), BY_ID = {};
  DAYS.forEach(function (d) { d.tasks.forEach(function (t) { BY_ID[t.id] = t; }); });

  /* ---------- Trạng thái ---------- */
  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; } }
  function api() { return window.__hskPlan; }
  function part(k) { return ((api() && api().data()) || {})[k] || {}; }
  function todayIndex() { var n = new Date(); return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - dateOf(0)) / 864e5); }
  function seconds(date) { return (read("hsk_study_time_v1") || {})[date] || 0; }
  function known(l) {
    var map = read(l > 10 ? "hsk4b_known_v1" : "hsk4_known_v1") || {};
    return Object.keys(map).filter(function (k) { return parseInt(k, 10) === l; }).length;
  }
  function since(l) { return stamp(l > 10 ? DAYS[0].date : DAYS[TET * 7].date); } // quyển 1 làm trước Tết thì chưa tính là đã ôn
  function mockOf(n) {
    var own = part("m")[n], end = stamp(MOCKS[n - 1][1]) + 864e5;
    if (own && own.nt && own.dt) return own;
    var web = (read("hsk_mock_exam_results_v1") || []).filter(function (r) { var t = new Date(r.date).getTime(); return r.level === "HSK4" && r.sections && r.sections.listening && r.sections.reading && t < end && t >= end - 7 * 864e5; }).pop();
    return web ? { n: web.sections.listening.correct, nt: web.sections.listening.total, d: web.sections.reading.correct, dt: web.sections.reading.total, g: (own || {}).g || "", web: true } : own;
  }
  // Số liệu có sẵn trên web: { done, note }
  function auto(t) {
    var a = t.auto, r, n;
    if (!a) return {};
    if (a[0] === "today") return { done: !!part("a")[t.day.date] };
    if (a[0] === "vocab") { n = known(a[1]); return { done: n >= Math.ceil(WORDS[a[1]] * 0.9), note: n + "/" + WORDS[a[1]] + " từ đã thuộc" }; }
    if (a[0] === "quiz") { r = String(part("q")[a[1]] || "").split(",").map(Number); return r[2] >= since(a[1]) ? { done: true, note: "Đúng " + r[0] + "/" + r[1] } : {}; }
    if (a[0] === "read") return { done: part("r")[a[1]] >= a[2] };
    if (a[0] === "fill") { r = String((read(a[1] > 10 || a[1][0] === "e" ? "hsk4b_fill_v1" : "hsk4_fill_v1") || {})[a[1]] || "").split(",").map(Number); return r[2] * 1000 >= (a[2] || since(a[1])) ? { done: true, note: "Đúng " + r[0] + "/" + r[1] } : {}; }
    if (a[0] === "essay") { r = part("w")[a[1]] || {}; return { done: !!r.ok, note: r.x ? count(r.x) + " chữ, " + clock(r.s) : "" }; }
    r = mockOf(a[1]);
    return r && r.nt && r.dt ? { done: true, note: "Nghe " + r.n + "/" + r.nt + ", Đọc " + r.d + "/" + r.dt } : {};
  }
  function state(t) { // done, skip, note, own: tự ghi nhận nên không bỏ tick được
    var a = auto(t), v = part("t")[t.id];
    return { done: !!a.done || v > 0, skip: !a.done && v === 0, note: a.note, own: !!a.done };
  }
  function checkState(c) {
    var goal = c[0] === "c-goal" && (read("hsk_exam_goal_v1") || {}), own = !!goal && goal.examDate === EXAM;
    return { done: own || part("t")[c[0]] > 0, own: own };
  }
  function tally(days) {
    var all = 0, done = 0;
    days.forEach(function (d) { d.tasks.forEach(function (t) { var s = state(t); if (s.skip) return; all++; if (s.done) done++; }); });
    return { all: all, done: done };
  }
  function count(s) { return (String(s || "").match(/[\u3400-\u9fff]/g) || []).length; }
  function clock(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ":" + pad(s % 60); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function left() { return Math.round((stamp(EXAM) - stamp(iso(new Date()))) / 864e5); }
  function bar(x) { return '<span class="kh-bar" aria-hidden="true"><i style="width:' + (x.all ? Math.round(x.done / x.all * 100) : 0) + '%"></i></span>'; }

  /* ---------- Thẻ ở trang cá nhân ---------- */
  function drawCard() {
    card.hidden = !api();
    if (!api()) return;
    var i = todayIndex(), d = DAYS[i], x = d ? tally([d]) : null, n = left();
    document.getElementById("planCardBody").innerHTML =
      "<p>" + (n > 0 ? "Còn <b>" + n + " ngày</b> tới kỳ thi 14/3." : n ? "Kỳ thi 14/3 đã xong." : "Hôm nay là ngày thi!") + (x ? " Hôm nay xong <b>" + x.done + "/" + x.all + "</b> việc." : "") + "</p>" +
      (x ? bar(x) : "") + '<a class="btn btn-primary" href="ke-hoach.html">Mở kế hoạch</a>';
  }

  /* ---------- Trang kế hoạch ---------- */
  var DOW = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"], shown = null, openWeek = null, opened = {}, essayData = null, writer = null;

  function row(t, dated) {
    var s = state(t), out = t.href && t.href[0] !== "#";
    return '<li class="kh-task' + (s.done ? " done" : s.skip ? " skip" : "") + '"><label><input type="checkbox" data-t="' + t.id + '"' + (s.done ? " checked" : "") + (s.own ? " disabled" : "") + ">" +
      "<span>" + esc(t.text) + (dated ? "<small>" + DOW[t.day.k] + " " + short(t.day.date) + "</small>" : "") + (s.note || s.own || s.skip ? "<small>" + [s.note, s.own ? "tự ghi nhận" : "", s.skip ? "đã bỏ qua" : ""].filter(Boolean).join(" · ") + "</small>" : "") + "</span></label>" +
      (dated ? '<button type="button" class="rank-link" data-skip="' + t.id + '">Bỏ qua</button>' : "") +
      (t.href ? '<a href="' + t.href + '" aria-label="' + (out ? "Mở " : "Tới ") + esc(t.text) + '">Mở</a>' : "") + "</li>";
  }
  function headHtml(i) {
    var past = DAYS.slice(0, Math.max(0, Math.min(i + 1, DAYS.length))), x = tally(past), whole = tally(DAYS), n = left(), w = DAYS[i] && DAYS[i].w;
    return '<section class="profile-card kh-head"><h1>Kế hoạch thi HSK4</h1><p>' + (n > 0 ? "Còn <b>" + n + " ngày</b>, thi máy ngày 14/3, mục tiêu 240 điểm." : n ? "Kỳ thi đã xong." : "<b>Hôm nay là ngày thi!</b>") + "</p>" + bar(whole) +
      "<p>" + (w != null ? "Tuần " + (w + 1) + "/" + TOTAL_WEEKS + ". " : "") + "Đã xong " + whole.done + "/" + whole.all + " việc của cả kế hoạch" + (past.length ? ", " + x.done + "/" + x.all + " việc tính đến hết hôm nay" : "") + '.</p><p class="kh-save" id="khSave" role="status"></p></section>';
  }
  function dayHtml(i) {
    var d = DAYS[shown], x = tally([d]), m = Math.round(seconds(d.date) / 60);
    return '<section class="profile-card" id="khDay"><div class="kh-nav"><button type="button" data-day="-1" aria-label="Ngày trước"' + (shown ? "" : " disabled") + ">‹</button><h2>" + (shown === i ? "Hôm nay, " + DOW[d.k].toLowerCase() : DOW[d.k]) + " " + short(d.date) + '</h2><button type="button" data-day="1" aria-label="Ngày sau"' + (shown < DAYS.length - 1 ? "" : " disabled") + ">›</button></div>" +
      '<p class="kh-sub">Xong ' + x.done + "/" + x.all + " việc" + (d.min ? (shown <= i ? ". Đã học " + m + "/" + d.min + " phút" : ". Khoảng " + d.min + " phút") : "") + (shown === i ? "" : ' · <button type="button" class="rank-link" data-day="0">Về hôm nay</button>') + "</p>" +
      '<ul class="kh-list">' + d.tasks.map(function (t) { return row(t); }).join("") + "</ul></section>";
  }
  function lateTasks(i) {
    var out = [];
    DAYS.slice(0, Math.max(0, Math.min(i, DAYS.length))).forEach(function (d) {
      // Bài hôm nay của ngày đã qua thì không làm bù được.
      d.tasks.forEach(function (t) { var s = state(t); if (!s.done && !s.skip && !(t.auto && t.auto[0] === "today")) out.push(t); });
    });
    return out;
  }
  function lateHtml(i) {
    var list = lateTasks(i);
    if (!list.length) return "";
    return '<section class="profile-card"><details data-keep="late"><summary><h2>Còn ' + list.length + " việc từ những ngày trước</h2></summary>" +
      '<ul class="kh-list">' + list.reverse().map(function (t) { return row(t, true); }).join("") + '</ul><button type="button" class="btn btn-ghost" data-skipall>Bỏ qua tất cả</button></details></section>';
  }
  function checksHtml() {
    if (CHECKS.every(function (c) { return checkState(c).done; })) return "";
    return '<section class="profile-card"><h2>Việc cần làm sớm</h2><ul class="kh-list">' + CHECKS.map(function (c) {
      var s = checkState(c), late = !s.done && c[2] < iso(new Date());
      return '<li class="kh-task' + (s.done ? " done" : "") + '"><label><input type="checkbox" data-t="' + c[0] + '"' + (s.done ? " checked" : "") + (s.own ? " disabled" : "") + "><span>" + esc(c[1]) + '<small class="' + (late ? "late" : "") + '">' + (late ? "Quá hạn " : "Trước hết ngày ") + short(c[2]) + "</small></span></label>" + (c[3] ? '<a href="' + c[3] + '">Mở</a>' : "") + "</li>";
    }).join("") + "</ul></section>";
  }
  function weeksHtml(i) {
    return '<section class="profile-card"><h2>Cả lộ trình</h2><div class="kh-weeks">' + WEEKS.map(function (name, w) {
      var days = DAYS.slice(w * 7, w * 7 + 7), x = tally(days), on = openWeek === w;
      return '<div class="kh-week' + (DAYS[i] && DAYS[i].w === w ? " now" : "") + '"><button type="button" data-week="' + w + '" aria-expanded="' + on + '"><span><b>Tuần ' + (w + 1) + "</b> " + short(days[0].date) + " đến " + short(days[6].date) + "</span><strong>" + name + "</strong>" + bar(x) + "<em>" + x.done + "/" + x.all + "</em></button>" +
        (on ? '<div class="kh-days">' + days.map(function (d) { var y = tally([d]); return '<button type="button" data-goto="' + d.i + '" class="' + (y.all && y.done === y.all ? "full" : "") + (d.i === shown ? " on" : "") + '"><b>' + ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][d.k] + "</b><span>" + short(d.date) + "</span><small>" + y.done + "/" + y.all + "</small></button>"; }).join("") + "</div>" : "") + "</div>";
    }).join("") + "</div></section>";
  }
  function mocksHtml() {
    return '<section class="profile-card" id="thi-thu"><h2>Thi thử</h2><p class="kh-sub">Làm đề trên web thì điểm tự hiện. Đề khác thì bạn tự nhập số câu đúng.</p>' + MOCKS.map(function (m) {
      var r = mockOf(m[0]) || {}, has = r.nt && r.dt, need = m[2] / 32;
      function part(name, a, b) { return has ? '<span class="' + (a / b >= need ? "ok" : "low") + '">' + name + " " + a + "/" + b + (a / b >= need ? ", đạt" : ", chưa đạt") + "</span>" : ""; }
      return '<details class="kh-mock" data-keep="m' + m[0] + '"><summary><b>Lần ' + m[0] + " · " + short(m[1]) + "</b>" + (has ? part("Nghe", r.n, r.nt) + part("Đọc", r.d, r.dt) : "<span>Cần " + m[2] + "/32 mỗi phần</span>") + "</summary>" +
        (has && (r.n / r.nt < need || r.d / r.dt < need) ? "<p>" + m[3] + ".</p>" : "") +
        '<form data-mock="' + m[0] + '">' + [["n", "Nghe"], ["d", "Đọc"]].map(function (f) {
          var ro = r.web ? " readonly" : "";
          return "<fieldset><legend>" + f[1] + '</legend><label>Đúng <input type="number" inputmode="numeric" min="0" max="100" name="' + f[0] + '" value="' + (r[f[0]] == null ? "" : r[f[0]]) + '" required' + ro + '></label><label>trên <input type="number" inputmode="numeric" min="1" max="100" name="' + f[0] + 't" value="' + (r[f[0] + "t"] || 32) + '" required' + ro + "></label></fieldset>";
        }).join("") + '<label class="kh-note">Câu sai và lý do<textarea name="g" rows="3" maxlength="2000" placeholder="Ví dụ: câu 12, không biết từ 推迟">' + esc(r.g || "") + '</textarea></label><p class="kh-err" role="alert"></p><button class="btn btn-primary">Lưu</button></form></details>';
    }).join("") + "</section>";
  }
  function essaysHtml() {
    return '<section class="profile-card" id="bai-van"><h2>Bài văn 80 chữ</h2><ul class="kh-essays">' + ESSAYS.map(function (e) {
      var r = part("w")[e[0]] || {}, n = count(r.x), slow = e[3] && r.ok && r.s > e[3] * 60;
      return '<li><a href="#viet-' + e[0] + '"><span><b>' + esc(e[2]) + "</b><small>Tuần " + (e[1] + 1) + (e[3] ? ", trong " + e[3] + " phút" : ", chưa tính giờ") + '</small></span><em class="' + (r.ok ? (slow ? "low" : "ok") : "") + '">' + (r.x ? n + " chữ, " + clock(r.s) + (r.ok ? "" : ", đang viết") : "Chưa viết") + "</em></a></li>";
    }).join("") + "</ul></section>";
  }
  var HOW = '<section class="profile-card"><details data-keep="how"><summary><h2>Cách học nhắc nhanh</h2></summary><ul class="kh-how">' +
    "<li><b>Bài khóa 1:</b> nghe rồi gõ, không nhìn chữ.</li><li><b>Bài khóa 2:</b> nhìn nghĩa tiếng Việt, gõ lại tiếng Trung, so với bài gốc.</li><li><b>Bài khóa 3:</b> nghe 2 lần, đóng lại, gõ tóm tắt.</li><li><b>Bài khóa 4:</b> gõ thành chuyện của bạn, hướng về đề văn trong tuần nếu được.</li>" +
    "<li><b>Bài văn mẫu mỗi ngày:</b> nghe cả bài một lượt, đọc to theo, chép 2 câu hay để dùng lại. Đọc xong bấm “Đã đọc xong”.</li><li><b>Điền đoạn văn:</b> tìm từ nối và dấu câu trước, làm trong 3 phút rồi mới xem giải thích.</li><li><b>Bài văn tự viết:</b> tự gõ xong, nhờ AI sửa, rồi mới xem bài mẫu. Gõ bằng máy tính.</li><li><b>Dễ chọn nhầm chữ:</b> 的/得/地, 在/再, 做/作, 他/她/它, 已/以.</li><li><b>Ngày bận dịp Tết:</b> ít nhất Bài hôm nay và nghe 2 bài khóa.</li></ul></details></section>";

  function draw() {
    if (writer) return;
    var i = todayIndex(), a = document.activeElement, keep = a && page.contains(a) && ["data-t", "data-week", "data-day", "data-goto"].map(function (k) { return a.hasAttribute(k) ? "[" + k + '="' + a.getAttribute(k) + '"]' : ""; }).join("");
    // Đang gõ dở điểm thi thử thì không vẽ lại, kẻo mất chữ.
    if (a && a.closest && a.closest("form[data-mock]") && page.contains(a)) return;
    if (shown == null) { shown = Math.max(0, Math.min(i, DAYS.length - 1)); openWeek = DAYS[shown].w; }
    page.innerHTML = headHtml(i) + dayHtml(i) + lateHtml(i) + checksHtml() + weeksHtml(i) + mocksHtml() + essaysHtml() + HOW;
    page.querySelectorAll("details[data-keep]").forEach(function (d) { d.open = !!opened[d.dataset.keep]; d.addEventListener("toggle", function () { opened[d.dataset.keep] = d.open; }); });
    if (keep) { var f = page.querySelector(keep); if (f) f.focus({ preventScroll: true }); }
  }
  function status(text, bad) { var s = document.getElementById("khSave"); if (s) { s.textContent = text; s.classList.toggle("bad", !!bad); } }
  function save(change) {
    var p = api().save(change), waiting = setTimeout(function () { status("Đang lưu, kiểm tra mạng nếu lâu…"); }, 2500);
    if (!writer) draw();
    return p.then(function () { clearTimeout(waiting); status(""); return true; }, function (e) {
      clearTimeout(waiting); console.warn("Không lưu được kế hoạch:", e);
      if (!writer) draw();
      status("Chưa lưu được, hãy thử lại.", true);
      return false;
    });
  }

  page && page.addEventListener("change", function (e) {
    var id = e.target.getAttribute("data-t");
    if (id) { var c = {}; c["t." + id] = e.target.checked ? Date.now() : null; save(c); }
  });
  page && page.addEventListener("click", function (e) {
    var b = e.target.closest("button"), c = {}, i = todayIndex();
    if (!b) return;
    if (b.dataset.skip) { c["t." + b.dataset.skip] = 0; save(c); }
    else if (b.hasAttribute("data-skipall")) {
      var list = lateTasks(i);
      if (!confirm("Bỏ qua " + list.length + " việc cũ? Các việc này sẽ không tính vào tiến độ nữa.")) return;
      list.forEach(function (t) { c["t." + t.id] = 0; }); save(c);
    } else if (b.dataset.day) { shown = b.dataset.day === "0" ? Math.max(0, Math.min(i, DAYS.length - 1)) : Math.max(0, Math.min(DAYS.length - 1, shown + Number(b.dataset.day))); draw(); }
    else if (b.dataset.week) { openWeek = openWeek === Number(b.dataset.week) ? null : Number(b.dataset.week); draw(); }
    else if (b.dataset.goto) { shown = Number(b.dataset.goto); draw(); document.getElementById("khDay").scrollIntoView({ block: "start", behavior: "smooth" }); }
  });
  page && page.addEventListener("submit", function (e) {
    var f = e.target, n = f.dataset.mock, c = {}, v = {};
    if (!n) return;
    e.preventDefault();
    ["n", "nt", "d", "dt"].forEach(function (k) { v[k] = Number(f.elements[k].value); });
    if (v.n > v.nt || v.d > v.dt) { f.querySelector(".kh-err").textContent = "Số câu đúng không thể nhiều hơn tổng số câu."; return; }
    v.g = f.elements.g.value.trim();
    if (f.elements.n.readOnly) v = { g: v.g }; // điểm lấy từ bài làm trên web
    c["m." + n] = v;
    if (document.activeElement) document.activeElement.blur();
    save(c);
  });

  /* ---------- Viết bài ---------- */
  function openWriter(id) {
    var e = ESSAYS.filter(function (x) { return x[0] === id; })[0], r = part("w")[id] || {}, secs = r.s || 0, ok = r.ok || 0, saved = r.x || "", typed = 0, timer, pending;
    if (!e) { location.hash = ""; return; }
    page.innerHTML = '<section class="profile-card kh-write"><a class="rank-link" href="#bai-van">‹ Kế hoạch</a><h1>' + esc(e[2]) + '</h1><p id="khTopic" class="hanzi" lang="zh-CN"></p><ol id="khPlan"></ol>' +
      '<label class="kh-label" for="khText">Bài của bạn</label><textarea id="khText" lang="zh-CN" rows="9" maxlength="3000" spellcheck="false" placeholder="Gõ chữ đầu tiên là đồng hồ bắt đầu chạy"></textarea>' +
      '<p class="kh-meter"><b id="khCount"></b><b id="khClock"></b></p><p class="kh-save" id="khSave" role="status"></p>' +
      '<div class="kh-btns"><button type="button" class="btn btn-primary" id="khDone"></button><button type="button" class="btn btn-ghost" id="khAi">Nhờ AI sửa</button><a class="btn btn-ghost" id="khModel" href="hsk4-2/index.html#/mock-exam/essay/' + id + '">Xem bài mẫu</a></div><p class="kh-sub" id="khHint"></p></section>';
    var box = document.getElementById("khText"), done = document.getElementById("khDone");
    box.value = saved;
    function paint() {
      var n = count(box.value);
      document.getElementById("khCount").textContent = n + "/80 chữ";
      document.getElementById("khCount").className = n >= 80 ? "ok" : "";
      document.getElementById("khClock").textContent = clock(secs) + (e[3] ? " / " + e[3] + ":00" : "");
      document.getElementById("khClock").className = e[3] && secs > e[3] * 60 ? "low" : "";
      done.textContent = ok ? "Viết tiếp" : "Xong bài này"; done.disabled = !ok && n < 80;
      document.getElementById("khAi").disabled = n < 10;
      document.getElementById("khModel").hidden = !ok;
      document.getElementById("khHint").textContent = ok ? "Đã xong. Bạn vẫn sửa bài được, đồng hồ không chạy nữa." : n < 80 ? "Đủ 80 chữ thì bấm Xong được. Bài mẫu hiện sau khi bạn viết xong." : "";
    }
    function store(force) {
      clearTimeout(pending); pending = null;
      if (!force && box.value === saved) return Promise.resolve(true);
      var x = box.value, c = {};
      c["w." + id] = { x: x, s: Math.round(secs), ok: ok };
      return save(c).then(function (good) { if (good) saved = x; return good; });
    }
    box.addEventListener("input", function () { typed = Date.now(); paint(); clearTimeout(pending); pending = setTimeout(store, 4000); });
    timer = setInterval(function () { // nghỉ tay quá 2 phút hoặc rời trang thì đồng hồ dừng
      if (ok || document.hidden || !typed || Date.now() - typed > 120000) return;
      secs++; paint();
    }, 1000);
    done.onclick = function () { ok = ok ? 0 : Date.now(); typed = 0; paint(); store(true); if (!ok) box.focus(); };
    document.getElementById("khAi").onclick = function () {
      store().then(function (good) {
        if (!good) return;
        try { sessionStorage.setItem("hsk_ai_ask", "Hãy sửa bài viết HSK4 của mình. Chỉ ra từng lỗi ngữ pháp, dùng từ, chọn nhầm chữ, giải thích ngắn bằng tiếng Việt, rồi đưa bản đã sửa.\nĐề: " + (document.getElementById("khTopic").textContent || e[2]) + "\nBài viết:\n" + box.value.trim()); } catch (err) { /* trình duyệt chặn lưu */ }
        location.href = "hsk4-2/index.html#/mock-exam/essay";
      });
    };
    writer = { flush: store, close: function () { clearInterval(timer); var p = store(); writer = null; return p; } };
    paint();
    essayData = essayData || fetch("assets/essays.json", { cache: "no-store" }).then(function (x) { if (!x.ok) throw new Error(x.status); return x.json(); });
    essayData.then(function (list) {
      var x = list.filter(function (y) { return y.id === id; })[0], t = document.getElementById("khTopic");
      if (!x || !t) return;
      t.textContent = x.cn;
      document.getElementById("khPlan").innerHTML = x.d.map(function (d, k) { return "<li><b>" + ["Mở", "Thân", "Kết"][k] + ":</b> " + esc(d) + "</li>"; }).join("");
    }, function () { essayData = null; });
    window.scrollTo(0, 0);
  }
  function route(e) {
    if (!api() || !ready) return;
    var id = (location.hash.match(/^#viet-(\d+)$/) || [])[1];
    if (writer) writer.close();
    if (id) { openWriter(Number(id)); return; }
    draw();
    var to = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (to) to.scrollIntoView({ block: "start" }); else if (e) window.scrollTo(0, 0);
  }

  /* ---------- Khởi động ---------- */
  var ready = false;
  function message(text) { page.innerHTML = '<p class="rank-msg">' + text + "</p>"; }
  function refresh() {
    if (card) { drawCard(); return; }
    if (!api()) return;
    if (!ready) { ready = true; route(); } else draw();
  }
  window.addEventListener("hsk:cloud-synced", refresh);
  window.addEventListener("hsk:plan", refresh);
  window.addEventListener("hsk:auth-changed", function (e) { if (card) { if (!e.detail.user) card.hidden = true; } else if (e.detail.user && !api()) message("Trang này chưa mở cho tài khoản của bạn."); });
  if (page) {
    window.addEventListener("hashchange", route);
    document.addEventListener("visibilitychange", function () { if (document.hidden && writer) writer.flush(); else if (!document.hidden && ready) draw(); });
    window.addEventListener("pagehide", function () { if (writer) writer.flush(); });
    setTimeout(function () { if (!ready && api()) message("Chưa tải được dữ liệu. Kiểm tra mạng rồi tải lại trang."); }, 12000);
  }
})();
