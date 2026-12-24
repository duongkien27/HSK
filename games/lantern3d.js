/* Rơi chữ — "Đèn trời" (Three.js/WebGL). Chữ Hán nằm trên đèn Khổng Minh đang
   rơi xuống mặt hồ; chọn đúng nghĩa thì đèn bừng sáng bay lên trời, sai hoặc
   chậm thì đèn rơi xuống nước và tắt. Đèn đã cứu ở lại trên trời làm tiến độ. */
import * as T from '../assets/vendor/three-games.min.js';
import { buildScholar } from './scholar.js';
import { Particles, canvasTexture, createShell, damp, lambert, makeQuestion, pick, rand, shuffled } from './shell.js';

const RUN_LENGTH = 20;
const FALL_TIME = { easy: 9, normal: 6.5, hard: 4.4 };
const NIGHT = { top: 0x0a1238, mid: 0x2b2f78, low: 0xb06a8e, water: 0x101a48 };
const GOLD = [0xffd54a, 0xffb347, 0xfff2b0];
const PARTY = [0xffd54a, 0xff7f6b, 0x7be0a5, 0x7cc8ff, 0xf9a8c4, 0xffffff];

/* ---------- Đèn Khổng Minh ---------- */
const TEX = 1024;
function drawPaper(ctx, hanzi) {
  const h = TEX / 2, w = TEX;
  const g = ctx.createLinearGradient(0, h, 0, 0);
  g.addColorStop(0, '#fff3b8'); g.addColorStop(0.3, '#ffcf62'); g.addColorStop(0.7, '#ff8f3a'); g.addColorStop(1, '#d9481f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(140,50,10,.28)'; ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo((i / 8) * w, 0); ctx.lineTo((i / 8) * w, h); ctx.stroke(); }
  const chars = [...hanzi];
  // Viết dọc như trên đèn thật; từ 4 chữ trở lên thì chia hai cột, đọc trái sang phải.
  const cols = chars.length <= 3 ? 1 : 2, rows = Math.ceil(chars.length / cols);
  const size = Math.min(cols === 1 ? 225 : 165, (h * 0.7) / rows);
  const glow = ctx.createRadialGradient(w / 2, h * 0.52, 20, w / 2, h * 0.52, 260);
  glow.addColorStop(0, 'rgba(255,250,215,.95)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = glow; ctx.fillRect(w / 2 - 260, 0, 520, h);
  ctx.fillStyle = '#4d0f08'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${size}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
  chars.forEach((c, i) => {
    const row = cols === 1 ? i : Math.floor(i / cols), col = cols === 1 ? 0 : i % cols;
    ctx.fillText(c, w / 2 + (col - (cols - 1) / 2) * size * 1.04, h * 0.59 + (row - (rows - 1) / 2) * size * 1.02);
  });
}

function drawTag(ctx, w, h, text) {
  ctx.clearRect(0, 0, w, h);
  if (!text) return;
  ctx.fillStyle = '#f3c14b'; ctx.beginPath(); ctx.roundRect(4, 4, w - 8, h - 8, 34); ctx.fill();
  ctx.fillStyle = '#8f1d1a'; ctx.beginPath(); ctx.roundRect(13, 13, w - 26, h - 26, 27); ctx.fill();
  let size = 78;
  do { ctx.font = `700 ${size}px "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`; size -= 4; } while (ctx.measureText(text).width > w - 60 && size > 30);
  ctx.fillStyle = '#fff6df'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 4);
}

class Lantern {
  constructor(shared) {
    this.root = new T.Group();
    this.body = new T.Group();
    this.root.add(this.body);
    const canvas = document.createElement('canvas');
    canvas.width = TEX; canvas.height = TEX / 2;
    this.ctx = canvas.getContext('2d');
    this.tex = new T.CanvasTexture(canvas);
    this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
    this.paper = new T.MeshBasicMaterial({ map: this.tex, side: T.DoubleSide, transparent: true });
    const paper = new T.Mesh(shared.paperGeo, this.paper);
    this.body.add(paper);
    const rim = new T.Mesh(shared.rimGeo, shared.rim); rim.position.y = -1.3; rim.rotation.x = Math.PI / 2;
    this.body.add(rim);
    this.flame = new T.Sprite(new T.SpriteMaterial({ map: shared.flameTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false }));
    this.flame.position.y = -1.28; this.body.add(this.flame);
    this.halo = new T.Sprite(new T.SpriteMaterial({ map: shared.glowTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false }));
    this.root.add(this.halo);
    const tc = document.createElement('canvas'); tc.width = 512; tc.height = 128;
    this.tagCtx = tc.getContext('2d');
    this.tagTex = new T.CanvasTexture(tc); this.tagTex.colorSpace = T.SRGBColorSpace;
    this.tag = new T.Mesh(new T.PlaneGeometry(1.9, 0.475), new T.MeshBasicMaterial({ map: this.tagTex, transparent: true }));
    this.tag.position.set(0, -1.86, 0.1); this.body.add(this.tag);
    // Bóng phản chiếu: bản sao lật ngược dưới mặt nước bán trong suốt.
    this.mirror = new T.Group();
    this.mirror.add(new T.Mesh(shared.paperGeo, this.paper));
    this.mGlow = new T.Sprite(this.halo.material); this.mirror.add(this.mGlow);
    this.phase = rand(0, 6);
    this.state = 'idle';
    this.light = 1;
    this.scale = 1;
    this.pos = new T.Vector3();
    this.vel = new T.Vector3();
    this.age = 0;
  }
  write(word, showPinyin) {
    drawPaper(this.ctx, word.hanzi); this.tex.needsUpdate = true;
    this.setTag(showPinyin ? word.pinyin : '');
  }
  setTag(text) { drawTag(this.tagCtx, 512, 128, text || ''); this.tagTex.needsUpdate = true; this.tag.visible = !!text; }
  apply(t) {
    const flick = 0.92 + 0.08 * Math.sin(t * 17 + this.phase) + 0.05 * Math.sin(t * 31 + this.phase * 2);
    const l = this.light * flick;
    this.root.position.copy(this.pos);
    this.root.scale.setScalar(this.scale);
    this.body.rotation.z = Math.sin(t * 1.3 + this.phase) * 0.06 + (this.tilt || 0);
    this.body.rotation.y = Math.sin(t * 0.9 + this.phase) * 0.13;
    this.paper.color.setRGB(0.2 + 0.9 * l, 0.2 + 0.82 * l, 0.26 + 0.76 * l);
    this.halo.material.opacity = Math.min(1, 0.5 * l);
    this.halo.scale.setScalar(5.6 + l * 1.3);
    this.flame.scale.set(0.75 * l, 1.1 * l * flick, 1);
    this.mirror.position.set(this.pos.x, -this.pos.y, this.pos.z);
    this.mirror.scale.set(this.scale, -this.scale, this.scale);
    this.mGlow.scale.set(5, 7, 1);
    this.mirror.visible = this.pos.y > 0.2;
  }
}

/* ---------- Khung cảnh hồ đêm ---------- */
class Lake {
  constructor(scene, models) {
    this.scene = scene;
    this.ripples = Array.from({ length: 6 }, () => new T.Vector3(0, 0, -99));
    this.nextRipple = 0;
    scene.fog = new T.Fog(0x4a3f7c, 40, 150);
    scene.add(new T.HemisphereLight(0x8fa0ff, 0x2a2450, 1.5));
    const moon = new T.DirectionalLight(0xbfd0ff, 1.7); moon.position.set(-7, 11, 5); scene.add(moon);
    this.warm = new T.PointLight(0xffa04a, 60, 26, 1.7); scene.add(this.warm);
    this.buildSky();
    this.world = new T.Group();
    this.buildShore(models);
    scene.add(this.world);
    // Cảnh vật phản chiếu xuống hồ.
    const mirrored = this.world.clone(true);
    this.mirrored = mirrored;
    mirrored.scale.y = -1;
    scene.add(mirrored);
    this.buildWater();
    this.buildLotus();
    this.buildFireflies();
  }
  buildSky() {
    this.skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { time: { value: 0 }, top: { value: new T.Color(NIGHT.top) }, mid: { value: new T.Color(NIGHT.mid) }, low: { value: new T.Color(NIGHT.low) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; uniform float time; uniform vec3 top; uniform vec3 mid; uniform vec3 low;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){ vec3 d = normalize(vP); float y = abs(d.y);
          vec3 c = mix(low, mid, smoothstep(0.0, 0.2, y)); c = mix(c, top, smoothstep(0.14, 0.6, y));
          float s = max(dot(vec3(d.x, y, d.z), normalize(vec3(-0.17, 0.36, -1.0))), 0.0);
          c += vec3(1.0, 0.95, 0.8) * smoothstep(0.99885, 0.9992, s) * 0.95 + vec3(0.62, 0.62, 0.95) * pow(s, 90.0) * 0.38;
          vec2 g = vec2(atan(d.x, -d.z) * 46.0, y * 46.0); vec2 id = floor(g); float r = h(id);
          vec2 off = vec2(h(id + 3.1), h(id + 7.7)) * 0.6 - 0.3;
          c += step(0.86, r) * smoothstep(0.13 * r, 0.0, length(fract(g) - 0.5 - off)) * (0.55 + 0.45 * sin(time * (1.0 + r * 2.0) + r * 90.0)) * smoothstep(0.08, 0.3, y);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const sky = new T.Mesh(new T.SphereGeometry(260, 40, 24), this.skyMat);
    sky.renderOrder = -10;
    this.scene.add(sky);
  }
  buildShore(models) {
    const g = this.world;
    [[0x5b4a8c, -120, 9, 0], [0x43397a, -95, 6, 2.4], [0x2f2b62, -72, 3.2, 5.1]].forEach(([color, z, base, seed]) => {
      const shape = new T.Shape(), W = 340;
      shape.moveTo(-W / 2, -1);
      for (let x = -W / 2; x <= W / 2; x += 2) shape.lineTo(x, Math.max(0.6, base + Math.sin(x * 0.05 + seed) * base * 0.62 + Math.sin(x * 0.13 + seed * 2) * base * 0.34 + Math.sin(x * 0.31) * 0.5));
      shape.lineTo(W / 2, -1);
      const m = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), new T.MeshBasicMaterial({ color, fog: false, side: T.DoubleSide }));
      m.position.z = z; g.add(m);
    });

    const roof = lambert(0x2c6a78, { flatShading: true, side: T.DoubleSide }), wall = lambert(0x8e2f35, { side: T.DoubleSide }), stone = lambert(0x6d6a8d, { flatShading: true, side: T.DoubleSide });
    const lit = new T.MeshBasicMaterial({ color: 0xffc766, side: T.DoubleSide }), gold = lambert(0xe9b24a, { side: T.DoubleSide });
    const add = (geo, mat, x, y, z, parent) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

    const pagoda = new T.Group();
    add(new T.CylinderGeometry(3.5, 4.4, 0.9, 10), stone, 0, 0.2, 0, pagoda);
    for (let i = 0; i < 5; i++) {
      const r = 1.75 - i * 0.24, y = 0.65 + i * 1.95;
      add(new T.CylinderGeometry(r, r, 1.35, 8), wall, 0, y + 0.67, 0, pagoda);
      for (let k = 0; k < 8; k++) {
        const a = (k + 0.5) * Math.PI / 4, w = add(new T.PlaneGeometry(r * 0.42, 0.72), lit, Math.sin(a) * (r * 0.94), y + 0.7, Math.cos(a) * (r * 0.94), pagoda);
        w.rotation.y = a;
      }
      // Mái cong: 8 góc được nhấc lên.
      const rg = new T.CylinderGeometry(r * 0.7, r + 0.95, 0.62, 32, 3, true), p = rg.attributes.position;
      for (let v = 0; v < p.count; v++) {
        const x = p.getX(v), z = p.getZ(v), d = Math.hypot(x, z), out = Math.max(0, (d - r * 0.9) / 0.95), corner = Math.pow(Math.abs(Math.cos(Math.atan2(x, z) * 4)), 6);
        p.setY(v, p.getY(v) + out * out * (0.12 + corner * 0.42));
      }
      rg.computeVertexNormals();
      add(rg, roof, 0, y + 1.62, 0, pagoda);
      add(new T.CylinderGeometry(r * 0.72, r * 0.72, 0.1, 8), gold, 0, y + 1.94, 0, pagoda);
    }
    add(new T.ConeGeometry(0.16, 1.7, 8), gold, 0, 11.2, 0, pagoda);
    pagoda.position.set(9.5, 0, -40); pagoda.scale.setScalar(1.05);
    this.pagoda = pagoda; g.add(pagoda);

    // Cầu vòm đá.
    const bridge = new T.Group();
    const arch = new T.Shape();
    arch.moveTo(-6, 0); arch.quadraticCurveTo(0, 5.2, 6, 0); arch.lineTo(3.1, 0); arch.absarc(0, 0, 1.9, 0, Math.PI, false); arch.lineTo(-6, 0);
    add(new T.ExtrudeGeometry(arch, { depth: 1.8, bevelEnabled: false, curveSegments: 20 }), stone, 0, 0, 0, bridge);
    for (let i = -5; i <= 5; i++) { const u = i / 6, y = 2.6 * (1 - u * u); add(new T.BoxGeometry(0.16, 0.75, 0.16), stone, i, y + 0.35, 1.75, bridge); }
    bridge.position.set(-13, 0, -44); this.bridge = bridge; g.add(bridge);

    const leafs = [lambert(0x2f6f75, { flatShading: true, side: T.DoubleSide }), lambert(0xc06a92, { flatShading: true, side: T.DoubleSide }), lambert(0x285a6b, { flatShading: true, side: T.DoubleSide })];
    const bark = lambert(0x4a3550, { side: T.DoubleSide });
    const tree = (name, x, z, s, leaf) => {
      const t = models[name].scene.clone(true);
      t.traverse((o) => { if (o.isMesh) { const hsl = o.material.color.getHSL({}); o.material = hsl.h > 0.3 && hsl.h < 0.56 ? leaf : bark; } });
      t.position.set(x, 0.1, z); t.scale.setScalar(s); t.rotation.y = rand(0, 6); g.add(t);
    };
    const isle = (x, z, r) => { const m = add(new T.SphereGeometry(r, 20, 8, 0, 6.3, 0, 1.4), lambert(0x355a62, { side: T.DoubleSide }), x, -0.12, z, g); m.scale.y = 0.13; };
    [[-19, -40, 7], [5.2, -41, 4], [14.5, -39, 5], [24, -46, 9], [-30, -50, 11]].forEach(([x, z, r]) => {
      isle(x, z, r);
      for (let i = 0; i < Math.round(r * 1.1); i++) { const a = rand(0, 6.28), d = Math.sqrt(Math.random()) * r * 0.75; tree(pick(['tree_oak', 'tree_fat', 'tree_pine', 'tree_pine_tall']), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6, rand(2, 3.6), pick(leafs)); }
    });
  }
  buildWater() {
    this.waterMat = new T.ShaderMaterial({
      transparent: true, depthWrite: true,
      uniforms: { time: { value: 0 }, deep: { value: new T.Color(NIGHT.water) }, far: { value: new T.Color(0x6a4d86) }, rip: { value: this.ripples }, warm: { value: new T.Vector4() } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform float time; uniform vec3 deep; uniform vec3 far; uniform vec3 rip[6]; uniform vec4 warm;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){
          float dist = length(vW.xz - cameraPosition.xz); float f = smoothstep(6.0, 60.0, dist);
          vec2 q = vec2(vW.x * 0.55, vW.z * 1.9);
          float w = n(q + time * vec2(0.25, 0.5)) * 0.6 + n(q * 2.3 - time * vec2(0.4, 0.3)) * 0.4;
          vec3 c = mix(deep, far, f * 0.75);
          float a = mix(0.8, 0.4, f);
          float glint = smoothstep(0.66, 0.8, w);
          float mx = vW.x + 0.17 * (cameraPosition.z - vW.z);
          float path = exp(-pow(mx / (0.6 + dist * 0.05), 2.0));
          c += vec3(0.75, 0.78, 1.0) * glint * (0.12 + path * 0.95); a += glint * (0.15 + path * 0.5);
          float wd = length((vW.xz - warm.xz) * vec2(1.0, 0.42));
          c += vec3(1.0, 0.52, 0.18) * warm.w * exp(-wd * 0.5) * (0.35 + glint * 1.2);
          for (int i = 0; i < 6; i++) { float t = time - rip[i].z; if (t > 0.0 && t < 3.5) {
            float r = length(vW.xz - rip[i].xy); float ring = exp(-pow((r - t * 2.1) * 3.6, 2.0)) + 0.6 * exp(-pow((r - t * 1.3) * 4.0, 2.0));
            c += vec3(0.75, 0.85, 1.0) * ring * (1.0 - t / 3.5) * 0.9; a += ring * (1.0 - t / 3.5) * 0.6; } }
          gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
          #include <colorspace_fragment>
        }`,
    });
    const water = new T.Mesh(new T.PlaneGeometry(400, 190), this.waterMat);
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -78);
    water.renderOrder = 2;
    this.scene.add(water);
  }
  place(obj, x) { obj.position.x = x; this.mirrored.children[this.world.children.indexOf(obj)].position.x = x; }
  ripple(x, z, t) { this.ripples[this.nextRipple].set(x, z, t); this.nextRipple = (this.nextRipple + 1) % this.ripples.length; }
  buildLotus() {
    this.lotus = new T.Group();
    const pad = new T.CircleGeometry(0.55, 20, 0.25, 5.8); pad.rotateX(-Math.PI / 2);
    const padM = lambert(0x2f8a68, { side: T.DoubleSide }), petal = new T.SphereGeometry(0.2, 8, 6);
    petal.scale(0.5, 1.15, 0.22); petal.translate(0, 0.2, 0);
    const pink = [lambert(0xff9fc0, { emissive: 0x4a1830 }), lambert(0xffc9da, { emissive: 0x40202a })];
    const flower = (x, z, s) => {
      const f = new T.Group();
      [[8, 0.95, 0], [6, 0.5, 1]].forEach(([n, tilt, k]) => { for (let i = 0; i < n; i++) { const h = new T.Group(); h.rotation.y = (i / n) * 6.283 + k; const p = new T.Mesh(petal, pink[k]); p.rotation.x = tilt; h.add(p); f.add(h); } });
      const core = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), lambert(0xffd34d, { emissive: 0x6a4500 })); core.position.y = 0.14; f.add(core);
      f.position.set(x, 0.05, z); f.scale.setScalar(s); this.lotus.add(f);
    };
    this.lotusSpots = [[-3.4, 4.2], [-4.6, 2.4], [3.5, 4.4], [4.6, 2.2], [2.9, 6.2], [-2.6, 6.4], [5.6, 4.6], [-6, 4.8], [7.6, 1.8], [-8, 1.4], [6.4, -3], [-9.5, -4]];
    this.lotusSpots.forEach(([x, z], k) => {
      for (let i = 0; i < 4; i++) { const m = new T.Mesh(pad, padM); m.position.set(x + rand(-1, 1), 0.03 + i * 0.004, z + rand(-0.7, 0.7)); m.rotation.y = rand(0, 6); m.scale.setScalar(rand(0.7, 1.25)); this.lotus.add(m); }
      if (k % 2 === 0 || k > 5) flower(x + rand(-0.4, 0.4), z + rand(-0.3, 0.3), rand(1, 1.5));
    });
    this.lotus.children.forEach((o) => { o.traverse((m) => { m.renderOrder = 3; }); });
    this.scene.add(this.lotus);
  }
  buildFireflies() {
    this.flies = Array.from({ length: 26 }, () => ({ x: rand(-9, 9), y: rand(0.4, 3.4), z: rand(-10, 5), p: rand(0, 6) }));
  }
  update(t, dt, target, glow) {
    this.skyMat.uniforms.time.value = t;
    this.waterMat.uniforms.time.value = t;
    this.waterMat.uniforms.warm.value.set(target.x, 0, target.z, glow);
    this.warm.position.set(target.x, Math.max(0.8, target.y), target.z + 1.5);
    this.warm.intensity = damp(this.warm.intensity, 30 + glow * 60, 6, dt);
  }
}

/* ---------- Thuyền nan ---------- */
function buildBoat() {
  const g = new T.Group();
  const geo = new T.BoxGeometry(5, 0.7, 1.7, 24, 2, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 2.5, down = 0.5 - p.getY(i) / 0.7;
    p.setZ(i, p.getZ(i) * (1 - Math.pow(Math.abs(u), 2.6) * 0.86) * (1 - down * 0.35));
    p.setY(i, p.getY(i) + Math.pow(Math.abs(u), 2.4) * 0.62);
  }
  geo.computeVertexNormals();
  g.add(new T.Mesh(geo, lambert(0x8a5634)));
  const deck = new T.Mesh(new T.BoxGeometry(3.1, 0.08, 1.15), lambert(0xc08a55)); deck.position.y = 0.36; g.add(deck);
  const post = new T.Mesh(new T.CylinderGeometry(0.045, 0.055, 2.3, 8), lambert(0x5d3a28)); post.position.set(1.95, 1.4, 0); g.add(post);
  const arm = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.8, 6), lambert(0x5d3a28)); arm.rotation.z = Math.PI / 2; arm.position.set(1.65, 2.45, 0); g.add(arm);
  const lamp = new T.Mesh(new T.SphereGeometry(0.27, 16, 12), new T.MeshBasicMaterial({ color: 0xff6a3a })); lamp.scale.y = 0.85; lamp.position.set(1.32, 2.12, 0); g.add(lamp);
  return g;
}

/* ---------- Game ---------- */
export function startLantern3D({ deck, pool, diff, pinyin, speak, onExit }) {
  const fallTime = FALL_TIME[diff] || FALL_TIME.normal;
  return createShell({
    theme: 'g3-lake', loadingText: 'Đang thắp đèn…', bestKey: 'hsk_lantern_best_v1',
    models: ['scholar', 'tree_oak', 'tree_fat', 'tree_pine', 'tree_pine_tall'],
    labels: { win: 'Trời đầy đèn!', lose: 'Đèn tắt mất rồi!', again: 'Thả lại' }, speak, onExit, run,
  });

  function run(sh, assets) {
    const { root, $, sfx, renderer, later, popup } = sh;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(50, 1, 0.1, 400);
    const lake = new Lake(scene, assets);
    const particles = new Particles(scene, 700);

    const profile = [[0.74, -1.32], [0.86, -0.8], [1.02, -0.1], [1.1, 0.5], [1.05, 0.95], [0.82, 1.28], [0.4, 1.44], [0, 1.47]].map(([r, y]) => new T.Vector2(r, y));
    const paperGeo = new T.LatheGeometry(profile, 36, Math.PI);
    // UV theo chiều cao thật để chữ không bị méo ở phần vòm.
    const uv = paperGeo.attributes.uv, pp = paperGeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (pp.getY(i) + 1.32) / 2.79);
    const radial = (stops) => canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
    const shared = {
      paperGeo, rimGeo: new T.TorusGeometry(0.75, 0.035, 8, 32), rim: lambert(0x7a3a1c),
      glowTex: radial([[0, 'rgba(255,190,90,.9)'], [0.3, 'rgba(255,130,50,.36)'], [1, 'rgba(255,80,20,0)']]),
      flameTex: radial([[0, 'rgba(255,255,230,1)'], [0.35, 'rgba(255,200,80,.85)'], [1, 'rgba(255,90,10,0)']]),
    };

    const boat = buildBoat();
    scene.add(boat);
    const scholar = buildScholar(assets.scholar);
    scholar.root.position.set(-0.3, 0.4, 0);
    boat.add(scholar.root);
    const mixer = new T.AnimationMixer(scholar.root);
    const clip = (n) => mixer.clipAction(assets.scholar.animations.find((a) => a.name === n));
    const idle = clip('Idle'), hurt = clip('RecieveHit');
    hurt.setLoop(T.LoopOnce); idle.play();
    mixer.addEventListener('finished', () => { idle.reset().play(); hurt.crossFadeTo(idle, 0.25); });
    let cheering = false;
    const cheer = (on) => { if (on !== cheering) { cheering = on; scholar.cheer(on ? 1 : 0); } };

    let mode = 'count', portrait = true, halfW = 3, shake = 0, tickAt = 0;
    let queue, qIndex, score, combo, maxCombo, lives, right, missed, q = null, cur = null, resolved = true, fallT = 0, duration = 1, topY = 8, zoom = 0;
    const lanterns = [];
    const camPos = new T.Vector3(0, 5, 20);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spawn = (word) => {
      const l = new Lantern(shared);
      if (word) l.write(word, pinyin); else l.setTag('');
      l.paper.fog = false;
      scene.add(l.root, l.mirror);
      lanterns.push(l);
      return l;
    };
    const drop = (l) => {
      scene.remove(l.root, l.mirror);
      l.tex.dispose(); l.tagTex.dispose(); l.paper.dispose();
      lanterns.splice(lanterns.indexOf(l), 1);
    };

    sh.resize = (w, h) => {
      camera.aspect = w / h;
      portrait = w / h < 0.9;
      camera.fov = portrait ? 50 : 46;
      halfW = 13 * Math.tan((camera.fov / 2) * Math.PI / 180) * camera.aspect;
      topY = portrait ? 6.9 : 7.1;
      camera.updateProjectionMatrix();
      particles.mat.uniforms.scale.value = h * sh.pixelRatio;
      boat.position.set(portrait ? -1.75 : -5.2, 0, portrait ? -3.2 : 0.4);
      boat.scale.setScalar(portrait ? 0.66 : 0.95);
      boat.rotation.y = portrait ? 0.35 : 0.3;
      lake.place(lake.pagoda, portrait ? 6.2 : 14);
      lake.place(lake.bridge, portrait ? -9 : -15);
    };
    sh.canPause = () => mode === 'play' || mode === 'count';

    // Chỗ đậu trên trời: rải theo hình quạt, đèn sau bay cao và xa hơn.
    const skySpot = (i) => {
      const a = i * 2.399, k = Math.sqrt((i + 0.6) / RUN_LENGTH);
      const spread = portrait ? 8.2 : 23;
      return new T.Vector3(Math.cos(a) * k * spread, 14.5 + Math.sin(a) * k * 6.5, -34 - (i % 5) * 2.4);
    };

    sh.reset = () => {
      while (lanterns.length) drop(lanterns[0]);
      queue = shuffled(deck).slice(0, RUN_LENGTH);
      qIndex = -1; score = 0; combo = 0; maxCombo = 0; lives = 3; right = 0; missed = [];
      q = null; cur = null; resolved = true; cheer(false);
      mode = 'count'; zoom = 1;
      sfx.season = 3;
      sh.countdown(() => {
        popup('放!', 'cn go'); sfx.play('go'); sfx.startMusic();
        mode = 'play';
        later(0.5, nextQuestion);
      });
      preview();
    };

    // Đèn kế tiếp lơ lửng phía xa để người chơi kịp liếc trước.
    let waiting = null;
    function preview() {
      const word = queue[qIndex + 1];
      waiting = null;
      if (!word) return;
      waiting = spawn(word);
      waiting.state = 'wait';
      waiting.pos.set(halfW * 0.72, topY + 5, -7);
      waiting.scale = 0.72; waiting.light = 0.55;
    }

    function nextQuestion() {
      qIndex++;
      cheer(false);
      if (qIndex >= queue.length) { finish(true); return; }
      q = makeQuestion(queue[qIndex], pool, 3);
      cur = waiting || spawn(queue[qIndex]);
      cur.state = 'fall';
      cur.from = cur.pos.clone(); cur.s0 = cur.scale;
      cur.x = portrait ? rand(-0.95, -0.15) : rand(-2.2, 2.2);
      duration = Math.max(fallTime * 0.6, fallTime - right * 0.12);
      fallT = 0; resolved = false; tickAt = 0;
      preview();
      sh.setAnswers(q.options);
      if (pinyin) sh.say(q.word.hanzi);
    }

    function explain(ok) {
      const w = $('.g3-word');
      w.querySelector('b').textContent = q.word.hanzi;
      w.querySelector('span').innerHTML = '';
      w.querySelector('span').append(q.word.pinyin || '', Object.assign(document.createElement('em'), { textContent: q.word.vn }));
      w.classList.add('show');
      w.classList.toggle('miss', !ok);
      w.animate([{ transform: 'translate(-50%,24px) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1.2)' });
      later(ok ? 0.95 : 2, () => w.classList.remove('show'));
    }

    function burst(p, colors, n, power, grav = 6) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, 6.28), b = Math.acos(rand(-1, 1)), v = power * rand(0.55, 1);
        particles.emit({ x: p.x, y: p.y, z: p.z, vx: Math.sin(b) * Math.cos(a) * v, vy: Math.cos(b) * v, vz: Math.sin(b) * Math.sin(a) * v, life: rand(0.7, 1.4), size: rand(0.1, 0.22), color: pick(colors), grav, drag: 1.7 });
      }
    }
    function firework(delay) {
      later(delay, () => {
        const p = new T.Vector3(rand(-1, 1) * (portrait ? 6 : 16), rand(11, 17), -26);
        const c = pick(PARTY), s = rand(10, 14);
        for (let i = 0; i < 70; i++) {
          const a = rand(0, 6.28), b = Math.acos(rand(-1, 1));
          particles.emit({ x: p.x, y: p.y, z: p.z, vx: Math.sin(b) * Math.cos(a) * s, vy: Math.cos(b) * s, vz: Math.sin(b) * Math.sin(a) * s, life: rand(1, 1.8), size: rand(0.3, 0.55), color: Math.random() < 0.75 ? c : 0xffffff, grav: 3.5, drag: 1.9 });
        }
        sfx.play('firework');
      });
    }

    function rise(l) {
      l.state = 'rise';
      l.t = 0; l.from = l.pos.clone(); l.to = skySpot(right - 1); l.s0 = l.scale;
      l.setTag(q.word.pinyin);
    }
    function sink(l) {
      l.state = 'sink'; l.vel.set(rand(-0.4, 0.4), -1.5, 0); l.t = 0;
    }

    function resolve(choice) {
      if (resolved || mode !== 'play') return;
      resolved = true;
      const ok = choice === q.answer;
      sh.markAnswers(q.answer, choice);
      explain(ok);
      if (!pinyin) sh.say(q.word.hanzi);
      if (ok) {
        sh.answered(q.word, true); right++; combo++; maxCombo = Math.max(maxCombo, combo);
        // Trả lời càng sớm càng nhiều điểm.
        score += 100 + Math.round((1 - fallT / duration) * 100) + Math.min(combo - 1, 10) * 20;
        sh.setScore(score); sh.setCombo(combo);
        burst(cur.pos, GOLD, 60, 7);
        rise(cur);
        cheer(true);
        sfx.play('right', { step: Math.min(combo - 1, 5) }); sfx.play('coin', { vol: 0.6 }); sfx.play('float');
        if (combo % 5 === 0) { popup(`<small>连击</small>×${combo}`, 'good'); [0.1, 0.4, 0.7].forEach(firework); }
      } else {
        lives--; combo = 0; missed.push(q.word); sh.answered(q.word, false);
        sh.setLives(lives); sh.setCombo(0);
        shake = reduce ? 0 : 0.3;
        sh.flash('#e2342b');
        sfx.play('hurt', { vol: 0.7 });
        hurt.reset().play(); idle.crossFadeTo(hurt, 0.08);
        if (choice >= 0) sink(cur);
      }
      sh.setProgress((qIndex + 1) / queue.length);
      if (lives <= 0) { later(1.6, () => finish(false)); return; }
      later(ok ? 1.05 : 2.1, nextQuestion);
    }

    function finish(won) {
      mode = 'end';
      if (waiting) { drop(waiting); waiting = null; }
      $('.g3-answers').innerHTML = '';
      sfx.stopMusic(); sfx.play(won ? 'win' : 'lose');
      if (won) { cheer(true); for (let i = 0; i < 9; i++) firework(0.3 + i * 0.38); }
      const best = sh.saveBest(score);
      later(won ? 4 : 1, () => sh.results({ won, score, best, right, answered: qIndex + (won ? 0 : 1), maxCombo, missed }));
    }

    root.addEventListener('pointerdown', (e) => {
      const a = e.target.closest('.g3-ans');
      if (a) resolve(Number(a.dataset.i));
      else if (e.target.classList.contains('g3-canvas') && q && mode === 'play' && (pinyin || resolved)) speak(q.word.hanzi);
    });
    // Bấm bằng Tab + Enter chỉ phát sinh click, không có pointerdown.
    root.addEventListener('click', (e) => { const a = e.target.closest('.g3-ans'); if (a) resolve(Number(a.dataset.i)); });
    sh.key = (e) => {
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i < 0) return false;
      resolve(i);
      return true;
    };

    const look = new T.Vector3(), target = new T.Vector3(), tmp = new T.Vector3();
    const smooth = (x) => x * x * (3 - 2 * x);

    sh.frame = (dt) => {
      const t = sh.time;
      /* Đèn */
      if (cur && cur.state === 'fall' && !resolved) {
        fallT += dt;
        const p = Math.min(1, fallT / duration);
        const enter = smooth(Math.min(1, fallT / 0.8));
        const y = T.MathUtils.lerp(topY, 1.15, p);
        cur.pos.set(T.MathUtils.lerp(cur.from.x, cur.x + Math.sin(fallT * 1.1) * 0.35, enter), T.MathUtils.lerp(cur.from.y, y, enter), T.MathUtils.lerp(cur.from.z, 0, enter));
        cur.scale = T.MathUtils.lerp(cur.s0, 1, enter);
        // Lửa yếu dần thay cho đồng hồ đếm giờ.
        const danger = T.MathUtils.smoothstep(p, 0.62, 1);
        cur.light = T.MathUtils.lerp(1, 0.42, danger) * (danger > 0 ? 1 + 0.14 * Math.sin(t * 26) * danger : 1);
        if (Math.random() < dt * 14) particles.emit({ x: cur.pos.x + rand(-0.3, 0.3), y: cur.pos.y - 1.35, z: 0.2, vx: rand(-0.3, 0.3), vy: rand(0.2, 0.9), vz: 0, life: rand(0.5, 1), size: rand(0.05, 0.1), color: pick(GOLD) });
        if (p > 0.62) { tickAt -= dt; if (tickAt <= 0) { tickAt = 0.5; sfx.play('tick'); } }
        if (p >= 1) { resolve(-1); sink(cur); }
      }
      [...lanterns].forEach((l) => {
        if (l.state === 'wait') {
          l.pos.x = damp(l.pos.x, halfW * (portrait ? 1.16 : 0.6), 2, dt);
          l.pos.y = damp(l.pos.y, topY + (portrait ? 1.5 : 1.1), 1.8, dt);
          l.scale = damp(l.scale, portrait ? 0.5 : 0.68, 3, dt);
          l.light = 0.5;
        } else if (l.state === 'rise') {
          l.t += dt / 2.6;
          const k = Math.min(1, l.t), e = smooth(k);
          l.pos.lerpVectors(l.from, l.to, e);
          l.pos.y += Math.sin(k * Math.PI) * 2.2;
          l.pos.x += Math.sin(k * 9) * (1 - k) * 0.7;
          l.light = 1.35 - 0.3 * e; l.tilt = Math.sin(k * 9) * 0.14 * (1 - k);
          if (Math.random() < dt * 30 * (1 - k)) particles.emit({ x: l.pos.x, y: l.pos.y - 1.4 * l.scale, z: l.pos.z, vx: rand(-0.5, 0.5), vy: rand(-1.5, -0.3), vz: 0, life: rand(0.5, 1.1), size: rand(0.08, 0.2), color: pick(GOLD) });
          if (k >= 1) { l.state = 'sky'; l.home = l.to; l.t = 0; l.setTag(''); }
        } else if (l.state === 'sky') {
          l.t += dt;
          l.pos.set(l.home.x + Math.sin(t * 0.35 + l.phase) * 0.7, l.home.y + Math.sin(t * 0.5 + l.phase * 2) * 0.45, l.home.z);
          l.light = 1.05;
        } else if (l.state === 'sink') {
          l.vel.y -= 9 * dt; l.pos.addScaledVector(l.vel, dt);
          l.tilt = (l.tilt || 0) + dt * 0.9; l.light = Math.max(0.12, l.light - dt * 1.1);
          if (l.pos.y < 0.9 && !l.wet) {
            l.wet = true; l.vel.y = -0.75;
            lake.ripple(l.pos.x, l.pos.z, t); lake.ripple(l.pos.x + 0.4, l.pos.z + 0.3, t + 0.25);
            sfx.play('splash');
            for (let i = 0; i < 46; i++) { const a = rand(0, 6.28), v = rand(0.6, 2.6); particles.emit({ x: l.pos.x + Math.cos(a) * 0.6, y: 0.1, z: l.pos.z + Math.sin(a) * 0.4, vx: Math.cos(a) * v, vy: rand(2.5, 6.5), vz: Math.sin(a) * v, life: rand(0.6, 1.1), size: rand(0.08, 0.2), color: pick([0xcfe2ff, 0x9fc0ff, 0xffffff]), grav: 13, alpha: 0.85 }); }
          }
          if (l.wet) { l.vel.y += 8.6 * dt; l.vel.y = Math.max(-1.1, Math.min(-0.75, l.vel.y)); l.light = Math.max(0, l.light - dt * 0.8); }
          if (l.pos.y < -2.6) { drop(l); return; }
        }
        l.apply(t);
      });

      const lit = cur && (cur.state === 'fall') ? cur : null;
      target.copy(lit ? lit.pos : tmp.set(0, 6, -4));
      lake.update(t, dt, target, lit ? lit.light * T.MathUtils.lerp(0.95, 0.2, Math.min(1, lit.pos.y / 8)) : 0.05);
      if (Math.random() < dt * 0.5) lake.ripple(rand(-7, 7), rand(-8, 4), t);

      /* Đom đóm */
      lake.flies.forEach((f) => {
        if (Math.random() > dt * 7) return;
        particles.emit({ x: f.x + Math.sin(t * 0.5 + f.p) * 1.6, y: f.y + Math.sin(t * 0.8 + f.p * 2) * 0.6, z: f.z, vx: 0, vy: 0.1, vz: 0, life: 0.7, size: 0.085, color: 0xd9ff8a, alpha: 0.8 });
      });

      /* Thuyền và sĩ tử */
      boat.position.y = 0.12 + Math.sin(t * 1.15) * 0.05;
      boat.rotation.z = Math.sin(t * 0.9) * 0.025;
      boat.rotation.x = Math.sin(t * 1.25) * 0.025;
      scholar.root.position.y = 0.4 + (cheering ? Math.abs(Math.sin(t * 7)) * 0.32 : 0);
      mixer.update(dt);
      scholar.update(dt, t, 3.2);
      lake.lotus.position.y = Math.sin(t * 0.9) * 0.015;
      particles.update(dt, 0);

      /* Camera: mở màn sà từ trên trời xuống, kết thúc ngước lên ngắm đèn. */
      zoom = damp(zoom, 0, 1.7, dt);
      shake = damp(shake, 0, 6, dt);
      const up = mode === 'end' && lives > 0;
      const tx = portrait ? 0 : 0.4;
      camPos.set(damp(camPos.x, tx + Math.sin(t * 0.2) * 0.25, 2, dt), damp(camPos.y, 1.75 + zoom * 5, 2.4, dt), damp(camPos.z, 13, 2, dt));
      look.set(0, damp(look.y, (portrait ? 3.2 : 3.35) + zoom * 6 + (up ? 2.4 : 0), up ? 1 : 3, dt), 0);
      camera.position.copy(camPos);
      camera.lookAt(look);
      if (shake > 0.01) { camera.position.x += rand(-1, 1) * shake * 0.3; camera.position.y += rand(-1, 1) * shake * 0.3; }
      renderer.render(scene, camera);
    };
  }
}
