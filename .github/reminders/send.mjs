/* Gửi nhắc học (xem reminder.js). Chạy bởi .github/workflows/reminders.yml, không cần cài gói nào.
   node .github/reminders/send.mjs <trua|toi|khuya> [--check]
   --check: chỉ đếm và kiểm tra quyền, không gửi, không ghi.
   Repo công khai nên nhật ký chạy cũng công khai: chỉ in số lượng, không in uid, email hay mã nhận tin. */
import { createSign } from "node:crypto";
import { pathToFileURL } from "node:url";

const DAY = 864e5, VN = 7 * 36e5; // ngày tính theo giờ Việt Nam
const ENOUGH = 300; // học từ 5 phút trở lên thì hôm nay coi như đã học
const DIRS = { hsk1: "hsk1", hsk2: "hsk2", hsk3: "hsk3", hsk4: "hsk4", hsk4b: "hsk4-2" };
const dayNo = (iso) => Math.floor(Date.parse(iso + "T00:00:00Z") / DAY);

/* Nội dung nhắc cho một người, hoặc null nếu hôm nay không nhắc. */
export function reminderFor(user, now) {
  const day = Math.floor((now + VN) / DAY), iso = new Date(now + VN).toISOString().slice(0, 10);
  const push = user.push || {};
  if (push.last === iso || !Object.keys(push.dev || {}).length) return null;

  const time = {};
  [user.studyTime, ...Object.values(user.studyBy || {})].forEach((m) => Object.entries(m || {}).forEach(([d, s]) => { time[d] = (time[d] || 0) + (Number(s) || 0); }));
  const lessons = Object.entries(user.today || {}).filter(([, t]) => t && t.d);
  if ((time[iso] || 0) >= ENOUGH || lessons.some(([, t]) => t.d === day && t.done && t.done.g)) return null; // chơi một ván là phần cuối của bài

  // Nghỉ quá 7 ngày thì mỗi tuần một lần, quá 60 ngày thì thôi.
  const streak = user.streak || {};
  const seen = Object.keys(time).filter((d) => time[d] >= 60).concat(streak.lastDate || []).map(dayNo).filter((d) => d <= day);
  const gap = seen.length ? day - Math.max(...seen) : 0;
  if (gap > 60 || (gap > 7 && gap % 7)) return null;

  const due = {};
  Object.entries(user.srs || {}).forEach(([key, words]) => {
    due[key.split("_")[0]] = Object.values(words || {}).filter((v) => { const d = Number(String(v).split(",")[1]); return d > 0 && d <= day; }).length; // "bậc,ngày,lúc,sai"
  });
  // Mở cấp độ học gần đây nhất. Cấp độ đó không có từ cần ôn thì mở cấp độ có nhiều từ cần ôn nhất.
  const last = lessons.sort((a, b) => b[1].d - a[1].d)[0], recent = last && last[0].split("_")[0];
  const most = Object.keys(due).sort((a, b) => due[b] - due[a])[0];
  const level = due[recent] || !due[most] ? recent || most : most, total = due[level] || 0;
  const url = (DIRS[level] || "hsk1") + "/index.html#/today";

  if (gap > 7) return { title: "Lâu rồi chưa gặp bạn", body: total ? `Có ${total} từ đang chờ ôn. Quay lại với vài từ thôi cũng được.` : "Quay lại với 5 từ mới thôi cũng được.", url };
  if (streak.count >= 3 && streak.lastDate && dayNo(streak.lastDate) === day - 1)
    return { title: `Giữ chuỗi ${streak.count} ngày nhé`, body: total ? `Hôm nay bạn chưa học. Có ${total} từ cần ôn.` : "Hôm nay bạn chưa học. Bài hôm nay khoảng 10 phút.", url };
  if (total) return { title: `Hôm nay có ${total} từ cần ôn`, body: "Ôn đúng ngày thì nhớ lâu hơn.", url };
  return { title: "Bài hôm nay đang chờ bạn", body: "Khoảng 10 phút: từ vựng, ngữ pháp, nghe chép và một ván game.", url };
}

/* Đổi giá trị Firestore REST sang giá trị thường. */
export function plain(v) {
  if (!v) return null;
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, plain(x)]));
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(plain);
  if ("integerValue" in v) return Number(v.integerValue);
  return Object.values(v)[0];
}

async function accessToken(key) {
  const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url"), t = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: key.client_email, aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3600, scope: "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging" });
  const jwt = head + "." + createSign("RSA-SHA256").update(head).sign(key.private_key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }) });
  if (!r.ok) throw new Error("Không đăng nhập được bằng tài khoản dịch vụ: " + r.status);
  return (await r.json()).access_token;
}

export async function run({ slot, check, project, token, now = Date.now(), log = console.log }) {
  const docs = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
  const api = (url, body, method = "POST") => fetch(url, { method, headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: JSON.stringify(body) });
  const push = (message, dry) => api(`https://fcm.googleapis.com/v1/projects/${project}/messages:send`, { message, validate_only: !!dry });

  const r = await api(docs + ":runQuery", { structuredQuery: {
    from: [{ collectionId: "users" }],
    where: { fieldFilter: { field: { fieldPath: "push.slot" }, op: "EQUAL", value: { stringValue: slot } } },
    select: { fields: ["push", "streak", "studyTime", "studyBy", "today", "srs"].map((fieldPath) => ({ fieldPath })) },
  } });
  if (!r.ok) throw new Error(`Không đọc được Firestore (${r.status}).` + (r.status === 403 ? ' Tài khoản dịch vụ cần vai trò "Cloud Datastore User".' : ""));
  const users = (await r.json()).filter((x) => x.document).map((x) => ({ name: x.document.name, data: plain({ mapValue: { fields: x.document.fields } }) }));
  const todo = users.map((u) => ({ ...u, msg: reminderFor(u.data, now) })).filter((u) => u.msg);
  log(`Khung giờ ${slot}: ${users.length} người đã chọn, ${todo.length} người cần nhắc.`);

  if (check) {
    // Mã giả: 400 nghĩa là có quyền gửi, 403 là chưa.
    const t = await push({ token: "kiem-tra", data: { title: "x" } }, true);
    if (t.status === 403) throw new Error('Chưa được gửi thông báo (403). Tài khoản dịch vụ cần vai trò "Firebase Cloud Messaging API Admin", và API "Firebase Cloud Messaging API" phải đang bật.');
    log(t.status === 400 || t.status === 404 ? "Đủ quyền đọc dữ liệu và gửi thông báo." : "Kết quả kiểm tra lạ: " + t.status);
    return { users: users.length, todo: todo.length };
  }

  const iso = new Date(now + VN).toISOString().slice(0, 10);
  let sent = 0, dead = 0, failed = 0;
  for (const u of todo) {
    const gone = []; let ok = false;
    for (const [id, dev] of Object.entries(u.data.push.dev)) {
      const res = await push({ token: dev.t, data: u.msg, webpush: { headers: { TTL: "10800", Urgency: "normal" } } });
      if (res.ok) { ok = true; sent++; continue; }
      const err = (await res.json().catch(() => ({}))).error || {}, code = ((err.details || []).find((d) => d.errorCode) || {}).errorCode;
      if (res.status === 403 && code !== "SENDER_ID_MISMATCH") throw new Error("Chưa được gửi thông báo (403).");
      if (code === "UNREGISTERED" || code === "SENDER_ID_MISMATCH") { gone.push(id); dead++; } else failed++;
    }
    if (!ok && !gone.length) continue;
    // Chỉ ghi đúng các ô này. Ô có trong mask mà không có trong fields thì bị xoá.
    const mask = gone.map((id) => "push.dev.`" + id + "`").concat(ok ? "push.last" : []);
    const w = await api(`https://firestore.googleapis.com/v1/${u.name}?currentDocument.exists=true&` + mask.map((m) => "updateMask.fieldPaths=" + encodeURIComponent(m)).join("&"),
      { fields: ok ? { push: { mapValue: { fields: { last: { stringValue: iso } } } } } : {} }, "PATCH");
    if (!w.ok) { failed++; log("Không ghi được ngày đã nhắc: " + w.status); }
  }
  log(`Đã gửi ${sent} thông báo, gỡ ${dead} máy không còn nhận, ${failed} lỗi.`);
  if (failed) process.exitCode = 1;
  return { sent, dead, failed };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const slot = process.argv[2], check = process.argv.includes("--check");
  try {
    if (!["trua", "toi", "khuya"].includes(slot)) throw new Error("Khung giờ phải là trua, toi hoặc khuya.");
    const hour = new Date(Date.now() + VN).getUTCHours();
    if (!check && hour < 10) console.log("GitHub chạy trễ quá nửa đêm, bỏ lượt này."); // không đánh thức ai
    else {
      const key = JSON.parse(process.env.SERVICE_ACCOUNT || "null");
      if (!key) throw new Error("Thiếu SERVICE_ACCOUNT.");
      await run({ slot, check, project: key.project_id, token: await accessToken(key) });
    }
  } catch (e) { console.error("::error::" + e.message); process.exitCode = 1; }
}
