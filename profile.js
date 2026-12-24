/* Trang thống kê cá nhân (profile.html): mục tiêu ôn thi đầy đủ, heatmap thời
   gian học cỡ lớn, và biểu đồ số từ đã thuộc / tổng số từ cho từng cấp độ.
   Dùng lại các hàm dữ liệu từ study-stats.js qua window.HSKStats. */
(function () {
  "use strict";

  var LEVELS = [
    { key: "hsk1_known_v1", label: "HSK1", manifest: "hsk1/data/manifest.json", badge: "badge-hsk1" },
    { key: "hsk2_known_v1", label: "HSK2", manifest: "hsk2/data/manifest.json", badge: "badge-hsk2" },
    { key: "hsk3_known_v1", label: "HSK3", manifest: "hsk3/data/manifest.json", badge: "badge-hsk3" },
    { key: "hsk4_known_v1", label: "HSK4 上", manifest: "hsk4/data/manifest.json", badge: "badge-hsk4" },
    { key: "hsk4b_known_v1", label: "HSK4 下", manifest: "hsk4-2/data/manifest.json", badge: "badge-hsk4b" },
  ];

  var MOCK_EXAM_RESULTS_KEY = "hsk_mock_exam_results_v1";

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  function formatElapsed(s) {
    var m = Math.floor(s / 60), sec = s % 60;
    return m + "p" + (sec < 10 ? "0" : "") + sec + "s";
  }

  function formatDateTime(iso) {
    var d = new Date(iso);
    return d.toLocaleDateString("vi-VN") + " " + d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  }

  function knownCount(key) {
    var map = readJSON(key);
    return map ? Object.keys(map).length : 0;
  }

  // ---------- Mục tiêu ôn thi ----------
  function renderGoalCard() {
    var host = document.getElementById("profileGoalBody");
    var stats = window.HSKStats;
    var user = window.__hskAuthUser;

    if (!user) {
      host.innerHTML =
        '<div class="profile-goal-locked">Đăng nhập ở trang chủ để đặt mục tiêu ôn thi và đồng bộ dữ liệu giữa các thiết bị.</div>';
      return;
    }

    var goal = stats.readJSON(stats.GOAL_KEY);
    if (!goal) {
      host.innerHTML =
        '<div class="profile-goal-empty">' +
          '<span>Bạn chưa đặt mục tiêu ôn thi.</span>' +
          '<button type="button" class="btn btn-primary" id="profileSetGoalBtn">Đặt mục tiêu ôn thi</button>' +
        '</div>';
      document.getElementById("profileSetGoalBtn").addEventListener("click", stats.openGoalModal);
      return;
    }

    var remain = stats.daysUntil(goal.examDate);
    var remainHtml = remain < 0 ? "Đã thi xong" : remain + " ngày";
    host.innerHTML =
      '<div class="profile-goal-stats">' +
        '<div class="profile-goal-stat"><span class="pg-label">Cấp độ dự thi</span><span class="pg-value">HSK ' + (goal.level || "?") + '</span></div>' +
        '<div class="profile-goal-stat"><span class="pg-label">Còn lại</span><span class="pg-value">' + remainHtml + '</span></div>' +
        '<div class="profile-goal-stat"><span class="pg-label">Ngày dự thi</span><span class="pg-value">' + stats.formatVN(goal.examDate) + ' <button type="button" class="pg-edit" title="Sửa">Sửa</button></span></div>' +
        '<div class="profile-goal-stat"><span class="pg-label">Điểm mục tiêu</span><span class="pg-value">' + (goal.targetScore == null ? "—" : goal.targetScore) + ' <button type="button" class="pg-edit" title="Sửa">Sửa</button></span></div>' +
      '</div>';
    Array.prototype.forEach.call(host.querySelectorAll(".pg-edit"), function (btn) {
      btn.addEventListener("click", stats.openGoalModal);
    });
  }

  // ---------- Heatmap thời gian học ----------
  function renderHeatmap() {
    var stats = window.HSKStats;
    var map = stats.readJSON(stats.TIME_KEY) || {};
    var host = document.getElementById("profileHeatmapBody");
    host.innerHTML = stats.renderHeatmapHTML(map);
    // Cuộn sẵn về hôm nay (bên phải) — phần mới nhất là phần người dùng quan tâm nhất.
    var wrap = host.querySelector(".study-heatmap-wrap");
    if (wrap) wrap.scrollLeft = wrap.scrollWidth;
    var fixBtn = host.querySelector("#streakFixBtn");
    if (fixBtn) {
      fixBtn.addEventListener("click", function () {
        var maxStreak = Number(fixBtn.dataset.maxStreak);
        if (!stats.repairStreak(maxStreak)) return;
        // Cập nhật ngay badge streak đang hiện trên trang (không đợi tải lại
        // trang) — streak.js chỉ tự vẽ lại lúc tải trang, không nghe sự kiện.
        document.querySelectorAll(".streak-count").forEach(function (el) { el.textContent = maxStreak; });
        renderHeatmap();
      });
    }
  }

  // ---------- Từ vựng theo cấp độ ----------
  function fetchJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("Failed to fetch " + url + ": " + res.status);
      return res.json();
    });
  }

  function renderVocabChart() {
    var host = document.getElementById("profileVocabChart");
    Promise.all(LEVELS.map(function (lv) {
      return fetchJson(lv.manifest).then(function (manifest) {
        var total = manifest.lessons.reduce(function (s, l) { return s + l.vocabCount; }, 0);
        return { lv: lv, total: total, known: knownCount(lv.key) };
      }).catch(function () {
        return { lv: lv, total: 0, known: knownCount(lv.key) };
      });
    })).then(function (rows) {
      host.innerHTML = rows.map(function (row) {
        var pct = row.total ? Math.min(100, Math.round((row.known / row.total) * 100)) : 0;
        return (
          '<div class="vocab-chart-row">' +
            '<div class="vocab-chart-head">' +
              '<span class="vc-level">' + row.lv.label + '</span>' +
              '<span class="vc-count">' + row.known + '/' + row.total + ' từ (' + pct + '%)</span>' +
            '</div>' +
            '<div class="vocab-chart-track"><div class="vocab-chart-fill ' + row.lv.badge + '" style="width:' + pct + '%"></div></div>' +
          '</div>'
        );
      }).join("");
    });
  }

  // ---------- Đề thi thử ----------
  function renderExamResults() {
    var host = document.getElementById("profileExamResultsBody");
    var list = readJSON(MOCK_EXAM_RESULTS_KEY) || [];
    if (!list.length) {
      host.innerHTML =
        '<div class="profile-exam-empty">Bạn chưa làm bài thi thử nào. ' +
        '<a href="index.html#/">Vào trang chủ để bắt đầu</a>.</div>';
      return;
    }

    var bestByLevel = {};
    list.forEach(function (r) {
      if (!bestByLevel[r.level] || r.pct > bestByLevel[r.level].pct) bestByLevel[r.level] = r;
    });
    var levels = Object.keys(bestByLevel).sort();

    var recent = list.slice().reverse().slice(0, 10);

    host.innerHTML =
      '<div class="exam-results-best">' +
        levels.map(function (lv) {
          var r = bestByLevel[lv];
          return '<div class="exam-results-best-item"><span class="erb-level">' + lv + '</span><span class="erb-pct">' + r.pct + '%</span></div>';
        }).join('') +
      '</div>' +
      '<div class="exam-results-list">' +
        recent.map(function (r) {
          return (
            '<div class="exam-results-row">' +
              '<span class="er-level">' + r.level + '</span>' +
              '<span class="er-date">' + formatDateTime(r.date) + '</span>' +
              '<span class="er-score">' + r.correct + '/' + r.total + ' câu (' + r.pct + '%)</span>' +
              '<span class="er-time">' + formatElapsed(r.elapsedSec) + '</span>' +
            '</div>'
          );
        }).join('') +
      '</div>';
  }

  // Cập nhật lại phần tóm tắt (today/tổng/streak) mỗi khi có nhịp heartbeat
  // mới, không vẽ lại cả lưới heatmap (371 ô)/cuộn lại vị trí. Phải cập nhật
  // CẢ "today" lẫn "tổng" CÙNG LÚC từ cùng một map — nếu chỉ sửa mỗi "today"
  // mà để "tổng" giữ nguyên từ lần render đầy đủ trước đó, hai số sẽ lệch
  // nhau (vd. "today" mới hơn, lớn hơn cả "tổng" — vô lý).
  function updateTodayStat() {
    var stats = window.HSKStats;
    var map = stats.readJSON(stats.TIME_KEY) || {};
    var el = document.querySelector("#profileHeatmapBody .study-stats-summary");
    if (el) el.innerHTML = stats.renderSummaryHTML(map);
  }

  // ---------- Báo cáo tuần ----------
  var weekBack = null; // đang xem mấy tuần trước; mặc định là tuần mà chuông vừa nhắc
  function renderWeek() {
    var week = window.HSKWeek;
    if (weekBack == null) weekBack = week.defaultBack();
    week.render(document.getElementById("profileWeekBody"), weekBack, function (n) { weekBack = n; renderWeek(); });
  }
  function openWeekLink() { // bấm từ chuông: các thẻ phía trên vẽ xong mới biết đúng chỗ
    if (location.hash === "#week") document.getElementById("week").scrollIntoView();
  }
  window.addEventListener("hashchange", openWeekLink);

  function renderAll() {
    renderGoalCard();
    renderWeek();
    renderHeatmap();
  }

  function init() {
    // Đợi "ready" (đã biết trạng thái đăng nhập, và nếu có thì đã đọc xong
    // Firestore — xem firebase-sync.js) rồi mới render LẦN ĐẦU, để không hiện
    // dữ liệu cũ/sai rồi phải sửa lại ngay sau đó (gây nhấp nháy). window.__
    // hskReady có thể đã true trước khi tới đây (ready fire rất nhanh với
    // người chưa đăng nhập), nên kiểm tra luôn, không chỉ chờ sự kiện.
    function firstRender() {
      renderAll();
      renderVocabChart();
      renderExamResults();
      openWeekLink();
    }
    if (window.__hskReady) firstRender();
    else window.addEventListener("hsk:ready", firstRender, { once: true });

    // hsk:auth-changed bắn ra TRƯỚC KHI đồng bộ Firestore xong (xem firebase-
    // sync.js), nên lúc ĐĂNG NHẬP không render ngay ở đây (sẽ hiện dữ liệu cũ
    // rồi phải sửa lại ngay sau = nhấp nháy) — đợi hsk:cloud-synced bên dưới.
    // Lúc ĐĂNG XUẤT thì không có gì phải đợi, cập nhật ngay cho đúng.
    window.addEventListener("hsk:auth-changed", function (e) {
      if (!e.detail || !e.detail.user) renderAll();
    });
    window.addEventListener("hsk:exam-goal-changed", renderGoalCard);
    window.addEventListener("hsk:study-time-updated", updateTodayStat);
    window.addEventListener("hsk:mock-exam-result", renderExamResults);
    // Cập nhật tiếp nếu có dữ liệu mới từ Firestore sau lần render đầu (vd.
    // thiết bị khác vừa đẩy lên trong lúc đang xem trang này).
    window.addEventListener("hsk:cloud-synced", renderAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
