/* Cảnh của game "Đường đua từ vựng": mỗi lần qua cửa sang một cảnh mới, ghép từ thành phố Việt Nam (5),
   mùa (4) và thời điểm trong ngày (4). Cảnh mới lan từ cửa ra xa như một làn sóng: shader so khoảng
   cách tới máy quay với uWave để biết chỗ nào đã đổi, chỗ nào còn là cảnh cũ. */
import * as T from '../assets/vendor/three-games.min.js';
import { canvasTexture, lambert, pick, rand } from './shell.js';
import { at, box, cities, cyl, hoian, merge } from './vietnam.js';

export const LANE = 2.7;
const CHUNK_LEN = 32, CHUNKS = 5, PI = Math.PI;

/* ---------- Bảng cảnh ---------- */
const CITIES = {
  hanoi: { cn: '河内', py: 'Hénèi', vn: 'Hà Nội', hill: 0.35 },
  hue: { cn: '顺化', py: 'Shùnhuà', vn: 'Huế', hill: 0.9 },
  danang: { cn: '岘港', py: 'Xiàngǎng', vn: 'Đà Nẵng', hill: 1 },
  hoian: { cn: '会安', py: 'Huì’ān', vn: 'Hội An', hill: 0.4 },
  saigon: { cn: '胡志明市', py: 'Húzhìmíng Shì', vn: 'TP Hồ Chí Minh', hill: 0 },
};
const PLACES = Object.keys(CITIES);
const TIMES = [
  { cn: '早上', py: 'zǎoshang', vn: 'buổi sáng', sun: 0xffd2a4, sunI: 2.4, hemi: 1.5, glow: 0.6, star: 0, pos: [13, 9, 2], disc: [0.42, 0.13, -1], size: 0.9985, ray: 0xffd9a0 },
  { cn: '中午', py: 'zhōngwǔ', vn: 'buổi trưa', sun: 0xfff6e0, sunI: 2.9, hemi: 1.75, glow: 0.3, star: 0, pos: [-7, 19, 9], disc: [-0.34, 0.5, -1], size: 0.9988, ray: 0xfff2cc },
  { cn: '傍晚', py: 'bàngwǎn', vn: 'chiều tà', sun: 0xff9f5e, sunI: 2.7, hemi: 1.2, glow: 1.2, star: 0.12, pos: [-14, 8, 0], disc: [-0.3, 0.1, -1], size: 0.996, ray: 0xffa860 },
  { cn: '晚上', py: 'wǎnshang', vn: 'ban đêm', sun: 0xa9bcff, sunI: 1.5, hemi: 1.05, glow: 1.9, star: 1, pos: [-9, 17, 9], disc: [0.34, 0.27, -1], size: 0.9983, ray: 0xc4d2ff },
];
const SEASONS = [
  { leaf: 0xf9a8c4, leaf2: 0x93cf74, grass: 0x8fcf6a, water: 0x5fb9c9, lotus: 0xf7b6cf, petal: 0xffc4d8, rain: 0,
    sky: [[0x7fa6e0, 0xffd3d0], [0x5fb4ee, 0xffe3ea], [0x7163c4, 0xffb09a], [0x141a52, 0x5a5aa8]] },
  { leaf: 0x5cc26a, leaf2: 0x3fa765, grass: 0x7ecb56, water: 0x3fa9d8, lotus: 0xf26d9c, petal: 0xe8ffd0, rain: 0,
    sky: [[0x5aa6dc, 0xffe6b8], [0x2f9be8, 0xd9f3ff], [0x4a5fc0, 0xff9a6a], [0x0a1a4a, 0x2f6a94]] },
  { leaf: 0xf08a35, leaf2: 0xdc5a34, grass: 0xc3b152, water: 0x4f9bb0, lotus: 0xd98a4a, petal: 0xff8a3c, rain: 0,
    sky: [[0x8aa0cc, 0xffdcae], [0x4f9fd8, 0xffedcf], [0x7a5ab0, 0xffa050], [0x1a1440, 0x6a4a80]] },
  { leaf: 0x86a867, leaf2: 0x5f9068, grass: 0xa6bf7c, water: 0x6fa6b4, lotus: 0xd8c7a0, petal: 0xdcebf5, rain: 1,
    sky: [[0x8fb0dc, 0xffe6dc], [0x86b4d8, 0xe6eef4], [0x6f7fc0, 0xf6b8a8], [0x0c1a3e, 0x4a5f92]] },
];
const TINTS = ['leaf', 'leaf2', 'grass', 'water', 'lotus'];
/* Mỗi cửa đổi cả mùa, giờ và nơi chốn; 20 cửa liên tiếp không trùng cảnh nào. */
export const sceneAt = (n) => ({ season: n % 4, time: (n + Math.floor((n % 16) / 4)) % 4, place: PLACES[n % PLACES.length] });
export const sceneName = ({ place, time: t }) => { const c = CITIES[place]; return [`${c.cn}的${TIMES[t].cn}`, `${c.py} de ${TIMES[t].py}`, `${c.vn}, ${TIMES[t].vn}`]; };

// Uốn cong mặt đất theo chiều sâu (kiểu Subway Surfers). Riêng depth pass của
// bóng đổ phải giữ phép chiếu gốc, vì "chiều sâu" ở đó là của đèn.
export const BASE_PROJECT = T.ShaderChunk.project_vertex;
export const BENT_PROJECT = BASE_PROJECT.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  'mvPosition.y -= 0.0021 * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;'
);
T.ShaderLib.depth.vertexShader = T.ShaderLib.depth.vertexShader.replace('#include <project_vertex>', BASE_PROJECT);


/* ---------- Vật liệu theo mùa ---------- */
const U = { uWave: { value: 999 }, uEdge: { value: 0 } };
TINTS.forEach((k) => { U[`a_${k}`] = { value: new T.Color() }; U[`b_${k}`] = { value: new T.Color() }; });
const ALWAYS = { value: new T.Vector2(-1e4, 1e4) };
/* tint: màu đổi theo mùa; show: khoảng cách mà nơi chốn này được hiện */
function seasonal(m, { tint, show = ALWAYS } = {}) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uWave: U.uWave, uEdge: U.uEdge, uShow: show, uA: tint ? U[`a_${tint}`] : { value: new T.Color(1, 1, 1) }, uB: tint ? U[`b_${tint}`] : { value: new T.Color(1, 1, 1) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('#include <project_vertex>', '#include <project_vertex>\nvFar = -mvPosition.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFar; uniform float uWave, uEdge; uniform vec2 uShow; uniform vec3 uA, uB;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (vFar < uShow.x || vFar > uShow.y) discard;\nfloat isNew = step(vFar, uWave); diffuseColor.rgb *= mix(uA, uB, isNew);')
      .replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.86, 0.55) * uEdge * smoothstep(7.0, 0.0, abs(vFar - uWave));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'seasonal';
  return m;
}

/* ---------- Khối dựng bằng code: [hình, vật liệu] ---------- */
const flat = (c, x) => lambert(c, Object.assign({ flatShading: true }, x));
const tinted = (key) => { const m = flat(0xffffff); m.userData.tint = key; return m; };
function kits(windowMat) {
  const wood = flat(0x7a4a30), stone = flat(0xb9aa8e), straw = flat(0xd9b765);
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * PI * 2, i)), K = {}, C = cities(), H = hoian();
  const lit = (parts) => parts.map(([g, m]) => [g, m === C.M.lit || m === H.M.lit ? windowMat : m]); // cửa sáng đèn khi trời tối
  K.water = [[at(new T.PlaneGeometry(56, CHUNK_LEN + 0.02, 2, 24), 34.2, 0.035, 0, -PI / 2), tinted('water')]]; K.water[0][1].userData.water = true;
  K.bank = [[merge(Array.from({ length: 16 }, (_, i) => box(0.7 + (i % 3) * 0.14, 0.3 + (i % 4) * 0.06, 1.9, (i % 2) * 0.16, 0.06, -i * 2, 0, (i % 5) * 0.05))), stone]];
  K.lotus = [[merge([[0, 0, 0.62], [0.95, 0.4, 0.45], [-0.55, 0.8, 0.5], [0.4, -0.9, 0.4]].map(([x, z, r]) => at(new T.CylinderGeometry(r, r * 0.9, 0.05, 11, 1, false, 0.25, 5.8), x, 0.08, z))), tinted('leaf2')], [merge([[0.2, 0.25, 0.34], [-0.7, 0.5, 0.26]].flatMap(([x, z, s]) => [...ring(7, (a) => { const g = new T.ConeGeometry(0.16, 1, 4); g.scale(s, s, s * 0.5); return at(g, x + Math.cos(a) * s * 0.42, 0.4, z + Math.sin(a) * s * 0.42, 0, -a, -0.62); }), cyl(0.025, 0.025, 0.4, 5, x, 0.2, z)])), tinted('lotus')]];
  K.boat = [[merge([(() => { const g = new T.BoxGeometry(1.1, 0.4, 4.2, 2, 1, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = Math.abs(p.getZ(i) / 2.1); p.setX(i, p.getX(i) * (1 - 0.65 * v * v)); p.setY(i, p.getY(i) + 0.22 + v * v * v * 0.45); } g.computeVertexNormals(); return g; })()]), wood], [at(new T.CylinderGeometry(0.62, 0.62, 1.7, 12, 1, true, -PI / 2, PI), 0, 0.45, 0, PI / 2, 0, 0), straw]]; K.boat[1][1].side = T.DoubleSide;
  K.hill = [[(() => { const g = new T.SphereGeometry(1, 11, 7, 0, PI * 2, 0, PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 7 + p.getZ(i) * 5) * 0.08; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; })(), tinted('grass')]];
  // Hà Nội
  K.thapRua = lit(C.thapRua()); K.theHuc = C.theHuc(); K.khueVan = lit(C.khueVan()); K.street = C.street(-CHUNK_LEN / 2, CHUNK_LEN / 2); K.street2 = C.street(-CHUNK_LEN / 2, CHUNK_LEN / 2, 5);
  // Huế
  K.ngoMon = lit(C.ngoMon()); K.kyDai = C.kyDai(); K.rampart = C.rampart(CHUNK_LEN); K.palace = lit(C.palace()); K.urn = C.urn();
  // Đà Nẵng
  ['head', 'body', 'tail', 'none'].forEach((p) => { K[`dragon_${p}`] = C.dragon(CHUNK_LEN, p); }); K.beach = C.beach(CHUNK_LEN); [0, 1, 2].forEach((i) => { K[`parasol${i}`] = C.parasol(i); }); K.basket = C.basket(); K.coconut = C.coconut();
  // Hội An
  const fit = (parts) => { const xs = parts.map(([g]) => { g.computeBoundingBox(); return [g.boundingBox.min.x, g.boundingBox.max.x]; }), a = Math.min(...xs.map((x) => x[0])), z = Math.max(...xs.map((x) => x[1])); parts.forEach(([g]) => { g.translate(-(a + z) / 2, 0, 0); g.scale(CHUNK_LEN / (z - a), 1, 1); }); return parts; };
  K.oldTown = fit(H.row(0, 30)); K.chuaCau = lit(H.bridge()); K.areca = H.palm(7); K.garland = H.garland([-7.4, 9.6, 0], [7.4, 9.6, 0], 7, 1, 0.3);
  // TP Hồ Chí Minh
  K.benThanh = lit(C.benThanh()); K.notreDame = lit(C.notreDame()); K.landmark = C.landmark(); K.bitexco = C.bitexco(); [14, 20, 27].forEach((h, i) => { K[`block${i}`] = C.block(h, 5 + i * 0.6); }); K.scooter = C.scooter();
  return K;
}

/* ---------- Cảnh vật ---------- */
export class World {
  constructor(scene, models) {
    this.scene = scene; this.scroll = 0; this.eye = 8; this.wave = 999;
    this.cur = Object.fromEntries(['top', 'low', 'sun', 'petal', 'ray'].map((k) => [k, new T.Color()]));
    Object.assign(this.cur, { sunI: 1, hemi: 1, star: 0, glow: 0, size: 0.998, rain: 0, hill: 1, pos: new T.Vector3(), disc: new T.Vector3() });
    scene.fog = new T.Fog(0xffffff, 30, 112);
    this.hemi = new T.HemisphereLight(0xffffff, 0x9bbf7a, 1);
    this.sun = new T.DirectionalLight(0xffffff, 1);
    this.sun.target.position.set(0, 0, -7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 16, bottom: -14, near: 1, far: 50 });
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    scene.add(this.hemi, this.sun, this.sun.target);
    this.buildSky();
    this.buildGround();
    this.lantern = new T.MeshBasicMaterial({ color: 0xe2342b });
    this.window = new T.MeshBasicMaterial({ color: 0x5a4a40 });
    this.buildPlaces(models);
    this.buildPetals();
    this.go(sceneAt(0), true);
  }
  /* Sang cảnh mới; now: đổi ngay, không có làn sóng */
  go(next, now = false) {
    const from = this.at || next; this.settle(); this.at = next; this.night = next.time === 3;
    TINTS.forEach((k) => { U[`a_${k}`].value.set(SEASONS[from.season][k]); U[`b_${k}`].value.set(SEASONS[next.season][k]); });
    this.leaving = from.place !== next.place && !now ? this.places[from.place] : null;
    Object.values(this.places).forEach((p) => { p.root.visible = p === this.places[next.place] || p === this.leaving; });
    const S = SEASONS[next.season], M = TIMES[next.time]; this.goal = { top: S.sky[next.time][0], low: S.sky[next.time][1], sun: M.sun, petal: this.night && next.season === 1 ? 0xffe66a : S.petal, ray: M.ray, sunI: M.sunI, hemi: M.hemi, star: M.star, glow: M.glow, size: M.size, rain: S.rain, hill: CITIES[next.place].hill, pos: M.pos, disc: M.disc };
    this.wave = now ? 999 : 4; if (now) this.blend(1); this.ranges();
  }
  /* Vẽ thử một lần mọi nơi chốn để lúc qua cửa không bị khựng */
  warm(renderer, camera) {
    const on = Object.values(this.places).map((p) => [p.root, p.root.visible]); on.forEach(([q]) => { q.visible = true; });
    renderer.render(this.scene, camera); on.forEach(([q, v]) => { q.visible = v; });
  }
  settle() { this.wave = 999; if (this.leaving) { this.leaving.root.visible = false; this.leaving = null; } }
  ranges() {
    U.uWave.value = this.wave; U.uEdge.value = this.wave < 150 ? 0.75 : 0;
    Object.values(this.places).forEach((p) => p.show.value.set(-1e4, 1e4)); if (this.leaving) { this.leaving.show.value.x = this.wave; this.places[this.at.place].show.value.y = this.wave; }
  }
  blend(k) {
    const c = this.cur, g = this.goal, t = this.tmp || (this.tmp = new T.Color());
    ['top', 'low', 'sun', 'petal', 'ray'].forEach((n) => c[n].lerp(t.set(g[n]), k)); ['sunI', 'hemi', 'star', 'glow', 'size', 'rain', 'hill'].forEach((n) => { c[n] += (g[n] - c[n]) * k; });
    ['pos', 'disc'].forEach((n) => { c[n].x += (g[n][0] - c[n].x) * k; c[n].y += (g[n][1] - c[n].y) * k; c[n].z += (g[n][2] - c[n].z) * k; });
  }
  buildSky() {
    this.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: this.cur.top }, low: { value: this.cur.low }, ray: { value: this.cur.ray }, disc: { value: this.cur.disc }, size: { value: 0.998 }, star: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; uniform vec3 top, low, ray, disc; uniform float star, time, size;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 d = normalize(vP); float t = smoothstep(-0.16, 0.42, d.y);
          vec3 c = mix(low, top, t);
          float s = max(dot(d, normalize(disc)), 0.0);
          c += ray * (smoothstep(size, size + 0.0005, s) * 0.85 + pow(s, 60.0) * 0.26 + pow(s, 8.0) * 0.08);
          vec2 g = vec2(atan(d.x, -d.z) * 60.0, d.y * 60.0); vec2 id = floor(g); float r = h(id);
          float tw = 0.6 + 0.4 * sin(time * 2.0 + r * 40.0);
          c += star * step(0.955, r) * smoothstep(0.32, 0.0, length(fract(g) - 0.5)) * tw * smoothstep(0.0, 0.3, d.y);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), this.skyMat);
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // Núi xa: 3 lớp, càng xa càng nhạt về màu chân trời.
    this.mountains = [0.28, 0.5, 0.72].map((mix, layer) => {
      const shape = new T.Shape();
      const W = 420;
      shape.moveTo(-W / 2, -60);
      for (let x = -W / 2; x <= W / 2; x += 3) {
        const n = Math.sin(x * 0.045 + layer * 2.1) * 9 + Math.sin(x * 0.11 + layer * 5.3) * 5 + Math.sin(x * 0.29 + layer) * 1.6;
        shape.lineTo(x, 7 + layer * 9 + n);
      }
      shape.lineTo(W / 2, -60);
      const m = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), new T.MeshBasicMaterial({ fog: false }));
      m.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', BASE_PROJECT); };
      m.position.set(0, -22, -170 - layer * 26);
      m.userData.mix = mix;
      this.scene.add(m);
      return m;
    });

    const cloudTex = canvasTexture(256, 128, (c) => {
      [[70, 80, 38], [110, 62, 48], [155, 70, 42], [190, 86, 30], [130, 88, 44]].forEach(([x, y, r]) => {
        const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      });
    });
    this.clouds = Array.from({ length: 9 }, () => {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
      const k = rand(26, 52);
      sp.scale.set(k, k * 0.45, 1);
      sp.position.set(rand(-120, 120), rand(26, 62), rand(-160, -120));
      this.scene.add(sp);
      return sp;
    });
  }
  buildGround() {
    const grassTex = canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(${Math.random() < 0.5 ? '40,90,30' : '255,255,190'},${rand(0.05, 0.16)})`;
        c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(1, 3), rand(3, 9), rand(-0.5, 0.5), 0, 7); c.fill();
      }
      c.fillStyle = 'rgba(30,80,20,.07)'; c.fillRect(0, 0, w, h / 2);
    });
    grassTex.wrapS = grassTex.wrapT = T.RepeatWrapping;
    grassTex.repeat.set(20, 20);
    this.grassTex = grassTex;
    this.grassMat = seasonal(lambert(0xffffff, { map: grassTex, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 3000 }), { tint: 'grass' });
    const grass = new T.Mesh(new T.PlaneGeometry(160, 160, 8, 60), this.grassMat);
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.02, -60); grass.receiveShadow = true;
    this.scene.add(grass);

    const pathTex = canvasTexture(512, 512, (c, w, h) => {
      c.fillStyle = '#b99f7e'; c.fillRect(0, 0, w, h);
      const rows = 8, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = r % 2 ? -50 : 0;
        while (x < w) {
          const bw = r % 2 ? 100 : 128;
          const l = rand(74, 82);
          c.fillStyle = `hsl(${rand(32, 40)},38%,${l}%)`;
          c.beginPath(); c.roundRect(x + 4, r * rh + 4, bw - 8, rh - 8, 9); c.fill();
          c.fillStyle = 'rgba(255,255,255,.22)';
          c.beginPath(); c.roundRect(x + 8, r * rh + 7, bw - 18, 6, 3); c.fill();
          x += bw;
        }
      }
    });
    pathTex.wrapS = pathTex.wrapT = T.RepeatWrapping;
    pathTex.repeat.set(1, 18);
    this.pathTex = pathTex;
    const width = LANE * 3 + 1.1;
    const path = new T.Mesh(new T.PlaneGeometry(width, 150, 1, 60), seasonal(lambert(0xffffff, { map: pathTex })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -58); path.receiveShadow = true;
    this.scene.add(path);
    [-1, 1].forEach((s) => {
      const curb = new T.Mesh(new T.BoxGeometry(0.34, 0.24, 150, 1, 1, 60), seasonal(lambert(0xd9cbb4)));
      curb.position.set(s * (width / 2 + 0.1), 0.1, -58); curb.receiveShadow = true;
      this.scene.add(curb);
    });
  }
  buildPlaces(models) {
    const prims = {}, woodMat = flat(0x8a5a3c), birch = flat(0xe9e0d2), rock = flat(0xa9a49c), L = { leaf: tinted('leaf'), leaf2: tinted('leaf2'), grass: tinted('grass') }; L.grass.color.setScalar(0.86);
    Object.entries(models).forEach(([name, scene]) => {
      prims[name] = [];
      scene.updateMatrixWorld(true);
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const c = o.material.color, hsl = c.getHSL({});
        const greenish = hsl.h > 0.3 && hsl.h < 0.56 && hsl.s > 0.2;
        let mat;
        if (name.startsWith('tree')) {
          const isLeaf = greenish || (name === 'tree_autumn' && c.b < 0.5);
          mat = isLeaf ? (name === 'tree_oak' || name === 'tree_autumn' ? L.leaf : L.leaf2) : (name === 'tree_autumn' ? birch : woodMat);
        } else if (greenish) mat = L.grass;
        else if (name.startsWith('rock')) mat = rock;
        else if (name === 'fence') mat = woodMat;
        else mat = flat(c.clone());
        prims[name].push({ geo: o.geometry, mat, m: o.matrixWorld.clone() });
      });
    });
    const ID = new T.Matrix4(); Object.entries(kits(this.window)).forEach(([name, parts]) => { prims[name] = parts.map(([geo, mat]) => ({ geo, mat, m: ID })); });

    /* Mỗi nơi chốn có bộ vật liệu riêng (cùng một chương trình shader) để ẩn, hiện theo làn sóng */
    const M = new T.Object3D(), sides = [-1, 1], len = CHUNK_LEN, tree = ['tree_oak', 'tree_fat', 'tree_autumn', 'tree_oak'];
    /* face(s): góc quay để mặt tiền nhìn ra đường */
    const face = (s) => -s * PI / 2;
    const greens = (add, s, n, x0, x1, k0 = 3, k1 = 4.4) => { for (let i = 0; i < n; i++) add(pick(tree), s * rand(x0, x1), -(i + rand(0.1, 0.9)) * (len / n), rand(k0, k1)); };
    const low = (add, s, n) => { for (let i = 0; i < n; i++) add('bush_large', s * rand(6, 7), -rand(0, len), rand(1.2, 1.9)); for (let i = 0; i < n; i++) add('flower_red', s * rand(5.6, 6.8), -rand(0, len), rand(1.6, 2.4)); };
    // Đường chân trời đứng yên ở cuối đường
    const SKYLINE = { saigon: [['landmark', 13, -96, 1.05, 0.3], ['bitexco', -15, -92, 1.05, 0.4], ['block2', -27, -98, 1.3, 0], ['block1', 25, -92, 1.35, 0], ['block0', -7, -100, 1.5, 0], ['block2', 5, -104, 1.1, 0]] };
    const LAYOUT = {
      // Một bên Hồ Gươm, một bên phố cổ và Khuê Văn Các
      hanoi(add, n) {
        add('water', 0, -len / 2, 1, 0); add('bank', 6.1, -0.9, 1, 0);
        for (let i = 0; i < 9; i++) add('lotus', rand(7.4, 12), -rand(0, len), rand(0.8, 1.4));
        if (n % 2 === 0) add('thapRua', 17, -17, 1.15, -0.5); else add('theHuc', 15.5, -14, 1.25, 0.35);
        for (let i = 0; i < 6; i++) add(pick(['tree_oak', 'tree_fat']), rand(38, 48), -rand(0, len), rand(5, 7.5));
        for (let i = 0; i < 3; i++) add('tree_oak', 5.9, -4 - i * 11 - rand(0, 3), rand(2.6, 3.2));
        if (n % 2) { add('khueVan', -12.5, -16, 1.15, PI / 2); greens(add, -1, 5, 17, 24, 4, 5.6); [-4, -28].forEach((z) => { for (let i = 0; i < 3; i++) add('tree_fat', -rand(8.5, 14), z + rand(-2, 2), rand(3, 4)); }); } else { add(n % 4 ? 'street' : 'street2', -11, -len / 2, 1, PI / 2); add('scooter', -6.7, -6, 1.1, 2); add('scooter', -6.7, -7.2, 1.1, 2.1); add('scooter', -6.7, -20, 1.1, 1.9); }
        low(add, -1, 5);
      },
      // Kinh thành: tường gạch, Ngọ Môn, Kỳ Đài, điện và Cửu Đỉnh
      hue(add, n) {
        sides.forEach((s) => {
          const big = (n + (s > 0 ? 0 : 1)) % 3;
          if (big === 0) add('ngoMon', s * 21, -16, 0.92, face(s));
          else if (big === 1) { add('kyDai', s * 14.5, -9, 0.95, 0); add('palace', s * 15, -24, 1, face(s)); }
          else { add('rampart', s * 19, -len / 2, 1.25, face(s)); add('palace', s * 12.6, -9, 0.95, face(s)); add('palace', s * 12.6, -23, 0.95, face(s)); }
          greens(add, s, 6, 27, 38, 4, 6); for (let i = 0; i < 3; i++) add('urn', s * 6.9, -4 - i * 11, 0.85, 0); for (let i = 0; i < 2; i++) add('tree_oak', s * rand(7.6, 8.4), -9.5 - i * 11, rand(2.4, 3)); low(add, s, 5);
        });
      },
      // Bên phải biển Mỹ Khê, bên trái sông Hàn và Cầu Rồng
      danang(add, n) {
        add('water', 13, -len / 2, 1, 0); add('beach', 0, 0, 1, 0);
        for (let i = 0; i < 3; i++) { add(`parasol${(i + n) % 3}`, rand(10, 15.5), -4 - i * 10 - rand(0, 4), 1.15, rand(-0.5, 0.5)); add('coconut', rand(7, 8.4), -2 - i * 11 - rand(0, 4), rand(0.95, 1.25)); }
        add('basket', rand(12, 16), -rand(6, 26), 1.1); add('basket', rand(22, 27), -rand(6, 26), 1.1); add('boat', rand(26, 34), -rand(4, 28), 1.3);
        add('water', 0, -len / 2, 1, PI); add('bank', -6.1, -0.9, 1, 0); add(`dragon_${['head', 'body', 'body', 'tail', 'none'][n]}`, -14, 0, 1, 0);
        for (let i = 0; i < 4; i++) add(`block${(i + n) % 3}`, -rand(36, 48), -i * 8 - rand(0, 3), rand(0.8, 1.2), 0); for (let i = 0; i < 2; i++) add('coconut', -6.6, -6 - i * 16, rand(0.8, 0.95));
      },
      // Phố cổ hai bên, đèn lồng giăng ngang đường, Chùa Cầu bên lạch nước
      hoian(add, n) {
        sides.forEach((s) => {
          if (n % 4 === (s > 0 ? 1 : 3)) { add('water', 0, -len / 2, 1, s > 0 ? 0 : PI); add('bank', s * 6.1, -0.9, 1, 0); add('chuaCau', s * 12, -16, 1, face(s)); for (let i = 0; i < 8; i++) add('lotus', s * rand(7.2, 9), -rand(0, len), rand(0.7, 1.2)); add('oldTown', s * 27, -len / 2, 1.05, face(s)); } else { add('oldTown', s * 11.4, -len / 2, 1.1, face(s)); low(add, s, 3); }
          for (let i = 0; i < 3; i++) add('areca', s * rand(17, 21), -i * 11 - rand(0, 6), rand(1.2, 1.6)); greens(add, s, 4, 32, 38, 5, 7);
        });
        [-9, -25].forEach((z) => add('garland', 0, z, 1, 0));
      },
      // Bến Thành, nhà thờ Đức Bà, dãy phố và đường chân trời cao tầng
      saigon(add, n) {
        sides.forEach((s) => {
          const big = (n + (s > 0 ? 0 : 2)) % 4;
          if (big === 0) { add('benThanh', s * 13.5, -16, 1.25, face(s)); greens(add, s, 3, 19, 22, 4, 5); } else if (big === 1) { add('notreDame', s * 12.5, -16, 1.2, face(s)); [-3, -28].forEach((z) => { for (let i = 0; i < 3; i++) add('tree_oak', s * rand(9, 16), z + rand(-2, 2), rand(3.2, 4.4)); }); } else add(big === 2 ? 'street' : 'street2', s * 11, -len / 2, 1.05, face(s));
          for (let i = 0; i < 4; i++) add(`block${(i + n + (s > 0 ? 1 : 0)) % 3}`, s * rand(24, 34), -i * 8 - rand(0, 3), rand(0.9, 1.25), 0);
          for (let i = 0; i < 3; i++) add('scooter', s * rand(6.5, 6.9), -4 - i * 1.3 - (n % 2) * 14, 1.1, face(s) + 0.2); add('coconut', s * 6.7, -13, 0.95); add('tree_oak', s * 6.8, -25, 2.8); low(add, s, 2);
        });
      },
    };
    this.places = {}; this.chunks = [];
    PLACES.forEach((name) => {
      const root = new T.Group(), show = { value: new T.Vector2(-1e4, 1e4) }, mats = new Map(); root.visible = false; this.scene.add(root); this.places[name] = { root, show };
      const own = (m) => { if (!mats.has(m)) { const c = m.clone(); if (m.emissive && m.emissive.getHex()) (this.nightMats = this.nightMats || []).push(c); mats.set(m, m === this.window ? this.windowIn(show) : seasonal(c, { tint: m.userData.tint, show })); } return mats.get(m); };
      for (let ci = 0; ci <= CHUNKS; ci++) {
        const g = new T.Group(), place = {}, still = ci === CHUNKS, put = still ? (add) => (SKYLINE[name] || []).forEach((q) => add(...q)) : LAYOUT[name];
        put((what, x, z, scale, ry = rand(0, 6.28), sy = 1, y = 0) => { M.position.set(x, y, z); M.rotation.set(0, ry, 0); M.scale.set(scale, scale * sy, scale); M.updateMatrix(); (place[what] = place[what] || []).push(M.matrix.clone()); }, ci);
        Object.entries(place).forEach(([what, list]) => prims[what].forEach((p) => {
          const im = new T.InstancedMesh(p.geo, own(p.mat), list.length); list.forEach((mm, i) => im.setMatrixAt(i, mm.clone().multiply(p.m)));
          im.castShadow = !/flower|water|hill|landmark|bitexco|block|garland|beach/.test(what); im.receiveShadow = true; im.frustumCulled = false; g.add(im);
        }));
        root.add(g); if (!still) { g.position.z = 14 - ci * len; this.chunks.push(g); }
      }
    });
    this.buildLamps();
  }
  windowIn(show) {
    const m = this.window.clone(); (this.windows = this.windows || []).push(m);
    m.onBeforeCompile = (sh) => { sh.uniforms.uShow = show; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFar;').replace('#include <project_vertex>', '#include <project_vertex>\nvFar = -mvPosition.z;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFar; uniform vec2 uShow;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vFar < uShow.x || vFar > uShow.y) discard;'); };
    m.customProgramCacheKey = () => 'window'; return m;
  }
  buildLamps() {
    const post = new T.CylinderGeometry(0.07, 0.09, 3.5, 8);
    const bulb = new T.SphereGeometry(0.42, 16, 12); bulb.scale(1, 0.82, 1);
    const cap = new T.CylinderGeometry(0.2, 0.2, 0.1, 12);
    const arm = new T.BoxGeometry(1.1, 0.08, 0.08);
    const tassel = new T.CylinderGeometry(0.05, 0.09, 0.42, 6);
    const lacquer = seasonal(lambert(0x7c1f1b)), gold = seasonal(lambert(0xf0b93a));
    const glowTex = canvasTexture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,150,80,1)'); g.addColorStop(0.35, 'rgba(255,90,40,.45)'); g.addColorStop(1, 'rgba(255,60,20,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    });
    this.glowMat = new T.SpriteMaterial({ map: glowTex, fog: false, blending: T.AdditiveBlending, transparent: true, depthWrite: false });

    this.glowMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'mvPosition.y -= 0.0021 * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;');
    };

    for (let ci = 0; ci < CHUNKS; ci++) {
      const g = new T.Group();
      const parts = new Map([[lacquer, []], [gold, []], [this.lantern, []]]);
      [-1, 1].forEach((s) => [-4, -20].forEach((z) => {
        const mk = (geo, mat, x, y) => parts.get(mat).push(at(geo.clone(), s * 5.75 + x, y, z));
        mk(post, lacquer, 0, 1.75); mk(arm, lacquer, -s * 0.45, 3.4);
        mk(cap, gold, -s * 0.85, 3.2); mk(bulb, this.lantern, -s * 0.85, 2.85); mk(cap, gold, -s * 0.85, 2.5); mk(tassel, gold, -s * 0.85, 2.24);
        const glow = new T.Sprite(this.glowMat);
        glow.position.set(s * 4.9, 2.85, z); glow.scale.setScalar(2.6); g.add(glow);
      }));
      parts.forEach((list, mat) => { const m = new T.Mesh(merge(list), mat); m.castShadow = true; g.add(m); });
      g.position.z = 14 - ci * CHUNK_LEN; this.scene.add(g); this.chunks.push(g);
    }
  }
  buildPetals() {
    const N = 130;
    const shape = new T.CircleGeometry(0.1, 6); shape.scale(1, 0.62, 1);
    this.petalMat = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    this.petals = new T.InstancedMesh(shape, this.petalMat, N);
    this.petals.frustumCulled = false;
    this.petalData = Array.from({ length: N }, () => ({ x: rand(-13, 13), y: rand(0, 11), z: rand(-46, 8), s: rand(0.7, 1.5), p: rand(0, 6), v: rand(0.7, 1.5) }));
    this.pm = new T.Object3D();
    this.scene.add(this.petals);
  }
  update(dt, dz, t) {
    this.scroll += dz;
    this.pathTex.offset.y = (this.scroll * 18) / 150;
    this.grassTex.offset.y = (this.scroll * 20) / 160;
    this.chunks.forEach((c) => {
      c.position.z += dz;
      if (c.position.z > 14 + CHUNK_LEN) c.position.z -= CHUNK_LEN * CHUNKS;
    });
    if (this.wave < 400) { this.wave += dt * (45 + this.wave * 1.6); if (this.wave > 170) this.settle(); this.ranges(); }
    this.blend(1 - Math.exp(-3.4 * dt)); const c = this.cur, rain = c.rain, fly = this.night && this.at.season === 1; // đêm hè: đom đóm
    this.petalData.forEach((p, i) => {
      p.y -= p.v * dt * (fly ? 0 : 1 + rain * 7); p.z += dz * 0.75; p.x += Math.sin(t * 1.4 + p.p) * dt * 0.9 * (1 - rain); if (fly) p.y += Math.sin(t * 1.7 + p.p * 3) * dt * 0.6;
      if (p.y < 0) p.y += 11;
      if (p.z > 9) p.z -= 55;
      this.pm.position.set(p.x, p.y, p.z);
      this.pm.rotation.set(t * p.v * 2 + p.p, t * p.v + p.p, p.p);
      if (rain > 0.5 || fly) this.pm.rotation.set(0, 0, 0);
      const s = p.s * (fly ? 0.5 + 0.45 * Math.sin(t * 3 + p.p * 5) : 1); this.pm.scale.set(s * (1 - rain * 0.82), s * (1 + (fly ? 0.6 : rain * 3.2)), s); this.pm.updateMatrix();
      this.petals.setMatrixAt(i, this.pm.matrix);
    });
    this.petals.instanceMatrix.needsUpdate = true;
    this.clouds.forEach((q) => { q.position.x += dt * 1.1; if (q.position.x > 140) q.position.x = -140; q.material.opacity = 0.85 - c.star * 0.65; q.material.color.set(0xffffff).lerp(c.low, 0.45); });

    this.scene.fog.color.copy(c.low);
    this.sun.color.copy(c.sun); this.sun.intensity = c.sunI; this.sun.position.copy(c.pos); this.hemi.intensity = c.hemi;
    this.petalMat.color.copy(c.petal);
    const u = this.skyMat.uniforms; u.star.value = c.star; u.time.value = t; u.size.value = c.size;
    this.glowMat.opacity = Math.min(1, c.glow * 0.6);
    this.lantern.color.setRGB(0.76 + c.glow * 0.14, 0.05 + c.glow * 0.09, 0.03 + c.glow * 0.02);
    const w = Math.min(1, Math.max(0, (c.glow - 0.4) / 1.1)); (this.windows || []).forEach((m) => m.color.setRGB(0.12 + w * 0.88, 0.09 + w * 0.5, 0.07 + w * 0.13));
    this.mountains.forEach((m) => { m.material.color.copy(c.top).lerp(c.low, m.userData.mix); m.position.y = -22 - (1 - c.hill) * 30; });
    (this.nightMats || []).forEach((m) => { m.emissiveIntensity = w; });
  }
}
