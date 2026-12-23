/* Sân khấu hội thoại 3D: chạy theo đúng thẻ <audio> của bài khóa, nên bấm nghe ở đâu
   thì nhân vật cũng nói. Mọi hành động suy từ thời điểm của băng, tua tới đâu cũng đúng. */
import * as T from '../assets/vendor/three-games.min.js';
import { PAIR, Person, loadGlb } from './person.js';
import { POSE_OF, makeProp, makeWear, putCoat } from './props.js';
import { buildRoom } from './rooms.js';
import { MODEL, SCALE, SCRIPTS } from './scripts.js';
import { direct } from './direct.js';
import { envelope, mouthOf, pinyinTable, placeSyllables } from './speech.js';

const VER = new URL(import.meta.url).search, PEOPLE = new URL('../assets/people/', import.meta.url).href;
const { clamp, lerp, smoothstep } = T.MathUtils;
const FRONT = new T.Vector3(0, 0, 0.62); // nhìn hơi chếch ra phía khán giả cho thấy mặt
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* Chỗ đứng/ngồi [x, z, hướng quay] theo số người */
const STAND = { 1: [[0, 0, 0]], 2: [[-0.5, 0.02, 0.5], [0.5, 0, -0.5]], 3: [[-0.92, 0.12, 0.7], [0, -0.32, 0], [0.92, 0.12, -0.7]], 4: [[-1.2, 0.22, 0.75], [-0.42, -0.3, 0.25], [0.42, -0.3, -0.25], [1.2, 0.22, -0.75]], 5: [[-1.45, 0.3, 0.8], [-0.76, -0.28, 0.4], [0, -0.45, 0], [0.76, -0.28, -0.4], [1.45, 0.3, -0.8]] };
const WALK = { 1: [[0, 0, 0]], 2: [[-0.43, 0, 0.5], [0.43, 0, -0.5]], 3: [[-0.84, 0, 0.6], [0, -0.06, 0], [0.84, 0, -0.6]], 4: [[-1.15, 0, 0.6], [-0.4, -0.12, 0.3], [0.4, -0.12, -0.3], [1.15, 0, -0.6]] };
const SOFA = { 1: [[0, 0.1, 0.2]], 2: [[-0.42, 0.1, 0.42], [0.42, 0.1, -0.42]], 3: [[-0.72, 0.1, 0.42], [0, 0.1, 0], [0.72, 0.1, -0.42]] };
const DESK = { 1: [[0.5, 0, -0.55]], 2: [[0.15, -0.05, -0.35], [1.0, 0.02, -0.55]], 3: [[-0.2, -0.1, -0.25], [0.58, -0.05, -0.4], [1.36, 0.02, -0.55]] }, TEACH = { 1: [[-0.85, 0.12, 0.85]], 2: [[-1.55, 0.15, 0.85], [-0.95, -0.3, 0.6]] };
const SIT = { 1: [[-0.56, 0.24, 0.75]], 2: [[-0.7, 0.3, 0.95], [0.7, 0.3, -0.95]], 3: [[-0.96, 0.3, 1.0], [0, -0.34, 0], [0.96, 0.3, -1.0]], 4: [[-1.0, 0.34, 1.05], [-0.34, -0.34, 0.15], [0.34, -0.34, -0.15], [1.0, 0.34, -1.05]], 5: [[-1.05, 0.38, 1.1], [-0.58, -0.36, 0.3], [0, -0.42, 0], [0.58, -0.36, -0.3], [1.05, 0.38, -1.1]] };

function castOf(spec, lines) {
  const seen = [...new Set([...lines.flatMap((l) => l.names), ...(spec.extra || [])])].filter((n) => MODEL[n]);
  const names = spec.order ? spec.order.filter((n) => seen.includes(n)) : seen, sits = (n) => spec.sit === 1 || (spec.sit || []).includes(n);
  if (spec.drive && !spec.order) names.sort((a, b) => (a === spec.drive) - (b === spec.drive)); // người lái ngồi bên trái xe
  const down = names.filter(sits), up = names.filter((n) => !sits(n)), car = spec.r.startsWith('vehicle');
  let slots;
  if (spec.at) slots = spec.at;
  else if (spec.r.startsWith('walk')) slots = WALK[names.length];
  else if (spec.sofa || spec.desk) {
    const n = down.length, seat = spec.sofa ? SOFA[n] : spec.desk === 'one' ? [[-0.38, 0.05, 0.5], [0.38, 0.05, -0.5]] : DESK[n], m = up.length, e = n === 1 ? 0.95 : 1.35;
    const stand = spec.desk ? TEACH[m] : m === 1 ? [[n === 3 ? 1.6 : e, 0.05, -0.8]] : [[-e, 0.08, 0.8], [e, 0.08, -0.8]];
    slots = names.map((q) => (sits(q) ? seat[down.indexOf(q)] : stand[up.indexOf(q)]));
  } else if (car && down.length === 3) slots = [[-0.44, -0.3, 0.2], [0, -1.12, 0], [0.44, -0.3, -0.1]];
  else if (spec.phone) slots = names.map((n, i) => { const x = spec.px ? spec.px[i] : i ? 0.85 : -0.85; return [x, 0.1, -Math.sign(x) * 0.22]; });
  else if (car) slots = names.map((n) => { const i = down.indexOf(n); return i >= 0 ? [(i - (down.length - 1) / 2) * 0.88 - (up.length ? 0.45 : 0), -0.3, (down.length > 1 ? 0.5 - i : 0) * 0.34] : [1.0, 0.02, -0.7]; });
  else if (!down.length) slots = STAND[names.length];
  else {
    const seat = SIT[down.length], stand = down.length === 1 ? [[0.72, 0.02, -0.75], [1.3, 0.3, -0.9]] : down.length === 2 && spec.t ? [[0, -0.42, 0]] : [[1.35, 0.2, -0.9]];
    slots = names.map((n) => (sits(n) ? seat[down.indexOf(n)] : stand[up.indexOf(n)]));
  }
  return names.map((name, i) => {
    const [x, z, yaw] = slots[i], side = Math.abs(x) < 0.15 ? 0 : Math.sign(x), model = (spec.m || {})[name] || MODEL[name];
    return { name, x, z, yaw, side, seat: sits(name), near: side > 0 ? 'L' : 'R', far: side > 0 ? 'R' : 'L', model, phone: !!spec.phone && (spec.phone === 1 || spec.phone.includes(name)), drive: spec.drive === name || (spec.r.startsWith('phone:car') && i === 0) };
  });
}

/* lines: [{ cn, names, start, end }]; audio: thẻ <audio> trong trang; onLine(i) khi đổi câu */
export async function createStage(host, { id, lines, audio, audioUrl, pinyinUrl, onLine }) {
  const spec = SCRIPTS[id] || { r: 'cafe' }, cast = castOf(spec, lines);
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
  const env = envelope(audioUrl), read = pinyinTable(pinyinUrl);
  const seats = cast.filter((c) => c.seat).map((c) => [c.x, c.z, c.yaw]);
  const [places, ...people] = await Promise.all([buildRoom(scene, PEOPLE, VER, spec.r, { seats, table: spec.t, bags: spec.bags, sofa: spec.sofa, desk: spec.desk }),
    ...cast.map(async (c) => new Person(await loadGlb(`${PEOPLE}${c.model}.glb${VER}`), { scale: SCALE[c.model] || 1, seat: c.seat }))]);
  const COAT = { navy: 0x2f3b52, grey: 0x4d535c, cream: 0xe6d9c2, orange: 0xc06a35, green: 0x4a6350, rose: 0xb8606a, blue: 0x4f7ea3, black: 0x2a2c31 };
  const worn = cast.map((c, i) => { // vd. 'cream long scarf': áo khoác dài màu kem và khăn
    const w = ((spec.wear || {})[c.name] || '').split(' '), col = w.find((q) => COAT[q]); if (col) putCoat(people[i], COAT[col]);
    const n = w.find((q) => /^(scarf|pack)/.test(q)); if (!n) return null; const o = makeWear(n, !!col); scene.add(o); return o;
  });
  // Người ở phía xa: không có lời thoại, chỉ làm một động tác lặp lại
  const crowd = await Promise.all((spec.far || []).map(async ([m, x, z, yaw, act]) => { const p = new Person(await loadGlb(`${PEOPLE}${m}.glb${VER}`), { scale: SCALE[m] || 1 }); p.root.position.set(x, 0, z); p.yaw = yaw; p.seed = Math.abs(x * 7 + z * 3); p.act = act; p.lookAt.set(x + Math.sin(yaw) * 3, 1.4, z + Math.cos(yaw) * 3); scene.add(p.root); return p; }));
  const loud = await env, table = await read;
  people.forEach((p, i) => { const c = cast[i]; p.root.position.set(c.x, 0, c.z); p.yaw = c.yaw; p.seed = i * 2.3 + 1; scene.add(p.root); });
  if (spec.enter) { const c = cast.find((q) => q.name === spec.enter); const first = lines.find((l) => l.names.includes(spec.enter) && l.start !== undefined); c.enter = { x: (c.side || -1) * 2.0, z: 1.25, from: 0.05, to: clamp((first ? first.start : 1) + 0.9, 1.9, 2.6) }; }

  /* Mốc thời gian của từng chữ và từng hành động */
  lines.forEach((l) => { l.syl = l.start === undefined ? [] : placeSyllables(l.cn, l.start, l.end, loud, table); l.who = l.names.map((n) => cast.findIndex((c) => c.name === n)).filter((i) => i >= 0); });
  const plan = spec.lines ? spec.lines.map((list, n) => list.map((c) => ({ ...c, at: lines[n].cn.indexOf(c.on) }))) : direct(cast, lines, spec, places);
  const cues = [];
  plan.forEach((list, n) => list.forEach((c) => {
    const l = lines[n]; if (l.start === undefined) return;
    const s = l.syl.find((x) => x.i >= Math.floor(c.at)), end = l.syl[l.syl.length - 1];
    // Tay và mắt đi trước lời một nhịp cho tự nhiên.
    cues.push({ ...c, t: Math.max(0, (s ? s.start : end ? end.end : l.start) - 0.22 + (c.at % 1) * 0.1) });
  }));
  cues.sort((a, b) => a.t - b.t);
  const holds = cast.map((c) => (c.phone ? 'phone' : (spec.hold || {})[c.name] || ''));

  /* Đạo cụ: tạo sẵn cho từng người, chỉ hiện khi đang cầm */
  const props = cast.map((c, i) => { const m = {}; new Set([holds[i], ...cues.filter((q) => q.who === i && q.prop).map((q) => q.prop)]).forEach((n) => { if (n) { m[n] = makeProp(n); m[n].visible = false; scene.add(m[n]); } }); return m; });

  const el = document.createElement('div');
  el.className = 's3';
  el.innerHTML = `<div class="s3-view"></div><div class="s3-sub hanzi" aria-hidden="true"><div></div></div>
    <div class="s3-bar"><button type="button" data-s="play" aria-label="Phát"></button><input type="range" min="0" max="1000" value="0" aria-label="Tua"><button type="button" data-s="rate" aria-label="Tốc độ">1×</button><button type="button" data-s="big" aria-label="Phóng to"></button></div>`;
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = { play: icon('M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z'), pause: icon('M7 5h3.4v14H7zM13.6 5H17v14h-3.4z'), big: icon('M4 4h6v2.2H6.2V10H4zM14 4h6v6h-2.2V6.2H14zM4 14h2.2v3.8H10V20H4zM17.8 14H20v6h-6v-2.2h3.8z') };
  el.querySelector('.s3-view').append(renderer.domElement);
  host.append(el);
  const sub = el.querySelector('.s3-sub div'), bar = el.querySelector('input'), play = el.querySelector('[data-s=play]');
  el.querySelector('[data-s=big]').innerHTML = I.big; play.innerHTML = I.play;

  const toggle = () => { if (audio.paused) audio.play(); else audio.pause(); };
  const sync = () => { play.innerHTML = audio.paused ? I.play : I.pause; play.setAttribute('aria-label', audio.paused ? 'Phát' : 'Dừng'); el.classList.toggle('playing', !audio.paused); };
  play.onclick = toggle; renderer.domElement.onclick = toggle;
  const RATES = [1, 0.75, 0.5]; el.querySelector('[data-s=rate]').onclick = (e) => { const r = RATES[(RATES.indexOf(audio.playbackRate) + 1) % 3] || 1; audio.playbackRate = r; e.target.textContent = `${String(r).replace('.', ',')}×`; };
  bar.oninput = () => { if (audio.duration) audio.currentTime = (bar.value / 1000) * audio.duration; };
  // Phóng to bằng CSS vì iPhone không cho fullscreen một khối bất kỳ.
  const grow = (on) => { el.classList.toggle('big', on); document.documentElement.classList.toggle('s3-lock', on); if (on) document.body.append(el); else host.append(el); resize(); };
  const onKey = (e) => { if (e.key === 'Escape' && el.classList.contains('big')) grow(false); };
  el.querySelector('[data-s=big]').onclick = () => grow(!el.classList.contains('big'));
  document.addEventListener('keydown', onKey);
  ['play', 'pause', 'ended'].forEach((n) => audio.addEventListener(n, sync));

  let W = 0, H = 0;
  function resize() {
    const r = el.querySelector('.s3-view').getBoundingClientRect();
    if (!r.width || (r.width === W && r.height === H)) return;
    W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W > 700 ? 1.5 : 2)); renderer.setSize(W, H); camera.aspect = W / H;
  }
  const ro = new ResizeObserver(resize); ro.observe(el.querySelector('.s3-view')); resize();

  const cam = { p: new T.Vector3(), l: new T.Vector3(), w: 0, name: '' };
  const state = people.map(() => ({}));
  let stride = 0, walked = 0, last = performance.now(), prevT = -1, fired = 0, line = -2, raf = 0, dead = false, visible = true;
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }); io.observe(el);

  function stateAt(t) {
    people.forEach((p, i) => { state[i] = { L: '', R: '', go: '', prop: holds[i], eye: cast[i].phone ? 'out' : cast[i].drive ? 'road' : people.length > 1 ? (i + 1) % people.length : 'out', yaw: cast[i].yaw }; });
    let shot = 'wide';
    cues.forEach((c) => {
      if (c.t > t) return; const s = state[c.who];
      ['L', 'R', 'eye', 'yaw', 'go', 'prop'].forEach((k) => { if (c[k] !== undefined) s[k] = c[k] === 'base' ? '' : c[k]; });
      if (c.go !== undefined || c.at === 0) { s.smile = c.smile; s.tilt = c.tilt; }
      if (c.shot) shot = c.shot;
    });
    return { a: 'c0', b: 'c1' }[shot] || shot;
  }
  /* Tư thế hai tay từ trạng thái: đồ cầm ở tay gần máy quay, tay kia làm cử chỉ */
  function hands(i, s, live) {
    const c = cast[i], { near, far } = c, idle = c.seat ? 'lap' : 'rest', out = { L: idle, R: idle }, busy = s.prop || c.phone;
    if (c.drive) out.L = out.R = 'steer';
    if (busy) out[near] = c.phone ? 'phone' : POSE_OF[s.prop] || 'hold';
    if (s.go && !(c.drive && s.go !== 'good')) {
      if (busy && /^(give|hold)$/.test(s.go)) out[near] = s.go;
      else if (s.go[0] === '@') { const v = places[s.go.slice(1)], h = v && Math.sin(Math.atan2(v.x - c.x, v.z - c.z) - people[i].yaw) > 0 ? 'L' : 'R'; out[busy && h === near ? far : h] = s.go; }
      else if (PAIR.has(s.go) && !busy) out.L = out.R = s.go;
      else if (!(s.go === 'beat' && busy && !live)) out[busy ? far : near] = s.go;
    }
    if (s.L) out.L = s.L; if (s.R) out.R = s.R;
    return out;
  }
  const tmp = new T.Vector3();
  const spot = (v, i) => {
    if (typeof v === 'number') return tmp.copy(people[v].headPos()).add(FRONT).setZ(Math.max(people[v].headPos().z + 0.3, people[i].headPos().z + (cast[i].seat ? 0.12 : 0.05)));
    const h = people[i].headPos(), c = cast[i];
    if (v === 'out') return tmp.set(h.x - (c.side || 1) * 0.45, h.y - 0.02, h.z + 1.6);
    return places[v] || tmp.set(h.x, h.y - 0.05, h.z + 2);
  };
  /* Khung hình tính từ vị trí và chiều cao thật của nhân vật */
  const xs = cast.map((c) => c.x), top = people.map((p) => { p.update(0.016, 1); return p.headPos().y; });
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2, span = Math.max(...xs) - Math.min(...xs), avg = top.reduce((a, b) => a + b, 0) / top.length;
  const W0 = spec.r === 'vehicle:car' ? 1.9 : spec.phone ? Math.max(2.9, span + 1.0) : Math.max(2.3, span + 1.45) * (cast.length > 3 ? 0.88 : 1);
  function shotOf(name) {
    if (name[0] === 'c' && cast[+name.slice(1)]) {
      const i = +name.slice(1), c = cast[i], y = top[i], k = c.phone ? 0.2 : c.side ? 0.95 : 0.3;
      if (spec.walk) return { p: [c.x - (c.side || 1) * 0.7, y + 0.03, c.z + 2.7], l: [c.x * 0.72, y - 0.24, c.z], w: 1.62 }; // đi dạo: thấy cả người bên cạnh
      return { p: [c.x - (c.side || 1) * k, y + 0.05, c.z + (c.seat ? 2.3 : 2.15)], l: [c.x - (c.side || 1) * 0.06, y - 0.12, c.z], w: 1.14 };
    }
    const w = name === 'mid' ? W0 * 0.84 : W0;
    return { p: [mid, avg - 0.02, Math.max(2.75, w * 1.3)], l: [mid, avg - 0.05 - w * 0.11, 0], w };
  }

  function frame(now) {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    if (!el.isConnected || !host.isConnected) { audio.pause(); destroy(); return; }
    if (!visible && !el.classList.contains('big')) { last = now; return; }
    step(Math.min(0.06, (now - last) / 1000), now / 1000); last = now;
  }
  function step(dt, clock) {
    const t = audio.currentTime, live = !audio.paused, jump = Math.abs(t - prevT) > 0.6;
    let shot = stateAt(t);
    if (jump) fired = cues.filter((c) => c.t <= t).length;
    while (fired < cues.length && cues[fired].t <= t) { const c = cues[fired++]; if (c.nod) people[c.who].nod = Math.max(people[c.who].nod, +c.nod); if (c.shake) people[c.who].shake = c.shake; }
    const li = lines.findIndex((l) => l.start !== undefined && t >= l.start - 0.15 && t < l.end + 0.25), l = lines[li];
    const k = Math.min(1, loud[Math.round(t * 100)] || 0);
    if (t < 0.05 && !live) shot = spec.enter ? 'wide' : 'mid';
    places.tick.forEach((f) => f(clock));
    // Vừa đi vừa nói: người bước tại chỗ, con đường lùi lại đúng bằng quãng chân bước
    const go = spec.walk && live && t >= (typeof spec.walk === 'number' && spec.walk > 0 && lines[spec.walk] && lines[spec.walk].start !== undefined ? lines[spec.walk].start - 0.3 : 0) ? 1 : 0;
    stride = lerp(stride, go, 1 - Math.exp(-2.6 * dt)); if (stride < 0.004) stride = 0;
    const step = stride * 0.92 * dt; walked += step; if (places.move) places.move(walked);
    crowd.forEach((p, i) => { const q = clock * 0.42 + i * 0.12, s = Math.sin(q); if (p.act === 'taichi') { p.hand('L', s > 0 ? 'big' : 'beat', 1.1); p.hand('R', s > 0 ? 'show' : 'big', 1.1); } else p.hand('R', p.act === 'wave' ? 'wave' : 'rest', 4); p.update(dt, clock + i * 1.3); });

    people.forEach((p, i) => {
      const s = state[i], c = cast[i], speaking = live && l && l.who.includes(i), pose = hands(i, s, speaking);
      p.energy = lerp(p.energy, speaking ? 0.35 + k * 0.65 : 0, 1 - Math.exp(-(speaking ? 9 : 4) * dt));
      ['L', 'R'].forEach((h) => { const v = pose[h]; p.hand(h, v[0] === '@' ? { at: places[v.slice(1)] || places.there } : v, 6.5); });
      p.lookAt.copy(spot(s.eye, i)); p.tilt = lerp(p.tilt || 0, s.tilt && speaking ? 0.1 * (i % 2 ? 1 : -1) : 0, 1 - Math.exp(-4 * dt));
      const smile = (speaking ? 0.34 : 0.62) + (s.smile ? 0.2 : 0);
      p.face = { mouthSmileLeft: smile, mouthSmileRight: smile * 0.92, cheekSquintLeft: 0.35, cheekSquintRight: 0.35, browInnerUp: 0.12 + (speaking ? k * 0.35 : 0), browOuterUpLeft: speaking ? k * 0.25 : 0.05, browOuterUpRight: speaking ? k * 0.25 : 0.05 };
      if (speaking) { const q = l.syl.find((x) => t >= x.start && t < x.end); if (q && k > 0.05) Object.assign(p.face, mouthOf(q.py, (t - q.start) / (q.end - q.start), k)); }
      let yaw = s.yaw * (1 - 0.72 * stride); const e = c.enter; p.pace = 0.82 * stride; if (stride) p.gait += step / (1.16 * 0.82) / Math.max(0.35, stride) + (p.gait ? 0 : i * 0.37);
      if (e && t < e.to && (live || t > 0.05)) {
        // Bước vào phòng rồi quay sang người đối diện.
        const u = clamp((t - e.from) / (e.to - e.from), 0, 1), z = u * u * (3 - 2 * u);
        p.root.position.set(lerp(e.x, c.x, z), 0, lerp(e.z, c.z, z));
        p.gait = (Math.hypot(e.x - c.x, e.z - c.z) * z) / 1.16; p.pace = smoothstep(u, 0, 0.18) * (1 - smoothstep(u, 0.76, 1));
        const go = Math.atan2(c.x - e.x, c.z - e.z), d = Math.atan2(Math.sin(go - yaw), Math.cos(go - yaw)); yaw += d * (1 - smoothstep(u, 0.62, 1));
        if (jump) p.yaw = yaw;
      } else p.root.position.set(c.x, 0, c.z);
      const y0 = p.yaw; p.yaw = lerp(p.yaw, yaw, 1 - Math.exp(-(p.pace ? 12 : 3.6) * dt)); p.turn = p.pace > 0.05 ? 0 : (p.yaw - y0) / Math.max(dt, 0.001);
      p.update(dt, clock + i * 1.7);
      if (worn[i]) { const L = p.b.L_UpperArm.getWorldPosition(new T.Vector3()), R = p.b.R_UpperArm.getWorldPosition(new T.Vector3()); worn[i].position.copy(L).add(R).multiplyScalar(0.5); worn[i].position.y += 0.02; worn[i].rotation.y = Math.atan2(-(L.z - R.z), L.x - R.x); worn[i].scale.setScalar(p.scale); }
      Object.entries(props[i]).forEach(([n, o]) => {
        o.visible = s.prop === n; if (!o.visible) return; const arm = p.arms[c.near === 'L' ? 0 : 1];
        o.position.copy(arm.at); if (o.flat) { o.quaternion.copy(arm.grip); if (!c.phone) o.rotateY(Math.PI); } else o.quaternion.setFromAxisAngle(new T.Vector3(0, 1, 0), p.yaw * 0.6);
      });
    });

    const S = shotOf(shot), a = 1 - Math.exp(-(jump || !cam.name ? 1000 : 2.3) * dt);
    cam.p.lerp(new T.Vector3(...S.p), a); cam.l.lerp(new T.Vector3(...S.l), a); cam.w = lerp(cam.w, S.w, a); cam.name = shot;
    camera.position.copy(cam.p); camera.position.x += Math.sin(clock * 0.23) * 0.035; camera.position.y += Math.sin(clock * 0.31) * 0.014;
    // Giữ bề ngang khung hình cần thấy dù khung vuông hay rộng.
    const dist = cam.p.distanceTo(cam.l), hf = 2 * Math.atan(cam.w / 2 / dist), vf = 2 * Math.atan(Math.tan(hf / 2) / camera.aspect);
    camera.fov = clamp(T.MathUtils.radToDeg(vf), 20, 48); camera.lookAt(cam.l); camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    if (li !== line) { line = li; sub.innerHTML = l ? [...l.cn].map((c) => `<i>${esc(c)}</i>`).join('') : ''; sub.parentNode.classList.toggle('on', !!l); onLine(li); }
    if (l) {
      const cur = l.syl.filter((x) => x.start <= t).pop(), done = cur ? cur.i : -1;
      [...sub.children].forEach((n, i) => { n.className = i < done ? 'd' : i === done ? 'c' : ''; });
      const c = sub.children[Math.max(0, done)]; if (c) { const h = parseFloat(getComputedStyle(sub).lineHeight); sub.scrollTop = Math.floor((c.offsetTop + 2) / h) * h; }
    }
    if (audio.duration && document.activeElement !== bar) bar.value = (t / audio.duration) * 1000;
    bar.style.setProperty('--p', `${audio.duration ? (t / audio.duration) * 100 : 0}%`);
    prevT = t;
  }
  function destroy() {
    dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('keydown', onKey); document.documentElement.classList.remove('s3-lock');
    ['play', 'pause', 'ended'].forEach((n) => audio.removeEventListener(n, sync));
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); el.remove();
  }
  sync(); step(0.016, 1); for (let i = 0; i < 40; i++) people.forEach((p) => p.update(0.05, 1 + i * 0.02));
  raf = requestAnimationFrame(frame);
  return { el, scene, loud, destroy, step, cues, lines, people, cast, camera, renderer };
}
