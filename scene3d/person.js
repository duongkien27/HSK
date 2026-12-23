/* Nhân vật 3D biết nói: thân có khung xương + khẩu hình (Microsoft Rocketbox, MIT).
   Mọi cử động dựng bằng code: tay chân dùng động học ngược (IK) tới các điểm đích. */
import * as T from '../assets/vendor/three-games.min.js';

const { clamp, lerp } = T.MathUtils;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const UP = V(0, 1, 0);

/* Tư thế tay: p = vị trí bàn tay so với vai (đơn vị: chiều dài tay), f = hướng ngón,
   n = hướng lòng bàn tay, pole = hướng khuỷu. x dương là phía ngoài thân. */
// fold = độ gập thêm của [cái, trỏ, giữa, áp út, út]; osc = lắc bàn tay [x, y, nhịp].
const UPHAND = { p: [0.2, -0.04, 0.5], pole: [0.35, -1, 0], f: [0.05, 1, 0.1], n: [0, -0.05, 1], c: 0.05 };
export const POSES = {
  rest: { p: [0.17, -0.94, 0.12], pole: [0.5, 0, -1], f: [-0.02, -1, 0.16], n: [-1, 0, -0.15], c: 0.42 },
  relaxed: { p: [-0.12, -0.6, 0.42], pole: [0.9, -0.5, -0.5], f: [-0.85, -0.25, 0.35], n: [-0.2, 0.35, -0.9], c: 0.4 },
  invite: { p: [0.36, -0.42, 0.62], pole: [0.5, -1, -0.3], f: [0.5, 0.12, 0.85], n: [-0.2, 0.95, 0.1], c: 0.1 },
  open: { p: [0.28, -0.48, 0.52], pole: [0.6, -1, -0.3], f: [0.42, 0.2, 0.88], n: [-0.35, 0.9, 0.05], c: 0.16 },
  beat: { p: [0.2, -0.33, 0.64], pole: [0.6, -1, -0.2], f: [0.12, 0.42, 0.9], n: [-0.72, 0.65, 0.1], c: 0.26 },
  one: { ...UPHAND, fold: [0.75, 0, 1.5, 1.5, 1.5] }, two: { ...UPHAND, fold: [0.75, 0, 0, 1.5, 1.5] }, three: { ...UPHAND, fold: [0.75, 0, 0, 0, 1.5] },
  four: { ...UPHAND, fold: [0.9, 0, 0, 0, 0] }, five: { ...UPHAND, c: 0 },
  self: { p: [-0.29, -0.2, 0.32], pole: [1, -0.55, 0.1], f: [-0.95, 0.22, 0.05], n: [0.05, 0, -1], c: 0.14 },
  show: { p: [0.55, -0.1, 0.42], pole: [0.2, -1, -0.2], f: [0.75, 0.1, 0.55], n: [-0.2, 0.7, 0.6], c: 0.06 },
  wave: { p: [0.26, 0.2, 0.42], pole: [0.6, -1, -0.1], f: [0.08, 1, 0.12], n: [0, -0.1, 1], c: 0.06, osc: [0.13, 0, 11] },
  no: { p: [0.06, -0.1, 0.56], pole: [0.6, -1, 0], f: [0.02, 1, 0.12], n: [0, -0.1, 1], c: 0.05, osc: [0.09, 0, 9] },
  good: { p: [0.1, -0.22, 0.6], pole: [0.5, -1, 0], f: [-0.3, 0.12, 1], n: [-1, 0.05, -0.3], c: 0.1, fold: [-0.15, 1.45, 1.45, 1.45, 1.45] },
  big: { p: [0.62, -0.12, 0.5], pole: [0.6, -1, -0.2], f: [0.25, 0.35, 0.9], n: [-1, 0.1, 0.2], c: 0.12 },
  small: { p: [0.02, -0.28, 0.58], pole: [0.8, -1, -0.1], f: [-0.15, 0.3, 0.95], n: [-1, 0.1, 0], c: 0.12 },
  think: { p: [-0.21, 0.1, 0.36], pole: [0.75, -1, 0.1], f: [-0.45, 0.85, -0.15], n: [-0.35, 0.1, -1], c: 0.75 },
  head: { p: [-0.12, 0.42, 0.24], pole: [1, -0.5, 0.35], f: [-0.75, 0.6, -0.2], n: [-0.45, -0.15, -1], c: 0.18 },
  ear: { p: [0.0, 0.33, 0.12], pole: [1, -0.6, 0.1], f: [-0.3, 0.9, -0.2], n: [-1, -0.1, 0], c: 0.22 },
  phone: { p: [-0.045, 0.3, 0.17], pole: [0.75, -1, 0.15], f: [-0.2, 0.8, -0.12], n: [-1, -0.05, -0.1], c: 0.55 },
  hug: { p: [-0.3, -0.36, 0.38], pole: [1, -0.6, 0.1], f: [-0.93, 0.32, 0.1], n: [0.1, 0, -1], c: 0.3, osc: [0, 0.03, 9] },
  belly: { p: [-0.24, -0.62, 0.3], pole: [1, -0.3, -0.1], f: [-0.95, -0.1, 0.2], n: [0, 0, -1], c: 0.2 },
  hold: { p: [-0.02, -0.42, 0.5], pole: [0.8, -1, -0.2], f: [-0.3, 0.12, 0.95], n: [-0.35, 0.92, 0], c: 0.42 },
  umbrella: { p: [0.2, -0.3, 0.36], pole: [0.5, -1, -0.2], f: [-0.3, 0.1, 0.95], n: [-1, 0.1, 0], c: 1.2 },
  read: { p: [-0.1, -0.3, 0.52], pole: [0.8, -1, -0.1], f: [-0.45, 0.62, 0.55], n: [-0.3, 0.55, -0.75], c: 0.42 },
  give: { p: [0.0, -0.24, 0.8], pole: [0.7, -1, -0.1], f: [-0.12, 0.12, 1], n: [-0.15, 1, 0], c: 0.22 },
  sip: { p: [-0.16, 0.04, 0.42], pole: [0.85, -1, 0.1], f: [-0.7, 0.35, 0.25], n: [-0.25, 0.1, -1], c: 0.6 },
  steer: { p: [0.0, -0.16, 0.74], pole: [0.8, -1, 0], f: [-0.25, 0.55, 0.75], n: [-0.4, -0.35, 0.8], c: 0.95 },
  lap: { p: [-0.02, -0.62, 0.52], pole: [0.8, -0.4, -0.5], f: [-0.35, -0.12, 0.93], n: [-0.05, -1, -0.1], c: 0.22 },
  bag: { p: [0.2, -0.93, 0.14], pole: [0.5, 0, -1], f: [-0.02, -1, 0.1], n: [-1, 0, 0], c: 1.25 },
};
// Cánh tay kia tự làm theo với các tư thế hai tay.
export const PAIR = new Set(['open', 'big', 'small', 'hug', 'give', 'read', 'steer']);

const loader = new T.GLTFLoader();
loader.setMeshoptDecoder(T.MeshoptDecoder);
export const loadGlb = (url) => loader.loadAsync(url);

export class Person {
  /* scale: tỉ lệ chiều cao (trẻ em); seat: ngồi trên ghế */
  constructor(gltf, { scale = 1, seat = false } = {}) {
    const root = this.root = new T.Group();
    this.body = gltf.scene; this.body.scale.setScalar(scale); this.scale = scale; this.seat = seat;
    root.add(this.body);
    this.faces = [];
    root.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material, kind = m.name;
      o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true;
      m.roughness = kind === 'body' ? 0.86 : kind === 'head' ? 0.62 : 0.55; m.metalness = 0;
      if (m.map) m.map.anisotropy = 4;
      if (kind === 'hair') { m.alphaTest = 0.28; m.transparent = false; m.side = T.DoubleSide; }
      if (o.morphTargetDictionary) this.faces.push(o);
    });
    root.updateMatrixWorld(true);
    this.b = {};
    root.traverse((o) => { if (o.isBone || /^(Bip01|Head)/.test(o.name)) this.b[o.name.replace('Bip01_', '')] = o; });
    this.rest = {};
    Object.entries(this.b).forEach(([n, o]) => { this.rest[n] = o.quaternion.clone(); });
    this.pelvisRest = this.b.Pelvis.position.clone();
    const at = (n) => this.b[n].getWorldPosition(V());
    this.legs = ['L', 'R'].map((s) => ({ s, ankle: at(`${s}_Foot`), a: at(`${s}_Thigh`).distanceTo(at(`${s}_Calf`)), b: at(`${s}_Calf`).distanceTo(at(`${s}_Foot`)), q: this.b[`${s}_Foot`].getWorldQuaternion(new T.Quaternion()) }));
    this.arms = ['L', 'R'].map((s) => {
      const a = at(`${s}_UpperArm`).distanceTo(at(`${s}_Forearm`)), b = at(`${s}_Forearm`).distanceTo(at(`${s}_Hand`));
      const cur = { p: V(...POSES.rest.p), f: V(...POSES.rest.f), n: V(...POSES.rest.n), pole: V(...POSES.rest.pole), c: 0.4, fold: [0, 0, 0, 0, 0], osc: V() };
      return { s, side: s === 'L' ? 1 : -1, a, b, len: a + b, cur, pose: 'rest', speed: 6 };
    });
    this.face = {}; this.shown = {};
    this.look = { yaw: 0, pitch: 0 }; this.lookAt = V(0, 1.5, 5);
    this.yaw = 0; this.blinkAt = 1.5; this.blink = 0; this.nod = 0; this.shake = 0; this.turn = 0; this.seed = Math.random() * 10;
    this.energy = 0; this.pace = 0; this.gait = 0;
    this.pUp = this.b.Pelvis.parent.getWorldQuaternion(new T.Quaternion()).invert();
    this.hip = at('L_Thigh').y;
    /* Mặt trước thân người (lưới 5 cm, gốc ở giữa hai vai) để bàn tay không lún vào ngực, bụng */
    const L = at('L_UpperArm'), R = at('R_UpperArm'), mid = L.clone().add(R).multiplyScalar(0.5), v = V(); this.halfW = L.distanceTo(R) / 2; this.front = new Map();
    root.traverse((o) => { if (!o.isMesh || o.material.name !== 'body') return; for (let i = 0, n = o.geometry.attributes.position.count; i < n; i++) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).sub(mid); if (Math.abs(v.x) > this.halfW * 1.05 || v.y > 0.05 || v.y < -0.75) continue; const k = `${Math.round(v.x * 20)},${Math.round(v.y * 20)}`; this.front.set(k, Math.max(this.front.get(k) ?? -9, v.z)); } });
  }

  headPos(out = V()) { return this.b.Head.getWorldPosition(out); }

  /* Xoay xương theo một phép quay trong hệ toạ độ thế giới. */
  spin(name, q) {
    const bn = this.b[name], p = bn.parent.getWorldQuaternion(new T.Quaternion());
    bn.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));
    bn.updateMatrixWorld(true);
  }
  aim(name, child, target) {
    const from = this.b[name].getWorldPosition(V()), to = this.b[child].getWorldPosition(V()).sub(from).normalize();
    this.spin(name, new T.Quaternion().setFromUnitVectors(to, target.clone().sub(from).normalize()));
  }
  limb(top, mid, end, a, b, target, pole) {
    const s = this.b[top].getWorldPosition(V()), d = target.clone().sub(s), len = clamp(d.length(), Math.abs(a - b) + 0.01, (a + b) * 0.996);
    d.normalize();
    const x = (a * a - b * b + len * len) / (2 * len), h = Math.sqrt(Math.max(0, a * a - x * x));
    const perp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    this.aim(top, mid, s.clone().addScaledVector(d, x).addScaledVector(perp, h));
    this.aim(mid, end, s.clone().addScaledVector(d, len));
  }

  /* Đặt tư thế tay: name trong POSES, hoặc { at: Vector3 } để chỉ về một điểm. */
  hand(side, pose, speed = 6) { const a = this.arms[side === 'L' ? 0 : 1]; a.pose = pose; a.speed = speed; }

  update(dt, t) {
    dt = Math.min(dt, 0.06);
    const { b, rest, root } = this, talk = this.energy;
    Object.keys(rest).forEach((n) => { if (/Spine|Neck|^Head|Arm|Forearm|Hand|Finger|Thigh|Calf|Foot|Clavicle/i.test(n)) b[n].quaternion.copy(rest[n]); });
    root.rotation.y = this.yaw;

    /* Thân: thở, dồn trọng tâm, nhún khi bước */
    const sway = Math.sin(t * 0.55 + this.seed), walk = this.pace;
    const drop = this.seat ? Math.max(0, this.hip - 0.55) : 0;
    b.Pelvis.position.copy(this.pelvisRest).add(V(sway * 0.012 * (1 - walk) * (this.seat ? 0.3 : 1), -0.012 - 0.022 * walk + Math.abs(Math.sin(this.gait * Math.PI * 2)) * 0.022 * walk - drop, 0).applyQuaternion(this.pUp).divideScalar(this.scale));
    root.updateMatrixWorld(true);
    const Q = root.getWorldQuaternion(new T.Quaternion()), dir = (x, y, z) => V(x, y, z).applyQuaternion(Q);
    const X = dir(1, 0, 0), Z = dir(0, 0, 1), rot = (axis, ang) => new T.Quaternion().setFromAxisAngle(axis, ang);

    /* Chân */
    this.legs.forEach((l, i) => {
      const ph = (this.gait + i * 0.5) % 1, st = 0.55;
      const stance = ph < st, u = stance ? ph / st : (ph - st) / (1 - st);
      const z = (stance ? lerp(0.32, -0.32, u) : lerp(-0.32, 0.32, u * u * (3 - 2 * u))) * walk;
      const step = clamp(Math.abs(this.turn) * 0.05, 0, 0.05) * Math.max(0, Math.sin(t * 9 + i * Math.PI));
      const y = (stance ? 0 : Math.sin(u * Math.PI) * 0.11) * walk + step;
      const goal = l.ankle.clone().add(V(0, y + (this.seat ? Math.max(0, 0.45 - this.hip * 0.5) * 0 : 0), z + (this.seat ? l.a * 0.98 : 0))).applyMatrix4(root.matrixWorld);
      this.limb(`${l.s}_Thigh`, `${l.s}_Calf`, `${l.s}_Foot`, l.a, l.b, goal, Z.clone().addScaledVector(X, (i ? -1 : 1) * 0.12).addScaledVector(UP, this.seat ? 0.9 : 0));
      const foot = b[`${l.s}_Foot`], want = Q.clone().multiply(l.q);
      if (!stance) want.premultiply(rot(X, Math.sin(u * Math.PI) * 0.35 * walk));
      foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(want));
      foot.updateMatrixWorld(true);
    });

    /* Nhìn: chia góc quay cho lưng, cổ, đầu và mắt */
    const head = this.headPos(), g = this.lookAt.clone().sub(head).applyQuaternion(Q.clone().invert());
    const yaw = clamp(Math.atan2(g.x, g.z), -1.45, 1.45), pitch = clamp(-Math.atan2(g.y, Math.hypot(g.x, g.z)), -0.5, 0.5);
    this.look.yaw = damp(this.look.yaw, yaw, 4.2, dt); this.look.pitch = damp(this.look.pitch, pitch, 4.2, dt);
    this.nod = damp(this.nod, 0, 3.4, dt); this.shake = damp(this.shake, 0, 2.2, dt);
    const no = Math.sin(t * 9) * this.shake * 0.26;
    const nod = Math.max(0, Math.sin(t * 11)) * this.nod * 0.2 + talk * 0.045 * Math.sin(t * 4.3 + this.seed);
    const tilt = Math.sin(t * 0.8 + this.seed * 2) * 0.025 + talk * 0.035 * Math.sin(t * 2.1);
    const ly = this.look.yaw, lp = this.look.pitch, breath = Math.sin(t * 1.7 + this.seed) * 0.011;
    const turnQ = (k, p, r) => rot(UP, ly * k).multiply(rot(X, p)).multiply(rot(Z, r));
    this.spin('Spine1', turnQ(0.12, breath + walk * 0.03, -sway * 0.012));
    this.spin('Spine2', turnQ(0.14, -breath + talk * 0.012, sway * 0.006));
    this.spin('Neck', turnQ(0.24, lp * 0.35 + nod * 0.4, tilt * 0.4));
    this.spin('Head', rot(UP, no).multiply(turnQ(0.4, lp * 0.5 + nod * 0.6, tilt + (this.tilt || 0))));

    /* Tay */
    const chest = Q.clone().premultiply(rot(UP, ly * 0.26));
    this.arms.forEach((m, i) => {
      const s = m.side, cur = m.cur, shoulder = b[`${m.s}_UpperArm`].getWorldPosition(V());
      let want = POSES[m.pose] || POSES.show, at = null;
      if (typeof m.pose === 'object') {
        at = m.pose.at.clone().sub(shoulder).applyQuaternion(chest.clone().invert()).normalize(); at.x *= s;
        // Không bẻ vai ra sau quá mức.
        if (at.z < -0.25) { at.z = -0.25; at.normalize(); }
      }
      const k = 1 - Math.exp(-m.speed * dt);
      cur.p.lerp(at ? at.clone().multiplyScalar(0.84) : V(...want.p), k);
      cur.f.lerp(at || V(...want.f), k).normalize();
      cur.n.lerp(V(...want.n), k).normalize(); cur.pole.lerp(V(...want.pole), k);
      cur.c += (want.c - cur.c) * k; cur.fold.forEach((v, n) => { cur.fold[n] += (((want.fold || [])[n] || 0) - v) * k; }); cur.osc.lerp(want.osc ? V(want.osc[0], want.osc[1], 0) : V(), k); if (want.osc) m.beat = want.osc[2];
      const still = /^(phone|sip|steer|lap|head|ear|think|belly|hug|bag|read|umbrella)$/.test(m.pose), idle = m.pose === 'rest' || m.pose === 'bag', out = (v) => V(v.x * s, v.y, v.z).applyQuaternion(chest);
      const beat = idle ? 0 : still ? talk * 0.12 : talk, p = cur.p.clone(), w = Math.sin(t * (m.beat || 9));
      p.x += cur.osc.x * w; p.y += cur.osc.y * w;
      p.y += Math.sin(t * 5.2 + i) * 0.045 * beat; p.z += Math.sin(t * 3.7 + i * 2) * 0.03 * beat;
      if (idle) { p.z += Math.sin(this.gait * Math.PI * 2 + (i ? 0 : Math.PI)) * 0.26 * walk + Math.sin(t * 0.9 + i) * 0.008; p.y += 0.02 * walk; }
      let push = 0;
      if (!idle) for (const q of [0, 0.05, 0.1, 0.15]) {
        const x = (this.halfW + p.x * m.len + cur.f.x * q) * s, y = p.y * m.len + cur.f.y * q; let z = -9;
        for (const a of [-1, 0, 1]) for (const c of [-1, 0, 1]) z = Math.max(z, this.front.get(`${Math.round(x * 20) + a},${Math.round(y * 20) + c}`) ?? -9);
        push = Math.max(push, z + 0.035 - p.z * m.len - cur.f.z * q);
      }
      p.z += push / m.len;
      this.limb(`${m.s}_UpperArm`, `${m.s}_Forearm`, `${m.s}_Hand`, m.a, m.b, shoulder.clone().addScaledVector(out(p), m.len), out(cur.pole));
      this.palm(m, out(cur.f), out(cur.n));
      for (let f = 0; f <= 4; f++) for (let j = 0; j < 3; j++) {
        const bn = b[`${m.s}_Finger${f}${j || ''}`];
        if (!bn) continue;
        let c = cur.c * (f === 0 ? 0.35 : 0.8 + f * 0.09);
        c += cur.fold[f];
        bn.quaternion.copy(rest[`${m.s}_Finger${f}${j || ''}`]).multiply(rot(V(0, 0, 1), c * (j ? 0.95 : 0.6)));
      }
    });
    this.mimic(dt, t);
  }

  /* Hướng bàn tay; một nửa độ xoắn dồn cho cẳng tay để cổ tay không bị vặn. */
  palm(m, f, n) {
    const at = (k) => this.b[`${m.s}_${k}`].getWorldPosition(V());
    const frame = () => {
      const h = at('Hand'), a = at('Finger2').sub(h).normalize(), s = at('Finger1').sub(at('Finger4'));
      const nn = V().crossVectors(a, s).multiplyScalar(m.side).normalize();
      return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(a, nn), a, nn));
    };
    const nn = n.clone().addScaledVector(f, -n.dot(f)).normalize();
    const goal = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(f, nn), f, nn));
    const axis = at('Hand').sub(at('Forearm')).normalize(), q = goal.clone().multiply(frame().invert());
    let tw = 2 * Math.atan2(axis.x * q.x + axis.y * q.y + axis.z * q.z, q.w);
    if (tw > Math.PI) tw -= 2 * Math.PI; if (tw < -Math.PI) tw += 2 * Math.PI;
    this.spin(`${m.s}_Forearm`, new T.Quaternion().setFromAxisAngle(axis, clamp(tw * 0.55, -1.4, 1.4)));
    this.spin(`${m.s}_Hand`, goal.clone().multiply(frame().invert()));
    m.grip = goal; m.at = at('Hand').lerp(at('Finger2'), 0.95).addScaledVector(nn, 0.022 * this.scale);
  }

  mimic(dt, t) {
    this.blinkAt -= dt;
    if (this.blinkAt < 0) { this.blinkAt = 1.8 + Math.random() * 3.2; this.blink = 1; }
    this.blink = Math.max(0, this.blink - dt * 6.5);
    const lid = Math.sin(Math.min(1, this.blink) * Math.PI), dart = Math.sin(t * 0.7 + this.seed) > 0.93 ? 0.25 : 0;
    const want = { ...this.face, eyeBlinkLeft: lid, eyeBlinkRight: lid, eyeLookInLeft: dart, eyeLookOutRight: dart };
    this.faces.forEach((o) => {
      const d = o.morphTargetDictionary, inf = o.morphTargetInfluences;
      Object.keys(d).forEach((k) => {
        const v = want[k] || 0;
        inf[d[k]] = /Blink/.test(k) ? v : damp(inf[d[k]], v, /^viseme|jaw/.test(k) ? 26 : 7, dt);
      });
    });
  }
}
