/* Nhân vật chibi biết nói: lưới dựng ở chibi.js, ngoại hình ở looks.js.
   Mọi cử động dựng bằng code: tay chân dùng động học ngược (IK) tới các điểm đích. */
import * as T from '../assets/vendor/three-games.min.js';
import { Hand, HEAD, Limb, NECK, buildHead, buildHips, buildShoe, buildSkirt, buildTorso } from './chibi.js';
import { lookOf } from './looks.js';

const { clamp, lerp } = T.MathUtils;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const Qt = (axis, a) => new T.Quaternion().setFromAxisAngle(axis, a);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const X = V(1, 0, 0), UP = V(0, 1, 0), Z = V(0, 0, 1);
const SIZE = 1.12; // chibi cao ~1,6 m để vừa bàn ghế, quầy hàng
export const STRIDE = 0.74 * SIZE; // quãng đường của một chu kỳ hai bước (m)

/* Tư thế tay: p = vị trí bàn tay so với vai (đơn vị: chiều dài tay), f = hướng ngón,
   n = hướng lòng bàn tay, pole = hướng khuỷu. x dương là phía ngoài thân. */
// fold = độ gập thêm của [cái, trỏ, giữa, áp út, út]; osc = lắc bàn tay [x, y, nhịp].
const UPHAND = { p: [0.62, 0.2, 0.62], pole: [0.35, -1, 0], f: [0.05, 1, 0.1], n: [0, -0.05, 1], c: 0.05 };
export const POSES = {
  rest: { p: [0.4, -0.88, 0.1], pole: [0.5, 0, -1], f: [0.12, -1, 0.12], n: [-1, 0, -0.15], c: 0.42 },
  relaxed: { p: [0.0, -0.6, 0.52], pole: [0.9, -0.5, -0.5], f: [-0.85, -0.25, 0.35], n: [-0.2, 0.35, -0.9], c: 0.4 },
  invite: { p: [0.36, -0.42, 0.62], pole: [0.5, -1, -0.3], f: [0.5, 0.12, 0.85], n: [-0.2, 0.95, 0.1], c: 0.1 },
  open: { p: [0.28, -0.48, 0.52], pole: [0.6, -1, -0.3], f: [0.42, 0.2, 0.88], n: [-0.35, 0.9, 0.05], c: 0.16 },
  beat: { p: [0.2, -0.33, 0.64], pole: [0.6, -1, -0.2], f: [0.12, 0.42, 0.9], n: [-0.72, 0.65, 0.1], c: 0.26 },
  one: { ...UPHAND, fold: [0.75, 0, 1.5, 1.5, 1.5] }, two: { ...UPHAND, fold: [0.75, 0, 0, 1.5, 1.5] }, three: { ...UPHAND, fold: [0.75, 0, 0, 0, 1.5] },
  four: { ...UPHAND, fold: [0.9, 0, 0, 0, 0] }, five: { ...UPHAND, c: 0 },
  self: { p: [-0.2, -0.24, 0.56], pole: [1, -0.55, 0.1], f: [-0.95, 0.22, 0.05], n: [0.05, 0, -1], c: 0.14 },
  show: { p: [0.8, -0.02, 0.5], pole: [0.2, -1, -0.2], f: [0.75, 0.1, 0.55], n: [-0.2, 0.7, 0.6], c: 0.06 },
  wave: { p: [0.74, 0.42, 0.42], pole: [0.6, -1, -0.1], f: [0.08, 1, 0.12], n: [0, -0.1, 1], c: 0.06, osc: [0.14, 0, 11] },
  no: { p: [0.42, 0.12, 0.8], pole: [0.6, -1, 0], f: [0.02, 1, 0.12], n: [0, -0.1, 1], c: 0.05, osc: [0.09, 0, 9] },
  good: { p: [0.35, -0.12, 0.84], pole: [0.5, -1, 0], f: [-0.3, 0.12, 1], n: [-1, 0.05, -0.3], c: 0.1, fold: [-0.15, 1.45, 1.45, 1.45, 1.45] },
  big: { p: [0.78, 0.0, 0.55], pole: [0.6, -1, -0.2], f: [0.25, 0.35, 0.9], n: [-1, 0.1, 0.2], c: 0.12 },
  small: { p: [0.02, -0.28, 0.58], pole: [0.8, -1, -0.1], f: [-0.15, 0.3, 0.95], n: [-1, 0.1, 0], c: 0.12 },
  think: { p: [-0.2, 0.1, 0.84], pole: [0.75, -1, 0.1], f: [-0.45, 0.85, -0.15], n: [-0.35, 0.1, -1], c: 0.75 },
  head: { p: [0.3, 0.78, 0.5], pole: [1, -0.5, 0.35], f: [-0.7, 0.65, -0.1], n: [-0.45, -0.15, -1], c: 0.18 },
  ear: { p: [0.55, 0.62, 0.2], pole: [1, -0.6, 0.1], f: [-0.3, 0.9, -0.2], n: [-1, -0.1, 0], c: 0.22 },
  phone: { p: [0.5, 0.5, 0.3], pole: [0.75, -1, 0.15], f: [-0.12, 0.95, 0.0], n: [-1, -0.05, -0.1], c: 0.55 },
  hug: { p: [-0.3, -0.36, 0.56], pole: [1, -0.6, 0.1], f: [-0.93, 0.32, 0.1], n: [0.1, 0, -1], c: 0.3, osc: [0, 0.03, 9] },
  belly: { p: [-0.2, -0.62, 0.52], pole: [1, -0.3, -0.1], f: [-0.95, -0.1, 0.2], n: [0, 0, -1], c: 0.2 },
  hold: { p: [0.0, -0.36, 0.72], pole: [0.8, -1, -0.2], f: [-0.3, 0.12, 0.95], n: [-0.35, 0.92, 0], c: 0.42 },
  umbrella: { p: [0.5, -0.2, 0.6], pole: [0.5, -1, -0.2], f: [-0.3, 0.1, 0.95], n: [-1, 0.1, 0], c: 1.2 },
  read: { p: [-0.02, -0.3, 0.8], pole: [0.8, -1, -0.1], f: [-0.45, 0.62, 0.55], n: [-0.3, 0.55, -0.75], c: 0.42 },
  give: { p: [0.0, -0.24, 0.8], pole: [0.7, -1, -0.1], f: [-0.12, 0.12, 1], n: [-0.15, 1, 0], c: 0.22 },
  sip: { p: [-0.16, 0.36, 0.92], pole: [0.85, -1, 0.1], f: [-0.7, 0.35, 0.25], n: [-0.25, 0.1, -1], c: 0.6 },
  steer: { p: [0.0, -0.1, 0.9], pole: [0.8, -1, 0], f: [-0.25, 0.55, 0.75], n: [-0.4, -0.35, 0.8], c: 0.95 },
  lap: { p: [-0.05, -0.62, 0.62], pole: [0.8, -0.4, -0.5], f: [-0.35, -0.12, 0.93], n: [-0.05, -1, -0.1], c: 0.22 },
  bag: { p: [0.4, -0.88, 0.12], pole: [0.5, 0, -1], f: [-0.02, -1, 0.1], n: [-1, 0, 0], c: 1.25 },
};
// Cánh tay kia tự làm theo với các tư thế hai tay.
export const PAIR = new Set(['open', 'big', 'small', 'hug', 'give', 'read', 'steer']);


/* Tải mô hình đồ vật cho phòng (rooms.js, apartment.js) */
const loader = new T.GLTFLoader();
loader.setMeshoptDecoder(T.MeshoptDecoder);
export const loadGlb = (url) => loader.loadAsync(url);

/* Kích thước cơ thể (m), chân chạm đất ở y = 0 */
const HIP = 0.56, SEAT = 0.53, HX = 0.07, THIGH = 0.255, CALF = 0.25, ANKLE = 0.065, SHX = 0.112, SHY = 0.29, ARM = 0.185, FORE = 0.17, HEADY = NECK + 0.245;
const darker = (c, k) => new T.Color(c).multiplyScalar(k).getHex();

export class Person {
  /* model: tên trong looks.js; wear: áo khoác, khăn, ba lô; seat: ngồi trên ghế */
  constructor(model, { wear = '', seat = false } = {}) {
    const k = this.look0 = lookOf(model, wear), root = this.root = new T.Group();
    k.h *= SIZE; this.scale = k.h; this.seat = seat; root.scale.setScalar(k.h);
    this.hips = new T.Group(); this.torso = new T.Group(); this.head = buildHead(k); root.add(this.hips); this.hips.add(this.torso); this.torso.add(buildTorso(k), this.head);
    this.hips.add(buildHips(k.skirt ? k.skirt[0] : k.p));
    if (k.skirt) { this.skirt = buildSkirt(...k.skirt); this.hips.add(this.skirt); }
    const puff = k.coat ? 1.26 : 1, sl = k.sl, cuff = darker(k.c, 0.86), skin = k.skin;
    const sleeve = sl > 0.9 ? [[0, 0.045 * puff, k.c], [0.12, 0.052 * puff, k.c], [0.4, 0.05 * puff, k.c], [0.7, 0.05 * puff, k.c], [0.86, 0.051 * puff, k.c], [0.861, 0.047 * puff, cuff], [0.955, 0.046 * puff, cuff], [0.97, 0.036, cuff, 0.8], [0.971, 0.03, skin], [1.04, 0.029, skin], [1.05, 0.004, skin, 1]]
      : [[0, 0.046, k.c], [0.12, 0.055, k.c], [sl * 0.6, 0.058, k.c], [sl, 0.062, k.c], [sl + 0.004, 0.056, cuff, 0.8], [sl + 0.006, 0.037, skin], [0.7, 0.036, skin], [1.04, 0.03, skin], [1.05, 0.004, skin, 1]];
    const pl = k.pl, hem = darker(k.p, 0.84), leg = pl > 0.9 ? [[0, 0.07, k.p], [0.25, 0.071, k.p], [0.55, 0.064, k.p], [0.88, 0.063, k.p], [0.881, 0.066, hem], [0.97, 0.066, hem], [0.985, 0.05, hem, 0.8], [1.0, 0.03, 0xffffff]]
      : [[0, 0.07, k.p], [Math.max(0.05, pl - 0.03), 0.076, k.p], [pl, 0.077, hem], [pl + 0.004, 0.066, hem, 0.8], [pl + 0.006, 0.05, skin], [0.6, 0.047, skin], [0.8, 0.044, skin], [0.801, 0.047, 0xffffff], [1, 0.046, 0xffffff]];
    this.arms = ['L', 'R'].map((s) => {
      const side = s === 'L' ? 1 : -1, tube = new Limb(sleeve), palm = new Hand(side, skin); root.add(tube.group, palm.group);
      const cur = { p: V(...POSES.rest.p), f: V(...POSES.rest.f), n: V(...POSES.rest.n), pole: V(...POSES.rest.pole), c: 0.4, fold: [0, 0, 0, 0, 0], osc: V() };
      return { s, side, len: ARM + FORE, tube, palm, cur, pose: 'rest', speed: 6, at: V(), grip: new T.Quaternion() };
    });
    this.legs = [1, -1].map((side) => { const tube = new Limb(leg), shoe = buildShoe(k.shoe, k.sole); root.add(tube.group, shoe); return { side, tube, shoe }; });
    this.face = {}; this.m = { open: 0, round: 0, wide: 0, smile: 0.6, brow: 0 };
    this.look = { yaw: 0, pitch: 0 }; this.lookAt = V(0, 1.2, 5);
    this.yaw = 0; this.blinkAt = 1.5; this.blink = 0; this.nod = 0; this.shake = 0; this.turn = 0; this.seed = Math.random() * 10;
    this.energy = 0; this.pace = 0; this.gait = 0; this.pelvis = V(0, seat ? SEAT / k.h : HIP, 0);
    root.updateMatrixWorld(true);
  }

  headPos(out = V()) { return this.head.getWorldPosition(out); }

  /* Khớp giữa của một chi hai đốt */
  joint(s, e, a, b, pole) {
    const d = e.clone().sub(s), len = clamp(d.length(), Math.abs(a - b) + 0.01, (a + b) * 0.995); d.normalize();
    const x = (a * a - b * b + len * len) / (2 * len), h = Math.sqrt(Math.max(0, a * a - x * x)), perp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    return [s.clone().addScaledVector(d, x).addScaledVector(perp, h), s.clone().addScaledVector(d, len)];
  }

  /* Đặt tư thế tay: name trong POSES, hoặc { at: Vector3 } để chỉ về một điểm. */
  hand(side, pose, speed = 6) { const a = this.arms[side === 'L' ? 0 : 1]; a.pose = pose; a.speed = speed; }

  update(dt, t) {
    dt = Math.min(dt, 0.06);
    const { root, hips, torso, head } = this, talk = this.energy, walk = this.pace, seat = this.seat;
    root.rotation.y = this.yaw;

    /* Thân: thở, dồn trọng tâm, nhún khi bước */
    const sway = Math.sin(t * 0.55 + this.seed), breath = Math.sin(t * 1.7 + this.seed);
    hips.position.copy(this.pelvis).add(V(sway * 0.01 * (1 - walk) * (seat ? 0.2 : 1), (Math.abs(Math.sin(this.gait * Math.PI * 2)) * 0.028 - 0.018) * walk + talk * 0.004 * Math.sin(t * 8), 0));
    hips.rotation.set(0, Math.sin(this.gait * Math.PI * 2) * 0.12 * walk, sway * 0.012 * (1 - walk));

    /* Nhìn: chia góc quay cho thân, đầu và mắt */
    const Q = root.getWorldQuaternion(new T.Quaternion()), inv = Q.clone().invert(), g = this.lookAt.clone().sub(this.headPos()).applyQuaternion(inv);
    const yaw = clamp(Math.atan2(g.x, g.z), -1.35, 1.35), pitch = clamp(-Math.atan2(g.y, Math.hypot(g.x, g.z)), -0.45, 0.45);
    this.look.yaw = damp(this.look.yaw, yaw, 4.2, dt); this.look.pitch = damp(this.look.pitch, pitch, 4.2, dt);
    this.nod = damp(this.nod, 0, 3.4, dt); this.shake = damp(this.shake, 0, 2.2, dt);
    const ly = this.look.yaw, lp = this.look.pitch, no = Math.sin(t * 9) * this.shake * 0.24;
    const nod = Math.max(0, Math.sin(t * 11)) * this.nod * 0.2 + talk * 0.05 * Math.sin(t * 4.3 + this.seed), tilt = Math.sin(t * 0.8 + this.seed * 2) * 0.03 + talk * 0.045 * Math.sin(t * 2.1);
    torso.position.y = 0; torso.rotation.set(walk * 0.05 + breath * 0.008 + nod * 0.12, ly * 0.24, -sway * 0.012 + tilt * 0.3, 'YXZ'); torso.scale.setScalar(1 + breath * 0.006);
    head.position.set(0, HEADY, 0.012); head.rotation.set(lp * 0.7 + nod, ly * 0.56 + no, tilt + (this.tilt || 0) * 1.3, 'YXZ');
    hips.updateMatrix(); torso.updateMatrix();
    const M = hips.matrix.clone().multiply(torso.matrix); // khung ngực trong hệ của root

    /* Chân */
    if (this.skirt) { this.skirt.rotation.x = seat ? -1.12 : 0; this.skirt.position.set(0, seat ? 0.01 : 0, seat ? 0.02 : 0); }
    this.legs.forEach((l, i) => {
      const ph = (this.gait + i * 0.5) % 1, st = 0.55, stance = ph < st, u = stance ? ph / st : (ph - st) / (1 - st), R = STRIDE / SIZE * st / 2;
      const z = (stance ? lerp(R, -R, u) : lerp(-R, R, u * u * (3 - 2 * u))) * walk, step = clamp(Math.abs(this.turn) * 0.05, 0, 0.04) * Math.max(0, Math.sin(t * 9 + i * Math.PI));
      const lift = (stance ? 0 : Math.sin(u * Math.PI) * 0.09) * walk + step, hip = V(l.side * HX, -0.035, 0).applyMatrix4(hips.matrix);
      // Ngồi ghế: chân ngắn nên đung đưa nhẹ, không chạm đất.
      const swing = seat ? Math.sin(t * 1.3 + this.seed + i * 1.6) * 0.022 : 0;
      const want = seat ? V(l.side * (HX + 0.012), Math.max(ANKLE, hip.y - CALF + 0.012), THIGH + 0.03 + swing) : V(l.side * (HX + 0.006), ANKLE + lift, z);
      const [knee, ankle] = this.joint(hip, want, THIGH, CALF, V(l.side * 0.1, seat ? 0.95 : 0, 1));
      l.tube.set(hip, knee, ankle, X); l.shoe.position.copy(ankle).add(V(0, -0.012, 0)); l.shoe.rotation.set(seat ? 0.16 + swing * 3 : stance ? 0 : Math.sin(u * Math.PI) * 0.5 * walk, l.side * 0.14, 0);
    });

    /* Tay */
    const chest = Qt(UP, ly * 0.24 + hips.rotation.y), skull = V(0, HEADY + 0.005, 0.012).applyMatrix4(M);
    this.arms.forEach((m, i) => {
      const s = m.side, cur = m.cur, shoulder = V(s * SHX, SHY, 0).applyMatrix4(M);
      let want = POSES[m.pose] || POSES.show, at = null;
      if (typeof m.pose === 'object') {
        at = root.worldToLocal(m.pose.at.clone()).sub(shoulder).applyQuaternion(chest.clone().invert()).normalize(); at.x *= s;
        if (at.z < -0.25) { at.z = -0.25; at.normalize(); } // không bẻ vai ra sau quá mức
      }
      const k = 1 - Math.exp(-m.speed * dt);
      cur.p.lerp(at ? at.clone().multiplyScalar(0.92) : V(...want.p), k); cur.f.lerp(at || V(...want.f), k).normalize();
      cur.n.lerp(V(...want.n), k).normalize(); cur.pole.lerp(V(...want.pole), k);
      cur.c += (want.c - cur.c) * k; cur.fold.forEach((v, n) => { cur.fold[n] += (((want.fold || [])[n] || 0) - v) * k; }); cur.osc.lerp(want.osc ? V(want.osc[0], want.osc[1], 0) : V(), k); if (want.osc) m.beat = want.osc[2];
      const still = /^(phone|sip|steer|lap|head|ear|think|belly|hug|bag|read|umbrella)$/.test(m.pose), idle = m.pose === 'rest' || m.pose === 'bag', out = (v) => V(v.x * s, v.y, v.z).applyQuaternion(chest);
      const beat = idle ? 0 : still ? talk * 0.12 : talk, p = cur.p.clone(), w = Math.sin(t * (m.beat || 9));
      p.x += cur.osc.x * w; p.y += cur.osc.y * w; p.y += Math.sin(t * 5.2 + i) * 0.07 * beat; p.z += Math.sin(t * 3.7 + i * 2) * 0.04 * beat;
      if (idle) { p.z += Math.sin(this.gait * Math.PI * 2 + (i ? 0 : Math.PI)) * 0.42 * walk + Math.sin(t * 0.9 + i) * 0.01; p.y += 0.06 * walk; if (this.look0.coat || this.look0.skirt) p.x += 0.1; }
      const f = out(cur.f), n = out(cur.n), goal = shoulder.clone().addScaledVector(out(p), m.len);
      // Bàn tay không lún vào đầu và ngực
      for (const q of [0.02, 0.08]) {
        const c = goal.clone().addScaledVector(f, q), a = c.clone().sub(skull); const h = Math.hypot(a.x / (HEAD.x + 0.035), a.y / (HEAD.y + 0.03), a.z / (HEAD.z + 0.035)); if (h < 1 && h > 0.01) goal.addScaledVector(a, 1 / h - 1);
        const b = c.sub(V(0, 0.15, 0).applyMatrix4(M)); if (Math.abs(b.y) < 0.24) { const e = Math.hypot(b.x / 0.185, b.z / 0.165); if (e < 1 && e > 0.01) { goal.x += b.x * (1 / e - 1); goal.z += Math.abs(b.z) * (1 / e - 1); } }
      }
      const [elbow, wrist] = this.joint(shoulder, goal, ARM, FORE, out(cur.pole));
      m.tube.set(shoulder, elbow, wrist, Math.abs(f.y) > 0.7 ? Z : UP);
      const nn = n.addScaledVector(f, -n.dot(f)).normalize(), grip = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(f, nn), f, nn));
      m.palm.group.position.copy(wrist); m.palm.group.quaternion.copy(grip); m.palm.bend(cur.fold.map((v, j) => cur.c * (j ? 0.85 + j * 0.07 : 0.3) + v));
      m.local = wrist.addScaledVector(f, 0.055).addScaledVector(nn, 0.026); m.q = grip;
    });
    root.updateMatrixWorld(true); root.getWorldQuaternion(Q);
    this.arms.forEach((m) => { m.at.copy(m.local).applyMatrix4(root.matrixWorld); m.grip.copy(Q).multiply(m.q); });
    this.mimic(dt, t, clamp((yaw - ly) * 1.4 + ly * 0.24, -1, 1), clamp((lp - pitch) * 1.5, -1, 1));
  }

  /* Khẩu hình từ speech.js đổi sang miệng vẽ: há, chúm, bành */
  mimic(dt, t, x, y) {
    this.blinkAt -= dt; if (this.blinkAt < 0) { this.blinkAt = 1.8 + Math.random() * 3.2; this.blink = 1; }
    this.blink = Math.max(0, this.blink - dt * 6);
    const w = this.face, v = (n) => w[`viseme_${n}`] || 0, m = this.m, to = (k, z, q) => { m[k] = damp(m[k], clamp(z, 0, 1), q, dt); };
    to('open', v('PP') > 0.4 ? 0 : (w.jawOpen || 0) * 1.5 + v('aa') * 0.75 + v('O') * 0.55 + v('E') * 0.45 + v('I') * 0.24 + v('U') * 0.3 + (v('SS') + v('CH') + v('DD') + v('nn') + v('kk')) * 0.25, 26);
    to('round', v('O') * 0.8 + v('U') * 1.3, 20); to('wide', v('I') + v('E') * 0.5 + v('SS') * 0.6, 20); to('smile', (w.mouthSmileLeft || 0.4) * 1.15, 6); to('brow', ((w.browInnerUp || 0.12) - 0.12) * 1.6 + (w.browOuterUpLeft || 0), 7);
    this.head.face.set({ ...m, lid: Math.sin(Math.min(1, this.blink) * Math.PI), x, y });
  }
}
