/* Đạo cụ cầm tay. flat: nằm theo lòng bàn tay; còn lại luôn đứng thẳng. */
import * as T from '../assets/vendor/three-games.min.js';
import { capsule, paint, std } from './apartment.js';

const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m.isMaterial ? m : std(m)); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
const box = (g, w, h, d, m, x, y, z) => add(g, new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (g, a, b, h, m, x, y, z, n = 18) => add(g, new T.CylinderGeometry(a, b, h, n), m, x, y, z);
const ball = (g, r, m, x, y, z) => add(g, new T.SphereGeometry(r, 14, 10), m, x, y, z);
const MAKE = {
  phone(g) { box(g, 0.07, 0.145, 0.009, std(0x1b1d22, { roughness: 0.3 })); const s = box(g, 0.063, 0.132, 0.001, new T.MeshBasicMaterial({ color: 0xbfe0f5 }), 0, 0, 0.005); s.castShadow = false; return 'flat'; },
  photo(g) { box(g, 0.15, 0.11, 0.004, 0xffffff); box(g, 0.135, 0.095, 0.001, 0x8fc0d8, 0, 0, 0.003); box(g, 0.135, 0.04, 0.001, 0x86b06a, 0, -0.027, 0.0035); [-0.025, 0.02].forEach((x) => { ball(g, 0.012, 0xe8b890, x, 0.008, 0.004).scale.z = 0.2; box(g, 0.026, 0.03, 0.001, x < 0 ? 0xd8563c : 0x3f6d8c, x, -0.018, 0.0042); }); return 'flat'; },
  book(g, c = 0x3f6d8c) { box(g, 0.16, 0.225, 0.026, 0xf6f1e4); box(g, 0.166, 0.232, 0.004, c, 0, 0, 0.015); box(g, 0.166, 0.232, 0.004, c, 0, 0, -0.015); box(g, 0.09, 0.03, 0.001, 0xffe8bd, 0, 0.05, 0.0175); return 'flat'; },
  paper(g) { box(g, 0.19, 0.265, 0.004, 0xffffff); for (let i = 0; i < 7; i++) box(g, 0.13 - (i % 3) * 0.02, 0.006, 0.001, 0x9aa4ac, -0.01, 0.09 - i * 0.026, 0.0025); return 'flat'; },
  menu(g) { box(g, 0.2, 0.28, 0.012, 0x8a2a1e); box(g, 0.17, 0.25, 0.001, 0xfff4dc, 0, 0, 0.0065); for (let i = 0; i < 6; i++) box(g, 0.12, 0.008, 0.001, 0x9a6a4a, 0, 0.08 - i * 0.032, 0.0072); return 'flat'; },
  card(g) { box(g, 0.086, 0.054, 0.003, 0x3f86c0); box(g, 0.02, 0.024, 0.001, 0xffffff, -0.024, 0, 0.002); return 'flat'; },
  cup(g) { cyl(g, 0.04, 0.031, 0.095, 0xffffff, 0, 0.045); cyl(g, 0.034, 0.034, 0.004, 0x8a5430, 0, 0.088); },
  milktea(g) { cyl(g, 0.043, 0.034, 0.12, std(0xe3b98c, { roughness: 0.3 }), 0, 0.055); cyl(g, 0.045, 0.045, 0.012, 0xffffff, 0, 0.12); cyl(g, 0.006, 0.006, 0.1, 0xd8563c, 0.01, 0.165, 0, 8); for (let i = 0; i < 9; i++) ball(g, 0.007, 0x33201a, Math.cos(i * 2.4) * 0.033, 0.01 + (i % 3) * 0.009, Math.sin(i * 2.4) * 0.033); },
  gift(g, c = 0xd8433c) { box(g, 0.2, 0.13, 0.15, c, 0, 0.075); box(g, 0.206, 0.026, 0.156, 0xffd36a, 0, 0.075); box(g, 0.026, 0.136, 0.156, 0xffd36a, 0, 0.075); [-1, 1].forEach((s) => { const o = add(g, new T.TorusGeometry(0.028, 0.008, 8, 18), 0xffd36a, s * 0.027, 0.158); o.rotation.z = s * 0.5; o.scale.y = 0.75; }); },
  flowers(g) { add(g, new T.ConeGeometry(0.1, 0.24, 16, 1, true), std(0xf6e6ea, { side: T.DoubleSide }), 0, 0.09).rotation.x = Math.PI; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.027 * Math.sqrt(i), c = [0xd8323c, 0xf2a0b4, 0xe8566a][i % 3]; for (let j = 0; j < 6; j++) { const q = ball(g, 0.013, c, Math.cos(a) * r + Math.cos(j * 1.05) * 0.012, 0.232 - r * 0.35 + (j % 2) * 0.005, Math.sin(a) * r + Math.sin(j * 1.05) * 0.012); q.scale.y = 1.25; } ball(g, 0.008, 0xf7d36a, Math.cos(a) * r, 0.25 - r * 0.35, Math.sin(a) * r); } for (let i = 0; i < 6; i++) ball(g, 0.026, 0x5f9a4c, Math.cos(i) * 0.09, 0.2, Math.sin(i) * 0.09); },
  apple(g) { ball(g, 0.042, 0xd8323c, 0, 0.035); cyl(g, 0.003, 0.003, 0.025, 0x5a3a22, 0, 0.082, 0, 6); },
  bag(g, c = 0xe8b04a) { box(g, 0.24, 0.27, 0.1, c, 0, -0.2); box(g, 0.1, 0.05, 0.001, 0xffffff, 0, -0.18, 0.051); [-1, 1].forEach((s) => { const o = add(g, new T.TorusGeometry(0.05, 0.005, 6, 16, Math.PI), 0x6a4a2a, 0, -0.065, s * 0.035); o.scale.y = 1.3; }); },
  groceries(g) { MAKE.bag(g, 0xf4f1e6); [0x5f9a4c, 0x7fb84f, 0xd8323c].forEach((c, i) => ball(g, 0.045, c, -0.06 + i * 0.06, -0.06)); },
  satchel(g) { MAKE.bag(g, 0x26282d); },
  schoolbag(g) { add(g, capsule(0.11, 0.12, 14), 0x4f8a4a, 0, -0.2).scale.z = 0.7; box(g, 0.16, 0.12, 0.05, 0x3f7a3c, 0, -0.25, 0.08); },
  trousers(g, c = 0xf4f1ea) { box(g, 0.2, 0.07, 0.03, c, 0, -0.03); [-0.053, 0.053].forEach((x) => box(g, 0.092, 0.42, 0.028, c, x, -0.26)); },
  black_trousers(g) { MAKE.trousers(g, 0x2a2d33); }, red_trousers(g) { MAKE.trousers(g, 0xc8382e); },
  sweater(g, c = 0xb8706a) { box(g, 0.32, 0.36, 0.05, c, 0, -0.2); [-1, 1].forEach((s) => { box(g, 0.1, 0.34, 0.045, c, s * 0.2, -0.19).rotation.z = s * 0.28; }); }, dress(g) { box(g, 0.24, 0.2, 0.04, 0xe8c26a, 0, -0.1); const o = cyl(g, 0.12, 0.2, 0.32, 0xe8c26a, 0, -0.35); o.scale.z = 0.35; },
  shoe(g) { const o = ball(g, 0.055, 0xffffff, 0, 0.05, 0.03); o.scale.set(0.75, 0.75, 1.9); box(g, 0.085, 0.02, 0.24, 0xd8323c, 0, 0.01, 0.02); },
  watch(g) { box(g, 0.13, 0.05, 0.13, 0x33262a, 0, 0.02); const o = cyl(g, 0.026, 0.026, 0.01, 0xffffff, 0, 0.055, 0, 24); o.rotation.x = 0.4; add(g, new T.TorusGeometry(0.027, 0.004, 8, 24), 0xe0b04e, 0, 0.056).rotation.x = Math.PI / 2 + 0.4; },
  pens(g) { box(g, 0.22, 0.03, 0.14, 0xf0e2c8, 0, 0.02); [0xd8323c, 0xf0a732, 0x4f8a4a, 0x3f6d8c, 0x7a3f86].forEach((c, i) => { const o = cyl(g, 0.006, 0.006, 0.12, c, -0.08 + i * 0.04, 0.042, 0, 8); o.rotation.x = Math.PI / 2; }); },
  racket(g) { const o = add(g, new T.TorusGeometry(0.105, 0.007, 8, 28), 0xd8323c, 0, 0.42); o.scale.y = 1.2; cyl(g, 0.005, 0.005, 0.24, 0x8a979c, 0, 0.18, 0, 8); cyl(g, 0.014, 0.014, 0.15, 0x26282b, 0, 0, 0, 10); const n = add(g, new T.CircleGeometry(0.105, 24), std(0xffffff, { transparent: true, opacity: 0.35, side: T.DoubleSide }), 0, 0.42); n.scale.y = 1.2; n.castShadow = false; g.children.forEach((q) => { q.position.y *= -1; }); },
  ball(g) { ball(g, 0.12, 0xd87a32, 0, 0.1); [0, Math.PI / 2].forEach((r) => { add(g, new T.TorusGeometry(0.1205, 0.0025, 6, 32), 0x33201a, 0, 0.1).rotation.y = r; }); },
  camera(g) { box(g, 0.13, 0.08, 0.045, 0x26282b, 0, 0.04); const o = cyl(g, 0.03, 0.033, 0.05, 0x3a3d42, 0, 0.038, 0.045); o.rotation.x = Math.PI / 2; box(g, 0.04, 0.02, 0.03, 0x26282b, 0, 0.088); },
  plate(g) { cyl(g, 0.12, 0.08, 0.018, 0xffffff, 0, 0.02); [0xd8323c, 0xf0a732, 0x7fb447, 0xd8323c, 0xf0a732].forEach((c, i) => ball(g, 0.028, c, Math.cos(i * 1.26) * 0.05, 0.045, Math.sin(i * 1.26) * 0.05)); },
  umbrella(g) { cyl(g, 0.006, 0.006, 0.85, 0x55585c, 0, 0.36, 0, 8); const o = add(g, new T.SphereGeometry(0.55, 24, 8, 0, 6.3, 0, 1.05), std(0xd8563c, { side: T.DoubleSide }), 0, 0.29); o.scale.y = 1; },
};
export function makeProp(name) { const g = new T.Group(); g.flat = MAKE[name](g) === 'flat'; g.name = name; return g; }
export const POSE_OF = { phone: 'read', photo: 'read', book: 'read', paper: 'read', menu: 'read', card: 'read', bag: 'bag', groceries: 'bag', satchel: 'bag', schoolbag: 'bag', trousers: 'show', black_trousers: 'show', red_trousers: 'show', sweater: 'show', dress: 'show', racket: 'bag', umbrella: 'umbrella' };

/* Khoá kéo giữa thân áo */
let zip; const zipper = () => { if (!zip) { zip = paint(512, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 64); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(243, 0, 26, 64); g.fillStyle = '#4a4d52'; g.fillRect(253, 0, 6, 64); g.fillStyle = '#d8dadd'; for (let y = 0; y < 64; y += 8) g.fillRect(254, y, 4, 4); }); zip.wrapT = T.RepeatWrapping; zip.repeat.y = 6; } return zip; };
/* Áo khoác phao: lấy chính lưới thân người, phồng ra ngoài rồi may lại thành áo nên cử động theo khung xương */
export function putCoat(person, color) {
  const col = new T.Color(color), v = new T.Vector3(), n = new T.Vector3();
  person.root.updateMatrixWorld(true); const hip = person.b.Pelvis.getWorldPosition(new T.Vector3()).y, neck = person.b.Neck.getWorldPosition(new T.Vector3()).y, bodies = []; person.root.traverse((o) => { if (o.isSkinnedMesh && o.material.name === 'body') bodies.push(o); });
  bodies.forEach((o) => {
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, J = g.attributes.skinIndex, W = g.attributes.skinWeight, c = P.count, names = o.skeleton.bones.map((b) => b.name), pos = new Float32Array(c * 3), uv = new Float32Array(c * 2), rgb = new Float32Array(c * 3), keep = new Uint8Array(c), world = [];
    for (let i = 0; i < c; i++) world.push(o.getVertexPosition(i, new T.Vector3()).applyMatrix4(o.matrixWorld));
    // tỉ lệ giữa toạ độ lưới và mét
    const a0 = new T.Vector3().fromBufferAttribute(P, 0); let far = 1, d = 0; for (let i = 1; i < c; i += 7) { const q = v.fromBufferAttribute(P, i).distanceTo(a0); if (q > d) { d = q; far = i; } } const unit = d / Math.max(0.01, world[0].distanceTo(world[far]));
    for (let i = 0; i < c; i++) {
      let best = 0, bone = ''; for (const k of ['X', 'Y', 'Z', 'W']) { const w = W[`get${k}`](i); if (w > best) { best = w; bone = names[J[`get${k}`](i)]; } }
      const w = world[i]; uv[i * 2] = 0.5 + (w.x - person.root.position.x) / 0.8; uv[i * 2 + 1] = w.y / 0.8; const arm = /UpperArm|Forearm|ForeTwist|UpArmTwist/.test(bone), body = /Spine|Clavicle|Pelvis/.test(bone) || (/Neck/.test(bone) && w.y < neck + 0.035), leg = /Thigh/.test(bone) && w.y > hip - 0.1;
      keep[i] = arm || body || leg ? 1 : 0; const u = arm ? Math.abs(w.x) * 0.75 + w.y * 0.6 : w.y, q = Math.abs(Math.sin(u * 34)), puff = (leg ? 0.03 : arm ? 0.015 : 0.018) + q * 0.009;
      v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i).normalize(); v.addScaledVector(n, puff * unit); v.toArray(pos, i * 3); const s = 0.8 + q * 0.22; rgb.set([col.r * s, col.g * s, col.b * s], i * 3);
    }
    const idx = g.index, F = []; for (let i = 0; i < idx.count; i += 3) { const t = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)]; if (keep[t[0]] && keep[t[1]] && keep[t[2]]) F.push(...t); }
    const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(pos, 3)); h.setAttribute('normal', N); h.setAttribute('skinIndex', J); h.setAttribute('skinWeight', W); h.setAttribute('color', new T.BufferAttribute(rgb, 3)); h.setAttribute('uv', new T.BufferAttribute(uv, 2)); h.setIndex(F);
    const m = new o.constructor(h, new T.MeshStandardMaterial({ vertexColors: true, map: zipper(), roughness: 0.82, side: T.DoubleSide })); m.name = 'coat'; m.bind(o.skeleton, o.bindMatrix); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; o.parent.add(m); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale);
  });
}
/* Đồ mặc thêm, gắn vào ngực: gốc ở giữa hai vai, +z là phía trước. r: nửa bề rộng vai */
export function makeWear(name, coat) {
  const g = new T.Group();
  if (name === 'pack') { const c = 0x4a6a58; add(g, capsule(0.14, 0.2, 16), c, 0, -0.14, -0.2).scale.z = 0.72; box(g, 0.2, 0.15, 0.07, 0x3a5546, 0, -0.24, -0.29); [-1, 1].forEach((s) => { const P = [new T.Vector3(s * 0.1, 0.0, -0.14), new T.Vector3(s * 0.105, 0.085, -0.02), new T.Vector3(s * 0.115, 0.0, 0.1), new T.Vector3(s * 0.125, -0.16, 0.135), new T.Vector3(s * 0.15, -0.3, 0.07), new T.Vector3(s * 0.12, -0.34, -0.12)], n = 26, at = (u) => { const f = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), w = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return new T.Vector3(...['x', 'y', 'z'].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * w + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * w * w + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * w * w * w))); }; for (let i = 0; i < n; i++) { const A = at(i / n), B = at((i + 1) / n), q = B.clone().sub(A), o = box(g, 0.036, q.length() + 0.006, 0.012, 0x33483c); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.normalize()); } }); return g; }
  const m = std({ scarf: 0xb98a5a, scarf_grey: 0x7d8894, scarf_red: 0xb8442e }[name], { roughness: 1 });
  (coat ? [[0.05, 0.098, 0.042], [0.082, 0.085, 0.037]] : [[0.045, 0.082, 0.038], [0.075, 0.074, 0.034]]).forEach(([y, a, b], i) => { const o = add(g, new T.TorusGeometry(a, b, 12, 30), m, 0, y, 0.012); o.rotation.x = Math.PI / 2 + (i ? 0.1 : 0.22); o.scale.y = 1.08; });
  const e = box(g, 0.085, coat ? 0.24 : 0.36, 0.025, m, 0.045, coat ? -0.07 : -0.13, coat ? 0.178 : 0.135); e.rotation.set(-0.14, 0, 0.05); for (let i = 0; i < 6; i++) box(g, 0.008, 0.045, 0.01, m, 0.024 + i * 0.013, coat ? -0.205 : -0.325, coat ? 0.197 : 0.163);
  
  return g;
}
