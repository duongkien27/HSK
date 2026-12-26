/* Nhân vật thư sinh Việt. Khung xương và động tác lấy từ model CC0 của Quaternius (scholar.glb);
   toàn bộ hình khối nhìn thấy là của mình (thusinh.glb): khăn đóng, áo ngũ thân gấm hoa chữ thọ, gùi sách,
   ống tên, đã nướng sẵn màu và bóng khuất. Vạt áo và dải lưng được tính theo chuyển động ở đây. */
import * as T from '../assets/vendor/three-games.min.js';

const DIR = new URL('../assets/games/models/', import.meta.url).href;
let silk;
const silkMap = () => {
  if (!silk) { silk = new T.TextureLoader().load(`${DIR}gam.webp${new URL(import.meta.url).search}`); silk.colorSpace = T.SRGBColorSpace; silk.wrapS = silk.wrapT = T.RepeatWrapping; silk.anisotropy = 4; }
  return silk;
};
silkMap();

/* Lượt vẽ phụ: 1 = ảnh soi xuống nước (y = 0), 2 = bóng nắng đổ trên mặt đất (y = 0) */
const PASS = { mode: { value: 0 }, time: { value: 0 }, sun: { value: new T.Vector3(-1, 1, 1) } };
const FLIP = new T.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
function extraPass(renderer, scene, camera, target, mode) {
  const groups = [].concat(target), group = groups[0];
  const hidden = scene.children.filter((o) => !groups.includes(o) && !o.isLight && o.visible), clear = renderer.autoClear;
  hidden.forEach((o) => { o.visible = false; });
  if (mode === 1) { group.updateMatrix(); group.matrix.premultiply(FLIP); group.matrixAutoUpdate = false; group.matrixWorldNeedsUpdate = true; }
  PASS.mode.value = mode; renderer.autoClear = false;
  renderer.render(scene, camera);
  PASS.mode.value = 0; renderer.autoClear = clear; group.matrixAutoUpdate = true;
  hidden.forEach((o) => { o.visible = true; });
}
export const drawReflection = (renderer, scene, camera, group, t) => { PASS.time.value = t; extraPass(renderer, scene, camera, group, 1); };
export const drawShadow = (renderer, scene, camera, group, sun) => { PASS.sun.value.copy(sun); extraPass(renderer, scene, camera, group, 2); };

/* Vật liệu có viền sáng hắt từ phía sau, để nhân vật tách khỏi phông như ánh đèn ngược trong phim.
   afloat: cắt phần chìm dưới mặt nước. */
export function filmMat(opt, rim = 0xffd9a8, power = 0.55, afloat = false) {
  const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.78, metalness: 0, transparent: true, depthFunc: 2 }, opt));
  const own = { uRim: { value: new T.Color(rim) }, uRimK: { value: power }, uAfloat: { value: afloat ? 1 : 0 }, uMode: PASS.mode, uTime: PASS.time, uSun: PASS.sun };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPos; uniform float uMode, uTime; uniform vec3 uSun;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp = modelMatrix * vec4(transformed, 1.0); vPos = wp.xyz;
        if (uMode > 0.5) {
          if (uMode < 1.5) wp.x += sin(wp.y * 9.0 + uTime * 2.6) * 0.05 * clamp(-wp.y * 1.6, 0.0, 1.0) + sin(wp.y * 21.0 - uTime * 3.4) * 0.018;
          else { wp.xz -= uSun.xz / uSun.y * wp.y; wp.y = 0.0; }
          mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
          if (uMode > 1.5) gl_Position.z = 0.9995 * gl_Position.w; // cùng một độ sâu để các phần chồng nhau không đậm lên
        }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPos; uniform vec3 uRim; uniform float uRimK, uMode, uTime, uAfloat;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uMode < 0.5 ? uAfloat * vPos.y < -0.001 * uAfloat && uAfloat > 0.5 : uMode < 1.5 && vPos.y > 0.0) discard;')
      .replace('#include <opaque_fragment>', `float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
        outgoingLight += uRim * uRimK * rimF * (0.35 + 0.65 * clamp(normal.y * 0.7 + 0.5, 0.0, 1.0)) * (0.25 + diffuseColor.rgb);
        #include <opaque_fragment>
        if (uMode > 1.5) gl_FragColor = vec4(0.07, 0.045, 0.02, mix(0.72, 0.02, clamp(vPos.y / 2.9, 0.0, 1.0)));
        else if (uMode > 0.5) { float h = -vPos.y; gl_FragColor.rgb *= 0.62; gl_FragColor.a = clamp(0.86 - h * 0.2, 0.0, 1.0) * (0.72 + 0.28 * sin(h * 26.0 + uTime * 3.0 + vPos.x * 1.5)); }`);
  };
  m.customProgramCacheKey = () => 'film';
  return m;
}

export function buildScholar(gltf, look, { quiver = false, rim = 0xffd9a8, power = 0.55 } = {}) {
  const root = T.cloneSkinned(gltf.scene);
  root.updateMatrixWorld(true);
  const bone = (n) => root.getObjectByName(n);
  let skeleton;
  root.traverse((o) => { if (o.isMesh) { o.visible = false; if (o.isSkinnedMesh) skeleton = skeleton || o.skeleton; } }); // chỉ mượn xương

  const map = (() => { let t; look.scene.traverse((o) => { if (o.isMesh) t = o.material.map; }); t.anisotropy = 4; return t; })();
  const skin = filmMat({ map, emissiveMap: map, emissive: 0x2c2826 }, rim, power), shoes = filmMat({ map, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 4000 }, rim, power);
  // Đặt từng phần theo toạ độ ở tư thế gốc rồi attach() vào xương để giữ nguyên vị trí.
  const wear = (boneName, obj) => { root.add(obj); obj.updateMatrixWorld(true); bone(boneName).attach(obj); return obj; };
  // Tay nặn ở tư thế chữ T (tư thế buộc xương), khác tư thế đứng sẵn của model, nên quy đổi qua ma trận buộc.
  const inverse = (n) => skeleton.boneInverses[skeleton.bones.indexOf(bone(n))];
  const toBind = bone('Torso').matrixWorld.clone().multiply(inverse('Torso')).invert();
  const wearBind = (n, obj) => { obj.updateMatrix(); obj.matrix.premultiply(toBind).premultiply(inverse(n)); obj.matrix.decompose(obj.position, obj.quaternion, obj.scale); bone(n).add(obj); };
  const piece = (name, m = skin) => { const o = look.scene.getObjectByName(`p_${name}`).clone(true); o.traverse((x) => { if (x.isMesh) { x.material = m; x.castShadow = true; x.frustumCulled = false; } }); return o; };
  ['Head', 'Torso', 'Hips'].forEach((n) => wear(n, piece(n)));
  ['UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR', 'FistL', 'FistR'].forEach((n) => wearBind(n, piece(n)));
  ['LowerLegL', 'LowerLegR', 'FootL', 'FootR'].forEach((n) => wear(n, piece(n, shoes)));
  let lamp = null;
  if (quiver) wear('Torso', piece('quiver'));
  else {
    const pack = new T.Group(); pack.add(piece('pack'));
    lamp = new T.Group(); lamp.position.set(0.49, 2.03, -0.47);
    lamp.add(piece('lamp', filmMat({ map, emissiveMap: map, emissive: 0xffffff }, rim, 0))); pack.add(lamp);
    wear('Torso', pack);
  }

  /* Dải thắt lưng buông bên hông */
  const SEG = 9, sash = filmMat({ color: 0xb42a24, side: T.DoubleSide }, rim, power);
  const ribbons = [-1, 1].map((s) => {
    const r = new T.Mesh(new T.PlaneGeometry(0.17, 0.85, 1, SEG), sash);
    r.castShadow = true; r.frustumCulled = false; r.position.set(0.2, 1.19, 0.27); r.rotation.y = 0.45; r.userData = { s };
    return wear('Hips', r);
  });

  /* Vạt áo: lưới mềm, mỗi khung hình được đẩy theo vị trí hai chân */
  const ROWS = 9, COLS = 54, TOP = 1.2, HEM = 0.36;
  const shade = (geo, f) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(Math.floor(i / (COLS + 1)), i % (COLS + 1)); c.set([k, k, k * 1.02], i * 3); } geo.setAttribute('color', new T.BufferAttribute(c, 3)); };
  const cloth = new T.Group(), clothMesh = (rows, opt) => { const o = new T.Mesh(new T.CylinderGeometry(1, 1, 1, COLS, rows, true), filmMat(Object.assign({ side: T.DoubleSide, vertexColors: true }, opt), rim, power)); o.castShadow = true; o.frustumCulled = false; cloth.add(o); return o; };
  const FOLDS = 9, fold = (c) => Math.sin((c / COLS) * Math.PI * 2 * FOLDS);
  const skirt = clothMesh(ROWS, { map: silkMap() }), hem = clothMesh(1, { color: 0xf2e6cc }), skirtGeo = skirt.geometry, hemGeo = hem.geometry;
  { const uv = skirtGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3 + 0.25, uv.getY(i) * 1.15); }
  shade(skirtGeo, (r, c) => { const d = r / ROWS; return (0.62 + 0.38 * Math.min(1, d * 2.6)) * (0.88 + 0.12 * fold(c) * Math.min(1, d * 1.6)); });
  shade(hemGeo, (r, c) => 0.9 + 0.1 * fold(c));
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
        const rad = 0.31 + 0.13 * d + out + 0.03 * d * Math.sin(ang * FOLDS);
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
      shape(hemGeo, HEM + 0.075, HEM - 0.01, 1, t, 0.02);
      ribbons.forEach((r) => {
        const p = r.geometry.attributes.position, s = r.userData.s;
        for (let i = 0; i <= SEG; i++) {
          const u = i / SEG, wave = Math.sin(t * 12 - u * 5 + s * 0.8);
          const back = Math.min(1, 0.12 + gust * 0.72);
          const y = -u * 0.85 * (1 - back * 0.78) + wave * 0.09 * u * gust;
          const z = -u * 0.85 * back * 0.85 - Math.sin(u * Math.PI) * 0.03;
          const x = s * u * 0.2 + Math.sin(t * 7 - u * 4 + s) * 0.06 * u * gust;
          for (let e = 0; e < 2; e++) p.setXYZ(i * 2 + e, x + (e - 0.5) * (0.14 + u * 0.06), y, z);
        }
        p.needsUpdate = true;
        r.geometry.computeVertexNormals();
      });
      if (!lamp) return;
      lamp.rotation.z = Math.sin(t * 8) * 0.12 * (0.3 + gust);
      lamp.rotation.x = 0.35 * gust + Math.sin(t * 9.5) * 0.1 * gust;
    },
  };
}
