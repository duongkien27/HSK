/* Đường đua từ vựng — game 3D (Three.js/WebGL). Sĩ tử chạy qua cổng tam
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
    if (fits || size <= 26) break;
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

const MODELS = ['scholar', 'coin', 'tree_oak', 'tree_fat', 'tree_autumn', 'tree_pine', 'tree_pine_tall', 'bush_large', 'rock_small', 'rock_large', 'flower_red', 'mushroom_red', 'fence'];

/* ---------- Game ---------- */
export function startRunner3D({ deck, pool, diff, speak, onExit }) {
  const cfg = DIFFS[diff] || DIFFS.normal;
  // Chunk này dùng chung cho mọi vật liệu của thư viện, nên chỉ uốn cong khi
  // game này đang mở để không ảnh hưởng game khác.
  T.ShaderChunk.project_vertex = BENT_PROJECT;
  const shell = createShell({
    theme: 'g3-run', loadingText: 'Đang dựng đường đua…', bestKey: BEST_KEY, models: MODELS,
    labels: { win: 'Về đích!', lose: 'Hết lượt!', again: 'Chạy lại' }, speak, onExit, run,
  });
  shell.onDestroy = () => { T.ShaderChunk.project_vertex = BASE_PROJECT; };

  function run(sh, assets) {
    const { root, $, sfx, renderer, later, popup } = sh;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(55, 1, 0.1, 700);
    const trees = {};
    Object.entries(assets).forEach(([k, g]) => { if (k !== 'scholar' && k !== 'coin') trees[k] = g.scene; });
    const world = new World(scene, trees);
    const particles = new Particles(scene, 420, 0.0021);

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

    const label = document.createElement('div'); label.className = 'g3-scene'; $('.g3-hud').append(label);
    function showScene() {
      const [cn, py, vn] = sceneName(sceneAt(stage)); label.innerHTML = `<b>${cn}</b><i>${py}</i><span>${vn}</span>`;
      label.getAnimations().forEach((a) => a.cancel());
      label.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 2800, easing: 'ease-out', fill: 'backwards' });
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
      sh.markAnswers(q.answer, lane);
      gate.bays.forEach((b, i) => b.plaque.material.color.set(i === q.answer ? 0xb8ffb0 : 0x8a8a9a));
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
