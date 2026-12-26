/* Du lịch Trung Quốc (Three.js/WebGL): thư sinh đi qua từng thành phố, mỗi nơi là một chặng ngắn gồm
   nghe chỉ đường, đọc biển hiệu, trả tiền, trả lời người bản xứ và chụp ảnh. Bản thử: chặng Bắc Kinh, HSK 1. */
import * as T from '../assets/vendor/three-games.min.js';
import { buildScholar } from './scholar.js';
import { at, ball, box, cyl } from './vietnam.js';
import { FONT, clouds, gate, ginkgo, greatWall, ground, hall, huabiao, hutong, kit, materials, prop, shop, sky } from './china.js';
import { rides } from './ride3d.js';
import { Particles, createShell, damp, esc, lambert, pick, rand, shuffled } from './shell.js';

const PI = Math.PI, S = 26, WAY = 4.8;
const PASS_KEY = 'hsk_travel_v1';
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
  beijing: { cn: '北京', py: 'Běijīng', vn: 'Bắc Kinh', line: ['北京很大，人也很多。', 'Běijīng hěn dà, rén yě hěn duō.', 'Bắc Kinh rất lớn, người cũng rất đông.'], info: 'Thủ đô của Trung Quốc. Trong ảnh là Thiên Đàn, khởi dựng năm 1420, nơi vua tế trời cầu được mùa.' },
  gugong: { cn: '故宫', py: 'Gùgōng', vn: 'Cố Cung', line: ['这是故宫，里面很大。', 'Zhè shì Gùgōng, lǐmiàn hěn dà.', 'Đây là Cố Cung, bên trong rất rộng.'], info: 'Còn gọi là Tử Cấm Thành, xây xong năm 1420. Có 24 đời vua nhà Minh và nhà Thanh từng sống ở đây.' },
  taihe: { cn: '太和殿', py: 'Tàihé Diàn', vn: 'Điện Thái Hòa', line: ['太和殿真漂亮！', 'Tàihé Diàn zhēn piàoliang!', 'Điện Thái Hòa đẹp thật!'], info: 'Điện lớn nhất Cố Cung, đứng trên ba tầng nền đá trắng. Đây là nơi vua lên ngôi và làm đại lễ.' },
  changcheng: { cn: '长城', py: 'Chángchéng', vn: 'Vạn Lý Trường Thành', line: ['明天我想去长城。', 'Míngtiān wǒ xiǎng qù Chángchéng.', 'Ngày mai tôi muốn đi Trường Thành.'], info: 'Nhìn thấy từ xa phía sau điện. Tính cả các đời, tường dài hơn 21.000 km. Người Trung Quốc có câu “Chưa đến Trường Thành chưa phải hảo hán”.' },
};
/* Ảnh thật từ Wikimedia Commons, giấy phép cho dùng lại; bắt buộc ghi người chụp và giấy phép */
const PHOTOS = {};
const photo = (k, i) => new URL(`../assets/games/travel/${k}-${i + 1}.webp`, import.meta.url).href;
const album = (k, vn) => `<div class="pics" tabindex="0" aria-label="Ảnh ${esc(vn)}, vuốt để xem tiếp">${PHOTOS[k].map(([by, lic, page, url], i) => `<figure><img src="${photo(k, i)}" alt="${esc(vn)}, ảnh ${i + 1}" width="960" height="640"><figcaption>${i + 1}/${PHOTOS[k].length} · Ảnh: <a href="${page}" target="_blank" rel="noopener">${esc(by)}</a>, <a href="${url}" target="_blank" rel="noopener">${lic}</a></figcaption></figure>`).join('')}</div><div class="dots">${PHOTOS[k].map((_, i) => `<button type="button" data-pic="${i}" aria-label="Ảnh ${i + 1}"${i ? '' : ' class="on"'}></button>`).join('')}</div>`;
/* Câu do web tự viết, dùng từ HSK 1 cộng vài từ đi đường được dạy trước khi xuất phát. */
const NEW = [['往前走', 'wǎng qián zǒu', 'đi thẳng'], ['往左走', 'wǎng zuǒ zǒu', 'rẽ trái'], ['往右走', 'wǎng yòu zǒu', 'rẽ phải'], ['故宫', 'Gùgōng', 'Cố Cung']];
const TURN = {
  f: [['去故宫吗？请往前走。', 'Qù Gùgōng ma? Qǐng wǎng qián zǒu.', 'Đi Cố Cung à? Mời đi thẳng.'], ['你好！故宫在前边，往前走。', 'Nǐ hǎo! Gùgōng zài qiánbian, wǎng qián zǒu.', 'Xin chào! Cố Cung ở phía trước, đi thẳng.']],
  l: [['故宫在那边，请往左走。', 'Gùgōng zài nàbiān, qǐng wǎng zuǒ zǒu.', 'Cố Cung ở đằng kia, mời rẽ trái.'], ['不要往右走，往左走。', 'Bú yào wǎng yòu zǒu, wǎng zuǒ zǒu.', 'Đừng rẽ phải, rẽ trái.']],
  r: [['故宫在那边，请往右走。', 'Gùgōng zài nàbiān, qǐng wǎng yòu zǒu.', 'Cố Cung ở đằng kia, mời rẽ phải.'], ['不要往左走，往右走。', 'Bú yào wǎng zuǒ zǒu, wǎng yòu zǒu.', 'Đừng rẽ trái, rẽ phải.']],
};
const SHOPS = [
  { cn: '茶', py: 'chá', vn: 'trà', bg: '#1f6b4a', ask: 'Đi bộ khát rồi, bạn muốn uống trà.', goods: (k, y, z) => { k.put(lambert(0xf4efe3), ...[-1.2, -0.5, 0.2].map((x) => cyl(0.16, 0.11, 0.24, 10, x, y + 0.12, z))); k.put(lambert(0x8a4b2c), ball(0.36, 0.8, 1, y + 0.3, z), cyl(0.05, 0.08, 0.4, 6, 1.42, y + 0.36, z, 0, 0, -0.9)); } },
  { cn: '书店', py: 'shūdiàn', vn: 'hiệu sách', bg: '#1d4f86', ask: 'Bạn muốn mua một quyển sách.', goods: (k, y, z) => { [0xd8342b, 0x2f9e6b, 0xffc83d, 0x3b86c8, 0xe07b39].forEach((c, i) => k.put(lambert(c), box(0.5, 0.14 + (i % 3) * 0.12, 0.42, -1.4 + i * 0.7, y + 0.1 + (i % 3) * 0.06, z))); } },
  { cn: '饭店', py: 'fàndiàn', vn: 'quán ăn', bg: '#a5281f', ask: 'Đến giờ ăn trưa, bạn đói bụng.', goods: (k, y, z) => { k.put(lambert(0xd9a55c), cyl(0.55, 0.55, 0.3, 16, -0.9, y + 0.15, z), cyl(0.55, 0.55, 0.3, 16, 0.9, y + 0.15, z)); k.put(lambert(0xfff6e6), ...[-0.9, 0.9].flatMap((c) => [[-0.2, -0.12], [0.2, -0.12], [0, 0.2]].map(([a, b]) => ball(0.21, 0.75, c + a, y + 0.38, z + b)))); } },
  { cn: '医院', py: 'yīyuàn', vn: 'bệnh viện', bg: '#2a6f8f', ask: 'Bạn thấy hơi mệt, muốn đi khám bệnh.', goods: (k, y, z) => { k.put(lambert(0xffffff), box(1, 0.7, 0.4, 0, y + 0.35, z)); k.put(lambert(0xe03a2e), box(0.16, 0.46, 0.04, 0, y + 0.35, z + 0.22), box(0.46, 0.16, 0.04, 0, y + 0.35, z + 0.22)); } },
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

const readPass = () => { try { return JSON.parse(localStorage.getItem(PASS_KEY)) || {}; } catch (e) { return {}; } };

/* Bản đồ hành trình vẽ cách điệu: chỉ có đường đi và danh thắng, không vẽ đường biên giới.
   ride: đang đi thì chỉ hiện chặng Hà Nội, Bắc Kinh và con tàu chạy dọc đường. */
const TRAIN = '<path d="M-15 6V-3q0-5 5-5H4Q12-8 16 2q1 4-3 4z"/><path d="M-10-4H-5V0h-5zM-2-4H3V0h-5zM7-4q3 1 5 4H7z" class="w"/><path d="M-15 9.500h30" class="r"/>';
const PLANE = '<path d="M17 0q-2-3-7-3H4L-4-13h-4l4 10h-7l-4-5h-3l2 8-2 8h3l4-5h7l-4 10h4L4 3h6q5 0 7-3z"/>';
function mapSvg(ride) {
  const pass = readPass();
  const art = [
    '<path d="M-22 10h44M-18 10V0h36v10M-24 0h48l-6-7h-36zM-15-7v-6h30v6M-21-13h42l-7-8h-28z"/>', '<path d="M-24 10V-6h6v-4h6v4h6v-4h12v4h6v-4h6v4h6v16zM-5 10V2a5 5 0 0 1 10 0v8"/>',
    '<circle cx="0" cy="-4" r="14"/><circle cx="-11" cy="-16" r="5"/><circle cx="11" cy="-16" r="5"/><path d="M-7-6l3 4M7-6l-3 4M-3 4h6"/>', '<path d="M-26 10c2-20 6-28 10-28s8 10 9 28M-8 10c2-26 7-34 12-34s9 14 11 34M12 10c2-14 5-18 8-18s5 8 6 18"/>',
    '<path d="M0 10V-24M-5-2a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-6 10L0-2l6 12M-24 10v-12h9v12M14 10v-18h9v18"/>', '<path d="M-20 10V-4l6-8 6 8v14M8 10V-4l6-8 6 8v14M-8 10v-20l8-12 8 12v20zM-22 10h44"/>',
  ];
  return `<svg viewBox="0 0 360 470" role="img" aria-label="${ride ? 'Đường từ Hà Nội đến Bắc Kinh' : 'Hành trình sáu thành phố'}">
    <g class="hill"><path d="M-600 190H0q40-46 84-10t92-14 96 8 88-20H960V900H-600z"/><path d="M-600 330H0q60-40 120-6t130-10 110-6H960V900H-600z"/></g>
    <g class="cl"><path d="M20 62q4-16 20-12 8-14 24-4 16-2 14 14 0 6-8 6H28q-8 0-8-4z"/><path d="M286 156q4-14 18-10 8-12 20-4 14 0 12 12 0 6-8 6h-34q-8 0-8-4z"/></g>
    ${ride ? `<path class="route" d="${RIDES[ride].path}"/><path class="gone" d="${RIDES[ride].path}"/>` : `<path class="route" d="M${[HOME, ...STOPS.map((p) => p.at)].map((p) => p.join(' ')).join('L')}"/>`}
    <g class="home" transform="translate(${HOME})"><circle r="11"/><circle r="4"/><text y="30">Hà Nội</text></g>
    ${STOPS.map(({ cn, vn, at: a }, i) => ride && i ? '' : `<g class="${i ? 'lock' : 'open'}" transform="translate(${a})"><circle r="31"/><g class="art" transform="translate(0 5) scale(.78)">${art[i]}</g><text y="48" class="cn">${cn}</text><text y="64">${vn}</text>${pass.beijing && !i && !ride ? '<g class="seal" transform="translate(27 -24) rotate(14)"><rect x="-13" y="-13" width="26" height="26" rx="5"/><text y="6">到</text></g>' : ''}</g>`).join('')}
    ${ride ? `<g class="mover"><circle r="21"/><g>${ride === 'train' ? TRAIN : PLANE}</g></g>` : ''}</svg>`;
}
const mapHtml = () => `<div class="tour-map"><h2>Du lịch Trung Quốc</h2>${mapSvg()}</div>
    <p class="tour-q">Từ Hà Nội đến Bắc Kinh, bạn đi bằng gì?</p>
    <div class="tour-ride">${Object.entries(RIDES).map(([k, q]) => `<button type="button" data-t="ride" data-ride="${k}"><svg viewBox="-20 -16 40 30">${k === 'train' ? TRAIN : PLANE}</svg><b>${q.name}</b><span>${q.label}</span></button>`).join('')}</div>
    <p class="tour-note">Bản thử mới có chặng Bắc Kinh, năm chặng sau chưa mở. <button type="button" data-a="exit">Thoát</button></p>`;
const sightHtml = (k, next) => { const q = SIGHTS[k]; return `<div class="tour-sight"><div class="pic">${album(k, q.vn)}</div>
    <h2><b>${q.cn}</b><span>${esc(q.py)}<br>${esc(q.vn)}</span></h2>
    <button type="button" class="say" data-say="${q.line[0]}">${icon(EAR)}<span><b>${q.line[0]}</b><i>${esc(q.line[1])}</i><em>${esc(q.line[2])}</em></span></button>
    <p>${esc(q.info)}</p></div><div class="g3-row"><button type="button" class="g3-btn pri" data-t="next">${next}</button></div>`; };
const learnHtml = () => `<h2>Trước khi lên đường</h2><p>Bốn cụm từ sẽ nghe trên phố. Bấm để nghe thử.</p>
  <div class="tour-words">${NEW.map(([c, p, v]) => `<button type="button" data-say="${c}"><b>${c}</b><i>${esc(p)}</i><span>${v}</span>${icon(EAR)}</button>`).join('')}</div>
  <div class="g3-row"><button type="button" class="g3-btn pri" data-t="next">Xuất phát</button></div>`;

/* Người bản xứ: cùng thân với thư sinh, đổi màu áo và thêm mũ */
function buildPerson(gltf, { shirt, pants, hat, apron }) {
  const root = T.cloneSkinned(gltf.scene), C = { Hair: 0x201a1c, Skin: 0xf3c094, UnderShirt: shirt, Shirt: shirt, Pants: pants, Boots: 0x2a2526, Detail: shirt, Eye: 0x201a20, Pupil: 0x201a20, White: 0xffffff };
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = lambert(C[o.material.name] || shirt); } });
  root.updateMatrixWorld(true);
  const wear = (bone, geo, mat) => { const o = new T.Mesh(geo, mat); o.castShadow = true; root.add(o); o.updateMatrixWorld(true); root.getObjectByName(bone).attach(o); };
  if (hat) { const m = lambert(hat); wear('Head', cyl(0.56, 0.52, 0.34, 18, 0, 2.62, 0), m); wear('Head', at(new T.CylinderGeometry(0.66, 0.6, 0.08, 18), 0, 2.76, 0), m); wear('Head', box(0.2, 0.2, 0.06, 0, 2.62, 0.53), lambert(0xffd34d)); }
  if (apron) wear('Torso', box(0.62, 0.85, 0.05, 0, 0.98, 0.37), lambert(apron));
  const mixer = new T.AnimationMixer(root); mixer.clipAction(gltf.animations.find((a) => a.name === 'Idle')).play();
  return { root, mixer };
}

export function startTravel3D({ pool = [], speak, onExit }) {
  return createShell({
    theme: 'g3-tour', loadingText: 'Đang xếp hành lý…', bestKey: 'hsk_travel_best_v1', models: ['scholar'],
    labels: { win: '', lose: '', again: 'Đi lại' }, speak, onExit, run,
  });

  function run(sh, assets) {
    const { root, $, sfx, renderer } = sh;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(); scene.fog = new T.Fog(0xd8e6ea, 70, 330);
    const camera = new T.PerspectiveCamera(50, 1, 0.1, 700);
    scene.add(new T.HemisphereLight(0xfff4e2, 0xa89478, 1.8));
    const sun = new T.DirectionalLight(0xffe2b4, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05;
    scene.add(sun, sun.target);
    const M = materials(), dome = sky(), puffs = clouds(M), fx = new Particles(scene, 260);
    scene.add(dome, puffs, greatWall(M, 0, -205));

    /* ---------- Bản đồ khu phố. flip: lật trái phải để mỗi lần đi một khác ---------- */
    let portrait = root.clientWidth / root.clientHeight < 0.9;
    let town = null, flip = 1, shops = [], props = {}, vendor, guard;
    function buildTown() {
      if (town) { scene.remove(town); town.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
      town = new T.Group(); flip = Math.random() < 0.5 ? -1 : 1; shops = []; props = {};
      const f = flip, X = f * S, k = kit(), { root: floor, flat } = ground(M); town.add(floor);
      flat(150, 130, X / 2, 6, 0, M.pave, 4); flat(78, 62, X, -90, 0.01, M.court, 5); flat(7, 60, X, -90, 0.03, lambert(0xe2dac8), 1);
      // Đường: [x0, z0, x1, z1]; nhà xếp hai bên, tránh lòng đường và quảng trường trước cổng.
      const roads = [[0, 58, 0, -S], [-2 * S, S, 2 * S, S], [-S * f, 0, 2 * S * f, 0], [X, 2 * S, X, -56]], solid = [];
      const clear = (x, z, w, d) => roads.every(([a, b, c, e]) => x + w / 2 < Math.min(a, c) - WAY || x - w / 2 > Math.max(a, c) + WAY || z + d / 2 < Math.min(b, e) - WAY || z - d / 2 > Math.max(b, e) + WAY)
        && !(Math.abs(x - X) < 15 && z < -9.5) && solid.every(([p, q, r, s]) => Math.abs(x - p) > (w + r) / 2 - 0.05 || Math.abs(z - q) > (d + s) / 2 - 0.05);
      let n = 0;
      roads.forEach(([a, b, c, e]) => {
        const vert = a === c, lo = vert ? Math.min(b, e) : Math.min(a, c), hi = vert ? Math.max(b, e) : Math.max(a, c);
        [-1, 1].forEach((side) => { for (let p = lo + 4; p < hi; p += 0.7) {
          const off = side * (WAY + 3.2), x = vert ? a + off : p, z = vert ? p : b + off, w = vert ? 5.6 : 8.2, d = vert ? 8.2 : 5.6;
          if (!clear(x, z, w, d)) continue; solid.push([x, z, w, d]); hutong(k, M, x, z, vert ? -side * PI / 2 : side < 0 ? 0 : PI, n++ % 3); p += 7.6;
        } });
      });
      [[5.6, S + 6], [-5.6, S - 6], [5.4, 6.2], [-5.4, -6.2], [X - 5.6, 6], [X + 5.6, -6]].forEach(([x, z], i) => ginkgo(k, M, x, z, 1, i % 4 === 3));
      // Đèn lồng treo ngang phố
      [[0, 40, 0], [0, 13, 0], [X / 2, 0, 1], [X, -9.5, 0]].forEach(([x, z, h]) => { for (let i = -3; i <= 3; i++) { const o = i * 1.5, y = 6.5 - (1 - (i / 3) ** 2) * 0.8, a = h ? x : x + o, b = h ? z + o : z; k.put(M.lantern, ball(0.34, 0.85, a, y, b)); k.put(M.brass, cyl(0.17, 0.17, 0.1, 8, a, y + 0.3, b), cyl(0.17, 0.17, 0.1, 8, a, y - 0.3, b)); if (i < 3) { const j = i + 1, dy = 6.5 - (1 - (j / 3) ** 2) * 0.8 - y, g = box(1.54, 0.04, 0.04); g.rotateZ(Math.atan2(dy, 1.5)).translate(0, dy / 2, 0); if (h) g.rotateY(-PI / 2); k.put(M.dark, g.translate(h ? x : a + 0.75, y + 0.42, h ? b + 0.75 : z)); } } });
      // Tường đỏ mái vàng quanh Cố Cung
      const wallRun = (x, z, w, d) => { k.put(M.wall, box(w, 5.4, d, x, 2.7, z)); k.put(M.stone, box(w + 0.2, 0.5, d + 0.2, x, 0.25, z)); k.put(M.gold, box(w + 0.7, 0.35, d + 0.7, x, 5.55, z)); k.put(M.ridge, box(Math.max(0.4, w - 0.4), 0.35, Math.max(0.4, d - 0.4), x, 5.88, z)); };
      [-1, 1].forEach((s) => { wallRun(X + s * 27, -56, 24, 1.6); wallRun(X + s * 38.5, -88, 1.6, 64); [-68, -80, -92].forEach((z, i) => ginkgo(k, M, X + s * 24, z, 1.25, i === 1)); });
      [-1, 1].forEach((s) => { ginkgo(k, M, X + s * 12.6, -40, 1.2); huabiao(k, M, X + s * 6.4, -47.5); });
      const G = gate(M); G.position.set(X, 0, -56); const H = hall(M); H.position.set(X, 0, -122); town.add(G, H);

      const good = shuffled(SHOPS).slice(0, 3);
      good.forEach((q, i) => { const o = shop(M, q.cn, q.bg, q.goods); o.rotation.y = -f * PI / 2; town.add(o); shops.push({ ...q, i, root: o, bump: 0 }); });
      layShops();
      // Nhà chắn cuối phố
      [[-2 * S - 2, S, PI / 2], [2 * S + 2, S, -PI / 2], [-S * f - f * 2, 0, f * PI / 2], [2 * S * f + f * 2, 0, -f * PI / 2], [0, -S - 2, 0], [0, 60, PI], [X, 2 * S + 2, PI]].forEach(([x, z, ry], i) => hutong(k, M, x, z, ry, i % 3, 10.4));
      vendor = buildPerson(assets.scholar, { shirt: 0xfaf3e4, pants: 0x3a4a5c, apron: 0xd8342b }); vendor.root.scale.setScalar(0.95); town.add(vendor.root);
      guard = buildPerson(assets.scholar, { shirt: 0x2f5c46, pants: 0x274536, hat: 0x2f5c46 }); guard.root.position.set(X + 2.7, 0, -50); town.add(guard.root);

      // Góc chụp ảnh trong sân điện
      const wood = lambert(0x8a4a26); k.put(wood, box(4.6, 0.16, 1.7, X, 1.5, -78.6), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => box(0.2, 1.45, 0.2, X + a * 2.05, 0.73, -78.6 + b * 0.65)), box(4.3, 0.26, 0.1, X, 1.28, -77.95)); k.put(M.red, box(4.62, 0.05, 0.8, X, 1.6, -78.6));
      const table = shuffled(['苹果', '杯子', '书']); table.forEach((w, i) => add(w, X + (i - 1) * 1.5, 1.63, -78.5, 1.15));
      const floorSet = shuffled(['猫', '狗', '椅子']); floorSet.forEach((w, i) => add(w, X + (i - 1) * 2.35, 0, -75.2, 0.92));
      function add(w, x, y, z, s) { const o = prop(w); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = rand(-0.25, 0.25); town.add(o); props[w] = { root: o, base: s, bump: 0, y }; }
      k.build(town); scene.add(town);
    }

    // Màn dọc: ba cửa hàng nhỏ lại và đứng sát nhau để lọt đủ khung hình.
    function layShops() { shops.forEach((q) => { q.base = portrait ? 0.66 : 1; q.root.scale.setScalar(q.base); q.root.position.set(flip * (S + 8.4), 0, -21.5 + (flip > 0 ? 1 - q.i : q.i - 1) * (portrait ? 4.2 : 7)); }); }

    /* ---------- Thư sinh ---------- */
    const hero = buildScholar(assets.scholar); hero.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(hero.root);
    const mixer = new T.AnimationMixer(hero.root), clip = (n) => mixer.clipAction(assets.scholar.animations.find((a) => a.name === n));
    const idle = clip('Idle'), runClip = clip('Run'), hurt = clip('RecieveHit'); hurt.setLoop(T.LoopOnce); idle.play();
    mixer.addEventListener('finished', () => { idle.reset().play(); hurt.crossFadeTo(idle, 0.2); });
    let moving = false, walk = null, yaw = PI, cheering = 0, stepAt = 0;
    const setMoving = (v) => { if (v === moving) return; moving = v; const [a, b] = v ? [idle, runClip] : [runClip, idle]; b.reset().play(); a.crossFadeTo(b, 0.22); };
    const go = (x, z, speed = 8.5) => new Promise((done) => { walk = { x, z, speed, done }; setMoving(true); });
    const face = (x, z) => { yaw = Math.atan2(x - hero.root.position.x, z - hero.root.position.z); };

    /* ---------- Máy quay: đi theo sau lưng, hoặc đứng ở một góc đã chọn ---------- */
    const cam = { pos: new T.Vector3(), look: new T.Vector3(), yaw: PI, shot: null, snap: true }, v1 = new T.Vector3(), v2 = new T.Vector3();
    const frameShot = (px, py, pz, lx, ly, lz) => { cam.shot = [new T.Vector3(px, py, pz), new T.Vector3(lx, ly, lz)]; };

    /* ---------- Giao diện hỏi đáp ---------- */
    const ask = document.createElement('div'); ask.className = 'tour-ask'; ask.setAttribute('aria-live', 'polite');
    const pad = document.createElement('div'); pad.className = 'tour-pad'; const frame = document.createElement('div'); frame.className = 'tour-frame'; frame.innerHTML = '<i></i><i></i><i></i><i></i>';
    $('.g3-hud').append(frame, ask, pad);
    let line = null, mode = 'map', score = 0, combo = 0, maxCombo = 0, done = 0, first = 0, tries = 0, missed = [], onPick = null, targets = [], best = 0;
    const voice = () => !!window.speechSynthesis && !sfx.muted;
    const hear = () => { if (line) sh.say(line[0]); };
    function showAsk(who, text, { open = false, vn = '' } = {}) {
      line = text; const seen = open || !voice();
      ask.className = `tour-ask show${seen ? ' seen' : ''}`;
      ask.innerHTML = `<div class="who">${who}</div>${vn ? `<div class="need">${vn}</div>` : ''}${text ? `<div class="line"><button type="button" class="ear" data-t="hear" aria-label="Nghe lại">${icon(EAR)}</button><div class="txt"><b>${text[0]}</b><i>${esc(text[1])}</i><span>${esc(text[2])}</span></div><button type="button" class="peek" data-t="peek">Xem chữ</button></div>` : ''}`;
      ask.animate([{ opacity: 0, transform: 'translate(-50%,-18px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 260, easing: 'ease-out' }); if (text) sh.later(0.25, hear);
    }
    const hideAsk = () => { ask.classList.remove('show'); line = null; };
    const reveal = (cls = '') => { ask.className = `tour-ask show seen ${cls}`; };
    const setPad = (html, cls = '') => { pad.className = `tour-pad ${cls}`; pad.innerHTML = html; if (html) pad.animate([{ opacity: 0, transform: 'translate(-50%,40px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1.1)' }); };
    const wait = (s) => new Promise((r) => sh.later(s, r));
    const wordOf = (hanzi) => pool.find((w) => w.hanzi === hanzi);

    // Chờ người chơi trả lời tới khi đúng. test(giá trị) -> bool; sai lần đầu thì hiện chữ.
    function answer(test, word, onWrong) {
      tries = 0; mode = 'ask';
      return new Promise((ok) => { onPick = (v) => {
        if (mode !== 'ask') return;
        if (test(v)) {
          mode = 'busy'; onPick = null; const clean = !tries; done++; if (clean) { first++; combo++; maxCombo = Math.max(maxCombo, combo); score += 100 + Math.min(combo - 1, 5) * 10; } else score += 40;
          sh.setScore(score); sh.setCombo(combo); sh.setProgress(done / TOTAL); sfx.play('right'); reveal('yes');
          const w = word && wordOf(word); if (w) sh.answered(w, clean); if (!clean && line) missed.push(line);
          ok(v);
        } else { tries++; combo = 0; sh.setCombo(0); sfx.play('crash', { v: 0.5 }); reveal('no'); ask.animate([0, -9, 8, -5, 0].map((x) => ({ transform: `translate(calc(-50% + ${x}px),0)` })), { duration: 320 }); if (!moving) { hurt.reset().play(); idle.crossFadeTo(hurt, 0.1); } if (onWrong) onWrong(v); sh.later(0.5, hear); }
      }; });
    }

    /* ---------- Đi tàu hoặc máy bay, bản đồ chạy theo ---------- */
    let trip = null, nextPanel = null;
    const card = (html, sayIt) => new Promise((ok) => { mode = 'card'; const el = sh.panel(html); el.classList.add('tour-panel'); slides(el); if (sayIt) sh.later(0.5, () => { if (mode === 'card') sh.say(sayIt); }); nextPanel = () => { nextPanel = null; sh.closePanel(); if (window.speechSynthesis) window.speechSynthesis.cancel(); mode = 'busy'; ok(); }; });
    function slides(el) {
      const box = el.querySelector('.pics'); if (!box) return; const dots = [...el.querySelectorAll('[data-pic]')];
      box.addEventListener('scroll', () => { const n = Math.round(box.scrollLeft / box.clientWidth); dots.forEach((d, i) => d.classList.toggle('on', i === n)); }, { passive: true });
      dots.forEach((d, i) => d.addEventListener('click', () => box.scrollTo({ left: i * box.clientWidth, behavior: reduce ? 'auto' : 'smooth' })));
    }
    const sight = (k, next) => card(sightHtml(k, next), SIGHTS[k].line[0]);
    function ride(kind) {
      const q = RIDES[kind]; mode = 'trip'; const box = document.createElement('div'); box.className = 'tour-trip';
      box.innerHTML = `<div class="map">${mapSvg(kind)}</div><div class="cap"><button type="button" class="ear" data-say="${q.cn}" aria-label="Nghe lại">${icon(EAR)}</button><div><b>${q.cn}</b><i>${esc(q.py)}</i><span>${esc(q.vn)}</span></div></div><button type="button" class="skip" data-t="skip">Bỏ qua</button>`;
      root.append(box); sh.later(0.6, () => sh.say(q.cn)); sfx.play('go');
      return new Promise((ok) => { trip = { kind, t: 0, box, ok, scene: rides(kind, reduce), path: box.querySelector('.route'), gone: box.querySelector('.gone'), mover: box.querySelector('.mover'), len: 0 }; trip.len = trip.path.getTotalLength(); trip.gone.style.strokeDasharray = trip.len; });
    }
    function endTrip() { if (!trip) return; const { box, ok, scene: q } = trip; trip = null; box.remove(); q.dispose(); cam.snap = true; ok(); }
    function drive(dt) {
      const q = trip, LONG = 9; q.t += dt; const u = Math.min(1, Math.max(0, (q.t - 0.6) / (LONG - 1.4))), k = u * u * (3 - 2 * u), a = q.path.getPointAtLength(q.len * k), b = q.path.getPointAtLength(Math.min(q.len, q.len * k + 2));
      q.gone.style.strokeDashoffset = q.len * (1 - k); q.mover.setAttribute('transform', `translate(${a.x} ${a.y})`); if (q.kind === 'plane') { const w = k < 0.995 ? Math.atan2(b.y - a.y, b.x - a.x) * 180 / PI : -36; q.mover.lastElementChild.setAttribute('transform', `rotate(${w})`); }
      q.scene.update(dt, q.t, Math.min(1, q.t / 1.6) * (q.kind === 'train' ? Math.min(1, Math.max(0.12, (LONG - q.t) / 1.6)) : 1), camera, portrait); if (q.t > (q.hiss || 0)) { q.hiss = q.t + (q.kind === 'train' ? 0.42 : 0.9); sfx.play(q.kind === 'train' ? 'step' : 'float', { v: 0.4 }); }
      renderer.render(q.scene.scene, camera); if (q.t >= LONG) endTrip();
    }
    async function travel(kind) {
      sh.closePanel(); sfx.startMusic(); await ride(kind); await sight('beijing', 'Xuống phố'); await card(learnHtml()); $('.g3-hud').hidden = false; sfx.play('go'); journey();
    }

    /* ---------- Hành trình ---------- */
    async function journey() {
      const f = flip, X = f * S, p = hero.root.position;
      sh.place('北京', 'Běijīng', 'Bắc Kinh, phố cổ', 3600);
      // 1. Nghe chỉ đường ở ba ngã tư
      const way = [['f', 0, S, 0, 0], [f > 0 ? 'r' : 'l', 0, 0, X, 0], [f > 0 ? 'l' : 'r', X, 0, X, -10]];
      
      for (let i = 0; i < 3; i++) {
        const [dir, x, z] = way[i]; await go(x, z + (i === 2 ? 0 : 1.5)); cam.shot = null; await wait(0.25);
        const line2 = TURN[dir][i === 0 ? pick([0, 1]) : i === 1 ? 0 : 1];
        arrows.show(p, yaw); showAsk('Nghe chỉ đường', line2);
        setPad(['l', 'f', 'r'].map((d, j) => `<button type="button" data-v="${d}" aria-label="${['Rẽ trái', 'Đi thẳng', 'Rẽ phải'][j]}">${icon(ARROW[d])}</button>`).join(''), 'ways');
        await answer((v) => v === dir, dir === 'f' ? '前' : null); arrows.hide(); setPad(''); await wait(0.9); hideAsk();
      }
      // 2. Đọc biển hiệu
      await go(X, -21.5); face(X + f * 8, -21.5); await wait(0.15);
      cam.shot = 'shops'; const order = shuffled(shops).slice(0, 2); let at2 = null;
      for (const q of order) {
        await wait(0.7); showAsk('Đọc biển hiệu', null, { vn: q.ask }); targets = shops.map((s) => ({ root: s.root, v: s.cn, item: s }));
        setPad('<p>Chạm vào cửa hàng đúng</p>', 'tip');
        await answer((v) => v === q.cn, q.cn, (v) => { const s = shops.find((o) => o.cn === v); ask.querySelector('.need').innerHTML = `${esc(q.ask)}<small>${esc(s.cn)} là ${esc(s.vn)}, chưa đúng rồi.</small>`; });
        targets = []; setPad(''); line = [q.cn, q.py, q.vn]; if (tries) missed.push(line);
        ask.querySelector('.need').innerHTML = `<b>${q.cn}</b> ${esc(q.py)}<br>${esc(q.vn)}`; hear(); q.bump = 1; at2 = q; await wait(1.5); hideAsk();
      }
      // 3. Trả tiền ở cửa hàng vừa chọn
      const sz = at2.root.position.z; vendor.root.position.set(X + f * 6.4, 0, sz + 1.9); vendor.root.rotation.y = -f * PI / 2; vendor.root.visible = true;
      cam.shot = null; await go(X + f * 2.6, sz, 6.5); face(X + f * 9, sz + 0.8); frameShot(X - f * (portrait ? 4.4 : 2.6), 3.7, sz + (portrait ? 3.6 : 4.8), X + f * 5.4, portrait ? 1.1 : 1.6, sz + 0.5);
      const pay = [...shuffled(PAY.filter((q) => q.n < 11)).slice(0, 1), ...shuffled(PAY.filter((q) => q.n > 10)).slice(0, 1)];
      for (const q of pay) {
        await wait(0.6); showAsk('Trả tiền cho người bán', [q.cn, q.py, q.vn]); let given = [];
        const draw = () => { pad.querySelector('.sum').textContent = `${given.reduce((a, b) => a + b, 0)} 块`; pad.querySelector('.hand').innerHTML = given.map((g) => `<i class="n${g}">${g}</i>`).join('') || '<em>Chạm vào tiền để đưa</em>'; pad.querySelector('[data-t=pay]').disabled = !given.length; pad.querySelector('[data-t=back]').disabled = !given.length; };
        setPad(`<div class="tray"><div class="hand"></div><strong class="sum"></strong></div><div class="notes">${[10, 5, 1].map((n) => `<button type="button" data-n="${n}" class="n${n}"><b>${n}</b><small>块</small></button>`).join('')}</div><div class="acts"><button type="button" class="g3-btn" data-t="back">Bớt</button><button type="button" class="g3-btn pri" data-t="pay">Đưa tiền</button></div>`, 'pay'); draw();
        tap = (el) => { if (mode !== 'ask') return; if (el.dataset.n) { if (given.length < 12) given.push(+el.dataset.n); sfx.play('tick'); draw(); } else if (el.dataset.t === 'back') { given.pop(); draw(); } else if (el.dataset.t === 'pay') onPick(given.reduce((a, b) => a + b, 0)); };
        await answer((v) => v === q.n, q.word, () => { given = []; draw(); }); tap = null; setPad(''); await wait(1.4); hideAsk();
      }
      // 4. Trò chuyện với bác bảo vệ trước cổng
      cam.shot = null; await go(X, sz); await go(X, -46.6); await go(X - 0.5, -47.6, 6); guard.root.rotation.y = Math.atan2(-3.2, 2.4); face(X + 2.7, -50); sfx.play('gong');
      frameShot(X + (portrait ? 0.6 : -2.4), portrait ? 4.2 : 3.4, portrait ? -36.4 : -37.4, X + (portrait ? 1.1 : 0.9), portrait ? 1.6 : 2.1, -52);
      await wait(1.1); await sight('gugong', 'Đến gặp bác bảo vệ');
      for (const q of shuffled(TALK).slice(0, 2)) {
        await wait(0.7); showAsk('Trả lời bác bảo vệ', [q.cn, q.py, q.vn]); let made = []; let mix; do mix = shuffled(q.a.map((_, i) => i)); while (mix.every((v, i) => v === i));
        const draw = () => { pad.querySelector('.slot').innerHTML = made.map((i) => `<button type="button" data-out="${i}">${q.a[i]}</button>`).join('') || '<em>Chạm từ để ghép câu trả lời</em>'; pad.querySelectorAll('[data-in]').forEach((b) => { b.disabled = made.includes(+b.dataset.in); }); };
        setPad(`<div class="slot"></div><div class="tiles">${mix.map((i) => `<button type="button" data-in="${i}">${q.a[i]}</button>`).join('')}</div><p class="hint" hidden>${esc(q.avn)}</p>`, 'talk'); draw();
        tap = (el) => { if (mode !== 'ask') return; if (el.dataset.in) made.push(+el.dataset.in); else if (el.dataset.out) made = made.filter((i) => i !== +el.dataset.out); else return; sfx.play('tick'); draw(); if (made.length === q.a.length) onPick(made.map((i) => q.a[i]).join('')); };
        await answer((v) => v === q.a.join(''), q.word, () => { pad.querySelector('.hint').hidden = false; sh.later(0.5, () => { made = []; draw(); }); }); tap = null;
        line = [`${q.a.join('')}。`, q.apy, q.avn]; reveal('yes'); ask.querySelector('.txt').innerHTML = `<b>${line[0]}</b><i>${esc(line[1])}</i><span>${esc(line[2])}</span>`; setPad(''); hear(); await wait(2); hideAsk();
      }
      // 5. Chụp ảnh trong sân điện Thái Hòa
      cam.shot = null; showAsk('Bác bảo vệ', ['请进！', 'Qǐng jìn!', 'Mời vào!'], { open: true }); await go(X, -49, 6); hideAsk(); await go(X, -68.5); face(X, -80);
      frameShot(X, portrait ? 3.7 : 4.1, portrait ? -64.4 : -67.6, X, portrait ? 2.3 : 2.7, -80); await go(X - (portrait ? 0 : 6), portrait ? -61 : -70, 9); face(X, -78);
      hero.root.visible = !portrait; await sight('taihe', 'Chụp ảnh thôi');
      for (const w of shuffled(Object.keys(SNAP)).slice(0, 3)) {
        await wait(0.5); frame.classList.add('show'); showAsk('Chụp ảnh theo lời bạn', SNAP[w]); setPad('<p>Chạm vào thứ vừa nghe thấy</p>', 'tip'); targets = Object.entries(props).map(([v, o]) => ({ root: o.root, v, item: o }));
        await answer((v) => v === w, w); targets = []; setPad(''); props[w].bump = 1; sfx.play('door'); sh.flash('#fff'); await wait(1.7); hideAsk();
      }
      frame.classList.remove('show'); hero.root.visible = true; await sight('changcheng', 'Nhận bưu thiếp');
      // Ảnh lưu niệm
      p.set(X + 3.4, 0, -70); face(X + 0.6, -58); hero.root.rotation.y = yaw; vendor.root.visible = false; frameShot(X, 2.6, -60, X, 6.2, -100); cam.snap = true; cheering = 1; hero.cheer(1);
      Object.values(props).forEach((o) => { o.bump = 0; }); await wait(0.9); sfx.play('win'); sh.flash('#fff'); mode = 'end'; const url = postcard(); await wait(0.5); finish(url);
    }
    let tap = null;

    /* Mũi tên trên mặt đường */
    const arrows = (() => {
      const g = new T.Group(), s = new T.Shape(); [[-0.42, -1], [-0.42, 0.1], [-1, 0.1], [0, 1.25], [1, 0.1], [0.42, 0.1], [0.42, -1]].forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, b));
      const geo = new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); geo.rotateX(-PI / 2);
      const items = [['l', PI / 2, -2.5, -4.6], ['f', 0, 0, -7.6], ['r', -PI / 2, 2.5, -4.6]].map(([v, r, x, z]) => { const o = new T.Mesh(geo, lambert(0xffc83d, { emissive: 0x6a3c00 })); o.rotation.y = r; o.position.set(x, 0.12, z); o.castShadow = true; g.add(o); return { root: o, v, item: { bump: 0 } }; });
      g.visible = false; scene.add(g);
      return { g, items, show(p, y) { g.position.copy(p); g.rotation.y = y + PI; g.visible = true; targets = items; }, hide() { g.visible = false; targets = []; } };
    })();

    /* ---------- Bưu thiếp ---------- */
    function postcard() {
      const W = 1200, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const old = camera.aspect, fov = camera.fov; renderer.setPixelRatio(1); renderer.setSize(1120, 610, false); camera.aspect = 1120 / 610; camera.fov = 44; camera.updateProjectionMatrix(); renderer.render(scene, camera);
      x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); x.drawImage(renderer.domElement, 40, 40, 1120, 610);
      camera.aspect = old; camera.fov = fov; camera.updateProjectionMatrix(); sh.fit(); renderer.render(scene, camera);
      x.fillStyle = '#2a1a33'; x.textBaseline = 'alphabetic'; x.font = `700 62px ${FONT}`; x.fillText('我在北京！', 44, 738);
      x.font = '600 27px Inter, "Be Vietnam Pro", system-ui, sans-serif'; x.fillStyle = '#6d5d74'; x.fillText('Wǒ zài Běijīng!  Mình đang ở Bắc Kinh', 374, 716); x.fillText(`${new Date().toLocaleDateString('vi-VN')}  ·  qiuhonghsk.web.app`, 374, 752);
      x.save(); x.translate(1066, 676); x.rotate(-0.16); x.globalAlpha = 0.92; x.strokeStyle = x.fillStyle = '#c8281e'; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 74, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = `800 54px ${FONT}`; x.fillText('北京', 0, 8); x.font = `700 23px ${FONT}`; x.fillText('到此一游', 0, 42); x.fillText('★', 0, -44); x.restore();
      return c.toDataURL('image/jpeg', 0.9);
    }
    function finish(url) {
      best = sh.saveBest(score); const stars = first >= 10 ? 3 : first >= 7 ? 2 : 1;
      try { const s = readPass(); s.beijing = { stars: Math.max(stars, (s.beijing || {}).stars || 0), at: (s.beijing || {}).at || Date.now() }; localStorage.setItem(PASS_KEY, JSON.stringify(s)); } catch (e) { /* không lưu được thì thôi */ }
      window.dispatchEvent(new CustomEvent('hsk:game-end')); $('.g3-hud').hidden = true; const framed = window.top !== window;
      sh.panel(`<div class="tour-end"><img src="${url}" alt="Bưu thiếp Bắc Kinh"><h2>Đã đến Bắc Kinh!</h2>
        <div class="g3-stars">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < stars ? 'on' : ''}"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>`).join('')}</div>
        <div class="g3-sub">${score} điểm · Đúng ngay lần đầu ${first}/${TOTAL}${score > best && best ? ' · Kỷ lục mới!' : ''}</div>
        ${missed.length ? `<div class="g3-miss"><h3>Câu cần nghe lại</h3>${missed.slice(0, 5).map((w) => `<button type="button" data-say="${esc(w[0])}"><b>${esc(w[0])}</b><span>${esc(w[2])}</span></button>`).join('')}</div>` : ''}
        ${framed ? '' : `<a class="tour-save" href="${url}" download="buu-thiep-bac-kinh.jpg">Tải bưu thiếp</a>`}
        <div class="g3-row"><button type="button" class="g3-btn" data-a="exit">Thoát</button><button type="button" class="g3-btn pri" data-a="again">Đi lại</button></div></div>`);
      sfx.stopMusic();
    }

    /* ---------- Điều khiển ---------- */
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t],[data-v],[data-n],[data-in],[data-out]'); if (!b) return;
      const t = b.dataset.t;
      if (t === 'ride') travel(b.dataset.ride); else if (t === 'next') { if (nextPanel) nextPanel(); } else if (t === 'skip') endTrip();
      else if (t === 'hear') hear(); else if (t === 'peek') reveal();
      else if (b.dataset.v && onPick) onPick(b.dataset.v); else if (tap) tap(b);
    });
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    $('.g3-canvas').addEventListener('pointerdown', (e) => {
      if (mode !== 'ask' || !targets.length || !onPick) return; const r = e.target.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(ptr, camera);
      // Ngón tay to hơn đồ vật: không trúng thẳng thì lấy món gần nhất trong tầm chạm.
      let hit = null; const all = ray.intersectObjects(targets.map((t) => t.root), true)[0];
      if (all) hit = targets.find((t) => { let o = all.object; while (o) { if (o === t.root) return true; o = o.parent; } return false; });
      if (!hit) { let near = 60; targets.forEach((t) => { const b = new T.Box3().setFromObject(t.root), inside = ray.ray.intersectBox(b, v2); b.getCenter(v1).project(camera); const d = inside ? 0 : Math.hypot((v1.x - ptr.x) * r.width / 2, (v1.y - ptr.y) * r.height / 2); if (d < near) { near = d; hit = t; } }); }
      if (hit) { hit.item.bump = 1; onPick(hit.v); }
    });
    let sx = null; root.addEventListener('pointerdown', (e) => { sx = [e.clientX, e.clientY]; });
    root.addEventListener('pointerup', (e) => { if (!sx || !arrows.g.visible || !onPick) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return; if (Math.abs(dx) > Math.abs(dy)) onPick(dx < 0 ? 'l' : 'r'); else if (dy < 0) onPick('f'); });
    sh.key = (e) => {
      if (e.key === ' ' && line && mode !== 'map') { hear(); return true; }
      const v = arrows.g.visible && { ArrowLeft: 'l', ArrowUp: 'f', ArrowRight: 'r' }[e.key]; if (v && onPick) { onPick(v); return true; }
      const n = +e.key; if (n >= 1 && targets.length >= n && !arrows.g.visible && onPick) { onPick(targets[n - 1].v); return true; } return false;
    };
    sh.canPause = () => mode === 'ask' || mode === 'busy';

    sh.reset = () => {
      buildTown(); if (trip) { trip.box.remove(); trip.scene.dispose(); trip = null; } nextPanel = null; mode = 'map'; score = combo = maxCombo = done = first = 0; missed = []; onPick = null; tap = null; targets = []; walk = null; cheering = 0; hero.cheer(0); setMoving(false); frame.classList.remove('show');
      hideAsk(); setPad(''); arrows.hide(); hero.root.visible = true; hero.root.position.set(0, 0, 47); yaw = cam.yaw = PI; hero.root.rotation.y = PI; vendor.root.visible = false; cam.shot = null; cam.snap = true; sfx.season = 2;
      $('.g3-hud').hidden = true; sh.panel(mapHtml()).classList.add('tour-panel');
    };
    sh.resize = (w, h) => { camera.aspect = w / h; portrait = w / h < 0.9; camera.fov = portrait ? 62 : 48; camera.updateProjectionMatrix(); layShops(); arrows.g.scale.setScalar(portrait ? 0.8 : 1); fx.mat.uniforms.scale.value = h * sh.pixelRatio; };
    sh.lowQuality = () => { if (sun.castShadow) { sun.shadow.mapSize.set(768, 768); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } };

    let leafAt = 0; const LEAF = [0xf2bd3a, 0xe89a2c, 0xffd86b];
    sh.frame = (dt) => {
      if (trip) { drive(dt); return; }
      const p = hero.root.position, t = sh.time; let speed = 0;
      if (walk) {
        const dx = walk.x - p.x, dz = walk.z - p.z, d = Math.hypot(dx, dz), s = walk.speed * dt; speed = walk.speed;
        if (d <= s) { p.x = walk.x; p.z = walk.z; const f = walk.done; walk = null; f(); if (!walk) sh.later(0.05, () => { if (!walk) setMoving(false); }); }
        else { p.x += dx / d * s; p.z += dz / d * s; yaw = Math.atan2(dx, dz); if (t > stepAt) { stepAt = t + 0.29; sfx.play('step', { v: 0.45 }); if (!reduce) fx.emit({ x: p.x, y: 0.12, z: p.z, vx: rand(-0.4, 0.4), vy: 0.5, vz: rand(-0.4, 0.4), life: 0.5, size: 0.28, grow: 1.2, color: 0xe6d8bd, alpha: 0.4 }); } }
      }
      const turn = Math.atan2(Math.sin(yaw - hero.root.rotation.y), Math.cos(yaw - hero.root.rotation.y)); hero.root.rotation.y += turn * (1 - Math.exp(-11 * dt));
      mixer.update(dt); vendor.mixer.update(dt); guard.mixer.update(dt); hero.update(dt, t, speed);
      // Đồ vật nảy nhẹ khi được chạm, mũi tên nhấp nhô chờ bấm
      [...shops, ...Object.values(props)].forEach((o) => { o.bump = Math.max(0, o.bump - dt * 1.8); o.root.scale.setScalar((o.base || 1) * (1 + Math.sin(o.bump * PI * 3) * 0.09 * o.bump)); });
      if (arrows.g.visible) arrows.items.forEach((o, i) => { o.root.position.y = 0.16 + Math.abs(Math.sin(t * 3 + i * 0.7)) * 0.22; });
      if (!reduce && t > leafAt) { leafAt = t + 0.16; const a = cam.yaw, u = rand(1, 15), w = rand(-8, 8); fx.emit({ x: p.x + Math.sin(a) * u + Math.cos(a) * w, y: rand(5, 8), z: p.z + Math.cos(a) * u - Math.sin(a) * w, vx: rand(-0.9, 0.3), vy: -0.9, vz: rand(-0.3, 0.3), life: 5, size: 0.16, color: pick(LEAF) }); }
      fx.update(dt, 0);

      const dy = Math.atan2(Math.sin(yaw - cam.yaw), Math.cos(yaw - cam.yaw)); if (!cam.shot) cam.yaw += dy * (1 - Math.exp(-3.2 * dt));
      const f = flip, X = f * S;
      if (cam.shot === 'shops') { v1.set(X - f * (portrait ? 14.4 : 11.5), portrait ? 6.8 : 5.4, -21.5); v2.set(X + f * 8.4, portrait ? 0.6 : 2.2, -21.5); }
      else if (cam.shot) { v1.copy(cam.shot[0]); v2.copy(cam.shot[1]); }
      else { const back = portrait ? 8.6 : 7.8; v1.set(p.x - Math.sin(cam.yaw) * back, portrait ? 5 : 4.3, p.z - Math.cos(cam.yaw) * back); v2.set(p.x + Math.sin(cam.yaw) * 6, portrait ? 1.3 : 2, p.z + Math.cos(cam.yaw) * 6); }
      if (cam.snap) { cam.pos.copy(v1); cam.look.copy(v2); cam.snap = false; } else { const k = cam.shot ? 3.2 : 9; cam.pos.lerp(v1, 1 - Math.exp(-k * dt)); cam.look.lerp(v2, 1 - Math.exp(-k * dt)); }
      camera.position.copy(cam.pos); camera.lookAt(cam.look); dome.position.copy(cam.pos); puffs.position.x = cam.pos.x + Math.sin(t * 0.01) * 14;
      sun.target.position.set(cam.look.x * 0.5 + p.x * 0.5, 0, cam.look.z * 0.35 + p.z * 0.65); sun.position.copy(sun.target.position).add(v1.set(-17, 32, 21));
      renderer.render(scene, camera);
    };
    // Cho bài kiểm tra tự động
    sh.debug = { get state() { return { mode, trip: !!trip, done, first, score, flip, line, targets: targets.map((q) => q.v) }; }, pick: (v) => onPick && onPick(v), renderer, camera, hero, targets: () => targets };
  }
}
