/* Nhắc học mỗi ngày qua thông báo của máy (kể cả khi đã đóng web).
   Trên Firestore, users/{uid}.push = { slot: "trua" | "toi" | "khuya", dev: { <mã máy>: { t: mã nhận tin, at } }, last }.
   Mỗi máy chỉ ghi ô của mình trong dev, nên các máy không đè nhau. "last" (ngày nhắc gần nhất) do
   .github/reminders/send.mjs ghi; script đó chạy trên GitHub Actions và quyết định nhắc ai, nội dung gì.
   Phần hiển thị nằm trong bảng thông báo (notices.js gọi HSKReminder.section). */
const ON_KEY = "hsk_reminder_on_v1"; // uid đã bật trên máy này
const REFRESH_MS = 14 * 864e5; // mã nhận tin có thể bị thu hồi nếu lâu không làm mới
const SLOTS = [["trua", "Buổi trưa", "khoảng 12 giờ"], ["toi", "Buổi tối", "khoảng 20 giờ"], ["khuya", "Trước khi ngủ", "khoảng 22 giờ"]];
const root = /\/(hsk1|hsk2|hsk3|hsk4|hsk4-2)\//.test(location.pathname) ? "../" : "";
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function initReminder({ app, deviceId, save, remove }) {
  let uid = null, cloud = null, busy = "", error = "";

  const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const mine = () => ((cloud && cloud.dev) || {})[deviceId()];
  const marked = () => { try { return localStorage.getItem(ON_KEY); } catch (e) { return null; } };
  const mark = (v) => { try { if (v) localStorage.setItem(ON_KEY, v); else localStorage.removeItem(ON_KEY); } catch (e) { /* không lưu được */ } };
  const isOn = () => !!uid && marked() === uid && !!mine() && Notification.permission === "granted";

  async function messaging() {
    const m = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js");
    return { ...m, it: m.getMessaging(app) };
  }
  async function token() {
    const m = await messaging();
    await navigator.serviceWorker.register(root + "push-sw.js");
    const reg = await navigator.serviceWorker.ready;
    // Không truyền vapidKey: dùng khoá mặc định của Firebase, khỏi phải tạo khoá riêng.
    const t = await m.getToken(m.it, { serviceWorkerRegistration: reg });
    if (!t) throw new Error("không có mã nhận tin");
    return { t, reg };
  }
  async function write(change) {
    const who = uid;
    // Mất mạng thì Firestore chờ mãi chứ không báo lỗi.
    await Promise.race([save(who, change), new Promise((_, no) => setTimeout(() => no(new Error("quá lâu")), 10000))]);
    if (uid !== who) throw new Error("đã đổi tài khoản");
  }

  async function turnOn() {
    // Phải hỏi quyền ngay trong lúc bấm, trước mọi việc chờ mạng.
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return; // lời giải thích hiện theo Notification.permission
    const { t, reg } = await token(), dev = { t, at: Date.now() }, slot = (cloud && cloud.slot) || "toi";
    await write({ [`push.dev.${deviceId()}`]: dev, "push.slot": slot });
    cloud = { ...cloud, slot, dev: { ...(cloud && cloud.dev), [deviceId()]: dev } };
    mark(uid);
    reg.showNotification("Đã bật nhắc học", { body: "Hôm nào bạn chưa học, mình sẽ nhắc một lần.", icon: root + "assets/icons/app-192.png?v=3", badge: root + "assets/icons/badge-96.png", tag: "nhac-hoc", data: { url: "" } }).catch(() => {});
  }
  async function turnOff() {
    await write({ [`push.dev.${deviceId()}`]: remove() });
    const dev = { ...cloud.dev }; delete dev[deviceId()];
    cloud = { ...cloud, dev };
    mark(null);
    messaging().then((m) => m.deleteToken(m.it)).catch(() => {});
  }
  async function setSlot(slot) {
    await write({ "push.slot": slot });
    cloud = { ...cloud, slot };
  }
  async function run(name, job) {
    if (busy) return;
    busy = name; error = ""; paint();
    try { await job(); } catch (e) { console.warn("Nhắc học:", e); error = "Chưa lưu được. Kiểm tra mạng rồi thử lại."; }
    busy = ""; paint();
  }

  /* ----- Hiển thị ----- */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };
  let box = null;
  function paint() {
    if (!box) return;
    const focus = box.contains(document.activeElement) && document.activeElement.dataset.f;
    box.textContent = "";
    const head = el("div", "remind-head"), words = el("div");
    words.append(el("strong", "", "Nhắc học mỗi ngày"));
    const say = (t) => words.append(el("p", "", t));
    head.append(words); box.append(head);
    if (!uid) {
      say("Đăng nhập để được nhắc vào hôm chưa học.");
      const login = document.querySelector(".auth-login");
      if (login) head.append(btn("btn btn-ghost", "Đăng nhập", () => login.click()));
    } else if (!supported()) {
      const need = ios && window.HSKInstall && window.HSKInstall.can();
      say(need ? "iPhone chỉ nhắc được khi bạn cài web ra màn hình chính, rồi bật ở trong ứng dụng." : ios ? "Cần iOS 16.4 trở lên để nhận nhắc học." : "Trình duyệt này không nhận được thông báo. Hãy thử Chrome, Edge hoặc Firefox.");
      if (need) head.append(btn("btn btn-ghost", "Cài ứng dụng", () => window.HSKInstall.open()));
    } else if (Notification.permission === "denied") {
      say("Máy đang chặn thông báo của web này. Vào cài đặt thông báo của trình duyệt hoặc ứng dụng, cho phép qiuhonghsk, rồi mở lại trang.");
    } else {
      const on = isOn();
      say(on ? "Hôm nào bạn chưa học, máy này sẽ nhắc một lần." : "Nhận một thông báo trên máy này vào hôm bạn chưa học.");
      const sw = btn("remind-switch", "", () => run("switch", on ? turnOff : turnOn));
      sw.setAttribute("role", "switch"); sw.setAttribute("aria-checked", String(busy === "switch" ? !on : on)); sw.setAttribute("aria-label", "Nhắc học mỗi ngày trên máy này");
      sw.dataset.f = "switch"; sw.disabled = !cloud || !!busy;
      head.append(sw);
      if (on) {
        const now = cloud.slot || "toi", row = el("div", "remind-slots");
        row.setAttribute("role", "group"); row.setAttribute("aria-label", "Giờ nhắc, dùng chung cho các máy của bạn");
        SLOTS.forEach(([id, name, hour]) => {
          const b = btn("", name, () => id !== now && run(id, () => setSlot(id)));
          b.append(el("small", "", hour));
          b.setAttribute("aria-pressed", String(id === now)); b.dataset.f = id; b.disabled = !!busy;
          row.append(b);
        });
        box.append(row);
      }
    }
    if (error) { const p = el("p", "notice-msg bad", error); p.setAttribute("role", "alert"); box.append(p); }
    if (focus) { const f = box.querySelector(`[data-f="${focus}"]`); if (f) f.focus({ preventScroll: true }); }
  }
  window.HSKReminder = { section() { box = el("section", "remind"); paint(); return box; } };
  window.dispatchEvent(new CustomEvent("hsk:notices")); // bảng đang mở sẵn thì vẽ lại cho có phần này

  return {
    // Gọi khi biết đang đăng nhập tài khoản nào (null: chưa đăng nhập).
    setUser(id) { if (id !== uid) { uid = id; cloud = null; error = ""; } paint(); },
    // Gọi mỗi lần đọc xong cloud. Máy đang bật thì làm mới mã nhận tin khi cũ hoặc đã bị script gỡ.
    onCloud(id, push) {
      if (id !== uid) return;
      cloud = push || {};
      paint();
      if (!supported() || marked() !== uid || Notification.permission !== "granted" || busy) return;
      const dev = mine();
      if (dev && Date.now() - dev.at < REFRESH_MS) return;
      token().then(({ t }) => {
        const fresh = { t, at: Date.now() };
        return write({ [`push.dev.${deviceId()}`]: fresh, "push.slot": cloud.slot || "toi" }).then(() => { cloud = { ...cloud, slot: cloud.slot || "toi", dev: { ...cloud.dev, [deviceId()]: fresh } }; paint(); });
      }).catch((e) => console.warn("Không làm mới được nhắc học:", e));
    },
    // Trước khi đăng xuất: máy này không được nhận nhắc học của tài khoản cũ nữa.
    async beforeLogout() {
      if (marked() !== uid) return;
      await Promise.race([turnOff().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
      mark(null);
    },
  };
}
