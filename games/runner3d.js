/* Đường đua từ vựng — game 3D (Three.js/WebGL). Thư sinh chạy dọc Việt Nam qua cổng tam
   quan 3 cửa, mỗi cửa mang một nghĩa; app.js nạp file này bằng import() khi
   người chơi bấm bắt đầu nên không ảnh hưởng tốc độ tải các trang khác. */
import * as T from '../assets/vendor/three-games.min.js';
import { buildScholar } from './scholar.js';
import { BASE_PROJECT, BENT_PROJECT, LANE, World, sceneAt, sceneName } from './runner-world.js';
import { Particles, createShell, damp, dealSlots, lambert, makeQuestion, pick, rand, shuffled } from './shell.js';

const RUN_LENGTH = 20;
const STEPS = [0.2, 0.7];
const BEST_KEY = 'hsk_runner_best_v1';

const DIFFS = {
  easy: { time: 7.0, speed: 12 },
  normal: { time: 5.4, speed: 14.5 },
  hard: { time: 4.0, speed: 18 },
};

/* ---------- Cổng tam quan ----------
   Hình dựng sẵn (assets/games/gate/): cong.webp là mặt trước, cong.bin là độ sâu từng điểm,
   ghép lại thành phù điêu 3D; cua.webp là một cánh cửa. */
const GATE = { dir: new URL('../assets/games/gate/', import.meta.url).href, nx: 147, ny: 113, w: 11, h: 8.4, y: -0.1 };
const PLAQUE = { w: 880, h: 400, mw: 2.2, mh: 1 };
const FONT = 'Georgia, "Noto Serif", "Times New Roman", serif';

function loadGate() {
  const v = new URL(import.meta.url).search;
  const image = (n) => new Promise((ok, no) => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { const t = new T.CanvasTexture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok(t); };
    im.onerror = () => no(new Error(`Không tải được ${n}`)); im.src = GATE.dir + n + v;
  });
  return Promise.all([image('cong.webp'), image('cua.webp'), fetch(`${GATE.dir}cong.bin${v}`).then((r) => { if (!r.ok) throw new Error('Không tải được cổng'); return r.arrayBuffer(); })])
    .then(([front, door, depth]) => ({ front, door, geo: reliefGeometry(new Uint8Array(depth)) }));
}

function reliefGeometry(src) {
  const { nx, ny, w, h, y } = GATE, at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? 0 : src[j * nx + i]);
  const pos = new Float32Array(nx * ny * 3), nor = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), idx = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; let d = src[k];
    if (!d) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) d = Math.max(d, at(i + a, j + b)); // nới viền để không hụt mép
    const py = y + (j / (ny - 1)) * h;
    pos.set([(i / (nx - 1) - 0.5) * w, py, py < 2.95 ? 0.26 : py < 5.15 && Math.abs(i / (nx - 1) - 0.5) * w > 4.36 ? 0.75 : d ? d / 110 - 1 : 0], k * 3); // chân cột và đèn lồng để phẳng cho mép ảnh gọn
    nor.set([0, 0.42, 0.9], k * 3); uv.set([i / (nx - 1), j / (ny - 1)], k * 2);
    if (i < nx - 1 && j < ny - 1 && (src[k] || src[k + 1] || src[k + nx] || src[k + nx + 1])) idx.push(k, k + 1, k + nx, k + 1, k + nx + 1, k + nx);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

/* Chữ thếp vàng trên hoành phi; mark: 1 đúng, -1 không phải đáp án */
function drawPlaque(ctx, text, mark = 0) {
  const { w, h } = PLAQUE;
  ctx.clearRect(0, 0, w, h);
  if (mark > 0) { const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.6); g.addColorStop(0, '#2f9a5c'); g.addColorStop(1, '#135a34'); ctx.fillStyle = g; ctx.fillRect(26, 26, w - 52, h - 52); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = 214, lines;
  const wrap = () => {
    ctx.font = `700 ${size}px ${FONT}`;
    const out = [''];
    text.split(/\s+/).forEach((word) => {
      const last = out[out.length - 1], trial = last ? `${last} ${word}` : word;
      if (ctx.measureText(trial).width > w - 80 && last) out.push(word); else out[out.length - 1] = trial;
    });
    return out;
  };
  for (;;) {
    lines = wrap();
    if (size <= 34 || (lines.length * size * 1.16 <= h - 64 && lines.every((l) => ctx.measureText(l).width <= w - 76))) break;
    size -= 6;
  }
  const gold = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.8);
  if (mark < 0) { gold.addColorStop(0, '#8d7a5c'); gold.addColorStop(1, '#6f5d42'); } else { gold.addColorStop(0, '#fff6d8'); gold.addColorStop(0.55, '#ffe08e'); gold.addColorStop(1, '#f2b84a'); }
  lines.forEach((l, i) => {
    const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.16 + size * 0.04;
    ctx.fillStyle = 'rgba(10,2,0,.75)'; ctx.fillText(l, w / 2 + 3, y + 6);
    ctx.fillStyle = gold; ctx.fillText(l, w / 2, y);
  });
}

class Gate {
  constructor({ front, door, geo }, shared) {
    this.root = new T.Group();
    const add = (g, m, x, y, z, parent = this.root) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };
    const box = (w, h, d, ...p) => add(new T.BoxGeometry(w, h, d), shared.wood, ...p);
    add(geo, lambert(0xffffff, { map: front, alphaTest: 0.5, side: T.DoubleSide, emissive: 0x3a3a3a, emissiveMap: front }), 0, 0, 0);
    // Phần thân phía sau: cho bề dày khi chạy qua cửa và để đổ bóng
    [-1.5, -0.5, 0.5, 1.5].forEach((i) => { const inner = Math.abs(i) < 1, h = inner ? 5.6 : 5; add(new T.CylinderGeometry(0.18, 0.18, h, 14), shared.wood, i * LANE, h / 2, -0.03).castShadow = true; });
    const doorMat = lambert(0xffffff, { map: door, emissive: 0x333333, emissiveMap: door });
    this.bays = [-1, 0, 1].map((lane) => {
      const x = lane * LANE, up = lane ? 0 : 0.8;
      box(LANE - 0.4, 0.3, 0.42, x, 3.18, -0.12).castShadow = true;
      box(LANE - 0.4, 1.9 + up, 0.2, x, 4.3 + up / 2, -0.16);
      box(LANE + 0.3, 0.2, 0.9, x + lane * 0.2, 5.36 + up, -0.05).castShadow = true;
      const cv = document.createElement('canvas'); cv.width = PLAQUE.w; cv.height = PLAQUE.h;
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      add(new T.PlaneGeometry(PLAQUE.mw, PLAQUE.mh), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), x, 3.98, 0.3);
      const w = LANE / 2 - 0.21, leaf = new T.PlaneGeometry(w, 3), slab = new T.BoxGeometry(w, 2.98, 0.1);
      const doors = [-1, 1].map((side) => {
        const hinge = new T.Group(); hinge.position.set(x + side * (LANE / 2 - 0.2), 0, -0.04);
        const m = add(slab, shared.wood, (-side * w) / 2, 1.53, 0, hinge); m.castShadow = true;
        const face = add(leaf, doorMat, (-side * w) / 2, 1.53, 0.06, hinge); if (side > 0) face.scale.x = -1;
        const back = add(leaf, doorMat, (-side * w) / 2, 1.53, -0.06, hinge); back.rotation.y = Math.PI; if (side < 0) back.scale.x = -1;
        this.root.add(hinge);
        return { hinge, side };
      });
      return { x, cv, tex, doors, open: 0, target: 0, speed: 7 };
    });
    this.root.visible = false;
  }
  setup(z, options) {
    this.root.position.z = z; this.root.visible = true; this.options = options;
    this.bays.forEach((b) => { b.open = b.target = 0; b.speed = 7; });
    this.mark(-1);
  }
  mark(answer) {
    this.bays.forEach((b, i) => { drawPlaque(b.cv.getContext('2d'), this.options[i], answer < 0 ? 0 : i === answer ? 1 : -1); b.tex.needsUpdate = true; });
  }
  update(dt) {
    this.bays.forEach((b) => {
      b.open = damp(b.open, b.target, b.speed, dt);
      b.doors.forEach((d) => { d.hinge.rotation.y = d.side * b.open * 1.75; });
    });
  }
}

const MODELS = ['scholar', 'thusinh', 'coin', 'tree_oak', 'tree_fat', 'tree_autumn', 'bush_large', 'flower_red'];

/* ---------- Game ---------- */
export function startRunner3D({ deck, pool, diff, speak, onExit }) {
  const cfg = DIFFS[diff] || DIFFS.normal;
  // Chunk này dùng chung cho mọi vật liệu của thư viện, nên chỉ uốn cong khi
  // game này đang mở để không ảnh hưởng game khác.
  T.ShaderChunk.project_vertex = BENT_PROJECT;
  let gateArt;
  const shell = createShell({
    theme: 'g3-run', loadingText: 'Đang dựng đường đua…', bestKey: BEST_KEY, models: MODELS, ready: loadGate().then((g) => { gateArt = g; }),
    labels: { win: 'Về đích!', lose: 'Hết lượt!', again: 'Chạy lại' }, speak, onExit, run,
  });
  shell.onDestroy = () => { T.ShaderChunk.project_vertex = BASE_PROJECT; };

  function run(sh, assets) {
    const { root, $, sfx, renderer, later, popup } = sh;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = 4; renderer.toneMappingExposure = 1.12; // ACES: vùng sáng dịu, vùng tối đậm như phim
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(55, 1, 0.1, 700);
    const trees = {};
    Object.entries(assets).forEach(([k, g]) => { if (!['scholar', 'thusinh', 'coin'].includes(k)) trees[k] = g.scene; });
    const world = new World(scene, trees);
    const particles = new Particles(scene, 420, 0.0021);

    const shared = { gold: lambert(0xf4be42, { emissive: 0x4a3000 }), wood: lambert(0x7a1c14, { emissive: 0x1a0503 }) };
    const gates = [new Gate(gateArt, shared), new Gate(gateArt, shared)];
    gates.forEach((g) => scene.add(g.root));
    let gateIdx = 0, gate = null;

    /* Nhân vật */
    const hero = new T.Group();
    const scholar = buildScholar(assets.scholar, assets.thusinh);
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
    let stage = 0, mode = 'count', countStart = 0, speed = 0, targetSpeed = 0, lane = 1, laneX = 0, jumpT = -1, dustT = 0, critter = 1;
    let shake = 0, fovKick = 0, slow = 1, won3d = false;
    let queue, slots, qIndex, score, combo, maxCombo, lives, right, missed, q = null, resolved = true, locked = false;
    let base;

    const introTime = () => sh.time - countStart;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    sh.resize = (w, h) => {
      camera.aspect = w / h;
      const portrait = w / h < 0.9;
      base = portrait ? { look: 1.7, dist: 11.5, h: 6.4, fov: Math.min(76, 2 * Math.atan(0.36 / (w / h)) * 57.3) } : { look: 0.9, dist: 8, h: 4.4, fov: 54 };
      particles.mat.uniforms.scale.value = h * sh.pixelRatio * 0.9;
    };
    sh.canPause = () => mode === 'play' || mode === 'count';
    sh.lowQuality = () => { world.sun.castShadow = false; };

    function setLane(i, silent) {
      if (mode !== 'play' || locked || i < 0 || i > 2) return;
      if (i !== lane && !silent) sfx.play('dash', { vol: 0.7, rate: 1.1 });
      lane = i;
      root.querySelectorAll('.g3-ans').forEach((el, k) => el.classList.toggle('on', k === lane));
    }

    sh.reset = () => {
      countStart = sh.time;
      queue = shuffled(deck).slice(0, RUN_LENGTH); slots = dealSlots(queue.length, 3);
      qIndex = -1; score = 0; combo = 0; maxCombo = 0; lives = 3; right = 0; missed = [];
      q = null; resolved = true; locked = false; lane = 1; laneX = 0; jumpT = -1; slow = 1;
      speed = 0; targetSpeed = 0; stage = Math.floor(rand(0, 20)); world.go(sceneAt(stage), true); sfx.season = 0;
      if (won3d) { won3d = false; scholar.cheer(0); }
      gates.forEach((g) => { g.root.visible = false; });
      gate = null;
      mode = 'count';
      playAct('idle', 0.2);
      sh.countdown(() => {
        popup('跑!', 'cn go'); sfx.play('go'); sfx.startMusic();
        mode = 'play'; targetSpeed = cfg.speed; playAct('run', 0.25);
        later(0.35, nextQuestion); showScene();
      });
    };

    function nextQuestion() {
      qIndex++;
      if (qIndex >= queue.length) { finish(true); return; }
      q = makeQuestion(queue[qIndex], pool, 2, slots[qIndex]);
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
      sh.setAnswers(q.options, lane);
      sh.say(q.word.hanzi);
    }

    const showScene = () => sh.place(...sceneName(sceneAt(stage)));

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
      sh.markAnswers(q.answer, lane);
      gate.mark(q.answer);
      if (ok) {
        sh.answered(q.word, true); right++; combo++; maxCombo = Math.max(maxCombo, combo);
        const gain = 100 + Math.min(combo - 1, 10) * 20;
        score += gain;
        sh.setScore(score);
        fovKick = reduce ? 0 : 9;
        sfx.play('coin', { vol: 0.8, rate: 1 + Math.min(combo, 8) * 0.04 }); sfx.play('right', { step: Math.min(combo - 1, 5) });
        burst(x, 1.6, -1.5, [0xffd54a, 0xffffff, 0xff7f6b, 0x7be0a5, 0x7cc8ff], 46, 8);
        for (let i = 0; i < 8; i++) {
          const c = coins[coinNext]; coinNext = (coinNext + 1) % coins.length;
          c.m.visible = true; c.life = 1; c.m.position.set(x + rand(-0.6, 0.6), 1.2, -1);
          c.v.set(rand(-3, 3), rand(6, 10), rand(-4, 1));
        }
        popup(combo >= 3 ? `<small>连击</small>×${combo}` : pick(['对!', '好!', '棒!']), 'good');
        sh.setCombo(combo);
        if (right % 5 === 0) later(0.9, () => { sfx.season = (sfx.season + 1) % 4; sfx.play('gong'); });
      } else {
        lives--; combo = 0; missed.push(q.word); sh.answered(q.word, false);
        sh.setLives(lives);
        sh.setCombo(0);
        shake = reduce ? 0 : 0.7; slow = 0.22; jumpT = -1;
        sh.flash('#e2342b');
        playAct('hit', 0.05);
        sfx.play('crash'); sfx.play('hurt', { vol: 0.7 });
        burst(x, 1.4, -1.3, [0x9e1f1d, 0xc62a24, 0xf4be42, 0x6d3a22], 44, 7);
        const b = gate.bays[lane]; b.target = 1; b.speed = 16;
        popup('✗', 'bad');
      }
      gate.bays[q.answer].target = 1;
      // Qua cửa nào cũng sang một cảnh mới, đúng hay sai đều vậy.
      world.go(sceneAt(++stage)); showScene();
      sh.setProgress((qIndex + 1) / queue.length);
      if (lives <= 0) { later(0.35, () => finish(false)); return; }
      later(ok ? 0.75 : 1.5, nextQuestion);
      if (!ok) later(0.7, () => { slow = 1; });
    }

    function finish(won) {
      mode = 'end';
      targetSpeed = 0;
      playAct(won ? 'idle' : 'death', 0.2);
      if (won) { won3d = true; later(0.25, () => scholar.cheer(1)); }
      sfx.stopMusic(); sfx.play(won ? 'win' : 'lose');
      if (won) for (let i = 0; i < 6; i++) later(i * 0.3, () => burst(rand(-3, 3), rand(2.5, 4.5), rand(-4, 0), [0xffd54a, 0xff7f6b, 0x7be0a5, 0x7cc8ff, 0xf9a8c4], 40, 7));
      const best = sh.saveBest(score);
      later(won ? 1.5 : 1.2, () => {
        gates.forEach((g) => { g.root.visible = false; });
        sh.results({ won, score, best, right, answered: qIndex + (won ? 0 : 1), maxCombo, missed });
      });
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
    $('.g3-word').addEventListener('click', () => { if (q) speak(q.word.hanzi); });
    sh.key = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') setLane(lane - 1);
      else if (e.key === 'ArrowRight' || e.key === 'd') setLane(lane + 1);
      else if (['1', '2', '3'].includes(e.key)) setLane(Number(e.key) - 1);
      else return false;
      return true;
    };

    world.warm(renderer, camera);

    /* Vòng lặp */
    const look = new T.Vector3(0, 1.8, -7);

    sh.frame = (dt) => {
      const time = sh.time;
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
          if (lane === q.answer) { gate.bays[lane].target = 1; gate.bays[lane].speed = 11; jumpT = 0; sfx.play('door'); sfx.play('jump'); }
        }
        if (gz > -1.5) resolve();
      }

      /* Nhân vật */
      const tx = (lane - 1) * LANE;
      const prev = laneX;
      laneX = damp(laneX, mode === 'count' ? 0 : tx, 11, dt);
      const vx = (laneX - prev) / Math.max(dt, 0.001);
      hero.position.x = laneX;
      if (jumpT >= 0) { jumpT += dt / 0.72; if (jumpT >= 1) { jumpT = -1; sfx.play('land', { vol: 0.6 }); } }
      hero.position.y = jumpT >= 0 ? Math.sin(Math.PI * jumpT) * 0.95 : won3d ? Math.abs(Math.sin(time * 7)) * 0.5 : 0;
      hero.rotation.y = damp(hero.rotation.y, T.MathUtils.clamp(-vx * 0.05, -0.6, 0.6), 14, dt);
      hero.rotation.z = damp(hero.rotation.z, T.MathUtils.clamp(-vx * 0.014, -0.2, 0.2), 12, dt);
      // Đang bay thì gần như giữ nguyên thế sải chân.
      acts.run.timeScale = jumpT >= 0 ? 0.35 : 0.7 + speed * 0.062;
      const phase0 = acts.run.time / acts.run.getClip().duration;
      mixer.update(dt);
      const phase1 = acts.run.time / acts.run.getClip().duration;
      // Hai lần chạm đất trong một chu kỳ chạy.
      if (act === acts.run && jumpT < 0 && speed > 3 && STEPS.some((s) => (phase0 < s && phase1 >= s) || (phase1 < phase0 && (s > phase0 || s <= phase1)))) sfx.play('step', { vol: 0.8 });
      critter -= dt;
      if (critter <= 0 && mode !== 'end') { critter = rand(1.6, 4.5); sfx.play(world.night ? 'cricket' : 'bird'); }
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
      world.eye = camera.position.z;
      const close = mode === 'end' ? 1 : mode === 'play' ? 0 : 1 - Math.pow(Math.min(1, introTime() / 2.6), 2.5);
      look.set(damp(look.x, T.MathUtils.lerp(laneX * 0.42, laneX, close), 9, dt), damp(look.y, T.MathUtils.lerp(base.look, 0.9, close), 5, dt), damp(look.z, T.MathUtils.lerp(-7, 0, close), 5, dt));
      camera.lookAt(look);
      if (shake > 0.01) { camera.position.x += rand(-1, 1) * shake * 0.4; camera.position.y += rand(-1, 1) * shake * 0.4; camera.rotation.z += rand(-1, 1) * shake * 0.03; }
      world.sky.position.copy(camera.position);
      renderer.render(scene, camera);
    };
  }

  return shell;
}
