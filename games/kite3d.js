/* Bắn chữ — thư sinh bắn cung hạ diều (Three.js/WebGL). Đề cho nghĩa tiếng Việt,
   bốn con diều mang chữ Hán bay lượn; chạm vào diều mang đúng chữ để bắn. */
import * as T from '../assets/vendor/three-games.min.js';
import { buildScholar } from './scholar.js';
import { at, box, cities, cone, merge, tileRoof, toGroup } from './vietnam.js';
import { Particles, canvasTexture, createShell, damp, lambert, makeHanziQuestion, brief, fitText, pick, rand, shuffled } from './shell.js';

const RUN_LENGTH = 20;
const DIFFS = {
  easy: { time: 11, drift: 0.7 },
  normal: { time: 8, drift: 1 },
  hard: { time: 5.5, drift: 1.45 },
};
const KITE_Z = -14;
const SIZE = 4.7;
const CONFETTI = [0xe2463c, 0xffc83d, 0x3fa6d8, 0x57b86b, 0xffffff, 0xf08fb0];
const PALETTES = [
  ['#e2463c', '#ffc83d', '#7d1420'], ['#2f7fc1', '#ffe08a', '#143a66'],
  ['#2f9e6b', '#ffd45c', '#12503a'], ['#f08a2c', '#fff0c9', '#8a3a0c'],
  ['#8a55b8', '#ffc9de', '#452066'],
];

/* ---------- Diều giấy ---------- */
const TX = 512;
const KITES = {
  // Mỗi kiểu: đường viền thân diều trong khung 512x512, và hoạ tiết phụ.
  swallow(c) {
    c.moveTo(256, 40); c.quadraticCurveTo(300, 60, 318, 120); c.quadraticCurveTo(430, 92, 502, 176); c.quadraticCurveTo(470, 262, 372, 262);
    c.quadraticCurveTo(388, 330, 350, 372); c.lineTo(420, 494); c.lineTo(300, 416); c.lineTo(256, 430); c.lineTo(212, 416); c.lineTo(92, 494); c.lineTo(162, 372);
    c.quadraticCurveTo(124, 330, 140, 262); c.quadraticCurveTo(42, 262, 10, 176); c.quadraticCurveTo(82, 92, 194, 120); c.quadraticCurveTo(212, 60, 256, 40);
  },
  diamond(c) { c.moveTo(256, 14); c.lineTo(490, 232); c.lineTo(256, 498); c.lineTo(22, 232); c.closePath(); },
  butterfly(c) {
    c.moveTo(256, 92); c.bezierCurveTo(330, 0, 520, 20, 500, 150); c.bezierCurveTo(500, 220, 450, 250, 410, 262); c.bezierCurveTo(490, 300, 470, 430, 380, 460);
    c.bezierCurveTo(320, 478, 284, 440, 256, 408); c.bezierCurveTo(228, 440, 192, 478, 132, 460); c.bezierCurveTo(42, 430, 22, 300, 102, 262); c.bezierCurveTo(62, 250, 12, 220, 12, 150); c.bezierCurveTo(-8, 20, 182, 0, 256, 92);
  },
  octagon(c) { for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; c[i ? 'lineTo' : 'moveTo'](256 + Math.sin(a) * 242, 256 + Math.cos(a) * 242); } c.closePath(); },
};

function drawKite(ctx, kind, [main, second, line], hanzi, key) {
  ctx.clearRect(0, 0, TX, TX);
  ctx.save();
  ctx.beginPath(); KITES[kind](ctx); ctx.closePath();
  ctx.fillStyle = main; ctx.fill();
  ctx.save(); ctx.clip();
  // Hoạ tiết vân mây/khoang màu đối xứng.
  ctx.strokeStyle = second; ctx.lineWidth = 15;
  [250, 212].forEach((r) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; ctx.beginPath(); ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 34, 0, 6.3); ctx.stroke(); } });
  ctx.fillStyle = second;
  [[90, 180], [422, 180], [110, 480], [402, 480], [256, 60]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 24, 0, 6.3); ctx.fill(); });
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = line; ctx.lineWidth = 11; ctx.beginPath(); KITES[kind](ctx); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(256, 246, 158, 0, 6.3); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = line; ctx.stroke();
  const chars = [...hanzi], cols = chars.length <= 1 ? 1 : 2, rows = Math.ceil(chars.length / cols);
  const size = chars.length === 1 ? 212 : rows === 1 ? 136 : 118;
  ctx.fillStyle = '#26131c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${size}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
  chars.forEach((ch, i) => {
    const row = Math.floor(i / cols), inRow = Math.min(cols, chars.length - row * cols);
    ctx.fillText(ch, 256 + ((i % cols) - (inRow - 1) / 2) * size * 1.02, 252 + (row - (rows - 1) / 2) * size * 1.02);
  });
  if (key) {
    ctx.beginPath(); ctx.arc(256, 424, 34, 0, 6.3); ctx.fillStyle = line; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 44px sans-serif'; ctx.fillText(key, 256, 427);
  }
  ctx.restore();
}

const TAIL = 12;
class Kite {
  constructor(shared) {
    this.root = new T.Group();
    this.body = new T.Group();
    this.root.add(this.body);
    const cv = document.createElement('canvas'); cv.width = cv.height = TX;
    this.ctx = cv.getContext('2d');
    this.tex = new T.CanvasTexture(cv); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = lambert(0x8c8880, { map: this.tex, emissiveMap: this.tex, emissive: 0xd8d2c8, side: T.DoubleSide, transparent: true, depthWrite: false, fog: false });
    this.sail = new T.Mesh(shared.sail, this.mat);
    this.body.add(this.sail);
    const bar = new T.Mesh(shared.bar, shared.wood); bar.position.set(0, 0, -0.1); this.body.add(bar);
    this.tails = [-1, 1].map((s) => {
      const m = new T.Mesh(new T.PlaneGeometry(0.2, 1, 1, TAIL), lambert(0xffffff, { side: T.DoubleSide, fog: false, emissive: 0x30201a }));
      m.frustumCulled = false; m.userData.s = s; this.root.add(m); return m;
    });
    this.ring = new T.Mesh(shared.ring, new T.MeshBasicMaterial({ color: 0xffe25a, transparent: true, opacity: 0, fog: false }));
    this.ring.position.z = 0.25; this.body.add(this.ring);
    this.line = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(33), 3)), shared.string);
    this.line.frustumCulled = false;
    this.pos = new T.Vector3(); this.vel = new T.Vector3(); this.slot = new T.Vector3();
    this.phase = rand(0, 6); this.state = 'off'; this.tailLen = 3;
    this.kinds = Object.keys(KITES);
    this.show(false);
  }
  show(v) { this.root.visible = v; this.line.visible = v; }
  setup(hanzi, index, key) {
    const pal = PALETTES[(index + Math.floor(rand(0, 5))) % 5];
    drawKite(this.ctx, this.kinds[index % 4], pal, hanzi, key);
    this.tex.needsUpdate = true;
    this.hanzi = hanzi;
    this.tails.forEach((t, i) => t.material.color.set(pal[i]));
    this.mat.color.set(0x8c8880); this.mat.emissive.set(0xd8d2c8);
    this.ring.material.opacity = 0;
    this.spin = 0; this.roll = 0; this.glow = false; this.scale = 1;
    this.state = 'in'; this.cut = false; this.t = 0;
    this.show(true);
  }
  apply(t, anchorX) {
    this.root.position.copy(this.pos);
    this.root.scale.setScalar(this.scale);
    this.body.rotation.set(-0.1 + Math.sin(t * 1.9 + this.phase) * 0.12, Math.sin(t * 1.3 + this.phase) * 0.22 - this.vel.x * 0.03, Math.sin(t * 1.6 + this.phase * 2) * 0.09 - this.vel.x * 0.05 + this.roll);
    this.ring.material.opacity = damp(this.ring.material.opacity, this.glow ? 0.65 + 0.35 * Math.sin(t * 12) : 0, 10, 0.016);
    this.tails.forEach((m) => {
      const p = m.geometry.attributes.position, s = m.userData.s;
      for (let i = 0; i <= TAIL; i++) {
        const u = i / TAIL, w = Math.sin(t * 7 - u * 6 + this.phase + s) * u;
        const x = s * 0.42 + w * 0.42 - this.vel.x * u * 0.22 + s * u * 0.25, y = -SIZE * 0.4 - u * this.tailLen * (1 - Math.min(0.5, Math.abs(this.vel.y) * 0.04)) - this.vel.y * u * 0.1;
        for (let e = 0; e < 2; e++) p.setXYZ(i * 2 + e, x + (e - 0.5) * 0.34 * (1 - u * 0.4), y, -0.15 + Math.cos(t * 6 - u * 5 + this.phase) * u * 0.5);
      }
      p.needsUpdate = true; m.geometry.computeVertexNormals();
    });
    this.line.visible = this.root.visible && !this.cut;
    if (this.line.visible) {
      const p = this.line.geometry.attributes.position;
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        p.setXYZ(i, T.MathUtils.lerp(this.pos.x, anchorX, u), T.MathUtils.lerp(this.pos.y - 0.3, -8, u) - Math.sin(u * Math.PI) * 1.4, T.MathUtils.lerp(this.pos.z - 0.2, -34, u));
      }
      p.needsUpdate = true;
    }
  }
}

/* ---------- Cố đô Huế: sông Hương, Ngọ Môn, Kỳ Đài ---------- */
const bell = (v, c, w) => Math.exp(-Math.pow((v - c) / w, 2));
const BANK = -6.4, RIVER_Z = -37;
function height(x, z) {
  const n = Math.sin(x * 0.21 + z * 0.13) * 0.5 + Math.sin(x * 0.09 - z * 0.17 + 2) * 0.5;
  const flat = bell(z, -64, 17); // khu thành phẳng
  let h = BANK + n * 0.5 * (1 - flat) - 3.6 * bell(z, RIVER_Z + 1.5 * Math.sin(x * 0.05), 8.5);
  h += 17 * bell(z, -122, 21) * (0.62 + 0.42 * Math.sin(x * 0.052 + 4.4) + 0.16 * Math.sin(x * 0.13));
  return h;
}

class Valley {
  constructor(scene, models) {
    this.scene = scene;
    scene.fog = new T.Fog(0xffd9ae, 48, 185);
    scene.add(new T.HemisphereLight(0xfff0dc, 0x8a6a4a, 1.75));
    this.sun = new T.DirectionalLight(0xffdca8, 2.5);
    this.sun.position.set(-14, 16, 12); this.sun.target.position.set(0, 0, 0);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -8, near: 1, far: 50 });
    this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.03;
    scene.add(this.sun, this.sun.target);
    this.buildSky(); this.buildTerrain(); this.buildCitadel(); this.buildTrees(models); this.buildHill(models); this.buildAir();
  }
  buildSky() {
    this.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: { time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP;
        void main(){ vec3 d = normalize(vP); float y = d.y;
          vec3 c = mix(vec3(1.0,0.72,0.42), vec3(0.98,0.84,0.66), smoothstep(-0.05,0.1,y));
          c = mix(c, vec3(0.42,0.74,0.86), smoothstep(0.08,0.36,y)); c = mix(c, vec3(0.13,0.42,0.68), smoothstep(0.34,0.85,y));
          float s = max(dot(d, normalize(vec3(-0.36, 0.17, -1.0))), 0.0);
          c += vec3(1.0,0.82,0.5) * (smoothstep(0.9983,0.9988,s) * 0.8 + pow(s, 24.0) * 0.28);
          c = c * c;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const sky = new T.Mesh(new T.SphereGeometry(280, 32, 20), this.skyMat);
    sky.renderOrder = -10; this.scene.add(sky);
  }
  buildTerrain() {
    const geo = new T.PlaneGeometry(300, 150, 110, 74); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -86);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
    const low = [0x9cc35a, 0xb3c95c, 0x8ab653, 0xc6cf68], mid = [0x6f9f5a, 0x86ad5e, 0x5f9160], high = [0x7f95a0, 0x8aa0a4], mud = 0xc9ad78;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = height(x, z); p.setY(i, h);
      const n = 0.5 + 0.5 * Math.sin(x * 0.33 + z * 0.27 + Math.sin(x * 0.12) * 3), set = h < BANK + 1.6 ? low : h < 2 ? mid : high;
      c.set(h < BANK - 0.7 ? mud : set[Math.floor(n * 0.999 * set.length)]); c.toArray(col, i * 3);
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    this.scene.add(new T.Mesh(geo, lambert(0xffffff, { vertexColors: true, flatShading: true })));
  }
  buildCitadel() {
    const V = cities({ glow: 0.25 }), add = (parts, x, z, ry = 0, k = 1, y = BANK) => { const g = toGroup(parts); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); this.scene.add(g); return g; };
    this.gate = add(V.ngoMon(), 0, -62);
    this.flag = add(V.kyDai(), 0, -54);
    [-1, 1].forEach((s) => add(V.rampart(70), s * 47, -64, 0, 1.15));
    // Điện Thái Hoà và các mái cung điện phía sau
    [[-9, -84, 1.5], [15, -86, 1.35], [-31, -80, 1.1], [36, -82, 1.2]].forEach(([x, z, k]) => add(V.palace(), x, z, 0, k));
    // Sông Hương
    this.waterMat = new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, fogColor: { value: new T.Color(0xffd9ae) } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform float time; uniform vec3 fogColor;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float w = n(vW.xz * vec2(0.35, 1.7) + time * vec2(0.35, 0.2)) * 0.6 + n(vW.xz * vec2(0.9, 3.6) - time * vec2(0.3, 0.4)) * 0.4;
          vec3 c = mix(vec3(0.10,0.36,0.46), vec3(0.32,0.60,0.62), w);
          float path = exp(-pow((vW.x + 14.0) / 9.0, 2.0)); c += vec3(1.0,0.74,0.4) * smoothstep(0.58, 0.72, w) * (0.18 + path * 0.9);
          gl_FragColor = vec4(mix(c, fogColor, 0.12), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const water = new T.Mesh(new T.PlaneGeometry(300, 26), this.waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, BANK - 1.25, RIVER_Z); this.scene.add(water);
    // Thuyền rồng xuôi dòng
    const hull = new T.BoxGeometry(7, 0.9, 1.9, 20, 1, 1), p = hull.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 3.5; p.setZ(i, p.getZ(i) * (1 - Math.pow(Math.abs(u), 3) * 0.8)); p.setY(i, p.getY(i) + Math.pow(Math.abs(u), 3) * 0.7); }
    hull.computeVertexNormals();
    this.boats = [[-20, RIVER_Z + 2, 0.7], [16, RIVER_Z - 3, 0.55], [48, RIVER_Z + 1, 0.8]].map(([x, z, v]) => {
      const b = add([[hull, V.M.wood], [merge([box(3.8, 1.15, 1.35, -0.2, 0.95)]), V.M.lit], [merge([-1, 1].flatMap((s) => [-2.1, -1.1, -0.1, 0.9, 1.7].map((q) => box(0.1, 1.2, 0.1, q, 0.95, s * 0.72)))), V.M.red], [tileRoof(4.7, 2.3, 0.55, 1.55, { ends: 0.25 }), V.M.yellow], [merge([cone(0.3, 1.3, 5, 3.5, 1.5, 0, 0, 0, -0.5), at(new T.SphereGeometry(0.38, 8, 6), 3.8, 2.1), cone(0.22, 1.1, 5, -3.5, 1.5, 0, 0, 0, 0.6)]), V.M.gold]], x, z, 0, 1, BANK - 1);
      b.userData.v = v; return b;
    });
  }
  buildTrees(models) {
    const leaf = [0x5c9a4c, 0xe2452e, 0x7fb357, 0x4b8450].map((c) => lambert(c, { flatShading: true })), bark = lambert(0x6b432c), M = new T.Object3D();
    const lists = {};
    for (let i = 0; i < 520; i++) {
      const x = rand(-105, 105), z = rand(-118, -28), h = height(x, z);
      if (h < BANK - 0.5) continue;
      if (z > -94 && z < -46 && (Math.abs(x) < 26 || Math.random() < 0.6)) continue; // chừa khu Ngọ Môn
      const far = z < -98, k = pick(far ? ['tree_pine', 'tree_pine_tall', 'tree_fat'] : ['tree_oak', 'tree_fat', 'tree_oak']) + '|' + (far ? pick([0, 3]) : pick([0, 1, 2, 3]));
      M.position.set(x, h - 0.1, z); M.rotation.set(0, rand(0, 6), 0); M.scale.setScalar(rand(1.5, 3)); M.updateMatrix();
      (lists[k] = lists[k] || []).push(M.matrix.clone());
    }
    Object.entries(lists).forEach(([k, list]) => {
      const [name, li] = k.split('|');
      models[name].scene.updateMatrixWorld(true);
      models[name].scene.traverse((o) => {
        if (!o.isMesh) return;
        const hsl = o.material.color.getHSL({}), m = new T.InstancedMesh(o.geometry, hsl.h > 0.3 && hsl.h < 0.56 ? leaf[li] : bark, list.length);
        list.forEach((x, i) => m.setMatrixAt(i, x.clone().multiply(o.matrixWorld)));
        m.frustumCulled = false; this.scene.add(m);
      });
    });
    this.leaf = leaf; this.bark = bark;
  }
  buildHill(models) {
    const geo = new T.SphereGeometry(17, 40, 22, 0, 6.3, 0, 1.2); geo.scale(1, 0.32, 0.62);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 0.9) * 0.06 + Math.sin(p.getZ(i) * 1.3) * 0.05);
    geo.computeVertexNormals();
    const hill = new T.Mesh(geo, lambert(0x9cba55)); hill.position.set(0, -5.42, 1.5); hill.receiveShadow = true; this.scene.add(hill);
    const surf = (x, z) => { const u = 1 - (x / 17) ** 2 - ((z - 1.5) / 10.54) ** 2; return u > 0 ? -5.42 + 5.44 * Math.sqrt(u) : -20; };
    const M = new T.Object3D(), blades = [], N = 1500;
    for (let i = 0; i < N; i++) {
      const x = rand(-12, 12), z = rand(-5, 6);
      if (Math.hypot(x, z) < 0.9) continue;
      M.position.set(x, surf(x, z) - 0.03, z); M.rotation.set(rand(-0.2, 0.2), rand(0, 6), rand(-0.25, 0.25)); M.scale.set(1, rand(0.5, 1.5), 1); M.updateMatrix(); blades.push(M.matrix.clone());
    }
    const blade = new T.PlaneGeometry(0.07, 0.6, 1, 2); blade.translate(0, 0.3, 0);
    const bp = blade.attributes.position; for (let i = 0; i < bp.count; i++) if (bp.getY(i) > 0.5) bp.setX(i, 0);
    this.grassMat = lambert(0xb9cf62, { side: T.DoubleSide });
    this.grassMat.onBeforeCompile = (sh) => {
      sh.uniforms.uT = this.wind = { value: 0 };
      sh.vertexShader = `uniform float uT;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat gx = instanceMatrix[3][0] * 0.6 + instanceMatrix[3][2]; transformed.x += position.y * position.y * (0.35 + 0.35 * sin(uT * 2.6 - gx));');
    };
    const grass = new T.InstancedMesh(blade, this.grassMat, blades.length); blades.forEach((m, i) => grass.setMatrixAt(i, m));
    grass.frustumCulled = false; grass.receiveShadow = true; this.scene.add(grass);

    const place = (name, x, z, s, f) => {
      const o = models[name].scene.clone(true);
      o.traverse((m) => { if (m.isMesh) { m.castShadow = true; const h = m.material.color.getHSL({}); if (f) m.material = f(h, m.material); } });
      o.position.set(x, surf(x, z) - 0.05, z); o.scale.setScalar(s); o.rotation.y = rand(0, 6); this.scene.add(o); return o;
    };
    const green = (h) => h.h > 0.3 && h.h < 0.56;
    this.side = [
      place('tree_oak', -6.6, -1.2, 3.7, (h) => (green(h) ? this.leaf[1] : this.bark)), place('tree_oak', 7.4, -1.4, 4, (h) => (green(h) ? this.leaf[2] : this.bark)),
      place('tree_fat', 11.4, -2.2, 3.6, (h) => (green(h) ? this.leaf[2] : this.bark)), place('tree_fat', -11.2, -2, 3.6, (h) => (green(h) ? this.leaf[2] : this.bark)),
    ];
    const rock = lambert(0xa89f90, { flatShading: true });
    [[-3.1, -0.4, 2.2], [3.6, 0.5, 2.6], [-4.4, 2.4, 2.8], [4.9, 2.6, 2]].forEach(([x, z, s]) => place('rock_small', x, z, s, () => rock));
    for (let i = 0; i < 12; i++) place('flower_red', rand(-6, 6), rand(0.2, 4), rand(1.4, 2.2), (h, m) => (green(h) ? this.leaf[3] : m));
  }
  buildAir() {
    const tex = canvasTexture(256, 128, (c) => { [[70, 80, 38], [110, 62, 48], [155, 70, 42], [190, 86, 30], [130, 88, 44]].forEach(([x, y, r]) => { const g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,250,240,.95)'); g.addColorStop(1, 'rgba(255,240,220,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); });
    this.clouds = Array.from({ length: 16 }, (_, i) => {
      const mist = i > 8, s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, opacity: mist ? 0.5 : 0.85, depthWrite: false, fog: false }));
      const k = mist ? rand(30, 55) : rand(26, 50);
      s.scale.set(k, k * (mist ? 0.22 : 0.42), 1);
      s.position.set(rand(-110, 110), mist ? rand(-5, -2) : rand(28, 66), mist ? rand(-104, -92) : rand(-170, -130));
      s.userData.v = mist ? rand(0.5, 1.2) : rand(0.8, 1.6);
      this.scene.add(s); return s;
    });
    // Đàn nhạn bay chữ V.
    const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.25, 0, 0, -0.35, 1.3, 0, -0.1]), 3)); wing.computeVertexNormals();
    const ink = new T.MeshBasicMaterial({ color: 0x4a3a44, side: T.DoubleSide, fog: false });
    this.geese = new T.Group();
    this.birds = Array.from({ length: 9 }, (_, i) => {
      const b = new T.Group(), k = Math.ceil(i / 2), s = i % 2 ? 1 : -1;
      const l = new T.Mesh(wing, ink), r = new T.Mesh(wing, ink); l.scale.x = -1; b.add(l, r);
      b.position.set(-k * 1.9, k * 0.12, s * k * 1.6); b.rotation.y = Math.PI / 2; b.userData = { l, r, p: k * 0.5 }; this.geese.add(b); return b;
    });
    this.geese.position.set(-70, 24, -95); this.scene.add(this.geese);
    const N = 70, lg = new T.CircleGeometry(0.11, 5); lg.scale(1, 0.6, 1);
    this.leaves = new T.InstancedMesh(lg, new T.MeshBasicMaterial({ side: T.DoubleSide }), N); this.leaves.frustumCulled = false;
    this.leafData = Array.from({ length: N }, (_, i) => { this.leaves.setColorAt(i, new T.Color(pick([0xe2452e, 0xff6a4a, 0xf7c64a]))); return { x: rand(-13, 13), y: rand(-1, 11), z: rand(-15, 5), v: rand(0.5, 1.2), p: rand(0, 6) }; });
    this.scene.add(this.leaves); this.M = new T.Object3D();
  }
  update(t, dt) {
    if (this.wind) this.wind.value = t;
    this.waterMat.uniforms.time.value = t;
    this.boats.forEach((b, i) => { b.position.x += dt * b.userData.v; if (b.position.x > 70) b.position.x = -70; b.rotation.z = Math.sin(t * 0.9 + i) * 0.02; });
    this.clouds.forEach((c) => { c.position.x += dt * c.userData.v; if (c.position.x > 125) c.position.x = -125; });
    this.geese.position.x += dt * 5; if (this.geese.position.x > 95) this.geese.position.set(-95, rand(18, 32), -95);
    this.birds.forEach((b) => { const a = Math.sin(t * 5 + b.userData.p) * 0.5; b.userData.r.rotation.z = a; b.userData.l.rotation.z = -a; });
    this.leafData.forEach((l, i) => {
      l.x += dt * (1.6 + Math.sin(t + l.p)); l.y -= dt * l.v * 0.6; if (l.x > 13) l.x = -13; if (l.y < -1.5) l.y = 11;
      this.M.position.set(l.x, l.y + Math.sin(t * 2 + l.p) * 0.2, l.z); this.M.rotation.set(t * l.v * 2, t * l.v + l.p, l.p); this.M.updateMatrix(); this.leaves.setMatrixAt(i, this.M.matrix);
    });
    this.leaves.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- Cung tên ---------- */
const UP = new T.Vector3(0, 1, 0);
function buildBow() {
  const g = new T.Group(), wood = lambert(0x8f4a22), gold = lambert(0xf0b93a, { emissive: 0x3a2600 });
  // Cung phản khúc: cánh cong vào rồi vểnh ra ở hai đầu. Trục bắn là +z.
  const N = 26, H = 1.05;
  const pt = (u) => new T.Vector3(0, u * H, 0.12 - 0.42 * u * u + 0.3 * Math.pow(Math.abs(u), 6));
  for (let i = 0; i < N; i++) {
    const a = pt(-1 + (2 * i) / N), b = pt(-1 + (2 * (i + 1)) / N), len = a.distanceTo(b), r = 0.052 - 0.026 * Math.abs(-1 + (2 * i + 1) / N);
    const m = new T.Mesh(new T.CylinderGeometry(r, r, len * 1.15, 8), Math.abs(i - N / 2 + 0.5) < 2.6 ? gold : wood);
    m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); m.castShadow = true; g.add(m);
  }
  const strings = [0, 1].map(() => { const m = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 1, 5), new T.MeshBasicMaterial({ color: 0xfff6dd })); g.add(m); return m; });
  const d = new T.Vector3(), tips = [pt(1), pt(-1)];
  g.userData.setDraw = (nock) => strings.forEach((s, i) => { d.copy(nock).sub(tips[i]); s.position.copy(tips[i]).addScaledVector(d, 0.5); s.scale.y = d.length(); s.quaternion.setFromUnitVectors(UP, d.normalize()); });
  return g;
}
function buildArrow() {
  const g = new T.Group();
  const add = (geo, m, z) => { const o = new T.Mesh(geo, m); o.rotation.x = Math.PI / 2; o.position.z = z; g.add(o); return o; };
  add(new T.CylinderGeometry(0.022, 0.022, 1.3, 6), lambert(0xe9d3a0), 0);
  add(new T.ConeGeometry(0.06, 0.2, 8), lambert(0x50545e), 0.74);
  for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.PlaneGeometry(0.16, 0.3), lambert(0xe2463c, { side: T.DoubleSide })); f.position.z = -0.5; f.rotation.set(Math.PI / 2, (i * Math.PI) / 3, 0, 'ZXY'); f.rotation.set(-Math.PI / 2, 0, 0); const h = new T.Group(); h.rotation.z = (i * Math.PI) / 3; h.add(f); f.rotation.set(Math.PI / 2, Math.PI / 2, 0); g.add(h); }
  return g;
}

/* ---------- Game ---------- */
export function startKite3D({ deck, pool, diff, speak, onExit }) {
  const cfg = DIFFS[diff] || DIFFS.normal;
  return createShell({
    theme: 'g3-kite', loadingText: 'Đang thả diều…', bestKey: 'hsk_kite_best_v1',
    models: ['scholar', 'tree_oak', 'tree_fat', 'tree_pine', 'tree_pine_tall', 'rock_small', 'flower_red'],
    labels: { win: 'Thần tiễn!', lose: 'Hết tên rồi!', again: 'Bắn lại' }, speak, onExit, run,
  });

  function run(sh, assets) {
    const { root, $, sfx, renderer, later, popup } = sh;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 420);
    const valley = new Valley(scene, assets);
    const particles = new Particles(scene, 600);
    const showKeys = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sail = new T.PlaneGeometry(SIZE, SIZE, 10, 1), sp = sail.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setZ(i, -Math.abs(sp.getX(i)) * 0.16);
    sail.computeVertexNormals();
    const shared = { sail, bar: new T.BoxGeometry(0.07, SIZE * 0.92, 0.05), wood: lambert(0x9a6a3c), ring: new T.TorusGeometry(SIZE * 0.335, 0.09, 8, 48), string: new T.LineBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.55, fog: false }) };
    shared.ring.translate(0, SIZE * 0.02, 0);
    const kites = Array.from({ length: 8 }, () => { const k = new Kite(shared); scene.add(k.root, k.line); return k; });
    let active = [];

    /* Thư sinh và cung */
    const hero = new T.Group(); scene.add(hero);
    const scholar = buildScholar(assets.scholar, { quiver: true });
    scholar.root.scale.setScalar(0.8); hero.add(scholar.root);
    const mixer = new T.AnimationMixer(scholar.root);
    const clip = (n) => mixer.clipAction(assets.scholar.animations.find((a) => a.name === n));
    const idle = clip('Idle'), hurt = clip('RecieveHit'), death = clip('Death');
    hurt.setLoop(T.LoopOnce); death.setLoop(T.LoopOnce); death.clampWhenFinished = true; idle.play();
    mixer.addEventListener('finished', (e) => { if (e.action === hurt) { idle.reset().play(); hurt.crossFadeTo(idle, 0.2); } });
    const bow = buildBow(); scene.add(bow); bow.scale.setScalar(1.18);
    const nocked = buildArrow(); scene.add(nocked);
    const flying = buildArrow(); flying.visible = false; scene.add(flying);

    let mode = 'count', portrait = true, halfW = 6, shake = 0, tickAt = 0, posing = 0;
    let queue, qIndex, score, combo, maxCombo, lives, right, missed, q = null, resolved = true, left = 0, reload = 0, shot = null;
    const stance = new T.Vector3(), aim = new T.Vector3(0, 0.35, -1).normalize(), aimGoal = aim.clone();
    const card = $('.g3-word'), bar = document.createElement('i');
    bar.className = 'g3-time'; card.append(bar);

    sh.resize = (w, h) => {
      camera.aspect = w / h; portrait = w / h < 0.9;
      camera.fov = portrait ? 58 : 44; camera.updateProjectionMatrix();
      halfW = 24.5 * Math.tan((camera.fov / 2) * Math.PI / 180) * camera.aspect;
      particles.mat.uniforms.scale.value = h * sh.pixelRatio;
      valley.gate.position.x = portrait ? 4.5 : 9; valley.flag.position.x = portrait ? -13 : -16;
      valley.side[0].position.x = portrait ? -4.7 : -9.8; valley.side[1].position.x = portrait ? 4.9 : 10.4;
      hero.position.x = portrait ? -1.15 : -3;
      active.forEach((k, i) => slotFor(k, i));
      clearCard();
    };
    sh.canPause = () => mode === 'play' || mode === 'count';
    sh.lowQuality = () => { valley.sun.castShadow = false; };

    // Hạ các con diều vừa đủ để không con nào bay khuất sau thẻ đề bài.
    const rest = new T.PerspectiveCamera(), top = new T.Vector3();
    function clearCard() {
      if (!active.length || !card.classList.contains('ask')) return;
      const h = root.clientHeight, edge = card.offsetTop + card.offsetHeight + 4;
      rest.copy(camera, false);
      rest.position.set(portrait ? 0.2 : 0.4, portrait ? 3.5 : 3, portrait ? 10.2 : 9.8); rest.lookAt(0, portrait ? 6.1 : 4.7, KITE_Z);
      rest.updateMatrixWorld(true);
      const hidden = (d) => active.some((k) => (1 - top.set(k.slot.x, k.slot.y - d + SIZE * 0.5 * k.fit + 0.6 * cfg.drift, k.slot.z).project(rest).y) / 2 * h < edge);
      let d = 0;
      while (d < 3.5 && hidden(d)) d += 0.1;
      active.forEach((k) => { k.slot.y -= d; });
    }
    function slotFor(k, i) {
      if (portrait) k.slot.set((i % 2 ? 1 : -1) * halfW * 0.48, i < 2 ? 11 : 5.7, KITE_Z + (i < 2 ? 0 : 1.8));
      else k.slot.set((i - 1.5) * Math.min(6.6, halfW * 0.46), 6.3 + (i % 2 ? 1.1 : -0.8), KITE_Z);
      k.tailLen = portrait && i < 2 ? 1.9 : 3;
      k.fit = Math.min(1, (halfW * 0.93) / SIZE);
    }

    sh.reset = () => {
      queue = shuffled(deck).slice(0, RUN_LENGTH);
      qIndex = -1; score = 0; combo = 0; maxCombo = 0; lives = 3; right = 0; missed = [];
      q = null; resolved = true; shot = null; reload = 0; mode = 'count';
      kites.forEach((k) => { k.state = 'off'; k.show(false); }); active = [];
      flying.visible = false; death.stop(); hurt.stop(); idle.reset().play();
      if (posing) scholar.cheer(0);
      posing = 0; aimGoal.set(0, 0.35, -1).normalize();
      sfx.season = 2;
      // Mở màn đứng gần cung thủ rồi lùi ra toàn cảnh.
      camPos.set(hero.position.x + 2.6, 2.1, 4.6); look.set(hero.position.x + 0.3, 1.5, 0);
      sh.place('顺化', 'Shùnhuà', 'Cố đô Huế', 4200);
      sh.countdown(() => { popup('射!', 'cn go'); sfx.play('go'); sfx.startMusic(); mode = 'play'; later(0.45, nextQuestion); });
    };

    function setCard(big, small, meaning, cls) {
      card.querySelector('b').textContent = big;
      const s = card.querySelector('span'); s.textContent = small;
      if (meaning) s.append(Object.assign(document.createElement('em'), { textContent: meaning }));
      card.className = `g3-word show ${cls}`;
      // Đề dài mà giữ chữ to thì thẻ phình xuống che mất hàng diều trên.
      const b = card.querySelector('b'); b.style.fontSize = '';
      if (cls === 'ask') fitText(b, root.clientHeight < 480 ? 40 : 60);
      card.animate([{ transform: 'translateX(-50%) translateY(-24px) scale(.85)', opacity: 0 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1.2)' });
    }

    function nextQuestion() {
      qIndex++;
      if (qIndex >= queue.length) { finish(true); return; }
      q = makeHanziQuestion(queue[qIndex], pool, 3);
      active = kites.filter((k) => k.state === 'off').slice(0, 4);
      active.forEach((k, i) => {
        k.setup(q.options[i], i, showKeys ? String(i + 1) : '');
        slotFor(k, i); k.scale = k.fit;
        const side = portrait ? (i % 2 ? 1 : -1) : i < 2 ? -1 : 1;
        k.pos.set(side * (halfW + 6 + i), k.slot.y + rand(3, 6), KITE_Z - 3);
        k.delay = i * 0.09;
      });
      left = Math.max(cfg.time * 0.62, cfg.time - right * 0.14); q.time = left;
      resolved = false; tickAt = 0;
      setCard(brief(q.word.vn), 'Bắn chữ Hán có nghĩa này', '', 'ask');
      clearCard();
      sfx.play('flutter');
    }

    const v = new T.Vector3(), v2 = new T.Vector3(), nock = new T.Vector3();
    function shootAt(target, kite) {
      if (mode !== 'play' || shot || reload > 0 || resolved) return;
      aimGoal.copy(target).sub(bow.position).normalize();
      aim.copy(aimGoal);
      shot = { t: 0, from: bow.position.clone(), to: target.clone(), kite, dur: 0.3 };
      reload = 0.55;
      sfx.play('shoot');
    }
    function kiteAt(x, y) {
      const w = root.clientWidth, h = root.clientHeight; let best = null, bd = 1e9;
      active.forEach((k) => {
        if (k.state !== 'fly' && k.state !== 'in') return;
        v.copy(k.pos).project(camera);
        const d = Math.hypot((v.x * 0.5 + 0.5) * w - x, (0.5 - v.y * 0.5) * h - y);
        if (d < bd) { bd = d; best = k; }
      });
      const radius = Math.max(56, (SIZE * 0.6 * (best ? best.fit : 1) * h) / (2 * 24 * Math.tan(camera.fov * Math.PI / 360)));
      return bd < radius ? best : null;
    }
    const worldAt = (x, y) => {
      v.set((x / root.clientWidth) * 2 - 1, 1 - (y / root.clientHeight) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
      return camera.position.clone().addScaledVector(v, 26);
    };

    function burst(p, colors, n, power, grav = 7) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, 6.28), b = Math.acos(rand(-1, 1)), s = power * rand(0.4, 1);
        particles.emit({ x: p.x, y: p.y, z: p.z + 0.5, vx: Math.sin(b) * Math.cos(a) * s, vy: Math.cos(b) * s + 2, vz: Math.sin(b) * Math.sin(a) * s, life: rand(0.8, 1.5), size: rand(0.16, 0.36), color: pick(colors), grav, drag: 1.5 });
      }
    }

    function resolve(kite) {
      if (resolved || mode !== 'play') return;
      resolved = true;
      const ok = !!kite && kite.hanzi === q.word.hanzi;
      const goal = active.find((k) => k.hanzi === q.word.hanzi);
      sh.say(q.word.hanzi);
      setCard(q.word.hanzi, q.word.pinyin || '', q.word.vn, ok ? 'yes' : 'miss');
      if (ok) {
        sh.answered(q.word, true); right++; combo++; maxCombo = Math.max(maxCombo, combo);
        score += 100 + Math.round((left / q.time) * 100) + Math.min(combo - 1, 10) * 20;
        sh.setScore(score); sh.setCombo(combo);
        burst(kite.pos, CONFETTI, 70, 11);
        kite.state = 'fall'; kite.cut = true; kite.vel.set(rand(-2, 2), 5, 0); kite.spin = rand(3, 5) * (Math.random() < 0.5 ? -1 : 1);
        sfx.play('right', { step: Math.min(combo - 1, 5) }); sfx.play('coin', { vol: 0.6 });
        if (combo % 5 === 0) popup(`<small>连击</small>×${combo}`, 'good');
        else popup(pick(['中!', '好箭!', '神射!']), 'good');
        active.forEach((k) => { if (k !== kite) { k.state = 'out'; k.t = 0; } });
      } else {
        lives--; combo = 0; missed.push(q.word); sh.answered(q.word, false);
        sh.setLives(lives); sh.setCombo(0);
        shake = reduce ? 0 : 0.35; sh.flash('#e2342b');
        sfx.play('hurt', { vol: 0.7 });
        if (kite) { burst(kite.pos, [0x8a8078, 0xb8aca0], 26, 6); kite.state = 'fall'; kite.vel.set(rand(-2, 2), 2, 0); kite.spin = 4; kite.cut = true; kite.mat.color.set(0x77706a); kite.mat.emissive.set(0x4a4642); }
        goal.glow = true;
        active.forEach((k) => { if (k !== kite && k !== goal) { k.state = 'out'; k.t = 0; } });
        later(1.7, () => { if (goal.state === 'fly' || goal.state === 'in') { goal.state = 'out'; goal.t = 0; } goal.glow = false; });
      }
      sh.setProgress((qIndex + 1) / queue.length);
      if (lives <= 0) { later(1.8, () => finish(false)); return; }
      later(ok ? 1.15 : 2.1, nextQuestion);
    }

    function finish(won) {
      mode = 'end'; card.classList.remove('show');
      active.forEach((k) => { if (k.state !== 'off' && k.state !== 'fall') { k.state = 'out'; k.t = 0; } });
      sfx.stopMusic(); sfx.play(won ? 'win' : 'lose');
      if (won) { posing = 1; scholar.cheer(1); for (let i = 0; i < 8; i++) later(0.2 + i * 0.35, () => burst(v2.set(rand(-1, 1) * halfW * 0.7, rand(5, 12), KITE_Z), CONFETTI, 60, 10)); }
      else { idle.stop(); death.reset().play(); posing = 2; }
      const best = sh.saveBest(score);
      later(won ? 3.4 : 1.4, () => sh.results({ won, score, best, right, answered: qIndex + (won ? 0 : 1), maxCombo, missed }));
    }

    root.addEventListener('pointerdown', (e) => {
      if (!e.target.classList.contains('g3-canvas')) return;
      const r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = kiteAt(x, y);
      shootAt(k ? k.pos : worldAt(x, y), k);
    });
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || shot) return;
      const r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      aimGoal.copy(worldAt(x, y)).sub(bow.position).normalize();
      root.classList.toggle('hot', !!kiteAt(x, y) && !resolved);
    });
    card.addEventListener('click', () => { if (q && resolved) speak(q.word.hanzi); });
    sh.key = (e) => {
      const i = ['1', '2', '3', '4'].indexOf(e.key), k = active[i];
      if (!k || k.state === 'off') return false;
      shootAt(k.pos, k);
      return true;
    };

    const look = new T.Vector3(0, 6, -14), camPos = new T.Vector3(7, 9, 2), side = new T.Vector3(), dir = new T.Vector3(), hand = new T.Vector3(), pull = new T.Vector3();
    let draw = 0;

    sh.frame = (dt) => {
      const t = sh.time;
      valley.update(t, dt);

      /* Diều */
      if (!resolved && mode === 'play') {
        if (!shot) left -= dt;
        const f = Math.max(0, left / q.time);
        bar.style.transform = `scaleX(${f})`;
        bar.classList.toggle('low', f < 0.3);
        if (f < 0.3) { tickAt -= dt; if (tickAt <= 0) { tickAt = 0.5; sfx.play('tick'); } }
        if (left <= 0) resolve(null);
      }
      kites.forEach((k, i) => {
        if (k.state === 'off') return;
        const px = k.pos.x, py = k.pos.y;
        if (k.state === 'in' || k.state === 'fly') {
          k.t += dt;
          const w = cfg.drift, ax = portrait ? 0.75 : 1.5;
          v.set(k.slot.x + Math.sin(t * 0.85 * w + k.phase) * ax * w, k.slot.y + Math.sin(t * 1.15 * w + k.phase * 1.7) * 0.75 * w, k.slot.z + Math.sin(t * 0.6 + k.phase) * 0.8);
          if (k.t > k.delay) { k.pos.x = damp(k.pos.x, v.x, 3.6, dt); k.pos.y = damp(k.pos.y, v.y, 3.6, dt); k.pos.z = damp(k.pos.z, v.z, 3.6, dt); }
          if (k.t > 0.6) k.state = 'fly';
          k.scale = damp(k.scale, k.glow ? k.fit * 1.12 : k.fit, 8, dt);
        } else if (k.state === 'out') {
          k.t += dt;
          k.pos.x += Math.sign(k.slot.x || 1) * dt * 9 * Math.min(1.5, k.t * 2.4); k.pos.y += dt * 8 * k.t; k.pos.z -= dt * 5;
          if (k.t > 1.5) { k.state = 'off'; k.show(false); return; }
        } else if (k.state === 'fall') {
          k.vel.y -= 15 * dt; k.pos.addScaledVector(k.vel, dt); k.roll += k.spin * dt;
          if (k.pos.y < -9) { k.state = 'off'; k.show(false); return; }
        }
        if (k.state !== 'fall') { k.vel.x = damp(k.vel.x, (k.pos.x - px) / dt, 6, dt); k.vel.y = damp(k.vel.y, (k.pos.y - py) / dt, 6, dt); }
        k.apply(t + i, k.slot.x * 0.4);
      });

      /* Tên bay */
      reload = Math.max(0, reload - dt);
      if (shot) {
        shot.t += dt / shot.dur;
        const u = Math.min(1, shot.t);
        if (shot.kite) shot.to.copy(shot.kite.pos);
        const at = (x, out) => out.copy(shot.from).lerp(shot.to, x).setY(T.MathUtils.lerp(shot.from.y, shot.to.y, x) + Math.sin(x * Math.PI) * 0.7);
        at(u, flying.position); at(Math.min(1.05, u + 0.05), v2);
        flying.lookAt(v2); flying.visible = true;
        for (let i = 0; i < 3; i++) particles.emit({ x: flying.position.x + rand(-0.05, 0.05), y: flying.position.y + rand(-0.05, 0.05), z: flying.position.z + rand(0, 1.2), vx: 0, vy: 0, vz: 0, life: 0.35, size: 0.12, color: 0xfff2c4, alpha: 0.7 });
        if (u >= 1) {
          const k = shot.kite; shot = null; flying.visible = false;
          if (k) { sfx.play('hitkite'); resolve(k); }
        }
      }

      /* Nhân vật: xoay người theo hướng ngắm, tay trái giữ cung, tay phải kéo dây */
      if (!shot && !resolved && reload <= 0 && !showKeys) aimGoal.set(Math.sin(t * 0.5) * 0.12, 0.42, -1).normalize();
      aim.lerp(aimGoal, 1 - Math.exp(-(shot ? 30 : 9) * dt)).normalize();
      // Tư thế được cường điệu sang phải và lên cao để cung không khuất sau lưng.
      stance.copy(aim).add(v.set(portrait ? 0.55 : 0.75, 0.22, 0)).normalize();
      const yaw = Math.atan2(stance.x, stance.z);
      hero.rotation.y = yaw - 0.95 * (posing ? 0 : 1);
      if (posing === 1) { hero.rotation.y = damp(hero.rotation.y, 0, 100, dt); hero.position.y = Math.abs(Math.sin(t * 7)) * 0.3; } else hero.position.y = 0;
      mixer.update(dt);
      const armed = !posing && !hurt.isRunning();
      draw = damp(draw, armed && reload < 0.25 ? 1 : 0, reload > 0.3 ? 40 : 9, dt);
      if (armed) {
        scene.updateMatrixWorld(true);
        scholar.point('UpperArmL', 'LowerArmL', stance); scholar.point('LowerArmL', 'FistL', stance);
        side.crossVectors(stance, UP).normalize();
        dir.copy(stance).multiplyScalar(-0.75 * draw + 0.15).addScaledVector(side, 0.75).addScaledVector(UP, 0.12).normalize();
        scholar.point('UpperArmR', 'LowerArmR', dir);
        scholar.boneAt('LowerArmR', hand); scholar.boneAt('FistL', v);
        nock.copy(v).addScaledVector(stance, -0.1 - 0.72 * draw).addScaledVector(UP, 0.02);
        pull.copy(nock).sub(hand).normalize();
        scholar.point('LowerArmR', 'FistR', pull);
      }
      scholar.update(dt, t, 4.5);
      bow.visible = armed || posing === 0; nocked.visible = armed && reload < 0.25;
      scholar.boneAt('FistL', v);
      bow.position.copy(v); bow.lookAt(v2.copy(v).add(stance)); bow.updateMatrixWorld(true);
      if (armed) { bow.userData.setDraw(bow.worldToLocal(v2.copy(nock))); nocked.position.copy(nock).addScaledVector(stance, 0.62); nocked.lookAt(v2.copy(nocked.position).add(stance)); }
      else bow.userData.setDraw(v2.set(0, 0, -0.18));

      particles.update(dt, 0);

      /* Camera */
      shake = damp(shake, 0, 6, dt);
      const end = mode === 'end';
      const target = portrait ? v.set(0.2, 3.5, 10.2) : v.set(0.4, 3, 9.8);
      if (end) target.set(hero.position.x + (portrait ? 1.6 : 3.4), 2.2, portrait ? 6.8 : 5.6);
      camPos.x = damp(camPos.x, target.x + aim.x * (end ? 0 : 0.8), 1.9, dt); camPos.y = damp(camPos.y, target.y, 1.9, dt); camPos.z = damp(camPos.z, target.z, 1.9, dt);
      v2.set(end ? hero.position.x : aim.x * 1.4, end ? 2 : portrait ? 6.1 : 4.7, end ? 0 : KITE_Z);
      look.x = damp(look.x, v2.x, 2.4, dt); look.y = damp(look.y, v2.y, 2.4, dt); look.z = damp(look.z, v2.z, 2.4, dt);
      camera.position.copy(camPos); camera.lookAt(look);
      if (shake > 0.01) { camera.position.x += rand(-1, 1) * shake * 0.35; camera.position.y += rand(-1, 1) * shake * 0.35; }
      renderer.render(scene, camera);
    };
  }
}
