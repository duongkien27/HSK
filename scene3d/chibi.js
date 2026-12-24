/* Dựng lưới cho nhân vật chibi: đầu, tóc từng lọn, áo, tay chân mềm, mặt vẽ. Không tải tệp mô hình nào.
   Đơn vị mét. Đầu: gốc ở tâm đầu, +z là phía mặt, +x là bên trái nhân vật. */
import * as T from '../assets/vendor/three-games.min.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = T.MathUtils;
const PI = Math.PI;
export const HEAD = { x: 0.268, y: 0.264, z: 0.256 };

/* ----- Vật liệu dùng chung: nhựa mờ, viền nét nâu như tranh ----- */
const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
// Tự sáng nhẹ để vùng khuất không xỉn
export const lift = (m, k = 0.13) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`); }; return m; };
lift(MAT);
const LINE = new T.MeshBasicMaterial({ color: 0x43261c, side: T.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 30 });
LINE.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * 0.0042;'); };
export function solid(geo, mat = MAT, line = true) {
  const g = new T.Group(), m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  if (line) { const o = new T.Mesh(geo, LINE); o.frustumCulled = false; g.add(o); }
  return g;
}

/* ----- Gom nhiều mảnh thành một lưới có màu theo đỉnh ----- */
export class Pile {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  add(geo, color, { at = V(), rot = [0, 0, 0], scale = [1, 1, 1], tint } = {}) {
    const m = new T.Matrix4().compose(at, new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(...scale)), base = this.p.length / 3, col = new T.Color(color), g = geo.clone().applyMatrix4(m), P = g.attributes.position, N = g.attributes.normal, v = V();
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k); this.p.push(v.x, v.y, v.z); const q = tint ? tint(v) : 1; this.c.push(col.r * q, col.g * q, col.b * q);
      v.fromBufferAttribute(N, k).normalize(); this.n.push(v.x, v.y, v.z);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(base + g.index.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(base + k);
    return this;
  }
  ball(r, color, x, y, z, sx = 1, sy = 1, sz = 1, rot) { return this.add(new T.SphereGeometry(r, 18, 14), color, { at: V(x, y, z), scale: [sx, sy, sz], rot }); }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
    return g;
  }
}
/* Lưới từ hàm f(u, v) → Vector3 */
function sheet(nu, nv, f) {
  const g = new T.BufferGeometry(), p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q.x, q.y, q.z); uv.push(q.u ?? i / nu, q.v ?? j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
// Khép đường nối dọc của hình tròn xoay: pháp tuyến hai mép phải bằng nhau.
function weld(g, nu, nv) { const N = g.attributes.normal, a = V(), b = V(); for (let j = 0; j <= nv; j++) { const i = j * (nu + 1), k = i + nu; a.fromBufferAttribute(N, i).add(b.fromBufferAttribute(N, k)).normalize(); N.setXYZ(i, a.x, a.y, a.z); N.setXYZ(k, a.x, a.y, a.z); } return g; }

/* Mặt đầu: tròn, má bầu, cằm nhỏ. az = 0 là chính diện, el = độ cao. */
export function skull(az, el, k = 1) {
  const c = Math.cos(el), y = Math.sin(el), cheek = 1 + 0.075 * Math.exp(-(((y + 0.42) / 0.32) ** 2)), jaw = 1 - 0.05 * smoothstep(-y, 0.6, 1);
  return V(HEAD.x * c * Math.sin(az) * cheek * jaw * k, HEAD.y * y * k, HEAD.z * c * Math.cos(az) * (Math.cos(az) > 0 ? 0.97 * jaw : 1) * k);
}

/* ----- Tóc ----- */
const ring = (v) => { const el = Math.asin(clamp(v.y / Math.max(0.01, v.length()), -1, 1)); return 0.86 + 0.16 * smoothstep(v.y, -0.25, 0.2) + 0.34 * Math.exp(-(((el - 0.72) / 0.13) ** 2)); };
/* Một lọn: path(t) tâm lọn, out(t) hướng ra ngoài; rộng w, dày d, nhọn dần về ngọn */
function lock(pile, color, path, out, w, d, { tip = 0.04, n = 18, root = 0.7 } = {}) {
  const m = 12, g = sheet(m, n, (u, t) => {
    const p = path(t), q = path(Math.min(1, t + 0.02)).sub(path(Math.max(0, t - 0.02))).normalize(), o = out(t).clone(); o.addScaledVector(q, -o.dot(q)).normalize();
    const s = V().crossVectors(q, o), a = -u * 2 * PI, k = Math.max(tip, t < 0.45 ? lerp(root, 1, smoothstep(t, 0, 0.45)) : Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.55) ** 2.4)));
    return p.addScaledVector(s, Math.cos(a) * w * k).addScaledVector(o, Math.sin(a) * d * Math.min(1, k * 1.2));
  });
  pile.add(weld(g, m, n), color, { tint: ring });
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/* Lọn ôm theo đầu từ (a0, e0) tới (a1, e1) */
const hug = (pile, c, a0, e0, a1, e1, w, d = 0.022, k = 1.07, lift = 0) => lock(pile, c, (t) => skull(lerp(a0, a1, t ** 1.25), lerp(e0, e1, t), k + lift * Math.sin(t * PI)), (t) => skull(lerp(a0, a1, t ** 1.25), lerp(e0, e1, t)), w, d, { root: 0.3 });
/* Lọn dài buông từ đầu xuống lưng */
function fall(pile, c, az, len, w, { wave = 0, flick = 0.03, e0 = 1.0, d = 0.028, seed = 0 } = {}) {
  const o = V(Math.sin(az), 0, Math.cos(az)), arc = 0.55;
  lock(pile, c, (t) => {
    let p; if (t < arc) p = skull(az, lerp(e0, -0.2, t / arc), 1.05);
    else { const q = (t - arc) / (1 - arc); p = skull(az, -0.2, 1.05); p.y -= q * len; p.addScaledVector(o, -0.075 * Math.sin(q * PI * 0.6) + (flick + 0.03) * q * q); }
    const s = wave * Math.sin(t * 13 + seed) * smoothstep(t, 0.35, 0.7); return p.add(V(o.z, 0, -o.x).multiplyScalar(s)).addScaledVector(o, Math.abs(s) * 0.4);
  }, () => o, w, d, { n: 26, tip: 0.1, root: 0.25 });
}
/* Mũ tóc phủ da đầu. line(az): độ cao chân tóc */
function cap(pile, c, line, puff = 1.055, upto) {
  const nu = 88, nv = 44;
  pile.add(weld(sheet(nu, nv, (u, v) => { const az = (u - 0.5) * 2 * PI, L = Math.min(1.5, line(az)), el = lerp(L - 0.05, PI / 2, v ** 1.5), k = smoothstep(el, L - 0.05, L + 0.07) * (upto ? 1 - smoothstep(el, upto, upto + 0.25) : 1); return skull(az, el, lerp(0.95, puff + 0.045 * Math.sin(clamp(el, 0, 1.5)), k)); }), nu, nv), c, { tint: ring });
}
const LONG = (az) => { const a = Math.abs(az); return a < 0.62 ? 0.62 : lerp(0.62, -0.6, smoothstep(a, 0.62, 1.7)) - (a > 1.7 ? 0.32 * smoothstep(a, 1.7, 2.7) + 0.07 * Math.cos(az * 11) : 0); };
const SHORT = (az) => { const a = Math.abs(az); return a < 0.55 ? 0.66 : a < 1.45 ? lerp(0.66, -0.02, smoothstep(a, 0.55, 1.12)) : lerp(-0.02, -0.66, smoothstep(a, 1.5, 2.1)); };
const sides = (f) => [1, -1].forEach(f);
/* Các kiểu mái */
// lấp khe giữa mái và tóc mai
const fill = (p, c) => sides((s) => { hug(p, c, s * 0.75, 1.3, s * 0.98, 0.16, 0.085, 0.024, 1.055); hug(p, c, s * 0.95, 1.2, s * 1.16, 0.02, 0.07, 0.022, 1.055); });
const BANG = {
  full(p, c) { for (let i = -4; i <= 4; i++) hug(p, c, i * 0.17, 1.42, i * 0.235 + 0.03, 0.22 - Math.abs(i) * 0.045, 0.05, 0.024, 1.09); },
  soft(p, c) { for (let i = -3; i <= 3; i++) hug(p, c, i * 0.2, 1.42, i * 0.29 + 0.07, 0.27 - Math.abs(i) * 0.07, 0.056, 0.024, 1.075); },
  part(p, c, s = 1) { fill(p, c); [[0.0, 0.62, 0.42], [0.06, 0.88, 0.2], [0.1, 1.08, -0.05]].forEach(([a, b, e]) => hug(p, c, s * (0.22 + a), 1.22, s * -b, e, 0.062, 0.026, 1.075)); [[0.3, 0.78, 0.36], [0.36, 0.98, 0.12], [0.4, 1.12, -0.1]].forEach(([a, b, e]) => hug(p, c, s * a, 1.2, s * b, e, 0.052, 0.024, 1.07)); },
  middle(p, c) { fill(p, c); sides((s) => [[0.5, 0.42], [0.78, 0.16], [1.02, -0.12]].forEach(([b, e], i) => hug(p, c, s * (0.05 + i * 0.05), 1.25, s * b, e, 0.056, 0.024, 1.075))); },
  swept(p, c, s = 1) { for (let i = 0; i < 6; i++) hug(p, c, s * (0.55 - i * 0.1), 1.05, s * (0.5 - i * 0.3), 0.44 - i * 0.03, 0.056, 0.03, 1.08, 0.035); },
  back(p, c) { for (let i = -3; i <= 3; i++) lock(p, c, (t) => skull(i * 0.24 * (1 - t * 0.3), lerp(0.62, 1.7, t), 1.05 + 0.07 * Math.sin(t * 2.6)), (t) => skull(i * 0.24, lerp(0.62, 1.7, t)), 0.045, 0.024, { root: 0.8 }); },
  crop(p, c) { for (let i = -4; i <= 4; i++) hug(p, c, i * 0.14, 1.15, i * 0.2 + 0.03, 0.5 + (i % 2 ? 0.03 : -0.03), 0.044, 0.026, 1.07); },
};
const nape = (p, c, low = -0.72, w = 0.05) => { for (let i = -4; i <= 4; i++) hug(p, c, PI + i * 0.26, 0.75, PI + i * 0.29, low + Math.abs(i) * 0.05, w, 0.022, 1.06); sides((s) => { hug(p, c, s * 1.3, 0.7, s * 1.24, -0.12, 0.034, 0.02, 1.06); hug(p, c, s * 1.62, 0.8, s * 1.75, -0.3, 0.05, 0.02, 1.065); }); };
const top = (p, c) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.35; lock(p, c, (t) => skull(a + t * 0.25, lerp(1.45, 0.68, t), 1.07 + 0.045 * Math.sin(t * PI)), (t) => skull(a, lerp(1.45, 0.68, t)), 0.055, 0.026); } };
const drape = (p, c, len, o = {}) => { const n = o.n || 11; for (let i = 0; i < n; i++) { const q = i / (n - 1) - 0.5, az = PI + q * 3.55; fall(p, c, az, len * (1 - Math.abs(q) * 0.22), o.w || 0.068, { ...o, seed: i * 1.9 }); } };
const tail = (p, c, from, dir, len, w, wave = 0) => { const o = dir.clone().normalize(); lock(p, c, (t) => from.clone().add(V(o.x * Math.sin(t * 1.9) * 0.13, 0.05 * Math.sin(t * 2.4) - t * t * len, o.z * Math.sin(t * 1.9) * 0.13)).add(V(o.z, 0, -o.x).multiplyScalar(wave * Math.sin(t * 9))), () => o, w, w * 0.8, { n: 22, root: 0.5, tip: 0.06 }); };
const HAIR = {
  short(p, c, b, s) { cap(p, c, SHORT); top(p, c); nape(p, c); BANG[b](p, c, s); },
  buzz(p, c) { cap(p, c, SHORT, 1.035); BANG.crop(p, c); },
  mullet(p, c, b, s) { cap(p, c, SHORT); top(p, c); nape(p, c, -0.95, 0.056); sides((q) => hug(p, c, q * 2.3, 0.2, q * 2.15, -0.98, 0.05, 0.024, 1.08)); BANG[b](p, c, s); },
  bob(p, c, b, s) { cap(p, c, LONG); drape(p, c, 0.13, { flick: -0.02, w: 0.072 }); sides((q) => fall(p, c, q * 1.32, 0.1, 0.05, { flick: -0.03 })); BANG[b](p, c, s); },
  long(p, c, b, s, o) { cap(p, c, LONG); drape(p, c, o.len || 0.36, o); sides((q) => fall(p, c, q * 1.3, (o.len || 0.36) * 0.78, 0.044, { wave: o.wave, flick: 0.02, seed: q })); BANG[b](p, c, s); },
  pony(p, c, b, s, o) { cap(p, c, LONG, 1.045); tail(p, c, V(0, 0.13, -0.27), V(0, 0, -1), o.len || 0.36, 0.075, o.wave); p.add(new T.TorusGeometry(0.036, 0.013, 10, 20), o.tie || 0xd8483a, { at: V(0, 0.135, -0.285), rot: [0.5, 0, 0] }); sides((q) => hug(p, c, q * 1.05, 0.9, q * 1.2, -0.42, 0.03, 0.02, 1.07)); BANG[b](p, c, s); },
  twin(p, c, b, s, o) { cap(p, c, LONG, 1.045); sides((q) => { tail(p, c, V(q * 0.24, 0.1, -0.1), V(q, 0, -0.25), 0.32, 0.058); p.add(new T.TorusGeometry(0.03, 0.012, 10, 20), o.tie || 0xf0a732, { at: V(q * 0.255, 0.11, -0.105), rot: [0, q * 1.4, 0] }); }); BANG[b](p, c, s); },
  bun(p, c, b, s, o) { cap(p, c, LONG, 1.045); const y = o.low ? -0.1 : 0.24, z = o.low ? -0.31 : -0.17; p.add(new T.SphereGeometry(0.09, 22, 16), c, { at: V(0, y, z), scale: [1.08, 0.9, 0.92], tint: (v) => 0.94 + 0.12 * Math.sin(Math.atan2(v.y - y, v.x) * 2 + v.distanceTo(V(0, y, z)) * 60) }); sides((q) => hug(p, c, q * 1.05, 0.9, q * 1.2, -0.3, 0.028, 0.02, 1.07)); BANG[b](p, c, s); },
  perm(p, c) { cap(p, c, LONG, 1.06); for (let i = 0; i < 96; i++) { const y = 1 - (i / 95) * 1.45, a = i * 2.39996, el = Math.asin(clamp(y, -1, 1)); if (Math.cos(a) > 0.1 && el < 0.5 || el < -0.45 && Math.abs(wrap(a)) < 1.7) continue; const q = skull(a, el, 1.09); p.add(new T.SphereGeometry(0.046 + 0.012 * ((i * 0.618) % 1), 12, 9), c, { at: q, tint: (v) => ring(v) * (0.9 + 0.12 * Math.sin(v.y * 90 + i)) }); } },
  bald(p, c) { cap(p, c, (az) => { const a = Math.abs(az); return a < 1.15 ? 1.9 : lerp(0.35, -0.6, smoothstep(a, 1.3, 2.1)); }, 1.05, 0.42); sides((q) => [1.35, 1.7, 2.1, 2.6].forEach((a, i) => hug(p, c, q * a, 0.42, q * (a + 0.05), [-0.1, -0.3, -0.5, -0.65][i], 0.055, 0.026, 1.06))); },
};

export function buildHead(k) {
  const p = new Pile(), skin = k.skin || 0xffdcc0, H = k.hair || {};
  p.add(weld(sheet(48, 32, (u, v) => skull((u - 0.5) * 2 * PI, lerp(-PI / 2, PI / 2, v))), 48, 32), skin);
  if (!/^(long|bob)$/.test(H.k)) sides((s) => { p.ball(0.05, skin, s * 0.29, -0.035, -0.01, 0.5, 1, 0.75); p.ball(0.028, new T.Color(skin).multiply(new T.Color(0xf7c6b4)), s * 0.311, -0.035, 0.006, 0.4, 1, 0.75); });
  const c = H.c ?? 0x2a1f20;
  HAIR[H.k || 'short'](p, c, H.b || 'swept', H.s || 1, H);
  if (k.glasses) {
    sides((s) => { p.add(new T.TorusGeometry(0.066, 0.0058, 8, 28), k.glasses, { at: V(s * 0.105, -0.03, 0.258), rot: [0, s * 0.3, 0], scale: [1.05, 0.92, 1] }); lock(p, k.glasses, (t) => V(s * lerp(0.168, 0.284, t ** 0.6), -0.02, lerp(0.242, 0.0, t)), () => V(s, 0, 0.3), 0.006, 0.005, { root: 1, tip: 1 }); });
    p.add(new T.CylinderGeometry(0.0045, 0.0045, 0.05, 6), k.glasses, { at: V(0, -0.025, 0.272), rot: [0, 0, PI / 2] });
  }
  if (k.beard) { for (let i = -3; i <= 3; i++) lock(p, k.beard, (t) => skull(i * 0.17, lerp(-0.6 - Math.abs(i) * 0.02, -0.98, t), 1.03).add(V(0, -t * (0.13 - Math.abs(i) * 0.03), t * 0.02)), () => V(0, 0, 1), 0.034, 0.024, { root: 0.35 }); sides((s) => lock(p, k.beard, (t) => skull(s * lerp(0.03, 0.34, t), lerp(-0.37, -0.52, t), 1.02), (t) => skull(s * 0.2, -0.4), 0.017, 0.014)); }
  if (k.clip) sides((s) => p.ball(0.03, k.clip, s * 0.03 + 0.2, 0.17, 0.16, 1, 0.75, 0.5));
  if (k.capN) { p.add(new T.CylinderGeometry(0.13, 0.155, 0.075, 28), 0xffffff, { at: V(0, 0.274, 0.06), rot: [0.16, 0, 0], scale: [1, 1, 0.8] }); p.add(new T.BoxGeometry(0.05, 0.015, 0.006), 0xd8433c, { at: V(0, 0.274, 0.188), rot: [0.16, 0, 0] }); p.add(new T.BoxGeometry(0.015, 0.05, 0.006), 0xd8433c, { at: V(0, 0.274, 0.188), rot: [0.16, 0, 0] }); }
  const g = solid(p.build());
  const face = new Face(k); g.add(face.mesh); g.face = face;
  return g;
}

/* ----- Mặt vẽ trên canvas, dán sát mặt đầu ----- */
const PX = 512, M = PX / 0.57, cx = (x) => PX / 2 + x * M, cy = (y) => (0.262 - y) * (PX / 0.524);
export class Face {
  constructor(k) {
    this.k = k; this.key = '';
    const c = this.canvas = document.createElement('canvas'); c.width = c.height = PX; this.g = c.getContext('2d');
    this.tex = new T.CanvasTexture(c); this.tex.colorSpace = T.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = T.LinearFilter;
    const geo = sheet(30, 26, (u, v) => { const q = skull(lerp(-1.2, 1.2, u), lerp(-1.1, 0.75, v), 1.006); q.u = q.x / 0.57 + 0.5; q.v = (q.y + 0.262) / 0.524; return q; });
    this.mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ map: this.tex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.renderOrder = 1;
    this.set({ lid: 0, open: 0, round: 0, wide: 0, smile: 0.6, x: 0, y: 0, brow: 0 });
  }
  /* Chỉ vẽ lại khi nét mặt đổi thấy được */
  set(s) {
    const q = [Math.round(s.lid * 5), Math.round(s.open * 7), Math.round(s.round * 3), Math.round(s.wide * 3), Math.round(s.smile * 4), Math.round(s.x * 5), Math.round(s.y * 4), Math.round(s.brow * 4)], key = q.join();
    if (key === this.key) return; this.key = key;
    this.draw({ lid: q[0] / 5, open: q[1] / 7, round: q[2] / 3, wide: q[3] / 3, smile: q[4] / 4, x: q[5] / 5, y: q[6] / 4, brow: q[7] / 4 }); this.tex.needsUpdate = true;
  }
  draw(s) {
    const { g, k } = this, girl = k.girl, old = k.old, line = '#4a2a20'; g.clearRect(0, 0, PX, PX); g.lineCap = g.lineJoin = 'round';
    // má hồng
    [-1, 1].forEach((d) => { const x = cx(d * 0.172), y = cy(-0.108), r = g.createRadialGradient(x, y, 2, x, y, 40); r.addColorStop(0, `rgba(245,120,105,${girl ? 0.5 : 0.34})`); r.addColorStop(1, 'rgba(245,120,105,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(x, y, 40, 27, 0, 0, 7); g.fill(); });
    [-1, 1].forEach((d) => this.eye(d, s));
    // lông mày
    g.strokeStyle = k.brow || line; g.lineWidth = girl ? 5.5 : old ? 9 : 8.5;
    [-1, 1].forEach((d) => { const y = cy(0.078 + s.brow * 0.018); g.beginPath(); g.moveTo(cx(d * 0.062), y + 5); g.quadraticCurveTo(cx(d * 0.11), y - 9, cx(d * 0.158), y + 4); g.stroke(); });
    // mũi
    g.strokeStyle = 'rgba(190,100,78,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx(-0.007), cy(-0.093)); g.quadraticCurveTo(cx(0), cy(-0.1), cx(0.007), cy(-0.093)); g.stroke();
    if (old) { g.strokeStyle = 'rgba(170,90,70,.4)'; g.lineWidth = 3.5; [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(cx(d * 0.055), cy(-0.1)); g.quadraticCurveTo(cx(d * 0.082), cy(-0.125), cx(d * 0.086), cy(-0.155)); g.stroke(); g.beginPath(); g.moveTo(cx(d * 0.075), cy(-0.088)); g.quadraticCurveTo(cx(d * 0.11), cy(-0.1), cx(d * 0.14), cy(-0.087)); g.stroke(); }); }
    // miệng
    const y = cy(-0.142), w = (34 + s.smile * 13 + s.wide * 8) * (1 - s.round * 0.5), h = s.open > 0.1 ? 13 + s.open * (36 + s.round * 8) : 0, up = s.smile * 7 * (1 - s.round);
    if (h < 6) { g.strokeStyle = girl ? '#b8453f' : '#8a3a2e'; g.lineWidth = 7; g.beginPath(); g.moveTo(PX / 2 - w * 0.78, y - up); g.quadraticCurveTo(PX / 2, y + up * 2.4 + 2, PX / 2 + w * 0.78, y - up); g.stroke(); return; }
    const lip = new Path2D(); lip.moveTo(PX / 2 - w, y - up); lip.quadraticCurveTo(PX / 2, y + up * 0.5 - s.round * 14, PX / 2 + w, y - up); lip.bezierCurveTo(PX / 2 + w * 0.95, y + h * 0.9, PX / 2 + w * 0.4, y + h, PX / 2, y + h); lip.bezierCurveTo(PX / 2 - w * 0.4, y + h, PX / 2 - w * 0.95, y + h * 0.9, PX / 2 - w, y - up); lip.closePath();
    g.fillStyle = '#8e2f30'; g.fill(lip); g.save(); g.clip(lip); g.fillStyle = '#ee8580'; g.beginPath(); g.ellipse(PX / 2, y + h + 4, w * 0.7, h * 0.48, 0, 0, 7); g.fill(); if (s.round < 0.5 && h > 14) { g.fillStyle = '#fff'; g.fillRect(PX / 2 - w * 0.62, y - up - 6, w * 1.24, 9 + up); } g.restore();
    g.strokeStyle = '#7a2c28'; g.lineWidth = 4.5; g.stroke(lip);
  }
  eye(d, s) {
    const { g, k } = this, girl = k.girl, x = cx(d * 0.105), y0 = cy(-0.028), W = (k.old ? 29 : 39), H = (k.old ? 38 : girl ? 56 : 51), o = 1 - s.lid, col = k.eye || '#4a2b1d', dark = '#24130f';
    if (o < 0.25) { g.strokeStyle = dark; g.lineWidth = 8; g.beginPath(); g.moveTo(x - W, y0 + 8); g.quadraticCurveTo(x, y0 + 26, x + W, y0 + 8); g.stroke(); return; }
    const h = H * (0.35 + 0.65 * o), y = y0 + (H - h) * 0.55, shape = () => { g.beginPath(); g.moveTo(x - W, y + h * 0.05); g.bezierCurveTo(x - W, y - h * 0.75, x - W * 0.6, y - h, x, y - h); g.bezierCurveTo(x + W * 0.6, y - h, x + W, y - h * 0.75, x + W, y + h * 0.05); g.bezierCurveTo(x + W * 0.95, y + h * 0.8, x + W * 0.5, y + h, x, y + h); g.bezierCurveTo(x - W * 0.5, y + h, x - W * 0.95, y + h * 0.8, x - W, y + h * 0.05); g.closePath(); };
    shape(); g.fillStyle = '#fffdfa'; g.fill(); g.save(); g.clip();
    const ix = x + s.x * 11 - d * 2, iy = y0 - s.y * 7 + 2, r = g.createLinearGradient(0, iy - H, 0, iy + H); r.addColorStop(0, dark); r.addColorStop(0.45, col); r.addColorStop(1, k.eye2 || '#b06a3c');
    g.fillStyle = r; g.beginPath(); g.ellipse(ix, iy, W * 0.84, H * 0.88, 0, 0, 7); g.fill(); g.fillStyle = dark; g.beginPath(); g.ellipse(ix, iy, W * 0.4, H * 0.46, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(60,30,20,.22)'; g.fillRect(x - W, y - h, W * 2, 13);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - 10, iy - H * 0.38, W * 0.29, H * 0.24, 0.3, 0, 7); g.fill(); g.beginPath(); g.arc(ix + 12, iy + H * 0.38, 5, 0, 7); g.fill(); g.restore();
    g.strokeStyle = dark; g.lineWidth = girl ? 9.5 : 8; g.beginPath(); g.moveTo(x - W - 1, y - h * 0.12); g.bezierCurveTo(x - W * 0.95, y - h * 0.85, x - W * 0.5, y - h - 1, x, y - h - 1); g.bezierCurveTo(x + W * 0.5, y - h - 1, x + W * 0.95, y - h * 0.85, x + W + 1, y - h * 0.12); g.stroke();
    if (girl) { g.lineWidth = 6; g.beginPath(); g.moveTo(x + d * (W - 1), y - h * 0.35); g.lineTo(x + d * (W + 13), y - h * 0.62); g.stroke(); }
    g.strokeStyle = 'rgba(74,42,32,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - W * 0.5, y + h * 0.93); g.quadraticCurveTo(x, y + h * 1.06, x + W * 0.5, y + h * 0.93); g.stroke();
  }
}

/* ----- Thân áo: gốc ở khớp hông, vẽ hoạ tiết theo vòng thân (giữa ngực ở u = 0,5) ----- */
export const NECK = 0.375;
const TW = 1024, TH = 512, Y0 = -0.09, Y1 = 0.4, ty = (y) => TH - ((y - Y0) / (Y1 - Y0)) * TH, tx = (x) => TW / 2 + x * 1110;
const hex = (c) => `#${new T.Color(c).getHexString()}`;
const shade = (c, k) => hex(new T.Color(c).multiplyScalar(k).getHex());
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(tx(x), ty(y)) : g.moveTo(tx(x), ty(y)))); g.closePath(); g.fill(); };
const seam = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(tx(x), ty(y)) : g.moveTo(tx(x), ty(y)))); g.stroke(); };
const dots = (g, c, r, pts) => { g.fillStyle = c; pts.forEach(([x, y]) => { g.beginPath(); g.arc(tx(x), ty(y), r, 0, 7); g.fill(); }); };
const collar = (g, c) => [-1, 1].forEach((s) => { poly(g, c, [[0, 0.33], [s * 0.05, 0.4], [s * 0.1, 0.36], [s * 0.052, 0.27]]); seam(g, shade(c, 0.72), 4, [[0, 0.33], [s * 0.052, 0.27], [s * 0.1, 0.36]]); });
const PAINT = {
  tee() {},
  sweater(g, c) { for (let x = -0.46; x < 0.46; x += 0.018) seam(g, shade(c, 0.86), 3, [[x, -0.09], [x, -0.03]]); seam(g, shade(c, 0.8), 4, [[-0.5, -0.028], [0.5, -0.028]]); },
  hsk(g, c) { PAINT.sweater(g, c); g.fillStyle = '#c9402f'; g.font = '800 118px Inter,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HSK', TW / 2, ty(0.16)); },
  shirt(g, c, k) { seam(g, shade(c, 0.8), 4, [[0.016, 0.33], [0.016, -0.09]]); dots(g, k.btn || shade(c, 0.62), 7, [[0, 0.24], [0, 0.17], [0, 0.1], [0, 0.03]]); collar(g, c); },
  polo(g, c, k) { seam(g, shade(c, 0.75), 4, [[0.016, 0.33], [0.016, 0.2], [-0.016, 0.2]]); dots(g, '#fff', 6, [[0, 0.27], [0, 0.23]]); collar(g, k.in || c); },
  suit(g, c, k) { poly(g, hex(k.in || 0xffffff), [[-0.085, 0.4], [0.085, 0.4], [0, 0.13]]); if (k.tie) { poly(g, hex(k.tie), [[-0.014, 0.34], [0.014, 0.34], [0.024, 0.2], [0, 0.14], [-0.024, 0.2]]); poly(g, shade(k.tie, 1.3), [[-0.018, 0.35], [0.018, 0.35], [0.011, 0.315], [-0.011, 0.315]]); } collar(g, hex(k.in || 0xffffff));
    [-1, 1].forEach((s) => { poly(g, shade(c, 1.22), [[s * 0.085, 0.4], [s * 0.135, 0.33], [s * 0.098, 0.27], [0, 0.12]]); seam(g, shade(c, 0.6), 4, [[s * 0.085, 0.4], [s * 0.135, 0.33], [s * 0.098, 0.27], [0, 0.12]]); seam(g, shade(c, 0.7), 5, [[s * 0.07, 0.03], [s * 0.13, 0.035]]); }); seam(g, shade(c, 0.6), 4, [[0, 0.12], [0.006, -0.09]]); dots(g, k.btn || shade(c, 0.5), 8, [[0.016, 0.08], [0.016, 0.01]]); },
  cardigan(g, c, k) { poly(g, hex(k.in || 0xffffff), [[-0.08, 0.4], [0.08, 0.4], [0.05, 0.2], [0.045, -0.09], [-0.045, -0.09], [-0.05, 0.2]]); [-1, 1].forEach((s) => seam(g, shade(c, 0.72), 13, [[s * 0.085, 0.4], [s * 0.055, 0.2], [s * 0.05, -0.09]])); },
  knit(g, c) { PAINT.sweater(g, c); collar(g, '#fffaf0'); [-1, 1].forEach((s) => { poly(g, '#fffaf0', [[0, 0.315], [s * 0.05, 0.345], [s * 0.055, 0.28]]); seam(g, '#fffaf0', 9, [[0, 0.31], [s * 0.022, 0.21]]); }); },
  zip(g, c) { seam(g, shade(c, 0.62), 12, [[0, 0.4], [0, -0.09]]); seam(g, '#e9ebee', 4, [[0, 0.4], [0, -0.09]]); [-1, 1].forEach((s) => seam(g, shade(c, 0.72), 6, [[s * 0.075, 0.09], [s * 0.1, 0.0]])); },
  puffer(g, c) { for (let y = -0.05; y < 0.34; y += 0.062) { seam(g, shade(c, 0.74), 6, [[-0.5, y], [0.5, y]]); seam(g, shade(c, 1.14), 9, [[-0.5, y + 0.034], [0.5, y + 0.034]]); } PAINT.zip(g, c); },
  lab(g, c, k) { PAINT.suit(g, c, { ...k, btn: '#b9c0c6' }); [-1, 1].forEach((s) => seam(g, '#3c4650', 8, [[s * 0.07, 0.38], [s * 0.06, 0.24], [s * 0.02, 0.18]])); dots(g, '#3c4650', 16, [[0.02, 0.17]]); dots(g, '#cfd6db', 9, [[0.02, 0.17]]); },
  nurse(g, c) { seam(g, shade(c, 0.75), 5, [[0.09, 0.4], [0.05, 0.28], [0.05, -0.09]]); collar(g, '#ffffff'); poly(g, '#fff', [[-0.12, 0.2], [-0.06, 0.2], [-0.06, 0.15], [-0.12, 0.15]]); poly(g, '#d8433c', [[-0.095, 0.195], [-0.085, 0.195], [-0.085, 0.155], [-0.095, 0.155]]); poly(g, '#d8433c', [[-0.11, 0.18], [-0.07, 0.18], [-0.07, 0.17], [-0.11, 0.17]]); },
  apron(g, c, k) { collar(g, c); const a = hex(k.in); poly(g, a, [[-0.075, 0.27], [0.075, 0.27], [0.13, 0.12], [0.2, 0.1], [0.2, -0.09], [-0.2, -0.09], [-0.2, 0.1], [-0.13, 0.12]]); [-1, 1].forEach((s) => seam(g, a, 15, [[s * 0.07, 0.27], [s * 0.085, 0.4]])); poly(g, shade(k.in, 0.82), [[-0.08, 0.08], [0.08, 0.08], [0.07, 0], [-0.07, 0]]); },
  tang(g, c) { seam(g, shade(c, 0.6), 5, [[0, 0.36], [0, -0.09]]); [0.27, 0.19, 0.11, 0.03].forEach((y) => { seam(g, '#e8c27a', 7, [[-0.035, y], [0.035, y]]); dots(g, '#e8c27a', 9, [[-0.035, y], [0.035, y], [0, y]]); }); },
  floral(g, c) { for (let i = 0; i < 90; i++) { const x = ((i * 0.7549) % 1 - 0.5) * 0.92, y = -0.08 + ((i * 0.5698) % 1) * 0.46; dots(g, ['#ffd9e0', '#fff1c9', '#f7a7b8'][i % 3], 9, [[x - 0.007, y], [x + 0.007, y], [x, y + 0.009], [x, y - 0.009]]); dots(g, '#e8a13a', 5, [[x, y]]); } },
  stripe(g, c, k) { g.fillStyle = hex(k.in || 0xffffff); for (let y = -0.08; y < 0.3; y += 0.06) g.fillRect(0, ty(y + 0.026), TW, 0.026 / 0.49 * TH); },
};
export function buildTorso(k) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'), col = hex(k.c), coat = k.t === 'puffer';
  g.fillStyle = col; g.fillRect(0, 0, TW, TH); (PAINT[k.t] || PAINT.tee)(g, col, k);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const f = k.girl ? 1 : 1.05, w = coat ? 1.13 : 1;
  const R = [[-0.09, 0.02], [-0.09, coat ? 0.165 : 0.148], [-0.05, 0.156], [0.02, k.girl ? 0.142 : 0.15], [0.09, k.girl ? 0.134 : 0.148], [0.17, 0.143], [0.24, 0.141], [0.295, 0.13], [0.33, 0.104], [0.352, 0.074], [0.37, 0.058], [0.4, 0.052]];
  const at = (v) => { const q = v * (R.length - 1), i = Math.min(R.length - 2, Math.floor(q)), a = R[Math.max(0, i - 1)], b = R[i], d = R[i + 1], e = R[Math.min(R.length - 1, i + 2)], t = q - i, h = (n) => 0.5 * (2 * b[n] + (d[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * t * t + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * t * t * t); return i < 1 ? [lerp(b[0], d[0], t), lerp(b[1], d[1], t)] : [h(0), h(1)]; };
  const geo = weld(sheet(40, 44, (u, v) => { const [y, r] = at(v), a = (u - 0.5) * 2 * PI, q = V(Math.sin(a) * r * f * w, y, Math.cos(a) * r * 0.84 * w); q.u = u; q.v = (y - Y0) / (Y1 - Y0); return q; }), 40, 44);
  const grp = solid(geo, lift(new T.MeshStandardMaterial({ map: tex, roughness: 0.85 })));
  const p = new Pile(), rim = k.rim ?? new T.Color(k.c).multiplyScalar(0.86).getHex(), skin = k.skin;
  p.add(new T.CylinderGeometry(0.044, 0.048, 0.1, 18), skin, { at: V(0, 0.4, 0) });
  p.add(new T.TorusGeometry(coat ? 0.074 : 0.057, coat ? 0.026 : 0.0125, 10, 26), rim, { at: V(0, coat ? 0.37 : 0.366, 0.002), rot: [PI / 2 + 0.12, 0, 0] });
  if (k.scarf !== undefined) { [[0.352, 0.088, 0.036], [0.386, 0.08, 0.032]].forEach(([y, a, b], i) => p.add(new T.TorusGeometry(a, b, 12, 28), k.scarf, { at: V(0, y, 0.008), rot: [PI / 2 + (i ? 0.05 : 0.2), 0, 0] })); lock(p, k.scarf, (t) => V(0.045 + t * 0.02, 0.36 - t * 0.23, (coat ? 0.12 : 0.1) + 0.045 * Math.sin(Math.min(1, t * 2.2) * PI / 2)), () => V(0, 0.2, 1), 0.04, 0.015, { root: 0.8, tip: 0.85 }); for (let i = -2; i <= 2; i++) p.add(new T.CylinderGeometry(0.0045, 0.0045, 0.035, 6), k.scarf, { at: V(0.066 + i * 0.013, 0.118, coat ? 0.166 : 0.146) }); }
  if (k.neckerchief) { p.add(new T.TorusGeometry(0.06, 0.017, 10, 24), k.neckerchief, { at: V(0, 0.366, 0.004), rot: [PI / 2 + 0.15, 0, 0] }); sides((s) => p.add(new T.ConeGeometry(0.03, 0.07, 10), k.neckerchief, { at: V(0.03 + s * 0.022, 0.32, 0.1), rot: [0.2, 0, s * 0.5], scale: [1, 1, 0.5] })); }
  if (k.pack) { p.ball(0.12, 0x4a6a58, 0, 0.2, -0.19, 1.05, 1.35, 0.72); p.ball(0.075, 0x3a5546, 0, 0.13, -0.265, 1.15, 0.9, 0.55); sides((s) => lock(p, 0x3a5546, (t) => { const a = lerp(-0.6, PI + 0.5, t); return V(s * 0.092, 0.2 + Math.sin(a) * 0.145, 0.0 + Math.cos(a) * -0.142); }, () => V(s * 0.3, 0.4, 0.4), 0.017, 0.01, { root: 1, tip: 1, n: 24 })); }
  grp.add(solid(p.build()));
  return grp;
}

/* ----- Tay chân: ống mềm uốn theo khớp. rings: [u, bán kính, màu] ----- */
const A = V(), B = V(), C = V(), K = V(), P = V(), D = V(), N1 = V(), N2 = V();
export class Limb {
  constructor(rings) {
    const cap = rings[0]; rings = this.r = [[-0.09, 0.004, cap[2], -2], [-0.075, cap[1] * 0.55, cap[2], -1], [-0.04, cap[1] * 0.86, cap[2], -0.5], ...rings];
    for (let i = 3; i < rings.length - 1; i++) { const a = rings[i], b = rings[i + 1]; if (b[0] - a[0] > 0.07 && a[2] === b[2]) rings.splice(i + 1, 0, [a[0] + 0.05, lerp(a[1], b[1], 0.05 / (b[0] - a[0])), a[2]]); } /* thêm vòng để khuỷu, gối cong mượt */ this.m = 14; const n = rings.length, m = this.m + 1, col = [], ix = [], c = new T.Color();
    rings.forEach(([, , h]) => { c.set(h); for (let i = 0; i < m; i++) col.push(c.r, c.g, c.b); });
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < this.m; i++) { const a = j * m + i, b = a + 1, d = a + m, e = d + 1; ix.push(a, b, d, b, e, d); }
    const g = this.geo = new T.BufferGeometry(); this.p = new T.BufferAttribute(new Float32Array(n * m * 3), 3); this.n = new T.BufferAttribute(new Float32Array(n * m * 3), 3); this.p.usage = this.n.usage = T.DynamicDrawUsage;
    g.setAttribute('position', this.p); g.setAttribute('normal', this.n); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); this.group = solid(g);
  }
  set(a, b, c, side) {
    // Đường cong đi gần khớp giữa: khuỷu và gối tròn chứ không gãy góc
    K.copy(b).multiplyScalar(2).addScaledVector(a, -0.5).addScaledVector(c, -0.5).lerp(b, 0.35);
    let o = 0; const m = this.m;
    this.r.forEach(([u, r, , tilt = 0]) => {
      const q = 1 - u; P.copy(a).multiplyScalar(q * q).addScaledVector(K, 2 * q * u).addScaledVector(c, u * u);
      D.copy(K).sub(a).multiplyScalar(q).addScaledVector(A.copy(c).sub(K), u).normalize();
      N1.copy(side).addScaledVector(D, -side.dot(D)).normalize(); N2.crossVectors(D, N1);
      for (let i = 0; i <= m; i++) { const w = (i / m) * 2 * PI, x = Math.cos(w), y = Math.sin(w); B.copy(N1).multiplyScalar(x).addScaledVector(N2, y); this.n.setXYZ(o, B.x + D.x * tilt, B.y + D.y * tilt, B.z + D.z * tilt); C.copy(P).addScaledVector(B, r); this.p.setXYZ(o++, C.x, C.y, C.z); }
    });
    this.p.needsUpdate = this.n.needsUpdate = true;
  }
}

/* ----- Bàn tay mũm mĩm có đủ 5 ngón: trục Y là hướng ngón, Z là lòng bàn tay ----- */
const BALL = new T.SphereGeometry(1, 12, 9), PILL = (() => { const g = new T.SphereGeometry(1, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (p.getY(i) > 0 ? 0.9 : p.getY(i) < 0 ? -0.9 : 0)); return g; })();
export class Hand {
  constructor(side, skin) {
    this.side = side; this.parts = [[BALL], ...Array.from({ length: 10 }, () => [PILL])]; let n = 0; const ix = []; this.parts.forEach(([g]) => { for (let i = 0; i < g.index.count; i++) ix.push(n + g.index.getX(i)); n += g.attributes.position.count; });
    const c = new T.Color(skin), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(col, i * 3);
    this.p = new T.BufferAttribute(new Float32Array(n * 3), 3); this.n = new T.BufferAttribute(new Float32Array(n * 3), 3); const g = new T.BufferGeometry(); g.setAttribute('position', this.p); g.setAttribute('normal', this.n); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(ix); this.group = solid(g); this.key = '';
  }
  bend(curl) {
    const key = curl.map((c) => Math.round(c * 24)).join(); if (key === this.key) return; this.key = key;
    const s = -this.side, M4 = [], mk = (o, q, sc) => new T.Matrix4().compose(o, q, sc), X = V(1, 0, 0), R = 0.0135, L = 0.0245;
    M4.push(mk(V(0, 0.036, 0), new T.Quaternion(), V(0.037, 0.041, 0.024)));
    for (let f = 0; f < 5; f++) {
      const c = clamp(curl[f], -0.2, 2.1), base = f ? V(s * (0.0255 - (f - 1) * 0.017), 0.062 - Math.abs(f - 2.3) * 0.003, 0) : V(s * 0.03, 0.022, 0.004), k = [0.95, 1, 1.1, 1.02, 0.84][f];
      const q = f ? new T.Quaternion().setFromAxisAngle(V(0, 0, 1), s * -(0.11 - (f - 1) * 0.073) * (1 - Math.min(1, c))) : new T.Quaternion().setFromAxisAngle(V(0, 0, 1), s * -0.85).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), s * -0.5));
      const r = f ? R : R * 1.12; let o = base.clone();
      for (let j = 0; j < 2; j++) { q.multiply(new T.Quaternion().setFromAxisAngle(X, c * (j ? 0.75 : 0.85))); const d = V(0, L * k, 0).applyQuaternion(q); M4.push(mk(o.clone().addScaledVector(d, 0.5), q.clone(), V(r, L * k * 0.62, r))); o.add(d); }
    }
    let i = 0; const v = V(), nm = new T.Matrix4(); this.parts.forEach(([g], j) => { const p = g.attributes.position, n = g.attributes.normal; nm.copy(M4[j]).invert().transpose(); for (let q = 0; q < p.count; q++, i++) { v.fromBufferAttribute(p, q).applyMatrix4(M4[j]); this.p.setXYZ(i, v.x, v.y, v.z); v.fromBufferAttribute(n, q).transformDirection(nm); this.n.setXYZ(i, v.x, v.y, v.z); } });
    this.p.needsUpdate = this.n.needsUpdate = true;
  }
}
export function buildShoe(c, sole) { const q = new T.Color(c), p = new Pile(); sole ??= q.r + q.g + q.b < 0.75 ? q.clone().multiplyScalar(0.45).getHex() : 0xf7f1e6; p.ball(0.062, c, 0, 0.0, 0.03, 0.86, 0.78, 1.36); p.ball(0.05, c, 0, 0.03, -0.012, 0.95, 0.95, 0.95); p.add(new T.CylinderGeometry(0.056, 0.058, 0.02, 22), sole, { at: V(0, -0.044, 0.03), scale: [0.95, 1, 1.48] }); return solid(p.build()); }
export function buildSkirt(c, len) { const g = weld(sheet(48, 8, (u, v) => { const a = (u - 0.5) * 2 * PI, r = lerp(0.225, 0.146, v) + 0.007 * Math.sin(a * 14) * (1 - v); return V(Math.sin(a) * r, lerp(-len, 0.03, v), Math.cos(a) * r * 0.9); }), 48, 8); const p = new Pile(); p.add(g, c, { tint: (v) => 0.9 + 0.1 * Math.sin(Math.atan2(v.x, v.z) * 14) }); p.add(new T.CircleGeometry(0.2, 24), new T.Color(c).multiplyScalar(0.5), { at: V(0, -len + 0.012, 0), rot: [PI / 2, 0, 0] }); return solid(p.build()); }
export function buildHips(c) { const p = new Pile(); p.ball(0.142, c, 0, -0.045, 0, 1, 0.62, 0.86); return solid(p.build()); }
