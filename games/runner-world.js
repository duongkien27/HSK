/* Cảnh của game "Đường đua từ vựng": mỗi lần qua cửa sang một cảnh mới, ghép từ nơi chốn (6),
   mùa (4) và thời điểm trong ngày (4). Cảnh mới lan từ cửa ra xa như một làn sóng: shader so khoảng
   cách tới máy quay với uWave để biết chỗ nào đã đổi, chỗ nào còn là cảnh cũ. */
import * as T from '../assets/vendor/three-games.min.js';
import { canvasTexture, lambert, pick, rand } from './shell.js';

export const LANE = 2.7;
const CHUNK_LEN = 32, CHUNKS = 5, PI = Math.PI;

/* ---------- Bảng cảnh ---------- */
const PLACES = ['forest', 'bamboo', 'lake', 'village', 'wall', 'field'];
const TIMES = [
  { cn: '早上', py: 'zǎoshang', vn: 'buổi sáng', sun: 0xffd2a4, sunI: 2.4, hemi: 1.5, glow: 0.6, star: 0, pos: [13, 9, 2], disc: [0.42, 0.13, -1], size: 0.9985, ray: 0xffd9a0 },
  { cn: '中午', py: 'zhōngwǔ', vn: 'buổi trưa', sun: 0xfff6e0, sunI: 2.9, hemi: 1.75, glow: 0.3, star: 0, pos: [-7, 19, 9], disc: [-0.34, 0.5, -1], size: 0.9988, ray: 0xfff2cc },
  { cn: '傍晚', py: 'bàngwǎn', vn: 'chiều tà', sun: 0xff9f5e, sunI: 2.7, hemi: 1.2, glow: 1.2, star: 0.12, pos: [-14, 8, 0], disc: [-0.3, 0.1, -1], size: 0.996, ray: 0xffa860 },
  { cn: '晚上', py: 'wǎnshang', vn: 'ban đêm', sun: 0xa9bcff, sunI: 1.5, hemi: 1.05, glow: 1.9, star: 1, pos: [-9, 17, 9], disc: [0.34, 0.27, -1], size: 0.9983, ray: 0xc4d2ff },
];
const SEASONS = [
  { cn: '春天', py: 'chūntiān', vn: 'mùa xuân', leaf: 0xf9a8c4, leaf2: 0x93cf74, bam: 0x8fc653, grass: 0x8fcf6a, crop: 0xf7d437, water: 0x5fb9c9, lotus: 0xf7b6cf, petal: 0xffc4d8, snow: 0,
    sky: [[0x7fa6e0, 0xffd3d0], [0x5fb4ee, 0xffe3ea], [0x7163c4, 0xffb09a], [0x141a52, 0x5a5aa8]] },
  { cn: '夏天', py: 'xiàtiān', vn: 'mùa hè', leaf: 0x5cc26a, leaf2: 0x3fa765, bam: 0x63b04a, grass: 0x7ecb56, crop: 0x9a72dc, water: 0x3fa9d8, lotus: 0xf26d9c, petal: 0xe8ffd0, snow: 0,
    sky: [[0x5aa6dc, 0xffe6b8], [0x2f9be8, 0xd9f3ff], [0x4a5fc0, 0xff9a6a], [0x0a1a4a, 0x2f6a94]] },
  { cn: '秋天', py: 'qiūtiān', vn: 'mùa thu', leaf: 0xf08a35, leaf2: 0xdc5a34, bam: 0xb9b04a, grass: 0xc3b152, crop: 0xe8a83a, water: 0x4f9bb0, lotus: 0xd98a4a, petal: 0xff8a3c, snow: 0,
    sky: [[0x8aa0cc, 0xffdcae], [0x4f9fd8, 0xffedcf], [0x7a5ab0, 0xffa050], [0x1a1440, 0x6a4a80]] },
  { cn: '冬天', py: 'dōngtiān', vn: 'mùa đông', leaf: 0xb9cdd2, leaf2: 0x55877a, bam: 0x7fa870, grass: 0xe6eef4, crop: 0xdfe8ee, water: 0xb4dbec, lotus: 0xe9f3f8, petal: 0xffffff, snow: 1,
    sky: [[0x8fb0dc, 0xffdfe2], [0x7fb8e4, 0xeaf4fc], [0x6f7fc0, 0xf6b8c0], [0x0c1a3e, 0x5a7ab0]] },
];
const TINTS = ['leaf', 'leaf2', 'bam', 'grass', 'crop', 'water', 'lotus'];
/* Mỗi cửa đổi cả mùa, giờ và nơi chốn; 20 cửa liên tiếp không trùng cảnh nào. */
export const sceneAt = (n) => ({ season: n % 4, time: (n + Math.floor((n % 16) / 4)) % 4, place: PLACES[n % PLACES.length] });
export const sceneName = ({ season: s, time: t }) => [`${SEASONS[s].cn}的${TIMES[t].cn}`, `${SEASONS[s].py} de ${TIMES[t].py}`, `${TIMES[t].vn[0].toUpperCase()}${TIMES[t].vn.slice(1)} ${SEASONS[s].vn}`];

// Uốn cong mặt đất theo chiều sâu (kiểu Subway Surfers). Riêng depth pass của
// bóng đổ phải giữ phép chiếu gốc, vì "chiều sâu" ở đó là của đèn.
export const BASE_PROJECT = T.ShaderChunk.project_vertex;
export const BENT_PROJECT = BASE_PROJECT.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  'mvPosition.y -= 0.0021 * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;'
);
T.ShaderLib.depth.vertexShader = T.ShaderLib.depth.vertexShader.replace('#include <project_vertex>', BASE_PROJECT);


/* ---------- Vật liệu theo mùa ---------- */
const U = { uWave: { value: 999 }, uEdge: { value: 0 }, uSnow: { value: new T.Vector2() } };
TINTS.forEach((k) => { U[`a_${k}`] = { value: new T.Color() }; U[`b_${k}`] = { value: new T.Color() }; });
const ALWAYS = { value: new T.Vector2(-1e4, 1e4) };
/* tint: màu đổi theo mùa; snow: mức phủ tuyết ở mặt ngửa; show: khoảng cách mà nơi chốn này được hiện */
function seasonal(m, { tint, snow = 1, show = ALWAYS } = {}) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uWave: U.uWave, uEdge: U.uEdge, uSnow: U.uSnow, uShow: show, uSnowK: { value: snow }, uA: tint ? U[`a_${tint}`] : { value: new T.Color(1, 1, 1) }, uB: tint ? U[`b_${tint}`] : { value: new T.Color(1, 1, 1) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('#include <project_vertex>', '#include <project_vertex>\nvFar = -mvPosition.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFar; uniform float uWave, uEdge, uSnowK; uniform vec2 uSnow, uShow; uniform vec3 uA, uB;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (vFar < uShow.x || vFar > uShow.y) discard;\nfloat isNew = step(vFar, uWave); diffuseColor.rgb *= mix(uA, uB, isNew);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), smoothstep(0.25, 0.6, up) * mix(uSnow.x, uSnow.y, isNew) * uSnowK);')
      .replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.86, 0.55) * uEdge * smoothstep(7.0, 0.0, abs(vFar - uWave));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'seasonal';
  return m;
}

/* ---------- Khối dựng bằng code: [hình, vật liệu] ---------- */
const at = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix(); return geo.applyMatrix4(o.matrix); };
const flat = (c, x) => lambert(c, Object.assign({ flatShading: true }, x));
const tinted = (key) => { const m = flat(0xffffff); m.userData.tint = key; return m; };
const box = (w, h, d, ...p) => at(new T.BoxGeometry(w, h, d), ...p), cyl = (a, b, h, n, ...p) => at(new T.CylinderGeometry(a, b, h, n), ...p), cone = (r, h, n, ...p) => at(new T.ConeGeometry(r, h, n), ...p);
function merge(list) { // gộp các khối cùng vật liệu thành một lưới
  const P = [], N = [], V = []; list.forEach((g) => { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); V.push(...q.attributes.uv.array); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); return g;
}
/* Mái ngói cong hai đầu */
function curvedRoof(w, d, rise, y, thick = 0.2) {
  const geo = new T.BoxGeometry(w, thick, d, 14, 1, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getZ(i) / (d / 2), a = 1 - Math.abs(v); p.setY(i, p.getY(i) + y + 0.45 * Math.pow(Math.abs(u), 3) + rise * a * (0.55 + 0.45 * a)); }
  geo.computeVertexNormals(); return geo;
}
function kits(windowMat) {
  const wood = flat(0x7a4a30), red = flat(0xb8312a), white = flat(0xf1e8d8), tile = flat(0x4f6270), teal = flat(0x2b8a78), gold = flat(0xf0b93a), stone = flat(0xb9aa8e), stone2 = flat(0x9c8d73), dark = flat(0x4a3f36), straw = flat(0xd9b765);
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * PI * 2, i)), K = {};
  // Bụi trúc: thân có đốt, lá thành chùm nhọn
  { const st = [], lv = []; [[0, 0, 0.04, 8.2], [0.55, 0.25, -0.07, 7.2], [-0.4, 0.45, 0.09, 7.7], [0.15, -0.5, 0.02, 6.4]].forEach(([x, z, r, h], k) => { const s = [], n = 7; for (let i = 0; i < n; i++) { s.push(cyl(0.075, 0.085, h / n - 0.05, 6, 0, (i + 0.5) * (h / n)), cyl(0.1, 0.1, 0.05, 6, 0, (i + 1) * (h / n))); } st.push(at(merge(s), x, 0, z, 0, 0, r)); for (let i = 0; i < 9; i++) { const y = h * (0.46 + i * 0.062), a = i * 2.4 + k, q = 0.75 - i * 0.03; const c = new T.ConeGeometry(0.34, 1.7, 4); c.scale(1, 1, 0.35); lv.push(at(c, x - r * y + Math.cos(a) * q, y - 0.1, z + Math.sin(a) * q, 0, -a, -1.95)); } });
    K.bamboo = [[merge(st), tinted('bam')], [merge(lv), tinted('leaf2')]]; K.bamboo[1][1] = tinted('bam'); K.bamboo[1][1].color.set(0xd8f0b8); }
  // Đình hóng mát sáu mái
  K.pavilion = [[merge([cyl(2.5, 2.7, 0.4, 6, 0, 0.2), cyl(2.2, 2.4, 0.2, 6, 0, 0.5)]), stone], [merge(ring(6, (a) => cyl(0.13, 0.15, 2.9, 8, Math.cos(a) * 1.8, 2, Math.sin(a) * 1.8))), red], [(() => { const g = new T.ConeGeometry(3.1, 1.9, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (0.95 - p.getY(i)) / 1.9; p.setY(i, p.getY(i) - Math.sin(t * PI) * 0.42 + Math.pow(t, 6) * 0.25); } g.computeVertexNormals(); return at(g, 0, 4.3, 0, 0, PI / 6); })(), teal], [merge([cyl(0.12, 0.2, 0.4, 8, 0, 5.35), at(new T.SphereGeometry(0.22, 10, 8), 0, 5.65), ...ring(6, (a) => box(0.08, 0.25, 1.75, Math.cos(a + PI / 6) * 1.55, 3.35, Math.sin(a + PI / 6) * 1.55, 0, -a - PI / 6))]), gold]];
  K.water = [[at(new T.PlaneGeometry(56, CHUNK_LEN + 0.02, 2, 24), 34.2, 0.035, 0, -PI / 2), tinted('water')]]; K.water[0][1].userData.water = true;
  K.bank = [[merge(Array.from({ length: 16 }, (_, i) => box(0.7 + (i % 3) * 0.14, 0.3 + (i % 4) * 0.06, 1.9, (i % 2) * 0.16, 0.06, -i * 2, 0, (i % 5) * 0.05))), stone]];
  K.lotus = [[merge([[0, 0, 0.62], [0.95, 0.4, 0.45], [-0.55, 0.8, 0.5], [0.4, -0.9, 0.4]].map(([x, z, r]) => at(new T.CylinderGeometry(r, r * 0.9, 0.05, 11, 1, false, 0.25, 5.8), x, 0.08, z))), tinted('leaf2')], [merge([[0.2, 0.25, 0.34], [-0.7, 0.5, 0.26]].flatMap(([x, z, s]) => [...ring(7, (a) => { const g = new T.ConeGeometry(0.16, 1, 4); g.scale(s, s, s * 0.5); return at(g, x + Math.cos(a) * s * 0.42, 0.4, z + Math.sin(a) * s * 0.42, 0, -a, -0.62); }), cyl(0.025, 0.025, 0.4, 5, x, 0.2, z)])), tinted('lotus')]];
  K.boat = [[merge([(() => { const g = new T.BoxGeometry(1.1, 0.4, 4.2, 2, 1, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = Math.abs(p.getZ(i) / 2.1); p.setX(i, p.getX(i) * (1 - 0.65 * v * v)); p.setY(i, p.getY(i) + 0.22 + v * v * v * 0.45); } g.computeVertexNormals(); return g; })()]), wood], [at(new T.CylinderGeometry(0.62, 0.62, 1.7, 12, 1, true, -PI / 2, PI), 0, 0.45, 0, PI / 2, 0, 0), straw]]; K.boat[1][1].side = T.DoubleSide;
  // Nhà cổ, cửa sổ sáng đèn khi trời tối
  const house = (w, h, d, two) => [[merge([box(w, h, d, 0, h / 2), ...(two ? [box(w * 0.78, 2.1, d * 0.75, 0, h + 1.9)] : [])]), white], [merge([box(w + 0.1, 0.5, d + 0.1, 0, 0.25), ...[-1, -0.34, 0.34, 1].map((q) => box(0.18, h, 0.18, q * (w / 2 - 0.05), h / 2, d / 2)), box(1.15, 1.9, 0.1, 0, 1.2, d / 2 + 0.03), box(w, 0.18, 0.16, 0, h - 0.15, d / 2)]), wood], [merge([curvedRoof(w + 1.3, d + 1.5, 1.35, h), ...(two ? [curvedRoof(w * 0.78 + 1.2, d * 0.75 + 1.2, 1.15, h + 2.9)] : [])]), tile], [merge([box(w * 0.7, 0.2, 0.24, 0, h + 1.5), ...(two ? [box(w * 0.6, 0.2, 0.24, 0, h + 4.2)] : [])]), stone2], [merge([[-w * 0.33, 1.65], [w * 0.33, 1.65], ...(two ? [[-w * 0.2, h + 1.9], [w * 0.2, h + 1.9]] : [])].map(([x, y]) => box(w * 0.2, 1.0, 0.06, x, y, (y > h ? d * 0.375 : d / 2) + 0.05))), windowMat], [merge([[-w * 0.33, 1.65], [w * 0.33, 1.65]].flatMap(([x, y]) => [box(0.05, 1.05, 0.05, x, y, d / 2 + 0.1), box(w * 0.2, 0.05, 0.05, x, y, d / 2 + 0.1)])), wood]];
  K.house = house(5.4, 2.9, 3.8, false); K.tall = house(5.8, 3.1, 4.2, true);
  // Trường Thành: đoạn tường dài bằng một khúc đường, có lỗ châu mai và vọng lâu
  K.wall = [[merge([at(new T.BoxGeometry(2.2, 3, CHUNK_LEN, 1, 1, 20), 0, 1.5, -CHUNK_LEN / 2), ...Array.from({ length: 20 }, (_, i) => [-1, 1].map((s) => box(0.36, 0.7, 0.95, s * 0.92, 3.6, -0.8 - i * 1.6))).flat()]), stone], [merge([at(new T.BoxGeometry(2.45, 0.2, CHUNK_LEN, 1, 1, 20), 0, 3.12, -CHUNK_LEN / 2), at(new T.BoxGeometry(2.5, 0.45, CHUNK_LEN, 1, 1, 20), 0, 0.22, -CHUNK_LEN / 2)]), stone2]];
  K.tower = [[merge([box(4.4, 6, 4.6, 0, 3), ...[-1, 1].flatMap((s) => [-1, 0, 1].flatMap((q) => [box(0.8, 0.75, 0.4, q * 1.75, 6.55, s * 2.2), box(0.4, 0.75, 0.8, s * 2.05, 6.55, q * 1.75)]))]), stone], [merge([box(4.8, 0.3, 5, 0, 6.1), box(4.6, 0.25, 4.8, 0, 3.6)]), stone2], [merge([-1, 1].flatMap((s) => [-1.2, 0, 1.2].flatMap((q) => [box(0.06, 0.9, 0.6, s * 2.21, 4.7, q), at(new T.CylinderGeometry(0.3, 0.3, 0.06, 12), s * 2.21, 5.15, q, 0, 0, PI / 2), box(0.6, 0.9, 0.06, q, 4.7, s * 2.31)]))), dark]];
  K.flag = [[cyl(0.05, 0.05, 3, 6, 0, 1.5), wood], [(() => { const g = new T.PlaneGeometry(1.5, 0.95, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.75) * 4) * 0.12); g.computeVertexNormals(); return at(g, 0.78, 2.45); })(), flat(0xd8392e, { side: T.DoubleSide })]];
  K.hill = [[(() => { const g = new T.SphereGeometry(1, 11, 7, 0, PI * 2, 0, PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 7 + p.getZ(i) * 5) * 0.08; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; })(), tinted('grass')]];
  // Luống hoa / lúa: mỗi khóm vài bông, trải thành hàng
  K.crop = [[merge([[0, 0, 0.62], [0.34, 0.2, 0.5], [-0.3, 0.28, 0.56], [0.1, -0.34, 0.52]].map(([x, z, h]) => cone(0.17, h, 5, x, 0.3 + h / 2, z))), tinted('crop')], [merge([[0, 0], [0.34, 0.2], [-0.3, 0.28], [0.1, -0.34]].map(([x, z]) => cone(0.16, 0.6, 4, x, 0.28, z))), tinted('grass')]]; K.crop[1][1].color.set(0xc4d8a8);
  K.hut = [[merge([box(3.2, 1.9, 2.8, 0, 0.95)]), white], [merge([box(0.9, 1.5, 0.08, 0, 0.75, 1.42), ...[-1, 1].flatMap((s) => [-1, 1].map((q) => box(0.16, 2, 0.16, s * 1.6, 1, q * 1.4)))]), wood], [curvedRoof(4.5, 4.2, 1.6, 1.9, 0.34), straw]];
  K.hay = [[merge([cyl(0.75, 0.95, 1.1, 10, 0, 0.55), cone(0.95, 0.9, 10, 0, 1.5)]), straw]];
  K.stall = [[merge([box(2.4, 0.8, 1, 0, 0.4), ...[-1, 1].map((q) => cyl(0.05, 0.05, 2.4, 6, q * 1.15, 1.2, 0.45))]), wood], [merge(Array.from({ length: 4 }, (_, i) => box(0.35, 0.06, 1.7, -1.05 + i * 0.7, 2.4, 0.1, 0.22))), red], [merge(Array.from({ length: 4 }, (_, i) => box(0.35, 0.06, 1.7, -0.7 + i * 0.7, 2.4, 0.1, 0.22))), white], [merge(Array.from({ length: 9 }, (_, i) => at(new T.SphereGeometry(0.13, 7, 5), -0.95 + (i % 5) * 0.46, 0.92, i > 4 ? 0.25 : -0.15))), flat(0xf08a2c)]];
  return K;
}

/* ---------- Cảnh vật ---------- */
export class World {
  constructor(scene, models) {
    this.scene = scene; this.scroll = 0; this.eye = 8; this.wave = 999;
    this.cur = Object.fromEntries(['top', 'low', 'sun', 'petal', 'ray'].map((k) => [k, new T.Color()]));
    Object.assign(this.cur, { sunI: 1, hemi: 1, star: 0, glow: 0, size: 0.998, snow: 0, pos: new T.Vector3(), disc: new T.Vector3() });
    scene.fog = new T.Fog(0xffffff, 42, 118);
    this.hemi = new T.HemisphereLight(0xffffff, 0x9bbf7a, 1);
    this.sun = new T.DirectionalLight(0xffffff, 1);
    this.sun.target.position.set(0, 0, -7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 16, bottom: -14, near: 1, far: 50 });
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    scene.add(this.hemi, this.sun, this.sun.target);
    this.buildSky();
    this.buildGround();
    this.lantern = new T.MeshBasicMaterial({ color: 0xe2342b });
    this.window = new T.MeshBasicMaterial({ color: 0x5a4a40 });
    this.buildPlaces(models);
    this.buildPetals();
    this.go(sceneAt(0), true);
  }
  /* Sang cảnh mới; now: đổi ngay, không có làn sóng */
  go(next, now = false) {
    const from = this.at || next; this.settle(); this.at = next; this.night = next.time === 3;
    TINTS.forEach((k) => { U[`a_${k}`].value.set(SEASONS[from.season][k]); U[`b_${k}`].value.set(SEASONS[next.season][k]); });
    U.uSnow.value.set(SEASONS[from.season].snow, SEASONS[next.season].snow);
    this.leaving = from.place !== next.place && !now ? this.places[from.place] : null;
    Object.values(this.places).forEach((p) => { p.root.visible = p === this.places[next.place] || p === this.leaving; });
    const S = SEASONS[next.season], M = TIMES[next.time]; this.goal = { top: S.sky[next.time][0], low: S.sky[next.time][1], sun: M.sun, petal: this.night && next.season === 1 ? 0xffe66a : S.petal, ray: M.ray, sunI: M.sunI, hemi: M.hemi, star: M.star, glow: M.glow, size: M.size, snow: S.snow, pos: M.pos, disc: M.disc };
    this.wave = now ? 999 : 4; if (now) this.blend(1); this.ranges();
  }
  /* Vẽ thử một lần mọi nơi chốn để lúc qua cửa không bị khựng */
  warm(renderer, camera) {
    const on = Object.values(this.places).map((p) => [p.root, p.root.visible]); on.forEach(([q]) => { q.visible = true; });
    renderer.render(this.scene, camera); on.forEach(([q, v]) => { q.visible = v; });
  }
  settle() { this.wave = 999; if (this.leaving) { this.leaving.root.visible = false; this.leaving = null; } }
  ranges() {
    U.uWave.value = this.wave; U.uEdge.value = this.wave < 150 ? 0.75 : 0;
    Object.values(this.places).forEach((p) => p.show.value.set(-1e4, 1e4)); if (this.leaving) { this.leaving.show.value.x = this.wave; this.places[this.at.place].show.value.y = this.wave; }
  }
  blend(k) {
    const c = this.cur, g = this.goal, t = this.tmp || (this.tmp = new T.Color());
    ['top', 'low', 'sun', 'petal', 'ray'].forEach((n) => c[n].lerp(t.set(g[n]), k)); ['sunI', 'hemi', 'star', 'glow', 'size', 'snow'].forEach((n) => { c[n] += (g[n] - c[n]) * k; });
    ['pos', 'disc'].forEach((n) => { c[n].x += (g[n][0] - c[n].x) * k; c[n].y += (g[n][1] - c[n].y) * k; c[n].z += (g[n][2] - c[n].z) * k; });
  }
  buildSky() {
    this.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: this.cur.top }, low: { value: this.cur.low }, ray: { value: this.cur.ray }, disc: { value: this.cur.disc }, size: { value: 0.998 }, star: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; uniform vec3 top, low, ray, disc; uniform float star, time, size;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 d = normalize(vP); float t = smoothstep(-0.16, 0.42, d.y);
          vec3 c = mix(low, top, t);
          float s = max(dot(d, normalize(disc)), 0.0);
          c += ray * (smoothstep(size, size + 0.0005, s) * 0.85 + pow(s, 60.0) * 0.26 + pow(s, 8.0) * 0.08);
          vec2 g = vec2(atan(d.x, -d.z) * 60.0, d.y * 60.0); vec2 id = floor(g); float r = h(id);
          float tw = 0.6 + 0.4 * sin(time * 2.0 + r * 40.0);
          c += star * step(0.955, r) * smoothstep(0.32, 0.0, length(fract(g) - 0.5)) * tw * smoothstep(0.0, 0.3, d.y);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), this.skyMat);
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // Núi xa kiểu tranh thuỷ mặc: 3 lớp, càng xa càng nhạt về màu chân trời.
    this.mountains = [0.28, 0.5, 0.72].map((mix, layer) => {
      const shape = new T.Shape();
      const W = 420;
      shape.moveTo(-W / 2, -60);
      for (let x = -W / 2; x <= W / 2; x += 3) {
        const n = Math.sin(x * 0.045 + layer * 2.1) * 9 + Math.sin(x * 0.11 + layer * 5.3) * 5 + Math.sin(x * 0.29 + layer) * 1.6;
        shape.lineTo(x, 7 + layer * 9 + n);
      }
      shape.lineTo(W / 2, -60);
      const m = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), new T.MeshBasicMaterial({ fog: false }));
      m.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', BASE_PROJECT); };
      m.position.set(0, -22, -170 - layer * 26);
      m.userData.mix = mix;
      this.scene.add(m);
      return m;
    });

    const cloudTex = canvasTexture(256, 128, (c) => {
      [[70, 80, 38], [110, 62, 48], [155, 70, 42], [190, 86, 30], [130, 88, 44]].forEach(([x, y, r]) => {
        const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      });
    });
    this.clouds = Array.from({ length: 9 }, () => {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
      const k = rand(26, 52);
      sp.scale.set(k, k * 0.45, 1);
      sp.position.set(rand(-120, 120), rand(26, 62), rand(-160, -120));
      this.scene.add(sp);
      return sp;
    });
  }
  buildGround() {
    const grassTex = canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(${Math.random() < 0.5 ? '40,90,30' : '255,255,190'},${rand(0.05, 0.16)})`;
        c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(1, 3), rand(3, 9), rand(-0.5, 0.5), 0, 7); c.fill();
      }
      c.fillStyle = 'rgba(30,80,20,.07)'; c.fillRect(0, 0, w, h / 2);
    });
    grassTex.wrapS = grassTex.wrapT = T.RepeatWrapping;
    grassTex.repeat.set(20, 20);
    this.grassTex = grassTex;
    this.grassMat = seasonal(lambert(0xffffff, { map: grassTex, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 3000 }), { tint: 'grass', snow: 0.55 });
    const grass = new T.Mesh(new T.PlaneGeometry(160, 160, 8, 60), this.grassMat);
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.02, -60); grass.receiveShadow = true;
    this.scene.add(grass);

    const pathTex = canvasTexture(512, 512, (c, w, h) => {
      c.fillStyle = '#b99f7e'; c.fillRect(0, 0, w, h);
      const rows = 8, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = r % 2 ? -50 : 0;
        while (x < w) {
          const bw = r % 2 ? 100 : 128;
          const l = rand(74, 82);
          c.fillStyle = `hsl(${rand(32, 40)},38%,${l}%)`;
          c.beginPath(); c.roundRect(x + 4, r * rh + 4, bw - 8, rh - 8, 9); c.fill();
          c.fillStyle = 'rgba(255,255,255,.22)';
          c.beginPath(); c.roundRect(x + 8, r * rh + 7, bw - 18, 6, 3); c.fill();
          x += bw;
        }
      }
    });
    pathTex.wrapS = pathTex.wrapT = T.RepeatWrapping;
    pathTex.repeat.set(1, 18);
    this.pathTex = pathTex;
    const width = LANE * 3 + 1.1;
    const path = new T.Mesh(new T.PlaneGeometry(width, 150, 1, 60), seasonal(lambert(0xffffff, { map: pathTex }), { snow: 0.42 }));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -58); path.receiveShadow = true;
    this.scene.add(path);
    [-1, 1].forEach((s) => {
      const curb = new T.Mesh(new T.BoxGeometry(0.34, 0.24, 150, 1, 1, 60), seasonal(lambert(0xd9cbb4)));
      curb.position.set(s * (width / 2 + 0.1), 0.1, -58); curb.receiveShadow = true;
      this.scene.add(curb);
    });
  }
  buildPlaces(models) {
    const prims = {}, woodMat = flat(0x8a5a3c), birch = flat(0xe9e0d2), rock = flat(0xa9a49c), L = { leaf: tinted('leaf'), leaf2: tinted('leaf2'), grass: tinted('grass') }; L.grass.color.setScalar(0.86);
    Object.entries(models).forEach(([name, scene]) => {
      prims[name] = [];
      scene.updateMatrixWorld(true);
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const c = o.material.color, hsl = c.getHSL({});
        const greenish = hsl.h > 0.3 && hsl.h < 0.56 && hsl.s > 0.2;
        let mat;
        if (name.startsWith('tree')) {
          const isLeaf = greenish || (name === 'tree_autumn' && c.b < 0.5);
          mat = isLeaf ? (name === 'tree_oak' || name === 'tree_autumn' ? L.leaf : L.leaf2) : (name === 'tree_autumn' ? birch : woodMat);
        } else if (greenish) mat = L.grass;
        else if (name.startsWith('rock')) mat = rock;
        else if (name === 'fence') mat = woodMat;
        else mat = flat(c.clone());
        prims[name].push({ geo: o.geometry, mat, m: o.matrixWorld.clone() });
      });
    });
    const ID = new T.Matrix4(); Object.entries(kits(this.window)).forEach(([name, parts]) => { prims[name] = parts.map(([geo, mat]) => ({ geo, mat, m: ID })); });

    /* Mỗi nơi chốn có bộ vật liệu riêng (cùng một chương trình shader) để ẩn, hiện theo làn sóng */
    const M = new T.Object3D(), sides = [-1, 1], len = CHUNK_LEN, tree = ['tree_oak', 'tree_fat', 'tree_autumn', 'tree_oak'], pines = ['tree_pine', 'tree_pine_tall'];
    const LAYOUT = {
      forest(add) { sides.forEach((s) => { for (let i = 0; i < 5; i++) add(pick(tree), s * rand(8.2, 11), -i * (len / 5) - rand(0, 4), rand(2.9, 4.1), undefined, rand(0.92, 1.12)); for (let i = 0; i < 9; i++) add(pick([...pines, 'tree_fat', 'tree_oak']), s * rand(13, 34), -rand(0, len), rand(3.6, 6.2)); for (let i = 0; i < 6; i++) add('bush_large', s * rand(5.9, 8.5), -rand(0, len), rand(1.8, 3)); for (let i = 0; i < 9; i++) add(pick(['flower_red', 'flower_red', 'mushroom_red']), s * rand(5.5, 9), -rand(0, len), rand(1.6, 2.4)); for (let i = 0; i < 2; i++) add(pick(['rock_small', 'rock_large']), s * rand(6.2, 13), -rand(0, len), rand(1.8, 3.4)); for (let i = 0; i < len / 2; i++) add('fence', s * 5.35, -i * 2, 2, PI / 2); }); },
      bamboo(add) { sides.forEach((s) => { for (let i = 0; i < 13; i++) add('bamboo', s * rand(6.9, 9.4), -i * (len / 13) - rand(0, 1.5), rand(0.85, 1.15)); for (let i = 0; i < 22; i++) add('bamboo', s * rand(10, 27), -rand(0, len), rand(1, 1.45)); for (let i = 0; i < 5; i++) add('rock_small', s * rand(5.7, 7), -rand(0, len), rand(1.5, 2.6)); for (let i = 0; i < 4; i++) add('bush_large', s * rand(5.8, 7.4), -rand(0, len), rand(1.5, 2.3)); }); },
      lake(add, n) { sides.forEach((s) => { add('water', 0, -len / 2, 1, s > 0 ? 0 : PI); add('bank', s * 6.1, -0.9, 1, 0); for (let i = 0; i < 17; i++) add('lotus', s * rand(7.4, 20), -rand(0, len), rand(0.8, 1.5)); for (let i = 0; i < 4; i++) add('rock_large', s * rand(8, 30), -rand(0, len), rand(1.6, 4)); for (let i = 0; i < 6; i++) add(pick(pines.concat('tree_oak')), s * rand(38, 50), -rand(0, len), rand(4.5, 7)); add('hill', s * 47, -rand(6, 26), 14, undefined, 0.3); add('boat', s * rand(10.5, 13), -rand(18, 27), 1, rand(-0.7, 0.7)); }); if (n % 2) add('pavilion', 11.5, -9, 1.05); else add('pavilion', -12, -10, 1.05); },
      village(add) { sides.forEach((s) => { const y = -s * PI / 2; add('tall', s * 10.4, -5, 1, y); add('house', s * 10, -12.2, 1, y); add('house', s * 10.6, -19, 1.05, y); add('tall', s * 10.2, -27, 0.95, y); for (let i = 0; i < 4; i++) add(pick(['house', 'tall']), s * rand(19, 32), -i * 8 - rand(0, 3), rand(1, 1.25), y + rand(-0.2, 0.2)); add('stall', s * 6.9, -rand(7.5, 9), 0.95, y); add('stall', s * 6.9, -23, 0.95, y); for (let i = 0; i < 3; i++) add('tree_oak', s * rand(13.8, 16.5), -i * 11 - rand(1, 5), rand(3.4, 4.4)); [-1.2, -15.6, -30.5].forEach((z) => add('bush_large', s * 7.3, z, 2)); }); },
      wall(add) { sides.forEach((s) => { add('wall', s * 8.2, 0, 1, 0); add('tower', s * 8.6, s > 0 ? -8 : -24, 1, 0); add('flag', s * 8.6, s > 0 ? -8 : -24, 1.1, 0, 1, 6.1); [-3, -16, -29].forEach((z) => add('flag', s * 7.6, z + s * 2, 0.8, 0, 1, 3.2)); add('hill', s * 31, -rand(4, 12), rand(15, 18), undefined, 0.85); add('hill', s * 27, -rand(18, 28), rand(11, 14), undefined, 0.75); for (let i = 0; i < 9; i++) add(pick(pines), s * rand(12, 18), -rand(0, len), rand(3.4, 5.6)); for (let i = 0; i < 3; i++) add('rock_large', s * rand(5.7, 6.5), -rand(0, len), rand(1.2, 2)); for (let i = 0; i < 4; i++) add('bush_large', s * rand(5.6, 6.4), -rand(0, len), rand(1.2, 1.8)); }); },
      field(add) { sides.forEach((s) => { for (let r = 0; r < 13; r++) for (let i = 0; i < 27; i++) add('crop', s * (6.6 + r * 1.75), -i * (len / 27) - rand(0, 0.3), rand(0.95, 1.3)); add('hut', s * 15, -rand(6, 24), 1.25, -s * PI / 2.6); for (let i = 0; i < 2; i++) add('hay', s * rand(8, 20), -rand(0, len), rand(0.9, 1.3)); for (let i = 0; i < 5; i++) add(pick(['tree_fat', 'tree_oak', 'tree_autumn']), s * rand(30, 40), -rand(0, len), rand(4, 6)); for (let i = 0; i < len / 2; i++) add('fence', s * 5.35, -i * 2, 2, PI / 2); }); },
    };
    this.places = {}; this.chunks = [];
    PLACES.forEach((name) => {
      const root = new T.Group(), show = { value: new T.Vector2(-1e4, 1e4) }, mats = new Map(); root.visible = false; this.scene.add(root); this.places[name] = { root, show };
      const own = (m) => { if (!mats.has(m)) { const c = m.clone(); mats.set(m, m === this.window ? this.windowIn(show) : seasonal(c, { tint: m.userData.tint, snow: m.userData.water ? 0.5 : 1, show })); } return mats.get(m); };
      for (let ci = 0; ci < CHUNKS; ci++) {
        const g = new T.Group(), place = {};
        LAYOUT[name]((what, x, z, scale, ry = rand(0, 6.28), sy = 1, y = 0) => { M.position.set(x, y, z); M.rotation.set(0, ry, 0); M.scale.set(scale, scale * sy, scale); M.updateMatrix(); (place[what] = place[what] || []).push(M.matrix.clone()); }, ci);
        Object.entries(place).forEach(([what, list]) => prims[what].forEach((p) => {
          const im = new T.InstancedMesh(p.geo, own(p.mat), list.length); list.forEach((mm, i) => im.setMatrixAt(i, mm.clone().multiply(p.m)));
          im.castShadow = !/flower|mushroom|water|crop|hill/.test(what); im.receiveShadow = true; im.frustumCulled = false; g.add(im);
        }));
        g.position.z = 14 - ci * len; root.add(g); this.chunks.push(g);
      }
    });
    this.buildLamps();
  }
  windowIn(show) {
    const m = this.window.clone(); (this.windows = this.windows || []).push(m);
    m.onBeforeCompile = (sh) => { sh.uniforms.uShow = show; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('#include <project_vertex>', '#include <project_vertex>\nvFar = -mvPosition.z;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFar; uniform vec2 uShow;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vFar < uShow.x || vFar > uShow.y) discard;'); };
    m.customProgramCacheKey = () => 'window'; return m;
  }
  buildLamps() {
    const post = new T.CylinderGeometry(0.07, 0.09, 3.5, 8);
    const bulb = new T.SphereGeometry(0.42, 16, 12); bulb.scale(1, 0.82, 1);
    const cap = new T.CylinderGeometry(0.2, 0.2, 0.1, 12);
    const arm = new T.BoxGeometry(1.1, 0.08, 0.08);
    const tassel = new T.CylinderGeometry(0.05, 0.09, 0.42, 6);
    const lacquer = seasonal(lambert(0x7c1f1b)), gold = seasonal(lambert(0xf0b93a));
    const glowTex = canvasTexture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,150,80,1)'); g.addColorStop(0.35, 'rgba(255,90,40,.45)'); g.addColorStop(1, 'rgba(255,60,20,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    });
    this.glowMat = new T.SpriteMaterial({ map: glowTex, fog: false, blending: T.AdditiveBlending, transparent: true, depthWrite: false });

    this.glowMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'mvPosition.y -= 0.0021 * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;');
    };

    for (let ci = 0; ci < CHUNKS; ci++) {
      const g = new T.Group();
      const parts = new Map([[lacquer, []], [gold, []], [this.lantern, []]]);
      [-1, 1].forEach((s) => [-4, -20].forEach((z) => {
        const mk = (geo, mat, x, y) => parts.get(mat).push(at(geo.clone(), s * 5.75 + x, y, z));
        mk(post, lacquer, 0, 1.75); mk(arm, lacquer, -s * 0.45, 3.4);
        mk(cap, gold, -s * 0.85, 3.2); mk(bulb, this.lantern, -s * 0.85, 2.85); mk(cap, gold, -s * 0.85, 2.5); mk(tassel, gold, -s * 0.85, 2.24);
        const glow = new T.Sprite(this.glowMat);
        glow.position.set(s * 4.9, 2.85, z); glow.scale.setScalar(2.6); g.add(glow);
      }));
      parts.forEach((list, mat) => { const m = new T.Mesh(merge(list), mat); m.castShadow = true; g.add(m); });
      g.position.z = 14 - ci * CHUNK_LEN; this.scene.add(g); this.chunks.push(g);
    }
  }
  buildPetals() {
    const N = 130;
    const shape = new T.CircleGeometry(0.1, 6); shape.scale(1, 0.62, 1);
    this.petalMat = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    this.petals = new T.InstancedMesh(shape, this.petalMat, N);
    this.petals.frustumCulled = false;
    this.petalData = Array.from({ length: N }, () => ({ x: rand(-13, 13), y: rand(0, 11), z: rand(-46, 8), s: rand(0.7, 1.5), p: rand(0, 6), v: rand(0.7, 1.5) }));
    this.pm = new T.Object3D();
    this.scene.add(this.petals);
  }
  update(dt, dz, t) {
    this.scroll += dz;
    this.pathTex.offset.y = (this.scroll * 18) / 150;
    this.grassTex.offset.y = (this.scroll * 20) / 160;
    this.chunks.forEach((c) => {
      c.position.z += dz;
      if (c.position.z > 14 + CHUNK_LEN) c.position.z -= CHUNK_LEN * CHUNKS;
    });
    if (this.wave < 400) { this.wave += dt * (45 + this.wave * 1.6); if (this.wave > 170) this.settle(); this.ranges(); }
    this.blend(1 - Math.exp(-3.4 * dt)); const c = this.cur, snow = c.snow, fly = this.night && this.at.season === 1; // đêm hè: đom đóm
    this.petalData.forEach((p, i) => {
      p.y -= p.v * dt * (fly ? 0 : 1 + snow * 0.9); p.z += dz * 0.75; p.x += Math.sin(t * (1.4 - snow * 0.7) + p.p) * dt * 0.9; if (fly) p.y += Math.sin(t * 1.7 + p.p * 3) * dt * 0.6;
      if (p.y < 0) p.y += 11;
      if (p.z > 9) p.z -= 55;
      this.pm.position.set(p.x, p.y, p.z);
      this.pm.rotation.set(t * p.v * 2 + p.p, t * p.v + p.p, p.p);
      if (snow > 0.5 || fly) this.pm.rotation.set(0, 0, 0);
      const s = p.s * (fly ? 0.5 + 0.45 * Math.sin(t * 3 + p.p * 5) : 1 - snow * 0.25); this.pm.scale.set(s, s * (1 + Math.max(snow, fly ? 1 : 0) * 0.6), s); this.pm.updateMatrix();
      this.petals.setMatrixAt(i, this.pm.matrix);
    });
    this.petals.instanceMatrix.needsUpdate = true;
    this.clouds.forEach((q) => { q.position.x += dt * 1.1; if (q.position.x > 140) q.position.x = -140; q.material.opacity = 0.85 - c.star * 0.65; q.material.color.set(0xffffff).lerp(c.low, 0.45); });

    this.scene.fog.color.copy(c.low);
    this.sun.color.copy(c.sun); this.sun.intensity = c.sunI; this.sun.position.copy(c.pos); this.hemi.intensity = c.hemi;
    this.petalMat.color.copy(c.petal);
    const u = this.skyMat.uniforms; u.star.value = c.star; u.time.value = t; u.size.value = c.size;
    this.glowMat.opacity = Math.min(1, c.glow * 0.6);
    this.lantern.color.setRGB(0.76 + c.glow * 0.14, 0.05 + c.glow * 0.09, 0.03 + c.glow * 0.02);
    const w = Math.min(1, Math.max(0, (c.glow - 0.4) / 1.1)); (this.windows || []).forEach((m) => m.color.setRGB(0.12 + w * 0.88, 0.09 + w * 0.5, 0.07 + w * 0.13));
    this.mountains.forEach((m) => m.material.color.copy(c.top).lerp(c.low, m.userData.mix));
  }
}
