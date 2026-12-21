/* Đăng nhập Google + đồng bộ dữ liệu học (từ đã thuộc, streak, thời gian học,
   mục tiêu ôn thi, kết quả thi thử) lên Firestore. Nếu không đăng nhập, hoặc
   Firebase không tải được, mọi thứ vẫn hoạt động bình thường qua localStorage
   như trước — tính năng này chỉ bổ sung, không thay thế. Dùng chung cho mọi
   trang (trang chọn cấp độ + từng trang HSK1-4 + trang cá nhân).

   NGUYÊN TẮC: mỗi khi vào trang / tải lại trang (đã đăng nhập), LUÔN đọc dữ
   liệu mới nhất từ Firestore (không còn giới hạn "mỗi tab chỉ pull một lần"
   như trước) — nếu dữ liệu thực sự khác, tải lại trang để hiển thị đúng bản
   cloud. localStorage vẫn được dùng làm bộ nhớ đệm cho trải nghiệm offline/
   chưa đăng nhập và để các trang khác (app.js, streak.js, study-stats.js...)
   đọc/ghi như bình thường, nhưng KHÔNG còn là nguồn sự thật khi đã đăng nhập:
   nó chỉ phản ánh lại những gì vừa đọc được từ database, cộng với phần thay
   đổi cục bộ (mới bấm/vừa học) mà thiết bị này biết là CHƯA kịp đẩy lên.

   Vì luôn pull lại mỗi lần tải trang, ghi-đè-toàn-bộ (last write wins) cho
   MỌI loại dữ liệu đều nguy hiểm — một thay đổi vừa ghi local (đánh dấu từ,
   học thêm vài giây, đổi mục tiêu...) mà chưa kịp đẩy lên (debounce), gặp
   đúng lúc trang bị tải lại, sẽ bị bản cloud cũ đè mất nếu không cẩn thận.
   Nên MỌI trường dữ liệu đều có cơ chế bảo vệ phần thay đổi cục bộ chưa kịp
   đồng bộ, theo 2 kiểu tuỳ bản chất dữ liệu:

   1) Từ đã thuộc (known): cộng dồn ở mức TỪNG TỪ bằng field path (dot
      notation) trên Firestore — đánh dấu/bỏ đánh dấu một từ chỉ gửi đúng
      field đó (true hoặc deleteField()), không gửi cả object. Nhờ vậy nhiều
      thiết bị cùng đánh dấu các từ KHÁC NHAU gần như đồng thời vẫn gộp đúng
      ở server, không ai đè mất thay đổi của ai. Khi pull về, lấy cloud làm
      nền rồi áp lại phần từ vừa đổi cục bộ mà chưa kịp đẩy (so với
      KNOWN_SYNCED_KEY — "trạng thái từng từ mà thiết bị này biết chắc đã lên
      cloud" tính đến lần đồng bộ gần nhất).

   2) Thời gian học (studyTime): cộng dồn bằng Firestore increment() theo
      từng ngày — xem STUDY_TIME_SYNCED_KEY, computeStudyTimeDelta, pushNow.

   3) examGoal: ĐÚNG MỘT giá trị đơn do người dùng tự sửa (mục tiêu ôn thi),
      không có khái niệm "hợp nhất" — so với OTHER_SYNCED_KEY (ảnh chụp giá
      trị mà thiết bị này biết chắc đã khớp với cloud): nếu local hiện tại
      KHÁC ảnh chụp đó nghĩa là có thay đổi cục bộ chưa kịp đẩy lên, giữ
      nguyên giá trị local khi pull (không cho cloud đè mất) và đẩy lại ngay;
      nếu local vẫn khớp ảnh chụp (không có gì đang chờ) thì nhận thẳng giá
      trị mới từ cloud.

   4) streak: giá trị đơn nhưng được NHIỀU THIẾT BỊ cùng tự tính lại mỗi lần
      tải trang (streak.js) — không thể dùng kiểu (3) vì một thiết bị có dữ
      liệu cũ/thiếu có thể tự "reset" sai rồi bị hiểu nhầm là thay đổi hợp lệ.
      Thay vào đó hợp (merge) theo chuỗi ngày — xem mergeStreak().

   5) mockExamResults: MỘT TẬP kết quả có thể được thêm từ nhiều thiết bị gần
      như đồng thời (giống known, không phải giá trị đơn như examGoal) — đẩy
      lên bằng arrayUnion() (chỉ các lần thi MỚI, theo "date"), và hợp
      (local ∪ cloud, cắt còn 20 gần nhất) khi tải về — xem mergeMockExamResults(). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, increment, deleteField,
  arrayUnion, collection, addDoc, query, orderBy, limit, onSnapshot,
  serverTimestamp, getCountFromServer
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA4mXi2S9pVbn1mEWSF8vdhgu_76DZurJk",
  authDomain: "qiuhonghsk.firebaseapp.com",
  projectId: "qiuhonghsk",
  storageBucket: "qiuhonghsk.firebasestorage.app",
  messagingSenderId: "576776847248",
  appId: "1:576776847248:web:208a6c2b97141128fcfd15",
};

const LOGIN_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>';

// Theme toàn site (Mặc định / Giáng sinh / Tết...) — chỉ tài khoản này được
// đổi (xem firestore.rules: so khớp request.auth.token.email, không phải
// field tự khai nên không giả mạo được).
const THEME_ADMIN_EMAIL = "duongkien.hust@gmail.com";
const THEME_OPTIONS = [
  { id: "default", label: "🟠 Mặc định" },
  { id: "noel", label: "🎄 Giáng sinh" },
  { id: "tet", label: "🧧 Tết" },
];

const KNOWN_KEYS = ["hsk1_known_v1", "hsk2_known_v1", "hsk3_known_v1", "hsk4_known_v1", "hsk4b_known_v1"];
const STREAK_KEY = "hsk_streak_v1";
const STUDY_TIME_KEY = "hsk_study_time_v1";
const EXAM_GOAL_KEY = "hsk_exam_goal_v1";
const MOCK_EXAM_RESULTS_KEY = "hsk_mock_exam_results_v1";

// Trạng thái từng-từ (theo từng KNOWN_KEYS) mà thiết bị này biết chắc đã
// khớp với Firestore tính đến lần đồng bộ (pull hoặc push) gần nhất. Dùng để
// tính từ nào vừa được đánh dấu/bỏ đánh dấu cục bộ mà CHƯA kịp đẩy lên.
const KNOWN_SYNCED_KEY = "hsk_known_synced_v1";
// Ảnh chụp streak/examGoal/mockExamResults mà thiết bị này biết chắc đã khớp
// với Firestore tính đến lần đồng bộ gần nhất — xem ghi chú (3) ở đầu file.
const OTHER_SYNCED_KEY = "hsk_other_synced_v1";
// Số giây mỗi ngày mà THIẾT BỊ NÀY đã đẩy lên cloud thành công tính đến nay
// (không phải tổng cộng dồn trên cloud — đó có thể gồm cả đóng góp từ thiết
// bị khác). Dùng để tính phần CHÊNH LỆCH cần đẩy thêm mỗi lần.
const STUDY_TIME_SYNCED_KEY = "hsk_study_time_synced_v1";
// UID của tài khoản mà các khoá *_SYNCED_KEY ở trên đang phản ánh. Các cơ chế
// bảo vệ "giữ local nếu đang pending" ở trên CHỈ an toàn khi so sánh local
// với baseline của ĐÚNG tài khoản đang đăng nhập, liên tục không đăng xuất ở
// giữa — nếu không, dữ liệu cũ/rác (học thử lúc chưa đăng nhập, hoặc còn sót
// từ tài khoản trước đã đăng xuất) sẽ bị hiểu nhầm là "vừa đổi, chưa kịp đẩy"
// rồi lẫn vào tài khoản hiện tại. Nếu uid khác (đăng nhập lần đầu trên máy
// này, hoặc đổi sang tài khoản khác), coi như CHƯA từng đồng bộ: bỏ qua mọi
// bảo vệ, nhận thẳng dữ liệu cloud, rồi mới bắt đầu theo dõi baseline từ đây.
const SYNCED_FOR_UID_KEY = "hsk_synced_for_uid_v1";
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

// JSON.stringify thường (so sánh trực tiếp) phụ thuộc THỨ TỰ KHOÁ trong
// object — Firestore không đảm bảo trả về map field theo đúng thứ tự khoá
// như lúc ghi local, nên hai object có nội dung giống hệt nhau vẫn có thể ra
// chuỗi JSON khác nhau nếu khoá bị sắp xếp lại. Dùng hàm này (sắp xếp khoá
// trước khi stringify, object; giữ nguyên thứ tự phần tử với mảng) ở MỌI chỗ
// so sánh "có thay đổi hay không", để tránh báo "đã đổi" giả rồi tải lại
// trang liên tục (loop) dù dữ liệu thực ra giống hệt nhau.
function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  const keys = Object.keys(value).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + stableStringify(value[k])).join(",") + "}";
}

function collectLocalData() {
  const known = {};
  KNOWN_KEYS.forEach((k) => { known[k] = readLocal(k) || {}; });
  return {
    known,
    streak: readLocal(STREAK_KEY),
    studyTime: readLocal(STUDY_TIME_KEY) || {},
    examGoal: readLocal(EXAM_GOAL_KEY),
    mockExamResults: readLocal(MOCK_EXAM_RESULTS_KEY) || [],
  };
}

// ---------- (1) Từ đã thuộc: delta theo từng từ ----------
// added: từ có trong "current" nhưng không có trong "baseline" (vừa đánh dấu
// thuộc, chưa kịp đẩy). removed: từ có trong "baseline" nhưng không còn
// trong "current" (vừa bỏ đánh dấu, chưa kịp đẩy).
function computeKnownWordDelta(currentMap, baselineMap) {
  const cur = currentMap || {};
  const base = baselineMap || {};
  const added = [];
  const removed = [];
  Object.keys(cur).forEach((w) => { if (cur[w] && !base[w]) added.push(w); });
  Object.keys(base).forEach((w) => { if (base[w] && !cur[w]) removed.push(w); });
  return { added, removed };
}

function readKnownSynced() { return readLocal(KNOWN_SYNCED_KEY) || {}; }
function writeKnownSynced(map) { writeLocal(KNOWN_SYNCED_KEY, map); }

// ---------- (2) Thời gian học: delta cộng dồn theo ngày ----------
// Luôn làm tròn số nguyên (giây) — study-stats.js đã tự làm tròn khi ghi local,
// nhưng vẫn làm tròn lại ở đây cho chắc (và để tự dọn sạch dữ liệu cũ có số
// thập phân dài còn sót lại trên cloud từ trước, không cần cờ di trú riêng vì
// làm tròn là phép không phá hỏng gì — chạy lại nhiều lần vẫn cho cùng kết quả).
function roundStudyTimeMap(map) {
  const out = {};
  Object.keys(map || {}).forEach((k) => { out[k] = Math.round(map[k] || 0); });
  return out;
}
function computeStudyTimeDelta(localMap, syncedBaseline) {
  const lm = roundStudyTimeMap(localMap);
  const sb = roundStudyTimeMap(syncedBaseline);
  const delta = {};
  Object.keys(lm).forEach((k) => {
    const d = lm[k] - (sb[k] || 0);
    if (d > 0) delta[k] = d;
  });
  return delta;
}
function readSyncedBaseline() { return readLocal(STUDY_TIME_SYNCED_KEY) || {}; }
function writeSyncedBaseline(map) { writeLocal(STUDY_TIME_SYNCED_KEY, roundStudyTimeMap(map)); }

// ---------- (3) streak/examGoal/mockExamResults: ảnh chụp bảo vệ ----------
function readOtherSynced() { return readLocal(OTHER_SYNCED_KEY) || {}; }
function writeOtherSynced(snap) { writeLocal(OTHER_SYNCED_KEY, snap); }
// true nếu local hiện khác với ảnh chụp đã biết là khớp cloud — tức đang có
// thay đổi cục bộ (mới lưu mục tiêu, mới có kết quả thi thử mới...) chưa kịp
// đẩy lên, cần được bảo vệ (không cho cloud cũ đè mất) khi pull.
function isFieldPending(localValue, syncedValue) {
  return stableStringify(localValue) !== stableStringify(syncedValue !== undefined ? syncedValue : null);
}

// streak không dùng isFieldPending như examGoal/mockExamResults: cơ chế đó so
// local với "ảnh chụp cuối cùng mà CHÍNH THIẾT BỊ NÀY biết là khớp cloud" —
// đúng cho các field chỉ có một người sửa tại một thời điểm, nhưng streak có
// thể bị một thiết bị khác (hoặc cùng thiết bị sau khi xoá dữ liệu trình
// duyệt) tự tính "reset" sai cục bộ: streak.js chạy TRƯỚC (đồng bộ, lúc tải
// trang) dựa trên lastDate CŨ/thiếu của riêng thiết bị đó, kết luận nhầm là
// "đứt chuỗi" rồi ghi count=1 dù thực ra người dùng vẫn đang tiếp nối đúng
// chuỗi trên cloud. Nếu chỉ lấy "ai có lastDate mới hơn" thì vẫn sai (bản mới
// reset count=1 có lastDate=hôm nay, "mới" hơn bản cloud lastDate=hôm qua,
// nhưng count=1 vẫn ghi đè sai count=9). Vì vậy phải tự chạy lại đúng logic
// "nối chuỗi" của streak.js, lấy mốc ngày MỚI NHẤT giữa 2 bên làm "hôm nay",
// rồi xét bản còn lại (cũ hơn) có đúng là "hôm qua" của nó không.
function addDaysStr(dateStr, n) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function mergeStreak(localStreak, cloudStreak) {
  if (!localStreak) return cloudStreak || null;
  if (!cloudStreak) return localStreak;
  if (localStreak.lastDate === cloudStreak.lastDate) {
    return (localStreak.count || 0) >= (cloudStreak.count || 0) ? localStreak : cloudStreak;
  }
  const newer = localStreak.lastDate > cloudStreak.lastDate ? localStreak : cloudStreak;
  const older = newer === localStreak ? cloudStreak : localStreak;
  // older đúng là "hôm qua" của newer -> nối tiếp đúng chuỗi, lấy count cao
  // nhất trong 2 cách tính (newer có thể đã tự nối đúng rồi, hoặc chưa).
  if (addDaysStr(older.lastDate, 1) === newer.lastDate) {
    return { count: Math.max(newer.count || 0, (older.count || 0) + 1), lastDate: newer.lastDate };
  }
  // Không liền ngày -> newer thực sự là bản ghi mới hơn, không gì để nối.
  return newer;
}

const MOCK_EXAM_RESULTS_MAX = 20;
// mockExamResults cũng từng là ghi-đè-toàn-bộ (như examGoal) — nhưng khác
// examGoal (chỉ 1 giá trị, sửa ở 1 thiết bị là ý người dùng), đây là MỘT TẬP
// kết quả có thể được thêm từ NHIỀU thiết bị gần như đồng thời (thi thử trên
// điện thoại rồi thi thử trên máy tính) — ghi đè toàn bộ y như known/streak
// trước khi sửa có thể làm MẤT kết quả vừa thêm ở thiết bị kia nếu nó chưa
// kịp pull về bản mới nhất. Áp dụng kiểu cộng dồn như known (theo khoá
// "date" — mỗi lần làm bài có timestamp ISO riêng, không trùng nhau).
function mergeMockExamResults(cloudList, extraItems) {
  const byDate = new Map();
  (cloudList || []).forEach((item) => { if (item && item.date) byDate.set(item.date, item); });
  (extraItems || []).forEach((item) => { if (item && item.date) byDate.set(item.date, item); });
  return [...byDate.values()]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .slice(-MOCK_EXAM_RESULTS_MAX);
}

function clearLocalData() {
  KNOWN_KEYS.forEach(removeLocal);
  removeLocal(STREAK_KEY);
  removeLocal(STUDY_TIME_KEY);
  removeLocal(STUDY_TIME_SYNCED_KEY);
  removeLocal(KNOWN_SYNCED_KEY);
  removeLocal(OTHER_SYNCED_KEY);
  removeLocal(EXAM_GOAL_KEY);
  removeLocal(MOCK_EXAM_RESULTS_KEY);
}

// Reset mọi baseline đồng bộ (không đụng tới dữ liệu đang hiển thị) — gọi khi
// đổi/đăng xuất tài khoản, để lần đăng nhập kế tiếp (tài khoản khác, hoặc
// cùng tài khoản nhưng sau khi đã đăng xuất) được coi là "chưa từng đồng bộ"
// và không bảo vệ nhầm dữ liệu cũ còn sót lại trên máy.
function resetSyncBaselines() {
  removeLocal(KNOWN_SYNCED_KEY);
  removeLocal(STUDY_TIME_SYNCED_KEY);
  removeLocal(OTHER_SYNCED_KEY);
  removeLocal(SYNCED_FOR_UID_KEY);
}

let currentUser = null;
let pushTimer = null;
// true trong lúc đang GHI dữ liệu kéo về từ cloud xuống local. Khi đó các
// lệnh ghi local không được coi là "người dùng vừa thay đổi" nên không được
// lên lịch đẩy ngược lên cloud ngay (pushNow tự tính delta đúng ở lần gọi kế
// tiếp dựa trên baseline, không cần lệnh ghi nào kích hoạt riêng ở đây).
let applyingFromCloud = false;

function pushNow() {
  if (!currentUser) return;
  const local = collectLocalData();
  const knownSynced = readKnownSynced();
  const studyBaseline = readSyncedBaseline();
  const otherSynced = readOtherSynced();
  const studyDelta = computeStudyTimeDelta(local.studyTime, studyBaseline);

  const payload = { updatedAt: Date.now() };
  let hasAnyChange = false;

  // (1) Từ đã thuộc: gửi field path riêng từng từ vừa đổi.
  const knownDeltas = {}; // levelKey -> {added, removed}
  KNOWN_KEYS.forEach((levelKey) => {
    const d = computeKnownWordDelta(local.known[levelKey], knownSynced[levelKey]);
    if (d.added.length || d.removed.length) {
      knownDeltas[levelKey] = d;
      hasAnyChange = true;
      d.added.forEach((w) => { payload[`known.${levelKey}.${w}`] = true; });
      d.removed.forEach((w) => { payload[`known.${levelKey}.${w}`] = deleteField(); });
    }
  });

  // (2) Thời gian học: increment theo ngày.
  Object.keys(studyDelta).forEach((day) => {
    payload[`studyTime.${day}`] = increment(studyDelta[day]);
    hasAnyChange = true;
  });

  // (3) streak/examGoal: chỉ gửi field nào đang pending (ghi đè toàn bộ —
  // đúng vì đây là giá trị đơn do CHÍNH thiết bị này vừa sửa).
  const otherFields = { streak: local.streak, examGoal: local.examGoal };
  const pendingOtherFields = [];
  Object.keys(otherFields).forEach((field) => {
    if (isFieldPending(otherFields[field], otherSynced[field])) {
      payload[field] = otherFields[field];
      pendingOtherFields.push(field);
      hasAnyChange = true;
    }
  });

  // mockExamResults: KHÔNG ghi đè toàn bộ (có thể mất kết quả thiết bị khác
  // vừa thêm mà thiết bị này chưa kịp pull về) — chỉ gửi đúng các kết quả MỚI
  // (theo "date", chưa có trong otherSynced) bằng arrayUnion(), giống cách
  // known đánh dấu từng từ một thay vì gửi cả object.
  const syncedMockDates = new Set((otherSynced.mockExamResults || []).map((r) => r && r.date));
  const newMockItems = (local.mockExamResults || []).filter((r) => r && r.date && !syncedMockDates.has(r.date));
  if (newMockItems.length) {
    payload.mockExamResults = arrayUnion(...newMockItems);
    hasAnyChange = true;
  }

  if (!hasAnyChange) return;

  // QUAN TRỌNG: dùng updateDoc(), KHÔNG dùng setDoc() — setDoc không tự hiểu
  // dấu chấm trong tên field là đường dẫn lồng nhau (coi "known.a.b" là MỘT
  // field phẳng tên hệt vậy), chỉ updateDoc() mới parse dot-notation thành
  // field lồng nhau đúng như known.a.b / studyTime.ngày. Đây là lỗi đã gây
  // ra toàn bộ sự cố "đọc database ra rỗng" trước đó — xem migrateFlatFields.
  updateDoc(doc(db, "users", currentUser.uid), payload)
    .then(() => {
      if (Object.keys(knownDeltas).length) {
        const newKnownSynced = readKnownSynced();
        Object.keys(knownDeltas).forEach((levelKey) => {
          newKnownSynced[levelKey] = local.known[levelKey];
        });
        writeKnownSynced(newKnownSynced);
      }
      if (Object.keys(studyDelta).length) {
        const newStudyBaseline = readSyncedBaseline();
        Object.keys(studyDelta).forEach((day) => {
          newStudyBaseline[day] = (local.studyTime[day] || 0);
        });
        writeSyncedBaseline(newStudyBaseline);
      }
      if (pendingOtherFields.length || newMockItems.length) {
        const newOtherSynced = readOtherSynced();
        pendingOtherFields.forEach((field) => { newOtherSynced[field] = otherFields[field]; });
        if (newMockItems.length) {
          // Chỉ cần nhớ đã đẩy xong các "date" này — danh sách ĐẦY ĐỦ (gộp
          // đúng + cắt còn 20) sẽ được chốt lại ở lần pull (syncFromCloud) kế
          // tiếp qua mergeMockExamResults(), không cần đoán ở đây.
          newOtherSynced.mockExamResults = mergeMockExamResults(newOtherSynced.mockExamResults, newMockItems);
        }
        writeOtherSynced(newOtherSynced);
      }
    })
    .catch((e) => {
      // updateDoc() thất bại nếu tài liệu CHƯA tồn tại (hiếm, vì syncFromCloud
      // luôn tạo tài liệu rỗng cho tài khoản mới trước khi tới đây) — dự
      // phòng: tạo tài liệu rỗng rồi thử lại một lần.
      if (e && e.code === "not-found") {
        setDoc(doc(db, "users", currentUser.uid), { known: {}, streak: null, studyTime: {}, examGoal: null, mockExamResults: [], updatedAt: Date.now() }, { merge: true })
          .then(() => updateDoc(doc(db, "users", currentUser.uid), payload))
          .catch((e2) => console.warn("Đồng bộ dữ liệu lên Firestore thất bại:", e2));
        return;
      }
      console.warn("Đồng bộ dữ liệu lên Firestore thất bại:", e);
    });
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

// Di trú MỘT LẦN các field bị ghi sai do bug setDoc/dot-notation ở trên: một
// thời gian, pushNow()/roundingFix dùng setDoc({"studyTime.2026-12-10": ...})
// — setDoc không parse dấu chấm thành đường dẫn lồng nhau, nên mỗi lần ghi
// tạo ra một field TOP-LEVEL PHẲNG có tên hệt "studyTime.2026-12-10" (chứa
// dấu chấm trong chính tên field) thay vì field "studyTime" lồng nhau chứa
// khoá "2026-12-10" như ý định — khiến app luôn đọc cloud.studyTime/known ra
// rỗng dù dữ liệu thật vẫn còn (chỉ sai chỗ lưu). Hàm này gom các field phẳng
// đó lại thành cấu trúc lồng nhau đúng, để dùng ngay trong lần đồng bộ này,
// đồng thời trả về đúng các field phẳng cần xoá (dọn dẹp tài liệu).
function migrateFlatFields(cloud) {
  const flatStudyTime = {};
  const flatKnown = {};
  const deletions = {};
  const studyTimeRe = /^studyTime\.(.+)$/;
  const knownRe = /^known\.([^.]+)\.(.+)$/;
  Object.keys(cloud).forEach((key) => {
    const studyMatch = studyTimeRe.exec(key);
    if (studyMatch) {
      flatStudyTime[studyMatch[1]] = cloud[key];
      deletions[key] = deleteField();
      return;
    }
    const knownMatch = knownRe.exec(key);
    if (knownMatch) {
      const levelKey = knownMatch[1];
      const word = knownMatch[2];
      if (!flatKnown[levelKey]) flatKnown[levelKey] = {};
      flatKnown[levelKey][word] = cloud[key];
      deletions[key] = deleteField();
    }
  });
  return { flatStudyTime, flatKnown, deletions };
}

// LUÔN đọc lại từ Firestore mỗi khi gọi (không còn giới hạn một lần mỗi
// tab) — gọi mỗi lần tải trang khi đã đăng nhập, xem onAuthStateChanged.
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
  let hasPending = false;
  const debugInfo = { uid: uid, docExists: snap.exists(), rawCloudStudyTime: null, beforeStudyTime: before.studyTime };

  // Baseline *_SYNCED_KEY chỉ đáng tin nếu chúng được ghi khi đăng nhập ĐÚNG
  // tài khoản này, liên tục (không có lượt đăng xuất/đổi tài khoản ở giữa).
  // Nếu khác, coi như chưa từng đồng bộ — bỏ mọi bảo vệ pending, nhận thẳng
  // cloud (như hành vi gốc), tránh lẫn dữ liệu cũ/rác vào tài khoản.
  let syncedForUid = null;
  try { syncedForUid = localStorage.getItem(SYNCED_FOR_UID_KEY); } catch (e) { /* storage unavailable */ }
  const isFreshDeviceForThisAccount = syncedForUid !== uid;
  if (isFreshDeviceForThisAccount) resetSyncBaselines();

  applyingFromCloud = true;
  try {
    if (snap.exists()) {
      const cloud = snap.data();

      // Gom lại dữ liệu bị ghi sai thành field phẳng (xem migrateFlatFields)
      // trước khi dùng cloud.known/cloud.studyTime ở dưới, và đẩy một bản sửa
      // lên Firestore (gộp đúng cấu trúc + xoá field phẳng cũ) — chỉ chạy
      // thật sự nếu phát hiện có field phẳng cần gom, nếu không là no-op.
      const flatMigration = migrateFlatFields(cloud);
      debugInfo.flatMigration = flatMigration;
      if (Object.keys(flatMigration.deletions).length) {
        const mergedKnown = Object.assign({}, cloud.known || {});
        Object.keys(flatMigration.flatKnown).forEach((levelKey) => {
          mergedKnown[levelKey] = Object.assign({}, mergedKnown[levelKey] || {}, flatMigration.flatKnown[levelKey]);
        });
        const mergedStudyTime = Object.assign({}, cloud.studyTime || {}, flatMigration.flatStudyTime);
        cloud.known = mergedKnown;
        cloud.studyTime = mergedStudyTime;
        // Ghi đúng cấu trúc lồng nhau (field "known"/"studyTime" phẳng, không
        // dấu chấm trong tên — updateDoc() parse đúng ý: gộp vào 2 field này).
        updateDoc(ref, { known: mergedKnown, studyTime: roundStudyTimeMap(mergedStudyTime) })
          .then(() =>
            // Xoá CÁC FIELD PHẲNG CŨ: phải dùng setDoc({merge:true}), KHÔNG
            // updateDoc() — ở đây muốn xoá đúng field có TÊN chứa dấu chấm
            // theo nghĩa đen (vd. "studyTime.2026-12-10"), còn updateDoc() sẽ
            // hiểu nhầm dấu chấm thành đường dẫn lồng nhau (known.a.b) rồi cố
            // xoá nhầm một field lồng nhau không tồn tại, để sót field phẳng.
            setDoc(ref, flatMigration.deletions, { merge: true })
          )
          .catch((e) => console.warn("Không gom được field phẳng cũ:", e));
      }

      // (1) Từ đã thuộc: cloud là nền, áp lại phần vừa đổi cục bộ chưa kịp đẩy
      // (bỏ qua nếu isFreshDeviceForThisAccount — xem ghi chú trên).
      const knownSynced = readKnownSynced();
      const cloudKnown = cloud.known || {};
      const displayKnown = {};
      const newKnownSynced = {};
      KNOWN_KEYS.forEach((levelKey) => {
        const cloudMap = cloudKnown[levelKey] || {};
        const d = isFreshDeviceForThisAccount
          ? { added: [], removed: [] }
          : computeKnownWordDelta(before.known[levelKey], knownSynced[levelKey]);
        const display = Object.assign({}, cloudMap);
        d.added.forEach((w) => { display[w] = true; });
        d.removed.forEach((w) => { delete display[w]; });
        displayKnown[levelKey] = display;
        newKnownSynced[levelKey] = cloudMap;
        if (d.added.length || d.removed.length) hasPending = true;
      });
      writeKnownSynced(newKnownSynced);
      KNOWN_KEYS.forEach((levelKey) => {
        if (Object.keys(displayKnown[levelKey]).length) writeLocal(levelKey, displayKnown[levelKey]);
        else removeLocal(levelKey);
      });

      // (2) Thời gian học: cloud (tổng mọi thiết bị) + phần đang chờ đẩy.
      // Làm tròn cloudStudyTime ngay khi đọc về — dọn sạch số thập phân dài
      // còn sót lại từ trước (vd. 949.9300000000001), không cần cờ di trú
      // riêng vì làm tròn không phá hỏng gì dù chạy lại nhiều lần.
      debugInfo.rawCloudStudyTime = cloud.studyTime || {};
      const cloudStudyTime = roundStudyTimeMap(cloud.studyTime);
      const roundingFix = {};
      Object.keys(cloud.studyTime || {}).forEach((k) => {
        if (cloud.studyTime[k] !== cloudStudyTime[k]) roundingFix[`studyTime.${k}`] = cloudStudyTime[k];
      });
      if (Object.keys(roundingFix).length) {
        updateDoc(ref, roundingFix)
          .catch((e) => console.warn("Không dọn được số thập phân cũ:", e));
      }
      const pendingStudyDelta = isFreshDeviceForThisAccount
        ? {}
        : computeStudyTimeDelta(before.studyTime, readSyncedBaseline());
      const displayStudyTime = Object.assign({}, cloudStudyTime);
      Object.keys(pendingStudyDelta).forEach((k) => {
        displayStudyTime[k] = (displayStudyTime[k] || 0) + pendingStudyDelta[k];
      });
      if (Object.keys(displayStudyTime).length) writeLocal(STUDY_TIME_KEY, displayStudyTime);
      else removeLocal(STUDY_TIME_KEY);
      writeSyncedBaseline(cloudStudyTime);
      if (Object.keys(pendingStudyDelta).length) hasPending = true;

      // (3) streak/examGoal/mockExamResults: giữ local nếu đang pending, nếu
      // không thì nhận thẳng từ cloud.
      const otherSynced = readOtherSynced();
      const cloudOther = { streak: cloud.streak || null, examGoal: cloud.examGoal || null, mockExamResults: cloud.mockExamResults || [] };
      const displayOther = {};
      const newOtherSynced = Object.assign({}, otherSynced);
      Object.keys(cloudOther).forEach((field) => {
        if (field === "streak") {
          const merged = mergeStreak(before.streak, cloudOther.streak);
          displayOther.streak = merged;
          newOtherSynced.streak = merged;
          if (stableStringify(merged) !== stableStringify(cloudOther.streak)) {
            hasPending = true;
            // Local đang tiến xa hơn (lastDate mới hơn, hoặc cùng ngày nhưng
            // count cao hơn) — tự sửa lại cloud ngay tại đây: cơ chế pending
            // chung (pushNow) sẽ không phát hiện ra việc này vì newOtherSynced
            // vừa được đặt khớp với giá trị local ở trên.
            updateDoc(ref, { streak: merged }).catch((e) => console.warn("Không tự sửa được streak trên cloud:", e));
          }
          return;
        }
        if (field === "mockExamResults") {
          // Không chọn "local HOẶC cloud" như examGoal — HỢP (union) theo
          // "date" để không thiết bị nào làm mất kết quả thi thử của thiết bị
          // kia: phần cục bộ chưa kịp đẩy (isFreshDeviceForThisAccount thì bỏ
          // qua, như known/studyTime) được gộp thêm vào cloud, không thay nó.
          const extra = isFreshDeviceForThisAccount ? [] : (before.mockExamResults || []);
          const merged = mergeMockExamResults(cloudOther.mockExamResults, extra);
          displayOther.mockExamResults = merged;
          newOtherSynced.mockExamResults = merged;
          if (stableStringify(merged) !== stableStringify(cloudOther.mockExamResults)) {
            hasPending = true;
            // Local có kết quả cloud chưa có (hoặc cloud còn thừa field name
            // null cũ) -> tự ghi lại bản đã hợp lên cloud ngay, lý do giống
            // streak ở trên: newOtherSynced vừa khớp local nên pushNow sẽ
            // không tự phát hiện ra để đẩy.
            updateDoc(ref, { mockExamResults: merged }).catch((e) => console.warn("Không tự gộp được kết quả thi thử lên cloud:", e));
          }
          return;
        }
        const pending = !isFreshDeviceForThisAccount && isFieldPending(before[field], otherSynced[field]);
        if (pending) {
          displayOther[field] = before[field];
          hasPending = true;
        } else {
          displayOther[field] = cloudOther[field];
          newOtherSynced[field] = cloudOther[field];
        }
      });
      writeOtherSynced(newOtherSynced);
      if (displayOther.streak) writeLocal(STREAK_KEY, displayOther.streak);
      // streak chỉ "chảy một chiều": không xoá về rỗng khi chưa có giá trị
      // nào (tài khoản mới chẳng hạn) — streak.js tự ghi giá trị mới mỗi lần
      // tải trang, xoá ở đây sẽ gây ghi/xoá lặp vô hạn.
      if (displayOther.examGoal) writeLocal(EXAM_GOAL_KEY, displayOther.examGoal);
      else removeLocal(EXAM_GOAL_KEY);
      if (displayOther.mockExamResults && displayOther.mockExamResults.length) writeLocal(MOCK_EXAM_RESULTS_KEY, displayOther.mockExamResults);
      else removeLocal(MOCK_EXAM_RESULTS_KEY);

      after = {
        known: displayKnown,
        streak: displayOther.streak || before.streak,
        studyTime: displayStudyTime,
        examGoal: displayOther.examGoal,
        mockExamResults: displayOther.mockExamResults,
      };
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

  try { localStorage.setItem(SYNCED_FOR_UID_KEY, uid); } catch (e) { /* storage unavailable */ }

  debugInfo.isFreshDevice = isFreshDeviceForThisAccount;
  debugInfo.afterStudyTime = after.studyTime;

  // Còn phần đang chờ đẩy sau khi đồng bộ — đẩy nốt luôn, không chờ lần ghi
  // local tiếp theo mới kích hoạt.
  if (hasPending) scheduleCloudPush();

  // Luôn báo đã đọc xong dữ liệu — trang có thể đã render TRƯỚC KHI đọc xong
  // (vd. vừa đăng nhập, renderAll() chạy ngay theo hsk:auth-changed trong khi
  // getDoc còn đang chờ mạng), nên các trang có nghe (profile.js) cần cơ hội
  // cập nhật lại NGAY ở đây, không chỉ trông chờ vào việc tải lại trang bên
  // dưới (chỉ tải lại khi "changed" — còn sự kiện này luôn bắn, kể cả khi
  // không có gì đổi, để chắc chắn UI khớp với local storage mới nhất).
  window.dispatchEvent(new CustomEvent("hsk:cloud-synced"));

  // Thời gian học cộng dồn qua increment() ở server nhiều lần có thể lệch
  // rất nhỏ so với tổng tính ở client (sai số dấu phẩy động, do giây có
  // nhiều số thập phân) dù về bản chất là "giống nhau" — làm tròn xuống giây
  // nguyên khi so sánh để tránh báo "đã đổi" giả chỉ vì lệch 0.000001 giây.
  function roundStudyTime(map) {
    const out = {};
    Object.keys(map || {}).forEach((k) => { out[k] = Math.round((map[k] || 0) * 100) / 100; });
    return out;
  }

  // Không còn tự tải lại trang nữa: các trang giờ đợi tín hiệu "ready" (xem
  // markReady ở onAuthStateChanged) rồi mới render LẦN ĐẦU, nên không cần
  // render-sai-rồi-tải-lại-để-sửa như trước (vừa thừa vừa gây nhấp nháy).
  // Vẫn tính changedReasons để hiện trong debug panel, hữu ích khi chẩn đoán.
  const changedReasons = [];
  if (stableStringify(after.known) !== stableStringify(before.known)) changedReasons.push("known");
  if (stableStringify(after.streak) !== stableStringify(before.streak)) changedReasons.push("streak");
  if (stableStringify(roundStudyTime(after.studyTime)) !== stableStringify(roundStudyTime(before.studyTime || {}))) changedReasons.push("studyTime");
  if (stableStringify(after.examGoal) !== stableStringify(before.examGoal || null)) changedReasons.push("examGoal");
  if (stableStringify(after.mockExamResults) !== stableStringify(before.mockExamResults || [])) changedReasons.push("mockExamResults");
  debugInfo.changedReasons = changedReasons;
  console.log("[hsk-sync]", debugInfo);
}

// profile.html luôn ở thư mục gốc; các trang bài học nằm trong thư mục con
// (hsk1/, hsk2/...) nên cần thêm "../" vào đường dẫn. Gắn kèm "from" để nút
// back ở trang cá nhân quay lại đúng trang đã mở nó, thay vì luôn về trang chủ.
function profileHref() {
  const m = window.location.pathname.match(/\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//);
  return (m ? "../" : "") + "profile.html" + (m ? "?from=" + m[1] : "");
}

// Đóng mọi dropdown avatar đang mở khi bấm ra ngoài.
document.addEventListener("click", () => {
  document.querySelectorAll(".auth-dropdown.show").forEach((el) => el.classList.remove("show"));
});

function renderAuthUI(user) {
  document.querySelectorAll(".auth-slot").forEach((el) => el.remove());
  // .auth-dropdown không còn nằm bên trong .auth-slot (xem lý do bên dưới),
  // nên phải dọn riêng ở đây để tránh để lại bản cũ mỗi lần renderAuthUI chạy lại.
  document.querySelectorAll(".auth-dropdown").forEach((el) => el.remove());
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
        </span>`;
      const dropdown = document.createElement("div");
      dropdown.className = "auth-dropdown";
      const themeItemsHtml = user.email === THEME_ADMIN_EMAIL
        ? `<div class="auth-dropdown-sep"></div>
           <div class="auth-dropdown-label">Đổi theme (admin)</div>
           ${THEME_OPTIONS.map((t) => `<button type="button" class="auth-dropdown-item" data-theme-opt="${t.id}">${t.label}</button>`).join("")}`
        : "";
      dropdown.innerHTML = `
        <a class="auth-dropdown-item" href="${profileHref()}"><svg viewBox="0 0 24 24" fill="currentColor" class="icon-nav" aria-hidden="true"><circle cx="12" cy="8" r="4" opacity="0.4"/><path d="M4 20.5C4 16.9 7.58 14 12 14s8 2.9 8 6.5V21H4Z"/></svg> Trang cá nhân</a>
        <button type="button" class="auth-dropdown-item auth-dropdown-logout"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-nav" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg> Đăng xuất</button>
        ${themeItemsHtml}`;
      slot.querySelector(".auth-avatar-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        document.querySelectorAll(".auth-dropdown.show").forEach((el) => {
          if (el !== dropdown) el.classList.remove("show");
        });
        dropdown.classList.toggle("show");
      });
      dropdown.querySelector(".auth-dropdown-logout").addEventListener("click", () => {
        resetSyncBaselines();
        signOut(auth);
      });
      dropdown.querySelectorAll("[data-theme-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setDoc(doc(db, "config", "theme"), { theme: btn.dataset.themeOpt, updatedAt: serverTimestamp() })
            .catch((e) => {
              console.warn("Đổi theme thất bại:", e);
              alert("Đổi theme không thành công, thử lại sau.");
            });
          dropdown.classList.remove("show");
        });
      });
      // .auth-dropdown vốn định vị position:absolute theo .topbar (ancestor
      // position:relative gần nhất), không phải theo .auth-slot — nên gắn nó
      // là con trực tiếp của .topbar (thay vì nằm trong .auth-slot/topbar-right)
      // không đổi vị trí hiển thị, nhưng thoát khỏi overflow:hidden của
      // topbar-right (vốn dùng để cắt gọn nội dung quá dài, không tràn sang
      // cột giữa) — nếu không, dropdown cũng bị cắt mất, không hiện ra được.
      (host.closest(".topbar") || host).appendChild(dropdown);
    } else {
      // Trang chủ vẫn hiện nút chữ "Đăng nhập" đầy đủ (đủ chỗ, rõ ràng cho
      // người mới); các trang khác (HSK1-4, trang cá nhân) thu gọn thành
      // icon — nhận biết trang chủ qua .home-hero-actions (chỉ có ở đó).
      const isHomePage = !!document.querySelector(".home-hero-actions");
      slot.innerHTML = isHomePage
        ? `<button type="button" class="auth-login">Đăng nhập</button>`
        : `<button type="button" class="auth-login auth-login-icon" title="Đăng nhập" aria-label="Đăng nhập">${LOGIN_ICON_SVG}</button>`;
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

// Báo cho trang biết đã có thể hiển thị dữ liệu (đã biết trạng thái đăng
// nhập, và nếu có đăng nhập thì đã đọc xong Firestore) — các trang (profile.js,
// study-stats.js, app.js) đợi tín hiệu này trước khi render lần đầu, tránh
// hiện dữ liệu cũ rồi phải tải lại trang mới đúng (gây nhấp nháy). Script nhỏ
// ở đầu mỗi trang HTML đã định nghĩa sẵn window.__hskMarkReady (và tự fire
// sau 2.5s nếu mục này không tải được/mạng lỗi, để trang không bị treo mãi).
function markReady() {
  if (typeof window.__hskMarkReady === "function") window.__hskMarkReady();
}

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  renderAuthUI(user);
  window.__hskAuthUser = user;
  window.dispatchEvent(new CustomEvent("hsk:auth-changed", { detail: { user } }));
  if (user) {
    // Luôn đọc lại database mỗi lần tải trang khi đã đăng nhập (không còn
    // giới hạn một lần mỗi tab) — xem ghi chú đầu file. Đợi đọc xong rồi mới
    // báo "ready", để trang chỉ render một lần duy nhất với dữ liệu đúng.
    syncFromCloud(user.uid).finally(markReady);
  } else {
    markReady();
  }
});

// Theme toàn site — public read (xem firestore.rules), lắng nghe liên tục
// (onSnapshot, không phải getDoc 1 lần) để khi admin đổi theme, MỌI tab
// đang mở (kể cả người chưa đăng nhập) cũng đổi theo ngay không cần tải
// lại trang. theme.js (file riêng, load trên mọi trang) lắng nghe sự kiện
// này để áp theme + hiệu ứng động tương ứng.
onSnapshot(
  doc(db, "config", "theme"),
  (snap) => {
    const theme = snap.exists() ? snap.data().theme || "default" : "default";
    window.__hskTheme = theme;
    window.dispatchEvent(new CustomEvent("hsk:theme-changed", { detail: { theme } }));
  },
  (err) => console.warn("Không đọc được theme:", err)
);

/* ===== Báo lỗi / Góp ý — bình luận công khai lưu thẳng vào Firestore
   (collection "feedback"), thay cho Google Form nhúng iframe trước đây. Ai
   cũng xem được danh sách (kể cả chưa đăng nhập), chỉ cần đăng nhập mới gửi
   được. Hiện dưới dạng 1 nút tròn/pill góc dưới bên phải, bấm vào mở ra 1
   box chat nhỏ (đóng/mở được) — xuất hiện trên MỌI trang (tiêm bằng JS ở
   đây, không cần markup riêng từng trang). Vì bình luận công khai, email
   luôn được ẩn bớt trước khi hiện ra (vd duongkien.hust@gmail.com ->
   duon**********@gmail.com), không hiện tên thật/ảnh đại diện Google. */
function maskEmail(email) {
  if (!email) return "Ẩn danh";
  const at = email.indexOf("@");
  if (at <= 0) return email;
  const local = email.slice(0, at);
  const domain = email.slice(at);
  const visible = Math.min(4, Math.max(1, local.length - 1));
  return local.slice(0, visible) + "*".repeat(Math.max(0, local.length - visible)) + domain;
}

function escapeHtmlFb(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function feedbackTimeAgo(date) {
  if (!date) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return diffMin + " phút trước";
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return diffHour + " giờ trước";
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return diffDay + " ngày trước";
  return date.toLocaleDateString("vi-VN");
}

let feedbackUnsub = null;

// Tổng số bình luận thật (không bị giới hạn bởi limit(50) của query hiển
// thị danh sách) — dùng getCountFromServer riêng (1 lượt đọc rẻ, không cần
// tải hết toàn bộ document) để hiện cạnh tiêu đề panel VÀ ngay trên nút nổi
// (để thấy số mà không cần mở panel).
function refreshFeedbackCount() {
  const titleEl = document.getElementById("feedbackPanelTitle");
  const fabCountEl = document.getElementById("feedbackFabCount");
  if (!titleEl && !fabCountEl) return;
  getCountFromServer(collection(db, "feedback"))
    .then((snap) => {
      const count = snap.data().count;
      if (titleEl) titleEl.textContent = "Báo lỗi / Góp ý (" + count + ")";
      if (fabCountEl) fabCountEl.textContent = "(" + count + ")";
    })
    .catch(() => {});
}

function renderFeedbackList(docs) {
  const list = document.getElementById("feedbackList");
  if (!list) return;
  if (!docs.length) {
    list.innerHTML = '<div class="feedback-empty">Chưa có bình luận nào. Hãy là người đầu tiên góp ý!</div>';
    return;
  }
  list.innerHTML = docs.map((d) => {
    const data = d.data();
    const when = data.createdAt && data.createdAt.toDate ? feedbackTimeAgo(data.createdAt.toDate()) : "";
    const label = maskEmail(data.email || "");
    return (
      '<div class="feedback-item">' +
        '<div class="feedback-item-head"><span class="feedback-item-name">' + escapeHtmlFb(label) + '</span><span class="feedback-item-time">' + when + "</span></div>" +
        '<div class="feedback-item-text">' + escapeHtmlFb(data.text || "") + "</div>" +
      "</div>"
    );
  }).join("");
  list.scrollTop = list.scrollHeight;
}

function renderFeedbackCompose() {
  const compose = document.getElementById("feedbackCompose");
  if (!compose) return;
  if (currentUser) {
    compose.innerHTML =
      '<textarea id="feedbackInput" placeholder="Mô tả lỗi hoặc góp ý của bạn…" rows="2" maxlength="1000"></textarea>' +
      '<button type="button" class="feedback-send-btn" id="feedbackSend">Gửi</button>';
    const input = compose.querySelector("#feedbackInput");
    const send = compose.querySelector("#feedbackSend");
    function doSend() {
      const text = input.value.trim();
      if (!text) return;
      send.disabled = true;
      addDoc(collection(db, "feedback"), {
        text: text.slice(0, 1000),
        uid: currentUser.uid,
        email: currentUser.email || "",
        page: location.pathname,
        createdAt: serverTimestamp(),
      }).then(() => {
        input.value = "";
        refreshFeedbackCount();
      }).catch((e) => {
        console.warn("Gửi phản hồi thất bại:", e);
        alert("Gửi không thành công, thử lại sau.");
      }).finally(() => {
        send.disabled = false;
        input.focus();
      });
    }
    send.addEventListener("click", doSend);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        doSend();
      }
    });
  } else {
    compose.innerHTML =
      '<div class="feedback-login-prompt">' +
        "<span>Đăng nhập để gửi bình luận</span>" +
        '<button type="button" class="feedback-login-btn" id="feedbackLoginBtn">Đăng nhập với Google</button>' +
      "</div>";
    compose.querySelector("#feedbackLoginBtn").addEventListener("click", () => {
      signInWithPopup(auth, provider).catch((e) => console.warn("Đăng nhập Google thất bại:", e));
    });
  }
}

function ensureFeedbackWidget() {
  if (document.getElementById("feedbackFab")) return;

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "feedback-fab";
  fab.id = "feedbackFab";
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-4.5 4V17H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/></svg>' +
    "<span>Góp ý</span>" +
    '<span class="feedback-fab-count" id="feedbackFabCount"></span>';

  const panel = document.createElement("div");
  panel.className = "feedback-panel";
  panel.id = "feedbackPanel";
  panel.innerHTML =
    '<div class="feedback-panel-header"><span id="feedbackPanelTitle">Báo lỗi / Góp ý</span><button type="button" class="icon-btn" id="feedbackPanelClose" title="Đóng">✕</button></div>' +
    '<div class="feedback-list" id="feedbackList"><div class="feedback-empty">Đang tải…</div></div>' +
    '<div class="feedback-compose" id="feedbackCompose"></div>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  renderFeedbackCompose();
  refreshFeedbackCount();

  function openPanel() {
    panel.classList.add("show");
    fab.classList.add("active");
    refreshFeedbackCount();
    if (!feedbackUnsub) {
      const q = query(collection(db, "feedback"), orderBy("createdAt", "desc"), limit(50));
      feedbackUnsub = onSnapshot(
        q,
        (snap) => renderFeedbackList([...snap.docs].reverse()),
        (err) => {
          console.warn("Không tải được danh sách phản hồi:", err);
          const list = document.getElementById("feedbackList");
          if (list) list.innerHTML = '<div class="feedback-empty">Không tải được. Thử lại sau.</div>';
        }
      );
    }
  }
  function closePanel() {
    panel.classList.remove("show");
    fab.classList.remove("active");
  }
  fab.addEventListener("click", () => {
    if (panel.classList.contains("show")) closePanel();
    else openPanel();
  });
  panel.querySelector("#feedbackPanelClose").addEventListener("click", closePanel);
}

/* ===== "Mua trà đá" — nút nổi xếp trên Góp ý, bấm ra popup hiện mã QR
   chuyển khoản ủng hộ + lời cảm ơn. Tĩnh hoàn toàn (không đọc/ghi Firestore),
   đặt cạnh ensureFeedbackWidget() vì cùng là widget nổi tiêm vào mọi trang. */
function ensureTipWidget() {
  if (document.getElementById("tipFab")) return;

  const inSubfolder = /\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//.test(window.location.pathname);
  // ?t=... để luôn tải mới, không dùng lại bản cache cũ của trình duyệt —
  // header Cache-Control: no-cache (xem firebase.json) chỉ chặn cache MỚI từ
  // lúc đó trở đi, không tự xoá bản đã lỡ cache từ TRƯỚC trên máy người dùng.
  const qrSrc = `${inSubfolder ? "../" : ""}assets/support/tra-da-qr.jpg?t=${Date.now()}`;

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "tip-fab";
  fab.id = "tipFab";
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M12 21s-6.7-4.2-9.3-8.3C1 10 1.7 6.6 4.6 5.1c2.4-1.3 5-0.4 6.4 1.6l1 1.4 1-1.4c1.4-2 4-2.9 6.4-1.6 2.9 1.5 3.6 4.9 1.9 7.6C18.7 16.8 12 21 12 21Z"/></svg>' +
    "<span>Donate</span>";

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay tip-modal-overlay";
  overlay.id = "tipModalOverlay";
  overlay.innerHTML = `
    <div class="modal tip-modal">
      <div class="tip-modal-header">
        <span class="tip-modal-header-text">
          <span class="tip-modal-header-title">Cảm ơn bạn!</span>
          <span class="tip-modal-header-sub">Chúc bạn học tập hiệu quả!</span>
        </span>
        <button type="button" class="icon-btn" id="tipModalClose" title="Đóng">✕</button>
      </div>
      <img class="tip-modal-qr" src="${qrSrc}" alt="Mã QR chuyển khoản mua trà đá">
    </div>`;

  document.body.appendChild(fab);
  document.body.appendChild(overlay);

  function openModal() { overlay.classList.add("show"); }
  function closeModal() { overlay.classList.remove("show"); }
  fab.addEventListener("click", openModal);
  overlay.querySelector("#tipModalClose").addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => { ensureFeedbackWidget(); ensureTipWidget(); });
} else {
  ensureFeedbackWidget();
  ensureTipWidget();
}

window.addEventListener("hsk:auth-changed", renderFeedbackCompose);
