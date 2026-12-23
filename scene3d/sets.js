/* Bối cảnh dựng theo tranh trong giáo trình: đường đi dạo, sân nhà, bếp, thang máy, hành lang,
   phòng tập, phòng ngủ, rạp phim, lễ tân. Mỗi hàm nhận k (Kit trong rooms.js). */
import * as T from '../assets/vendor/three-games.min.js';
import { capsule, paint, std } from './apartment.js';
import { FONT, computer, rnd, snowView } from './rooms.js';

const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, hex = (c) => `#${new T.Color(c).getHexString()}`;
const inst = (k, geo, m, list, g = k.g) => {
  if (!list.length) return; const o = new T.InstancedMesh(geo, m.isMaterial ? m : std(m), list.length), q = new T.Object3D(), c = new T.Color();
  list.forEach((p, i) => { q.position.set(p[0], p[1], p[2]); q.scale.set(...(p[3] || [1, 1, 1])); if (p[4] && p[4].isQuaternion) q.quaternion.copy(p[4]); else q.rotation.set(...(p[4] || [0, 0, 0])); q.updateMatrix(); o.setMatrixAt(i, q.matrix); if (p[5] !== undefined) o.setColorAt(i, c.set(p[5])); });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o;
};
const leafy = () => { const l = rnd(5), m = paint(256, 256, (g) => { g.fillStyle = '#cdcdcd'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 150 + Math.floor(l() * 105); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(l() * 256, l() * 256, 8, 3.8, l() * 6.3, 0, 7); g.fill(); } }); m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(3, 2); return m; };
function skyline(k, top, bottom, hills, z = -30) {
  const o = k.pic(80, 34, paint(1024, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h * 0.62); s.addColorStop(0, top); s.addColorStop(1, bottom); g.fillStyle = s; g.fillRect(0, 0, w, h);
    (hills || []).forEach(([c, y, a], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y - Math.sin(x * 0.012 + i * 2.1) * a - Math.sin(x * 0.033 + i) * a * 0.4); g.lineTo(w, h); g.fill(); });
  }), 0, 6.5, z); o.material.fog = false; return o;
}

/* ---------- Đi dạo: cả con đường trôi lùi theo bước chân, lặp lại mỗi CHUNK mét ---------- */
const CHUNK = 9.6;
export async function path(k, v = 'green') {
  const has = (x) => v.includes(x), autumn = has('autumn'), bloom = has('bloom'), street = has('street'), campus = has('campus'), forest = has('forest'), garden = has('garden'), rain = has('rain');
  const [top, low, fog, grass, way] = autumn ? ['#c3cfd8', '#f1e4d6', 0xeadfd2, 0xb08a5a, 0x9a958f] : bloom ? ['#9ccbea', '#f7ecee', 0xf0e8ea, 0x9cc279, 0xd9d3c6] : street ? ['#8fc4e8', '#eef6fa', 0xe2ebef, 0xbfb8a8, 0xd2ccbe] : [rain ? '#8f9eaa' : '#8fc6ea', rain ? '#c9d3d6' : '#eef7ee', rain ? 0xc3ced0 : 0xdcebe0, forest ? 0x86ad68 : 0x9cc279, forest ? 0xc9b08a : 0xdcd0b8];
  k.scene.background = new T.Color(fog); k.scene.fog = new T.Fog(fog, 10, autumn ? 30 : 27);
  skyline(k, top, low, autumn ? [['#d9b79c', 318, 12], ['#c79a78', 338, 8]] : forest ? [['#a9c9c4', 270, 44], ['#8ab59c', 312, 26]] : street ? null : [['#b9d6c4', 316, 12]]);
  const w = new T.Group(); k.g.add(w); const r = rnd(17), N = 5, each = (f) => { for (let n = 0; n < N; n++) f(CHUNK - n * CHUNK); }; // mọi khúc đường giống hệt nhau nên nối không thấy vết
  const ground = k.mesh(new T.PlaneGeometry(60, 60), grass, 0, -0.012, -15); ground.rotation.x = -PI / 2; ground.castShadow = false;
  const half = forest ? 1.5 : 1.75, tex = paint(256, 1024, (g, W, H) => {
    g.fillStyle = hex(way); g.fillRect(0, 0, W, H); const q = rnd(5);
    if (autumn || forest) { for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${q() > 0.5 ? '255,250,240' : '60,50,40'},${q() * 0.12})`; g.fillRect(q() * W, q() * H, 3 + q() * 5, 2 + q() * 4); } }
    else { g.strokeStyle = 'rgba(90,80,60,.22)'; g.lineWidth = 2; for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 64, 64, 64); }
    if (autumn || bloom) for (let i = 0; i < 90; i++) { const e = q() < 0.5 ? q() * 60 : W - q() * 60; g.fillStyle = autumn ? ['#c8702e', '#d99a3c', '#a8522a'][i % 3] : '#f3b6c8'; g.beginPath(); g.ellipse(e, q() * H, 5, 3, q() * 3, 0, 7); g.fill(); }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, N);
  const p = k.mesh(new T.PlaneGeometry(half * 2, CHUNK * N), std(0xffffff, { map: tex }), 0, 0, CHUNK * 1.5 - (CHUNK * N) / 2, w); p.rotation.x = -PI / 2; p.castShadow = false;
  [-1, 1].forEach((s) => k.box(0.12, 0.09, CHUNK * N, street ? 0xb8b2a6 : 0xcfc8b8, s * (half + 0.06), 0.03, CHUNK * 1.5 - (CHUNK * N) / 2, w));

  /* Cây hai bên đường */
  const trunks = [], leaves = [], up = V(0, 1, 0), limb = (a, b, r0) => { const d = b.clone().sub(a); trunks.push([(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, [r0, d.length(), r0], new T.Quaternion().setFromUnitVectors(up, d.normalize())]); };
  const spots = street ? [[-2.25, -2], [2.25, -6.6]] : [[-2.5, -1.2], [-2.75, -5.9], [2.55, -3.4], [2.7, -8.1]];
  const plant = (x, z, s) => {
    const q = rnd(Math.round(Math.abs(x * 31 + s * 97)) + 3), H = 3.3 + q() * 0.8;
    if (autumn) { // cây trụi lá cuối thu
      const grow = (a, dir, len, r0, d) => { const b = a.clone().addScaledVector(dir, len); limb(a, b, r0); if (!d) return; const m = d > 2 ? 4 : 3; for (let i = 0; i < m; i++) { const an = (i / m) * 6.28 + q() * 1.4; grow(b, dir.clone().multiplyScalar(0.95).add(V(Math.cos(an) * (0.45 + q() * 0.25), 0.18, Math.sin(an) * (0.45 + q() * 0.25))).normalize(), len * (0.58 + q() * 0.14), r0 * 0.56, d - 1); } };
      grow(V(x, 0, z), V((q() - 0.5) * 0.12, 1, 0).normalize(), 1.5, 0.12, 4); return;
    }
    if (forest) { trunks.push([x, 1.6, z, [0.11, 3.2, 0.11]]); for (let i = 0; i < 5; i++) leaves.push([x, 1.5 + i * 0.75, z, [1.0 - i * 0.17, 0.55, 1.0 - i * 0.17], [0, i, 0], new T.Color(0x4f8a56).offsetHSL(0, 0, i * 0.02).getHex()]); return; }
    trunks.push([x, H * 0.3, z, [0.1, H * 0.6, 0.1]]); const base = new T.Color(bloom ? 0xf2b3c4 : street ? 0x7fb060 : 0x72a856);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, d = i ? 1.02 * (0.35 + q() * 0.65) : 0, s0 = 0.3 + q() * 0.2; leaves.push([x + Math.cos(a) * d, H * (0.6 + q() * 0.36), z + Math.sin(a) * d, [s0, s0 * 0.85, s0], [0, q() * 6, 0], base.clone().offsetHSL((q() - 0.5) * 0.03, 0, (q() - 0.5) * 0.09).getHex()]); }
  };
  each((z0) => spots.forEach(([x, z], s) => plant(x, z0 + z, s)));
  const leafGeo = forest ? new T.ConeGeometry(1, 1.9, 20) : new T.SphereGeometry(1, 14, 10);
  if (!forest) { const a = leafGeo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), s = 1 + 0.1 * Math.sin(x * 7 + y * 6) * Math.cos(z * 7) + 0.05 * Math.sin(y * 13 + x * 11); a.setXYZ(i, x * s, y * s, z * s); } leafGeo.computeVertexNormals(); }
  inst(k, new T.CylinderGeometry(0.62, 1, 1, 7), autumn ? 0x4f4239 : 0x7a5a3c, trunks, w); const foliage = std(0xffffff, { map: leafy() }); inst(k, leafGeo, forest ? 0xffffff : foliage, leaves, w);

  /* Lùm cây, hoa, cỏ ven đường */
  const tuft = [], cone = forest ? new T.SphereGeometry(1, 14, 10) : leafGeo;
  if (!street) { const list = []; for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (3.5 + r() * 4), z = -r() * CHUNK, s = 0.2 + r() * 0.16, c = r(); for (let j = 0; j < 5; j++) list.push([x + Math.cos(j * 2.4) * s * 1.3, (j % 3) * s * 0.75, z + Math.sin(j * 2.4) * s * 1.1, s * (1.25 - (j % 3) * 0.2), Math.min(0.99, c * 0.8 + j * 0.05)]); }
    each((z0) => list.forEach(([x, y, z, s, c]) => tuft.push([x, y + s * 0.6, z0 + z, [s * 1.1, s, s], [0, 0, 0], autumn ? [0xc8683a, 0xd98a4a, 0xb8563a, 0xcfa05a][Math.floor(c * 4)] : new T.Color(0x6a9f52).offsetHSL(0, 0, (c - 0.5) * 0.1).getHex()]))); inst(k, cone, foliage, tuft, w); }
  if (garden || bloom) { const f = []; for (let i = 0; i < 70; i++) f.push([(i % 2 ? 1 : -1) * (half + 0.28 + r() * 0.6), 0.12 + r() * 0.12, -r() * CHUNK, r()]); const a = []; each((z0) => f.forEach(([x, y, z, c]) => a.push([x, y, z0 + z, [0.055, 0.045, 0.055], [0, 0, 0], [0xe86a5a, 0xf2c14e, 0xffffff, 0xd98ac0][Math.floor(c * 4)]]))); inst(k, new T.SphereGeometry(1, 8, 6), 0xffffff, a, w);
    [-1, 1].forEach((s) => k.box(0.75, 0.16, CHUNK * N, 0x7fae5e, s * (half + 0.58), 0.05, CHUNK * 1.5 - (CHUNK * N) / 2, w)); }
  each((z0) => {
    if (!forest) { const s = street ? 1 : -1, z = z0 - 4.6; k.cyl(0.03, 0.045, 2.9, 0x4c5358, s * 2.05, 1.45, z, w, 10); k.ball(0.13, new T.MeshBasicMaterial({ color: 0xfff6dc }), s * 2.05, 2.98, z, w); }
    if (!street && !forest) { const g = new T.Group(); g.position.set(2.15, 0, z0 - 6.2); g.rotation.y = -PI / 2; w.add(g); [-0.12, 0, 0.12].forEach((d) => k.box(1.3, 0.035, 0.1, 0xb98a5a, 0, 0.44, d, g)); [0.6, 0.76].forEach((y) => k.box(1.3, 0.1, 0.03, 0xb98a5a, 0, y, -0.19, g)); [-0.52, 0.52].forEach((s) => { k.box(0.05, 0.44, 0.34, 0x55585c, s, 0.22, 0, g); k.box(0.05, 0.5, 0.04, 0x55585c, s, 0.6, -0.17, g); }); }
    if (street) [[-1, 0xe6cfae, '奶茶', '#c8743a'], [1, 0xd9b8a0, '水果', '#3f7d3a'], [-1, 0xcfd8d4, '书店', '#3f6d8c'], [1, 0xe8dcc4, '面馆', '#b8442e']].forEach(([s, c, t, bg], i) => facade(k, w, s * 4.9, z0 - (i < 2 ? 2.4 : 7.2), s, c, t, bg));
    if (campus) [-1, 1].forEach((s) => facade(k, w, s * 7.2, z0 - 4.8, s, 0xc87a5a, '', '', 7.6, 5.4));
  });
  if (bloom) k.fall('petal'); if (autumn) k.fall('leaf'); if (rain) k.fall('rain');
  if (autumn) k.light(0xf6ece2, 0xb89878, 1.7, 1.9, 0xffe6c4); else k.light(0xeaf5ff, 0xa8b888, 1.75, 2.2, 0xfff2d8);
  return k.places(V(-2.6, 1.9, -4.5), { room: V(1.6, 2.4, -3), move: (d) => { w.position.z = -(d % CHUNK); } });
}
/* Mặt tiền nhà quay vào đường, s = -1 bên trái, 1 bên phải */
function facade(k, g, x, z, s, c, text, bg, len = 4.6, h = 4.2) {
  const key = `${c}${text}`; k.fc = k.fc || {};
  const map = k.fc[key] = k.fc[key] || paint(512, 512, (q, W, H) => {
    q.fillStyle = hex(c); q.fillRect(0, 0, W, H); const rows = text ? 2 : 4, y1 = text ? 260 : 500;
    for (let i = 0; i < 5; i++) for (let j = 0; j < rows; j++) { const y = 16 + (j * (y1 - 20)) / rows; q.fillStyle = 'rgba(255,255,255,.8)'; q.fillRect(i * 102 + 18, y, 66, 84); q.fillStyle = '#9fc4d8'; q.fillRect(i * 102 + 23, y + 5, 26, 74); q.fillRect(i * 102 + 53, y + 5, 26, 74); }
    if (text) { q.fillStyle = bg; q.fillRect(14, 268, 484, 66); q.fillStyle = '#fff'; q.font = `700 50px ${FONT}`; q.textAlign = 'center'; q.fillText(text, 256, 319); q.fillStyle = '#86a9b8'; q.fillRect(24, 344, 464, 168); q.fillStyle = '#f7f4ea'; [24, 176, 330, 482].forEach((a) => q.fillRect(a, 344, 7, 168)); }
  });
  const m = std(0xffffff, { map }), p = std(c), o = new T.Mesh(new T.BoxGeometry(3, h, len), s < 0 ? [m, p, p, p, p, p] : [p, m, p, p, p, p]); o.position.set(x, h / 2, z); o.receiveShadow = true; g.add(o);
}

/* ---------- Sân trước nhà tường trắng, cửa kính khung đen ---------- */
export async function yard(k, v = '') {
  const snow = /snow/.test(v), dusk = /dusk/.test(v), Z = -1.75; k.Z = Z;
  k.scene.background = new T.Color(snow ? 0xcfd8de : dusk ? 0x5a6a92 : 0xc6e2f4);
  const tile = paint(256, 256, (g) => { g.fillStyle = snow ? '#e3e9ec' : '#e6e2d8'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.save(); g.translate(64 + i * 128, 64 + j * 128); g.fillStyle = snow ? 'rgba(120,135,145,.18)' : '#a9b0b0'; g.rotate(PI / 4); g.fillRect(-26, -26, 52, 52); g.fillStyle = snow ? '#eef3f5' : '#efece4'; g.fillRect(-12, -12, 24, 24); g.restore(); g.strokeStyle = 'rgba(70,75,80,.2)'; g.strokeRect(i * 128, j * 128, 128, 128); } });
  tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(12, 8); const f = k.mesh(new T.PlaneGeometry(12, 8), std(0xffffff, { map: tile }), 0, 0, 1); f.rotation.x = -PI / 2; f.castShadow = false;
  const W = std(dusk ? 0xd8d6dc : 0xf4f1ea), D = std(0x2c3036, { roughness: 0.5 }); k.box(12, 4.2, 0.2, W, 0, 2.1, Z - 0.1);
  for (let y = 0.45; y < 4; y += 0.42) k.box(12, 0.012, 0.01, 0xd8d4ca, 0, y, Z + 0.004);
  const glass = new T.MeshBasicMaterial({ color: dusk || snow ? 0xffdfa6 : 0x8fb0bd, toneMapped: false });
  const door = (x, w, h, y0 = 0, n = 2, m = 4) => { k.box(w + 0.16, h + 0.08, 0.06, D, x, y0 + h / 2 + 0.02, Z + 0.02); k.box(w, h - 0.05, 0.02, glass, x, y0 + h / 2 + 0.02, Z + 0.055).castShadow = false; for (let i = 0; i <= n * 2; i++) k.box(i === n ? 0.09 : 0.035, h, 0.05, D, x - w / 2 + (i * w) / (n * 2), y0 + h / 2, Z + 0.07); for (let j = 1; j < m; j++) k.box(w, 0.035, 0.05, D, x, y0 + (j * h) / m, Z + 0.07); };
  door(0, 1.5, 2.35); k.box(1.5, 0.4, 0.05, D, 0, 0.22, Z + 0.08); [-0.09, 0.09].forEach((x) => k.cyl(0.012, 0.012, 0.2, 0xc9a45a, x, 1.1, Z + 0.13, undefined, 8)); [-2.35, 2.35].forEach((x) => door(x, 1.0, 1.45, 0.95, 1, 3)); k.box(2.2, 0.14, 0.7, 0xcfcac0, 0, 0.04, Z + 0.35);
  k.box(2.3, 0.1, 0.8, D, 0, 2.62, Z + 0.35); [-1.15, 1.15].forEach((x) => { k.box(0.12, 0.24, 0.12, D, x, 2.0, Z + 0.1); k.ball(0.055, new T.MeshBasicMaterial({ color: 0xffe6b0 }), x, 1.98, Z + 0.19); });
  [[-1.5, 0.34], [1.5, 0.34], [-3.1, 0.4], [3.1, 0.4]].forEach(([x, s], i) => { k.cyl(0.17, 0.13, 0.3, 0xb8765a, x, 0.15, Z + 0.4); k.bush(x, Z + 0.4, snow ? 0xdfe8ea : 0x5f9a4c, s * 0.7); for (let j = 0; j < 9 && !snow; j++) k.ball(0.032, i % 2 ? 0xffffff : 0xe8909c, x + Math.cos(j * 2.4) * 0.2, 0.42 + (j % 3) * 0.06, Z + 0.52 + Math.sin(j) * 0.08, undefined, 7); });
  if (/home/.test(v)) k.sign('3号楼', 0.7, 0.22, '#4f7a5a', '#fff', 1.6, 2.35, Z + 0.06);
  if (/shopping/.test(v)) [[1.45, -0.35, 0xf4f1e6], [1.72, -0.1, 0xe8e2d2]].forEach(([x, z, c]) => { k.box(0.3, 0.32, 0.2, c, x, 0.16, z); [0x5f9a4c, 0xd8323c, 0xf0a732].forEach((q, i) => k.ball(0.055, q, x - 0.08 + i * 0.08, 0.34, z, undefined, 9)); });
  if (snow) { k.fall('snow'); k.box(2.3, 0.05, 0.82, 0xffffff, 0, 2.69, Z + 0.35); }
  if (dusk) k.light(0xb8c4e4, 0x6a6a80, 1.7, 1.3, 0xffe0b0); else if (snow) k.light(0xf0f5fa, 0xb8bcc0, 1.9, 1.3, 0xffffff); else k.light(0xf2f8ff, 0xc0b8a4, 1.75, 2.2, 0xfff2d8);
  return k.places(V(0, 1.6, Z));
}

/* ---------- Bếp ---------- */
export async function kitchen(k, v = '') {
  const wood = /pantry/.test(v); k.shell({ wall: wood ? 0xe9dfcf : 0xf0ebdf, floor: wood ? 0xb08a64 : 0xd8cfc0, plank: wood, win: [[-0.75, 1.15, 1.12, 2.1]], view: /snow/.test(v) ? snowView() : undefined });
  const C = std(wood ? 0xb98352 : 0xfaf8f2, { roughness: 0.5 }), top = std(wood ? 0xf0ece4 : 0x4a4e54, { roughness: 0.35 }), Z = k.Z + 0.32;
  for (let x = -2.7; x < 1.2; x += 0.65) { k.box(0.63, 0.82, 0.6, C, x, 0.47, Z); k.box(0.2, 0.02, 0.02, 0x8a8f94, x, 0.8, Z + 0.31); } k.box(3.95, 0.05, 0.66, top, -1.08, 0.9, Z + 0.01); k.box(3.95, 0.5, 0.02, wood ? 0xe4d6c0 : 0xdfe6e4, -1.08, 1.17, k.Z + 0.012);
  [[-2.4, 1.1], [0.55, 1.0]].forEach(([x, w]) => { k.box(w, 0.7, 0.34, C, x, 2.1, k.Z + 0.17); k.box(0.012, 0.66, 0.01, 0xb8b2a6, x, 2.1, k.Z + 0.345); });
  k.box(0.55, 0.02, 0.4, 0x9aa3a8, -0.75, 0.93, Z); k.cyl(0.014, 0.014, 0.26, 0xb8c0c4, -0.75, 1.05, k.Z + 0.12, undefined, 8); k.box(0.022, 0.022, 0.18, 0xb8c0c4, -0.75, 1.18, k.Z + 0.2);
  if (wood) { k.box(0.4, 0.42, 0.34, std(0x33363b, { roughness: 0.4 }), 0.6, 1.14, Z); k.box(0.12, 0.03, 0.02, 0xd8323c, 0.6, 1.28, Z + 0.18); for (let i = 0; i < 6; i++) k.dish(-2.55 + i * 0.13, 0.925, Z - 0.05 + (i % 2) * 0.12, 'cup'); k.cyl(0.05, 0.04, 0.16, 0x7d9fb8, 1.0, 1.0, Z); for (let i = 0; i < 9; i++) k.ball(0.035, i % 2 ? 0xf2c14e : 0xe8a04e, 1.0 + Math.cos(i * 2.4) * 0.08, 1.2 + (i % 3) * 0.05, Z + Math.sin(i * 2.4) * 0.07, undefined, 8); }
  else { k.box(0.6, 0.02, 0.44, 0x22252a, 0.55, 0.93, Z); k.cyl(0.13, 0.12, 0.13, std(0xc8402e, { roughness: 0.35 }), 0.45, 1.0, Z); k.cyl(0.135, 0.135, 0.015, 0xb8382a, 0.45, 1.07, Z); k.box(0.7, 0.12, 0.42, 0x8a9298, 0.55, 1.68, k.Z + 0.22); k.box(0.42, 0.025, 0.26, 0xc9975a, -1.6, 0.94, Z + 0.06); [0xd8323c, 0xd8323c, 0x5f9a4c, 0xf0a732].forEach((c, i) => k.ball(0.045, c, -1.74 + i * 0.09, 0.99, Z + 0.06, undefined, 10)); [0, 1, 2].forEach((i) => k.cyl(0.03, 0.03, 0.17, [0xe0b04e, 0x4f7a4a, 0x7a3f2a][i], -2.5 + i * 0.1, 1.01, k.Z + 0.14)); }
  // Tủ lạnh hai cánh
  k.box(0.98, 1.9, 0.68, std(0xf4f5f4, { roughness: 0.3 }), 1.85, 0.97, k.Z + 0.36); k.box(0.008, 1.84, 0.01, 0x9aa3a8, 1.85, 0.97, k.Z + 0.705); [-0.05, 0.05].forEach((d) => k.box(0.02, 0.5, 0.03, 0xb0b8bc, 1.85 + d, 1.15, k.Z + 0.72)); k.box(0.16, 0.09, 0.01, 0x2a2f36, 1.62, 1.35, k.Z + 0.706); [[0xe8b04a, 1.5], [0xd8563c, 1.62], [0x7fb447, 1.45]].forEach(([c, y], i) => k.box(0.07, 0.07, 0.008, c, 2.05 + i * 0.09, y, k.Z + 0.706));
  if (/cook/.test(v)) { k.box(1.15, 0.8, 0.5, C, 0, 0.4, 0.62); k.box(1.25, 0.05, 0.6, top, 0, 0.83, 0.62); k.box(0.36, 0.025, 0.24, 0xc9975a, 0.28, 0.87, 0.62); [0xd8323c, 0xe0483c, 0xd8323c].forEach((c, i) => k.ball(0.042, c, 0.2 + i * 0.09, 0.92, 0.6, undefined, 12)); k.cyl(0.09, 0.06, 0.06, 0xffffff, -0.3, 0.885, 0.6); for (let i = 0; i < 8; i++) k.ball(0.028, 0x6da548, -0.3 + Math.cos(i * 2.4) * 0.05, 0.93, 0.6 + Math.sin(i * 2.4) * 0.05, undefined, 8); }
  if (/living/.test(v)) await k.glb('plant.floor-tall', 2.75, 0, k.Z + 0.6, 0.6, 0.9);
  k.light(); return k.places(V(1.85, 1.3, k.Z + 0.6), { fridge: V(1.85, 1.3, k.Z + 0.6) });
}

/* ---------- Thang máy ---------- */
export async function elevator(k) {
  k.shell({ wall: 0xb9bec2, floor: 0x7d7a76, plank: false, Z: -0.95, half: 1.55, H: 2.55, skirt: 0x8a9094 });
  const S = (c) => std(c, { metalness: 0.55, roughness: 0.32 }); [-1.02, 0, 1.02].forEach((x) => k.box(0.98, 2.3, 0.02, S(0xc8cdd0), x, 1.25, k.Z + 0.012)); [-0.51, 0.51].forEach((x) => k.box(0.012, 2.3, 0.03, 0x7a8086, x, 1.25, k.Z + 0.02));
  k.cyl(0.02, 0.02, 2.9, S(0xe0e4e6), 0, 0.95, k.Z + 0.1, undefined, 12).rotation.z = PI / 2; [-1, 1].forEach((s) => { const h = k.cyl(0.02, 0.02, 1.4, S(0xe0e4e6), s * 1.46, 0.95, -0.1, undefined, 12); h.rotation.x = PI / 2; });
  k.box(0.04, 0.9, 0.24, S(0x8a9096), 1.52, 1.3, -0.25); for (let i = 0; i < 10; i++) k.box(0.02, 0.05, 0.05, new T.MeshBasicMaterial({ color: i === 6 ? 0xffb84a : 0xf4f4f0 }), 1.495, 1.02 + Math.floor(i / 2) * 0.12, -0.3 + (i % 2) * 0.1);
  k.box(0.5, 0.2, 0.03, 0x15181d, 0, 2.38, k.Z + 0.05); k.pic(0.46, 0.17, paint(230, 85, (g) => { g.fillStyle = '#15181d'; g.fillRect(0, 0, 230, 85); g.fillStyle = '#ff9a3c'; g.font = `700 64px ${FONT}`; g.textAlign = 'center'; g.fillText('▲ 12', 115, 66); }), 0, 2.38, k.Z + 0.07);
  k.pic(0.6, 0.84, paint(300, 420, (g) => { g.fillStyle = '#f7efe0'; g.fillRect(0, 0, 300, 420); g.fillStyle = '#3f7d6a'; g.fillRect(0, 0, 300, 250); g.fillStyle = '#fff'; g.font = `700 54px ${FONT}`; g.textAlign = 'center'; g.fillText('健康生活', 150, 140); g.fillStyle = '#3a4a52'; g.font = `500 30px ${FONT}`; g.fillText('多喝热水', 150, 315); g.fillText('注意休息', 150, 365); }), -1.02, 1.6, k.Z + 0.03);
  [-0.6, 0.6].forEach((x) => { const l = k.mesh(new T.PlaneGeometry(0.7, 0.7), new T.MeshBasicMaterial({ color: 0xffffff }), x, 2.545, 0.1); l.rotation.x = PI / 2; }); k.light(0xffffff, 0xa8a8a8, 1.9, 1.6, 0xffffff); return k.places(V(1.5, 1.3, -0.25));
}

/* ---------- Hành lang trường ---------- */
export async function corridor(k, v = '') {
  const kid = /office/.test(v), dado = kid ? 0xe3bf62 : 0x4568b0; k.shell({ wall: 0xf4f2ea, floor: 0xd4d2ca, plank: false, Z: -1.5 }); k.box(6.4, 1.05, 0.02, dado, 0, 0.53, k.Z + 0.012); k.box(6.4, 0.04, 0.03, 0xffffff, 0, 1.07, k.Z + 0.02);
  const door = (x, text) => { k.box(1.02, 2.16, 0.05, 0xf8f6f0, x, 1.08, k.Z + 0.03); k.box(0.88, 2.06, 0.05, kid ? 0xa8713f : 0x3b4450, x, 1.03, k.Z + 0.05); k.box(0.3, 0.62, 0.01, new T.MeshBasicMaterial({ color: 0xcfe4ee }), x, 1.5, k.Z + 0.08); k.box(0.12, 0.03, 0.05, 0xc9ced2, x + 0.33, 1.02, k.Z + 0.1); if (text) k.sign(text, 0.72, 0.22, kid ? '#8a3a28' : '#2f5fa8', '#fff', x, 2.36, k.Z + 0.05); };
  door(-1.35, kid ? '办公室' : '301 教室'); if (!kid) door(1.6, '302 教室');
  k.box(1.15, 0.85, 0.03, 0xb98a5a, 0.15, 1.62, k.Z + 0.03); k.pic(1.06, 0.76, paint(530, 380, (g) => { g.fillStyle = '#3f7d6a'; g.fillRect(0, 0, 530, 380); g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.fillText('学习园地', 26, 62); [['#fbf3df', 26, 90], ['#ffe0d0', 194, 104], ['#dcebf5', 362, 88], ['#fff6c8', 40, 236], ['#e6f2dc', 206, 246], ['#fbf3df', 372, 232]].forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x, y, 134, 118); g.fillStyle = 'rgba(60,70,80,.45)'; for (let i = 0; i < 5; i++) g.fillRect(x + 14, y + 18 + i * 18, 106 - (i % 3) * 22, 6); }); }), 0.15, 1.62, k.Z + 0.05);
  if (kid) { k.box(1.5, 2.4, 0.04, 0xdcd8cc, 2.1, 1.2, k.Z + 0.03); for (let i = 0; i < 8; i++) k.box(1.4, 0.15, 0.04, i % 2 ? 0xb8b2a4 : 0xcac4b6, 2.1, 0.075 + i * 0.15, k.Z + 0.06 - i * 0.002); const r = k.cyl(0.022, 0.022, 1.8, 0xa8713f, 2.1, 1.35, k.Z + 0.12, undefined, 10); r.rotation.z = PI / 2 - 0.7; k.sign('楼梯', 0.5, 0.2, '#4f7a5a', '#fff', 2.1, 2.25, k.Z + 0.08); }
  else await k.glb('plant.floor-tall', 0.75, 0, k.Z + 0.3, 0.4, 0.62);
  k.light(0xffffff, 0xc4bfb0, 1.8, 1.8); return k.places(kid ? V(-1.35, 1.5, k.Z) : V(1.6, 1.4, k.Z), { room: V(2.1, 1.3, k.Z) });
}

/* ---------- Nhà thể thao: phòng máy chạy bộ, hoặc sân cầu lông trong nhà (net) ---------- */
export async function gym(k, v = '') {
  if (/net/.test(v)) {
    k.shell({ wall: 0xc9a05a, floor: 0x3f8a68, plank: false, Z: -5.6, half: 6, H: 4.6, skirt: 0 }); for (let y = 0.35; y < 4.5; y += 0.32) k.box(12, 0.02, 0.02, 0x9a7638, 0, y, k.Z + 0.01);
    [[12, 0.05, 0, -4.6], [12, 0.05, 0, 0.9], [0.05, 6, -3, -1.8], [0.05, 6, 3, -1.8], [0.05, 6, 0, -1.8]].forEach(([w, d, x, z]) => { const o = k.mesh(new T.PlaneGeometry(w, d), 0xffffff, x, 0.006, z); o.rotation.x = -PI / 2; o.castShadow = false; });
    const net = paint(512, 128, (g) => { g.clearRect(0, 0, 512, 128); g.strokeStyle = 'rgba(40,45,50,.75)'; g.lineWidth = 1.5; for (let i = 0; i <= 64; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8, 128); g.stroke(); } for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(0, i * 8); g.lineTo(512, i * 8); g.stroke(); } }); const n = k.mesh(new T.PlaneGeometry(6.2, 0.76), new T.MeshBasicMaterial({ map: net, transparent: true, side: T.DoubleSide }), 0, 1.17, -1.7); n.castShadow = false; k.box(6.2, 0.06, 0.02, 0xffffff, 0, 1.55, -1.7); [-3.1, 3.1].forEach((x) => k.cyl(0.03, 0.03, 1.6, 0x33383e, x, 0.8, -1.7)); [-1.5, 1.6].forEach((x) => k.box(1.6, 0.9, 0.05, new T.MeshBasicMaterial({ color: 0xf4f8fa }), x * 1.6, 3.4, k.Z + 0.04));
    k.sign('体育馆', 1.6, 0.42, '#8a3a28', '#ffe8bd', 0, 2.55, k.Z + 0.06); const c = k.mesh(new T.ConeGeometry(0.035, 0.07, 10, 1, true), std(0xffffff, { side: T.DoubleSide }), 0.35, 1.9, -2.4); k.ball(0.016, 0xd8c8a8, 0, -0.04, 0, c, 8); k.tick.push((t) => { const u = Math.abs(((t * 0.55) % 2) - 1); c.position.set(-1.7 + u * 3.4, 1.35 + Math.sin(u * PI) * 1.15, -2.5); });
    k.light(0xffffff, 0x8fa890, 1.8, 1.8); return k.places(V(0, 1.6, -2));
  }
  k.shell({ wall: 0xd9dde0, floor: 0x4a5057, plank: false, win: [[0.9, 3.2, 0.7, 2.4]] }); k.box(1.9, 0.5, 0.03, 0xe0603a, -1.95, 2.1, k.Z + 0.02); k.pic(1.84, 0.46, paint(560, 140, (g) => { g.fillStyle = '#e0603a'; g.fillRect(0, 0, 560, 140); g.fillStyle = '#fff'; g.font = `800 78px ${FONT}`; g.textAlign = 'center'; g.fillText('体育馆 健身', 280, 98); }), -1.95, 2.1, k.Z + 0.04);
  const mill = (x, z, r) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; k.g.add(g); k.box(0.7, 0.14, 1.45, 0x2a2e34, 0, 0.09, 0, g); k.box(0.48, 0.02, 1.3, 0x14171b, 0, 0.17, 0, g); [-0.32, 0.32].forEach((s) => { k.box(0.05, 1.2, 0.06, 0x8a9298, s, 0.72, -0.6, g).rotation.x = -0.1; k.box(0.04, 0.04, 0.55, 0x33383e, s, 1.0, -0.4, g); }); k.box(0.7, 0.34, 0.06, 0x2a2e34, 0, 1.36, -0.62, g).rotation.x = -0.35; const s = k.box(0.42, 0.2, 0.01, new T.MeshBasicMaterial({ color: 0x7fd0e8 }), 0, 1.37, -0.585, g); s.rotation.x = -0.35; };
  mill(-1.15, -1.15, 0.25); mill(0.15, -1.25, 0); mill(1.45, -1.15, -0.25);
  k.box(1.1, 0.06, 0.3, 0x33383e, -2.45, 0.5, k.Z + 0.35); k.box(1.1, 0.06, 0.3, 0x33383e, -2.45, 0.85, k.Z + 0.35); [0.58, 0.93].forEach((y) => { for (let i = 0; i < 4; i++) [-0.07, 0.07].forEach((d) => { const o = k.cyl(0.055, 0.055, 0.06, [0xd8563c, 0x3f86c0, 0xe0b04e, 0x5d8a66][i], -2.82 + i * 0.25 + d, y, k.Z + 0.35, undefined, 12); o.rotation.z = PI / 2; }); }); k.ball(0.3, std(0x5fa8c8, { roughness: 0.4 }), 2.5, 0.3, -0.9);
  k.light(0xffffff, 0x9098a0, 1.75, 1.8); return k.places(V(0.15, 1.2, -1.2));
}

/* ---------- Phòng ngủ: người lớn, trẻ con (kid), đang xếp vali (pack) ---------- */
export async function bedroom(k, v = '') {
  const kid = /kid/.test(v), night = /night/.test(v); k.shell({ wall: kid ? 0xf5dc9a : 0xe6ded2, floor: 0xc09062, win: [[-2.15, 1.0, 0.9, 2.2]], view: night ? nightView() : undefined }); k.curtains(-2.15, 1.0, kid ? 0x8fc0d0 : 0xb0a08c);
  const X = kid ? 1.7 : 1.35, W = kid ? 1.15 : 1.7, wood = kid ? 0xf6f0e2 : 0x9a6a42, sheet = kid ? 0x7fb8d8 : 0x8a9fb8;
  k.box(W + 0.1, 0.95, 0.07, wood, X, 0.5, k.Z + 0.06); k.box(W + 0.06, 0.24, 1.45, wood, X, 0.2, k.Z + 0.82); k.box(W, 0.18, 1.42, 0xffffff, X, 0.39, k.Z + 0.82); k.box(W + 0.05, 0.1, 0.95, sheet, X, 0.47, k.Z + 1.1); (kid ? [0] : [-0.4, 0.4]).forEach((d) => { const o = k.mesh(capsule(0.12, 0.34, 14), 0xffffff, X + d, 0.53, k.Z + 0.3); o.rotation.z = PI / 2; o.scale.z = 0.95; o.scale.x = 0.6; });
  const lamp = (x, z, y) => { k.cyl(0.05, 0.06, 0.02, 0xb98a5a, x, y + 0.01, z); k.cyl(0.012, 0.012, 0.24, 0xb98a5a, x, y + 0.13, z, undefined, 8); k.cyl(0.08, 0.13, 0.17, new T.MeshBasicMaterial({ color: 0xffe9bd }), x, y + 0.32, z); };
  if (kid) {
    ['#d8563c', '#f2c14e', '#6bb0c9', '#8cc084'].forEach((c, i) => { k.box(0.62, 0.26, 0.4, 0xfffdf6, 0.45, 0.15 + i * 0.27, k.Z + 0.22); k.box(0.54, 0.2, 0.01, c, 0.45, 0.15 + i * 0.27, k.Z + 0.425); k.ball(0.022, 0xffffff, 0.45, 0.15 + i * 0.27, k.Z + 0.44, undefined, 8); });
    k.ball(0.12, 0x6bb0c9, 0.45, 1.27, k.Z + 0.22); [[-0.9, 1.9, 0xffffff], [0.5, 2.15, 0xffffff], [1.9, 1.75, 0xffffff]].forEach(([x, y]) => [[0, 0, 0.13], [0.14, -0.02, 0.1], [-0.14, -0.03, 0.09]].forEach(([a, b, r]) => { k.ball(r, 0xfffdf6, x + a, y + b, k.Z + 0.02).scale.z = 0.15; }));
    k.table(1.0, 0.5, 0.72, 0xe9d9b8, -0.75, k.Z + 0.35); k.books(-1.2, 0.35, 0.72, 0.24, k.Z + 0.25, rnd(8)); lamp(-0.4, k.Z + 0.25, 0.72);
    if (/bag/.test(v)) { k.mesh(capsule(0.15, 0.16, 14), 0xc8382e, 1.45, 0.72, k.Z + 1.05).scale.z = 0.75; k.box(0.22, 0.16, 0.06, 0xa82e26, 1.45, 0.64, k.Z + 1.19); [0, 1, 2].forEach((i) => k.box(0.2, 0.03, 0.26, [0x3f6d8c, 0xe0b04e, 0x5d8a66][i], 1.95, 0.55 + i * 0.03, k.Z + 1.0).rotation.y = i * 0.2); }
  } else { k.box(0.42, 0.5, 0.38, wood, 0.22, 0.25, k.Z + 0.25); lamp(0.22, k.Z + 0.25, 0.5); k.box(1.0, 2.1, 0.5, 0xd8c4a4, -0.95, 1.05, k.Z + 0.27); k.box(0.01, 2.0, 0.01, 0x9a8260, -0.95, 1.05, k.Z + 0.525); [-0.05, 0.05].forEach((d) => k.box(0.018, 0.2, 0.02, 0x8a7350, -0.95 + d, 1.05, k.Z + 0.53)); }
  if (/pack/.test(v)) { const g = new T.Group(); g.position.set(1.3, 0.53, k.Z + 1.12); k.g.add(g); k.box(0.8, 0.14, 0.52, 0x2f4858, 0, 0.07, 0, g); k.box(0.74, 0.02, 0.46, 0xd8d0c0, 0, 0.14, 0, g); const l = k.box(0.8, 0.5, 0.1, 0x2f4858, 0, 0.36, -0.3, g); l.rotation.x = -0.25; k.box(0.72, 0.42, 0.01, 0xd8d0c0, 0, 0.36, -0.235, g).rotation.x = -0.25; [[0xc65b4a, -0.22], [0xf4f1ea, 0.02], [0x6f9bb8, 0.24]].forEach(([c, x], i) => { k.box(0.21, 0.08, 0.3, c, x, 0.18, 0.03, g); if (i < 2) k.box(0.2, 0.05, 0.28, i ? 0xe8c26a : 0x55687a, x, 0.24, 0.03, g); }); }
  if (night) k.light(0xffeed2, 0xa87f5a, 1.35, 1.7, 0xffe0b0); else k.light(); return k.places(V(X, 0.8, k.Z + 0.8), { room: V(0.4, 1.2, k.Z) });
}
const nightView = () => paint(256, 384, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#142347'); s.addColorStop(1, '#3a4c7c'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fdf3c8'; g.beginPath(); g.arc(160, 80, 22, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.fillStyle = '#22305a'; g.fillRect(i * 54, 220 + ((i * 41) % 60), 46, 200); g.fillStyle = '#ffd98a'; for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) if ((i + y * 2 + x) % 3) g.fillRect(i * 54 + 9 + x * 18, 234 + ((i * 41) % 60) + y * 24, 9, 12); } });

/* ---------- Sảnh rạp phim ---------- */
export async function cinema(k) {
  k.shell({ wall: 0x4a3a5e, floor: 0x7a5a6e, plank: false, skirt: 0x2f2540 }); k.sign('电影院', 1.7, 0.46, '#2a1e3a', '#ffc94a', 0, 2.42, k.Z + 0.07); [-0.95, 0.95].forEach((x) => k.box(0.03, 0.52, 0.06, new T.MeshBasicMaterial({ color: 0xff5a8a }), x, 2.42, k.Z + 0.08)); [2.12, 2.72].forEach((y) => k.box(1.93, 0.03, 0.06, new T.MeshBasicMaterial({ color: 0xff5a8a }), 0, y, k.Z + 0.08));
  const art = [['爱情片', '#e8788a', '#7d2a4a'], ['动作片', '#e0803a', '#5a2a1e'], ['动画片', '#6bb0c9', '#1e4a5e']];
  art.forEach(([t, a, b], i) => { const x = -2.35 + i * 0.95; k.box(0.82, 1.18, 0.05, 0x1e1828, x, 1.35, k.Z + 0.03); k.pic(0.74, 1.1, paint(296, 440, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; if (i === 0) { g.beginPath(); g.arc(118, 160, 46, 0, 7); g.arc(178, 160, 46, 0, 7); g.fill(); g.beginPath(); g.moveTo(74, 178); g.lineTo(148, 268); g.lineTo(222, 178); g.fill(); } else if (i === 1) { g.beginPath(); for (let n = 0; n < 10; n++) { const r = n % 2 ? 40 : 96, q = n * 0.628 - 1.57; g.lineTo(148 + Math.cos(q) * r, 180 + Math.sin(q) * r); } g.fill(); } else { g.beginPath(); g.arc(148, 190, 74, 0, 7); g.arc(92, 122, 32, 0, 7); g.arc(204, 122, 32, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.font = `700 60px ${FONT}`; g.textAlign = 'center'; g.fillText(t, 148, 380); }), x, 1.35, k.Z + 0.06); });
  k.box(1.7, 1.0, 0.55, 0x2f2540, 1.95, 0.5, k.Z + 0.65); k.box(1.8, 0.05, 0.65, 0xffc94a, 1.95, 1.02, k.Z + 0.65); k.sign('售票处', 1.0, 0.24, '#c8381e', '#fff', 1.75, 0.62, k.Z + 0.95); k.box(0.5, 0.7, 0.4, std(0xd8323c, { roughness: 0.4 }), 2.35, 1.4, k.Z + 0.6); k.box(0.42, 0.42, 0.02, new T.MeshBasicMaterial({ color: 0xffe9a8 }), 2.35, 1.42, k.Z + 0.81);
  for (let i = 0; i < 16; i++) k.ball(0.028, 0xfff2c8, 2.18 + (i % 6) * 0.068, 1.24 + Math.floor(i / 6) * 0.045, k.Z + 0.825, undefined, 7); [1.35, 1.6].forEach((x) => { k.cyl(0.06, 0.045, 0.15, 0xf4f1ea, x, 1.12, k.Z + 0.68); for (let i = 0; i < 7; i++) k.ball(0.022, 0xffe6a0, x + Math.cos(i * 2.4) * 0.035, 1.21, k.Z + 0.68 + Math.sin(i * 2.4) * 0.035, undefined, 7); });
  k.light(0xf0dcff, 0x8a6a8a, 1.55, 1.7, 0xffe6cc); return k.places(V(-1.4, 1.4, k.Z), { room: V(1.9, 1.3, k.Z) });
}

/* ---------- Quầy lễ tân khách sạn: quầy nằm bên phải, nhân viên đứng sau ---------- */
export async function lobby(k) {
  k.shell({ wall: 0xe4cfa8, floor: 0xb98a5a }); k.box(3.1, 2.8, 0.05, 0x8a5a36, 1.65, 1.4, k.Z + 0.03); k.sign('前台', 1.0, 0.36, '#5a3420', '#ffd98a', 1.4, 2.3, k.Z + 0.08);
  for (let i = 0; i < 15; i++) { const x = 0.75 + (i % 5) * 0.3, y = 1.15 + Math.floor(i / 5) * 0.28; k.box(0.26, 0.24, 0.03, 0x6f4528, x, y, k.Z + 0.07); k.box(0.03, 0.08, 0.02, 0xe0b04e, x, y, k.Z + 0.1); }
  const brick = paint(512, 256, (g) => { g.fillStyle = '#d8b48a'; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { g.fillStyle = ['#a8583a', '#b5643f', '#9c5034'][(x + y * 2 + 9) % 3]; g.fillRect(x * 72 + (y % 2) * 36 + 2, y * 32 + 2, 68, 28); } });
  const f = std(0xffffff, { map: brick }); k.box(1.9, 0.98, 0.42, f, 1.45, 0.49, 0.02); k.box(2.04, 0.06, 0.56, std(0x9a5f34, { roughness: 0.35 }), 1.45, 1.01, 0.02); k.box(0.2, 0.012, 0.14, 0xffffff, 0.75, 1.05, 0.06); k.cyl(0.035, 0.05, 0.03, std(0xe0b04e, { metalness: 0.5, roughness: 0.3 }), 1.05, 1.055, 0.08); computer(k, 1.95, -0.02, 2.7, 1.04);
  k.sign('欢迎光临', 1.15, 0.3, '#c8381e', '#fff', -1.5, 2.15, k.Z + 0.05); k.box(1.2, 0.4, 0.55, 0x7d8f7a, -2.1, 0.24, k.Z + 0.42); k.box(1.2, 0.42, 0.16, 0x7d8f7a, -2.1, 0.62, k.Z + 0.2); await k.glb('plant.floor-tall', -1.1, 0, k.Z + 0.4, 0.4, 0.95);
  k.light(0xffeed2, 0xa87f5a, 1.6, 1.9, 0xffe6c0); return k.places(V(-2.6, 1.6, 1.2));
}

/* ---------- Phòng họp có màn chiếu ---------- */
export async function meeting(k) {
  k.shell({ wall: 0xdfe3e6, floor: 0x8f9aa2, plank: false }); k.box(2.7, 0.09, 0.09, 0x3d444c, 0, 2.42, k.Z + 0.08); k.box(2.55, 1.5, 0.02, 0xffffff, 0, 1.62, k.Z + 0.06);
  k.pic(2.45, 1.4, paint(784, 448, (g, w, h) => { g.fillStyle = '#fdfefe'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6da8'; g.fillRect(0, 0, w, 78); g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.fillText('市场报告', 30, 54); [150, 210, 120, 250, 300].forEach((b, i) => { g.fillStyle = ['#6bb0c9', '#e0a04e', '#8cc084'][i % 3]; g.fillRect(60 + i * 78, h - 40 - b, 50, b); }); g.strokeStyle = '#c8563c'; g.lineWidth = 7; g.beginPath(); [[490, 340], [560, 290], [620, 310], [720, 190]].forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }), 0, 1.62, k.Z + 0.075);
  k.table(3.4, 0.75, 0.74, 0x7d5a3c, 0, -1.05); [-1.25, -0.42, 0.42, 1.25].forEach((x) => k.chair(x, -1.6, 0, 0x3d4a55, 0x55687a)); k.dish(-0.1, 0.74, -0.9, 'laptop'); [-1.2, 1.2].forEach((x) => { k.box(0.2, 0.008, 0.28, 0xffffff, x, 0.745, -0.95); k.dish(x + 0.25, 0.74, -1.0, 'cup'); });
  await k.glb('plant.floor-tall', -2.75, 0, k.Z + 0.45, 0.4, 0.95); k.light(0xffffff, 0xb0b4b0, 1.7, 1.8, 0xfff8ee); return k.places(V(0, 1.6, k.Z));
}

/* ---------- Đại học Bắc Kinh: nhà mái cong, tháp Bác Nhã ---------- */
export async function pku(k, v = '') {
  k.scene.background = new T.Color(0xc6e2f4); k.scene.fog = new T.Fog(0xd6e6ee, 12, 34); skyline(k, '#7fbdea', '#f3efe4', [['#a9c4cc', 300, 30]], -26);
  const g0 = k.mesh(new T.PlaneGeometry(50, 40), 0x9cc279, 0, -0.01, -6); g0.rotation.x = -PI / 2; const p = k.mesh(new T.PlaneGeometry(24, 9), 0xd9d3c6, 0, 0, -1); p.rotation.x = -PI / 2; p.castShadow = false;
  const film = /film/.test(v), R = std(0xa83428), roof = (w, d, y, z, h, c = 0x5a6468) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(-w * 0.36, h * 0.3, -w * 0.3, h); s.lineTo(w * 0.3, h); s.quadraticCurveTo(w * 0.36, h * 0.3, w / 2, 0); const o = k.mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, y, z - d / 2); k.box(w * 0.62, 0.13, d + 0.1, 0x3f484c, 0, y + h, z); return o; };
  if (film) { k.house(0, -8.6, 9.5, 4.4, 3, 0xe4d8c2, { floors: 3, cols: 8 }); for (let i = 0; i < 6; i++) k.box(0.32, 3.7, 0.4, 0xf2eadb, -3.4 + i * 1.36, 1.85, -6.95); k.box(8.2, 0.5, 0.7, 0xe9dfcc, 0, 3.85, -6.95); k.sign('电影院', 1.8, 0.5, '#8a3a28', '#ffe8bd', 0, 3.05, -6.7); k.box(8.6, 0.25, 1.4, 0xd8cfbd, 0, 0.12, -6.7); }
  else { k.box(6.4, 0.35, 2.6, 0xd8d2c6, 0, 0.17, -8); k.box(5.6, 2.3, 1.8, 0xf2ece0, 0, 1.4, -8.2); for (let i = 0; i < 6; i++) k.cyl(0.13, 0.13, 2.3, R, -2.75 + i * 1.1, 1.5, -7.0); k.box(6.0, 0.32, 0.3, 0x3f7d8a, 0, 2.65, -7.0); [-1.65, -0.55, 0.55, 1.65].forEach((x) => k.box(0.75, 1.5, 0.06, 0x8a2f24, x, 1.2, -7.26)); roof(7.4, 3.4, 2.8, -8, 1.35); k.sign('北京大学', 1.9, 0.5, '#1e3f5a', '#ffd98a', 0, 2.42, -6.1); }
  const t = new T.Group(); t.position.set(film ? 4.6 : 3.7, 0, -14); k.g.add(t); for (let i = 0; i < 11; i++) { const s = 1 - i * 0.045; k.cyl(0.62 * s, 0.66 * s, 0.5, 0xb8a48a, 0, 0.25 + i * 0.62, 0, t, 8); k.cyl(0.6 * s, 0.98 * s, 0.13, 0x6a7072, 0, 0.56 + i * 0.62, 0, t, 8); } k.mesh(new T.ConeGeometry(0.4, 0.8, 8), 0x6a7072, 0, 7.2, 0, t);
  [-3.4, 3.5, -5.4, 5.6].forEach((x, i) => k.tree(x, -3.4 - (i > 1 ? 1.4 : 0), 3.3, 0x6fa653, i + 2)); k.bush(-2.2, -2.2); k.bush(2.9, -2.1); k.lamp(-1.55, -2.5);
  k.light(0xeaf5ff, 0xa8b888, 1.75, 2.3, 0xfff2d8); return k.places(V(0, 2, -7), { room: V(2.6, 2.6, -9) });
}
/* Đồ rời đặt thêm vào cảnh */
export function bike(k, x, z, ry = 0, c = 0xe8709a, s = 0.8) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.set(0, ry, 0.06); g.scale.setScalar(s); k.g.add(g); const m = std(c, { roughness: 0.4 }), R = 0.3, bar = (a, b, r = 0.018, q = m) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), o = k.cyl(r, r, d.length(), q, 0, 0, 0, g, 10); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  [-0.52, 0.52].forEach((q) => { k.mesh(new T.TorusGeometry(R, 0.022, 10, 36), 0x26282b, q, R, 0, g); k.cyl(0.03, 0.03, 0.05, 0xb8c0c4, q, R, 0, g, 10).rotation.x = PI / 2; for (let i = 0; i < 6; i++) { const w = k.cyl(0.003, 0.003, R * 2, 0xc8ced2, q, R, 0, g, 4); w.rotation.z = (i * PI) / 6; } });
  bar([-0.52, R, 0], [-0.08, 0.28, 0]); bar([-0.52, R, 0], [-0.2, 0.68, 0]); bar([-0.08, 0.28, 0], [-0.24, 0.78, 0]); bar([-0.2, 0.68, 0], [0.36, 0.72, 0]); bar([-0.08, 0.28, 0], [0.38, 0.66, 0]); bar([0.52, R, 0], [0.34, 0.92, 0]); bar([0.34, 0.92, -0.2], [0.34, 0.92, 0.2], 0.014, std(0x33383e)); k.box(0.24, 0.05, 0.13, 0x33383e, -0.25, 0.8, 0, g); k.box(0.2, 0.15, 0.24, 0xf4e6c8, 0.52, 0.78, 0, g); k.cyl(0.07, 0.07, 0.02, 0x8a9298, -0.08, 0.28, 0.03, g, 14).rotation.x = PI / 2;
}
export function guitar(k, x, y, z, rz = 0.25) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(-0.18, 0, rz); k.g.add(g); const W = std(0xd99a4a, { roughness: 0.4 }); [[0, 0.17, 0.17], [0, 0.39, 0.125]].forEach(([a, b, r]) => { k.cyl(r, r, 0.085, W, a, b, 0, g, 28).rotation.x = PI / 2; }); k.box(0.19, 0.18, 0.08, W, 0, 0.29, 0, g); k.cyl(0.043, 0.043, 0.09, 0x2a1a10, 0, 0.32, 0.001, g).rotation.x = PI / 2; k.box(0.045, 0.5, 0.025, 0x5a3420, 0, 0.72, 0.035, g); k.box(0.065, 0.13, 0.025, 0x3a2214, 0, 1.02, 0.03, g); k.box(0.11, 0.02, 0.015, 0x3a2214, 0, 0.13, 0.05, g);
}
export function cartons(k) { [[-1.95, 0.25, -1.35, 0.6], [-1.3, 0.22, -1.5, 0.5], [-1.85, 0.72, -1.4, 0.48], [1.5, 0.28, -1.4, 0.62], [2.15, 0.24, -1.2, 0.55], [1.7, 0.8, -1.42, 0.5], [2.2, 0.72, -1.3, 0.42], [0.55, 0.2, -1.65, 0.46], [1.75, 1.25, -1.45, 0.38]].forEach(([x, y, z, s], i) => { const h = i < 2 || i === 3 || i === 4 || i === 7 ? y * 2 : 0.44; const o = k.box(s, h, s * 0.8, new T.Color(0xc9975a).offsetHSL(0, 0, ((i * 3) % 5 - 2) * 0.015).getHex(), x, y, z); o.rotation.y = ((i * 7) % 5 - 2) * 0.09; k.box(0.06, h + 0.004, s * 0.8 + 0.006, 0xe6cfa0, 0, 0, 0, o); k.box(s * 0.32, 0.07, 0.004, 0x8a5f34, s * 0.2, -h * 0.2, s * 0.4 + 0.004, o); }); }
