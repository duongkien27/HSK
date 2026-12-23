/* Đường đua từ vựng — game 3D (Three.js/WebGL). Sĩ tử chạy qua cổng tam
   quan 3 cửa, mỗi cửa mang một nghĩa; app.js nạp file này bằng import() khi
   người chơi bấm bắt đầu nên không ảnh hưởng tốc độ tải các trang khác. */
import * as T from '../assets/vendor/three-games.min.js';
import { buildScholar } from './scholar.js';

const ASSETS = new URL('../assets/games/', import.meta.url).href;
const LANE = 2.7;
const RUN_LENGTH = 20;
const CHUNK_LEN = 32;
const CHUNKS = 5;
const BEST_KEY = 'hsk_runner_best_v1';
const MUTE_KEY = 'hsk_games_muted_v1';

const DIFFS = {
  easy: { time: 7.0, speed: 12 },
  normal: { time: 5.4, speed: 14.5 },
  hard: { time: 4.0, speed: 18 },
};

const SEASONS = [
  { name: '春', top: 0x5fb4ee, low: 0xffe3ea, leaf: 0xf9a8c4, leaf2: 0xf48fb1, grass: 0x8fcf6a, sun: 0xfff1d6, sunI: 2.7, hemi: 1.7, petal: 0xffc4d8, star: 0, glow: 0.35 },
  { name: '夏', top: 0x2f9be8, low: 0xd9f3ff, leaf: 0x5cc26a, leaf2: 0x3fa765, grass: 0x7ecb56, sun: 0xfff6dd, sunI: 2.9, hemi: 1.7, petal: 0xe8ffd0, star: 0, glow: 0.35 },
  { name: '秋', top: 0x7a6fc0, low: 0xffc27a, leaf: 0xf08a35, leaf2: 0xdc5a34, grass: 0xc3b152, sun: 0xffc98a, sunI: 2.7, hemi: 1.35, petal: 0xff9d4d, star: 0, glow: 0.8 },
  { name: '夜', top: 0x0d1440, low: 0x4a4f9a, leaf: 0x3f7f8f, leaf2: 0x35648a, grass: 0x3f7a64, sun: 0xa9bcff, sunI: 1.5, hemi: 1.15, petal: 0xffe28a, star: 1, glow: 1.8 },
];

// Uốn cong mặt đất theo chiều sâu (kiểu Subway Surfers). Riêng depth pass của
// bóng đổ phải giữ phép chiếu gốc, vì "chiều sâu" ở đó là của đèn.
const BASE_PROJECT = T.ShaderChunk.project_vertex;
const BENT_PROJECT = BASE_PROJECT.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  'mvPosition.y -= 0.0021 * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;'
);
T.ShaderLib.depth.vertexShader = T.ShaderLib.depth.vertexShader.replace('#include <project_vertex>', BASE_PROJECT);
T.ShaderChunk.project_vertex = BENT_PROJECT;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const damp = (cur, target, k, dt) => T.MathUtils.lerp(cur, target, 1 - Math.exp(-k * dt));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const lambert = (color, extra) => new T.MeshLambertMaterial(Object.assign({ color }, extra));

/* ---------- Âm thanh ---------- */
class Sfx {
  constructor() {
    this.muted = localStorage.getItem(MUTE_KEY) === '1';
    this.buffers = {};
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = AC ? new AC() : null;
    if (!this.ctx) return;
    this.ctx.resume();
    ['coin', 'hit', 'confirm', 'dash', 'level_up', 'ui', 'land', 'hurt'].forEach(async (n) => {
      try {
        const buf = await (await fetch(`${ASSETS}sfx/${n}.mp3`)).arrayBuffer();
        this.buffers[n] = await this.ctx.decodeAudioData(buf);
      } catch (e) { /* thiếu tiếng thì chơi im lặng */ }
    });
  }
  play(name, vol = 0.5, rate = 1) {
    if (this.muted || !this.ctx || !this.buffers[name]) return;
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = this.buffers[name];
    src.playbackRate.value = rate;
    gain.gain.value = vol;
    src.connect(gain).connect(this.ctx.destination);
    src.start();
  }
  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch (e) { /* storage unavailable */ }
    return this.muted;
  }
  dispose() { if (this.ctx) this.ctx.close(); }
}

/* ---------- Hạt (bụi, tia lửa, cánh hoa vỡ) ---------- */
class Particles {
  constructor(scene, max) {
    this.max = max;
    this.items = Array.from({ length: max }, () => ({ life: 0 }));
    this.next = 0;
    this.geo = new T.BufferGeometry();
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 4);
    this.size = new Float32Array(max);
    this.geo.setAttribute('position', new T.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('pcolor', new T.BufferAttribute(this.col, 4));
    this.geo.setAttribute('psize', new T.BufferAttribute(this.size, 1));
    this.mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { scale: { value: 600 } },
      vertexShader: `attribute vec4 pcolor; attribute float psize; uniform float scale; varying vec4 vC;
        void main(){ vC = pcolor; vec4 mv = modelViewMatrix * vec4(position,1.0); mv.y -= 0.0021*mv.z*mv.z;
        gl_Position = projectionMatrix * mv; gl_PointSize = psize * scale / -mv.z; }`,
      fragmentShader: `varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.32, d) * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a);
        #include <colorspace_fragment>
        }`,
    });
    this.points = new T.Points(this.geo, this.mat);
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.tmp = new T.Color();
  }
  emit(o) {
    const p = this.items[this.next];
    this.next = (this.next + 1) % this.max;
    Object.assign(p, { grav: 0, drag: 0, scroll: 0, grow: 0, alpha: 1 }, o);
    p.total = p.life;
    this.tmp.set(o.color);
    p.r = this.tmp.r; p.g = this.tmp.g; p.b = this.tmp.b;
  }
  update(dt, worldDz) {
    for (let i = 0; i < this.max; i++) {
      const p = this.items[i];
      if (p.life <= 0) { this.size[i] = 0; continue; }
      p.life -= dt;
      p.vy -= p.grav * dt;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy *= k; p.vz *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + worldDz * p.scroll;
      const f = Math.max(0, p.life / p.total);
      this.pos.set([p.x, p.y, p.z], i * 3);
      this.col.set([p.r, p.g, p.b, p.alpha * Math.min(1, f * 1.8)], i * 4);
      this.size[i] = p.size * (1 + p.grow * (1 - f)) * (p.grow ? 1 : Math.min(1, f * 2));
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.pcolor.needsUpdate = true;
    this.geo.attributes.psize.needsUpdate = true;
  }
}

/* ---------- Cổng tam quan ---------- */
const GATE_TEX = { w: 640, h: 300 };

function drawPlaque(ctx, w, h, text) {
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1f4f8f'); g.addColorStop(1, '#12315f');
  ctx.fillStyle = '#f3c14b';
  ctx.beginPath(); ctx.roundRect(4, 4, w - 8, h - 8, 34); ctx.fill();
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(20, 20, w - 40, h - 40, 24); ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = 104, lines;
  const wrap = () => {
    ctx.font = `800 ${size}px "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
    const out = [''];
    text.split(/\s+/).forEach((word) => {
      const last = out[out.length - 1];
      const trial = last ? `${last} ${word}` : word;
      if (ctx.measureText(trial).width > w - 80 && last) out.push(word); else out[out.length - 1] = trial;
    });
    return out;
  };
  for (;;) {
    lines = wrap();
    const fits = lines.length * size * 1.12 <= h - 56 && lines.every((l) => ctx.measureText(l).width <= w - 70);
    if (fits || size <= 40) break;
    size -= 6;
  }
  lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.12 + size * 0.04));
}

function roofGeometry(width) {
  // Mái cong: mặt cắt hình chữ nhật được nhấc 2 đầu lên theo hàm bậc 4.
  const geo = new T.BoxGeometry(width, 0.22, 1.7, 24, 1, 6);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (width / 2);
    const v = p.getZ(i) / 0.85;
    p.setY(i, p.getY(i) + 0.42 * Math.pow(Math.abs(u), 3.2) + 0.5 * (1 - Math.abs(v)) - 0.25);
  }
  geo.computeVertexNormals();
  return geo;
}

class Gate {
  constructor(shared) {
    this.root = new T.Group();
    this.bays = [];
    const { red, redDark, gold, roof, stone, tile } = shared;
    const box = (w, h, d, mat, x, y, z, parent = this.root) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
    };
    [-1.5, -0.5, 0.5, 1.5].forEach((i) => {
      const x = i * LANE, inner = Math.abs(i) < 1, h = inner ? 5.9 : 5.1;
      const col = new T.Mesh(new T.CylinderGeometry(0.2, 0.23, h, 16), red);
      col.position.set(x, h / 2, 0); col.castShadow = true; this.root.add(col);
      const base = new T.Mesh(new T.CylinderGeometry(0.34, 0.42, 0.5, 16), stone);
      base.position.set(x, 0.25, 0); this.root.add(base);
      [0.75, h - 0.35].forEach((y) => {
        const ring = new T.Mesh(new T.CylinderGeometry(0.245, 0.245, 0.14, 16), gold);
        ring.position.set(x, y, 0); this.root.add(ring);
      });
    });
    [-1, 0, 1].forEach((lane, idx) => {
      const x = lane * LANE, up = lane === 0 ? 0.8 : 0;
      box(LANE - 0.4, 0.26, 0.34, red, x, 3.22, 0);
      box(LANE - 0.4, 0.07, 0.38, gold, x, 3.05, 0);
      box(LANE + 0.1, 0.3, 0.42, tile, x, 4.72 + up, 0);
      box(LANE + 0.1, 0.07, 0.46, gold, x, 4.9 + up, 0);
      for (let k = -2; k <= 2; k++) box(0.16, 0.2, 0.7, k % 2 ? tile : gold, x + k * 0.52, 5.05 + up, 0);
      const r = new T.Mesh(roofGeometry(LANE + 0.75), roof);
      r.position.set(x, 5.42 + up, 0); r.castShadow = true; this.root.add(r);
      const ridge = box(LANE - 0.3, 0.18, 0.2, gold, x, 5.78 + up, 0);
      ridge.castShadow = false;
      box(LANE - 0.3, up + 1.3, 0.1, red, x, 3.3 + (up + 1.3) / 2, 0).castShadow = false;
      const cv = document.createElement('canvas');
      cv.width = GATE_TEX.w; cv.height = GATE_TEX.h;
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      const plaque = new T.Mesh(new T.PlaneGeometry(LANE - 0.3, (LANE - 0.3) * GATE_TEX.h / GATE_TEX.w), new T.MeshBasicMaterial({ map: tex, transparent: true }));
      plaque.position.set(x, 3.98, 0.3); this.root.add(plaque);

      const doors = [-1, 1].map((side) => {
        const hinge = new T.Group();
        hinge.position.set(x + side * (LANE / 2 - 0.22), 0, 0);
        const w = LANE / 2 - 0.24;
        const panel = box(w, 2.85, 0.13, redDark, -side * w / 2, 1.52, 0, hinge);
        for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 3; c++) {
          const stud = new T.Mesh(shared.studGeo, gold);
          stud.position.set(-side * (0.24 + c * 0.32), 0.6 + r2 * 0.62, 0.08);
          hinge.add(stud);
        }
        const knock = new T.Mesh(shared.ringGeo, gold);
        knock.position.set(-side * (w - 0.14), 1.45, 0.12); hinge.add(knock);
        this.root.add(hinge);
        return { hinge, panel, side };
      });
      this.bays[idx] = { x, cv, tex, plaque, doors, open: 0, target: 0, speed: 7 };
    });
    this.root.visible = false;
  }
  setup(z, options) {
    this.root.position.z = z;
    this.root.visible = true;
    this.bays.forEach((b, i) => {
      drawPlaque(b.cv.getContext('2d'), GATE_TEX.w, GATE_TEX.h, options[i]);
      b.tex.needsUpdate = true;
      b.plaque.material.color.set(0xffffff);
      b.plaque.scale.setScalar(1);
      b.open = b.target = 0; b.speed = 7;
    });
  }
  update(dt) {
    this.bays.forEach((b) => {
      b.open = damp(b.open, b.target, b.speed, dt);
      b.doors.forEach((d) => { d.hinge.rotation.y = d.side * b.open * 1.75; });
    });
  }
}

/* ---------- Cảnh vật ---------- */
class World {
  constructor(scene, models) {
    this.scene = scene;
    this.scroll = 0;
    this.season = 0;
    const s = SEASONS[0];
    this.cur = {
      top: new T.Color(s.top), low: new T.Color(s.low), leaf: new T.Color(s.leaf), leaf2: new T.Color(s.leaf2),
      grass: new T.Color(s.grass), sun: new T.Color(s.sun), petal: new T.Color(s.petal),
      sunI: s.sunI, hemi: s.hemi, star: s.star, glow: s.glow,
    };
    scene.fog = new T.Fog(s.low, 42, 118);
    this.hemi = new T.HemisphereLight(0xffffff, 0x9bbf7a, s.hemi);
    this.sun = new T.DirectionalLight(s.sun, s.sunI);
    this.sun.position.set(-9, 17, 9);
    this.sun.target.position.set(0, 0, -7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 16, bottom: -14, near: 1, far: 50 });
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    scene.add(this.hemi, this.sun, this.sun.target);
    this.buildSky();
    this.buildGround();
    this.leaf = lambert(s.leaf, { flatShading: true });
    this.leaf2 = lambert(s.leaf2, { flatShading: true });
    this.lantern = new T.MeshBasicMaterial({ color: 0xe2342b });
    this.buildChunks(models);
    this.buildPetals();
  }
  buildSky() {
    this.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: this.cur.top }, low: { value: this.cur.low }, star: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 low; uniform float star; uniform float time;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 d = normalize(vP); float t = smoothstep(-0.16, 0.42, d.y);
          vec3 c = mix(low, top, t);
          vec3 sd = normalize(vec3(-0.34, 0.2, -1.0)); float s = max(dot(d, sd), 0.0);
          c += mix(vec3(1.0,0.85,0.6), vec3(0.75,0.82,1.0), star) * (smoothstep(0.9988, 0.9992, s) * 0.8 + pow(s, 60.0) * 0.22);
          vec2 g = vec2(atan(d.x, -d.z) * 60.0, d.y * 60.0); vec2 id = floor(g); float r = h(id);
          float tw = 0.6 + 0.4 * sin(time * 2.0 + r * 40.0);
          c += star * step(0.965, r) * smoothstep(0.32, 0.0, length(fract(g) - 0.5)) * tw * smoothstep(0.0, 0.3, d.y);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), this.skyMat);
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

    // Núi xa kiểu tranh thuỷ mặc: 3 lớp, càng xa càng nhạt về màu chân trời.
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
    this.grassMat = lambert(SEASONS[0].grass, { map: grassTex, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 3000 });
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
    const path = new T.Mesh(new T.PlaneGeometry(width, 150, 1, 60), lambert(0xffffff, { map: pathTex }));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -58); path.receiveShadow = true;
    this.scene.add(path);
    [-1, 1].forEach((s) => {
      const curb = new T.Mesh(new T.BoxGeometry(0.34, 0.24, 150, 1, 1, 60), lambert(0xd9cbb4));
      curb.position.set(s * (width / 2 + 0.1), 0.1, -58); curb.receiveShadow = true;
      this.scene.add(curb);
    });
  }
  buildChunks(models) {
    const prims = {};
    const woodMat = lambert(0x8a5a3c, { flatShading: true });
    const birch = lambert(0xe9e0d2, { flatShading: true });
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
          mat = isLeaf ? (name === 'tree_oak' || name === 'tree_autumn' ? this.leaf : this.leaf2) : (name === 'tree_autumn' ? birch : woodMat);
        } else if (greenish) mat = this.grassTone || (this.grassTone = lambert(SEASONS[0].grass, { flatShading: true }));
        else if (name.startsWith('rock')) mat = this.rockMat || (this.rockMat = lambert(0xa9a49c, { flatShading: true }));
        else if (name === 'fence') mat = woodMat;
        else mat = lambert(c.clone(), { flatShading: true });
        prims[name].push({ geo: o.geometry, mat, m: o.matrixWorld.clone() });
      });
    });

    const post = new T.CylinderGeometry(0.07, 0.09, 3.5, 8);
    const bulb = new T.SphereGeometry(0.42, 16, 12); bulb.scale(1, 0.82, 1);
    const cap = new T.CylinderGeometry(0.2, 0.2, 0.1, 12);
    const arm = new T.BoxGeometry(1.1, 0.08, 0.08);
    const tassel = new T.CylinderGeometry(0.05, 0.09, 0.42, 6);
    const lacquer = lambert(0x7c1f1b), gold = lambert(0xf0b93a);
    const glowTex = canvasTexture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,150,80,1)'); g.addColorStop(0.35, 'rgba(255,90,40,.45)'); g.addColorStop(1, 'rgba(255,60,20,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    });
    this.glowMat = new T.SpriteMaterial({ map: glowTex, fog: false, blending: T.AdditiveBlending, transparent: true, depthWrite: false });

    this.glowMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'mvPosition.y -= 0.0021 * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;');
    };

    const M = new T.Object3D();
    this.chunks = Array.from({ length: CHUNKS }, (_, ci) => {
      const g = new T.Group();
      const place = {};
      const add = (name, x, z, scale, ry = rand(0, 6.28), sy = 1) => {
        M.position.set(x, 0, z); M.rotation.set(0, ry, 0); M.scale.set(scale, scale * sy, scale); M.updateMatrix();
        (place[name] = place[name] || []).push(M.matrix.clone());
      };
      [-1, 1].forEach((s) => {
        for (let i = 0; i < 5; i++) add(pick(['tree_oak', 'tree_fat', 'tree_autumn', 'tree_oak']), s * rand(8.2, 11), -i * (CHUNK_LEN / 5) - rand(0, 4), rand(2.9, 4.1), undefined, rand(0.92, 1.12));
        for (let i = 0; i < 9; i++) add(pick(['tree_pine', 'tree_pine_tall', 'tree_fat', 'tree_oak']), s * rand(13, 34), -rand(0, CHUNK_LEN), rand(3.6, 6.2));
        for (let i = 0; i < 6; i++) add('bush_large', s * rand(5.9, 8.5), -rand(0, CHUNK_LEN), rand(1.8, 3));
        for (let i = 0; i < 9; i++) add(pick(['flower_red', 'flower_red', 'mushroom_red']), s * rand(5.5, 9), -rand(0, CHUNK_LEN), rand(1.6, 2.4));
        for (let i = 0; i < 2; i++) add(pick(['rock_small', 'rock_large']), s * rand(6.2, 13), -rand(0, CHUNK_LEN), rand(1.8, 3.4));
        for (let i = 0; i < CHUNK_LEN / 2; i++) add('fence', s * 5.35, -i * 2, 2, Math.PI / 2);
      });
      Object.entries(place).forEach(([name, mats]) => prims[name].forEach((p) => {
        const im = new T.InstancedMesh(p.geo, p.mat, mats.length);
        mats.forEach((mm, i) => im.setMatrixAt(i, mm.clone().multiply(p.m)));
        im.castShadow = name !== 'flower_red' && name !== 'mushroom_red'; im.receiveShadow = true; im.frustumCulled = false;
        g.add(im);
      }));
      [-1, 1].forEach((s) => [-4, -20].forEach((z) => {
        const l = new T.Group();
        l.position.set(s * 5.75, 0, z);
        const mk = (geo, mat, x, y) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, 0); m.castShadow = true; l.add(m); };
        mk(post, lacquer, 0, 1.75); mk(arm, lacquer, -s * 0.45, 3.4);
        mk(cap, gold, -s * 0.85, 3.2); mk(bulb, this.lantern, -s * 0.85, 2.85); mk(cap, gold, -s * 0.85, 2.5); mk(tassel, gold, -s * 0.85, 2.24);
        const glow = new T.Sprite(this.glowMat);
        glow.position.set(-s * 0.85, 2.85, 0); glow.scale.setScalar(2.6); l.add(glow);
        g.add(l);
      }));
      g.position.z = 14 - ci * CHUNK_LEN;
      this.scene.add(g);
      return g;
    });
  }
  buildPetals() {
    const N = 130;
    const shape = new T.CircleGeometry(0.1, 6); shape.scale(1, 0.62, 1);
    this.petalMat = new T.MeshBasicMaterial({ color: SEASONS[0].petal, side: T.DoubleSide });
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
    this.petalData.forEach((p, i) => {
      p.y -= p.v * dt; p.z += dz * 0.75; p.x += Math.sin(t * 1.4 + p.p) * dt * 0.9;
      if (p.y < 0) p.y += 11;
      if (p.z > 9) p.z -= 55;
      this.pm.position.set(p.x, p.y, p.z);
      this.pm.rotation.set(t * p.v * 2 + p.p, t * p.v + p.p, p.p);
      this.pm.scale.setScalar(p.s); this.pm.updateMatrix();
      this.petals.setMatrixAt(i, this.pm.matrix);
    });
    this.petals.instanceMatrix.needsUpdate = true;
    this.clouds.forEach((c) => { c.position.x += dt * 1.1; if (c.position.x > 140) c.position.x = -140; });

    const target = SEASONS[this.season], c = this.cur, k = 1 - Math.exp(-1.1 * dt);
    this.tmp = this.tmp || new T.Color();
    ['top', 'low', 'leaf', 'leaf2', 'grass', 'sun', 'petal'].forEach((key) => c[key].lerp(this.tmp.set(target[key]), k));
    ['sunI', 'hemi', 'star', 'glow'].forEach((key) => { c[key] = T.MathUtils.lerp(c[key], target[key], k); });
    this.scene.fog.color.copy(c.low);
    this.leaf.color.copy(c.leaf); this.leaf2.color.copy(c.leaf2);
    this.grassMat.color.copy(c.grass);
    if (this.grassTone) this.grassTone.color.copy(c.grass).multiplyScalar(0.86);
    this.sun.color.copy(c.sun); this.sun.intensity = c.sunI; this.hemi.intensity = c.hemi;
    this.petalMat.color.copy(c.petal);
    this.skyMat.uniforms.star.value = c.star; this.skyMat.uniforms.time.value = t;
    this.glowMat.opacity = Math.min(1, c.glow * 0.6);
    this.lantern.color.setRGB(0.76 + c.glow * 0.14, 0.05 + c.glow * 0.09, 0.03 + c.glow * 0.02);
    this.mountains.forEach((m) => m.material.color.copy(c.top).lerp(c.low, m.userData.mix));
    this.clouds.forEach((s) => { s.material.opacity = 0.85 - c.star * 0.65; });
  }
}

/* ---------- Tải tài nguyên ---------- */
let assetsPromise = null;
function loadAssets(onProgress) {
  if (!assetsPromise) {
    const loader = new T.GLTFLoader();
    loader.setMeshoptDecoder(T.MeshoptDecoder);
    const names = ['scholar', 'coin', 'tree_oak', 'tree_fat', 'tree_autumn', 'tree_pine', 'tree_pine_tall', 'bush_large', 'rock_small', 'rock_large', 'flower_red', 'mushroom_red', 'fence'];
    let done = 0;
    assetsPromise = Promise.all(names.map((n) => loader.loadAsync(`${ASSETS}models/${n}.glb`).then((g) => {
      done++; if (assetsPromise.onProgress) assetsPromise.onProgress(done / names.length);
      return [n, g];
    }))).then(Object.fromEntries);
    assetsPromise.catch(() => { assetsPromise = null; });
  }
  assetsPromise.onProgress = onProgress;
  return assetsPromise;
}

/* ---------- Câu hỏi ---------- */
const senses = (vn) => vn.toLowerCase().split(/[,;/()]/).map((s) => s.trim()).filter(Boolean);
function makeQuestion(word, pool) {
  const used = new Set(senses(word.vn));
  const wrong = [];
  for (const w of shuffled(pool)) {
    if (wrong.length === 2) break;
    const parts = senses(w.vn);
    if (w.hanzi === word.hanzi || !parts.length || parts.some((p) => used.has(p))) continue;
    parts.forEach((p) => used.add(p));
    wrong.push(w.vn);
  }
  const options = shuffled([word.vn, ...wrong]);
  return { word, options, answer: options.indexOf(word.vn) };
}

/* ---------- Game ---------- */
export function startRunner3D({ deck, pool, diff, speak, onExit }) {
  const cfg = DIFFS[diff] || DIFFS.normal;
  const root = document.createElement('div');
  root.className = 'g3';
  root.innerHTML = `
    <canvas class="g3-canvas"></canvas>
    <div class="g3-flash"></div>
    <div class="g3-hud" hidden>
      <div class="g3-top">
        <div class="g3-btns">
          <button type="button" class="g3-ic" data-a="exit" aria-label="Thoát"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
          <button type="button" class="g3-ic" data-a="pause" aria-label="Tạm dừng"><svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg></button>
          <button type="button" class="g3-ic" data-a="mute" aria-label="Âm thanh"></button>
        </div>
        <div class="g3-stats"><div class="g3-lives"></div><div class="g3-score">0</div></div>
      </div>
      <div class="g3-progress"><i></i></div>
      <button type="button" class="g3-word" aria-label="Nghe lại"><b></b><span></span></button>
      <div class="g3-combo"></div>
      <div class="g3-answers"></div>
    </div>
    <div class="g3-big"></div>
    <div class="g3-panel g3-loading"><div class="g3-load-t">Đang dựng đường đua…</div><div class="g3-load"><i></i></div></div>`;
  document.body.appendChild(root);
  const prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  const $ = (s) => root.querySelector(s);
  const sfx = new Sfx();

  let renderer, raf = 0, dead = false, onKey, onHash, onVis, onResize;
  const timers = new Set();

  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    timers.clear();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', onHash);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    sfx.dispose();
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
    document.documentElement.style.overflow = prevOverflow;
    root.remove();
  }
  onHash = destroy;
  window.addEventListener('hashchange', onHash);
  const exit = () => { destroy(); onExit(); };

  function fail(msg) {
    const p = $('.g3-panel');
    p.className = 'g3-panel';
    p.innerHTML = `<div class="g3-card"><h2>Không mở được game</h2><p>${esc(msg)}</p><div class="g3-row"><button type="button" class="g3-btn pri">Quay lại</button></div></div>`;
    p.querySelector('button').onclick = exit;
  }

  try {
    renderer = new T.WebGLRenderer({ canvas: $('.g3-canvas'), antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    fail('Trình duyệt hoặc máy này không hỗ trợ đồ hoạ 3D (WebGL).');
    return { destroy };
  }

  loadAssets((p) => { const b = $('.g3-load i'); if (b) b.style.width = `${p * 100}%`; })
    .then((assets) => { if (!dead) run(assets); })
    .catch((e) => { console.error(e); if (!dead) fail('Không tải được dữ liệu game. Kiểm tra mạng rồi thử lại.'); });

  function run(assets) {
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(55, 1, 0.1, 700);
    const trees = {};
    Object.entries(assets).forEach(([k, g]) => { if (k !== 'scholar' && k !== 'coin') trees[k] = g.scene; });
    const world = new World(scene, trees);
    const particles = new Particles(scene, 420);

    const shared = {
      red: lambert(0xc62a24), redDark: lambert(0x9e1f1d), gold: lambert(0xf4be42, { emissive: 0x4a3000 }),
      roof: lambert(0x1f8a72), stone: lambert(0xd8cfc0), tile: lambert(0x1d6fa8),
      studGeo: new T.SphereGeometry(0.065, 8, 6), ringGeo: new T.TorusGeometry(0.11, 0.025, 8, 16),
    };
    const gates = [new Gate(shared), new Gate(shared)];
    gates.forEach((g) => scene.add(g.root));
    let gateIdx = 0, gate = null;

    /* Nhân vật */
    const hero = new T.Group();
    const scholar = buildScholar(assets.scholar);
    const body = scholar.root;
    body.scale.setScalar(0.7);
    body.rotation.y = Math.PI;
    hero.add(body);
    scene.add(hero);
    const mixer = new T.AnimationMixer(body);
    const clip = (n) => mixer.clipAction(assets.scholar.animations.find((a) => a.name === n));
    const acts = { run: clip('Run'), hit: clip('RecieveHit'), idle: clip('Idle'), death: clip('Death') };
    ['hit', 'death'].forEach((k) => { acts[k].setLoop(T.LoopOnce); acts[k].clampWhenFinished = true; });
    let act = null;
    function playAct(name, fade = 0.15) {
      const next = acts[name];
      if (act === next && name === 'run') return;
      next.reset().setEffectiveWeight(1).play();
      if (act && act !== next) act.crossFadeTo(next, fade, false);
      act = next;
    }
    playAct('idle');
    mixer.addEventListener('finished', (e) => { if (e.action !== acts.death && (mode === 'play')) playAct('run', 0.2); });

    /* Xu bay ra khi trả lời đúng */
    const coins = Array.from({ length: 16 }, () => {
      const m = assets.coin.scene.clone(true);
      m.traverse((o) => { if (o.isMesh) { o.material = shared.gold; } });
      m.scale.setScalar(0.5); m.visible = false; scene.add(m);
      return { m, life: 0, v: new T.Vector3() };
    });
    let coinNext = 0;

    /* Trạng thái */
    let mode = 'count', time = 0, countStart = 0, speed = 0, targetSpeed = 0, lane = 1, laneX = 0, jumpT = -1, dustT = 0;
    let shake = 0, fovKick = 0, slow = 1, won3d = false;
    let queue, qIndex, score, combo, maxCombo, lives, right, missed, q = null, resolved = true, locked = false;
    let base;

    // Hẹn giờ theo thời gian trong game, để tạm dừng thì mọi thứ cùng dừng.
    const later = (sec, fn) => { timers.add({ at: time + sec, fn }); };

    const introTime = () => time - countStart;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    onResize = () => {
      const w = root.clientWidth, h = root.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const portrait = w / h < 0.9;
      base = portrait ? { look: 1.7, dist: 11.5, h: 6.4, fov: Math.min(76, 2 * Math.atan(0.36 / (w / h)) * 57.3) } : { look: 0.9, dist: 8, h: 4.4, fov: 54 };
      particles.mat.uniforms.scale.value = h * pixelRatio * 0.9;
    };
    window.addEventListener('resize', onResize);
    onResize();

    const muteIcon = () => {
      $('[data-a=mute]').innerHTML = sfx.muted
        ? '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.500l5 5M21 9.500l-5 5"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
    };
    muteIcon();

    function setLane(i, silent) {
      if (mode !== 'play' || locked || i < 0 || i > 2) return;
      if (i !== lane && !silent) sfx.play('dash', 0.35, 1.1);
      lane = i;
      root.querySelectorAll('.g3-ans').forEach((el, k) => el.classList.toggle('on', k === lane));
    }

    function renderLives() {
      $('.g3-lives').innerHTML = [0, 1, 2].map((i) => `<svg class="${i < lives ? '' : 'off'}" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.7-9.6-9.300C.9 8.2 2.8 4.5 6.5 4.500c2.3 0 4 1.2 5.5 3.2 1.5-2 3.2-3.2 5.5-3.2 3.7 0 5.6 3.7 4.1 7.200C19.5 16.3 12 21 12 21z"/></svg>`).join('');
    }
    function popup(text, cls = '') {
      const el = $('.g3-big');
      el.className = `g3-big ${cls}`;
      el.innerHTML = text;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([
        { opacity: 0, transform: 'translate(-50%,-50%) scale(.3) rotate(-8deg)' },
        { opacity: 1, transform: 'translate(-50%,-50%) scale(1.15) rotate(2deg)', offset: 0.25 },
        { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.7 },
        { opacity: 0, transform: 'translate(-50%,-90%) scale(1.05)' },
      ], { duration: 950, easing: 'ease-out', fill: 'forwards' });
    }
    function flash(color) {
      const f = $('.g3-flash');
      f.style.background = color;
      f.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    }

    function reset() {
      timers.clear();
      countStart = time;
      queue = shuffled(deck).slice(0, RUN_LENGTH);
      qIndex = -1; score = 0; combo = 0; maxCombo = 0; lives = 3; right = 0; missed = [];
      q = null; resolved = true; locked = false; lane = 1; laneX = 0; jumpT = -1; slow = 1;
      speed = 0; targetSpeed = 0; world.season = 0;
      if (won3d) { won3d = false; scholar.cheer(0); }
      gates.forEach((g) => { g.root.visible = false; });
      gate = null;
      renderLives();
      $('.g3-score').textContent = '0';
      $('.g3-progress i').style.width = '0%';
      $('.g3-combo').textContent = '';
      $('.g3-word').classList.remove('show');
      $('.g3-answers').innerHTML = '';
      $('.g3-hud').hidden = false;
      const panel = $('.g3-panel'); if (panel) panel.remove();
      mode = 'count';
      playAct('idle', 0.2);
      ['3', '2', '1'].forEach((n, i) => later(0.35 + i * 0.75, () => { popup(n, 'cn'); sfx.play('ui', 0.5, 1 + i * 0.12); }));
      later(2.6, () => {
        popup('跑!', 'cn go'); sfx.play('level_up', 0.45);
        mode = 'play'; targetSpeed = cfg.speed; playAct('run', 0.25);
        later(0.35, nextQuestion);
      });
    }

    function nextQuestion() {
      qIndex++;
      if (qIndex >= queue.length) { finish(true); return; }
      q = makeQuestion(queue[qIndex], pool);
      resolved = false; locked = false; slow = 1;
      const t = Math.max(cfg.time * 0.62, cfg.time - right * 0.09);
      targetSpeed = cfg.speed + right * 0.28;
      gateIdx = 1 - gateIdx;
      gate = gates[gateIdx];
      gate.setup(-targetSpeed * t, q.options);
      const w = $('.g3-word');
      w.querySelector('b').textContent = q.word.hanzi;
      w.querySelector('span').textContent = q.word.pinyin || '';
      w.classList.add('show');
      w.animate([{ transform: 'translateX(-50%) translateY(-40px) scale(.7)', opacity: 0 }, { transform: 'translateX(-50%) translateY(6px) scale(1.06)', opacity: 1, offset: 0.6 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
      $('.g3-answers').innerHTML = q.options.map((o, i) => `<button type="button" class="g3-ans${i === lane ? ' on' : ''}" data-i="${i}">${esc(o)}</button>`).join('');
      root.querySelectorAll('.g3-ans').forEach((el, i) => el.animate([{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 60 * i, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'backwards' }));
      if (!sfx.muted) speak(q.word.hanzi);
    }

    function burst(x, y, z, colors, n, power) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, 6.28), u = rand(0.2, 1);
        particles.emit({ x, y, z, vx: Math.cos(a) * power * u, vy: rand(0.2, 1) * power, vz: Math.sin(a) * power * u, life: rand(0.5, 1.1), size: rand(0.12, 0.3), color: pick(colors), grav: 13, drag: 1.4, scroll: 0.35 });
      }
    }

    function resolve() {
      resolved = true;
      const ok = lane === q.answer;
      const x = (lane - 1) * LANE;
      root.querySelectorAll('.g3-ans').forEach((el, i) => {
        if (i === q.answer) el.classList.add('ok'); else if (i === lane) el.classList.add('bad'); else el.classList.add('dim');
      });
      gate.bays.forEach((b, i) => b.plaque.material.color.set(i === q.answer ? 0xb8ffb0 : 0x8a8a9a));
      if (ok) {
        right++; combo++; maxCombo = Math.max(maxCombo, combo);
        const gain = 100 + Math.min(combo - 1, 10) * 20;
        score += gain;
        $('.g3-score').textContent = score;
        $('.g3-score').animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300 });
        fovKick = reduce ? 0 : 9;
        sfx.play('coin', 0.45, 1 + Math.min(combo, 8) * 0.04); sfx.play('confirm', 0.4);
        burst(x, 1.6, -1.5, [0xffd54a, 0xffffff, 0xff7f6b, 0x7be0a5, 0x7cc8ff], 46, 8);
        for (let i = 0; i < 8; i++) {
          const c = coins[coinNext]; coinNext = (coinNext + 1) % coins.length;
          c.m.visible = true; c.life = 1; c.m.position.set(x + rand(-0.6, 0.6), 1.2, -1);
          c.v.set(rand(-3, 3), rand(6, 10), rand(-4, 1));
        }
        popup(combo >= 3 ? `<small>连击</small>×${combo}` : pick(['对!', '好!', '棒!']), 'good');
        const cb = $('.g3-combo');
        cb.textContent = combo >= 2 ? `Combo ×${combo}` : '';
        if (right % 5 === 0) {
          world.season = (world.season + 1) % SEASONS.length;
          later(0.9, () => { popup(SEASONS[world.season].name, 'cn'); sfx.play('level_up', 0.4); });
        }
      } else {
        lives--; combo = 0; missed.push({ word: q.word, chose: q.options[lane] });
        renderLives();
        $('.g3-combo').textContent = '';
        shake = reduce ? 0 : 0.7; slow = 0.22; jumpT = -1;
        flash('#e2342b');
        playAct('hit', 0.05);
        sfx.play('hit', 0.7); sfx.play('hurt', 0.4);
        burst(x, 1.4, -1.3, [0x9e1f1d, 0xc62a24, 0xf4be42, 0x6d3a22], 44, 7);
        const b = gate.bays[lane]; b.target = 1; b.speed = 16;
        popup('✗', 'bad');
      }
      gate.bays[q.answer].target = 1;
      $('.g3-progress i').style.width = `${((qIndex + 1) / queue.length) * 100}%`;
      if (lives <= 0) { later(0.35, () => finish(false)); return; }
      later(ok ? 0.75 : 1.5, nextQuestion);
      if (!ok) later(0.7, () => { slow = 1; });
    }

    function finish(won) {
      mode = 'end';
      targetSpeed = 0;
      playAct(won ? 'idle' : 'death', 0.2);
      if (won) { won3d = true; later(0.25, () => scholar.cheer(1)); }
      sfx.play(won ? 'level_up' : 'land', 0.6);
      if (won) for (let i = 0; i < 6; i++) later(i * 0.3, () => burst(rand(-3, 3), rand(2.5, 4.5), rand(-4, 0), [0xffd54a, 0xff7f6b, 0x7be0a5, 0x7cc8ff, 0xf9a8c4], 40, 7));
      let best = 0;
      try { best = Number(localStorage.getItem(BEST_KEY)) || 0; if (score > best) localStorage.setItem(BEST_KEY, String(score)); } catch (e) { /* storage unavailable */ }
      later(won ? 1.5 : 1.2, () => {
        $('.g3-hud').hidden = true;
        gates.forEach((g) => { g.root.visible = false; });
        const answered = qIndex + (won ? 0 : 1);
        const stars = won ? (missed.length === 0 ? 3 : missed.length === 1 ? 2 : 1) : 0;
        const p = document.createElement('div');
        p.className = 'g3-panel';
        p.innerHTML = `<div class="g3-card">
          <div class="g3-stars">${[0, 1, 2].map((i) => `<svg class="${i < stars ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 2.500l2.9 6.1 6.6.9-4.8 4.6 1.2 6.600L12 17.500l-5.9 3.2 1.2-6.600L2.5 9.500l6.6-.9z"/></svg>`).join('')}</div>
          <h2>${won ? 'Về đích!' : 'Hết lượt!'}</h2>
          <div class="g3-final">${score}</div>
          <div class="g3-sub">${score > best && score > 0 ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(best, score)}`} · Đúng ${right}/${answered} · Combo cao nhất ×${maxCombo}</div>
          ${missed.length ? `<div class="g3-miss"><h3>Từ cần ôn lại</h3>${missed.map((m) => `<button type="button" data-say="${esc(m.word.hanzi)}"><b>${esc(m.word.hanzi)}</b><i>${esc(m.word.pinyin || '')}</i><span>${esc(m.word.vn)}</span></button>`).join('')}</div>` : ''}
          <div class="g3-row"><button type="button" class="g3-btn" data-a="exit">Thoát</button><button type="button" class="g3-btn pri" data-a="again">Chạy lại</button></div></div>`;
        root.appendChild(p);
        p.querySelector('.g3-card').animate([{ transform: 'translateY(60px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1.1)' });
      });
    }

    let paused = false;
    function setPause(v) {
      if (v === paused || (mode !== 'play' && mode !== 'count')) return;
      paused = v;
      if (v) {
        const p = document.createElement('div');
        p.className = 'g3-panel';
        p.innerHTML = '<div class="g3-card"><h2>Tạm dừng</h2><div class="g3-row"><button type="button" class="g3-btn" data-a="exit">Thoát</button><button type="button" class="g3-btn pri" data-a="resume">Chơi tiếp</button></div></div>';
        root.appendChild(p);
      } else { const p = $('.g3-panel'); if (p) p.remove(); }
    }

    let swipe = null;
    root.addEventListener('pointerdown', (e) => {
      const ans = e.target.closest('.g3-ans');
      if (ans) { setLane(Number(ans.dataset.i)); return; }
      if (e.target.closest('button,.g3-panel')) return;
      swipe = { x: e.clientX, y: e.clientY };
    });
    root.addEventListener('pointermove', (e) => {
      if (!swipe || Math.abs(e.clientX - swipe.x) < 34) return;
      setLane(lane + Math.sign(e.clientX - swipe.x));
      swipe.x = e.clientX; swipe.moved = true;
    });
    root.addEventListener('pointerup', (e) => {
      if (swipe && !swipe.moved) setLane(Math.min(2, Math.floor(((e.clientX - root.getBoundingClientRect().left) / root.clientWidth) * 3)));
      swipe = null;
    });
    root.addEventListener('pointercancel', () => { swipe = null; });
    root.addEventListener('click', (e) => {
      const say = e.target.closest('[data-say]');
      if (say) { speak(say.dataset.say); return; }
      if (e.target.closest('.g3-word') && q) { speak(q.word.hanzi); return; }
      const b = e.target.closest('[data-a]');
      if (!b) return;
      const a = b.dataset.a;
      if (a === 'exit') exit();
      else if (a === 'pause') setPause(true);
      else if (a === 'resume') setPause(false);
      else if (a === 'again') reset();
      else if (a === 'mute') { if (sfx.toggle() && window.speechSynthesis) window.speechSynthesis.cancel(); muteIcon(); b.blur(); }
    });
    onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') setLane(lane - 1);
      else if (e.key === 'ArrowRight' || e.key === 'd') setLane(lane + 1);
      else if (['1', '2', '3'].includes(e.key)) setLane(Number(e.key) - 1);
      else if (e.key === 'Escape' || e.key === 'p') setPause(!paused);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    onVis = () => { if (document.hidden) setPause(true); };
    document.addEventListener('visibilitychange', onVis);

    /* Vòng lặp */
    const look = new T.Vector3(0, 1.8, -7);
    let last = performance.now(), slowFrames = 0, frames = 0;

    function tick(now) {
      if (dead) return;
      raf = requestAnimationFrame(tick);
      const raw = (now - last) / 1000;
      last = now;
      if (paused) return;
      const dt = Math.min(raw, 0.05);
      // Máy yếu: hạ độ phân giải trước, rồi mới tắt bóng đổ.
      frames++; if (raw > 0.028 && raw < 0.3) slowFrames++;
      if (frames === 90) {
        if (slowFrames > 45) {
          if (pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - 0.5); renderer.setPixelRatio(pixelRatio); onResize(); }
          else if (world.sun.castShadow) world.sun.castShadow = false;
        }
        frames = slowFrames = 0;
      }
      time += dt;
      [...timers].forEach((t) => { if (time >= t.at) { timers.delete(t); t.fn(); } });

      speed = damp(speed, targetSpeed * slow, slow < 1 ? 14 : 3.2, dt);
      const dz = speed * dt;
      world.update(dt, dz, time);
      gates.forEach((g) => {
        if (!g.root.visible) return;
        g.root.position.z += dz;
        g.update(dt);
        if (g.root.position.z > 16) g.root.visible = false;
      });

      if (q && !resolved && mode === 'play') {
        const gz = gate.root.position.z;
        const eta = -gz / Math.max(speed, 1);
        if (!locked && eta < 0.42) {
          locked = true;
          if (lane === q.answer) { gate.bays[lane].target = 1; gate.bays[lane].speed = 11; jumpT = 0; }
        }
        if (gz > -1.5) resolve();
      }

      /* Nhân vật */
      const tx = (lane - 1) * LANE;
      const prev = laneX;
      laneX = damp(laneX, mode === 'count' ? 0 : tx, 11, dt);
      const vx = (laneX - prev) / Math.max(dt, 0.001);
      hero.position.x = laneX;
      if (jumpT >= 0) { jumpT += dt / 0.72; if (jumpT >= 1) { jumpT = -1; sfx.play('land', 0.25); } }
      hero.position.y = jumpT >= 0 ? Math.sin(Math.PI * jumpT) * 0.95 : won3d ? Math.abs(Math.sin(time * 7)) * 0.5 : 0;
      hero.rotation.y = damp(hero.rotation.y, T.MathUtils.clamp(-vx * 0.05, -0.6, 0.6), 14, dt);
      hero.rotation.z = damp(hero.rotation.z, T.MathUtils.clamp(-vx * 0.014, -0.2, 0.2), 12, dt);
      // Đang bay thì gần như giữ nguyên thế sải chân.
      acts.run.timeScale = jumpT >= 0 ? 0.35 : 0.7 + speed * 0.062;
      mixer.update(dt);
      scholar.update(dt, time, speed);

      if (speed > 6 && jumpT < 0) {
        dustT -= dt;
        if (dustT <= 0) {
          dustT = 0.045;
          particles.emit({ x: laneX + rand(-0.3, 0.3), y: 0.12, z: rand(0.3, 0.9), vx: rand(-0.5, 0.5), vy: rand(0.4, 1.3), vz: rand(1, 3), life: rand(0.35, 0.6), size: rand(0.22, 0.4), grow: 1.4, color: 0xe9d9bd, alpha: 0.42, scroll: 0.5 });
        }
      }
      coins.forEach((c) => {
        if (c.life <= 0) return;
        c.life -= dt * 1.15; c.v.y -= 17 * dt;
        c.m.position.addScaledVector(c.v, dt); c.m.rotation.y += dt * 11;
        c.m.scale.setScalar(0.5 * Math.min(1, c.life * 3));
        if (c.life <= 0) c.m.visible = false;
      });
      particles.update(dt, dz);

      /* Camera */
      fovKick = damp(fovKick, 0, 3.5, dt);
      shake = damp(shake, 0, 5, dt);
      const fov = base.fov + fovKick + speed * 0.16;
      if (Math.abs(fov - camera.fov) > 0.01) { camera.fov = fov; }
      camera.updateProjectionMatrix();
      let cx = laneX * 0.32, cy = base.h, cz = base.dist;
      if (mode === 'count') { const a = Math.min(1, introTime() / 2.6), e = 1 - Math.pow(1 - a, 3); cx = Math.sin((1 - e) * 2.3) * 5.5; cz = T.MathUtils.lerp(-4.5, base.dist, e); cy = T.MathUtils.lerp(1.7, base.h, e); }
      else if (mode === 'end') { const a = time * 0.25; cx = laneX + Math.sin(a) * 5; cz = Math.cos(a) * 5.5; cy = 2.4; }
      // Lao thấp qua ô cửa theo chó, nếu không camera sẽ xuyên qua mái cổng.
      const gz = gate ? gate.root.position.z : 99;
      const diving = mode === 'play' && gate && gate.root.visible && gz > -speed * 0.5 && gz < camera.position.z + 0.7;
      if (diving) { cx = laneX; cy = 2.1; cz = 3.9; }
      const k = diving ? 9 : mode === 'play' ? 4.5 : mode === 'end' ? 2.2 : 30;
      camera.position.x = damp(camera.position.x, cx, k, dt);
      camera.position.y = damp(camera.position.y, cy + Math.sin(time * 9) * speed * 0.0016, k, dt);
      camera.position.z = damp(camera.position.z, cz, k, dt);
      const close = mode === 'end' ? 1 : mode === 'play' ? 0 : 1 - Math.pow(Math.min(1, introTime() / 2.6), 2.5);
      look.set(damp(look.x, T.MathUtils.lerp(laneX * 0.42, laneX, close), 9, dt), damp(look.y, T.MathUtils.lerp(base.look, 0.9, close), 5, dt), damp(look.z, T.MathUtils.lerp(-7, 0, close), 5, dt));
      camera.lookAt(look);
      if (shake > 0.01) { camera.position.x += rand(-1, 1) * shake * 0.4; camera.position.y += rand(-1, 1) * shake * 0.4; camera.rotation.z += rand(-1, 1) * shake * 0.03; }
      world.sky.position.copy(camera.position);
      renderer.render(scene, camera);
    }
    reset();
    raf = requestAnimationFrame((n) => { last = n; tick(n); });
  }

  return { destroy };
}
