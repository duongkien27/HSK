/* Hội thoại hoạt hình: nhân vật tranh nói theo đúng thẻ <audio> của bài khóa, khung hình đứng yên. */
import { Toon } from './toon.js';
import { CAST } from './cast.js';
import { SCENES } from './scenes.js';
import { envelope, mouthOf, pinyinTable, placeSyllables } from '../scene3d/speech.js';

const VER = new URL(import.meta.url).search, ART = new URL('../assets/toon/', import.meta.url).href;
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* Thứ tự đứng: theo lượt nói; ai có mặt quay sẵn về một phía thì đứng bên hợp hướng, không được thì lật gương. */
function castOf(spec, lines) {
  const seen = [...new Set(lines.flatMap((l) => l.names))].filter((n) => CAST[n]), names = spec.order || seen;
  return names.map((name, i) => {
    const c = CAST[name], mid = (names.length - 1) / 2, side = Math.sign(mid - i);
    return { ...c, name, side, flip: !!c.turn && !!side && c.turn !== side, url: `${ART}${c.src}.webp${VER}` };
  });
}

/* lines: [{ cn, names, start, end }]; audio: thẻ <audio> trong trang; onLine(i) khi đổi câu */
export async function createStage(host, { id, lines, audio, audioUrl, pinyinUrl, onLine }) {
  const spec = SCENES[id], cast = castOf(spec, lines), canvas = document.createElement('canvas'), toon = new Toon(canvas);
  const [loud, table] = await Promise.all([envelope(audioUrl), pinyinTable(pinyinUrl), toon.load(spec.bg.map((b) => `${ART}bg/${b}.jpg${VER}`), cast)]);
  lines.forEach((l) => { l.syl = l.start === undefined ? [] : placeSyllables(l.cn, l.start, l.end, loud, table); l.who = l.names.map((n) => cast.findIndex((c) => c.name === n)).filter((i) => i >= 0); });

  const el = document.createElement('div');
  el.className = 's3';
  el.innerHTML = `<div class="s3-view"></div><div class="s3-sub hanzi" aria-hidden="true"><div></div></div>
    <div class="s3-bar"><button type="button" data-s="play" aria-label="Phát"></button><input type="range" min="0" max="1000" value="0" aria-label="Tua"><button type="button" data-s="rate" aria-label="Tốc độ">1×</button><button type="button" data-s="big" aria-label="Phóng to"></button></div>`;
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = { play: icon('M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z'), pause: icon('M7 5h3.4v14H7zM13.6 5H17v14h-3.4z'), big: icon('M4 4h6v2.2H6.2V10H4zM14 4h6v6h-2.2V6.2H14zM4 14h2.2v3.8H10V20H4zM17.8 14H20v6h-6v-2.2h3.8z') };
  el.querySelector('.s3-view').append(canvas);
  host.append(el);
  const sub = el.querySelector('.s3-sub div'), bar = el.querySelector('input'), play = el.querySelector('[data-s=play]');
  el.querySelector('[data-s=big]').innerHTML = I.big; play.innerHTML = I.play;

  const toggle = () => { if (audio.paused) audio.play(); else audio.pause(); };
  const sync = () => { play.innerHTML = audio.paused ? I.play : I.pause; play.setAttribute('aria-label', audio.paused ? 'Phát' : 'Dừng'); el.classList.toggle('playing', !audio.paused); };
  play.onclick = toggle; canvas.onclick = toggle;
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
    W = r.width; H = r.height; const k = Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2);
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  }
  const ro = new ResizeObserver(resize); ro.observe(el.querySelector('.s3-view')); resize();

  let last = performance.now(), line = -2, raf = 0, dead = false, visible = true;
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }); io.observe(el);
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame);
    if (visible && !document.hidden) step(Math.min(0.06, (now - last) / 1000), now / 1000); last = now;
  }
  function step(dt, clock) {
    const t = audio.currentTime, live = !audio.paused, li = lines.findIndex((l) => l.start !== undefined && t >= l.start - 0.15 && t < l.end + 0.25), l = lines[li];
    const k = Math.min(1, loud[Math.round(t * 100)] || 0); let vis = null;
    if (live && l && k > 0.05) { const q = l.syl.find((x) => t >= x.start && t < x.end); if (q) vis = mouthOf(q.py, (t - q.start) / (q.end - q.start), k); }
    if (li !== line) {
      // Hết câu, người nghe khẽ gật đầu.
      if (live && lines[line]) toon.people.forEach((p, i) => { if (!lines[line].who.includes(i) && (i + line) % 2 === 0) p.nodT = clock + 0.1; });
      line = li; sub.innerHTML = l ? [...l.cn].map((c) => `<i>${esc(c)}</i>`).join('') : ''; sub.parentNode.classList.toggle('on', !!l); onLine(li);
    }
    toon.step(dt, clock, { who: live && l ? l.who : [], vis, loud: k });
    if (l) {
      const cur = l.syl.filter((x) => x.start <= t).pop(), done = cur ? cur.i : -1;
      [...sub.children].forEach((n, i) => { n.className = i < done ? 'd' : i === done ? 'c' : ''; });
      const c = sub.children[Math.max(0, done)]; if (c) { const h = parseFloat(getComputedStyle(sub).lineHeight); sub.scrollTop = Math.floor((c.offsetTop + 2) / h) * h; }
    }
    if (audio.duration && document.activeElement !== bar) bar.value = (t / audio.duration) * 1000;
    bar.style.setProperty('--p', `${audio.duration ? (t / audio.duration) * 100 : 0}%`);
  }
  function destroy() {
    dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('keydown', onKey); document.documentElement.classList.remove('s3-lock');
    ['play', 'pause', 'ended'].forEach((n) => audio.removeEventListener(n, sync));
    toon.destroy(); el.remove();
  }
  sync(); for (let i = 0; i < 20; i++) step(0.05, 1 + i * 0.05);
  raf = requestAnimationFrame(frame);
  return { el, loud, destroy, step, lines, cast, toon };
}
