/* Bối cảnh cho mọi bài hội thoại. Mỗi hàm dựng cảnh quanh gốc toạ độ (nơi nhân vật đứng, máy quay
   nhìn từ +z), trả về các điểm để nhân vật chỉ tay/nhìn tới: there (đằng kia), room (xung quanh). */
import * as T from '../assets/vendor/three-games.min.js';
import { loadGlb } from './person.js';
import { apartment, capsule, paint, std, outside } from './apartment.js';
import * as SETS from './sets.js';

const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
export const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s & 65535) / 65536; }; };
export const FONT = '"Noto Sans SC","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';

export class Kit {
  constructor(scene, base, ver) { this.scene = scene; this.g = new T.Group(); scene.add(this.g); this.base = base; this.ver = ver; this.tick = []; }
  mesh(geo, m, x, y, z, p = this.g) { const o = new T.Mesh(geo, m.isMaterial ? m : std(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
  box(w, h, d, m, x, y, z, p) { return this.mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p); }
  cyl(r0, r1, h, m, x, y, z, p, n = 20) { return this.mesh(new T.CylinderGeometry(r0, r1, h, n), m, x, y, z, p); }
  ball(r, m, x, y, z, p, n = 20) { return this.mesh(new T.SphereGeometry(r, n, Math.ceil(n * 0.7)), m, x, y, z, p); }
  pic(w, h, map, x, y, z, p, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false })); o.position.set(x, y, z); o.rotation.y = ry; (p || this.g).add(o); return o; }
  async glb(n, x, y, z, ry = 0, k = 1) { const o = (await loadGlb(`${this.base}room/${n}.glb${this.ver}`)).scene; o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(k); o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); this.g.add(o); return o; }
  sign(text, w, h, bg, fg, x, y, z, ry = 0, p) {
    const b = this.box(w, h, 0.05, bg, x, y, z, p); b.rotation.y = ry;
    this.pic(w * 0.98, h * 0.94, paint(Math.round(512 * Math.min(2, w / h / 2)), 256, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = H * 0.62; g.font = `700 ${s}px ${FONT}`; s *= Math.min(1, (W * 0.9) / g.measureText(text).width); g.font = `700 ${s}px ${FONT}`; g.fillText(text, W / 2, H * 0.53); }), 0, 0, 0.028, b);
    return b;
  }
  light(sky = 0xfff8ec, ground = 0xc9a77c, amb = 1.6, key = 2.0, warm = 0xfff1dc) {
    this.scene.add(new T.HemisphereLight(sky, ground, amb));
    const k = new T.DirectionalLight(warm, key); k.position.set(-2.4, 4, 3.8); k.target.position.set(0, 0.8, -0.3); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.02; k.shadow.radius = 5;
    Object.assign(k.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3, near: 0.5, far: 13 }); this.scene.add(k, k.target);
    const f = new T.DirectionalLight(0xfff6ea, 1.2); f.position.set(0.6, 1.7, 5); this.scene.add(f);
  }

  /* Phòng kín: tường sau, hai bên, trần, sàn; win = [x, rộng, đáy, đỉnh] */
  shell({ wall = 0xf0dcae, floor = 0xc79a68, Z = -2.1, half = 3.2, H = 2.8, win = [], view, plank = true, skirt = 0xfaf7f0 } = {}) {
    const W = std(wall), WHITE = std(0xfaf7f0, { roughness: 0.6 });
    this.scene.background = new T.Color(wall);
    const tex = paint(512, 512, (g) => {
      const c = new T.Color(floor), r = rnd(7); g.fillStyle = `#${c.getHexString()}`; g.fillRect(0, 0, 512, 512);
      if (plank) for (let y = 0; y < 8; y++) for (let x = -1; x < 3; x++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,240,215' : '70,38,14'},${r() * 0.13})`; g.fillRect(x * 256 + (y % 2) * 128, y * 64, 254, 62); g.fillStyle = 'rgba(60,34,14,.28)'; g.fillRect(0, y * 64, 512, 2); g.fillRect(x * 256 + (y % 2) * 128, y * 64, 2, 64); }
      else for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(80,80,90,.18)'; g.fillRect(i * 128, 0, 2, 512); g.fillRect(0, i * 128, 512, 2); }
    });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(4, 4);
    const f = this.mesh(new T.PlaneGeometry(10, 10), std(0xffffff, { map: tex, roughness: 0.75 }), 0, 0, 0); f.rotation.x = -PI / 2; f.castShadow = false;
    let x0 = -half - 0.3; const t = 0.12, wallAt = (a, b, y0, y1) => { if (b - a > 0.01) this.box(b - a, y1 - y0, t, W, (a + b) / 2, (y0 + y1) / 2, Z - t / 2); };
    win.forEach(([cx, w, b, top]) => {
      wallAt(x0, cx - w / 2, 0, H); wallAt(cx - w / 2, cx + w / 2, 0, b); wallAt(cx - w / 2, cx + w / 2, top, H); x0 = cx + w / 2;
      [[cx, b, w + 0.12, 0.06], [cx, top, w + 0.12, 0.06]].forEach(([x, y, ww, h]) => this.box(ww, h, 0.16, WHITE, x, y, Z - 0.03));
      const n = Math.max(1, Math.round(w / 0.7)); for (let i = 0; i <= n; i++) this.box(i % n ? 0.04 : 0.06, top - b, 0.13, WHITE, cx - w / 2 + (i * w) / n, (b + top) / 2, Z - 0.03);
      this.box(w + 0.2, 0.04, 0.2, WHITE, cx, b - 0.01, Z + 0.07);
      this.pic(w + 1.6, (top - b) + 1.3, view || outside(), cx, (b + top) / 2 + 0.1, Z - 0.9);
    });
    wallAt(x0, half + 0.3, 0, H);
    [-1, 1].forEach((s) => { this.box(t, H, 8, W, s * (half + 0.06), H / 2, Z + 4).castShadow = false; });
    const c = this.mesh(new T.PlaneGeometry(10, 10), 0xfffdf7, 0, H, 0); c.rotation.x = PI / 2; c.castShadow = false;
    if (skirt) this.box(half * 2, 0.1, 0.025, std(skirt), 0, 0.05, Z + 0.012);
    this.Z = Z; return this;
  }
  curtains(cx, w, color, top = 2.45) {
    const geo = new T.PlaneGeometry(0.42, top - 0.1, 28, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * 0.03); geo.computeVertexNormals();
    [-1, 1].forEach((s) => this.mesh(geo, std(color, { side: T.DoubleSide }), cx + s * (w / 2 + 0.12), top / 2 + 0.03, this.Z + 0.12));
    this.cyl(0.014, 0.014, w + 0.85, 0xb98a5a, cx, top, this.Z + 0.12, undefined, 10).rotation.z = PI / 2;
  }
  shelf(x, w, h, rows, fill, seed = 3, z = this.Z + 0.2, wood = 0xb98a5a, d = 0.32) {
    const m = std(wood, { roughness: 0.7 }), r = rnd(seed); this.box(w, h, 0.02, m, x, h / 2, z - d / 2);
    [-1, 1].forEach((s) => this.box(0.035, h, d, m, x + s * (w / 2), h / 2, z));
    for (let i = 0; i <= rows; i++) { const y = 0.06 + (i * (h - 0.08)) / rows; this.box(w, 0.03, d, m, x, y, z); if (i < rows) fill(x - w / 2 + 0.04, w - 0.08, y + 0.016, (h - 0.08) / rows - 0.05, z, r, i); }
  }
  books(x, w, y, h, z, r) {
    const C = [0xc65b4a, 0x3f6d8c, 0xe0b04e, 0x5d8a66, 0xefe6d6, 0x7d5a86, 0x2f4858, 0xb8794a]; this.bm = this.bm || C.map((c) => std(c));
    // Gộp sách cùng màu thành một lưới cho nhẹ máy.
    const M = C.map(() => []); let q = x; while (q < x + w - 0.05) { const t = 0.028 + r() * 0.03, H = Math.min(h, 0.2 + r() * 0.09); if (r() > 0.08) M[Math.floor(r() * 8)].push([q + t / 2, y + H / 2, t - 0.003, H]); q += t; }
    M.forEach((l, i) => { if (!l.length) return; const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 0.19), this.bm[i], l.length), o = new T.Object3D(); l.forEach(([a, b, c, d], k) => { o.position.set(a, b, z); o.scale.set(c, d, 1); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.castShadow = im.receiveShadow = true; this.g.add(im); });
  }
  desk(x, z, ry = 0, w = 0.68, item = 'book') { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.g.add(g); const m = std(0x8a9096, { roughness: 0.45 }); this.box(w, 0.035, 0.42, 0xfdfdfb, 0, 0.73, 0, g); this.box(w - 0.08, 0.1, 0.34, 0xe2e4e4, 0, 0.665, 0, g); [-1, 1].forEach((s) => { this.box(0.035, 0.68, 0.035, m, s * (w / 2 - 0.05), 0.35, 0.14, g); this.box(0.035, 0.68, 0.035, m, s * (w / 2 - 0.05), 0.35, -0.14, g); this.box(0.035, 0.03, 0.36, m, s * (w / 2 - 0.05), 0.02, 0, g); }); if (item) { const c = Math.cos(ry), n = Math.sin(ry); (w > 1 ? [-w / 4, w / 4] : [0]).forEach((q) => this.dish(x + q * c, 0.748, z - q * n, item, ry + PI)); } }
  chair(x, z, ry, c = 0xa8713f, seat = 0xd9b98c) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.g.add(g); const m = std(c, { roughness: 0.65 });
    this.box(0.44, 0.05, 0.43, std(seat), 0, 0.45, 0, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => this.box(0.04, b < 0 ? 0.95 : 0.44, 0.04, m, a * 0.19, b < 0 ? 0.475 : 0.22, b * 0.19, g));
    [0.62, 0.76, 0.9].forEach((y) => this.box(0.38, 0.06, 0.025, m, 0, y, -0.19, g)); return g;
  }
  table(w, d, h = 0.74, c = 0xa8713f, x = 0, z = 0.2, cloth, column = 0) {
    const m = std(c, { roughness: 0.55 }); this.box(w, 0.045, d, cloth ? std(cloth) : m, x, h - 0.022, z);
    if (cloth) this.box(w + 0.01, 0.2, d + 0.01, std(cloth), x, h - 0.1, z);
    if (column) { this.box(0.09, h - 0.04, 0.09, 0x9aa3a8, x, (h - 0.04) / 2, z); this.box(0.3, 0.03, 0.5, 0x9aa3a8, x, 0.015, z); return; } // bàn một trụ: người ngồi có chỗ để chân
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => this.box(0.05, h - 0.04, 0.05, m, x + a * (w / 2 - 0.05), (h - 0.04) / 2, z + b * (d / 2 - 0.05)));
  }
  dish(x, y, z, kind, ry = 0) {
    const W = std(0xfbfaf6, { roughness: 0.3 }), r = rnd(Math.abs(Math.round(x * 997 + z * 331)) + 5);
    if (kind === 'laptop') { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; this.g.add(g); this.box(0.34, 0.014, 0.23, 0xb8bec4, 0, 0.008, 0, g); this.box(0.3, 0.003, 0.11, 0x33383e, 0, 0.016, -0.03, g); const l = new T.Group(); l.position.set(0, 0.014, -0.115); l.rotation.x = -0.32; g.add(l); this.box(0.34, 0.22, 0.01, 0xb8bec4, 0, 0.11, 0, l); this.box(0.315, 0.195, 0.002, new T.MeshBasicMaterial({ color: 0xd4eaf8 }), 0, 0.11, 0.006, l); this.ball(0.013, 0xffffff, 0, 0.11, -0.006, l, 10).scale.z = 0.2; return; }
    if (kind === 'book' || kind === 'paper') { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; this.g.add(g); if (kind === 'paper') { this.box(0.2, 0.004, 0.28, 0xffffff, 0, 0.003, 0, g); for (let i = 0; i < 6; i++) this.box(0.13 - (i % 3) * 0.02, 0.001, 0.006, 0x9aa4ac, 0, 0.006, -0.09 + i * 0.032, g); } else [-1, 1].forEach((q) => { const p = this.box(0.17, 0.014, 0.24, 0xfdfaf0, q * 0.085, 0.014, 0, g); p.rotation.z = q * 0.07; for (let i = 0; i < 6; i++) this.box(0.12, 0.001, 0.006, 0x9aa4ac, 0, 0.008, -0.08 + i * 0.03, p); }); return; }
    if (kind === 'lamp') { this.cyl(0.06, 0.07, 0.02, 0x3f6d8c, x, y + 0.01, z); this.cyl(0.01, 0.01, 0.3, 0x3f6d8c, x, y + 0.16, z, undefined, 8); this.cyl(0.05, 0.11, 0.12, new T.MeshBasicMaterial({ color: 0xffe9b0 }), x, y + 0.34, z); return; }
    if (kind === 'cup') { this.cyl(0.036, 0.028, 0.075, W, x, y + 0.038, z); this.cyl(0.031, 0.031, 0.004, 0x9a5a24, x, y + 0.07, z); return; }
    if (kind === 'bowl') { this.cyl(0.062, 0.03, 0.055, W, x, y + 0.028, z); const o = this.ball(0.056, 0xfffdf4, x, y + 0.045, z); o.scale.y = 0.45; return; }
    if (kind === 'pot') { this.ball(0.075, 0x8a4b32, x, y + 0.065, z).scale.y = 0.85; this.cyl(0.03, 0.035, 0.02, 0x8a4b32, x, y + 0.13, z); this.cyl(0.01, 0.016, 0.08, 0x8a4b32, x + 0.085, y + 0.08, z, undefined, 8).rotation.z = -0.9; return; }
    if (kind === 'cake') { this.cyl(0.17, 0.17, 0.012, W, x, y + 0.006, z, undefined, 36); this.cyl(0.14, 0.14, 0.1, 0xfff4e4, x, y + 0.062, z, undefined, 36); for (let i = 0; i < 10; i++) this.ball(0.018, 0xd8323c, x + Math.cos(i * 0.628) * 0.115, y + 0.122, z + Math.sin(i * 0.628) * 0.115, undefined, 10); [-0.04, 0, 0.04].forEach((d) => { this.cyl(0.004, 0.004, 0.07, 0x7ab8d8, x + d, y + 0.147, z, undefined, 6); const f = this.ball(0.009, new T.MeshBasicMaterial({ color: 0xffc23c }), x + d, y + 0.192, z, undefined, 8); f.scale.y = 1.7; }); return; }
    this.cyl(0.115, 0.07, 0.022, W, x, y + 0.011, z, undefined, 32);
    const C = { veg: [0x4f8a3a, 0x6da548, 0x8fbf5b], meat: [0x9a4a26, 0xb5632f, 0x5f8a3c], dumpling: [0xf6ead0, 0xf1e0bd], fish: [0xc9462c, 0xe07a3c, 0x5d8a3c], fruit: [0xd8323c, 0xf0a732, 0x7fb447], noodle: [0xeccb82, 0xe3bb68], mooncake: [0xc98a3c, 0xb97a30] }[kind] || [0xb5632f];
    for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 0.022 * Math.sqrt(i), o = this.ball(kind === 'dumpling' || kind === 'fruit' || kind === 'mooncake' ? 0.03 : 0.022, C[i % C.length], x + Math.cos(a) * q, y + 0.034 + (i < 4 ? 0.016 : 0), z + Math.sin(a) * q, undefined, 9); o.scale.set(1.25, 0.6, 0.85); o.rotation.y = r() * 3; }
  }
  tree(x, z, h = 3, c = 0x6fa653, seed = 1) {
    const g = new T.Group(); g.position.set(x, 0, z); this.g.add(g); const r = rnd(seed * 91 + 7); this.cyl(0.055 * h / 3, 0.1 * h / 3, h * 0.55, 0x7a5a3c, 0, h * 0.27, 0, g, 9);
    const base = new T.Color(c);
    if (!this.leaf) {
      const geo = new T.SphereGeometry(1, 18, 14), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = p.getZ(i), k = 1 + 0.09 * Math.sin(x * 7 + y * 6) * Math.cos(q * 7) + 0.05 * Math.sin(y * 13 + x * 11); p.setXYZ(i, x * k, y * k, q * k); } geo.computeVertexNormals(); this.leaf = geo;
      const l = rnd(5); this.leafMap = paint(256, 256, (g2) => { g2.fillStyle = '#c4c4c4'; g2.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 130 + Math.floor(l() * 125); g2.fillStyle = `rgb(${v},${v},${v})`; g2.beginPath(); g2.ellipse(l() * 256, l() * 256, 7, 3.4, l() * 6.3, 0, 7); g2.fill(); } }); this.leafMap.wrapS = this.leafMap.wrapT = T.RepeatWrapping; this.leafMap.repeat.set(3, 2);
    }
    for (let i = 0; i < 11; i++) { const a = i * 2.4, q = i ? 0.3 * h * (0.4 + r() * 0.5) : 0, s = h * (0.13 + r() * 0.07), o = this.mesh(this.leaf, std(base.clone().offsetHSL((r() - 0.5) * 0.03, 0, 0.06 + (r() - 0.5) * 0.08), { map: this.leafMap }), Math.cos(a) * q, h * (0.6 + r() * 0.32), Math.sin(a) * q * 0.8, g); o.scale.set(s, s * 0.85, s); o.rotation.y = r() * 6; }
    this.tick.push((t) => { g.rotation.z = Math.sin(t * 0.8 + seed) * 0.008; });
  }
  bush(x, z, c = 0x5f9a4c, s = 0.32) { [[0, 0, 1], [0.8, 0.1, 0.75], [-0.8, -0.1, 0.8]].forEach(([a, b, k], i) => { const o = this.ball(s * k, new T.Color(c).offsetHSL(0, 0, (i - 1) * 0.03).getHex(), x + a * s, s * k * 0.62, z + b, undefined, 12); o.scale.y = 0.85; }); }
  house(x, z, w, h, d, c, { glass = 0x9fc4d8, floors = Math.round(h / 1.1), cols = Math.round(w / 0.9), shop } = {}) {
    const tex = paint(128 * Math.min(8, cols), 128 * Math.min(8, floors), (g, W, H) => { g.fillStyle = `#${new T.Color(c).getHexString()}`; g.fillRect(0, 0, W, H); const n = Math.min(8, cols), m = Math.min(8, floors); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * 128 + 24, j * 128 + 20, 80, 84); g.fillStyle = `#${new T.Color(glass).offsetHSL(0, 0, ((i * 7 + j * 5) % 5 - 2) * 0.02).getHexString()}`; g.fillRect(i * 128 + 30, j * 128 + 26, 32, 72); g.fillRect(i * 128 + 66, j * 128 + 26, 32, 72); } });
    const m = std(0xffffff, { map: tex }), side = std(c), o = this.mesh(new T.BoxGeometry(w, h, d), [side, side, side, side, m, side], x, h / 2, z); o.material = [side, side, side, side, m, side];
    this.box(w + 0.12, 0.12, d + 0.12, 0xf4efe4, x, h, z);
    if (shop) { this.box(w * 0.92, 1.9, 0.06, std(0x8fb7c8, { roughness: 0.2, metalness: 0.1 }), x, 0.98, z + d / 2 + 0.02); [-0.45, -0.15, 0.15, 0.45].forEach((k) => this.box(0.05, 1.9, 0.09, 0xffffff, x + k * w * 0.98, 0.98, z + d / 2 + 0.03)); this.sign(shop[0], w * 0.92, 0.42, shop[1], '#fff', x, 2.2, z + d / 2 + 0.08); }
    return o;
  }
  bench(x, z, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.g.add(g); [-0.12, 0, 0.12].forEach((d) => this.box(1.3, 0.035, 0.1, 0xb98a5a, 0, 0.44, d, g)); [0.6, 0.76].forEach((y) => this.box(1.3, 0.1, 0.03, 0xb98a5a, 0, y, -0.19, g)); [-0.52, 0.52].forEach((s) => { this.box(0.05, 0.44, 0.34, 0x55585c, s, 0.22, 0, g); this.box(0.05, 0.5, 0.04, 0x55585c, s, 0.6, -0.17, g); }); }
  lamp(x, z) { this.cyl(0.03, 0.045, 2.9, 0x4c5358, x, 1.45, z, undefined, 10); this.ball(0.13, new T.MeshBasicMaterial({ color: 0xfff6dc }), x, 2.98, z); }
  cat(x, z, ry = 0, c = 0xe39a4a, y = 0) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(1.15); this.g.add(g); const m = std(c), w = std(0xfff4e6), k = std(0x2a2020), pink = std(0xf0a0a0);
    this.ball(0.1, m, 0, 0.11, -0.03, g).scale.set(0.85, 1.05, 1.05); this.ball(0.062, w, 0, 0.11, 0.045, g).scale.set(0.8, 1.1, 0.7);
    const h = new T.Group(); h.position.set(0, 0.255, 0.04); g.add(h); this.ball(0.075, m, 0, 0, 0, h).scale.set(1.1, 0.95, 0.95); this.ball(0.032, w, 0, -0.02, 0.06, h).scale.set(1.2, 0.8, 0.7);
    [-1, 1].forEach((s) => { const e = this.mesh(new T.ConeGeometry(0.03, 0.055, 4), m, s * 0.045, 0.072, 0, h); e.rotation.z = -s * 0.25; this.ball(0.012, k, s * 0.03, 0.012, 0.066, h, 10); this.cyl(0.022, 0.026, 0.11, m, s * 0.042, 0.055, 0.065, g, 10); this.ball(0.027, w, s * 0.042, 0.02, 0.08, g, 10); });
    this.ball(0.008, pink, 0, -0.008, 0.083, h, 8);
    const tl = new T.Group(); tl.position.set(0.05, 0.04, -0.12); g.add(tl); for (let i = 0; i < 7; i++) this.ball(0.024 - i * 0.0012, i > 4 ? w : m, Math.sin(i * 0.35) * 0.09, i * 0.026, -i * 0.012, tl, 10);
    this.tick.push((t) => { h.rotation.y = Math.sin(t * 0.7) * 0.35; h.rotation.z = Math.sin(t * 0.45) * 0.12; tl.rotation.z = Math.sin(t * 1.9) * 0.3; }); return g;
  }
  panda(x, z, ry, k = 1, y = 0) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); this.g.add(g); const W = std(0xf8f5ee), B = std(0x2a282b);
    this.ball(0.36, W, 0, 0.36, 0, g).scale.set(1, 1.02, 0.9); const h = new T.Group(); h.position.set(0, 0.86, 0.06); g.add(h); this.ball(0.27, W, 0, 0, 0, h).scale.set(1.12, 0.95, 0.95);
    [-1, 1].forEach((s) => { this.ball(0.09, B, s * 0.22, 0.2, -0.02, h); const e = this.ball(0.075, B, s * 0.11, 0.02, 0.2, h); e.scale.set(0.8, 1.1, 0.6); e.rotation.z = -s * 0.5; this.ball(0.022, W, s * 0.1, 0.035, 0.248, h, 10); this.ball(0.13, B, s * 0.24, 0.12, 0.26, g).scale.set(0.85, 0.85, 1.3); });
    this.ball(0.1, W, 0, -0.07, 0.21, h).scale.set(1.1, 0.75, 0.8); this.ball(0.03, B, 0, -0.03, 0.29, h, 10);
    const arm = new T.Group(); arm.position.set(0.26, 0.58, 0.1); g.add(arm); [arm].forEach((a) => { this.ball(0.12, B, -0.02, -0.02, 0.12, a).scale.set(0.8, 0.8, 1.7); this.cyl(0.018, 0.018, 0.5, 0x7fae4a, -0.1, 0.1, 0.3, a, 8).rotation.z = 1.1; }); this.ball(0.12, B, -0.27, 0.5, 0.16, g).scale.set(0.8, 1.5, 0.9);
    this.tick.push((t) => { h.rotation.x = Math.sin(t * 2.2) * 0.05; h.rotation.y = Math.sin(t * 0.5) * 0.25; arm.rotation.x = Math.sin(t * 2.2) * 0.12 - 0.35; });
  }
  fall(kind) {
    const rain = kind === 'rain', leaf = kind === 'leaf', petal = kind === 'petal' || leaf, n = rain ? 260 : leaf ? 36 : petal ? 70 : 300, r = rnd(11), P = Array.from({ length: n }, () => [r() * 9 - 4.5, r() * 4.2, r() * 6.5 - 5.2, r()]);
    const color = leaf ? 0xd07a34 : petal ? 0xf6b8c8 : 0xffffff; let o;
    if (rain) {
      o = new T.InstancedMesh(new T.BoxGeometry(0.006, 0.2, 0.006), new T.MeshBasicMaterial({ color: 0xe6eff5, transparent: true, opacity: 0.55 }), n); const q = new T.Object3D();
      this.tick.push((t) => { P.forEach(([x, y, z, s], i) => { q.position.set(x, (((y - t * 6.5 * (0.7 + s * 0.6)) % 4.2) + 4.2) % 4.2, z); q.updateMatrix(); o.setMatrixAt(i, q.matrix); }); o.instanceMatrix.needsUpdate = true; });
    } else {
      const g = new T.BufferGeometry(), a = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(a, 3)); o = new T.Points(g, new T.PointsMaterial({ color, size: 0.05, transparent: true, opacity: 0.9 }));
      this.tick.push((t) => { P.forEach(([x, y, z, s], i) => a.set([x + Math.sin(t * 0.8 + s * 20) * 0.25, (((y - t * 0.55 * (0.7 + s * 0.6)) % 4.2) + 4.2) % 4.2, z], i * 3)); g.attributes.position.needsUpdate = true; });
    }
    o.frustumCulled = false; this.g.add(o); return o;
  }
  places(there = V(-2.2, 1.5, -3), extra = {}) { return { there, room: V(0.4, 1.8, -2), tick: this.tick, ...extra }; }
}

/* ---------- Trong nhà ---------- */
function painting(k, x, y, z) {
  k.box(0.92, 0.6, 0.04, 0xb98a5a, x, y, z);
  k.pic(0.84, 0.52, paint(672, 416, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#f6d9b0'); s.addColorStop(1, '#fbf0dc'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#e8825a'; g.beginPath(); g.arc(470, 130, 46, 0, 7); g.fill(); [['#b9cdc6', 210, 60], ['#86aba3', 270, 46], ['#4f7f7a', 330, 34]].forEach(([c, y0, a], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let q = 0; q <= w; q += 16) g.lineTo(q, y0 - Math.sin(q * 0.011 + i * 2) * a - Math.sin(q * 0.027 + i) * a * 0.35); g.lineTo(w, h); g.fill(); }); }), x, y, z + 0.022);
}
/* Ghế sofa vải bọc tròn cạnh, có gối ôm */
function sofa(k, x, z) {
  const g = new T.Group(); g.position.set(x, 0, z); k.g.add(g); const F = std(0xa9bcb4, { roughness: 0.95 }), soft = (r, len, a, b, c, sx, sy, sz) => { const o = k.mesh(capsule(r, len, 22), F, a, b, c, g); o.rotation.z = PI / 2; o.scale.set(sx, sy, sz); return o; };
  k.box(1.8, 0.2, 0.68, F, 0, 0.24, 0, g); [-0.45, 0.45].forEach((q) => { soft(0.11, 0.66, q, 0.4, 0.06, 1, 1, 2.9); soft(0.2, 0.46, q, 0.66, -0.22, 1.15, 1, 0.75); });
  [-1, 1].forEach((s) => { const o = k.mesh(capsule(0.13, 0.44, 18), F, s * 0.96, 0.46, 0, g); o.rotation.x = PI / 2; k.box(0.22, 0.42, 0.68, F, s * 0.96, 0.27, 0, g); [-1, 1].forEach((q) => k.cyl(0.02, 0.014, 0.12, 0x6f4a2c, s * 0.9, 0.05, q * 0.26, g, 8)); });
  [[-0.66, 0xe0a24e], [0.68, 0xd9785a]].forEach(([q, c]) => { const o = k.ball(0.17, std(c, { roughness: 0.95 }), q, 0.64, 0.02, g); o.scale.set(1, 1, 0.42); o.rotation.set(-0.3, 0, q * 0.3); });
}
export const snowView = () => paint(512, 512, (g, w, h) => { g.fillStyle = '#dfe7ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = '#bccad4'; g.fillRect(i * 92, 200 + ((i * 47) % 80), 74, 330); g.fillStyle = '#fff'; g.fillRect(i * 92 - 4, 192 + ((i * 47) % 80), 82, 16); } for (let i = 0; i < 160; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 61) % h, 2 + (i % 3), 0, 7); g.fill(); } });
const wetView = () => paint(256, 300, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#7f8f9c'); s.addColorStop(1, '#b4c0c6'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.filter = 'blur(3px)'; for (let i = 0; i < 4; i++) { g.fillStyle = '#6f7f8c'; g.fillRect(i * 70, 130 + ((i * 47) % 60), 52, 300); } g.filter = 'none'; g.strokeStyle = 'rgba(255,255,255,.65)'; for (let i = 0; i < 90; i++) { const x = (i * 53) % w, y = (i * 97) % h; g.lineWidth = 1 + (i % 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 14 + (i % 4) * 5); g.stroke(); } });
/* Tờ lịch ngày 8 tháng 9, chủ nhật (HSK1 bài 5) */
function calendar(k, x, y, z) { k.box(0.78, 1.0, 0.03, 0xc8381e, x, y, z); k.pic(0.72, 0.94, paint(360, 470, (g) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 360, 470); g.fillStyle = '#c8381e'; g.fillRect(0, 0, 360, 92); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 58px ${FONT}`; g.fillText('九月', 180, 66); g.fillStyle = '#c8381e'; g.font = `800 230px ${FONT}`; g.fillText('8', 180, 330); g.fillStyle = '#3a3a3a'; g.font = `600 52px ${FONT}`; g.fillText('星期日', 180, 425); }), x, y, z + 0.018); }
async function home(k, v = '') {
  const night = /night/.test(v), snow = /snow/.test(v), fest = /fest/.test(v), dine = /dine/.test(v);
  const view = night ? paint(512, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#142347'); s.addColorStop(1, '#3a4c7c'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fdf3c8'; g.beginPath(); g.arc(300, 120, 34, 0, 7); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = '#22305a'; g.fillRect(i * 78, 250 + ((i * 53) % 90), 66, 300); g.fillStyle = '#ffd98a'; for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) if ((i * 3 + y * 5 + x * 7) % 4) g.fillRect(i * 78 + 9 + x * 19, 270 + ((i * 53) % 90) + y * 28, 9, 13); } })
    : snow ? snowView() : undefined;
  k.shell({ wall: fest ? 0xf6ddb0 : dine ? 0xf2e3c8 : 0xe9e2cf, floor: 0xc09062, win: [[-1.55, 1.3, 0.8, 2.3]], view }); k.curtains(-1.55, 1.3, fest ? 0xb8443c : 0x8fa9b8);
  const jobs = [k.glb('plant.floor-tall', 2.55, 0, k.Z + 0.45, 0.6)];
  if (/cal/.test(v)) calendar(k, 0.35, 1.72, k.Z + 0.03); else if (!/tv|fest|boxes/.test(v)) painting(k, 0.35, 1.78, k.Z + 0.03);
  const door = /door/.test(v), couch = /couch/.test(v);
  if (/boxes/.test(v)) SETS.cartons(k);
  else if (door) { k.box(1.08, 2.2, 0.05, 0xfaf7f0, 1.75, 1.1, k.Z + 0.03); k.box(0.94, 2.1, 0.05, 0x7a4a2c, 1.75, 1.05, k.Z + 0.055); [0.6, 1.5].forEach((y) => k.box(0.62, 0.68, 0.012, 0x8f5a38, 1.75, y, k.Z + 0.085)); k.box(0.14, 0.03, 0.05, 0xd8b45a, 1.4, 1.02, k.Z + 0.11); k.box(1.0, 0.015, 0.5, 0x8a5a4a, 1.75, 0.01, k.Z + 0.42); k.box(0.7, 0.42, 0.3, 0xe9dcc4, 0.72, 0.21, k.Z + 0.17); [-0.15, 0.05].forEach((d) => k.ball(0.06, 0x3f6d8c, 0.72 + d, 0.46, k.Z + 0.2).scale.set(0.8, 0.6, 1.7)); }
  else if (couch) { await k.glb('cabinet.wood-modern', 0.35, 0, k.Z + 0.3, PI, 0.7); k.dish(0.05, 0.48, k.Z + 0.3, 'pot'); k.shelf(2.0, 0.62, 1.85, 5, (x, w, y, h, z, r) => k.books(x, w, y, h, z, r)); }
  else if (dine) k.shelf(1.55, 0.9, 1.5, 4, (x, w, y, h, z, r, i) => { if (i % 2) k.books(x, w, y, h, z, r); else for (let q = 0.1; q < w - 0.05; q += 0.17) k.cyl(0.05, 0.035, 0.09, [0x7d9fb8, 0xe0b04e, 0xf4efe4][Math.floor(r() * 3)], x + q, y + 0.045, z); });
  else { sofa(k, 0.35, k.Z + 0.5); k.shelf(2.0, 0.62, 1.85, 5, (x, w, y, h, z, r) => k.books(x, w, y, h, z, r)); }
  jobs.push(k.glb('plant.table', -1.25, 0.81, k.Z + 0.08));
  if (fest) { [-0.55, 1.25].forEach((x) => k.sign('福', 0.42, 0.42, '#c8281e', '#ffd36a', x, 1.75, k.Z + 0.04).rotation.z = 0); [-2.5, 2.7, 0.35].forEach((x, i) => { const y = i === 2 ? 2.42 : 2.3; k.ball(0.16, new T.MeshStandardMaterial({ color: 0xd8281e, emissive: 0x8a1208, roughness: 0.6 }), x, y, k.Z + 0.35).scale.y = 0.8; k.cyl(0.06, 0.06, 0.03, 0xe0b04e, x, y + 0.13, k.Z + 0.35); k.cyl(0.05, 0.02, 0.16, 0xe0b04e, x, y - 0.2, k.Z + 0.35, undefined, 8); }); }
  if (/bday/.test(v)) for (let i = 0; i < 7; i++) { const x = -2.6 + i * 0.86, c = [0xe86a5a, 0xf2c14e, 0x6bb0c9, 0x8cc084][i % 4]; const b = k.ball(0.14, std(c, { roughness: 0.35 }), x, 2.2 + (i % 2) * 0.2, k.Z + 0.35); b.scale.y = 1.2; k.cyl(0.003, 0.003, 0.7, 0xffffff, x, 1.72 + (i % 2) * 0.2, k.Z + 0.35, undefined, 4); }
  if (/tv/.test(v)) { k.box(1.1, 0.64, 0.05, 0x15181d, -0.05, 1.5, k.Z + 0.07); }
  await Promise.all(jobs);
  if (night) k.light(0xffeed2, 0xa87f5a, 1.35, 1.7, 0xffe0b0); else k.light();
  return k.places(V(-1.55, 1.5, k.Z), { room: V(0.6, 1.6, k.Z) });
}
/* Lớp của trường đại học như tranh trong sách: bảng trắng, chân tường xanh, bàn trắng ghế xanh */
async function lecture(k) {
  k.shell({ wall: 0xf3f3ef, floor: 0xcfcdc6, plank: false, win: [[-2.5, 0.95, 1.15, 2.35]] }); [[-3.2, 3.2]].forEach(([x0, x1]) => { k.box(x1 - x0, 1.0, 0.02, 0x3f62b0, (x0 + x1) / 2, 0.5, k.Z + 0.012); k.box(x1 - x0, 0.05, 0.035, 0xffffff, (x0 + x1) / 2, 1.02, k.Z + 0.02); });
  k.box(3.0, 1.18, 0.05, 0xb4bac0, 0.35, 1.72, k.Z + 0.03); k.pic(2.9, 1.08, paint(1024, 384, (g, w, h) => { g.fillStyle = '#fdfefe'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,150,190,.07)'; for (let i = 0; i < 12; i++) g.fillRect((i * 173) % w, (i * 97) % h, 200, 14); g.fillStyle = '#2f4f9a'; g.font = `600 100px ${FONT}`; g.fillText('你好，汉语！', 60, 150); g.font = `400 54px ${FONT}`; g.fillStyle = '#4a5560'; g.fillText('nǐ hǎo, Hànyǔ', 66, 236); g.fillStyle = '#c8482e'; g.fillText('听 · 说 · 读 · 写', 560, 330); }), 0.35, 1.72, k.Z + 0.062);
  k.box(2.9, 0.03, 0.09, 0xb4bac0, 0.35, 1.13, k.Z + 0.08); [0, 1, 2].forEach((i) => k.box(0.12, 0.018, 0.018, [0x2f4f9a, 0xc8482e, 0x26282d][i], 0.9 + i * 0.16, 1.155, k.Z + 0.09));
  [[-2.15, -1.05], [-2.4, 0.0], [2.45, -1.15]].forEach(([x, z]) => { k.desk(x, z); k.chair(x, z - 0.45, 0, 0x5a6066, 0x3f62b0); });
  k.light(0xffffff, 0xb8b8c0, 1.75, 1.85, 0xfffaf0); return k.places(V(0.35, 1.7, k.Z), { room: V(0.3, 1.7, k.Z) });
}
async function classroom(k, v = '') {
  if (!/kids/.test(v)) return lecture(k);
  k.shell({ wall: 0xe6ecdf, floor: 0xcaa67a, win: [[-2.45, 1.0, 0.9, 2.3]] });
  k.box(3.0, 1.2, 0.05, 0xb98a5a, 0.35, 1.62, k.Z + 0.03); k.pic(2.88, 1.08, paint(1024, 384, (g, w, h) => { g.fillStyle = '#2f5a49'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 26; i++) g.fillRect((i * 173) % w, (i * 97) % h, 170, 16); g.fillStyle = '#f4f4ea'; g.font = `600 96px ${FONT}`; g.fillText('你好，汉语！', 70, 150); g.font = `400 56px ${FONT}`; g.fillText('nǐ hǎo, Hànyǔ', 74, 236); g.fillStyle = '#ffd98a'; g.fillText('听 · 说 · 读 · 写', 560, 330); }), 0.35, 1.62, k.Z + 0.062);
  k.box(2.9, 0.03, 0.09, 0xb98a5a, 0.35, 1.0, k.Z + 0.08);
  k.box(0.95, 1.0, 0.5, 0xb98a5a, 2.25, 0.5, k.Z + 0.75); k.box(1.0, 0.04, 0.55, 0xd9b98c, 2.25, 1.02, k.Z + 0.75); k.books(1.95, 0.35, 1.04, 0.2, k.Z + 0.75, rnd(4));
  [[-2.1, -0.95], [-2.35, 0.15]].forEach(([x, z]) => { k.table(0.95, 0.45, 0.74, 0xd9b98c, x, z); k.chair(x, z - 0.42, 0, 0x7a8a92, 0x9fb3bd); k.box(0.2, 0.025, 0.27, 0xc65b4a, x + 0.12, 0.755, z); });
  k.pic(0.7, 0.9, paint(350, 450, (g, w, h) => { g.fillStyle = '#fbf3df'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8482e'; g.fillRect(0, 0, w, 74); g.fillStyle = '#fff'; g.font = `600 44px ${FONT}`; g.textAlign = 'center'; g.fillText('四声', w / 2, 53); g.fillStyle = '#3a4a52'; g.font = `600 58px ${FONT}`; ['mā 妈', 'má 麻', 'mǎ 马', 'mà 骂'].forEach((q, i) => g.fillText(q, w / 2, 152 + i * 82)); }), 2.45, 1.8, k.Z + 0.02);
  k.light(); return k.places(V(0.35, 1.6, k.Z), { room: V(0.3, 1.6, k.Z) });
}
async function library(k) {
  k.shell({ wall: 0xe9dfca, floor: 0xa9794d }); [-2.45, -1.2, 0.05, 1.3, 2.55].forEach((x, i) => k.shelf(x, 1.18, 2.35, 7, (a, w, y, h, z, r) => k.books(a, w, y, h, z, r), 11 + i * 5));
  k.table(1.2, 0.6, 0.74, 0x9a6638, -2.0, -0.75); [[-2.2, 0.03], [-1.8, 0]].forEach(([x], i) => { for (let j = 0; j < 3 + i; j++) k.box(0.2, 0.035, 0.27, [0xc65b4a, 0x3f6d8c, 0xe0b04e, 0x5d8a66][j], x, 0.76 + j * 0.036, -0.75).rotation.y = j * 0.2; });
  await k.glb('plant.floor-tall', 2.5, 0, -0.9, 0.4, 0.95); k.light(); return k.places(V(-1.2, 1.6, k.Z));
}
export function computer(k, x, z, ry = 0, y = 0.74) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; k.g.add(g); k.box(0.54, 0.33, 0.025, 0x23262b, 0, 0.3, 0, g); k.pic(0.5, 0.29, paint(256, 148, (c, w, h) => { c.fillStyle = '#eaf2f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#4f86b5'; c.fillRect(0, 0, w, 18); [60, 90, 45, 105, 80].forEach((b, i) => { c.fillStyle = ['#e0a04e', '#6fa653', '#4f86b5'][i % 3]; c.fillRect(30 + i * 42, h - 12 - b, 26, b); }); }), 0, 0.3, 0.014, g); k.box(0.05, 0.16, 0.03, 0x33363b, 0, 0.08, -0.01, g); k.box(0.2, 0.012, 0.15, 0x33363b, 0, 0.006, 0, g); k.box(0.42, 0.015, 0.13, 0xe8e8ea, 0, 0.01, 0.2, g); }
async function office(k, v = '') {
  k.shell({ wall: 0xe4e8ea, floor: 0x9aa7ae, plank: false, win: [[-0.9, 3.1, 0.85, 2.35]] });
  [[-2.15, -1.15], [2.2, -1.15]].forEach(([x, z]) => { k.table(1.3, 0.62, 0.74, 0xd9c3a0, x, z); computer(k, x, z - 0.08, x > 0 ? -0.35 : 0.35); k.chair(x, z - 0.55, 0, 0x3d4a55, 0x55687a); });
  k.shelf(1.75, 1.2, 1.9, 5, (a, w, y, h, z, r) => k.books(a, w, y, h, z, r), 21, k.Z + 0.2, 0xe9e4da); k.box(0.2, 0.012, 0.28, 0xffffff, -1.75, 0.75, -1.02);
  if (/teacher/.test(v)) for (let i = 0; i < 5; i++) k.box(0.2, 0.03, 0.27, [0xc65b4a, 0x3f6d8c, 0xe0b04e][i % 3], 2.62, 0.76 + i * 0.031, -1.05).rotation.y = i * 0.15;
  await k.glb('plant.floor-tall', -2.85, 0, k.Z + 0.4, 0.4, 0.95); k.light(0xffffff, 0xb0b4b0, 1.7, 1.8, 0xfff8ee); return k.places(V(-0.9, 1.5, k.Z));
}
async function hospital(k, v = '') {
  k.shell({ wall: 0xe6f0ee, floor: 0xcfdcdc, plank: false, win: [[-1.9, 1.3, 0.85, 2.3]] }); k.box(6.3, 0.09, 0.02, 0x7fb8ac, 0, 1.05, k.Z + 0.012);
  k.sign('+', 0.42, 0.42, '#ffffff', '#d8323c', -0.55, 2.05, k.Z + 0.04);
  if (/hall/.test(v)) { k.sign('挂号处', 1.5, 0.36, '#2f8f7f', '#fff', 1.2, 2.3, k.Z + 0.06); k.box(2.3, 1.05, 0.55, 0xf6f6f2, 1.35, 0.52, k.Z + 0.55); k.box(2.4, 0.05, 0.65, 0x7fb8ac, 1.35, 1.07, k.Z + 0.55); computer(k, 1.8, k.Z + 0.5, 0, 1.09); [-2.6, -2.1, -1.6].forEach((x) => k.chair(x, k.Z + 0.5, 0, 0x8a979c, 0x7fb8ac)); } else {
    if (/ward/.test(v)) { [0xffffff, 0x9cc9e0].forEach((c, i) => k.box(1.0 + i * 0.02, i ? 0.05 : 0.2, i ? 0.8 : 1.9, c, -0.62, i ? 0.46 : 0.35, i ? -1.02 : -0.72)); k.box(0.62, 0.13, 0.34, 0xfdfdfb, -0.62, 0.5, -1.45); k.box(1.02, 0.6, 0.05, 0xdfe6e6, -0.62, 0.6, -1.7); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.cyl(0.025, 0.025, 0.28, 0xb8c0c4, -0.62 + a * 0.42, 0.14, -0.72 + b * 0.85)); k.box(0.4, 0.7, 0.36, 0xf2f0ea, 0.2, 0.35, -1.6); k.dish(0.2, 0.7, -1.55, 'fruit'); k.seat = () => {}; }
    k.box(1.0, 0.18, 2.0, 0xffffff, 1.95, 0.56, -1.0); k.box(1.02, 0.12, 1.3, 0x9cc9e0, 1.95, 0.66, -0.68); k.box(0.62, 0.12, 0.36, 0xfdfdfb, 1.95, 0.7, -1.78); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.cyl(0.025, 0.025, 0.48, 0xb8c0c4, 1.95 + a * 0.44, 0.24, -1.0 + b * 0.92)); k.box(1.02, 0.5, 0.04, 0xdfe6e6, 1.95, 0.75, -2.0);
    k.cyl(0.012, 0.012, 1.8, 0xb8c0c4, 1.2, 0.9, -1.8); k.box(0.12, 0.2, 0.05, std(0xd8eef4, { transparent: true, opacity: 0.85 }), 1.26, 1.65, -1.8);
    if (!/ward/.test(v)) { k.table(1.2, 0.55, 0.74, 0xf2f0ea, -1.95, -0.95); computer(k, -2.15, -1.0, 0.4); }
  }
  k.light(0xffffff, 0xb8c8c4, 1.7, 1.8, 0xfffaf2); return k.places(V(1.6, 1.5, k.Z));
}
const LANTERN = (k, x, y, z, r = 0.17) => { k.ball(r, new T.MeshStandardMaterial({ color: 0xd8281e, emissive: 0x9a1a0c, roughness: 0.6 }), x, y, z).scale.y = 0.85; k.cyl(r * 0.4, r * 0.4, 0.03, 0xe0b04e, x, y + r * 0.85, z); k.cyl(r * 0.3, r * 0.1, 0.16, 0xe0b04e, x, y - r * 1.2, z, undefined, 8); k.cyl(0.004, 0.004, 0.5, 0x5a3a22, x, y + r + 0.22, z, undefined, 4); };
async function restaurant(k) {
  k.shell({ wall: 0xe6c79a, floor: 0x8f5d38, win: [[-2.0, 1.2, 0.9, 2.2]] }); k.box(6.3, 0.95, 0.03, 0x7d4a2a, 0, 0.48, k.Z + 0.02); k.box(6.3, 0.05, 0.06, 0x5f3820, 0, 0.97, k.Z + 0.03);
  k.sign('家常菜', 1.1, 0.42, '#7d2a1c', '#ffd98a', 0.1, 1.95, k.Z + 0.05); k.pic(0.8, 1.0, paint(320, 400, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe8bd'; g.font = `600 34px ${FONT}`; ['饺子   20元', '面条   18元', '烤鸭   98元', '水煮鱼 68元', '米饭    2元'].forEach((t, i) => g.fillText(t, 46, 80 + i * 66)); }), 1.6, 1.65, k.Z + 0.03);
  [-1.2, 1.0, 2.6].forEach((x, i) => LANTERN(k, x, 2.32, -0.9 - (i % 2) * 0.5)); k.table(0.9, 0.7, 0.74, 0x8a5430, 2.45, -1.1); k.chair(2.45, -1.6, 0, 0x7d4a2a, 0xa8443a); k.dish(2.3, 0.74, -1.1, 'pot'); k.dish(2.55, 0.74, -1.0, 'cup');
  await k.glb('plant.floor-tall', -2.8, 0, k.Z + 0.45, 0.4, 0.95); k.light(0xffeed2, 0xa87f5a, 1.55, 1.9, 0xffe6c0); return k.places(V(1.5, 1.6, k.Z));
}
async function cafe(k, v = '') {
  k.shell({ wall: 0xd9c9ae, floor: 0xa87a50, win: [[-1.6, 2.2, 0.7, 2.35]] }); const w = std(0x6f4a30);
  k.box(2.0, 1.05, 0.5, w, 1.9, 0.52, k.Z + 0.6); k.box(2.1, 0.05, 0.6, 0xe9dcc4, 1.9, 1.07, k.Z + 0.6); k.sign('咖啡 COFFEE', 1.7, 0.34, '#4a3020', '#f4e2c0', 1.85, 2.2, k.Z + 0.05); k.box(1.8, 0.04, 0.22, w, 1.85, 1.55, k.Z + 0.12);
  for (let i = 0; i < 9; i++) k.cyl(0.04, 0.032, 0.09, [0xffffff, 0xe0a04e, 0x7d9fb8][i % 3], 1.1 + i * 0.19, 1.615, k.Z + 0.12); k.box(0.42, 0.4, 0.36, std(0x8a9298, { metalness: 0.5, roughness: 0.35 }), 2.3, 1.3, k.Z + 0.55); [0.0, 0.8, 1.6].forEach((x) => { k.cyl(0.004, 0.004, 0.6, 0x333333, x, 2.5, -0.9, undefined, 4); k.cyl(0.05, 0.16, 0.14, 0xe0a04e, x, 2.15, -0.9); });
  if (/cat/.test(v)) { k.cat(-0.02, 0.35, 0.1); k.cat(2.0, k.Z + 0.6, -0.4, 0x8d8780, 1.1); }
  await Promise.all([k.glb('plant.floor-tall', -2.85, 0, k.Z + 0.45, 0.4, 0.95), k.glb('plant.table', 1.25, 1.1, k.Z + 0.6)]); k.light(0xfff4e2, 0xb08a60, 1.6, 2.0); return k.places(V(-1.6, 1.4, k.Z), { cat: V(-0.02, 0.3, 0.35) });
}
async function shop(k, v = 'goods') {
  const N = { fruit: ['水果店', '#3f7d3a', 0xe4edd2], clothes: ['服装店', '#8a5a7a', 0xf0e4e2], shoes: ['运动鞋 五折', '#c8381e', 0xf0ece2], bags: ['书包', '#3f6d8c', 0xe6ecf0], tea: ['茶叶店', '#4a5a30', 0xe6dcc0], watch: ['手表', '#2f3a4a', 0xe6e2dc], goods: ['百货商店', '#b5632f', 0xf2e8d4] }[v] || ['商店', '#b5632f', 0xf2e8d4];
  k.shell({ wall: N[2], floor: v === 'tea' ? 0x9a6a42 : 0xd6cdbf, plank: v === 'tea' }); k.sign(N[0], 1.9, 0.42, N[1], '#fff', 0, 2.45, k.Z + 0.09);
  const at = (f) => [-2.15, -0.72, 0.72, 2.15].forEach((x, i) => k.shelf(x, 1.36, 2.1, 4, (a, w, y, h, z, r, row) => f(a, w, y, h, z, r, row, i), 31 + i, k.Z + 0.2, v === 'tea' ? 0x8a5a34 : 0xe9dfcc));
  if (v === 'fruit') {
    const F = [[0xd8323c, 0.045], [0xf0a732, 0.047], [0x8fbf4b, 0.045], [0xf2d14a, 0.04], [0x7a3f86, 0.03]]; const im = (c, rad, pts) => { const m = new T.InstancedMesh(new T.SphereGeometry(rad, 12, 9), std(c, { roughness: 0.5 }), pts.length), o = new T.Object3D(); pts.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; k.g.add(m); };
    [-2.1, -1.05, 0, 1.05, 2.1].forEach((x, i) => [0, 1].forEach((row) => { const y = 0.55 + row * 0.38, z = k.Z + 0.95 - row * 0.5, [c, rad] = F[(i + row * 2) % 5]; const b = k.box(0.95, 0.16, 0.46, 0xb98a5a, x, y, z); b.rotation.x = 0.25; if (!row) k.box(0.95, 0.5, 0.4, 0x9a6f45, x, 0.25, z - 0.03); else k.box(0.95, 0.85, 0.4, 0x9a6f45, x, 0.42, z - 0.05); const pts = []; for (let a = 0; a < 8; a++) for (let q = 0; q < 4; q++) pts.push([x - 0.39 + a * 0.111, y + 0.1 - (q - 1.5) * 0.024 + ((a + q) % 2) * 0.012, z - 0.16 + q * 0.105]); im(c, rad, pts); }));
    [-1.7, 1.75].forEach((x) => { [0, 0.3].forEach((d) => { const m = k.ball(0.15, 0x3f7d3a, x + d, 0.15, k.Z + 1.5); m.scale.x = 1.15; }); });
  } else if (v === 'clothes') {
    const C = [0xc65b4a, 0x6f9bb8, 0xe8c26a, 0xf4f1ea, 0x55687a, 0x8fb08a, 0xd99aa8]; const cloth = (x, y, z, c, long) => { const m = std(c), g = new T.Group(); g.position.set(x, y, z); k.g.add(g); if (long) { [-0.06, 0.06].forEach((s) => k.box(0.105, 0.62, 0.05, m, s, -0.36, 0, g)); k.box(0.23, 0.12, 0.055, m, 0, -0.06, 0, g); } else { k.box(0.3, 0.46, 0.06, m, 0, -0.27, 0, g); [-1, 1].forEach((s) => { const a = k.box(0.1, 0.32, 0.055, m, s * 0.185, -0.17, 0, g); a.rotation.z = s * 0.32; }); } k.box(0.2, 0.012, 0.012, 0x6a5a4a, 0, -0.03, 0, g); };
    [-2.1, 0, 2.1].forEach((x, r) => { [1.95, 1.0].forEach((y) => { k.cyl(0.013, 0.013, 1.75, 0x8a8f94, x, y, k.Z + 0.28).rotation.z = PI / 2; for (let i = 0; i < 4; i++) cloth(x - 0.66 + i * 0.44, y, k.Z + 0.28, C[(i + r * 3 + (y > 1.5 ? 0 : 2)) % 7], y < 1.5); }); });
  } else if (v === 'shoes') at((a, w, y, h, z, r, row) => { for (let i = 0; i < 3; i++) { const c = std([0xffffff, 0xd8323c, 0x3f6d8c, 0x2a2d33, 0xf0a732][Math.floor(r() * 5)]), x = a + 0.2 + i * 0.43; [-0.06, 0.06].forEach((s) => { const o = k.ball(0.06, c, x + s, y + 0.055, z + 0.04, undefined, 10); o.scale.set(0.75, 0.7, 1.8); k.ball(0.05, c, x + s, y + 0.09, z - 0.03, undefined, 10); k.box(0.09, 0.02, 0.23, 0xffffff, x + s, y + 0.012, z + 0.02); }); } });
  else if (v === 'watch') { at((a, w, y, h, z, r) => { for (let i = 0; i < 5; i++) { const x = a + 0.13 + i * 0.255; k.box(0.13, 0.15, 0.1, 0x33262a, x, y + 0.075, z); const d = k.cyl(0.043, 0.043, 0.012, [0xffffff, 0xf2e2b8, 0x26364a][Math.floor(r() * 3)], x, y + 0.09, z + 0.056, undefined, 18); d.rotation.x = PI / 2; k.mesh(new T.TorusGeometry(0.044, 0.006, 6, 20), r() > 0.5 ? 0xe0b04e : 0xb8c0c4, x, y + 0.09, z + 0.06); k.box(0.004, 0.03, 0.002, 0x222222, x, y + 0.102, z + 0.064); } }); [-1.9, 1.9].forEach((x) => { k.box(1.3, 0.75, 0.5, 0x5a4636, x, 0.38, -0.75); k.box(1.3, 0.2, 0.5, std(0xcfe6ee, { transparent: true, opacity: 0.45, roughness: 0.1 }), x, 0.86, -0.75); k.box(1.34, 0.03, 0.54, 0xe9dcc4, x, 0.97, -0.75); }); }
  else if (v === 'bags') at((a, w, y, h, z, r) => { for (let i = 0; i < 3; i++) { const c = std([0xc8382e, 0x4f8a4a, 0x26282d, 0x3f6d8c, 0xe8b04a][Math.floor(r() * 5)]), x = a + 0.2 + i * 0.43; k.mesh(capsule(0.11, 0.12, 12), c, x, y + 0.17, z).scale.set(1, 1, 0.75); k.box(0.17, 0.13, 0.06, c, x, y + 0.11, z + 0.09); k.mesh(new T.TorusGeometry(0.035, 0.008, 6, 14), c, x, y + 0.35, z); } });
  else at((a, w, y, h, z, r, row) => { for (let q = 0.09; q < w - 0.05; q += 0.165) { const c = v === 'tea' ? [0x4a6a34, 0xa8392c, 0xc9a24a, 0x2f4a3a][Math.floor(r() * 4)] : [0xffffff, 0x7d9fb8, 0xe0a04e, 0xc65b4a, 0x8fb08a][Math.floor(r() * 5)]; if (v === 'tea' || row % 2) { k.cyl(0.055, 0.055, 0.2, c, a + q, y + 0.1, z); k.cyl(0.05, 0.05, 0.03, v === 'tea' ? 0xc9a24a : 0xffffff, a + q, y + 0.215, z); } else { k.cyl(0.048, 0.038, 0.11, c, a + q, y + 0.055, z); k.mesh(new T.TorusGeometry(0.028, 0.008, 6, 12), std(c), a + q + 0.05, y + 0.06, z); } } });
  if (v === 'tea' || v === 'goods') { k.box(1.1, 0.95, 0.5, v === 'tea' ? 0x7d4a2a : 0xd9c3a0, 2.15, 0.47, -0.55); k.box(1.2, 0.04, 0.6, 0xf2e8d8, 2.15, 0.97, -0.55); if (v === 'tea') { k.dish(2.0, 0.99, -0.5, 'pot'); k.dish(2.25, 0.99, -0.45, 'cup'); } }
  k.light(0xffffff, 0xc0a888, 1.7, 1.9); return k.places(V(v === 'fruit' ? -1.2 : -1.6, 1.2, k.Z), { room: V(0.7, 1.3, k.Z) });
}
async function hall(k, v = 'airport') {
  if (/metro/.test(v)) return metro(k);
  const air = /airport/.test(v), Z = -3.4, view = paint(1024, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#9fcbea'); s.addColorStop(0.7, '#e6f3fa'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#b9c4c4'; g.fillRect(0, h * 0.72, w, h);
    if (air) [[120, 0.62, 1], [640, 0.6, 0.8]].forEach(([x, y, k0], i) => { g.save(); g.translate(x, h * y); g.scale(k0, k0); g.fillStyle = '#fdfdfd'; g.beginPath(); g.roundRect(0, 0, 330, 52, 26); g.fill(); g.fillStyle = ['#c8381e', '#2f6da8'][i]; g.beginPath(); g.moveTo(6, 12); g.lineTo(-18, -62); g.lineTo(26, -62); g.lineTo(76, 6); g.fill(); g.fillStyle = '#8fa3b0'; g.beginPath(); g.moveTo(120, 38); g.lineTo(220, 38); g.lineTo(110, 92); g.lineTo(76, 92); g.fill(); g.fillStyle = '#6a8aa0'; for (let n = 0; n < 14; n++) g.fillRect(70 + n * 16, 17, 8, 10); g.restore(); });
    else { g.fillStyle = '#fbfbfb'; g.beginPath(); g.roundRect(-40, h * 0.5, 940, 118, [20, 110, 20, 10]); g.fill(); g.fillStyle = '#3f86c0'; g.fillRect(-40, h * 0.655, 920, 9); g.fillStyle = '#33475a'; for (let n = 0; n < 13; n++) g.fillRect(12 + n * 58, h * 0.545, 40, 26); g.beginPath(); g.moveTo(800, h * 0.54); g.lineTo(845, h * 0.54); g.lineTo(880, h * 0.6); g.lineTo(800, h * 0.6); g.fill(); } });
  k.shell({ wall: 0xe8ecee, floor: 0xd2d6d6, plank: false, Z, half: 4.4, H: 3.6, win: [[0, 7.6, 0.35, 2.55]], view });
  k.box(3.4, 0.8, 0.1, 0x1d2733, 0.2, 3.0, -2.5); k.pic(3.3, 0.72, paint(1024, 224, (g, w, h) => { g.fillStyle = '#141c26'; g.fillRect(0, 0, w, h); g.font = `600 44px ${FONT}`; const R = air ? [['CA1523', '北京', '10:15', '登机口 12'], ['MU5106', '上海', '10:40', '登机口 8'], ['CZ3101', '广州', '11:05', '登机口 21']] : [['G7', '上海', '10:15', '检票口 3A'], ['G125', '杭州', '10:40', '检票口 5B'], ['D731', '西安', '11:05', '检票口 2A']]; R.forEach((r, i) => r.forEach((t, j) => { g.fillStyle = j === 1 ? '#fff' : '#ffc94a'; g.fillText(t, [30, 290, 480, 690][j], 62 + i * 66); })); }), 0.2, 3.0, -2.44); [-1.2, 1.6].forEach((x) => k.cyl(0.02, 0.02, 0.4, 0x55606a, x, 3.5, -2.5));
  if (air) k.sign('服务台', 0.9, 0.28, '#2f6da8', '#fff', 2.7, 1.5, -2.3); k.box(1.5, 1.0, 0.5, 0xf4f4f0, 2.7, 0.5, -2.4); k.box(1.6, 0.05, 0.6, 0x7d9fb8, 2.7, 1.02, -2.4);
  if (/belt/.test(v)) {
    k.box(5.6, 0.42, 1.0, 0xb8c0c6, 0.1, 0.21, -1.55); k.box(5.6, 0.03, 0.8, 0x26292e, 0.1, 0.435, -1.55); k.box(5.62, 0.05, 0.06, 0xe8b84a, 0.1, 0.43, -1.06); k.sign('行李提取', 1.3, 0.3, '#2f3a4a', '#ffd35a', -1.6, 1.75, -2.3); [-2.1, -1.1].forEach((x) => k.cyl(0.02, 0.02, 1.6, 0x8a9298, x, 0.8, -2.32));
    const B = [0x3f8a5a, 0xc8443a, 0x3f6d8c, 0xe0b04e, 0x7a5a86, 0x8a9298].map((c, i) => { const g = new T.Group(); k.g.add(g); k.box(0.58, 0.24, 0.4, std(c, { roughness: 0.5 }), 0, 0.57, 0, g); [-0.16, 0, 0.16].forEach((d) => k.box(0.012, 0.25, 0.41, 0x55585c, d, 0.57, 0, g)); k.box(0.16, 0.03, 0.03, 0x26282b, 0, 0.6, 0.215, g); return [g, i]; });
    k.tick.push((t) => B.forEach(([g, i]) => g.position.set(((t * 0.16 + i * 0.94) % 5.64) - 2.75, 0, -1.55)));
  } else [-2.9, -2.2, -1.5].forEach((x) => { k.box(0.56, 0.06, 0.5, 0x3f5a70, x, 0.44, -2.1); k.box(0.56, 0.48, 0.05, 0x3f5a70, x, 0.7, -2.35); });
  if (!/belt/.test(v)) { k.box(2.1, 0.05, 0.06, 0x9aa3a8, -2.2, 0.38, -2.1); [-3.1, -1.3].forEach((x) => k.box(0.05, 0.38, 0.4, 0x9aa3a8, x, 0.19, -2.1)); }
  k.light(0xffffff, 0xb0bcc0, 1.75, 1.9, 0xfffaf0); return k.places(V(2.6, 1.3, -2.4));
}
/* Sảnh tàu điện ngầm có máy bán vé tự động */
async function metro(k) {
  k.shell({ wall: 0xd6dadc, floor: 0xb4b4b0, plank: false, H: 3 }); k.box(6.4, 0.34, 0.06, 0x2f8a7a, 0, 2.5, k.Z + 0.04); k.pic(6.2, 0.3, paint(1984, 96, (g) => { g.fillStyle = '#2f8a7a'; g.fillRect(0, 0, 1984, 96); g.fillStyle = '#fff'; g.font = `700 58px ${FONT}`; g.textAlign = 'center'; g.fillText('地铁 4 号线    Subway Line 4    自动售票', 992, 68); }), 0, 2.5, k.Z + 0.075);
  [-0.95, 0.05, 1.05].forEach((x) => { k.box(0.86, 1.95, 0.42, std(0x55616c, { roughness: 0.45 }), x, 0.98, k.Z + 0.22); k.pic(0.62, 0.5, paint(310, 250, (g) => { g.fillStyle = '#eaf4fa'; g.fillRect(0, 0, 310, 250); g.fillStyle = '#2f6da8'; g.fillRect(0, 0, 310, 48); g.fillStyle = '#fff'; g.font = `700 30px ${FONT}`; g.fillText('请选择车站', 16, 36); g.lineWidth = 9; [['#c8381e', 90], ['#2f8a7a', 140], ['#e0a04e', 190]].forEach(([c, y], i) => { g.strokeStyle = c; g.beginPath(); g.moveTo(20, y); g.lineTo(130 + i * 20, y); g.lineTo(190, y + 26 - i * 26); g.lineTo(292, y + 26 - i * 26); g.stroke(); }); }), x, 1.5, k.Z + 0.436); k.box(0.3, 0.05, 0.02, 0x15181d, x - 0.12, 1.08, k.Z + 0.44); k.box(0.12, 0.14, 0.02, 0x9aa6ae, x + 0.24, 1.08, k.Z + 0.44); k.box(0.42, 0.16, 0.03, 0x22272d, x, 0.62, k.Z + 0.44); });
  k.box(1.1, 1.35, 0.03, 0x33383e, -2.35, 1.55, k.Z + 0.03); k.pic(1.02, 1.26, paint(410, 504, (g) => { g.fillStyle = '#fbfcfc'; g.fillRect(0, 0, 410, 504); g.fillStyle = '#2f3a4a'; g.font = `700 36px ${FONT}`; g.fillText('北京地铁线路图', 28, 52); g.lineWidth = 8; g.strokeStyle = '#2f6da8'; g.strokeRect(100, 150, 210, 210); g.strokeStyle = '#c8381e'; g.beginPath(); g.moveTo(20, 255); g.lineTo(392, 255); g.stroke(); g.strokeStyle = '#2f8a7a'; g.beginPath(); g.moveTo(170, 90); g.lineTo(170, 470); g.stroke(); g.strokeStyle = '#e0a04e'; g.beginPath(); g.moveTo(250, 90); g.lineTo(250, 400); g.lineTo(360, 470); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#333'; g.lineWidth = 3; [[170, 255], [250, 255], [100, 255], [310, 255], [170, 150], [250, 360]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.stroke(); }); }), -2.35, 1.55, k.Z + 0.05);
  [2.0, 2.65].forEach((x) => { k.box(0.2, 0.95, 1.0, 0x8a969e, x, 0.48, -1.35); k.box(0.21, 0.03, 0.3, new T.MeshBasicMaterial({ color: 0x5fd08a }), x, 0.965, -1.05); }); k.box(0.38, 0.55, 0.03, std(0xe86a4a, { transparent: true, opacity: 0.8 }), 2.33, 0.7, -1.35);
  k.light(0xffffff, 0xa8b0b4, 1.75, 1.8, 0xfffaf0); return k.places(V(0.05, 1.5, k.Z));
}
function luggage(k, x, z, c = 0x26282d, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; k.g.add(g); k.box(0.36, 0.52, 0.22, std(c, { roughness: 0.5 }), 0, 0.32, 0, g); [-0.1, 0, 0.1].forEach((d) => k.box(0.012, 0.48, 0.235, 0x55585c, d, 0.32, 0, g)); [-1, 1].forEach((s) => { k.cyl(0.03, 0.03, 0.03, 0x222222, s * 0.14, 0.03, 0.06, g, 10).rotation.z = PI / 2; k.cyl(0.007, 0.007, 0.36, 0x9aa3a8, s * 0.09, 0.76, -0.08, g, 6); }); k.box(0.2, 0.025, 0.03, 0x33363b, 0, 0.94, -0.08, g); }

/* Trong xe / trên tàu: cảnh ngoài cửa trôi qua */
async function vehicle(k, v = 'car') {
  const train = v === 'train', back = /back/.test(v), tex = paint(2048, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#a9d3f0'); s.addColorStop(0.6, '#eaf5fb'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.filter = 'blur(2px)'; for (let i = 0; i < 16; i++) { if (train) { g.fillStyle = '#a8c79a'; g.beginPath(); g.ellipse(i * 128 + 64, 380, 130, 60 + ((i * 37) % 70), 0, 0, 7); g.fill(); } else { g.fillStyle = ['#c3d2dd', '#d8cbb8', '#b8c6d0'][i % 3]; g.fillRect(i * 128, 130 + ((i * 67) % 130), 108, 400); g.fillStyle = 'rgba(255,255,255,.6)'; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) g.fillRect(i * 128 + 12 + x * 24, 150 + ((i * 67) % 130) + y * 32, 13, 18); } } g.fillStyle = train ? '#86b06a' : '#9aa0a4'; g.fillRect(0, 410, w, 102); for (let i = 0; i < 24; i++) { g.fillStyle = '#6f9f56'; g.beginPath(); g.arc(i * 86 + 20, 400, 30 + (i % 3) * 9, 0, 7); g.fill(); } });
  tex.wrapS = T.RepeatWrapping; tex.repeat.x = 0.5; const view = k.pic(9, 3.2, tex, 0, 1.6, back ? -3.3 : -2.7); view.material.toneMapped = false; k.tick.push((t) => { tex.offset.x = (t * (train ? 0.09 : 0.045)) % 1; });
  k.scene.background = new T.Color(train ? 0xe8e6de : 0x7b848c); const shell = std(train ? 0xece8de : 0x767f87, { roughness: 0.6 }), f = k.mesh(new T.PlaneGeometry(9, 6), train ? 0x8a8f92 : 0x5a6067, 0, 0, 0); f.rotation.x = -PI / 2; const Z = train ? -1.35 : back ? -1.75 : -0.95; if (back) [-1, 1].forEach((s) => { k.box(0.08, 0.8, 2.6, shell, s * 1.28, 0.4, -0.5); k.box(0.1, 0.6, 0.12, shell, s * 1.26, 1.1, -0.5); });
  k.box(9, train ? 0.85 : 0.78, 0.08, shell, 0, train ? 0.42 : 0.39, Z); k.box(9, 1.4, 0.08, shell, 0, train ? 2.45 : 2.25, Z);
  (train ? [-3.3, -1.1, 1.1, 3.3] : [-1.75, 1.75, 0]).forEach((x, i) => k.box(train ? 0.32 : i === 2 ? 0.07 : 0.2, 1.4, 0.09, shell, x, 1.2, Z));
  const S = std(train ? 0x3f6d8c : 0x6b5a4a, { roughness: 0.8 }), seat = (x, z) => { k.box(0.56, 0.16, 0.52, S, x, 0.42, z + 0.04); k.mesh(capsule(0.25, 0.34, 18), S, x, 0.85, z - 0.27).scale.z = 0.4; k.box(0.5, 0.3, 0.14, S, x, 0.6, z - 0.26); k.mesh(capsule(0.08, 0.17, 12), S, x, 1.3, z - 0.32).rotation.z = PI / 2; if (train) k.box(0.3, 0.2, 0.03, 0xffffff, x, 1.3, z - 0.245); };
  k.seat = seat;
  if (!train) { k.box(2.9, 0.42, 0.42, 0x454c54, 0, 0.42, 1.05); k.box(2.9, 0.05, 0.46, 0x5a626b, 0, 0.64, 1.05); const w = new T.Group(); w.position.set(0.44, 0.97, 0.13); w.rotation.x = 0.35; k.g.add(w); k.mesh(new T.TorusGeometry(0.165, 0.014, 10, 36), 0x22262b, 0, 0, 0, w); k.box(0.31, 0.04, 0.02, 0x22262b, 0, 0, 0, w); k.ball(0.05, 0x33393f, 0, 0, 0, w); }
  else k.box(9, 0.05, 0.42, 0xf4f2ea, 0, 1.98, Z + 0.24);
  k.light(0xffffff, 0x8a9098, 1.8, 1.9, 0xfffaf0); return k.places(V(-1.2, 1.3, -2.6), { road: V(0, 1.25, 3) });
}

/* ---------- Ngoài trời ---------- */
async function outdoor(k, v = 'campus') {
  if (/pku/.test(v)) return SETS.pku(k, v);
  const has = (x) => v.includes(x), snow = has('snow'), rain = has('rain'), night = has('night'), grey = rain || snow, bloom = has('bloom'), park = has('park'), zoo = has('zoo'), court = has('court'), street = has('street');
  k.scene.background = new T.Color(night ? 0x22325c : grey ? 0xc9d3da : 0xbfe0f5); k.scene.fog = new T.Fog(k.scene.background, 9, 26);
  const sky = k.pic(44, 18, paint(1024, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); (night ? ['#16244a', '#46598c'] : grey ? ['#aebbc6', '#e2e7ea'] : ['#7fbdea', '#eaf6fc']).forEach((c, i) => s.addColorStop(i, c)); g.fillStyle = s; g.fillRect(0, 0, w, h); if (!night && !grey) { g.filter = 'blur(7px)'; g.fillStyle = 'rgba(255,255,255,.9)'; [[190, 150], [560, 90], [850, 190]].forEach(([x, y]) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + i * 24 - 60, y + Math.sin(i * 2) * 9, 38, 19 + (i % 3) * 6, 0, 0, 7); g.fill(); } }); g.filter = 'none'; } if (park || zoo) { g.fillStyle = '#9fc2b4'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, 400 - Math.sin(x * 0.008) * 60 - Math.sin(x * 0.021) * 22); g.lineTo(w, h); g.fill(); } }), 0, 7.2, -17); sky.material.fog = false;
  const G = snow ? 0xf1f5f7 : 0x9cc279, P = snow ? 0xdfe5e8 : street ? 0xc9c2b4 : 0xdcd0b8;
  const g0 = k.mesh(new T.PlaneGeometry(50, 40), court ? 0xb5694a : G, 0, -0.01, -6); g0.rotation.x = -PI / 2; g0.castShadow = false;
  if (!court) { const t = paint(256, 256, (g) => { g.fillStyle = `#${new T.Color(P).getHexString()}`; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(90,80,60,.2)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.strokeRect(i * 64 + (j % 2) * 32 - 32, j * 64, 64, 64); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(12, 4); const p = k.mesh(new T.PlaneGeometry(24, 4.6), std(0xffffff, { map: t }), 0, 0, 0.6); p.rotation.x = -PI / 2; p.castShadow = false; }
  const L = bloom ? 0xf2b3c4 : snow ? 0xe8eef0 : 0x6fa653; let there = V(-2.6, 1.7, -5);
  if (street) {
    const r = k.mesh(new T.PlaneGeometry(30, 3.6), snow ? 0xb8bfc4 : 0x6f7478, 0, 0.004, -3.9); r.rotation.x = -PI / 2; for (let i = -6; i < 7; i++) { const d = k.mesh(new T.PlaneGeometry(0.9, 0.09), 0xf4f1e6, i * 1.9, 0.01, -3.9); d.rotation.x = -PI / 2; }
    k.house(-4.6, -8, 4.2, 5.2, 3, 0xe6cfae, { shop: has('tea') ? ['面包店', '#b5632f'] : ['奶茶店', '#c8743a'] }); k.house(0.1, -8.3, 4.4, 6.6, 3, 0xd9b8a0, { shop: has('home') ? ['花园小区', '#4f7a5a'] : has('mall') ? ['新世纪商场', '#c8381e'] : has('tea') ? ['奶茶店', '#c8743a'] : ['超市', '#3f7d3a'] }); k.house(5, -8, 4.4, 4.8, 3, 0xcfd8d4, { shop: has('cinema') ? ['电影院', '#7d2a5a'] : ['咖啡店', '#6f4a30'] });
    k.tree(-2.6, -1.75, 2.9, L, 2); k.tree(2.7, -1.8, 3.1, L, 5); k.lamp(0.9, -1.75); there = V(-2.8, 1.8, -6);
    if (!has('home')) { const c = new T.Group(); c.position.set(1.9, 0, -4.6); k.g.add(c); const m = std(0xd8a23a, { roughness: 0.4 }); k.box(1.9, 0.42, 0.8, m, 0, 0.42, 0, c); k.box(1.05, 0.38, 0.74, std(0x7fa3b5, { roughness: 0.2 }), -0.05, 0.8, 0, c); k.box(1.0, 0.05, 0.76, m, -0.05, 1.0, 0, c); [-0.6, 0.6].forEach((x) => k.cyl(0.19, 0.19, 0.84, 0x26282b, x, 0.2, 0, c).rotation.x = PI / 2); k.tick.push((t) => { c.position.x = 9 - ((t * 1.5) % 18); }); }
  } else if (zoo) {
    [-3.2, -1.1, 1.1, 3.2].forEach((x) => k.box(0.07, 0.8, 0.07, 0x8a6a48, x, 0.4, -1.5)); [0.35, 0.7].forEach((y) => k.box(8, 0.07, 0.05, 0xa8845c, 0, y, -1.5));
    if (has('tiger')) { const c = std(0xe39a3c), d = std(0x33261e), w = std(0xfff4e4), g = new T.Group(); g.position.set(-0.1, 0, -3.3); g.scale.setScalar(1.25); g.rotation.y = 0.9; k.g.add(g); const b = k.mesh(capsule(0.24, 0.62, 16), c, 0, 0.6, 0, g); b.rotation.x = PI / 2; for (let i = 0; i < 5; i++) { const s = k.mesh(new T.TorusGeometry(0.236, 0.017, 6, 24), d, 0, 0.6, -0.32 + i * 0.16, g); s.scale.y = 1.01; } [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, z]) => k.cyl(0.07, 0.06, 0.46, c, a * 0.13, 0.23, z * 0.32, g)); const h = new T.Group(); h.position.set(0, 0.82, 0.62); g.add(h); k.ball(0.2, c, 0, 0, 0, h); k.ball(0.1, w, 0, -0.06, 0.15, h).scale.x = 1.2; k.ball(0.025, d, 0, -0.02, 0.25, h); [-1, 1].forEach((s) => { k.ball(0.06, c, s * 0.14, 0.16, 0, h); k.ball(0.022, d, s * 0.075, 0.05, 0.18, h); }); for (let i = 0; i < 8; i++) k.ball(0.035, i % 2 ? d : c, 0, 0.7 + i * 0.045, -0.55 - Math.sin(i * 0.4) * 0.16, g, 10); k.tick.push((t) => { h.rotation.y = Math.sin(t * 0.6) * 0.5; }); there = V(-0.1, 1, -3.3); } else { k.panda(-0.55, -3.0, 0.2, 1.05); k.panda(1.15, -3.4, -0.35, 0.9); there = V(0.1, 0.9, -3); }
    const leafGeo = new T.SphereGeometry(1, 8, 5); leafGeo.scale(0.045, 0.24, 0.012);
    for (let i = 0; i < 14; i++) { const x = -5 + i * 0.78; k.cyl(0.035, 0.04, 3, 0x7fae4a, x, 1.5, -4.6 - (i % 3) * 0.3, undefined, 8); for (let j = 0; j < 7; j++) { const lf = k.mesh(leafGeo, j % 2 ? 0x86b85a : 0x6f9f45, x + ((j * 37) % 11 - 5) * 0.045, 1.3 + j * 0.27, -4.5 - (i % 3) * 0.25); lf.rotation.set(0.3, 0, (j % 2 ? 1 : -1) * (0.7 + (j % 3) * 0.3)); } } k.tree(-4.2, -3, 3.4, L, 3); k.tree(4.3, -3.2, 3.6, L, 4);
  } else if (court) {
    const line = (w, d, x, z) => { const o = k.mesh(new T.PlaneGeometry(w, d), 0xffffff, x, 0.004, z); o.rotation.x = -PI / 2; }; line(12, 0.05, 0, -1.2); line(12, 0.05, 0, -5.8); line(0.05, 4.6, -3, -3.5); line(0.05, 4.6, 3, -3.5);
    k.cyl(0.05, 0.06, 3.0, 0x55606a, 1.6, 1.5, -5.0); k.box(1.3, 0.85, 0.05, 0xffffff, 1.6, 2.9, -4.85); k.box(0.45, 0.32, 0.02, 0xd8562e, 1.6, 2.75, -4.81); k.mesh(new T.TorusGeometry(0.2, 0.014, 8, 24), 0xd8562e, 1.6, 2.6, -4.6).rotation.x = PI / 2;
    k.ball(0.12, 0xd87a32, -1.6, 0.12, -1.3); for (let i = 0; i < 9; i++) k.box(0.03, 1.6, 0.03, 0x8a979c, -6 + i * 1.5, 0.8, -7); [0.5, 1.0, 1.55].forEach((y) => k.box(12.5, 0.025, 0.02, 0x8a979c, 0, y, -7)); [-5, -2.4, 0.4, 3.4, 5.6].forEach((x, i) => k.tree(x, -8.6, 3.6, L, i + 2)); k.house(-1.5, -13, 9, 4.6, 2, 0xd8c8a8); there = V(1.6, 2.4, -4.8);
  } else if (park) {
    const w = k.mesh(new T.CircleGeometry(4, 40), std(0x7fb8d0, { roughness: 0.25 }), 1.5, 0.003, -7.2); w.rotation.x = -PI / 2; w.scale.y = 0.55; [-4.4, -2.7, 3.1, 4.9, -6, 0.2].forEach((x, i) => k.tree(x, -2.6 - (i % 3) * 1.3, 2.9 + (i % 3) * 0.4, i % 3 === 2 && bloom ? 0x8fbf6a : L, i + 2)); k.bench(-1.7, -1.55, 0.25); k.bush(2.2, -1.7); k.bush(-3.4, -1.6, bloom ? 0xe8a0b4 : 0x5f9a4c);
    const r = std(0xb8382a), P2 = new T.Group(); P2.position.set(1.7, 0, -5.6); k.g.add(P2); [[-0.7, -0.5], [0.7, -0.5], [-0.7, 0.5], [0.7, 0.5]].forEach(([x, z]) => k.cyl(0.06, 0.06, 1.7, r, x, 0.95, z, P2)); k.box(1.9, 0.14, 1.5, 0xd8ccb4, 0, 0.07, 0, P2); k.box(1.7, 0.12, 1.3, 0x3f7d6a, 0, 1.82, 0, P2); const roof = k.mesh(new T.ConeGeometry(1.5, 0.75, 4), 0x4a6a5a, 0, 2.25, 0, P2); roof.rotation.y = PI / 4; k.ball(0.09, 0xe0b04e, 0, 2.7, 0, P2); there = V(1.7, 1.6, -5.6);
    for (let i = 0; i < 16; i++) k.ball(0.045, [0xe86a5a, 0xf2c14e, 0xffffff][i % 3], -3.6 + ((i * 0.47) % 7.4), 0.1, -1.95 - (i % 4) * 0.12, undefined, 7);
  } else {
    k.house(-0.4, -9.5, 8.5, 4.6, 2.6, 0xc87a5a, { floors: 4, cols: 8 }); k.box(2.0, 1.5, 0.5, 0xf0e6d4, -0.4, 0.75, -8.1); k.box(1.3, 1.25, 0.1, std(0x6f93a5, { roughness: 0.25 }), -0.4, 0.63, -7.82); k.sign(has('lib') ? '图书馆' : '教学楼', 1.7, 0.4, '#8a3a28', '#ffe8bd', -0.4, 1.75, -7.8); k.house(6.8, -10.5, 4.4, 5.8, 2.6, 0xe0d2b8); k.house(-7.6, -10.5, 4.4, 5.4, 2.6, 0xe0d2b8);
    [-3.3, 3.4, -5.2, 5.4].forEach((x, i) => k.tree(x, -3.2 - (i > 1 ? 1.6 : 0), 3.3, L, i + 2)); k.bench(1.75, -1.75, -0.2); k.bush(-2.1, -2.1, snow ? 0xdfe8ea : 0x5f9a4c); k.bush(3.1, -2.0, snow ? 0xdfe8ea : 0x5f9a4c); k.lamp(-1.35, -2.4); const p = k.mesh(new T.PlaneGeometry(1.9, 7), P, -0.4, 0.002, -5); p.rotation.x = -PI / 2; there = V(-0.4, 2, -7.8);
    if (has('cat')) { k.table(0.8, 0.5, 0.6, 0xb98a5a, -0.05, -1.1); k.cat(-0.05, -0.95, 0.15); }
  }
  if (has('bike')) SETS.bike(k, 0.02, -0.95, 0.25); if (has('guitar')) SETS.guitar(k, 1.45, 0.46, -1.72);
  if (snow) k.fall('snow'); if (rain) k.fall('rain'); if (bloom) k.fall('petal');
  if (night) k.light(0xa8bce8, 0x55608a, 1.5, 1.5, 0xffe2b8); else if (grey) k.light(0xf0f5fa, 0xb0b4b0, 1.9, 1.2, 0xffffff); else k.light(0xeaf5ff, 0xa8b888, 1.75, 2.3, 0xfff2d8);
  return k.places(there, { cat: V(-0.05, 0.3, -0.95) });
}

/* ---------- Gọi điện: hai nơi trong một khung hình ---------- */
/* Ngồi trong ô tô, nhìn qua cửa kính bên */
function carSide(k, cx, s, snow) {
  const M = std(0x3f6d8c, { roughness: 0.35 }), D = std(0x2a2f36), sky = paint(1024, 512, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); (snow ? ['#aebbc6', '#e6ebee'] : ['#8cc6ec', '#eef7fb']).forEach((q, i) => c.addColorStop(i, q)); g.fillStyle = c; g.fillRect(0, 0, w, h); g.filter = 'blur(2px)'; for (let i = 0; i < 10; i++) { g.fillStyle = ['#d9b8a0', '#c3d2dd', '#e6cfae'][i % 3 === 0 && i === 9 ? 1 : i % 3]; g.fillRect(i * 102.4, 130 + ((i * 83) % 130), 88, h); g.fillStyle = 'rgba(255,255,255,.55)'; for (let q = 0; q < 8; q++) for (let x = 0; x < 3; x++) g.fillRect(i * 102.4 + 10 + x * 25, 150 + ((i * 83) % 130) + q * 38, 14, 20); } });
  sky.wrapS = T.RepeatWrapping; sky.repeat.x = 0.6; k.pic(3.0, 3.4, sky, cx, 1.7, -1.7); k.tick.push((t) => { sky.offset.x = (t * 0.05) % 1; }); const f = k.mesh(new T.PlaneGeometry(3.0, 5), snow ? 0xd9dfe3 : 0x8a8f94, cx, 0, 0.7); f.rotation.x = -PI / 2;
  // thân xe: cửa phía trước, khung kính, nóc, thành bên kia
  k.box(2.9, 0.62, 0.08, M, cx, 0.6, 0.62); k.box(2.9, 0.04, 0.1, 0xc8ced2, cx, 0.92, 0.62); k.box(2.9, 0.2, 0.06, 0x1c1f23, cx, 0.2, 0.5); k.box(2.9, 0.1, 1.5, M, cx, 1.62, -0.08); k.box(2.9, 0.75, 0.08, D, cx, 0.55, -0.72); k.box(2.9, 0.12, 0.08, D, cx, 1.52, -0.72);
  [s * 0.06, s * 2.05].forEach((x) => { k.box(0.1, 0.72, 0.08, M, x, 1.26, 0.6); k.box(0.1, 0.7, 0.08, D, x, 1.25, -0.72); }); k.box(0.22, 0.04, 0.03, 0xc8ced2, s * 0.32, 0.78, 0.67); [s * 0.35, s * 1.95].forEach((x) => { k.cyl(0.3, 0.3, 0.12, 0x22262b, x, 0.3, 0.64, undefined, 28).rotation.x = PI / 2; k.cyl(0.17, 0.17, 0.13, 0xb8c0c4, x, 0.3, 0.645, undefined, 20).rotation.x = PI / 2; });
  const S = std(0x6b5a4a), old = k.seat; k.seat = (x, z) => { if (x * s < 0) return old && old(x, z); k.box(0.5, 0.16, 0.5, S, x, 0.42, z); k.mesh(capsule(0.22, 0.34, 16), S, x, 0.85, z - 0.27).scale.z = 0.4; };
}
async function split(k, v = 'home|office') {
  k.seat = () => {}; const [a, b] = v.split('|'), box = (kind, s) => {
    const cx = s * 1.5, out = /street|snow|rain|campus/.test(kind), Z = -1.7;
    if (/car/.test(kind)) return carSide(k, cx, s, /snow/.test(kind));
    if (/class/.test(kind)) { const wall = std(0xf3f3ef); k.box(3.0, 3, 0.1, wall, cx, 1.5, Z - 0.05); k.box(3.0, 1.0, 0.02, 0x3f62b0, cx, 0.5, Z + 0.02); k.box(3.0, 0.05, 0.03, 0xffffff, cx, 1.02, Z + 0.03); k.box(1.3, 0.9, 0.04, 0xb4bac0, cx + s * 0.05, 1.7, Z + 0.03); k.box(1.22, 0.82, 0.01, 0xfdfefe, cx + s * 0.05, 1.7, Z + 0.055); const f = k.mesh(new T.PlaneGeometry(3.0, 5), 0xcfcdc6, cx, 0, 0.7); f.rotation.x = -PI / 2; k.desk(cx + s * 0.55, -1.0); return; }
    if (out) {
      const grey = /snow|rain/.test(kind); k.pic(3.0, 3.6, paint(512, 614, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); (grey ? ['#aebbc6', '#e6ebee'] : ['#8cc6ec', '#eef7fb']).forEach((q, i) => c.addColorStop(i, q)); g.fillStyle = c; g.fillRect(0, 0, w, h); g.filter = 'blur(1.5px)'; for (let i = 0; i < 5; i++) { g.fillStyle = ['#d9b8a0', '#c3d2dd', '#e6cfae'][i % 3]; const y = 170 + ((i * 83) % 120); g.fillRect(i * 110 - 10, y, 98, h); g.fillStyle = 'rgba(255,255,255,.65)'; for (let q = 0; q < 9; q++) for (let x = 0; x < 3; x++) g.fillRect(i * 110 + 4 + x * 27, y + 18 + q * 38, 15, 22); if (/snow/.test(kind)) { g.fillStyle = '#fff'; g.fillRect(i * 110 - 14, y - 9, 106, 16); } } }), cx, 1.7, Z);
      const f = k.mesh(new T.PlaneGeometry(3.0, 5), /snow/.test(kind) ? 0xeef3f5 : 0xcfc6b4, cx, 0, 0.7); f.rotation.x = -PI / 2; k.tree(s * 1.7, Z + 0.45, 2.7, /snow/.test(kind) ? 0xe8eef0 : 0x6fa653, 3 + s);
    } else {
      const O = kind === 'office', wall = std(O ? 0xdfe6ea : s < 0 ? 0xf0dcae : 0xe3d3d0); k.box(3.0, 3, 0.1, wall, cx, 1.5, Z - 0.05); const f = k.mesh(new T.PlaneGeometry(3.0, 5), O ? 0x9aa7ae : 0xc09062, cx, 0, 0.7); f.rotation.x = -PI / 2; k.box(0.1, 3, 4, wall, cx + s * 1.5, 1.5, 0.3).castShadow = false;
      k.box(0.95, 1.15, 0.05, 0xfaf7f0, s * 1.62, 1.65, Z + 0.02); k.pic(0.86, 1.05, /white/.test(kind) ? snowView() : /wet/.test(kind) ? wetView() : outside(), s * 1.62, 1.65, Z + 0.05); k.box(0.03, 1.05, 0.03, 0xfaf7f0, s * 1.62, 1.65, Z + 0.06);
      if (O) { k.table(1.1, 0.5, 0.74, 0xd9c3a0, s * 1.6, Z + 0.45); computer(k, s * 1.55, Z + 0.4); }
      else if (/bed/.test(kind)) { const X = s * 0.85; k.box(1.5, 1.0, 0.08, 0x9a6a42, X, 0.55, Z + 0.1); k.box(1.4, 0.3, 1.9, 0xffffff, X, 0.31, Z + 1.05); k.box(1.44, 0.08, 1.35, 0xe8d4c4, X, 0.45, Z + 1.32); [-0.33, 0.33].forEach((d) => { const o = k.mesh(capsule(0.12, 0.32, 14), 0xffffff, X + d, 0.56, Z + 0.34); o.rotation.z = PI / 2; o.scale.x = 0.6; }); k.cyl(0.2, 0.2, 0.42, 0xf2c14e, s * 1.82, 0.21, Z + 1.0); k.dish(s * 1.85, 0.42, Z + 1.05, 'cup'); k.cyl(0.012, 0.012, 0.24, 0xe8a0a8, s * 1.78, 0.54, Z + 0.95, undefined, 8); k.cyl(0.06, 0.11, 0.13, new T.MeshBasicMaterial({ color: 0xffe0c0 }), s * 1.78, 0.72, Z + 0.95); }
      else if (/couch/.test(kind)) { const F = std(0xa9bcb4), X = s * 0.85, z = -0.1; k.box(1.1, 0.36, 0.7, F, X, 0.25, z); k.mesh(capsule(0.2, 0.62, 18), F, X, 0.68, z - 0.3).rotation.z = PI / 2; [-1, 1].forEach((q) => { const o = k.mesh(capsule(0.1, 0.46, 14), F, X + q * 0.55, 0.52, z); o.rotation.x = PI / 2; k.box(0.18, 0.45, 0.66, F, X + q * 0.55, 0.26, z); }); k.shelf(s * 0.48, 0.7, 1.7, 4, (x, w, y, h, z0, r) => k.books(x, w, y, h, z0, r), 5 + s, Z + 0.18); }
      else k.shelf(s * 0.48, 0.7, 1.7, 4, (x, w, y, h, z, r) => k.books(x, w, y, h, z, r), 5 + s, Z + 0.18);
    }
  };
  k.Z = -1.7; box(a, -1); box(b, 1); k.box(0.05, 3.4, 3.4, new T.MeshBasicMaterial({ color: 0xffffff }), 0, 1.7, 0).castShadow = false; k.scene.background = new T.Color(0xf6efe2);
  if (/snow/.test(v)) { /* tuyết chỉ rơi phía ngoài trời */ const o = k.fall('snow'), s = /snow/.test(a) ? -1 : 1; o.scale.x = 0.32; o.position.x = s * 1.55; o.scale.z = 0.4; }
  if (/rain/.test(v)) { const o = k.fall('rain'), s = /rain/.test(a) ? -1 : 1; o.scale.x = 0.32; o.position.x = s * 1.55; o.scale.z = 0.4; }
  k.light(); return k.places(V(-1.5, 1.6, -1.6));
}

const ROOMS = { home, classroom, library, office, hospital, restaurant, cafe, shop, hall, vehicle, out: outdoor, phone: split, walk: SETS.path, yard: SETS.yard, kitchen: SETS.kitchen, elevator: SETS.elevator, corridor: SETS.corridor, gym: SETS.gym, bedroom: SETS.bedroom, cinema: SETS.cinema, lobby: SETS.lobby, meeting: SETS.meeting };
/* spec: "tên:biến thể"; seats: chỗ ngồi [[x, z, yaw]]; table: món trên bàn;
   sofa: cả nhóm ngồi chung một ghế sofa; desk: mỗi người một bàn học, 'one' = chung một bàn */
export async function buildRoom(scene, base, ver, spec, { seats = [], table = '', bags = [], sofa = 0, desk = 0 } = {}) {
  let [name, v] = spec.split(':'); if (sofa && name === 'home') v = `${v || ''} couch`;
  if (name === 'apartment') return { tick: [], ...(await apartment(scene, base, ver)) };
  const k = new Kit(scene, base, ver); k.sofa = sofa; const at = await ROOMS[name](k, v), L = table ? table.split(' ') : [], white = /hospital|office/.test(name), yard = name === 'yard', food = name === 'restaurant';
  if (sofa && seats.length) {
    settee(k, seats.map((q) => q[0]), seats[0][1] - 0.13, name === 'home' && /fest/.test(v) ? 0xb8584a : 0x8fa79c); k.box(1.05, 0.04, 0.46, 0xa8713f, 0, 0.36, 0.98); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => k.box(0.04, 0.35, 0.04, 0x8a5a34, a * 0.48, 0.175, 0.98 + b * 0.19));
    L.forEach((d, i) => k.dish((i - (L.length - 1) / 2) * 0.28, 0.38, 0.98 + (i % 2 ? 0.06 : -0.04), d)); return at;
  }
  seats.forEach(([x, z, y]) => { const q = 0.03; if (k.seat) k.seat(x, z - 0.02); else k.chair(x - Math.sin(y) * q, z - Math.cos(y) * q, y, yard ? 0x2c3036 : desk || white ? 0x5a6066 : food ? 0x7d4a2a : 0xa8713f, yard ? 0x3a4048 : desk ? 0x3f62b0 : white ? 0x55687a : food ? 0xa8443a : 0xd9b98c); });
  if (desk === 'one') k.desk(seats.reduce((a, q) => a + q[0], 0) / seats.length, seats[0][1] + 0.5, 0, 1.4, L[0] || 'book');
  else if (desk) seats.forEach(([x, z, y]) => k.desk(x + Math.sin(y) * 0.5, z + Math.cos(y) * 0.5, y, 0.68, L[0] || 'book'));
  else if (table) {
    const w = seats.length > 2 ? 1.25 : 0.86, z = 0.36;
    if (yard) { k.cyl(0.4, 0.4, 0.03, 0x33383e, 0, 0.73, z, undefined, 36); k.cyl(0.025, 0.025, 0.7, 0x33383e, 0, 0.37, z); k.cyl(0.2, 0.24, 0.03, 0x33383e, 0, 0.02, z); } else k.table(w, 0.72, 0.74, white ? 0xf2f0ea : food ? 0x8a5430 : 0xb07a48, 0, z, food ? 0xf6efe0 : null, white ? 1 : 0);
    L.forEach((d, i) => {
      if (d === 'laptop' || d === 'book' || d === 'paper') { const s = seats[0], x = s ? s[0] + Math.sin(s[2]) * 0.52 : 0; k.dish(x + (d === 'laptop' ? 0 : 0.1), 0.742, z + (d === 'laptop' ? 0 : 0.12), d, s ? s[2] + PI : 0); return; }
      if (d === 'vase') { k.cyl(0.035, 0.05, 0.13, 0xf4f1ea, 0, 0.81, z); for (let q = 0; q < 9; q++) k.ball(0.028, q % 3 ? 0xffffff : 0xf2d6dc, Math.cos(q * 2.4) * 0.05, 0.94 + (q % 3) * 0.03, z + Math.sin(q * 2.4) * 0.05, undefined, 8); return; }
      const a = (i / L.length) * PI * 2 + 0.6, r = L.length > 1 ? 1 : 0; k.dish(Math.cos(a) * r * (w * 0.5 - 0.17), 0.742, z + Math.sin(a) * r * 0.2, d);
    });
  }
  bags.forEach(([x, z, c]) => luggage(k, x, z, c, x * 0.4));
  return at;
}
/* Sofa phía trước cho nhân vật ngồi, rộng theo số người */
function settee(k, xs, z, color) {
  const g = new T.Group(); g.position.set(0, 0, z); k.g.add(g); const F = std(color, { roughness: 0.95 }), a = Math.min(...xs) - 0.36, b = Math.max(...xs) + 0.36, w = b - a, m = (a + b) / 2;
  k.box(w, 0.28, 0.72, F, m, 0.24, 0, g); const n = Math.max(2, xs.length); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * w) / n, c = k.mesh(capsule(0.055, w / n - 0.13, 14), F, x, 0.41, 0.06, g); c.rotation.z = PI / 2; c.scale.set(1, 1, 5.6); const q = k.mesh(capsule(0.17, w / n - 0.34, 18), F, x, 0.7, -0.29, g); q.rotation.z = PI / 2; q.scale.set(1.35, 1, 0.62); }
  [[a - 0.09, -1], [b + 0.09, 1]].forEach(([x]) => { const o = k.mesh(capsule(0.1, 0.5, 16), F, x, 0.56, -0.03, g); o.rotation.x = PI / 2; k.box(0.18, 0.46, 0.7, F, x, 0.32, -0.02, g); [-0.27, 0.27].forEach((d) => k.cyl(0.02, 0.014, 0.1, 0x6f4a2c, x, 0.05, d, g, 8)); });
  [[a + 0.03, 0xe0a24e], [b - 0.03, 0xd9785a]].forEach(([x, c], i) => { const o = k.ball(0.16, std(c, { roughness: 0.95 }), x, 0.6, -0.1, g); o.scale.set(0.9, 1, 0.4); o.rotation.set(-0.3, i ? -0.5 : 0.5, 0); });
}
