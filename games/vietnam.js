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
      k.put(M.cream, box(w + 0.08, 0.16, D + 0.6, x, 4.55), box(w + 0.08, 0.16, D + 0.6, x, 2.0), ...[-1, 1].map((q) => box(0.2, 3.5, D + 0.56, x + q * (w / 2 - 0.08), 3.35)));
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
