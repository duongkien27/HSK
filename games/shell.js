/* Phần chung của các game 3D: khung toàn màn hình, HUD, tạm dừng, âm thanh,
   vòng lặp theo thời gian game, màn kết quả và vài tiện ích. */
import * as T from '../assets/vendor/three-games.min.js';
import { GameAudio } from './audio.js';

const ASSETS = new URL('../assets/games/', import.meta.url).href;

export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const damp = (cur, target, k, dt) => T.MathUtils.lerp(cur, target, 1 - Math.exp(-k * dt));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Chia vị trí đáp án cho cả ván: các ô được dùng đều nhau, không quá 2 câu liền ở cùng một ô. */
export function dealSlots(count, slots) {
  const start = shuffled(Array.from({ length: slots }, (_, i) => i));
  const all = Array.from({ length: count }, (_, i) => start[i % slots]);
  let out;
  do out = shuffled(all); while (out.some((v, i) => i > 1 && v === out[i - 1] && v === out[i - 2]));
  return out;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export const lambert = (color, extra) => new T.MeshLambertMaterial(Object.assign({ color }, extra));

/* ---------- Hạt (bụi, tia lửa, cánh hoa vỡ) ---------- */
export class Particles {
  constructor(scene, max, bend = 0) {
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
      uniforms: { scale: { value: 600 }, bend: { value: bend } },
      vertexShader: `attribute vec4 pcolor; attribute float psize; uniform float scale; uniform float bend; varying vec4 vC;
        void main(){ vC = pcolor; vec4 mv = modelViewMatrix * vec4(position,1.0); mv.y -= bend*mv.z*mv.z;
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

/* ---------- Câu hỏi ---------- */
// Nghĩa quá dài thì bỏ phần chú thích trong ngoặc khi ra đề; trả lời xong vẫn hiện nghĩa đầy đủ.
export function brief(vn) {
  if (vn.length <= 40) return vn;
  const s = vn.replace(/\s*\([^)]*\)/g, '').replace(/^[\s,;]+|[\s,;]+$/g, '');
  return s || vn.replace(/^\(([^)]*)\)$/, '$1');
}
// Thu cỡ chữ của el tới khi không cao quá max px.
export function fitText(el, max, min = 14) {
  el.style.fontSize = '';
  for (let s = parseFloat(getComputedStyle(el).fontSize); el.offsetHeight > max && s > min;) el.style.fontSize = `${s = Math.max(min, s - 1.5)}px`;
}
const senses = (vn) => vn.toLowerCase().split(/[,;/()]/).map((s) => s.trim()).filter(Boolean);
// slot: ô đặt đáp án đúng; bỏ trống thì xếp ngẫu nhiên.
export function makeQuestion(word, pool, wrongCount, slot) {
  const used = new Set(senses(word.vn));
  const wrong = [];
  for (const w of shuffled(pool)) {
    if (wrong.length === wrongCount) break;
    const parts = senses(w.vn);
    if (w.hanzi === word.hanzi || !parts.length || parts.some((p) => used.has(p))) continue;
    parts.forEach((p) => used.add(p));
    wrong.push(w.vn);
  }
  const options = slot === undefined ? shuffled([word.vn, ...wrong]) : wrong;
  if (slot !== undefined) options.splice(slot, 0, word.vn);
  return { word, options: options.map(brief), answer: options.indexOf(word.vn) };
}

// Hỏi nghĩa, đáp án là chữ Hán. Ưu tiên một, hai chữ nhiễu trông giống (chung một
// chữ Hán) để người chơi phải nhìn kỹ mặt chữ.
export function makeHanziQuestion(word, pool, wrongCount) {
  const used = new Set(senses(word.vn)), seen = new Set([word.hanzi]);
  const alike = (w) => [...w.hanzi].some((c) => word.hanzi.includes(c));
  const all = shuffled(pool), near = all.filter(alike).slice(0, 2);
  const wrong = [];
  for (const w of [...near, ...all]) {
    if (wrong.length === wrongCount) break;
    if (seen.has(w.hanzi) || w.hanzi.length > 6 || senses(w.vn).some((p) => used.has(p))) continue;
    seen.add(w.hanzi);
    wrong.push(w.hanzi);
  }
  return { word, options: shuffled([word.hanzi, ...wrong]) };
}

/* ---------- Tải model ---------- */
const modelCache = {};
export function loadModels(names, onProgress) {
  const loader = new T.GLTFLoader();
  loader.setMeshoptDecoder(T.MeshoptDecoder);
  let done = 0;
  return Promise.all(names.map((n) => {
    if (!modelCache[n]) {
      modelCache[n] = loader.loadAsync(`${ASSETS}models/${n}.glb`);
      modelCache[n].catch(() => { delete modelCache[n]; });
    }
    return modelCache[n].then((g) => { done++; onProgress(done / names.length); return [n, g]; });
  })).then(Object.fromEntries);
}

/* ---------- Khung game ---------- */
const ICONS = {
  exit: '<path d="M6 6l12 12M18 6L6 18"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  muted: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
};
const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24">${d}</svg>`;
const HEART = '<path d="M12 21s-7.5-4.7-9.6-9.3C.9 8.2 2.8 4.5 6.5 4.5c2.3 0 4 1.2 5.5 3.2 1.5-2 3.2-3.2 5.5-3.2 3.7 0 5.6 3.7 4.1 7.2C19.5 16.3 12 21 12 21z"/>';
const STAR = '<path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/>';

/* hooks: models, run(assets), reset(), canPause(), key(event) -> bool, resize(w, h),
   frame(dt), lowQuality(). Game gán các hàm này vào shell trong run(). */
export function createShell({ theme, loadingText, bestKey, models, labels, speak, onExit, run }) {
  const root = document.createElement('div');
  root.className = `g3 ${theme}`;
  root.innerHTML = `
    <canvas class="g3-canvas"></canvas>
    <div class="g3-flash"></div>
    <div class="g3-hud" hidden>
      <div class="g3-top">
        <div class="g3-btns">
          <button type="button" class="g3-ic" data-a="exit" aria-label="Thoát">${svg(ICONS.exit)}</button>
          <button type="button" class="g3-ic" data-a="pause" aria-label="Tạm dừng">${svg(ICONS.pause)}</button>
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
    <div class="g3-panel g3-loading"><div class="g3-load-t">${loadingText}</div><div class="g3-load"><i></i></div></div>`;
  document.body.appendChild(root);
  const prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  const $ = (s) => root.querySelector(s);
  const sfx = new GameAudio();
  const timers = new Set();
  let renderer, raf = 0, dead = false, paused = false, started = false;

  const sh = {
    root, $, sfx, time: 0, pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    canPause: () => false, key: () => false, resize() {}, frame() {}, reset() {}, lowQuality() {},
  };

  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    timers.clear();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', destroy);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    sfx.dispose();
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
    document.documentElement.style.overflow = prevOverflow;
    root.remove();
    if (sh.onDestroy) sh.onDestroy();
  }
  const exit = () => { destroy(); onExit(); };

  function openPanel(html) {
    closePanel();
    const p = document.createElement('div');
    p.className = 'g3-panel';
    p.innerHTML = `<div class="g3-card">${html}</div>`;
    root.appendChild(p);
    p.firstChild.animate([{ transform: 'translateY(60px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1.1)' });
    return p;
  }
  function closePanel() { root.querySelectorAll('.g3-panel').forEach((p) => p.remove()); }
  const fail = (msg) => openPanel(`<h2>Không mở được game</h2><p>${esc(msg)}</p><div class="g3-row"><button type="button" class="g3-btn pri" data-a="exit">Quay lại</button></div>`);

  const muteIcon = () => { $('[data-a=mute]').innerHTML = svg(sfx.muted ? ICONS.muted : ICONS.sound); };
  const musicLabel = () => { $('[data-a=music]').textContent = `Nhạc nền: ${sfx.musicOn ? 'Bật' : 'Tắt'}`; };
  muteIcon();

  function setPause(v) {
    if (v === paused || (v && !sh.canPause())) return;
    paused = v;
    sfx.pause(v);
    if (v) {
      openPanel('<h2>Tạm dừng</h2><button type="button" class="g3-toggle" data-a="music"></button><div class="g3-row"><button type="button" class="g3-btn" data-a="exit">Thoát</button><button type="button" class="g3-btn pri" data-a="resume">Chơi tiếp</button></div>');
      musicLabel();
    } else closePanel();
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'p') setPause(!paused);
    else if (paused || !sh.key(e)) return;
    e.preventDefault();
  }
  function onVis() { if (document.hidden) setPause(true); }
  function onResize() {
    if (!started) return;
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setPixelRatio(sh.pixelRatio);
    renderer.setSize(w, h, false);
    sh.resize(w, h);
  }

  root.addEventListener('click', (e) => {
    const say = e.target.closest('[data-say]');
    if (say) { speak(say.dataset.say); return; }
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'exit') exit();
    else if (a === 'pause') setPause(true);
    else if (a === 'resume') setPause(false);
    else if (a === 'music') { sfx.toggleMusic(); musicLabel(); }
    else if (a === 'again') sh.start();
    else if (a === 'mute') { if (sfx.toggleMute() && window.speechSynthesis) window.speechSynthesis.cancel(); muteIcon(); b.blur(); }
  });
  window.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', destroy);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVis);

  Object.assign(sh, {
    destroy, exit, panel: openPanel, closePanel,
    fit: onResize,
    // Hẹn giờ theo thời gian trong game, để tạm dừng thì mọi thứ cùng dừng.
    later(sec, fn) { timers.add({ at: sh.time + sec, fn }); },
    start() {
      timers.clear();
      closePanel();
      sfx.stopMusic();
      $('.g3-progress i').style.width = '0%';
      $('.g3-combo').textContent = '';
      $('.g3-word').classList.remove('show');
      $('.g3-answers').innerHTML = '';
      $('.g3-hud').hidden = false;
      sh.setScore(0); sh.setLives(3);
      sh.reset();
    },
    countdown(go) {
      ['3', '2', '1'].forEach((n, i) => sh.later(0.35 + i * 0.75, () => { sh.popup(n, 'cn'); sfx.play('count'); }));
      sh.later(2.6, go);
    },
    // app (srs.js) nghe hai sự kiện này để ghi sổ từ hay sai và bài học hôm nay.
    answered(word, ok) { window.dispatchEvent(new CustomEvent('hsk:word', { detail: { key: word.key, ok } })); },
    say(hanzi) { if (!sfx.muted) { speak(hanzi); sfx.duckFor(1.1); } },
    setLives(n) { $('.g3-lives').innerHTML = [0, 1, 2].map((i) => svg(HEART, i < n ? '' : 'off')).join(''); },
    setScore(v) {
      const el = $('.g3-score');
      el.textContent = v;
      if (v) el.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300 });
    },
    setCombo(n) { $('.g3-combo').textContent = n >= 2 ? `Combo ×${n}` : ''; },
    setProgress(f) { $('.g3-progress i').style.width = `${f * 100}%`; },
    setAnswers(options, active) {
      $('.g3-answers').innerHTML = options.map((o, i) => `<button type="button" class="g3-ans${i === active ? ' on' : ''}" data-i="${i}">${esc(o)}</button>`).join('');
      // Câu dài: cả hàng cùng một cỡ chữ để không lộ đáp án nào khác thường.
      const box = $('.g3-answers');
      box.style.removeProperty('--ans');
      for (let s = 15; box.offsetHeight > box.childElementCount / getComputedStyle(box).gridTemplateColumns.split(' ').length * 92 && s >= 12; s--) box.style.setProperty('--ans', `${s}px`);
      root.querySelectorAll('.g3-ans').forEach((el, i) => el.animate([{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 60 * i, easing: 'cubic-bezier(.2,.8,.3,1.2)', fill: 'backwards' }));
    },
    markAnswers(answer, chosen) {
      root.querySelectorAll('.g3-ans').forEach((el, i) => { el.classList.add(i === answer ? 'ok' : i === chosen ? 'bad' : 'dim'); });
    },
    popup(html, cls = '') {
      const el = $('.g3-big');
      el.className = `g3-big ${cls}`;
      el.innerHTML = html;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([
        { opacity: 0, transform: 'translate(-50%,-50%) scale(.3) rotate(-8deg)' },
        { opacity: 1, transform: 'translate(-50%,-50%) scale(1.15) rotate(2deg)', offset: 0.25 },
        { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.7 },
        { opacity: 0, transform: 'translate(-50%,-90%) scale(1.05)' },
      ], { duration: 950, easing: 'ease-out', fill: 'forwards' });
    },
    /* Tên cảnh: chữ Hán, pinyin, tiếng Việt */
    place(cn, py, vn, duration = 2800) {
      let label = $('.g3-scene');
      if (!label) { label = document.createElement('div'); label.className = 'g3-scene'; $('.g3-hud').append(label); }
      label.innerHTML = `<b>${cn}</b><i>${py}</i><span>${vn}</span>`;
      label.getAnimations().forEach((a) => a.cancel());
      label.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration, easing: 'ease-out', fill: 'backwards' });
    },
    flash(color) {
      const f = $('.g3-flash');
      f.style.background = color;
      f.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    },
    // Lưu kỷ lục ngay khi kết thúc, trả về kỷ lục trước đó.
    saveBest(score) {
      let best = 0;
      try { best = Number(localStorage.getItem(bestKey)) || 0; if (score > best) localStorage.setItem(bestKey, String(score)); } catch (e) { /* storage unavailable */ }
      return best;
    },
    results({ won, score, best, right, answered, maxCombo, missed }) {
      window.dispatchEvent(new CustomEvent('hsk:game-end'));
      $('.g3-hud').hidden = true;
      const stars = won ? Math.max(1, 3 - missed.length) : 0;
      openPanel(`
        <div class="g3-stars">${[0, 1, 2].map((i) => svg(STAR, i < stars ? 'on' : '')).join('')}</div>
        <h2>${won ? labels.win : labels.lose}</h2>
        <div class="g3-final">${score}</div>
        <div class="g3-sub">${score > best && score > 0 ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(best, score)}`} · Đúng ${right}/${answered} · Combo cao nhất ×${maxCombo}</div>
        ${missed.length ? `<div class="g3-miss"><h3>Từ cần ôn lại</h3>${missed.map((w) => `<button type="button" data-say="${esc(w.hanzi)}"><b>${esc(w.hanzi)}</b><i>${esc(w.pinyin || '')}</i><span>${esc(w.vn)}</span></button>`).join('')}</div>` : ''}
        <div class="g3-row"><button type="button" class="g3-btn" data-a="exit">Thoát</button><button type="button" class="g3-btn pri" data-a="again">${labels.again}</button></div>`);
    },
  });

  let last = 0, slowFrames = 0, frames = 0;
  function tick(now) {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    const raw = (now - last) / 1000;
    last = now;
    if (paused) return;
    // Máy yếu: hạ độ phân giải trước, rồi mới bỏ bớt hiệu ứng.
    frames++;
    if (raw > 0.028 && raw < 0.3) slowFrames++;
    if (frames === 90) {
      if (slowFrames > 45) {
        if (sh.pixelRatio > 1) { sh.pixelRatio = Math.max(1, sh.pixelRatio - 0.5); onResize(); } else sh.lowQuality();
      }
      frames = slowFrames = 0;
    }
    const dt = Math.min(raw, 0.05);
    sh.time += dt;
    [...timers].forEach((t) => { if (sh.time >= t.at) { timers.delete(t); t.fn(); } });
    sfx.pump();
    sh.frame(dt);
  }

  try {
    renderer = new T.WebGLRenderer({ canvas: $('.g3-canvas'), antialias: true, powerPreference: 'high-performance' });
    sh.renderer = renderer;
  } catch (e) {
    fail('Trình duyệt hoặc máy này không hỗ trợ đồ hoạ 3D (WebGL).');
    return sh;
  }
  loadModels(models, (p) => { const b = $('.g3-load i'); if (b) b.style.width = `${p * 100}%`; })
    .then((assets) => {
      if (dead) return;
      run(sh, assets);
      started = true;
      onResize();
      sh.start();
      raf = requestAnimationFrame((n) => { last = n; tick(n); });
    })
    .catch((e) => { console.error(e); if (!dead) fail('Không tải được dữ liệu game. Kiểm tra mạng rồi thử lại.'); });
  return sh;
}
