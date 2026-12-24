/* Khu phố nhỏ của game "Một ngày ở phố nhỏ": sân trường, phố đi bộ và cửa hàng.
   Trục x chạy dọc phố (đông dương), z dương về phía trường. Mọi khối tĩnh được gộp lưới một lần. */
import * as T from '../assets/vendor/three-games.min.js';
import { FONT, Kit, rnd } from '../scene3d/rooms.js';
import { paint, std } from '../scene3d/apartment.js';
import { bike } from '../scene3d/sets.js';

const PI = Math.PI, hex = (c) => `#${new T.Color(c).getHexString()}`;
const FRONT = 4.7; // mặt tiền nhà cách tim phố

/* Gộp mọi lưới tĩnh cùng chất liệu thành một, màu đưa vào đỉnh: vài trăm khối còn vài lượt vẽ. */
function bake(group) {
  group.updateMatrixWorld(true);
  const sets = new Map(), drop = [], c = new T.Color(), v = new T.Vector3(), n3 = new T.Matrix4();
  const keep = []; group.traverse((o) => { if (o.userData.live) keep.push(o); }); keep.forEach((o) => group.attach(o)); // chữ trên biển giữ nguyên, tách khỏi tấm biển sắp gộp
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.live || Array.isArray(o.material)) return;
    const m = o.material, key = [m.type, m.map ? m.map.uuid : '', m.side, m.transparent, m.alphaTest, m.fog, o.castShadow, o.receiveShadow, m.emissive ? m.emissive.getHex() : 0].join('|');
    if (!sets.has(key)) sets.set(key, { m, list: [], cast: o.castShadow, get: o.receiveShadow });
    sets.get(key).list.push(o); drop.push(o);
  });
  sets.forEach(({ m, list, cast, get }) => {
    let nv = 0, ni = 0; list.forEach((o) => { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let a = 0, b = 0;
    list.forEach((o) => {
      const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv; c.copy(o.material.color); n3.copy(o.matrixWorld).invert().transpose();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(P, (a + i) * 3);
        v.fromBufferAttribute(q, i).transformDirection(n3).toArray(N, (a + i) * 3);
        if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); } c.toArray(C, (a + i) * 3);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[b++] = g.index.getX(i) + a; else for (let i = 0; i < p.count; i++) I[b++] = i + a;
      a += p.count;
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
    const mat = m.clone(); mat.color.set(0xffffff); mat.vertexColors = true; const o = new T.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = get; group.add(o);
  });
  drop.forEach((o) => o.removeFromParent());
}

const uv = (g, a, b) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g; };
const wrap = (t) => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

function textures() {
  const r = rnd(11);
  const tile = wrap(paint(256, 256, (g) => { // ngói âm dương
    g.fillStyle = '#4b535b'; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 8; x++) { const s = g.createLinearGradient(x * 32, 0, x * 32 + 32, 0); s.addColorStop(0, '#3a4149'); s.addColorStop(0.3, '#8b949c'); s.addColorStop(0.55, '#6b747c'); s.addColorStop(0.75, '#333a41'); s.addColorStop(1, '#3a4149'); g.fillStyle = s; g.fillRect(x * 32, 0, 32, 256); }
    for (let y = 0; y < 8; y++) { g.fillStyle = 'rgba(20,24,30,.5)'; g.fillRect(0, y * 32, 256, 4); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, y * 32 + 4, 256, 3); }
  }));
  const stone = wrap(paint(512, 512, (g) => { // đá lát phố
    g.fillStyle = '#8d857a'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const v = 176 + r() * 34; g.fillStyle = `rgb(${v},${v - 7},${v - 20})`; g.beginPath(); g.roundRect(x * 128 + (y % 2) * 64 + 2, y * 64 + 2, 124, 60, 5); g.fill(); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,250' : '70,60,50'},.07)`; g.beginPath(); g.ellipse(x * 128 + (y % 2) * 64 + r() * 124, y * 64 + r() * 60, 4 + r() * 13, 2 + r() * 6, r() * 3, 0, 7); g.fill(); } }
  }));
  const pave = wrap(paint(256, 256, (g) => { g.fillStyle = '#d9cdb8'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = r() * 16; g.fillStyle = `rgb(${214 + v},${197 + v},${170 + v})`; g.fillRect(x * 64 + (y % 2) * 32 + 1, y * 32 + 1, 62, 30); } }));
  const grass = wrap(paint(512, 512, (g) => { g.fillStyle = '#86b25c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { g.strokeStyle = `hsla(${84 + r() * 22},${36 + r() * 20}%,${34 + r() * 24}%,.5)`; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y - 4 - r() * 8); g.stroke(); } }));
  const wood = wrap(paint(256, 256, (g) => { g.fillStyle = '#d2a777'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(90,50,20,${0.04 + r() * 0.1})`; g.fillRect(0, i * 64, 256, 62); g.fillStyle = 'rgba(60,30,10,.4)'; g.fillRect(0, i * 64 + 62, 256, 2); } for (let i = 0; i < 80; i++) { g.strokeStyle = 'rgba(90,50,20,.14)'; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 5, 170, y - 5, 256, y); g.stroke(); } }));
  return { tile, stone, pave, grass, wood };
}

/* Trong quán ăn: bốn bàn, quầy bếp cuối quán, thực đơn trên tường */
function diner(k, { S, tx, flat, wall, lantern }) {
  const { x: X, z: F } = S, D = 8.8, dark = 0x7d4a2a, z0 = F - D + 0.2, B = -11.05; // B: tim quầy bếp
  flat(6.7, D, tx.wood, 3, 4, X, 0.015, F - D / 2 + 0.1); k.box(6.8, 0.08, D, 0xf6ead2, X, 3.05, F - D / 2);
  [-1, 1].forEach((s) => { k.box(0.04, 1.0, 6, 0x9a5c38, X + s * 3.3, 0.5, F - 3.05); k.box(0.07, 0.06, 6, 0x6b3a20, X + s * 3.29, 1.02, F - 3.05); });
  const table = (x, z, d) => { k.box(0.78, 0.05, d, 0xa9683c, x, 0.735, z); k.box(0.7, 0.09, d - 0.1, 0x8a5430, x, 0.67, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.box(0.055, 0.7, 0.055, 0x7a4628, x + a * 0.33, 0.35, z + b * (d / 2 - 0.07))); wall(x - 0.39, z - d / 2, x + 0.39, z + d / 2, false); k.cyl(0.035, 0.03, 0.13, 0xf3ead6, x, 0.825, z - d / 2 + 0.09); for (let i = 0; i < 5; i++) { const o = k.cyl(0.004, 0.003, 0.2, 0xb9793f, x + (i - 2) * 0.009, 0.9, z - d / 2 + 0.09, undefined, 6); o.rotation.z = (i - 2) * 0.08; } };
  [[-1, -6.9, 0.95, [0]], [-1, -9.2, 0.95, [0]], [1, -6.95, 1.55, [0.35, -0.4]], [1, -9.3, 0.95, [0]]].forEach(([s, z, d, seats]) => { table(X + s * 2.12, z, d); seats.forEach((q) => { k.chair(X + s * 2.88, z + q, -s * PI / 2, dark, 0xb8493a); wall(X + s * 3.12, z + q - 0.24, X + s * 2.64, z + q + 0.24, false); }); });
  // quầy bếp, bếp lò, chảo, kệ bát
  k.box(6.6, 0.92, 0.62, 0x9a5c38, X, 0.46, B); k.box(6.64, 0.05, 0.74, 0xefe3cb, X, 0.945, B); for (let i = 0; i < 9; i++) k.box(0.62, 0.62, 0.02, 0xb8733f, X - 2.88 + i * 0.72, 0.48, B + 0.315); wall(X - 3.4, B - 0.35, X + 3.4, B + 0.35, false);
  k.box(6.6, 3, 0.05, 0xf1eee4, X, 1.5, z0 + 0.04); for (let i = 1; i < 9; i++) k.box(6.6, 0.008, 0.006, 0xd2ccbc, X, i * 0.32, z0 + 0.07); k.box(6.4, 0.86, 0.6, 0xbfc5c8, X, 0.43, z0 + 0.36); [-1.9, -0.9, 1.1].forEach((dx, i) => { k.cyl(0.2, 0.2, 0.04, 0x2b2e33, X + dx, 0.88, z0 + 0.38, undefined, 24); if (i < 2) { const o = k.mesh(new T.SphereGeometry(0.23, 24, 10, 0, PI * 2, PI / 2, PI / 2), std(0x33373d, { side: T.DoubleSide, metalness: 0.4, roughness: 0.5 }), X + dx, 1.08, z0 + 0.38); o.scale.y = 0.75; const h = k.cyl(0.016, 0.016, 0.3, 0x6b3a20, X + dx + 0.34, 1.12, z0 + 0.38, undefined, 8); h.rotation.z = -1.25; } else [0, 1, 2].forEach((j) => { k.cyl(0.26, 0.26, 0.15, 0xd9a866, X + dx, 0.98 + j * 0.16, z0 + 0.38, undefined, 28); k.cyl(0.268, 0.268, 0.025, 0xa8713f, X + dx, 1.05 + j * 0.16, z0 + 0.38, undefined, 28); }); });
  [1.72, 2.16].forEach((y, j) => { k.box(2.3, 0.04, 0.3, 0xa9683c, X - 2.0, y, z0 + 0.22); for (let i = 0; i < 8; i++) { if (j) k.cyl(0.085, 0.045, 0.08, i % 3 ? 0xffffff : 0x7fa8c4, X - 2.98 + i * 0.28, y + 0.06, z0 + 0.22); else for (let q = 0; q < 3; q++) k.cyl(0.1, 0.06, 0.025, 0xffffff, X - 2.98 + i * 0.28, y + 0.035 + q * 0.025, z0 + 0.22); } });
  const board = k.pic(2.5, 1.35, paint(1000, 540, (g, W, H) => { g.fillStyle = '#2f3a34'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b9793f'; g.lineWidth = 22; g.strokeRect(0, 0, W, H); g.fillStyle = '#ffd98a'; g.textAlign = 'center'; g.font = `800 74px ${FONT}`; g.fillText('菜单', W / 2, 98); g.font = `600 58px ${FONT}`; MENU.forEach(([n, p], i) => { const x = i < 4 ? 80 : 560, y = 190 + (i % 4) * 88; g.textAlign = 'left'; g.fillStyle = '#fff6e0'; g.fillText(n, x, y); g.textAlign = 'right'; g.fillStyle = '#ffd98a'; g.fillText(`${p}块`, x + 360, y); }); }), X + 1.95, 2.12, z0 + 0.1); board.userData.live = true;
  [[-2.1, -5.6], [2.1, -5.6], [-2.1, -8.2], [2.1, -8.2]].forEach(([dx, z]) => lantern(X + dx, 2.62, z, 0.17));
  { const b = k.sign('欢迎', 1.3, 0.62, '#a5281e', '#ffe7a8', X - 3.27, 2.1, -8.05, PI / 2); b.children[0].userData.live = true; const c = k.sign('好吃', 1.3, 0.62, '#a5281e', '#ffe7a8', X + 3.27, 2.1, -8.2, -PI / 2); c.children[0].userData.live = true; }
  const v = (x, y, z) => new T.Vector3(x, y, z); return { inside: v(X, 1.5, -8.5), slot0: v(X - 1.25, 1.35, B), slot1: v(X + 1.2, 1.35, B), slot2: v(X + 1.95, 1.35, B), hospital: v(4, 4, -5) };
}

/* Mặt tầng trệt và tầng trên vẽ trên một tấm, chi tiết nổi dựng bằng khối thật. */
function shopFront(kind, wall, wood, lit) {
  return paint(1024, 1024, (g, W, H) => {
    const frame = hex(wood), dark = hex(new T.Color(wood).multiplyScalar(0.55));
    g.fillStyle = hex(wall); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '80,60,40'},.03)`; g.beginPath(); g.ellipse((i * 211) % W, (i * 97) % H, 30, 14, i, 0, 7); g.fill(); }
    // cửa sổ song gỗ tầng trên
    for (let i = 0; i < 3; i++) {
      const x = 92 + i * 300, y = 120, w = 240, h = 250; g.fillStyle = dark; g.fillRect(x - 12, y - 12, w + 24, h + 24); g.fillStyle = lit; g.fillRect(x, y, w, h);
      g.strokeStyle = frame; g.lineWidth = 12; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke(); g.lineWidth = 5;
      for (let a = 0; a < 2; a++) { const u = x + a * (w / 2) + 14, q = w / 2 - 28; g.strokeRect(u, y + 16, q, h - 32); g.strokeRect(u + 16, y + 62, q - 32, h - 124); [[0, 16, 16, 62], [q, 16, q - 16, 62], [0, h - 16, 16, h - 62], [q, h - 16, q - 16, h - 62]].forEach(([p, k, m, n]) => { g.beginPath(); g.moveTo(u + p, y + k); g.lineTo(u + m, y + n); g.stroke(); }); g.beginPath(); g.moveTo(u + q / 2, y + 62); g.lineTo(u + q / 2, y + h - 62); g.moveTo(u + 16, y + h / 2); g.lineTo(u + q - 16, y + h / 2); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 14, y + h + 12, w + 28, 10);
    }
    // tầng trệt: cửa gỗ và tủ kính
    const y0 = 540; g.fillStyle = dark; g.fillRect(0, y0, W, H - y0); const n = 6, q = W / n;
    for (let i = 0; i < n; i++) {
      const x = i * q + 10, w = q - 20, door = i === 2 || i === 3; g.fillStyle = frame; g.fillRect(x, y0 + 14, w, H - y0 - 14); const s = g.createLinearGradient(0, y0, 0, H); s.addColorStop(0, '#ffe9b8'); s.addColorStop(1, '#d59b5c'); g.fillStyle = s;
      const top = y0 + 34, h = door ? 270 : 300; g.fillRect(x + 14, top, w - 28, h); g.fillStyle = 'rgba(70,40,20,.42)';
      if (!door) { if (kind === 'books') for (let j = 0; j < 4; j++) for (let k = 0; k < 9; k++) { g.fillStyle = ['#a8443a', '#3f6d8c', '#c79a3c', '#4f7d5a', '#6b4a78'][(j * 3 + k * 2 + i) % 5]; g.fillRect(x + 20 + k * 13, top + 18 + j * 72, 10, 48 + ((k * 7) % 12)); } else for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { g.fillStyle = kind === 'tea' ? ['#4f7d5a', '#c9a45a', '#8a3a2a'][(j + k) % 3] : 'rgba(80,40,20,.45)'; g.beginPath(); g.ellipse(x + 36 + k * 38, top + 72 + j * 92, 14, 20, 0, 0, 7); g.fill(); g.fillRect(x + 16, top + 92 + j * 92, w - 32, 5); } }
      g.strokeStyle = dark; g.lineWidth = 5; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x + 14, top + (h * k) / 3); g.lineTo(x + w - 14, top + (h * k) / 3); g.stroke(); } g.beginPath(); g.moveTo(x + w / 2, top); g.lineTo(x + w / 2, top + h); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeRect(x + 22, top + h + 24, w - 44, H - top - h - 48);
    }
  });
}

/* Thực đơn của quán: tên món, giá một phần */
export const MENU = [['饺子', 1], ['面条', 10], ['包子', 3], ['米饭', 2], ['茶', 5], ['牛奶', 6], ['水', 1]];

/* place: ngôi nhà mở cửa vào được trong màn này, 'shop' (cửa hàng) hoặc 'diner' (quán ăn) */
export function buildTown(scene, place = 'shop') {
  const k = new Kit(scene, '', ''), tx = textures(), solids = [], live = new T.Group(); scene.add(live);
  const wall = (x0, z0, x1, z1, tall = true) => solids.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), tall });
  const post = (x, z, r = 0.25) => solids.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, tall: false });
  const flat = (w, d, map, sx, sy, x, y, z) => { const m = k.mesh(uv(new T.PlaneGeometry(w, d), sx, sy), std(0xffffff, { map, roughness: 0.95 }), x, y, z); m.rotation.x = -PI / 2; m.castShadow = false; return m; };
  const vsign = (text, x, y, z, bg, fg = '#fff', h = 1.5) => { // biển dọc chìa ra phố, đọc được từ xa
    const w = 0.56, map = paint(192, Math.round((192 * h) / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = text.length, s = Math.min(130, (H - 50) / n); g.font = `800 ${s}px ${FONT}`; [...text].forEach((c, i) => g.fillText(c, W / 2, H / 2 + (i - (n - 1) / 2) * s * 1.06 + 4)); });
    k.box(0.1, h + 0.08, w + 0.08, 0x3a2a22, x, y, z); [-1, 1].forEach((s) => { const p = k.pic(w, h, map, x + s * 0.06, y, z, undefined, (s * PI) / 2); p.userData.live = true; });
    k.box(0.05, 0.05, 0.7, 0x2c3036, x, y + h / 2 + 0.1, z - Math.sign(z) * -0.2);
  };
  const roof = (x, z, w, d, y, rise) => {
    const a = Math.atan2(rise, d / 2), L = Math.hypot(rise, d / 2) + 0.55, m = () => std(0xffffff, { map: tx.tile, roughness: 0.8 });
    [-1, 1].forEach((s) => { const o = k.mesh(uv(new T.BoxGeometry(w + 0.7, 0.13, L), (w + 0.7) / 1.5, L / 1.7), m(), x, y + rise / 2 - 0.12, z + s * (d / 4 + 0.2)); o.rotation.x = s * a; });
    k.box(w + 0.8, 0.26, 0.24, 0x4a525a, x, y + rise + 0.06, z); [-1, 1].forEach((s) => { const o = k.mesh(new T.ConeGeometry(0.17, 0.7, 8), 0x4a525a, x + s * (w / 2 + 0.42), y + rise + 0.32, z); o.rotation.z = -s * 0.75; });
    const sh = new T.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rise); const g = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); const o = k.mesh(g, 0xe9e0cf, x - w / 2, y - 0.02, z); o.rotation.y = PI / 2;
  };
  // Mái hiên ngói che lối đi trước nhà; s = phía mặt tiền quay ra (+1: nhà dãy bắc)
  const eave = (x, z, w, s, y = 3.05) => { const o = k.mesh(uv(new T.BoxGeometry(w + 0.3, 0.1, 1.25), w / 1.5, 0.75), std(0xffffff, { map: tx.tile, roughness: 0.8 }), x, y, z + s * 0.5); o.rotation.x = s * 0.42; k.box(w + 0.3, 0.1, 0.1, 0x6a2a20, x, y - 0.27, z + s * 1.04); };
  const lamps = [], lantern = (x, y, z, r = 0.2) => lamps.push([x, y, z, r]);

  const house = ({ x, side, w = 7, wall: c, wood, text, bg, kind = '', open = false, d = 6, lit = '#cfe3ea' }) => {
    const s = side, z = -s * FRONT, h = 5.9, cz = z - s * d / 2; // side +1: dãy bắc, mặt nhà nhìn về +z
    if (open) { // cửa hàng để ngỏ: chỉ dựng tường quanh, bên trong là thật
      k.box(w, h - 3.1, d, c, x, 3.1 + (h - 3.1) / 2, cz); [-1, 1].forEach((q) => k.box(0.18, 3.1, d, c, x + q * (w / 2 - 0.09), 1.55, cz)); k.box(w, 3.1, 0.18, c, x, 1.55, z - s * (d - 0.09));
      wall(x - w / 2, z, x - w / 2 + 0.2, z - s * d); wall(x + w / 2 - 0.2, z, x + w / 2, z - s * d); wall(x - w / 2, z - s * (d - 0.2), x + w / 2, z - s * d);
      const map = shopFront(kind, c, wood, lit); map.repeat.set(1, 0.47); map.offset.set(0, 0.53); const p = k.mesh(new T.PlaneGeometry(w, h - 3.1), std(0xffffff, { map }), x, 3.1 + (h - 3.1) / 2, z + s * 0.012); p.castShadow = false; if (s < 0) p.rotation.y = PI;
    } else {
      k.box(w, h, d, c, x, h / 2, cz); const p = k.mesh(new T.PlaneGeometry(w, h), std(0xffffff, { map: shopFront(kind, c, wood, lit) }), x, h / 2, z + s * 0.012); p.castShadow = false; if (s < 0) p.rotation.y = PI;
      wall(x - w / 2, z, x + w / 2, z - s * d); k.box(1.7, 0.12, 0.55, 0xb7b0a4, x, 0.06, z + s * 0.28);
    }
    roof(x, cz, w, d, h, 1.5); eave(x, z, w, s);
    [-1, 1].forEach((q) => { k.cyl(0.1, 0.11, 2.95, 0x8a2f24, x + q * (w / 2 - 0.12), 1.48, z + s * 0.95, undefined, 12); k.cyl(0.17, 0.2, 0.16, 0xb7b0a4, x + q * (w / 2 - 0.12), 0.08, z + s * 0.95, undefined, 12); post(x + q * (w / 2 - 0.12), z + s * 0.95, 0.13); lantern(x + q * (w / 2 - 0.85), 2.42, z + s * 0.98); });
    if (text) { const b = k.sign(text, Math.min(w * 0.5, 0.95 * text.length + 0.9), 0.86, bg, '#ffe7a8', x, 3.72, z + s * 0.2, s < 0 ? PI : 0); b.children[0].userData.live = true; k.box(Math.min(w * 0.5, 0.95 * text.length + 0.9) + 0.14, 1.0, 0.04, 0xc99a3c, x, 3.72, z + s * 0.15); vsign(text, x - w / 2 + 0.28, 4.4, z + s * 0.62, bg, '#ffe7a8'); }
  };

  /* ---------- Nền, trời ---------- */
  const ground = flat(150, 150, tx.grass, 40, 40, 0, -0.05, 0); ground.receiveShadow = true;
  flat(56, 2 * FRONT + 0.4, tx.stone, 24, 4, 0, 0, 0);
  [-1, 1].forEach((s) => k.box(56, 0.05, 0.22, 0x9b9488, 0, 0.012, s * 2.85));
  const sky = new T.Mesh(new T.SphereGeometry(90, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, toneMapped: false, map: paint(2048, 1024, (g, W, H) => {
    const s = g.createLinearGradient(0, 0, 0, H * 0.52); s.addColorStop(0, '#4f9fdc'); s.addColorStop(0.6, '#a5d3ef'); s.addColorStop(1, '#fdeeda'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    const r = rnd(29); g.filter = 'blur(7px)'; for (let i = 0; i < 16; i++) { const x = r() * W, y = H * (0.18 + r() * 0.2), q = 0.6 + r(); for (let j = 0; j < 9; j++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.3})`; g.beginPath(); g.ellipse(x + (j - 4) * 24 * q, y + Math.abs(j - 4) * 4 * q - r() * 14, 34 * q, 17 * q, 0, 0, 7); g.fill(); } } g.filter = 'none';
    [['#b9cfd9', 0.462, 26], ['#9dbcc0', 0.478, 18], ['#86a98f', 0.492, 10]].forEach(([c, y, a], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) { const t = (x / W) * PI * 2; g.lineTo(x, H * y - Math.sin(t * (5 + i * 2) + i) * a - Math.sin(t * (13 + i * 3)) * a * 0.4); } g.lineTo(W, H); g.fill(); });
  }) })); sky.userData.live = true; scene.add(sky); // chân trời ở giữa ảnh

  /* ---------- Dãy nhà ---------- */
  house({ x: -21.5, side: 1, w: 7, wall: 0xe8dcc4, wood: 0x7a4a30, text: '书店', bg: '#2f5d7c', kind: 'books' });
  house({ x: -14.2, side: 1, w: 7, wall: 0xe6c9a8, wood: 0x8a3a2a, text: '饭店', bg: '#a5281e', open: place === 'diner', d: place === 'diner' ? 8.8 : 6 });
  house({ x: -6.9, side: 1, w: 7, wall: 0xf0e8d8, wood: 0x5f4632, text: '茶', bg: '#3f6d48', kind: 'tea' });
  house({ x: 15.6, side: 1, w: 7.4, wall: 0xf2e6c8, wood: 0x8a4a2a, text: '商店', bg: '#b5341f', open: place === 'shop' });
  house({ x: 23.2, side: 1, w: 7, wall: 0xdfe3da, wood: 0x6a4a38, text: '银行', bg: '#26416b' });
  house({ x: -1.8, side: -1, w: 7, wall: 0xf0dfc0, wood: 0x7a3a28, text: '面馆', bg: '#a5281e' });
  house({ x: 12.4, side: -1, w: 7, wall: 0xe4d6c2, wood: 0x5f4632, text: '花店', bg: '#a8457a', kind: 'tea' });
  house({ x: 19.7, side: -1, w: 7, wall: 0xefe4cf, wood: 0x84402c, text: '理发店', bg: '#3f6d8c' });
  // Bệnh viện: nhà hiện đại, cao, trắng để nhìn thấy từ cổng trường
  { const x = 4.2, w = 14.4 - 0.4, z = -FRONT, h = 8.6; const m = paint(1024, 640, (g, W, H) => { g.fillStyle = '#f6f8f7'; g.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const y = 26 + j * 116; g.fillStyle = '#d7e0e0'; g.fillRect(i * 112 + 20, y - 6, 90, 88); const s = g.createLinearGradient(0, y, 0, y + 78); s.addColorStop(0, '#8fc3d6'); s.addColorStop(1, '#c9e4ea'); g.fillStyle = s; g.fillRect(i * 112 + 26, y, 37, 76); g.fillRect(i * 112 + 67, y, 37, 76); } g.fillStyle = '#2f9a8c'; g.fillRect(0, 488, W, 12); g.fillStyle = '#7fb3c0'; g.fillRect(40, 512, W - 80, 128); g.fillStyle = '#fff'; for (let i = 0; i < 13; i++) g.fillRect(40 + i * 78.6, 512, 6, 128); });
    k.box(w, h, 6, 0xf1f4f3, x, h / 2, z - 3); const p = k.mesh(new T.PlaneGeometry(w, h), std(0xffffff, { map: m, roughness: 0.6 }), x, h / 2, z + 0.012); p.castShadow = false; wall(x - w / 2, z, x + w / 2, z - 6);
    k.box(w + 0.2, 0.3, 6.2, 0xdfe6e5, x, h + 0.1, z - 3); k.box(4.4, 0.18, 1.7, 0x2f9a8c, x, 2.75, z + 0.8); [-1.95, 1.95].forEach((q) => { k.cyl(0.07, 0.07, 2.7, 0xe4e8e8, x + q, 1.35, z + 1.45, undefined, 12); post(x + q, z + 1.45, 0.12); });
    const b = k.sign('医院', 3.4, 1.25, '#ffffff', '#c8281e', x + 0.7, 3.7, z + 0.3); b.children[0].userData.live = true; [[0.95, 0.3], [0.3, 0.95]].forEach(([a, c]) => k.box(a, c, 0.12, 0xd8281e, x - 1.75, 3.7, z + 0.34)); k.box(1.3, 1.25, 0.05, 0xffffff, x - 1.75, 3.7, z + 0.27); vsign('医院', x - w / 2 + 0.4, 4.5, z + 0.62, '#c8281e', '#ffffff', 1.7);
    [[0.95, 0.3], [0.3, 0.95]].forEach(([a, c]) => k.box(a * 1.6, c * 1.6, 0.2, 0xd8281e, x, h + 1.15, z - 0.4)); }
  // Hai đầu phố: cổng chào và nhà chắn
  [[-26.2, 1], [27.6, -1]].forEach(([x, s]) => { [-3.4, 3.4].forEach((z) => { k.cyl(0.24, 0.27, 5, 0xa03326, x, 2.5, z, undefined, 16); k.box(0.7, 0.5, 0.7, 0xb7b0a4, x, 0.25, z); }); k.box(0.35, 0.55, 7.6, 0x2f6d6a, x, 4.4, 0); k.box(0.3, 0.3, 7.4, 0xc99a3c, x, 3.95, 0); const m = () => std(0xffffff, { map: tx.tile }); [-1, 1].forEach((q) => { const o = k.mesh(uv(new T.BoxGeometry(1.1, 0.12, 8.8), 0.8, 5), m(), x + q * 0.42, 5.12, 0); o.rotation.z = -q * 0.55; }); k.box(0.2, 0.22, 9, 0x4a525a, x, 5.42, 0); const b = k.sign('小城', 2.1, 0.9, '#1d4a5c', '#ffe7a8', x + s * 0.24, 4.5, 0, (s * PI) / 2); b.children[0].userData.live = true; wall(x - 0.6, -FRONT - 0.5, x + 0.6, FRONT + 0.5, false); for (let i = 0; i < 3; i++) k.tree(x - s * (3 + i * 2), -4 + i * 4, 4.4, 0x6fa653, i + 40); });

  /* ---------- Trong cửa hàng ---------- */
  const S = { x: place === 'diner' ? -14.2 : 15.6, z: -FRONT }, eggs = []; let spots;
  const tag = (t, x, y, z, ry = 0, bg = '#fff6dc') => { const b = k.sign(t, 0.23 * t.length + 0.2, 0.3, bg, '#7a2a1c', x, y, z, ry); b.children[0].userData.live = true; };
  if (place === 'shop') {
  flat(7, 5.8, tx.wood, 3, 3, S.x, 0.015, S.z - 2.9); k.box(7.02, 0.08, 5.8, 0xf6f1e4, S.x, 3.05, S.z - 2.95);
  { const w = 3.1, z = S.z - 3.75; const c = k.mesh(uv(new T.BoxGeometry(w, 0.94, 0.62), 2, 1), std(0xc08a55, { map: tx.wood }), S.x + 0.2, 0.47, z); c.castShadow = true; k.box(w + 0.12, 0.05, 0.74, 0xf3ead8, S.x + 0.2, 0.965, z); wall(S.x + 0.2 - w / 2, z - 0.32, S.x + 0.2 + w / 2, z + 0.32, false); k.box(0.34, 0.24, 0.26, 0x33383e, S.x + 1.35, 1.1, z); k.box(0.26, 0.16, 0.02, 0x9fd0c0, S.x + 1.35, 1.28, z - 0.08).rotation.x = -0.4; }
  { // kệ sau quầy
    const z = S.z - 5.62, r = rnd(5), P = [0xd8432f, 0xf0b23c, 0x3f8fb0, 0x5fa05a, 0xf4efe2, 0xb9688a, 0xe88a3c]; k.box(6.6, 2.5, 0.06, 0xa9764a, S.x, 1.3, z - 0.14);
    for (let j = 0; j < 4; j++) { k.box(6.6, 0.05, 0.36, 0xc08a55, S.x, 0.55 + j * 0.56, z); for (let x = -3.1; x < 3.1;) { const w = 0.13 + r() * 0.12, h = 0.2 + r() * 0.2, c = P[Math.floor(r() * 7)], y = 0.575 + j * 0.56; if (r() < 0.35) { k.cyl(w * 0.42, w * 0.42, h, c, S.x + x + w / 2, y + h / 2, z + 0.02, undefined, 12); k.cyl(w * 0.43, w * 0.43, h * 0.35, 0xfaf6ea, S.x + x + w / 2, y + h * 0.5, z + 0.02, undefined, 12); } else { k.box(w * 0.94, h, 0.17, c, S.x + x + w / 2, y + h / 2, z + 0.02); k.box(w * 0.7, h * 0.35, 0.005, 0xfaf6ea, S.x + x + w / 2, y + h * 0.58, z + 0.108); } x += w + 0.02 + (r() < 0.12 ? 0.15 : 0); } } }
  { // bàn trứng bên trái, kệ bánh mì (đã hết) bên phải
    const x = S.x - 2.55, z = S.z - 1.9; k.mesh(uv(new T.BoxGeometry(1.1, 0.75, 1.5), 1, 1), std(0xd0a070, { map: tx.wood }), x, 0.375, z); wall(x - 0.55, z - 0.75, x + 0.55, z + 0.75, false); const b = k.cyl(0.42, 0.33, 0.2, 0xb98a4a, x + 0.02, 0.85, z, undefined, 28); b.castShadow = true; k.cyl(0.385, 0.385, 0.02, 0xe6cf9a, x + 0.02, 0.945, z, undefined, 28); tag('鸡蛋 2块', x + 0.1, 1.36, z - 0.62, PI / 5);
    k.cyl(0.015, 0.015, 0.6, 0x55585c, x + 0.1, 1.0, z - 0.64, undefined, 8);
    const X = S.x + 2.75; [0.35, 0.85, 1.35].forEach((y) => { k.box(0.8, 0.04, 1.9, 0xc08a55, X, y, z); k.box(0.62, 0.025, 1.6, 0xe9dcc0, X, y + 0.035, z); }); [-0.95, 0.95].forEach((q) => k.box(0.8, 1.7, 0.05, 0xa9764a, X, 0.85, z + q)); wall(X - 0.42, z - 1, X + 0.42, z + 1, false); tag('面包', X - 0.3, 1.86, z, -PI / 2); k.box(0.05, 0.2, 0.9, 0xa9764a, X - 0.28, 1.7, z);
  }
  const eggGeo = new T.SphereGeometry(0.052, 14, 10); eggGeo.scale(1, 1.28, 1); eggs.push(...Array.from({ length: 14 }, (_, i) => { const o = new T.Mesh(eggGeo, std(i % 3 ? 0xe9b98c : 0xf2d3ae, { roughness: 0.55 })), a = i * 2.4, r = i < 11 ? 0.088 * Math.sqrt(i + 0.3) : 0.07; o.position.set(S.x - 2.53 + Math.cos(a) * r, i < 11 ? 1.0 : 1.085, S.z - 1.9 + Math.sin(a) * r); o.rotation.set(a, 0, a * 0.7); o.castShadow = true; live.add(o); return o; }));
  spots = { eggs: [S.x - 1.55, S.z - 1.9], clerk: [S.x + 0.2, S.z - 4.45], counter: [S.x + 0.2, 0.99, S.z - 3.72], bread: new T.Vector3(S.x + 2.7, 1.4, S.z - 1.9), hospital: new T.Vector3(4, 4, -5), eggPos: new T.Vector3(S.x - 2.5, 1, S.z - 1.9) };
  } else spots = diner(k, { S, tx, flat, wall, lantern });

  /* ---------- Sạp hoa quả của 张阿姨 ---------- */
  { const x = 5.6, z = 4.5; k.box(2.6, 0.7, 1.0, 0x9a6a3e, x, 0.35, z); wall(x - 1.3, z - 0.5, x + 1.3, z + 0.5, false); const fr = [[0xd8323c, -0.86], [0xf0a32c, -0.29], [0xd8c43c, 0.29], [0x8fb84a, 0.86]], q = rnd(3);
    fr.forEach(([c, dx]) => { const b = k.box(0.54, 0.12, 0.9, 0xc99a62, x + dx, 0.76, z - 0.03); b.rotation.x = -0.12; for (let i = 0; i < 22; i++) k.ball(0.07, new T.Color(c).offsetHSL(0, 0, (q() - 0.5) * 0.08).getHex(), x + dx + ((i % 4) - 1.5) * 0.125, 0.86 + (i > 15 ? 0.09 : 0) + (Math.floor(i / 4) % 4) * 0.012, z - 0.34 + (Math.floor(i / 4) % 5) * 0.15, undefined, 10); });
    [-1.25, 1.25].forEach((q2) => k.cyl(0.03, 0.03, 2.4, 0xd8d2c4, x + q2, 1.2, z + 0.4, undefined, 8)); for (let i = 0; i < 8; i++) { const o = k.box(0.35, 0.03, 1.7, i % 2 ? 0xffffff : 0x3f9a58, x - 1.225 + i * 0.35, 2.4, z - 0.1); o.rotation.x = -0.2; } tag('苹果 3块', x - 0.85, 1.2, z - 0.53, PI); wall(2, 5, 8.6, 9); k.box(6.6, 2.2, 0.25, 0xf0e8d8, 5.4, 1.1, 5.6); { const b = k.sign('新鲜水果', 2.6, 0.62, '#2f7d46', '#ffffff', x, 1.72, 5.45, PI); b.children[0].userData.live = true; } const c = k.mesh(uv(new T.BoxGeometry(6.8, 0.12, 0.8), 4, 0.5), std(0xffffff, { map: tx.tile }), 5.4, 2.26, 5.6); c.castShadow = true; }

  /* ---------- Trường học ---------- */
  const gx = -14; flat(18, 18, tx.grass, 5, 5, gx, -0.005, 14); flat(4, 13.4, tx.pave, 3, 10, gx, 0.012, 11.2); flat(18, 3, tx.pave, 13, 2.2, gx, 0.016, 18.6);
  [[gx - 9, gx - 2.5], [gx + 2.5, gx + 9]].forEach(([a, b]) => { const w = b - a, x = (a + b) / 2; k.box(w, 1.5, 0.28, 0xf2ece0, x, 0.75, 5); k.box(w, 0.35, 0.34, 0xb5654a, x, 0.17, 5); const c = k.mesh(uv(new T.BoxGeometry(w + 0.1, 0.1, 0.7), w / 1.5, 0.45), std(0xffffff, { map: tx.tile }), x, 1.56, 5); c.castShadow = true; wall(a, 4.8, b, 5.2); });
  [-1, 1].forEach((s) => { k.box(0.85, 3.3, 0.85, 0xb5654a, gx + s * 2.6, 1.65, 5); k.box(1.05, 0.18, 1.05, 0xf4efe4, gx + s * 2.6, 3.38, 5); lantern(gx + s * 2.6, 2.75, 4.35, 0.24); }); k.box(6.4, 0.75, 0.4, 0xf4efe4, gx, 3.85, 5); [PI, 0].forEach((ry) => { const b = k.sign('小城大学', 3.6, 0.62, '#8a2a1e', '#ffe7a8', gx, 3.85, 5 + (ry ? -0.24 : 0.24), ry); b.children[0].userData.live = true; });
  [-1, 1].forEach((s) => k.box(0.6, 0.12, 0.6, 0xf4efe4, gx + s * 2.6, 3.5, 5));
  { const z = 21, w = 18, h = 7.4, m = paint(1024, 512, (g, W, H) => { g.fillStyle = '#c8785c'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(80,30,20,.18)'; for (let y = 0; y < 64; y++) for (let x = 0; x < 40; x++) if ((x + y) % 3 === 0) g.fillRect(x * 26 + (y % 2) * 13, y * 8, 25, 7); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { if (j === 2 && i === 4) continue; const x = i * 113 + 18, y = 28 + j * 164; g.fillStyle = '#f7f2e6'; g.fillRect(x - 6, y - 6, 88, 116); g.fillStyle = '#86b3c9'; g.fillRect(x, y, 36, 104); g.fillRect(x + 40, y, 36, 104); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, 36, 30); g.fillRect(x + 40, y, 36, 30); g.fillStyle = '#e4dccb'; g.fillRect(x - 10, y + 112, 96, 9); } g.fillStyle = '#5f3a28'; g.fillRect(462, 372, 100, 140); g.fillStyle = '#ffe2a8'; g.fillRect(472, 384, 36, 120); g.fillRect(516, 384, 36, 120); }); k.box(w, h, 5, 0xc8785c, gx, h / 2, z + 2.5); const p = k.mesh(new T.PlaneGeometry(w, h), std(0xffffff, { map: m }), gx, h / 2, z - 0.012); p.rotation.y = PI; p.castShadow = false; roof(gx, z + 2.5, w, 5, h, 1.6); wall(gx - 9, z, gx + 9, z + 5); k.box(3.2, 0.16, 1.4, 0xf4efe4, gx, 2.5, z - 0.7); [-1.4, 1.4].forEach((q) => { k.cyl(0.09, 0.09, 2.45, 0xf4efe4, gx + q, 1.22, z - 1.25, undefined, 12); post(gx + q, z - 1.25, 0.12); }); }
  wall(gx - 9.4, 5, gx - 9, 22); wall(gx + 9, 5, gx + 9.4, 22); [-1, 1].forEach((s) => { k.box(0.24, 1.2, 16, 0xf2ece0, gx + s * 9.1, 0.6, 13); k.box(0.32, 0.08, 16, 0x9b9488, gx + s * 9.1, 1.22, 13); });
  [[gx - 4.3, 8, 3.7, 1], [gx - 7.3, 11.4, 4.2, 2], [gx + 4.4, 7.6, 3.6, 3], [gx + 7.3, 14.6, 4.3, 4], [gx - 7.2, 16.6, 3.9, 5]].forEach(([x, z, h, s]) => { k.tree(x, z, h, s % 2 ? 0xffd3de : 0x86c063, s); post(x, z, 0.25); });
  k.bench(gx + 3.4, 12.6, -PI / 2); wall(gx + 3.1, 11.9, gx + 3.7, 13.3, false); k.bench(gx - 3.4, 9.8, PI / 2); wall(gx - 3.7, 9.1, gx - 3.1, 10.5, false);
  const flowers = [], fr = rnd(8), bed = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) flowers.push([x0 + fr() * (x1 - x0), z0 + fr() * (z1 - z0), fr()]); };
  [-1, 1].forEach((s) => { const x = gx + s * 2.45; k.box(0.6, 0.16, 10, 0x6f8f4a, x, 0.05, 11.3); bed(x - 0.24, x + 0.24, 6.5, 16.2, 60); });

  /* ---------- Đồ đạc dọc phố ---------- */
  [[-24.4, -3.0], [-10.5, -3.15], [1, -3.0 + 0.05], [10.7, -3.05], [-5.6, 3.1], [9.4, 3.3], [16, 3.2], [23.6, 3.2]].forEach(([x, z], i) => { k.box(1.1, 0.32, 1.1, 0xa59d90, x, 0.16, z); k.box(0.92, 0.04, 0.92, 0x6a5238, x, 0.33, z); k.tree(x, z, 3.9 + (i % 3) * 0.3, i % 3 === 1 ? 0xffd3de : 0x80b860, i + 10); wall(x - 0.55, z - 0.55, x + 0.55, z + 0.55, false); bed(x - 0.45, x + 0.45, z - 0.45, z + 0.45, 14); });
  [[-18, 2.9], [-2.6, -2.9], [8.3, 2.95], [20, -2.9]].forEach(([x, z]) => { k.lamp(x, z); post(x, z, 0.1); });
  k.bench(-20.5, 3.6, PI); wall(-21.2, 3.3, -19.8, 3.9, false); k.bench(13.2, 3.5, PI); wall(12.5, 3.2, 13.9, 3.8, false);
  bike(k, -8.4, -3.1, 0.15, 0x3f8f9a, 0.9); bike(k, 21.9, 3.3, -0.2, 0xe0873c, 0.9); wall(-9, -3.4, -7.8, -2.8, false);
  [[-4.9, -4.35], [-11.9, -4.3], [-18.2, -4.3], [11.4, -4.35], [19.6, -4.35], [1.5, 4.3], [15.7, 4.35], [9.1, 4.35]].forEach(([x, z], i) => { k.cyl(0.26, 0.2, 0.42, [0x3f6d8c, 0xa8573a, 0xe4e0d4][i % 3], x, 0.21, z, undefined, 18); k.bush(x, z, 0x4f8f4a, 0.26); const o = k.bush; void o; bed(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 6); flowers.slice(-6).forEach((f) => { f[3] = 0.52; }); post(x, z, 0.28); });
  // Dây đèn lồng vắt ngang phố
  [-17.8, -10.4, -3, 9.8, 19.4].forEach((x, n) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new T.Vector3(x + Math.sin(u * PI) * 0.2, 4.95 - Math.sin(u * PI) * 0.75, -FRONT + u * 2 * FRONT)); } live.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x4a2a22 }))); for (let i = 2; i < 16; i += 3) lantern(pts[i].x, pts[i].y - 0.27, pts[i].z, 0.19 + (n % 2) * 0.02); });

  /* Đèn lồng: một lưới dùng chung, đung đưa bằng ma trận */
  const prof = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; prof.push(new T.Vector2(Math.max(0.28, Math.sin(a)) * (i % 12 ? 1 : 0.9), -Math.cos(a) * 0.82)); }
  const parts = [[new T.LatheGeometry(prof, 18), new T.MeshStandardMaterial({ roughness: 0.6, emissive: 0x7a0f08, map: paint(256, 8, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#d8301f' : '#e8452c'; g.fillRect(i * 16, 0, 16, 8); } }) })], [new T.CylinderGeometry(0.36, 0.36, 0.2, 14), std(0xe0ae44)], [new T.CylinderGeometry(0.1, 0.17, 0.75, 8), std(0xe8b53c)]].map(([g, m]) => { const o = new T.InstancedMesh(g, m, lamps.length); o.castShadow = true; o.frustumCulled = false; live.add(o); return o; });
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3();
  const swing = (t) => { lamps.forEach(([x, y, z, r], i) => { E.set(Math.sin(t * 1.3 + i) * 0.07, 0, Math.sin(t * 1.1 + i * 1.7) * 0.08); Q.setFromEuler(E); parts.forEach((o, n) => { S3.setScalar(r); P3.set(0, [0, 0.86, -1.2][n] * r, 0).applyQuaternion(Q); P3.x += x; P3.y += y; P3.z += z; o.setMatrixAt(i, M.compose(P3, Q, S3)); }); }); parts.forEach((o) => { o.instanceMatrix.needsUpdate = true; }); };

  { const g = new T.SphereGeometry(0.06, 8, 6); g.scale(1, 0.8, 1); const f = new T.InstancedMesh(g, std(0xffffff), flowers.length), c = new T.Color(); flowers.forEach(([x, z, q, y], i) => { M.makeTranslation(x, y || (Math.abs(z) < 4 ? 0.42 : 0.2) + q * 0.1, z); f.setMatrixAt(i, M); f.setColorAt(i, c.set([0xe8566a, 0xf6c445, 0xffffff, 0xd67ac0, 0xf08a4a][Math.floor(q * 5)])); }); live.add(f); }

  k.g.traverse((o) => { if (o.isMesh && o.material.map === k.leafMap && o.material.color.r > 0.8) { o.material.color.set(0xffe4ea); o.material.emissive.set(0x8a4a58); } }); // hoa anh đào sáng cả ở mặt khuất nắng
  k.tick = []; bake(k.g);

  /* ---------- Ánh sáng buổi sáng ---------- */
  scene.fog = new T.Fog(0xdfe9ec, 34, 95);
  scene.add(new T.HemisphereLight(0xdcefff, 0xb79f7c, 1.55));
  const sun = new T.DirectionalLight(0xffe3b8, 2.9), dir = new T.Vector3(-8, 19, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 46 }); scene.add(sun, sun.target);
  const inShop = new T.PointLight(0xffe2b0, 14, 9, 1.6); inShop.position.set(S.x, 2.6, S.z - 2.6); scene.add(inShop); if (place === 'diner') { inShop.intensity = 7; inShop.position.y = 2.2; const o = inShop.clone(); o.position.z = S.z - 6.6; scene.add(o); }

  return {
    solids, eggs, live, sun, shop: S,
    spots,
    update(t, focus) { swing(t); sun.target.position.set(focus.x, 0, focus.z); sun.position.copy(sun.target.position).add(dir); },
  };
}
