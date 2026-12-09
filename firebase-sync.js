/* Đăng nhập Google + đồng bộ dữ liệu học (từ đã thuộc, streak) lên Firestore.
   Nếu không đăng nhập, hoặc Firebase không tải được, mọi thứ vẫn hoạt động
   bình thường qua localStorage như trước — tính năng này chỉ bổ sung, không
   thay thế. Dùng chung cho mọi trang (trang chọn cấp độ + từng trang HSK1-4). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc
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

function mergeKnownMap(a, b) {
  if (!a && !b) return undefined;
  return Object.assign({}, a || {}, b || {});
}
function mergeStreak(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  if (a.lastDate === b.lastDate) return { count: Math.max(a.count, b.count), lastDate: a.lastDate };
  return a.lastDate > b.lastDate ? a : b;
}

function collectLocalData() {
  const known = {};
  KNOWN_KEYS.forEach((k) => { const v = readLocal(k); if (v) known[k] = v; });
  return { known, streak: readLocal(STREAK_KEY) };
}

function applyData(data) {
  Object.keys(data.known || {}).forEach((k) => writeLocal(k, data.known[k]));
  if (data.streak) writeLocal(STREAK_KEY, data.streak);
}

let currentUser = null;
let pushTimer = null;

function scheduleCloudPush() {
  if (!currentUser) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    if (!currentUser) return;
    const local = collectLocalData();
    setDoc(doc(db, "users", currentUser.uid), {
      known: local.known,
      streak: local.streak,
      updatedAt: Date.now(),
    }, { merge: true }).catch((e) => console.warn("Đồng bộ dữ liệu lên Firestore thất bại:", e));
  }, PUSH_DELAY_MS);
}

// localStorage 'storage' event chỉ bắn ở các tab KHÁC, không bắn ở tab hiện
// tại khi chính nó gọi setItem — nên cần "nghe" trực tiếp bằng cách bọc lại
// setItem để biết khi nào dữ liệu từ vựng/streak của tab này thay đổi.
const nativeSetItem = localStorage.setItem.bind(localStorage);
localStorage.setItem = function (key, value) {
  nativeSetItem(key, value);
  if (currentUser && (KNOWN_KEYS.indexOf(key) !== -1 || key === STREAK_KEY)) {
    scheduleCloudPush();
  }
};

async function pullAndMergeFromCloud(uid) {
  const ref = doc(db, "users", uid);
  let cloud = {};
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) cloud = snap.data();
  } catch (e) {
    console.warn("Không tải được dữ liệu từ Firestore:", e);
    return;
  }
  const local = collectLocalData();
  const mergedKnown = {};
  KNOWN_KEYS.forEach((k) => {
    const merged = mergeKnownMap((cloud.known || {})[k], local.known[k]);
    if (merged) mergedKnown[k] = merged;
  });
  const mergedStreak = mergeStreak(cloud.streak, local.streak);
  const changed = JSON.stringify(mergedKnown) !== JSON.stringify(local.known)
    || JSON.stringify(mergedStreak) !== JSON.stringify(local.streak);
  applyData({ known: mergedKnown, streak: mergedStreak });
  try {
    await setDoc(ref, { known: mergedKnown, streak: mergedStreak, updatedAt: Date.now() }, { merge: true });
  } catch (e) {
    console.warn("Không ghi được dữ liệu gộp lên Firestore:", e);
  }
  // Chỉ tải lại trang khi dữ liệu gộp thực sự khác dữ liệu đang hiển thị
  // (vd. vừa đăng nhập trên thiết bị mới, hoặc có cập nhật từ thiết bị khác).
  // Tránh tải lại vô ích (hoặc lặp vô hạn) khi dữ liệu đã khớp sẵn.
  if (changed) window.location.reload();
}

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
          ${avatarHtml}
          <button type="button" class="auth-logout" title="Đăng xuất">⎋</button>
        </span>`;
      slot.querySelector(".auth-logout").addEventListener("click", () => signOut(auth));
    } else {
      slot.innerHTML = `<button type="button" class="auth-login">Đăng nhập Google</button>`;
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
  const isNewLogin = !currentUser && user;
  currentUser = user;
  renderAuthUI(user);
  if (isNewLogin) pullAndMergeFromCloud(user.uid);
});
