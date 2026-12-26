/* Du lịch Trung Quốc, chặng Bắc Kinh: phim tương tác.
   Mọi cảnh là ảnh và phim dựng sẵn (thư mục assets/games/travel), nên không cần thư viện 3D.
   Trên cảnh có máy quay trôi nhẹ, lá rơi, chữ kiểu phụ đề và phần trả lời ở dưới. */
import { GameAudio } from './audio.js';

const PASS_KEY = 'hsk_travel_v1', BEST_KEY = 'hsk_travel_best_v1';
const ART = new URL('../assets/games/travel/', import.meta.url).href;
const art = (n, ext = 'webp') => `${ART}${n}.${ext}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffled = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const HAN = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';

// Vị trí trên bản đồ tính theo kinh độ, vĩ độ thật; i là thứ tự hình vẽ
const STOPS = [
  { cn: '北京', vn: 'Bắc Kinh', at: [197, 128] }, { cn: '西安', vn: 'Tây An', at: [110, 208] }, { cn: '成都', vn: 'Thành Đô', at: [46, 272] },
  { cn: '桂林', vn: 'Quế Lâm', at: [150, 338] }, { cn: '上海', vn: 'Thượng Hải', at: [268, 262] }, { cn: '哈尔滨', vn: 'Cáp Nhĩ Tân', at: [308, 48] },
];
const HOME = [72, 412];
const RIDES = {
  train: { cn: '坐火车去北京。', py: 'Zuò huǒchē qù Běijīng.', vn: 'Đi tàu hỏa đến Bắc Kinh.', name: '火车', label: 'Tàu hỏa', path: 'M72 412Q118 392 150 352T196 250T197 128' },
  plane: { cn: '坐飞机去北京。', py: 'Zuò fēijī qù Běijīng.', vn: 'Đi máy bay đến Bắc Kinh.', name: '飞机', label: 'Máy bay', path: 'M72 412Q70 220 197 128' },
};
/* Giới thiệu địa danh, số liệu là kiến thức phổ thông */
const SIGHTS = {
  beijing: { cn: '北京', py: 'Běijīng', vn: 'Bắc Kinh', line: ['北京很大，人也很多。', 'Běijīng hěn dà, rén yě hěn duō.', 'Bắc Kinh rất lớn, người cũng rất đông.'], info: 'Thủ đô của Trung Quốc. Trong tranh là Thiên Đàn, khởi dựng năm 1420, nơi vua tế trời cầu được mùa.' },
  gugong: { cn: '故宫', py: 'Gùgōng', vn: 'Cố Cung', line: ['这是故宫，里面很大。', 'Zhè shì Gùgōng, lǐmiàn hěn dà.', 'Đây là Cố Cung, bên trong rất rộng.'], info: 'Còn gọi là Tử Cấm Thành, xây xong năm 1420. Có 24 đời vua nhà Minh và nhà Thanh từng sống ở đây.' },
  taihe: { cn: '太和殿', py: 'Tàihé Diàn', vn: 'Điện Thái Hòa', line: ['太和殿真漂亮！', 'Tàihé Diàn zhēn piàoliang!', 'Điện Thái Hòa đẹp thật!'], info: 'Điện lớn nhất Cố Cung, đứng trên ba tầng nền đá trắng. Đây là nơi vua lên ngôi và làm đại lễ.' },
  changcheng: { cn: '长城', py: 'Chángchéng', vn: 'Vạn Lý Trường Thành', line: ['明天我想去长城。', 'Míngtiān wǒ xiǎng qù Chángchéng.', 'Ngày mai tôi muốn đi Trường Thành.'], info: 'Điểm hẹn cho chuyến sau. Tính cả các đời, tường dài hơn 21.000 km. Người Trung Quốc có câu “Chưa đến Trường Thành chưa phải hảo hán”.' },
};
const NEW = [['往前走', 'wǎng qián zǒu', 'đi thẳng'], ['往左走', 'wǎng zuǒ zǒu', 'rẽ trái'], ['往右走', 'wǎng yòu zǒu', 'rẽ phải'], ['故宫', 'Gùgōng', 'Cố Cung']];
const TURN = {
  f: [['去故宫吗？请往前走。', 'Qù Gùgōng ma? Qǐng wǎng qián zǒu.', 'Đi Cố Cung à? Mời đi thẳng.'], ['你好！故宫在前边，往前走。', 'Nǐ hǎo! Gùgōng zài qiánbian, wǎng qián zǒu.', 'Xin chào! Cố Cung ở phía trước, đi thẳng.']],
  l: [['故宫在那边，请往左走。', 'Gùgōng zài nàbiān, qǐng wǎng zuǒ zǒu.', 'Cố Cung ở đằng kia, mời rẽ trái.'], ['不要往右走，往左走。', 'Bú yào wǎng yòu zǒu, wǎng zuǒ zǒu.', 'Đừng rẽ phải, rẽ trái.']],
  r: [['故宫在那边，请往右走。', 'Gùgōng zài nàbiān, qǐng wǎng yòu zǒu.', 'Cố Cung ở đằng kia, mời rẽ phải.'], ['不要往左走，往右走。', 'Bú yào wǎng zuǒ zǒu, wǎng yòu zǒu.', 'Đừng rẽ trái, rẽ phải.']],
};
const SHOPS = [
  { cn: '茶', py: 'chá', vn: 'trà', img: 'shop-tra', ask: 'Đi bộ khát rồi, bạn muốn uống trà.' },
  { cn: '书店', py: 'shūdiàn', vn: 'hiệu sách', img: 'shop-sach', ask: 'Bạn muốn mua một quyển sách.' },
  { cn: '饭店', py: 'fàndiàn', vn: 'quán ăn', img: 'shop-quan', ask: 'Đến giờ ăn trưa, bạn đói bụng.' },
  { cn: '医院', py: 'yīyuàn', vn: 'bệnh viện', img: 'shop-vien', ask: 'Bạn thấy hơi mệt, muốn đi khám bệnh.' },
];
const PAY = [
  { cn: '一杯茶八块钱。', py: 'Yì bēi chá bā kuài qián.', vn: 'Một cốc trà 8 tệ.', n: 8, word: '杯' }, { cn: '两个包子六块钱。', py: 'Liǎng ge bāozi liù kuài qián.', vn: 'Hai cái bánh bao 6 tệ.', n: 6, word: '包子' },
  { cn: '一斤苹果十二块。', py: 'Yì jīn píngguǒ shí’èr kuài.', vn: 'Một cân táo 12 tệ.', n: 12, word: '苹果' }, { cn: '这些水果十七块钱。', py: 'Zhèxiē shuǐguǒ shíqī kuài qián.', vn: 'Chỗ hoa quả này 17 tệ.', n: 17, word: '水果' },
  { cn: '这本书二十五块。', py: 'Zhè běn shū èrshíwǔ kuài.', vn: 'Quyển sách này 25 tệ.', n: 25, word: '本' }, { cn: '一个大面包十一块。', py: 'Yí ge dà miànbāo shíyī kuài.', vn: 'Một cái bánh mì to 11 tệ.', n: 11, word: '面包' },
];
const TALK = [
  { cn: '你是哪国人？', py: 'Nǐ shì nǎ guó rén?', vn: 'Bạn là người nước nào?', a: ['我', '是', '越南人'], apy: 'Wǒ shì Yuènán rén.', avn: 'Tôi là người Việt Nam.', word: '哪' },
  { cn: '你家有几口人？', py: 'Nǐ jiā yǒu jǐ kǒu rén?', vn: 'Nhà bạn có mấy người?', a: ['我家', '有', '四口', '人'], apy: 'Wǒ jiā yǒu sì kǒu rén.', avn: 'Nhà tôi có bốn người.', word: '口' },
  { cn: '你喜欢北京吗？', py: 'Nǐ xǐhuan Běijīng ma?', vn: 'Bạn có thích Bắc Kinh không?', a: ['我', '很', '喜欢', '北京'], apy: 'Wǒ hěn xǐhuan Běijīng.', avn: 'Tôi rất thích Bắc Kinh.', word: '喜欢' },
  { cn: '你会说中文吗？', py: 'Nǐ huì shuō Zhōngwén ma?', vn: 'Bạn biết nói tiếng Trung không?', a: ['我', '会说', '一点儿', '中文'], apy: 'Wǒ huì shuō yìdiǎnr Zhōngwén.', avn: 'Tôi biết nói một chút tiếng Trung.', word: '会' },
];
const SNAP = {
  猫: ['那儿有一只小猫。', 'Nàr yǒu yì zhī xiǎo māo.', 'Đằng kia có một con mèo nhỏ.'], 狗: ['那只狗很好玩儿。', 'Nà zhī gǒu hěn hǎowánr.', 'Con chó kia rất ngộ.'], 苹果: ['桌子上有一个苹果。', 'Zhuōzi shang yǒu yí ge píngguǒ.', 'Trên bàn có một quả táo.'],
  杯子: ['这个杯子真好看。', 'Zhège bēizi zhēn hǎokàn.', 'Cái cốc này đẹp thật.'], 书: ['桌子上有一本书。', 'Zhuōzi shang yǒu yì běn shū.', 'Trên bàn có một quyển sách.'], 椅子: ['那儿有一把椅子。', 'Nàr yǒu yì bǎ yǐzi.', 'Đằng kia có một cái ghế.'],
};
const TOTAL = 12;
const ARROW = { l: 'M20 12H5M11 5l-7 7 7 7', f: 'M12 20V5M5 11l7-7 7 7', r: 'M4 12h15M13 5l7 7-7 7' };
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const EAR = 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11';

const EXIT = 'M6 6l12 12M18 6L6 18', PAUSE = 'M9 5v14M15 5v14', MUTED = 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5';
// Vùng chạm của sáu món đồ trong ảnh bàn chụp hình: [trái, trên, phải, dưới] theo tỉ lệ ảnh; d: ảnh dọc, n: ảnh ngang
const SPOTS = /*SPOTS*/{"d": {"苹果": [0.2045, 0.5372, 0.3279, 0.6023], "杯子": [0.4488, 0.5456, 0.5626, 0.5993], "书": [0.6357, 0.5606, 0.8083, 0.6001], "猫": [0.1007, 0.6307, 0.3015, 0.784], "狗": [0.4353, 0.6459, 0.5843, 0.784], "椅子": [0.7291, 0.599, 0.9115, 0.7819]}, "n": {"苹果": [0.334, 0.5172, 0.4054, 0.6321], "杯子": [0.4734, 0.5322, 0.5378, 0.6267], "书": [0.5802, 0.5591, 0.6765, 0.6279], "猫": [0.2614, 0.6805, 0.3844, 0.9737], "狗": [0.4642, 0.7093, 0.5537, 0.9737], "椅子": [0.6419, 0.6212, 0.7479, 0.9691]}}/*END*/;

const readPass = () => { try { return JSON.parse(localStorage.getItem(PASS_KEY)) || {}; } catch (e) { return {}; } };

/* ---------- Bản đồ giấy cổ: chỉ có đường đi và danh thắng, không vẽ đường biên giới ---------- */
const TRAIN = '<path d="M-15 6V-3q0-5 5-5H4Q12-8 16 2q1 4-3 4z"/><path d="M-10-4H-5V0h-5zM-2-4H3V0h-5zM7-4q3 1 5 4H7z" class="w"/>';
const PLANE = '<path d="M17 0q-2-3-7-3H4L-4-13h-4l4 10h-7l-4-5h-3l2 8-2 8h3l4-5h7l-4 10h4L4 3h6q5 0 7-3z"/>';
const STAMP = [
  'M-22 10h44M-18 10V0h36v10M-24 0h48l-6-7h-36zM-15-7v-6h30v6M-21-13h42l-7-8h-28z', 'M-24 10V-6h6v-4h6v4h6v-4h12v4h6v-4h6v4h6v16zM-5 10V2a5 5 0 0 1 10 0v8',
  'M-14-4a14 14 0 1 0 28 0a14 14 0 1 0-28 0M-16-16a5 5 0 1 0 10 0a5 5 0 1 0-10 0M6-16a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-7-6l3 4M7-6l-3 4M-3 4h6', 'M-26 10c2-20 6-28 10-28s8 10 9 28M-8 10c2-26 7-34 12-34s9 14 11 34M12 10c2-14 5-18 8-18s5 8 6 18',
  'M0 10V-24M-5-2a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-6 10L0-2l6 12M-24 10v-12h9v12M14 10v-18h9v18', 'M-20 10V-4l6-8 6 8v14M8 10V-4l6-8 6 8v14M-8 10v-20l8-12 8 12v20zM-22 10h44',
];
const peak = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 12Q-12-4-5-15Q0-21 4-14Q12-2 24 12"/><path d="M-3-16q-1 9-6 14M3-12q2 9 8 15M0-15q1 7-1 12" class="t"/></g>`;
const wave = (x, y) => `<path d="M${x} ${y}q6-6 12 0t12 0 12 0" class="t"/>`;
function mapSvg(ride) {
  const pass = readPass(), way = ride ? RIDES[ride].path : `M${[HOME, ...STOPS.map((p) => p.at)].map((p) => p.join(' ')).join('L')}`;
  return `<svg viewBox="0 0 360 470" role="img" aria-label="${ride ? 'Đường từ Hà Nội đến Bắc Kinh' : 'Hành trình sáu thành phố'}">
    <g class="ink">${[[36, 120, 1], [70, 96, 1.2], [112, 112, .85], [30, 196, 1.1], [62, 176, .8], [24, 330, .95], [112, 402, .7], [214, 396, .85], [246, 412, .65], [236, 92, .7], [196, 306, .6]].map((p) => peak(...p)).join('')}
      ${[[298, 176], [320, 192], [306, 222], [316, 330], [292, 352], [322, 370], [270, 436], [306, 420], [168, 446]].map((p) => wave(...p)).join('')}
      <g transform="translate(44 44)"><circle r="19"/><circle r="15" class="t"/><path d="M0-26L4 0L0 26L-4 0zM-26 0L0-4L26 0L0 4z" class="f"/></g></g>
    <path class="route" d="${way}"/>${ride ? `<path class="gone" d="${way}"/>` : ''}
    <g class="home" transform="translate(${HOME})"><circle r="6"/><text y="24">Hà Nội</text></g>
    ${STOPS.map(({ cn, vn, at }, i) => (ride && i ? '' : `<g class="${i ? 'lock' : 'open'}" transform="translate(${at})"><circle r="26"/><path d="${STAMP[i]}" class="art" transform="translate(0 5) scale(.66)"/><text y="43" class="cn">${cn}</text><text y="57">${vn}</text>${pass.beijing && !i && !ride ? '<g class="seal" transform="translate(25 -22) rotate(14)"><rect x="-12" y="-12" width="24" height="24" rx="3"/><text y="6">到</text></g>' : ''}</g>`)).join('')}
    ${ride ? `<g class="mover"><circle r="19"/><g transform="scale(.9)">${ride === 'train' ? TRAIN : PLANE}</g></g>` : ''}</svg>`;
}

/* ---------- Khung game: âm thanh, đồng hồ, tạm dừng, bảng phủ ---------- */
export function startTravel({ pool = [], speak, onExit }) {
  const root = document.createElement('div'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.className = 'g3 g3-tour';
  root.innerHTML = `<div class="stage"></div><canvas class="air"></canvas><div class="shade"></div><div class="bars"><i></i><i></i></div>
    <div class="g3-flash"></div>
    <div class="hud" hidden><div class="tools"><button type="button" data-a="exit" aria-label="Thoát">${icon(EXIT)}</button><button type="button" data-a="pause" aria-label="Tạm dừng">${icon(PAUSE)}</button><button type="button" data-a="mute" aria-label="Âm thanh"></button></div>
      <div class="film" aria-hidden="true"><i></i></div><div class="pts"><b>0</b><span></span></div></div>
    <div class="ask" aria-live="polite"></div><div class="pad"></div><div class="title"></div>`;
  document.body.append(root);
  const prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  const $ = (q) => root.querySelector(q), sfx = new GameAudio(), stage = $('.stage'), ask = $('.ask'), pad = $('.pad'), hud = $('.hud');
  let time = 0, prev = 0, raf = 0, dead = false, paused = false, run = 0; const timers = new Set();
  const later = (sec, fn) => { timers.add({ at: time + sec, fn }); };
  const wait = (sec) => { const id = run; return new Promise((ok) => later(sec, () => { if (id === run) ok(); })); };
  const say = (t) => { if (!sfx.muted) { speak(t); sfx.duckFor(1.1); } }, hush = () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); };
  const muteIcon = () => { $('[data-a=mute]').innerHTML = icon(sfx.muted ? MUTED : EAR); };
  const anim = (el, frames, opt) => el.animate(frames, { easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both', ...opt, duration: reduce ? 1 : opt.duration });

  function destroy() {
    if (dead) return; dead = true; run++; cancelAnimationFrame(raf); timers.clear(); hush(); sfx.dispose();
    window.removeEventListener('keydown', onKey); window.removeEventListener('hashchange', destroy); window.removeEventListener('resize', fit); document.removeEventListener('visibilitychange', onVis);
    document.documentElement.style.overflow = prevOverflow; root.remove();
  }
  const exit = () => { destroy(); onExit(); };
  const closePanel = () => root.querySelectorAll('.sheet').forEach((p) => p.remove());
  function panel(html, cls = '') { closePanel(); const p = document.createElement('div'); p.className = `sheet ${cls}`; p.innerHTML = html; root.append(p); anim(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); return p; }
  function setPause(v) {
    if (v === paused || (v && !['ask', 'busy'].includes(mode))) return; paused = v; sfx.pause(v); stage.getAnimations({ subtree: true }).forEach((a) => (v ? a.pause() : a.play()));
    if (v) { hush(); panel(`<div class="box"><h2>Tạm dừng</h2><button type="button" class="ghost" data-a="music">Nhạc nền: ${sfx.musicOn ? 'Bật' : 'Tắt'}</button><div class="row"><button type="button" class="ghost" data-a="exit">Thoát</button><button type="button" class="gold" data-a="resume">Chơi tiếp</button></div></div>`, 'dim'); } else closePanel();
  }
  const onVis = () => { if (document.hidden) setPause(true); };

  /* ---------- Cảnh: ảnh phủ kín màn hình, giữ đúng tỉ lệ để đặt vùng chạm ---------- */
  let tall = true, plate = null;
  function fit() {
    const w = root.clientWidth, h = root.clientHeight; tall = w / h < 0.95; root.classList.toggle('tall', tall);
    stage.querySelectorAll('.plate').forEach((p) => {
      if (p.dataset.pair) { const src = art(`${p.dataset.pair}-${tall ? 'd' : 'n'}`); if (p.firstChild.src !== src) p.firstChild.src = src; p.dataset.r = tall ? 9 / 16 : 16 / 9; }
      const r = +p.dataset.r, bw = Math.max(w, h * r), bh = bw / r, fx = +(p.dataset.fx || 0.5), fy = +(p.dataset.fy || 0.5); Object.assign(p.style, { width: `${bw}px`, height: `${bh}px`, left: `${(w - bw) * fx}px`, top: `${(h - bh) * fy}px` });
    });
    air.width = w; air.height = h;
  }
  /* pair: có bản dọc và bản ngang. flip: lật gương cho phố trông khác đi. */
  function scene({ pair, src, r = 1.5, flip = false, fy = 0.5, fx = 0.5, from = 1, to = 1.09, dur = 16, fade = 900, blur = false }) {
    const old = plate, p = document.createElement('div'); p.className = `plate${blur ? ' soft' : ''}`; if (pair) p.dataset.pair = pair; p.dataset.r = r; p.dataset.fy = fy; p.dataset.fx = fx;
    p.innerHTML = '<img alt="" draggable="false">'; if (src) p.firstChild.src = art(src); stage.append(p); plate = p; fit();
    const m = flip ? 'scaleX(-1) ' : '', img = p.firstChild; anim(img, [{ transform: `${m}scale(${from})` }, { transform: `${m}scale(${to})` }], { duration: dur * 1000, easing: 'ease-in-out' });
    const show = () => { anim(p, [{ opacity: 0 }, { opacity: 1 }], { duration: fade }); if (old) setTimeout(() => old.remove(), reduce ? 60 : fade + 60); };
    if (img.decode) img.decode().then(show, show); else show(); return p;
  }
  // Bước đi: máy quay lao tới, nghiêng theo hướng rẽ rồi hòa sang cảnh kế
  function step(dir, next) {
    const p = plate, x = dir === 'l' ? 26 : dir === 'r' ? -26 : 0; sfx.play('go', { v: 0.5 }); [0.05, 0.32, 0.6, 0.88, 1.15].forEach((t) => later(t, () => sfx.play('step', { v: 0.5 })));
    anim(p, [{ transform: 'none', filter: 'blur(0)' }, { transform: `translateX(${x}%) scale(1.55)`, filter: 'blur(5px)' }], { duration: 1500, easing: 'cubic-bezier(.5,0,.8,.6)' }); return wait(0.95).then(() => { scene(next); return wait(0.8); });
  }

  /* Lá ngân hạnh và bụi nắng bay trước ống kính */
  const air = $('.air'), actx = air.getContext('2d'), LEAF = ['#f2b636', '#e38b1f', '#ffd76a', '#cf6b1c']; let bits = [], density = 0;
  function drawAir(dt) {
    const w = air.width, h = air.height; actx.clearRect(0, 0, w, h); if (reduce) return;
    while (bits.length < density) { const leaf = Math.random() < 0.38; bits.push({ leaf, x: rand(0, w), y: rand(-h * 0.2, h), z: rand(0.4, 1.5), a: rand(0, 7), v: rand(0.5, 1.4), s: rand(0, 7), c: pick(LEAF) }); } if (bits.length > density) bits.length = density;
    bits.forEach((b) => {
      b.s += dt * b.v; if (b.leaf) { b.y += dt * 46 * b.z; b.x += dt * (Math.sin(b.s * 1.4) * 46 - 16) * b.z; b.a += dt * b.v * 1.3; } else { b.y += dt * Math.sin(b.s) * 7; b.x += dt * 9 * b.z; }
      if (b.y > h + 20) { b.y = -20; b.x = rand(0, w * 1.15); } if (b.x > w + 20) b.x = -18; if (b.x < -20) b.x = w + 18;
      if (b.leaf) { const s = 7 * b.z; actx.save(); actx.translate(b.x, b.y); actx.rotate(b.a); actx.scale(1, 0.35 + Math.abs(Math.sin(b.s * 1.7)) * 0.65); actx.globalAlpha = 0.9; actx.fillStyle = b.c; actx.beginPath(); actx.moveTo(-0.6, s * 1.5); actx.lineTo(0, s * 0.7); actx.quadraticCurveTo(-s * 0.7, 0, -s * 1.15, -s * 0.35); actx.quadraticCurveTo(-s * 0.4, -s * 1.15, 0, -s * 0.86); actx.quadraticCurveTo(s * 0.4, -s * 1.15, s * 1.15, -s * 0.35); actx.quadraticCurveTo(s * 0.7, 0, 0, s * 0.7); actx.fill(); actx.restore(); }
      else { actx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(b.s)); actx.fillStyle = '#ffe9bd'; actx.beginPath(); actx.arc(b.x, b.y, 1.6 * b.z, 0, 7); actx.fill(); }
    }); actx.globalAlpha = 1;
  }

  /* ---------- Hỏi đáp ---------- */
  let line = null, mode = 'map', score = 0, combo = 0, done = 0, first = 0, tries = 0, missed = [], onPick = null, tap = null, nextCard = null, trip = null, keys = [];
  const hear = () => { if (line) say(line[0]); };
  const words = (t) => `<b>${t[0]}</b><i>${esc(t[1])}</i><span>${esc(t[2])}</span>`;
  function showAsk(who, text, { open = false, need = '' } = {}) {
    line = text; ask.className = `ask show${open || !window.speechSynthesis || sfx.muted ? ' seen' : ''}`;
    ask.innerHTML = `<small>${who}</small>${need ? `<p class="need">${need}</p>` : ''}${text ? `<div class="line"><button type="button" class="ear" data-t="hear" aria-label="Nghe lại">${icon(EAR)}</button><div class="txt">${words(text)}</div><button type="button" class="peek" data-t="peek">Xem chữ</button></div>` : ''}`;
    anim(ask, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 500 }); if (text) later(0.3, hear);
  }
  const hideAsk = () => { ask.className = 'ask'; ask.getAnimations().forEach((a) => a.cancel()); line = null; }, reveal = (cls = '') => { ask.className = `ask show seen ${cls}`; };
  const setPad = (html, cls = '') => { pad.className = `pad ${cls}`; pad.innerHTML = html; if (html) anim(pad, [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 520 }); };
  const setScore = () => { $('.pts b').textContent = score; $('.pts span').textContent = combo > 1 ? `×${combo}` : ''; $('.film i').style.width = `${(done / TOTAL) * 100}%`; };
  function title(cn, py, vn) { const el = $('.title'); el.innerHTML = `<b>${cn}</b><i>${py}</i><span>${vn}</span>`; el.getAnimations().forEach((a) => a.cancel()); el.animate([{ opacity: 0, letterSpacing: '.5em' }, { opacity: 1, letterSpacing: '.12em', offset: 0.25 }, { opacity: 1, offset: 0.78 }, { opacity: 0, letterSpacing: '.06em' }], { duration: 3000, easing: 'ease-out' }); }
  const bars = (on) => root.classList.toggle('wide', on), flash = () => $('.g3-flash').animate([{ opacity: 0.95, background: '#fff' }, { opacity: 0, background: '#fff' }], { duration: 480 });
  // Chờ tới khi trả lời đúng; sai thì hiện chữ và cho nghe lại
  function answer(test, word, onWrong) {
    tries = 0; mode = 'ask'; const id = run;
    return new Promise((ok) => { onPick = (v) => {
      if (mode !== 'ask' || id !== run) return;
      if (test(v)) {
        mode = 'busy'; onPick = null; const clean = !tries; done++; if (clean) { first++; combo++; score += 100 + Math.min(combo - 1, 5) * 10; } else score += 40;
        setScore(); sfx.play('right'); reveal('yes'); const w = word && pool.find((q) => q.hanzi === word); if (w) window.dispatchEvent(new CustomEvent('hsk:word', { detail: { key: w.key, ok: clean } })); if (!clean && line) missed.push(line); ok(v);
      } else { tries++; combo = 0; setScore(); sfx.play('crash', { v: 0.4 }); reveal('no'); ask.animate([0, -9, 8, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 }); if (onWrong) onWrong(v); later(0.5, hear); }
    }; });
  }

  /* ---------- Thẻ giới thiệu địa danh: ảnh tràn màn hình như cảnh mở đầu phim ---------- */
  const card = (p, sayIt) => { const id = run; mode = 'card'; hud.hidden = true; if (sayIt) later(1.1, () => { if (mode === 'card' && id === run) say(sayIt); }); return new Promise((ok) => { nextCard = () => { nextCard = null; hush(); mode = 'busy'; closePanel(); bars(false); if (id === run) ok(); }; }); };
  function sight(k, next) {
    const q = SIGHTS[k]; bars(true); density = 16; scene({ src: k, from: tall ? 1.02 : 1, to: 1.1, dur: 18, fade: 1200, fy: tall ? 0 : 0.42, fx: k === 'changcheng' ? 0.72 : 0.5 }); plate.classList.add('pan');
    return card(panel(`<div class="intro"><h2>${q.cn}</h2><h3>${esc(q.py)} · ${esc(q.vn)}</h3><button type="button" class="line" data-say="${q.line[0]}"><i class="ear">${icon(EAR)}</i><span class="txt">${words(q.line)}</span></button><p>${esc(q.info)}</p><button type="button" class="gold" data-t="next">${next}</button></div>`, 'sight'), q.line[0]);
  }
  const learn = () => { scene({ pair: 'pho', to: 1.05, blur: true }); return card(panel(`<div class="box"><small>Trước khi xuống phố</small><h2>Bốn câu cần nhớ</h2><div class="learn">${NEW.map(([a, b, c]) => `<button type="button" data-say="${a}"><i class="ear">${icon(EAR)}</i><b>${a}</b><span>${esc(b)}<br>${esc(c)}</span></button>`).join('')}</div><button type="button" class="gold" data-t="next">Bắt đầu đi</button></div>`, 'dim')); };

  /* ---------- Chuyến đi: phim tàu hoặc máy bay, vệt đỏ chạy trên bản đồ ---------- */
  const LONG = 5.4;
  function ride(kind) {
    const q = RIDES[kind], box = document.createElement('div'); mode = 'trip'; density = 0; box.className = 'trip';
    box.innerHTML = `<video muted playsinline preload="auto" poster="${art(kind)}" src="${art(kind, 'mp4')}"></video><div class="paper">${mapSvg(kind)}</div><div class="sub">${words([q.cn, q.py, q.vn])}</div><button type="button" class="ghost" data-t="skip">Bỏ qua</button>`;
    root.append(box); anim(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 }); const video = box.querySelector('video'); video.muted = true; const go = video.play(); if (go) go.catch(() => {}); later(0.5, () => say(q.cn)); sfx.play('go');
    return new Promise((ok) => { const path = box.querySelector('.route'); trip = { kind, t: 0, box, ok, path, gone: box.querySelector('.gone'), mover: box.querySelector('.mover'), len: path.getTotalLength(), beat: 0 }; trip.gone.style.strokeDasharray = trip.len; trip.gone.style.strokeDashoffset = trip.len; });
  }
  function endTrip() { if (!trip) return; const { box, ok } = trip; trip = null; const a = anim(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); a.onfinish = () => box.remove(); setTimeout(() => box.remove(), 900); ok(); }
  function drive(dt) {
    const q = trip; q.t += dt; const u = Math.min(1, Math.max(0, (q.t - 0.4) / (LONG - 1.1))), k = u * u * (3 - 2 * u), a = q.path.getPointAtLength(q.len * k), b = q.path.getPointAtLength(Math.min(q.len, q.len * k + 2));
    q.gone.style.strokeDashoffset = q.len * (1 - k); q.mover.setAttribute('transform', `translate(${a.x} ${a.y})`); if (q.kind === 'plane' && k < 0.99) q.mover.lastElementChild.setAttribute('transform', `scale(.9) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`);
    if (q.t > q.beat) { q.beat = q.t + (q.kind === 'train' ? 0.4 : 0.9); sfx.play(q.kind === 'train' ? 'step' : 'float', { v: 0.35 }); } if (q.t >= LONG) endTrip();
  }
  function home() {
    mode = 'map'; hud.hidden = true; density = 14; scene({ src: 'changcheng', to: 1.08, dur: 24, blur: true });
    panel(`<div class="start"><header><small>HSK 1 · Phim tương tác</small><h2>Du lịch Trung Quốc</h2></header><div class="paper">${mapSvg()}</div><div class="go"><p>Từ Hà Nội đến Bắc Kinh, bạn đi bằng gì?</p>
      <div class="rides">${Object.entries(RIDES).map(([k, q]) => `<button type="button" data-ride="${k}" style="background-image:url(${art(k)})"><b>${q.name}</b><span>${q.label}</span></button>`).join('')}</div>
      <em>Bản thử mới có chặng Bắc Kinh, năm chặng sau chưa mở. <button type="button" data-a="exit">Thoát</button></em></div></div>`, 'dim');
  }

  /* ---------- Cả chặng Bắc Kinh ---------- */
  const seen = (list) => list.forEach((n) => { const i = new Image(); i.src = art(n); });
  async function journey(kind) {
    const v = () => (tall ? 'd' : 'n'); closePanel(); sfx.startMusic(); seen(['beijing', `pho-${v()}`]); await ride(kind); await sight('beijing', 'Xuống phố'); await learn();
    hud.hidden = false; density = 22; const shops = shuffled(SHOPS).slice(0, 3); seen(shops.map((q) => q.img)); scene({ pair: 'pho', to: 1.12, dur: 20, fade: 1000 }); await wait(0.9); title('北京', 'Běijīng', 'Phố cổ Bắc Kinh'); await wait(2.8);
    // 1. Nghe chỉ đường ở ba ngã tư
    const dirs = shuffled(['l', 'f', 'r']);
    for (let i = 0; i < 3; i++) {
      const d = dirs[i]; showAsk('Nghe chỉ đường tới Cố Cung', TURN[d][pick([0, 1])]);
      setPad(['l', 'f', 'r'].map((x, j) => `<button type="button" data-v="${x}" aria-label="${['Rẽ trái', 'Đi thẳng', 'Rẽ phải'][j]}">${icon(ARROW[x])}</button>`).join(''), 'ways'); keys = ['l', 'f', 'r'];
      await answer((x) => x === d, d === 'f' ? '前' : null); setPad(''); await wait(1.3); hideAsk();
      await step(d, i < 2 ? { pair: 'pho', flip: !i, from: 1 + i * 0.12, to: 1.12 + i * 0.12, dur: 20, fade: 700 } : { pair: 'pho', from: 1.2, to: 1.26, dur: 40, fade: 700, blur: true });
    }
    // 2. Đọc biển hiệu: ba cửa hàng là ba khung hình
    setPad(shops.map((q) => `<button type="button" data-v="${q.cn}" aria-label="Cửa hàng ${q.cn}"><img src="${art(q.img)}" alt="" draggable="false"></button>`).join(''), 'shops'); let at = null;
    for (const q of shuffled(shops).slice(0, 2)) {
      showAsk('Đọc biển hiệu, chạm cửa hàng đúng', null, { need: q.ask }); keys = shops.map((s) => s.cn); pad.querySelectorAll('button').forEach((b) => { b.className = ''; });
      await answer((x) => x === q.cn, q.cn, (x) => { const s = shops.find((o) => o.cn === x); pad.querySelector(`[data-v="${x}"]`).className = 'bad'; ask.querySelector('.need').innerHTML = `${esc(q.ask)}<em>${s.cn} là ${esc(s.vn)}, chưa đúng rồi.</em>`; });
      if (tries) missed.push([q.cn, q.py, q.vn]); pad.querySelector(`[data-v="${q.cn}"]`).className = 'good'; line = [q.cn, q.py, q.vn]; ask.querySelector('.need').innerHTML = `<b>${q.cn}</b> ${esc(q.py)}, ${esc(q.vn)}`; hear(); at = q; await wait(1.8); hideAsk();
    }
    setPad(''); seen([`quay-${v()}`, 'gugong']); scene({ pair: 'quay', fx: 0.8, to: 1.06, dur: 24 }); density = 6; await wait(1);
    // 3. Trả tiền
    for (const q of [pick(PAY.filter((x) => x.n < 11)), pick(PAY.filter((x) => x.n > 10))]) {
      showAsk('Trả tiền cho người bán', [q.cn, q.py, q.vn]); let given = []; keys = [];
      const draw = () => { pad.querySelector('.sum').textContent = `${given.reduce((a, b) => a + b, 0)} 块`; pad.querySelector('.hand').innerHTML = given.map((g) => `<i class="n${g}">${g}</i>`).join('') || '<em>Chạm vào tiền để đưa</em>'; pad.querySelectorAll('.acts button').forEach((b) => { b.disabled = !given.length; }); };
      setPad(`<div class="tray"><div class="hand"></div><strong class="sum"></strong></div><div class="notes">${[10, 5, 1].map((n) => `<button type="button" data-n="${n}" class="n${n}"><b>${n}</b><small>块</small></button>`).join('')}</div><div class="acts"><button type="button" class="ghost" data-t="back">Bớt</button><button type="button" class="gold" data-t="pay">Đưa tiền</button></div>`, 'pay'); draw();
      tap = (el) => { if (mode !== 'ask') return; if (el.dataset.n) { if (given.length < 12) given.push(+el.dataset.n); sfx.play('tick'); draw(); } else if (el.dataset.t === 'back') { given.pop(); draw(); } else if (el.dataset.t === 'pay') onPick(given.reduce((a, b) => a + b, 0)); };
      await answer((x) => x === q.n, q.word, () => { given = []; draw(); }); tap = null; setPad(''); await wait(1.8); hideAsk(); await wait(0.4);
    }
    // 4. Trò chuyện với bác bảo vệ
    seen([`canh-${v()}`, 'taihe']); sfx.play('gong'); await sight('gugong', 'Đến gặp bác bảo vệ'); hud.hidden = false; density = 14; scene({ pair: 'canh', to: 1.07, dur: 26 }); await wait(1.2);
    for (const q of shuffled(TALK).slice(0, 2)) {
      showAsk('Trả lời bác bảo vệ', [q.cn, q.py, q.vn]); let made = [], mix; do mix = shuffled(q.a.map((_, i) => i)); while (mix.every((x, i) => x === i));
      const draw = () => { pad.querySelector('.slot').innerHTML = made.map((i) => `<button type="button" data-out="${i}">${q.a[i]}</button>`).join('') || '<em>Chạm từ để ghép câu trả lời</em>'; pad.querySelectorAll('[data-in]').forEach((b) => { b.disabled = made.includes(+b.dataset.in); }); };
      setPad(`<div class="slot"></div><div class="tiles">${mix.map((i) => `<button type="button" data-in="${i}">${q.a[i]}</button>`).join('')}</div><p class="hint" hidden>${esc(q.avn)}</p>`, 'talk'); draw();
      tap = (el) => { if (mode !== 'ask') return; if (el.dataset.in) made.push(+el.dataset.in); else if (el.dataset.out) made = made.filter((i) => i !== +el.dataset.out); else return; sfx.play('tick'); draw(); if (made.length === q.a.length) onPick(made.map((i) => q.a[i]).join('')); };
      await answer((x) => x === q.a.join(''), q.word, () => { pad.querySelector('.hint').hidden = false; later(0.6, () => { made = []; if (pad.querySelector('.slot')) draw(); }); }); tap = null;
      line = [`${q.a.join('')}。`, q.apy, q.avn]; ask.querySelector('.txt').innerHTML = words(line); setPad(''); hear(); await wait(2.4); hideAsk(); await wait(0.3);
    }
    showAsk('Bác bảo vệ', ['请进！', 'Qǐng jìn!', 'Mời vào!'], { open: true }); await wait(1.6); hideAsk(); await sight('taihe', 'Chụp ảnh thôi');
    // 5. Chụp ảnh: nghe câu, chạm đúng món đồ trong khung ngắm
    hud.hidden = false; density = 14; const p = scene({ pair: 'ban', to: 1 }); const set = () => { const o = SPOTS[tall ? 'd' : 'n']; p.querySelectorAll('.spot').forEach((b) => { const [l, t, r, bt] = o[b.dataset.v]; Object.assign(b.style, { left: `${l * 100}%`, top: `${t * 100}%`, width: `${(r - l) * 100}%`, height: `${(bt - t) * 100}%` }); }); }; p.insertAdjacentHTML('beforeend', Object.keys(SNAP).map((w, i) => `<button type="button" class="spot" data-v="${w}" aria-label="Món đồ ${i + 1}"></button>`).join('')); set(); window.addEventListener('resize', set); await wait(1);
    root.classList.add('finder'); keys = Object.keys(SNAP);
    for (const w of shuffled(Object.keys(SNAP)).slice(0, 3)) {
      showAsk('Chụp ảnh theo lời bạn', SNAP[w]); setPad('<p>Chạm vào thứ vừa nghe thấy</p>', 'tip'); p.querySelectorAll('.spot').forEach((b) => b.classList.remove('good', 'bad'));
      await answer((x) => x === w, w, (x) => { const b = p.querySelector(`[data-v="${x}"]`); b.classList.add('bad'); later(0.8, () => b.classList.remove('bad')); }); setPad(''); p.querySelector(`[data-v="${w}"]`).classList.add('good'); sfx.play('door'); flash(); await wait(2); hideAsk(); await wait(0.3);
    }
    window.removeEventListener('resize', set); root.classList.remove('finder'); await sight('changcheng', 'Nhận bưu thiếp'); finish();
  }

  /* ---------- Bưu thiếp và kết quả ---------- */
  async function postcard() {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.src = `${art('taihe')}?c=1`; await im.decode();
    const W = 1200, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, W, H); x.drawImage(im, 0, im.height * 0.09, im.width, im.width * 610 / 1120, 40, 40, 1120, 610);
    x.fillStyle = '#2a1a16'; x.font = `700 60px ${HAN}`; x.fillText('我在北京！', 44, 738); x.font = '600 26px Inter, "Be Vietnam Pro", system-ui, sans-serif'; x.fillStyle = '#7a6458'; x.fillText('Wǒ zài Běijīng!  Mình đang ở Bắc Kinh', 374, 714); x.fillText(`${new Date().toLocaleDateString('vi-VN')}  ·  qiuhonghsk.web.app`, 374, 750);
    x.translate(1062, 672); x.rotate(-0.16); x.globalAlpha = 0.92; x.strokeStyle = x.fillStyle = '#b8241b'; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 74, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = `800 54px ${HAN}`; x.fillText('北京', 0, 8); x.font = `700 23px ${HAN}`; x.fillText('到此一游', 0, 42); x.fillText('★', 0, -44);
    return c.toDataURL('image/jpeg', 0.9);
  }
  async function finish() {
    mode = 'end'; const id = run, stars = first >= 10 ? 3 : first >= 7 ? 2 : 1; let url = '', best = 0; try { url = await postcard(); } catch (e) { /* trình duyệt chặn đọc ảnh: vẫn cho xem ảnh gốc */ } if (id !== run || dead) return;
    try { best = +localStorage.getItem(BEST_KEY) || 0; if (score > best) localStorage.setItem(BEST_KEY, score); const s = readPass(); s.beijing = { stars: Math.max(stars, (s.beijing || {}).stars || 0), at: (s.beijing || {}).at || Date.now() }; localStorage.setItem(PASS_KEY, JSON.stringify(s)); } catch (e) { /* không lưu được thì thôi */ }
    window.dispatchEvent(new CustomEvent('hsk:game-end')); sfx.play('win'); flash(); hud.hidden = true; plate.classList.add('soft');
    panel(`<div class="box end"><img src="${url || art('taihe')}" alt="Bưu thiếp Bắc Kinh"><h2>Đã đến Bắc Kinh!</h2><div class="stars" aria-label="${stars} trên 3 sao">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < stars ? 'on' : ''}"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>`).join('')}</div>
      <p>${score} điểm · Đúng ngay lần đầu ${first}/${TOTAL}${best && score > best ? ' · Kỷ lục mới!' : ''}</p>${missed.length ? `<div class="miss"><small>Câu cần nghe lại</small>${missed.slice(0, 5).map((w) => `<button type="button" data-say="${esc(w[0])}"><b>${esc(w[0])}</b><span>${esc(w[2])}</span></button>`).join('')}</div>` : ''}
      ${url && window.top === window ? `<a class="save" href="${url}" download="buu-thiep-bac-kinh.jpg">Tải bưu thiếp</a>` : ''}<div class="row"><button type="button" class="ghost" data-a="exit">Thoát</button><button type="button" class="gold" data-a="again">Đi lại</button></div></div>`, 'dim'); sfx.stopMusic();
  }

  /* ---------- Điều khiển ---------- */
  function reset() {
    run++; timers.clear(); closePanel(); hush(); sfx.stopMusic(); if (trip) { trip.box.remove(); trip = null; } nextCard = onPick = tap = null; score = combo = done = first = 0; missed = []; keys = []; bars(false); root.classList.remove('finder'); hideAsk(); setPad(''); setScore(); home();
  }
  root.addEventListener('click', (e) => {
    const s = e.target.closest('[data-say]'); if (s) { speak(s.dataset.say); return; }
    const b = e.target.closest('button'); if (!b) return; const { a, t, v } = b.dataset;
    if (a === 'exit') exit(); else if (a === 'pause') setPause(true); else if (a === 'resume') setPause(false); else if (a === 'again') reset();
    else if (a === 'music') { sfx.toggleMusic(); b.textContent = `Nhạc nền: ${sfx.musicOn ? 'Bật' : 'Tắt'}`; } else if (a === 'mute') { if (sfx.toggleMute()) hush(); muteIcon(); b.blur(); }
    else if (b.dataset.ride) journey(b.dataset.ride); else if (t === 'next') { if (nextCard) nextCard(); } else if (t === 'skip') endTrip(); else if (t === 'hear') hear(); else if (t === 'peek') reveal();
    else if (v && onPick) onPick(v); else if (tap) tap(b);
  });
  let from = null; root.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  root.addEventListener('pointerup', (e) => { if (!from || !pad.classList.contains('ways') || !onPick) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return; if (Math.abs(dx) > Math.abs(dy)) onPick(dx < 0 ? 'l' : 'r'); else if (dy < 0) onPick('f'); });
  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'p') { setPause(!paused); e.preventDefault(); return; } if (paused || mode !== 'ask' || !onPick) return;
    if (e.key === ' ' && line && !e.target.closest('button')) { hear(); e.preventDefault(); return; }
    const v = pad.classList.contains('ways') ? { ArrowLeft: 'l', ArrowUp: 'f', ArrowRight: 'r' }[e.key] : keys[+e.key - 1]; if (v) { onPick(v); e.preventDefault(); }
  }
  window.addEventListener('keydown', onKey); window.addEventListener('hashchange', destroy); window.addEventListener('resize', fit); document.addEventListener('visibilitychange', onVis);
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - prev) / 1000 || 0); prev = now; if (paused) return; time += dt; sfx.pump();
    timers.forEach((q) => { if (time >= q.at && timers.delete(q)) q.fn(); }); if (trip) drive(dt); drawAir(dt);
  }
  sfx.season = 2; muteIcon(); reset(); raf = requestAnimationFrame(frame);
  return { destroy, debug: { get state() { return { mode, trip: !!trip, done, first, score, line, keys }; }, pick: (v) => onPick && onPick(v) } };
}
