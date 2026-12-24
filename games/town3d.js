/* "Một ngày ở phố nhỏ": đi lại trong khu phố 3D và nói chuyện để xong việc.
   File này lo điều khiển, máy quay, hội thoại; mỗi màn chơi là một file kịch bản trong EPISODES. */
import * as T from '../assets/vendor/three-games.min.js';
import { STAR, Particles, createShell, damp, esc, shuffled, svg } from './shell.js';
import { buildTown } from './town-world.js';
import { Person, loadGlb } from '../scene3d/person.js';
import { makeProp } from '../scene3d/props.js';
import { SCALE } from '../scene3d/scripts.js';
import { mouthOf, pinyinTable } from '../scene3d/speech.js';
import { TownVoice } from './town-voice.js';
import * as breakfast from './town-breakfast.js';
import * as lunch from './town-lunch.js';

const EPISODES = { breakfast, lunch }, ORDER = Object.keys(EPISODES);

const VER = new URL(import.meta.url).search, PEOPLE = new URL('../assets/people/', import.meta.url).href, PINYIN = new URL('../pronounce/pinyin.json', import.meta.url).href + VER;
const { clamp } = T.MathUtils, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), HAN = /[㐀-鿿]/;
const I = {
  talk: '<path d="M4 5h16v11H10l-4.5 4v-4H4z"/>', hand: '<path d="M8 12V6.2a1.6 1.6 0 0 1 3.2 0V11V4.8a1.6 1.6 0 0 1 3.2 0V11V6.4a1.6 1.6 0 0 1 3.1 0V14c0 4-2.4 6.5-6 6.5-2.6 0-4.1-1.1-5.4-3.4L4 13.4c-.8-1.6 1.2-2.7 2.3-1.4z"/>',
  back: '<path d="M9 14l-5-5 5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', ear: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  note: '<path d="M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3.5"/>', heart: '<path d="M12 21s-7.5-4.7-9.6-9.3C.9 8.2 2.8 4.5 6.5 4.5c2.3 0 4 1.2 5.5 3.2 1.5-2 3.2-3.2 5.5-3.2 3.7 0 5.6 3.7 4.1 7.2C19.5 16.3 12 21 12 21z"/>',
};
class Cancelled extends Error {}

export function startTown3D(options) {
  const { episode = 'breakfast', hero = 'annie', pinyin = true, speak, voice = () => null, onExit } = options, epId = EPISODES[episode] ? episode : ORDER[0], next = ORDER[ORDER.indexOf(epId) + 1];
  const EP = EPISODES[epId], CAST = EP.CAST, reading = pinyinTable(PINYIN).catch(() => new Map()), tape = new TownVoice(EP.VOICE);
  const names = { player: hero, ...Object.fromEntries(Object.entries(CAST).map(([id, c]) => [id, c.model])) };
  const sh = createShell({
    theme: 'g3-town', loadingText: 'Đang mở cửa khu phố…', bestKey: EP.BEST_KEY, speak, onExit, run,
    async load(progress) {
      const ids = Object.keys(names), voices = tape.load([hero, ...Object.keys(CAST)], VER); let n = 0;
      const got = await Promise.all(ids.map(async (id) => { const g = await loadGlb(`${PEOPLE}${names[id]}.glb${VER}`); progress(++n / (ids.length + 1)); return [id, g]; }));
      await voices; return { people: Object.fromEntries(got), read: await reading };
    },
  });

  function run(_, { people: glb, read }) {
    const { root, sfx, renderer } = sh, $ = (s) => root.querySelector(s);
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(48, 1, 0.1, 220), world = buildTown(scene, EP.PLACE), fx = new Particles(scene, 90);
    const fill = new T.DirectionalLight(0xfff1de, 0.9); scene.add(fill, fill.target); // đèn phụ theo máy quay để mặt nhân vật không bị tối

    /* ---------- Giao diện ---------- */
    const ui = document.createElement('div'); ui.className = 'tw'; ui.hidden = true;
    ui.innerHTML = `
      <div class="tw-goal" role="status"><b></b><span></span></div>
      <div class="tw-stats"><div class="tw-money"><i>¥</i><b>0</b></div><div class="tw-clock"></div><div class="tw-likes">${svg(I.heart)}<b>0</b></div><button type="button" class="g3-ic tw-note" aria-label="Sổ tay">${svg(I.note)}</button></div>
      <div class="tw-pad" aria-hidden="true"><i></i></div>
      <div class="tw-acts"></div>
      <button type="button" class="tw-tag"></button>
      <div class="tw-toast" role="status"></div>
      <section class="tw-talk" hidden aria-live="polite">
        <div class="tw-head"><b class="tw-name"></b><div class="tw-tools"><button type="button" data-t="say">${svg(I.ear)}<span>Nghe lại</span></button><button type="button" data-t="slow">Chậm</button><button type="button" data-t="vi">Dịch</button></div></div>
        <p class="tw-line"></p><p class="tw-vi" hidden></p><div class="tw-opts"></div>
      </section>
      <div class="tw-fade"></div>`;
    root.insertBefore(ui, $('.g3-big'));
    const talk = $('.tw-talk'), lineEl = $('.tw-line'), viEl = $('.tw-vi'), optsEl = $('.tw-opts'), acts = $('.tw-acts'), tagEl = $('.tw-tag'), pad = $('.tw-pad'), knob = $('.tw-pad i');

    /* ---------- Nhân vật ---------- */
    const add = (id, model) => { const p = new Person(glb[id], { scale: SCALE[model] || 1, seat: !!(CAST[id] && CAST[id].seat) }); p.id = id; p.away = 0; scene.add(p.root); return p; };
    const me = add('player', hero), folk = Object.entries(CAST).map(([id, c]) => { const p = add(id, c.model); p.def = c; p.home = c.yaw; p.bow = 0; return p; }), who = Object.fromEntries([['me', me], ...folk.map((p) => [p.id, p])]);
    const blob = new T.Mesh(new T.CircleGeometry(0.34, 24), new T.MeshBasicMaterial({ color: 0x1a1420, transparent: true, opacity: 0.14, depthWrite: false })); blob.rotation.x = -PI / 2; scene.add(blob);
    const mark = new T.Group(); { const m = new T.MeshStandardMaterial({ color: 0xffc62e, emissive: 0xc97a00, roughness: 0.35 }), a = new T.Mesh(new T.ConeGeometry(0.13, 0.24, 6), m), b = new T.Mesh(new T.ConeGeometry(0.13, 0.15, 6), m); a.rotation.x = PI; b.position.y = 0.195; mark.add(a, b); }
    const marks = [0, 1, 2, 3].map((i) => { const o = i ? mark.clone() : mark; scene.add(o); return o; });
    if (EP.dress) EP.dress(who);
    const props = {}, held = {}; let tray = null; // đồ trên tay; tray: khay bưng hai tay
    const give = (id, name) => { if (held[id]) props[id + held[id]].visible = false; held[id] = name; if (!name) return; const k = id + name; if (!props[k]) { props[k] = makeProp(name); scene.add(props[k]); } props[k].visible = true; };

    /* ---------- Trạng thái ---------- */
    let token = 0, running = false, playing = false, mode = 'walk', partner = null, focus = null, shot = 'npc', cut = true, clock = 0, tagFor = null, busy = false, speaking = null, lift = 0, liftGoal = 0, slide = 0, slideGoal = 0, back = 0, near = null;
    const S = {}, cam = { yaw: 0, pitch: 0.2, hold: 0, pos: V(), look: V(), dist: 4.2 }, vel = V();
    const keys = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, drag = { id: null, x: 0, y: 0 };

    /* ---------- Giọng nói ---------- */
    const pitchOf = (p) => (p === me ? (hero === 'annie' ? 1.25 : 0.95) : p.def.pitch || 1);
    function utter(p, text, rate = 0.85) {
      const syl = [...text].filter((c) => HAN.test(c)), each = 0.235 / rate, est = syl.length * each + ([...text].length - syl.length) * 0.18 + 0.15;
      if (speaking) speaking.end();
      const job = speaking = { p, syl, each, t: 0, len: est, wait: 4, over: false };
      return new Promise((ok) => {
        job.end = () => { if (job.over) return; job.over = true; if (job.line) job.line.stop(); if (job.voice) speechSynthesis.cancel(); if (speaking === job) speaking = null; ok(); };
        tape.line(sfx.ctx, sfx.master, p === me ? hero : p.id, text, rate < 0.7).catch(() => null).then((line) => {
          if (job.over) return; if (!line) { machine(job, text, rate, est); return; }
          job.line = line; job.wait = 0; job.t = 0; job.len = line.len + 0.12; line.start(); sfx.duckFor(line.len);
        });
      });
    }
    // Dự phòng khi không tải được giọng thu sẵn: dùng giọng của máy.
    function machine(job, text, rate, est) {
      const v = voice(); if (sfx.muted || !v) { job.wait = 0; return; } // không có giọng: miệng vẫn nhép theo thời lượng ước tính
      const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.voice = v; u.rate = rate; u.pitch = pitchOf(job.p); job.voice = u; job.wait = 1.2;
      u.onstart = () => { job.wait = 0; job.t = 0; job.len = est * 2 + 2; }; u.onend = job.end; u.onerror = () => { job.wait = 0; job.voice = null; job.len = Math.max(job.t, est); };
      speechSynthesis.speak(u); sfx.duckFor(est + 0.6);
    }

    /* ---------- Công cụ cho kịch bản ---------- */
    const guard = (n) => { if (n !== token) throw new Cancelled(); };
    const wait = (sec) => { const n = token; return new Promise((ok, no) => sh.later(sec, () => (n === token ? ok() : no(new Cancelled())))); };
    const words = (seg) => seg.split('|'), plain = (seg) => seg.replace(/\|/g, '');
    const wordHtml = (w) => { const g = EP.WORDS[w]; if (!g) return `<span class="p">${esc(w)}</span>`; return `<button type="button" class="w" data-w="${esc(w)}"><i>${pinyin ? esc(g[0]) : ''}</i>${esc(w)}</button>`; };
    const lineHtml = (seg) => words(seg).map(wordHtml).join('');
    function mood(p, d) {
      if (!d) return; S.likes = Math.max(0, S.likes + d); if (d > 0) S.polite++; $('.tw-likes b').textContent = S.likes; $('.tw-likes').animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], 360);
      const h = p.headPos(V()); for (let i = 0; i < 9; i++) fx.emit({ x: h.x + (Math.random() - 0.5) * 0.5, y: h.y + 0.1, z: h.z + (Math.random() - 0.5) * 0.3, vx: (Math.random() - 0.5) * 0.5, vy: 0.7 + Math.random() * 0.5, vz: 0, life: 1.1, size: 0.09, color: d > 0 ? '#ff5d78' : '#8a93a5', drag: 1.2 });
      p.joy = d > 0 ? 2.6 : -2.2; if (d > 0) p.nod = 1; else p.shake = 0.7; sfx.play(d > 0 ? 'coin' : 'hurt');
    }
    const wide = () => root.clientWidth > 760 && root.clientWidth > root.clientHeight; // máy tính, điện thoại xoay ngang: khung thoại nằm bên phải
    function resize2() { const w = wide(); liftGoal = talk.hidden || w ? 0 : talk.offsetHeight + 14; slideGoal = talk.hidden || !w ? 0 : talk.offsetWidth + 24; if (!w) ui.style.setProperty('--talk', `${talk.offsetHeight}px`); else ui.style.removeProperty('--talk'); }
    function show(p, seg, vi) {
      talk.hidden = false; talk.classList.toggle('mine', p === me); $('.tw-name').textContent = p === me ? 'Bạn' : p.def.name; lineEl.innerHTML = lineHtml(seg); viEl.hidden = true; viEl.textContent = vi; optsEl.innerHTML = ''; optsEl.className = 'tw-opts';
      talk.cur = { p, text: plain(seg), vi, seg }; talk.scrollTop = 0; resize2(); S.log.push({ p, name: $('.tw-name').textContent, seg, vi, mine: p === me });
    }
    const frame2 = (s, p = partner) => { if (shot !== s || (s === 'npc' && focus !== p)) cut = true; shot = s; if (s === 'npc') focus = p; };
    const button = (label, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = label; return b; };
    const api = {
      S, world, give, wait, who, hero, emit: (o) => fx.emit(o), idle: () => mode === 'walk' && playing && !speaking,
      carry(o) { if (tray) tray.removeFromParent(); tray = o; if (o) scene.add(o); },
      leave(id) { who[id].gone = true; who[id].root.visible = false; },
      shout(id, seg, vi) { utter(who[id], plain(seg)).catch(() => {}); who[id].nod = 1; api.toast(`${who[id].def.name}: ${plain(seg)} (${vi})`); },
      async fade(fn) { const e = $('.tw-fade'); e.classList.add('on'); await wait(0.45); fn(); await wait(0.25); e.classList.remove('on'); },
      mood: (id, d) => mood(who[id], d),
      /* Nhân vật nói. go: dừng chờ bấm "Tiếp"; pose: tư thế tay khi nói */
      async say(id, seg, vi, { hold = false, pose, at, nod } = {}) {
        const n = token, p = who[id]; frame2(p === me ? 'me' : 'npc', p); show(p, seg, vi); p.gesture = at ? { at } : pose || null; if (nod) p.nod = 1.4;
        const done = utter(p, plain(seg));
        if (p === me) { await done; guard(n); await wait(0.25); } else if (!hold) {
          const b = button('Tiếp ›', 'tw-next'); optsEl.append(b); resize2();
          await new Promise((ok) => { b.onclick = ok; api.skip = ok; }); api.skip = null; sfx.play('tick'); if (speaking) speaking.end();
        } else await wait(0.5);
        guard(n); p.gesture = null;
      },
      /* Chọn một câu để nói. list: [{ s, vi, like, tag, note }] → trả về lựa chọn sau khi nhân vật mình nói xong */
      async choose(list, { quiet = false, ask = 'Bạn trả lời thế nào?', extra = '' } = {}) {
        const n = token, order = shuffled(list); optsEl.className = 'tw-opts list'; optsEl.innerHTML = `<small>${esc(ask)}</small>${extra}`;
        const pickOne = await new Promise((ok) => { order.forEach((o, i) => { const b = button(`<kbd>${i + 1}</kbd><span>${lineOpt(o.s)}</span>`, 'tw-opt'); b.onclick = () => ok(o); optsEl.append(b); }); resize2(); });
        guard(n); sfx.play('tick'); const npc = partner;
        if (!quiet) { await api.say('me', pickOne.s, pickOne.vi, { pose: pickOne.pose || 'beat' }); }
        if (pickOne.like && npc) mood(npc, pickOne.like); if (pickOne.like < 0 || pickOne.note) S.slips.push(pickOne.note || pickOne.vi); if (pickOne.note) api.toast(pickOne.note);
        frame2('npc'); return pickOne;
      },
      /* Ghép thẻ từ thành câu; check(câu, thẻ[]) trả về kết quả hoặc null nếu câu chưa hiểu được */
      async compose({ tiles, ask, check, hint }) {
        const n = token, pool = shuffled(tiles.map((w, i) => ({ w, i }))); let put = [], miss = 0;
        for (;;) {
          optsEl.className = 'tw-opts build'; optsEl.innerHTML = `<small>${esc(ask)}</small><div class="tw-slots"></div><div class="tw-tiles"></div><div class="tw-row"><button type="button" class="tw-clear">Xoá</button><button type="button" class="tw-say">Nói</button></div>`;
          const slots = optsEl.querySelector('.tw-slots'), bank = optsEl.querySelector('.tw-tiles'), sayB = optsEl.querySelector('.tw-say');
          const tileB = (t, used) => { const g = EP.WORDS[t.w], b = button(`${pinyin && g ? `<i>${esc(g[0])}</i>` : ''}${esc(t.w)}`, 'tw-tile'); b.disabled = used; return b; };
          const draw = () => { slots.innerHTML = put.length ? '' : '<em>Chạm vào từ để ghép câu</em>'; put.forEach((t) => { const b = tileB(t); b.onclick = () => { put = put.filter((q) => q !== t); sfx.play('tick'); draw(); }; slots.append(b); }); bank.innerHTML = ''; pool.forEach((t) => { const b = tileB(t, put.includes(t)); b.onclick = () => { put.push(t); sfx.play('tick'); draw(); }; bank.append(b); }); sayB.disabled = !put.length; resize2(); };
          optsEl.querySelector('.tw-clear').onclick = () => { put = []; draw(); }; draw();
          await new Promise((ok) => { sayB.onclick = ok; }); guard(n);
          const list = put.map((t) => t.w), res = check(list.join(''), list), npc = partner;
          await api.say('me', [...list, '。'].join('|'), (res && res.vi) || '(câu của bạn)', { pose: 'beat' });
          frame2('npc'); if (res) return res;
          miss++; S.slips.push(`Ghép câu chưa đúng: ${list.join('')}`); npc.shake = 0.6; await api.say(npc.id, '对不起|，|我|没|听懂|。', 'Xin lỗi, tôi nghe không hiểu.', { hold: true, pose: 'ear' }); if (miss > 1) api.toast(`Gợi ý: ${hint}`); put = [];
        }
      },
      /* Trả tiền: chạm vào tờ tiền để đưa */
      async pay(total, { bills = null, text = 'Chạm vào tiền để đưa cho cô bán hàng', label = 'Đưa tiền' } = {}) {
        const n = token; if (!bills) { bills = []; let left = S.money; [10, 10, 5].forEach((b) => { if (left >= b) { bills.push(b); left -= b; } }); while (left > 0) { bills.push(1); left--; } } const on = new Set();
        optsEl.className = 'tw-opts pay'; const sum = () => [...on].reduce((a, i) => a + bills[i], 0);
        optsEl.innerHTML = `<small>${esc(text)}</small><div class="tw-bills"></div><div class="tw-row"><b class="tw-sum">0 块</b><button type="button" class="tw-say">${label}</button></div>`;
        const box = optsEl.querySelector('.tw-bills'), go = optsEl.querySelector('.tw-say');
        bills.forEach((b, i) => { const e = button(`<b>${b}</b><span>元</span>`, `tw-bill b${b}`); e.setAttribute('aria-pressed', 'false'); e.onclick = () => { if (on.has(i)) on.delete(i); else on.add(i); e.classList.toggle('on', on.has(i)); e.setAttribute('aria-pressed', on.has(i)); optsEl.querySelector('.tw-sum').textContent = `${sum()} 块`; go.disabled = !on.size; sfx.play('tick'); }; box.append(e); }); go.disabled = true; resize2();
        await new Promise((ok) => { go.onclick = ok; }); guard(n); optsEl.innerHTML = ''; me.gesture = 'give'; await wait(0.5); me.gesture = null; return sum() - total;
      },
      money(d) { S.money += d; $('.tw-money b').textContent = S.money; $('.tw-money').animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], 360); if (d) sfx.play('coin'); },
      goal(title, text, target = null) { S.goal = target; $('.tw-goal b').textContent = title; $('.tw-goal span').textContent = text; $('.tw-goal').animate([{ transform: 'translate(-50%,-16px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1.2)' }); },
      toast(t) { const e = $('.tw-toast'); e.textContent = t; e.getAnimations().forEach((a) => a.cancel()); e.animate([{ opacity: 0, transform: 'translate(-50%,10px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.06 }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.88 }, { opacity: 0, transform: 'translate(-50%,-6px)' }], { duration: 4200 }); },
      pop(x, y, z, color = '#fff2c0') { for (let i = 0; i < 8; i++) fx.emit({ x, y, z, vx: (Math.random() - 0.5) * 0.9, vy: 0.5 + Math.random() * 0.7, vz: (Math.random() - 0.5) * 0.9, life: 0.5, size: 0.05, color, grav: 1.6 }); sfx.play('tick'); },
      acts: [], finish,
    };
    const lineOpt = (seg) => words(seg).map((w) => { const g = EP.WORDS[w]; return g ? `<ruby>${esc(w)}${pinyin ? `<rt>${esc(g[0])}</rt>` : ''}</ruby>` : esc(w); }).join('');

    /* ---------- Vào và ra hội thoại ---------- */
    async function converse(p) {
      if (busy) return; busy = true; partner = focus = p; const n = token; mode = 'talk'; shot = 'npc'; cut = true; near = null; acts.innerHTML = ''; pad.classList.remove('on'); stick.id = null; keys.clear(); ui.classList.add('talking');
      const [px, pz] = p.def.stand || [p.root.position.x, p.root.position.z], d = V(me.root.position.x - px, 0, me.root.position.z - pz); const far = p.def.reach || 1.25;
      if (!p.def.reach) { d.normalize().multiplyScalar(far); me.goal = V(px + d.x, 0, pz + d.z); } else me.goal = V(p.def.from[0], 0, p.def.from[1]);
      try { await wait(0.35); await EP.talk[p.id](api); } catch (e) { if (!(e instanceof Cancelled)) { console.error(e); } if (n !== token) return; }
      if (n !== token) return; S.wide = false; talk.hidden = true; resize2(); ui.classList.remove('talking'); mode = 'walk'; partner = focus = null; me.goal = null; me.gesture = null; busy = false; cut = true; cam.yaw = me.yaw;
      if (S.over) EP.end(api);
    }
    function interactions() {
      const o = []; const P = me.root.position;
      folk.forEach((p) => { if (!EP.talk[p.id] || p.gone || (EP.canTalk && !EP.canTalk(p.id, S))) return; const [x, z] = p.def.from && p.def.reach ? p.def.from : [p.root.position.x, p.root.position.z], d = Math.hypot(P.x - x, P.z - z); if (d < (p.def.reach ? 1.5 : 2.1)) o.push({ d, id: p.id, label: (EP.verb && EP.verb(p.id, S)) || 'Nói chuyện', icon: I.talk, at: () => p.headPos(V()).add(V(0, 0.36, 0)), run: () => converse(p) }); });
      api.acts.forEach((a) => { const d = Math.hypot(P.x - a.x, P.z - a.z); if (d < a.r && (!a.when || a.when())) o.push({ ...a, d: d - 0.8, at: () => a.pos.clone() }); });
      return o.sort((a, b) => a.d - b.d);
    }
    function drawActs() {
      const list = mode === 'walk' && playing ? interactions() : [], first = list[0], show2 = first ? list.filter((o) => o === first || o.group && o.group === first.group) : [], id = show2.map((o) => o.id + o.label).join();
      if (id !== near) { near = id; acts.innerHTML = ''; show2.forEach((o, i) => { const b = button(`${svg(o.icon || I.hand)}<span>${esc(o.label)}</span>`, i ? 'tw-act sub' : 'tw-act'); b.onclick = o.run; acts.append(b); }); tagFor = first || null; }
      tagEl.classList.toggle('on', !!tagFor && mode === 'walk');
      if (tagFor && mode === 'walk') { const v = tagFor.at().project(camera); tagEl.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) / 2) * root.clientWidth}px,${((1 - v.y) / 2) * root.clientHeight}px)`; const s = tagFor.name || (who[tagFor.id] && who[tagFor.id].def.label) || tagFor.label; if (tagEl.textContent !== s) tagEl.textContent = s; if (v.z > 1) tagEl.classList.remove('on'); }
    }
    tagEl.onclick = () => { if (tagFor) tagFor.run(); };

    /* ---------- Bấm trong khung hội thoại, sổ tay ---------- */
    const lookUp = (w) => { const g = EP.WORDS[w]; if (!g) return; S.asked.add(w); lineEl.querySelectorAll('.w').forEach((e) => { const on = e.dataset.w === w; e.classList.toggle('on', on); if (on) e.dataset.vi = g[1]; }); speak1(w); };
    const speak1 = (w) => { if (!sfx.muted && !speaking) speak(w); };
    lineEl.onclick = (e) => { const b = e.target.closest('.w'); if (b) lookUp(b.dataset.w); };
    $('.tw-tools').onclick = (e) => { const b = e.target.closest('button'), c = talk.cur; if (!b || !c) return; if (b.dataset.t === 'vi') { if (viEl.hidden) S.trans++; viEl.hidden = !viEl.hidden; resize2(); return; } if (speaking) { speaking.end(); } utter(c.p, c.text, b.dataset.t === 'slow' ? 0.55 : 0.85); };
    $('.tw-note').onclick = () => {
      if (mode === 'talk') return; const p = sh.openPanel(`<h2>Sổ tay</h2><p>${esc($('.tw-goal span').textContent)}</p><div class="tw-log">${S.log.length ? S.log.map((l, i) => `<button type="button" data-log="${i}" class="${l.mine ? 'me' : ''}"><small>${esc(l.name)}</small><b>${esc(plain(l.seg))}</b></button>`).join('') : '<p>Bạn chưa nói chuyện với ai.</p>'}</div><div class="g3-row"><button type="button" class="g3-btn pri" data-n="x">Đóng</button></div>`);
      playing = false; const log = p.querySelector('.tw-log'); log.scrollTop = log.scrollHeight; p.addEventListener('click', (e) => { const b = e.target.closest('[data-log]'); if (b) { const l = S.log[b.dataset.log]; utter(l.p, plain(l.seg)); return; } if (e.target.closest('[data-n]') || e.target === p) { if (speaking) speaking.end(); sh.closePanel(); playing = true; } });
    };

    /* ---------- Điều khiển ---------- */
    const DIR = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    sh.key = (e) => {
      if (!playing) return false;
      if (mode === 'talk') { if (/^[1-4]$/.test(e.key)) { const b = optsEl.querySelectorAll('.tw-opt')[e.key - 1]; if (b) b.click(); return !!b; } if (e.key === 'Enter' || e.key === ' ' || e.code === 'KeyE') { if (e.target.closest && e.target.closest('.tw-talk button')) return false; const b = optsEl.querySelector('.tw-next, .tw-say:not(:disabled)'); if (b) b.click(); return !!b; } return false; }
      if (DIR[e.code]) { keys.add(e.code); return true; }
      if ((e.code === 'KeyE' || e.key === 'Enter' || e.key === ' ') && tagFor && !e.repeat) { tagFor.run(); return true; }
      return false;
    };
    const up = (e) => keys.delete(e.code), clear = () => keys.clear(); window.addEventListener('keyup', up); window.addEventListener('blur', clear);
    const canvas = $('.g3-canvas');
    const ptr = {
      pointerdown(e) { if (mode !== 'walk' || !playing) return; canvas.setPointerCapture(e.pointerId); if (e.pointerType !== 'mouse' && e.clientX < root.clientWidth * 0.55 && stick.id === null) { Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); pad.style.left = `${e.clientX}px`; pad.style.top = `${e.clientY}px`; pad.classList.add('on', 'live'); knob.style.transform = ''; } else if (drag.id === null) Object.assign(drag, { id: e.pointerId, x: e.clientX, y: e.clientY }); },
      pointermove(e) {
        if (e.pointerId === stick.id) { let x = e.clientX - stick.ox, y = e.clientY - stick.oy; const d = Math.hypot(x, y), R = 52; if (d > R) { x *= R / d; y *= R / d; } stick.x = x / R; stick.y = -y / R; knob.style.transform = `translate(${x}px,${y}px)`; } else if (e.pointerId === drag.id) { cam.yaw -= (e.clientX - drag.x) * 0.006; cam.pitch = clamp(cam.pitch + (e.clientY - drag.y) * 0.004, 0.02, 0.75); cam.hold = 1.6; drag.x = e.clientX; drag.y = e.clientY; }
      },
      pointerup(e) { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; pad.classList.remove('live'); pad.style.left = pad.style.top = knob.style.transform = ''; } if (e.pointerId === drag.id) drag.id = null; },
    }; ptr.pointercancel = ptr.pointerup; Object.entries(ptr).forEach(([k, f]) => canvas.addEventListener(k, f));
    sh.onDestroy = () => { token++; if (speaking) speaking.end(); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); if (window.speechSynthesis) speechSynthesis.cancel(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); };

    /* ---------- Va chạm ---------- */
    const R = 0.3, shop = world.shop;
    function collide(p) {
      for (let k = 0; k < 2; k++) world.solids.forEach((b) => { const x = clamp(p.x, b.x0, b.x1), z = clamp(p.z, b.z0, b.z1), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= R) return; if (d > 1e-5) { p.x = x + (dx / d) * R; p.z = z + (dz / d) * R; } else { const e = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((a, q) => a[0] - q[0])[0]; p.x += e[1] * (e[0] + R); p.z += e[2] * (e[0] + R); } });
      folk.forEach((q) => { if (q.gone) return; const dx = p.x - q.root.position.x, dz = p.z - q.root.position.z, d = Math.hypot(dx, dz) || 0.01; if (d < 0.62) { p.x += (dx / d) * (0.62 - d); p.z += (dz / d) * (0.62 - d); } });
      if (Math.abs(p.x - shop.x) > 3.4) p.z = Math.max(p.z, -4.4); if (Math.abs(p.x + 14) > 8.7) p.z = Math.min(p.z, 4.4);
      return p;
    }
    function sight(from, to) { // kéo máy quay lại gần khi bị tường che
      const d = V().subVectors(to, from), L = d.length(); let best = 1;
      world.solids.forEach((b) => { if (!b.tall) return; let a = 0, c = 1; for (const [o, v, lo, hi] of [[from.x, d.x, b.x0 - 0.25, b.x1 + 0.25], [from.z, d.z, b.z0 - 0.25, b.z1 + 0.25]]) { if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) return; continue; } const t1 = (lo - o) / v, t2 = (hi - o) / v; a = Math.max(a, Math.min(t1, t2)); c = Math.min(c, Math.max(t1, t2)); } if (a < c && a < best) best = a; });
      return Math.max(0.9 / L, best);
    }

    /* ---------- Vòng lặp ---------- */
    const tmp = V(), eye = V();
    function walkTo(p, x, z, dt, speed) { const dx = x - p.root.position.x, dz = z - p.root.position.z, d = Math.hypot(dx, dz); if (d < 0.05) { p.pace = damp(p.pace, 0, 9, dt); return true; } const s = Math.min(speed * dt, d); p.root.position.x += (dx / d) * s; p.root.position.z += (dz / d) * s; p.want = Math.atan2(dx, dz); p.pace = damp(p.pace, speed > 1.5 ? 1.2 : 0.85, 8, dt); p.gait += s / (1.16 * Math.max(0.5, p.pace)); return false; }
    function movePlayer(dt) {
      let x = stick.x, y = stick.y; keys.forEach((k) => { x += DIR[k][0]; y += DIR[k][1]; }); const m = Math.min(1, Math.hypot(x, y)), P = me.root.position;
      if (me.goal) { const there = walkTo(me, me.goal.x, me.goal.z, dt, 1.6); if (partner && there) me.want = Math.atan2(partner.root.position.x - P.x, partner.root.position.z - P.z); vel.set(0, 0, 0); return; }
      if (mode === 'walk' && playing && m > 0.12) { const h = Math.atan2(x, y), a = cam.yaw - h, sp = m > 0.55 ? 3.1 : 1.5; tmp.set(Math.sin(a) * sp, 0, Math.cos(a) * sp); vel.x = damp(vel.x, tmp.x, 10, dt); vel.z = damp(vel.z, tmp.z, 10, dt); me.want = a; if (cam.hold <= 0 && y > -0.55) cam.yaw += wrapA(a - cam.yaw) * (1 - Math.exp(-1.25 * Math.abs(x) * dt)); } else { vel.x = damp(vel.x, 0, 12, dt); vel.z = damp(vel.z, 0, 12, dt); }
      const ox = P.x, oz = P.z; P.x += vel.x * dt; P.z += vel.z * dt; collide(P); const s = Math.hypot(P.x - ox, P.z - oz), v = s / Math.max(dt, 0.001);
      me.pace = damp(me.pace, clamp(v / 2.1, 0, 1.4), 10, dt); const g0 = me.gait; if (v > 0.05) me.gait += s / (1.16 * Math.max(0.55, me.pace)); if (Math.floor(g0 * 2) !== Math.floor(me.gait * 2) && v > 0.6) sfx.play('step');
    }
    function animate(p, dt, t) {
      const y0 = p.yaw; if (p.want !== undefined) p.yaw += wrapA(p.want - p.yaw) * (1 - Math.exp(-9 * dt)); p.turn = p.pace > 0.05 ? 0 : wrapA(p.yaw - y0) / Math.max(dt, 0.001);
      const sp = speaking && speaking.p === p && !speaking.wait ? speaking : null; let py = null, k = 0; if (sp && sp.line) { const q = sp.line.at(sp.t); if (q) { k = q[2]; if (k > 0.06) py = [read.get(q[0]) || 'a', q[1]]; } } else if (sp) { const n = Math.floor(sp.t / sp.each) % Math.max(1, sp.syl.length), u = (sp.t / sp.each) % 1; k = 0.45 + 0.5 * Math.sin(u * PI); py = [read.get(sp.syl[n]) || 'a', u]; }
      p.energy = damp(p.energy, sp ? 0.8 : 0, sp ? 9 : 4, dt); p.joy = damp(p.joy || 0, 0, 0.5, dt); const joy = clamp(p.joy, -1, 1), sm = joy < -0.2 ? 0 : 0.5 + Math.max(0, joy) * 0.4;
      p.face = { mouthSmileLeft: sm * (sp ? 0.6 : 1), mouthSmileRight: sm * (sp ? 0.55 : 0.95), cheekSquintLeft: sm * 0.6, cheekSquintRight: sm * 0.6, browInnerUp: joy < -0.2 ? 0.6 : 0.12 + k * 0.25, mouthFrownLeft: joy < -0.2 ? 0.4 : 0, mouthFrownRight: joy < -0.2 ? 0.4 : 0, browOuterUpLeft: k * 0.2, browOuterUpRight: k * 0.2 }; if (py) Object.assign(p.face, mouthOf(py[0], py[1], k));
      const low = p.seat ? 'lap' : 'rest', g = p.gesture || (sp ? 'beat' : p.act || low), carry = held[p.id === 'player' ? 'me' : p.id], pair = /^(open|give|big|small|read)$/.test(g);
      p.hand('R', carry ? 'bag' : pair || !p.left ? g : low, 6); p.hand('L', carry && !pair ? (sp ? 'beat' : p.gesture && g !== 'rest' ? g : 'rest') : pair ? g : low, 6);
      if (typeof g === 'object') { const v = g.at, l = Math.sin(Math.atan2(v.x - p.root.position.x, v.z - p.root.position.z) - p.yaw) > 0; p.hand(l ? 'L' : 'R', g, 6); if (!l) p.hand('L', low, 6); else p.hand('R', carry ? 'bag' : low, 6); }
      if (p === me && tray) { p.hand('L', 'give', 9); p.hand('R', 'give', 9); }
      p.update(dt, t + (p.seed || 0));
      if (p === me && tray) { tray.position.copy(p.arms[0].at).add(p.arms[1].at).multiplyScalar(0.5); tray.position.y += 0.03; tray.rotation.set(0, p.yaw, 0); }
      if (carry) { const id = p.id === 'player' ? 'me' : p.id, o = props[id + carry], arm = p.arms[1]; o.position.copy(arm.at); if (o.flat) { o.quaternion.copy(arm.grip); o.rotateY(PI); } else o.quaternion.setFromAxisAngle(V(0, 1, 0), p.yaw + PI / 2); }
    }
    let tick = 0;
    function npcs(dt, t) {
      tick++; folk.forEach((p, i) => {
        if (p.gone) return;
        const d = p.root.position.distanceTo(me.root.position), c = p.def; p.owe = (p.owe || 0) + dt;
        const talkTo = partner === p, seen = d < 3.4 && !c.path; if (!talkTo && d > 11 && (tick + i) % (d > 22 ? 6 : 2)) return; const q = Math.min(p.owe, 0.1); p.owe = 0;
        if (c.path && !talkTo) { const [ax, az] = c.path[p.leg || 0]; if (d < 1.0) { p.pace = damp(p.pace, 0, 8, q); } else if (walkTo(p, ax, az, q, 1.05)) p.leg = ((p.leg || 0) + 1) % c.path.length; }
        if (talkTo || seen) { const a = Math.atan2(me.root.position.x - p.root.position.x, me.root.position.z - p.root.position.z); if (talkTo && !c.seat) p.want = a; p.lookAt.copy(me.headPos(eye)); } else { if (!c.path) p.want = c.yaw; p.lookAt.set(p.root.position.x + Math.sin(p.want ?? c.yaw) * 4, 1.45, p.root.position.z + Math.cos(p.want ?? c.yaw) * 4); }
        if (p.gesture && p.gesture.at) p.lookAt.copy(p.gesture.at);
        p.act = c.act && !talkTo ? c.act(t) : null; p.left = !p.act; animate(p, q, t);
        if (p.act && c.act.both) p.hand('L', c.act(t + 1.6), 1.3);
      });
    }
    function cameraStep(dt) {
      cam.hold = Math.max(0, cam.hold - dt); lift = damp(lift, liftGoal, cut ? 1000 : 8, dt); slide = damp(slide, slideGoal, cut ? 1000 : 8, dt); const W = root.clientWidth, H = root.clientHeight, tall = H > W;
      if (mode === 'talk' && partner) {
        const other = focus || partner, a = shot === 'me' ? me : other, b = shot === 'me' ? other : me, A = a.headPos(V()), B = b.headPos(V()), f = V(B.x - A.x, 0, B.z - A.z).normalize(), s = V(f.z, 0, -f.x).multiplyScalar(partner.def.camSide || 1), top = tall ? 64 / H : 0, free = Math.max(0.3, 1 - lift / H - top), far = S.wide && shot === 'npc' ? 1 : 0; back = damp(back, far, cut ? 1000 : 3, dt); const dist = 1.95 + back * 0.95, need = (0.62 + back * 0.62) / (slide > 1 ? 0.62 : free);
        eye.copy(A).addScaledVector(f, dist * 0.86).addScaledVector(s, dist * 0.5); eye.y += 0.06; tmp.copy(A).addScaledVector(s, 0.0); tmp.y -= 0.1 + back * 0.3 + (slide > 1 ? 0.08 : 0); eye.y += back * 0.22;
        const k = cut ? 1 : 1 - Math.exp(-3 * dt); cam.pos.lerp(eye, k); cam.look.lerp(tmp, k); camera.fov = damp(camera.fov, clamp((2 * Math.atan(need / 2 / dist) * 180) / PI, 20, 62), cut ? 1000 : 4, dt);
      } else {
        const P = me.root.position, inside = Math.abs(P.x - shop.x) < 3.4 && P.z < -5, d = inside ? 3.0 : tall ? 4.9 : 4.3, h = 1.42; tmp.set(P.x, h, P.z); if (inside && cam.hold <= 0) cam.yaw += wrapA(PI - cam.yaw) * (1 - Math.exp(-1.6 * dt));
        const c = Math.cos(cam.pitch); eye.set(P.x - Math.sin(cam.yaw) * d * c, h + 0.35 + Math.sin(cam.pitch) * d, P.z - Math.cos(cam.yaw) * d * c); if (Math.abs(P.x - shop.x) < 3.4 && P.z < -3.5) eye.y = Math.min(eye.y, 2.5);
        const q = sight(tmp, eye); eye.lerpVectors(tmp, eye, q); cam.pos.lerp(eye, cut ? 1 : 1 - Math.exp(-7 * dt)); cam.look.lerp(tmp, cut ? 1 : 1 - Math.exp(-11 * dt)); camera.fov = damp(camera.fov, tall ? 58 : 48, cut ? 1000 : 4, dt);
      }
      cut = false; camera.position.copy(cam.pos); fill.position.copy(cam.pos).add(V(0, 0.8, 0)); fill.target.position.copy(cam.look); camera.lookAt(cam.look); if (lift > 1 || slide > 1) camera.setViewOffset(W, H, Math.round(slide * 0.5), lift > 1 ? Math.round(lift * 0.5 - (tall ? 28 : 0)) : 0, W, H); else if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix();
    }

    sh.resize = (w, h) => { camera.aspect = w / h; camera.updateProjectionMatrix(); fx.mat.uniforms.scale.value = (h * sh.pixelRatio) / (2 * Math.tan((camera.fov * PI) / 360)); resize2(); };
    sh.lowQuality = () => { world.sun.castShadow = false; world.sun.shadow.autoUpdate = false; };
    sh.canPause = () => running && playing;
    sh.reset = () => {
      token++; if (speaking) speaking.end(); running = true; playing = true; busy = false; mode = 'walk'; partner = focus = null; speaking = null; api.carry(null); $('.tw-fade').classList.remove('on'); cut = true; near = null; talk.hidden = true; liftGoal = lift = slideGoal = slide = 0; ui.hidden = false; ui.classList.remove('talking'); $('.g3-hud').hidden = false; api.acts.length = 0;
      Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, { money: 0, likes: 0, polite: 0, trans: 0, asked: new Set(), slips: [], log: [], minutes: 0, step: 0, start: EP.START, limit: EP.LIMIT });
      Object.values(props).forEach((o) => { o.visible = false; }); Object.keys(held).forEach((k) => delete held[k]);
      const [x, z, yaw] = EP.SPAWN; me.root.position.set(x, 0, z); me.yaw = me.want = yaw; me.goal = me.gesture = null; me.pace = 0; cam.yaw = yaw; cam.pitch = 0.16; vel.set(0, 0, 0);
      folk.forEach((p) => { const c = p.def; p.gone = false; p.root.visible = true; p.root.position.set(c.at[0], 0, c.at[1]); p.yaw = p.want = c.yaw; p.leg = 0; p.gesture = null; p.joy = 0; if (c.hold) give(p.id, c.hold); });
      $('.tw-money b').textContent = 0; $('.tw-likes b').textContent = 0; EP.begin(api); sfx.startMusic();
    };
    let shown = '';
    sh.frame = (dt) => {
      clock += dt; if (running && !S.over) S.minutes += dt / EP.MINUTE;
      const min = EP.START + Math.floor(S.minutes), hm = `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`; if (hm !== shown) { shown = hm; $('.tw-clock').textContent = hm; $('.tw-clock').classList.toggle('late', min >= EP.LIMIT - 5); }
      if (speaking) { if (speaking.wait > 0) { speaking.wait -= dt; if (speaking.wait <= 0) { speaking.wait = 0; speaking.voice = null; } } else { speaking.t += dt; if (speaking.line && sfx.ctx.state === 'running') speaking.t = Math.max(speaking.t, sfx.ctx.currentTime - speaking.line.t0); if (speaking.t > speaking.len) speaking.end(); } }
      movePlayer(dt); if (partner) me.lookAt.copy(partner.headPos(eye)); else me.lookAt.set(me.root.position.x + Math.sin(me.want) * 4, 1.45, me.root.position.z + Math.cos(me.want) * 4);
      me.left = true; animate(me, dt, clock); npcs(dt, clock); blob.position.set(me.root.position.x, 0.03, me.root.position.z); world.update(clock, me.root.position); fx.update(dt, 0);
      cameraStep(dt); const goals = mode === 'walk' && S.goal ? [].concat(S.goal) : [];
      marks.forEach((o, i) => { const g = goals[i]; o.visible = !!g && !(tagFor && (goals.length < 2 || tagFor.id === g)); if (!o.visible) return; const p = who[g]; if (p) p.headPos(o.position).add(tmp.set(0, 0.5, 0)); else o.position.copy(world.spots[g]).add(tmp.set(0, EP.PLACE === 'diner' ? 0.25 : 0.6, 0)); o.position.y += Math.sin(clock * 3) * 0.06; o.rotation.y = clock * 2; });
      if (EP.tick) EP.tick(api, dt); drawActs(); renderer.render(scene, camera);
    };

    function finish(rows, note) {
      if (!running) return; running = playing = false; sfx.stopMusic(); $('.tw').hidden = true; $('.g3-hud').hidden = true;
      const score = rows.reduce((a, r) => a + r.got, 0), stars = score >= 85 ? 3 : score >= 60 ? 2 : 1, best = sh.saveBest(score), list = [...S.asked]; sfx.play('win');
      sh.openPanel(`<div class="g3-stars">${[0, 1, 2].map((i) => svg(STAR, i < stars ? 'on' : '')).join('')}</div><h2>${esc(EP.TITLE)}</h2><p>${esc(note)}</p><div class="g3-final">${score}<small>/100</small></div><div class="g3-sub">${score > best ? 'Kỷ lục mới!' : `Kỷ lục: ${best}`}</div>
        <ul class="tw-rows">${rows.map((r) => `<li><span><b>${esc(r.name)}</b>${esc(r.text)}</span><i>${r.got}/${r.max}</i></li>`).join('')}</ul>
        ${list.length ? `<div class="g3-miss"><h3>Từ bạn đã tra</h3>${list.map((w) => `<button type="button" data-say="${esc(w)}"><b>${esc(w)}</b><i>${esc(EP.WORDS[w][0])}</i><span>${esc(EP.WORDS[w][1])}</span></button>`).join('')}</div>` : ''}
        <div class="g3-row"><button type="button" class="g3-btn" data-a="exit">Thoát</button><button type="button" class="g3-btn pri" data-a="again">Chơi lại</button></div>${next ? `<button type="button" class="g3-btn pri tw-next-ep">Sang màn ${ORDER.indexOf(next) + 1}: ${esc(EPISODES[next].TITLE)}</button>` : ''}`);
      const go = root.querySelector('.tw-next-ep'); if (go) go.onclick = () => { sh.destroy(); startTown3D({ ...options, episode: next }); };
    }
    if (window.__twDebug) window.__twDebug({ S, me, who, cam, api, world, scene, renderer, camera, converse, sh, tape, get speaking() { return speaking; } });
  }
  return sh;
}
