/* Kiến trúc Bắc Kinh dựng bằng code cho game Du lịch Trung Quốc: ngõ hutong, cổng thành, điện Thái Hòa, Trường Thành.
   Các khối cùng vật liệu được gộp lại nên cả khu phố chỉ tốn vài chục lệnh vẽ. */
import * as T from '../assets/vendor/three-games.min.js';
import { canvasTexture, lambert } from './shell.js';
import { at, ball, box, cone, cyl, merge, tileRoof } from './vietnam.js';

const PI = Math.PI;
export const FONT = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const KAI = `"Kaiti SC", KaiTi, STKaiti, "Noto Serif SC", ${FONT}`;

export function kit() {
  const m = new Map();
  return {
    put(mat, ...g) { if (!m.has(mat)) m.set(mat, []); m.get(mat).push(...g); },
    build(parent, shadow = true) { m.forEach((g, mat) => { const o = new T.Mesh(merge(g), mat); o.castShadow = shadow; o.receiveShadow = true; parent.add(o); }); return parent; },
  };
}
const repeat = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
const noise = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

/* ---------- Chất liệu ---------- */
export const roofTex = (hue, sat, light) => repeat(canvasTexture(256, 256, (c) => {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * 32, y = j * 32, k = noise(i, j);
    c.fillStyle = `hsl(${hue + k * 6} ${sat}% ${light + k * 7}%)`; c.fillRect(x, y, 32, 32);
    c.fillStyle = `hsl(${hue + 6} ${sat}% ${light + 20}%)`; c.fillRect(x + 7, y, 6, 30);
    c.fillStyle = `hsl(${hue - 10} ${sat}% ${light * 0.5}%)`; c.fillRect(x + 23, y, 9, 32); c.fillRect(x, y + 29, 32, 3);
  }
}));
const brickTex = () => repeat(canvasTexture(256, 256, (c) => {
  c.fillStyle = '#8b8d8c'; c.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const k = noise(i, j); c.fillStyle = `hsl(${200 + k * 20} ${3 + k * 4}% ${58 + k * 10}%)`; c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); }
}));
const paveTex = (h, s, l) => repeat(canvasTexture(256, 256, (c) => {
  c.fillStyle = `hsl(${h} ${s}% ${l - 13}%)`; c.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const k = noise(i + 9, j); c.fillStyle = `hsl(${h} ${s}% ${l + k * 6}%)`; c.fillRect(i * 64 + (j % 2) * 32 + 1.5, j * 64 + 1.5, 61, 61); }
}));
/* Đấu củng và xà sơn xanh lục dưới mái */
const beamTex = () => repeat(canvasTexture(256, 128, (c) => {
  c.fillStyle = '#17506b'; c.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 4; i++) {
    const x = i * 64; c.fillStyle = i % 2 ? '#1c7a63' : '#2563a0'; c.fillRect(x + 3, 60, 58, 64);
    c.strokeStyle = '#f3c74e'; c.lineWidth = 3; c.strokeRect(x + 6, 63, 52, 58); c.beginPath(); c.arc(x + 32, 92, 14, 0, 7); c.stroke();
    c.fillStyle = '#e8b93f'; c.beginPath(); c.arc(x + 32, 92, 6, 0, 7); c.fill();
    for (let k = 0; k < 2; k++) { c.fillStyle = k ? '#2f8f78' : '#2d72b5'; const y = 8 + k * 24; c.beginPath(); c.moveTo(x + 6 + k * 8, y); c.lineTo(x + 58 - k * 8, y); c.lineTo(x + 46 - k * 6, y + 22); c.lineTo(x + 18 + k * 6, y + 22); c.fill(); }
  }
}));
/* Cửa bàn khoa đỏ son */
const doorTex = () => repeat(canvasTexture(128, 256, (c) => {
  c.fillStyle = '#9c2319'; c.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 2; i++) {
    const x = i * 64; c.fillStyle = '#5f120d'; c.fillRect(x + 7, 12, 50, 146);
    c.strokeStyle = '#d99a38'; c.lineWidth = 2.5; for (let k = -3; k < 8; k++) { c.save(); c.beginPath(); c.rect(x + 7, 12, 50, 146); c.clip(); c.beginPath(); c.moveTo(x + k * 18, 12); c.lineTo(x + k * 18 + 146, 158); c.moveTo(x + 64 - k * 18, 12); c.lineTo(x + 64 - k * 18 - 146, 158); c.stroke(); c.restore(); }
    c.strokeStyle = '#e8b93f'; c.strokeRect(x + 7, 12, 50, 146); c.strokeRect(x + 9, 172, 46, 72); c.beginPath(); c.arc(x + 32, 208, 14, 0, 7); c.stroke();
  }
}));

export function materials() {
  const tex = (map, extra) => new T.MeshLambertMaterial(Object.assign({ map }, extra));
  return {
    gold: tex(roofTex(40, 88, 47)), grey: tex(roofTex(205, 7, 36)), brick: tex(brickTex()), beam: tex(beamTex()), door: tex(doorTex()),
    red: lambert(0xb5302a), wall: lambert(0xb23a2e), wood: lambert(0x7a2a1e), ridge: lambert(0xe0a02c), ridgeG: lambert(0x5b6062), stone: lambert(0xf1ece1), stoneD: lambert(0xcfc8b9),
    dark: lambert(0x2a1a1c), brass: lambert(0xf0bd45, { emissive: 0x3a2400 }), lantern: lambert(0xe2342b, { emissive: 0x7a0f0a }), leaf: lambert(0xe9b233), leaf2: lambert(0x7fa04a), trunk: lambert(0x6d4c3a), hill: lambert(0x7f9c6b), hill2: lambert(0x9bb39a), cloud: new T.MeshBasicMaterial({ color: 0xffffff, fog: false }),
  };
}

/* Mái bốn dốc có bờ nóc. run: bề sâu phần dốc; nhỏ hơn d/2 thì thành mái vòng quanh cho tầng dưới. */
export function hip(w, d, rise, y, { run = d / 2, lift = 0.5, x = 0, z = 0, seg = 26 } = {}) {
  const geo = new T.BoxGeometry(w, 0.22, d, seg, 1, 14), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), pz = p.getZ(i), ex = w / 2 - Math.abs(px), ez = d / 2 - Math.abs(pz), e = Math.min(ex, ez), a = Math.min(1, e / run);
    if (ex < ez) uv.setXY(i, pz / 1.6, e / 1.6); else uv.setXY(i, px / 1.6, e / 1.6);
    const corner = Math.max(0, 1 - Math.hypot(ex, ez) / (d * 0.42));
    p.setXYZ(i, px + x, p.getY(i) + y + rise * a * (0.58 + 0.42 * a) + lift * corner * corner, pz + z);
  }
  geo.computeVertexNormals(); return geo;
}
/* Bờ mái: bốn đường xéo ở góc và nóc ngang có đầu kìm */
export function ridges(k, mat, w, d, rise, y, { run = d / 2, lift = 0.5, x = 0, z = 0, top = true, s = 1 } = {}) {
  const n = 7, h = (e) => { const a = Math.min(1, e / run), c = Math.max(0, 1 - Math.hypot(e, e) / (d * 0.42)); return y + rise * a * (0.58 + 0.42 * a) + lift * c * c + 0.16; };
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    for (let i = 0; i < n; i++) {
      const e0 = (i / n) * run, e1 = ((i + 1) / n) * run, m = (e0 + e1) / 2, len = Math.hypot((e1 - e0) * Math.SQRT2, h(e1) - h(e0));
      const g = box(0.26 * s, 0.3 * s, len * 1.04); g.rotateX(Math.atan2(h(e1) - h(e0), (e1 - e0) * Math.SQRT2)); g.rotateY(Math.atan2(sx, sz));
      k.put(mat, g.translate(x + sx * (w / 2 - m), (h(e0) + h(e1)) / 2, z + sz * (d / 2 - m)));
    }
    for (let i = 0; i < 3; i++) { const e = 0.35 + i * 0.5 * s; k.put(mat, ball(0.16 * s, 1.5, x + sx * (w / 2 - e), h(e) + 0.25 * s, z + sz * (d / 2 - e))); }
  });
  if (top) { const L = w - d; k.put(mat, box(L + 0.3, 0.55 * s, 0.4 * s, x, y + rise + 0.25, z)); [-1, 1].forEach((q) => k.put(mat, box(0.5 * s, 1.15 * s, 0.46 * s, x + q * L / 2, y + rise + 0.55 * s, z), ball(0.34 * s, 1, x + q * (L / 2 - 0.22 * s), y + rise + 1.15 * s, z))); }
}

export function sign(text, { w = 3.2, h = 1.1, bg = '#17306b', ink = '#ffd768', edge = '#d99a2e', font = KAI, vertical = false } = {}) {
  const H = 160, W = Math.round(H * (vertical ? h / w : w / h));
  const t = canvasTexture(vertical ? H : W, vertical ? W : H, (c, cw, ch) => {
    c.fillStyle = edge; c.fillRect(0, 0, cw, ch); c.fillStyle = bg; c.fillRect(10, 10, cw - 20, ch - 20);
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = [...text].length, size = Math.min(118, (Math.max(cw, ch) - 40) / n); c.font = `700 ${size}px ${font}`;
    [...text].forEach((s, i) => { const o = (i - (n - 1) / 2) * size * 1.04; if (vertical) c.fillText(s, cw / 2, ch / 2 + o + 4); else c.fillText(s, cw / 2 + o, ch / 2 + 6); });
  });
  const side = lambert(0x9c6a1c), o = new T.Mesh(new T.BoxGeometry(w, h, 0.18), [side, side, side, side, new T.MeshBasicMaterial({ map: t }), side]);
  o.castShadow = true; return o;
}

const place = (geos, x, z, ry) => geos.map((g) => g.rotateY(ry).translate(x, 0, z));
const wrapKit = (k, x, z, ry) => ({ put: (m, ...g) => k.put(m, ...place(g, x, z, ry)) });
const lanternAt = (q, M, x, y, z, r = 0.34) => q.put(M.lantern, ball(r, 0.82, x, y, z)) || q.put(M.brass, cyl(r * 0.5, r * 0.5, 0.09, 8, x, y + r * 0.8, z), cyl(r * 0.5, r * 0.5, 0.09, 8, x, y - r * 0.8, z), cyl(0.035, 0.07, 0.42, 5, x, y - r * 0.8 - 0.26, z));

/* Nhà hutong, mặt trước quay về +z. kind: 0 cổng đỏ, 1 cửa sổ hoa, 2 tường gạch có cây thò ra */
export function hutong(kit0, M, x, z, ry, kind, w = 8) {
  const q = wrapKit(kit0, x, z, ry), d = 5.4, h = 3.7;
  const uvBox = (...a) => { const g = box(...a), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * a[0] / 2, uv.getY(i) * a[1] / 2); return g; };
  q.put(M.brick, uvBox(w, h, d, 0, h / 2, 0)); q.put(M.stoneD, box(w + 0.14, 0.42, d + 0.14, 0, 0.21, 0));
  q.put(M.grey, tileRoof(w + 0.7, d + 1.5, 1.7, h, { ends: 0.14, seg: 6 })); q.put(M.ridgeG, box(w + 0.7, 0.36, 0.34, 0, h + 1.9, 0), box(0.32, 0.8, 0.36, w / 2 + 0.2, h + 2.1, 0), box(0.32, 0.8, 0.36, -w / 2 - 0.2, h + 2.1, 0));
  const f = d / 2;
  q.put(M.beam, box(w - 0.4, 0.5, 0.16, 0, h - 0.4, f + 0.05));
  if (kind === 0) {
    q.put(M.wood, box(3, 3, 0.2, 0, 1.6, f + 0.06)); q.put(M.red, box(1.18, 2.6, 0.14, -0.63, 1.6, f + 0.16), box(1.18, 2.6, 0.14, 0.63, 1.6, f + 0.16));
    [-1, 1].forEach((s) => { q.put(M.brass, at(new T.TorusGeometry(0.13, 0.035, 5, 12), s * 0.28, 1.5, f + 0.26), ...[0, 1, 2].flatMap((r) => [0, 1].map((c) => ball(0.05, 1, s * (0.55 + c * 0.4), 0.8 + r * 0.95, f + 0.24)))); q.put(M.stoneD, box(0.5, 0.8, 0.7, s * 1.75, 0.4, f + 0.35), ball(0.32, 1, s * 1.75, 0.98, f + 0.4)); lanternAt(q, M, s * 1.95, 2.75, f + 0.5); });
    q.put(M.stone, box(3.4, 0.2, 1, 0, 0.1, f + 0.5));
  } else if (kind === 1) {
    [-1.95, 1.95].forEach((c) => { q.put(M.wood, box(2.5, 1.9, 0.16, c, 1.95, f + 0.04)); q.put(M.brass, box(2.2, 1.6, 0.1, c, 1.95, f + 0.09)); q.put(M.wood, ...[-0.72, -0.24, 0.24, 0.72].map((o) => box(0.09, 1.6, 0.1, c + o, 1.95, f + 0.13)), ...[-0.45, 0, 0.45].map((o) => box(2.2, 0.08, 0.1, c, 1.95 + o, f + 0.13))); });
    lanternAt(q, M, 0, 2.7, f + 0.45, 0.4);
  } else {
    q.put(M.red, box(1.3, 2.4, 0.16, -2.2, 1.3, f + 0.06)); q.put(M.stone, at(new T.TorusGeometry(0.72, 0.1, 6, 20), 1.6, 2.1, f + 0.05)); q.put(M.dark, at(new T.CircleGeometry(0.66, 20), 1.6, 2.1, f + 0.04)); q.put(M.wood, box(1.3, 0.07, 0.07, 1.6, 2.1, f + 0.07), box(0.07, 1.3, 0.07, 1.6, 2.1, f + 0.07));
  }
}

/* Cây ngân hạnh vàng */
export function ginkgo(k, M, x, z, s = 1, green = false) {
  const m = green ? M.leaf2 : M.leaf, r = noise(x, z);
  k.put(M.trunk, cyl(0.14 * s, 0.26 * s, 2.6 * s, 7, x, 1.3 * s, z));
  [[0, 3.6, 0, 1.45], [0.85, 3.1, 0.3, 1], [-0.8, 3.2, -0.25, 1.05], [0.1, 4.7, 0.1, 1.05], [-0.15, 3.1, 0.85, 0.9], [0.2, 3.3, -0.85, 0.95]].forEach(([a, b, c, R], i) => { const g = new T.IcosahedronGeometry(R * s, 1); k.put(m, at(g, x + a * s, (b + r * 0.3) * s, z + c * s, i + r * 6, i * 2, 0)); });
}

/* Hoa biểu: cột đá trắng quấn mây đứng trước cổng cung */
export function huabiao(k, M, x, z) {
  k.put(M.stone, cyl(1.15, 1.25, 0.5, 8, x, 0.25, z), cyl(0.85, 0.95, 0.5, 8, x, 0.75, z), cyl(0.4, 0.46, 7, 12, x, 4.4, z), cyl(0.62, 0.45, 0.3, 12, x, 8, z), cyl(0.66, 0.66, 0.16, 12, x, 8.24, z), ball(0.3, 0.9, x, 8.5, z), ball(0.24, 1.3, x, 8.9, z + 0.05), box(2.5, 0.5, 0.18, x + 0.15, 7, z), ball(0.36, 1, x + 1.35, 7.15, z), ball(0.26, 1, x - 1.05, 7.1, z));
  for (let i = 0; i < 26; i++) { const a = i * 0.62; k.put(M.stoneD, ball(0.15, 0.8, x + Math.cos(a) * 0.43, 1.35 + i * 0.21, z + Math.sin(a) * 0.43)); }
}

/* Cửa hàng một gian có biển chữ to; trả về nhóm riêng để chạm được */
export function shop(M, text, color, goods) {
  const g = new T.Group(), k = kit(), w = 5.2, h = 4;
  k.put(M.brick, box(w, h, 4, 0, h / 2, -2)); k.put(M.stone, box(w + 0.4, 0.24, 5, 0, 0.12, -1.6)); k.put(M.dark, box(w - 1, 2.5, 0.1, 0, 1.4, 0.02));
  k.put(M.red, ...[-1, 1].map((s) => cyl(0.18, 0.18, h, 10, s * (w / 2 - 0.2), h / 2, 0.35)), box(w, 0.3, 0.3, 0, h - 0.1, 0.35)); k.put(M.beam, box(w, 0.55, 0.12, 0, h - 0.5, 0.2));
  k.put(M.grey, tileRoof(w + 1, 6.2, 1.8, h + 0.05, { ends: 0.4, z: -1.6, seg: 10 })); k.put(M.ridgeG, box(w + 1, 0.4, 0.36, 0, h + 2.05, -1.6));
  k.put(M.wood, box(w - 1.2, 1.05, 0.7, 0, 0.75, 0.35)); [-1, 1].forEach((s) => lanternAt(k, M, s * (w / 2 - 0.2), 2.9, 0.95, 0.36));
  goods(k, 1.28, 0.35); k.build(g);
  const s = sign(text, { w: 3.9, h: 1.45, bg: color }); s.position.set(0, h + 0.75, 1.35); s.rotation.x = 0.1; g.add(s);
  return g;
}

/* Cổng thành đỏ, vòm cửa ở giữa, lầu hai tầng mái vàng */
export function gate(M) {
  const g = new T.Group(), k = kit(), W = 30, H = 9, D = 7;
  const s = new T.Shape(); s.moveTo(-W / 2, -0.6); s.lineTo(W / 2, -0.6); s.lineTo(W / 2 - 0.5, H); s.lineTo(-W / 2 + 0.5, H); s.closePath();
  [[0, 2.5, 3.6], [-8.4, 1.6, 2.7], [8.4, 1.6, 2.7]].forEach(([x, r, y], i) => {
    const o = new T.Shape(); o.moveTo(x - r, -0.5); o.lineTo(x - r, y); o.absarc(x, y, r, PI, 0, true); o.lineTo(x + r, -0.5); s.holes.push(o);
    if (i) k.put(M.dark, box(r * 2, y + r, 0.2, x, (y + r) / 2, 0));
    k.put(M.stone, at(new T.TorusGeometry(r + 0.12, 0.16, 6, 20, PI), x, y, D / 2 + 0.02), box(0.3, y, 0.3, x - r - 0.12, y / 2, D / 2 + 0.02), box(0.3, y, 0.3, x + r + 0.12, y / 2, D / 2 + 0.02));
  });
  k.put(M.wall, at(new T.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 14 }), 0, 0, -D / 2));
  k.put(M.stone, ...[[-6.65, 2.4], [6.65, 2.4], [-12.6, 4.9], [12.6, 4.9]].map(([x, w]) => box(w - 0.3, 0.9, D + 0.35, x, 0.45, 0)), box(W - 0.4, 0.4, D + 0.6, 0, H + 0.1, 0));
  for (let i = 0; i < 24; i++) k.put(M.stone, box(0.7, 0.75, 0.3, -W / 2 + 1 + i * (W - 2) / 23, H + 0.65, D / 2 + 0.1));
  // Lầu
  const y = H + 0.3; k.put(M.stoneD, box(20, 0.5, 6, 0, y + 0.25, 0)); k.put(M.door, (() => { const q = box(17, 2.9, 4.2, 0, y + 1.95, 0), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 8); return q; })());
  for (let i = 0; i < 10; i++) k.put(M.red, cyl(0.24, 0.24, 3, 8, -9 + i * 2, y + 1.95, 2.55));
  const beam = (w, yy, d, hh = 0.8) => { const q = box(w, hh, d, 0, yy, 0), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 3); return q; };
  k.put(M.beam, beam(18.8, y + 3.7, 5.5)); k.put(M.gold, hip(22, 8.4, 1.5, y + 4.1, { run: 2.1, lift: 0.7 })); ridges(k, M.ridge, 22, 8.4, 1.5, y + 4.1, { run: 2.1, lift: 0.7, top: false });
  k.put(M.beam, beam(16.4, y + 6.1, 4.2, 0.9)); k.put(M.gold, hip(19.6, 7, 2.6, y + 6.6, { lift: 0.75 })); ridges(k, M.ridge, 19.6, 7, 2.6, y + 6.6, { lift: 0.75, s: 1.1 });
  k.build(g);
  const b = sign('故宫', { w: 3, h: 1.35 }); b.position.set(0, y + 5.55, 4.15); b.rotation.x = 0.16; g.add(b);
  return g;
}

/* Điện lớn trên ba tầng nền đá trắng */
export function hall(M) {
  const g = new T.Group(), k = kit();
  [[46, 26, 0], [40, 22, 1.3], [34, 18, 2.6]].forEach(([w, d, y]) => {
    k.put(M.stone, box(w, 1.05, d, 0, y + 0.52, 0)); k.put(M.stoneD, box(w + 0.5, 0.25, d + 0.5, 0, y + 1.15, 0));
    const n = Math.round(w / 1.9); for (let i = 0; i <= n; i++) { const x = -w / 2 + (i * w) / n; if (Math.abs(x) < 4.4) continue; k.put(M.stone, box(0.24, 1, 0.24, x, y + 1.75, d / 2), ball(0.17, 1.3, x, y + 2.35, d / 2)); }
    [-1, 1].forEach((s) => k.put(M.stone, box(w / 2 - 4.4, 0.5, 0.12, s * (w / 4 + 2.2), y + 1.6, d / 2)));
  });
  for (let i = 0; i < 12; i++) k.put(i % 2 ? M.stone : M.stoneD, box(8, 0.34, 1, 0, 0.17 + i * 0.33, 19.6 - i * 0.92));
  k.put(M.stone, box(0.4, 0.6, 1, -4.2, 0.5, 19.6), ...[-4.2, 4.2].map((x) => at(new T.BoxGeometry(0.4, 0.5, 12), x, 2.5, 14.4, 0.345)));
  const y = 3.9; k.put(M.door, (() => { const q = box(25, 4.6, 9, 0, y + 2.3, 0), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 10); return q; })());
  for (let i = 0; i < 12; i++) k.put(M.red, cyl(0.36, 0.36, 5, 10, -14.3 + i * 2.6, y + 2.5, 6));
  const beam = (w, yy, d, hh) => { const q = box(w, hh, d, 0, yy, 0), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 4); return q; };
  k.put(M.beam, beam(29.8, y + 5.3, 12.6, 1.2)); k.put(M.gold, hip(35, 17, 2.4, y + 5.9, { run: 4, lift: 1.1, seg: 34 })); ridges(k, M.ridge, 35, 17, 2.4, y + 5.9, { run: 4, lift: 1.1, top: false, s: 1.4 });
  k.put(M.beam, beam(26, y + 9, 8.6, 1.4)); k.put(M.gold, hip(31, 13.4, 5, y + 9.7, { lift: 1.2, seg: 34 })); ridges(k, M.ridge, 31, 13.4, 5, y + 9.7, { lift: 1.2, s: 1.7 });
  k.build(g); const b = sign('太和殿', { w: 2, h: 3.2, vertical: true }); b.position.set(0, y + 9, 5.3); b.rotation.x = 0.2; g.add(b); return g;
}

/* Núi xa có Trường Thành chạy theo sống núi */
export function greatWall(M, x0, z0) {
  const g = new T.Group(), k = kit();
  const crest = (x) => 14 + Math.sin(x * 0.045 + 1) * 6 + Math.sin(x * 0.11) * 3.4 + Math.abs(x) * 0.05;
  [[M.hill2, -34, 1.45, 30], [M.hill, 0, 1, 26]].forEach(([m, dz, s, dd]) => {
    const geo = new T.PlaneGeometry(300, dd * 2, 90, 10); geo.rotateX(-PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = Math.abs(p.getZ(i)) / dd; p.setY(i, crest(x * (s > 1 ? 0.8 : 1) + (s > 1 ? 60 : 0)) * s * (1 - v * v) - 2 + noise(i, 3) * 1.2 * (v > 0.05 ? 1 : 0)); }
    geo.computeVertexNormals(); k.put(m, geo.translate(0, 0, dz));
  });
  for (let x = -120; x < 120; x += 2.4) { const a = crest(x), b = crest(x + 2.4), q = box(Math.hypot(2.4, b - a) + 0.2, 2.6, 2.4); q.rotateZ(Math.atan2(b - a, 2.4)); k.put(M.stoneD, q.translate(x + 1.2, (a + b) / 2 - 1, 0)); k.put(M.stoneD, box(0.9, 0.9, 0.5, x + 0.6, a + 0.75, 1.1)); }
  for (let x = -108; x <= 108; x += 24) { const a = crest(x); k.put(M.stoneD, box(5, 6.5, 5, x, a + 0.6, 0), box(5.8, 0.6, 5.8, x, a + 4, 0), ...[-2.4, -0.8, 0.8, 2.4].map((o) => box(0.8, 0.9, 5.6, x + o, a + 4.7, 0))); k.put(M.dark, ...[-1.3, 1.3].map((o) => box(0.9, 1.5, 0.1, x + o, a + 1.8, 2.55))); }
  k.build(g, false); g.position.set(x0, 0, z0); return g;
}

/* Đồ vật để chụp ảnh; mỗi món là một nhóm riêng, gốc ở chân */
export const PROPS = {
  猫(k, m) { const o = m(0xf0a045), w = m(0xfff4e2), b = m(0x2b1d1d), p = m(0xf08a90); k.put(o, ball(0.62, 1.15, 0, 0.68, 0), ball(0.56, 0.88, 0, 1.68, 0.12), cone(0.22, 0.42, 4, -0.34, 2.2, 0.1, 0, 0.7, 0.2), cone(0.22, 0.42, 4, 0.34, 2.2, 0.1, 0, 0.7, -0.2), at(new T.TorusGeometry(0.5, 0.12, 7, 14, PI * 1.1), 0.62, 0.5, -0.25, 0, 0.6, -0.6)); k.put(w, ball(0.4, 1.15, 0, 0.66, 0.32), ball(0.24, 0.65, 0, 1.52, 0.56), ball(0.18, 0.7, -0.3, 0.12, 0.55), ball(0.18, 0.7, 0.3, 0.12, 0.55)); k.put(b, ball(0.085, 1.35, -0.22, 1.78, 0.61), ball(0.085, 1.35, 0.22, 1.78, 0.61), ...[-1, 1].flatMap((s) => [0, 1].map((i) => at(new T.BoxGeometry(0.42, 0.02, 0.02), s * 0.46, 1.5 + i * 0.09, 0.6, 0, 0, s * (i * 0.2 - 0.05))))); k.put(p, ball(0.06, 0.8, 0, 1.6, 0.78)); },
  狗(k, m) { const o = m(0xfaf3e6), c = m(0x9a6138), b = m(0x2b1d1d), r = m(0xd8342b); k.put(o, ball(0.66, 1.1, 0, 0.72, 0), ball(0.6, 0.9, 0, 1.78, 0.14), ball(0.2, 0.7, -0.34, 0.13, 0.55), ball(0.2, 0.7, 0.34, 0.13, 0.55), ball(0.3, 0.72, 0, 1.58, 0.62)); k.put(c, at(new T.SphereGeometry(0.26, 9, 7).scale(0.7, 1.5, 0.5), -0.6, 1.72, 0.12, 0, 0, -0.25), at(new T.SphereGeometry(0.26, 9, 7).scale(0.7, 1.5, 0.5), 0.6, 1.72, 0.12, 0, 0, 0.25), ball(0.2, 0.9, 0.24, 1.94, 0.52), at(new T.ConeGeometry(0.16, 0.8, 7), 0.45, 0.8, -0.6, -0.7, 0, -0.4)); k.put(b, ball(0.09, 1.2, -0.22, 1.9, 0.68), ball(0.09, 1.2, 0.24, 1.9, 0.72), ball(0.1, 0.75, 0, 1.68, 0.92)); k.put(r, at(new T.TorusGeometry(0.44, 0.08, 7, 18), 0, 1.28, 0.1, PI / 2)); },
  苹果(k, m) { k.put(m(0xe03a2e), ball(0.44, 0.92, 0, 0.42, 0)); k.put(m(0x6d4c3a), cyl(0.03, 0.04, 0.3, 5, 0, 0.92, 0, 0, 0, 0.2)); k.put(m(0x5fa83e), at(new T.SphereGeometry(0.17, 7, 5).scale(1.4, 0.35, 0.8), 0.2, 0.98, 0, 0, 0, 0.35)); },
  杯子(k, m) { k.put(m(0x3b86c8), cyl(0.36, 0.3, 0.8, 16, 0, 0.4, 0), at(new T.TorusGeometry(0.22, 0.06, 7, 14), 0.42, 0.42, 0)); k.put(m(0xffffff), cyl(0.375, 0.365, 0.14, 16, 0, 0.72, 0), cyl(0.345, 0.335, 0.1, 16, 0, 0.26, 0)); k.put(m(0x8a4b1c), cyl(0.3, 0.3, 0.02, 14, 0, 0.8, 0)); },
  书(k, m) { k.put(m(0x2f9e6b), box(1.05, 0.06, 0.8, 0, 0.03, 0), box(1.05, 0.06, 0.8, 0, 0.31, 0), box(0.06, 0.34, 0.8, -0.52, 0.17, 0)); k.put(m(0xfff8e6), box(0.98, 0.24, 0.74, 0.01, 0.17, 0)); k.put(m(0xffd34d), box(0.5, 0.02, 0.4, 0.05, 0.35, 0)); },
  椅子(k, m) { const w = m(0xa85a2c), c = m(0xd8342b); k.put(w, ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => box(0.13, 0.95, 0.13, a * 0.5, 0.47, b * 0.45)), box(1.2, 0.13, 1.08, 0, 0.98, 0), box(0.13, 1.35, 0.13, -0.5, 1.65, -0.45), box(0.13, 1.35, 0.13, 0.5, 1.65, -0.45), box(1.25, 0.3, 0.13, 0, 2.2, -0.45), box(1, 0.16, 0.1, 0, 1.55, -0.45)); k.put(c, box(1.04, 0.14, 0.92, 0, 1.1, 0.02)); },
};
export function prop(name) {
  const g = new T.Group(), k = kit(), cache = {}; PROPS[name](k, (c) => cache[c] || (cache[c] = lambert(c))); k.build(g); return g;
}

/* Trời, mây, mặt đất */
export function ground(M) {
  const g = new T.Group(), flat = (w, d, x, z, y, mat, s) => { const geo = new T.PlaneGeometry(w, d); geo.rotateX(-PI / 2); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / s, uv.getY(i) * d / s); const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; };
  M.pave = new T.MeshLambertMaterial({ map: paveTex(38, 14, 68) }); M.court = new T.MeshLambertMaterial({ map: paveTex(40, 18, 78) });
  return { root: g, flat };
}
export function sky() {
  return new T.Mesh(new T.SphereGeometry(330, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ float t = normalize(vP).y; vec3 c = mix(vec3(1.0,.86,.66), vec3(.62,.84,.97), smoothstep(-.02,.2,t)); c = mix(c, vec3(.18,.52,.86), smoothstep(.15,.75,t)); gl_FragColor = vec4(c,1.0);
      #include <colorspace_fragment>
      }` }));
}
export function clouds(M) {
  const g = new T.Group(); for (let i = 0; i < 9; i++) { const k = []; for (let j = 0; j < 5; j++) { const s = new T.SphereGeometry(5 + noise(i, j) * 5, 10, 7); s.scale(1.3, 0.55, 0.8); k.push(s.translate((j - 2) * 7, noise(j, i) * 3, 0)); } const o = new T.Mesh(merge(k), M.cloud); o.position.set(-190 + i * 47, 62 + noise(i, 5) * 34, -215 + noise(i, 8) * 40); g.add(o); } return g;
}
