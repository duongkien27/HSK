/* Cảnh đi đường của game Du lịch Trung Quốc: tàu cao tốc chạy trên cầu cạn, hoặc máy bay bay trên biển mây.
   Phương tiện đứng yên, cảnh vật trôi ngược lại và lặp vòng. */
import * as T from '../assets/vendor/three-games.min.js';
import { kit, sky } from './china.js';
import { lambert } from './shell.js';
import { at, ball, box, cone, cyl } from './vietnam.js';

const PI = Math.PI;
const noise = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

/* Thân tròn kéo dài theo trục x: rings = [x, nửa rộng, nửa cao, tâm y] */
function loft(rings, n = 26, square = 2.6) {
  const P = [], I = [], sg = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / square);
  rings.forEach(([x, w, h, y]) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; P.push(x, y + sg(Math.sin(a)) * h, sg(Math.cos(a)) * w); } });
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

function train() {
  const g = new T.Group(), k = kit(), white = lambert(0xf7f8fa, { side: T.DoubleSide }), blue = lambert(0x1f64b5), red = lambert(0xd8342b), glass = lambert(0x1c2734), grey = lambert(0x59616b), L = 11;
  for (let c = 0; c < 5; c++) {
    const x = -c * (L + 0.5);
    if (c) k.put(white, loft([[x - L / 2, 1.5, 1.62, 2.5], [x + L / 2, 1.5, 1.62, 2.5]], 26, 4));
    else k.put(white, loft([[x - L / 2, 1.5, 1.62, 2.5], [x + 1.2, 1.5, 1.62, 2.5], [x + 3.2, 1.46, 1.5, 2.38], [x + 5, 1.34, 1.22, 2.1], [x + 6.6, 1.1, 0.86, 1.78], [x + 7.8, 0.72, 0.5, 1.48], [x + 8.4, 0.3, 0.2, 1.32], [x + 8.5, 0.02, 0.02, 1.3]], 26, 3));
    const from = c ? x - L / 2 + 0.5 : x - L / 2 + 0.5, to = c ? x + L / 2 - 0.5 : x + 1.4, m = (from + to) / 2, w = to - from;
    [-1, 1].forEach((s) => {
      k.put(glass, box(w, 0.72, 0.08, m, 2.9, s * 1.48)); for (let i = 1; i < Math.round(w / 1.3); i++) k.put(white, box(0.2, 0.74, 0.1, from + i * w / Math.round(w / 1.3), 2.9, s * 1.49));
      k.put(blue, box(w + 0.9, 0.2, 0.08, m, 2.2, s * 1.5)); k.put(red, box(w + 0.9, 0.09, 0.08, m, 1.98, s * 1.5));
    });
    k.put(grey, box(L - 1.4, 0.5, 2.3, x - (c ? 0 : 0.6), 0.82, 0), box(1.6, 0.3, 1.4, x - 2, 4.15, 0)); if (c) k.put(grey, box(0.7, 2.6, 2.3, x + L / 2 + 0.25, 2.4, 0));
    [-3.6, 3].forEach((o) => [-1, 1].forEach((s) => [-0.6, 0.6].forEach((e) => k.put(grey, at(new T.CylinderGeometry(0.42, 0.42, 0.2, 12), x + o + e, 0.62, s * 0.9, PI / 2)))));
  }
  k.put(glass, loft([[2.6, 1.0, 0.55, 3.42], [3.6, 1.06, 0.62, 3.13], [4.7, 0.98, 0.55, 2.76], [5.5, 0.6, 0.3, 2.62]], 18, 2.4)); k.put(lambert(0xfff3c4, { emissive: 0x8a7a40 }), ...[-1, 1].map((s) => at(new T.SphereGeometry(0.2, 8, 6).scale(1.6, 0.6, 0.8), 6.95, 1.95, s * 0.72)));
  k.build(g); return g;
}

function plane() {
  const g = new T.Group(), k = kit(), white = lambert(0xf9fafb, { side: T.DoubleSide }), red = lambert(0xd8342b, { side: T.DoubleSide }), gold = lambert(0xffc83d), glass = lambert(0x24303d), grey = lambert(0xaab4bd);
  k.put(white, loft([[-9.6, 0.05, 0.05, 0.95], [-8.4, 0.42, 0.5, 0.75], [-5.4, 1.12, 1.18, 0.22], [-3, 1.35, 1.35, 0], [5, 1.35, 1.35, 0], [7, 1.2, 1.18, -0.05], [8.3, 0.82, 0.76, -0.2], [9, 0.36, 0.32, -0.3], [9.15, 0.03, 0.03, -0.3]], 26, 2));
  const wing = (pts, th, m, set) => { const s = new T.Shape(); pts.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, b)); const q = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); set(q); k.put(m, q); };
  [-1, 1].forEach((s) => {
    wing([[2.6, 0], [-1.6, 0], [-4.6, 9.4], [-3, 9.4]], 0.2, white, (q) => { q.rotateX(s > 0 ? PI / 2 : -PI / 2); q.rotateX(-s * 0.09); q.translate(0, -0.45, s * 0.8); });
    wing([[-7, 0], [-8.7, 0], [-10, 3.4], [-9.1, 3.4]], 0.14, white, (q) => { q.rotateX(s > 0 ? PI / 2 : -PI / 2); q.translate(0, 0.85, s * 0.2); });
    k.put(grey, loft([[-0.7, 0.42, 0.42, -1.25], [0.6, 0.6, 0.6, -1.25], [2.1, 0.62, 0.62, -1.25], [2.4, 0.52, 0.52, -1.25]], 16, 2).translate(0, 0, s * 3.3)); k.put(red, at(new T.TorusGeometry(0.56, 0.09, 6, 18), 2.35, -1.25, s * 3.3, 0, PI / 2)); k.put(glass, at(new T.CircleGeometry(0.52, 16), 2.36, -1.25, s * 3.3, 0, PI / 2)); k.put(red, box(1.5, 0.9, 0.08, -3.9, 0.75, s * 10.2));
    for (let i = 0; i < 17; i++) k.put(glass, ball(0.15, 1.25, -4.2 + i * 0.58, 0.32, s * (i < 2 ? 1.18 : 1.27)));
    k.put(red, box(9.5, 0.13, 0.06, 0.4, -0.16, s * 1.345));
  });
  wing([[-6.2, 1], [-9.3, 1], [-10.4, 4.6], [-8.9, 4.6]], 0.2, red, (q) => q.translate(0, 0, -0.1)); k.put(gold, at(new T.CylinderGeometry(0.52, 0.52, 0.26, 18), -8.9, 3.1, 0, PI / 2)); k.put(glass, loft([[7.15, 0.9, 0.3, 0.62], [7.9, 0.76, 0.24, 0.4], [8.2, 0.5, 0.1, 0.28]], 16, 2.4));
  k.build(g); return g;
}

export function rides(kind, calm) {
  const scene = new T.Scene(), fly = kind === 'plane', SPAN = 260; scene.fog = new T.Fog(fly ? 0xd5e9f5 : 0xe3ecdf, 60, 240); scene.add(sky(), new T.HemisphereLight(0xfff6e8, fly ? 0xbcd6ea : 0x9fb07c, 1.55));
  const sun = new T.DirectionalLight(0xffe9c8, 1.9); sun.position.set(18, 30, 24); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 26, bottom: -26, near: 1, far: 90 }); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.06; scene.add(sun);
  // Mỗi dải cảnh gồm hai bản nối nhau; far: dải ở xa trôi chậm hơn
  const strips = [], strip = (far, draw, shadow = false) => { const k = kit(), g = new T.Group(); draw(k); k.build(g, shadow); const h = new T.Group(), b = g.clone(); b.position.x = SPAN; h.add(g, b); scene.add(h); strips.push({ h, far }); };
  const V = fly ? plane() : train(); scene.add(V);
  if (fly) {
    scene.add(new T.Mesh(at(new T.PlaneGeometry(900, 700), 0, -24, -100, -PI / 2), new T.MeshBasicMaterial({ color: 0xcfe5f3 })));
    const c = lambert(0xffffff, { emissive: 0x8496a8 }), c2 = lambert(0xf3f8fc, { emissive: 0x8fa3b5 });
    strip(1, (k) => { for (let i = 0; i < 34; i++) { const x = noise(i, 1) * SPAN - SPAN / 2, z = -14 - noise(i, 2) * 46, y = -13 - noise(i, 3) * 3; for (let j = 0; j < 4; j++) k.put(i % 2 ? c : c2, at(new T.SphereGeometry(3 + noise(i, j + 4) * 3.4, 10, 7).scale(1.4, 0.62, 1), x + (j - 1.5) * 4.6, y + noise(j, i), z + noise(i, j) * 4)); } });
    strip(0.45, (k) => { for (let i = 0; i < 40; i++) { const x = noise(i, 11) * SPAN - SPAN / 2, z = -75 - noise(i, 12) * 80; for (let j = 0; j < 3; j++) k.put(c2, at(new T.SphereGeometry(8 + noise(i, j) * 8, 10, 6).scale(1.7, 0.5, 1), x + (j - 1) * 13, -19 + noise(j, i) * 4, z)); } });
    strip(1.7, (k) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) k.put(c, at(new T.SphereGeometry(1.4 + noise(i, j), 9, 6).scale(1.5, 0.55, 1), i * 52 - 120 + (j - 1) * 2.3, -7 - noise(i, 7) * 3, 11)); });
  } else {
    const grass = lambert(0x9cbf66), field = [0xc9cf62, 0x86b455, 0xe3c65b, 0x6fa552].map((v) => lambert(v)), con = lambert(0xe4e0d6), dark = lambert(0x8d9296), leaf = [0x5d9447, 0x79a84c, 0xe0a63a].map((v) => lambert(v)), trunk = lambert(0x6d4c3a), wallM = lambert(0xf6efe2), roof = lambert(0x4e5a61), hill = lambert(0x86ab74), hill2 = lambert(0xa9c4a6), water = lambert(0x8cc6dc);
    const land = new T.Mesh(at(new T.PlaneGeometry(700, 400), 0, -7, -120, -PI / 2), grass); land.receiveShadow = true; scene.add(land);
    const deck = new T.Group(), dk = kit(); dk.put(con, box(560, 0.8, 6.4, 0, -0.45, 0), box(560, 0.75, 0.25, 0, 0.3, -3.1), box(560, 0.45, 0.25, 0, 0.1, 3.1)); dk.put(dark, box(560, 0.14, 0.16, 0, 0.12, -0.9), box(560, 0.14, 0.16, 0, 0.12, 0.9)); dk.build(deck); scene.add(deck);
    strip(1, (k) => {
      for (let i = 0; i < 13; i++) { const x = i * 20 - 130; k.put(con, box(2.2, 6.2, 3.4, x, -3.9, 0), box(3.4, 0.9, 5.6, x, -1.2, 0)); k.put(dark, cyl(0.12, 0.15, 6.4, 6, x + 10, 3.2, -2.9), box(0.1, 0.1, 3, x + 10, 6, -1.5)); }
      for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) k.put(noise(i, j) > 0.86 ? water : field[Math.floor(noise(i, j + 5) * 4)], box(12.4, 0.12, 11, i * 13 - 123.5, -6.95, -13 - j * 12));
      for (let i = 0; i < 44; i++) { const x = noise(i, 21) * SPAN - SPAN / 2, z = -9 - noise(i, 22) * 44, s = 0.9 + noise(i, 23) * 0.8; k.put(trunk, cyl(0.16 * s, 0.24 * s, 2 * s, 6, x, -6 + s * 0.1, z)); k.put(leaf[Math.floor(noise(i, 24) * 3)], at(new T.IcosahedronGeometry(1.5 * s, 1), x, -6 + 2.4 * s, z), at(new T.IcosahedronGeometry(1.05 * s, 1), x + 0.8 * s, -6 + 1.8 * s, z + 0.4)); }
      for (let i = 0; i < 12; i++) { const x = i * 21.5 - 122 + noise(i, 31) * 9, z = -24 - noise(i, 32) * 22; k.put(wallM, box(5, 3, 4, x, -5.5, z)); k.put(roof, at(new T.ConeGeometry(4.1, 1.9, 4), x, -3.05, z, 0, PI / 4)); }
    }, true);
    const range = (z, top, wide, m, seed) => (k) => { for (let i = 0; i < 9; i++) { const g = new T.SphereGeometry(1, 16, 9); g.scale(wide, top * (0.6 + noise(i, seed) * 0.7), 18); k.put(m, g.translate(i * SPAN / 9 - SPAN / 2, -8, z + noise(i, seed + 1) * 12)); } };
    strip(0.35, range(-90, 17, 24, hill, 41)); strip(0.16, range(-140, 34, 30, hill2, 51));
  }
  const look = new T.Vector3();
  return {
    scene,
    update(dt, t, speed, camera, portrait) {
      strips.forEach((s) => { s.h.position.x -= speed * dt * (fly ? 34 : 46) * s.far; if (s.h.position.x < -SPAN) s.h.position.x += SPAN; });
      const sway = calm ? 0 : 1;
      if (fly) { V.position.y = Math.sin(t * 0.9) * 0.5 * sway; V.rotation.set(Math.sin(t * 0.7) * 0.06 * sway, 0, 0.05 + Math.sin(t * 0.9 + 1) * 0.02 * sway); } else V.position.y = Math.sin(t * 13) * 0.02 * sway;
      // Màn dọc: bản đồ chiếm nửa trên nên phương tiện nằm ở nửa dưới
      if (fly) { camera.position.set(portrait ? 15 : 9, portrait ? 9 : 7, portrait ? 27 : 24); look.set(portrait ? 0 : -4, portrait ? 6.4 : 0.6, 0); }
      else { camera.position.set(portrait ? 20 : 16, portrait ? 7.5 : 6, portrait ? 17 : 19); look.set(portrait ? 1 : -5, portrait ? 7.6 : 2.6, 0); }
      camera.lookAt(look);
    },
    dispose() { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (sun.shadow.map) sun.shadow.map.dispose(); },
  };
}
