/* Đăng nhập Google + đồng bộ dữ liệu học (từ đã thuộc, streak) lên Firestore.
   Nếu không đăng nhập, hoặc Firebase không tải được, mọi thứ vẫn hoạt động
   bình thường qua localStorage như trước — tính năng này chỉ bổ sung, không
   thay thế. Dùng chung cho mọi trang (trang chọn cấp độ + từng trang HSK1-4).

   Không gộp (merge) dữ liệu local với dữ liệu trên Firestore, vì mỗi trình
   duyệt/thiết bị có thể có dữ liệu khác nhau và việc gộp sẽ cho kết quả khó
   đoán. Quy tắc đơn giản: tài khoản chưa từng đăng nhập (chưa có document)
   = coi như người dùng mới, dữ liệu local trên máy này bị bỏ qua, bắt đầu từ
   rỗng; tài khoản đã có dữ liệu trên Firestore thì đọc thẳng từ đó, GHI ĐÈ
   toàn bộ lên local (Firestore luôn là nguồn dữ liệu đúng một khi đã đăng
   nhập). Sau đó, mọi thay đổi local (học thêm từ, streak) được đẩy lên
   Firestore để lần đăng nhập/thiết bị sau đọc được.

   Ngoại lệ là THỜI GIAN HỌC: ghi-đè-toàn-bộ (last write wins) vốn không hợp
   với dữ liệu kiểu "cộng dồn theo thời gian thực" như thế này — hai thiết bị
   cùng đẩy lên gần nhau, hoặc một thiết bị đẩy chậm (debounce) rồi bị một
   bản pull cũ hơn ghi đè mất, đều có thể làm mất phút đã học, bất kể vá kiểu
   gì ở phía client (so sánh/merge) cũng chỉ là chắp vá, không triệt để. Nên
   thời gian học KHÔNG ghi đè cả object: mỗi thiết bị chỉ đẩy lên phần CHÊNH
   LỆCH (delta) nó mới ghi nhận được kể từ lần đẩy trước, bằng phép cộng dồn
   nguyên tử (Firestore increment) ngay tại server — xem STUDY_TIME_SYNCED_KEY,
   computeStudyTimeDelta, pushNow. Nhờ increment cộng đúng dù nhiều thiết bị
   ghi đồng thời theo bất kỳ thứ tự nào, không còn khái niệm "ghi sau thắng"
   nên không thể mất dữ liệu do tranh chấp thời điểm nữa. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, increment
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA4mXi2S9pVbn1mEWSF8vdhgu_76DZurJk",
  authDomain: "qiuhonghsk.firebaseapp.com",
  projectId: "qiuhonghsk",
  storageBucket: "qiuhonghsk.firebasestorage.app",
  messagingSenderId: "576776847248",
  appId: "1:576776847248:web:208a6c2b97141128fcfd15",
};

const KNOWN_KEYS = ["hsk1_known_v1", "hsk2_known_v1", "hsk3_known_v1", "hsk4_known_v1", "hsk4b_known_v1"];
const STREAK_KEY = "hsk_streak_v1";
// Thời gian học (giây/ngày, do study-stats.js quản lý) — đồng bộ bằng cộng
// dồn (increment), xem ghi chú ở đầu file.
const STUDY_TIME_KEY = "hsk_study_time_v1";
const EXAM_GOAL_KEY = "hsk_exam_goal_v1";
const MOCK_EXAM_RESULTS_KEY = "hsk_mock_exam_results_v1";
// Số giây mỗi ngày mà THIẾT BỊ NÀY đã đẩy lên cloud thành công tính đến nay
// (không phải tổng cộng dồn trên cloud — đó có thể gồm cả đóng góp từ thiết
// bị khác). Dùng để tính phần CHÊNH LỆCH cần đẩy thêm mỗi lần: local hiện có
// trừ đi số đã đẩy. Lưu riêng (không phải STUDY_TIME_KEY), vì STUDY_TIME_KEY
// dùng để hiển thị (có thể là tổng đã gộp cả cloud), còn key này chỉ theo
// dõi tiến độ đồng bộ của riêng thiết bị này.
const STUDY_TIME_SYNCED_KEY = "hsk_study_time_synced_v1";
const PUSH_DELAY_MS = 1500;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}
function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}

function removeLocal(key) {
  try { localStorage.removeItem(key); } catch (e) { /* storage unavailable */ }
}

function collectLocalData() {
  const known = {};
  KNOWN_KEYS.forEach((k) => { const v = readLocal(k); if (v) known[k] = v; });
  return {
    known,
    streak: readLocal(STREAK_KEY),
    studyTime: readLocal(STUDY_TIME_KEY),
    examGoal: readLocal(EXAM_GOAL_KEY),
    mockExamResults: readLocal(MOCK_EXAM_RESULTS_KEY),
  };
}

// Ghi đè toàn bộ local bằng dữ liệu cloud (không gộp): mỗi known-key không
// có trên cloud sẽ bị xoá khỏi local, không giữ lại dữ liệu cũ trên máy này.
//
// Riêng streak thì CHỈ ghi đè khi cloud có giá trị — không xoá streak local
// về rỗng khi cloud chưa có (vd. tài khoản mới). Lý do: streak.js (tính năng
// đếm ngày liên tục, độc lập với phần đăng nhập) luôn tự ghi một giá trị
// streak mới mỗi khi tải trang. Nếu ở đây xoá streak về rỗng, lần tải trang
// kế tiếp streak.js lại tạo ra streak mới khác rỗng, rồi lại bị xoá — lặp vô
// hạn (reload liên tục). Để tránh việc này, streak chỉ "chảy một chiều" từ
// cloud xuống khi cloud thực sự có số liệu, không bao giờ bị xoá ở đây.
// Phần giây của mỗi ngày mà local có nhưng thiết bị này CHƯA đẩy lên cloud
// (local - đã đẩy trước đó), để gửi increment đúng phần còn thiếu — không
// bao giờ gửi âm (vd. ngày đó cloud/baseline đã có số lớn hơn local do mới
// kéo về, không có gì cần đẩy thêm).
function computeStudyTimeDelta(localMap, syncedBaseline) {
  const lm = localMap || {};
  const sb = syncedBaseline || {};
  const delta = {};
  Object.keys(lm).forEach((k) => {
    const d = (lm[k] || 0) - (sb[k] || 0);
    if (d > 0) delta[k] = d;
  });
  return delta;
}

function readSyncedBaseline() { return readLocal(STUDY_TIME_SYNCED_KEY) || {}; }
function writeSyncedBaseline(map) { writeLocal(STUDY_TIME_SYNCED_KEY, map); }

function applyCloudData(cloud, studyTimeToWrite) {
  const known = cloud.known || {};
  KNOWN_KEYS.forEach((k) => {
    if (known[k]) writeLocal(k, known[k]);
    else removeLocal(k);
  });
  if (cloud.streak) writeLocal(STREAK_KEY, cloud.streak);
  if (studyTimeToWrite && Object.keys(studyTimeToWrite).length) writeLocal(STUDY_TIME_KEY, studyTimeToWrite);
  else removeLocal(STUDY_TIME_KEY);
  if (cloud.examGoal) writeLocal(EXAM_GOAL_KEY, cloud.examGoal);
  else removeLocal(EXAM_GOAL_KEY);
  if (cloud.mockExamResults) writeLocal(MOCK_EXAM_RESULTS_KEY, cloud.mockExamResults);
  else removeLocal(MOCK_EXAM_RESULTS_KEY);
}

function clearLocalData() {
  KNOWN_KEYS.forEach(removeLocal);
  removeLocal(STREAK_KEY);
  removeLocal(STUDY_TIME_KEY);
  removeLocal(STUDY_TIME_SYNCED_KEY);
  removeLocal(EXAM_GOAL_KEY);
  removeLocal(MOCK_EXAM_RESULTS_KEY);
}

// Mỗi tab/phiên trình duyệt chỉ tải (và ghi đè local bằng) dữ liệu cloud MỘT
// LẦN, đánh dấu bằng sessionStorage (không phải localStorage, để mỗi tab độc
// lập). Lý do: onAuthStateChanged bắn callback đầu tiên ở MỌI lần tải trang
// (vì currentUser luôn bắt đầu là null ở mỗi trang mới), nên nếu cứ pull-và-
// ghi-đè ở đó thì MỖI LẦN reload/chuyển trang đều ghi đè local bằng bản cloud
// — nếu bản cloud chưa kịp nhận thay đổi vừa đánh dấu (còn trong lúc chờ đẩy
// lên, trễ 1.5s) thì thay đổi đó bị xoá mất ngay khi reload. Dùng cờ theo tab
// để chỉ pull một lần khi thực sự là lượt đăng nhập mới của tab này; các lần
// tải trang/reload sau đó trong cùng tab chỉ tiếp tục đẩy thay đổi local lên,
// không pull-ghi-đè lại nữa.
const SYNCED_UID_KEY = "hsk_cloud_synced_uid";
function readSyncedUid() {
  try { return sessionStorage.getItem(SYNCED_UID_KEY); } catch (e) { return null; }
}
function writeSyncedUid(uid) {
  try { sessionStorage.setItem(SYNCED_UID_KEY, uid); } catch (e) { /* storage unavailable */ }
}
function clearSyncedUid() {
  try { sessionStorage.removeItem(SYNCED_UID_KEY); } catch (e) { /* storage unavailable */ }
}

let currentUser = null;
let pushTimer = null;
// true trong lúc đang GHI dữ liệu kéo về từ cloud xuống local (applyCloudData/
// clearLocalData). Khi đó các lệnh ghi local không được coi là "người dùng vừa
// thay đổi" nên không được lên lịch đẩy ngược lên cloud — nếu không, một tab
// vừa mở (đang kéo về bản cloud CŨ, vd. do tab khác chưa kịp đẩy mark mới lên)
// sẽ vô tình đẩy ngược bản cũ đó lên, đè mất thay đổi mới của tab khác.
let applyingFromCloud = false;

function pushNow() {
  if (!currentUser) return;
  const local = collectLocalData();
  const baseline = readSyncedBaseline();
  const delta = computeStudyTimeDelta(local.studyTime, baseline);
  const payload = {
    known: local.known,
    streak: local.streak,
    examGoal: local.examGoal,
    mockExamResults: local.mockExamResults,
    updatedAt: Date.now(),
  };
  // Thời gian học: chỉ gửi phần CHÊNH LỆCH từng ngày bằng increment (cộng
  // dồn nguyên tử ở server), không gửi cả object — xem ghi chú đầu file.
  Object.keys(delta).forEach((day) => {
    payload[`studyTime.${day}`] = increment(delta[day]);
  });
  setDoc(doc(db, "users", currentUser.uid), payload, { merge: true })
    .then(() => {
      if (Object.keys(delta).length === 0) return;
      const newBaseline = readSyncedBaseline();
      Object.keys(delta).forEach((day) => {
        newBaseline[day] = (local.studyTime[day] || 0);
      });
      writeSyncedBaseline(newBaseline);
    })
    .catch((e) => console.warn("Đồng bộ dữ liệu lên Firestore thất bại:", e));
}

function scheduleCloudPush() {
  if (!currentUser) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushNow, PUSH_DELAY_MS);
}

// Khi tab bị ẩn hoặc trang sắp đóng (chuyển trang/đóng tab) — đúng lúc có
// nguy cơ mất thay đổi còn đang chờ debounce — đẩy lên cloud NGAY, không chờ
// PUSH_DELAY_MS nữa. study-stats.js đã ghi nốt (flush) thời gian học vào
// localStorage trước đó cho cùng sự kiện này (script của nó nạp trước nên xử
// lý trước), nên collectLocalData() ở đây đọc được giá trị mới nhất.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentUser) { clearTimeout(pushTimer); pushNow(); }
});
window.addEventListener("pagehide", () => {
  if (currentUser) { clearTimeout(pushTimer); pushNow(); }
});

// localStorage 'storage' event chỉ bắn ở các tab KHÁC, không bắn ở tab hiện
// tại khi chính nó gọi setItem — nên cần "nghe" trực tiếp bằng cách bọc lại
// setItem để biết khi nào dữ liệu từ vựng/streak của tab này thay đổi.
const nativeSetItem = localStorage.setItem.bind(localStorage);
localStorage.setItem = function (key, value) {
  nativeSetItem(key, value);
  if (!applyingFromCloud && currentUser && (KNOWN_KEYS.indexOf(key) !== -1 || key === STREAK_KEY || key === STUDY_TIME_KEY || key === EXAM_GOAL_KEY || key === MOCK_EXAM_RESULTS_KEY)) {
    scheduleCloudPush();
  }
};

async function syncFromCloud(uid) {
  const ref = doc(db, "users", uid);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (e) {
    console.warn("Không tải được dữ liệu từ Firestore:", e);
    return;
  }

  const before = collectLocalData();
  let after;

  applyingFromCloud = true;
  try {
    if (snap.exists()) {
      // Tài khoản đã có dữ liệu: Firestore là nguồn đúng cho known/streak/
      // examGoal/mockExamResults, ghi đè hoàn toàn local như cũ.
      //
      // Riêng thời gian học: cloud.studyTime là tổng đã cộng dồn từ MỌI thiết
      // bị (qua increment) nên luôn đúng và không bao giờ ghi đè trực tiếp lên
      // local theo nghĩa "mất" — nhưng thiết bị này có thể đang có một phần
      // CHƯA kịp đẩy lên (đang học dở, hoặc vừa ghi local mà debounce chưa
      // chạy). Phần đó không nằm trong snapshot cloud vừa tải, nên hiển thị =
      // cloud + phần-đang-chờ-đẩy đó (pendingDelta), rồi coi cloud là baseline
      // mới (phần pending vẫn còn "chờ đẩy" y như cũ, sẽ tự gửi tiếp ở lần
      // push kế tiếp, không đẩy trùng).
      const cloud = snap.data();
      const cloudStudyTime = cloud.studyTime || {};
      const pendingDelta = computeStudyTimeDelta(before.studyTime, readSyncedBaseline());
      const displayStudyTime = {};
      Object.keys(cloudStudyTime).forEach((k) => { displayStudyTime[k] = cloudStudyTime[k]; });
      Object.keys(pendingDelta).forEach((k) => {
        displayStudyTime[k] = (displayStudyTime[k] || 0) + pendingDelta[k];
      });
      applyCloudData(cloud, displayStudyTime);
      writeSyncedBaseline(cloudStudyTime);
      // streak chỉ thực sự đổi trên local nếu cloud có giá trị (xem applyCloudData);
      // nếu không, local vẫn giữ nguyên như trước khi đồng bộ — phản ánh đúng
      // điều đó ở đây để không báo "thay đổi" giả và gây tải lại vô ích/lặp lại.
      after = {
        known: cloud.known || {},
        streak: cloud.streak || before.streak,
        studyTime: displayStudyTime,
        examGoal: cloud.examGoal || null,
        mockExamResults: cloud.mockExamResults || [],
      };
      // Vẫn còn phần chưa đẩy (pendingDelta) sau khi đổi baseline — lên lịch
      // đẩy nốt luôn, đừng chờ tới lần ghi local tiếp theo mới kích hoạt.
      if (Object.keys(pendingDelta).length > 0) scheduleCloudPush();
    } else {
      // Tài khoản đăng nhập lần đầu: coi như người dùng mới, bỏ qua dữ liệu
      // local hiện có trên máy này (không mang lên), bắt đầu từ rỗng.
      clearLocalData();
      after = { known: {}, streak: null, studyTime: {}, examGoal: null, mockExamResults: [] };
      try {
        await setDoc(ref, { known: {}, streak: null, studyTime: {}, examGoal: null, mockExamResults: [], updatedAt: Date.now() });
      } catch (e) {
        console.warn("Không khởi tạo được dữ liệu trên Firestore:", e);
      }
    }
  } finally {
    applyingFromCloud = false;
  }

  // Đánh dấu tab này đã pull xong cho tài khoản này — các lần tải trang sau
  // trong cùng tab sẽ không pull-ghi-đè lại nữa (xem giải thích ở SYNCED_UID_KEY).
  writeSyncedUid(uid);

  // Chỉ tải lại trang khi dữ liệu thực sự thay đổi so với trước khi đăng
  // nhập — tránh tải lại vô ích (hoặc lặp vô hạn) khi dữ liệu đã khớp sẵn.
  const changed = JSON.stringify(after.known) !== JSON.stringify(before.known)
    || JSON.stringify(after.streak) !== JSON.stringify(before.streak)
    || JSON.stringify(after.studyTime) !== JSON.stringify(before.studyTime || {})
    || JSON.stringify(after.examGoal) !== JSON.stringify(before.examGoal || null)
    || JSON.stringify(after.mockExamResults) !== JSON.stringify(before.mockExamResults || []);
  if (changed) window.location.reload();
}

// profile.html luôn ở thư mục gốc; các trang bài học nằm trong thư mục con
// (hsk1/, hsk2/...) nên cần thêm "../" vào đường dẫn.
function profileHref() {
  const inSubfolder = /\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//.test(window.location.pathname);
  return (inSubfolder ? "../" : "") + "profile.html";
}

// Đóng mọi dropdown avatar đang mở khi bấm ra ngoài.
document.addEventListener("click", () => {
  document.querySelectorAll(".auth-dropdown.show").forEach((el) => el.classList.remove("show"));
});

function renderAuthUI(user) {
  document.querySelectorAll(".auth-slot").forEach((el) => el.remove());
  document.querySelectorAll("#streakBadge").forEach((streakBadge) => {
    const host = streakBadge.parentElement;
    if (!host) return;
    const slot = document.createElement("span");
    slot.className = "auth-slot";
    if (user) {
      const avatarHtml = user.photoURL
        ? `<img class="auth-avatar" src="${user.photoURL}" alt="" referrerpolicy="no-referrer">`
        : `<span class="auth-avatar auth-avatar-fallback">${(user.displayName || user.email || "?").charAt(0).toUpperCase()}</span>`;
      slot.innerHTML = `
        <span class="auth-user" title="${user.displayName || user.email || ""} · Đã đồng bộ dữ liệu học">
          <button type="button" class="auth-avatar-btn">${avatarHtml}</button>
          <div class="auth-dropdown">
            <a class="auth-dropdown-item" href="${profileHref()}"><svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><circle cx="12" cy="8" r="4" opacity="0.4"/><path d="M4 20.5C4 16.9 7.58 14 12 14s8 2.9 8 6.5V21H4Z"/></svg> Trang cá nhân</a>
            <button type="button" class="auth-dropdown-item auth-dropdown-logout">⎋ Đăng xuất</button>
          </div>
        </span>`;
      slot.querySelector(".auth-avatar-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        const dropdown = slot.querySelector(".auth-dropdown");
        document.querySelectorAll(".auth-dropdown.show").forEach((el) => {
          if (el !== dropdown) el.classList.remove("show");
        });
        dropdown.classList.toggle("show");
      });
      slot.querySelector(".auth-dropdown-logout").addEventListener("click", () => {
        clearSyncedUid();
        signOut(auth);
      });
    } else {
      slot.innerHTML = `<button type="button" class="auth-login">Đăng nhập</button>`;
      slot.querySelector(".auth-login").addEventListener("click", () => {
        signInWithPopup(auth, provider).catch((e) => {
          console.warn("Đăng nhập Google thất bại:", e);
          alert("Đăng nhập không thành công. Vui lòng thử lại.");
        });
      });
    }
    host.appendChild(slot);
  });
}

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  renderAuthUI(user);
  window.__hskAuthUser = user;
  window.dispatchEvent(new CustomEvent("hsk:auth-changed", { detail: { user } }));
  if (user && readSyncedUid() !== user.uid) {
    syncFromCloud(user.uid);
  }
});
