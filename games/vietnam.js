/* Kiến trúc Việt Nam dựng bằng code, dùng chung cho các game 3D.
   Mỗi hàm trả về danh sách [hình, vật liệu]; các khối cùng vật liệu đã gộp thành một lưới. */
import * as T from '../assets/vendor/three-games.min.js';
import { canvasTexture, lambert } from './shell.js';

const PI = Math.PI;
export const at = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix(); return geo.applyMatrix4(o.matrix); };
export const box = (w, h, d, ...p) => at(new T.BoxGeometry(w, h, d), ...p);
export const cyl = (a, b, h, n, ...p) => at(new T.CylinderGeometry(a, b, h, n), ...p);
export const cone = (r, h, n, ...p) => at(new T.ConeGeometry(r, h, n), ...p);
export const ball = (r, sy, ...p) => { const g = new T.SphereGeometry(r, 9, 6); g.scale(1, sy, 1); return at(g, ...p); };
export function merge(list) {
  const P = [], N = [], V = [], add = (out, a) => { for (let i = 0; i < a.length; i++) out.push(a[i]); };
  list.forEach((g) => { const q = g.index ? g.toNonIndexed() : g; add(P, q.attributes.position.array); add(N, q.attributes.normal.array); add(V, q.attributes.uv.array); });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2));
  return g;
}
/* Gom khối theo vật liệu: put(vật liệu, ...hình), xong gọi done(). */
function kit() {
  const m = new Map();
  return { put(mat, ...g) { if (!m.has(mat)) m.set(mat, []); m.get(mat).push(...g); }, done: () => [...m].map(([mat, g]) => [merge(g), mat]) };
}
export function toGroup(parts) { const g = new T.Group(); parts.forEach(([geo, mat]) => g.add(new T.Mesh(geo, mat))); return g; }

/* Mái ngói hai dốc hơi võng; UV theo mét để hàng ngói đều nhau. ends: độ hếch đầu đao. */
export function tileRoof(w, d, rise, y, { ends = 0, thick = 0.16, x = 0, z = 0, seg = 16 } = {}) {
  const geo = new T.BoxGeometry(w, thick, d, seg, 1, seg > 1 ? 12 : 6), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = Math.abs(p.getX(i) / (w / 2)), v = Math.abs(p.getZ(i) / (d / 2)), a = 1 - v;
    uv.setXY(i, p.getX(i) / 1.6, (v * d) / 2 / 1.6);
    p.setXYZ(i, p.getX(i) + x, p.getY(i) + y + rise * a * (0.7 + 0.3 * a) + ends * Math.pow(u, 5) * (0.35 + 0.65 * v), p.getZ(i) + z);
  }
  geo.computeVertexNormals();
  return geo;
}
/* Tường hồi hình tam giác dưới mái. */
function gable(d, rise, y, x) {
  const s = new T.Shape(); s.moveTo(-d / 2, 0); s.quadraticCurveTo(-d / 4, rise * 0.42, 0, rise); s.quadraticCurveTo(d / 4, rise * 0.42, d / 2, 0);
  return at(new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }), x - 0.08, y, 0, 0, PI / 2);
}

let tileTex;
const tiles = () => tileTex || (tileTex = canvasTexture(256, 256, (c) => {
  c.fillStyle = '#8d6a58'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * 32, y = j * 32, k = ((i * 37 + j * 71) % 11) / 11;
    c.fillStyle = `hsl(${14 + k * 14} ${26 + k * 12}% ${38 + k * 15}%)`; c.fillRect(x + 2, y, 20, 31);
    c.fillStyle = 'rgba(255,225,190,.28)'; c.fillRect(x + 7, y, 5, 30);
    c.fillStyle = 'rgba(30,14,16,.6)'; c.fillRect(x + 23, y, 9, 32); c.fillRect(x, y + 29, 32, 3);
    if (k > 0.8) { c.fillStyle = 'rgba(96,120,64,.4)'; c.fillRect(x + 2, y + 4, 20, 20); } // rêu
  }
}));

let glazeTex;
const glaze = () => glazeTex || (glazeTex = canvasTexture(256, 256, (c) => {
  c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * 32, y = j * 32, k = ((i * 37 + j * 71) % 11) / 11;
    c.fillStyle = `hsl(0 0% ${74 + k * 18}%)`; c.fillRect(x, y, 32, 30);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x + 7, y, 6, 30);
    c.fillStyle = 'rgba(60,30,10,.5)'; c.fillRect(x + 24, y, 8, 32); c.fillRect(x, y + 28, 32, 4);
  }
}));
/* Mái bốn dốc, đầu đao cong. */
export function hipRoof(w, d, rise, y, { ends = 0.35, x = 0, z = 0, top = 0, thick = 0.16 } = {}) {
  const geo = new T.BoxGeometry(w, thick, d, 10, 1, 10), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = Math.abs(p.getX(i) / (w / 2)), v = Math.abs(p.getZ(i) / (d / 2)), m = Math.max(u, v), a = Math.min(1, (1 - m) / (1 - top));
    if (u > v) uv.setXY(i, p.getZ(i) / 1.6, (m * w) / 3.2); else uv.setXY(i, p.getX(i) / 1.6, (m * d) / 3.2);
    p.setXYZ(i, p.getX(i) + x, p.getY(i) + y + rise * a * (0.65 + 0.35 * a) + ends * Math.pow(u * v, 4), p.getZ(i) + z);
  }
  geo.computeVertexNormals(); return geo;
}

/* ---------- Mặt tiền nhà cổ Hội An: 4 mẫu trên một tấm ảnh ---------- */
const SHOPS = [['茶', '#7a1f1a'], ['灯笼', '#274a35'], ['会安', '#7a1f1a'], ['丝绸', '#2a3f66']];
const S = 512;
function facades(c, night) {
  SHOPS.forEach(([sign, signBg], n) => {
    c.save(); c.translate(n * S, 0); c.beginPath(); c.rect(0, 0, S, S); c.clip();
    const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
    let seed = n * 97 + 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed % 10000) / 10000; };
    if (night) { const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#5a2c06'); g.addColorStop(0.42, '#6e3608'); g.addColorStop(0.5, '#a85a12'); g.addColorStop(1, '#8a430c'); R(0, 0, S, S, g); }
    else {
      const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, ['#f2b63c', '#eaa531', '#f6c04c', '#e79a35'][n]); g.addColorStop(1, ['#dc922a', '#d98a26', '#e09a30', '#cf7d28'][n]); R(0, 0, S, S, g);
      for (let i = 0; i < 46; i++) { c.fillStyle = rnd() > 0.5 ? 'rgba(255,228,150,.13)' : 'rgba(120,62,20,.1)'; c.beginPath(); c.ellipse(rnd() * S, rnd() * S, 20 + rnd() * 60, 10 + rnd() * 34, 0, 0, 7); c.fill(); }
      for (let i = 0; i < 14; i++) { const x = rnd() * S, h = 30 + rnd() * 90, q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(70,58,40,.42)'); q.addColorStop(1, 'rgba(70,58,40,0)'); R(x, 0, 6 + rnd() * 16, h, q); }
    }
    const lit = (x, y, w, h) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe39a'); g.addColorStop(1, '#ff9d3c'); R(x, y, w, h, g); };
    /* Tầng trên: cửa sổ lá sách */
    const wood = ['#5b3a26', '#2f6a5c', '#6a4028', '#3b5f7a'][n], count = [2, 3, 2, 3][n], ww = count === 2 ? 66 : 52;
    for (let i = 0; i < count; i++) {
      const x = (S * (i + 0.5)) / count - ww / 2, y = 66, h = 136;
      if (!night) R(x - 9, y - 9, ww + 18, h + 18, '#fff0c9');
      if (!night) R(x, y, ww, h, '#4a2a1a');
      if ((i + n) % 3 !== 2) { lit(x + 5, y + 5, ww - 10, h - 10); R(x + ww / 2 - 2, y, 4, h, night ? '#000' : wood); R(x, y + h / 2 - 2, ww, 4, night ? '#000' : wood); }
      [-1, 1].forEach((s) => { const sx = s < 0 ? x - ww / 2 - 5 : x + ww + 5; R(sx, y, ww / 2, h, night ? '#1c0f08' : wood); if (night) return; for (let k = 0; k < 13; k++) R(sx + 4, y + 7 + k * 10, ww / 2 - 8, 4, 'rgba(0,0,0,.3)'); });
    }
    /* Tầng dưới: cửa bức bàn mở, trong nhà sáng đèn */
    const y0 = 292;
    if (night) { R(22, y0, S - 44, S - y0, '#2a1206'); }
    if (!night) { R(22, y0, S - 44, S - y0, '#54301f'); for (let i = 0; i < 9; i++) R(22 + i * 52, y0, 5, S - y0, '#38200f'); R(22, y0, S - 44, 12, '#7b4a2c'); }
    lit(150, y0 + 40, 212, S - y0 - 40);
    if (night) [34, 392].forEach((x) => { c.globalAlpha = 0.5; lit(x, y0 + 60, 86, 70); c.globalAlpha = 1; });
    else [34, 392].forEach((x) => { lit(x, y0 + 60, 86, 70); for (let k = 0; k < 6; k++) R(x + k * 16, y0 + 60, 4, 70, '#38200f'); R(x, y0 + 93, 86, 4, '#38200f'); });
    // kệ hàng, đèn treo trong nhà
    for (let i = 0; i < 9; i++) { c.fillStyle = night ? ['#a01808', '#a06a08', '#08603a'][i % 3] : ['#d8402a', '#f7c33c', '#3b9a72'][i % 3]; c.beginPath(); c.ellipse(168 + i * 22, y0 + 66 + (i % 2) * 16, 9, 12, 0, 0, 7); c.fill(); }
    if (!night) { R(168, S - 50, 66, 50, '#6b3d22'); R(280, S - 66, 62, 66, '#6b3d22'); }
    /* Biển hiệu */
    const bw = sign.length > 1 ? 150 : 96;
    R(S / 2 - bw / 2 - 5, 224, bw + 10, 60, night ? '#2a1a04' : '#e9b64c'); R(S / 2 - bw / 2, 229, bw, 50, night ? '#0c0302' : signBg);
    c.fillStyle = night ? '#8a6420' : '#ffe08a'; c.font = '700 42px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText([...sign].join(' '), S / 2, 256);
    c.restore();
  });
}

const SILK = [0xe8352c, 0xffb52e, 0xff6f91, 0x35b57c, 0x3f9be0, 0xff7a2a];
/* Bộ dựng phố Hội An. glow ≥ 0: độ sáng của cửa và đèn (đêm = 1). */
export function hoian({ glow = 1 } = {}) {
  const flat = (c, x) => lambert(c, Object.assign({ flatShading: true, side: T.DoubleSide }, x)), warm = (c, e) => flat(c, { emissive: new T.Color(e).multiplyScalar(glow) });
  const tex = tiles(); tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const M = {
    facade: lambert(0xffffff, { side: T.DoubleSide, map: canvasTexture(S * 4, S, (c) => facades(c, false)), emissiveMap: canvasTexture(S * 4, S, (c) => facades(c, true)), emissive: new T.Color(glow, glow, glow) }),
    wall: warm(0xe3a03a, 0x7a4210), roof: lambert(0xffffff, { map: tex, side: T.DoubleSide, emissive: new T.Color(0x1c0f0c).multiplyScalar(glow) }), ridge: warm(0xcdb9a2, 0x1a120c),
    wood: warm(0x6b3f28, 0x1c0c04), stone: warm(0x9c8f86, 0x1a1410), pink: warm(0xd0705c, 0x541c12), red: warm(0x8e2f28, 0x2c0a06), cream: warm(0xf0dcb4, 0x33220c),
    lit: new T.MeshBasicMaterial({ color: 0xffc766, side: T.DoubleSide }), leaf: warm(0x4a9a5c, 0x0c2a1c), bloom: warm(0xe8408c, 0x4a0c28), bark: flat(0x7a6048), gold: warm(0xf0b93a, 0x3a2400),
    silk: SILK.map((c) => new T.MeshBasicMaterial({ color: c })),
  };
  const lamps = []; // vị trí đèn để gắn quầng sáng: [x, y, z, màu]
  /* Dãy nhà quay mặt về +z, trải từ x0 tới x1. */
  function row(x0, x1, scale = 1) {
    const k = kit(); let x = x0, i = 0;
    while (x < x1) {
      const n = (i * 3 + 1) % 4, w = 4.3 + ((i * 7) % 5) * 0.28, h = 4.7 + ((i * 5) % 4) * 0.32, d = 4.2, cx = x + w / 2, zz = ((i * 3) % 3) * 0.22, F = d / 2 + zz, up = h * 0.53;
      const f = new T.PlaneGeometry(w, h), uv = f.attributes.uv; for (let q = 0; q < 4; q++) uv.setX(q, (n + 0.002 + uv.getX(q) * 0.996) / 4);
      k.put(M.facade, at(f, cx, h / 2, F + 0.02));
      k.put(M.wall, box(w, h, d, cx, h / 2, zz), ...[-1, 1].map((s) => at(gable(d + 0.5, 1.75, h, 0), cx + s * (w / 2 - 0.1), 0, zz)));
      k.put(M.roof, tileRoof(w + 0.3, d + 1.5, 1.95, h - 0.1, { x: cx, z: zz, seg: 1 }));
      k.put(M.ridge, box(w + 0.35, 0.24, 0.3, cx, h + 1.98, zz));
      // Mái hiên giữa hai tầng
      const eave = new T.BoxGeometry(w - 0.1, 0.12, 1.5), eu = eave.attributes.uv; for (let q = 0; q < eu.count; q++) eu.setXY(q, eu.getX(q) * w / 1.6, eu.getY(q) * 0.9);
      k.put(M.roof, at(eave, cx, up, F + 0.62, 0.42));
      k.put(M.wood, ...[-1, 1].map((s) => cyl(0.07, 0.08, up - 0.25, 6, cx + s * (w / 2 - 0.25), (up - 0.25) / 2, F + 1.12)), box(w - 0.2, 0.1, 0.1, cx, up - 0.32, F + 1.14));
      if (n % 2) { // ban công gỗ
        k.put(M.wood, box(w - 0.6, 0.08, 0.08, cx, up + 0.98, F + 0.4), ...Array.from({ length: 11 }, (_, q) => box(0.05, 0.62, 0.05, cx + (q / 10 - 0.5) * (w - 0.7), up + 0.68, F + 0.4)));
      }
      const m = 3 + (i % 2); // đèn lồng dưới hiên
      for (let q = 0; q < m; q++) { const c = (i * 2 + q) % 6, lx = cx + ((q + 0.5) / m - 0.5) * (w - 0.7), ly = up - 0.72 - (q % 2) * 0.12; silk(k, c, lx, ly, F + 1.2, 0.24); lamps.push([lx * scale, ly * scale, (F + 1.2) * scale, SILK[c]]); }
      if (i % 3 !== 1) { // giàn hoa giấy
        const s = i % 2 ? 1 : -1;
        for (let q = 0; q < 13; q++) { const a = q * 2.4, r = 0.18 + (q % 4) * 0.16; k.put(q % 4 === 3 ? M.leaf : M.bloom, at(new T.IcosahedronGeometry(0.2 + (q % 3) * 0.07, 0), cx + s * (w / 2 - 0.55) + Math.cos(a) * r * 1.7, up + 0.45 - q * 0.045 + Math.sin(a) * r, F + 0.85 + (q % 3) * 0.14)); }
      }
      x += w + 0.03; i++;
    }
    return k.done().map(([g, m]) => { g.scale(scale, scale, scale); return [g, m]; });
  }
  function silk(k, c, x, y, z, r) {
    k.put(M.silk[c % 6], ball(r, 0.92, x, y, z));
    k.put(M.gold, cyl(r * 0.42, r * 0.42, r * 0.22, 8, x, y + r * 0.94, z), cyl(r * 0.42, r * 0.42, r * 0.22, 8, x, y - r * 0.94, z), cone(r * 0.2, r * 1.3, 6, x, y - r * 1.65, z));
  }
  /* Dây đèn võng giữa hai điểm. */
  function garland(a, b, n, sag, r = 0.3) {
    const k = kit(), P = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * PI) * sag, a[2] + (b[2] - a[2]) * u];
    for (let i = 0; i < 12; i++) { const p = new T.Vector3(...P(i / 12)), q = new T.Vector3(...P((i + 1) / 12)), d = q.clone().sub(p); const g = new T.CylinderGeometry(0.025, 0.025, d.length(), 4); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); const c = p.add(q).multiplyScalar(0.5); k.put(M.wood, at(g, c.x, c.y, c.z)); }
    for (let i = 0; i < n; i++) { const [x, y, z] = P((i + 0.5) / n); silk(k, i, x, y - r - 0.12, z, r); lamps.push([x, y - r - 0.12, z, SILK[i % 6]]); }
    return k.done();
  }
  /* Chùa Cầu: cầu gỗ có mái, trụ đá, hai cổng đầu cầu. Dài khoảng 13, nhìn từ mặt sông (+z). */
  function bridge() {
    const k = kit(), L = 13, D = 3.4, F = D / 2, deck = (x) => 1.75 + 0.5 * (1 - Math.pow(x / 4.6, 2));
    // Thân cầu cong với ba nhịp vòm
    const s = new T.Shape(); s.moveTo(-L / 2, 0); s.lineTo(-L / 2, 1.75); s.lineTo(-4.4, 1.75); s.quadraticCurveTo(0, 2.75, 4.4, 1.75); s.lineTo(L / 2, 1.75); s.lineTo(L / 2, 0);
    [3.2, 0, -3.2].forEach((x) => { const r = x ? 0.95 : 1.15; s.lineTo(x + r, 0); s.lineTo(x + r, 0.4); s.absarc(x, 0.4, r, 0, PI, false); s.lineTo(x - r, 0); });
    k.put(M.stone, at(new T.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 14 }), 0, 0, -F));
    [-1.6, 1.6].forEach((x) => k.put(M.stone, box(0.75, 0.9, D + 0.9, x, 0.45), cone(0.5, 0.5, 4, x, 1.1, F + 0.25)));
    // Lan can và khung cửa của nhịp giữa
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x = -4.1 + (i + 0.5) * (8.2 / n), y = deck(x), w = 8.2 / n;
      k.put(M.pink, box(w + 0.02, 0.85, D, x, y + 0.38, 0));
      k.put(M.red, box(w, 0.1, D + 0.16, x, y + 0.84), box(w, 0.1, D + 0.12, x, y + 0.02));
      k.put(M.lit, box(w - 0.1, 1.25, D - 0.5, x, y + 1.45));
      k.put(M.wood, ...[-1, 1].flatMap((z) => [box(0.05, 1.3, 0.05, x, y + 1.45, z * (F - 0.18)), box(w, 0.05, 0.05, x, y + 1.72, z * (F - 0.18))]));
      k.put(M.cream, box(w * 0.62, 0.4, 0.04, x, y + 0.42, F + 0.02));
    }
    for (let i = 0; i <= n; i++) { const x = -4.1 + i * (8.2 / n); k.put(M.red, ...[-1, 1].map((z) => box(0.17, 2.3, 0.17, x, deck(x) + 1.1, z * F))); }
    // Mái nhịp giữa cong theo cầu
    const mid = tileRoof(9.2, D + 1.9, 1.7, 0, {}), p = mid.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 3.95 + 0.5 * (1 - Math.pow(p.getX(i) / 4.6, 2)));
    mid.computeVertexNormals(); k.put(M.roof, mid);
    // Hai cổng đầu cầu, mái cao hơn
    [-1, 1].forEach((e) => {
      const x = e * 5.25, w = 2.5;
      k.put(M.pink, box(w, 3.5, D + 0.5, x, 3.35, 0), ...[-1, 1].map((q) => at(gable(D + 1.1, 1.7, 5.1, 0), x + q * (w / 2 - 0.05), 0, 0)));
      k.put(M.cream, box(w + 0.08, 0.16, D + 0.6, x, 4.55), box(w + 0.08, 0.16, D + 0.6, x, 2.0), ...[-1, 1].flatMap((q) => [-1, 1].map((z) => box(0.24, 3.5, 0.24, x + q * (w / 2 - 0.06), 3.35, z * (F + 0.2)))));
      k.put(M.cream, box(0.1, 2.75, 1.9, x + e * (w / 2 + 0.02), 3.1)); k.put(M.lit, box(0.12, 2.35, 1.4, x + e * (w / 2 + 0.04), 2.95));
      k.put(M.lit, at(new T.CircleGeometry(0.62, 22), x, 3.35, F + 0.27));
      k.put(M.red, at(new T.TorusGeometry(0.64, 0.09, 6, 24), x, 3.35, F + 0.28), box(1.2, 0.07, 0.05, x, 3.35, F + 0.3), box(0.07, 1.2, 0.05, x, 3.35, F + 0.3));
      k.put(M.roof, tileRoof(w + 1.2, D + 2.2, 1.85, 5.0, { ends: 0.4, x }));
      k.put(M.ridge, box(w + 1, 0.3, 0.34, x, 6.98), ...[-1, 1].map((q) => at(new T.ConeGeometry(0.17, 0.75, 5), x + q * (w / 2 + 0.55), 7.25, 0, 0, 0, -q * 0.6)));
      k.put(M.gold, at(new T.SphereGeometry(0.2, 10, 8), x, 7.25));
    });
    const ridge = new T.BoxGeometry(8.2, 0.3, 0.34, 14), rp = ridge.attributes.position;
    for (let i = 0; i < rp.count; i++) rp.setY(i, rp.getY(i) + 5.78 + 0.5 * (1 - Math.pow(rp.getX(i) / 4.6, 2)));
    k.put(M.ridge, ridge);
    k.put(M.gold, ...[-1, 1].map((q) => at(new T.TorusGeometry(0.32, 0.09, 6, 14, PI * 1.3), q * 0.62, 6.65, 0, 0, 0, q > 0 ? -0.5 : 0.3)), at(new T.SphereGeometry(0.24, 12, 9), 0, 6.65));
    [-3.1, -1.05, 1.05, 3.1].forEach((x, i) => silk(k, [0, 1, 5, 0][i], x, deck(x) + 1.75, F + 0.62, 0.3));
    return k.done();
  }
  /* Cây cau */
  function palm(h = 7) {
    const k = kit();
    k.put(M.bark, cyl(0.09, 0.15, h, 7, 0, h / 2)); k.put(M.leaf, cyl(0.12, 0.12, 0.8, 7, 0, h + 0.3));
    for (let i = 0; i < 9; i++) {
      const g = new T.PlaneGeometry(0.62, 2.7, 2, 7), p = g.attributes.position;
      for (let j = 0; j < p.count; j++) { const u = (p.getY(j) + 1.35) / 2.7, x = p.getX(j) * Math.sin(PI * Math.min(1, u * 0.86 + 0.12)); p.setXYZ(j, x, Math.sin(u * 2.15) * 1.0 - u * u * 0.75 - Math.abs(x) * 0.55, u * 2.2); }
      g.computeVertexNormals(); k.put(M.leaf, at(g, 0, h + 0.55, 0, 0, i * 0.698 + (i % 2) * 0.2));
    }
    return k.done();
  }
  return { M, lamps, row, garland, bridge, palm };
}

/* ---------- Hà Nội, Huế, Đà Nẵng, TP Hồ Chí Minh ---------- */
const STREET = [['河粉', 'PHỞ', '#c8322a', '#f4d9a8', '#3f7d6a'], ['咖啡', 'CÀ PHÊ', '#5a3322', '#bfe0d6', '#a8543a'], ['面包', 'BÁNH MÌ', '#e08a1e', '#f6c9b8', '#44688f'], ['书店', 'NHÀ SÁCH', '#1f5f8f', '#f7e49a', '#5e7d3c']];
/* Nhà ống bốn tầng, tầng trệt là cửa hàng */
function shops(c, night) {
  STREET.forEach(([cn, vn, bg, wall, trim], n) => {
    c.save(); c.translate(n * 256, 0); c.beginPath(); c.rect(0, 0, 256, 512); c.clip();
    const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
    R(0, 0, 256, 512, night ? '#120c10' : wall);
    if (!night) for (let i = 0; i < 9; i++) { const g = c.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, 'rgba(60,50,50,.3)'); g.addColorStop(1, 'rgba(60,50,50,0)'); R((i * 61) % 250, 0, 12, 70, g); }
    for (let f = 0; f < 3; f++) {
      const y = 26 + f * 116;
      if (!night) { R(0, y + 92, 256, 9, trim); R(0, y + 101, 256, 4, 'rgba(0,0,0,.18)'); }
      [36, 146].forEach((x, k) => {
        const on = (f * 2 + k + n) % 3 !== 1;
        if (!night) R(x - 6, y - 6, 86, 96, '#fff8ea');
        if (night) { if (on) R(x, y, 74, 88, '#ffb65a'); } else R(x, y, 74, 88, on ? '#7fa6b8' : '#56788c');
        if (!night) { R(x + 4, y + 4, 26, 40, 'rgba(255,255,255,.35)'); R(x + 35, y, 5, 88, '#fff8ea'); R(x, y + 38, 74, 4, '#fff8ea'); for (let b = 0; b < 8; b++) R(x - 4 + b * 11, y + 58, 3, 34, '#38322e'); R(x - 6, y + 56, 88, 4, '#38322e'); }
      });
    }
    R(14, 418, 228, 94, night ? '#ff9f45' : '#ffd38a');
    for (let i = 0; i < 6; i++) { R(24 + i * 36, 436, 24, 26, night ? '#a8481c' : ['#d85a3a', '#5f9d6a', '#4b7fb0'][i % 3]); R(24 + i * 36, 474, 24, 38, night ? '#7c3614' : '#a4683c'); }
    R(8, 366, 240, 50, night ? '#38180c' : bg);
    c.fillStyle = night ? '#ffd9a0' : '#fff6df'; c.textBaseline = 'middle'; c.textAlign = 'center';
    c.font = '700 34px "Noto Sans SC","PingFang SC",sans-serif'; c.fillText(cn, 58, 392); c.font = '800 28px Arial, sans-serif'; c.fillText(vn, 166, 393, 136);
    c.restore();
  });
}
function glassTower(c, night) {
  c.fillStyle = night ? '#070b18' : '#7fb0cc'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) {
    const k = (i * 53 + j * 97 + i * j * 13) % 10;
    c.fillStyle = night ? (k < 5 ? ['#ffd890', '#ffe9c0', '#9fd0ff'][k % 3] : '#101a30') : `hsl(${200 + k} 45% ${58 + k * 2.4}%)`; c.fillRect(i * 32 + 3, j * 16 + 3, 26, 10);
  }
}
const starFlag = (c) => { c.fillStyle = '#da251d'; c.fillRect(0, 0, 192, 128); c.fillStyle = '#ffff00'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 14.6 : 38; c.lineTo(96 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); };
const tex = (w, h, f) => { const t = canvasTexture(w, h, f); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * PI * 2, i));

/* Bộ dựng công trình các thành phố; emissive là ánh đèn ban đêm, nơi gọi tự chỉnh emissiveIntensity. */
export function cities({ glow = 1 } = {}) {
  const flat = (c, e = 0, x) => lambert(c, Object.assign({ flatShading: true, side: T.DoubleSide, emissive: new T.Color(e).multiplyScalar(glow) }, x));
  const roof = (c, e) => lambert(c, { map: glaze(), side: T.DoubleSide, emissive: new T.Color(e).multiplyScalar(glow) });
  glaze().wrapS = glaze().wrapT = T.RepeatWrapping;
  const once = (make) => { let v; return () => v || (v = make()); };
  const painted = (w, h, f) => once(() => lambert(0xffffff, { side: T.DoubleSide, map: tex(w, h, (c) => f(c, false)), emissiveMap: tex(w, h, (c) => f(c, true)), emissive: new T.Color(glow, glow, glow) }));
  const shopMat = painted(1024, 512, shops), towerMat = painted(256, 256, glassTower);
  const flagMat = once(() => lambert(0xffffff, { side: T.DoubleSide, map: canvasTexture(192, 128, starFlag), emissive: 0x3a0a06 }));
  const M = {
    yellow: roof(0xf0b02c, 0x3a2404), green: roof(0x3f9a6a, 0x08281a), clay: roof(0xc46a42, 0x34160a), grey: roof(0x8f9aa6, 0x141a22),
    brick: flat(0xa99a8a, 0x241a12), brick2: flat(0x8b7b6c, 0x1a120c), stone: flat(0xd3c7b2, 0x2c2416), cream: flat(0xf3e3bd, 0x4a3818), ochre: flat(0xeebb58, 0x4a2c0a), white: flat(0xf6f1e6, 0x3c362c),
    red: flat(0xb52a22, 0x3c0a06), wood: flat(0x7b4429, 0x1c0c04), gold: flat(0xf4be42, 0x4a3000), dark: flat(0x40332e, 0), bronze: flat(0x55705c, 0x0c1410), terra: flat(0xb9583c, 0x3a160c),
    grass: flat(0x7fb35a, 0x0a180a), leaf: flat(0x4f9a4a, 0x0a1c0c), bark: flat(0x7a6048), steel: flat(0xf7c531, 0x6a4204), road: flat(0x8b9097, 0x14161a), sand: flat(0xf3dfae, 0), foam: flat(0xffffff, 0x101a20), blue: flat(0x3b86c4, 0x0a1c30), pink: flat(0xf08a9a, 0x30101a),
    lit: new T.MeshBasicMaterial({ color: 0xffc766, side: T.DoubleSide }),
  };
  const arch = (w, h, x, y, z) => { const s = new T.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); return at(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 8 }), x, y, z); };
  const flagOn = (k, x, y, z, w = 3) => { const g = new T.PlaneGeometry(w, w * 0.667, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + 0.5) * 6) * w * 0.06); g.computeVertexNormals(); k.put(flagMat(), at(g, x + w / 2 + 0.06, y, z)); };
  /* Lầu gỗ cột son mái ngói: khối dùng chung cho cung điện */
  const hall = (k, w, d, y, tile, { h = 2, n = 6, tiers = 1, x = 0, z = 0, body = 0.72 } = {}) => {
    let W = w, D = d, Y = y;
    for (let q = 0; q < tiers; q++) {
      const H = q ? h * 0.55 : h;
      k.put(M.red, ...Array.from({ length: n + 1 }, (_, i) => [-1, 1].map((s) => cyl(0.12, 0.13, H, 6, x + (i / n - 0.5) * (W - 0.4), Y + H / 2, z + s * (D / 2 - 0.2)))).flat());
      k.put(q ? M.wood : M.lit, box(W * body, H * 0.8, D * body, x, Y + H * 0.42, z)); k.put(M.wood, ...Array.from({ length: n }, (_, i) => box(0.09, H * 0.82, D * body + 0.1, x + ((i + 0.5) / n - 0.5) * W * body, Y + H * 0.42, z)));
      k.put(M.red, box(W, 0.16, D, x, Y + H, z)); k.put(M.gold, box(W + 0.06, 0.06, D + 0.06, x, Y + H + 0.1, z));
      const last = q === tiers - 1, rise = last ? Math.min(W, D) * 0.34 + 0.35 : 0.75;
      k.put(tile, hipRoof(W + 1.3, D + 1.3, rise, Y + H + 0.16, { ends: 0.45, x, z, top: last ? 0.02 : 0.5 }));
      Y += H + (last ? rise : 0.62); W *= 0.72; D *= 0.72;
    }
    k.put(M.gold, box(w * (tiers > 1 ? 0.3 : 0.42), 0.16, 0.2, x, Y + 0.16, z), at(new T.SphereGeometry(0.17, 8, 6), x, Y + 0.38, z));
    return Y;
  };
  return {
    M,
    /* Ngọ Môn, mặt quay về +z; rộng 27, cao khoảng 13 */
    ngoMon() {
      const k = kit(), H = 4.6, taper = (w, h, d, x, z) => { const g = new T.BoxGeometry(w, h, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * (1 - 0.5 / w)); p.setZ(i, p.getZ(i) * (1 - 0.5 / d)); } g.computeVertexNormals(); return at(g, x, h / 2, z); };
      k.put(M.brick, taper(18, H, 6, 0, 0), ...[-1, 1].map((s) => taper(5, H, 13, s * 11, 3.5)));
      k.put(M.stone, box(18, 0.3, 6.1, 0, H), ...[-1, 1].map((s) => box(5.1, 0.3, 13.1, s * 11, H, 3.5)), box(18.2, 0.35, 6.3, 0, 0.18), ...[-1, 1].map((s) => box(5.4, 0.35, 13.4, s * 11, 0.18, 3.5)));
      [[0, 2.1, 3.4], [-3.7, 1.7, 2.9], [3.7, 1.7, 2.9]].forEach(([x, w, h]) => { k.put(M.stone, box(w + 0.6, h + 0.35, 0.2, x, (h + 0.35) / 2, 2.96)); k.put(M.dark, box(w, h, 0.24, x, h / 2, 3)); k.put(M.gold, box(w * 0.8, 0.14, 0.26, x, h - 0.3, 3.02)); });
      [-1, 1].forEach((s) => { k.put(M.stone, arch(2.1, 3.1, s * 11, 0, 10.05)); k.put(M.dark, arch(1.6, 2.8, s * 11, 0, 10.1)); });
      // Lan can gạch hoa
      const rail = (x, z, w, d) => { const n = Math.round(Math.max(w, d) / 1.1); k.put(M.green, box(w || 0.1, 0.5, d || 0.1, x, H + 0.42, z)); k.put(M.cream, box((w || 0) + 0.18, 0.12, (d || 0) + 0.18, x, H + 0.75, z), ...Array.from({ length: n + 1 }, (_, i) => box(0.2, 0.85, 0.2, x + (i / n - 0.5) * w, H + 0.5, z + (i / n - 0.5) * d))); };
      rail(0, 2.7, 16.6, 0); [-1, 1].forEach((s) => { rail(s * 11, 9.7, 4.6, 0); rail(s * 8.75, 6.3, 0, 6.6); rail(s * 13.2, 3.4, 0, 12.4); });
      hall(k, 8.2, 4, H, M.yellow, { h: 2.6, n: 5, tiers: 2 });
      [-1, 1].forEach((s) => { hall(k, 4.6, 3.2, H, M.green, { h: 2.1, n: 3, x: s * 6.8 }); hall(k, 3.4, 5.2, H, M.green, { h: 1.9, n: 2, x: s * 11, z: 2.6 }); hall(k, 3.8, 3.8, H, M.green, { h: 2.1, n: 2, tiers: 2, x: s * 11, z: 7.7 }); });
      return k.done();
    },
    /* Kỳ Đài: ba tầng và cột cờ */
    kyDai() {
      const k = kit(), tier = (a, b, h, y) => at(new T.CylinderGeometry(a, b, h, 4), 0, y + h / 2, 0, 0, PI / 4);
      k.put(M.brick, tier(6.6, 7.4, 2, 0), tier(4.9, 5.6, 2, 2.1), tier(3.3, 3.9, 2, 4.2)); k.put(M.stone, tier(6.8, 6.8, 0.25, 2), tier(5.1, 5.1, 0.25, 4.1), tier(3.5, 3.5, 0.25, 6.2)); k.put(M.dark, arch(1, 1.4, 0, 0, 5.05));
      k.put(M.white, cyl(0.13, 0.24, 13, 8, 0, 12.8)); flagOn(k, 0, 17.6, 0, 4.6); return k.done();
    },
    /* Thành gạch chạy dọc theo trục x */
    rampart(len) {
      const k = kit(), n = Math.round(len / 1.6), long = (w, h, d, y) => at(new T.BoxGeometry(w, h, d, Math.ceil(len / 2), 1, 1), 0, y);
      k.put(M.brick, long(len, 2.6, 1.5, 1.3), ...Array.from({ length: n }, (_, i) => box(1.05, 0.55, 0.4, (i + 0.5 - n / 2) * (len / n), 3.05, 0.5))); k.put(M.stone, long(len, 0.18, 1.75, 2.7)); k.put(M.brick2, long(len, 0.5, 1.8, 0.25)); return k.done();
    },
    palace() { const k = kit(); k.put(M.stone, box(10.4, 0.5, 6.6, 0, 0.25), box(3, 0.25, 1.2, 0, 0.12, 3.8)); hall(k, 9, 5.2, 0.5, M.yellow, { h: 2.3, n: 6, tiers: 2 }); return k.done(); },
    /* Cửu Đỉnh */
    urn() { const k = kit(), p = [[0.35, 0.55], [0.72, 0.7], [0.86, 1.05], [0.78, 1.4], [0.66, 1.52], [0.8, 1.66], [0.72, 1.66], [0, 1.5]].map(([r, y]) => new T.Vector2(r, y)); k.put(M.stone, box(1.7, 0.3, 1.7, 0, 0.15)); k.put(M.bronze, new T.LatheGeometry(p, 14), ...ring(3, (a) => cyl(0.12, 0.09, 0.6, 6, Math.cos(a) * 0.45, 0.55, Math.sin(a) * 0.45)), ...[-1, 1].map((s) => at(new T.TorusGeometry(0.2, 0.05, 5, 10), s * 0.72, 1.85, 0))); return k.done(); },
    /* Khuê Văn Các */
    khueVan() {
      const k = kit(); k.put(M.terra, box(6.4, 0.4, 6.4, 0, 0.2), box(5.4, 0.3, 5.4, 0, 0.5)); k.put(M.white, ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.85, 3.2, 0.85, x * 1.75, 2.2, z * 1.75))), box(4.7, 0.35, 4.7, 0, 3.9));
      k.put(M.red, box(4, 0.7, 4, 0, 4.4), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => box(0.28, 2.6, 0.28, x * 1.75, 5.35, z * 1.75))), box(4, 0.3, 4, 0, 6.5)); k.put(M.wood, box(3.3, 2.2, 3.3, 0, 5.4));
      [0, 1, 2, 3].forEach((q) => { const r = q * PI / 2, turn = (g) => at(g, 0, 0, 0, 0, r); k.put(M.lit, turn(at(new T.CircleGeometry(0.72, 20), 0, 5.45, 1.68))); k.put(M.gold, turn(at(new T.TorusGeometry(0.74, 0.09, 5, 20), 0, 5.45, 1.7))); k.put(M.red, ...ring(8, (a) => turn(box(0.05, 0.75, 0.05, Math.cos(a) * 0.36, 5.45 + Math.sin(a) * 0.36, 1.72, 0, 0, a - PI / 2)))); });
      k.put(M.clay, hipRoof(5.8, 5.8, 0.8, 6.65, { ends: 0.6, top: 0.52 }), hipRoof(4, 4, 1.35, 7.75, { ends: 0.5 })); k.put(M.red, box(2.6, 0.5, 2.6, 0, 7.55)); k.put(M.gold, box(1.2, 0.18, 0.2, 0, 9.1), at(new T.SphereGeometry(0.24, 8, 6), 0, 9.35)); return k.done();
    },
    /* Tháp Rùa trên gò cỏ */
    thapRua() {
      const k = kit(), hill = new T.SphereGeometry(5.6, 18, 6, 0, PI * 2, 0, PI / 2); hill.scale(1, 0.16, 0.8); k.put(M.grass, hill); k.put(M.stone, cyl(5.4, 5.6, 0.35, 18, 0, 0.08).scale(1, 1, 0.8));
      const tier = (w, d, h, y, n, m) => { k.put(M.stone, box(w, h, d, 0, y + h / 2)); k.put(M.cream, box(w + 0.35, 0.22, d + 0.35, 0, y + h), box(w + 0.2, 0.16, d + 0.2, 0, y + 0.08)); for (let i = 0; i < n; i++) [-1, 1].forEach((s) => k.put(M.lit, arch(0.8, h * 0.66, (i - (n - 1) / 2) * (w / n), y + 0.25, s * (d / 2 + 0.03)))); for (let i = 0; i < m; i++) [-1, 1].forEach((s) => k.put(M.lit, at(arch(0.75, h * 0.66, 0, 0, 0), s * (w / 2 + 0.03), y + 0.25, (i - (m - 1) / 2) * (d / m), 0, PI / 2))); };
      tier(5, 3.9, 2.3, 0.8, 3, 2); tier(3.9, 3, 1.9, 3.3, 3, 2); tier(2.7, 2.1, 1.5, 5.4, 1, 1); tier(1.5, 1.4, 1.1, 7, 1, 1); k.put(M.clay, hipRoof(2.3, 2.1, 0.7, 8.2, { ends: 0.5 })); k.put(M.cream, cone(0.16, 0.7, 6, 0, 9.2)); return k.done();
    },
    /* Cầu Thê Húc, dài 14 theo trục x */
    theHuc() {
      const k = kit(), n = 14, y = (x) => 0.75 + 1.15 * (1 - (x / 7) ** 2);
      for (let i = 0; i < n; i++) { const x = i - 6.5, a = -Math.atan(-2.3 * x / 49); k.put(M.red, box(1.06, 0.14, 2, x, y(x), 0, 0, 0, -a), ...[-1, 1].flatMap((s) => [0.45, 0.8].map((h) => box(1.06, 0.09, 0.09, x, y(x) + h, s, 0, 0, -a)))); }
      for (let i = 0; i <= n; i++) { const x = i - 7; k.put(M.red, ...[-1, 1].flatMap((s) => [box(0.13, 1, 0.13, x, y(x) + 0.45, s), ...(i % 2 ? [] : [cyl(0.1, 0.1, y(x) + 0.5, 6, x, y(x) / 2 - 0.25, s * 0.85)])])); k.put(M.gold, ...[-1, 1].map((s) => at(new T.SphereGeometry(0.1, 6, 5), x, y(x) + 1, s))); }
      return k.done();
    },
    /* Dãy nhà ống quay mặt về +z */
    street(x0, x1, seed = 0) {
      const k = kit(), walls = [M.cream, M.white, M.pink, M.ochre]; let x = x0, i = seed;
      while (x < x1 - 0.5) {
        const w = Math.min(3.4 + ((i * 7) % 4) * 0.25, x1 - x), n = (i * 3 + 1) % 4, h = 7.6 + ((i * 5) % 4) * 1.1, cx = x + w / 2, z = ((i * 3) % 3) * 0.2, F = 2 + z;
        const f = new T.PlaneGeometry(w, h), uv = f.attributes.uv; for (let q = 0; q < 4; q++) uv.setX(q, (n + 0.004 + uv.getX(q) * 0.992) / 4); k.put(shopMat(), at(f, cx, h / 2, F + 0.02));
        k.put(walls[n], box(w, h, 4, cx, h / 2, z), box(w, 0.7, 0.14, cx, h + 0.3, F - 0.05));
        const aw = 5; for (let q = 0; q < aw; q++) k.put(q % 2 ? M.white : [M.red, M.leaf, M.gold, M.blue][n], box(w / aw, 0.06, 1.3, x + (q + 0.5) * (w / aw), h * 0.2, F + 0.6, 0.3));
        [0.3, 0.527].forEach((u, q) => { k.put(M.white, box(w * 0.86, 0.12, 0.6, cx, h * u, F + 0.3)); if ((i + q) % 2) k.put(M.leaf, ...[-0.3, 0, 0.3].map((e) => at(new T.IcosahedronGeometry(0.26, 0), cx + e * w, h * u + 0.25, F + 0.42))); });
        if (i % 3 === 0) k.put(M.grey, cyl(0.6, 0.6, 1, 10, cx, h + 0.9, -0.6)); if (i % 3 === 1) k.put(M.clay, hipRoof(w, 4, 1, h + 0.05, { ends: 0, z }));
        if (i % 4 === 2) { k.put(M.wood, cyl(0.03, 0.03, 1.5, 5, x + 0.3, h * 0.4, F + 0.7, 0.9)); flagOn(k, x + 0.3, h * 0.42 + 0.45, F + 1.2, 1); }
        x += w; i++;
      }
      return k.done();
    },
    /* Thân Cầu Rồng: uốn hai nhịp trên một đoạn dài len theo trục z, nối liền các đoạn */
    dragon(len, part) {
      const k = kit(), Y = (z) => 4.1 + 2.5 * Math.cos((z / len) * PI * 4), N = 32;
      const deck = new T.BoxGeometry(4.6, 0.5, len, 1, 1, 16); k.put(M.road, at(deck, 0, 2.6, -len / 2)); k.put(M.white, ...[-1, 1].map((s) => at(new T.BoxGeometry(0.12, 0.7, len, 1, 1, 16), s * 2.3, 3, -len / 2)));
      [0.25, 0.75].forEach((u) => k.put(M.white, cyl(0.7, 0.95, 2.6, 8, 0, 1.2, -len * u)));
      if (part === 'none') return k.done();
      const taper = (u) => (part === 'tail' ? 1 - 0.8 * u : 1);
      for (let i = 0; i < N; i++) {
        const z0 = -(i / N) * len, z1 = -((i + 1) / N) * len, y0 = Y(z0), y1 = Y(z1), L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, len / N), r = 0.62 * taper(i / N);
        k.put(M.steel, at(new T.CylinderGeometry(r, r, L + 0.1, 9, 1), 0, (y0 + y1) / 2, (z0 + z1) / 2, PI / 2 + a));
        k.put(M.gold, at(new T.TorusGeometry(r + 0.06, 0.075, 5, 12), 0, y0, z0, a), at(new T.ConeGeometry(0.2 * taper(i / N) + 0.05, 0.75, 4), 0, y0 + r + 0.25, z0, 0.5));
        if (i % 4 === 2) k.put(M.white, ...[-1, 1].map((s) => box(0.07, Math.max(0.1, Math.abs(y0 - 2.7)), 0.07, s * 0.5, (y0 + 2.7) / 2, z0)));
      }
      if (part === 'tail') k.put(M.steel, cone(0.9, 1.9, 4, 0, Y(-len) + 0.5, -len - 0.5, -0.9));
      if (part === 'head') {
        const y = Y(0) + 0.5, z = 1.3;
        k.put(M.steel, at(new T.CylinderGeometry(0.75, 0.66, 2, 9), 0, y - 0.25, 0.6, 1.2), at(new T.SphereGeometry(1.05, 12, 9), 0, y, z + 0.5), box(1.35, 0.6, 1.9, 0, y + 0.02, z + 1.7, 0.12), box(1.1, 0.26, 1.6, 0, y - 0.68, z + 1.35, 0.42), ...[-1, 1].map((s) => at(new T.SphereGeometry(0.26, 8, 6), s * 0.42, y + 0.4, z + 2.45)));
        k.put(M.red, box(0.8, 0.1, 1.5, 0, y - 0.42, z + 1.5, 0.3)); k.put(M.white, ...[-1, 1].flatMap((s) => [0.6, 1.1, 1.6, 2.2].map((q) => cone(0.1, 0.32, 4, s * 0.55, y - 0.36, z + q + 0.3, PI))), ...[-1, 1].map((s) => at(new T.SphereGeometry(0.3, 10, 8), s * 0.72, y + 0.55, z + 0.95)));
        k.put(M.dark, ...[-1, 1].map((s) => at(new T.SphereGeometry(0.16, 8, 6), s * 0.86, y + 0.58, z + 1.12)));
        k.put(M.gold, ...[-1, 1].flatMap((s) => [cone(0.2, 1.9, 5, s * 0.55, y + 1.45, z - 0.3, -0.75, 0, -s * 0.25), ...[0, 1, 2].map((q) => cone(0.26, 1.5, 4, s * (0.9 + q * 0.1), y + 0.3 - q * 0.5, z - 0.5, -1.6, 0, -s * 0.5))]));
      }
      return k.done();
    },
    /* Bãi biển Mỹ Khê: cát, viền sóng */
    beach(len) { const k = kit(), strip = (w, x, y) => at(new T.PlaneGeometry(w, len + 0.02, 1, 16), x, y, -len / 2, -PI / 2); k.put(M.sand, strip(13.5, 12.6, 0.02)); k.put(M.foam, ...Array.from({ length: 16 }, (_, i) => box(0.7 + (i % 3) * 0.3, 0.05, 2.05, 19.3 + Math.sin(i * 0.785) * 0.55, 0.06, -(i + 0.5) * len / 16)), ...Array.from({ length: 8 }, (_, i) => box(0.35, 0.05, 2.6, 24 + Math.sin(i * 1.57) * 0.9, 0.06, -(i + 0.5) * len / 8))); return k.done(); },
    parasol(c) { const k = kit(), m = [M.red, M.blue, M.gold][c % 3]; k.put(M.white, cyl(0.05, 0.05, 2.4, 6, 0, 1.2)); ring(8, (a, i) => k.put(i % 2 ? M.white : m, at(new T.ConeGeometry(1.5, 0.6, 2, 1, true, 0, PI / 4), 0, 2.4, 0, 0, a))); k.put(M.wood, box(0.75, 0.12, 1.9, 0.9, 0.4, 0.2), box(0.75, 0.12, 0.9, 0.9, 0.68, -1, 0.7)); return k.done(); },
    /* Thúng chai */
    basket() { const k = kit(), p = [[0, 0.05], [0.7, 0.1], [1.05, 0.4], [1.12, 0.72], [1.02, 0.7], [0.9, 0.35], [0, 0.22]].map(([r, y]) => new T.Vector2(r, y)); k.put(M.wood, new T.LatheGeometry(p, 16)); k.put(M.gold, at(new T.TorusGeometry(1.08, 0.07, 5, 18), 0, 0.72, 0, PI / 2)); k.put(M.stone, cyl(0.04, 0.04, 2.2, 5, 0.3, 0.8, 0, 0.5, 0, 0.9)); return k.done(); },
    /* Cây dừa */
    coconut() {
      const k = kit(), P = (u) => [Math.pow(u, 1.8) * 1.5, u * 5.6]; for (let i = 0; i < 6; i++) { const [x0, y0] = P(i / 6), [x1, y1] = P((i + 1) / 6); k.put(M.bark, cyl(0.15 - i * 0.012, 0.18 - i * 0.012, Math.hypot(x1 - x0, y1 - y0) + 0.05, 7, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, -Math.atan2(x1 - x0, y1 - y0))); }
      for (let i = 0; i < 9; i++) { const g = new T.PlaneGeometry(0.75, 3, 2, 6), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const u = (p.getY(j) + 1.5) / 3, x = p.getX(j) * Math.sin(PI * Math.min(1, u * 0.86 + 0.12)); p.setXYZ(j, x, Math.sin(u * 2.3) * 0.8 - u * u * 1.3 - Math.abs(x) * 0.5, u * 2.5); } g.computeVertexNormals(); k.put(M.leaf, at(g, 1.5, 5.6, 0, 0, i * 0.698 + (i % 2) * 0.2)); }
      k.put(M.wood, ...ring(4, (a) => at(new T.SphereGeometry(0.2, 7, 5), 1.5 + Math.cos(a) * 0.28, 5.35, Math.sin(a) * 0.28))); return k.done();
    },
    /* Chợ Bến Thành, mặt quay về +z, rộng 17 */
    benThanh() {
      const k = kit(); k.put(M.ochre, box(17, 3.4, 5, 0, 1.7, -1), box(4.6, 7.4, 4, 0, 3.7, 0.4)); k.put(M.cream, box(17.3, 0.3, 5.3, 0, 3.4, -1), box(5, 0.35, 4.4, 0, 4.2, 0.4), box(5, 0.35, 4.4, 0, 7.4, 0.4), ...[-1, 1].map((s) => box(0.5, 7.4, 0.5, s * 2.15, 3.7, 2.3)));
      k.put(M.clay, tileRoof(17.6, 6.4, 1.6, 3.5, { z: -1, seg: 8 }), hipRoof(5.6, 5, 1.7, 7.6, { ends: 0.1, z: 0.4 })); k.put(M.gold, cone(0.12, 0.9, 6, 0, 9.6, 0.4));
      k.put(M.lit, arch(2.2, 3.2, 0, 0, 2.45), ...[-7, -5, -3.4, 3.4, 5, 7].map((x) => arch(1.2, 2.3, x, 0, 1.54))); k.put(M.white, at(new T.CircleGeometry(0.98, 24), 0, 5.8, 2.46), ...[-1, 1].map((s) => at(new T.CircleGeometry(0.98, 24), s * 2.34, 5.8, 0.4, 0, s * PI / 2)));
      k.put(M.dark, at(new T.TorusGeometry(1, 0.08, 5, 24), 0, 5.8, 2.47), box(0.09, 0.62, 0.04, 0, 6.08, 2.5), box(0.5, 0.09, 0.04, 0.22, 5.8, 2.5)); k.put(M.red, box(4, 0.62, 0.1, 0, 3.72, 2.48)); k.put(M.wood, ...[-7, -5, 5, 7].map((x) => box(1.6, 0.8, 1, x, 0.4, 2.6)));
      const sign = new T.PlaneGeometry(3.9, 0.56); k.put(signs(), at(sign, 0, 3.72, 2.56)); return k.done();
    },
    /* Nhà thờ Đức Bà, mặt quay về +z */
    notreDame() {
      const k = kit(); k.put(M.terra, box(5, 6.4, 10, 0, 3.2, -4.5), ...[-1, 1].map((s) => box(2.4, 9, 2.4, s * 3.1, 4.5, 0))); k.put(M.clay, tileRoof(10.4, 5.8, 2, 0, { seg: 4 }).applyMatrix4(new T.Matrix4().makeRotationY(PI / 2)).applyMatrix4(new T.Matrix4().makeTranslation(0, 6.4, -4.5)));
      k.put(M.stone, box(5, 0.25, 0.3, 0, 4, 0.6), ...[-1, 1].flatMap((s) => [2.9, 5.6, 9].map((y) => box(2.6, 0.22, 2.6, s * 3.1, y))), at(new T.TorusGeometry(0.85, 0.14, 6, 20), 0, 5.2, 0.62)); k.put(M.terra, box(4, 6.6, 1, 0, 3.3, 0.05));
      k.put(M.lit, at(new T.CircleGeometry(0.8, 20), 0, 5.2, 0.6), arch(1.5, 2.6, 0, 0, 0.6), ...[-1, 1].flatMap((s) => [arch(1.1, 2.1, s * 3.1, 0, 1.24), arch(0.6, 1.6, s * 3.1 - 0.45, 3.4, 1.24), arch(0.6, 1.6, s * 3.1 + 0.45, 3.4, 1.24), arch(0.55, 2, s * 3.1 - 0.45, 6.4, 1.24), arch(0.55, 2, s * 3.1 + 0.45, 6.4, 1.24)]));
      k.put(M.lit, ...[-1, 1].flatMap((s) => [-2.6, -4.6, -6.6, -8.4].map((z) => at(arch(0.8, 3, 0, 0, 0), s * 2.53, 1.6, z, 0, s * PI / 2)))); k.put(M.stone, ...[-1, 1].map((s) => box(0.16, 0.25, 8, s * 2.52, 5.4, -5.3)));
      k.put(M.grey, ...[-1, 1].map((s) => at(new T.ConeGeometry(1.5, 4.4, 4), s * 3.1, 11.2, 0, 0, PI / 4))); k.put(M.white, ...[-1, 1].flatMap((s) => [box(0.08, 0.8, 0.08, s * 3.1, 13.7), box(0.45, 0.08, 0.08, s * 3.1, 13.8)])); return k.done();
    },
    /* Landmark 81 và Bitexco */
    landmark() { const k = kit(); [[0, 0, 46], [1, 0, 41], [-1, 0, 37], [0, 1, 43], [0, -1, 35], [1, 1, 31], [-1, 1, 27], [1, -1, 25], [-1, -1, 29]].forEach(([x, z, h]) => { const g = new T.BoxGeometry(2.7, h, 2.7, 1, 12, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * h / 12); k.put(towerMat(), at(g, x * 2.75, h / 2, z * 2.75)); }); k.put(M.white, cone(0.5, 7, 6, 0, 49.5)); return k.done(); },
    bitexco() {
      const k = kit(), g = new T.CylinderGeometry(1, 1, 34, 20, 16), p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + 17) / 34, r = 3.2 * (0.82 + 0.3 * Math.sin(u * 2.2)) * (1 - 0.72 * u ** 3); p.setX(i, p.getX(i) * r * 1.15); p.setZ(i, p.getZ(i) * r * 0.85); uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 3); } g.computeVertexNormals(); k.put(towerMat(), at(g, 0, 17));
      k.put(M.white, cyl(2.3, 1.5, 0.5, 16, 3, 25.5, 0)); k.put(M.white, cone(0.18, 5, 6, 0, 36)); return k.done();
    },
    block(h, w = 5) { const k = kit(), g = new T.BoxGeometry(w, h, w, 1, 6, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * h / 9); k.put(towerMat(), at(g, 0, h / 2)); k.put(M.white, box(w + 0.2, 0.3, w + 0.2, 0, h)); return k.done(); },
    scooter() { const k = kit(); k.put(M.dark, ...[-0.6, 0.6].map((z) => at(new T.TorusGeometry(0.24, 0.09, 6, 12), 0, 0.3, z, 0, PI / 2))); k.put(M.red, box(0.32, 0.4, 0.75, 0, 0.55, -0.42), box(0.3, 0.12, 0.6, 0, 0.36, 0.15), box(0.34, 0.75, 0.12, 0, 0.72, 0.5, -0.25)); k.put(M.dark, box(0.3, 0.12, 0.75, 0, 0.82, -0.4), box(0.62, 0.06, 0.06, 0, 1.12, 0.4)); return k.done(); },
  };
}
const signs = (() => { let m; return () => m || (m = lambert(0xffffff, { map: canvasTexture(512, 74, (c) => { c.fillStyle = '#b52a22'; c.fillRect(0, 0, 512, 74); c.fillStyle = '#ffe9b0'; c.font = '800 50px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHỢ BẾN THÀNH', 256, 40); }), emissive: 0x3a1408 })); })();
