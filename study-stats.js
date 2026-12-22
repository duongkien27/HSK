/* Thống kê thời gian học (heatmap kiểu GitHub) + mục tiêu ôn thi (ngày thi,
   điểm mục tiêu) hiển thị trên trang chủ cho người đã đăng nhập.

   Thời gian học: đếm bằng "nhịp" (heartbeat) mỗi 15s trong khi tab đang hiển
   thị và người dùng còn tương tác (chuột/bàn phím/chạm/cuộn) trong 90s gần
   nhất — tránh tính thời gian khi mở tab rồi bỏ đó không dùng. Lưu theo từng
   ngày (giây, làm tròn số nguyên — không giữ thập phân) vào localStorage,
   đồng bộ lên Firestore qua firebase-sync.js bằng increment() cộng dồn theo
   ngày.

   Mục tiêu ôn thi: cấp độ + ngày thi (chọn từ các đợt thi HSK quốc tế do CTI
   công bố cho năm 2027) + điểm mục tiêu, lưu localStorage, đồng bộ tương tự.
   Chỉ hiển thị banner khi đã đăng nhập (để có thể đồng bộ giữa thiết bị) và
   đã từng đặt mục tiêu. */
(function () {
  "use strict";

  var TIME_KEY = "hsk_study_time_v1";
  var GOAL_KEY = "hsk_exam_goal_v1";
  var STREAK_KEY = "hsk_streak_v1";
  var GOAL_ICON_SVG = '<svg class="icon-ui" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9.5" opacity="0.3"/><circle cx="12" cy="12" r="6" opacity="0.55"/><circle cx="12" cy="12" r="2.5"/></svg>';
  var HEARTBEAT_MS = 15000;
  var IDLE_LIMIT_MS = 90000;
  var KEEP_DAYS = 380; // chỉ giữ ~1 năm gần nhất, tránh dữ liệu phình to mãi

  // Các đợt thi HSK quốc tế (giấy + trên máy, CTI công bố cho năm 2027).
  var EXAM_DATES_2027 = [
    "2027-01-09", "2027-03-14", "2027-04-10", "2027-05-16", "2027-06-26",
    "2027-07-18", "2027-08-21", "2027-09-12", "2027-10-16", "2027-11-07", "2027-12-11"
  ];
  var LEVELS = ["1", "2", "3", "4"];

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }

  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function dateKey(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function parseISODate(iso) {
    var parts = iso.split("-");
    return new Date(+parts[0], +parts[1] - 1, +parts[2]);
  }
  function formatVN(iso) {
    var parts = iso.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  // ---------- Heartbeat đếm thời gian học ----------
  // Trước đây chỉ ghi mỗi 15s một lần (tickHeartbeat cộng nguyên HEARTBEAT_MS),
  // nên một lượt ghé trang ngắn hơn 15s (rất hay gặp — mở bài học xem qua rồi
  // chuyển trang/đóng tab ngay) không bao giờ được ghi lại, coi như mất trắng.
  // Giờ đếm bằng khoảng thời gian thực đã trôi qua kể từ lần ghi gần nhất
  // (lastFlushAt), và chủ động ghi nốt ngay khi tab bị ẩn hoặc trang sắp đóng
  // (visibilitychange/pagehide), không đợi tới nhịp 15s kế tiếp.
  var lastActivityAt = Date.now();
  var lastFlushAt = Date.now();
  ["mousemove", "keydown", "touchstart", "scroll", "click"].forEach(function (evt) {
    window.addEventListener(evt, function () { lastActivityAt = Date.now(); }, { passive: true });
  });

  function pruneOldDays(map) {
    var cutoff = startOfDay(new Date());
    cutoff.setDate(cutoff.getDate() - KEEP_DAYS);
    Object.keys(map).forEach(function (k) {
      if (parseISODate(k) < cutoff) delete map[k];
    });
    return map;
  }

  function flushElapsed(evenIfHidden) {
    var now = Date.now();
    var elapsedMs = now - lastFlushAt;
    lastFlushAt = now;
    if (elapsedMs <= 0) return;
    if (!evenIfHidden && document.hidden) return;
    if (now - lastActivityAt > IDLE_LIMIT_MS) return;
    // Chặn cộng khống nếu máy ngủ/tab bị treo lâu rồi mới quay lại chạy tiếp.
    var seconds = Math.min(elapsedMs, HEARTBEAT_MS * 1.5) / 1000;
    var map = readJSON(TIME_KEY) || {};
    var key = dateKey(new Date());
    // Làm tròn số nguyên (giây) — tránh cộng dồn ra số thập phân dài vô tận
    // qua hàng trăm/ngàn lần ghi mỗi ngày (sai số dấu phẩy động).
    map[key] = Math.round((map[key] || 0) + seconds);
    writeJSON(TIME_KEY, pruneOldDays(map));
    window.dispatchEvent(new CustomEvent("hsk:study-time-updated"));
  }
  setInterval(function () { flushElapsed(false); }, HEARTBEAT_MS);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) flushElapsed(true);
    else lastFlushAt = Date.now(); // quay lại tab: bắt đầu đếm mới, không tính thời gian đã ẩn
  });
  window.addEventListener("pagehide", function () { flushElapsed(true); });

  function todaySeconds(map) { return (map && map[dateKey(new Date())]) || 0; }

  // Làm tròn xuống phút khiến các lượt học ngắn (vài chục giây) hiện "0 phút",
  // trông như bị mất dữ liệu dù thực ra đã ghi lại đúng. Hiện "<1 phút" khi có
  // ghi nhận nhưng chưa đủ tròn 1 phút, để người dùng thấy rõ là có tính.
  function formatMinutes(sec) {
    if (!sec) return "0 phút";
    var m = Math.round(sec / 60);
    return m < 1 ? "<1 phút" : m + " phút";
  }

  // ---------- Heatmap ----------
  function levelForSeconds(sec) {
    if (!sec) return 0;
    if (sec < 10 * 60) return 1;
    if (sec < 30 * 60) return 2;
    if (sec < 60 * 60) return 3;
    return 4;
  }

  function computeStats(map) {
    var days = Object.keys(map).filter(function (k) { return map[k] > 0; });
    var totalSeconds = days.reduce(function (sum, k) { return sum + map[k]; }, 0);
    var sorted = days.slice().sort();
    var maxStreak = 0, cur = 0, prevDate = null;
    sorted.forEach(function (k) {
      var d = parseISODate(k);
      if (prevDate) {
        var diff = Math.round((d - prevDate) / 86400000);
        cur = diff === 1 ? cur + 1 : 1;
      } else {
        cur = 1;
      }
      if (cur > maxStreak) maxStreak = cur;
      prevDate = d;
    });
    return { activeDays: days.length, totalSeconds: totalSeconds, maxStreak: maxStreak };
  }

  function formatHours(totalSeconds) {
    var h = totalSeconds / 3600;
    if (h < 1) return formatMinutes(totalSeconds);
    return (Math.round(h * 10) / 10) + " giờ";
  }

  function buildHeatmapGrid(map) {
    var today = startOfDay(new Date());
    var totalDays = 371; // 53 tuần
    var start = new Date(today);
    start.setDate(start.getDate() - (totalDays - 1));
    // Lùi về Chủ nhật gần nhất để các cột thẳng hàng theo tuần.
    start.setDate(start.getDate() - start.getDay());

    var weeks = [];
    var cursor = new Date(start);
    var monthLabels = [];
    var lastMonth = -1;
    while (cursor <= today) {
      var week = [];
      for (var i = 0; i < 7; i++) {
        var inRange = cursor >= start && cursor <= today;
        var key = dateKey(cursor);
        var sec = inRange ? (map[key] || 0) : null;
        week.push({ key: key, sec: sec, future: cursor > today });
        if (i === 0) {
          var m = cursor.getMonth();
          if (m !== lastMonth) { monthLabels.push("T" + (m + 1)); lastMonth = m; }
          else monthLabels.push("");
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(week);
    }
    return { weeks: weeks, monthLabels: monthLabels };
  }

  // Tách riêng để có thể cập nhật lại CHỈ phần tóm tắt (today/tổng/streak)
  // mà không phải vẽ lại cả lưới heatmap (371 ô) — dùng khi heartbeat tick
  // mỗi 15s chỉ cần cập nhật số liệu, không cần vẽ lại lưới/cuộn lại vị trí.
  // Luôn tính "today" và "tổng" từ CÙNG một map tại CÙNG một thời điểm, để
  // hai số này không bao giờ lệch nhau (vd. tổng < today do today vừa được
  // cập nhật fresh hơn còn tổng vẫn giữ số liệu cũ từ lần tính trước đó).
  // Streak hiện tại (hsk_streak_v1, tính riêng bởi streak.js — tự reset về 1
  // nếu một thiết bị có dữ liệu cũ/thiếu chạy trước, rồi có thể bị đẩy nhầm
  // lên cloud đè mất số đúng, xem firebase-sync.js/mergeStreak) có thể lệch
  // THẤP HƠN chuỗi dài nhất tính từ lịch sử học thực tế (maxStreak — không
  // bao giờ sai vì tính lại từ đầu mỗi lần, không qua cơ chế đồng bộ dễ lỗi
  // ở trên). Khi lệch, cho người dùng một nút để "khôi phục" streak hiện tại
  // về đúng bằng maxStreak (giữ nguyên lastDate đang có, vì chuỗi đang chạy
  // tới hôm nay/hôm qua mới đáng tin, chỉ SỐ ĐẾM mới bị sai).
  function currentStreakGap(stats) {
    var cur = readJSON(STREAK_KEY);
    var curCount = (cur && cur.count) || 0;
    return stats.maxStreak > curCount ? { cur: cur, maxStreak: stats.maxStreak } : null;
  }

  // Trả về true nếu có sửa (và đã ghi lên localStorage — firebase-sync.js tự
  // bắt được thay đổi này và đẩy lên cloud như mọi lần ghi STREAK_KEY khác).
  function repairStreak(maxStreak) {
    var cur = readJSON(STREAK_KEY);
    var curCount = (cur && cur.count) || 0;
    if (maxStreak <= curCount) return false;
    writeJSON(STREAK_KEY, { count: maxStreak, lastDate: (cur && cur.lastDate) || dateKey(new Date()) });
    return true;
  }

  function renderSummaryHTML(map) {
    var stats = computeStats(map);
    var todaySec = todaySeconds(map);
    var gap = currentStreakGap(stats);
    var fixHtml = gap
      ? ' <button type="button" class="streak-fix-btn" id="streakFixBtn" data-max-streak="' + stats.maxStreak + '" title="Streak hiện tại đang thấp hơn chuỗi dài nhất do một lần đồng bộ lỗi trước đây — bấm để khôi phục đúng số">🔧 Sửa lại streak</button>'
      : '';
    return (
      '<div class="study-stats-today">Hôm nay đã học <strong>' + formatMinutes(todaySec) + '</strong></div>' +
      '<div class="study-stats-total">' + formatHours(stats.totalSeconds) + ' học trong 1 năm qua</div>' +
      '<div class="study-stats-meta">' +
        '<span>Tổng số ngày học: <strong>' + stats.activeDays + '</strong></span>' +
        '<span>Chuỗi dài nhất: <strong>' + stats.maxStreak + '</strong> ngày' + fixHtml + '</span>' +
      '</div>'
    );
  }

  function renderHeatmapHTML(map) {
    var grid = buildHeatmapGrid(map);
    var monthsHtml = grid.monthLabels.map(function (m) {
      return '<span class="hm-month">' + (m || "") + "</span>";
    }).join("");
    var colsHtml = grid.weeks.map(function (week) {
      var cellsHtml = week.map(function (day) {
        if (day.future) return '<span class="hm-cell hm-empty"></span>';
        var lvl = levelForSeconds(day.sec);
        var title = day.key + ": " + (day.sec ? formatHours(day.sec) : "không học");
        return '<span class="hm-cell l' + lvl + '" title="' + title + '"></span>';
      }).join("");
      return '<span class="hm-col">' + cellsHtml + "</span>";
    }).join("");

    return (
      '<div class="study-stats-summary">' + renderSummaryHTML(map) + '</div>' +
      '<div class="study-heatmap-wrap">' +
        '<div class="hm-months">' + monthsHtml + '</div>' +
        '<div class="hm-grid">' + colsHtml + '</div>' +
      '</div>' +
      '<div class="study-heatmap-legend">Ít <span class="hm-cell l0"></span><span class="hm-cell l1"></span><span class="hm-cell l2"></span><span class="hm-cell l3"></span><span class="hm-cell l4"></span> Nhiều</div>'
    );
  }

  // Trang cá nhân (profile.html) luôn ở thư mục gốc; các trang bài học nằm
  // trong thư mục con (hsk1/, hsk2/...) nên cần thêm "../" vào đường dẫn. Gắn
  // kèm "from" để nút back ở trang cá nhân quay lại đúng trang đã mở nó.
  function profileHref() {
    var m = window.location.pathname.match(/\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//);
    return (m ? "../" : "") + "profile.html" + (m ? "?from=" + m[1] : "");
  }

  // ---------- Mục tiêu ôn thi (banner trang chủ) ----------
  function ensureGoalModal() {
    if (document.getElementById("examGoalModal")) return;
    var levelOptions = LEVELS.map(function (lv) {
      return '<option value="' + lv + '">HSK ' + lv + '</option>';
    }).join("");
    var dateOptions = EXAM_DATES_2027.map(function (iso) {
      return '<option value="' + iso + '">' + formatVN(iso) + "</option>";
    }).join("");
    var html =
      '<div class="modal-overlay" id="examGoalModal" onclick="if(event.target===this) this.classList.remove(\'show\')">' +
        '<div class="modal exam-goal-modal">' +
          '<div class="flashcard-header">' +
            '<span>Đặt mục tiêu ôn thi</span>' +
            '<button type="button" class="icon-btn" id="examGoalCloseBtn">✕</button>' +
          '</div>' +
          '<form id="examGoalForm" class="exam-goal-form">' +
            '<label>Cấp độ dự thi' +
              '<select name="level" id="examGoalLevel">' + levelOptions + '</select>' +
            '</label>' +
            '<label>Ngày dự thi <span class="exam-goal-hint">(các đợt thi HSK quốc tế năm 2027)</span>' +
              '<select name="examDate" id="examGoalDate">' + dateOptions + '</select>' +
            '</label>' +
            '<label>Điểm mục tiêu' +
              '<input type="number" name="targetScore" id="examGoalScore" min="0" max="300" placeholder="VD: 210">' +
            '</label>' +
            '<div class="exam-goal-actions">' +
              '<button type="button" class="btn btn-ghost" id="examGoalClearBtn">Xoá mục tiêu</button>' +
              '<button type="submit" class="btn">Lưu mục tiêu</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';
    document.body.insertAdjacentHTML("beforeend", html);
    document.getElementById("examGoalCloseBtn").addEventListener("click", closeGoalModal);
    document.getElementById("examGoalClearBtn").addEventListener("click", function () {
      try { localStorage.removeItem(GOAL_KEY); } catch (e) { /* storage unavailable */ }
      closeGoalModal();
      renderExamBanner();
      window.dispatchEvent(new CustomEvent("hsk:exam-goal-changed"));
    });
    document.getElementById("examGoalForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var level = document.getElementById("examGoalLevel").value;
      var examDate = document.getElementById("examGoalDate").value;
      var scoreVal = document.getElementById("examGoalScore").value;
      writeJSON(GOAL_KEY, {
        level: level,
        examDate: examDate,
        targetScore: scoreVal === "" ? null : Number(scoreVal),
      });
      closeGoalModal();
      renderExamBanner();
      window.dispatchEvent(new CustomEvent("hsk:exam-goal-changed"));
    });
  }

  function closeGoalModal() {
    var modal = document.getElementById("examGoalModal");
    if (modal) modal.classList.remove("show");
  }

  function openGoalModal() {
    ensureGoalModal();
    var goal = readJSON(GOAL_KEY);
    if (goal) {
      document.getElementById("examGoalLevel").value = goal.level || "4";
      document.getElementById("examGoalDate").value = goal.examDate || EXAM_DATES_2027[0];
      document.getElementById("examGoalScore").value = goal.targetScore == null ? "" : goal.targetScore;
    }
    document.getElementById("examGoalModal").classList.add("show");
  }

  function daysUntil(iso) {
    var target = startOfDay(parseISODate(iso));
    var today = startOfDay(new Date());
    return Math.round((target - today) / 86400000);
  }

  function renderExamBanner() {
    var host = document.querySelector(".home-hero-inner");
    if (!host) return; // chỉ hiện ở trang chủ
    var existing = document.getElementById("examGoalBanner");
    if (existing) existing.remove();

    var user = window.__hskAuthUser;
    if (!user) return; // chỉ cho người đã đăng nhập (để đồng bộ được giữa thiết bị)

    var goal = readJSON(GOAL_KEY);
    var name = (user.displayName || user.email || "").split(" ")[0] || "bạn";
    var banner = document.createElement("div");
    banner.id = "examGoalBanner";
    banner.className = "exam-goal-banner";

    var detailLink = '<a class="exam-goal-detail-link" href="' + profileHref() + '">Xem thống kê đầy đủ →</a>';

    if (!goal) {
      banner.innerHTML =
        '<div class="exam-goal-greeting">Xin chào, ' + name + '!</div>' +
        '<button type="button" class="btn btn-hero-ghost exam-goal-cta">' + GOAL_ICON_SVG + ' Đặt mục tiêu ôn thi</button>' +
        detailLink;
      banner.querySelector(".exam-goal-cta").addEventListener("click", openGoalModal);
    } else {
      var remain = daysUntil(goal.examDate);
      var remainHtml = remain < 0
        ? '<strong>Đã thi xong</strong>'
        : '<strong>' + remain + '</strong> ngày';
      banner.innerHTML =
        '<div class="exam-goal-greeting">Xin chào, ' + name + '!</div>' +
        '<div class="exam-goal-stats">' +
          '<div class="exam-goal-stat"><span class="exam-goal-label">' + GOAL_ICON_SVG + ' Tới kỳ thi HSK ' + (goal.level || "?") + '</span>' + remainHtml + '</div>' +
          '<div class="exam-goal-stat"><span class="exam-goal-label">Ngày dự thi</span>' +
            '<strong>' + formatVN(goal.examDate) + '</strong> <button type="button" class="exam-goal-edit" title="Sửa">Sửa</button></div>' +
          '<div class="exam-goal-stat"><span class="exam-goal-label">Điểm mục tiêu</span>' +
            '<strong>' + (goal.targetScore == null ? "—" : goal.targetScore) + '</strong> <button type="button" class="exam-goal-edit" title="Sửa">Sửa</button></div>' +
        '</div>' +
        detailLink;
      banner.querySelectorAll(".exam-goal-edit").forEach(function (btn) {
        btn.addEventListener("click", openGoalModal);
      });
    }
    // Chèn ngay sau dòng topline (streak + avatar/đăng nhập) nếu có, để dòng
    // đó luôn ở trên cùng; nếu không có (trang khác dùng lại host này — hiện
    // tại chỉ trang chủ có) thì chèn lên đầu như trước.
    var topline = host.querySelector(".home-hero-topline");
    if (topline) topline.insertAdjacentElement("afterend", banner);
    else host.insertBefore(banner, host.firstChild);
  }

  // Trang chủ: khi ĐÃ đăng nhập, streak + avatar nằm chung ở dòng topline trên
  // cùng (cạnh banner mục tiêu ôn thi). Khi CHƯA đăng nhập, không có banner gì
  // ở đó để "đi kèm" — nút đăng nhập chuyển vào CÙNG HÀNG với "Xem các chức
  // năng chính"/"Báo lỗi" (.home-hero-actions), còn streak xuống dòng riêng
  // bên dưới, căn giữa (#homeHeroLoggedOut). Chỉ sắp xếp lại DOM thuần tuý
  // (không phụ thuộc dữ liệu/cloud), nên chạy NGAY mỗi khi đổi trạng thái
  // đăng nhập, không cần đợi gì thêm.
  function arrangeHeroLoginArea() {
    var topline = document.querySelector(".home-hero-topline");
    var actionsRow = document.querySelector(".home-hero-actions");
    var loggedOutArea = document.getElementById("homeHeroLoggedOut");
    if (!topline || !actionsRow || !loggedOutArea) return; // chỉ áp dụng ở trang chủ
    var streakBadge = document.getElementById("streakBadge");
    var authSlot = document.querySelector(".auth-slot");
    if (window.__hskAuthUser) {
      if (streakBadge) topline.appendChild(streakBadge);
      if (authSlot) topline.appendChild(authSlot);
      // .auth-dropdown (menu "Trang cá nhân"/"Đăng xuất") không còn nằm
      // trong .auth-slot — nó được firebase-sync.js gắn thẳng vào host của
      // streakBadge TẠI THỜI ĐIỂM đăng nhập, mà lúc đó (vừa đăng nhập, chưa
      // kịp chạy xong hàm này) host vẫn đang là #homeHeroLoggedOut (vị trí
      // lúc CHƯA đăng nhập). Nếu không dời nó theo cùng ở đây, dropdown sẽ
      // bị bỏ lại chỗ cũ, định vị sai hẳn so với avatar vừa chuyển vào
      // topline — chuyển nó theo authSlot để luôn cùng chỗ.
      var dropdown = document.querySelector(".auth-dropdown");
      if (dropdown) topline.appendChild(dropdown);
    } else {
      if (authSlot) actionsRow.appendChild(authSlot);
      if (streakBadge) loggedOutArea.appendChild(streakBadge);
    }
  }

  // hsk:auth-changed bắn ra TRƯỚC KHI đồng bộ Firestore xong (xem firebase-
  // sync.js) — lúc ĐĂNG NHẬP không render banner ngay ở đây (sẽ hiện mục tiêu
  // ôn thi cũ/sai rồi phải sửa lại ngay sau = nhấp nháy), đợi hsk:cloud-synced
  // thay thế. Lúc ĐĂNG XUẤT thì cập nhật banner ngay (ẩn đi), không có gì
  // phải đợi. Riêng việc sắp xếp streak/nút đăng nhập thì luôn làm ngay, vì
  // không phụ thuộc dữ liệu cloud.
  window.addEventListener("hsk:auth-changed", function (e) {
    arrangeHeroLoginArea();
    if (!e.detail || !e.detail.user) renderExamBanner();
  });
  window.addEventListener("hsk:cloud-synced", renderExamBanner);

  function init() {
    // KHÔNG gọi arrangeHeroLoginArea() ở đây: window.__hskAuthUser chưa kịp
    // xác định (onAuthStateChanged chưa chạy), gọi sớm sẽ tưởng nhầm "chưa
    // đăng nhập" rồi dời streak xuống, một lát sau đăng nhập xong lại phải
    // nhảy ngược lên topline — gây giật hình. streak-badge đã có sẵn đúng vị
    // trí mặc định (topline) trong HTML; hsk:auth-changed sẽ tự sắp xếp lại
    // ngay khi biết chắc trạng thái đăng nhập (luôn bắn, kể cả khi không
    // đăng nhập), không cần gọi sớm ở đây.
    // Đợi "ready" rồi mới render lần đầu — xem ghi chú tương tự trong
    // profile.js. window.__hskReady có thể đã true trước khi tới đây.
    if (window.__hskReady) renderExamBanner();
    else window.addEventListener("hsk:ready", renderExamBanner, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Để profile.js (trang thống kê cá nhân) dùng lại, không lặp code.
  window.HSKStats = {
    TIME_KEY: TIME_KEY,
    GOAL_KEY: GOAL_KEY,
    EXAM_DATES_2027: EXAM_DATES_2027,
    readJSON: readJSON,
    computeStats: computeStats,
    renderHeatmapHTML: renderHeatmapHTML,
    renderSummaryHTML: renderSummaryHTML,
    formatHours: formatHours,
    formatVN: formatVN,
    daysUntil: daysUntil,
    todaySeconds: todaySeconds,
    formatMinutes: formatMinutes,
    openGoalModal: openGoalModal,
    repairStreak: repairStreak,
  };
})();
