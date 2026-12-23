/* Nhân vật sĩ tử: lấy thân người có khung xương (CC0, Quaternius), đổi màu
   thành áo thư sinh rồi gắn thêm mũ, dải lụa, vạt áo, tay áo và gùi sách. */
import * as T from '../assets/vendor/three-games.min.js';

const COLORS = { Hair: 0x1d1a24, Skin: 0xf6c79b, UnderShirt: 0x4b9fd1, Shirt: 0x4b9fd1, Pants: 0xf3efe4, Boots: 0x23243a, Detail: 0x25407a, Eye: 0x201a20, Pupil: 0x201a20, White: 0xffffff };
const ROBE = 0x4b9fd1, TRIM = 0xfdf7e8, INK = 0x24243c, SASH = 0x25407a;

const mat = (color, extra) => new T.MeshLambertMaterial(Object.assign({ color }, extra));

export function buildScholar(gltf, { quiver = false } = {}) {
  const root = T.cloneSkinned(gltf.scene);
  root.updateMatrixWorld(true);
  const bone = (n) => root.getObjectByName(n);
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.frustumCulled = false;
    const name = o.material.name;
    o.material = mat(COLORS[name] || SASH);
    // Đẩy lùi độ sâu của chân một chút để giày không chọc thủng vạt áo.
    if (name === 'Boots' || name === 'Pants') Object.assign(o.material, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 5000 });
  });

  // Đặt phụ kiện theo toạ độ ở tư thế gốc rồi attach() vào xương để giữ nguyên vị trí.
  const wear = (boneName, obj) => { root.add(obj); obj.updateMatrixWorld(true); bone(boneName).attach(obj); return obj; };
  const mesh = (geo, m, x = 0, y = 0, z = 0, parent) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z); o.castShadow = true; o.frustumCulled = false;
    if (parent) parent.add(o);
    return o;
  };
  const robe = mat(ROBE, { side: T.DoubleSide }), trim = mat(TRIM, { side: T.DoubleSide }), ink = mat(INK), sash = mat(SASH);
  const gold = mat(0xf4be42, { emissive: 0x3a2600 }), bamboo = mat(0xd9ab5e), bambooDark = mat(0xa87636);

  /* Mũ thư sinh */
  const hat = new T.Group();
  const cap = [[0.485, 2.47], [0.5, 2.56], [0.49, 2.74], [0.42, 2.86], [0.2, 2.93], [0, 2.94]].map(([r, y]) => new T.Vector2(r, y));
  mesh(new T.LatheGeometry(cap, 28), ink, 0, 0, 0.02, hat);
  const crown = mesh(new T.CylinderGeometry(0.25, 0.32, 0.36, 24), ink, 0, 3.02, -0.12, hat);
  crown.scale.z = 0.72; crown.rotation.x = -0.12;
  mesh(new T.TorusGeometry(0.494, 0.028, 8, 32), gold, 0, 2.55, 0.02, hat).rotation.x = Math.PI / 2;
  const jade = mesh(new T.SphereGeometry(0.085, 14, 10), mat(0x5fd6a2, { emissive: 0x0c3a26 }), 0, 2.66, 0.5, hat);
  jade.scale.set(0.9, 1.15, 0.45);
  wear('Head', hat);

  const SEG = 9;
  const ribbons = [-1, 1].map((s) => {
    const r = mesh(new T.PlaneGeometry(0.17, 1.15, 1, SEG), mat(0xe2463c, { side: T.DoubleSide }));
    r.position.set(s * 0.17, 2.72, -0.44);
    r.userData = { s };
    return wear('Head', r);
  });

  /* Cổ áo chéo, đai lưng */
  const chest = new T.Group();
  [-1, 1].forEach((s) => {
    const c = mesh(new T.BoxGeometry(0.075, 0.52, 0.03), trim, s * 0.095, 1.66, 0.205, chest);
    c.rotation.z = -s * 0.42; c.position.z += s * 0.006; c.rotation.x = -0.05;
  });
  wear('Torso', chest);
  const belt = mesh(new T.CylinderGeometry(0.325, 0.345, 0.15, 24), sash, 0, 1.23, -0.02);
  belt.scale.z = 0.86;
  wear('Hips', belt);

  /* Tay áo thụng: dựng dọc theo hướng xương cẳng tay */
  const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const tube = (from, to, r0, r1, grow, m, cuff) => {
    bone(from).getWorldPosition(a); bone(to).getWorldPosition(b);
    const dir = b.clone().sub(a), len = dir.length() * grow;
    dir.normalize();
    const g = new T.Group();
    g.position.copy(a).addScaledVector(dir, len / 2);
    g.quaternion.setFromUnitVectors(up, dir);
    mesh(new T.CylinderGeometry(r1, r0, len, 18, 1, true), m, 0, 0, 0, g);
    if (cuff) mesh(new T.CylinderGeometry(r1 + 0.008, r1 - 0.012, 0.075, 18, 1, true), trim, 0, len / 2 - 0.03, 0, g);
    wear(from, g);
  };
  ['L', 'R'].forEach((s) => {
    tube(`UpperArm${s}`, `LowerArm${s}`, 0.135, 0.15, 1.12, robe);
    tube(`LowerArm${s}`, `Fist${s}`, 0.13, 0.25, 0.98, robe, true);
  });

  /* Vạt áo: lưới mềm, mỗi khung hình được đẩy theo vị trí hai chân */
  const ROWS = 7, COLS = 32, TOP = 1.24, HEM = 0.36;
  const skirtGeo = new T.CylinderGeometry(1, 1, 1, COLS, ROWS, true);
  const skirt = mesh(skirtGeo, robe);
  const hemGeo = new T.CylinderGeometry(1, 1, 1, COLS, 1, true);
  const hem = mesh(hemGeo, trim);
  const cloth = new T.Group();
  cloth.add(skirt, hem);
  wear('Body', cloth);
  const J = {}, inv = new T.Matrix4();
  ['UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'].forEach((n) => { J[n] = { bone: bone(n), p: new T.Vector3() }; });
  let gust = 0;
  const legZ = (s, y) => {
    const h = J[`UpperLeg${s}`].p, k = J[`LowerLeg${s}`].p, f = J[`Foot${s}`].p;
    if (y > k.y) return T.MathUtils.lerp(k.z, h.z, T.MathUtils.clamp((y - k.y) / Math.max(0.05, h.y - k.y), 0, 1));
    return T.MathUtils.lerp(f.z, k.z, T.MathUtils.clamp((y - f.y) / Math.max(0.05, k.y - f.y), 0, 1));
  };
  const shape = (geo, y0, y1, rows, t, out) => {
    const p = geo.attributes.position;
    for (let r = 0; r <= rows; r++) {
      const y = T.MathUtils.lerp(y0, y1, r / rows), d = (TOP - y) / (TOP - HEM);
      const zl = legZ('L', y), zr = legZ('R', y);
      for (let c = 0; c <= COLS; c++) {
        const ang = (c / COLS) * Math.PI * 2, sx = Math.sin(ang), cz = Math.cos(ang);
        const rad = 0.31 + 0.13 * d + out + 0.018 * d * Math.sin(ang * 9);
        const x = sx * (rad + 0.02);
        const m = T.MathUtils.smoothstep(x, -0.2, 0.2);
        const lz = T.MathUtils.lerp(zr, zl, m), front = Math.max(zl, zr), back = Math.min(zl, zr);
        // Mặt trước không được lõm vào sau gối, mặt sau không lấn ra trước gót.
        const pull = cz > 0 ? T.MathUtils.lerp(lz, front, 0.35) : T.MathUtils.lerp(lz, back, 0.35);
        let z = -0.02 + cz * rad * 0.88 + pull * d * 0.62;
        const room = 0.21 * Math.pow(Math.abs(cz), 0.6);
        if (cz > 0) z = Math.max(z, lz + room); else z = Math.min(z, lz - room - 0.3 * T.MathUtils.smoothstep(d, 0.25, 0.7) * T.MathUtils.clamp(-lz * 2.2, 0, 1) * -cz);
        if (cz < 0) z -= gust * d * d * (0.2 + 0.07 * Math.sin(t * 13 + x * 5)) * -cz;
        const lift = cz < 0 ? gust * d * d * 0.13 * -cz : 0;
        p.setXYZ(r * (COLS + 1) + c, x, y + lift, z);
      }
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };

  /* Ống tên (thay cho gùi khi bắn cung) */
  if (quiver) {
    const q = new T.Group();
    mesh(new T.CylinderGeometry(0.15, 0.12, 0.82, 14), mat(0x7a2f24), 0, 0, 0, q);
    [0.36, -0.1, -0.36].forEach((y) => mesh(new T.CylinderGeometry(0.158, 0.158, 0.06, 14), gold, 0, y, 0, q));
    for (let i = 0; i < 6; i++) {
      const g = i * 1.05, x = Math.cos(g) * 0.075, z = Math.sin(g) * 0.075;
      mesh(new T.CylinderGeometry(0.014, 0.014, 0.5, 5), bamboo, x, 0.55, z, q);
      [0, 1.57].forEach((r) => { mesh(new T.PlaneGeometry(0.11, 0.2), mat(i % 2 ? 0xe2463c : 0xfdf7e8, { side: T.DoubleSide }), x, 0.72, z, q).rotation.y = r + g; });
    }
    q.position.set(-0.08, 1.56, -0.36); q.rotation.z = -0.42;
    wear('Torso', q);
  }

  /* Gùi sách */
  const pack = new T.Group();
  const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z, pack);
  [-1, 1].forEach((s) => [-0.31, -0.63].forEach((z) => mesh(new T.CylinderGeometry(0.028, 0.028, 0.98, 8), bambooDark, s * 0.3, 1.56, z, pack)));
  box(0.56, 0.5, 0.28, bamboo, 0, 1.34, -0.47);
  for (let i = 0; i < 4; i++) box(0.58, 0.022, 0.3, bambooDark, 0, 1.14 + i * 0.135, -0.47);
  box(0.62, 0.04, 0.36, bambooDark, 0, 1.6, -0.47);
  [[0x3f8f6b, 0.09], [0xc8443a, 0.075], [0xefe3c4, 0.09], [0x2f5f9e, 0.07]].reduce((y, [c, h], i) => { box(0.42 - (i % 2) * 0.05, h, 0.24, mat(c), i % 2 ? 0.02 : -0.02, y + h / 2, -0.47); return y + h; }, 1.62);
  [[-0.23, 0.18], [0.24, -0.16]].forEach(([x, tilt], i) => {
    const sc = new T.Group();
    mesh(new T.CylinderGeometry(0.052, 0.052, 0.62, 12), mat(0xfbf1d6), 0, 0, 0, sc);
    [-1, 1].forEach((e) => mesh(new T.CylinderGeometry(0.032, 0.032, 0.09, 10), mat(0x7c1f1b), 0, e * 0.35, 0, sc));
    mesh(new T.CylinderGeometry(0.057, 0.057, 0.06, 12), mat(0xc8443a), 0, 0.02, 0, sc);
    sc.position.set(x, 1.9, -0.55 + i * 0.08); sc.rotation.z = tilt; pack.add(sc);
  });
  const roll = mesh(new T.CylinderGeometry(0.1, 0.1, 0.8, 16), mat(0xe9d3a0), 0, 1.0, -0.47, pack);
  roll.rotation.z = Math.PI / 2;
  [-0.22, 0.22].forEach((x) => { mesh(new T.TorusGeometry(0.103, 0.016, 6, 18), mat(0xc8443a), x, 1.0, -0.47, pack).rotation.y = Math.PI / 2; });
  [-1, 1].forEach((s) => {
    const strap = mesh(new T.TorusGeometry(0.25, 0.028, 6, 20, Math.PI * 1.15), bambooDark, s * 0.2, 1.62, -0.03, pack);
    strap.rotation.set(0, Math.PI / 2, -0.25); strap.scale.set(0.95, 1.05, 1);
  });
  const lamp = new T.Group();
  lamp.position.set(0.42, 1.95, -0.47);
  mesh(new T.CylinderGeometry(0.018, 0.018, 0.3, 6), bambooDark, 0.36, 2.02, -0.47, pack).rotation.z = Math.PI / 2;
  mesh(new T.CylinderGeometry(0.008, 0.008, 0.16, 4), ink, 0, 0, 0, lamp);
  const globe = mesh(new T.SphereGeometry(0.115, 14, 10), new T.MeshBasicMaterial({ color: 0xff5a36 }), 0, -0.18, 0, lamp);
  globe.scale.y = 0.85;
  [-0.09, -0.27].forEach((y) => mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 10), gold, 0, y, 0, lamp));
  mesh(new T.CylinderGeometry(0.014, 0.03, 0.13, 6), gold, 0, -0.35, 0, lamp);
  lamp.position.x = 0.48;
  pack.add(lamp);
  if (!quiver) wear('Torso', pack);

  /* Giơ hai tay mừng khi về đích */
  const qp = new T.Quaternion(), qr = new T.Quaternion(), axis = new T.Vector3(), rootQ = new T.Quaternion();
  let cheer = 0;
  const rest = {};
  ['UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR'].forEach((n) => { rest[n] = bone(n).quaternion.clone(); });
  const raise = (name, side, amount) => {
    const bn = bone(name);
    bn.quaternion.copy(rest[name]);
    bn.parent.getWorldQuaternion(qp); root.getWorldQuaternion(rootQ);
    axis.set(0, 0, 1).applyQuaternion(rootQ);
    qr.setFromAxisAngle(axis, side * amount);
    bn.quaternion.premultiply(qp.clone().invert().multiply(qr).multiply(qp));
  };

  const from = new T.Vector3(), to = new T.Vector3();
  return {
    root,
    boneAt(name, out) { return bone(name).getWorldPosition(out); },
    // Xoay một xương để đoạn xương -> con của nó chỉ theo hướng dir (toạ độ thế giới).
    point(name, child, dir) {
      const bn = bone(name);
      bn.getWorldPosition(from); bone(child).getWorldPosition(to);
      qr.setFromUnitVectors(to.sub(from).normalize(), dir);
      bn.parent.getWorldQuaternion(qp);
      bn.quaternion.premultiply(qp.clone().invert().multiply(qr).multiply(qp));
      bn.updateMatrixWorld(true);
    },
    // Trả tay về tư thế gốc trước, vì point() có thể đã xoay chúng.
    cheer(v) { cheer = v; Object.keys(rest).forEach((n) => bone(n).quaternion.copy(rest[n])); },
    // Gọi sau mixer.update()
    update(dt, t, speed) {
      gust = T.MathUtils.lerp(gust, Math.min(1.25, speed / 15), 1 - Math.exp(-5 * dt));
      if (cheer) { root.updateMatrixWorld(true); const w = 2.45 + Math.sin(t * 11) * 0.2; raise('UpperArmL', 1, w); raise('UpperArmR', -1, w); }
      root.updateMatrixWorld(true);
      inv.copy(cloth.matrixWorld).invert();
      Object.values(J).forEach((j) => j.bone.getWorldPosition(j.p).applyMatrix4(inv));
      shape(skirtGeo, TOP, HEM, ROWS, t, 0);
      shape(hemGeo, HEM + 0.075, HEM - 0.01, 1, t, 0.012);
      ribbons.forEach((r) => {
        const p = r.geometry.attributes.position, s = r.userData.s;
        for (let i = 0; i <= SEG; i++) {
          const u = i / SEG, wave = Math.sin(t * 12 - u * 5 + s * 0.8);
          const back = Math.min(1, 0.12 + gust * 0.72);
          const y = -u * 1.15 * (1 - back * 0.78) + wave * 0.09 * u * gust;
          const z = -u * 1.15 * back * 0.85 - Math.sin(u * Math.PI) * 0.03;
          const x = s * u * 0.2 + Math.sin(t * 7 - u * 4 + s) * 0.06 * u * gust;
          for (let e = 0; e < 2; e++) p.setXYZ(i * 2 + e, x + (e - 0.5) * (0.14 + u * 0.06), y, z);
        }
        p.needsUpdate = true;
        r.geometry.computeVertexNormals();
      });
      lamp.rotation.z = Math.sin(t * 8) * 0.12 * (0.3 + gust);
      lamp.rotation.x = 0.35 * gust + Math.sin(t * 9.5) * 0.1 * gust;
    },
  };
}
