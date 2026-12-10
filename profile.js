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

  // Cập nhật riêng số phút hôm nay (không vẽ lại cả heatmap/cuộn lại vị trí).
  function updateTodayStat() {
    var stats = window.HSKStats;
    var map = stats.readJSON(stats.TIME_KEY) || {};
    var el = document.querySelector("#profileHeatmapBody .study-stats-today strong");
    if (el) el.textContent = stats.formatMinutes(stats.todaySeconds(map));
  }

  function renderAll() {
    renderGoalCard();
    renderHeatmap();
  }

  function init() {
    renderAll();
    renderVocabChart();
    renderExamResults();
    window.addEventListener("hsk:auth-changed", renderAll);
    window.addEventListener("hsk:exam-goal-changed", renderGoalCard);
    window.addEventListener("hsk:study-time-updated", updateTodayStat);
    window.addEventListener("hsk:mock-exam-result", renderExamResults);
    // Trang có thể đã render xong (lúc hsk:auth-changed) TRƯỚC KHI firebase-
    // sync.js đọc xong dữ liệu từ Firestore (mạng có độ trễ) — khi đọc xong,
    // cập nhật lại ngay thay vì chỉ trông chờ vào việc tải lại trang.
    window.addEventListener("hsk:cloud-synced", renderAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
