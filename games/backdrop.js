/* Phông nền điện ảnh: một tấm cảnh dựng sẵn (assets/games/scenes/<tên>-d|n.webp, bản dọc và bản ngang)
   đặt sau sân khấu 3D, khớp đúng máy quay lúc đứng yên. Mặt nước trong ảnh được làm gợn bằng shader. */
import * as T from '../assets/vendor/three-games.min.js';

const DIR = new URL('../assets/games/scenes/', import.meta.url).href, VER = new URL(import.meta.url).search;
const cache = {};
const load = (n) => cache[n] || (cache[n] = new Promise((ok, no) => {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => { const t = new T.CanvasTexture(im); t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; ok(t); };
  im.onerror = () => { delete cache[n]; no(new Error(`Không tải được cảnh ${n}`)); };
  im.src = `${DIR}${n}.webp${VER}`;
}));
const side = (w, h) => (w / h < 0.9 ? 'd' : 'n');
export const loadScene = (name) => load(`${name}-${side(window.innerWidth, window.innerHeight)}`);

/* water: { d: [mép trên, mép dưới], n: [...] } tính từ đỉnh ảnh, 0..1. pivot: độ cao giữ nguyên khi màn hình rộng hơn ảnh. */
export class Backdrop {
  constructor(scene, name, { water, pivot = 0.5, strength = 1, dist = 200 }) {
    Object.assign(this, { name, water, pivot, dist });
    this.mat = new T.ShaderMaterial({
      depthWrite: false, depthTest: false, fog: false,
      uniforms: { map: { value: null }, time: { value: 0 }, band: { value: new T.Vector2(1, 1) }, amp: { value: strength }, on: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec2 vU; uniform sampler2D map; uniform float time; uniform vec2 band; uniform float amp; uniform float on;
        void main(){ vec2 u = vU; float y = 1.0 - u.y;
          float k = smoothstep(band.x, band.x + 0.02, y) * (1.0 - smoothstep(band.y - 0.02, band.y, y)), d = clamp((y - band.x) / 0.4, 0.0, 1.0);
          float w = sin(y * mix(620.0, 150.0, sqrt(d)) - time * 2.1 + sin(u.x * 17.0 + time * 0.7) * 1.6) + 0.6 * sin(y * mix(410.0, 96.0, sqrt(d)) + time * 1.5 + u.x * 24.0);
          u.x += w * k * amp * mix(0.0009, 0.0052, d); u.y += w * k * amp * mix(0.0004, 0.0022, d);
          vec3 c = texture2D(map, u).rgb;
          c *= 1.0 + 0.10 * k * w * amp;
          gl_FragColor = vec4(c * on, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new T.Mesh(new T.PlaneGeometry(1, 1), this.mat);
    this.mesh.renderOrder = -50; this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  /* pos, look, fov: máy quay lúc đứng yên */
  fit(w, h, pos, look, fov) {
    const s = side(w, h), r = s === 'd' ? 9 / 16 : 16 / 9, m = this.mesh, H = 2 * this.dist * Math.tan((fov / 2) * Math.PI / 180), k = Math.max(1, w / h / r) * 1.03;
    m.position.set(...pos); m.lookAt(...look); m.rotateY(Math.PI); m.updateMatrix();
    const z = new T.Vector3(0, 0, -1).applyQuaternion(m.quaternion), up = new T.Vector3(0, 1, 0).applyQuaternion(m.quaternion);
    m.position.addScaledVector(z, this.dist).addScaledVector(up, (this.pivot - 0.5) * H * (k - 1));
    m.scale.set(H * r * k, H * k, 1);
    this.mat.uniforms.band.value.set(...(this.water[s]));
    const name = `${this.name}-${s}`;
    if (this.now !== name) { this.now = name; load(name).then((t) => { if (this.now === name) { this.mat.uniforms.map.value = t; this.mat.uniforms.on.value = 1; } }, () => {}); }
  }
  update(t) { this.mat.uniforms.time.value = t; }
}
