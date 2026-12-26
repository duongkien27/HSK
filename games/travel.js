/* Du lịch Trung Quốc: phim tương tác. Tệp này là khung chung và chặng Bắc Kinh, các chặng sau ở travel-<tên>.js.
   Mọi cảnh là ảnh và phim dựng sẵn (thư mục assets/games/travel), nên không cần thư viện 3D.
   Cốt truyện: tìm 小雨, người bạn chưa gặp mặt, trước giờ Cố Cung đóng cửa. Mỗi việc tốn phút hoặc tốn tiền.
   Lời thoại từng cấp HSK ở travel-data.js. Trên cảnh có máy quay trôi nhẹ, lá rơi, chữ kiểu phụ đề và phần trả lời ở dưới. */
import { GameAudio } from './audio.js';
import { LEVELS, GIFTS, COLOR, ITEM, CROWD, money, fill } from './travel-data.js';

const ART = new URL('../assets/games/travel/', import.meta.url).href;
const VER = new URL(import.meta.url).search;
const art = (n, ext = 'webp') => `${ART}${n}.${ext}${VER}`;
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
/* Mỗi chặng: hai cách đi, giờ phải xong, và mốc giờ, tiền tối thiểu khi chơi lại từ giữa chặng */
const CITIES = {
  beijing: {
    key: 'hsk_travel_best_v1', close: 16 * 60 + 30, low: 60, from: 'Hà Nội', mate: 'Bác ngồi cạnh đang học tiếng Việt, dịch đúng một từ',
    intro: (t) => `Bạn có ${PURSE} tệ và phải gặp <b lang="zh">小雨</b> ở Cố Cung trước ${t}. Đi bằng gì?`,
    rides: {
      train: { cn: '坐高铁去北京。', py: 'Zuò gāotiě qù Běijīng.', vn: 'Đi tàu cao tốc đến Bắc Kinh.', name: '高铁', label: 'Tàu cao tốc', cost: 150, at: 13 * 60 + 50, path: 'M72 412Q118 392 150 352T196 250T197 128' },
      plane: { cn: '坐飞机去北京。', py: 'Zuò fēijī qù Běijīng.', vn: 'Đi máy bay đến Bắc Kinh.', name: '飞机', label: 'Máy bay', cost: 250, at: 13 * 60 + 10, path: 'M72 412Q70 220 197 128' },
    },
    late: { street: 14 * 60 + 10, shop: 15 * 60 + 10, gate: 15 * 60 + 35, find: 15 * 60 + 45 }, need: { street: 0, shop: 200, gate: 60, find: 0 },
    won: 'Gặp được 小雨 rồi!', goal: 'Gặp được 小雨 đúng hẹn', extra: 'Mang đúng món quà cần', card: ['见到小雨了', 'Jiàndào Xiǎoyǔ le!  Gặp được bạn ở Bắc Kinh', 'nguoi-n', 'buu-thiep-bac-kinh'],
  },
  xian: {
    key: 'hsk_travel_xian_best_v1', file: './travel-xian.js', close: 19 * 60, low: 40, from: 'Bắc Kinh', mate: '小雨 đố bạn từ vựng, đúng một từ',
    intro: (t) => `Cùng <b lang="zh">小雨</b> chụp tượng binh mã, dạo tường thành, ăn chợ đêm rồi kịp chuyến tàu ${t}. Đi bằng gì?`,
    rides: {
      train: { cn: '坐高铁去西安。', py: 'Zuò gāotiě qù Xī’ān.', vn: 'Đi tàu cao tốc đến Tây An.', name: '高铁', label: 'Tàu cao tốc', cost: 150, at: 15 * 60 + 50, path: 'M197 128Q186 178 152 190T110 208' },
      plane: { cn: '坐飞机去西安。', py: 'Zuò fēijī qù Xī’ān.', vn: 'Đi máy bay đến Tây An.', name: '飞机', label: 'Máy bay', cost: 240, at: 15 * 60 + 10, path: 'M197 128Q116 122 110 208' },
    },
    late: { army: 16 * 60 + 40, wall: 17 * 60 + 25, market: 18 * 60 }, need: { army: 280, wall: 200, market: 160 },
    won: 'Kịp chuyến tàu rồi!', goal: 'Lên tàu đúng giờ', extra: 'Gọi món đúng ngay lần đầu', card: ['我们在西安', 'Wǒmen zài Xī’ān  Hai đứa mình ở Tây An', 'gap-n', 'buu-thiep-tay-an'],
  },
  chengdu: {
    key: 'hsk_travel_chengdu_best_v1', file: './travel-chengdu.js', close: 18 * 60 + 30, low: 20, from: 'Tây An', mate: '小雨 đố bạn từ vựng, đúng một từ',
    intro: (t) => `Cùng <b lang="zh">小雨</b> đi tìm gấu trúc, xem đổi mặt nạ, ăn lẩu rồi kịp chuyến tàu ${t}. Đi bằng gì?`,
    rides: {
      train: { cn: '坐高铁去成都。', py: 'Zuò gāotiě qù Chéngdū.', vn: 'Đi tàu cao tốc đến Thành Đô.', name: '高铁', label: 'Tàu cao tốc', cost: 150, at: 15 * 60 + 10, path: 'M110 208Q104 246 78 246T46 272' },
      plane: { cn: '坐飞机去成都。', py: 'Zuò fēijī qù Chéngdū.', vn: 'Đi máy bay đến Thành Đô.', name: '飞机', label: 'Máy bay', cost: 230, at: 14 * 60 + 30, path: 'M110 208Q52 204 46 272' },
    },
    late: { panda: 16 * 60, opera: 16 * 60 + 50, hotpot: 17 * 60 + 25 }, need: { panda: 250, opera: 190, hotpot: 130 },
    won: 'Kịp chuyến tàu rồi!', goal: 'Lên tàu đúng giờ', extra: 'Nhúng lẩu đúng ngay lần đầu', card: ['我们在成都', 'Wǒmen zài Chéngdū  Hai đứa mình ở Thành Đô', 'lau-n', 'buu-thiep-thanh-do'],
  },
  guilin: {
    key: 'hsk_travel_guilin_best_v1', file: './travel-guilin.js', close: 20 * 60, low: 20, from: 'Thành Đô', mate: '小雨 đố bạn từ vựng, đúng một từ',
    intro: (t) => `Cùng <b lang="zh">小雨</b> đi bè trên sông Li, vào hang tối, nghe hát đối rồi kịp chuyến tàu ${t}. Đi bằng gì?`,
    rides: {
      train: { cn: '坐高铁去桂林。', py: 'Zuò gāotiě qù Guìlín.', vn: 'Đi tàu cao tốc đến Quế Lâm.', name: '高铁', label: 'Tàu cao tốc', cost: 150, at: 15 * 60 + 20, path: 'M46 272Q62 316 98 312T150 338' },
      plane: { cn: '坐飞机去桂林。', py: 'Zuò fēijī qù Guìlín.', vn: 'Đi máy bay đến Quế Lâm.', name: '飞机', label: 'Máy bay', cost: 230, at: 14 * 60 + 40, path: 'M46 272Q112 262 150 338' },
    },
    late: { river: 16 * 60 + 10, cave: 16 * 60 + 40, song: 17 * 60 + 5 }, need: { river: 250, cave: 160, song: 100 },
    won: 'Kịp chuyến tàu đêm!', goal: 'Lên tàu đúng giờ', extra: 'Lái bè không mắc cạn lần nào', card: ['我们在桂林', 'Wǒmen zài Guìlín  Hai đứa mình ở Quế Lâm', 'guilin', 'buu-thiep-que-lam'],
  },
  shanghai: {
    key: 'hsk_travel_shanghai_best_v1', file: './travel-shanghai.js', close: 20 * 60 + 30, low: 20, from: 'Quế Lâm', mate: '小雨 đố bạn từ vựng, đúng một từ',
    intro: (t) => `Cùng <b lang="zh">小雨</b> đi tàu điện ngầm, gọi đặt vé thuyền, thắp đèn bên sông Hoàng Phố rồi kịp chuyến tàu ${t}. Đi bằng gì?`,
    rides: {
      train: { cn: '坐高铁去上海。', py: 'Zuò gāotiě qù Shànghǎi.', vn: 'Đi tàu cao tốc đến Thượng Hải.', name: '高铁', label: 'Tàu cao tốc', cost: 150, at: 15 * 60 + 40, path: 'M150 338Q206 340 230 304T268 262' },
      plane: { cn: '坐飞机去上海。', py: 'Zuò fēijī qù Shànghǎi.', vn: 'Đi máy bay đến Thượng Hải.', name: '飞机', label: 'Máy bay', cost: 230, at: 15 * 60, path: 'M150 338Q188 246 268 262' },
    },
    late: { metro: 16 * 60 + 25, call: 17 * 60 + 5, show: 17 * 60 + 30 }, need: { metro: 220, call: 180, show: 170 },
    won: 'Kịp chuyến tàu đêm!', goal: 'Lên tàu đúng giờ', extra: 'Xuống đúng ga ngay lần đầu', card: ['我们在上海', 'Wǒmen zài Shànghǎi  Hai đứa ở Thượng Hải', 'shanghai', 'buu-thiep-thuong-hai'],
  },
  haerbin: {
    key: 'hsk_travel_haerbin_best_v1', file: './travel-haerbin.js', close: 20 * 60 + 30, low: 20, from: 'Thượng Hải', mate: '小雨 đố bạn từ vựng, đúng một từ', snow: true, fail: 'Lỡ chuyến bay mất rồi',
    intro: (t) => `Chặng cuối cùng <b lang="zh">小雨</b>: mặc đồ ấm, trượt băng trên sông, thắp sáng lâu đài băng rồi kịp chuyến bay về nhà lúc ${t}. Đi bằng gì?`,
    rides: {
      train: { cn: '坐高铁去哈尔滨。', py: 'Zuò gāotiě qù Hā’ěrbīn.', vn: 'Đi tàu cao tốc đến Cáp Nhĩ Tân.', name: '高铁', label: 'Tàu cao tốc', cost: 150, at: 15 * 60 + 40, path: 'M268 262Q236 214 262 158T308 48' },
      plane: { cn: '坐飞机去哈尔滨。', py: 'Zuò fēijī qù Hā’ěrbīn.', vn: 'Đi máy bay đến Cáp Nhĩ Tân.', name: '飞机', label: 'Máy bay', cost: 230, at: 15 * 60, path: 'M268 262Q340 160 308 48' },
    },
    late: { wear: 16 * 60 + 5, skate: 17 * 60 + 10, recall: 18 * 60 + 10 }, need: { wear: 180, skate: 50, recall: 30 },
    won: 'Trọn vẹn sáu thành phố!', goal: 'Kịp chuyến bay về nhà', extra: 'Mặc đúng đồ ngay lần đầu', card: ['下次再见', 'Xià cì zàijiàn  Hẹn gặp lại lần sau', 'haerbin', 'buu-thiep-cap-nhi-tan'],
  },
};
const IDS = ['beijing', 'xian', 'chengdu', 'guilin', 'shanghai', 'haerbin'];
/* Giới thiệu địa danh, số liệu là kiến thức phổ thông */
const SIGHTS = {
  beijing: { cn: '北京', py: 'Běijīng', vn: 'Bắc Kinh', line: ['北京很大，人也很多。', 'Běijīng hěn dà, rén yě hěn duō.', 'Bắc Kinh rất lớn, người cũng rất đông.'], info: 'Thủ đô của Trung Quốc. Trong tranh là Thiên Đàn, khởi dựng năm 1420, nơi vua tế trời cầu được mùa.' },
  gugong: { cn: '故宫', py: 'Gùgōng', vn: 'Cố Cung', line: ['这是故宫，里面很大。', 'Zhè shì Gùgōng, lǐmiàn hěn dà.', 'Đây là Cố Cung, bên trong rất rộng.'], info: 'Còn gọi là Tử Cấm Thành, xây xong năm 1420. Có 24 đời vua nhà Minh và nhà Thanh từng sống ở đây.' },
  taihe: { cn: '太和殿', py: 'Tàihé Diàn', vn: 'Điện Thái Hòa', line: ['太和殿真漂亮！', 'Tàihé Diàn zhēn piàoliang!', 'Điện Thái Hòa đẹp thật!'], info: 'Điện lớn nhất Cố Cung, đứng trên ba tầng nền đá trắng. Đây là nơi vua lên ngôi và làm đại lễ.' },
};
const NEW = [['往前走', 'wǎng qián zǒu', 'đi thẳng'], ['往左走', 'wǎng zuǒ zǒu', 'rẽ trái'], ['往右走', 'wǎng yòu zǒu', 'rẽ phải'], ['故宫', 'Gùgōng', 'Cố Cung']];
/* ---------- Tiền và giờ ---------- */
const PURSE = 500, TICKET = 60, TAXI = 80;
const COST = { walk: 10, wrongWay: 15, taxi: 10, peek: 5, slip: 5, enter: 5, talk: 5, ask: 10, mistaken: 15, tip: 10 };
const clockText = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const ARROW = { l: 'M20 12H5M11 5l-7 7 7 7', f: 'M12 20V5M5 11l7-7 7 7', r: 'M4 12h15M13 5l7 7-7 7' };
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const EAR = 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11';

const EXIT = 'M6 6l12 12M18 6L6 18', PAUSE = 'M9 5v14M15 5v14', MUTED = 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5';
// Vùng chạm của sáu món đồ trong ảnh bàn chụp hình: [trái, trên, phải, dưới] theo tỉ lệ ảnh; d: ảnh dọc, n: ảnh ngang
// Vùng chạm từng người trong cảnh nguoi-d, nguoi-n
const SPOTS = /*SPOTS*/{"d": {"5": [0.0581, 0.5412, 0.2057, 0.7674], "0": [0.2881, 0.5417, 0.4374, 0.7693], "3": [0.5207, 0.5413, 0.6703, 0.7681], "6": [0.7554, 0.5422, 0.9076, 0.7716], "2": [0.185, 0.3826, 0.3086, 0.5721], "7": [0.3792, 0.3834, 0.5023, 0.5712], "4": [0.5715, 0.3825, 0.6965, 0.5723], "1": [0.7636, 0.3829, 0.8886, 0.5718]}, "n": {"5": [0.1811, 0.5071, 0.2513, 0.8538], "0": [0.3552, 0.5077, 0.4273, 0.8571], "3": [0.5316, 0.5073, 0.6047, 0.855], "6": [0.7102, 0.5085, 0.7857, 0.8609], "2": [0.2818, 0.2741, 0.3391, 0.556], "7": [0.4243, 0.2757, 0.4819, 0.5546], "4": [0.5653, 0.2737, 0.6246, 0.5563], "1": [0.7061, 0.2747, 0.7658, 0.5555]}}/*END*/;
// Đã có điểm nghĩa là đã qua chặng đó; điểm đồng bộ theo tài khoản (firebase-sync.js)
const bestOf = (id) => { try { return (CITIES[id] && Number(localStorage.getItem(CITIES[id].key))) || 0; } catch (e) { return 0; } };

/* ---------- Bản đồ giấy cổ: chỉ có đường đi và danh thắng, không vẽ đường biên giới ---------- */
const TRAIN = '<path d="M-15 6V-3q0-5 5-5H4Q12-8 16 2q1 4-3 4z"/><path d="M-10-4H-5V0h-5zM-2-4H3V0h-5zM7-4q3 1 5 4H7z" class="w"/>';
const PLANE = '<path d="M17 0q-2-3-7-3H4L-4-13h-4l4 10h-7l-4-5h-3l2 8-2 8h3l4-5h7l-4 10h4L4 3h6q5 0 7-3z"/>';
const STAMP = [
  'M-22 10h44M-18 10V0h36v10M-24 0h48l-6-7h-36zM-15-7v-6h30v6M-21-13h42l-7-8h-28z', 'M-24 10V-6h6v-4h6v4h6v-4h12v4h6v-4h6v4h6v16zM-5 10V2a5 5 0 0 1 10 0v8',
  'M-14-4a14 14 0 1 0 28 0a14 14 0 1 0-28 0M-16-16a5 5 0 1 0 10 0a5 5 0 1 0-10 0M6-16a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-7-6l3 4M7-6l-3 4M-3 4h6', 'M-26 10c2-20 6-28 10-28s8 10 9 28M-8 10c2-26 7-34 12-34s9 14 11 34M12 10c2-14 5-18 8-18s5 8 6 18',
  'M0 10V-24M-5-2a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-6 10L0-2l6 12M-24 10v-12h9v12M14 10v-18h9v18', 'M-20 10V-4l6-8 6 8v14M8 10V-4l6-8 6 8v14M-8 10v-20l8-12 8 12v20zM-22 10h44',
];
const CLOCK = 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7.5V12l3 2', COIN = 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M9 8l3 4 3-4M12 12v5M9.3 12.4h5.4M9.3 14.8h5.4';
const peak = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 12Q-12-4-5-15Q0-21 4-14Q12-2 24 12"/><path d="M-3-16q-1 9-6 14M3-12q2 9 8 15M0-15q1 7-1 12" class="t"/></g>`;
const wave = (x, y) => `<path d="M${x} ${y}q6-6 12 0t12 0 12 0" class="t"/>`;
function mapSvg(at, ride, open = () => true) {
  const n = IDS.indexOf(at), way = ride ? CITIES[at].rides[ride].path : `M${[HOME, ...STOPS.map((p) => p.at)].map((p) => p.join(' ')).join('L')}`;
  const stop = ({ cn, vn, at: xy }, i) => {
    if (ride && i !== n && i !== n - 1) return ''; const id = IDS[i], ready = !!CITIES[id] && open(id);
    return `<g class="${ready ? 'open' : 'lock'}${i === n && !ride ? ' now' : ''}" transform="translate(${xy})"${ride ? '' : ` data-city="${id}" role="button" tabindex="0" aria-label="${vn}${ready ? '' : ', chưa mở'}"`}><circle r="26"/><path d="${STAMP[i]}" class="art" transform="translate(0 5) scale(.66)"/><text y="43" class="cn">${cn}</text><text y="57">${vn}</text>${bestOf(id) && !ride ? '<g class="seal" transform="translate(25 -22) rotate(14)"><rect x="-12" y="-12" width="24" height="24" rx="3"/><text y="6">到</text></g>' : ''}</g>`;
  };
  return `<svg viewBox="0 0 360 470" role="${ride ? 'img' : 'group'}" aria-label="${ride ? `Đường từ ${CITIES[at].from} đến ${STOPS[n].vn}` : 'Hành trình sáu thành phố'}">
    <g class="ink">${[[36, 120, 1], [70, 96, 1.2], [112, 112, .85], [30, 196, 1.1], [62, 176, .8], [24, 330, .95], [112, 402, .7], [214, 396, .85], [246, 412, .65], [236, 92, .7], [196, 306, .6]].map((p) => peak(...p)).join('')}
      ${[[298, 176], [320, 192], [306, 222], [316, 330], [292, 352], [322, 370], [270, 436], [306, 420], [168, 446]].map((p) => wave(...p)).join('')}
      <g transform="translate(44 44)"><circle r="19"/><circle r="15" class="t"/><path d="M0-26L4 0L0 26L-4 0zM-26 0L0-4L26 0L0 4z" class="f"/></g></g>
    <path class="route" d="${way}"/>${ride ? `<path class="gone" d="${way}"/>` : ''}
    ${ride && n ? '' : `<g class="home" transform="translate(${HOME})"><circle r="6"/><text y="24">Hà Nội</text></g>`}
    ${STOPS.map(stop).join('')}
    ${ride ? `<g class="mover"><circle r="19"/><g transform="scale(.9)">${ride === 'train' ? TRAIN : PLANE}</g></g>` : ''}</svg>`;
}

/* ---------- Khung game: âm thanh, đồng hồ, tạm dừng, bảng phủ ---------- */
export function startTravel({ pool = [], level = 1, speak, onExit, openAll = false }) {
  const isOpen = (id) => openAll || id === IDS[0] || !!bestOf(id) || !!bestOf(IDS[IDS.indexOf(id) - 1]); // xong chặng trước thì mở chặng sau
  let here = IDS.find((id) => CITIES[id] && isOpen(id) && !bestOf(id)) || IDS.filter((id) => CITIES[id] && isOpen(id)).pop(), city = CITIES[here], mod = null;
  const root = document.createElement('div'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.className = 'g3 g3-tour';
  root.innerHTML = `<div class="stage"></div><canvas class="air"></canvas><div class="shade"></div><div class="bars"><i></i><i></i></div>
    <div class="g3-flash"></div>
    <div class="hud" hidden><div class="tools"><button type="button" data-a="exit" aria-label="Thoát">${icon(EXIT)}</button><button type="button" data-a="pause" aria-label="Tạm dừng">${icon(PAUSE)}</button><button type="button" data-a="mute" aria-label="Âm thanh"></button></div>
      <div class="purse"><span class="clock" aria-label="Giờ hiện tại">${icon(CLOCK)}<b></b></span><span class="coin" aria-label="Tiền còn lại">${icon(COIN)}<b></b></span></div></div><div class="note" aria-live="polite"></div>
    <div class="ask" aria-live="polite"></div><div class="pad"></div><div class="title"></div>`;
  document.body.append(root);
  const prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  const $ = (q) => root.querySelector(q), sfx = new GameAudio(), stage = $('.stage'), ask = $('.ask'), pad = $('.pad'), hud = $('.hud');
  let time = 0, prev = 0, raf = 0, dead = false, paused = false, run = 0; const timers = new Set();
  const later = (sec, fn) => { timers.add({ at: time + sec, fn }); };
  const wait = (sec) => { const id = run; return new Promise((ok) => later(sec, () => { if (id === run) ok(); })); };
  const say = (t) => { if (!sfx.muted) { sfx.voice(t); speak(t); } }, hush = () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); };
  if (window.ResizeObserver) new ResizeObserver(() => root.style.setProperty('--ask', `${ask.offsetHeight}px`)).observe(ask); // cửa hàng nằm ngay dưới khung hội thoại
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
    const w = air.width, h = air.height; actx.clearRect(0, 0, w, h); if (reduce) return; const snow = !!(mod && city.snow);
    while (bits.length < density) { const leaf = !snow && Math.random() < 0.38; bits.push({ leaf, x: rand(0, w), y: rand(-h * 0.2, h), z: rand(0.4, 1.5), a: rand(0, 7), v: rand(0.5, 1.4), s: rand(0, 7), c: pick(LEAF) }); } if (bits.length > density) bits.length = density;
    bits.forEach((b) => {
      b.s += dt * b.v; if (b.leaf) { b.y += dt * 46 * b.z; b.x += dt * (Math.sin(b.s * 1.4) * 46 - 16) * b.z; b.a += dt * b.v * 1.3; } else if (snow) { b.y += dt * (34 + 30 * b.z); b.x += dt * Math.sin(b.s) * 16 * b.z; } else { b.y += dt * Math.sin(b.s) * 7; b.x += dt * 9 * b.z; }
      if (b.y > h + 20) { b.y = -20; b.x = rand(0, w * 1.15); } if (b.x > w + 20) b.x = -18; if (b.x < -20) b.x = w + 18;
      if (b.leaf) { const s = 7 * b.z; actx.save(); actx.translate(b.x, b.y); actx.rotate(b.a); actx.scale(1, 0.35 + Math.abs(Math.sin(b.s * 1.7)) * 0.65); actx.globalAlpha = 0.9; actx.fillStyle = b.c; actx.beginPath(); actx.moveTo(-0.6, s * 1.5); actx.lineTo(0, s * 0.7); actx.quadraticCurveTo(-s * 0.7, 0, -s * 1.15, -s * 0.35); actx.quadraticCurveTo(-s * 0.4, -s * 1.15, 0, -s * 0.86); actx.quadraticCurveTo(s * 0.4, -s * 1.15, s * 1.15, -s * 0.35); actx.quadraticCurveTo(s * 0.7, 0, 0, s * 0.7); actx.fill(); actx.restore(); }
      else if (snow) { actx.globalAlpha = 0.35 + 0.35 * Math.min(1, b.z); actx.fillStyle = '#fff'; actx.beginPath(); actx.arc(b.x, b.y, 2.1 * b.z, 0, 7); actx.fill(); } else { actx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(b.s)); actx.fillStyle = '#ffe9bd'; actx.beginPath(); actx.arc(b.x, b.y, 1.6 * b.z, 0, 7); actx.fill(); }
    }); actx.globalAlpha = 1;
  }

  /* ---------- Hỏi đáp ---------- */
  const book = LEVELS[level] || LEVELS[1];
  let tick = null, line = null, mode = 'map', onPick = null, tap = null, nextCard = null, trip = null, keys = [], solution = null;
  let clock = 0, purse = PURSE, points = 0, slips = 0, missed = [], gift = null, want = 'tea', target = 0, stage_ = '', saved = null;
  const hear = () => { if (line) say(line[0]); };
  const words = (t) => `<b>${esc(t[0])}</b><i>${esc(t[1])}</i><span>${esc(t[2])}</span>`;
  // Câu nghe: mới đầu chỉ có tiếng. Xem chữ miễn phí, xem nghĩa thì tốn giờ tra từ điển.
  function showAsk(who, text, { open = false, need = '', extra = '' } = {}) {
    line = text; ask.className = `ask show${open ? ' seen told' : !window.speechSynthesis || sfx.muted ? ' seen' : ''}`; ask.classList.toggle('long', !!text && text[0].length > 34);
    ask.innerHTML = `<small>${who}</small>${need ? `<p class="need">${need}</p>` : ''}${text ? `<div class="line"><button type="button" class="ear" data-t="hear" aria-label="Nghe lại">${icon(EAR)}</button><div class="txt">${words(text)}</div><button type="button" class="peek" data-t="peek">Xem chữ</button><button type="button" class="peek vn" data-t="told">Dịch nghĩa <em>−${COST.peek} phút</em></button></div>` : ''}${extra}`;
    anim(ask, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 500 }); if (text) later(0.3, hear);
  }
  const hideAsk = () => { ask.className = 'ask'; ask.getAnimations().forEach((a) => a.cancel()); line = null; }, reveal = (cls = '', told = ask.classList.contains('told')) => { ask.className = `ask show seen${told ? ' told' : ''} ${cls}${ask.classList.contains('long') ? ' long' : ''}`; };
  const setPad = (html, cls = '') => { pad.className = `pad ${cls}`; pad.innerHTML = html; if (html) anim(pad, [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 520 }); };
  const setPurse = () => { $('.clock b').textContent = clockText(clock); $('.coin b').textContent = purse; $('.clock').classList.toggle('low', city.close - clock <= 30); $('.coin').classList.toggle('low', purse < city.low && !['find', 'met'].includes(stage_)); };
  function note(text, bad) { const el = $('.note'); el.textContent = text; el.className = `note${bad ? ' bad' : ''}`; el.getAnimations().forEach((a) => a.cancel()); el.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2200 }); }
  // Trừ giờ, trừ tiền. Hết giờ thì chuyến đi hỏng và mọi việc đang chờ dừng lại.
  function spend(min, yuan = 0, bad = false) {
    clock += min; purse -= yuan; setPurse(); note([min ? `−${min} phút` : '', yuan ? `${yuan > 0 ? '−' : '+'}${Math.abs(yuan)} tệ` : ''].filter(Boolean).join('  '), bad);
    if (clock >= city.close && stage_ !== 'met') { fail('time'); return false; } return true;
  }
  function title(cn, py, vn) { const el = $('.title'); el.innerHTML = `<b>${cn}</b><i>${py}</i><span>${vn}</span>`; el.getAnimations().forEach((a) => a.cancel()); el.animate([{ opacity: 0, letterSpacing: '.5em' }, { opacity: 1, letterSpacing: '.12em', offset: 0.25 }, { opacity: 1, offset: 0.78 }, { opacity: 0, letterSpacing: '.06em' }], { duration: 3000, easing: 'ease-out' }); }
  const bars = (on) => root.classList.toggle('wide', on), flash = () => $('.g3-flash').animate([{ opacity: 0.95, background: '#fff' }, { opacity: 0, background: '#fff' }], { duration: 480 });
  // Chờ tới khi trả lời đúng; mỗi lần sai mất giờ
  function answer(test, { fee = COST.slip, onWrong } = {}) {
    let tries = 0; mode = 'ask'; const id = run;
    return new Promise((ok) => { onPick = (v) => {
      if (mode !== 'ask' || id !== run) return;
      if (test(v)) { mode = 'busy'; onPick = null; tap = null; if (!tries) points += 100; else points += 30; sfx.play('right'); reveal('yes', true); ok(v); return; }
      tries++; slips++; if (tries === 1 && line) missed.push(line); sfx.play('crash', { v: 0.4 }); reveal('no'); ask.animate([0, -9, 8, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 });
      if (!spend(fee, 0, true)) return; if (onWrong) onWrong(v, tries);
    }; });
  }
  // Chọn một trong các việc, không có đúng sai
  const choose = () => { mode = 'ask'; const id = run; return new Promise((ok) => { onPick = (v) => { if (mode !== 'ask' || id !== run) return; mode = 'busy'; onPick = null; sfx.play('tick'); ok(v); }; }); };
  // Người kia nói một câu rồi chờ cho nghe hết
  const reply = async (who, text, sec = 0) => { showAsk(who, text, { open: true }); setPad(''); await wait(sec || Math.min(5.2, 1.7 + text[0].length * 0.14)); };

  /* ---------- Ghép câu để nói: có mảnh gây nhiễu, bấm Nói mới tính ---------- */
  async function compose(q, map, { who = 'Bạn nói', goal = '', huh = book.shop.huh, listen = null, noise = [] } = {}) {
    const put = (t, i) => (map ? fill([t, t, t], Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [v[i], v[i], v[i]]])))[0] : t), text = q.tiles.map((t) => put(t, 0)).join('') + (/\?$/.test(q.vn) ? '？' : '。'), right = q.tiles.map((t) => put(t, 0).replace('，', '')), full = map ? fill([text, q.py, q.vn], map) : [text, q.py, q.vn];
    const ok = new Set([right.join(''), ...q.also.map((t) => put(t, 0))]), all = [...right, ...q.extra, ...noise]; let mix, made = []; do mix = shuffled(all.map((_, i) => i)); while (mix.slice(0, right.length).every((x, i) => all[x] === right[i]));
    if (listen) showAsk(who, listen); else showAsk(who, null, { need: esc(goal || full[2]) }); keys = []; solution = right;
    setPad(`<div class="slot"></div><div class="tiles${all.length > 7 ? ' many' : ''}">${mix.map((i) => `<button type="button" data-in="${i}">${esc(all[i])}</button>`).join('')}</div><p class="hint" hidden></p><div class="acts"><button type="button" class="ghost" data-t="wipe">Xóa</button><button type="button" class="gold" data-t="speak">Nói</button></div>`, 'talk');
    const draw = () => { if (!pad.querySelector('.slot')) return; pad.querySelector('.slot').innerHTML = made.map((i) => `<button type="button" data-out="${i}">${esc(all[i])}</button>`).join('') || `<em>${listen ? 'Ghép câu trả lời' : 'Ghép câu bạn muốn nói'}</em>`; pad.querySelectorAll('[data-in]').forEach((b) => { b.disabled = made.includes(+b.dataset.in); }); pad.querySelectorAll('.acts button').forEach((b) => { b.disabled = !made.length; }); }; draw();
    const hint = (t) => { const h = pad.querySelector('.hint'); if (h) { h.hidden = false; h.textContent = t; } }; if (listen) hint(full[2]);
    const act = (el) => { if (mode !== 'ask') return; if (el.dataset.in) made.push(+el.dataset.in); else if (el.dataset.out) made = made.filter((i) => i !== +el.dataset.out); else if (el.dataset.t === 'wipe') made = []; else if (el.dataset.t === 'speak') { onPick(made.map((i) => all[i]).join('')); return; } else return; sfx.play('tick'); draw(); };
    const done = answer((x) => ok.has(x), { onWrong: (x, n) => { if (!listen) { const t = ask.querySelector('.need'); t.innerHTML = `${esc(goal || full[2])}<em>${esc(huh[0])} (${esc(huh[2])})</em>`; } say(huh[0]); hint(n > 1 ? `${full[0]}  ${full[1]}` : full[1]); if (n > 1 && !listen) missed.push(full); } }); tap = act; const said = await done;
    solution = null; setPad(''); showAsk('Bạn nói', said === right.join('') ? full : [said, full[1], full[2]], { open: true }); if (said !== right.join('')) ask.querySelector('.txt i').remove(); ask.classList.add('yes'); await wait(Math.min(4.4, 1.6 + said.length * 0.13));
  }

  /* ---------- Thẻ giới thiệu địa danh: ảnh tràn màn hình như cảnh mở đầu phim ---------- */
  const card = (p, sayIt) => { const id = run; mode = 'card'; hud.hidden = true; if (sayIt) later(1.1, () => { if (mode === 'card' && id === run) say(sayIt); }); return new Promise((ok) => { nextCard = () => { nextCard = null; hush(); mode = 'busy'; closePanel(); bars(false); if (id === run) ok(); }; }); };
  function sight(k, next) {
    const q = (mod ? mod.sights : SIGHTS)[k]; bars(true); density = 16; scene({ ...(q.pair ? { pair: q.pair } : { src: k, r: q.r || 1.5 }), from: tall ? 1.02 : 1, to: 1.1, dur: 18, fade: 1200, fy: tall ? 0 : 0.42, fx: q.fx || 0.5 }); plate.classList.add('pan');
    return card(panel(`<div class="intro"><h2>${q.cn}</h2><h3>${esc(q.py)} · ${esc(q.vn)}</h3><button type="button" class="line" data-say="${q.line[0]}"><i class="ear">${icon(EAR)}</i><span class="txt">${words(q.line)}</span></button><p>${esc(q.info)}</p><button type="button" class="gold" data-t="next">${next}</button></div>`, 'sight'), q.line[0]);
  }
  const learn = () => { scene({ pair: 'pho', to: 1.05, blur: true }); return card(panel(`<div class="box"><small>Trước khi xuống phố</small><h2>Bốn câu cần nhớ</h2><div class="learn">${NEW.map(([a, b, c]) => `<button type="button" data-say="${a}"><i class="ear">${icon(EAR)}</i><b>${a}</b><span>${esc(b)}<br>${esc(c)}</span></button>`).join('')}</div><button type="button" class="gold" data-t="next">Bắt đầu đi</button></div>`, 'dim')); };

  /* ---------- Chuyến đi: phim tàu hoặc máy bay, vệt đỏ chạy trên bản đồ ---------- */
  const LONG = 5.4;
  function ride(kind) {
    const q = city.rides[kind], box = document.createElement('div'); mode = 'trip'; density = 0; box.className = 'trip';
    box.innerHTML = `<video muted playsinline preload="auto" poster="${art(kind)}" src="${art(kind, 'mp4')}"></video><div class="paper">${mapSvg(here, kind)}</div><div class="sub">${words([q.cn, q.py, q.vn])}</div><button type="button" class="ghost" data-t="skip">Bỏ qua</button>`;
    root.append(box); anim(box, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 }); const video = box.querySelector('video'); video.muted = true; const go = video.play(); if (go) go.catch(() => {}); later(0.5, () => say(q.cn)); sfx.play('go');
    return new Promise((ok) => { const path = box.querySelector('.route'); trip = { kind, t: 0, box, ok, path, gone: box.querySelector('.gone'), mover: box.querySelector('.mover'), len: path.getTotalLength(), beat: 0 }; trip.gone.style.strokeDasharray = trip.len; trip.gone.style.strokeDashoffset = trip.len; });
  }
  function endTrip() { if (!trip) return; const { box, ok } = trip; trip = null; const a = anim(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }); a.onfinish = () => box.remove(); setTimeout(() => box.remove(), 900); ok(); }
  function drive(dt) {
    const q = trip; q.t += dt; const u = Math.min(1, Math.max(0, (q.t - 0.4) / (LONG - 1.1))), k = u * u * (3 - 2 * u), a = q.path.getPointAtLength(q.len * k), b = q.path.getPointAtLength(Math.min(q.len, q.len * k + 2));
    q.gone.style.strokeDashoffset = q.len * (1 - k); q.mover.setAttribute('transform', `translate(${a.x} ${a.y})`); if (q.kind === 'plane' && k < 0.99) q.mover.lastElementChild.setAttribute('transform', `scale(.9) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`);
    if (q.t > q.beat) { q.beat = q.t + (q.kind === 'train' ? 0.4 : 0.9); sfx.play(q.kind === 'train' ? 'step' : 'float', { v: 0.35 }); } if (q.t >= LONG) endTrip();
  }
  const nextStop = () => { const id = IDS[IDS.indexOf(here) + 1]; return CITIES[id] ? id : null; };
  const goPanel = () => `<p>${city.intro(clockText(city.close))}</p><div class="rides">${Object.entries(city.rides).map(([k, q]) => `<button type="button" data-ride="${k}" style="background-image:url(${art(k)})"><b>${q.name}</b><span>${q.label}, ${q.cost} tệ</span><span>Tới nơi lúc ${clockText(q.at)}</span></button>`).join('')}</div><em>${bestOf(here) ? `Kỷ lục chặng này: ${bestOf(here)} điểm. ` : ''}<button type="button" data-a="exit">Thoát</button></em>`;
  function home() {
    mode = 'map'; hud.hidden = true; density = 14; scene({ src: 'changcheng', to: 1.08, dur: 24, blur: true });
    panel(`<div class="start"><header><small>HSK ${level} · Phim tương tác</small><h2>Du lịch Trung Quốc</h2></header><div class="paper">${mapSvg(here, null, isOpen)}</div><div class="go">${goPanel()}</div></div>`, 'dim');
  }
  // Chạm một thành phố trên bản đồ: đã mở thì chuyển chặng, chưa mở thì nói vì sao
  function visit(id) {
    const i = IDS.indexOf(id), go = $('.start .go'); if (!CITIES[id] || !isOpen(id)) { const em = go.querySelector('em'); em.textContent = CITIES[id] ? `Xong chặng ${STOPS[i - 1].vn} thì chặng ${STOPS[i].vn} mở.` : `Chặng ${STOPS[i].vn} sắp ra mắt.`; sfx.play('tick'); return; }
    here = id; city = CITIES[id]; sfx.play('tick'); $('.start .paper').innerHTML = mapSvg(here, null, isOpen); go.innerHTML = goPanel(); anim(go, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 350 });
  }

  /* ---------- Cả chặng Bắc Kinh ---------- */
  const seen = (list) => list.forEach((n) => { const i = new Image(); i.src = art(n); }), v = () => (tall ? 'd' : 'n');
  const stopped = () => new Promise(() => {}); // chuyến đi đã hỏng: đoạn đang chạy đứng lại ở đây
  const pay = async (min, yuan = 0, bad = false) => { if (!spend(min, yuan, bad)) await stopped(); };
  const options = (list, cls = 'menu') => setPad(list.map(([k, name, sub, gold]) => `<button type="button" data-v="${k}"${gold ? ' class="gold"' : ''}><b>${name}</b>${sub ? `<span>${sub}</span>` : ''}</button>`).join(''), cls);

  // Trên tàu: bác ngồi cạnh nhờ dịch vài từ, lấy từ giáo trình của cấp đang học
  async function neighbour(kind) {
    const deck = shuffled(pool.filter((q) => q.hanzi && q.vn && q.vn.length < 46)); if (new Set(deck.map((q) => q.vn)).size < 8) return;
    scene({ src: kind, r: 4 / 3, to: 1.1, dur: 40, blur: true }); hud.hidden = false; setPurse(); await wait(0.6);
    for (const q of deck.slice(0, 4)) {
      const near = deck.filter((o) => o.vn !== q.vn && o.hanzi !== q.hanzi), same = near.filter((o) => o.pos === q.pos), all = shuffled([q, ...[...same, ...near].filter((o, i, a) => a.findIndex((x) => x.vn === o.vn) === i).slice(0, 3)]);
      showAsk(`${city.mate} được ${COST.tip} tệ`, null, { need: `<b>${esc(q.hanzi)}</b> ${esc(q.pinyin || '')}` }); say(q.hanzi);
      options(all.map((o, i) => [String(i), esc(o.vn), '']), 'menu quiz'); keys = all.map((o, i) => String(i)); solution = String(all.indexOf(q)); const x = await choose(), ok = all[+x] === q; solution = null;
      pad.querySelector(`[data-v="${all.indexOf(q)}"]`).classList.add('good'); if (!ok) pad.querySelector(`[data-v="${x}"]`).classList.add('bad'); ask.classList.add(ok ? 'yes' : 'no'); sfx.play(ok ? 'right' : 'crash', { v: ok ? 1 : 0.4 });
      if (q.key) window.dispatchEvent(new CustomEvent('hsk:word', { detail: { key: q.key, ok } })); if (ok) { points += 50; spend(0, -COST.tip); } else missed.push([q.hanzi, q.pinyin || '', q.vn]); await wait(ok ? 1.1 : 2.2);
    }
    setPad(''); hideAsk(); hud.hidden = true;
  }

  // 1. Tới phố cổ: đi taxi cho nhanh hay đi bộ cho đỡ tiền
  async function street() {
    seen(['pho', 'canh'].map((n) => `${n}-${v()}`)); hud.hidden = false; setPurse(); density = 22; scene({ pair: 'pho', to: 1.12, dur: 20, fade: 1000 }); await wait(0.7);
    showAsk('Từ ga tới phố cạnh Cố Cung', null, { need: 'Bạn đi bằng gì?' }); options([['taxi', '坐出租车', `Taxi: ${TAXI} tệ, ${COST.taxi} phút`], ['walk', '走路去', `Đi bộ: không tốn tiền, ${COST.walk * 3} phút nếu không lạc`]]); keys = ['taxi', 'walk'];
    const by = await choose(); setPad(''); hideAsk();
    if (by === 'taxi') { await compose(book.taxi, null, { who: 'Nói với bác tài' }); hideAsk(); await pay(COST.taxi, TAXI); await step('f', { pair: 'pho', from: 1.2, to: 1.26, dur: 40, fade: 700 }); return; }
    if (level === 1) { await learn(); hud.hidden = false; scene({ pair: 'pho', to: 1.12, dur: 20 }); await wait(0.6); }
    let dirs = shuffled(['l', 'f', 'r']); if (book.route && Math.random() < 0.5) { dirs[2] = dirs[0]; } const whole = book.route && book.route(dirs);
    for (let i = 0; i < 3; i++) {
      const d = dirs[i], text = whole || pick(book.turn[d]), who = whole ? `Nhớ cả đường đi, đang ở ngã tư ${i + 1}/3` : `Nghe chỉ đường, ngã tư ${i + 1}/3`, here = { pair: 'pho', flip: i === 1, from: 1 + i * 0.1, to: 1.12 + i * 0.1, dur: 24, fade: 700 };
      const arrows = () => setPad(['l', 'f', 'r'].map((x, n) => `<button type="button" data-v="${x}" aria-label="${['Rẽ trái', 'Đi thẳng', 'Rẽ phải'][n]}">${icon(ARROW[x])}</button>`).join(''), 'ways'); showAsk(who, text); arrows(); keys = ['l', 'f', 'r']; solution = d;
      await answer((x) => x === d, { fee: COST.wrongWay, onWrong: async (x) => { mode = 'busy'; setPad(''); await step(x, { pair: 'pho', flip: i !== 1, from: 1.3, to: 1.36, dur: 30, fade: 700, blur: true }); await reply('Đi nhầm rồi', book.lost); scene(here); showAsk(who, text); arrows(); mode = 'ask'; } });
      setPad(''); if (whole && i < 2) { ask.classList.remove('seen', 'told'); hush(); } await wait(whole ? 0.7 : 1.4); hideAsk(); await pay(COST.walk); await step(d, i < 2 ? { ...here, flip: !i, from: 1.1, to: 1.22 } : { pair: 'pho', from: 1.2, to: 1.26, dur: 40, fade: 700 });
    } solution = null;
  }

  // 2. Mua quà: nhớ xem 小雨 cần gì, chọn hàng, mặc cả rồi trả tiền
  async function market() {
    hud.hidden = false; setPurse(); const stalls = shuffled([want, pick(Object.keys(GIFTS).filter((k) => k !== want)), 'vien']), look = (k) => (k === 'vien' ? { sign: '医院', img: 'shop-vien' } : GIFTS[k]); seen(stalls.map((k) => look(k).img));
    for (;;) {
      scene({ pair: 'pho', from: 1.2, to: 1.26, dur: 40, blur: true }); density = 14; await wait(0.4);
      showAsk('Mua quà gì cho 小雨? Nghe lại tin nhắn rồi chọn hàng', book.msg[want], { extra: '<button type="button" class="skip" data-v="skip">Không mua quà, đi luôn</button>' });
      setPad(stalls.map((k) => `<button type="button" data-v="${k}" aria-label="Cửa hàng ${look(k).sign}"><img src="${art(look(k).img)}" alt="" draggable="false"></button>`).join(''), 'shops'); keys = stalls; solution = want;
      const x = await choose(); solution = null; if (x === 'skip') { setPad(''); hideAsk(); return; }
      if (x === 'vien') { slips++; setPad(''); hideAsk(); scene({ src: 'shop-vien', to: 1.08, dur: 20 }); await pay(COST.ask, 0, true); await reply('Bác sĩ', book.notShop); hideAsk(); continue; }
      setPad(''); hideAsk(); if (await haggle(x)) return;
    }
  }
  async function haggle(key) {
    const g = GIFTS[key], t = book.shop, cost = pick(g.cost[level < 3 ? 0 : 1]), unit = level < 3 ? 10 : 1, near = (n) => Math.max(unit, Math.round(n / unit) * unit), low = near(cost * 0.62), map = (p, q = p) => ({ N: g.n, P: money(p), Q: money(q) });
    let price = cost, asked = false, cuts = 0; const used = new Set(); density = 6; scene(key === 'bao' ? { pair: 'quay', fx: 0.8, to: 1.06, dur: 30 } : { src: g.img, to: 1.08, dur: 30, fy: 0.6 }); await pay(COST.enter); await wait(0.5); let now = t.hello;
    for (;;) {
      const can = asked ? [['cheap', 'Xin bớt'], ['plea', 'Kể khổ'], ['offer', `Trả giá ${low} tệ`]].filter(([k]) => !used.has(k)) : [['ask', 'Hỏi giá']];
      showAsk('Người bán', now); options([...can.map(([k, n]) => [k, n, `${COST.talk} phút`]), ...(asked ? [['buy', 'Mua luôn', 'Theo giá vừa nghe', true]] : []), ['leave', 'Đi hàng khác', '']], 'menu two'); keys = can.map(([k]) => k); solution = price;
      const k = await choose(); solution = null; setPad(''); hideAsk(); if (k === 'leave') return false;
      if (k === 'buy' && purse < price) { showAsk('Không đủ tiền', null, { need: `Giá ${price} tệ mà bạn chỉ còn ${purse} tệ. Mặc cả thêm hoặc đi hàng khác.` }); await wait(2.8); continue; }
      await compose(t[k], map(k === 'offer' ? low : price), { who: 'Nói với người bán', huh: t.huh, noise: k === 'offer' ? shuffled([low + 10, low + 5, Math.max(5, low - 10)]).slice(0, 2).map((n) => money(n)[0]) : [] }); hideAsk(); if (k !== 'buy') await pay(COST.talk);
      if (k === 'ask') { asked = true; now = fill(t.price, map(price, price + 30)); }
      else if (k === 'offer') { if (cuts) { used.add(k); price = low; points += 60; now = fill(t.offerOk, map(price)); } else now = t.offerNo; }
      else if (k === 'buy') { await checkout(price, fill(t.bill, map(price))); gift = key; purse -= price; setPurse(); note(`−${price} tệ, có quà ${g.vn}`); sfx.play('door'); await wait(1.6); return true; }
      else { const was = price; used.add(k); cuts++; price = near(price * (k === 'cheap' ? 0.85 : 0.88)); points += 30; now = fill(t[`${k}Ok`], map(price, was)); }
    }
  }
  async function checkout(price, bill) {
    showAsk('Trả tiền', bill, { extra: '<p class="back" hidden></p>' }); let given = []; keys = []; solution = price; const sum = () => given.reduce((a, b) => a + b, 0);
    const draw = () => { if (!pad.querySelector('.sum')) return; pad.querySelector('.sum').textContent = `${sum()} 块`; pad.querySelector('.hand').innerHTML = given.map((g) => `<i class="n${g}">${g}</i>`).join('') || '<em>Chạm vào tiền để đưa</em>'; pad.querySelectorAll('.acts button').forEach((b) => { b.disabled = !given.length; }); pad.querySelectorAll('[data-n]').forEach((b) => { b.disabled = sum() + +b.dataset.n > purse || given.length > 13; }); };
    setPad(`<div class="tray"><div class="hand"></div><strong class="sum"></strong></div><div class="notes">${[100, 50, 20, 10, 5, 1].map((n) => `<button type="button" data-n="${n}" class="n${n}"><b>${n}</b><small>块</small></button>`).join('')}</div><div class="acts"><button type="button" class="ghost" data-t="back">Bớt</button><button type="button" class="gold" data-t="pay">Đưa tiền</button></div>`, 'pay'); draw();
    const done = answer((x) => x === price, { onWrong: (x) => { const t = x < price ? book.shop.few : book.shop.many, p = ask.querySelector('.back'); p.hidden = false; p.textContent = `${t[0]} ${t[2]}`; say(t[0]); given = []; draw(); } });
    tap = (el) => { if (mode !== 'ask') return; if (el.dataset.n) { given.push(+el.dataset.n); sfx.play('tick'); draw(); } else if (el.dataset.t === 'back') { given.pop(); draw(); } else if (el.dataset.t === 'pay') onPick(sum()); };
    await done; solution = null; setPad(''); await wait(1.4); hideAsk();
  }

  // 3. Cổng Cố Cung: mua vé, trả lời bác bảo vệ
  async function gate() {
    seen([`canh-${v()}`, `nguoi-${v()}`]); hideAsk(); sfx.play('gong'); await sight('gugong', 'Tới cổng soát vé'); hud.hidden = false; setPurse(); density = 14; scene({ pair: 'canh', to: 1.07, dur: 40 }); await wait(0.9);
    await reply('Bác bảo vệ', book.ticket); if (purse < TICKET) { fail('money'); await stopped(); } await pay(COST.ask, TICKET); hideAsk(); const [q, a] = pick(book.guard); await compose(a, null, { who: 'Bác bảo vệ hỏi', listen: q }); await pay(COST.talk); await reply('Bác bảo vệ', ['请进！', 'Qǐng jìn!', 'Mời vào!'], 1.5); hideAsk();
  }

  // 4. Tìm 小雨: hỏi manh mối, mỗi câu tốn 10 phút, rồi nhận ra đúng người trong tám người
  async function find() {
    await sight('taihe', 'Tìm 小雨'); hud.hidden = false; setPurse(); density = 14; const who = CROWD[target], other = (o, k) => pick(Object.keys(o).filter((x) => x !== k)), heard = [], NAME = { color: 'Màu áo', item: 'Cầm gì', hat: 'Có mũ không', row: 'Đứng ở đâu' }, CHIP = { color: 'Áo', item: 'Đồ cầm', hat: 'Mũ', row: 'Chỗ đứng' };
    const tell = (k) => { const c = book.clue[k]; if (k === 'hat') return c[who.hat ? 1 : 2]; if (k === 'row') return c[who.row === 'front' ? 1 : 2]; return fill(c[1], { C: COLOR[who.color], D: COLOR[other(COLOR, who.color)], I: ITEM[who.item], J: ITEM[other(ITEM, who.item)] }); };
    const chips = () => (heard.length ? `<div class="chips">${heard.map(([k, t]) => `<button type="button" data-say="${esc(t[0])}">${icon(EAR)}${CHIP[k]}</button>`).join('')}</div>` : ''); let last = null;
    const inquire = async () => {
      scene({ pair: 'canh', to: 1.07, dur: 40 }); await wait(0.3);
      for (;;) {
        const left = Object.keys(NAME).filter((k) => !heard.some((h) => h[0] === k)); if (!last) showAsk('Hỏi bác bảo vệ về 小雨', null, { need: 'Trong sân có tám người. Hỏi vài câu rồi hãy đi tìm.' }); else showAsk('Bác bảo vệ', last, { extra: chips() });
        options([...left.map((k) => [k, NAME[k], `${COST.ask} phút`]), ['go', 'Đi tìm 小雨', heard.length ? '' : 'Chưa có manh mối nào', true]], 'menu two'); keys = left; const k = await choose(); setPad(''); hideAsk(); if (k === 'go') return;
        await compose(book.clue[k][0], null, { who: 'Hỏi bác bảo vệ' }); hideAsk(); await pay(COST.ask); last = tell(k); heard.push([k, last]);
      }
    };
    await inquire(); let p = null, wrong = new Set();
    const place = () => { if (!p) return; const o = SPOTS[v()]; p.querySelectorAll('.spot').forEach((b) => { const [l, t, r, bt] = o[b.dataset.v]; Object.assign(b.style, { left: `${l * 100}%`, top: `${t * 100}%`, width: `${(r - l) * 100}%`, height: `${(bt - t) * 100}%` }); }); };
    const crowd = async () => { p = scene({ pair: 'nguoi', to: 1 }); p.insertAdjacentHTML('beforeend', CROWD.map((q, i) => i).sort((a) => (CROWD[a].row === 'back' ? -1 : 1)).map((i) => `<button type="button" class="spot man${wrong.has(i) ? ' bad' : ''}" data-v="${i}" aria-label="Người số ${i + 1}"></button>`).join('')); place(); await wait(0.6); };
    const lookUp = (need) => { showAsk('Ai là 小雨?', null, { need, extra: chips() }); options(heard.length < 4 ? [['more', 'Hỏi thêm', '']] : [], 'menu tip'); }; window.addEventListener('resize', place); cleanup = () => window.removeEventListener('resize', place);
    await crowd(); lookUp('Chạm vào người đúng.');
    for (;;) {
      keys = CROWD.map((q, i) => String(i)); solution = String(target); const x = await choose(); if (x === 'more') { setPad(''); hideAsk(); await inquire(); await crowd(); lookUp('Chạm vào người đúng.'); continue; }
      say('你是小雨吗？'); const b = p.querySelector(`[data-v="${x}"]`); if (+x === target) { b.classList.add('good'); break; }
      wrong.add(+x); b.classList.add('bad'); slips++; sfx.play('crash', { v: 0.4 }); await pay(COST.mistaken, 0, true); await wait(0.9); say(book.notMe[0]); lookUp(`${esc(book.notMe[0])}<em>${esc(book.notMe[2])}</em>`); ask.classList.add('no');
    }
    solution = null; stage_ = 'met'; points += 200; sfx.play('right'); setPad(''); hideAsk(); await wait(0.6); p.querySelectorAll('.spot').forEach((b) => b.remove()); closeUp(p); await wait(1.4);
    await reply('小雨', book.meet); if (gift) { await reply('小雨', gift === want ? book.good : book.bad); if (gift === want) points += 200; } hideAsk(); await compose(book.end, null, { who: 'Trả lời 小雨' }); hideAsk(); sfx.play('door'); flash(); await wait(0.8);
  }
  // Máy quay tiến lại gần một người trong đám đông, không để hở mép ảnh
  function closeUp(p) {
    const [l, t, r, b] = SPOTS[v()][target], w = root.clientWidth, h = root.clientHeight, bw = p.offsetWidth, bh = p.offsetHeight, k = tall ? 2.5 : 2.1, cx = (l + r) / 2, cy = t + (b - t) * 0.42, clamp = (x, a, z) => Math.max(a, Math.min(z, x));
    const X = clamp(w / 2, w - (1 - cx) * bw * k, cx * bw * k), Y = clamp(h * 0.56, h - (1 - cy) * bh * k, cy * bh * k); p.style.transformOrigin = `${cx * 100}% ${cy * 100}%`;
    anim(p, [{ transform: 'none' }, { transform: `translate(${X - p.offsetLeft - cx * bw}px, ${Y - p.offsetTop - cy * bh}px) scale(${k})` }], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' });
  }

  /* Bốn chặng nối nhau; đầu mỗi chặng lưu lại để hỏng thì chơi tiếp từ đó */
  const STAGES = { street, shop: market, gate, find }; let cleanup = null, stages = STAGES, extra = {};
  /* Những thứ khung chung cho các chặng ở tệp riêng dùng */
  const g = { get mode() { return mode; }, set keys(v) { keys = v; }, set solution(v) { solution = v; }, get extra() { return extra; } };
  const kit = {
    g, book, compose, reply, showAsk, hideAsk, setPad, pay, answer, wait, scene, sight, checkout, flash, say, hear, sfx, pad, choose, options, note,
    pick: (v) => onPick && onPick(v), tap: (fn, first) => { tap = fn; tap.first = first; }, density: (n) => { density = n; }, play: () => { hud.hidden = false; setPurse(); density = 0; },
    preload: (list) => seen(list.map((n) => `${n}-${v()}`)), load: seen, art, later, loop: (fn) => { tick = fn; }, img: (n) => { const i = new Image(); i.src = art(n); return i; }, clean: (fn) => { if (cleanup) cleanup(); cleanup = fn; }, also: (fn) => { const old = cleanup; cleanup = () => { if (old) old(); fn(); }; }, met: () => { stage_ = 'met'; points += 200; setPurse(); },
    // Đặt vùng chạm lên cảnh, giữ đúng chỗ khi xoay máy
    spots(p, map, ids, cls, label) {
      p.insertAdjacentHTML('beforeend', ids.map((k) => `<button type="button" class="spot ${cls}" data-v="${k}" aria-label="${label ? label(k) : `Số ${+k + 1}`}">${label ? '<em></em>' : ''}</button>`).join(''));
      const put = () => p.querySelectorAll('.spot').forEach((b) => { const [l, t, r, bt] = map[v()][b.dataset.v]; Object.assign(b.style, { left: `${l * 100}%`, top: `${t * 100}%`, width: `${(r - l) * 100}%`, height: `${(bt - t) * 100}%` }); });
      put(); if (cleanup) cleanup(); window.addEventListener('resize', put); cleanup = () => window.removeEventListener('resize', put);
    },
    // Ảnh nhỏ vừa chụp: cắt đúng vùng của món đồ trên cảnh
    snap(p, map, id) { const [l, t, r, b] = map[v()][id], w = r - l, h = b - t; return `<i style="background-image:url(${p.firstChild.src});background-size:${100 / w}% ${100 / h}%;background-position:${l / (1 - w) * 100}% ${t / (1 - h) * 100}%"></i>`; },
  };
  async function travel(from) {
    const names = Object.keys(stages); for (const n of names.slice(names.indexOf(from))) { stage_ = n; saved = { stage: n, clock, purse, points, slips, gift, extra: { ...extra }, missed: missed.slice() }; await stages[n](); } finish();
  }
  async function journey(kind) {
    const q = city.rides[kind], far = here !== 'beijing'; clock = q.at; purse = PURSE - q.cost; points = slips = 0; missed = []; gift = null; extra = {}; want = pick(Object.keys(GIFTS)); target = Math.floor(Math.random() * CROWD.length); stage_ = 'trip';
    closePanel(); sfx.startMusic(); mode = 'busy'; mod = null; stages = STAGES;
    if (far) { try { mod = (await import(new URL(city.file, import.meta.url).href + VER)).CITY; } catch (e) { reset(); $('.start em').textContent = 'Chưa tải được chặng này, kiểm tra mạng rồi thử lại.'; return; } if (dead) return; stages = mod.stages(kit, level); }
    seen(far ? [here] : ['beijing', `pho-${v()}`]); await ride(kind); await neighbour(kind); await sight(here, far ? 'Bắt đầu' : 'Nghe tin nhắn của 小雨');
    hud.hidden = false; setPurse(); scene(far ? { src: here, blur: true, to: 1.05 } : { pair: 'pho', to: 1.05, blur: true }); if (far) showAsk('小雨', mod.hello[level] || mod.hello[1]); else showAsk('小雨 nhắn thoại cho bạn', book.msg[want]);
    const list = far ? mod.brief : ['小雨 là bạn qua mạng, hai người chưa gặp mặt bao giờ.', `Tới Cố Cung trước ${clockText(city.close)}, vé vào cửa ${TICKET} tệ.`, 'Nghe xem 小雨 đang cần gì để mua quà.', 'Nói sai, đi nhầm hay tra nghĩa đều mất giờ.'];
    setPad(`<ul>${list.map((t) => `<li>${t}</li>`).join('')}</ul><button type="button" class="gold" data-v="go">Lên đường</button>`, 'brief'); keys = ['go']; await choose(); setPad(''); hideAsk(); travel(Object.keys(stages)[0]);
  }
  function fail(why) {
    const bye = mod ? mod.text(level).late : book.late; run++; timers.clear(); hush(); sfx.stopMusic(); mode = 'end'; onPick = tap = null; solution = null; if (cleanup) { cleanup(); cleanup = null; } hideAsk(); setPad(''); hud.hidden = true; if (plate) plate.classList.add('soft'); sfx.play('crash', { v: 0.6 }); window.dispatchEvent(new CustomEvent('hsk:game-end')); if (why === 'time') say(bye[0]);
    panel(`<div class="box end"><h2>${why === 'time' ? (mod ? city.fail || 'Lỡ tàu mất rồi' : 'Trễ mất rồi') : 'Hết tiền rồi'}</h2>${why === 'time' ? `<button type="button" class="line" data-say="${esc(bye[0])}"><i class="ear">${icon(EAR)}</i><span class="txt">${words(bye)}</span></button>` : `<p>Vé vào cửa ${TICKET} tệ mà bạn chỉ còn ${purse} tệ. Lần tới mặc cả kỹ hơn hoặc đi bộ thay taxi nhé.</p>`}${missList()}<div class="row"><button type="button" class="ghost" data-a="again">Đi lại từ đầu</button><button type="button" class="gold" data-a="retry">Thử lại chặng này</button></div><button type="button" class="ghost" data-a="exit">Thoát</button></div>`, 'dim');
  }
  function retry() {
    // Chặng trước đã tiêu quá tay thì cho lại đủ giờ và tiền để còn đi tiếp được
const { late, need } = city, s = saved; run++; timers.clear(); closePanel(); sfx.startMusic();
    clock = Math.min(s.clock, late[s.stage]); purse = Math.max(s.purse, need[s.stage]); ({ points, slips, gift } = s); extra = { ...s.extra }; missed = s.missed.slice(); travel(s.stage);
  }
  const missList = () => { const list = missed.filter((w, i) => missed.findIndex((x) => x[0] === w[0]) === i); return list.length ? `<div class="miss"><small>Câu cần ôn lại</small>${list.slice(0, 5).map((w) => `<button type="button" data-say="${esc(w[0])}"><b>${esc(w[0])}</b><span>${esc(w[2])}</span></button>`).join('')}</div>` : ''; };

  /* ---------- Bưu thiếp và kết quả ---------- */
  async function postcard() {
    const [han, sub, pic] = city.card, im = new Image(); im.crossOrigin = 'anonymous'; im.src = `${art(pic)}${VER ? '&' : '?'}c=1`; await im.decode();
    const W = 1200, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, W, H); const [l, t, r, b] = mod ? [0, 0, 1, 1] : SPOTS.n[target], ch = Math.min(im.height, (b - t) * im.height * 1.75), cw = ch * 1120 / 610, cut = (a, m, z) => Math.max(0, Math.min(z - m, a - m / 2)), k = Math.min(1, im.width / cw); x.drawImage(im, cut((l + r) / 2 * im.width, cw * k, im.width), cut((t + b) / 2 * im.height, ch * k, im.height), cw * k, ch * k, 40, 40, 1120, 610);
    x.fillStyle = '#2a1a16'; x.font = `700 60px ${HAN}`; x.fillText(han, 44, 738); x.font = '600 26px Inter, "Be Vietnam Pro", system-ui, sans-serif'; x.fillStyle = '#7a6458'; x.fillText(sub, 384, 714); x.fillText(`${new Date().toLocaleDateString('vi-VN')}  ·  qiuhonghsk.web.app`, 384, 750);
    x.translate(1062, 672); x.rotate(-0.16); x.globalAlpha = 0.92; x.strokeStyle = x.fillStyle = '#b8241b'; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 74, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = `800 54px ${HAN}`; x.fillText(STOPS[IDS.indexOf(here)].cn, 0, 8); x.font = `700 23px ${HAN}`; x.fillText('到此一游', 0, 42); x.fillText('★', 0, -44);
    return c.toDataURL('image/jpeg', 0.9);
  }
  async function finish() {
    mode = 'end'; const id = run, first = !bestOf(here), goals = [[city.goal, true], [city.extra, mod ? !!extra.right : gift === want], ['Sai không quá 2 lần', slips <= 2]], stars = goals.filter((g) => g[1]).length, score = points + (city.close - clock) * 3 + purse; let url = '', best = 0; try { url = await postcard(); } catch (e) { /* trình duyệt chặn đọc ảnh: vẫn cho xem ảnh gốc */ } if (id !== run || dead) return;
    try { best = +localStorage.getItem(city.key) || 0; if (score > best) localStorage.setItem(city.key, score); } catch (e) { /* không lưu được thì thôi */ }
    const next = nextStop(); window.dispatchEvent(new CustomEvent('hsk:game-end')); sfx.play('win'); flash(); hud.hidden = true; plate.classList.add('soft');
    panel(`<div class="box end"><img src="${url || art(city.card[2])}" alt="Bưu thiếp ${STOPS[IDS.indexOf(here)].vn}"><h2>${city.won}</h2><div class="stars" aria-label="${stars} trên 3 sao">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < stars ? 'on' : ''}"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>`).join('')}</div>
      <ul class="goals">${goals.map(([g, ok]) => `<li class="${ok ? 'on' : ''}">${g}</li>`).join('')}</ul><p>${score} điểm${best && score > best ? ', kỷ lục mới!' : ''}. Còn ${city.close - clock} phút và ${purse} tệ.</p>${missList()}
      ${url && window.top === window ? `<a class="save" href="${url}" download="${city.card[3]}.jpg">Tải bưu thiếp</a>` : ''}<div class="row"><button type="button" class="ghost" data-a="${next ? 'again' : 'exit'}">${next ? 'Đi lại' : 'Thoát'}</button>${next ? `<button type="button" class="gold" data-a="next">${first ? 'Mở chặng' : 'Tới'} ${STOPS[IDS.indexOf(next)].vn}</button>` : '<button type="button" class="gold" data-a="again">Đi lại</button>'}</div></div>`, 'dim'); sfx.stopMusic();
  }

  /* ---------- Điều khiển ---------- */
  function reset() {
    run++; timers.clear(); closePanel(); hush(); sfx.stopMusic(); if (trip) { trip.box.remove(); trip = null; } nextCard = onPick = tap = solution = null; missed = []; keys = []; stage_ = ''; mod = null; if (cleanup) { cleanup(); cleanup = null; } bars(false); hideAsk(); setPad(''); home();
  }
  root.addEventListener('click', (e) => {
    const s = e.target.closest('[data-say]'); if (s) { sfx.voice(s.dataset.say); speak(s.dataset.say); return; }
    const c = e.target.closest('[data-city]'); if (c) { visit(c.dataset.city); return; } const b = e.target.closest('button'); if (!b) return; const { a, t, v } = b.dataset;
    if (a === 'exit') exit(); else if (a === 'pause') setPause(true); else if (a === 'resume') setPause(false); else if (a === 'again') reset(); else if (a === 'retry') retry(); else if (a === 'next') { here = nextStop(); city = CITIES[here]; reset(); }
    else if (a === 'music') { sfx.toggleMusic(); b.textContent = `Nhạc nền: ${sfx.musicOn ? 'Bật' : 'Tắt'}`; } else if (a === 'mute') { if (sfx.toggleMute()) hush(); muteIcon(); b.blur(); }
    else if (b.dataset.ride) journey(b.dataset.ride); else if (t === 'next') { if (nextCard) nextCard(); } else if (t === 'skip') endTrip(); else if (t === 'hear') hear(); else if (t === 'peek') { ask.classList.add('seen'); ask.scrollTop = 0; } else if (t === 'told') { if (mode === 'ask' && spend(COST.peek)) { ask.classList.add('told'); ask.scrollTop = 0; } }
    else if (tap && tap.first) tap(b); else if (v && onPick) onPick(v); else if (tap) tap(b);
  });
  let from = null; root.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  root.addEventListener('pointerup', (e) => { if (!from || !pad.classList.contains('ways') || !onPick) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return; if (Math.abs(dx) > Math.abs(dy)) onPick(dx < 0 ? 'l' : 'r'); else if (dy < 0) onPick('f'); });
  function onKey(e) {
    if (mode === 'map' && (e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.city) { visit(e.target.dataset.city); e.preventDefault(); return; }
    if (e.key === 'Escape' || e.key === 'p') { setPause(!paused); e.preventDefault(); return; } if (paused || mode !== 'ask' || !onPick) return;
    if (e.key === ' ' && line && !e.target.closest('button')) { hear(); e.preventDefault(); return; }
    const v = pad.classList.contains('ways') ? { ArrowLeft: 'l', ArrowUp: 'f', ArrowRight: 'r' }[e.key] : keys[+e.key - 1]; if (v) { onPick(v); e.preventDefault(); }
  }
  window.addEventListener('keydown', onKey); window.addEventListener('hashchange', destroy); window.addEventListener('resize', fit); document.addEventListener('visibilitychange', onVis);
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - prev) / 1000 || 0); prev = now; if (paused) return; time += dt; sfx.pump();
    timers.forEach((q) => { if (time >= q.at && timers.delete(q)) q.fn(); }); if (trip) drive(dt); if (tick) tick(dt); drawAir(dt);
  }
  sfx.season = 2; muteIcon(); reset(); raf = requestAnimationFrame(frame);
  return { destroy, debug: { get state() { return { mode, trip: !!trip, stage: stage_, clock, purse, points, slips, gift, want, target, line, keys, solution, here, extra }; }, set clock(x) { clock = x; setPurse(); }, set purse(x) { purse = x; setPurse(); }, pick: (v) => onPick && onPick(v) } };
}
