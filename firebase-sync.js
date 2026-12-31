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

   2) Thời gian học: MỖI THIẾT BỊ ghi vào ô riêng của nó (studyBy.<máy>.<ngày>)
      TỔNG số giây máy đó đã học, tổng hiển thị = cộng mọi máy + studyTime (số
      cũ, giờ chỉ đọc). Trước đây dùng increment(): khi trang bị đóng trước
      lúc nhận phản hồi, máy tưởng chưa gửi nên gửi lại và bị cộng đôi. Ghi
      số tuyệt đối thì gửi lại bao nhiêu lần cũng ra một kết quả.

   3) examGoal: ĐÚNG MỘT giá trị đơn do người dùng tự sửa (mục tiêu ôn thi),
      không có khái niệm "hợp nhất" — so với OTHER_SYNCED_KEY (ảnh chụp giá
      trị mà thiết bị này biết chắc đã khớp với cloud): nếu local hiện tại
      KHÁC ảnh chụp đó nghĩa là có thay đổi cục bộ chưa kịp đẩy lên, giữ
      nguyên giá trị local khi pull (không cho cloud đè mất) và đẩy lại ngay;
      nếu local vẫn khớp ảnh chụp (không có gì đang chờ) thì nhận thẳng giá
      trị mới từ cloud.

   4) streak: nhiều thiết bị cùng tự tính lại mỗi lần tải trang (streak.js) nên
      một máy có dữ liệu cũ có thể tự "reset" sai — hợp (merge) theo chuỗi ngày,
      xem mergeStreak() và healStreak().

   5) mockExamResults: tập kết quả thêm từ nhiều thiết bị — arrayUnion() khi đẩy
      lên, hợp theo "date" khi tải về (hiện 20 lần gần nhất).

   6) gameBest: điểm cao từng trò chơi — lấy số lớn nhất.

   7) srs (lịch ôn + sổ từ hay sai, xem srs.js): từng từ một field path riêng
      như known; giá trị là chuỗi "bậc,ngày,lúc,sai" (kèm lịch viết), hai bên khác nhau thì lấy
      bản có "lúc" lớn hơn. today (bài học hôm nay): ngày mới hơn thắng, cùng
      ngày thì gộp các phần đã làm. gram (lịch ôn ngữ pháp, xem grammar-quiz.js)
      và fill (kết quả điền câu vào đoạn văn, xem fill-passage.js) theo đúng
      cách của srs.

   8) noticeSeen, 9) week: xem maxSeen() và week.js.

   11) who { n: tên, p: ảnh } của tài khoản Google: để hiện trong bảng xếp hạng, xem saveWho().
      nick: nickname người này đặt, "" là dùng tên thật, chưa có là chưa hỏi (nickname.js).
      rankOff: người này không muốn có tên trong bảng. Bảng nằm ở document boards/study, xem publishRank().

   10) push (nhắc học qua thông báo của máy): không đi qua localStorage, mỗi máy
      ghi thẳng ô của mình, xem reminder.js.

   13) plan: theo dõi kế hoạch thi của admin, ghi thẳng từng mục, xem ke-hoach.js.
   12) on: lúc gần nhất tài khoản mở trang, theo giờ máy chủ, xem pingOnline().

   KHÔNG BAO GIỜ đẩy lên khi chưa đọc xong cloud của đúng tài khoản này (xem
   syncedUid): dữ liệu trên máy lúc đó có thể cũ hoặc là của người khác. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, deleteField,
  arrayUnion, runTransaction, collection, addDoc, query, where, orderBy, limit, onSnapshot,
  serverTimestamp, getCountFromServer, getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { initReminder } from "./reminder.js";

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
const ADMIN_EMAIL = "duongkien.hust@gmail.com";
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
const GAME_BEST_KEYS = ["hsk_lantern_best_v1", "hsk_runner_best_v1", "hsk_kite_best_v1", "hsk_travel_best_v1", "hsk_travel_xian_best_v1", "hsk_travel_chengdu_best_v1", "hsk_travel_guilin_best_v1", "hsk_travel_shanghai_best_v1", "hsk_travel_haerbin_best_v1"];
const SRS_KEYS = KNOWN_KEYS.map((k) => k.replace("known", "srs"));
const GRAM_KEYS = KNOWN_KEYS.map((k) => k.replace("known", "gram"));
const FILL_KEYS = KNOWN_KEYS.map((k) => k.replace("known", "fill")); // chỉ HSK4 dùng, xem fill-passage.js
const TODAY_KEYS = KNOWN_KEYS.map((k) => k.replace("known", "today"));
const NOTICE_SEEN_KEY = "hsk_notice_seen_v1"; // { t: thông báo mới nhất đã xem, d: ngày mở chuông gần nhất, p, q: tin mới nhất và ngày gần nhất đã báo bằng popup, c: bình luận mới nhất đã xem ở Comment, h: thông báo đã xoá }
const WEEK_KEY = "hsk_week_v1"; // { ngày thứ Hai: [tổng từ đã thuộc, ngày ghi] }, xem week.js
const SYNCED_DATA_KEYS = [NOTICE_SEEN_KEY, WEEK_KEY, ...KNOWN_KEYS, ...SRS_KEYS, ...GRAM_KEYS, ...FILL_KEYS, ...TODAY_KEYS, STREAK_KEY, STUDY_TIME_KEY, EXAM_GOAL_KEY, MOCK_EXAM_RESULTS_KEY, ...GAME_BEST_KEYS];

// Trạng thái từng-từ (theo từng KNOWN_KEYS) mà thiết bị này biết chắc đã
// khớp với Firestore tính đến lần đồng bộ (pull hoặc push) gần nhất. Dùng để
// tính từ nào vừa được đánh dấu/bỏ đánh dấu cục bộ mà CHƯA kịp đẩy lên.
const KNOWN_SYNCED_KEY = "hsk_known_synced_v1";
// Ảnh chụp streak/examGoal/mockExamResults mà thiết bị này biết chắc đã khớp
// với Firestore tính đến lần đồng bộ gần nhất — xem ghi chú (3) ở đầu file.
const OTHER_SYNCED_KEY = "hsk_other_synced_v1";
// Mã của trình duyệt này, để thời gian học của mỗi máy nằm ở ô riêng.
const DEVICE_ID_KEY = "hsk_device_id_v1";
// Giây/ngày do CÁC MÁY KHÁC (và số cũ) đóng góp, theo lần đọc cloud gần nhất.
// Phần của máy này = số đang hiển thị trên máy trừ đi phần này.
const STUDY_OTHERS_KEY = "hsk_study_others_v2";
// Giây/ngày của máy này mà cloud đã nhận.
const STUDY_PUSHED_KEY = "hsk_study_pushed_v2";
// Baseline của cách cộng dồn cũ, chỉ đọc một lần khi nâng cấp.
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
const STUDY_PUSH_DELAY_MS = 60000; // nhịp đếm giờ học 15s/lần: gom lại cho đỡ tốn lượt ghi
const SRS_PUSH_DELAY_MS = 10000; // lật thẻ liên tục: gom nhiều từ vào một lượt ghi
const RESYNC_AFTER_MS = 30000; // quay lại trang sau chừng này thì đọc lại cloud
const RETRY_MS = 15000;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
const reminder = initReminder({ app, deviceId, remove: deleteField, save: (uid, change) => updateUser(doc(db, "users", uid), change) });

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
    gameBest: Object.fromEntries(GAME_BEST_KEYS.map((k) => [k, Number(readLocal(k)) || 0])),
    srs: Object.fromEntries(SRS_KEYS.map((k) => [k, readLocal(k) || {}])),
    gram: Object.fromEntries(GRAM_KEYS.map((k) => [k, readLocal(k) || {}])),
    fill: Object.fromEntries(FILL_KEYS.map((k) => [k, readLocal(k) || {}])),
    today: Object.fromEntries(TODAY_KEYS.map((k) => [k, readLocal(k)])),
    noticeSeen: readLocal(NOTICE_SEEN_KEY),
    week: readLocal(WEEK_KEY) || {},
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

// ---------- (7) Lịch ôn và bài học hôm nay ----------
const srsTime = (v) => (v ? Number(v.split(",")[2]) || 0 : -1);
// Các từ mà bản "mine" mới hơn bản "theirs".
function newerSrs(mine, theirs) {
  const out = {};
  Object.keys(mine || {}).forEach((w) => { if (srsTime(mine[w]) > srsTime((theirs || {})[w])) out[w] = mine[w]; });
  return out;
}
function mergeToday(mine, cloud) {
  if (!mine || !cloud) return mine || cloud || null;
  // l, lt: bài đang học do người học chọn, lần chọn sau thắng và giữ qua các ngày.
  const last = (mine.lt || 0) > (cloud.lt || 0) ? mine : cloud, at = last.l ? { l: last.l, lt: last.lt } : {};
  if (mine.d !== cloud.d) return Object.assign({}, mine.d > cloud.d ? mine : cloud, at);
  const done = Object.assign({}, cloud.done);
  // 1 = đã làm, 2 = bỏ qua: máy nào đã làm thật thì tính là đã làm.
  Object.keys(mine.done || {}).forEach((s) => { done[s] = done[s] ? Math.min(done[s], mine.done[s]) : mine.done[s]; });
  return Object.assign({}, last === mine ? cloud : mine, last, { done }); // vừa đổi bài thì theo nội dung của máy đổi
}

// ---------- (8) Đã xem thông báo tới đâu: máy nào xem xa hơn thì lấy máy đó ----------
function maxSeen(a, b) {
  if (!a || !b) return a || b || null;
  const out = { t: Math.max(a.t || 0, b.t || 0), d: Math.max(a.d || 0, b.d || 0), p: Math.max(a.p || 0, b.p || 0), q: Math.max(a.q || 0, b.q || 0) };
  if (a.c || b.c) out.c = Math.max(a.c || 0, b.c || 0);
  if (a.y || b.y) out.y = Math.max(a.y || 0, b.y || 0); // thiệp năm mới đã xem (new-year.js)
  // h: thông báo người dùng đã xoá, gộp của cả hai máy. Bỏ mục quá cũ vì thông báo đó cũng đã tự ẩn (notices.js).
  const h = {}, oldest = Math.floor(Date.now() / 864e5) - 9;
  for (const from of [a.h || {}, b.h || {}]) for (const k in from) if (from[k] > oldest) h[k] = Math.max(h[k] || 0, from[k]);
  if (Object.keys(h).length) out.h = h;
  return out;
}

// ---------- (2) Thời gian học: mỗi máy một ô ----------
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
function deviceId() {
  let id = readLocal(DEVICE_ID_KEY);
  if (!id) {
    id = "d" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, "0")).join("");
    writeLocal(DEVICE_ID_KEY, id);
  }
  return id;
}
function maxPerDay(a, b) {
  const out = Object.assign({}, a);
  Object.keys(b).forEach((k) => { out[k] = Math.max(out[k] || 0, b[k]); });
  return out;
}
function sumPerDay(maps) {
  const out = {};
  maps.forEach((m) => Object.keys(m || {}).forEach((k) => { out[k] = (out[k] || 0) + Math.round(m[k] || 0); }));
  return out;
}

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

// Số ngày học liên tiếp tính từ lịch sử là mức tối thiểu chắc chắn đúng của
// streak — dùng để tự sửa khi số đếm từng bị một máy cũ hạ xuống.
function healStreak(streak, studyTime) {
  if (!streak || !streak.lastDate) return streak;
  let n = 1; // lastDate là ngày đã vào trang, dù chưa kịp ghi giây nào
  for (let d = addDaysStr(streak.lastDate, -1); studyTime[d] > 0; d = addDaysStr(d, -1)) n++;
  return n > (streak.count || 0) ? { count: n, lastDate: streak.lastDate } : streak;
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
  SYNCED_DATA_KEYS.forEach(removeLocal);
  resetSyncBaselines();
}

// Reset mọi baseline đồng bộ (không đụng tới dữ liệu đang hiển thị) — gọi khi
// đổi/đăng xuất tài khoản, để lần đăng nhập kế tiếp (tài khoản khác, hoặc
// cùng tài khoản nhưng sau khi đã đăng xuất) được coi là "chưa từng đồng bộ"
// và không bảo vệ nhầm dữ liệu cũ còn sót lại trên máy.
function resetSyncBaselines() {
  [KNOWN_SYNCED_KEY, STUDY_TIME_SYNCED_KEY, STUDY_OTHERS_KEY, STUDY_PUSHED_KEY, OTHER_SYNCED_KEY, SYNCED_FOR_UID_KEY].forEach(removeLocal);
}

let currentUser = null;
let syncedUid = null; // tài khoản mà trang này đã đọc xong cloud; chỉ khi đó mới được đẩy lên
let lastSyncAt = 0;
let pushTimer = null;
let retryTimer = null;
// true trong lúc đang GHI dữ liệu kéo về từ cloud xuống local. Khi đó các
// lệnh ghi local không được coi là "người dùng vừa thay đổi" nên không được
// lên lịch đẩy ngược lên cloud.
let applyingFromCloud = false;

const canPush = () => !!currentUser && syncedUid === currentUser.uid;

// So dữ liệu trên máy với phần cloud đã biết, ra đúng những gì cần gửi. Mọi thứ
// gửi đi đều gửi lại được nhiều lần mà không đổi kết quả, nên không sợ trang bị
// đóng trước khi nhận phản hồi. Trả về null nếu không có gì mới; commit() ghi
// nhận phần đã gửi sau khi thành công.
function buildPush() {
  const local = collectLocalData();
  const payload = {};
  const commits = [];

  // (1) Từ đã thuộc: field path riêng cho từng từ vừa đổi.
  const knownSynced = readKnownSynced();
  KNOWN_KEYS.forEach((level) => {
    const d = computeKnownWordDelta(local.known[level], knownSynced[level]);
    if (!d.added.length && !d.removed.length) return;
    d.added.forEach((w) => { payload[`known.${level}.${w}`] = true; });
    d.removed.forEach((w) => { payload[`known.${level}.${w}`] = deleteField(); });
    commits.push(() => {
      // Chỉ áp đúng phần vừa gửi: baseline có thể đã được một lần đọc cloud cập nhật.
      const snap = readKnownSynced();
      const m = snap[level] = snap[level] || {};
      d.added.forEach((w) => { m[w] = true; });
      d.removed.forEach((w) => { delete m[w]; });
      writeKnownSynced(snap);
    });
  });

  // (2) Thời gian học: tổng của riêng máy này theo ngày.
  const mine = computeStudyTimeDelta(local.studyTime, readLocal(STUDY_OTHERS_KEY));
  const pushed = readLocal(STUDY_PUSHED_KEY) || {};
  const days = Object.keys(mine).filter((k) => mine[k] > (pushed[k] || 0));
  if (days.length) {
    const id = deviceId();
    const sent = {};
    days.forEach((k) => { sent[k] = mine[k]; payload[`studyBy.${id}.${k}`] = mine[k]; });
    commits.push(() => writeLocal(STUDY_PUSHED_KEY, maxPerDay(readLocal(STUDY_PUSHED_KEY) || {}, sent)));
  }

  const synced = readOtherSynced();
  const remember = (field, value) => commits.push(() => writeOtherSynced(Object.assign(readOtherSynced(), { [field]: value })));

  // (3)(4) Giá trị đơn.
  ["streak", "examGoal"].forEach((field) => {
    if (field === "streak" && !local.streak) return;
    if (!isFieldPending(local[field], synced[field])) return;
    payload[field] = local[field];
    remember(field, local[field]);
  });

  // (5) Kết quả thi thử: chỉ gửi các lần cloud chưa có.
  const cloudDates = new Set((synced.mockExamResults || []).map((r) => r && r.date));
  const newMock = local.mockExamResults.filter((r) => r && r.date && !cloudDates.has(r.date));
  if (newMock.length) {
    payload.mockExamResults = arrayUnion(...newMock);
    commits.push(() => {
      const snap = readOtherSynced();
      snap.mockExamResults = (snap.mockExamResults || []).concat(newMock);
      writeOtherSynced(snap);
    });
  }

  // (6) Điểm cao trò chơi.
  GAME_BEST_KEYS.forEach((k) => {
    const v = local.gameBest[k];
    if (v <= ((synced.gameBest || {})[k] || 0)) return;
    payload[`gameBest.${k}`] = v;
    commits.push(() => {
      const snap = readOtherSynced();
      snap.gameBest = Object.assign({}, snap.gameBest, { [k]: v });
      writeOtherSynced(snap);
    });
  });

  // (7) Lịch ôn và bài học hôm nay.
  const rememberIn = (field, k, value) => commits.push(() => {
    const snap = readOtherSynced();
    snap[field] = Object.assign({}, snap[field], { [k]: typeof value === "function" ? value((snap[field] || {})[k]) : value });
    writeOtherSynced(snap);
  });
  [["srs", SRS_KEYS], ["gram", GRAM_KEYS], ["fill", FILL_KEYS]].forEach(([field, keys]) => keys.forEach((k) => {
    const changed = newerSrs(local[field][k], (synced[field] || {})[k]);
    if (!Object.keys(changed).length) return;
    Object.keys(changed).forEach((w) => { payload[`${field}.${k}.${w}`] = changed[w]; });
    rememberIn(field, k, (old) => Object.assign({}, old, changed));
  }));
  TODAY_KEYS.forEach((k) => {
    const base = (synced.today || {})[k] || null, value = mergeToday(local.today[k], base);
    if (stableStringify(value) === stableStringify(base)) return;
    payload[`today.${k}`] = value;
    rememberIn("today", k, value);
  });

  // (8) Đã xem thông báo tới đâu.
  const seen = maxSeen(local.noticeSeen, synced.noticeSeen);
  if (stableStringify(seen) !== stableStringify(synced.noticeSeen || null)) {
    // Ghi từng mục, không ghi đè cả cụm: máy khác vừa xoá thông báo khác thì phần đó vẫn còn.
    const had = synced.noticeSeen || {}, hid = seen.h || {}, hadHid = had.h || {};
    ["t", "d", "p", "q", "c", "y"].forEach((k) => { if (seen[k] !== had[k]) payload[`noticeSeen.${k}`] = seen[k]; });
    Object.keys(hid).forEach((k) => { if (hid[k] !== hadHid[k]) payload[`noticeSeen.h.${k}`] = hid[k]; });
    Object.keys(hadHid).forEach((k) => { if (!(k in hid)) payload[`noticeSeen.h.${k}`] = deleteField(); });
    remember("noticeSeen", seen);
  }

  // (9) Mốc đầu tuần của báo cáo tuần: máy nào ghi trước thì giữ.
  const newWeeks = Object.keys(local.week).filter((w) => !(synced.week || {})[w]);
  if (newWeeks.length) {
    const sent = {};
    newWeeks.forEach((w) => { sent[w] = payload[`week.${w}`] = local.week[w]; });
    commits.push(() => writeOtherSynced(((snap) => Object.assign(snap, { week: Object.assign({}, sent, snap.week) }))(readOtherSynced())));
  }

  if (!Object.keys(payload).length) return null;
  payload.updatedAt = Date.now();
  return { payload, commit: () => commits.forEach((f) => f()) };
}

// Tài khoản mới chưa có document thì tạo trước rồi ghi.
async function updateUser(ref, change) {
  await updateDoc(ref, change).catch(async (e) => {
    if (!e || e.code !== "not-found") throw e;
    await setDoc(ref, { updatedAt: Date.now() }, { merge: true });
    await updateDoc(ref, change);
  });
}

// Trả về true nếu cloud đã có mọi thay đổi trên máy.
async function pushNow() {
  clearTimeout(pushTimer);
  pushTimer = null;
  if (!canPush()) return false;
  const push = buildPush();
  if (!push) return true;
  const uid = currentUser.uid;
  const ref = doc(db, "users", uid);
  try {
    // QUAN TRỌNG: updateDoc(), KHÔNG setDoc() — chỉ updateDoc() hiểu dấu chấm
    // trong tên field là đường dẫn lồng nhau (xem migrateFlatFields).
    await updateUser(ref, push.payload);
  } catch (e) {
    console.warn("Đồng bộ dữ liệu lên Firestore thất bại:", e);
    if (canPush()) scheduleCloudPush(RETRY_MS);
    return false;
  }
  // Trong lúc chờ mạng có thể đã đổi tài khoản: baseline trên máy không còn là của uid này.
  if (!canPush() || currentUser.uid !== uid) return true;
  push.commit();
  publishRank();
  // Người dùng có thể đã đổi tiếp trong lúc chờ (vd. bỏ dấu đúng từ vừa gửi).
  if (buildPush()) scheduleCloudPush();
  return true;
}

// Thay đổi thường: đợi 1,5s kể từ thay đổi cuối. Các lịch chậm hơn (đếm giờ học,
// thử lại) chỉ đặt khi chưa có lịch nào.
function scheduleCloudPush(delay = PUSH_DELAY_MS) {
  if (!currentUser || (delay > PUSH_DELAY_MS && pushTimer)) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushNow, delay);
}

// Khi tab bị ẩn hoặc trang sắp đóng — đẩy lên NGAY, không chờ nữa.
// study-stats.js đã ghi nốt thời gian học vào localStorage trước đó cho cùng sự
// kiện này (script của nó nạp trước). Khi quay lại, đọc lại cloud: điện thoại
// giữ trang mở nhiều ngày, hoặc nút Back dựng lại trang cũ từ bộ nhớ.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pushNow();
  else resync();
});
window.addEventListener("pagehide", () => { pushNow(); });
window.addEventListener("pageshow", (e) => { if (e.persisted) resync(true); });
window.addEventListener("online", () => resync());

function resync(force) {
  if (!currentUser || (!force && canPush() && Date.now() - lastSyncAt < RESYNC_AFTER_MS)) return;
  syncFromCloud(currentUser.uid);
}

// Sự kiện 'storage' chỉ bắn ở các tab KHÁC, nên bọc setItem/removeItem để biết
// khi nào chính tab này đổi dữ liệu. Phải bọc trên Storage.prototype: gán thẳng
// localStorage.setItem không có tác dụng ở Safari/Firefox (bị hiểu là lưu một
// mục tên "setItem").
["setItem", "removeItem"].forEach((name) => {
  const native = Storage.prototype[name];
  Storage.prototype[name] = function (key, ...rest) {
    native.call(this, key, ...rest);
    if (this !== window.localStorage || applyingFromCloud || !currentUser || !SYNCED_DATA_KEYS.includes(key)) return;
    scheduleCloudPush(key === STUDY_TIME_KEY ? STUDY_PUSH_DELAY_MS : SRS_KEYS.includes(key) || GRAM_KEYS.includes(key) ? SRS_PUSH_DELAY_MS : PUSH_DELAY_MS);
  };
});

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

// Đọc cloud, hợp với phần máy này chưa kịp gửi rồi ghi xuống localStorage. Gọi
// mỗi lần tải trang và mỗi lần quay lại trang. Trong lúc chạy thì khoá đẩy lên.
let syncing = null;
function syncFromCloud(uid) {
  if (syncing && syncing.uid === uid) return syncing.promise;
  syncedUid = null;
  clearTimeout(retryTimer);
  const job = { uid };
  job.promise = runSync(uid)
    .catch((e) => {
      console.warn("Không tải được dữ liệu từ Firestore:", e);
      retryTimer = setTimeout(() => resync(true), RETRY_MS);
    })
    .finally(() => { if (syncing === job) syncing = null; });
  syncing = job;
  return job.promise;
}

async function runSync(uid) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!currentUser || currentUser.uid !== uid) return; // đã đổi tài khoản trong lúc chờ

  // Từ đây tới hết phần ghi local KHÔNG được có await: các tab/nhịp đếm giờ khác
  // có thể ghi xen vào giữa.
  // Baseline chỉ đáng tin nếu được ghi khi đăng nhập ĐÚNG tài khoản này, liên
  // tục. Nếu không, bỏ qua dữ liệu trên máy và nhận thẳng cloud.
  let syncedForUid = null;
  try { syncedForUid = localStorage.getItem(SYNCED_FOR_UID_KEY); } catch (e) { /* storage unavailable */ }
  const fresh = syncedForUid !== uid;
  if (fresh) resetSyncBaselines();

  const before = collectLocalData();
  const cloud = snap.exists() ? snap.data() : {};

  // Gom dữ liệu bị ghi sai thành field phẳng (xem migrateFlatFields), nếu còn.
  const flat = migrateFlatFields(cloud);
  if (Object.keys(flat.deletions).length) {
    const mergedKnown = Object.assign({}, cloud.known || {});
    Object.keys(flat.flatKnown).forEach((level) => {
      mergedKnown[level] = Object.assign({}, mergedKnown[level] || {}, flat.flatKnown[level]);
    });
    cloud.known = mergedKnown;
    cloud.studyTime = Object.assign({}, cloud.studyTime || {}, flat.flatStudyTime);
    updateDoc(ref, { known: mergedKnown, studyTime: roundStudyTimeMap(cloud.studyTime) })
      // Xoá field phẳng cũ phải dùng setDoc({merge:true}): tên field chứa dấu
      // chấm theo nghĩa đen, updateDoc() sẽ hiểu nhầm thành đường dẫn.
      .then(() => setDoc(ref, flat.deletions, { merge: true }))
      .catch((e) => console.warn("Không gom được field phẳng cũ:", e));
  }

  applyingFromCloud = true;
  try {
    // Tài khoản đăng nhập lần đầu: bắt đầu từ rỗng, không mang dữ liệu có sẵn
    // trên máy lên.
    if (!snap.exists()) clearLocalData();

    // (1) Từ đã thuộc: cloud là nền, áp lại phần vừa đổi mà chưa kịp gửi.
    const knownSynced = readKnownSynced();
    const newKnownSynced = {};
    KNOWN_KEYS.forEach((level) => {
      const cloudMap = (cloud.known || {})[level] || {};
      const display = Object.assign({}, cloudMap);
      if (!fresh) {
        const d = computeKnownWordDelta(before.known[level], knownSynced[level]);
        d.added.forEach((w) => { display[w] = true; });
        d.removed.forEach((w) => { delete display[w]; });
      }
      newKnownSynced[level] = cloudMap;
      if (Object.keys(display).length) writeLocal(level, display);
      else removeLocal(level);
    });
    writeKnownSynced(newKnownSynced);

    // (2) Thời gian học.
    const id = deviceId();
    const by = cloud.studyBy || {};
    const cloudMine = roundStudyTimeMap(by[id]);
    const others = sumPerDay([cloud.studyTime, ...Object.keys(by).filter((k) => k !== id).map((k) => by[k])]);
    const knownOthers = readLocal(STUDY_OTHERS_KEY);
    // Chưa có STUDY_OTHERS_KEY = lần đầu sau khi bỏ cách cộng dồn cũ: phần chưa
    // gửi tính theo baseline cũ.
    const localMine = fresh ? {} : computeStudyTimeDelta(before.studyTime, knownOthers || readLocal(STUDY_TIME_SYNCED_KEY));
    const studyTime = sumPerDay([others, maxPerDay(cloudMine, localMine)]);
    writeLocal(STUDY_OTHERS_KEY, others);
    writeLocal(STUDY_PUSHED_KEY, cloudMine);
    removeLocal(STUDY_TIME_SYNCED_KEY);
    if (Object.keys(studyTime).length) writeLocal(STUDY_TIME_KEY, studyTime);
    else removeLocal(STUDY_TIME_KEY);

    // (4) Streak. Máy vừa đổi tài khoản thì số đếm trên máy là của người khác,
    // chỉ dùng được thông tin "hôm nay có vào học".
    const localStreak = fresh && before.streak ? { count: 1, lastDate: before.streak.lastDate } : before.streak;
    const streak = healStreak(mergeStreak(localStreak, cloud.streak || null), studyTime);
    if (streak) writeLocal(STREAK_KEY, streak);

    // (3) Mục tiêu ôn thi: giữ bản trên máy nếu vừa sửa mà chưa kịp gửi.
    const oldSynced = readOtherSynced();
    const goalPending = !fresh && isFieldPending(before.examGoal, oldSynced.examGoal);
    const examGoal = goalPending ? before.examGoal : cloud.examGoal || null;
    if (examGoal) writeLocal(EXAM_GOAL_KEY, examGoal);
    else removeLocal(EXAM_GOAL_KEY);

    // (5) Kết quả thi thử.
    const cloudMock = cloud.mockExamResults || [];
    const mock = mergeMockExamResults(cloudMock, fresh ? [] : before.mockExamResults);
    if (mock.length) writeLocal(MOCK_EXAM_RESULTS_KEY, mock);
    else removeLocal(MOCK_EXAM_RESULTS_KEY);
    if (cloudMock.length > MOCK_EXAM_RESULTS_MAX * 3) trimCloudMockResults(ref);

    // (6) Điểm cao trò chơi.
    const cloudBest = cloud.gameBest || {};
    GAME_BEST_KEYS.forEach((k) => {
      const best = Math.max(cloudBest[k] || 0, fresh ? 0 : before.gameBest[k]);
      if (best) writeLocal(k, best);
      else removeLocal(k);
    });

    // (7) Lịch ôn và bài học hôm nay.
    const cloudSrs = cloud.srs || {}, cloudToday = cloud.today || {};
    const cloudGram = cloud.gram || {}, cloudFill = cloud.fill || {};
    [[SRS_KEYS, before.srs, cloudSrs], [GRAM_KEYS, before.gram, cloudGram], [FILL_KEYS, before.fill, cloudFill]].forEach(([keys, mine, theirs]) => keys.forEach((k) => {
      const map = Object.assign({}, theirs[k], fresh ? {} : newerSrs(mine[k], theirs[k]));
      if (Object.keys(map).length) writeLocal(k, map);
      else removeLocal(k);
    }));
    TODAY_KEYS.forEach((k) => {
      const value = mergeToday(fresh ? null : before.today[k], cloudToday[k]);
      if (value) writeLocal(k, value);
      else removeLocal(k);
    });

    // (8) Đã xem thông báo tới đâu.
    const seen = maxSeen(fresh ? null : before.noticeSeen, cloud.noticeSeen);
    if (seen) writeLocal(NOTICE_SEEN_KEY, seen);
    else removeLocal(NOTICE_SEEN_KEY);

    // (9) Mốc đầu tuần của báo cáo tuần.
    const week = Object.assign({}, fresh ? {} : before.week, cloud.week);
    if (Object.keys(week).length) writeLocal(WEEK_KEY, week);
    else removeLocal(WEEK_KEY);

    // Ghi đúng những gì cloud ĐANG có; phần khác biệt sẽ do buildPush() gửi.
    writeOtherSynced({
      streak: cloud.streak || null,
      examGoal: goalPending ? oldSynced.examGoal : cloud.examGoal || null,
      mockExamResults: cloudMock,
      gameBest: cloudBest,
      srs: cloudSrs,
      gram: cloudGram,
      fill: cloudFill,
      week: cloud.week || {},
      today: cloudToday,
      noticeSeen: cloud.noticeSeen || null,
    });
    localStorage.setItem(SYNCED_FOR_UID_KEY, uid);
  } finally {
    applyingFromCloud = false;
  }

  syncedUid = uid;
  lastSyncAt = Date.now();
  if (buildPush()) scheduleCloudPush();

  rankOff = !!cloud.rankOff;
  tops = cloud.tops || {};
  plan = cloud.plan || {};
  if (typeof cloud.nick === "string") nick = cloud.nick;

  // Báo cho trang vẽ lại theo dữ liệu mới nhất (trang có thể đã hiện trước khi đọc xong).
  window.dispatchEvent(new CustomEvent("hsk:cloud-synced"));
  watchNewComments();
  reminder.onCloud(uid, cloud.push);
  saveWho(ref, cloud.who);
  pingOnline();
  publishRank(true);
  settleWeek().catch((e) => console.warn("Chưa chốt được hạng tuần trước:", e));
}

// Tên và ảnh nằm trong tài khoản Google chứ không có trong database: ghi một lần, đổi thì ghi lại.
function saveWho(ref, old) {
  const who = { n: String(currentUser.displayName || "").slice(0, 60), p: currentUser.photoURL || "" };
  if (old && old.n === who.n && old.p === who.p) return;
  updateUser(ref, { who }).catch((e) => console.warn("Không lưu được tên hiển thị:", e));
}

// arrayUnion() chỉ thêm nên mảng dài dần; thỉnh thoảng cắt bớt trong transaction
// để không xoá nhầm kết quả máy khác vừa thêm.
function trimCloudMockResults(ref) {
  runTransaction(db, async (tx) => {
    const list = ((await tx.get(ref)).data() || {}).mockExamResults || [];
    tx.update(ref, { mockExamResults: mergeMockExamResults(list, []) });
  }).catch((e) => console.warn("Không cắt bớt được kết quả thi thử:", e));
}

// Gửi nốt thay đổi đang chờ rồi mới đăng xuất.
async function logout() {
  const saved = await Promise.race([pushNow(), new Promise((r) => setTimeout(() => r(false), 4000))]);
  if (!saved && !confirm("Một số thay đổi chưa lưu được lên tài khoản (mạng yếu). Đăng xuất bây giờ sẽ mất phần đó. Vẫn đăng xuất?")) return;
  await reminder.beforeLogout();
  syncedUid = null;
  resetSyncBaselines();
  signOut(auth);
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

// Popup đăng nhập (auth-gate.js) gọi hàm này; mọi nút đăng nhập khác chỉ mở popup đó.
window.__hskLogin = () => signInWithPopup(auth, provider).catch((e) => {
  console.warn("Đăng nhập Google thất bại:", e);
  alert("Đăng nhập không thành công. Vui lòng thử lại.");
});
const openLogin = () => window.HSKGate.open();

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
      const themeItemsHtml = user.email === ADMIN_EMAIL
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
        logout();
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
      slot.querySelector(".auth-login").addEventListener("click", openLogin);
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
  if (!user || syncedUid !== user.uid) syncedUid = null;
  renderAuthUI(user);
  reminder.setUser(user ? user.uid : null);
  watchNotices(user);
  window.__hskAuthUser = user;
  window.__hskNick = user ? nickApi : null;
  window.__hskOnline = user && user.email === ADMIN_EMAIL ? { watch: watchOnline, count: countUsers } : null;
  plan = {};
  window.__hskPlan = user && user.email === ADMIN_EMAIL ? planApi : null;
  window.__hskRank = user ? Object.assign({ admin: user.email === ADMIN_EMAIL ? rankAdmin : null }, rankApi) : null;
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

/* ===== Bảng xếp hạng giờ học (giao diện ở rank.js) =====
   Cả bảng nằm trong MỘT document boards/study, mỗi người một field theo uid, nên xem bảng
   chỉ tốn một lượt đọc dù có bao nhiêu người. Ai đã đăng nhập cũng đọc được bảng, vì vậy ở đây
   chỉ có tên, ảnh và tổng giờ; dữ liệu học trong users/{uid} vẫn riêng tư.
   Mỗi field: n tên, p ảnh, w thứ Hai đầu tuần, ws giây và wd số ngày học trong tuần đó,
   pw và pws: thứ Hai và số giây của tuần liền trước (để chốt hạng khi người khác đã sang tuần mới),
   m tháng, ms và md tương tự, x = 1 khi admin ẩn (firestore.rules không cho tự bỏ). */
const RANK_EVERY_MS = 5 * 60000, RANK_MAX_DAY = 57600; // tính nhiều nhất 16 giờ mỗi ngày
const rankRef = doc(db, "boards", "study");
let rankOff = false, rankSent = "", rankAt = 0;
let nick; // undefined: chưa hỏi

const isoDay = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function rankPeriod() {
  const t = new Date();
  const monday = (back) => isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7 - back));
  return { w: monday(0), pw: monday(7), m: isoDay(t).slice(0, 7), last: isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) };
}
function rankEntry(name, photo, days) {
  const { w, pw, m, last } = rankPeriod(), e = { n: String(name || "").slice(0, 60), p: String(photo || "").slice(0, 300), w, ws: 0, wd: 0, pw, pws: 0, m, ms: 0, md: 0 };
  Object.keys(days || {}).forEach((d) => {
    const s = Math.round(Math.min(RANK_MAX_DAY, Number(days[d]) || 0));
    if (s <= 0 || d > last) return; // máy ở múi giờ khác có thể đã sang ngày mai
    if (d >= w) { e.ws += s; e.wd++; } else if (d >= pw) e.pws += s;
    if (d.slice(0, 7) === m) { e.ms += s; e.md++; }
  });
  return e;
}
const myRankEntry = () => rankEntry(nick || currentUser.displayName, currentUser.photoURL, readLocal(STUDY_TIME_KEY));

// Đưa giờ học của người này lên bảng (sau khi đã được hỏi nickname): mỗi lần tải trang, rồi nhiều nhất 5 phút một lần.
function publishRank(now) {
  if (!canPush() || rankOff || nick === undefined || (!now && Date.now() - rankAt < RANK_EVERY_MS)) return;
  const uid = currentUser.uid, entry = myRankEntry(), key = uid + JSON.stringify(entry);
  if (key === rankSent || !(entry.ws || entry.ms || entry.pws)) return;
  rankAt = Date.now();
  const send = (row) => setDoc(rankRef, { [uid]: row }, { merge: true });
  send(entry).catch((e) => {
    if (!e || e.code !== "permission-denied") throw e;
    return send({ ...entry, pw: deleteField(), pws: deleteField() }); // firestore.rules trên máy chủ còn là bản cũ, chưa cho hai field này
  }).then(() => { rankSent = key; }, (e) => console.warn("Không cập nhật được bảng xếp hạng:", e));
}

// Đọc bảng trong lúc publishRank() đang ghi thì getDoc() (cả getDocFromServer()) trả về bản
// tạm chỉ có dòng của mình. Đợi tới bản từ máy chủ và không còn gì đang ghi.
function readRankBoard() {
  return new Promise((resolve, reject) => {
    let stop = null, over = false;
    const end = (fn, value) => { if (over) return; over = true; clearTimeout(timer); if (stop) stop(); fn(value); };
    const timer = setTimeout(() => end(reject, new Error("Đọc bảng xếp hạng quá lâu")), 10000);
    stop = onSnapshot(rankRef, { includeMetadataChanges: true }, (snap) => {
      if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) end(resolve, snap);
    }, (e) => end(reject, e));
    if (over) stop();
  });
}

/* Chốt hạng tuần trước, mỗi tuần một lần, ghi vào users/{uid}.tops = { "thứ Hai": hạng, 0 là ngoài top 3 }.
   Người chưa mở web tuần này thì dòng của họ vẫn là tuần trước (w), ai mở rồi thì nằm ở pw. */
const TOP_MIN = 5; // tuần có ít người hơn thì không tính hạng
let tops = {};
async function settleWeek() {
  const { pw } = rankPeriod();
  if (!canPush() || rankOff || nick === undefined || pw in tops || !myRankEntry().pws) return;
  const uid = currentUser.uid, rows = Object.entries(await rankApi.load());
  if (!canPush() || currentUser.uid !== uid) return;
  if (rows.some(([, v]) => v.w > pw && v.pw === undefined && !v.x)) return; // dòng ghi bằng bản web cũ: chưa biết đủ, để lần sau
  const list = rows.filter(([, v]) => !v.x).map(([id, v]) => [id, v.w === pw ? v.ws : v.pw === pw ? v.pws : 0]).filter((r) => r[1] > 0)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const at = list.findIndex((r) => r[0] === uid) + 1, rank = list.length >= TOP_MIN && at <= 3 ? at : 0;
  await updateUser(doc(db, "users", uid), { ["tops." + pw]: rank });
  tops = { ...tops, [pw]: rank };
  window.dispatchEvent(new CustomEvent("hsk:tops"));
}

const rankApi = {
  tops: () => tops,
  // { uid: field }. Phần của chính mình lấy theo số mới nhất trên máy.
  async load() {
    const snap = await readRankBoard(), all = (snap.exists() && snap.data()) || {};
    if (canPush()) {
      const uid = currentUser.uid, hidden = (all[uid] || {}).x;
      if (rankOff) delete all[uid];
      else all[uid] = Object.assign(myRankEntry(), hidden ? { x: 1 } : {});
    }
    return all;
  },
  period: rankPeriod,
  isOff: () => rankOff,
  async setOff(off) {
    const uid = currentUser.uid;
    await updateUser(doc(db, "users", uid), { rankOff: off });
    rankOff = off;
    rankSent = "";
    if (off) await setDoc(rankRef, { [uid]: deleteField() }, { merge: true });
    else publishRank(true);
  },
};
const nickApi = {
  value: () => nick,
  real: () => currentUser.displayName || String(currentUser.email || "").split("@")[0],
  async save(value) {
    await updateUser(doc(db, "users", currentUser.uid), { nick: value });
    nick = value;
    publishRank(true);
    window.dispatchEvent(new CustomEvent("hsk:nick"));
  },
};
/* Kế hoạch thi (ke-hoach.js). change: { "t.mã": giá trị, null là xoá }, tối đa hai cấp. Đổi trên trang ngay, lưu hỏng thì trả lại như cũ. */
let plan = {};
const planApi = {
  data: () => plan,
  async save(change) {
    const uid = currentUser.uid, paths = Object.keys(change), before = {}, payload = {};
    const put = (path, v) => { const [k, id] = path.split("."); plan = { ...plan, [k]: { ...plan[k] } }; if (v == null) delete plan[k][id]; else plan[k][id] = v; };
    paths.forEach((path) => {
      const [k, id] = path.split(".");
      before[path] = (plan[k] || {})[id];
      put(path, change[path]);
      payload["plan." + path] = change[path] == null ? deleteField() : change[path];
    });
    try { await updateUser(doc(db, "users", uid), payload); } catch (e) {
      if (currentUser && currentUser.uid === uid) paths.forEach((path) => put(path, before[path]));
      throw e;
    }
  },
  // Gọi từ trang bài học (srs.js, app.js) khi làm xong Bài hôm nay hoặc Quiz của HSK4.
  log(path, value) { planApi.save({ [path]: value }).catch((e) => console.warn("Không ghi được vào kế hoạch:", e)); },
};
const rankAdmin = {
  hide: (uid, on) => setDoc(rankRef, { [uid]: { x: on ? 1 : deleteField() } }, { merge: true }),
  // Người chưa mở web từ lúc có bảng thì chưa có tên trong bảng: admin mở trang là thêm giúp từ
  // giờ học đã lưu (chưa được hỏi nickname thì để trống tên và ảnh), và bỏ những dòng của tháng trước. Tốn một lượt đọc cho mỗi người dùng.
  async fill(all) {
    const { w, pw, m } = rankPeriod(), patch = {};
    (await getDocs(collection(db, "users"))).docs.forEach((d) => {
      const u = d.data(), who = u.who || {}, old = all[d.id] || {}, known = typeof u.nick === "string";
      if (d.id === currentUser.uid || u.rankOff) return;
      const e = rankEntry(known ? u.nick || who.n : "", known ? who.p : "", sumPerDay([u.studyTime, ...Object.values(u.studyBy || {})]));
      if (e.ws > (old.w === w ? old.ws : 0) || e.ms > (old.m === m ? old.ms : 0) || e.pws > (old.w === pw ? old.ws : old.pw === pw ? old.pws : 0) || (old.w === w && old.pw === undefined)) patch[d.id] = e;
    });
    const drop = Object.keys(all).filter((id) => !patch[id] && !all[id].x && all[id].w !== w && all[id].w !== pw && all[id].m !== m);
    if (!drop.length && !Object.keys(patch).length) return all;
    await setDoc(rankRef, Object.assign({}, patch, Object.fromEntries(drop.map((id) => [id, deleteField()]))), { merge: true });
    return rankApi.load();
  },
};

/* ===== Ai đang online (chỉ admin xem, ở trang cá nhân) =====
   Trang đang hiện trên màn hình thì ghi giờ máy chủ vào users/{uid}.on khi mở và mỗi 2 phút sau đó.
   Để yên 10 phút không chạm thì thôi ghi. Ai có "on" trong 3 phút vừa rồi là đang online. */
const PING_MS = 120000, PING_IDLE_MS = 600000, ONLINE_MS = 180000, ONLINE_MAX = 60;
let pingAt = 0, pingUid = null, touchedAt = Date.now();
function pingOnline() {
  if (!canPush() || document.hidden || Date.now() - touchedAt > PING_IDLE_MS) return;
  if (pingUid === currentUser.uid && Date.now() - pingAt < PING_MS - 5000) return;
  pingAt = Date.now(); pingUid = currentUser.uid;
  updateUser(doc(db, "users", pingUid), { on: serverTimestamp() }).catch((e) => console.warn("Không báo được đang online:", e));
}
["pointerdown", "keydown", "scroll"].forEach((t) => window.addEventListener(t, () => {
  const back = Date.now() - touchedAt > PING_IDLE_MS;
  touchedAt = Date.now();
  if (back) pingOnline();
}, { passive: true, capture: true }));
setInterval(pingOnline, PING_MS);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { touchedAt = Date.now(); pingOnline(); } });

// Theo dõi những ai vào trong 24 giờ qua. Trả về hàm dừng theo dõi.
function watchOnline(show, fail) {
  const since = new Date(Date.now() - 864e5);
  return onSnapshot(
    query(collection(db, "users"), where("on", ">", since), orderBy("on", "desc"), limit(ONLINE_MAX)),
    (snap) => show(snap.docs.map((d) => {
      const u = d.data({ serverTimestamps: "estimate" }), who = u.who || {}, day = isoDay(new Date());
      return {
        id: d.id, name: who.n || "Bạn học " + d.id.slice(0, 4), nick: u.nick || "", photo: who.p || "", at: u.on.toMillis(),
        secs: sumPerDay([u.studyTime, ...Object.values(u.studyBy || {})])[day] || 0,
      };
    }), ONLINE_MS),
    fail
  );
}

// Đếm ngay trên máy chủ, mỗi số chỉ tốn một lượt đọc cho 1000 tài khoản. updatedAt đổi mỗi ngày ở lần vào đầu tiên (streak).
function countUsers() {
  const users = collection(db, "users"), t = new Date(), day = (back) => new Date(t.getFullYear(), t.getMonth(), t.getDate() - back).getTime();
  return Promise.all([users, ...[0, 6, 29].map((back) => query(users, where("updatedAt", ">=", day(back))))]
    .map((q) => getCountFromServer(q).then((s) => s.data().count)));
}

/* ===== Thông báo từ admin =====
   Mỗi người nhận là một "hộp" trong collection "notices": hộp "all" cho mọi
   người (kể cả chưa đăng nhập), hộp tên là email (chữ thường) cho riêng một
   tài khoản. Trong hộp là mảng items { id, title, text, at }. Đọc theo tên hộp
   nên mỗi lần mở trang chỉ tốn 2 lượt đọc. Phần hiển thị nằm ở notices.js.
   Riêng admin còn thấy góp ý mới của người dùng (collection "feedback") ngay trong chuông. */
const FEEDBACK_WATCH = 20; // số góp ý gần nhất theo dõi cho chuông của admin
const NOTICE_KEEP = 30; // mỗi hộp giữ chừng này thông báo gần nhất
let noticeUnsubs = [];
function watchNotices(user) {
  noticeUnsubs.forEach((stop) => stop());
  const isAdmin = !!user && user.email === ADMIN_EMAIL;
  const boxes = { all: [], mine: [], feedback: [] }, waiting = new Set(user && user.email ? ["all", "mine"] : ["all"]);
  const emit = () => {
    window.__hskNotices = { items: [...boxes.all, ...boxes.mine, ...boxes.feedback], loaded: !waiting.size, admin: isAdmin ? noticeAdmin : null };
    window.dispatchEvent(new CustomEvent("hsk:notices"));
  };
  emit();
  const watch = (slot, name) => onSnapshot(
    doc(db, "notices", name),
    (snap) => { boxes[slot] = ((snap.exists() && snap.data().items) || []).map((it) => ({ ...it, mine: slot === "mine" })); waiting.delete(slot); emit(); },
    (err) => { console.warn("Không đọc được thông báo:", err); waiting.delete(slot); emit(); }
  );
  noticeUnsubs = [watch("all", "all")];
  if (user && user.email) noticeUnsubs.push(watch("mine", user.email.toLowerCase()));
  if (!isAdmin) return;
  waiting.add("feedback");
  noticeUnsubs.push(onSnapshot(
    query(collection(db, "feedback"), orderBy("createdAt", "desc"), limit(FEEDBACK_WATCH)),
    (snap) => {
      boxes.feedback = snap.docs.map((d) => ({ id: "fb-" + d.id, ...d.data() }))
        .filter((f) => f.createdAt && f.uid !== user.uid)
        .map((f) => ({ id: f.id, feedback: true, title: "Bình luận mới từ " + maskEmail(f.email), text: String(f.text || ""), page: String(f.page || ""), at: f.createdAt.toMillis() }));
      waiting.delete("feedback"); emit();
    },
    (err) => { console.warn("Không đọc được góp ý:", err); waiting.delete("feedback"); emit(); }
  ));
}
function editNoticeBox(name, change) {
  const ref = doc(db, "notices", name);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    tx.set(ref, { items: change((snap.exists() && snap.data().items) || []).slice(-NOTICE_KEEP) });
  });
}
const noticeAdmin = {
  // boxes: ["all"] hoặc danh sách email. Trả về các hộp gửi không được.
  async send(boxes, title, text) {
    const at = Date.now(), item = { id: at.toString(36) + Math.random().toString(36).slice(2, 6), title, text, at };
    const results = await Promise.allSettled(boxes.map((b) => editNoticeBox(b, (items) => [...items, item])));
    return boxes.filter((b, i) => results[i].status === "rejected" && (console.warn("Không gửi được thông báo:", results[i].reason), true));
  },
  async sent() {
    const byId = new Map();
    (await getDocs(collection(db, "notices"))).docs.forEach((d) => (d.data().items || []).forEach((it) => {
      if (!byId.has(it.id)) byId.set(it.id, { ...it, boxes: [] });
      byId.get(it.id).boxes.push(d.id);
    }));
    return [...byId.values()].sort((a, b) => b.at - a.at).slice(0, NOTICE_KEEP);
  },
  remove(it) { return Promise.all(it.boxes.map((b) => editNoticeBox(b, (items) => items.filter((x) => x.id !== it.id)))); },
};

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

/* ===== Comment (trước là "Báo lỗi / Góp ý") — bình luận công khai lưu thẳng vào Firestore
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
      if (titleEl) titleEl.textContent = "Comment (" + count + ")";
      if (fabCountEl) fabCountEl.textContent = count;
    })
    .catch(() => {});
}

function renderFeedbackList(docs) {
  const list = document.getElementById("feedbackList");
  if (!list) return;
  if (!docs.length) {
    list.innerHTML = '<div class="feedback-empty">Chưa có bình luận nào. Hãy mở đầu câu chuyện nhé!</div>';
    return;
  }
  list.innerHTML = docs.map((d) => {
    const data = d.data();
    const when = data.createdAt && data.createdAt.toDate ? feedbackTimeAgo(data.createdAt.toDate()) : "";
    const label = data.admin ? "qiuhonghsk" : maskEmail(data.email || "");
    return (
      '<div class="feedback-item' + (data.admin ? " from-admin" : "") + '">' +
        '<div class="feedback-item-head"><span class="feedback-item-name">' + escapeHtmlFb(label) + "</span>" + (data.admin ? '<b class="feedback-item-admin">Admin</b>' : "") + '<span class="feedback-item-time">' + when + "</span></div>" +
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
      '<textarea id="feedbackInput" placeholder="Trò chuyện, góp ý hoặc báo lỗi…" aria-label="Bình luận của bạn" rows="2" maxlength="1000"></textarea>' +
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
        email: maskEmail(currentUser.email), // bình luận công khai: không lưu email thật
        page: location.pathname,
        createdAt: serverTimestamp(),
        ...(currentUser.email === ADMIN_EMAIL ? { admin: true } : {}), // firestore.rules chỉ cho đúng tài khoản admin ghi field này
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
    compose.querySelector("#feedbackLoginBtn").addEventListener("click", openLogin);
  }
}

/* Số đỏ trên nút Comment: bình luận mới của người khác kể từ lần mở gần nhất (c trong NOTICE_SEEN_KEY,
   đồng bộ theo tài khoản). Chỉ hỏi những bình luận sau mốc đó nên không có gì mới thì tốn một lượt đọc. */
const NEW_COMMENTS_MAX = 20;
let commentUnsub = null, commentFrom = 0;
const newComments = {
  newest: 0,
  isOpen: () => !!document.querySelector(".feedback-panel.show"),
  paint(n) {
    const fab = document.getElementById("feedbackFab"), badge = document.getElementById("feedbackFabNew");
    if (!fab) return;
    badge.textContent = n > 9 ? "9+" : n || "";
    badge.hidden = !n;
    fab.setAttribute("aria-label", n ? "Comment, " + n + " bình luận mới" : "Comment");
  },
  latest(d) {
    const at = d && d.data().createdAt;
    if (at && at.toMillis() > this.newest) { this.newest = at.toMillis(); refreshFeedbackCount(); } // tổng số nảy cùng lúc với số đỏ
    if (this.isOpen()) this.see();
  },
  see() {
    this.paint(0);
    const seen = readLocal(NOTICE_SEEN_KEY) || {};
    if (!currentUser || syncedUid !== currentUser.uid || this.newest <= (seen.c || 0)) return;
    writeLocal(NOTICE_SEEN_KEY, { ...seen, c: this.newest });
    watchNewComments();
  },
};
function watchNewComments() {
  const stop = () => { if (commentUnsub) commentUnsub(); commentUnsub = null; commentFrom = 0; };
  if (!currentUser || syncedUid !== currentUser.uid) { stop(); newComments.paint(0); return; }
  const uid = currentUser.uid, seen = readLocal(NOTICE_SEEN_KEY) || {};
  if (!seen.c) { seen.c = Date.now(); writeLocal(NOTICE_SEEN_KEY, seen); } // lần đầu có tính năng này: tính từ bây giờ
  if (commentUnsub && commentFrom === seen.c) return;
  stop();
  commentFrom = seen.c;
  // createdAt chính xác tới micro giây, c chỉ tới mili giây: cộng 1 để không đếm lại bình luận vừa xem.
  commentUnsub = onSnapshot(
    query(collection(db, "feedback"), where("createdAt", ">", new Date(seen.c + 1)), orderBy("createdAt", "desc"), limit(NEW_COMMENTS_MAX)),
    (snap) => {
      newComments.latest(snap.docs[0]);
      if (!newComments.isOpen()) newComments.paint(snap.docs.filter((d) => d.data().uid !== uid).length);
    },
    (e) => console.warn("Không đếm được bình luận mới:", e)
  );
}

function ensureFeedbackWidget() {
  if (document.getElementById("feedbackFab")) return;

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "feedback-fab";
  fab.id = "feedbackFab";
  fab.setAttribute("aria-label", "Comment");
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-4.5 4V17H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/></svg>' +
    "<span>Comment</span>" +
    '<span class="feedback-fab-count" id="feedbackFabCount"></span><b class="notice-count" id="feedbackFabNew" hidden></b>';

  const panel = document.createElement("div");
  panel.className = "feedback-panel";
  panel.id = "feedbackPanel";
  panel.innerHTML =
    '<div class="feedback-panel-header"><span id="feedbackPanelTitle">Comment</span><button type="button" class="icon-btn" id="feedbackPanelClose" title="Đóng">✕</button></div>' +
    '<div class="feedback-list" id="feedbackList"><div class="feedback-empty">Đang tải…</div></div>' +
    '<div class="feedback-compose" id="feedbackCompose"></div>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  renderFeedbackCompose();
  refreshFeedbackCount();

  function openPanel() {
    panel.classList.add("show");
    fab.classList.add("active");
    newComments.see();
    refreshFeedbackCount();
    if (!feedbackUnsub) {
      const q = query(collection(db, "feedback"), orderBy("createdAt", "desc"), limit(50));
      feedbackUnsub = onSnapshot(
        q,
        (snap) => { renderFeedbackList([...snap.docs].reverse()); newComments.latest(snap.docs[0]); },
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
  fab.setAttribute("aria-label", "Donate");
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

window.addEventListener("hsk:auth-changed", () => { renderFeedbackCompose(); watchNewComments(); });
