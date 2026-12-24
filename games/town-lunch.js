/* Màn 2 "Bữa trưa" (HSK1): quán ăn đông khách, bạn làm phục vụ. Nghe khách gọi món, nói lại cho đầu bếp,
   bưng đúng khay tới đúng bàn rồi tính tiền. Lời thoại ngăn từ bằng dấu |, mỗi từ tra trong WORDS. */
import * as T from '../assets/vendor/three-games.min.js';
import { Kit } from '../scene3d/rooms.js';
import { WORDS as BASE, makeCup, num } from './town-breakfast.js';
import { MENU } from './town-world.js';

export const TITLE = 'Bữa trưa', BEST_KEY = 'hsk_town_lunch_best_v1', PLACE = 'diner', VOICE = 'lunch/';
export const START = 12 * 60, LIMIT = 12 * 60 + 50, MINUTE = 13;
export const SPAWN = [-14, 8.2, Math.PI];

const PI = Math.PI, X = -14.2, EATING = new Set();
const sit = (id) => (t) => (EATING.has(id) && Math.sin(t * 1.3 + id.length) > 0 ? 'sip' : 'lap');
export const CAST = {
  boss: { model: 'landlord', name: '老板', label: '老板 (ông chủ)', at: [X - 2.1, -3.6], yaw: 0.35, pitch: 0.8 },
  chef: { model: 'clerk_m', name: '王师傅', label: '王师傅 (đầu bếp)', at: [X, -11.8], yaw: 0, pitch: 0.9, reach: 1.65, from: [X, -10.15], act: Object.assign((t) => (Math.sin(t * 2.6) > 0 ? 'small' : 'hold'), { both: true }) },
  doctor: { model: 'doctor', name: '医生', label: '医生 (bác sĩ)', at: [X - 2.85, -6.9], yaw: PI / 2, pitch: 0.75, seat: true, reach: 1.7, from: [X - 1.15, -6.9], act: sit('doctor') },
  ye: { model: 'grandpa', name: '刘爷爷', label: '刘爷爷 (ông Lưu)', at: [X - 2.85, -9.2], yaw: PI / 2, pitch: 0.7, seat: true, reach: 1.7, from: [X - 1.15, -9.2], act: sit('ye'), camSide: -1 },
  mom: { model: 'wangyixue', name: '妈妈', label: '妈妈和儿子 (hai mẹ con)', at: [X + 2.85, -6.6], yaw: -PI / 2, pitch: 1.15, seat: true, reach: 1.7, from: [X + 1.15, -6.95], act: sit('mom') },
  boy: { model: 'liuxiaoming', name: '儿子', label: '', at: [X + 2.85, -7.35], yaw: -PI / 2, pitch: 1.6, seat: true, reach: 1.7, from: [X + 1.15, -6.95], act: sit('boy') },
  bai: { model: 'baijiayue', name: '白家月', label: '白家月', at: [X + 2.85, -9.3], yaw: -PI / 2, pitch: 1.3, seat: true, reach: 1.7, from: [X + 1.15, -9.3], act: sit('bai') },
};

export const WORDS = Object.assign(BASE, Object.fromEntries(`老板 lǎobǎn ông chủ
客人 kèren khách
服务员 fúwùyuán người phục vụ
王师傅 Wáng_shīfu bác Vương (đầu bếp)
厨师 chúshī đầu bếp
饭店 fàndiàn quán ăn
菜 cài món ăn
菜单 càidān thực đơn
饺子 jiǎozi sủi cảo
面条 miàntiáo mì sợi
米饭 mǐfàn cơm
茶 chá trà
水 shuǐ nước
热水 rèshuǐ nước nóng
冷水 lěngshuǐ nước lạnh
热 rè nóng
冷 lěng lạnh
碗 wǎn bát (lượng từ)
会 huì biết (làm gì)
汉语 Hànyǔ tiếng Trung
人 rén người
忙 máng bận
做 zuò làm
做菜 zuò_cài nấu ăn
告诉 gàosu nói cho biết
里面 lǐmiàn bên trong
工作 gōngzuò làm việc
上班 shàngbān đi làm
医生 yīshēng bác sĩ
吃饭 chīfàn ăn cơm
东西 dōngxi đồ, đồ vật
一点 yī_diǎn một giờ
十二点 shí'èr_diǎn mười hai giờ
分 fēn phút
分钟 fēnzhōng phút
儿子 érzi con trai
你们 nǐmen các bạn
他们 tāmen họ
坐 zuò ngồi
认识 rènshi quen biết
姓 xìng họ (tên họ)
刘 Liú (họ) Lưu
来 lái đến
走 zǒu đi, rời đi
看看 kànkan xem thử
姐姐 jiějie chị
哥哥 gēge anh
朋友 péngyou bạn bè
同学 tóngxué bạn học
这儿 zhèr ở đây
不是 bú_shì không phải
听 tīng nghe`.split('\n').map((l) => { const [w, p, ...v] = l.split(' '); return [w, [p.replace(/_/g, ' '), v.join(' ')]]; })));

/* ---------- Món ăn ---------- */
const PRICE = Object.fromEntries(MENU), VI = { 饺子: 'sủi cảo', 面条: 'mì', 包子: 'bánh bao', 米饭: 'cơm', 茶: 'trà', 牛奶: 'sữa', 热水: 'nước nóng', 冷水: 'nước lạnh' }, CL = { 饺子: '个', 包子: '个', 面条: '碗', 米饭: '碗', 茶: '杯', 牛奶: '杯', 热水: '杯', 冷水: '杯' }, CV = { 个: 'cái', 碗: 'bát', 杯: 'cốc' };
const seg = ([d, n]) => `${num(n, true)}|${CL[d]}|${d}`, viOf = ([d, n]) => `${n} ${CV[CL[d]]} ${VI[d]}`, segs = (L) => L.map(seg).join('|，|'), vis = (L) => L.map(viOf).join(', ');
const cost = (L) => L.reduce((a, [d, n]) => a + (PRICE[d] || PRICE.水) * n, 0), same = (a, b) => a.length === b.length && a.every(([d, n]) => b.some((q) => q[0] === d && q[1] === n));
// Cả cụm "một bát cơm" là một thẻ từ
const chunk = (it) => { const s = seg(it), w = s.replace(/\|/g, ''); if (!WORDS[w]) WORDS[w] = [s.split('|').map((q) => WORDS[q][0]).join(' '), viOf(it)]; return w; };

function dish([d, n]) {
  const o = new T.Group(), k = new Kit(o, '', '');
  if (d === '牛奶') { o.add(makeCup()); return o; }
  if (d === '包子') { k.cyl(0.13, 0.08, 0.022, 0xfbfaf6, 0, 0.011, 0, undefined, 32); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + 0.5, b = k.ball(0.052, 0xfaf3e4, Math.cos(a) * 0.056, 0.055, Math.sin(a) * 0.056); b.scale.y = 0.78; k.ball(0.012, 0xe9dcc4, Math.cos(a) * 0.056, 0.094, Math.sin(a) * 0.056, undefined, 8); } return o; }
  if (/水/.test(d)) { k.cyl(0.036, 0.03, 0.11, new T.MeshStandardMaterial({ color: 0xe4f3fa, transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0.055, 0); k.cyl(0.031, 0.028, 0.08, new T.MeshStandardMaterial({ color: d === '热水' ? 0xf3dcc8 : 0x8fcdea, transparent: true, opacity: 0.8, roughness: 0.1 }), 0, 0.045, 0); return o; }
  if (d === '面条') { k.cyl(0.11, 0.055, 0.085, 0xf7f3ea, 0, 0.043, 0, undefined, 32); k.cyl(0.1, 0.1, 0.004, 0xd89a4a, 0, 0.076, 0, undefined, 32); for (let i = 0; i < 9; i++) { const t = k.mesh(new T.TorusGeometry(0.022 + (i % 4) * 0.014, 0.0055, 6, 24), 0xf3d88e, Math.cos(i * 2.4) * 0.024, 0.081, Math.sin(i * 2.4) * 0.024); t.rotation.x = PI / 2 + Math.sin(i) * 0.12; } [[0.03, 0.03], [-0.045, 0.01], [0.01, -0.05]].forEach(([x, z]) => k.box(0.035, 0.006, 0.014, 0x5f9a3c, x, 0.09, z).rotation.y = x * 30); return o; }
  k.dish(0, 0, 0, { 饺子: 'dumpling', 米饭: 'bowl', 茶: 'cup' }[d]); return o;
}
const HOT = /饺子|面条|包子|米饭|茶|热水/, SPOT = { 1: [[0, 0]], 2: [[-0.1, 0], [0.14, 0.02]], 3: [[-0.14, 0.05], [0.13, 0.06], [0, -0.09]], 4: [[-0.15, 0.06], [0.03, 0.07], [0.16, -0.04], [-0.05, -0.09]] };
let junk = []; // đồ dựng trong lúc chơi, dọn khi chơi lại
function plates(L) { const o = new T.Group(); L.forEach((it, i) => { const p = dish(it), [x, z] = SPOT[L.length][i]; p.position.set(x, 0, z); p.hot = HOT.test(it[0]); o.add(p); }); junk.push(o); return o; }
function makeTray(L) { const o = new T.Group(), k = new Kit(o, '', ''); k.box(0.52, 0.016, 0.36, 0x7a3a24, 0, 0, 0); [[0, 0.18, 0.52, 0.014], [0, -0.18, 0.52, 0.014], [0.26, 0, 0.014, 0.36], [-0.26, 0, 0.014, 0.36]].forEach(([x, z, w, d]) => k.box(w, 0.04, d, 0x8f4a2e, x, 0.012, z)); const p = plates(L); p.position.y = 0.009; o.add(p); o.plates = p; junk.push(o); return o; }

/* Mũ đầu bếp, gắn vào xương đầu */
export function dress(who) {
  const p = who.chef, g = new T.Group(), k = new Kit(g, '', ''), h = p.headPos(new T.Vector3()); k.cyl(0.1, 0.098, 0.09, 0xffffff, 0, 0, 0, undefined, 28); for (let i = 0; i < 7; i++) k.ball(0.062, 0xffffff, Math.cos(i * 0.9) * 0.062, 0.085, Math.sin(i * 0.9) * 0.062, undefined, 14); k.ball(0.09, 0xffffff, 0, 0.1, 0);
  g.position.set(h.x, h.y + 0.205, h.z + 0.02); g.rotation.x = -0.1; p.root.add(g); p.root.updateMatrixWorld(true); p.b.Head.attach(g);
}

/* ---------- Trạng thái ---------- */
const TABLES = { doctor: { x: X - 2.12, z: -6.9 }, mom: { x: X + 2.12, z: -6.95 }, ye: { x: X - 2.12, z: -9.2 } }, WHOSE = { doctor: ['医生|的', 'Của bác sĩ.'], ye: ['刘爷爷|的', 'Của ông Lưu.'], mom: ['妈妈|和|儿子|的', 'Của hai mẹ con.'] };
const people = (id) => (id === 'mom' ? ['mom', 'boy'] : [id]), sum = (g) => Object.values(g.S.tables).filter((t) => t.state === 'done').length;

export function begin(g) {
  const { S } = g; junk.forEach((o) => o.removeFromParent()); junk = []; EATING.clear(); g.carry(null);
  const nd = Math.random() < 0.5 ? 12 : 20, nb = Math.random() < 0.5 ? 2 : 3;
  Object.assign(S, { badDish: 0, badRecap: 0, badMoney: 0, slots: [null, null, null], tray: null, calls: [], tables: {
    doctor: { state: 'new', want: [['饺子', nd], ['茶', 1]], tiles: [['饺子', 12], ['饺子', 20], ['茶', 1], ['热水', 1]], slip: [[['饺子', 32 - nd], ['茶', 1]]], bills: nd === 12 ? [12, 22] : [20, 30], paid: nd === 12 ? 20 : 30 },
    ye: { state: 'new', want: [['面条', 1], ['热水', 1]], tiles: [['面条', 1], ['米饭', 1], ['热水', 1], ['冷水', 1]], slip: [[['面条', 1], ['冷水', 1]]], bills: [10, 15], paid: 20 },
    mom: { state: 'new', want: [['米饭', 1], ['茶', 1], ['包子', nb], ['牛奶', 1]], tiles: [['米饭', 1], ['茶', 1], ['包子', 2], ['包子', 3], ['牛奶', 1], ['冷水', 1]], slip: [[['米饭', 1], ['茶', 1], ['包子', 5 - nb], ['牛奶', 1]]], bills: nb === 2 ? [13, 16] : [16, 19], paid: nb === 2 ? 20 : 30 },
  } });
  g.goal('Đến 饭店', 'Quán ăn ngay đối diện cổng trường.', 'boss');
  [-1.25, 1.2, 1.95].forEach((dx, i) => { const x = X + dx; g.acts.push({ id: `slot${i}`, x, z: -10.2, r: 0.7, pos: new T.Vector3(x, 1.4, -10.95), name: 'Khay thức ăn', when: () => S.slots[i] && !S.tray, get label() { return `Bưng ${S.slots[i].got.map((q) => q[0]).join('、')}`; }, run() { S.tray = S.slots[i]; S.slots[i] = null; g.carry(S.tray.mesh); g.pop(x, 1.1, -10.9); aim(g); } }); });
}

/* Mũi tên và lời nhắc luôn theo việc đang cần làm */
function aim(g) {
  const { S } = g, T0 = S.tables, by = (s) => Object.keys(T0).filter((k) => T0[k].state === s); if (S.step !== 1) return;
  if (S.tray) { if (S.tray.bad) return g.goal('Mang trả đầu bếp', 'Món chưa đúng, nói lại với 王师傅.', 'chef'); return g.goal('Bưng món cho khách', `Khay có ${S.tray.got.map((q) => q[0]).join('、')}. Món này của bàn nào?`, by('ready')); }
  const bill = by('bill'), slot = S.slots.findIndex(Boolean), ordered = by('ordered'), fresh = by('new'), n = sum(g);
  if (n === 3) { S.step = 2; return g.goal('Gặp 老板', 'Khách về hết rồi. Ông chủ đứng ngoài cửa.', 'boss'); }
  if (slot >= 0) return g.goal('Lấy món ở quầy bếp', 'Đồ ăn đã xong, bưng ra cho khách.', ['slot' + slot, ...bill]);
  if (bill.length) return g.goal('Tính tiền', 'Có khách gọi tính tiền.', bill);
  if (ordered.length) return g.goal('Báo món cho 王师傅', fresh.length ? 'Hoặc hỏi thêm bàn khác trước.' : 'Đầu bếp đứng sau quầy, cuối quán.', ['chef', ...fresh]);
  if (fresh.length) return g.goal('Hỏi khách ăn gì', `Còn ${fresh.length} bàn chưa gọi món.`, fresh);
  return g.goal('Chờ một chút', by('cook').length ? '王师傅 đang nấu.' : 'Khách đang ăn.', null);
}

export function tick(g, dt) {
  const { S } = g; if (!S.tables) return;
  Object.entries(S.tables).forEach(([id, t]) => {
    if (t.timer > 0 && (t.timer -= dt) <= 0) {
      if (t.state === 'cook') { t.state = 'ready'; const i = S.slots.indexOf(null); t.mesh = makeTray(t.got); S.slots[i] = { id, got: t.got, mesh: t.mesh }; t.mesh.position.copy(g.world.spots[`slot${i}`]).y -= 0.36; g.world.live.add(t.mesh); g.pop(t.mesh.position.x, 1.2, t.mesh.position.z, '#ffffff'); S.calls.push(['chef', '菜|好|了|！', 'Món xong rồi!']); } else if (t.state === 'eat') { t.state = 'bill'; people(id).forEach((p) => EATING.delete(p)); S.calls.push([id, '服务员|！', 'Phục vụ ơi!']); }
      aim(g);
    }
    if (t.mesh && g.idle() && Math.random() < dt * 5) { const L = (t.mesh.plates || t.mesh).children.filter((c) => c.hot), c = L[Math.floor(Math.random() * L.length)]; if (c) { const v = c.getWorldPosition(new T.Vector3()); g.emit({ x: v.x + (Math.random() - 0.5) * 0.06, y: v.y + 0.1, z: v.z, vx: 0.02, vy: 0.16, vz: 0, life: 1.3, size: 0.06, color: '#ffffff', alpha: 0.2, grow: 1.2 }); } }
  });
  if (S.calls.length && g.idle()) { const [id, s, v] = S.calls.shift(); g.shout(id, s, v); }
}
export const verb = (id, S) => (id in (S.tables || {}) ? (S.tray ? 'Đưa món' : S.tables[id].state === 'bill' ? 'Tính tiền' : S.tables[id].state === 'new' ? 'Hỏi món' : '') : id === 'chef' && S.step === 1 ? (S.tray ? 'Trả món' : 'Báo món') : '');
export const canTalk = (id, S) => { const t = S.tables && S.tables[id]; return !(t && t.state === 'eat'); };

/* ---------- Các bước chung của một bàn ---------- */
const HOWTO = MENU.map(([d, p]) => `<span><b>${d}</b>${p}块</span>`).join('');
/* Nhắc lại món cho khách nghe: phải nghe đúng số lượng */
async function recap(g, id, again) {
  const { S } = g, t = S.tables[id];
  for (;;) {
    const c = await g.choose([{ s: `${segs(t.want)}|，|对|吗|？`, vi: `${vis(t.want)}, đúng không ạ?`, k: 'ok', like: 1 }, ...t.slip.map((L) => ({ s: `${segs(L)}|，|对|吗|？`, vi: `${vis(L)}, đúng không ạ?`, k: 'bad' })), { s: '请|您|再|说|一遍|，|好|吗|？', vi: 'Xin nói lại một lần nữa được không ạ?', k: 'again', pose: 'ear' }], { ask: 'Nhắc lại món cho khách' });
    if (c.k === 'ok') break; if (c.k === 'bad') { S.badRecap++; await g.say(id, '不|对|！', 'Không đúng!', { hold: true, pose: 'no' }); } await again();
  }
  await g.say(id, '对|，|谢谢|！', 'Đúng rồi, cảm ơn!', { nod: 1 }); t.state = 'ordered'; aim(g);
}
/* Bưng khay tới bàn */
async function serve(g, id) {
  const { S } = g, t = S.tables[id], tray = S.tray, want = `我|要|${segs(t.want)}|。`;
  if (tray.id !== id || !same(tray.got, t.want)) {
    if (t.state === 'new') { await g.say(id, '我|还|没|说|我|要|什么|呢|！', 'Tôi còn chưa nói muốn ăn gì mà!', { pose: 'no' }); return; }
    S.badDish++; await g.say(id, `这|不是|我|的|菜|。|${want}`, `Đây không phải món của tôi. Tôi gọi ${vis(t.want)}.`, { hold: true, pose: 'no' }); await g.choose([{ s: '对不起|！', vi: 'Xin lỗi ạ!', like: 0 }, { s: '没关系|！', vi: 'Không sao!', note: '没关系 là câu người được xin lỗi nói.' }]);
    if (tray.id === id) tray.bad = true; else if (same(tray.got, S.tables[tray.id].want)) g.toast('Đây là món của bàn khác.'); aim(g); return;
  }
  await g.choose([{ s: '您|的|菜|来|了|，|请|吃|吧|！', vi: 'Món của quý khách đây, mời dùng ạ!', like: 1, pose: 'give' }, { s: '您|想|吃|什么|？', vi: 'Quý khách muốn ăn gì?', note: 'Khách đã gọi món rồi, giờ nên mời khách ăn.' }, { s: '谢谢|，|再见|！', vi: 'Cảm ơn, tạm biệt!', note: 'Khách chưa ăn mà bạn đã chào tạm biệt rồi.' }], { ask: 'Mời khách dùng món' });
  g.carry(null); S.tray = null; const p = tray.mesh.plates, q = TABLES[id]; tray.mesh.removeFromParent(); p.position.set(q.x, 0.765, q.z); p.rotation.y = q.x < X ? PI / 2 : -PI / 2; p.scale.setScalar(1); g.world.live.add(p); t.mesh = p; g.pop(q.x, 0.95, q.z, '#ffffff');
  if (id === 'mom') { await g.say('mom', '谢谢|！|儿子|，|快|吃|吧|！', 'Cảm ơn! Con trai, mau ăn đi!', { nod: 1 }); await g.say('boy', '真|好吃|！', 'Ngon thật!', { pose: 'good' }); } else await g.say(id, '谢谢|！|很|好吃|！', 'Cảm ơn! Ngon lắm!', { pose: 'good', nod: 1 });
  t.state = 'eat'; t.timer = 13; people(id).forEach((w) => EATING.add(w)); aim(g);
}
async function bill(g, id) {
  const { S } = g, t = S.tables[id], total = cost(t.want), say = (s, v, o) => g.say(id, s, v, o);
  await say('服务员|，|一共|多少|钱|？', 'Phục vụ ơi, tổng cộng bao nhiêu tiền?', { hold: true, pose: 'open' });
  const list = [total, ...t.bills].map((n) => ({ s: `一共|${num(n)}|块|。`, vi: `Tổng cộng ${n} tệ.`, n }));
  for (;;) { const c = await g.choose(list, { ask: `Bàn này gọi: ${t.want.map((q) => chunk(q)).join('、')}`, extra: `<div class="tw-menu">${HOWTO}</div>` }); if (c.n === total) { g.mood(id, 1); break; } S.badMoney++; await say('不|对|吧|？|你|再|看看|。', 'Không đúng thì phải? Bạn xem lại đi.', { hold: true, pose: 'no' }); }
  await say(`好的|，|给|你|${num(t.paid)}|块|。`, `Được, gửi bạn ${t.paid} tệ.`, { hold: true, pose: 'give' }); g.money(t.paid); const back = t.paid - total;
  for (;;) { const d = await g.pay(back, { bills: [5, 1, 1, 1, 1, 1], text: `Khách đưa ${t.paid} 块, món ăn ${total} 块. Trả lại bao nhiêu?`, label: 'Trả lại' }); if (!d) break; S.badMoney++; await say(`${d > 0 ? '太|多|了' : '不|对'}|，|是|${num(back)}|块|。`, d > 0 ? `Nhiều quá, là ${back} tệ thôi.` : `Chưa đúng, là ${back} tệ.`, { hold: true, pose: 'no' }); }
  g.money(-back);
  if (id === 'mom') { await say('谢谢|！|再见|！', 'Cảm ơn! Tạm biệt!', { hold: true, pose: 'wave' }); const s = g.hero === 'annie'; await g.say('boy', `${s ? '姐姐' : '哥哥'}|，|再见|！`, `Tạm biệt ${s ? 'chị' : 'anh'}!`, { hold: true, pose: 'wave' }); } else await say(id === 'doctor' ? '谢谢|！|我|去|上班|了|，|再见|！' : '谢谢|你|！|再见|！', id === 'doctor' ? 'Cảm ơn! Tôi đi làm đây, tạm biệt!' : 'Cảm ơn cháu! Tạm biệt!', { hold: true, pose: 'wave' });
  await g.choose([{ s: '谢谢|您|！|再见|！', vi: 'Cảm ơn quý khách! Tạm biệt!', like: 1, pose: 'wave' }, { s: '请|坐|！', vi: 'Mời ngồi!', note: 'Khách sắp về rồi, nên nói 再见.' }], { ask: 'Chào khách' });
  await g.fade(() => { people(id).forEach((w) => g.leave(w)); t.mesh.removeFromParent(); t.mesh = null; }); t.state = 'done'; aim(g);
}
/* Chuyện chung ở bàn; trả về false khi bàn chưa gọi món */
async function table(g, id) {
  const { S } = g, t = S.tables[id]; if (S.step === 0) { await g.say(id, '你好|！|服务员|呢|？', 'Xin chào! Phục vụ đâu rồi?', { hold: true, pose: 'open' }); await g.choose([{ s: '对不起|，|我|不|知道|。', vi: 'Xin lỗi, tôi không biết.' }]); g.toast('Hãy nói chuyện với ông chủ ở ngoài cửa trước.'); return true; }
  if (S.tray) { await serve(g, id); return true; } if (t.state === 'bill') { await bill(g, id); return true; } if (t.state === 'new') return false;
  await g.say(id, '我|的|菜|呢|？', 'Món của tôi đâu?', { hold: true, pose: 'open' }); const c = await g.choose([{ s: '请|等|几|分钟|。', vi: 'Xin đợi vài phút ạ.', like: t.asked ? 0 : 1 }, { s: '请|您|再|说|一遍|，|好|吗|？', vi: 'Xin nói lại một lần nữa được không ạ?', k: 1, pose: 'ear' }]); t.asked = 1;
  if (c.k) await g.say(id, `我|要|${segs(t.want)}|。`, `Tôi muốn ${vis(t.want)}.`, {}); else await g.say(id, '好的|。', 'Được.', { hold: true, nod: 1 }); return true;
}
const clockSeg = (m) => { const h = Math.floor(m / 60) % 12, q = m % 60; let s = ''; if (q) { const w = q < 10 ? `零${num(q)}` : num(q); if (!WORDS[w]) WORDS[w] = [`líng ${WORDS[num(q)][0]}`, String(q)]; s = `|${w}|分`; } return `现在|${h ? '一点' : '十二点'}${s}|。`; };
const clockVi = (m) => `Bây giờ là ${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}.`;

/* ---------- Hội thoại ---------- */
export const talk = {
  async boss(g) {
    const { S } = g, say = (s, v, o) => g.say('boss', s, v, o);
    if (S.step === 0) {
      await say('你好|！|你|会|说|汉语|吗|？', 'Chào cháu! Cháu biết nói tiếng Trung không?', { hold: true, pose: 'open' });
      const a = await g.choose([{ s: '会|，|我|会|说|汉语|。', vi: 'Có ạ, cháu biết nói tiếng Trung.', like: 1 }, { s: '对不起|，|我|不|会|说|汉语|。', vi: 'Xin lỗi, cháu không biết nói tiếng Trung.', k: 1 }]);
      if (a.k) await say('哈哈|，|你|会|！|你|说|了|！', 'Ha ha, cháu biết mà! Cháu vừa nói đấy thôi!', { pose: 'big' });
      const help = () => say('今天|客人|很|多|，|我|很|忙|。|你|能|帮|我|吗|？', 'Hôm nay khách đông, bác bận quá. Cháu giúp bác được không?', { hold: true, pose: 'open' }); await help();
      for (;;) { const b = await g.choose([{ s: '好的|，|我|能|做|什么|？', vi: 'Được ạ, cháu có thể làm gì?', like: 1, k: 'ok' }, { s: '我|也|很|忙|。', vi: 'Cháu cũng bận lắm.', like: -1 }]); if (b.k) break; await say('请|你|帮|帮|我|吧|！', 'Làm ơn giúp bác đi mà!', { hold: true, pose: 'give' }); }
      const job = () => say('你|去|问|客人|想|吃|什么|，|再|告诉|王师傅|。', 'Cháu đi hỏi khách muốn ăn gì, rồi nói lại cho bác Vương.', { hold: true, at: g.world.spots.inside }); await job();
      for (;;) { const c = await g.choose([{ s: '好的|，|我|现在|就|去|！', vi: 'Vâng, cháu đi ngay!', k: 'go', pose: 'good' }, { s: '王师傅|是|谁|？', vi: 'Bác Vương là ai ạ?', k: 'who', pose: 'open' }, { s: '请|您|再|说|一遍|，|好|吗|？', vi: 'Bác nói lại một lần nữa được không ạ?', pose: 'ear' }]); if (c.k === 'go') break; if (c.k === 'who') await say('他|是|厨师|，|在|里面|做菜|。', 'Bác ấy là đầu bếp, đang nấu ăn ở bên trong.', { hold: true, at: g.world.spots.inside }); else await job(); }
      S.step = 1; aim(g); return;
    }
    if (S.step === 1) { await say('你|去|问问|客人|吧|！', 'Cháu đi hỏi khách đi!', { hold: true, at: g.world.spots.inside }); await g.choose([{ s: '好的|！', vi: 'Vâng ạ!' }]); return; }
    if (S.step === 3) { await say('你|的|朋友|在|里面|。', 'Bạn của cháu ở bên trong.', { at: g.world.spots.inside }); return; }
    await say('客人|都|走|了|。|今天|谢谢|你|！', 'Khách về hết rồi. Hôm nay cảm ơn cháu!', { hold: true, pose: 'good' });
    await g.choose([{ s: '不客气|！', vi: 'Không có gì ạ!', like: 1 }, { s: '对不起|！', vi: 'Xin lỗi ạ!', note: 'Đáp lại lời cảm ơn thì nói 不客气.' }]);
    g.money(-S.money); g.wait(0.2); await say('给|你|三十|块|钱|。|你|想|吃|什么|？', 'Cho cháu 30 tệ. Cháu muốn ăn gì?', { hold: true, pose: 'give' }); g.money(30);
    const r = await g.compose({ ask: 'Nói món bạn muốn ăn.', tiles: ['我', '想', '吃', '什么', '饺子', '面条', '包子', '和'], hint: '我想吃 + món ăn, ví dụ 我想吃…', check: (s) => { const m = s.match(/^我想吃(饺子|面条|包子)(?:和(饺子|面条|包子))?$/); return m && m[1] !== m[2] ? { L: [m[1], m[2]].filter(Boolean), vi: `Cháu muốn ăn ${[m[1], m[2]].filter(Boolean).map((d) => VI[d]).join(' và ')}.` } : null; } });
    S.meal = r.L.map((d) => [d, d === '面条' ? 1 : d === '包子' ? 3 : 12]); await say('好的|！|你|的|朋友|在|里面|，|你们|一起|吃|吧|！', 'Được! Bạn của cháu ở bên trong, hai đứa cùng ăn nhé!', { at: g.world.spots.inside });
    const p = plates(S.meal); p.position.set(X + 2.12, 0.765, -9.3); p.rotation.y = -PI / 2; g.world.live.add(p); S.tables.me = { state: 'mine', mesh: p }; S.step = 3; g.goal('Ăn cùng 白家月', 'Bạn ấy ngồi ở bàn trong góc quán.', 'bai');
  },

  async chef(g) {
    const { S } = g, say = (s, v, o) => g.say('chef', s, v, o), T0 = S.tables; let id = null;
    if (S.step !== 1) { await say('你好|！|我|很|忙|！', 'Chào! Bác bận lắm!', { nod: 1 }); return; }
    if (S.tray && !S.tray.bad) { await say('快|去|吧|，|客人|在|等|呢|！', 'Mau đi đi, khách đang đợi đấy!', { pose: 'invite' }); return; }
    if (S.tray) { id = S.tray.id; await say('不|对|吗|？|对不起|！', 'Không đúng à? Xin lỗi nhé!', { pose: 'open' }); g.carry(null); S.tray.mesh.removeFromParent(); T0[id].mesh = null; S.tray = null; } else {
      const L = Object.keys(T0).filter((k) => T0[k].state === 'ordered');
      if (!L.length) { await say('客人|想|吃|什么|？|你|去|问问|吧|。', 'Khách muốn ăn gì? Cháu đi hỏi xem.', { pose: 'open' }); return; }
      id = L[0]; if (L.length > 1) { await say('是|谁|的|菜|？', 'Món của ai?', { hold: true, pose: 'open' }); id = (await g.choose(L.map((k) => ({ s: `${WHOSE[k][0]}|。`, vi: WHOSE[k][1], id: k })), { ask: 'Báo món của bàn nào trước?' })).id; }
    }
    const t = T0[id], many = id === 'mom'; await say(many ? '他们|要|什么|？' : '他|要|什么|？', many ? 'Họ muốn gì?' : 'Ông ấy muốn gì?', { hold: true, pose: 'ear' });
    const names = t.tiles.map(chunk), r = await g.compose({ ask: `Nói món của ${WHOSE[id][0].replace(/\|/g, '').slice(0, -1)} cho đầu bếp.`, tiles: [many ? '他们' : '他', '要', ...names, '和'], hint: 'chạm vào từng món khách đã gọi, nối bằng 和', check: (s, list) => {
      const L = list.map((w) => names.indexOf(w)).filter((i) => i >= 0).map((i) => t.tiles[i]); if (!L.length || !/^((他|他们)?要)?C((和)?C)*$/.test(list.map((w) => (names.includes(w) ? 'C' : w)).join('')) || new Set(L.map((q) => q[0])).size !== L.length) return null; return { L, vi: `${many ? 'Họ' : 'Ông ấy'} muốn ${vis(L)}.` }; } });
    t.got = r.L; t.state = 'cook'; t.timer = 7; if (same(r.L, t.want)) g.mood('chef', 1); await say('好的|！|请|等|几|分钟|。', 'Được! Đợi vài phút nhé.', { pose: 'good', nod: 1 }); aim(g);
  },

  async doctor(g) {
    const { S } = g, t = S.tables.doctor, say = (s, v, o) => g.say('doctor', s, v, o); if (await table(g, 'doctor')) return;
    if (!t.met) {
      t.met = 1; await say('你好|！|请问|，|现在|几|点|？', 'Chào cháu! Cho hỏi bây giờ mấy giờ rồi?', { hold: true, pose: 'open' });
      const now = Math.min(START + Math.floor(S.minutes), 13 * 60 + 59), off = [now >= START + 20 ? now - 15 : now + 20, now % 60 > 30 ? now - 30 : now + 10];
      const c = await g.choose([now, ...off].map((m, i) => ({ s: clockSeg(m), vi: clockVi(m), like: i ? 0 : 1, k: i })), { ask: 'Xem đồng hồ ở góc trên màn hình' });
      if (c.k) { S.slips.push('Nói nhầm giờ'); await say('是|吗|？|不|对|吧|？', 'Thế à? Không đúng thì phải?', { pose: 'ear' }); }
      await say('一点|我|要|上班|，|我|很|忙|。', 'Một giờ tôi phải đi làm, tôi bận lắm.', { hold: true, pose: 'beat' });
      for (;;) {
        const b = await g.choose([{ s: '您|想|吃|什么|？', vi: 'Quý khách muốn ăn gì ạ?', like: 1, k: 'ok', pose: 'invite' }, { s: '您|在|哪儿|工作|？', vi: 'Quý khách làm việc ở đâu ạ?', k: 'job', pose: 'open' }, { s: '您|想|买|什么|？', vi: 'Quý khách muốn mua gì ạ?', k: 'buy', note: 'Ở quán ăn nên hỏi 您想吃什么？' }]);
        if (b.k === 'job') { await say('我|是|医生|，|在|医院|工作|。', 'Tôi là bác sĩ, làm việc ở bệnh viện.', { hold: true, pose: 'self' }); continue; }
        if (b.k === 'buy') await say('我|不|买|东西|，|我|想|吃饭|。', 'Tôi không mua đồ, tôi muốn ăn cơm.', { pose: 'no' }); break;
      }
    } else await say('服务员|！', 'Phục vụ ơi!', { hold: true });
    const order = () => say(`我|想|吃|${num(t.want[0][1])}|个|饺子|，|喝|一|杯|茶|。`, `Tôi muốn ăn ${t.want[0][1]} cái sủi cảo, uống một cốc trà.`, { hold: true }); await order(); await recap(g, 'doctor', order);
  },

  async ye(g) {
    const { S } = g, t = S.tables.ye, say = (s, v, o) => g.say('ye', s, v, o); if (await table(g, 'ye')) return;
    if (!t.met) { t.met = 1; await say('你好|！|我|认识|你|！', 'Chào cháu! Ông biết cháu mà!', { hold: true, pose: 'good' }); const c = await g.choose([{ s: '您好|！|您|想|吃|什么|？', vi: 'Cháu chào ông! Ông muốn ăn gì ạ?', like: 1, pose: 'wave' }, { s: '对不起|，|我|不|认识|您|。', vi: 'Xin lỗi, cháu không quen ông.', k: 1 }]); if (c.k) await say('没关系|！|我|姓|刘|。', 'Không sao! Ông họ Lưu.', { pose: 'self' }); }
    const order = () => say('我|想|吃|一|碗|面条|，|喝|一|杯|水|。', 'Ông muốn ăn một bát mì, uống một cốc nước.', { hold: true, pose: 'one' }); await order();
    const hot = () => say('我|要|热水|，|谢谢|！', 'Ông muốn nước nóng, cảm ơn!', { hold: true, nod: 1 });
    for (;;) { const c = await g.choose([{ s: '您|想|喝|热水|吗|？', vi: 'Ông muốn uống nước nóng ạ?', like: 1, k: 'hot' }, { s: '您|想|喝|冷水|吗|？', vi: 'Ông muốn uống nước lạnh ạ?', k: 'cold' }, { s: '请|您|再|说|一遍|，|好|吗|？', vi: 'Ông nói lại một lần nữa được không ạ?', pose: 'ear' }], { ask: 'Hỏi rõ ông muốn nước gì' }); if (c.k === 'cold') await say('不|要|，|太|冷|了|！', 'Không, lạnh quá!', { hold: true, pose: 'no' }); if (c.k) break; await order(); }
    await hot(); await recap(g, 'ye', async () => { await order(); await hot(); });
  },

  async mom(g) {
    const { S } = g, t = S.tables.mom, nb = t.want[2][1]; if (await table(g, 'mom')) return;
    if (!t.met) { t.met = 1; await g.say('mom', '你好|！|今天|人|很|多|！', 'Chào bạn! Hôm nay đông người quá!', { hold: true, pose: 'open' }); const c = await g.choose([{ s: '是|，|请问|，|你们|想|吃|什么|？', vi: 'Vâng, cho hỏi hai mẹ con muốn ăn gì ạ?', like: 1, pose: 'invite' }, { s: '我|很|忙|，|请|等|几|分钟|。', vi: 'Tôi bận lắm, xin đợi vài phút.', k: 1, like: -1 }]); if (c.k) await g.say('mom', '还|要|等|吗|？', 'Còn phải đợi nữa à?', { pose: 'open' }); }
    const order = async () => {
      await g.say('mom', '我|要|一|碗|米饭|，|一|杯|茶|。|儿子|，|你|呢|？', 'Tôi muốn một bát cơm, một cốc trà. Con trai, còn con?', { hold: true });
      await g.say('boy', '我|不|喜欢|吃|米饭|！|我|想|吃|包子|！', 'Con không thích ăn cơm! Con muốn ăn bánh bao!', { hold: true, pose: 'big' });
      await g.say('mom', `好的|，|他|要|${num(nb, true)}|个|包子|，|一|杯|牛奶|。`, `Được rồi, cháu nó muốn ${nb} cái bánh bao, một cốc sữa.`, { hold: true, pose: nb === 2 ? 'two' : 'three' });
    };
    await order(); await recap(g, 'mom', order);
  },

  async bai(g) {
    const { S } = g, say = (s, v, o) => g.say('bai', s, v, o);
    if (S.tray) { await say('谢谢|，|这|不是|我|的|菜|。', 'Cảm ơn, nhưng đây không phải món của tớ.', { pose: 'no' }); return; }
    if (S.step === 3) {
      await say('你|来|了|！|我|在|等|你|呢|！', 'Bạn đến rồi! Tớ đang đợi bạn đây!', { hold: true, pose: 'wave' }); await g.choose([{ s: '对不起|，|今天|太|忙|了|！', vi: 'Xin lỗi, hôm nay bận quá!', like: 1 }, { s: '谢谢|你|，|我们|一起|吃|吧|！', vi: 'Cảm ơn bạn, mình cùng ăn nhé!', like: 1, pose: 'invite' }]);
      await say('没关系|！|快|坐|，|我们|一起|吃|吧|！', 'Không sao! Mau ngồi đi, mình cùng ăn nào!', { pose: 'invite' }); S.over = true; return;
    }
    if (S.metBai) { await say('你|去|工作|吧|，|我|等|你|。', 'Bạn làm việc đi, tớ đợi bạn.', { pose: 'good' }); return; }
    S.metBai = 1; await say('是|你|！|你|在|这儿|工作|吗|？', 'Là bạn à! Bạn làm việc ở đây sao?', { hold: true, pose: 'wave' });
    const c = await g.choose([{ s: '是|，|今天|我|帮|老板|。', vi: 'Ừ, hôm nay tớ giúp ông chủ.', like: 1 }, { s: '你|是|谁|？', vi: 'Bạn là ai?', k: 1, like: -1 }]); if (c.k) await say('我|是|你|的|同学|！', 'Tớ là bạn học của bạn mà!', { pose: 'self' });
    await say('好的|，|我|等|你|，|我们|一起|吃饭|。', 'Được, tớ đợi bạn, mình cùng ăn cơm.', { pose: 'good' });
  },
};

export function end(g) {
  const { S } = g, late = Math.max(0, Math.ceil(S.minutes - (LIMIT - START))), clip = (v, m) => Math.max(0, Math.min(m, Math.round(v)));
  g.finish([
    { name: 'Đúng món', text: `Đưa nhầm ${S.badDish} lần, nhắc món sai ${S.badRecap} lần`, got: clip(30 - S.badDish * 6 - S.badRecap * 3, 30), max: 30 },
    { name: 'Tính tiền', text: S.badMoney ? `Tính nhầm ${S.badMoney} lần` : 'Không nhầm đồng nào', got: clip(20 - S.badMoney * 4, 20), max: 20 },
    { name: 'Nhanh tay', text: late ? `Xong muộn ${late} phút` : 'Xong trước 12:50', got: clip(15 - late, 15), max: 15 },
    { name: 'Khách vui', text: `${S.polite} lần làm người khác vui`, got: clip(S.polite, 15), max: 15 },
    { name: 'Tự nghe hiểu', text: `Dịch ${S.trans} câu, tra ${S.asked.size} từ, nói chưa hợp ${S.slips.length} lần`, got: clip(20 - S.trans * 2 - S.asked.size - S.slips.length * 2, 20), max: 20 },
  ], 'Ba bàn khách đều đã ăn no. Giờ tới lượt bạn!');
}
