/* Căn hộ cho thuê (nội thất CC0 của Poly Haven). */
import * as T from '../assets/vendor/three-games.min.js';
import { loadGlb } from './person.js';

export const std = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.9 }, extra));

// Khối con nhộng (bộ three rút gọn của trang không có CapsuleGeometry).
export function capsule(r, len, seg = 16) {
  const p = []; for (let i = 0; i <= 6; i++) p.push(new T.Vector2(Math.sin((i / 6) * Math.PI / 2) * r, -len / 2 - Math.cos((i / 6) * Math.PI / 2) * r));
  for (let i = 0; i <= 6; i++) p.push(new T.Vector2(Math.cos((i / 6) * Math.PI / 2) * r, len / 2 + Math.sin((i / 6) * Math.PI / 2) * r));
  return new T.LatheGeometry(p, seg);
}
export function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Khu nhà nhìn qua cửa sổ: trời sáng, nhà cao tầng, cây xanh và đoàn tàu điện.
export const outside = () => paint(768, 1024, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#a9d3f0'); s.addColorStop(0.6, '#eaf5fb'); s.addColorStop(1, '#f6f4e6'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.filter = 'blur(2px)';
  [['#c3d2dd', 0.42, 5, 60], ['#adbfcd', 0.5, 6, 20]].forEach(([c, top, n, off], k) => {
    for (let i = 0; i < n; i++) {
      const x = off + (i * w) / n, bw = w / n - 34 - k * 14, y = h * (top + ((i * 37 + k * 13) % 17) / 100);
      g.fillStyle = c; g.fillRect(x, y, bw, h);
      g.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = y + 16; yy < h * 0.8; yy += 26) for (let xx = x + 10; xx < x + bw - 14; xx += 22) g.fillRect(xx, yy, 11, 14);
    }
  });
  g.fillStyle = '#8e9aa3'; g.fillRect(0, h * 0.765, w, 13); for (let i = 0; i < 6; i++) g.fillRect(40 + i * 140, h * 0.77, 16, 90);
  g.fillStyle = '#f4f6f8'; g.beginPath(); g.roundRect(130, h * 0.72, 470, 45, 12); g.fill(); g.fillStyle = '#d23a2e'; g.fillRect(130, h * 0.752, 470, 7);
  g.fillStyle = '#5b7f98'; for (let i = 0; i < 11; i++) g.fillRect(150 + i * 40, h * 0.729, 26, 16);
  for (let i = 0; i < 26; i++) { g.fillStyle = ['#7fae6b', '#6a9c5a', '#93bd7c'][i % 3]; g.beginPath(); g.arc((i * 61) % w, h * 0.9 + ((i * 29) % 50), 56 + (i % 4) * 8, 0, 7); g.fill(); }
});

export async function apartment(scene, base, ver) {
  const get = (n) => loadGlb(`${base}room/${n}.glb${ver}`);
  const [cabinet, plant, vase, tall, floor, pot] = await Promise.all(['cabinet.wood-modern', 'plant.floor-tall', 'decor.vase-ceramic', 'decor.vase-tall', 'floor.oak', 'plant.table'].map(get));
  const g = new T.Group(); scene.add(g);
  const box = (w, h, d, m, x, y, z, parent = g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const place = (gl, x, y, z, ry = 0, k = 1) => { const o = gl.scene.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(k); o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.add(o); return o; };
  const WALL = std(0xf0dcae), WHITE = std(0xfaf7f0, { roughness: 0.6 }), OAK = std(0xb98a5a, { roughness: 0.6 }), Z = -1.95, H = 2.75;

  /* Sàn gỗ */
  let fm; floor.scene.traverse((o) => { if (o.isMesh) fm = o.material; });
  ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((k) => { if (fm[k]) { fm[k].wrapS = fm[k].wrapT = T.RepeatWrapping; fm[k].repeat.set(4, 4); fm[k].needsUpdate = true; } });
  const ground = new T.Mesh(new T.PlaneGeometry(9, 9), fm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);

  /* Tường sau chừa cửa sổ (trái) và cửa phòng ngủ (phải) */
  const WX = -1.5, WW = 1.25, WB = 0.78, WT = 2.3, DX = 1.62, DW = 0.98, DT = 2.15, t = 0.12;
  const wall = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, t, WALL, (x0 + x1) / 2, (y0 + y1) / 2, Z - t / 2);
  wall(-4, WX - WW / 2, 0, H); wall(WX - WW / 2, WX + WW / 2, 0, WB); wall(WX - WW / 2, WX + WW / 2, WT, H);
  wall(WX + WW / 2, DX - DW / 2, 0, H); wall(DX - DW / 2, DX + DW / 2, DT, H); wall(DX + DW / 2, 4, 0, H);
  [-1, 1].forEach((s) => { const w = box(t, H, 7, WALL, s * 3.1, H / 2, 1.4); w.castShadow = false; });
  const ceil = new T.Mesh(new T.PlaneGeometry(9, 9), std(0xfffdf7)); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; g.add(ceil);
  [[-3.05, DX - DW / 2 - 0.07], [DX + DW / 2 + 0.07, 3.05]].forEach(([a, b]) => box(b - a, 0.1, 0.025, WHITE, (a + b) / 2, 0.05, Z + 0.012));

  /* Cửa sổ */
  const view = new T.Mesh(new T.PlaneGeometry(2.7, 3.2), new T.MeshBasicMaterial({ map: outside(), toneMapped: false })); view.position.set(WX - 0.25, 1.5, Z - 1.1); g.add(view);
  const fr = 0.06;
  [[WX, WB, WW + 0.12, fr], [WX, WT, WW + 0.12, fr], [WX, 1.78, WW, 0.035]].forEach(([x, y, w, h]) => box(w, h, 0.16, WHITE, x, y, Z - 0.03));
  [WX - WW / 2, WX + WW / 2, WX].forEach((x, i) => box(i === 2 ? 0.045 : fr, WT - WB, 0.14, WHITE, x, (WT + WB) / 2, Z - 0.03));
  box(WW + 0.25, 0.04, 0.24, WHITE, WX, WB - 0.01, Z + 0.09);
  const curtain = new T.PlaneGeometry(0.42, 2.3, 28, 1), cp = curtain.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 62) * 0.03);
  curtain.computeVertexNormals();
  [-1, 1].forEach((s) => { const c = new T.Mesh(curtain, std(0x9db59a, { side: T.DoubleSide })); c.position.set(WX + s * (WW / 2 + 0.12), 1.3, Z + 0.12); c.castShadow = c.receiveShadow = true; g.add(c); });
  const rod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, WW + 0.8, 10), OAK); rod.rotation.z = Math.PI / 2; rod.position.set(WX, 2.46, Z + 0.12); g.add(rod);
  place(pot, WX - 0.28, WB + 0.01, Z + 0.1); place(pot, WX + 0.3, WB + 0.01, Z + 0.1, 1.4, 0.85);

  /* Cửa mở vào phòng ngủ lớn */
  [-1, 1].forEach((s) => box(0.075, DT + 0.07, 0.17, WHITE, DX + s * (DW / 2 + 0.03), (DT + 0.07) / 2, Z - 0.05)); box(DW + 0.13, 0.075, 0.17, WHITE, DX, DT + 0.035, Z - 0.05);
  const leaf = new T.Group(); leaf.position.set(DX + DW / 2 - 0.01, 0, Z - 0.13); leaf.rotation.y = 1.35; g.add(leaf);
  box(DW - 0.03, DT - 0.02, 0.04, WHITE, -(DW - 0.03) / 2, DT / 2, 0, leaf); box(0.12, 0.02, 0.09, std(0x9a9a9a, { metalness: 0.7, roughness: 0.3 }), -DW + 0.12, 1.02, 0.03, leaf);
  const RZ = Z - 3.1, ROOM = std(0xdfe8ea);
  box(4.2, H, 0.1, ROOM, DX, H / 2, RZ); box(0.1, H, 2.9, ROOM, DX - 0.82, H / 2, Z - 1.62).castShadow = false; box(0.1, H, 3, ROOM, DX + 1.9, H / 2, Z - 1.6);
  box(1.5, 0.3, 1.9, OAK, DX + 0.35, 0.2, RZ + 1.0); box(1.46, 0.24, 1.86, std(0xffffff), DX + 0.35, 0.46, RZ + 1.0); box(1.52, 0.1, 1.25, std(0x7d9fb8), DX + 0.35, 0.57, RZ + 1.33);
  box(1.56, 0.62, 0.08, OAK, DX + 0.35, 0.72, RZ + 0.08); [-0.36, 0.36].forEach((x) => { box(0.56, 0.16, 0.34, std(0xffffff), DX + 0.35 + x, 0.64, RZ + 0.33).rotation.x = -0.35; });
  const art = new T.Mesh(new T.PlaneGeometry(0.75, 0.5), new T.MeshBasicMaterial({ map: paint(300, 200, (c, w, h) => { c.fillStyle = '#f7efe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#d98a5b'; c.beginPath(); c.arc(205, 72, 34, 0, 7); c.fill(); [['#7d9fb8', 120], ['#587a92', 150]].forEach(([k, y], i) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y); c.lineTo(80 + i * 60, y - 46); c.lineTo(170 + i * 40, y + 8); c.lineTo(w, y - 30); c.lineTo(w, h); c.fill(); }); }) })); art.position.set(DX + 0.3, 1.6, RZ + 0.06); g.add(art);

  /* Kệ tivi, tivi, giá treo tường */
  const cx = 0.12; place(cabinet, cx, 0, Z + 0.3, Math.PI, 0.78);
  const tv = std(0x15181d, { roughness: 0.5 }); box(1.18, 0.68, 0.045, tv, cx, 1.02, Z + 0.06); box(0.3, 0.02, 0.2, tv, cx, 0.545, Z + 0.24);
  place(tall, cx - 0.78, 0.53, Z + 0.3); place(vase, cx + 0.74, 0.53, Z + 0.3, 0, 0.75);
  box(1.0, 0.035, 0.2, WHITE, cx - 0.14, 1.72, Z + 0.1); box(0.7, 0.035, 0.2, WHITE, cx + 0.22, 2.06, Z + 0.1);
  const books = [0xc65b4a, 0x3f6d8c, 0xe0b04e, 0x5d8a66, 0xefe6d6, 0x7d5a86, 0x2f4858];
  let bx = cx - 0.58; books.concat(books.slice(0, 4)).forEach((c, i) => { const w = 0.026 + (i % 3) * 0.008, h = 0.17 + ((i * 5) % 4) * 0.017; box(w, h, 0.13, std(c), bx + w / 2, 1.74 + h / 2, Z + 0.1); bx += w + 0.002; });
  place(vase, cx + 0.2, 1.74, Z + 0.1, 0, 0.42); place(pot, cx + 0.42, 2.08, Z + 0.1, 0.4, 0.75); let b2 = cx - 0.08; books.slice(2, 6).forEach((c, i) => { box(0.03, 0.2 - i * 0.012, 0.13, std(c), b2, 2.18 - i * 0.006, Z + 0.1); b2 += 0.034; });
  place(plant, 2.62, 0, Z + 0.42, 0.6, 1.05); place(plant, -2.5, 0, Z + 0.45, 2, 0.95);

  /* Ánh sáng: nắng qua cửa sổ, đèn phòng và sáng dịu phía máy quay */
  scene.background = new T.Color(0xf0dcae);
  scene.add(new T.HemisphereLight(0xfff8ec, 0xc9a77c, 1.55));
  const key = new T.DirectionalLight(0xfff1dc, 2.1); key.position.set(-2.4, 3.6, 3.6); key.target.position.set(0, 0.9, -0.4);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2.4, near: 0.5, far: 11 }); scene.add(key, key.target);
  const fill = new T.DirectionalLight(0xfff6ea, 1.2); fill.position.set(0.6, 1.7, 5); scene.add(fill);
  const sun = new T.PointLight(0xe9f4ff, 5, 4.5, 1.6); sun.position.set(WX, 1.7, Z + 0.55); scene.add(sun);
  const bed = new T.PointLight(0xffffff, 7, 6, 1.5); bed.position.set(DX, 2.2, Z - 1.4); scene.add(bed);
  return { there: new T.Vector3(WX, 1.55, Z), window: new T.Vector3(WX, 1.55, Z), bedroom: new T.Vector3(DX, 1.25, Z), room: new T.Vector3(0.15, 1.75, -1.9) };
}
